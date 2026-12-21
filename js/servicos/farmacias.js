// Acesso à "API" de farmácias: arquivos JSON na pasta farmacias/.
// Cada estado é um arquivo, baixado só quando precisa e guardado em memória.
import { CAMINHOS } from '../config.js';
import { paraSlug } from '../util/texto.js';

const emMemoria = {};

/** Baixa farmacias/<nome>.json uma vez. Se falhar, permite tentar de novo depois. */
function carregarArquivo(nome) {
  emMemoria[nome] ??= fetch(CAMINHOS.farmacias + nome + '.json', { cache: 'no-cache' })
    .then((resposta) => {
      if (!resposta.ok) throw Error(resposta.status);
      return resposta.json();
    })
    .catch((erro) => {
      delete emMemoria[nome];
      throw erro;
    });
  return emMemoria[nome];
}

/** Índice com a data da lista e os estados: { data, ufs: { UF: [nome, cidades] } }. */
export const carregarIndice = () => carregarArquivo('cidades');

/** Todas as cidades do Brasil: [{ uf, nome, lat, lon, n, id }], onde n é o número de farmácias. */
export async function listarCidades() {
  const indice = await carregarIndice();
  indice.lista ??= Object.entries(indice.ufs).flatMap(([uf, [, cidades]]) =>
    cidades.map(([nome, lat, lon, n]) => ({
      uf, nome, lat, lon, n, id: uf.toLowerCase() + '-' + paraSlug(nome),
    })));
  return indice.lista;
}

/** Farmácias de uma cidade, com posição quando houver, e a lista de bairros. */
export async function carregarCidade(id) {
  const cidade = (await listarCidades()).find((c) => c.id === id);
  if (!cidade) return;

  const [estado, posicoes, indice] = await Promise.all([
    carregarArquivo(cidade.uf),
    carregarArquivo('posicoes'),
    carregarIndice(),
  ]);
  const dados = estado[cidade.nome] || { f: [] };
  const farmacias = dados.f.map(([cnpj, nome, rua, bairro]) => ({ nome, rua, bairro, ...posicoes[cnpj] }));
  const bairros = [...new Set(farmacias.map((f) => f.bairro))].sort((a, b) => a.localeCompare(b, 'pt-BR'));

  return { cidade, farmacias, bairros, data: dados.d || indice.data };
}

const ruaENumero = (f) => `${f.rua}${f.numero ? ', ' + f.numero : ''}`;

/** "Rua, 10 – Bairro, Cidade - UF". `cidade`: { nome, uf }. */
export const enderecoDaFarmacia = (f, cidade) => `${ruaENumero(f)} – ${f.bairro}, ${cidade.nome} - ${cidade.uf}`;

/**
 * Tira "Loja A", "Sala 2", "(Esquina C/ Rua X)" e parecidos do endereço, só para a busca no mapa:
 * em "105 Loja A, Bonsucesso" o Google lê o "A" como "até" e abre uma rota errada.
 */
function semComplemento(endereco) {
  const limpo = endereco
    .replace(/\([^)]*\)/g, '')
    .replace(/[\s,–-]*\b(loja|lj|sala|box|apto?|esquina|esq)\b.*$/i, '')
    .trim();
  return limpo.length >= 3 ? limpo : endereco;
}

/**
 * Abre a busca do Google Maps. Com posição exata, usa as coordenadas.
 * Sem ela, busca "farmácia + nome + endereço": muitas vezes o nome da lista é o da empresa
 * (até o do dono), que o Google não conhece. Com a palavra "farmácia" e o endereço, ele acha
 * a farmácia certa ou, no pior caso, mostra as farmácias daquela rua. Pedir a rota direto
 * para esse nome fazia o Maps dizer que não encontrou.
 * Redes com "ou" no nome ("Drogasil ou Raia") ficam sem o nome.
 */
export function linkComoChegar(f, cidade) {
  const nome = / ou /.test(f.nome) ? '' : f.nome.replace(/^farm[aá]cia\s+/i, '') + ', ';
  const busca = f.lat && !f.aprox
    ? f.lat + ',' + f.lon
    : `farmácia ${nome}${semComplemento(ruaENumero(f))}, ${f.bairro}, ${cidade.nome} - ${cidade.uf}`;
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(busca);
}
