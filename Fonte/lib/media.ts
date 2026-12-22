import {out} from "./natal";
import {identity,unpack} from "./guards";
import {guestView,readTree} from "./tree";
const headers=(mime:string)=>({"Content-Type":mime,"Cache-Control":"private,no-store","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'"});
type Context={params:Promise<{id:string}>};
export function media(kind:"som"|"foto"){
 return {
 async get(req:Request,ctx:Context){
   if(await identity(req)!=="guest")return out({},403);
   const {id}=await ctx.params;
   if(kind!=="foto"||!/^wm(?:[0-9]|1[01])$/.test(id))return out({},404);
   const view=guestView((await readTree()).data);
   if(!view.photos.some((photo:{src:string})=>photo.src==="assets/"+id+".webp"))return out({},404);
   return new Response(await unpack(id),{headers:headers("image/webp")});
 }
 };
}
