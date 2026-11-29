# 🇵🇹 FichaCriativa Layout Engine — Kit GitHub para App de Docentes (1.º Ciclo)

Este repositório contém a arquitetura completa, contratos TypeScript, motor de **Variantes de Layout DUA (Decreto-Lei n.º 54/2018)**, recorte automático de ilustrações do PDF (`CroppedPdfFigure`), paletas neuro-acolhedoras e paginação A4 anti-corte (`break-inside: avoid`) para uma **Aplicação de Design e Formatação de Fichas para Professores do 1.º Ciclo**.

---

## 🛠️ 1. O que deves usar para implementar na tua App para Docentes/Professores?

### A. Stack Tecnológica Recomendada
1. **Frontend & Motor de Renderização Visual**:
   - **React 19 + TypeScript + Tailwind CSS v4**
   - **Variáveis CSS Semânticas Neuro-Acolhedoras** (`--neuro-paper-bg`, `--neuro-surface-bg`, `--neuro-border`, `--neuro-accent`, `--neuro-ink`): permitem mudar o tom de fundo e contraste de toda a ficha em tempo real sem sobrecarregar visualmente o aluno.
   - **Fontes Escolares 1.º Ciclo**:
     - `Lexend` (reduz o *crowding* visual e melhora a fluência leitora).
     - `Andika` (desenhada para alfabetização com letras `a` e `g` de 1 andar, idênticas à escrita manual da criança).
     - `Atkinson Hyperlegible` (diferenciação máxima de espelhamentos `b/d/p/q` para Dislexia).

2. **Pipeline de Leitura Multimodal de Documentos do Professor (PDF / Word / Imagem)**:
   - **Problema Real**: Muitos professores enviam PDFs gerados por *Microsoft Print to PDF* ou digitalizações onde o texto não existe como fonte selecionável (apenas curvas vetoriais e tiras de imagem).
   - **Solução Implementada (`server.ts`)**:
     1. **Rasterização de Páginas**: Usa `Ghostscript` (`/usr/bin/gs -sDEVICE=png16m -r150`) no backend ou `pdfjs-dist` no browser para converter cada página do PDF num PNG de alta definição.
     2. **Extração Multimodal Estruturada (`gemini-3.1-flash-lite`)**: Envia o PDF ao modelo com `responseMimeType: "application/json"` para extrair 100% do texto original e detetar:
        - `structuredTable`: cabeçalhos (`headers`) e linhas (`rows`) de todas as tabelas.
        - `legendBox` e `answerCards`: caixas de códigos (`[1..4]`, `[A..E]`) e grelhas de resposta.
        - `figureCrop: { pageIndex, box2d: [ymin, xmin, ymax, xmax] }`: coordenadas normalizadas (`0..1000`) de qualquer desenho, esquema ou ilustração científica original do PDF.
     3. **Recorte Automático de Ilustrações (`CroppedPdfFigure.tsx`)**: Um `<canvas>` HTML5 recorta exatamente a região `box2d` da página PNG correspondente, preservando a ilustração original do docente dentro do novo layout formatado.

3. **Motor Determinístico de Variantes de Layout (`src/utils/layout-variants-catalog.ts`)**:
   - Em vez de chamar um LLM sempre que o professor quer mudar o estilo visual de um exercício, o motor converte instantaneamente o mesmo objeto JSON entre **3 Variantes Pedagógicas DUA** (com explicação técnica e regras gráficas).

4. **Motor Anti-Corte de Impressão A4 (`src/utils/print-helpers.ts` + `@media print`)**:
   - Cada bloco de exercício é protegido por `break-inside: avoid; page-break-inside: avoid;`.
   - O estimador `calculatePageBudget()` calcula a altura em milímetros face aos `257mm` úteis de uma página A4 e injeta cabeçalhos de continuação automáticos a partir da Página 2.

5. **Ferramentas Avançadas para o Docente (`docx`, Guia de Correção, Recorte Interativo e Modo Quadro)**:
   - **Exportação Word Editável (`.docx`)**: Pacote `docx` (`src/utils/docx-exporter.ts`) gera tabelas OpenXML reais, caixas de legenda e margens ISO 838 (19mm).
   - **Guia de Correção do Professor (`src/utils/teacher-solutions.ts`)**: Interruptor `Aluno ↔ Guia Professor` com soluções completas e cotações (`100 pontos`).
   - **Recorte Manual Interativo (`src/components/InteractiveFigureCropModal.tsx`)**: Ajuste visual com o rato da caixa `box2d` sobre a página original do PDF.
   - **Modo Quadro Interativo / Foco PHDA (`src/components/ClassroomFocusModal.tsx`)**: Projeção de 1 exercício de cada vez com Régua de Leitura DUA e revelação passo-a-passo da solução.

---

## 📂 2. O que deve estar no Repositório do GitHub?

