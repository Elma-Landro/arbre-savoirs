"""Générer les MP3 sélectionnés avec les deux modèles français de Piper."""
import argparse
from functools import lru_cache
import json
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory

import numpy as np
import onnxruntime as ort
from piper_tts import PiperConfig, PiperVoice, SynthesisConfig

from voix import verifier


@lru_cache(maxsize=2)
def charger(dossier, nom):
    fichier = dossier / f"fr_FR-{nom}-medium.onnx"
    config = fichier.with_suffix(".onnx.json")
    options = ort.SessionOptions()
    options.inter_op_num_threads = 1
    options.intra_op_num_threads = 3
    options.add_session_config_entry("session.intra_op.allow_spinning", "0")
    return PiperVoice(
        config=PiperConfig.from_dict(json.loads(config.read_text(encoding="utf-8"))),
        session=ort.InferenceSession(str(fichier), sess_options=options,
                                     providers=["CPUExecutionProvider"]),
    )


def dire(texte, role, sortie, modeles):
    texte = re.sub(r"\s+", " ", texte.replace("’", "'").replace("…", ", ")).strip()
    texte = re.sub(r"\s+([!?,.])", r"\1", texte)
    texte = re.sub(r",([.!?])", r"\1", texte)
    if texte[-1] not in ".!?":
        texte += "."
    # Ajuster la prononciation du jeu de briques sans altérer le texte affiché.
    texte = texte.replace("en bas et glisse-la", "en bas, et glisse-la")
    texte = texte.replace("habille-toi", "habille toi")
    texte = texte.replace("La flèche ronde fait", "La flèche ronde, fait")
    texte = re.sub(r"\bbriques (?=en plus|à ma tour|après le petit déjeuner)", "brique ", texte)
    texte = re.sub(r"\bbrique (de|en) plus(?=[,!])", r"brique \1 plusse", texte)
    nom, personne, duree, hauteur = {
        8: ("siwis", None, 1.22, 1.185),
        9: ("upmc", 1, 1.08, 1.00),
        10: ("upmc", 0, 1.09, 1.03),
    }.get(role, ("siwis", None, 1.08, 1.0))
    modele = charger(modeles, nom)
    config = SynthesisConfig(speaker_id=personne, length_scale=duree, noise_scale=.55,
                             noise_w_scale=.40, sentence_silence=0.0)
    sr = modele.config.sample_rate
    morceaux = [np.zeros(int(sr * .07), dtype="float32")]
    for partie in modele.synthesize(texte, config):
        x = partie.audio_float_array
        utiles = np.where(np.abs(x) > .012)[0]
        if len(utiles):
            x = x[max(0, int(utiles[0]) - int(.069 * sr)):int(utiles[-1]) + int(.115 * sr)]
            morceaux.extend([x, np.zeros(int(sr * .23), dtype="float32")])
    if len(morceaux) < 2:
        raise ValueError(f"Aucun son pour {texte}")
    morceaux[-1] = np.zeros(int(sr * .074), dtype="float32")
    donnees = np.concatenate(morceaux).astype("<f4")
    rms = np.sqrt(np.mean(donnees * donnees))
    donnees *= min(2.5, .127 / max(.01, rms))
    filtre = (f"highpass=f=80,lowpass=f=9200,asetrate={round(sr * hauteur)},"
              "aresample=24000,alimiter=limit=0.87:attack=4:release=65:level=false:latency=true")
    commande = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-f", "f32le",
                "-ar", str(sr), "-ac", "1", "-i", "pipe:0", "-af", filtre,
                "-c:a", "libmp3lame", "-b:a", "80k", "-f", "mp3"]
    # Garder la prise précédente jusqu’à la fin de l’encodage.
    with TemporaryDirectory(dir=sortie.parent) as dossier:
        prise = Path(dossier) / "prise.mp3"
        subprocess.run([*commande, str(prise)], input=donnees.tobytes(), check=True)
        if not prise.stat().st_size:
            raise ValueError(f"Prise vide pour {texte}")
        prise.replace(sortie)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dossier", type=Path, help="Dossier créé par voix.py extraire")
    parser.add_argument("modeles", type=Path, help="Dossier des modèles ONNX et JSON")
    parser.add_argument("cles", nargs="+", help="Identifiants à régénérer, par exemple demande")
    args = parser.parse_args()
    lignes = json.loads((args.dossier / "dialogues.json").read_text(encoding="utf-8"))
    for cle in args.cles:
        verifier(cle, lignes[cle])
        dire(*lignes[cle], args.dossier / "mp3" / f"{cle}.mp3", args.modeles)
        print(f"Réplique prête — {cle}")


if __name__ == "__main__":
    main()
