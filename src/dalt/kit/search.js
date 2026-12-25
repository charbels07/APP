/** Dālt AAC • Recherche locale. Aucun accès réseau, DOM ou stockage. */
export const languages = Object.freeze(['fr', 'en', 'ar', 'ar-LB']);
export const styles = Object.freeze(['neutral','person','object','symbol']);
const assert = (test, message) => { if (!test) throw new Error(message) };
const text = x => typeof x === 'string' && x.trim().length > 0;
const arr = x => Array.isArray(x) && x.length > 0;
const idRE = /^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/;
const fileRE = /^assets\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9][a-zA-Z0-9._-]*\.(?:png|svg|webp)$/;

export function localeOf(value='fr') {
  const tag = String(value).replace(/_/g,'-').toLowerCase();
  if (tag === 'ar-lb' || tag.startsWith('ar-lb-')) return 'ar-LB';
  const base = tag.split('-')[0];
  assert(languages.includes(base),'Langue inconnue « '+value+' »');
  return base;
}

// Les apostrophes séparent deux mots. Conserver les négations et les directions.
export function normalize(value) {
  return String(value ?? '').toLowerCase().normalize('NFKD')
    .replace(/[\u0640\u0670\u200b-\u200f\u202a-\u202e\u2066-\u2069]/gu,'')
    .replace(/\p{M}/gu,'').replace(/ٱ/g,'ا').replace(/[ىی]/gu,'ي').replace(/ک/gu,'ك')
    .replace(/œ/g,'oe').replace(/æ/g,'ae')
    .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
function core(s, lang) {
  const words = s.split(' ');
  if (words.length < 2) return s;
  const omit = lang==='fr' ? /^(le|la|les|un|une|du|des|l|d|de)$/ : lang==='en' ? /^(a|an|the)$/ : null;
  return (omit ? words.filter(w=>!omit.test(w)).join(' ') : s) || s;
}
function checkLanguageMap(obj, field, list=false) {
  assert(obj && typeof obj==='object',field+' manquant');
  for (const lang of languages) {
    const val = obj[lang];
    assert(list ? Array.isArray(val) && val.every(text) : text(val),field+' invalide en '+lang);
  }
}
export function validateCatalog(db) {
  assert(db?.schemaVersion===1 && arr(db.assets) && arr(db.concepts),'Format de catalogue non reconnu');
  const art = new Map(), files = new Set(), seen = new Set(), used = new Set();
  for (const a of db.assets) {
    assert(text(a.id) && idRE.test(a.id) && !art.has(a.id),'Dessin en double ou invalide '+a.id);
    assert(text(a.file)&&fileRE.test(a.file)&&!files.has(a.file),'Chemin local invalide ou en double '+a.file);
    assert(styles.includes(a.style) && ['draft','approved'].includes(a.status),'Style ou état invalide '+a.id);
    assert(['general','context'].includes(a.scope),'Préciser la portée du dessin '+a.id);
    assert(['none','empty','filled'].includes(a.thoughtBubble),'Bulle non documentée '+a.id);
    checkLanguageMap(a.caption,a.id+'.caption');
    checkLanguageMap(a.terms,a.id+'.terms',true);
    if(a.localWord)assert(a.scope==='context'&&Object.entries(a.localWord).every(([key,val])=>languages.includes(key)&&text(val)), 'Traduction de variante invalide '+a.id);
    if(a.color){
      const m=a.color;
      assert(a.style==='person' && /^masks\/[a-z0-9.-]+\.png$/.test(m.file) && !files.has(m.file),'Masque non valide '+a.id);
      assert(arr(m.channels) && m.channels.every(k=>['skin','hair','eyes','clothes','cover'].includes(k)), 'Zones non valides '+a.id);
      assert(Array.isArray(m.eyes) && m.eyes.every(p=>Array.isArray(p) && p.length===3 && p.every(n=>Number.isFinite(n) && n>0)),'Coordonnées invalides '+a.id);
      assert(m.channels.includes('eyes')===!!m.eyes.length,'Yeux non documentés '+a.id);
      files.add(m.file);
    }
    art.set(a.id,a); files.add(a.file);
  }
  for (const c of db.concepts) {
    assert(text(c.id) && idRE.test(c.id) && !seen.has(c.id),'Concept en double ou invalide '+c.id);
    seen.add(c.id);
    assert(text(c.category) && ['draft','approved'].includes(c.status),'Catégorie ou état invalide '+c.id);
    checkLanguageMap(c.label,c.id+'.label'); checkLanguageMap(c.speech,c.id+'.speech');
    if (c.wordOnly) {
      assert(!c.question && !c.request && languages.every(l=>c.speech[l]===c.label[l]), 'Libellé et voix doivent rester identiques pour '+c.id);
    }
    if (c.question) checkLanguageMap(c.question,c.id+'.question');
    if (c.request) checkLanguageMap(c.request,c.id+'.request');
    checkLanguageMap(c.terms,c.id+'.terms',true); checkLanguageMap(c.related,c.id+'.related',true);
    assert(arr(c.variants) && new Set(c.variants).size===c.variants.length,'Variantes absentes ou en double '+c.id);
    for (const id of c.variants) {
      const a=art.get(id);
      assert(a,'Illustration introuvable '+id);
      // Un contrôle humain de la scène reste indispensable. Ces règles portent sur les métadonnées.
      if (c.id==='think' || c.id==='reflect' || c.emptyThoughtOnly) {
        assert(a.thoughtBubble==='empty' && a.scope==='general','Bulle vide obligatoire pour '+c.id+' / '+id);
      }
      if (a.thoughtBubble==='filled') assert(a.scope==='context','Bulle renseignée hors contexte '+id);
      used.add(id);
    }
    assert(art.get(c.variants[0]).scope==='general' || c.specific===true,'Exemple restrictif en premier pour '+c.id);
  }
  for(const id of art.keys()) assert(used.has(id),'Dessin sans concept '+id);
  return true;
}

// Les lots complémentaires ne remplacent jamais un concept ou un fichier existant.
// Une correction d'une entrée existante passe par une migration explicite.
export function mergePacks(base,...packs) {
  validateCatalog(base);
  let concepts = base.concepts.slice(), assets=base.assets.slice();
  for (const p of packs) {
    assert(p?.schemaVersion===1,'Version de lot inconnue');
    concepts=concepts.concat(p.concepts||[]);assets=assets.concat(p.assets||[]);
    for(const patch of p.extend||[]) {
      const i=concepts.findIndex(c=>c.id===patch.id);
      assert(i>=0,'Concept à enrichir absent '+patch.id);
      assert(Object.keys(patch).every(k=>['id','variants','terms','related'].includes(k)),'Champ non autorisé '+patch.id);
      const c=concepts[i], next={...c, variants:[...c.variants,...(patch.variants||[])]};
      for(const field of ['terms','related']) {
        next[field]={...c[field]};
        for (const [lang,words] of Object.entries(patch[field]||{})) {
          assert(languages.includes(lang) && Array.isArray(words),'Termes invalides '+lang);
          next[field][lang]=[...new Set([...c[field][lang],...words])];
        }
      }
      concepts[i]=next;
    }
  }
  const db={...base,assets,concepts};
  validateCatalog(db);
  return db;
}

function lowerBound(list, value) {
  let l=0,r=list.length;
  while(l<r){const m=(l+r)>>>1;if(list[m]<value)l=m+1;else r=m}
  return l;
}
function fieldsFor(entity, lang, drawing) {
  const fields=[],seen=new Set();
  function add(str, type) {
    const raw=normalize(str);
    if (!raw||seen.has(raw)) return;
    seen.add(raw);
    fields.push({original:str.normalize('NFC'),accent:lang==="fr"&&raw==="ou"?String(str).trim().toLowerCase().normalize("NFC").slice(0,2):null,raw, base:core(raw,lang),type});
  }
  if(drawing) {
    add(entity.caption[lang],'variant');
    const native=entity.localWord?.[lang];
    if(native && !seen.has(normalize(native))){
      add(native,'variant');
      fields[fields.length-1].localized=true;
    }
  }
  else { add(entity.label[lang],'label'); add(entity.speech[lang],'speech') }
  for (const word of entity.terms[lang]) add(word,drawing?'variant':'alias');
  if (!drawing) for (const word of entity.related[lang]) add(word,'related');
  return fields;
}
function rank(f, q) {
  if(!q.related && f.type==='related') return 0;
  const offset = ({label:50,speech:42,alias:36,variant:20,related:-400})[f.type];
  if(f.raw===q.raw) return 900+offset;
  if(f.base===q.base) return 870+offset;
  if(f.base.startsWith(q.base+' '))return 745+offset;
  if(q.prefix && f.base.startsWith(q.base))return 700+offset;
  if(q.words.length===1 && q.base.length===1)return 0;
  const target=f.base.split(' ');
  let cursor=0;
  for(let i=0;i<q.words.length;i++){
    const s=q.words[i], isLast=i===q.words.length-1;
    while(cursor<target.length && !(target[cursor]===s || (isLast && q.prefix && target[cursor].startsWith(s)))) cursor++;
    if(cursor===target.length)return 0;
    cursor++;
  }
  return 600+offset;
}

/**
 * Initialise une fois l’index inversé. L’index relie les mots aux concepts
 * et ne contient ni les images, ni les recherches passées.
 */
export function createIndex(db, {approvedOnly=false}={}) {
  validateCatalog(db);
  const art = new Map(db.assets.filter(a=>!approvedOnly || a.status==='approved').map(a=>[a.id,a]));
  const entries=[], byId=new Map(), posting=new Map(), artFields=new Map();
  for (const a of art.values()) artFields.set(a.id,languages.map(l=>fieldsFor(a,l,true)));
  for (const c of db.concepts) {
    if (approvedOnly && c.status!=='approved') continue;
    const choices=c.variants.map(id=>art.get(id)).filter(Boolean);
    if (!choices.length || (!c.specific && choices.every(a=>a.scope==='context'))) continue;
    const i=entries.length, main=languages.map(l=>fieldsFor(c,l,false));
    const entry={c,choices,main,i};
    entries.push(entry);byId.set(c.id,entry);
    const keys=new Set();
    for (const group of [main,...choices.map(a=>artFields.get(a.id))]) {
      for (const fields of group) for (const f of fields) for (const token of f.raw.split(' ')) keys.add(token);
    }
    for (const k of keys) {
      if (!posting.has(k)) posting.set(k,[]);
      posting.get(k).push(i);
    }
  }
  const lexicon=Array.from(posting.keys()).sort();
  const nativeLabels=new Map(languages.map(lang=>[lang,new Set(entries.map(entry=>normalize(entry.c.label[lang])))]));

  function candidates(q) {
    const lists=[];
    for(let i=0;i<q.words.length;i++) {
      const word=q.words[i];
      if(q.prefix && i===q.words.length-1) {
        const combined=new Set();
        for(let p=lowerBound(lexicon,word);p<lexicon.length && lexicon[p].startsWith(word);p++)
          for(const n of posting.get(lexicon[p])) combined.add(n);
        if(!combined.size)return [];
        lists.push(combined);
      } else {
        if(!posting.has(word))return [];
        lists.push(new Set(posting.get(word)));
      }
    }
    lists.sort((a,b)=>a.size-b.size);
    return Array.from(lists[0]).filter(i=>lists.every(set=>set.has(i)));
  }
  function search(query='',options={}) {
    const locale=localeOf(options.locale), raw=normalize(query);
    const spelling=String(query??'').trim().normalize('NFC');
    const ouForm=raw==='ou'&&/[?؟]/.test(spelling)?'où':spelling.slice(0,2).toLowerCase();
    if(String(query??'').trim() && !raw) return [];
    const start=Number.isInteger(options.offset)?Math.max(0,options.offset):0;
    const limit=Number.isInteger(options.limit)?Math.max(0,options.limit):50;
    if(!limit)return [];
    const chosenLang=options.language && options.language!=='all' ? localeOf(options.language):null;
    const chosenStyle=options.style||'all';
    const indices=new Set(), queries=[];
    const cache=new Map();
    if (raw) {
      for (const [li,lang] of languages.entries()) {
        if(chosenLang && lang!==chosenLang) continue;
        const base=core(raw,lang),words=base.split(' ');
        const q={raw,base,words,prefix:options.prefix!==false && words[words.length-1].length>=2,
          related:options.related!==false,li,lang};
        queries.push(q);
        if (!cache.has(base)) cache.set(base,candidates(q));
        for(const i of cache.get(base))indices.add(i);
      }
    }
    const results=[];
    for(const i of (raw ? indices : entries.keys())) {
      const {c,choices,main}=entries[i];
      if(options.messages===false && (c.usage==='message'||c.legacyMessage))continue;
      if(options.shortcuts===false && ['folder','navigation','app'].includes(c.usage))continue;
      if(options.category && options.category!=='all' && c.category!==options.category)continue;
      const variants=choices.filter(a=>(chosenStyle==='all'||chosenStyle===a.style) &&
        (options.contexts!==false || a.scope==='general'));
      if(!variants.length)continue;
      let score=0, matchedBy='browse', matchLocale=null, selected=null;
      for(const q of queries) {
        const consider=(items,variant)=>{
          for(const f of items) {
            const weight=rank(f,q);
            if(!weight)continue;
            // Une recherche exacte du nom illustré privilégie l’objet (« livre ouvert ») parmi les légendes à égalité.
            const objectMatch=variant?.style==='object' && f.raw===q.raw ? 1 : 0;
            // Conserver la recherche sans accent tout en distinguant « ou » de « où ».
            const exactOu=raw==='ou' && f.accent===ouForm;
            const exactDrawing=c.wordOnly&&variant?.scope==='context'&&f.raw===q.raw;
            const appExact=!variant && c.appLabel && raw===normalize(c.appLabel[q.lang]) && f.raw===raw && ((chosenLang||locale)===q.lang || (!chosenLang&&!nativeLabels.get(locale).has(raw)));
            const value=weight+(appExact?25:0)+((q.lang===locale||chosenLang==='fr')&&q.lang==='fr'&&raw!=='ou'&&f.original.toLowerCase()===spelling.toLowerCase()?3:0)+(variant?.localWord?.[q.lang]&&f.raw===q.raw?(f.localized?23:25):0)+(exactDrawing?6:0)+(q.lang===locale?2:0)+objectMatch+(exactOu?5:0)+(q.lang.startsWith('ar')&&f.original===spelling?4:0);
            if(value>score) {score=value;matchedBy=f.type;matchLocale=q.lang;selected=variant}
          }
        };
        consider(main[q.li],null);
        // Un objet associé nommé dans une légende reste un résultat associé.
        if(main[q.li].some(f=>f.type==="related" && f.base===q.base))continue;
        for(const a of variants)consider(artFields.get(a.id)[q.li],a);
      }
      if(raw&&!score)continue;
      const pick=selected || variants.find(a=>a.scope==='general') || variants[0];
      const forme=c.appLabel && matchLocale && raw===normalize(c.appLabel[matchLocale]) ? c.appLabel[locale]:null;
      results.push({id:c.id,category:c.category,label:pick.localWord?.[locale]??forme??c.label[locale],speech:pick.localWord?.[locale]??forme??c.speech[locale],
        locale,matchLocale,matchedBy,score,variants,choice:pick,priority:i});
      if(!raw && results.length>=limit+start)break;
    }
    if(raw)results.sort((a,b)=>b.score-a.score || a.priority-b.priority);
    return results.slice(start,start+limit);
  }
  function getArt(conceptId,variantId) {
    const row=byId.get(conceptId);
    assert(row,'Concept indisponible '+conceptId);
    const a=variantId===undefined ? (row.choices.find(v=>v.scope==='general')||row.choices[0])
      : row.choices.find(v=>v.id===variantId);
    assert(a,'Dessin indisponible pour '+conceptId+' / '+variantId);
    return a;
  }
  function makeTile(conceptId,options={}) {
    const locale=localeOf(options.locale);
    const art=getArt(conceptId,options.variantId);
    const c=byId.get(conceptId).c;
    const label=c.wordOnly?(art.localWord?.[locale]??c.label[locale]):(options.label??c.label[locale]);
    const speech=c.wordOnly?(art.localWord?.[locale]??c.speech[locale]):(options.speech??c.speech[locale]);
    return {conceptId,variantId:art.id,locale,label,speech,slot:options.slot??null};
  }
  function changeVariant(tile,variantId) {
    const prev=getArt(tile.conceptId,tile.variantId),selected=getArt(tile.conceptId,variantId);if(prev.localWord||selected.localWord)return {...tile,...makeTile(tile.conceptId,{...tile,variantId})};
    return {...tile,variantId};
  }
  function get(id,locale='fr') {
    const row=byId.get(id);
    if(!row)return null;
    const lang=localeOf(locale);
    return {id,label:row.c.label[lang],speech:row.c.speech[lang],category:row.c.category,locale:lang,
      variants:row.choices.slice(),choice:getArt(id),matchedBy:'browse',matchLocale:null,priority:row.i,score:0};
  }
  return {search,get,makeTile,changeVariant,getArt,size:entries.length};
}





