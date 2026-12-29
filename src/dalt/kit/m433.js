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

const pink="#ff7781", variants433={
 "go.original": [
  "n41.go",
  "teen",
  "aller"
 ],
 "go.coils": [
  "n41.go",
  "child",
  "aller"
 ],
 "go.ponytail": [
  "n41.go",
  "pony",
  "aller"
 ],
 "go.hijab": [
  "n41.go",
  "hijab",
  "aller"
 ],
 "go.glasses": [
  "n41.go",
  "school",
  "aller"
 ],
 "go.ghutra": [
  "n41.go",
  "ghutra",
  "aller"
 ],
 "go.waves": [
  "n41.go",
  "senior",
  "aller"
 ],
 "n41.go.neutral": [
  "n41.go.neutral",
  null,
  "aller"
 ],
 "thanks.neutral": [
  "thanks.neutral",
  null,
  "merci"
 ],
 "thanks.person": [
  "thanks",
  "teen",
  "merci"
 ],
 "break.original": [
  "n41.break",
  "teen",
  "pause"
 ],
 "break.coils": [
  "n41.break",
  "child",
  "pause"
 ],
 "break.ponytail": [
  "n41.break",
  "pony",
  "pause"
 ],
 "break.hijab": [
  "n41.break",
  "hijab",
  "pause"
 ],
 "break.glasses": [
  "n41.break",
  "school",
  "pause"
 ],
 "break.ghutra": [
  "n41.break",
  "ghutra",
  "pause"
 ],
 "break.waves": [
  "n41.break",
  "senior",
  "pause"
 ],
 "n41.break.neutral": [
  "n41.break.neutral",
  null,
  "pause"
 ],
 "me.braids": [
  "n41.me",
  "pony",
  "moi"
 ],
 "me.chest": [
  "n41.chest",
  "man",
  "moi"
 ],
 "n41.me.neutral": [
  "n41.me.neutral",
  null,
  "moi"
 ],
 "hungry.neutral": [
  "hungry.neutral",
  null,
  "j’ai faim"
 ],
 "hungry.person": [
  "hungry",
  "hijab",
  "j’ai faim"
 ],
 "thirsty.neutral": [
  "thirsty.neutral",
  null,
  "j’ai soif"
 ],
 "thirsty.person": [
  "thirsty",
  "man",
  "j’ai soif"
 ],
 "like.neutral": [
  "like.neutral",
  null,
  "j’aime"
 ],
 "like.person": [
  "like",
  "kufi",
  "j’aime"
 ],
 "dislike.neutral": [
  "dislike.neutral",
  null,
  "je n’aime pas"
 ],
 "dislike.person": [
  "dislike",
  "woman",
  "je n’aime pas"
 ],
 "please.neutral": [
  "please.neutral",
  null,
  "s’il te plaît"
 ],
 "please.person": [
  "please",
  "elder",
  "s’il te plaît"
 ],
 "refuse.neutral": [
  "refuse.neutral",
  null,
  "je n’en veux pas"
 ],
 "refuse.person": [
  "refuse",
  "senior",
  "je n’en veux pas"
 ],
 "tasty.neutral": [
  "tasty.neutral",
  null,
  "c’est bon"
 ],
 "tasty.person": [
  "tasty",
  "shemagh",
  "c’est bon"
 ],
 "taste.neutral": [
  "taste.neutral",
  null,
  "goûter"
 ],
 "taste.person": [
  "taste",
  "child",
  "goûter"
 ],
 "bite.neutral": [
  "bite.neutral",
  null,
  "croquer"
 ],
 "bite.person": [
  "bite",
  "school",
  "croquer"
 ],
 "bite.bread.neutral": [
  "bite.bread.neutral",
  null,
  "croquer"
 ],
 "bite.bread.person": [
  "bite.bread",
  "school",
  "croquer"
 ],
 "fill.neutral": [
  "fill.neutral",
  null,
  "remplir"
 ],
 "fill.person": [
  "fill",
  "teen",
  "remplir"
 ],
 "squeeze.neutral": [
  "squeeze.neutral",
  null,
  "presser"
 ],
 "squeeze.person": [
  "squeeze",
  "kufi",
  "presser"
 ],
 "crack.egg.neutral": [
  "crack.egg.neutral",
  null,
  "casser un œuf"
 ],
 "crack.egg.person": [
  "crack.egg",
  "school",
  "casser un œuf"
 ],
 "cook.neutral": [
  "cook.neutral",
  null,
  "faire cuire"
 ],
 "cook.person": [
  "cook",
  "man",
  "faire cuire"
 ],
 "knead.neutral": [
  "knead.neutral",
  null,
  "pétrir"
 ],
 "knead.person": [
  "knead",
  "hijab",
  "pétrir"
 ]
}
// Dālt 43.3. Seuls les 51 identifiants déclarés plus haut sont admissibles.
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



