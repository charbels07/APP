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




export const variantes={"n06.hunger.neutral":["n06.hunger",null,"faim"],"n06.hunger.person":["n06.hunger","woman","faim"],"n06.thirst.neutral":["n06.thirst",null,"soif"],"n06.thirst.person":["n06.thirst","teen","soif"],"n06.can.neutral":["n06.can",null,"pouvoir"],"n06.can.person":["n06.can","man","pouvoir"],"n06.need.neutral":["n06.need",null,"besoin"],"n06.need.person":["n06.need","kufi","besoin"],"n06.touch.neutral":["n06.touch",null,"toucher"],"n06.touch.person":["n06.touch","woman","toucher"],"n06.touch.hand.neutral":["n06.touch.hand",null,"toucher"],"n06.touch.hand.person":["n06.touch.hand","woman","toucher"],"n06.show.neutral":["n06.show",null,"montrer"],"n06.show.person":["n06.show","teen","montrer"],"n06.rest.neutral":["n06.rest",null,"reposer"],"n06.rest.person":["n06.rest","senior","reposer"]}
// Index validé pour le choix en gros plan, centré sur le bout du doigt.
function index439(a){
 const f=a.colors.skin
 const nu=contour('M170 387L163 346C158 335 139 325 124 302L86 247C76 231 91 217 108 228L135 253L90 151C79 126 109 116 120 136L158 208C160 191 185 190 193 205Q212 190 229 215C246 205 260 217 269 236L280 267C289 295 272 321 277 341L292 387Z',f,'M158 208L170 234M193 205L206 228M229 215L240 234M135 253Q149 265 152 284',
 ombre(a,'M91 245L135 293Q158 317 185 328Q203 343 209 383L174 383L167 345Q158 331 126 300Z')+ombre(a,'M264 238Q273 263 260 290Q246 327 270 383H286Q270 334 274 315Q288 262 264 238Z'),7.7)
 return g("index",nu,"translate(-104 -128)")
}
// Le même index met en évidence le contact ou l'intervalle avec la cible.
function paume439(a){
 const f=a.colors.skin
 const d='M246 355L250 294C252 261 223 249 215 201L194 125C190 105 211 99 218 116L238 166L220 80C216 59 242 54 248 76L269 151L266 51C265 26 293 26 295 50L302 151L316 77C320 55 347 59 344 81L333 191L360 155C374 138 396 154 383 176L352 237C342 260 325 273 330 298L338 355Z'
 const plis='M333 191Q310 214 313 242'
 return g('paume',peau(d,f,plis,'M202 136L239 208Q249 231 262 244C282 264 279 291 274 351H250L253 292C256 258 227 250 218 198Z',7))
}
function indiquer(a,scene){
 const doigt=index439(a)
 if(scene==='n06.touch'){
  const cible=pastille(285,110,92)
  return g('cible',cible)+tr(doigt,229,154,.91,71)+g('contact',l('M157 144L126 139M161 118L137 99M174 95L160 68',9,vert))
 }
 if(scene==='n06.touch.hand'){
  return paume439(a)+tr(doigt,275,224,.82,85)+g('contact',l('M252 198L240 186M274 189L275 169M297 195L306 181',7,parseInt(a.colors.skin.substring(1,3),16)<160?'#ffe173':'#007c63'))
 }
 return g('cible',pastille(314,131,67))+g('attention',fleche(187,61,28,.88))+tr(doigt,196,195,.786,77)
}

// Base commune aux deux sensations. Le bras à gauche du dessin se poursuit sans rupture au coude.
function sensation439(a,id,expression,manche){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a),h=head(a,id,142,118,.955,expression)
 const tronc=contour('M52 384L63 264Q67 215 117 211H169Q220 215 232 274L244 384Z',c,'',ombre(a,'M68 273L90 381H57ZM211 282Q214 347 177 381H240Z',c,.84),6.4)
 const droit=L?contour('M167 211C247 211 267 283 268 384H215L204 275',c,'M214 359Q238 350 267 355',ombre(a,'M206 280Q219 326 238 381H216Z',c,.79),6.3):p('M207 263L248 263Q264 303 266 384H213L207 307Z',f,6.35)+ombre(a,'M213 314Q234 301 256 311L251 272H211Z')+contour('M167 211C231 214 254 253 261 297Q232 286 208 301L202 274',c,'M208 301L213 383',ombre(a,'M205 278L210 297L233 291Q212 291 205 278Z',c,.8),6.4)
 return h.back+g('tronc',tronc)+g('bras-au-repos',droit)+manche+col435(a,142,211,.98)+h.main
}
function epaule439(a){
 const c=a.colors.clothes
 return g('manche',contour('M116 211C66 214 33 235 20 288Q52 283 77 304L86 273',c,'',ombre(a,'M30 284Q76 289 84 263L75 299Z',c,.81),6.35))
}

