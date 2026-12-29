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
function clothPattern(a,id){
 const {checks}=a.colors;
 return '<defs><pattern id="'+id+'" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'+box(0,0,20,20,0,a.colors.cover,0)+
 '<g opacity=".43">'+box(0,0,8,20,0,checks,0)+box(0,0,20,8,0,checks,0)+'</g>'+box(0,0,8,8,0,checks,0)+'</pattern></defs>'
}
function hairParts(a,id){
 const {headwear:h,hairStyle:k,agal}=a,{hair:f,cover:c}=a.colors;
 const fabric=h==='shemagh'?'url(#'+id+')':c;
 let back='',front='',drape='';
 if(h==='ghutra'||h==='shemagh'){
  back=path('M-90 -46Q-85 -118 0 -119Q85 -118 90 -46C107 -2 123 26 101 69L119 126Q86 141 53 111L0 80L-53 111Q-86 141 -119 126L-101 69C-123 26 -107 -2 -90 -46Z',fabric,8)+line('M-91 92Q-80 68 -84 25M91 92Q80 68 84 25',4);
  front=path('M-103 16Q-102 -43 -89 -65Q-71 -120 0 -119Q71 -120 89 -65Q102 -43 103 16Q83 -16 65 -42C37 -83 22 -52 0 -52C-22 -52 -37 -83 -65 -42Q-83 -16 -103 16Z',fabric,7);
  if(agal)front+=g('agal',pipe('M-88 -76Q0 -89 88 -76','#30323b',10,4)+pipe('M-92 -62Q0 -74 92 -62','#30323b',10,4));
 }else if(h==='hijab'){
  back=path('M-100 24Q-121 -102 -11 -117Q101 -123 104 -5Q108 41 80 75L98 109Q0 172 -98 109L-80 74Q-93 52 -100 24Z',c,8);
  front=path('M-98 32C-116 -61 -68 -116 0 -116C83 -116 117 -45 96 39Q84 83 43 96Q-21 126 -73 80Q-95 54 -98 32ZM-77 -2C-76 56 -46 90 0 90C46 90 79 57 77 -2C75 -46 36 -64 1 -64C-36 -64 -75 -46 -77 -2Z',c,6)+line('M-76 -18Q-58 -75 0 -74Q56 -74 76 -18',6,shade(c,.57));
  drape=path('M-88 65Q-55 96 -11 98Q51 103 86 63L97 106Q53 158 -17 141Q-59 134 -98 105Z',c,7)+line('M-49 113Q4 135 62 98',5,shade(c,.53));
 }else if(h==='kufi'){
  front=path('M-84 -5Q-84 -81 -77 -86Q-7 -126 77 -86Q85 -69 84 -5L71 -20L68 -43Q0 -63 -68 -43L-71 -20Z',k==='bald'?a.colors.skin:f,6);
  front+=path('M-91 -38L-86 -88C-66 -114 66 -114 86 -88L91 -38Q0 -70 -91 -38Z',c);
  front+=line('M-78 -62L-65 -77L-52 -66L-39 -81L-26 -68L-13 -84L0 -70L13 -84L26 -68L39 -81L52 -66L65 -77L78 -62',4,shade(c,.71));
 }else {
  const side=path('M-83 11Q-101 -26 -78 -69Q-53 -101 0 -102Q73 -100 85 -51Q96 -24 83 9L71 -8Q72 -45 44 -59C15 -34 -20 -22 -60 -35Q-73 -25 -73 4Z',f);
  if(k==='short')front=path('M-80 9Q-101 -22 -86 -53L-91 -69L-68 -67Q-68 -88 -42 -94L-47 -108L-21 -101Q1 -117 25 -102L46 -109L46 -95Q92 -85 87 -46L94 -39L78 7L70 -21Q55 -28 50 -57Q30 -40 3 -42L9 -54Q-20 -37 -49 -43L-62 -37L-71 -6Z',f);
  if(k==='side'||k==='pony'||k==='long'||k==='bob')front=side+line('M-57 -61Q-31 -51 -1 -70Q25 -88 48 -76',5,shade(f,.6));
  if(k==='pony')back=path('M-60 -76Q-105 -121 -123 -67C-138 -22 -107 38 -146 56Q-101 87 -81 43Q-85 68 -102 83Q-53 81 -56 21Z',f)+pipe('M-80 -76L-92 -50',gold,10,4);
  if(k==='long')back=path('M-88 -42C-111 7 -80 63 -116 119Q-70 156 -21 117L42 128Q78 149 114 115C88 70 112 -23 82 -57Q3 -143 -88 -42Z',f);
  if(k==='bob')back=path('M-87 -42Q-105 -15 -101 9Q-132 38 -98 61Q-112 96 -68 95Q-47 113 0 97Q38 119 71 94Q108 97 101 67Q128 39 102 10Q102 -27 82 -54Q-5 -140 -87 -42Z',f)+line('M-94 67Q-87 55 -88 35M96 46Q87 39 88 30',4,shade(f,.6));
  if(k==='coils')front=path('M-74 7Q-103 5 -93 -20Q-111 -40 -90 -56Q-94 -79 -71 -81Q-67 -107 -44 -98Q-32 -121 -10 -108Q8 -130 28 -108Q48 -116 59 -95Q91 -102 89 -72Q114 -52 94 -32Q105 -9 78 3L69 -18Q56 -24 58 -40Q40 -33 31 -52Q16 -39 0 -55Q-20 -36 -35 -51Q-38 -32 -58 -33Q-58 -19 -71 -15Z',f);
  if(k==='crop')front=path('M-80 7Q-102 -35 -71 -71Q-43 -103 0 -100Q73 -102 86 -51Q93 -17 80 8L70 -8L63 -46Q44 -70 14 -62Q-21 -54 -50 -64Q-70 -49 -71 -5Z',f);
 }
 return {back:g('hair-back',back),front:g(h==='none'?'hair':'headwear',front),drape:g('scarf',drape)}
}
function face(a,exp,turn,gaze){
 const {skin,hair,eyes}=a.colors,adult=['adult','senior'].includes(a.age),male=a.gender==='man',fem=a.gender==='woman',old=a.age==='senior';
 const closed=['rest5','weary5','laugh','cough','yawn','wash','stretch','sleep','tasty','thanks'].includes(exp);
 const x=0,gx=turn?3.7:gaze==='right'?5:0,gy=gaze==='down'?(turn?4.8:6):gaze==='up'?(turn?-2.2:-4):1;
 const chin=adult?(male?'Q78 70 41 86Q22 96 0 95Q-22 96 -41 86Q-78 70 -80 16':'C76 66 37 94 0 94C-37 94 -76 66 -80 16'):'C80 61 48 86 0 86C-48 86 -80 61 -80 16';
 let base=path('M-80 16C-88 -54 -54 -91 0 -91C54 -91 88 -54 80 16'+chin+'Z',skin,8);
 if(a.headwear!=='hijab'){
  const ear=path('M-76 -1C-107 -15 -112 39 -75 40',skin,7)+line('M-89 11Q-82 10 -79 19',4);
  base+=ear+tr(ear,0,0,-1,0,1)
 }
 let facial='';
 if(a.beard==='full'||a.beard==='short'){
 const full=a.beard==='full';
 facial+=path('M-78 17Q-64 49 -43 53C-28 30 28 30 43 53Q64 49 78 17Q83 '+(full?'104 0 110Q-83 104':'90 0 96Q-83 90')+' -78 17Z',hair,6);
 facial+=tr(path('M-37 39Q0 32 37 39C39 83 -39 83 -37 39Z',skin,0),0,0);
 }
 if(a.beard==='moustache')facial+=tr(path('M0 28Q26 23 36 41Q16 42 0 36Q-16 42 -36 41Q-26 23 0 28Z',hair,3),x,0);
 let features='';
 for(const r of [-1,1]){
  const cx=x+r*33,z=(adult?.86:a.age==='teen'?.93:1);
  let eye='';
  if(closed)eye=exp==='cough'?line(r<0?'M-12 -11L13 0L-12 10':'M12 -11L-13 0L12 10',8):line(exp==='laugh'?'M-15 2Q0 -16 15 2':'M-15 -1Q0 15 15 -1',7);
  else eye=oval(0,0,17,20,white,0)+line('M-17 -3C-16 -25 16 -26 17 -3',4.6)+oval(gx,gy,10.6,13.3,eyes,2.6)+oval(gx,gy+1,5.1,8,ink,0)+dot(gx-3,gy-5,2.6,white);
  if(fem&&!closed)eye+=line(r<0?'M-16 -8L-23 -12':'M16 -8L23 -12',4.5);
  const brow=['dislike','hungry','thirsty','refuse'].includes(exp)?(r<0?'M-16 -25Q-3 -26 12 -36':'M-12 -36Q5 -26 16 -25'):exp==='angry5'?(r<0?'M-18 -40L14 -23':'M-14 -23L18 -40'):exp==='unsure'?(r<0?'M-17 -23L13 -38':'M-13 -38L17 -23'):exp==='cough'?(r<0?'M-16 -38L13 -27':'M16 -38L-13 -27'):'M-14 -30Q-3 -41 14 -33';
  eye+=line(brow,male?8.5:5.5,old?shade(hair,.63):ink);
  if(old)eye+=line('M-13 22Q0 30 12 22',3,shade(skin,.64));
  features+=tr(eye,cx,0,z);
 }
 if(old)features+=line('M-14 -45Q0 -42 14 -45',2.7,shade(skin,.68));
 features+=adult?line('M2 12Q-9 23 6 23',5):oval(0,20,5.8,3.5,ink,0);
 const mouths={
  smile:line('M-27 42Q0 70 27 42',6.5),soft:line('M-15 46Q1 59 15 46',6),flat:line('M-11 47L11 47',6),
  hush:oval(0,48,6,8,ink,0),open:path('M-25 40Q0 44 25 40C21 81 -21 81 -25 40Z','#8e263c',6)+path('M-15 57Q0 49 15 57Q0 76 -15 57',coral,0),
  laugh:path('M-30 37Q0 41 30 37C27 86 -27 86 -30 37Z','#8c2942',6)+path('M-21 57Q1 48 20 57Q2 82 -21 57',coral,0),
  brush:box(-34,36,68,30,14,white,5)+line('M-31 51H31M-12 37V65M11 37V65',2.5,'#83939c'),
  cough:oval(0,49,14,16,'#ba4856',5),yawn:oval(0,50,15,20,'#9b2e48',6)+oval(1,58,10,6,coral,0),
  blow:line('M-6 34C10 30 12 43 2 45C12 47 10 60 -6 56',6)
 };
 const m=mouth03(exp)||mouths[exp]||mouths.soft;
 features+=tr(m,x,0,1,0,1);
 let glasses='';
 if(a.glasses!=='none'){
   const d=33,fw=26;
   glasses=line('M-78 -3L'+(x-d-fw)+' 0M'+(x-d+fw)+' 0Q'+x+' -7 '+(x+d-fw)+' 0M'+(x+d+fw)+' 0L79 -4',6);
   for(const t of [-1,1])glasses+=a.glasses==='round'?oval(x+d*t,0,fw,25,none,5.4):box(x+d*t-fw,-21,fw*2,42,9,none,5.4);
 }
 return {base:g('skin',base),features:g('beard',facial)+g('expression',features)+g('glasses',glasses)}
}
function head(a,id,x,y,size,exp='soft',turn=false,gaze='',ang=0,body=false){
 const k=a.isNeutral?1:body?({child:1.07,teen:.95,adult:.84,senior:.85})[a.age]:({child:1,teen:.96,adult:.92,senior:.93})[a.age];
 const s=size*k,yy=y+(size-s)*72,transform=pos(x,yy,s,ang);
 const hair=a.isNeutral?{front:'',back:'',drape:''}:hairParts(a,id),fc=a.isNeutral?blankFace(exp,turn,gaze):face(a,exp,turn,gaze);
 return {back:g('coiffure',hair.back,transform),main:g('head',fc.base+hair.drape+hair.front+fc.features,transform),x,y:yy,s,
  at:(v,dx,dy,z=1,rot=0)=>g('relative',tr(v,dx,dy,z,rot),transform)}
}
function blankFace(exp,turn,gaze){
 const x=0;
 let f=dot(0,0,87,white,9);
 for(const e of [-1,1]){
  const i=x+e*30;
  f+=exp==='angry5'?line('M'+(i-15)+' '+(e<0?'-40l30 17':'-23l30 -17'),7):['unsure','dislike','hungry','thirsty','refuse'].includes(exp)?line('M'+(i-14)+' '+(e<0?'-24l28 -13':'-37l28 13'),5):line('M'+(i-14)+' -28q12 -11 26 0',5);
  f+=['weary5','rest5','tasty','thanks'].includes(exp)?line('M'+(i-13)+' 0q13 14 26 0',6):dot(i,gaze==='down'?6:0,10);
 }
 return {base:f,features:g('expression',tr(mouth03(exp)||line('M-18 39Q0 57 18 39',6),x,0))}
}
function mouth03(exp){
 const map={
  unsure:line('M-18 49Q0 31 18 49',6),
  angry5:line('M-21 51Q0 27 21 51',7),rest5:line('M-22 40Q0 62 22 40',6),weary5:oval(0,44,10,14,'#963b48',6),happy5:path('M-30 37Q0 47 30 37C25 80 -25 80 -30 37Z','#952e40',6)+path('M-17 57Q1 48 17 57Q1 73 -17 57',coral,0),
  taste:oval(0,46,18,13,'#a63544',5),
  bite:path('M-25 34Q5 27 30 34Q33 68 3 69Q-20 69 -25 34Z','#a83a47',5)+box(-21,34,41,10,4,white,2),
  chew:line('M-13 42Q4 30 17 47',6)+line('M-47 23Q-58 34 -46 49M46 23Q57 34 47 49',5),
  swallow:line('M-14 40H14',6),
  lick:oval(0,42,15,9,'#9d233a',5)+path('M-7 43Q7 39 15 45C47 66 26 85 8 70Q-3 62 -7 43Z',pink,4),
  hungry:line('M-17 48Q0 33 17 48',6),
  thirsty:oval(0,47,11,14,'#ad424c',5),
  dislike:line('M-23 51Q0 29 23 51',6),
  refuse:line('M-20 43H20',6),
  tasty:line('M-27 38Q0 65 27 38',6)+path('M0 51Q20 48 25 39C38 59 12 75 0 51Z',pink,4),
  thanks:line('M-21 40Q0 59 21 40',6),
  mealSmile:line('M-26 37Q0 67 26 37',6)
 };
 return map[exp]||''
}