// Les deux mains serrent le fruit ou écartent les coquilles au-dessus du bol.
function bol(juice){
 let rim=oval(200,329,95,19,'#e4f6ff',6)
 let mix=oval(200,335,84,14,juice?gold:cream,4)
 let front=p('M105 329C124 352 276 352 295 329C289 371 259 394 200 394C141 394 111 371 105 329Z',aquaCup)
 return [g('bol-interieur',rim+mix),g('bol-bord',front)]
}
function paire(a,id,fruit){
 const {skin,clothes:c}=a.colors, long=hasCuff(a)
 const h=form(a,id,200,108,.837,'soft',false,'down',fruit?6:0)
 const shirt=p('M118 339Q119 307 116 259L88 231Q82 185 200 182Q318 185 312 231L284 259Q281 307 282 339Z',c)
 const sleeve=strokePiece('M174 183C111 183 88 191 63 237Q84 236 110 256L119 239',c)+l('M119 214Q124 228 117 243',4)

 const [b1,b2]=bol(fruit)
 let middle
 if(fruit){
  middle=g('demi-citron',p('M128 260Q132 214 199 214Q266 214 272 260Q244 287 200 286Q156 288 128 260Z',gold)+oval(200,266,54,19,'#fff5c2',5)+oval(200,266,44,13,gold,0)+l('M157 267H243M173 255L227 277M173 277L227 255M200 254V278',3,white))
   +g('jus',drop(188,296,.43,'#ffbe0b')+drop(215,313,.36,gold))
   +g('pression',arrow(63,166,33,.76)+arrow(337,166,147,.76))
 }else{
  middle=g('blanc-et-jaune',p('M157 257Q198 275 243 257C217 283 216 284 222 306C228 326 214 339 200 339C181 339 172 323 179 305Q187 282 157 257Z','#fff8de',5)+dot(200,313,17,orange,4)+l('M191 311Q192 304 198 304',4,white))
    +g('coquilles',both(p('M187 245L178 257L185 266L172 270L174 287C151 284 128 268 134 246Q143 214 174 234Z','#ffbf80',5.5)+l('M148 261Q153 271 161 273',4,'#ce7e44')))
    +g('fissure',long?'':l('M200 240V226M190 241L185 230M210 241L215 230',5))
 }
 const crease=fruit?'M179 251Q168 238 157 238M170 263Q161 252 151 250M160 273Q151 263 144 262M128 267L135 260':'M173 248Q165 237 153 234M164 259Q157 248 145 246M153 268Q147 260 138 257M122 263L127 257'
 const arm=fruit?
 'M69 232Q39 265 45 290C51 318 88 292 107 275Q120 274 128 267L146 278Q158 283 160 273Q171 272 170 263Q181 262 179 251Q190 248 182 238C174 228 153 222 144 225C129 230 122 249 108 251L100 252L105 244Z':
 'M69 232C56 247 34 279 46 295Q59 313 105 272Q117 271 122 263L138 272Q149 278 153 268Q163 268 164 259Q174 258 173 248Q184 245 177 235C169 225 147 216 134 222C119 228 118 250 103 253L100 253L105 244Z'
 const seam=fruit?'M100 252Q80 253 68 264':'M100 253Q78 254 66 264'
 const wrist=long?rib(a,'M68 229C43 259 33 282 49 299C63 313 95 291 119 274Q112 261 112 245L101 249L107 239Z','M101 249C87 251 74 256 68 264M102 250Q101 261 110 280'):''
 const armPair=both(g('main-et-avant-bras',p(arm,skin,5.7)+l(crease,4.1)+(long?wrist:l(seam,4))))
 const shoulders=both(long?p('M170 184C111 183 87 191 57 247Q79 246 105 248L120 246L124 210',c,0)+l('M174 183C111 183 87 191 57 247',6)+l('M119 212Q124 231 114 248',4):sleeve)
 return h.back+g('buste',shirt)+neck(a,200,183,.81)+b1+middle+armPair+g('epaules',shoulders)+h.main+b2
}
function cuisine(a,id,k){
 if(k==='knead')return petrir(a,id)
 if(k==='cook')return cuire(a,id)
 if(k==='fill')return remplir(a,id)
 return paire(a,id,k==='squeeze')
}

