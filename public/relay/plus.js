async function statusReport(){
 try{const r=await fetch('/status',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});say((await r.json()).reply)}
 catch{say('Restart the Windows helper.')}
}
function advanced(s){
 if(/^system status$/i.test(s)){if(local)statusReport();else guide(true)}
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
