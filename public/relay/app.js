'use strict';
const $=id=>document.getElementById(id), field=$('query'),reply=$('reply'), modal=document.querySelector('dialog');
const local=location.origin==='http://127.0.0.1:8765', key='relay.v1';
const apps=['notepad','calculator','paint','downloads','documents','explorer'];
const sites={youtube:'https://www.youtube.com/',gmail:'https://mail.google.com/',github:'https://github.com/',linkedin:'https://www.linkedin.com/',whatsapp:'https://web.whatsapp.com/',calendar:'https://calendar.google.com/',chatgpt:'https://chatgpt.com/'};
let data={tasks:[],notes:[],end:0},sound=false,install;
try{Object.assign(data,JSON.parse(localStorage.getItem(key)))}catch{}
function el(parent,tag,text){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e}
function btn(parent,text,fn){const b=el(parent,'button',text);b.onclick=fn;return b}
function link(parent,title,url){const a=el(parent,'a',title);a.href=url;a.rel='noopener noreferrer';if(url.startsWith('https:'))a.target='_blank';return a}
function say(text){
 reply.hidden=false;reply.replaceChildren();el(reply,'div',text);
 if(sound && window.speechSynthesis){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(text))}
}
function render(){
 for(const type of ['tasks','notes']){
 const list=$(type);list.replaceChildren();
 if(!data[type].length)el(list,'div',type==='notes'?'Keep an idea here.':'Your list is clear.').className='empty';
 data[type].forEach((item,i)=>{
 const row=el(list,'div','');row.className='item';
 if(type==='tasks'){const box=el(row,'input','');box.type='checkbox';box.checked=item.done;box.setAttribute('aria-label',item.text);box.onchange=()=>{item.done=box.checked;save()}}
 el(row,'span',item.text);
 btn(row,'×',()=>{data[type].splice(i,1);say('Removed.');btn(reply,'Undo',()=>{data[type].splice(i,0,item);say('Restored.');save()});save()}).setAttribute('aria-label','Remove '+item.text)
 })
 }
}
function save(){render();try{localStorage.setItem(key,JSON.stringify(data))}catch{say('Storage unavailable. Changes are temporary.')}}
function draft(s){field.value=s;field.focus()}
function guide(setup){
 $('heading').textContent=setup?'Device setup':'Try a command';
 const g=$('guide');g.replaceChildren();
 if(setup){
 el(g,'p','Android • Open this page in Chrome and choose Add to Home screen. Call, text and directions open a draft or map for you to review.');
 if(install)btn(g,'Install Relay',()=>install.prompt());
 el(g,'p','Windows • For local apps, install Python 3, extract the ZIP and run Start Relay.cmd. Use the local tab it opens. Close the terminal to stop it.');
 if(!local)link(g,'Download Windows helper (ZIP)','./Relay-Windows.zip');
 el(g,'p','Each browser keeps its own notes and tasks. There is no remote access or sync. Voice input may send audio to your browser provider. Timers need an open, awake tab.');
 }else{
 for(const [title,items] of [['Organize',['task Review my resume','note Project idea','timer 5 minutes','cancel timer','time','date']],['Web',['search Python tutorials','youtube relaxing music','directions to Bengaluru','open gmail','open github','open linkedin','open whatsapp','open calendar','open chatgpt']],['Phone',['call ','text ','share ']],['Windows helper',apps.map(x=>'open '+x)]]){
 el(g,'p',title);items.forEach(s=>btn(g,s.trim(),()=>{modal.close();draft(s)}))}
 el(g,'p','Use text followed by a number and message. Tap a suggestion to edit it first.');
 }
 modal.showModal()
}
$('help').onclick=()=>guide(false);$('setup').onclick=()=>guide(true);$('close').onclick=()=>modal.close();
$('addTask').onclick=()=>draft('task ');$('addNote').onclick=()=>draft('note ');
$('voice').onclick=()=>{if(!window.speechSynthesis)return say('Speech output unavailable.');sound=!sound;$('voice').textContent=sound?'Sound on':'Sound off';if(!sound)speechSynthesis.cancel()};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e});
const examples=['Open YouTube','Timer 5 minutes','Directions to ',local?'Open Notepad':'Search '];
examples.forEach(s=>btn($('suggest'),s.trim(),()=>draft(s)));
if(local)$('badge').textContent='WINDOWS • LOCAL';
function tick(){
 if(!data.end){$('hint').textContent='Type a command or tap the microphone.';return}
 const sec=Math.ceil((data.end-Date.now())/1000);
 if(sec<=0){data.end=0;save();say('Time is up!');navigator.vibrate?.([200,100,200]);return}
 $('hint').textContent='Timer • '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')
}
setInterval(tick,500);
function run(raw){
 const s=raw.trim().replace(/^(?:hey relay[, ]*|please )/i,'').replace(/[.!]$/,'');
 let m;
 if(!s)return guide(false);
 if((m=s.match(/^(?:add |create )?(task|note)\s+(.+)/i))){
 const type=m[1].toLowerCase();data[type+'s'].unshift({text:m[2],done:false});say(type==='note'?'Note saved.':'Task added.');save();return}
 if(/^(?:what(?:'s| is) (?:the )?)?(time|date)(?: is it)?\??$/i.test(s))return say(/date/i.test(s)?new Date().toLocaleDateString(undefined,{dateStyle:'full'}):new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}));
 if(/^cancel timer$/i.test(s)){data.end=0;say('Timer cleared.');save();tick();return}
 if((m=s.match(/^(?:set (?:a )?)?timer (?:for )?(\d+) *(s|sec(?:onds?)?|m|min(?:utes?)?|h|hours?)$/i))){
 const seconds=Number(m[1])*({s:1,m:60,h:3600}[m[2][0].toLowerCase()]);
 if(seconds<1||seconds>86400)return say('Choose between 1 second and 24 hours.');
 if(data.end)return say('A timer is running. Say cancel timer first.');
 data.end=Date.now()+seconds*1000;say('Timer started. Keep this tab open and awake.');save();tick();return}
 if((m=s.match(/^(?:open|launch|start) (.+)$/i))){
 const name=m[1].toLowerCase();
 if(Object.hasOwn(sites,name)){say('Ready to open '+m[1]+'.');link(reply,'Open '+m[1],sites[name]);return}
 if(apps.includes(name)){
 if(!local)return guide(true);
 say('Open '+name+' on this PC?');btn(reply,'Confirm',async e=>{
 e.target.disabled=true;
 try{const result=await fetch('/launch',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name})});say(result.ok?'Launch requested.':'Could not open that app. Check that it is installed.')}catch{say('Restart the Windows helper.')}
 });return}}
 if((m=s.match(/^(search(?: for)?|google|youtube|directions to|maps) (.+)$/i))){
 const url=/^youtube/i.test(s)?'https://www.youtube.com/results?search_query=':/^(maps|directions)/i.test(s)?'https://www.google.com/maps/dir/?api=1&destination=':'https://www.google.com/search?q=';
 say(m[2]);link(reply,'Continue ↗',url+encodeURIComponent(m[2]));return}
 if((m=s.match(/^(call|text) (\+?\d{6,15})(?: (.+))?$/i))){
 const call=m[1].toLowerCase()==='call';if(call&&m[3])return say('Enter the phone number without spaces.');
 say((call?'Call ':'Text ')+m[2]+(m[3]?' — '+m[3]:''));
 link(reply,call?'Open dialer':'Open message draft',call?'tel:'+m[2]:'sms:'+m[2]+'?body='+encodeURIComponent(m[3]||''));return}
 if((m=s.match(/^share (.+)/i))&&navigator.share){say(m[1]);btn(reply,'Share…',()=>navigator.share({text:m[1]}).catch(()=>say('Sharing cancelled.')));return}
 say('I don’t recognize that command.');btn(reply,'See examples',()=>guide(false))
}
$('bar').onsubmit=e=>{e.preventDefault();const s=field.value;field.value='';run(s)};
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
$('mic').onclick=()=>{
 if(!Speech)return say('Voice input unavailable here. Use the keyboard microphone or type.');
 if(!sessionStorage.getItem('relay.mic')){if(!confirm('Your browser may process speech online. Start voice input?'))return;sessionStorage.setItem('relay.mic','1')}
 const rec=new Speech();rec.lang='en-IN';rec.onstart=()=>{$('mic').classList.add('on');$('mic').disabled=true;field.placeholder='Listening…'};
 rec.onend=()=>{$('mic').classList.remove('on');$('mic').disabled=false;field.placeholder='Enter a command'};
 rec.onerror=()=>say('Could not hear you. Check microphone permission and try again.');
 rec.onresult=e=>run(e.results[0][0].transcript);rec.start()
};
render();tick();
if('serviceWorker' in navigator&&!local)navigator.serviceWorker.register('./sw.js').catch(()=>{});
const cv=document.querySelector('canvas'),ctx=cv.getContext('2d');
function wave(ms){
 const w=cv.width=cv.clientWidth*2,h=cv.height=cv.clientHeight*2;
 const grad=ctx.createLinearGradient(0,0,w,0);
 ['#745ffc00','#9466ff','#e9cafa','#6efbe3','#6efbe300'].forEach((c,i)=>grad.addColorStop(i/4,c));
 ctx.strokeStyle=grad;ctx.globalCompositeOperation='lighter';
 for(let i=0;i<42;i++){
 ctx.beginPath();ctx.globalAlpha=.12;ctx.lineWidth=1.7;
 for(let x=0;x<=w;x+=3){const u=x/w-.5;const a=Math.exp(-21*u*u);const y=h*(.5+a*(.25*Math.sin(17*u+ms/1400+i*.076)+.18*Math.sin(28*u-ms/2000+i*.026)));ctx.lineTo(x,y)}
 ctx.stroke()}
}
wave(0);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{if(!document.hidden)wave(performance.now())},65);
