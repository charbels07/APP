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
 const closed=['rest5','weary5','laugh','cough','yawn','wash','stretch','sleep','tasty','thanks'].includes(exp);
 const x=turn?20:0,gx=gaze==='right'||turn?5:0,gy=gaze==='down'?6.6:gaze==='up'?-4:1;
 const chin=adult?(male?'Q78 70 41 86Q22 96 0 95Q-22 96 -41 86Q-78 70 -80 16':'C76 66 37 94 0 94C-37 94 -76 66 -80 16'):'C80 61 48 86 0 86C-48 86 -80 61 -80 16';
 let base=path('M-80 16C-88 -54 -54 -91 0 -91C54 -91 88 -54 80 16'+chin+'Z',skin,8);
 if(a.headwear!=='hijab'){
  const ear=path('M-76 -1C-107 -15 -112 39 -75 40',skin,7)+line('M-89 11Q-82 10 -79 19',4);
  base+=ear+(turn?'':tr(ear,0,0,-1,0,1))
 }
 if(!a.isNeutral)base+=path('M-74 19Q-58 64 -12 72Q23 81 57 57Q28 90 -8 82Q-62 74 -74 19Z',shade(skin,.90),0);
 let facial='';
 if(a.beard==='full'||a.beard==='short'){
 const full=a.beard==='full';
 facial+=path('M-78 17Q-64 49 -43 53C-28 30 28 30 43 53Q64 49 78 17Q83 '+(full?'104 0 110Q-83 104':'90 0 96Q-83 90')+' -78 17Z',hair,6);
 facial+=tr(path('M-37 39Q0 32 37 39C39 83 -39 83 -37 39Z',skin,0),turn?14:0,0);
 }
 if(a.beard==='moustache')facial+=tr(path('M0 28Q26 23 36 41Q16 42 0 36Q-16 42 -36 41Q-26 23 0 28Z',hair,3),x,0);
 let features='';
 for(const r of [-1,1]){
  const cx=x+r*(turn?28:33),z=(adult?.96:a.age==='teen'?.98:1.025)*(turn&&r>0?.9:1);
  let eye='';
  if(closed)eye=exp==='cough'?line(r<0?'M-12 -11L13 0L-12 10':'M12 -11L-13 0L12 10',8):line(exp==='laugh'?'M-15 2Q0 -16 15 2':'M-15 -1Q0 15 15 -1',7);
  else eye=oval(0,0,17,20,white,0)+line('M-17 -3C-16 -25 16 -26 17 -3',4.6)+oval(gx,gy,10.6,13.3,eyes,2.6)+oval(gx,gy+1,5.1,8,ink,0)+dot(gx-3,gy-5,3.1,white);
  if(exp==='terrified')eye=oval(0,1,19,21,white,3.9)+oval(0,1,9.3,11,eyes,2.4)+dot(0,1,5.4,ink)+dot(-2,-3,2.8,white); if(fem&&!closed)eye+=line(r<0?'M-16 -8L-23 -12':'M16 -8L23 -12',4.5);
  const brow=exp==='terrified'?(r<0?'M-20 -25Q5 -24 17 -42':'M-17 -42Q-5 -24 20 -25'):['dislike','hungry','thirsty','refuse'].includes(exp)?(r<0?'M-16 -25Q-3 -26 12 -36':'M-12 -36Q5 -26 16 -25'):exp==='angry5'?(r<0?'M-18 -40L14 -23':'M-14 -23L18 -40'):exp==='unsure'?(r<0?'M-17 -23L13 -38':'M-13 -38L17 -23'):exp==='cough'?(r<0?'M-16 -38L13 -27':'M16 -38L-13 -27'):'M-14 -30Q-3 -41 14 -33';
  eye+=line(brow,male?8.5:5.5,old?shade(hair,.63):ink);
  if(old)eye+=line('M-13 22Q0 30 12 22',3,shade(skin,.64));
  features+=tr(eye,cx,0,z);
 }
 if(old)features+=line('M-14 -45Q0 -42 14 -45',2.7,shade(skin,.68));
 features+=turn?line('M36 11Q56 21 37 23',5):adult?line('M2 12Q-9 23 6 23',5):oval(0,20,5.8,3.5,ink,0);
 const mouths={
  smile:line('M-25 43Q0 70 26 42',6.5),soft:line('M-18 45Q1 63 20 44',6),flat:line('M-11 47L11 47',6),
  hush:oval(0,48,6,8,ink,0),open:path('M-25 40Q0 44 25 40C21 81 -21 81 -25 40Z','#8e263c',6)+path('M-15 57Q0 49 15 57Q0 76 -15 57',coral,0),
  laugh:path('M-30 37Q0 41 30 37C27 86 -27 86 -30 37Z','#8c2942',6)+path('M-21 57Q1 48 20 57Q2 82 -21 57',coral,0),
  brush:box(-34,36,68,30,14,white,5)+line('M-31 51H31M-12 37V65M11 37V65',2.5,'#83939c'),
  cough:oval(0,49,14,16,'#ba4856',5),yawn:oval(0,50,15,20,'#9b2e48',6)+oval(1,58,10,6,coral,0),
  blow:line('M-6 34C10 30 12 43 2 45C12 47 10 60 -6 56',6)
 };
 const m=mouth03(exp)||mouths[exp]||mouths.soft;
 features+=tr(m,exp==='blow'?53:x,0,turn?.88:1,0,1);
 let glasses='';
 if(a.glasses!=='none'){
   const d=turn?28:33,fw=turn?23:26;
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
 const x=turn?20:0;
 let f=dot(0,0,87,white,9);
 for(const e of [-1,1]){
  const i=x+e*30;
  f+=exp==='angry5'?line('M'+(i-15)+' '+(e<0?'-40l30 17':'-23l30 -17'),7):['terrified','unsure','dislike','hungry','thirsty','refuse'].includes(exp)?line('M'+(i-14)+' '+(e<0?'-24l28 -13':'-37l28 13'),5):line('M'+(i-14)+' -28q12 -11 26 0',5);
  f+=['weary5','rest5','tasty','thanks'].includes(exp)?line('M'+(i-13)+' 0q13 14 26 0',6):exp==='terrified'?oval(i,0,16,19,white,4.3)+dot(i,0,7.5):dot(i+(turn?4:0),gaze==='down'?6:0,10);
 }
 return {base:f,features:g('expression',tr(mouth03(exp)||line('M-18 39Q0 57 18 39',6),x,0))}
}
function mouth03(exp){
 const map={terrified:path('M-21 60C-19 26 19 26 21 60Q22 78 0 74Q-22 78 -21 60Z','#84263f',6)+path('M-14 65Q-2 50 14 65Q10 73 0 70Q-10 73 -14 65Z','#ff8176',0),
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

const pink="#ff7781",variantes={
 "hello.neutral": [
  "hello",
  null,
  "bonjour"
 ],
 "hello.person": [
  "hello",
  "shemagh",
  "bonjour"
 ],
 "knead.neutral": [
  "knead",
  null,
  "pétrir"
 ],
 "knead.person": [
  "knead",
  "hijab",
  "pétrir"
 ],
 "take.book.neutral": [
  "take.book",
  null,
  "prendre un livre"
 ],
 "take.book.person": [
  "take.book",
  "woman",
  "prendre un livre"
 ],
 "n34.terrorise.neutral": [
  "n34.terrorise",
  null,
  "terrorisé"
 ],
 "n34.terrorise.person": [
  "n34.terrorise",
  "shemagh",
  "terrorisé"
 ]
}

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



// Bonjour. Le pouce de la main gauche pointe vers le visage. Les doigts s'ouvrent en éventail.
function saluer435(a,id){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const h=head(a,id,141,118,.978,'happy5',false,'',-4)
 const body=g('haut',p('M63 380L69 260Q71 212 118 208L164 208C212 209 234 249 234 283L245 380Z',c)+ombre(a,'M68 377L81 268Q87 327 103 377ZM228 270Q208 307 219 377L242 377Z',c,.86))
 const rest=L?contour('M116 208C34 212 16 263 15 380H75L83 266',c,'M16 355Q40 350 76 357',ombre(a,'M80 278Q64 339 43 377H72Z',c,.86)):
 p('M30 274C23 308 18 338 19 380H71L80 274Z',f)+ombre(a,'M27 321Q50 308 74 326L77 288L33 290Z')+contour('M116 208C51 207 24 246 14 311Q40 299 78 312L83 268',c,'M78 312L72 380',ombre(a,'M65 304L82 268L76 310Z',c,.83))
 const palm=tr(contour((L?'M288 211':'M206 240L255 281C270 252 280 224 288 211')+'C283 193 269 184 264 163L256 141C253 130 263 124 271 133L289 155L275 102C272 90 285 86 290 97L306 139L303 83C302 69 319 68 320 82L324 136L336 90C340 76 355 80 352 95L341 144L359 114C366 103 378 111 372 124L352 171C346 191 335 203 325 218'+(L?'L316 247L281 237':'C320 280 307 343 277 350Q241 362 192 294Z'),f,'M289 155Q305 159 309 177M315 190Q319 177 332 167',
 ombre(a,'M278 188Q309 218 343 184L326 213Q322 226 296 214Z',f,.87)+(!L?ombre(a,'M210 310Q280 376 318 250C297 367 257 373 210 310Z')+l('M255 281L249 297',3.6):''),6.2),29,21,.90)
 const raised=L?contour('M167 208C210 208 238 231 263 271Q275 246 282 201Q307 203 334 215C329 268 313 332 282 342Q257 352 229 327L208 303L198 270',c,'M279 217Q302 219 330 232M263 271L258 290',
 ombre(a,'M210 300Q245 321 265 321Q303 326 324 253C303 365 260 361 210 300Z',c,.81)):

 contour('M168 208C211 209 237 235 253 259Q227 269 212 310L197 288L191 266',c,'',ombre(a,'M193 267Q209 284 227 285L213 307L198 286Z',c,.80))
 const soleil=g('matin',dot(275,40,17,gold,5.5)+Array.from({length:8},(_,i)=>tr(l('M0 -32L0 -40',4),275,40,.86,45*i)).join(''))
 const salut=l('M369 93Q387 120 378 154M380 84Q401 113 394 145',4.5,'#1a6fa8')
 return h.back+body+g('bras-au-repos',rest)+g('main-ouverte',palm)+g('bras-leve',raised)+col435(a,141,209,.94)+h.main+soleil+salut
}


// Deux appuis décalés. Le talon de la main gauche comprime le pâton, la main droite rabat son bord.
function petrir435(a,id){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const vol=a.hairStyle==='coils'&&a.headwear==='none'
 const h=head(a,id,196,vol?96:94,vol?.809:.84,'soft',false,'down',3)
 const body=g('buste-incline',p('M112 325L126 220Q125 176 173 175L219 175Q270 176 272 222L286 325Z',c,5.6)+ombre(a,'M118 309L126 218Q129 261 146 298H228Q266 271 271 218L282 313Z',c,.87))
 const table=g('plan-de-travail',p('M12 379L57 294H342L390 379Z','#ffcb7a',5.8)+p('M12 379H390V394H12Z','#dc8b41',5.8)+l('M46 368H96M312 368H351',3,'#edaa58'))
 const dough=g('pate',oval(203,350,115,14,'#e1a052',0)+p('M85 340Q88 325 121 319Q157 313 188 315C203 285 251 288 274 305C301 310 341 351 302 357Q266 367 233 357C202 364 152 369 115 357Q80 357 85 340Z','#ffe598',5.7)+p('M89 341Q116 359 151 345Q188 353 222 341Q239 349 278 346L314 338Q320 353 296 355Q262 362 232 354Q168 369 116 355Q84 353 89 341Z','#f9c66b',0)+l('M212 335Q219 342 223 347M101 339Q111 331 123 332M282 323Q296 325 301 333',4,'#ca8839'))
 const m1='M118 290Q134 291 145 294Q165 293 177 302L194 311C203 317 200 326 189 323L171 317Q186 325 195 335C203 345 196 351 186 345Q182 353 173 349L166 345Q160 351 152 345L146 341Q138 346 125 335L104 325Z'
 const m2='M266 271Q251 270 240 279L219 293C208 301 214 310 225 305L237 299L218 320C209 331 216 337 226 331Q230 340 240 334L245 331Q253 337 261 328L264 325Q268 330 277 319L282 310L297 299Z'
 const hand1=contour(m1,f,'M171 317L164 315M186 345Q174 333 157 325M166 345L149 334M146 341L140 337',ombre(a,'M117 322Q133 329 150 334L177 348L165 343Q160 350 146 338Q136 343 117 324Z'))
 const hand2=contour(m2,f,'M237 299L243 295M226 331L248 307M245 331L258 315M264 325L269 318',ombre(a,'M220 330Q246 318 271 295L280 304Q267 325 264 322Q251 336 245 329Q231 339 228 328Z'))
 
 const gauche=L?contour('M173 175C108 163 76 193 38 257Q15 295 53 312Q88 329 124 335Q126 308 141 292L83 261Q107 234 125 213',c,'M111 332Q112 305 128 285M83 261Q68 254 60 257',
 ombre(a,'M36 273Q39 304 122 317L122 332Q25 312 36 273Z',c,.76)):
 contour('M104 229L84 262L118 290'+m1.slice(8).replace('L104 325Z','')+'Q82 325 56 311C22 297 20 271 57 223Z',f,'M84 262Q70 255 60 258M171 317L164 315M186 345Q174 333 157 325M166 345L149 334M146 341L140 337',ombre(a,'M34 273Q42 306 134 327L173 348L165 343Q158 349 146 338Q141 346 124 333L61 311Q37 302 34 273Z'))+
 contour('M173 175C114 166 76 182 46 231Q75 236 94 254L126 211',c,'',ombre(a,'M77 238Q96 239 116 220L94 252Z',c,.83))
 const droite=L?contour('M218 175C277 165 318 187 355 242Q380 282 341 299Q315 314 282 319Q280 295 251 272L310 250L273 213',c,'M297 315Q292 284 266 266M310 250Q323 245 330 249',
 ombre(a,'M287 300Q342 293 354 267Q356 300 286 315Z',c,.76)):
 contour('M278 222L307 250L266 271'+m2.slice(8).replace('L297 299Z','')+'Q373 290 365 260Q356 236 329 212Z',f,'M307 250Q321 243 330 247M237 299L243 295M226 331L248 307M245 331L258 315M264 325L269 318',ombre(a,'M228 329Q262 312 278 297Q351 286 362 258C370 289 307 303 281 308Q267 327 264 322Q252 336 245 328Q234 338 228 329Z'))+
 contour('M218 175Q299 159 347 224Q324 225 298 244L270 210',c,'',ombre(a,'M277 218Q294 229 308 235L298 243Z',c,.83))
 return h.back+body+table+dough+g('main-qui-rabat',(L?hand2:"")+droite)+g('main-qui-presse',(L?hand1:"")+gauche)+col435(a,196,176,.83)+h.main
}


// Prise à deux mains. La main la plus proche agrippe la couverture. L'autre porte le livre par dessous.
function prendre435(a,id){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const vol=a.headwear==='none'&&['pony','coils'].includes(a.hairStyle)
 const h=head(a,id,vol&&a.hairStyle==='pony'?129:119,vol?104:100,vol?.866:.898,'soft',true,'down',3)
 const shirt=g('chemise',p('M24 372L34 275C35 211 55 186 98 186Q165 178 188 203L217 267L222 373Z',c)+ombre(a,'M27 369L38 278Q49 306 90 330Q145 317 197 261L213 366Z',c,.84))
 const surface=g('plateau',box(15,355,380,32,9,'#ffcc7c',5.8)+p('M18 374Q62 380 392 372V379Q392 384 384 384H25Q18 384 18 378Z','#e59445',0))
 const rear=L?
 contour('M147 185Q187 184 206 243L226 290L268 264L295 288L249 331C223 348 205 337 187 313L168 284',c,'M226 290L215 297M258 270L285 299',ombre(a,'M203 319Q233 322 282 278L295 289L247 328Q220 347 203 319Z',c,.84)):
 p('M179 256L218 318L262 304L272 263L228 289L203 232Z',f,0)
 const fondMain=L?'':contour('M175 262L228 289L277 254L282 288L245 327Q224 347 198 323L165 288Z',f,'M228 289L218 296',ombre(a,'M194 313Q218 339 243 314L282 283L282 288L242 327Q219 344 194 313Z'))
 const sleeve=L?'':contour('M147 185Q186 181 219 232Q207 280 175 307L155 277',c)
 const cover=g('livre',
 p('M195 205L341 168L389 216L390 250Q390 256 381 257L222 279Q199 281 193 264L181 226Z','#d63939',6)+
 p('M226 227L385 213V248L228 268Q215 269 215 250Q215 235 226 227Z','#fff5dc',5.3)+
 l('M248 245L377 229M259 255L377 239',2.5,'#c79a68')+
 p('M198 265Q179 255 163 212C156 191 161 178 180 176L334 158Q342 157 347 164L389 211Q394 218 385 219L222 237C198 240 201 268 221 276Q206 276 198 265Z','#f74f43',6)+
 p('M198 268L169 217Q160 190 178 187L212 233Q194 243 212 272Z','#b82e35',0)+
 l('M185 179L230 232',4.3,'#ac3134')+l('M255 188L326 180',6.3,white)+l('M267 200L313 195',3.6,'#ffd1a8'))
 const lowFingers=contour('M252 275L283 271Q302 270 305 252C307 244 315 242 318 248Q323 237 330 244Q338 236 344 242Q355 238 354 250C349 273 324 287 299 289Q285 290 276 295',f,'M318 248Q318 258 305 269M330 244Q330 259 315 273M344 242Q345 258 326 275M295 268L286 274',ombre(a,'M275 284Q331 283 350 249Q340 282 300 286L279 291Z'))
 const near='C164 198 169 184 181 175C189 164 201 162 213 165L232 170Q243 174 238 183Q248 189 241 197Q249 203 241 211Q246 219 238 222Q232 223 223 219Q205 214 199 222C202 227 200 235 189 242L174 251'
 const creases='M238 183Q221 174 205 180M241 197Q220 186 202 193M241 211Q219 199 204 206M199 222L190 229'
 const hand=L?contour('M151 209'+near+'L151 267L126 233Z',f,creases,ombre(a,'M150 248Q189 239 196 218Q195 235 180 244L164 256Z')):''
 const epaule=L?contour('M100 186C44 186 16 230 18 272L80 270L76 238',c):contour('M102 186C49 183 17 209 11 266L85 268L87 231',c)
 const front=L?contour('M23.5 241Q17 258 18 272Q26 333 69 348C99 365 150 302 182 256Q159 244 138 211L80 270L76 238',c,'M125 224Q145 256 171 270M80 270L66 285',ombre(a,'M26 292Q67 386 168 250L179 256C104 355 70 390 26 292Z',c,.79)):
 contour('M21 254Q14 281 49 325C87 379 135 300 174 251L189 242Q205 232 199 222Q205 214 223 219Q232 223 238 222Q246 219 241 211Q249 203 241 197Q248 189 238 183Q243 174 232 170L213 165C201 162 189 164 181 175C166 186 167 209 143 221L82 270L59 247Z',f,creases+'M82 270L69 287',ombre(a,'M29 282Q65 363 134 278L196 220Q193 239 172 250L127 303Q67 376 29 282Z',f,.84))+
 contour('M15 244Q11 257 11 266C35 247 60 239 85 268L87 231',c,'',ombre(a,'M66 249Q80 247 88 231L84 263Z',c,.78))
 const up=g('vers-le-haut',p('M272 121V71H251L290 17L330 71H309V121Z',lime,6)+l('M285 108V64',4,'#b3ee52'))
 return h.back+shirt+g('bras-arriere',rear+fondMain+sleeve)+epaule+col435(a,119,186,.9)+h.main+surface+cover+g('main-de-soutien',lowFingers+(L?p('M253 273L263 266L291 292L282 301Z',c,4.9):''))+g('bras-et-main-sur-la-couverture',hand+front)+up
}


function peur435(a,id){
 const {skin:f,clothes:c}=a.colors,L=mancheLongue(a)
 const h=head(a,id,200,147,1.142,'terrified',false,'',0)
 const both=s=>s+tr(s,400,0,-1,0,1)
 const back=p('M90 374L98 255Q114 221 174 225L226 225Q286 221 302 255L310 374Z',c)
 const shoulders=contour('M174 225C128 212 76 228 55 286Q102 287 119 304L141 261',c,'M119 304L114 374',ombre(a,'M115 371L121 305L141 262L150 371Z',c,.79))
 const palm='M78 233C79 217 65 208 66 183L67 151C67 139 80 137 82 149L85 166L87 127C88 113 103 114 103 126L103 158L111 137C117 126 130 132 126 145L119 170L131 156C140 146 151 156 145 166L128 193L140 185C152 179 158 190 151 199L130 227L117 236'
 const hairline='M85 166L86 180M103 158L103 173M119 170L116 182M128 193L121 205'
 const side=L?contour(palm+'L121 267L69 265Z',f,hairline,ombre(a,'M81 208Q107 244 145 202L117 238L84 241Z'))+
 contour('M71 220Q91 235 121 227L135 292Q147 350 99 357C34 365 46 321 71 220Z',c,'M66 236Q91 251 124 242',
 ombre(a,'M54 293C59 347 100 360 134 316Q132 355 91 355Q46 351 54 293Z',c,.79)):
 contour(palm+'C121 265 147 323 120 347C98 368 55 355 54 325C52 300 71 265 78 233Z',f,hairline,
 ombre(a,'M83 213Q113 241 146 201L116 236Q117 290 134 309Q129 360 87 352Q65 349 58 329C85 353 114 337 109 292L102 242Z',f,.85))
 const tension=l('M24 256L7 229L26 213L9 186M69 78L34 66M80 51L54 23',6,'#ee593d')
 return h.back+back+both(shoulders)+col435(a,200,225,1.07)+h.main+both(tr(g('protection-du-visage',side),-15,10))+((a.hairStyle==='pony'&&a.headwear==='none')?l('M24 256L7 229L26 213L9 186M31 89L8 79M38 61L14 33',6,'#ee593d')+tr(tension,400,0,-1,0,1):both(tension))
}


// L'identifiant et le libellé sont ceux de la variante existante.
export function dessiner435(variant,profil,libelle='',instance='dalt'){
 if(!Object.hasOwn(variantes,variant))return null
 const [scene,preset,titre]=variantes[variant]
 if(!/^[A-Za-z][A-Za-z0-9_-]{0,79}$/.test(instance))throw Error('Identifiant de dessin incorrect')
 const a=preset?avatar(profil??initialAvatar(preset)):avatar({colors:{skin:white,clothes:aqua}})
 if(!preset)a.isNeutral=true
 const id=instance+'-tissu435'
 const action=scene==='hello'?saluer435(a,id):scene==='knead'?petrir435(a,id):scene==='n34.terrorise'?peur435(a,id):prendre435(a,id)
 return '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-12 -12 424 424" stroke-linejoin="round" stroke-linecap="round" role="img" data-pose="'+scene+'" data-revision="43.5"><title>'+xml(libelle||titre)+'</title>'+(a.headwear==='shemagh'?clothPattern(a,id):'')+g('action',action)+'</svg>'
}
