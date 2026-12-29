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
function etoileAA(x,y,k=1){
 return tr(g('etoile',p('M0 -56L17 -18L58 -14L28 14L36 55L0 34L-36 55L-28 14L-58 -14L-17 -18Z',gold,7)),x,y,k)
}

// Version 43.12ab • repères de la version 43.12aa approuvée.
// L’échelle s’applique à la personne entière, y compris aux doigts et au poignet.
const jean='#374d69', acier='#a5bed4', boise='#edac59', vertOK='#008455'
function signeOK(x,y,k=1){
 return tr(g('accord',l('M-44 -3L-12 28L45 -32',19,vertOK)),x,y,k)
}
function gestesAB(a,id){
 const {skin:f,clothes:c}=a.colors,long=mancheLongue(a)
 const h=head(a,id,200,139,.94,'mealSmile',false,'',-2)
 const buste=g('buste',p('M102 376L113 288Q123 224 175 223H225Q277 224 287 288L298 376Z',c,6.6)+col435(a,200,223,.94))
 const contourMain='M39 234L24 207L11 187C7 179 15 174 21 181L35 196L17 160C14 152 24 147 29 155L46 186L35 144C33 135 44 133 47 141L59 181L56 148C56 140 68 139 69 148L74 195L84 182C90 175 99 181 95 189L82 214Q80 220 73 230'
 const plis='M74 195Q62 201 62 212M35 196L39 201M46 186L48 192M59 181L60 188'
 const bras=long?'L79 249L41 254Z':'L86 291L113 254L143 286L105 339Q85 362 66 350C47 339 46 298 39 234Z'
 const peau=g('paume-et-avant-bras',p(contourMain+bras,f,6.2)+l(plis,3.8)+(long?'':ombre(a,'M48 281Q66 373 113 318Q94 354 73 349Q57 346 48 281Z')+l('M86 291L88 303',4.4)))
 const manche=long?'M176 223Q120 220 85 284L75 224Q50 224 34 233C42 313 43 344 67 354Q89 364 112 338L137 302L143 274':'M176 223Q125 220 96 267Q123 274 137 301L146 273'
 const chemise=g('manche',contour(manche,c,long?'M37 247Q52 238 78 238M85 284L87 297':'','',6.6))
 const traits=g('mouvement',l('M26 128Q10 116 9 96M45 116Q30 103 29 87',6.9,azur))
 return h.back+buste+doubleP(peau+chemise)+h.main+doubleP(traits)
}
function avisAB(a,id){
 const b=g('bulle-de-parole',p('M234 130C207 120 190 102 190 79C190 36 226 15 286 15C349 15 389 38 389 79C389 122 346 142 286 142L268 140L215 179Z',white,7.4))
 return tr(surCoeurAA(a,id,'right','happy5'),-50,80,.8)+b
}
function avisDeuxAB(a,id){
 const b=partenaireAA(a)
 const tete=tr(simpleZ(a,id,'right','happy5'),-28,132,.64)+tr(simpleZ(b,id+'b','left','parle6b'),172,132,.64)
 const bal='M118 107H55Q17 107 17 70V48Q17 12 55 12H143Q180 12 180 49V70Q180 106 149 107L158 129Z'
 const bulle=g('bulle',p(bal,white,6.5))
 const signe='M-22 26Q-8 34 14 33Q23 33 23 24Q30 22 29 14Q35 10 32 3Q40 -3 34 -11Q31 -15 23 -15H8L12 -29C15 -43 2 -47 -3 -37Q-11 -19 -22 -13Z'
 const pouce=(x,y,r,c)=>tr(g('pouce',p(signe,c,4.6)+box(-39,-13,17,44,4,c,4.6)),x,y,.91,r)
 return tete+doubleP(bulle)+pouce(97,62,0,'#47c693')+pouce(302,57,180,'#ff7965')
}

