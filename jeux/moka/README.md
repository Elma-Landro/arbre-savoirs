# Moka et la famille Tonnerre

Un jeu d’aventure en français pour les enfants qui ne lisent pas encore. Moka rêve de tenir la barre du bateau de l’école. Au réveil, il veut construire une tour jusqu’aux nuages. Et si une brique de plus changeait toute sa matinée ?

![Moka et ses parents survolent le port](cover.webp)

## Jouer hors ligne

Télécharger le dossier complet, le décompresser, puis ouvrir [index.html](index.html) dans un navigateur récent. Appuyer sur **Jouer** pour lancer la narration. Sur **Choisis ton aventure**, le haut‑parleur règle le son. Dans les histoires, le haut‑parleur du panneau répète la réplique ou la consigne. Le livre ramène aux aventures. Les illustrations, les polices et les dialogues enregistrés accompagnent le jeu.

Pour tester les modifications avec un serveur local, ouvrir un terminal dans ce dossier.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Ouvrir [le jeu dans le navigateur](http://127.0.0.1:8000/) et arrêter le serveur avec Ctrl+C. Aucune compilation à prévoir.

## Reconnaître le moment de jouer

Quand le panneau est crème, le cadrage suit la personne qui parle. Une fois la voix terminée, un anneau se remplit en une seconde, puis le récit continue. La flèche permet de passer plus vite. **Réécouter** relance la réplique et annule le décompte en cours. Quand le panneau est jaune, la main et **À toi !** indiquent que le jeu attend un geste. Les pastilles du menu correspondent aux fins découvertes sur ce navigateur. Si le stockage local est bloqué, elles restent visibles pendant la session.

## Les trois aventures

- **La tour du matin** — commencer une tour en pyjama, décider quand s’habiller et préparer le petit déjeuner. Le moment choisi pour interrompre la construction détermine combien de briques on pourra ajouter après le repas et comment on ira à l’école.
- **Papa et maman disent toujours non !** — jouer la déception de Moka, faire voler une plume et construire un phare avec des coussins.
- **À toi la cape !** — devenir Papa Tonnerre ou Maman Rafale. Cette fois, c’est Moka qui refuse de prêter sa locomotive.

### Les chemins du matin

Choisir une brique en bas de l’écran et la faire glisser à l’endroit voulu sur le socle. On peut aussi toucher une brique, puis toucher l’endroit où la poser. Toucher de nouveau la brique sélectionnée la fait tourner. Les quatre premières briques permettent de découvrir le jeu.

Maman arrive et demande à Moka de s’habiller. Deux cartes permettent de répondre. **Je m’habille** envoie dans la chambre. **Je joue encore** redonne la main pour placer une brique. Maintenir la flèche de gauche pendant environ une seconde recommence uniquement la phase de construction en cours. Si Moka poursuit sa construction, Maman lui indique l’heure sur sa montre. Le bateau vient du large. À chaque brique posée, il approche du quai. Si Moka a le temps de jouer après le repas, les six cases en haut montrent les briques restantes. Si la famille est en retard, on voit le bateau repartir sans elle.

Prendre la tenue dans le bac du bas, puis les deux gants et la cape. On peut toucher chaque objet ou le faire glisser sur Moka. À table, toucher le pot et le toucher de nouveau au trait jaune, ou le déplacer sur le bol puis le lâcher au trait. Dans les deux autres aventures, la plume et les coussins se prennent aussi en bas.

Après la traversée ou la marche, le médaillon de Moka s’illumine. Toucher son éclair ouvre la carte des chemins du matin. Le trajet apparaît en orange. La carte fonctionne dès son ouverture, y compris pendant le récit.

Toucher la barre, la voiture ou les empreintes pour entendre une autre histoire. On peut en écouter plusieurs. Pour changer de décision, toucher une seule fois un éclair. Le retour est immédiat. Le soleil permet de reprendre depuis le début.

- **Soleil** — reprendre au réveil.
- **Maman** — revenir à la première demande.
- **Montre** — reprendre après une brique supplémentaire en pyjama, quand Maman prévient que le bateau va partir.

En revenant à la demande de Maman ou à sa montre, on retrouve la tour et le tiroir de pièces du moment choisi. Seuls les moments vécus depuis le réveil portent un éclair. Pour découvrir le choix de la montre, revenir à la demande de Maman et ajouter une brique en pyjama. Le soleil efface les souvenirs de cette matinée et conserve les fins découvertes.

### Après l’école

Sur la carte, le bouton en forme de briques permet de retrouver la tour pour continuer à la construire librement. Le signe moins enlève la dernière brique. Toucher de nouveau la pièce sélectionnée la fait pivoter. La flèche orange ramène à la carte. Le jeu libre prend une copie de la construction du matin pour laisser les souvenirs intacts.

### Vérifier les trois matins

Le temps passé à écouter, réfléchir ou apprendre un geste ne fait pas rater le bateau. Seules les briques posées en pyjama après la demande de Maman changent la suite de l’histoire.

| Début de partie | Après le petit déjeuner | Trajet vers l’école |
| --- | --- | --- |
| S’habiller tout de suite | Six briques à ajouter à la tour, soit dix briques en tout | Moka tourne la barre du bateau, puis sonne la cloche |
| S’habiller après une brique de plus | Trois briques à ajouter, soit huit briques en tout | La traversée est si courte que Moka reste sur le pont des voitures. Toucher le hublot pour découvrir le quai d’arrivée |
| Poser une deuxième brique après la demande | Départ immédiat avec le cartable. La tour compte six briques | Le bateau s’éloigne et la famille rejoint l’école à pied |

Pour discuter ensuite, on peut demander « Comment ça se fait que tu as pris le bateau les deux fois et que tu n’as été capitaine qu’une fois ? » Laisser l’enfant proposer son explication, puis essayer ensemble en changeant une seule décision.

Pour vérifier le nettoyage de la table, laisser déborder le lait et passer le doigt sur les trois taches.

## Reprendre le développement

| Fichier | Point de départ |
| --- | --- |
| [index.html](index.html), [style.css](style.css) | Accueil, ordre des scripts, mise en page et adaptation aux écrans |
| [moka.js](moka.js) | Couverture, démarrage, bruitages et accès aux illustrations |
| [matin.js](matin.js), [matin.css](matin.css) | Rêve de Moka, réveil, souvenirs, dessin des voies et présentation du ruban de mer |
| [interface8.js](interface8.js), [interface8.css](interface8.css) | Menu, découvertes locales, portraits, consignes, dialogues, préchargement et fondus |
| [tour8.js](tour8.js) | Appel de Maman, choix et reprise de la tour après le repas |
| [autres8.js](autres8.js), [autres8.css](autres8.css) | Scénarios de la cape, de la plume et des coussins |
| [jour.js](jour.js), [jour.css](jour.css), [bac9.css](bac9.css) | Premier matin, gestes et conséquences. Commencer par `departMatin` et `chambre` |
| [pouvoir.js](pouvoir.js), [pouvoir.css](pouvoir.css) | Barre, hublot, découverte du pouvoir, carte racontée et retour en un appui |
| [briques.js](briques.js), [briques.css](briques.css) | Formes, rotation et placement des briques, construction de la tour et atelier libre |
| [lecture.js](lecture.js), [voix.js](voix.js) | Lecture, sous-titres et dialogues français avec leurs MP3 |
| Fichiers WebP et SVG | Décors, personnages, objets et icônes. Les images en grille sont cadrées par le code et les styles |

Avec Node.js, lancer `node outils/lecture.cjs` pour contrôler l’attente après la voix, les réécoutes, les commandes concurrentes et l’approche du bateau sur chaque trajet. Lancer `node outils/test-rails.cjs` pour contrôler les tracés, les retours et le nombre de briques sur les trois parcours. Lancer `node outils/tour.cjs` pour contrôler les formes, les rotations, la pose, le retrait, les souvenirs et les trois durées de jeu après le repas.

Le [guide des voix](outils/README.md) explique comment extraire les textes et les enregistrements, remplacer une réplique puis remettre les sons dans le jeu.

Les [crédits des voix](credits-voix.txt) détaillent les modèles et les corpus. Les licences des polices accompagnent [Nunito](OFL.txt) et [Fraunces](Fraunces-OFL.txt).
