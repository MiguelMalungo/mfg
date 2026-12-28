import{A as e,B as t,Gt as n,I as r,K as i,L as a,M as o,N as s,_n as c,a as l,g as u,i as d,k as f,l as p,ln as m,nn as h,q as g,qt as _,rt as v,tn as y,vn as b,x,yn as S,z as C}from"./three.core-CX-HbF2M.js";import{t as w}from"./bake-Nj3jGyph.js";import{c as T,l as ee,n as E,t as te}from"./plumes-lj0_P0M5.js";import{t as D}from"./feather-tile.frag-DdHUWPx3.js";import{a as O,c as ne,l as re,n as ie,t as k}from"./surfaces-0j-rpsZS.js";import{c as A,l as j,o as M,s as ae}from"./feather-mesh-C_Fpinar.js";import{t as oe}from"./sparks-BkAHzufb.js";import{i as se,o as N,t as ce}from"./surface.vert-BgNHbX5I.js";import{t as le}from"./dust-vr6zT4Tn.js";import{n as ue,t as P}from"./ease-WNsE76jG.js";import{t as de}from"./quad.vert-DwOObcSm.js";import{t as et}from"./embers-CiVwCgaf.js";import{t as tt}from"./foliage-BMPq68XM.js";import{_ as nt,a as rt,l as it,m as at,n as ot,p as F,t as st,u as ct}from"./stretches-D0oGmKmN.js";import{a as lt}from"./surfaces-DPtTIPj7.js";import{r as I}from"./light-BKrLYgNe.js";import{t as ut}from"./quad-0J2MwVou.js";import{n as dt,t as en}from"./old-stair-Cs881cQf.js";import{t as tn}from"./masonry-DeGYeOVu.js";import{t as nn}from"./patiently-DYlbuh_z.js";import{n as L,r as rn}from"./wing--KCy8QOf.js";var R={start:1.4,mouth:7.8,stair:15.9},z={half:.78,from:-16.35,to:-19.7,steps:12,rise:.19,tread:.279,way:2.2,wayHigh:1.72},B=20.9,V={s:47,half:9.2,high:20},H={half:34,from:-14,to:64},an=[{x:-3.05,s:21.9,wide:1.5,high:2.35,tall:!0,rest:.42},{x:-4.3,s:22.5,wide:3,high:1.5,rest:.5},{x:-1.95,s:23,wide:1.9,high:.75,rest:.6},{x:2.15,s:22.7,wide:2.8,high:1.05,rest:.45},{x:3.9,s:23.2,wide:2.4,high:1.35,rest:.4},{x:1.95,s:18.3,wide:1.7,high:1,rest:.35},{x:2.55,s:17.6,wide:2.3,high:3.2,tall:!0,rest:.28},{x:-2.7,s:18.9,wide:1.1,high:.5,rest:.7},{x:-6.6,s:13.2,wide:2.4,high:1.2,rest:.6},{x:7.2,s:10.8,wide:2.6,high:1.3,rest:.6},{x:-5.6,s:3.4,wide:1.9,high:.9,rest:.75},{x:5.4,s:-2.6,wide:2.2,high:1.1,rest:.7},{x:-4.2,s:-6.4,wide:2,high:1.5,tall:!0,rest:.55},{x:9.2,s:19.5,wide:1.7,high:2.5,tall:!0,rest:.5},{x:-9.4,s:20.4,wide:3.2,high:1.5,rest:.6},{x:12.5,s:28,wide:4.4,high:2,rest:.55},{x:-13.5,s:31,wide:4.8,high:2.2,rest:.6},{x:14.5,s:5,wide:4,high:1.9,rest:.6},{x:-15,s:7,wide:4.2,high:2,rest:.6}],on=[.5,.5,.5],sn=[.27,.255,.24],cn=[.12,.105,.095],U=(e,t)=>Math.max(Math.abs(e)-z.half,-z.from-t,t+z.to);function ln(e){let[t,n]=[F(e.fork(`waves`),3.4),F(e.fork(`bumps`),.85)],r=(e,r)=>j(.25,2.2,U(e,r))*A(.45,1,j(.4,2.2,Math.abs(e)))*(1-.7*Math.exp(-((Math.hypot(e,r-B)/1.1)**2)))*(.085*t(e,r)+.026*n(e,r))+.22*j(14,32,Math.hypot(e,r-14))*t(e*.31,r*.31),i=dn(r,e.fork(`earth`)),a=new tn,o=new tn;en(a,z,e.fork(`steps`)),er(a,e.fork(`rim`)),tr(a,r,e.fork(`stones`)),nr(o,r,e.fork(`wood`));let s=(e,t,n)=>t<-.03&&U(e,-n)<.06?dt(z,e,t,n):Math.max(0,t-r(e,-n));return{earth:i,stone:a.finish(s),wood:o.finish(s),growing:ir(r,e.fork(`stalks`)),height:r,triangles:i.getIndex().count/3+a.triangleCount+o.triangleCount}}function un(e,t,n,r,i,a){let o=new Set(a),s=e=>r+i*Math.max(0,n[0]-e,e-n[1]);for(let e=n[0];e<t;e+=s(e))o.add(e);for(let t=n[0];t>e;t-=s(t))o.add(t);o.add(e).add(t);let c=[...o].sort((e,t)=>e-t);return c.filter((e,t)=>a.includes(e)||t===0||t===c.length-1||![c[t-1],c[t+1]].some(t=>a.includes(t)&&Math.abs(t-e)<r*.4))}function dn(e,t){let n=z.half+.02,r=un(-H.half,H.half,[-3.2,3.2],.36,.2,[-n,n]),i=un(H.from,H.to,[1,25],.4,.17,[-z.from-.02,-z.to+.02]),[a,o]=[F(t.fork(`ash`),2.3),F(t.fork(`tone`),1.4)],s=[],c=[],u=[],f=[];for(let t of i)for(let n of r){let r=e(n,t),i=.12,[l,d]=[(e(n+i,t)-e(n-i,t))/(2*i),(e(n,t+i)-e(n,t-i))/(2*i)],f=Math.hypot(l,1,d);s.push(n,r,-t),c.push(-l/f,1/f,d/f);let p=an.reduce((e,r)=>e+Math.exp(-(((n-r.x)/(r.tall?.8:.35+r.wide*.42))**2)-((t-r.s)/.75)**2),0),m=Math.exp(-Math.max(0,U(n,t))/.25);u.push(M(.42+.5*a(n,t)),M(p),M(.5+.22*o(n,t)),M(1-.35*m))}let p=r.length;for(let e=0;e<i.length-1;e++)for(let t=0;t<p-1;t++){if(U((r[t]+r[t+1])/2,(i[e]+i[e+1])/2)<0)continue;let n=e*p+t;f.push(n,n+1,n+p+1,n,n+p+1,n+p)}let[m,h,g,_,v]=[z.half+.05,-.02,-z.steps*z.rise-.2,z.from+.02,z.to-z.way-.06],y=-z.steps*z.rise+z.wayHigh+.36,b=(e,[t,n,r])=>{let i=s.length/3;for(let i of e)s.push(...i),c.push(t,n,r),u.push(0,0,.5,0);f.push(i,i+1,i+2,i,i+2,i+3)};b([[-m,g,_],[-m,g,v],[-m,h,v],[-m,h,_]],[1,0,0]),b([[m,g,v],[m,g,_],[m,h,_],[m,h,v]],[-1,0,0]),b([[-m,g,v],[m,g,v],[m,h,v],[-m,h,v]],[0,0,1]),b([[-m,y,v],[m,y,v],[m,y,z.to-.05],[-m,y,z.to-.05]],[0,-1,0]),b([[-m,y,z.to-.05],[m,y,z.to-.05],[m,h,z.to-.05],[-m,h,z.to-.05]],[0,0,1]);let x=new l;return x.setAttribute(`position`,new d(new Float32Array(s),3)),x.setAttribute(`normal`,new d(new Float32Array(c),3)),x.setAttribute(`tint`,new d(new Uint8Array(u.map(e=>Math.round(e*255))),4,!0)),x.setAttribute(`stone`,new d(new Float32Array(s.length/3*2),2)),x.setIndex(f),x.computeBoundingSphere(),x}function er(e,t){let n={joint:.012,groove:.06,round:.02,dome:-.004},r=r=>it(e,r,n,{height:.028+t.gauss()*.014,tiltX:t.gauss()*.02,tiltS:t.gauss()*.02},()=>-.12,ct(t,.12,on)),[i,a,o]=[z.half-.01,-z.from+.01,-z.to-.01];for(let e of[-1,1])for(let n=a-.38;n<o+.3;){let a=t.range(.42,.85),o=i+t.range(.26,.44),s=[[e*i,n],[e*(o+t.gauss()*.03),n],[e*o,n+a],[e*i,n+a]];t.chance(.1)||r(e>0?s:s.reverse()),n+=a+.012}for(let[e,n]of[[a-t.range(.34,.42),a],[o,o+t.range(.3,.4)]])for(let a=-i+.012;a<i-.1;){let o=Math.min(t.range(.36,.7),i-.012-a);r([[a,e+t.gauss()*.02],[a+o,e],[a+o,n],[a,n]]),a+=o+.012}}function tr(e,t,n){for(let r=0;r<46;r++){let i=n.range(2.5,30),a=(n.chance(.5)?1:-1)*n.range(.75,7);if(U(a,i)<.6||Math.hypot(a,i-20.9)<1.2)continue;let o=n.range(.05,.13)*(r%7==0?2.1:1);rt(e,[o*n.range(1,1.6),o*n.range(.6,1),o],at([a,t(a,i)+o*n.range(-.1,.25),-i],n.range(0,6.3),n.gauss()*.3,n.gauss()*.3),ct(n,.14,sn),n)}}function nr(e,t,n){let r=()=>ct(n,.2,cn);for(let[i,a,o]of[[-3.6,6.2,1.15],[-4,9,.7],[-4.3,12.2,1.3],[-4.9,15.4,.45],[4.6,4.8,.9],[5.2,7.9,1.25],[5.5,13.4,.6]]){let s=t(i,a),[c,l]=[n.gauss()*.14,n.gauss()*.14],u=Array.from({length:5},(e,t)=>[i+c*t/4,s-.1+(o+.1)*t/4,-a+l*t/4]);nt(e,u,e=>.068*(1-.72*e*e),r(),{sides:7,knots:n,uneven:.1,closed:!0})}for(let[i,a,o]of[[-8.6,15.5,6.4],[9.8,23.5,7.6],[-12.5,34,8.8]])rr(e,i,t(i,a)-.15,-a,o,r,n.fork(`tree ${a}`))}function rr(e,t,n,r,i,a,o){let s=(t,n,r,i,c,l)=>{let u=l===0?9:5,d=[t],[f,p]=[n,r];for(let e=1;e<=u;e++){let[t,n,r]=d[e-1],a=i/u;d.push([t+Math.cos(f)*Math.cos(p)*a,n+Math.sin(p)*a,r+Math.sin(f)*Math.cos(p)*a]),f+=o.gauss()*.28,p+=o.gauss()*.16+(l>0?.05:0)}if(nt(e,d,e=>c*(1-.8*e),a(),{sides:l===0?7:4,knots:o,uneven:.09}),l>=2)return;let m=l===0?7:3;for(let e=0;e<m;e++){let t=l===0?A(.42,1,e/(m-1)):A(.35,.95,e/(m-1)),n=d[Math.round(t*u)];s(n,o.range(0,6.283),o.range(.15,.95),i*o.range(.28,.46)*(1.2-.5*t),c*(1-.8*t)*.62+.006,l+1)}};s([t,n,r],o.range(0,6.283),1.5,i,.21,0)}function ir(e,t){let n=[],r=Math.PI/2,i=(e,t)=>U(e,t)>.3&&Math.hypot(e,t-20.9)>1,a=(t,n)=>[t,e(t,n)-.02,-n],o=(i,o,s,c)=>{let[l,u]=[t.range(0,6.283),r-Math.abs(t.gauss())*.13],d=[.078*c,.05*c,.028*c];n.push({kind:`stalk`,root:a(i,o),yaw:l,lift:u,bend:t.gauss()*.1,length:s,width:t.range(.0045,.0085),loose:.035,colour:d});for(let r=t.int(3);r>0;r--){let r=t.range(.3,.85)*s,a=[i-Math.sin(l)*Math.cos(u)*r,e(i,o)+Math.sin(u)*r,-o-Math.cos(l)*Math.cos(u)*r];n.push({kind:`blade`,root:a,yaw:t.range(0,6.283),lift:t.range(.2,1.1),bend:t.range(.8,2.2),length:t.range(.16,.42),width:t.range(.006,.013),loose:.1,colour:[.098*c,.064*c,.034*c]})}t.chance(.55)&&n.push({kind:`barley`,root:[i-Math.sin(l)*Math.cos(u)*s*.97,e(i,o)+Math.sin(u)*s*.97,-o-Math.cos(l)*Math.cos(u)*s*.97],yaw:l,lift:u-t.range(.1,.5),bend:0,length:t.range(.13,.22),width:t.range(.04,.06),loose:.05,colour:[.086*c,.055*c,.03*c]})},s=(i,o)=>{let[s,c,l]=[t.range(0,6.283),r-.04-Math.abs(t.gauss())*.16,t.range(.85,1.42)];n.push({kind:`stalk`,root:a(i,o),yaw:s,lift:c,bend:0,length:l,width:t.range(.008,.013),loose:.03,colour:[.066,.04,.025]});let u=t=>[i-Math.sin(s)*Math.cos(c)*t*l,e(i,o)+Math.sin(c)*t*l,-o-Math.cos(s)*Math.cos(c)*t*l],d=t.range(.1,.19);n.push({kind:`umbel`,root:u(.985),yaw:s,lift:c,bend:0,length:d,width:d*t.range(.7,.95),loose:.05,colour:[.052,.032,.02]});for(let e=0;e<7;e++){let r=A(.38,.99,(e+t.next()*.6)/7),i=t.range(.6,1.15),a=t.range(.085,.15)*(1.15-.4*r);n.push({kind:t.chance(.3)?`dry`:`ivy`,root:u(r),yaw:s+e*2.4,lift:t.range(-.5,.75),bend:0,roll:t.gauss()*.4,length:a*1.2,width:a,loose:.07,colour:[.05*i,.047*i,.022*i]})}};for(let[e,n,r,i]of[[.2,4.6,58,.42],[8.7,10.7,50,.36]]){for(let a=0;a<r;a++){let r=(t.chance(.5)?1:-1)*(i+1.9*t.next()**1.5);o(r,t.range(e,n),t.range(.7,1.45)*(Math.abs(r)<.4?.88:1),t.range(.55,1.1))}for(let r=0;r<16;r++){let i=A(e+.35,n,(r+t.next())/16);s((r%2?1:-1)*Math.max(.3,(i-e+.9)*t.range(.17,.3)),i)}}for(let e=0;e<420;e++){let e=t.range(-6,27),o=(t.chance(.5)?1:-1)*(.5+8.5*t.next()**1.3);i(o,e)&&n.push({kind:`stalk`,root:a(o,e),yaw:t.range(0,6.283),lift:r-Math.abs(t.gauss())*.32,bend:t.gauss()*.2,length:t.range(.07,.3),width:t.range(.005,.009),loose:.01,colour:[.055,.042,.033]})}return n}var ar=new URL(`row-D9w8dPbR.webp`,import.meta.url).href,or=new URL(`tall-BzRyu_IG.webp`,import.meta.url).href,sr=`// Flames, one moment after the other. Between two of them everything goes on rising, so that
// thirty moments a second look like as many as the screen can show.
in vec4 vAt;
in vec2 vBright;
uniform mediump sampler2DArray tRow;
uniform mediump sampler2DArray tTall;
uniform float uMoment;
layout(location = 0) out vec4 outColor;

const float MOMENTS = 72.0;

void main() {
  float moment = uMoment + vAt.z, now = floor(moment), part = moment - now;
  now = mod(now, MOMENTS);
  bool tall = vAt.w > 0.5;
  // Toward its ends there is less to burn, and the flames are low.
  float high = vAt.y / mix(1.0, 0.16, smoothstep(0.30, 1.0, abs(vBright.y) + 0.10 * sin(vAt.x * 23.0)));
  if (high > 1.0) discard;
  float v = high - (part - 0.5) * (tall ? 0.045 : 0.060) * smoothstep(0.03, 0.30, high);
  float gas = tall ? texture(tTall, vec3(vAt.x, v, now)).r : texture(tRow, vec3(vAt.x, v, now)).r;
  // The square root was kept. Where the grass itself burns there is no straight edge to be seen.
  gas *= gas * smoothstep(0.0, 0.07, high + 0.03 * sin(vAt.x * 37.0)) * smoothstep(1.0, 0.85, abs(vBright.y));
  float dense = 1.0 - exp(-gas * (tall ? 2.6 : 4.2));
  // Thin gas is red, much of it is yellow, and only the heart of a fire is nearly white.
  vec3 color = mix(vec3(1.0, 0.155, 0.012), vec3(1.0, 0.36, 0.050), smoothstep(0.02, 0.40, dense));
  color = mix(color, vec3(1.0, 0.58, 0.145), smoothstep(0.35, 0.95, dense));
  // Where many of them stand one behind the other one still sees the one in front.
  outColor = vec4(color * (dense * vBright.x), dense * min(vBright.x, 1.0) * 0.72);
}
`,cr=`in vec4 at;       // where in the picture, which moment, which of the two pictures
in vec2 bright;   // and how near an end of the fire this is
out vec4 vAt;
out vec2 vBright;
void main() {
  vAt = at;
  vBright = bright;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}
`,lr=30,ur={row:{url:ar,columns:8},tall:{url:or,columns:16}},dr=84/136;async function ei({url:e,columns:r},i){let a=await nn(async()=>{let t=new Image;return t.src=e,await t.decode(),t}),[o,s]=[a.naturalWidth/r,a.naturalHeight/Math.ceil(72/r)],c=document.createElement(`canvas`);[c.width,c.height]=[a.naturalWidth,a.naturalHeight];let l=c.getContext(`2d`,{willReadFrequently:!0});if(!l)throw Error(`The flames could not be read`);l.drawImage(a,0,0);let{data:d}=l.getImageData(0,0,c.width,c.height),f=new Uint8Array(o*s*72);for(let e=0;e<72;e++){let[t,n]=[e%r*o,Math.floor(e/r)*s];for(let r=0;r<s;r++){let i=((n+s-1-r)*c.width+t)*4,a=(e*s+r)*o;for(let e=0;e<o;e++)f[a+e]=d[i+e*4]}}let h=new u(f,o,s,72);return h.format=n,h.type=m,h.unpackAlignment=1,h.wrapS=i?_:p,h.wrapT=p,h.magFilter=C,h.minFilter=t,h.generateMipmaps=!0,h.needsUpdate=!0,h}async function ti(){let[e,t]=await Promise.all([ei(ur.row,!0),ei(ur.tall,!1)]);return{row:e,tall:t}}var ni=9,ri=class{pictures;most;mesh;buffer;numbers;moment={value:0};eye=new b;corner=0;constructor(e,t){this.pictures=e,this.most=t,this.numbers=new Float32Array(t*4*ni),this.buffer=new r(this.numbers,ni),this.buffer.setUsage(x);let n=new l;n.setAttribute(`position`,new a(this.buffer,3,0)),n.setAttribute(`at`,new a(this.buffer,4,3)),n.setAttribute(`bright`,new a(this.buffer,2,7));let i=new Uint16Array(t*6);for(let e=0;e<t;e++)i.set([0,1,2,0,2,3].map(t=>e*4+t),e*6);n.setIndex(new d(i,1)),this.mesh=new g(n,new h({glslVersion:f,vertexShader:cr,fragmentShader:sr,side:2,...N,uniforms:{tRow:{value:e.row},tTall:{value:e.tall},uMoment:this.moment}})),this.mesh.frustumCulled=!1,this.mesh.matrixAutoUpdate=!1,this.mesh.renderOrder=7,this.mesh.layers.set(1)}begin(e,t){this.moment.value=e*lr%72,this.eye.copy(t.position),this.corner=0}put(e,t,n,r,i,a,o,s,c){let{numbers:l}=this,u=this.corner++*ni;l[u++]=e,l[u++]=t,l[u++]=n,l[u++]=r,l[u++]=i,l[u++]=a,l[u++]=+!!o,l[u++]=s,l[u]=c}stand(e,t,n,r,i,a,{tall:o=!1,bright:s=1,leans:c=0}={}){if(i<.02||s<=0||this.corner+4>this.most*4)return;let[l,u]=[e-this.eye.x,n-this.eye.z],d=Math.hypot(l,u)||1,[f,p]=[-u/d*r*.5,l/d*r*.5],m=c*i,h=a*7.31%1>.5,g=o?0:a*3.7%1,_=o?1:r/(i*2.18),[v,y]=h?[g+_,g]:[g,g+_],b=a*72,x=+!o;this.put(e-f,t,n-p,v,0,b,o,s,-x),this.put(e+f,t,n+p,y,0,b,o,s,x),this.put(e+f+m,t+i,n+p,y,1,b,o,s,x),this.put(e-f+m,t+i,n-p,v,1,b,o,s,-x)}along(e,t,n,r,i){let a=i*72,o=i*7.31%1>.5?-1:1,s=i*5.3;for(let i=0;i<e.length-1;i++){if(this.corner+4>this.most*4)return;let c=s+o*e[i].distanceTo(e[i+1])/r,[l,u,d,f]=[e[i],e[i+1],t[i],t[i+1]];this.put(l.x,l.y,l.z,s,0,a,!1,n[i],0),this.put(u.x,u.y,u.z,c,0,a,!1,n[i+1],0),this.put(u.x+f.x,u.y+f.y,u.z+f.z,c,1,a,!1,n[i+1],0),this.put(l.x+d.x,l.y+d.y,l.z+d.z,s,1,a,!1,n[i],0),s=c}}end(){this.buffer.needsUpdate=!0,this.mesh.geometry.setDrawRange(0,this.corner/4*6),this.mesh.visible=this.corner>0}dispose(){this.mesh.geometry.dispose(),this.mesh.material.dispose(),this.pictures.row.dispose(),this.pictures.tall.dispose()}},ii=`// The front of the abbey, from the field: a gable between two towers, one of them broken, a round
// window over a door, and behind the windows the light of a few candles.
in vec2 vAt;            // metres from its middle, and up
uniform sampler2D tMacro;
uniform vec4 uAbbey;
uniform vec3 uStone;    // what the night gives it
uniform vec3 uFired;    // and the fires in the field
uniform vec3 uInside;   // candles
layout(location = 0) out vec4 outColor;

float box(vec2 p, vec2 at, vec2 half_) { vec2 q = abs(p - at) - half_; return max(q.x, q.y); }
// A pointed opening: half its width, where its arch begins, metres from the middle of it.
float lancet(vec2 p, float half_, float springs) {
  if (p.y < springs) return max(abs(p.x) - half_, -p.y);
  return length(vec2(abs(p.x) + half_ * 0.55, p.y - springs)) - half_ * 1.55;
}
float gable(vec2 p, float half_, float eaves, float top) {
  return max(max(abs(p.x) - half_, (abs(p.x) * (top - eaves) / half_ + p.y - top) * 0.62), -p.y - 2.0);
}

void main() {
  vec2 p = vAt;
  vec4 rough = texture(tMacro, p * 0.11), fine = texture(tMacro, p * 0.47);
  float ragged = (rough.r - 0.5) * 0.9 + (fine.g - 0.5) * 0.35;

  // Out of what the front is made; less than nothing is inside.
  float nave = gable(p, 5.4, 12.6, 17.6);
  float left = min(box(p, vec2(-6.9, 7.6), vec2(1.62, 9.4)), gable(p - vec2(-6.9, 0.0), 1.85, 17.0, 20.6));
  float broken = 12.2 + 1.7 * sin(p.x * 2.3 + 0.6) + ragged * 2.2;
  float right = max(box(p, vec2(6.9, 7.0), vec2(1.62, 9.0)), p.y - broken);
  float wings = max(box(p, vec2(0.0, 2.5), vec2(12.5, 4.6)), abs(p.x) * 0.72 + p.y - 8.6 + ragged * 0.4);
  float solid = min(min(nave, wings), min(left, right));
  // A crown of small stones along the gable, a cross of nothing on its top.
  float along = abs(p.x) / 5.4 * 5.0;
  solid = min(solid, length(vec2(fract(along) - 0.5, (abs(p.x) * 5.0 / 5.4 + p.y - 17.75) * 0.9)) - (abs(p.x) < 5.2 ? 0.20 : -9.0));
  float px = fwidth(p.y) * 1.2 + 0.015;
  float there = smoothstep(px, -px, solid);
  if (there <= 0.0) discard;

  // The round window and its spokes, three lancets under it, the door in its deep porch, slits in the towers.
  vec2 rose = p - vec2(0.0, 9.6);
  float r = length(rose), turn = atan(rose.y, rose.x);
  float open_ = r - 1.95;
  float bars = min(min(abs(r - 0.62), abs(r - 1.42)) - 0.055, r > 0.62 ? abs(sin(turn * 6.0)) * r / 6.0 - 0.05 : 9.0);
  float glass = max(open_, -bars);
  for (int i = -1; i <= 1; i++) glass = min(glass, lancet(p - vec2(float(i) * 1.5, 4.9), 0.34, 1.5));
  glass = min(glass, min(lancet(p - vec2(-6.9, 11.6), 0.30, 2.2), lancet(p - vec2(-6.9, 5.2), 0.22, 1.8)));
  glass = min(glass, lancet(p - vec2(6.9, 5.6), 0.22, 1.8));
  float porch = lancet(p, 1.85, 2.0), door = lancet(p, 1.02, 1.9);

  // Its relief: buttresses, courses, the rings of the porch.
  float light = 0.62 + 0.60 * rough.a + 0.35 * (fine.r - 0.5);
  float butt = smoothstep(0.16, 0.0, abs(abs(p.x) - 5.35) - 0.30) + smoothstep(0.12, 0.0, abs(abs(p.x) - 2.9) - 0.22) * step(p.y, 13.2);
  light *= 1.0 + 0.35 * butt - 0.30 * smoothstep(0.30, 0.0, abs(abs(abs(p.x) - 5.35) - 0.42));
  light *= 1.0 - 0.45 * exp(-pow((p.y - 7.7) / 0.13, 2.0)) - 0.35 * exp(-pow((p.y - 12.7) / 0.15, 2.0));
  light *= mix(1.0, 0.75 + 0.35 * sin(porch * 21.0), smoothstep(0.0, -0.1, porch) * smoothstep(0.02, 0.1, door));
  light *= 1.0 - 0.80 * smoothstep(0.05, -0.05, door);
  float hole = smoothstep(px, -px, glass);
  vec3 color = (uStone + uFired * exp(-max(p.y, 0.0) / 5.5)) * light;
  // Few candles burn in there: most of the glass is as dark as the wall.
  float lit = exp(-dot(rose - vec2(-0.5, -0.9), rose - vec2(-0.5, -0.9)) / 1.5) + 0.55 * exp(-dot(p - vec2(1.5, 5.4), p - vec2(1.5, 5.4)) / 0.8);
  color = mix(color, uStone * 0.10 + uInside * lit * (0.6 + 0.8 * fine.b), hole);
  // Its foot stands in the smoke of the field.
  there *= smoothstep(-0.6, 4.2, p.y + 2.6 * (rough.g - 0.5) - 0.06 * abs(p.x)) * uAbbey.w;
  outColor = vec4(color * there, there);
}
`,ai=`out vec2 vAt;
uniform vec4 uAbbey;    // z of its front, half as wide as the picture of it, how high, how much of it shows
void main() {
  vAt = vec2(position.x * uAbbey.y, (position.y * 0.5 + 0.5) * uAbbey.z);
  gl_Position = projectionMatrix * viewMatrix * vec4(vAt.x, vAt.y - 0.4, uAbbey.x, 1.0);
}
`,oi=`// Burnt earth: black, dried into plates with cracks between them, ash in its hollows, and where
// a fire stands or has stood, embers that are left in it.
#include "seen"
#include "stone"
#include "glow"
uniform sampler2D tCracks;    // r = the cracks, g = the ground near them, b = which burn longest
uniform vec4 uEmbers;        // how bright they are, how much of the ground has some, the time, how far the fire has run from its middle
uniform vec2 uMiddle;        // xz of that middle
uniform vec4 uSoles[8];      // where something stands: xz, radius, how firmly
layout(location = 0) out vec4 outColor;

void main() {
  vec3 N = normalize(vNormal), toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d;
  Skin skin = laidFromAbove(vPos, N);
  vec4 slow = texture(tMacro, vPos.xz * 0.057 + 0.13), quick = texture(tMacro, vPos.xz * 0.29 + 0.4);

  // Plates of dried mud: large ones, and small ones within them. The picture is read twice more to find the sides of a crack.
  vec2 p = vPos.xz / 3.4 + (quick.rg - 0.5) * 0.02, q = vPos.xz / 1.35 + 0.37;
  float px = 0.004;
  vec4 crack = texture(tCracks, p), fine = texture(tCracks, q);
  float near = smoothstep(16.0, 5.0, d);
  float deep = max(smoothstep(0.06, 0.55, crack.r), 0.70 * smoothstep(0.15, 0.8, fine.r) * near);
  vec2 lean = vec2(texture(tCracks, p + vec2(px, 0.0)).g - crack.g, texture(tCracks, p + vec2(0.0, px)).g - crack.g) / px * 0.045
            + vec2(texture(tCracks, q + vec2(px, 0.0)).g - fine.g, texture(tCracks, q + vec2(0.0, px)).g - fine.g) / px * 0.020 * near;
  vec3 normal = normalize(skin.normal + vec3(lean.x, 0.0, lean.y));

  // Ash lies on the plates, not in the cracks, and in some places more of it than in others.
  float ash = smoothstep(0.40, 0.95, vTint.r * 0.62 + quick.b * 0.34 + 0.22 * (skin.height - 0.5) + 0.16 * (slow.g - 0.5)) * (1.0 - deep);
  float tone = dot(skin.color, vec3(0.32, 0.48, 0.20));
  vec3 albedo = mix(vec3(0.42, 0.36, 0.315), vec3(0.78, 0.71, 0.64), ash) * (0.040 + 0.30 * tone) * (0.70 + 0.65 * vTint.b);
  albedo *= 1.0 - 0.80 * deep;
  float open = vTint.a * skin.open * (1.0 - 0.72 * deep);

  for (int i = 0; i < 8; i++) {
    if (uSoles[i].w <= 0.0) continue;
    vec2 to = vPos.xz - uSoles[i].xy;
    float r2 = dot(to, to) / (uSoles[i].z * uSoles[i].z);
    open *= 1.0 - uSoles[i].w * (0.72 * exp(-r2 * 1.6) + 0.30 * exp(-r2 * 0.16));
  }

  // Embers: most where a fire stands, some along the deep cracks everywhere. They breathe with the air.
  float middle = distance(vPos.xz, uMiddle);
  float front = exp(-pow((middle - uEmbers.w) * 0.8, 2.0)) * step(0.01, uEmbers.w);
  float left = step(0.05, vTint.a) * clamp(vTint.g * 1.3 + uEmbers.y * smoothstep(0.47, 0.72, slow.r + 0.18 * (quick.g - 0.5)) + front, 0.0, 1.0);
  float breath = 0.72 + 0.28 * sin(uEmbers.z * 0.8 + slow.a * 40.0) + 0.35 * (texture(tMacro, vPos.xz * 0.55 + uEmbers.z * vec2(0.03, 0.017)).r - 0.5);
  float core = left * (smoothstep(0.25, 0.85, crack.r) * smoothstep(0.25, 0.62, crack.b + 0.35 * left) + 0.8 * smoothstep(0.45, 0.95, fine.r) * smoothstep(0.35, 0.9, left));
  // Where grass has just burnt the ground is full of glowing crumbs.
  float crumbs = smoothstep(0.60, 0.78, texture(tMacro, vPos.xz * 2.3).b * 0.6 + texture(tMacro, vPos.xz * 5.9).r * 0.4) * smoothstep(0.35, 1.0, vTint.g);
  float heat = left * (0.10 * crack.g + 0.05 * fine.g) + 0.05 * vTint.g;

  vec3 color = shade(vPos, normal, V, albedo, mix(skin.rough, 0.95, 0.5), 0.02, open);
  color += (mix(vec3(1.0, 0.13, 0.010), vec3(1.0, 0.36, 0.06), clamp(core, 0.0, 1.0)) * (core * 1.6 + crumbs * 1.2) + vec3(1.0, 0.16, 0.02) * heat) * (uEmbers.x * breath);
  color = throughAir(color, d).rgb;
  // Far away one does not see where the field ends: smoke lies over it.
  float turn = atan(vPos.x - cameraPosition.x, cameraPosition.z - vPos.z);
  float smoke = 1.0 - exp(-pow(max(d - 13.0, 0.0) / 11.0, 2.0));
  float billow = billowAt(normalize(vec3(vPos.x - cameraPosition.x, 0.0, vPos.z - cameraPosition.z)), uEmbers.z);
  outColor = vec4(mix(color, nightAt(0.0, billow) + glowOver(turn, 0.0, billow), smoke), d);
}
`,si=`// What the fires of the field give a sheet at P that looks to N: each of them stands for its
// flames, a little above its foot. Those on the wings are among them.
#define FIRES 12
uniform vec4 uFires[FIRES];   // where, and how strong
uniform vec3 uFireColor;

vec3 lampsOn(vec3 P, vec3 N) {
  float sum = 0.0;
  // The fires on the ground do not shine into the hole of the stair, those on his wings do a little.
  float down = smoothstep(-0.30, 0.0, P.y), under = exp(min(P.y, 0.0) * 1.3);
  for (int i = 0; i < FIRES; i++) {
    vec3 to = uFires[i].xyz - P;
    float d2 = dot(to, to) + 0.12;
    sum += (i < 9 ? down : i < 11 ? under : 1.0) * uFires[i].w * max(0.0, dot(N, to) * inversesqrt(d2) + 0.10) / d2;
  }
  return uFireColor * sum;
}
`,ci=`// Smoke over the fires, lit from below: on both sides of the way, and hardly at all where
// nothing burns. \`turn\` is round whoever looks, 0 along the way; \`billow\` how thick it is there.
uniform vec3 uHigh;      // the night overhead
uniform vec3 uLow;       // and toward the ground
uniform vec3 uBurning;   // smoke over a fire
uniform float uThickSmoke;
vec3 glowOver(float turn, float up, float billow) {
  float side = 0.16 + 0.84 * exp(-pow((abs(turn + 0.02) - 0.19) / 0.12, 2.0)) + 0.30 * exp(-pow((abs(turn) - 0.75) / 0.35, 2.0));
  float low = exp(-max(up, 0.0) / (0.055 + 0.13 * billow * uThickSmoke));
  return uBurning * (low * side * (0.22 + 1.05 * billow * billow));
}
vec3 nightAt(float up, float billow) {
  return mix(uLow, uHigh, smoothstep(-0.05, 0.62, up)) * (0.62 + 0.75 * billow);
}

// Billows: larger overhead than at the foot of the sky, and all of them on their way.
float billowAt(vec3 ray, float time) {
  vec2 p = ray.xz * (0.21 / (0.36 + max(ray.y, -0.05)));
  float a = texture(tMacro, p * 0.62 + time * vec2(0.0011, -0.0021)).r;
  float b = texture(tMacro, p * 1.55 + a * 0.10 + time * vec2(0.0019, -0.0052)).g;
  float c = texture(tMacro, p * 3.9 + b * 0.12 + time * vec2(0.003, -0.011)).b;
  return smoothstep(0.34, 0.68, a * 0.52 + b * 0.32 + c * 0.16);
}
`,li=`// The night over the field: smoke from one side of the sky to the other, lit from below where it burns.
in vec3 vRay;
uniform sampler2D tMacro;
#include "glow"
uniform float uTime;
layout(location = 0) out vec4 outColor;

void main() {
  vec3 ray = normalize(vRay);
  float up = ray.y, turn = atan(ray.x, -ray.z);
  float billow = billowAt(ray, uTime);
  outColor = vec4(nightAt(up, billow) + glowOver(turn, up, billow), 400.0);
}
`,ui=`in vec2 vAt;
in vec3 vOwn;
in float vThere;
uniform sampler2D tMacro;
uniform float uTime;
uniform vec3 uLit;      // smoke in the light of the fire below it
uniform vec3 uDull;     // and where that does not reach
layout(location = 0) out vec4 outColor;
void main() {
  float r2 = dot(vAt, vAt);
  if (r2 > 1.0) discard;
  vec2 p = vAt * 0.23 + vOwn.xy * vec2(7.1, 3.7) + vec2(0.0, -uTime * 0.011);
  float a = texture(tMacro, p).r, b = texture(tMacro, p * 2.3 + a * 0.16).g, c = texture(tMacro, p * 5.7 + b * 0.10).b;
  float cloud = a * 0.50 + b * 0.32 + c * 0.18;
  float there = vThere * smoothstep(0.30, 0.66, cloud + 0.34 * (1.0 - r2) - 0.17) * smoothstep(1.0, 0.25, r2);
  vec3 color = mix(uDull, uLit, vOwn.z * smoothstep(0.62, -0.85, vAt.y + 0.8 * (cloud - 0.5))) * (0.45 + 1.15 * smoothstep(0.35, 0.65, cloud));
  outColor = vec4(color * there, there) * vec4(vec3(0.62), 0.62);
}
`,di=`// Smoke that stands behind the fires: a few large soft pieces that turn to whoever looks.
in vec4 place;     // where its foot is, how large it is
in vec3 own;        // two chances, and how much fire is under it
uniform float uTime;
uniform float uMuch;
out vec2 vAt;
out vec3 vOwn;
out float vThere;
void main() {
  float lasts = 13.0 + 9.0 * own.x, age = fract(uTime / lasts + own.y);
  vec3 middle = place.xyz + vec3((own.x - 0.5) * 2.2 * age + 0.5 * age, place.w * (0.22 + 0.55 * age), 0.0);
  vec3 away = middle - cameraPosition;
  vec3 right = normalize(vec3(-away.z, 0.0, away.x));
  float size = place.w * (0.62 + 0.75 * age);
  vec3 P = middle + (right * position.x + vec3(0.0, 1.0, 0.0) * position.y * 0.82) * size;
  vAt = position.xy;
  vOwn = own;
  vThere = uMuch * smoothstep(0.0, 0.22, age) * smoothstep(1.0, 0.55, age);
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}
`,ea=`// Sparks and burning straw over the field. They rise with the heat, drift with the air, and go out.
uniform float uTime;
uniform float uPixels;   // how many pixels one metre is at one metre
uniform vec4 uField;     // xz of the middle of the fire, how far from it they rise, how many of them there are
uniform vec4 uHeart;     // the pillar or the wings: how high they begin, how wide, how strong; how fast they fly outward
in vec4 seed;
out float vGlow;

void main() {
  bool his = seed.w > 0.52;                       // more than half of them come from him
  float lasts = his ? 1.8 + 2.6 * seed.z : 3.5 + 5.0 * seed.z;
  float t = uTime / lasts + seed.w * 37.0, age = fract(t), again = floor(t);
  vec3 other = fract(seed.xyz + again * vec3(0.618, 0.755, 0.382));
  vec3 P;
  float strong;
  if (his) {
    float turn = other.x * 6.2832;
    P = vec3(sin(turn) * uHeart.y * sqrt(other.y), uHeart.x * (0.55 + 0.6 * other.z), cos(turn) * uHeart.y * 0.35 * sqrt(other.y));
    P += vec3(sin(turn) * uHeart.w, 1.0 + 1.1 * other.y, cos(turn) * uHeart.w * 0.8) * (age * lasts);
    P.xz += uField.xy;
    strong = uHeart.z;
  } else {
    float turn = other.x * 6.2832, r = uField.z * (0.12 + 0.88 * sqrt(other.y));
    P = vec3(uField.x + sin(turn) * r, 0.05 + age * lasts * (0.35 + 0.75 * seed.y), uField.y + cos(turn) * r);
    strong = step(other.z, uField.w);
  }
  float sway = 0.12 + 0.9 * age;
  P.x += sway * (sin(uTime * 1.3 + seed.x * 40.0 + P.y * 1.1) + 1.1 * age);
  P.z += sway * 0.7 * cos(uTime * 1.1 + seed.y * 50.0 + P.y * 0.9);
  float flicker = 0.55 + 0.45 * sin(uTime * (9.0 + 13.0 * seed.x) + seed.z * 60.0);
  vGlow = smoothstep(0.0, 0.05, age) * (1.0 - age) * (1.0 - age) * flicker * strong;
  vec4 at = viewMatrix * vec4(P, 1.0);
  gl_Position = projectionMatrix * at;
  float wide = (0.007 + 0.013 * seed.z * seed.z) * uPixels / max(0.4, -at.z);
  // Smaller than a pixel it is as large as one, and fainter.
  gl_PointSize = clamp(wide, 1.6, 12.0);
  vGlow *= min(1.0, (wide / 1.6) * (wide / 1.6)) * exp(-0.03 * -at.z);
}
`,ta=`// When the hands have closed there is nothing but light.
uniform vec3 uWhite;
layout(location = 0) out vec4 outColor;
void main() { outColor = vec4(uWhite, 0.0); }
`,na=8.5,ra=.17,ia=.62,aa=e=>.5-Math.sin(Math.asin(M(1-2*e,-1,1))/3),oa=()=>({there:!1,lit:0,step:0,lean:0,open:0,over:0,burns:0,pillar:0,veil:0,bows:0,runs:0,loud:1,smoke:0,ring:[0,0,0,0],tight:0,white:0});function sa({presence:e,voice:t,notches:n,binding:r},i,a){let o=aa(e);a.there=e>0&&o>.44,a.lit=j(.56,.94,o),a.bows=j(.01,ra,o)*(1-j(.64,.72,o));let s=j(.15000000000000002,.44,o)**1.4;a.pillar=8.6*s*(1-j(.66,.93,o)),a.veil=8.4*s*(1-j(.49,.66,o)),a.runs=o>ia?(o-ia)*na*8:0,a.smoke=j(.04,.5,o),a.open=M((o-ia+.03)/.33),a.over=j(.08,.62,r),a.step=.65*j(.04,.26,r),a.lean=.16*j(.02,.4,r)+.004*Math.sin(i*.43),a.tight=j(.18,.7,r),a.white=j(.8,1,r)**2;let c=Math.exp(-(((o-.8)/.09)**2));a.burns=j(.58,.74,o)*(1+.55*c+.42*t+.07*n+.75*a.over),a.loud=(1+.045*Math.sin(i*1.7)+.035*Math.sin(i*4.3+1)+.02*Math.sin(i*9.1))*(1+.12*t+.06*n+.7*a.over);for(let e=0;e<4;e++)a.ring[e]=Math.max(ae(M(n-e)),j(.7,.82,r));return a}function ca(e,t){let n=Math.hypot(e.x,e.s-B),r=t.runs-n,i=j(-.6,1.4,r)*(1+.55*Math.exp(-(((r-1.8)/2.4)**2)));return A(e.rest,1,i)*(1-.82*t.bows*(1-M(i)))}var W=[`left`,`right`,`lowLeft`,`lowRight`],G=e=>e.map(([e,t,n,r,i,a])=>[-e,t,n,-r,i,a]),la={folded:[[.72,5.3,-1.45,.4,.4,-.8],[1.25,5.9,-1,.85,.35,-.3],[1.35,5.2,-.2,.92,.1,.35],[1.15,4.2,.35,.7,.05,.7],[.75,3.1,.6,.45,0,.9]],spread:[[.8,5.3,-1.5,.1,.3,-1],[1.35,6.5,-1.55,.1,.2,-1],[1.75,7.5,-1.5,.15,.1,-1],[2.15,8.3,-1.35,.2,.05,-1],[2.6,8.9,-1.15,.25,0,-1]],rest:[[.85,5.1,-1.5,0,.2,-1],[1.52,6.12,-1.68,.02,.18,-1],[2.12,6.92,-1.72,.04,.14,-1],[2.8,7.52,-1.66,.08,.1,-1],[3.52,7.92,-1.52,.12,.06,-1]],over:[[.85,5.2,-1.4,.2,.4,-.9],[1.65,6.25,-1.15,.4,.45,-.8],[2.25,7,-.55,.6,.5,-.6],[2.45,7.45,.25,.75,.5,-.4],[2.25,7.6,1.05,.8,.5,-.2]]},ua={folded:[[.72,3.9,-1.45,.4,.2,-.9],[1.2,4.2,-1.05,.9,.15,-.3],[1.35,3.6,-.35,.95,.05,.25],[1.2,2.7,.2,.8,0,.6],[.85,1.7,.45,.6,0,.8]],spread:[[.8,3.9,-1.5,.05,.2,-1],[1.5,4.75,-1.55,.08,.2,-1],[2.2,5.25,-1.5,.1,.15,-1],[2.95,5.4,-1.4,.15,.1,-1],[3.65,5.2,-1.25,.2,.05,-1]],rest:[[.8,3.62,-1.5,0,.25,-1],[1.5,3.93,-1.62,.03,.22,-1],[2.15,4.08,-1.66,.05,.18,-1],[2.85,4.02,-1.6,.08,.14,-1],[3.55,3.84,-1.46,.12,.1,-1]],over:[[.8,3.7,-1.4,.3,.3,-.9],[1.65,3.95,-.95,.8,.3,-.5],[2.15,3.9,-.15,.95,.25,-.1],[2.15,3.65,.75,.95,.2,.25],[1.8,3.35,1.55,.85,.15,.5]]},da=e=>({folded:G(e.folded),spread:G(e.spread),rest:G(e.rest),over:G(e.over)}),eo=(e,t,n)=>e.map(([e,r,i,a,o,s],c)=>[e*(1+n*c/4),r+t*c/4,i,a,o,s]),to=da(la),K={left:{side:-1,...to,rest:eo(to.rest,-.12,.05)},right:{side:1,...la,rest:eo(la.rest,.1,0)},lowLeft:{side:-1,...da(ua)},lowRight:{side:1,...ua,rest:eo(ua.rest,-.08,-.03)}},q=(e,t,n,r,i,a,o)=>({face:e,at:t,length:n,wide:r,shape:i,frayed:a,lift:o}),no=[{...q(-1,.03,.17,.42,.1,.42,.22),turned:.4},{...q(-1,.08,.2,.44,.1,.36,.2),turned:.8,sink:-.004},q(-1,.15,.24,.44,.15,.3,.18),q(-1,.25,.3,.42,.25,.26,.17),q(-1,.38,.38,.38,.4,.22,.15),q(-1,.56,.5,.33,.55,.2,.13),{face:-1,at:.9,length:.98,wide:.17,frayed:.1,shape:1.1,lift:.05,close:1.25}],ro=[q(1,.08,.22,.42,.15,.35,.16),q(1,.24,.3,.4,.25,.3,.14),q(1,.46,.46,.34,.5,.25,.12),{face:1,at:.88,length:1,wide:.18,frayed:.1,shape:1.1,lift:.07,close:1}],io={great:{chord:.98,thick:.115,flight:[1.05,1.95],broad:[.17,.2],sweep:[1.42,.56]},low:{chord:.92,thick:.105,flight:[.92,1.62],broad:[.16,.18],sweep:[1.46,.6]}},ao=e=>io[e.startsWith(`low`)?`low`:`great`],oo=(e,t)=>ao(e).chord*(.8+.22*j(0,.25,t)-.5*j(.55,1.03,t));function so(e){let t=ao(e),{side:n,rest:r,spread:i}=K[e];return{strip:{length:Math.max(L.long(r),L.long(i)),closed:!1,lead:n>0?-1:1,build:n=>({chord:oo(e,n),thick:t.thick*(1.15-.75*n),flight:A(t.flight[0],t.flight[1],j(.3,.95,n)),broad:A(t.broad[0],t.broad[1],j(.45,.95,n)),sweep:A(t.sweep[0],t.sweep[1],j(.3,1,n))})},eyes:[],dress:{rows:[...no,...ro],scale:t.chord,uneven:1.7,wild:1.5,snug:1,hand:{count:8,length:1,from:.52,to:-.14,slim:.062,blunt:1},tone:(e,t,n,r,i,a)=>(e<0?.8:.6)*(r?.86:A(1,.7,j(0,.6,a)))-.22*n-.12*j(.25,0,i),colour:(e,t,n,r,i,a,o)=>M((r?.46:A(.8,.42,a))+.3*n+.5*(o-.5))}}}var co=()=>W.map(so),lo=(e,t)=>e.startsWith(`low`)?j(-.05,.22,t)*(1-.86*j(.62,1,t)):(.5+.5*j(0,.25,t))*(1-.72*j(.66,1,t)),uo={great:2.5,low:2.5},es=class{frame=new i;wings=W.map(e=>new L(K[e].rest.length));edge=W.map(()=>Array.from({length:13},()=>new b));up=W.map(()=>Array.from({length:13},()=>new b));bright=W.map(()=>Array.from({length:13},()=>0));stand({step:e,lean:t}){return this.frame.set(1,0,0,0,0,1,0,0,0,t,1,-B+e,0,0,0,1)}lay(e,t,n,r){W.forEach((i,a)=>{let{folded:o,spread:s,rest:c,over:l,side:u}=K[i],d=a>1,f=rn(this.wings[a],o,s,c,M(e.open*1.14-(d?0:.14)));f.toward(l,e.over);let p=a*1.7;f.move((e,t)=>{let i=t*t;e.y+=i*((.085+.1*r)*Math.sin(n*.83+p-t*1.4)+.16*r),e.z+=i*.1*Math.sin(n*.57+p*2.1),e.applyMatrix4(this.frame)});for(let e of f.out)e.transformDirection(this.frame);f.lay(t,a,(t,n,r,i)=>{i[0]=M(.25+.75*e.burns)*A(1,.5,j(.35,1,r)),i[1]=(d?1:.55)*A(.8,1,r)*(u>0?1:.85),i[2]=1,i[3]=1},{cup:.1}),this.kindle(i,a,e,t)})}kindle(e,t,n,r){let i=K[e].side>0?-1:1,a=uo[e.startsWith(`low`)?`low`:`great`]*(.3+.7*Math.min(1.6,n.burns));for(let o=0;o<13;o++){let s=o/12;r.middle(t,o,rs),r.middle(t,Math.min(12,o+1),is),r.middle(t,Math.max(0,o-1),as),r.outward(t,o,J),Y.subVectors(is,as).normalize();let c=.25+.75*j(.25,.75,Math.hypot(Y.x,Y.z));Y.cross(J).multiplyScalar(-i),this.edge[t][o].copy(rs).addScaledVector(Y,oo(e,s)*E*.86).addScaledVector(J,-.05),this.up[t][o].copy(Y).multiplyScalar(.55).add(ns).normalize().multiplyScalar(a*c*lo(e,s)),this.bright[t][o]=Math.min(1.35,n.burns)*(.35+.65*lo(e,s))}}burn(e,t){W.forEach((n,r)=>{e.along(this.edge[r],this.up[r],this.bright[r].map(e=>e*t),2.1,.137+r*.231),e.along(this.edge[r],this.up[r].map((e,t)=>os[t].copy(e).multiplyScalar(.72)),this.bright[r].map(e=>e*t*.8),1.5,.671+r*.173)})}};function ts(e,t,n){return n.set(Math.sin(e)*t,0,-R.stair+Math.cos(e)*t),Math.abs(n.x)<z.half&&n.z<z.from&&(n.y=-z.rise*(Math.floor((z.from-n.z)/z.tread)+1)),n}var ns=new b(0,.75,0),[rs,is,as,J,Y]=Array.from({length:5},()=>new b),os=Array.from({length:13},()=>new b),X=[1,.44,.13],ss=[1,.37,.075],cs=[.05,.052,.06],ls=[.7,.73,.84],Z=[.006,.0044,.0044],us=[1,.46,.13],Q=1.45,ds=[[.1,-1.7,1,!1],[-1.5,-2,.8,!1],[1.6,-2.1,.84,!1],[-.15,1,1,!0],[-1.15,.8,.86,!0],[1.2,.85,.9,!0],[.5,1.2,.55,!0]],ec={dark:[.085,.05,.028],pale:[.42,.255,.125],white:[.56,.37,.2],shaft:[.5,.33,.18],tip:[.62,.55,.5],fringe:.18,deep:2.2,through:.6,iris:[.5,.5,.5],bead:[.3,.3,.3],cloud:0,lid:[.2,.12,.08],lidPale:[.3,.18,.1],down:[.3,.15,.075],downPale:[.44,.24,.12]},tc=class t{renderer;parts;kit=`burntfield`;mirrored=!1;room=1.2;path=R;scene=new y;angel={presence:0,voice:0,notches:0,binding:0};mood={ambient:cs,haze:.004,far:90,flame:X,day:X,look:{thick:3e-4,meterAim:.11,leastGain:.8}};soles=Array.from({length:8},()=>new S(0,0,.2,0));stretches;embers;flames;sparks;dust;time={value:0};lights={value:Array.from({length:12},()=>new S)};fireColor={value:new b};glowing={value:new S};field={value:new S(0,-B+2,12,.5)};heart={value:new S};sky;smoke;abbey;white;night;figure=new e;pose=oa();resting=!1;static async build(e,{rng:n,plate:r}){let i=ln(n.fork(`burnt field`));await P();for(let t of[`sand`,`limestone`,`bark`])e.tile(t),await P();let a=ti(),o=new ee({patches:[new b(0,.8,.6),new b(0,-.62,.78),new b(0,.25,-.97)],shares:[.52,.26,.22],thick:.004}),s=new w(e.gl,D,{width:1024,height:1024});await P();let c=await te.grow(co(),{day:o,feather:s.pictures[0],macro:e.macro,colours:ec,stations:13,fine:!0,pieces:W.map((e,t)=>[t,1]),cuts:[{parts:8,within:8,round:2},{parts:6,within:14,round:2},{parts:4,within:1/0}],sketch:{every:0,parts:2}},n.fork(`plumage`));await P();let l=await r(`angel-body`).catch(()=>null);return new t(e,i,await a,n,{day:o,feather:s,vehuiah:new es,body:l,plumes:c,foliage:new tt(e)})}constructor(e,t,n,r,i){this.renderer=e,this.parts=i;let{macro:a}=e;this.night=new ee({patches:[new b(-.35,.8,.5),new b(.55,.7,.45),new b(0,.95,-.3)],shares:[.45,.3,.25],thick:.01});let o={day:this.night,pieces:{lamps:si},uniforms:{uFires:this.lights,uFireColor:this.fireColor,uCandles:{value:Array.from({length:4},()=>new S)},uGlow:{value:new S}}};this.sky={uHigh:{value:new b},uLow:{value:new b},uBurning:{value:new b},uThickSmoke:{value:1}},this.embers=new et(e.gl);let s=e.tile(`sand`);this.stretches=new st(26,2);let l=new g(t.earth,new h({glslVersion:f,vertexShader:ce,fragmentShader:T(oi,{seen:re,glow:ci,...o.pieces}),side:0,uniforms:{...I,...ie(o),...this.sky,tColor:{value:s.color},tDetail:{value:s.detail},uTile:{value:s.metres},tMacro:{value:a},uBump:{value:1.7},uWet:{value:1},tCracks:{value:this.embers.picture},uEmbers:this.glowing,uMiddle:{value:new c(0,-B)},uSoles:{value:this.soles}}}));l.matrixAutoUpdate=!1,nc(t.stone),this.stretches.add(t.stone,k({tile:e.tile(`limestone`),macro:a,turned:!0,bump:1.1,mortar:[.03,.026,.022],damp:{rises:.4,rising:.4,runs:.6,moss:0}},o),{seenFar:!0});let u=new g(t.wood,k({tile:e.tile(`bark`),macro:a,bump:1.6,mortar:[.01,.008,.006]},o));u.matrixAutoUpdate=!1;let d=new st(30,1);i.foliage.plant(t.growing,d,60,r.fork(`growing`),{seenFar:!0}),O(d.group,o);let p=ut(new h({glslVersion:f,vertexShader:ne,fragmentShader:T(li,{glow:ci}),depthWrite:!1,uniforms:{tMacro:{value:a},uTime:this.time,...this.sky}}));p.renderOrder=5,this.abbey={uAbbey:{value:new S(-V.s,V.half*1.45,V.high*1.1,1)},uStone:{value:new b},uFired:{value:new b},uInside:{value:new b}};let m=new g(new v(2,2),new h({glslVersion:f,vertexShader:ai,fragmentShader:ii,...N,uniforms:{tMacro:{value:a},...this.abbey}}));m.frustumCulled=!1,m.renderOrder=-3,this.smoke={uLit:{value:new b},uDull:{value:new b},uMuch:{value:0}};let _=new g(rc(r.fork(`smoke`)),new h({glslVersion:f,vertexShader:di,fragmentShader:ui,...N,uniforms:{tMacro:{value:a},uTime:this.time,...this.smoke}}));_.frustumCulled=!1,_.renderOrder=-2,this.flames=new ri(n,230),this.sparks=new oe(r.fork(`sparks`),420,ea,{uField:this.field,uHeart:this.heart}),this.dust=new le(r.fork(`dust`),Math.min(e.largestPoint,160)),this.white=ut(new h({glslVersion:f,vertexShader:de,fragmentShader:ta,uniforms:{uWhite:{value:new b}},...se,depthTest:!1})),this.white.renderOrder=50;let{body:y,plumes:x}=i;this.figure.matrixAutoUpdate=!1,y&&(y.stand({s:0,x:0,y:0},0),y.shine=.06,this.figure.add(y.group)),this.scene.add(l,u,this.stretches.group,d.group,p,m,_,this.figure,x.group,this.flames.mesh,this.sparks.points,this.dust.points,this.white)}prepare({time:e,actors:t},n){let{angel:r,pose:i,flames:a,lights:{value:o},parts:{day:s,vehuiah:c,body:l,plumes:u,foliage:d}}=this;sa(r,e,i);let f=i.there;this.time.value=e,d.stir(e),this.dust.drift(n,e),a.begin(e,n);let p=0;if(an.forEach((t,n)=>{let r=ca(t,i),s=(n*.381+.13)%1,c=1+.1*Math.sin(e*(1.1+s)+s*30)+.05*Math.sin(e*(3.7+s)+s*50),l=t.high*r*c,u=Q*A(.55,1,M(r))*i.loud;a.stand(t.x,0,-t.s,t.tall?l*dr:t.wide*A(.75,1,M(r)),l,s,{tall:t.tall,bright:u,leans:.05}),a.stand(t.x+t.wide*.17,0,-t.s-.35,t.wide*.86,l*(t.tall?.42:.8),(s+.43)%1,{bright:u*.75,leans:.05}),n<9&&o[n].set(t.x,.12+.36*l,-t.s,.95*l*Math.sqrt(t.wide)*i.loud),n<8&&(p+=r/8)}),i.pillar>.05){let e=-B+i.step;ds.forEach(([t,n,r,o],s)=>{let c=(o?i.veil:i.pillar)*r;a.stand(t,0,e+n,c*dr,c,(.17+.29*s)%1,{tall:!0,bright:Q*1.2*i.loud})});for(let[t,n]of[-1.4,1.3].entries())a.stand(n,0,e+.9,2.4,.13*i.pillar,.31+.4*t,{bright:Q*i.loud})}let m=0,[h,g]=[A(1.55,.92,i.tight),A(.62,2.7,i.tight**1.5)];for(let e=0;e<4;e++){let t=i.ring[e];if(m+=t/4,!(t<=0))for(let n=0;n<6;n++){let r=(e*.29+n*.173+.07)%1;ts((e+(n+.5)/6-.5)*Math.PI/2,h,$),a.stand($.x,$.y,$.z,A(.62,.74,i.tight),g*t*(.75+.5*r),r,{tall:i.tight>.4&&n%2==0,bright:Q*i.loud,leans:-.04})}}if(f){let t=c.stand(i);this.figure.matrix.copy(t),this.figure.matrixWorldNeedsUpdate=!0,c.lay(i,u.bones,e,r.voice),u.follow(e,r.voice,n,()=>0),c.burn(a,Q*1.05),l?.live(e,r.voice,.55*i.over+.12*r.voice),l?.tread(this.soles,4)}else for(let e=4;e<8;e++)this.soles[e].w=0;a.end(),this.figure.visible=u.group.visible=f;let _=-B+i.step,v=f?i.burns:0;o[9].set(0,Math.max(2.2,f?5.6:0,i.pillar*.45),_+.6,7*v+3.2*i.pillar),o[10].set(0,.2+.4*g,-R.stair-.1,2.6*m*g*i.loud);let y=1+.06*Math.sin(e*9.1)+.05*Math.sin(e*5.3);o[11].set(0,-z.rise*z.steps+1.25,z.to-1.2,r.presence>0?0:.9*y),this.fireColor.value.set(...X).multiplyScalar(.8);let[b,x,S,C]=I.uCandles.value,w=.35+.65*p;if(f){let e=i.lit*i.loud;b.set(-2.35,6.5,_-1.35,270*v*e),x.set(2.25,6.6,_-1.35,270*v*e),S.set(-2.7,2.3,_-1.15,175*w*e),C.set(2.8,2.5,_-.95,205*w*e),I.uFlame.value.set(...ss)}else{for(let e of[b,x,S])e.w=0;C.copy(o[11]),I.uFlame.value.set(...us)}I.uFlameAir.value=+!f;let T=.045*p*i.loud+.42*m*(.35+1.4*i.tight);I.uGlow.value.set(X[0]*T,X[1]*T,X[2]*T,2.6),I.uDay.value.set(0,5.2,_,t.length>0&&f?9*v:0);let ee=f?.35+.65*i.lit:1;I.uAmbient.value.set(...ls).multiplyScalar(ee);let E=s.uniforms,te=1.35*i.lit*i.loud;E.uSky.value.set(X[0],X[1]*1.04,X[2]*1.1).multiplyScalar(te),E.uBounce.value.set(.085,.052,.04).multiplyScalar(.5+.8*i.lit),E.uGrey.value.set(...Z).multiplyScalar(2);let D=this.night.uniforms;D.uSky.value.set(.5,.485,.51);let O=.5+.5*p+.5*j(1,8,i.pillar)+.3*i.over;D.uBounce.value.set(.03,.018,.012).multiplyScalar(O),D.uGrey.value.set(...Z),lt.value.set(...Z);let{uHigh:ne,uLow:re,uBurning:ie,uThickSmoke:k}=this.sky;ne.value.set(.0125,.0105,.0135),re.value.set(.0185,.0125,.0115).multiplyScalar(.7+.6*O),ie.value.set(.3,.117,.033).multiplyScalar(O*A(.4,1,i.smoke)*i.loud),k.value=.5+.8*i.smoke,this.smoke.uMuch.value=A(.22,1,i.smoke),this.smoke.uLit.value.set(.336,.128,.037).multiplyScalar(O*i.loud),this.smoke.uDull.value.set(.034,.023,.021).multiplyScalar(.6+.6*O);let{uAbbey:ae,uStone:oe,uFired:se,uInside:N}=this.abbey;ae.value.w=1-.93*i.smoke,oe.value.set(.006,.0056,.007),se.value.set(.03,.012,.004).multiplyScalar(O),N.value.set(.34,.15,.045).multiplyScalar(y),this.glowing.value.set(.7+.35*O,.06+.12*i.smoke,e,i.runs<34?i.runs:0),this.field.value.w=.35+.65*p;let ce=i.pillar/8;this.heart.value.set(f?A(4.2,6.2,i.open):i.pillar*.5,f?1.2+2.6*i.open:.9,Math.max(ce,.7*v),.35+1.5*i.open*ce),this.sparks.fly(e);let{uWhite:le}=this.white.material.uniforms;this.white.visible=i.white>0,le.value.set(1,.93,.8).multiplyScalar(60*i.white**2.4),this.stretches.reach(n.position,[])}rest(){this.resting=!0,this.parts.feather.rest()}async wake(){this.resting&&(this.resting=!1,this.parts.feather.paint(),await ue(this.renderer.gl))}dispose(){let{feather:e,body:t,plumes:n,foliage:r}=this.parts;for(let i of[e,t,n,r,this.embers,this.sparks,this.flames])i?.dispose();ot(this.scene)}};function nc(e){let t=e.getAttribute(`tint`);for(let e=0;e<t.count;e++)t.setXYZ(e,t.getX(e)*.62,t.getY(e)*.59,t.getZ(e)*.56)}function rc(e){let t=[[-3.6,24.6,3.4,1],[3.3,25,3.2,.9],[-7.5,27,5.5,.7],[7.6,27,5.5,.65],[-1.2,28,5,.25],[1.6,29,5.4,.2],[-5,31,7,.5],[5.6,32,7,.45],[0,34,8,.12]],[n,r]=[new Float32Array(t.length*2*4),new Float32Array(t.length*2*3)];for(let i=0;i<t.length*2;i++){let[a,o,s,c]=t[i%t.length];n.set([a+e.gauss()*.4,0,-o,s*e.range(.85,1.15)],i*4),r.set([e.next(),(i<t.length?0:.5)+e.range(0,.4),c],i*3)}let i=new v(2,2),a=new s;return a.setIndex(i.getIndex()),a.setAttribute(`position`,i.getAttribute(`position`)),a.setAttribute(`place`,new o(n,4)),a.setAttribute(`own`,new o(r,3)),a.instanceCount=t.length*2,a}var $=new b,ic=(e,t)=>tc.build(e,t);export{ic as make};