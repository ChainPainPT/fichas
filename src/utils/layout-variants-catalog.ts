import type { Exercise, ExerciseType, VisualDiagramType } from '../types/worksheet.ts';

export interface ExerciseVariantOption {
  id: string;
  badge: string;
  title: string;
  targetType: ExerciseType;
  visualDiagram?: VisualDiagramType;
  pedagogicalReason: string;
  graphicDesignRules: string[];
  recommendedFor: string;
  applyToExercise: (base: Exercise) => Exercise;
}

export interface GitHubRepoModuleSpec {
  path: string;
  role: string;
  description: string;
  techStack: string;
  codeSnippet: string;
}

/**
 * Verifica se uma determinada variante de layout está atualmente ativa num exercício.
 */
export function isVariantActive(exercise: Exercise, v: ExerciseVariantOption): boolean {
  if (exercise.type !== v.targetType) return false;
  if ((exercise.visualDiagram || 'none') !== (v.visualDiagram || 'none')) return false;
  if (v.id === 'q3-var-a') return Boolean(exercise.content.sideBySideLegendAndTable);
  if (v.id === 'q3-var-b') {
    return Boolean(exercise.content.answerCards?.length && !exercise.content.structuredTable);
  }
  return true;
}

/**
 * Gera 3 variantes de layout pedagógico (com explicação técnica, regras DUA e adaptação
 * automática dos dados) para qualquer exercício da ficha, mantendo 100% do conteúdo original.
 */
