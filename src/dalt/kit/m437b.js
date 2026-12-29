/** Dālt 43.7b. SVG modulaires. Seule la teinte des mains dépend du profil. */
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

const red='#f14d42',trace='#e33e3b',vert='#008e68',clair='#b5c6d8',azur='#1b83d8',gris='#375778',teal='#00aaa1'
const p=(d,f,w=7,s=ink)=>path(d,f,w,s),l=(d,w=6.4,c=ink)=>line(d,w,c)
const star=(x,y,s=1,c=gold,w=6.6)=>tr(p('M0 -56L17 -19L54 -16L27 11L33 51L0 31L-33 51L-27 11L-54 -16L-17 -19Z',c,w),x,y,s)
const ok=(x,y,s=1)=>tr(l('M-33 -2L-9 21L33 -24',13,vert),x,y,s)
const croix=(x,y,s=1)=>tr(l('M-22 -22L22 22M22 -22L-22 22',12,trace),x,y,s)
function outil(x,y,angle=-49,e=1,c=gold,mine=ink){
 const bois=p('M0 0L57 -22H258Q270 -22 270 -10V10Q270 22 258 22H57Z',c,7.4)
 const pointe=p('M0 0L57 -22L63 -12L57 -1L63 10L57 22Z','#ffe4ab',5.2)+p('M0 0L21 -8L25 -2L21 8Z',mine,4.2)
 const gomme=p('M219 -22V22H258Q270 22 270 11V-11Q270 -22 258 -22Z','#ff7972',6.5)+box(205,-22,24,44,2,'#bbcde1',5.7)
 return g('crayon',tr(bois+l('M63 -7H205',5,c===gold?'#db8412':shade(c,.76))+pointe+gomme,x,y,e,angle))
}
const feuille=()=>g('feuille',box(24,35,278,330,15,white,8))
const reperes=()=>l('M64 82H259M64 318H259',8,clair)
function crayonPrincipal(sous){
 const base=feuille()+g('reperes',reperes())+g('etoile',star(153,sous?184:200,1.22))
 const trait=sous?l('M60 269H249',13,trace):l('M231 245C192 315 60 293 60 200C60 86 247 82 247 200L247 211',12,trace)
 return base+g(sous?'soulignement':'cercle',trait)+(sous?outil(249,269,-61,.98,gold,trace):outil(247,211,-53,.82,gold,trace))
}
function pastille(x,y,r,c=red,w=7.8){
 return g('disque',dot(x,y,r,c,w)+tr(l('M-60 -15Q-53 -48 -20 -59',13,white),x,y,r/100))
}
const fleche=(x,y,angle,s=1,c=lime)=>tr(p('M-48 -12H3V-29L50 0L3 29V12H-48Z',c,6.4),x,y,s,angle)
function comparer(){
 const regard=p('M83 103L134 66V88H266V66L317 103L266 140V118H134V140Z',lime,7.4)
 return g('comparaison',regard)+pastille(104,247,88)+pastille(313,247,61,blue)
}



