export type StudioState={background:'mist'|'white'|'warm'|'ink';lighting:'soft'|'bright'|'dramatic';exposure:number;shadows:boolean;projection?:'perspective'|'orthographic';fieldOfView?:number};
export const DEFAULT_STUDIO:StudioState={background:'ink',lighting:'soft',exposure:1.05,shadows:true};
export const STUDIO_BACKGROUNDS={ink:'#111827',mist:'#e8eef5',warm:'#ece4d8',white:'#ffffff'} as const;
export function normalizeStudio(value?:Partial<StudioState>):StudioState{
 return {background:value?.background&&Object.hasOwn(STUDIO_BACKGROUNDS,value.background)?value.background:'ink',lighting:['soft','bright','dramatic'].includes(value?.lighting??'')?value!.lighting!:'soft',exposure:Number.isFinite(value?.exposure)?Math.max(.5,Math.min(1.8,value!.exposure!)):1.05,shadows:value?.shadows!==false,...(value?.projection!==undefined?{projection:value.projection==='orthographic'?'orthographic' as const:'perspective' as const}:{}),...(value?.fieldOfView!==undefined?{fieldOfView:Number.isFinite(value.fieldOfView)?Math.max(15,Math.min(75,value.fieldOfView)):32}:{})};
}
