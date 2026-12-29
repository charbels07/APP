/** Dālt 43.12ae · SVG courant, sans accès aux données de la personne. */
import routes from './routes.js'
import moteurs from './dispatcher.js'
import {avatar,initialAvatar,profilNom43,presets} from './characters.js'
import {corrigerCoiffeur} from './m4312ad.js'

function lireProfil(p,colors){
 if(typeof p==='string'){
  if(!Object.hasOwn(presets,p))throw Error('Profil inconnu')
  p=initialAvatar(p)
 }
 return avatar({...p,colors:{...p?.colors,...colors}})
}
export function dessiner(id,vue={},libelle='',instance){
 if(!Object.hasOwn(routes,id))return null
 const r=routes[id], moteur=moteurs[r.k], nom=libelle||r.titre, inst=instance||r.instance
 if(!/^[A-Za-z][A-Za-z0-9_-]{0,75}$/.test(inst))throw Error('Identifiant d’instance SVG incorrect')
 const choix=r.style==='person'?(vue.avatar||profilNom43(r.pose||id.replace(/\.person$/,''),libelle)||r.p):null
 if(r.k==='432'&&!r.pose)return null
 const a=choix?lireProfil(choix,r.mainSeule&&!vue.avatar?{skin:'#ffb97d',...vue.colors}:vue.colors):undefined
 const second=vue.partenaire||r.second
 const b=second&&a?lireProfil(second):undefined
 let svg
 if(r.k==='432')svg=moteur(r.pose,a,nom,inst)
 else if(r.n)svg=moteur(r.n,r.style==='neutral'?{neutral:true}:a||{},inst)
 else if(['4311','4312c','4312d','4312e','4312f','4312i'].includes(r.k))svg=moteur(id,a,nom,inst,b)
 else svg=moteur(id,a,nom,inst)
 if(!svg)return null
 return r.prise?corrigerCoiffeur(svg):svg
}
