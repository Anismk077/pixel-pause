"""Monte les films de filmer.js : une miniature nette (640×360) et une mini vidéo muette (≈ 3 s) par jeu.
   python3 outils/miniatures/monter.py /tmp/films [--jeux=a,b] [--planche=/tmp/planche.jpg] [--ecrire] [--zoom=geo,time]
   choix.json : { "jeu": { "image": départ, "mini": image de la miniature si différente, "cadre": [x, y, largeur] sur 960×540, "duree": images, "lumiere": 1.3 } }
   "cadre": null = image entière ; sans "cadre", on serre tout seul autour de l'action. Sans "image", l'image de départ est la plus colorée suivie d'un passage qui bouge bien.
   La vidéo démarre sur l'image exacte de la miniature : au passage de la souris, la miniature « prend vie »."""
import sys, os, glob, json, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
from concurrent.futures import ProcessPoolExecutor
ICI = os.path.dirname(os.path.abspath(__file__)); SITE = os.path.dirname(os.path.dirname(ICI))
CHOIX = json.load(open(os.path.join(ICI, 'choix.json')))
IPS, DUREE, VW, VH = 15, 48, 448, 252

def images(d, i): return sorted(glob.glob(f'{d}/{i}/0*.jpg'))

def depart(fs):
    A = []
    for p in fs:
        x = Image.open(p); x.draft('RGB', (240, 135)); A.append(np.asarray(x.convert('RGB').resize((96, 54)), np.int16))
    A = np.array(A); n = len(A); w = min(DUREE, n - 1)
    mv = np.abs(np.diff(A, axis=0)).mean((1, 2, 3)); q = []
    for a in A:
        r, g, b = a[..., 0], a[..., 1], a[..., 2]; rg = r - g; yb = (r + g) / 2 - b; l = a.mean(2)
        q.append(np.hypot(rg.std(), yb.std()) + .3 * np.hypot(rg.mean(), yb.mean()) + 1.5 * (np.abs(np.diff(l, axis=0)).mean() + np.abs(np.diff(l, axis=1)).mean()) + min(l.mean(), 110) * .35)
    s = [q[k] + .6 * np.median(q[k:k + w]) + 12 * min(1.5, np.median(mv[k:k + w]) / (np.median(mv) + .3)) - .9 * max(0, mv[k:k + w].max() - 45) for k in range(max(1, n - w))]
    return int(np.argmax(s))

def serre(fs):  # le plus petit cadre qui garde toute l'action (ce qui bouge), pour que les petits objets restent lisibles
    A = []
    for p in fs[::2]:
        x = Image.open(p); x.draft('RGB', (240, 135)); A.append(np.asarray(x.convert('RGB').resize((192, 108)), np.int16))
    A = np.array(A); m = (np.abs(A - np.median(A, axis=0)).max(3) > 40).mean(0)
    if m.sum() < 1 or (m > .08).mean() > .45: return None  # rien ne bouge, ou tout le décor défile
    def bords(v): c = np.cumsum(v) / v.sum(); return np.searchsorted(c, .015) * 5, (np.searchsorted(c, .985) + 1) * 5
    (x0, x1), (y0, y1) = bords(m.sum(0)), bords(m.sum(1)); w = max(600, (x1 - x0) + 70, ((y1 - y0) + 50) * 16 / 9)
    if w > 880: return None
    h = w * 9 / 16; return [min(960 - w, max(0, (x0 + x1 - w) / 2)), min(540 - h, max(0, (y0 + y1 - h) / 2)), w]

