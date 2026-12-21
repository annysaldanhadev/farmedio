// Telas do caminho do remédio: buscar → dose → resultado. O que levar fica em ida.js.
import { TELEFONE_SUS } from '../config.js';
import { buscarRemedio, DOENCAS, remediosDaDoenca } from '../dados/remedios.js';
import { buscarRemedios } from '../servicos/busca.js';
import {
  BOTAO_OUVIR, corpo, faixa, nota, OPCAO_INICIO, opcao,
} from '../ui/componentes.js';
import { ICONES } from '../ui/icones.js';
import { $, escapar } from '../util/dom.js';
import { semAcento } from '../util/texto.js';

const MAXIMO_DE_RESULTADOS = 8;

export const opcaoRemedio = (remedio) =>
  opcao('#dose-' + remedio.id, remedio.nome, { detalhe: remedio.marcas ? 'Marcas: ' + remedio.marcas : DOENCAS[remedio.doenca] });

/* ---------- Escrever o nome ---------- */

let ultimaBusca = '';

export const telaBuscarNome = () => faixa('Qual é o nome do remédio?') + corpo(
  '<label class="campo" for="busca">Escreva como está na caixa</label>'
  + '<div class="campo-busca">'
  + '<input id="busca" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="Exemplo: losartana">'
  + '<button id="limpar" type="button" aria-label="Apagar o que foi escrito" hidden>×</button>'
  + '</div>'
  + '<div id="achados" aria-live="polite"></div>',
);

/** Absorvente e fralda também aparecem na busca, para não ficarem só na tela inicial. */
const OUTROS_ITENS = [
  ['#absorvente', 'Absorvente', /^absor/],
  ['#fralda', 'Fralda geriátrica', /^fral/],
];

const OUTROS_ITENS_DE_GRACA = '<h2>Também sai de graça</h2>'
  + OUTROS_ITENS.map(([href, nome]) => opcao(href, nome)).join('');

const outrosItensDaBusca = (consulta) => {
  const palavras = semAcento(consulta).split(/\s+/);
  return OUTROS_ITENS.filter(([, , comeco]) => palavras.some((p) => comeco.test(p)))
    .map(([href, nome]) => opcao(href, nome, { forte: true })).join('');
};

function resultadosDaBusca(consulta) {
  const outros = outrosItensDaBusca(consulta);
  if (outros) return outros;
  const { resultados, parecido, vazio } = buscarRemedios(consulta);
  if (vazio) return OUTROS_ITENS_DE_GRACA;
  if (!resultados.length) {
    return '<p><b>Não encontrei esse nome.</b> Confira se está escrito igual à caixa.</p>'
      + opcao('#doencas', 'Escolher pela doença', { icone: ICONES.coracao })
      + opcao('#nao-achei', 'Está certo e não apareceu');
  }
  const titulo = parecido ? 'Você quis dizer…? Confira na caixa.' : 'Toque no seu remédio:';
  return `<p><b>${titulo}</b></p>`
    + resultados.slice(0, MAXIMO_DE_RESULTADOS).map(opcaoRemedio).join('')
    + opcao('#nao-achei', 'Nenhum destes');
}

export function ligarBuscaPorNome() {
  const campo = $('#busca');
  const achados = $('#achados');
  const limpar = $('#limpar');
  const atualizar = () => {
    ultimaBusca = campo.value;
    limpar.hidden = !campo.value;
    achados.innerHTML = resultadosDaBusca(campo.value);
  };
  campo.value = ultimaBusca;
  campo.oninput = atualizar;
  limpar.onclick = () => {
    campo.value = '';
    atualizar();
    campo.focus();
  };
  campo.onkeydown = (e) => { if (e.key === 'Enter') campo.blur(); };
  atualizar();
  campo.focus({ preventScroll: true });
}

/* ---------- Escolher pela doença ---------- */

export const telaDoencas = () => faixa('É para tratar o quê?')
  + corpo(Object.entries(DOENCAS).map(([chave, nome]) => opcao('#doenca-' + chave, nome)).join(''));

export function telaDoenca(chave) {
  if (!DOENCAS[chave]) return;
  return faixa(DOENCAS[chave], '<p>Toque no nome que está na sua receita.</p>')
    + corpo(remediosDaDoenca(chave).map(opcaoRemedio).join('') + opcao('#nao-achei', 'Não está aqui'));
}

