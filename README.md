# 🇵🇹 FichaCriativa Layout Engine — Design Gráfico, Variantes DUA & Paginação A4 (1.º Ciclo)

> **Motor Open-Source & Kit de Arquitetura para Aplicações de Docentes (1.º Ciclo do Ensino Básico em Portugal)**  
> **Regra de Ouro**: Este motor **não inventa nem altera conteúdos pedagógicos**. Preserva **100% do texto, tabelas, esquemas e ilustrações originais** enviados pelo professor (PDF, Word `.docx`, Markdown ou Texto) e reestrutura apenas o **Design Gráfico, Variantes Pedagógicas DUA (Decreto-Lei n.º 54/2018), Paletas Neuro-Acolhedoras e Paginação A4 Anti-Corte**.

---

## ✨ Funcionalidades Principais para a App de Professores

1. **Preservação Multimodal de Tabelas, Legendas e Ilustrações (`server.ts` + `CroppedPdfFigure.tsx`)**:
   - **Rasterização de PDF**: Converte cada página do PDF enviado pelo professor em PNG de alta definição (`150 DPI` via Ghostscript no servidor ou `pdfjs-dist` no cliente), resolvendo o problema de PDFs do *Microsoft Print to PDF* onde o texto e desenhos não são selecionáveis.
   - **Extração Estruturada (`schemas/worksheet.schema.json`)**: Deteta tabelas (`structuredTable`), caixas de códigos (`legendBox`), cartões de resposta (`answerCards`), pares de conceitos (`[opção1 / opção2]`) e coordenadas de recorte `box2d: [ymin, xmin, ymax, xmax]` (`0..1000`).
   - **Recorte Automático de Gravuras Originais**: O componente `<CroppedPdfFigure />` recorta em `<canvas>` a ilustração científica ou esquema original do PDF do docente e integra-o lado-a-lado com a pauta de resposta.

2. **Catálogo de 3 Variantes de Layout por Exercício com Explicação Pedagógica (`src/utils/layout-variants-catalog.ts`)**:
   - Cada exercício da ficha dispõe de **3 Variantes de Layout (`Variante A`, `Variante B`, `Variante C`)** comutáveis em tempo real (com 0ms de latência e sem chamadas adicionais a LLM), acompanhadas da respetiva **Justificação Pedagógica (DUA / Neurociência Cognitiva)** e **Regras de Design Gráfico & CSS**:
     - **Tabelas Complexas (ex.: Questão 3 / Grupo I)**:
       - *Variante A*: Legenda + Tabela Matricial Lado-a-Lado (elimina a quebra de página entre legenda e tabela).
       - *Variante B*: Cartões de Resposta Isolados DUA (elimina o cruzamento linha/coluna para alunos com **Discalculia** ou dificuldades visuo-espaciais).
       - *Variante C*: Duas Colunas para Ligar com Régua (`50mm`) + Organizador Gráfico SVG.
     - **Observação de Ilustração do PDF (ex.: Questão 4 — Epiglote/Faringe)**:
       - *Variante A*: Ilustração Recortada do PDF + Grelha Científica Causa-Efeito Lado-a-Lado.
       - *Variante B*: Ilustração Recortada do PDF + Preenchimento de Lacunas com Banco de Palavras (reduz barreira de escrita manual em alunos com **Dislexia/Disortografia**).
       - *Variante C*: Ilustração Recortada do PDF + Mapa Vetorial de Sequência (Dual-Coding SVG).
     - **Vocabulário e Discriminação Conceptual (ex.: Grupo II e Grupo III)**:
       - *Variante A*: Caixa de Palavras no Topo + Lacunas de `95px` / Cápsulas Inline `[conceito 1 / conceito 2]`.
       - *Variante B*: Pares Inline na Frase sem Cópia Mecânica / Grelha Tabular `[ V ] [ F ]`.
       - *Variante C*: Tabela Síntese de 3 Colunas / Lacunas sem Distrator Visual.

3. **Painel de Paletas Neuro-Acolhedoras (`src/utils/neuro-palettes.ts`)**:
   - 6 paletas clínicas dessaturadas (**Creme Aveia**, **Sálvia Suave**, **Areia Duna**, **Nevoeiro Nórdico**, **Lavanda Serena**, **Algodão Neutro**) que reduzem o deslumbramento (*glare*) do fundo branco puro `#FFFFFF` em alunos com Síndrome de Irlen, Dislexia, PHDA ou Perturbação do Espetro do Autismo (PEA), garantindo contraste WCAG AAA (`> 8.5:1`).

4. **Paginação A4 Anti-Corte (`src/utils/print-helpers.ts` + `@media print`)**:
   - Orçamento determinístico de página (`257mm` úteis por folha A4) com blindagem CSS (`break-inside: avoid; page-break-inside: avoid;`) e margem de furação esquerda de `19mm` (Norma ISO 838 para arquivamento em dossier).

5. **Ajuste Manual da Caixa de Recorte sobre o PDF (`src/components/InteractiveFigureCropModal.tsx`)**:
   - Permite ao docente desenhar com o rato ou ajustar milimetricamente os sliders `[ymin, xmin, ymax, xmax]` (`0..1000`) sobre a página original do PDF, com pré-visualização `<canvas>` em tempo real.

