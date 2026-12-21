// Rotas do app. Cada tela é um endereço depois do "#".
// `tela` recebe os grupos capturados e devolve o HTML (ou nada, se o endereço for inválido).
// `aoMostrar`, quando existe, liga o comportamento da tela depois que ela aparece.
// Ele recebe a função que mostra a tela de novo e os mesmos grupos capturados.
import { telaAbsorvente, telaFralda } from './telas/beneficios.js';
import { telaComDireito, telaPergunta, telaSemDireito } from './telas/direito.js';
import { ligarLeitor, telaCaixaNaoEncontrada, telaEscanear } from './telas/escanear.js';
import { ligarFarmacias, telaFarmacias } from './telas/farmacias.js';
import { ligarIda, ligarOQueLevar, telaIda, telaOQueLevar } from './telas/ida.js';
import { telaInicio } from './telas/inicio.js';
import {
  ligarBuscaPorNome, telaBuscarNome, telaDoenca, telaDoencas, telaDose,
  telaNaoEncontrado, telaNaoSeiDose, telaResultado,
} from './telas/remedio.js';

export const ROTA_INICIAL = 'inicio';

const ROTAS = [
  { padrao: /^doenca-(\w+)$/, tela: (doenca) => telaDoenca(doenca) },
  { padrao: /^dose-([a-z-]+)$/, tela: (id) => telaDose(id) },
  { padrao: /^nao-sei-([a-z-]+)$/, tela: (id) => telaNaoSeiDose(id) },
  { padrao: /^resultado-([a-z-]+)-(\d)(-caixa)?$/, tela: (id, dose, caixa) => telaResultado(id, +dose, caixa) },
  { padrao: /^levar-([a-z-]+)-(\d)-(eu|filho|outro)$/, tela: (id, dose, quem) => telaOQueLevar(id, +dose, quem), aoMostrar: ligarOQueLevar },
  { padrao: /^ida$/, tela: telaIda, aoMostrar: ligarIda },
  { padrao: /^(fralda|absorvente)-caixa$/, tela: (item) => (item === 'fralda' ? telaFralda(true) : telaAbsorvente(true)) },
  { padrao: /^direito-(absorvente|fralda)-(\d)$/, tela: (item, numero) => telaPergunta(item, +numero) },
  { padrao: /^direito-(absorvente|fralda)-sim$/, tela: (item) => telaComDireito(item) },
  { padrao: /^direito-(absorvente|fralda)-nao(-sei)?-(\d)$/, tela: (item, naoSei, numero) => telaSemDireito(item, +numero, Boolean(naoSei)) },
  { padrao: /^nao-achei$/, tela: () => telaNaoEncontrado() },
  { padrao: /^outra-dose$/, tela: () => telaNaoEncontrado('Esse número não está na lista') },
  { padrao: /^caixa-nao$/, tela: telaCaixaNaoEncontrada },
  { padrao: /^inicio$/, tela: telaInicio },
  { padrao: /^nome$/, tela: telaBuscarNome, aoMostrar: ligarBuscaPorNome },
  { padrao: /^doencas$/, tela: telaDoencas },
  { padrao: /^absorvente$/, tela: () => telaAbsorvente() },
  { padrao: /^fralda$/, tela: () => telaFralda() },
  { padrao: /^escanear$/, tela: telaEscanear, aoMostrar: ligarLeitor },
  { padrao: /^farmacias$/, tela: telaFarmacias, aoMostrar: ligarFarmacias },
];

/** Monta a tela do endereço. Devolve { html, aoMostrar } ou null se não existir. */
export function montarTela(endereco) {
  for (const { padrao, tela, aoMostrar } of ROTAS) {
    const partes = endereco.match(padrao);
    if (!partes) continue;
    const grupos = partes.slice(1);
    const html = tela(...grupos);
    if (!html) return null;
    return { html, aoMostrar: aoMostrar && ((recarregar) => aoMostrar(recarregar, ...grupos)) };
  }
  return null;
}

/** Em qual aba do menu de baixo o endereço fica. */
export function abaDoMenu(endereco) {
  if (/^escanear|^caixa-nao|-caixa$/.test(endereco)) return 'escanear';
  if (/^farmacias/.test(endereco)) return 'farmacias';
  if (endereco === 'ida') return 'ida';
  return 'inicio'; // busca pelo nome, doença, resultado e o resto começam na Início
}