```text
fichacriativa-layout-engine/
├── README.md                                  # Documentação principal e comandos de execução
├── GITHUB_TEACHER_APP_KIT.md                  # Este guia de arquitetura, stack e catálogo de variantes
├── SKILL.md                                   # Skill para agentes IA com regras gráficas do 1.º Ciclo
├── package.json                               # Scripts (Vite + esbuild) e dependências (docx, mammoth, @google/genai)
├── schemas/
│   └── worksheet.schema.json                  # JSON Schema formal dos 15 tipos de exercícios multimodais
├── prompts/
│   └── multimodal-layout-extractor.md         # System Prompt para Gemini Vision (Tabelas + box2d)
├── server.ts                                  # API Express + Ghostscript PDF-to-PNG + Gemini Multimodal
├── src/
│   ├── types/
│   │   └── worksheet.ts                       # Contrato TypeScript (15 ExerciseTypes + FigureCropData + DUA)
│   ├── utils/
│   │   ├── layout-variants-catalog.ts         # Catálogo de 3 Variantes por Exercício + Explicação Pedagógica
│   │   ├── teacher-solutions.ts               # Soluções oficiais, cotações (100 pts) e critérios do docente
│   │   ├── docx-exporter.ts                   # Gerador de ficheiros Microsoft Word (.docx) editáveis
│   │   ├── pt-curriculum.ts                   # Fichas de referência (incluindo EM_Casa.pdf 4.º Ano completa)
│   │   ├── parser.ts                          # Normalizador determinístico + Parser de Tabelas Markdown
│   │   ├── neuro-palettes.ts                  # 6 Paletas Neuro-Acolhedoras (Creme Aveia, Sálvia Zen, etc.)
│   │   └── print-helpers.ts                   # Cálculo de orçamento A4 (257mm) e anti-orfandade
│   └── components/
│       ├── InteractiveFigureCropModal.tsx     # Ajuste Manual da Caixa de Recorte sobre o PDF
│       ├── ClassroomFocusModal.tsx            # Modo Quadro Interativo / Foco de Aula (PHDA)
│       ├── GitHubVariantsStudioModal.tsx      # Estúdio Interativo de Variantes & Exportação GitHub
│       ├── NeuroPalettePanel.tsx              # Seletor de Paletas Neuro-Acolhedoras
│       ├── WorksheetPreview.tsx               # Folha A4 (210x297mm) com Margem de Furação (19mm)
│       ├── exercise-views/
│       │   ├── ExerciseRenderer.tsx           # Barra de Variantes A/B/C inline + Explicação DUA + Anti-Corte
│       │   ├── TableActivityView.tsx          # Tabelas HTML + Legenda Lado-a-Lado + Caixa de Respostas
│       │   ├── VisualObservationView.tsx      # Ilustração Recortada do PDF + Grelha Causa-Efeito
│       │   ├── CroppedPdfFigure.tsx           # Recorte Canvas 2D [ymin, xmin, ymax, xmax] do PDF original
│       │   ├── WordDiscriminationView.tsx     # Cápsulas inline [opção1 / opção2] para riscar
│       │   └── CodeMatchingView.tsx           # Associação de códigos [A..E] com quadrícula [ ]
│       └── svg-diagrams/
│           └── PedagogicalSvgDiagrams.tsx     # Esquemas Vetoriais (Bar Model C.R.A., MAB, Mapas Mentais)
```

---

## 🧩 3. Variantes dos Exercícios com Explicação Pedagógica e Gráfica

Cada exercício da ficha possui **3 Variantes de Layout** que o professor pode alternar com 1 clique:

### Questão 1 & Questão 2 (Compreensão Científica — Engasgamento e Ritmo Cardíaco)
* **Variante A — Grelha 2×2 Escolha Múltipla Simétrica (`multiple_choice`)**:
  * *Explicação*: Organiza as 4 opções `[A | B / C | D]` em matriz 2×2 em vez de lista vertical, poupando 35% de altura na página A4 e facilitando a comparação visual rápida.
* **Variante B — Grelha Verdadeiro / Falso Tabular (`true_false`)**:
  * *Explicação*: Converte as 4 hipóteses em afirmações autónomas com caixas `[ V ] [ F ]` alinhadas à direita, avaliando o raciocínio do aluno em cada alínea.
* **Variante C — Dual-Coding com Mapa de Sequência SVG + Resposta Guiada (`free_response` + `thinking_map_flow`)**:
  * *Explicação*: Adiciona um Mapa de Fluxo Vetorial SVG para o aluno estruturar visualmente as etapas do processo fisiológico antes de escrever.

### Questão 3 (A Grande Tabela das Funções — Pulmões, Boca, Esófago, Estômago, Coração)
* **Variante A — Legenda + Tabela Matricial Lado-a-Lado (`table_activity` 6+6 Colunas)**:
  * *Explicação*: Posiciona a legenda de Funções (`1–4`) e Sistemas (`A–C`) exatamente à esquerda da tabela de 3 colunas. Elimina o erro clássico em que a legenda fica numa página e a tabela noutra, reduzindo a sobrecarga da memória de trabalho.
* **Variante B — Cartões de Resposta Isolados DUA (`table_activity` com `answerCards`)**:
  * *Explicação*: Substitui a tabela matricial de dupla entrada por 5 cartões independentes (`1. Pulmões → [Função: ☐] [Sistema: ☐]`). Essencial para alunos com **Discalculia ou dificuldades visuo-espaciais** que se perdem no cruzamento linha/coluna.
