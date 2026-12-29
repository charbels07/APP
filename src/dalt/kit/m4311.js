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
  f+=exp==='las6'?line('M'+(i-15)+' -1l30 4',6)+dot(i,5,7.7):['mal8','tire6','baille6','weary5','rest5','tasty','thanks'].includes(exp)?line('M'+(i-13)+' 0q13 14 26 0',6):exp==='terrified'?oval(i,0,16,19,white,4.3)+dot(i,0,7.5):dot(i,gaze==='down'?6:0,10);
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




export const variantes={"n07.proud.neutral":["n07.proud",null,"fier"],"n07.proud.person":["n07.proud","kufi","fier"],"n07.nurse.neutral":["n07.nurse",null,"infirmier"],"n07.nurse.person":["n07.nurse","man","infirmier"],"n07.dentist.neutral":["n07.dentist",null,"dentiste"],"n07.dentist.person":["n07.dentist","man","dentiste"],"n07.hairdresser.neutral":["n07.hairdresser",null,"coiffeur"],"n07.hairdresser.person":["n07.hairdresser","senior","coiffeur"],"n07.have.neutral":["n07.have",null,"avoir"],"n07.have.person":["n07.have","teen","avoir"],"n07.make.neutral":["n07.make",null,"faire"],"n07.make.person":["n07.make","elder","faire"],"n07.call.neutral":["n07.call",null,"appeler"],"n07.call.person":["n07.call","child","appeler"],"n07.hug.neutral":["n07.hug",null,"câliner"],"n07.hug.person":["n07.hug","ghutra","câliner"]}
function repos436(a){
 const {clothes:c,skin:f}=a.colors,L=mancheLongue(a)
 const t=p('M93 382Q86 247 157 226H208Q290 246 282 382Z',c)+ombre(a,'M98 378L110 296Q119 344 138 378ZM231 302L272 376H214Z',c,.83)
 const cote=L?contour('M156 226C82 226 38 264 35 382H103L111 299',c,'M36 360Q65 355 103 362',ombre(a,'M106 313Q90 362 64 378H101Z',c,.81)):
 p('M49 308Q40 343 41 382H98L105 304Z',f)+ombre(a,'M46 335Q64 328 100 342L103 305L53 310Z')+contour('M155 226C77 226 49 273 34 322Q70 310 105 325L111 291',c,'M105 325L101 382',ombre(a,'M82 315Q100 306 108 292L103 321Z',c,.8))
 return g('buste',t+cote)
}
function coeur436(x,y,s){return tr(p('M0 45C-10 36 -52 10 -52 -16C-52 -44 -19 -52 0 -27C19 -52 52 -44 52 -16C52 10 10 36 0 45Z','#f45353',6)+l('M-39 -15Q-37 -26 -26 -27',4.6,white),x,y,s)}
// Fierté. La tête est droite et la main se pose sous la clavicule.
function fier(a,id){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const h=head(a,id,181,119,.974,'happy5')
 const corps=tr(repos436(a),386,0,-1.12,0,1)
 const manche=L?path('M154 226C98 226 49 244 34 295L43 324L90 326L117 272L154 266Z',c,0)+l('M154 226C98 226 49 244 34 295M117 272L103 309M109 305L104 382',5.7):contour('M154 226C98 226 49 244 34 295Q62 290 89 313L117 272',c,'M111 285L104 382',ombre(a,'M46 291Q92 281 114 274L89 310Z',c,.82))
 const main='M136 299Q149 294 157 284L170 267C177 257 191 264 186 276L181 286L226 261C238 254 247 263 238 272L245 269C258 263 265 278 253 285L247 289C259 288 259 302 246 307L238 311C246 314 243 325 232 328L198 339Q182 344 162 335'
 const j='M181 286L176 289M238 272L206 290M247 289L214 305M238 311L215 321'
 const om=ombre(a,'M146 322Q190 342 241 315Q239 331 193 337Q181 341 163 332L155 337Z')
 const bras=L?contour(main+'L131 346L120 304Z',f,j,om):contour(main+'C126 358 82 381 52 365C25 352 23 329 34 295Q62 290 89 313L94 319Z',f,j+'M94 319L85 323',om+ombre(a,'M31 329Q52 380 142 319L160 333C102 372 47 389 31 329Z'))
 const long=L?contour('M34 295C21 332 28 358 59 369C89 379 128 363 172 334Q161 303 135 289L79 324',c,'M121 299Q144 312 155 344',ombre(a,'M31 324Q58 377 156 308L169 333C89 390 32 378 31 324Z',c,.81)):''
 const figure=h.back+corps+g('epaule',manche)+col435(a,181,226,1.04)+h.main+g('main-sur-le-coeur',bras+long)
 const etoile=p('M333 42L351 82L395 87L363 117L371 161L333 139L295 161L303 117L271 87L315 82Z',gold,7.25)
 return tr(figure,-29,2)+g('etoile',etoile)
}

