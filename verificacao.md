# Verificação da análise de vendas da papelaria

## Escopo e método

Foram lidos `vendas_papelaria.csv`, `papelaria_limpa.csv`, `resumo.md` e `graficos.py`. Os recálculos foram feitos com `.venv/Scripts/python.exe`, usando `Decimal` diretamente de `quantidade × preco_unitario`, sem depender de `valor_venda` para obter o total. Nenhuma fonte externa ou banco de dados foi usado.

A skill `validate-data` não está presente nas skills locais disponíveis (`.agents/skills` e `.codex/skills/.system`); por isso, registrei abaixo as verificações diretamente realizadas.

## Contagens e recálculo independente

| Base e interpretação | Linhas | Vendas por `id_venda` distinto | Unidades (`quantidade`) | Valor recalculado |
|---|---:|---:|---:|---:|
| CSV original, somando todas as linhas como estão | 182 | 180 | 550 | R$ 20.066,00 |
| CSV original após retirar somente as 2 linhas integralmente duplicadas | 180 | 180 | 548 | R$ 20.059,00 |
| Cópia limpa, recalculada a partir de quantidade e preço | 180 | 180 | 548 | R$ 20.059,00 |

As duas linhas excedentes são vendas repetidas `V0010` e `V0020`. Cada uma vale R$ 3,50 e tem quantidade 1; juntas explicam a diferença de R$ 7,00 e 2 unidades entre a soma bruta do original e a cópia deduplicada. Portanto, 182 é a quantidade de linhas físicas no CSV original; a quantidade de vendas distintas é 180.

Na cópia limpa, os 180 valores de `valor_venda` coincidem com o recálculo de `quantidade × preco_unitario`. Os IDs são únicos e não há pagamentos vazios ou cidades com espaços nas bordas.

## Conferência dos totais agrupados

| Categoria | Valor total vendido |
|---|---:|
| Acessórios | R$ 10.517,00 |
| Livros | R$ 7.438,00 |
| Papelaria | R$ 2.104,00 |
| **Soma das categorias** | **R$ 20.059,00** |
| Total geral recalculado | R$ 20.059,00 |
| Diferença | R$ 0,00 |

O agrupamento por cidade também fecha: Campinas R$ 8.578,00; Santos R$ 6.937,50; Sorocaba R$ 4.543,50. A soma é R$ 20.059,00.

## Revisão de `resumo.md`

Os números principais conferem: 182 linhas e 8 colunas no original; 2 duplicatas exatas nos IDs acima; 6 valores de cidade com espaços nas bordas; 3 categorias registradas como `acessórios` em minúsculas; 4 pagamentos vazios; período de 01/01/2026 a 31/03/2026, sem dias ausentes; total da cópia limpa de R$ 20.059,00.

As estatísticas numéricas registradas também conferem, arredondadas a duas casas: quantidade de 1 a 5, média 3,02 e desvio padrão 1,43; preço unitário de R$ 3,50 a R$ 95,00, média R$ 35,86 e desvio padrão R$ 28,75. As distribuições limpas são 65 vendas de Acessórios, 54 de Livros e 61 de Papelaria.

A soma direta das linhas originais, R$ 20.066,00, é maior porque conta as duas duplicatas. Isso não contradiz o total de R$ 20.059,00 indicado para a cópia limpa; explicitar essa distinção evita interpretar a soma bruta como total de vendas únicas.

## Revisão de `graficos.py`

- A entrada é `papelaria_limpa.csv`, localizada junto ao script.
- O código agrupa `valor_venda` por `categoria` e por `cidade`, usando soma; os resultados conferem com os totais recalculados acima.
- O eixo horizontal começa em zero e os rótulos exibem reais no formato brasileiro.
- Os títulos e rótulos descrevem valor vendido; não o apresentam como lucro.

## Conclusão

O total vendido pelas 180 vendas distintas é **R$ 20.059,00**, com **548 unidades** somadas em `quantidade`. A soma por categoria coincide exatamente com o total geral. Não encontrei erro aritmético nem referência à base errada no código dos gráficos; o ponto que precisava de esclarecimento era a soma do CSV original antes de remover as duplicatas. Os valores vendidos não representam lucro.
