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

const pink="#ff7781",variantes={"count.neutral":["count",null,"compter"],"count.person":["count","man","compter"],"count.blocks.neutral":["count.blocks",null,"compter"],"count.blocks.person":["count.blocks","senior","compter"],"circle.item.neutral":["circle.item",null,"entourer"],"circle.item.person":["circle.item","woman","entourer"],"underline.neutral":["underline",null,"souligner"],"underline.person":["underline","teen","souligner"],"compare.neutral":["compare",null,"comparer"],"compare.person":["compare","senior","comparer"],"throw.neutral":["throw",null,"lancer"],"throw.person":["throw","ghutra","lancer"],"throw.die.neutral":["throw.die",null,"lancer"],"throw.die.person":["throw.die","kufi","lancer"],"catch.neutral":["catch",null,"attraper"],"catch.person":["catch","pony","attraper"]}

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


function etoile436(x,y,s){return tr(p('M0 -48L14 -17L46 -14L21 10L28 43L0 27L-29 43L-22 10L-46 -14L-14 -17Z',gold,s<.48?9:5.8),x,y,s)}
function balle436(x,y,c){return dot(x,y,46,c,6)+tr(l('M-30 -6Q-27 -24 -11 -28',7,white),x,y)}
function doigt437(a){const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const main=contour('M170 367L164 349C158 335 139 325 124 302L86 247C76 231 91 217 108 228L135 253L90 151C79 126 109 116 120 136L158 208C160 191 185 190 193 205Q212 190 229 215C246 205 260 217 269 236L280 267C289 295 272 321 277 341L287 367Z',f,'M158 208L170 234M193 205L206 228M229 215L240 234M135 253Q149 265 152 284',
 ombre(a,'M91 245L135 293Q158 317 185 328Q204 340 206 359L171 358Q165 342 124 299Z')+ombre(a,'M265 242Q268 263 260 290Q250 327 263 344L277 347Q270 323 280 287Q285 270 265 242Z'),7.7)
 const poignet=contour('M165 387L153 349Q195 350 284 321L309 387Z',L?c:f,L?'M160 365Q228 364 293 340':'',L?ombre(a,'M160 353L180 351L201 383H171Z',c,.8):'',7.7)
 const nu=contour('M170 387L163 346C158 335 139 325 124 302L86 247C76 231 91 217 108 228L135 253L90 151C79 126 109 116 120 136L158 208C160 191 185 190 193 205Q212 190 229 215C246 205 260 217 269 236L280 267C289 295 272 321 277 341L292 387Z',f,'M158 208L170 234M193 205L206 228M229 215L240 234M135 253Q149 265 152 284',
 ombre(a,'M91 245L135 293Q158 317 185 328Q203 343 209 383L174 383L167 345Q158 331 126 300Z')+ombre(a,'M264 238Q273 263 260 290Q246 327 270 383H286Q270 334 274 315Q288 262 264 238Z'),7.7)
return g('index',L?main+poignet:nu)
}

