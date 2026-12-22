export const metadata={title:"Nosso Natal • Um convite especial",robots:{index:false,follow:false},description:"Uma árvore de Natal com as nossas lembranças.",icons:{icon:"/assets/estrela.webp"}};
export const viewport={width:"device-width",initialScale:1,viewportFit:"cover",themeColor:"#19244c"};
export default function Layout({children}:{children:React.ReactNode}){
  return <html lang="pt-BR"><body style={{margin:0,background:'#19244c'}}>{children}</body></html>;
}
