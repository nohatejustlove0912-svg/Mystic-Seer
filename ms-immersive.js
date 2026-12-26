/* Perspective-projected 3D armillary, procedural star field, responsive pointer depth.
   No external dependencies, permissions, tracking, or sound. */
(()=>{
const scene=document.querySelector('.celestial-stage'),canvas=document.getElementById('armillary'),sky=document.getElementById('celestial-field');
if(!scene||!canvas||!sky)return;
const ctx=canvas.getContext('2d'),bg=sky.getContext('2d');if(!ctx||!bg)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');let width=0,height=0,sw=0,sh=0,px=0,py=0,tx=0,ty=0,visible=true,raf=0;
let seed=43;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const stars=Array.from({length:155},()=>[rnd(),rnd(),rnd(),rnd()]);
function size(c,context){const b=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);c.width=Math.round(b.width*d);c.height=Math.round(b.height*d);context.setTransform(d,0,0,d,0,0);return [b.width,b.height]}
function resize(){[width,height]=size(canvas,ctx);[sw,sh]=size(sky,bg);drawSky();if(reduced.matches)draw(0)}
function drawSky(){bg.clearRect(0,0,sw,sh);for(const [x,y,r,a] of stars){bg.beginPath();bg.arc(x*sw,y*sh,.35+r*1.15,0,Math.PI*2);bg.fillStyle='rgba(232,210,172,'+(.13+a*.50)+')';bg.fill();if(r>.96){bg.strokeStyle='rgba(233,198,135,.35)';bg.beginPath();bg.moveTo(x*sw-4,y*sh);bg.lineTo(x*sw+4,y*sh);bg.moveTo(x*sw,y*sh-4);bg.lineTo(x*sw,y*sh+4);bg.stroke()}}}
function rotate(p,x,y,z){let [a,b,c]=p;[b,c]=[b*Math.cos(x)-c*Math.sin(x),b*Math.sin(x)+c*Math.cos(x)];[a,c]=[a*Math.cos(y)+c*Math.sin(y),-a*Math.sin(y)+c*Math.cos(y)];return [a*Math.cos(z)-b*Math.sin(z),a*Math.sin(z)+b*Math.cos(z),c]}
function draw(t){ctx.clearRect(0,0,width,height);let R=Math.min(width,height)*.36,cx=width/2,cy=height*.47;let time=t*.00016;
const project=([a,b,c])=>{let f=3.8/(3.8-c);return [cx+a*R*f,cy+b*R*f,c]};
const rings=[
[1,.89+py,.0+px,.2+time,'#d3ad73'],[1.03,1.30+py,.2+px,-.75-time*.65,'#d9b476'],[.83,.35+py,1.23+px,.5+time*.8,'#a67cc5'],[.95,1.45+py,-.55+px,1.35-time*.48,'#bc945a'],[1.14,.21+py,.09+px,time*.25,'#b48c55']
];
const segs=[];for(let j=0;j<rings.length;j++){const [r,x,y,z,color]=rings[j];let pts=[];for(let i=0;i<=144;i++){let a=i/144*Math.PI*2;pts.push(project(rotate([r*Math.cos(a),r*Math.sin(a),0],x,y,z)))}for(let i=0;i<144;i++){let a=pts[i],b=pts[i+1];segs.push({a,b,color,z:(a[2]+b[2])/2,j});}}
segs.sort((a,b)=>a.z-b.z);for(let s of segs){ // hide rear lines through core, leave visible silhouette
 if(s.z<0&&Math.hypot((s.a[0]+s.b[0])/2-cx,(s.a[1]+s.b[1])/2-cy)<R*.63)continue;
 ctx.globalAlpha=s.z<0?.25:.75;ctx.strokeStyle=s.color;ctx.lineWidth=s.j===4?1:1.4;ctx.beginPath();ctx.moveTo(s.a[0],s.a[1]);ctx.lineTo(s.b[0],s.b[1]);ctx.stroke();}
ctx.globalAlpha=1;
for(let i=0;i<12;i++){let a=i*Math.PI/6+time*.25;let p=project(rotate([1.14*Math.cos(a),1.14*Math.sin(a),0],.21+py,.09+px,0));ctx.fillStyle='#d9b476';ctx.beginPath();ctx.arc(p[0],p[1],i%3===0?2.6:1.4,0,2*Math.PI);ctx.fill();}
for(let j=0;j<3;j++){let [r,x,y,z,color]=rings[j];let a=time*(j+1)*1.4+j*2.2;let p=project(rotate([r*Math.cos(a),r*Math.sin(a),0],x,y,z));if(p[2]<0&&Math.hypot(p[0]-cx,p[1]-cy)<R*.63)continue;ctx.shadowColor=color;ctx.shadowBlur=12;ctx.fillStyle=j===2?'#d0a6ef':'#ffe6aa';ctx.beginPath();ctx.arc(p[0],p[1],3.7,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}
}
function tick(t){raf=0;if(!visible||document.hidden||reduced.matches)return;px+=(tx-px)*.045;py+=(ty-py)*.045;draw(t);raf=requestAnimationFrame(tick)}
function start(){if(!raf&&visible&&!document.hidden&&!reduced.matches)raf=requestAnimationFrame(tick);else if(reduced.matches)draw(0)}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0}
scene.addEventListener('pointermove',e=>{if(reduced.matches)return;const b=scene.getBoundingClientRect();tx=(e.clientX-b.left-b.width/2)/b.width*.55;ty=(e.clientY-b.top-b.height/2)/b.height*.55});scene.addEventListener('pointerleave',()=>{tx=ty=0});
new ResizeObserver(resize).observe(scene);new ResizeObserver(resize).observe(sky);
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;visible?start():stop()}).observe(scene);
document.addEventListener('visibilitychange',()=>{document.hidden?stop():start()});
reduced.addEventListener('change',()=>{stop();start()});resize();start();
if(matchMedia('(hover:hover) and (pointer:fine)').matches)document.querySelectorAll('.realm-card').forEach(card=>{card.addEventListener('pointermove',e=>{if(reduced.matches)return;const b=card.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;card.style.transform='rotateX('+(-y*9)+'deg) rotateY('+(x*9)+'deg) translateY(-3px)'});card.addEventListener('pointerleave',()=>card.style.transform='')});
})();
