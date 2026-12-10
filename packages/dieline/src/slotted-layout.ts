import type {OpenPackDefinition,PackagingParameters} from '../../packaging-format/src';

export type SlottedStyle='0201'|'0202'|'0203'|'0204'|'0205'|'0206';
export const slottedTemplateId=(code:SlottedStyle)=>code==='0201'?'template:rsc:v3':`template:packlib:fefco-${code}:v2`;
export function engineeredSlottedCode(d:Pick<OpenPackDefinition,'id'>):SlottedStyle|null{
  if(d.id==='template:rsc:v3')return '0201';
  return (d.id.match(/^template:packlib:fefco-(020[2-6]):v2$/)?.[1] as SlottedStyle|undefined)??null;
}

/** Explicit clean-room prototype allowances, NOT calibrated converter rules.
 * H is the outermost score-to-score envelope. Four closure layers are encoded
 * in the die itself, not by translating rendered faces off their hinges.
 * The selected partial overlap is a prototype choice, not a FEFCO requirement. */
export function slottedLayout(code:SlottedStyle,p:PackagingParameters){
  const {length:l,width:w,height:h,boardThickness:t,glueFlap:g}=p;
  if(Object.values(p).some(v=>!Number.isFinite(v)||v<=0))throw Error('Slotted dimensions and caliper must be finite and positive');
  const overlap=Math.max(4*t,Math.min(w*.08,30));
  const nominal:number[]=code==='0201'?[w/2,w/2,w/2,w/2]:code==='0202'?Array(4).fill((w+overlap)/2):code==='0203'?Array(4).fill(w):code==='0204'?[w/2,l/2,w/2,l/2]:code==='0205'?Array(4).fill(l/2):[w,l/2,w,l/2];
  // Meeting-flap styles (0201, 0204) only stack 2 layers (outer major meeting
  // flaps at rank 0, inner minor flaps at rank 1) so opposite creases stay
  // symmetrical and top/bottom lids close flush without a 4-tier staircase gap.
  // Overlapping styles (0202, 0203, 0205, 0206) require 4 staggered levels.
  const meeting=code==='0201'||code==='0204';
  const ranks=meeting?[0,1,0,1]:[1,3,0,2];
  const maxRank=meeting?1:3;
  const layerStep=Math.min(t,h/(2*maxRank+2)),seamSetback=Math.min(t,w/4),slot=Math.min(t/2,Math.min(l,w)/10);
  const widths=[l,w,l,w-seamSetback],top=ranks.map(r=>r*layerStep),bottom=top.map(y=>h-y);
  const depth=nominal.map((n,i)=>{
    const span=i%2?l:w;
    if(meeting&&n<=span/2+1e-7){
      // Rigid 90-degree swing of a t-thick prism reaches sqrt(d^2 + (t/2)^2);
      // trim by the exact arc excess (typically < 0.02 mm) when flaps meet at span/2.
      const maxMeeting=Math.sqrt(Math.max(0,(span/2)*(span/2)-(t/2)*(t/2)))-.01;
      return Math.max(n*.25,Math.min(n,maxMeeting));
    }
    const trim=Math.min(t,Math.max(0,n-span+t));
    return Math.max(n*.25,n-trim);
  });
  const errors:string[]=[];
  if(l<w)errors.push('L must be at least W for these slotted reference profiles');
  if(h<=(2*maxRank+2)*t||w<=4*t||l<=4*t)errors.push('The score stack/side seam does not fit this caliper and size');
  if(g<=t||g>=l-t)errors.push('Glue-lap reach must fit inside the receiving first wall');
  if(nominal.some((n,i)=>n>(i%2?l:w)+1e-7))errors.push('A reference flap exceeds the opposite wall span; use a different construction, not a shortened imitation');
  const bevel=Math.min(g*.2,(bottom[3]-top[3])*.1,2*t);
  return {nominal,depth,widths,top,bottom,layerStep,seamSetback,slot,bevel,meeting,overlap:code==='0202'?overlap:0,errors,
    inside:{length:Math.max(0,l-t),width:Math.max(0,w-2*t),height:Math.max(0,h-(2*maxRank+1)*t)},
    outside:{length:l+t,width:w+t,height:h+t}};
}
