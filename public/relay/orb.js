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