function peau(d,f,plis='',shadeD='',w=7.4){
 return path(d,f,0)+(f===white||!shadeD?'':path(shadeD,shade(f,.86),0))+l(d,w)+(plis?l(plis,4.8):'')
}
function mainLancer(f){
 return g('main',peau('M37 381L59 311C60 287 41 264 40 229L35 180C31 155 54 151 63 174L81 215L135 137C151 114 174 129 162 151L136 196L193 139C210 122 232 141 215 162L166 219L231 178C251 164 267 188 247 203L185 250L238 231C262 223 272 248 248 260L178 298Q158 314 134 325L116 381Z',f,
 'M81 215Q116 226 118 259M136 196L129 207M166 219L155 230M185 250L174 256M136 292Q149 276 166 271',
 'M56 335L63 308Q99 323 157 298L135 321L114 378H90L106 337Q75 343 56 335Z'))
}
function lancer(f){
 const arc=p('M61 130Q108 47 194 48L187 19L243 58L188 97L194 70Q113 72 61 130Z',lime,7)
 return mainLancer(f)+g('mouvement',arc)+pastille(318,93,66)
}
function mainsPrise(f){
 const arriere=peau('M61 380L64 331C64 305 25 277 18 231L9 189C4 168 23 164 31 184L27 154C25 133 46 131 52 150L54 124C54 102 77 102 80 124L88 101C93 82 115 88 112 110L108 169L115 226L141 273Q146 301 149 333L152 380Z',f,'M31 184L43 224M52 150L58 205M80 124L80 186M42 240Q61 246 72 260M79 322Q103 330 122 325','M22 229Q43 269 75 295Q39 283 22 229ZM66 330Q103 351 147 330L148 378H127L126 354Q92 349 66 330Z')
 const d='M116 292C113 278 103 266 91 259L74 211C68 187 93 179 105 199L127 233Q149 252 157 278C164 298 150 312 149 333'
 const paume=path(d+'L123 328Z',f,0)+l(d,7.4)
 return [arriere,paume]
}
function attraper(f){
 const [dos,face]=mainsPrise(f),miroir=s=>tr(s,400,0,-1,0,1)
 return g('doigts',dos+miroir(dos))+pastille(200,191,99)+g('mains',face+miroir(face))+g('direction',fleche(200,39,90,.84))
}


