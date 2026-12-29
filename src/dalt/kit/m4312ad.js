/** Dālt 43.12ad. Seul le groupe du bras qui tient les ciseaux est redessiné. */
const noir='#091527',acier='#b6cce2',blanc='#ffffff',corail='#ff5f59'
const g=(name,s)=>'<g data-part="'+name+'">'+s+'</g>'
const p=(d,f='none',w=5,c=noir)=>'<path d="'+d+'" fill="'+f+'" stroke="'+(w?c:'none')+'" stroke-width="'+w+'"/>'
const l=(d,w=4,c=noir)=>p(d,'none',w,c)
const rond=(x,y,r,f,w=5)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+noir+'" stroke-width="'+w+'"/>'
const ombre=(f,n=.86)=>'#'+f.slice(1).match(/../g).map(t=>Math.round(parseInt(t,16)*n).toString(16).padStart(2,'0')).join('')
function anneau(x,y){
 return g('anneau',rond(x,y,21,corail,5.7)+rond(x,y,10.8,blanc,4))
}
function ciseaux(){
 const haut='M286 165L315 110L385 25C394 48 361 89 327 119L299 174Z'
 const bas='M321 180L306 119C289 94 264 39 274 14L322 107L337 177Z'
 return g('ciseaux',p(haut,'#dae6f0',6.3)+p(bas,acier,6.3)+rond(316,113,8.2,blanc,4.8)+anneau(278,180)+anneau(329,194))
}
function tenue(f,c,neutre,long){
 const dos='M273 214L281 190L295 203Q310 190 329 186L340 173Q354 186 351 201L348 213Q346 233 320 243'
 const suite=long?'L315 275L274 266L283 237':'C312 295 311 352 287 364Q260 378 228 340L210 322L239 263L264 294Q275 269 283 237'
 const poignet="C276 230 274 222 273 214"
 const d=dos+suite+poignet+"Z"
 const bras=g('bras',p(d,f,0)+(neutre||long?'':p('M223 316Q275 381 298 301L316 245L305 303Q298 363 275 363Q246 365 216 320Z',ombre(f),0))+l("M320 243"+suite+poignet,6.35)+(long?'':l('M264 294L259 306',4)))
 const manche=long?'M152 231Q207 228 264 290L280 231Q304 233 326 243C315 303 315 362 284 370Q254 382 218 341L177 300':'M152 231Q199 228 245 267Q216 289 210 323L177 300'
 const ombreD=long?'M183 302Q280 398 301 296L319 245L309 306Q296 418 205 325Z':'M181 282Q206 296 227 281L210 317Z'
 const tissu=g('manche',p(manche,c,0)+(neutre?'':p(ombreD,ombre(c,.78),0))+l(manche,6.45)+(long?l('M276 246Q300 249 323 258M264 290L259 304',3.9):''))
 return bras+tissu
}
function prise(f,neutre){
 const pouce='M273 214L269 183C268 172 281 169 285 179L295 203'
 const doigts='M320 243C339 236 349 228 351 216Q356 212 355 201Q359 195 356 184Q357 174 348 166L327 151C317 144 307 156 316 165L333 176L318 170C308 166 302 179 311 184L330 192C320 190 316 201 325 205L337 210L328 209C318 208 315 219 325 223L335 226'
 const plis='M333 176L343 181M330 192L344 198M337 210L344 212M295 203Q301 210 299 218'
 return g('doigts',l('M295 203Q302 197 308 195',5.3)+p(pouce+'L295 216L286 218Z',f,0)+p(doigts,f,0)+p('M327 156L346 178L353 197L343 220L327 218L334 203L324 195L336 185L322 179Z',f,0)+l(pouce,5.65)+l('M283 237C276 230 274 222 273 214',6.25)+l(doigts,5.25)+l(plis,4.25))
}
export function corrigerCoiffeur(svg){
 if(!svg.includes('data-pose="n07.hairdresser"'))throw Error('Le modèle ne correspond pas au coiffeur.')
 if(svg.includes('data-part="prise-4312ad"'))return svg
 const deb=svg.indexOf('<g data-part="bras">'),fin=svg.indexOf('<g data-part="tablier">')
 if(deb<0||fin<=deb)throw Error('Groupe du bras ou tablier manquant.')
 const source=svg.slice(deb,fin)
 const bras=source.slice(0,source.indexOf('<g data-part="ciseaux">'))
 const palette=[...bras.matchAll(/fill="(#[0-9a-fA-F]{6})"/g)].map(x=>x[1])
 if(![2,4].includes(palette.length))throw Error('Palette de bras non reconnue.')
 const neutre=palette.length===2,f=palette[0],c=palette[neutre?1:2],long=bras.includes('M267 289L264 306')
 const dessin=tenue(f,c,neutre,long)+ciseaux()+prise(f,neutre)
 return svg.slice(0,deb).replace('data-revision="43.11"','data-revision="43.12ad"')+g('prise-4312ad',dessin)+svg.slice(fin)
}