const pink="#ff7781",variants434={
 "rinse.neutral": [
  "rinse.neutral",
  null,
  "rincer"
 ],
 "rinse.person": [
  "rinse",
  "woman",
  "rincer"
 ],
 "rinse.plate.neutral": [
  "rinse.plate.neutral",
  null,
  "rincer"
 ],
 "rinse.plate.person": [
  "rinse.plate",
  "woman",
  "rincer"
 ],
 "wipe.table.neutral": [
  "wipe.table.neutral",
  null,
  "essuyer la table"
 ],
 "wipe.table.person": [
  "wipe.table",
  "elder",
  "essuyer la table"
 ],
 "n08.start.neutral": [
  "n08.start.neutral",
  null,
  "commencer"
 ],
 "n08.start.person": [
  "n08.start",
  "woman",
  "commencer"
 ],
 "n08.start.game.neutral": [
  "n08.start.game.neutral",
  null,
  "commencer"
 ],
 "n08.start.game.person": [
  "n08.start.game",
  "woman",
  "commencer"
 ],
 "mine.neutral": [
  "mine.neutral",
  null,
  "c’est à moi"
 ],
 "mine.person": [
  "mine",
  "teen",
  "c’est à moi"
 ],
 "yours.neutral": [
  "yours.neutral",
  null,
  "c’est à toi"
 ],
 "yours.person": [
  "yours",
  "elder",
  "c’est à toi"
 ],
 "cant.find.neutral": [
  "cant.find.neutral",
  null,
  "je ne trouve pas"
 ],
 "cant.find.person": [
  "cant.find",
  "senior",
  "je ne trouve pas"
 ],
 "dont.know.neutral": [
  "dont.know.neutral",
  null,
  "je ne sais pas"
 ],
 "dont.know.person": [
  "dont.know",
  "shemagh",
  "je ne sais pas"
 ],
 "need.quiet.neutral": [
  "need.quiet.neutral",
  null,
  "j’ai besoin de calme"
 ],
 "need.quiet.person": [
  "need.quiet",
  "child",
  "j’ai besoin de calme"
 ],
 "go.home.neutral": [
  "go.home.neutral",
  null,
  "je veux rentrer"
 ],
 "go.home.person": [
  "go.home",
  "ghutra",
  "je veux rentrer"
 ],
 "my.turn.neutral": [
  "my.turn.neutral",
  null,
  "à mon tour"
 ],
 "my.turn.person": [
  "my.turn",
  "pony",
  "à mon tour"
 ],
 "your.turn.neutral": [
  "your.turn.neutral",
  null,
  "à ton tour"
 ],
 "your.turn.person": [
  "your.turn",
  "school",
  "à ton tour"
 ],
 "turn.on.neutral": [
  "turn.on.neutral",
  null,
  "allumer"
 ],
 "turn.on.person": [
  "turn.on",
  "senior",
  "allumer"
 ],
 "turn.on.tv.neutral": [
  "turn.on.tv.neutral",
  null,
  "allumer"
 ],
 "turn.on.tv.person": [
  "turn.on.tv",
  "school",
  "allumer"
 ],
 "turn.off.neutral": [
  "turn.off.neutral",
  null,
  "éteindre"
 ],
 "turn.off.person": [
  "turn.off",
  "shemagh",
  "éteindre"
 ],
 "turn.off.tv.neutral": [
  "turn.off.tv.neutral",
  null,
  "éteindre"
 ],
 "turn.off.tv.person": [
  "turn.off.tv",
  "hijab",
  "éteindre"
 ],
 "search.neutral": [
  "search.neutral",
  null,
  "chercher"
 ],
 "search.person": [
  "search",
  "child",
  "chercher"
 ],
 "search.keys.neutral": [
  "search.keys.neutral",
  null,
  "chercher"
 ],
 "search.keys.person": [
  "search.keys",
  "man",
  "chercher"
 ],
 "find.neutral": [
  "find.neutral",
  null,
  "trouver"
 ],
 "find.person": [
  "find",
  "ghutra",
  "trouver"
 ],
 "find.keys.neutral": [
  "find.keys.neutral",
  null,
  "trouver"
 ],
 "find.keys.person": [
  "find.keys",
  "kufi",
  "trouver"
 ],
 "take.neutral": [
  "take.neutral",
  null,
  "prendre"
 ],
 "take.person": [
  "take",
  "pony",
  "prendre"
 ],
 "take.book.neutral": [
  "take.book.neutral",
  null,
  "prendre"
 ],
 "take.book.person": [
  "take.book",
  "woman",
  "prendre"
 ],
 "put.down.neutral": [
  "put.down.neutral",
  null,
  "poser"
 ],
 "put.down.person": [
  "put.down",
  "school",
  "poser"
 ],
 "put.down.book.neutral": [
  "put.down.book.neutral",
  null,
  "poser"
 ],
 "put.down.book.person": [
  "put.down.book",
  "teen",
  "poser"
 ],
 "knock.neutral": [
  "knock.neutral",
  null,
  "frapper à la porte"
 ],
 "knock.person": [
  "knock",
  "child",
  "frapper à la porte"
 ],
 "come.neutral": [
  "come.neutral",
  null,
  "venir"
 ],
 "come.person": [
  "come",
  "school",
  "venir"
 ]
}
const p=(d,f,w=6,c=ink)=>path(d,f,w,c), l=(d,w=5,c=ink)=>line(d,w,c)
const mirror=(content,axis=200)=>g('symetrie',content,'translate('+(2*axis)+' 0) scale(-1 1)')
const both=(content,axis)=>content+mirror(content,axis)
const shift=(s,x,y=0)=>g('scene',s,'translate('+x+' '+y+')')
const hasCuff=a=>a.outfit==='long'||a.outfit==='tunic'
const strokePiece=(d,c,w=6)=>p(d,c,0)+l(d,w)
const handShape=(a,d,folds='',w=5.7)=>g('main',p(d,a.colors.skin,w)+(folds?l(folds,4.1):''))
const rib=(a,d,folds='')=>g('manche-longue',p(d,a.colors.clothes,6)+(folds?l(folds,4):''))
function neck(a,x,y,r=1){
 const {skin,clothes}=a.colors
 let s=p('M-27 -59L-28 0C-23 28 23 28 28 0L27 -59Z',skin,6)
 if(a.outfit==='polo')s+=p('M-28 -6Q-20 13 0 19L-28 37L-47 5ZM28 -6Q20 13 0 19L28 37L47 5Z',clothes,5)+l('M0 20V56',4)
 if(a.outfit==='tunic')s+=p('M-29 -4C-19 15 19 15 29 -4L31 10Q26 22 6 24V59H-6V24Q-26 22 -31 10Z',clothes,4.8)
 return g('col',s,pos(x,y,r))
}
function form(a,id,x,y,s,exp='soft',turn=false,gaze='',tilt=0){
 return head(a,id,x,y,s,exp,turn,gaze,tilt)
}
const aquaCup='#00b5af',water='#30b9fc',cream='#fff1cd',orange='#ff9b21',steel='#c9d6e8'
const heart=(x,y,s=1)=>tr(p('M0 59C-15 47 -69 12 -69 -23C-69 -63 -21 -71 0 -39C22 -71 69 -63 69 -23C69 12 15 47 0 59Z',coral,9)+l('M-49 -20Q-47 -40 -30 -40',7,white),x,y,s)
const gleam=(x,y,s=1)=>tr(p('M0 -29Q6 -6 24 0Q5 6 0 29Q-5 6 -24 0Q-6 -6 0 -29Z',gold,4),x,y,s)
const drop=(x,y,s=1,c=water)=>tr(p('M0 -36C-9 -17 -25 -1 -25 14A25 25 0 0 0 25 14C25 -3 9 -17 0 -36Z',c,6)+l('M-12 10Q-14 22 -4 25',5,white),x,y,s)
const action=(s)=>g('action',s)
function fond(a,id,exp,tilt=0,turn=false){
 const c=a.colors.clothes, s=a.colors.skin, long=hasCuff(a)
 let h=form(a,id,200,127,.968,exp,turn,'',tilt)
 let shirt=p('M115 376L123 257Q125 230 133 228Q159 219 200 221Q241 219 267 228Q275 230 277 257L285 376Z',c)
 let left=strokePiece('M174 222C102 225 77 247 61 296Q92 297 120 308L129 268',c)+l('M129 268L121 303',5)
 let relaxed=(long?strokePiece('M174 222C94 225 52 272 53 376H115L129 268',c)+l('M56 354L117 356',4):
 p('M73 276C63 304 53 343 53 376H115L128 274Z',s)+left+l('M122 300L115 376',5.8))
 if(long)shirt=p('M115 376L121 266L107 259L115 233Q142 219 200 221Q258 219 285 233L293 259L279 266L285 376Z',c)
 const base=h.back+g('vetement',shirt)+neck(a,200,222,.93)
 return {base,face:h.main,relaxed,left,long,c,s}
}
function auCoeur(a,id,k){
 const heartIcon=k!=='chest', likes=k==='like'
 const {base,face,relaxed,left,long,c,s}=fond(a,id,k==='dislike'?'dislike':likes?'happy5':'mealSmile',k==='dislike'?-4:3)

 // Main appuyée sur la poitrine, pouce en haut.
 const chestLine='M74 276C62 311 51 361 83 367C116 375 167 336 204 312Q217 315 231 302L262 279C271 271 262 262 253 268L235 281L267 253C275 244 264 236 256 243L224 270L253 242C260 233 249 225 241 232L211 259L231 238C238 228 227 220 219 228L188 258L190 246C191 232 175 233 173 244L166 278L117 307L121 280Z'
 const hand=g('main-poitrine',p(chestLine,s,5.7)+l('M117 307L105 318M188 258Q187 268 192 276',4.5))
 const longSleeve=p('M115 233C90 240 73 254 63 316Q49 369 92 370Q122 374 204 315Q183 295 163 270L117 301L129 262L131 247Z',c,0)+l('M115 233C90 240 73 254 63 316Q49 369 92 370Q122 374 204 315Q183 295 163 270L117 301L129 262',6)+l('M151 279L192 324M117 301L103 314',4)
 const sleeve=g('manche',long?longSleeve:left)
 const sign=heartIcon?g('coeur',heart(347,98,.605)+(likes?'':l('M310 141L381 52',17,white)+l('M310 141L381 52',10,'#dc3036'))):''
 return base+mirror(relaxed)+face+hand+sleeve+sign
}

