#!/usr/bin/env python3
"""Fabrique les pages que Google peut lire : jeux/, en/ et sitemap.xml, à partir de textes.py et textes2.py.
Ajouter un jeu : une entrée dans textes.py, deux images jeux/images/<id>-fr.jpg et <id>-en.jpg (1200x675), puis
  python3 outils/pages-jeux/construire.py
Ne modifie pas les fichiers fabriqués à la main, ils sont réécrits à chaque fois."""
import json, os, sys
from html import escape as h
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from textes import JEUX
from textes2 import JEUX2
JEUX = JEUX + JEUX2
RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = "https://pixelpause.fr"
CSS = 1  # à augmenter quand jeux/pages.css change
T = {
 "fr": {"hub": "/jeux/", "accueil": "/", "tous": "Tous les jeux", "autre": "English", "jouer": "Jouer gratuitement", "sous": "Gratuit · dans le navigateur · compte facultatif",
        "regle": "Comment jouer", "modes": "Les façons de jouer", "faq": "Questions fréquentes", "suite": "D'autres jeux à essayer", "conf": "Confidentialité", "conf_u": "/confidentialite.html",
        "salon_h": "Jouer entre potes", "salon": "Ouvre l'onglet Salon, crée un salon et donne le code à 3 chiffres à tes amis. Chacun joue sur son ordinateur ou son téléphone, sans rien installer.",
        "hub_t": "Jeux gratuits en ligne, seul ou entre potes", "hub_d": "Des jeux gratuits à lancer dans le navigateur, sans rien installer : réflexes, frappe au clavier, puzzle, parking et Memory. Seul, à deux ou en salon.",
        "hub_i": "Voici les jeux expliqués un par un, avec leurs règles et leurs modes. Tous se jouent gratuitement dans le navigateur, seul, à deux sur le même écran ou en salon avec un code.",
        "hub_l": "Voir tous les jeux du site", "fiche": "Règles et modes", "pied": "Pixel Pause, fait à Arcueil"},
 "en": {"hub": "/en/", "accueil": "/?lang=en", "tous": "All games", "autre": "Français", "jouer": "Play for free", "sous": "Free · in your browser · account optional",
        "regle": "How to play", "modes": "Ways to play", "faq": "Common questions", "suite": "More games to try", "conf": "Privacy (in French)", "conf_u": "/confidentialite.html",
        "salon_h": "Play with friends", "salon": "Open the Room tab, create a room and give your friends the 3-digit code. Everyone plays on their own computer or phone, with nothing to install.",
        "hub_t": "Free Online Games, Solo or With Friends", "hub_d": "Free games to play right in your browser, nothing to install: reflexes, typing, puzzles, parking and Memory. Solo, 2 players or online with friends.",
        "hub_i": "Here are the games explained one by one, with their rules and modes. They are all free to play in your browser: solo, two on the same screen, or online in a room with a code.",
        "hub_l": "See every game on the site", "fiche": "Rules and modes", "pied": "Pixel Pause, made in Arcueil, France"},
}
def adresse(j, l): return ("/jeux/" if l == "fr" else "/en/games/") + j[l]["slug"] + "/"
def partie(j, l): return ("/#" if l == "fr" else "/?lang=en#") + j["id"]
def image(j, l): return j.get("img") or f"/jeux/images/{j['id']}-{l}.jpg"
def taille(j): return (640, 360) if j.get("img") else (1200, 675)
def langues(j): return [l for l in ("fr", "en") if l in j]

# garde la provenance (Google, un autre site…) pour les statistiques : track.js la lit quand le joueur lance un jeu
PROV = "<script>try{var r=document.referrer;if(r&&new URL(r).hostname!==location.hostname)sessionStorage.setItem('pp-ref',r)}catch(e){}</script>"
ICONE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%235b8cff'/%3E%3Cpath d='M10 9h5a4 4 0 010 8h-2v6h-3z' fill='%23fff'/%3E%3C/svg%3E"

def page(l, chemins, titre, desc, img, alt, donnees, corps, dim=(1200, 675)):
    t = T[l]; o = "en" if l == "fr" else "fr"
    alts = "\n".join(f'<link rel="alternate" hreflang="{x}" href="{SITE}{chemins[x]}">' for x in chemins) + f'\n<link rel="alternate" hreflang="x-default" href="{SITE}{chemins["en"]}">' if len(chemins) > 1 else ""
    ld = json.dumps({"@context": "https://schema.org", "@graph": donnees}, ensure_ascii=False).replace("<", "\\u003c")
    return f'''<!doctype html>
<html lang="{l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{h(titre)} | Pixel Pause</title>
<meta name="description" content="{h(desc)}">
<link rel="canonical" href="{SITE}{chemins[l]}">
{alts}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Pixel Pause">
<meta property="og:locale" content="{'fr_FR' if l == 'fr' else 'en_US'}">
<meta property="og:title" content="{h(titre)}">
<meta property="og:description" content="{h(desc)}">
<meta property="og:url" content="{SITE}{chemins[l]}">
<meta property="og:image" content="{SITE}{img}">
<meta property="og:image:width" content="{dim[0]}">
<meta property="og:image:height" content="{dim[1]}">
<meta property="og:image:alt" content="{h(alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f1ece2">
<link rel="icon" href="{ICONE}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&amp;family=Inter+Tight:wght@400;600;700&amp;display=swap" rel="stylesheet">
<link rel="stylesheet" href="/jeux/pages.css?v={CSS}">
<script type="application/ld+json">{ld}</script>
{PROV}
</head>
<body>
<header><div class="w"><a class="logo" href="{h(t['accueil'])}">Pixel Pause<span>.</span></a><nav><a href="{t['hub']}">{t['tous']}</a><a href="{chemins.get(o, T[o]['hub'])}" lang="{o}" hreflang="{o}">{t['autre']}</a></nav></div></header>
<main class="w">
{corps}
</main>
<footer><div class="w"><span>{t['pied']}</span><a href="{t['conf_u']}">{t['conf']}</a></div></footer>
</body>
</html>
'''
def cartes(l, sauf=None):
    liste = [j for j in JEUX if l in j]
    if sauf:  # les 4 suivants dans la liste : chaque page reçoit des liens
        i = liste.index(sauf); liste = (liste[i + 1:] + liste[:i])[:4]
    return '<ul class="cartes">' + "".join(
        f'<li><a href="{adresse(j, l)}"><img src="{image(j, l)}" width="{taille(j)[0]}" height="{taille(j)[1]}" loading="lazy" alt=""><b>{h(j[l]["nom"])}</b><span>{h(j[l]["carte"])}</span></a></li>'
        for j in liste) + "</ul>"
