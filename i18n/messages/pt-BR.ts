/** Textos da interface do site em português (idioma padrão). As outras línguas seguem este formato. */
export const ptBR = {
  site: {
    description:
      'Central de ajuda da Mizui: guias, integrações e respostas para vender mais e fazer o cliente voltar à sua loja virtual.',
    helpCenter: 'Central de Ajuda',
    updated: 'Atualizado em',
  },
  language: {
    label: 'Idioma',
    name: 'Português',
  },
  theme: {
    toggle: 'Alterar tema',
    system: 'Sistema',
    light: 'Claro',
    dark: 'Escuro',
  },
  search: {
    placeholder: 'Buscar...',
    label: 'Buscar',
    loading: 'Carregando...',
    error: 'Não foi possível carregar a busca.',
    noResults: (query: string) => `Nenhum resultado para "${query}"`,
    navigate: 'Navegar',
    open: 'Abrir',
    close: 'Fechar',
    cancel: 'Cancelar',
  },
  nav: {
    home: 'Início',
    search: 'Busca',
    menu: 'Menu',
    sidebar: 'Navegação',
    closeMenu: 'Fechar menu',
    mobileBar: 'Navegação rápida',
    pagination: 'Paginação',
  },
  toc: {
    title: 'Nesta página',
  },
  pageActions: {
    copy: 'Copiar página',
    copied: 'Copiado',
    copyDescription: 'Copiar a página em Markdown para IAs',
    view: 'Ver em Markdown',
    viewDescription: 'Ver esta página como texto',
    vscode: 'Conectar ao VS Code',
    vscodeDescription: 'Instalar o servidor MCP no VS Code',
    more: 'Mais opções',
  },
  code: {
    copy: 'Copiar código',
    copied: 'Copiado',
    tab: (index: number) => `Aba ${index}`,
  },
  content: {
    headingLink: 'Link para esta seção',
    show: (title: string) => `Mostrar ${title}`,
    hide: (title: string) => `Ocultar ${title}`,
    properties: 'propriedades',
    required: 'obrigatório',
    deprecated: 'obsoleto',
    defaultValue: 'padrão',
    zoomedImage: 'Imagem ampliada',
  },
  follow: {
    title: 'Acompanhe a Mizui',
    description: 'Dicas para vender mais, novidades do painel e histórias de lojistas toda semana.',
    networks: {
      instagram: 'Seguir no Instagram',
      tiktok: 'Seguir no TikTok',
      youtube: 'Ver no YouTube',
      linkedin: 'Seguir no LinkedIn',
      blog: 'Ler o blog',
    } as Record<string, string>,
  },
  notFound: {
    title: 'Página não encontrada',
    description: 'Não encontramos esta página.',
    action: 'Ir para a documentação',
  },
};

export type Messages = typeof ptBR;