function petrir(a,id){
 const {clothes:c,skin}=a.colors, long=hasCuff(a)
 const h=form(a,id,200,112,.862,'soft',false,'down',4)
 const b=p('M117 325Q134 270 117 229L133 196Q177 177 229 186Q270 190 284 209Q268 271 283 325Z',c)
 const plan=g('plan-de-travail',p('M48 326H352L387 385H13Z','#fabe73')+l('M52 370H348',4,'#d5924b'))
 const dough=g('pate',p('M87 354C87 327 112 306 142 305Q200 301 257 305C289 307 314 328 313 354C312 372 290 374 262 373Q201 371 138 373C112 374 87 373 87 354Z','#fff0bf')+p('M93 353C99 363 161 349 199 359C254 367 280 352 308 353Q309 370 264 370H137Q90 371 93 353','#ffda90',0))
 const side=g('bras',p('M78 219Q43 252 55 271Q69 296 115 321Q117 338 138 341L168 349Q177 353 179 347Q190 350 191 343Q199 344 193 333Q194 324 176 315Q163 307 137 305L99 260L121 239Z',skin,5.8)
     +l('M179 347Q168 337 153 332M191 343Q180 331 163 325M193 333Q187 325 175 319M115 321L111 316',4))
 const short=strokePiece('M172 185C118 184 107 193 68 226Q87 235 108 253L126 229',c)+l('M115 206Q138 221 114 246',4)
 const coat=p('M172 185C118 184 103 193 59 242Q43 262 61 282Q84 309 114 323Q117 307 138 300L103 260L126 231Q141 211 172 185',c,0)+l('M172 185C118 184 103 193 59 242Q43 262 61 282Q84 309 114 323Q117 307 138 300L103 260L126 231',6)+l('M114 206Q137 221 118 242M103 260Q92 248 79 249M101 315Q107 296 127 291',4.3)
 const fore=both(side+g('manche',long?coat:short))
 return h.back+g('buste',b)+neck(a,200,186,.85)+plan+dough+fore+h.main
}
function cuire(a,id){
 const {skin,clothes:c}=a.colors, long=hasCuff(a)
 const h=form(a,id,147,104,.815,'soft',true,'down',6)
 const b=p('M62 363L73 226Q80 180 144 180C213 180 227 200 236 241L240 363Z',c)
 const right=g('bras-droit',p('M205 212L231 261C251 288 299 268 334 279L345 255C323 237 302 233 269 231Q245 198 222 196Z',long?c:skin)+
 (long?rib(a,'M222 203Q244 210 269 231Q300 231 329 241Q318 254 318 274L273 273L219 253Z','M317 238L309 267'):'')+
 (long?p('M169 182C212 182 240 187 269 231L229 253L203 219Z',c,0)+l('M169 182C212 182 240 187 269 231M205 213Q212 227 216 255',6):strokePiece('M170 182Q224 179 256 228Q230 229 216 250L207 233',c)+l('M205 213L214 257',4.4)))
 const cuisiniere=g('plaque',box(91,352,257,37,11,'#607a98',6)+dot(325,370,9,coral,5)+[151,188,225,262].map(x=>tr(p('M0 -23Q-26 1 -11 11Q0 16 11 11Q23 3 0 -23Z',orange,4.3),x,339)).join(''))
 const pan=g('casserole',box(80,275,277,26,10,steel,6)+p('M111 263H312V325Q312 343 290 343H133Q111 343 111 325Z',steel)+p('M117 278Q130 284 141 285V338H131Q116 338 117 325Z','#eaf1fd',0)+oval(211.5,263,100,23,'#e7eff9',6)+oval(211.5,267,88,16,'#ff8a29',4.5)+l('M148 264Q173 261 195 264Q220 268 191 274',4,'#ffcd66')+dot(261,261,6,'#ffdb7c',2.6,'#c86722')+dot(278,268,4,'#ffdb7c',2.5,'#c86722'))
 const steam=shift(g('vapeur',l('M259 222C279 204 237 189 258 162M286 222C306 193 264 178 286 147M314 222C334 202 293 181 315 163',6,'#577586')),15,-8)
 const hold=g('main-poignee',strokePiece('M326 243Q344 242 359 249C380 256 380 295 361 303Q355 315 342 307Q330 308 332 296L334 286Q326 286 323 271L319 271',skin,5.7)+l('M342 307Q351 296 348 282M361 303Q367 290 362 276M334 286L336 276',4))
 const spoon=g('cuillere-bois',p('M133 205Q125 191 134 187Q143 183 149 194L215 266Q211 272 195 270Z','#ba7337',5.5))
 const arm=p('M57 211Q15 244 17 279C21 310 67 295 111 265Q119 269 132 262Q143 270 151 260Q165 260 164 249Q177 245 171 235Q183 231 173 217Q153 196 136 205Q120 211 108 229Q89 238 68 239L85 221Z',skin,5.7)+l('M171 235Q160 219 145 218M164 249Q157 235 139 232M151 260Q147 250 133 246M132 262L126 257M68 239Q55 239 45 247',4.3)
 const sleeve=strokePiece('M122 182Q73 177 36 229Q67 220 85 243L101 219',c)+l('M94 200Q109 213 92 235',4)
 const cuff=p('M121 182Q71 176 32 232Q11 261 16 282C25 310 64 297 115 266Q111 246 103 228L96 230L102 217L121 182Z',c,0)+l('M121 182Q71 176 32 232Q11 261 16 282C25 310 64 297 115 266Q111 246 103 228L96 230L102 217',6)+l('M94 200Q109 213 96 230M96 230Q63 230 44 249M92 231L104 273',4)
 return h.back+b+right+neck(a,147,181,.77)+h.main+steam+cuisiniere+pan+hold+spoon+g('main-cuillere',arm)+g('manche',long?cuff:sleeve)
}

