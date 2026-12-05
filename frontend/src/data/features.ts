import {
  BookOpen,
  Download,
  Layers,
  LayoutTemplate,
  PenLine,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'

interface Feature {
  id: string
  title: string
  description: string
  icon: LucideIcon
  eyebrow: string
}

export const features: Feature[] = [
  {
    id: 'escrita',
    title: 'Escrita com IA',
    description:
      'Transforme uma ideia solta em conteúdo estruturado, com voz própria e ritmo de leitura.',
    icon: Sparkles,
    eyebrow: 'Copiloto editorial',
  },
  {
    id: 'estrutura',
    title: 'Estrutura inteligente',
    description:
      'Organize capítulos, tópicos e seções em uma progressão que faz sentido para quem lê.',
    icon: Layers,
    eyebrow: 'Arquitetura do livro',
  },
  {
    id: 'design',
    title: 'Design editorial',
    description:
      'Páginas, tipografia e composição profissional sem precisar dominar ferramentas de design.',
    icon: LayoutTemplate,
    eyebrow: 'Diagramação viva',
  },
  {
    id: 'capas',
    title: 'Capas personalizadas',
    description:
      'Crie capas que comunicam a identidade do seu conteúdo — do minimalista ao editorial.',
    icon: BookOpen,
    eyebrow: 'Primeira impressão',
  },
  {
    id: 'editor',
    title: 'Editor inteligente',
    description:
      'Edite, revise, reorganize e refine cada detalhe com o contexto do livro inteiro à vista.',
    icon: PenLine,
    eyebrow: 'Controle total',
  },
  {
    id: 'exportacao',
    title: 'Exportação',
    description:
      'Prepare seu ebook para compartilhar, publicar ou distribuir em PDF e EPUB, sem perder o acabamento.',
    icon: Download,
    eyebrow: 'Pronto para o mundo',
  },
]

interface Benefit {
  title: string
  description: string
}

export const benefits: Benefit[] = [
  {
    title: 'Comece sem experiência em design',
    description:
      'Templates e diagramação automática cuidam da parte visual enquanto você cuida das ideias.',
  },
  {
    title: 'Estruture seu conteúdo com IA',
    description:
      'Uma arquitetura de capítulos coerente nasce junto com o projeto, não depois dele.',
  },
  {
    title: 'Crie ebooks em menos tempo',
    description:
      'Menos horas formatando arquivos, mais tempo pensando no que só você pode dizer.',
  },
  {
    title: 'Mantenha controle sobre sua escrita',
    description:
      'A IA sugere. Você decide. Cada frase pode ser aceita, reescrita ou descartada.',
  },
  {
    title: 'Personalize cada detalhe',
    description:
      'Tipografia, paleta, capa, layout e tom: o livro se adapta à sua identidade, não o contrário.',
  },
  {
    title: 'Produza com qualidade profissional',
    description:
      'Um acabamento editorial de estúdio, pronto para leitores, clientes ou uma vitrine.',
  },
]

export const audiences = [
  'Criadores',
  'Educadores',
  'Empreendedores',
  'Especialistas',
  'Consultores',
  'Escritores',
  'Pesquisadores',
  'Designers',
]

export const navLinks = [
  { label: 'Produto', href: '#produto' },
  { label: 'Recursos', href: '#recursos' },
  { label: 'Como funciona', href: '#como-funciona' },
  { label: 'Exemplos', href: '#exemplos' },
  { label: 'Preços', href: '#precos' },
]
