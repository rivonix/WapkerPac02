/** Reconstructed source UI default, not a calibrated paper/bend model.
 * REA: EditGuide.<SetChangeMaterial>b__70_7 preserves a matching split;
 * otherwise inner = Round(2 * cal / 3, 2), outer = cal - inner.
 * Canonical arithmetic uses doubles; CLR Single/UI formatting parity is unverified.
 */
export function sourceMaterialSplit(caliper:number,snapshot:{inner?:number;outer?:number}){
 if(!Number.isFinite(caliper)||caliper<=0)throw Error('Source board caliper must be positive and finite');
 const {inner,outer}=snapshot;
 if(inner!==undefined&&outer!==undefined&&Number.isFinite(inner)&&Number.isFinite(outer)&&inner>=0&&outer>=0&&Math.abs(inner+outer-caliper)<=1e-7)
  return {caliper,inner,outer,policy:'preserved-source-split' as const};
 const scaled=caliper*2/3*100,lo=Math.floor(scaled),fraction=scaled-lo;
 const rounded=fraction===.5?(lo%2?lo+1:lo):Math.round(scaled);
 const nextInner=rounded/100;
 if(nextInner>caliper)throw Error('Caliper is too small for the source 0.01 mm split precision');
 return {caliper,inner:nextInner,outer:caliper-nextInner,policy:'source-two-thirds-round2' as const};
}