// Verre sous le jet, pouce derrière le verre et doigts devant.
function remplir(a,id){
 const {clothes:c,skin}=a.colors,long=hasCuff(a)
 const h=form(a,id,129,120,.875,'soft',true,'down',4)
 const shirt=p('M57 377L63 262Q58 204 124 205Q189 199 193 249L205 303L214 377Z',c)
 const rear=p('M194 234C210 236 238 263 265 306L253 331C214 320 203 299 197 270Z',long?c:skin)+strokePiece('M150 204C208 205 214 228 242 260Q218 265 201 282L193 249',c)+l('M193 249L205 303',5)
 const faucet=g('robinet',p('M380 105H305Q270 105 270 143V165H303V146Q303 138 313 138H380Z',steel)+box(263,158,47,17,4,steel,6)+l('M329 104V85',10)+l('M303 84H355',11)+l('M318 116H364',5,white))
 const hand=p('M41 272C27 314 23 357 59 365C96 372 174 348 216 342Q237 355 261 334L273 313L268 277Q261 256 248 265Q241 272 238 290L209 304Q136 304 82 315L88 277Z',skin)+l('M82 315Q70 317 63 323',4.5)
 const sleeve=strokePiece('M106 205C57 208 36 239 26 293Q57 290 85 301L92 261',c)+l('M90 269L81 309',5)
 const cuff=p('M105 205C60 203 34 247 28 299Q16 359 56 366C88 374 169 352 215 345Q211 323 213 301Q159 300 83 315L92 256L112 234Z',c,0)+l('M105 205C60 203 34 247 28 299Q16 359 56 366C88 374 169 352 215 345Q211 323 213 301Q159 300 83 315L92 256',6)+l('M200 301L202 348M83 315Q66 318 58 325',4)
 const cup=g('verre',p('M235 239H342L329 364Q286 380 248 364Z','#edfaff')+oval(288,239,53,10,'#daeeff',5.3)+p('M245 286Q264 292 283 285Q310 294 333 286L324 359Q286 372 253 359Z',water,0)+l('M320 300L316 344',5,white))
 const stream=g('eau',l('M277 180V241M296 180V241',6,water)+l('M286 180V245',6,'#85dcff')+l('M279 273L274 263M293 274L302 261',4.7,water))
 const fingers=g('doigts-sur-verre',strokePiece('M209 304C224 302 244 287 267 285Q279 284 278 295Q277 300 270 302Q287 298 287 309Q287 315 278 317Q286 319 283 327Q281 332 272 332Q277 342 263 345C244 348 225 349 214 342',skin,5.6)+l('M270 302L248 307M278 317L251 322M272 332L253 335',4))
 const signal=g('niveau',arrow(366,300,-90,.89))
 return h.back+shirt+rear+neck(a,129,205,.86)+g('bras-porteur',hand)+cup+stream+fingers+g('manche',long?cuff:sleeve)+h.main+faucet+signal
}