function scene437(a,id,sc){
 switch(sc){
 case 'count':case 'count.blocks':return compter437(a,sc==='count.blocks')
 case 'circle.item':case 'underline':return crayon437(a,sc==='underline')
 case 'compare':return comparer437(a,id)
 case 'throw':case 'throw.die':return lancer437(a,id,sc==='throw.die')
 case 'catch':return attraper437(a,id)
 }
}
// Le doigt du modèle B touche le deuxième élément de la série.
function compter437(a,cubes){
 const cube=(x,c)=>tr(p('M-44 -23L-22 -43H44V23L22 43H-44Z',c,6.6)+path('M-40 -24L-21 -40H38L18 -24Z',shade(c,1.18),0)+path('M22 -22L44 -43V21L22 43Z',shade(c,.72),0)+l('M-44 -23H22V43M22 -23L44 -43',5.5),x,141)
 const chiffres=l('M50 39L70 19V73M179 32C186 9 228 15 215 43Q211 52 181 73H221M313 20H346L325 42C356 36 357 82 311 71',10.4,'#23496e')
 const choses=[68,200,332].map((x,i)=>cubes?cube(x,[gold,coral,blue][i]):balle436(x,141,blue)).join('')
 return g('suite',chiffres+choses)+g('comptage',tr(doigt437(a),119,66,.818))
}
// Pince à trois doigts et mine au contact du trait.
function crayon437(a,sous){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a),red='#e43d3d'
 const feuille=box(12,32,282,328,16,white,7)+l('M51 81H250M51 310H250',7,'#b2c3d4')
 const etoile=etoile436(127,sous?182:198,1.18)
 const marque=sous?l('M48 264H211',12,red):l('M198 252C153 304 41 283 41 198C41 93 215 89 215 196Q215 212 207 231',11.6,red)
 const main=contour('M34 -30C25 -15 27 4 40 12Q40 32 62 30Q70 51 94 45Q113 40 130 65L156 95H184V25L173 0L148 -33',f,'M40 12Q42 0 57 -8M62 30Q63 19 75 9',ombre(a,'M67 30Q115 13 144 42L168 71L153 89L124 57Q112 42 94 42Q71 45 67 30Z'),6.6)
 const bois=p('M0 0L46 -17H236Q246 -17 246 -7V7Q246 17 236 17H46Z','#ffca1a',6.3)+p('M0 0L46 -17L51 -6L46 3L51 11L46 17Z','#ffe6b9',5)+p('M0 0L16 -6V6Z',red,4.5)+p('M209 -17V17H236Q246 17 246 9V-8Q246 -17 236 -17Z',coral,5.8)+box(191,-17,18,34,1,'#c6d2df',5.5)+l('M51 -5H188',5,'#da7b12')
 const pince=contour('M173 0C157 -38 146 -53 128 -70L93 -98Q74 -112 58 -102L21 -78C-4 -61 17 -36 36 -47L71 -66L89 -46L65 -37Q50 -32 43 -16C35 5 54 15 69 5L93 -7Q120 2 133 13',f,'M89 -46L105 -49M93 -7Q102 -5 113 -10',ombre(a,'M15 -60Q20 -46 36 -57L72 -77L91 -55L86 -49L71 -66L32 -47Q19 -44 15 -60Z')+ombre(a,'M44 -11Q50 6 70 -6L91 -17L115 -11Q109 -6 92 -7L65 7Q39 11 44 -11Z'),6.4)
 const poignet=L?contour('M115 55Q137 19 173 -1L187 13V97H148Z',c,'M129 66Q143 33 184 12',ombre(a,'M121 54L136 36L176 82H146Z',c,.84),6.6):''
 return g('feuille',feuille+etoile+marque)+tr(g('prise',main+g('crayon',tr(bois,0,0,1,-48))+pince+poignet),sous?211:207,sous?264:231)
}

function comparer437(a,id){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a),h=head(a,id,200,111,.868,'soft')
 const torse=contour('M98 379L104 271Q115 201 178 194H222Q285 201 296 271L302 379Z',c,'',ombre(a,'M104 376L110 286L144 376ZM296 376L290 286L256 376Z',c,.82),6.1)
 const pouce=contour('M100 210Q120 173 108 165C96 158 94 185 73 187L59 216Z',f)
 const manche=L?contour('M177 194Q113 196 99 269L91 224Q67 232 39 231C49 314 58 369 96 367Q119 367 128 334L143 280',c,'M41 247Q68 250 95 241M99 269L104 292',
 ombre(a,'M55 298Q88 379 132 307Q119 372 88 363Q69 361 55 298Z',c,.8)):
 contour('M177 194C137 195 112 217 99 258Q123 265 142 284L150 260',c,'',ombre(a,'M118 257Q138 258 151 249L141 280Z',c,.78))
 const main=contour((L?'M44 249L44 224':'M138 280Q133 362 98 363C66 367 53 324 44 224')+'C31 214 12 211 6 197Q3 188 13 185C10 172 23 170 34 180L49 187L84 187C110 187 107 205 91 222'+(L?'L90 246Z':'L104 273L108 257Z'),f,'M13 185L36 197L60 200M81 190Q68 195 69 208'+(L?'':'M104 273L110 299'),
 ombre(a,'M10 194Q44 218 94 208L88 222Q68 231 46 221Q12 207 10 194Z')+(!L?ombre(a,'M53 277Q89 366 133 302Q123 361 94 360Q64 360 53 277Z'):''))
 const arrow=tr(p('M-12 -37H12V0H26L0 33L-26 0H-12Z',lime,5.6),54,45,.93,20)
 const balance=(left)=>g('bras-'+(left?'gauche':'droit'),pouce+tr(balle436(0,0,left?'#f14d42':blue),55,left?141:156,left?1:.66)+main+manche+arrow)
 return h.back+torse+balance(true)+tr(balance(false),400,0,-1,0,1)+col435(a,200,194,.89)+h.main
}


