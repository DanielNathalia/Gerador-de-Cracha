from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

# Cores institucionais padrão (White-Label: Grupo Horizonte)
COR_PRIMARIA = (30, 58, 138, 255)      # #1E3A8A
COR_SECUNDARIA = (59, 130, 246, 255)   # #3B82F6
COR_TEXTO = (15, 23, 42, 255)          # #0F172A
COR_MUTED = (71, 85, 105, 255)         # #475569
COR_FUNDO = (255, 255, 255, 255)


def carregar_fonte(tamanho: int, negrito: bool = False) -> ImageFont.FreeTypeFont:
    candidatos = (
        ["arialbd.ttf", "DejaVuSans-Bold.ttf", "LiberationSans-Bold.ttf"]
        if negrito
        else ["arial.ttf", "DejaVuSans.ttf", "LiberationSans-Regular.ttf"]
    )
    for nome in candidatos:
        try:
            return ImageFont.truetype(nome, tamanho)
        except OSError:
            continue
    return ImageFont.load_default()


def desenhar_emblema(draw: ImageDraw.ImageDraw, x: int, y: int, tamanho: int) -> None:
    """Desenha um emblema geométrico minimalista representando um horizonte."""
    raio = tamanho // 2
    cx, cy = x + raio, y + raio

    # Base circular azul-marinho
    draw.ellipse((x, y, x + tamanho, y + tamanho), fill=COR_PRIMARIA)

    # Arco/sol estilizado superior
    sol_r = int(tamanho * 0.16)
    draw.ellipse(
        (cx - sol_r, cy - int(tamanho * 0.22) - sol_r, cx + sol_r, cy - int(tamanho * 0.22) + sol_r),
        fill=COR_SECUNDARIA,
    )

    # Duas faixas de horizonte
    faixa_h = max(3, int(tamanho * 0.08))
    w1 = int(tamanho * 0.56)
    w2 = int(tamanho * 0.38)
    draw.rounded_rectangle(
        (cx - w1 // 2, cy + int(tamanho * 0.04), cx + w1 // 2, cy + int(tamanho * 0.04) + faixa_h),
        radius=faixa_h // 2,
        fill=(255, 255, 255, 255),
    )
    draw.rounded_rectangle(
        (cx - w2 // 2, cy + int(tamanho * 0.18), cx + w2 // 2, cy + int(tamanho * 0.18) + faixa_h),
        radius=faixa_h // 2,
        fill=COR_SECUNDARIA,
    )


def gerar_logo_horizontal(destino: Path) -> None:
    """Gera web/logo.png com fundo transparente."""
    largura, altura = 520, 120
    img = Image.new("RGBA", (largura, altura), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    desenhar_emblema(draw, 12, 16, 88)

    fonte_titulo = carregar_fonte(34, negrito=True)
    fonte_sub = carregar_fonte(18, negrito=False)

    draw.text((118, 24), "GRUPO HORIZONTE", font=fonte_titulo, fill=COR_PRIMARIA)
    draw.text((120, 68), "SOLUÇÕES CORPORATIVAS", font=fonte_sub, fill=COR_MUTED)

    destino.parent.mkdir(parents=True, exist_ok=True)
    img.save(destino, format="PNG")
    print(f"[OK] Logo gerado em: {destino}")


def gerar_icone_app(destino: Path) -> None:
    """Gera app.ico multi-resolução para o executável Windows."""
    tamanho = 256
    img = Image.new("RGBA", (tamanho, tamanho), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    desenhar_emblema(draw, 8, 8, tamanho - 16)

    destino.parent.mkdir(parents=True, exist_ok=True)
    img.save(
        destino,
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)],
    )
    print(f"[OK] Ícone gerado em: {destino}")


def gerar_verso_cracha(destino: Path) -> None:
    """Gera web/modelo-verso-cracha.png em 300 DPI (100mm x 70mm -> 1181x827 px)."""
    largura, altura = 1181, 827
    img = Image.new("RGBA", (largura, altura), COR_FUNDO)
    draw = ImageDraw.Draw(img)

    # Barras superior e inferior iguais à identidade da frente
    draw.rectangle((0, 0, largura, 65), fill=COR_PRIMARIA)
    draw.rectangle((0, altura - 38, largura, altura), fill=COR_PRIMARIA)

    # Emblema e título institucional
    desenhar_emblema(draw, 70, 115, 96)
    fonte_empresa = carregar_fonte(36, negrito=True)
    fonte_sub = carregar_fonte(21, negrito=False)
    fonte_texto = carregar_fonte(24, negrito=False)
    fonte_rodape = carregar_fonte(20, negrito=True)

    draw.text((188, 124), "GRUPO HORIZONTE", font=fonte_empresa, fill=COR_PRIMARIA)
    draw.text((190, 170), "IDENTIFICAÇÃO FUNCIONAL", font=fonte_sub, fill=COR_MUTED)

    # Linha divisória
    draw.line((70, 240, largura - 70, 240), fill=(203, 213, 225, 255), width=3)

    # Regras de uso
    regras = [
        "• Este crachá é de uso pessoal, obrigatório e intransferível.",
        "• Mantenha-o visível durante toda a permanência na unidade.",
        "• Em caso de perda, dano ou extravio, comunique o RH.",
        "• Documento de propriedade da empresa — devolução obrigatória.",
    ]
    y_texto = 285
    for linha in regras:
        draw.text((70, y_texto), linha, font=fonte_texto, fill=COR_TEXTO)
        y_texto += 56

    # Quadro ilustrativo de QR Code / Validação interna no canto inferior direito
    qr_box = (largura - 260, 535, largura - 70, 725)
    draw.rounded_rectangle(qr_box, radius=14, outline=COR_PRIMARIA, width=4, fill=(248, 250, 252, 255))
    draw.text((largura - 232, 615), "USO INTERNO", font=carregar_fonte(18, negrito=True), fill=COR_PRIMARIA)

    # Contato institucional fictício
    draw.text((70, 650), "RH & Segurança do Trabalho", font=fonte_rodape, fill=COR_PRIMARIA)
    draw.text((70, 684), "rh@grupohorizonte.example.com  |  (00) 0000-0000", font=fonte_sub, fill=COR_MUTED)

    destino.parent.mkdir(parents=True, exist_ok=True)
    img.convert("RGB").save(destino, format="PNG", dpi=(300, 300))
    print(f"[OK] Modelo de verso gerado em: {destino}")


if __name__ == "__main__":
    raiz = Path(__file__).resolve().parent.parent
    gerar_logo_horizontal(raiz / "web" / "logo.png")
    gerar_icone_app(raiz / "app.ico")
    gerar_verso_cracha(raiz / "web" / "modelo-verso-cracha.png")