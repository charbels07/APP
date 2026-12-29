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






// Dālt 43.12z. Les poses restent indépendantes des préférences du profil.
const mirrorP=s=>g('symetrie',s,'translate(400 0) scale(-1 1)')
const doubleP=s=>s+mirrorP(s)
function busteP(a,main=false){
 const {clothes:c,skin:f}=a.colors,long=mancheLongue(a)
 const largeur=long?'M115 376L121 266L107 259L115 233Q142 219 200 221Q258 219 285 233L293 259L279 266L285 376Z':'M115 376L123 257Q125 230 133 228Q159 219 200 221Q241 219 267 228Q275 230 277 257L285 376Z'
 const tissu=g('vetement',p(largeur,c,6.4))
 const manches=long?'M174 222C94 225 52 272 53 376H115L129 268':'M174 222C102 225 77 247 61 296Q92 297 120 308L129 268'
 const bras=long?'':p('M73 276C63 304 53 343 53 376H115L128 274Z',f,6.4)
 const manche=p(manches,c,0)+l(manches,6.5)+(long?l('M56 354L117 356',4):l('M129 268L121 303M122 300L115 376',5.6))
 const col=col435(a,200,222,.95)
 return tissu+g('bras',main?mirrorP(bras+manche):doubleP(bras+manche))+col
}

// Un seul contour du bras jusqu'aux touches. Le haut du corps garde les mêmes
// points d'appui dans la scène en fauteuil et le cadrage rapproché.
const acierZ='#92b6d6', nuitZ='#395473', tabletteZ='#c4dbec'
function bureauZ(a,id){
 const f=a.colors.skin,c=a.colors.clothes,long=mancheLongue(a)
 const tete=head(a,id,124,114,.94,'mealSmile',false,'right')
 const torse=g('buste',p('M31 347C34 263 28 206 90 201L150 200Q196 205 204 272L211 347Z',c,7.4)+
  ombre(a,'M35 343L41 256L75 236L92 345Z',c,.84))
 const loin=g('bras-arriere',p('M161 219Q194 227 198 256L236 252Q258 266 251 287L180 304Z',long?c:f,6.1)+
   contour('M148 201Q192 199 205 257Q183 259 163 271L154 247',c,'','',6.8))
 const brasD='M45 267Q42 340 84 332L158 315L173 316Q180 318 184 312L191 316C199 320 204 315 202 309C213 313 218 304 212 297L193 281Q181 274 170 277L149 283L96 289L90 265Z'
 const peau=g('avant-bras',p(brasD,f,6.7)+ombre(a,'M51 301Q66 321 90 318L168 303L191 315L167 313L83 329Q58 333 51 301Z')+
 l('M96 289L82 291M202 309L191 297M184 312L177 303',4.3))
 const manche=g('epaule',contour(long?'M100 201C45 200 24 244 40 308Q47 338 83 335L160 320L151 279L96 287L94 251':'M100 201Q31 205 35 276Q67 269 97 280L95 248',c,long?'M138 281L146 322M96 287L79 289':'',long?ombre(a,'M43 299Q68 329 155 307L158 317L74 332Q47 332 43 299Z',c,.82):ombre(a,'M92 258L95 277Q84 274 75 274Z',c,.83),7.1))
 const clavier=g('clavier',box(131,315,220,18,8,acierZ,6.8)+l('M147 312H225',5.7))
 const pc=g('ordinateur',p('M225 311L252 183Q254 173 264 173H370Q383 173 380 186L355 307Q353 316 343 316H234Q224 316 225 311Z',nuitZ,7.5)+
  p('M238 305L262 185H368L344 305Z','#658eaf',0)+oval(304,245,16,18,white,0))
 return tete.back+loin+torse+clavier+peau+manche+col435(a,124,201,.94)+tete.main+pc
}
function travailZ(a,id){
 const desk=g('table',box(12,334,376,22,7,'#e5a965',7.5))
 return tr(bureauZ(a,id)+desk,0,7)
}
function fauteuilZ(a,id){
 const pneu='#3c5068',roue=g('grande-roue',dot(101,299,78,pneu,7.6)+dot(101,299,64,white,5.6)+
  Array.from({length:6},(_,i)=>tr(l('M-62 0H62',3.4,nuitZ),101,299,1,30*i)).join('')+dot(101,299,13,acierZ,5.2))
 const structure=g('fauteuil',pipe('M16 128H48L64 263H188L217 325V357',nuitZ,11,4.8)+
  p('M41 143H76L88 239H53Z',teal,6.3)+box(54,243,149,19,7,teal,6.5)+
  pipe('M184 252L232 338H296',nuitZ,9,4.5)+dot(217,357,20,pneu,6)+dot(217,357,8,acierZ,3.8))
 const jambe=g('jambes',p('M116 205L222 216Q241 218 248 239L271 308L239 318L201 251H107Z',shade(a.colors.pants,.83),6.5)+
 p('M240 308L270 301L278 311L298 316Q307 319 305 330H249Z',white,5.7)+
 p('M75 210H159L207 216Q222 218 227 235L250 308L212 320L182 248H103Q66 248 75 210Z',a.colors.pants,6.8)+
 p('M213 313L249 304L256 316L276 322Q281 324 279 336H220Z',white,6.1)+l('M224 326H273M241 313L248 321',3.6))
 const support=g('bureau',box(350,216,19,157,5,nuitZ,6)+box(182,212,205,16,5,'#e5a965',6.1))
 return structure+jambe+tr(bureauZ(a,id),39,0,.64)+support+roue
}


