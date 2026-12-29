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
 const closed=['tire6','baille6','rest5','weary5','laugh','cough','yawn','wash','stretch','sleep','tasty','thanks'].includes(exp);
 const x=0,gx=turn?3.7:gaze==='right'?3.7:0,gy=gaze==='down'?(turn?4.8:6.6):gaze==='up'?-2.2:1;
 const chin=adult?(male?'Q78 70 41 86Q22 96 0 95Q-22 96 -41 86Q-78 70 -80 16':'C76 66 37 94 0 94C-37 94 -76 66 -80 16'):'C80 61 48 86 0 86C-48 86 -80 61 -80 16';
 let base=path('M-80 16C-88 -54 -54 -91 0 -91C54 -91 88 -54 80 16'+chin+'Z',skin,8);
 if(a.headwear!=='hijab'){
  const ear=path('M-76 -1C-107 -15 -112 39 -75 40',skin,7)+line('M-89 11Q-82 10 -79 19',4);
  base+=ear+tr(ear,0,0,-1,0,1)
 }
 if(!a.isNeutral)base+=path('M-74 19Q-58 64 -12 72Q23 81 57 57Q28 90 -8 82Q-62 74 -74 19Z',shade(skin,.90),0);
 let facial='';
 if(a.beard==='full'||a.beard==='short'){
 const full=a.beard==='full';
 facial+=path('M-78 17Q-64 49 -43 53C-28 30 28 30 43 53Q64 49 78 17Q83 '+(full?'104 0 110Q-83 104':'90 0 96Q-83 90')+' -78 17Z',hair,6);
 facial+=tr(path('M-37 39Q0 32 37 39C39 83 -39 83 -37 39Z',skin,0),0,0);
 }
 if(a.beard==='moustache')facial+=tr(path('M0 28Q26 23 36 41Q16 42 0 36Q-16 42 -36 41Q-26 23 0 28Z',hair,3),x,0);
 let features='';
 for(const r of [-1,1]){
  const cx=x+r*33,z=(adult?.96:a.age==='teen'?.98:1.025);
  let eye='';
  if(closed)eye=exp==='cough'?line(r<0?'M-12 -11L13 0L-12 10':'M12 -11L-13 0L12 10',8):line(exp==='laugh'?'M-15 2Q0 -16 15 2':'M-15 -1Q0 15 15 -1',7);
  else eye=oval(0,0,17,20,white,0)+line('M-17 -3C-16 -25 16 -26 17 -3',4.6)+oval(gx,gy,10.6,13.3,eyes,2.6)+oval(gx,gy+1,5.1,8,ink,0)+dot(gx-3,gy-5,3.1,white);
  if(exp==='las6')eye=path('M-17 -3Q-15 20 0 19Q17 19 17 -3Z',white,0)+path('M-10 -2C-12 20 12 20 10 -2Z',eyes,2)+oval(0,3,5,8,ink,0)+dot(-4,3,2.8,white)+line('M-18 -3L18 -3',5)+line('M-12 23Q0 27 10 23',3.4,shade(skin,.6)); if(exp==='terrified')eye=oval(0,1,19,21,white,3.9)+oval(0,1,9.3,11,eyes,2.4)+dot(0,1,5.4,ink)+dot(-2,-3,2.8,white); if(fem&&!closed&&exp!=='las6')eye+=line(r<0?'M-16 -8L-23 -12':'M16 -8L23 -12',4.5);
  const brow=exp==='parle6b'?(r===1?'M-15 -30Q0 -38 15 -27':'M-15 -33Q-1 -45 15 -36'):exp==='las6'||exp==='tire6'||exp==='baille6'?(r<0?'M-17 -16Q-3 -15 13 -24':'M-13 -24Q3 -14 17 -16'):exp==='terrified'?(r<0?'M-20 -25Q5 -24 17 -42':'M-17 -42Q-5 -24 20 -25'):['dislike','hungry','thirsty','refuse'].includes(exp)?(r<0?'M-16 -25Q-3 -26 12 -36':'M-12 -36Q5 -26 16 -25'):exp==='angry5'?(r<0?'M-18 -40L14 -23':'M-14 -23L18 -40'):exp==='unsure'?(r<0?'M-17 -23L13 -38':'M-13 -38L17 -23'):exp==='cough'?(r<0?'M-16 -38L13 -27':'M16 -38L-13 -27'):'M-14 -30Q-3 -41 14 -33';
  eye+=line(brow,male?8.5:5.5,old?shade(hair,.63):ink);
  if(old&&exp!=='las6')eye+=line('M-13 22Q0 30 12 22',3,shade(skin,.64));
  features+=tr(eye,cx,0,z);
 }
 if(old)features+=line('M-14 -45Q0 -42 14 -45',2.7,shade(skin,.68));
 features+=adult?line('M2 12Q-9 23 6 23',5):oval(0,20,5.8,3.5,ink,0);
 const mouths={
  smile:line('M-25 43Q0 70 26 42',6.5),soft:line('M-18 45Q1 63 20 44',6),flat:line('M-11 47L11 47',6),
  hush:oval(0,48,6,8,ink,0),open:path('M-25 40Q0 44 25 40C21 81 -21 81 -25 40Z','#8e263c',6)+path('M-15 57Q0 49 15 57Q0 76 -15 57',coral,0),
  laugh:path('M-30 37Q0 41 30 37C27 86 -27 86 -30 37Z','#8c2942',6)+path('M-21 57Q1 48 20 57Q2 82 -21 57',coral,0),
  brush:box(-34,36,68,30,14,white,5)+line('M-31 51H31M-12 37V65M11 37V65',2.5,'#83939c'),
  cough:oval(0,49,14,16,'#ba4856',5),yawn:oval(0,50,15,20,'#9b2e48',6)+oval(1,58,10,6,coral,0),
  blow:line('M-6 34C10 30 12 43 2 45C12 47 10 60 -6 56',6)
 };
 const m=mouth03(exp)||mouths[exp]||mouths.soft;
 features+=tr(m,exp==='blow'?53:x,0,1,0,1);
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
  f+=exp==='angry5'?line('M'+(i-15)+' '+(e<0?'-40l30 17':'-23l30 -17'),7):['las6','tire6','baille6','terrified','unsure','dislike','hungry','thirsty','refuse'].includes(exp)?line('M'+(i-14)+' '+(e<0?'-24l28 -13':'-37l28 13'),5):line('M'+(i-14)+' -28q12 -11 26 0',5);
  f+=exp==='las6'?line('M'+(i-15)+' -1l30 4',6)+dot(i,5,7.7):['tire6','baille6','weary5','rest5','tasty','thanks'].includes(exp)?line('M'+(i-13)+' 0q13 14 26 0',6):exp==='terrified'?oval(i,0,16,19,white,4.3)+dot(i,0,7.5):dot(i,gaze==='down'?6:0,10);
 }
 return {base:f,features:g('expression',tr(mouth03(exp)||line('M-18 39Q0 57 18 39',6),x,0))}
}
function mouth03(exp){
 const map={parle6b:path('M-23 40Q-1 47 23 38C21 70 -22 72 -23 40Z','#942e41',5.7)+path('M-13 55Q0 48 13 55Q0 65 -13 55Z','#ff8176',0),las6:line('M-18 48Q-6 39 16 46',6),tire6:oval(0,45,12,16,'#922d44',5.7),baille6:oval(0,48,20,25,'#89253e',5.7)+oval(0,60,13,7,coral,0),question6:oval(0,46,11,13,'#912542',5.5),terrified:path('M-21 60C-19 26 19 26 21 60Q22 78 0 74Q-22 78 -21 60Z','#84263f',6)+path('M-14 65Q-2 50 14 65Q10 73 0 70Q-10 73 -14 65Z','#ff8176',0),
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

const pink="#ff7781",variantes={
 "tired.neutral": [
  "tired",
  null,
  "fatigué"
 ],
 "tired.person": [
  "tired",
  "hijab",
  "fatigué"
 ],
 "yawn.neutral": [
  "yawn",
  null,
  "bâiller"
 ],
 "yawn.person": [
  "yawn",
  "pony",
  "bâiller · Queue de cheval"
 ],
 "sorry.neutral": [
  "sorry",
  null,
  "pardon"
 ],
 "sorry.person": [
  "sorry",
  "ghutra",
  "pardon"
 ],
 "choose.neutral": [
  "choose",
  null,
  "choisir"
 ],
 "choose.person": [
  "choose",
  "child",
  "choisir"
 ],
 "ask.neutral": [
  "ask",
  null,
  "demander"
 ],
 "ask.person": [
  "ask",
  "ghutra",
  "demander"
 ],
 "n36.bye.roue.neutral": [
  "n36.bye.roue",
  null,
  "bye"
 ],
 "n36.bye.roue.person": [
  "n36.bye.roue",
  "hijab",
  "bye"
 ],
 "evening.hi.neutral": [
  "evening.hi",
  null,
  "bonsoir"
 ],
 "evening.hi.person": [
  "evening.hi",
  "child",
  "bonsoir"
 ],
 "n11.hi.neutral": [
  "n11.hi",
  null,
  "salut"
 ],
 "n11.hi.person": [
  "n11.hi",
  "ghutra",
  "salut"
 ],
 "wave.neutral": [
  "wave",
  null,
  "saluer"
 ],
 "wave.person": [
  "wave",
  "pony",
  "saluer · Queue de cheval"
 ],
 "n36.bye.neutral": [
  "n36.bye",
  null,
  "bye"
 ],
 "n36.bye.person": [
  "n36.bye",
  "ghutra",
  "bye"
 ],
 "n27.farewell.neutral": [
  "n27.farewell",
  null,
  "adieu"
 ],
 "n27.farewell.person": [
  "n27.farewell",
  "man",
  "adieu"
 ],
 "n16.tired.neutral": [
  "n16.tired",
  null,
  "fatigue"
 ],
 "n16.tired.person": [
  "n16.tired",
  "senior",
  "fatigue"
 ],
 "n11.sorry.neutral": [
  "n11.sorry",
  null,
  "désolé"
 ],
 "n11.sorry.person": [
  "n11.sorry",
  "hijab",
  "désolé"
 ],
 "n36.sexcuser.neutral": [
  "n36.sexcuser",
  null,
  "s’excuser"
 ],
 "n36.sexcuser.person": [
  "n36.sexcuser",
  "man",
  "s’excuser"
 ],
 "choose.game.neutral": [
  "choose.game",
  null,
  "choisir"
 ],
 "choose.game.person": [
  "choose.game",
  "man",
  "choisir"
 ],
 "n08.prefer.neutral": [
  "n08.prefer",
  null,
  "préférer"
 ],
 "n08.prefer.person": [
  "n08.prefer",
  "hijab",
  "préférer"
 ],
 "n08.prefer.fruit.neutral": [
  "n08.prefer.fruit",
  null,
  "préférer"
 ],
 "n08.prefer.fruit.person": [
  "n08.prefer.fruit",
  "woman",
  "préférer"
 ],
 "n06.show.neutral": [
  "n06.show",
  null,
  "montrer"
 ],
 "n06.show.person": [
  "n06.show",
  "teen",
  "montrer"
 ],
 "n20.point.neutral": [
  "n20.point",
  null,
  "indiquer"
 ],
 "n20.point.person": [
  "n20.point",
  "teen",
  "indiquer"
 ],
 "n20.point.path.neutral": [
  "n20.point.path",
  null,
  "indiquer"
 ],
 "n20.point.path.person": [
  "n20.point.path",
  "woman",
  "indiquer"
 ],
 "explain.neutral": [
  "explain",
  null,
  "expliquer"
 ],
 "explain.person": [
  "explain",
  "school",
  "expliquer"
 ],
 "take.book.neutral": [
  "take.book",
  null,
  "prendre un livre"
 ],
 "take.book.person": [
  "take.book",
  "woman",
  "prendre un livre"
 ]
}
// Une silhouette continue pour chaque bras. La couture suit le volume de l'avant-bras.
const p=(d,fill,w=5.65,stroke=ink)=>path(d,fill,w,stroke)
const l=(d,w=4.85,stroke=ink)=>line(d,w,stroke)
function contour(d,col,inner='',light='',w=5.7) {
 return path(d,col,0)+light+l(d,w)+(inner?l(inner,3.55):'')
}
function ombre(a,d,clr=a.colors.skin,q=.85){
 return a.isNeutral?'':path(d,shade(clr,q),0)
}
function pli(a,d,clr=a.colors.clothes,q=.62){
 return a.isNeutral?'':line(d,3.25,shade(clr,q))
}
function col435(a,x,y,r=1){
 const {skin:f,clothes:c}=a.colors
 let neck=p('M-27 -48L-27 0Q-6 39 25 0L25 -48Z',f,6)
 neck+=ombre(a,'M-24 -33H22V-3Q4 5 -24 -5Z',f,.83)
 if(a.outfit==='polo')neck+=p('M-30 -9L-1 17L-30 35L-49 1ZM26 -9L0 17L21 32L42 0Z',c,5)+l('M0 17L6 57',4.1)
 if(a.outfit==='tunic')neck+=p('M-30 -5Q-4 16 27 -5V10Q25 17 6 19V62H-6V19Q-27 15 -30 8Z',c,4.7)+dot(0,35,2)
 return tr(g('encolure',neck),x,y,r)
}
const mancheLongue=a=>['long','tunic'].includes(a.outfit)

function repos436(a){
 const {clothes:c,skin:f}=a.colors,L=mancheLongue(a)
 const t=p('M93 382Q86 247 157 226H208Q290 246 282 382Z',c)+ombre(a,'M98 378L110 296Q119 344 138 378ZM231 302L272 376H214Z',c,.83)
 const cote=L?contour('M156 226C82 226 38 264 35 382H103L111 299',c,'M36 360Q65 355 103 362',ombre(a,'M106 313Q90 362 64 378H101Z',c,.81)):
 p('M49 308Q40 343 41 382H98L105 304Z',f)+ombre(a,'M46 335Q64 328 100 342L103 305L53 310Z')+contour('M155 226C77 226 49 273 34 322Q70 310 105 325L111 291',c,'M105 325L101 382',ombre(a,'M82 315Q100 306 108 292L103 321Z',c,.8))
 return g('buste',t+cote)
}
function coeur436(x,y,s){return tr(p('M0 45C-10 36 -52 10 -52 -16C-52 -44 -19 -52 0 -27C19 -52 52 -44 52 -16C52 10 10 36 0 45Z','#f45353',6)+l('M-39 -15Q-37 -26 -26 -27',4.6,white),x,y,s)}
function bulle436(x,y,f=white){return tr(p('M-39 -8Q-79 -24 -79 -65C-79 -105 -47 -128 3 -128C53 -128 86 -103 86 -65Q86 -13 16 -1L-55 25L-39 -8Z',f,6.2),x,y)}


// Bonjour. Le pouce de la main gauche pointe vers le visage. Les doigts s'ouvrent en éventail.
function saluer436(a,id,sc){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const assis=sc==='n36.bye.roue',part=sc==='n27.farewell',signe=sc==='wave'
 const h=head(a,id,part&&a.hairStyle==='pony'?150:141,118,.978,part?'unsure':signe?'mealSmile':'happy5',assis||signe,'',part?5:-4)
 const body=g('haut',p('M63 380L69 260Q71 212 118 208L164 208C212 209 234 249 234 283L245 380Z',c)+ombre(a,'M68 377L81 268Q87 327 103 377ZM228 270Q208 307 219 377L242 377Z',c,.86))
 const rest=L?contour('M116 208C34 212 16 263 15 380H75L83 266',c,'M16 355Q40 350 76 357',ombre(a,'M80 278Q64 339 43 377H72Z',c,.86)):
 p('M30 274C23 308 18 338 19 380H71L80 274Z',f)+ombre(a,'M27 321Q50 308 74 326L77 288L33 290Z')+contour('M116 208C51 207 24 246 14 311Q40 299 78 312L83 268',c,'M78 312L72 380',ombre(a,'M65 304L82 268L76 310Z',c,.83))
 const palm=tr(contour((L?'M288 211':'M206 240L255 281C270 252 280 224 288 211')+'C283 193 269 184 264 163L256 141C253 130 263 124 271 133L289 155L275 102C272 90 285 86 290 97L306 139L303 83C302 69 319 68 320 82L324 136L336 90C340 76 355 80 352 95L341 144L359 114C366 103 378 111 372 124L352 171C346 191 335 203 325 218'+(L?'L316 247L281 237':'C320 280 307 343 277 350Q241 362 192 294Z'),f,'M289 155Q305 159 309 177M315 190Q319 177 332 167',
 ombre(a,'M278 188Q309 218 343 184L326 213Q322 226 296 214Z',f,.87)+(!L?ombre(a,'M210 310Q280 376 318 250C297 367 257 373 210 310Z')+l('M255 281L249 297',3.6):''),6.2),29,21,.90)
 const raised=L?contour('M167 208C210 208 238 231 263 271Q275 246 282 201Q307 203 334 215C329 268 313 332 282 342Q257 352 229 327L208 303L198 270',c,'M279 217Q302 219 330 232M263 271L258 290',
 ombre(a,'M210 300Q245 321 265 321Q303 326 324 253C303 365 260 361 210 300Z',c,.81)):

 contour('M168 208C211 209 237 235 253 259Q227 269 212 310L197 288L191 266',c,'',ombre(a,'M193 267Q209 284 227 285L213 307L198 286Z',c,.80))
 const soir=sc==='evening.hi'
 let signal=soir?g('soir',p('M299 6A32 32 0 1 0 327 52A35 35 0 0 1 299 6Z',gold,5.1)+etoile436(333,22,.34)):sc==='n36.bye'||part?depart436(302,34,part?'#f66a54':aqua):''
 const salut=l('M369 93Q387 120 378 154M380 84Q401 113 394 145',4.5,'#1a6fa8')+(signe?l('M259 105Q266 66 296 47M243 95Q253 51 286 32',5,'#1a6fa8'):'')
 const lever=g('main-ouverte',palm)+g('bras-leve',raised)+col435(a,141,209,.94)+h.main
 if(assis)return assis436(a,id,h,lever,salut)
 return h.back+body+g('bras-au-repos',rest)+lever+signal+salut
}
function etoile436(x,y,s){return tr(p('M0 -48L14 -17L46 -14L21 10L28 43L0 27L-29 43L-22 10L-46 -14L-14 -17Z',gold,s<.48?9:5.8),x,y,s)}
function depart436(x,y,c){return tr(p('M-51 -12H4V-27L51 0L4 27V12H-51Z',c,5.7),x,y)}
function assis436(a,id,h,lever,salut){
 const {clothes:c,skin:f,pants:t}=a.colors,L=mancheLongue(a)
 const bas=g('dossier',pipe('M35 155H57L85 250H264L309 333H350',gray,9,5)+box(60,166,38,80,7,'#36445a',6)+l('M33 155H51',13))
 const roue=g('roue',dot(109,296,84,'#bac7d5',8)+dot(109,296,71,white,5)+Array.from({length:6},(_,i)=>tr(l('M-69 0H69',3.8),109,296,1,30*i)).join('')+dot(109,296,13,gray,5))
 const avant=g('petite-roue',pipe('M187 262L209 307L221 355',gray,7,4.8)+dot(222,358,22,gray,7)+dot(222,358,6))
 const pantalon=g('jambes',p('M147 202L244 203Q261 203 268 219L305 293L272 304L232 243H148Z',shade(t,.77),5.6)+
 p('M97 204L210 212Q227 212 234 228L267 308L230 318L198 253L117 251Q89 251 97 204Z',t,5.8)+path('M176 243L201 245L231 299L232 314L200 250L176 250Z',shade(t,.73),0))
 const sabot=(x,y)=>tr(p('M-16 -22L17 -30Q24 -14 43 -13Q56 -11 54 3H-10Z',white,5.7)+l('M-9 -5H51M20 -22L15 -15M29 -17L25 -11',3.2),x,y)
 const pieds=g('chaussures',sabot(289,320)+sabot(247,335)+l('M235 343H326L340 332H352',9))
 const haut=p('M63 332Q58 228 117 208H166Q230 214 230 299L245 340Q154 335 63 332Z',c,6.7)
 const bras=contour((L?'M122 319':'M51 275L34 304Q19 340 49 354Q71 365 121 365')+
 (L?'L133 344':'L133 359')+'Q155 377 175 381Q184 382 185 375Q198 377 199 369Q212 367 200 355Q204 345 182 338L191 339Q204 340 200 329Q193 318 159 315L129 316'+(L?'':'L84 309L103 271Z'),f,'M182 338L200 355M168 343L198 369M157 353L185 375', '',6.1)
 const repos=L?contour('M117 208Q53 208 23 306Q10 354 57 361Q91 367 132 369Q128 334 149 310L90 302L102 275',c,'M135 309Q117 335 117 366M91 302L77 299',ombre(a,'M23 331Q56 353 128 350L129 364Q43 367 23 331Z',c,.8),7):
 contour('M117 208Q58 206 27 288Q67 287 92 309L108 267',c,'',ombre(a,'M76 296Q89 287 104 266L91 305Z',c,.81),6.6)
 return bas+avant+pantalon+pieds+tr(h.back+haut,55,17,.60)+roue+tr(g('main-sur-les-genoux',bras+repos)+lever+salut,55,17,.60)+depart436(331,42,aqua)
}

// Main devant la bouche, pouce derrière les doigts. Le pli du coude reste visible.
function fatigue436(a,id,sc){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a),b=sc==='yawn',fat=sc==='n16.tired'
 const h=head(a,id,174,b?126:129,1.04,b?'baille6':'tire6',false,'',b?-7:8)
 const epaule=path('M202 226C261 226 307 251 326 291L305 307L270 310L257 307Z',c,0)+l('M202 226C261 226 307 251 326 291',5.7)+l('M241 303L250 382',3.55)
 const d='M266 214Q265 196 253 186L233 170C225 163 218 166 218 174L201 165C188 157 181 170 192 177L186 174C175 168 168 181 179 189L183 193C174 194 174 205 181 209L191 215C185 218 188 226 195 229L214 238Q221 242 230 244'
 const om=ombre(a,'M194 219Q219 236 238 233L248 253L237 258L229 242Q202 234 194 226Z',f,.87)
 const doigts='M218 174L235 187M192 177L224 198M183 193L214 211M191 215L206 224'
 const paume=L?contour(d+'L254 274L285 243Z',f,doigts,om):
 contour(d+'C252 300 260 362 303 363C342 363 349 334 326 291Q301 286 283 300L266 214Z',f,doigts+'M283 300L287 313',om+ombre(a,'M238 252Q269 303 286 324Q308 351 333 317Q341 360 301 360Q269 360 238 252Z'))
 const manche=L?contour('M326 291C351 335 345 368 309 370C259 379 247 290 218 246Q240 219 268 206L291 306',c,'M227 260Q249 233 275 221',ombre(a,'M225 251Q298 397 336 316Q345 361 307 367Q278 367 260 324Z',c,.8)):''
 const indice=b?l('M301 141L347 119M304 162L360 161M299 182L345 202',6.3,'#1684bd'):fat?
 g('energie',box(294,48,91,50,9,white,6)+box(384,62,9,22,3,ink,2)+box(302,56,17,34,3,'#ea5145',0)):
 l('M309 65L339 93L369 65M309 106L339 134L369 106',9,'#236389')
 return h.back+repos436(a)+g('epaule',epaule)+col435(a,181,226,1.05)+h.main+g('geste',paume+manche)+indice
}
// Fatigue. La joue s'appuie sur la paume. Les paupières restent entrouvertes.
function reposTete436(a,id,sc){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const h=head(a,id,192,129,1.02,'las6',false,'down',13)
 const epaule=path('M206 226C257 226 304 250 311 304L293 323L273 327L265 315Z',c,0)+l('M206 226C257 226 304 250 311 304',5.7)+l('M218 309L218 382',3.55)
 const d='M230 243Q224 228 220 207Q217 191 228 176L240 155C247 145 258 150 254 161L262 148C270 136 282 141 277 154Q291 142 291 159L288 171C299 167 305 175 301 188L296 208Q293 222 281 243'
 const doigts='M254 161L241 185M277 154L260 188M288 171L277 196'
 const om=ombre(a,'M230 223Q256 244 294 204Q286 232 276 245L232 243Z')
 const main=L?contour(d+'L287 280L237 286Z',f,doigts,om):
 contour(d+'L289 307Q298 301 311 304C332 356 299 389 267 372C242 359 232 275 230 243Z',f,doigts+'M289 307L291 324',om+ombre(a,'M234 245Q268 381 314 327Q311 381 268 369Q241 354 234 245Z'))
 const long=L?contour('M311 304C332 358 300 387 267 374Q234 364 224 241Q256 246 286 233L292 314',c,'M226 257Q255 263 287 249',ombre(a,'M232 269Q256 377 313 333Q306 385 266 371Q240 353 232 269Z',c,.8)):''
 const signe=sc==='n16.tired'?g('energie',box(311,22,78,45,8,white,5.2)+box(387,34,8,21,3,ink,2)+box(318,29,16,31,3,'#e44841',0)):l('M320 69L350 96L380 69M320 109L350 136L380 109',8,'#246488')
 return h.back+repos436(a)+epaule+col435(a,181,226,1.05)+h.main+g('appui',main+long)+signe
}

// Le dos de la main droite est visible, le pouce remonte et les quatre doigts reposent sur la poitrine.
function excuse436(a,id,sc){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a),duo=sc==='n36.sexcuser',pardon=sc==='sorry'
 const h=head(a,id,170,121,1.025,'unsure',duo,duo?'right':'down',duo?4:-8)
 const corps=tr(repos436(a),362,0,-1,0,1)
 const manche=L?path('M154 226C98 226 49 244 34 295L43 324L90 326L117 272L154 266Z',c,0)+l('M154 226C98 226 49 244 34 295M117 272L103 309M109 305L104 382',5.7):contour('M154 226C98 226 49 244 34 295Q62 290 89 313L117 272',c,'M111 285L104 382',ombre(a,'M46 291Q92 281 114 274L89 310Z',c,.82))
 const main='M136 299Q147 289 154 271L162 252C167 241 180 245 179 257L177 269L219 240C230 233 239 244 230 253L237 250C248 244 255 258 245 265L239 269C250 269 250 283 241 287L233 291C241 292 242 302 232 307L202 324Q185 332 162 335'
 const j='M230 253L199 275M239 269L209 288M233 291L213 302'
 const om=ombre(a,'M146 322Q188 325 233 300Q197 329 163 332L154 339Z')
 const bras=L?contour(main+'L131 346L120 304Z',f,j,om):contour(main+'C126 358 82 381 52 365C25 352 23 329 34 295Q62 290 89 313L94 319Z',f,j+'M94 319L85 323',om+ombre(a,'M31 329Q52 380 142 319L160 333C102 372 47 389 31 329Z'))
 const long=L?contour('M34 295C21 332 28 358 59 369C89 379 128 363 172 334Q161 303 135 289L79 324',c,'M121 299Q144 312 155 344',ombre(a,'M31 324Q58 377 156 308L169 333C89 390 32 378 31 324Z',c,.81)):''
 const figure=h.back+corps+g('epaule',manche)+col435(a,181,226,1.04)+h.main+g('main-sur-le-coeur',bras+long)
 if(!duo)return tr(figure,pardon?-6:15,0)+(pardon?coeur436(340,146,.9):'')
 const autre=a.isNeutral?a:initialAvatar(a.age==='teen'?'pony':'teen')
 const ecoute=head(autre,id,178,122,1,'soft',true,'right',2)
 const torse=tr(repos436(autre),362,0,-1,0,1)
 const veste=contour('M156 226C77 226 49 273 34 322Q70 310 105 325L111 291',autre.colors.clothes,'M105 325L101 382')
 const brasRepos=p('M49 308Q40 343 41 382H98L105 304Z',autre.colors.skin)
 return tr(figure,-9,171,.535)+tr(ecoute.back+torse+brasRepos+veste+col435(autre,181,226)+ecoute.main,415,171,-.535,0,.535)+bulle436(176,141)+coeur436(180,79,.86)
}