// Partenaire. Chaque poignet rejoint son propre côté de la poignée de main.
function piecesAB(){
 const fond=box(127,17,146,85,10,azur,0)
 const gauche='M200 17V46C173 28 160 45 160 60C160 78 179 90 200 73V102H137Q127 102 127 92V27Q127 17 137 17Z'
 return g('puzzle',fond+p(gauche,gold,6.4)+box(127,17,146,85,10,none,6.8))
}
function demiAB(a,id,op=false,expression='mealSmile'){
 const h=head(a,id,95,182,.73,expression,false,op?'left':'right',op?3:-3)
 const c=a.colors.clothes,f=a.colors.skin,long=mancheLongue(a)
 const buste=g('buste',p('M49 373L56 280Q60 248 78 246H112Q151 246 155 302L158 373Z',c,6.3))
 const repos=g('bras-au-repos',(long?'':p('M22 290Q13 331 14 373H54L62 296Z',f,5.7))+
  contour(long?'M77 246Q14 249 13 373H54L63 291':'M77 246Q26 248 19 310Q39 307 59 314L65 289',c,long?'M14 358L55 360':'','',6.1))
 const corps=buste+repos+col435(a,95,246,.71)
 if(!op)return {back:h.back+corps,head:h.main}
 const ami=head(a,id,305,182,.73,expression,false,'left',3)
 return {back:ami.back+mirrorP(corps),head:ami.main}
}
function poigneeAB(a){
 const c=a.colors.clothes,f=a.colors.skin,long=mancheLongue(a)
 const d='M179 292L157 306L146 272L120 285C121 329 141 361 167 343L197 320Z'
 const bras=g('bras',p(d,f,5.8)+l('M157 306L151 312',3.9))
 const manche=long?'M113 246Q144 246 158 304L179 289Q194 302 199 320L166 345Q137 364 122 302L120 286':'M112 246Q146 245 157 291Q136 294 122 306L119 286'
 return (long?'':bras)+g('manche',contour(manche,c,long?'M169 296Q185 310 188 327M158 304L151 310':'','',5.9))
}
function lienAB(a,b){
 const f=a.colors.skin,k=b.colors.skin
 const gauche='M176 294L189 286Q195 282 206 288L225 302Q233 308 227 313Q228 320 222 321Q220 327 214 326Q209 331 203 328L193 322'
 const droite='M224 294L209 285Q202 282 196 287L186 294C180 299 186 306 192 303L201 298L222 315Q227 317 231 313L234 310'
 return g('poignee-de-main',contour(gauche,f,'M221 321L211 313M214 326L204 318','',5)+contour(droite,k,'','',5))
}
function binomeAB(a,id){
 const b=partenaireAA(a),x=demiAB(a,id),y=demiAB(b,id+'b',true)
 return tr(x.back+y.back+poigneeAB(a)+mirrorP(poigneeAB(b))+x.head+y.head+lienAB(a,b),0,12)+tr(piecesAB(),24,0,.88)
}
function equipierAB(a,id,op=false){
 const c=a.colors.clothes,f=a.colors.skin,long=mancheLongue(a)
 const h=head(a,id,op?292:108,158,.81,'happy5',false,'',op?4:-4)
 const d='M49 357L52 273L57 253Q61 241 85 229H132C169 230 189 250 201 295V357Z'
 const bras=long?'M86 229Q19 232 11 357H52L58 280':'M86 229C48 230 28 254 20 291Q40 287 60 297L66 270'
 const cote=(long?'':p('M24 270Q10 314 11 357H52L63 278Z',f,6.1))+contour(bras,c,long?'M14 339L52 341':'','',6.3)
 const base=path(d,c,0)+l('M84 229H132C169 230 189 250 201 295V357H49',6.5)+cote+l('M169 297L174 357',5.2)+col435({...a,outfit:long?'long':'short'},108,229,.84)+etoileAA(112,302,.55)
 return h.back+(op?mirrorP(base):base)+h.main
}
function equipeAB(a,id){
 const pr=partenaireAA(a)
 let b=pr.isNeutral?{...a,colors:{...a.colors,clothes:a.colors.clothes}}:{...pr,colors:{...pr.colors,clothes:a.colors.clothes},outfit:mancheLongue(a)?'long':'short'}
 return equipierAB(a,id)+equipierAB(b,id+'b',true)
}