// « Je » reprend les deux gestes de « moi » avec la main orientée vers le torse.
function jeZ(a,id,paume){
 const {skin:f,clothes:c}=a.colors,long=mancheLongue(a)
 const tete=head(a,id,200,124,.996,'mealSmile')
 const index='M74 275C61 307 56 348 80 361C105 375 131 349 156 324Q176 329 184 317Q199 315 190 300Q197 288 184 284L177 283L203 273C219 268 211 249 196 254L156 265Q139 262 125 283L117 298L118 275Z'
 const ouverte='M74 276C62 311 51 353 83 360C116 367 167 336 204 312Q217 315 231 302L262 279C271 271 262 262 253 268L235 281L267 253C275 244 264 236 256 243L224 270L253 242C260 233 249 225 241 232L211 259L231 238C238 228 227 220 219 228L188 258L190 246C191 232 175 233 173 244L166 278L117 304L123 274Z'
 const main=g(paume?'paume':'index',p(paume?ouverte:index,f,6.5)+
  ombre(a,paume?'M68 338Q82 364 153 331L201 306L204 311Q107 366 80 355Z':'M72 342Q90 372 151 315L165 320Q158 320 154 322Q84 394 72 342Z')+
  l(paume?'M117 304L105 315M188 258Q187 268 192 276':'M117 299L111 308M177 283L163 281M190 300L177 296M184 317L171 311',4.6))
 const manche=long?paume?'M166 223C101 224 59 256 60 333Q60 377 97 372Q121 368 187 325L162 274L117 302L124 265':'M166 223C104 222 67 257 60 325Q57 361 86 368Q110 377 153 331L120 285L107 305L126 264':'M173 222C102 225 77 247 61 293Q89 293 116 304L129 268'
 const seam=long?paume?'M151 281L175 331M117 302L103 314':'M112 297L144 340M107 305L100 314':''
 const habit=g('manche',contour(manche,c,seam,'',6.6))
 const appui=paume?'':g('vers-soi',l('M230 263H246M224 249L233 240M224 278L236 290',5.8,ink))
 return tete.back+busteP(a,true)+tete.main+g('membre',(paume?tr(main,0,9):main)+habit)+appui
}
function simpleZ(a,id,gaze='',exp='mealSmile'){
 const tete=head(a,id,200,124,1,exp,false,gaze)
 return tete.back+busteP(a)+tete.main
}
function tuZ(a,id){
 const b=a.isNeutral?{...a,colors:{...a.colors,clothes:'#ff9924'}}:initialAvatar(a.colors.clothes==='#ffca16'?'woman':'child')
 const autre=g('interlocuteur',tr(simpleZ(b,id+'b','left'),185,117,.60))
 const speaker=head(a,id,200,124,1,'parle6b',false,'right')
 const {skin:f,clothes:c}=a.colors,long=mancheLongue(a)
 const main=g('vers-interlocuteur',p('M293 267L341 308L373 277Q382 256 404 250L465 239C483 236 487 258 471 262L434 271C444 277 445 289 433 295Q438 310 419 315Q412 330 389 325L363 361C349 378 327 373 312 359L261 306Z',f,7.8)+
 l('M341 308L333 318M434 271L414 274M433 295L414 296M419 315L402 313',5.1))
 const bras=g('epaule',contour(long?'M226 222Q283 223 320 282L340 301L370 272L407 318L366 367Q342 391 311 364L266 320L251 276':'M226 222Q284 223 323 282Q290 290 269 326L251 307L244 270',c,long?'M362 282L396 330M340 301L332 314':'','',7.7))
 const perso=speaker.back+mirrorP(busteP(a,true))+main+bras+speaker.main
 return autre+g('locuteur',tr(perso,-24,117,.6))+g('cible',fleche(305,55,90,.84,red))
}
function doigtTuZ(a,id){
 const personne=tr(simpleZ(a,id),94,116,.72)
 const main=indexQ(a,207,300,.72,101)
 return personne+main+g('cible',fleche(238,48,90,.75,red))
}