// Le support varie avec la consigne. La pointe du crayon est l'origine de son repère.
const motsGris=(x,y,width=170,rows=3,dy=43,color=clair)=>Array.from({length:rows},(_,i)=>l('M'+x+' '+(y+i*dy)+'h'+(width-(i%2?35:0)),8,color)).join('')
function miniPage(x,y,c){
 return tr(box(-83,-71,166,142,12,white,7)+c,x,y)
}
const ligneTexte=(x,y,s=1,c=gris)=>tr(l('M0 0q32 -42 43 -14t34 0q17 -28 28 -1T143 -4H169',8,c),x,y,s)
const notePage=()=>g('carnet',box(27,54,259,310,18,teal,8)+box(47,54,245,290,14,white,7)+[105,154,203,252,301].map(y=>l('M16 '+y+'h54',9)).join(''))
const calendrier=()=>box(27,103,280,248,15,white,8)+p('M27 162V118Q27 103 42 103H292Q307 103 307 118V162Z',coral,7.5)+l('M78 76V120M255 76V120',12)
const carre=(x,y)=>box(x-21,y-21,42,42,4,white,6)
const ligneItem=(y,x=78,n=118)=>carre(x,y)+l('M'+(x+43)+' '+y+'h'+n,8,gris)
const cadran=(x,y,r)=>tr(dot(0,0,57,white,7)+l('M0 -37V0L30 13',7.5)+dot(0,0,6,trace),x,y,r)
const trio=(x,y,r=1)=>tr(l('M-7 -20L1 -26V5M-7 35C-7 20 12 21 10 32Q9 37 -7 53H12M-8 80H10L-2 94Q14 90 10 104Q6 113 -8 109',5.7,azur),x,y,r)
function famillePapier(i){
 const base=feuille()
 const modele=box(23,16,212,124,13,'#eff7fc',7)
 const copie=box(28,226,260,158,12,white,7.4)
 const desc=fleche(123,182,90,.66)
 switch(i){
 case 539:return base+ligneTexte(61,126,1.09)+ligneTexte(61,212,1.08,ink)+l('M61 287H140',7,clair)+outil(243.52,207.68,-52,.84)
 case 541:return base+motsGris(66,107,191,1,30,gris)+l('M65 203H160M66 292H237',8,gris)+l('M170 214l9 1m8 -15l9 -1m-1 28l7 2m22 -9l6 3',5,gray)+tr(box(0,-37,161,74,10,'#fe858c',7.8)+box(59,-37,67,74,0,'#65bfeb',6.8)+l('M10 -22H44',6,'#ffc4c6'),211,197,1,-39)
 case 543:return base+g('contour',l('M214 184L245 187L199 232L210 298L153 267L96 298L107 232L61 187L126 180L153 116L173 163',8,ink))+outil(173,163,-34,.92)
 case 545:return base+star(157,208,1.62,white,4.8)+l('M110 196L149 173M124 214L180 180M131 236L198 192M134 253L190 215',14,'#57bb4c')+outil(190,215,-44,.96,'#62d947','#338e39')
 case 1017:return base+motsGris(60,88,194,2,48)+l('M55 286H260',6,gris)+l('M57 258C165 185 131 163 95 224C66 281 119 263 142 226C154 206 146 246 170 245Q180 246 197 233L214 247H246',7.4,azur)+outil(246,247,-56,.91,gold,azur)
 case 1037:return modele+motsGris(54,56,133,2,40,gris)+copie+desc+motsGris(58,275,133,2,40,gris)+outil(156,315,-41,1.08,gold,gris)
 case 1045:return base+l('M62 101H171M62 215H149M62 303H251',8,gris)+croix(219,104,1.15)+ok(199,220,1.15)+outil(237,192.4,-47,.82,gold,vert)
 case 1053:return base+ligneItem(100)+ligneItem(203)+ligneItem(304)+ok(83,188,1.03)+outil(117,163,-26,1.09,gold,vert)
 case 1065:return modele+p('M125 34L177 116H73Z',blue,6.5)+copie+desc+p('M125 254L183 357H66Z',blue,6.5)+outil(183,357,-48,1.03,gold,blue)
 case 1201:return notePage()+motsGris(97,112,157,2,50,gris)+ligneTexte(93,249,.89)+outil(243,245,-54,.91,gold,gris)
 case 1249:return calendrier()+l('M117 164V349M210 164V349M30 253H303',5,gray)+l('M144 196L181 231M181 196L144 231',11,trace)+outil(181,231,-45,1.04,gold,trace)
 case 1931:return base+motsGris(61,92,194,2,44,gris)+star(137,244,1.04,gold,6.3)+outil(192,228,-46,1.03,gold,ink)
 case 2233:return base+l('M57 248H264',7,gray)+l('M61 215L72 215M91 215L102 215M121 215L132 215M151 215L162 215M181 215L192 215M211 215L222 215M241 215L252 215',8,gris)+l('M61 215H182',10,azur)+outil(182,215,-44,1,gold,azur)
 case 2279:return base+l('M52 224H232',9,azur)+box(9,225,344,72,7,gold,7)+Array.from({length:13},(_,k)=>l('M'+(24+k*26)+' 229v'+(k%2?14:32),5.4)).join('')+outil(232,224,-51,.87,gold,azur)
 case 2281:return base+ligneItem(92)+ligneItem(185)+ok(78,86,.85)+ok(78,179,.85)+l('M56 285H258',6,clair)+ligneTexte(60,274,.89)+outil(210,271,-50,.99,gold,gris)
 case 2633:return base+ligneItem(98)+ligneItem(199)+ligneItem(300)+ok(78,92,.78)+croix(78,199,.70)+l('M121 300H175',8,azur)+outil(175,300,-48,1.08,gold,azur)
 case 2635:return box(38,153,259,226,14,white,8)+p('M49 53H78L126 17V131L78 98H49Z',teal,7)+l('M154 49Q182 74 154 101M177 28Q229 74 177 120',9,blue)+ligneTexte(72,225,1)+ligneTexte(72,308,.95)+outil(232,304,-62,1.06,gold,gris)
 case 2639:return base+motsGris(62,84,98,2,45,gris)+ligneItem(211)+ligneItem(298)+ok(78,205,.80)+cadran(256,90,1.28)+outil(213,298,-41,.85)
 case 2671:return base+motsGris(65,109,195,4,63,gris)+l('M61 94L251 310',14,trace)+outil(251,310,-59,.96,gold,trace)
 case 2673:return base+[100,188,278].map((y,j)=>dot(65,y,11,teal,5)+l('M100 '+y+'h'+[147,118,98][j],9,gris)).join('')+outil(198,278,-48,1,gold,gris)
 case 2683:return modele+ligneTexte(50,89,.9)+l('M44 75H207',10,trace)+copie+desc+ligneTexte(60,317,.96,azur)+outil(222,313,-57,1.03,gold,azur)
 case 2705:return base+motsGris(63,90,184,2,43,gris)+ok(147,240,1.92)+outil(210,194,-40,.85,gold,vert)
 case 2711:return base+motsGris(64,108,178,1,20,gris)+ligneTexte(64,219,1.03)+l('M64 299H240',8,gris)+l('M54 205H254',12,trace)+outil(254,205,-55,.84,gold,trace)
 case 3427:return base+Array.from({length:5},(_,k)=>l('M46 '+(161+27*k)+'h226',5,clair)).join('')+g('note',oval(135,236,23,17,ink,0)+l('M155 236V123L201 110',10))+outil(201,110,-22,.74)
 case 3433:return base+trio(73,112,1.5)+motsGris(126,94,127,3,101,gris)+outil(86,273,-28,1.14,gold,azur)
 case 3471:return base+motsGris(66,162,190,2,43,gris)+ligneTexte(67,287,.90)+l('M88 95H231',12,teal)+outil(219,283,-52,1,gold,gris)
 case 4516:return box(12,64,347,274,15,'#a46536',7)+box(31,83,309,236,6,'#08614a',5.7)+ligneTexte(56,214,.98,white)+tr(box(0,-14,151,28,6,white,6.1)+l('M10 7H141',4.6,'#c5d4dc'),221,210,1,-40)
 default:return ''
 }
}


