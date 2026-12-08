import { themePalettes } from './themePalettes.js'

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
    theme: themePalettes.atlas,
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
    theme: themePalettes.mono,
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
    theme: themePalettes.prisma,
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
    theme: themePalettes.noir,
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
    theme: themePalettes.vetor,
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
    theme: themePalettes.fauve,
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
    theme: themePalettes.catedra,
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
    theme: themePalettes.folha,
  },
]


