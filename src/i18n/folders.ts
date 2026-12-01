/** Texts of the folders of boards and sequences, the place of the bar and the two ways to show a sentence. */
import type { UiLang } from '../model/types';

const fr = {
  newFolder: 'Nouveau dossier',
  folderName: 'Nom du dossier',
  create: 'Créer',
  rename: 'Renommer',
  deleteFolder: 'Supprimer le dossier',
  deleteNote: 'Ce que le dossier contient n’est pas supprimé.',
  putIn: 'Ranger dans un dossier',
  putInTitle: (name: string) => `Ranger « ${name} » dans :`,
  noFolder: 'Aucun dossier',
  emptyFolder: 'Ce dossier est vide.',
  folder: 'Dossier',
  coreWords: 'Mots de base',
  barPlace: 'Place de la barre',
  places: { left: 'À gauche', right: 'À droite', top: 'En haut', bottom: 'En bas' },
  showAll: 'Montrer toute la phrase',
  showStep: 'Un mot à la fois',
  guidedTouch: (word: string) => `À toi : touche « ${word} »`,
};

type Dict = typeof fr;

const en: Dict = {
  newFolder: 'New folder',
  folderName: 'Folder name',
  create: 'Create',
  rename: 'Rename',
  deleteFolder: 'Delete the folder',
  deleteNote: 'What the folder holds is not deleted.',
  putIn: 'Put in a folder',
  putInTitle: (name) => `Put “${name}” in:`,
  noFolder: 'No folder',
  emptyFolder: 'This folder is empty.',
  folder: 'Folder',
  coreWords: 'Core words',
  barPlace: 'Bar position',
  places: { left: 'Left', right: 'Right', top: 'Top', bottom: 'Bottom' },
  showAll: 'Show the whole sentence',
  showStep: 'One word at a time',
  guidedTouch: (word) => `Your turn: touch “${word}”`,
};

const ar: Dict = {
  newFolder: 'مجلد جديد',
  folderName: 'اسم المجلد',
  create: 'إنشاء',
  rename: 'إعادة التسمية',
  deleteFolder: 'حذف المجلد',
  deleteNote: 'ما يحتويه المجلد لا يُحذف.',
  putIn: 'وضع في مجلد',
  putInTitle: (name) => `وضع «${name}» في:`,
  noFolder: 'بلا مجلد',
  emptyFolder: 'هذا المجلد فارغ.',
  folder: 'مجلد',
  coreWords: 'الكلمات الأساسية',
  barPlace: 'مكان الشريط',
  places: { left: 'يسار', right: 'يمين', top: 'أعلى', bottom: 'أسفل' },
  showAll: 'إظهار الجملة كلها',
  showStep: 'كلمة كلمة',
  guidedTouch: (word) => `دورك: المس «${word}»`,
};

const DICTS: Record<UiLang, Dict> = { fr, en, ar };
export type FolderStrings = Dict;
export const folderStrings = (l: UiLang): Dict => DICTS[l];
