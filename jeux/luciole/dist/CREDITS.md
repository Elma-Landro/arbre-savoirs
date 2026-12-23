# Auteurs, sources et droits de réutilisation

## Jeu

Le code original, les textes, les dessins procéduraux, les bruitages générés, les exemples et la documentation sont proposés sous [licence MIT](LICENSE). Conservez le copyright et la licence avec toute copie substantielle. La distribution est signée « Les contributeurs de L’Arbre des Savoirs », millésime 2026.

Mila, Nino, Lou, Pia, Basile, Oria, Lison, Jo, Praline, son veau, Picot et Pip ainsi que leurs lieux et objets sont dessinés par les modules de `src/art/`, `src/scenes/`, `src/world/` et `src/create/`. La nappe, les reflets, les textures et les particules sont calculés localement. Les captures montrent le jeu lui-même. Les droits propres aux éléments intégrés restent applicables.

## Polices embarquées

Les deux fontes WOFF2 latines, fournies sans modification via [Fontsource](https://fontsource.org/), relèvent de la SIL Open Font License 1.1.

| Fichier | Famille et provenance | Licence |
| --- | --- | --- |
| `assets/fonts/dynapuff.woff2` | [DynaPuff](https://github.com/googlefonts/dynapuff), gras 700, The DynaPuff Project Authors, 2021 | [OFL 1.1](licenses/dynapuff-OFL.txt) |
| `assets/fonts/fredoka.woff2` | [Fredoka](https://github.com/hafontia/Fredoka-One), demi-gras 600, The Fredoka Project Authors, 2016 | [OFL 1.1](licenses/fredoka-OFL.txt) |

Conservez ces deux avis si vous redistribuez les fichiers. Les textes de licence figurent aussi en fin de source du fichier autonome.

Le guide PDF emploie également [Noto Sans](https://fonts.google.com/noto/specimen/Noto+Sans), dont seuls les caractères utilisés sont incorporés. [Licence SIL OFL 1.1 et droits](licenses/NotoSans-OFL.txt).

## Narration

Les nouvelles phrases synthétisées et traitées dans `assets/voices/fr/` et `examples/sons/` sont diffusées sous [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fr). Conservez le [crédit détaillé](licenses/voix.txt), un lien vers la licence et indiquez vos modifications.

La voix locale est **fr_FR-siwis-medium**, diffusée par le projet Piper. La [fiche d’origine](https://huggingface.co/rhasspy/piper-voices/blob/main/fr/fr_FR/siwis/medium/MODEL_CARD) décrit le corpus sous CC BY 4.0 et l’affinage depuis la voix anglaise hifi_tts_92 de Cori Samuel (Hi-Fi TTS). [Copie de la fiche](licenses/SIWIS-MODEL-CARD.md).

Junichi Yamagishi, Pierre-Edouard Honnet, Philip Garner et Alexandros Lazaridis, *The SIWIS French Speech Synthesis Database*, University of Edinburgh, 2017, [DOI 10.7488/ds/1705](https://doi.org/10.7488/ds/1705).

Les phrases du jeu et du commentaire de la vidéo de présentation ont été écrites en français et synthétisées hors ligne. Le traitement ajuste le rythme, la hauteur, le niveau et l’encodage. La licence du corpus est celle indiquée par sa fiche. Les poids d’apprentissage et les enregistrements d’origine sont absents de l’archive. Avant de redistribuer un autre modèle, vérifiez ses propres conditions.

## Outils séparés du jeu distribué

- [esbuild](https://github.com/evanw/esbuild) 0.28.2, MIT, assemble le HTML autonome. [Playwright](https://github.com/microsoft/playwright) 1.62.1, Apache 2.0, pilote les tests. [axe-core](https://github.com/dequelabs/axe-core) 4.14.1, MPL 2.0, vérifie des règles d’accessibilité en développement. Les versions sont verrouillées dans `package-lock.json`.
- [Piper](https://github.com/OHF-Voice/piper1-gpl), paquet Python `piper-tts` 1.3.0 sous GPL 3.0 ou ultérieure, et [FFmpeg](https://ffmpeg.org/legal.html), LGPL ou GPL selon la compilation, servent à refaire les voix et à assembler la vidéo de présentation. Voir [le procédé](docs/voix.md).
- Les outils de test et de fabrication, les navigateurs et les modèles sont installés séparément. Le fichier autonome fonctionne sans bibliothèque à charger, compte, clé, service commercial ni accès au micro.
- Une voix française locale du système peut dépanner en cas de problème de décodage. Cette fonction dépend de l’appareil, n’est jamais nécessaire pour finir le jeu et n’est sollicitée que si le navigateur l’identifie comme locale.

Les noms de logiciels cités appartiennent à leurs titulaires. Les références ludiques ont servi de point de départ à la réflexion. Aucun élément graphique ou sonore de ces jeux n’est inclus.
