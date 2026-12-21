"""Transforma a planilha nacional do Farmácia Popular nos arquivos que o app usa.

Uso:
    pip install openpyxl
    python scripts/gerar-farmacias.py planilha.xlsx

Opcional, para uma cidade com arquivo mais novo baixado do painel:
    --painel MT Cuiabá 17/12/2026 arquivo.xlsx

Gera, na pasta farmacias/:
    cidades.json   estados, cidades, posição da cidade e número de farmácias
    <UF>.json      farmácias de cada estado, por cidade
    posicoes.json  criado vazio se ainda não existir (é mantido entre execuções)
"""
import argparse
import collections
import csv
import json
import pathlib
import re
import unicodedata

import openpyxl

PASTA_SCRIPTS = pathlib.Path(__file__).parent
PASTA_DADOS = PASTA_SCRIPTS / 'dados'
PASTA_SAIDA = PASTA_SCRIPTS.parent / 'farmacias'

# Palavras que aparecem sem acento na planilha e devem ganhar acento.
PALAVRAS_COM_ACENTO = (
    'Saúde José Baú Historiador Mendonça Aclimação Brasília Barão Melgaço Américas Industriário Chácara '
    'Esperança Corrêa Agrícola Luís Rosário Farmácia Farmácias São João Antônio Conceição Estação Praça '
    'Avenida Comércio Cosméticos Médico Vitória Glória Três Irmãos Getúlio Goiás Pará Paraná Ceará Maranhão '
    'Amazônia Getúlio Júlio Sérgio Mário Lúcia Eugênio Cônego Coronel Capitão Constituição Independência '
    'República Fátima Sebastião Nações Itália Japão Araújo Magalhães Guimarães Simões Universitário Operário '
    'Sítio Água Águas Colégio Índio Fábio André Inácio Estância Econômica Popular'
).split()

PALAVRAS_MINUSCULAS = {'DE', 'DA', 'DO', 'DAS', 'DOS', 'E'}
SIGLAS = re.compile(r'^(II|III|IV|VI|VII|VIII|IX|XI|XII|XV|BR|CPA|QDA?|LT|BNH|COHAB|[A-Z]\.?|WS)$')
SUFIXOS_DE_EMPRESA = re.compile(
    r'(?i)[\s,.&-]*(\bLTDA\b\.?|\bEIRELI\b|\bEPP\b|\bME\b|\bMEI\b|\bS\s*[/.]\s*A\b\.?|&\s*CIA\b|\bE\s+CIA\b)[\s.-]*$'
)
ABREVIACOES_DE_BAIRRO = (
    ('JD', 'JARDIM'), ('JARD', 'JARDIM'), ('PQ', 'PARQUE'), ('PRQ', 'PARQUE'), ('VL', 'VILA'),
    ('RES', 'RESIDENCIAL'), ('CONJ', 'CONJUNTO'), ('CJ', 'CONJUNTO'), ('CHAC', 'CHACARA'),
)


# ---------- Texto ----------

def sem_acento(texto):
    return unicodedata.normalize('NFD', texto).encode('ascii', 'ignore').decode()


def chave(texto):
    """'São José-SP' → 'SAOJOSESP'. Usada para comparar nomes."""
    return re.sub(r'[^A-Z0-9]', '', sem_acento(texto).upper())


def celula(valor):
    return str(valor or '').strip()


# ---------- Leitura dos dados de apoio ----------

def ler_csv(nome):
    with open(PASTA_DADOS / nome, encoding='utf-8-sig') as arquivo:
        return list(csv.DictReader(arquivo))


def ler_json(nome):
    with open(PASTA_DADOS / nome, encoding='utf-8') as arquivo:
        return json.load(arquivo)


ESTADOS = {e['codigo_uf']: e for e in ler_csv('estados.csv')}
MUNICIPIOS = {e['uf']: {} for e in ESTADOS.values()}
_grafias = collections.defaultdict(collections.Counter)
for municipio in ler_csv('municipios.csv'):
    MUNICIPIOS[ESTADOS[municipio['codigo_uf']]['uf']][chave(municipio['nome'])] = municipio
    for palavra in re.findall(r'\w+', municipio['nome']):
        _grafias[sem_acento(palavra).upper()][palavra.capitalize()] += 1

# Grafia com acento das palavras dos nomes das cidades, quando só existe uma.
ACENTOS = {k: v.most_common(1)[0][0] for k, v in _grafias.items() if len(v) == 1}
ACENTOS.update({sem_acento(p).upper(): p for p in PALAVRAS_COM_ACENTO})

NOMES_DIFERENTES = ler_json('nomes-diferentes.json')


# ---------- Formatação ----------

def em_titulo(texto):
    """'RUA DE SAO JOAO II' → 'Rua de São João II'."""
    texto = ' '.join(str(texto or '').split())

    def formatar(achado):
        palavra = achado.group()
        k = sem_acento(palavra).upper()
        if k in PALAVRAS_MINUSCULAS and achado.start():
            return palavra.lower()
        return palavra.upper() if SIGLAS.match(k) else ACENTOS.get(k, palavra.capitalize())

    return re.sub(r"[^\W\d_]+", formatar, texto)


