// Abertura com o logo: o CSS anima e esconde; aqui só tiramos da página depois.
import { $ } from '../util/dom.js';

export function tirarAberturaQuandoAcabar() {
  const abertura = $('#abertura');
  if (!abertura) return;
  abertura.addEventListener('animationend', (evento) => {
    if (evento.target === abertura) abertura.remove();
  });
}
