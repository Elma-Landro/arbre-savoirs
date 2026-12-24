# L’Arbre des Savoirs · Les jeux

Pour jouer à **[Moka et la famille Tonnerre](https://moka-famille-tonnerre.balanceddaisy7.chatgpt.site)**, ouvrir le lien et appuyer sur **Jouer**. Pour jouer à **La vallée de Luciole**, télécharger le [fichier autonome](luciole/dist/La-vallee-Android.html) avec le bouton de téléchargement de GitHub, puis l’ouvrir dans un navigateur. Les treize histoires et leur narration sont intégrées.

## Quel dossier ouvrir ?

| Pour… | Jeu et point de départ |
| --- | --- |
| Découvrir les métiers et les transformations | [La vallée de Luciole](luciole/README.md) · Laisser l’enfant choisir un objet ou suivre la lettre de Pip, du moulin à papier au train postal. |
| Inventer sa propre histoire | [La Fabrique](luciole/README.md#ouvrir-le-jeu) · Lancer le serveur local de la vallée et ouvrir l’éditeur. |
| Explorer un choix et ses conséquences | [Moka et la famille Tonnerre](moka/README.md) · Ouvrir `moka/index.html` en conservant les autres fichiers à leur place dans le dossier `moka`. Une fois la matinée terminée, toucher l’éclair de Moka. |
| Modifier le premier prototype des métiers | [Documentation du prototype](../README.md#prototype-des-métiers) · Les recettes et les gestes sont décrits dans le [graphe de connaissances](../knowledge_graph.yaml). |

## Un même petit déjeuner, trois questions

**Savoirs — D’où vient le lait ?** Dans la vallée, suivre le lait et retrouver les métiers qui le transforment. Avant de poursuivre, demander à l’enfant ce qu’on pourrait fabriquer avec la crème.

**Savoir-faire — Quand est-ce que je m’arrête de verser ?** Chez Moka, on verse le lait dans le bol et on essaie de s’arrêter au repère. Si le lait déborde, le torchon permet de réparer son geste. La scène donne un point de départ pour d’autres ateliers de manipulation.

**Savoir-être — Si je m’arrête maintenant, est-ce que je perds ma tour ?** Moka peut interrompre sa construction, la retrouver après le repas et prendre le bateau. Essayer une seconde matinée en changeant une seule décision. Demander à l’enfant ce qu’il a retrouvé à l’identique et ce qui a changé.

Pour imaginer une nouvelle histoire, partir d’une activité qui intéresse l’enfant. Identifier ce qu’il pourra découvrir, le geste qu’il pourra essayer et les personnes dont il devra tenir compte. Une histoire peut faire travailler une seule de ces dimensions ou les relier.

## Repères dans l’histoire du projet

| Date de la version | Étape | Ce qui change |
| --- | --- | --- |
| 18 décembre 2026 | Luciole 1 | La vallée, les douze premières histoires, la Fabrique et les sauvegardes dans le navigateur |
| 18 décembre 2026 | Luciole 2 | La treizième histoire suit Pip et le train postal |
| 18 décembre 2026 | Luciole 3 | Le carnet des adultes propose deux fiches A4 à imprimer |
| 22 décembre 2026 | Moka 1 | Trois aventures sur les choix, la colère et le respect du refus |
| 22 décembre 2026 | Moka 2 | Voix françaises intégrées et première aventure jouable avec trois déroulements du matin |
| 22 décembre 2026 | Moka 3 | Réveil illustré, train jouable avant la demande de Maman et carte interactive des trois matins |
| 22 décembre 2026 | Moka 4 | Trois arrivées distinctes, découverte du pouvoir de remonter le temps et retour en deux gestes |
| 22 décembre 2026 | Moka 5 et 6 | Deux essais intermédiaires du matin autour du dialogue avec Maman |
| 22 décembre 2026 | Moka 7 | La tour du matin, à construire avant et après le petit déjeuner, avec trois trajets possibles |
| 24 décembre 2026 | Moka 8 | Les portraits accompagnent les voix. La main indique quand agir. Le bateau montre le temps qui passe et les éclairs ramènent au choix en un appui. |
| 24 décembre 2026 | Moka 9 | Les dialogues suivent les visages et s’enchaînent après la voix. Le bateau approche à chaque brique et seuls les choix vécus portent un éclair. |

Le premier import dans ce dépôt réunit **Luciole 3** et **Moka 7**. Le tableau retrace les étapes de conception. Les anciennes éditions restent dans l’archive Git d’origine. Pour suivre les prochaines évolutions, utiliser `git log -- jeux/moka` et `git log -- jeux/luciole`.

## Conserver une nouvelle étape

Après chaque évolution jouable, conserver ensemble le code, les ressources nécessaires, les instructions de lancement, les changements et le résultat des essais. Faire un commit identifié par jeu et par version. Vérifier la copie publiée sur GitHub en repartant d’un dossier propre. Laisser les sauvegardes des joueurs, les secrets et les paramètres d’hébergement en dehors du dépôt.

Les crédits et licences sont propres à chaque jeu. Consulter les guides avant toute réutilisation.

## Vérifier sa copie

Depuis ce dossier, lancer `python3 verifier.py`. Le script vérifie les ressources et la reconstruction des pages et des voix dans un dossier temporaire. Si Node.js est présent, il vérifie aussi la syntaxe des scripts. Les quantités de pistes attendues correspondent aux éditions de décembre 2026. Pour tester une évolution qui ajoute ou retire des répliques, mettre ces repères à jour et essayer les gestes dans un navigateur.
