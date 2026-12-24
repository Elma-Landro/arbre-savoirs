"""Extraire ou réintégrer les voix de Moka. Python standard, sans réseau."""
import argparse
import base64
import json
import re
from shutil import copy2
from tempfile import TemporaryDirectory
from pathlib import Path

RACINE = Path(__file__).resolve().parents[1]
PISTES = RACINE / "voix.js"
LECTURE = RACINE / "lecture.js"


def lire_table(fichier, repere):
    """Séparer les données JSON du code sans exécuter le JavaScript."""
    source = fichier.read_bytes().decode("utf-8")
    debut = source.index("{", source.index(repere) + len(repere))
    donnees, fin = json.JSONDecoder().raw_decode(source, debut)
    if source[fin] != ";" or not isinstance(donnees, dict):
        raise ValueError(f"Structure inattendue dans {fichier.name}")

    def remplacer(table):
        contenu = json.dumps(table, ensure_ascii=False, separators=(",", ":"))
        return (source[:debut] + contenu + source[fin:]).encode("utf-8")

    return donnees, remplacer


def verifier(cle, ligne):
    if not re.fullmatch(r"[a-zA-Z0-9_-]+", cle):
        raise ValueError(f"Identifiant incorrect {cle!r}")
    if not (isinstance(ligne, list) and len(ligne) == 2 and
            isinstance(ligne[0], str) and ligne[0].strip() and
            isinstance(ligne[1], int)):
        raise ValueError(f"Texte ou rôle incorrect pour {cle}")


def mettre_a_jour(pistes, secours):
    """Préparer les deux fichiers avant le premier remplacement."""
    with TemporaryDirectory(dir=RACINE) as dossier:
        base = Path(dossier)
        for cible, contenu in ((PISTES, pistes), (LECTURE, secours)):
            # Le renommage seul peut réussir même sur un fichier en lecture seule.
            if not cible.stat().st_mode & 0o222:
                raise PermissionError(f"Fichier en lecture seule : {cible.name}")
            pret = base / cible.name
            pret.write_bytes(contenu)
            pret.chmod(cible.stat().st_mode & 0o777)
        original = base / "voix.avant"
        copy2(PISTES, original)
        (base / PISTES.name).replace(PISTES)
        try:
            (base / LECTURE.name).replace(LECTURE)
        except OSError:
            original.replace(PISTES)
            raise


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["extraire", "integrer"])
    parser.add_argument("dossier", type=Path, help="Dossier de travail des dialogues")
    args = parser.parse_args()
    base = args.dossier
    dialogues = base / "dialogues.json"
    sons = base / "mp3"
    pistes, encoder_pistes = lire_table(PISTES, "const REPLIQUES=")
    repli, encoder_repli = lire_table(LECTURE, "? REPLIQUES :")
    if args.action == "extraire":
        lignes = {cle: piste[:2] for cle, piste in pistes.items()}
        if lignes != repli:
            raise ValueError("Textes différents dans voix.js et lecture.js")
        if base.exists() and any(base.iterdir()):
            raise ValueError("Choisir un nouveau dossier pour préserver les modifications.")
        sons.mkdir(parents=True)
        for cle, ligne in lignes.items():
            verifier(cle, ligne)
            audio = base64.b64decode(pistes[cle][2], validate=True)
            (sons / f"{cle}.mp3").write_bytes(audio)
        texte = json.dumps(lignes, ensure_ascii=False, indent=2)
        dialogues.write_text(texte + "\n", encoding="utf-8")
        print(f"{len(lignes)} répliques extraites dans {base}")
        return

    lignes = json.loads(dialogues.read_text(encoding="utf-8"))
    absentes = pistes.keys() - lignes.keys()
    if absentes:
        raise ValueError(f"Identifiants manquants dans les dialogues {sorted(absentes)}")
    resultat = {}
    for cle, ligne in lignes.items():
        verifier(cle, ligne)
        audio = (sons / f"{cle}.mp3").read_bytes()
        if not (audio.startswith(b"ID3") or
                (len(audio) >= 2 and audio[0] == 255 and audio[1] & 224 == 224)):
            raise ValueError(f"En-tête MP3 absent pour {cle}")
        resultat[cle] = [*ligne, base64.b64encode(audio).decode("ascii")]
    paquet = encoder_pistes(resultat)
    secours = encoder_repli(lignes)
    mettre_a_jour(paquet, secours)
    print(f"{len(resultat)} répliques intégrées dans voix.js et lecture.js")


if __name__ == "__main__":
    main()
