// O que levar para retirar, conforme quem vai buscar.
// Cada documento: [título, explicação opcional].

// Prazos do art. 29 do Anexo LXXVII-A (Portaria GM/MS nº 12.091/2026), contados da data em que a receita foi feita.
const RECEITA_VALIDA = 'Feita há até 180 dias, cerca de 6 meses (anticoncepcional: até 365 dias). Vale do SUS ou de médico particular';

const DOCUMENTOS_POR_QUEM = {
  eu: [
    ['Documento com foto e CPF'],
    ['Receita médica', RECEITA_VALIDA],
  ],
  filho: [
    ['Seu documento com foto e CPF', 'Ele precisa mostrar que você é responsável'],
    ['Certidão de nascimento ou RG da criança'],
    ['Receita médica no nome da criança', RECEITA_VALIDA],
  ],
  outro: [
    ['Seu documento com foto e CPF'],
    ['Documento com foto e CPF de quem vai usar'],
    ['Receita médica no nome de quem vai usar', RECEITA_VALIDA],
  ],
};

const LAUDO_FRALDA = ['Prescrição, laudo ou atestado médico', 'Feito há até 180 dias, dizendo que a pessoa precisa usar fralda. Para pessoa com deficiência, precisa ter o CID, que é o código da doença'];
const PROCURACAO = ['Procuração ou decisão da Justiça', 'A procuração pode ser de cartório, ou particular com firma reconhecida ou assinatura eletrônica'];

export const quemPodeBuscar = (quem) => quem in DOCUMENTOS_POR_QUEM;

/** Lista de documentos para quem vai buscar; a fralda troca a receita pelo laudo. */
export function documentosNecessarios(quem, { fralda = false } = {}) {
  const documentos = DOCUMENTOS_POR_QUEM[quem].slice();
  if (fralda) documentos[documentos.length - 1] = LAUDO_FRALDA;
  if (quem === 'outro') documentos.push(PROCURACAO);
  return documentos;
}

/** O absorvente não pede receita: pede a autorização. Quem vai buscar é a própria pessoa. */
export const DOCUMENTOS_ABSORVENTE = [
  ['Autorização do Meu SUS Digital ou do posto de saúde', 'Ela vale 180 dias'],
  ['Documento com foto e CPF'],
];

/** Palavras difíceis do checklist, explicadas em linguagem simples. */
export const GLOSSARIO = {
  receita: ['Receita dentro da validade', 'Receita feita há até 180 dias, cerca de 6 meses. Para anticoncepcional, até 365 dias. O prazo conta da data em que a receita foi feita, não da primeira retirada.'],
  cid: ['CID', 'É o código da doença. O médico escreve no laudo ou no atestado.'],
  procuracao: ['Procuração', 'Papel em que a pessoa autoriza você a buscar por ela. Pode ser de cartório, ou particular com firma reconhecida ou assinatura eletrônica.'],
  autorizacao: ['Autorização', 'Você pede no aplicativo Meu SUS Digital ou no posto de saúde. Ela vale 180 dias.'],
};
