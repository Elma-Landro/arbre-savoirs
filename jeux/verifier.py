"""Contrôles locaux sans installation, sans modifier les jeux."""
import base64
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

racine = Path(__file__).resolve().parent
vallee = racine / "luciole"
moka = racine / "moka"
web = vallee / "dist"


def verifier(test, message):
    if not test:
        raise SystemExit(message)


def python(*args):
    subprocess.run([sys.executable, *args], check=True)


def comparer(a, b):
    for nom in a:
        verifier(nom.is_file() and nom.read_bytes() == (b / nom.name).read_bytes(), f"Différence dans {nom}")


def verifier_mp3(piste):
    contenu = piste.read_bytes()
    verifier(len(contenu) > 400 and (contenu.startswith(b"ID3") or contenu[:1] == b"\xff"), f"MP3 inattendu dans {piste.name}")


with tempfile.TemporaryDirectory() as dossier:
    temp = Path(dossier)
    python(vallee / "outils/atelier.py", "verifier")
    python(vallee / "outils/atelier.py", "extraire", temp / "code")
    mp3 = sorted((web / "assets/voices/fr").glob("*.mp3"))
    extraits = sorted((web / "examples/sons").glob("*.mp3"))
    android = (web / "La-vallee-Android.html").read_bytes()
    ids = {x.decode("utf-8") for x in re.findall(rb'id="piste-([^"]+)"', android)}
    verifier(len(mp3) == 678 and len(extraits) == 3, "Nombre de voix inattendu dans Luciole")
    enregistrements = re.findall(rb'id="piste-([^"]+)">([^<]+)</script>', android)
    verifier(len(enregistrements) == len(ids), "Une piste embarquée est dupliquée ou absente")
    for nom, bloc in enregistrements:
        son = base64.b64decode(bloc, validate=True)
        verifier(son.startswith(b"\x1a\x45\xdf\xa3") and b"webm" in son[:64], f"Piste autonome incorrecte {nom}")
    verifier(ids == {p.stem for p in mp3 + extraits}, "Les identifiants des pistes autonomes et Web diffèrent")
    verifier((web / "La-poste-de-Pip.pdf").read_bytes().startswith(b"%PDF-"), "Fiches papier manquantes")
    print(f"Luciole · {len(mp3)} voix Web, {len(extraits)} exemples, {len(ids)} pistes autonomes et le PDF.")
    copie = temp / "moka"
    shutil.copytree(moka, copie)
    atelier = temp / "paroles"
    outil = copie / "outils/voix.py"
    python(outil, "extraire", atelier)
    sons = list((atelier / "mp3").glob("*.mp3"))
    verifier(len(sons) == 235, "Nombre de voix inattendu dans Moka")
    # Vérifier les consignes relues lors de la refonte du matin.
    def dialogues(fichier):
        return json.loads(fichier.read_text(encoding="utf-8"))
    textes_moka = dialogues(atelier / "dialogues.json")
    for cle, ligne in dialogues(moka / "outils/dialogues-v9.json").items():
        verifier(textes_moka.get(cle) == ligne, f"Consigne V9 à vérifier dans les voix de Moka ({cle})")
    for p in mp3 + extraits + sons:
        verifier_mp3(p)
    python(outil, "integrer", atelier)
    comparer([moka / "voix.js", moka / "lecture.js"], copie)
    print("Moka · voix.js et lecture.js identiques après réintégration des voix.")
    for pic in moka.glob("*.webp"):
        brut = pic.read_bytes()
        verifier(brut.startswith(b"RIFF") and brut[8:12] == b"WEBP", f"Illustration incorrecte {pic.name}")
    atlas = re.search(r"const artNames\s*=\s*\[([^\]]+)\]", (moka / "moka.js").read_text(encoding="utf-8"))
    verifier(atlas, "Liste des illustrations de Moka absente")
    for image in re.findall(r"""['"]([a-zA-Z0-9_-]+)['"]""", atlas.group(1)):
        verifier((moka / f"{image}.webp").is_file(), f"Illustration manquante {image}.webp")
    textes = "\n".join(f.read_text(encoding="utf-8") for f in moka.glob("*") if f.suffix in (".html",".css",".js") and f.name != "voix.js")
    for nom in re.findall(r'(?:src="|href="|url\()[\x27"]?([\w./-]+\.(?:webp|svg|js|css|ttf))', textes):
        verifier((moka/nom).is_file(), f"Ressource manquante {nom}")
    if shutil.which("node"):
        subprocess.run(["node", moka / "outils/test-rails.cjs"], check=True)
        subprocess.run(["node", moka / "outils/tour.cjs"], check=True)
        subprocess.run(["node", moka / "outils/lecture.cjs"], check=True)
        js = list(moka.glob("*.js")) + list((temp / "code").rglob("*.js"))
        for p in js:
            subprocess.run(["node", "--check", p], check=True)
        print(f"Node.js · syntaxe des {len(js)} scripts vérifiée.")
    else:
        print("Node.js absent. Contrôle de syntaxe JavaScript ignoré.")
print("Contrôles locaux terminés. Pour les gestes et le son, ouvrir les jeux dans un navigateur.")
