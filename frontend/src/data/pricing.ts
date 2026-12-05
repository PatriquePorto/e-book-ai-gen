interface PricingPlan {
  id: string
  name: string
  tagline: string
  description: string
  monthly: number
  yearly: number
  featured?: boolean
  cta: string
  note: string
  features: string[]
}

/**
 * Valores ilustrativos — ajuste aqui para publicar a tabela oficial.
 */
export const pricingPlans: PricingPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'Para experimentar',
    description: 'Para tirar a primeira ideia do papel e sentir como é criar com IA.',
    monthly: 0,
    yearly: 0,
    cta: 'Começar gratuitamente',
    note: 'Sem cartão de crédito',
    features: [
      '1 ebook em rascunho',
      'Até 3 capítulos com IA',
      '3 templates editoriais',
      'Prévia completa do ebook',
      'Exportação em PDF com marca d’água',
    ],
  },
  {
    id: 'creator',
    name: 'Creator',
    tagline: 'Para publicar sempre',
    description: 'Para criadores que transformam conhecimento em uma biblioteca própria.',
    monthly: 39,
    yearly: 31,
    featured: true,
    cta: 'Escolher Creator',
    note: 'Plano mais escolhido',
    features: [
      'Ebooks ilimitados',
      'Capítulos e reescrita ilimitados',
      'Todos os templates e capas',
      'Design editorial completo',
      'Exportação em PDF e EPUB',
      'Biblioteca de imagens e elementos',
    ],
  },
  {
    id: 'studio',
    name: 'Studio',
    tagline: 'Para equipes e produção',
    description: 'Para profissionais, estúdios e equipes com fluxos de produção maiores.',
    monthly: 89,
    yearly: 71,
    cta: 'Falar com o Studio',
    note: '3 assentos incluídos',
    features: [
      'Tudo do Creator',
      'Até 3 assentos colaborativos',
      'Projetos e coleções compartilhadas',
      'Revisão e comentários em equipe',
      'Templates da marca e fontes próprias',
      'Exportação prioritária e suporte dedicado',
    ],
  },
]

export const billingCopy = {
  monthly: 'Mensal',
  yearly: 'Anual',
  yearlyBadge: '−20%',
  yearlyNote: 'Cobrado anualmente. Economize 20%.',
  monthlyNote: 'Cobrado mensalmente. Cancele quando quiser.',
}
