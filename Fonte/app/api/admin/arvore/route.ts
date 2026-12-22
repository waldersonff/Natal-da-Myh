export const dynamic="force-dynamic";
export async function GET(){
 return new Response(null,{status:404,headers:{"Cache-Control":"no-store"}});
}
export async function PUT(){
 return new Response(null,{status:404,headers:{"Cache-Control":"no-store"}});
}
