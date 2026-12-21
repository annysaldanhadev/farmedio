// Outros itens de graça: absorvente e fralda geriátrica.
import {
  corpo, DUVIDAS, faixa, linkWhatsApp, nota, OPCAO_FARMACIAS, OPCAO_INICIO, opcao,
} from '../ui/componentes.js';
import { ICONES } from '../ui/icones.js';

/** Primeiro botão das duas telas: perguntas de sim ou não, em vez de ler as regras. */
const descobrirSeTenhoDireito = (item, perguntas) => opcao(`#direito-${item}-1`, 'Descobrir se tenho direito', {
  detalhe: `Responda até ${perguntas} perguntas de sim ou não`, icone: ICONES.ok, forte: true,
});

const MENSAGEM_ABSORVENTE = 'Absorvente de graça na Farmácia Popular: quem tem de 10 a 49 anos, está no CadÚnico '
  + 'e estuda em escola ou faculdade pública ou vive em situação de grande pobreza ou de rua pode pegar. '
  + 'Peça a autorização no Meu SUS Digital ou no posto de saúde e leve documento com foto e CPF.';

/** Título da tela: muda quando a pessoa chegou lendo o código de barras do pacote. */
const faixaDoBeneficio = (titulo, tituloPelaCaixa, textoPelaCaixa, pelaCaixa) =>
  pelaCaixa ? faixa(tituloPelaCaixa, `<p>${textoPelaCaixa}</p>`) : faixa(titulo);

/** @param {boolean} [pelaCaixa] veio do código de barras do pacote */
export const telaAbsorvente = (pelaCaixa = false) => faixaDoBeneficio(
  'Absorvente de graça',
  'Este absorvente está na lista!',
  'Ele sai de graça para quem tem direito. Veja abaixo se é o seu caso.',
  pelaCaixa,
) + corpo(
  descobrirSeTenhoDireito('absorvente', 4)
  + '<h2>Quem pode</h2>'
  + '<p>Quem tem de <b>10 a 49 anos</b>, está no <b>CadÚnico</b> e é:</p>'
  + '<ul><li>estudante de escola ou faculdade pública, ou</li><li>pessoa em situação de grande pobreza ou de rua.</li></ul>'
  + '<h2>Como pegar</h2>'
  + '<ol class="passos">'
  + '<li>Peça a <b>autorização</b> no aplicativo Meu SUS Digital ou em um posto de saúde. Ela vale 180 dias. Se tiver dificuldade, o posto de saúde ou o CRAS ajudam.</li>'
  + '<li>Separe um <b>documento com foto e o CPF</b>.</li>'
  + '<li>Leve tudo a uma <b>farmácia</b> com o selo do Farmácia Popular.</li>'
  + '</ol>'
  + nota('Menor de 16 anos pode ir sem um responsável.')
  + opcao('#levar-absorvente-0-eu', 'Montar minha ida à farmácia', { detalhe: 'Checklist para marcar, salvar e mandar', icone: ICONES.ok })
  + OPCAO_FARMACIAS
  + linkWhatsApp(MENSAGEM_ABSORVENTE)
  + OPCAO_INICIO
  + DUVIDAS,
);

/** @param {boolean} [pelaCaixa] veio do código de barras do pacote */
export const telaFralda = (pelaCaixa = false) => faixaDoBeneficio(
  'Fralda geriátrica de graça',
  'Esta fralda está na lista!',
  'Ela sai de graça para quem tem direito. Veja abaixo se é o seu caso.',
  pelaCaixa,
) + corpo(
  descobrirSeTenhoDireito('fralda', 2)
  + '<h2>Quem pode</h2>'
  + '<ul><li>Pessoa com <b>60 anos ou mais</b>, ou</li><li>pessoa com <b>deficiência</b>.</li></ul>'
  + '<h2>Quem vai buscar?</h2>'
  + opcao('#levar-fralda-0-eu', 'Eu, e a fralda é para mim', { icone: ICONES.pessoa, forte: true })
  + opcao('#levar-fralda-0-filho', 'Eu, para uma criança ou adolescente', { detalhe: 'Com deficiência', icone: ICONES.duasPessoas })
  + opcao('#levar-fralda-0-outro', 'Eu, para outro adulto', { detalhe: 'Que está de cama ou não pode ir', icone: ICONES.duasPessoas }),
);
