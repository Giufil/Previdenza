"""Scontorno della foto "Warren Buffett KU Visit" (solo PIL + numpy).
1) maschera poligonale del soggetto (coordinate sull'originale 1395x1700)
2) rifinitura dei bordi con matting cromatico in una fascia di incertezza:
   alpha = d(px, sfondo_locale) / (d(px, sfondo_locale) + d(px, soggetto_locale))
3) decontaminazione del colore sui bordi (rimuove l'alone bianco/beige)
Output: assets/photo/buffett_ku_cutout.png (RGBA)
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import os

root = os.path.join(os.path.dirname(__file__), '..')
src = os.path.join(root, 'assets/photo/buffett_ku_visit_2005_hirschey_ccbysa20.jpg')
im = Image.open(src).convert('RGB')
W, H = im.size
rgb = np.asarray(im).astype(np.float32) / 255

poly = [(600, 192), (700, 198), (760, 245), (805, 290), (842, 330), (872, 380), (893, 428),
        (958, 448), (962, 500), (948, 542), (922, 556), (900, 562), (918, 602), (932, 626), (912, 650),
        (902, 680), (908, 720), (903, 762), (906, 800), (888, 830), (868, 846),
        (892, 852), (950, 852), (1010, 862), (1100, 882), (1200, 922), (1300, 992), (1395, 1100), (1395, 1700),
        (0, 1700), (0, 992), (100, 962), (250, 922), (350, 890), (430, 862), (468, 842),
        (452, 800), (420, 762), (382, 700), (360, 640), (320, 582), (292, 522), (298, 460),
        (320, 408), (360, 350), (400, 298), (450, 250), (520, 210)]

m = Image.new('L', (W, H), 0)
ImageDraw.Draw(m).polygon(poly, fill=255)
fg_sure = np.asarray(m.filter(ImageFilter.MinFilter(41))) > 128      # interno certo
bg_sure = np.asarray(m.filter(ImageFilter.MaxFilter(41))) < 128      # esterno certo
poly_soft = np.asarray(m.filter(ImageFilter.GaussianBlur(4))).astype(np.float32) / 255


def blur_masked(img, mask, r):
    """media locale dei soli pixel 'mask' (normalized convolution)."""
    k = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(r))
    km = np.asarray(k).astype(np.float32) / 255
    out = np.zeros_like(img)
    for c in range(3):
        ch = Image.fromarray((img[..., c] * mask * 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(r))
        out[..., c] = np.asarray(ch).astype(np.float32) / 255 / np.maximum(km, 1e-3)
    return out, km


bg_col, _ = blur_masked(rgb, bg_sure.astype(np.float32), 45)
fg_col, _ = blur_masked(rgb, fg_sure.astype(np.float32), 45)

d_bg = np.linalg.norm(rgb - bg_col, axis=2)
d_fg = np.linalg.norm(rgb - fg_col, axis=2)
a_color = np.clip(d_bg / (d_bg + d_fg + 1e-4), 0, 1)
a_color = np.clip((a_color - 0.30) / 0.45, 0, 1)          # zona tenda (destra)

# zona finestra (sinistra): lo sfondo e' bianco puro, i capelli sono crema
minc = rgb.min(axis=2)
a_white = np.clip((0.965 - minc) / 0.10, 0, 1)

yy, xx = np.mgrid[0:H, 0:W]
left = (xx < 560) & (yy < 980)
a_reg = np.where(left, a_white, a_color)
# profilo del viso (pelle vs tenda beige: colori troppo simili) -> solo contorno tracciato, leggermente eroso
face = (xx > 850) & (xx < 1010) & (yy > 300) & (yy < 835)
poly_in = np.asarray(m.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32) / 255
fw = np.asarray(Image.fromarray((face * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14))).astype(np.float32) / 255
a_reg = fw * poly_in + (1 - fw) * a_reg

# limite: il soggetto non puo' estendersi oltre ~8 px dal poligono
grow = np.asarray(m.filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32) / 255
alpha = np.minimum(a_reg, grow)
alpha = np.where(fg_sure, 1.0, np.where(bg_sure, 0.0, alpha))
alpha = np.asarray(Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0))).astype(np.float32) / 255
alpha = np.where(fg_sure, 1.0, alpha)
band = ~fg_sure & ~bg_sure
# guancia/profilo sotto gli occhiali: pelle (rosa, rosso >> verde) contro tenda (oliva, rosso ~ verde)
r_, g_ = rgb[..., 0], rgb[..., 1]
a_skin = np.clip(((r_ - g_) - 0.09) / 0.05, 0, 1)
near = np.asarray(m.filter(ImageFilter.MaxFilter(41)).filter(ImageFilter.GaussianBlur(4))).astype(np.float32) / 255
a_skin = a_skin * near
a_skin = np.asarray(Image.fromarray((a_skin * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255
cheek = (xx > 893) & (xx < 995) & (yy > 560) & (yy < 838)
cw = np.asarray(Image.fromarray((cheek * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6))).astype(np.float32) / 255
alpha = cw * a_skin + (1 - cw) * alpha

# giacca sotto il mento: il matting cromatico vi apriva un buco -> pieno sotto la linea della spalla
suit = (xx > 835) & (xx < 1010) & (yy < 920) & (yy > 846 + (xx - 850) * 0.10)
sw = np.asarray(Image.fromarray((suit * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32) / 255
alpha = np.maximum(alpha, sw)

# decontaminazione solo sul lato tenda (sul lato finestra il bianco residuo fa da controluce)
a3 = alpha[..., None]
w = (np.clip((0.85 - alpha) / 0.5, 0, 1) * (band & ~left))[..., None]
out_rgb = rgb * (1 - w) + fg_col * w

out = np.dstack([out_rgb, alpha])
Image.fromarray((out * 255).astype(np.uint8), 'RGBA').save(os.path.join(root, 'assets/photo/buffett_ku_cutout.png'))
# anteprima su fondo scuro
prev = out_rgb * a3 + np.array([0.06, 0.06, 0.07]) * (1 - a3)
Image.fromarray((prev * 255).astype(np.uint8)).resize((698, 850)).save('/tmp/claude-0/-home-user-Previdenza/8974b3f7-6774-5e2c-814d-46ae226dd73c/scratchpad/cutout_prev.jpg', quality=90)
print('ok')