function balle436(x,y,c){return dot(x,y,46,c,6)+tr(l('M-30 -6Q-27 -24 -11 -28',7,white),x,y)}
function choix436(sc){
 const pref=sc.startsWith('n08.'),jeu=sc==='choose.game'
 const repere=pref?coeur436(261,49,.63):l('M231 89L254 106M225 126L251 127M259 71L270 95',6,'#098682')
 let haut=jeu?tr(box(-42,-42,84,84,11,white,6)+[[-23,23],[23,-23],[-23,-23],[23,23],[0,0]].map(([x,y])=>dot(x,y,6.8)).join(''),332,124,1,-9):pref?etoile436(322,135,1.12):balle436(332,126,'#f44c43')
 let bas=jeu?tr(box(-46,-46,92,92,8,gold,6)+p('M6 -46H38Q46 -46 46 -38V38Q46 46 38 46H6V12C-18 26 -18 -26 6 -13Z',blue,5),332,296):box(287,251,90,90,10,blue,6)
 if(sc==='n08.prefer.fruit'){
 haut=tr(p('M-4 -29Q-6 -48 -18 -59',none,6)+p('M-5 -41Q-2 -65 26 -63Q27 -41 -5 -41Z','#79ca45',5)+p('M0 -32C28 -52 59 -27 46 11Q32 56 6 42Q0 39 -7 42C-42 56 -63 -14 -41 -31Q-27 -43 0 -32Z','#f44840',6)+l('M-32 -5Q-32 -18 -22 -21',6,white),332,127)
 bas=balle436(332,296,'#ffa323')+tr(p('M-5 -42Q4 -68 35 -57Q27 -32 -5 -42Z','#7bc63d',5)+dot(25,12,3,'#d26a13')+dot(16,20,2.8,'#d26a13'),332,296)
 }
 return repere+haut+bas
}
function cible436(sc){
 if(sc==='n06.show')return balle436(333,132,blue)+arrow(295,46,52,.94)
 if(sc==='n20.point')return oval(333,207,45,8,gray,0)+tr(p('M0 80C-12 61 -51 12 -51 -16A51 51 0 1 1 51 -16Q51 12 0 80Z','#f7554f',6)+dot(0,-15,21,white,5.2),333,122)
 if(sc==='n20.point.path')return p('M235 309Q406 235 291 192C191 149 285 93 369 66L393 67Q263 123 327 151C441 197 385 274 333 309Z','#ffda80',5.6)+l('M279 291Q423 220 307 172Q239 137 360 81',4.8,white)
 if(sc==='explain')return box(216,32,176,218,10,'#e3f6ff',6)+box(235,150,31,59,4,aqua,5)+box(287,111,31,98,4,blue,5)+box(339,72,31,137,4,gold,5)+l('M231 222H374',5)
 return choix436(sc)
}
// Le bras à côté de la cible se fléchit à partir de l'épaule.
// Le poignet et l'index partagent un contour pour les manches courtes.
function buste6b(a){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const bas=p('M45 379L50 274Q51 225 91 217H144Q177 220 179 287L187 379Z',c,5.9)+ombre(a,'M62 298Q69 343 89 376H52ZM154 267Q175 326 158 376H184L174 279Z',c,.84)
 const gauche=L?contour('M94 217C21 218 6 288 6 379H61L67 287',c,'M7 357Q31 351 61 357',ombre(a,'M62 295Q55 342 31 376H58Z',c,.82)):
 p('M18 285Q9 324 9 379H57L65 291Z',f)+ombre(a,'M16 314Q29 309 59 320L62 288H21Z')+contour('M94 217C41 218 16 253 5 305Q34 293 63 308L68 281',c,'M63 308L59 379',ombre(a,'M43 298Q57 293 66 281L61 305Z',c,.81))
 return g('buste',bas+g('bras-au-repos',gauche))
}
function direction6b(d,x,y,a,s=1){
 const c=Math.cos(a*Math.PI/180)*s,k=Math.sin(a*Math.PI/180)*s
 return d.replace(/(-?[0-9.]+) (-?[0-9.]+)/g,(_,u,v)=>num(x+c*u-k*v)+' '+num(y+k*u+c*v))
}
function pointer6b(a,id,sc){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a),pref=sc.startsWith('n08.'),exp=sc==='explain'
 const pony=a.headwear==='none'&&a.hairStyle==='pony'
 const h=head(a,id,pony?122:118,pony?141:130,pony?.815:.925,pref?'happy5':exp?'parle6b':'soft',true,'right',0)
 const carto=sc==='n20.point.path'
 const local=d=>direction6b(d,240,231,carto?-50:-51,1)
 const main=local('M0 -17C18 -20 20 -28 46 -25L100 -23C113 -23 116 -7 102 -5L65 -3Q79 2 72 13Q76 24 63 29C61 41 47 42 35 35L0 17')
 const detail=local('M65 -3L53 -3M72 13L53 12M63 29L48 26')
 const relief=ombre(a,local('M-7 11C21 5 32 35 60 28Q55 40 37 33L0 15Z'),f,.83)
 const peau=L?contour(main+'L243 264L207 245Z',f,detail,relief):
 contour(main+'C241 283 232 330 215 344Q191 360 172 329L152 299Q164 269 197 264L198 281Q213 240 226.79 220.3Z',f,detail+'M198 281L194 293',relief+ombre(a,'M156 292Q193 397 249 231L251 243C238 306 218 359 191 343Q170 332 156 292Z'))
 const manche=L?contour('M142 217C171 219 187 244 199 274Q210 236 223 215Q247 220 262 241Q246 315 222 341C205 365 174 349 166 324Q154 303 147 276',c,'M217 231Q239 235 258 257M199 274L195 290',ombre(a,'M147 281Q202 402 253 249C230 383 182 376 147 281Z',c,.8)):
 contour('M142 217C171 218 187 241 197 264Q164 269 152 299Q146 287 141 269',c,'',ombre(a,'M142 276Q151 284 170 276L153 295Z',c,.82))
 let objet=exp?box(236,22,154,178,10,'#e4f5ff',6)+box(251,114,31,61,4,aqua,5)+box(296,84,31,91,4,blue,5)+box(341,50,31,125,4,gold,5)+l('M249 183H374',5):cible436(sc)
 if(exp)objet=tr(objet,-9,0)
 if(carto)objet=tr(objet,54,0,.88,0,1)
 if(sc==='n20.point')objet=tr(objet,-11,1)
 return g('cible',objet)+h.back+buste6b(a)+g('main-et-avant-bras',peau)+g('manche',manche)+col435(a,118,217,.94)+h.main
}