// Même axe bouche/objet pour le modèle neutre et les différentes morphologies.
function bouche(a,id,k){
 const {skin,clothes:c}=a.colors, long=hasCuff(a)
 const spoon=k==='taste',loaf=k==='bite.bread'
 const h=form(a,id,138,133,.957,spoon?'taste':'bite',true,'down')
 const b=p('M68 376L78 259Q61 225 137 225Q228 225 232 279L239 376Z',c)
 const opposite=p('M36 279Q18 316 18 376H68L78 282Z',long?c:skin)
 const relax=long?strokePiece('M116 225C42 228 21 274 17 376H68L78 276',c)+l('M22 356L68 358',4):strokePiece('M115 225C62 228 35 249 22 306Q49 309 72 318L80 274',c)+l('M73 310L68 376',5.2)
 const opening=spoon?
  'M255 274L282 297Q299 267 305 235L341 238C345 309 326 365 301 367Q273 368 223 318Z':
  'M250 269L273 294Q283 263 282 222L317 221C325 293 328 368 293 369Q269 369 226 319L219 303Z'
 const arm=long?'':p(opening,skin)+l(spoon?'M282 297L276 318':'M273 294L271 313',4)
 const cuff=long?g('poignet',spoon?p('M304 236Q317 245 342 244L341 264L298 259Z',c,5):p('M282 240Q299 238 318 232L321 254L281 259Z',c,5)):''
 const sleeve=long?
 strokePiece(spoon?'M166 225C209 225 248 257 282 299Q299 267 305 235L341 238C345 309 326 365 301 367Q274 368 226 322L216 275':'M166 225C209 225 247 260 273 294Q283 263 282 222L317 221C325 293 328 368 293 369Q269 369 226 322L216 275',c)+l(spoon?'M282 299L276 318':'M273 294L271 313',4):
 strokePiece('M166 225C213 225 244 251 267 280Q244 296 225 320L216 276',c)
 const ax=138,ay=h.y+(spoon?46:48)*h.s
 let object,grip
 if(spoon){
  object=g('petite-cuillere',shift(p('M49 12L175 39Q183 43 182 49Q181 57 171 55L47 24Z',steel,5.5)+p('M-1 3Q14 -14 38 -3L61 15Q27 18 -1 3Z',orange,5)+p('M-4 0Q24 11 61 12Q68 26 54 32C28 31 1 20 -4 0Z','#dde9f5',5.5)+l('M18 14Q32 24 47 23',3.5,white),ax,ay))
  grip=strokePiece('M305 237Q294 231 297 221L303 200C306 191 314 192 317 198Q322 189 330 195Q334 198 333 204C341 199 348 207 346 214Q357 213 354 225Q350 242 341 247',skin,5.5)+l('M317 198L313 212Q311 221 303 218M333 204L329 218Q326 226 319 223M346 214L343 225Q340 234 332 229M305 237L305 242',4)
 }else{
  const food=loaf?
    tr(p('M8 5C-11 -19 15 -45 50 -38C78 -45 136 -34 116 -4L108 5V76Q108 88 96 88H14Q4 88 4 78Z','#d48641',6)+p('M19 0C3 -17 27 -33 53 -26C86 -32 121 -22 97 0L96 76H17Z','#fff0c5',0),-4,6,.994,13,.804):
    l('M66 -2Q59 -15 61 -26',6)+p('M60 -7Q70 -43 101 -36Q98 -8 60 -7Z','#58c85c',5.5)+p('M5 -3C11 -13 30 -14 54 -4C119 -38 131 33 100 75Q87 97 55 88C15 104 -5 66 1 33Q-4 23 7 12Q-1 6 5 -3Z','#fa524d',6)+l('M20 26Q17 8 33 9',6,white)
  object=g(loaf?'pain':'pomme',tr(food,ax+3,ay,1.13,0,1))
  grip=strokePiece('M282 244Q280 235 268 238L253 243Q242 247 240 237Q237 232 244 228Q231 231 231 222Q229 216 238 212Q222 210 230 199L237 195Q228 190 235 182Q255 168 279 172Q303 174 310 200Q317 211 318 238',skin,5.8)+l('M237 195Q260 181 280 189M238 212Q261 199 279 203M244 228Q262 217 278 219',4.5)
 }
 return h.back+opposite+b+relax+neck(a,138,225,.92)+g('bras-leve',arm)+g('manche',sleeve)+h.main+object+g('prise',grip)+cuff
}



