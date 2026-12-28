import{B as e,K as t,Sn as n,j as r,tt as i,z as a}from"./three.core-CX-HbF2M.js";var o={transparent:!0,depthWrite:!1,blending:5,blendEquation:100,blendEquationAlpha:100,blendSrcAlpha:200,blendDstAlpha:201},s={...o,blendSrc:201,blendDst:201},c={...o,blendSrc:201,blendDst:205},l={transparent:!0,depthWrite:!0,blending:5,blendEquation:100,blendEquationAlpha:100,blendSrc:200,blendDst:201,blendSrcAlpha:201,blendDstAlpha:200},u={value:1},d=class{target=new n(4,4,{type:r,generateMipmaps:!0,minFilter:e,magFilter:a});camera=new i;matrix=new t;constructor(){this.camera.matrixAutoUpdate=!1,this.camera.matrixWorldAutoUpdate=!1,this.camera.layers.enable(2)}follow(e){let t=e.matrixWorld.elements;this.camera.matrixWorld.set(-t[0],t[4],t[8],t[12],t[1],-t[5],-t[9],-t[13],-t[2],t[6],t[10],t[14],0,0,0,1),this.camera.matrixWorldInverse.copy(this.camera.matrixWorld).invert(),this.camera.projectionMatrix.copy(e.projectionMatrix),this.camera.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.matrix.multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse)}},f=`in vec4 tint;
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
`;export{l as a,s as i,d as n,c as o,u as r,f as t};