// Silhouette de face. La partie droite reste libre pour les outils du métier.
function tenue4311(a,id,job){
 const {skin:f,clothes:c}=a.colors
 const pony=a.headwear==='none'&&a.hairStyle==='pony'
 const x=124,y=job==='coiffeur'?144:140,s=pony?.85:job==='coiffeur'?.9:.96
 const h=head(a,id,x,y,s,'smile')
 const tab=job==='coiffeur',posY=tab?243:231
 const det=0
 const fond=contour('M9 384C9 302 39 238 99 231H152Q211 233 224 304L232 384Z',c,'M63 310L57 384M193 319L198 384',ombre(a,'M12 381Q15 318 33 290Q26 349 58 361L54 381ZM202 303Q208 351 174 381H229Z',c,.8),6.6)
 const col=p('M99 182V231L125 268L152 231V181Z',f,6)+ombre(a,'M102 203L149 192V225Q124 241 102 226Z')
 const lisere=p('M83 235L97 229L125 262L153 229L169 235L125 285Z',a.isNeutral?white:shade(c,.76),4.9)
 const tenue=tab?g('tablier',p('M60 384L66 292L86 239L100 235L87 295H160L149 234L164 238L184 291L190 384Z','#334e69',5.5)+dot(82,307,5,white)+dot(167,307,5,white)+p('M99 188V231Q125 260 152 231V190Z',f,6)):g('blouse',col+lisere)
 const poche=tab?'':g('poche',p('M82 315V296Q88 290 94 296V318Z','#fe6462',4)+p('M102 316L106 289Q111 284 117 291L114 318Z',white,4)+p('M74 311H125V347Q99 364 74 347Z',c,4.8)+l('M76 321H123',3.7))
 return {dessous:h.back+g('tenue',tr(fond+poche,0,det,1,0,(153-det)/153)),dessus:tenue+h.main,tablier:tenue,tete:h.main}
}
function brasOutil4311(a,main,outil,doigts){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const manche=contour('M152 231Q199 228 245 267Q216 289 210 323L177 300',c,'',ombre(a,'M181 282Q206 296 227 281L210 317Z',c,.76),6.4)
 const court=contour(main+'L320 326Q313 378 271 371Q252 369 233 350L210 323Q215 290 245 267L268 293Z',f,'M268 293L265 306',ombre(a,'M327 228L316 322Q307 382 257 364L215 322L222 300Q290 396 310 235Z'),6.65)
 const long=contour('M152 231Q200 226 267 289L277 242Q303 237 333 248L321 331Q312 395 245 363L173 302',c,'M267 289L264 306M273 257Q297 251 330 263',ombre(a,'M179 285Q245 346 279 343Q306 341 315 246L329 250L318 331Q303 388 247 359L180 302Z',c,.78),6.65)
 const peau=contour(main+'L323 269L273 265Z',f,'',ombre(a,'M338 200L326 249H293Q326 238 338 200Z'),6.4)
 return g('bras',L?peau+long:court+manche)+outil+g('doigts',doigts)
}

