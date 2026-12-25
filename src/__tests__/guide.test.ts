import { GUIDE, GUIDE_TRACK_INTRO } from '../data/guide';
import { createDefaultProfile } from '../data/defaults';
import { migrate } from '../lib/storage';
import { adminStrings } from '../i18n/admin';
import { daltStrings } from '../i18n/dalt';
import { dataStrings } from '../i18n/data';
import { editStrings } from '../i18n/edit';
import { onboardingStrings } from '../i18n/onboarding';
import { proStrings } from '../i18n/pro';
import { settingsStrings } from '../i18n/settings';
import { strings } from '../i18n/ui';
import { securityStrings } from '../i18n/security';
import { backupStrings } from '../i18n/backup';
import { consentText } from '../lib/consent';
import { accessStrings } from '../i18n/access';
import { boardToolsStrings } from '../i18n/boardTools';

describe('in-app guide', () => {
  it('covers both tracks, in French and English, with the same steps', () => {
    expect(GUIDE.filter((c) => c.track === 'start').length).toBeGreaterThanOrEqual(10);
    expect(GUIDE.filter((c) => c.track === 'pro').length).toBeGreaterThanOrEqual(8);
    for (const c of GUIDE) {
      expect(c.title.fr && c.title.en).toBeTruthy();
      expect(c.steps.fr.length).toBeGreaterThan(0);
      expect(c.steps.en.length).toBe(c.steps.fr.length);
      expect(c.steps.ar.length).toBe(c.steps.fr.length);
      expect(c.title.ar).toMatch(/[\u0600-\u06FF]/); // really translated, not the French fallback
      if (c.tip) expect(c.tip.fr && c.tip.en && c.tip.ar).toBeTruthy();
    }
    expect(new Set(GUIDE.map((c) => c.id)).size).toBe(GUIDE.length);
    expect(GUIDE_TRACK_INTRO.start.fr && GUIDE_TRACK_INTRO.pro.en && GUIDE_TRACK_INTRO.pro.ar).toBeTruthy();
  });

  it('names the Dālt search, the characters and the starting pictures as they are on screen', () => {
    for (const lang of ['fr', 'en', 'ar'] as const) {
      const d = daltStrings(lang);
      const text = GUIDE.find((c) => c.id === 'pictos')!.steps[lang].join(' ');
      for (const label of [...Object.values(d.filters), d.others, d.characters, d.group, d.restore, d.scopeLinked, d.scopeFuture, d.use, d.thisCard, d.followProfile, d.switchOpen, d.switchUndo, editStrings(lang).replaceImage, strings(lang).gWords, ...d.names.slice(0, 3), d.variants(2).replace(/ \(2\)/, '')])
        expect(text).toContain(label);
    }
  });

  it('names the whiteboard, the visual scenes and the spelling help as they are on screen', () => {
    const text = (lang: 'fr' | 'en' | 'ar') => GUIDE.flatMap((c) => c.steps[lang]).join(' ');
    for (const lang of ['fr', 'en', 'ar'] as const) {
      const b = boardToolsStrings(lang);
      for (const label of [b.whiteboard, b.pen, b.eraser, b.color, b.thickness, b.background, b.undo, b.redo, b.clear, b.newScene, b.showScene, b.showBoard, b.sceneRemove, b.didYouMean, ...b.sizes, ...Object.values(b.backgrounds),
        // pictures on the whiteboard; the scene's size and circles
        b.addPicture, b.pastePicture, b.move, b.smaller, b.bigger, b.transparency, b.removePicture, b.sceneChange, b.clearCircles])
        expect(text(lang)).toContain(label);
    }
  });

  it('explains the long press on a word: on from the start, how to turn it off, when it does not apply', () => {
    const step = (lang: 'fr' | 'en' | 'ar') => GUIDE.find((c) => c.id === 'sentence')!.steps[lang].join(' ');
    for (const lang of ['fr', 'en', 'ar'] as const) {
      const a = onboardingStrings(lang).access;
      for (const label of [accessStrings(lang).bigOnHold, strings(lang).save, a.press, a.hold]) expect(step(lang)).toContain(label);
    }
  });

  it('quotes the buttons with their real names', () => {
    const text = (lang: 'fr' | 'en' | 'ar') => GUIDE.flatMap((c) => c.steps[lang]).join(' ');
    for (const lang of ['fr', 'en', 'ar'] as const) {
      const t = strings(lang);
      for (const label of [t.speak, t.sayWord, t.newTla, t.markDone, t.firstThen, t.recordDemo, t.saveDemo, t.moveCell, t.createWord, t.srcPictos, t.srcPhoto, t.pickPicture, t.sExport, t.suggest, t.pinForgot])
        expect(text(lang)).toContain(label);
    }
  });

  it('describes the newer features with the names shown on screen', () => {
    const text = (lang: 'fr' | 'en' | 'ar') => GUIDE.flatMap((c) => c.steps[lang]).join(' ');
    for (const lang of ['fr', 'en', 'ar'] as const) {
      const t = strings(lang);
      const e = editStrings(lang);
      const st = settingsStrings(lang);
      const pro = proStrings(lang);
      const ob = onboardingStrings(lang);
      const quoted = [
        // new board: empty, from a photo, imported; a board put back in the main board's order
        // ("Create from a photo" is left out: it only shows with the AI, switched off — gap review Q47.)
        t.emptyTla, e.importFile, e.importShared, e.arrange,
        // pictogram library
        t.pictoToReview, t.sAbout, t.sSymbols, t.sShowLabels,
        // languages now live in Settings; its pages
        t.sCommLang, t.sInterface, st.tabTeam, st.tabAccount, dataStrings(lang).tab,
        // presentation and access, lock
        t.gLanguages, t.gWords, t.gDisplay, t.gTouch, t.gSentence, t.gCodeData, t.sChildLangs, t.lockTitle, t.lockShort, t.lockOpen, t.settings,
        // sequences (step lists) with suggested steps; settings are saved on demand; voice height; selection
        t.newSchedule, t.suggestSteps, t.createSeq, t.editSchedule, t.save, t.sDiscard, e.selectAll, e.selectNone,
        // a step is added through the word picker, which has a way back to the sequence
        t.addStep, t.chooseWord, t.back,
        // professionals
        pro.nav.users, pro.nav.library, pro.createTitle, pro.searchItems, pro.libTemplates, pro.nav.learn, pro.sendForApproval, st.levels[1], st.levels[2], st.levels[3],
        // the certificate must be accepted first; writing to the app's team
        pro.nav.account, adminStrings(lang).writeTeam,
        // the account page: children, devices, deleting, preferences
        st.myAccount, st.addChild, st.devices, st.syncNow, st.linkDevice, st.unlink, st.privacy, st.deleteAccount, st.prefs, st.interfaceLang,
        // the team: ending an access, what happened, a new code
        st.expiry, st.revoke, st.news, st.renewCode,
        // the professional workspace: verification, connecting to a family, collaborations
        pro.verifyTitle, pro.submit, pro.connectUser, pro.familyCode, pro.sendRequest, pro.nav.dashboard, pro.nav.collab, pro.collabConnections,
        // a professional prepares a child's profile, then hands it to the parents
        pro.createChild, pro.parentsTitle, pro.parentsMake, ob.childTitle,
        // anonymous statistics are a separate, optional choice
        dataStrings(lang).shareTitle,
        // a word recorded by the family, per language; which voice the device uses
        t.voice, e.recordVoice, t.voiceUsed,
        // security and data (November 2026, second round): two-step sign-in, the bin, earlier versions, the full download, the consent
        securityStrings(lang).twoStep, securityStrings(lang).turnOn, securityStrings(lang).downloadAll,
        backupStrings(lang).binTitle, backupStrings(lang).putBack, backupStrings(lang).versions, backupStrings(lang).keepNow, backupStrings(lang).wordBin,
        consentText[lang].title, st.exportObz,
        // choosing without pointing: switches, resting the pointer, a hand that shakes
        accessStrings(lang).scan, accessStrings(lang).dwell, accessStrings(lang).touchPoint, accessStrings(lang).bigTouch, accessStrings(lang).bigOnHold, accessStrings(lang).scanScreen, accessStrings(lang).restart, accessStrings(lang).scanSpeak,
      ];
      for (const label of quoted) expect(text(lang)).toContain(label);
      // Removed things are no longer described.
      expect(text(lang)).not.toMatch(/ARASAAC/i);
    }
    expect(GUIDE.map((c) => c.id)).toEqual(expect.arrayContaining(['pictos', 'proposals', 'quickActions', 'progress', 'privacy', 'account', 'workspace']));
    // The language button left the bar: the bar is listed without it.
    expect(GUIDE.find((c) => c.id === 'screen')!.steps.en[0]).not.toContain('Language');
    expect(GUIDE.find((c) => c.id === 'language')!.action).toBe('settings');
  });

  it('greets new and existing profiles once', () => {
    expect(createDefaultProfile().guide?.seen).toBeFalsy();
    const p = createDefaultProfile();
    p.guide = { seen: true, read: ['screen'] };
    expect(migrate(JSON.parse(JSON.stringify(p))).guide).toEqual({ seen: true, read: ['screen'] });
  });
});

