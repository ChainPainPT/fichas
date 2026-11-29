import type { Exercise } from '../types/worksheet.ts';

export interface ExerciseSolutionInfo {
  points: number;
  pointsLabel: string;
  answerSummary: string;
  detailedSteps: string[];
  gradingCriteria: string;
}

/**
 * Fornece a chave de correção oficial, respostas esperadas e critérios de cotação (100 pontos totais)
 * para o Modo "Guia de Correção do Professor", preservando também dicas personalizadas do docente.
 */
export function getExerciseSolutionInfo(exercise: Exercise): ExerciseSolutionInfo {
  const num = (exercise.number || '').trim();
  const group = (exercise.groupLabel || '').toUpperCase();
  const titleLower = (exercise.title || '').toLowerCase();

  // Respeitar pontos personalizados se definidos pelo professor
  const customPoints = exercise.points ? parseInt(exercise.points.replace(/\D/g, ''), 10) : null;

  // 1. Questão 1 (Engasgamento do Martim — Escolha Múltipla / V-F / Sequência)
  if (num === '1.' || titleLower.includes('viagem do ar e da comida')) {
    const pts = customPoints || 8;
    return {
      points: pts,
      pointsLabel: `${pts} pts`,
      answerSummary: 'Opção Correta: [ B ] — Um pedacinho de doce entrou no tubo do ar (traqueia) em vez de ir para o tubo da comida (esófago).',
      detailedSteps: [
        'Alínea A: Falsa (o estômago pertence ao sistema digestivo e não provoca reflexo de tosse).',
        'Alínea B: Verdadeira (a epiglote não fechou a tempo porque o Martim riu enquanto engolia, deixando entrar alimento na traqueia).',
        'Alínea C: Falsa (os alimentos nunca vão diretamente para o coração).',
        'Alínea D: Falsa (a entrada de ar no esófago não provoca engasgamento respiratório).'
      ],
      gradingCriteria: 'Identifica corretamente a relação entre a faringe/epiglote e a proteção da traqueia durante a deglutição.'
    };
  }

  // 2. Questão 2 (Corrida no Parque / Coração — Escolha Múltipla)
  if (num === '2.' || titleLower.includes('corrida no parque')) {
    const pts = customPoints || 8;
    return {
      points: pts,
      pointsLabel: `${pts} pts`,
      answerSummary: 'Opção Correta: [ C ] — Para bombear o sangue mais depressa, levando mais oxigénio e nutrientes aos músculos das pernas.',
      detailedSteps: [
        'Durante o esforço físico, os músculos consomem mais energia.',
        'O coração acelera os batimentos (frequência cardíaca) para transportar mais oxigénio (dos pulmões) e nutrientes até às células musculares.'
      ],
      gradingCriteria: 'Compreende a função de transporte do sangue impulsionado pelo coração durante o exercício físico.'
    };
  }

  // 3. Questão 3 (Grande Tabela das Funções — 5 Órgãos)
  if (num === '3.' || titleLower.includes('grande tabela das funções')) {
    const pts = customPoints || 15;
    return {
      points: pts,
      pointsLabel: `${pts} pts (3 pts × 5 órgãos)`,
      answerSummary: '1. Pulmões → Função 3 | Sistema B • 2. Boca → Função 1 | Sistema A • 3. Esófago → Função 4 | Sistema A • 4. Estômago → Função 2 | Sistema A • 5. Coração → Função 4 (impulsionar sangue) | Sistema C',
      detailedSteps: [
        '1. Pulmões: Função [ 3 ] (Trocas gasosas: oxigénio/dióxido de carbono) | Sistema [ B ] (Respiratório)',
        '2. Boca: Função [ 1 ] (Mastigar e ensalivar) | Sistema [ A ] (Digestivo)',
        '3. Esófago: Função [ 4 ] (Empurrar os alimentos até ao estômago) | Sistema [ A ] (Digestivo)',
        '4. Estômago: Função [ 2 ] (Transformar alimentos em quimo com suco gástrico) | Sistema [ A ] (Digestivo)',
        '5. Coração: Função [ 4 / Bombear sangue ] | Sistema [ C ] (Circulatório)'
      ],
      gradingCriteria: '1,5 pontos por cada função correta + 1,5 pontos por cada sistema corretamente associado.'
    };
  }

  // 4. Questão 4 (A Encruzilhada da Faringe e o Papel da Epiglote — Ilustração do PDF)
  if (num === '4.' || titleLower.includes('encruzilhada da faringe') || exercise.type === 'visual_observation') {
    const pts = customPoints || 12;
    return {
      points: pts,
      pointsLabel: `${pts} pts`,
      answerSummary: 'Isto acontece porque a epiglote é uma "portinha" (válvula de cartilagem) situada na faringe que baixa e tapa a entrada da traqueia quando engolimos, logo impede que a comida entre nas vias respiratórias e nos engasguemos.',
      detailedSteps: [
        'Causa: Ao engolirmos o bolo alimentar, a epiglote inclina-se e fecha a abertura da laringe/traqueia (tubo do ar).',
        'Efeito: O alimento segue apenas pelo esófago até ao estômago, impedindo o engasgamento e protegendo os pulmões.'
      ],
      gradingCriteria: '6 pts pela identificação da ação mecânica da epiglote (fechar a traqueia) + 6 pts pela consequência (encaminhar o alimento para o esófago sem engasgar).'
    };
  }

  // 5. Grupo I (Engenharia dos Sistemas do Corpo Humano — A a E)
  if (group === 'GRUPO I' || titleLower.includes('engenharia dos sistemas')) {
    const pts = customPoints || 15;
    return {
      points: pts,
      pointsLabel: `${pts} pts (3 pts × 5 sistemas)`,
      answerSummary: '1 → Função II | Sistema C (Digestivo) • 2 → Função IV | Sistema A (Respiratório) • 3 → Função I | Sistema B (Circulatório) • 4 → Função III | Sistema D (Excretor/Urinário) • 5 → Função V | Sistema E (Excretor/Pele)',
      detailedSteps: [
        '1. Boca, Esófago, Estômago, Intestinos → Função [ II ] | Sistema [ C ] (Digestivo)',
        '2. Fossas nasais, Faringe, Laringe, Traqueia, Brônquios, Pulmões → Função [ IV ] | Sistema [ A ] (Respiratório)',
        '3. Coração, Artérias, Veias e Vasos Capilares → Função [ I ] | Sistema [ B ] (Circulatório)',
        '4. Rins, Ureteres, Bexiga e Uretra → Função [ III ] | Sistema [ D ] (Excretor — Aparelho Urinário)',
        '5. Glândulas Sudoríparas e Poros da Pele → Função [ V ] | Sistema [ E ] (Excretor — Pele)'
      ],
      gradingCriteria: '3 pontos por cada conjunto de órgãos associado corretamente à respetiva função e letra do sistema.'
    };
  }

  // 6. Grupo II (O Diário de Bordo da Turma 41 — Preenchimento de Lacunas)
  if (group === 'GRUPO II' || titleLower.includes('diário de bordo')) {
    const pts = customPoints || 14;
    return {
      points: pts,
      pointsLabel: `${pts} pts (2 pts × 7 lacunas)`,
      answerSummary: '1.º Rins → Excretor • 2.º Pulmões → Respiratório • 3.º Coração → Circulatório • 4.º Intestino delgado (Sistema Digestivo)',
      detailedSteps: [
        'Frase 1: "...somos dois órgãos em forma de feijão chamados [ rins ] e pertencemos ao sistema [ excretor ]."',
        'Frase 2: "...somos dois órgãos esponjosos chamados [ pulmões ] e fazemos parte do sistema [ respiratório ]."',
        'Frase 3: "...sou um músculo incansável chamado [ coração ] e sou o motor do sistema [ circulatório ]."',
        'Frase 4: "...a absorção dos nutrientes para o sangue ocorre no [ intestino delgado ], órgão do sistema digestivo."'
      ],
      gradingCriteria: '2 pontos por cada termo científico preenchido no local correto (descontar apenas 0,5 pts em caso de erro ortográfico que não comprometa o conceito).'
    };
  }

  // 7. Grupo III (Detetive da Ciência — Riscar a Palavra Incorreta)
  if (group === 'GRUPO III' || exercise.type === 'word_discrimination') {
    const pts = customPoints || 12;
    return {
      points: pts,
      pointsLabel: `${pts} pts (2 pts × 6 pares)`,
      answerSummary: 'Palavras a RISCAR (incorretas): a) reprodutor / acumular • b) urina • c) traqueia / brônquio • d) intestino grosso',
      detailedSteps: [
        'a) Riscar "reprodutor" (fica: excretor) e riscar "acumular" (fica: eliminar).',
        'b) Riscar "urina" (fica: suor).',
        'c) Riscar "traqueia" (fica: epiglote) e riscar "brônquio" (fica: esófago).',
        'd) Riscar "intestino grosso" (fica: intestino delgado).'
      ],
      gradingCriteria: '2 pontos por cada par onde o aluno risca o termo cientificamente incorreto (ou sublinha inequivocamente o correto, em caso de adaptação DUA).'
    };
  }

  // 8. Grupo IV (Hábitos de Saúde e Cidadania — Associação de Códigos A a D)
  if (group === 'GRUPO IV' || exercise.type === 'code_matching') {
    const pts = customPoints || 8;
    return {
      points: pts,
      pointsLabel: `${pts} pts (2 pts × 4 itens)`,
      answerSummary: 'Item 1 → [ D ] (Sistema Excretor) • Item 2 → [ B ] (Sistema Circulatório) • Item 3 → [ C ] (Sistema Digestivo) • Item 4 → [ A ] (Sistema Respiratório)',
      detailedSteps: [
        '[ D ] 1. Beber muita água ao longo do dia e usar protetor solar na praia da Ilha de Faro para proteger a pele.',
        '[ B ] 2. Praticar exercício físico regular e evitar comer alimentos com excesso de sal e gorduras saturadas.',
        '[ C ] 3. Mastigar devagar os alimentos, comer legumes frescos e escovar os dentes após as refeições.',
        '[ A ] 4. Respirar sempre pelo nariz (que aquece e filtra o ar) e evitar ambientes com fumo de tabaco.'
      ],
      gradingCriteria: '2 pontos por cada hábito quotidiano associado ao sistema que protege diretamente.'
    };
  }

  // 9. Questão 9 / Super Desafio (Mergulho na Praia de Faro / Digestão)
  const pts = customPoints || 8;
  return {
    points: pts,
    pointsLabel: `${pts} pts`,
    answerSummary:
      exercise.teacherTips ||
      'Após a refeição, grande parte do sangue está concentrada no sistema digestivo (estômago e intestinos) para realizar a digestão. O choque térmico da água fria pode desviar o sangue bruscamente para manter a temperatura corporal e os músculos, interrompendo a digestão (congestão).',
    detailedSteps: [
      '1. Referir que após o almoço o sangue circula em maior quantidade nos órgãos do sistema digestivo.',
      '2. Explicar que o contacto repentino com a água fria ou esforço intenso exige sangue nos músculos e na pele (choque térmico), podendo parar a digestão.'
    ],
    gradingCriteria: '4 pts por relacionar a digestão com a circulação sanguínea + 4 pts por explicar o efeito do choque térmico da água fria.'
  };
}
