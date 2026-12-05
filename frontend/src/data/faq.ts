export interface FaqItem {
  id: string
  question: string
  answer: string
}

export const faqItems: FaqItem[] = [
  {
    id: 'experiencia',
    question: 'Preciso saber escrever para criar um ebook?',
    answer:
      'Não. Você pode começar com uma frase, um tema ou até um briefing desorganizado. A IA ajuda a construir a estrutura e a desenvolver o texto, mas cada palavra continua sob seu controle. Quem já escreve encontra um atalho para produzir mais; quem está começando encontra um caminho claro.',
  },
  {
    id: 'ia',
    question: 'Como funciona a inteligência artificial?',
    answer:
      'Você descreve o que quer criar. O E-bookFlow organiza o tema em capítulos, propõe uma progressão de leitura e gera rascunhos com base no seu contexto. Depois, você edita, pede ajustes — mais direto, mais poético, mais técnico — e decide o que permanece. A IA propõe; você aprova.',
  },
  {
    id: 'edicao',
    question: 'Posso editar o conteúdo gerado?',
    answer:
      'Sim, integralmente. Cada capítulo, título, parágrafo e legenda pode ser reescrito à mão ou refinado com ações de IA como melhorar escrita, expandir, resumir ou reescrever em outro tom. Você também pode reorganizar capítulos e seções livremente.',
  },
  {
    id: 'design',
    question: 'Posso personalizar o design?',
    answer:
      'Você escolhe templates editoriais, combina tipografias, ajusta paletas, tamanhos e layouts. As páginas se reorganizam automaticamente conforme o conteúdo cresce, e você pode intervir em cada detalhe sem perder a consistência do livro.',
  },
  {
    id: 'temas',
    question: 'Posso criar ebooks de diferentes temas?',
    answer:
      'Sim. O estúdio foi desenhado para negócios, educação, tecnologia, finanças, saúde, gastronomia, ficção e qualquer território em que você tenha algo a compartilhar. A estrutura e o tom se adaptam ao projeto.',
  },
  {
    id: 'exportacao',
    question: 'Como exporto meu ebook?',
    answer:
      'Quando o livro estiver pronto, você exporta em PDF para leitura e impressão ou em EPUB para leitores digitais. A diagramação, as fontes e as imagens são preservadas para que o resultado chegue ao leitor exatamente como você viu na prévia.',
  },
  {
    id: 'gratuito',
    question: 'Existe um plano gratuito?',
    answer:
      'Sim. O plano Starter permite criar um projeto, experimentar a escrita com IA e conhecer o editor sem cartão de crédito. Você só evolui para um plano pago quando quiser publicar sem limites.',
  },
  {
    id: 'direitos',
    question: 'Quem possui os direitos do conteúdo criado?',
    answer:
      'Você. O conteúdo que você traz e o ebook que produz a partir dele permanecem seus. O E-bookFlow não publica, vende nem reutiliza seus projetos. Você decide onde, quando e como compartilhar o resultado.',
  },
]
