Object.assign(Film,{dur:12,pics:'sam ring p-baursak cloud1 cloud2 mount room sun wing lake steppe snow leopard eagle herd'.split(' '),
 print:PRINTS.clean.replace('c*=1.', 'c=c*vec3(1.02,.98,.92)+vec3(.025,.018,.055)*(1.-c); c*=1.'),
 sheets:{leopard:{cols:4,n:11,fps:14},herd:{cols:3,n:12,fps:16},eagle:{cols:4,n:16,fps:15}}})
const X=W/2,Y=H/2,sx=W*.68,sy=H*.23
function captionKZ(s,t,x,y,w){
 text(s,x,y,w,P(205,190),'#fff1ca',{k:out(seg(t,0,.27)),sh:28,shc:'#421321'})
}
function air(t){
 let u=t>9?t-12:t,c=mix(CAM.hand(u,2),CAM.push(u+.6,2.8,.22,.065))
 let l=g.createLinearGradient(0,0,0,H*.76)
 l.addColorStop(0,'#155987');l.addColorStop(.61,'#f2ac83');l.addColorStop(1,'#ffdc8b');fill(l)
 glow(sx,sy,600,'255,180,65',.68)
 pic('sun',sx,sy,P(395,450),{r:u*.16})
 seen(c,.4,()=>{
 pic('cloud2',W*.16-u*70,H*.25,950)
 pic('mount',X-u*55,H*.53,P(2450,3100),{ay:0})})
 seen(c,1.5,()=>{for(let i=-1;i<=2;i++)pic('cloud1',W*.15+i*830-u*220,H*(.98+.08*Math.sin(i*4)),1260)})
 seen(c,1,()=>sprite('eagle',frameAt('eagle',u),W*(.41+.065*u),H*(.59-.05*u),P(920,875)*(1+.22*u),{ay:.5,r:-.09}))
}
function cat(t){
 let u=t-2.1,c=CAM.flee(u),w=P(276,455)*(1+P(.39,.53)*u)
 seen(c,.35,()=>cover('lake',1.16+.06*u))
 fill('#162755',.25);glow(W*.4,H*.33,530,'255,165,70',.5)
 seen(c,1,()=>{
 contact(X,H*.91,w*1.25)
 sprite('leopard',frameAt('leopard',u),X,H*.94,w)
 for(let i=0;i<8;i++){let a=(u+2+i/8)%1;puff(X+(i%2?1:-1)*w*(.18+.7*a),H*.89-a*130,90+a*280,.55*(1-a),'177,211,230')}
 })
 seen(c,1.7,()=>pic('snow',X+80*Math.sin(t),Y+120*u,2900,{r:u*.12}))
}
function plain(t,ghost=false){
 let u=t-4.6,w=P(1340,1030),s=stride('herd',w),c=CAM.run(u,s.T),y=H*.88
 if(!ghost){
 seen(c,.28,()=>{cover('steppe',1.34,-u*56,0,.35,.2);pic('cloud2',W*.75-u*65,H*.14,840,{a:.8})})
 seen(c,1,()=>{g.save();g.beginPath();g.rect(-W,H*.58,W*3,H);g.clip();scroll('steppe',u*s.speed+300,-H*.4,3200,H*1.6);g.restore()})
 fill('#d57934',.19);glow(W*.16,H*.35,800,'255,173,65',.58)
 g.save();g.globalAlpha=1-smooth(seg(t,6.7,7.34));seen(c,.3,()=>captionKZ('ДАЛА',u-.33,X-28*u,H*P(.285,.245),P(860,820)));g.restore()
 }
 for(let i=3;i>=0;i--){
 let b=i?w*(.39+i*.075):w,x=i?W*(i*.44-.52)+u*65:X+W*(.037*(u-1.6)-.055),h=i?H*(.61+i*.034):y
 seen(c,i?.8:1,()=>{
 if(!ghost)contact(x,h,b)
 sprite('herd',frameAt('herd',u,1+.023*i,i*4),x,h,b)
 if(!ghost)for(let j=0;j<5;j++)puff(x-b*(j*.19),h-25-j*10,b*(.08+j*.044),.44,'212,153,85')
 })
 }
}
function wall(t){
 cover('room',1.36+.035*(t-8),0,0,.49,.17*io(seg(t,8.8,9.8)))
 fill('#490915',.56)
}
function roof(t){wall(t);roofLayer(t)}
function roofLayer(t){
 let k=smooth(seg(t,6.7,8.1)),d=900*Math.pow(3.55,1-k)*(1-.065*(t-8.1)),r=d*.352
 g.save();g.beginPath();g.arc(X,Y,r,0,7);g.clip()
 let z=Math.min(1,Math.max(r/538,1-.415*k))
 g.drawImage(onto('land',()=>plain(t)),X*(1-z),Y*(1-z),W*z,H*z)
 g.restore()
 pic('ring',X,Y,d,{r:(t-8)*.27,a:smooth(seg(t,6.7,7.2))})
 glow(X,Y,r*1.25,'255,173,55',.19*k)
}
const tx=W*P(.62,.5),ty=H*P(.5,.59)
function tea(t){
 let u=t-9.3,c=mix(CAM.hand(u),CAM.push(u,2.6,.12))
 seen(c,1,()=>{
 let h=P(920,1250)
 glow(tx,ty,810,'250,146,37',.63)
 contact(tx,ty+h*.48,800)
 pic('sam',tx,ty,h*721/1400)
 for(let i=0;i<5;i++){let a=(u+2+i*.2)%1;puff(tx+65*Math.sin(a*5),ty-h*.37-a*440,60+a*170,.29*(1-a),'255,239,211')}
 glow(tx-85,ty,98,'255,200,89',.86)
 })
 seen(c,.35,()=>captionKZ('ҮЙГЕ',u-.22,W*P(.24,.5),H*P(.53,.208),P(705,815)))
 seen(c,1.6,()=>pic('p-baursak',W*.17,H*1.18,850,{r:.15}))
}
function home(t){wall(t);tea(t)}
T.tilt=(k,A,B,o)=>{
 let v=io(k);wall(o.t)
 g.save();g.translate(0,-v*1.32*H);roofLayer(o.t);g.restore()
 g.save();g.translate(0,(1-v)*1.32*H);tea(o.t);g.restore()
}
RIDE=[[-1,air],[2.1,cat,'cover',1.18,{pic:'wing',dir:1,dark:'#09162a'}],
[4.6,plain,'dust',1.3,t=>({rgb:'241,210,165',ghost:()=>plain(t,true)})],
[7.4,roof,'recede',1.4],[9.3,home,'tilt',1,t=>({t})],
[11.5,air,'iris',1,{x:tx-85,y:ty,X:sx,Y:sy,r:83,zoom:3.7}]]
T.recede=(k,A,B)=>B()
Film.fast=t=>Math.max(shutter(10)(t),t<8.8?3:1)
Film.draw=ride