// La main supérieure soutient l’autre au poignet. Les doigts repliés reviennent au premier plan.
function mainAideAB(a){
 const b=partenaireAA(a),f=a.colors.skin,k=b.colors.skin
 const bas='M-194 -57C-156 -55 -106 -38 -65 -34L-19 -35Q-5 -28 26 -38L78 -54Q105 -53 103 -30L88 20C83 28 56 30 23 34L-36 30L-67 31L-195 56'
 const haut='M194 -57Q133 -53 79 -42L42 -39Q25 -41 0 -32L-25 -30L-46 -22L-78 -14Q-91 -13 -91 3L-86 16Q-86 23 -75 25L-51 31Q-28 48 3 51Q29 53 56 42L195 56'
 const forme=g('avant-bras-soutenu',contour(bas,k,'','',7.2))
 const aide=g('main-qui-soutient',contour(haut,f,'','',7.2))
 const doigts='M6 -36L8 -46C10 -65 32 -68 35 -49C36 -68 59 -67 61 -51C64 -65 85 -61 85 -47C96 -54 108 -45 106 -34L102 -20C99 -7 82 -9 80 -19C78 -3 58 -3 56 -17C53 -1 33 -2 31 -16C28 -2 5 -7 5 -20Z'
 const prise=g('prise-au-poignet',p(doigts,k,6.7)+l('M35 -49L31 -16M61 -51L56 -17M85 -47L80 -19',4.7))
 const retour='M-50 30L-82 38C-98 41 -104 29 -101 20C-113 14 -113 -1 -103 -7C-109 -20 -103 -32 -89 -34C-91 -45 -77 -52 -66 -49L-21 -42Q-5 -40 12 -35'
 const doigtsDessous='M-101 20L-55 14M-103 -7L-56 -9M-89 -34L-50 -27'
 const pmain=g('doigts-replies',contour(retour,f,doigtsDessous,'',6.6))
 const manche=(a,r)=>tr(g('poignet',contour('M-205 -65L-143 -62Q-158 -1 -143 62L-205 65Q-232 0 -205 -65Z',a.colors.clothes,'M-164 -63Q-179 2 -164 63','',7.4)),0,0,1,r)
 return tr(forme+aide+pmain+prise+manche(b,0)+manche(a,180),200,200,1,-43)+g('aide',tr(p('M-17 42V-3H-39L0 -46L39 -3H17V42Z',azur,7),77,90,1))
}

