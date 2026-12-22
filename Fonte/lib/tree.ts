import {firstWords} from "./words";
import {introSong} from "./natal";
import {defaults, invitation} from "./guards";
import {originalLetter} from "./letter";

export async function readTree(){
 const [original,carta]=await Promise.all([defaults(),originalLetter(invitation())]);
 const base={...original,...carta,dictionary:firstWords()};
 const data=base;
 data.dictionary??=firstWords();
 data.salutation??=data.to+",";
 data.voucherYear??=carta.voucherYear;
 // Preserve no álbum as fotos que, na versão anterior, só apareciam nos presentes.
 const themes=["moda","lanche","salao"];
 for(const config of new Set([data,base])){
   const treePics=new Set(config.moments.map((m:{pic:number})=>m.pic));
   config.galleryExtras??=config.gifts.map((g:{pic?:number})=>g.pic)
     .filter((n:number)=>Number.isInteger(n)&&!treePics.has(n));
   config.gifts=config.gifts.map((g:{title:string;highlight?:string;text:string;art?:string},i:number)=>({
     title:g.title,highlight:g.highlight??"",text:g.text,art:g.art??themes[i]
   }));
   for(const song of config.playlist){
     if(song.url==="https://www.youtube.com/watch?v=Y_hdQXQfsNg")song.url=introSong;
   }
 }
 return {row:null,base,data};
}
export function publicPhotos(data:Awaited<ReturnType<typeof readTree>>['data']){
 const used=new Set(data.moments.map((item:{pic:number})=>item.pic).concat(data.galleryExtras,data.picks));
 return data.photos.map(({x,y,z,horizontal,src}:{x:number,y:number,z:number,horizontal:boolean,src:string},i:number)=>
   ({x,y,z,horizontal,src:used.has(i)?src:""}));
}
export function guestView(data:Awaited<ReturnType<typeof readTree>>['data']){
 const playlist=data.playlist.filter((song:{url:string})=>song.url===introSong||song.url.startsWith("/api/som/"))
     .map((song:{url:string,bpm:number})=>({url:song.url,bpm:song.bpm}));
 const {id,to,from,date,ordinal,year,greeting,signature,treeIntro,salutation,closing,finalTitle,end,post,intro,
   music,snow,lights,speed,colors,galleryExtras,gifts,voucherYear,letter,picks}=data;
 const moments=data.moments.map(({pic}:{pic:number})=>({pic}));
 return {id,to,from,date,ordinal,year,greeting,signature,treeIntro,salutation,closing,finalTitle,end,post,intro,
   music,snow,lights,speed,colors,galleryExtras,gifts,voucherYear,letter,picks,moments,photos:publicPhotos(data),playlist};
}
