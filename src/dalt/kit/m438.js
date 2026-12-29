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




export const variantes={"roll.neutral":["roll",null,"rouler"],"roll.person":["roll","school","rouler"],"roll.car.neutral":["roll.car",null,"rouler"],"roll.car.person":["roll.car","teen","rouler"],"win.neutral":["win",null,"gagner"],"win.person":["win","hijab","gagner"],"share.neutral":["share",null,"partager"],"share.person":["share","shemagh","partager"],"n06.nausea.neutral":["n06.nausea",null,"nausée"],"n06.nausea.person":["n06.nausea","pony","nausée"],"n06.itch.neutral":["n06.itch",null,"démangeaison"],"n06.itch.person":["n06.itch","school","démangeaison"],"n06.noise.neutral":["n06.noise",null,"bruit"],"n06.noise.person":["n06.noise","man","bruit"],"n06.silence.neutral":["n06.silence",null,"silence"],"n06.silence.person":["n06.silence","kufi","silence"]}
function roulerBalle(f){
 const sol=l('M34 332H385',7)
 const balle=tr(pastille(0,0,90,red,7.4),276,241,1,64)
 const main=peau('M12 244L65 193Q75 183 80 169L98 133Q104 119 119 109L151 86Q166 77 174 88Q179 94 171 104L157 117L192 99C209 89 224 107 206 122L192 133L201 129C218 121 230 141 214 153L205 159C222 158 225 174 215 182L187 207Q182 210 176 218L197 208C218 196 231 222 213 233L153 262C138 275 121 272 106 281L71 318Q33 286 12 244Z',f,
 'M157 117L133 133M192 133L148 159M205 159L163 184M176 218Q147 220 131 237',
 'M44 291L89 251C110 235 124 252 150 246L217 217Q223 224 208 233L150 261Q132 269 106 278L70 314Z',7.1)
 const mouvement=p('M220 105C251 71 305 60 350 94L359 75L386 145L311 146L331 123C300 95 258 88 220 105Z',lime,6.8)
 return g('sol',sol)+balle+g('main-en-appui',main,'translate(8 -9) rotate(11 140 187)')+g('sens-de-rotation',tr(mouvement,4,-29))
}
function petiteVoiture(){
 const roue=x=>dot(x,297,34,'#354762',7)+dot(x,297,15,white,5.5)
 return g('voiture',p('M102 266L113 230Q114 220 129 217L163 214L192 177Q203 163 222 163H271Q292 163 306 179L336 215Q383 220 384 248V279Q383 301 359 301H123Q101 298 101 280Z',red,7.2)+p('M181 215L207 184Q210 181 219 181H241V215ZM257 181H275Q281 181 289 189L313 215H257Z','#ccedff',5.5)+l('M198 236H220',6)+l('M381 246H366',11,gold)+roue(166)+roue(326))
}
function roulerVoiture(f){
 const sol=l('M55 332H388',7)
 const main=peau('M13 90L93 61Q118 52 146 57L230 72Q260 77 272 93L297 122Q309 139 294 144Q286 147 278 138L273 133C289 152 274 168 257 154Q247 169 233 158Q227 174 208 160L183 143L171 146L191 153Q209 161 199 176Q193 185 178 182L123 169Q107 165 91 151Q82 143 70 148L33 161Q17 133 13 90Z',f,
 'M273 133L247 106Q240 99 220 97L196 95M257 154L228 125Q221 118 207 117L180 115M233 158L211 137Q208 134 193 134L161 135M171 146L139 142',
 'M26 142L71 127Q89 122 111 136C131 151 151 155 175 160L201 165Q203 184 179 179L125 166C93 158 97 135 67 146L35 157Z',7)
 return g('sol',sol)+petiteVoiture()+g('main-sur-le-toit',main)+g('direction',fleche(55,236,0,.82))
}

function partager(f){
 // Deux objets identiques, puis un dans chaque paume.
 const objets=pastille(148,59,43,red,6.3)+pastille(252,59,43,red,6.3)
 const part=(right=false)=>{
  const fond=peau('M53 315C52 273 56 242 98 245L139 243L164 221C178 212 193 225 182 237L174 245C186 240 195 253 182 263L153 288L93 303Z',f,'M174 245L150 265','',6.5)
  const paume=peau('M9 327L37 298C48 286 49 260 67 250Q77 243 89 245L121 249C141 253 142 276 123 277L109 277L138 278L171 265C189 256 197 273 183 283L153 307Q145 314 126 318L95 326Q86 329 79 339L53 374Q26 357 9 327Z',f,
   'M109 277L89 274M123 277Q107 280 103 293',
   'M32 352L69 315Q75 309 92 306L131 297Q143 295 150 291L185 272C192 278 157 295 149 305Q138 316 92 323L80 329L52 369Z',6.6)
  return g('repartition',tr(fleche(0,0,0,1),98,146,.8,122)+fond+tr(pastille(0,0,43,red,6.3),115,233,right?-1:1,0,1)+paume)
 }
 return g('a-partager',objets)+part()+tr(part(true),400,0,-1,0,1)
}

