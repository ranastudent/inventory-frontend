"""Generates the PWA / Android icons into public/icons (run: python3 scripts/make-icons.py)."""
from PIL import Image, ImageDraw

GREEN = (5, 150, 105, 255)
DARK = (4, 120, 87, 255)
WHITE = (255, 255, 255, 255)
OUT = "public/icons"


def draw_box(d: ImageDraw.ImageDraw, cx: float, cy: float, s: float):
    """A simple stock box with a check mark, centred at (cx, cy), size s."""
    w = s
    top = cy - s * 0.42
    # lid (parallelogram-like top)
    d.polygon([(cx - w / 2, top + s * 0.18), (cx, top), (cx + w / 2, top + s * 0.18), (cx, top + s * 0.36)], fill=WHITE)
    # left face
    d.polygon([(cx - w / 2, top + s * 0.22), (cx - s * 0.02, top + s * 0.40), (cx - s * 0.02, top + s * 0.86), (cx - w / 2, top + s * 0.68)], fill=(236, 253, 245, 255))
    # right face
    d.polygon([(cx + s * 0.02, top + s * 0.40), (cx + w / 2, top + s * 0.22), (cx + w / 2, top + s * 0.68), (cx + s * 0.02, top + s * 0.86)], fill=(209, 250, 229, 255))
    # check on right face
    lw = max(2, int(s * 0.07))
    d.line([(cx + s * 0.13, top + s * 0.58), (cx + s * 0.22, top + s * 0.67), (cx + s * 0.38, top + s * 0.45)], fill=DARK, width=lw, joint="curve")


def icon(size: int, maskable: bool) -> Image.Image:
    scale = 4
    S = size * scale
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if maskable:
        d.rectangle([0, 0, S, S], fill=GREEN)
        box = S * 0.46  # stays inside the 80% safe zone
    else:
        r = S * 0.22
        d.rounded_rectangle([0, 0, S - 1, S - 1], radius=r, fill=GREEN)
        box = S * 0.62
    draw_box(d, S / 2, S / 2 + box * 0.05, box)
    return img.resize((size, size), Image.LANCZOS)


for size in (192, 512):
    icon(size, False).save(f"{OUT}/icon-{size}.png")
    icon(size, True).save(f"{OUT}/icon-maskable-{size}.png")
icon(180, True).convert("RGB").save(f"{OUT}/apple-touch-icon.png")
icon(96, False).save(f"{OUT}/icon-96.png")
print("ok")
