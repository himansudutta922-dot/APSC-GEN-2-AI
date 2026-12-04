// Cloudflare Worker AI proxy. Set GEMINI_API_KEY as a Worker secret.
export default {
 async fetch(request, env) {
  const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type"};
  if(request.method==="OPTIONS") return new Response(null,{headers:cors});
  if(request.method!=="POST") return new Response("Use POST",{status:405,headers:cors});
  try {
   const {question,mode="teacher_and_strict_examiner"}=await request.json();
   if(!question) return Response.json({error:"Question is required"},{status:400,headers:cors});
   if(!env.GEMINI_API_KEY) return Response.json({error:"GEMINI_API_KEY secret is not configured"},{status:500,headers:cors});
   const prompt=`You are an APSC Assam Civil Services preparation mentor. Act as both a patient teacher and a strict examiner. Explain in simple Hindi-English mix when useful, use accurate structured explanations, ask a check question, and clearly flag uncertainty. For answer evaluation give marks, strengths, weaknesses and improvement. Mode: ${mode}. Student question: ${question}`;
   const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key="+env.GEMINI_API_KEY,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})});
   const j=await r.json(); if(!r.ok) return Response.json({error:j.error?.message||"AI provider error"},{status:r.status,headers:cors});
   const answer=j.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("\n")||"No answer returned.";
   return Response.json({answer},{headers:cors});
  } catch(e){return Response.json({error:"Invalid request"},{status:400,headers:cors})}
 }
};