function ballon437(x,y,s=1){
 const rond=dot(0,0,58,'#f84f46',7)+p('M-57 -12C-33 -52 34 -41 45 36Q34 50 19 55C22 7 -12 -23 -57 6Z',gold,5.3)+l('M-45 17Q-37 37 -14 42',6.2,white)
 return tr(g('ballon',rond),x,y,s)
}
function lancer437(a,id,de){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const x=a.hairStyle==='pony'?126:115,y=172
 const h=head(a,id,x,y,.852,'happy5',true,'up',-6)
 const corps=contour('M22 383L29 310Q43 260 98 252H141C166 253 186 271 195 301L205 383Z',c,'',ombre(a,'M54 379L73 301L98 379ZM187 325L165 326L182 380H201Z',c,.81),6.35)
 const repos=L?contour('M98 252Q7 256 9 383H67L73 309',c,'M9 363Q34 356 68 362',ombre(a,'M34 379Q61 351 73 308L65 380Z',c,.82),6.25):
 contour('M20 317L14 383H66L73 312Z',f,'',ombre(a,'M19 356Q34 341 68 350L70 322L24 322Z'),6.2)+contour('M98 252Q30 254 10 335Q39 324 71 335L78 305',c,'',ombre(a,'M48 325Q68 317 77 304L69 331Z',c,.8),6.3)
 const main='C266 205 252 182 252 163C251 149 265 147 270 160L280 182L285 133C287 120 301 122 301 134L302 169L316 124C320 112 334 116 331 128L322 170L340 138C347 126 360 134 354 147L337 181L356 163C367 155 376 167 368 176L340 207Q330 222 307 233'
 const pliM='M280 182Q293 182 299 196M310 208L324 194'
 const omb=ombre(a,'M271 204Q304 235 343 200Q331 219 304 233L293 246Z')
 const bras=L?contour('M139 252C176 252 195 272 220 258Q239 244 264 206Q291 216 315 240C248 338 227 334 183 316L176 303',c,'M256 220Q281 231 301 256M220 258Q234 254 238 254',
 ombre(a,'M181 291Q227 338 298 235L309 241Q243 338 184 312Z',c,.84),6.2):
 contour('M139 252C162 252 181 258 195 260Q186 286 202 324L183 317L176 303',c,'',ombre(a,'M174 293L195 306L200 321L185 315Z',c,.76),6.35)
 const peau=contour((L?'M254 234L269 213':'M185 262C224 268 240 250 269 213')+main+(L?'L289 257Z':'C263 300 244 334 193 321Z'),f,pliM+(L?'':'M218 259L204 273'),omb+(L?'':ombre(a,'M192 307Q237 322 298 237L307 227Q251 334 194 317Z')),6.28)
 const dansAir=de?tr(box(-49,-49,98,98,12,white,7)+[[0,0],[-27,-27],[27,-27],[27,27],[-27,27]].map(([x,y])=>dot(x,y,7.8)).join(''),336,54,.914,19):ballon437(337,53,.856)
 const action=l('M208 102Q223 53 264 40M226 125Q239 86 267 71',8,'#286fa5')
 return h.back+g('haut',corps)+g('bras-au-repos',repos)+g('main-ouverte',peau)+g('bras-lanceur',bras)+col435(a,x,252,.837)+h.main+g('trajectoire',action)+dansAir
}
function attraper437(a,id){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const x=a.hairStyle==='pony'?129:117,y=154
 const h=head(a,id,x,y,.875,'happy5',true,'down',3)
 const corps=contour('M27 384L34 301Q51 242 102 237H143Q195 238 197 306L210 384Z',c,'M66 342L63 384',ombre(a,'M65 381L71 307L164 381ZM135 369L197 330L206 381Z',c,.81),6.2)
 const fond='C339 251 342 232 344 210L349 172C352 161 364 163 364 175L365 204L376 177C382 165 397 173 392 188L388 199C398 193 404 208 396 219L393 225C402 226 400 238 393 249Q382 304 349 306'
 const mainFond=contour((L?'M320 272L332 257':'M205 253L268 287L332 257')+fond+(L?'L331 319Z':'L278 340Q261 345 246 338L196 315Z'),f,'M388 199L379 219M393 225L385 239M365 204L360 230',ombre(a,'M274 333Q357 302 376 278L390 251Q383 295 349 303Z'),6.05)
 const mancheFond=L?contour('M142 237Q183 228 263 286L325 250Q349 270 352 311L280 342Q267 348 249 342L171 306',c,'M307 260Q333 283 336 318M263 286L268 302',ombre(a,'M184 272Q260 339 347 296L349 308L267 345Z',c,.8),6.2):
 contour('M142 237Q177 229 223 261Q203 282 203 320L165 299',c,'',ombre(a,'M186 280L211 273L201 313Z',c,.81),6.2)
 const main='C207 263 213 252 211 231L210 209C209 195 225 195 229 209L236 228L247 182C250 169 265 172 263 185L258 218L279 178C285 166 299 173 294 186L278 226L302 199C311 190 323 200 316 212L293 244L311 234Q328 228 325 244C323 255 301 267 288 278Q272 293 248 296'
 const plis='M236 228Q245 241 242 255M258 218L256 226M278 226L274 233M293 244L287 251'
 const poing=contour((L?'M183 265L204 253':'M115 260L162 293L204 253')+main+(L?'L216 319Z':'L192 352Q173 372 144 363Q109 347 76 314Z'),f,plis+(L?'':'M162 293L152 303'),ombre(a,'M209 255Q239 309 297 266Q265 297 248 294L227 314L185 276Z')+(L?'':ombre(a,'M94 314Q166 375 215 302L228 311Q171 400 83 316Z')),6.2)
 const manche=L?contour('M106 237C49 227 13 275 47 302L128 368Q160 388 184 364L251 299Q221 264 200 245L162 285L116 247',c,'M162 285L147 303M184 262Q215 290 232 318',ombre(a,'M51 300Q149 380 225 299L244 302Q174 385 146 373Z',c,.79),6.2):
 contour('M103 237C54 226 29 253 36 282Q41 299 77 326Q99 291 131 266L105 245',c,'',ombre(a,'M39 265Q56 298 95 295L76 322Q35 296 39 265Z',c,.82),6.2)
 const objet=ballon437(306,190,1.15)
 const direction=tr(p('M-15 -49H15V1H32L0 43L-32 1H-15Z',lime,6.6),339,55,1,27)
 return h.back+mainFond+mancheFond+corps+col435(a,x,237,.855)+h.main+objet+g('main-qui-recoit',poing)+g('manche',manche)+direction
}
// L'identifiant et le libellé sont ceux de la variante existante.
export function dessiner437(variant,profil,libelle='',instance='dalt',option=(['choose.person','choose.neutral','choose.game.person','choose.game.neutral','ask.person','ask.neutral'].includes(variant)?'B':'A')){
 if(!Object.hasOwn(variantes,variant))return null
 const [scene,preset,titre]=variantes[variant]
 if(!/^[A-Za-z][A-Za-z0-9_-]{0,79}$/.test(instance))throw Error('Identifiant de dessin incorrect')
 const a=preset?avatar(profil??initialAvatar(preset)):avatar({colors:{skin:white,clothes:aqua}})
 if(!preset)a.isNeutral=true
 const id=instance+'-tissu437'
 const action=scene437(a,id,scene)
 return '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-12 -12 424 424" stroke-linejoin="round" stroke-linecap="round" role="img" data-pose="'+scene+'" data-revision="43.7"><title>'+xml(libelle||titre)+'</title>'+(a.headwear==='shemagh'?clothPattern(a,id):'')+g('action',action)+'</svg>'
}