// Contrats de dessin 43.4. L'épaule commence au col, le poignet reste dans le contour du bras.
const red='#f25549', mint='#00bbae', pale='#e0f4ff', tan='#f7bc6a'
function buste434(a,id,{exp='soft',turn=true,gaze='down',angle=2,base=372,s=.868,y=121}={}){
 const {skin:f,clothes:c}=a.colors, long=hasCuff(a)
 const h=form(a,id,130,y,s,exp,turn,gaze,angle)
 const shirt=p('M56 '+base+'L64 254Q64 204 130 204Q183 203 202 256L209 '+base+'Z',c)
 const off=long?strokePiece('M108 205C34 206 19 269 14 '+base+'H65L76 254',c)+l('M16 '+(base-20)+'H66',4):p('M36 253C24 284 14 319 14 '+base+'H65L76 253Z',f)+strokePiece('M108 205C55 205 33 238 21 289Q48 289 72 300L77 257',c)+l('M71 299L65 '+base,5.8)
 const body=h.back+g('torse',shirt)+neck(a,130,205,.86)
 const sleeve=strokePiece('M108 205C55 205 33 238 21 280Q48 273 78 290L83 250',c)
 const shoulder=strokePiece('M152 205Q207 205 245 254Q225 266 215 291L193 271L182 246',c)
 return {body,face:(a.outfit==='polo'?neck(a,130,205,.86):'')+h.main,off,sleeve,shoulder,c,f,long}
}
const question=(x,y,s=1)=>tr(l('M-31 -19C-30 -66 31 -68 31 -28C31 -2 1 -5 1 18',14)+dot(1,46,8.5),x,y,s)
const contact=(x,y,s=1,ang=0)=>tr(l('M-24 -9L-38 -26M0 -15V-40M24 -9L38 -26',7),x,y,s,ang)
const fleche=(x,y,s,ang=0,col=lime)=>tr(p('M-45 -12H3V-28L43 0L3 28V12H-45Z',col,6),x,y,s,ang)
const croix=(x,y,s=1)=>tr(l('M-34 -34L34 34M-34 34L34 -34',22,white)+l('M-34 -34L34 34M-34 34L34 -34',14,red),x,y,s)
const cube=(x,y,s=1)=>tr(p('M0 -66L57 -35V32L0 65L-57 32V-35Z',gold,6)+p('M0 -66L57 -35L0 -3L-57 -35Z','#fff1ae',6)+p('M0 -3L57 -35V32L0 65Z','#ffa72e',6),x,y,s)
const pion=(x,y,s=1,col=red)=>tr(p('M-15 -13Q-12 9 -34 29H34Q12 9 15 -13Z',col,6)+dot(0,-25,24,col,6)+box(-38,25,76,16,6,col,6)+l('M-11 -26Q-11 -35 -2 -36',4,white),x,y,s)