function indexQ(a,x,y,k=1,r=0){
 const s='M170 387L164 343C157 323 130 308 131 275L132 246L90 151C79 126 109 116 120 136L158 208C160 191 185 190 193 205Q212 190 229 215C246 205 260 217 269 236L280 267C289 295 272 321 277 341L292 387Z'
 const fill=path(s,a.colors.skin,0)+ombre(a,'M137 261Q153 304 183 324L204 383L174 386L167 345Q160 320 143 308Q131 289 137 261Z')+ombre(a,'M264 238Q273 263 260 290Q246 327 270 383H286Q270 334 274 315Q288 262 264 238Z')
 return tr(g('index',fill+l(s,7.7)+l('M158 208L172 230M193 205L206 228M229 215L240 234M132 246L138 217Q143 200 156 211Q162 214 162 227L161 247Q159 261 151 272',3.55),'translate(-104 -128)'),x,y,k,r)
}

// Geste de la main, visage de face, mouvement porté par le poignet.
function mainSalutZ(a,gros=false){
 const f=a.colors.skin,long=mancheLongue(a)
 const doigts='M288 211C283 193 269 184 264 163L256 141C253 130 263 124 271 133L289 155L275 102C272 90 285 86 290 97L306 139L303 83C302 69 319 68 320 82L324 136L336 90C340 76 355 80 352 95L341 144L359 114C366 103 378 111 372 124L352 171C346 191 335 203 325 218'
 const plis=l('M289 155Q305 159 309 177M315 190Q319 177 332 167',gros?2.85:4.2)
 const paume=ombre(a,'M278 185Q309 206 342 183L323 216Q307 220 290 210Z',f,.87)
 if(gros){
  const grand=doigts+'Q322 232 324 251L281 251Q290 219 288 211'
  return g('main-ouverte',path(grand,f,0)+paume+l(doigts+'Q322 232 324 251M281 251Q290 219 288 211',4.2)+plis,'translate(190 172) rotate(-7) scale(1.91) translate(-313 -155)')
 }
 const forme=long?doigts+'L315 244L281 235Z':'M206 240L255 281C270 252 280 224 288 211'+doigts.slice(8)+'C320 280 307 343 277 350Q241 362 192 294Z'
 return g('main-ouverte',tr(path(forme,f,0)+paume+(long?'':ombre(a,'M210 310Q280 376 318 250C297 367 257 373 210 310Z')+l('M255 281L249 297',4.2))+l(forme,7)+plis,29,21,.9))
}
function leverZ(a,id){
 const f=a.colors.skin,c=a.colors.clothes,long=mancheLongue(a)
 const tete=head(a,id,141,125,.96,'happy5',false,'',-4)
 const torse=g('haut',p('M63 380L69 260Q71 212 118 208L164 208C212 209 234 249 234 283L245 380Z',c,6.6)+
  ombre(a,'M68 377L81 268Q87 327 103 377ZM228 270Q208 307 219 377L242 377Z',c,.85))
 const repos=g('bras-au-repos',(long?'':p('M27 271Q15 320 16 380H74L85 278Z',f,6.4))+
  contour(long?'M116 208C34 212 16 263 15 380H75L83 266':'M116 208Q27 207 16 301Q48 292 81 301L86 267',c,long?'M16 355Q40 350 76 357':'','',6.5))
 const haut=g('manche-levee',contour(long?'M167 208C210 208 238 231 263 271Q275 246 282 201Q307 203 334 215C329 268 313 332 282 342Q257 352 229 327L208 303L198 270':'M168 208C211 209 237 235 253 259Q227 269 212 310L197 288L191 266',c,long?'M279 217Q302 219 330 232M263 271L258 290':'',long?ombre(a,'M210 300Q245 321 265 321Q303 326 324 253C303 365 260 361 210 300Z',c,.81):ombre(a,'M193 267Q209 284 227 285L213 307L198 286Z',c,.82),6.6))
 const ondes=g('mouvement',l('M362 78Q384 105 375 143M378 61Q402 96 393 147',6,azur))
 return tete.back+torse+repos+mainSalutZ(a)+haut+col435(a,141,209,.94)+tete.main+ondes
}
function salutZ(a){
 const ondes=l('M62 117Q32 161 53 211M39 93Q-6 149 21 223M330 67Q364 114 347 168M350 44Q400 98 379 178',11,azur)
 return g('saluer',mainSalutZ(a,true)+ondes)
}