* **Variante C — Duas Colunas para Ligar com Régua + Mapa em Árvore SVG (`matching` 50mm)**:
  * *Explicação*: Transforma a codificação alfanumérica num exercício motor de ligação com corredor central de `50mm` e pontos de ancoragem (`•`).

### Questão 4 (A Encruzilhada da Faringe e o Papel da Epiglote — Ilustração do PDF)
* **Variante A — Recorte Original do PDF + Grelha Científica Causa-Efeito Lado-a-Lado (`visual_observation`)**:
  * *Explicação*: Recorta a ilustração anatómica original da Página 3 do PDF (`box2d: [122, 165, 385, 558]`) à esquerda e coloca à direita a pauta guiada com frase-andaime (*"Isto acontece porque a epiglote é [Causa], logo [Efeito]."*).
* **Variante B — Recorte Original do PDF + Preenchimento de Lacunas com Banco de Palavras (`fill_blank` + `figureCrop`)**:
  * *Explicação*: Mantém a gravura original do PDF no topo, mas substitui a redação longa por 3 frases estruturadas com banco de palavras (`epiglote`, `traqueia`, `esófago`, `engasgarmos`). Ideal para alunos com Dislexia/Disortografia (DUA N1).
* **Variante C — Recorte Original + Mapa Vetorial de Sequência da Deglutição (`visual_observation` + `thinking_map_flow`)**:
  * *Explicação*: Combina a ilustração anatómica com um Mapa de Fluxo SVG de 3 etapas para explicitar a sequência temporal da deglutição.

### Grupo I (A Engenharia dos Sistemas do Corpo Humano — Sistemas A a E)
* **Variante A — Tabela de Consulta (Colunas X/Y) + Caixa de Respostas em 5 Cartões (`table_activity`)**:
  * *Explicação*: Separa a zona de leitura (Tabela de Órgãos e Funções) da zona de registo motor (Caixa de Respostas no fundo), mantendo tudo unido na mesma página A4.
* **Variante B — Associação Rápida por Código Único `[A a E]` (`code_matching`)**:
  * *Explicação*: Simplifica a tarefa de dupla entrada (Número + Letra) para associação de 1 passo com quadrícula `[ ]` à esquerda de cada afirmação, poupando 35% de altura vertical.
* **Variante C — Colunas de Ligação Direta 50mm (`matching`)**:
  * *Explicação*: Correspondência por traçado direto entre os 5 conjuntos de órgãos e as respetivas funções.

### Grupo II (O Diário de Bordo da Turma 41 — Vocabulário Científico)
* **Variante A — Caixa de Palavras de Apoio no Topo + Frases com Lacunas de 95px (`fill_blank`)**:
  * *Explicação*: Banco de palavras no topo para o aluno ir riscando à medida que preenche as lacunas largas (`min-w-[95px]`, entrelinha `1.85`).
* **Variante B — Pares Inline na Frase Sem Cópia Mecânica (`word_discrimination`)**:
  * *Explicação*: Incorpora as opções diretamente na frase (`[rins / pulmões]`, `[excretor / digestivo]`) para o aluno apenas riscar a incorreta. Elimina o erro de transcrição ortográfica em alunos com **Disgrafia**.
* **Variante C — Tabela Síntese do Diário de Bordo (`table_activity`)**:
  * *Explicação*: Converte o texto narrativo numa tabela de 3 colunas (*Pista Fisiológica | Órgão | Sistema*) para leitura rápida focada (PHDA).

### Grupo III (Detetive da Ciência — Discriminação de Conceitos)
* **Variante A — Cápsulas de Contraste Inline `[conceito 1 / conceito 2]` (`word_discrimination`)**:
  * *Explicação*: Destaca cada par com uma moldura visual e barra `/`, isolando o alvo motor onde o aluno deve riscar.
* **Variante B — Grelha Verdadeiro / Falso `[ V ] [ F ]` (`true_false`)**:
  * *Explicação*: Julgamento formal de validade científica em coluna tabular alinhada à direita.
* **Variante C — Lacunas com Banco de Conceitos Corretos (`fill_blank`)**:
  * *Explicação*: Remove a palavra intrusa da frase para alunos cuja memória visual tende a fixar o distrator errado.

### Grupo IV (Hábitos de Saúde e Cidadania — Quem faz o quê?)
* **Variante A — Barra de Códigos `[A..D]` + Cartões Numerados com Quadrícula `[ ]` (`code_matching`)**:
  * *Explicação*: Blindado com `break-inside: avoid` para que os 4 itens nunca fiquem partidos entre duas páginas (como acontecia entre as páginas 4 e 5 do PDF original).
* **Variante B — Tabela Checklist de Cidadania e Saúde (`table_activity`)**:
  * *Explicação*: Adiciona uma 3.ª coluna de autoavaliação de hábitos saudáveis (`Já pratico? ☐ Sim`).
* **Variante C — Ligar Hábito Saudável ↔ Sistema Protegido (`matching`)**:
  * *Explicação*: Ligação direta com régua através de corredor central de `50mm`.
