/* Local, dependency-free EXIF reader. Missing or invalid metadata is left blank. */
(function(){'use strict';
function tiff(buffer, base, length){
 const v=new DataView(buffer,base,length); const le=v.getUint16(0)===0x4949;
 if(!le&&v.getUint16(0)!==0x4d4d||v.getUint16(2,le)!==42)return {};
 const u16=p=>v.getUint16(p,le), u32=p=>v.getUint32(p,le);
 function ifd(offset){const result={}; if(!offset||offset+2>length)return result;const n=Math.min(u16(offset),512);for(let i=0;i<n;i++){const p=offset+2+i*12;if(p+12>length)break;const tag=u16(p),type=u16(p+2),count=u32(p+4),size=({1:1,2:1,3:2,4:4,5:8,7:1,9:4,10:8})[type];if(!size||!count||count>4096)continue;const q=count*size<=4?p+8:u32(p+8);if(q+count*size>length)continue;if(type===2){let s='';for(let j=0;j<count&&v.getUint8(q+j);j++)s+=String.fromCharCode(v.getUint8(q+j));result[tag]=s;continue;}const values=[];for(let j=0;j<count;j++){const x=q+j*size;let z;switch(type){case 1:case 7:z=v.getUint8(x);break;case 3:z=u16(x);break;case 4:z=u32(x);break;case 9:z=v.getInt32(x,le);break;case 5:case 10:{const a=type===5?u32(x):v.getInt32(x,le),b=type===5?u32(x+4):v.getInt32(x+4,le);z=b?a/b:NaN;break;}}values.push(z);}result[tag]=count===1?values[0]:values;}return result;}
 const main=ifd(u32(4)),exif=ifd(main[0x8769]),gps=ifd(main[0x8825]);const raw=exif[0x9003]||exif[0x9004]||main[0x0132]||'';const match=String(raw).match(/^(\d{4}):(\d\d):(\d\d)[ T](\d\d):(\d\d):(\d\d)/);let date='',time='',location='';if(match){const [,y,m,d,h,mi,s]=match;const candidate=`${y}-${m}-${d}`,check=new Date(candidate+'T00:00:00Z');if(!isNaN(check)&&check.toISOString().startsWith(candidate))date=candidate;if(+h<24&&+mi<60&&+s<60)time=`${h}:${mi}:${s}`;}
 function coord(a,ref,max){if(!Array.isArray(a)||a.length!==3||!a.every(Number.isFinite)||!['N','S','E','W'].includes(ref))return NaN;const x=a[0]+a[1]/60+a[2]/3600;return x<=max&&x>=0?(['S','W'].includes(ref)?-x:x):NaN;}
 const lat=coord(gps[2],gps[1],90),lng=coord(gps[4],gps[3],180);if(Number.isFinite(lat)&&Number.isFinite(lng))location=`${lat.toFixed(3)}, ${lng.toFixed(3)}`;
 return {date,time,location};
}
function read(buffer){try{const v=new DataView(buffer),n=v.byteLength;const str=(p,k)=>String.fromCharCode(...new Uint8Array(buffer,p,k));if(n<12)return {};if(v.getUint16(0)===0xffd8){let p=2;while(p+4<=n){if(v.getUint8(p)!==255)break;while(p<n&&v.getUint8(p)===255)p++;if(p>=n)break;const tag=v.getUint8(p++);if(tag===0xda||tag===0xd9)break;if(tag===1||tag>=0xd0&&tag<=0xd7)continue;const size=v.getUint16(p);if(size<2||p+size>n)break;if(tag===0xe1&&size>=8&&str(p+2,6)==='Exif\0\0')return tiff(buffer,p+8,size-8);p+=size;}}
 else if(str(0,4)==='RIFF'&&str(8,4)==='WEBP'){for(let p=12;p+8<=n;){const tag=str(p,4),size=v.getUint32(p+4,true);if(p+8+size>n)break;if(tag==='EXIF'){const extra=size>=6&&str(p+8,6)==='Exif\0\0'?6:0;return tiff(buffer,p+8+extra,size-extra);}p+=8+size+(size%2);}}
 else if(v.getUint32(0)===0x89504e47){for(let p=8;p+12<=n;){const size=v.getUint32(p);if(p+12+size>n)break;if(str(p+4,4)==='eXIf')return tiff(buffer,p+8,size);p+=12+size;}}
 }catch(e){/* Malformed metadata must never prevent an upload. */}return {};}
window.BirthdayMetadata={read};})();
