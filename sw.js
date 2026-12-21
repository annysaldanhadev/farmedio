// Guarda o app no celular para abrir sem internet.
// Mude a VERSAO sempre que publicar arquivos ou dados novos.
const VERSAO = 'farmedio-18';

const ARQUIVOS = [
  './',
  'index.html',
  'manifest.json',

  'assets/css/variaveis.css',
  'assets/css/base.css',
  'assets/css/layout.css',
  'assets/css/componentes.css',
  'assets/icones/farmedio-32.png',
  'assets/icones/farmedio-180.png',
  'assets/icones/farmedio-192.png',
  'assets/icones/farmedio-512.png',

  'js/main.js',
  'js/config.js',
  'js/rotas.js',
  'js/dados/remedios.js',
  'js/dados/codigos-de-barras.js',
  'js/dados/codigos-gerados.js',
  'js/dados/documentos.js',
  'js/servicos/busca.js',
  'js/servicos/farmacias.js',
  'js/servicos/ida.js',
  'js/telas/inicio.js',
  'js/telas/remedio.js',
  'js/telas/beneficios.js',
  'js/telas/direito.js',
  'js/telas/ida.js',
  'js/telas/escanear.js',
  'js/telas/farmacias.js',
  'js/ui/componentes.js',
  'js/ui/icones.js',
  'js/ui/imagem-da-ida.js',
  'js/ui/instalar.js',
  'js/ui/abertura.js',
  'js/ui/letra.js',
  'js/ui/tema.js',
  'js/ui/menu.js',
  'js/ui/voz.js',
  'js/util/armazenamento.js',
  'js/util/dom.js',
  'js/util/geo.js',
  'js/util/texto.js',

  'vendor/html5-qrcode.min.js',

  'farmacias/cidades.json',
  'farmacias/posicoes.json',
];

const FONTES_DO_GOOGLE = /fonts\.(googleapis|gstatic)\.com$/;

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(VERSAO)
      .then((cache) => cache.addAll(ARQUIVOS))
      .then(() => self.skipWaiting()),
  );
});

// Apaga os caches de versões antigas.
self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((nome) => nome !== VERSAO).map((nome) => caches.delete(nome))))
      .then(() => self.clients.claim()),
  );
});

// Responde do cache na hora e atualiza pela rede em segundo plano.
self.addEventListener('fetch', (evento) => {
  if (evento.request.method !== 'GET') return;

  const url = new URL(evento.request.url);
  const mesmoSite = url.origin === location.origin;
  if (!mesmoSite && !FONTES_DO_GOOGLE.test(url.hostname)) return;

  evento.respondWith(caches.open(VERSAO).then(async (cache) => {
    const guardada = await cache.match(evento.request, { ignoreSearch: mesmoSite });
    const daRede = fetch(evento.request).then((resposta) => {
      if (resposta.ok || resposta.type === 'opaque') cache.put(evento.request, resposta.clone());
      return resposta;
    });

    if (guardada) {
      evento.waitUntil(daRede.catch(() => {}));
      return guardada;
    }
    return daRede;
  }));
});
