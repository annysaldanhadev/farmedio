import { NOME_APP } from '../config.js';

// "Salvar como imagem": desenha o resumo da ida num cartão PNG, sem biblioteca externa.

const LARGURA = 1080;
const MARGEM = 72;
const LARGURA_DO_TEXTO = LARGURA - 2 * MARGEM;
const CORES = { tinta: '#111111', botao: '#114c40', cinza: '#5c5c5c', fundo: '#ffffff', linha: '#d9d9d9' };
const NOME_DO_ARQUIVO = 'minha-ida-a-farmacia.png';

const fonteDaPagina = () => getComputedStyle(document.body).fontFamily;

/** Quebra o texto em linhas que cabem na largura. */
function quebrarLinhas(ctx, texto, largura) {
  const linhas = [];
  let linha = '';
  for (const palavra of texto.split(/\s+/)) {
    const tentativa = linha ? linha + ' ' + palavra : palavra;
    if (ctx.measureText(tentativa).width > largura && linha) {
      linhas.push(linha);
      linha = palavra;
    } else {
      linha = tentativa;
    }
  }
  if (linha) linhas.push(linha);
  return linhas;
}

/**
 * Desenha o cartão. Roda duas vezes: a primeira só mede a altura (desenhar = false).
 * @returns {number} altura total
 */
function compor(ctx, dados, desenhar) {
  const fonte = fonteDaPagina();
  let y = 0;

  const texto = (conteudo, { tamanho = 40, peso = 400, cor = CORES.tinta, x = MARGEM, largura = LARGURA_DO_TEXTO, depois = 12 } = {}) => {
    ctx.font = `${peso} ${tamanho}px ${fonte}`;
    for (const linha of quebrarLinhas(ctx, conteudo, largura)) {
      y += tamanho * 1.25;
      if (desenhar) {
        ctx.fillStyle = cor;
        ctx.fillText(linha, x, y);
      }
    }
    y += depois;
  };
  const rotulo = (conteudo) => {
    y += 28;
    texto(conteudo.toUpperCase(), { tamanho: 28, peso: 800, cor: CORES.cinza, depois: 4 });
  };

  // Topo branco com uma linha fina embaixo
  if (desenhar) {
    ctx.fillStyle = CORES.linha;
    ctx.fillRect(0, 216, LARGURA, 4);
  }
  y = 40;
  texto(NOME_APP, { tamanho: 36, peso: 800, depois: 4 });
  texto('Minha ida à farmácia', { tamanho: 72, peso: 800, depois: 0 });
  y = 220 + 16;

  rotulo('Pedir no balcão');
  texto(dados.pedido, { tamanho: 60, peso: 800 });
  rotulo('Quem vai buscar');
  texto(dados.quem);

  const prontos = dados.documentos.filter(([, marcado]) => marcado).length;
  rotulo(`O que levar · ${prontos} de ${dados.documentos.length} prontos`);
  for (const [titulo, marcado] of dados.documentos) {
    const topo = y + 14;
    if (desenhar) {
      ctx.lineWidth = 5;
      ctx.strokeStyle = CORES.botao;
      ctx.fillStyle = marcado ? CORES.botao : CORES.fundo;
      ctx.fillRect(MARGEM, topo, 44, 44);
      ctx.strokeRect(MARGEM, topo, 44, 44);
      if (marcado) {
        ctx.strokeStyle = CORES.fundo;
        ctx.beginPath();
        ctx.moveTo(MARGEM + 9, topo + 23);
        ctx.lineTo(MARGEM + 19, topo + 33);
        ctx.lineTo(MARGEM + 36, topo + 11);
        ctx.stroke();
      }
    }
    texto(titulo, { x: MARGEM + 68, largura: LARGURA_DO_TEXTO - 68, peso: 600, depois: 18 });
  }

  rotulo('Farmácia');
  if (dados.farmacia) {
    dados.farmacia.forEach((linha, n) => texto(linha, { peso: n ? 400 : 800, depois: 4 }));
  } else {
    texto('Ainda não escolhida.');
  }

  y += 32;
  if (desenhar) {
    ctx.fillStyle = CORES.linha;
    ctx.fillRect(MARGEM, y, LARGURA_DO_TEXTO, 3);
  }
  y += 8;
  texto(dados.rodape, { tamanho: 28, cor: CORES.cinza });
  return y + MARGEM;
}

function desenharCartao(dados) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = LARGURA;
  canvas.height = compor(ctx, dados, false);
  ctx.fillStyle = CORES.fundo;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  compor(ctx, dados, true);
  return canvas;
}

const paraArquivo = (canvas) => new Promise((resolver, rejeitar) => {
  canvas.toBlob((blob) => (blob ? resolver(new File([blob], NOME_DO_ARQUIVO, { type: 'image/png' })) : rejeitar()), 'image/png');
});

function baixar(arquivo) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(arquivo);
  link.download = arquivo.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

/**
 * No celular abre o "Salvar imagem" do sistema; no computador baixa o arquivo.
 * @param {{ pedido, quem, documentos: [string, boolean][], farmacia: string[] | null, rodape }} dados
 */
export async function salvarImagemDaIda(dados) {
  await document.fonts?.ready;
  const arquivo = await paraArquivo(desenharCartao(dados));
  const noCelular = matchMedia('(pointer: coarse)').matches;
  if (noCelular && navigator.canShare?.({ files: [arquivo] })) {
    try {
      await navigator.share({ files: [arquivo], title: 'Minha ida à farmácia' });
      return;
    } catch (erro) {
      if (erro.name === 'AbortError') return; // a pessoa fechou a janela
    }
  }
  baixar(arquivo);
}
