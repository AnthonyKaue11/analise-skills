from pathlib import Path

import matplotlib.pyplot as plt
import matplotlib.ticker as mticker
import pandas as pd


BASE_DIR = Path(__file__).resolve().parent
INPUT_CSV = BASE_DIR / "papelaria_limpa.csv"
PALETTE_BLUE = "#4C72B0"
PALETTE_ORANGE = "#DD8452"


def moeda_br(valor: float) -> str:
    """Formata um valor em reais com separadores brasileiros."""
    return f"R$ {valor:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def moeda_eixo(valor: float, _posicao: int) -> str:
    """Formata os valores dos eixos em reais, sem centavos para facilitar a leitura."""
    inteiro = f"{valor:,.0f}".replace(",", ".")
    return f"R$ {inteiro}"


def criar_grafico_barras(
    totais: pd.Series,
    dimensao: str,
    caminho_saida: Path,
    periodo: str,
) -> None:
    # Ordenar em ordem crescente deixa a maior barra no topo.
    totais = totais.sort_values(ascending=True)
    lider = totais.idxmax()

    fig, ax = plt.subplots(figsize=(9, 5.5))
    cores = [PALETTE_ORANGE if item == lider else PALETTE_BLUE for item in totais.index]
    barras = ax.barh(totais.index, totais.values, color=cores, height=0.62, zorder=3)

    maior = float(totais.max())
    ax.set_xlim(left=0, right=maior * 1.24 if maior else 1)
    ax.xaxis.set_major_formatter(mticker.FuncFormatter(moeda_eixo))
    ax.set_xlabel("Valor total vendido (R$)", labelpad=10)
    ax.set_ylabel("")
    ax.set_title(
        f"Valor vendido por {dimensao} — {lider} tem o maior total",
        loc="left",
        fontsize=15,
        fontweight="bold",
        pad=28,
    )
    ax.text(
        0,
        1.015,
        f"Período: {periodo}  |  Fonte: papelaria_limpa.csv",
        transform=ax.transAxes,
        fontsize=10,
        color="#4B5563",
        va="bottom",
    )

    for barra, valor in zip(barras, totais.values):
        ax.text(
            valor + maior * 0.015,
            barra.get_y() + barra.get_height() / 2,
            moeda_br(float(valor)),
            va="center",
            ha="left",
            fontsize=10,
            color="#253247",
        )

    ax.set_axisbelow(True)
    ax.grid(axis="x", color="#D9E1EA", linewidth=0.8)
    ax.grid(axis="y", visible=False)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.spines["left"].set_visible(False)
    ax.tick_params(axis="y", length=0, labelsize=11)
    ax.tick_params(axis="x", labelsize=9, colors="#4B5563")

    fig.tight_layout(rect=(0, 0, 1, 0.91))
    fig.savefig(caminho_saida, dpi=180, bbox_inches="tight", facecolor="white")
    plt.close(fig)


def main() -> None:
    if not INPUT_CSV.exists():
        raise FileNotFoundError(f"Não encontrei o arquivo de entrada: {INPUT_CSV}")

    vendas = pd.read_csv(INPUT_CSV, encoding="utf-8")
    vendas["data"] = pd.to_datetime(vendas["data"], errors="raise")
    vendas["valor_venda"] = pd.to_numeric(vendas["valor_venda"], errors="raise")
    periodo = (
        f"{vendas['data'].min():%d/%m/%Y} a {vendas['data'].max():%d/%m/%Y}"
    )

    por_categoria = vendas.groupby("categoria")["valor_venda"].sum()
    por_cidade = vendas.groupby("cidade")["valor_venda"].sum()

    plt.style.use("seaborn-v0_8-whitegrid")
    plt.rcParams.update(
        {
            "font.family": "DejaVu Sans",
            "font.size": 10,
            "axes.labelsize": 11,
            "axes.titlesize": 15,
            "figure.facecolor": "white",
        }
    )

    criar_grafico_barras(
        por_categoria,
        "categoria",
        BASE_DIR / "categorias.png",
        periodo,
    )
    criar_grafico_barras(
        por_cidade,
        "cidade",
        BASE_DIR / "cidades.png",
        periodo,
    )

    print("Valor total vendido por categoria (R$):")
    print(por_categoria.sort_values(ascending=False).to_string())
    print("\nValor total vendido por cidade (R$):")
    print(por_cidade.sort_values(ascending=False).to_string())
    print("\nGráficos salvos: categorias.png e cidades.png")


if __name__ == "__main__":
    main()