function rincer(a,id,plate){
 const {body,face,sleeve,long,c,f}=buste434(a,id,{angle:4})
 const faucet=g('robinet',p('M384 109H299Q256 109 256 153V173H288V154Q289 140 302 140H384Z',steel)+box(251,166,43,17,5,steel,5.7)+l('M327 108V88',10)+l('M301 87H353',11)+l('M308 120H372',4,white))
 const up=plate?'M194 243L239 278L306 211L342 220Q293 312 263 326Q235 342 183 281Z':'M189 240Q231 271 336 272L336 315L249 329L186 281Z'
 const rear=g('bras-lointain',p(up,long?c:f)+strokePiece('M152 205Q201 204 232 249Q204 257 198 285L188 249',c))
 const object=plate?
  g('assiette',tr(oval(0,0,104,65,white,6)+oval(0,0,79,46,'#e6f6ff',5,'#71bde8')+l('M-65 -4Q-59 -27 -11 -32',5,white),278,272,1,-37)):
  g('pomme',p('M273 251Q282 224 266 213',none,7)+p('M279 233Q287 202 324 205Q316 233 279 233Z','#6dc641',5)+p('M275 247C239 224 204 243 207 274C209 314 235 349 273 334C313 354 342 308 342 271C340 245 314 230 275 247Z',red)+l('M226 269Q226 256 241 254',6,white))
 const far=plate?handShape(a,'M335 192C345 197 350 203 346 212Q359 207 361 221Q375 223 371 236Q379 246 364 257Q353 270 348 256Q337 254 337 245Q325 244 325 232Q311 230 318 214L325 200Q329 192 335 192Z','M346 212L335 227Q330 233 325 232M361 221L349 240L337 245M371 236L359 250L348 256'):
 handShape(a,'M328 256Q340 246 351 264Q361 272 354 282Q361 292 352 302Q357 319 340 323Q333 338 319 330Q312 325 316 316Q305 307 315 298Q302 288 314 281L331 276Q326 272 328 256Z','M354 282Q346 288 330 276M352 302L315 298M340 323L316 316')
 const stream=g('eau',l('M262 185V'+(plate?244:237)+'M283 185V'+(plate?260:242),6,'#1eb4ff')+l('M272 185V'+(plate?266:256),7,'#75dbff')+(plate?drop(258,279,.29)+drop(240,303,.24):l('M249 230L242 223M304 237L312 232',5,water))+drop(260,360,.42)+drop(292,379,.34)+drop(317,350,.4))
 const palm=plate?'M35 272C11 320 27 357 69 350L168 338Q195 354 225 351Q241 350 229 337Q210 332 204 314L229 321Q247 324 245 311C238 294 194 278 174 294L74 300L77 265Z':
  'M35 267C19 309 16 359 67 354Q109 350 192 329Q214 341 243 335Q256 334 255 324Q266 320 261 311Q273 308 266 296Q277 283 262 280L224 280L241 270Q256 259 238 255Q200 251 177 284L73 304L78 265Z'
 const folds=plate?'M74 300Q56 300 49 306M204 314L192 310M216 347L198 334':'M73 304L58 310M224 280L212 282M266 296L228 298M261 311L228 314M255 324L226 327'
 const front=p(palm,f,5.8)+l(folds,4.1)
 const cloth=long?strokePiece('M108 205C49 203 19 255 20 321Q22 362 73 355L182 340L168 290L75 300L83 249',c)+l('M155 293L168 341M75 300L55 308',4):sleeve
 return body+rear+faucet+object+stream+far+g('main-portante',front+cloth)+face
}
function essuyer(a,id){
 const {body,face,sleeve,long,c,f}=buste434(a,id,{s:.851,y:116,angle:6,base:325})
 const table=g('table',p('M59 282H350L394 362V384H7V362Z',tan)+p('M7 362H394V384H7Z','#dc9140'))
 const back=g('bras-arriere',p('M184 239L218 302L296 299L279 267L243 258L216 231Z',long?c:f)+strokePiece('M153 205Q214 206 230 249L199 270L187 246',c))
 const grip=handShape(a,'M239 282Q251 262 277 262Q297 260 317 278C322 287 313 292 304 287Q294 294 286 288Q277 292 263 283Z','M304 287L290 274M286 288L275 276')
 const towel=g('chiffon',p('M177 309Q189 302 204 303L287 306Q302 303 312 316L331 346Q333 355 314 351C277 344 260 362 222 353L140 348Q122 344 142 333Z','#27c8c0',5.6)+l('M148 338L192 340M282 339Q298 335 311 340',4,'#0b9392'))
 const palm=p('M36 257Q22 294 43 307C72 327 131 327 178 332Q188 345 220 346L243 353Q253 355 255 346Q269 350 269 341Q281 343 282 334Q295 333 288 322L262 304Q279 302 269 293Q261 288 238 294L204 296L164 289L89 269L79 245Z',f,5.7)+l('M262 304L247 300M178 332L168 324M255 346L226 329M269 341L237 320M282 334Q262 317 247 314M89 269Q73 265 62 271',4.3)
 const coat=long?strokePiece('M108 205Q24 200 25 275C24 321 90 328 178 334Q180 310 186 288L89 267L80 239',c)+l('M89 267Q69 265 58 273M170 287L163 331',4):
 strokePiece('M108 205Q49 201 27 263Q57 248 90 274L84 238',c)
 return body+back+table+grip+towel+g('bras-chiffon',palm+coat)+face+fleche(310,212,.93)
}


