# L’Arbre des Savoirs · La vallée de Luciole

Treize histoires pour découvrir comment on fabrique, comment on transforme et comment on transporte les choses. Dans *Le courrier de la vallée*, Pip suit une lettre du moulin à papier au train postal.

## Ouvrir le jeu

- **Hors ligne** — télécharger puis ouvrir [La-vallee-Android.html](dist/La-vallee-Android.html) dans un navigateur. Les sons sont intégrés. Ce fichier fonctionne aussi sur ordinateur.
- **Dans le navigateur avec le son à la demande** — lancer la commande ci-dessous depuis le dossier `luciole`, puis ouvrir [la vallée](http://127.0.0.1:8000/). Le jeu fonctionne en local, sans compte ni clé.
- **Pour inventer des histoires** — ouvrir [la Fabrique](http://127.0.0.1:8000/Fabrique.html) avec le même serveur. Garder la copie autonome, les exemples et la feuille de style à leur place.
- **Pour jouer sur papier** — imprimer [les deux fiches de La poste de Pip](dist/La-poste-de-Pip.pdf) au format A4, en recto simple.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Sous Windows, `py -3` peut remplacer `python3`. Arrêter le serveur avec Ctrl+C. Les accès directs [au courrier](http://127.0.0.1:8000/?courrier) et [aux sauvegardes](http://127.0.0.1:8000/?partie) fonctionnent sur cette même adresse.

## Retrouver une partie

La progression est conservée dans le navigateur, pour l’adresse utilisée. Avant de changer d’appareil ou de passer à la copie locale, exporter la partie depuis le carnet des adultes puis l’importer dans la copie choisie. Le dépôt ne contient aucune partie personnelle.

## Modifier le jeu

L’édition conservée est la distribution jouable du 18 décembre 2026. Le code JavaScript est assemblé dans les pages HTML. Les modules de développement d’origine et leur configuration de compilation ne figurent pas dans cette distribution. Le [guide de reprise](outils/README.md) montre comment séparer les scripts et les styles, les modifier et fabriquer une copie depuis les fichiers disponibles.

| Repère | Rôle |
| --- | --- |
| [dist/index.html](dist/index.html) | Version web, carte, ateliers, progression, chargement de la narration |
| [dist/Fabrique.html](dist/Fabrique.html) | Éditeur de nouvelles histoires |
| [dist/La-vallee-Android.html](dist/La-vallee-Android.html) | Page autonome avec audio intégré |
| [dist/assets](dist/assets) | Voix françaises et polices |
| [dist/examples](dist/examples) | Trois exemples sonores pour la Fabrique |

Le code original est sous [licence MIT](dist/LICENSE). Les conditions propres aux voix, aux polices et aux autres ressources figurent dans les [crédits d’origine](dist/CREDITS.md). Les renvois des crédits à `src/`, `docs/` et `package-lock.json` décrivent le projet avant assemblage.
