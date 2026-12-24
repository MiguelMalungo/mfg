import{n as e,t}from"./chapter-By3yI6g9.js";import{n}from"./facts-tionMCTp.js";import{A as r,k as i,nn as a,q as o,rt as s,tn as c,yn as l}from"./three.core-CX-HbF2M.js";import{t as u}from"./candles-MjHXh-As.js";import{t as d}from"./doorway.vert-ClkFy7dk.js";import{t as f}from"./masonry-DeGYeOVu.js";import{o as p,t as m}from"./surface.vert-BxR-ja2O.js";import{t as h}from"./dust-dWKczfF-.js";import{t as g}from"./bays-C8wfr4nL.js";import{t as _}from"./glsl-CKfxjATY.js";import{t as v}from"./torch-Df27TcOZ.js";var y=`// The way out, open: a stair going up into daylight.
in vec2 vUv;
in vec3 vPos;
uniform float uOpen;
out vec4 outColor;

void main() {
  float y = vPos.y;
  float x = vPos.x;
  // Steps, seen from the front: each tread catches the light from above, each riser less.
  float rise = 0.185;
  float n = floor(y / rise);
  float in_ = fract(y / rise);
  float up = clamp(n / 9.0, 0.0, 1.0);
  float stair = mix(0.05, 0.55, up * up) * mix(0.62, 1.0, smoothstep(0.86, 0.94, in_)) * mix(1.0, 0.8, smoothstep(0.35, 0.62, abs(x)));
  float sky = smoothstep(1.30, 1.62, y + 0.10 * abs(x));
  float light = mix(stair, 1.35, sky);
  outColor = vec4(vec3(0.80, 0.91, 1.0) * light * uOpen * 1.7, length(cameraPosition - vPos));
}
`,b=.3,x=.12,S=1.3,C=.26,w=.42,T={halfWidth:.42,halfLength:1.02,lidTop:.76,x:.16},E=class{length;bay;columns;wall;spring;tombs;constructor(e){this.length=t(e),this.bay=e.bayLength,this.columns=e.aisle/2,this.wall=this.columns+e.sideAisle,this.spring=e.spring,this.tombs=e.bays.flatMap((e,t)=>{if(!e.tomb)return[];let n=e.tomb.side===`left`?1:-1;return[{x:-n*(this.columns+T.x),z:-(t+.5)*this.bay,bay:t,aisleSide:n}]})}lane(e){if(Math.abs(e)<=this.columns)return{centre:0,half:this.columns-b};let t=this.columns+b;return{centre:Math.sign(e)*(t+this.wall)*.5,half:(this.wall-t)*.5}}ceiling(e,t){let{centre:n,half:r}=this.lane(e),i=-t,a=Math.abs(e-n)/r,o=Math.abs(i-(Math.floor(i/this.bay)+.5)*this.bay)/(this.bay/2-b),s=a<1?Math.sqrt(1-a*a):0,c=o<1?Math.sqrt(1-o*o):0;return this.spring+S*Math.max(s,c)}distance=(e,t,n)=>{let r=-n,i=Math.min(t,this.wall-Math.abs(e),r,this.length-r,(this.ceiling(e,n)-t)*.8),a=Math.round(r/this.bay);if(a>0&&a*this.bay<this.length){let n=Math.hypot(Math.abs(e)-this.columns,r-a*this.bay);i=Math.min(i,n-D(t,this.spring))}for(let r of this.tombs){let a=Math.abs(e-r.x)-T.halfWidth,o=Math.abs(n-r.z)-T.halfLength,s=t-T.lidTop;i=Math.min(i,Math.hypot(Math.max(a,0),Math.max(s,0),Math.max(o,0))+Math.min(Math.max(a,s,o),0))}return i}};function D(e,t){if(e<.12)return .38;if(e<.26)return .31;let n=(e-(t-.45))/.45;return n>0?C+.15999999999999998*Math.min(1,n):C}var O={joint:.009,groove:.024,round:.012,cell:.24,rough:.0016},k={joint:.008,groove:.02,round:.014,cell:.55,rough:.004},A={joint:.004,groove:.014,round:.006,cell:.7,rough:.001},j={half:.62,spring:1.42,depth:.3};function M(e,t){let n=new E(e),r=new f,i=new f,a=new f,o=new f,s=new f,c=[];return F(r,n,t.fork(`floor`)),I(i,n,t.fork(`walls`)),B(i,s,n,t.fork(`ends`)),V(i,n,t.fork(`columns`)),H(i,n,t.fork(`arches`)),W(a,n,t.fork(`vault`)),n.tombs.forEach(n=>{G(i,o,n,t.fork(`tomb ${n.bay}`));for(let t of e.bays[n.bay].tomb?.candles??[])c.push({x:n.x+n.aisleSide*t.across*(T.halfWidth-.05),y:T.lidTop,z:n.z-t.along*(T.halfLength-.08),tall:t.tall,lit:t.lit})}),K(i,n,e,t.fork(`rubble`)),{hall:n,floor:r.finish(n.distance),stone:i.finish(n.distance),vault:a.finish(n.distance),lids:o.finish(n.distance),doors:s.finish(n.distance),candles:c,triangles:[r,i,a,o,s].reduce((e,t)=>e+t.triangleCount,0)}}function N(e,t=.09,n=.5){let r=n+e.gauss()*t*.6,i=e.gauss()*.012;return{tone:[r+i,r,r-i*1.2],number:e.next()}}function P(e,t,n,r){let i=[],a=e;for(;a>n;){let e=Math.min(r.range(t,n),a-t);i.push(e),a-=e}return i.push(a),i}function F(e,t,n){let r=0;for(let i of P(t.length,.44,.82,n)){let a=-t.wall;for(let o of P(t.wall*2,.42,1.08,n)){let t=i>.66&&n.chance(.3)?P(i,.28,.45,n):[i],s=r;for(let r of t){let[t,i]=[a,s],c=n.chance(.16)?n.range(.006,.02):0,l=n.gauss()*.0028-c,u=n.gauss()*.0045,d=n.gauss()*.0045;e.block(o,r,N(n,.1),O,n,(e,n,a,s)=>{s.x=t+e,s.y=l+a+(e-o/2)*u+(n-r/2)*d,s.z=-(i+n)}),s+=r}a+=o}r+=i}}function I(e,t,n){let r=t.spring+S+.05;for(let i of[-1,1]){let a=0;for(let o of P(r,.2,.34,n)){let r=0;for(let s of P(t.length,.3,.82,n)){let[c,l]=[a,r];if(r+=s,[l,l+s/2,l+s].every(e=>t.ceiling(i*(t.wall-.02),-e)<c-.02))continue;let u=n.gauss()*.0045;e.block(s,o,N(n),k,n,(e,n,r,a)=>{a.x=i*(t.wall-r-u),a.y=c+n,a.z=i>0?-(l+s-e):-(l+e)})}a+=o}for(let r=0;r*t.bay<=t.length+.01;r++){let a=L(r*t.bay,t.length,b);R(e,i*t.wall,-a,t.spring,.12,b,n)}}}var L=(e,t,n)=>Math.min(Math.max(e,n),t-n);function R(e,t,n,r,i,a,o){let s=-Math.sign(t),c=0;for(let l of P(r-.14,.26,.4,o)){let r=c,u=N(o),d=t+s*(i+o.gauss()*.003);e.loft(d-s*i,n,z(r,r+l,i,a),16,u),c+=l}e.loft(t,n,[{y:r-.14,halfX:i,halfZ:a,power:24,joint:1},{y:r-.13,halfX:i+.01,halfZ:a+.01,power:24},{y:r-.07,halfX:i+.06,halfZ:a+.05,power:24},{y:r-.01,halfX:i+.06,halfZ:a+.05,power:24},{y:r,halfX:i+.05,halfZ:a+.04,power:24}],24,N(o))}function z(e,t,n,r){return[{y:e,halfX:n-.016,halfZ:r-.016,power:24,joint:1},{y:e+.008,halfX:n-.004,halfZ:r-.004,power:24,joint:.2},{y:e+.022,halfX:n,halfZ:r,power:24},{y:t-.022,halfX:n,halfZ:r,power:24},{y:t-.008,halfX:n-.004,halfZ:r-.004,power:24,joint:.2},{y:t,halfX:n-.016,halfZ:r-.016,power:24,joint:1}]}function B(e,t,n,r){let i=n.spring+S+.05,a=e=>e<j.spring?j.half:Math.sqrt(Math.max(0,j.half**2-(e-j.spring)**2));for(let o of[`entrance`,`exit`]){let s=o===`exit`?1:-1,c=o===`exit`?-n.length:0,l=0,u=j.spring+j.half+.02;for(let t of[...P(u,.2,.34,r),...P(i-u,.2,.34,r)]){let i=l;l+=t;let o=a(i),d=i<u-.01?[[-n.wall,-o-.05],[o+.05,n.wall]]:[[-n.wall,n.wall]];for(let[a,o]of d){let l=a;for(let u of P(o-a,.3,.82,r)){let a=l;if(l+=u,[a,a+u/2,a+u].every(e=>n.ceiling(e*.995,c-s*-.02)<i-.02))continue;let o=r.gauss()*.0045;e.block(u,t,N(r),k,r,(e,t,n,r)=>{r.x=s>0?a+e:a+u-e,r.y=i+t,r.z=c+s*(n+o)})}}}let d=c-s*(j.depth/2-.05);for(let t of[-1,1]){let n=0;for(let i of P(j.spring,.24,.42,r))e.loft(t*(j.half+.13),d,z(n,n+i,.13,j.depth/2),16,N(r)),n+=i}U(e,{x:0,z:d,spans:`x`,half:j.half,rise:j.half,spring:j.spring,width:j.depth,thick:.27,stones:11},r);let f=c-s*.2,p=-j.half-.02;for(let e of P(j.half*2+.04,.2,.3,r)){let n=p,i=r.gauss()*.002;t.block(e,j.spring+j.half,N(r,.12,.42),A,r,(t,r,a,o)=>{o.x=s>0?n+t:n+e-t,o.y=r,o.z=f+s*(a+i)}),p+=e}let m={tone:[.13,.125,.13],number:.37};for(let e of[.42,1.3])t.block(j.half*2,.075,m,A,r,(t,n,r,i)=>{i.x=s>0?-j.half+t:j.half-t,i.y=e+n,i.z=f+s*(.022+r)})}}function V(e,t,n){let r=t.spring;for(let i=1;i*t.bay<t.length-.01;i++)for(let a of[-1,1]){let o=a*t.columns,s=-i*t.bay,c=n.gauss()*.003;e.loft(o,s,[{y:-.01,halfX:.365,halfZ:.365,power:22,joint:.8},{y:.005,halfX:.37,halfZ:.37,power:22},{y:.105,halfX:.366,halfZ:.366,power:18},{y:.122,halfX:.35,halfZ:.35,power:14},{y:.124,halfX:.3,halfZ:.3,power:2,joint:.5}],32,N(n)),e.loft(o,s,[{y:.122,halfX:.3,halfZ:.3,power:2,joint:.6},{y:.135,halfX:.33,halfZ:.33,power:2},{y:.165,halfX:.342,halfZ:.342,power:2},{y:.195,halfX:.328,halfZ:.328,power:2},{y:.21,halfX:.3,halfZ:.3,power:2,joint:.3},{y:.235,halfX:.287,halfZ:.287,power:2},{y:.26,halfX:.276,halfZ:.276,power:2,joint:.5}],32,N(n));let l=(i+ +(a>0))%2==0,u=n.chance(.5)?1:-1,d=r-.47,f=.26;for(let t of P(d-.26,.34,.62,n)){let[r,i]=[f,f+t];f=i;let a=Math.max(2,Math.round(t/(l?.05:.16))),p=[];for(let e=0;e<=a;e++){let n=r+.008+(t-.016)*e/a,i=C+.012*Math.sin((n-.26)/(d-.26)*Math.PI*.85);p.push({y:n,halfX:i,halfZ:i,power:2})}let m=p[0].halfX-.01,h=p[p.length-1].halfX-.01;p.unshift({y:r,halfX:m,halfZ:m,power:2,joint:1}),p.push({y:i,halfX:h,halfZ:h,power:2,joint:1});let g=n.gauss()*.0018;e.loft(o+g,s,p,l?48:24,N(n,.07),(e,t,n)=>{if(n.x+=c*t.y,!l||t.joint)return;let r=Math.sin(e*8+t.y*15*u),i=.013*Math.max(0,r)**.7;n.x-=Math.cos(e)*i,n.z-=Math.sin(e)*i})}let p=[{y:d,halfX:.262,halfZ:.262,power:2,joint:.7},{y:d+.012,halfX:.29,halfZ:.29,power:2},{y:d+.032,halfX:.296,halfZ:.296,power:2},{y:d+.05,halfX:.272,halfZ:.272,power:2,joint:.4}];for(let e=1;e<=7;e++){let t=e/7,n=.272+.1*Math.sqrt(1-(1-t)**2);p.push({y:d+.05+.27*t,halfX:n,halfZ:n,power:2+16*t**1.6})}e.loft(o,s,p,32,N(n,.07));let m=w;e.loft(o,s,[{y:r-.15,halfX:.36,halfZ:.36,power:24,joint:.9},{y:r-.142,halfX:.375,halfZ:.375,power:24},{y:r-.085,halfX:m-.004,halfZ:m-.004,power:24},{y:r-.075,halfX:m,halfZ:m,power:24},{y:r-.012,halfX:m,halfZ:m,power:24},{y:r,halfX:m-.012,halfZ:m-.012,power:24},{y:r+.001,halfX:.25,halfZ:.25,power:24,joint:.5}],32,N(n,.07))}}function H(e,t,n){let r=t.lane(t.columns+.5),i=S-x;for(let a=0;a*t.bay<=t.length+.01;a++){let o=L(a*t.bay,t.length,b/2),s=o===a*t.bay?b*2:b;for(let[a,c,l]of[[0,t.columns-b,13],[r.centre,r.half,11],[-r.centre,r.half,11]])U(e,{x:a,z:-o,spans:`x`,half:c-x,rise:i,spring:t.spring,width:s,thick:x+.03,stones:l},n)}for(let r=0;r<t.length/t.bay-.01;r++)for(let a of[-t.columns,t.columns])U(e,{x:a,z:-(r+.5)*t.bay,spans:`z`,half:t.bay/2-b-x,rise:i,spring:t.spring,width:b*2,thick:x+.03,stones:13},n)}function U(e,t,n){let{half:r,rise:i,spring:a,width:o,thick:s,stones:c}=t,l=.02,u=[[-o/2,s],[-o/2,l],[-o/2+l,0],[0,0],[o/2-l,0],[o/2,l],[o/2,s]];for(let s=0;s<c;s++){let l=Math.PI*s/c,d=Math.PI*(s+1)/c,f=.007/r,p=[l,l+f,l+f+.012/r,(l+d)/2,d-f-.012/r,d-f,d],m=n.gauss()*.0035,h=n.gauss()*.003;e.sheet(p.length-1,u.length-1,N(n),(e,n,s)=>{let c=Math.min(e,p.length-1-e),[l,d]=u[n],f=d+(c===0?.02:c===1?.006:-m),g=c===0?1-.03/o:1,_=-(r+f)*Math.cos(p[e]),v=l*g+h;s.y=a+(i+f)*Math.sin(p[e]),s.joint=c===0?1:c===1?.25:0,t.spans===`x`?(s.x=t.x+_,s.z=t.z+v):(s.x=t.x-v,s.z=t.z+_)})}}function W(e,t,n){let r=[n.range(0,6),n.range(0,6),n.range(0,6)],i=(e,t)=>.012*Math.sin(e*2.3+t*1.1+r[0])+.009*Math.sin(e*4.1-t*3.3+r[1])+.006*Math.sin(t*6.7+r[2]),a=t.bay/2-b,o=t.lane(t.columns+.5);for(let r=0;r<t.length/t.bay-.01;r++){let s=-(r+.5)*t.bay;for(let[r,c]of[[0,t.columns-b],[o.centre,o.half],[-o.centre,o.half]]){let o={tone:[.5+n.gauss()*.03,.5,.5],number:n.next()};for(let n of[`near`,`far`,`left`,`right`])e.sheet(14,9,o,(e,o,l)=>{let u=-Math.PI/2+Math.PI*e/14,d=Math.sin(Math.PI/2*(o/9)),f=Math.sin(u)*d,p,m;n===`near`?[p,m]=[f,d]:n===`far`?[p,m]=[-f,-d]:n===`left`?[p,m]=[-d,f]:[p,m]=[d,-f];let h=Math.sqrt(Math.max(0,1-f*f));l.x=r+c*p,l.z=s+a*m,l.y=t.spring+S*h+i(l.x,l.z)*Math.min(1,h*2)})}}}function G(e,t,n,r){let{x:i,z:a}=n,{halfWidth:o,halfLength:s,lidTop:c}=T,l=N(r,.06,.52);e.loft(i,a,[{y:-.01,halfX:o+.02,halfZ:s+.03,power:26,joint:.8},{y:.005,halfX:o+.03,halfZ:s+.04,power:26},{y:.08,halfX:o+.026,halfZ:s+.036,power:26},{y:.1,halfX:o,halfZ:s+.01,power:26},{y:.102,halfX:o-.05,halfZ:s-.04,power:26,joint:.8}],40,N(r,.06,.5)),e.loft(i,a,[{y:.1,halfX:o-.05,halfZ:s-.05,power:26,joint:.8},{y:.115,halfX:o-.035,halfZ:s-.035,power:26},{y:.15,halfX:o-.035,halfZ:s-.035,power:26},{y:.175,halfX:o-.065,halfZ:s-.065,power:26},{y:.19,halfX:o-.075,halfZ:s-.075,power:26,joint:.2},{y:.52,halfX:o-.075,halfZ:s-.075,power:26,joint:.2},{y:.535,halfX:o-.065,halfZ:s-.065,power:26},{y:.57,halfX:o-.035,halfZ:s-.035,power:26},{y:c-.13,halfX:o-.03,halfZ:s-.03,power:26},{y:c-.122,halfX:o-.06,halfZ:s-.06,power:26,joint:.9}],40,l);for(let t of[-1,1])for(let n=-2;n<=2;n++){let s=N(r,.05,.5),c=a+n*.36,l=i+t*(o-.072);e.sheet(10,5,s,(e,n,r)=>{let i=Math.PI*e/10,a=n/5,o=.15*(1.12-.12*a)*(a>.99?.96:1),s=i>0&&i<Math.PI?Math.sin(i)**.5:0,u=[0,.012,.012,0,-.02,-.035][n],d=[1.16,1.12,1.04,1,.97,.9][n];r.z=c+(t>0?-1:1)*Math.cos(i)*o*d,r.y=.215+s*.28*d,r.x=l+t*u,r.joint=n>=4?.7:0})}let u=N(r,.05,.5),d=r.gauss()*.012;t.loft(i+d,a+d,[{y:c-.125,halfX:o-.04,halfZ:s-.04,power:26,joint:.8},{y:c-.118,halfX:o-.012,halfZ:s-.012,power:26},{y:c-.105,halfX:o,halfZ:s,power:26},{y:c-.055,halfX:o,halfZ:s,power:24},{y:c-.045,halfX:o-.006,halfZ:s-.006,power:24},{y:c-.004,halfX:o-.05,halfZ:s-.05,power:22},{y:c,halfX:o-.06,halfZ:s-.06,power:22},{y:c,halfX:o*.5,halfZ:s*.6,power:12},{y:c,halfX:.001,halfZ:.001,power:4}],48,u);let f=(e,n,r,o)=>t.loft(i+d+e,a+d+n,[{y:c-.004,halfX:r,halfZ:o,power:14,joint:.5},{y:c+.009,halfX:r-.004,halfZ:o-.004,power:14},{y:c+.013,halfX:r-.012,halfZ:o-.012,power:14},{y:c+.013,halfX:r-.016,halfZ:o-.016,power:14},{y:c+.013,halfX:.001,halfZ:.001,power:4}],24,u);f(0,.05,.034,.74),f(0,-.42,.2,.034),f(0,-.42,.085,.085)}function K(e,t,n,r){n.bays.forEach((n,i)=>{let a=Math.round(n.rubble*34);for(let n=0;n<a;n++){let n=(r.chance(.5)?1:-1)*(r.chance(.35)?t.columns+r.gauss()*.22:t.wall-Math.abs(r.gauss())*.45-.08),a=-(i+r.next())*t.bay,o=.012+.05*r.next()**2.4;if(t.distance(n,.05,a)<o)continue;let s=r.range(.45,.8),[c,l]=[r.range(.7,1.3),r.range(.7,1.3)],u=(e,t)=>({y:-.004+o*2*s*e,halfX:o*t*c,halfZ:o*t*l,power:2.6});e.loft(n,a,[u(0,.8),u(.3,1),u(.7,.82),u(.94,.45),u(1,.02)],8,N(r,.1,.5),(e,t,i)=>{let o=1+r.range(-.16,.16);i.x=n+(i.x-n)*o,i.z=a+(i.z-a)*o,t.y>0&&(i.y*=1+r.range(-.1,.1))})}})}var q=5,J=class{mesh;open=0;z;constructor(e){this.z=-e-.32;let t=j.spring+j.half+.1;this.mesh=new o(new s(j.half*2+.2,t),new a({glslVersion:i,vertexShader:d,fragmentShader:y,uniforms:{uOpen:{value:0}}})),this.mesh.position.set(0,t/2,this.z),this.mesh.visible=!1}shine(){this.mesh.visible=this.open>0,this.mesh.material.uniforms.uOpen.value=this.open,p.uDay.value.set(0,1.35,this.z+.1,this.open*q)}},Y=`// The floor: real uneven slabs, and water lying wherever a slab is lower than the water.
// The water mirrors the room (tMirror is the room seen from under the floor).
#include "light"
#include "stone"

uniform sampler2D tMirror;
uniform mat4 uMirror;
uniform float uTime;
uniform vec4 uSoles[8];   // where something stands: xz, radius, strength

layout(location = 0) out vec4 outColor;

// Drops from the vault: rings that cross a puddle and break the mirror.
vec2 ripples(vec2 p) {
  vec2 slope = vec2(0.0);
  for (int i = 0; i < 3; i++) {
    float n = float(i);
    float period = 3.1 + n * 1.7;
    float cycle = floor(uTime / period + n * 0.37);
    float age = fract(uTime / period + n * 0.37) * period;
    vec2 centre = vec2(sin(cycle * 12.9 + n * 4.1) * 1.1, -6.9 - n * 1.6 - 2.2 * fract(cycle * 0.618 + n * 0.3));
    vec2 to = p - centre;
    float r = length(to) + 1e-4;
    float front = age * 0.55;
    float ring = sin((r - front) * 62.0) * exp(-abs(r - front) * 11.0) * exp(-age * 1.5);
    slope += to / r * ring;
  }
  return slope * 0.045;
}

void main() {
  vec3 N = normalize(vNormal);
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d;

  Skin skin = laidFromAbove(vPos, N);
  addMortar(skin, vec3(0.085, 0.078, 0.062));
  vec3 albedo = skin.color * vTint.rgb * 2.0;

  vec4 slow = texture(tMacro, vPos.xz * 0.083);
  vec4 quick = texture(tMacro, vPos.xz * 0.31 + 0.4);
  albedo *= 0.66 + 0.68 * quick.a;

  // Where the water stands, and the dark rim it leaves.
  float level = mix(-0.026, 0.0085, smoothstep(0.36, 0.60, slow.r + 0.16 * (quick.b - 0.5)));
  float depth = level - (vPos.y + (skin.height - 0.62) * 0.014);
  float water = smoothstep(-0.0004, 0.0016, depth) * uWet;
  float shore = smoothstep(-0.014, 0.0, depth) * uWet;
  float film = clamp(max(shore, 0.25 + 0.75 * smoothstep(0.42, 0.62, quick.g)) * uWet, 0.0, 1.0);

  albedo *= mix(1.0, 0.50, film);
  float rough = mix(skin.rough, 0.17, film * 0.9);

  // Something standing here hides the floor from the room.
  float open = vTint.a * skin.open;
  for (int i = 0; i < 8; i++) {
    if (uSoles[i].w <= 0.0) continue;
    vec2 to = vPos.xz - uSoles[i].xy;
    float r2 = dot(to, to) / (uSoles[i].z * uSoles[i].z);
    float cover = uSoles[i].w * (0.72 * exp(-r2 * 1.6) + 0.30 * exp(-r2 * 0.16));
    open *= 1.0 - cover;
    albedo *= 1.0 - 0.55 * cover;
  }

  // A wet stone glitters: every grain that happens to face the lens sends the torch
  // straight back. Not the worn edges of the slabs, or a joint would be a string of lights.
  vec3 grain = normalize(skin.normal + (skin.normal - N) * 3.2 * film);
  vec3 stoneColor = shade(vPos, skin.normal, V, albedo, mix(rough, 0.6, film), 0.03, open)
                  + shade(vPos, grain, V, vec3(0.0), 0.26, 0.20 * film * smoothstep(0.80, 0.98, N.y), open);

  // The mirror, bent by the stone's own unevenness or by the ripples.
  vec2 swell = (texture(tMacro, vPos.xz * 0.9 + uTime * vec2(0.013, 0.009)).rg - 0.5) * 0.012;
  vec3 waterN = normalize(vec3(swell.x, 1.0, swell.y) + vec3(ripples(vPos.xz), 0.0).xzy);
  vec3 mirrorN = normalize(mix(skin.normal, waterN, water));
  // Follow the bounced sight line a little way into the room; where that point lands
  // in the picture from below is what the eye sees here.
  vec3 bounced = reflect(-V, mirrorN);
  bounced.y = max(bounced.y, 0.03);
  vec4 seen = uMirror * vec4(vPos + bounced * 2.2, 1.0);
  vec2 at = seen.xy / seen.w * 0.5 + 0.5;
  float away = pow(1.0 - clamp(dot(mirrorN, V), 0.0, 1.0), 5.0);
  vec3 image = textureLod(tMirror, at, mix(3.4, 0.5, water)).rgb;

  vec3 bottom = stoneColor * mix(1.0, 0.42, water);
  vec3 lamp = water > 0.0
    ? shade(vPos, waterN, V, vec3(0.0), 0.07, 0.03, 1.0) * water
    : vec3(0.0);
  float mirror = mix(film * 0.55 * open, 1.0, water) * (0.03 + 0.97 * away) * 2.1;
  vec3 color = (bottom + lamp) * clearAir(d) + image * min(mirror, 0.9);

  outColor = vec4(color, d);
}
`,X=`// Walls, columns, arches, vaults, tombs, the door.
#include "light"
#include "stone"

layout(location = 0) out vec4 outColor;

void main() {
  vec3 N = normalize(gl_FrontFacing ? vNormal : -vNormal);
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);

  Skin skin = laidFromThreeSides(vPos, N);
#ifdef JOINTS
  addMortar(skin, vec3(0.165, 0.150, 0.122));
#endif
  vec3 albedo = skin.color * vTint.rgb * 2.0;

  // Water climbs up from the floor and runs down from the vault.
  vec2 along = vec2(vPos.x + vPos.z, vPos.y);
  vec4 slow = texture(tMacro, vec2(along.x * 0.11, along.y * 0.13 + vPos.x * 0.2));
  float rising = 1.0 - smoothstep(0.05, 1.35, vPos.y + (slow.r - 0.5) * 2.6);
  float running = smoothstep(0.56, 0.70, texture(tMacro, vec2(along.x * 0.55, along.y * 0.035)).g) * (1.0 - N.y * N.y);
  float wet = clamp((rising * 0.75 + running) * uWet, 0.0, 1.0);
  albedo *= mix(vec3(1.0), vec3(0.50, 0.56, 0.47), wet * 0.9);
  albedo *= 0.72 + 0.56 * slow.a;
  float rough = mix(skin.rough, 0.24, wet * 0.85);

  vec3 color = shade(vPos, skin.normal, toEye / d, albedo, rough, 0.04, vTint.a * skin.open);
  outColor = vec4(color * clearAir(d), d);
}
`,Z=({tile:e,macro:t,bump:n,wet:r})=>({...p,tColor:{value:e.color},tDetail:{value:e.detail},tMacro:{value:t},uTile:{value:e.metres},uBump:{value:n},uWet:{value:r}});function Q(e,t=!1){return new a({glslVersion:i,vertexShader:m,fragmentShader:_(X),uniforms:Z(e),defines:t?{JOINTS:1}:{},side:0})}var $=8,ee=v.range*1.25;function te(e,t,n){let{macro:s,mirror:c}=e,u=M(t,n),{hall:d}=u,f=new r,p=t.bays.map(()=>[]),h=(e,t,n=0)=>{let r=[];return g(e,d.bay,p.length).forEach((e,i)=>{if(e.getIndex()?.count===0)return;let a=new o(e,t);a.matrixAutoUpdate=!1,a.layers.set(n),p[i].push(a),f.add(a),r.push(a)}),r};h(u.stone,Q({tile:e.tile(`limestone`),macro:s,bump:1,wet:.8},!0)),h(u.vault,Q({tile:e.tile(`plaster`),macro:s,bump:1.1,wet:.5})),h(u.lids,Q({tile:e.tile(`marble`),macro:s,bump:.8,wet:.25}));let v=h(u.doors,Q({tile:e.tile(`wood`),macro:s,bump:1,wet:.2})).at(-1),y=!1,b=function(e,t){let n=Array.from({length:$},()=>new l(0,0,.2,0)),r={value:0};return{soles:n,time:r,material:new a({glslVersion:i,vertexShader:m,fragmentShader:_(Y),uniforms:{...Z(e),tMirror:{value:t.texture},uMirror:{value:t.matrix},uTime:r,uSoles:{value:n}},side:0})}}({tile:e.tile(`flag`),macro:s,bump:.9,wet:1},{texture:c.target.texture,matrix:c.matrix});h(u.floor,b.material,1);let x=p.map((e,n)=>t.bays.some(({tomb:e},t)=>Math.abs(t-n)<=2&&e?.candles.some(e=>e.lit)));return{group:f,hall:d,floor:b,candles:u.candles,triangles:u.triangles,reach(e,t){p.forEach((n,r)=>{let i=Math.max(r*d.bay-e,e-(r+1)*d.bay),a=t||x[r]||i<ee||y&&r>=p.length-4;for(let e of n)e.visible=a}),v&&y&&(v.visible=!1)},openExit(e){y=e}}}var ne=class{kit=`crypt`;scene=new c;mirrored=!0;room=1.18;mood={ambient:[.0016,.0021,.0025],haze:.045,far:60};place;candles;dust;exit;constructor(e,t,n){this.place=te(e,t,n),this.candles=new u(this.place.candles,n.fork(`candles`)),this.dust=new h(n.fork(`dust`),Math.min(e.largestPoint,160)),this.exit=new J(this.place.hall.length),this.scene.add(this.place.group,this.candles.group,this.dust.points,this.exit.mesh)}get length(){return this.place.hall.length}get soles(){return this.place.floor.soles}prepare({time:e,flash:t},n){this.place.floor.time.value=e,this.place.openExit(this.exit.open>0),this.exit.shine(),this.place.reach(-n.position.z,t>0),this.candles.burn(e,n.position),this.dust.drift(n,e)}dispose(){}},re=async(t,{recipe:r,lit:i,rng:a})=>{if(!e(r))throw Error(`The crypt has to be told what stands in its bays`);return new ne(t,n(r,i,a.fork(`lights`)),a.fork(`place`))};export{re as make};