export type SheetSettings={width:number;height:number;margin:number;gap:number;allowRotation:boolean;grainLocked:boolean;quantity:number;sheetCost:number;setupCost:number};
export type SheetPlacement={x:number;y:number;width:number;height:number;rotation:0|90};
export function planSheet(item:{width:number;height:number},settings:SheetSettings){
 const {width,height,margin,gap,quantity,sheetCost,setupCost}=settings;
 if(Object.values(settings).some(v=>typeof v==='number'&&!Number.isFinite(v))||width<=0||height<=0||item.width<=0||item.height<=0||![item.width,item.height].every(Number.isFinite)||margin<0||gap<0||margin*2>=Math.min(width,height)||!Number.isInteger(quantity)||quantity<1||quantity>1e9||sheetCost<0||setupCost<0)throw Error('ตรวจขนาดแผ่น ระยะขอบ จำนวน และต้นทุนให้ถูกต้อง');
 const variants=([0,...(settings.allowRotation&&!settings.grainLocked?[90]:[])] as Array<0|90>).map(rotation=>{
  const w=rotation===90?item.height:item.width,h=rotation===90?item.width:item.height,columns=Math.max(0,Math.floor((width-2*margin+gap+1e-9)/(w+gap))),rows=Math.max(0,Math.floor((height-2*margin+gap+1e-9)/(h+gap)));
  return {rotation,w,h,columns,rows,count:columns*rows};
 });
 const best=variants.sort((a,b)=>b.count-a.count||a.rotation-b.rotation)[0];
 if(best.count>20000)throw Error('เกิน 20,000 ชิ้นต่อแผ่น กรุณาตรวจหน่วย');
 const placements:SheetPlacement[]=[];
 for(let row=0;row<best.rows;row++)for(let col=0;col<best.columns;col++)placements.push({x:margin+col*(best.w+gap),y:margin+row*(best.h+gap),width:best.w,height:best.h,rotation:best.rotation});
 const sheets=best.count?Math.ceil(quantity/best.count):0,totalCost=best.count?sheets*sheetCost+setupCost:0;
 return {placements,perSheet:best.count,sheets,totalCost,unitCost:best.count?totalCost/quantity:0,surplus:best.count?sheets*best.count-quantity:0,boundingBoxUtilization:best.count*item.width*item.height/(width*height),rotation:best.rotation};
}