export function getVariantsForExercise(exercise: Exercise): ExerciseVariantOption[] {
  const num = exercise.number.trim();
  const group = (exercise.groupLabel || '').toUpperCase();
  const titleLower = (exercise.title || '').toLowerCase();

  // 1. Questão 3 (Tabela Órgãos / Funções / Sistemas)
  if (num === '3.' || (titleLower.includes('associação de órgãos') && exercise.type === 'table_activity')) {
    return [
      {
        id: 'q3-var-a',
        badge: 'Variante A • Lado-a-Lado',
        title: 'Legenda + Tabela Matricial Lado-a-Lado (6+6 Colunas)',
        targetType: 'table_activity',
        visualDiagram: 'none',
        pedagogicalReason:
          'Coloca os códigos das Funções (1–4) e Sistemas (A–C) exatamente ao lado da tabela. O aluno não precisa de memorizar códigos nem de virar a página para preencher cada linha.',
        graphicDesignRules: [
          'Grelha simétrica 50% / 50% (md:col-span-6) com break-inside: avoid',
          'Células vazias com altura mínima de 40px (10mm) para caligrafia infantil',
          'Cabeçalho tabular com contraste neuro-acolhedor e alinhamento centrado'
        ],
        recommendedFor: 'Padrão 3.º/4.º Ano • Otimização de espaço A4 (corrige o corte entre Pág. 1 e 2)',
        applyToExercise: (base) => ({
          ...base,
          type: 'table_activity',
          visualDiagram: 'none',
          content: {
            ...base.content,
            sideBySideLegendAndTable: true,
            answerCards: undefined,
            structuredTable: {
              headers: ['Órgão', 'Função (1–4)', 'Sistema (A–C)'],
              rows: [
                ['Pulmões', '', ''],
                ['Boca', '', ''],
                ['Esófago', '', ''],
                ['Estômago', '', ''],
                ['Coração', '', '']
              ]
            }
          }
        })
      },
      {
        id: 'q3-var-b',
        badge: 'Variante B • Cartões DUA',
        title: 'Legenda no Topo + Caixa de Respostas em Cartões Individuais',
        targetType: 'table_activity',
        visualDiagram: 'none',
        pedagogicalReason:
          'Substitui a grelha matricial de linhas/colunas por cartões isolados por órgão (1. Pulmões → [Função: ☐] [Sistema: ☐]). Elimina erros de cruzamento visual linha-coluna.',
        graphicDesignRules: [
          'Cartões independentes em grelha de 5 colunas com quadrículas de 28x24px',
          'Isolamento visual de cada item (reduz sobrecarga visuo-espacial)',
          'Legenda superior em largura total para leitura prévia'
        ],
        recommendedFor: 'Alunos com Discalculia, PHDA ou dificuldades de rastreio em tabelas de dupla entrada',
        applyToExercise: (base) => ({
          ...base,
          type: 'table_activity',
          visualDiagram: 'none',
          content: {
            ...base.content,
            sideBySideLegendAndTable: false,
            structuredTable: undefined,
            answerCards: [
              { title: '1. Pulmões', fields: ['Função (1-4)', 'Sistema (A-C)'] },
              { title: '2. Boca', fields: ['Função (1-4)', 'Sistema (A-C)'] },
              { title: '3. Esófago', fields: ['Função (1-4)', 'Sistema (A-C)'] },
              { title: '4. Estômago', fields: ['Função (1-4)', 'Sistema (A-C)'] },
              { title: '5. Coração', fields: ['Função (1-4)', 'Sistema (A-C)'] }
            ]
          }
        })
      },
      {
        id: 'q3-var-c',
        badge: 'Variante C • Ligar Colunas',
        title: 'Duas Colunas para Ligar com Régua (Corredor Central de 50mm)',
        targetType: 'matching',
        visualDiagram: 'thinking_map_tree',
        pedagogicalReason:
          'Transforma a associação abstrata de códigos num exercício motor de ligação direta entre o Órgão (Coluna A) e a sua Função/Sistema (Coluna B), apoiado por um Mapa em Árvore SVG.',
        graphicDesignRules: [
          'Corredor central livre de 45–55mm entre pontos de ancoragem',
          'Pontos de mira (•) de alto contraste para apoiar a coordenação olho-mão',
          'Inclui Mapa de Classificação em Árvore (Dual-Coding SVG)'
        ],
        recommendedFor: 'Adaptação DUA N1 • Alunos cinestésicos ou com dificuldade em codificação alfanumérica',
        applyToExercise: (base) => ({
          ...base,
          type: 'matching',
          visualDiagram: 'thinking_map_tree',
          content: {
            ...base.content,
            matchingPairs: [
              { left: 'Pulmões', right: 'Levar o ar para dentro e fora do corpo (S. Respiratório)' },
              { left: 'Boca e Estômago', right: 'Processar os alimentos para absorver nutrientes (S. Digestivo)' },
              { left: 'Esófago', right: 'Tubo por onde a comida passa da boca ao estômago (S. Digestivo)' },
              { left: 'Coração', right: 'Órgão muscular que bombeia o sangue (S. Circulatório)' }
            ]
          }
        })
      }
    ];
  }

  // 2. Questão 4 (Ilustração Original Recortada do PDF — Faringe e Epiglote)
  if (num === '4.' || exercise.type === 'visual_observation' || titleLower.includes('epiglote')) {
    return [
      {
        id: 'q4-var-a',
        badge: 'Variante A • Recorte PDF + Causa/Efeito',
        title: 'Ilustração Original do PDF + Grelha Científica Causa-Efeito Lado-a-Lado',
        targetType: 'visual_observation',
        visualDiagram: 'none',
        pedagogicalReason:
          'Aplica a Teoria da Dupla Codificação (Dual-Coding): o aluno observa o esquema anatómico original à esquerda enquanto estrutura a explicação à direita com frase-andaime (Causa → Efeito).',
        graphicDesignRules: [
          'Recorte automático de alta resolução (Canvas crop box2d [122, 165, 385, 558]) da Página 3 do PDF',
          'Frase-guia destacada ("Isto acontece porque a epiglote é [Causa], logo [Efeito].")',
          '4 linhas pontilhadas com 10mm de altura para resposta estruturada'
        ],
        recommendedFor: 'Desenvolvimento de escrita científica guiada (4.º Ano • Estudo do Meio)',
        applyToExercise: (base) => ({
          ...base,
          type: 'visual_observation',
          visualDiagram: 'none',
          content: {
            ...base.content,
            figureCrop: base.content.figureCrop || {
              pageIndex: 3,
              box2d: [122, 165, 385, 558],
              caption: 'Esquema Original: Fossas Nasais, Faringe, Epiglote, Traqueia e Esófago'
            },
            observationHeading: 'A tua explicação científica (Causa e Efeito):',
            scaffoldPrompt: 'Estrutura de apoio: "Isto acontece porque a epiglote é [Causa], logo [Efeito]."',
            responseLinesCount: 4
          }
        })
      },
      {
        id: 'q4-var-b',
        badge: 'Variante B • Recorte PDF + Lacunas DUA',
        title: 'Ilustração Original do PDF + Preenchimento de Lacunas com Banco de Palavras',
        targetType: 'fill_blank',
        visualDiagram: 'none',
        pedagogicalReason:
          'Mantém a ilustração anatómica original recortada do PDF, mas substitui a redação aberta por frases estruturadas com banco de palavras. Ideal para avaliar o conceito sem barreira de escrita longa.',
        graphicDesignRules: [
          'Renderiza o CroppedPdfFigure no topo do exercício seguido da Caixa de Palavras',
          'Lacunas sublinhadas de 95px de largura com entrelinha 1.8',
          'Zero perda da gravura original do docente'
        ],
        recommendedFor: 'Acomodação DUA N1 • Alunos com Dislexia, Disortografia ou Perturbação da Expressão Escrita',
        applyToExercise: (base) => ({
          ...base,
          type: 'fill_blank',
          visualDiagram: 'none',
          content: {
            ...base.content,
            figureCrop: base.content.figureCrop || {
              pageIndex: 3,
              box2d: [122, 165, 385, 558],
              caption: 'Esquema Original: Fossas Nasais, Faringe, Epiglote, Traqueia e Esófago'
            },
            wordBank: ['epiglote', 'traqueia', 'esófago', 'engasgarmos'],
            sentencesWithBlanks: [
              'a) A _______ funciona como uma pequena válvula ou portinhola na encruzilhada da faringe.',
              'b) Quando engolimos, ela fecha a entrada da _______ (tubo do ar) para o alimento seguir para o _______.',
              'c) Assim, esta válvula impede a comida de ir para os pulmões e evita de nos _______.'
            ]
          }
        })
      },
      {
        id: 'q4-var-c',
        badge: 'Variante C • Recorte + Mapa Fluxo SVG',
        title: 'Ilustração Original + Mapa Vetorial de Sequência da Deglutição (Dual-Coding)',
        targetType: 'visual_observation',
        visualDiagram: 'thinking_map_flow',
        pedagogicalReason:
          'Combina a gravura anatómica estática com um Mapa de Fluxo Vetorial (Etapa 1 → Etapa 2 → Etapa 3) para que o aluno visualize a sequência temporal do movimento da epiglote.',
        graphicDesignRules: [
          'Diagrama vetorial SVG (Thinking Map Flow) no topo + Recorte Anatómico à esquerda',
          'Traço escuro (#1E293B) compatível com fotocopiadoras escolares P&B'
        ],
        recommendedFor: 'Aprendizagem Visual & Sequencial (Dual-Coding Avançado)',
        applyToExercise: (base) => ({
          ...base,
          type: 'visual_observation',
          visualDiagram: 'thinking_map_flow',
          content: {
            ...base.content,
            figureCrop: base.content.figureCrop || {
              pageIndex: 3,
              box2d: [122, 165, 385, 558],
              caption: 'Esquema Original: Fossas Nasais, Faringe, Epiglote, Traqueia e Esófago'
            },
            observationHeading: 'Explica as 3 etapas representadas na imagem e no esquema:',
            scaffoldPrompt: '1. Boca mastiga → 2. Epiglote fecha a traqueia → 3. Bolo alimentar desce pelo esófago.',
            responseLinesCount: 4
          }
        })
      }
    ];
  }

  // 3. Grupo I (Engenharia dos Sistemas do Corpo Humano)
  if (group === 'GRUPO I' || titleLower.includes('engenharia dos sistemas')) {
    return [
      {
        id: 'g1-var-a',
        badge: 'Variante A • Tabela + Caixa Respostas',
        title: 'Tabela de Consulta (Colunas X/Y) + Grelha de Cartões de Resposta (1 a 5)',
        targetType: 'table_activity',
        visualDiagram: 'none',
        pedagogicalReason:
          'Separa claramente a zona de leitura (Tabela de Órgãos e Funções) da zona de registo motor (5 cartões de resposta no rodapé do bloco). Evita rabiscos confusos por cima da tabela.',
        graphicDesignRules: [
          'Etiquetas dos 5 Sistemas [A..E] centradas no topo',
          'Tabela de 2 colunas com leitura horizontal limpa',
          '5 cartões de resposta em grelha (Coração, Estômago, Pulmões, Rins, Órgãos Rep.)'
        ],
        recommendedFor: 'Layout Oficial da Ficha EM_Casa.pdf (Otimizado sem cortes de página)',
        applyToExercise: (base) => ({
          ...base,
          type: 'table_activity',
          visualDiagram: 'none',
          content: {
            ...base.content,
            sideBySideLegendAndTable: false,
            structuredTable: {
              headers: ['Coluna X (Órgãos Principais)', 'Coluna Y (Funções Principais no Organismo)'],
              rows: [
                ['1. Coração e Vasos Sanguíneos •', '• [ 1 ] Transforma os alimentos em nutrientes para alimentar todas as células.'],
                ['2. Estômago e Intestinos •', '• [ 2 ] Capta o oxigénio do ar e liberta o dióxido de carbono.'],
                ['3. Pulmões e Vias Respiratórias •', '• [ 3 ] Transporta o sangue, oxigénio e nutrientes por todo o corpo.'],
                ['4. Rins e Vias Urinárias •', '• [ 4 ] Filtra o sangue e elimina os resíduos líquidos através da urina e do suor.'],
                ['5. Órgãos Reprodutores •', '• [ 5 ] Assegura a continuidade da espécie humana, gerando novos seres.']
              ]
            },
            answerCards: [
              { title: '1. Coração', fields: ['Função', 'Sistema'] },
              { title: '2. Estômago', fields: ['Função', 'Sistema'] },
              { title: '3. Pulmões', fields: ['Função', 'Sistema'] },
              { title: '4. Rins', fields: ['Função', 'Sistema'] },
              { title: '5. Órgãos Rep.', fields: ['Função', 'Sistema'] }
            ]
          }
        })
      },
      {
        id: 'g1-var-b',
        badge: 'Variante B • Associação Rápida [A-E]',
        title: 'Barra de Códigos [A a E] + Cartões Horizontais com Quadrícula [ ]',
        targetType: 'code_matching',
        visualDiagram: 'none',
        pedagogicalReason:
          'Reduz a complexidade de dupla codificação (Número + Letra) para uma associação direta de 1 passo: o aluno lê a função e o órgão e escreve apenas a letra do Sistema [A..E] na quadrícula.',
        graphicDesignRules: [
          'Poupa 35% de espaço vertical na folha A4',
          'Quadrícula [ ] de 32x32px à esquerda de cada afirmação',
          'Zero sobrecarga de cruzamento de tabelas'
        ],
        recommendedFor: 'Adaptação DUA para redução de fadiga cognitiva e testes com limite de tempo',
        applyToExercise: (base) => ({
          ...base,
          type: 'code_matching',
          visualDiagram: 'none',
          content: {
            ...base.content,
            codeMatching: {
              legendCodes: [
                'A — S. Digestivo',
                'B — S. Respiratório',
                'C — S. Circulatório',
                'D — S. Excretor',
                'E — S. Reprodutor'
              ],
              items: [
                '1. Coração e Vasos Sanguíneos: Transportam o sangue, oxigénio e nutrientes por todo o corpo.',
                '2. Estômago e Intestinos: Transformam os alimentos em nutrientes para alimentar as células.',
                '3. Pulmões e Vias Respiratórias: Captam o oxigénio do ar e libertam dióxido de carbono.',
                '4. Rins e Vias Urinárias: Filtram o sangue e eliminam os resíduos líquidos através da urina.',
                '5. Órgãos Reprodutores: Asseguram a continuidade da espécie humana.'
              ]
            }
          }
        })
      },
      {
        id: 'g1-var-c',
        badge: 'Variante C • Colunas de Ligação 50mm',
        title: 'Duas Colunas para Ligar com Traço (Órgãos ↔ Funções e Sistemas)',
        targetType: 'matching',
        visualDiagram: 'none',
        pedagogicalReason:
          'Permite ao aluno estabelecer a correspondência visual através do traçado de linhas entre os órgãos à esquerda e as funções à direita.',
        graphicDesignRules: [
          'Corredor central de 50mm desimpedido',
          'Pontos de ancoragem circulares de alto contraste'
        ],
        recommendedFor: 'Alunos visuais/motores ou consolidação rápida em sala de aula',
        applyToExercise: (base) => ({
          ...base,
          type: 'matching',
          visualDiagram: 'none',
          content: {
            ...base.content,
            matchingPairs: [
              { left: '1. Coração e Vasos Sanguíneos', right: 'Transporta o sangue e nutrientes (S. Circulatório)' },
              { left: '2. Estômago e Intestinos', right: 'Transforma alimentos em nutrientes (S. Digestivo)' },
              { left: '3. Pulmões e Vias Respiratórias', right: 'Capta oxigénio e liberta CO₂ (S. Respiratório)' },
              { left: '4. Rins e Vias Urinárias', right: 'Filtra o sangue e produz a urina (S. Excretor)' },
              { left: '5. Órgãos Reprodutores', right: 'Garante a continuidade da espécie (S. Reprodutor)' }
            ]
          }
        })
      }
    ];
  }

  // 4. Grupo II (Diário de Bordo — Lacunas com Banco de Palavras)
  if (group === 'GRUPO II' || exercise.type === 'fill_blank') {
    return [
      {
        id: 'g2-var-a',
        badge: 'Variante A • Banco de Palavras + Lacunas',
        title: 'Caixa de Palavras de Apoio no Topo + Frases com Lacunas Calibradas',
        targetType: 'fill_blank',
        visualDiagram: 'none',
        pedagogicalReason:
          'Apresenta o vocabulário científico num banco estruturado no topo, permitindo ao aluno riscar cada palavra à medida que a escreve na respetiva lacuna.',
        graphicDesignRules: [
          'Palavras de apoio em cartões individuais com espaçamento de 8px',
          'Lacunas largas (min-w-[95px]) com linha inferior sólida de 1.5px',
          'Entrelinha 1.85 para não colidir com hastes superiores/inferiores da letra manuscrita'
        ],
        recommendedFor: 'Padrão 1.º Ciclo • Consolidação de vocabulário científico e ortografia',
        applyToExercise: (base) => ({
          ...base,
          type: 'fill_blank',
          visualDiagram: 'none',
          content: {
            ...base.content,
            wordBank: base.content.wordBank?.length
              ? base.content.wordBank
              : ['rins', 'alvéolos', 'quimo', 'coração', 'fígado', 'estômago', 'circulatório', 'respiratório', 'digestivo', 'excretor'],
            sentencesWithBlanks: base.content.sentencesWithBlanks?.length
              ? base.content.sentencesWithBlanks
              : [
                  'a) O Francisco Luz e os colegas da Turma 41 aprenderam na aula que os _______ são dois órgãos em forma de feijão que filtram o sangue, pertencendo ao Sistema _______.',
                  'b) No interior dos pulmões, a troca do ar que respiramos acontece em pequenas bolsas chamadas _______ pulmonares, que fazem parte do Sistema _______.',
                  'c) Depois de mastigarmos bem a comida na hora do lanche, o bolo alimentar chega ao estômago, mistura-se com o suco gástrico e transforma-se numa papa chamada _______.',
                  'd) O órgão muscular que bate sem parar no peito de cada aluno para bombear o sangue chama-se _______ e pertence ao Sistema _______.'
                ]
          }
        })
      },
      {
        id: 'g2-var-b',
        badge: 'Variante B • Pares Inline (Sem Cópia)',
        title: 'Discriminação Direta na Frase [opção A / opção B] (Acomodação Disgrafia)',
        targetType: 'word_discrimination',
        visualDiagram: 'none',
        pedagogicalReason:
          'Elimina a necessidade de copiar palavras complexas ("alvéolos", "circulatório") do topo para a lacuna: o aluno apenas risca a opção incorreta dentro da própria frase.',
        graphicDesignRules: [
          'Cápsulas de contraste inline com os pares de conceitos separados por barra /',
          'Reduz a zero o erro ortográfico de transcrição, avaliando 100% o conhecimento científico'
        ],
        recommendedFor: 'Acomodação DUA para Disgrafia, Disortografia ou Dispraxia Motora',
        applyToExercise: (base) => ({
          ...base,
          type: 'word_discrimination',
          visualDiagram: 'none',
          content: {
            ...base.content,
            discriminationExample: 'Risca a palavra intrusa em cada par destacado:',
            discriminationSentences: [
              'a) Os [rins / pulmões] são dois órgãos em forma de feijão que filtram o sangue, pertencendo ao Sistema [excretor / digestivo].',
              'b) No interior dos pulmões, a troca do ar acontece em pequenas bolsas chamadas [alvéolos / fígados] pulmonares, do Sistema [respiratório / circulatório].',
              'c) No estômago, o bolo alimentar mistura-se com o suco gástrico e transforma-se numa papa chamada [quimo / suor].',
              'd) O órgão muscular que bate sem parar no peito para bombear o sangue chama-se [coração / estômago] e pertence ao Sistema [circulatório / excretor].'
            ]
          }
        })
      },
      {
        id: 'g2-var-c',
        badge: 'Variante C • Tabela Síntese',
        title: 'Tabela Estruturada de Preenchimento Rápido (Pista Fisiológica → Órgão | Sistema)',
        targetType: 'table_activity',
        visualDiagram: 'none',
        pedagogicalReason:
          'Transforma os 4 parágrafos narrativos numa grelha tabular objetiva onde o aluno lê a pista fisiológica à esquerda e escreve apenas o Órgão e o Sistema nas colunas da direita.',
        graphicDesignRules: [
          'Reduz o volume de texto corrido para alunos com fadiga de leitura',
          'Colunas de resposta estruturadas com alinhamento vertical claro'
        ],
        recommendedFor: 'Alunos com PHDA (leitura focada por linha da tabela)',
        applyToExercise: (base) => ({
          ...base,
          type: 'table_activity',
          visualDiagram: 'none',
          content: {
            ...base.content,
            sideBySideLegendAndTable: false,
            answerCards: undefined,
            legendBox: {
              badgeTitle: 'Banco de Palavras de Apoio',
              badges: ['rins', 'alvéolos', 'quimo', 'coração', 'circulatório', 'respiratório', 'digestivo', 'excretor']
            },
            structuredTable: {
              headers: ['Pista do Diário de Bordo da Turma 41', 'Órgão / Conceito', 'Sistema'],
              rows: [
                ['a) Dois órgãos em forma de feijão que filtram o sangue', '', ''],
                ['b) Pequenas bolsas nos pulmões onde ocorre a troca de gases', '', ''],
                ['c) Papa formada no estômago com o suco gástrico', '', 'S. Digestivo'],
                ['d) Órgão muscular que bate no peito e bombeia o sangue', '', '']
              ]
            }
          }
        })
      }
    ];
  }

  // 5. Grupo III (Discriminação de Conceitos — Riscar a Palavra Incorreta)
  if (group === 'GRUPO III' || exercise.type === 'word_discrimination') {
    return [
      {
        id: 'g3-var-a',
        badge: 'Variante A • Cápsulas Inline [A / B]',
        title: 'Discriminação de Conceitos em Cápsulas Destacadas na Frase',
        targetType: 'word_discrimination',
        visualDiagram: 'none',
        pedagogicalReason:
          'Destaca visualmente o par de conceitos contrastantes dentro da frase com uma moldura clara, guiando o olhar do aluno exatamente para o ponto de decisão científica.',
        graphicDesignRules: [
          'Moldura inline border-[1.5px] com separador central /',
          'Espaçamento vertical entre alíneas de 12px para evitar saltar linhas'
        ],
        recommendedFor: 'Layout Original Melhorado do Grupo III (EM_Casa.pdf)',
        applyToExercise: (base) => ({
          ...base,
          type: 'word_discrimination',
          visualDiagram: 'none',
          content: {
            ...base.content,
            discriminationSentences: base.content.discriminationSentences?.length
              ? base.content.discriminationSentences
              : [
                  'a) A pele e o aparelho urinário fazem parte do sistema [reprodutor / excretor], sendo fundamentais para [eliminar / produzir] as substâncias de que o corpo não precisa.',
                  'b) Em dias de muito calor na nossa escola em Faro, a pele ajuda a regular a temperatura do corpo eliminando água e sais minerais através do [suor / rim].',
                  'c) Quando engolimos os alimentos, a [epiglote / traqueia] funciona como uma portinhola inteligente que fecha a entrada do aparelho respiratório para a comida descer pelo [esófago / pulmão].',
                  'd) A passagem definitiva dos nutrientes já digeridos para a corrente sanguínea (a absorção) acontece principalmente no [estômago / intestino delgado].'
                ]
          }
        })
      },
      {
        id: 'g3-var-b',
        badge: 'Variante B • Grelha Verdadeiro / Falso',
        title: 'Grelha de Verificação Científica com Quadrículas [ V ] e [ F ]',
        targetType: 'true_false',
        visualDiagram: 'none',
        pedagogicalReason:
          'Converte cada frase num julgamento de validade científica com caixas [ V ] e [ F ] alinhadas à direita, muito familiar nas provas de aferição do 1.º Ciclo.',
        graphicDesignRules: [
          'Caixas [ V ] e [ F ] de alto contraste (32x28px) alinhadas em coluna tabular',
          'Linhas alternadas suaves para guiar a leitura horizontal'
        ],
        recommendedFor: 'Treino para Provas de Avaliação Externa / Rápida verificação',
        applyToExercise: (base) => ({
          ...base,
          type: 'true_false',
          visualDiagram: 'none',
          content: {
            ...base.content,
            statements: [
              'a) A pele e o aparelho urinário fazem parte do sistema excretor e eliminam substâncias tóxicas.',
              'b) Em dias de calor em Faro, a pele regula a temperatura eliminando água através do rim.',
              'c) Quando engolimos, a epiglote fecha a entrada do ar para a comida descer pelo esófago.',
              'd) A passagem dos nutrientes para o sangue (absorção) acontece principalmente no estômago.'
            ]
          }
        })
      },
      {
        id: 'g3-var-c',
        badge: 'Variante C • Lacunas sem Distrator',
        title: 'Preenchimento de Lacunas com Banco de Conceitos Corretos',
        targetType: 'fill_blank',
        visualDiagram: 'none',
        pedagogicalReason:
          'Evita expor visualmente o aluno à palavra errada (distrator), o que em alguns alunos com memória visual fotográfica pode fixar o erro conceptual.',
        graphicDesignRules: [
          'Caixa de Palavras contendo apenas os conceitos cientificamente corretos',
          'Lacunas amplas para escrita manual'
        ],
        recommendedFor: 'Alunos que confundem conceitos quando expostos a falsos amigos visuais',
        applyToExercise: (base) => ({
          ...base,
          type: 'fill_blank',
          visualDiagram: 'none',
          content: {
            ...base.content,
            wordBank: ['excretor', 'eliminar', 'suor', 'epiglote', 'esófago', 'intestino delgado'],
            sentencesWithBlanks: [
              'a) A pele e o aparelho urinário fazem parte do sistema _______, sendo fundamentais para _______ as substâncias de que o corpo não precisa.',
              'b) Em dias de muito calor em Faro, a pele regula a temperatura eliminando água através do _______.',
              'c) Quando engolimos, a _______ fecha a entrada do aparelho respiratório para a comida descer pelo _______.',
              'd) A passagem dos nutrientes para o sangue acontece principalmente no _______.'
            ]
          }
        })
      }
    ];
  }

  // 6. Grupo IV (Hábitos de Saúde — Associação de Códigos [A..D])
  if (group === 'GRUPO IV' || exercise.type === 'code_matching') {
    return [
      {
        id: 'g4-var-a',
        badge: 'Variante A • Código [ ] + Cartões',
        title: 'Barra de Códigos [A a D] no Topo + Cartões Numerados com Quadrícula [ ]',
        targetType: 'code_matching',
        visualDiagram: 'none',
        pedagogicalReason:
          'Mantém a barra de códigos e os 4 itens 100% unidos na mesma folha A4 (corrigindo o corte que partia os itens 1–2 na pág. 4 e 3–4 na pág. 5 do PDF original).',
        graphicDesignRules: [
          'Bloco blindado com break-inside: avoid',
          'Quadrícula de resposta [ ] de 32x32px com borda reforçada de 1.5px'
        ],
        recommendedFor: 'Layout Oficial Otimizado Anti-Corte (EM_Casa.pdf)',
        applyToExercise: (base) => ({
          ...base,
          type: 'code_matching',
          visualDiagram: 'none',
          content: {
            ...base.content,
            codeMatching: {
              legendCodes: [
                'A — Sistema Respiratório',
                'B — Sistema Circulatório',
                'C — Sistema Digestivo',
                'D — Sistema Excretor'
              ],
              items: [
                '1. Beber muita água ao longo do dia e usar protetor solar na praia da Ilha de Faro para proteger a pele.',
                '2. Praticar exercício físico regular e evitar comer alimentos com excesso de sal e gorduras saturadas.',
                '3. Mastigar devagar os alimentos, comer legumes frescos e escovar os dentes após as refeições.',
                '4. Respirar sempre pelo nariz (que aquece e filtra o ar) e evitar ambientes com fumo de tabaco.'
              ]
            }
          }
        })
      },
      {
        id: 'g4-var-b',
        badge: 'Variante B • Tabela Checklist Saúde',
        title: 'Tabela Estruturada: Hábito de Saúde | Sistema (A–D) | Já Pratico? ☐',
        targetType: 'table_activity',
        visualDiagram: 'none',
        pedagogicalReason:
          'Transforma o exercício numa tabela de Cidadania e Saúde onde o aluno identifica o sistema protegido e faz autoavaliação dos seus próprios hábitos diários.',
        graphicDesignRules: [
          'Tabela de 3 colunas com espaço de resposta centrado',
          'Legenda superior compacta com os 4 sistemas'
        ],
        recommendedFor: 'Integração Curricular Estudo do Meio + Cidadania e Desenvolvimento',
        applyToExercise: (base) => ({
          ...base,
          type: 'table_activity',
          visualDiagram: 'none',
          content: {
            ...base.content,
            sideBySideLegendAndTable: false,
            answerCards: undefined,
            legendBox: {
              badges: ['[A] S. Respiratório', '[B] S. Circulatório', '[C] S. Digestivo', '[D] S. Excretor']
            },
            structuredTable: {
              headers: ['Hábito de Vida Saudável em Faro', 'Sistema (A–D)', 'Já pratico?'],
              rows: [
                ['1. Beber água e usar protetor solar na Ilha de Faro', '', '☐ Sim'],
                ['2. Praticar exercício físico e evitar excesso de sal', '', '☐ Sim'],
                ['3. Mastigar devagar, comer legumes e lavar os dentes', '', '☐ Sim'],
                ['4. Respirar pelo nariz e evitar fumo de tabaco', '', '☐ Sim']
              ]
            }
          }
        })
      },
      {
        id: 'g4-var-c',
        badge: 'Variante C • Ligar Hábito ↔ Sistema',
        title: 'Duas Colunas para Ligar com Régua (Hábito Saudável ↔ Sistema)',
        targetType: 'matching',
        visualDiagram: 'none',
        pedagogicalReason:
          'Substitui a escrita de letras pelo traçado visual direto entre cada hábito quotidiano e o sistema do corpo humano que ele protege.',
        graphicDesignRules: [
          'Corredor central de 50mm entre Hábito (esquerda) e Sistema (direita)',
          'Pontos de ancoragem visuais simétricos'
        ],
        recommendedFor: 'Adaptação DUA N1 • Execução motora rápida',
        applyToExercise: (base) => ({
          ...base,
          type: 'matching',
          visualDiagram: 'none',
          content: {
            ...base.content,
            matchingPairs: [
              { left: '1. Beber água e proteger a pele na Ilha de Faro', right: 'Sistema Excretor (D)' },
              { left: '2. Praticar exercício e evitar excesso de sal', right: 'Sistema Circulatório (B)' },
              { left: '3. Mastigar bem e escovar os dentes', right: 'Sistema Digestivo (C)' },
              { left: '4. Respirar pelo nariz e evitar fumo', right: 'Sistema Respiratório (A)' }
            ]
          }
        })
      }
    ];
  }

  // 7. Exercícios de Escolha Múltipla (Questão 1, Questão 2, ou genéricos)
  if (exercise.type === 'multiple_choice' || num === '1.' || num === '2.') {
    const opts = exercise.content.options || [
      'Um pedacinho de doce entrou no estômago em vez de ir para os pulmões.',
      'Um pedacinho de doce entrou no tubo do ar (traqueia) em vez de ir para o tubo da comida (esófago).',
      'O doce foi para o coração e isso fez o Martim tossir.',
      'O ar que ele respirou entrou no tubo da comida.'
    ];
    return [
      {
        id: `${exercise.id}-mc-grid`,
        badge: 'Variante A • Grelha 2×2 Simétrica',
        title: 'Escolha Múltipla em Grelha de 2 Colunas [A | B / C | D]',
        targetType: 'multiple_choice',
        visualDiagram: 'none',
        pedagogicalReason:
          'Organiza as 4 opções numa matriz 2×2 equilibrada em vez de uma lista vertical comprida. Poupa 35% de altura na página A4 e facilita a comparação visual rápida.',
        graphicDesignRules: [
          'Grelha CSS 2 colunas (grid-cols-1 md:grid-cols-2) com cartões de igual altura',
          'Quadrícula da letra [A/B/C/D] com 28x28px para assinalar com X'
        ],
        recommendedFor: 'Padrão Oficial IAVE / DGE • Poupança inteligente de papel A4',
        applyToExercise: (base) => ({
          ...base,
          type: 'multiple_choice',
          visualDiagram: 'none',
          content: {
            ...base.content,
            options: opts
          }
        })
      },
      {
        id: `${exercise.id}-tf-grid`,
        badge: 'Variante B • Grelha [V] / [F]',
        title: 'Análise de Todas as Alíneas em Grelha Verdadeiro / Falso',
        targetType: 'true_false',
        visualDiagram: 'none',
        pedagogicalReason:
          'Em vez de escolher apenas 1 opção e ignorar as restantes, o aluno analisa cientificamente cada uma das 4 hipóteses e classifica-a como Verdadeira [V] ou Falsa [F].',
        graphicDesignRules: [
          'Alinhamento tabular à direita das caixas [ V ] e [ F ]',
          'Separadores horizontais suaves para guiar a leitura linha a linha'
        ],
        recommendedFor: 'Aprofundamento Conceptual • Avaliação formativa rigorosa',
        applyToExercise: (base) => ({
          ...base,
          type: 'true_false',
          visualDiagram: 'none',
          content: {
            ...base.content,
            statements: opts
          }
        })
      },
      {
        id: `${exercise.id}-dual-flow`,
        badge: 'Variante C • Dual-Coding + Resposta',
        title: 'Mapa de Sequência Vetorial SVG + Pergunta de Resposta Guiada',
        targetType: 'free_response',
        visualDiagram: 'thinking_map_flow',
        pedagogicalReason:
          'Adiciona um Mapa de Sequência Vetorial SVG (Dual-Coding) para o aluno visualizar as etapas do processo fisiológico antes de escrever a resposta pelas suas próprias palavras.',
        graphicDesignRules: [
          'Diagrama vetorial SVG (Mapa de Fluxo) + 2 linhas pontilhadas de 10mm',
          'Estimula a produção escrita apoiada por organizador gráfico'
        ],
        recommendedFor: 'Nível DUA N2/N3 • Desenvolvimento do raciocínio explicativo',
        applyToExercise: (base) => ({
          ...base,
          type: 'free_response',
          visualDiagram: 'thinking_map_flow',
          content: {
            ...base.content,
            questionPrompt:
              base.content.question ||
              base.content.questionPrompt ||
              'Explica cientificamente o que aconteceu nesta situação:',
            responseLinesCount: 2
          }
        })
      }
    ];
  }

  // 8. Resposta Livre / Super Desafio (Questão 9 ou genéricos)
  return [
    {
      id: `${exercise.id}-free-lines`,
      badge: 'Variante A • Pauta Guiada 11mm',
      title: 'Resposta Científica com Pauta Pontilhada (11mm) + Pista DUA',
      targetType: 'free_response',
      visualDiagram: 'none',
      pedagogicalReason:
        'Oferece linhas pontilhadas com 10–12mm de altura calibradas para a motricidade fina do 1.º Ciclo, acompanhadas por uma Pista DUA de estruturação do raciocínio.',
      graphicDesignRules: [
        'Linhas pontilhadas #94A3B8 com espaçamento vertical de 11mm',
        'Bloco indivisível (break-inside: avoid) — as linhas nunca ficam separadas da pergunta'
      ],
      recommendedFor: 'Questões de síntese e desafios científicos (3.º/4.º Ano)',
      applyToExercise: (base) => ({
        ...base,
        type: 'free_response',
        visualDiagram: 'none',
        content: {
          ...base.content,
          responseLinesCount: base.content.responseLinesCount || 3
        }
      })
    },
    {
      id: `${exercise.id}-free-bubble`,
      badge: 'Variante B • Mapa Mental + Escrita',
      title: 'Organizador Gráfico Vetorial (Mapa de Bolhas SVG) + Linhas de Síntese',
      targetType: 'free_response',
      visualDiagram: 'thinking_map_bubble',
      pedagogicalReason:
        'Antes de redigir a resposta, o aluno organiza as palavras-chave no Mapa de Bolhas Vetorial (ex.: Digestão, Sangue, Temperatura, Energia), combatendo o bloqueio da folha em branco.',
      graphicDesignRules: [
        'Mapa Mental SVG de alto contraste + Pauta de 3 linhas',
        'Suporte de Dupla Codificação (Visual + Verbal)'
      ],
      recommendedFor: 'Alunos com PHDA ou dificuldades de planeamento textual (DUA)',
      applyToExercise: (base) => ({
        ...base,
        type: 'free_response',
        visualDiagram: 'thinking_map_bubble',
        content: {
          ...base.content,
          responseLinesCount: 3
        }
      })
    },
    {
      id: `${exercise.id}-calligraphy`,
      badge: 'Variante C • Pauta Caligráfica Tripla',
      title: 'Pauta Caligráfica Tripla (Céu 28% · Relva 44% · Terra 28%)',
      targetType: 'calligraphy',
      visualDiagram: 'none',
      pedagogicalReason:
        'Substitui a linha simples pela pauta tripla portuguesa (tipo Sebenta), guiando a altura das letras minúsculas (zona central) e das hastes ascendentes/descendentes.',
      graphicDesignRules: [
        'Proporção rigorosa 28% / 44% / 28% com zona central sombreada suave',
        'Ideal para treino caligráfico e alunos com Disgrafia'
      ],
      recommendedFor: '1.º/2.º Ano ou treino de caligrafia cuidada',
      applyToExercise: (base) => ({
        ...base,
        type: 'calligraphy',
        visualDiagram: 'none',
        content: {
          ...base.content,
          calligraphyPrompt: base.content.questionPrompt || base.title,
          sampleText: '',
          lineCount: 3
        }
      })
    }
  ];
}

