let waking=false,listener,historyLocal=[],busy=false;
function stopWake(){
 waking=false;listener?.abort();$('wake').classList.remove('active');$('wake').textContent='Hey Relay · Off'
}
$('wake').onclick=()=>{
 if(waking)return stopWake();
 if(!Speech)return say('Voice recognition unavailable. Try Chrome or Edge.');
 if(!confirm('Listen while this page stays visible? Your browser may send microphone audio online, including speech before the wake phrase. Tap again to stop.'))return;
 waking=true;$('wake').classList.add('active');$('wake').textContent='Listening · Stop';
 const rec=listener=new Speech();rec.lang='en-IN';rec.continuous=true;
 rec.onresult=e=>{
 for(let i=e.resultIndex;i<e.results.length;i++){
 const m=e.results[i][0].transcript.trim().match(/^hey relay[, ]+(.+)/i);
 if(waking&&m&&!window.speechSynthesis?.speaking){
 if(/^stop listening/i.test(m[1]))stopWake();else run(m[1])
 }
 }};
 rec.onerror=e=>{if(waking&&e.error!=='no-speech'){stopWake();say('Listening stopped. Check microphone access.')}};
 rec.onend=()=>setTimeout(()=>{if(waking&&listener===rec)try{rec.start()}catch{stopWake()}},400);
 rec.start()
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopWake()});
async function request(path,payload){
 if(busy)return say('Wait for the current answer.');
 busy=true;reply.hidden=false;reply.textContent='Working…';
 try{
 const res=await fetch('/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
 if(!res.ok)throw Error();
 const answer=(await res.json()).reply;
 if(path==='chat')historyLocal=[...payload.messages,{role:'assistant',content:answer.slice(0,4000)}].slice(-8);
 say(answer)
 }catch{say(path==='astra'?'Astra unavailable. Check the helper’s API key, access, credits and internet connection.':path==='chat'?'Start Ollama and run ollama pull llama3.2:1b.':'Restart the Windows helper.')}
 finally{busy=false}
}
function advanced(s){
 const match=s.match(/^(?:ask )?astra[ ,]+(.+)/i);
 if(match){
 if(!local){guide(true);return true}
 stopWake();reply.hidden=false;reply.replaceChildren();
 el(reply,'div','Paid GPT-6.3 Astra request • Only this question will be sent to OpenAI.').className='prompt';
 el(reply,'div',match[1]);
 btn(reply,'Send to Astra',()=>request('astra',{prompt:match[1]}));btn(reply,'Cancel',()=>say('Cancelled.'))
 }else if(/^ask /i.test(s)){
 if(local)request('chat',{messages:[...historyLocal,{role:'user',content:s.slice(4)}]});else guide(true)
 }else if(/^clear chat$/i.test(s)){historyLocal=[];say('Local chat memory cleared.')}
 else if(/^system status$/i.test(s)){if(local)request('status',{});else guide(true)}
 else if(/^(daily )?briefing$/i.test(s)){
 const todo=data.tasks.filter(x=>!x.done);say(new Date().toLocaleString()+'\n'+todo.length+' tasks left. '+todo.slice(0,3).map(x=>x.text).join(' • ')+(data.end?'\nTimer running.':''))
 }else if(/^focus mode$/i.test(s)){run('timer 25 minutes')}
 else if(/^complete task \d+$/i.test(s)){
 const task=data.tasks[Number(s.split(' ').pop())-1];if(task){task.done=true;say('Completed '+task.text);save()}else say('No task at that position.')
 }else if(/^find note /i.test(s)){say(data.notes.filter(x=>x.text.toLowerCase().includes(s.slice(10).toLowerCase())).map(x=>x.text).join('\n')||'No matching note.')}
 else if(/^calculate /i.test(s)){
 const m=s.slice(10).match(/^(-?\d+(?:\.\d+)?)\s*(plus|minus|times|divided by|[+*/x-])\s*(-?\d+(?:\.\d+)?)$/i);
 if(!m){say('Try calculate 18 times 4.');return true}
 const a=+m[1],b=+m[3],op=m[2].toLowerCase(),n=['+','plus'].includes(op)?a+b:['-','minus'].includes(op)?a-b:['/','divided by'].includes(op)?a/b:a*b;
 say(Number.isFinite(n)?String(+n.toPrecision(12)):'Undefined result.')
 }else return false;
 return true
}
$('ai').textContent='AI chat';
$('ai').onclick=()=>{
 if(!local)return guide(true);
 $('heading').textContent='Choose a model';const g=$('guide');g.replaceChildren();
 el(g,'p','Ollama runs locally and keeps four exchanges in this tab. Astra uses your paid OpenAI API account and receives one question per confirmation.');
 for(const [label,prefix] of [['Local • free','ask '],['Astra • paid','astra ']])btn(g,label,()=>{modal.close();draft(prefix)});
 modal.showModal()
};
function orbit(time){
 const w=cv.width=cv.clientWidth*2,h=cv.height=cv.clientHeight*2;
 ctx.translate(w/2,h/2);ctx.globalCompositeOperation='lighter';
 const r=h*.37,t=time/2400;
 const glow=ctx.createRadialGradient(0,0,0,0,0,r*1.5);
 glow.addColorStop(0,'#6247e059');glow.addColorStop(1,'#422bd600');ctx.fillStyle=glow;ctx.fillRect(-w/2,-h/2,w,h);
 for(let i=0;i<38;i++){
 ctx.beginPath();ctx.strokeStyle=i%3?'#8662fd45':'#44ddd987';ctx.lineWidth=1.4;
 for(let j=0;j<=160;j++){
 const a=j*Math.PI/80,k=r*(.92+.09*Math.sin(a*3+t+i*.17)+.055*Math.cos(5*a-t+i*.1));
 const x=k*Math.cos(a),y=k*Math.sin(a)*Math.cos(i*.08+t*.2),b=t*.24+i*.04;
 ctx.lineTo(x*Math.cos(b)-y*Math.sin(b),x*Math.sin(b)+y*Math.cos(b))
 }ctx.stroke()}
}
orbit(0);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{if(!document.hidden)orbit(performance.now())},65)