// Variante en gros plan. Le dos de la main droite est orienté vers le lecteur.
function grosPlan6b(a,sc){
 const {skin:f,clothes:c}=a.colors,jeu=sc==='choose.game',L=mancheLongue(a)
 const gauche=jeu?tr(box(-58,-58,116,116,14,white,7.5)+[[-31,31],[31,-31],[-31,-31],[31,31],[0,0]].map(([x,y])=>dot(x,y,8.8)).join(''),100,92,1,-6):
 tr(balle436(0,0,'#f44c43'),100,90,1.28)
 const droite=jeu?tr(box(-46,-46,92,92,8,gold,6)+p('M6 -46H38Q46 -46 46 -38V38Q46 46 38 46H6V12C-18 26 -18 -26 6 -13Z',blue,5),298,91,1.26):
 box(240,33,116,116,13,blue,7.5)
 const contact=l('M181 112L208 101M176 137L203 146M161 161L178 182',7.75,'#098682')
 const main=contour('M170 367L164 349C158 335 139 325 124 302L86 247C76 231 91 217 108 228L135 253L90 151C79 126 109 116 120 136L158 208C160 191 185 190 193 205Q212 190 229 215C246 205 260 217 269 236L280 267C289 295 272 321 277 341L287 367Z',f,'M158 208L170 234M193 205L206 228M229 215L240 234M135 253Q149 265 152 284',
 ombre(a,'M91 245L135 293Q158 317 185 328Q204 340 206 359L171 358Q165 342 124 299Z')+ombre(a,'M265 242Q268 263 260 290Q250 327 263 344L277 347Q270 323 280 287Q285 270 265 242Z'),7.7)
 const poignet=contour('M165 387L153 349Q195 350 284 321L309 387Z',L?c:f,L?'M160 365Q228 364 293 340':'',L?ombre(a,'M160 353L180 351L201 383H171Z',c,.8):'',7.7)
 const nu=contour('M170 387L163 346C158 335 139 325 124 302L86 247C76 231 91 217 108 228L135 253L90 151C79 126 109 116 120 136L158 208C160 191 185 190 193 205Q212 190 229 215C246 205 260 217 269 236L280 267C289 295 272 321 277 341L292 387Z',f,'M158 208L170 234M193 205L206 228M229 215L240 234M135 253Q149 265 152 284',
 ombre(a,'M91 245L135 293Q158 317 185 328Q203 343 209 383L174 383L167 345Q158 331 126 300Z')+ombre(a,'M264 238Q273 263 260 290Q246 327 270 383H286Q270 334 274 315Q288 262 264 238Z'),7.7)
 return g('possibilites',gauche+droite+contact)+g('index',L?main+poignet:nu)
}