function gratte(f){
 const avantBras=peau('M-6 125C78 137 160 151 237 151C258 151 265 129 291 123Q307 119 337 118L368 119C390 120 394 141 380 151C411 150 414 181 399 189C414 199 410 222 394 227C406 244 389 265 371 262C372 279 349 287 328 281L284 273Q270 269 257 259Q249 251 232 251C177 253 78 270 -6 285Q-17 206 -6 125Z',f,
 'M380 151L349 151Q331 166 319 165L306 166Q303 181 282 194M399 189L354 189C325 188 327 153 346 151M394 227L351 227C325 227 325 189 354 189M371 262L345 261C321 260 322 227 351 227M345 261C328 260 324 274 339 282',
 'M-7 256L183 230C237 223 263 227 281 243C292 251 309 258 327 257Q319 270 332 278C305 278 276 269 259 258Q247 241 172 255L-3 281Z',7.2)
 const zone=dot(122,214,14,red,4.2,'#a71c25')+dot(166,215,11,red,4,'#a71c25')+dot(88,198,10,red,4,'#a71c25')
 const doigts=peau('M18 81Q42 43 90 23L119 69C129 82 146 79 161 89L207 115Q216 121 218 134L223 169Q226 189 211 191Q201 193 198 181L190 151L170 143L181 156Q185 160 185 168L186 199C187 222 164 225 160 204L154 177L143 169L152 185L143 210C135 228 115 220 118 202L122 188L111 181L100 203C92 219 68 208 76 191L83 171Q87 160 78 151L50 130Z',f,
 'M170 143L153 131M143 169L125 154M111 181L101 171',
 'M27 76L81 126Q114 142 120 155L112 161L93 156L96 175L80 201Q75 195 84 180C99 153 64 148 27 76Z',6.6)
 const sensation=l('M232 177Q244 200 230 214M256 165Q273 196 247 230',8,red)
 return tr(g('avant-bras',avantBras)+g('irritation',zone),-39,145,.92,-31)+g('main',tr(doigts,-5,19))+g('sensation',sensation)
}

// Repère commun pour le corps et le visage, avec deux types de manche.
function buste438(a,id,exp,x=200,y=151,z=1.13){
 const h=head(a,id,x,y,z,exp)
 const {clothes:c}=a.colors
 const b=contour((exp==='unsure'?'M94 383L56 343C72 279 107 252 160 251H240C305 254 345 296 345 383Z':exp==='chut8'?'M55 383C55 297 92 254 160 251H240Q322 255 342 336L312 383Z':'M101 383L79 305Q96 257 160 251H240Q304 257 321 305L299 383Z'),c,
  (exp==='unsure'||exp==='mal8'?'':'M108 338L104 383')+(exp==='chut8'||exp==='mal8'?'':'M292 338L296 383'),
  exp==='mal8'?'':ombre(a,(exp==='unsure'?'':'M59 379Q59 341 76 316Q74 361 105 365L104 380Z')+(exp==='chut8'?'':'M296 370Q319 359 325 318Q341 349 341 380H297Z'),c,.79),6.9)
 return h.back+g('buste',b)+col435(a,x,255,1.12)+h.main
}
function goutte(x,y,s=1){
 return tr(p('M0 -34C-8 -13 -25 0 -25 15A25 25 0 1 0 25 15C25 0 8 -13 0 -34Z','#39b7f7',6)+l('M-12 10Q-17 22 -5 26',6,white),x,y,s)
}
// Le bras droit se replie vers le visage. Le poignet prolonge directement la main.
function lever(a,main,traits,reflet){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const manche='M253 252C290 254 330 272 348 323Q329 336 297 316L251 281'
 const m=contour(manche,c,'',L?'':ombre(a,'M275 286L320 302L337 316L286 314Z',c,.81),6.6)
 const coude='L296 312Q320 306 348 323C365 368 340 393 310 389Q282 386 257 354L210 286Z'
 const bras=contour(main+coude,f,traits,ombre(a,'M348 336C343 382 317 389 280 350L219 273L214 286L261 352Q289 386 310 385Q354 389 348 336Z')+ombre(a,reflet),6.7)
 const nu=contour(main+'L270 283L225 304Z',f,traits,ombre(a,reflet),6.7)
 const long=contour('M345 316C367 362 345 395 311 390Q278 387 253 354L207 293Q224 267 257 261L301 313',c,'M220 311Q241 286 272 278',ombre(a,'M347 340Q326 409 269 341L214 290L211 293L257 352Q300 407 339 376Q350 364 347 340Z',c,.78),6.7)
 return L?g('epaule',m)+g('main',nu)+g('manche-longue',long):g('manche-courte',m)+g('bras-et-main',bras)
}