// Main placée sur le bord gauche, doigts derrière l'objet et pouce devant.
function livre(x,y){
 return tr(p('M-59 -45H56Q62 -45 62 -39V44H-51Q-62 44 -62 32V-39Q-62 -45 -59 -45Z',red)+p('M-50 24H62V44H-50Q-62 44 -62 34Q-62 24 -50 24Z',white,5.8)+l('M-44 -44V23',4,'#ac3933')+l('M-22 -20H40',6,white)+l('M-40 34H53',2.6,gray),x,y)
}
function saisir(a,id,k){
 const take=k.startsWith('take'), book=k.endsWith('book')
 const {body,face,off,c,f,long}=buste434(a,id,{exp:'soft',angle:take?1:8,gaze:take?'right':'down'})
 const y=take?213:302
 const scene=book?livre(323,y):cube(312,y,.845)
 const table=p('M103 362L127 327H380L393 362Z','#ffdc9c',5.8)+box(103,362,290,23,5,tan,5.8)
 const upper=p(take?
 'M202 246Q222 259 238 278L251 218Q250 190 274 187Q300 185 297 210L278 244Q268 337 234 339Q212 340 182 299Z':
 'M197 252L220 301L252 284Q280 269 295 296L270 323Q209 388 186 337L166 291Z',f)
 const shirt=long?strokePiece(take?
 'M152 205Q201 205 237 272L249 215L287 237Q267 344 231 341Q210 340 180 299L174 267':
 'M152 205Q201 205 222 299L244 283L269 329Q209 393 183 337L169 294L166 268',c)+l(take?'M245 232L282 248M237 272L233 288':'M233 289L258 337M222 299L210 305',4.2):
 strokePiece(take?
 'M152 205Q193 201 228 246Q197 261 185 302L171 281':
 'M152 205Q198 205 218 268Q181 272 165 300L155 265',c)+l(take?'M238 278L234 292':'M220 301L211 306',4)
 const grip=shift(g('prise-laterale',
 strokePiece('M249 8Q247 -1 260 -14L271 -27Q283 -40 297 -29L311 -16C321 -6 312 4 301 -2L288 -11Q306 0 304 14L297 26C294 32 281 36 269 29L259 23',f,5.8)
 +l('M288 -11L282 -12M303 12L287 2M296 25L280 15',4.3)),0,y-(take?0:9))
 const direction=fleche(316,take?85:145,1.12,take?-90:90)
 return body+off+face+g('support',table)+g('bras',upper+shirt)+g(book?'livre':'cube',book&&!take?shift(scene,0,10):scene)+grip+direction
}


