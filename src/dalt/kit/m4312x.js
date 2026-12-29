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
 if(h==='none'&&k==='pony')back=tr(back,0,0,.82,0,1);return {back:g('hair-back',back),front:g(h==='none'?'hair':'headwear',front),drape:g('scarf',drape)}
}
function face(a,exp,turn,gaze){
 const {skin,hair,eyes}=a.colors,adult=['adult','senior'].includes(a.age),male=a.gender==='man',fem=a.gender==='woman',old=a.age==='senior';
 const closed=['mal8','tire6','baille6','rest5','weary5','laugh','cough','yawn','wash','stretch','sleep','tasty','thanks'].includes(exp);
 const x=0,gx=turn?3.7:gaze==='right'?3.7:gaze==='left'?-4.3:0,gy=gaze==='left'?1:gaze==='down'?(turn?4.8:6.6):gaze==='up'?-2.2:1;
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
  f+=exp==='las6'?line('M'+(i-15)+' -1l30 4',6)+dot(i,5,7.7):['mal8','tire6','baille6','weary5','rest5','tasty','thanks'].includes(exp)?line('M'+(i-13)+' 0q13 14 26 0',6):exp==='terrified'?oval(i,0,16,19,white,4.3)+dot(i,0,7.5):dot(i+(gaze==='left'?-9:gaze==='right'?9:0),0,10);
 }
 return {base:f,features:g('expression',tr(mouth03(exp)||line('M-18 39Q0 57 18 39',6),x,0))}
}
function mouth03(exp){
 const map={repasS:oval(0,49,22,20,'#8d2a43',5.4)+p('M-14 59Q0 46 14 59Q0 73 -14 59Z',coral,0),chut8:line('M-17 46Q0 44 17 46',6),mal8:line('M-22 52Q0 31 22 52',6),parle6b:path('M-23 40Q-1 47 23 38C21 70 -22 72 -23 40Z','#942e41',5.7)+path('M-13 55Q0 48 13 55Q0 65 -13 55Z','#ff8176',0),las6:line('M-18 48Q-6 39 16 46',6),tire6:oval(0,45,12,16,'#922d44',5.7),baille6:oval(0,48,20,25,'#89253e',5.7)+oval(0,60,13,7,coral,0),question6:oval(0,46,11,13,'#912542',5.5),terrified:path('M-21 60C-19 26 19 26 21 60Q22 78 0 74Q-22 78 -21 60Z','#84263f',6)+path('M-14 65Q-2 50 14 65Q10 73 0 70Q-10 73 -14 65Z','#ff8176',0),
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







function indexQ(a,x,y,k=1,r=0){
 const s='M170 387L163 346C158 335 139 325 124 302L86 247C76 231 91 217 108 228L135 253L90 151C79 126 109 116 120 136L158 208C160 191 185 190 193 205Q212 190 229 215C246 205 260 217 269 236L280 267C289 295 272 321 277 341L292 387Z'
 const fill=path(s,a.colors.skin,0)+ombre(a,'M91 245L135 293Q158 317 185 328Q203 343 209 383L174 383L167 345Q158 331 126 300Z')+ombre(a,'M264 238Q273 263 260 290Q246 327 270 383H286Q270 334 274 315Q288 262 264 238Z')
 return tr(g('index',fill+l(s,7.7)+l('M158 208L170 234M193 205L206 228M229 215L240 234M135 253Q149 265 152 284',3.55),'translate(-104 -128)'),x,y,k,r)
}

// Tous les gestes de cette planche correspondent à une ancienne scène avec personnage.
const ardoiseV='#384e6d', cendreV='#adc6dd', signalV='#ff433e', vitreV='#cdefff'

function pinceW(a){
 const f=a.colors.skin
 const main='M389 100L326 118C301 111 277 109 252 119L164 154Q149 161 153 175Q158 191 176 186L218 175L197 200Q181 212 189 226Q194 233 203 233Q199 248 215 254Q222 257 228 255Q233 269 248 267L282 258Q302 251 321 226L395 199'
 const ombre='M390 181L310 212Q292 243 244 250L231 251Q236 267 250 263L283 254Q305 245 320 222L392 196Z'
 const dos=g('prise',p(main+'Q401 147 389 100Z',f,0)+(f===white?'':p(ombre,shade(f,.85),0))+l(main,7.3)+l('M203 233L231 216M228 255L253 240M196 201L223 190',5))
 const pouce=g('pouce',p('M280 157C253 169 232 174 210 173L151 171C128 169 124 196 144 204L206 219Q235 223 257 208',f,7.1)+l('M177 181Q174 190 173 199',4.5,shade(f,.64)))
 return {dos,pouce}
}
function rateX(x,y,k=1){
 return g('echec',l('M-31 -31L31 31M-31 31L31 -31',15,'#e9433b'),pos(x,y,k))
}
function cibleX(a,id){
 const profilLarge=['hijab','ghutra','shemagh'].includes(a.headwear)||['bob','pony'].includes(a.hairStyle)
 const visage=head(a,id,94,210,profilLarge?.725:.795,'unsure',false,'right')
 const cou=col435(a,94,284,.79)
 const haut=g('vetement',p('M11 359C14 307 33 286 87 281H101C149 285 174 309 177 359Z',a.colors.clothes,7.6)+l('M43 358L47 330M142 330L146 358',5.3))
 const personne=visage.back+haut+cou+visage.main
 const cible=g('cible',dot(291,234,99,red,8)+dot(291,234,66,white,6.5)+dot(291,234,32,red,6.5))
 const tir=g('fleche',p('M0 0L-47 -18L-40 -7H-112L-135 -26H-171L-149 0L-171 26H-135L-112 7H-40L-47 18Z',blue,6.9)+l('M-112 0H-145',4.5),pos(383,59,1.11,-7))
 return personne+cible+tir+rateX(99,59,1.04)
}
function puzzleX(a){
 const gauche=g('piece-bleue',p('M126 90H32Q13 90 13 109V273Q13 292 32 292H126V214C126 204 134 206 142 210C179 228 185 141 142 154C132 157 126 161 126 150Z',blue,8))
 const droite=g('piece-jaune',p('M237 90H331Q350 90 350 109V273Q350 292 331 292H237V214C237 204 229 206 221 210C184 228 178 141 221 154C231 157 237 161 237 150Z',gold,8))
 return gauche+droite+rateX(181,39,.82)+indexQ(a,283,217,.635,2)
}
// Prise validée pour « offrir », déclinée pour des gestes d’échange.
function paumeX(a){
 const d='M17 276L84 252Q105 242 115 224L133 194C146 172 171 182 165 205L157 230Q157 239 178 238L232 233Q248 231 261 223L304 197C322 187 338 202 325 218L338 210C356 199 374 218 357 236C371 244 364 258 344 270C354 280 344 291 324 300L267 327Q235 345 191 339L155 336Q139 335 122 344L65 378'
 return g('main-ouverte',path(d+'Q30 345 17 276Z',a.colors.skin,0)+ombre(a,'M45 350L114 315Q139 303 174 311C212 320 243 315 261 307L324 277L358 246Q361 253 340 268C335 273 344 280 321 297L266 324Q239 342 195 336L154 333Q132 333 119 343L65 373Z')+l(d,8)+l('M325 218L280 245Q262 254 244 255M357 236L289 277M344 270L296 296M157 230Q143 240 140 254M210 264Q231 254 245 255',4.8))
}
const miroirX=d=>g('symetrie',d,'translate(400 0) scale(-1 1)')
function noeudX(c){
 const boucle=p('M-4 1C-32 -59 -73 -49 -66 -21C-61 0 -31 1 -4 1Z',c,7)+l('M-42 -22Q-23 -16 -15 -1',4.7)
 return g('noeud',boucle+tr(boucle,0,0,-1,0,1)+box(-14,-16,28,24,9,c,6.4))
}
function balleX(){
 return g('balle-rouge',dot(218,163,94,red,8.6)+tr(l('M-60 -15Q-53 -48 -20 -59',13,white),218,163,-.94,0,.94))
}
function painX(){
 const croute=p('M-110 -23C-128 -49 -92 -95 -38 -112C12 -128 87 -128 109 -96C129 -64 81 -29 27 -14C-34 4 -94 2 -110 -23Z','#ffcc79',8)
 const marques=l('M-74 -91Q-48 -85 -36 -62M-17 -112Q11 -105 22 -80M37 -114Q60 -109 73 -90',10,'#a45520')
 return g('pain',croute+p('M-107 -25Q-24 -6 107 -80Q92 -41 24 -19C-5 -7 -94 10 -107 -25Z','#e9a152',0)+marques)
}
function billetX(x,y,k=1,ang=0){
 return g('billet',box(-126,-67,252,134,12,'#91d75b',9)+
  oval(0,0,39,45,'#e9ffc9',7.5)+dot(-87,5,8.5,ink)+dot(87,5,8.5,ink),pos(x,y,k,ang))
}
function carteX(x,y,k=1,ang=0){
 return g('carte',box(-126,-78,252,156,16,blue,9)+box(-104,-54,53,42,7,gold,5)+
  l('M-102 -33H-51M-78 -51V-16',4)+l('M-20 39H94',9,white)+l('M-19 14H46',8,white),pos(x,y,k,ang))
}
function monnaieX(x,y,k=1){
 return g('piece',dot(0,0,47,gold,7)+dot(0,0,34,'#ffda55',4,'#bf7900')+
  p('M0 -23L7 -8L24 -6L12 6L14 23L0 15L-14 23L-12 6L-24 -6L-7 -8Z','#dc8500',2.6,'#b97300'),pos(x,y,k))
}
function saisirX(a,objet,x,y,k,angle=0){
 const doigts=pinceW(a)
 return tr(miroirX(doigts.dos)+objet+miroirX(doigts.pouce),x,y,k,angle)
}
function acheterX(a,pain){
 const produit=pain?tr(painX(),205,254,1.03,0):balleX()
 const offre=miroirX(tr(produit+tr(paumeX(a),22,-5,.98,5),-2,-8,.585))
 const argent=saisirX(a,billetX(326,171,1.04),4,211,.603)
 return offre+argent+g('echange',fleche(101,98,180,1.18,red)+fleche(341,311,0,1,red))
}
function payerX(a){
 const main=miroirX(tr(paumeX(a),0,81,.8))
 const argent=saisirX(a,billetX(326,171,1.03),24,-22,.72,10)
 return main+argent+g('vers-la-main',fleche(363,71,72,1.12,red))
}
function lecteurX(a){
 const boitier=g('lecteur',box(221,35,165,321,25,gris,8.1)+box(233,48,141,130,12,'#beedff',6.5)+box(247,321,114,11,5,ink,0))
 let touches=''
 for(let j=0;j<3;j++)for(let i=0;i<3;i++)touches+=box(239+46*i,201+38*j,37,29,6,j===2?[red,gold,'#6dda70'][i]:white,4.9)
 const sign=g('sans-contact',l('M286 96Q305 114 286 132M301 83Q331 114 301 145M316 69Q357 114 316 159',7.5,gris))
 const carte=saisirX(a,carteX(330,160,1.07),-5,109,.57,-6)
 return boitier+touches+sign+carte
}

// Le billet passe derrière le rabat. La main sort le billet au lieu de le tenir à côté.
function depenserX(a,achats){
 if(achats){
  const sac=g('sac',p('M245 174H369L389 342H226Z','#ff9941',7.8)+l('M270 195V162C270 106 344 106 344 162V195',8)+dot(270,196,6)+dot(344,196,6))
  const main=tr(paumeX(a),0,152,.558)
  const pieces=monnaieX(115,259,.73)+monnaieX(136,164,.71)+monnaieX(203,90,.71)
  return sac+pieces+main+g('achat',fleche(310,65,20,1.13,red))
 }
 const dos=g('dos-portefeuille',p('M40 250V202Q40 181 65 176L251 147Q282 143 282 170V270Z','#c5854b',8)+p('M45 211L262 179V245H45Z','#79452a',6.4))
 const rabat=g('portefeuille',box(40,213,257,152,20,'#aa6135',8.5)+box(222,259,96,58,13,'#ffbd74',7.8)+dot(248,288,9)+
  l('M62 239V319Q62 341 81 341H199',4.5,'#ffd8a2'))
 const doigts=pinceW(a)
 const haut=tr(doigts.dos,64,-56,.82)+billetX(151,158,.97,91)+tr(doigts.pouce,64,-56,.82)
 return dos+haut+rabat+g('sortie',fleche(42,91,-90,1.18,red))
}
function couvercleX(a){
 const corps=g('boite',box(93,238,214,137,10,'#9b6bdd',8.4)+box(180,238,40,137,2,gold,6.7))
 const couvercle=g('couvercle',tr(noeudX(gold),200,104,1.19)+box(77,101,246,58,9,'#9254dc',8)+box(180,101,40,58,2,gold,6.5))
 const doigts=pinceW(a)
 const deux=d=>{const main=tr(d,188,39,.514);return main+miroirX(main)}
 return corps+deux(doigts.dos)+couvercle+deux(doigts.pouce)+g('sens',fleche(200,199,90,.58,red))
}
function papierX(a){
 const boite=g('boite',box(68,85,264,206,9,'#f2b761',8.5)+box(164,85,72,57,1,'#ffe7b3',5.5)+l('M183 266H215',5.6,'#865021'))
 const pli=g('rabattre',p('M34 96L69 85L172 119V314L68 293L34 307Z','#9865d9',7.8)+p('M34 96L69 85V293L34 307Z','#6740af',6.4)+
  p('M69 85L172 119L69 146Z','#d7bdff',5.5)+p('M69 293L172 314L69 251Z','#d7bdff',5.5)+
  dot(95,174,9,white)+dot(137,149,9,white)+dot(87,225,9,white)+dot(152,225,9,white)+dot(128,257,9,white))
 const droite=indexQ(a,268,176,.66,-2)
 return boite+pli+miroirX(pli)+droite+miroirX(droite)+g('sens',fleche(110,38,0,1.15,red)+fleche(290,38,180,1.15,red))
}
export const items=[
 {code:'1A',slug:'rater-cible',mot:'rater',concept:'n10.fail',scene:'Manquer la cible',ref:237,preset:'child',skin:true,portrait:true,arrow:true},
 {code:'1B',slug:'rater-puzzle',mot:'rater',concept:'n10.fail',scene:'Se tromper de pièce',ref:239,preset:'woman',skin:true},
 {code:'2A',slug:'acheter-balle-rouge',mot:'acheter',concept:'n10.buy',scene:'Acheter une balle rouge',ref:241,preset:'teen',skin:true,arrow:true},
 {code:'2B',slug:'acheter-pain',mot:'acheter',concept:'n10.buy',scene:'Acheter du pain',ref:243,preset:'woman',skin:true,arrow:true},
 {code:'3A',slug:'payer-billet',mot:'payer',concept:'n10.pay',scene:'En espèces',ref:245,preset:'child',skin:true,arrow:true},
 {code:'3B',slug:'payer-carte',mot:'payer',concept:'n10.pay',scene:'Par carte',ref:247,preset:'man',skin:true},
 {code:'4A',slug:'depenser-billet',mot:'dépenser',concept:'n10.spend',scene:'Un billet sort du portefeuille',ref:249,preset:'woman',skin:true,arrow:true},
 {code:'4B',slug:'depenser-pieces',mot:'dépenser',concept:'n10.spend',scene:'Des pièces pour les achats',ref:249,preset:'teen',skin:true,ajout:true,arrow:true},
 {code:'5A',slug:'emballer-boite',mot:'emballer',concept:'n10.wrap',scene:'Fermer la boîte cadeau',ref:251,preset:'woman',skin:true,arrow:true},
 {code:'5B',slug:'emballer-papier',mot:'emballer',concept:'n10.wrap',scene:'Replier le papier cadeau',ref:251,preset:'child',skin:true,ajout:true,arrow:true}
]

export function dessiner4312x(code,profil={},instance='dalt'){
 const r=items.find(t=>t.code===code)
 if(!r)throw Error('Geste inconnu')
 const a=profil.neutral?{...avatar(),isNeutral:true,colors:{...defaultColors,skin:white,clothes:aqua}}:typeof profil==='string'?initialAvatar(profil):Object.keys(profil).length?avatar(profil):initialAvatar(r.preset)
 const id='dalt4312x'+code+String(instance).replace(/[^a-z0-9_-]/ig,'')
 const vues={'1A':cibleX,'1B':puzzleX,'2A':p=>acheterX(p,false),'2B':p=>acheterX(p,true),'3A':payerX,'3B':lecteurX,'4A':p=>depenserX(p,false),'4B':p=>depenserX(p,true),'5A':couvercleX,'5B':papierX}
 const dessin=vues[code](a,id)
 return '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-12 -12 424 424" stroke-linecap="round" stroke-linejoin="round" role="img" data-pose="'+r.concept+'" data-revision="43.12x" data-essai="'+code[1]+'" data-etat="valide"><title>'+xml(r.mot+' — '+r.scene)+'</title>'+(r.portrait&&a.headwear==='shemagh'?clothPattern(a,id):'')+g('action',dessin)+'</svg>'
}