// Demande, paume tournée vers le haut. La bulle s'ouvre vers la personne qui parle.
function interrogation6b(x,y,s=1){
 return tr(g('bulle',p('M-35 54C-105 38 -100 -60 -12 -65C100 -76 115 52 13 61L-72 87Z',white,6.3)
 +l('M-26 -21C-25 -50 28 -50 28 -20C28 -2 -2 -4 -2 16',11.8,'#d64742')+dot(-2,35,7.4,'#d64742')),x,y,s)
}
function demande6b(a,id){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const pony=a.headwear==='none'&&a.hairStyle==='pony'
 const h=head(a,id,pony?123:119,pony?139:129,pony?.824:.932,'parle6b',false,'',0)
 const main='M260 262C280 252 276 221 291 217C307 213 304 237 307 243L333 245L355 229Q371 216 376 231C390 228 398 240 388 250Q395 261 379 270Q380 279 366 285C328 305 303 292 282 302'
 const lignes='M307 243Q295 245 290 255M376 231L353 248L338 251M388 250L364 263L351 265M379 270L362 278'
 const r=ombre(a,'M273 278Q336 299 373 271Q368 288 315 293Q297 293 281 300Z')
 const peau=L?contour(main+'L258 324L238 287Z',f,lignes,r):
 contour(main+'C245 331 207 376 181 351Q166 336 151 300Q166 278 195 272L205 301Z',f,lignes+'M205 301L196 308',r+ombre(a,'M160 312Q186 355 211 334Q249 310 274 278L283 300Q228 349 204 353Q177 360 160 312Z'))
 const bras=L?contour('M142 217C174 223 191 252 205 297L260 256Q281 267 291 304C224 358 191 387 162 329Q149 298 141 271',c,'M205 297L196 304M246 267Q263 274 278 314',
 ombre(a,'M152 297Q178 353 204 342Q231 331 283 283L288 303Q216 364 194 358Q171 360 152 297Z',c,.81)):
 contour('M142 217C177 222 191 247 195 272Q166 278 151 300L140 270',c,'',ombre(a,'M143 274Q162 282 178 276Q159 282 152 297Z',c,.81))
 return h.back+buste6b(a)+g('main-ouverte',peau)+g('bras',bras)+col435(a,118,217,.94)+h.main+interrogation6b(314,94,.914)
}
// Demande en interaction. La bulle a une seule pointe dirigée vers la personne qui parle.
function echange6b(a,id){
 function acteur(pers,ecoute){
  const {clothes:c,skin:f}=pers.colors
  const h=head(pers,id,0,0,1,ecoute?'soft':'parle6b',true,'right',ecoute?0:-2)
  const haut=contour('M-118 206C-116 140 -76 96 -24 94H24C76 96 116 140 118 206Z',c,'M-76 162L-80 206M76 162L80 206',
   ombre(pers,'M-79 176L-79 203H-63ZM80 176L80 203H63Z',c,.82),7)
  return h.back+g('epaules',haut)+col435(pers,0,96)+h.main
 }
 const autre=a.isNeutral?a:initialAvatar(a.age==='teen'?'school':'teen')
 const buste=tr(acteur(a,false),104,239,.733)
 const reponse=tr(acteur(autre,true),299,239,-.733,0,.733)
 
 return buste+reponse+interrogation6b(192,67,.876)
}

