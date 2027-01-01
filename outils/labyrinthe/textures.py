#!/usr/bin/env python3
"""Fabrique les murs, sols et plafonds du Labyrinthe 3D : pour chaque surface, un relief est calculé, puis la couleur, les creux et les normales en sont tirés.
   python3 outils/labyrinthe/textures.py [monde …]      (il faut numpy, scipy et Pillow) → mini/l/t/<monde><m|s|p>.webp, …n.webp (normales), …e.webp (ce qui brille)
Un mur fait 4 m × 3 m, un sol ou un plafond 4 m × 4 m ; tout se répète sans couture."""
import os, sys
import numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from PIL import Image, ImageDraw
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = os.path.join(ICI, '../../mini/l/t'); os.makedirs(SORTIE, exist_ok=True)
W = 1536; PM = W / 4  # pixels par mètre
R = np.random.default_rng(7)
def flou(a, s): return nd.gaussian_filter(a, s if a.ndim == 2 else (s, s, 0), mode='wrap')
def lisse(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def norme(a): a = a - a.min(); return a / (a.max() + 1e-9)
def bruit(h, w, f, oct=5, p=.5, ax=1, ay=1):
    """bruit qui se répète ; f = nombre de bosses sur la largeur ; ax, ay : étirement"""
    o = np.zeros((h, w)); a = 1; k = 0
    for i in range(oct):
        nx = max(1, int(round(f * ax * 2 ** i))); ny = max(1, int(round(f * ay * 2 ** i * h / w)))
        if nx > w // 2 or ny > h // 2: break
        g = R.random((ny, nx)); g = np.pad(g, 3, mode='wrap')
        y = (np.arange(h) + .5) * ny / h - .5 + 3; x = (np.arange(w) + .5) * nx / w - .5 + 3
        o += a * nd.map_coordinates(g, np.meshgrid(y, x, indexing='ij'), order=3, mode='nearest'); k += a; a *= p
    return o / k
def n01(*a, **k): b = bruit(*a, **k); return np.clip((b - b.mean()) / (b.std() * 5) + .5, 0, 1)
def grille(h, w): return np.meshgrid(np.arange(h, dtype=float), np.arange(w, dtype=float), indexing='ij')
def tord(h, w, f, am): return (bruit(h, w, f, 4) - .5) * 2 * am, (bruit(h, w, f, 4) - .5) * 2 * am
def prend(a, y, x, o=1): return nd.map_coordinates(a, [y, x], order=o, mode='wrap')
def cellules(h, w, n, am=.9, dy=0, dx=0, ray=1):
    """pavage de Voronoï qui se répète : distance au bord, numéro de cellule"""
    c = np.sqrt(h * w / n); ny = max(2, int(round(h / c))); nx = max(2, int(round(w / c * ray)))
    P = np.array([[(j + .5 + (R.random() - .5) * am) * h / ny, (i + .5 + (.5 if j % 2 else 0) + (R.random() - .5) * am) % nx * w / nx] for j in range(ny) for i in range(nx)])
    Q = np.concatenate([P + [a * h, b * w] for a in (-1, 0, 1) for b in (-1, 0, 1)]); num = np.tile(np.arange(len(P)), 9)
    y, x = grille(h, w); p = np.stack([(y + dy).ravel(), (x + dx).ravel()], 1); d, i = cKDTree(Q).query(p, k=3, workers=-1)
    def bord(a): m = (Q[i[:, 0]] + Q[i[:, a]]) / 2; v = Q[i[:, a]] - Q[i[:, 0]]; return ((m - p) * v).sum(1) / np.linalg.norm(v, axis=1)
    return np.minimum(bord(1), bord(2)).reshape(h, w), num[i[:, 0]].reshape(h, w)
def pierres(h, w, rangs, larg, joint=9, rond=14, use=9, dec=True):
    """appareil de pierres : rangs de hauteurs différentes, largeurs différentes ; rend (distance au joint, numéro, position dans la pierre)"""
    dy, dx = tord(h, w, 7, use); dy2, dx2 = tord(h, w, 40, use * .35); y, x = grille(h, w); y = np.clip(y + dy + dy2, 0, h - 1); x = (x + dx + dx2) % w
    hs = np.array([1 + (R.random() - .5) * (.45 if dec else 0) for _ in range(rangs)]); ys = np.concatenate([[0], np.cumsum(hs) / hs.sum() * h]); D = np.zeros((h, w)); N = np.zeros((h, w), int); U = np.zeros((h, w)); V = np.zeros((h, w)); num = 0
    for j in range(rangs):
        m = (y >= ys[j]) & (y < ys[j + 1] + (1 if j == rangs - 1 else 0)); n = max(2, int(round(w / (larg * hs[j] ** .3)))); l = np.array([1 + (R.random() - .5) * (.7 if dec else 0) for _ in range(n)]); xs = np.cumsum(l) / l.sum() * w; o = R.random() * w if dec else (j % 2) * w / n / 2
        q = (x[m] + o) % w; i = np.searchsorted(xs, q); i = np.minimum(i, n - 1); a = np.concatenate([[0], xs])[i]; b = xs[i]
        hx = (b - a) / 2 - joint / 2; hy = (ys[j + 1] - ys[j]) / 2 - joint / 2; px = np.abs(q - (a + b) / 2) - hx + rond; py = np.abs(y[m] - (ys[j] + ys[j + 1]) / 2) - hy + rond
        D[m] = -(np.hypot(np.maximum(px, 0), np.maximum(py, 0)) + np.minimum(np.maximum(px, py), 0) - rond); N[m] = num + i; U[m] = (q - a) / (b - a); V[m] = (y[m] - ys[j]) / (ys[j + 1] - ys[j]); num += n
    return D, N, U, V
def alea(N, a=0., b=1.): t = R.random(N.max() + 1) * (b - a) + a; return t[N]
def melange(cols, t):
    """dégradé entre plusieurs couleurs"""
    c = np.array([[int(x[i:i + 2], 16) / 255 for i in (1, 3, 5)] for x in cols]) ** 2.2; t = np.clip(t, 0, 1) * (len(c) - 1); i = np.minimum(t.astype(int), len(c) - 2); f = (t - i)[..., None]; return c[i] * (1 - f) + c[i + 1] * f
def teinte(c): return np.array([int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]) ** 2.2
def pose(C, m, c): m = np.clip(m, 0, 1)[..., None]; return C * (1 - m) + (c if getattr(c, 'ndim', 0) == 3 else teinte(c)) * m
def fissures(h, w, n, ep=1.6, part=.35):
    """de longues fissures fines : les bords d'un pavage, gardés par endroits"""
    dy, dx = tord(h, w, 12, 26); d, _ = cellules(h, w, n, 1, dy, dx); return np.clip(1 - d / ep, 0, 1) * lisse(1 - part, 1 - part + .12, n01(h, w, 4, 3))
def grains(h, w, n, r0, r1, forme, haut=1.):
    """jette n petites formes les unes sur les autres ; rend (hauteur, numéro de la dernière posée)"""
    H = np.zeros((h, w)); N = np.zeros((h, w), int); V = np.zeros((h, w)); z = 0
    for i in range(n):
        f = forme(r0 + (r1 - r0) * R.random()); s = f[0].shape; y = R.integers(h); x = R.integers(w); iy = (np.arange(s[0]) + y) % h; ix = (np.arange(s[1]) + x) % w; g = np.ix_(iy, ix); z = haut * i / n; m = f[0] > 0; c = H[g]; c[m] = z + f[0][m]; H[g] = c; c = N[g]; c[m] = i + 1; N[g] = c; c = V[g]; c[m] = f[1][m]; V[g] = c
    return H, N, V
def feuille(larg=.55, nerv=True, courbe=.0):
    def f(l):
        n = int(l * 2 + 3); y, x = np.mgrid[-l:l:n * 1j, -l:l:n * 1j] / l; a = R.random() * 6.283; u = x * np.cos(a) + y * np.sin(a); v = -x * np.sin(a) + y * np.cos(a) + courbe * (u * u - .4); e = larg * np.maximum(0, 1 - np.abs(u) ** 1.7) * (1 - .25 * u); k = np.where(e > 0, np.abs(v) / np.maximum(e, 1e-3), 2); H = np.where((np.abs(u) < 1) & (k < 1), .16 + .1 * (1 - k ** 2) + .09 * u + .07 * v, 0)
        if nerv: H = np.where(H > 0, H - .05 * np.exp(-(v / .035) ** 2) - .02 * np.exp(-(((np.abs(v) * 1.2 - u) * 5 % 1 - .5) / .14) ** 2), 0)
        return np.maximum(H, 0) * (H > 0), np.where(k < 1, k, 0)
    return f
def creux(H, s):  # H en mètres : positif dans les creux
    return flou(H, s) - H
def sauve(nom, H, C, E=None, ao=1., force=1., arete=.5, L=None):
    """H : relief en mètres, C : couleur linéaire, E : lumière ; creux assombris, arêtes éclaircies"""
    h, w = H.shape; o = np.zeros((h, w))
    for s, k in ((3, .9), (10, .8), (34, .6)): o += k * np.maximum(0, creux(H, s)) / (s / PM)
    o = np.exp(-o * 2.3 * ao); a = np.clip(-creux(H, 2.2) * PM * 1.1, 0, 1) * arete
    C = C * o[..., None] * (1 + a[..., None] * .55); gy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) * PM / 2; gx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) * PM / 2
    if h != w: gy[0] = gy[1]; gy[-1] = gy[-2]
    # une touche de lumière venue d'en haut, peinte dans la couleur, pour que le relief se lise même sans lampe
    C = C * np.clip(1 - .34 * np.clip(gy * force, -1, 1) * (1 if h != w else .5), .5, 1.5)[..., None]
    nx = -gx * force; ny = gy * force; nz = np.ones_like(nx); n = np.stack([nx, ny, nz], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    def ecrit(a, suf, t, q): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).resize(t, 1).save(os.path.join(SORTIE, nom + suf + '.webp'), quality=q, method=6)
    T = L or ((1280, 960) if h != w else (1024, 1024)); ecrit(np.clip(C, 0, 1) ** (1 / 2.2), '', T, 80); ecrit(n * .5 + .5, 'n', T, 82)
    if E is not None: ecrit(np.clip(E, 0, 1) ** (1 / 2.2), 'e', (T[0] // 2, T[1] // 2), 80)
MH = 1152
def bas(h, f=.25): return lisse(1 - f, 1, np.linspace(0, 1, h))[:, None]
def roche(h, w, am=.012): return (n01(h, w, 9, 6) - .5) * am * 2 + (n01(h, w, 60, 4) - .5) * am * .5
def coule(h, w, n=34, debut=0.):  # coulures verticales
    return lisse(.52, .85, n01(h, w, n, 3, .6, 1, .07)) * lisse(0, .2, n01(h, w, 6, 3))
def dalles(s, rangs, larg, joint=8, rond=12, use=7): return pierres(s, s, rangs, larg, joint, rond, use)

def mousse(H, C, m, c=('#1d2a0e', '#3f5a1c', '#6f8a34')):
    h, w = H.shape; t = n01(h, w, 130, 3); m = lisse(.35, .6, m * (.55 + .75 * t)); return H + m * (.006 + .008 * t), pose(C, m * .95, melange(c, t * .9 + .1))

def catacombes():
    h, w = MH, W; D, N, U, V = pierres(h, w, 7, 235, 9, 16, 13); b = lisse(-2, 11, D); H = b * .045 + b * alea(N, -.012, .016) + b * ((U - .5) * alea(N, -.02, .02) + (V - .5) * alea(N, -.02, .02)) + roche(h, w, .02) * (.4 + .6 * b) + (n01(h, w, 170, 3) - .5) * .004; f = fissures(h, w, 26, 2.4, .55); H -= f * .012 * b
    tr = lisse(.74, .8, n01(h, w, 30, 3)) * b; H -= tr * .006; t = n01(h, w, 14, 6) * .55 + alea(N) * .45; C = melange(['#5d4a3a', '#8a735a', '#a89072', '#c2ab8a'], t); C = pose(C, 1 - b, '#3a2d22'); C = C * (1 - .55 * f[..., None]); C = pose(C, coule(h, w) * .4, '#2c241b')
    m = bas(h, .5) * .75 + (1 - b) * .3 + n01(h, w, 7, 4) * .5 - .45; H, C = mousse(H, C, m); sauve('catacombesm', H, C)
    s = W; D, N, U, V = dalles(s, 5, 320, 12, 18, 10); b = lisse(-2, 13, D); H = b * .03 + b * ((U - .5) * alea(N, -.02, .02) + (V - .5) * alea(N, -.02, .02)) + roche(s, s, .009); f = fissures(s, s, 22, 2.4, .5); H -= f * .01 * b; t = n01(s, s, 12, 6) * .6 + alea(N) * .4; C = melange(['#4e443b', '#766a5c', '#94877a'], t); C = pose(C, 1 - b, '#2a211a') * (1 - .5 * f[..., None]); H, C = mousse(H, C, (1 - b) * .65 + n01(s, s, 6, 4) * .6 - .42); sauve('catacombess', H, C)
    D, N, U, V = dalles(s, 9, 260, 10, 20, 12); b = lisse(-2, 16, D); H = b * .05 + b * alea(N, -.014, .014) + roche(s, s, .014); t = n01(s, s, 12, 6) * .6 + alea(N) * .4; C = pose(melange(['#43362b', '#695644', '#86715a'], t), 1 - b, '#1d1610'); sauve('catacombesp', H, C)

def foret():
    h, w = MH, W; n = 5200; H, N, V = grains(h, w, n, 17, 33, feuille(.58), 1.5); vide = N == 0; a = n01(h, w, 5, 3); t = N / n * .55 + alea(N) * .25 + a * .2; C = melange(['#0c1c07', '#1f4410', '#3c7420', '#66a034', '#9cc652'], t ** 1.15); C = C * (.75 + .5 * (V[..., None] - .3)); C[vide] = teinte('#0a1406'); H2 = H * .05 + (a - .5) * .05
    i = R.integers(1, n, 60)  # quelques feuilles jaunies
    C = pose(C, np.isin(N, i) * .55, '#c9b23a')
    for _ in range(46):  # petites fleurs blanches et roses
        y, x = R.integers(60, h - 60), R.integers(w); r = R.integers(11, 17); c = ['#fff6ea', '#ffd7e6', '#ffe9a8'][R.integers(3)]; yy, xx = np.mgrid[-26:27, -26:27]; d = np.hypot(yy, xx); an = np.arctan2(yy, xx) + R.random() * 6; p = d / (r * (.72 + .34 * np.abs(np.cos(an * 2.5)))); g = np.ix_((np.arange(53) + y - 26) % h, (np.arange(53) + x - 26) % w); C[g] = pose(C[g], lisse(1.05, .95, p), c) ; C[g] = C[g] * (1 - .35 * np.exp(-(d / 6) ** 2))[..., None]; C[g] = pose(C[g], lisse(5, 3.6, d), '#e6a21c'); H2[g] = np.maximum(H2[g], (p < 1) * (H2[g].max() + .012 - .01 * p))
    C = C * (1 - .5 * bas(h, .2)[..., None]); sauve('foretm', H2, C, ao=.75, force=.8, arete=.25)
    s = W; n = 15000; H, N, V = grains(s, s, n, 13, 27, feuille(.13, False, .35), 1.2); a = n01(s, s, 4, 4); t = N / n * .5 + alea(N) * .25 + a * .25; C = melange(['#1a300c', '#335a18', '#548428', '#83ad42'], t); C[N == 0] = teinte('#2a2412'); terre = lisse(.66, .76, n01(s, s, 7, 4)); tc = melange(['#3d2c1a', '#6b5034', '#8c6f4c'], n01(s, s, 30, 5)); C = pose(C, terre * .9, tc); H2 = H * .024 * (1 - terre * .8) + n01(s, s, 40, 4) * .012 * terre + (a - .5) * .03; sauve('forets', H2, C, ao=.9, force=.6, arete=.2)

def glaces():
    h, w = MH, W; D, N, U, V = pierres(h, w, 5, 330, 8, 26, 6); b = lisse(-2, 20, D); H = b * .04 + b * alea(N, -.01, .012) + (n01(h, w, 7, 3) - .5) * .03; f = fissures(h, w, 40, 2.2, .55); f2 = fissures(h, w, 9, 5, .5); bu = lisse(.7, .78, n01(h, w, 46, 2)) * lisse(.5, .7, n01(h, w, 5, 2)); t = n01(h, w, 5, 5, .6) * .6 + alea(N) * .25 + (1 - V) * .15
    C = melange(['#2f6f9e', '#5a9fc8', '#92c9e4', '#cdeaf6'], t); C = pose(C, f * .8, '#f4fdff'); C = pose(C, flou(f2, 5) * .5, '#dff6ff'); C = pose(C, bu * .45, '#e9fbff'); C = pose(C, 1 - b, '#d9eef7'); H -= f * .004
    y = np.linspace(0, 1, h)[:, None]; ne = lisse(.0, .09, y - .8 - (n01(h, w, 6, 4) - .5) * .5) + lisse(.07, 0, y + (n01(h, w, 14, 4) - .5) * .16) + (V < .1) * lisse(.5, .7, n01(h, w, 9, 4)); ne = np.clip(flou(np.clip(ne, 0, 1), 3), 0, 1); H += ne * .05 + ne * n01(h, w, 90, 3) * .006; C = pose(C, ne, melange(['#c6dcec', '#f6fbff'], n01(h, w, 20, 4))); sauve('glacesm', H, C, ao=.55, force=.9, arete=.8)
    s = W; f = fissures(s, s, 26, 2.6, .7); f2 = fissures(s, s, 10, 7, .6); t = n01(s, s, 5, 6, .6); C = melange(['#3f86b4', '#78b6d8', '#aedaee'], t); C = pose(C, flou(f2, 7) * .55, '#e2f6ff'); C = pose(C, f * .85, '#f8feff'); ne = lisse(.5, .62, n01(s, s, 4, 6)); H = ne * .02 + ne * n01(s, s, 70, 4) * .01 - f * .004; C = pose(C, ne * .96, melange(['#cfe3f0', '#fbfdff'], n01(s, s, 14, 5))); sauve('glacess', H, C, ao=.7, arete=.5)
    D, N, U, V = dalles(s, 5, 320, 8, 24, 8); b = lisse(-2, 18, D); H = b * .04 + (n01(s, s, 8, 4) - .5) * .03; f = fissures(s, s, 40, 2.2, .5); C = melange(['#2c648e', '#5794ba', '#94c6de'], n01(s, s, 6, 5) * .7 + alea(N) * .3); C = pose(pose(C, f * .7, '#eefaff'), 1 - b, '#bfe0ef'); sauve('glacesp', H, C, ao=.6)

def feu():
    def lave(h, w, nb, p):
        dy, dx = tord(h, w, 10, 22); d, N = cellules(h, w, nb, .95, dy, dx); b = lisse(1, 20, d); H = b * .05 + b * alea(N, -.016, .02) + roche(h, w, .018); d2, N2 = cellules(h, w, nb * 7, 1, dy, dx); H -= np.clip(1 - d2 / 3, 0, 1) * .007; t = n01(h, w, 14, 6) * .6 + alea(N) * .3 + alea(N2) * .1; C = melange(['#1a1214', '#3a2a29', '#5c4440', '#7a5c52'], t); ch = lisse(1 - p, 1 - p + .16, n01(h, w, 3, 3)); g = np.clip(1 - d / 7, 0, 1) * ch; hal = np.exp(-d / 20) * ch
        E = melange(['#3a0600', '#d83a04', '#ff9a1c', '#ffe48a'], g)*(g > 0.01)[..., None] + teinte('#e03404') * (hal ** 2 * .55)[..., None]; C = pose(C, g, '#ff8a20'); C = pose(C, 1 - b, '#140a0a') ; return H, C, E
    h, w = MH, W; H, C, E = lave(h, w, 62, .58); E += teinte('#c02c04') * (bas(h, .3) ** 2 * .16)[..., None]; sauve('feum', H, C, E, force=.95)
    H, C, E = lave(W, W, 46, .42); C *= .85; sauve('feus', H * .6, C, E); H, C, E = lave(W, W, 70, .2); sauve('feup', H, C * .8, E)

def rivet(H, C, x, y, r=9, c='#8b9299'):
    h, w = H.shape; yy, xx = np.mgrid[-r - 3:r + 4, -r - 3:r + 4]; d = np.hypot(yy, xx) / r; g = np.ix_((np.arange(2 * r + 7) + int(y) - r - 3) % h, (np.arange(2 * r + 7) + int(x) - r - 3) % w); H[g] += np.sqrt(np.maximum(0, 1 - d * d)) * .014; C[g] = pose(C[g], lisse(1.05, .9, d) * .7, c)
def bosse(h, w, x0, y0, x1, y1, e):  # rectangle aux bords en biseau, de 0 à 1
    y, x = grille(h, w); return np.clip(np.minimum(np.minimum(x - x0, x1 - x), np.minimum(y - y0, y1 - y)) / e, 0, 1)
def metal(h, w): return n01(h, w, 5, 4, .6, .3, 22) * .5 + n01(h, w, 10, 5) * .5
def rouille(H, C, m, k=1.):
    h, w = H.shape; t = n01(h, w, 50, 5); m = lisse(.5, .66, m); H -= m * .004 * t; return H, pose(C, m * .92 * k, melange(['#2c160c', '#6e3514', '#a85a22', '#c98442'], t))
def usine():
    h, w = MH, W; H = np.zeros((h, w)); C = np.zeros((h, w, 3)); L = [0, 384, 640, 1024, 1536]; yb = [0, 400, 800, 1152]; bord = np.zeros((h, w)); ic = 0; col = [('#55707a', '#7d9aa2'), ('#8b8f92', '#b6babb'), ('#5f6a72', '#8d99a1'), ('#a87a24', '#d8a637')]; riv = []; brosse = metal(h, w)
    for j in range(3):
        o = [0, 190, 60][j]
        for i in range(4):
            a, b = L[i] + o, L[i + 1] + o; B = np.maximum(bosse(h, w, a + 4, yb[j] + 4, b - 4, yb[j + 1] - 4, 9), bosse(h, w, a + 4 - w, yb[j] + 4, b - 4 - w, yb[j + 1] - 4, 9)); m = B > 0; k = col[[0, 2, 1, 0, 2, 3, 0, 1, 1, 0, 2, 0][ic]]; ic += 1; H += B * (.02 + R.random() * .008); C[m] = melange(k, brosse[m] * .8 + R.random() * .2); bord = np.maximum(bord, B)
            n = max(2, int((b - a) / 105)); riv += [(a + 26 + q * (b - a - 52) / n, y) for q in range(n + 1) for y in (yb[j] + 26, yb[j + 1] - 26)]; ty = (ic * 7) % 4; cx, cy = (a + b) / 2, (yb[j] + yb[j + 1]) / 2
            if ty == 1:
                for q in range(6):
                    B = bosse(h, w, cx - 80, cy - 66 + q * 24, cx + 80, cy - 54 + q * 24, 4) + bosse(h, w, cx - 80 - w, cy - 66 + q * 24, cx + 80 - w, cy - 54 + q * 24, 4); H -= B * .03; C *= (1 - .75 * B)[..., None]
            elif ty == 2: B = bosse(h, w, cx - (b - a) * .3, cy - 110, cx + (b - a) * .3, cy + 110, 14); H += B * .016
            elif ty == 3:
                for s in (-1, 1):
                    y, x = grille(h, w); d = np.abs((y - cy) - s * (x - cx) * 300 / (b - a)) ; B = lisse(16, 8, d) * (np.abs(x - cx) < (b - a) / 2 - 34) * (np.abs(y - cy) < 150); H += B * .01
    C[bord == 0] = teinte('#15181b'); H -= (bord == 0) * .02; use = n01(h, w, 9, 6); ec = lisse(.6, .64, use + (1 - bord) * .08 + n01(h, w, 90, 3) * .1); C = pose(C, ec * bord * .8, melange(['#4a4e52', '#7c8287'], brosse)); H -= ec * .0022
    for x, y in riv: rivet(H, C, x, y)
    gl = coule(h, w, 46); H, C = rouille(H, C, gl * .5 + n01(h, w, 8, 5) * .62 + bas(h, .4) * .2 + (1 - bord) * .2); C = pose(C, coule(h, w, 20) * .45, '#1b1a18'); rl = (n01(h, w, 300, 2, .5, .05, 1) > .74) * lisse(.55, .65, n01(h, w, 6, 2)); C = pose(C, rl * .1, '#c8ced2')
    y, x = grille(h, w); z = (y > h - 84) & (y < h - 14); ray = ((x + y) % 128 < 64); us = lisse(.55, .68, n01(h, w, 20, 5)); C[z] = pose(C, (1 - us * .8), np.where(ray[..., None], teinte('#e0a912'), teinte('#17181a')))[z]; H = flou(H, .8); sauve('usinem', H, C, force=1.1, arete=.7)
    s = W; y, x = grille(s, s); H = np.zeros((s, s)); p = 48
    for k in (0, 1):
        for a in (.785, -.785):
            if (a > 0) == (k == 0):
                u = (x + k * p / 2) % p - p / 2; v = (y + k * p / 2) % p - p / 2; q = u * np.cos(a) + v * np.sin(a); r = -u * np.sin(a) + v * np.cos(a); H = np.maximum(H, np.sqrt(np.maximum(0, 1 - (q / 15) ** 2 - (r / 4.4) ** 2)) * .009)
    jo = np.minimum(np.minimum(x % 768, 768 - x % 768), np.minimum(y % 768, 768 - y % 768)); H -= lisse(7, 3, jo) * .016; C = melange(['#3d444a', '#5f676e', '#868f96'], metal(s, s) * .7 + np.clip(H / .009, 0, 1) * .35); C = pose(C, lisse(7, 3, jo), '#101214')
    for i in range(4):
        for a in (34, 734): rivet(H, C, (i // 2) * 768 + a, (i % 2) * 768 + 34, 10); rivet(H, C, (i // 2) * 768 + a, (i % 2) * 768 + 734, 10)
    H, C = rouille(H, C, n01(s, s, 7, 6) * .95, .8); hu = lisse(.62, .7, n01(s, s, 4, 5)); C = pose(C, hu * .7, '#0c0d0f'); sauve('usines', H, C, arete=.8)
    H = np.zeros((s, s)); C = melange(['#25292d', '#3e444a'], metal(s, s)); H -= lisse(6, 2, np.abs((x + 200) % 768 - 384)) * .02
    for cx, r, c in ((200, 74, ('#6e3a20', '#b86a34')), (420, 40, ('#7c858c', '#b3bbc0')), (560, 40, ('#7c858c', '#b3bbc0')), (900, 96, ('#4c565c', '#86929a')), (1180, 50, ('#8a6a1c', '#cda334')), (1340, 30, ('#4a5258', '#7a848a'))):
        d = np.abs(x - cx) / r; m = d < 1; z = np.sqrt(np.maximum(0, 1 - d * d)) * r / PM * .8 + .02; co = lisse(16, 12, np.abs(y % 768 - 384 + cx % 90)) * (np.abs(x - cx) < r * 1.14); H = np.where(m, z, H); C[m] = melange(c, n01(s, s, 10, 5) * .8 + .1)[m]; H = np.where(co > 0, np.maximum(H, np.sqrt(np.maximum(0, 1 - (d / 1.14) ** 2)) * r / PM * .9 + .03), H); C = pose(C, (co > 0) * .7, '#30363a')
    H, C = rouille(H, C, n01(s, s, 9, 6), .9); sauve('usinep', H, C, force=.7, ao=.8)

def dessine(h, w, f, s=3):
    i = Image.new('L', (w * s, h * s)); f(ImageDraw.Draw(i), s); return np.asarray(i.resize((w, h), 1)) / 255.
def neant():
    h, w = MH, W
    def rune(d, s, x, y, r, k):
        g = np.random.default_rng(k); P = [(x + r * np.cos(a), y + r * np.sin(a)) for a in np.arange(8) * .785]; l = lambda a, b: d.line([a[0] * s, a[1] * s, b[0] * s, b[1] * s], fill=255, width=int(6 * s)); c = (x, y); p = g.permutation(8)
        for i in range(4): l(P[p[i]], c if i % 2 else P[(p[i] + 3) % 8])
        d.ellipse([(x - r * 1.35) * s, (y - r * 1.35) * s, (x + r * 1.35) * s, (y + r * 1.35) * s], outline=255, width=int(5 * s))
    def mur(d, s):
        for i in range(2):
            x = i * 768
            for a, b in ((40, 40), (728, 40)): d.line([(x + a) * s, 90 * s, (x + a) * s, (h - 90) * s], fill=255, width=6 * s)
            d.line([(x + 40) * s, 90 * s, (x + 728) * s, 90 * s], fill=255, width=6 * s); d.line([(x + 40) * s, (h - 90) * s, (x + 728) * s, (h - 90) * s], fill=255, width=6 * s)
            pts = [(x + 384, 170), (x + 640, h / 2), (x + 384, h - 170), (x + 128, h / 2), (x + 384, 170)]; d.line([(a * s, b * s) for a, b in pts], fill=255, width=7 * s); rune(d, s, x + 384, h / 2, 104, 3 + i)
            for k, (a, b) in enumerate(((130, 200), (638, 200), (130, h - 200), (638, h - 200))): rune(d, s, x + a, b, 42, 10 + i * 4 + k)
    m = dessine(h, w, mur); cr = lisse(0, .9, m); dy, dx = tord(h, w, 8, 30); d, N = cellules(h, w, 90, 1, dy, dx); b = lisse(0, 9, d); H = b * .012 + b * alea(N, -.01, .014) + roche(h, w, .008) - cr * .03; C = melange(['#120a26', '#251648', '#3c2670', '#57399a'], n01(h, w, 9, 6) * .6 + alea(N) * .4); et = (n01(h, w, 240, 2) > .86) * .7; vif = lisse(.3, .75, n01(h, w, 3, 3)) * .9 + .06
    def eclat(m, v): return teinte('#8a4cf0') * (flou(m, 12) * .8 * v)[..., None] + teinte('#b07cff') * (lisse(.3, .9, m) * v)[..., None] * .75
    sauve('neantm', H, pose(C, m * .5, '#8a62d0'), eclat(m, vif) + teinte('#cfc0ff') * et[..., None] * .12, arete=1)
    s = W
    def sol(d, z):
        for i in range(2):
            for j in range(2):
                x, y = i * 768, j * 768; d.rectangle([(x + 26) * z, (y + 26) * z, (x + 742) * z, (y + 742) * z], outline=255, width=6 * z)
                if (i + j) % 2 == 0: rune(d, z, x + 384, y + 384, 150, 40 + i)
    m = dessine(s, s, sol, 2); y, x = grille(s, s); jo = np.minimum(np.minimum(x % 768, 768 - x % 768), np.minimum(y % 768, 768 - y % 768)); d, N = cellules(s, s, 60, 1); H = alea(N, 0, .01) * lisse(0, 8, d) + roche(s, s, .005) - lisse(8, 3, jo) * .02 - m * .014; C = melange(['#0f0920', '#21143f', '#37245f'], n01(s, s, 8, 6) * .7 + alea(N) * .3); sauve('neants', H, pose(C, m * .7, '#a884ff'), eclat(m, .4 + .5 * n01(s, s, 4, 2)) * .8)
    C = melange(['#05030d', '#130a2c', '#2c1658', '#4a2390'], lisse(.35, .8, n01(s, s, 3, 6, .6))); e = np.zeros((s, s))
    for _ in range(520): e[R.integers(s), R.integers(s)] = R.random() ** 2
    e = norme(flou(e, 1.6)) * 1.5 + norme(flou(e ** 4, 5)) * .6; sauve('neantp', roche(s, s, .003), C, C * 1.6 + teinte('#e8dcff') * np.clip(e, 0, 1)[..., None])

def pyramide():
    h, w = MH, W; D, N, U, V = pierres(h, w, 6, 430, 6, 9, 5); b = lisse(-1, 8, D); y, x = grille(h, w); y0, y1 = 392, 664; fr = lisse(y0 - 3, y0 + 3, y) * lisse(y1 + 3, y1 - 3, y); b = np.maximum(b, fr); st = n01(h, w, 5, 5, .55, .5, 9)
    H = b * .024 + b * alea(N, -.005, .006) * (1 - fr) + (n01(h, w, 14, 6) - .5) * .014 + (st - .5) * .003; ab = lisse(.7, .78, n01(h, w, 11, 5)) * (1 - fr * .5); H -= ab * .012
    def g(d, s):
        L = lambda p, c=255, e=9: d.line([(a * s, b * s) for a, b in p], fill=c, width=int(e * s), joint='curve'); E = lambda x, y, a, b, f=None, e=8: d.ellipse([(x - a) * s, (y - b) * s, (x + a) * s, (y + b) * s], outline=255, fill=f, width=int(e * s)); Po = lambda p: d.polygon([(a * s, b * s) for a, b in p], fill=255)
        for a in (y0 + 14, y1 - 14): L([(0, a), (w, a)], e=7)
        for i in range(12):
            X = 64 + i * 128; Y = (y0 + y1) / 2; k = i % 12
            if k == 0: E(X, Y - 20, 44, 22); E(X, Y - 20, 13, 13, 255); L([(X - 46, Y - 50), (X + 8, Y - 58), (X + 50, Y - 40)]); L([(X - 12, Y + 2), (X - 22, Y + 46)]); L([(X + 8, Y + 2), (X + 20, Y + 40), (X + 46, Y + 44), (X + 48, Y + 26)])
            elif k == 1: E(X, Y - 44, 20, 28); L([(X, Y - 16), (X, Y + 78)], e=13); L([(X - 40, Y + 8), (X + 40, Y + 8)], e=13)
            elif k == 2: Po([(X - 46, Y + 60), (X - 30, Y - 10), (X - 4, Y - 46), (X + 14, Y - 66), (X + 44, Y - 48), (X + 18, Y - 38), (X + 22, Y + 10), (X + 48, Y + 62), (X + 8, Y + 40)]); L([(X, Y + 46), (X, Y + 78), (X + 20, Y + 78)], e=7)
            elif k == 3:
                for q in range(3): L([(X - 48 + z * 16, Y - 44 + q * 44 + (0 if z % 2 else -16)) for z in range(7)])
            elif k == 4: E(X, Y - 54, 20, 22, 255); Po([(X - 26, Y - 26), (X + 26, Y - 26), (X + 16, Y + 30), (X - 16, Y + 30)]); L([(X - 8, Y + 30), (X - 26, Y + 80)], e=12); L([(X + 8, Y + 30), (X + 30, Y + 80)], e=12); L([(X - 24, Y - 20), (X - 50, Y + 12), (X - 52, Y - 30)], e=10); L([(X + 24, Y - 20), (X + 52, Y - 8)], e=10)
            elif k == 5: E(X, Y - 10, 34, 46, 255); L([(X, Y - 56), (X, Y + 36)], 0, 5); E(X, Y - 62, 16, 12, 255); [L([(X - 30, Y - 30 + q * 26), (X - 54, Y - 44 + q * 36)], e=7) or L([(X + 30, Y - 30 + q * 26), (X + 54, Y - 44 + q * 36)], e=7) for q in range(3)]
            elif k == 6: Po([(X, Y - 74), (X + 48, Y + 70), (X - 48, Y + 70)]); L([(X, Y - 46), (X - 26, Y + 54), (X + 26, Y + 54), (X, Y - 46)], 0, 5)
            elif k == 7: L([(X - 42, Y + 74), (X - 42, Y - 10), (X - 16, Y - 60), (X + 20, Y - 66), (X + 20, Y - 40), (X + 46, Y - 34)]); L([(X + 6, Y - 38), (X + 2, Y + 20), (X + 40, Y + 74)])
            elif k == 8: E(X, Y - 30, 36, 36); E(X, Y - 30, 12, 12, 255); [L([(X + np.cos(a) * 46, Y - 30 + np.sin(a) * 46), (X + np.cos(a) * 62, Y - 30 + np.sin(a) * 62)], e=7) for a in np.arange(8) * .785]; L([(X - 40, Y + 66), (X + 40, Y + 66)])
            elif k == 9: L([(X + 30 * np.cos(a) * (1 - a / 16), Y - 10 + 50 * np.sin(a) * (1 - a / 16)) for a in np.linspace(0, 12, 50)])
            elif k == 10: Po([(X - 54, Y + 10), (X + 54, Y + 10), (X + 34, Y + 46), (X - 34, Y + 46)]); L([(X, Y + 10), (X, Y - 70)]); Po([(X + 6, Y - 66), (X + 46, Y - 4), (X + 6, Y - 4)])
            else: [L([(X - 30 + q * 30, Y - 60), (X - 30 + q * 30, Y + 70)], e=12) for q in range(3)]; L([(X - 46, Y - 60), (X + 46, Y - 60)])
    m = dessine(h, w, g); H -= m * .022; C = melange(['#8a6434', '#b88c50', '#d8b074', '#ecd09a'], n01(h, w, 9, 6) * .6 + alea(N) * .35 + st * .05); C = pose(C, 1 - b, '#5c4020'); C = pose(C, fr * .5, '#d9a75e'); co = np.array([teinte(c) for c in ('#a3341e', '#1f6a86', '#3a2814', '#2c7a5a')])[((x // 128).astype(int)) % 4]; us = lisse(.34, .5, n01(h, w, 24, 5)); C = pose(C, m * (.35 + .6 * us), co); C = pose(C, ab * .5, '#a87c44')
    sa = lisse(.0, .1, np.linspace(0, 1, h)[:, None] - .88 - (n01(h, w, 5, 4) - .5) * .3); H += sa * .035; C = pose(C, sa * .95, melange(['#c89a58', '#edcf94'], n01(h, w, 120, 3))); sauve('pyramidem', H, C)
    s = W; D, N, U, V = dalles(s, 4, 400, 8, 10, 6); b = lisse(-1, 9, D); H = b * .02 + b * (U - .5) * alea(N, -.014, .014) + roche(s, s, .008); f = fissures(s, s, 16, 2.4, .45); H -= f * .008; C = pose(melange(['#8a6638', '#b48c54', '#d0a86e'], n01(s, s, 10, 6) * .6 + alea(N) * .4), 1 - b, '#5a3f20') * (1 - .4 * f[..., None]); sa = lisse(.48, .66, n01(s, s, 4, 5)); y, x = grille(s, s); on = np.sin((y + tord(s, s, 5, 60)[0]) * 2 * np.pi * 30 / s) * .5 + .5; H = H * (1 - sa * .8) + sa * (.016 + on * .01); C = pose(C, sa * .96, melange(['#cfa264', '#f0d49c'], on * .5 + n01(s, s, 150, 2) * .5)); sauve('pyramides', H, C, ao=.9)
    D, N, U, V = dalles(s, 6, 430, 7, 9, 5); b = lisse(-1, 9, D); H = b * .03 + b * alea(N, -.008, .01) + roche(s, s, .01); C = pose(melange(['#70522c', '#98733f', '#b98f56'], n01(s, s, 9, 6) * .6 + alea(N) * .4), 1 - b, '#3c2a14'); sauve('pyramidep', H, C)

def bois(h, w, N, ax=0, cols=('#2a150b', '#4a2815', '#6c4024', '#8a5a36')):
    """veines du bois ; ax 0 = le long de x. N : numéro de planche"""
    y, x = grille(h, w); a, b = (y, x) if ax == 0 else (x, y); k = alea(N, 0, 900); n = n01(h, w, 4, 4, .5, *((.6, 3) if ax == 0 else (3, .6))); f = n01(h, w, 90, 3, .6, *((.05, 2.4) if ax == 0 else (2.4, .05))); v = np.sin((a + k) * .085 + n * 22 + alea(N, 0, 6)) * .5 + .5; t = v ** 2 * .35 + f * .5 + alea(N, -.1, .25); return melange(cols, t), (f - .5) * .004 - (v > .9) * .0006
def manoir():
    h, w = MH, W; y, x = grille(h, w); yb = 660
    def motif(d, s):
        def fl(X, Y, k):
            P = lambda l: d.polygon([((X + a * k) * s, (Y + b * k) * s) for a, b in l], fill=255); E = lambda a, b, r, q=None, f=255: d.ellipse([(X + (a - r) * k) * s, (Y + (b - (q or r)) * k) * s, (X + (a + r) * k) * s, (Y + (b + (q or r)) * k) * s], fill=f)
            th = np.linspace(0, np.pi, 24)
            for c in (-1, 1):
                for (l, a0, e) in ((74, .0, 21), (64, .72, 17), (56, 1.35, 15), (46, 2.2, 12), (60, 2.75, 12)):
                    q = [(l * t, e * np.sin(np.pi * t ** .75) + 12 * t * t) for t in np.linspace(0, 1, 14)] + [(l * t, -e * .5 * np.sin(np.pi * t ** .75) + 12 * t * t) for t in np.linspace(1, 0, 14)]; an = np.pi / 2 - a0; P([(c * (u * np.cos(an) + v * np.sin(an)) + c * 5, -(u * np.sin(an) - v * np.cos(an)) - 6) for u, v in q])
                E(c * 40, 46, 9); E(c * 58, 20, 6); E(c * 20, 66, 7)
            E(0, 6, 15, 19); E(0, 6, 8, 11, 0); E(0, -96, 6); E(0, 88, 8, 12)
        for j in range(-1, 5):
            for i in range(-1, 7):
                X = i * 256 + (128 if j % 2 else 0); Y = 60 + j * 190; fl(X, Y, 1.0)
                for c in (-1, 1): d.line([((X + c * (128 - 128 * np.cos(t) * .0 - 128 * (1 - np.sin(t)))) * s, (Y + 95 - 95 * np.cos(t)) * s) for t in np.linspace(0, 1.57, 12)], fill=110, width=4 * s)
    m = dessine(h, w, motif); hp = (y < yb); tis = (np.sin(x * 1.6) * np.sin(y * 1.6)) * .0005; use = n01(h, w, 6, 5); H = np.where(hp, m * .0045 + tis + (n01(h, w, 4, 3) - .5) * .01, 0)
    C = melange(['#561420', '#7e2231', '#9c3340'], n01(h, w, 5, 5)); C = pose(C, m * (.5 + .45 * lisse(.3, .5, use)), melange(['#7c5426', '#c08c44', '#dcb26a'], n01(h, w, 12, 4))); C = pose(C, lisse(.6, .75, use) * .55, '#1c0a0a'); C = pose(C, coule(h, w, 26) * .6, '#150707'); C = pose(C, lisse(130, 0, y) * .5, '#0e0505')
    # le papier déchiré laisse voir le plâtre
    de = lisse(.705, .712, n01(h, w, 5, 6, .55)) * hp; bo = lisse(.69, .706, n01(h, w, 5, 6, .55) * 0 + flou(de, 5)) ; pl = melange(['#6d6152', '#a89a84'], n01(h, w, 30, 5)); C = pose(C, de, pl * .8); H -= de * .006
    N = (x // 128).astype(int); CB, HB = bois(h, w, N, 1, ('#3c2112', '#55311b', '#6c4226', '#805232')); C = np.where(hp[..., None], C, CB); HW = np.zeros((h, w))
    for i in range(4):
        a = i * 384; HW += bosse(h, w, a + 46, yb + 76, a + 338, h - 96, 16) * -.022; HW += bosse(h, w, a + 74, yb + 104, a + 310, h - 124, 34) * .03
    HW += bosse(h, w, -99, yb - 12, w + 99, yb + 26, 10) * .05 + bosse(h, w, -99, yb + 26, w + 99, yb + 46, 8) * .022 + bosse(h, w, -99, h - 70, w + 99, h + 40, 12) * .03 + lisse(40, 6, y) * .05 - (np.abs(y - 46) < 4) * .006
    H = np.where(y > yb - 12, HB, H) + HW; bb = (y > yb - 12) | (y < 42); C = np.where(((y < 42) | (y > yb - 12))[..., None], CB, C); C = pose(C, bb * lisse(.62, .74, n01(h, w, 14, 5)) * .5, '#120804'); C = C * (1 - .35 * bas(h, .12))[..., None]; sauve('manoirm', H, C, force=1.5, arete=1.3)
    s = W; y, x = grille(s, s); u = (x + y) / np.sqrt(2); v = (x - y) / np.sqrt(2)
    # parquet à chevrons
    lp = 96; L = 384; col = (x // L).astype(int); dr = (x % L); sg = np.where(col % 2 == 0, 1, -1); yy = y + sg * (dr - L / 2) * 1.0; k = np.floor(yy / lp).astype(int) % 16; N = k + col * 16; dj = np.minimum(np.minimum(yy % lp, lp - yy % lp) / 1.414, np.minimum(dr, L - dr)); nn = alea(N, 0, 900); g = n01(s, s, 50, 4); a = yy % lp + nn; f = nd.map_coordinates(n01(s, s, 110, 3, .6, .05, 2), [(yy * 3 + nn) % s, (x * 1 + nn) % s], order=1, mode='wrap'); C = melange(['#3a1f10', '#5c351b', '#80502a', '#a06c3e'], f * .6 + alea(N, 0, .4)); b = lisse(0, 4, dj); H = b * .006 + alea(N, 0, .003) + (f - .5) * .003; C = pose(C, 1 - b, '#0d0603'); C = pose(C, lisse(.55, .75, n01(s, s, 5, 6)) * .5, '#140a05'); ra = (n01(s, s, 200, 2, .5, .06, 1) > .78) * .25; C = pose(C, ra, '#b08a5c'); sauve('manoirs', H, C, arete=.9)
    y, x = grille(s, s); N = (x // 384).astype(int) * 4 + (y // 384).astype(int); CB, HB = bois(s, s, N, 0, ('#1a0d07', '#301a0d', '#492b18', '#5e3a22')); a = x % 384; b = y % 384; e = np.minimum(np.minimum(a, 384 - a), np.minimum(b, 384 - b)); H = HB + lisse(46, 34, e) * .06 + lisse(70, 62, e) * .015 + lisse(110, 150, e) * .012; r = np.hypot(a - 192, b - 192); an = np.arctan2(b - 192, a - 192); H += lisse(1, .8, r / (70 * (.72 + .28 * np.abs(np.cos(an * 4))))) * .02 + lisse(20, 12, r) * .015; sauve('manoirp', H, CB, arete=1)

def mais():
    h, w = MH, W; n = 1500; H = np.full((h, w), 0.); C = np.zeros((h, w, 3)) + teinte('#0f1206'); y, x = grille(h, w)
    for i in range(120):  # tiges
        X = R.random() * w; z = i / 120; r = 6 + R.random() * 5; d = np.abs((x - X - np.sin(y / 300 + i) * 9 + w / 2) % w - w / 2) / r; m = d < 1; k = z * .1 + np.sqrt(np.maximum(0, 1 - d * d)) * .016 + (np.abs((y + i * 47) % 190 - 95) < 5) * .004; m &= k > H; H[m] = k[m]; C[m] = (melange(['#4a4a1c', '#8a8436', '#b8a85a'], n01(h, w, 30, 2, .5, 1, .1)) * (.35 + .75 * z))[m]
    for i in range(520):  # longues feuilles retombantes
        l = R.uniform(150, 300); X = R.random() * w; Y = R.random() * h * 1.1; s = R.choice([-1, 1]); z = i / 520 * .1 + .015; t = np.linspace(0, 1, 60); cx = X + s * l * .8 * t; cy = Y - l * .75 * np.sin(t * 2.5) * .7 + t * t * l * .5; la = 15 * np.sin(np.pi * np.clip(t * .93 + .05, 0, 1)) ** .7; c = melange(['#3e4a18', '#6f7c2c', '#a39a48', '#c8b468'], np.array([[R.random() * .8 + z]]))[0, 0]
        for a, b, q, tt in zip(cx, cy, la, t):
            rr = int(q) + 1; iy = np.arange(int(b) - rr, int(b) + rr + 1); ix = np.arange(int(a) - rr, int(a) + rr + 1); ok = (iy >= 0) & (iy < h); iy = iy[ok]
            if not len(iy): continue
            g = np.ix_(iy, ix % w); dd = np.hypot(iy[:, None] - b, (ix[None] - a)); m = dd < q; k = z + .012 * np.sin(tt * 3) - .008 * np.exp(-(dd / 2.5) ** 2) + .002 * dd / q; m &= k >= H[g] - .004; o = H[g]; o[m] = k[m]; H[g] = o; o = C[g]; o[m] = c * (.45 + 6 * z) * (.85 + .3 * dd[m] / max(q, 1))[:, None]; C[g] = o
    for i in range(16):  # épis
        X, Y = R.integers(w), R.integers(160, h - 200); yy, xx = np.mgrid[-76:77, -30:31]; d = (xx / 23) ** 2 + (yy / 70) ** 2; g = np.ix_((np.arange(153) + Y - 76) % h, (np.arange(61) + X - 30) % w); m = d < 1; gr = np.abs(np.sin(xx * .42)) * np.abs(np.sin(yy * .36 + (xx // 7) % 2)); k = .12 + np.sqrt(np.maximum(0, 1 - d)) * .035 + gr * .006; o = H[g]; o[m] = k[m]; H[g] = o; o = C[g]; o[m] = (teinte('#e2a52a') * (.45 + .75 * gr[..., None]))[m]; C[g] = o
        m = (d < 1.5) & (yy > 6 + np.abs(xx) * .9 - 10); o = H[g]; o[m] = .15 - .001 * np.abs(xx[m]) + .0; H[g] = o; o = C[g]; o[m] = (melange(['#5c6a24', '#a4a454'], np.abs(np.sin(xx * .3)) * 1.))[m]; C[g] = o
    C = C * (1 - .72 * bas(h, .5))[..., None]; sauve('maism', flou(H, .9), C, ao=.6, force=.6, arete=.3)
    s = W; t = n01(s, s, 8, 7, .6); H = (t - .5) * .06; d, N = cellules(s, s, 900, 1); mo = lisse(.5, .75, n01(s, s, 9, 4)); H += mo * np.clip(d / 16, 0, 1) * alea(N, .0, .022); C = melange(['#2c1c10', '#523722', '#7c5838', '#977149'], n01(s, s, 22, 6) * .7 + t * .3); S, NS, V = grains(s, s, 900, 24, 66, feuille(.05, False, .2), .3); m = NS > 0; H[m] += .008 + S[m] * .01; C[m] = melange(['#7c6a30', '#b89a50', '#dcc482'], alea(NS))[m]; sauve('maiss', H, C, ao=.9)

def hopital():
    h, w = MH, W; y, x = grille(h, w); yb = 576; hp = y < yb; us = n01(h, w, 5, 6, .55); ec = lisse(.6, .612, us) * hp; bo = np.clip(flou(ec, 7) * 2, 0, 1) * (1 - ec); H = np.where(hp, (n01(h, w, 30, 4) - .5) * .004 + (1 - ec) * .006 + bo * .007, 0); f = fissures(h, w, 14, 2.2, .5) * hp; H -= f * .006
    C = melange(['#a9ac98', '#c6c8b4', '#d9dac8'], n01(h, w, 6, 6)); C = pose(C, ec, melange(['#6f6554', '#978b74', '#aea28a'], n01(h, w, 24, 5))); br = lisse(.7, .71, us) * hp; C = pose(C, br, '#7c4430'); H -= br * .008; C = C * (1 - .7 * f[..., None]); C = pose(C, coule(h, w, 30) * .6, '#4a3c20'); C = pose(C, lisse(.55, .8, n01(h, w, 4, 5)) * .5, '#5e563a'); C = pose(C, lisse(160, 0, y) * lisse(.4, .6, n01(h, w, 16, 5)) * .8, '#1c1e14')
    T = 96; a = x % T; b = (y - yb) % T; N = (x // T).astype(int) + 16 * np.clip((y - yb) // T, 0, 5).astype(int); e = np.minimum(np.minimum(a, T - a), np.minimum(b, T - b)); k = lisse(2, 9, e); ma = (R.random(96) < .1)[N]; cs = (R.random(96) < .16)[N]; CT = melange(['#4c7a6a', '#6b9a88', '#8ab8a4'], alea(N) * .7 + n01(h, w, 40, 3) * .3); CT = pose(CT, 1 - k, '#2c2c22'); HT = k * .014 + k * ((a / T - .5) * alea(N, -.006, .006) + (b / T - .5) * alea(N, -.006, .006)); d2, _ = cellules(h, w, 300, 1); fc = cs * np.clip(1 - d2 / 2, 0, 1) * k; CT *= (1 - .8 * fc)[..., None]; HT -= fc * .004; CT = np.where(ma[..., None], melange(['#4e4636', '#7c705a'], n01(h, w, 40, 5)), CT); HT = np.where(ma, (n01(h, w, 40, 4)) * .006, HT)
    C = np.where(hp[..., None], C, CT); H = np.where(hp, H, HT); li = bosse(h, w, -99, yb - 30, w + 99, yb + 4, 8); H += li * .02; C = pose(C, li > 0, melange(['#4a201a', '#6e3228'], n01(h, w, 20, 4))); sg = lisse(.3, .5, us) ; C = pose(C, lisse(.5, .78, n01(h, w, 7, 6) + bas(h, .25) * .22) * .6, '#1f1c10'); C = pose(C, coule(h, w, 22) * (y > yb - 30) * .5, '#5a2c14'); sauve('hopitalm', H, C, arete=.7)
    s = W; y, x = grille(s, s); T = 192; i = (x // T).astype(int); j = (y // T).astype(int); N = i + j * 8; a = x % T; b = y % T; e = np.minimum(np.minimum(a, T - a), np.minimum(b, T - b)); k = lisse(1, 6, e); C = np.where(((i + j) % 2)[..., None] == 0, melange(['#9a9c88', '#c2c4b0'], n01(s, s, 9, 6) * .6 + alea(N) * .4), melange(['#26403c', '#426058'], n01(s, s, 9, 6) * .6 + alea(N) * .4)); H = k * .007 + k * ((a / T - .5) * alea(N, -.007, .007) + (b / T - .5) * alea(N, -.007, .007)); f = fissures(s, s, 46, 2.2, .5); H -= f * .005; C = pose(C * (1 - .7 * f[..., None]), 1 - k, '#1b1a12'); m = (R.random(64) < .06)[N]; C = np.where(m[..., None], melange(['#3a3428', '#6c6250'], n01(s, s, 40, 5)), C); H = np.where(m, n01(s, s, 40, 4) * .005 - .006, H); C = pose(C, lisse(.5, .75, n01(s, s, 5, 6)) * .7, '#1e1a0e'); C = pose(C, (n01(s, s, 160, 2, .5, .06, 1) > .76) * .4, '#14120a'); sauve('hopitals', H, C, arete=.7)
    T = 768; a = x % T; b = y % T; e = np.minimum(np.minimum(a, T - a), np.minimum(b, T - b)); N = (x // T).astype(int) + 2 * (y // T).astype(int); ba = lisse(20, 16, e); tr = lisse(.75, .8, n01(s, s, 110, 2)) * (1 - ba); H = ba * .02 - tr * .006 + n01(s, s, 4, 3) * .01; C = melange(['#8c8c7c', '#aeae9c'], n01(s, s, 12, 5) * .6 + alea(N) * .4) * (1 - .6 * tr[..., None]); ta = n01(s, s, 3, 5, .55); C = pose(C, lisse(.55, .75, ta) * .7, '#5a4420'); C = pose(C, lisse(.03, .0, np.abs(ta - .6)) * .6, '#3c2a10'); C = pose(C, ba, '#4c4e48'); sauve('hopitalp', H, C)

def objets():
    """le grain des objets, 1 m : rouge = bois, vert = pierre et terre, bleu = rayures du métal"""
    s = 512; y, x = grille(s, s); n = n01(s, s, 3, 4, .5, 1, .4); b = (np.sin((x + n * 190) * 2 * np.pi * 9 / s) * .5 + .5) ** 2 * .45 + n01(s, s, 70, 3, .6, 1, .05) * .6; g = n01(s, s, 6, 6) * .6 + n01(s, s, 60, 3) * .4; m = n01(s, s, 5, 5) * .6 + n01(s, s, 120, 2, .5, 1, .04) * .4
    Image.fromarray((np.clip(np.stack([b, g, m], -1), 0, 1) * 255).astype(np.uint8)).save(os.path.join(SORTIE, 'objets.webp'), quality=82, method=6)

if __name__ == '__main__':
    for n in sys.argv[1:] or 'catacombes foret glaces feu usine neant pyramide manoir mais hopital objets'.split(): R = np.random.default_rng(sum(map(ord, n))); globals()[n](); print(n, 'fait')
