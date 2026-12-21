// Menu fixo embaixo da tela.
import { abaDoMenu } from '../rotas.js';
import { $ } from '../util/dom.js';
import { ICONES } from './icones.js';

const ABAS = [
  ['inicio', 'Início', ICONES.casa],
  ['escanear', 'Escanear', ICONES.camera],
  ['farmacias', 'Farmácias', ICONES.pino],
  ['ida', 'Minha ida', ICONES.lista],
];

const PROPORCAO_COM_TECLADO_ABERTO = 0.6;

export function montarMenu() {
  const menu = $('#menu');
  menu.innerHTML = ABAS.map(([rota, texto, icone]) => `<a href="#${rota}">${icone}<span>${texto}</span></a>`).join('');

  // Tocar na aba da tela atual só volta ao topo.
  menu.onclick = (e) => {
    const link = e.target.closest('a');
    if (link && link.hash === (location.hash || '#inicio')) {
      e.preventDefault();
      scrollTo(0, 0);
    }
  };

  esconderComTecladoAberto(menu);
}

/** Esconde o menu enquanto o teclado está aberto, para não cobrir o campo. */
function esconderComTecladoAberto(menu) {
  const tela = self.visualViewport;
  if (!tela) return;
  tela.addEventListener('resize', () => {
    const digitando = document.activeElement?.matches('input[type=text]');
    menu.hidden = digitando && tela.height * tela.scale < screen.height * PROPORCAO_COM_TECLADO_ABERTO;
  });
}

/** Destaca a aba do endereço atual. */
export function marcarAbaAtiva(endereco) {
  const aba = abaDoMenu(endereco);
  document.querySelectorAll('#menu a').forEach((link) => {
    const ativa = link.hash === '#' + aba;
    link.classList.toggle('ativo', ativa);
    if (ativa) link.setAttribute('aria-current', endereco === aba ? 'page' : 'true');
    else link.removeAttribute('aria-current');
  });
}
