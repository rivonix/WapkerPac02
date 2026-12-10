import type {Point,Segment} from '../../packaging-format/src/index.ts';
import {segmentPath} from '../../geometry/src/curves.ts';
import {writePlanarDxf} from './dxf-writer.ts';

/** Flat calibration sheet, not a packaging structure or assembly approval.
 * Slot opening = layer count * input caliper + selected trial clearance.
 * Strip width leaves 1 mm clearance at both ends of the shortest straight
 * portion, so round end caps do not distort the thickness-fit experiment.
 */
export function materialFitCoupon(caliper:number,layers:1|2=1){
 if(!Number.isFinite(caliper)||caliper<.1||caliper>10||![1,2].includes(layers))throw Error('Coupon supports caliper 0.1–10 mm and one/two layers');
 const segments:Segment[]=[],slots:Array<{id:string;clearance:number;width:number;length:number;centerY:number}>=[],stripWidth=Number((30-(layers*caliper+.3)-2).toFixed(6));
 const point=(x:number,y:number):Point=>({id:'coupon:point',x,y});
 const line=(id:string,a:Point,b:Point)=>segments.push({id,semantic:'cut',start:a,end:b});
 const rect=(id:string,x:number,y:number,w:number,h:number)=>{const ps=[point(x,y),point(x+w,y),point(x+w,y+h),point(x,y+h)];for(let i=0;i<4;i++)line(id+':'+i,ps[i],ps[(i+1)%4]);};
 rect('coupon:frame',5,5,120,140);rect('coupon:strip:1',140,25,stripWidth,35);rect('coupon:strip:2',140,85,stripWidth,35);
 for(const [i,clearance] of [-.1,0,.1,.2,.3].entries()){
  const width=Number((layers*caliper+clearance).toFixed(6));if(width<=.05)continue;
  const id='coupon:slot:'+i,x=65,y=25+24*i,r=width/2,a=x-15+r,b=x+15-r;
  const tl=point(a,y-r),tr=point(b,y-r),br=point(b,y+r),bl=point(a,y+r);
  line(id+':top',tl,tr);segments.push({id:id+':right',semantic:'cut',start:tr,end:br,curve:{kind:'arc',center:point(b,y),clockwise:true}});
  line(id+':bottom',br,bl);segments.push({id:id+':left',semantic:'cut',start:bl,end:tl,curve:{kind:'arc',center:point(a,y),clockwise:true}});
  slots.push({id,clearance,width,length:30,centerY:y});
 }
 for(const [i,r] of [2,3].entries()){const center=point(95+15*i,137),start=point(center.x+r,center.y);segments.push({id:'coupon:circle:'+i,semantic:'cut',start,end:{...start},curve:{kind:'arc',center,clockwise:true}});}
 return {format:'wapkerpac-material-fit-coupon/1',units:'mm',caliperInput:caliper,layers,stripWidth,thicknessStatus:'user-input-unverified',physicalApproved:false,width:185,height:170,slotFormula:'layers * caliper + clearance',slots,segments};
}
export function serializeMaterialCouponDxf(caliper:number,layers:1|2=1){
 const c=materialFitCoupon(caliper,layers);
 return '999\r\nWapkerPac MATERIAL FIT TRIAL; caliper '+caliper+' mm; layers '+layers+'; no assembly approval\r\n'+writePlanarDxf(c.segments,['cut']);
}
export function serializeMaterialCouponSvg(caliper:number,layers:1|2=1){
 const c=materialFitCoupon(caliper,layers),n=(v:number)=>String(Number(v.toFixed(6)));
 const paths=c.segments.map(s=>`<path id="${s.id}" d="${segmentPath(s)}"/>`).join('');
 const labels=c.slots.map(s=>`<text x="10" y="${n(s.centerY-4)}">${n(s.width)} mm · gap ${s.clearance>=0?'+':''}${s.clearance}</text>`).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" width="185mm" height="170mm" viewBox="0 0 185 170"><title>WapkerPac material fit trial — print 100%, no Fit</title><metadata>${JSON.stringify({...c,segments:undefined})}</metadata><g id="cut" fill="none" stroke="#111" stroke-width="0.2">${paths}</g><g id="proof-labels" fill="#334155" font-family="sans-serif" font-size="3"><text x="5" y="3.5">TRIAL · t ${caliper} mm · ${layers} layer(s) · slot length 30 mm</text>${labels}<text x="140" y="20">${n(c.stripWidth)} mm strip 1</text><text x="140" y="80">${n(c.stripWidth)} mm strip 2</text><text x="90" y="143">Ø4 / Ø6 mm</text><path d="M 5 155 H 105 M 5 153 V 157 M 105 153 V 157" fill="none" stroke="#334155" stroke-width="0.2"/><text x="5" y="161">100 mm gauge · PROOF labels/gauge are not CUT paths</text><text x="5" y="167">Test actual stock/grain. No automatic fit, friction or load approval.</text></g></svg>`;
}