// Main qui frappe et main qui invite. Les tracés du poignet suivent le sens du geste.
function appeler(a,id,knock){
 const {body,face,off,c,long,f}=buste434(a,id,{exp:knock?'soft':'happy5',turn:knock,gaze:'right',angle:knock?4:-4})
 const door=g('porte',box(227,40,159,330,4,'#cc8546',6)+box(241,55,132,315,3,'#ffd087',5)+box(257,78,98,120,9,'#f8bf6d',4.5,'#b67234')+dot(346,261,15,steel,5.5)+dot(342,257,5,white))
 const accent=knock?contact(299,138,.89,27):p('M392 143C372 64 321 48 268 81L252 56L229 122L301 129L283 105C325 75 365 95 392 143Z',lime,6)
 const hand=knock?
  'Q252 166 272 153Q280 142 290 149Q305 144 311 154Q326 157 320 173L315 193Q312 205 292 214':
  'Q282 203 294 186Q291 168 304 166Q305 154 318 154Q327 147 338 158C345 164 350 174 352 180L365 166C382 155 393 169 379 179L351 213Q342 224 321 231'
 const creases=knock?
  'M290 149Q280 153 278 163M311 154Q301 151 296 165M320 173Q317 164 309 172M266 192L266 183':
  'M304 166Q314 178 315 192M318 154Q331 168 332 190M352 180L351 197M294 186L300 199'
 const upper=knock?'M193 247L231 274L261 195':'M193 248L235 277L289 208'
 const end=knock?'C278 269 265 342 228 332L189 298Z':'Q297 331 248 338Q209 342 182 290Z'
 const bend=knock?'M231 274L227 285':'M235 277L228 290'
 const arm=p(upper+hand+end,f,5.8)+l(creases+' '+bend,4.2)
 const coat=long?strokePiece(knock?
 'M152 205Q185 203 231 274L258 189L299 215C272 303 264 360 188 314L183 275':
 'M152 205Q196 204 234 275L286 199L323 231Q289 340 244 341Q202 339 185 304L181 263',c)
 +l(knock?'M253 203L295 228M231 274L228 292':'M278 211L319 245M234 275L228 288',4):
 strokePiece('M152 205C180 205 197 223 221 244Q202 265 187 297L165 270',c)
 return (knock?door:'')+body+off+g('bras-et-main',arm+coat)+face+accent
}
function expression434(a,id,k){
 const quiet=k==='need.quiet'
 const {base,face,c,s,long}=fond(a,id,quiet?'rest5':'unsure',0)
 const hand='M113 263L91 280L69 220C78 212 83 205 79 187L78 163Q75 151 66 157L60 179L23 164Q13 162 12 172Q1 176 9 187Q7 195 20 201L42 216Q45 289 65 336C82 369 114 350 132 293Z'
 const fingers='M12 172L45 188M9 187L42 202M60 179L50 188M69 220L60 222'
 const limb=g('avant-bras',p(hand,s,5.8)+l(fingers,4))
 const upper=long?strokePiece('M177 222Q120 223 96 289L71 217L37 224Q60 371 98 352Q124 346 138 300L136 273',c):''
 const sleeve=strokePiece('M174 222Q125 220 88 269Q104 291 132 307L143 266',c)
 const sign=quiet?
 g('moins-de-bruit',tr(p('M-45 -16H-22L6 -41V41L-22 16H-45Z','#559ae1',7)+l('M19 -17Q39 0 19 17M29 -31Q61 0 29 31',5)+l('M-38 42L45 -43',17,white)+l('M-38 42L45 -43',11,red),343,66,.85)):
 question(56,83,.74)+question(344,83,.74)
 if(quiet){
 const shoulders=both(g('epaules',strokePiece('M173 222C121 220 95 235 71 289Q105 288 129 307L138 264',c)))
 const contour='M127 291C116 261 110 239 112 205Q130 192 133 167L139 143Q141 132 131 132L122 143L126 116Q126 104 116 104Q115 89 103 92Q90 89 89 108Q79 102 76 118L72 159Q62 151 58 161Q54 188 72 207Q62 261 49 303C38 338 65 362 95 345Q126 330 127 291Z'
 const front=p(contour,s,5.9)+l('M89 108L85 146M103 92L100 141M116 104L113 144M72 159L72 174M112 205L104 210',4)
 const coat=long?p('M70 202Q88 211 115 202Q119 242 128 283Q138 330 94 348C57 364 36 339 48 297Z',c,5.8)+l('M67 217Q90 224 116 217',4):''
 return base+shoulders+face+both(g('mains-sur-les-oreilles',front+coat))+shift(sign,10,-13)
 }
 return base+both(limb+(long?upper:sleeve))+face+sign
}


