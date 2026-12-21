// Botão de sol/lua: escolhe modo claro ou escuro e guarda no aparelho.
// Sem escolha salva, segue o modo do celular ou navegador.
import { CHAVES_SALVAS } from '../config.js';
import { lerSalvo, salvar } from '../util/armazenamento.js';
import { $ } from '../util/dom.js';
import { ICONES } from './icones.js';

const COR_DA_BARRA = { claro: '#ffffff', escuro: '#111111' };
const escuroNoAparelho = () => matchMedia('(prefers-color-scheme: dark)').matches;

export function ligarTema() {
  const botao = $('#tema');
  let tema = lerSalvo(CHAVES_SALVAS.tema) || (escuroNoAparelho() ? 'escuro' : 'claro');

  const aplicar = () => {
    const escuro = tema === 'escuro';
    document.documentElement.dataset.theme = escuro ? 'dark' : 'light';
    // Mostra o modo para onde o botão leva: no escuro, o sol; no claro, a lua.
    botao.innerHTML = escuro ? ICONES.sol : ICONES.lua;
    botao.setAttribute('aria-label', escuro ? 'Usar modo claro' : 'Usar modo escuro');
    for (const meta of document.querySelectorAll('meta[name=theme-color]')) {
      meta.content = COR_DA_BARRA[tema];
    }
  };

  botao.onclick = () => {
    tema = tema === 'escuro' ? 'claro' : 'escuro';
    salvar(CHAVES_SALVAS.tema, tema);
    aplicar();
  };
  aplicar();
}
