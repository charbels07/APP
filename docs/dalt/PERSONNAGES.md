# Personnalisation des personnages : rapport technique

État au 25 décembre 2026, moteur Dālt 42. Le détail, dessin par dessin, est dans `compatibilite-personnages.csv`
(séparateur « ; », à filtrer sur la colonne « état »). `npm run report:dalt` le refait après chaque nouveau lot.

| État | Dessins | Ce qui se passe |
| --- | ---: | --- |
| compatible | 1 916 | prend le personnage par défaut, tout seul |
| rôle : garde son personnage | 286 | bébé, maman, grand-père, médecin… : jamais changé tout seul, seulement à la main sur la case |
| version neutre | 2 167 | silhouette sans traits ; chacune a son double avec un personnage |
| sans personne | 2 428 | objets, symboles, lieux, animaux : rien à personnaliser |
| à adapter | 23 | image d’un seul calque qui montre une main, une oreille, un œil ou des cheveux |

Les dessins ne sont pas copiés : l’image est refaite à partir des calques du moteur (`src/dalt/kit/`, jamais modifié à la main) et d’un texte court
qui décrit le personnage. Un futur dessin livré avec un personnage suit donc le profil sans autre travail.

## Le sens passe avant la personnalisation

- **Plusieurs personnes** (187 dessins hors rôles) : une seule est le personnage. Dans dix dessins (suivre, emmener, ensemble, ignorer…)
  le moteur dessinait deux fois le même personnage ; l’application donne à l’autre personne ses propres cheveux et habits, sans voile,
  ni lunettes, ni barbe.
- **Couper les cheveux, shampouiner** : avec un personnage voilé, couvert ou chauve, le dessin d’origine reste (sauf choix à la main).

## Ce qu’il reste à produire

1. **23 images à redessiner en calques** (une seule image aujourd’hui) : écouter (oreille), regarder (œil), se peigner (cheveux), écrire (2),
   peindre, découper, coller, plier, construire, stop (paume), encore (bol), tourner la page, se laver les mains (2), tirer la chasse
   d’eau, couper les cheveux, tourner la clé, un bouton, le volant, la poignée, ouvrir une boîte, aide (deux mains). Tous ces mots sauf « encore » ont
   déjà un autre dessin, avec un personnage, qui se personnalise. Liste exacte : `pictograms/dalt/to-adapt.json`.
2. **Coiffures absentes du moteur** : longs lisses, longs bouclés, longs crépus, mi-longs lisses ou bouclés, afro volumineux, tresses ou nattes,
   chignon, deux couettes. Le moteur a huit coiffures ; la longueur et la texture n’y sont pas des réglages séparés. Pour chacune : les
   calques `hair-back` et `hair` (l’arrière et l’avant), de face et tournés.
3. **Les autres personnes d’une scène** : leur teint et leur couleur de cheveux suivent ceux du personnage, parce que le moteur dessine leurs
   bras avec sa peau. Il faudrait un calque `companion` (tête, buste et bras de l’autre personne) avec ses propres couleurs.
4. **Absents aussi** : turban, niqab, casquette, appareil auditif, implant, fauteuil roulant comme trait du personnage, taches de rousseur,
   formes d’yeux et de visage, morphologie.