function prendre435(a,id){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const vol=a.headwear==='none'&&['pony','coils'].includes(a.hairStyle)
 const h=head(a,id,vol&&a.hairStyle==='pony'?129:119,vol?104:100,vol?.866:.898,'soft',true,'down',3)
 const shirt=g('chemise',p('M24 372L34 275C35 211 55 186 98 186Q165 178 188 203L217 267L222 373Z',c)+ombre(a,'M27 369L38 278Q49 306 90 330Q145 317 197 261L213 366Z',c,.84))
 const surface=g('plateau',box(15,355,380,32,9,'#ffcc7c',5.8)+p('M18 374Q62 380 392 372V379Q392 384 384 384H25Q18 384 18 378Z','#e59445',0))
 const rear=L?
 contour('M147 185Q187 184 206 243L226 290L268 264L295 288L249 331C223 348 205 337 187 313L168 284',c,'M226 290L215 297M258 270L285 299',ombre(a,'M203 319Q233 322 282 278L295 289L247 328Q220 347 203 319Z',c,.84)):
 p('M179 256L218 318L262 304L272 263L228 289L203 232Z',f,0)
 const fondMain=L?'':contour('M175 262L228 289L277 254L282 288L245 327Q224 347 198 323L165 288Z',f,'M228 289L218 296',ombre(a,'M194 313Q218 339 243 314L282 283L282 288L242 327Q219 344 194 313Z'))
 const sleeve=L?'':contour('M147 185Q186 181 219 232Q207 280 175 307L155 277',c)
 const cover=g('livre',
 p('M195 205L341 168L389 216L390 250Q390 256 381 257L222 279Q199 281 193 264L181 226Z','#d63939',6)+
 p('M226 227L385 213V248L228 268Q215 269 215 250Q215 235 226 227Z','#fff5dc',5.3)+
 l('M248 245L377 229M259 255L377 239',2.5,'#c79a68')+
 p('M198 265Q179 255 163 212C156 191 161 178 180 176L334 158Q342 157 347 164L389 211Q394 218 385 219L222 237C198 240 201 268 221 276Q206 276 198 265Z','#f74f43',6)+
 p('M198 268L169 217Q160 190 178 187L212 233Q194 243 212 272Z','#b82e35',0)+
 l('M185 179L230 232',4.3,'#ac3134')+l('M255 188L326 180',6.3,white)+l('M267 200L313 195',3.6,'#ffd1a8'))
 const lowFingers=contour('M252 275L283 271Q302 270 305 252C307 244 315 242 318 248Q323 237 330 244Q338 236 344 242Q355 238 354 250C349 273 324 287 299 289Q285 290 276 295',f,'M318 248Q318 258 305 269M330 244Q330 259 315 273M344 242Q345 258 326 275M295 268L286 274',ombre(a,'M275 284Q331 283 350 249Q340 282 300 286L279 291Z'))
 const near='C164 198 169 184 181 175C189 164 201 162 213 165L232 170Q243 174 238 183Q248 189 241 197Q249 203 241 211Q246 219 238 222Q232 223 223 219Q205 214 199 222C202 227 200 235 189 242L174 251'
 const creases='M238 183Q221 174 205 180M241 197Q220 186 202 193M241 211Q219 199 204 206M199 222L190 229'
 const hand=L?contour('M151 209'+near+'L151 267L126 233Z',f,creases,ombre(a,'M150 248Q189 239 196 218Q195 235 180 244L164 256Z')):''
 const epaule=L?contour('M100 186C44 186 16 230 18 272L80 270L76 238',c):contour('M102 186C49 183 17 209 11 266L85 268L87 231',c)
 const front=L?contour('M23.5 241Q17 258 18 272Q26 333 69 348C99 365 150 302 182 256Q159 244 138 211L80 270L76 238',c,'M125 224Q145 256 171 270M80 270L66 285',ombre(a,'M26 292Q67 386 168 250L179 256C104 355 70 390 26 292Z',c,.79)):
 contour('M21 254Q14 281 49 325C87 379 135 300 174 251L189 242Q205 232 199 222Q205 214 223 219Q232 223 238 222Q246 219 241 211Q249 203 241 197Q248 189 238 183Q243 174 232 170L213 165C201 162 189 164 181 175C166 186 167 209 143 221L82 270L59 247Z',f,creases+'M82 270L69 287',ombre(a,'M29 282Q65 363 134 278L196 220Q193 239 172 250L127 303Q67 376 29 282Z',f,.84))+
 contour('M15 244Q11 257 11 266C35 247 60 239 85 268L87 231',c,'',ombre(a,'M66 249Q80 247 88 231L84 263Z',c,.78))
 const up=g('vers-le-haut',p('M272 121V71H251L290 17L330 71H309V121Z',lime,6)+l('M285 108V64',4,'#b3ee52'))
 return h.back+shirt+g('bras-arriere',rear+fondMain+sleeve)+epaule+col435(a,119,186,.9)+h.main+surface+cover+g('main-de-soutien',lowFingers+(L?p('M253 273L263 266L291 292L282 301Z',c,4.9):''))+g('bras-et-main-sur-la-couverture',hand+front)+up
}