// Buste. Les deux arrondis de l'épaule prolongent la ligne du col.
// Les avant-bras dessinent eux-mêmes les contours des poignets.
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
function indiquer(a,id,k){
 const thirsty=k==='thirsty', hun=k==='hungry'
 const {base,face,relaxed,left,long,c,s}=fond(a,id,thirsty?'thirsty':hun?'hungry':'mealSmile',thirsty?-4:hun?5:0)
 let contour,folds,wrist,sign=''
 if(hun){
  contour='M81 275C63 309 48 363 86 369Q120 375 180 353Q198 363 224 356L251 349Q266 345 258 333Q271 327 261 317Q268 305 253 303Q256 290 242 292L203 297L216 287Q225 274 211 272Q201 272 179 288L162 307L114 314L121 281Z'
  folds='M114 314L97 320M203 297L195 302M253 303L210 312M261 317L213 326M258 333L214 340'
  wrist='M115 233C83 246 65 261 59 332Q56 375 101 370L181 354L169 303L114 312L128 267'
  sign=g('gargouillement',l('M155 295Q157 277 172 272M140 292Q140 268 163 261',5))
 }else if(thirsty){
  contour='M74 278C62 311 48 349 74 363Q102 381 171 304Q191 305 201 290Q216 286 210 273Q222 264 212 254Q212 244 198 245L185 252L207 235Q217 220 201 222Q195 222 188 227L158 248Q147 258 140 278L114 306L120 282Z'
  folds='M114 306L103 318M185 252L178 258M212 254L189 268M210 273L198 279M201 290L195 292'
  wrist='M115 233C89 241 68 264 57 325Q51 391 109 365L177 307L142 270L115 305L128 267'
  sign=g('eau',drop(346,126,1.28))
 }else{
  contour='M74 275C61 307 56 348 80 361C105 375 131 349 156 324Q176 329 184 317Q199 315 190 300Q197 288 184 284L177 283L203 273C219 268 211 249 196 254L156 265Q139 262 125 283L113 302L120 281Z'
  folds='M113 302L104 313M177 283L163 281M190 300L177 296M184 317L171 311M170 325L162 320'
  wrist='M115 233C92 243 62 268 55 328C47 392 97 386 159 325L126 280L115 305L127 266'
  sign=g('designation',l('M230 262H245M224 247L235 236M224 276L237 286',5))
 }
 return base+mirror(relaxed)+face+g('main-et-avant-bras',p(contour,s,5.7)+l(folds,4.3))+g('manche',long?strokePiece(wrist,c)+l(hun?'M155 306L168 356':thirsty?'M134 281L167 315':'M119 292L149 335',4):left)+sign
}
function communication(a,id,k){
 if(['like','dislike','chest'].includes(k))return auCoeur(a,id,k)
 if(['thirsty','hungry','me'].includes(k))return indiquer(a,id,k)
 if(k==='break')return pause433(a,id)
 if(k==='thanks')return merci(a,id)
 if(k==='please')return demander(a,id)
 if(['refuse','tasty'].includes(k))return mainLevee(a,id,k)
}

