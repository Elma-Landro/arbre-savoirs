# Modifier la vallée de Luciole

Pour inventer une histoire, commencer par **La Fabrique**. Pour modifier le jeu lui-même, [atelier.py](atelier.py) permet d’éditer les scripts et les styles de la distribution. Il utilise uniquement la bibliothèque standard de Python 3.8 ou plus récent. Les commandes ci-dessous partent du dossier qui contient `dist/` et `outils/`.

La distribution contient le JavaScript assemblé et compacté. Les modules de développement d’origine, les noms de variables avant assemblage et les tests du projet initial ne sont pas inclus. L’outil extrait les blocs existants sans les réécrire.

## Essayer un premier changement

1. Une fois la distribution complète dans `dist/`, vérifier que l’extraction suivie d’un assemblage reproduit tous ses fichiers à l’octet près. Puis créer un dossier de travail.

   ```sh
   python3 outils/atelier.py verifier
   python3 outils/atelier.py extraire ../atelier-luciole
   ```

2. Ouvrir `../atelier-luciole/web/jeu.css`. Pour un test visible, ajouter cette règle à la fin, puis enregistrer en UTF-8.

   ```css
   button:focus-visible { outline: 6px solid #6c36bd; }
   ```

3. Créer une nouvelle copie jouable et la servir localement.

   ```sh
   python3 outils/atelier.py assembler ../atelier-luciole ../essai-luciole
   python3 -m http.server 8080 --bind 127.0.0.1 --directory ../essai-luciole
   ```

4. Ouvrir [la vallée](http://127.0.0.1:8080/), appuyer sur Tab pour voir le contour des boutons, puis essayer [le courrier](http://127.0.0.1:8080/?courrier) et [la Fabrique](http://127.0.0.1:8080/Fabrique.html). Arrêter le serveur avec Ctrl+C.

L’outil refuse d’écraser un dossier existant. Choisir un nouveau nom de sortie pour chaque essai. Les fichiers `.sha256` servent à vérifier que les pages et styles d’origine correspondent encore à l’atelier. Après validation, reporter les fichiers modifiés de la copie dans `dist/`, vérifier les différences avec Git et créer un commit. Partir d’un nouvel atelier pour la révision suivante.

## Repères dans le code extrait

| Fichier de travail | Où chercher |
| --- | --- |
| `web/jeu.js` | `courrier:{` pour la structure du voyage de Pip, `postCover:` pour l’accueil et `postWater:` pour la fabrication du papier. Chercher `localStorage` pour le journal de partie. |
| `web/jeu.css` | `[data-act]:focus-visible` pour la navigation au clavier et `@keyframes blink` pour les animations. Les fontes sont encodées au début. |
| `web/attente.js`, `web/demarrage.js`, `web/statut.css` | Message d’attente et retrait de l’écran de démarrage quand la première scène apparaît. |
| `android/` | Les mêmes cinq fichiers pour la copie autonome. Le code de lecture audio diffère. Reporter les changements communs dans les deux versions en conservant cette différence. |
| `fabrique/fabrique.js`, `fabrique/fabrique.css` | Éditeur, modèles et aperçu. Chercher `custom-story` pour l’insertion d’une histoire et `La-vallee-Android.html` pour le modèle chargé par l’éditeur. |

Dans l’édition à treize histoires, la version Web charge les MP3 de `dist/assets/voices/fr/` à la demande. La copie Android contient ses propres pistes dans des balises dont l’identifiant commence par `piste-`. Modifier un texte ne change pas sa voix. Remplacer un MP3 côté Web ne modifie pas la copie Android. L’outil conserve les sons intégrés et les données de scénario en place. Les [crédits](../dist/CREDITS.md) précisent la provenance des ressources et leurs licences.

## Lire le JavaScript

Si Prettier est déjà installé, on peut produire une copie indentée pour la lecture. Cette commande laisse le fichier de travail intact.

```sh
prettier ../atelier-luciole/web/jeu.js > ../lecture-luciole.js
```

Avec Node.js, `node --check ../atelier-luciole/web/jeu.js` permet de vérifier la syntaxe après une modification. Tester aussi la navigation, la voix et le chargement d’une partie de démonstration. Un changement d’adresse ou de port ouvre un espace de sauvegarde distinct dans le navigateur.