// Un même trousseau pour l'action de chercher et pour le résultat.
function cles(x,y,s=1){
 const key=color=>p('M-10 0V43H-20V60H-10V73H12V0Z',color,5)+dot(0,-11,23,color,5)+dot(0,-13,7,white,4)
 const ring=dot(-6,-21,28,white,6)
 return tr(ring+tr(key(steel),-19,-4,1,24)+tr(key(gold),11,-1,1,-22)+l('M-25 -41Q1 -65 13 -21',5.2),x,y,s)
}
// Fermeture du pouce et des doigts autour du manche, en deux plans.
function tenir434(a,id,objet,tele=false,exp='soft'){
 const {body,face,off,c,f,long}=buste434(a,id,{exp,angle:tele?0:2,gaze:tele?'up':'right'})
 const arm=p('M193 248L240 286L292 244C298 226 302 211 321 208Q342 197 354 219L367 251Q364 274 330 279L261 336Q232 353 199 320L178 294Z',f,5.9)+l('M240 286L231 294',4.2)
 const sleeve=long?strokePiece('M152 205C182 205 205 237 240 284L292 238L330 281L262 339Q233 355 201 324L178 297L171 265',c)+l('M281 249L318 291M240 284L230 293',4.2):
 strokePiece('M152 205Q194 203 230 256Q201 265 180 296L162 269',c)
 const grip=handShape(a,'M327 226Q323 217 336 211L350 208Q365 205 367 219Q382 225 378 237Q387 249 377 257Q374 270 360 272L349 274C338 276 333 266 338 259Q325 259 329 247Q317 244 322 232Z','M327 226L350 219M329 247Q334 240 361 233M338 259L366 251')
 const thumb=strokePiece('M294 244Q298 216 312 211L327 209Q337 208 340 218Q342 230 323 235L314 248',f,5.4)
 return body+off+g('bras',arm+sleeve)+face+objet+g('prise',grip+thumb)
}
function recherche(a,id,k){
 const ok=k.startsWith('find'), keys=k.endsWith('keys'), neg=k==='cant.find'
 if(!ok){
  const lens=dot(303,neg?148:119,74,pale,9)
  const handle=pipe(neg?'M318 217L358 295':'M309 187L358 295',blue,29,6)
  const inside=neg?croix(303,148,1.05):keys?cles(304,111,.9):question(303,119,.86)
  const detail=neg?question(301,32,.57):l('M245 45Q269 23 299 23M388 92Q398 125 387 148',5.5)
  return tenir434(a,id,g('loupe',handle+lens+inside+detail),false,neg?'unsure':'soft')
 }
 const {body,face,off,c,f,long}=buste434(a,id,{exp:'happy5',angle:0,gaze:'right'})
 const arm=p('M192 244L244 285L275 244C272 227 276 211 293 206L318 200C333 196 336 212 324 216L307 223L365 217C378 216 383 222 378 230Q395 230 391 242Q385 254 359 259Q337 268 305 270L263 334Q245 355 216 335L171 292Z',f)
 const folds=l('M244 285L237 296M310 223L322 232M378 230L339 237M315 269L302 270',4.3)
 const sleeve=long?strokePiece('M152 205Q196 205 243 283L272 238L311 271L264 337Q244 356 214 337L172 299L165 266',c)+l('M264 250L302 283M243 283L235 295',4):
 strokePiece('M152 205Q189 202 231 256Q197 272 180 300L164 270',c)
 const obj=keys?cles(306,130,1.24):cube(305,152,1.04)
 return body+off+g('bras',arm+folds+sleeve)+face+g('objet-retrouve',obj+contact(307,63,1.1))
}


function television(a,id,on){
 const view=on?box(238,45,141,84,3,ice,4)+p('M238 127L277 83L308 111L336 90L379 127Z',lime,4.3)+dot(341,69,13,gold,4):
 box(238,45,141,84,3,'#364664',4)+croix(307,87,.75)
 const screen=g('television',box(227,34,163,107,8,'#2c3951',6)+view+l('M259 141L248 155M360 141L371 155',7)+dot(310,135,2.8,on?lime:red))
 const remote=g('telecommande',tr(box(-25,-68,50,138,10,steel,6)+dot(0,-44,12,red,4.5)+l('M-3 -44V-47M-6 -42Q-2 -33 5 -42',2.5,white)+l('M-11 -20H11M-11 52H11',4),338,248,1,-10)+contact(325,170,.62,0))
 return screen+tenir434(a,id,remote,true)
}
function ampoule(on){
 const bulb=p('M295 144C295 116 268 117 268 79C268 12 364 12 364 79C364 117 338 116 338 144Z',on?gold:'#e6eefa',6)
 +l('M310 142V111L296 94M324 142V111L337 94',5)+l('M285 77Q285 58 306 52',5,white)
 +box(294,135,45,37,10,steel,6)+l('M295 148H337M296 160H336',4)
 return g('ampoule',bulb+(on?
 l('M316 14V1M269 31L257 17M252 78H237M269 120L254 132M365 31L379 16M381 78H395M365 120L381 132',7,'#ff9a14'):
 croix(316,75,1.06)))
}
function activer(a,id,k){
 const on=k.startsWith('turn.on'), start=k.startsWith('n08.start'), play=k.endsWith('game'), haut=start||on
 if(k.endsWith('tv'))return television(a,id,on)
 const {body,face,off,c,f,long}=buste434(a,id,{exp:start?'mealSmile':'soft',angle:4,gaze:'down'})
 const top=play?pion(316,97,1.34):[0,1,2,3].map(i=>box(230+i*43,77,32,39,4,i===0?mint:white,5)).join('')
 const but=dot(321,258,66,'#e0f8ea',6)+p('M304 217L360 258L304 299Z',lime,6)
 const toggle=box(261,196,116,170,14,'#eef7fc',6)+
 box(284,218,70,126,5,gray,6)+box(284,on?280:218,70,64,5,white,5)+l('M284 280H354',6)
 const actuateur=start?top+but:ampoule(on)+toggle
 const fore=haut?
 'M192 252L221 294L247 275Q248 260 261 253L305 229C320 221 329 237 316 246L289 263Q308 265 302 281Q310 290 299 299Q302 313 285 315L259 315L234 338Q203 365 178 313L169 282Z':
 'M191 254L217 303L246 297Q258 282 271 288L316 300C329 305 326 321 312 321L286 315Q301 327 291 336Q292 351 277 350Q270 360 258 356L238 346Q194 363 179 340L161 292Z'
 const details=haut?'M221 294L214 300M289 263L277 267M302 281L281 283M299 299L281 299':
 'M217 303L207 306M286 315L271 312M291 336L270 330M277 350L262 344'
 const arm=p(fore,f)+l(details,4)
 const sleeve=long?strokePiece(haut?
 'M152 205Q195 203 223 289L245 270L267 314L232 343Q202 366 175 316L165 291L161 261':
 'M152 205Q193 205 219 300L242 293L247 349Q197 367 176 341L161 305L155 259',c)
 +l(haut?'M236 279L257 323M223 289L211 298':'M228 297L233 352M219 300L208 303',4):
 strokePiece(haut?'M152 205Q193 203 215 265Q189 271 174 296L158 260':'M152 205Q193 203 215 265Q187 272 164 297L155 261',c)
 return body+off+g(start?'demarrage':'interrupteur',actuateur)+g('bras-et-index',arm+sleeve)+face
}


