'use strict';
const $=id=>document.getElementById(id), cv=document.querySelector('canvas'),ctx=cv.getContext('2d');
const local=location.origin==='http://127.0.0.1:8765',dialog=document.querySelector('dialog');
const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
let active=false,recognizer,pending,awake=0,speaking=false,busy=false,history=[],controller,session=0,turn=0,restarts=0;
let token='',configured=false,data={tasks:[],notes:[],end:0};
try{Object.assign(data,JSON.parse(localStorage.getItem('relay.v1')))}catch{}
const sites={youtube:'https://www.youtube.com/',gmail:'https://mail.google.com/',github:'https://github.com/',linkedin:'https://www.linkedin.com/',whatsapp:'https://web.whatsapp.com/',calendar:'https://calendar.google.com/'};
const apps=['notepad','calculator','paint','task manager','snipping tool','character map','pictures','desktop','music','videos','downloads','documents','explorer'];
function add(parent,tag,text){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e}
function render(){
 for(const type of ['tasks','notes']){
 const root=$(type);root.replaceChildren();
 if(!data[type].length)add(root,'div','Nothing saved yet.').className='empty';
 data[type].forEach((v,i)=>add(root,'div',(i+1)+'. '+(v.done?'✓ ':'')+v.text).className='item')
 }}
