# NOTES

## Bugs encontrados (backend)

### 1. IVA calculado con alícuota fija del 21%, ignorando la de cada artículo

- **Qué pasaba:** `PresupuestoService.CalcularTotales` hacía `iva = subtotal * 0.21m` sobre el
  subtotal total del presupuesto. Con artículos al 10,5% el IVA quedaba mal.
  Test que lo delataba: `CalcularTotalesTests.CalcularTotales_ConAlicuotasMixtas_CalculaIvaPorLinea`
  (esperaba IVA 231, daba 252).
- **Por qué pasaba:** el cálculo no usaba `item.AlicuotaIva` (el snapshot de la alícuota real
  de cada ítem), sino un 21% hardcodeado aplicado al subtotal global. Los otros dos tests de
  IVA pasaban "de casualidad" porque todas sus líneas eran al 21%.
- **Cómo lo arreglé:** en `PresupuestoService.CalcularTotales` ahora itero línea por línea,
  calculo `ivaLinea = Math.Round(subtotalLinea * item.AlicuotaIva / 100m, 2)` y sumo los IVA
  de cada línea, tal como pide la regla de negocio #2.

### 2. Facturar sin stock suficiente no lo rechazaba y dejaba stock negativo

- **Qué pasaba:** `FacturacionService.FacturarAsync` restaba `articulo.StockActual -= item.Cantidad`
  sin validar antes si había stock suficiente. Test que lo delataba:
  `FacturacionTests.Facturar_SinStockSuficiente_LanzaYNoDejaStockNegativo`.
- **Por qué pasaba:** faltaba la validación de stock antes de descontar; el código asumía que
  siempre había stock disponible.
- **Cómo lo arreglé:** agregué un paso previo que agrupa las cantidades pedidas por artículo y
  valida que `StockActual >= cantidad` para todas las líneas **antes** de modificar cualquier
  stock. Si falta stock en cualquier línea, lanza `InvalidOperationException` y no se descuenta
  nada (evita descuentos parciales si una línea falla a mitad de camino).

### 3. Un presupuesto se podía facturar más de una vez (sin idempotencia)

- **Qué pasaba:** `FacturacionService.FacturarAsync` nunca chequeaba el `Estado` del
  presupuesto, así que facturar dos veces el mismo presupuesto descontaba el stock dos veces.
  Test que lo delataba: `FacturacionTests.Facturar_DosVeces_LanzaYNoDescuentaDeMas`.
- **Por qué pasaba:** faltaba la validación de idempotencia (regla de negocio #4).
- **Cómo lo arreglé:** agregué un chequeo al principio de `FacturarAsync`: si
  `presupuesto.Estado == EstadoPresupuesto.Facturado`, lanza `InvalidOperationException` antes
  de tocar stock o crear la factura.

### 4. Un presupuesto recién creado no aparecía en el listado

- **Qué pasaba:** `POST /api/presupuestos` funcionaba y devolvía el presupuesto creado, pero
  `GET /api/presupuestos` no lo mostraba. No hay ningún test unitario que llame a `ListarAsync`,
  así que esto no se veía en `dotnet test` — se detecta siguiendo el flujo 1 del enunciado
  ("Crear y listar") o probando en Swagger.
- **Por qué pasaba:** `PresupuestoService.CrearAsync` creaba el presupuesto con
  `Estado = EstadoPresupuesto.Borrador`, y `ListarAsync` filtra explícitamente
  `Where(p => p.Estado != EstadoPresupuesto.Borrador)`. Como no existe ningún endpoint para
  "aprobar" un presupuesto en esta API, todo lo creado quedaba atrapado en Borrador para siempre.
- **Cómo lo arreglé:** dado que el challenge no expone un flujo de aprobación, cambié
  `CrearAsync` para que el presupuesto se cree directamente en estado `Aprobado` (coincide con
  cómo los propios tests de facturación seedean sus datos de prueba).

### 5. Numeración de presupuestos por conteo de filas → colisiona tras un borrado

- **Qué pasaba:** al crear presupuestos, borrar uno intermedio y crear uno nuevo, el número
  nuevo podía repetir el de un presupuesto que seguía existiendo. Ejemplo: se crean los
  presupuestos 1, 2 y 3; se borra el 2 (quedan 1 y 3); el próximo `CrearAsync` calculaba
  `Count() + 1 = 2 + 1 = 3`, que colisiona con el presupuesto 3 que sigue vivo. Viola la regla
  de negocio #6 (numeración secuencial y sin colisiones) y el flujo 3 del enunciado. Ningún
  test unitario lo cubre.
- **Por qué pasaba:** `NumeracionService.ProximoNumeroPresupuestoAsync` calculaba el próximo
  número como `_db.Presupuestos.CountAsync() + 1`, en vez de basarse en el número más alto
  existente. `ProximoNumeroFacturaAsync`, al lado, sí usa `MAX(Numero) + 1` correctamente —
  la inconsistencia entre ambos métodos fue la pista.
- **Cómo lo arreglé:** cambié `ProximoNumeroPresupuestoAsync` para que use
  `_db.Presupuestos.MaxAsync(p => (int?)p.Numero) ?? 0`, más 1.

### 6. Sin validación de cantidad y descuento al crear un presupuesto

- **Qué pasaba:** `POST /api/presupuestos` aceptaba ítems con `cantidad: 0`, cantidades
  negativas, o `descuentoPct` fuera del rango 0-100, sin ningún error. Viola la regla de
  negocio #7. Es el flujo 4 del enunciado; ningún test unitario lo cubre (no hay tests de
  validación en el proyecto).