// Bienvenue. Les deux paumes sont tournées vers le haut.
function paumeAccueilZ(a){
 const f=a.colors.skin,c=a.colors.clothes,long=mancheLongue(a)
 const main='M54 269Q39 268 28 255L10 234C4 227 11 219 19 225L30 235L10 214C3 205 13 198 21 206L42 225L23 201C16 191 27 184 34 193L54 217L42 195C37 185 47 180 54 190L71 220L71 210C71 198 85 199 85 210L88 245'
 const geste=long?main+'L96 255L62 279Z':main+'L103 262L121 237L143 259L126 309Q108 335 82 312L54 269Z'
 const mainOuverte=g('paume',p(geste,f,6.4)+l('M30 235L40 243M42 225L48 232M71 220Q62 229 65 239',4.1)+
  (long?'':ombre(a,'M64 280Q99 319 128 287L136 290L121 309Q106 330 85 309Z')+l('M102 261L96 269',4.4)))
 const manche=contour(long?'M174 211Q126 211 100 259L84 241Q62 245 50 267L79 314Q104 341 127 312L150 278L153 258':'M173 211Q124 212 99 260Q123 263 140 287L147 272L151 251',c,long?'M90 250Q68 257 58 275M100 259L97 271':'','',6.5)
 return mainOuverte+g('epaule-ouverte',manche)
}
function accueilZ(a,id){
 const tete=head(a,id,200,126,.94,'happy5')
 const torse=g('buste',p('M133 370L148 254Q150 212 174 211H226Q250 212 252 254L267 370Z',a.colors.clothes,7)+
  ombre(a,'M144 308L151 366H137ZM256 308L249 366H263Z',a.colors.clothes,.83))
 const gauche=paumeAccueilZ(a)
 return tete.back+torse+doubleP(gauche)+col435(a,200,211,.94)+tete.main
}
function entreeZ(a,id){
 const c=a.colors.clothes,f=a.colors.skin,long=mancheLongue(a)
 const cadre=g('porte',box(101,40,196,308,3,'#8baccd',7.1)+box(120,58,156,290,2,'#e2f5ff',6.3)+
    p('M121 58L23 18V380L121 347Z','#ebaa5d',7)+p('M41 49L102 74V329L41 349Z','#ffce79',4.7,'#aa5e25')+
    dot(52,209,11,gold,5)+l('M52 209L76 210',6.5)+l('M120 348H339',7))
 const tete=head(a,id,284,162,.82,'happy5',false,'left')
 const torse=g('buste',p('M228 365L246 282Q248 239 259 235H307Q338 245 341 365Z',c,7))
 const repos=g('bras-au-repos',(long?'':p('M327 279L338 365H385Q383 310 363 275Z',f,6.2))+
  contour(long?'M306 235Q383 238 385 365H335L328 281':'M306 235Q365 235 380 299Q356 294 330 309L324 277',c,long?'M334 346H383':'','',6.6))
 const paume='M187 315Q162 317 145 306L125 293C117 286 121 278 130 281C124 275 130 267 138 270Q137 260 149 262Q151 254 160 258L169 263L160 249C155 239 166 233 172 241L196 272'
 const bras=g('invitation',p((long?paume+'L207 286L202 313Z':paume+'L204 281L228 257L233 282L235 303L223 320Q209 331 188 314Z'),f,6.3)+l('M130 281L151 291M138 270L157 280M149 262L169 272M169 263Q179 272 177 285',4)+
  contour(long?'M260 235Q222 237 201 278L190 274Q178 292 182 314L203 324Q214 329 226 319L243 294L248 273':'M258 235Q222 235 200 278Q221 284 235 309L243 291L248 272',c,long?'M200 278Q188 300 193 318':'','',6.7))
 return tr(cadre,-8,0)+tete.back+torse+repos+bras+col435(a,284,235,.83)+tete.main
}