/**
 * Presets Globais de Layout: permitem transformar todos os exercícios da ficha de uma só vez
 * entre 3 filosofias pedagógicas de design gráfico.
 */
export interface GlobalWorksheetVariantPreset {
  id: 'compact_official' | 'dua_cards_inclusive' | 'dual_coding_visual';
  name: string;
  subtitle: string;
  description: string;
  targetVariantIndex: 0 | 1 | 2;
}

export const GLOBAL_WORKSHEET_PRESETS: GlobalWorksheetVariantPreset[] = [
  {
    id: 'compact_official',
    name: 'Variante Global 1: Layout Oficial Compacto & Tabular',
    subtitle: 'Tabelas Lado-a-Lado • Grelha 2×2 • Recorte Original PDF',
    description:
      'Preserva a estrutura clássica de ficha/teste oficial (3 páginas A4), colocando legendas ao lado das tabelas e opções em grelha 2×2 para máxima economia de papel sem cortes.',
    targetVariantIndex: 0
  },
  {
    id: 'dua_cards_inclusive',
    name: 'Variante Global 2: Adaptação Neuro-Inclusiva DUA (DL 54/2018)',
    subtitle: 'Cartões Isolados • Sem Cópia Mecânica • Grelhas [V]/[F] e [A-E]',
    description:
      'Converte tabelas matriciais complexas em cartões individuais e substitui cópia de palavras longas por escolha direta na frase. Ideal para alunos com Dislexia, Disgrafia, Discalculia ou PHDA.',
    targetVariantIndex: 1
  },
  {
    id: 'dual_coding_visual',
    name: 'Variante Global 3: Dupla Codificação (Esquemas SVG & Ligação 50mm)',
    subtitle: 'Mapas Mentais Vetoriais • Colunas de Ligação • Aprendizagem Visual',
    description:
      'Enriquece os exercícios com Mapas de Fluxo, Mapas em Árvore e Mapas de Bolhas em SVG vetorial, além de colunas de ligação motora (50mm).',
    targetVariantIndex: 2
  }
];

