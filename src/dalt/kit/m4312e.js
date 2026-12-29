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
 const x=0,gx=turn?3.7:gaze==='right'?3.7:gaze==='left'?-4.3:0,gy=gaze==='left'?4:gaze==='down'?(turn?4.8:6.6):gaze==='up'?-2.2:1;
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
  f+=exp==='las6'?line('M'+(i-15)+' -1l30 4',6)+dot(i,5,7.7):['mal8','tire6','baille6','weary5','rest5','tasty','thanks'].includes(exp)?line('M'+(i-13)+' 0q13 14 26 0',6):exp==='terrified'?oval(i,0,16,19,white,4.3)+dot(i,0,7.5):dot(i+(gaze==='left'?-8:0),gaze==='down'?6:gaze==='left'?5:0,10);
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




function profilMarche(a,id){
 const {isNeutral:n,headwear:h,hairStyle:k,colors:{skin:f,hair:c,cover:co}}=a
 const voile=h==='hijab',gh=h==='shemagh'||h==='ghutra',wax=h==='shemagh'?'url(#'+id+')':co
 const bas='Q78 33 74 52Q70 74 40 79'
 const peauProfil='M-70 36C-106 -54 -42 -103 16 -89Q63 -78 74 -40C78 -24 73 -14 78 -5L84 6Q91 17 76 20'+bas+'Q-37 91 -70 36Z'
 const symbole='M-87 0a87 87 0 1 0 174 0a87 87 0 1 0 -174 0Z'
 const forme=contour(n?symbole:peauProfil,f,'',ombre(a,'M-66 33Q-8 95 63 65Q41 86 -7 75Q-49 63 -66 33Z',f,.85),7.5)
 let ar='',coif='',oreille='',lunettes='',barbe=''
 if(!n){
  if(voile){
   ar=p('M-85 -15L-83 35L-111 101Q-34 136 47 98L36 46Z',co,7)
   coif=p('M-86 52C-130 -53 -44 -132 35 -94Q75 -76 76 -28Q48 -67 12 -50C-45 -24 -27 77 57 76L73 93Q41 116 -13 111L-99 86Z',co,7)+l('M-54 41Q-20 94 29 94M-23 -45Q9 -76 43 -61',5,shade(co,.58))
  }else if(gh){
   ar=p('M-88 0L-78 56L-101 96Q-74 117 -22 104L-18 46Z',wax,7)
   coif=p('M-101 67C-98 12 -125 -82 -38 -99Q52 -113 77 -41C24 -70 -22 -34 -30 15L-37 97Q-89 97 -103 80Z',wax,7)
   if(a.agal)coif+=pipe('M-88 -51Q-24 -87 55 -71','#282d3a',10,3.5)+pipe('M-94 -38Q-35 -69 65 -58','#282d3a',10,3.5)
   coif+=l('M-59 75Q-64 33 -54 10',4.5,shade(co,.56))
  }else{
   if(k==='long')ar=p('M-80 -22C-92 15 -72 83 -105 104Q-42 141 13 95L-9 2Z',c,7.3)
   if(k==='bob')ar=p('M-84 -19Q-102 21 -94 32C-113 57 -92 88 -76 87Q-51 108 -21 87L-11 -10Z',c,7.3)
   if(k==='pony')ar=p('M-60 -54Q-113 -86 -105 -18Q-99 33 -115 41Q-89 56 -65 32Z',c,7)+pipe('M-72 -48L-83 -22',gold,10,3)
   if(k!=='bald'){
    let d='M-46 58C-103 29 -107 -47 -59 -84C-22 -113 54 -107 75 -39Q56 -43 42 -59Q22 -31 -12 -25L-23 5L-48 36Z'
    if(k==='crop')d='M-48 57C-102 18 -98 -54 -54 -81Q16 -123 66 -52Q4 -64 -18 -21L-23 7L-45 19Z'
    if(k==='short')d='M-46 54Q-86 33 -88 -4L-98 -9L-88 -30Q-97 -49 -69 -67L-77 -82L-57 -82Q-41 -102 -17 -95L-9 -104L3 -96Q39 -99 59 -70L75 -68L68 -59L77 -39Q50 -43 39 -56L42 -42L15 -50Q7 -31 -10 -26L-19 6L-45 17Z'
    if(k==='coils')d='M-46 52Q-69 63 -78 37Q-98 34 -90 13Q-107 -3 -92 -21Q-107 -44 -84 -54Q-83 -80 -59 -79Q-52 -103 -27 -95Q-7 -116 15 -99Q43 -105 50 -83Q75 -83 72 -62Q91 -39 66 -33Q46 -29 42 -44Q29 -28 11 -39Q4 -18 -14 -23Q-11 -6 -23 1L-39 16Z'
    coif=p(d,c,7)
    if(['long','bob','side','pony'].includes(k))coif+=l('M-58 -25C-32 -24 -13 -39 5 -57Q26 -76 43 -69',5,shade(c,.56))
   }
   if(h==='kufi')coif+=p('M-87 -22L-90 -67Q-30 -114 46 -87L69 -49Q-7 -65 -87 -22Z',co,7)+l('M-78 -47l12 -17 12 5 10 -14 13 7 10 -13 13 8 12 -12 10 11 12 -10 13 13',3.8,shade(co,.57))
   oreille=p('M-18 15C-44 -14 -65 21 -47 38Q-35 51 -22 40',f,6.4)+l('M-39 19Q-30 18 -28 27',4.4)
  }
  if(!voile&&['short','full'].includes(a.beard))barbe=p('M-20 15Q-2 45 22 47Q41 24 71 29Q47 34 49 48Q54 64 74 55Q69 '+(a.beard==='full'?'96 20 94':'83 20 82')+'Q-28 78 -20 15Z',c,5)
  if(a.beard==='moustache')barbe=p('M31 43Q48 21 70 29L69 34Z',c,4.6)
  if(a.glasses!=='none')lunettes=l('M-24 10L11 0M68 1L78 1',5.5)+(a.glasses==='round'?oval(40,0,27,24,none,5.6):box(13,-21,55,42,10,none,5.3))
 }
 const oeil=n?dot(44,0,10):oval(41,1,16,19,white,0)+l('M25 0C26 -22 54 -23 57 0',4.8)+oval(46,3,10.2,13,a.colors.eyes,2.4)+dot(47,3,6,ink)+dot(43,-2,3.2,white)
 const regard=l('M23 -28Q38 -39 54 -29',6)+oeil
 const sourire=n?l('M28 37Q44 52 61 37',6):l('M41 37Q51 49 66 38',6)
 return {arriere:g('chevelure',ar),face:g('head',g('skin',forme)+g('coiffure',coif)+g('oreille',oreille)+g('barbe',barbe)+g('expression',regard+sourire)+g('lunettes',lunettes))}
}
function epaules(a,x,y,largeur){
 const {clothes:c}=a.colors
 const haut=contour('M-105 122Q-105 10 -25 0H25Q105 10 105 122Z',c,'M-62 122L-58 73M62 122L58 73','',7.3)
 return tr(g('buste',haut+col435(a,0,0,1)),x,y,largeur/210,0,(383-y)/122)
}

