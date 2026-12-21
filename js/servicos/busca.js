// Busca de remédio pelo nome ou pela marca, tolerante a erros de digitação.
import { REMEDIOS } from '../dados/remedios.js';
import { distanciaEntrePalavras, semAcento } from '../util/texto.js';

/** Palavras que não ajudam a achar o remédio. */
const PALAVRAS_IGNORADAS = new Set(
  ('de da do com e para mg mcg ml ui g comprimido comprimidos cp caixa remedio cloridrato sulfato maleato '
    + 'besilato succinato acetato valerato enantato dipropionato brometo potassica sodio sodica injecao generico o a').split(' '),
);

const palavrasUteis = (texto) => semAcento(texto)
  .split(/[^a-z0-9]+/)
  .filter((p) => p && !/^\d/.test(p) && !PALAVRAS_IGNORADAS.has(p));

const INDICE = REMEDIOS.map((remedio) => ({
  remedio,
  palavras: palavrasUteis(remedio.nome + ' ' + remedio.marcas),
}));

/** Quantos erros aceitar, conforme o tamanho do que foi digitado. */
function parecida(digitada, palavra) {
  const errosAceitos = digitada.length < 4 ? 0 : digitada.length < 7 ? 1 : 2;
  if (distanciaEntrePalavras(digitada, palavra) <= errosAceitos) return true;
  return digitada.length >= 5 && distanciaEntrePalavras(digitada, palavra.slice(0, digitada.length)) <= 1;
}

const filtrar = (termos, combina) => INDICE
  .filter(({ palavras }) => termos.every((t) => palavras.some((p) => combina(t, p))))
  .map(({ remedio }) => remedio);

/**
 * @returns {{ resultados: object[], vazio?: boolean, parecido?: boolean }}
 *   vazio: nada útil foi digitado; parecido: não achou igual, mostra os parecidos.
 */
export function buscarRemedios(consulta) {
  const termos = palavrasUteis(consulta);
  if (!termos.length || termos.join('').length < 2) return { resultados: [], vazio: true };

  const exatos = filtrar(termos, (t, p) => p.startsWith(t));
  if (exatos.length) return { resultados: exatos };

  return { resultados: filtrar(termos, parecida), parecido: true };
}
