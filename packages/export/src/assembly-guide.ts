import type { OpenPackDefinition } from '../../packaging-format/src';
import { definitionBounds } from '../../dieline/src/rsc.ts';
import { assemblyAssessment } from '../../geometry/src/assembly-assessment.ts';
import { analyzeFlaps } from '../../geometry/src/flap-engineering.ts';
import {engineeredSlottedCode,slottedLayout} from '../../dieline/src/slotted-layout.ts';

export function prototypeAssemblyMethod(d: OpenPackDefinition): string {
  if (assemblyAssessment(d).simplifiedClosure) return 'STOP: incomplete closure mechanism. The stages below are a visualization study, NOT a complete physical locking instruction.';
  const generator=d.metadata.generator;
  if(generator==='openpack-core-tray-v1')return 'CORNER-GLUED TRAY PROTOTYPE: pre-fold four corner glue tabs, raise the short walls, then raise front/back walls and bond each tab INSIDE its named receiving wall. The revised cut relief puts glue mid-planes one caliper apart. This is NOT a self-locking tray and NOT a pre-glued flat-shipping mechanism. Test glue, crease tooling and load on measured stock.';
  if(generator==='openpack-core-mailer-v1')return 'CORNER-GLUED MAILER PROTOTYPE: pre-fold four tabs, raise short walls, raise front/back walls and glue the four tabs INSIDE their receiving walls. Let adhesive cure before closing the lid and inserting its front tongue inside the front wall. This is NOT a glue-free ear-lock mailer. The animation is an unbonded-blank assembly sequence, not a pre-glued erection path. Test measured stock and closure retention.';
  if(generator==='openpack-core-book-wrap-v1')return 'TAPED BOOK-WRAP PROTOTYPE: raise the walls, bridge the relieved vertical corner seams with tape, close the lid and guide the tongue inside the front wall. Tape the closure for shipping. There are NO corner glue tabs or self-locks. Test the actual product, usable capacity and measured stock.';
  if(generator==='wapkerpac-preglued-octagon-study-v1')return 'PRE-GLUED OCTAGONAL TRAY PROTOTYPE: Apply adhesive ONLY to the eight numbered E ear patches BEFORE factory folding, keeping adhesive away from moving scores. Fold the four chamfer walls and attached corner packs over the floor to the 35% shipping pose, pressing each E patch against its matching R receiving patch (E -> R in the print-only glue guide). Allow the glue to cure in the flat state before raising the long walls and unfolding the chamfer/gusset linkage. Do not glue the filler panels to the floor or tape the moving corner scores. L/W are floor crease-outline dimensions; H is a score length. Check 1:1 scale, measured board, score tooling, usable inside dimensions and repeated erection/load before production. The surface-axis model excludes adjacent flexible bend zones and adhesive film thickness; it is not a physical certificate.';
  if(generator==='openpack-scored-snap-lock-v1')return 'SCORED RETENTION-BOTTOM PROTOTYPE (not a certified standard snap-lock die): pre-bend the inside return side lap and apply adhesive before closing the tube; erect the walls and press that lap inside wall 1. Fold the two bottom side supports, then the notched receiver. Pre-bend both scores of the Z neck, then close the main bottom flap with its retaining tongue UNDER the receiver. Close top dust flaps, pre-bend the top tuck and close the top lid. Do not glue the retaining tongue shut. Check that the two neck scores, spaced three input calipers apart, can actually be tooled/folded on the measured stock; verify retention, usable dimensions and repeated opening/load before production.';
  const code=engineeredSlottedCode(d);
  if(code){const a=slottedLayout(code,d.parameters);return `SCORED SLOTTED PROTOTYPE ${code}: pre-bend the return lap, erect the four walls, then bond the lap on wall 4 INSIDE receiving wall 1. Its nominal mid-plane gap is ${d.parameters.boardThickness} mm, one input caliper. ${a.meeting?'Close both inner minor flaps (2 & 4) flush, then close both outer meeting flaps (1 & 3) level to meet at the center seam (bottom then top)':'Close bottom flaps 2 -> 4 -> 1 -> 3, then top flaps 2 -> 4 -> 1 -> 3'}; secure with tape/glue, NOT a self-lock. Real score rows are stepped by ${a.layerStep} mm (${a.meeting?'2 symmetrical layers':'4 staggered layers'}); H is the outermost score envelope, not internal capacity.${code==='0202'?` Selected nominal partial overlap ${a.overlap} mm is a prototype choice, not a standard requirement.`:''} This is an unbonded-blank assembly preview, not a verified factory pre-glued flat-tube erection path. Calibrate tooling/creases and test actual board and adhesive before production.`;}
  if(d.category==='tray'&&!d.panels.some(p=>p.id.startsWith('panel:tab:'))&&/faceted|studio-(triangle|hexagon)-tray/.test(generator))return 'TAPED TRAY: raise the separate walls and bridge every vertical butt seam with external tape. This blank has NO corner glue tabs and is NOT a pre-glued flat-shipping tray. Its top remains open. A pre-glued collapsible version requires new scored corner panels and an independently validated glue-preserving fold path.';
  if(d.id.includes('fefco-0200'))return 'HALF-SLOTTED PROTOTYPE: glue the body side lap to its receiving wall, erect the tube, fold the four bottom flaps and secure the bottom with tape/glue. The top intentionally stays open. There are NO tray corner tabs. Pre-glued flat-tube erection is not simulated or physically approved.';
  if(generator.includes('studio-double-door'))return 'TAPED DOUBLE-DOOR PROTOTYPE: raise four walls and tape the vertical butt seams. Fold the two independent lids and tape their meeting seam. There are NO corner glue tabs and NO front tuck tongue. Do not treat this blank as pre-glued collapsible packaging.';
  if(generator.includes('studio-book-wrap'))return 'TAPED BOOK-WRAP PROTOTYPE: raise the walls and tape the vertical butt seams. Close the hinged lid and guide its existing front tongue inside the front wall. There are NO corner glue tabs. This is not a verified pre-glued flat-shipping tray.';
  if(generator.includes('studio-prism-'))return 'POLYGONAL PROTOTYPE: glue the body side lap to the last facet. Close the full polygonal end caps and bridge their free rim edges with tape. No landing glue tabs or self-locking end closure are modeled; do not assume edge-to-edge glue alone provides a load-bearing bond. Test the actual board and adhesive.';
  if (d.category === 'sleeve') return 'Prototype method: score and fold the sleeve walls, glue the side seam, and test the fit on the actual product. Both ends intentionally remain open; do not invent end closures.';
  if (d.category === 'tray') return 'Prototype method: score folds, raise the tray walls, fold corner tabs INSIDE and secure the seams with glue/tape as appropriate. The top intentionally remains open. Check usable space and square corners on the actual sample.';
  if (d.category === 'mailer') return 'Prototype method: score folds, raise the base walls, fold corner tabs INSIDE and secure as required by this prototype. Close the hinged lid last and guide the front tuck INSIDE the receiving wall. Do not force catching tabs; test measured-board clearances.';
  return 'Prototype method: score folds, erect the body and secure any glue seam; close bottom before top. For tuck ends, fold dust flaps, pre-bend the tongue and guide it inside the receiving wall as the lid closes. For slotted shippers, secure closure flaps with tape/glue. Do not force a tongue that catches; revise clearances using the measured board.';
}

