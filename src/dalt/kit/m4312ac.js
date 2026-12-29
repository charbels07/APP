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
 const x=0,gx=turn?3.7:gaze==='right'?3.7:gaze==='left'?-4.3:0,gy=gaze==='left'?1:gaze==='down'?(turn?4.8:6.6):gaze==='up'?-3.1:1;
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
  const brow=exp==='parle6b'?(r===1?'M-15 -30Q0 -38 15 -27':'M-15 -33Q-1 -45 15 -36'):exp==='las6'||exp==='tire6'||exp==='baille6'?(r<0?'M-17 -16Q-3 -15 13 -24':'M-13 -24Q3 -14 17 -16'):exp==='terrified'?(r<0?'M-20 -25Q5 -24 17 -42':'M-17 -42Q-5 -24 20 -25'):['mal8','regretAA','dislike','hungry','thirsty'].includes(exp)?(r<0?'M-16 -25Q-3 -26 12 -36':'M-12 -36Q5 -26 16 -25'):exp==='angry5'?(r<0?'M-18 -40L14 -23':'M-14 -23L18 -40'):exp==='unsure'?(r<0?'M-17 -23L13 -38':'M-13 -38L17 -23'):exp==='cough'?(r<0?'M-16 -38L13 -27':'M16 -38L-13 -27'):'M-14 -30Q-3 -41 14 -33';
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
  f+=exp==='angry5'?line('M'+(i-15)+' '+(e<0?'-40l30 17':'-23l30 -17'),7):['las6','tire6','baille6','terrified','unsure','mal8','regretAA','dislike','hungry','thirsty'].includes(exp)?line('M'+(i-14)+' '+(e<0?'-24l28 -13':'-37l28 13'),5):line('M'+(i-14)+' -28q12 -11 26 0',5);
  f+=exp==='laugh'?line('M'+(i-14)+' 0q14 -17 28 0',6.6):exp==='las6'?line('M'+(i-15)+' -1l30 4',6)+dot(i,5,7.7):['mal8','tire6','baille6','weary5','rest5','tasty','thanks'].includes(exp)?line('M'+(i-13)+' 0q13 14 26 0',6):exp==='terrified'?oval(i,0,16,19,white,4.3)+dot(i,0,7.5):dot(i+(gaze==='left'?-9:gaze==='right'?9:0),0,10);
 }
 return {base:f,features:g('expression',tr(mouth03(exp)||line('M-18 39Q0 57 18 39',6),x,0))}
}
function mouth03(exp){
 const map={laugh:path('M-30 37Q0 41 30 37C27 86 -27 86 -30 37Z','#8c2942',6)+path('M-21 57Q1 48 20 57Q2 82 -21 57',coral,0),chuchoteAA:oval(15,44,10,10,'#8b2d3f',5.2),regretAA:path('M-18 52Q-15 36 2 40Q18 42 17 54Q3 52 -18 52Z','#963349',5),repasS:oval(0,49,22,20,'#8d2a43',5.4)+p('M-14 59Q0 46 14 59Q0 73 -14 59Z',coral,0),chut8:line('M-17 46Q0 44 17 46',6),mal8:line('M-22 52Q0 31 22 52',6),parle6b:path('M-23 40Q-1 47 23 38C21 70 -22 72 -23 40Z','#942e41',5.7)+path('M-13 55Q0 48 13 55Q0 65 -13 55Z','#ff8176',0),las6:line('M-18 48Q-6 39 16 46',6),tire6:oval(0,45,12,16,'#922d44',5.7),baille6:oval(0,48,20,25,'#89253e',5.7)+oval(0,60,13,7,coral,0),question6:oval(0,46,11,13,'#912542',5.5),terrified:path('M-21 60C-19 26 19 26 21 60Q22 78 0 74Q-22 78 -21 60Z','#84263f',6)+path('M-14 65Q-2 50 14 65Q10 73 0 70Q-10 73 -14 65Z','#ff8176',0),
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






// Dālt 43.12aa. Les poses restent indépendantes des préférences du profil.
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

function simpleZ(a,id,gaze='',exp='mealSmile'){
 const tete=head(a,id,200,124,1,exp,false,gaze)
 return tete.back+busteP(a)+tete.main
}

function partenaireAA(a){
 if(a.isNeutral)return {...a,colors:{...a.colors,clothes:'#ff9a29'}}
 return initialAvatar(a.colors.clothes===presets.teen.colors.clothes?'child':'teen')
}
function busteAC(a,id,bras,exp,gaze="",angle=0){
 const f=a.colors.skin,c=a.colors.clothes,long=mancheLongue(a)
 const tete=head(a,id,131,127,.95,exp,false,gaze,angle)
 const torse=g('haut',p('M60 380L69 260Q71 212 107 208H166C212 209 231 249 231 283L240 380Z',c,6.6)+
  ombre(a,'M68 377L81 268Q87 327 103 377ZM228 282Q208 307 219 377L237 377Z',c,.85))
 const repos=g('bras-au-repos',(long?'':p('M32 271Q18 320 17 380H68L81 278Z',f,6.4))+
  contour(long?'M107 208C34 212 16 263 16 380H70L83 266':'M107 208Q28 207 19 296Q48 289 78 300L86 267',c,long?'M16 355Q40 350 76 357':'','',6.5))
 return tete.back+torse+repos+bras+col435(a,131,209,.94)+tete.main
}
// Reprise de la paume de « geste » (43.12ab, 1A) tournée vers l’extérieur.
function oppositionAC(a){
 const {skin:f,clothes:c}=a.colors,long=mancheLongue(a)
 const paume='M276 239Q268 231 265 219L252 194C248 186 257 180 263 187L273 200L278 153C279 144 291 145 291 153L288 186L298 146C301 137 312 140 310 149L301 191L316 160C321 152 331 157 328 165L312 201L324 186C330 179 338 184 334 192L323 212L310 240'
 const plis='M273 200Q285 206 285 217M312 201L308 206M301 191L299 197M288 186L287 193'
 const suite=long?'L306 263L270 260Z':'C306 284 298 337 270 346Q240 357 204 294L234 260L255 290Q269 273 276 239Z'
 const main=g('paume-ouverte',p(paume+suite,f,6.2)+l(plis,3.85)+(long?'':l('M255 290L249 302',4.4)+ombre(a,'M223 317Q279 368 302 269Q293 330 269 342Q247 349 223 317Z')))
 const manche=long?'M156 208Q215 209 254 283L274 233Q299 232 316 240C311 292 304 356 261 352Q220 346 191 267':'M156 208C202 207 232 236 251 269Q226 276 208 306L198 288L191 265'
 return main+g('manche',contour(manche,c,long?'M269 246Q294 245 314 254M254 283L249 296':'','',6.5))
}
function croixAC(x,y,k){
 return tr(g('refus',l('M-34 -34L34 34M34 -34L-34 34',18,red)),x,y,k)
}
function propositionAC(a){
 const b=partenaireAA(a)
 const don=g('main-qui-propose',contour('M373 257L357 254L327 239L283 259L268 295Q270 316 298 316Q331 319 357 299L373 303',b.colors.skin,'','',6.2))
 const pouce=g('main-qui-propose-pouce',contour('M360 255Q337 237 320 237L299 241C288 244 289 257 300 258L319 258Q325 268 337 271',b.colors.skin,'','',5.8)+contour('M319 283L300 294L271 296C258 298 259 309 268 311L292 315',b.colors.skin,'','',5.7))
 const ballon=g('balle',pastille(268,231,65,red,7))
 return tr(don+ballon+pouce,119,52,.75)
}
function refuserAC(a,id,objet){
 const personnage=busteAC(a,id,oppositionAC(a),'refuse',objet?'right':'',-4)
 return objet?tr(personnage,-9,72,.79)+propositionAC(a)+croixAC(299,78,.94):
  tr(personnage,21,0)+croixAC(314,68,1.03)
}


// Le récit oral garde une bulle de parole, sans sujet imposé.
function bulleAC(x,y,s=1){
 const contour='M-54 43C-83 33 -97 16 -97 -6C-97 -42 -54 -59 0 -59C54 -59 97 -42 97 -6C97 31 50 53 0 53L-13 52L-70 83Z'
 return tr(g('recit',p(contour,white,7.6)+[-41,0,41].map(x=>dot(x,-4,10.5,gris)).join('')),x,y,s)
}
function recitAC(a,id){
 const b=partenaireAA(a),{skin:f,clothes:c}=a.colors,long=mancheLongue(a)
 const h=head(a,id,92,179,.8,'parle6b',false,'right',-3)
 const corps=g('buste',p('M21 370L23 303Q25 257 71 250H112Q166 249 170 314L176 370Z',c,6.1)+l('M145 348L148 370',4.5))
 const geste='M160 292Q168 287 173 278L184 267C189 260 196 265 192 273L186 281L207 270C215 265 220 273 214 279Q224 276 225 284C233 284 235 293 228 296L222 299Q229 304 222 308L197 319Q183 324 171 320'
 const plis='M186 281L181 289M214 279L198 287M225 284L204 294M222 299L208 304'
 const avant=long?'L154 327L145 297Z':'L82 348C42 359 22 334 21 288L60 286L75 316L160 292Z'
 const bras=g('geste-du-recit',p(geste+avant,f,5.5)+l(plis,3.2)+(long?'':l('M75 316L65 320',3.9)+ombre(a,'M31 321Q48 350 113 333L86 344Q43 359 31 321Z')))
 const haut=long?'M70 250Q21 251 16 295C12 337 44 364 85 353L176 320L161 286L76 313L61 277':'M70 250Q20 251 16 300Q46 288 71 302L62 283'
 const manche=g('manche',contour(haut,c,long?'M148 291L163 325M76 313L65 317':'','',5.9))
 const ecoute=tr(simpleZ(b,id+'b','left'),203,160,.56)
 return ecoute+h.back+corps+bras+manche+col435(a,92,250,.77)+h.main+bulleAC(254,70,.93)
}
function livreAC(a,id){
 const {clothes:c,skin:f}=a.colors,long=mancheLongue(a)
 const h=head(a,id,200,137,.94,'parle6b',false,'down',-3)
 const haut=p('M96 339Q71 229 177 219H223Q329 224 304 339Z',c,6)+col435(a,200,219,.93)
 const retombe=g('bras-derriere-le-livre',(long?'':p('M71 273Q51 309 54 337Q58 355 115 348L136 281Z',f,6.2))+
  contour(long?'M174 220C95 217 42 278 54 337Q62 354 112 348L130 275':'M173 220C110 221 76 243 56 292Q88 292 106 307L124 266',c,long?'M60 318Q74 316 94 334':'','',6.2))
 const pages=g('livre-ouvert',p('M81 237Q147 223 200 252Q258 222 319 237V365Q252 354 211 377H189Q139 355 81 365Z',azur,6.7)+
   p('M94 224Q150 216 200 245Q251 216 306 224V348Q250 342 200 365Q155 343 94 348Z',white,6.2)+l('M200 246V365',5.8)+
   doubleP(l('M116 256Q144 255 177 270M116 283Q147 283 177 296M134 310Q153 311 166 316',5.5,gris)))
 const prise='M54 328Q56 312 69 304L90 289C99 282 109 292 100 301L95 306L111 304C122 302 126 313 117 318C126 322 122 331 116 332Q121 340 111 344Q112 352 100 354L86 356Q60 357 54 338L54 328'
 const main=g('main-au-bord',contour(prise,f,'M95 306L84 308M117 318L94 321M116 332L95 335M111 344L95 347','',6.05))
 return tr(h.back+haut+doubleP(retombe)+h.main+pages+doubleP(main),-32,4)+bulleAC(331,53,.66)
}

// Le fil du ballon passe derrière le poing et ressort entre les doigts et le poignet.
function feteAC(a,id){
 const f=a.colors.skin,c=a.colors.clothes,long=mancheLongue(a)
 const ballon=g('ballon',p('M313 145C278 125 253 96 253 66C253 31 277 7 311 7C344 7 369 32 369 66C369 101 344 132 313 145Z',red,6.7)+
  l('M273 59Q277 37 295 30',8.4,white)+p('M312 142L322 158H303Z',red,5.7)+l('M312 159Q299 190 308 208Q320 236 339 250Q353 263 334 287',4.3))
 const poing='M277 249Q257 231 268 212L279 197Q285 189 293 192L313 199Q327 203 322 215Q333 224 324 233Q331 243 320 249Q320 257 310 261L307 264'
 const avant=long?'L298 282L268 265Z':'Q300 324 277 346C249 370 221 329 204 295L234 264L255 294Q269 277 277 249Z'
 const plis='M269 211Q276 203 284 206L301 214C310 220 303 229 296 226L285 222Q286 229 282 233M322 215L304 209M324 233L310 228M320 249L306 243'
 const main=g('tenir-le-fil',p(poing+avant,f,6.3)+l(plis,3.9)+(long?'':ombre(a,'M222 319Q271 373 302 274Q291 328 275 343Q253 360 222 319Z')+l('M255 294L249 306',4.5)))
 const manche=long?'M156 208Q220 210 253 288L274 244Q298 246 314 263C304 325 292 360 260 357Q228 356 191 267':'M156 208C202 207 232 236 251 269Q226 276 208 306L198 288L191 265'
 const bras=main+g('manche',contour(manche,c,long?'M269 258Q294 261 311 277M253 288L247 301':'','',6.6))
 const eclats=l('M25 62L6 51M39 45L22 24M58 34L51 10',7.6,'#ef8914')
 return tr(ballon+busteAC(a,id,bras,'laugh', 'right',-3),14,17,.95)+eclats
}
function joueurAC(a,id,op){
 const {clothes:c,skin:f}=a.colors,long=mancheLongue(a)
 const h=head(a,id,op?303:97,148,.76,'laugh',false,op?'left':'right',op?6:-5)
 const base=p('M28 335L35 249Q37 224 77 215H117Q169 222 173 268L176 335Z',c,6)+col435(a,97,215,.75)
 const buste=h.back+(op?mirrorP(base):base)+h.main
 const doigts='M111 300L122 298Q134 294 144 297L160 304C166 307 164 315 159 316Q161 322 154 324Q149 332 140 330L112 326'
 const plis='M159 316L141 309M154 324L137 318'
 const bras=long?'L90 327L90 300Z':'L48 330Q17 332 19 302L25 260L67 266L64 302L111 300Z'
 const main=g('main-sur-la-table',p(doigts+bras,f,5.6)+l(plis,3.5)+(long?'':ombre(a,'M23 310Q30 326 96 320L138 326L47 327Q27 327 23 310Z')+l('M64 302L54 303',3.8)))
 const manche=long?'M78 215C23 220 17 272 16 301Q14 330 47 332L117 330L115 296L65 299L68 255':'M78 215Q23 222 17 278Q39 270 66 280L69 256'
 const coude=main+g('manche',contour(manche,c,long?'M104 297L105 330M65 299L55 300':'','',6.1))
 return {buste,bras:op?mirrorP(coude):coude}
}
function jeuAC(a,id){
 const b=partenaireAA(a),x=joueurAC(a,id,false),y=joueurAC(b,id+'b',true)
 const plan=g('table',box(10,328,380,30,6,'#ecb974',6.3)+l('M15 342H384',4,'#c5823f'))
 const balle=g('jouer',pastille(200,293,34,red,6.3)+l('M181 246L174 235M200 242V226M219 246L226 235',5.8,azur))
 const joie=doubleP(l('M147 45L159 22M166 60L184 44',7.1,'#f18a16'))
 return x.buste+y.buste+plan+x.bras+y.bras+balle+joie
}
// FIN_DESSINS
export const items=[
 {code:'1A',slug:'refuser-paume',mot:'refuser',concept:'n11.refuse',scene:'La paume en avant',ref:307,preset:'school',skin:true,portrait:true},
 {code:'1B',slug:'refuser-balle',mot:'refuser',concept:'n11.refuse',scene:'Refuser la balle',ref:309,preset:'school',skin:true,portrait:true},
 {code:'2A',slug:'raconter-personne',mot:'raconter',concept:'n11.tell',scene:'Raconter à quelqu’un',ref:311,preset:'woman',skin:true,portrait:true},
 {code:'2B',slug:'raconter-livre',mot:'raconter',concept:'n11.tell',scene:'Raconter avec un livre',ref:313,preset:'woman',skin:true,portrait:true},
 {code:'3A',slug:'amusant-ballon',mot:'amusant',concept:'n10.fun',scene:'S’amuser avec un ballon',ref:315,preset:'shemagh',skin:true,portrait:true},
 {code:'3B',slug:'amusant-ensemble',mot:'amusant',concept:'n10.fun',scene:'S’amuser ensemble',ref:315,preset:'pony',skin:true,portrait:true,ajout:true}
]
export function dessiner4312ac(code,profil={},instance='dalt'){
 const r=items.find(t=>t.code===code)
 if(!r)throw Error('Geste inconnu')
 const a=profil.neutral?{...avatar(),isNeutral:true,colors:{...defaultColors,skin:white,clothes:aqua}}:typeof profil==='string'?initialAvatar(profil):Object.keys(profil).length?avatar(profil):initialAvatar(r.preset)
 const id='dalt4312ac'+code+String(instance).replace(/[^a-z0-9_-]/ig,'')
 const vues={'1A':()=>refuserAC(a,id,false),'1B':()=>refuserAC(a,id,true),'2A':()=>recitAC(a,id),'2B':()=>livreAC(a,id),'3A':()=>feteAC(a,id),'3B':()=>jeuAC(a,id)}
 const dessin=vues[code]()
 return '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-12 -12 424 424" stroke-linecap="round" stroke-linejoin="round" role="img" data-pose="'+r.concept+'" data-revision="43.12ac" data-essai="'+code[1]+'" data-etat="valide"><title>'+xml(r.mot+' — '+r.scene)+'</title>'+(r.portrait&&a.headwear==='shemagh'?clothPattern(a,id):'')+g('action',dessin)+'</svg>'
}