function faim(a,id){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const pain=g('pain',contour('M263 140C262 102 288 79 325 79C365 79 390 108 390 145Q390 157 378 157H275Q263 157 263 140Z','#ffcd71','',p('M267 133Q272 144 285 144H365Q380 144 386 132L385 150Q386 153 372 153H273Z','#eda040',0),7.25)+l('M297 89Q311 97 314 115M333 85Q348 96 349 114',8,'#c66d20'))
 const doigts='M118 310Q134 305 144 292L159 278C168 271 179 278 174 288L165 299L196 293C208 291 212 301 206 307C221 303 225 317 214 322C225 323 224 335 213 338L208 339C216 343 212 353 203 354L163 361Q147 364 128 356'
 const plis='M165 299L156 304M206 307L174 313M214 322L177 328M208 339L176 344'
 const reflet=ombre(a,'M122 338Q139 357 166 352L207 345Q209 350 199 351L164 358Q147 361 127 353Z')
 const peau=L?contour(doigts+'L118 310Z',f,plis,reflet,6.1):contour(doigts+'C91 366 33 393 34 335Q34 319 40 288Q75 282 97 304L91 316Z',f,plis+'M91 316L82 318',reflet+ombre(a,'M38 323Q39 359 87 347L124 338L128 354C94 364 35 389 38 323Z'),6.22)
 const manche=L?contour('M116 211C55 216 14 249 12 331C11 381 51 381 108 356L98 310L73 316L84 273',c,'M73 316L61 319M85 314L96 359',ombre(a,'M16 320Q18 364 101 338L105 355Q64 376 35 365Q12 357 16 320Z',c,.8),6.4):epaule439(a)
 const signe=l('M277 283Q302 306 281 332M295 267Q336 306 300 348',7.6)
 return sensation439(a,id,'hungry',manche)+g('geste',tr(peau,-20,0))+g('gargouillement',signe)+pain
}

function soif(a,id){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const eau=g('eau',contour('M321 44C311 78 269 107 269 142A52 52 0 0 0 373 142C373 108 336 77 321 44Z','#35bafc','',p('M352 111Q376 170 305 187Q337 198 361 167Q378 141 352 111Z',blue,0),7.3)+l('M288 139Q286 153 300 163',10,white))
 const doigts='M76 289Q81 269 94 256L136 218C148 207 161 220 151 232L126 256L143 247C157 240 165 251 159 260C170 260 173 273 164 279Q171 289 160 296L145 306Q130 315 114 314'
 const plis='M126 256L116 265M159 260L140 273M164 279L148 290'
 const reflet=ombre(a,'M101 301Q132 306 163 284Q162 292 147 300Q133 311 113 311Z')
 const bras=L?contour(doigts+'L113 310L76 289Z',f,plis,reflet,6.15):contour(doigts+'L74 358Q58 376 34 367Q6 357 15 314L20 288Q47 283 68 299L76 289Z',f,plis+'M68 299L60 308',reflet+ombre(a,'M18 316Q21 384 104 298L114 311L70 358Q43 381 24 356Q13 343 18 316Z'),6.3)
 const manche=L?contour('M116 211C59 212 17 252 11 327Q9 349 26 364C46 382 67 376 83 357L114 314L76 289L85 265',c,'M48 319L76 289M67 299L106 324',ombre(a,'M16 319Q26 397 99 303L115 315L78 358Q52 383 25 359Q12 343 16 319Z',c,.8),6.45):g('manche',contour('M116 211C66 214 33 235 20 288Q47 283 68 299L79 272',c,'',ombre(a,'M29 284Q66 286 79 263L67 296Z',c,.81),6.35))
 return sensation439(a,id,'thirsty',manche)+g('gorge',bras)+eau
}

