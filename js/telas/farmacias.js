// Farmácias participantes: escolher estado → cidade (bairro é filtro opcional), ou usar a localização.
import { CHAVES_SALVAS, EM_PREVIA } from '../config.js';
import { carregarCidade, carregarIndice, listarCidades } from '../servicos/farmacias.js';
import { escolherFarmacia, lerFarmaciaEscolhida } from '../servicos/ida.js';
import { botaoComoChegar } from './ida.js';
import { campoSelecao, corpo, faixa, nota } from '../ui/componentes.js';
import { ICONES } from '../ui/icones.js';
import { lerSalvo, salvar } from '../util/armazenamento.js';
import { $, escapar, rolarAte } from '../util/dom.js';
import { ordenarPorDistancia } from '../util/geo.js';
import { formatarDistancia, formatarTelefone, quantasFarmacias } from '../util/texto.js';

const FARMACIAS_POR_VEZ = 20;
const PASSO_A_PE_KM_POR_HORA = 4;
const CIDADES_VIZINHAS = 4;
const DISTANCIA_FORA_DO_BRASIL_KM = 300;
const ESPERA_PARA_MOSTRAR_CARREGANDO_MS = 250;
const OPCOES_DE_LOCALIZACAO = { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 };

export const telaFarmacias = () => faixa('Farmácias que participam') + corpo(
  `<button class="op" id="local" type="button">${ICONES.pino}<span>Usar minha localização<small>É para achar a sua cidade. Ela não fica guardada. Se o celular perguntar, toque em “Permitir”.</small></span></button>`
  + '<p id="avisolocal" role="status"></p>'
  + campoSelecao('estado', 'Estado')
  + campoSelecao('cidade', 'Cidade')
  + campoSelecao('bairro', 'Bairro (se quiser filtrar)')
  + '<div id="resfarm" aria-live="polite"></div>',
);

/* ---------- Cartão de cada farmácia ---------- */

/** Tempo a pé pela distância em linha reta: é uma estimativa, o caminho de verdade costuma ser maior. */
const minutosAPe = (km) => Math.max(1, Math.round((km / PASSO_A_PE_KM_POR_HORA) * 60));

const mesmaFarmacia = (a, b) => a && b && a.nome === b.nome && a.rua === b.rua && a.bairro === b.bairro;

/**
 * @param {number|null} km distância até a pessoa
 * @param {number} indice posição na lista, usada pelo botão "Vou nesta farmácia"
 */
function cartaoFarmacia(f, cidade, km, indice, escolhida) {
  const distancia = km != null
    ? `<p><b>${f.aprox ? 'Mais ou menos' : 'A'} ${formatarDistancia(km)} de você</b>, uns ${minutosAPe(km)} minutos a pé</p>`
    : '';
  const contato = f.fone
    ? `<a class="op" href="tel:+55${escapar(f.fone)}"><span>Ligar<small>${escapar(formatarTelefone(f.fone))}</small></span></a>`
      + '<p><small>Horário não informado. Ligue antes de ir.</small></p>'
    : '<p><small>Horário e telefone não informados.</small></p>';
  const botaoEscolher = escolhida
    ? `<p class="escolhida">${ICONES.ok}<b>Esta é a farmácia da sua ida</b></p>`
    : `<button class="op" type="button" data-escolher="${indice}">${ICONES.ok}<span>Vou nesta farmácia<small>Ela fica guardada em “Minha ida”</small></span></button>`;
  return `<article class="farm"><h2>${escapar(f.nome)}</h2>${distancia}`
    + `<p>Endereço: ${escapar(f.rua)}${f.numero ? ', ' + escapar(f.numero) : ''}<br>Bairro: ${escapar(f.bairro)}</p>`
    + contato
    + botaoEscolher
    + botaoComoChegar(f, cidade)
    + '</article>';
}

/** Explica de onde vem a lista, para a pessoa não achar que falta farmácia na cidade dela. */
const sobreALista = (data) =>
  `<p><small>Lista oficial do Ministério da Saúde de ${escapar(data)}. Se uma farmácia com o selo do Farmácia Popular não aparece aqui, ela pode ter entrado depois: pergunte lá.</small></p>`;

const avisoAntesDeIr = () =>
  nota('Antes de ir, confirme se a farmácia ainda participa e se tem o remédio. O nome na fachada pode ser outro.');

const ERRO_DE_CONEXAO = nota('Não consegui carregar. Verifique se o celular está com internet.')
  + '<button class="op forte" id="denovo" type="button">Tentar de novo</button>';

/* ---------- Localização: usada só aqui, no celular, e não é guardada ---------- */

