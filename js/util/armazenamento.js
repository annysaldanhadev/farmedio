// localStorage pode falhar (modo privado, cota cheia). Aqui as falhas são ignoradas.

export function lerSalvo(chave) {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null;
  }
}

export function apagarSalvo(chave) {
  try {
    localStorage.removeItem(chave);
  } catch {
    // sem permissão: nada a apagar
  }
}

export function salvar(chave, valor) {
  try {
    localStorage.setItem(chave, valor);
  } catch {
    // sem espaço ou sem permissão: segue sem salvar
  }
}
