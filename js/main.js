// Ponto de entrada: liga o cabeçalho, o menu e a troca de telas pelo endereço (#).
import { CAMINHOS, EM_PREVIA, NOME_APP } from './config.js';
import { montarTela, ROTA_INICIAL } from './rotas.js';
import { pararCamera } from './telas/escanear.js';
import { telaInicio } from './telas/inicio.js';
import { tirarAberturaQuandoAcabar } from './ui/abertura.js';
import { esperarConviteDeInstalacao, ligarBotaoInstalar } from './ui/instalar.js';
import { ligarTamanhoDaLetra } from './ui/letra.js';
import { ligarTema } from './ui/tema.js';
import { marcarAbaAtiva, montarMenu } from './ui/menu.js';
import { calar, ligarVoz } from './ui/voz.js';
import { $ } from './util/dom.js';

const tela = $('#tela');
const botaoVoltar = $('#voltar');

let passosNoHistorico = 0;
let primeiraTela = true;

const enderecoAtual = () => location.hash.slice(1) || ROTA_INICIAL;

function mostrarTela() {
  calar();
  pararCamera();

  const endereco = enderecoAtual();
  const montada = montarTela(endereco);
  const naInicial = !montada || endereco === ROTA_INICIAL;

  tela.innerHTML = montada?.html || telaInicio();
  marcarAbaAtiva(montada ? endereco : ROTA_INICIAL);
  botaoVoltar.hidden = naInicial;
  document.title = naInicial ? NOME_APP : `${tela.querySelector('h1').textContent} | ${NOME_APP}`;

  if (!primeiraTela) {
    scrollTo(0, 0);
    tela.focus({ preventScroll: true });
  }
  primeiraTela = false;

  montada?.aoMostrar?.(mostrarTela);
  ligarBotaoInstalar();
}

function ligarBotaoVoltar() {
  botaoVoltar.onclick = () => {
    if (passosNoHistorico > 0) {
      passosNoHistorico -= 2; // o history.back() também dispara hashchange (+1)
      history.back();
    } else {
      location.hash = ROTA_INICIAL;
    }
  };
  addEventListener('hashchange', () => {
    passosNoHistorico = Math.max(0, passosNoHistorico + 1);
    mostrarTela();
  });
}

/** Ao sair do app, para a voz e a câmera; ao voltar para o leitor, mostra a tela de novo com a câmera fechada. */
function ligarVisibilidade() {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      calar();
      pararCamera();
    } else if (location.hash === '#escanear') {
      mostrarTela();
    }
  });
}

/** Guarda o app no celular para abrir sem internet. */
function registrarServiceWorker() {
  if ('serviceWorker' in navigator && !EM_PREVIA && /^https?:/.test(location.protocol)) {
    navigator.serviceWorker.register(CAMINHOS.serviceWorker).catch(() => {});
  }
}

tirarAberturaQuandoAcabar();
montarMenu();
ligarVoz(tela);
ligarTamanhoDaLetra();
ligarTema();
ligarBotaoVoltar();
ligarVisibilidade();
esperarConviteDeInstalacao(() => {
  if (!location.hash || location.hash === '#inicio') mostrarTela();
});
mostrarTela();
registrarServiceWorker();