function saisie(f,livre=false){
 const paume=peau('M40 313L93 252C110 226 101 218 113 171C118 152 123 129 152 116L235 79L303 111L338 161L307 225L240 280Q213 307 188 309Q166 311 146 338L119 382Q74 361 40 313Z',f,
 '',
 'M68 342L115 288C133 273 164 276 197 255L255 226L274 254C243 284 229 300 183 306Q155 310 116 378Z',7.3)
 const objet=livre?livreDansLaMain():g('balle',dot(246,151,105,red,7.4)+l('M270 77Q290 83 302 96',12,white))
 const pouce=peau('M106.2 208Q111 157 127 135Q141 114 162 105L213 81C242 68 263 98 234 116Q222 125 196 139Q180 153 175 174Q171 199 160.7 212',f,
 'M196 139Q177 140 164 156','M166 162Q162 181 157 208Q169 199 174 170Q178 152 190 144Z',7)
 const doigts=peau('M350 116C377 116 388 148 367 160Q380 184 353 201Q355 227 322 238Q317 266 290 267Q279 267 266 261L248 254C227 244 240 216 261 223L272 227C250 213 261 188 282 192L294 195C274 181 285 153 306 155L319 156C292 152 296 117 318 116Z',f,
 'M367 160Q358 154 345 155L319 156M353 201Q344 207 326 202L294 195M322 238Q313 242 301 237L272 227',
 'M242 235Q296 276 310 234Q341 229 342 199Q365 179 352 154Q369 139 359 121Q386 136 365 159Q378 184 350 199Q352 227 319 236Q310 276 267 258L249 251Q240 246 242 235Z',6.5)
 return g('paume',paume)+objet+g('pouce',pouce)+g('doigts',doigts)
}



