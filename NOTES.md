# NOTES

> Completá este archivo a medida que avanzás. Es parte de la entrega.

## Bugs encontrados (backend)

<!-- Por cada bug: qué pasaba, por qué pasaba, cómo lo arreglaste. -->

### 1. IVA calculado con alícuota fija del 21%, ignorando la de cada artículo

- **Qué pasaba:** `PresupuestoService.CalcularTotales` hacía `iva = subtotal * 0.21m` sobre el
  subtotal total del presupuesto. Con artículos al 10,5% (papelería) el IVA quedaba mal.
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

<!--
Estructura del proyecto, librerías que usaste y por qué, y cómo resolvés los
totales en vivo (subtotal, IVA, total) para que coincidan con el backend.
-->

## Qué hice y qué dejé afuera

<!-- Qué completaste, qué priorizaste y por qué, qué quedó pendiente. -->

## Cómo usé IA

<!--
Para qué partes la usaste, qué le pediste, qué aceptaste y qué descartaste,
y dónde se equivocó o te llevó por mal camino.
-->

## Qué haría con más tiempo / qué falta para producción