- **Por qué pasaba:** ni el DTO (`CrearPresupuestoItemDto`) ni `PresupuestoService.CrearAsync`
  tenían ninguna validación sobre esos campos.
- **Cómo lo arreglé:** agregué validación al principio del loop de `CrearAsync`: si
  `item.Cantidad <= 0` o `item.DescuentoPct` está fuera de `[0, 100]`, lanza
  `InvalidOperationException` (el controller ya la traduce a `400 Bad Request`).

## Decisiones del cliente React

**Estructura:** Vite + React 19 + TypeScript, organizado por capas dentro de cada feature
(`domain` / `infrastructure` / `application` / `presentation`), no por tipo de archivo:

```
src/
  app/            # shell (sidebar+topbar), router, ToastProvider
  features/
    presupuestos/ # domain (tipos, calcularTotales), infrastructure (API),
                   # application (hooks), presentation (pages/components)
    facturas/      # solo domain + infrastructure (sin lógica propia)
  shared/          # clientes/artículos (datos de referencia de solo lectura),
                    # httpClient, ErrorState/LoadingState/Modal, utils
```

`clientes` y `artículos` quedaron en `shared` en vez de ser features propios: son de solo
lectura, sin reglas de negocio ni pantalla dedicada. Los componentes (`presentation`) solo
renderizan; toda la lógica con estado vive en custom hooks (`application`).

**Librerías:** además de React Router y Tailwind (elegidos con el usuario), no sumé nada
más — nada de Redux/Zustand/React Query. El estado es local (`useState`) o hooks propios;
no hizo falta estado global salvo el `ToastProvider` (Context) para las notificaciones.