def cadre(im, c):
    if c and c[0] == 'colonne':  # jeu tout en hauteur : on le pose sur son propre décor flouté
        x, y, w, h = c[1:]; j = im.crop((x, y, x + w, y + h)); f = im.crop((x, y + (h - w * 9 // 16) // 2, x + w, y + (h + w * 9 // 16) // 2)).resize((960, 540)).filter(ImageFilter.GaussianBlur(22))
        f = ImageEnhance.Brightness(f).enhance(.82); k = 540 / h; j = j.resize((round(w * k), 540), Image.LANCZOS); f.paste(j, ((960 - j.width) // 2, 0)); return f
    if not c: return im
    x, y, w = c; h = w * 9 / 16; return im.crop((round(x), round(y), round(x + w), round(y + h)))

def monte(a):
    d, i, ecrire = a; fs = images(d, i)
    if len(fs) < 12: return i, None, 0
    ch = CHOIX.get(i, {}); k = ch.get('image'); k = depart(fs) if k is None else min(k, len(fs) - 10); c = ch['cadre'] if 'cadre' in ch else serre(fs[k:k + ch.get('duree', DUREE)])
    L = ch.get('lumiere', 1); im = cadre(Image.open(fs[min(ch.get('mini', k), len(fs) - 1)]).convert('RGB'), c).resize((640, 360), Image.LANCZOS)
    im = ImageEnhance.Color(ImageEnhance.Brightness(im).enhance(L)).enhance(1.08); im = im.filter(ImageFilter.UnsharpMask(1.2, 60, 2))
    if not ecrire: return i, im, f'{k} {round(c[2]) if c and c[0] != "colonne" else ""}'
    nom = f'{SITE}/mini/t/{i}.jpg' if i[:2] in ('mj', 'm3') and os.path.exists(f'{SITE}/mini/t/{i}.jpg') else f'{SITE}/thumb-{i}.jpg'
    im.save(nom, quality=82, optimize=True, progressive=True)
    sortie = f'{SITE}/mini/v/{i}.mp4'; os.makedirs(os.path.dirname(sortie), exist_ok=True)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{VW}x{VH}', '-r', str(IPS), '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'veryslow', '-profile:v', 'main', '-crf', '29', '-maxrate', '420k', '-bufsize', '700k', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-map_metadata', '-1', sortie], stdin=subprocess.PIPE)
    for f in fs[k:k + ch.get('duree', DUREE)]: p.stdin.write(ImageEnhance.Brightness(cadre(Image.open(f).convert('RGB'), c).resize((VW, VH), Image.LANCZOS)).enhance(L).tobytes())
    p.stdin.close(); p.wait(); return i, im, f'{k} {round(c[2]) if c and c[0] != "colonne" else ""}'

def zoom(i):  # cartes et photos en ligne : on ne peut pas filmer, la miniature dessinée s'approche doucement
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{SITE}/thumb-{i}.jpg', '-vf', f"scale=2560:-1,zoompan=z='1.09-0.09*cos(on/60*2*PI)':x='(iw-iw/zoom)*.5':y='(ih-ih/zoom)*.5':d=60:s={VW}x{VH}:fps={IPS}", '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '29', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', f'{SITE}/mini/v/{i}.mp4'], check=True)

if __name__ == '__main__':
    d = sys.argv[1]; o = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[2:])
    ids = o['jeux'].split(',') if 'jeux' in o else sorted(os.listdir(d))
    with ProcessPoolExecutor() as ex: R = list(ex.map(monte, [(d, i, 'ecrire' in o) for i in ids]))
    for i, im, k in R:
        if im is None: print('pas de film :', i)
    if 'zoom' in o: [zoom(i) for i in o['zoom'].split(',')]
    if 'planche' in o:
        R = [r for r in R if r[1]]; n = int(o.get('col', 7)); w = 1764 // n; h = w * 9 // 16
        P = Image.new('RGB', (w * n, (h + 13) * -(-len(R) // n))); g = ImageDraw.Draw(P)
        for q, (i, im, k) in enumerate(R): X, Y = q % n * w, q // n * (h + 13); g.text((X + 2, Y + 1), f'{i} {k}', fill='yellow'); P.paste(im.resize((w - 2, h)), (X, Y + 13))
        P.save(o['planche'], quality=84)
