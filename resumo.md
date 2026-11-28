# Perfil e tratamento: vendas_papelaria.csv

## Visão geral

- Arquivo analisado: `vendas_papelaria.csv` (CSV local; nenhuma integração com banco de dados).
- Granularidade informada: uma linha por venda; `id_venda` identifica a venda.
- Antes do tratamento: **182 linhas × 8 colunas**.
- Após remover duplicatas exatas: **180 linhas**; `180 id_venda` distintos e únicos.
- Período coberto: **2026-01-01 a 2026-03-31** (90 datas distintas; 0 dias ausentes no intervalo).
- O arquivo original foi preservado. A cópia tratada é `papelaria_limpa.csv` e contém a coluna adicional `valor_venda`.

## Perfil das colunas originais

Vazios contam campos sem conteúdo (incluindo strings vazias); distintos contam valores literais antes do tratamento.

| Coluna | Tipo | Vazios | Valores distintos |
|---|---|---:|---:|
| `id_venda` | Identificador/texto | 0 | 180 |
| `data` | Data (ISO) | 0 | 90 |
| `cidade` | Categoria | 0 | 6 |
| `categoria` | Categoria | 0 | 4 |
| `produto` | Categoria | 0 | 6 |
| `quantidade` | Métrica inteira | 0 | 5 |
| `preco_unitario` | Métrica decimal | 0 | 6 |
| `forma_pagamento` | Categoria | 4 | 4 |

### Métricas numéricas antes do tratamento

| Coluna | Mín. | P25 | Mediana | P75 | Máx. | Média | Desvio padrão | Zero | Negativos |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `quantidade` | 1,00 | 2,00 | 3,00 | 4,00 | 5,00 | 3,02 | 1,43 | 0 | 0 |
| `preco_unitario` | 3,50 | 18,00 | 22,00 | 51,75 | 95,00 | 35,86 | 28,75 | 0 | 0 |

## Problemas encontrados

- **Duplicatas exatas:** 2 linhas excedentes em 2 grupos, repetindo as vendas `V0010, V0020`. Não houve IDs repetidos com conteúdo diferente.
- **Espaços nas cidades:** 6 valores tinham espaços no início ou fim.
- **Categoria inconsistente:** 3 ocorrências usavam `acessórios` em minúsculas em vez de `Acessórios`.
- **Pagamento vazio:** 4 campos vazios em `forma_pagamento`.
- **Demais verificações:** não havia campos vazios nas outras colunas; `data` estava em formato ISO válido; quantidade e preço unitário não tinham valores zero ou negativos.

## Tratamento aplicado à cópia

1. Removidas somente linhas integralmente idênticas em todas as colunas originais, mantendo a primeira ocorrência.
2. Removidos espaços no início e no fim de `cidade` (6 valores alterados).
3. Categorias padronizadas para `Livros`, `Papelaria` e `Acessórios` sem alterar o sentido (3 valores alterados).
4. Pagamentos vazios preenchidos com `Não informado` (4 valores preenchidos).
5. Criada `valor_venda` como `quantidade × preco_unitario`, calculada com precisão decimal. O total na cópia é **20059,00**.

Distribuição após o tratamento: categorias — Acessórios: 65, Livros: 54, Papelaria: 61; formas de pagamento — Cartão: 52, Dinheiro: 56, Não informado: 4, Pix: 68.

## Próximas análises possíveis

- Comparar o valor total e a quantidade vendida por categoria, produto e cidade.
- Acompanhar vendas e valor por dia ou mês no período disponível.
- Comparar formas de pagamento por cidade ou categoria.
