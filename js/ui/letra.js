// Botão "A+" / "A−": três tamanhos de letra, guardados no aparelho.
// Mostra "A+" enquanto dá para aumentar; no maior tamanho vira "A−" e volta ao normal.
import { CHAVES_SALVAS } from '../config.js';
import { lerSalvo, salvar } from '../util/armazenamento.js';
import { $ } from '../util/dom.js';

const TAMANHOS = 3;
const MAIOR = TAMANHOS - 1;

export function ligarTamanhoDaLetra() {
  const botao = $('#letra');
  let tamanho = Math.min(MAIOR, Math.max(0, +lerSalvo(CHAVES_SALVAS.letra) || 0));

  const aplicar = () => {
    const noMaximo = tamanho === MAIOR;
    document.documentElement.dataset.letra = tamanho;
    botao.textContent = noMaximo ? 'A−' : 'A+';
    botao.setAttribute('aria-label', noMaximo ? 'Voltar a letra ao tamanho normal' : 'Aumentar a letra');
  };

  botao.onclick = () => {
    tamanho = (tamanho + 1) % TAMANHOS;
    salvar(CHAVES_SALVAS.letra, tamanho);
    aplicar();
  };
  aplicar();
}
