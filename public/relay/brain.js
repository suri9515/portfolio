'use strict';
// User-taught text is never executed, even when it resembles a command.
data.facts??=[];data.clips??=[];
const normalize=x=>x.toLowerCase().replace(/[?!.]+$/g,'').trim().replace(/\s+/g,' ');
function tokens(x){
 return new Set(normalize(x).split(' ').filter(w=>!['please','is','are','the','a','tell','me','what','about','does','mean','my'].includes(w)))
}
function similarity(q,k){
 const a=tokens(q),b=tokens(k);
 return 2*[...a].filter(w=>b.has(w)).length/(a.size+b.size||1)
}
let lastFact;
function teach(name,value){
 const k=normalize(name);
 if(!k||!value.trim())return say('Try teach DNS = Domain Name System');
 data.facts=data.facts.filter(f=>f.k!==k);
 data.facts.unshift({k,value:value.trim()});lastFact=k;say('Remembered “'+k+'” in this browser.');save()
}
function memory(){
 reply.hidden=false;reply.replaceChildren();
 el(reply,'strong','Local memory • '+data.facts.length);
 data.facts.forEach(({k,value})=>{
 const row=el(reply,'div',k+' — '+value+' ');btn(row,'Forget',()=>{forget(k);memory()})
 });
 btn(reply,'Teach an answer',()=>draft('teach '));
}
function forget(k){
 const before=data.facts.length;data.facts=data.facts.filter(f=>f.k!==k);
 say(before===data.facts.length?'I don’t have that saved.':'Forgot “'+k+'”.');save()
}
function brain(s){
 let m;const q=normalize(s);
 if((m=s.match(/^(?:teach|remember)\s+(.+?)\s*(?:=|:|\s+is\s+)\s*(.+)$/i)))teach(m[1],m[2]);
 else if(/^(?:show )?(?:my )?memory$/.test(q))memory();
 else if(q==='forget that'&&lastFact)forget(lastFact);
 else if(q.startsWith('forget '))forget(q.slice(7));
 else if(/^(?:hi|hello|hey)(?: relay)?$/.test(q)){
 const name=data.facts.find(f=>f.k==='my name')?.value;
 say('Hello'+(name?', '+name:'')+'. You have '+data.tasks.filter(t=>!t.done).length+' open tasks.')
 }else if(/^(?:list|show|read)(?: my)? tasks$/.test(q))say(data.tasks.map((t,i)=>(i+1)+'. '+(t.done?'✓ ':'')+t.text).join('\n')||'Your list is clear.');
 else if(/^(?:what (?:is|should i do) next|next task)$/.test(q))say(data.tasks.find(t=>!t.done)?.text||'Your list is clear.');
 else if((m=s.match(/^remind me to (.+)$/i)))run('task '+m[1]);
 else if(/^(?:help|commands)$/.test(q))guide(false);
 else if(/^(?:what(?:'s| is) (?:the )?)?(time|date)(?: is it)?$/.test(q))return false;
 else{
 const topic=q.replace(/^(?:what is |what's |who is |ask |tell me about |explain |recall )/,'');
 const found=data.facts.find(f=>f.k===topic);
 if(found){lastFact=found.k;say(found.value)}
 else if(topic!==q||s.endsWith('?')){
 const ranked=data.facts.map(f=>[similarity(topic,f.k),f]).filter(([score])=>score>=.55).sort((a,b)=>b[0]-a[0]);
 say(ranked.length?'Which memory did you mean?':'I haven’t learned that yet.');
 for(const [,f] of ranked.slice(0,3))btn(reply,f.k,()=>{lastFact=f.k;say(f.value)});
 btn(reply,'Teach me',()=>draft('teach '+topic+' = '))
 }else return false
 }
 return true
}
$('ai').onclick=memory;
// Short, speaker-specific templates. Compare normalized log-band energy with dynamic time warping.
function distance(a,b){
 let prev=Array(b.length+1).fill(Infinity);prev[0]=0;
 for(const x of a){
 const row=[Infinity];
 b.forEach((y,j)=>{
 const cost=1-x.reduce((sum,v,k)=>sum+v*y[k],0);
 row.push(cost+Math.min(prev[j],prev[j+1]+.025,row[j]+.025))
 });prev=row
 }
 return prev[b.length]/Math.max(a.length,b.length)
}
let session=null;
const wakeButton=$('madhu');
function stopListening(){
 const old=session;session=null;
 old?.stream?.getTracks().forEach(t=>t.stop());
 old?.ctx?.close();
 $('mic').classList.remove('on');
 wakeButton.setAttribute('aria-pressed','false');
 wakeButton.classList.remove('ready');wakeButton.textContent='Hey Madhu · Off';
 if(old?.mode==='wake')$('badge').textContent=local?'WINDOWS • LOCAL':'ON-DEVICE • RELAY 4'
}
function sample(an,bins,rate){
 an.getFloatFrequencyData(bins);
 const bands=Array(20).fill(-90);
 for(let i=1;i<bins.length;i++){
 const hz=i*rate/an.fftSize;if(hz<100||hz>=6000)continue;
 const k=Math.min(19,Math.floor(20*Math.log(hz/100)/Math.log(60)));
 bands[k]=Math.max(bands[k],bins[i])
 }
 if(Math.max(...bands)<=-57)return null;
 const mean=bands.reduce((a,b)=>a+b)/bands.length;
 const centered=bands.map(n=>n-mean),norm=Math.hypot(...centered)||1;
 return centered.map(n=>+(n/norm).toFixed(4))
}
function suggestCommand(frames){
 const matches=data.clips.map(c=>({command:c.command,d:distance(frames,c.frames)})).sort((a,b)=>a.d-b.d);
 if(!matches.length||matches[0].d>.29||matches[1]&&matches[1].d-matches[0].d<.015)return say('No clear match. Try again or type a command.');
 const choice=matches[0].command;say('Did you mean “'+choice+'”?');
 btn(reply,'Run shortcut',()=>run(choice));btn(reply,'Cancel',()=>say('Cancelled.'))
}
function wakeMatch(frames){
 const ref=data.madhu;
 if(frames.length<6||frames.length<ref.length*.57||frames.length>ref.length*1.65)return false;
 const score=distance(frames,ref);
 return score<.22&&!data.clips.some(c=>distance(frames,c.frames)<score+.015)
}
async function listen(command,mode='single'){
 stopListening();
 const active=session={mode};
 if(mode==='wake'){
 $('badge').textContent='WAITING FOR HEY MADHU';wakeButton.textContent='Stop listening';wakeButton.setAttribute('aria-pressed','true')
 }
 try{
 const stream=await navigator.mediaDevices.getUserMedia({audio:true});
 if(active!==session){stream.getTracks().forEach(t=>t.stop());return}
 active.stream=stream;
 const ctx=active.ctx=new AudioContext();await ctx.resume();
 if(active!==session)return;
 const src=ctx.createMediaStreamSource(stream),an=ctx.createAnalyser();an.fftSize=2048;an.smoothingTimeConstant=0;src.connect(an);
 const bins=new Float32Array(an.frequencyBinCount);
 $('mic').classList.add('on');reply.hidden=false;
 const waiting='Listening for “Hey Madhu” • Pause after the phrase.';
 reply.textContent=mode==='wake'?waiting:mode==='train'?'Say “Hey Madhu” now • 2.5 seconds':'Speak now • 2.5 seconds';
 let frames=[],quiet=0,awake=false,deadline=performance.now()+2500;
 while(active===session&&!document.hidden){
 await new Promise(resolve=>setTimeout(resolve,32));
 if(active!==session||document.hidden)return;
 if(!stream.active)throw Error();
 const frame=sample(an,bins,ctx.sampleRate);
 if(mode!=='wake'){
 if(frame)frames.push(frame);
 if(performance.now()<deadline)continue;
 if(frames.length<6)return say('No clear phrase. Try again in a quiet room.');
 if(mode==='train'){
 data.madhu=frames;say('Wake phrase saved. Tap Hey Madhu to enable listening.');save()
 }else if(command){
 data.clips=data.clips.filter(c=>c.command!==command);data.clips.unshift({command,frames});say('Shortcut saved. Tap the microphone to try it.');save()
 }else suggestCommand(frames);
 return
 }
 if(window.speechSynthesis?.speaking||modal.open){frames=[];quiet=0;continue}
 if(frame){frames.push(frame);quiet=0}else quiet++;
 if(awake&&performance.now()>deadline){
 awake=false;frames=[];quiet=0;wakeButton.classList.remove('ready');$('badge').textContent='WAITING FOR HEY MADHU';reply.textContent=waiting;continue
 }
 if(!frames.length||quiet<10&&frames.length<80)continue;
 const chunk=frames;frames=[];quiet=0;
 if(!awake){
 if(!wakeMatch(chunk))continue;
 awake=true;deadline=performance.now()+5500;wakeButton.classList.add('ready');
 $('badge').textContent='AWAKE • SAY YOUR SHORTCUT';reply.textContent='I’m listening. Say your trained command now.';
 }else if(chunk.length>=6){
 awake=false;wakeButton.classList.remove('ready');$('badge').textContent='WAITING FOR HEY MADHU';
 suggestCommand(chunk)
 }
 }
 }catch{if(session===active)say('Microphone unavailable. Check permission or use typed commands.')}
 finally{if(session===active)stopListening()}
}
function configureWake(){
 $('heading').textContent='Hey Madhu';const g=$('guide');g.replaceChildren();
 el(g,'p','Record “Hey Madhu” in a quiet room. Each time you enable listening, keep this page visible. Say the wake phrase, wait for the awake indicator, then say a trained shortcut. Confirm the suggestion before it runs.');
 el(g,'p','Audio is processed here. Only a sound pattern is saved. Matching is approximate. Stop listening or hide this tab to release the microphone.');
 if(data.madhu&&data.clips.length)btn(g,'Start listening',()=>{modal.close();listen(null,'wake')});
 btn(g,data.madhu?'Retrain Hey Madhu':'Record Hey Madhu',()=>{modal.close();listen(null,'train')});
 btn(g,'Train a command',()=>{modal.close();train()});
 if(data.madhu)btn(g,'Forget wake phrase',()=>{delete data.madhu;save();modal.close();say('Wake phrase removed.')});
 modal.showModal()
}
wakeButton.onclick=()=>{
 if(session){stopListening();reply.textContent='Microphone stopped.';return}
 configureWake()
};
function hideMic(){
 if(session){stopListening();reply.textContent='Microphone stopped. Enable listening again when ready.'}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hideMic()});
window.addEventListener('pagehide',hideMic);
function train(){stopListening();
 $('heading').textContent='Train a voice shortcut';const g=$('guide');g.replaceChildren();
 el(g,'p','Type a command, then record a short phrase. Relay stores a sound pattern locally. Matching is approximate, so review each suggestion.');
 const input=el(g,'input','');input.placeholder='Example: daily briefing';input.maxLength=180;input.value=field.value;
 btn(g,'Record phrase',()=>{if(!input.value.trim())return input.focus();modal.close();listen(input.value.trim())});
 data.clips.forEach(c=>btn(g,'Remove “'+c.command+'”',()=>{data.clips=data.clips.filter(x=>x!==c);save();modal.close()}));
 modal.showModal()
}
$('wake').onclick=train;$('mic').onclick=()=>data.clips.length?listen():train();
