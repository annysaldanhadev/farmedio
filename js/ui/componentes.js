// Pedaços de HTML reutilizados pelas telas.
import { TELEFONE_SUS } from '../config.js';
import { escapar } from '../util/dom.js';
import { ICONES } from './icones.js';

const ehLinkExterno = (href) => /^http/.test(href);

/**
 * Botão grande de opção (link).
 * @param {string} href     destino (#rota ou URL)
 * @param {string} titulo   texto principal
 * @param {object} [extra]  { detalhe, icone, forte }
 */
export function opcao(href, titulo, { detalhe = '', icone = '', forte = false } = {}) {
  const externo = ehLinkExterno(href) ? ' target="_blank" rel="noopener"' : '';
  const textoDetalhe = detalhe ? `<small>${escapar(detalhe)}</small>` : '';
  return `<a class="op ${forte ? 'forte' : ''}" href="${href}"${externo}>${icone}<span>${escapar(titulo)}${textoDetalhe}</span></a>`;
}

/** Faixa de topo com o título da tela. `calma` marca telas de resposta negativa. */
export const faixa = (titulo, conteudo = '', { calma = false } = {}) =>
  `<div class="faixa ${calma ? 'calma' : ''}"><h1>${escapar(titulo)}</h1>${conteudo}</div>`;

export const corpo = (conteudo) => `<div class="corpo">${conteudo}</div>`;

/** Lista de seleção que começa escondida e aparece quando recebe opções. */
export const campoSelecao = (id, rotulo) =>
  `<div id="g-${id}" hidden><label class="campo" for="${id}">${rotulo}</label><select id="${id}"></select></div>`;

/** Lista de itens para marcar. Cada item: [título, explicação opcional]. `marcados`: posições já marcadas. */
export const listaParaMarcar = (itens, marcados = []) => '<ul class="lista">' + itens.map(([titulo, detalhe], n) =>
  `<li><label for="d${n}"><input type="checkbox" id="d${n}"${marcados.includes(n) ? ' checked' : ''}><span><b>${escapar(titulo)}</b>${detalhe ? `<small>${escapar(detalhe)}</small>` : ''}</span></label></li>`,
).join('') + '</ul>';

export const nota = (html) => `<p class="nota">${html}</p>`;

/** Palavras difíceis que a pessoa toca para entender. Cada item: [palavra, explicação]. */
export const glossario = (itens) => (itens.length
  ? '<details class="glossario"><summary>O que quer dizer?</summary><dl>'
    + itens.map(([palavra, explicacao]) => `<dt>${escapar(palavra)}</dt><dd>${escapar(explicacao)}</dd>`).join('')
    + '</dl></details>'
  : '');

/** Botão grande que lê a tela em voz alta (ligado em voz.js). */
export const BOTAO_OUVIR = `<button class="op" type="button" data-ouvir>${ICONES.som}<span>Ouvir a resposta</span></button>`;

export const linkWhatsApp = (mensagem, detalhe = '') =>
  opcao('https://wa.me/?text=' + encodeURIComponent(mensagem), 'Mandar no WhatsApp', { detalhe, icone: ICONES.balao });

/* ---------- Opções que se repetem em várias telas ---------- */

export const OPCAO_INICIO = opcao('#inicio', 'Consultar outro remédio', { icone: ICONES.casa });

export const OPCAO_FARMACIAS = opcao('#farmacias', 'Ver farmácias que participam', { detalhe: 'Escolha sua cidade', icone: ICONES.pino });

export const DUVIDAS = `<p>Dúvidas? Ligue grátis para o SUS: <a href="tel:${TELEFONE_SUS}">${TELEFONE_SUS}</a>.</p>`;