function infirmier(a,id){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const t=tenue4311(a,id,'infirmier')
 const manche=contour('M152 231Q200 232 224 282Q198 286 177 310L162 283',c,'',ombre(a,'M164 278Q176 292 210 281L177 306Z',c,.8),6.4)
 const bord='M232 252Q235 230 249 222L278 204Q295 193 310 206L315 232L275 265'
 const bras=contour(bord+'L247 335Q233 365 206 348Q192 341 177 310Q198 286 224 282L226 286Z',f,'M226 286L223 300',ombre(a,'M187 314Q216 349 242 271L276 241L274 263L245 332Q221 372 187 314Z'),6.4)
 const poignet=contour(bord+'L249 296L229 270Z',f,'',ombre(a,'M247 246L297 219L298 235L266 269Z'),6.4)
 const long=contour('M153 231Q203 230 225 282L232 252Q234 241 238 234Q265 232 282 263L247 339C233 366 197 364 164 287',c,'M225 282L222 299M234 246Q257 243 275 274',ombre(a,'M169 279Q218 357 264 244L278 263L243 338Q213 386 169 287Z',c,.83),6.45)
 const poignee=g('anse',p('M247 263V220Q247 200 268 200H339Q358 200 358 221V262H338V225Q338 220 332 220H273Q267 220 267 225V263Z','#3f5d78',6))
 const main=peau('M269 210C264 190 279 182 288 189Q297 177 308 187Q322 180 330 193Q344 192 344 208V218C343 230 329 232 325 224Q318 239 305 228Q295 238 285 227Q270 231 269 218Z',f,'M288 189L285 227M308 187L305 228M330 193L325 224','M273 213Q307 227 340 213L338 223L326 221L315 229L306 223L296 230L286 224L274 225Z',5.7)
 const trousse=contour('M233 247H371Q393 247 393 269V359Q393 382 371 382H233Q212 382 212 359V269Q212 247 233 247Z',white,'',p('M218 348Q222 366 244 366H389Q388 379 369 379H232Q218 379 216 358Z','#ccdeec',0),6.8)
 const croix=p('M286 269H319V298H349V330H319V359H286V330H256V298H286Z',aqua,5.7)
 return t.dessous+g('bras',L?poignet+long:bras+manche)+t.dessus+tr(poignee+g('prise',main)+g('trousse',trousse+croix),53,48,.87)
}

function dentiste(a,id){
 const {skin:f}=a.colors,t=tenue4311(a,id,'dentiste')
 const dent=g('dent',contour('M314 32C360 8 391 33 381 83L367 144Q361 173 347 158C337 147 339 113 323 112Q308 112 305 145C300 174 280 169 275 141L253 79C243 32 273 11 314 32Z',white,'M314 32L329 41',p('M371 38Q379 72 359 101Q347 119 353 158Q371 120 378 73Q381 52 371 38Z','#c8e2f3',0),6.7))
 const tige=g('miroir',pipe('M304 274L299 167L269 134',gray,13,5)+dot(263,113,34,'#c6edff',6.5)+l('M243 115L262 95M254 128L274 106',6,white))
 const main='M268 293L280 232L284 199Q289 169 318 175Q347 182 338 219L331 253'
 const doigts=peau('M331 173Q345 183 340 208C338 220 331 234 318 233H290C278 233 274 223 280 216C268 216 266 205 274 199C263 197 264 184 273 181C261 173 268 162 281 162H309Q323 161 331 173Z',f,
 'M273 181Q290 178 304 181M274 199Q291 197 305 200M280 216Q292 214 303 218','M283 227Q326 232 334 183Q346 221 320 229H291Z',5.75)
 return t.dessous+dent+brasOutil4311(a,main,tige,doigts)+t.dessus
}

