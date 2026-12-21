# Farmedio

Aplicativo web que mostra se um remédio sai de graça pelo Programa Farmácia Popular do Brasil, o que levar para retirar e quais farmácias participam.

**Acesse:** https://farmedio.annysdesk.tech

Projeto criado para o **1º Hackathon Tech Girls**.

- **Tema:** Saúde Pública
- **Participante:** Anny Gabrielle Saldanha Inácio

## O problema

O Farmácia Popular entrega remédios de graça, mas as informações estão espalhadas em listas, PDFs e planilhas. O Farmedio reúne tudo em um aplicativo simples, pensado também para quem tem pouca familiaridade com o celular.

## Como funciona

1. **Consulta:** a pessoa lê o código de barras da caixa, escreve o nome ou a marca, ou escolhe pela doença.
2. **Resultado:** o app compara com a lista oficial e mostra se o item é gratuito e em qual dose.
3. **Documentos:** um checklist mostra o que levar, conforme quem vai buscar (a própria pessoa, o responsável por uma criança ou alguém por outro adulto).
4. **Farmácia:** lista das farmácias participantes por estado, cidade e bairro, com link para o Google Maps.
5. **Minha ida:** resumo para enviar pelo WhatsApp, salvar como imagem ou imprimir.

Absorvente e fralda geriátrica têm um questionário de sim ou não para saber se a pessoa tem direito.

## Tecnologias

- HTML, CSS e JavaScript puro, sem framework e sem servidor próprio
- PWA: pode ser instalado no celular e abre sem internet depois da primeira visita
- Leitura de código de barras pela câmera com html5-qrcode
- Leitura em voz alta com a Web Speech API
- Hospedagem no GitHub Pages

## Base de dados

Os dados de remédios, códigos de barras e farmácias vêm de listas públicas do Ministério da Saúde, convertidas para arquivos que o app consulta localmente. As marcas comerciais são uma ajuda para a busca e não fazem parte da lista oficial. Não há banco de dados nem API externa.

| Dados | Conteúdo | Data da lista |
|---|---|---|
| Remédios | 29 remédios, para 9 condições de saúde | 31/08/2026 |
| Códigos de barras | 2.062 códigos de remédios, fraldas e absorventes | 16/10/2026 |
| Farmácias | 27.441 farmácias em 4.994 cidades, nas 27 UFs | 30/11/2026 (Cuiabá: 17/12/2026) |

As regras de quem tem direito e os documentos exigidos seguem a [página do programa no gov.br](https://www.gov.br/saude/pt-br/composicao/sectics/farmacia-popular). Os nomes e as posições das cidades vêm de [kelvins/municipios-brasileiros](https://github.com/kelvins/municipios-brasileiros).

Os scripts em Python da pasta [`scripts/`](scripts) convertem os arquivos do Ministério: `gerar-codigos.py` lê os PDFs de códigos de barras e `gerar-farmacias.py` lê a planilha de farmácias. Eles só são usados para atualizar os dados. O app já traz a base pronta e não depende deles para funcionar.

## Leitor de código de barras

### De onde vêm os códigos

O Ministério da Saúde publica, na área "Código de Barras" da [página do programa](https://www.gov.br/saude/pt-br/composicao/sectics/farmacia-popular), três listas em PDF: medicamentos, fraldas geriátricas e absorventes. Cada linha traz o produto, a indicação e o código de barras de 13 números (EAN-13) impresso na embalagem.

O script [`scripts/gerar-codigos.py`](scripts/gerar-codigos.py) lê os três PDFs e gera a base que o app usa:

1. Extrai o texto dos PDFs e separa cada par de produto e código.
2. Associa o produto ao remédio e à dose da lista oficial. Por exemplo, todas as embalagens de losartana 50 mg, de qualquer fabricante, apontam para o mesmo resultado.
3. Elimina códigos repetidos e avisa se algum produto não foi reconhecido, para conferência manual.

| Tipo | Códigos na base |
|---|---|
| Remédios | 657 |
| Fraldas geriátricas | 1.175 |
| Absorventes | 230 |
| **Total** | **2.062** |

### Como a leitura funciona

1. A pessoa toca em "Abrir a câmera" e aponta para as listras da caixa. Também pode digitar os números.
2. A biblioteca html5-qrcode reconhece o código (EAN-13 ou UPC-A) na imagem. Isso acontece no próprio celular: nenhuma foto é enviada.
3. O app confere o número pelo dígito verificador, o que evita leituras erradas. Códigos que estão na lista oficial são aceitos mesmo quando o dígito publicado não confere, o que ocorre em 16 deles.
4. O número é procurado na base local, sem precisar de internet depois da primeira visita.
5. Se for encontrado, o app abre o resultado do remédio e da dose, ou a tela de fralda ou absorvente. Se não for, sugere procurar pelo nome, porque outra marca do mesmo remédio pode ser gratuita.

Um código fora da base significa que aquela embalagem não estava na lista de 16/10/2026, e não que o remédio deixou de ser gratuito.

## Acessibilidade

Botões grandes, três tamanhos de letra, leitura em voz alta, modos claro e escuro e respeito à opção "reduzir movimento" do aparelho.

## Privacidade

Não há cadastro nem login. O que a pessoa salva fica só no aparelho e pode ser apagado na aba "Minha ida". A localização é opcional, serve para encontrar a cidade e não é guardada.

## Limitações

- Os dados são atualizados manualmente, a partir das listas publicadas pelo Ministério.
- A lista de farmácias não traz horário nem telefone, e muitos endereços vêm sem número.
- O app não consulta estoque: é preciso confirmar com a farmácia.

## Rodar localmente

```bash
git clone https://github.com/annysaldanhadev/farmedio.git
cd farmedio
python3 -m http.server 8000
```

Abra http://localhost:8000.

## Sobre o desenvolvimento

O Farmedio não cria informações novas: ele organiza dados públicos para facilitar o uso. As listas de remédios, códigos de barras e farmácias estão disponíveis no próprio site do Ministério da Saúde.

Desenvolvido com apoio de inteligência artificial (Claude) na programação. A ideia, as decisões de produto, os ajustes, as configurações e os testes em homologação são da autora.

---

Projeto independente, sem vínculo com o governo. Dúvidas sobre o programa: ligue 136.
