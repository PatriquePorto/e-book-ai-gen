type CoverVariant =
  | 'grid'
  | 'serif'
  | 'rings'
  | 'minimal'
  | 'arch'
  | 'numeral'
  | 'plate'
  | 'luxe'

interface CoverTheme {
  background: string
  ink: string
  muted: string
  accent: string
}

export interface Ebook {
  id: string
  title: string
  subtitle: string
  author: string
  category: string
  description: string
  variant: CoverVariant
  theme: CoverTheme
  pages: number
}

export const ebookCategories = [
  'Todos',
  'Negócios',
  'Marketing',
  'Desenvolvimento pessoal',
  'Tecnologia',
  'Finanças',
  'Educação',
  'Fitness',
  'Gastronomia',
] as const

export const ebooks: Ebook[] = [
  {
    id: 'codigo-do-caos',
    title: 'O Código do Caos',
    subtitle: 'Clareza para sistemas complexos',
    author: 'Lena Ortiz',
    category: 'Tecnologia',
    description:
      'Um guia editorial sobre arquitetura de software, decisões difíceis e a disciplina de pensar em sistemas.',
    variant: 'grid',
    theme: {
      background: '#0A1220',
      ink: '#EAF1FF',
      muted: '#8EA6CE',
      accent: '#67A8FF',
    },
    pages: 184,
  },
  {
    id: 'marketing-que-respira',
    title: 'Marketing que Respira',
    subtitle: 'Estratégia sem ruído',
    author: 'Caio Neves',
    category: 'Marketing',
    description:
      'Como construir marcas que ocupam espaço sem gritar — posicionamento, ritmo e atenção conquistada.',
    variant: 'rings',
    theme: {
      background: '#F48162',
      ink: '#2B120B',
      muted: '#692B1D',
      accent: '#FFF3ED',
    },
    pages: 156,
  },
  {
    id: 'habitos-de-luz',
    title: 'Hábitos de Luz',
    subtitle: 'Rituais mínimos, mudanças profundas',
    author: 'Marina Alves',
    category: 'Desenvolvimento pessoal',
    description:
      'Uma coleção de rituais possíveis para reconstruir a relação com o tempo, o foco e o próprio corpo.',
    variant: 'minimal',
    theme: {
      background: '#EFE8D8',
      ink: '#1E2A23',
      muted: '#6E7869',
      accent: '#3F5D4A',
    },
    pages: 132,
  },
  {
    id: 'financas-sem-ruido',
    title: 'Finanças Sem Ruído',
    subtitle: 'O essencial sobre dinheiro',
    author: 'Rafael Prado',
    category: 'Finanças',
    description:
      'Um manual direto para organizar decisões financeiras sem promessas mágicas e sem linguagem de corretora.',
    variant: 'numeral',
    theme: {
      background: '#0D0D0C',
      ink: '#F3E7CF',
      muted: '#BCAA8B',
      accent: '#C9A96A',
    },
    pages: 208,
  },
  {
    id: 'arte-de-ensinar',
    title: 'A Arte de Ensinar',
    subtitle: 'Aulas que permanecem',
    author: 'Clara Menezes',
    category: 'Educação',
    description:
      'Princípios de aprendizagem, narrativa e presença para quem ensina dentro ou fora da sala de aula.',
    variant: 'serif',
    theme: {
      background: '#14352C',
      ink: '#F4EFE4',
      muted: '#A9C4B7',
      accent: '#D9A987',
    },
    pages: 172,
  },
  {
    id: 'forca-gentil',
    title: 'Força Gentil',
    subtitle: 'Treinar sem se punir',
    author: 'Nina Torres',
    category: 'Fitness',
    description:
      'Uma abordagem humana sobre movimento, consistência e a construção de uma relação saudável com o corpo.',
    variant: 'arch',
    theme: {
      background: '#D9B9A0',
      ink: '#291B15',
      muted: '#6C5042',
      accent: '#8C4A32',
    },
    pages: 144,
  },
  {
    id: 'cozinha-de-afeto',
    title: 'Cozinha de Afeto',
    subtitle: 'Receitas para reunir',
    author: 'Bento Lima',
    category: 'Gastronomia',
    description:
      'Pratos, memórias e rituais de mesa para transformar uma refeição em um lugar de encontro.',
    variant: 'plate',
    theme: {
      background: '#721F23',
      ink: '#FBEFE3',
      muted: '#DFAE9F',
      accent: '#F0C9A0',
    },
    pages: 196,
  },
  {
    id: 'negocios-com-alma',
    title: 'Negócios com Alma',
    subtitle: 'Crescer sem se perder',
    author: 'André Sá',
    category: 'Negócios',
    description:
      'Estratégia, cultura e decisões para fundadores que querem construir empresas das quais se orgulhariam.',
    variant: 'luxe',
    theme: {
      background: '#131A2E',
      ink: '#F1EDE2',
      muted: '#9CA5C1',
      accent: '#C9A96A',
    },
    pages: 224,
  },
]

export const heroBook: Ebook = {
  id: 'atlas-das-ideias',
  title: 'O Atlas das Ideias',
  subtitle: 'Um guia para pensar em camadas',
  author: 'E-bookFlow Studio',
  category: 'Estúdio',
  description:
    'Uma edição de demonstração criada no estúdio: ideia, estrutura, texto e design no mesmo lugar.',
  variant: 'serif',
  theme: {
    background: '#15332B',
    ink: '#F4EFE3',
    muted: '#AEC7B8',
    accent: '#D9A987',
  },
  pages: 168,
}