function save(){render();try{localStorage.setItem('relay.v1',JSON.stringify(data));return true}catch{say('Temporary only. Browser storage is unavailable.');return false}}
function state(){
 $('badge').textContent=!active?'MICROPHONE OFF':speaking?'SPEAKING':busy?'WORKING':pending?'CONFIRM OR CANCEL':awake>Date.now()?'AWAKE • SPEAK NOW':'LISTENING FOR HEY MADHU';
 $('listen').textContent=active?'Stop listening':'Start listening';$('listen').setAttribute('aria-pressed',String(active))
}
function detach(){const r=recognizer;recognizer=null;if(r)r.abort()}
function stop(){
 session++;turn++;active=speaking=busy=false;pending=null;awake=0;controller?.abort();detach();window.speechSynthesis?.cancel();state()
}
function say(text){
 $('answer').textContent=text;$('action').replaceChildren();
 if(!active||!window.speechSynthesis){state();return}
 const id=++turn;detach();speaking=true;state();speechSynthesis.cancel();
 const line=new SpeechSynthesisUtterance(text.slice(0,600));line.lang='en-IN';
 const voice=speechSynthesis.getVoices().find(v=>v.localService&&/^en/i.test(v.lang));if(voice)line.voice=voice;
 const resume=()=>{if(id!==turn||!speaking)return;speaking=false;if(awake)awake=Date.now()+10000;if(pending)pending.until=Date.now()+15000;state();setTimeout(startMic,350)};
 line.onend=line.onerror=resume;speechSynthesis.speak(line);setTimeout(resume,60000)
}
function startMic(){
 if(!active||speaking||busy||recognizer||document.hidden)return;
 const r=recognizer=new Recognition();r.lang='en-IN';r.continuous=false;r.interimResults=false;
 r.onresult=e=>{if(recognizer!==r)return;restarts=0;const text=e.results[e.resultIndex][0].transcript;detach();processVoice(text);setTimeout(startMic,400)};
 r.onerror=e=>{if(recognizer===r&&!['no-speech','aborted'].includes(e.error)){stop();say('Speech recognition stopped ('+e.error+'). Check microphone access and internet, then restart.')}};
 r.onend=()=>{if(recognizer!==r)return;recognizer=null;if(Date.now()-started<700&&++restarts>4){stop();say('Your browser paused voice access. Tap Start listening again.');return}setTimeout(startMic,350)};
 const started=Date.now();try{r.start()}catch{stop();say('Voice input unavailable. Try Chrome or Edge.')}
}
$('listen').onclick=()=>{
 if(active){stop();say('Listening stopped.');return}
 if(!Recognition)return say('This browser does not support voice input. Try Chrome or Edge.');
 active=true;session++;restarts=0;state();$('answer').textContent='Say “Hey Madhu” to begin.';startMic()
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active){stop();say('Listening paused. Tap Start listening to resume.')}});
window.addEventListener('pagehide',stop);
function confirmAction(description,fn){pending={fn,until:Date.now()+15000};say(description+' Say confirm or cancel.')}
function processVoice(raw){
 if(!active||busy||speaking)return;
 const s=raw.trim().replace(/[.?!]+$/,'').trim(),wake=s.match(/^hey[,\s]+(?:madhu|madhoo|madu|madhuu)\b[,.!\s]*(.*)$/i);
 const cmd=(wake?wake[1]:s).trim(),q=cmd.toLowerCase();
 if(q==='stop listening'){stop();say('Listening stopped.');return}
 if(pending){
 const p=pending;pending=null;
 if(p.until>Date.now()&&q==='confirm'){p.fn();state();return}
 say('Cancelled.');return
 }
 if(!wake&&Date.now()>=awake)return;
 awake=0;if(!cmd){awake=Date.now()+10000;say('Yes?');return}
 $('heard').textContent=cmd;dispatch(cmd,q);state()
}
function go(label,url){
 confirmAction(label,()=>{
 $('answer').textContent='Opening '+label+'. If blocked, use the link below.';$('action').replaceChildren();
 const a=add($('action'),'a',label);a.href=url;a.rel='noopener noreferrer';a.click()
 })
}
async function post(path,body){
 const id=session;busy=true;state();detach();controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),65000);
 try{
 const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json',...(token&&path==='/api/madhu'?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body),signal:controller.signal});
 if(id!==session)return;
 if(!r.ok)throw Error(String(r.status));
 const result=r.status===204?'Launch requested.':(await r.json()).reply;
 if(id!==session)return;
 if(body.messages)history=[...body.messages,{role:'assistant',content:result.slice(0,1500)}].slice(-6);
 say(result)
 }catch(e){if(id===session)say(e.message==='401'?'Check the access code in Grok setup.':'Request failed. Check setup, connection and API credits.')}
 finally{clearTimeout(timer);if(id===session){busy=false;state();setTimeout(startMic,400)}}
}
function dispatch(cmd,q){
 let m;
 if(/^(stop|cancel)$/.test(q))return say('Cancelled.');
 if(/^(?:hello|hi|help|what can you do)$/.test(q))return say('I can manage tasks, notes and timers, open apps, prepare messages and ask Grok. Say Hey Madhu before each command.');
 if(/^(?:what(?: is|’s|'s) (?:the )?)?(time|date)(?: is it)?$/.test(q))return say(q.includes('date')?new Date().toLocaleDateString('en-IN',{dateStyle:'full'}):new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}));
 if((m=cmd.match(/^(?:(?:add|create|take|make) (?:a )?(?:task|note)(?: to)?|task|note|remind me to)\s+(.+)/i))){
 const isNote=/^(?:(?:add|create|take|make) (?:a )?)?note\b/i.test(cmd);
 data[isNote?'notes':'tasks'].unshift({text:m[1],done:false});if(save())say(isNote?'Note saved.':'Task added.');return
 }
 if(/^(?:show|read|list)(?: me)?(?: my)? (tasks|notes)$/.test(q)||/^(daily )?briefing$/.test(q)){
 const list=q.endsWith('notes')?data.notes:data.tasks;
 return say(list.slice(0,8).map((v,i)=>(i+1)+'. '+(v.done?'Done. ':'')+v.text).join('\n')||'Your list is empty.')
 }
 if((m=q.match(/^(complete|delete) (task|note) (?:number )?(\d+|one|two|three|four|five)$/))){
 const i=(Number(m[3])||['','one','two','three','four','five'].indexOf(m[3]))-1,list=data[m[2]+'s'];
 if(!list[i]||m[1]==='complete'&&m[2]==='note')return say('Check the item number and type.');
 return confirmAction(m[1]+' '+list[i].text,()=>{if(m[1]==='delete')list.splice(i,1);else list[i].done=true;if(save())say('Done.')})
 }
 if(q==='cancel timer'){data.end=0;if(save())say('Timer cleared.');return}
 if((m=q.match(/^(?:set (?:a )?)?timer (?:for )?(\d+|one|two|three|five|ten) (second|minute|hour)s?$/))){
 const n=(Number(m[1])||({one:1,two:2,three:3,five:5,ten:10})[m[1]])*({second:1,minute:60,hour:3600})[m[2]];
 if(n<1||n>86400||data.end)return say('Choose up to 24 hours and cancel any existing timer.');
 data.end=Date.now()+n*1000;if(save())say('Timer started. Keep this page open.');return
 }
 if((m=q.match(/^(?:open|launch|start) (.+)$/))){
 const name=m[1].replace('you tube','youtube').replace('git hub','github').replace('note pad','notepad');
 if(Object.hasOwn(sites,name))return go(name,sites[name]);
 if(apps.includes(name))return local?confirmAction('Open '+name+'?',()=>post('/launch',{name})):say('Use the local Windows helper for PC apps.');
 return say('That app is not on my allowed list.')
 }
 if(q==='system status')return local?post('/status',{}):say('Use the local helper for system status.');
 if((m=cmd.match(/^(search(?: for)?|directions to|youtube) (.+)$/i)))return go(cmd,(/directions/i.test(m[1])?'https://www.google.com/maps/dir//':/youtube/i.test(m[1])?'https://www.youtube.com/results?search_query=':'https://www.google.com/search?q=')+encodeURIComponent(m[2]));
 if((m=cmd.match(/^(call|text|whatsapp) (\+?[\d -]+?)(?: (?:saying|message) (.+))?$/i))){
 const number=m[2].replace(/[ -]/g,''),msg=encodeURIComponent(m[3]||'');
 if(!/^\+?\d{6,15}$/.test(number))return say('Please repeat the phone number.');
 return go(cmd,q.startsWith('call')?'tel:'+number:q.startsWith('text')?'sms:'+number+'?body='+msg:'https://wa.me/'+number.replace('+','')+'?text='+msg)
 }
 if((m=cmd.match(/^draft (?:an )?email (.+)$/i)))return go(cmd,'mailto:?body='+encodeURIComponent(m[1]));
 if(q==='clear chat'){history=[];return say('Chat cleared.')}
 if(!configured||!local&&!token)return say('Grok needs setup. Open Grok setup for instructions. Local commands are available.');
 const prompt=cmd.replace(/^ask grok[ ,]*/i,'').trim();
 if(!prompt||prompt.length>600)return say('Please ask a shorter question.');
 confirmAction('Send this question and recent chat to Grok?',()=>post(local?'/grok':'/api/madhu',{messages:[...history,{role:'user',content:prompt}]}))
}
setInterval(()=>{
 if(pending&&pending.until<Date.now()&&!speaking){pending=null;say('Confirmation expired.')}
 if(awake&&awake<Date.now()&&!speaking)awake=0;
 const secs=Math.ceil((data.end-Date.now())/1000);
 $('clock').textContent=data.end?'Timer • '+Math.max(0,secs)+'s':'';
 if(data.end&&secs<=0){data.end=0;save();say('Time is up.')}
 state()
},500);
function info(setup){
 if(active)stop();
 const g=$('guide');g.replaceChildren();$('heading').textContent=setup?'Connect Grok':'Voice guide';
 if(setup){
 add(g,'p','Windows or Android with Python • Extract the package and run python relay.py --grok in a terminal, or use Start Madhu.cmd on Windows. Enter your xAI key only at the hidden terminal prompt. Use the local page it opens.');
 if(!local)add(g,'a','Download Madhu package').href='./Relay-Windows.zip';
 add(g,'a','xAI console').href='https://console.x.ai/';
 if(!local&&configured){
 add(g,'p','Enter your private server access code for this tab. Never enter an API key here.');
 const input=add(g,'input','');input.type='password';input.autocomplete='off';input.placeholder='Server access code';
 add(g,'button','Use code').onclick=()=>{if(input.value.length<24||/^xai-/i.test(input.value))return;token=input.value;input.value='';dialog.close();$('status').textContent='Grok • code entered'}
 }else if(!local)add(g,'p','Hosted Grok is disabled until the site owner sets XAI_API_KEY and MADHU_ACCESS_TOKEN (a separate random secret, at least 24 characters) in Vercel and redeploys.');
 add(g,'p','No keys are saved by this page. Local and hosted data stay separate. To clear this session, reload.')
 }else{
 for(const text of ['Tap Start listening and allow microphone access. Say “Hey Madhu” and wait for “Yes?”, or give the whole command in one sentence. Keep the tab visible.','Hey Madhu, take a note interview on Monday','Hey Madhu, read my tasks','Hey Madhu, set a timer for five minutes','Hey Madhu, open Notepad','Hey Madhu, directions to Bengaluru','Hey Madhu, text 5550100 saying I am on my way','Hey Madhu, draft an email I am available on Friday','Hey Madhu, ask Grok to explain DNS','Say “confirm” or “cancel” when prompted. Say “stop listening” to turn off the microphone. Voice matching is not identity verification.'])add(g,'p',text)
 }
 dialog.showModal()
}
$('setup').onclick=()=>info(true);$('help').onclick=()=>info(false);$('close').onclick=()=>dialog.close();
render();state();
fetch(local?'/capabilities':'/api/madhu',{cache:'no-store'}).then(r=>r.json()).then(v=>{configured=v.configured===true}).catch(()=>{}).finally(()=>{$('status').textContent=configured?(local?'Grok • key loaded':'Grok • access code required'):'Grok • setup needed'});
if(!local&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