function coupe(){
 const reflets=l('M262 30L250 12M303 22V1M343 30L357 11',8,'#f9a21a')
 const anses=path('M260 61H230Q217 61 223 82Q235 127 274 122M347 61H383Q397 61 390 82Q378 127 334 122',none,21)+l('M260 61H230Q217 61 223 82Q235 127 274 122M347 61H383Q397 61 390 82Q378 127 334 122',9,gold)
 const pied=box(292,129,23,100,5,gold,6)+p('M262 226Q291 220 292 200H315Q320 223 346 226V237H262Z','#f8a217',6.4)+box(255,229,97,21,5,'#385278',6.3)
 const vase=contour('M249 48H359C360 111 345 146 304 146C263 146 247 111 249 48Z',gold,'',path('M349 53C349 91 335 136 281 137Q306 151 330 134Q356 114 355 53Z','#ee9621',0),6.7)+box(242,40,124,16,7,'#ffdb48',6.2)
 const etoile=p('M304 68L313 87L335 90L319 105L323 126L304 116L285 126L289 105L273 90L295 87Z',white,4.8)
 return g('coupe',reflets+anses+pied+vase+etoile)
}
function gagner(a,id){
 const h=head(a,id,122,161,.85,'happy5')
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const fond=h.back+contour('M18 384C19 296 48 246 102 242H153Q203 243 219 301L226 384Z',c,'M65 330L61 384',ombre(a,'M22 381Q23 343 37 317Q33 360 62 368L58 381ZM200 310Q200 357 166 379H222Z',c,.82),6.6)+col435(a,122,242,.96)
 const main=contour('M277 239L280 208L282 170C282 150 309 148 327 151C344 154 348 177 343 197Q342 209 333 220L328 239Z',f,'',ombre(a,'M282 222L340 198L330 222L321 236H283Z'),6)
 const poing=contour('M317 149Q327 144 337 154Q345 164 343 181L339 201Q337 210 328 211L301 210C292 208 291 199 298 196Q285 191 292 181Q282 171 293 165Q285 151 299 150Z',f,'M293 165H319M292 181H315M298 196H314',ombre(a,'M299 206Q334 201 329 153Q346 172 335 203L327 208Z'),5.6)
 const tenon=contour('M285 202C272 199 271 174 282 164Q299 153 310 161C316 166 311 174 301 175L295 180Q299 185 298 190',f,'',ombre(a,'M279 188Q284 194 295 192L287 201Z'),5.7)
 const manche=contour('M156 242Q195 237 246 281Q215 300 205 337L177 316',c,'',ombre(a,'M172 294Q187 309 207 302L219 292L205 332Z',c,.77),6.7)
 const bras=contour('M227 271L260 294L279 212L335 219L312 331C307 362 281 383 245 365L201 335Q205 299 227 271Z',f,'M260 294L256 310',ombre(a,'M327 231L309 330C300 376 264 374 244 361L206 333L212 310Q287 405 307 249Z'),6.7)
 const long=contour('M155 242C189 241 208 254 256 290L273 225Q303 236 338 232L313 334C298 386 250 383 220 358L174 318',c,'M256 290L252 309M270 245Q292 254 332 254',ombre(a,'M169 302Q233 353 266 353Q302 354 334 238L309 333Q285 398 217 351L175 317Z',c,.78),6.75)
 return fond+g('poignet',main)+(L?g('manche-relevee',long):g('avant-bras',bras)+g('manche-courte',manche))+h.main+coupe()+g('prise',poing+tenon)
}