export const items=[
 {code:'1A',slug:'travailler-ordinateur',mot:'travailler',concept:'n10.work',scene:'À l’ordinateur',ref:269,preset:'man',skin:true,portrait:true},
 {code:'1B',slug:'travailler-fauteuil',mot:'travailler',concept:'n10.work',scene:'Au bureau en fauteuil roulant',ref:271,preset:'woman',skin:true,portrait:true},
 {code:'2A',slug:'je-index',mot:'je',concept:'n11.i',scene:'Je me désigne',ref:273,preset:'pony',skin:true,portrait:true},
 {code:'2B',slug:'je-poitrine',mot:'je',concept:'n11.i',scene:'Main sur la poitrine',ref:273,preset:'teen',skin:true,portrait:true,ajout:true},
 {code:'3A',slug:'tu-dialogue',mot:'tu',concept:'n11.you',scene:'Deux personnes',ref:275,preset:'kufi',skin:true,portrait:true,arrow:true},
 {code:'3B',slug:'tu-main',mot:'tu',concept:'n11.you',scene:'La personne à qui je parle',ref:275,preset:'school',skin:true,portrait:true,arrow:true,ajout:true},
 {code:'4A',slug:'salut-personne',mot:'salut',concept:'n11.hi',scene:'Un signe de la main',ref:277,preset:'child',skin:true,portrait:true},
 {code:'4B',slug:'salut-main',mot:'salut',concept:'n11.hi',scene:'La main seule',ref:277,preset:'teen',skin:true,ajout:true},
 {code:'5A',slug:'bienvenue-bras',mot:'bienvenue',concept:'n11.welcome',scene:'Les bras ouverts',ref:279,preset:'woman',skin:true,portrait:true},
 {code:'5B',slug:'bienvenue-porte',mot:'bienvenue',concept:'n11.welcome',scene:'Inviter à entrer',ref:279,preset:'man',skin:true,portrait:true,ajout:true}
]

export function dessiner4312z(code,profil={},instance='dalt'){
 const r=items.find(t=>t.code===code)
 if(!r)throw Error('Geste inconnu')
 const a=profil.neutral?{...avatar(),isNeutral:true,colors:{...defaultColors,skin:white,clothes:aqua}}:typeof profil==='string'?initialAvatar(profil):Object.keys(profil).length?avatar(profil):initialAvatar(r.preset)
 const id='dalt4312z'+code+String(instance).replace(/[^a-z0-9_-]/ig,'')
 const vues={'1A':travailZ,'1B':fauteuilZ,'2A':(a,id)=>jeZ(a,id,false),'2B':(a,id)=>jeZ(a,id,true),'3A':tuZ,'3B':doigtTuZ,'4A':leverZ,'4B':salutZ,'5A':accueilZ,'5B':entreeZ}
 const dessin=vues[code](a,id)
 return '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-12 -12 424 424" stroke-linecap="round" stroke-linejoin="round" role="img" data-pose="'+r.concept+'" data-revision="43.12z" data-essai="'+code[1]+'" data-etat="valide"><title>'+xml(r.mot+' — '+r.scene)+'</title>'+(r.portrait&&a.headwear==='shemagh'?clothPattern(a,id):'')+g('action',dessin)+'</svg>'
}