function familleFormes(i){
 const bac=(x,c=gold)=>g('bac',tr(p('M-84 0H84L60 86H-60Z',c,7.6)+l('M-61 21H61',5.4,shade(c,.82)),x,263))
 const card=(x,y,c)=>tr(box(-67,-68,134,136,12,white,7.5)+c,x,y)
 const cube=(x,y,s=70,c=blue)=>box(x-s/2,y-s/2,s,s,6,c,7.4)
 switch(i){
 case 641:case 643:{
  const couleur=i===643
  const items=couleur?pastille(68,244,34,blue,6.4)+pastille(145,244,34,blue,6.4)+pastille(284,244,34,red,6.4):cube(106,236,76,red)+pastille(289,238,41)
  return items+bac(104)+bac(296)+pastille(297,66,44)+fleche(297,154,90,.69)+(couleur?pastille(104,68,44,blue):cube(104,69,84,red))+fleche(104,154,90,.69)
 }
 case 1041:case 1067:{
  const couleur=i===1067,forme=couleur?pastille(0,0,42,blue,6.5):p('M0 -44L49 39H-49Z',blue,6.7)
  const autre=couleur?cube(0,0,77,blue):p('M0 -44L49 39H-49Z','#ff9c2b',6.7)
  return card(90,202,forme)+card(310,202,autre)+l('M155 202H245',10,vert)+dot(155,202,10,vert,3.6)+dot(245,202,10,vert,3.6)
 }
 case 1043:return card(112,202,star(0,0,.84))+card(292,202,pastille(0,0,44,blue,6.3))+oval(112,202,95,95,none,10,trace)+fleche(112,51,90,.89)
 case 1787:return box(18,235,364,131,14,ice,7.5)+l('M200 238V363',7.5)+pastille(108,300,39,blue,6.5)+cube(291,300,76,'#ff9c2b')+pastille(108,74,53,blue)+cube(292,74,98,'#ff9c2b')+fleche(108,181,90,.75)+fleche(292,181,90,.75)
 case 2253:return l('M19 323H382',8)+box(33,240,81,83,6,coral,7)+box(156,177,82,146,6,gold,7)+box(280,110,82,213,6,teal,7)+tr(p('M0 -11H234V-32L287 0L234 32V11H0Z',lime,7),37,177,1,-26)
 default:return ''
 }
}



