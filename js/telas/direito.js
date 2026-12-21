// "Descobrir se tenho direito": perguntas de sim ou não, uma por tela, para absorvente e fralda.
// As regras são as mesmas já explicadas nas telas de cada item (beneficios.js).
import {
  corpo, DUVIDAS, faixa, nota, OPCAO_FARMACIAS, OPCAO_INICIO, opcao,
} from '../ui/componentes.js';
import { ICONES } from '../ui/icones.js';
import { escapar } from '../util/dom.js';

const CRAS = 'Para saber ou para se cadastrar, procure o CRAS ou o setor do Cadastro Único da prefeitura.';

/**
 * Cada pergunta diz para onde ir no "sim" e no "não":
 * o número da próxima pergunta, 'direito' (tem direito) ou o texto do que falta.
 */
const PERGUNTAS = {
  absorvente: {
    nome: 'Absorvente de graça',
    perguntas: [
      { texto: 'Você tem de 10 a 49 anos?', sim: 2, nao: 'O absorvente de graça é para quem tem de 10 a 49 anos.' },
      {
        texto: 'Você está no CadÚnico?',
        detalhe: 'É o cadastro do governo usado no Bolsa Família e em outros programas.',
        sim: 3,
        nao: 'Para ter direito, é preciso estar no CadÚnico. ' + CRAS,
        naoSei: CRAS,
      },
      { texto: 'Você estuda em escola ou faculdade pública?', sim: 'direito', nao: 4 },
      {
        texto: 'Você vive em situação de grande pobreza ou de rua?',
        sim: 'direito',
        nao: 'Além do CadÚnico, é preciso estudar em escola ou faculdade pública ou viver em situação de grande pobreza ou de rua.',
      },
    ],
  },
  fralda: {
    nome: 'Fralda geriátrica de graça',
    perguntas: [
      { texto: 'A fralda é para uma pessoa com 60 anos ou mais?', sim: 'direito', nao: 2 },
      {
        texto: 'A fralda é para uma pessoa com deficiência?',
        sim: 'direito',
        nao: 'A fralda geriátrica de graça é para pessoa com 60 anos ou mais ou com deficiência.',
      },
    ],
  },
};

export const itemComPerguntas = (item) => item in PERGUNTAS;

/** Endereço para onde a resposta leva. */
function destino(item, numero, resposta) {
  const alvo = PERGUNTAS[item].perguntas[numero - 1][resposta];
  if (typeof alvo === 'number') return `#direito-${item}-${alvo}`;
  if (alvo === 'direito') return `#direito-${item}-sim`;
  return `#direito-${item}-${resposta === 'naoSei' ? 'nao-sei' : 'nao'}-${numero}`;
}

export function telaPergunta(item, numero) {
  const pergunta = PERGUNTAS[item]?.perguntas[numero - 1];
  if (!pergunta) return;
  return faixa(pergunta.texto, `<p>${escapar(PERGUNTAS[item].nome)}</p>`) + corpo(
    (pergunta.detalhe ? `<p>${escapar(pergunta.detalhe)}</p>` : '')
    + opcao(destino(item, numero, 'sim'), 'Sim', { icone: ICONES.ok, forte: true })
    + opcao(destino(item, numero, 'nao'), 'Não')
    + (pergunta.naoSei ? opcao(destino(item, numero, 'naoSei'), 'Não sei') : ''),
  );
}

/** "Não" ou "Não sei": diz com calma o que falta, sem culpar a pessoa. */
export function telaSemDireito(item, numero, naoSei) {
  const pergunta = PERGUNTAS[item]?.perguntas[numero - 1];
  const explicacao = naoSei ? pergunta?.naoSei : pergunta?.nao;
  if (typeof explicacao !== 'string') return;
  return faixa(naoSei ? 'Vale conferir antes' : 'Pelas regras, ainda não', '', { calma: true }) + corpo(
    `<p>${escapar(explicacao)}</p>`
    + nota('Se você acha que alguma resposta ficou errada, pode começar de novo.')
    + opcao(`#direito-${item}-1`, 'Responder de novo', { icone: ICONES.lapis })
    + opcao(`#${item}`, 'Ver as regras completas')
    + OPCAO_INICIO
    + DUVIDAS,
  );
}

const QUEM_BUSCA_A_FRALDA = '<h2>Quem vai buscar?</h2>'
  + opcao('#levar-fralda-0-eu', 'Eu, e a fralda é para mim', { icone: ICONES.pessoa, forte: true })
  + opcao('#levar-fralda-0-filho', 'Eu, para uma criança ou adolescente', { detalhe: 'Com deficiência', icone: ICONES.duasPessoas })
  + opcao('#levar-fralda-0-outro', 'Eu, para outro adulto', { detalhe: 'Que está de cama ou não pode ir', icone: ICONES.duasPessoas });

const LEVAR_O_ABSORVENTE = '<h2>Leve isto</h2>'
  + '<ol class="passos">'
  + '<li>A <b>autorização</b> do aplicativo Meu SUS Digital ou do posto de saúde. Ela vale 180 dias. Se tiver dificuldade, o posto de saúde ou o CRAS ajudam.</li>'
  + '<li>Um <b>documento com foto e o CPF</b>.</li>'
  + '</ol>'
  + opcao('#levar-absorvente-0-eu', 'Montar minha ida à farmácia', { detalhe: 'Checklist para marcar, salvar e mandar', icone: ICONES.ok, forte: true })
  + OPCAO_FARMACIAS;

export function telaComDireito(item) {
  if (!itemComPerguntas(item)) return;
  return faixa('Você tem direito!', `<p>${escapar(PERGUNTAS[item].nome)}</p>`)
    + corpo((item === 'fralda' ? QUEM_BUSCA_A_FRALDA : LEVAR_O_ABSORVENTE) + OPCAO_INICIO);
}
