---
name: fichacriativa-1ciclo-layout-dua
description: >-
  Regras de design gráfico editorial, ergonomia cognitiva, tipografia escolar
  (Lexend, Andika, Atkinson Hyperlegible), paletas neuro-acolhedoras, variantes
  pedagógicas DUA (Decreto-Lei n.º 54/2018), dupla codificação SVG e paginação
  A4 anti-corte (break-inside: avoid) para fichas de trabalho e testes do
  1.º Ciclo do Ensino Básico em Portugal (1.º ao 4.º ano).
---

# Skill: Design Gráfico & Variantes DUA para Fichas do 1.º Ciclo (Portugal)

Esta *Skill* define as regras obrigatórias para transformar documentos de professores (PDF, Word `.docx`, Markdown ou texto bruto) em fichas A4 visualmente estruturadas, acessíveis e prontas a imprimir, **sem nunca inventar ou alterar o conteúdo pedagógico original do docente**.

---

## 1. Regra de Ouro: Fidelidade 100% ao Conteúdo do Docente
- **Proibido inventar ou resumir exercícios**: Todo o texto narrativo, enunciados, opções, tabelas, códigos de legenda e esquemas enviados pelo professor devem ser preservados integralmente.
- **Transformação exclusivamente visual e estrutural**: O motor atua apenas sobre a camada de apresentação (grelhas CSS, tabelas HTML, recorte `box2d` de figuras originais do PDF, variantes DUA, tipografia e paginação A4).

---

## 2. Ergonomia Tipográfica e Espaçamento por Ano de Escolaridade

| Parâmetro | 1.º e 2.º Anos (6–8 anos) | 3.º e 4.º Anos (8–10 anos) | Adaptação DUA / Dislexia |
| :--- | :--- | :--- | :--- |
| **Família Tipográfica** | `Andika` ou `Lexend` (`a` e `g` de 1 andar) | `Lexend` ou `Plus Jakarta Sans` | `Atkinson Hyperlegible` ou `Lexend` |
| **Corpo de Texto Base** | `14pt` a `16pt` | `12pt` a `13.5pt` | `13.5pt` a `15pt` |
| **Entrelinha (`line-height`)** | `1.6` a `1.8` | `1.45` a `1.6` | `1.75` a `2.0` (`letter-spacing: 0.03em`) |
| **Alinhamento** | **Sempre à esquerda** (nunca justificado) | **Sempre à esquerda** (nunca justificado) | **Sempre à esquerda** (evita "rios de branco") |
| **Comprimento de Linha** | `40` a `55` caracteres | `55` a `70` caracteres | Máximo `60` caracteres (Caixa Zorzi) |
| **Altura de Pauta Escrita** | `12mm` a `14mm` (ou Pauta Tripla 28/44/28%) | `10mm` a `11mm` | `12mm` com linha base reforçada |

---

## 3. Paletas Neuro-Acolhedoras (Prevenção de Stress Visual / Síndrome de Irlen)
Nunca impor contraste extremo `#000000` sobre `#FFFFFF` sem opção de conforto visual. Utilizar variáveis CSS semânticas aplicadas a toda a folha A4:
- `--neuro-paper-bg`: Tom pastel dessaturado de baixa luminância (ex.: Creme Aveia `#FBF9F3`, Sálvia Suave `#F4F8F5`, Areia Duna `#F9F6F0`).
- `--neuro-surface-bg`: Superfície de tabelas, caixas de leitura Zorzi e cabeçalhos.
- `--neuro-border`: Bordas suaves de `1.5px` que delimitam áreas sem criar ruído visual.
- `--neuro-accent`: Cor de destaque escura com contraste WCAG AAA (`> 8.5:1`) para números de questão e verbos de ação.
- `--neuro-ink`: Grafite escuro suave (`#1E293B`) em vez de preto puro.

---

## 4. Arquitetura de Variantes de Layout DUA (1 Exercício → 3 Variantes)

Cada exercício deve poder ser comutado entre **3 Variantes Pedagógicas**:

1. **Tabelas de Dupla Entrada (`table_activity`)**:
   - **Variante A (Compacta Lado-a-Lado)**: Colocar a Caixa de Legenda (`legendBox`) à esquerda (4 a 5 colunas) e a Tabela (`structuredTable`) à direita (7 a 8 colunas) numa grelha de 12 colunas (`sideBySideLegendAndTable: true`). Garante que a legenda e a tabela nunca ficam em páginas diferentes.
   - **Variante B (Cartões Isolados DUA — Discalculia/PHDA)**: Converter cada linha da tabela num cartão autónomo (`answerCards`) com caixas de resposta explícitas (`[Função: ☐] [Sistema: ☐]`), eliminando o erro de cruzamento linha/coluna.
   - **Variante C (Ligação Motora 50mm + SVG)**: Converter a associação num exercício de duas colunas (`matching`) com corredor central livre de `50mm` e pontos de ancoragem (`•`).

2. **Observação de Ilustrações / Esquemas do PDF (`visual_observation`)**:
   - **Recorte Original (`CroppedPdfFigure`)**: Extrair `figureCrop: { pageIndex, box2d: [ymin, xmin, ymax, xmax] }` em coordenadas normalizadas `0..1000` e recortar a região exata da página renderizada em PNG.
   - **Variante A**: Ilustração à esquerda + Grelha Científica Causa-Efeito à direita com frase-andaime (*"Isto acontece porque..., logo..."*).
   - **Variante B (DUA N1)**: Ilustração no topo + Frases com Lacunas e Banco de Palavras (substitui redação longa por seleção lexical).
   - **Variante C (Dual-Coding)**: Ilustração + Mapa Vetorial de Sequência (`thinking_map_flow`) em SVG.

3. **Discriminação Conceptual e Vocabulário (`word_discrimination` / `fill_blank`)**:
   - **Variante A**: Cápsulas visuais inline `[conceito 1 / conceito 2]` dentro da frase para o aluno riscar a opção incorreta.
   - **Variante B**: Grelha tabular Verdadeiro/Falso `[ V ] [ F ]` alinhada à direita.
   - **Variante C**: Preenchimento de lacunas com Caixa de Palavras contendo apenas os conceitos corretos (sem exposição visual ao distrator errado).

---

## 5. Blindagem Anti-Corte na Impressão A4 (`@media print`)
- **Dimensões da Folha**: `210mm × 297mm` (A4 vertical), com margem esquerda de `19mm` (furação ISO 838) e `14mm` nas restantes margens (`257mm` de altura útil por página).
- **Inquebrabilidade de Exercícios**: Todo o contentor de exercício (`.exercise-print-block`), tabelas e caixas de legenda devem ter:
  ```css
  .exercise-print-block {
    break-inside: avoid !important;
    page-break-inside: avoid !important;
  }
  ```
- **Proibido separar**:
  1. Um enunciado da sua tabela ou imagem.
  2. Uma caixa de códigos/legenda dos itens onde esses códigos são aplicados.
  3. As linhas de resposta da respetiva pergunta.
