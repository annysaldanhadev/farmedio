// Configurações gerais do app.

export const NOME_APP = 'Farmedio';

/** Verdadeiro quando o app roda dentro de um iframe (prévia). Câmera e localização não funcionam. */
export const EM_PREVIA = self !== top;

export const CAMINHOS = {
  farmacias: 'farmacias/',
  leitorDeCodigo: 'vendor/html5-qrcode.min.js',
  serviceWorker: 'sw.js',
};

export const CHAVES_SALVAS = {
  cidade: 'cidade',
  letra: 'letra',
  tema: 'tema',
  ida: 'ida',
  farmacia: 'farmacia',
};

export const TELEFONE_SUS = '136';