function pedirLocalizacao(aviso, aoAchar) {
  if (EM_PREVIA) return (aviso.textContent = 'Nesta prévia a localização não funciona. Escolha na lista.');
  if (!navigator.geolocation) return (aviso.textContent = 'Este celular não informou a localização. Escolha na lista.');

  aviso.textContent = 'Procurando onde você está…';
  navigator.geolocation.getCurrentPosition(
    (posicao) => aviso.isConnected
      && aoAchar({ lat: posicao.coords.latitude, lon: posicao.coords.longitude })
        .catch(() => { aviso.textContent = 'Não consegui carregar. Verifique a internet.'; }),
    (erro) => {
      if (!aviso.isConnected) return;
      aviso.textContent = erro.code === 1
        ? 'Sem a localização não dá para saber onde você está. Tudo bem: escolha na lista.'
        : 'Não consegui achar onde você está. Escolha na lista.';
    },
    OPCOES_DE_LOCALIZACAO,
  );
}

/* ---------- Lista, com distância quando há a posição ---------- */

/**
 * Com a posição da pessoa, ordena da mais perto para a mais longe (as sem posição vão para o fim).
 * Sem a posição, a lista fica na ordem de sempre.
 * @returns {{ farmacia: object, km: number|null }[]}
 */
function organizarFarmacias(farmacias, eu) {
  if (!eu) return farmacias.map((farmacia) => ({ farmacia, km: null }));
  const comPosicao = ordenarPorDistancia(eu, farmacias.filter((f) => f.lat));
  return [
    ...comPosicao.map(({ item, km }) => ({ farmacia: item, km })),
    ...farmacias.filter((f) => !f.lat).map((farmacia) => ({ farmacia, km: null })),
  ];
}

/* ---------- Comportamento da tela ---------- */

/** Preenche um <select> e mostra o campo. */
function preencherSelecao(select, textoVazio, opcoes) {
  const primeira = textoVazio ? [new Option(textoVazio, '')] : [];
  select.replaceChildren(...primeira, ...opcoes.map(([valor, texto]) => new Option(texto, valor)));
  select.parentElement.hidden = false;
}

