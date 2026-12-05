type TemplateVariant =
  | 'minimal'
  | 'editorial'
  | 'modern'
  | 'luxury'
  | 'business'
  | 'creative'
  | 'academic'
  | 'magazine'

interface TemplateTheme {
  background: string
  surface: string
  ink: string
  muted: string
  accent: string
}

export interface Template {
  id: string
  name: string
  category: string
  description: string
  title: string
  kicker: string
  typefaces: string
  variant: TemplateVariant
  theme: TemplateTheme
}

export const templates: Template[] = [
  {
    id: 'atlas',
    name: 'Atlas',
    category: 'Editorial',
    description: 'Serifas generosas, respiro amplo e uma hierarquia que parece impressa.',
    title: 'A arquitetura do silêncio',
    kicker: 'Ensaio visual',
    typefaces: 'Instrument Serif · Inter',
    variant: 'editorial',
    theme: {
      background: '#F2EDE3',
      surface: '#FBF7EF',
      ink: '#211F1A',
      muted: '#736C5E',
      accent: '#8E4B32',
    },
  },
  {
    id: 'mono',
    name: 'Mono',
    category: 'Minimalista',
    description: 'Uma grade silenciosa para ideias que não precisam de adorno.',
    title: 'Menos, com intenção',
    kicker: 'Método',
    typefaces: 'Inter · Geist',
    variant: 'minimal',
    theme: {
      background: '#141414',
      surface: '#1B1B1B',
      ink: '#F2F2F0',
      muted: '#9C9C98',
      accent: '#E8E8E4',
    },
  },
  {
    id: 'prisma',
    name: 'Prisma',
    category: 'Moderno',
    description: 'Blocos de cor e tipografia precisa para conteúdos contemporâneos.',
    title: 'Novos sistemas de atenção',
    kicker: 'Tendências 2027',
    typefaces: 'Manrope · Inter',
    variant: 'modern',
    theme: {
      background: '#E8E4FF',
      surface: '#F4F1FF',
      ink: '#241A4A',
      muted: '#6C6394',
      accent: '#6D4AFF',
    },
  },
  {
    id: 'noir',
    name: 'Noir',
    category: 'Luxury',
    description: 'Preto profundo, dourado discreto e uma presença que não pede licença.',
    title: 'O luxo de durar',
    kicker: 'Edição especial',
    typefaces: 'Instrument Serif · Inter',
    variant: 'luxury',
    theme: {
      background: '#0D0D0D',
      surface: '#151513',
      ink: '#EEE6D4',
      muted: '#A79E89',
      accent: '#C8A96B',
    },
  },
  {
    id: 'vetor',
    name: 'Vetor',
    category: 'Business',
    description: 'Clareza executiva, dados legíveis e uma leitura que avança.',
    title: 'Decisões que compõem',
    kicker: 'Relatório anual',
    typefaces: 'Manrope · Inter',
    variant: 'business',
    theme: {
      background: '#E9EEF5',
      surface: '#F8FAFD',
      ink: '#172033',
      muted: '#5D6A80',
      accent: '#1E5BD6',
    },
  },
  {
    id: 'fauve',
    name: 'Fauve',
    category: 'Creative',
    description: 'Cor como linguagem, composição livre e personalidade sem filtro.',
    title: 'Cadernos de cor',
    kicker: 'Processo criativo',
    typefaces: 'Instrument Serif · Manrope',
    variant: 'creative',
    theme: {
      background: '#FF7B5C',
      surface: '#FF9075',
      ink: '#2E120C',
      muted: '#6F2C1E',
      accent: '#FFF1E8',
    },
  },
  {
    id: 'catedra',
    name: 'Cátedra',
    category: 'Academic',
    description: 'Autoridade editorial para pesquisa, teses e material didático.',
    title: 'Pensar com evidência',
    kicker: 'Pesquisa aplicada',
    typefaces: 'Instrument Serif · Inter',
    variant: 'academic',
    theme: {
      background: '#EDE7DA',
      surface: '#FAF6EC',
      ink: '#1D2A26',
      muted: '#68736B',
      accent: '#315B4A',
    },
  },
  {
    id: 'folha',
    name: 'Folha',
    category: 'Magazine',
    description: 'Ritmo de revista, capas vivas e páginas que convidam a folhear.',
    title: 'A cidade em camadas',
    kicker: 'Revista · vol. 04',
    typefaces: 'Manrope · Instrument Serif',
    variant: 'magazine',
    theme: {
      background: '#F6F2E9',
      surface: '#FFFDF8',
      ink: '#191817',
      muted: '#736C61',
      accent: '#DE4D2F',
    },
  },
]


