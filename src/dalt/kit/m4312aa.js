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
  const brow=exp==='parle6b'?(r===1?'M-15 -30Q0 -38 15 -27':'M-15 -33Q-1 -45 15 -36'):exp==='las6'||exp==='tire6'||exp==='baille6'?(r<0?'M-17 -16Q-3 -15 13 -24':'M-13 -24Q3 -14 17 -16'):exp==='terrified'?(r<0?'M-20 -25Q5 -24 17 -42':'M-17 -42Q-5 -24 20 -25'):['mal8','regretAA','dislike','hungry','thirsty','refuse'].includes(exp)?(r<0?'M-16 -25Q-3 -26 12 -36':'M-12 -36Q5 -26 16 -25'):exp==='angry5'?(r<0?'M-18 -40L14 -23':'M-14 -23L18 -40'):exp==='unsure'?(r<0?'M-17 -23L13 -38':'M-13 -38L17 -23'):exp==='cough'?(r<0?'M-16 -38L13 -27':'M16 -38L-13 -27'):'M-14 -30Q-3 -41 14 -33';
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
  f+=exp==='angry5'?line('M'+(i-15)+' '+(e<0?'-40l30 17':'-23l30 -17'),7):['las6','tire6','baille6','terrified','unsure','mal8','regretAA','dislike','hungry','thirsty','refuse'].includes(exp)?line('M'+(i-14)+' '+(e<0?'-24l28 -13':'-37l28 13'),5):line('M'+(i-14)+' -28q12 -11 26 0',5);
  f+=exp==='las6'?line('M'+(i-15)+' -1l30 4',6)+dot(i,5,7.7):['mal8','tire6','baille6','weary5','rest5','tasty','thanks'].includes(exp)?line('M'+(i-13)+' 0q13 14 26 0',6):exp==='terrified'?oval(i,0,16,19,white,4.3)+dot(i,0,7.5):dot(i+(gaze==='left'?-9:gaze==='right'?9:0),0,10);
 }
 return {base:f,features:g('expression',tr(mouth03(exp)||line('M-18 39Q0 57 18 39',6),x,0))}
}
function mouth03(exp){
 const map={chuchoteAA:oval(15,44,10,10,'#8b2d3f',5.2),regretAA:path('M-18 52Q-15 36 2 40Q18 42 17 54Q3 52 -18 52Z','#963349',5),repasS:oval(0,49,22,20,'#8d2a43',5.4)+p('M-14 59Q0 46 14 59Q0 73 -14 59Z',coral,0),chut8:line('M-17 46Q0 44 17 46',6),mal8:line('M-22 52Q0 31 22 52',6),parle6b:path('M-23 40Q-1 47 23 38C21 70 -22 72 -23 40Z','#942e41',5.7)+path('M-13 55Q0 48 13 55Q0 65 -13 55Z','#ff8176',0),las6:line('M-18 48Q-6 39 16 46',6),tire6:oval(0,45,12,16,'#922d44',5.7),baille6:oval(0,48,20,25,'#89253e',5.7)+oval(0,60,13,7,coral,0),question6:oval(0,46,11,13,'#912542',5.5),terrified:path('M-21 60C-19 26 19 26 21 60Q22 78 0 74Q-22 78 -21 60Z','#84263f',6)+path('M-14 65Q-2 50 14 65Q10 73 0 70Q-10 73 -14 65Z','#ff8176',0),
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

// Applaudir. Le premier plan recouvre la paume arrière. Les deux poignets sont continus.
function clapAA(a){
 const f=a.colors.skin
 const dos='M380 306L299 226C294 198 286 169 260 154L166 70C150 55 130 75 144 91L121 71C106 58 86 77 100 95L111 108C94 95 78 113 90 129L110 153C94 141 79 159 91 174L141 245Q167 277 230 292L310 381'
 const derriere=g('main-arriere',path(dos+'Q356 356 380 306Z',a.isNeutral?f:shade(f,.84),0)+l(dos,8)+l('M144 91L174 119M111 108L154 151M110 153L136 183',5.4))
 const devan='M20 306L97 226Q103 188 127 159L171 111C183 97 195 101 198 111L227 77C241 60 261 76 250 93L254 89C268 74 286 93 273 109L256 131C274 116 288 136 276 151L218 223L248 209C278 193 290 225 269 239L211 278Q191 291 165 294L89 381'
 const devant=g('main-avant',path(devan+'Q46 355 20 306Z',f,0)+ombre(a,'M65 359L154 272Q187 272 210 256L275 216Q283 227 267 236L207 276Q185 290 161 290L89 377Z',f,.86)+l(devan,8)+l('M198 111L147 170M250 93L170 188M256 131L193 206M218 223Q202 231 194 243',5.6))
 const rayons=g('applaudissements',l('M52 168L19 158M56 108L28 87M84 57L68 32M303 75L325 45M330 116L366 96M347 164L383 160',11,'#ed7622'))
 return derriere+devant+rayons
}
function etoileAA(x,y,k=1){
 return tr(g('etoile',p('M0 -56L17 -18L58 -14L28 14L36 55L0 34L-36 55L-28 14L-58 -14L-17 -18Z',gold,7)),x,y,k)
}
function ampouleAA(x,y,k){
 const verre=p('M-24 55C-24 31 -61 22 -61 -15C-61 -49 -34 -75 0 -75C34 -75 61 -49 61 -15C61 22 24 31 24 55Z',gold,7.8)
 const culot=box(-24,51,48,34,9,'#96abc3',7.4)+l('M-23 68H23',5.5)
 const filament=l('M0 51V11L-19 -9M0 11L19 -9',6)
 const rayons=l('M0 -102V-120M-61 -78L-77 -94M61 -78L77 -94M-86 -23H-105M86 -23H105',9,'#f58b0d')
 return tr(g('ampoule',verre+l('M-40 -26Q-36 -44 -17 -51',8,white)+filament+culot+rayons),x,y,k)
}
// Le bras garde les mêmes appuis pour le pouce levé et l'index levé.
function mainHauteAA(a,index){
 const f=a.colors.skin,c=a.colors.clothes,long=mancheLongue(a)
 // Les contours se prolongent de part et d'autre du poignet jusqu'au coude.
 const pouce='M272 239C271 232 263 223 264 209Q264 198 274 187Q286 175 288 156C289 144 301 143 304 155Q307 164 302 180L322 182C332 183 335 193 327 198C334 202 333 210 326 214Q333 223 323 229C326 237 320 242 313 242L306 243'
 const doigt='M276 255Q266 246 265 232Q263 223 273 217L270 176C270 163 284 162 286 174L291 207Q300 202 306 209Q314 206 319 214C328 212 333 218 332 227L330 239Q329 253 313 263'
 const plis=index?'M273 217Q277 212 285 214L296 217C306 220 301 232 293 230L283 228M291 207L292 216M306 209L307 224M319 214V227':'M302 180L296 193Q292 204 280 208M327 198L310 196Q304 196 304 192M326 214L309 212Q304 212 303 209M323 229L308 227Q304 227 303 224'
 const retour=index?'C307 310 298 350 272 353C246 357 222 328 204 295L234 265L257 296Q269 279 276 255Z':'C300 285 290 336 266 339Q240 343 204 294L235 260L251 286Q265 268 272 239Z'
 const peau=g(index?'index':'pouce',p((index?doigt:pouce)+(long?(index?'L306 285L269 271Z':'L301 260L266 252Z'):retour),f,6.2)+
  l(plis,3.9)+(long?'':ombre(a,index?'M226 321Q274 374 305 285Q297 338 275 348Q255 357 226 321Z':'M222 312Q271 356 296 278Q286 326 266 335Q245 340 222 312Z',f,.85)+l(index?'M257 296L251 307':'M251 286L246 296',4.5)))
 const chemise=long?(index?'M156 208Q213 207 256 289L274 250Q297 250 319 261C313 324 295 361 265 357Q221 351 191 267':'M156 208Q219 210 251 276L270 233Q300 233 312 243C306 299 287 348 259 343Q223 339 191 267'):'M156 208C202 207 232 236 251 269Q226 276 208 306L198 288L191 265'
 const seam=long?(index?'M269 264Q294 266 316 276M256 289L250 304':'M264 248Q285 246 309 257M251 276L245 287'):''
 return peau+g('manche-levee',contour(chemise,c,seam,'',6.5))
}
function signalAA(a,id,index=false){
 const f=a.colors.skin,c=a.colors.clothes,long=mancheLongue(a)
 const tete=head(a,id,131,127,.95,'happy5',false,index?'up':'',-3)
 const torse=g('haut',p('M60 380L69 260Q71 212 107 208H166C212 209 231 249 231 283L240 380Z',c,6.6)+
  ombre(a,'M68 377L81 268Q87 327 103 377ZM228 282Q208 307 219 377L237 377Z',c,.85))
 const repos=g('bras-au-repos',(long?'':p('M32 271Q18 320 17 380H68L81 278Z',f,6.4))+
  contour(long?'M107 208C34 212 16 263 16 380H70L83 266':'M107 208Q28 207 19 296Q48 289 78 300L86 267',c,long?'M16 355Q40 350 76 357':'','',6.5))
 const signe=index?ampouleAA(315,95,.68):etoileAA(312,67,.80)+l('M245 64L230 56M360 101L382 109M367 57L387 47',7,'#ed7622')
 return tete.back+torse+repos+mainHauteAA(a,index)+col435(a,131,209,.94)+tete.main+signe
}

function surCoeurAA(a,id,gaze,exp,tendu=''){
 const {skin:f,clothes:c}=a.colors,long=mancheLongue(a)
 const tete=head(a,id,200,129,.98,exp,false,gaze,gaze==='right'?5:-5)
 // La paume, le poignet et l'avant-bras ont un seul contour continu.
 const ouverte='M157 288Q164 282 165 270L168 256C170 246 181 248 181 257L180 267L204 243C211 236 220 244 214 252L221 246C228 240 237 248 230 256L226 260C234 254 242 262 236 269L228 277C237 270 244 279 237 286L209 309Q199 317 183 318'
 const doigts='M180 267Q177 274 180 281M214 252L194 271M226 260L204 281M228 277L213 290'
 const retour=long?'L166 331L140 298Z':tendu?'C145 335 122 355 103 359C62 366 69 321 84 275L135 274L124 311L157 288Z':'C155 335 124 357 93 361C51 366 57 321 71 275L124 274L113 313L157 288Z'
 const main=g('paume',p(ouverte+retour,f,6.2)+l(doigts,3.75)+(long?'':ombre(a,tendu?'M78 338Q91 368 172 319Q125 354 103 355Q85 359 78 338Z':'M66 338Q77 368 172 319Q114 354 93 357Q70 360 66 338Z')+l(tendu?'M124 311L115 318':'M113 313L104 320',4.4)))
 const manche=long?'M173 222C98 222 59 261 54 330Q52 366 84 369C115 372 149 349 187 319Q178 297 156 282L110 309L124 268':'M173 222C102 225 74 253 61 295Q89 294 115 305L127 269'
 const seam=long?'M144 290Q165 304 175 328M110 309L99 317':''
 const habit=g('manche',contour(manche,c,seam,'',6.5))
 const buste=tendu?g('haut',p('M115 376L122 267Q122 222 175 222H227Q262 222 265 265L277 376Z',c,6.6))+tendu+col435(a,200,222,.94):busteP(a,true)
 return tete.back+buste+tete.main+g('membre',(tendu?tr(main,-11,2):(long?main:tr(main,0,5)))+habit)
}
function simpleZ(a,id,gaze='',exp='mealSmile'){
 const tete=head(a,id,200,124,1,exp,false,gaze)
 return tete.back+busteP(a)+tete.main
}

function partenaireAA(a){
 if(a.isNeutral)return {...a,colors:{...a.colors,clothes:'#ff9a29'}}
 return initialAvatar(a.colors.clothes===presets.teen.colors.clothes?'child':'teen')
}
function desoleAA(a,id,deux=false){
 if(!deux)return surCoeurAA(a,id,'down','mal8')
 const autre=partenaireAA(a)
 const ami=tr(simpleZ(autre,id+'b','left','soft'),183,47,.61)
 const signes=l('M179 154L197 146M182 173L201 175M176 192L193 201',7,azur)
 return tr(surCoeurAA(a,id,'right','regretAA'),-24,47,.61)+ami+signes
}
function penseeAA(a,id){
 const tete=head(a,id,136,252,1.04,'happy5',false,'up',-4)
 return tete.back+tete.main+ampouleAA(307,111,.81)
}

// Le côté gauche reprend la main sur la poitrine de « je ».
// Le bras droit est ouvert en direction du disque sans le toucher.
function envieObjetAA(a,id){
 const f=a.colors.skin,c=a.colors.clothes,long=mancheLongue(a)
 const paume='M325 241Q324 225 333 209L344 190C349 182 360 186 357 196L353 210L377 184C384 177 394 185 387 193L381 201L393 191C401 185 410 194 402 202L395 209C404 202 411 211 404 218L392 229C402 222 409 232 400 239L376 256Q366 262 353 263'
 const plis='M353 210Q347 215 346 223M381 201L365 216M395 209L374 227M392 229L382 237'
 const avant=long?'L345 279L312 256Z':'C337 299 325 340 303 348Q275 359 252 308L270 253L292 282L325 241Z'
 const peau=g('main-ouverte',p(paume+avant,f,6.3)+l(plis,3.85)+(long?'':ombre(a,'M264 322Q295 364 333 293Q317 339 301 345Q281 351 264 322Z')+l('M292 282L285 292',4.4)))
 const chemise=long?'M227 222Q267 221 291 278L322 234Q344 240 360 262L320 337Q297 377 264 341L245 306L238 269':'M227 222Q273 220 294 274Q269 280 250 312L240 292L233 268'
 const manche=g('manche',contour(chemise,c,long?'M314 246Q336 251 354 274M291 278L284 289':'','',6.6))
 const scene=surCoeurAA(a,id,'right','mealSmile',peau+manche)
 return tr(scene,-36,27,.92)+g('objet-souhaite',pastille(315,105,61,red,7.6))
}
function envieLibreAA(a,id){
 const f=a.colors.skin,c=a.colors.clothes,long=mancheLongue(a)
 const visage=head(a,id,200,120,.95,'mealSmile',false,'')
 const haut=g('buste',p('M106 381L96 320L74 267Q63 210 176 209H224Q337 210 326 267L304 320L294 381Z',c,0)+l('M74 267L96 320L106 381H294L304 320L326 267',6.7))
 const doigts='M104 289Q111 281 111 271L113 254C114 244 126 245 127 254L126 265L150 242C158 235 166 244 159 252L167 245C175 239 184 247 176 255L172 259C180 252 189 261 181 269L173 277C182 270 189 280 181 286L153 310Q144 318 129 318'
 const plis='M126 265Q122 271 124 277M159 252L140 271M172 259L150 280M173 277L159 290'
 const arm=doigts+(long?'L115 329L89 299Z':'C110 332 89 363 65 360Q38 358 38 328Q37 304 46 257L92 266L85 307L104 289Z')
 const hautBras=long?'M153 209Q48 215 34 309C22 381 81 378 105 346L135 319Q120 296 103 283L84 307L99 260':'M153 209Q55 212 35 270Q65 265 90 281L100 254'
 const bras=g('vers-soi',p(arm,f,6.35)+l(plis,3.85)+(long?'':l('M85 307L76 318',4.4)+ombre(a,'M42 330Q52 377 123 321Q83 357 66 356Q45 355 42 330Z'))+path(hautBras+'L115 227L151 213Z',c,0)+l(hautBras,6.6)+(long?l('M95 294Q113 310 126 329M84 307L78 316',4.2):''))
 return visage.back+haut+l('M153 209Q200 207 247 209',6.5)+col435(a,200,208,.88)+visage.main+doubleP(bras)+doubleP(g('sens',fleche(46,163,35,.67,red)))
}
function envieAA(a,id,avecObjet){return avecObjet?envieObjetAA(a,id):envieLibreAA(a,id)}

// Les deux variantes de « secret » partagent le même cadenas fermé.
function cadenasAA(x,y,k=1){
 const anse=pipe('M-29 0V-26C-29 -68 29 -68 29 -26V0',clair,12,5.8)
 return tr(g('cadenas',anse+box(-49,-9,98,75,11,gold,7.6)+dot(0,19,10)+l('M0 22V40',8)),x,y,k)
}
function chutAA(a,id){
 const c=a.colors.clothes,f=a.colors.skin,long=mancheLongue(a)
 const visage=head(a,id,200,151,1.13,'chut8')
 const corps=g('buste',contour('M55 383C55 297 92 254 160 251H240Q320 255 340 322L312 383Z',c,'M108 338L104 383',ombre(a,'M59 379Q59 341 76 316Q74 361 105 365L104 380Z',c,.84),6.9))
 const doigt='M211 281L198 269Q185 259 184 243Q183 231 192 230L192 202C192 191 208 191 208 202L208 226Q216 220 224 227Q234 224 239 233C247 231 253 238 251 248Q250 258 246 263'
 const plis='M208 226V245M224 227L223 243M239 233L237 246M192 230L192 239Q201 247 195 255'
 const retour=long?'L263 282L225 300Z':'L301 318Q316 297 342 308C366 353 347 383 316 384Q287 384 258 348L211 281Z'
 const main=g('index-sur-les-levres',p(doigt+retour,f,6.5)+l(plis,4.1)+(long?'':ombre(a,'M265 353Q331 401 349 340Q350 381 316 380Q292 380 265 353Z')+l('M301 318L310 326',4.4)))
 const bras=long?contour('M337 314C363 352 344 389 314 387Q284 386 255 350L207 284Q224 264 250 258L299 312',c,'M218 299Q239 277 263 272',ombre(a,'M348 339Q322 410 266 342L214 280L210 286L259 352Q300 405 339 369Q349 355 348 339Z',c,.84),6.7):''
 const manche=long?'':contour('M242 252C286 255 324 267 342 308',c,'','',6.7)
 return visage.back+corps+col435(a,200,255,1.12)+visage.main+manche+main+bras
}
function secretAA(a,id){
 return tr(chutAA(a,id),-15,40,.89)+cadenasAA(337,91,.95)
}
function confidenceAA(a,id){
 const b=partenaireAA(a)
 const f=a.colors.skin,c=a.colors.clothes,long=mancheLongue(a)
 const ecoute=head(b,id+'b',298,198,.91,'soft',false,'left',-8)
 const auditeur=g('ecouter',ecoute.back+p('M211 369Q211 280 278 275H320Q386 278 388 369Z',b.colors.clothes,6.4)+
  l('M244 369L249 334M354 369L350 333',5.1)+col435(b,298,275,.78)+ecoute.main)
 const parle=head(a,id,103,195,.86,'chuchoteAA',false,'right',9)
 const corps=g('epaules',p('M12 369Q13 283 79 274H121Q183 275 185 369Z',c,6.3)+
  l('M44 369L49 334',5.2)+col435(a,103,275,.79))
 const paume='M151 281Q138 275 130 257L126 247C123 241 130 238 134 244L140 253L132 236C129 230 136 226 140 232L148 247L141 231C138 224 146 222 149 228L157 245L152 233C150 227 157 225 160 231L171 251Q174 259 173 273'
 const avant=paume+(long?'L177 288L151 292Z':'L188 324Q193 346 178 352C158 360 142 345 128 316L147 295L157 307Z')
 const main=g('main-pres-de-la-bouche',p(avant,f,5.0)+l('M141 258Q147 267 155 268',3.15)+(long?'':ombre(a,'M139 331Q173 363 186 323Q191 352 168 351Q154 350 139 331Z')+l('M157 307L159 316',3.75)))
 const habit=long?'M136 282Q145 285 154 298L148 279Q161 275 176 271L191 321C198 355 168 365 149 347L127 316':'M134 281Q147 285 156 302Q141 307 131 324L122 309'
 const manche=g('manche',contour(habit,c,long?'M151 289L179 281M154 298L156 308':'','',5.5))
 const souffle=g('chuchoter',l('M187 234L201 228M192 249L205 249',5.5,azur))
 return auditeur+parle.back+corps+parle.main+main+manche+souffle+cadenasAA(200,56,.68)
}

export const items=[
 {code:'1A',slug:'bravo-applaudir',mot:'bravo',concept:'n11.well',scene:'Applaudir',ref:281,preset:'teen',skin:true},
 {code:'1B',slug:'bravo-pouce',mot:'bravo',concept:'n11.well',scene:'Le pouce levé',ref:281,preset:'child',skin:true,portrait:true,ajout:true},
 {code:'2A',slug:'desole-poitrine',mot:'désolé',concept:'n11.sorry',scene:'La main sur la poitrine',ref:283,preset:'hijab',skin:true,portrait:true},
 {code:'2B',slug:'desole-dialogue',mot:'désolé',concept:'n11.sorry',scene:'Présenter ses excuses',ref:283,preset:'pony',skin:true,portrait:true,ajout:true},
 {code:'3A',slug:'envie-balle',mot:'envie',concept:'n11.wish',scene:'Envie de la balle',ref:285,preset:'school',skin:true,portrait:true},
 {code:'3B',slug:'envie-geste',mot:'envie',concept:'n11.wish',scene:'Les mains vers soi',ref:285,preset:'man',skin:true,portrait:true,arrow:true,ajout:true},
 {code:'4A',slug:'idee-index',mot:'idée',concept:'n11.idea',scene:'Lever l’index',ref:287,preset:'woman',skin:true,portrait:true},
 {code:'4B',slug:'idee-visage',mot:'idée',concept:'n11.idea',scene:'Visage et ampoule',ref:287,preset:'teen',skin:true,portrait:true,ajout:true},
 {code:'5A',slug:'secret-index',mot:'secret',concept:'n11.secret',scene:'L’index sur les lèvres',ref:289,preset:'kufi',skin:true,portrait:true},
 {code:'5B',slug:'secret-chuchoter',mot:'secret',concept:'n11.secret',scene:'Confier un secret',ref:289,preset:'woman',skin:true,portrait:true,ajout:true}
]

export function dessiner4312aa(code,profil={},instance='dalt'){
 const r=items.find(t=>t.code===code)
 if(!r)throw Error('Geste inconnu')
 const a=profil.neutral?{...avatar(),isNeutral:true,colors:{...defaultColors,skin:white,clothes:aqua}}:typeof profil==='string'?initialAvatar(profil):Object.keys(profil).length?avatar(profil):initialAvatar(r.preset)
 const id='dalt4312aa'+code+String(instance).replace(/[^a-z0-9_-]/ig,'')
 const vues={'1A':clapAA,'1B':(a,id)=>signalAA(a,id,false),'2A':(a,id)=>desoleAA(a,id,false),'2B':(a,id)=>desoleAA(a,id,true),'3A':envieObjetAA,'3B':envieLibreAA,'4A':(a,id)=>signalAA(a,id,true),'4B':penseeAA,'5A':secretAA,'5B':confidenceAA}
 const dessin=vues[code](a,id)
 return '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-12 -12 424 424" stroke-linecap="round" stroke-linejoin="round" role="img" data-pose="'+r.concept+'" data-revision="43.12aa" data-essai="'+code[1]+'" data-etat="valide"><title>'+xml(r.mot+' — '+r.scene)+'</title>'+(r.portrait&&a.headwear==='shemagh'?clothPattern(a,id):'')+g('action',dessin)+'</svg>'
}