6. **Interruptor "Versão do Aluno ↔ Guia de Correção do Professor" (`src/utils/teacher-solutions.ts`)**:
   - Alterna instantaneamente entre a ficha limpa para o aluno e o **Guia de Correção do Professor** com respostas esperadas, distribuição de cotações (`100 pontos / 100%`) e critérios de classificação oficial.

7. **Exportação Direta para Word Editável (`.docx` OpenXML) (`src/utils/docx-exporter.ts`)**:
   - Utiliza a dependência `docx` (`package.json`) para gerar e descarregar um ficheiro Microsoft Word `.docx` estruturado com tabelas editáveis, caixas de códigos e margem de furação ISO 838 (tanto na versão Aluno como no Guia do Professor).

8. **Modo "Quadro Interativo / Foco de Aula (PHDA)" (`src/components/ClassroomFocusModal.tsx`)**:
   - Projeta 1 exercício de cada vez em ecrã inteiro para o quadro da sala de aula, com **Régua de Leitura DUA** que acompanha o rato, ampliação tipográfica, troca de variantes A/B/C ao vivo e botão para revelar a correção passo-a-passo à turma.

---

## 📂 Estrutura do Repositório GitHub & Dependências (`package.json`)

- **Dependências Principais (`package.json`)**:
  - `docx`: Geração nativa de documentos Microsoft Word `.docx` (OpenXML) com tabelas e estilos.
  - `mammoth`: Leitura e extração de texto/estrutura de documentos `.docx` enviados pelo docente.
  - `@google/genai`: Extração multimodal estruturada (Tabelas + `box2d` de ilustrações de PDFs).
  - `express` & `multer`: Backend de upload e rasterização de PDFs via Ghostscript (`/usr/bin/gs`).
  - `react`, `lucide-react`, `tailwindcss`: Interface editorial A4 e componentes visuais DUA.

```text
fichacriativa-layout-engine/
├── README.md                                  # Visão geral, instalação e arquitetura
├── GITHUB_TEACHER_APP_KIT.md                  # Guia detalhado de stack e catálogo de variantes DUA
├── SKILL.md                                   # Skill para Agentes IA (Claude Code / Cursor / AI Studio)
├── package.json                               # Scripts e dependências (docx, mammoth, @google/genai, etc.)
├── schemas/
│   └── worksheet.schema.json                  # JSON Schema estrito do documento multimodal (15 ExerciseTypes)
├── prompts/
│   └── multimodal-layout-extractor.md         # System Prompt para Gemini Vision (Tabelas + box2d de Figuras)
├── server.ts                                  # Servidor Express + Ghostscript PDF-to-PNG + API Multimodal
├── src/
│   ├── types/
│   │   └── worksheet.ts                       # Interfaces TypeScript (Exercise, FigureCropData, NeuroPaletteId)
│   ├── utils/
│   │   ├── layout-variants-catalog.ts         # Motor de Variantes A/B/C por exercício + Presets Globais
│   │   ├── teacher-solutions.ts               # Guia de Correção do Professor (100 pontos + Critérios)
│   │   ├── docx-exporter.ts                   # Exportador Microsoft Word Editável (.docx OpenXML)
│   │   ├── pt-curriculum.ts                   # Fichas de referência (incluindo EM_Casa.pdf 4.º Ano completa)
│   │   ├── parser.ts                          # Normalizador determinístico + Parser de Tabelas Markdown
│   │   ├── neuro-palettes.ts                  # 6 Paletas Neuro-Acolhedoras (CSS Custom Properties)
│   │   └── print-helpers.ts                   # Cálculo de orçamento A4 (257mm) e anti-orfandade
│   └── components/
│       ├── InteractiveFigureCropModal.tsx     # Ajuste Manual de Recorte de Ilustrações sobre o PDF
│       ├── ClassroomFocusModal.tsx            # Modo Quadro Interativo / Foco de Aula (PHDA)
│       ├── GitHubVariantsStudioModal.tsx      # Estúdio Interativo de Variantes & Exportação GitHub
│       ├── NeuroPalettePanel.tsx              # Painel de Paletas Neuro-Acolhedoras
│       ├── WorksheetPreview.tsx               # Folha A4 (210×297mm) com Margem de Furação (19mm)
│       ├── exercise-views/                    # 14 Componentes Visuais Especializados + CroppedPdfFigure
│       └── svg-diagrams/                      # Diagramas Vetoriais SVG (Bar Model, MAB, Mapas Mentais)
```

---

## 🚀 Como Executar e Testar Localmente

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar variáveis de ambiente (opcional para extração PDF via Gemini Vision)
Copia `.env.example` para `.env` e define `GEMINI_API_KEY`:
```bash
cp .env.example .env
```
*(Nota: O motor de variantes de layout, o parser determinístico de texto/tabelas e a ficha completa `EM_Casa.pdf` funcionam 100% offline sem chave de API).*

### 3. Iniciar o servidor de desenvolvimento (Porta 3000)
```bash
npm run dev
```

### 4. Executar os Testes Unitários e Verificar o Build de Produção
```bash
npx --yes tsx --test src/utils/parser.test.ts src/utils/print-helpers.test.ts src/utils/layout-variants-catalog.test.ts
npm run lint
npm run build
```
