import type {TemplateRecord} from '../types.ts';
/** Discrete engineering samples, not an approval of every value between them. */
export function coreSampleCases(t:TemplateRecord){
 const paperboard=t.defaultParameters.boardThickness<1;
 const calipers=paperboard?[.3,.5,.8]:[1,2,3];
 const sizes=paperboard?[[90,50,65],[t.defaultParameters.length,t.defaultParameters.width,t.defaultParameters.height],[280,120,200]]:[[200,120,60],[t.defaultParameters.length,t.defaultParameters.width,t.defaultParameters.height],[400,250,100]];
 return sizes.flatMap(([length,width,height])=>calipers.map(boardThickness=>({...t.defaultParameters,length,width,height,boardThickness})));
}
