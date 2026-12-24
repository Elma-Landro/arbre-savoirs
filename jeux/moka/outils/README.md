# Modifier une voix

Les commandes partent du dossier qui contient `index.html`. Elles utilisent un dossier de travail voisin, `../atelier-moka`. Choisir un dossier vide pour la première extraction.

## Utiliser un enregistrement personnel

L’outil [voix.py](voix.py) emploie la bibliothèque standard de Python 3. Il extrait les textes et les MP3 sans exécuter le JavaScript.

```sh
python3 outils/voix.py extraire ../atelier-moka
```

1. Ouvrir `../atelier-moka/dialogues.json`. Chaque identifiant correspond à une paire formée du texte et du numéro de voix. Les numéros 8, 9 et 10 désignent Moka, Papa et Maman. Les autres numéros utilisent la narration.
2. Modifier par exemple le texte de `demande` en gardant son identifiant. Remplacer `../atelier-moka/mp3/demande.mp3` par un enregistrement de la nouvelle phrase ou utiliser la synthèse facultative ci-dessous.
3. Dans les deux dernières aventures, [autres8.js](../autres8.js) retrouve le son par locuteur et par texte. Le menu utilise les titres de [moka.js](../moka.js). Modifier aussi la phrase dans le fichier correspondant, ponctuation comprise. Le matin, les répliques sont appelées par identifiant depuis les scripts du jeu, notamment [jour.js](../jour.js), [matin.js](../matin.js), [tour8.js](../tour8.js) et [pouvoir.js](../pouvoir.js).

Pour réintégrer les changements, exécuter la commande suivante.

```sh
python3 outils/voix.py integrer ../atelier-moka
```

Cette commande reconstruit `voix.js` et actualise les répliques de secours dans `lecture.js`. Recharger le jeu et contrôler le texte et la voix avec le bouton Réécouter. Conserver ces deux fichiers ensemble dans Git, ainsi que les éventuels changements de scénario. Le dossier de travail reste à part.

## Retrouver les voix de la tour

[dialogues-tour.json](dialogues-tour.json) conserve les 29 répliques créées ou modifiées pour la septième version. Ce sous-ensemble sert de repère quand on cherche une phrase. Pour travailler sur le jeu entier, extraire le répertoire complet avec la commande ci-dessus. Les ajustements phonétiques de `dire.py` agissent uniquement sur la synthèse. Les sous-titres gardent leur orthographe.

[dialogues-v9.json](dialogues-v9.json) réunit les 18 prises de la neuvième version, dont la question complète au moment du choix, le lait, la barre et les six quantités de briques. Elles utilisent les réglages de la version 7. Le répertoire complet contient 235 prises. En cas de changement volontaire de consigne, mettre à jour le relevé correspondant pour `verifier.py`.

## Générer une nouvelle prise avec Piper

Cette étape facultative utilise [dire.py](dire.py). L’environnement testé sous Linux comprend Python 3.12 et FFmpeg 7.1 avec l’encodeur `libmp3lame`. Après avoir installé FFmpeg, créer un environnement Python séparé.

```sh
python3 -m venv ../env-moka
. ../env-moka/bin/activate
python -m pip install piper-tts==1.9.2 onnxruntime==1.32.0 numpy==2.3.5
```

Placer les deux paires de fichiers dans `../modeles-moka`. Les fichiers sont distribués séparément du jeu.

| Modèle | Fichiers |
| --- | --- |
| [SIWIS, Moka et narration](https://huggingface.co/rhasspy/piper-voices/tree/main/fr/fr_FR/siwis/medium) | `fr_FR-siwis-medium.onnx` et `fr_FR-siwis-medium.onnx.json` |
| [UPMC, Papa et Maman](https://huggingface.co/rhasspy/piper-voices/tree/main/fr/fr_FR/upmc/medium) | `fr_FR-upmc-medium.onnx` et `fr_FR-upmc-medium.onnx.json` |

La commande suivante remplace uniquement la prise de `demande` dans le dossier de travail. Ajouter d’autres identifiants séparés par des espaces pour générer plusieurs répliques en une fois.

```sh
python outils/dire.py ../atelier-moka ../modeles-moka demande
```

Écouter la prise avant de lancer `integrer`. La hauteur, le débit et les niveaux sonores sont réglés dans la fonction `dire`. Les [crédits des voix](../credits-voix.txt) indiquent les sources et les licences des corpus.