/** A companion to the same OPD dieline, not a replacement for cutting vectors. */
export function serializeAssemblyGuide(d: OpenPackDefinition): string {
  const p=d.parameters,b=definitionBounds(d),assembly=assemblyAssessment(d),flaps=analyzeFlaps(d);
  const clean=(s:string)=>s.replace(/[\r\n\x00-\x1f]/g,' ');
  const stages=[...new Set(d.hinges.map(h=>h.sequence))].sort((a,b)=>a-b);
  return [
    'WapkerPac — PROTOTYPE ASSEMBLY RECORD',clean(d.name),`Template: ${clean(d.metadata.templateId??d.id)}`,`Generator: ${clean(d.metadata.generator)}`,
    `Units: mm. Nominal crease-reference L ${p.length} × W ${p.width} × H ${p.height}. NOT certified internal dimensions.`,
    `Board thickness input: ${p.boardThickness} mm (unverified unless measured). Material: ${clean(d.material.structural.name)}.`,
    `Flat sheet: ${b.width.toFixed(2)} × ${b.height.toFixed(2)} mm.`,
    'SVG/DXF = cutting/creasing vectors. OPD = panels, hinges and insertion linkage. OBJ/DAE/STL = shape reference only; they do NOT replace a dieline.',
    'Print/cut at 1:1. Verify a known dimension with a ruler; do not Fit to page. CUT removes material. CREASE/SCORE bends material; do not cut these lines.',
    'PROTOTYPE ONLY. No physical sample has been approved. Foil is a visual finish, not a foil tooling/print separation.',
    `Assembly status: ${assembly.label}`, ...assembly.notes.map(note=>`- ${note}`),
    prototypeAssemblyMethod(d),
    '', 'FLAP MEASUREMENTS / INTENDED PAIRS (NOT physical approval):',
    'Net mm2 uses the same sampled curved contours/holes as the 3D mesh. Projected overlap is only an upper bound on possible contact, not bonded area. Mid-plane gap excludes visual shell offsets.',
    ...flaps.flaps.map(f=>`${clean(f.panelId)} | ${clean(f.label)} | net ${f.areaMm2.toFixed(2)} mm2 | hinge ${f.hingeSpanMm?.toFixed(2)??'?'} mm | reach ${f.reachMm?.toFixed(2)??'?'} mm${f.pair?` | intended ${f.pair.purpose} -> ${f.pair.receiverPanelId} | ${f.pair.status} | projected ${f.pair.overlapMm2?.toFixed(2)??'?'} mm2 | mid-plane gap ${f.pair.planeGapMm?.toFixed(2)??'?'} mm`:' | pair UNVERIFIED / not assigned'}`),
    ...flaps.warnings.map(w=>'- '+w),
    '', 'AUTHORED PREVIEW STAGES (not a material/contact simulation):',
    ...stages.flatMap((stage,i)=>[`Stage ${i+1}:`,...d.hinges.filter(h=>h.sequence===stage).map(h=>{
      const panel=d.panels.find(p=>p.id===h.childPanelId);
      return `  ${clean(panel?.label??h.childPanelId)} | ${h.id} | ${h.direction} ${h.targetAngle}° | parent ${h.parentPanelId}${h.insertion?` | pre-bend ${h.insertion.preFoldAngle}°, settles with ${h.insertion.lidHingeId}`:''}`;
    })]),
    '', 'Record after sample testing: actual L/W/H, board caliper, grain direction, crease tooling, tongue friction, seam adhesive, lock engagement and load. Software checks do not certify these.', ''
  ].join('\n');
}
