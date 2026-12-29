/** Dālt · Personnages CAA. Générateur SVG sans dépendance, dessin en coordonnées locales.
 * Le portrait, l'expression, les mains et les objets de la scène restent séparés.
 */
export const choices=Object.freeze({
 age:['child','teen','adult','senior'],
 gender:['neutral','woman','man'],
 hairStyle:['short','side','coils','bob','long','pony','crop','bald'],
 headwear:['none','hijab','ghutra','shemagh','kufi'],
 glasses:['none','round','square'],
 beard:['none','short','full','moustache'],
 outfit:['tee','polo','long','tunic']
});
export const defaultColors=Object.freeze({skin:'#f3ab72',hair:'#583637',eyes:'#623c27',clothes:'#00b5ac',pants:'#364566',cover:'#f8f7f2',checks:'#d6474f'});
export function avatar(input={}){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Profil de personnage incorrect');
 const a={};
 for(const [key,values] of Object.entries(choices)){
   const val=input[key]??values[0];
   if(!values.includes(val))throw Error('Option incorrecte '+key);
   a[key]=val;
 }
 a.agal=input.agal??true;if(typeof a.agal!=='boolean')throw Error('Agal incorrect');
 a.colors={...defaultColors};
 if(a.age==='senior')a.colors.hair='#bec0cd';
 if(a.headwear==='hijab')a.colors.cover='#853f78';
 if(input.colors!=null){
  for(const [k,v]of Object.entries(input.colors)){
   if(!Object.hasOwn(defaultColors,k)||typeof v!=='string'||!/^#[\da-fA-F]{6}$/.test(v))throw Error('Couleur incorrecte '+k);
   a.colors[k]=v.toLowerCase()
  }
 }
 return a
}
export const presets={
 child:{hairStyle:'coils',colors:{skin:'#b96c3c',hair:'#40323b',clothes:'#ffca16'}},
 pony:{hairStyle:'pony',gender:'woman',colors:{hair:'#754338',skin:'#ffbc81',clothes:'#f95b59'}},
 school:{hairStyle:'side',glasses:'round',colors:{hair:'#68413a',skin:'#ffb979'}},
 teen:{age:'teen',hairStyle:'short',colors:{skin:'#da8854',hair:'#322833',clothes:'#569ae3'}},
 woman:{age:'adult',gender:'woman',hairStyle:'long',outfit:'polo',colors:{clothes:'#e25b4c',hair:'#60372a'}},
 man:{age:'adult',gender:'man',hairStyle:'side',outfit:'polo',colors:{clothes:'#659ad5',skin:'#e9a469'}},
 hijab:{age:'adult',gender:'woman',headwear:'hijab',outfit:'long',colors:{skin:'#e9a267',clothes:'#117e84',cover:'#8b427c'}},
 ghutra:{age:'adult',gender:'man',beard:'short',headwear:'ghutra',outfit:'tunic',colors:{clothes:'#fbfaf6',skin:'#ec9e61',hair:'#2a2831'}},
 shemagh:{age:'adult',gender:'man',beard:'short',headwear:'shemagh',outfit:'tunic',colors:{clothes:'#f6f5ef',skin:'#bf7146',hair:'#262434'}},
 kufi:{age:'adult',gender:'man',headwear:'kufi',hairStyle:'crop',outfit:'tunic',colors:{skin:'#89452c',hair:'#24202a',clothes:'#178997'}},
 senior:{age:'senior',gender:'woman',hairStyle:'bob',glasses:'round',colors:{skin:'#f1ad72',clothes:'#986493'}},
 elder:{age:'senior',gender:'man',hairStyle:'crop',glasses:'square',beard:'full',outfit:'polo',colors:{skin:'#ce804c',clothes:'#138f88'}}
};
export function initialAvatar(key){return avatar(presets[key]||presets.child)}
const ink='#091527',white='#ffffff',gold='#ffcc14',coral='#ff5f59',aqua='#00bbb5',blue='#1487e7',lime='#89d537',ice='#bde9ff',gray='#bac6d8',none='none';
const num=n=>Math.round(n*100)/100;
function xml(text){return String(text).replace(/[<>&'"]/g,s=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&apos;','"':'&quot;'}[s]))}
const g=(name,s,tr='')=>'<g data-part="'+name+'"'+(tr?' transform="'+tr+'"':'')+'>'+s+'</g>';
const pos=(x,y,s=1,r=0,sy=s)=>'translate('+x+' '+y+') rotate('+num(r)+') scale('+num(s)+' '+num(sy)+')';
const tr=(s,...args)=>g('position',s,pos(...args));
const attrs=(f,w,c)=>' fill="'+f+'" stroke="'+(w?c:'none')+'" stroke-width="'+num(w)+'"';
const path=(d,f=none,w=7,c=ink)=>'<path d="'+d+'"'+attrs(f,w,c)+'/>';
const line=(d,w=7,c=ink)=>path(d,none,w,c);
const oval=(x,y,rx,ry,f,w=7,c=ink)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"'+attrs(f,w,c)+'/>';
const dot=(x,y,r,f=ink,w=0,c=ink)=>oval(x,y,r,r,f,w,c);
const box=(x,y,width,height,rx,f,w=7,c=ink)=>'<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" rx="'+rx+'"'+attrs(f,w,c)+'/>';
const pipe=(d,c,w=35,b=7)=>line(d,w+2*b)+line(d,w,c);
function shade(h,level=.76){return '#'+h.slice(1).match(/../g).map(v=>Math.round(parseInt(v,16)*level).toString(16).padStart(2,'0')).join('')}
const rays=(x,y,r=0,s=1,c=ink)=>tr(line('M0 -10L20 -22M4 0H30M0 10L20 22',7,c),x,y,s,r);
const arrow=(x,y,deg=0,s=1)=>tr(path('M-34 -10H1V-24L34 0L1 24V10H-34Z',lime,6),x,y,s,deg);
const p=(d,fill,w=5.65,stroke=ink)=>path(d,fill,w,stroke)
const l=(d,w=4.85,stroke=ink)=>line(d,w,stroke)
const red='#f14d42',trace='#e33e3b',vert='#008e68',clair='#b5c6d8',azur='#1b83d8',gris='#375778',teal='#00aaa1'
const fleche=(x,y,angle,s=1,c=lime)=>tr(p('M-48 -12H3V-29L50 0L3 29V12H-48Z',c,6.4),x,y,s,angle)
function peau(d,f,plis='',shadeD='',w=7.4){
 return path(d,f,0)+(f===white||!shadeD?'':path(shadeD,shade(f,.86),0))+l(d,w)+(plis?l(plis,4.8):'')
}