/** @param {() => void} recarregarTela usado pelo botão "Tentar de novo" */
export async function ligarFarmacias(recarregarTela) {
  const campoEstado = $('#estado');
  const campoCidade = $('#cidade');
  const campoBairro = $('#bairro');
  const resultado = $('#resfarm');
  const avisoLocal = $('#avisolocal');

  let pedido = 0;        // ignora respostas de cidades escolhidas antes
  let aberta = null;     // cidade carregada: { cidade, farmacias, bairros, data }
  let posicaoDaPessoa = null;
  let itensNaTela = [];  // farmácias da lista, na ordem mostrada

  /** "Vou nesta farmácia": guarda e leva para a aba "Minha ida", onde ela aparece. */
  const escolher = (indice) => {
    const { farmacia } = itensNaTela[indice];
    const { cidade } = aberta;
    escolherFarmacia({ ...farmacia, cidade: cidade.nome, uf: cidade.uf });
    location.hash = 'ida';
  };

  const mostrarErro = () => {
    resultado.innerHTML = ERRO_DE_CONEXAO;
    $('#denovo').onclick = recarregarTela;
  };

  let estados, cidades;
  try {
    [estados, cidades] = await Promise.all([carregarIndice().then((i) => i.ufs), listarCidades()]);
  } catch {
    if (resultado.isConnected) mostrarErro();
    return;
  }
  if (!resultado.isConnected) return;

  const preencherCidades = () => {
    const doEstado = cidades.filter((c) => c.uf === campoEstado.value).map((c) => [c.id, c.nome]);
    preencherSelecao(campoCidade, 'Escolha a cidade', doEstado);
    campoCidade.parentElement.hidden = !campoEstado.value;
  };

  const descerAteResultado = () => {
    if (resultado.firstElementChild) rolarAte(resultado);
  };

  const mostrarCidadesVizinhas = (cidade) => {
    const vizinhas = ordenarPorDistancia(cidade, cidades.filter((c) => c.n)).slice(0, CIDADES_VIZINHAS);
    resultado.innerHTML = nota(`<b>${escapar(cidade.nome)} não tem farmácia participante.</b> Pergunte no posto de saúde se o remédio é dado lá.`)
      + '<h2>Cidades mais perto que têm</h2>'
      + vizinhas.map(({ item, km }) =>
        `<button class="op" type="button" data-c="${item.id}"><span>${escapar(item.nome)}<small>${quantasFarmacias(item.n)}, a cerca de ${formatarDistancia(km)} em linha reta</small></span></button>`,
      ).join('');
  };

  /** Mostra todas as farmácias da cidade (ou do bairro escolhido), aos poucos. */
  function mostrarFarmacias() {
    const { cidade, farmacias, data } = aberta;
    const bairro = campoBairro.value;
    const doFiltro = bairro ? farmacias.filter((f) => f.bairro === bairro) : farmacias;
    const itens = organizarFarmacias(doFiltro, posicaoDaPessoa);
    const comDistancia = itens.some(({ km }) => km != null);

    const titulo = bairro
      ? `${quantasFarmacias(doFiltro.length)} em ${escapar(bairro)}`
      : `${quantasFarmacias(doFiltro.length)} em ${escapar(cidade.nome)}`;
    const ordem = comDistancia ? '<p>Da mais perto para a mais longe. A distância é em linha reta.</p>' : '';

    resultado.innerHTML = `<h2>${titulo}</h2>${ordem}`
      + sobreALista(data)
      + '<div id="listafarm"></div>'
      + '<button class="op" id="mais" type="button" hidden></button>'
      + avisoAntesDeIr();

    itensNaTela = itens;

    const lista = $('#listafarm');
    const botaoMais = $('#mais');
    const escolhida = lerFarmaciaEscolhida();
    let mostradas = 0;
    const mostrarMais = () => {
      const proximas = itens.slice(mostradas, mostradas + FARMACIAS_POR_VEZ);
      lista.insertAdjacentHTML('beforeend', proximas.map(({ farmacia, km }, n) =>
        cartaoFarmacia(farmacia, cidade, km, mostradas + n, mesmaFarmacia(farmacia, escolhida))).join(''));
      mostradas += proximas.length;
      const faltam = itens.length - mostradas;
      botaoMais.hidden = faltam <= 0;
      botaoMais.innerHTML = `<span>Mostrar mais farmácias<small>Faltam ${faltam}</small></span>`;
    };
    botaoMais.onclick = mostrarMais;
    mostrarMais();
  }

  /** Carrega a cidade escolhida. Com `eu` (posição da pessoa), mostra as distâncias. */
  async function escolherCidade(eu) {
    const meuPedido = ++pedido;
    campoBairro.parentElement.hidden = true;
    campoBairro.value = '';
    resultado.innerHTML = '';
    aberta = null;
    posicaoDaPessoa = eu || null;
    if (!campoCidade.value) return;

    const carregando = setTimeout(() => {
      if (meuPedido === pedido) resultado.innerHTML = '<p>Carregando…</p>';
    }, ESPERA_PARA_MOSTRAR_CARREGANDO_MS);

    let dados;
    try {
      dados = await carregarCidade(campoCidade.value);
    } catch {
      clearTimeout(carregando);
      if (meuPedido === pedido && resultado.isConnected) mostrarErro();
      return;
    }
    clearTimeout(carregando);
    if (meuPedido !== pedido || !resultado.isConnected) return;

    aberta = dados;
    salvar(CHAVES_SALVAS.cidade, dados.cidade.id);

    const { cidade, farmacias, bairros } = dados;
    if (!farmacias.length) return mostrarCidadesVizinhas(cidade);

    if (bairros.length > 1) {
      const contarNoBairro = (b) => farmacias.filter((f) => f.bairro === b).length;
      preencherSelecao(campoBairro, 'Todos os bairros', bairros.map((b) => [b, `${b} (${contarNoBairro(b)})`]));
    }
    mostrarFarmacias();
  }

  /** Seleciona estado e cidade pelo id da cidade ("mt-cuiaba"). */
  const irParaCidade = (id, eu) => {
    campoEstado.value = id.slice(0, 2).toUpperCase();
    preencherCidades();
    campoCidade.value = id;
    return escolherCidade(eu);
  };

  preencherSelecao(campoEstado, 'Escolha o estado', Object.entries(estados).map(([uf, [nome]]) => [uf, nome]));

  campoEstado.onchange = () => {
    avisoLocal.textContent = '';
    preencherCidades();
    if (campoEstado.value === 'DF') campoCidade.selectedIndex = 1; // DF tem uma cidade só
    escolherCidade().then(descerAteResultado);
  };

  campoCidade.onchange = () => {
    avisoLocal.textContent = '';
    escolherCidade().then(descerAteResultado);
  };

  campoBairro.onchange = () => {
    if (!aberta) return;
    mostrarFarmacias();
    descerAteResultado();
  };

  resultado.onclick = (e) => {
    const cidadeVizinha = e.target.closest('[data-c]');
    if (cidadeVizinha) irParaCidade(cidadeVizinha.dataset.c).then(() => campoEstado.scrollIntoView({ block: 'center' }));

    const botaoEscolher = e.target.closest('[data-escolher]');
    if (botaoEscolher) escolher(+botaoEscolher.dataset.escolher);
  };

  $('#local').onclick = () => pedirLocalizacao(avisoLocal, async (eu) => {
    const [{ item: cidade, km }] = ordenarPorDistancia(eu, cidades);
    if (km > DISTANCIA_FORA_DO_BRASIL_KM) {
      avisoLocal.textContent = 'Parece que você está fora do Brasil. Escolha o estado.';
      return;
    }
    avisoLocal.textContent = `Parece que você está em ${cidade.nome}. Se não for, troque a cidade abaixo.`;
    await irParaCidade(cidade.id, eu);
    descerAteResultado();
  });

  const salva = lerSalvo(CHAVES_SALVAS.cidade);
  if (salva && cidades.some((c) => c.id === salva)) irParaCidade(salva);
}
