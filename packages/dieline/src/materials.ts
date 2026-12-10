import type {MaterialSystem} from '../../packaging-format/src';
export type MaterialChoice='white'|'kraft'|'corrugated'|'silver-foil'|'gold-foil';
export const boardFamily=(material:MaterialSystem):'white'|'kraft'|'corrugated'=>material.structural.category==='corrugated'?'corrugated':material.structural.name.toLowerCase().includes('kraft')?'kraft':'white';
export const materialChoice=(material:MaterialSystem):MaterialChoice=>material.appearance.metalness>.8?(material.appearance.color.toLowerCase()==='#d7ab56'?'gold-foil':'silver-foil'):boardFamily(material);
export function boardOptionLabel(material:MaterialSystem,choice:'white'|'kraft'|'corrugated'){
 const active=boardFamily(material)===choice,name=choice==='white'?'White Paperboard':choice==='kraft'?'Kraft Paperboard':'Corrugated'+(active&&material.structural.flute?' '+material.structural.flute+' flute':'');
 return `${name} · ${active?material.structural.thickness:choice==='corrugated'?1.5:.5} mm${active?'':' nominal'}`;
}
export const BOARD_PROFILES=[
 {id:'paperboard',name:'Paperboard · measured thickness',category:'paperboard',thickness:.5},
 {id:'v8-E',name:'E flute · PackLib 8.0.11',category:'corrugated',flute:'E',thickness:1.5},
 {id:'v8-B',name:'B flute · PackLib 8.0.11',category:'corrugated',flute:'B',thickness:3},
 {id:'v17-B',name:'B flute · PackLib 8.0.17',category:'corrugated',flute:'B',thickness:2.5},
 {id:'v8-C',name:'C flute · PackLib 8.0.11',category:'corrugated',flute:'C',thickness:4},
 {id:'v8-A',name:'A flute · PackLib 8.0.11',category:'corrugated',flute:'A',thickness:5},
 {id:'v8-EB',name:'EB flute · PackLib 8.0.11',category:'corrugated',flute:'EB',thickness:4.5},
 {id:'v8-BC',name:'BC flute · PackLib 8.0.11',category:'corrugated',flute:'BC',thickness:7},
 {id:'v17-BC',name:'BC flute · PackLib 8.0.17',category:'corrugated',flute:'BC',thickness:6.5}
] as const;
/** Exposed cut edges are the stock core, even when its face has a foil finish. */
export const stockCoreColor=(material:MaterialSystem)=>boardFamily(material)==='white'?'#d4cdbc':'#a97845';
export function applyBoardProfile(material:MaterialSystem,id:string):MaterialSystem {
 const p=BOARD_PROFILES.find(p=>p.id===id);if(!p)throw Error('Unknown board profile');
 const previous=boardFamily(material),family=p.category==='corrugated'?'corrugated':previous==='kraft'?'kraft':'white';
 const appearance=family===previous?material.appearance:{color:family==='corrugated'?'#b9834f':family==='kraft'?'#b88a55':'#f0ece2',roughness:family==='corrugated'?.82:family==='kraft'?.76:.58,metalness:0};
 return {...material,appearance,structural:{name:family==='kraft'?'Kraft paperboard':p.name,category:p.category,thickness:p.thickness,flute:'flute' in p?p.flute:undefined,grainAngle:material.structural.grainAngle??0,sourcePreset:p.id}};
}
/** Board families choose a nominal caliper; foil changes appearance only. */
export function selectMaterial(material:MaterialSystem,choice:MaterialChoice):MaterialSystem {
 if(choice==='silver-foil'||choice==='gold-foil')return {...material,appearance:{color:choice==='silver-foil'?'#d3dae2':'#d7ab56',roughness:.24,metalness:.92}};
 const changed=boardFamily(material)!==choice;
 const next=changed?applyBoardProfile(material,choice==='corrugated'?'v8-E':'paperboard'):material;
 const structural={...next.structural,name:choice==='corrugated'?next.structural.name:choice==='kraft'?'Kraft paperboard':'White paperboard'};
 return {...next,structural,appearance:{color:choice==='corrugated'?'#b9834f':choice==='kraft'?'#b88a55':'#f0ece2',roughness:choice==='corrugated'?.82:choice==='kraft'?.76:.58,metalness:0}};
}
export function measuredMaterial(material:MaterialSystem,thickness:number):MaterialSystem {
 if(!Number.isFinite(thickness)||thickness<=0)throw Error('Board thickness must be positive and finite');
 return {...material,structural:{...material.structural,thickness}};
}