// La découpe de la manche suit le bras. La main fait partie du contour du poignet.
function debout(v,id){
 const {skin:f,clothes:c,pants:t}=v.colors,lg=mancheLongue(v)
 const petit=v.age==='child'&&!v.isNeutral
 const y=petit?171:v.age==='teen'&&!v.isNeutral?149:132
 const s=petit?.84:.91
 const h=head(v,id,324,y-(petit?56:55),petit?.60:.68,'smile',false,'left',0,true)
 const jambe=contour('M-41 0H41L45 115H8L0 28L-8 115H-45Z',t,'M0 16L0 30',ombre(v,'M-40 0H40V24Q2 32 -40 22Z',t,.76),6.1)
 const pied=p('M-45 110H-7L-6 135H-61Q-62 118 -48 115Z',white,5.8)+l('M-60 127H-8',3.2)
 const bas=tr(g('jambes',jambe+pied+tr(pied,0,0,-1,0,1)),324,y+117*s,s,0,(384-y-117*s)/135)
 const doigts='Q-45 111 -41 119L-38 130C-35 140 -43 144 -49 135L-48 145C-48 151 -53 155 -58 152Q-64 155 -69 148Q-76 141 -74 117'
 const main=lg?peau('M-74 100L-46 101'+doigts+'Z',f,'M-49 135L-51 127M-58 152L-60 139','',5.7):peau('M-42 52L-46 104'+doigts+'Q-76 76 -62 44Z',f,'M-49 135L-51 127M-58 152L-60 139','',5.7)
 const bord=lg?'Q-76 49 -77 107L-43 110L-39 49':'Q-66 32 -71 60L-38 67'
 const torse='M-18 0C-40 4 -57 14 -62 29'+bord+'L-42 122Q0 128 42 122L38 67'+(lg?'L40 110L76 107Q78 27 51 16':'L71 60Q64 29 51 16')+'Q39 5 18 0Z'
 const vetement=contour(torse,c,(lg?'M-45 98L-76 95M42 98L76 95M36 50L38 70':'M-37 53L-38 67M37 53L38 67'),ombre(v,'M-38 100Q-2 122 39 95L40 120Q-1 126 -40 120Z',c,.81),6.4)
 const buste=tr(g('attente',main+tr(main,0,0,-1,0,1)+vetement+col435(v,0,1,.66)),324,y,s)
 return h.back+bas+buste+h.main
}
function livreFerme(){
 return g('livre',p('M138 139H228V222H138Q126 222 126 207V154Q126 139 138 139Z','#ca3732',5.6)+
 p('M139 195H224V216H139C124 215 124 196 139 195Z','#fffbeb',4.3)+
 p('M126 206V150Q126 135 139 135H229V195H139Q128 195 126 206Z',red,5.4)+
 l('M141 140V190',3.6,'#aa332e')+l('M158 153H210M163 165H189',5.2,white)+
 p('M195 199H206V219L200 214L195 219Z','#46b2ed',3.8))
}


function enMarche(v,b,id,livre){
 const {clothes:c,pants:t,skin:f}=v.colors,lg=mancheLongue(v),enfant=!v.isNeutral&&v.age==='child'
 const pas1=contour('M51 234L45 287L21 334L51 354L87 305Q93 299 95 292L111 234Z',shade(t,.82),'','',6.3)
 const pas2=contour('M56 244L113 313L138 369L176 354L148 290Q141 278 121 240Z',t,'',ombre(v,'M62 242L113 308L139 366L148 362L125 302L87 239Z',t,.77),6.3)
 const pied=p('M-19 -5L18 -6Q21 0 36 4Q49 6 50 22H-20Z',white,5.8)+l('M-19 14H49M19 -4L15 3M28 1L25 6',3.6)
 const jambes=g('marche',pas1+tr(pied,37,339,1,37)+pas2+tr(pied,154,361,1,-12))
 const y=132
 const h=profilMarche(v,id)
 const sz=v.isNeutral?.62:enfant?.68:.59
 const haut=s=>tr(s,87,y-55,sz,0)
 const buste=contour('M42 246C44 202 35 146 67 133L94 132Q132 141 124 247Q82 257 42 246Z',c,'',ombre(v,'M46 213Q74 240 122 228L122 245Q75 255 44 244Z',c,.8),6.6)
 const col=col435(v,82,132,.62)
 const fond=contour('M99 143Q113 135 131 167L151 191L194 199L196 227H146Q135 224 116 207Z',lg?c:f,'','',5.4)
 const autre=livre?
 peau('M213 223Q223 219 223 205L223 193C223 184 234 184 235 194Q239 213 231 222Q222 233 203 232L173 232L171 222Z',f,'M234 203L231 211','',5.3):
 peau('M158 208Q199 231 218 205L227 189Q234 180 239 192Q241 195 238 200C240 213 225 234 197 233L159 232Z',f,'M238 200L231 208M234 215L225 221','',5.4)
 const chose=livre?livreFerme():pastille(182,177,51,red,6.5)
 const prise='L132 204Q141 203 146 194L152 182C156 174 165 177 163 187L161 195L176 192C185 190 189 196 184 201Q192 207 185 212Q189 218 179 222Q178 229 168 230L149 233Q143 234 133 232'
 const plis='M161 195L156 198M184 201L169 204M185 212L170 214M179 222L167 223'
 const court=peau('M87 176L93 201Q94 206 99 206'+prise+'L89 236Q74 237 65 224Q58 214 51 184Z',f,plis,'M59 207Q66 218 93 223L143 220Q162 226 180 218Q177 230 137 229L89 233Q70 235 59 207Z',5.8)+
 contour('M71 133Q36 137 45 178L49 195L92 185L85 161',c,'',ombre(v,'M46 166Q53 187 85 170L89 184L51 193Z',c,.82),6.3)
 const long=peau('M119 206'+prise+'L120 232Z',f,plis,'',5.6)+contour('M71 133Q39 139 45 175Q52 217 70 230Q77 237 96 236L138 233L135 202L100 205Q95 205 93 197L84 162',c,'M124 204L126 232',ombre(v,'M53 195Q68 222 100 221L134 219L135 231L84 234Q62 227 53 195Z',c,.81),6.3)
 const corps=haut(h.arriere)+jambes+fond+g('haut',buste)+chose+g('main-arriere',autre)+g('bras',lg?long:court)+col+haut(h.face)
 const hgt=enfant?.90:1
 return tr(corps,enfant?9:0,384*(1-hgt),hgt)+debout(b,id+'-d')+g('direction',fleche(b.hairStyle==='pony'&&b.headwear==='none'?194:198,enfant?85:69,0,b.hairStyle==='pony'&&b.headwear==='none'?.82:.88))
}