// Dālt 43.12r · Jardin. Tous les calques sont indépendants du texte et de la langue.
const feuille='#77cb41',vertFonce='#3ea853',terre='#c78852',terreFonce='#693b2a',pot='#f77f42',rose='#ff667d',eau='#3cc3fc',vertEau='#00bbb5'
function limbe(x,y,k=1,r=0,c=feuille){
 return g('feuille',p('M0 0C-6 -34 26 -64 87 -56C84 -19 53 18 0 0Z',c,7.8)+l('M1 0Q18 -19 46 -29',5.6),pos(x,y,k,r))
}
function fleur(x,y,k=1,angle=0){
 const petale=p('M-24 -24C-37 -51 -22 -74 0 -74C22 -74 37 -51 24 -24L0 0Z',rose,7.3)
 const ray=Array.from({length:5},(_,i)=>tr(petale,0,0,1,i*72)).join('')
 return g('fleur',ray+dot(0,0,27,gold,7.3)+l('M-14 -6Q-12 -13 -7 -14',5.2,'#fff5ab'),pos(x,y,k,angle))
}
function jeunePousse(x,y,k=1){
 const tige=pipe('M0 2V-39Q0 -54 -7 -70','#64b83c',10,3.7)
 return g('plant',tige+limbe(-5,-70,.89,-126,vertFonce)+limbe(4,-49,.97,-4),pos(x,y,k))
}
function fleurette(x,y,k=1){
 return g('plante-fleurie',pipe('M0 2V-115',vertFonce,10,3.5)+limbe(6,-30,.72,-3)+limbe(-4,-20,.68,-124,vertFonce)+fleur(0,-132,.92),pos(x,y,k))
}
function marque(x,y,r=0,k=1){
 return g('detachement',l('M-27 0H-50M-23 -19L-41 -34M-22 19L-42 34',7.9,'#006e64'),pos(x,y,k,r))
}
function cueillirFleur(a){
 const f=a.colors.skin
 const sol=g('au-sol',p('M23 375C55 343 119 343 174 348Q225 353 238 375Z',terre,7.5)+
 pipe('M126 355L126 284','#6bb93b',10,3.8)+limbe(132,342,.85,-7)+limbe(122,342,.90,-119,vertFonce))
 const main='M389 100L326 118C301 111 277 109 252 119L164 154Q149 161 153 175Q158 191 176 186L218 175L197 200Q181 212 189 226Q194 233 203 233Q199 248 215 254Q222 257 228 255Q233 269 248 267L282 258Q302 251 321 226L395 199'
 const ombre='M390 181L310 212Q292 243 244 250L231 251Q236 267 250 263L283 254Q305 245 320 222L392 196Z'
 const prise=g('prise',p(main+'Q401 147 389 100Z',f,0)+(f===white?'':p(ombre,shade(f,.85),0))+l(main,7.3)+
 l('M203 233L231 216M228 255L253 240M196 201L223 190',5))
 const tige=g('tige',pipe('M128 248Q156 180 160 90',vertFonce,11,3.7))
 const pouce=g('pouce',p('M280 157C253 169 232 174 210 173L151 171C128 169 124 196 144 204L206 219Q235 223 257 208',f,7.1)+l('M177 181Q174 190 173 199',4.5,shade(f,.64)))
 return sol+prise+tige+fleur(158,83,.97,7)+pouce+marque(126,266,8,.80)+fleche(45,148,-75,1.15)
}
function cueillirPomme(a){
 const f=a.colors.skin
 const branche=g('branche',p('M13 49Q86 27 166 46Q238 59 310 24L317 43Q256 81 166 72C111 65 88 61 16 83','#a56536',7.5)+limbe(224,63,.82,54,vertFonce))
 const pomme=g('pomme',l('M0 -53Q5 -76 -3 -100',10,'#472f21')+limbe(-3,-69,.68,-123)+
 p('M0 -55C-48 -82 -100 -35 -79 26C-70 60 -45 91 -14 79Q0 73 14 79C45 91 70 60 79 26C100 -35 48 -82 0 -55Z',red,7.8)+
 l('M-58 -10Q-55 -32 -34 -39',10,white)+l('M-14 -58Q0 -51 15 -58',5.4),pos(154,214,1.03))
 const paume='M317 378L261 342Q247 336 222 336L153 333Q126 331 105 316L47 267Q35 254 45 244Q51 237 60 239L50 228Q38 211 54 202Q66 195 81 211L145 256L190 260L246 204Q263 190 280 202Q301 221 314 272L386 298'
 const main=g('main-arriere',p(paume+'Q366 357 317 378Z',f,0)+(f===white?'':p('M51 265L105 300Q135 319 169 318L229 320Q262 319 281 332L333 363L318 374L258 338L150 330Q118 325 104 312Z',shade(f,.84),0))+l(paume,7.4)+l('M60 239L113 282L142 291',4.9))
 const pouce=g('pouce',p('M314 272C300 225 278 202 263 186Q248 170 231 180Q226 184 219 202L205 236L179 257C160 276 180 297 200 287L237 266Q254 260 262 245',f,7.5)+l('M237 266Q249 277 267 275M119 309Q145 320 173 317',5))
 return branche+main+pomme+pouce+marque(158,103,180,.59)+fleche(341,143,90,1.2)
}
function goutte(x,y,k=1,r=0){
 return g('eau',p('M0 -24C-5 -12 -17 0 -17 9C-17 31 17 31 17 9Q17 0 0 -24Z',eau,5.9)+l('M-7 9Q-7 15 -3 16',3.8,white),pos(x,y,k,r))
}
function arrosoir(){
 const poignee=pipe('M-45 -40C-103 -139 43 -151 63 -55',blue,21,7.6)+pipe('M-57 -35C-155 -39 -146 57 -68 40',blue,20,7.5)
 const bec=p('M100 165L244 87L263 112L128 212Z',blue,7.7)+p('M233 97Q237 76 257 67C284 54 310 72 317 99L239 132Q227 115 233 97Z',ice,7.4)+l('M241 118L309 89',5.8,'#37769e')
 const corps=p('M-76 -57Q0 -74 77 -57V58Q77 74 61 74H-60Q-76 74 -76 58Z',blue,7.8)+p('M-72 32Q0 51 73 24V58Q73 70 60 70H-60Q-72 70 -72 58Z','#146fc9',0)+oval(0,-56,77,13,'#204970',7)+l('M-51 -19V11',9,white)
 return g('arrosoir',bec+tr(poignee+corps,119,155,.87,30))
}
function potFleur(x,y,k=1,vide=false){
 return g('pot',p('M-89 0L-70 109Q-68 121 -56 121H56Q68 121 70 109L89 0Z',pot,7.9)+p('M-79 37H81L77 55H-76Z','#d2562c',0)+l('M-51 60L-47 91',8,'#ffc590')+
 box(-103,-1,206,38,10,'#ff9c55',7.5)+(vide?oval(0,3,102,20,terreFonce,7.6):''),pos(x,y,k))
}
function arroserPot(){
 return arrosoir()+potFleur(273,297,.78)+jeunePousse(273,292,.81)+g('pluie',goutte(252,162,.59,8)+goutte(297,144,.58,-4)+goutte(276,186,.53,3)+goutte(330,177,.54,-13)+goutte(219,178,.51,16))
}
function arroserArbre(){
 const tuyau=g('tuyau',pipe('M3 321C66 256 -35 99 65 92','#5cb54b',30,7.4)+p('M57 67H126V116H57Z',gold,7.5)+l('M80 69V113M103 69V113',6)+p('M123 73H173L191 59V125L173 111H123Z',gris,7.7),pos(18,28,.77))
 const arbre=g('arbre',p('M153 352Q168 322 231 324Q241 309 273 314Q335 311 380 344Q392 359 380 365C325 389 198 391 157 373Q142 368 153 352Z',terre,7)+
 p('M285 328Q297 280 294 209L276 178L297 181L309 210L337 174L352 190L323 231Q319 287 338 333Z','#ad6838',7.5)+
 p('M299 211C248 226 207 193 221 151Q186 91 247 70C254 14 330 1 348 55Q398 62 382 119C414 151 387 210 350 203Q323 225 299 211Z',feuille,7.6)+l('M241 125Q230 95 264 92Q264 53 292 50',8.4,'#c7f788'))
 return g('arbre-et-sol',arbre,pos(46,24,.89))+tuyau+g('jet',pipe('M173 98Q207 96 204 160',eau,12,3.8)+goutte(204,208,.66,0)+goutte(184,263,.63,14)+goutte(232,259,.59,-12)+goutte(210,295,.60,-3)+goutte(260,287,.63,-11))
}
function racines(x,y,k){
 return g('motte',p('M-64 0Q-61 -21 -40 -16Q-22 -35 2 -21Q26 -34 36 -14Q58 -21 65 0L50 72Q49 82 38 82H-38Q-48 82 -50 72Z',terre,7.3)+l('M-13 1L-17 25L-37 47M-17 25L-7 58M16 0L23 21L19 37L31 60',5.7,'#704024')+dot(-38,16,4.5,terreFonce)+dot(38,18,4.5,terreFonce),pos(x,y,k))
}
function planterSol(){
 return g('terrain',p('M14 333Q29 297 80 299C106 275 147 285 171 297Q244 284 303 302Q368 302 386 341Q393 356 365 367C249 393 92 391 29 365Q4 356 14 333Z',terre,7.9)+
 oval(179,334,95,31,terreFonce,7.7)+p('M98 341Q177 309 260 341Q176 377 98 341Z','#452920',0)+l('M52 335L59 332M310 349L320 351M323 324L336 327',5.5,'#6e421f'))+
 racines(178,165,1.03)+jeunePousse(178,151,1.1)+fleche(322,206,90,1.26)
}
function planterPot(){
 return potFleur(167,295,.81,true)+racines(167,198,.72)+fleurette(167,192,.86)+fleche(330,214,90,1.35)
}
export const items=[
 {code:'1A',slug:'cueillir-fleur',mot:'cueillir',concept:'n08.pick',scene:'Cueillir une fleur',ref:156,preset:'ghutra',skin:true},
 {code:'1B',slug:'cueillir-pomme',mot:'cueillir',concept:'n08.pick',scene:'Cueillir une pomme',ref:158,preset:'woman',skin:true},
 {code:'2A',slug:'arroser-pot',mot:'arroser',concept:'n08.water',scene:'Avec un arrosoir',ref:160,preset:'child',skin:false},
 {code:'2B',slug:'arroser-arbre',mot:'arroser',concept:'n08.water',scene:'Avec un tuyau',ref:162,preset:'woman',skin:false},
 {code:'3A',slug:'planter-terre',mot:'planter',concept:'n08.plant',scene:'En pleine terre',ref:164,preset:'shemagh',skin:false},
 {code:'3B',slug:'planter-pot',mot:'planter',concept:'n08.plant',scene:'Dans un pot',ref:164,preset:'shemagh',skin:false}
]
const drawings={'1A':cueillirFleur,'1B':cueillirPomme,'2A':arroserPot,'2B':arroserArbre,'3A':planterSol,'3B':planterPot}
export function dessiner4312r(code,profil={}){
 const r=items.find(t=>t.code===code)
 if(!r)throw Error('Geste inconnu')
 const a=profil.neutral?{...avatar(),isNeutral:true,colors:{...defaultColors,skin:white}}:typeof profil==='string'?initialAvatar(profil):Object.keys(profil).length?avatar(profil):initialAvatar(r.preset)
 return '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-12 -12 424 424" stroke-linecap="round" stroke-linejoin="round" role="img" data-pose="'+r.concept+'" data-revision="43.12r" data-essai="'+code[1]+'" data-etat="valide"><title>'+xml(r.mot+' — '+r.scene)+'</title>'+g('action',drawings[code](a))+'</svg>'
}
