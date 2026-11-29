/**
 * Leitor TTS Nativo com Web Speech API (Voz pt-PT)
 * Permite projetar a ficha no quadro interativo da sala de aula e ouvir o enunciado,
 * apoiando alunos com Dislexia e alunos de PLNM (Português Língua Não Materna).
 */
export function speakPortugueseText(text: string, onEnd?: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }

  window.speechSynthesis.cancel();

  // Limpa símbolos Markdown / código antes da leitura
  const cleanText = text
    .replace(/[*_#`~\[\]\(\)]/g, ' ')
    .replace(/\$\s*\\frac\{(\d+)\}\{(\d+)\}\s*\$/g, '$1 sobre $2')
    .replace(/\$[^$]+\$/g, 'expressão matemática')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleanText) return;

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = 'pt-PT';
  utterance.rate = 0.92; // Ritmo ligeiramente mais compassado para alunos do 1.º Ciclo
  utterance.pitch = 1.05; // Timbre acolhedor

  // Tenta encontrar uma voz específica de Portugal se disponível no sistema
  const voices = window.speechSynthesis.getVoices();
  const ptVoice = voices.find((v) => v.lang === 'pt-PT' || v.lang.startsWith('pt-PT')) ||
                  voices.find((v) => v.lang.startsWith('pt'));
  if (ptVoice) {
    utterance.voice = ptVoice;
  }

  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }

  window.speechSynthesis.speak(utterance);
}

export function stopSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
