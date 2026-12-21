// Atalhos para o DOM.

export const $ = (seletor) => document.querySelector(seletor);

/** Escapa texto para colocar com segurança dentro de HTML. */
export const escapar = (texto) => String(texto).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt() + ';');

export const prefereMenosMovimento = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

/** Rola suavemente até o elemento, respeitando quem prefere menos movimento. */
export const rolarAte = (elemento) =>
  elemento.scrollIntoView({ block: 'start', behavior: prefereMenosMovimento() ? 'auto' : 'smooth' });

/** Carrega um script externo uma vez só. */
export const carregarScript = (src, jaCarregado) => new Promise((resolver, rejeitar) => {
  if (jaCarregado()) return resolver();
  const script = document.createElement('script');
  script.src = src;
  script.onload = resolver;
  script.onerror = rejeitar;
  document.head.append(script);
});
