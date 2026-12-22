// Imports de texto ficam no Worker. Só a rota autenticada entrega o painel.
import page from "./painel.html?raw";
import admin from "./admin.css?raw";
import extras from "./adminextra.css?raw";
import plus from "./editorplus.css?raw";
import editor from "./editor.js?raw";
import controls from "./adminextra.js?raw";
import media from "./editorplus.js?raw";

const styles:Record<string,string>={"admin.css":admin,"adminextra.css":extras,"editorplus.css":plus};
const scripts:Record<string,string>={"editor.js":editor,"adminextra.js":controls,"editorplus.js":media};
export const shell=page
 .replace(/<link href="([^"?]+)(?:\?[^"]*)?" rel="stylesheet">/g,(tag,name)=>styles[name]?'<style>'+styles[name]+'</style>':tag)
 .replace(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g,(tag,name)=>scripts[name]?'<script>'+scripts[name].replace(/<\/script/gi,'<\\/script')+'</script>':tag);
