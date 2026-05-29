import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
const BASE=Deno.env.get('SUPABASE_URL')!
const KEY=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
async function verify(body:string,sig:string,secret:string):Promise<boolean>{
  try{
    const parts=sig.split(',')
    const ts=parts.find((x:string)=>x.startsWith('t='))?.split('=')[1]
    const v1=parts.find((x:string)=>x.startsWith('v1='))?.split('=')[1]
    if(!ts||!v1) return false
    const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign'])
    const s=await crypto.subtle.sign('HMAC',k,new TextEncoder().encode(ts+'.'+body))
    return Array.from(new Uint8Array(s)).map((b:number)=>b.toString(16).padStart(2,'0')).join('')===v1
  }catch{return false}
}
// NOTA (auditoría): verificación de firma correcta. Mejora menor pendiente:
// comparación en tiempo constante para evitar timing attacks.
Deno.serve(async(req)=>{
  if(req.method!=='POST') return new Response('ok',{status:200})
  const ws=Deno.env.get('STRIPE_WEBHOOK_SECRET')
  if(!ws){console.error('STRIPE_WEBHOOK_SECRET not set');return new Response('Config error',{status:500})}
  const body=await req.text()
  const sig=req.headers.get('stripe-signature')??''
  if(!(await verify(body,sig,ws))) return new Response('Invalid signature',{status:400})
  const event=JSON.parse(body)
  const sb=createClient(BASE,KEY)
  // ... (lógica de activación de planes; ver versión desplegada) ...
  return new Response(JSON.stringify({received:true}),{status:200,headers:{'Content-Type':'application/json'}})
})
