// Ícones em traço, 36×36, que herdam a cor do texto.

const icone = (desenho) =>
  `<svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${desenho}</svg>`;

export const ICONES = {
  camera: icone('<path d="M4 11V5h7M25 5h7v6M32 25v6h-7M11 31H4v-6M11 12v12M16 12v12M21 12v12M26 12v12"/>'),
  lapis: icone('<path d="M6 30l2-8L24 6l6 6-16 16zM20 10l6 6"/>'),
  coracao: icone('<path d="M18 30C8 23 4 18 4 12.500a7 7 0 0 1 14-2 7 7 0 0 1 14 2C32 18 28 23 18 30z"/>'),
  pessoa: icone('<circle cx="18" cy="11" r="6"/><path d="M6 31c1-8 6-11 12-11s11 3 12 11"/>'),
  duasPessoas: icone('<circle cx="13" cy="11" r="6"/><path d="M3 31c1-8 5-11 10-11s9 3 10 11M24 6a6 6 0 0 1 0 11M27 21c4 1 6 5 6 10"/>'),
  pino: icone('<path d="M18 33C10 24 7 19 7 14a11 11 0 0 1 22 0c0 5-3 10-11 19z"/><circle cx="18" cy="14" r="4"/>'),
  balao: icone('<path d="M5 6h26v19H16l-8 7v-7H5z"/>'),
  casa: icone('<path d="M4 18L18 5l14 13M8 15v16h20V15"/>'),
  ok: icone('<path d="M5 19l8 9L31 8"/>'),
  som: icone('<path d="M5 14h6l8-7v22l-8-7H5zM25 12a8 8 0 0 1 0 12M29 8a13 13 0 0 1 0 20"/>'),
  imagem: icone('<path d="M4 7h28v22H4zM4 25l9-9 7 7 4-4 8 8"/><circle cx="24" cy="13" r="3"/>'),
  impressora: icone('<path d="M10 13V4h16v9M10 26H4V13h28v13h-6M10 21h16v11H10z"/>'),
  sol: icone('<circle cx="18" cy="18" r="6"/><path d="M18 3v4M18 29v4M3 18h4M29 18h4M7.4 7.4l2.8 2.8M25.8 25.8l2.8 2.8M7.4 28.6l2.8-2.8M25.8 10.2l2.8-2.8"/>'),
  lua: icone('<path d="M29 21A12 12 0 1 1 15 7a9 9 0 0 0 14 14z"/>'),
  lista: icone('<path d="M12 6H7v27h22V6h-5"/><path d="M12 3h12v6H12z"/><path d="M12 21l4 4 8-8"/>'),
};
