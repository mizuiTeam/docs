import type { Messages } from './pt-BR';

/** Textos de la interfaz del sitio en español. */
export const es: Messages = {
  site: {
    description:
      'Centro de ayuda de Mizui: guías, integraciones y respuestas para usar iShorts, Cashing y Me Favorita en tu tienda online.',
    helpCenter: 'Centro de Ayuda',
    updated: 'Actualizado el',
  },
  language: {
    label: 'Idioma',
    name: 'Español',
  },
  theme: {
    toggle: 'Cambiar tema',
    system: 'Sistema',
    light: 'Claro',
    dark: 'Oscuro',
  },
  search: {
    placeholder: 'Buscar...',
    label: 'Buscar',
    loading: 'Cargando...',
    error: 'No fue posible cargar la búsqueda.',
    noResults: (query: string) => `Ningún resultado para "${query}"`,
    navigate: 'Navegar',
    open: 'Abrir',
    close: 'Cerrar',
    cancel: 'Cancelar',
  },
  nav: {
    home: 'Inicio',
    search: 'Buscar',
    menu: 'Menú',
    sidebar: 'Navegación',
    closeMenu: 'Cerrar menú',
    mobileBar: 'Navegación rápida',
    pagination: 'Paginación',
  },
  toc: {
    title: 'En esta página',
  },
  pageActions: {
    copy: 'Copiar página',
    copied: 'Copiado',
    copyDescription: 'Copiar la página en Markdown para IA',
    view: 'Ver en Markdown',
    viewDescription: 'Ver esta página como texto',
    vscode: 'Conectar a VS Code',
    vscodeDescription: 'Instalar el servidor MCP en VS Code',
    more: 'Más opciones',
  },
  code: {
    copy: 'Copiar código',
    copied: 'Copiado',
    tab: (index: number) => `Pestaña ${index}`,
  },
  content: {
    headingLink: 'Enlace a esta sección',
    show: (title: string) => `Mostrar ${title}`,
    hide: (title: string) => `Ocultar ${title}`,
    properties: 'propiedades',
    required: 'obligatorio',
    deprecated: 'obsoleto',
    defaultValue: 'predeterminado',
    zoomedImage: 'Imagen ampliada',
  },
  notFound: {
    title: 'Página no encontrada',
    description: 'No encontramos esta página.',
    action: 'Ir a la documentación',
  },
};
