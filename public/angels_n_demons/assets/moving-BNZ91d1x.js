import{K as e,N as t,q as n}from"./three.core-CX-HbF2M.js";var r=`// Something solid that hangs, swings or turns, or stands in several places at once.
in vec4 tint;
in vec2 stone;
uniform mat4 uMoves[8];    // where each of them is just now
out vec3 vPos;
out vec3 vNormal;
out vec4 vTint;
out vec2 vStone;
flat out int vWhich;
#ifdef WRAPPED
in vec2 wrap;
out vec2 vWrap;
#endif
#ifdef SKYLIT
in float sky;              // how much of the night comes in to a point, as long as it stays about where it is
out float vSky;
#endif
#ifdef MOONLIT
in float moon;
out float vMoon;
#endif
#ifdef FIRELIT
in vec4 fireA;             // the light of a fire that moves with it
in vec4 fireB;
uniform vec4 uFar[2];
out float vFire;
#endif

void main() {
  mat4 move = uMoves[gl_InstanceID];
  vPos = (move * vec4(position, 1.0)).xyz;
  vNormal = mat3(move) * normal;
  vTint = tint;
  vStone = stone;
  vWhich = gl_InstanceID;
#ifdef WRAPPED
  vWrap = wrap;
#endif
#ifdef SKYLIT
  vSky = sky;
#endif
#ifdef MOONLIT
  vMoon = moon;
#endif
#ifdef FIRELIT
  vFire = dot(fireA * fireA, uFar[0]) + dot(fireB * fireB, uFar[1]);
#endif
  gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.0);
}
`,i=8,a=class{mesh;places;constructor(a,o,s){if(s>i)throw Error(`No more than ${i} of one moving thing`);this.places=Array.from({length:i},()=>new e),o.vertexShader=r,o.uniforms.uMoves={value:this.places};let c=new t;c.setIndex(a.getIndex());for(let[e,t]of Object.entries(a.attributes))c.setAttribute(e,t);c.instanceCount=s,this.mesh=new n(c,o),this.mesh.frustumCulled=!1,this.mesh.matrixAutoUpdate=!1,this.mesh.visible=s>0}};export{a as t};