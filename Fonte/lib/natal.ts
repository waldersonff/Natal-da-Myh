import {z} from "zod";
export function out(data:unknown,status=200){
 return Response.json(data,{status,headers:{"cache-control":"private, no-store","X-Content-Type-Options":"nosniff"}});
}
export function sameSite(r:Request,area:"painel"|"convite"="painel"){
 const from=r.headers.get("Origin");
 return Boolean(from && new URL(r.url).origin===from && r.headers.get("x-natal")===area);
}
const t=(max:number)=>z.string().trim().min(1).max(max);
export const uuid=z.string().uuid();
const pic=z.number().int().min(0).max(11);
const source=z.string().regex(/^(?:assets\/wm(?:[0-9]|10|11)\.webp|\/api\/foto\/[a-f0-9-]{36})$/);
const range=z.number().finite().min(0).max(100);
const song=z.string().regex(/^\/api\/som\/[a-f0-9-]{36}$/);
export const introSong="assets/noite-v6.bin";
const track=z.object({title:t(85),url:z.union([song,z.literal(introSong),z.string().max(600).regex(/^https:\/\/(?:(?:www\.|music\.|m\.)?youtube(?:-nocookie)?\.com|youtu\.be)\//i)]),bpm:z.number().min(35).max(200)});
const unit=z.object({title:t(54),text:t(520),pic});
export const payload=z.object({revision:z.number().int().nonnegative(), data:z.object({
 id:uuid, to:t(22),from:t(22), date:z.string().date(),ordinal:z.number().int().min(1).max(150),year:z.number().int().min(1900).max(2200),
 greeting:t(65),signature:t(42),treeIntro:t(120),timerTitle:t(100),mailTitle:t(110),salutation:t(90).optional(),closing:z.string().trim().max(90),finalTitle:t(100),end:t(600),post:z.string().max(500),
 intro:t(240),cabin:t(1600),sad:t(1600),miss:t(1600),question:t(170),voice:z.union([z.literal(""),song]),playlist:z.array(track).max(12),
 dictionary:z.array(z.object({term:t(55),meaning:t(600),pic:pic.nullable()})).max(100).optional(),
 journal:z.array(z.object({title:t(70),text:z.string().max(700),src:z.union([source,z.literal("")]),date:z.union([z.string().date(),z.literal("")]),fulfilled:z.boolean()})).max(120),
 music:z.boolean(),snow:z.boolean(),lights:z.boolean(),speed:z.number().min(.5).max(2),
 photos:z.array(z.object({src:source,horizontal:z.boolean().optional(),x:range,y:range,z:z.number().min(.55).max(2),label:t(80)})).length(12),
 moments:z.array(unit).length(10),galleryExtras:z.array(pic).max(12),
 gifts:z.array(unit.omit({pic:true}).extend({art:z.enum(["moda","lanche","salao"]),highlight:z.string().trim().max(48).optional()})).length(3),
 voucherYear:z.number().int().min(1900).max(2200).optional(),
 letter:z.array(t(4000)).length(3),picks:z.array(pic).length(3),stamp:pic,
 colors:z.array(z.enum(["pearl","pink","berry","blue"])).length(10)
})});
