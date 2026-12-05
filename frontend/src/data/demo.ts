import {
  ArrowUpRight,
  Lightbulb,
  Minimize2,
  RefreshCcw,
  Sparkles,
  Wand2,
  type LucideIcon,
} from 'lucide-react'

export interface DemoChapter {
  id: string
  number: string
  title: string
  kicker: string
  paragraphs: string[]
}

export const demoChapters: DemoChapter[] = [
  {
    id: 'introducao',
    number: '00',
    title: 'Antes de começar',
    kicker: 'Introdução',
    paragraphs: [
      'Toda ideia que vale a pena ser compartilhada começa como uma sensação difícil de nomear. Este livro existe para transformar essa sensação em uma conversa clara, com começo, meio e um convite para continuar.',
      'Não vamos procurar respostas definitivas. Vamos construir um repertório: pequenas mudanças de perspectiva que tornam o trabalho mais intencional e a escrita mais próxima de quem lê.',
    ],
  },
  {
    id: 'atencao',
    number: '01',
    title: 'A atenção como matéria-prima',
    kicker: 'Capítulo um',
    paragraphs: [
      'Atenção não é um recurso que se recupera depois. É o material com o qual decidimos o que merece existir. Quando escolhemos onde olhar, estamos escolhendo, também, o que deixamos de fora.',
      'Um livro bem construído não compete com o mundo ao redor: ele cria um lugar onde o leitor pode baixar a guarda. Esse lugar é feito de ritmo, de espaço em branco e da confiança de que cada página entrega algo que a anterior prometeu.',
    ],
  },
  {
    id: 'sistemas',
    number: '02',
    title: 'Sistemas que respiram',
    kicker: 'Capítulo dois',
    paragraphs: [
      'Sistemas rígidos quebram na primeira mudança. Sistemas vivos absorvem o imprevisto sem perder a forma. A diferença está na quantidade de contexto que deixamos disponível para quem vai usar o que construímos.',
      'Escrever é projetar um sistema de compreensão. Cada capítulo é uma interface entre o que você sabe e o que o leitor ainda não sabe. Quanto mais respeitosa for essa passagem, mais tempo a ideia permanece.',
    ],
  },
  {
    id: 'ritmo',
    number: '03',
    title: 'O ritmo da clareza',
    kicker: 'Capítulo três',
    paragraphs: [
      'Clareza não é simplificar até esvaziar. É escolher a menor quantidade de palavras capaz de sustentar a complexidade de uma ideia. O texto respira quando o autor confia no leitor.',
      'Alternar frases longas e curtas, parágrafos densos e pausas visuais é uma forma de hospitalidade. O leitor sente quando o livro está do lado dele.',
    ],
  },
  {
    id: 'conclusao',
    number: '04',
    title: 'Uma prática possível',
    kicker: 'Conclusão',
    paragraphs: [
      'Não existe um único jeito de fazer algo com intenção. Existe a prática de voltar, revisar e ajustar o que já foi feito. O livro termina, mas o método continua em movimento.',
      'Leve com você apenas o que for útil: uma pergunta melhor, um ritmo mais gentil, a coragem de cortar o que não serve. O resto se escreve no caminho.',
    ],
  },
]

export interface DemoTheme {
  id: string
  name: string
  typeface: string
  fontClass: string
  background: string
  surface: string
  ink: string
  muted: string
  accent: string
  accentSoft: string
}

export const demoThemes: DemoTheme[] = [
  {
    id: 'atlas',
    name: 'Atlas',
    typeface: 'Instrument Serif',
    fontClass: 'font-display',
    background: '#F3EEE3',
    surface: '#FCF8F0',
    ink: '#211F1A',
    muted: '#7A7263',
    accent: '#8E4B32',
    accentSoft: '#E8D9CC',
  },
  {
    id: 'mono',
    name: 'Mono',
    typeface: 'Inter',
    fontClass: 'font-sans',
    background: '#101114',
    surface: '#18191D',
    ink: '#F2F2F4',
    muted: '#8E9099',
    accent: '#A78BFA',
    accentSoft: '#2A2440',
  },
  {
    id: 'prisma',
    name: 'Prisma',
    typeface: 'Manrope',
    fontClass: 'font-grotesk',
    background: '#E9E5FF',
    surface: '#F8F6FF',
    ink: '#241A4A',
    muted: '#6D6394',
    accent: '#6D4AFF',
    accentSoft: '#DAD2FF',
  },
]

export type AiActionId =
  | 'melhorar'
  | 'expandir'
  | 'resumir'
  | 'titulo'
  | 'ideias'
  | 'reescrever'

interface AiAction {
  id: AiActionId
  label: string
  result: string
  icon: LucideIcon
}

export const aiActions: AiAction[] = [
  {
    id: 'melhorar',
    label: 'Melhorar escrita',
    result: 'Texto aprimorado',
    icon: Wand2,
  },
  {
    id: 'expandir',
    label: 'Expandir conteúdo',
    result: 'Novo parágrafo adicionado',
    icon: ArrowUpRight,
  },
  {
    id: 'resumir',
    label: 'Resumir',
    result: 'Capítulo condensado',
    icon: Minimize2,
  },
  {
    id: 'titulo',
    label: 'Criar título',
    result: 'Novo título sugerido',
    icon: Sparkles,
  },
  {
    id: 'ideias',
    label: 'Gerar ideias',
    result: '3 ideias para o próximo capítulo',
    icon: Lightbulb,
  },
  {
    id: 'reescrever',
    label: 'Reescrever',
    result: 'Tom editorial aplicado',
    icon: RefreshCcw,
  },
]


