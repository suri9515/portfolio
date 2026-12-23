import { timingSafeEqual } from 'node:crypto';
export const config={api:{bodyParser:{sizeLimit:'32kb'}}};
export default async function handler(req,res){
 const key=process.env.XAI_API_KEY,code=process.env.MADHU_ACCESS_TOKEN;
 const configured=Boolean(key&&code&&code.length>=24&&key!==code&&!/^xai-/i.test(code));
 res.setHeader('Cache-Control','private, no-store');
 if(req.method==='GET')return res.json({configured});
 if(req.method!=='POST'||!configured)return res.status(403).end();
 const got=Buffer.from(req.headers.authorization||''),expected=Buffer.from('Bearer '+code);
 if(got.length!==expected.length||!timingSafeEqual(got,expected))return res.status(401).end();
 const messages=req.body?.messages;
 if(!Array.isArray(messages)||![1,3,5,7].includes(messages.length)||messages.some((m,i)=>
   !m||Object.keys(m).length!==2||m.role!==(i%2?'assistant':'user')||typeof m.content!=='string'||!m.content.length||m.content.length>(i%2?1500:600)))return res.status(400).end();
 try{
 const response=await fetch('https://api.grok.com/v1/responses',{method:'POST',redirect:'error',signal:AbortSignal.timeout(55000),
 headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
 body:JSON.stringify({model:'grok-4.7',input:messages,store:false,max_output_tokens:1200,instructions:'You are Madhu. Reply in under 80 spoken words. You cannot perform actions or access devices.'})});
 if(!response.ok)return res.status(502).end();
 const answer=(await response.json()).output.filter(a=>a.type==='message').flatMap(a=>a.content).filter(c=>c.type==='output_text').map(c=>c.text).join(' ');
 if(!answer)return res.status(502).end();
 return res.json({reply:answer})
 }catch{return res.status(502).end()}
}