function pouvoir(a,id){
 const h=head(a,id,129,147,.923,'happy5')
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const base=h.back+contour('M12 383C13 292 42 239 106 235H159Q212 239 222 300L229 383Z',c,'M66 321L60 383',ombre(a,'M16 380Q18 325 29 310Q26 354 61 364L57 380ZM203 314Q196 356 171 380H225Z',c,.82),6.6)
 const main='M288 221C285 210 274 203 274 188L274 151C274 138 285 133 295 139C299 125 314 125 318 137C327 126 341 132 341 145C349 137 362 144 360 157L358 180Q356 200 340 225'
 const doigts='M295 139L295 158M318 137L318 157Q319 180 296 171M341 145L339 167C337 181 320 179 318 162M339 167C340 180 352 182 358 172'
 const pouce=contour('M274 188Q273 171 275 161C278 148 293 153 307 159C324 167 309 182 295 176L292 176Q306 181 310 196',f,'','',5.35)
 const manche=contour('M155 235C193 234 217 250 247 270Q224 294 212 326L181 307',c,'',ombre(a,'M183 285Q204 303 229 287L211 322Z',c,.79),6.45)
 const bras=contour(main+'L315 333Q297 400 235 355L211 326Q221 295 247 270L268 288Z',f,doigts+'M268 288L265 302',ombre(a,'M353 182L312 334Q299 385 245 358L216 326L226 306Q290 387 318 220Q341 210 353 182Z'),6.3)
 const long=contour('M155 235C202 235 222 259 266 285L286 218Q319 212 347 225L319 332Q302 397 238 359L182 309',c,'M266 285L261 302M282 234Q314 229 342 241',ombre(a,'M187 294Q233 334 264 337Q299 343 323 224L343 227L315 334C289 406 220 326 183 307Z',c,.79),6.45)
 const poing=contour(main+'L333 248L280 248Z',f,doigts,ombre(a,'M352 185Q338 210 312 221L301 240L333 244L337 222Z'),6.25)
 const coche=g('capacite',l('M256 53L293 90L365 12',19,vert))
 return base+g('geste',L?poing+long:bras+manche)+g('pouce',pouce)+col435(a,129,235,.95)+h.main+coche
}

function buste439(a){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const bas=p('M45 379L50 274Q51 225 91 217H144Q177 220 179 287L187 379Z',c,5.9)+ombre(a,'M62 298Q69 343 89 376H52ZM154 267Q175 326 158 376H184L174 279Z',c,.84)
 const gauche=L?contour('M94 217C21 218 6 288 6 379H61L67 287',c,'M7 357Q31 351 61 357',ombre(a,'M62 295Q55 342 31 376H58Z',c,.82)):
 p('M18 285Q9 324 9 379H57L65 291Z',f)+ombre(a,'M16 314Q29 309 59 320L62 288H21Z')+contour('M94 217C41 218 16 253 5 305Q34 293 63 308L68 281',c,'M63 308L59 379',ombre(a,'M43 298Q57 293 66 281L61 305Z',c,.81))
 return g('buste',bas+g('bras-au-repos',gauche))
}
function besoin(a,id){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const pony=a.headwear==='none'&&a.hairStyle==='pony'
 const h=head(a,id,pony?123:119,pony?139:129,pony?.824:.932,'unsure',false,'',0)
 const main='M260 262C280 252 276 221 291 217C307 213 304 237 307 243L333 245L355 229Q371 216 376 231C390 228 398 240 388 250Q395 261 379 270Q380 279 366 285C328 305 303 292 282 302'
 const lignes='M307 243Q295 245 290 255M376 231L353 248L338 251M388 250L364 263L351 265M379 270L362 278'
 const r=ombre(a,'M273 278Q336 299 373 271Q368 288 315 293Q297 293 281 300Z')
 const peau=L?contour(main+'L258 324L238 287Z',f,lignes,r):
 contour(main+'C245 331 207 376 181 351Q166 336 151 300Q166 278 195 272L205 301Z',f,lignes+'M205 301L196 308',r+ombre(a,'M160 312Q186 355 211 334Q249 310 274 278L283 300Q228 349 204 353Q177 360 160 312Z'))
 const bras=L?contour('M142 217C174 223 191 252 205 297L260 256Q281 267 291 304C224 358 191 387 162 329Q149 298 141 271',c,'M205 297L196 304M246 267Q263 274 278 314',
 ombre(a,'M152 297Q178 353 204 342Q231 331 283 283L288 303Q216 364 194 358Q171 360 152 297Z',c,.81)):
 contour('M142 217C177 222 191 247 195 272Q166 278 151 300L140 270',c,'',ombre(a,'M143 274Q162 282 178 276Q159 282 152 297Z',c,.81))
 return h.back+buste439(a)+g('main-ouverte',peau)+g('bras',bras)+col435(a,118,217,.94)+h.main+g('besoin',box(279,51,111,123,19,white,7)+fleche(267,113,180,.82))
}