function paquetAB(){
 const plan=g('carton',box(124,205,152,112,6,boise,6.3)+path('M128 302H272V311Q272 314 269 314H131Q128 314 128 311Z','#d99043',0)+
 p('M181 205H219V245L210 240L200 245L191 240L181 245Z','#ffe1ab',4.7)+l('M220 283H254M230 295H254',4.4,'#95592e'))
 return plan
}
function porteurAB(a,id,op=false){
 const c=a.colors.clothes,f=a.colors.skin,long=mancheLongue(a)
 const h=head(a,id,op?310:90,122,.76,'mealSmile',false,op?'left':'right',op?3:-3)
 const buste=contour('M22 363L23 248Q26 201 71 189H107Q148 190 159 244L162 363Z',c,'','',6.2)+col435(a,90,190,.76)
 const peau='M18 253Q8 286 17 315C27 346 54 348 77 342L120 329Q137 331 153 326L165 322Q173 319 170 312L167 306Q171 300 167 295Q169 287 160 286L143 290C151 281 141 274 134 280L113 299L59 306L61 253Z'
 const paume='M108 300L113 299L134 280C142 274 151 281 143 290L160 286Q169 287 167 295Q171 300 167 306L170 312Q173 319 165 322L153 326Q137 331 120 329L112 332'
 const plis='M143 290L135 292M167 295L149 299M167 306L151 310M170 314L155 318'
 const main=g('main-sous-le-carton',long?contour(paume,f,plis,'',5.45):
  p(peau,f,5.65)+l(plis,3.25)+l('M59 306L48 308',4.1)+ombre(a,'M20 314Q38 344 110 325L119 326L74 340Q32 350 20 314Z'))
 const d=long?'M71 189C16 195 4 248 14 310Q21 354 70 345L122 332L113 295L60 303L66 241':'M71 189Q21 194 13 263Q39 258 61 270L68 237'
 const manche=g('manche',contour(d,c,long?'M101 297L109 335M60 303L49 305':'','',6.2))
 return {back:h.back+(op?mirrorP(buste):buste)+h.main,arm:op?mirrorP(main+manche):main+manche}
}
function cartonAB(a,id){
 const b=partenaireAA(a),x=porteurAB(a,id),y=porteurAB(b,id+'b',true)
 return x.back+y.back+paquetAB()+x.arm+y.arm
}
function accordAB(a,id){
 const h=head(a,id,200,133,.985,'mealSmile',false,'down',5)
 const personne=tr(h.back+busteP(a)+h.main,-13,42,.89)
 const mouvement=g('hochement',l('M46 183Q27 168 30 147M33 201Q7 184 10 153',6.9,azur))
 return personne+mouvement+signeOK(332,88,1.02)
}
function accepterAB(a,id){
 const {clothes:c,skin:f}=a.colors,b=partenaireAA(a),long=mancheLongue(a)
 const visage=head(a,id,116,136,.93,'mealSmile',false,'right',3)
 const buste=g('buste',p('M27 374L28 279Q24 228 91 218H141Q204 223 206 282L210 374Z',c,6.6)+
  col435(a,116,219,.92)+l('M178 324L182 374',5.4))
 const don=g('main-qui-propose',contour('M390 260L357 254L327 239L283 259L268 295Q270 316 298 316Q331 319 357 299L390 307',b.colors.skin,'','',6.2))
 const pouce=g('main-qui-propose-pouce',contour('M360 255Q337 237 320 237L299 241C288 244 289 257 300 258L319 258Q325 268 337 271',b.colors.skin,'','',5.8)+contour('M319 283L300 294L271 296C258 298 259 309 268 311L292 315',b.colors.skin,'','',5.7))
 const ballon=g('balle',pastille(268,231,65,red,7))
 const bras='M36 275Q36 315 55 342Q73 365 114 349L192 311L220 309Q237 307 249 297L255 291Q260 284 254 280Q258 273 251 269Q254 260 244 258L221 264L227 254C232 245 220 240 214 247L183 273L94 302L90 263Z'
 const main='M175 276L183 273L214 247C220 240 232 245 227 254L221 264L244 258Q254 260 251 269Q258 273 254 280Q260 284 255 291L249 297Q237 307 220 309L192 311L180 316'
 const plis='M221 264L210 268M251 269L227 276M254 280L233 287M255 291L236 297'
 const mainQuiPrend=g('prendre-la-balle',long?contour(main,f,plis,'',6):p(bras,f,6.35)+l(plis,3.8)+l('M94 302L81 307',4.8)+ombre(a,'M44 312Q73 366 181 310L191 309L109 347Q56 366 44 312Z'))
 const manche=long?'M91 218C30 224 14 282 42 333Q59 371 110 354L198 312L181 268L94 298L84 257':'M91 218Q32 222 24 291Q61 279 97 291L89 258'
 const habit=g('manche',contour(manche,c,long?'M168 273L184 318M94 298L79 303':'','',6.7))
 return visage.back+buste+don+visage.main+ballon+pouce+mainQuiPrend+habit+signeOK(310,84,.89)
}

