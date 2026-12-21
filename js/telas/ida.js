// Fim do caminho: o checklist do que levar e a aba "Minha ida", com tudo o que está guardado no celular.
import { NOME_APP, TELEFONE_SUS } from '../config.js';
import { enderecoDaFarmacia, linkComoChegar } from '../servicos/farmacias.js';
import {
  apagarTudo, comecarIda, documentosDaIda, glossarioDaIda, guardarMarcados, idaValida,
  lerFarmaciaEscolhida, lerIda, mesmaIda, pedidoDaIda, quemVaiBuscar, temAlgoGuardado,
} from '../servicos/ida.js';
import { salvarImagemDaIda } from '../ui/imagem-da-ida.js';
import {
  corpo, DUVIDAS, faixa, glossario, listaParaMarcar, nota, OPCAO_INICIO, opcao,
} from '../ui/componentes.js';
import { ICONES } from '../ui/icones.js';
import { $, escapar } from '../util/dom.js';
import { formatarTelefone } from '../util/texto.js';

const textoDoProgresso = (prontos, total) => (prontos >= total ? 'Tudo pronto!' : `${prontos} de ${total} prontos`);

/** Checklist com o progresso em cima: "2 de 3 prontos". */
const checklist = (documentos, marcados) =>
  `<p class="progresso" id="progresso" role="status">${textoDoProgresso(marcados.length, documentos.length)}</p>`
  + listaParaMarcar(documentos, marcados);

/** Guarda cada toque no checklist e atualiza o progresso. */
function ligarChecklist() {
  const caixas = [...document.querySelectorAll('.lista input')];
  const progresso = $('#progresso');
  caixas.forEach((caixa) => {
    caixa.onchange = () => {
      const marcados = caixas.flatMap((c, n) => (c.checked ? [n] : []));
      guardarMarcados(marcados);
      progresso.textContent = textoDoProgresso(marcados.length, caixas.length);
    };
  });
}

/* ---------- O que levar ---------- */

/** Serve para remédios, fralda (id "fralda") e absorvente (id "absorvente"). */
export function telaOQueLevar(id, dose, quem) {
  const ida = { id, dose, quem };
  if (!idaValida(ida)) return;
  const guardada = lerIda();
  const marcados = mesmaIda(guardada, ida) ? guardada.marcados : [];

  return faixa('Não esqueça de levar', `<p>Para pegar: <b>${escapar(pedidoDaIda(ida))}</b></p>`) + corpo(
    '<p>Marque cada item quando já estiver com ele. Assim você confere se não falta nada.</p>'
    + checklist(documentosDaIda(ida), marcados)
    + glossario(glossarioDaIda(ida))
    + opcao('#ida', 'Ver minha ida à farmácia', {
      detalhe: 'Tudo numa tela, para mandar no WhatsApp, salvar ou imprimir', icone: ICONES.ok, forte: true,
    })
    + nota('Ligue para a farmácia antes de sair e pergunte se ela tem pela Farmácia Popular.')
    + OPCAO_INICIO
    + DUVIDAS,
  );
}

export function ligarOQueLevar(_recarregar, id, dose, quem) {
  comecarIda(id, +dose, quem);
  ligarChecklist();
}

/* ---------- Minha ida à farmácia ---------- */

const cidadeDaFarmacia = (f) => ({ nome: f.cidade, uf: f.uf });

/** Abre o Google Maps no endereço da farmácia, com o aviso de que o local pode estar desatualizado. */
export const botaoComoChegar = (f, cidade) =>
  opcao(linkComoChegar(f, cidade), 'Como chegar', { detalhe: 'Abre o mapa em outro aplicativo', icone: ICONES.pino })
  + '<p><small>Se o mapa mostrar várias farmácias, escolha a do endereço acima. A localização pode mudar com as atualizações da lista.</small></p>';

/** Nome, endereço, telefone, "Como chegar" e "Trocar a farmácia". Sem farmácia, convida a escolher. */
function blocoDaFarmacia(f) {
  if (!f) {
    return '<p>Você ainda não escolheu a farmácia.</p>'
      + `<div class="nao-imprimir">${opcao('#farmacias', 'Escolher a farmácia', { detalhe: 'Pela cidade ou pela sua localização', icone: ICONES.pino })}</div>`;
  }
  const telefone = f.fone
    ? `<p>Telefone: <a href="tel:+55${escapar(f.fone)}">${escapar(formatarTelefone(f.fone))}</a></p>`
    : '<p>Telefone e horário não informados. Se puder, confirme antes de ir.</p>';
  return `<p><b>${escapar(f.nome)}</b><br>${escapar(enderecoDaFarmacia(f, cidadeDaFarmacia(f)))}</p>`
    + telefone
    + '<div class="nao-imprimir">'
    + botaoComoChegar(f, cidadeDaFarmacia(f))
    + opcao('#farmacias', 'Trocar a farmácia')
    + '</div>';
}