/* ---------- Dose ---------- */

export function telaDose(id) {
  const remedio = buscarRemedio(id);
  if (!remedio) return;
  return faixa('O que está escrito na caixa?', `<p><b>${escapar(remedio.nome)}</b></p>`) + corpo(
    '<p>Toque no número igual ao da caixa ou da receita.</p>'
    + remedio.doses.map((dose, n) => opcao(`#resultado-${id}-${n}`, dose)).join('')
    + opcao('#nao-sei-' + id, 'Não sei minha dose', { detalhe: 'Mostro onde olhar na caixa ou na receita' })
    + opcao('#outra-dose', 'Minha dose não está aqui'),
  );
}

export function telaNaoSeiDose(id) {
  const remedio = buscarRemedio(id);
  if (!remedio) return;
  return faixa('Olhe na frente da caixa', '', { calma: true }) + corpo(
    '<p>O número fica perto do nome do remédio. Procure algo parecido com isto:</p>'
    + `<div class="caixa">${escapar(remedio.nome)} ${escapar(remedio.doses[0])}</div>`
    + '<p>Se não tiver a caixa, veja na receita ou mostre a receita ao farmacêutico.</p>'
    + opcao('#dose-' + id, 'Achei o número', { icone: ICONES.ok, forte: true })
    + OPCAO_INICIO,
  );
}

/* ---------- Resultado ---------- */

/** @param {boolean} pelaCaixa veio do código de barras, então a marca já está confirmada */
export function telaResultado(id, dose, pelaCaixa) {
  const remedio = buscarRemedio(id);
  if (!remedio?.doses[dose]) return;
  const levar = (quem) => `#levar-${id}-${dose}-${quem}`;

  return faixa('Tem de graça.', '<div class="preco">Você paga<b>R$ 0,00</b></div>') + corpo(
    BOTAO_OUVIR
    + `<p>Confira se na ${pelaCaixa ? 'caixa' : 'caixa ou na receita'} está escrito só isto:</p>`
    + `<div class="caixa">${escapar(remedio.nome)} ${escapar(remedio.doses[dose])}</div>`
    + (remedio.nota ? nota(escapar(remedio.nota)) : '')
    + (pelaCaixa ? '' : '<p>Nem toda marca participa. O farmacêutico mostra qual sai de graça.</p>')
    + '<h2>Quem vai buscar?</h2>'
    + opcao(levar('eu'), 'Eu, e o remédio é meu', { icone: ICONES.pessoa, forte: true })
    + opcao(levar('filho'), 'Eu, para uma criança ou adolescente', { icone: ICONES.duasPessoas })
    + opcao(levar('outro'), 'Eu, para outro adulto', { detalhe: 'Que está de cama ou não pode ir', icone: ICONES.duasPessoas }),
  );
}

/* ---------- Não encontrado ---------- */

export const telaNaoEncontrado = (titulo = 'Não encontrei na lista') => faixa(titulo, '', { calma: true }) + corpo(
  '<p>Isso <b>não quer dizer que ele seja pago</b>. Alguns remédios são dados no posto de saúde.</p>'
  + '<h2>Primeiro, confira a caixa</h2>'
  + '<ol class="passos">'
  + '<li>Procure o <b>nome da substância</b>. Ele fica embaixo da marca, em letra menor. Busque por esse nome.</li>'
  + '<li>Veja o <b>número da dose</b>, como “50 mg”. Às vezes o remédio está na lista, mas em outra dose.</li>'
  + '</ol>'
  + opcao('#nome', 'Buscar pelo nome da substância', { icone: ICONES.lapis, forte: true })
  + '<h2>Se mesmo assim não estiver</h2>'
  + '<ol class="passos">'
  + '<li>Leve a receita à <b>unidade básica de saúde (UBS)</b>, o posto de saúde, e pergunte se há outra opção pelo SUS.</li>'
  + `<li>Ou ligue grátis para o SUS: <a href="tel:${TELEFONE_SUS}"><b>${TELEFONE_SUS}</b></a>.</li>`
  + '</ol>'
  + nota('Não troque o remédio nem a dose por conta própria. Fale com quem passou a receita.')
  + OPCAO_INICIO,
);
