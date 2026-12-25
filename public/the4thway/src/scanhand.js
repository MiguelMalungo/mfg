import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

/*
 * The player's hand built in code from the scan, for when the modelled arm (assets/arm/arm.glb) cannot be loaded:
 * Sophia's scanned right forearm and hand, closed in a fist around the lantern's ring. Fetched only then, with the
 * two scan files (5 MB) that the game otherwise no longer needs.
 * The forearm bone is lifted out of the skeleton into its own group (origin at the wrist, in the bind pose's axes:
 * forearm along -X, palm facing -Y, thumb toward +Z), the fingers are curled once, and every vertex not skinned to
 * the forearm or hand is discarded in the shader.
 */

/** Bones are prefixed with the file name (rp_nathan_animated_003_walking_hip); strip it. */
const plain = (name) => name.replace(/^rp_[a-z]+_animated_\d+_[a-z]+_/i, '');
const loadFBX = async (url) => {
  // Its own manager: textures are assigned by hand, so the paths baked into the FBX are skipped.
  const manager = new THREE.LoadingManager();
  manager.setURLModifier((u) => (/\.(jpe?g|png|tga)$/i.test(u) ? 'data:image/gif;base64,R0lGODlhAQABAAAAACw=' : u));
  const fbx = await new FBXLoader(manager).loadAsync(url);
  fbx.traverse((o) => (o.name = plain(o.name)));
  return fbx;
};
const _pq = new THREE.Quaternion(), _q = new THREE.Quaternion(), _iq = new THREE.Quaternion();
/** Adds a rotation around a world axis to a bone. */
const bendBone = (bone, axis, angle) => {
  if (!bone || Math.abs(angle) < 1e-4) return;
  bone.parent.getWorldQuaternion(_pq);
  _q.setFromAxisAngle(axis, angle);
  bone.quaternion.premultiply(_iq.copy(_pq).invert().multiply(_q).multiply(_pq));
  bone.updateMatrixWorld(true);
};

