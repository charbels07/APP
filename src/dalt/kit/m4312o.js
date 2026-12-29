/* Dālt CAA 43.12o — Six propositions pour relecture, sans mutation de la base. */
const navy='#091527',white='#ffffff',gold='#ffcc14',blue='#218ee9',lime='#89d537',red='#f14d42',ice='#83d5ff',deep='#1268bb';
const p=(d,c='none',w=7,s=navy)=>'<path d="'+d+'" fill="'+c+'" stroke="'+(w?s:'none')+'" stroke-width="'+w+'"/>'
const l=(d,w=5,c=navy)=>p(d,'none',w,c)
const dot=(x,y,r,c,w=7)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+(w?navy:'none')+'" stroke-width="'+w+'"/>'
const g=(key,content,t='')=>'<g data-part="'+key+'"'+(t?' transform="'+t+'"':'')+'>'+content+'</g>'
const tr=(x,y,k=1,a=0)=>'translate('+x+' '+y+') rotate('+a+') scale('+k+')'
const mirror='translate(400 0) scale(-1 1)'
const tone=(a,rate=.82)=>'#'+a.slice(1).match(/../g).map(x=>Math.round(parseInt(x,16)*rate).toString(16).padStart(2,'0')).join('')
const arrow=(x,y,angle=0,k=1,halo=false)=>{const d='M-48 -12H3V-29L50 0L3 29V12H-48Z';return g('sens',(halo?p(d,white,19,white):'')+p(d,lime,halo?7.7:6.6),tr(x,y,k,angle))}
function bouton(x,y,r){
 return g('bouton',dot(0,0,44,gold,7.4)+l('M-32 -5Q-28 -26 -8 -31',5.8,'#fff3a6')+
 p('M-34 21Q3 44 35 11Q28 35 6 40Q-20 43 -34 21Z','#ee9900',0)+
 [-11,11].map(u=>[-11,11].map(v=>dot(u,v,5.9,navy,0)).join('')).join('')+l('M-11 -11L11 11M-11 11L11 -11',4.2),
 tr(x,y,r/44))
}
function fente(x,y,k=1){
 return g('boutonniere',p('M-11 -34A11 11 0 0 1 11 -34V34A11 11 0 0 1 -11 34Z',white,6.7)+l('M-18 -44H18M-18 44H18',5,navy),tr(x,y,k))
}
function detailBouton(skin){
 const cote=p('M42 71L143 51Q158 48 162 64L202 316Q204 335 187 338L94 354Z',blue,7.3)+
 l('M126 56L172 340',4.9,'#0d5896')
 const pouce=(ox,oy)=>{
 const bord=Math.round(42+52*(142+oy-71)/283-ox)
 const raccord='Q53 146 '+bord+' 142L'+(bord+11)+' 200'
 const forme='M7 298L17 274C23 257 16 223 26 199L47 159'+raccord+'C82 193 87 180 94 171C108 151 135 167 124 188L107 217Q103 244 87 261Q87 280 73 303L62 332'
 const ombre='M45 323L66 285Q71 275 72 261Q96 239 95 215L120 175C127 178 123 185 120 193L104 216Q98 244 84 259Q84 281 69 303L59 329Z'
 return g('main',p(forme+'Q28 323 7 298Z',skin,0)+(skin===white?'':p(ombre,tone(skin,.84),0))+l(forme+'M'+(bord+11)+' 200Q'+(bord-2)+' 209 52 223M107 217Q97 219 93 226',7), 'translate('+ox+' '+oy+')')
 }
 return g('chemise',g('pan-droit',cote,mirror)+g('pan-gauche',cote))+bouton(114,145,41)+fente(273,145,.96)+
 g('gauche',pouce(-3,2))+g('droite',pouce(-6,36),mirror)+arrow(208,145,0,.75,true)
}
function chemise(){
 const base=p('M153 57L65 94Q49 102 43 118L8 213L76 241L99 185V348Q99 361 113 361H287Q301 361 301 348V185L324 241L392 213L357 118Q351 102 335 94L247 57Z',blue,7.8)
 const col=p('M143 42Q162 68 200 84L136 133L111 75Z',ice,7.2)+p('M257 42Q238 68 200 84L264 133L289 75Z',ice,7.2)
 return g('chemise',base+p('M143 42Q200 27 257 42L266 60L200 118L134 60Z',deep,6.8)+
 l('M22 183L85 211M378 183L315 211',5.3)+
 p('M138 68L200 240L262 68L200 91Z',white,5.4)+
 p('M133 107L169 88L218 228V361H182V240Z',ice,5.4)+
 p('M267 107L231 88L180 228V361H220V240Z',ice,5.4)+col)+
 bouton(131,179,27)+fente(267,179,.66)+bouton(200,260,20)+bouton(200,323,20)+arrow(205,179,0,.72,true)
}
function cintre(){
 const croc='M200 155V141C201 124 239 123 239 88A39 39 0 0 0 161 88'
 const cadre='M200 156L101 217Q89 224 91 235Q92 242 104 242H296Q308 242 309 235Q311 224 299 217Z'
 return g('tringle',p('M53 73H347Q357 73 357 83V97Q357 107 347 107H53Q43 107 43 97V83Q43 73 53 73Z','#afbfd4',7)+l('M54 83H345',4.1,white))+
 g('cintre',l(croc,24)+l(croc,10,white)+l(cadre,23.5)+l(cadre,10,gold))+
 g('tee-shirt',p('M152 178Q200 198 248 178L340 221Q351 226 347 236L322 291L279 270V366H121V270L78 291L53 236Q49 226 60 221Z',blue,7.7)+
 p('M152 178Q200 198 248 178Q234 228 200 228Q166 228 152 178Z',white,6.5)+
 l('M121 270V244M279 270V244',6.3)+l('M70 267L116 246M330 267L284 246M126 345H274',5.3,deep))+
 arrow(333,159,-90,.7)
}
function sac(){
 const u='M138 214Q137 152 169 101Q200 51 231 101Q263 152 262 214'
 return g('patere',dot(200,79,52,'#c8d6e6',7.4)+dot(200,52,6,navy,0))+
 g('anse',l(u,32)+l(u,18,'#324967'))+
 g('crochet',p('M184 99V80Q184 64 200 64Q216 64 216 80V99L221 117Q221 133 200 133Q179 133 179 117Z',gold,6.4)+dot(200,85,23,gold,6.6)+l('M188 84Q189 76 199 75',4.6,white))+
 g('cartable',p('M98 249Q62 249 62 276V328Q62 351 90 351H310Q338 351 338 328V276Q338 249 302 249Z','#354a67',7)+
 p('M88 278Q88 155 200 155Q312 155 312 278V344Q312 370 286 370H114Q88 370 88 344Z',red,7.8)+
 l('M113 259Q115 182 200 182Q285 182 287 259',6.8)+
 p('M128 224L146 234L134 253Q128 262 119 256Q109 251 115 242Z',gold,5.4)+
 p('M123 292Q123 264 151 264H249Q277 264 277 292V330Q277 342 265 342H135Q123 342 123 330Z','#ff8273',6.7)+l('M126 293H274M251 295V312',5.4))+
 arrow(308,98,90,1.13)
}
function echange(){
 const virage=p('M70 92Q114 21 226 44L235 14L310 88L209 115L217 84Q142 65 101 109Z',lime,7.6)
 return g('fleches',virage+g('retour',virage,'rotate(180 200 200)'))
}
function changer(){
 return echange()+g('disque',dot(102,205,73,red,8)+l('M51 193Q60 161 86 155',10,white))+
 g('carre',p('M250 126H348Q370 126 370 148V246Q370 268 348 268H250Q228 268 228 246V148Q228 126 250 126Z',blue,8)+l('M248 170V158Q248 146 260 146H271',9,white))
}
function vetements(){
 return echange()+
 g('tee-shirt',p('M77 149L8 186L31 236L55 224V301H169V224L193 236L216 186L147 149Q112 168 77 149Z',red,7.4)+p('M77 149Q112 168 147 149Q134 185 112 185Q90 185 77 149Z',white,5.8)+l('M55 224V208M169 224V208',5.5),'translate(4 -1) scale(.89)')+
 g('pull',p('M269 104L233 125Q224 131 223 141L204 248L239 254L255 191V267H343V191L359 254L394 248L375 141Q374 131 365 125L329 104Q299 121 269 104Z',blue,7.4)+p('M269 104Q299 121 329 104Q322 135 299 135Q276 135 269 104Z',white,5.8)+l('M207 228L244 234M391 228L354 234M257 244H341',5.4)+l('M261 191H337',15,ice),'translate(24 30) scale(.90)')
}
export const items=[
 {code:'1A',slug:'boutonner-detail',mot:'boutonner',concept:'n07.buttoning',scene:'Le bouton et la boutonnière',skin:true},
 {code:'1B',slug:'boutonner-chemise',mot:'boutonner',concept:'n07.buttoning',scene:'La chemise',skin:false},
 {code:'2A',slug:'suspendre-cintre',mot:'suspendre',concept:'n07.hang',scene:'Un vêtement sur cintre',skin:false},
 {code:'2B',slug:'suspendre-sac',mot:'suspendre',concept:'n07.hang',scene:'Un sac à un crochet',skin:false},
 {code:'3A',slug:'changer-formes',mot:'changer',concept:'n07.change',scene:'Remplacer une chose par une autre',skin:false},
 {code:'3B',slug:'changer-vetements',mot:'changer',concept:'n07.change',scene:'Changer de vêtement',skin:false}
];
const draw={'1A':detailBouton,'1B':chemise,'2A':cintre,'2B':sac,'3A':changer,'3B':vetements};
export function dessiner4312o(code,profil={}){
 const row=items.find(x=>x.code===code)
 if(!row)throw new Error("Variante inconnue")
 const skin=profil.neutral?'#ffffff':(profil.colors?.skin||profil.skin||'#ffbc81')
 if(!/^#[0-9a-f]{6}$/i.test(skin))throw new Error("Couleur au format #RRGGBB requise")
 return '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-12 -12 424 424" stroke-linecap="round" stroke-linejoin="round" role="img" data-pose="'+row.concept+'" data-revision="43.12o" data-essai="'+code[1]+'" data-etat="valide"><title>'+row.mot+' — '+row.scene+'</title>'+g('action',draw[code](skin))+'</svg>'
}
