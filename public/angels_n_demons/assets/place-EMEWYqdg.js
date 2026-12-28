import{A as e,K as t,M as n,N as r,_n as i,a,i as o,k as s,nn as c,q as l,tn as u,vn as d,yn as f}from"./three.core-CX-HbF2M.js";import{n as p,t as m}from"./bake-Nj3jGyph.js";import{c as h,l as g,r as ee,t as te}from"./plumes-lj0_P0M5.js";import{t as _}from"./feather-tile.frag-DdHUWPx3.js";import{t as ne}from"./grown-DMr882FG.js";import{a as v,l as re,n as ie,o as ae,s as oe,t as se}from"./surfaces-0j-rpsZS.js";import{c as y,l as b,n as x,o as S,s as C,u as w}from"./feather-mesh-C_Fpinar.js";import{i as ce,n as le,r as ue,t as de}from"./sky-QUmpQK6d.js";import{t as et}from"./sun-D6vbGwVE.js";import{t as tt}from"./dust-vr6zT4Tn.js";import{n as nt,t as T}from"./ease-WNsE76jG.js";import{o as rt,r as it,t as at}from"./surface.vert-BgNHbX5I.js";import{t as ot}from"./foliage-BMPq68XM.js";import{a as st,c as ct}from"./surfaces-DPtTIPj7.js";import{n as lt,t as ut}from"./panes-D5QS_qbW.js";import{_ as E,a as dt,g as D,i as O,l as en,m as tn,n as nn,p as rn,r as an,s as k,t as on,u as A,v as sn}from"./stretches-D0oGmKmN.js";import{r as cn}from"./light-BKrLYgNe.js";import{t as ln}from"./water-tile.frag-B6_u3nbX.js";import{n as un}from"./wing--KCy8QOf.js";import{t as dn}from"./masonry-DeGYeOVu.js";import{t as er}from"./wrapped-pSamK091.js";import{n as tr,t as nr}from"./old-stair-Cs881cQf.js";import{l as rr}from"./gothic-CMcL3Hub.js";var j={half:1.15,high:2.3,length:7.4},ir={start:1.4,mouth:8.4,stair:27.4},M=-1.5,ar=-.014,N={high:5.3,cordon:4.35,wide:46,face:j.length+.06},P={left:-2.35,right:2.15},F={s:31.2,radius:4.6},I={s:F.s,foot:1.78,neck:1.42,inside:1.32,gallery:3.42,lamp:4.49,roof:5.02,top:5.9,door:{half:.6,springs:1.5,high:2.1}},L=e=>{let{foot:t,neck:n,gallery:r}=I,i=Math.min(1,Math.max(0,e/r));return t+(n-t)*(1-(1-i)**1.25)},R={half:.58,from:-(F.s-1.16),to:-(F.s+1),steps:8,rise:.2,tread:.27,way:1.8,wayHigh:1.46},or=[[.45,13.3,.95,1.7,.042],[-.75,16.9,.9,1.4,.036],[.55,20,1.05,1.8,.044],[-.55,23.6,1.1,1.4,.038],[1.05,10.7,.5,.8,.026],[-1.25,12.2,.6,1.1,.03],[1.55,26.3,.8,1.2,.03],[-2.7,29.3,.9,1.1,.034],[.1,5.6,.6,.9,.02]];function z(e,t){let n=.01*Math.sin(t*1.7+e*1.1)+.007*Math.sin(t*.71-e*1.9+2);for(let[r,i,a,o,s]of or)n-=s*Math.exp(-(((e-r)/a)**2)-((t-i)/o)**2);return n}var sr=e=>F.s-Math.sqrt(Math.max(0,F.radius**2-e*e));function cr(e,t,n=0){return Math.hypot(e,t-F.s)<F.radius-n||t>N.face&&t<F.s&&e>P.left+n&&e<P.right-n}var lr=[[9.5,1.02],[11,.52],[13.9,0],[15.3,.52],[18.6,0],[19.5,.5],[21.9,0],[24.4,.52],[99,0]],ur=.74,dr=e=>e<N.face?0:lr.find(([t])=>e<t)[1];function ei(e,t,n){let r=-n,{half:i,high:a,length:o}=j,s=Math.min(i-Math.abs(e),a-t,t-z(e,r),r,o+.9-r),c=t<N.high?r-N.face:Math.hypot(Math.max(0,r-N.face),t-N.high),l=cr(e,r)?t+.03:1.2,u=e-P.left-ur,d=dr(r),f=d===0?1.2:t<d?u:Math.hypot(Math.max(0,u),t-d),p=t>I.top?1.2:Math.hypot(e,r-F.s)-(t<I.gallery?L(t):1);return Math.max(s,Math.min(c,l,f,p))}var ti=(e,t)=>(1-b(0,.45,e))*b(11,23.5,t),B=Math.PI*2,ni=B/8,ri=1.6,ii=.85,V={radius:7.4,chord:2.2,thick:.46,flight:1.75,outer:9.6},ai=V.radius*ri,oi=(e,t)=>.5+.5*Math.cos((e-t)*B),H={length:B*V.radius,closed:!0,lead:1,build:e=>{let t=w(e*8+.35,1);return{chord:V.chord*(.86+.2*oi(t,.3)),thick:V.thick*(.78+.36*oi(t,.1)),flight:V.flight*(.74+.4*b(.12,.78,t)-.18*b(.86,1,t)),broad:.36,sweep:y(1.16,.62,b(-.05,1,t))}}},si={root:.85,long:3.9,tips:2.5},ci={length:si.long,closed:!1,lead:1,build:e=>({chord:.66+.46*Math.sin(Math.PI*S(.1+.74*e))-.16*b(.7,1,e),thick:y(.17,.065,b(.1,1,e)),flight:y(.95,si.tips,b(0,.92,e)),broad:y(.27,.36,e),sweep:y(1.24,.17,b(-.05,1,e))})},U=(e,t,n,r,i,a,o,s={})=>({face:e,at:t,length:n,wide:r,shape:i,frayed:a,lift:o,...s}),li=e=>[U(e,.01,.18,.19,.2,.8,.21,{turned:.16,close:.9}),U(e,.045,.21,.23,.2,.62,.19,{turned:.5,close:.8}),U(e,.13,.28,.25,.25,.48,.15,{turned:.88,close:.85}),U(e,.25,.35,.26,.4,.34,.13,{close:.9}),U(e,.39,.43,.26,.6,.22,.11),U(e,.56,.52,.255,.8,.12,.09)],ui=U(1,.93,1,.2,1.15,.05,.05,{close:1.1}),di={rows:[...li(1),U(1,.74,.6,.245,.84,.1,.08),ui,U(-1,.03,.34,.26,.2,.6,.15,{turned:.4}),U(-1,.28,.46,.27,.4,.35,.12),U(-1,.58,.56,.27,.8,.18,.1)],scale:1.8,hollow:!0,lit:!0,uneven:1,wild:1,snug:.6,tone:(e,t,n,r,i,a)=>r?.74-.1*n:y(.99,.9,b(.1,.8,a))-.1*n-.1*t,colour:(e,t,n,r,i,a,o)=>S((r?.25:.62)+.25*t-.2*n+.5*(o-.5))},ea={rows:[...li(-1),U(-1,.9,.98,.2,1.2,.05,.05,{close:1.15}),...li(1)],scale:1.12,lit:!0,uneven:1,wild:.9,hand:{count:7,length:1.02,from:.15,to:-.12,slim:.076,blunt:1.15},tone:(e,t,n,r,i,a)=>r?y(.9,.76,i)-.08*n:y(1,.93,b(.1,.8,a))-.08*n,colour:(e,t,n,r,i,a,o)=>S((r?.35:.7)-.2*n+.5*(o-.5))},ta=[.86,.6,.74,.5,.82,.64,.54,.78,.58,.7,.48,.84,.56,.72,.62,.8,.52,.68,.46,.76,.6,.66],na=e=>w(e)/B*H.length;function ra(e){let t=new ee(H),n=[],r=(r,i,a,o,s,c)=>{let l=na(r);n.push({along:l,face:1,over:i*t.wide(1,l/H.length),size:a,round:o,tilt:s,seed:e.next(),order:S(c),parts:e.range(.66,.82),blinks:a>.4?.55:1})},i=t=>.8*(Math.abs(w(t+oa-Math.PI/2+Math.PI)-Math.PI)/Math.PI)+e.range(0,.2);ta.forEach((t,n)=>{let a=(n+e.range(-.09,.09))/ta.length*B;r(a,.47+.03*(n%2?1:-1)+e.range(-.02,.02),t,e.range(.46,.7),e.range(-.16,.16),i(a))});let a=(e,t,r)=>n.every(n=>{let{long:i,high:a}=x(n),[o,s]=[w(e-n.along+H.length/2,H.length)-H.length/2,t-n.over];return Math.hypot(o/(i*n.size+1.35*r),s/(a*n.size+1.2*r))>1.02});for(let n=0;n<ta.length*2;n++){let o=(Math.floor(n/2)+.5+e.range(-.12,.12))/ta.length*B,[s,c]=[n%2?e.range(.2,.28):e.range(.7,.8),e.range(.15,.24)],l=na(o);e.chance(.62)&&a(l,s*t.wide(1,l/H.length),c)&&r(o,s,c,e.range(.7,.9),e.range(-.3,.3),i(o)+.1)}return n}function ia(e){return[{strip:H,dress:di,eyes:ra(e.fork(`eyes`))},...Array.from({length:8},()=>({strip:ci,dress:ea,eyes:[]}))]}var aa=[[0,1],[1,2],[3,2],[5,2],[7,2]],oa=ni/2+.06,sa={x:0,y:8.7,s:F.s+32.8},W={from:[-63,292],hidden:[0,262]},ca={x:-17,s:72,heading:-Math.PI/4},la={stands:{y:.46,s:28.62},leans:{y:.85,s:28.64},holds:{y:1.06,s:28.72}},ua=1.16;function da(e){if(e<=0)return 0;if(e>=1)return 1;if(e<.5)return .03*(e/.5)**2;if(e<.8)return .03+.97*b(0,1,(e-.5)/.3)**1.15;let t=(e-.8)/.2;return 1+.03*Math.sin(t*Math.PI*2)*(1-t)}var eo=()=>({frame:new t,hub:new d,size:ri,turn:0,heading:0,tilt:0,tread:[to,to],closed:[0,0],gathered:[0,0],speed:0,power:0,opened:0,lost:0,here:0,white:0,aperture:1,voice:0}),to=-.25,no=1.22,ro=[Math.hypot(W.hidden[0]-W.from[0],W.hidden[1]-W.from[1]),W.hidden[1]-sa.s],io=-Math.atan2(W.from[1]-W.hidden[1],W.hidden[0]-W.from[0]);function ao(e){let t=ro[0]*(.1*b(0,.1,e)+.9*S((e-.03)/.51)**.92);return Math.min(ro[0],t)+ro[1]*(.02*b(.58,.68,e)+.98*b(.665,.8,e)**1.25)}var oo=class{phases;wings=Array.from({length:8},()=>new un(so));constructor(e){this.phases=Array.from({length:24},()=>e.range(0,B))}at(e,{presence:t,voice:n,notches:r,binding:i},a,o){let{phases:s}=this,c=S(t),l=S(i);o.voice=n,o.size=ri,o.tilt=0,o.closed[0]=o.closed[1]=o.gathered[0]=o.gathered[1]=0,o.here=+(c>0),o.lost=1-b(.02,.17,c);let u=.01*Math.sin(e*.29+s[0])+.004*Math.sin(e*.83+s[1]),d=.13*Math.sin(e*.41+s[2])+.05*Math.sin(e*1.02+s[3]);if(a)this.listens(r,o);else{let t=ao(c);if(o.speed=(ao(Math.min(1,c+.004))-ao(Math.max(0,c-.004)))/.008*.17,t<ro[0]){let e=t/ro[0];o.hub.set(y(W.from[0],W.hidden[0],e),sa.y,-y(W.from[1],W.hidden[1],e))}else o.hub.set(sa.x,sa.y,-(W.hidden[1]-(t-ro[0])));let n=C(S((c-.785)/.135));o.heading=y(y(io,-Math.PI/2,b(.54,.64,c)),0,n),o.tread.fill(y(y(to,no,b(.54,.64,c)),to,b(.2,1,n))),o.turn=oa+(ro[0]+ro[1]-t)/ai,o.heading+=.02*Math.sin(e*.17+s[4])*b(.9,1,c)}o.opened=S((c-.855)/.145),l>0&&this.binds(l,o),o.turn+=u*(1-b(0,.2,l)),o.hub.y+=d*(o.size/ri)*(1-.7*b(.1,.3,l));let f=.95+.05*Math.sin(e*.9+s[5])*Math.sin(e*.53+s[6]),p=b(.74,1,l);return o.power=b(0,.1,c)*f*(1+.12*S(r,0,3)+.45*n+.8*b(.5,.74,l)+5*p**2+30*b(.88,1,l)),o.white=b(.82,1,l)**2,o.aperture=1+7*o.white**2,o.frame.makeRotationY(o.heading).multiply(os.makeRotationX(o.tilt)).scale(ss.set(o.size,o.size,o.size)).setPosition(o.hub),o}listens(e,t){let n=Math.floor(Math.max(0,e)),r=e-n,i=n+C(r),a=i*ni*ai;t.speed=r>0&&r<1?26*Math.max(0,C(Math.min(1,r+.05))-C(r))*8:0,t.heading=ca.heading,t.tread.fill(to),t.hub.set(ca.x+Math.cos(ca.heading)*a,sa.y,-ca.s-Math.sin(ca.heading)*a),t.turn=oa-i*ni}binds(e,t){let n=b(.18,.62,e/.25);if(e<.155){let e=34*n**1.6;t.speed=60*n,t.hub.x+=Math.cos(t.heading)*e,t.hub.z-=Math.sin(t.heading)*e,t.turn-=e/ai;return}t.size=ii,t.speed=0,t.heading=0;let r=S((e-.155)/.095),i=1-(r<.72?1.02*(1-(1-r/.72)**2.2):1+.02*Math.cos((r-.72)/.28*Math.PI*1.5)*(1-(r-.72)/.28)),a=da((e-.25)/.25),o=da((e-.5)/.24);t.turn=oa+15.5*i/(V.radius*ii),t.tilt=y(ua*a,Math.PI/2,o),t.closed[0]=y(.34*a,1,o),t.closed[1]=y(.3*a,1,o),t.gathered[0]=y(.55*a,1,o),t.gathered[1]=y(.26*a,1,o),t.tread[0]=y(to,to-t.tilt,a),t.tread[1]=y(to,1.45,y(.12*a,1,o));let[s,c]=es(t.gathered[0]),[l,u]=[Math.cos(t.tilt)*ii,Math.sin(t.tilt)*ii],d=e=>y(y(la.stands[e],la.leans[e],a),la.holds[e],o);t.hub.set(-15.5*i,d(`y`)+s*l+c*u+1.3*b(.02,.35,i),-d(`s`)+s*u-c*l),t.here=+(r>0)}lay(e,t,n){let{phases:r,wings:i}=this,{frame:a,size:o,turn:s,tread:c,closed:l,gathered:u,voice:d}=e,f=c[0]===c[1]?()=>c[0]:e=>y(c[0],c[1],b(.12,.88,p(e))),p=e=>.5+.5*Math.sin(e),m=(e,t,n)=>{e.applyMatrix4(a),t.transformDirection(a),n.transformDirection(a)};for(let e=0;e<25;e++){let i=e/24,a=s+i*B,[c,l]=[Math.cos(a),Math.sin(a)],h=y(u[0],u[1],p(a)),g=1-h,ee=(.1*Math.sin(2*i*B+r[8]+.23*n)+.07*Math.sin(3*i*B+r[9]-.31*n))*g,[te,_]=es(h),ne=te+ee,v=f(a)+(.1*Math.sin(2*i*B+r[10]+.19*n)+.05*d*Math.sin(n*1.7+4*i*B))*g;ss.set(c*ne,l*ne,_+.12*Math.sin(2*i*B+r[11]-.17*n)*g),cs.set(-l,c,0),ls.set(c*Math.sin(v),l*Math.sin(v),Math.cos(v)),m(ss,cs,ls),t.put(0,e,ss,cs,ls,o*te/V.radius),t.light(0,e,1,1,1,1)}t.bend(0),i.forEach((e,i)=>{let c=r[12+i],u=s+i*ni+(.018*Math.sin(n*.47+c)+.022*d*Math.sin(n*1.9+c))*(1-l[1]),[f,m]=[Math.cos(u),Math.sin(u)],h=y(l[0],l[1],p(u));is(h,(.05*Math.sin(n*.61+c*2)+.05*d*Math.sin(n*2.3+c))*(1-h)),e.move((e,t,n)=>{let r=Math.round(t*(so-1)),{far:i,front:o,points:s}=ts[r],l=-.5*Math.sin(Math.PI*(r/(so-1))**.85)*(1-.75*h)*(.9+.2*Math.sin(c));e.set(f*i-m*l,m*i+f*l,o+.1);let[u,d]=[Math.cos(s),Math.sin(s)];n.set(f*d+m*co,m*d-f*co,-u),e.applyMatrix4(a),n.transformDirection(a)}),e.lay(t,1+i,lo,{size:o,follows:.5/o})})}},so=6,co=.17,lo=(e,t,n,r)=>{r[0]=r[1]=r[2]=r[3]=1},uo={far:2.72,front:3.95};function es(e){let t=S(e)*Math.PI/2;return[y(uo.far,V.radius,Math.cos(t)**.9),uo.front*Math.sin(t)]}var ts=Array.from({length:so},()=>({far:0,front:0,points:0})),ns=30,rs=2.55;function is(e,t=0){let[n,r]=[si.root,0],i=si.long/ns;for(let a=0;a<=ns;a++){let o=a*i,s=S(e*1.28-.28*(o/si.long)),c=.05+1.62*Math.min(1,o/rs)*s+t*(o/si.long);a%(ns/5)==0&&Object.assign(ts[a/(ns/5)],{far:n,front:r,points:c});let l=c;n+=Math.cos(l)*i,r+=Math.sin(l)*i}return ts}function as({hub:e,size:t,heading:n,tilt:r},i){let a=e.y-M,o=V.radius*t+.55*t;if(r>.1||a>o||e.z>-F.s-F.radius)return 0;let s=Math.sqrt(o*o-a*a);return i.x=e.x-Math.cos(n)*s,i.y=e.z+Math.sin(n)*s,i.z=e.x+Math.cos(n)*s,i.w=e.z-Math.sin(n)*s,s}ir.stair;var os=new t,[ss,cs,ls]=[new d,new d,new d],us=`// Rope: three strands laid round each other, grey from salt and sun, dark where it is wet.
#include "seen"
#include "stone"
in vec2 vWrap;             // how far round it, and along it: metres, over the size of a tile
uniform vec2 uLay;         // that size; how thick the rope is
layout(location = 0) out vec4 outColor;

void main() {
  vec4 tint = clamp(vTint, 0.0, 1.0);
  vec3 N = normalize(vNormal), toEye = cameraPosition - vPos;
  float d = length(toEye);
  // Round it: the picture's way goes half round and back (kit/wrapped.ts); the strands go all the way.
  float along = vWrap.y * uLay.x / uLay.y, turn = vWrap.x * uLay.x / uLay.y;
  float strand = fract(along * 0.62 + turn * 0.55), bulge = sin(strand * 3.14159);
  vec4 hair = texture(tMacro, vec2(along * 0.31 + turn * 0.9, turn * 0.2 + vStone.x * 7.0)), slow = texture(tMacro, vPos.xz * 0.43 + 0.2);
  float near = smoothstep(9.0, 3.5, d);
  vec3 px = dFdx(vPos), py = dFdy(vPos);
  vec3 along3 = normalize(cross(py, N) * dFdx(along) + cross(N, px) * dFdy(along) + 1e-6);
  vec3 bent = normalize(N + along3 * (cos(strand * 3.14159) * 0.75 * near));
  vec3 albedo = tint.rgb * 0.78 * (0.55 + 0.75 * hair.g) * mix(1.0, 0.35 + 0.85 * bulge, near);
  float wet = smoothstep(0.42, 0.62, slow.g) * 0.8;
  albedo *= mix(1.0, 0.48, wet);
  albedo = mix(albedo, albedo * vec3(0.72, 0.85, 0.55), smoothstep(0.5, 0.7, slow.b));
  outColor = throughAir(shade(vPos, bent, toEye / d, albedo, mix(0.95, 0.5, wet), 0.03, tint.a * mix(1.0, 0.45 + 0.55 * bulge, near)), d);
}
`,ds=`// The sea round the harbour wall by day: grey, hardly moving, and so bright far out that nobody
// could say where it ends and the sky begins. It shows the clouds, the lighthouse and the wheel.
#include "seen"
#define TAP(uv) textureLod(tClouds, uv, 3.0)
#include "heaven"
#include "swell"
#include "wet"
uniform sampler2D tWater;     // rg how the small waves lean, b the net of foam, a the fine foam
uniform sampler2D tMacro;
uniform vec4 uWake;           // where the wheel has just come from (xz), and where it is now
uniform vec4 uFoot2;          // where the wheel cuts the water: from here (xz) to there (zw)
uniform vec4 uStands;         // how wide the foam round its foot is, how white; how white the track behind it; how loudly it speaks
uniform vec3 uDeep;           // what the water itself gives back
in vec3 vPos;
in float vSurf;
layout(location = 0) out vec4 outColor;

float toLine(vec2 p, vec4 line) {
  vec2 a = p - line.xy, b = line.zw - line.xy;
  return length(a - b * clamp(dot(a, b) / max(dot(b, b), 1e-4), 0.0, 1.0));
}

// The picture from below knows everything that stands over the water; beside it there is only the sky.
vec3 shown(vec3 R, float d, float blur) {
  float away = 34.0, there = 0.0;
  vec2 seenAt = vec2(0.0);
  vec4 seen = vec4(0.0);
  for (int i = 0; i < 2; i++) {
    vec4 at = uMirror * vec4(vPos + R * away, 1.0);
    vec2 uv = at.xy / max(at.w, 1e-3) * 0.5 + 0.5;
    vec2 rim = smoothstep(vec2(0.0), vec2(0.05), uv) * smoothstep(vec2(1.0), vec2(0.95), uv);
    there = rim.x * rim.y * step(1e-3, at.w);
    seen = textureLod(tMirror, uv, blur);
    seenAt = uv;
    // It says as well how far off everything stands: so one looks again, at the right distance.
    away = clamp(seen.a - d, 0.4, 400.0);
  }
  // What stands nearer than the water cannot be in it; nor can its outline, where the picture has mixed it with what is behind.
  // And of what stands right behind it the picture knows only the half above the wall: that is left out as well.
  vec2 by = 1.6 * exp2(blur) / vec2(textureSize(tMirror, 0));
  float nearest = min(min(textureLod(tMirror, seenAt + vec2(by.x, 0.0), blur).a, textureLod(tMirror, seenAt - vec2(by.x, 0.0), blur).a),
    min(textureLod(tMirror, seenAt + vec2(0.0, by.y), blur).a, textureLod(tMirror, seenAt - vec2(0.0, by.y), blur).a));
  there *= smoothstep(4.0, 10.0, min(seen.a, nearest) - d);
  vec3 sky = vec3(0.0);
  if (there < 1.0) {
    float thick;
    sky = heavenAt(normalize(R), thick);
  }
  return mix(sky, min(seen.rgb, 40.0), there);
}

// Its light on the waves is drawn stronger than it could be: it has to be seen in all this white.
const float SHINES = 5.0;

void main() {
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d;
  vec2 p = vPos.xz, across = fwidth(p);
  float spot = max(across.x, across.y);      // so many metres of water are one point of the picture
  vec3 big = swell(p, spot * 2.5);

  // Small waves ride on the great ones, and the wind drives them: here it lies smooth, there it is ruffled.
  vec4 slow = texture(tMacro, p * 0.0083 + uTime * vec2(0.0011, 0.0007)), gusts = texture(tMacro, p * 0.0237 + uTime * vec2(0.0045, 0.0031) + 0.4);
  float ruffled = 0.34 + 0.95 * smoothstep(0.36, 0.64, slow.r * 0.55 + gusts.g * 0.45);
  vec2 q = p + big.yz * 1.6;
  vec4 one = texture(tWater, q / 5.3 + uTime * vec2(-0.030, 0.046)), two = texture(tWater, vec2(q.y, -q.x) / 2.1 + uTime * vec2(0.071, 0.040));
  vec2 lean = big.yz + ((one.rg - 0.5) * 0.30 + vec2(0.5 - two.g, two.r - 0.5) * 0.24) * ruffled;

  // Its voice goes out over the water in rings.
  float foot = toLine(p, uFoot2), rings = 0.0;
  if (uStands.w > 0.0) {
    vec2 from = p - 0.5 * (uFoot2.xy + uFoot2.zw);
    float away = length(from) + 1e-3, runs = away * 1.45 - uTime * 7.4, fades = smoothstep(1.0, 9.0, away) * exp(-away * 0.022);
    lean += from / away * (uStands.w * 0.30 * sin(runs) * fades);
    rings = uStands.w * smoothstep(0.55, 1.0, sin(runs + 1.2)) * fades;
  }
  vec3 N = normalize(vec3(-lean.x, 1.0, -lean.y));

  // Foam: where the sea meets the blocks, round the foot of the wheel, and where it has just been.
  vec4 net = texture(tWater, q / 4.7 + uTime * vec2(-0.004, 0.006)), fine = texture(tWater, q / 1.7 + 0.37 + uTime * vec2(-0.006, 0.010));
  float wash = sin(uTime * 0.71 + dot(p, vec2(0.33, 0.21)) + 5.0 * slow.g);
  float white = vSurf * (0.62 + 0.20 * wash);
  float uneven = 0.6 * (gusts.a - 0.5) + 0.5 * (slow.b - 0.5);
  white = max(white, uStands.y * smoothstep(uStands.x * 1.5 + 1.0, uStands.x * 0.35, foot + uneven * uStands.x));
  if (uStands.z > 0.0) white = max(white, uStands.z * smoothstep(uStands.x * 2.0, uStands.x * 0.5, toLine(p, uWake) + 1.6 * uneven * uStands.x));
  // Old threads of it lie along the wind.
  vec2 streak = vec2(dot(q, vec2(0.92, 0.39)) * 0.021, dot(q, vec2(-0.39, 0.92)) * 0.105 + uTime * 0.0030);
  white = max(white, 0.36 * smoothstep(0.60, 0.76, texture(tMacro, streak).g + 0.20 * (slow.b - 0.5)));
  white = max(white, 0.80 * rings);
  float melts = smoothstep(0.16, 0.9, spot);      // far off the threads run together
  float above = mix(1.03, 0.47, white), lace = smoothstep(above, above + 0.20, max(net.b, 0.80 * fine.b) + 0.16 * (fine.a - 0.5)) * (0.34 + 0.95 * net.a);
  float foam = clamp(mix(lace, 0.92 * white * white, melts) + 0.14 * white * white * white * fine.a, 0.0, 1.0);

  // The water itself, green where a crest is thin.
  vec3 light = dayOn(vPos, vec3(0.0, 1.0, 0.0), 1.0);
  vec3 color = uDeep * light * (1.0 + 2.2 * max(big.x, 0.0) + 2.0 * white);
  // It mirrors; but far out one sees many waves at once, and none of them lies flat.
  float many = smoothstep(0.015, 0.7, spot);
  float mirrors_ = 0.02 + 0.98 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0);
  vec3 R = reflect(-V, N);
  R.y = abs(R.y) + mix(0.012, 0.11, many);
  color += shown(normalize(R), d, 0.4 + 1.8 * many) * (mirrors_ * mix(1.0, 0.74, many));

  // The light in its hub runs over it, broken into pieces.
  if (uSunLight.g > 0.0) {
    vec3 toSun = uSun.xyz - vPos;
    float d2 = max(dot(toSun, toSun), 1.0);
    vec3 L = toSun * inversesqrt(d2);
    color += uSunLight * (SHINES * (0.02 + mirrors_) * glint(N, L, V, 0.26) * max(L.y, 0.0) / d2 * sunPast(vPos));
  }
  color = mix(color, vec3(0.62, 0.65, 0.66) * light * 0.72, foam * 0.94);
  outColor = throughDay(color, d, vPos);
}
`,ec=`// The grid of the sea, lifted into waves.
#include "swell"
in float surf;
out vec3 vPos;
out float vSurf;
uniform vec4 uMiddle;      // the middle of the grid (xz), and how fast its squares grow with the distance

void main() {
  vPos = position;
  // What does not fit on a square is left to the picture.
  float side = uMiddle.z * distance(position.xz, uMiddle.xy);
  vPos.y += swell(position.xz, 2.4 * side).x;
  vSurf = surf;
  gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.0);
}
`,tc=`// What keeps the light from the wall: the wheel itself, when it leans over somebody, and the
// lighthouse, which stands between the light in the hub and whoever comes. When the wheel has gone,
// a small lamp burns at the foot of the stair, and lights only that.
uniform vec4 uRoof;        // the middle of what hangs over the path, and how wide that is (0: nothing)
uniform vec4 uPit;         // the stair: half its width, z of its near and far edge; 1: the only light is the lamp at its foot
uniform vec4 uTowerAt;     // x, z of the lighthouse, how thick it is, how high

vec3 skyPast(vec3 P) {
  vec3 free = vec3(1.0);
  if (uRoof.w > 0.0) {
    vec3 to = uRoof.xyz - P;
    for (int i = 0; i < 3; i++) {
      float on = dot(to, uPatch[i]);
      free[i] *= 1.0 - 0.8 * smoothstep(1.5, 0.5, length(to - uPatch[i] * on) / uRoof.w) * smoothstep(-0.6, 1.6, on);
    }
  }
  // In its room one sees the sky only through the door.
  vec2 off = P.xz - uTowerAt.xy;
  float r = length(off);
  if (r < uTowerAt.z - 0.12 && P.y < 3.2) free *= 0.02 + 0.20 * smoothstep(0.7, 0.0, abs(off.x)) * smoothstep(-1.6, 1.3, off.y) * smoothstep(-1.7, 0.2, P.y);
  return free;
}

// How much of the light in the hub is hidden from a spot by the lighthouse: 0 none of it, 1 all.
float towerHides(vec3 P) {
  if (uPit.w > 0.5) return 1.0;
  vec2 to = uSun.xz - P.xz, axis = uTowerAt.xy - P.xz;
  float t = dot(axis, to) / max(dot(to, to), 1e-4);
  float near = length(axis);
  if (near < uTowerAt.z + 0.1) return near < uTowerAt.z - 0.1 ? 1.0 : 0.0;
  if (t <= 0.0 || t >= 1.0) return 0.0;
  float off = length(axis - to * t), high = mix(P.y, uSun.y, t), soft = 0.25 + uSun.w * t;
  float hidden = smoothstep(uTowerAt.z + soft, uTowerAt.z - soft, off) * smoothstep(uTowerAt.w + soft, uTowerAt.w - soft, high);
  // Through the empty lantern most of it comes.
  return hidden * (1.0 - 0.75 * smoothstep(3.95, 4.15, high) * smoothstep(5.05, 4.85, high));
}

// The rim and the wings shine too, and they stand out on both sides of it.
float sunPast(vec3 P) {
  if (uPit.w > 0.5) {
    if (length(P.xz - uTowerAt.xy) > uTowerAt.z - 0.05) return 0.0;
    // Up in the room only so much of it comes as the hole in the floor lets through.
    vec2 q = P.y > 0.0 ? uSun.xz + (P.xz - uSun.xz) * (-uSun.y / max(P.y - uSun.y, 0.01)) : P.xz;
    float soft = 0.06 + 0.10 * max(P.y, 0.0);
    return smoothstep(uPit.x + soft, uPit.x - soft, abs(q.x) - 0.03) * smoothstep(uPit.y + soft, uPit.y - soft, q.y - 0.03) * smoothstep(uPit.z - soft, uPit.z + soft, q.y + 0.03);
  }
  float hidden = towerHides(P);
  return length(P.xz - uTowerAt.xy) < uTowerAt.z ? 1.0 - hidden : 1.0 - 0.62 * hidden;
}
`,nc=`// The stones of the harbour that nobody walks on: the way through the sea wall, the wall itself,
// the parapet, and the blocks in the water, which are black as far up as the sea has been.
#include "seen"
#include "stone"
#include "grown"
uniform vec3 uMortar;
uniform vec4 uTide;        // the height of the sea; how far up it is black with weed; how far up it is wet
layout(location = 0) out vec4 outColor;

void main() {
  // At the rim of something thinner than a pixel the chip guesses from beside it, and far too much or less than nothing.
  vec4 tint = clamp(vTint, 0.0, 1.0);
  vec3 N = normalize(vNormal), toEye = cameraPosition - vPos;
  float d = length(toEye);
  Skin skin = laidFromThreeSides(vPos, N);
  addMortar(skin, uMortar);
  bool within = inPassage(vPos);
  vec2 at = abs(N.y) > 0.62 ? vPos.xz : vec2(vPos.x + vPos.z, vPos.y);
  Grown g = grownOver(skin.color * tint.rgb * 2.0, at + vPos.y * 0.21, within ? -0.2 : N.y, skin.height, vStone.y, 0.0);
  vec4 slow = texture(tMacro, vPos.xz * 0.17 + vPos.y * 0.09), quick = texture(tMacro, at * 0.71 + 0.3);
  float over = vPos.y - uTide.x + 0.5 * (slow.r - 0.5);
  float weed = (within ? 0.0 : 1.0) * smoothstep(uTide.y, uTide.y * 0.35, over + 0.35 * (quick.g - 0.5));
  vec3 wrack = mix(vec3(0.012, 0.013, 0.007), vec3(0.052, 0.046, 0.016), smoothstep(0.35, 0.68, quick.b * 0.6 + skin.height * 0.4));
  vec3 albedo = mix(g.albedo, wrack, weed);
  // Above the weed a pale belt of barnacles and salt.
  float belt = smoothstep(0.30, 0.05, abs(over - uTide.y * 1.15)) * smoothstep(0.45, 0.70, quick.r + 0.3 * (skin.height - 0.5)) * (1.0 - weed) * (within ? 0.0 : 1.0);
  albedo = mix(albedo, vec3(0.29, 0.285, 0.26) * (0.6 + 0.6 * skin.height), 0.55 * belt);
  float wet = max(g.wet, smoothstep(uTide.z, uTide.z * 0.3, over));
  float rough = mix(mix(skin.rough, 0.30, wet * 0.8), 0.22, weed * 0.7);
  vec3 normal = normalize(mix(skin.normal, N, 0.55 * g.moss));
  outColor = throughAir(shade(vPos, normal, toEye / d, albedo * mix(1.0, 0.56, wet * (1.0 - weed)), rough, 0.04, tint.a * skin.open), d);
}
`,rc=`// The swell, as src/render/places/mole/sea.ts reckons it: sharp crests, broad troughs.
#define WAVES 6
uniform vec4 uWaves[WAVES];   // which way each runs (times 2π through its length), how high, how fast
uniform float uTime;

// How high the water stands (x) and how steep it is (yz). Waves shorter than \`least\` metres are left out.
vec3 swell(vec2 p, float least) {
  vec3 sum = vec3(0.0);
  for (int i = 0; i < WAVES; i++) {
    vec4 w = uWaves[i];
    float there = smoothstep(least, least * 2.2, 6.2832 / length(w.xy));
    if (there <= 0.0) continue;
    float a = dot(w.xy, p) - w.w * uTime, e = exp(sin(a) - 1.0);
    sum += w.z * there * vec3(e - 0.4658, e * cos(a) * w.xy);
  }
  return sum;
}
`,ic=`// The lighthouse: whitewash over whitewash on rough stone, one band of old red, rust that has run
// down from the iron above, and green at its foot, where the sea still reaches it.
#include "seen"
#include "stone"
uniform vec4 uTower;       // x, z of its axis; the height of the gallery; the height from which it was painted red
layout(location = 0) out vec4 outColor;

float number2(vec2 n) { return fract(sin(dot(n, vec2(12.9898, 78.233))) * 43758.5453); }

// Leans the surface as if it were \`high\` metres higher here (Mikkelsen's way, no directions needed).
vec3 raised(vec3 N, float high) {
  vec3 px = dFdx(vPos), py = dFdy(vPos);
  vec3 a = cross(py, N), b = cross(N, px);
  float det = dot(px, a);
  return normalize((abs(det) + 1e-12) * N - sign(det) * (dFdx(high) * a + dFdy(high) * b));
}

void main() {
  vec4 tint = clamp(vTint, 0.0, 1.0);
  vec3 N = normalize(vNormal), toEye = cameraPosition - vPos;
  float d = length(toEye);
  Skin skin = laidFromThreeSides(vPos, N);
  vec2 off = vPos.xz - uTower.xy;
  // Round the tower one counts metres along its wall, else everything would be drawn out at its sides.
  vec2 at = vec2(atan(off.x, off.y) * 1.62, vPos.y);
  vec4 slow = texture(tMacro, at * vec2(0.13, 0.11) + 0.2), quick = texture(tMacro, at * 0.53 + 0.6), fine = texture(tMacro, at * 2.1 + 0.3);

  // Rough stones under it, as far as one still sees them.
  float row = floor(at.y / 0.34), wide = 0.62 * (0.8 + 0.5 * number2(vec2(row, 3.1)));
  float along = at.x / wide + number2(vec2(row, 8.7)) * 5.0;
  vec2 edge = 0.5 - abs(vec2(fract(along), fract(at.y / 0.34)) - 0.5);
  edge += 0.05 * (fine.rg - 0.5);
  float joint = 1.0 - smoothstep(0.004, 0.045, min(edge.x * wide, edge.y * 0.34));
  float own = number2(vec2(floor(along), row));
  vec3 stone = mix(vec3(0.085, 0.082, 0.076), vec3(0.185, 0.178, 0.162), own) * (0.6 + 0.8 * skin.height) * (1.0 - 0.5 * joint);

  // The wash has come off where the rain beats, and first over the joints.
  float dressed = smoothstep(0.42, 0.40, tint.r);             // the stones round the door were never painted
  float field = slow.r * 0.50 + quick.g * 0.32 + fine.b * 0.18 + 0.05 * joint + 0.10 * smoothstep(0.9, 0.0, vPos.y);
  float gone = max(smoothstep(0.575, 0.600, field), dressed);
  float red = smoothstep(uTower.w - 0.012, uTower.w + 0.012, vPos.y + 0.010 * (fine.a - 0.5)) * smoothstep(uTower.z - 0.165, uTower.z - 0.185, vPos.y);
  vec3 wash = mix(vec3(0.60, 0.605, 0.585), mix(vec3(0.235, 0.060, 0.042), vec3(0.330, 0.150, 0.115), smoothstep(0.35, 0.68, quick.a)), red);
  // The band was painted over the white, and has worn thin.
  wash = mix(wash, vec3(0.50, 0.44, 0.41), red * smoothstep(0.52, 0.60, quick.r * 0.6 + fine.g * 0.4) * 0.7);
  wash *= (0.72 + 0.40 * slow.a) * (0.86 + 0.28 * fine.r);
  vec3 albedo = mix(wash, dressed > 0.5 ? skin.color * tint.rgb * 2.4 : stone, gone);
  // Black and green from below, rust from above.
  float foot = smoothstep(1.35, 0.05, vPos.y + 1.1 * (slow.g - 0.5));
  albedo = mix(albedo, vec3(0.045, 0.052, 0.026) * (0.6 + 0.9 * quick.b), 0.72 * foot * smoothstep(0.35, 0.60, quick.r + 0.3 * joint));
  float runs = texture(tMacro, vec2(at.x * 0.61 + 0.03 * (quick.b - 0.5), at.y * 0.040 + 0.1)).g;
  float under = clamp((uTower.z - vPos.y) / uTower.z, 0.0, 1.0);
  float rust = smoothstep(0.52, 0.70, runs + 0.10 * (fine.g - 0.5)) * mix(1.0, 0.25, under) * (1.0 - N.y * N.y);
  albedo = mix(albedo, albedo * vec3(0.62, 0.38, 0.22), 0.80 * rust);
  albedo *= mix(1.0, 0.60, smoothstep(0.50, 0.74, texture(tMacro, vec2(at.x * 0.33 + 0.5, at.y * 0.055)).r) * (1.0 - N.y * N.y));

  vec3 bent = normalize(skin.normal * 0.5 + raised(N, -0.010 * gone - 0.007 * joint * gone + 0.012 * (quick.b - 0.5)));
  float rough = mix(skin.rough, 0.40, 0.6 * foot);
  outColor = throughAir(shade(vPos, bent, toEye / d, albedo, rough, 0.04, tint.a * mix(1.0, skin.open, 0.7)), d);
}
`,ac=`// The wheel comes out of the white of the sky.
uniform float uLost;
float veiled(vec3 P) { return uLost; }
`,oc=`// The top of the harbour wall, where one walks: great blocks that the sea has been over a thousand
// times. Between them and in every hollow stands water, and it shows whatever stands over it.
#include "seen"
#include "stone"
#include "wet"
#include "grown"
uniform float uTime;
uniform vec3 uMortar;
uniform vec4 uWater;       // the height it stands at; metres the relief of a block stands for; how far off what it mirrors is; how strongly it does
uniform vec4 uSoles[8];    // where something stands: xz, radius, how firmly
uniform vec4 uStands;      // the wheel's foot (xz), and how loudly it speaks
layout(location = 0) out vec4 outColor;

void main() {
  vec4 tint = clamp(vTint, 0.0, 1.0);
  vec3 N = normalize(vNormal), toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d;
  vec2 p = vPos.xz;
  Skin skin = laidFromAbove(vPos, N);
  addMortar(skin, uMortar);
  bool within = inPassage(vPos);
  vec4 mid = texture(tMacro, p * 0.19 + 0.4), quick = texture(tMacro, p * 0.83 + 0.1);
  // Feet have kept the middle bare, and worn it down; toward the edges the sea has turned it green and black.
  float walked = smoothstep(1.15, 0.35, abs(p.x) + 0.6 * (mid.a - 0.5));
  Grown g = grownOver(skin.color * tint.rgb * 2.0, p, within ? 0.2 : 0.75, skin.height, vStone.y, walked);
  vec3 albedo = g.albedo;
  float beaten = within ? 0.0 : smoothstep(0.9, 2.3, abs(p.x + 0.1) + 1.3 * (mid.r - 0.5));
  float slime = beaten * smoothstep(0.42, 0.66, mid.g * 0.6 + quick.b * 0.4 + 0.10 * vStone.y);
  albedo = mix(albedo, vec3(0.026, 0.030, 0.012) * (0.5 + 1.1 * quick.r), 0.80 * slime);

  // Joints are full of what has been washed into them, or of water.
  float depth = uWater.x - (vPos.y + (skin.height - 0.6) * uWater.y) - 0.13 * g.moss * uWater.y - vStone.y * (0.004 + 0.05 * smoothstep(0.42, 0.66, quick.g));
  float water = smoothstep(-0.0006, 0.0022, depth);
  float damp = max(smoothstep(-0.018, 0.0, depth), (within ? 0.40 : 0.62) + 0.38 * smoothstep(0.34, 0.60, mid.g + 0.15 * (quick.a - 0.5)));
  damp *= (1.0 - 0.5 * g.moss) * (1.0 - 0.6 * g.lichen);
  float open = tint.a * skin.open;
  for (int i = 0; i < 8; i++) {
    if (uSoles[i].w <= 0.0) continue;
    vec2 to = p - uSoles[i].xy;
    float r2 = dot(to, to) / (uSoles[i].z * uSoles[i].z), cover = uSoles[i].w * (0.72 * exp(-r2 * 1.6) + 0.30 * exp(-r2 * 0.16));
    open *= 1.0 - cover;
    albedo *= 1.0 - 0.55 * cover;
  }
  albedo *= mix(1.0, 0.44, damp);

  vec3 lies = normalize(mix(skin.normal, N, water));
  vec3 color = albedo * dayAcross(vPos, lies, open) * mix(1.0, 0.50, water);
  if (uTorch + uFlash > 0.0 && d < 18.0) color += byPhone(vPos, skin.normal, V, albedo, mix(skin.rough, 0.24, damp), 0.04, open);

  // The wind goes over it, and when the wheel speaks it trembles from edge to edge.
  vec2 stirs = (texture(tMacro, p * 0.9 + uTime * vec2(0.017, 0.011)).rg - 0.5) * 0.012;
  if (water > 0.0) {
    stirs += (texture(tMacro, p * 3.1 + uTime * vec2(-0.05, 0.08)).rg - 0.5) * 0.015;
    if (uStands.z > 0.0) {
      vec2 from = p - uStands.xy;
      float away = length(from) + 1e-3;
      stirs += from / away * (uStands.z * 0.030 * sin(away * 26.0 - uTime * 17.0) * (0.4 + 0.6 * quick.b));
    }
  }
  vec3 mirrorN = normalize(mix(normalize(N + (skin.normal - N) * 0.42), normalize(vec3(stirs.x, 1.0, stirs.y)), water));
  vec3 bounced = reflect(-V, mirrorN);
  float shines = mix(damp * 0.52 * open, 1.0, water) * uWater.w * mirrors(mirrorN, V);
  vec3 image = imageAt(vPos, bounced, uWater.z, mix(4.2, 0.5, water));
  if (uSunLight.g > 0.0 && !within) {
    float past = sunPast(vPos);
    image += sunInWater(vPos, bounced) * (1.0 - towerHides(vPos)) * water;
    color += uSunLight * (smearOn(vPos, mirrorN, V) * past * 0.35 * damp * (1.0 - water));
  }
  outColor = throughDay(color + image * min(shines, 0.92), d, vPos);
}
`,{door:G,gallery:sc,inside:cc,roof:lc}=I,K=Math.PI*3/2,q=Math.PI*2,uc=(e,t,n)=>[e,t,n-F.s],J=(e,t,n)=>[Math.cos(t)*e,n,-F.s-Math.sin(t)*e],dc=(e,t=.04)=>A(e,t,[.5,.5,.49]);function el(e){let{half:t,springs:n}=G,r=Math.PI*t;if(e<n)return{x:-t,y:e,nx:1,ny:0};if(e>n+r)return{x:t,y:2*n+r-e,nx:-1,ny:0};let i=(e-n)/t;return{x:-t*Math.cos(i),y:n+t*Math.sin(i),nx:Math.cos(i),ny:-Math.sin(i)}}function tl(e){let[t,n]=[new dn,new dn];nl(t,e.fork(`tower`)),rl(t,e.fork(`gallery`));let r=al(n,e.fork(`lantern`));return ol(n,e.fork(`rail`)),{tower:t.finish(ei),iron:n.finish(()=>1),panes:r,triangles:t.triangleCount+n.triangleCount}}function nl(e,t){let n=dc(t),r=(e,t,n)=>Array.from({length:n+1},(r,i)=>{let a=e+(t-e)*i/n;return[L(a),a]}),i=G.springs+G.half+.04,a=Math.asin(G.half/I.foot);sn(e,r(-.12,i,7),40,n,uc,{from:K+a,to:K-a+q}),sn(e,r(i,sc-.16,4),48,n,uc),e.sheet(12,2,n,(e,t,n)=>{let r=-a+2*a*e/12,o=Math.sin(r)*I.foot,s=G.springs+Math.sqrt(Math.max(0,G.half**2-Math.min(o*o,G.half**2))),c=s+(i-s)*t/2,l=L(c);[n.x,n.y,n.z]=[o,c,-F.s+Math.sqrt(l*l-o*o)]});let o=2*G.springs+Math.PI*G.half;e.sheet(26,2,A(t,.03,[.4,.395,.38]),(e,t,n)=>{let{x:r,y:i}=el(o*e/26),a=cc-.02+(L(i)-cc+.02)*t/2;[n.x,n.y,n.z]=[r,i,-F.s+Math.sqrt(a*a-r*r)]});let s=Math.asin(G.half/cc);e.sheet(30,5,A(t,.03,[.36,.355,.34]),(e,t,n)=>{let r=K-s-(q-2*s)*e/30;[n.x,n.y,n.z]=J(cc,r,-.04+2.9*t/5)}),e.sheet(30,1,{tone:[.1,.1,.1],number:.3},(e,t,n)=>{let r=K-q*e/30;[n.x,n.y,n.z]=J(t?0:cc,r,2.86)});let c=0;for(let n of[...k(G.springs,.3,.44,t),...k(Math.PI*G.half,.22,.28,t),...k(G.springs,.3,.44,t)]){let[r,i]=[c,.045+t.gauss()*.006];e.block(n,.24,A(t,.08,[.42,.415,.4]),{joint:.008,groove:.03,round:.018,cell:.16,rough:.005},t,(e,t,n,a)=>{let{x:o,y:s,nx:c,ny:l}=el(r+e),[u,d]=[o-c*t,s-l*t],f=L(d)+n+i;[a.x,a.y,a.z]=[u,d,-F.s+Math.sqrt(Math.max(.1,f*f-u*u))],a.joint=Math.max(a.joint,.3)}),c+=n}let[l,u,d,f]=[K+.3,2.46,2.98,.075],p=(e,t,n)=>J(L(t)+n,l+e/L(t),t);e.sheet(1,1,{tone:[.02,.02,.022],number:.1},(e,t,n)=>[n.x,n.y,n.z]=p(e?f:-f,t?d:u,.004));for(let[n,r]of[[p(-f-.03,u-.02,0),p(-f-.03,d+.05,0)],[p(f+.03,u-.02,0),p(f+.03,d+.05,0)],[p(-f-.06,d+.03,0),p(f+.06,d+.03,0)],[p(-f-.09,u-.03,.01),p(f+.09,u-.03,.01)]])O(e,[n,r],[.06,.07],n[1]===r[1]?[0,1,0]:[1,0,0],A(t,.06,[.42,.415,.4]),{closed:!0,edge:.2})}function rl(e,t){let n=Array.from({length:5},()=>({at:t.range(0,q),wide:t.range(.04,.1),deep:t.range(.03,.09)})),r=e=>n.reduce((t,{at:n,wide:r,deep:i})=>{let a=Math.abs(((e-n)%q+q*1.5)%q-Math.PI);return Math.max(t,i*Math.max(0,1-a/r)**.6)},0),i=[[1.43,3.24],[1.5,3.27],[1.52,3.34],[1.84,3.38],[1.97,3.4],[2.02,3.43],[2.02,3.51],[1.98,3.55],[1.3,3.57],[.6,3.575]];e.sheet(56,i.length-1,dc(t),(e,t,n)=>{let[a,o]=i[t],s=q*e/56;[n.x,n.y,n.z]=J(a>1.9?a-r(s):a,s,o),n.joint=a<1.55&&o<3.5?.35:0});for(let n=0;n<14;n++){let r=(n+.5)/14*q+t.gauss()*.008,i=[[1.4,3.02],[1.52,3.1],[1.66,3.24],[1.86,3.36]].map(([e,t])=>J(e,r,t));O(e,i,[.13,.15],[-Math.sin(r),0,-Math.cos(r)],dc(t,.06),{closed:!0,edge:.2})}}var Y=e=>A(e,.1,[.5,.5,.5]),il=10,X={r:1.02,from:4.04,to:lc-.02};function al(e,t){let n=e=>K+(e+.5)/il*q;sn(e,[[1.09,3.56],[1.1,3.62],[1.06,3.64],[1.06,3.96],[1.13,3.98],[1.13,4.03],[.92,4.05]],30,Y(t),uc),e.sheet(20,1,Y(t),(e,t,n)=>[n.x,n.y,n.z]=J(1,K-q*e/20,t?4.04:3.58));for(let r=0;r<il;r++){let i=r===3?.05:0,a=[0,.5,1].map(e=>J(X.r+(e===.5?i:0),n(r)+(e===.5?i:0),X.from+(X.to-X.from)*e));O(e,a,[.032,.045],[-Math.sin(n(r)),0,-Math.cos(n(r))],Y(t),{edge:.2})}E(e,((e,t,n=0,r=q,i=30)=>Array.from({length:i+1},(a,o)=>J(e,K+n+(r-n)*o/i,t)))(X.r,4.53),.016,Y(t),{sides:5,side:[0,1,0]}),sn(e,[[1.05,4.98],[1.22,4.97],[1.24,5.03],[1.16,5.1],[1,5.27],[.74,5.46],[.44,5.6],[.19,5.67],[.18,5.8],[.22,5.82],[.2,5.9],[.1,5.97],[0,5.98]],24,Y(t),uc),e.sheet(20,2,{tone:[.22,.2,.19],number:.4},(e,t,n)=>[n.x,n.y,n.z]=J([1.06,.6,0][t],K-q*e/20,[4.985,5.14,5.2][t]));for(let r=0;r<il;r++){let i=[[1.225,5.05],[1,5.285],[.74,5.475],[.44,5.615],[.2,5.685]].map(([e,t])=>J(e,n(r),t));O(e,i,[.035,.03],[-Math.sin(n(r)),0,-Math.cos(n(r))],Y(t),{edge:.2})}E(e,D([[0,5.95,-F.s],[.01,6.28,-F.s],[.07,6.52,-F.s+.02],[.19,6.66,-F.s+.03]],3),.012,Y(t),{sides:5,closed:!0}),sn(e,[[.26,3.58],[.24,3.63],[.09,3.68],[.075,4.1],[.12,4.14],[.13,4.17],[0,4.18]],12,Y(t),uc),E(e,Array.from({length:17},(e,t)=>{let n=t/16*q;return[Math.cos(n)*.24,4.3+.05*Math.sin(n),-F.s+Math.sin(n)*.24]}),.014,Y(t),{sides:5,side:[0,1,0]});for(let n of[.4,2.5,4.6])E(e,[[Math.cos(n)*.09,4.15,-F.s+Math.sin(n)*.09],[Math.cos(n)*.24,4.3+.05*Math.sin(n),-F.s+Math.sin(n)*.24]],.01,Y(t),{sides:4});let r=[];for(let e=0;e<il;e++)for(let[i,a]of[[X.from,4.53],[4.53,X.to]]){if(t.chance(.42))continue;let[o,s]=[n(e),n(e+1)];r.push({corners:[J(X.r,s,i),J(X.r,o,i),J(X.r,o,a),J(X.r,s,a)],broken:t.chance(.3)?0:t.range(.35,1)})}return r}function ol(e,t){let[n,r,i]=[1.93,3.54,4.28],a={from:3,to:5},o=e=>K+.2+e/13*q;for(let s=0;s<13;s++){if(s===a.from+1)continue;let c=s===a.from||s===a.to?.16:t.gauss()*.012;E(e,[J(n,o(s),r),J(n+c*.4,o(s),(r+i)/2),J(n+c,o(s),i)],.016,Y(t),{sides:5})}for(let r of[i,3.92]){let s=a.to,c=(13-a.to+a.from)*3,l=Array.from({length:c+1},(e,t)=>{let i=s+t/3,a=Math.min(t,c-t);return J(n+(a<3?.055*(3-a):0),o(i),r-(a<3?.012*(3-a)**2:0))});r===i&&l.unshift(J(n+.26,o(s-.32),r-.24),J(n+.21,o(s-.18),r-.13)),E(e,l,r===i?.019:.013,Y(t),{sides:5})}}var sl=`#include "seen"
in vec3 vPos;
in vec2 vAt;
in float vThere;
layout(location = 0) out vec4 outColor;
void main() {
  float x = vAt.x / max(2.0 * sqrt(max(vAt.y * (1.0 - vAt.y), 0.0)), 0.05), across = max(1.0 - x * x, 0.0);
  float there = vThere * smoothstep(0.0, 0.8, across) * 0.85;
  if (there < 0.004 || vPos.y < SEA_HEIGHT) discard;
  float d = distance(cameraPosition, vPos);
  // It holds the clouds, and the light in the hub.
  vec3 color = uGrey * 1.30 + uSunLight * (0.18 / max(dot(uSun.xyz - vPos, uSun.xyz - vPos), 4.0));
  outColor = vec4(throughDay(color, d, vPos).rgb * there, there);
}
`,cl=`// Water that runs off the rim: strings and drops, each on its way down to the sea. Where every one
// of them is follows from the moment alone, and from how the wheel stands and rolls at that moment.
in vec2 corner;      // -1..1 across, 0..1 along
in vec4 iDrop;       // a number of its own; how long until the next one falls from there (s); how far out on the rim, 0..1; before or behind it, -1..1
in vec4 iOwn;        // how thick it is (m), how long the string is (s), how much must run before it does, -
uniform float uTime;
uniform vec4 uHub;       // xyz, and how large the wheel is
uniform vec4 uRolls;     // which way its x axis points (xz); how fast it rolls that way (m/s); how much water runs off it
uniform float uFocal;
out vec3 vPos;
out vec2 vAt;
out float vThere;
const float OPEN = 0.014;   // so long the phone looks for one picture (s)
const float SEA_ = SEA_HEIGHT;

float number(float n) { return fract(sin(n * 12.9898) * 43758.5453); }

void main() {
  float turn = uTime / iDrop.y + iDrop.x * 31.0, beat = floor(turn), t = fract(turn) * iDrop.y;
  float one = number(beat * 1.37 + iDrop.x * 311.0), two = number(beat * 2.11 + iDrop.x * 97.0);
  // Rolling, it lifts the water on the side that comes up out of the sea; standing, it drips all round.
  float rolls = clamp(abs(uRolls.z) / 14.0, 0.0, 1.0);
  float angle = mix(one * 6.2832, 3.9 - 2.9 * one * one, step(two, rolls * 0.85));
  float runs = uRolls.w * mix(1.0, exp(-1.1 * one), rolls);
  vec3 x = vec3(uRolls.x, 0.0, uRolls.y), z = vec3(-uRolls.y, 0.0, uRolls.x);
  float r = mix(6.45, 8.3, iDrop.z) * uHub.w;
  float up = uRolls.z * -cos(angle) * 0.22;
  vec3 at = uHub.xyz + x * (cos(angle) * r - uRolls.z * t * 0.8) + z * (iDrop.w * 0.7 * uHub.w) + vec3(0.0, sin(angle) * r + up * t - 4.905 * t * t, 0.0);
  float speed = max(9.81 * t - up, 0.5), water = 2.0 * iOwn.x + speed * iOwn.y, line = water + speed * OPEN;
  vec3 toEye = cameraPosition - at;
  float d = length(toEye), half_ = max(iOwn.x, 0.75 * d / uFocal);
  vPos = at + vec3(0.0, line * corner.y, 0.0) + normalize(cross(vec3(0.0, 1.0, 0.0), toEye)) * (corner.x * half_);
  vAt = corner;
  vThere = step(iOwn.z, runs) * smoothstep(0.0, 0.12, t) * step(SEA_, at.y) * min(1.0, iOwn.x / half_ + 0.08) * pow(water / line, 0.6);
  gl_Position = vThere > 0.0 ? projectionMatrix * viewMatrix * vec4(vPos, 1.0) : vec4(0.0, 0.0, 2.0, 1.0);
}
`,ll=`#include "seen"
in vec3 vPos;
in vec2 vAt;
in vec3 vOwn;
uniform sampler2D tMacro;
layout(location = 0) out vec4 outColor;
void main() {
  vec2 p = vAt * vec2(0.31, 0.23) + vOwn.y * vec2(7.3, 3.1) - vec2(0.0, 0.06 * vOwn.z);
  float torn = texture(tMacro, p).g * 0.55 + texture(tMacro, p * 2.7 + 0.31).b * 0.45;
  float body = 1.0 - length(vAt);
  // Thin at its edges and torn, so that no cloud of it has a shape one could name.
  float soft = clamp(body, 0.0, 1.0);
  float there = smoothstep(0.30, 0.86, torn + 0.30 * soft - 0.14 * vOwn.z) * soft * soft * (1.6 - 0.6 * soft) * vOwn.x * smoothstep(SEA_HEIGHT - 0.1, SEA_HEIGHT + 0.5, vPos.y);
  if (there < 0.004) discard;
  float d = distance(cameraPosition, vPos);
  vec3 color = vec3(0.52, 0.54, 0.55) * dayOn(vPos, vec3(0.0, 0.8, 0.6), 1.0);
  outColor = vec4(throughDay(color, d, vPos).rgb, 1.0) * min(0.55, 0.80 * there);
}
`,ul=`// Spray where the rim cuts the sea: a few soft clouds that come up and sink back.
in vec2 corner;      // -1..1
in vec4 iPuff;       // where along the cut, 0..1; how long one lasts (s); how large it grows (m); a number of its own
uniform float uTime;
uniform vec4 uFoot2;     // the two ends of the cut (xz, zw)
uniform vec4 uBoils;     // how hard the water is stirred, 0..1; how large the wheel is; -; -
out vec3 vPos;
out vec2 vAt;
out vec3 vOwn;       // how much of it is there, a number of its own, how old it is
float number(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
void main() {
  float turn = uTime / iPuff.y + iPuff.w * 17.0, beat = floor(turn), age = fract(turn);
  float one = number(beat * 1.7 + iPuff.w * 91.0), two = number(beat * 2.3 + iPuff.w * 57.0);
  float strong = uBoils.x * (0.55 + 0.45 * two), size = iPuff.z * uBoils.y * (0.45 + 0.75 * sqrt(age)) * (0.5 + 0.7 * strong);
  vec2 along = uFoot2.zw - uFoot2.xy, side = vec2(-along.y, along.x) / max(length(along), 1e-3);
  vec2 at = uFoot2.xy + along * fract(iPuff.x + 0.17 * one) + side * ((two - 0.5) * 2.4 * uBoils.y);
  float high = (0.2 + 1.9 * strong) * uBoils.y * 4.0 * age * (1.0 - age) * (0.25 + 0.75 * one * one);
  vec3 middle = vec3(at.x, SEA_HEIGHT + high + 0.35 * size, at.y);
  vec3 right = vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]);
  vPos = middle + right * (corner.x * size * 1.35) + vec3(0.0, corner.y * size * 0.72, 0.0);
  vAt = corner;
  vOwn = vec3(step(0.01, uBoils.x) * smoothstep(0.0, 0.16, age) * (1.0 - age) * (0.35 + 0.65 * strong), iPuff.w + 0.37 * one, age);
  gl_Position = vOwn.x > 0.0 ? projectionMatrix * viewMatrix * vec4(vPos, 1.0) : vec4(0.0, 0.0, 2.0, 1.0);
}
`,dl=900,eu=56,tu=e=>{let t=new r;return t.setAttribute(`position`,new o(new Float32Array(12),3)),t.setAttribute(`corner`,new o(new Float32Array(e),2)),t.setIndex([0,1,2,0,2,3]),t},nu=class{group=new e;hub={value:new f(0,0,0,1)};rolls={value:new f(1,0,0,0)};boils={value:new f};constructor(e,t,r,i,a){let[o,u,d]=[new Float32Array(dl*4),new Float32Array(dl*4),new Float32Array(224)];for(let e=0;e<dl;e++){let t=a.chance(.55);o.set([a.next(),a.range(1.5,2.6),a.next()**1.4,a.range(-1,1)],e*4),u.set([t?a.range(.016,.05):a.range(.03,.075),t?a.range(.05,.26):a.range(.004,.02),.02+.96*a.next(),0],e*4)}for(let e=0;e<eu;e++)d.set([(e+a.range(-.4,.4))/eu+.02,a.range(1.1,2.3),a.range(.8,1.7),a.next()],e*4);let f={...cn,...ie(e),...i,tMacro:{value:t},uFocal:it,uFoot2:r,uHub:this.hub,uRolls:this.rolls,uBoils:this.boils},p=(t,n,r,i)=>{let a=new l(t,new c({glslVersion:s,vertexShader:n,fragmentShader:h(r,{seen:re,veil:ac,...e.pieces}),side:2,uniforms:f,defines:{SEA_HEIGHT:M.toFixed(2)},...rt}));a.matrixAutoUpdate=!1,a.frustumCulled=!1,a.layers.set(1),a.renderOrder=i,this.group.add(a)},m=tu([-1,-1,1,-1,1,1,-1,1]);m.setAttribute(`iPuff`,new n(d,4)),m.instanceCount=eu,p(m,ul,ll,11);let g=tu([-1,0,1,0,1,1,-1,1]);g.setAttribute(`iDrop`,new n(o,4)),g.setAttribute(`iOwn`,new n(u,4)),g.instanceCount=dl,p(g,cl,sl,12)}follow({hub:e,size:t,heading:n,speed:r,here:i,lost:a},o){if(this.group.visible=i>0&&a<.9&&o>0,!this.group.visible)return;let s=b(.5,16,Math.abs(r));this.hub.value.set(e.x,e.y,e.z,t),this.rolls.value.set(Math.cos(n),-Math.sin(n),Math.max(-34,Math.min(34,r)),.3+.7*s),this.boils.value.set(.16+.84*s,t,0,0)}dispose(){this.group.traverse(e=>{e instanceof l&&(e.geometry.dispose(),e.material.dispose())})}},ru=[{way:.52,length:21,high:.3},{way:.18,length:13.2,high:.2},{way:.93,length:8.6,high:.135},{way:-.28,length:5.6,high:.085},{way:.66,length:3.7,high:.055},{way:1.22,length:2.4,high:.032}],iu=9.81,au=ru.map(({way:e,length:t,high:n})=>{let r=Math.PI*2/t;return new f(-Math.sin(e)*r,Math.cos(e)*r,n,Math.sqrt(iu*r))}),Z={count:92,from:3.3,to:940},ou={parts:8,each:24},su=(Z.to/Z.from)**(1/Z.count),cu=new f(0,-F.s,su-1,0);function lu(e,t){let n=Math.max(P.left-e,e-P.right,N.face-t,t-F.s),r=Math.hypot(e,t-F.s)-F.radius,i=Math.hypot(Math.max(0,P.left-e,e-P.right),Math.max(0,t-F.s));return Math.max(0,Math.min(n>0?i:0,r))}function uu(e,t,n,r){let i=.62*(1-b(.2,1.9,lu(e,-t)));Math.abs(e)>P.right&&(i=Math.max(i,.75*(1-b(.3,2.8,-t-N.face))));for(let[r,a,o]of n)i=Math.max(i,1-b(o*.7,o+1.5,Math.hypot(e-r,t-a)));for(let[n,a,o]of r)i=Math.max(i,.72*(1-b(o,o+.9,Math.hypot(e-n,t-a))));return i}var du=class{material;group=new e;constructor(e,t,n){this.material=e;let r=ou.each+1;for(let i=0;i<ou.parts;i++){let s=new Float32Array(r*(Z.count+1)*3),c=new Float32Array(r*(Z.count+1)),u=[];for(let e=0;e<=Z.count;e++){let a=Z.from*su**e;for(let o=0;o<=ou.each;o++){let l=(i+o/ou.each)/ou.parts*Math.PI*2,[d,f]=[Math.sin(l)*a,-F.s-Math.cos(l)*a],p=e*r+o;s.set([d,M,f],p*3),c[p]=a<70?uu(d,f,t,n):0,e<Z.count&&o<ou.each&&u.push(p,p+1,p+r+1,p,p+r+1,p+r)}}let d=new a;d.setAttribute(`position`,new o(s,3)),d.setAttribute(`surf`,new o(c,1)),d.setIndex(u),d.computeBoundingSphere();let f=new l(d,e);f.matrixAutoUpdate=!1,f.layers.set(1),f.renderOrder=4,this.group.add(f)}}get triangles(){return ou.parts*ou.each*Z.count*2}dispose(){for(let e of this.group.children)e.geometry.dispose();this.material.dispose()}},Q=e=>A(e,.1,[.4,.36,.34]),ed=(e,t=.3)=>A(e,.14,[t,t*.97,t*.92]),td=(e,t,n=0)=>[e,z(e,t)+n,-t],nd=[[1.42,14.9],[1.46,22.3]];function rd(e){let[t,n,r]=[new dn,new er(.11),new dn];for(let[n,r]of nd)id(t,n,r,e);ad(t,1.6,12.2,.4,e),ad(t,1.38,18,2.2,e),ad(t,-1.35,21.3,1.2,e),ad(t,1.05,27.6,.1,e),od(t,[[1.38,18],[1.18,18.5],[1.36,19.1],[1.24,19.7],[1.62,20.1],[2.14,20.3]],e),sd(t,24.7,e),ld(n,e.fork(`ropes`));let i=ud(r,e.fork(`piles`));return dd(r,t,e.fork(`doors`)),tf(r,e.fork(`wreck`)),{iron:t.finish(ei),rope:n.finish(ei),wood:r.finish(ei),piles:i,triangles:t.triangleCount+n.triangleCount+r.triangleCount}}function id(e,t,n,r){sn(e,[[.2,-.04],[.185,.04],[.15,.1],[.142,.4],[.15,.44],[.132,.47],[.128,.56],[.165,.62],[.172,.68],[.15,.73],[.075,.735],[.066,.6],[0,.6]],18,Q(r),tn(td(t,n),r.range(0,6),.05,0))}function ad(e,t,n,r,i){let[a,o]=[Math.cos(r),Math.sin(r)],[s,c]=[.135,.017],l=td(t,n);E(e,an([l[0],l[1]-.01,l[2]],[-o*.05,0,a*.05],[0,.075,0],0,Math.PI,6),.016,Q(i),{sides:6,side:[a,0,o]});let u=[l[0]+a*(s-.01),l[1]+.03,l[2]+o*(s-.01)];E(e,an(u,[a*s,-.012,o*s],[-o*s,0,a*s],0,Math.PI*2,20),c,Q(i),{sides:6,side:[0,1,0]})}function od(e,t,n){let r=D(t.map(([e,t])=>td(e,t,.022)),8),i={long:.062,wide:.034,thick:.0095},a=i.long*1.42,[o,s,c]=[0,0,0],l=0;for(;o<r.length-1;){let[t,u]=[r[o],r[o+1]],d=Math.hypot(u[0]-t[0],u[1]-t[1],u[2]-t[2]);if(s+d<l){s+=d,o++;continue}let f=(l-s)/d,p=[t[0]+(u[0]-t[0])*f,t[1]+(u[1]-t[1])*f,t[2]+(u[2]-t[2])*f],m=[(u[0]-t[0])/d,(u[1]-t[1])/d,(u[2]-t[2])/d],h=c%2==0?.15:1.05,g=[-m[2]*Math.cos(h),Math.sin(h),m[0]*Math.cos(h)],ee=Array.from({length:11},(e,t)=>{let n=t/10*Math.PI*2,[r,a]=[Math.cos(n)*i.long,Math.sin(n)*i.wide];return[p[0]+m[0]*r+g[0]*a,p[1]+.012+g[1]*a,p[2]+m[2]*r+g[2]*a]}),te=[m[1]*g[2]-m[2]*g[1],m[2]*g[0]-m[0]*g[2],m[0]*g[1]-m[1]*g[0]];E(e,ee,i.thick,Q(n),{sides:5,side:te}),l+=a,c++}}function sd(e,t,n){let r=P.right;for(let i of[-.23,.23]){let a=-(t+i),o=z(r-.4,t);E(e,D([[r-.46,o-.03,a],[r-.46,o+.52,a],[r-.36,o+.76,a],[r-.12,o+.8,a],[r+.1,o+.66,a],[r+.14,o+.3,a],[r+.14,M-.4,a]],4),.021,Q(n),{sides:7})}for(let i=.12;i>M;i-=.29)E(e,[[r+.14,i,-(t-.23)],[r+.14,i,-(t+.23)]],.014,Q(n),{sides:5})}var cd=[.42,.395,.33];function ld(e,t){let[n,r]=nd,i=([e,t],n,r,i=.175)=>Array.from({length:r*10+1},(r,a)=>{let o=a/10*Math.PI*2;return[e+Math.cos(o)*(i+.008*Math.sin(a*1.7)),z(e,t)+n+a/10*.043+.012*Math.sin(o*.7+1),-t+Math.sin(o)*i]}),a=.024,o=e=>e.map(([e,t,n=0])=>td(e,t,a+n)),s=i(n,.14,4);E(e,[...s.slice(0,-1),...D([s[s.length-1],td(1.72,15.22,.1),...o([[1.95,15.5],[2.12,15.62]]),[2.24,-.1,-15.7],[2.3,M-.2,-15.9]],5)],a,A(t,.05,cd),{sides:7});let[c,l]=[1.12,15.95],u=Array.from({length:74},(e,t)=>{let n=t*.46,r=n/(Math.PI*2),i=.33-.024*Math.sin(r*2.4)-.018*r+.01*Math.sin(n*3.1);return td(c+Math.cos(n)*i,l+Math.sin(n)*i,a*(.9+1.55*r)+.006*Math.sin(n*2.3))});E(e,[...D(o([[.62,16.75],[.8,16.92],[1.1,16.86],[1.42,16.52],[1.5,16.2]]),5),...u],a,A(t,.05,cd),{sides:7,closed:!0});let d=i(r,.16,3);E(e,[...d.slice(0,-1),...D([d[d.length-1],td(1.8,22.05,.2),[2.12,.03,-21.9],[2.26,-.12,-21.8],[2.9,M-.2,-21.4]],5)],a*1.15,A(t,.05,[.33,.33,.28]),{sides:7}),E(e,D(o([[1.3,22.45],[1.02,22.7],[.86,23.1],[1.06,23.42],[1.34,23.3],[1.32,22.98],[1.08,22.95]]),5),a*.9,A(t,.05,cd),{sides:6,closed:!0})}function ud(e,t){let n=[],r=[];for(let i=0;i<9;i++){let a=16.2+3.15*i;r.push([0,1].map(r=>{if(t.chance(.16))return null;let[o,s]=[3.55+.5*i+r*1.5+t.gauss()*.1,a+t.gauss()*.14],c=t.range(.115,.16),l=i===1?1.75:t.range(.35,2.1)*(1-.03*i),[u,d]=[t.gauss()*.045,t.gauss()*.045],f=[o+u*l,M+l,-s+d*l],p=[o-u,M-1,-s-d],m=[0,.35,.42,.52,.75,.94,1].map(e=>[p[0]+(f[0]-p[0])*e,p[1]+(f[1]-p[1])*e,p[2]+(f[2]-p[2])*e]);return E(e,m,e=>c*(e>.97?.45:e>.9?.86:1-.24*Math.exp(-(((e*(l+1)-1.12)/.22)**2))),ed(t,.26),{sides:8,knots:t,uneven:.05,closed:!0}),n.push([o,-s,c]),f}))}return r.forEach(([n,r],i)=>{if(!n||!r||Math.abs(n[1]-r[1])>.9||t.chance(.45))return;let a=Math.min(n[1],r[1])-.16;O(e,[[n[0]-.35,a,n[2]+.17],[(n[0]+r[0])/2,a-.02,(n[2]+r[2])/2+.17],[r[0]+.3,a-(i%3==0?.25:0),r[2]+.17]],[.17,.09],[0,1,0],ed(t,.27),{closed:!0,edge:.2})}),n}function dd(e,t,n){let{half:r,high:i}=j;for(let t=0;t<8;t++){let a=2*r/8,o=r-(t+.5)*a;O(e,[[o,.02,-.09+n.gauss()*.004],[o,i/2,-.09],[o,i-.02,-.09]],[a-.01,.05],[1,0,0],ed(n,.24),{edge:.16})}for(let e of[.42,1.18,1.92])O(t,[[r-.04,e,-.125],[-r+.04,e,-.125]],[.085,.014],[0,1,0],Q(n),{closed:!0});ef(t,[-.62,1.12,-.14],n);let{half:a,springs:o}=I.door,[s,c]=[a+.03,F.s-I.foot-.02],l=1.92,u=.035,d=(e,t,n)=>{let[r,i]=[e*Math.cos(u)+t*Math.sin(u)*.6,t*Math.cos(u)-e*Math.sin(u)];return[s-r*Math.cos(l)+n*Math.sin(l),i+.03,-(c-r*Math.sin(l)-n*Math.cos(l))]},f=[-Math.cos(l),0,Math.sin(l)],p=e=>o+Math.sqrt(Math.max(0,a**2-(e-a)**2))-.03;for(let t=0;t<5;t++){let r=2*a/5,i=(t+.5)*r,o=t===3?.44:.02+n.range(0,.05);O(e,[d(i,o,0),d(i,1,0),d(i,Math.min(p(i-r/2+.02),p(i+r/2-.02))+.04,0)],[r-.012,.038],f,ed(n,.27),{closed:!0,edge:.2})}for(let r of[.44,1.36])O(e,[d(.05,r,-.035),d(2*a-.06,r,-.035)],[.13,.03],[0,1,0],ed(n,.25),{closed:!0,edge:.2}),O(t,[d(0,r,.025),d(.72,r,.025)],[.05,.01],[0,1,0],Q(n),{closed:!0})}function ef(e,t,n){E(e,an([t[0],t[1]-.07,t[2]],[.075,0,0],[0,.075,0],0,Math.PI*2,14),.01,Q(n),{sides:5,side:[0,0,1]})}function tf(e,t){for(let[n,r,i,a,o]of[[-1.18,14.55,.32,1.35,.17],[-1.02,14.85,.75,.8,.12],[-1.9,25.4,1.2,1.7,.19],[2.9,30,.5,1.2,.15]]){let[s,c]=[Math.sin(i)*a/2,Math.cos(i)*a/2],l=t.range(.01,.05),u=e=>[n+s*e,z(n,r)+.035+l*e,-(r+c*e)];O(e,[u(-1),u(0),u(1)],[o,.035],[Math.cos(i),0,Math.sin(i)],ed(t,.33),{closed:!0,edge:.25})}}var nf=[.46,.462,.455],$=(e,t=.13)=>A(e,t,nf),rf={tone:[.12,.12,.115],number:.2},af={joint:.013,groove:.042,round:.032,cell:.38,rough:.013};function of(e){let[t,n,r]=[new dn,new dn,new dn],i=[];sf(t,e.fork(`passage`)),lf(t,e.fork(`sea wall`)),np(t,e.fork(`parapet`)),nr(t,R,e.fork(`stair`));let a=rp(t,e.fork(`rubble`));return ep(n,e.fork(`walk`)),ip(r),sp(i,e.fork(`growing`)),{stone:t.finish((e,t,n)=>t<-.05&&Math.abs(e)<R.half+.05&&n<R.from+.05&&n>R.to-R.way-.1?tr(R,e,t,n):ei(e,t,n)),walk:tp(n.finish(ei)),shapes:r.finish(()=>1),growing:i,feet:a,triangles:t.triangleCount+n.triangleCount+r.triangleCount}}function sf(e,t){let{half:n,high:r,length:i}=j,a=rn(t,2.4);for(let o of[-1,1]){let s=e=>o<0?e:i-e;e.sheet(4,2,rf,(e,t,a)=>{[a.x,a.y,a.z]=[o*(n+.1),(r+.12)*t/2,-s(i*e/4)]});let c=-.06;for(let l of k(r+.08,.36,.52,t)){let r=-.01;for(let u of k(i+.03,.6,1.3,t)){let[d,f,p]=[r,c,t.gauss()*.015];e.block(u,l,$(t,.1),af,t,(e,t,r,c)=>{let l=s(d+e),u=r+p+.03*a(l,f+t+o*7)*b(0,.6,l)*b(i,i-.6,l);[c.x,c.y,c.z]=[o*(n-u),f+t,-l]}),r+=u}c+=l}}let o=-.01;for(let a of k(i+.03,.62,1.1,t)){let[i,s]=[o+a,t.gauss()*.018];e.block(2*n+.12,a,$(t,.1),{...af,cell:.42},t,(e,t,a,o)=>{let c=-n-.06+e;[o.x,o.y,o.z]=[c,r-a-s-.018*Math.cos(c/n*1.4),-(i-t)]}),o=i}e.sheet(1,1,rf,(e,t,a)=>[a.x,a.y,a.z]=[n*(e?1.1:-1.1),r+.1,t?0:-i]),e.sheet(1,1,{tone:[.03,.03,.03],number:.1},(e,t,i)=>[i.x,i.y,i.z]=[n*(e?-1.1:1.1),t?r+.1:-.1,.02])}function cf(e,t,n,r,i){let[a,o]=[[0,.03,t-.03,t],[0,.03,n-.03,n]];e.sheet(3,3,r,(e,t,n)=>{let r=e%3==0||t%3==0;i(a[e],o[t],r?-.04:0,n),n.joint=r?.9:0})}function lf(e,t){let n=rr(N.face),{half:r,high:i}=j,{wide:a,cordon:o,high:s}=N,c={half:r+.62,tall:.64},l=.27,u=rn(t,9);for(let[t,o,c,l]of[[-a,-r-.02,-3,i],[r+.02,a,-3,i],[-a,a,i,s-.2]])e.sheet(1,1,rf,(e,r,i)=>[i.x,i.y,i.z]=n(e?o:t,r?l:c,-.05));let d=[],f=M-.5,p=e=>e.forEach(e=>{d.push({y:f,tall:e}),f+=e});p(k(-.05-f,.44,.6,t)),p(k(i+.05,.42,.58,t)),p([c.tall]),p(k(o-f,.42,.58,t)),f+=l,p(k(s-f,.38,.56,t)),d.forEach(({y:l,tall:d})=>{let f=l+d/2,p=f>i+c.tall?0:f>i?c.half:f>-.05?r:0,m=l+d>s-.01;for(let[r,i]of p>0?[[-a,-p],[p,a]]:[[-a,a]]){let a=r;for(;a<i-.01;){let r=Math.abs(a+.6)<6.5,s=r?t.range(.75,1.5):t.range(1.5,2.7);a+s>i-.5&&(s=i-a);let[c,p]=[a,t.gauss()*.02];a+=s;let h=f>o?-.1:0;if(m&&u(c,1)>.62)continue;let g=(e,t,r,i)=>{[i.x,i.y,i.z]=n(c+e,l+t,r+p+h)};r?e.block(s,d,$(t),{...af,cell:.55},t,g):cf(e,s,d,$(t),g)}}}),e.block(2*c.half,c.tall,$(t,.06),{...af,round:.05,cell:.3,rough:.018},t,(e,t,r,a)=>[a.x,a.y,a.z]=n(-c.half+e,i+t,r+.045));let m=-a;for(;m<a;){let r=Math.abs(m)<7?t.range(1.1,1.8):t.range(2.4,3.6),[i,a]=[m,t.gauss()*.012];e.sheet(2,6,$(t,.1),(e,t,s)=>{let c=-Math.PI/2+Math.PI*t/6;[s.x,s.y,s.z]=n(i+(r-.012)*e/2,o+l/2+Math.sin(c)*l*.5+a,Math.cos(c)*.17+a),s.joint=e===1?0:.4}),m+=r}}var uf={joint:.017,groove:.055,round:.042,dome:.01},df=e=>A(e,.15,[.485,.485,.475]);function ep(e,t){let n=(n,r)=>{let[i,a]=[0,1].map(e=>n.reduce((t,n)=>t+n[e],0)/n.length),o=(e,t)=>(z(i+e,a+t)-z(i-e,a-t))/(2*(e||t));en(e,n,uf,{height:t.gauss()*.013*r,tiltX:o(.25,0)+t.gauss()*.013*r,tiltS:o(0,.25)+t.gauss()*.013*r},z,df(t))},r={tone:[.3,.29,.26],number:.4};e.sheet(2,12,r,(e,t,n)=>{[n.x,n.y,n.z]=[y(P.left+.06,P.right-.06,e/2),-.085,-y(0,F.s-I.foot-.9,t/12)]}),e.sheet(28,1,r,(e,t,n)=>{let[r,i]=[e/28*Math.PI*2,t===0?F.radius-.08:I.foot-.1];[n.x,n.y,n.z]=[Math.cos(r)*i,-.08900000000000001,-F.s-Math.sin(r)*i]});let i=rn(t,1.4),a=[-.05],o=F.s-F.radius-.5;for(;a[a.length-1]<o;){let e=a[a.length-1]+t.range(.72,1.22);Math.abs(e-N.face)<.5&&(e=N.face),e>o-.35&&(e=o),a.push(e)}let s=(e,t)=>t===a.length?sr(e):a[t]+(t===0||a[t]===N.face?0:.03*i(e*3,a[t]));for(let e=0;e<a.length;e++){let r=(a[e]+(a[e+1]??a[e]+.6))/2<N.face,[i,o]=r?[-j.half-.06,j.half+.06]:[P.left,P.right],c=[i];for(let e of k(o-i,.78,r?1.4:1.65,t))c.push(c[c.length-1]+e);let l=c.map((e,n)=>n===0||n===c.length-1?r?0:t.gauss()*.025:t.gauss()*.03);for(let t=0;t<c.length-1;t++){let[i,a,o,u]=[c[t],c[t+1],l[t],l[t+1]];n([[i-o,s(i,e)],[(i+a)/2,s((i+a)/2,e)],[a-u,s(a,e)],[a+u,s(a,e+1)],[(i+a)/2,s((i+a)/2,e+1)],[i+o,s(i,e+1)]],r?.7:1)}}let c=[I.foot-.08,2.62,3.58,F.radius];for(let e=0;e<c.length-1;e++){let[r,i]=[c[e],c[e+1]],a=Math.round(Math.PI*(r+i)/1.15),o=t.range(0,1),s=e=>(e+o)/a*Math.PI*2,l=Array.from({length:a},()=>t.gauss()*.02),u=(e,t)=>[e*Math.cos(t),F.s+e*Math.sin(t)];for(let e=0;e<a;e++){let[t,o]=[s(e)+l[e],s(e+1)+l[(e+1)%a]];n([u(i,t),u(i,(t+o)/2),u(i,o),u(r,o),u(r,(t+o)/2),u(r,t)],.9)}}let[l,u]=[I.door.half,F.s-I.foot];en(e,[[-l-.06,u-.06],[0,u-.06],[l+.06,u-.06],[l+.06,-R.from],[0,-R.from],[-l-.06,-R.from]],{...uf,dome:-.022},{height:.035,tiltX:0,tiltS:0},()=>0,df(t));for(let n of[-1,1]){let[r,i]=[u+.4,F.s+1.3];e.sheet(2,6,{tone:[.33,.32,.3],number:t.next()},(e,a,o)=>{let s=R.half+e/2*.8;[o.x,o.y,o.z]=[n<0?s-2*R.half-.8:s,-.012+t.gauss()*.004,-y(r,i,a/6)]})}}function tp(e){let{array:t}=e.getAttribute(`position`),{array:n}=e.getAttribute(`stone`);for(let e=0;e<t.length/3;e++)n[e*2+1]*=b(-.012,.003,z(t[e*3],-t[e*3+2])-ar);return e}function np(e,t){let n=P.left+ur/2,r=N.face;for(let[i,a]of lr){if(a>0){let o=a>.8?2:1;for(let s=0;s<o;s++){let c=a/o,l=r;for(let a of k(i-r,.82,1.5,t)){let r=[n+t.gauss()*.022,c*(s+.5)-.02,-(l+a/2)];dt(e,[a*1.015,c*1.05,ur*t.range(.96,1.04)],tn(r,Math.PI/2+t.gauss()*.022,t.gauss()*.012,t.gauss()*.012),$(t,.14),t,{breaks:3,worn:.07,lean:.04,rough:.7}),l+=a}}}r=i}for(let[n,r,i,a]of[[-1.86,12.6,.5,.12],[-2.05,17.3,1.1,-.1],[-1.72,20.7,2.1,.09]])dt(e,[t.range(.62,.9),.42,.52],tn([n,z(n,r)+.17,-r],i,a,t.gauss()*.06),$(t,.15),t,{breaks:5,worn:.09,rough:.8})}function rp(e,t){let n=[],r=(r,i,a,o,s)=>{let c=[o*t.range(1,1.5),o*t.range(.7,1),o*t.range(.8,1.15)];dt(e,c,tn([r,a-c[1]*.45,-i],t.range(0,6.2),t.gauss()*.28,t.gauss()*.28),$(t,.17),t,{breaks:5,worn:.1,rough:1,small:s}),a>-1.45&&n.push([r,-i,o*.72])};for(let e=9.4;e<28;e+=t.range(.55,.95)){let n=t.next();r(P.left-.55-2.7*n,e,-.3-1.05*n+t.gauss()*.14,t.range(.85,1.45),n>.6)}for(let e=0;e<24;e++){let e=t.range(-.35,Math.PI+.75),n=t.next();r((F.radius+.55+2.4*n)*Math.cos(e),F.s+(F.radius+.55+2.4*n)*Math.sin(e),-.32-.95*n,t.range(.9,1.6),n>.5)}for(let[e,t,n,i]of[[3.2,10.1,-.95,1.1],[4.4,11.6,-1.25,1.2],[3,15.8,-1.18,.9],[3.5,22.6,-1.12,1],[6.1,9.2,-.9,1.3],[8.4,9.8,-1.1,1.4],[-6.4,9.3,-.8,1.4],[-8.8,9.6,-1,1.3],[-12,9.4,-.9,1.6],[12.5,9.3,-1,1.5],[17,9.8,-1.1,1.5],[-17.5,9.8,-1,1.6]])r(e,t,n,i,!0);return n}function ip(e){let t={tone:[.36,.36,.35],number:.5},n=rr(N.face),{half:r,high:i,length:a}=j;for(let[a,o,s,c]of[[-N.wide,-r,0,i],[r,N.wide,0,i],[-N.wide,N.wide,i,N.high]])e.sheet(4,1,t,(e,t,r)=>[r.x,r.y,r.z]=n(y(a,o,e/4),t?c:s,0));for(let n of[-1,1])e.sheet(4,2,t,(e,t,o)=>[o.x,o.y,o.z]=[n*r,i*t/2,-a*(n<0?e/4:1-e/4)]);e.sheet(2,4,t,(e,t,n)=>[n.x,n.y,n.z]=[r*(e-1),i,-a*(1-t/4)]);let o=N.face;for(let[n,r]of lr){if(r>0){let i=P.left+ur,a=o;e.sheet(2,1,t,(e,t,o)=>[o.x,o.y,o.z]=[i,r*t,-y(a,n,e/2)]),e.sheet(1,1,t,(e,t,n)=>[n.x,n.y,n.z]=[e?i:P.left,r*t,-a])}o=n}}var ap=[[.085,.066,.022],[.06,.056,.02],[.115,.08,.026],[.05,.068,.024]],op=[[.24,.25,.13],[.33,.3,.17],[.18,.22,.11]];function sp(e,t){let n=(n,r,i,a,o,s)=>{let c=t.pick(ap);for(let l=0;l<a;l++){let a=t.range(.7,1.35);e.push({kind:`strap`,root:[n+t.gauss()*s,r+t.range(.004,.03),-i+t.gauss()*s],yaw:t.range(0,6.28),lift:t.range(.02,.35),bend:t.range(.1,.6),roll:t.gauss()*.7,length:o*t.range(.6,1.4),width:o*t.range(.1,.17),loose:.05,colour:[c[0]*a,c[1]*a,c[2]*a],open:.8})}};for(let e=0;e<15;e++){let e=t.chance(.62),r=t.range(9.5,26.5),i=e?P.left+t.range(.7,1.2):P.right-t.range(.1,.5);n(i,z(i,r),r,5+t.int(8),t.range(.22,.42),.13)}for(let e=0;e<9;e++){let e=t.range(Math.PI*1.08,Math.PI*1.92),r=t.range(2.3,4.3),[i,a]=[r*Math.cos(e),F.s+r*Math.sin(e)];Math.abs(i)<.7||n(i,z(i,a),a,5+t.int(6),t.range(.2,.36),.12)}for(let n=0;n<60;n++){let n=t.range(9,27);cr(P.right-.1,n)&&e.push({kind:`strap`,root:[P.right+t.range(-.06,.02),0,-n],yaw:-Math.PI/2+t.gauss()*.4,lift:t.range(-.3,.1),bend:t.range(.8,1.6),length:t.range(.25,.6),width:t.range(.035,.07),loose:.3,colour:t.pick(ap),open:.7})}let r=(n,r,i)=>{let a=t.pick(op);for(let o=0;o<i;o++){let i=t.range(.75,1.2);e.push({kind:`grass`,root:[n[0]+t.gauss()*.04,n[1],n[2]+t.gauss()*.04],yaw:t.range(0,6.28),lift:t.range(.95,1.5),bend:t.range(.3,1),length:r*t.range(.7,1.2),width:r*t.range(.5,.8),loose:1,colour:[a[0]*i,a[1]*i,a[2]*i],open:.8})}};for(let e=0;e<16;e++){let e=t.range(N.face+.1,11);r([P.left+ur+t.range(.01,.06),0,-e],t.range(.07,.15),3+t.int(4))}for(let e=0;e<34;e++)r([t.range(-9,9),t.chance(.5)?N.high-.06:N.cordon+.26,-N.face-.04],t.range(.14,.32),4+t.int(4))}var cp={sky:13,shown:.38,bounce:1.6,thick:.0034,dusk:.075,lamp:3.4},lp={bright:[1.02,1.03,1.03],deep:[.6,.63,.66],foot:[.735,.765,.785]},up=[.66,.82,1.16],dp={dark:[.275,.29,.31],pale:[.8,.822,.832],white:[.905,.905,.888],shaft:[.8,.775,.715],tip:[.9,.92,.95],through:.42,iris:[.3,.45,.43],bead:[.1,.115,.12],cloud:.14,soft:.42,lid:[.42,.335,.33],lidPale:[.6,.53,.505],irisSize:.86,combed:1,down:[.6,.59,.57],downPale:[.82,.805,.775]},em={light:1500,size:.9},tm=5,nm={length:42,parts:4},rm=()=>({uTime:{value:0},uRoof:{value:new f},uPit:{value:new f(R.half,R.from,R.to,0)},uTowerAt:{value:new f(0,-I.s,1.62,5.6)}}),im=()=>({uLost:{value:0}}),am=class e{renderer;parts;pose;kit=`mole`;room=.72;scene=new u;angel={presence:0,voice:0,notches:0,binding:0};path=ir;mood={ambient:[0,0,0],haze:.004,far:960,look:{meterAim:.36,leastGain:.1,mostGain:.165,gloom:1.6,toe:.35,bloom:.09,noise:1.6,thick:4e-4}};floorInView=!0;resting=!1;constructor(e,t,n){this.renderer=e,this.parts=t,this.pose=n;let{walls:r,sky:i,sea:a,dust:o,plumes:s,sun:c,pour:l}=t;this.scene.add(r,i.mesh,a.group,s.group,l.group,c.group,o.points)}static async build(t,n){let{gl:r,macro:a,mirror:o}=t,l=new g({patches:[new d(-.66,.64,.4),new d(.68,.66,.32),new d(0,.66,-.76)],shares:[.32,.32,.36],thick:cp.thick,mouth:[j.half,j.high,-j.length]}),u=le(r);await T();let ee=p(r,ln,1024,.17,1,{holds:[`four`]});await T();let y=new de(l,u.pictures[0],a,{lay:[.19,.95,0,.6],wind:[.0013,7e-4,6e-4,4e-4]}),b=new m(r,_,{width:1024,height:1024});await T();let x=im(),S=await te.grow(ia(n.fork(`caliel`)),{day:l,feather:b.pictures[0],macro:a,colours:dp,stations:25,near:[1.2,.034],fine:!0,drawn:!0,eyesMirrored:!0,pieces:aa,parts:2,cuts:[{parts:4,long:8,within:17,round:1.4},{parts:3,long:4,within:1/0,round:1.3}],sketch:{every:4,parts:2},own:{pieces:{veil:ac},uniforms:x}},n.fork(`plumage`));await T();let C=rm(),w={day:l,pieces:{shadow:tc},uniforms:C},ce=of(n.fork(`wall`));await T();let ue=tl(n.fork(`lighthouse`)),nt=rd(n.fork(`things`));for(let e of[`limestone`,`flag`,`iron`,`wood`])t.tile(e),await T();let rt=(e,t,{vertex:n=at,pieces:r={},defines:i={}}={})=>new c({glslVersion:s,vertexShader:h(n,r),fragmentShader:h(e,{seen:re,grown:ne,wet:oe,...w.pieces,...r}),side:0,defines:i,uniforms:{...cn,...ie(w),tMacro:{value:a},...t}}),it=(e,n)=>{let r=t.tile(e);return{tColor:{value:r.color},tDetail:{value:r.detail},uTile:{value:r.metres},uBump:{value:n},uWet:{value:1}}},st={tMirror:{value:o.target.texture},uMirror:{value:o.matrix}},E={value:new f(0,-64,0,0)},dt={uSoles:{value:Array.from({length:8},()=>new f(0,0,.2,0))}},D=new on(nm.length,nm.parts),O=(e,t,n=0)=>D.add(e,t,{seenFar:!0,layer:n}),en=rt(nc,{...it(`limestone`,1.3),uMortar:{value:new d(.06,.058,.05)},uGrown:{value:new f(.42,.95,.75,.95)},uTide:{value:new f(M,.85,1.5,0)}});O(ce.stone,en,1),O(ce.shapes,en,2),O(ce.walk,rt(oc,{...it(`flag`,1.3),...st,...dt,uStands:E,uMortar:{value:new d(.036,.035,.027)},uGrown:{value:new f(.3,.45,0,.8)},uWater:{value:new f(ar,.013,30,1.45)}}),1),O(ue.tower,rt(ic,{...it(`limestone`,1),uTower:{value:new f(0,-I.s,I.gallery,2.36)}}));let tn=t.tile(`iron`);O(ue.iron,se({tile:tn,macro:a,bump:1.1,shine:.25,paint:{colour:[.4,.41,.39],left:.34},damp:{runs:.5}},w)),O(nt.iron,se({tile:tn,macro:a,bump:1.2,shine:.28,damp:{rises:.3,rising:.4,runs:.4}},w),1),O(nt.wood,se({tile:t.tile(`wood`),macro:a,bump:1.3,damp:{runs:.5,moss:.35}},w)),O(nt.rope,rt(us,{...it(`limestone`,1),uLay:{value:new i(.11,.024)}},{vertex:ct,defines:{WRAPPED:1}}),1);let nn=new ot(t);nn.plant(ce.growing,D,nm.length/nm.parts,n.fork(`growing`),{seenFar:!0,layer:1}),v(D.group,w);let rn=ae(lt(ut(ue.panes,n.fork(`glass`)),a,[.3,.31,.28],.7),w);rn.layers.set(1),D.group.add(rn),await T();let an={uWake:{value:new f(0,-64,0,-64)},uFoot2:{value:new f(0,-64,0,-64)},uStands:{value:new f(1,0,0,0)}},k=new du(rt(ds,{...y.heaven,...st,...an,tWater:{value:ee.pictures[0]},uWaves:{value:au},uMiddle:{value:cu},uDeep:{value:new d(.026,.036,.038)}},{vertex:ec,pieces:{swell:rc}}),ce.feet,nt.piles);return new e(t,{day:l,caliel:new oo(n.fork(`ways`)),plumes:S,sun:new et(l,{reach:9,far:.02,close:.11}),hidden:x,painted:[u,ee,b],sky:y,sea:k,dust:new tt(n.fork(`dust`),Math.min(t.largestPoint,160)),foliage:nn,walls:D.group,water:dt,waves:an,pour:new nu(w,a,an.uFoot2,x,n.fork(`pour`)),stands:E,numbers:C},eo())}get mirrored(){return this.floorInView}get soles(){return this.parts.water.uSoles.value}prepare({time:e,torch:t,flash:n,actors:r},i){let{angel:a,pose:o,parts:{day:s,sky:c,dust:l,foliage:u,numbers:d,caliel:f,plumes:p,sun:m,hidden:h,waves:g,pour:ee,stands:te}}=this,_=s.uniforms,ne=-i.position.z;f.at(e,a,r.length>0||a.binding>0||a.notches>0,o);let{hub:v,size:re,power:ie,white:ae,aperture:oe,voice:se}=o;p.group.visible=o.here>0,p.group.visible&&(f.lay(o,p.bones,e),p.follow(e,se,i,()=>o.opened));let x=ti(a.presence,ne);i.getWorldDirection(cm);let C=ce(j,i.position,cm,oe);cn.uTorch.value*=C*ue(1+tm*x**2,cm.y<-.02?-i.position.y/cm.y:40),cn.uFlash.value*=C;let w=y(1,cp.dusk,x)*C,le=(e,[t,n,r],i)=>e.set(t*y(1,up[0],x),n*y(1,up[1],x),r*y(1,up[2],x)).multiplyScalar(i),de=cp.sky*w;le(_.uSky.value,[.985,1,1.02],de),le(_.uBounce.value,[.98,1,1.02],cp.bounce*w);let et=cp.shown*de;le(c.bright,lp.bright,et),le(c.deep,lp.deep,et),le(c.foot,lp.foot,et),_.uGrey.value.copy(c.foot),_.uMouthLight.value.copy(_.uSky.value).multiplyScalar(.38).add(_.uBounce.value),c.at(e),d.uTime.value=e,d.uRoof.value.set(v.x,v.y,v.z,V.radius*re*b(.4,1.2,o.tilt));let tt=ie*C*o.here*(re/ri)**2;_.uSun.value.set(0,0,.34,1).applyMatrix4(o.frame),_.uSun.value.w=em.size*(re/ri)*Math.max(.02,b(0,.07,a.presence))*(.7+.3*Math.min(1,ie)),_.uSunLight.value.set(1.02,1,.955).multiplyScalar(em.light*tt),d.uPit.value.w=o.here>0?0:1,o.here===0&&a.binding===0&&(_.uSun.value.set(.1,R.steps*-R.rise+.7,R.to+.22,.1),_.uSunLight.value.set(1.05,.62,.26).multiplyScalar(cp.lamp*y(.3,1,x)*(1+.1*Math.sin(e*7.1)*Math.sin(e*4.3)))),_.uBounce.value.multiplyScalar(1+40*ae),_.uGrey.value.multiplyScalar(1+60*ae),m.follow(tt,om(i.position,_.uSun.value)),h.uLost.value=o.lost,_.uVeil.value.copy(_.uGrey.value),lm.copy(v).sub(i.position).normalize(),c.behind.set(lm.x,lm.y,lm.z,40),c.behindLight.set(1,1,.98).multiplyScalar(.5*et*ie*o.here);let nt=as(o,g.uFoot2.value),T=Math.min(60,3.4*Math.abs(o.speed));g.uWake.value.set(v.x-Math.cos(o.heading)*T,v.z+Math.sin(o.heading)*T,v.x,v.z),g.uStands.value.set(re/ri*2.2,nt>0?.8+.2*b(1,20,o.speed):0,nt>0?.85*b(2,16,o.speed):0,se),ee.follow(o,nt),te.value.set(v.x,v.z,se,0),u.stir(e),st.value.copy(_.uGrey.value);let rt=Math.asin(S(cm.y,-1,1))-i.fov*Math.PI/360*1.08;this.floorInView=rt<-.01,l.points.visible=ne<j.length+1.2&&t+n>0,l.points.visible&&l.drift(i,e);let it=b(.17,.25,a.binding);r[0]&&s.on(sm,cn.uAmbient.value,4.6*(1-.35*b(.36,.44,a.binding))),cn.uDay.value.set(_.uSun.value.x,_.uSun.value.y+.3,Math.min(_.uSun.value.z,-ir.stair-1),r[0]?it*_.uSunLight.value.y:0)}rest(){this.resting=!0;for(let e of this.parts.painted)e.rest()}async wake(){if(this.resting){this.resting=!1;for(let e of this.parts.painted)await e.paint(),await nt(this.renderer.gl)}}dispose(){let{sky:e,sea:t,foliage:n,dust:r,walls:i,painted:a,plumes:o,sun:s,pour:c}=this.parts;nn(i);for(let r of[e,t,n,o,s,c,...a])r.dispose();r.points.geometry.dispose(),r.points.material.dispose()}};function om(e,{x:t,y:n,z:r,w:i}){let{s:a,gallery:o,lamp:s,roof:c,top:l}=I,u=(-a-e.z)/(r-e.z);if(u<=0||u>=1)return 1;let[d,f,p]=[Math.abs(y(e.x,t,u)),y(e.y,n,u),i*u],m=f<o?L(f):f<c?1.15:1.15*Math.sqrt(S((l-f)/(l-c))),h=b(m-p,m+p,d),g=.85*b(s-.52-p,s-.52+p,f)*b(c+p,c-p,f);return Math.max(h,g,b(l-p,l+p,f))}var sm=new d(0,.3,.95).normalize(),[cm,lm]=[new d,new d],um=(e,{rng:t})=>am.build(e,t.fork(`mole`));export{um as make};