function nausee(a,id){
 const b=buste438(a,id,'unsure')
 const main='M210 286L195 275Q178 269 169 263L145 247Q133 237 145 231L140 228C130 218 140 206 152 211Q146 201 158 197Q165 195 173 200C169 192 179 185 191 191L222 204L232 195C244 185 256 196 249 210L246 222Q260 234 254 253L256 266'
 const traits='M173 200L205 215M152 211L194 233M145 231L181 248M222 204L230 213'
 const om='M143 236Q169 253 205 260L227 280L215 286L198 273C168 261 158 250 143 236Z'
 const onde=path('M197 345Q210 322 225 345T253 345T281 345',none,13,ink)+path('M197 345Q210 322 225 345T253 345T281 345',none,7,'#a1dc47')
 return b+tr(lever(a,main,traits,om),400,0,-1,0,1)+g('sueur',goutte(346,129,.9))+g('haut-le-coeur',onde)
}

function couvrir(a){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const main='M52 244L63 211Q56 193 62 172L69 147Q73 136 82 140L89 126Q94 117 103 122L112 112C120 104 131 111 127 121L118 142Q130 140 128 153L123 176C126 197 118 214 111 224L104 249'
 const plis='M82 140L76 166M103 122L90 149L87 165M118 142L107 164L105 174'
 const om='M66 192Q82 215 118 195L106 224L90 222L74 211Z'
 const pic=g('ondes',l('M14 126L41 145M6 174H36M14 222L43 201',10,red))
 const base=contour('M159 251Q112 253 88 277L108 336L128 308',c,'','',6.65)
 const manche=contour('M152 252Q120 254 99 273L111 238Q78 224 52 222L27 324C15 383 86 399 107 355L126 308',c,'M99 273L95 292M48 243Q75 244 105 258',ombre(a,'M98 277L89 324C85 363 50 368 30 335C30 383 85 390 104 354L123 306Z',c,.77),6.8)
 const bras=contour(main+(L?'L92 272L51 253Z':'L96 282Q109 308 116 322L109 351C94 402 17 386 29 319Z'),f,plis+(L?'':'M96 282L91 301'),ombre(a,om)+(L?'':ombre(a,'M90 209L69 327Q63 362 32 339C39 376 94 394 106 344L112 323L93 283L109 210Z')),6.8)
 return pic+(L?g('paume',bras)+g('manche-longue',manche):g('manche-courte',base)+g('avant-bras',bras))
}
function bruit(a,id){
 const b=buste438(a,id,'mal8',200,148,1.08)
 const side=couvrir(a)
 return b+g('droite',side)+g('gauche',tr(side,400,0,-1,0,1))
}

function silence(a,id){
 const b=buste438(a,id,'chut8')
 const main='M210 286L197 272Q181 255 182 235L186 225Q188 221 191 220L191 202C191 188 210 188 210 202L210 222Q218 213 230 223Q243 217 249 230C264 228 266 243 259 258L256 266'
 const traits='M210 222L210 244M230 223L230 242M249 230L247 245M191 220L191 231Q203 244 193 252'
 const om='M185 236Q197 259 211 264Q219 273 228 283L214 287Q184 257 185 236Z'
 return b+lever(a,main,traits,om)
}

export function dessiner438(variant,profil,libelle='',instance='dalt'){
 if(!Object.hasOwn(variantes,variant))return null
 const [scene,preset,titre]=variantes[variant]
 if(!/^[A-Za-z][A-Za-z0-9_-]{0,79}$/.test(instance))throw Error('Identifiant de dessin incorrect')
 const a=preset?avatar(profil??initialAvatar(preset)):avatar({colors:{skin:white,clothes:aqua}})
 if(!preset)a.isNeutral=true
 const id=instance+'-tissu438',f=a.colors.skin
 let action='',buste=false
 switch(scene){
  case 'roll':action=roulerBalle(f);break
  case 'roll.car':action=roulerVoiture(f);break
  case 'win':buste=true;action=gagner(a,id);break
  case 'share':action=partager(f);break
  case 'n06.nausea':buste=true;action=nausee(a,id);break
  case 'n06.itch':action=gratte(f);break
  case 'n06.noise':buste=true;action=bruit(a,id);break
  case 'n06.silence':buste=true;action=silence(a,id);break
 }
 if(!action)throw Error('Scène inconnue')
 return '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-12 -12 424 424" stroke-linejoin="round" stroke-linecap="round" role="img" data-pose="'+scene+'" data-revision="43.8"><title>'+xml(libelle||titre)+'</title>'+(buste&&a.headwear==='shemagh'?clothPattern(a,id):'')+g('action',action)+'</svg>'
}
