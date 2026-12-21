// Botão "Guardar no celular" (instalar o PWA) quando o navegador oferece.
import { $ } from '../util/dom.js';

let convite = null;

/** Guarda o convite de instalação; chama `aoReceber` para a tela inicial mostrar o botão. */
export function esperarConviteDeInstalacao(aoReceber) {
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    convite = e;
    aoReceber();
  });
}

/** Mostra o botão #instalar, se ele estiver na tela e houver convite. */
export function ligarBotaoInstalar() {
  const botao = $('#instalar');
  if (!botao || !convite) return;
  botao.hidden = false;
  botao.onclick = () => {
    convite.prompt();
    convite = null;
    botao.hidden = true;
  };
}