// Deux paumes réunies au centre, et deux poignets distincts.
function demander(a,id){
 const {base,face,left,long,c,s}=fond(a,id,'soft',-4)
 const arm=p('M78 274C61 307 47 364 85 369C110 374 150 331 180 303Q191 304 200 286V230Q196 216 187 229L181 239Q174 238 171 249Q165 249 163 259Q157 260 157 273L151 281L115 307L122 282Z',s,5.8)
 const folds=l('M115 307L104 316M187 245L169 273M184 259L174 277M188 267L180 280',4)
 const cloth=long?strokePiece('M115 233C69 251 33 361 79 371Q109 386 179 306Q154 289 148 274L116 299L126 265',c)+l('M139 283L170 316M116 299L103 311',4):left
 return base+face+both(g('bras',arm+folds+cloth))
}
function pause433(a,id){
 const {base,face,left,long,c,s}=fond(a,id,'rest5',5)
 const sign=g('pause',dot(354,67,40,'#2866b8',6)+both(box(333,47,14,40,4,white,0),354))
 const arriere=p('M80 277C60 320 50 353 79 365Q103 382 258 346Q286 355 314 344C330 339 330 329 321 325Q331 315 316 311Q314 302 294 303Q284 296 266 302L242 308L116 318L125 276Z',s,5.8)+l('M116 318L100 319M321 325L298 327M316 311L295 313',4)
 const couvert=strokePiece('M115 233C74 252 44 352 83 369Q106 383 263 350L254 305L116 317L125 267',c)+l('M242 309L249 353M116 317L99 321',4)
 const dessus=p('M320 278C335 311 345 351 318 362Q298 373 151 335C136 345 118 342 94 330Q81 323 89 315C80 304 91 299 96 300Q93 288 108 289Q112 279 131 288L153 296L143 283C137 271 149 263 159 274L182 298L284 316L278 278Z',s,5.7)+l('M284 316L297 318M89 315L116 324M96 300L122 310M108 289L132 298M153 296L158 306',4)
 const devant=strokePiece('M285 233C328 253 356 350 319 366Q301 379 156 338Q167 322 166 293L284 314L276 265',c)+l('M179 297L169 341M284 314L302 318',4)
 return base+face+g('bras-dessous',long?couvert:arriere+left)+g('bras-dessus',long?strokePiece('M169 336L151 335C136 345 118 342 94 330Q81 323 89 315C80 304 91 299 96 300Q93 288 108 289Q112 279 131 288L153 296L143 283C137 271 149 263 159 274L182 298',s,5.7)+l('M89 315L116 324M96 300L122 310M108 289L132 298M153 296L158 306',4)+devant:dessus+mirror(left))+sign
}
function merci(a,id){
 const {base,face,relaxed,left,long,c,s}=fond(a,id,'thanks',8)
 const palm=p('M74 280Q43 363 86 369Q119 378 225 298Q248 300 273 290L317 270C329 264 322 253 311 257L285 267L332 245C347 238 338 225 327 230L281 249L324 227C339 220 332 207 319 212L268 234L299 217C311 209 302 199 290 204L239 228L251 210C258 198 245 192 235 202L212 222Q200 233 193 252L114 308L121 278Z',s,5.7)+l('M114 308L102 318M239 228L230 237',4.1)
 const cloth=long?strokePiece('M115 233C65 247 37 364 77 372Q113 385 226 301L191 248L113 304L125 267',c)+l('M180 256L215 305M113 304L103 314',4):left
 const sign=heart(353,106,.56)+l('M319 188L325 177M343 199L356 190',5)
 return base+mirror(relaxed)+face+g('main-ouverte',palm+cloth)+sign
}
function mainLevee(a,id,k){
 const good=k==='tasty'
 const {base,face,relaxed,long,c,s}=fond(a,id,good?'tasty':'refuse',good?6:-5)
 const palm=good?
 'Q319 202 318 186L318 160C318 140 338 133 347 112L355 82C358 68 376 75 376 96Q377 109 370 128H402Q423 128 415 150Q425 165 413 174Q422 191 407 198Q410 213 392 218L388 219':
 'Q338 214 330 193L312 160C305 147 319 139 328 150L342 165L335 119C333 103 348 101 351 115L360 149V97Q361 81 376 90L379 149L386 104C389 88 404 92 403 108L399 154L412 123C418 110 431 118 427 133L413 187Q410 203 388 219'
 const marks=good?'M415 150H387M413 174H388M407 198H385M347 219H357':'M342 165Q352 168 358 181M347 219L357 220'
 const arm=p('M347 219'+palm+'C396 268 409 324 389 352C356 387 314 342 282 303L307 256L349 295Z',s,5.7)+l(marks+'M349 295L347 309',4.5)
 const sleeve=long?p('M285 233Q317 248 348 292L345 217L390 217C400 281 411 338 385 359C355 385 312 342 283 310L273 273Z',c,0)+l('M285 233Q317 248 348 292L345 217L390 217C400 281 411 338 385 359C355 385 312 342 283 310L273 273',6)+l('M346 232H392M348 292L346 309',4.2):
 strokePiece('M226 222C288 220 311 240 338 275Q311 284 297 322L280 302L273 270',c)
 const bent=g('bras-leve',arm+sleeve)
 const signs=good?gleam(62,66,.6)+gleam(50,157,.45):l('M60 91Q68 56 91 36M271 17Q307 34 318 69',5.8)
 return shift(base+relaxed+face+bent+signs,-36,0)
}



