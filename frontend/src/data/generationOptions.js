import {
  BookOpen,
  Briefcase,
  GraduationCap,
  MessageSquare,
} from 'lucide-react'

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

export const ebookThemes = [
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
  return ebookThemes.find((item) => item.id === id) || ebookThemes[0]
}

export function findLanguage(id) {
  return languages.find((item) => item.id === id) || languages[0]
}