function scene436(a,id,sc,option){
 if(sc==='take.book')return prendre435(a,id)
 if(option==='B'&&(sc==='choose'||sc==='choose.game'))return grosPlan6b(a,sc)
 if(['evening.hi','n11.hi','wave','n36.bye','n36.bye.roue','n27.farewell'].includes(sc))return saluer436(a,id,sc)
 if(['tired','n16.tired'].includes(sc))return reposTete436(a,id,sc)
 if(sc==='yawn')return fatigue436(a,id,sc)
 if(['sorry','n11.sorry','n36.sexcuser'].includes(sc))return excuse436(a,id,sc)
 if(sc==='ask')return option==='B'?echange6b(a,id):demande6b(a,id)
 return pointer6b(a,id,sc)
}
// L'identifiant et le libellé sont ceux de la variante existante.
export function dessiner436b(variant,profil,libelle='',instance='dalt',option=(['choose.person','choose.neutral','choose.game.person','choose.game.neutral','ask.person','ask.neutral'].includes(variant)?'B':'A')){
 if(!Object.hasOwn(variantes,variant))return null
 const [scene,preset,titre]=variantes[variant]
 if(!/^[A-Za-z][A-Za-z0-9_-]{0,79}$/.test(instance))throw Error('Identifiant de dessin incorrect')
 const a=preset?avatar(profil??initialAvatar(preset)):avatar({colors:{skin:white,clothes:aqua}})
 if(!preset)a.isNeutral=true
 const id=instance+'-tissu436'
 const revise=["choose","choose.game","ask","n08.prefer","n08.prefer.fruit","n06.show","n20.point","n20.point.path","explain","wave","n36.bye.roue","n36.sexcuser","take.book"].includes(scene)
 if(option!=='A' && !(option==='B'&&['choose','choose.game','ask'].includes(scene)))throw Error('Proposition indisponible')
 const action=scene436(a,id,scene,option)
 return '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-12 -12 424 424" stroke-linejoin="round" stroke-linecap="round" role="img" data-pose="'+scene+'" data-revision="'+(revise?'43.6b':'43.6')+'"><title>'+xml(libelle||titre)+'</title>'+(a.headwear==='shemagh'?clothPattern(a,id):'')+g('action',action)+'</svg>'
}