/** Texto da ida para o WhatsApp, com as caixinhas marcadas e a farmácia. */
function mensagemDaIda(ida, farmacia) {
  const linhas = [
    '*Minha ida à farmácia*',
    '',
    'Pedir no balcão: *' + pedidoDaIda(ida) + '*',
    'Quem vai buscar: ' + quemVaiBuscar(ida),
    '',
    'O que levar:',
    ...documentosDaIda(ida).map(([titulo], n) => (ida.marcados.includes(n) ? '✅ ' : '⬜ ') + titulo),
  ];
  if (farmacia) {
    linhas.push('', 'Farmácia: ' + farmacia.nome, enderecoDaFarmacia(farmacia, cidadeDaFarmacia(farmacia)));
    if (farmacia.fone) linhas.push('Telefone: ' + formatarTelefone(farmacia.fone));
  }
  linhas.push(
    '',
    `Ligue antes para saber se a farmácia tem. Dúvidas: ligue grátis ${TELEFONE_SUS}.`,
    `Feito no ${NOME_APP}: ` + location.origin + location.pathname,
  );
  return linhas.join('\n');
}

const FAIXA_DA_IDA = faixa('Minha ida à farmácia', '<p>Fica guardado só neste celular.</p>');

/** Apaga a ida, a farmácia e a cidade. Só aparece se houver algo guardado. */
const botaoApagarTudo = () => (temAlgoGuardado()
  ? '<button class="op" id="apagartudo" type="button"><span>Apagar tudo deste celular'
    + '<small>O remédio, a farmácia e a cidade guardados. Use se o celular for de outra pessoa</small></span></button>'
  : '');

const COMECAR_A_IDA = opcao('#nome', 'Consultar um remédio', { icone: ICONES.lapis, forte: true })
  + opcao('#absorvente', 'Absorvente')
  + opcao('#fralda', 'Fralda geriátrica');

/** Sem item escolhido: mostra a farmácia salva, se houver, e o que falta fazer. */
function telaIdaSemItem() {
  const farmacia = lerFarmaciaEscolhida();
  const falta = farmacia
    ? '<p>Você já escolheu a farmácia. Falta dizer o que vai buscar e quem vai buscar.</p>'
    : '<p>Aqui fica o que você vai buscar, o que levar e a farmácia. Comece consultando o remédio, a fralda ou o absorvente.</p>';
  return FAIXA_DA_IDA + corpo(
    falta
    + (farmacia ? '<section class="cartao-ida"><h2>Sua farmácia</h2>' + blocoDaFarmacia(farmacia) + '</section>' : '')
    + COMECAR_A_IDA
    + botaoApagarTudo(),
  );
}

export function telaIda() {
  const ida = lerIda();
  if (!ida) return telaIdaSemItem();

  return FAIXA_DA_IDA + corpo(
    '<section class="cartao-ida" aria-label="Resumo da ida à farmácia">'
    + '<p class="rotulo">Pedir no balcão</p>'
    + `<p class="pedido">${escapar(pedidoDaIda(ida))}</p>`
    + '<p class="rotulo">Quem vai buscar</p>'
    + `<p>${escapar(quemVaiBuscar(ida))}</p>`
    + '<h2>Não esqueça de levar</h2>'
    + checklist(documentosDaIda(ida), ida.marcados)
    + '<h2>Farmácia</h2>'
    + blocoDaFarmacia(lerFarmaciaEscolhida())
    + '</section>'
    + glossario(glossarioDaIda(ida))
    + '<div class="nao-imprimir">'
    + '<h2>Levar com você</h2>'
    + opcao('https://wa.me/', 'Enviar para meu WhatsApp', { detalhe: 'Ou para alguém da família', icone: ICONES.balao, forte: true })
      .replace('<a ', '<a id="whatsapp" ')
    + `<button class="op" id="imagem" type="button">${ICONES.imagem}<span>Salvar como imagem<small>Fica na galeria e abre sem internet</small></span></button>`
    + `<button class="op" id="imprimir" type="button">${ICONES.impressora}<span>Imprimir</span></button>`
    + '<p id="avisoida" role="status"></p>'
    + OPCAO_INICIO
    + botaoApagarTudo()
    + '</div>'
    + DUVIDAS,
  );
}

export function ligarIda(recarregarTela) {
  const apagar = $('#apagartudo');
  if (apagar) {
    apagar.onclick = () => {
      apagarTudo();
      recarregarTela();
    };
  }
  if (!lerIda()) return;
  ligarChecklist();

  // O link é montado na hora do toque, com o que estiver marcado agora.
  $('#whatsapp').onclick = (e) => {
    e.currentTarget.href = 'https://wa.me/?text=' + encodeURIComponent(mensagemDaIda(lerIda(), lerFarmaciaEscolhida()));
  };

  $('#imagem').onclick = async () => {
    const aviso = $('#avisoida');
    const ida = lerIda();
    const farmacia = lerFarmaciaEscolhida();
    try {
      await salvarImagemDaIda({
        pedido: pedidoDaIda(ida),
        quem: quemVaiBuscar(ida),
        documentos: documentosDaIda(ida).map(([titulo], n) => [titulo, ida.marcados.includes(n)]),
        farmacia: farmacia && [farmacia.nome, enderecoDaFarmacia(farmacia, cidadeDaFarmacia(farmacia)),
          ...(farmacia.fone ? ['Telefone: ' + formatarTelefone(farmacia.fone)] : [])],
        rodape: `Ligue antes para saber se a farmácia tem. Dúvidas: ${TELEFONE_SUS}. ${NOME_APP}: projeto independente, não é um site do governo.`,
      });
      aviso.textContent = 'Pronto. Procure a imagem na galeria ou nos downloads.';
    } catch {
      aviso.textContent = 'Não consegui salvar a imagem. Tente imprimir ou enviar pelo WhatsApp.';
    }
  };

  $('#imprimir').onclick = () => print();
}