def nome_da_farmacia(razao_social):
    """Tira números, LTDA, ME etc. e padroniza as grandes redes."""
    texto = re.sub(r'\d{8,}', '', str(razao_social))
    anterior = None
    while texto != anterior:
        anterior = texto
        texto = SUFIXOS_DE_EMPRESA.sub('', texto).strip(' -.,')

    k = chave(texto)
    if k == 'RAIADROGASIL':
        return 'Droga Raia ou Drogasil'
    if 'EMPREENDIMENTOSPAGUEMENOS' in k:
        return 'Farmácias Pague Menos'
    return em_titulo(texto)


def nome_do_bairro(bairro):
    bairro = re.sub(r'\s*-\s*', ' ', celula(bairro))
    for abreviado, completo in ABREVIACOES_DE_BAIRRO:
        bairro = re.sub(rf'^{abreviado}\b\.?\s*', completo + ' ', bairro)
    return em_titulo(bairro) or 'Sem bairro informado'


# ---------- Montagem ----------

class Farmacias:
    def __init__(self):
        self.por_estado = collections.defaultdict(dict)
        self.cidades_nao_reconhecidas = collections.Counter()
        self.cnpjs_vistos = set()
        self.repetidos = 0

    def adicionar(self, uf, municipio, cnpj, razao_social, endereco, bairro):
        cidade = self.por_estado[uf].setdefault(municipio['nome'], {'f': []})
        cidade['f'].append([cnpj, nome_da_farmacia(razao_social), em_titulo(endereco), nome_do_bairro(bairro)])

    def ler_planilha_nacional(self, linhas):
        for linha in linhas:
            if not re.fullmatch(r'\d{11,14}', celula(linha[0])):
                continue
            cnpj, razao_social, endereco, bairro, nome_cidade, uf = map(celula, linha[:6])
            cnpj = cnpj.zfill(14)
            if cnpj in self.cnpjs_vistos:
                self.repetidos += 1
                continue
            self.cnpjs_vistos.add(cnpj)

            municipio = (MUNICIPIOS[uf].get(chave(nome_cidade))
                         or MUNICIPIOS[uf].get(chave(NOMES_DIFERENTES.get(f'{uf} {nome_cidade}', ''))))
            if not municipio:
                self.cidades_nao_reconhecidas[uf, nome_cidade] += 1
                continue
            self.adicionar(uf, municipio, cnpj, razao_social, endereco, bairro)

    def ler_painel(self, uf, nome_cidade, data, arquivo):
        """Troca as farmácias da cidade pelas do arquivo do painel, que é mais novo."""
        municipio = MUNICIPIOS[uf][chave(nome_cidade)]
        self.por_estado[uf][municipio['nome']] = {'d': data, 'f': []}
        for linha in openpyxl.load_workbook(arquivo).active.iter_rows(min_row=2, values_only=True):
            self.adicionar(uf, municipio, celula(linha[0]).zfill(14), *linha[1:4])

    def total(self):
        return sum(len(cidade['f']) for estado in self.por_estado.values() for cidade in estado.values())

    def total_de_cidades(self):
        return sum(len(estado) for estado in self.por_estado.values())


def data_da_planilha(linhas):
    return next(re.search(r'\d\d/\d\d/\d{4}', celula(l[0])).group() for l in linhas if 'Extra' in celula(l[0]))


def gravar(nome, conteudo):
    (PASTA_SAIDA / nome).write_text(json.dumps(conteudo, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')


def gravar_arquivos(farmacias, data):
    PASTA_SAIDA.mkdir(exist_ok=True)
    indice = {'data': data, 'ufs': {}}

    for estado in sorted(ESTADOS.values(), key=lambda e: sem_acento(e['nome'])):
        uf = estado['uf']
        do_estado = farmacias.por_estado[uf]
        gravar(uf + '.json', do_estado)
        cidades = [
            [m['nome'], round(float(m['latitude']), 3), round(float(m['longitude']), 3),
             len(do_estado.get(m['nome'], {'f': []})['f'])]
            for m in sorted(MUNICIPIOS[uf].values(), key=lambda m: sem_acento(m['nome']))
        ]
        indice['ufs'][uf] = [estado['nome'], cidades]

    gravar('cidades.json', indice)
    if not (PASTA_SAIDA / 'posicoes.json').exists():
        gravar('posicoes.json', {})


def ler_argumentos():
    parser = argparse.ArgumentParser()
    parser.add_argument('planilha')
    parser.add_argument('--painel', nargs=4, action='append', default=[], metavar=('UF', 'CIDADE', 'DATA', 'ARQUIVO'))
    return parser.parse_args()


def main():
    argumentos = ler_argumentos()
    linhas = list(openpyxl.load_workbook(argumentos.planilha, read_only=True).active.iter_rows(values_only=True))

    farmacias = Farmacias()
    farmacias.ler_planilha_nacional(linhas)
    for painel in argumentos.painel:
        farmacias.ler_painel(*painel)

    gravar_arquivos(farmacias, data_da_planilha(linhas))

    print(f'Farmácias: {farmacias.total()}. CNPJs repetidos ignorados: {farmacias.repetidos}. '
          f'Cidades com farmácia: {farmacias.total_de_cidades()}.')
    if farmacias.cidades_nao_reconhecidas:
        print('Cidades não reconhecidas (inclua em scripts/dados/nomes-diferentes.json):',
              dict(farmacias.cidades_nao_reconhecidas))


if __name__ == '__main__':
    main()
