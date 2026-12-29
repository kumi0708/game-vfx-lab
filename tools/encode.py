# 撮影した連番画像を README 用の WebP にまとめる: python3 tools/encode.py <撮影フォルダ>
import sys, glob, os
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
SRC = sys.argv[1]; OUT = os.path.join(os.path.dirname(__file__), '..', 'docs', 'images')
ORDER = ['parallax-foil', 'interactive-grass', 'vortex-portal', 'ember-brand', 'frost-shatter', 'mirror-fracture', 'rift-strike', 'magnetic-aegis', 'point-cloud', 'astral-seal', 'snow-trail', 'rain-ripples']
def fit(p, w, h): return Image.open(p).convert('RGB').resize((w, h), Image.LANCZOS)
def clip(d):
    id_, fps = os.path.basename(d).split('@')
    f = [fit(p, 480, 300) for p in sorted(glob.glob(d + '/*.jpg'))]
    f[0].save(f'{OUT}/fx/{id_}.webp', save_all=True, append_images=f[1:], duration=round(1000 / int(fps)), loop=0, quality=62, method=4)
    return id_, os.path.getsize(f'{OUT}/fx/{id_}.webp') // 1024
def one(a):
    src, dst, w, h, q = a; fit(src, w, h).save(dst, quality=q, method=5)
if __name__ == '__main__':
    for d in ('fx', 'views', 'thumbs'): os.makedirs(f'{OUT}/{d}', exist_ok=True)
    jobs = []
    for p in glob.glob(SRC + '/still-*.png'): jobs.append((p, f'{OUT}/thumbs/{os.path.basename(p)[6:-4]}.webp', 288, 180, 80))
    for p in glob.glob(SRC + '/view-*.png'): jobs.append((p, f'{OUT}/views/{os.path.basename(p)[5:-4]}.webp', 480, 300, 80))
    for p in glob.glob(SRC + '/pipe-*.png'): jobs.append((p, f'{OUT}/{os.path.basename(p)[:-4]}.webp', 480, 300, 84))
    if os.path.exists(SRC + '/inflate.png'): jobs.append((SRC + '/inflate.png', f'{OUT}/inflate.webp', 1600, 622, 86))
    with ProcessPoolExecutor() as ex:
        r = ex.map(clip, sorted(glob.glob(SRC + '/*@*'))); list(ex.map(one, jobs)); print(*r, sep='\n')
    if all(os.path.exists(f'{SRC}/still-{k}.png') for k in ORDER):
        W, H = 480, 300; m = Image.new('RGB', (W * 4, H * 3))
        for i, k in enumerate(ORDER): m.paste(fit(f'{SRC}/still-{k}.png', W, H), (i % 4 * W, i // 4 * H))
        m.save(f'{OUT}/hero.webp', quality=86, method=6)