// Le locuteur reste à gauche. La couleur d'un vêtement n'est jamais le seul indice.
function brasIndicateur(a,id,haut=false){
 const {base,face,relaxed,long,c,s}=fond(a,id,'mealSmile',0,true)
 const out=haut?
 'M281 258L313 293L348 247L354 218L372 195Q381 184 393 191L421 147C428 136 443 145 438 157L409 206Q422 202 424 216Q431 224 421 235Q425 249 411 254Q395 270 381 272C367 304 340 363 311 358Q292 356 272 324Z':
 'M282 258L313 281L355 246L370 228Q382 215 400 215L437 213C448 213 451 228 438 231L414 234Q430 243 419 254Q425 266 411 272Q406 284 381 282L370 285C343 312 328 348 300 339Q283 334 266 309Z'
 const folds=haut?'M393 191L385 204M409 206L400 218M424 216L410 236M421 235L411 248M313 293L306 304':
 'M414 234L397 235M419 254L400 251M411 272L392 267M313 281L305 290'
 const skin=p(out,s,5.8)+l(folds,4.2)
 const sleeve=long?strokePiece(haut?
 'M285 233Q305 241 316 286L345 239L390 273Q344 369 311 360Q291 360 268 325L270 265':
 'M226 222Q280 221 313 279L350 242L381 285Q328 352 298 342Q281 336 262 309L253 267',c)+l(haut?'M338 249L383 284M316 286L307 299':'M339 253L370 295M313 279L302 290',4):
 strokePiece(haut?'M226 222Q296 222 319 281Q291 295 271 322L264 270':'M226 222Q281 222 305 257Q274 271 264 307L254 289',c)
 return base+relaxed+g('bras-qui-designe',skin+sleeve)+face
}
function appartenance(a,id,k){
 const home=k==='go.home',mine=k==='mine'
 const house=tr(p('M-66 -10V64H66V-10L0 -70Z','#ffe2aa')+p('M-87 -12L0 -87L87 -12L72 4L0 -55L-72 4Z',red)+box(-19,8,38,56,3,'#cf854b',6)+dot(6,38,3)+box(31,0,21,24,2,'#aff0fe',4),315,104,.88)
 if(home||mine){
 const perso=tr(auCoeur(a,id,'chest'),-41,53,.86)
 return perso+g('repere',home?house:cube(310,102,1.05))+fleche(302,231,1.04,home?-57:142)
 }
 return tr(brasIndicateur(a,id,true),-23,60,.83)+cube(313,86,.92)+fleche(258,195,.84,-39)
}
function tour434(a,id,moi){
 const other=avatar({colors:{skin:white,clothes:'#ff9b25'}})
 other.isNeutral=true
 const q=fond(other,id,'mealSmile',0,true)
 const voisin=mirror(tr(q.base+q.relaxed+mirror(q.relaxed)+q.face,2,142,.61))
 const moiFigure=moi?auCoeur(a,id,'chest'):brasIndicateur(a,id,false)
 const locuteur=tr(moiFigure,moi?-21:-31,142,.61)
 const top=p('M102 87C148 21 251 19 310 67L325 48L340 111L274 104L290 86C235 45 153 58 102 87Z',moi?'#dce3ed':lime,5.8)
 const bottom=p('M293 119Q212 177 114 134L100 148L83 94L142 99L130 114Q209 147 293 119Z',moi?lime:'#dce3ed',5.5)
 const disc=pion(moi?165:282,331,.72,red)
 const tab=box(21,353,358,24,7,tan,5.7)
 return voisin+locuteur+g('alternance',top+bottom)+g('tour-de-jeu',tab+disc)
}


export function dessiner434(variant,profil,libelle='',instance='dalt'){
 if(!Object.hasOwn(variants434,variant))return null
 const [pose,preset,titre]=variants434[variant]
 const k=pose.replace(/\.neutral$/,'')
 const a=preset?avatar(profil??initialAvatar(preset)):avatar({colors:{skin:white,clothes:aqua,pants:'#35425a'}})
 if(!preset)a.isNeutral=true
 if(!/^[a-zA-Z][a-zA-Z0-9_-]{0,79}$/.test(instance))throw Error('Identifiant de dessin invalide')
 const id=instance+'-tissu'
 let s
 if(k.startsWith('rinse'))s=rincer(a,id,k.endsWith('plate'))
 else if(k==='wipe.table')s=essuyer(a,id)
 else if(k==='knock'||k==='come')s=appeler(a,id,k==='knock')
 else if(['dont.know','need.quiet'].includes(k))s=expression434(a,id,k)
 else if(['mine','yours','go.home'].includes(k))s=appartenance(a,id,k)
 else if(k.endsWith('.turn'))s=tour434(a,id,k==='my.turn')
 else if(k.startsWith('search')||k==='cant.find'||k.startsWith('find'))s=recherche(a,id,k)
 else if(k.startsWith('take')||k.startsWith('put.down'))s=saisir(a,id,k)
 else if(k.startsWith('turn.')||k.startsWith('n08.start'))s=activer(a,id,k)
 if(!s)throw Error('Geste absent '+variant)
 return '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-12 -12 424 424" stroke-linejoin="round" stroke-linecap="round" role="img" data-pose="'+k+'" data-revision="43.4"><title>'+xml(libelle||titre)+'</title>'+(a.headwear==='shemagh'?clothPattern(a,id):'')+action(s)+'</svg>'
}
