import sealed from "./carta.json";

// A carta com os vales fica apenas no servidor. As edições salvas no painel têm prioridade.
export async function originalLetter(invitation:string){
  const bytes=new TextEncoder();
  const input=await crypto.subtle.importKey("raw",bytes.encode(invitation),"HKDF",false,["deriveKey"]);
  const key=await crypto.subtle.deriveKey({
    name:"HKDF",hash:"SHA-256",salt:bytes.encode("natal-wm-carta-v9"),info:bytes.encode("convite")
  },input,{name:"AES-GCM",length:256},false,["decrypt"]);
  const raw=Uint8Array.from(atob(sealed.content),c=>c.charCodeAt(0));
  const clear=await crypto.subtle.decrypt({name:"AES-GCM",iv:raw.subarray(0,12)},key,raw.subarray(12));
  return JSON.parse(new TextDecoder().decode(clear)) as {
    salutation:string,letter:[string,string,string],closing:string,post:string,
    gifts:Array<{title:string,highlight:string,text:string,pic:number}>,voucherYear:number
  };
}
