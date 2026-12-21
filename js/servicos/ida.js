// "Minha ida à farmácia": o item, quem vai buscar, o que já foi separado e a farmácia escolhida.
// Fica guardada só neste aparelho e pode ser apagada pela pessoa.
import { CHAVES_SALVAS } from '../config.js';
import {
  documentosNecessarios, DOCUMENTOS_ABSORVENTE, GLOSSARIO, quemPodeBuscar,
} from '../dados/documentos.js';
import { buscarRemedio } from '../dados/remedios.js';
import { apagarSalvo, lerSalvo, salvar } from '../util/armazenamento.js';

const ITENS_SEM_DOSE = {
  fralda: { nome: 'Fralda geriátrica', doses: [''] },
  absorvente: { nome: 'Absorvente', doses: [''] },
};

const QUEM_VAI_BUSCAR = {
  eu: 'A própria pessoa',
  filho: 'O responsável, para uma criança ou adolescente',
  outro: 'Outra pessoa, para um adulto que não pode ir',
};

export const itemDaIda = (id) => ITENS_SEM_DOSE[id] || buscarRemedio(id);

/** O absorvente só é retirado pela própria pessoa. */
export function idaValida({ id, dose, quem } = {}) {
  const item = itemDaIda(id);
  return Boolean(item && typeof item.doses[dose] === 'string' && quemPodeBuscar(quem)
    && (id !== 'absorvente' || quem === 'eu'));
}

export const mesmaIda = (a, b) => a?.id === b?.id && a?.dose === b?.dose && a?.quem === b?.quem;

/** "Losartana potássica 50 mg": o que pedir no balcão. */
export function pedidoDaIda({ id, dose }) {
  const item = itemDaIda(id);
  return `${item.nome} ${item.doses[dose]}`.trim();
}

export const quemVaiBuscar = ({ quem }) => QUEM_VAI_BUSCAR[quem];

export function documentosDaIda({ id, quem }) {
  if (id === 'absorvente') return DOCUMENTOS_ABSORVENTE;
  return documentosNecessarios(quem, { fralda: id === 'fralda' });
}

/** Explicações das palavras difíceis que aparecem no checklist desta ida. */
export function glossarioDaIda({ id, quem }) {
  if (id === 'absorvente') return [GLOSSARIO.autorizacao];
  return [
    id === 'fralda' ? GLOSSARIO.cid : GLOSSARIO.receita,
    ...(quem === 'outro' ? [GLOSSARIO.procuracao] : []),
  ];
}

function lerJson(chave) {
  try {
    return JSON.parse(lerSalvo(chave));
  } catch {
    return null;
  }
}

/** @returns {{ id, dose, quem, marcados: number[] } | null} */
export function lerIda() {
  const ida = lerJson(CHAVES_SALVAS.ida);
  return ida && idaValida(ida) ? { ...ida, marcados: Array.isArray(ida.marcados) ? ida.marcados : [] } : null;
}

/** Começa uma ida nova; se for a mesma que já estava guardada, mantém o que foi marcado. */
export function comecarIda(id, dose, quem) {
  const nova = { id, dose, quem, marcados: [] };
  const atual = lerIda();
  const ida = mesmaIda(atual, nova) ? atual : nova;
  salvar(CHAVES_SALVAS.ida, JSON.stringify(ida));
  return ida;
}

export function guardarMarcados(marcados) {
  const ida = lerIda();
  if (ida) salvar(CHAVES_SALVAS.ida, JSON.stringify({ ...ida, marcados }));
}

/** @returns {{ nome, rua, numero?, bairro, cidade, uf, fone?, lat?, lon?, aprox? } | null} */
export const lerFarmaciaEscolhida = () => lerJson(CHAVES_SALVAS.farmacia);

export const escolherFarmacia = (farmacia) => salvar(CHAVES_SALVAS.farmacia, JSON.stringify(farmacia));

/** Tem algo guardado (ida, farmácia ou cidade)? Tamanho da letra e tema não contam. */
export const temAlgoGuardado = () => [CHAVES_SALVAS.ida, CHAVES_SALVAS.farmacia, CHAVES_SALVAS.cidade].some((c) => lerSalvo(c));

/** Apaga a ida, a farmácia e a cidade: protege a privacidade em celular compartilhado. */
export function apagarTudo() {
  apagarSalvo(CHAVES_SALVAS.ida);
  apagarSalvo(CHAVES_SALVAS.farmacia);
  apagarSalvo(CHAVES_SALVAS.cidade);
}
