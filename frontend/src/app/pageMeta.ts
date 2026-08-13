export interface Breadcrumb {
  label: string
  to?: string
}

export interface PageAction {
  label: string
  to: string
}

export interface PageMeta {
  breadcrumb: Breadcrumb[]
  action?: PageAction
}

export function getPageMeta(pathname: string): PageMeta {
  if (pathname.startsWith('/presupuestos/nuevo')) {
    return {
      breadcrumb: [{ label: 'Presupuestos', to: '/presupuestos' }, { label: 'Nuevo presupuesto' }],
    }
  }

  if (pathname.startsWith('/presupuestos')) {
    return {
      breadcrumb: [{ label: 'Presupuestos' }],
      action: { label: '+ Nuevo presupuesto', to: '/presupuestos/nuevo' },
    }
  }

  return { breadcrumb: [{ label: 'Mini ERP' }] }
}
