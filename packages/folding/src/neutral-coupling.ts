import {validNeutralCrashCoupling,type NeutralCrashCoupling} from '../../packaging-format/src/index.ts';

/** Exact neutral-sheet four-bar relation. Driving the bottom angle avoids the
 * singular derivative at a fully erected tube. Caliper is deliberately absent:
 * coincident neutral planes are not adhesive surface contact at finite stock.
 */
export function neutralCrashAngle(c:NeutralCrashCoupling,progress:number):number|null{
 if(!validNeutralCrashCoupling(c))throw Error('Invalid neutral crash-bottom coupling');
 if(progress<c.start)return null;
 const t=Math.max(0,Math.min(1,(progress-c.start)/(c.end-c.start))),s=t*t*t*(t*(t*6-15)+10),delta=s*Math.PI/2;
 if(t===1)return c.role==='diagonal'?0:90;
 const alpha=2*Math.atan(Math.sin(delta)),gamma=Math.acos(Math.max(-1,Math.min(1,1-2*Math.cos(alpha))));
 return c.role==='body-front'?alpha*180/Math.PI:c.role==='body-return'?180-alpha*180/Math.PI:c.role==='closure'?180-delta*180/Math.PI:gamma*180/Math.PI;
}