/**
 * Especificação Técnica Completa para o Repositório GitHub da App de Docentes.
 */
export const GITHUB_REPO_ARCHITECTURE: GitHubRepoModuleSpec[] = [
  {
    path: 'src/types/worksheet.ts',
    role: '1. Contrato JSON Universal (Schema TypeScript & Zod)',
    description:
      'Define os 15 tipos de exercícios multimodais (table_activity, visual_observation, word_discrimination, code_matching, multiple_choice, fill_blank, matching, math_problem, etc.), coordenadas box2d [ymin, xmin, ymax, xmax] para recorte de figuras e perfis DUA.',
    techStack: 'TypeScript Strict Interfaces • Compatível com Gemini responseSchema',
    codeSnippet: `export type ExerciseType =
  | 'table_activity'      // Tabelas + Legendas + Caixa de Respostas
  | 'visual_observation'  // Recorte Original do PDF (box2d) + Causa-Efeito
  | 'word_discrimination' // Pares inline [opção1 / opção2] para riscar
  | 'code_matching'       // Barra de códigos [A..E] + Quadrícula [ ]
  | 'multiple_choice'     // Grelha simétrica 2x2 [A/B | C/D]
  | 'fill_blank'          // Banco de palavras + Lacunas 95px
  | 'matching'            // Colunas A-B com corredor central de 50mm
  | 'math_problem'        // Grelha C.R.A. (Dados | Operação | Resposta)
  | 'math_calculation'    // Quadrícula posicional C-D-U (5mm/7mm)
  | 'calligraphy';        // Pauta tripla (Céu 28% · Relva 44% · Terra 28%)`
  },
  {
    path: 'src/components/exercise-views/CroppedPdfFigure.tsx',
    role: '2. Motor de Recorte de Ilustrações Originais do PDF',
    description:
      'Recorta automaticamente qualquer desenho, esquema ou gravura do PDF original do professor através de coordenadas normalizadas [ymin, xmin, ymax, xmax] (0..1000) sobre a página renderizada em PNG pelo Ghostscript / PDF.js.',
    techStack: 'HTML5 Canvas 2D + Ghostscript (Server) / PDF.js (Client)',
    codeSnippet: `// Converte coordenadas normalizadas 0..1000 do Gemini Vision em pixels reais
const [ymin, xmin, ymax, xmax] = figureCrop.box2d;
const sx = Math.floor((xmin / 1000) * img.naturalWidth);
const sy = Math.floor((ymin / 1000) * img.naturalHeight);
const sw = Math.floor(((xmax - xmin) / 1000) * img.naturalWidth);
const sh = Math.floor(((ymax - ymin) / 1000) * img.naturalHeight);
ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);`
  },
  {
    path: 'src/utils/layout-variants-catalog.ts',
    role: '3. Motor de Variantes Pedagógicas (1 Exercício → 3 Layouts DUA)',
    description:
      'Transforma deterministicamente os dados do mesmo exercício entre 3 variantes visuais (ex.: Tabela Matricial ↔ Cartões de Resposta DUA ↔ Colunas de Ligação 50mm) sem alterar o conteúdo pedagógico do docente.',
    techStack: 'Pure TypeScript Transformers • Zero Latência',
    codeSnippet: `// Exemplo: Converter Tabela de Dupla Entrada em Cartões Isolados DUA (Discalculia)
const applyCardsVariant = (exercise: Exercise): Exercise => ({
  ...exercise,
  type: 'table_activity',
  content: {
    ...exercise.content,
    sideBySideLegendAndTable: false,
    structuredTable: undefined,
    answerCards: exercise.content.structuredTable?.rows.map((row, i) => ({
      title: \`\${i + 1}. \${row[0]}\`,
      fields: ['Função (1-4)', 'Sistema (A-C)']
    }))
  }
});`
  },
  {
    path: 'src/utils/neuro-palettes.ts',
    role: '4. Design Tokens Neuro-Acolhedores (WCAG AAA & Baixo Deslumbramento)',
    description:
      '6 paletas clínicas dessaturadas (Creme Aveia, Sálvia Zen, Areia Duna, Nevoeiro Nórdico, Lavanda Serena, Algodão Neutro) injetadas via variáveis CSS (--neuro-paper-bg, --neuro-surface-bg, --neuro-accent) para reduzir o stress visual (Síndrome de Irlen / Dislexia / PHDA).',
    techStack: 'CSS Custom Properties + Tailwind CSS v4',
    codeSnippet: `:root {
  --neuro-paper-bg: #F4F8F5;   /* Sálvia Suave & Eucalipto */
  --neuro-surface-bg: #E6F0EA; /* Caixas de apoio e tabelas */
  --neuro-border: #B8D0C2;     /* Bordas suaves sem ruído */
  --neuro-accent: #1E4D3B;     /* Títulos com contraste > 8.5:1 */
}`
  },
  {
    path: 'src/utils/print-helpers.ts & src/index.css',
    role: '5. Motor Anti-Corte de Impressão A4 (210×297mm)',
    description:
      'Calcula o orçamento de altura em milímetros (257mm úteis por folha A4) e aplica blindagem CSS (@media print + break-inside: avoid) para que nenhuma tabela, legenda ou exercício fique partido a meio entre duas páginas.',
    techStack: 'CSS Fragmentation Level 3 + Estimador Determinístico em mm',
    codeSnippet: `@media print {
  @page { size: A4 portrait; margin: 12mm; }
  .exercise-print-block {
    break-inside: avoid !important;
    page-break-inside: avoid !important;
  }
}`
  },
  {
    path: 'src/utils/docx-exporter.ts & src/utils/teacher-solutions.ts',
    role: '6. Exportador Word Editável (.docx OpenXML) & Guia de Correção do Professor',
    description:
      'Gera documentos Microsoft Word (.docx) estruturados com tabelas reais, caixas de códigos e margem de furação ISO 838 (19mm), suportando tanto a Versão do Aluno como o Guia de Correção do Professor (cotações de 100 pontos e critérios).',
    techStack: 'docx (OpenXML Builder) • Zero Server Dependency',
    codeSnippet: `const bytes = await buildWorksheetDocxBuffer(config, teacherKeyMode);
// Descarrega ficha-formatada-dua.docx ou ficha-guia-professor.docx`
  },
  {
    path: 'src/components/InteractiveFigureCropModal.tsx & ClassroomFocusModal.tsx',
    role: '7. Recorte Manual Interativo sobre o PDF & Modo Quadro Interativo (PHDA)',
    description:
      'Permite ao docente ajustar com o rato a caixa de recorte box2d [ymin, xmin, ymax, xmax] sobre a página original do PDF e projetar 1 exercício de cada vez no Quadro Interativo com Régua de Leitura DUA e Revelação de Soluções.',
    techStack: 'React 19 + HTML5 Canvas 2D + Keyboard Navigation',
    codeSnippet: `<InteractiveFigureCropModal figureCrop={crop} documentPages={pages} onSaveCrop={updateCrop} />
<ClassroomFocusModal config={config} initialExerciseIndex={idx} />`
  }
];

