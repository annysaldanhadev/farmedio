// Tela inicial.
import { EM_PREVIA } from '../config.js';
import { corpo, faixa, nota, opcao } from '../ui/componentes.js';
import { ICONES } from '../ui/icones.js';

const ehIphoneNoNavegador = () => /iphone|ipad/i.test(navigator.userAgent) && !navigator.standalone && !EM_PREVIA;

export const telaInicio = () =>
  faixa('Seu remédio sai de graça?') + corpo(
    opcao('#escanear', 'Escanear a caixa', { detalhe: 'Use a câmera do celular', icone: ICONES.camera, forte: true })
    + opcao('#nome', 'Escrever o nome', { detalhe: 'Do remédio ou da marca', icone: ICONES.lapis })
    + opcao('#doencas', 'Escolher pela doença', { detalhe: 'Pressão alta, diabetes, asma…', icone: ICONES.coracao })
    + '<h2>Também pode sair de graça</h2>'
    + opcao('#absorvente', 'Absorvente')
    + opcao('#fralda', 'Fralda geriátrica')
    + '<button class="op" id="instalar" type="button" hidden>Guardar no celular</button>'
    + (ehIphoneNoNavegador() ? nota('Para guardar no iPhone: toque em Compartilhar e depois em “Adicionar à Tela de Início”.') : ''),
  );