function familleGeste(i,f){
 if(i===1557||i===2103||i===2151){
  const paume=tr(mainLancer(f),308,0,.762,90)
  const bas=fleche(328,251,90,1.02)
  if(i===1557)return paume+pastille(207,270,61)+l('M270 91L303 64M290 122H334M283 153L317 178',9,teal)
  if(i===2103)return paume+pastille(177,303,65)+bas+l('M157 202V218M191 187V213',6.7,gris)
  return tr(paume,400,0,-1,0,1)+pastille(233,299,65)+fleche(76,255,90,1.06)
 }
 const petite=(x=0,y=99,s=.756)=>tr(mainLancer(f),x,y,s)
 switch(i){
 case 1925:{
  const cible=dot(300,108,90,white,7.5)+dot(300,108,67,teal,6)+dot(300,108,43,white,6)+dot(300,108,21,gold,5.7)
  return cible+petite(-6,111,.70)+pastille(144,139,50)+fleche(233,124,-12,.82)
 }
 case 1935:return tr(mainLancer(f),253,13,.62,90)+l('M42 355H361',8)+pastille(197,294,59)+l('M159 229L138 189',8,gris)+p('M244 225L314 109L289 98L354 65L353 137L331 122L264 237Z',lime,6.8)
 case 1941:return petite(-5,110,.696)+pastille(277,139,49)+p('M195 81A97 97 0 1 1 188 192L163 202L171 139L218 166L206 181A72 72 0 1 0 214 97Z',lime,6.4)
 case 3259:return tr(mainLancer(f),400,98,-.756,0,.756)+pastille(134,204,68)+p('M301 108Q211 12 94 57L85 37L43 92L113 105L103 81Q208 38 301 108Z',lime,6.4)
 case 3481:return petite(-4,94,.747)+pastille(312,96,68)+l('M139 140L231 71M190 182L236 140M214 216L272 180',9,teal)
 case 4169:return petite(-3,89,.78)+pastille(285,180,65)+p('M78 122C126 2 260 7 325 55L339 32L369 99L299 95L310 75C239 25 139 54 78 122Z',lime,7)
 default:return ''
 }
}

