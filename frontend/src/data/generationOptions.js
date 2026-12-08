import {
  BookOpen,
  Briefcase,
  GraduationCap,
  MessageSquare,
} from 'lucide-react'
import { themePalettes } from './themePalettes.js'

export const writingStyles = [
  {
    id: 'professional',
    label: 'Profissional',
    description: 'Claro, direto e confiável.',
    prompt: 'Professional: clear, direct, authoritative and trustworthy',
    icon: Briefcase,
  },
  {
    id: 'conversational',
    label: 'Conversacional',
    description: 'Leve, próximo e natural.',
    prompt: 'Conversational: warm, approachable and natural',
    icon: MessageSquare,
  },
  {
    id: 'educational',
    label: 'Educacional',
    description: 'Didático, com progressão.',
    prompt: 'Educational: didactic, structured and progressive',
    icon: GraduationCap,
  },
  {
    id: 'storytelling',
    label: 'Narrativo',
    description: 'Envolvente, com cenas.',
    prompt: 'Storytelling: engaging, scene-driven and narrative',
    icon: BookOpen,
  },
]

const themeConfig = {
  atlas: {
    label: 'Editorial',
    description:
      'Serifas generosas, respiro amplo e uma hierarquia que parece impressa.',
    prompt:
      'Editorial: generous serif typography, warm paper tones, wide margins and a printed-book hierarchy',
    variant: 'editorial',
  },
  mono: {
    label: 'Minimalista',
    description:
      'Uma grade silenciosa para ideias que não precisam de adorno.',
    prompt:
      'Minimalist: monochrome palette, quiet grid, restrained typography and generous whitespace',
    variant: 'minimal',
  },
  prisma: {
    label: 'Moderno',
    description:
      'Blocos de cor e tipografia precisa para conteúdos contemporâneos.',
    prompt:
      'Modern: contemporary color blocks, precise typography and a strong visual presence',
    variant: 'grid',
  },
  noir: {
    label: 'Luxuoso',
    description:
      'Preto profundo, dourado discreto e uma presença que não pede licença.',
    prompt:
      'Luxury: deep black, discreet gold accents and a timeless editorial presence',
    variant: 'luxe',
  },
  vetor: {
    label: 'Negócios',
    description: 'Clareza executiva, dados legíveis e uma leitura que avança.',
    prompt:
      'Business: executive clarity, structured information and a forward-moving reading rhythm',
    variant: 'business',
  },
  fauve: {
    label: 'Criativo',
    description:
      'Cor como linguagem, composição livre e personalidade sem filtro.',
    prompt:
      'Creative: expressive color, free composition and bold, unfiltered personality',
    variant: 'rings',
  },
  catedra: {
    label: 'Acadêmico',
    description:
      'Autoridade editorial para pesquisa, teses e material didático.',
    prompt:
      'Academic: scholarly authority, evidence-led structure and classic serif detail',
    variant: 'academic',
  },
  folha: {
    label: 'Revista',
    description:
      'Ritmo de revista, capas vivas e páginas que convidam a folhear.',
    prompt:
      'Magazine: lively rhythm, bold covers and pages that invite browsing',
    variant: 'magazine',
  },
}

export const ebookThemes = Object.entries(themeConfig).map(([id, config]) => ({
  id,
  ...config,
  theme: {
    background: themePalettes[id].background,
    ink: themePalettes[id].ink,
    muted: themePalettes[id].muted,
    accent: themePalettes[id].accent,
  },
}))

// Themes used by e-books generated before the eight-template catalog.
// Kept out of the picker so existing libraries keep their original look.
const legacyThemes = [
  {
    id: 'minimal',
    label: 'Minimal',
    description: 'Papel, respiro e tipografia essencial.',
    prompt:
      'Minimal editorial: warm paper tones, generous whitespace, restrained palette and refined typography',
    variant: 'minimal',
    theme: {
      background: '#EFE9DD',
      ink: '#1E2A23',
      muted: '#6E7869',
      accent: '#3F5D4A',
    },
  },
  {
    id: 'modern',
    label: 'Moderno',
    description: 'Cor, grade e presença contemporânea.',
    prompt:
      'Modern: contemporary color, grid-based composition and a strong visual presence',
    variant: 'grid',
    theme: {
      background: '#E8E4FF',
      ink: '#241A4A',
      muted: '#6C6394',
      accent: '#6D4AFF',
    },
  },
  {
    id: 'elegant',
    label: 'Elegante',
    description: 'Contraste profundo com detalhes nobres.',
    prompt:
      'Elegant: deep contrast, serif typography and refined gold accents',
    variant: 'luxe',
    theme: {
      background: '#121826',
      ink: '#F1EDE2',
      muted: '#9CA5C1',
      accent: '#C9A96A',
    },
  },
  {
    id: 'creative',
    label: 'Criativo',
    description: 'Personalidade forte e composição livre.',
    prompt:
      'Creative: bold personality, expressive color and free editorial composition',
    variant: 'rings',
    theme: {
      background: '#F48162',
      ink: '#2B120B',
      muted: '#692B1D',
      accent: '#FFF3ED',
    },
  },
]

export const languages = [
  { id: 'pt-BR', label: 'Português', detail: 'Brasil', prompt: 'Portuguese (Brazil)' },
  { id: 'en', label: 'English', detail: 'Inglês', prompt: 'English' },
  { id: 'es', label: 'Español', detail: 'Espanhol', prompt: 'Spanish' },
  { id: 'fr', label: 'Français', detail: 'Francês', prompt: 'French' },
]

export const chapterOptions = [
  { value: 5, label: '5', hint: 'Ensaio' },
  { value: 8, label: '8', hint: 'Guia' },
  { value: 10, label: '10', hint: 'Livro' },
  { value: 12, label: '12', hint: 'Completo' },
]

export function findStyle(id) {
  return writingStyles.find((item) => item.id === id) || writingStyles[0]
}

export function findTheme(id) {
  return (
    ebookThemes.find((item) => item.id === id) ||
    legacyThemes.find((item) => item.id === id) ||
    ebookThemes[0]
  )
}

export function findLanguage(id) {
  return languages.find((item) => item.id === id) || languages[0]
}
