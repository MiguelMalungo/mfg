import{A as e,N as t,W as n,_n as r,a as i,i as a,k as o,nn as s,q as c,vn as l,yn as u}from"./three.core-CX-HbF2M.js";import{t as d}from"./rng-tb-Lp7GF.js";import{i as f,o as p,r as m}from"./surface.vert-BgNHbX5I.js";import{t as h}from"./glsl-DOh0oPSB.js";import{r as g}from"./light-BKrLYgNe.js";var _=`// Black wood, old iron that was ground at its edges, black feathers with a dull sheen.
#include "light"
in vec3 vPos;
in vec3 vNormal;
in vec4 vTint;
in vec2 vMade;           // iron (from 1 on: how near its edge), feather
in float vThere;
layout(location = 0) out vec4 outColor;

void main() {
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  // A lamp beside the lens would burn out whatever is right before it. It has to stay black, and
  // there it covers half the picture: nothing is worked out that nobody can see.
  float seen = clearAir(d) * clamp(0.055 * (d * d - 0.25), 0.0, 1.0);
  outColor = vec4(0.0, 0.0, 0.0, vThere);
  if (seen <= 0.0) return;
  vec3 V = toEye / d, N = normalize(vNormal);
  float iron = min(vMade.x, 1.0), ground = smoothstep(1.80, 1.97, vMade.x) * smoothstep(0.25, 1.6, d);
  vec3 albedo = vTint.rgb * vTint.rgb * mix(0.9, 0.5, iron) + 0.07 * ground;
  float rough = mix(mix(0.50, 0.60, iron), 0.66, vMade.y);
  // The edge is ground to a slope of its own, and always turns some of it this way.
  N = normalize(N + V * 0.7 * ground);
  outColor.rgb = shade(vPos, N, V, albedo, rough, mix(0.008, 0.030, iron), vTint.a) * seen * vThere;
}
`,v=`// An arrow on its way. While one picture is taken it is in many places, and each of them is seen
// through another spot of the glass: it is smeared, and right before the lens out of focus.
in vec4 tint;
in vec2 made;
uniform vec4 uTrail;     // metres it is seen ahead of where it is, and behind; radians a metre; how far its shaft bends
uniform float uTimes;    // in how many places
out vec3 vPos;
out vec3 vNormal;
out vec4 vTint;
out vec2 vMade;
out float vThere;        // how much of it is seen in this place

void main() {
  float n = float(gl_InstanceID) + 0.5;
  // In even steps of its size in the picture. The nearer it is, the shorter it is seen there.
  float now = distance((modelMatrix * vec4(0.0, 0.0, -BARBS, 1.0)).xyz, cameraPosition);
  float first = max(now - uTrail.x, 0.054), last = max(now + uTrail.y, first + 0.001);
  float z = 1.0 / mix(1.0 / first, 1.0 / last, n / uTimes), back = z - now;
  vThere = 1.0 - exp(-3.6 * z * z / (first * last * uTimes));

  vec3 p = position;
  p.x += uTrail.w * sin(3.14159 * clamp(-p.z / 0.9, 0.0, 1.0));
  float c = cos(uTrail.z * back), s = sin(uTrail.z * back);
  mat2 turn = mat2(c, -s, s, c);
  p.xy = turn * p.xy;
  p.z -= back;
  vec4 world = modelMatrix * vec4(p, 1.0);
  float angle = n * 2.39996;
  vec2 glass = vec2(cos(angle), sin(angle)) * sqrt(fract(n * 0.618034)) * GLASS * smoothstep(1.8, 0.5, z);
  world.xyz += vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]) * glass.x + vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]) * glass.y;
  vPos = world.xyz;
  vNormal = mat3(modelMatrix) * vec3(turn * normal.xy, normal.z);
  vTint = tint;
  vMade = made;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`,y=`in vec2 vAt;
in vec3 vLight;
layout(location = 0) out vec4 outColor;

void main() {
  float r = dot(vAt, vAt);
  if (r > 1.0) discard;
  outColor = vec4(vLight * exp(-r * 5.0) * (1.0 - r), 1.0);
}
`,b=`// The one thing about a black arrow that a torch can show from afar: its iron, now and then.
#include "light"
uniform float uFocal;      // pixels per metre at one metre
uniform vec2 uShine;       // how much its flat side is turned this way, how much is left of the spark
out vec2 vAt;
out vec3 vLight;

void main() {
  vec3 P = (modelMatrix * vec4(0.0, 0.0, -0.03, 1.0)).xyz;
  vec3 to = P - uTorchPos;
  float d = max(length(to), 0.2);
  float wide = 0.0042, seen = max(wide, 1.3 * d / uFocal);
  vec3 light = phoneLight(dot(to / d, uTorchDir), d) * exp(-2.0 * uHaze * d);
  for (int i = 0; i < CANDLES; i++) {
    vec3 f = uCandles[i].xyz - P;
    light += uFlame * uCandles[i].w * 0.12 / (dot(f, f) + 0.1);
  }
  vLight = smoothstep(1.4, 3.5, d) * min(light * uShine.x * uShine.y * 3.2 * (wide * wide) / (seen * seen), vec3(1.6));
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vAt = position.xy;
  gl_Position = projectionMatrix * viewMatrix * vec4(P + (right * position.x + up * position.y) * seen * 1.8, 1.0);
}
`,x=.9,S={tone:[.112,.104,.098]},C={tone:[.21,.205,.205],iron:1},w={tone:[.2,.17,.135]};function T(e=new d(`arrow`)){let t={position:[],normal:[],tint:[],stone:[],made:[]},n=[e.next(),0],r=(e,r,{tone:i,iron:a=0,feather:o=0},{open:s=1,ground:c=[0,0,0,0]}={})=>{for(let l of[0,1,2,0,2,3])t.position.push(...e[l]),t.normal.push(...r[l%r.length]),t.tint.push(...i,s),t.stone.push(...n),t.made.push(a+c[l],o)},o=(e,t,n,i,a,o=1,s=6)=>{let c=(r,a)=>{let c=a/s*2*Math.PI,[l,u,d]=[Math.cos(c),Math.sin(c),n+(i-n)*r/o];return[[l*d,u*d,e+(t-e)*r/o],[l,u,0]]};for(let e=0;e<o;e++)for(let t=0;t<s;t++){let n=[c(e,t),c(e+1,t),c(e+1,t+1),c(e,t+1)];r(n.map(([e])=>e),n.map(([,e])=>e),a)}},s=[[0,2e-4,2e-4],[-.016,.0052,.0017],[-.042,.0115,.0026],[-.064,.0145,.003],[-.054,.0046,.0036]];for(let e=0;e<s.length-1;e++){let[[t,n,i],[a,o,c]]=[s[e],s[e+1]];for(let e of[1,-1])for(let s of[1,-1]){let u=[[e*n,0,t],[e*o,0,a],[0,s*c,a],[0,s*i,t]],d=new l(e*.24,s,.06).normalize().toArray();e*s>0==a<t?r(u,[d],C,{ground:[1,1,0,0]}):r(u.reverse(),[d],C,{ground:[0,0,1,1]})}}o(-.046,-.088,.003,.0054,C),o(-.08,-.9,.0041,.0044,S,7);for(let[e,t]of[[-.088,.022],[-.705,.012],[-.862,.016]])o(e,e-t,.005,.005,w);for(let t=0;t<3;t++){let n=(t+.25)/3*2*Math.PI,i=new l(Math.cos(n),Math.sin(n),0),a=new l(-i.y,i.x,0),o=e=>i.clone().multiplyScalar(.004).setZ(-.718-.142*e/30).toArray(),s={left:0,leans:.8,bent:0,high:1};for(let t=0;t<30;t++){if(s.left--<=0&&(s={left:3+e.int(6),leans:e.range(.62,1.05),bent:e.range(-.0035,.0035),high:e.range(.78,1.04)}),e.chance(.05))continue;let n=e.chance(.09)?e.range(.3,.7):e.range(.93,1.03),c=e=>{let t=e/30,r=.02*Math.min(1,t*2.2+.1)*Math.min(1,(1.12-t)*5)*s.high*n;return i.clone().multiplyScalar(.004+r).addScaledVector(a,s.bent*(r/.02)).setZ(-.718-.142*t-r*s.leans).toArray()},l=[o(t),o(t+1),c(t+.96),c(t)],u=e.range(.085,.125),d={tone:[u,u,u*1.02],feather:1},f=a.clone().addScaledVector(i,.15).normalize();r([...l].reverse(),[f.toArray()],d,{open:.85}),r(l,[f.negate().toArray()],d,{open:.85})}}let c=new i;for(let[e,n]of Object.entries(t))c.setAttribute(e,new a(new Float32Array(n),n.length/(t.position.length/3)));return c}var E=25,D=1.2,O=24,k=64,A=.0024,j=.064,M=.14,N={metres:.55,seconds:.055},P=.024,F=.044;function I(e,t){let n=Math.min(N.metres,t/2),r=1-Math.min(.5,N.seconds*E/t);return e<r?t-(t-n)*e/r:n*((1-e)/(1-r))**2.5}var L=null,R=class{group=new e;trail=new u;shine=new r;at=new l;before=new l;goal=new l;shape=new t;times={value:O};skin;constructor(){let{shape:e}=this;L??=T();for(let[t,n]of Object.entries(L.attributes))e.setAttribute(t,n);this.skin=new s({glslVersion:o,vertexShader:v,fragmentShader:h(_),...p,side:0,uniforms:{...g,uTrail:{value:this.trail},uTimes:this.times},defines:{GLASS:A,BARBS:j}});let t=new c(e,this.skin),n=new i;n.setAttribute(`position`,new a(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),n.setIndex([0,1,2,0,2,3]);let r=new c(n,new s({glslVersion:o,vertexShader:h(b),fragmentShader:y,...f,uniforms:{...g,uFocal:m,uShine:{value:this.shine}}}));for(let e of[t,r])e.frustumCulled=!1,e.renderOrder=7,this.group.add(e)}fly(e,t,r){let{group:i,at:a,before:o,goal:s}=this;s.set(e.z-t.z,0,t.x-e.x).normalize().multiplyScalar(e.x<t.x?-.024:P).add(t),s.y-=F;let c=e.distanceTo(s),l=I(r,c),u=c-l,d=4.905*(c/E)**2,f=(t,n)=>{let r=t/c;n.lerpVectors(e,s,r).y+=d*r*(1-r)};f(u,a),f(u-.1,o);let p=.0044*Math.exp(-u*.1)*Math.sin(u*2.6);i.position.copy(a),o.x+=p,o.y+=p*.5,i.lookAt(a.multiplyScalar(2).sub(o)),i.rotateZ(u*D);let m=I(Math.max(0,r-E/120/c),c)-l;this.times.value=this.shape.instanceCount=l<1.6?k:O,this.skin.blendDstAlpha=l<N.metres?205:201,this.trail.set(M*n.smoothstep(-l,-.05,0),Math.min(Math.max(m,.05),u),D,.016*Math.exp(-u*.08)*Math.cos(u*2.6)),this.shine.set(.22+.78*Math.abs(Math.sin(u*D*2.3+.6))**5,n.clamp((l-2)/1.5,0,1))}};export{R as n,T as r,x as t};