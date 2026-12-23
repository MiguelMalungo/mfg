import{A as e,k as t,nn as n,q as r,vn as i,yn as a}from"./three.core-CX-HbF2M.js";import{t as o}from"./torch-Df27TcOZ.js";import{r as s}from"./light-CRVZG3fp.js";import{t as c}from"./glsl-fGFZYfrq.js";import{n as l}from"./masonry-BkNifW9-.js";import{t as u}from"./bays-C8wfr4nL.js";var d=(e,t,n=1)=>[e[0]+t[0]*n,e[1]+t[1]*n,e[2]+t[2]*n],f=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],p=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],m=e=>{let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]};function h(e,t=.09,n=[.5,.5,.5]){let r=1+e.gauss()*t*1.2,i=e.gauss()*.024;return{tone:[n[0]*(r+i),n[1]*r,n[2]*(r-i*1.2)],number:e.next()}}function g(e,t,n,r){let i=[],a=e;for(;a>n;){let e=Math.min(r.range(t,n),a-t);i.push(e),a-=e}return i.push(a),i}function _(e,t){let n=[];for(let r=0;r<e.length-1;r++){let[i,a,o,s]=[e[Math.max(r-1,0)],e[r],e[r+1],e[Math.min(r+2,e.length-1)]];for(let e=0;e<t;e++){let r=e/t,c=e=>.5*(2*a[e]+(o[e]-i[e])*r+(2*i[e]-5*a[e]+4*o[e]-s[e])*r*r+(3*a[e]-i[e]-3*o[e]+s[e])*r**3);n.push([c(0),c(1),c(2)])}}return n.push(e[e.length-1]),n}function v(e,t,n,r,i,a){return Array.from({length:a+1},(o,s)=>{let c=r+(i-r)*s/a;return d(d(e,t,Math.cos(c)),n,Math.sin(c))})}function y(e,t,n,r,i,a,o){let s=t.length-1,c=e=>m(d(t[Math.min(e+1,s)],t[Math.max(e-1,0)],-1)),l=t.map((e,t)=>({at:e,t:t/s,size:1}));if(o){let[e,n]=[t[0],t[s]];l[0]={at:d(e,c(0),o.inset),t:0,size:1},l[s]={at:d(n,c(s),-o.inset),t:1,size:1},l.unshift({at:e,t:0,size:0},{at:e,t:0,size:o.size}),l.push({at:n,t:1,size:o.size},{at:n,t:1,size:0})}let u=a??m(f(c(0),Math.abs(c(0)[1])>.9?[1,0,0]:[0,1,0])),h=l.map(({t:e})=>{let t=c(Math.round(e*s)),n=a??u,r=m(d(n,t,-p(n,t)));return u=r,{s:r,q:f(t,r)}});e.sheet(n,l.length-1,i,(e,t,i)=>{let{at:a,t:o,size:s}=l[t],{s:c,q:u}=h[t],[d,f]=r(e%n,o);i.x=a[0]+(c[0]*d+u[0]*f)*s,i.y=a[1]+(c[1]*d+u[1]*f)*s,i.z=a[2]+(c[2]*d+u[2]*f)*s})}function b(e,t,n,r,i={}){let{sides:a=6,knots:o,uneven:s=0,closed:c=!1,side:l=null}=i,u=typeof n==`number`?()=>n:n,d=new Map,f=(e,t)=>{if(!o||s===0)return 1;let n=Math.round(t*4096)*64+e,r=d.get(n);return r===void 0&&d.set(n,r=1+o.gauss()*s),r};y(e,t,a,(e,t)=>{let n=e/a*Math.PI*2,r=u(t,e)*f(e,t);return[Math.cos(n)*r,Math.sin(n)*r]},r,l,c?{inset:.001,size:.96}:null)}function x(e,t,[n,r],i,a,{edge:o=.15,closed:s=!1}={}){let[c,l]=[n/2,r/2],u=Math.min(n,r)*o,d=u>0?[[c,-l+u],[c,l-u],[c-u,l],[-c+u,l],[-c,l-u],[-c,-l+u],[-c+u,-l],[c-u,-l]]:[[c,-l],[c,l],[-c,l],[-c,-l]],f=Math.min(c,l),p=Math.min(Math.max(u,.002),f*.5);y(e,t,d.length,e=>d[e],a,i,s?{inset:p,size:1-p/f}:null)}function S(e){let t=e.length;return e.map(([n,r],i)=>{let[a,o]=e[(i+t-1)%t],[s,c]=e[(i+1)%t],l=Math.hypot(n-a,r-o)||1,u=Math.hypot(s-n,c-r)||1,d=[-(r-o)/l,(n-a)/l],f=[-(c-r)/u,(s-n)/u],p=Math.max(.35,1+d[0]*f[0]+d[1]*f[1]);return[(d[0]+f[0])/p,(d[1]+f[1])/p]})}function C(e,t,{joint:n,groove:r,dome:i},{height:a,tiltX:o,tiltS:s},c,l){let u=t.length,[d,f]=[t.reduce((e,t)=>e+t[0],0)/u,t.reduce((e,t)=>e+t[1],0)/u],p=S(t),m=c(d,f)+a,h=n+Math.min(.022,Math.min(...t.map(([e,t])=>Math.hypot(e-d,t-f)))*.25);e.sheet(u,3,l,(e,a,l)=>{let[g,_]=t[e%u],[v,y]=p[e%u],b=[0,n,h,0][a],[x,S]=a===3?[d,f]:[g+v*b,_+y*b];l.x=x,l.z=-S,l.y=a===0?c(x,S)-r:m+(x-d)*o+(S-f)*s+[0,-i,0,i*.35][a],l.joint=[1,.25,0,0][a]})}function w(e,t,{joint:n,groove:r,round:i,dome:a},{height:o,tiltX:s,tiltS:c},l,u){let d=t.length,[f,p]=[t.reduce((e,t)=>e+t[0],0)/d,t.reduce((e,t)=>e+t[1],0)/d],m=S(t),h=[{in_:0,y:-r,joint:1},{in_:n,y:-i*.75,joint:.3},{in_:n+i,y:0,joint:0},...a>0?[{in_:-.5,y:a*.75,joint:0}]:[],{in_:-1,y:a,joint:0}];e.sheet(d,h.length-1,u,(e,n,r)=>{let[i,a]=t[e%d],{in_:u,y:g,joint:_}=h[n],v=u>=0?i+m[e%d][0]*u:i+(f-i)*-u,y=u>=0?a+m[e%d][1]*u:a+(p-a)*-u;r.x=v,r.z=-y,r.y=n===0?l(v,y)+g*(.35+.65*T(v,y)):l(f,p)+o+(v-f)*s+(y-p)*c+g,r.joint=_})}function T(e,t){let n=Math.sin(e*3.1+t*2.3)+.8*Math.sin(t*4.1-e*2.9)+.6*Math.sin(t*9.7+e*11.1);return Math.max(0,Math.min(1,.55+n*.34))}function E(e,t){let n=Array.from({length:5},(n,r)=>{let i=e.range(0,Math.PI*2),a=Math.PI*2*1.6**r/t;return{x:Math.cos(i)*a,z:Math.sin(i)*a,from:e.range(0,6.3),high:.62*.62**r}});return(e,t)=>n.reduce((n,r)=>n+Math.sin(e*r.x+t*r.z+r.from)*r.high,0)}function D(e,t,n,r,i,{from:a=0,to:o=Math.PI*2,chip:s}={}){e.sheet(n,t.length-1,r,(e,r,c)=>{let[l,u]=t[r],d=a+(o-a)*e/n;[c.x,c.y,c.z]=i(Math.cos(d)*l,s?s(d,u):u,-Math.sin(d)*l)})}function O([e,t,n],r=0,i=0,a=0){let[o,s,c,l,u,d]=[Math.cos(a),Math.sin(a),Math.cos(i),Math.sin(i),Math.cos(r),Math.sin(r)];return(r,i,a)=>{let[f,p]=[r*o+a*s,-r*s+a*o],[m,h]=[i*c+p*l,-i*l+p*c];return[e+f*u+h*d,t+m,n-f*d+h*u]}}function k(e,[t,n,r,i]){let a=e.map(([e,a,o])=>t*e+n*a+r*o-i);return e.flatMap((t,n)=>{let r=(n+1)%e.length,i=e[r],o=a[n]<=0?[t]:[];if(a[n]<=0!=a[r]<=0){let e=a[n]/(a[n]-a[r]);o.push([t[0]+(i[0]-t[0])*e,t[1]+(i[1]-t[1])*e,t[2]+(i[2]-t[2])*e])}return o})}function A(e,[t,n,r],i,a,o,{breaks:s=5,worn:c=.05,lean:l=.1,rough:u=.5,small:p=!1}={}){let h=[t/2,n/2,r/2],g=(e,t,n,r)=>{let i=Math.hypot(e,t,n),[a,o,s]=[e/i,t/i,n/i];return[a,o,s,(Math.abs(a)*h[0]+Math.abs(o)*h[1]+Math.abs(s)*h[2])*r]},_=()=>o.gauss()*l,v=[...[-1,1].flatMap(e=>[g(e,_(),_(),o.range(.9,1)),g(_(),e,_(),o.range(.9,1)),g(_(),_(),e,o.range(.9,1))]),...Array.from({length:s},()=>g(o.gauss()/t,o.gauss()/n,o.gauss()/r,o.range(.6,.84)))],y=Math.min(t,n,r)*c,b=t+n+r;v.forEach(([t,n,r,s],c)=>{let l=m(f([t,n,r],Math.abs(n)>.8?[1,0,0]:[0,1,0])),h=f([t,n,r],l),g=(e,i)=>[t*s+(l[0]*e+h[0]*i)*b,n*s+(l[1]*e+h[1]*i)*b,r*s+(l[2]*e+h[2]*i)*b],_=[g(-1,-1),g(1,-1),g(1,1),g(-1,1)];if(v.forEach((e,t)=>{t!==c&&_.length>2&&(_=k(_,e))}),_.length<3)return;let x=_.reduce((e,t)=>d(e,t,1/_.length),[0,0,0]),S=Math.min(..._.map(e=>Math.hypot(e[0]-x[0],e[1]-x[1],e[2]-x[2])));if(S<y*.5)return;let C=Math.min(.45,y*1.6/S),w=Array.from({length:_.length*2+1},()=>o.range(-1.4,.6)*y*u);e.sheet(_.length,p?2:3,a,(e,a,o)=>{let s=p&&a===2?3:a,c=e%_.length,l=_[c],u=Math.hypot(...l),f=s===0?l.map(e=>e*(1-y/u)):s===1?d(l,d(x,l,-1),C):s===2?d(l,d(x,l,-1),.58):x,m=s<1?f:d(f,[t,n,r],w[s===3?_.length*2:c*2+s-1]);[o.x,o.y,o.z]=i(m[0],m[1],m[2]),o.joint=s===0?.35:0})})}var j=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function M(e,[t,n,r],i,a,o,s=.24){let c=Array.from({length:8},(e,a)=>{let c=(e,t)=>(a>>e&1?.5:-.5)*t*(1-o.next()*s*1.6);return i(c(0,t),c(1,n),c(2,r))});for(let[t,n,r,i]of[[4,5,6,7],[1,0,3,2],[5,1,7,3],[0,4,2,6],[6,7,2,3],[0,1,4,5]])e.sheet(1,1,a,(e,a,o)=>{[o.x,o.y,o.z]=c[a?e?i:r:e?n:t]})}function N(e,t){let n=Array.from({length:16},(n,r)=>{let[i,a]=[e.range(0,Math.PI*2),e.range(-1,1)],[o,s]=[Math.sqrt(1-a*a),t/2**(r/15*3)],c=Math.PI*2/s;return{way:[Math.cos(i)*o*c,a*c,Math.sin(i)*o*c],phase:e.range(0,6.3),high:(s/t)**.9}}),r=n.reduce((e,{high:t})=>e+t,0)*.42;return(e,t,i)=>n.reduce((n,{way:r,phase:a,high:o})=>n+o*Math.sin(r[0]*e+r[1]*t+r[2]*i+a),0)/r}function P(e,[t,n,r],i,a,o,{layers:s=2.4,ledge:c=.1,sides:l=30,rows:u=30}={}){let[d,f,p]=[N(o,t*1.3),N(o,2.6),N(o,.55)],m=Array.from({length:Math.ceil(n*s*1.6)+8},()=>o.next()),h=Array.from({length:5},()=>({at:o.range(0,Math.PI*2),wide:o.range(.05,.12),deep:o.range(.05,.16)}));e.sheet(l,u,a,(e,a,o)=>{let g=a/u,_=(.25-e%l/l)*Math.PI*2,v=Math.min(1,g/.86),y=Math.max(0,(g-.86)/.14),b=n*(.9*v+.1*Math.sin(y*Math.PI/2))-.06*n*y*y,[x,S]=[Math.cos(_),Math.sin(_)],C=1/(Math.abs(x)**5+Math.abs(S)**5)**.2,[w,T]=[x*t*.5,S*r*.5],E=(b+.16*f(w,0,T)+.1*w)*s+3,[D,O]=[Math.max(0,Math.floor(E))%m.length,E-Math.floor(E)],k=Math.min(1,O/.12)*(1-Math.max(0,(O-.72)/.28)**2),A=(.35+.65*m[D])*c*k-(1-k)*c*.35,j=h.reduce((e,{at:t,wide:n,deep:r})=>{let i=Math.abs(((_-t-.12*f(w,b,T))%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI);return e+r*Math.max(0,1-i/n)},0),M=C*(.88-.16*v**2+.16*d(w,b,T)+A-j+.028*p(w,b,T))*(y>0?Math.max(0,1-y**2.2):1);[o.x,o.y,o.z]=i(w*M,b+.03*p(T,w,b),T*M),o.joint=Math.min(1,(1-k)*.8+j*5)})}var F={seen:`// The light, and what the air of a place does to it on the way to the eye: it swallows some,
// and in the open the mist gives back a little of the night.
#include "light"
uniform vec3 uMist;    // what one would see if there were nothing but air

vec4 throughAir(vec3 color, float d) {
  float clear = clearAir(d);
  // Never less than nothing: from one point below zero the phone's meter would make a black picture.
  return vec4(max(vec3(0.0), color) * clear + uMist * (1.0 - clear), d);
}
`};function I(e){return c(e.replace(/^[ \t]*#include "(\w+)"[ \t]*$/gm,(e,t)=>t in F?I(F[t]):e))}var L=`// Everything that was built or grew hard: iron, brick, timber, black stone, bark.
#include "seen"
#include "stone"

uniform vec4 uDamp;      // how high it has climbed (m), how wet that is, how wet the runs are, how much moss
uniform vec3 uMortar;    // what fills the joints between the pieces
uniform float uShine;
#ifdef PAINTED
uniform vec4 uPaint;     // its colour, and how much of it is left
#endif

#ifdef TURNED
// As laidFromThreeSides, and every stone has its piece of the tile turned another way: no crack comes twice.
Skin laidTurned(vec3 P, vec3 N) {
  vec3 w = N * N;
  w *= w;
  w /= w.x + w.y + w.z;
  float angle = fract(vStone.x * 57.31) * 6.2832, size = 0.82 + 0.5 * fract(vStone.x * 91.7);
  mat2 turn = mat2(cos(angle), sin(angle), -sin(angle), cos(angle));
  vec3 p = P * size / uTile, dx = dFdx(P) * size / uTile, dy = dFdy(P) * size / uTile, own = pieceOf(vStone.x);
  Skin skin = Skin(vec3(0.0), N, 0.0, 0.0, 0.0);
  vec2 b;
  vec3 n = N;
  float used = 0.0;
  if (w.x > 0.04) { lay(skin, turn * p.zy + own.xy, turn * dx.zy, turn * dy.zy, w.x, b); b = b * turn; n += vec3(0.0, b.y, b.x); used += w.x; }
  if (w.y > 0.04) { lay(skin, turn * p.xz + own.yz, turn * dx.xz, turn * dy.xz, w.y, b); b = b * turn; n += vec3(b.x, 0.0, b.y); used += w.y; }
  if (w.z > 0.04) { lay(skin, turn * p.xy + own.zx, turn * dx.xy, turn * dy.xy, w.z, b); b = b * turn; n += vec3(b.x, b.y, 0.0); used += w.z; }
  float fix_ = 1.0 / used;
  skin.color *= fix_;
  skin.open *= fix_;
  skin.rough *= fix_;
  skin.height *= fix_;
  skin.normal = normalize(n);
  return skin;
}
#endif

#ifdef WRAPPED
in vec2 vWrap;   // where it is on the tile: around, along

// The tile is wound around it. Which way is around and which is along follows from the pixels beside this one.
Skin laidAround(vec3 N) {
  vec2 dx = dFdx(vWrap), dy = dFdy(vWrap);
  vec3 a = cross(dFdy(vPos), N), b = cross(N, dFdx(vPos));
  vec3 around = a * dx.x + b * dy.x, along = a * dx.y + b * dy.y;
  float size = inversesqrt(max(max(dot(around, around), dot(along, along)), 1e-20));
  Skin skin = Skin(vec3(0.0), N, 0.0, 0.0, 0.0);
  vec2 bump;
  lay(skin, vWrap + pieceOf(vStone.x).xy, dx, dy, 1.0, bump);
  skin.normal = normalize(N + (around * bump.x + along * bump.y) * size);
  return skin;
}
#endif

#ifdef FLAKED
uniform sampler2D tUnder;        // the stone under the plaster
uniform sampler2D tUnderDetail;
uniform vec4 uFlakes;            // metres across its tile, how much has come off, how large its blocks are
uniform vec3 uUnderTone;

vec3 number3(vec2 p) {
  return fract(sin(vec3(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)), dot(p, vec2(419.2, 371.9)))) * 43758.5453);
}

// Leans the surface as if it were \`high\` metres higher here (Mikkelsen's way, no directions needed).
vec3 raised(vec3 N, float high) {
  vec3 px = dFdx(vPos), py = dFdy(vPos);
  vec3 a = cross(py, N), b = cross(N, px);
  float det = dot(px, a);
  // Beside a pixel that was left out there may be no direction at all.
  return normalize((abs(det) + 1e-12) * N - sign(det) * (dFdx(high) * a + dFdy(high) * b));
}

// Old plaster has come off in places. Under it are blocks in uneven rows, and it breaks off with a thick edge.
void flake(inout Skin skin, vec3 N, vec2 at, vec4 slow, vec4 quick) {
  float field = texture(tMacro, at * vec2(0.071, 0.083) + 0.17).r * 0.50 + texture(tMacro, at * 0.27 + 0.61).g * 0.30
    + texture(tMacro, at * 0.93).b * 0.15 + texture(tMacro, at * 3.1).a * 0.09 + 0.05 * (0.6 - skin.height);
  float lost = 0.745 - 0.44 * uFlakes.y;
  float gone = smoothstep(lost - 0.004, lost + 0.006, field);
  if (gone > 0.0) {
    vec2 p = at + 0.05 * (slow.rg - 0.5) + 0.018 * (quick.ba - 0.5);
    float row = floor(p.y / (uFlakes.w));
    vec3 own = number3(vec2(row, 3.7));
    float wide = uFlakes.z * (0.75 + 0.6 * own.x);
    float x = p.x / wide + own.y * 9.0;
    vec3 stone = number3(vec2(floor(x), row));
    vec2 edge = 0.5 - abs(vec2(fract(x), fract(p.y / uFlakes.w)) - 0.5);
    float joint = 1.0 - smoothstep(0.004, 0.020, min(edge.x * wide, edge.y * uFlakes.w));
    vec2 uv = at / uFlakes.x + stone.xy * 5.0, dx = dFdx(at) / uFlakes.x, dy = dFdy(at) / uFlakes.x;
    vec4 c = textureGrad(tUnder, uv, dx, dy), e = textureGrad(tUnderDetail, uv, dx, dy);
    vec3 color = c.rgb * c.rgb * uUnderTone * (0.72 + 0.56 * stone.z);
    color = mix(color, uMortar * (0.4 + 0.6 * e.a), joint);
    // Right under the broken edge it is dark.
    float near = 1.0 - smoothstep(0.0, 0.05, field - lost);
    skin.color = mix(skin.color, color, gone);
    skin.open = mix(skin.open, c.a * (1.0 - 0.45 * near) * (1.0 - 0.4 * joint), gone);
    skin.rough = mix(skin.rough, e.b, gone);
    skin.height = mix(skin.height, e.a * (1.0 - 0.5 * joint), gone);
    vec3 side = normalize(vec3(N.z, 0.0, -N.x) + 1e-4), up = cross(N, side);
    vec2 b = (e.rg * 2.0 - 1.0) * uBump;
    skin.normal = normalize(mix(skin.normal, normalize(N + side * b.x + abs(up) * b.y), gone));
  } else {
    // Fresh and pale where it broke, and hollow for a hand's breadth around.
    float rim = smoothstep(lost - 0.030, lost - 0.004, field);
    skin.color *= 1.0 + 0.35 * rim * rim;
  }
  skin.normal = normalize(skin.normal + (raised(N, -0.016 * gone) - N) * 0.9);
}
#endif

#ifdef SKYLIT
in float vSky;
uniform vec3 uSky;       // the night in the windows
#endif
#ifdef FIRELIT
in float vFire;          // light of the fires that are too far away to be worked out here
#endif

#ifdef HOLED
uniform vec4 uHole;      // a hole in a vault: its middle (x, z) and its size
uniform float uThick;    // how thick the vault is

// Below 0 where nothing is left of it.
float leftAt(vec2 p) {
  vec2 q = (p - uHole.xy) / uHole.zw;
  return length(q) - 1.0 + 0.9 * (textureLod(tMacro, p * 0.17, 0.0).r - 0.5) + 0.42 * (textureLod(tMacro, p * 0.53, 0.0).g - 0.5) + 0.12 * (textureLod(tMacro, p * 1.7, 0.0).b - 0.5);
}
#endif

layout(location = 0) out vec4 outColor;

void main() {
  // At the rim of something thinner than a pixel the chip guesses from beside it, and far too much or less than nothing.
  vec4 tint = clamp(vTint, 0.0, 1.0);
  vec3 N = normalize(gl_FrontFacing ? vNormal : -vNormal);
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);

#ifdef HOLED
  // Decided at the end: the pixels beside the edge still have to compare themselves with this one.
  bool nothing = false, edge = false;
  vec4 rim = vec4(0.0);
  if (leftAt(vPos.xz) < 0.0) {
    // Through the hole one sees how thick the vault is: the line of sight is followed upward to where it is broken off.
    vec3 way = -toEye / d;
    float whole = uThick / max(way.y, 0.05), t = 0.0;
    bool met = false;
    for (int i = 1; i <= 7 && !met; i++) {
      t = whole * float(i) / 7.0;
      met = leftAt(vPos.xz + way.xz * t) >= 0.0;
    }
    nothing = !met;
    vec3 at = vPos + way * t;
    vec4 grit = textureLod(tMacro, at.xz * 1.9 + at.y * 2.3, 0.0), fine = textureLod(tMacro, at.zy * 5.1 + at.x * 3.0, 0.0);
    vec3 side = normalize(vec3(uHole.x - at.x, 0.0, uHole.y - at.z) + (grit.rgb - 0.5) * 1.6 + (fine.rgb - 0.5) * 0.8);
    vec3 stone = mix(uMortar, vec3(0.21, 0.195, 0.165), smoothstep(0.35, 0.65, grit.g)) * (0.5 + fine.r);
    vec3 seen = shade(at, side, -way, stone, 0.9, 0.03, 0.75);
#ifdef SKYLIT
    seen += uSky * stone * 0.55 * (0.4 + 0.6 * t / whole);
#endif
    rim = throughAir(seen, d + t);
    edge = met;
  }
#endif

#ifdef WRAPPED
  Skin skin = laidAround(N);
#elif defined(TURNED)
  Skin skin = laidTurned(vPos, N);
#else
  Skin skin = laidFromThreeSides(vPos, N);
#endif
  addMortar(skin, uMortar);
  float shine = uShine;

  vec2 along = vec2(vPos.x + vPos.z, vPos.y);
#ifdef PASSAGE
  if (abs(vNormal.z) < 0.6) along.x = vPos.z;
#endif
  vec4 slow = texture(tMacro, vec2(along.x * 0.11, along.y * 0.13 + vPos.x * 0.2));
  vec4 quick = texture(tMacro, vec2(along.x * 0.43 + 0.3, along.y * 0.39 - vPos.z * 0.2));
#ifdef FLAKED
  flake(skin, N, abs(N.y) > 0.7 ? vPos.xz : along, slow, quick);
#endif

#ifdef PAINTED
  // The tile is the bare metal. It also knows where the paint lets go first; here it is
  // decided how far that has gone, and the rust bleeds down over what is left.
  float field = skin.rough;
  float lost = 0.5 + 0.44 * (1.0 - 2.0 * uPaint.a) + 0.20 * (slow.b - 0.5) + 0.16 * (quick.r - 0.5);
  float paint = smoothstep(lost - 0.012, lost + 0.022, field);
  float bleeds = smoothstep(lost + 0.24, lost, field) * paint;
  vec3 coat = uPaint.rgb * (0.80 + 0.40 * quick.g) * (0.78 + 0.44 * skin.height);
  coat = mix(coat, coat * vec3(0.72, 0.52, 0.34), bleeds * 0.75);
  coat *= mix(1.0, 0.55, smoothstep(0.50, 0.75, slow.g + 0.35 * (1.0 - tint.a)));   // soot and algae
  skin.color = mix(skin.color, coat, paint) * tint.rgb * 2.0;
  skin.rough = mix(0.90, 0.46, paint);
  shine = mix(uShine, 0.05, paint);
  vec3 albedo = skin.color;
#else
  vec3 albedo = skin.color * tint.rgb * 2.0;
#endif

  // Water climbs up from the ground and runs down from above. What is wet for long turns green.
  float rising = uDamp.x > 0.0 ? 1.0 - smoothstep(0.03, uDamp.x, vPos.y + (slow.r - 0.5) * 2.0 * uDamp.x) : 0.0;
#ifdef PASSAGE
  // It finds its way from stone to stone, and on the vault it only seeps.
  float bends = 0.13 * (quick.r - 0.5) + 0.05 * (texture(tMacro, along * 1.3).b - 0.5);
  float running = smoothstep(0.52, 0.76, texture(tMacro, vec2(along.x * 0.47 + bends, along.y * 0.07)).g) * (1.0 - 0.8 * smoothstep(0.1, 0.6, abs(N.y)));
#else
  float running = smoothstep(0.55, 0.70, texture(tMacro, vec2(along.x * 0.55, along.y * 0.035)).g) * (1.0 - N.y * N.y);
#endif
  float wet = clamp(rising * uDamp.y + running * uDamp.z, 0.0, 1.0);
  // It starts in the joints and in the pits, and only covers the stone where it is wet all year.
  float moss = smoothstep(0.50, 0.70, slow.g * 0.60 + quick.b * 0.38 + 0.16 * rising + 0.14 * N.y - 0.10 + 0.14 * vStone.y + 0.42 * (0.62 - skin.height)) * uDamp.w;
  albedo = mix(albedo, vec3(0.027, 0.034, 0.014) * (0.55 + 1.1 * quick.a), moss);
  skin.rough = mix(skin.rough, 0.95, moss);
  albedo *= mix(vec3(1.0), vec3(0.50, 0.54, 0.48), wet * 0.9);
  albedo *= 0.70 + 0.60 * slow.a;
  float rough = mix(skin.rough, 0.24, wet * 0.8 * (1.0 - moss));

  vec3 color = shade(vPos, skin.normal, toEye / d, albedo, rough, shine, tint.a * skin.open);
#ifdef SKYLIT
  color += uSky * albedo * clamp(vSky, 0.0, 4.0) * tint.a * skin.open;
#endif
#ifdef FIRELIT
  color += uFlame * albedo * clamp(vFire, 0.0, 40.0) * tint.a * skin.open;
#endif
  outColor = throughAir(color, d);
#ifdef HOLED
  if (edge) outColor = rim;
  if (nothing) discard;
#endif
}
`,R=`// As surface.vert.glsl, with what only some meshes of the kit know: how much of the night comes in
// to a point (SKYLIT, kit/skylight.ts), how much light of the fires that are far from the lens (FIRELIT,
// kit/firelight.ts), and where it is on a tile wound around it (WRAPPED, kit/wrapped.ts).
in vec4 tint;
in vec2 stone;
out vec3 vPos;
out vec3 vNormal;
out vec4 vTint;
out vec2 vStone;
#ifdef SKYLIT
in float sky;
out float vSky;
#endif
#ifdef FIRELIT
in vec4 fireA;
in vec4 fireB;
uniform vec4 uFar[2];
out float vFire;
#endif
#ifdef WRAPPED
in vec2 wrap;
out vec2 vWrap;
#endif

void main() {
  vPos = position;
  vNormal = normal;
  vTint = tint;
  vStone = stone;
#ifdef SKYLIT
  vSky = sky;
#endif
#ifdef FIRELIT
  vFire = dot(fireA * fireA, uFar[0]) + dot(fireB * fireB, uFar[1]);
#endif
#ifdef WRAPPED
  vWrap = wrap;
#endif
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}
`,z=`// Ground: earth, paving, concrete, sand. With WET it holds water wherever it lies lower than
// the water does, and that mirrors the place (tMirror is the place seen from under the ground).
#include "seen"
#include "stone"

uniform vec3 uMortar;    // what lies in the joints
uniform vec4 uLay;       // metres the tile's relief stands for, shine, how strongly the large stains show, how damp all of it is
uniform float uGlitter;  // how much its wet grains sparkle in the torch
#ifdef WET
uniform sampler2D tMirror;
uniform mat4 uMirror;
uniform float uTime;
uniform vec4 uSoles[8];  // where something stands: xz, radius, how firmly
uniform vec4 uWater;     // the height of the water, how much drops disturb it, how far off is what it mirrors (m), how strongly it mirrors
uniform vec3 uMurk;      // how much of the ground is seen through it, how much less with every metre of depth, how much more it mirrors from above
#endif

#ifdef SKYLIT
in float vSky;
uniform vec3 uSky;       // the night in the windows
#endif
#ifdef FIRELIT
in float vFire;          // light of the fires that are too far away to be worked out here
#endif
#ifdef CALM
uniform float uCalm;     // metres from here on the picture cannot tell one small stone from the next
#endif

layout(location = 0) out vec4 outColor;

float number2(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

#ifdef WET
// Drops from above: rings that cross the water and break the mirror. One place in three by three metres.
vec2 drops(vec2 p) {
  vec2 slope = vec2(0.0);
  for (int i = 0; i < 2; i++) {
    float n = float(i);
    vec2 cell = floor(p / 1.9 + n * 0.5);
    float own = number2(cell + n * 13.0);
    float period = 3.0 + 5.0 * own;
    float cycle = uTime / period + own * 7.0;
    float age = fract(cycle) * period;
    if (age > 2.4) continue;
    vec2 centre = (cell - n * 0.5 + 0.25 + 0.5 * vec2(number2(cell + floor(cycle)), number2(cell + floor(cycle) + 31.0))) * 1.9;
    vec2 to = p - centre;
    float r = length(to) + 1e-4, front = age * 0.46;
    slope += to / r * sin((r - front) * 66.0) * exp(-abs(r - front) * 12.0) * exp(-age * 1.7) * smoothstep(2.4, 1.6, age);
  }
  return slope * 0.05;
}
#endif

// The same tile a second time, turned and larger, so that it never comes round again.
void layAgain(inout Skin skin, vec3 P, vec3 N, float share) {
  mat2 turn = mat2(0.788, 0.616, -0.616, 0.788);
  vec2 p = turn * P.xz / (uTile * 1.37) + 0.37;
  Skin other = Skin(vec3(0.0), N, 0.0, 0.0, 0.0);
  vec2 b;
  lay(other, p, turn * dFdx(P.xz) / (uTile * 1.37), turn * dFdy(P.xz) / (uTile * 1.37), 1.0, b);
  b = b * turn;
  other.normal = normalize(N + vec3(b.x, 0.0, b.y));
  skin.color = mix(skin.color, other.color, share);
  skin.open = mix(skin.open, other.open, share);
  skin.rough = mix(skin.rough, other.rough, share);
  skin.height = mix(skin.height, other.height, share);
  skin.normal = normalize(mix(skin.normal, other.normal, share));
}

#ifdef STREWN
uniform sampler2D tOver;
uniform sampler2D tOverDetail;
uniform vec4 uOver;      // the colour of what has fallen on the ground, metres across its tile

// Straw, needles: where little lies only the uppermost stalks are there, and the ground between them.
void strew(inout Skin skin, vec3 P, vec3 N) {
  vec2 p = P.xz / uOver.w, dx = dFdx(P.xz) / uOver.w, dy = dFdy(P.xz) / uOver.w;
  // One of two ways in which the same tile lies, so that nobody sees it come again.
  mat2 turn = texture(tMacro, P.xz * 0.23 + 0.55).g > 0.5 ? mat2(1.0) : mat2(0.545, 0.839, -0.839, 0.545) * 0.87;
  vec4 c = textureGrad(tOver, turn * p, turn * dx, turn * dy), e = textureGrad(tOverDetail, turn * p, turn * dx, turn * dy);
  float lies = vStone.y + 0.34 * (texture(tMacro, P.xz * 0.37 + 0.2).b - 0.5) + 0.10 * (0.5 - skin.height);
  float share = smoothstep(-0.05, 0.05, e.a - 0.97 * (1.0 - lies)) * step(0.02, vStone.y);
  vec2 b = ((e.rg * 2.0 - 1.0) * uBump) * turn / length(turn[0]);
  skin.color = mix(skin.color, c.rgb * c.rgb * uOver.rgb * 2.0, share);
  skin.open = mix(skin.open * (1.0 - 0.35 * clamp(lies, 0.0, 1.0)), c.a, share);
  skin.rough = mix(skin.rough, e.b, share);
  skin.height = mix(skin.height, e.a, share);
  skin.normal = normalize(mix(skin.normal, normalize(N + vec3(b.x, 0.0, b.y)), share));
}
#endif

void main() {
  // At the rim of something thinner than a pixel the chip guesses from beside it, and far too much or less than nothing.
  vec4 tint = clamp(vTint, 0.0, 1.0);
  vec3 N = normalize(vNormal);
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d;
#ifdef CALM
  // It sees all of them at once, and together they are flat: else every one of them would flicker.
  N = normalize(mix(N, vec3(0.0, 1.0, 0.0), 0.92 * smoothstep(uCalm * 0.3, uCalm, d)));
#endif

  Skin skin = laidFromAbove(vPos, N);
  vec4 slow = texture(tMacro, vPos.xz * 0.083);
  vec4 quick = texture(tMacro, vPos.xz * 0.31 + 0.4);
#ifdef TWICE
  float share = smoothstep(0.42, 0.58, texture(tMacro, vPos.xz * 0.21 + 0.7).b + 0.3 * (skin.height - 0.5));
  if (share > 0.0) layAgain(skin, vPos, N, share);
#endif
#ifdef STREWN
  strew(skin, vPos, N);
#else
  addMortar(skin, uMortar);
#endif
  vec3 albedo = skin.color * tint.rgb * 2.0;
  albedo *= 1.0 + uLay.z * (quick.a - 0.5) + 0.7 * uLay.z * (slow.b - 0.5);

  float damp = clamp(uLay.w * (0.35 + 0.9 * smoothstep(0.34, 0.66, quick.g)), 0.0, 1.0);
  float open = tint.a * skin.open;
#ifdef STREWN
  open /= 1.0 - 0.62 * vStone.y;   // the mesh thinks of a joint, and has darkened it
#endif
#ifdef WET
  float depth = uWater.x - (vPos.y + (skin.height - 0.6) * uLay.x);
  float water = smoothstep(-0.0004, 0.0018, depth);
  damp = max(damp, smoothstep(-0.016, 0.0, depth));
  for (int i = 0; i < 8; i++) {
    if (uSoles[i].w <= 0.0) continue;
    vec2 to = vPos.xz - uSoles[i].xy;
    float r2 = dot(to, to) / (uSoles[i].z * uSoles[i].z);
    float cover = uSoles[i].w * (0.72 * exp(-r2 * 1.6) + 0.30 * exp(-r2 * 0.16));
    open *= 1.0 - cover;
    albedo *= 1.0 - 0.55 * cover;
  }
#endif
  albedo *= mix(1.0, 0.50, damp);
  float rough = mix(skin.rough, 0.20, damp * 0.9);

  // What is wet glitters: every grain that happens to face the lens sends the torch straight back.
  vec3 grain = normalize(skin.normal + (skin.normal - N) * 3.2 * damp);
  vec3 color = shade(vPos, skin.normal, V, albedo, mix(rough, 0.6, damp), uLay.y, open);
  if (damp > 0.02) color += shade(vPos, grain, V, vec3(0.0), 0.27, 0.18 * uGlitter * damp * smoothstep(0.70, 0.96, N.y), open);

#ifdef SKYLIT
  color += uSky * albedo * clamp(vSky, 0.0, 4.0) * open;
#endif
#ifdef FIRELIT
  color += uFlame * albedo * clamp(vFire, 0.0, 40.0) * open;
#endif

#ifdef WET
  // The mirror, bent by the unevenness of the ground or by the rings in the water. The bounced
  // sight line is followed a little way: where it lands in the picture from below is what is seen here.
  vec2 swell = (texture(tMacro, vPos.xz * 0.9 + uTime * vec2(0.013, 0.009)).rg - 0.5) * 0.010;
  if (water > 0.0) swell += drops(vPos.xz) * uWater.y;
  vec3 waterN = normalize(vec3(swell.x, 1.0, swell.y));
  vec3 mirrorN = normalize(mix(skin.normal, waterN, water));
  vec3 bounced = reflect(-V, mirrorN);
  bounced.y = max(bounced.y, 0.03);
  vec4 seen_ = uMirror * vec4(vPos + bounced * uWater.z, 1.0);
  vec2 at = seen_.xy / seen_.w * 0.5 + 0.5;
  float away = pow(1.0 - clamp(dot(mirrorN, V), 0.0, 1.0), 5.0);
  vec3 image = min(textureLod(tMirror, at, mix(3.4, 0.5, water)).rgb, 60.0);
  float mirror = mix(damp * 0.55 * open, 1.0, water) * (0.03 + uMurk.z * water + 0.97 * away) * uWater.w;
  color *= mix(1.0, uMurk.x * exp(-max(depth, 0.0) * uMurk.y), water);
  if (water > 0.0) color += shade(vPos, waterN, V, vec3(0.0), 0.07, 0.03, 1.0) * water;
  outColor = throughAir(color, d);
  outColor.rgb += image * min(mirror, 0.9);
#else
  outColor = throughAir(color, d);
#endif
}
`,B={value:new i},V=({tile:e,macro:t,bump:n=1,mortar:r=[.12,.11,.09],sky:a,fires:o})=>({...s,uMist:B,tColor:{value:e.color},tDetail:{value:e.detail},tMacro:{value:t},uTile:{value:e.metres},uBump:{value:n},uWet:{value:1},uMortar:{value:new i(...r)},...a&&{uSky:{value:new i(...a)}},...o&&{uFar:o.far}}),H=({sky:e,fires:t,wrapped:n})=>e||t||n?R:l,U=({sky:e,fires:t,wrapped:n})=>({...e&&{SKYLIT:1},...t&&{FIRELIT:1},...n&&{WRAPPED:1}});function W(e){let{damp:{rises:r=0,rising:o=0,runs:s=0,moss:c=0}={},paint:l,flakes:u,hole:d,shine:f=.04,bothSides:p=!1}=e;return new n({glslVersion:t,vertexShader:H(e),fragmentShader:I(L),uniforms:{...V(e),uDamp:{value:new a(r,o,s,c)},uShine:{value:f},...l&&{uPaint:{value:new a(...l.colour,l.left)}},...u&&{tUnder:{value:u.under.color},tUnderDetail:{value:u.under.detail},uFlakes:{value:new a(u.under.metres,u.gone,...u.blocks??[.62,.31])},uUnderTone:{value:new i(...u.tone??[1,1,1])}},...d&&{uHole:{value:new a(d.x,d.z,d.wide,d.long)},uThick:{value:d.thick}}},defines:{...U(e),...l&&{PAINTED:1},...u&&{FLAKED:1},...d&&{HOLED:1},...e.turned&&{TURNED:1},...e.passage&&{PASSAGE:1}},side:p?2:0})}var G=8,K=e=>({...V(e),uLay:{value:new a(e.relief??.014,e.shine??.03,e.stains??.7,e.damp??0)},uGlitter:{value:e.glitter??1},...e.over&&{tOver:{value:e.over.tile.color},tOverDetail:{value:e.over.tile.detail},uOver:{value:new a(...e.over.tone,e.over.tile.metres)}},...e.calm&&{uCalm:{value:e.calm}}}),q=e=>({...U(e),...e.twice&&{TWICE:1},...e.over&&{STREWN:1},...e.calm&&{CALM:1}}),J=e=>new n({glslVersion:t,vertexShader:H(e),fragmentShader:I(z),uniforms:K(e),defines:q(e),side:0});function Y(e,r,o){let s=Array.from({length:G},()=>new a(0,0,.2,0)),c={value:0},l=new a(r.level,r.drops??1,r.away??2.2,r.gain??2.1);return{soles:s,time:c,level:e=>void(l.x=e),material:new n({glslVersion:t,vertexShader:H(e),fragmentShader:I(z),uniforms:{...K(e),tMirror:{value:o.target.texture},uMirror:{value:o.matrix},uTime:c,uSoles:{value:s},uWater:{value:l},uMurk:{value:new i(r.clear??.42,r.murky??0,r.steep??0)}},defines:{...q(e),WET:1},side:0})}}var X=o.range*1.25,Z=class{length;count;group=new e;parts=[];constructor(e,t){this.length=e,this.count=t}add(e,t,{layer:n=0,seenFar:i=!1,order:a=0}={}){let o=this.length/this.count,s=[];return u(Q(e),o,this.count).forEach((e,c)=>{if(e.getIndex()?.count===0)return;let l=new r(e,t);l.matrixAutoUpdate=!1,l.layers.set(n),l.renderOrder=a,this.group.add(l),s.push(l),i||this.parts.push({thing:l,from:c*o,to:(c+1)*o})}),s}put(e,t,n,r=!1){this.group.add(e),r||this.parts.push({thing:e,from:t,to:n})}reach(e,t){let n=-e.z;for(let{thing:e,from:r,to:i}of this.parts)e.visible=Math.max(r-n,n-i)<X||t.some(e=>e.s+e.far>r&&e.s-e.far<i)}};function Q(e){let t=e.getIndex();if(!t)return e;let n=e.getAttribute(`position`).array,r=(e,t)=>Math.abs(n[e*3]-n[t*3])+Math.abs(n[e*3+1]-n[t*3+1])+Math.abs(n[e*3+2]-n[t*3+2])<1e-6,i=[];for(let e=0;e<t.count;e+=3){let[n,a,o]=[t.array[e],t.array[e+1],t.array[e+2]];r(n,a)||r(a,o)||r(o,n)||i.push(n,a,o)}return e.setIndex(i),e}function $(e){e.traverse(e=>{`geometry`in e&&`material`in e&&(e.geometry.dispose(),e.material.dispose())})}export{_ as C,C as S,D as T,h as _,Y as a,E as b,L as c,x as d,A as f,w as g,N as h,J as i,I as l,g as m,$ as n,B as o,P as p,W as r,z as s,Z as t,v as u,j as v,b as w,O as x,M as y};