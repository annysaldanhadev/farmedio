// Botão "Ouvir" (no topo e "Ouvir a resposta" nas telas): lê a tela em voz alta.
import { $ } from '../util/dom.js';

const ELEMENTOS_LIDOS = 'h1,h2,p,li,label.campo,.op,.caixa,.preco';
const VELOCIDADE = 0.9;

const sintetizador = self.speechSynthesis;
let botao = null;
let falaAtual = null;

/** Troca abreviações por palavras para a leitura soar natural. */
const textoParaFalar = (elemento) => elemento.innerText
  .replace('R$ 0,00', 'zero reais')
  .replace(/\bmcg\b/g, 'microgramas')
  .replace(/\bmg\b/g, 'miligramas')
  .replace(/\n+/g, '. ');

/** Pega os textos visíveis, sem repetir os que estão dentro de outro já lido. */
const textoDaTela = (tela) => [...tela.querySelectorAll(ELEMENTOS_LIDOS)]
  .filter((e) => !e.closest('[hidden],[data-ouvir]') && !e.parentElement.closest('p,li,.op'))
  .map(textoParaFalar)
  .join('. ');

export function calar() {
  sintetizador?.cancel();
  if (!botao) return;
  botao.textContent = 'Ouvir';
  botao.setAttribute('aria-pressed', 'false');
}

function falar(tela) {
  sintetizador.cancel();
  const fala = new SpeechSynthesisUtterance(textoDaTela(tela));
  fala.lang = 'pt-BR';
  fala.rate = VELOCIDADE;
  fala.onend = fala.onerror = () => { if (falaAtual === fala) calar(); };
  falaAtual = fala;
  sintetizador.speak(fala);
  botao.textContent = 'Parar';
  botao.setAttribute('aria-pressed', 'true');
}

export function ligarVoz(tela) {
  botao = $('#ouvir');
  if (!sintetizador) {
    botao.hidden = true;
    document.documentElement.classList.add('sem-voz');
    return;
  }
  const alternar = () => (botao.getAttribute('aria-pressed') === 'true' ? calar() : falar(tela));
  botao.onclick = alternar;
  tela.addEventListener('click', (e) => {
    if (e.target.closest('[data-ouvir]')) alternar();
  });
}