**Totales en vivo:** `calcularTotales()` (`features/presupuestos/domain/calcularTotales.ts`)
es un espejo línea por línea de `PresupuestoService.CalcularTotales` del backend: por cada
línea, `subtotal = cantidad × precioUnitario × (1 − descuento%)` y
`iva = round(subtotal × alícuota%, 2)`, y recién ahí se suman — nunca un IVA global sobre el
subtotal total (ese fue el bug #1 del backend). Es una función pura sin dependencias de
React, así que el editor de alta y el backend calculan exactamente lo mismo; lo verifiqué a
mano contra el ejemplo del README (39.500 / 7.822,50 / 47.322,50) y con tests. El backend
sigue siendo la fuente de verdad — esto es solo la vista previa antes de guardar.

## Qué hice y qué dejé afuera

**Hecho (Parte A + B completas):** los 6 bugs del backend, y las 3 pantallas mínimas
(grilla, alta con totales en vivo, facturar con error).

**De la Parte C, prioricé el punto 6** (tests propios + validaciones y manejo de errores en
el front) **por sobre el 4** (duplicar presupuesto) **y el 5** (reporte top N artículos).

**Por qué:** ante la duda de qué hacer con el tiempo que quedaba, elegí consolidar lo que ya
funciona antes de sumar funcionalidad nueva. Un formulario que valida bien, que explica con
claridad por qué falló una operación (sin códigos HTTP ni "Failed to fetch"), y que tiene
tests sobre la lógica de negocio más sensible (el cálculo de IVA, el más fácil de romper sin
darse cuenta), aporta más valor concreto hoy que una feature nueva sobre una base sin
cubrir. Duplicar presupuesto y el reporte son funcionalidad genuinamente evolutiva: se
pueden sumar después sin tocar lo ya construido, mientras que UX confusa o lógica sin test
son deuda que se nota inmediatamente en el uso real.

**Quedó afuera:** el endpoint y la UI de "duplicar presupuesto" (punto 4) y el reporte de
top N artículos facturados por rango de fechas (punto 5).

## Cómo usé IA

Usé Claude Code durante todo el desarrollo, con distinto nivel de involucramiento según la etapa:

- **Bugs del backend:** primero leí y analicé el código por mi cuenta para entender qué
  estaba mal. Recién después usé el agente para aplicar los fixes, pidiéndole explícitamente
  que no modificara ningún test y que se cumplieran las reglas de negocio. Validé cada
  archivo modificado revisando la lógica implementada, y probé los cambios por mi cuenta con
  Postman antes de dar los bugs por resueltos.
- **Frontend (scaffold inicial):** una vez confirmado que los fixes del backend funcionaban,
  usé el agente para construir el cliente React rápido. Fui específica con la dirección de la
  interfaz: al ser un ERP, pedí que la UX/UI se pareciera a las aplicaciones web de Dynamics
  365 — es el comportamiento que conozco de los entornos enterprise con los que trabajo.
- **Tests:** una vez cumplidos los requisitos mínimos de vistas e interacciones del
  desafío, le pedí al agente que incorporara tests, y los revisé.
- **Manejo de errores:** después refactoricé los mensajes de error del frontend, porque la
  primera versión no ofrecía una experiencia amigable para el usuario final.

## Qué haría con más tiempo / qué falta para producción

- **Duplicar presupuesto y reporte** (Parte C, puntos 4 y 5): clonar un presupuesto con
  número nuevo, fecha de hoy y precios refrescados; y el reporte de top N artículos
  facturados por rango de fechas.
- **Concurrencia:** `NumeracionService.ProximoNumeroPresupuestoAsync` calcula `MAX(Numero)+1`
  sin transacción ni lock — dos creaciones simultáneas podrían leer el mismo MAX. Mínimo, un
  índice `UNIQUE` en `Numero` como red de seguridad; idealmente, una transacción con el
  aislamiento correcto o un generador de secuencia dedicado.
- **Autenticación en el frontend** (login, sesión, rutas protegidas) y **una capa de
  seguridad en el backend** (autenticación + autorización por rol, rate limiting): hoy
  cualquiera que sepa la URL puede pegarle a cualquier endpoint sin credenciales, en el caso de estar en
  una red interna tampoco reemplazaría esto.
- **Paginado, frontend y backend:** `GET /api/presupuestos` trae todo sin límite ni filtros
  de fecha/cliente/estado; `GET /api/articulos?busqueda=` tampoco pagina. Con datos reales
  esto degrada rápido.
- **Accesibilidad:** el modal de error de facturación tiene `role="dialog"`/`aria-modal`,
  pero no hace focus-trap ni devuelve el foco al elemento que lo abrió al cerrarse.
- **Mobile/responsive:** la interfaz se probó en viewports de escritorio; no se validó en
  pantallas chicas (el sidebar fijo y las tablas anchas probablemente rompen en mobile).