// La jambe avancée et le bras visible partent dans des directions opposées.
function marcher(a,id){
 const {skin,clothes:c,pants}=a.colors, long=hasCuff(a)
 const h=head(a,id,148,85,.59,'mealSmile',true,'right',5,true)
 const foot1=g('pied-arriere',p('M44 327L72 343L68 359Q81 365 83 377Q78 388 60 380L13 350Q11 345 15 339L29 321Z',white,5.5)+l('M17 338Q42 359 80 374M59 355L70 353M66 362L75 361',3.4))
 const foot2=g('pied-avant',p('M213 341L247 337Q251 350 264 350Q289 344 292 363L289 368L230 382Q223 382 222 374Z',white,5.5)+l('M225 372L291 357M252 347L257 355M243 350L248 358',3.4))
 const legs=g('jambes',p('M107 213Q100 262 76 288L30 323Q55 326 75 350L122 311L153 272L128 225Z',shade(pants,.8),5.8)+p('M100 228L154 295Q177 322 213 364L253 344L194 270L174 222Z',pants,6)+l('M144 275L123 250',4))
 const backArm=g('bras-arriere',p('M169 162L208 184L236 173Q242 165 248 159Q254 154 257 161L254 168L269 162Q280 158 279 169Q286 175 278 181Q279 188 273 190Q271 198 262 198L239 196L213 208C194 216 176 202 156 186Z',skin,5)+l('M279 169L267 174M278 181L269 184M273 190L265 191M254 168L250 172M239 196L235 192',3.3)
 + (long?p('M157 140Q182 141 206 175L230 166L243 197L211 212Q187 216 160 194Z',c,5.5)+l('M223 170L236 201M206 175L198 178',3.3):p('M157 142Q176 141 198 168L177 193L149 176Z',c,5.5)))
 const shirt=g('haut',p('M86 235Q98 197 97 174Q101 137 144 138Q183 136 179 192L176 235Q134 247 86 235Z',c,5.8)+neck(a,148,139,.53))
 const arm=g('bras-avant',p('M100 169C85 188 60 207 42 212Q21 213 11 227C6 233 13 239 19 234L27 229L14 241Q8 250 19 250Q22 257 30 253Q35 258 42 251Q48 255 55 242Q84 231 112 196Z',skin,5.2)+l('M19 250L32 239M30 253L40 244M42 251L49 245M55 242L60 237',3.3))
 const tshirt=strokePiece('M132 139C107 136 96 155 79 183Q95 188 109 205L129 172',c,5.6)+l('M126 154Q136 169 122 183',3.5)
 const coat=strokePiece('M132 139C98 142 96 189 37 210L53 245Q102 228 129 173',c,5.6)+l('M125 155Q134 166 121 185M47 205L63 241M87 209L73 213',3.5)
 const dir=g('direction',arrow(326,112,0,1.68))
 return h.back+foot1+foot2+legs+backArm+shirt+arm+g('manche',long?coat:tshirt)+h.main+dir
}


export function dessiner433(variant,profil,libelle='',instance='dalt'){
 if(!Object.hasOwn(variants433,variant))return null
 const [pose,preset,titre]=variants433[variant]
 const k=pose.replace(/\.neutral$/,'').replace(/^n41\./,'')
 const a=preset?avatar(profil??initialAvatar(preset)):avatar({colors:{skin:white,clothes:aqua,pants:'#35425a'}})
 if(!preset)a.isNeutral=true
 if(!/^[a-zA-Z][a-zA-Z0-9_-]{0,79}$/.test(instance))throw Error('Identifiant de dessin invalide')
 const id=instance+'-tissu'
 let s
 if(['squeeze','crack.egg','cook','knead','fill'].includes(k))s=cuisine(a,id,k)
 else if(['bite','bite.bread','taste'].includes(k))s=bouche(a,id,k)
 else if(k==='go')s=marcher(a,id)
 else s=communication(a,id,k)
 if(!s)throw Error('Scène incomplète '+variant)
 return '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-12 -12 424 424" stroke-linejoin="round" stroke-linecap="round" role="img" data-pose="'+pose.replace(/\.neutral$/,'')+'" data-revision="43.3"><title>'+xml(libelle||titre)+'</title>'+(a.headwear==='shemagh'?clothPattern(a,id):'')+action(s)+'</svg>'
}


