/**
 * Words suggested for a new folder, by the folder's name ("Create a new folder", owner's request,
 * 1 December 2026): the family types "animaux" and gets the usual animals, to keep or remove.
 * Words are French keywords of the pictogram library, as in `situations.ts`
 * (« mot#bibliothèque/nom » pins the pictogram when the keyword alone picks another meaning).
 * `names`: the folder is recognised when its name has one of these words (any language,
 * without accents; 5 letters or more also match the start of a word: "animal" for "animals").
 *
 * PLACEHOLDER content — to be reviewed by the speech-language therapist.
 */
export interface FolderTopic {
  id: string;
  names: string[];
  words: string[];
}

export const FOLDER_TOPICS: FolderTopic[] = [
  {
    id: 'animals',
    names: ['animaux', 'animal', 'betes', 'حيوانات', 'حيوان'],
    words: ['chien', 'chat', 'oiseau', 'poisson', 'lapin', 'cheval', 'vache', 'mouton', 'cochon', 'poule', 'canard', 'souris', 'lion#mulberry/lion', 'éléphant', 'singe', 'girafe', 'ours', 'tortue'],
  },
  {
    id: 'fruits',
    names: ['fruits', 'fruit', 'فواكه', 'فاكهة'],
    words: ['pomme', 'banane', 'orange', 'fraise', 'raisin', 'poire', 'pêche', 'pastèque', 'cerise', 'citron', 'ananas', 'melon', 'kiwi', 'abricot', 'mangue', 'figue'],
  },
  {
    id: 'vegetables',
    names: ['legumes', 'legume', 'vegetables', 'vegetable', 'خضار', 'خضروات'],
    words: ['carotte', 'tomate', 'concombre', 'pomme de terre', 'salade', 'oignon', 'poivron', 'maïs', 'petits pois', 'haricots verts', 'courgette', 'aubergine', 'chou', 'ail', 'brocoli', 'champignon'],
  },
  {
    id: 'colours',
    names: ['couleurs', 'couleur', 'colours', 'colour', 'colors', 'color', 'الوان', 'لون'],
    words: ['rouge', 'bleu', 'jaune', 'vert', 'orange#dalt/n10.orange.symbol', 'rose', 'violet', 'marron', 'noir', 'blanc'],
  },
  {
    id: 'clothes',
    names: ['vetements', 'vetement', 'habits', 'clothes', 'clothing', 'ثياب', 'ملابس'],
    words: ['tee-shirt', 'pantalon', 'pull', 'robe', 'jupe', 'short', 'chaussettes', 'chaussures', 'veste', 'manteau', 'casquette', 'écharpe', 'gants', 'pyjama', 'slip', 'bottes', 'maillot de bain'],
  },
  {
    id: 'toys',
    names: ['jouets', 'jouet', 'jeux', 'toys', 'toy', 'games', 'العاب', 'لعبة'],
    words: ['ballon', 'poupée', 'voiture', 'cubes', 'puzzle', 'bulles', 'peluche', 'train', 'vélo', 'pâte à modeler', 'crayon', 'balançoire', 'toboggan', 'dé'],
  },
  {
    id: 'transport',
    names: ['transports', 'transport', 'vehicules', 'vehicule', 'vehicles', 'vehicle', 'مواصلات', 'سيارات'],
    words: ['voiture', 'bus', 'train', 'avion', 'bateau', 'vélo', 'moto', 'camion', 'taxi', 'ambulance', 'hélicoptère', 'tracteur', 'métro', 'trottinette', 'camion de pompiers', 'fusée'],
  },
  {
    id: 'home',
    names: ['maison', 'home', 'house', 'pieces', 'rooms', 'بيت', 'البيت'],
    words: ['chambre', 'cuisine', 'salle de bain', 'toilettes', 'lit', 'table', 'chaise', 'canapé', 'télévision', 'porte', 'fenêtre', 'lampe', 'armoire', 'escalier'],
  },
  {
    id: 'school',
    names: ['ecole', 'classe', 'school', 'class', 'مدرسة', 'المدرسة'],
    words: ['maîtresse', 'cahier', 'crayon', 'stylo', 'ciseaux', 'colle', 'sac à dos', 'tableau noir', 'récréation', 'ordinateur', 'règle', 'peinture'],
  },
  {
    id: 'body',
    names: ['corps', 'body', 'جسم', 'جسمي', 'الجسم'],
    words: ['tête', 'yeux', 'nez', 'bouche', 'oreille', 'dents', 'cheveux', 'bras', 'jambe', 'pied', 'dos', 'doigt', 'genou', 'cou'],
  },
  {
    id: 'numbers',
    names: ['nombres', 'nombre', 'chiffres', 'chiffre', 'numbers', 'number', 'ارقام', 'اعداد'],
    words: ['un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'],
  },
  {
    id: 'shapes',
    names: ['formes', 'forme', 'shapes', 'shape', 'اشكال'],
    words: ['rond', 'carré', 'triangle', 'rectangle', 'étoile', 'cœur', 'losange', 'ovale'],
  },
  {
    id: 'family',
    names: ['famille', 'family', 'عيلة', 'عائلة', 'العيلة'],
    words: ['maman#mulberry/mum_parent', 'papa#mulberry/dad_parent', 'frère', 'sœur', 'bébé', 'grand-mère', 'grand-père'],
  },
  {
    id: 'weather',
    names: ['meteo', 'temps', 'weather', 'طقس', 'الطقس'],
    words: ['soleil', 'pluie', 'nuage', 'neige', 'vent', 'orage', 'arc-en-ciel', 'chaud', 'brouillard', 'lune', 'étoile'],
  },
  {
    id: 'jobs',
    names: ['metiers', 'metier', 'jobs', 'job', 'professions', 'مهن'],
    words: ['docteur', 'dentiste', 'maîtresse', 'pompier', 'policier', 'infirmière', 'boulanger', 'cuisinier', 'coiffeur', 'facteur', 'agriculteur'],
  },
  {
    id: 'sports',
    names: ['sports', 'sport', 'رياضة'],
    words: ['football', 'basket', 'natation', 'vélo', 'course', 'tennis', 'danse', 'gymnastique', 'judo', 'ballon', 'nager', 'courir', 'sauter', 'lancer'],
  },
  {
    id: 'music',
    names: ['musique', 'instruments', 'music', 'موسيقى'],
    words: ['chanter', 'danser', 'piano', 'guitare', 'tambour', 'flûte', 'violon', 'trompette', 'micro', 'casque audio', 'fort', 'doucement'],
  },
  {
    id: 'bathroom',
    names: ['toilette', 'bain', 'hygiene', 'bathroom', 'حمام', 'الحمام'],
    words: ['savon', 'serviette', 'brosse à dents', 'dentifrice', 'shampoing', 'douche', 'baignoire', 'toilettes', 'papier toilette', 'peigne', 'lavabo', 'se laver les mains', 'propre', 'sale'],
  },
  {
    id: 'kitchen',
    names: ['cuisine', 'vaisselle', 'kitchen', 'مطبخ', 'المطبخ'],
    words: ['assiette', 'verre', 'fourchette', 'cuillère', 'couteau', 'bol', 'tasse', 'casserole', 'poêle', 'four', 'réfrigérateur', 'table', 'chaud'],
  },
  {
    id: 'nature',
    names: ['nature', 'dehors', 'jardin', 'outside', 'garden', 'طبيعة', 'الطبيعة'],
    words: ['arbre', 'fleur', 'herbe', 'feuille', 'soleil', 'montagnes', 'pierre', 'papillon', 'oiseau', 'abeille'],
  },
  {
    id: 'food',
    names: ['nourriture', 'manger', 'repas', 'aliments', 'food', 'meals', 'اكل', 'طعام'],
    words: ['pain', 'fromage', 'œuf', 'riz', 'pâtes', 'poulet', 'viande', 'poisson', 'soupe', 'salade', 'pizza', 'frites', 'sandwich', 'yaourt', 'gâteau', 'chocolat'],
  },
  {
    id: 'drinks',
    names: ['boissons', 'boisson', 'boire', 'drinks', 'drink', 'مشروبات'],
    words: ['eau', 'lait', "jus d'orange", 'jus de pomme', 'thé', 'chocolat chaud', 'limonade', 'verre', 'bouteille', 'paille', 'soif'],
  },
  {
    id: 'feelings',
    names: ['emotions', 'emotion', 'sentiments', 'feelings', 'feeling', 'مشاعر'],
    words: ['content', 'triste', 'en colère', 'peur', 'fatigué', 'malade', 'surpris', 'calme', 'excité', 'timide'],
  },
  {
    id: 'places',
    names: ['lieux', 'lieu', 'endroits', 'places', 'place', 'اماكن'],
    words: ['maison', 'école', 'magasin', 'supermarché', 'hôpital', 'restaurant', 'piscine', 'plage', 'église', 'bibliothèque', 'pharmacie', 'cinéma', 'boulangerie', 'montagnes'],
  },
  {
    id: 'actions',
    names: ['actions', 'action', 'verbes', 'verbs', 'افعال'],
    words: ['manger', 'boire', 'dormir', 'jouer', 'courir', 'sauter', 'marcher', 'lire', 'écrire', 'dessiner', 'chanter', 'danser', 'regarder', 'laver', 'ouvrir'],
  },
];