/** maps: people.js `maps` (Sophia's are used). */
export const buildHand = async (maps) => {
  const [nathan, sophia] = await Promise.all(['nathan', 'sophia'].map((n) => loadFBX(`./assets/people/${n}/model.fbx`)));
  const v = { src: sophia, maps: maps.sophia };
  const obj = SkeletonUtils.clone(v.src);
  let mesh = null;
  obj.traverse((o) => o.isSkinnedMesh && (mesh = o));
  const bones = {};
  obj.traverse((o) => o.isBone && (bones[o.name] = o));
  obj.updateMatrixWorld(true);
  // per-vertex weight on the forearm and hand bones
  const keepIdx = new Set();
  const handIdx = new Set();
  mesh.skeleton.bones.forEach((b, i) => {
    if (/^(upperarm|lowerarm|hand|thumb|index|middle|ring|pinky)_.*r$/.test(b.name)) keepIdx.add(i);
    if (/^(hand|thumb|index|middle|ring|pinky)_.*r$/.test(b.name)) handIdx.add(i);
  });
  const geo = mesh.geometry.clone();
  const si = geo.attributes.skinIndex;
  const sw = geo.attributes.skinWeight;
  const keep = new Float32Array(si.count);
  const handW = new Float32Array(si.count);
  for (let i = 0; i < si.count; i++)
    for (let c = 0; c < 4; c++) {
      const j = si.getComponent(i, c);
      if (keepIdx.has(j)) keep[i] += sw.getComponent(i, c);
      if (handIdx.has(j)) handW[i] += sw.getComponent(i, c);
    }
  geo.setAttribute('keep', new THREE.BufferAttribute(keep, 1));
  geo.setAttribute('handW', new THREE.BufferAttribute(handW, 1));
  // the arm's top end fades into the dark (dithered) instead of showing a cut: distance from the shoulder joint
  {
    const sk = mesh.skeleton;
    const iSh = sk.bones.findIndex((b) => b.name === 'upperarm_r');
    const sh = new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[iSh].clone().invert()).applyMatrix4(mesh.bindMatrix.clone().invert());
    const pos = geo.attributes.position;
    const fadeA = new Float32Array(pos.count);
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const d = v.fromBufferAttribute(pos, i).distanceTo(sh);
      fadeA[i] = Math.min(1, Math.max(0, (d - 5) / 14));
    }
    geo.setAttribute('fadeA', new THREE.BufferAttribute(fadeA, 1));
  }
  // Kept vertices follow only the arm bones (no pull toward the hidden body), and only triangles
  // whose three corners are kept are drawn, so nothing stretches across the cut.
  for (let i = 0; i < si.count; i++) {
    if (keep[i] < 0.5) continue;
    let sum = 0;
    for (let c = 0; c < 4; c++) {
      if (!keepIdx.has(si.getComponent(i, c))) sw.setComponent(i, c, 0);
      sum += sw.getComponent(i, c);
    }
    for (let c = 0; c < 4; c++) sw.setComponent(i, c, sw.getComponent(i, c) / sum);
  }
  sw.needsUpdate = true;
  const tri = [];
  const src = geo.index ? geo.index.array : null;
  const nTri = (src ? src.length : si.count) / 3;
  for (let t = 0; t < nTri; t++) {
    const a = src ? src[t * 3] : t * 3;
    const b = src ? src[t * 3 + 1] : t * 3 + 1;
    const c = src ? src[t * 3 + 2] : t * 3 + 2;
    if (keep[a] >= 0.5 && keep[b] >= 0.5 && keep[c] >= 0.5) tri.push(a, b, c);
  }
  geo.setIndex(tri);
  mesh.geometry = geo;
  const mat = new THREE.MeshStandardMaterial({ map: v.maps.dif, normalMap: v.maps.norm, roughnessMap: v.maps.rough, roughness: 1, metalness: 0 });
  // a dark wool coat sleeve over the arm, ending just above the wrist; skin stays on the hand
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float keep; attribute float handW; attribute float fadeA; varying float vKeep; varying float vSleeve; varying vec3 vObj; varying float vFadeA;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vKeep = keep;
        vFadeA = fadeA;
        vSleeve = 1.0 - smoothstep(0.1, 0.45, handW);
        vObj = position;
        // the cloth stands off the skin (geometry is in centimetres)
        // a loose sleeve: it stands well off the arm, in soft folds, and widens toward the cuff
        float cuff = smoothstep(0.0, 0.12, handW) * (1.0 - smoothstep(0.12, 0.4, handW));
        transformed += normal * (vSleeve * (3.4 + 1.3 * sin(position.x * 0.7 + position.y * 0.35) + 0.8 * sin(position.y * 1.7 + position.z)) + cuff * 2.6);`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vKeep; varying float vSleeve; varying vec3 vObj; varying float vFadeA;\nfloat hh(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n if (vKeep < 0.5) discard;\n if (vFadeA < hh(floor(gl_FragCoord.xy))) discard;')
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        // skin by lantern and firelight: keep it flesh, not red (the scan's own colour is strong)
        diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), diffuseColor.rgb, 0.62) * vec3(0.94, 1.0, 1.04);
        // a heavy dark wool sleeve in herringbone, as in the key art: soft folds, a woven pattern up close
        float fold = 0.5 + 0.5 * sin(vObj.x * 0.6 + sin(vObj.y * 0.3 + vObj.z * 0.2) * 2.0);
        vec2 wv = vec2(vObj.x + vObj.z * 0.6, vObj.y) * 5.0;
        float colm = floor(wv.x * 0.5);
        float dirn = mod(colm, 2.0) * 2.0 - 1.0;
        float weave = step(0.5, fract(wv.y * 1.6 + dirn * wv.x * 1.6));
        vec3 linen = mix(vec3(0.028, 0.027, 0.03), vec3(0.085, 0.078, 0.072), weave) * (0.7 + 0.5 * fold);
        diffuseColor.rgb = mix(diffuseColor.rgb, linen, vSleeve);`,
      )
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, 0.95, vSleeve);')
      .replace(
        '#include <opaque_fragment>',
        `// the flame is a hand's width away: roll off the hot spots instead of clipping
        outgoingLight = outgoingLight / (1.0 + outgoingLight * 0.9);
        #include <opaque_fragment>`,
      );
  };
  mat.customProgramCacheKey = () => 'hand-v6';
  mesh.material = mat;
  mesh.frustumCulled = false;
  mesh.castShadow = mesh.receiveShadow = false;

  const root = new THREE.Group();
  // The whole arm from the shoulder joint; the cut at the shoulder stays off-screen.
  // Each scan rests differently (Nathan in a T-pose; Sophia with a bent elbow and curled fingers),
  // so first give the arm Nathan's straight rest pose: both share Renderpeople's skeleton layout.
  const ref = {};
  const refSrc = nathan;
  refSrc.updateMatrixWorld(true);
  refSrc.traverse((o) => o.isBone && (ref[o.name] = o));
  for (const [n, b] of Object.entries(bones)) if (/^(upperarm_twist|lowerarm|hand|thumb|index|middle|ring|pinky)_.*r$/.test(n) && ref[n]) b.quaternion.copy(ref[n].quaternion);
  const fore = bones.upperarm_r;
  root.add(fore);
  fore.position.set(0, 0, 0);
  fore.quaternion.copy(ref.upperarm_r.getWorldQuaternion(new THREE.Quaternion()));
  root.updateMatrixWorld(true);
  // then turn it so the forearm runs along -X and the thumb side faces +Z (the frame posing assumes),
  // with the wrist at the origin
  const wp = (n) => root.worldToLocal(bones[n].getWorldPosition(new THREE.Vector3()));
  const wrist = wp('hand_r');
  const fDir = wrist.clone().sub(wp('lowerarm_r')).normalize();
  const tDir = wp('thumb_01_r').sub(wp('pinky_01_r'));
  tDir.addScaledVector(fDir, -tDir.dot(fDir)).normalize();
  const basis = (e1, e3) => new THREE.Matrix4().makeBasis(e1, e3.clone().cross(e1), e3);
  const align = new THREE.Quaternion().setFromRotationMatrix(
    basis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, 1)).multiply(basis(fDir, tDir).invert()),
  );
  fore.position.copy(wrist).negate().applyQuaternion(align);
  fore.quaternion.premultiply(align);
  root.scale.setScalar(0.01); // centimetres → metres
  // the rest of the body collapses to a point out of sight (its vertices are discarded anyway)
  obj.scale.setScalar(1e-4);
  obj.position.set(0, -1, 1);
  root.add(obj);

  const rest = new Map();
  fore.traverse((b) => rest.set(b, b.quaternion.clone()));
  const _rq = new THREE.Quaternion();
  const bend = (name, axis, ang) => {
    root.updateMatrixWorld(true);
    bendBone(bones[name], new THREE.Vector3(...axis).applyQuaternion(root.getWorldQuaternion(_rq)), ang);
  };
  const Z = [0, 0, 1];
  const X = [1, 0, 0];
  const Y = [0, 1, 0];
  /** Closes the hand into a grip. Angles in radians; tune live with __g.hand.pose({...}). */
  const P = { mcp: 1.25, pip: 1.45, dip: 0.75, spread: 0.06, t1x: -0.5, t1y: 0.25, t2: -0.55, t3: -0.6, wristUp: 0.12, elbow: 0.2 };
  const pose = (o = {}) => {
    Object.assign(P, o);
    for (const [b, q] of rest) b.quaternion.copy(q);
    bend('lowerarm_r', Y, -P.elbow);
    bend('hand_r', Z, -P.wristUp);
    ['index', 'middle', 'ring', 'pinky'].forEach((f, i) => {
      const k = 1 + i * 0.06; // the outer fingers close a little more
      bend(`${f}_01_r`, Y, (i - 1.5) * -P.spread);
      bend(`${f}_01_r`, Z, P.mcp * k);
      bend(`${f}_02_r`, Z, P.pip);
      bend(`${f}_03_r`, Z, P.dip);
    });
    bend('thumb_01_r', X, P.t1x);
    bend('thumb_01_r', Y, P.t1y);
    bend('thumb_02_r', X, P.t2);
    bend('thumb_03_r', X, P.t3);
  };
  // where the ring's bar sits inside the fist (root frame, cm): the centre of the curled middle finger
  const grip = new THREE.Vector3();
  const measureGrip = () => {
    const saveQ = root.quaternion.clone();
    const saveP = root.position.clone();
    const parent = root.parent;
    parent?.remove(root);
    root.quaternion.identity();
    root.position.set(0, 0, 0);
    root.updateMatrixWorld(true);
    grip.set(0, 0, 0);
    const v3 = new THREE.Vector3();
    for (const n of ['middle_01_r', 'middle_02_r', 'middle_03_r', 'middle_end_r', 'ring_02_r', 'index_02_r']) grip.add(bones[n].getWorldPosition(v3));
    grip.multiplyScalar(1 / 6 / 0.01);
    root.quaternion.copy(saveQ);
    root.position.copy(saveP);
    parent?.add(root);
  };
  pose();
  measureGrip();
  /**
   * Places the fist so the grip lands on `at` (lantern space), with the forearm running back toward `elbowDir`.
   */
  const place = (at, elbowDir) => {
    const x = elbowDir.clone().normalize();
    const z = x.clone().cross(new THREE.Vector3(0, 1, 0)).normalize();
    const y = z.clone().cross(x);
    root.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    root.position.copy(at).sub(grip.clone().multiplyScalar(0.01).applyQuaternion(root.quaternion));
  };
  return { root, pose, place, grip, P, measureGrip };
};
