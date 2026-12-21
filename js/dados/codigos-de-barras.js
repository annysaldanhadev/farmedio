// Códigos de barras dos produtos da lista. Os códigos vêm de codigos-gerados.js
// (gerado por scripts/gerar-codigos.py a partir dos PDFs do Ministério da Saúde).
import { CODIGOS_POR_ITEM, DATA_DOS_CODIGOS } from './codigos-gerados.js';

export { DATA_DOS_CODIGOS };

/** Índice invertido: código de barras → "id:dose", "fralda" ou "absorvente". */
const CODIGOS = Object.fromEntries(
  Object.entries(CODIGOS_POR_ITEM).flatMap(([chave, codigos]) =>
    codigos.split(' ').map((codigo) => [codigo, chave])),
);

/** Caixa usada no botão "Testar com uma caixa de exemplo" da prévia. */
export const CODIGO_DE_EXEMPLO = '7896112486787';

/** Itens que não são remédio e têm tela própria. */
const OUTROS_ITENS = ['fralda', 'absorvente'];

/** Tira o que não é número. Um UPC-A (12 números) vira EAN-13 com um 0 na frente. */
export function normalizarCodigo(texto) {
  const codigo = String(texto).replace(/\D/g, '');
  return codigo.length === 12 ? '0' + codigo : codigo;
}

/** Confere se é um EAN-13 válido (13 números e dígito verificador certo). */
export function codigoValido(codigo) {
  if (!/^\d{13}$/.test(codigo)) return false;
  const soma = [...codigo].reduce((total, digito, i) => total + digito * (i % 2 ? 3 : 1), 0);
  return soma % 10 === 0;
}

/**
 * Aceita um código válido ou um que esteja na lista.
 * Alguns códigos da lista oficial têm o dígito verificador errado, e mesmo assim são os da embalagem.
 */
export const codigoAceito = (codigo) => codigo in CODIGOS || codigoValido(codigo);

/**
 * O que é o produto com esse código:
 * { tipo: 'remedio', id, dose }, { tipo: 'fralda' }, { tipo: 'absorvente' } ou null.
 */
export function produtoDoCodigo(codigo) {
  const chave = CODIGOS[codigo];
  if (!chave) return null;
  if (OUTROS_ITENS.includes(chave)) return { tipo: chave };
  const [id, dose] = chave.split(':');
  return { tipo: 'remedio', id, dose };
}
