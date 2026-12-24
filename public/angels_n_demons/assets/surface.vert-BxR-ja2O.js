import{B as e,K as t,Sn as n,W as r,j as i,tt as a,vn as o,yn as s,z as c}from"./three.core-CX-HbF2M.js";import{t as l}from"./torch-Df27TcOZ.js";var u={transparent:!0,depthWrite:!1,blending:5,blendEquation:100,blendEquationAlpha:100,blendSrcAlpha:200,blendDstAlpha:201},d={...u,blendSrc:201,blendDst:201},f={...u,blendSrc:201,blendDst:205},p={transparent:!0,depthWrite:!0,blending:5,blendEquation:100,blendEquationAlpha:100,blendSrc:200,blendDst:201,blendSrcAlpha:201,blendDstAlpha:200},m=[1,.46,.13],h=[.74,.88,1],g=e=>1-Math.cos(r.degToRad(e)),_={uTorchPos:{value:new o},uTorchDir:{value:new o(0,0,-1)},uTorch:{value:0},uFlash:{value:0},uBeam:{value:new s(1/g(l.outerDegrees),1/g(l.innerDegrees),l.spill,1/(l.range*1.25))},uCandles:{value:Array.from({length:4},()=>new s)},uFlame:{value:new o(...m)},uFlameAir:{value:1},uDay:{value:new s},uDayColor:{value:new o(...h)},uGlow:{value:new s},uAmbient:{value:new o(.0016,.0021,.0025)},uHaze:{value:.045}},v={value:1},y=class{target=new n(4,4,{type:i,generateMipmaps:!0,minFilter:e,magFilter:c});camera=new a;matrix=new t;constructor(){this.camera.matrixAutoUpdate=!1,this.camera.matrixWorldAutoUpdate=!1,this.camera.layers.enable(2)}follow(e){let t=e.matrixWorld.elements;this.camera.matrixWorld.set(-t[0],t[4],t[8],t[12],t[1],-t[5],-t[9],-t[13],-t[2],t[6],t[10],t[14],0,0,0,1),this.camera.matrixWorldInverse.copy(this.camera.matrixWorld).invert(),this.camera.projectionMatrix.copy(e.projectionMatrix),this.camera.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.matrix.multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse)}},b=`in vec4 tint;
in vec2 stone;
out vec3 vPos;
out vec3 vNormal;
out vec4 vTint;
out vec2 vStone;
void main() {
  vPos = position;
  vNormal = normal;
  vTint = tint;
  vStone = stone;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}
`;export{m as a,p as c,h as i,f as l,y as n,_ as o,v as r,d as s,b as t};