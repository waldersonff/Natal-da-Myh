import {out} from "../../../lib/natal";
import {identity} from "../../../lib/guards";
import {readTree,guestView} from "../../../lib/tree";
export const dynamic="force-dynamic";
export async function GET(req:Request){
 if(await identity(req)!=="guest")return out({},403);
 const {data}=await readTree();
 return out({revision:0,data:guestView(data)});
}
