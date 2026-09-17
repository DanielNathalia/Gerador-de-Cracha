from pathlib import Path
from PIL import Image, ImageOps

root = Path(__file__).resolve().parent
source = Image.open(root / "logo.ico").convert("RGBA")

# Preserve the complete original artwork in a square canvas for Linux desktop icons.
canvas = Image.new("RGBA", (max(source.width, source.height),) * 2, (255, 255, 255, 0))
left = (canvas.width - source.width) // 2
top = (canvas.height - source.height) // 2
canvas.alpha_composite(source, (left, top))
canvas.thumbnail((256, 256), Image.Resampling.LANCZOS)
canvas.save(root / "logo.png", "PNG", optimize=True)

# Windows Explorer and shortcuts expect a real ICO container with multiple sizes.
icon_sizes = [(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)]
icon = ImageOps.contain(canvas, (256, 256), Image.Resampling.LANCZOS)
icon.save(root / "logo_windows.ico", "ICO", sizes=icon_sizes)
