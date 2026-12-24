#!/usr/bin/env python3
"""Éditer les scripts et styles de la distribution publiée de la vallée."""
import argparse
import hashlib
import re
import shutil
import sys
import tempfile
from pathlib import Path


# On ne sélectionne que les balises simples. Les pistes audio et les données
# de la Fabrique ont un attribut type et restent en place dans le HTML.
BLOC = re.compile(rb"<(style|script)>(.*?)</\1>", re.S)
JEU = ["statut.css", "attente.js", "jeu.css", "jeu.js", "demarrage.js"]
PAGES = {
    "index.html": ("web", JEU),
    "La-vallee-Android.html": ("android", JEU),
    "Fabrique.html": ("fabrique", ["fabrique.js"]),
}
CSS = Path("fabrique/fabrique.css")


def empreinte(data):
    return hashlib.sha256(data).hexdigest()


def traiter(dist, atelier, sortie=None):
    """Extraire les blocs ou les remplacer dans une nouvelle distribution."""
    if sortie:
        cle_css = atelier / CSS.with_suffix(".sha256")
        if cle_css.read_text().strip() != empreinte((dist / CSS.name).read_bytes()):
            raise ValueError("fabrique.css a changé depuis l’extraction.")
        shutil.copytree(dist, sortie)
    for page, (dossier, noms) in PAGES.items():
        html = (dist / page).read_bytes()
        blocs = list(BLOC.finditer(html))
        if len(blocs) != len(noms):
            raise ValueError(f"{page} a changé de structure. Vérifier la liste des blocs.")
        dossier = atelier / dossier
        temoin = dossier / "origine.sha256"
        if sortie:
            if temoin.read_text().strip() != empreinte(html):
                raise ValueError(f"{page} a changé depuis l’extraction. Repartir de la même version.")
        else:
            dossier.mkdir()
            temoin.write_text(empreinte(html) + "\n")
        morceaux = []
        debut = 0
        for match, nom in zip(blocs, noms):
            fichier = dossier / nom
            tag = match[1]
            if tag != (b"style" if nom.endswith(".css") else b"script"):
                raise ValueError(f"Ordre inattendu des blocs dans {page}.")
            if sortie:
                contenu = fichier.read_bytes()
                contenu.decode("utf-8")
                if re.search(rb"</" + tag + rb"\b", contenu, re.I):
                    raise ValueError(f"Balise fermante non échappée dans {fichier}.")
                morceaux.extend((html[debut:match.start(2)], contenu))
                debut = match.end(2)
            else:
                fichier.write_bytes(match[2])
        if sortie:
            morceaux.append(html[debut:])
            (sortie / page).write_bytes(b"".join(morceaux))
    if sortie:
        style = (atelier / CSS).read_bytes()
        style.decode("utf-8")
        (sortie / CSS.name).write_bytes(style)
    else:
        shutil.copyfile(dist / CSS.name, atelier / CSS)
        cle_css = atelier / CSS.with_suffix(".sha256")
        cle_css.write_text(empreinte((dist / CSS.name).read_bytes()) + "\n")


def verifier(dist):
    with tempfile.TemporaryDirectory() as temporaire:
        atelier = Path(temporaire)
        copie = atelier / "copie"
        traiter(dist, atelier)
        traiter(dist, atelier, copie)
        def fichiers(racine):
            return {p.relative_to(racine) for p in racine.rglob("*") if p.is_file()}
        liste = fichiers(dist)
        if liste != fichiers(copie):
            raise ValueError("La liste des fichiers a changé.")
        for nom in sorted(liste):
            if (dist / nom).read_bytes() != (copie / nom).read_bytes():
                raise ValueError(f"Différence dans {nom}.")
        print(f"{len(liste)} fichiers identiques à l’octet près après extraction et assemblage.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dist", type=Path, default=Path(__file__).resolve().parents[1] / "dist")
    sous = parser.add_subparsers(dest="action", required=True)
    sous.add_parser("verifier", help="contrôler l’aller-retour dans un dossier temporaire")
    extraire = sous.add_parser("extraire", help="créer un atelier")
    assembler = sous.add_parser("assembler", help="créer une copie jouable à partir de l’atelier")
    for commande in (extraire, assembler):
        commande.add_argument("atelier", type=Path)
    assembler.add_argument("sortie", type=Path)
    args = parser.parse_args()
    dist = args.dist.resolve()
    if args.action == "verifier":
        verifier(dist)
        return
    atelier = args.atelier.resolve()
    if dist == atelier or dist in atelier.parents:
        parser.error("Choisir un atelier hors de la distribution.")
    sortie = args.sortie.resolve() if args.action == "assembler" else None
    cible = sortie or atelier
    if dist in cible.parents or cible.exists():
        parser.error(f"Choisir un nouveau répertoire hors de la distribution. Cible reçue — {cible}")
    if not sortie:
        atelier.mkdir(parents=True)
    traiter(dist, atelier, sortie)
    print(f"Dossier créé — {cible}")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError) as erreur:
        sys.exit(f"Échec — {erreur}")
