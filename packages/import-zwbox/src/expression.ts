// An independent arithmetic interpreter. Imported strings never become JavaScript.
export type MathFunction={parameters:string[];expression:string};
export type MathContext={values:Record<string,number>;functions?:Record<string,MathFunction>;basis?:number};
type Token={value:string;number?:number};
const scalar=(value:number)=>{if(!Number.isFinite(value)||Math.abs(value)>1e12)throw Error('ผลคำนวณไม่ใช่ตัวเลขจำกัดหรือใหญ่เกินช่วง');return value;};
const intermediate=(value:number)=>{if(Number.isNaN(value)||(Number.isFinite(value)&&Math.abs(value)>1e12))throw Error('ผลคำนวณไม่ถูกต้องหรือใหญ่เกินช่วง');return value;};
export function splitArguments(text:string,separator=','):string[]{
 const parts:string[]=[];let depth=0,start=0;
 for(let i=0;i<text.length;i++){if('([<'.includes(text[i]))depth++;if(')]>'.includes(text[i])&&text[i-1]!=='=')depth--;if(text[i]===separator&&depth===0){parts.push(text.slice(start,i).trim());start=i+1;}}
 parts.push(text.slice(start).trim());return parts;
}
export function evaluateExpression(source:string,context:MathContext,callDepth=0):number{
 if(source.length>16000||callDepth>12)throw Error('นิพจน์ซับซ้อนเกินขอบเขต');
 let text=source.trim();
 // Angle brackets are function arguments in this format, including ABC's three dimension bases.
 const names=['abc',...Object.keys(context.functions??{})];
 for(let changes=0;changes<64;changes++){
  const match=new RegExp('\\b('+names.map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')<([^<>]*)>','i').exec(text);
  if(!match)break;
  const args=splitArguments(match[2],'_'),name=match[1].toLowerCase();
  const replacement=name==='abc'?`(${args[(context.basis??3)-1]??''})`:`${name}(${args.join(',')})`;
  text=text.slice(0,match.index)+replacement+text.slice(match.index+match[0].length);
 }
 const tokens:Token[]=[];let offset=0;
 const pattern=/\s*(?:(\d+(?:\.\d*)?|\.\d+)([eE][+-]?\d+)?|([A-Za-z_]\w*)|(=>|<=|>=|!=|==|<>|[+\-*/%^(),\[\]<>=]))/y;
 while(offset<text.length){if(!text.slice(offset).trim())break;pattern.lastIndex=offset;const match=pattern.exec(text);if(!match)throw Error('ไวยากรณ์ที่ยังไม่รองรับ: '+text.slice(offset,offset+24));offset=pattern.lastIndex;tokens.push(match[1]?{value:match[0].trim(),number:Number(match[1]+(match[2]??''))}:{value:(match[3]??match[4]).toLowerCase()});if(tokens.length>4096)throw Error('นิพจน์ยาวเกินขอบเขต');}
 let cursor=0,steps=0;
 const peek=()=>tokens[cursor]?.value;
 const take=(value:string)=>{if(peek()!==value)throw Error('คาดว่าเป็น '+value);cursor++;};
 const precedence:Record<string,number>={'=':1,'==':1,'!=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'+':2,'-':2,'*':3,'/':3,'%':3,'^':4};
 const call=(name:string,args:number[])=>{
  const f=context.functions?.[name];
  if(f){if(args.length!==f.parameters.length)throw Error('จำนวนอาร์กิวเมนต์ไม่ตรง: '+name);return evaluateExpression(f.expression,{...context,values:Object.assign(Object.create(null),context.values,Object.fromEntries(f.parameters.map((p,i)=>[p.toLowerCase(),args[i]])))},callDepth+1);}
  if(name==='min'||name==='max'){if(!args.length)throw Error('ต้องมีอาร์กิวเมนต์');return(name==='min'?Math.min:Math.max)(...args);}
  if(['floor','ceiling','ceil','round'].includes(name)){
   if(args.length<1||args.length>2||(args[1]??1)<=0)throw Error('ขั้นการปัดต้องมากกว่าศูนย์');const step=args[1]??1;return (name==='floor'?Math.floor:name==='round'?Math.round:Math.ceil)(args[0]/step)*step;
  }
  if(name==='grade'){
   if(args.length<4||args.length%2!==0)throw Error('Grade ต้องมีค่าเริ่มต้นและคู่ threshold/value');let result=args[1];for(let i=2;i<args.length;i+=2)if(args[0]>=args[i])result=args[i+1];return result;
  }
  const unary:Record<string,(v:number)=>number>={sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,sqrt:Math.sqrt,abs:Math.abs};
  if(!Object.hasOwn(unary,name)||args.length!==1)throw Error('ฟังก์ชันที่ยังไม่รองรับ: '+name);return unary[name](args[0]);
 };
 const parse=(minimum=0,depth=0):number=>{
  if(++steps>8192||depth>80)throw Error('นิพจน์ซับซ้อนเกินขอบเขต');
  const token=tokens[cursor++];if(!token)throw Error('นิพจน์ไม่สมบูรณ์');let left:number;
  if(token.number!==undefined)left=token.number;
  else if(token.value==='+'||token.value==='-')left=parse(4,depth+1)*(token.value==='-'?-1:1);
  else if(token.value==='('){left=parse(0,depth+1);take(')');}
  else if(/^[a-z_]\w*$/.test(token.value)){
   if(peek()==='('||peek()==='['){const close=peek()==='('?')':']';cursor++;const args:number[]=[];
    if(peek()!==close){args.push(parse(0,depth+1));if(peek()==='=>')cursor++;else if(peek()===',')cursor++;else if(peek()!==close)throw Error('รายการอาร์กิวเมนต์ไม่สมบูรณ์');
     while(peek()!==close){args.push(parse(0,depth+1));if(peek()===',')cursor++;else if(peek()!==close)throw Error('รายการอาร์กิวเมนต์ไม่สมบูรณ์');}}
    take(close);left=call(token.value,args);
   }else if(token.value==='pi')left=Math.PI;
   else {if(!Object.hasOwn(context.values,token.value))throw Error('ยังไม่มีค่าตัวแปร '+token.value);left=context.values[token.value];}
  }else throw Error('โทเคนที่ยังไม่รองรับ '+token.value);
  while(peek()!==undefined&&(precedence[peek()]??-1)>=minimum){const op=peek();cursor++;const right=parse(precedence[op]+(op==='^'?0:1),depth+1);
   switch(op){case '+':left+=right;break;case '-':left-=right;break;case '*':left*=right;break;case '/':left/=right;break;case '%':left%=right;break;case '^':if(Math.abs(right)>32)throw Error('เลขชี้กำลังเกินขอบเขต');left=left**right;break;case '=':case '==':left=Number(Math.abs(left-right)<1e-8);break;case '!=':case '<>':left=Number(Math.abs(left-right)>=1e-8);break;case '<':left=Number(left<right);break;case '>':left=Number(left>right);break;case '<=':left=Number(left<=right);break;case '>=':left=Number(left>=right);break;}
   intermediate(left);
  }return intermediate(left);
 };
 const result=parse();if(cursor!==tokens.length)throw Error('มีข้อความที่ยังไม่รองรับ: '+peek());return scalar(result);
}
