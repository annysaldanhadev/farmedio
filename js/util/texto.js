// Funções de texto: normalização, comparação e formatação.

/** Tira acentos e passa para minúsculas. */
export const semAcento = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** "São Paulo" → "sao-paulo". */
export const paraSlug = (texto) => semAcento(texto).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Distância de Levenshtein: quantas letras mudar para uma palavra virar a outra. */
export function distanciaEntrePalavras(a, b) {
  let anterior = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const atual = [i];
    for (let j = 1; j <= b.length; j++) {
      atual[j] = Math.min(
        anterior[j] + 1,
        atual[j - 1] + 1,
        anterior[j - 1] + (a[i - 1] !== b[j - 1]),
      );
    }
    anterior = atual;
  }
  return anterior[b.length];
}

/** 0,35 km → "400 metros"; 3,2 km → "3,2 km"; 15 km → "15 km". */
export function formatarDistancia(km) {
  if (km < 1) return Math.max(100, Math.round(km * 10) * 100) + ' metros';
  return km.toFixed(km < 10 ? 1 : 0).replace('.', ',') + ' km';
}

/** "6533221100" → "(65) 3322-1100". */
export const formatarTelefone = (numero) =>
  numero.length > 9 ? `(${numero.slice(0, 2)}) ${numero.slice(2, -4)}-${numero.slice(-4)}` : numero;

export function quantasFarmacias(total) {
  if (!total) return 'Nenhuma farmácia participante';
  return total === 1 ? '1 farmácia' : total + ' farmácias';
}