// Aide au déplacement. Le dossier, l’assise, les deux appuis et la roue
// ont des points fixes, indépendants du profil choisi pour l’accompagnant.
function roueAB(){
 const rayons=Array.from({length:6},(_,i)=>tr(l('M-58 0H58',3.2,jean),222,306,1,30*i)).join('')
 return g('roue',dot(222,306,70,acier,6.7)+dot(222,306,57,white,5.5)+rayons+dot(222,306,11,acier,5.4))
}
function chaiseAB(){
 return g('fauteuil',
  pipe('M138 149H163Q170 150 171 158L188 258H294L317 338V355',jean,9,4.4)+
  p('M171 161L198 158L215 241H185Z',teal,5.6)+
  box(184,242,128,18,6,teal,5.7)+pipe('M266 253L328 345H385',jean,8,4.1)+
  dot(316,359,17,jean,5)+dot(316,359,7,acier,3.8))
}
function assiseAB(b,id){
 const {skin:f,clothes:c,pants:d}=b.colors
 const h=head(b,id,232,105,.49,'mealSmile',false,'right',0,true)
 const jambes=g('jambes',
  p('M219 210L307 213Q326 214 333 235L357 311L327 318L297 244H231Z',shade(d,.79),5.8)+
  p('M326 311L357 306L366 315L381 318Q393 322 390 334H332Z',white,5.1)+
  p('M198 206L252 207L298 217Q311 221 315 237L337 314L306 321L281 247H223Q190 247 198 206Z',d,5.9)+
  p('M306 313L336 307L346 317L361 323Q370 326 367 338H311Z',white,5.1)+l('M319 328H361M338 318L332 322',3.2))
 const corps=g('personne-assise',p('M195 219L191 177Q193 150 218 145H245Q261 146 268 165L274 217Z',c,5.7)+col435(b,232,146,.49))
 const bras=g('bras-sur-les-genoux',p('M199 177L205 207Q209 222 228 221L267 217L284 222Q290 224 294 220Q299 222 302 217Q307 212 300 207L287 200Q278 197 267 200L226 199L222 175Z',f,5.45)+
 l('M226 199L219 199M291 210L302 217M283 214L294 220',3.15)+
 p('M194 185Q192 159 207 155Q222 151 225 172L228 183Q209 181 194 189Z',c,0)+l('M194 186Q192 162 204 157M222 161Q226 166 228 183Q210 181 194 186',5.4))
 return h.back+jambes+corps+h.main+bras
}
function accompagnantAB(a,id){
 const {skin:f,clothes:c,pants:d}=a.colors,long=mancheLongue(a)
 const h=head(a,id,83,70,.53,'mealSmile',false,'right',4,true)
 const pieds=g('pas',p('M57 211L106 212L112 268L133 348L101 355L68 273Z',shade(d,.82),6.1)+
  p('M132 342L144 354L149 357Q157 361 152 374H106L100 349Z',white,5.7)+l('M113 365H152M133 353L126 357',3.05)+
  p('M39 200L102 208L79 280L37 346L9 331L44 266Z',d,6.2)+
  p('M12 326L42 340L43 354L54 366Q57 373 50 378L1 356Z',white,5.7)+l('M9 349L53 369M31 349L40 350',3.2))
 const corps=g('accompagnant',p('M34 217L40 153Q42 118 70 115L95 114Q116 117 115 153L108 218Z',c,6)+col435(a,82,115,.53))
 const prise='M135 153L137 146Q140 139 149 140L156 142Q162 144 160 152L158 158Q154 163 149 160Q142 162 136 168'
 const trajet=long?'L124 177L113 162Z':'L97 192Q80 204 68 187L48 153L71 140L91 169L135 153Z'
 const main=g('prise',p(prise+trajet,f,5.3)+l('M149 160L151 152M142 162L144 152',3.15)+(long?'':l('M91 169L86 172',3.55)))
 const chemise=long?'M68 115C41 118 35 147 57 174L71 193Q79 205 99 194L141 169L134 147L92 166L72 138':'M68 115Q39 122 47 148L56 169Q66 157 84 152L72 134'
 const haut=g('manche',contour(chemise,c,long?'M124 152L132 174M92 166L85 170':'','',5.7))
 return h.back+pieds+corps+h.main+main+haut
}
function fauteuilAB(a,id){
 const b=partenaireAA(a)
 return chaiseAB()+assiseAB(b,id+'b')+roueAB()+accompagnantAB(a,id)
}
// FIN_DESSINS
export const items=[
 {code:'1A',slug:'geste-mains',mot:'geste',concept:'n11.gesture',scene:'Les mains en mouvement',ref:291,preset:'shemagh',skin:true,portrait:true},
 {code:'2A',slug:'avis-personnel',mot:'avis',concept:'n11.opinion',scene:'Donner son avis',ref:293,preset:'child',skin:true,portrait:true},
 {code:'2B',slug:'avis-differents',mot:'avis',concept:'n11.opinion',scene:'Deux avis différents',ref:293,preset:'woman',skin:true,portrait:true,ajout:true},
 {code:'3A',slug:'partenaire-binome',mot:'partenaire',concept:'n11.partner',scene:'En binôme',ref:295,preset:'hijab',skin:true,portrait:true},
 {code:'3B',slug:'partenaire-equipe',mot:'partenaire',concept:'n11.partner',scene:'Dans la même équipe',ref:295,preset:'pony',skin:true,portrait:true,ajout:true},
 {code:'4A',slug:'aider-main',mot:'aider',concept:'n11.help',scene:'Aider à se relever',ref:297,preset:'ghutra',skin:true},
 {code:'4B',slug:'aider-porter',mot:'aider',concept:'n11.help',scene:'Porter ensemble',ref:299,preset:'woman',skin:true,portrait:true},
 {code:'4C',slug:'aider-fauteuil',mot:'aider',concept:'n11.help',scene:'Aider à se déplacer',ref:301,preset:'woman',skin:true,portrait:true},
 {code:'5A',slug:'accepter-accord',mot:'accepter',concept:'n11.accept',scene:'Donner son accord',ref:303,preset:'pony',skin:true,portrait:true},
 {code:'5B',slug:'accepter-balle',mot:'accepter',concept:'n11.accept',scene:'Accepter la balle',ref:305,preset:'school',skin:true,portrait:true}
]
export function dessiner4312ab(code,profil={},instance='dalt'){
 const r=items.find(t=>t.code===code)
 if(!r)throw Error('Geste inconnu')
 const a=profil.neutral?{...avatar(),isNeutral:true,colors:{...defaultColors,skin:white,clothes:aqua}}:typeof profil==='string'?initialAvatar(profil):Object.keys(profil).length?avatar(profil):initialAvatar(r.preset)
 const id='dalt4312ab'+code+String(instance).replace(/[^a-z0-9_-]/ig,'')
 const vues={'1A':()=>gestesAB(a,id),'2A':()=>avisAB(a,id),'2B':()=>avisDeuxAB(a,id),'3A':()=>binomeAB(a,id),'3B':()=>equipeAB(a,id),'4A':()=>mainAideAB(a,id),'4B':()=>cartonAB(a,id),'4C':()=>fauteuilAB(a,id),'5A':()=>accordAB(a,id),'5B':()=>accepterAB(a,id)}
 const dessin=vues[code]()
 return '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-12 -12 424 424" stroke-linecap="round" stroke-linejoin="round" role="img" data-pose="'+r.concept+'" data-revision="43.12ab" data-essai="'+code[1]+'" data-etat="valide"><title>'+xml(r.mot+' — '+r.scene)+'</title>'+(r.portrait&&a.headwear==='shemagh'?clothPattern(a,id):'')+g('action',dessin)+'</svg>'
}
