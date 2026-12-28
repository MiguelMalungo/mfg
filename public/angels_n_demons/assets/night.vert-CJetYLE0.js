var e=`// The sky covers the whole picture, behind everything, wherever the camera looks: also from under the ground.
out vec3 vWay;

void main() {
  gl_Position = vec4(position.xy, 1.0, 1.0);
  vec4 seen = inverse(projectionMatrix) * vec4(position.xy, 1.0, 1.0);
  vWay = mat3(inverse(viewMatrix)) * (seen.xyz / seen.w);
}
`;export{e as t};