function livreDansLaMain(){
 return g('livre',p('M130 91Q130 76 144 73L338 47L346 237L165 267Q130 270 130 248Z','#b93731',7)+
  p('M155 211L330 186L334 228L156 256Q133 258 133 236Q133 215 155 211Z','#fffae8',5.2)+
  l('M162 233L268 217',4.1,'#b18b5f')+
  p('M130 233V82Q130 61 151 57L342 33L342 194L156 221Q136 223 130 233Z',red,7)+
  l('M167 59V215',4.4,'#ac302d')+l('M206 112L290 100M206 140L261 132',10,white)+
  p('M187 218L215 214V279L201 267L187 283Z',blue,5.1))
}

function proche(a,b,id,livre){
 const h=head(b,id+'-d',305,117,.77,'smile',false,'left',3)
 const visage=h.back+tr(epaules(b,276,282,226),106.28,-15,.72)+h.main
 const objet=tr(saisie(a.colors.skin,livre),-18,154,.60)
 return visage+objet+g('direction',fleche(121,111,-19,1.15))
}

function apporterValide(v='A',livre=false,profil,autre,instance='dalt',titre='apporter'){
 if(!/^[a-zA-Z][a-zA-Z0-9_-]{0,75}$/.test(instance))throw Error('Identifiant incorrect')
 const neutre=profil==='neutre'
 const perso=(pr,df,col)=>neutre?{...avatar({colors:{skin:white,clothes:col}}),isNeutral:true}:typeof pr==='string'?initialAvatar(pr):pr?avatar(pr):initialAvatar(df)
 const a=perso(profil,'teen',aqua),b=perso(autre,'child',gold)
 const id=instance+'-coiffe', defs=(k,i)=>k.headwear==='shemagh'?clothPattern(k,i):''
 if(v!=='A'&&v!=='B')throw Error('Essai inconnu')
 const dessin=(v==='A'?defs(a,id):'')+defs(b,id+'-d')+(v==='A'?enMarche(a,b,id,livre):proche(a,b,id,livre))
 return '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-12 -12 424 424" stroke-linecap="round" stroke-linejoin="round" role="img" data-pose="n07.bring'+(livre?'.book':'')+'" data-revision="43.12e" data-essai="'+v+'" data-etat="valide"><title>'+xml(titre)+'</title>'+g('action',dessin)+'</svg>'
}

// Les deux cadrages partagent les mêmes libellés. Les identifiants historiques gardent le cadrage en pied.
const optionsApporter={
 'n07.bring':['A',false], 'n07.bring.book':['A',true],
 'n07.bring.closeup':['B',false], 'n07.bring.book.closeup':['B',true]
}
export const variantes=Object.fromEntries(Object.keys(optionsApporter).flatMap(k=>['neutral','person'].map(type=>[k+'.'+type,[k,type==='person'?'teen':null,'apporter']])))
export function dessiner4312e(variant,profil,libelle='apporter',instance='dalt',partenaire){
 if(!Object.hasOwn(variantes,variant))return null
 const [cle,mode]=variantes[variant]
 const [v,livre]=optionsApporter[cle]
 return apporterValide(v,livre,mode===null?'neutre':profil,partenaire,instance,libelle||'apporter')
}
