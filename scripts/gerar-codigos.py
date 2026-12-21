"""Transforma os PDFs de códigos de barras do Ministério da Saúde no arquivo js/dados/codigos-gerados.js.

Uso:
    pip install pypdf
    python scripts/gerar-codigos.py medicamentos.pdf fraldas.pdf absorventes.pdf

A ordem dos arquivos não importa. Passe sempre os três.
O script avisa se algum produto não foi reconhecido. Confira antes de publicar.
"""
import collections
import json
import pathlib
import re
import sys
import unicodedata

from pypdf import PdfReader

RAIZ = pathlib.Path(__file__).parent.parent
ARQUIVO_REMEDIOS = RAIZ / 'js' / 'dados' / 'remedios.js'
ARQUIVO_SAIDA = RAIZ / 'js' / 'dados' / 'codigos-gerados.js'

# Linha de remédio em remedios.js: ['id', 'Nome', 'doenca', ['dose', ...], ...
LINHA_REMEDIO = re.compile(r"^\s*\['([a-z-]+)',\s*'([^']+)',\s*'(\w+)',\s*\[([^\]]+)\]", re.M)

# Indicação que vem no fim do nome do produto, no PDF.
INDICACAO_NO_FIM = re.compile(
    r'\s+(?:ANTICONCEPÇÃO|ASMA|DIABETES(?: MELLITUS.*)?|DISLIPIDEMIA|DOENÇA DE PARKINSON|GLAUCOMA'
    r'|HIPERTENSÃO|OSTEOPOROSE|RINITE|INCONTINÊNCIA|DIGNIDADE MENSTRUAL)\s*$'
)
# Cabeçalhos e rodapés das páginas do PDF.
RUIDO_DA_PAGINA = re.compile(
    r'C:\\Users.*|Página \d+ de \d+|PRODUTO\s+INDICAÇÃO\s+CÓDIGO DE\s+BARRAS'
    r'|Lista de (Medicamentos|Fraldas.*|Absorventes?.*)'
)
TITULO_ANTES_DO_NOME = re.compile(
    r'.*(Lista de (Medicamentos|Fraldas Geriátricas|Absorventes? Higiênicos)|Atualizada em) '
)
EMBALAGEM = re.compile(r' - (3 )?CARTELAS? COM.*| - 200 DOSES')
PRODUTO_E_CODIGO = re.compile(r'([^\d\s][\s\S]*?)\s(\d{13})(?!\d)')
CODIGO = re.compile(r'(?<!\d)\d{13}(?!\d)')
DATA = re.compile(r'\d\d/\d\d/20\d\d')


def chave(texto):
    """Só letras e números, sem acento, em maiúsculas: 'Sinvastatina 20 mg' → 'SINVASTATINA20MG'."""
    sem_acento = unicodedata.normalize('NFD', texto.upper()).encode('ascii', 'ignore').decode()
    return re.sub(r'[^A-Z0-9]', '', sem_acento)


def mapa_de_produtos():
    """Nome + dose como estão no PDF → chave usada no app ("id:dose", "fralda" ou "absorvente")."""
    mapa = {}
    for id_, nome, _, doses in LINHA_REMEDIO.findall(ARQUIVO_REMEDIOS.read_text(encoding='utf-8')):
        nome = re.sub(r' \(injeção\)| para o nariz', '', nome)
        for n, dose in enumerate(re.findall(r"'([^']+)'", doses)):
            if ' + ' in nome and ' + ' in dose:
                # "A + B" com "1 mg + 2 mg" vira "A 1 mg B 2 mg"
                texto = ''.join(a + b for a, b in zip(nome.split(' + '), dose.split(' + ')))
            elif id_ == 'beclometasona-nasal':
                texto = nome + '0,05 mg'
            else:
                texto = nome + dose.replace(' por dose', '')
            mapa[chave(texto.replace(' de ação prolongada', ' AÇÃO PROLONGADA'))] = f'{id_}:{n}'
    mapa[chave('FRALDA GERIÁTRICA')] = 'fralda'
    mapa[chave('ABSORVENTE HIGIÊNICO')] = 'absorvente'
    return mapa


def texto_do_pdf(arquivo):
    return '\n'.join(pagina.extract_text() for pagina in PdfReader(arquivo).pages)


def nome_do_produto(bruto):
    nome = TITULO_ANTES_DO_NOME.sub('', ' '.join(bruto.split()))
    return INDICACAO_NO_FIM.sub('', nome)


def digito_verificador_errado(codigo):
    return sum(int(d) * (3 if i % 2 else 1) for i, d in enumerate(codigo)) % 10 != 0


def data_mais_recente(datas):
    return max(datas, key=lambda d: d[6:] + d[3:5] + d[:2])


def ler_pdfs(arquivos, mapa):
    codigos_por_item = collections.defaultdict(list)
    dono_do_codigo = {}
    nao_reconhecidos = collections.Counter()
    datas = set()
    no_pdf = lidos = 0

    for arquivo in arquivos:
        texto = texto_do_pdf(arquivo)
        datas |= set(DATA.findall(texto))
        no_pdf += len(CODIGO.findall(texto))
        texto = RUIDO_DA_PAGINA.sub('', texto)

        for bruto, codigo in PRODUTO_E_CODIGO.findall(texto):
            lidos += 1
            nome = nome_do_produto(bruto)
            item = mapa.get(chave(EMBALAGEM.sub('', nome)))
            if not item:
                nao_reconhecidos[nome] += 1
                continue
            if codigo in dono_do_codigo:
                if dono_do_codigo[codigo] != item:
                    print('ATENÇÃO, código em dois produtos:', codigo, dono_do_codigo[codigo], item)
                continue
            dono_do_codigo[codigo] = item
            codigos_por_item[item].append(codigo)

    print(f'Códigos no PDF: {no_pdf}. Lidos: {lidos}. Diferentes: {len(dono_do_codigo)}. Data: {", ".join(sorted(datas))}')
    if nao_reconhecidos or no_pdf != lidos:
        print('CONFIRA antes de publicar. Produtos não reconhecidos:', dict(nao_reconhecidos))
    sem_codigo = sorted(set(mapa.values()) - set(codigos_por_item))
    if sem_codigo:
        print('Itens sem nenhum código:', sem_codigo)
    print('Códigos com dígito verificador errado no próprio PDF:', [c for c in dono_do_codigo if digito_verificador_errado(c)])

    return codigos_por_item, data_mais_recente(datas)


def gravar(codigos_por_item, data):
    linhas = ',\n'.join(f'  {json.dumps(item)}: {json.dumps(" ".join(codigos))}' for item, codigos in codigos_por_item.items())
    ARQUIVO_SAIDA.write_text(
        '// Gerado por scripts/gerar-codigos.py a partir das listas do Ministério da Saúde. Não edite à mão.\n'
        '// Chave: "id do remédio:posição da dose", "fralda" ou "absorvente". Valor: códigos separados por espaço.\n\n'
        f'export const DATA_DOS_CODIGOS = {json.dumps(data)};\n\n'
        f'export const CODIGOS_POR_ITEM = {{\n{linhas},\n}};\n',
        encoding='utf-8',
    )
    print('Gravado:', ARQUIVO_SAIDA.relative_to(RAIZ))


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    codigos_por_item, data = ler_pdfs(sys.argv[1:], mapa_de_produtos())
    gravar(codigos_por_item, data)


if __name__ == '__main__':
    main()
