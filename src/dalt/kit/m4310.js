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
 const closed=['mal8','tire6','baille6','rest5','weary5','laugh','cough','yawn','wash','stretch','sleep','tasty','thanks'].includes(exp);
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
  const brow=exp==='parle6b'?(r===1?'M-15 -30Q0 -38 15 -27':'M-15 -33Q-1 -45 15 -36'):exp==='las6'||exp==='tire6'||exp==='baille6'?(r<0?'M-17 -16Q-3 -15 13 -24':'M-13 -24Q3 -14 17 -16'):exp==='terrified'?(r<0?'M-20 -25Q5 -24 17 -42':'M-17 -42Q-5 -24 20 -25'):['mal8','dislike','hungry','thirsty','refuse'].includes(exp)?(r<0?'M-16 -25Q-3 -26 12 -36':'M-12 -36Q5 -26 16 -25'):exp==='angry5'?(r<0?'M-18 -40L14 -23':'M-14 -23L18 -40'):exp==='unsure'?(r<0?'M-17 -23L13 -38':'M-13 -38L17 -23'):exp==='cough'?(r<0?'M-16 -38L13 -27':'M16 -38L-13 -27'):'M-14 -30Q-3 -41 14 -33';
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
  f+=exp==='angry5'?line('M'+(i-15)+' '+(e<0?'-40l30 17':'-23l30 -17'),7):['las6','tire6','baille6','terrified','unsure','mal8','dislike','hungry','thirsty','refuse'].includes(exp)?line('M'+(i-14)+' '+(e<0?'-24l28 -13':'-37l28 13'),5):line('M'+(i-14)+' -28q12 -11 26 0',5);
  f+=exp==='cough'?tr(line(e<0?'M-13 -11L12 0L-13 11':'M13 -11L-12 0L13 11',7),i,0):exp==='las6'?line('M'+(i-15)+' -1l30 4',6)+dot(i,5,7.7):['mal8','tire6','baille6','weary5','rest5','tasty','thanks'].includes(exp)?line('M'+(i-13)+' 0q13 14 26 0',6):exp==='terrified'?oval(i,0,16,19,white,4.3)+dot(i,0,7.5):dot(i,gaze==='down'?6:0,10);
 }
 return {base:f,features:g('expression',tr(mouth03(exp)||line('M-18 39Q0 57 18 39',6),x,0))}
}
function mouth03(exp){
 const map={chut8:line('M-17 46Q0 44 17 46',6),mal8:line('M-22 52Q0 31 22 52',6),parle6b:path('M-23 40Q-1 47 23 38C21 70 -22 72 -23 40Z','#942e41',5.7)+path('M-13 55Q0 48 13 55Q0 65 -13 55Z','#ff8176',0),las6:line('M-18 48Q-6 39 16 46',6),tire6:oval(0,45,12,16,'#922d44',5.7),baille6:oval(0,48,20,25,'#89253e',5.7)+oval(0,60,13,7,coral,0),question6:oval(0,46,11,13,'#912542',5.5),terrified:path('M-21 60C-19 26 19 26 21 60Q22 78 0 74Q-22 78 -21 60Z','#84263f',6)+path('M-14 65Q-2 50 14 65Q10 73 0 70Q-10 73 -14 65Z','#ff8176',0),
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

const pink="#ff7781"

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


const red='#f14d42',trace='#e33e3b',vert='#008e68',clair='#b5c6d8',azur='#1b83d8',gris='#375778',teal='#00aaa1'
function pastille(x,y,r,c=red,w=7.8){
 return g('disque',dot(x,y,r,c,w)+tr(l('M-60 -15Q-53 -48 -20 -59',13,white),x,y,r/100))
}
const fleche=(x,y,angle,s=1,c=lime)=>tr(p('M-48 -12H3V-29L50 0L3 29V12H-48Z',c,6.4),x,y,s,angle)
function peau(d,f,plis='',shadeD='',w=7.4){
 return path(d,f,0)+(f===white||!shadeD?'':path(shadeD,shade(f,.86),0))+l(d,w)+(plis?l(plis,4.8):'')
}




export const variantes={"n06.sneeze.neutral":["n06.sneeze",null,"éternuer"],"n06.sneeze.person":["n06.sneeze","child","éternuer"],"n06.scratch.neutral":["n06.scratch",null,"gratter"],"n06.scratch.person":["n06.scratch","school","gratter"],"n06.rub.neutral":["n06.rub",null,"frotter"],"n06.rub.person":["n06.rub","hijab","frotter"],"n06.wipe.neutral":["n06.wipe",null,"essuyer"],"n06.wipe.person":["n06.wipe","man","essuyer"],"n06.dryoff.neutral":["n06.dryoff",null,"sécher"],"n06.dryoff.person":["n06.dryoff","kufi","sécher"],"n06.treat.neutral":["n06.treat",null,"soigner"],"n06.treat.person":["n06.treat","elder","soigner"],"n06.hurt.neutral":["n06.hurt",null,"blesser"],"n06.hurt.person":["n06.hurt","shemagh","blesser"],"n06.bleed.neutral":["n06.bleed",null,"saigner"],"n06.bleed.person":["n06.bleed","ghutra","saigner"]}
// Index validé pour le choix en gros plan, centré sur le bout du doigt.
function index439(a){
 const f=a.colors.skin
 const nu=contour('M170 387L163 346C158 335 139 325 124 302L86 247C76 231 91 217 108 228L135 253L90 151C79 126 109 116 120 136L158 208C160 191 185 190 193 205Q212 190 229 215C246 205 260 217 269 236L280 267C289 295 272 321 277 341L292 387Z',f,'M158 208L170 234M193 205L206 228M229 215L240 234M135 253Q149 265 152 284',
 ombre(a,'M91 245L135 293Q158 317 185 328Q203 343 209 383L174 383L167 345Q158 331 126 300Z')+ombre(a,'M264 238Q273 263 260 290Q246 327 270 383H286Q270 334 274 315Q288 262 264 238Z'),7.7)
 return g("index",nu,"translate(-104 -128)")
}
// Avant-bras validé dans « démangeaison ».
function avantBras4310(f){
 const avantBras=peau('M-6 125C78 137 160 151 237 151C258 151 265 129 291 123Q307 119 337 118L368 119C390 120 394 141 380 151C411 150 414 181 399 189C414 199 410 222 394 227C406 244 389 265 371 262C372 279 349 287 328 281L284 273Q270 269 257 259Q249 251 232 251C177 253 78 270 -6 285Q-17 206 -6 125Z',f,
 'M380 151L349 151Q331 166 319 165L306 166Q303 181 282 194M399 189L354 189C325 188 327 153 346 151M394 227L351 227C325 227 325 189 354 189M371 262L345 261C321 260 322 227 351 227M345 261C328 260 324 274 339 282',
 'M-7 256L183 230C237 223 263 227 281 243C292 251 309 258 327 257Q319 270 332 278C305 278 276 269 259 258Q247 241 172 255L-3 281Z',7.2)
 return g('avant-bras',avantBras)
}

function eternuer(a,id){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const h=head(a,id,165,145,1.08,'cough',false,'',11)
 const corps=contour('M36 382L51 291Q65 252 123 245H177Q284 241 287 382Z',c,'M232 336L237 382',ombre(a,'M233 354Q268 345 268 310Q282 334 284 379H239ZM47 353Q143 374 193 299L95 379H40Z',c,.81),6.7)
 const mouchoir=contour('M82 221Q87 197 123 191L147 171Q159 158 178 172L203 186Q212 193 217 205L275 223Q279 247 265 259Q276 293 242 312C215 305 207 312 183 325Q150 323 130 301L113 289L73 251Z','#fff','',p('M79 248L147 202Q125 294 267 238L260 257Q267 295 241 308Q207 301 182 321L131 296L116 288Z','#ddedfa',0),6.55)+l('M182 196L231 228M172 270L193 303M206 263L233 278',5.8,'#86a5c0')
 const main='M83 283Q95 267 98 241L104 220C108 206 123 208 122 222L120 239L151 210C161 201 173 210 167 222C179 211 192 225 181 237C193 233 199 247 189 255L183 260C194 258 199 269 189 278L164 300Q151 311 129 316'
 const plis='M120 239L119 250M167 222L143 244M181 237L154 259M183 260L164 276'
 const om=ombre(a,'M116 302Q156 297 192 266Q191 280 160 300Q146 311 129 313Z')
 const bras=L?contour(main+'L83 283Z',f,plis,om,6.3):contour(main+'C101 362 79 401 38 384Q3 370 14 318Q41 308 77 324L83 283Z',f,plis+'M77 324L70 334',om+ombre(a,'M15 333Q32 416 118 301L128 313C92 373 65 400 34 378Q16 368 15 333Z'),6.5)
 const manche=L?contour('M127 245C40 248 10 293 11 339Q14 388 55 389Q82 391 104 359L129 316L83 283L72 295L84 268',c,'M72 295L49 327M73 297L119 332',ombre(a,'M18 341Q56 407 115 311L125 317Q80 411 33 379Q16 366 18 341Z',c,.76),6.7):contour('M126 245Q35 245 14 318Q41 308 77 324L84 286',c,'',ombre(a,'M33 311Q67 306 83 277L75 321Z',c,.76),6.65)
 const souffle=l('M305 145L354 110M312 172L387 169M310 199L358 222',10)
 return h.back+g('buste',corps)+g('manche',manche)+col435(a,144,244,1.07)+h.main+g('mouchoir',mouchoir)+g('main',bras)+g('souffle',souffle)
}

function gratter(f){
 const doigts=peau('M18 81Q42 43 90 23L119 69C129 82 146 79 161 89L207 115Q216 121 218 134L223 169Q226 189 211 191Q201 193 198 181L190 151L170 143L181 156Q185 160 185 168L186 199C187 222 164 225 160 204L154 177L143 169L152 185L143 210C135 228 115 220 118 202L122 188L111 181L100 203C92 219 68 208 76 191L83 171Q87 160 78 151L50 130Z',f,
 'M170 143L153 131M143 169L125 154M111 181L101 171',
 'M27 76L81 126Q114 142 120 155L112 161L93 156L96 175L80 201Q75 195 84 180C99 153 64 148 27 76Z',6.6)
 const mouvement=tr(p('M-69 0L-32 -29V-12H32V-29L69 0L32 29V12H-32V29Z',lime,6.5),202,59,.94,-24)
 return tr(avantBras4310(f),-39,145,.92,-31)+g('doigts-flechis',tr(doigts,-5,31))+g('va-et-vient',mouvement)
}

// Paumes en contact, un glissement dans chaque sens.
function frotter(f){
 const arriere=peau('M18 83L119 105Q146 112 194 114Q209 114 229 120L272 130Q289 134 287 145L303 151C312 154 315 162 310 169L323 173C333 178 334 187 325 191Q335 199 323 207Q317 211 294 209L236 204Q191 199 142 197L100 178L5 188Q3 130 18 83Z',f,
 'M287 145L249 136M310 169L247 152M325 191L248 171L222 167',
 'M9 163L95 153Q108 153 132 166L173 193L141 192L100 174L10 184Z',7)
 const dessous=peau('M376 329L292 307C267 301 223 307 193 295L139 273C130 268 127 261 130 255Q110 246 114 235Q94 231 97 217C77 211 82 193 101 193L156 196L278 201C317 199 324 222 353 223L394 224Q395 279 376 329Z',f,
 'M97 217L164 229M114 235L172 248M130 255L177 267',
 'M139 259Q195 279 226 280Q253 282 289 278L382 302L373 325L291 303Q226 301 202 294L139 269Q130 261 139 259Z',7)
 const pouce=peau('M98 178Q132 213 168 215L222 215C245 215 244 190 224 187L186 181L160 157',f,'','M106 181Q141 203 172 203L235 202Q231 212 219 212L170 212Q134 212 106 181Z',6.65)
 const haut=fleche(240,51,0,1.28),bas=fleche(145,347,180,1.28)
 return g('paume-droite',dessous)+g('paume-gauche',arriere+pouce)+g('mouvements',haut+bas)
}

function essuyer(f){
 const support=g('surface',p('M37 211H366L396 322H4Z','#ffdfab',6.7)+p('M4 322H396V353H4Z','#e9a450',6.7))
 const eau=g('flaque',p('M303 253Q311 239 327 244C346 246 348 254 342 264Q341 270 357 273C377 278 375 296 356 299L303 298Q282 290 288 268Z','#40bffc',5)+l('M356 286H332',6,white))
 const tissu=g('linge',contour('M67 271L116 212Q127 201 149 204L272 215Q291 218 299 237L318 284C322 303 302 302 288 300L225 293Q172 292 111 302Q60 309 67 271Z',gold,'',
 p('M70 273Q84 293 127 282Q183 270 241 279L316 283Q322 300 287 297Q224 284 143 295Q79 306 75 295Z','#f89d13',0),7)+l('M93 282L141 270M260 267L297 276',4.6,'#aa5c0e'))
 const geste=peau('M47 59L136 145Q148 157 172 161L228 166L255 165C274 164 275 184 259 190L296 207C314 216 307 237 290 234Q291 248 275 248Q273 264 256 260Q250 274 232 268L186 253Q155 252 127 226L7 147Q14 99 47 59Z',f,
 'M259 190L231 181M290 234L250 214L228 209M275 248L236 228L213 222M256 260L215 242L197 237',
 'M12 128L143 205Q161 231 189 235L248 260Q243 268 228 264L187 250Q158 249 129 222L11 146Z',7)
 const indication=g('mouvement',fleche(264,88,0,1.53))
 return support+eau+tissu+g('main',geste)+indication
}

function eau4310(x,y,s=1){
 return tr(p('M0 -34C-8 -13 -25 0 -25 15A25 25 0 1 0 25 15C25 0 8 -13 0 -34Z','#39b7f7',6.6)+l('M-12 10Q-17 22 -5 26',5.8,white),x,y,s)
}
function secher(f){
 const revers=contour('M52 191L91 135C115 110 157 118 189 129L281 160Q313 176 304 203L254 332L84 324Q21 318 35 287Z','#48cacc','','',6.85)
 const main=peau('M9 322L75 249C92 227 76 199 89 162L108 110C115 89 137 94 135 114L130 147L181 48C193 25 216 37 206 60L186 101L226 30C239 9 262 23 251 44L211 121L251 58C263 38 285 50 275 71L235 145L266 102C280 84 298 98 287 118L240 202Q229 224 195 245L90 381Q43 362 9 322Z',f,
 'M130 147Q136 170 128 189',
 'M96 214L52 305L23 332L12 322L77 248Q90 232 87 194L96 164ZM66 365L173 210L207 226L90 377Z',7)
 const linge=contour('M79 206C90 151 121 123 161 115C200 109 232 132 269 141Q313 152 306 219L292 259Q264 312 273 350C281 371 263 379 248 375Q190 354 164 361L115 366Q100 368 102 350L123 266Q107 247 80 205Z','#63d7d5','M123 266L146 226M258 293L269 254',
 p('M86 211C114 220 116 181 167 166L227 183L276 172Q316 179 295 239L287 259Q257 305 268 347Q248 341 239 329L233 273Q164 268 127 304L141 235L115 258Z','#1cb6bb',0),7)
 const ourlet=l('M112 343Q174 326 266 349',11,white)+l('M114 326Q190 313 266 332',4.6,'#148895')
 const paume=peau('M391 237L328 209Q310 198 295 175L280 150Q269 135 251 124C235 115 221 127 231 143L245 163L191 149C169 143 161 166 180 175L159 171C135 167 132 194 153 200Q134 212 155 226L167 230C155 240 167 252 181 256L245 280Q265 287 289 284L358 326Q385 296 391 237Z',f,
 'M245 163L260 175M180 175L230 190M153 200L218 218M167 230L214 244',
 'M167 235L249 262Q270 267 290 262L371 303L357 322L290 281Q255 284 239 274L183 254Q163 248 167 235Z',7)
 return g('linge-arriere',revers)+g('main-humide',main)+g('serviette',linge+ourlet)+g('main-qui-seche',tr(paume,0,23))+g('eau',eau4310(62,61,1.18)+eau4310(30,134,.73))
}

function pansement4310(){
 const base=box(-32,-70,64,140,30,'#eab780',6.4)
 const tampon=box(-25,-30,50,60,7,'#fff0cf',4.5,'#704228')
 let points=''
 for(const i of [-1,1])for(const j of [-1,1])points+=dot(10*i,42*j,3.5,'#6d422b')+dot(8*i,55*j,3.5,'#6d422b')
 return g('pansement',tr(base+tampon+points,158,246,1,-31))
}
function soins(a,scene){
 const f=a.colors.skin
 const bras=tr(avantBras4310(f),-39,145,.92,-31)
 if(scene==='n06.treat'){
  const croix=p('M290 8H330V43H366V83H330V119H290V83H254V43H290Z',aqua,7)
  return bras+pansement4310()+g('pose',tr(index439(a),155,234,.68,175))+g('soin',tr(croix,-22,6,.78))
 }
 const blesse=scene==='n06.hurt'
 const trait=g('coupure',p('M136 219Q161 227 183 273Q153 261 136 219Z',red,3.4,'#9e0e1a'))
 if(blesse){
  const choc=tr(p('M-58 -4L-109 -41L-62 -47L-77 -101L-23 -76L-1 -126L25 -78L79 -103L63 -49L103 -46L57 -3L29 -18L0 -2L-30 -17Z',coral,6.8)+p('M6 -99L-31 -33L-4 -33L-19 35L39 -50L10 -50L33 -99Z',gold,6.6),119,169,.89,-32)
  return bras+trait+g('impact',choc)
 }
 const goutte=p('M182 269C178 298 140 322 140 347A42 42 0 0 0 224 347C224 322 189 298 182 269Z','#e93637',6.6)+l('M155 346Q155 363 171 367',7,white)
 return bras+trait+g('sang',goutte)
}

export function dessiner4310(variant,profil,libelle='',instance='dalt'){
 if(!Object.hasOwn(variantes,variant))return null
 const [scene,preset,titre]=variantes[variant]
 if(!/^[A-Za-z][A-Za-z0-9_-]{0,79}$/.test(instance))throw Error('Identifiant de dessin incorrect')
 const a=preset?avatar(profil??initialAvatar(preset)):avatar({colors:{skin:white,clothes:aqua}})
 if(!preset)a.isNeutral=true
 const id=instance+'-tissu4310'
 let action='',buste=scene==='n06.sneeze'
 switch(scene){
  case 'n06.sneeze':action=eternuer(a,id);break
  case 'n06.scratch':action=gratter(a.colors.skin);break
  case 'n06.rub':action=frotter(a.colors.skin);break
  case 'n06.wipe':action=essuyer(a.colors.skin);break
  case 'n06.dryoff':action=secher(a.colors.skin);break
  case 'n06.treat':
  case 'n06.hurt':
  case 'n06.bleed':action=soins(a,scene);break
 }
 if(!action)throw Error('Scène inconnue')
 return '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-12 -12 424 424" stroke-linejoin="round" stroke-linecap="round" role="img" data-pose="'+scene+'" data-revision="43.10"><title>'+xml(libelle||titre)+'</title>'+(buste&&a.headwear==='shemagh'?clothPattern(a,id):'')+g('action',action)+'</svg>'
}