/**
 * Gera o documento Markdown completo (README.md + SKILL.md + Guia de Arquitetura)
 * pronto a colocar no repositório GitHub da App para Docentes.
 */
export function generateGitHubRepoMarkdown(exercises: Exercise[]): string {
  const variantSummaryLines = exercises
    .map((ex) => {
      const variants = getVariantsForExercise(ex);
      const vList = variants
        .map((v) => `  - **${v.badge}** — *${v.title}* (\`${v.targetType}\`): ${v.pedagogicalReason}`)
        .join('\n');
      return `### ${ex.groupLabel ? `${ex.groupLabel} — ` : `${ex.number} `}${ex.title}\n${vList}`;
    })
    .join('\n\n');

  return `# 🇵🇹 FichaCriativa Layout Engine — Repositório GitHub para App de Docentes (1.º Ciclo)

> **Objetivo do Repositório**: Motor open-source/modular de **Design Gráfico, Adaptação DUA (Decreto-Lei n.º 54/2018), Dupla Codificação (SVG), Exportação Word (.docx) e Paginação A4 Anti-Corte** para fichas de trabalho e avaliação do 1.º Ciclo em Portugal.
> **Regra de Ouro**: Preserva **100% do conteúdo original** enviado pelo docente (texto, tabelas, desenhos e esquemas), transformando apenas a apresentação visual, acessibilidade e paginação.

---

## 📦 1. O que deve estar no teu Repositório do GitHub?

Para implementares este motor na tua aplicação para professores, estrutura o repositório com estes módulos e dependências (\`docx\`, \`mammoth\`, \`@google/genai\`, \`lucide-react\`, \`express\`, \`multer\`):

\`\`\`text
fichacriativa-layout-engine/
├── README.md                                  # Documentação da arquitetura e variantes DUA
├── GITHUB_TEACHER_APP_KIT.md                  # Guia detalhado de stack, dependências e variantes
├── SKILL.md                                   # Regras gráficas 1.º Ciclo (para agentes IA / Claude / Cursor)
├── package.json                               # Dependências (docx, mammoth, @google/genai, express, vite)
├── schemas/
│   └── worksheet.schema.json                  # Contrato JSON estrito para extração multimodal
├── prompts/
│   └── multimodal-layout-extractor.md         # System Prompt para Gemini Vision (Tabelas + box2d de Figuras)
├── src/
│   ├── types/
│   │   └── worksheet.ts                       # Interfaces TypeScript (15 tipos de exercícios + box2d)
│   ├── utils/
│   │   ├── parser.ts                          # Normalizador determinístico + Detetor de Tabelas Markdown
│   │   ├── layout-variants-catalog.ts         # Motor de Variantes (1 Exercício -> 3 Layouts DUA com explicação)
│   │   ├── teacher-solutions.ts               # Guia de Correção do Professor (100 pontos + Critérios)
│   │   ├── docx-exporter.ts                   # Exportador Microsoft Word Editável (.docx OpenXML)
│   │   ├── neuro-palettes.ts                  # 6 Paletas Neuro-Acolhedoras (Dislexia, PHDA, Conforto Visual)
│   │   └── print-helpers.ts                   # Cálculo de orçamento A4 (257mm) e anti-orfandade
│   └── components/
│       ├── InteractiveFigureCropModal.tsx     # Ajuste Manual da Caixa de Recorte sobre o PDF (Drag & Sliders)
│       ├── ClassroomFocusModal.tsx            # Modo Quadro Interativo / Foco de Aula (Régua Leitura + Soluções)
│       ├── GitHubVariantsStudioModal.tsx      # Estúdio de Variantes & Exportação GitHub
│       ├── exercise-views/
│       │   ├── TableActivityView.tsx          # Tabelas HTML + Legendas Lado-a-Lado + Caixa de Respostas
│       │   ├── VisualObservationView.tsx      # Figura Recortada do PDF + Grelha Causa-Efeito
│       │   ├── CroppedPdfFigure.tsx           # Recorte Canvas 2D [ymin, xmin, ymax, xmax] do PDF original
│       │   ├── WordDiscriminationView.tsx     # Cápsulas inline [opção1 / opção2] para riscar
│       │   ├── CodeMatchingView.tsx           # Associação de códigos [A..E] com quadrícula [ ]
│       │   └── ExerciseRenderer.tsx           # Contentor blindado (break-inside: avoid) + Verbos de Ação
│       └── svg-diagrams/
│           └── PedagogicalSvgDiagrams.tsx     # Esquemas Vetoriais (Bar Model, MAB, Mapas Mentais)
\`\`\`

---

## 🛠️ 2. O que deves usar para implementar na tua App para Professores?

1. **Frontend (React 19 + TypeScript + Tailwind CSS v4)**:
   - Usa variáveis CSS semânticas (\`--neuro-paper-bg\`, \`--neuro-surface-bg\`, \`--neuro-border\`, \`--neuro-accent\`) para que o professor possa mudar a paleta neuro-acolhedora de toda a ficha em tempo real.
   - Carrega as fontes escolares do 1.º Ciclo: **Lexend** (anti-crowding), **Andika** (alfabetização com \`a\` e \`g\` de 1 andar) e **Atkinson Hyperlegible** (diferenciação \`b/d/p/q\`).
2. **Backend de Leitura Multimodal de Documentos (Node.js / Express + Ghostscript / PDF.js + Gemini Vision)**:
   - **Passo 1**: Renderiza cada página do PDF enviado pelo professor em PNG (150–200 DPI) usando \`Ghostscript\` no servidor ou \`pdfjs-dist\` no browser.
   - **Passo 2**: Envia o PDF/imagens ao modelo \`gemini-3.1-flash-lite\` com \`responseMimeType: "application/json"\` para extrair simultaneamente:
     - \`structuredTable\` (\`headers\` + \`rows\`)
     - \`legendBox\` e \`answerCards\`
     - \`figureCrop: { pageIndex, box2d: [ymin, xmin, ymax, xmax] }\` para recortar os desenhos originais do PDF!
3. **Motor de Impressão e Exportação PDF (\`@media print\` + \`break-inside: avoid\`)**:
   - Cada exercício é envolvido por \`.exercise-print-block { break-inside: avoid; page-break-inside: avoid; }\`, garantindo que tabelas e legendas nunca ficam partidas ao meio entre duas folhas A4.

---

## 🧩 3. Catálogo de Variantes de Layout por Exercício (Com Explicação Pedagógica)

${variantSummaryLines}
`;
}
