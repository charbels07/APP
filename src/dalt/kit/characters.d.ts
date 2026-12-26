import type {Colors} from './search.js';
export interface Avatar {
 age:'child'|'teen'|'adult'|'senior';
 gender:'neutral'|'woman'|'man';
 hairStyle:'short'|'side'|'coils'|'bob'|'long'|'pony'|'crop'|'bald';
 headwear:'none'|'hijab'|'ghutra'|'shemagh'|'kufi';
 agal:boolean;
 glasses:'none'|'round'|'square';
 beard:'none'|'short'|'full'|'moustache';
 outfit:'tee'|'polo'|'long'|'tunic';
 colors:Required<Colors>
}
export type Look=Omit<Partial<Avatar>,'colors'>&{colors?:Colors};
export const choices:{[K in Exclude<keyof Avatar,'colors'|'agal'>]:readonly Avatar[K][]};
export const poseIds:readonly string[];
export const defaultColors:Readonly<Required<Colors>>;
export const presets:Record<string,Look>;
export function avatar(input?:Look):Avatar;
export function presetForArt(id:string):string;
export function initialAvatar(key:string):Avatar;
export function drawSVG(variant:string,profile?:Look,label?:string,instance?:string):string;

export function profilNom43(k:string,label?:string):string|null;