export const variantes={"circle.item.person":[22,null,false,"entourer","circle.item","circle.item.person"],"circle.item.neutral":[22,null,false,"entourer","circle.item","circle.item.person"],"underline.person":[24,null,false,"souligner","underline","underline.person"],"underline.neutral":[24,null,false,"souligner","underline","underline.person"],"compare.person":[26,null,false,"comparer","compare","compare.person"],"compare.neutral":[26,null,false,"comparer","compare","compare.person"],"throw.person":[28,"ghutra",false,"lancer","throw","throw.person"],"throw.neutral":[28,null,true,"lancer","throw","throw.neutral"],"throw.die.person":[28,"ghutra",false,"lancer","throw","throw.person"],"throw.die.neutral":[28,null,true,"lancer","throw","throw.neutral"],"catch.person":[32,"pony",false,"attraper","catch","catch.person"],"catch.neutral":[32,null,true,"attraper","catch","catch.neutral"],"write.person":[539,null,false,"écrire","write","write.person"],"write.neutral":[539,null,false,"écrire","write","write.person"],"erase.person":[541,null,false,"effacer","erase","erase.person"],"erase.neutral":[541,null,false,"effacer","erase","erase.person"],"draw.person":[543,null,false,"dessiner","draw","draw.person"],"draw.neutral":[543,null,false,"dessiner","draw","draw.person"],"colour.person":[545,null,false,"colorier","colour","colour.person"],"colour.neutral":[545,null,false,"colorier","colour","colour.person"],"n11.sign.person":[1017,null,false,"signer","n11.sign","n11.sign.person"],"n11.sign.neutral":[1017,null,false,"signer","n11.sign","n11.sign.person"],"n11.copy.person":[1037,null,false,"copier","n11.copy","n11.copy.person"],"n11.copy.neutral":[1037,null,false,"copier","n11.copy","n11.copy.person"],"n11.correct.person":[1045,null,false,"corriger","n11.correct","n11.correct.person"],"n11.correct.neutral":[1045,null,false,"corriger","n11.correct","n11.correct.person"],"n11.answerverb.person":[1053,null,false,"cocher","n11.answerverb","n11.answerverb.person"],"n11.answerverb.neutral":[1053,null,false,"cocher","n11.answerverb","n11.answerverb.person"],"n11.copy.shape.person":[1065,null,false,"copier","n11.copy.shape","n11.copy.shape.person"],"n11.copy.shape.neutral":[1065,null,false,"copier","n11.copy.shape","n11.copy.shape.person"],"n13.note.person":[1201,null,false,"noter","n13.note","n13.note.person"],"n13.note.neutral":[1201,null,false,"noter","n13.note","n13.note.person"],"n13.note.day.person":[1249,null,false,"noter","n13.note.day","n13.note.day.person"],"n13.note.day.neutral":[1249,null,false,"noter","n13.note.day","n13.note.day.person"],"n19.scorev.paper.person":[1931,null,false,"marquer sur une feuille","n19.scorev.paper","n19.scorev.paper.person"],"n19.scorev.paper.neutral":[1931,null,false,"marquer sur une feuille","n19.scorev.paper","n19.scorev.paper.person"],"n22.draw.person":[2233,null,false,"tracer","n22.draw","n22.draw.person"],"n22.draw.neutral":[2233,null,false,"tracer","n22.draw","n22.draw.person"],"n22.draw.line.person":[2279,null,false,"tracer","n22.draw.line","n22.draw.line.person"],"n22.draw.line.neutral":[2279,null,false,"tracer","n22.draw.line","n22.draw.line.person"],"n22.complete.form.person":[2281,null,false,"compléter","n22.complete.form","n22.complete.form.person"],"n22.complete.form.neutral":[2281,null,false,"compléter","n22.complete.form","n22.complete.form.person"],"n26.exercise.person":[2633,null,false,"exercice","n26.exercise","n26.exercise.person"],"n26.exercise.neutral":[2633,null,false,"exercice","n26.exercise","n26.exercise.person"],"n26.dictation.person":[2635,null,false,"dictée","n26.dictation","n26.dictation.person"],"n26.dictation.neutral":[2635,null,false,"dictée","n26.dictation","n26.dictation.person"],"n26.exam.person":[2639,null,false,"contrôle","n26.exam","n26.exam.person"],"n26.exam.neutral":[2639,null,false,"contrôle","n26.exam","n26.exam.person"],"n26.cross.person":[2671,null,false,"barrer","n26.cross","n26.cross.person"],"n26.cross.neutral":[2671,null,false,"barrer","n26.cross","n26.cross.person"],"n26.list.person":[2673,null,false,"lister","n26.list","n26.list.person"],"n26.list.neutral":[2673,null,false,"lister","n26.list","n26.list.person"],"n26.rewrite.person":[2683,null,false,"réécrire","n26.rewrite","n26.rewrite.person"],"n26.rewrite.neutral":[2683,null,false,"réécrire","n26.rewrite","n26.rewrite.person"],"n26.approve.work.person":[2705,null,false,"approuver","n26.approve.work","n26.approve.work.person"],"n26.approve.work.neutral":[2705,null,false,"approuver","n26.approve.work","n26.approve.work.person"],"n26.cross.word.person":[2711,null,false,"barrer","n26.cross.word","n26.cross.word.person"],"n26.cross.word.neutral":[2711,null,false,"barrer","n26.cross.word","n26.cross.word.person"],"n33.composer.person":[3427,null,false,"composer","n33.composer","n33.composer.person"],"n33.composer.neutral":[3427,null,false,"composer","n33.composer","n33.composer.person"],"n33.numeroter.person":[3433,null,false,"numéroter","n33.numeroter","n33.numeroter.person"],"n33.numeroter.neutral":[3433,null,false,"numéroter","n33.numeroter","n33.numeroter.person"],"n33.composer.texte.person":[3471,null,false,"composer","n33.composer.texte","n33.composer.texte.person"],"n33.composer.texte.neutral":[3471,null,false,"composer","n33.composer.texte","n33.composer.texte.person"],"write.board":[4516,null,false,"écrire au tableau","write.board","write.board"],"sort.person":[641,null,false,"trier","sort","sort.person"],"sort.neutral":[641,null,false,"trier","sort","sort.person"],"sort.colour.person":[643,null,false,"trier","sort.colour","sort.colour.person"],"sort.colour.neutral":[643,null,false,"trier","sort.colour","sort.colour.person"],"n11.match.person":[1041,null,false,"associer","n11.match","n11.match.person"],"n11.match.neutral":[1041,null,false,"associer","n11.match","n11.match.person"],"n11.find.person":[1043,null,false,"identifier","n11.find","n11.find.person"],"n11.find.neutral":[1043,null,false,"identifier","n11.find","n11.find.person"],"n11.match.color.person":[1067,null,false,"associer","n11.match.color","n11.match.color.person"],"n11.match.color.neutral":[1067,null,false,"associer","n11.match.color","n11.match.color.person"],"n18.order.person":[1787,null,false,"classer","n18.order","n18.order.person"],"n18.order.neutral":[1787,null,false,"classer","n18.order","n18.order.person"],"n22.order.person":[2253,null,false,"ordonner","n22.order","n22.order.person"],"n22.order.neutral":[2253,null,false,"ordonner","n22.order","n22.order.person"],"n16.release.person":[1557,"senior",false,"relâcher","n16.release","n16.release.person"],"n16.release.neutral":[1557,null,true,"relâcher","n16.release","n16.release.neutral"],"n19.aim.ball.person":[1925,"woman",false,"viser","n19.aim.ball","n19.aim.ball.person"],"n19.aim.ball.neutral":[1925,null,true,"viser","n19.aim.ball","n19.aim.ball.neutral"],"n19.bounce.ball.person":[1935,"woman",false,"rebondir","n19.bounce.ball","n19.bounce.ball.person"],"n19.bounce.ball.neutral":[1935,null,true,"rebondir","n19.bounce.ball","n19.bounce.ball.neutral"],"n19.practice.toss.person":[1941,"woman",false,"exercer","n19.practice.toss","n19.practice.toss.person"],"n19.practice.toss.neutral":[1941,null,true,"exercer","n19.practice.toss","n19.practice.toss.neutral"],"n21.drop.person":[2103,"senior",false,"lâcher","n21.drop","n21.drop.person"],"n21.drop.neutral":[2103,null,true,"lâcher","n21.drop","n21.drop.neutral"],"n21.drop.ball.person":[2151,"woman",false,"lâcher","n21.drop.ball","n21.drop.ball.person"],"n21.drop.ball.neutral":[2151,null,true,"lâcher","n21.drop.ball","n21.drop.ball.neutral"],"n31.renvoyer.balle.person":[3259,"woman",false,"renvoyer","n31.renvoyer.balle","n31.renvoyer.balle.person"],"n31.renvoyer.balle.neutral":[3259,null,true,"renvoyer","n31.renvoyer.balle","n31.renvoyer.balle.neutral"],"n33.projeter.balle.person":[3481,"woman",false,"projeter","n33.projeter.balle","n33.projeter.balle.person"],"n33.projeter.balle.neutral":[3481,null,true,"projeter","n33.projeter.balle","n33.projeter.balle.neutral"],"n39.relancer.person":[4169,"pony",false,"relancer","n39.relancer","n39.relancer.person"],"n39.relancer.neutral":[4169,null,true,"relancer","n39.relancer","n39.relancer.neutral"]}
export function dessiner437b(variant,profil,libelle='',instance='dalt'){
 if(!Object.hasOwn(variantes,variant))return null
 const [scene,preset,neutre,titre,key]=variantes[variant]
 const f=neutre?white:preset?avatar(profil??initialAvatar(preset)).colors.skin:null
 const action=scene===22||scene===24?crayonPrincipal(scene===24):scene===26?comparer():scene===28?lancer(f):scene===32?attraper(f):famillePapier(scene)||familleFormes(scene)||familleGeste(scene,f)
 if(!action)throw Error('Geste non prévu '+variant)
 return '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-12 -12 424 424" stroke-linejoin="round" stroke-linecap="round" role="img" data-pose="'+key+'" data-revision="43.7b"><title>'+xml(libelle||titre)+'</title>'+g('action',action)+'</svg>'
}
