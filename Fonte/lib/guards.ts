import encrypted from "./gift.json";
const secret=(k:string)=>process.env[k]||"";
export const invitation=()=>secret("NATAL_LINK");
export async function identity(req:Request):Promise<"guest"|"none">{
 const link=req.headers.get("x-convite");
 return link&&invitation()&&link===invitation()?"guest":"none";
}
export async function unpack(id:string){
 if(!/^wm(?:[0-9]|1[01])$/.test(id)&&id!=="album")throw new Error("Conteúdo ausente");
 const bytes=Uint8Array.from(atob(encrypted[id as keyof typeof encrypted]),c=>c.charCodeAt(0));
 const raw=secret("NATAL_MEDIA");
 if(!/^[0-9a-f]{64}$/.test(raw))throw Error("Configuração incompleta");
 const key=await crypto.subtle.importKey("raw",Uint8Array.from(raw.match(/../g)!,s=>parseInt(s,16)),"AES-GCM",false,["decrypt"]);
 return crypto.subtle.decrypt({name:"AES-GCM",iv:bytes.subarray(0,12)},key,bytes.subarray(12));
}
export async function defaults(){return JSON.parse(new TextDecoder().decode(await unpack("album")))}

