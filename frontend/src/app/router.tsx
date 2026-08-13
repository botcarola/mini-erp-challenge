import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell } from '@/app/AppShell'
import { PresupuestosListPage } from '@/features/presupuestos/presentation/pages/PresupuestosListPage'
import { PresupuestoNuevoPage } from '@/features/presupuestos/presentation/pages/PresupuestoNuevoPage'

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { path: '/', element: <Navigate to="/presupuestos" replace /> },
      { path: '/presupuestos', element: <PresupuestosListPage /> },
      { path: '/presupuestos/nuevo', element: <PresupuestoNuevoPage /> },
    ],
  },
])
