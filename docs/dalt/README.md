# Pictogrammes Dālt dans l’application

## Ce qui a été reçu et intégré

- 39 dossiers de lots (niveaux 01 à 40) : 3 828 mots, 6 580 dessins, tous au statut « draft » (gardé tel quel).
- L’ajout du 25 décembre 2026 (`Dalt-CAA-Ajout-78`, 90 entrées : les 78 mots manquants, « manger », 11 corrections de sens) :
  108 mots et 240 dessins nouveaux, dans le lot `dalt.add.42`. Il contient aussi les mots du lot pilote qui n’avait pas été livré
  (danser, penser, tourner, clé, pleurer, sentir, oublier, pause, ballon, aide, moi, attendre, encore…), avec leurs quatre langues.
- Laissées de côté dans cet ajout : les copies SVG de dessins déjà présents (mêmes dessins, 79 Mo). Aucun fichier de licence n’était joint.
- Tous les mots de l’application (254) et des situations et dossiers (599) ont un dessin Dālt. Les anciens sens (pot pour enfant,
  planète Terre, feuille de papier…) restent trouvables ; les nouveaux ne vont que là où ce sens est voulu (`word-map.json`).

## Le kit final 43.12ae (29 décembre 2026)

- Reçu et intégré en entier (`npm run build:dalt -- --final "<dossier Dalt-CAA-43.12ae>"`) : 160 mots, 195 dessins et 50 variantes de plus
  (lot `dalt.words.43`), et 3 980 dessins corrigés, les 204 gestes validés compris. En tout 4 096 mots et 7 065 dessins.
- Il remplace les corrections de bras et de mains faites ici le 26 décembre. `src/dalt/kit/dessiner.js` choisit pour chaque dessin la bonne
  version du code (`routes.js`) ; un dessin qui n’y est pas est fait par `drawSVG`, comme avant. Dans l’application, toujours passer par
  `kitSvg` (`src/lib/daltDraw.ts`), jamais par `drawSVG` seul : il rendrait les anciens bras. Les fichiers du dossier vont ensemble.
- 50 dessins « avec une personne » ne montrent plus qu’un objet (écrire, dessiner, danger, comparer…) : aucun personnage n’y est proposé.
- « récréation » montre maintenant la pause entre les cours (c’était la cour d’école) et « nourrir » (zoo, ferme) un animal nourri. Les autres mots gardent leur correspondance.
- Un mot sans dessin Dālt garde l’image d’avant (`SYMBOL_DEFAULTS`) ; aujourd’hui aucun n’est dans ce cas. `dalt.test.ts` le vérifie, mot par mot.
- Importer un moteur plus ancien (`--kit`, `--add`, `--replace`) ferait revenir les anomalies.

## Fichiers

- `couverture-vocabulaire.csv` : chaque mot actuel comparé à Dālt (UTF-8, séparateur « ; », à filtrer dans un tableur).
  Filtrer la colonne « une ligne par sens » sur « oui » pour compter chaque sens une seule fois.
- `inventaire-avant.json` : le vocabulaire, les tableaux et les images d’avant l’intégration.
- `../../pictograms/dalt/word-map.json` : les correspondances (confirmé / à vérifier / absent), source des images par défaut.

- `PERSONNAGES.md` : la personnalisation des personnages, ce qu’elle change, ce qui manque encore à la pictothèque.
- `compatibilite-personnages.csv` : l’état de chacun des dessins (compatible, rôle, à adapter…), refait par `npm run report:dalt`.

## Ajouter un lot

1. `npm run build:dalt -- --kit "<dossier>"` (un niveau du kit) ou `-- --add "<dossier>"` (un ajout : `ajout-78.json`). Le refaire ne change rien.
2. Dans `word-map.json`, passer les mots concernés à `confirmed` avec leur dessin, après relecture.
3. `npm run build:dalt`, puis `npm run typecheck` et `npm test`. Un identifiant déjà présent est refusé : pas de doublon.
   Les cases gardent leur identifiant de mot et de dessin : rien ne bouge.

4. `npm run report:dalt` : les nouveaux dessins qui montrent une personne suivent le personnage sans rien faire d’autre. Une image d’un
   seul calque qui montre une partie d’une personne s’ajoute à `pictograms/dalt/to-adapt.json`.

## Revenir en arrière

- **Un enfant** : Réglages → Mots et images → Images de départ (Dālt) → Remettre les anciennes images. Les mots de
  l’application reprennent leur image d’avant ; places, photos, sons et textes ne changent pas.
- **Une case** : Remplacer l’image → Reprendre le profil, ou choisir une autre image.
- **Tout le projet** : annuler le commit d’intégration (`git revert`). Il n’y a aucune migration de base de données. Les
  tableaux enregistrés s’ouvrent encore : l’ancienne version ignore les champs ajoutés (`settings.dalt`, `cell.pic`). Un mot
  créé avec un dessin Dālt perdrait seulement son image : à remplacer à la main.

Un profil fait avant l’intégration prend les images Dālt tout seul à l’ouverture (décision du 25 décembre 2026 : testeurs seulement).
Les photos et les images choisies à la main ne changent pas, et une famille qui remet les anciennes images les garde.
