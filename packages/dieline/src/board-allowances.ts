import type {PackagingParameters} from '../../packaging-format/src/index.ts';
/** Explicit prototype rules, not a calibrated crease/bend-allowance standard.
 * L/W/H are crease-reference dimensions. Only assembly-dependent free edges
 * and reliefs change; hinge axes are rebuilt by their template, never scaled. */
export function boardAllowances(p:PackagingParameters){
 const t=p.boardThickness,min=Math.min(p.length,p.width,p.height);
 if(!Number.isFinite(t)||t<=0)throw Error('Invalid board thickness');
 return {
  caliper:t,
  cornerRadius:Math.min(min*.06,.4+1.2*t),
  glueBevel:Math.min(p.height*.2,3+2*t),
  tabInset:Math.min(p.height*.25,.5+3*t),
  tuckInset:Math.min(p.length*.15,1+2*t),
  dustNotch:Math.min(p.width*.35,p.width*.1+3*t),
  dustChamfer:Math.min(p.width*.12,2+2*t),
  lidClearance:2*t,
  slotInset:Math.min(p.length*.03,p.width*.03,t*.5),
  fingerRadius:Math.min(p.length*.06,p.height*.25,p.length*.025+1.5*t),
 };
}

/** Bounded prototype free-edge rules, NOT adhesive/load or friction standards.
 * Keep full shared crease edges; shorten only the free edges/reach. */
export function flapSizing(p:PackagingParameters){
 const a=boardAllowances(p),t=p.boardThickness;
 return {
  tuckDepth:Math.max(2,Math.min(22,p.width*.22,p.height*.25)-t*.5),
  mailerTuckDepth:Math.max(0,p.height-2*t),
  mailerLidDepth:Math.max(0,p.width-2*t),
  mailerTuckInset:Math.min(a.tuckInset,p.length*.15),
  // Opposed corner tabs must not consume more than the receiving wall span.
  cornerTabDepth:Math.max(0,Math.min(p.height*.55-t,p.length*.18-t,(p.length-2*t)/2)),
 };
}
