export type Language='fr'|'en'|'ar'|'ar-LB';
export type Localized<T>=Record<Language,T>;
export type Style='neutral'|'person'|'object'|'symbol';
export type Part='skin'|'hair'|'eyes'|'clothes'|'cover'|'pants'|'checks';
export type Colors=Partial<Record<Part,string>>;
export type Review='draft'|'approved';
export interface ColorMap { file:string;channels:Part[];eyes:[number,number,number][] }
export interface Drawing {
 id:string;file:string;twin?:string;staticSvg?:boolean;style:Style;scope:'general'|'context';thoughtBubble:'none'|'empty'|'filled';
 localWord?:Partial<Localized<string>>;status:Review;caption:Localized<string>;terms:Localized<string[]>;persona?:string;vector?:string;color?:ColorMap;character?:{pose:string;preset:string};original?:{file:string;color:ColorMap};
}
export interface Concept {
 id:string;category:string;status:Review;label:Localized<string>;speech:Localized<string>;
 terms:Localized<string[]>;related:Localized<string[]>;variants:string[];appLabel?:Localized<string>;appKey?:number;usage?:string;topic?:string;wordOnly?:boolean;request?:Localized<string>;question?:Localized<string>;emptyThoughtOnly?:boolean;specific?:boolean;
}
export interface Catalog { schemaVersion:1; version?:string; languages?:Language[]; assets:Drawing[];concepts:Concept[] }
export interface Pack {
 schemaVersion:1;assets?:Drawing[];concepts?:Concept[];
 extend?:Array<{id:string;variants?:string[];terms?:Partial<Localized<string[]>>;related?:Partial<Localized<string[]>>}>;
}
export interface Hit {
 id:string;category:string;locale:Language;label:string;speech:string;choice:Drawing;variants:Drawing[];
 matchLocale:Language|null;matchedBy:'browse'|'label'|'speech'|'alias'|'related'|'variant';score:number;priority:number;
}
export interface SearchOptions {
 locale?:string;language?:string;messages?:boolean;shortcuts?:boolean;style?:Style|'all';contexts?:boolean;prefix?:boolean;
 category?:string;offset?:number;limit?:number;related?:boolean;
}
export interface Tile {
 conceptId:string;variantId:string;locale:Language;label:string;speech:string;slot:string|number|null;
}
export interface TileOptions {locale?:string;variantId?:string;label?:string;speech?:string;slot?:string|number|null}
export interface Index {
 size:number;
 search(query?:string,options?:SearchOptions):Hit[];
 get(id:string,locale?:string):Hit|null;
 getArt(id:string,variantId?:string):Drawing;
 makeTile(id:string,options?:TileOptions):Tile;
 changeVariant<T extends Tile>(tile:T,variantId:string):T;
}
export const languages:readonly Language[];
export const styles:readonly Style[];
export function normalize(value:unknown):string;
export function localeOf(tag?:string):Language;
export function validateCatalog(input:unknown):true;
export function mergePacks(base:Catalog,...packs:Pack[]):Catalog;
export function createIndex(db:Catalog,options?:{approvedOnly?:boolean}):Index;