// La joue s'appuie sur le coussin. La main, relâchée, en suit le volume.
function repos(a,id){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a),h=head(a,id,163,151,1.04,'rest5',false,'',18)
 const buste=contour('M35 378Q33 248 107 238L161 236Q225 246 228 321L227 378Z',c,'',ombre(a,'M51 314Q126 369 180 328L174 375H40Z',c,.81),6.55)
 const oreiller=g('coussin',contour('M234 99Q308 85 353 119C374 107 393 117 386 143L377 170Q394 272 353 329C363 364 346 378 317 359Q267 368 207 342C175 357 159 343 175 314Q155 234 205 144C192 110 202 92 234 99Z',ice,'M377 170L371 150M353 329L357 312M317 359L299 350',
 p('M381 122C372 179 395 280 328 335Q281 351 200 315L181 331Q186 346 206 338Q266 363 318 355Q358 379 350 329Q389 264 374 169Q386 140 381 122Z','#75c6f6',0),6.7)+l('M285 113Q316 111 337 125',9,white))
 const doigts='M192 304Q209 296 217 273L224 254C230 241 244 244 242 258L239 273L281 250C293 244 301 255 294 263C311 255 315 272 305 278L301 281C315 280 315 295 301 299L295 302C304 304 303 315 292 319L261 334Q247 341 222 341'
 const plis='M239 273L231 280M294 263L263 280M301 281L268 298M295 302L269 314'
 const ref=ombre(a,'M210 321Q246 343 298 307Q299 315 285 319L256 333L223 338Z')
 const bras=L?contour(doigts+'L192 304Z',f,plis,ref,6.15):contour(doigts+'C160 366 86 411 38 363Q18 341 24 298Q58 294 85 314L86 322C112 331 152 323 192 304Z',f,plis+'M86 322L74 317',ref+ombre(a,'M25 320Q37 388 131 351L210 321L221 339Q121 392 68 376Q24 368 25 320Z'),6.33)
 const manche=L?contour('M104 238Q38 242 22 313Q11 376 86 383Q137 387 222 341L192 304Q132 330 83 320L91 291',c,'M83 320L68 317M178 311L207 347',ombre(a,'M25 320Q31 390 202 323L218 340C136 386 26 405 25 320Z',c,.81),6.45):
 contour('M103 238Q40 242 24 298Q58 294 85 314L93 285',c,'',ombre(a,'M82 310L49 297Q80 299 92 277Z',c,.78),6.45)
 return h.back+g('buste',buste)+oreiller+g('bras',manche)+col435(a,128,237,1)+h.main+g('main',bras)
}

export function dessiner439(variant,profil,libelle='',instance='dalt'){
 if(!Object.hasOwn(variantes,variant))return null
 const [scene,preset,titre]=variantes[variant]
 if(!/^[A-Za-z][A-Za-z0-9_-]{0,79}$/.test(instance))throw Error('Identifiant de dessin incorrect')
 const a=preset?avatar(profil??initialAvatar(preset)):avatar({colors:{skin:white,clothes:aqua}})
 if(!preset)a.isNeutral=true
 const id=instance+'-tissu439'
 let action='',buste=true
 switch(scene){
  case 'n06.hunger':action=faim(a,id);break
  case 'n06.thirst':action=soif(a,id);break
  case 'n06.can':action=pouvoir(a,id);break
  case 'n06.need':action=besoin(a,id);break
  case 'n06.touch':
  case 'n06.touch.hand':
  case 'n06.show':buste=false;action=indiquer(a,scene);break
  case 'n06.rest':action=repos(a,id);break
 }
 if(!action)throw Error('Scène inconnue')
 return '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-12 -12 424 424" stroke-linejoin="round" stroke-linecap="round" role="img" data-pose="'+scene+'" data-revision="43.9"><title>'+xml(libelle||titre)+'</title>'+(buste&&a.headwear==='shemagh'?clothPattern(a,id):'')+g('action',action)+'</svg>'
}
