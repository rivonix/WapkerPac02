/** Read the encoded dimensions, not the canvas request. Some browser/GPU
 * combinations silently reduce very large drawing buffers. Never advertise
 * a smaller encoded file as a successful 4K/8K render. */
export function rasterDimensions(bytes:Uint8Array){
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 if(bytes.length>=24&&view.getUint32(0)===0x89504e47&&view.getUint32(4)===0x0d0a1a0a&&view.getUint32(12)===0x49484452)return {width:view.getUint32(16),height:view.getUint32(20)};
 if(bytes.length>=4&&view.getUint16(0)===0xffd8){
  let offset=2;while(offset<bytes.length){if(bytes[offset++]!==0xff)throw Error('Invalid JPEG marker');while(bytes[offset]===0xff)offset++;const marker=bytes[offset++];if(marker===0xd9||marker===0xda)break;if(marker===1||marker>=0xd0&&marker<=0xd7)continue;if(offset+2>bytes.length)break;const length=view.getUint16(offset);if(length<2||offset+length>bytes.length)break;
   if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)&&length>=7)return {height:view.getUint16(offset+3),width:view.getUint16(offset+5)};offset+=length;
  }
 }
 throw Error('Cannot verify the encoded image dimensions');
}
export async function assertRasterSize(blob:Blob,size:number){const actual=rasterDimensions(new Uint8Array(await blob.arrayBuffer()));if(actual.width!==size||actual.height!==size)throw Error(`เบราว์เซอร์ส่งออกได้ ${actual.width} × ${actual.height} px ไม่ตรงกับ ${size} × ${size} ที่ขอ กรุณาลดความละเอียด`);return blob;}