describe('navigation language, separate from the words language', () => {
  it('every interface text exists in French, English and Arabic', () => {
    const fr = strings('fr');
    for (const lang of ['en', 'ar'] as const) {
      const d = strings(lang) as Record<string, unknown>;
      for (const key of Object.keys(fr)) expect(d[key]).toBeTruthy();
    }
    // Arabic navigation is really in Arabic for everything a user reads first.
    const ar = strings('ar');
    for (const key of ['caa', 'tla', 'schedule', 'timer', 'help', 'search', 'language', 'caregiver', 'speak', 'guide', 'settings', 'wordsLang', 'navLang'] as const)
      expect(ar[key]).toMatch(/[\u0600-\u06FF]/);
  });

  it('the magnifying glass: one window, two ways to show a sentence, named as on screen', () => {
    const { folderStrings } = require('../i18n/folders') as typeof import('../i18n/folders');
    for (const lang of ['fr', 'en', 'ar'] as const) {
      const t = strings(lang);
      const f = folderStrings(lang);
      const chapter = (id: string) => GUIDE.find((c) => c.id === id)!.steps[lang].join(' ');
      for (const id of ['search', 'model']) for (const name of [f.showAll, f.showStep]) expect(chapter(id)).toContain(name);
      expect(chapter('search')).toContain(t.stopDemo);
      // The tabs ("Find", "A new word", "Write to model") were removed at the owner's request (1 December 2026).
      expect(GUIDE.some((c) => c.id === 'keyboard')).toBe(false);
      // Folders of boards and of sequences, the place of the bar.
      for (const name of [f.newFolder, f.rename, f.picture, f.putIn]) expect(chapter('tla')).toContain(name);
      for (const name of [f.newFolder, f.putIn]) expect(chapter('schedule')).toContain(name);
      for (const name of [f.barPlace, ...Object.values(f.places)]) expect(chapter('settings')).toContain(name);
      // A new folder of words: the guide names the buttons as written on screen.
      const adding = chapter('addWord');
      for (const name of [t.createFolder, t.folderName, t.addWord, t.save, f.folderPicture, f.editFolder, f.addRow, f.addCol]) expect(adding).toContain(name);
    }
    // The button of the bar keeps its short name.
    expect(strings('fr').search).toBe('Chercher');
  });

  it('says nothing about AI while the AI is switched off (gap review Q47), nor that a recording stays on the device', () => {
    const { SETUP_HELP } = require('../data/setupHelp') as typeof import('../data/setupHelp');
    for (const lang of ['fr', 'en', 'ar'] as const) {
      const text = GUIDE.flatMap((c) => [c.title[lang], ...c.steps[lang], c.tip?.[lang] ?? '']).join(' ') + JSON.stringify(SETUP_HELP);
      expect(text).not.toMatch(/\bIA\b|\bAI\b|ذكاء/);
      expect(text).not.toMatch(/reste sur l’appareil où|stays on the device where|يبقى التسجيل على الجهاز/);
      const t = strings(lang) as unknown as Record<string, unknown>;
      expect(t.sAi).toBeUndefined();
      expect(t.drawUnavailable).toBeUndefined();
      expect(JSON.stringify(t.recordNote)).not.toMatch(/reste sur cet appareil|stays on this device|يبقى على هذا الجهاز/);
    }
  });

  it('tells what changed around searching, folders and recordings', () => {
    const chapter = (id: string, lang: 'fr' | 'en' | 'ar') => GUIDE.find((c) => c.id === id)!.steps[lang].join(' ');
    for (const lang of ['fr', 'en', 'ar'] as const) {
      const t = strings(lang);
      // "Say the word" is offered wherever a word is looked for or made, not only in the home search.
      for (const id of ['addWord']) expect(chapter(id, lang)).toContain(t.sayWord);
      // The word picker has a way back to where it was opened from.
      for (const id of ['addWord', 'editSchedule']) expect(chapter(id, lang)).toContain(t.back);
    }
    // A folder's name is never said; the silence around a recorded word is removed.
    expect(chapter('folders', 'en')).toMatch(/never said/);
    expect(chapter('folders', 'fr')).toMatch(/jamais dit/);
    expect(chapter('model', 'en')).toMatch(/never said/);
    expect(chapter('editWord', 'en')).toMatch(/silence before and after/);
    expect(chapter('editWord', 'fr')).toMatch(/silence avant et après/);
    expect(chapter('editWord', 'ar')).toMatch(/الصمت/);
  });

  it('the two languages are stored separately', () => {
    const p = createDefaultProfile();
    p.settings.lang = 'ar';
    p.settings.uiLang = 'fr';
    const back = migrate(JSON.parse(JSON.stringify(p)));
    expect([back.settings.lang, back.settings.uiLang]).toEqual(['ar', 'fr']);
  });
});