function coiffeur(a,id){
 const t=tenue4311(a,id,'coiffeur'),f=a.colors.skin
 const peigne=g('peigne',tr(p('M-9 -34Q-9 -39 -4 -39H11V40H-9Z',gold,4.2)+[0,1,2,3].map(i=>l('M13 '+(-30+i*12)+'h13',6.6)).join(''),118,302,1,13)+box(82,322,88,48,7,'#5680aa',5.3)+l('M92 335H160',3,white))
 const paume='M268 293L281 236C263 227 252 204 257 178L285 162Q317 164 339 189Q361 179 363 201Q360 228 330 247'
 const lames=g('ciseaux',p('M262 158L296 111L377 9C392 24 357 80 319 122L282 168Z','#d2dde8',6.5)+p('M260 11C240 33 279 96 300 115L344 172L361 159L316 106Z','#afc6dd',6.3)+dot(308,114,10,white,5))
 const anneau=(x,y)=>g('anneau',dot(x,y,31,coral,6.45)+dot(x,y,17,white,5))
 const main=peau('M296 189Q306 173 325 177L339 186Q365 177 361 202Q358 231 332 244L296 236L268 224L258 187Z',f,'','',0)
 const doigts=peau('M303 184C309 170 298 163 285 163L264 164C248 165 246 181 263 182C245 193 251 204 263 207C251 215 256 225 270 225C262 238 277 242 292 241L303 240Q315 238 314 224',f,'M263 182L288 183M263 207L291 208M270 225L292 225','M273 230L308 225Q309 239 289 238Q275 238 273 230Z',5.65)
 const pouce=peau('M314 227Q304 200 343 176Q357 166 365 179Q372 190 355 202',f,'','',5.6)
 const arcs=l('M328 187A24 24 0 0 0 373 175M241 170A24 24 0 0 0 280 189',19.5)+l('M325 175A24 24 0 0 0 370 163.38M244.22 158A24 24 0 0 0 280 188.735',8.65,coral)
 return t.dessous+brasOutil4311(a,paume,lames+anneau(265,170)+anneau(349,175),main+doigts+pouce+arcs)+t.tablier+peigne+t.tete
}

// Les deux avant-bras ramènent le même objet vers le buste.
function avoir(a,id){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const h=head(a,id,174,115,.924,'soft')
 const buste=contour('M54 385L68 255Q82 205 151 204H199Q263 206 276 255L294 385Z',c,'',ombre(a,'M63 358L283 352L290 382H58Z',c,.82),6.5)
 const manche=L?contour('M151 204C68 202 16 256 16 335Q17 381 70 377L111 351L81 303L91 264',c,'M80 303L75 321M84 311L103 356',ombre(a,'M18 313C23 357 48 370 87 325L106 352C53 398 14 371 18 313Z',c,.78),6.65):
 contour('M151 204C81 202 41 233 24 289Q59 284 84 308L94 266',c,'',ombre(a,'M39 285Q77 288 89 264L82 303Z',c,.77),6.7)
 const doigts='L91 263C99 248 115 254 111 269L105 289L127 282C148 276 154 292 143 300C161 298 164 317 150 322Q164 333 145 343Q151 356 132 362L101 371'
 const main=peau((L?'M47 329Q58 300 76 293': 'M24 289Q49 284 76 293')+doigts+(L?'Q69 381 53 365':'C39 390 0 364 24 289Z'),f,
 (L?'':'M76 293Q61 300 52 319')+'M105 289L91 297M143 300L111 311M150 322L118 332M145 343L117 352',
 L?'M52 346Q74 370 143 344Q148 356 129 360L98 369Q65 379 53 362Z':'M20 323Q40 375 143 343Q145 357 127 360L95 369Q24 383 20 323Z',6.1)
 const geste=L?contour('M55 308Q69 337 80 379L51 376Q32 373 22 356',c,'M44 322Q61 346 66 377',ombre(a,'M25 353Q50 371 73 353L76 376Q31 381 25 353Z',c,.78),6.5):''
 const gauche=manche,droite=tr(gauche,348,0,-1,0,1)
 const prise=main+geste
 return h.back+g('torse',buste)+g('bras',gauche+droite)+col435(a,174,204,.92)+h.main+pastille(174,296,82,red,7)+g('mains',prise+tr(prise,348,0,-1,0,1))+g('vers-soi',fleche(339,157,147,1.02))
}

function cube4311(x,y,c){
 const face=box(0,0,109,105,3,c,6.9)
 const dessus=p('M1 0L38 -29H146L109 0Z',c,6.7)+p('M11 -3L39 -25H135L108 -3Z',white,0).replace('<path ','<path opacity=".29" ')
 const cote=p('M109 0L146 -29V75L109 105Z',shade(c,.73),6.7)
 return tr(g('cube',face+dessus+cote),x,y)
}
function faire(f){
 const bas=cube4311(67,277,red)+cube4311(176,277,blue)
 const s=peau('M12 84Q35 40 95 13L166 62Q181 74 203 75L256 81C283 83 302 103 302 127L295 173C291 201 266 205 260 184C249 193 237 185 237 171L231 135L155 134Q103 146 74 117Z',f,'M260 184L268 128','M15 81L79 99L146 117L239 113L261 181L241 177L238 132L148 131L75 114Z',7.2)
 const bloc=cube4311(120,147,gold)
 const prise=peau('M12 84L88 145Q100 154 127 167L173 189C196 201 212 177 192 162L167 142Q157 133 171 128L215 115L235 129L240 162Q240 179 253 177Q266 176 266 159L266 119Q266 108 256 98L233 78',f,'M168 129Q154 133 143 128','M20 88L93 134Q102 141 123 148L194 179Q188 194 172 185L125 163L91 142Z',7.1)
 return g('support',bas)+g('main-arriere',s)+bloc+g('prise',prise)+g('poser',fleche(348,160,90,1.28))
}

