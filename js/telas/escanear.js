// Leitura do código de barras pela câmera ou digitado.
/* global Html5Qrcode, Html5QrcodeSupportedFormats */
import { CAMINHOS, EM_PREVIA } from '../config.js';
import {
  CODIGO_DE_EXEMPLO, codigoAceito, DATA_DOS_CODIGOS, normalizarCodigo, produtoDoCodigo,
} from '../dados/codigos-de-barras.js';
import { corpo, faixa, OPCAO_INICIO, opcao } from '../ui/componentes.js';
import { ICONES } from '../ui/icones.js';
import { $, carregarScript, escapar } from '../util/dom.js';

const VIBRACAO_AO_LER_MS = 120;

export const telaEscanear = () => faixa('Mostre o código de barras') + corpo(
  '<p>São as listras pretas atrás ou do lado da caixa. Vale também para o pacote de fralda ou de absorvente.</p>'
  + `<button class="op" id="abrircamera" type="button">${ICONES.camera}<span>Abrir a câmera<small>Se o celular perguntar, toque em “Permitir”</small></span></button>`
  + '<div id="leitor"></div>'
  + '<button class="op" id="fecharcamera" type="button" hidden>Fechar a câmera</button>'
  + '<p id="aviso" role="status"></p>'
  + (EM_PREVIA ? '<button class="op" id="exemplo" type="button">Testar com uma caixa de exemplo</button>' : '')
  + '<form id="fcod">'
  + '<label class="campo" for="cod">Ou escreva os números embaixo das listras</label>'
  + '<input id="cod" type="text" inputmode="numeric" autocomplete="off" maxlength="17">'
  + '<button class="op forte" type="submit">Procurar</button>'
  + '</form>'
  + opcao('#nome', 'Prefiro escrever o nome', { icone: ICONES.lapis }),
);

export const telaCaixaNaoEncontrada = () => faixa('Não encontrei esta caixa', '', { calma: true }) + corpo(
  '<p>Outra marca do mesmo remédio pode sair de graça. Procure pelo nome que está na caixa.</p>'
  + `<p><small>Lista de códigos de ${escapar(DATA_DOS_CODIGOS)}. Um produto incluído depois dessa data não aparece aqui.</small></p>`
  + opcao('#nome', 'Procurar pelo nome', { icone: ICONES.lapis, forte: true })
  + opcao('#escanear', 'Escanear de novo', { icone: ICONES.camera })
  + OPCAO_INICIO,
);

/** Endereço da tela de cada produto lido pelo código de barras. */
function enderecoDoProduto(produto) {
  if (!produto) return 'caixa-nao';
  if (produto.tipo === 'remedio') return `resultado-${produto.id}-${produto.dose}-caixa`;
  return `${produto.tipo}-caixa`; // fralda-caixa ou absorvente-caixa
}

/** Vai para a tela do produto ou para "não encontrei esta caixa". */
function abrirCodigo(codigo) {
  location.hash = enderecoDoProduto(produtoDoCodigo(codigo));
}

/* ---------- Câmera: só abre quando a pessoa pede ---------- */

let camera = null;
let sessao = 0; // muda a cada vez que a câmera fecha ou a tela muda, para ignorar câmeras abertas tarde demais

export function pararCamera() {
  sessao++;
  const ativa = camera;
  camera = null;
  if (ativa) ativa.stop().then(() => ativa.clear()).catch(() => {});
}

const areaDeLeitura = (largura, altura) => ({
  width: Math.floor(largura * 0.9),
  height: Math.floor(Math.min(altura * 0.6, largura * 0.5)),
});

/** Abre a câmera e lê o código. Devolve false se a tela mudou ou a câmera foi fechada no meio. */
async function abrirCamera(minhaSessao) {
  await carregarScript(CAMINHOS.leitorDeCodigo, () => self.Html5Qrcode);
  if (minhaSessao !== sessao) return false;

  const leitor = new Html5Qrcode('leitor', {
    formatsToSupport: [Html5QrcodeSupportedFormats.EAN_13, Html5QrcodeSupportedFormats.UPC_A],
    experimentalFeatures: { useBarCodeDetectorIfSupported: true },
    verbose: false,
  });

  let lido = false;
  const aoLer = (texto) => {
    const codigo = normalizarCodigo(texto);
    if (lido || minhaSessao !== sessao || !codigoAceito(codigo)) return;
    lido = true;
    navigator.vibrate?.(VIBRACAO_AO_LER_MS);
    abrirCodigo(codigo);
  };
  await leitor.start({ facingMode: 'environment' }, { fps: 10, qrbox: areaDeLeitura }, aoLer, () => {});

  if (minhaSessao !== sessao) {
    leitor.stop().then(() => leitor.clear()).catch(() => {});
    return false;
  }
  camera = leitor;
  return true;
}

function ligarBotoesDaCamera(aviso) {
  const abrir = $('#abrircamera');
  const fechar = $('#fecharcamera');

  const mostrarFechada = () => {
    abrir.hidden = false;
    fechar.hidden = true;
  };

  abrir.onclick = async () => {
    if (EM_PREVIA) {
      aviso.textContent = 'Nesta prévia a câmera não abre. Ela funciona quando o site estiver no ar.';
      return;
    }
    const minhaSessao = sessao;
    abrir.hidden = true;
    aviso.textContent = 'Abrindo a câmera…';
    try {
      if (!(await abrirCamera(minhaSessao))) return;
      fechar.hidden = false;
      aviso.textContent = 'Aproxime a caixa até as listras ficarem dentro do quadro.';
    } catch {
      if (minhaSessao !== sessao || !aviso.isConnected) return;
      mostrarFechada();
      aviso.textContent = 'A câmera não abriu. Você pode escrever os números ou procurar pelo nome.';
    }
  };

  fechar.onclick = () => {
    pararCamera();
    mostrarFechada();
    aviso.textContent = '';
  };
}

export function ligarLeitor() {
  const aviso = $('#aviso');

  $('#fcod').onsubmit = (e) => {
    e.preventDefault();
    const codigo = normalizarCodigo($('#cod').value);
    if (codigoAceito(codigo)) return abrirCodigo(codigo);
    aviso.textContent = 'Esse número não foi reconhecido. Confira os números ou busque pelo nome.';
    aviso.scrollIntoView({ block: 'center' });
  };

  const exemplo = $('#exemplo');
  if (exemplo) exemplo.onclick = () => abrirCodigo(CODIGO_DE_EXEMPLO);

  ligarBotoesDaCamera(aviso);
}