def dl(paires): return "<dl>" + "".join(f"<div><dt>{h(a)}</dt><dd>{h(b[0].upper() + b[1:])}</dd></div>" for a, b in paires) + "</dl>"

def page_jeu(j, l):
    g = j[l]; t = T[l]; ch = {x: adresse(j, x) for x in langues(j)}; url = SITE + ch[l]
    donnees = [
        {"@type": "VideoGame", "@id": url + "#jeu", "name": g["nom"], "url": url, "description": g["desc"], "image": SITE + image(j, l), "genre": j["genre"], "inLanguage": l,
         "gamePlatform": "Web browser", "applicationCategory": "Game", "operatingSystem": "Any", "playMode": ["SinglePlayer", "MultiPlayer", "CoOp"] if j.get("coop") else ["SinglePlayer", "MultiPlayer"],
         "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR"}, "publisher": {"@type": "Organization", "name": "Pixel Pause", "url": SITE + "/"}},
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": t["tous"], "item": SITE + t["hub"]}, {"@type": "ListItem", "position": 2, "name": g["nom"], "item": url}]}]
    corps = f'''<p class="fil"><a href="{t['hub']}">{t['tous']}</a> / {h(g['nom'])}</p>
<section class="haut">
<div><h1>{h(g['nom'])}</h1>
<p class="intro">{h(g['intro'])}</p>
<a class="jouer" href="{h(partie(j, l))}">{t['jouer']}</a>
<p class="sous">{t['sous']}</p></div>
<a class="vue" href="{h(partie(j, l))}" tabindex="-1"><img src="{image(j, l)}" width="{taille(j)[0]}" height="{taille(j)[1]}" fetchpriority="high" alt="{h(g['alt'])}"></a>
</section>
<section class="deux">
<div><h2>{t['regle']}</h2>
{"".join(f"<p>{h(p)}</p>" for p in g['regle'])}</div>
<div><h2>{t['salon_h']}</h2>
<p>{h(t['salon'])}</p></div>
</section>
<section><h2>{t['modes']}</h2>
{dl(g['modes'])}</section>
<section><h2>{h(g['h_liste'])}</h2>
{dl(g['liste'])}</section>
<section class="faq"><h2>{t['faq']}</h2>
{"".join(f"<h3>{h(q)}</h3><p>{h(r)}</p>" for q, r in g['faq'])}
<a class="jouer" href="{h(partie(j, l))}">{t['jouer']}</a></section>
<section><h2>{t['suite']}</h2>
{cartes(l, j)}</section>'''
    return page(l, ch, g["titre"], g["desc"], image(j, l), g["alt"], donnees, corps, taille(j))

def page_hub(l):
    t = T[l]; ch = {x: T[x]["hub"] for x in ("fr", "en")}
    donnees = [{"@type": "CollectionPage", "name": t["hub_t"], "url": SITE + ch[l], "inLanguage": l, "mainEntity": {"@type": "ItemList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": j[l]["nom"], "url": SITE + adresse(j, l)} for i, j in enumerate([j for j in JEUX if l in j])]}}]
    corps = f'''<h1>{h(t['hub_t'])}</h1>
<p class="intro">{h(t['hub_i'])}</p>
{cartes(l)}
<p><a class="jouer" href="{h(t['accueil'])}">{t['hub_l']}</a></p>'''
    return page(l, ch, t["hub_t"], t["hub_d"], image(JEUX[4], l), JEUX[4][l]["alt"], donnees, corps)

def ecrire(chemin, texte):
    p = os.path.join(RACINE, chemin.lstrip("/")); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w", encoding="utf-8").write(texte)

for l in ("fr", "en"): ecrire(T[l]["hub"] + "index.html", page_hub(l))
paires = [{x: T[x]["hub"] for x in ("fr", "en")}]
for j in JEUX:
    for l in langues(j):
        assert os.path.exists(RACINE + image(j, l)), "image manquante : " + image(j, l)
        ecrire(adresse(j, l) + "index.html", page_jeu(j, l))
    paires.append({x: adresse(j, x) for x in langues(j)})
x = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">', f"<url><loc>{SITE}/</loc></url>"]
for p in paires:
    liens = "".join(f'<xhtml:link rel="alternate" hreflang="{k}" href="{SITE}{v}"/>' for k, v in [*p.items(), ("x-default", p["en"])]) if len(p) > 1 else ""
    x += [f"<url><loc>{SITE}{p[l]}</loc>{liens}</url>" for l in p]
ecrire("/sitemap.xml", "\n".join(x + ["</urlset>", ""]))
print(sum(map(len, paires)), "pages et sitemap.xml")
