# Pictogrammes Dālt dans l’application

## Ce qui a été reçu et intégré

- 39 dossiers de lots (niveaux 01 à 40) : 3 828 mots, 6 580 dessins, tous au statut « draft » (gardé tel quel).
- Annoncé mais **absent de l’archive** : le dossier fusionné `Dalt-CAA-Pictotheque-40` (3 871 mots, 6 692 dessins),
  `LISEZ-MOI.md`, `outils/couverture.mjs` et le **lot pilote** (43 mots, 112 dessins : eau, pain, encore, fini, manger,
  boire, clé, penser, réfléchir…). Aucun dessin de remplacement n’a été fait. Aucun fichier de licence n’était joint.

## Fichiers

- `couverture-vocabulaire.csv` : chaque mot actuel comparé à Dālt (UTF-8, séparateur « ; », à filtrer dans un tableur).
  Filtrer la colonne « une ligne par sens » sur « oui » pour compter chaque sens une seule fois.
- `inventaire-avant.json` : le vocabulaire, les tableaux et les images d’avant l’intégration.
- `../../pictograms/dalt/word-map.json` : les correspondances (confirmé / à vérifier / absent), source des images par défaut.

## Ajouter un lot (le lot pilote, un futur niveau)

1. Déposer le dossier du lot dans `pictograms/dalt/`, l’inscrire dans `pictograms/dalt/packs.json`.
2. Dans `word-map.json`, passer les mots concernés à `confirmed` avec leur dessin, après relecture.
3. `npm run build:dalt`, puis `npm run typecheck` et `npm test`. Un identifiant déjà présent est refusé : pas de doublon.
   Les cases gardent leur identifiant de mot et de dessin : rien ne bouge.

## Revenir en arrière

- **Un enfant** : Réglages → Mots et images → Images de départ (Dālt) → Remettre les anciennes images. Les mots de
  l’application reprennent leur image d’avant ; places, photos, sons et textes ne changent pas.
- **Une case** : Remplacer l’image → Reprendre le profil, ou choisir une autre image.
- **Tout le projet** : annuler le commit d’intégration (`git revert`). Il n’y a aucune migration de base de données. Les
  tableaux enregistrés s’ouvrent encore : l’ancienne version ignore les champs ajoutés (`settings.dalt`, `cell.pic`). Un mot
  créé avec un dessin Dālt perdrait seulement son image : à remplacer à la main.

Un profil fait avant l’intégration prend les images Dālt tout seul à l’ouverture (décision du 25 décembre 2026 : testeurs seulement).
Les photos et les images choisies à la main ne changent pas, et une famille qui remet les anciennes images les garde.