// Appeler à voix haute. La paume se creuse au coin de la bouche.
function appeler(a,id){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const pony=a.headwear==='none'&&a.hairStyle==='pony'
 const h=head(a,id,138,132,pony?.9:.988,'question6',false,'right')
 const base=contour('M11 384C11 281 49 231 114 228H161Q237 229 243 324L248 384Z',c,'M71 302L64 384M201 308L206 384',ombre(a,'M15 381Q16 326 32 294Q27 352 65 363L61 381ZM200 297Q204 354 167 381H238Z',c,.82),6.7)
 const manche=contour('M164 228C229 229 273 261 288 310Q254 305 229 322L194 281',c,'',ombre(a,'M193 276Q215 312 273 299L232 316Z',c,.78),6.8)
 const main='M169 248Q148 228 157 198L166 179C172 167 183 172 182 182L190 167C196 155 209 160 206 171Q214 161 222 168Q228 173 224 182C235 176 244 188 237 198L218 220L234 216C249 211 253 226 240 234L216 251'
 const traits='M182 182L173 200M206 171L189 203M224 182L204 209M218 220Q202 221 196 233'
 const om=ombre(a,'M160 207Q164 225 188 237L225 239L214 249L172 247Z')
 const bras=L?contour(main+'L214 270L172 263Z',f,traits,om,6.25):
 contour(main+'L229 315Q256 303 286 310Q289 369 237 377C188 385 177 342 175 309L169 248Z',f,traits+'M229 315L232 330',om+ombre(a,'M172 241L185 247Q193 365 242 357Q265 354 281 332Q278 369 236 373Q183 377 178 309Z'),6.5)
 const long=L?contour('M288 304Q291 375 234 379C190 381 179 344 174 305L165 244Q195 255 217 243L229 315',c,'M168 262Q197 273 220 259M229 315L230 331',ombre(a,'M172 265Q187 350 229 355Q266 361 286 322Q281 372 237 375Q187 382 178 309Z',c,.76),6.6):''
 const personne=dot(352,127,32,ice,6.7)+p('M309 224C309 185 328 170 352 170Q395 170 395 224Z',ice,6.7)
 const appel=l('M253 134L282 106M269 159L298 151M269 184L291 196',8.6)
 return h.back+g('buste',base+(L?p("M164 228C229 229 273 261 288 310L262 348L226 329L182 261Z",c,0)+l("M164 228C229 229 273 261 288 310",6.6):manche))+col435(a,138,228,1.02)+h.main+g('main-en-porte-voix',bras+long)+g('voix',appel)+g('destinataire',personne)
}

