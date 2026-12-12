# -*- coding: cp1252 -*-
import sys, numpy as np
from PIL import Image
src, out_l, out_d = sys.argv[1:4]
a = np.asarray(Image.open(src).convert('RGB')).astype(float)
B = np.array([244,237,225], float)
# couleur -> transparence par rapport au fond papier (algorithme Â« color to alpha Â»)
d = np.where(a < B, (B - a) / B, (a - B) / (255 - B + 1e-6))
al = np.clip(d.max(axis=2), 0, 1)
al = np.clip((al - 0.14) / 0.86, 0, 1)
safe = np.where(al > 0, al, 1)[..., None]
rgb = np.clip((a - B * (1 - al[..., None])) / safe, 0, 255)
# rogner les marges transparentes
ys, xs = np.where(al > 0.05)
y0, y1, x0, x1 = max(ys.min()-4,0), ys.max()+5, max(xs.min()-4,0), xs.max()+5
rgb, al = rgb[y0:y1, x0:x1], al[y0:y1, x0:x1]
def save(c, path):
    Image.fromarray(np.dstack([c, al*255]).astype(np.uint8), 'RGBA').save(path, optimize=True)
save(rgb, out_l)
# version sombre : « PLAY » (à gauche) devient crème, le reste (book + calligraphie) or lumineux et opaque
col = al.sum(0); W = al.shape[1]
lo, hi = int(W*.33), int(W*.48)
cut = lo + int(np.argmin(col[lo:hi]))
rd = np.zeros_like(rgb); rd[:, :cut] = [236,230,216]; rd[:, cut:] = [226,176,102]
ad = al.copy(); ad[:, cut:] = np.clip(al[:, cut:] / 0.42, 0, 1); ad[:, :cut] = np.clip(al[:, :cut] / 0.85, 0, 1)
print("coupure", cut)
Image.fromarray(np.dstack([rd, ad*255]).astype(np.uint8), 'RGBA').save(out_d, optimize=True)
print(rgb.shape)