// Le premier bras enveloppe l’autre personne par le dos. La seconde personne ramène son bras plié vers l’épaule.
function caliner(a,id,second){
 const b=a.isNeutral?{...a,colors:{...a.colors,clothes:blue}}:second?avatar(second):avatar({hairStyle:'bob',age:'adult',colors:{skin:'#f0a974',clothes:blue,hair:'#50343a'}})
 const pony=a.headwear==='none'&&a.hairStyle==='pony'
 const h=head(a,id,129,159,pony?.814:.938,'rest5',false,'',13)
 const k=head(b,id+'-b',272,179,.895,'rest5',false,'',-13)
 const personne=(v,x,y)=>{
  const c=v.colors.clothes
  const haut=contour(v===b?'M-106 130C-107 48 -81 4 -22 0H22Q57 1 67 58L76 130Z':'M-106 130C-107 48 -81 4 -22 0H22Q83 4 106 81L103 130Z',c,'M-59 78L-66 130',ombre(v,'M-99 70Q-101 98 -67 104L-71 127H-103ZM53 78Q50 103 23 127H98Z',c,.79),6.65)
  return tr(g('buste',haut+col435(v,0,0,.86)),x,y,1,0,(382-y)/130)
 }
 const tronc1=personne(a,115,245)
 const tronc2=tr(personne(b,115,254),400,0,-1,0,1)
 const prise=v=>peau('M14 282C17 256 45 237 73 242C85 245 85 257 72 259L82 267C94 274 89 285 81 284C93 290 87 303 77 300C86 307 79 318 71 316Q75 328 63 330L36 322Q20 317 15 307Q10 297 14 282Z',v.colors.skin,
 'M81 284L54 272M77 300L49 288M71 316L46 304','M16 283Q27 305 69 320Q68 328 59 325L33 317Q13 313 16 283Z',5.8)
 const coude=g('epaule-droite',tr(prise(a),400,12,-1,0,1))
 const f=b.colors.skin,c=b.colors.clothes
 const manche=contour('M262 259Q217 266 195 321Q238 325 252 356Q280 333 294 300',c,'',ombre(b,'M228 306Q268 327 298 291L254 353L213 322Z',c,.79),6.5)
 const paume='M147 310Q130 302 119 288L109 278C100 268 89 276 95 288L101 300L67 283C58 277 48 288 55 296C43 293 39 305 48 312L53 315C43 314 44 326 54 330L59 333C52 337 57 345 66 348L94 356Q113 361 134 355'
 const plis='M101 300L106 305M55 296L82 310M53 315L79 327M59 333L82 341'
 const om=ombre(b,'M60 337Q92 351 136 337L139 351Q94 367 60 340Z')
 const nu=contour(paume+'Q212 390 234 370Q248 361 252 350Q236 321 198 319L195 327Z',f,plis+'M195 327L207 330',om+ombre(b,'M135 337Q222 374 242 335L248 349Q232 405 132 352Z'),6.2)
 const long=contour('M266 261Q218 272 201 325L146 303Q129 324 131 357C173 374 224 396 251 360L296 299',c,'M201 325L214 329M159 310Q143 332 147 362',ombre(b,'M133 337Q196 369 225 356Q249 346 292 300L248 359Q218 392 134 354Z',c,.79),6.5)
 const geste=mancheLongue(b)?contour(paume+'L147 310Z',f,plis,om,6.3)+long:manche+nu
 const amour=coeur436(245,39,.79)
 return (b.headwear==='shemagh'?clothPattern(b,id+'-b'):'')+h.back+k.back+tronc1+tronc2+h.main+coude+k.main+geste+g('coeur',amour)
}

export function dessiner4311(variant,profil,libelle='',instance='dalt',partenaire){
 if(!Object.hasOwn(variantes,variant))return null
 const [scene,preset,titre]=variantes[variant]
 if(!/^[A-Za-z][A-Za-z0-9_-]{0,79}$/.test(instance))throw Error('Identifiant de dessin incorrect')
 const a=preset?avatar(profil??initialAvatar(preset)):avatar({colors:{skin:white,clothes:aqua}})
 if(!preset)a.isNeutral=true
 const id=instance+'-tissu4311'
 let action='',buste=scene!=='n07.make'
 switch(scene){
  case 'n07.proud':action=fier(a,id);break
  case 'n07.nurse':action=infirmier(a,id);break
  case 'n07.dentist':action=dentiste(a,id);break
  case 'n07.hairdresser':action=coiffeur(a,id);break
  case 'n07.have':action=avoir(a,id);break
  case 'n07.make':action=faire(a.colors.skin);break
  case 'n07.call':action=appeler(a,id);break
  case 'n07.hug':action=caliner(a,id,partenaire);break
 }
 if(!action)throw Error('Scène inconnue')
 return '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-12 -12 424 424" stroke-linejoin="round" stroke-linecap="round" role="img" data-pose="'+scene+'" data-revision="43.11"><title>'+xml(libelle||titre)+'</title>'+(buste&&a.headwear==='shemagh'?clothPattern(a,id):'')+g('action',action)+'</svg>'
}
