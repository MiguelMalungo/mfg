import{$ as e,$t as t,A as n,An as r,B as i,C as a,Cn as o,D as s,Dn as c,E as l,En as u,Fn as d,G as f,H as p,Ht as m,J as h,Jt as g,K as _,Kt as v,M as y,Mn as b,N as x,Nn as S,O as ee,On as C,Pn as w,Q as T,R as E,Sn as te,T as ne,Tn as re,U as D,Ut as ie,V as O,W as k,Wt as ae,X as oe,Y as A,Z as se,_ as j,_n as ce,a as le,an as ue,at as M,b as de,cn as fe,d as pe,dn as me,dt as he,en as ge,et as _e,f as et,ft as tt,g as nt,gn as rt,h as it,hn as at,i as ot,j as st,jn as ct,k as lt,kn as ut,l as dt,ln as ft,m as pt,mn as mt,n as ht,nn as gt,nt as _t,on as en,p as tn,pn as nn,q as rn,qt as an,r as on,rt as sn,sn as cn,st as ln,tt as un,u as dn,v as fn,vn as pn,w as mn,wn as N,xn as hn,y as gn,yn as _n,z as P}from"./three.core-CX-HbF2M.js";import{d as er,l as F,u as tr}from"./phone-DwpcXNSG.js";import{t as I}from"./rng-tb-Lp7GF.js";import{a as L,i as R,o as nr,r as rr,s as ir,t as ar,u as or}from"./settings-page-DwGowfx0.js";import{A as sr,O as cr,S as lr,_ as ur,a as dr,c as fr,i as pr,j as mr,k as hr,o as gr,p as _r,s as ei,w as ti,x as ni}from"./traits-CeBDRXu1.js";import{r as ri,t as ii}from"./low-mist-SSo9rf58.js";import{n as ai,o as oi,r as si}from"./surface.vert-BgNHbX5I.js";import{t as ci}from"./ease-WNsE76jG.js";import{n as li,t as ui}from"./glsl-DOh0oPSB.js";import{n as di,r as fi,t as pi}from"./light-BKrLYgNe.js";import{t as mi}from"./quad.vert-DwOObcSm.js";import{n as hi}from"./quad-0J2MwVou.js";import{i as gi,r as _i,t as ea}from"./glide-jJA0aBE3.js";import{n as ta}from"./squeeze-DI0YX0V_.js";import{i as na,n as ra,r as ia}from"./settings-CvjnsLCw.js";function aa(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function oa(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let a=n.array,o=n.updateRanges;if(e.bindBuffer(r,t),o.length===0)e.bufferSubData(r,0,a);else{o.sort(i);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(r,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var z={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},sa=class extends te{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new pt(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new on(5,5,5),i=new gt({name:`CubemapFromEquirect`,uniforms:N(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new rn(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=P),new et(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},ca=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new et(1,10,null),this._boxMesh=new rn(new on(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=fa(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=da(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=fa(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=da(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function la(e,t,n){return new sa(e,{minFilter:i,generateMipmaps:t,type:st,colorSpace:p,depthBuffer:n})}function ua(e,t,n){return new gt({name:e,uniforms:t,vertexShader:z.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function da(e){return ua(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function fa(e){return ua(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var pa=256,ma=256,ha=512,ga=class{constructor(e){this._cubeMapGenerator=new ca(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(C(6/i),16),pa),o=Math.min(2*a,ma),s=2/o,c=2/a,l=Math.max(Math.sqrt(Math.max(i*i-c*c/3-s*s/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=la(a,!1,!1),n.texture.minFilter=P);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=_a());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(l*l),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*l/s):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(C(n),ma),ha);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=la(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function _a(){return ua(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var B={common:{diffuse:{value:new dn(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new f},alphaMap:{value:null},alphaMapTransform:{value:new f},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new f}},envmap:{envMap:{value:null},envMapRotation:{value:new f},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new f}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new f}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new f},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new f},normalScale:{value:new ce(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new f},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new f}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new f}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new f}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new dn(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new dn(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new f},alphaTest:{value:0},uvTransform:{value:new f}},sprite:{diffuse:{value:new dn(0xffffff)},opacity:{value:1},center:{value:new ce(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new f},alphaMap:{value:null},alphaMapTransform:{value:new f},alphaTest:{value:0}}},eo={basic:{uniforms:b([B.common,B.specularmap,B.envmap,B.aomap,B.lightmap,B.fog]),vertexShader:z.meshbasic_vert,fragmentShader:z.meshbasic_frag},lambert:{uniforms:b([B.common,B.specularmap,B.envmap,B.aomap,B.lightmap,B.emissivemap,B.bumpmap,B.normalmap,B.displacementmap,B.fog,B.lights,{emissive:{value:new dn(0)},envMapIntensity:{value:1}}]),vertexShader:z.meshlambert_vert,fragmentShader:z.meshlambert_frag},phong:{uniforms:b([B.common,B.specularmap,B.envmap,B.aomap,B.lightmap,B.emissivemap,B.bumpmap,B.normalmap,B.displacementmap,B.fog,B.lights,{emissive:{value:new dn(0)},specular:{value:new dn(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:z.meshphong_vert,fragmentShader:z.meshphong_frag},standard:{uniforms:b([B.common,B.envmap,B.aomap,B.lightmap,B.emissivemap,B.bumpmap,B.normalmap,B.displacementmap,B.roughnessmap,B.metalnessmap,B.fog,B.lights,{emissive:{value:new dn(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:z.meshphysical_vert,fragmentShader:z.meshphysical_frag},toon:{uniforms:b([B.common,B.aomap,B.lightmap,B.emissivemap,B.bumpmap,B.normalmap,B.displacementmap,B.gradientmap,B.fog,B.lights,{emissive:{value:new dn(0)}}]),vertexShader:z.meshtoon_vert,fragmentShader:z.meshtoon_frag},matcap:{uniforms:b([B.common,B.bumpmap,B.normalmap,B.displacementmap,B.fog,{matcap:{value:null}}]),vertexShader:z.meshmatcap_vert,fragmentShader:z.meshmatcap_frag},points:{uniforms:b([B.points,B.fog]),vertexShader:z.points_vert,fragmentShader:z.points_frag},dashed:{uniforms:b([B.common,B.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:z.linedashed_vert,fragmentShader:z.linedashed_frag},depth:{uniforms:b([B.common,B.displacementmap]),vertexShader:z.depth_vert,fragmentShader:z.depth_frag},normal:{uniforms:b([B.common,B.bumpmap,B.normalmap,B.displacementmap,{opacity:{value:1}}]),vertexShader:z.meshnormal_vert,fragmentShader:z.meshnormal_frag},sprite:{uniforms:b([B.sprite,B.fog]),vertexShader:z.sprite_vert,fragmentShader:z.sprite_frag},background:{uniforms:{uvTransform:{value:new f},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:z.background_vert,fragmentShader:z.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new f}},vertexShader:z.backgroundCube_vert,fragmentShader:z.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:z.cube_vert,fragmentShader:z.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:z.equirect_vert,fragmentShader:z.equirect_frag},distance:{uniforms:b([B.common,B.displacementmap,{referencePosition:{value:new pn},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:z.distance_vert,fragmentShader:z.distance_frag},shadow:{uniforms:b([B.lights,B.fog,{color:{value:new dn(0)},opacity:{value:1}}]),vertexShader:z.shadow_vert,fragmentShader:z.shadow_frag}};eo.physical={uniforms:b([eo.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new f},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new f},clearcoatNormalScale:{value:new ce(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new f},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new f},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new f},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new f},sheen:{value:0},sheenColor:{value:new dn(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new f},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new f},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new f},transmissionSamplerSize:{value:new ce},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new f},attenuationDistance:{value:0},attenuationColor:{value:new dn(0)},specularColor:{value:new dn(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new f},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new f},anisotropyVector:{value:new ce},anisotropyMap:{value:null},anisotropyMapTransform:{value:new f}}]),vertexShader:z.meshphysical_vert,fragmentShader:z.meshphysical_frag};var to={r:0,b:0,g:0},no=new _,ro=new f;ro.set(-1,0,0,0,1,0,0,0,1);function io(e,t,n,i,a,o){let s=new dn(0),c=a===!0?0:1,l,u,d=null,f=0,p=null,m=new WeakMap,h=null;function g(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=n.mapping;n=(r===301||r===302||r===303||r===304)&&e.backgroundBlurriness>0&&n.isPMREMTexture===!1?_(e):t.get(n)}return n}function _(t){let n=t.background,r=m.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},m.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;h===null&&(h=new ga(e)),r.renderTarget=h.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}function v(t,i){t.getRGB(to,r(e)),n.buffers.color.setClear(to.r,to.g,to.b,i,o)}return{getClearColor:function(){return s},setClearColor:function(e,t=1){s.set(e),c=t,v(s,c)},getClearAlpha:function(){return c},setClearAlpha:function(e){c=e,v(s,c)},render:function(t){let r=!1,i=g(t);i===null?v(s,c):i&&i.isColor&&(v(i,1),r=!0);let a=e.xr.getEnvironmentBlendMode();a===`additive`?n.buffers.color.setClear(0,0,0,1,o):a===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,o),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let r=g(n);r&&r.isCubeTexture?(u===void 0&&(u=new rn(new on(1,1,1),new gt({name:`BackgroundCubeMaterial`,uniforms:N(eo.backgroundCube.uniforms),vertexShader:eo.backgroundCube.vertexShader,fragmentShader:eo.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute(`normal`),u.geometry.deleteAttribute(`uv`),u.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(u)),u.material.uniforms.envMap.value=r,u.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(no.makeRotationFromEuler(n.backgroundRotation)).transpose(),r.isRenderTargetTexture===!1&&u.material.uniforms.backgroundRotation.value.premultiply(ro),u.material.toneMapped=pe.getTransfer(r.colorSpace)!==ge,(d!==r||f!==r.version||p!==e.toneMapping)&&(u.material.needsUpdate=!0,d=r,f=r.version,p=e.toneMapping),u.layers.enableAll(),t.unshift(u,u.geometry,u.material,0,0,null)):r&&r.isTexture&&(l===void 0&&(l=new rn(new sn(2,2),new gt({name:`BackgroundMaterial`,uniforms:N(eo.background.uniforms),vertexShader:eo.background.vertexShader,fragmentShader:eo.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=r,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.toneMapped=pe.getTransfer(r.colorSpace)!==ge,r.matrixAutoUpdate===!0&&r.updateMatrix(),l.material.uniforms.uvTransform.value.copy(r.matrix),(d!==r||f!==r.version||p!==e.toneMapping)&&(l.material.needsUpdate=!0,d=r,f=r.version,p=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null))},dispose:function(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),m=new WeakMap,h!==null&&(h.dispose(),h=null)}}}function ao(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,l=s[c];l===void 0&&(l={},s[c]=l);let d=l[i.id];d===void 0&&(d={},l[i.id]=d);let f=d[o];return f===void 0&&(f=u(e.createVertexArray()),d[o]=f),f}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(n,c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function oo(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function so(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(w(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&w(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&w(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function co(e){let t=this,n=null,r=0,i=!1,a=!1,o=new _t,s=new f,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var lo=256,uo=3,fo=20,po=256,mo=16,ho=3,go=new pn,_o=new dn,es=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new ca(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=go}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(_o));let h=new et(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(lo,C(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?lo:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=la(e,!1,!1),n=Math.log2(e)-uo;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=la(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=ts(),this._integrationMaterial=ns());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/mo);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-ho)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(po*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=rs());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function ts(){return ua(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${po}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function ns(){return ua(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:mo}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function rs(){return ua(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${fo}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function is(e){let t=new WeakMap,n=new WeakMap,r=null;function i(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return o(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new sa(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,c),o(i.texture,n.mapping)}return null}}}return n}function a(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new es(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||o&&c&&s(c)?(r===null&&(r=new es(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,l),i.texture):null}}}return t}function o(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function s(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function c(e){let n=e.target;n.removeEventListener(`dispose`,c);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function l(e){let t=e.target;t.removeEventListener(`dispose`,l);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(e,t=!1){return e==null?null:t?a(e):i(e)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function as(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&d(`WebGLRenderer: `+e+` extension not supported.`),t}}}function os(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?cn:en)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function ss(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function cs(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:c(`WebGLInfo: Unknown draw mode:`,r)}}}}function ls(e,t,n){let r=new WeakMap,i=new _n;return{update:function(a,o,s){let c=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=u===void 0?0:u.length,f=r.get(o);if(f===void 0||f.count!==d){f!==void 0&&f.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],u=o.morphAttributes.color||[],p=0;e===!0&&(p=1),n===!0&&(p=2),a===!0&&(p=3);let m=o.attributes.position.count*p,h=1;m>t.maxTextureSize&&(h=Math.ceil(m/t.maxTextureSize),m=t.maxTextureSize);let g=new Float32Array(m*h*4*d),_=new nt(g,m,h,d);_.type=l,_.needsUpdate=!0;let v=p*4;for(let t=0;t<d;t++){let r=s[t],o=c[t],l=u[t],d=m*h*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),g[d+s+0]=i.x,g[d+s+1]=i.y,g[d+s+2]=i.z,g[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),g[d+s+4]=i.x,g[d+s+5]=i.y,g[d+s+6]=i.z,g[d+s+7]=0),a===!0&&(i.fromBufferAttribute(l,t),g[d+s+8]=i.x,g[d+s+9]=i.y,g[d+s+10]=i.z,g[d+s+11]=l.itemSize===4?i.w:1)}}f={count:d,texture:_,size:new ce(m,h)},r.set(o,f);function y(){_.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,f.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,f.size)}}}function us(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var ds={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function fs(e,t,n,r,i,a){let o=new te(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new le;u.setAttribute(`position`,new ne([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new ne([0,2,0,0,2,0],2));let d=new ae({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new rn(u,d),p=new _e(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1,x=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new te(t,n,{type:st,depthBuffer:!1,stencilBuffer:!1}),c=new te(t,n,{type:st,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new de(t,n),a===!0&&(l.format=gn,l.type=me)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e){e.toneMapping=_,g=!0;let t=performance.now(),n=(t-x)/1e3;x=t;let r=o,i=s;for(let t=0;t<y.length;t++){let a=y[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},pe.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=ds[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var ps=new ue,ms=new de(1,1),hs=new tn(1),gs=new nt,_s=new it,ec=new pt,tc=[],nc=[],rc=new Float32Array(16),ic=new Float32Array(9),ac=new Float32Array(4);function oc(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=tc[i];if(a===void 0&&(a=new Float32Array(i),tc[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function sc(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function cc(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function lc(e,t){let n=nc[t];n===void 0&&(n=new Int32Array(t),nc[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function uc(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function dc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(sc(n,t))return;e.uniform2fv(this.addr,t),cc(n,t)}}function fc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(sc(n,t))return;e.uniform3fv(this.addr,t),cc(n,t)}}function pc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(sc(n,t))return;e.uniform4fv(this.addr,t),cc(n,t)}}function mc(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(sc(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),cc(n,t)}else{if(sc(n,r))return;ac.set(r),e.uniformMatrix2fv(this.addr,!1,ac),cc(n,r)}}function hc(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(sc(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),cc(n,t)}else{if(sc(n,r))return;ic.set(r),e.uniformMatrix3fv(this.addr,!1,ic),cc(n,r)}}function gc(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(sc(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),cc(n,t)}else{if(sc(n,r))return;rc.set(r),e.uniformMatrix4fv(this.addr,!1,rc),cc(n,r)}}function _c(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function el(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(sc(n,t))return;e.uniform2iv(this.addr,t),cc(n,t)}}function tl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(sc(n,t))return;e.uniform3iv(this.addr,t),cc(n,t)}}function nl(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(sc(n,t))return;e.uniform4iv(this.addr,t),cc(n,t)}}function rl(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function il(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(sc(n,t))return;e.uniform2uiv(this.addr,t),cc(n,t)}}function al(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(sc(n,t))return;e.uniform3uiv(this.addr,t),cc(n,t)}}function ol(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(sc(n,t))return;e.uniform4uiv(this.addr,t),cc(n,t)}}function sl(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function cl(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?sl(ms):ps,n.setTexture2D(t||a,i)}function ll(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||_s,i)}function ul(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?sl(hs):ec,n.setTextureCube(t||a,i)}function dl(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||gs,i)}function fl(e){switch(e){case 5126:return uc;case 35664:return dc;case 35665:return fc;case 35666:return pc;case 35674:return mc;case 35675:return hc;case 35676:return gc;case 5124:case 35670:return _c;case 35667:case 35671:return el;case 35668:case 35672:return tl;case 35669:case 35673:return nl;case 5125:return rl;case 36294:return il;case 36295:return al;case 36296:return ol;case 35678:case 36198:case 36298:case 36306:case 35682:return cl;case 35679:case 36299:case 36307:return ll;case 35680:case 36300:case 36308:case 36293:return ul;case 36289:case 36303:case 36311:case 36292:return dl}}function pl(e,t){e.uniform1fv(this.addr,t)}function ml(e,t){let n=oc(t,this.size,2);e.uniform2fv(this.addr,n)}function hl(e,t){let n=oc(t,this.size,3);e.uniform3fv(this.addr,n)}function gl(e,t){let n=oc(t,this.size,4);e.uniform4fv(this.addr,n)}function _l(e,t){let n=oc(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function eu(e,t){let n=oc(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function tu(e,t){let n=oc(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function nu(e,t){e.uniform1iv(this.addr,t)}function ru(e,t){e.uniform2iv(this.addr,t)}function iu(e,t){e.uniform3iv(this.addr,t)}function au(e,t){e.uniform4iv(this.addr,t)}function ou(e,t){e.uniform1uiv(this.addr,t)}function su(e,t){e.uniform2uiv(this.addr,t)}function cu(e,t){e.uniform3uiv(this.addr,t)}function lu(e,t){e.uniform4uiv(this.addr,t)}function uu(e,t,n){let r=this.cache,i=t.length,a=lc(n,i),o;sc(r,a)||(e.uniform1iv(this.addr,a),cc(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?sl(ms):ps;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function du(e,t,n){let r=this.cache,i=t.length,a=lc(n,i);sc(r,a)||(e.uniform1iv(this.addr,a),cc(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||_s,a[e])}function fu(e,t,n){let r=this.cache,i=t.length,a=lc(n,i),o;sc(r,a)||(e.uniform1iv(this.addr,a),cc(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?sl(hs):ec;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function pu(e,t,n){let r=this.cache,i=t.length,a=lc(n,i);sc(r,a)||(e.uniform1iv(this.addr,a),cc(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||gs,a[e])}function mu(e){switch(e){case 5126:return pl;case 35664:return ml;case 35665:return hl;case 35666:return gl;case 35674:return _l;case 35675:return eu;case 35676:return tu;case 5124:case 35670:return nu;case 35667:case 35671:return ru;case 35668:case 35672:return iu;case 35669:case 35673:return au;case 5125:return ou;case 36294:return su;case 36295:return cu;case 36296:return lu;case 35678:case 36198:case 36298:case 36306:case 35682:return uu;case 35679:case 36299:case 36307:return du;case 35680:case 36300:case 36308:case 36293:return fu;case 36289:case 36303:case 36311:case 36292:return pu}}var hu=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=fl(t.type)}},gu=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=mu(t.type)}},_u=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},ed=/(\w+)(\])?(\[|\.)?/g;function td(e,t){e.seq.push(t),e.map[t.id]=t}function nd(e,t,n){let r=e.name,i=r.length;for(ed.lastIndex=0;;){let a=ed.exec(r),o=ed.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){td(n,l===void 0?new hu(s,e,t):new gu(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new _u(s),td(n,e)),n=e}}}var rd=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);nd(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function id(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var ad=37297,od=0;function sd(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var cd=new f;function ld(e){pe._getMatrix(cd,pe.workingColorSpace,e);let t=`mat3( ${cd.elements.map(e=>e.toFixed(4))} )`;switch(pe.getTransfer(e)){case D:return[t,`LinearTransferOETF`];case ge:return[t,`sRGBTransferOETF`];default:return w(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function ud(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+sd(e.getShaderSource(t),r)}return i}var dd={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},fd=new pn;function pd(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function md(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function hd(e){return e!==``}function gd(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function _d(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var ef=/^[ \t]*#include +<([\w\d./]+)>/gm;function tf(e){return e.replace(ef,nf)}function nf(e,t){let n=z[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return tf(n)}var rf=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function af(e){return e.replace(rf,of)}function of(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function sf(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var cf={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},lf={302:`ENVMAP_MODE_REFRACTION`},uf={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function df(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,l=function(e){return cf[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),u=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,d=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:lf[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,f=n.envMap===!1?`ENVMAP_BLENDING_NONE`:uf[n.combine]||`ENVMAP_BLENDING_NONE`,p=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(hd).join(`
`),m=pd(a),h=i.createProgram(),g,_,v=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(hd).join(`
`)).length>0&&(g+=`
`),(_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(hd).join(`
`)).length>0&&(_+=`
`)):(g=[sf(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+d:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(hd).join(`
`),_=[sf(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMap?`#define `+f:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:z.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=dd[t];return n===void 0?(w(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,z.colorspace_pars_fragment,function(e,t){let n=ld(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(pe.getLuminanceCoefficients(fd),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${fd.x.toFixed(4)}, ${fd.y.toFixed(4)}, ${fd.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(hd).join(`
`)),o=tf(o),o=gd(o,n),o=_d(o,n),s=tf(s),s=gd(s,n),s=_d(s,n),o=af(o),s=af(s),n.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[p,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+g,_=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+_);let y=v+g+o,b=v+_+s,x=id(i,i.VERTEX_SHADER,y),S=id(i,i.FRAGMENT_SHADER,b);i.attachShader(h,x),i.attachShader(h,S),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(h,0,`position`):i.bindAttribLocation(h,0,n.index0AttributeName),i.linkProgram(h);function ee(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(h)||``,r=i.getShaderInfoLog(x)||``,a=i.getShaderInfoLog(S)||``,o=n.trim(),s=r.trim(),l=a.trim(),u=!0,d=!0;if(i.getProgramParameter(h,i.LINK_STATUS)===!1){if(u=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,h,x,S);else{let e=ud(i,x,`vertex`),n=ud(i,S,`fragment`);c(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(h,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||l===``)&&(d=!1):w(`WebGLProgram: Program Info Log:`,o);d&&(t.diagnostics={runnable:u,programLog:o,vertexShader:{log:s,prefix:g},fragmentShader:{log:l,prefix:_}})}i.deleteShader(x),i.deleteShader(S),C=new rd(i,h),T=md(i,h)}let C;this.getUniforms=function(){return C===void 0&&ee(this),C};let T;this.getAttributes=function(){return T===void 0&&ee(this),T};let E=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=i.getProgramParameter(h,ad)),E},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(h),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=od++,this.cacheKey=t,this.usedTimes=1,this.program=h,this.vertexShader=x,this.fragmentShader=S,this}var ff=0,pf=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new mf(e),t.set(e,n)),n}},mf=class{constructor(e){this.id=ff++,this.code=e,this.usedTimes=0}};function hf(e,t,n,r,i,a){let o=new E,s=new pf,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function h(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],ee=r.precision;i.precision!==null&&(ee=r.getMaxPrecision(i.precision))!==i.precision&&w(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,ee,`instead.`);let C=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=C===void 0?0:C.length,E=0,te,ne,re,D;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=eo[S];te=e.vertexShader,ne=e.fragmentShader}else{te=i.vertexShader,ne=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),re=e.id,D=t.id}let ie=e.getRenderTarget(),O=e.state.buffers.depth.getReversed(),k=m.isInstancedMesh===!0,ae=m.isBatchedMesh===!0,oe=!!i.map,A=!!i.matcap,se=!!x,j=se&&x.isPMREMTexture===!0,ce=!!i.aoMap,le=!!i.lightMap,ue=!!i.bumpMap&&i.wireframe===!1,M=!!i.normalMap,de=!!i.displacementMap,fe=!!i.emissiveMap,me=!!i.metalnessMap,he=!!i.roughnessMap,ge=i.anisotropy>0,_e=i.clearcoat>0,et=i.diffuseRoughness>0,tt=i.dispersion>0,nt=i.retroreflectivity>0,rt=i.iridescence>0,it=i.sheen>0,at=i.transmission>0,ot=ge&&!!i.anisotropyMap,st=_e&&!!i.clearcoatMap,ct=_e&&!!i.clearcoatNormalMap,lt=_e&&!!i.clearcoatRoughnessMap,ut=et&&!!i.diffuseRoughnessMap,dt=rt&&!!i.iridescenceMap,ft=rt&&!!i.iridescenceThicknessMap,pt=it&&!!i.sheenColorMap,mt=it&&!!i.sheenRoughnessMap,ht=!!i.specularMap,gt=!!i.specularColorMap,_t=!!i.specularIntensityMap,en=at&&!!i.transmissionMap,tn=at&&!!i.thicknessMap,nn=!!i.gradientMap,rn=!!i.alphaMap,an=i.alphaTest>0,on=!!i.alphaHash,sn=!!i.extensions,cn=0;i.toneMapped&&(ie===null||ie.isXRRenderTarget===!0)&&(cn=e.toneMapping);let ln=j?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,un={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:te,fragmentShader:ne,defines:i.defines,customVertexShaderID:re,customFragmentShaderID:D,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:ee,batching:ae,batchingColor:ae&&m._colorsTexture!==null,instancing:k,instancingColor:k&&m.instanceColor!==null,instancingMorph:k&&m.morphTexture!==null,outputColorSpace:ie===null?e.outputColorSpace:ie.isXRRenderTarget===!0?ie.texture.colorSpace:pe.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:oe,matcap:A,envMap:se,envMapMode:se&&x.mapping,envMapPMREM:j,envMapMaxLod:j?ln.length-1:null,envMapSize:j?ln[0].width:null,aoMap:ce,lightMap:le,bumpMap:ue,normalMap:M,displacementMap:de,emissiveMap:fe,normalMapObjectSpace:M&&i.normalMapType===1,normalMapTangentSpace:M&&i.normalMapType===0,packedNormalMap:M&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:me,roughnessMap:he,anisotropy:ge,anisotropyMap:ot,clearcoat:_e,clearcoatMap:st,clearcoatNormalMap:ct,clearcoatRoughnessMap:lt,diffuseRoughness:et,diffuseRoughnessMap:ut,dispersion:tt,retroreflection:nt,iridescence:rt,iridescenceMap:dt,iridescenceThicknessMap:ft,sheen:it,sheenColorMap:pt,sheenRoughnessMap:mt,specularMap:ht,specularColorMap:gt,specularIntensityMap:_t,transmission:at,transmissionMap:en,thicknessMap:tn,gradientMap:nn,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:rn,alphaTest:an,alphaHash:on,combine:i.combine,mapUv:oe&&p(i.map.channel),aoMapUv:ce&&p(i.aoMap.channel),lightMapUv:le&&p(i.lightMap.channel),bumpMapUv:ue&&p(i.bumpMap.channel),normalMapUv:M&&p(i.normalMap.channel),displacementMapUv:de&&p(i.displacementMap.channel),emissiveMapUv:fe&&p(i.emissiveMap.channel),metalnessMapUv:me&&p(i.metalnessMap.channel),roughnessMapUv:he&&p(i.roughnessMap.channel),anisotropyMapUv:ot&&p(i.anisotropyMap.channel),clearcoatMapUv:st&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:ct&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:lt&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ut&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:dt&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:ft&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:pt&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:mt&&p(i.sheenRoughnessMap.channel),specularMapUv:ht&&p(i.specularMap.channel),specularColorMapUv:gt&&p(i.specularColorMap.channel),specularIntensityMapUv:_t&&p(i.specularIntensityMap.channel),transmissionMapUv:en&&p(i.transmissionMap.channel),thicknessMapUv:tn&&p(i.thicknessMap.channel),alphaMapUv:rn&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(M||ge),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(oe||rn),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&M===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:O,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:cn,decodeVideoTexture:oe&&i.map.isVideoTexture===!0&&pe.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:fe&&i.emissiveMap.isVideoTexture===!0&&pe.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:sn&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(sn&&i.extensions.multiDraw===!0||ae)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return un.vertexUv1s=c.has(1),un.vertexUv2s=c.has(2),un.vertexUv3s=c.has(3),c.clear(),un},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(m(t,e),h(t,e)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=eo[t];n=fe.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new df(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function gf(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function _f(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function ep(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function tp(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||_f),r.length>1&&r.sort(t||ep),i.length>1&&i.sort(t||ep)}}}function np(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new tp,e.set(t,[i])):n>=r.length?(i=new tp,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function rp(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new pn,color:new dn};break;case`SpotLight`:n={position:new pn,direction:new pn,color:new dn,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new pn,color:new dn,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new pn,skyColor:new dn,groundColor:new dn};break;case`RectAreaLight`:n={color:new dn,position:new pn,halfWidth:new pn,halfHeight:new pn}}return e[t.id]=n,n}}}function ip(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ce};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ce,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var ap=0;function op(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function sp(e){let t=new rp,n=ip(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new pn,a=new _,o=new _;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(op);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,ee=x.intensity,C=x.distance,w=null;if(x.shadow&&x.shadow.map&&(w=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*ee,o+=S.g*ee,s+=S.b*ee;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=w;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=w,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(ee),e.distance=C,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=w,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(ee),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=w,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(ee),e.groundColor.copy(x.groundColor).multiplyScalar(ee),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=B.LTC_FLOAT_1,r.rectAreaLTC2=B.LTC_FLOAT_2):(r.rectAreaLTC1=B.LTC_HALF_1,r.rectAreaLTC2=B.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=ap++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function cp(e){let t=new sp(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function lp(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new cp(e),t.set(n,[a])):r>=i.length?(a=new cp(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var up=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,dp=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,fp=[new pn(1,0,0),new pn(-1,0,0),new pn(0,1,0),new pn(0,-1,0),new pn(0,0,1),new pn(0,0,-1)],pp=[new pn(0,-1,0),new pn(0,-1,0),new pn(0,0,1),new pn(0,0,-1),new pn(0,-1,0),new pn(0,-1,0)],mp=new _,hp=new pn,gp=new pn;function _p(e,t,n){let r=new s,i=new ce,a=new ce,o=new _n,c=new h,u=new A,d={},f=n.maxTextureSize,p={0:1,1:0,2:2},g=new gt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ce},radius:{value:4}},vertexShader:up,fragmentShader:dp}),_=g.clone();_.defines.HORIZONTAL_PASS=1;let v=new le;v.setAttribute(`position`,new ot(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new rn(v,g),b=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let x=this.type;this.render=function(t,n,s){if(b.enabled===!1||b.autoUpdate===!1&&b.needsUpdate===!1||t.length===0)return;this.type===2&&(w(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),u=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),p=e.state;p.setBlending(0),p.buffers.depth.getReversed()===!0?p.buffers.color.setClear(0,0,0,0):p.buffers.color.setClear(1,1,1,1),p.buffers.depth.setTest(!0),p.setScissorTest(!1);let h=x!==this.type;h&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,u=t.length;c<u;c++){let u=t[c],d=u.shadow;if(d===void 0){w(`WebGLShadowMap:`,u,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let g=d.getFrameExtents();i.multiply(g),a.copy(d.mapSize),(i.x>f||i.y>f)&&(i.x>f&&(a.x=Math.floor(f/g.x),i.x=a.x*g.x,d.mapSize.x=a.x),i.y>f&&(a.y=Math.floor(f/g.y),i.y=a.y*g.y,d.mapSize.y=a.y));let _=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=_,d.map===null||h===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(u.isPointLight){w(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new te(i.x,i.y,{format:m,type:st,minFilter:P,magFilter:P,generateMipmaps:!1}),d.map.texture.name=u.name+`.shadowMap`,d.map.depthTexture=new de(i.x,i.y,l),d.map.depthTexture.name=u.name+`.shadowMapDepth`,d.map.depthTexture.format=fn,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=se,d.map.depthTexture.magFilter=se}else u.isPointLight?(d.map=new sa(i.x),d.map.depthTexture=new tn(i.x,nn)):(d.map=new te(i.x,i.y),d.map.depthTexture=new de(i.x,i.y,nn)),d.map.depthTexture.name=u.name+`.shadowMap`,d.map.depthTexture.format=fn,this.type===1?(d.map.depthTexture.compareFunction=_?518:515,d.map.depthTexture.minFilter=P,d.map.depthTexture.magFilter=P):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=se,d.map.depthTexture.magFilter=se);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let v=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();u.isPointLight!==!0&&d.updateMatrices(u,s);let y=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<v;t++){let i=d.getCamera(t);if(u.isPointLight){let e=d.camera,n=d.matrix,r=u.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),hp.setFromMatrixPosition(u.matrixWorld),e.position.copy(hp),gp.copy(e.position),gp.add(fp[t]),e.up.copy(pp[t]),e.lookAt(gp),e.updateMatrixWorld(),n.makeTranslation(-hp.x,-hp.y,-hp.z),mp.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(mp,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),p.viewport(o)}r=d.getFrustum(t),C(n,s,i,u,y,this.type)}d.isPointLightShadow!==!0&&this.type===3&&S(d,s),d.needsUpdate=!1}x=this.type,b.needsUpdate=!1,e.setRenderTarget(c,u,d)};function S(n,r){let a=t.update(y);g.defines.VSM_SAMPLES!==n.blurSamples&&(g.defines.VSM_SAMPLES=n.blurSamples,_.defines.VSM_SAMPLES=n.blurSamples,g.needsUpdate=!0,_.needsUpdate=!0),n.mapPass===null?n.mapPass=new te(i.x,i.y,{format:m,type:st}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),g.uniforms.shadow_pass.value=n.map.depthTexture,g.uniforms.resolution.value.set(n.map.width,n.map.height),g.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,g,y,null),_.uniforms.shadow_pass.value=n.mapPass.texture,_.uniforms.resolution.value.set(n.map.width,n.map.height),_.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,_,y,null)}function ee(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?u:c,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=d[e];r===void 0&&(r={},d[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,T)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?p[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function C(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=ee(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=ee(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)C(l[e],i,a,o,s,c)}function T(e){e.target.removeEventListener(`dispose`,T);for(let t in d){let n=d[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function em(e,t){let n=new function(){let t=!1,n=new _n,r=null,i=new _n(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?M(e.DEPTH_TEST):de(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=g[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?M(e.STENCIL_TEST):de(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},l={},u={},d=new WeakMap,f=[],p=null,m=!1,h=null,_=null,v=null,y=null,b=null,x=null,S=null,ee=new dn(0,0,0),C=0,w=!1,T=null,E=null,te=null,ne=null,re=null,D=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),ie=!1,O=0,k=e.getParameter(e.VERSION);k.indexOf(`WebGL`)===-1?k.indexOf(`OpenGL ES`)!==-1&&(O=parseFloat(/^OpenGL ES (\d)/.exec(k)[1]),ie=O>=2):(O=parseFloat(/^WebGL (\d)/.exec(k)[1]),ie=O>=1);let ae=null,oe={},A=e.getParameter(e.SCISSOR_BOX),se=e.getParameter(e.VIEWPORT),j=new _n().fromArray(A),ce=new _n().fromArray(se);function le(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ue={};ue[e.TEXTURE_2D]=le(e.TEXTURE_2D,e.TEXTURE_2D,1),ue[e.TEXTURE_CUBE_MAP]=le(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ue[e.TEXTURE_2D_ARRAY]=le(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ue[e.TEXTURE_3D]=le(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),M(e.DEPTH_TEST),r.setFunc(3),he(!1),ge(1),M(e.CULL_FACE),me(0);function M(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function de(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let fe={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};fe[103]=e.MIN,fe[104]=e.MAX;let pe={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function me(t,n,r,i,a,o,s,l,u,d){if(t===0)m===!0&&(de(e.BLEND),m=!1);else if(m===!1&&(M(e.BLEND),m=!0),t!==5){if(t!==h||d!==w){if((_!==100||b!==100)&&(e.blendEquation(e.FUNC_ADD),_=100,b=100),d)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:c(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:c(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:c(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:c(`WebGLState: Invalid blending: `,t)}v=null,y=null,x=null,S=null,ee.set(0,0,0),C=0,h=t,w=d}}else a||=n,o||=r,s||=i,(n!==_||a!==b)&&(e.blendEquationSeparate(fe[n],fe[a]),_=n,b=a),(r!==v||i!==y||o!==x||s!==S)&&(e.blendFuncSeparate(pe[r],pe[i],pe[o],pe[s]),v=r,y=i,x=o,S=s),(l.equals(ee)===!1||u!==C)&&(e.blendColor(l.r,l.g,l.b,u),ee.copy(l),C=u),h=t,w=!1}function he(t){T!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),T=t)}function ge(t){t===0?de(e.CULL_FACE):(M(e.CULL_FACE),t!==E&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),E=t}function _e(t,n,i){t?(M(e.POLYGON_OFFSET_FILL),(ne!==n||re!==i)&&(ne=n,re=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):de(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:M,disable:de,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?u[e.DRAW_FRAMEBUFFER]===n&&u[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),u[e.DRAW_FRAMEBUFFER]=n,u[e.READ_FRAMEBUFFER]=n,!0):u[t]!==n&&(e.bindFramebuffer(t,n),u[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),u[t]||null},drawBuffers:function(t,n){let r=f,i=!1;if(t){(r=d.get(n))===void 0&&(r=[],d.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return p!==t&&(e.useProgram(t),p=t,!0)},setBlending:me,setMaterial:function(t,a){t.side===2?de(e.CULL_FACE):M(e.CULL_FACE);let o=t.side===1;a&&(o=!o),he(o),t.blending===1&&t.transparent===!1?me(0):me(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),_e(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?M(e.SAMPLE_ALPHA_TO_COVERAGE):de(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:he,setCullFace:ge,setLineWidth:function(t){t!==te&&(ie&&e.lineWidth(t),te=t)},setPolygonOffset:_e,setScissorTest:function(t){t?M(e.SCISSOR_TEST):de(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+D-1),ae!==t&&(e.activeTexture(t),ae=t)},bindTexture:function(t,n,r){r===void 0&&(r=ae===null?e.TEXTURE0+D-1:ae);let i=oe[r];i===void 0&&(i={type:void 0,texture:void 0},oe[r]=i),(i.type!==t||i.texture!==n)&&(ae!==r&&(e.activeTexture(r),ae=r),e.bindTexture(t,n||ue[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=oe[ae];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){c(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){c(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){c(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){c(`WebGLState:`,e)}},pixelStorei:function(t,n){l[t]!==n&&(e.pixelStorei(t,n),l[t]=n)},getParameter:function(t){return l[t]===void 0?e.getParameter(t):l[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){c(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){c(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){c(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){c(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){c(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){c(`WebGLState:`,e)}},scissor:function(t){j.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),j.copy(t))},viewport:function(t){ce.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ce.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},l={},ae=null,oe={},u={},a={},d=new WeakMap,f=[],p=null,m=!1,h=null,_=null,v=null,y=null,b=null,x=null,S=null,ee=new dn(0,0,0),C=0,w=!1,T=null,E=null,te=null,ne=null,re=null,j.set(0,0,e.canvas.width,e.canvas.height),ce.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function tm(t,n,r,a,o,s,l){let f=n.has(`WEBGL_multisampled_render_to_texture`)?n.get(`WEBGL_multisampled_render_to_texture`):null,p=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),m=new ce,h=new WeakMap,g=new Set,_,v=new WeakMap,y=new Set,b=new FinalizationRegistry(e=>y.delete(e)),x=!1;try{x=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function S(e,t){return x?new OffscreenCanvas(e,t):u(`canvas`)}function ee(e,t,n){let r=1,i=tn(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);_===void 0&&(_=S(n,a));let o=t?S(n,a):_;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),w(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&w(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function C(e){return e.type===1015&&(n.has(`OES_texture_float_linear`)===!1||n.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function E(e){t.generateMipmap(e)}function te(e){return e.isWebGLCubeRenderTarget?t.TEXTURE_CUBE_MAP:e.isWebGL3DRenderTarget?t.TEXTURE_3D:e.isWebGLArrayRenderTarget||e.isCompressedArrayTexture?t.TEXTURE_2D_ARRAY:t.TEXTURE_2D}function ne(e,r,i,a,o,s=!1){if(e!==null){if(t[e]!==void 0)return t[e];w(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+e+`'`)}let c;a&&((c=n.get(`EXT_texture_norm16`))||w(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===t.RED&&(i===t.FLOAT&&(l=t.R32F),i===t.HALF_FLOAT&&(l=t.R16F),i===t.UNSIGNED_BYTE&&(l=t.R8),i===t.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===t.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===t.RED_INTEGER&&(i===t.UNSIGNED_BYTE&&(l=t.R8UI),i===t.UNSIGNED_SHORT&&(l=t.R16UI),i===t.UNSIGNED_INT&&(l=t.R32UI),i===t.BYTE&&(l=t.R8I),i===t.SHORT&&(l=t.R16I),i===t.INT&&(l=t.R32I)),r===t.RG&&(i===t.FLOAT&&(l=t.RG32F),i===t.HALF_FLOAT&&(l=t.RG16F),i===t.UNSIGNED_BYTE&&(l=t.RG8),i===t.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===t.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===t.RG_INTEGER&&(i===t.UNSIGNED_BYTE&&(l=t.RG8UI),i===t.UNSIGNED_SHORT&&(l=t.RG16UI),i===t.UNSIGNED_INT&&(l=t.RG32UI),i===t.BYTE&&(l=t.RG8I),i===t.SHORT&&(l=t.RG16I),i===t.INT&&(l=t.RG32I)),r===t.RGB_INTEGER&&(i===t.UNSIGNED_BYTE&&(l=t.RGB8UI),i===t.UNSIGNED_SHORT&&(l=t.RGB16UI),i===t.UNSIGNED_INT&&(l=t.RGB32UI),i===t.BYTE&&(l=t.RGB8I),i===t.SHORT&&(l=t.RGB16I),i===t.INT&&(l=t.RGB32I)),r===t.RGBA_INTEGER&&(i===t.UNSIGNED_BYTE&&(l=t.RGBA8UI),i===t.UNSIGNED_SHORT&&(l=t.RGBA16UI),i===t.UNSIGNED_INT&&(l=t.RGBA32UI),i===t.BYTE&&(l=t.RGBA8I),i===t.SHORT&&(l=t.RGBA16I),i===t.INT&&(l=t.RGBA32I)),r===t.RGB&&(i===t.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===t.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===t.UNSIGNED_INT_5_9_9_9_REV&&(l=t.RGB9_E5),i===t.UNSIGNED_INT_10F_11F_11F_REV&&(l=t.R11F_G11F_B10F)),r===t.RGBA){let e=s?D:pe.getTransfer(o);i===t.FLOAT&&(l=t.RGBA32F),i===t.HALF_FLOAT&&(l=t.RGBA16F),i===t.UNSIGNED_BYTE&&(l=e===`srgb`?t.SRGB8_ALPHA8:t.RGBA8),i===t.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===t.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===t.UNSIGNED_SHORT_4_4_4_4&&(l=t.RGBA4),i===t.UNSIGNED_SHORT_5_5_5_1&&(l=t.RGB5_A1)}return(l===t.R16F||l===t.R32F||l===t.RG16F||l===t.RG32F||l===t.RGBA16F||l===t.RGBA32F)&&n.get(`EXT_color_buffer_float`),l}function re(e,n){let r;return e?n===null||n===1014||n===1020?r=t.DEPTH24_STENCIL8:n===1015?r=t.DEPTH32F_STENCIL8:n===1012&&(r=t.DEPTH24_STENCIL8,w(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=t.DEPTH_COMPONENT24:n===1015?r=t.DEPTH_COMPONENT32F:n===1012&&(r=t.DEPTH_COMPONENT16),r}function ie(e,t){return C(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function k(e){let t=new WeakRef(e);a.get(e).__ref=t,y.add(t),b.register(e,t,t)}function ae(e){let t=a.get(e).__ref;t!==void 0&&(y.delete(t),b.unregister(t))}function A(e){le(e.target)}function j(e){ue(e.target)}function le(e){e.removeEventListener(`dispose`,A),ae(e),M(e),e.isVideoTexture&&h.delete(e),e.isHTMLTexture&&g.delete(e)}function ue(e){e.removeEventListener(`dispose`,j),ae(e),fe(e)}function M(e){let t=a.get(e);if(t.__webglInit===void 0)return;let n=e.source,r=v.get(n);if(r){let i=r[t.__cacheKey];i.usedTimes--,i.usedTimes===0&&de(e),Object.keys(r).length===0&&v.delete(n)}a.remove(e)}function de(e){let n=a.get(e);t.deleteTexture(n.__webglTexture);let r=e.source,i=v.get(r);delete i[n.__cacheKey],l.memory.textures--}function fe(e){let n=a.get(e);n.__depthDisposeCallback&&n.__depthDisposeCallback();let r=e.depthTexture;if(r&&r.renderTarget===e&&le(r),e.isWebGLCubeRenderTarget)for(let e=0;e<6;e++){if(Array.isArray(n.__webglFramebuffer[e]))for(let r=0;r<n.__webglFramebuffer[e].length;r++)t.deleteFramebuffer(n.__webglFramebuffer[e][r]);else t.deleteFramebuffer(n.__webglFramebuffer[e]);n.__webglDepthbuffer&&t.deleteRenderbuffer(n.__webglDepthbuffer[e])}else{if(Array.isArray(n.__webglFramebuffer))for(let e=0;e<n.__webglFramebuffer.length;e++)t.deleteFramebuffer(n.__webglFramebuffer[e]);else t.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&t.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&t.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let e=0;e<n.__webglColorRenderbuffer.length;e++)n.__webglColorRenderbuffer[e]&&t.deleteRenderbuffer(n.__webglColorRenderbuffer[e]);n.__webglDepthRenderbuffer&&t.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=e.textures;for(let e=0,n=i.length;e<n;e++){let n=a.get(i[e]);n.__webglTexture&&(t.deleteTexture(n.__webglTexture),l.memory.textures--),a.remove(i[e])}a.remove(e)}let me=0;function he(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function ge(e,n){let i=a.get(e);if(e.isVideoTexture&&function(e){let t=l.render.frame;h.get(e)!==t&&(h.set(e,t),e.update())}(e),e.isRenderTargetTexture===!1&&e.isExternalTexture!==!0&&e.version>0&&i.__version!==e.version){let t=e.image;if(t===null)w(`WebGLRenderer: Texture marked for update but no image data found.`);else if(t.complete===!1)w(`WebGLRenderer: Texture marked for update but image is incomplete`);else{st(i,e,n);return}}else e.isExternalTexture&&(i.__webglTexture=e.sourceTexture?e.sourceTexture:null);r.bindTexture(t.TEXTURE_2D,i.__webglTexture,t.TEXTURE0+n)}function _e(e,n){let i=a.get(e);e.version>0&&i.__version!==e.version?ct(i,e,n):r.bindTexture(t.TEXTURE_CUBE_MAP,i.__webglTexture,t.TEXTURE0+n)}let et={[an]:t.REPEAT,[dt]:t.CLAMP_TO_EDGE,[oe]:t.MIRRORED_REPEAT},tt={[se]:t.NEAREST,[e]:t.NEAREST_MIPMAP_NEAREST,[T]:t.NEAREST_MIPMAP_LINEAR,[P]:t.LINEAR,[O]:t.LINEAR_MIPMAP_NEAREST,[i]:t.LINEAR_MIPMAP_LINEAR},nt={512:t.NEVER,519:t.ALWAYS,513:t.LESS,515:t.LEQUAL,514:t.EQUAL,518:t.GEQUAL,516:t.GREATER,517:t.NOTEQUAL};function rt(r,i){let s=i.magFilter,c=i.minFilter;if(i.type===1015&&i.format!==1026&&i.format!==1027&&n.has(`OES_texture_float_linear`)===!1&&((s!==1003||c!==1003&&c!==1004)&&d(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),s=se,c=c!==1003&&c!==1006&&i.mipmaps.length>0?e:se),t.texParameteri(r,t.TEXTURE_WRAP_S,et[i.wrapS]),t.texParameteri(r,t.TEXTURE_WRAP_T,et[i.wrapT]),(r===t.TEXTURE_3D||r===t.TEXTURE_2D_ARRAY)&&t.texParameteri(r,t.TEXTURE_WRAP_R,et[i.wrapR]),t.texParameteri(r,t.TEXTURE_MAG_FILTER,tt[s]),t.texParameteri(r,t.TEXTURE_MIN_FILTER,tt[c]),i.compareFunction&&(t.texParameteri(r,t.TEXTURE_COMPARE_MODE,t.COMPARE_REF_TO_TEXTURE),t.texParameteri(r,t.TEXTURE_COMPARE_FUNC,nt[i.compareFunction])),n.has(`EXT_texture_filter_anisotropic`)===!0){if(i.magFilter===1003||i.minFilter!==1005&&i.minFilter!==1008||i.type===1015&&n.has(`OES_texture_float_linear`)===!1)return;if(i.anisotropy>1||a.get(i).__currentAnisotropy){let e=n.get(`EXT_texture_filter_anisotropic`);t.texParameterf(r,e.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(i.anisotropy,o.getMaxAnisotropy())),a.get(i).__currentAnisotropy=i.anisotropy}}}function it(e,n){let r=!1;e.__webglInit===void 0&&(e.__webglInit=!0,n.addEventListener(`dispose`,A),k(n));let i=n.source,a=v.get(i);a===void 0&&(a={},v.set(i,a));let o=he(n);if(o!==e.__cacheKey){a[o]===void 0&&(a[o]={texture:t.createTexture(),usedTimes:0},l.memory.textures++,r=!0),a[o].usedTimes++;let i=a[e.__cacheKey];i!==void 0&&(a[e.__cacheKey].usedTimes--,i.usedTimes===0&&de(n)),e.__cacheKey=o,e.__webglTexture=a[o].texture}return r}function at(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ot(e,n,i,a){let o=e.updateRanges;if(o.length===0)r.texSubImage2D(t.TEXTURE_2D,0,0,0,n.width,n.height,i,a,n.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],r=o[e],i=t.start+t.count,a=at(r.start,n.width,4),c=at(t.start,n.width,4);r.start<=i+1&&a===c&&at(r.start+r.count-1,n.width,4)===a?t.count=Math.max(t.count,r.start+r.count-t.start):(++s,o[s]=r)}o.length=s+1;let c=r.getParameter(t.UNPACK_ROW_LENGTH),l=r.getParameter(t.UNPACK_SKIP_PIXELS),u=r.getParameter(t.UNPACK_SKIP_ROWS);r.pixelStorei(t.UNPACK_ROW_LENGTH,n.width);for(let e=0,s=o.length;e<s;e++){let s=o[e],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%n.width,d=Math.floor(c/n.width),f=l;r.pixelStorei(t.UNPACK_SKIP_PIXELS,u),r.pixelStorei(t.UNPACK_SKIP_ROWS,d),r.texSubImage2D(t.TEXTURE_2D,0,u,d,f,1,i,a,n.data)}e.clearUpdateRanges(),r.pixelStorei(t.UNPACK_ROW_LENGTH,c),r.pixelStorei(t.UNPACK_SKIP_PIXELS,l),r.pixelStorei(t.UNPACK_SKIP_ROWS,u)}}function st(e,n,i){let c=t.TEXTURE_2D;(n.isDataArrayTexture||n.isCompressedArrayTexture)&&(c=t.TEXTURE_2D_ARRAY),n.isData3DTexture&&(c=t.TEXTURE_3D);let l=it(e,n),u=n.source;r.bindTexture(c,e.__webglTexture,t.TEXTURE0+i);let d=a.get(u);if(u.version!==d.__version||l===!0){if(r.activeTexture(t.TEXTURE0+i),!(typeof ImageBitmap<`u`&&n.image instanceof ImageBitmap)){let e=pe.getPrimaries(pe.workingColorSpace),i=n.colorSpace===``?null:pe.getPrimaries(n.colorSpace),a=n.colorSpace===``||e===i?t.NONE:t.BROWSER_DEFAULT_WEBGL;r.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,n.flipY),r.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n.premultiplyAlpha),r.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,a)}r.pixelStorei(t.UNPACK_ALIGNMENT,n.unpackAlignment);let a=ee(n.image,!1,o.maxTextureSize);a=en(n,a);let f=s.convert(n.format,n.colorSpace),p=s.convert(n.type),m=ne(n.internalFormat,f,p,n.normalized,n.colorSpace,n.isVideoTexture);rt(c,n);let h,_=n.mipmaps,v=n.isVideoTexture!==!0,y=d.__version===void 0||l===!0,b=u.dataReady,x=ie(n,a);if(n.isDepthTexture)m=re(n.format===gn,n.type),y&&(v?r.texStorage2D(t.TEXTURE_2D,1,m,a.width,a.height):r.texImage2D(t.TEXTURE_2D,0,m,a.width,a.height,0,f,p,null));else if(n.isDataTexture){if(_.length>0){v&&y&&r.texStorage2D(t.TEXTURE_2D,x,m,_[0].width,_[0].height);for(let e=0,n=_.length;e<n;e++)h=_[e],v?b&&r.texSubImage2D(t.TEXTURE_2D,e,0,0,h.width,h.height,f,p,h.data):r.texImage2D(t.TEXTURE_2D,e,m,h.width,h.height,0,f,p,h.data);n.generateMipmaps=!1}else v?(y&&r.texStorage2D(t.TEXTURE_2D,x,m,a.width,a.height),b&&ot(n,a,f,p)):r.texImage2D(t.TEXTURE_2D,0,m,a.width,a.height,0,f,p,a.data)}else if(n.isCompressedTexture){if(n.isCompressedArrayTexture){v&&y&&r.texStorage3D(t.TEXTURE_2D_ARRAY,x,m,_[0].width,_[0].height,a.depth);for(let e=0,i=_.length;e<i;e++)if(h=_[e],n.format!==1023){if(f!==null){if(v){if(b){if(n.layerUpdates.size>0){let i=ut(h.width,h.height,n.format,n.type);for(let a of n.layerUpdates){let n=h.data.subarray(a*i/h.data.BYTES_PER_ELEMENT,(a+1)*i/h.data.BYTES_PER_ELEMENT);r.compressedTexSubImage3D(t.TEXTURE_2D_ARRAY,e,0,0,a,h.width,h.height,1,f,n)}}else r.compressedTexSubImage3D(t.TEXTURE_2D_ARRAY,e,0,0,0,h.width,h.height,a.depth,f,h.data)}}else r.compressedTexImage3D(t.TEXTURE_2D_ARRAY,e,m,h.width,h.height,a.depth,0,h.data,0,0)}else w(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else v?b&&r.texSubImage3D(t.TEXTURE_2D_ARRAY,e,0,0,0,h.width,h.height,a.depth,f,p,h.data):r.texImage3D(t.TEXTURE_2D_ARRAY,e,m,h.width,h.height,a.depth,0,f,p,h.data);n.layerUpdates.size>0&&n.clearLayerUpdates()}else{v&&y&&r.texStorage2D(t.TEXTURE_2D,x,m,_[0].width,_[0].height);for(let e=0,i=_.length;e<i;e++)h=_[e],n.format===1023?v?b&&r.texSubImage2D(t.TEXTURE_2D,e,0,0,h.width,h.height,f,p,h.data):r.texImage2D(t.TEXTURE_2D,e,m,h.width,h.height,0,f,p,h.data):f===null?w(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):v?b&&r.compressedTexSubImage2D(t.TEXTURE_2D,e,0,0,h.width,h.height,f,h.data):r.compressedTexImage2D(t.TEXTURE_2D,e,m,h.width,h.height,0,h.data)}}else if(n.isDataArrayTexture){if(v){if(y&&r.texStorage3D(t.TEXTURE_2D_ARRAY,x,m,a.width,a.height,a.depth),b){if(n.layerUpdates.size>0){let e=ut(a.width,a.height,n.format,n.type);for(let i of n.layerUpdates){let n=a.data.subarray(i*e/a.data.BYTES_PER_ELEMENT,(i+1)*e/a.data.BYTES_PER_ELEMENT);r.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,i,a.width,a.height,1,f,p,n)}n.clearLayerUpdates()}else r.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,0,a.width,a.height,a.depth,f,p,a.data)}}else r.texImage3D(t.TEXTURE_2D_ARRAY,0,m,a.width,a.height,a.depth,0,f,p,a.data)}else if(n.isData3DTexture)v?(y&&r.texStorage3D(t.TEXTURE_3D,x,m,a.width,a.height,a.depth),b&&r.texSubImage3D(t.TEXTURE_3D,0,0,0,0,a.width,a.height,a.depth,f,p,a.data)):r.texImage3D(t.TEXTURE_3D,0,m,a.width,a.height,a.depth,0,f,p,a.data);else if(n.isFramebufferTexture){if(y){if(v)r.texStorage2D(t.TEXTURE_2D,x,m,a.width,a.height);else{let e=a.width,n=a.height;for(let i=0;i<x;i++)r.texImage2D(t.TEXTURE_2D,i,m,e,n,0,f,p,null),e>>=1,n>>=1}}}else if(n.isHTMLTexture){if(typeof t.texElementSubImage2D==`function`){let i=t.canvas,o;if(i.getAttribute(`content`)!==`drawable`&&i.setAttribute(`content`,`drawable`),a.hasAttribute(`drawable`)||a.setAttribute(`drawable`,``),a.parentNode!==i){i.appendChild(a),g.add(n),i.onpaint=e=>{let t=e.changedElements;for(let e of g)t.includes(e.image)&&(e.needsUpdate=!0)},i.requestPaint();return}try{o=i.getElementImageDefaultSize(a)}catch(e){if(e.name!==`InvalidStateError`)throw e;i.requestPaint();return}let s=Math.ceil(o.width),c=Math.ceil(o.height);if(s===0||c===0)return;(y||e.__width!==s||e.__height!==c)&&(r.texImage2D(t.TEXTURE_2D,0,t.RGBA8,s,c,0,t.RGBA,t.UNSIGNED_BYTE,null),e.__width=s,e.__height=c),t.texElementSubImage2D(t.TEXTURE_2D,0,0,0,a,{width:s,height:c}),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE)}}else if(_.length>0){if(v&&y){let e=tn(_[0]);r.texStorage2D(t.TEXTURE_2D,x,m,e.width,e.height)}for(let e=0,n=_.length;e<n;e++)h=_[e],v?b&&r.texSubImage2D(t.TEXTURE_2D,e,0,0,f,p,h):r.texImage2D(t.TEXTURE_2D,e,m,f,p,h);n.generateMipmaps=!1}else if(v){if(y){let e=tn(a);r.texStorage2D(t.TEXTURE_2D,x,m,e.width,e.height)}b&&r.texSubImage2D(t.TEXTURE_2D,0,0,0,f,p,a)}else r.texImage2D(t.TEXTURE_2D,0,m,f,p,a);C(n)&&n.mipmapsAutoUpdate===!0&&E(c),d.__version=u.version,n.onUpdate&&n.onUpdate(n)}e.__version=n.version}function ct(e,n,i){if(n.image.length!==6)return;let c=it(e,n),l=n.source;r.bindTexture(t.TEXTURE_CUBE_MAP,e.__webglTexture,t.TEXTURE0+i);let u=a.get(l);if(l.version!==u.__version||c===!0){r.activeTexture(t.TEXTURE0+i);let e=pe.getPrimaries(pe.workingColorSpace),a=n.colorSpace===``?null:pe.getPrimaries(n.colorSpace),d=n.colorSpace===``||e===a?t.NONE:t.BROWSER_DEFAULT_WEBGL;r.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,n.flipY),r.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n.premultiplyAlpha),r.pixelStorei(t.UNPACK_ALIGNMENT,n.unpackAlignment),r.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=n.isCompressedTexture||n.image[0].isCompressedTexture,p=n.image[0]&&n.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=ee(n.image[e],!0,o.maxCubemapSize):m[e]=p?n.image[e].image:n.image[e],m[e]=en(n,m[e]);let h=m[0],g=s.convert(n.format,n.colorSpace),_=s.convert(n.type),v=ne(n.internalFormat,g,_,n.normalized,n.colorSpace),y=n.isVideoTexture!==!0,b=u.__version===void 0||c===!0,x=l.dataReady,S=ie(n,h),T;if(rt(t.TEXTURE_CUBE_MAP,n),n.isDepthTexture){if(v=re(n.format===gn,n.type),b){if(y)r.texStorage2D(t.TEXTURE_CUBE_MAP,1,v,h.width,h.height);else for(let e=0;e<6;e++)r.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,v,h.width,h.height,0,g,_,null)}}else if(f){y&&b&&r.texStorage2D(t.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let e=0;e<6;e++){T=m[e].mipmaps;for(let i=0;i<T.length;i++){let a=T[i];n.format===1023?y?x&&r.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,i,0,0,a.width,a.height,g,_,a.data):r.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,i,v,a.width,a.height,0,g,_,a.data):g===null?w(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&r.compressedTexSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,i,0,0,a.width,a.height,g,a.data):r.compressedTexImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,i,v,a.width,a.height,0,a.data)}}}else{if(T=n.mipmaps,y&&b){T.length>0&&S++;let e=tn(m[0]);r.texStorage2D(t.TEXTURE_CUBE_MAP,S,v,e.width,e.height)}for(let e=0;e<6;e++)if(p){y?x&&r.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,m[e].width,m[e].height,g,_,m[e].data):r.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,v,m[e].width,m[e].height,0,g,_,m[e].data);for(let n=0;n<T.length;n++){let i=T[n].image[e].image;y?x&&r.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,n+1,0,0,i.width,i.height,g,_,i.data):r.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,n+1,v,i.width,i.height,0,g,_,i.data)}}else{y?x&&r.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,g,_,m[e]):r.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,v,g,_,m[e]);for(let n=0;n<T.length;n++){let i=T[n];y?x&&r.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,n+1,0,0,g,_,i.image[e]):r.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,n+1,v,g,_,i.image[e])}}}C(n)&&n.mipmapsAutoUpdate===!0&&E(t.TEXTURE_CUBE_MAP),u.__version=l.version,n.onUpdate&&n.onUpdate(n)}e.__version=n.version}function lt(e,n,i,o,c,l){let u=s.convert(i.format,i.colorSpace),d=s.convert(i.type),p=ne(i.internalFormat,u,d,i.normalized,i.colorSpace),m=a.get(n),h=a.get(i);if(h.__renderTarget=n,!m.__hasExternalTextures){let e=Math.max(1,n.width>>l),i=Math.max(1,n.height>>l);c===t.TEXTURE_3D||c===t.TEXTURE_2D_ARRAY?r.texImage3D(c,l,p,e,i,n.depth,0,u,d,null):r.texImage2D(c,l,p,e,i,0,u,d,null)}r.bindFramebuffer(t.FRAMEBUFFER,e),_t(n)?f.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,o,c,h.__webglTexture,0,gt(n)):(c===t.TEXTURE_2D||c>=t.TEXTURE_CUBE_MAP_POSITIVE_X&&c<=t.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&t.framebufferTexture2D(t.FRAMEBUFFER,o,c,h.__webglTexture,l),r.bindFramebuffer(t.FRAMEBUFFER,null)}function ft(e,n,r){if(t.bindRenderbuffer(t.RENDERBUFFER,e),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=re(n.stencilBuffer,a),s=n.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT;_t(n)?f.renderbufferStorageMultisampleEXT(t.RENDERBUFFER,gt(n),o,n.width,n.height):r?t.renderbufferStorageMultisample(t.RENDERBUFFER,gt(n),o,n.width,n.height):t.renderbufferStorage(t.RENDERBUFFER,o,n.width,n.height),t.framebufferRenderbuffer(t.FRAMEBUFFER,s,t.RENDERBUFFER,e)}else{let e=n.textures;for(let i=0;i<e.length;i++){let a=e[i],o=s.convert(a.format,a.colorSpace),c=s.convert(a.type),l=ne(a.internalFormat,o,c,a.normalized,a.colorSpace);_t(n)?f.renderbufferStorageMultisampleEXT(t.RENDERBUFFER,gt(n),l,n.width,n.height):r?t.renderbufferStorageMultisample(t.RENDERBUFFER,gt(n),l,n.width,n.height):t.renderbufferStorage(t.RENDERBUFFER,l,n.width,n.height)}}t.bindRenderbuffer(t.RENDERBUFFER,null)}function pt(e,n,i){let o=n.isWebGLCubeRenderTarget===!0;if(r.bindFramebuffer(t.FRAMEBUFFER,e),!(n.depthTexture&&n.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let s=a.get(n.depthTexture);s.__renderTarget=n;let c=o?n.depthTexture.image[0]:n.depthTexture.image;s.__webglTexture&&c.width===n.width&&c.height===n.height||(c.width=n.width,c.height=n.height,n.depthTexture.needsUpdate=!0),o?_e(n.depthTexture,0):ge(n.depthTexture,0);let l=s.__webglTexture,u=gt(n),d=o?t.TEXTURE_CUBE_MAP_POSITIVE_X+i:t.TEXTURE_2D,p=n.depthTexture.format===1027?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT;if(n.depthTexture.format===1026)_t(n)?f.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,p,d,l,0,u):t.framebufferTexture2D(t.FRAMEBUFFER,p,d,l,0);else if(n.depthTexture.format===1027)_t(n)?f.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,p,d,l,0,u):t.framebufferTexture2D(t.FRAMEBUFFER,p,d,l,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function mt(e){let n=a.get(e),i=e.isWebGLCubeRenderTarget===!0;if(n.__boundDepthTexture!==e.depthTexture){let t=e.depthTexture;if(n.__depthDisposeCallback&&n.__depthDisposeCallback(),t){let e=()=>{delete n.__boundDepthTexture,delete n.__depthDisposeCallback,t.removeEventListener(`dispose`,e)};t.addEventListener(`dispose`,e),n.__depthDisposeCallback=e}n.__boundDepthTexture=t}if(e.depthTexture&&!n.__autoAllocateDepthBuffer){if(i)for(let t=0;t<6;t++)pt(n.__webglFramebuffer[t],e,t);else e.texture.mipmaps.length>0?pt(n.__webglFramebuffer[0],e,0):pt(n.__webglFramebuffer,e,0)}else if(i){n.__webglDepthbuffer=[];for(let i=0;i<6;i++)if(r.bindFramebuffer(t.FRAMEBUFFER,n.__webglFramebuffer[i]),n.__webglDepthbuffer[i]===void 0)n.__webglDepthbuffer[i]=t.createRenderbuffer(),ft(n.__webglDepthbuffer[i],e,!1);else{let r=e.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,a=n.__webglDepthbuffer[i];t.bindRenderbuffer(t.RENDERBUFFER,a),t.framebufferRenderbuffer(t.FRAMEBUFFER,r,t.RENDERBUFFER,a)}}else if(e.texture.mipmaps.length>0?r.bindFramebuffer(t.FRAMEBUFFER,n.__webglFramebuffer[0]):r.bindFramebuffer(t.FRAMEBUFFER,n.__webglFramebuffer),n.__webglDepthbuffer===void 0)n.__webglDepthbuffer=t.createRenderbuffer(),ft(n.__webglDepthbuffer,e,!1);else{let r=e.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,i=n.__webglDepthbuffer;t.bindRenderbuffer(t.RENDERBUFFER,i),t.framebufferRenderbuffer(t.FRAMEBUFFER,r,t.RENDERBUFFER,i)}r.bindFramebuffer(t.FRAMEBUFFER,null)}let ht=[];function gt(e){return Math.min(o.maxSamples,e.samples)}function _t(e){let t=a.get(e);return e.samples>0&&n.has(`WEBGL_multisampled_render_to_texture`)===!0&&t.__useRenderToTexture!==!1}function en(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(pe.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&w(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):c(`WebGLTextures: Unsupported texture color space:`,n)),t}function tn(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(m.width=e.naturalWidth||e.width,m.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(m.width=e.displayWidth,m.height=e.displayHeight):(m.width=e.width,m.height=e.height),m}this.allocateTextureUnit=function(){let e=me;return e>=o.maxTextures&&w(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+o.maxTextures),me+=1,e},this.resetTextureUnits=function(){me=0},this.getTextureUnits=function(){return me},this.setTextureUnits=function(e){me=e},this.setTexture2D=ge,this.setTexture2DArray=function(e,n){let i=a.get(e);e.isRenderTargetTexture===!1&&e.version>0&&i.__version!==e.version?st(i,e,n):(e.isExternalTexture&&(i.__webglTexture=e.sourceTexture?e.sourceTexture:null),r.bindTexture(t.TEXTURE_2D_ARRAY,i.__webglTexture,t.TEXTURE0+n))},this.setTexture3D=function(e,n){let i=a.get(e);e.isRenderTargetTexture===!1&&e.version>0&&i.__version!==e.version?st(i,e,n):r.bindTexture(t.TEXTURE_3D,i.__webglTexture,t.TEXTURE0+n)},this.setTextureCube=_e,this.rebindTextures=function(e,n,r){let i=a.get(e);n!==void 0&&lt(i.__webglFramebuffer,e,e.texture,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,0),r!==void 0&&mt(e)},this.setupRenderTarget=function(e){let n=e.texture,i=a.get(e),o=a.get(n);e.addEventListener(`dispose`,j),k(e);let c=e.textures,u=e.isWebGLCubeRenderTarget===!0,d=c.length>1;if(d||(o.__webglTexture===void 0&&(o.__webglTexture=t.createTexture()),o.__version=n.version,l.memory.textures++),u){i.__webglFramebuffer=[];for(let e=0;e<6;e++)if(n.mipmaps.length>0){i.__webglFramebuffer[e]=[];for(let r=0;r<n.mipmaps.length;r++)i.__webglFramebuffer[e][r]=t.createFramebuffer()}else i.__webglFramebuffer[e]=t.createFramebuffer()}else{if(n.mipmaps.length>0){i.__webglFramebuffer=[];for(let e=0;e<n.mipmaps.length;e++)i.__webglFramebuffer[e]=t.createFramebuffer()}else i.__webglFramebuffer=t.createFramebuffer();if(d)for(let e=0,n=c.length;e<n;e++){let n=a.get(c[e]);n.__webglTexture===void 0&&(n.__webglTexture=t.createTexture(),l.memory.textures++)}if(e.samples>0&&_t(e)===!1){i.__webglMultisampledFramebuffer=t.createFramebuffer(),i.__webglColorRenderbuffer=[],r.bindFramebuffer(t.FRAMEBUFFER,i.__webglMultisampledFramebuffer);for(let n=0;n<c.length;n++){let r=c[n];i.__webglColorRenderbuffer[n]=t.createRenderbuffer(),t.bindRenderbuffer(t.RENDERBUFFER,i.__webglColorRenderbuffer[n]);let a=s.convert(r.format,r.colorSpace),o=s.convert(r.type),l=ne(r.internalFormat,a,o,r.normalized,r.colorSpace,e.isXRRenderTarget===!0),u=gt(e);t.renderbufferStorageMultisample(t.RENDERBUFFER,u,l,e.width,e.height),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+n,t.RENDERBUFFER,i.__webglColorRenderbuffer[n])}t.bindRenderbuffer(t.RENDERBUFFER,null),e.depthBuffer&&(i.__webglDepthRenderbuffer=t.createRenderbuffer(),ft(i.__webglDepthRenderbuffer,e,!0)),r.bindFramebuffer(t.FRAMEBUFFER,null)}}if(u){r.bindTexture(t.TEXTURE_CUBE_MAP,o.__webglTexture),rt(t.TEXTURE_CUBE_MAP,n);for(let r=0;r<6;r++)if(n.mipmaps.length>0)for(let a=0;a<n.mipmaps.length;a++)lt(i.__webglFramebuffer[r][a],e,n,t.COLOR_ATTACHMENT0,t.TEXTURE_CUBE_MAP_POSITIVE_X+r,a);else lt(i.__webglFramebuffer[r],e,n,t.COLOR_ATTACHMENT0,t.TEXTURE_CUBE_MAP_POSITIVE_X+r,0);C(n)?E(t.TEXTURE_CUBE_MAP):n.mipmaps.length>0&&t.texParameteri(t.TEXTURE_CUBE_MAP,t.TEXTURE_MAX_LEVEL,n.mipmaps.length-1),r.unbindTexture()}else if(d){for(let n=0,o=c.length;n<o;n++){let o=c[n],s=a.get(o),l=t.TEXTURE_2D;(e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(l=e.isWebGL3DRenderTarget?t.TEXTURE_3D:t.TEXTURE_2D_ARRAY),r.bindTexture(l,s.__webglTexture),rt(l,o),lt(i.__webglFramebuffer,e,o,t.COLOR_ATTACHMENT0+n,l,0),C(o)&&E(l)}r.unbindTexture()}else{let a=t.TEXTURE_2D;if((e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(a=e.isWebGL3DRenderTarget?t.TEXTURE_3D:t.TEXTURE_2D_ARRAY),r.bindTexture(a,o.__webglTexture),rt(a,n),n.mipmaps.length>0)for(let r=0;r<n.mipmaps.length;r++)lt(i.__webglFramebuffer[r],e,n,t.COLOR_ATTACHMENT0,a,r);else lt(i.__webglFramebuffer,e,n,t.COLOR_ATTACHMENT0,a,0);C(n)?E(a):n.mipmaps.length>0&&t.texParameteri(a,t.TEXTURE_MAX_LEVEL,n.mipmaps.length-1),r.unbindTexture()}e.depthBuffer&&mt(e)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let n=0,i=t.length;n<i;n++){let i=t[n];if(C(i)&&i.mipmapsAutoUpdate===!0){let t=te(e),n=a.get(i).__webglTexture;r.bindTexture(t,n),E(t),r.unbindTexture()}}},this.updateMultisampleRenderTarget=function(e){if(e.samples>0){if(_t(e)===!1){let n=e.textures,i=e.width,o=e.height,s=t.COLOR_BUFFER_BIT,c=e.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,l=a.get(e),u=n.length>1;if(u)for(let e=0;e<n.length;e++)r.bindFramebuffer(t.FRAMEBUFFER,l.__webglMultisampledFramebuffer),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+e,t.RENDERBUFFER,null),r.bindFramebuffer(t.FRAMEBUFFER,l.__webglFramebuffer),t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0+e,t.TEXTURE_2D,null,0);r.bindFramebuffer(t.READ_FRAMEBUFFER,l.__webglMultisampledFramebuffer),e.texture.mipmaps.length>0?r.bindFramebuffer(t.DRAW_FRAMEBUFFER,l.__webglFramebuffer[0]):r.bindFramebuffer(t.DRAW_FRAMEBUFFER,l.__webglFramebuffer);for(let r=0;r<n.length;r++){if(e.resolveDepthBuffer&&(e.depthBuffer&&(s|=t.DEPTH_BUFFER_BIT),e.stencilBuffer&&e.resolveStencilBuffer&&(s|=t.STENCIL_BUFFER_BIT)),u){t.framebufferRenderbuffer(t.READ_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.RENDERBUFFER,l.__webglColorRenderbuffer[r]);let e=a.get(n[r]).__webglTexture;t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,e,0)}t.blitFramebuffer(0,0,i,o,0,0,i,o,s,t.NEAREST),p===!0&&(ht.length=0,ht.push(t.COLOR_ATTACHMENT0+r),e.depthBuffer&&e.storeMultisampledDepthBuffer===!1&&ht.push(c),t.invalidateFramebuffer(t.READ_FRAMEBUFFER,ht))}if(r.bindFramebuffer(t.READ_FRAMEBUFFER,null),r.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),u)for(let e=0;e<n.length;e++){r.bindFramebuffer(t.FRAMEBUFFER,l.__webglMultisampledFramebuffer),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+e,t.RENDERBUFFER,l.__webglColorRenderbuffer[e]);let i=a.get(n[e]).__webglTexture;r.bindFramebuffer(t.FRAMEBUFFER,l.__webglFramebuffer),t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0+e,t.TEXTURE_2D,i,0)}r.bindFramebuffer(t.DRAW_FRAMEBUFFER,l.__webglMultisampledFramebuffer)}else if(e.depthBuffer&&e.storeMultisampledDepthBuffer===!1&&p){let n=e.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT;t.invalidateFramebuffer(t.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=mt,this.setupFrameBufferTexture=lt,this.useMultisampledRTT=_t,this.dispose=function(){for(let e of y){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?ue(t):le(t))}y.clear(),g.clear()}}function nm(e,t){return{convert:function(n,r=``){let i,a=pe.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var rm=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,im=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,am=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new mn(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new gt({vertexShader:rm,fragmentShader:im,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new rn(new sn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},om=class extends a{constructor(e,t){super();let n=this,r=null,i=1,a=null,s=`local-floor`,c=1,l=null,u=null,d=null,f=null,p=null,m=null,h=typeof XRWebGLBinding<`u`,g=new am,_={},v=t.getContextAttributes(),y=null,b=null,x=[],S=[],ee=new ce,C=null,T=null,E=new un;E.viewport=new _n;let ne=new un;ne.viewport=new _n;let re=[E,ne],D=new ht,ie=null,O=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=x[e];return t===void 0&&(t=new o,x[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=x[e];return t===void 0&&(t=new o,x[e]=t),t.getGripSpace()},this.getHand=function(e){let t=x[e];return t===void 0&&(t=new o,x[e]=t),t.getHandSpace()};function k(e){let t=S.indexOf(e.inputSource);if(t===-1)return;let n=x[t];n!==void 0&&(n.update(e.inputSource,e.frame,l||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ae(){r.removeEventListener(`select`,k),r.removeEventListener(`selectstart`,k),r.removeEventListener(`selectend`,k),r.removeEventListener(`squeeze`,k),r.removeEventListener(`squeezestart`,k),r.removeEventListener(`squeezeend`,k),r.removeEventListener(`end`,ae),r.removeEventListener(`inputsourceschange`,oe);for(let e=0;e<x.length;e++){let t=S[e];t!==null&&(S[e]=null,x[e].disconnect(t))}ie=null,O=null,g.reset();for(let e in _)delete _[e];if(e.setRenderTarget(y),p=null,f=null,d=null,r=null,b=null,le.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(ee.width,ee.height,!1),T!==null){let e=T.camera;e.fov=T.fov,e.zoom=T.zoom,e.updateProjectionMatrix(),T=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&w(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){s=e,n.isPresenting===!0&&w(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(e){l=e},this.getBaseLayer=function(){return f===null?p:f},this.getBinding=function(){return d===null&&h&&(d=new XRWebGLBinding(r,t)),d},this.getFrame=function(){return m},this.getSession=function(){return r},this.setSession=async function(o){if((r=o)!==null){if(y=e.getRenderTarget(),r.addEventListener(`select`,k),r.addEventListener(`selectstart`,k),r.addEventListener(`selectend`,k),r.addEventListener(`squeeze`,k),r.addEventListener(`squeezestart`,k),r.addEventListener(`squeezeend`,k),r.addEventListener(`end`,ae),r.addEventListener(`inputsourceschange`,oe),v.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(ee),h&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;v.depth&&(o=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=v.stencil?gn:fn,a=v.stencil?me:nn);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};d=this.getBinding(),f=d.createProjectionLayer(s),r.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),b=new te(f.textureWidth,f.textureHeight,{format:he,type:ft,depthTexture:new de(f.textureWidth,f.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let n={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:i};p=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),b=new te(p.framebufferWidth,p.framebufferHeight,{format:he,type:ft,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await r.requestReferenceSpace(s),le.setContext(r),le.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function oe(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=S.indexOf(n);r>=0&&(S[r]=null,x[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=S.indexOf(n);if(r===-1){for(let e=0;e<x.length;e++)if(e>=S.length){S.push(n),r=e;break}else if(S[e]===null){S[e]=n,r=e;break}if(r===-1)break}let i=x[r];i&&i.connect(n)}}function A(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;g.texture!==null&&(g.depthNear>0&&(t=g.depthNear),g.depthFar>0&&(n=g.depthFar)),D.near=ne.near=E.near=t,D.far=ne.far=E.far=n,(ie!==D.near||O!==D.far)&&(r.updateRenderState({depthNear:D.near,depthFar:D.far}),ie=D.near,O=D.far),D.layers.mask=e.layers.mask|6,E.layers.mask=D.layers.mask&-5,ne.layers.mask=D.layers.mask&-3;let i=e.parent,a=D.cameras;A(D,i);for(let e=0;e<a.length;e++)A(a[e],i);D.projectionMatrix.copy(E.projectionMatrix),D.projectionMatrixInverse.copy(E.projectionMatrixInverse),T===null&&e.isPerspectiveCamera&&(T={camera:e,fov:e.fov,zoom:e.zoom}),se(e,D,i)};function se(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=ln*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(f!==null||p!==null)return c},this.setFoveation=function(e){c=e,f!==null&&(f.fixedFoveation=e),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=e)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(D)},this.getCameraTexture=function(e){return _[e]};let j=null,le=new aa;le.setAnimationLoop(function(t,i){if(u=i.getViewerPose(l||a),m=i,u!==null){let t=u.views;p!==null&&(e.setRenderTargetFramebuffer(b,p.framebuffer),e.setRenderTarget(b));let i=!1;t.length!==D.cameras.length&&(D.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(p!==null)a=p.getViewport(r);else{let t=d.getViewSubImage(f,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(b,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(b))}let o=re[n];o===void 0&&(o=new un,o.layers.enable(n),o.viewport=new _n,re[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(D.matrix.copy(o.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),i===!0&&D.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&h){d=n.getBinding();let e=d.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&g.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&h){e.state.unbindTexture(),d=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=_[n];e||(e=new mn,_[n]=e);let t=d.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<x.length;e++){let t=S[e],n=x[e];t!==null&&n!==void 0&&n.update(t,i,l||a)}j&&j(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),m=null}),this.setAnimationLoop=function(e){j=e},this.dispose=function(){}}},sm=new _,cm=new f;cm.set(-1,0,0,0,1,0,0,0,1);function lm(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function i(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(sm.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(cm),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function a(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function s(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function c(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,r(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,r,l,u,d){r.isNodeMaterial?r.uniformsNeedUpdate=!1:r.isMeshBasicMaterial?i(e,r):r.isMeshLambertMaterial?(i(e,r),r.envMap&&(e.envMapIntensity.value=r.envMapIntensity)):r.isMeshToonMaterial?(i(e,r),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,r)):r.isMeshPhongMaterial?(i(e,r),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,r),r.envMap&&(e.envMapIntensity.value=r.envMapIntensity)):r.isMeshStandardMaterial?(i(e,r),s(e,r),r.isMeshPhysicalMaterial&&c(e,r,d)):r.isMeshMatcapMaterial?(i(e,r),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,r)):r.isMeshDepthMaterial?i(e,r):r.isMeshDistanceMaterial?(i(e,r),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,r)):r.isMeshNormalMaterial?i(e,r):r.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,r),r.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,r)):r.isPointsMaterial?a(e,r,l,u):r.isSpriteMaterial?o(e,r):r.isShadowMaterial?(e.color.value.copy(r.color),e.opacity.value=r.opacity):r.isShaderMaterial&&(r.uniformsNeedUpdate=!1)}}}function um(e,t,n,r){let i={},a={};function o(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)s(t[n],e,n,a);else s(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function s(t,n,r,i){if(l(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=f(i,!0);c(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else c(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function c(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function l(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)u(i[n],e,n)===!0&&(t=!0);return t}return u(i,r,a)}function u(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function d(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=f(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function f(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?w(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):w(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function p(t){let n=t.target;n.removeEventListener(`dispose`,p),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(d(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,p));let l=s.program;r.updateUBOMapping(n,l);let u=t.render.frame;a[n.id]!==u&&(o(n),a[n.id]=u)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var dm=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),fm=null;function pm(){return fm===null&&(fm=new j(dm,16,16,m,st),fm.name=`DFG_LUT`,fm.minFilter=P,fm.magFilter=P,fm.wrapS=dt,fm.wrapT=dt,fm.generateMipmaps=!1,fm.needsUpdate=!0),fm}var mm=class{constructor(e={}){let{canvas:n=re(),context:r=null,depth:a=!0,stencil:o=!1,alpha:l=!1,antialias:u=!1,premultipliedAlpha:d=!0,preserveDrawingBuffer:f=!1,powerPreference:p=`default`,failIfMajorPerformanceCaveat:m=!1,reversedDepthBuffer:h=!1,outputBufferType:g=ft}=e;this.isWebGLRenderer=!0;let y;if(r!==null){if(typeof WebGLRenderingContext<`u`&&r instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);y=r.getContextAttributes().alpha}else y=l;let b=g,x=new Set([tt,ie,v]),C=new Set([ft,nn,rt,me,mt,at]),T=new Uint32Array(4),E=new Int32Array(4),ne={textures:[],min:[],max:[],resolution:[],intensity:[]},D=null,O=null,k=[],ae=[],oe=null;this.domElement=n,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let A=this,se=!1,j=null,ce=null,le=null,ue=null;this._outputColorSpace=t;let M=0,de=0,fe=null,he=-1,ge=null,_e=new _n,et=new _n,nt=null,it=new dn(0),ot=0,lt=n.width,ut=n.height,dt=1,pt=null,ht=null,gt=new _n(0,0,lt,ut),_t=new _n(0,0,lt,ut),en=!1,tn=new s,rn=new ee,an=!1,on=!1,sn=new _,cn=new pn,ln=new _n,un={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},fn=!1;function mn(){return fe===null?dt:1}let N=r;function gn(e,t){return n.getContext(e,t)}let P,er,F,tr,I,L,R,nr,rr,ir,ar,or,sr,cr,lr,ur,dr,fr,pr,mr,hr,gr,_r;try{let e={alpha:!0,depth:a,stencil:o,antialias:u,premultipliedAlpha:d,preserveDrawingBuffer:f,powerPreference:p,failIfMajorPerformanceCaveat:m};if(`setAttribute`in n&&n.setAttribute(`data-engine`,`three.js r188`),n.addEventListener(`webglcontextlost`,ni,!1),n.addEventListener(`webglcontextrestored`,ri,!1),n.addEventListener(`webglcontextcreationerror`,ii,!1),N===null){let t=`webgl2`;if((N=gn(t,e))===null)throw gn(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}ei()}catch(e){throw n.removeEventListener(`webglcontextlost`,ni,!1),n.removeEventListener(`webglcontextrestored`,ri,!1),n.removeEventListener(`webglcontextcreationerror`,ii,!1),c(`WebGLRenderer: `+e.message),e}function ei(){P=new as(N),P.init(),hr=new nm(N,P),er=new so(N,P,e,hr),F=new em(N,P),er.reversedDepthBuffer&&h&&F.buffers.depth.setReversed(!0),ce=N.createFramebuffer(),le=N.createFramebuffer(),ue=N.createFramebuffer(),tr=new cs(N),I=new gf,L=new tm(N,P,F,I,er,hr,tr),R=new is(A),nr=new oa(N),gr=new ao(N,nr),rr=new os(N,nr,tr,gr),ir=new us(N,rr,nr,gr,tr),fr=new ls(N,er,L),lr=new co(I),ar=new hf(A,R,P,er,gr,lr),or=new lm(A,I),sr=new np,cr=new lp(P),dr=new io(A,R,F,ir,y,d),ur=new _p(A,ir,er),_r=new um(N,tr,er,F),pr=new oo(N,P,tr),mr=new ss(N,P,tr),tr.programs=ar.programs,A.capabilities=er,A.extensions=P,A.properties=I,A.renderLists=sr,A.shadowMap=ur,A.state=F,A.info=tr}b!==1009&&(oe=new fs(b,n.width,n.height,u,a,o));let ti=new om(A,N);this.xr=ti,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){let e=P.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=P.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return dt},this.setPixelRatio=function(e){e!==void 0&&e!==dt&&(dt=e,this.setSize(lt,ut,!1))},this.getSize=function(e){return e.set(lt,ut)},this.setSize=function(e,t,r=!0){ti.isPresenting?w(`WebGLRenderer: Can't change size while VR device is presenting.`):(lt=e,ut=t,n.width=Math.floor(e*dt),n.height=Math.floor(t*dt),r===!0&&(n.style.width=e+`px`,n.style.height=t+`px`),oe!==null&&oe.setSize(n.width,n.height),this.setViewport(0,0,e,t))},this.getDrawingBufferSize=function(e){return e.set(lt*dt,ut*dt).floor()},this.setDrawingBufferSize=function(e,t,r){lt=e,ut=t,dt=r,n.width=Math.floor(e*r),n.height=Math.floor(t*r),oe!==null&&oe.setSize(n.width,n.height),this.setViewport(0,0,e,t)},this.setEffects=function(e){if(b===1009)c(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){w(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}oe.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(_e)},this.getViewport=function(e){return e.copy(gt)},this.setViewport=function(e,t,n,r){e.isVector4?gt.set(e.x,e.y,e.z,e.w):gt.set(e,t,n,r),F.viewport(_e.copy(gt).multiplyScalar(mn()).round())},this.getScissor=function(e){return e.copy(_t)},this.setScissor=function(e,t,n,r){e.isVector4?_t.set(e.x,e.y,e.z,e.w):_t.set(e,t,n,r),F.scissor(et.copy(_t).multiplyScalar(mn()).round())},this.getScissorTest=function(){return en},this.setScissorTest=function(e){F.setScissorTest(en=e)},this.setOpaqueSort=function(e){pt=e},this.setTransparentSort=function(e){ht=e},this.getClearColor=function(e){return e.copy(dr.getClearColor())},this.setClearColor=function(){dr.setClearColor(...arguments)},this.getClearAlpha=function(){return dr.getClearAlpha()},this.setClearAlpha=function(){dr.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(fe!==null){let t=fe.texture.format;e=x.has(t)}if(e){let e=fe.texture.type,t=C.has(e),n=dr.getClearColor(),r=dr.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(T[0]=i,T[1]=a,T[2]=o,T[3]=r,N.clearBufferuiv(N.COLOR,0,T)):(E[0]=i,E[1]=a,E[2]=o,E[3]=r,N.clearBufferiv(N.COLOR,0,E))}else r|=N.COLOR_BUFFER_BIT}t&&(r|=N.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&N.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),j=e},this.dispose=function(){n.removeEventListener(`webglcontextlost`,ni,!1),n.removeEventListener(`webglcontextrestored`,ri,!1),n.removeEventListener(`webglcontextcreationerror`,ii,!1),oe!==null&&oe.dispose(),dr.dispose(),sr.dispose(),cr.dispose(),L.dispose(),I.dispose(),R.dispose(),ir.dispose(),rr.dispose(),gr.dispose(),_r.dispose(),ar.dispose(),ti.dispose(),ti.removeEventListener(`sessionstart`,ci),ti.removeEventListener(`sessionend`,li),ui.stop()};function ni(e){e.preventDefault(),ct(`WebGLRenderer: Context Lost.`),se=!0}function ri(){ct(`WebGLRenderer: Context Restored.`),se=!1;let e=tr.autoReset,t=ur.enabled,n=ur.autoUpdate,r=ur.needsUpdate,i=ur.type;ei(),tr.autoReset=e,ur.enabled=t,ur.autoUpdate=n,ur.needsUpdate=r,ur.type=i}function ii(e){c(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function ai(e){let t=e.target;t.removeEventListener(`dispose`,ai),function(e){(function(e){let t=I.get(e).programs;t!==void 0&&(t.forEach(function(e){ar.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&ar.releaseShaderCache(e)})(e),I.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=un);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=ra(e,t,n,r,i);F.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=rr.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;gr.setup(i,r,s,n,c);let h,g=pr;if(c!==null&&(h=nr.get(c),(g=mr).setIndex(h)),i.isMesh)r.wireframe===!0?(F.setLineWidth(r.wireframeLinewidth*mn()),g.setMode(N.LINES)):g.setMode(N.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),F.setLineWidth(e*mn()),i.isLineSegments?g.setMode(N.LINES):i.isLineLoop?g.setMode(N.LINE_LOOP):g.setMode(N.LINE_STRIP)}else i.isPoints?g.setMode(N.POINTS):i.isSprite&&g.setMode(N.TRIANGLES);if(i.isBatchedMesh){if(P.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?nr.get(c).bytesPerElement:1,o=I.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(N,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function oi(e,t,n,r){j!==null&&e.isNodeMaterial&&j.setObject(r,e),an===!0&&lr.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,_i(e,t,r),e.side=0,e.needsUpdate=!0,_i(e,t,r),e.side=2):_i(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),j!==null&&j.renderStart(e,t,n),O=cr.get(n),O.init(t),ae.push(O),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(O.pushLight(e),e.castShadow&&O.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(O.pushLight(e),e.castShadow&&O.pushShadow(e))}),O.setupLights(),j!==null&&j.updateLights(O.state.lightsArray),on=this.localClippingEnabled,(an=lr.init(this.clippingPlanes,on))===!0&&lr.setGlobalState(this.clippingPlanes,t),j!==null&&ur.render(O.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];oi(o,n,t,e),r.add(o)}else oi(i,n,t,e),r.add(i)}}),O=ae.pop(),j!==null&&j.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=I.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}P.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let si=null;function ci(){ui.stop()}function li(){ui.start()}let ui=new aa;ui.setAnimationLoop(function(e){si&&si(e)}),typeof self<`u`&&ui.setContext(self),this.setAnimationLoop=function(e){si=e,ti.setAnimationLoop(e),e===null?ui.stop():ui.start()},ti.addEventListener(`sessionstart`,ci),ti.addEventListener(`sessionend`,li),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){c(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(se===!0)return;j!==null&&j.renderStart(e,t);let n=ti.enabled===!0&&ti.isPresenting===!0,r=oe!==null&&(fe===null||n)&&oe.begin(A,fe);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),ti.enabled===!0&&ti.isPresenting===!0&&(oe===null||oe.isCompositing()===!1)&&(ti.cameraAutoUpdate===!0&&ti.updateCamera(t),t=ti.getCamera()),e.isScene===!0&&e.onBeforeRender(A,e,t,fe),O=cr.get(e,ae.length),O.init(t),O.state.textureUnits=L.getTextureUnits(),ae.push(O),sn.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?rn.setFromArrayCamera(t):tn.setFromProjectionMatrix(sn,hn,t.reversedDepth),on=this.localClippingEnabled,an=lr.init(this.clippingPlanes,on),D=sr.get(e,k.length),D.init(),k.push(D),this.info.render.frame++,ti.enabled===!0&&ti.isPresenting===!0){let e=A.xr.getDepthSensingMesh();e!==null&&di(e,t,-1/0,A.sortObjects)}di(e,t,0,A.sortObjects),D.finish(),j!==null&&j.updateLights(O.state.lightsArray),A.sortObjects===!0&&D.sort(pt,ht),(fn=ti.enabled===!1||ti.isPresenting===!1||ti.hasDepthSensing()===!1)&&dr.addToRenderList(D,e),this.info.autoReset===!0&&this.info.reset(),an===!0&&lr.beginShadows();let i=O.state.shadowsArray;if(ur.render(i,e,t),an===!0&&lr.endShadows(),(r&&oe.hasRenderPass())===!1){let n=D.opaque,r=D.transmissive;if(O.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)pi(n,r,e,i[t]);fn&&dr.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];fi(D,e,n,n.viewport)}}else r.length>0&&pi(n,r,e,t),fn&&dr.render(e),fi(D,e,t)}fe!==null&&de===0&&(L.updateMultisampleRenderTarget(fe),L.updateRenderTargetMipmap(fe)),r&&oe.end(A),e.isScene===!0&&e.onAfterRender(A,e,t),gr.resetDefaultState(),he=-1,ge=null,ae.pop(),ae.length>0?(O=ae[ae.length-1],L.setTextureUnits(O.state.textureUnits),an===!0&&lr.setGlobalState(A.clippingPlanes,O.state.camera)):O=null,k.pop(),D=k.length>0?k[k.length-1]:null,j!==null&&j.renderEnd()};function di(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)O.pushLight(e),e.castShadow&&O.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?rn:tn;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&ln.setFromMatrixPosition(e.matrixWorld).applyMatrix4(sn);let i=ir.update(e),a=e.material;a.visible&&D.push(e,i,a,n,ln.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?rn:tn;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=ir.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),ln.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ln.copy(e.boundingSphere.center)),ln.applyMatrix4(e.matrixWorld).applyMatrix4(sn)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&D.push(e,i,c,n,ln.z,s,t)}}else a.visible&&D.push(e,i,a,n,ln.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)di(i[e],t,n,r)}function fi(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;O.setupLightsView(n),an===!0&&lr.setGlobalState(A.clippingPlanes,n),r&&F.viewport(_e.copy(r)),i.length>0&&mi(i,t,n),a.length>0&&mi(a,t,n),o.length>0&&mi(o,t,n),F.buffers.depth.setTest(!0),F.buffers.depth.setMask(!0),F.buffers.color.setMask(!0),F.setPolygonOffset(!1)}function pi(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(O.state.transmissionRenderTarget[r.id]===void 0){let e=P.has(`EXT_color_buffer_half_float`)||P.has(`EXT_color_buffer_float`);O.state.transmissionRenderTarget[r.id]=new te(1,1,{generateMipmaps:!0,type:e?st:ft,minFilter:i,samples:Math.max(4,er.samples),stencilBuffer:o,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:pe.workingColorSpace})}let a=O.state.transmissionRenderTarget[r.id],s=r.viewport||_e;a.setSize(s.z*A.transmissionResolutionScale,s.w*A.transmissionResolutionScale);let c=A.getRenderTarget(),l=A.getActiveCubeFace(),u=A.getActiveMipmapLevel();A.setRenderTarget(a),A.getClearColor(it),(ot=A.getClearAlpha())<1&&A.setClearColor(0xffffff,.5),A.clear(),fn&&dr.render(n);let d=A.toneMapping;A.toneMapping=0;let f=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),O.setupLightsView(r),an===!0&&lr.setGlobalState(A.clippingPlanes,r),mi(e,n,r),L.updateMultisampleRenderTarget(a),L.updateRenderTargetMipmap(a),P.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,hi(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(L.updateMultisampleRenderTarget(a),L.updateRenderTargetMipmap(a))}A.setRenderTarget(c,l,u),A.setClearColor(it,ot),f!==void 0&&(r.viewport=f),A.toneMapping=d}function mi(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&hi(o,t,n,s,l,c)}}function hi(e,t,n,r,i,a){j!==null&&i.isNodeMaterial&&j.setObject(e,i),e.onBeforeRender(A,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(A,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,A.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,A.renderBufferDirect(n,t,r,i,e,a),i.side=2):A.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(A,t,n,r,i,a)}function gi(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function _i(e,t,n){t.isScene!==!0&&(t=un);let r=I.get(e),i=O.state.lights,a=O.state.shadowsArray,o=i.state.version,s=ar.getParameters(e,i.state,a,t,n,O.state.lightProbeGridArray),c=ar.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=R.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,ai),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return na(e,s),d}else s.uniforms=ar.getUniforms(e),j!==null&&e.isNodeMaterial&&j.build(e,n,s),e.onBeforeCompile(s,A),d=ar.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=lr.uniform),na(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=gi(O.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function ea(e,t,n,r,i){let a=I.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=_i(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function ta(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=rd.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function na(e,t){let n=I.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function ra(e,t,n,r,i){t.isScene!==!0&&(t=un),L.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=fe===null?A.outputColorSpace:fe.isXRRenderTarget===!0?fe.texture.colorSpace:pe.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=R.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(fe===null||fe.isXRRenderTarget===!0)&&(h=A.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=I.get(r),y=O.state.lights;if(an===!0&&(on===!0||e!==ge)){let t=e===ge&&r.id===he;lr.setState(r,e,t)}let b=!1,x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==lr.numPlanes||v.numIntersection!==lr.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===gi(O.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(x=!0):b=!0:b=!0:(b=!0,v.__version=r.version);let S=v.currentProgram;(b===!0||x===!0)&&(S=x===!0?ea(r,t,i,s,h):_i(r,t,i),j&&r.isNodeMaterial&&j.onUpdateProgram(r,S,v));let ee=!1,C=!1,w=!1,T=S.getUniforms(),E=v.uniforms;if(F.useProgram(S.program)&&(w=C=ee=!0),r.id!==he&&(he=r.id,C=!0),ee||ge!==e){F.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),T.setValue(N,`projectionMatrix`,e.projectionMatrix),T.setValue(N,`viewMatrix`,e.matrixWorldInverse);let t=T.map.cameraPosition;t!==void 0&&t.setValue(N,cn.setFromMatrixPosition(e.matrixWorld)),er.logarithmicDepthBuffer&&T.setValue(N,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&T.setValue(N,`isOrthographic`,e.isOrthographicCamera===!0),ge!==e&&(ge=e,w=C=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&T.setValue(N,`sunShadowMap`,y.state.sunShadowMap,L),y.state.directionalShadowMap.length>0&&T.setValue(N,`directionalShadowMap`,y.state.directionalShadowMap,L),y.state.spotShadowMap.length>0&&T.setValue(N,`spotShadowMap`,y.state.spotShadowMap,L),y.state.pointShadowMap.length>0&&T.setValue(N,`pointShadowMap`,y.state.pointShadowMap,L)),i.isSkinnedMesh){T.setOptional(N,i,`bindMatrix`),T.setOptional(N,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),T.setValue(N,`boneTexture`,e.boneTexture,L))}i.isBatchedMesh&&(T.setOptional(N,i,`batchingTexture`),T.setValue(N,`batchingTexture`,i._matricesTexture,L),T.setOptional(N,i,`batchingIdTexture`),T.setValue(N,`batchingIdTexture`,i._indirectTexture,L),T.setOptional(N,i,`batchingColorTexture`),i._colorsTexture!==null&&T.setValue(N,`batchingColorTexture`,i._colorsTexture,L));let te=n.morphAttributes;if((te.position!==void 0||te.normal!==void 0||te.color!==void 0)&&fr.update(i,n,S),(C||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,T.setValue(N,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(E.envMapIntensity.value=t.environmentIntensity),E.dfgLUT!==void 0&&(E.dfgLUT.value=pm()),C){if(T.setValue(N,`toneMappingExposure`,A.toneMappingExposure),v.needsLights&&ia(E,w),a&&r.fog===!0&&or.refreshFogUniforms(E,a),or.refreshMaterialUniforms(E,r,dt,ut,O.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=ne,t=0;for(let n of O.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;E.probesSH.value=e.textures,E.probesMin.value=e.min,E.probesMax.value=e.max,E.probesResolution.value=e.resolution,E.probesIntensity.value=e.intensity}rd.upload(N,ta(v),E,L)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(rd.upload(N,ta(v),E,L),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&T.setValue(N,`center`,i.center),T.setValue(N,`modelViewMatrix`,i.modelViewMatrix),T.setValue(N,`normalMatrix`,i.normalMatrix),T.setValue(N,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];_r.update(n,S),_r.bind(n,S)}}return S}function ia(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return M},this.getActiveMipmapLevel=function(){return de},this.getRenderTarget=function(){return fe},this.setRenderTargetTextures=function(e,t,n){let r=I.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),I.get(e.texture).__webglTexture=t,I.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=I.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){fe=e,M=t,de=n;let r=null,i=!1,a=!1;if(e){let o=I.get(e);if(o.__useDefaultFramebuffer!==void 0){F.bindFramebuffer(N.FRAMEBUFFER,o.__webglFramebuffer),_e.copy(e.viewport),et.copy(e.scissor),nt=e.scissorTest,F.viewport(_e),F.scissor(et),F.setScissorTest(nt),he=-1;return}if(o.__webglFramebuffer===void 0)L.setupRenderTarget(e);else if(o.__hasExternalTextures)L.rebindTextures(e,I.get(e.texture).__webglTexture,I.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&I.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);L.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=I.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&L.useMultisampledRTT(e)===!1?I.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,_e.copy(e.viewport),et.copy(e.scissor),nt=e.scissorTest}else _e.copy(gt).multiplyScalar(dt).round(),et.copy(_t).multiplyScalar(dt).round(),nt=en;if(n!==0&&(r=ce),F.bindFramebuffer(N.FRAMEBUFFER,r)&&F.drawBuffers(e,r),F.viewport(_e),F.scissor(et),F.setScissorTest(nt),i){let r=I.get(e.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=I.get(e.textures[t]);N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=I.get(e.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,t.__webglTexture,n)}he=-1};function z(e){let t=I.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=er.textureFormatReadable(e.format),t.__typeReadable=er.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){c(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let l=I.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(l=l[o]),Array.isArray(l)&&(l=l[0]),l){let o=F.getBoundFramebuffer(N.READ_FRAMEBUFFER);F.bindFramebuffer(N.READ_FRAMEBUFFER,l);try{let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+s);let d=z(o);if(d.__formatReadable===!1){c(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(d.__typeReadable===!1){c(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&N.readPixels(t,n,r,i,hr.convert(l),hr.convert(u),a)}finally{F.bindFramebuffer(N.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=I.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=F.getBoundFramebuffer(N.READ_FRAMEBUFFER);F.bindFramebuffer(N.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+s);let f=z(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=N.createBuffer();N.bindBuffer(N.PIXEL_PACK_BUFFER,p),N.bufferData(N.PIXEL_PACK_BUFFER,a.byteLength,N.STREAM_READ),N.readPixels(t,n,r,i,hr.convert(u),hr.convert(d),0),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),F.bindFramebuffer(N.READ_FRAMEBUFFER,o);let m=N.fenceSync(N.SYNC_GPU_COMMANDS_COMPLETE,0);return N.flush(),await S(N,m,4),N.bindBuffer(N.PIXEL_PACK_BUFFER,p),N.getBufferSubData(N.PIXEL_PACK_BUFFER,0,a),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),N.deleteBuffer(p),N.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;L.setTexture2D(e,0),F.activeTexture(N.TEXTURE0),N.copyTexSubImage2D(N.TEXTURE_2D,n,0,0,o,s,i,a),F.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=hr.convert(t.format),_=hr.convert(t.type),v;t.isData3DTexture?(L.setTexture3D(t,0),v=N.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(L.setTexture2DArray(t,0),v=N.TEXTURE_2D_ARRAY):(L.setTexture2D(t,0),v=N.TEXTURE_2D),F.activeTexture(N.TEXTURE0),F.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,t.flipY),F.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),F.pixelStorei(N.UNPACK_ALIGNMENT,t.unpackAlignment);let y=F.getParameter(N.UNPACK_ROW_LENGTH),b=F.getParameter(N.UNPACK_IMAGE_HEIGHT),x=F.getParameter(N.UNPACK_SKIP_PIXELS),S=F.getParameter(N.UNPACK_SKIP_ROWS),ee=F.getParameter(N.UNPACK_SKIP_IMAGES);F.pixelStorei(N.UNPACK_ROW_LENGTH,h.width),F.pixelStorei(N.UNPACK_IMAGE_HEIGHT,h.height),F.pixelStorei(N.UNPACK_SKIP_PIXELS,l),F.pixelStorei(N.UNPACK_SKIP_ROWS,u),F.pixelStorei(N.UNPACK_SKIP_IMAGES,d);let C=e.isDataArrayTexture||e.isData3DTexture,w=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=I.get(e),r=I.get(t),h=I.get(n.__renderTarget),g=I.get(r.__renderTarget);F.bindFramebuffer(N.READ_FRAMEBUFFER,h.__webglFramebuffer),F.bindFramebuffer(N.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)C&&(N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,I.get(e).__webglTexture,i,d+n),N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,I.get(t).__webglTexture,a,m+n)),N.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,N.DEPTH_BUFFER_BIT,N.NEAREST);F.bindFramebuffer(N.READ_FRAMEBUFFER,null),F.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||I.has(e)){let n=I.get(e),r=I.get(t);F.bindFramebuffer(N.READ_FRAMEBUFFER,le),F.bindFramebuffer(N.DRAW_FRAMEBUFFER,ue);for(let e=0;e<c;e++)C?N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):N.framebufferTexture2D(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,n.__webglTexture,i),w?N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):N.framebufferTexture2D(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,r.__webglTexture,a),i===0?w?N.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):N.copyTexSubImage2D(v,a,f,p,l,u,o,s):N.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,N.COLOR_BUFFER_BIT,N.NEAREST);F.bindFramebuffer(N.READ_FRAMEBUFFER,null),F.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else w?e.isDataTexture||e.isData3DTexture?N.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?N.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):N.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):N.texSubImage2D(N.TEXTURE_2D,a,f,p,o,s,g,_,h);F.pixelStorei(N.UNPACK_ROW_LENGTH,y),F.pixelStorei(N.UNPACK_IMAGE_HEIGHT,b),F.pixelStorei(N.UNPACK_SKIP_PIXELS,x),F.pixelStorei(N.UNPACK_SKIP_ROWS,S),F.pixelStorei(N.UNPACK_SKIP_IMAGES,ee),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&N.generateMipmap(v),F.unbindTexture()},this.initRenderTarget=function(e){I.get(e).__webglFramebuffer===void 0&&L.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?L.setTextureCube(e,0):e.isData3DTexture?L.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?L.setTexture2DArray(e,0):L.setTexture2D(e,0),F.unbindTexture()},this.resetState=function(){M=0,de=0,fe=null,F.reset(),gr.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return hn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=pe._getDrawingBufferColorSpace(e),t.unpackColorSpace=pe._getUnpackColorSpace()}},hm=class{listeners=new Map;on(e,t){let n=this.listeners.get(e);return n||this.listeners.set(e,n=new Set),n.add(t),()=>n.delete(t)}emit(e,t){let n=this.listeners.get(e);if(n)for(let e of[...n])e(t)}},gm={KeyF:`torch`,Space:`shutter`,KeyG:`flash`,KeyZ:`zoom`,KeyC:`recentre`,KeyO:`overlay`},_m=class{held=new Set;constructor(e){addEventListener(`keydown`,t=>{if(t.metaKey||t.ctrlKey||t.altKey)return;this.held.add(t.code);let n=gm[t.code];n&&(t.preventDefault(),t.repeat||e(n))}),addEventListener(`keyup`,e=>this.held.delete(e.code)),addEventListener(`blur`,()=>this.held.clear())}get walk(){let e=this.held.has(`KeyW`)||this.held.has(`ArrowUp`);return e===(this.held.has(`KeyS`)||this.held.has(`ArrowDown`))?0:e?1:-1}get turn(){let e=this.held.has(`KeyA`)||this.held.has(`ArrowLeft`),t=this.held.has(`KeyD`)||this.held.has(`ArrowRight`);return e===t?0:t?1:-1}},eh=280,th=12,nh=340,rh=1.5,ih=1.25,ah=class{surface;handlers;perPixel;mouseTurns=!1;fingers=new Map;most=0;lastTap={time:-1/0,x:0,y:0};constructor(e,t,n){this.surface=e,this.handlers=t,this.perPixel=n,e.addEventListener(`pointerdown`,this.down),e.addEventListener(`pointermove`,this.move),e.addEventListener(`pointerup`,this.up),e.addEventListener(`pointercancel`,this.up),e.addEventListener(`click`,()=>{this.mouseTurns=!matchMedia(`(pointer: coarse)`).matches}),this.keepBrowserStill()}down=e=>{let{clientX:t,clientY:n}=e;this.fingers.set(e.pointerId,{x:t,y:n,from:{x:t,y:n},since:e.timeStamp,moved:!1}),this.most=Math.max(this.most,this.fingers.size);try{this.surface.setPointerCapture(e.pointerId)}catch{}};move=e=>{let t=this.perPixel();if(e.pointerType===`mouse`&&e.buttons===0){this.mouseTurns&&this.handlers.turn(-e.movementX*t*ih,-e.movementY*t*ih);return}let n=this.fingers.get(e.pointerId);if(!n)return;let r=e.clientX-n.x,i=e.clientY-n.y;n.x=e.clientX,n.y=e.clientY,Math.hypot(n.x-n.from.x,n.y-n.from.y)>th&&(n.moved=!0),this.fingers.size===1&&this.handlers.turn(r*t*rh,i*t*rh)};up=e=>{let t=this.fingers.get(e.pointerId);if(this.fingers.delete(e.pointerId),!t||this.fingers.size>0)return;let n=this.most;if(this.most=0,e.type===`pointercancel`&&n<3)return;let r=!t.moved&&e.timeStamp-t.since<eh;n>=3?t.moved||this.handlers.threeFingerTap():!r||n>1||(Math.hypot(t.x-this.lastTap.x,t.y-this.lastTap.y)<40&&e.timeStamp-this.lastTap.time<nh?(this.lastTap.time=-1/0,this.handlers.doubleTap()):this.lastTap={time:e.timeStamp,x:t.x,y:t.y})};keepBrowserStill(){let e=e=>{e.cancelable&&e.preventDefault()};for(let t of[`gesturestart`,`gesturechange`,`contextmenu`,`dblclick`,`selectstart`,`dragstart`])document.addEventListener(t,e,{passive:!1});document.addEventListener(`touchmove`,t=>{t.target instanceof Element&&getComputedStyle(t.target).touchAction!==`none`||e(t)},{passive:!1})}},oh=class{time=0;waiting=[];conditions=[];in(e,t){this.waiting.push({at:this.time+e,act:t})}wait(e){return new Promise(t=>this.in(e,t))}until(e){return new Promise(t=>this.conditions.push({is:e,act:t}))}step(e){this.time+=e;let t=this.waiting.filter(({at:e})=>e<=this.time+1e-6);if(t.length>0){this.waiting=this.waiting.filter(e=>!t.includes(e));for(let{act:e}of t)e()}let n=this.conditions.filter(({is:e})=>e());if(n.length>0){this.conditions=this.conditions.filter(e=>!n.includes(e));for(let{act:e}of n)e()}}clear(){this.waiting=[],this.conditions=[]}};function sh(e){for(;;){let t=e.next();if(t.done)return t.value}}var V=(e,t)=>Math.max(1,Math.round(e*t)),H=(e,t,n)=>Math.min(n,Math.max(t,e)),ch=(e,t,n)=>e+(t-e)*n;function U(e,t){if(t<=e[0][0])return e[0][1];for(let n=1;n<e.length;n++){let[r,i]=e[n];if(t<=r){let[a,o]=e[n-1];return r===a?i:o+(i-o)*(t-a)/(r-a)}}return e[e.length-1][1]}function lh(e,t,n){return e<0?0:e<t?e/t:Math.exp(-6.9*(e-t)/n)}function W(e,t){let n=new Float32Array(t);for(let r=0;r<t;r++)n[r]=e.next()*2-1;return n}function uh(e,t){let n=new Float32Array(t),r=0;for(let i=0;i<t;i++)r=(r+(e.next()*2-1)*.02)*.996,n[i]=r*3.5;return n}function dh(e,t){let n=new Float32Array(t),r=0,i=0,a=0;for(let o=0;o<t;o++){let t=e.next()*2-1;r=.99765*r+t*.099046,i=.963*i+t*.2965164,a=.57*a+t*1.0526913,n[o]=(r+i+a+t*.1848)*.2}return n}function G(e,t,n,r,i=Math.SQRT1_2){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=typeof r==`function`,h=e=>{let r=2*Math.PI*H(e,10,t*.45)/t,a=Math.cos(r),o=Math.sin(r)/(2*i),s=1+o;n===`lowpass`?(u=(1-a)/s,l=d=u/2):n===`highpass`?(u=-(1+a)/s,l=d=-u/2):(l=o/s,u=0,d=-l),f=-2*a/s,p=(1-o)/s};m||h(r);for(let n=0;n<e.length;n++){m&&!(n&31)&&h(r(n/t));let i=e[n],g=l*i+u*a+d*o-f*s-p*c;o=a,a=i,c=s,s=g,e[n]=g}return e}function K(e,t,n){for(let r=0;r<e.length;r++)e[r]*=n(r/t);return e}function q(e,t,n,r=0,i=1){let a=Math.round(r*n),o=Math.min(t.length,e.length-a);for(let n=Math.max(0,-a);n<o;n++)e[a+n]+=t[n]*i;return e}function J(e,t,n,r,i=`sine`){let a=new Float32Array(V(t,e)),o=typeof n==`function`,s=0,c=o?0:n/e;for(let t=0;t<a.length;t++){let l=t/e,u;o&&!(t&15)&&(c=n(l)/e),s+=c,s-=Math.floor(s),i===`sine`?u=Math.sin(2*Math.PI*s):(u=i===`saw`?2*s-1:s<.5?1:-1,i===`saw`?u-=fh(s,c):u+=fh(s,c)-fh((s+.5)%1,c)),a[t]=u*r(l)}return a}function fh(e,t){if(t<=0)return 0;if(e<t){let n=e/t;return n+n-n*n-1}if(e>1-t){let n=(e-1)/t;return n*n+n+n+1}return 0}function Y(e,t,n,r,i=1){let a=Math.max(0,Math.round(n*t));for(let{f:n,decay:o,amp:s}of r){if(n<=0||n>=t*.47)continue;let r=2*Math.PI*n/t,c=Math.exp(-6.9/(o*t)),l=2*c*Math.cos(r),u=c*c,d=s*i*c*Math.sin(r),f=0,p=Math.min(e.length,a+V(o*1.4,t));for(let t=a+1;t<p;t++){e[t]+=d;let n=l*d-u*f;f=d,d=n}}return e}function ph(e,t){let n=Math.tanh(t);for(let r=0;r<e.length;r++)e[r]=Math.tanh(e[r]*t)/n;return e}function mh(e){let t=0;for(let n of e)for(let e=0;e<n.length;e++)t=Math.max(t,Math.abs(n[e]));return t}var hh=e=>10**(e/20);function gh(e,t){let n=mh(e);if(n<1e-9)return e;let r=hh(t)/n;for(let t of e)for(let e=0;e<t.length;e++)t[e]*=r;return e}function _h(e,t){return G(e,t,`highpass`,18)}function eg(e,t,n=.001,r=.012){for(let i of e){let e=Math.min(i.length,V(n,t)),a=Math.min(i.length,V(r,t));for(let t=0;t<e;t++)i[t]*=t/e;for(let e=0;e<a;e++)i[i.length-1-e]*=e/a}return e}function tg(e,t,n){let r=Math.min(V(n,t),Math.floor(e.length/2)),i=e.slice(0,e.length-r);for(let t=0;t<r;t++){let n=t/r*(Math.PI/2);i[t]=e[t]*Math.sin(n)+e[i.length+t]*Math.cos(n)}return i}var ng=.4,rg=.05;function ig(e){let t=Math.tan(Math.PI*1681.974450955533/e),n=.7071752369554196,r=10**.19999219269866736,i=r**.4996667741545416,a=1+t/n+t*t;return{b0:(r+i*t/n+t*t)/a,b1:2*(t*t-r)/a,b2:(r-i*t/n+t*t)/a,a1:2*(t*t-1)/a,a2:(1-t/n+t*t)/a}}function ag(e,t){let n=e;for(let{b0:e,b1:r,b2:i,a1:a,a2:o}of t){let t=new Float32Array(n.length),s=0,c=0,l=0,u=0;for(let d=0;d<n.length;d++){let f=n[d],p=e*f+r*s+i*c-a*l-o*u;c=s,s=f,u=l,l=p,t[d]=p}n=t}return n}var og=e=>[ig(e),function(e,t,n){let r=2*Math.PI*t/e,i=Math.sin(r)/(2*n),a=Math.cos(r),o=1+i;return{b0:(1+a)/2/o,b1:-(1+a)/o,b2:(1+a)/2/o,a1:-2*a/o,a2:(1-i)/o}}(e,38.13547087602444,.5003270373238773)],sg=e=>e>1e-12?-.691+10*Math.log10(e):-120;function cg(e,t){let n=e.map(e=>ag(e,og(t))),r=Math.round(ng*t),i=Math.round(rg*t),a=n[0].length,o=[],s=0,c=0;for(let e=0;e===0||e+r<=a;e+=i){let i=0;for(let t of n)for(let n=e;n<Math.min(a,e+r);n++)i+=t[n]*t[n];let l=i/r;o.push(l),l>s&&(s=l,c=e/t)}return o.sort((e,t)=>e-t),{max:sg(s),at:c,typical:sg(o[o.length>>1])}}Array.from({length:21},(e,t)=>100*2**(t/3));function X(e,t,n,r,i,a=5e-4,o=`bandpass`){return K(G(W(e,V(n,t)),t,o,r,i),t,e=>lh(e,a,n-a))}function lg(e,t,n,r,i,a,o=.16){let s=V(n,t),c=new Float32Array(s),l=0,u=0,d=1;for(let n=0;n<s;n++){let i=n/t;(l+=U(r,i)*(1+u)/t)>=1&&(--l,u=(e.next()-.5)*o,d=1-e.next()*o*3);let a=l<.4?Math.sin(Math.PI*l/.4)**2:0;c[n]=(a-.2)*d+(e.next()-.5)*.5}let f=new Float32Array(s);for(let{f:e,q:n,g:r}of i)q(f,G(c.slice(),t,`bandpass`,e,n),t,0,r*n*.6);return K(f,t,e=>U(a,e))}function ug(e,t,n,r,i){let a=new Float32Array(V(n,t)),o=0;for(;o<n;){let n=Math.floor(o*t),s=i(o)*(.25+e.next()**2),c=V(6e-4+e.next()*.0022,t);for(let t=0;t<c&&n+t<a.length;t++)a[n+t]+=(e.next()*2-1)*s*(1-t/c);o+=(.3+e.next()*1.4)/Math.max(1,r(o))}return a}function dg(e,t,n){return[1,2.32,3.76,5.43,7.1].map((r,i)=>({f:t*r*(1+(e.next()-.5)*.02),decay:n/(1+i*.35),amp:1/(1+i*.5)}))}function fg(e,t,n){return[1,2,2.41,3,4.2,5.43].map((r,i)=>({f:t*r*(1+(e.next()-.5)*.008),decay:n/(1+i*.3),amp:1/(1+i*.45)}))}function Z(e,t,n,r,i,a=2.2){return ph(J(e,t,e=>r+(n-r)*Math.exp(-e*18),e=>lh(e,.002,i)),a)}var Q=e=>[e],$=(e,t)=>new Float32Array(V(e,t));function pg(e,t,n,r,i,a=2){return K(G(W(e,V(n,t)),t,`bandpass`,e=>U(r,e),a),t,e=>U(i,e))}function mg(e,t,n,r,i,a,o){let s=$(n,t),c=.004;for(;c<n-.004;){let n=Math.floor(c*t),i=V(.002+e.next()*.002,t),a=U(o,c)*(.55+.45*e.next());for(let t=0;t<i&&n+t<s.length;t++)s[n+t]+=(e.next()*2-1)*a*(1-t/i);c+=(.75+e.next()*.5)/Math.max(1,U(r,c))}let l=G(s.slice(),t,`bandpass`,i,a);return q(l,G(s,t,`bandpass`,i*2.37,a*1.3),t,0,.6),l}function hg(e,t,n,r,i,a=1800){let o=1+(e.next()-.5)*.004,s=J(t,n,e=>U(r,e)*o*(1+.004*Math.sin(2*Math.PI*5.2*e)),e=>U(i,e),`saw`),c=G(s.slice(),t,`lowpass`,e=>300+a*U(i,e),1.4);return q(c,G(s,t,`bandpass`,1150,2.5),t,0,.5),c}function gg(e,t,n){let r=$(n,t);q(r,X(e,t,n,6800,.6,.002),t,0,.8);let i=[];for(let t=0;t<18;t++)i.push({f:900+e.next()**1.5*8e3,decay:n*(.3+e.next()*.7),amp:.08+e.next()*.12});return Y(r,t,.001,i),r}function _g(e,t,n){let r=$(.5,t);return q(r,Z(t,.45,n*1.9,n,.32,1.8),t,.001,1),q(r,X(e,t,.06,n*6,1),t,.001,.7),r}var e_=e=>e.length===1?[e[0],e[0]]:e;function t_(e,t,n,r=-1){let i=cg(e_(e),t).max;if(i<=-119)return e;let a=0;for(let t of e)for(let e=0;e<t.length;e++)a=Math.max(a,Math.abs(t[e]));let o=Math.min(10**((n-i)/20),10**(r/20)/a);for(let t of e)for(let e=0;e<t.length;e++)t[e]*=o;return e}var n_=(e,t,n,r=0)=>H(.5+.5*Math.sin(2*Math.PI*n*e/t+r),0,1);function r_(e,t,n,r,i,a,o,s=1){let c=r;for(let r=0;r<i;r++)Y(n,t,c,dg(e,a*(.8+e.next()*.7),.05+e.next()*.13),.22*s),q(n,X(e,t,.005,5200,1.5),t,c,.3*s),c+=o/i*(.4+e.next()*1.2)}function i_(e,t,n,r,i,a,o=1){for(let s=0;s<a;s++){let a=r+i*(e.next()+e.next())*.5,s=1500+e.next()*2600;Y(n,t,a,[{f:s,decay:.012+e.next()*.02,amp:.5},{f:s*1.62,decay:.008,amp:.3}],o*(.4+e.next()*.6)),q(n,X(e,t,.004,s*1.3,2),t,a,.4*o)}}function a_(e,t,n,r){let i=$(n,t);for(let a=0;a<r;a++){let r=.1+e.next()*.14,o=a===0?.004:e.next()*Math.max(0,n-r);q(i,pg(e,t,r,[[0,260],[r*.4,800+e.next()*700],[r,320]],[[0,0],[r*.3,1],[r,0]],.9),t,o,.5+e.next()*.5)}return q(i,G(ug(e,t,n,()=>900,e=>Math.sin(Math.PI*H(e/n,0,1))),t,`bandpass`,2600,.7),t,0,.8)}function o_(e,t,n,r){let i=lg(e,t,n,[[0,r*.9],[n*.2,r],[n,r*.76]],[{f:820,q:4,g:1},{f:1400,q:6,g:.85},{f:2500,q:5,g:.3}],[[0,0],[.03,1],[n*.65,.75],[n,0]],.8);return K(i,t,e=>.4+.6*Math.max(0,Math.sin(2*Math.PI*33*e))**.4),ph(i,2.6)}function s_(e,t,n,r=1){let i=$(n,t);for(let[a,o]of[.4,.5,.57,.86].entries()){let s=2900+a*900+e.next()*250,c=!1;for(let l=e.next()*o;l<n-.03;l+=o/r)Y(i,t,l,[{f:c?s*.8:s,decay:.016,amp:.5},{f:s*1.87,decay:.008,amp:.25}],1-a*.13),q(i,X(e,t,.003,s*1.3,2),t,l,.4),c=!c}return i}function c_(e,t,n,r,i){q(e,Z(n,.14,210,72,.09,2.3),n,r,.85*i),Y(e,n,r,[{f:520+t.next()*110,decay:.05,amp:.5},{f:1060+t.next()*160,decay:.028,amp:.3}],i),q(e,X(t,n,.014,2500+t.next()*900,1),n,r,.9*i),q(e,X(t,n,.09,900,.6,.006),n,r+.004,.3*i)}function l_(e,t,n){let r=W(e,V(n,t)),i=G(r.slice(),t,`bandpass`,520,1.3);return q(i,G(r,t,`bandpass`,1500,1.2),t,0,.6),K(i,t,e=>lh(e,.025,n-.03)*(.35+.65*Math.max(0,Math.sin(2*Math.PI*(30-10*e/n)*e))))}function u_(e,t,n,r){let i=[];for(let e=0;e<n+.02;e+=.022){let t=e/n,a=t<.15?.75+t/.15*.25:1-(t-.15)*.6;i.push([e,r*a*(1+.1*Math.min(1,t*2.5)*Math.sin(2*Math.PI*11*e))])}return ph(lg(e,t,n,i,[{f:1100,q:3,g:1},{f:2300,q:4,g:.7},{f:3500,q:4,g:.3}],[[0,0],[.05,1],[n*.7,.7],[n,0]],.25),2)}var d_=-17.5,f_=-16.5,p_={formants:[[300,130,1],[720,200,.45],[2300,420,.07]],floor:.02},m_={formants:[[780,160,1],[1180,220,.85],[2850,420,.5],[3900,600,.22]],floor:.025},h_={formants:[[330,110,1],[870,160,.3],[2240,380,.04]],floor:.012},g_={formants:[[500,130,1],[850,170,.8],[2830,420,.18]],floor:.018},__={formants:[[300,110,.7],[2300,260,.8],[3100,380,.5]],floor:.02},e1=(...e)=>e.map(([e,t])=>({f:e,gain:t})),t1=e=>Math.round(e*12)/12;function n1(e,t,n,r,i=1){let a=e.length,o=(Math.round(r*n)%a+a)%a;for(let n=0;n<t.length;n++)e[o]+=t[n]*i,++o===a&&(o=0)}function r1(e,t,n,r,i,a=.18){let o=e=>e<r?e/r:lh(e-r,0,i),s=J(e,t,n,o);return q(s,J(e,t,n*2.76,o),e,0,a),s}var i1={lauviah:{closed:e1([55,.7],[110.4,.8],[166.9,.75],[233.2,.55],[274,.6],[417.3,.35],[559,.22]),open:e1([110.4,.45],[220.3,.7],[333.8,.75],[466.4,.6],[548,.6],[834.6,.45],[1117,.3],[1676,.2],[2356,.12]),mm:p_,ah:m_,air:[[420,1.5,.25],[2600,.8,.5]],glass:[3137,3951,5274],arrival:1},hahaiah:{closed:e1([138.6,.5],[277.2,.8],[415.3,.7],[622.3,.45],[830.6,.2]),open:e1([277.2,.6],[554.4,.7],[698.5,.55],[932.3,.55],[1244.5,.4],[1864.7,.2]),mm:h_,ah:__,air:[[3200,1.4,.2],[5200,1,.45]],glass:[3729,4186,6272],sign(e,t,n,r,i){let a=[1244.5,1661.2,1396.9,2093,1864.7,1661.2,2489,2093];for(let e=0;e<16;e++){let o=e%2===r?1:.25;n1(n,r1(t,2.2,a[e%8]+r*1.5,.06,1.6),t,e*.75,(i?.5:.7)*o)}},arrival:1.189},vehuiah:{closed:e1([55,.6],[110,.6],[164.8,.45],[220,.2]),open:e1([110,.5],[164.8,.55],[220,.6],[329.6,.45],[440,.3],[659.3,.2]),mm:p_,ah:m_,air:[[700,1,.15],[1800,.7,.35]],glass:[],sign(e,t,n,r,i,a){for(let[a,o]of[110,164.8,220].entries())for(let s of[.05,6.05]){let c=hg(e,t,3.2,[[0,o*.93],[.25,o],[3.2,o]],[[0,0],[.18,1],[2.3,.85],[3.2,0]],i?5200:3e3);n1(n,hg(e,t,3.2,[[0,o*2.8],[.25,o*3],[3.2,o*3]],[[0,0],[.3,.3],[2.3,.25],[3.2,0]],4e3),t,s+a*.55),n1(n,c,t,s+a*.55,.9-a*.12+(a===r+1?.2:0))}q(n,G(ug(e,t,a,e=>14+30*Math.max(0,Math.sin(2*Math.PI*3*e/a+r*2)),()=>1),t,`bandpass`,2800,.9),t,0,i?.55:.35)},arrival:.749},mebahel:{closed:e1([65.4,.9],[98,.7],[130.8,.8],[196.2,.35]),open:e1([130.8,.5],[196.2,.7],[261.6,.6],[349.2,.65],[523.3,.45],[698.5,.3],[1046.5,.2]),mm:h_,ah:g_,air:[[300,2,.3],[1500,.8,.4]],glass:[2794,4186],sign(e,t,n,r,i){for(let e=0;e<10;e++){let r=e*1.2+.05;n1(n,Z(t,.5,150,58,.3,3),t,r,i?.75:1.1),n1(n,Z(t,.4,130,55,.22,3),t,r+.27,i?.45:.7)}},arrival:.891},haziel:{closed:e1([73.4,.5],[146.8,.4],[196,.3]),open:e1([98,.4],[146.8,.4],[392,.25],[523.3,.2]),mm:p_,ah:g_,air:[[900,.9,.2],[2e3,.6,.4]],glass:[],sign(e,t,n,r,i){let a=[196,261.6,349.2,466.2];for(let o=0;o<4;o++){for(let[e,s]of a.entries()){let a=o*3+e*.75,c=1.1,l=J(t,c,e=>s*(1+r*.003+.006*Math.sin(2*Math.PI*5.4*e)),e=>Math.sin(Math.PI*H(e/c,0,1))**.8,`saw`),u=G(l.slice(),t,`bandpass`,i?820:500,5);q(u,G(l,t,`bandpass`,i?1250:850,7),t,0,.7),n1(n,u,t,a,(e%2===r?1.7:.6)*(i?1.2:1))}n1(n,G(ug(e,t,.7,()=>700,e=>Math.sin(Math.PI*H(e/.7,0,1))),t,`bandpass`,4200,.6),t,o*3+2.6,.5)}},arrival:.794},cahetel:{closed:e1([49,.5],[98,.4]),open:e1([98,.35],[196,.3],[392,.25],[587.3,.2]),mm:h_,ah:m_,air:[[250,1.5,.3],[900,.8,.3]],glass:[],sign(e,t,n,r,i,a){let o=[49,98,147,196,294,392,588,784,1176,1568],s=i?o.length:7;for(let e=0;e<s;e++)q(n,J(t,a,t1(o[e]*(r?1.0017:.9983)),t=>.35+.65*Math.max(0,Math.sin(2*Math.PI*18*t/a-e*.35))**2),t,0,.45/(1+e*.07))},arrival:.667},hakamiah:{closed:e1([87.3,.6],[174.6,.7],[185,.6],[207.7,.45]),open:e1([220,.6],[233.1,.55],[246.9,.55],[261.6,.45],[440,.3],[466.2,.3],[932.3,.15]),mm:p_,ah:g_,air:[[650,1.2,.25],[1600,.9,.4]],glass:[],sign(e,t,n,r,i,a){for(let[e,o]of[349.2,370,392,415.3].entries()){let s=t1(o*(i?2:1)),c=t1(.5+e*.25);q(n,J(t,a,s,t=>Math.max(0,Math.sin(2*Math.PI*c*t+e*1.7+r*Math.PI))**2),t,0,.45)}},arrival:1.122},leuviah:{closed:e1([87.3,.8],[130.8,.6],[174.6,.35]),open:e1([130.8,.6],[174.6,.5],[261.6,.55],[523.3,.3]),mm:h_,ah:m_,air:[[5e3,.7,.35],[6400,.6,.55]],glass:[4699],sign(e,t,n,r,i,a){for(let e of[0,6]){let a=5.6,o=e=>H(e/.5,0,1)*H((a-e)/1.6,0,1),s=r?2093:1396.9,c=J(t,a,e=>(1760+(s-1760)*H((e-1.1)/.9,0,1))*(1+.005*Math.sin(2*Math.PI*5*e)),o);q(c,J(t,a,e=>(3520+(s*2-3520)*H((e-1.1)/.9,0,1))*(1+.005*Math.sin(2*Math.PI*5*e)),o),t,0,.18),n1(n,c,t,e,i?.75:.6)}q(n,G(ug(e,t,a,()=>120,()=>1),t,`bandpass`,4600,1),t,0,.3)},arrival:1.335},sitael:{closed:e1([41.2,.6],[61.7,.4],[123.5,.3]),open:e1([82.4,.4],[123.5,.4],[246.9,.35],[370,.2]),mm:p_,ah:g_,air:[[180,2,.3],[700,1,.3]],glass:[],sign(e,t,n,r,i){let a=[146.8,110,164.8,98];for(let o=0;o<6;o++){let s=$(5.5,t);Y(s,t,.004,fg(e,a[o%4]*(r?1.004:1),4.6),.55),Y(s,t,.004,fg(e,a[o%4]*3.02,2.2),i?.3:.16),n1(n,s,t,o*2),n1(n,Z(t,.6,140,45,.4,3),t,o*2+1,.55)}},arrival:.595},caliel:{closed:e1([65.4,.8],[98,.7],[130.8,.65],[164.8,.4]),open:e1([130.8,.6],[196,.7],[261.6,.65],[329.6,.55],[392,.35],[523.3,.2]),mm:p_,ah:g_,air:[[380,1.2,.25],[1300,.8,.35]],glass:[],sign(e,t,n,r,i,a){for(let a=0;a<8;a++){let o=a*1.5+.02;n1(n,Z(t,.9,112,52,.6,2.6),t,o,i?.7:1);let s=G(dh(e,Math.round(1.1*t)),t,`bandpass`,e=>260+520*Math.sin(Math.PI*H(e/1.1,0,1)),1.4);for(let e=0;e<s.length;e++)s[e]*=Math.sin(Math.PI*(e/s.length))**2;n1(n,s,t,o+.1,(a%2===r?1.5:.9)*(i?.7:1)),n1(n,G(ug(e,t,1,e=>700*Math.exp(-e*2.4)+40,e=>Math.min(1,e/.1)*Math.exp(-e*2.6)),t,`bandpass`,3100,.8),t,o+.55,i?.8:1.1)}for(let e=0;e<3;e++){let i=1.4;n1(n,G(J(t,i,e=>196-e/i*24+(r?.6:-.6),e=>Math.sin(Math.PI*H(e/i,0,1))**2,`saw`),t,`bandpass`,620,7),t,e*4+.7,.7)}let o=G(dh(e,Math.round(a*t)),t,`lowpass`,420);for(let e=0;e<o.length;e++)o[e]*=.55+.45*Math.sin(2*Math.PI*8*e/o.length+r);q(n,o,t,0,.45)},arrival:.707}},a1=e=>e!==void 0&&Object.hasOwn(i1,e)?e:`lauviah`;function*o1(e,t,n=32e3,r=`lauviah`){let i=i1[a1(r)],a=`angel/${t?`open`:`closed`}`,o=new I(e).fork(r===`lauviah`?a:`${a}/${r}`),s=t?i.ah:i.mm,c=t?i.open:i.closed,l=12*n,u=new Float32Array(l),d=new Float32Array(l),f=2048;for(let e=0;e<c.length;e++){let t=c[e],r=new Float32Array(2049),i=Math.max(1,Math.min(40,Math.floor(n*.42/t.f)));for(let e=1;e<=i;e++){let n=e*t.f,i=s.floor;for(let[e,t,r]of s.formants)i+=r*Math.exp(-(((n-e)/t)**2));let a=i/e**.6;for(let t=0;t<f;t++)r[t]+=a*Math.sin(2*Math.PI*e*t/f)}let a=1e-9;for(let e=0;e<f;e++)a=Math.max(a,Math.abs(r[e]));for(let e=0;e<f;e++)r[e]/=a;r[f]=r[0],yield;for(let i=0;i<2;i++){let a=t1(t.f*(i?1.0035:.9968))/n*f,s=H((e%2?1:-1)*(i?.95:.45)*(e===0?.2:1),-1,1),c=t.gain*Math.cos((s+1)*Math.PI/4),p=t.gain*Math.sin((s+1)*Math.PI/4),m=t1(4.1+o.next()*1.7),h=(.3+o.next()*.35)*(n/(2*Math.PI*m))*.008*a,g=t1(.09+o.next()*.22),_=o.next()*Math.PI*2,v=o.next()*Math.PI*2,y=o.next()*f,b=0,x=0;for(let e=0;e<l;e++){if(!(e&63)){let t=e/n;b=h*Math.sin(2*Math.PI*m*t+v),x=.68+.32*Math.sin(2*Math.PI*g*t+_)}let t=(y+b)%f;t<0&&(t+=f);let i=t|0,o=(r[i]+(r[i+1]-r[i])*(t-i))*x;u[e]+=o*c,d[e]+=o*p,(y+=a)>=f&&(y-=f)}yield}}let p=[u,d],[m,h,g]=i.air[+!!t];for(let s=0;s<2;s++){let c=tg(G(dh(o,l+n),n,`bandpass`,m,h),n,1);if(q(p[s],c,n,0,g),yield,t)for(let e of i.glass){let t=t1(e*(s?1.002:.998)),r=t1(.3+o.next()*1.4);q(p[s],J(n,12,t,t=>Math.max(0,Math.sin(2*Math.PI*r*t+e))**3),n,0,.09),yield}if(i.sign){let o=new Float32Array(l);i.sign(new I(e).fork(`${a}/${r}/sign/${s}`),n,o,s,t,12),q(p[s],o,n,0,1)}yield}return{clip:t_(p,n,t?f_:d_,-3),sr:n}}var s1=(e,t)=>new I(e).fork(t);function*c1(e,t=32e3){let n=s1(e,`hall/crypt`),r=[];for(let e=0;e<2;e++){let e=W(n,V(3.4,t));G(e,t,`lowpass`,e=>900+6500*Math.exp(-e*2.6)),K(e,t,e=>e<.022?0:H((e-.022)/.05,0,1)*Math.exp(-6.9*e/3.1));for(let r=0;r<9;r++){let r=.011+n.next()*.075,i=Math.floor(r*t);e[i]+=(n.chance(.5)?1:-1)*(2.6-r*22),e[i+1]+=e[i]*.4}_h(e,t),r.push(u1(e)),yield}return{clip:r,sr:t}}function*l1(e,t=32e3){let n=s1(e,`hall/tower`),r=[];for(let e=0;e<2;e++){let i=W(n,V(4.2,t));G(i,t,`bandpass`,1100,.35),K(i,t,e=>e<.04?0:H((e-.04)/.3,0,1)*Math.exp(-6.9*e/4));for(let r=1;r<26;r++){let a=r*.0262+e*.0017+n.next()*.0015,o=Math.floor(a*t),s=1.7*Math.exp(-r*.11);for(let e=0;e<40;e++)i[o+e]+=(n.next()*2-1)*s*(1-e/40)}_h(i,t),r.push(u1(i)),yield}return{clip:r,sr:t}}function u1(e){let t=0;for(let n=0;n<e.length;n++)t+=e[n]*e[n];let n=t>0?1/Math.sqrt(t):0;for(let t=0;t<e.length;t++)e[t]*=n;return e}function*d1(e,t=24e3){let n=s1(e,`room`),r=[];for(let e=0;e<2;e++){let i=V(12,t),a=uh(n,i);yield,G(a,t,`lowpass`,210),G(a,t,`highpass`,38),yield;let o=G(dh(n,i),t,`bandpass`,620,.7);K(o,t,t=>.55+.45*Math.sin(2*Math.PI*(2+e)*t/11+e*2)),q(a,o,t,0,.24),r.push(tg(a,t,1)),yield}return{clip:gh(r,-20),sr:t}}function*f1(e,t=24e3){let n=s1(e,`wind`),r=(e,t)=>.62+.25*Math.sin(2*Math.PI*2*e/14+t)+.13*Math.sin(2*Math.PI*5*e/14+t*2.3),i=[];for(let e=0;e<2;e++){let a=dh(n,V(15.5,t));yield;let o=G(a.slice(),t,`bandpass`,t=>380+420*r(t,e),1.1);yield,q(o,G(a.slice(),t,`bandpass`,t=>900+900*r(t,e+4),4),t,0,.5),yield;let s=G(a,t,`bandpass`,e=>208+26*r(e,1.5),22);K(s,t,e=>r(e,1.5)**3),q(o,s,t,0,5.5),K(o,t,t=>r(t,e*.8)),i.push(tg(o,t,1.5)),yield}return{clip:gh(i,-14),sr:t}}function*p1(e,t=24e3){let n=dh(s1(e,`grit`),V(4.5,t));return yield,{clip:gh([tg(n,t,.5)],-10),sr:t}}function m1(e,t,n=32e3){let r=s1(e,`drip/${t}`),i=new Float32Array(V(.3,n)),a=620+r.next()*620;return q(i,J(n,.12,e=>a*(1+1.5*H(e/.045,0,1)),e=>lh(e,.004,.075)),n,.012),q(i,G(W(r,V(.012,n)),n,`bandpass`,3800,1),n,0,.45),Y(i,n,.055,[{f:a*3.1,decay:.06,amp:.1}]),{clip:eg(gh([i],-12),n),sr:n}}function h1(e,t,n=32e3){let r=s1(e,`drag/${t}`),i=[1.35,.95,.7,1.15,.85,.6][t%6],a=.25+r.next()*.35,o=e=>U([[0,0],[i*a,1],[i*.75,.6],[i,0]],e)*(.8+.2*Math.sin(2*Math.PI*(5+t)*e)),s=V(i,n),c=new Float32Array(s);q(c,G(ph(K(G(uh(r,s),n,`lowpass`,240),n,o),2.4),n,`highpass`,55),n,0,.24),q(c,G(ug(r,n,i,e=>260+900*o(e),o),n,`bandpass`,2900+r.next()*1200,.6),n,0,2.1),q(c,G(ug(r,n,i,()=>90,o),n,`bandpass`,1300,1.4),n,0,1.4),q(c,K(G(dh(r,s),n,`bandpass`,e=>520+700*o(e)+150*Math.sin(2*Math.PI*9*e),3),n,o),n,0,1.1);let l=1+r.int(2);for(let e=0;e<l;e++){let e=i*(.15+r.next()*.5);q(c,J(n,.16,e=>60+110*Math.exp(-e*30),e=>lh(e,.003,.11)),n,e,.25),q(c,G(W(r,V(.02,n)),n,`bandpass`,2100,1),n,e,1.3)}return _h(c,n),{clip:eg(gh([c],-5),n,.01,.06),sr:n}}function g1(e,t,n=32e3){let r=s1(e,`breath/${t}`),i=1+r.next()*.2,a=.16+r.next()*.14,o=1.35+r.next()*.3,s=new Float32Array(V(i+a+o+.1,n)),c=(e,t,i)=>{let a=dh(r,V(e,n)),o=new Float32Array(a.length);for(let[e,i,s]of t)q(o,G(a.slice(),n,`bandpass`,e*(.95+r.next()*.1),i),n,0,s);return K(o,n,i)};q(s,c(i,[[520,2.5,.7],[1500,3,.8],[3300,3,.35]],e=>Math.sin(e/i*Math.PI)**1.6),n,0,.55);let l=e=>.45+.55*Math.max(0,Math.sin(2*Math.PI*(27-5*e)*e))**.5,u=e=>U([[0,0],[.14,1],[o*.55,.65],[o,0]],e);return q(s,c(o,[[260,3,.8],[760,4,1],[2100,3.5,.8],[3900,3,.35]],e=>u(e)*l(e)),n,i+a,1),q(s,G(J(n,o,e=>46-9*e,e=>u(e)*l(e),`saw`),n,`lowpass`,520),n,i+a,.2),_h(s,n),{clip:eg(gh([s],-7),n,.02,.08),sr:n}}var _1=e=>ch(.55,5.5,e**1.6),e0=NaN;function t0(e,t,n,r,i,a,o){if(q(e,Z(n,.12,200*(1.3-i*.4),75,.07,1.8),n,r,i),q(e,X(t,n,.05,700+t.next()*500,.8,.003),n,r,a),o>0)for(let i=0;i<2;i++){let a=r+.012+i*(.008+t.next()*.02);q(e,X(t,n,.006,3600+t.next()*2600,3),n,a,o),Y(e,n,a,[{f:2900+t.next()*1500,decay:.02,amp:.2*o}])}}var n0=(e,t)=>{let n=$(.5,t);return t0(n,e,t,.005,.9,1,1.1),t0(n,e,t,.085+e.next()*.03,.7,.8,.8),q(n,ug(e,t,.2,()=>320,e=>lh(e,.02,.18)),t,.14,.25),n},r0=(e,t)=>{let n=$(1.1,t);q(n,Z(t,.4,130,42,.26,2.8),t,.004,1),q(n,X(e,t,.09,560,.6,.002),t,.004,1.5),q(n,pg(e,t,.5,[[0,3200],[.5,1200]],[[0,0],[.04,1],[.5,0]],.8),t,.03,.9);for(let r=0;r<9;r++){let i=700+e.next()*1500;q(n,J(t,.05,e=>i*(1+7*e),e=>lh(e,.003,.04)),t,.2+e.next()*.7,.14*(1-r/14))}return n},i0=(e,t)=>{let n=$(.6,t);return q(n,Z(t,.12,180,78,.07,1.8),t,.004,.7),q(n,X(e,t,.06,1100+e.next()*500,.8,.004),t,.004,.8),q(n,mg(e,t,.16,[[0,70],[.16,130]],980,5,[[0,0],[.05,1],[.16,0]]),t,.07,.55),q(n,pg(e,t,.3,[[0,900],[.14,2100],[.3,1200]],[[0,0],[.12,1],[.3,0]],.8),t,.12,.45),n},a0=(e,t)=>{let n=$(.95,t);return q(n,Z(t,.2,140,55,.12,2.2),t,.004,.85),q(n,G(ug(e,t,.3,()=>620,e=>lh(e,.03,.26)),t,`bandpass`,2200+e.next()*900,.8),t,.004,1.2),q(n,mg(e,t,.22,[[0,45],[.22,75]],520,5,[[0,0],[.08,1],[.22,0]]),t,.1,.5),r_(e,t,n,.12+e.next()*.08,3+e.int(3),1900,.34,.55),n};function o0(e,t,n,r,i,a){let o=r;for(let r=0;r<i;r++)q(e,X(t,n,.006,3400+t.next()*3e3,3),n,o,a),Y(e,n,o,[{f:2600+t.next()*1800,decay:.018,amp:.2}],a),o+=.018+t.next()*.06}var s0=(e,t)=>{let n=$(.75,t);return q(n,a_(e,t,.6,5),t,0,1),o0(n,e,t,.1+e.next()*.25,3,.55),n},c0=(e,t)=>{let n=$(.35,t);for(let r=0;r<3;r++){let i=.004+r*(.055+e.next()*.02);q(n,G(ug(e,t,.05,()=>900,e=>lh(e,.006,.042)),t,`bandpass`,3800,.9),t,i,1),q(n,Z(t,.05,240,130,.03,1.4),t,i,.3)}return n},l0=(e,t)=>{let n=$(.55,t);for(let r=0;r<4;r++)t0(n,e,t,.004+r*.085+e.next()*.02,.45,.6,.45);return q(n,G(ug(e,t,.4,()=>400,()=>.5),t,`bandpass`,3600,.8),t,.02,.6),n},u0=(e,t)=>{let n=$(.6,t);for(let r of[.004,.16+e.next()*.04])q(n,Z(t,.16,190,70,.1,2.2),t,r,.8),Y(n,t,r,[{f:640+e.next()*120,decay:.035,amp:.4},{f:1180,decay:.025,amp:.25}]),q(n,X(e,t,.04,2500,1),t,r,.4);return n},d0=(e,t)=>{let n=$(.7,t);for(let r=0;r<4;r++)q(n,pg(e,t,.11,[[0,500],[.11,1900]],[[0,0],[.05,1],[.11,0]],1.1),t,.004+r*(.13+e.next()*.02),1-r*.12);return n};function f0(e,t,n,r,i){Y(e,n,r,dg(t,340+t.next()*60,.32),.4*i),q(e,Z(n,.14,240,110,.08,1.8),n,r,.6*i),q(e,X(t,n,.01,2600,1.2),n,r,.5*i)}function p0(e,t,n,r,i,a){let o=e=>U([[0,0],[i*.4,1],[i*.7,.5],[i,0]],e);q(e,K(G(dh(t,V(i,n)),n,`bandpass`,e=>320+620*o(e),1.1),n,o),n,r,1.7*a),q(e,G(ug(t,n,i,()=>190,o),n,`bandpass`,1400,.8),n,r,.9*a)}var m0=(e,t,n)=>{let r=$(1.05,t);return o0(r,e,t,.004,4,1.3),q(r,Z(t,.18,150,60,.11,2),t,.06,.8),q(r,X(e,t,.08,800+e.next()*300,.7,.004),t,.06,1.1),p0(r,e,t,.14,.8,.8),n%3==1&&f0(r,e,t,.09+e.next()*.08,.7),r},h0=(e,t,n)=>{let r=$(1.1,t);return f0(r,e,t,.004,1),n===1&&f0(r,e,t,.18,.5),n===2&&p0(r,e,t,.1,.8,.7),r},g0=(e,t,n,r,i)=>{Y(e,n,r,fg(t,1850+t.next()*240,.3),.22*i),Y(e,n,r+.05+t.next()*.04,fg(t,2150,.2),.14*i)},_0=(e,t,n)=>{let r=[1.2,.9,1.05,.8][n%4],i=e=>U([[0,0],[r*.35,1],[r*.8,.55],[r,0]],e),a=$(r+.3,t);return q(a,K(G(dh(e,V(r,t)),t,`bandpass`,e=>300+500*i(e),1.4),t,i),t,0,1.6),q(a,G(ug(e,t,r,e=>90+260*i(e),i),t,`bandpass`,1500,.8),t,0,1.3),q(a,Z(t,.25,110,45,.18,2.6),t,r*.3,.55),g0(a,e,t,r*(.3+e.next()*.2),1),a},ev=(e,t)=>{let n=$(1.2,t);for(let[r,i]of[.004,.19+e.next()*.05].entries())q(n,Z(t,.22,120,48,.14,2.4),t,i,.8-r*.15),q(n,X(e,t,.07,600,.6,.006),t,i,.5),i_(e,t,n,i+.04,.34,20,.75);return q(n,pg(e,t,.5,[[0,500],[.25,1100],[.5,600]],[[0,0],[.2,1],[.5,0]],.7),t,.1,.25),n},tv=(e,t,n)=>{let r=$(1.6,t);if(n===0)i_(e,t,r,.01,1.1,46,.7);else if(n===2){let n=.01;for(let i=0;i<4;i++){let i=.16+e.next()*.1;q(r,mg(e,t,i,[[0,110],[i,60]],1650,6,[[0,0],[.03,1],[i,0]]),t,n,1.3),q(r,G(ug(e,t,i,()=>420,e=>Math.sin(Math.PI*H(e/i,0,1))),t,`bandpass`,900,1.5),t,n,1),n+=i+.08+e.next()*.12}}else{let i=n===1?1.1:1.4,a=lg(e,t,i,[[0,82],[i*.3,96],[i,58]],[{f:270,q:3,g:1},{f:700,q:4,g:.8},{f:1600,q:5,g:.25}],[[0,0],[.12,1],[i*.7,.7],[i,0]],.4);K(a,t,e=>.2+.8*Math.max(0,Math.sin(2*Math.PI*(13-3*e)*e))**.5),q(r,ph(a,2),t,.01),i_(e,t,r,.3,.6,10,.25)}return r},nv=(e,t)=>{let n=$(.6,t);return q(n,Z(t,.1,140,70,.06,1.7),t,.004,.5),q(n,X(e,t,.22,1300,.6,.05),t,.02,.8),q(n,G(ug(e,t,.25,()=>260,e=>lh(e,.05,.2)),t,`bandpass`,2600,.9),t,.05,.7),n},rv=(e,t)=>{let n=$(.8,t);return q(n,pg(e,t,.6,[[0,1500],[.3,3200],[.6,1800]],[[0,0],[.25,1],[.6,0]],.7),t,.01,1),q(n,Z(t,.07,130,75,.04,1.3),t,.34,.15),n},iv=(e,t,n)=>{let r=2.2+n*.3,i=e=>Math.sin(Math.PI*H(e/r,0,1))**1.4,a=G(dh(e,V(r,t)),t,`bandpass`,e=>340+650*i(e)+130*Math.sin(2*Math.PI*3.1*e),2.6);K(a,t,i);for(let n=0;n<26;n++){let n=e.next()*(r-.1),o=420+e.next()*1100;q(a,J(t,.07,e=>o*(1+5*e),e=>lh(e,.005,.055)),t,n,.16*i(n))}return a},av=(e,t)=>{let n=$(5.6,t);for(let[r,i,a,o]of[[.2,1.5,2300,.5],[2.1,2.2,1500,.8]])q(n,K(G(dh(e,V(i,t)),t,`bandpass`,a*(.95+e.next()*.1),1.6),t,e=>Math.sin(Math.PI*H(e/i,0,1))**1.6),t,r,o);return q(n,s_(e,t,5.6),t,0,.55),n},ov=(e,t,n)=>{if(n<3)return iv(e,t,n);let r=$(1.8,t);for(let[n,i]of[[.004,1],[.34,.8]])q(r,pg(e,t,.7,[[0,130],[.25,650],[.7,180]],[[0,0],[.2,1],[.7,0]],.8),t,n,i),q(r,a_(e,t,.6,3),t,n+.1,.5*i);return r_(e,t,r,.4,5,1100,.7,.5),r};function sv(e,t,n,r,i,a){let o=e=>Math.sin(Math.PI*H(e/i,0,1))**1.3;q(e,G(ug(t,n,i,e=>260+500*o(e),o),n,`bandpass`,1700,.8),n,r,1.1*a)}var cv=(e,t)=>{let n=$(1.25,t);for(let[r,i]of[.004,.26,.5,.76].entries())c_(n,e,t,i+e.next()*.035,r%2?.75:1);return q(n,mg(e,t,.4,[[0,35],[.4,60]],430,6,[[0,0],[.15,1],[.4,0]]),t,.2,.45),r_(e,t,n,.3,3,2100,.6,.35),sv(n,e,t,.15,1,.7),n},lv=(e,t)=>{let n=$(.6,t);for(let[r,i]of[.004,.1,.19,.3].entries())c_(n,e,t,i+e.next()*.02,[.7,.85,1.1,.9][r]);return q(n,Z(t,.3,120,45,.18,2.6),t,.19,.5),r_(e,t,n,.12,3,2e3,.3,.4),n},uv=(e,t,n)=>{let r=$(1.3,t);return n<2?(q(r,l_(e,t,.55+n*.15),t,.004,1.4),n===1&&q(r,l_(e,t,.3),t,.75,.8),r_(e,t,r,.15,3,2100,.4,.3)):n===2?(r_(e,t,r,.004,8,2e3,.6,.8),c_(r,e,t,.5+e.next()*.2,.9)):(sv(r,e,t,.004,1,1),q(r,l_(e,t,.4),t,.8,.8)),r},dv=(e,t,n)=>{let r=$(1.1,t);return c_(r,e,t,.004,1.2),c_(r,e,t,.17+n*.03,.9),q(r,l_(e,t,.6),t,.28,1.1),r};function fv(e){return(t,n)=>{let r=.08+t.next()*.1,i=e.exhale*(.9+t.next()*.2),a=$(e.inhale+r+i+.06,n),o=(e,r,i)=>{let a=dh(t,V(e,n)),o=new Float32Array(a.length);for(let[e,i,s]of r)q(o,G(a.slice(),n,`bandpass`,e*(.95+t.next()*.1),i),n,0,s);return K(o,n,i)};q(a,o(e.inhale,e.in,t=>Math.sin(Math.PI*H(t/e.inhale,0,1))**1.5),n,0,.55);let[s,c]=e.flutter??[0,0],l=e=>1-c+c*Math.max(0,Math.sin(2*Math.PI*s*e))**.5,u=e=>U([[0,0],[i*.12,1],[i*.55,.65],[i,0]],e);return q(a,o(i,e.out,e=>u(e)*l(e)),n,e.inhale+r,1),e.voice&&q(a,G(J(n,i,t=>e.voice*(1-t/i*.15),e=>u(e)*l(e),`saw`),n,`lowpass`,700),n,e.inhale+r,.22),a}}var pv=(e,t,n=-19)=>({takes:4,lufs:n,make:e,every:t}),mv=(e,t,n)=>{let r=$(1.3,t);if(n===0)for(let n of[0,.42])q(r,K(lg(e,t,.34,[[0,74],[.34,58]],[{f:420,q:5,g:1},{f:1150,q:6,g:.6}],[[0,0],[.04,1],[.26,.8],[.34,0]],.2),t,e=>.3+.7*Math.max(0,Math.sin(2*Math.PI*24*e))),t,n);else if(n===1)q(r,lg(e,t,.9,[[0,310],[.3,440],[.9,250]],[{f:e=>900+600*Math.sin(Math.PI*e),q:5,g:1},{f:2600,q:6,g:.4}],[[0,0],[.15,.7],[.6,1],[.9,0]],.1),t,.02);else{let n=.02;for(let i=0;i<4;i++){let a=.13+e.next()*.12;q(r,lg(e,t,a,[[0,118-i*6],[a,100]],[{f:280+e.next()*200,q:4,g:1},{f:900+e.next()*500,q:8,g:.35}],[[0,0],[.03,1],[a,0]],.1),t,n),n+=a+.04}}return r},hv=(e,t)=>ph(lg(e,t,.6,[[0,88],[.15,70],[.6,46]],[{f:390,q:4,g:1},{f:980,q:5,g:.6},{f:2300,q:6,g:.2}],[[0,0],[.02,1],[.3,.6],[.6,0]],.35),2),gv=(e,t,n)=>{let r=$(1.5,t),i=[293.7,349.2,392][n%3];return q(r,hg(e,t,.28,[[0,i*.97],[.05,i]],[[0,0],[.03,1],[.22,.9],[.28,0]],3e3),t,.004),q(r,hg(e,t,.9,[[0,i*1.46],[.06,i*1.5]],[[0,0],[.04,1],[.6,.8],[.9,0]],3e3),t,.34),r},_v=(e,t)=>gg(e,t,1.1),ey=(e,t,n)=>{let r=$(1.3,t);return n<2?q(r,o_(e,t,.42+n*.1,128-n*22),t,.004):n===2?q(r,a_(e,t,1.1,7),t,0,1):(r_(e,t,r,.004,7,1800,.6,1),r_(e,t,r,.1,3,900,.5,.8)),r},ty=(e,t,n)=>{let r=$(.9,t);return q(r,a_(e,t,.7,3+n),t,0,.8),o0(r,e,t,.2+e.next()*.3,2+n,.6),r},ny=(e,t)=>{let n=$(1.1,t);for(let r=0;r<3;r++)q(n,pg(e,t,.22,[[0,300],[.1,900],[.22,250]],[[0,0],[.07,1],[.22,0]],.9),t,.004+r*(.24+e.next()*.08),1-r*.2);return n},ry=(e,t,n)=>{let r=$(1.2,t);return q(r,_g(e,t,74),t,.004),q(r,_g(e,t,74),t,.22+n*.04,.6),q(r,_g(e,t,96),t,.6,.85),r},iy=(e,t,n)=>{let r=$(.9,t);for(let i=0;i<1+n%2+1;i++)q(r,hg(e,t,.2,[[0,640-n*30],[.2,500]],[[0,0],[.025,1],[.15,.7],[.2,0]],3200),t,.004+i*.27,1-i*.25),q(r,X(e,t,.18,1800,3,.02),t,.004+i*.27,.35);return r},ay=(e,t)=>{let n=$(.8,t);return q(n,K(G(W(e,V(.45,t)),t,`bandpass`,750,1.2),t,e=>lh(e,.03,.4)*(.5+.5*Math.max(0,Math.sin(2*Math.PI*30*e)))),t,.004),n},oy=(e,t)=>{let n=$(.7,t);return g0(n,e,t,.004,1),q(n,mg(e,t,.3,[[0,40],[.3,70]],520,6,[[0,0],[.1,1],[.3,0]]),t,.1,.5),n},sy=(e,t)=>({takes:e,lufs:e0,make:(e,n,r)=>t(`sound`,r,n).clip[0]}),cy=(e,t,n=-17,r=5,i)=>({takes:r,lufs:n,make:e,beat:t,jitter:i}),ly={step:cy(nv,1.1,-23)},uy={botis:{step:{...sy(6,h1),beat:1.7},breath:{...sy(4,g1),every:3.5}},sitri:{step:cy(n0,1.3,-18),breath:pv(fv({inhale:.55,exhale:1.3,in:[[900,2,.7],[2600,3,.5]],out:[[310,3,1],[950,4,.8],[2400,4,.5]],flutter:[27,.75],voice:52}),2.3)},fair:{step:cy(rv,1.6,-29,3),breath:pv(fv({inhale:.9,exhale:1.2,in:[[1700,2,.6],[3600,2,.4]],out:[[700,2,.8],[1250,3,.5]]}),3.2,-27)},bael:{step:cy(r0,2.1,-16,5,.18),breath:pv(fv({inhale:1.1,exhale:1.5,in:[[380,3,.8],[1100,3,.4]],out:[[190,4,1],[620,5,.9],[1700,5,.4]],flutter:[17,.85],voice:34}),3.7),idle:{takes:3,lufs:-21,make:mv,every:[3.5,8]},caught:{takes:3,lufs:-14,make:hv}},leraje:{step:cy(i0,1.6,-21),breath:pv(fv({inhale:.9,exhale:1.2,in:[[900,3,.8],[2500,3,.3]],out:[[520,3,1],[1500,4,.4]]}),4.2,-24)},paimon:{step:cy(ev,2,-17,5,.12),breath:pv(fv({inhale:1,exhale:1.4,in:[[500,2,.8],[1400,3,.5]],out:[[240,3,1],[820,4,.8],[2200,4,.4]],flutter:[13,.7],voice:60}),3.4),idle:{takes:4,lufs:-22,make:tv,every:[1.8,4.2]}},trumpeter:{...ly,idle:{takes:3,lufs:-17,make:gv,every:[3,7]}},cymbals:{...ly,idle:{takes:3,lufs:-18,make:_v,every:[2.4,4.6]}},banner:{...ly,idle:{takes:3,lufs:-23,make:ny,every:[1.8,4]}},drummer:{...ly,idle:{takes:3,lufs:-17,make:ry,every:[1.5,2.6]}},barbatos:{step:cy(a0,2,-18),breath:pv(fv({inhale:1.1,exhale:1.6,in:[[700,4,.8],[1900,4,.3]],out:[[380,4,1],[900,5,.6],[2400,3,.2]],voice:70}),4),idle:{takes:4,lufs:-21,make:ey,every:[2.4,5.5]}},king:{step:cy(s0,1.4,-21),idle:{takes:3,lufs:-25,make:ty,every:[1.5,3.4]}},hare:{step:cy(c0,.8,-24,5)},hound:{step:cy(l0,1.1,-21),breath:pv(fv({inhale:.2,exhale:.24,in:[[1500,2,1]],out:[[900,2,1],[2600,3,.5]]}),.55,-23)},crow:{step:cy(d0,1.6,-23,4),idle:{takes:4,lufs:-20,make:iy,every:[3,9],held:!0}},stag:{step:cy(u0,1.5,-20),idle:{takes:2,lufs:-23,make:ay,every:[5,11]}},zepar:{step:cy(m0,1.7,-18,5),breath:pv(fv({inhale:1.3,exhale:1.9,in:[[1900,5,.7],[3900,4,.35]],out:[[980,9,1],[2050,9,.6],[3300,6,.25]],flutter:[23,.25]}),3.8,-21),idle:{takes:3,lufs:-24,make:h0,every:[3.5,8]}},sallos:{step:cy(_0,1.9,-17,4),breath:pv(fv({inhale:1.3,exhale:1.8,in:[[2400,2,.7],[5200,2,.4]],out:[[160,3,1],[3100,1.5,.55],[5600,2,.3]],flutter:[9,.8],voice:30}),4),idle:{takes:3,lufs:-27,make:oy,every:[3,8]}},vassago:{step:cy(iv,3,-21,3),breath:{takes:3,lufs:-27,make:av,every:5.2},idle:{takes:4,lufs:-21,make:ov,every:[1.9,3.4],held:!0}},bathin:{step:cy(cv,2.4,-16,5,.08),gallop:cy(lv,2.2,-15,4,.05),breath:pv(fv({inhale:1,exhale:1.5,in:[[300,2,.9],[900,2,.6]],out:[[170,2.5,1],[700,3,.7],[2200,2,.3]],flutter:[19,.6],voice:44}),3.2),idle:{takes:4,lufs:-19,make:uv,every:[1.8,4.2],held:!0},caught:{takes:3,lufs:-15,make:dv}}},dy={false:`zepar`,beast:`sallos`};function fy(e){let t=String(e??``).split(`-`)[0],n=Object.hasOwn(dy,t)?dy[t]:t;return Object.hasOwn(uy,n)?n:`botis`}function py(e,t,n,r,i=32e3){let a=uy[t][n];if(Number.isNaN(a.lufs))return(n===`step`?h1:g1)(e,r,i);let o=a.make(new I(e).fork(`${t}/${n}/${r}`),i,r);return _h(o,i),{clip:t_(eg([o],i,.002,.03),i,a.lufs),sr:i}}var my=[`apparition`,`sword`,`strike`,`recoil`,`roar`],hy={apparition:-5.4,sword:-18.9,strike:-10.7,recoil:-17.1,roar:-15.7};function gy(e,t,n){let r=n.level??[[0,0],[n.seconds*.08,1],[n.seconds*.55,.8],[n.seconds,0]],i=lg(e,t,n.seconds,n.pitch,n.formants,r,n.rough??.4);if(n.beat){let[e,r]=n.beat;K(i,t,t=>1-r+r*Math.max(0,Math.sin(2*Math.PI*e*t))**.5)}return ph(i,n.grit??2.2)}function _y(e,t,n,r,i){let a=$(n.seconds+.1,t);q(a,gy(e,t,n),t,0,1);let o=e=>U([[0,0],[n.seconds*.15,1],[n.seconds,0]],e);return r>0&&q(a,J(t,n.seconds,e=>U(n.pitch,e)*.5+12,o),t,0,r),i>0&&q(a,K(G(W(e,V(n.seconds,t)),t,`bandpass`,i,.9),t,o),t,.02,.3),a}function e2(e,t,n,r,i){let a=$(n,t);return q(a,Z(t,1.1,190,36,.85,3.5),t,0,r),q(a,X(e,t,.14,900,.3,5e-4),t,0,1.2),i(a),ph(a,1.5),Q(a)}function t2(e,t,n){return function*(r,i){let a=1.5,o=[];for(let s=0;s<2;s++){let c=$(5.6,i);q(c,K(G(W(r,V(a,i)),i,`bandpass`,e=>U([[0,250],[a,3600]],e),1.6),i,e=>(e/a)**3),i,0,.5),q(c,Z(i,2.4,130,34,2,3),i,a,.55),q(c,X(r,i,.25,600,.4),i,a,.9),yield;let l=$(4.1,i);for(let n of e){let a=1+(s?.004:-.004)+(r.next()-.5)*.006;q(l,J(i,4.1,e=>n*a*(1-.01*e),e=>U([[0,0],[.03,1],[1.2,.6],[4.1,0]],e),t),i,0,1.3/e.length),yield}G(l,i,`lowpass`,e=>U([[0,4800],[.6,2400],[4,600]],e),1.1),yield,q(c,ph(l,2),i,a,.8),yield;let u=n(r,i,c,a,s);u&&(yield*u),yield,ph(c,2.4),o.push(c)}return o}}var n2=[{f:520,q:4,g:1},{f:1400,q:5,g:.8},{f:2700,q:5,g:.45}],r2=(e,t)=>pg(e,t,.5,[[0,120],[.18,700],[.5,160]],[[0,0],[.14,1],[.5,0]],.7),i2={apparition:t2([65.4,92.5,138.6,207.7,311,415],`saw`,(e,t,n,r)=>{q(n,r2(e,t),t,r-.1,1.6),q(n,r2(e,t),t,r+.55,1.2),q(n,gy(e,t,{seconds:1.8,pitch:[[0,120],[.3,92],[1.8,58]],formants:n2,beat:[27,.7],rough:.45}),t,r+.05,1.1)}),sword:(e,t)=>{let n=$(1.3,t);return q(n,G(ug(e,t,.6,()=>700,e=>U([[0,0],[.45,1],[.6,0]],e)),t,`bandpass`,3400,3),t,0,1.6),q(n,gy(e,t,{seconds:1.1,pitch:[[0,44],[1.1,96]],formants:n2,beat:[24,.75],level:[[0,0],[.5,.6],[.95,1],[1.1,0]]}),t,.15,.9),Q(n)},strike:(e,t)=>e2(e,t,1.6,.8,n=>{for(let[r,i]of[0,.075,.17].entries())q(n,pg(e,t,.16,[[0,7800],[.16,1600]],[[0,0],[.01,1],[.16,0]],3),t,i,2.2-r*.3),q(n,G(ug(e,t,.12,()=>1100,e=>lh(e,.004,.1)),t,`bandpass`,2400,1.4),t,i+.02,1.4);q(n,gy(e,t,{seconds:1.1,pitch:[[0,330],[.12,520],[1.1,130]],formants:n2,beat:[38,.55],rough:.5}),t,.01,1.1)}),recoil:(e,t)=>{let n=$(1.3,t);q(n,gy(e,t,{seconds:.95,pitch:[[0,340],[.12,690],[.45,420],[.95,170]],formants:[{f:e=>800+900*Math.sin(Math.PI*H(e,0,1)),q:4,g:1},{f:2900,q:5,g:.6}],rough:.3}),t,0,1);for(let r=0;r<6;r++)q(n,X(e,t,.04,1800+e.next()*2600,1.5),t,.15+r*.13,.5);return q(n,r2(e,t),t,.4,.7),Q(n)},roar:(e,t)=>Q(K(_y(e,t,{seconds:2.2,pitch:[[0,70],[.3,110],[2.2,55]],formants:n2,beat:[26,.5],rough:.5},.3,3200),t,e=>.35+.65*Math.abs(Math.sin(2*Math.PI*1.7*e+.4))**.6))},a2=[{f:240,q:4,g:1},{f:700,q:5,g:.9},{f:1600,q:5,g:.35}],o2=(e,t,n,r,i=19)=>gy(e,t,{seconds:n,pitch:[[0,r],[n,r*.72]],formants:a2,beat:[i,.85],rough:.25}),s2=(e,t,n)=>gy(e,t,{seconds:n,pitch:[[0,380],[n*.3,610],[n,300]],formants:[{f:1100,q:5,g:1},{f:2800,q:6,g:.5}],rough:.12,grit:1.5}),c2=(e,t,n)=>gy(e,t,{seconds:n,pitch:[[0,128],[n*.4,116],[n,86]],formants:[{f:560,q:6,g:1},{f:980,q:7,g:.6},{f:2500,q:8,g:.2}],rough:.14});function l2(e,t){let n=$(1.2,t);return q(n,Z(t,.5,210,66,.3,2.6),t,.002,1),q(n,X(e,t,.04,900,1.2),t,.002,1.6),Y(n,t,.002,[{f:173,decay:.5,amp:.4},{f:462,decay:.3,amp:.45},{f:911,decay:.16,amp:.3},{f:1490,decay:.08,amp:.2}]),n}var u2=(e,t,n)=>pg(e,t,n,[[0,3400],[n,900]],[[0,0],[.04,1],[n,0]],.6),d2={apparition:t2([49,73.4,98,146.8,196,220],`square`,(e,t,n,r,i)=>{q(n,u2(e,t,1.2),t,r,1),q(n,o2(e,t,.7,i?66:62),t,r+.02,1.2),q(n,o2(e,t,.55,56),t,r+.8,1),q(n,s2(e,t,1.1),t,r+.25,.55),q(n,c2(e,t,1.6),t,r+.5,.75)}),sword:(e,t)=>{let n=$(1.4,t);return q(n,mg(e,t,.8,[[0,25],[.8,75]],420,8,[[0,0],[.2,1],[.8,0]]),t,0,1.6),q(n,u2(e,t,.5),t,.1,.7),q(n,o2(e,t,.7,58,14),t,.45,.8),Q(n)},strike:(e,t)=>e2(e,t,1.6,.8,n=>{q(n,pg(e,t,.18,[[0,1800],[.18,300]],[[0,0],[.02,1],[.18,0]],1.4),t,0,2),q(n,l2(e,t),t,.02,1.3),q(n,u2(e,t,.7),t,.03,1),q(n,o2(e,t,1.1,88,23),t,.02,1),q(n,s2(e,t,.8),t,.04,.5)}),recoil:(e,t)=>{let n=$(1.5,t);return q(n,s2(e,t,.9),t,0,.9),q(n,o2(e,t,.5,90,30),t,.06,.8),q(n,c2(e,t,1.2),t,.12,.8),q(n,u2(e,t,.8),t,.2,.6),Q(n)},roar:(e,t)=>{let n=$(2.4,t);return q(n,_y(e,t,{seconds:2.2,pitch:[[0,58],[.4,82],[2.2,42]],formants:a2,beat:[15,.6],rough:.35},.4,2200),t,0,1),q(n,c2(e,t,1.7),t,.2,.5),Q(n)}};function f2(e,t){let n=$(1.55,t);return q(n,function(e,t){let n=W(e,V(.34,t)),r=G(n.slice(),t,`bandpass`,e=>900+1400*e,2);return q(r,G(n,t,`bandpass`,2900,2.5),t,0,.5),K(r,t,e=>U([[0,0],[.24,1],[.34,0]],e))}(e,t),t,.004,.9),q(n,mg(e,t,1.1,[[0,16],[.7,58],[1.1,120]],740,9,[[0,.3],[.25,.7],[.95,1],[1.1,.5]]),t,.44,1.8),q(n,mg(e,t,1.1,[[0,10],[1.1,46]],230,5,[[0,0],[.3,.8],[1.1,1]]),t,.45,1.1),q(n,J(t,1.1,e=>98+46*(e/1.1)**2,e=>(e/1.1)**2*(e<1.05?1:(1.1-e)/.05),`saw`),t,.44,.1),n}function p2(e,t){let n=$(.55,t);Y(n,t,.001,[{f:146,decay:.16,amp:.5},{f:297,decay:.09,amp:.3}]),q(n,X(e,t,.012,2e3,1),t,0,.8);let r=e=>Math.exp(-(((e-.24)/.085)**2));return q(n,K(G(W(e,V(.5,t)),t,`bandpass`,e=>4600-2900/(1+Math.exp(-(e-.24)*34)),3.5),t,r),t,0,3),q(n,J(t,.5,e=>1900-700/(1+Math.exp(-(e-.24)*34)),r),t,0,.16),n}function m2(e,t){let n=$(1,t);q(n,pg(e,t,.09,[[0,3e3],[.09,5200]],[[0,0],[.08,1],[.09,0]],4),t,0,1.2);let r=.09;q(n,Z(t,.35,320,80,.2,3),t,r,1.2),q(n,X(e,t,.03,1500,.9),t,r,2),q(n,G(ug(e,t,.14,()=>800,e=>lh(e,.002,.12)),t,`bandpass`,3e3,1),t,r,1.4);let i=J(t,.8,e=>118*(1-.05*e),e=>Math.exp(-e*6),`saw`);return K(i,t,e=>.5+.5*Math.sin(2*Math.PI*34*e)),q(n,G(i,t,`bandpass`,620,1.5),t,r,1),n}var h2=[{f:620,q:5,g:1},{f:1150,q:7,g:.7},{f:2600,q:8,g:.3}],g2=(e,t,n,r)=>gy(e,t,{seconds:n,pitch:r,formants:h2,rough:.3,grit:2.4}),_2=(e,t,n)=>pg(e,t,n,[[0,700],[n*.4,2400],[n,900]],[[0,0],[n*.3,1],[n,0]],.8),e4={apparition:t2([73.4,110,146.8,220,329.6,440],`saw`,(e,t,n,r)=>{q(n,_2(e,t,.7),t,r-.15,1.3);for(let[e,i]of[[.02,1.2],[.3,.8]])q(n,Z(t,.3,190,66,.18,2.4),t,r+e,i);q(n,f2(e,t),t,r+.5,1.2),Y(n,t,r+2.1,[{f:146,decay:.9,amp:.3},{f:297,decay:.6,amp:.2}])}),sword:(e,t)=>Q(f2(e,t)),strike:(e,t)=>e2(e,t,1.5,.75,n=>{q(n,m2(e,t),t,0,1.6),q(n,p2(e,t),t,0,.6),q(n,g2(e,t,.35,[[0,190],[.08,230],[.35,140]]),t,.02,.7),q(n,_2(e,t,.3),t,.05,.8)}),recoil:(e,t)=>{let n=$(1.3,t);q(n,g2(e,t,.75,[[0,210],[.1,340],[.4,230],[.75,130]]),t,0,1),q(n,mg(e,t,.7,[[0,130],[.7,30]],520,6,[[0,1],[.7,0]]),t,.1,1.2),q(n,_2(e,t,.5),t,.15,1);for(let[r,i]of[.3,.52,.86].entries())q(n,X(e,t,.09,900+r*260,1.1,.004),t,i,.9);return Q(n)},roar:(e,t)=>{let n=$(2.2,t);return q(n,_y(e,t,{seconds:1.7,pitch:[[0,140],[.25,225],[1.7,110]],formants:h2,rough:.45},.25,3e3),t,0,1),q(n,mg(e,t,1.6,[[0,40],[.8,130],[1.6,30]],360,7,[[0,0],[.5,1],[1.6,0]]),t,.1,1),Q(n)}},t4=[{f:430,q:4,g:1},{f:820,q:5,g:.9},{f:2500,q:6,g:.5}];function n4(e,t,n,r){let i=$(n,t);for(let a of r)q(i,hg(e,t,n,[[0,a*.95],[.06,a]],[[0,0],[.035,1],[n*.7,.8],[n,0]],3600),t,0,1/r.length+.15);return i}var r4=(e,t,n,r)=>gy(e,t,{seconds:n,pitch:[[0,r],[n*.25,r*1.5],[n,r*.7]],formants:[{f:330,q:3,g:1},{f:950,q:4,g:.8},{f:2100,q:5,g:.35}],beat:[14,.7],rough:.4}),i4=(e,t,n)=>gy(e,t,{seconds:n,pitch:[[0,80],[n*.3,104],[n,56]],formants:[{f:270,q:3,g:1},{f:700,q:4,g:.8},{f:1600,q:5,g:.3}],beat:[12,.8],rough:.45}),a4={apparition:t2([58.3,87.3,116.5,174.6,233,349],`saw`,function*(e,t,n,r,i){q(n,n4(e,t,.3,[293.7,349.2,440]),t,r-.34,.6),q(n,n4(e,t,2.2,i?[293.7,440,587.3]:[294.5,439,588]),t,r,1.2),yield,q(n,gg(e,t,2),t,r,1.1),q(n,_g(e,t,62),t,r,1),q(n,_g(e,t,62),t,r+.4,.8),q(n,gg(e,t,1.4),t,r+.8,.7),yield,q(n,r4(e,t,1.7,68),t,r+.5,.7),q(n,i4(e,t,1.4),t,r+2,.6),i_(e,t,n,r,1.6,50,.3)}),sword:(e,t)=>{let n=$(1.5,t);for(let r=0;r<4;r++)i_(e,t,n,.01+r*.3,.34,20+r*10,.8+r*.35);q(n,i4(e,t,1.1),t,.1,.8),q(n,gg(e,t,.5),t,1.2,.5);let r=.1,i=.16;for(;r<1.25;)q(n,_g(e,t,88),t,r,.14+r*.26),r+=i,i=Math.max(.045,i*.82);return Q(n)},strike:(e,t)=>e2(e,t,1.7,.8,n=>{q(n,gg(e,t,1.5),t,0,1.3),q(n,n4(e,t,1,[392,415.3,587.3]),t,.005,1.2),q(n,_g(e,t,58),t,0,1.2),q(n,r4(e,t,1.2,96),t,.02,.8),i_(e,t,n,.02,.7,40,.5)}),recoil:(e,t)=>{let n=$(1.5,t);q(n,r4(e,t,1.2,150),t,0,1.1),q(n,i4(e,t,.9),t,.1,.9),i_(e,t,n,.03,1,60,.45);for(let e of[.2,.55,.9])q(n,Z(t,.3,120,48,.2,2),t,e,.6);return Q(n)},*roar(e,t){let n=$(2.6,t);return q(n,_y(e,t,{seconds:2.4,pitch:[[0,82],[.25,124],[1.4,112],[2.4,62]],formants:t4,rough:.3},.6,2800),t,0,1),yield,q(n,gy(e,t,{seconds:2.3,pitch:[[0,41],[.25,62],[2.3,33]],formants:[{f:200,q:2,g:1}],rough:.5}),t,0,.7),K(n,t,e=>.62+.38*Math.abs(Math.sin(2*Math.PI*5.5*e))),i_(e,t,n,.05,2,110,.55),Q(n)}},o4=[{f:450,q:5,g:1},{f:900,q:6,g:.75},{f:2400,q:5,g:.3}];function s4(e,t,n){let r=$(n,t);for(let i=0;i<34;i++){let i=(n-.2)*Math.sqrt(e.next());q(r,pg(e,t,.14,[[0,300],[.06,1e3+e.next()*900],[.14,350]],[[0,0],[.04,1],[.14,0]],1),t,i,.25+.75*i/n)}return r}function c4(e,t){let n=$(1.3,t);return q(n,mg(e,t,1.2,[[0,9],[.8,34],[1.2,70]],420,8,[[0,.3],[.3,.8],[1,1],[1.2,.4]]),t,0,1.6),q(n,mg(e,t,1.2,[[0,6],[1.2,26]],150,5,[[0,0],[.4,.8],[1.2,1]]),t,.02,1.2),n}var l4={apparition:t2([65.4,98,130.8,196,233,311],`saw`,function*(e,t,n,r){q(n,s4(e,t,r+.3),t,0,1.5),q(n,a_(e,t,1.6,14),t,r,.9),yield;for(let[i,a,o]of[[.02,150,1],[.55,118,.8],[1.25,132,.55]])q(n,o_(e,t,.5,a),t,r+i,o);yield,r_(e,t,n,r+.1,14,1700,1.4,1),q(n,gy(e,t,{seconds:1.8,pitch:[[0,74],[.4,92],[1.8,58]],formants:o4,rough:.35}),t,r+.5,.65)}),sword:(e,t)=>{let n=$(1.4,t);return q(n,c4(e,t),t,0,1),q(n,a_(e,t,.9,6),t,.15,1),r_(e,t,n,.3,6,1800,.8,.6),Q(n)},strike:(e,t)=>e2(e,t,1.7,.85,n=>{Y(n,t,.002,[{f:98,decay:.45,amp:.7},{f:203,decay:.3,amp:.45},{f:415,decay:.15,amp:.25}]),q(n,m2(e,t),t,0,1.3),q(n,s4(e,t,.6),t,.05,1.3),q(n,o_(e,t,.6,175),t,.01,1),q(n,o_(e,t,.5,140),t,.22,.7),r_(e,t,n,.05,8,1900,.5,.8)}),recoil:(e,t)=>{let n=$(1.4,t);q(n,a_(e,t,1.1,16),t,0,1.6);for(let[r,i,a]of[[.01,180,1],[.17,148,.75],[.5,196,.55]])q(n,o_(e,t,.3,i),t,r,a);return q(n,gy(e,t,{seconds:.5,pitch:[[0,130],[.1,165],[.5,85]],formants:o4,rough:.4}),t,.03,.8),r_(e,t,n,.15,12,1800,.8,.8),Q(n)},*roar(e,t){let n=$(2.3,t);q(n,_y(e,t,{seconds:2,pitch:[[0,96],[.3,144],[2,72]],formants:o4,rough:.35},.35,2800),t,0,1),yield;for(let[r,i]of[[.15,170],[.6,142],[1.1,188]])q(n,o_(e,t,.5,i),t,r,.6);return q(n,a_(e,t,1.8,18),t,.1,.8),Q(n)}};function u4(e,t,n,r){return q(gy(e,t,{seconds:n,pitch:r,formants:[{f:940,q:8,g:1},{f:2050,q:9,g:.8},{f:3300,q:7,g:.45}],rough:.7,grit:2.6}),K(G(W(e,V(n,t)),t,`bandpass`,2700,2),t,e=>U([[0,0],[n*.1,1],[n,0]],e)),t,0,.5)}function d4(e,t){let n=$(.9,t);return Y(n,t,.002,dg(e,350,.7),.4),q(n,Z(t,.2,250,100,.12,2),t,.002,.8),q(n,X(e,t,.015,2800,1),t,.002,.8),n}function f4(e,t,n,r){let i=$(n+.1,t);for(let a=0;a<r;a++){let o=n*(a+e.next()*.7)/r;q(i,X(e,t,.014,3e3+e.next()*3200,3),t,o,1),Y(i,t,o,[{f:2500+e.next()*2e3,decay:.022,amp:.3}])}return i}function p4(e,t,n){return q(pg(e,t,n,[[0,220],[n*.5,900],[n,260]],[[0,0],[n*.35,1],[n,0]],.9),X(e,t,.12,700,.6,.008),t,n*.45,.8)}var m4={apparition:t2([41.2,61.7,82.4,123.5,185,246.9],`square`,(e,t,n,r,i)=>{q(n,f4(e,t,.5,9),t,r-.05,1.3),q(n,p4(e,t,.9),t,r,1.1),q(n,d4(e,t),t,r+.02,1.2),q(n,u4(e,t,2.2,[[0,130],[.3,i?176:172],[2.2,72]]),t,r+.15,1.1),q(n,d4(e,t),t,r+1.7,.5)}),sword:(e,t)=>{let n=$(1.5,t);return q(n,mg(e,t,1.1,[[0,20],[.7,70],[1.1,130]],640,7,[[0,.2],[.8,1],[1.1,.5]]),t,0,1.4),q(n,f4(e,t,.9,7),t,.4,.8),q(n,K(G(W(e,V(1.3,t)),t,`bandpass`,e=>900+1500*e,5),t,e=>U([[0,0],[1.1,1],[1.3,0]],e)),t,.1,1.3),Q(n)},strike:(e,t)=>e2(e,t,1.6,.9,n=>{q(n,pg(e,t,.14,[[0,2600],[.14,500]],[[0,0],[.02,1],[.14,0]],2),t,0,2.4),q(n,G(ug(e,t,.22,()=>1300,e=>lh(e,.004,.2)),t,`bandpass`,3400,1.2),t,.02,2),q(n,f4(e,t,.2,5),t,.02,1.2),q(n,d4(e,t),t,.03,1.1),q(n,u4(e,t,.9,[[0,260],[.08,320],[.9,110]]),t,.01,1.2),q(n,p4(e,t,.6),t,.08,.8)}),recoil:(e,t)=>{let n=$(1.5,t);return q(n,u4(e,t,.85,[[0,230],[.12,420],[.45,250],[.85,130]]),t,0,1.1),q(n,f4(e,t,.8,12),t,.15,1.2),q(n,d4(e,t),t,.2,.9),q(n,d4(e,t),t,.55,.45),q(n,p4(e,t,.8),t,.25,.9),Q(n)},roar:(e,t)=>{let n=$(2.4,t);return q(n,_y(e,t,{seconds:2.1,pitch:[[0,120],[.3,185],[2.1,80]],formants:[{f:880,q:7,g:1},{f:1800,q:8,g:.9},{f:3100,q:7,g:.4}],rough:.7},.3,2900),t,0,1),K(n,t,e=>.72+.28*Math.abs(Math.sin(2*Math.PI*11*e))),q(n,p4(e,t,.8),t,.1,.5),q(n,d4(e,t),t,.2,.4),Q(n)}},h4=[{f:170,q:3,g:1},{f:460,q:4,g:.8},{f:1500,q:4,g:.3}],g4=(e,t,n,r)=>gy(e,t,{seconds:n,pitch:[[0,r],[n*.3,r*1.3],[n,r*.7]],formants:h4,beat:[11,.85],rough:.5}),_4=(e,t,n)=>pg(e,t,n,[[0,2600],[n*.4,5200],[n,3e3]],[[0,0],[n*.15,1],[n,0]],1);function e3(e,t){let n=$(.7,t);for(let[r,i]of[[0,1],[.06,.55]])q(n,Z(t,.3,260,60,.18,3),t,r,i*1.2),q(n,X(e,t,.025,1900,.7),t,r,i*2),Y(n,t,r,[{f:710,decay:.06,amp:.45},{f:1180,decay:.045,amp:.35},{f:2300,decay:.025,amp:.25}],i);return q(n,G(ug(e,t,.3,()=>800,e=>lh(e,.008,.26)),t,`bandpass`,2600,1),t,.02,1),n}var t3=(e,t)=>{let n=$(1.2,t);return Y(n,t,.004,fg(e,1900,.9),.4),Y(n,t,.09,fg(e,2230,.7),.25),n},n3={apparition:t2([46.2,69.3,92.5,138.6,207.7,277],`saw`,(e,t,n,r)=>{q(n,g4(e,t,2.4,52),t,r,1.5),q(n,_4(e,t,1.6),t,r+.05,.9),q(n,t3(e,t),t,r+.9,.7),q(n,e3(e,t),t,r+2,1)}),sword:(e,t)=>{let n=$(1.4,t);return q(n,mg(e,t,.8,[[0,40],[.8,16]],300,6,[[0,0],[.2,1],[.8,0]]),t,0,1.4),q(n,_4(e,t,1.2),t,.15,1.2),Q(n)},strike:(e,t)=>e2(e,t,1.6,.85,n=>{q(n,_4(e,t,.14),t,0,1.6),q(n,e3(e,t),t,.02,1.8),q(n,g4(e,t,1.3,90),t,.02,1),q(n,u2(e,t,.6),t,.05,.7)}),recoil:(e,t)=>{let n=$(1.5,t);q(n,_4(e,t,1),t,0,1.5),q(n,g4(e,t,.9,120),t,.02,1);for(let e of[.2,.55,.9])q(n,Z(t,.4,130,46,.25,2.4),t,e,.7);return q(n,t3(e,t),t,.35,.5),Q(n)},roar:(e,t)=>{let n=$(2.4,t);return q(n,_y(e,t,{seconds:2.2,pitch:[[0,48],[.5,72],[2.2,36]],formants:h4,beat:[13,.8],rough:.5},.5,1800),t,0,1),q(n,_4(e,t,1.8),t,.1,.6),Q(n)}};function r3(e,t,n,r){let i=$(t,e);for(let[a,o,s]of[[1,1,1.3],[2.26,.65,2.9],[3.61,.45,4.1],[5.9,.2,6]])for(let[c,l]of[[1,1],[1+s/(n*a),.8]])q(i,J(e,t,n*a*c,e=>e<r?(e/r)**2:Math.exp(-3.5*(e-r)/(t-r))*H((t-e)/.1,0,1)),e,0,o*l*.3);return i}var i3=(e,t,n)=>{let r=e=>Math.sin(Math.PI*H(e/n,0,1));return K(G(W(e,V(n,t)),t,`bandpass`,e=>300+1400*r(e),1.3),t,r)};function a3(e,t){let n=$(1.2,t);for(let[r,i]of[[.002,1],[.09,.85]])q(n,pg(e,t,.9,[[0,110],[.28,780],[.9,190]],[[0,0],[.2,1],[.9,0]],.7),t,r,i);return q(n,a_(e,t,.9,6),t,.15,.6),n}var o3={apparition:function*(e,t){let n=[];for(let r=0;r<2;r++){let i=$(5.6,t);q(i,i3(e,t,2.6),t,0,.7),yield,q(i,r3(t,4.1,r?196.4:195.7,.02),t,1.5,1.4),yield,q(i,r3(t,3.9999999999999996,r?293:294.1,.5),t,1.6,.6),yield,q(i,a3(e,t),t,1.35,1.5),q(i,s_(e,t,3.4,1.3),t,1.9,.3),r_(e,t,i,1.5,12,1200,1.2,.7),q(i,Z(t,2.2,98,49,1.8,2),t,1.5,.55),ph(i,1.4),n.push(i),yield}return n},sword:(e,t)=>{let n=$(1.4,t);return q(n,r3(t,1.4,392,.9),t,0,.9),q(n,pg(e,t,1.1,[[0,250],[.9,1400],[1.1,800]],[[0,0],[.9,1],[1.1,0]],1.6),t,.1,.8),r_(e,t,n,.05,14,1300,1.1,.8),q(n,s_(e,t,1.3,2.2),t,0,.3),Q(n)},strike:(e,t)=>e2(e,t,1.6,.8,n=>{q(n,u2(e,t,.8),t,0,1.8),q(n,r3(t,1.5,233,.008),t,0,1.3),r_(e,t,n,.01,16,1500,.5,1)}),recoil:(e,t)=>{let n=$(1.8,t);return q(n,a3(e,t),t,0,1.3),q(n,i3(e,t,1.5),t,.2,1),q(n,G(r3(t,1.6,196,.02),t,`lowpass`,e=>2400-1400*e),t,.02,.8),r_(e,t,n,.1,9,1300,.7,.6),q(n,s_(e,t,1,2.6),t,.6,.35),Q(n)},*roar(e,t){let n=$(2.4,t);return q(n,r3(t,2.3,130.8,.5),t,0,1.3),yield,q(n,r3(t,2.3,138.6,.5),t,0,.9),yield,q(n,a3(e,t),t,.05,1.2),q(n,a3(e,t),t,1.1,.8),q(n,i3(e,t,2.2),t,0,.5),q(n,s_(e,t,2.2,3),t,.1,.45),Q(n)}},s3=(e,t,n,r)=>gy(e,t,{seconds:n,pitch:[[0,r],[n*.2,r*1.25],[n,r*.68]],formants:[{f:680,q:5,g:1},{f:1300,q:6,g:.75},{f:2600,q:6,g:.35}],beat:[9.5,.75],rough:.35,grit:2.6}),c3=(e,t,n)=>mg(e,t,n,[[0,24],[n*.6,75],[n,40]],420,6,[[0,0],[n*.3,1],[n,0]]);function l3(e,t,n,r){let i=$(n,t);for(let[n,a]of r)c_(i,e,t,n,a);return i}var u3={sitri:i2,bael:d2,leraje:e4,paimon:a4,barbatos:l4,zepar:m4,sallos:n3,vassago:o3,bathin:{apparition:t2([46.2,69.3,92.5,138.6,185,277],`saw`,function*(e,t,n,r,i){q(n,l3(e,t,r+.3,[[.3,.3],[.56,.45],[.8,.6],[1.02,.75],[1.2,.9],[1.36,1]]),t,0,1.5),q(n,l3(e,t,1.2,[[.002,1.3],[.13,1.1],[.66,.6],[.95,.45]]),t,r,1.3),yield,q(n,u_(e,t,1.3,i?780:772),t,r+.05,.9),yield,q(n,s3(e,t,1.5,98),t,r+.9,.9),r_(e,t,n,r+.05,10,2e3,1,.6),q(n,l_(e,t,.7),t,r+2.5,.8)}),sword:(e,t)=>{let n=$(1.5,t);return q(n,c3(e,t,1.1),t,0,1.5),q(n,l3(e,t,1.3,[[.15,.6],[.52,.85]]),t,0,1),q(n,K(G(W(e,V(.7,t)),t,`bandpass`,e=>450+1200*e,2),t,e=>U([[0,0],[.55,1],[.7,0]],e)),t,.45,1.2),q(n,u_(e,t,.5,520),t,.95,.6),Q(n)},strike:(e,t)=>e2(e,t,1.6,.9,n=>{q(n,l3(e,t,.9,[[.001,1.6],[.07,1.4],[.42,.7]]),t,0,1.4),q(n,u_(e,t,.9,860),t,.02,.9),q(n,s3(e,t,.9,130),t,.05,.8),r_(e,t,n,.02,10,2100,.4,.9)}),recoil:(e,t)=>{let n=$(1.5,t);return q(n,u_(e,t,1.05,900),t,0,1.1),q(n,c3(e,t,.8),t,.05,1),q(n,l3(e,t,1.45,[[.08,.6],[.21,.45],[.29,.55],[.95,1.2],[1.04,1]]),t,0,1.1),r_(e,t,n,.1,14,2e3,.9,.8),Q(n)},*roar(e,t){let n=$(2.4,t);return q(n,_y(e,t,{seconds:1.9,pitch:[[0,92],[.3,138],[1.9,66]],formants:[{f:640,q:5,g:1},{f:1300,q:6,g:.7},{f:2600,q:6,g:.3}],beat:[9.5,.6],rough:.4},.4,2400),t,0,1),yield,q(n,u_(e,t,1.2,740),t,.5,.6),q(n,l3(e,t,.8,[[.001,1],[.12,.8]]),t,1.5,1.1),Q(n)}}},d3=class{context;buffers=new Map;waiting=new Map;working=null;running=new Map;waiters=new Map;urgent=null;open=!1;onStep;constructor(e){this.context=e}get(e){return this.buffers.get(e)}want(e,t){this.buffers.has(e)||this.waiting.has(e)||(this.waiting.set(e,t),this.open&&this.work().catch(()=>{}))}now(e,t){return this.buffers.get(e)??this.keep(e,sh(t()))}allNow(e){for(let[t,n]of[...this.waiting])(!e||e.test(t))&&this.now(t,n)}line(){return[...this.waiting].map(([e,t])=>({name:e,job:t}))}drop(e){for(let t of[this.buffers,this.waiting,this.running])for(let n of[...t.keys()])e(n)&&!this.waiters.has(n)&&t.delete(n)}bytes(){let e=0;for(let t of this.buffers.values())e+=t.length*4*t.numberOfChannels;return e}soon(e,t,n){let r=this.buffers.get(e);if(r)return n(r);this.waiters.set(e,[...this.waiters.get(e)??[],n]),this.urgent=e,this.want(e,t),this.work().catch(()=>{})}work(e){return this.open=!0,e&&(this.onStep=e),this.working??=this.through().finally(()=>this.working=null),this.working}async through(){let e=f3();for(;;){let t=this.urgent!==null&&this.waiting.has(this.urgent)?this.urgent:this.waiting.keys().next().value;if(t===void 0)return;let n=this.running.get(t);n||this.running.set(t,n={steps:this.waiting.get(t)(),spent:0});let r=f3(),i=n.steps.next();n.spent+=f3()-r,i.done&&(this.keep(t,i.value),this.onStep?.(t,n.spent)),f3()-e>7&&(await new Promise(e=>setTimeout(e,12)),e=f3())}}keep(e,{clip:t,sr:n}){let r=this.context.createBuffer(t.length,t[0].length,n);t.forEach((e,t)=>r.getChannelData(t).set(e)),this.buffers.set(e,r),this.waiting.delete(e),this.running.delete(e);let i=this.waiters.get(e);this.waiters.delete(e);for(let e of i??[])e(r);return r}},f3=()=>typeof performance<`u`?performance.now():Date.now();function p3(e,t,n){return{wet:n,*make(n,r){let i=new I(n).fork(`hall/${e}`),{seconds:a,fall:o,bright:s,dark:c,wait:l,early:u=[],flutter:d,rings:f=[]}=t,p=[];for(let e=0;e<2;e++){let t=W(i,V(a,r));G(t,r,`lowpass`,e=>c+(s-c)*Math.exp(-e*3)),yield,K(t,r,e=>e<l?0:H((e-l)/.03,0,1)*Math.exp(-6.9*e/o));for(let[n,a]of u){let o=Math.floor((n+e*.0013+i.next()*.002)*r);for(let e=0;e<60&&o+e<t.length;e++)t[o+e]+=(i.next()*2-1)*a*3*(1-e/60)}if(d)for(let n=1;n<=d.times;n++){let a=Math.floor((n*d.every+e*.0011)*r);for(let e=0;e<30&&a+e<t.length;e++)t[a+e]+=(i.next()*2-1)*d.gain*Math.exp(-n*.16)*(1-e/30)}for(let n of f)Y(t,r,l,[{f:n*(1+e*.004),decay:o*.7,amp:.02}]);_h(t,r),p.push(m3(t)),yield}return{clip:p,sr:r}}}}function m3(e){let t=0;for(let n=0;n<e.length;n++)t+=e[n]*e[n];let n=t>0?1/Math.sqrt(t):0;for(let t=0;t<e.length;t++)e[t]*=n;return e}var h3={crypt:{wet:.62,make:(e,t)=>c1(e,t)},tower:{wet:.55,make:(e,t)=>l1(e,t)},glass:p3(`glass`,{seconds:1.6,fall:1.3,bright:9e3,dark:3e3,wait:.012,early:[[.016,.7],[.031,.5],[.052,.3]]},.45),dome:p3(`dome`,{seconds:2.8,fall:2.4,bright:8e3,dark:2e3,wait:.03,early:[[.049,.6],[.098,.45],[.147,.3]]},.5),nave:p3(`nave`,{seconds:5.2,fall:5,bright:5500,dark:900,wait:.05,early:[[.029,.8],[.058,.55],[.087,.35]]},.66),open:p3(`open`,{seconds:1,fall:.5,bright:3e3,dark:800,wait:.02,early:[[.14,.18],[.27,.1]]},.25),shed:p3(`shed`,{seconds:3,fall:2.7,bright:7e3,dark:1500,wait:.025,early:[[.037,.8],[.064,.5]],rings:[412,663,1090,1730]},.55),ruin:p3(`ruin`,{seconds:2,fall:1.6,bright:5e3,dark:1200,wait:.02,early:[[.033,.7],[.069,.4]]},.45),vault:p3(`vault`,{seconds:2.2,fall:1.9,bright:5e3,dark:1100,wait:.012,flutter:{every:.0294,gain:1.6,times:22}},.55),street:p3(`street`,{seconds:1.3,fall:1,bright:6e3,dark:1500,wait:.03,early:[[.041,.7],[.083,.45],[.19,.2]]},.4),cistern:p3(`cistern`,{seconds:6.2,fall:6,bright:4500,dark:800,wait:.04,early:[[.021,.7],[.057,.5],[.11,.4]]},.7),well:p3(`well`,{seconds:2.6,fall:2.3,bright:4e3,dark:900,wait:.015,flutter:{every:.0171,gain:1.2,times:40}},.55)},g3=24e3;function _3(e,t,n,r){return{id:e,gain:1,*make(i){let a=new I(i).fork(`loop/${e}`),o=[];for(let e=0;e<2;e++)o.push(tg(r(a,g3,V(t+1.5,g3),e,t),g3,1.5)),yield;return{clip:t_(o,g3,n,-3),sr:g3}}}}function e6(e,t,n,r=2){return _3(e,12,t,(e,t,i,a,o)=>{let s=dh(e,i),c=(e,t)=>.62+.38*(2*n_(e,o,r,t+a*.9)-1)*(.7+.3*n_(e,o,r+3,t*2)),l=new Float32Array(i);return n.forEach(([e,n,r,i],a)=>{let o=G(s.slice(),t,`bandpass`,t=>e*(1+i*(c(t,a)-.6)),n);K(o,t,e=>c(e,a*.7)**(n>6?3:1)),q(l,o,t,0,r)}),l})}function t6(e,t,n){return _3(e,14,t,(e,t,r,i,a)=>{let o=e=>n_(e,a,2,i*.6)**2*.75+n_(e,a,3,1.8)**3*.25,s=G(uh(e,r),t,`lowpass`,300);K(s,t,e=>.45+.55*o(e));let c=G(dh(e,r),t,`bandpass`,e=>500+n*2200*o(e),.55);return K(c,t,e=>.12+.88*o(e)**2),q(s,c,t,0,.6+n),s})}function n6(e,t,n){return _3(e,11,t,(e,t,r,i,a)=>{let o=G(uh(e,r),t,`bandpass`,180,.6);K(o,t,e=>.7+.3*n_(e,a,17,i)*n_(e,a,5,1)),q(o,G(dh(e,r),t,`bandpass`,900,.7),t,0,.12);let s=ug(e,t,r/t,e=>8+34*n_(e,a,4,i*2),()=>1);return G(s,t,`bandpass`,2300,.8),q(o,s,t,0,n),o})}function r6(e,t){return _3(e,12,t,(e,t,n,r,i)=>{let a=G(dh(e,n),t,`bandpass`,e=>420+320*n_(e,i,7,r),2.2);K(a,t,e=>n_(e,i,5,r*1.9)**3*.9+.1);for(let n=0;n<26;n++){let n=500+e.next()*900;q(a,J(t,.06,e=>n*(1+6*e),e=>lh(e,.004,.05)),t,e.next()*(i+1),.05+e.next()*.12)}return a})}function i6(e,t){return _3(e,10,t,(e,t,n)=>{let r=ug(e,t,n/t,()=>260,()=>1);return G(r,t,`bandpass`,3200,.5),q(r,G(dh(e,n),t,`bandpass`,1400,.4),t,0,.35),r})}function a6(e,t,n,r,i,a=.6,o=[.4,1]){return{id:e,takes:t,lufs:n,every:r,level:o,send:a,make:i}}var o6=32e3,s6=(e,t,n=1.4)=>a6(`drip`,5,e,t,(e,t,n)=>{let r=$(.3,t),i=620+e.next()*620+n*40;return q(r,J(t,.12,e=>i*(1+1.5*H(e/.045,0,1)),e=>lh(e,.004,.075)),t,.012),q(r,G(W(e,V(.012,t)),t,`bandpass`,3800,1),t,0,.45),Y(r,t,.055,[{f:i*3.1,decay:.06,amp:.1}]),r},n),c6=(e,t)=>a6(`iron`,4,e,t,(e,t,n)=>{let r=.7+n*.25,i=mg(e,t,r,[[0,30],[r*.5,90+n*20],[r,40]],620+n*130,9,[[0,0],[r*.3,1],[r,0]]);return Y(i,t,r*.6,dg(e,290+n*60,.6),.05),i}),l6=(e,t)=>a6(`wood`,4,e,t,(e,t,n)=>{let r=.6+n*.2;return mg(e,t,r,[[0,18],[r*.6,55+n*12],[r,20]],310+n*70,7,[[0,0],[r*.25,1],[r,0]])},.3),u6=(e,t,n,r,i=260)=>a6(e,4,n,r,(e,n,r)=>{let a=.6+r*.3;return G(ug(e,n,a,()=>i,U.bind(null,[[0,0],[a*.3,1],[a*.55,.35],[a*.75,.8],[a,0]])),n,`bandpass`,t*(1+r*.08),.8)},.35),d6=(e,t,n=1900)=>a6(`tink${n}`,4,e,t,(e,t,r)=>{let i=$(.7,t);return Y(i,t,.002,dg(e,n*(1+r*.13),.5),.6),q(i,X(e,t,.008,4e3,1.5),t,0,.8),i},.8),f6=(e,t)=>a6(`thunder`,3,e,t,(e,t,n)=>{let r=3+n*.6,i=G(uh(e,V(r,t)),t,`lowpass`,e=>140+600*Math.exp(-e*2.4));return q(i,G(dh(e,i.length),t,`bandpass`,380,.7),t,0,.35),K(i,t,e=>U([[0,0],[.12,1],[.5,.45],[.9,.75],[r,0]],e))},.5),p6=(e,t)=>a6(`stones`,4,e,t,(e,t,n)=>{let r=$(.9,t),i=.005;for(let a=0;a<3+n;a++)q(r,X(e,t,.02,1200+e.next()*2200,3),t,i,1/(1+a*.4)),i+=.05+e.next()*.14*(1-a/9);return r},.9),m6=(e,t)=>a6(`owl`,3,e,t,(e,t,n)=>{let r=$(1.4,t),i=(e,n,i)=>{let a=J(t,n,e=>i*(1+.04*Math.sin(e/n*Math.PI)-e/n*.05),e=>Math.sin(Math.PI*H(e/n,0,1))**.7);q(a,J(t,n,i*2,e=>Math.sin(Math.PI*H(e/n,0,1))),t,0,.12),q(r,a,t,e)},a=395-n*25;return i(.01,.34,a),i(.55,.16,a*.97),i(.8,.5,a*.99),r},.5,[.3,.7]),h6=(e,t)=>a6(`gull`,3,e,t,(e,t,n)=>{let r=$(1.3,t);for(let e=0;e<2+n%2;e++)q(r,G(J(t,.28,e=>1250+n*90+700*Math.sin(Math.PI*H(e/.28,0,1))-400*e,e=>Math.sin(Math.PI*H(e/.28,0,1)),`saw`),t,`bandpass`,2200,2),t,.02+e*.36,1-e*.2);return r},.4,[.2,.6]),g6=(e,t)=>a6(`lark`,4,e,t,(e,t)=>{let n=$(1.6,t),r=.01;for(;r<1.4;){let i=2600+e.next()*2600,a=(e.next()-.5)*1400,o=.03+e.next()*.07;q(n,J(t,o,e=>i+e/o*a,e=>Math.sin(Math.PI*H(e/o,0,1))),t,r,.5+e.next()*.5),r+=o+.008+e.next()*.05}return n},.2,[.3,.8]),_6=(e,t)=>a6(`farcrow`,3,e,t,(e,t,n)=>{let r=$(1,t);for(let i=0;i<2;i++)q(r,hg(e,t,.24,[[0,520-n*30],[.24,430]],[[0,0],[.03,1],[.18,.7],[.24,0]],2600),t,.02+i*.34,1-i*.3);return q(r,K(G(W(e,V(.6,t)),t,`bandpass`,1500,4),t,e=>e%.34<.22?.4:0),t,.02),r},.4,[.2,.6]),eb=(e,t)=>a6(`ember`,5,e,t,(e,t,n)=>{let r=$(.4,t);return q(r,X(e,t,.012,1600+n*500,1.5),t,.002,1),q(r,Z(t,.08,300,130,.05,1.5),t,.002,.4),q(r,K(G(W(e,V(.3,t)),t,`bandpass`,5200,1),t,e=>lh(e,.02,.28)),t,.01,.2),r},.4),tb=(e,t)=>a6(`sheet`,3,e,t,(e,t,n)=>{let r=$(1.4,t);for(let i=0;i<2+n;i++){let n=.02+i*(.16+e.next()*.12);q(r,Z(t,.3,190,80,.2,1.6),t,n,.6/(1+i*.4)),Y(r,t,n,[{f:233,decay:.5,amp:.2},{f:381,decay:.35,amp:.15},{f:912,decay:.2,amp:.1}],1/(1+i*.4))}return r},.7),nb=(e,t)=>a6(`plop`,4,e,t,(e,t,n)=>{let r=$(.7,t);return q(r,J(t,.16,e=>210+n*35+900*e*e*30,e=>lh(e,.008,.13)),t,.01),q(r,X(e,t,.18,900,.8,.012),t,.015,.35),r},1.2),rb=(e,t)=>a6(`chain`,3,e,t,(e,t,n)=>{let r=$(1,t),i=.01;for(let a=0;a<7+n*2;a++)Y(r,t,i,dg(e,700+e.next()*500,.09),.3),i+=.03+e.next()*.08;return r},.8,[.3,.8]),ib=(e,t)=>a6(`gust`,3,e,t,(e,t,n)=>{let r=2+n*.5;return pg(e,t,r,[[0,300],[r*.5,900+n*200],[r,350]],[[0,0],[r*.5,1],[r,0]],3)},.4),ab=(e,t)=>a6(`lantern`,5,e,t,(e,t,n)=>{let r=.45+n*.1,i=$(r+.35,t);return q(i,mg(e,t,r,[[0,45],[r*.5,130+n*18],[r,60]],1250+n*190,12,[[0,0],[r*.35,1],[r,0]]),t,0,1),Y(i,t,r*.75,dg(e,880+n*120,.3),.07),i},.5,[.35,.9]),ob=(e,t)=>a6(`surge`,3,e,t,(e,t,n)=>{let r=2.6+n*.4,i=G(uh(e,V(r,t)),t,`lowpass`,240);return q(i,G(dh(e,i.length),t,`bandpass`,e=>1500-900*H(e/r,0,1),.6),t,0,.5),K(i,t,e=>U([[0,0],[.25,1],[.9,.5],[r,0]],e))},.5,[.5,1]),sb=(e,t)=>a6(`rope`,4,e,t,(e,t,n)=>{let r=.9+n*.25,i=mg(e,t,r,[[0,12],[r*.55,46+n*8],[r,9]],390+n*60,5,[[0,0],[r*.4,1],[r,0]]);return q(i,G(ug(e,t,r,()=>500,e=>Math.sin(Math.PI*H(e/r,0,1))),t,`bandpass`,2400,.8),t,0,.3),i},.25),cb=(e,t,n)=>({hall:e,loops:t,events:n}),lb={crypt:cb(`crypt`,[{id:`room`,gain:.38,make:e=>d1(e)}],[{id:`crypt-drip`,takes:5,lufs:NaN,every:[1.4,5.5],level:[.12,.4],send:1.6,make:()=>new Float32Array}]),tower:cb(`tower`,[{id:`wind`,gain:.55,make:e=>f1(e)}],[{id:`crypt-drip`,takes:5,lufs:NaN,every:[3.5,9],level:[.1,.32],send:1.6,make:()=>new Float32Array}]),glasshouse:cb(`glass`,[e6(`panes`,-37,[[480,1.2,.7,.4],[1350,14,1.4,.12],[2900,.8,.12,.3]])],[s6(-33,[1.1,3.8]),c6(-36,[9,22]),u6(`creeper`,2600,-38,[5,14]),d6(-44,[8,20],3100)]),palmhouse:cb(`dome`,[e6(`storm`,-33,[[340,1,1,.6],[880,9,.9,.25],[2100,.7,.2,.5]],3)],[u6(`palm`,3400,-32,[3,8],140),s6(-35,[3,8]),c6(-37,[10,24]),ib(-35,[7,15])]),abbey:cb(`nave`,[e6(`nave-air`,-41,[[150,.7,1.4,.2],[520,1.5,.35,.3],[1900,6,.08,.1]],1)],[s6(-32,[2,7],1.8),p6(-42,[14,34]),l6(-42,[16,40])]),burntfield:cb(`open`,[n6(`low-fires`,-33,.9),e6(`smoke`,-40,[[300,.8,1,.4],[1100,1,.25,.4]])],[eb(-33,[1.5,5]),u6(`dry`,4200,-40,[6,15],120),ib(-38,[9,20])]),pinewood:cb(`open`,[t6(`far-sea`,-39,0),e6(`crowns`,-37,[[700,.6,.8,.5],[2400,.6,.5,.6]],3)],[l6(-35,[5,14]),m6(-38,[14,36]),u6(`needles`,3e3,-44,[7,18],90),p6(-46,[12,30])]),ruins:cb(`ruin`,[t6(`far-sea`,-38,0),e6(`wall-wind`,-37,[[300,1.2,1,.5],[820,9,.8,.2],[1700,.8,.3,.5]],3),n6(`low-fire`,-49,.25)],[p6(-41,[8,22]),s6(-38,[2.2,7],.9),m6(-39,[16,38]),ib(-40,[11,26])]),rocks:cb(`open`,[t6(`heavy-sea`,-29,1),e6(`cliff`,-36,[[420,.9,1,.5],[1250,8,.6,.2]],3)],[h6(-38,[9,24]),ib(-34,[6,14]),p6(-42,[10,28])]),spillway:cb(`street`,[i6(`dam-water`,-40),e6(`valley-wind`,-38,[[230,1.1,1.1,.4],[690,6,.5,.2],[1600,.7,.25,.5]],3)],[s6(-37,[1.2,4.6],1.6),c6(-41,[9,24]),rb(-45,[16,38]),_6(-43,[18,40])]),shed:cb(`shed`,[e6(`draught`,-39,[[210,1.2,1.2,.3],[760,10,.5,.15],[1900,1,.1,.3]])],[s6(-33,[2,6],1.6),d6(-41,[6,17],1400),tb(-36,[11,28])]),yard:cb(`open`,[e6(`grey-wind`,-37,[[520,.6,1,.4],[1700,.6,.4,.5]]),i6(`thin-rain`,-42)],[s6(-36,[1.2,4],.4),l6(-40,[9,22]),_6(-40,[12,30])]),moonwood:cb(`open`,[e6(`bare-crowns`,-37,[[430,.7,.9,.5],[1500,.8,.4,.6],[2700,9,.22,.2]],3),n6(`far-torches`,-45,.6)],[l6(-36,[6,15]),u6(`leaves`,3300,-39,[4,11],150),m6(-39,[14,34]),s6(-41,[3,9],.5),_6(-43,[16,38])]),stubble:cb(`open`,[e6(`dry-wind`,-38,[[850,.7,.8,.5],[3600,.8,.45,.6]],3),_3(`night-insects`,12,-47,(e,t,n,r,i)=>{let a=new Float32Array(n);for(let n=0;n<3;n++){let o=3900+e.next()*1500,s=i/(13+n*4+r);for(let r=e.next()*s;r<i+1.4;r+=s)for(let e=0;e<4;e++)q(a,J(t,.02,o,e=>Math.sin(Math.PI*H(e/.02,0,1))),t,r+e*.032,.3/(n+1))}return q(a,G(dh(e,n),t,`bandpass`,6e3,1),t,0,.02),a})],[u6(`straw`,4600,-38,[4,11]),l6(-42,[12,30]),m6(-44,[20,44])]),cutfield:cb(`open`,[e6(`flat-wind`,-37,[[380,.7,1,.5],[2200,.6,.4,.5]]),_3(`harvester`,10,-40,(e,t,n,r,i)=>{let a=J(t,n/t,39+r*.1,e=>.7+.3*n_(e,i,90),`saw`);return q(a,J(t,n/t,78.2,e=>.6+.4*n_(e,i,135,1),`square`),t,0,.3),G(a,t,`lowpass`,520),q(a,G(W(e,n),t,`bandpass`,900,2),t,0,.05),a})],[g6(-37,[3,9]),u6(`straw`,4600,-40,[6,14]),_6(-42,[14,32])]),bailey:cb(`ruin`,[i6(`yard-rain`,-33),r6(`spouts`,-41),e6(`yard-wind`,-40,[[280,1.2,1,.5],[900,1,.3,.5]],3)],[s6(-34,[.8,2.6],.9),f6(-31,[20,44]),ab(-42,[4,11]),tb(-44,[12,28]),l6(-43,[14,34])]),greathall:cb(`ruin`,[e6(`window-wind`,-34,[[300,1.4,1,.6],[640,12,1.1,.2],[1500,.8,.25,.5]],3)],[s6(-34,[1,3.5],1),p6(-40,[10,26]),f6(-30,[18,40]),tb(-44,[14,32])]),wallgap:cb(`open`,[e6(`gorge`,-31,[[260,1,1,.7],[700,7,.8,.3],[2e3,.6,.35,.7]],4),r6(`river`,-44)],[f6(-30,[12,30]),ib(-31,[5,12]),p6(-38,[9,22])]),gate:cb(`vault`,[e6(`archway`,-41,[[180,2,1.2,.3],[640,9,.4,.2]],1),n6(`torches`,-37,.55)],[s6(-35,[2.5,7]),eb(-37,[2,7]),rb(-42,[14,34])]),street:cb(`street`,[i6(`city-rain`,-37),e6(`far-town`,-43,[[120,.8,1.5,.2],[460,1,.4,.2]],1)],[s6(-34,[.9,2.8],.8),c6(-39,[9,22]),tb(-45,[18,40])]),passage:cb(`vault`,[n6(`candles`,-50,.18),e6(`passage-air`,-46,[[150,1.4,1.2,.2],[470,5,.25,.2]],1)],[s6(-34,[1.6,5.5],1.6),d6(-46,[9,24],2600),p6(-46,[15,38]),nb(-43,[10,26])]),cistern:cb(`cistern`,[r6(`still-water`,-39),e6(`deep`,-46,[[140,1,1.5,.2],[500,3,.2,.2]],1)],[s6(-35,[1.3,4.5],1.8),nb(-39,[6,18])]),firewell:cb(`well`,[n6(`wall-fire`,-30,1.1),r6(`well-water`,-43)],[eb(-32,[1,4]),p6(-42,[12,30]),nb(-42,[9,22])]),seagate:cb(`ruin`,[t6(`sea-below`,-36,.25),e6(`arch`,-36,[[230,2,1.1,.5],[520,11,.7,.3],[1700,.7,.25,.5]],3)],[ab(-37,[1.6,5]),ob(-33,[7,17]),s6(-38,[3,9],.8),ib(-35,[8,18])]),mole:cb(`open`,[t6(`wide-sea`,-37,.4),r6(`quay`,-38),e6(`sea-air`,-43,[[600,.6,.8,.3],[2600,.6,.35,.4]])],[sb(-37,[3,9]),nb(-40,[4,12])])},ub=e=>e===`none`?null:Object.hasOwn(lb,e)?lb[e]:lb.crypt;function db(e,t,n){return t.id===`crypt-drip`?m1(e,n):{clip:t_(eg([_h(t.make(new I(e).fork(`${t.id}/${n}`),o6,n),o6)],o6,.001,.02),o6,t.lufs),sr:o6}}function fb(e,t){let n=gb(e,0),r=H(gb(t,2),.3,60);return{x:Math.sin(n)*r,z:-Math.cos(n)*r}}function pb(e){let t=Math.sin(gb(e,0));return{left:1-.4*Math.max(0,t),right:1-.4*Math.max(0,-t)}}function mb(e){return H((2/Math.max(gb(e,2),.3))**.85,0,1)}function hb(e,t=0){return H(13e3/(1+(Math.max(0,gb(e,2)-1)/5)**1.5)*(1-.55*H((-Math.cos(gb(t,0))+.1)/1.1,0,1)),500,13e3)}var gb=(e,t)=>Number.isFinite(e)?e:t,_b=e=>H(gb(e,0),0,1);function e8(e,t=`botis`){let n=_b(e.danger),r=e.place===`none`?`none`:Object.hasOwn(lb,e.place)?e.place:`crypt`;return{place:r,drone:{level:n===0||r===`none`?0:ch(.05,1,n)*Math.min(1,n*6),cutoff:ch(110,900,n**1.4),throb:_1(n),depth:ch(.12,.5,n),spread:ch(.45,3.4,n),grit:H((n-.25)/.75,0,1),gritHz:ch(240,1500,n**2)},creatures:r===`none`?[]:t8(e,t),angel:r8(e)}}function t8(e,t){let n=e.creatures??(e.demon?[{...e.demon,name:t,held:!(e.demon.speed>.02)}]:[]),r=new Map,i=n.map(e=>{let t=fy(e.name),n=r.get(t)??0;return r.set(t,n+1),n8(e,t,`${t}#${n}`)});if(i.length<=6)return i;let a=new Set([...i].sort((e,t)=>Math.hypot(e.x,e.z)-Math.hypot(t.x,t.z)).slice(0,6));return i.filter(e=>a.has(e))}function n8(e,t,n){let r=uy[t],i=H(gb(e.metres,60),.3,60),a=H(gb(e.speed,0),0,8),o=e.enraged===!0,s=e.held===!0,c=H(a/2.6,0,1),l=r.gallop!==void 0&&(a>1.9||o&&a>1),u=H((5.2-i)/3.2,0,1);return{key:n,name:t,...fb(e.right,i),ears:pb(e.right),level:mb(i),tone:hb(i,e.right),room:H(.04+i*.012,.05,.22),held:s,step:!s&&a>.02?{every:(l?r.gallop.beat:r.step.beat)/(1+a)*(o?.65:1),jitter:l?r.gallop.jitter??.05:o?.2:r.step.jitter??ch(.5,.25,c),gain:ch(.75,1.3,c)*(o?1.15:1),rate:l?o?1.06:.98:.86+a*.08+(o?.18:0),gallop:l}:null,breath:r.breath&&u>0?{level:u,every:r.breath.every*(o?.54:1),rate:o?1.4:1,room:ch(.09,.015,u)}:null,idle:r.idle!==void 0&&(!s||r.idle.held===!0)}}function r8(e){let t=e.angel;if(!t)return{name:`lauviah`,closed:0,open:0};let n=_b(t.presence),r=_b(t.voice);return{name:a1(t.name),closed:n**1.4*(1-.3*r),open:n*r**1.2}}var i8=14;function a8(e,t,n){let r=ch(.12,.085,n)*(.88+.24*e.next()),i=ch(700,2300,n)*(.8+.4*e.next()),a=pg(e,t,r,[[0,240],[r*.3,i],[r,300]],[[0,0],[r*.22,1],[r*.45,.42],[r,0]],.8);return n<.3?a:q(a,X(e,t,.024,2700+1500*e.next(),.8,.003),t,r*.2,.55*n)}function*o8(e,t){let n=[];for(let r=0;r<i8;r++)n.push(a8(e,t,r/13)),r%5==4&&(yield);return t=>n[H(Math.round(t*13+2.4*(e.next()-.5)),0,13)]}function s8(e,t,n,r,i){return G(o_(e,t,n,r),t,`lowpass`,ch(1300,5200,i),.8)}var c8=2.85;function l8(e,t,n){let r=$(.09,t),i=n?1:.72,a=(n,a)=>{q(r,X(e,t,.006,3200*i,1.4),t,n,a),Y(r,t,n,[{f:1750*i,decay:.018,amp:.28},{f:4100*i,decay:.008,amp:.2}],a)};return a(.001,1),a(n?.017:.028,n?.6:.35),Q(r)}function*u8(e,t){let n=e=>1100+4200*(1-Math.exp(-e*.75))/(1-Math.exp(-3)),r=e=>U([[0,0],[.15,1],[3.6,.55],[4,0]],e),i=J(t,4,n,r);return yield,q(i,J(t,4,e=>n(e)*.5,e=>r(e)*(.5+.5*Math.sin(2*Math.PI*47*e))),t,0,.3),yield,q(i,G(W(e,i.length),t,`bandpass`,n,12),t,0,.25),yield,eg(gh([i],-30),t,.02,.1)}function d8(e,t){let n=.004,r=Float32Array.from({length:Math.ceil(e/n)+2},(e,r)=>t(r*n));return e=>{let t=e/n,i=Math.min(t|0,r.length-2);return r[i]+(r[i+1]-r[i])*(t-i)}}var f8=7.2;function*p8(e,t,n=1){let r=d8(12,e=>U([[0,0],[1.2,.07],[3,.2],[5,.45],[6.4,.75],[f8,1],[8.5,.92],[9.6,.4],[12,0]],e)),i=d8(12,e=>r(e)**1.4),a=d8(12,e=>r(e)**1.7),o=d8(12,e=>r(e)**2.2),s=[];for(let c=0;c<2;c++){let l=c?1:-1,u=$(12,t);for(let[e,r]of[[36.7,.32],[73.4,.3],[146.8,.25]])q(u,J(t,12,e*n+l*.11,i),t,0,r),yield;let d=$(12,t);for(let[i,a]of[[146.8,0],[220,.6],[293.7,1.3],[440,2],[587.3,2.7],[740,3.4],[880,4],[1174.7,4.6],[1480,5.2],[1760,5.8]]){let o=(1+l*.0028+(e.next()-.5)*.003)*n,s=4.3+e.next()*1.6;q(d,J(t,12,e=>i*o*(1-.055*Math.exp(-Math.max(0,e-a)*1.1))*(1+.004*Math.sin(2*Math.PI*s*e)),d8(12,e=>H((e-a)/1.6,0,1)*r(e)),`saw`),t,0,.2),yield}G(d,t,`lowpass`,e=>U([[0,500],[3,1500],[5.5,4200],[f8,9500],[8.5,8e3],[12,1800]],e),.8),q(u,d,t,0,1.7),yield;for(let[r,i]of[2349,2960,3520,4699,5920,7040].entries()){let o=.7+e.next()*2.4;q(u,J(t,12,i*n*(1+l*.0017*(r+1)),d8(12,e=>a(e)*(.55+.45*Math.sin(2*Math.PI*o*e+r)))),t,0,.085/(1+r*.25)),yield}for(let[e,[i,a,o]]of[[3.4,392,1.1],[4.5,523.3,1.5],[5.6,659.3,1.9]].entries()){let s=$(12,t),d=d8(12,e=>H((e-i)/1.2,0,1)*r(e));for(let[e,r]of[1,2.76,5.4].entries())q(s,J(t,12,a*n*r*(1+l*.0023),d),t,0,.5/(1+e*1.3)),yield;K(s,t,d8(12,t=>{let n=Math.max(0,t-i),r=o*n+.35*n*n;return .35+.65*Math.max(0,Math.sin(2*Math.PI*r+c*Math.PI*.7+e))**2})),q(u,s,t,0,.42),yield}let f=G(W(e,V(12,t)),t,`bandpass`,e=>U([[0,1400],[f8,6500],[12,3e3]],e),.7);yield,q(u,K(f,t,o),t,0,.5),yield,ph(u,2.6),s.push(u),yield}return s}var m8={"torch-on":{label:`Torch on`,level:-12,room:.03,make:(e,t)=>l8(e,t,!0)},"torch-off":{label:`Torch off`,level:-8,room:.03,make:(e,t)=>l8(e,t,!1)},stutter:{label:`Torch stutters`,level:-7,room:.04,variants:4,make:function(e,t,n){let r=[.28,.4,.55,.34][n%4],i=$(r,t),a=.002,o=!0;for(;a<r-.03;){let n=.012+e.next()*.07;if(o){let o=Math.min(n,r-a),s=J(t,o,100+e.next()*20,()=>1,`square`);G(s,t,`bandpass`,1400+e.next()*1800,1.2),q(i,K(s,t,e=>H(Math.min(e,o-e)/.002,0,1)),t,a,.5)}q(i,X(e,t,.004,2500+e.next()*4e3,2),t,a,1),a+=n,o=!o}return Q(i)}},shutter:{label:`Shutter`,level:-10,room:.05,make:function(e,t){let n=$(.2,t),r=(r,i,a)=>{q(n,X(e,t,.022,i,1.1),t,r,a),q(n,X(e,t,.006,6500,1.5),t,r,a*.7),Y(n,t,r,[{f:i*.62,decay:.028,amp:.3},{f:i*1.9,decay:.014,amp:.18}],a)};return r(.001,2100,1),q(n,X(e,t,.05,900,.8,.008),t,.012,.22),r(.078,1650,.85),Q(n)}},flash:{label:`Flash (then charging)`,level:-9,room:.14,sudden:{at:0,swell:.04,soft:.6},make:function(e,t){let n=$(.4,t);return q(n,X(e,t,.09,2600,.45),t,.001,1),q(n,X(e,t,.012,7e3,.7,3e-4,`highpass`),t,0,.9),q(n,Z(t,.14,420,120,.09,1.5),t,.001,.55),q(n,X(e,t,.3,8500,2.5,.01),t,.03,.1),Q(n)}},"flash-ready":{label:`Flash ready`,level:-15,room:0,make:function(e,t){let n=$(.16,t);return q(n,X(e,t,.004,4800,2),t,.001,.8),q(n,J(t,.11,5300,e=>lh(e,.006,.09)),t,.004,.5),Q(n)}},"flash-empty":{label:`Flash not ready`,level:-12,room:0,make:function(e,t){let n=$(.09,t);return q(n,X(e,t,.009,1300,1.2),t,.001,1),Y(n,t,.001,[{f:520,decay:.025,amp:.45}]),q(n,X(e,t,.005,1e3,1.2),t,.035,.45),Q(n)}},focus:{label:`Focus locks`,level:-21,room:0,make:function(e,t){let n=$(.12,t),r=()=>{let e=J(t,.032,2350,e=>H(Math.min(e,.032-e)/.006,0,1));return q(e,J(t,.032,4700,e=>H(Math.min(e,.032-e)/.006,0,1)),t,0,.12),e};return q(n,r(),t,.004),q(n,r(),t,.066),Q(n)}},zoom:{label:`Zoom`,level:-13,room:0,make:function(e,t){let n=$(.16,t);return q(n,G(J(t,.09,e=>330+e*1800,e=>lh(e,.02,.1),`saw`),t,`bandpass`,1500,1.5),t,.002,.6),q(n,X(e,t,.008,3e3,2),t,.095,.8),Q(n)}},"low-battery":{label:`Low battery`,level:-17,room:0,make:function(e,t){let n=$(.5,t),r=()=>{let e=J(t,.13,e=>1500-e*2600,e=>H(Math.min(e/.008,(.13-e)/.04),0,1));return q(e,J(t,.13,e=>(1500-e*2600)*2,e=>H(Math.min(e/.008,(.13-e)/.04),0,1)),t,0,.18),e};return q(n,r(),t,.005),q(n,r(),t,.22),Q(n)}},step:{label:`Your footstep`,level:-14,room:.3,variants:5,make:function(e,t){let n=$(.4,t);return q(n,Z(t,.16,170,80,.09,2.4),t,.001,.45),q(n,X(e,t,.07,520+e.next()*180,.9,.003),t,.001,1.1),q(n,X(e,t,.11,1900+e.next()*900,.8,.012),t,.02,.9),q(n,ug(e,t,.16,()=>500,e=>lh(e,.02,.13)),t,.035,.5),Q(G(n,t,`lowpass`,6500))}},door:{label:`Door closes behind you`,level:-8,room:.55,make:function(e,t){let n=$(2.2,t);q(n,lg(e,t,.5,[[0,58],[.25,74],[.5,46]],[{f:640,q:9,g:1},{f:1500,q:12,g:.4}],[[0,0],[.12,1],[.42,.6],[.5,0]],.5),t,0,.12);let r=.52;return q(n,Z(t,1.1,150,46,.8,2.6),t,r,1),q(n,X(e,t,.25,320,.6),t,r,1),q(n,X(e,t,.16,760,.8),t,r,1.5),q(n,X(e,t,.1,1350,1.1),t,r,1.4),Y(n,t,r,[{f:660,decay:.3,amp:.3},{f:1043,decay:.2,amp:.2}]),Y(n,t,r,[{f:388,decay:.45,amp:.3},{f:571,decay:.3,amp:.25},{f:917,decay:.2,amp:.2}]),Y(n,t,r,[{f:96,decay:1.1,amp:.35},{f:143,decay:.8,amp:.3},{f:231,decay:.55,amp:.2}]),Y(n,t,.595,dg(e,610,.45),.3),q(n,X(e,t,.02,2400,1),t,.595,.5),q(n,K(G(W(e,V(.9,t)),t,`bandpass`,3400,.6),t,e=>lh(e,.1,.8)),t,.62,.07),Q(n)}},strike:{label:`HE STRIKES`,level:-6,room:.3,sudden:{at:0,swell:.45},make:function(e,t){let n=$(1.7,t);q(n,Z(t,1.2,190,36,.9,3.5),t,0,1),q(n,X(e,t,.14,900,.3,5e-4),t,0,1.4),q(n,K(G(W(e,V(.3,t)),t,`bandpass`,e=>U([[0,7500],[.07,3200],[.3,700]],e),2.4),t,e=>lh(e,.012,.26)),t,0,2.4);let r=$(1,t);for(let[e,n]of[[466,1],[494,1.013],[698,.991],[1047,1.022]])q(r,J(t,1,t=>e*n*(1+.25*lh(t,.02,.4)-.3*t+.02*Math.sin(2*Math.PI*31*t)),e=>U([[0,0],[.012,1],[.35,.75],[1,0]],e),`saw`),t,0,.3);return ph(G(r,t,`bandpass`,1500,.55),3),q(n,r,t,.008,.75),q(n,ph(lg(e,t,1.3,[[0,98],[.2,80],[1.3,40]],[{f:520,q:4,g:1},{f:1100,q:5,g:.8},{f:2700,q:6,g:.5}],[[0,0],[.02,1],[.5,.7],[1.3,0]],.4),2),t,.01,.8),Y(n,t,.004,dg(e,830,1.1),.3),ph(n,1.5),Q(n)}},crack:{label:`Screen cracks`,level:-10,room:.04,sudden:{at:0,swell:.04},make:function(e,t){let n=$(.95,t),r=(r,i)=>{q(n,X(e,t,.008,2200,.6,2e-4,`highpass`),t,r,i);let a=[];for(let t=0;t<6;t++)a.push({f:2200+e.next()*7800,decay:.03+e.next()*.2,amp:.12+e.next()*.26});Y(n,t,r,a,i)};r(.001,1.3),q(n,Z(t,.12,380,130,.07,1.8),t,.001,.5);let i=.012;for(let t=0;t<11;t++)r(i,.95*Math.exp(-t*.12)),i+=.006+e.next()*.026;for(let t=0;t<9;t++)r(i+.03+e.next()*.45,.18+e.next()*.24);return q(n,X(e,t,.5,5200,.8,.004),t,.002,.2),ph(n,1.6),Q(n)}},"phone-dies":{label:`Phone dies`,level:-14,room:0,make:function(e,t){let n=$(2.3,t),r=e=>U([[0,1250],[.25,900],[1,430],[1.6,150],[1.95,45]],e),i=e=>U([[0,1],[.9,.8],[1.5,.5],[1.95,0]],e),a=J(t,2,r,i);q(a,J(t,2,e=>r(e)*1.504,i,`square`),t,0,.16);let o=.35;for(;o<1.95;){let n=.008+e.next()*.05*o,r=V(o,t);for(let e=r;e<Math.min(a.length,r+V(n,t));e++)a[e]*=.06;o+=n+.03+e.next()*.16}return q(n,G(a,t,`lowpass`,e=>U([[0,5e3],[1.9,500]],e)),t,.002,.8),q(n,X(e,t,.03,1800,.6),t,0,1),q(n,X(e,t,.012,700,1),t,2.04,.3),Q(n)}},sword:{label:`Sword lifted`,level:-9,room:.45,his:!0,make:function(e,t){let n=$(1.7,t),r=G(W(e,V(.55,t)),t,`bandpass`,e=>U([[0,2100],[.55,4800]],e),7);return K(r,t,e=>U([[0,0],[.08,.6],[.4,1],[.55,0]],e)*(.6+.4*Math.sin(2*Math.PI*63*e))),q(n,r,t,0,1.6),q(n,ug(e,t,.5,()=>700,e=>U([[0,0],[.1,1],[.5,0]],e)),t,0,.3),Y(n,t,.42,dg(e,920,1.4),.42),Y(n,t,.42,[{f:927,decay:1.4,amp:.2}]),Q(n)}},hiss:{label:`Hiss`,level:-10,room:.2,his:!0,outlives:!0,variants:2,make:function(e,t,n){let r=n%2?.95:1.25,i=[[0,0],[.09,1],[.35,.72],[r*.7,.55],[r,0]],a=W(e,V(r,t)),o=G(a.slice(),t,`bandpass`,e=>U([[0,7600],[r,5200]],e),1.7);return q(o,G(a.slice(),t,`bandpass`,2900,3),t,0,.45),q(o,G(a,t,`bandpass`,1250,5),t,0,.3),K(o,t,e=>U(i,e)*(.82+.18*Math.sin(2*Math.PI*(23+6*e)*e))),Q(o)}},roar:{label:`Roar`,level:-7.5,room:.5,his:!0,outlives:!0,sudden:{at:0,swell:.5},make:function(e,t){let n=$(2.3,t);return q(n,ph(lg(e,t,2.2,[[0,46],[.35,74],[.9,66],[2.2,34]],[{f:e=>U([[0,330],[.4,640],[2.2,300]],e),q:4,g:1},{f:e=>U([[0,800],[.4,1150],[2.2,700]],e),q:5,g:.7},{f:2500,q:5,g:.3}],[[0,0],[.18,1],[1.1,.85],[2.2,0]],.45),2.6),t,0,1),q(n,K(J(t,2.2,e=>U([[0,40],[.4,62],[2.2,30]],e),()=>1),t,e=>U([[0,0],[.3,1],[2.2,0]],e)),t,0,.35),q(n,K(G(W(e,V(2.1,t)),t,`bandpass`,3600,.9),t,e=>U([[0,0],[.2,1],[1.2,.5],[2.1,0]],e)),t,.05,.3),Q(n)}},recoil:{label:`He recoils from the flash`,level:-6,room:.45,his:!0,make:function(e,t){let n=$(1.4,t);q(n,ph(lg(e,t,.85,[[0,130],[.09,250],[.3,190],[.85,70]],[{f:900,q:3,g:1},{f:e=>U([[0,1800],[.15,2900],[.85,1500]],e),q:4,g:.9}],[[0,0],[.025,1],[.35,.7],[.85,0]],.35),2),t,0,.9),q(n,K(G(W(e,V(.7,t)),t,`bandpass`,6200,1.3),t,e=>lh(e,.02,.65)),t,0,.8);for(let[r,i]of[[.16,.8],[.45,.55],[.72,.3]])q(n,Z(t,.35,120,48,.22,2),t,r,i),q(n,ug(e,t,.3,()=>520,e=>lh(e,.03,.26)),t,r,i*.6);return Q(n)}},bite:{label:`Viper bites`,level:-6,room:.15,his:!0,sudden:{at:.155,swell:.04},make:function(e,t){let n=$(.62,t);q(n,K(G(W(e,V(.16,t)),t,`bandpass`,5600,1.1),t,e=>U([[0,0],[.09,1],[.16,.4]],e)),t,0,.8);let r=(r,i)=>{q(n,X(e,t,.018,2600,.8),t,r,i*1.2),q(n,Z(t,.15,330,90,.1,2.4),t,r,i),Y(n,t,r,[{f:1240,decay:.03,amp:.4},{f:870,decay:.045,amp:.3}],i)};return r(.155,1),r(.2,.6),q(n,ug(e,t,.22,()=>900,e=>lh(e,.01,.18)),t,.17,.7),q(n,X(e,t,.14,900,2,.02),t,.21,.4),Q(n)}},likeness:{label:`Likeness taken`,level:-7,room:.4,make:function(e,t){let n=$(3,t);return Y(n,t,.004,[{f:110,decay:2.6,amp:.9},{f:220.7,decay:2.2,amp:.6},{f:264,decay:1.7,amp:.35},{f:330.9,decay:1.6,amp:.45},{f:443,decay:1.5,amp:.55},{f:661,decay:1.2,amp:.45},{f:887,decay:.8,amp:.3},{f:1193,decay:.5,amp:.18}],.55),q(n,X(e,t,.04,1500,.5),t,0,.9),q(n,K(G(W(e,V(1.6,t)),t,`bandpass`,e=>U([[0,2200],[1.6,6800]],e),1.4),t,e=>U([[0,0],[.08,1],[.5,.45],[1.6,0]],e)),t,0,.35),q(n,ug(e,t,1.4,e=>130-e*80,e=>U([[0,1],[1.4,0]],e)),t,.03,.35),Q(n)}},apparition:{label:`Apparition`,level:-2,room:.35,sudden:{at:1.5,swell:.6,soft:.2},make:function*(e,t){let n=1.5,r=[];for(let i=0;i<2;i++){let a=$(5.6,t);q(a,K(G(W(e,V(n,t)),t,`bandpass`,e=>U([[0,250],[n,3800]],e),1.6),t,e=>(e/n)**3),t,0,.55),q(a,Z(t,2.6,130,34,2.2,3),t,n,.75),q(a,X(e,t,.3,500,.4),t,n,.9),yield;let o=$(4.1,t);for(let n of[55,58.6,82.4,110.9,156,233.5,331,467]){let r=1+(i?.004:-.004)+(e.next()-.5)*.006;q(o,J(t,4.1,e=>n*r*(1-.012*e),e=>U([[0,0],[.03,1],[1.2,.6],[4.1,0]],e),`saw`),t,0,.2),yield}G(o,t,`lowpass`,e=>U([[0,4800],[.6,2400],[4,600]],e),1.1),yield,q(a,ph(o,1.8),t,n,.75);let s=$(4.1,t);for(let e of[392,415.3,587.3,880,1244.5]){let n=1+(i?.005:-.005);q(s,J(t,4.1,t=>e*n*(1-.025*t+.006*Math.sin(2*Math.PI*11*t)),e=>U([[0,0],[.015,1],[.9,.75],[2.6,0]],e),`saw`),t,0,.25),yield}G(s,t,`bandpass`,1300,.5),q(a,ph(s,3.2),t,n,1.15),yield,Y(a,t,n,dg(e,i?389:372,3.2),.5),q(a,X(e,t,.12,1500,.7),t,n,.9),ph(a,1.7),r.push(a)}return r}},whisper:{label:`Whisper behind your ear`,level:-6,room:0,outlives:!0,make:function(e,t){let n=2.25,r=$(n,t),i=[[720,1150],[520,1850],[330,2250],[500,900],[360,780],[610,1450]],a=[1,.6,.8,.5,1,.55,.9,.7,.45],o=.03;for(let n=0;n<a.length&&o<2;n++){let s=.1+e.next()*.1+(n===a.length-1?.12:0),[c,l]=i[e.int(i.length)],[u,d]=i[e.int(i.length)],f=e.next();f<.3?q(r,X(e,t,.07+e.next()*.05,5200+e.next()*1800,1.8,.025),t,o,.22):f<.55?q(r,X(e,t,.014,1800+e.next()*2200,1.2),t,o+.02,.5):f<.7&&q(r,X(e,t,.06,2600,2.5,.02),t,o,.2);let p=o+(f<.7?.05:0),m=dh(e,V(s,t)),h=$(s,t);q(h,G(m.slice(),t,`bandpass`,e=>ch(c,u,e/s),6),t,0,1),q(h,G(m.slice(),t,`bandpass`,e=>ch(l,d,e/s),9),t,0,.9),q(h,G(m,t,`bandpass`,2950,8),t,0,.5),K(h,t,e=>Math.sin(Math.PI*H(e/s,0,1))**.8),q(r,h,t,p,a[n]*2.6),o=p+s+(e.next()<.18?.1:.012)}G(r,t,`highpass`,220);let s=r,c=$(n,t);return q(c,G(r.slice(),t,`lowpass`,1800),t,65e-5,.3),[c,s]}},notch:{label:`Wheel turns one notch`,level:-6,room:.45,make:function(e,t){let n=$(1.6,t),r=G(uh(e,V(.42,t)),t,`bandpass`,380,1.1);return q(r,ug(e,t,.42,()=>240,()=>.7),t,0,.8),q(n,K(r,t,e=>U([[0,0],[.06,.6],[.36,1],[.42,0]],e)),t,0,1.4),q(n,Z(t,.5,190,70,.35,2.4),t,.42,.9),q(n,X(e,t,.05,1500,.9),t,.42,1.5),q(n,X(e,t,.12,640,2),t,.42,1.2),Y(n,t,.42,[{f:196,decay:1.1,amp:.25},{f:494,decay:.9,amp:.35},{f:788,decay:.6,amp:.25},{f:1297,decay:.3,amp:.15}]),Q(n)}},right:{label:`Right answer`,level:-12,room:.4,make:function(e,t){let n=$(2.6,t),r=e=>[{f:e,decay:2.2,amp:.8},{f:e*1.002,decay:2,amp:.4},{f:e*2.76,decay:.7,amp:.18},{f:e*5.4,decay:.25,amp:.06}];return Y(n,t,.004,r(294),.6),Y(n,t,.19,r(441.5),.5),Q(n)}},wrong:{label:`Wrong answer`,level:-9,room:.3,make:function(e,t){let n=$(1.6,t);q(n,Z(t,.6,180,58,.4,2.2),t,.001,1),q(n,X(e,t,.07,620,1.4),t,.001,1.6),Y(n,t,.001,[{f:415,decay:.3,amp:.45},{f:622,decay:.2,amp:.3}]);for(let e of[146.8,155.6])q(n,G(ph(J(t,1.5,t=>e*(1-.055*t),e=>U([[0,0],[.06,1],[.5,.6],[1.5,0]],e),`saw`),2),t,`lowpass`,1700),t,.02,.3);return Q(n)}},binding:{label:`The binding`,level:-7,room:.45,make:function*(e,t){let n=[],r=[1.3,2.35,3.4],i=4.35;for(let a=0;a<2;a++){let o=$(6.4,t);for(let[n,i]of r.entries()){let r=G(uh(e,V(.75,t)),t,`bandpass`,300+n*90,1.2);q(r,ug(e,t,.75,()=>180+n*60,()=>.6),t,0,.35),q(o,K(r,t,e=>U([[0,0],[.55,1],[.75,0]],e)),t,i-.72,.75),q(o,Z(t,.55,210,68,.4,2.4),t,i,.65+n*.1),q(o,X(e,t,.05,1700,.8),t,i,1.1),Y(o,t,i,[{f:196*[1,1.26,1.5][n],decay:2.4,amp:.2},{f:494*[1,1.26,1.5][n],decay:1.8,amp:.35}]),Y(o,t,i,dg(e,660*[1,1.26,1.5][n],.7),.22),yield}let s=$(i,t);for(let e of[147,220.6,294.4,370,554.4,741]){let n=1+(a?.003:-.003);q(s,J(t,i,t=>e*n*(1+.004*Math.sin(2*Math.PI*(4.7+a*.6)*t)),e=>(e/i)**2.4),t,0,.11),yield}q(s,K(G(W(e,V(i,t)),t,`bandpass`,e=>500+e*e*260,2),t,e=>(e/i)**3),t,0,.25),q(o,s,t,0,.9),yield,q(o,Z(t,2,160,36,1.7,3),t,i,1),q(o,X(e,t,.25,800,.35),t,i,.9),Y(o,t,i,[{f:147*(1+a*.002),decay:2.6,amp:.3},{f:220.5,decay:2.3,amp:.25},{f:294*(1-a*.002),decay:2,amp:.3},{f:441,decay:1.8,amp:.35},{f:882,decay:1.4,amp:.28},{f:1323,decay:.9,amp:.14}]),n.push(o)}return n}},card:{label:`Card written`,level:-14,room:.22,make:function(e,t){let n=$(1.3,t);return q(n,K(G(W(e,V(.22,t)),t,`bandpass`,e=>2200+e*7e3,.8),t,e=>U([[0,0],[.12,1],[.22,0]],e)),t,0,.5),q(n,X(e,t,.04,700,.9),t,.21,.9),q(n,Z(t,.18,220,110,.1,1.5),t,.21,.4),Y(n,t,.26,[{f:1174.7,decay:1,amp:.16},{f:1760,decay:.8,amp:.09}]),Q(n)}},arrival:{label:`The angel arrives`,level:-2,room:.3,rate:24e3,make:(e,t)=>p8(e,t)},"bow-draw":{label:`A bow is drawn (1.5 s)`,level:-9,room:.25,his:!0,make:(e,t)=>Q(f2(e,t))},arrow:{label:`An arrow goes by`,level:-9,room:.2,make:(e,t)=>Q(p2(e,t))},"arrow-hit":{label:`An arrow hits`,level:-5,room:.2,sudden:{at:.09,swell:.04},make:(e,t)=>Q(m2(e,t))},procession:{label:`Trumpets and cymbals`,level:-8,room:.45,his:!0,make:function(e,t){let n=$(2.8,t),r=(r,i,a,o)=>{for(let s of[1,1.5])q(n,hg(e,t,i,[[0,a*s*.96],[.05,a*s]],[[0,0],[.035,1],[i*.75,.85],[i,0]],3200),t,r,o)};r(.02,.26,293.7,.8),r(.34,.26,293.7,.8),r(.66,.7,392,1),r(1.45,1.1,349.2,.9);for(let[r,i]of[[.02,1],[.66,1],[1.45,.9],[2.1,.5]])q(n,_g(e,t,70),t,r,i);return q(n,gg(e,t,1.1),t,.66,.7),q(n,gg(e,t,1.3),t,1.45,.6),Q(n)}},chaff:{label:`A false king falls to chaff`,level:-9,room:.15,his:!0,make:function(e,t){let n=$(1.4,t);return q(n,pg(e,t,.3,[[0,500],[.3,1900]],[[0,0],[.05,1],[.3,0]],.9),t,0,1),q(n,G(ug(e,t,1.3,e=>1600*Math.exp(-e*2.2)+60,e=>U([[0,0],[.04,1],[.5,.5],[1.3,0]],e)),t,`bandpass`,3600,.6),t,.02,2.2),q(n,Z(t,.2,130,65,.12,1.6),t,.12,.35),Q(n)}},crows:{label:`He bursts apart into crows`,level:-8,room:.2,his:!0,make:function*(e,t){let n=1.5,r=$(n,t),i=yield*o8(e,t);q(r,Z(t,.2,150,62,.12,1.6),t,.004,.4),q(r,pg(e,t,.24,[[0,300],[.06,1500],[.24,420]],[[0,0],[.03,1],[.24,0]],.7),t,0,.8),yield;for(let a=0;a<26;a++){let o=a<5?1:.32+.2*e.next(),s=1/(5.6+2.6*e.next()),c=.6+.75*e.next();for(let l=a<5?.02+.05*a:.3*e.next();l<c;l+=s*(.95+.1*e.next())){let e=1-l/n;q(r,i(.95*e),t,l,o*e**1.2)}}G(r,t,`lowpass`,e=>9500-7800*H((e-.35)/.9,0,1)),yield;for(let n of[.42,.6,.83])q(r,pg(e,t,.18,[[0,500],[.08,2900],[.18,600]],[[0,0],[.08,1],[.18,0]],.9),t,n+.03*e.next(),.8);yield;for(let[n,i,a,o]of[[.07,.34,188,1],[.47,.3,150,.6],[.98,.34,170,.25]])q(r,s8(e,t,i,a,o),t,n,ch(.2,.8,o)),yield;return Q(r)}},gather:{label:`Crows come together (3 s)`,level:-9,room:.2,his:!0,make:function*(e,t){let n=$(3,t),r=yield*o8(e,t);for(let i=0;i<34;i++){let a=i<6?1:.4+.3*e.next();for(let o=i<6?.03+.42*i:c8*(.25+.7*e.next());o<2.79;){let i=o/c8;q(n,r(.15+.85*i**1.6),t,o,a*ch(.36,1,i**2.2)),o+=ch(.23,.125,i)*(.94+.12*e.next())}}G(n,t,`lowpass`,e=>1700+7800*(e/c8)**2),yield,q(n,K(G(dh(e,V(c8,t)),t,`bandpass`,e=>300+1e3*(e/c8)**2.5,.8),t,e=>(e/c8)**1.5),t,0,1.2),yield,K(n,t,e=>1-.5*(.5+.5*Math.cos(2*Math.PI*(.8*e+.42*e*e)))*(1-(e/c8)**4));for(let[r,i,a,o]of[[.42,.4,142,0],[1.38,.36,164,.4]])q(n,s8(e,t,i,a,o),t,r,ch(.09,.6,o));return yield,q(n,K(X(e,t,.07,1100,.6,.014),t,e=>lh(e,.014,.06)),t,2.8000000000000003,1.3),K(n,t,e=>H((c8-e)/.012,0,1)),Q(n)}},"breath-on-lens":{label:`Breath on the lens`,level:-10,room:0,make:function(e,t){let n=1.7,r=$(n,t),i=e=>U([[0,0],[.35,1],[.9,.7],[1.6,0]],e),a=dh(e,V(n,t));for(let[e,n,i]of[[520,1.4,1],[1150,2,.7],[2900,1.2,.45],[6200,1,.25]])q(r,G(a.slice(),t,`bandpass`,e,n),t,0,i);return K(r,t,i),q(r,X(e,t,.006,2400,2),t,.02,.12),Q(r)}},vision:{label:`A vision breaks the picture`,level:-9,room:.3,make:function(e,t){let n=$(1.8,t),r=e=>e<.9?(e/.9)**3:0;for(let e of[392,587.3,1046.5,1568])q(n,J(t,.9,t=>e*(.94+t/.9*.06),r),t,0,.3);q(n,K(G(W(e,V(.9,t)),t,`bandpass`,e=>600+e/.9*5e3,1.5),t,r),t,0,.6);for(let r=0;r<9;r++)q(n,X(e,t,.012,2e3+e.next()*5e3,2),t,.9+r*.022+e.next()*.01,.9-r*.07);return Y(n,t,.9,[{f:1568,decay:.9,amp:.25},{f:2093,decay:.7,amp:.18},{f:3951,decay:.4,amp:.1}]),Q(n)}},"light-sinks":{label:`The glow sinks`,level:-12,room:.3,make:function(e,t){let n=$(1.6,t),r=e=>U([[0,0],[.05,1],[.7,.7],[1.5,0]],e);for(let[e,i]of[[392,.5],[587.3,.3],[196,.6]])q(n,J(t,1.5,t=>e*(1-t/1.5*.34),r),t,0,i);return q(n,K(G(W(e,V(1.4,t)),t,`lowpass`,e=>2600-1700*e,1.2),t,r),t,0,.35),Q(n)}},carried:{label:`He carries you off`,level:-9.5,room:0,sudden:{at:.3,swell:.2,soft:.5},make:function(e,t){let n=.62,r=[.004,.096,.17,.25,.314,.376,.432,.482,.53,.574],i=[];for(let a=0;a<2;a++){let o=$(.74,t),s=e=>{let t=H(e/n,0,1);return .2+.8*(a?t:1-t)};for(let i of r)c_(o,e,t,i,(.45+1.1*Math.sin(Math.PI*H(i/n,0,1)*.85+.1))*s(i));q(o,K(pg(e,t,n,[[0,320],[.45,2500],[n,1600]],[[0,0],[.12,.35],[.45,1],[n,.85]],.8),t,s),t,0,2.6),q(o,K(G(uh(e,V(n,t)),t,`lowpass`,260),t,e=>e/n*s(e)),t,0,1.2),ph(o,1.7),K(o,t,e=>e<n?1:H(1-(e-n)/.012,0,1)),i.push(o)}return i}}};function*h8(e,t,n=0,r=`sound`,i){let a=m8[e],o=new I(r).fork(i?`${e}@${i}/${n}`:`${e}/${n}`),s=i&&Object.hasOwn(u3,i)&&my.includes(e)?u3[i]:null,c=s?s[e](o,t):i&&e===`arrival`?p8(o,t,i1[a1(i)].arrival):a.make(o,t,n),l=Array.isArray(c)?c:yield*c;yield;for(let e of l)_h(e,t);return eg(l,t,5e-4,.02),gh(l,a.level),s?t_(l,t,hy[e]):l}hh(-.9);var g8=.15,_8=2.2,ex=.4,tx={whisper:{to:.35,seconds:2},stutter:{to:.45,seconds:.35},"flash-ready":{to:.7,seconds:.2},"breath-on-lens":{to:.4,seconds:1.4},vision:{to:.5,seconds:1.3},carried:{to:.03,seconds:.95}},nx=1.05,rx=new Set([`arrival`,`apparition`]),ix=new Set([`torch-on`,`door`,`apparition`,`shutter`,`step`]),ax={sitri:[`fair`],paimon:[`trumpeter`,`cymbals`,`banner`,`drummer`],barbatos:[`king`,`hare`,`hound`,`crow`,`stag`]},ox=4,sx=class{param;context;last;constructor(e,t,n){this.param=e,this.context=t,this.last=n,e.value=n}to(e,t){Number.isFinite(e)&&(Math.abs(e-this.last)<=.002*Math.max(.05,Math.abs(e))||(this.last=e,this.param.setTargetAtTime(e,this.context.currentTime,t)))}forget(){this.last=NaN}},cx=class{context;seed;rng;library;lastPlayed=new Map;shots=new Set;lastTake=new Map;playing=new Set;world;ducker;fx;voice;device;out;send;walls;places=new Map;halls=new Map;choirs=new Map;bodies=new Map;droneLoops=new Map;drone=null;scene={place:`none`,danger:0,angel:null};chapter={};demon=`botis`;hallName=`crypt`;whine=null;dead=null;lastStrike=-10;snort=null;volume=1;sudden=1;asleep=!1;constructor(e,t=`sound`){this.context=e,this.seed=t,this.rng=new I(t).fork(`when`);let n=e,r=n.createDynamicsCompressor();r.threshold.value=-8,r.knee.value=4,r.ratio.value=16,r.attack.value=.002,r.release.value=.22;let i=this.gain(.8),a=n.createWaveShaper();a.curve=dx(),this.out=this.gain(1),r.connect(i).connect(a).connect(this.out).connect(n.destination),this.ducker=this.gain(1,r),this.world=this.gain(1,this.ducker),this.fx=this.gain(1,r),this.voice=this.gain(1,r),this.device=this.gain(1,r),this.send=this.gain(1),this.walls=n.createBiquadFilter(),this.walls.type=`highpass`,this.walls.frequency.value=280,this.walls.Q.value=.6,this.send.connect(this.walls),this.library=new d3(n)}queueFirst(){for(let e of[`torch-on`,`torch-off`,`shutter`,`flash`,`focus`,`flash-ready`,`flash-empty`,`zoom`,`step`,`stutter`])this.wantShot(e);if(this.library.want(`whine`,()=>this.whineJob()),!(this.chapter.demon!==void 0||this.chapter.places)){this.wantHall(`crypt`),this.wantPlace(`crypt`),this.wantHall(`tower`),this.wantPlace(`tower`),this.wantAngel(`lauviah`),this.wantShot(`arrival`),this.library.want(`grit`,()=>p1(this.seed)),this.wantDemon(`botis`);for(let e of Object.keys(m8))this.wantShot(e)}}prepare(e){return this.queueFirst(),this.library.work(e)}prepareNow(e={},t){this.expect(e),this.queueFirst(),this.library.allNow(t)}jobs(){return this.queueFirst(),this.library.line()}bytes(){return this.library.bytes()}expect(e){let t=this.chapter.demon!==void 0&&e.demon!==void 0&&fy(e.demon)!==fy(this.chapter.demon);this.chapter={...this.chapter,...e},t&&this.forget();for(let t of e.places??[]){let e=ub(t);e&&(this.wantHall(e.hall),this.wantPlace(Object.hasOwn(lb,t)?t:`crypt`))}if(e.angel!==void 0&&this.wantAngel(a1(e.angel)),e.demon!==void 0){this.demon=fy(e.demon),this.library.want(`grit`,()=>p1(this.seed)),this.wantDemon(this.demon);for(let e of Object.keys(m8))this.wantShot(e,this.demon,a1(this.chapter.angel))}}forget(){let e=fy(this.chapter.demon??`botis`),t=new Set([e,...ax[e]??[]]),n=a1(this.chapter.angel),r=(this.chapter.places??[]).filter(e=>Object.hasOwn(lb,e)).map(e=>lb[e]),i=new Set;for(let e of r){i.add(`hall/${e.hall}`);for(let t of e.loops)i.add(`loop/${t.id}`);for(let t of e.events)for(let e=0;e<t.takes;e++)i.add(`event/${t.id}/${e}`)}this.library.drop(a=>{let[o,s]=a.split(`/`);if(o===`body`)return!t.has(s);if(o===`angel`)return s!==n;if(o===`hall`||o===`loop`||o===`event`)return r.length>0&&!i.has(a);let c=o.split(`@`)[1];return c!==void 0&&c!==e&&c!==n})}wantDemon(e){for(let t of[e,...ax[e]??[]])this.wantBody(t)}wantBody(e){let t=uy[e];for(let n of[`step`,`gallop`,`breath`,`idle`,`caught`])for(let r=0;r<(t[n]?.takes??0);r++)this.library.want(`body/${e}/${n}/${r}`,()=>lx(()=>py(this.seed,e,n,r)))}partBuffer(e,t,n){return this.library.now(`body/${e}/${t}/${n}`,()=>lx(()=>py(this.seed,e,t,n)))}wantHall(e){this.library.want(`hall/${e}`,()=>h3[e].make(this.seed,this.context.sampleRate))}wantPlace(e){let t=lb[e];for(let e of t.loops)this.library.want(`loop/${e.id}`,()=>e.make(this.seed));for(let e of t.events)for(let t=0;t<e.takes;t++)this.library.want(`event/${e.id}/${t}`,()=>lx(()=>db(this.seed,e,t)))}wantAngel(e){for(let t of[!1,!0])this.library.want(`angel/${e}/${t?`open`:`closed`}`,()=>o1(this.seed,t,32e3,e))}shotName(e,t,n){return t!==`botis`&&Object.hasOwn(u3,t)&&my.includes(e)?{name:`${e}@${t}`,who:t}:e===`arrival`&&n!==`lauviah`?{name:`${e}@${n}`,who:n}:{name:e}}wantShot(e,t=`botis`,n=`lauviah`){let{name:r,who:i}=this.shotName(e,t,n),a=i?1:m8[e].variants??1;for(let t=0;t<a;t++)this.library.want(`${r}/${t}`,()=>this.shotMade(e,t,i))}*shotMade(e,t,n){let r=m8[e].rate??this.context.sampleRate;return{clip:yield*h8(e,r,t,this.seed,n),sr:r}}*whineJob(){let e=this.context.sampleRate;return{clip:yield*u8(new I(this.seed).fork(`whine`),e),sr:e}}loop(e,t,n,r=!1){if(e.has(t))return;let i=this.library.get(t);if(!i)return;let a=this.context.createBufferSource();a.buffer=i,a.loop=!0,a.connect(n),a.start(0,r?0:this.rng.next()*i.duration),e.set(t,a)}set(e){let t=this.context.currentTime,n=e.place!==this.scene.place;this.scene=e,this.dead&&n&&t>this.dead.at+_8&&this.revive();let r=e8(e,this.demon),i=r.creatures.find(e=>Object.hasOwn(u3,e.name)||e.name===`botis`);i&&(this.demon=i.name),this.setPlace(r,t),this.setHall(r,t),this.setChoirs(r,t),this.setDrone(r),this.setBodies(r,t)}setPlace(e,t){if(e.place!==`none`&&!this.places.has(e.place)){let t=this.gain(0,this.world);this.places.set(e.place,{name:e.place,sound:lb[e.place],input:t,dial:new sx(t.gain,this.context,0),loops:new Map,next:new Map,left:null}),this.wantPlace(e.place)}for(let n of this.places.values()){let r=n.name===e.place;if(n.dial.to(+!!r,n.name===`crypt`?.5:.8),!r){if(n.next.clear(),(n.left??=t)<t-ox){for(let e of n.loops.values())e.stop();n.input.disconnect(),this.places.delete(n.name)}}else{n.left=null;for(let{id:e,gain:t}of n.sound.loops)!n.loops.has(`loop/${e}`)&&this.library.get(`loop/${e}`)&&this.loop(n.loops,`loop/${e}`,t===1?n.input:this.gain(t,n.input));this.setEvents(n,t)}}}setEvents(e,t){let n=ch(1,.55,H(Number.isFinite(this.scene.danger)?this.scene.danger:0,0,1));for(let r of e.sound.events){let i=r.id===`crypt-drip`||r.id===`drip`,a=e.next.get(r.id);if(a===void 0){e.next.set(r.id,t+this.rng.range(.5,r.every[1]));continue}if(a>t+g8)continue;let o=Math.max(a,t),s=this.another(`event/${r.id}`,r.takes),c=this.library.now(`event/${r.id}/${s}`,()=>lx(()=>db(this.seed,r,s))),l=this.context.createStereoPanner();l.pan.value=this.rng.range(-.85,.85);let u=this.gain(n*this.rng.range(r.level[0],r.level[1]),l);l.connect(e.input),u.connect(this.gain(r.send,this.send)),this.source(c,u,o,1,i?this.rng.range(.85,1.2):this.rng.range(.94,1.06)),e.next.set(r.id,o+this.rng.range(r.every[0],r.every[1]))}}setHall(e,t){let n=e.place===`none`?this.hallName:lb[e.place].hall;if(!this.halls.has(n)){this.wantHall(n);let e=this.library.get(`hall/${n}`);e&&this.raiseHall(n,e,0)}this.halls.has(n)&&(this.hallName=n);for(let[e,n]of this.halls){let r=e===this.hallName;if(n.dial.to(+!!r,.12),r)n.left=null;else if((n.left??=t)<t-ox-3){for(let e of n.nodes)e.disconnect();this.halls.delete(e)}}}raiseHall(e,t,n){let r=this.gain(n),i=this.context.createConvolver();i.normalize=!1,i.buffer=t;let a=this.gain(h3[e].wet,this.world);this.walls.connect(r).connect(i).connect(a),this.halls.set(e,{dial:new sx(r.gain,this.context,n),nodes:[r,i,a],left:null})}hallNow(){if(this.halls.size>0)return;let e=this.hallName;this.raiseHall(e,this.library.now(`hall/${e}`,()=>h3[e].make(this.seed,this.context.sampleRate)),1)}setChoirs({angel:e},t){let n=e.closed>0||e.open>0;if(n&&!this.choirs.has(e.name)){let t=this.gain(0,this.world),n=this.gain(0,this.world),r=[this.gain(.35,this.send),this.gain(.45,this.send)];t.connect(r[0]),n.connect(r[1]),this.choirs.set(e.name,{closed:{input:t,dial:new sx(t.gain,this.context,0)},open:{input:n,dial:new sx(n.gain,this.context,0)},loops:new Map,nodes:[t,n,...r],left:null}),this.wantAngel(e.name)}for(let[r,i]of this.choirs){let a=n&&r===e.name;if(i.closed.dial.to(a?e.closed*.55:0,.25),i.open.dial.to(a?e.open*.75:0,.09),a)i.left=null,this.loop(i.loops,`angel/${r}/closed`,i.closed.input,!0),this.loop(i.loops,`angel/${r}/open`,i.open.input,!0);else if((i.left??=t)<t-ox){for(let e of i.loops.values())e.stop();for(let e of i.nodes)e.disconnect();this.choirs.delete(r)}}}droneNodes(){if(this.drone)return this.drone;let e=this.context,t=this.gain(0,this.world),n=this.gain(.9,t),r=e.createBiquadFilter();r.type=`lowpass`,r.frequency.value=110,r.Q.value=2.5,r.connect(n);let i=(t,n,i)=>{let a=e.createOscillator();return a.type=t,a.frequency.value=n,a.connect(this.gain(i,r)),a.start(),a};i(`sawtooth`,41.2,.34);let a=i(`sawtooth`,41.65,.34);i(`triangle`,61.9,.3);let o=i(`sawtooth`,123.9,.13),s=this.gain(.1,n.gain),c=e.createOscillator();c.frequency.value=.55,c.connect(s),c.start();let l=e.createBiquadFilter();l.type=`bandpass`,l.frequency.value=240,l.Q.value=3.5;let u=this.gain(0,n);l.connect(u);let d=this.gain(1,l),f=this.gain(0,n),p=e.createBiquadFilter();p.type=`bandpass`,p.frequency.value=900,p.Q.value=.8,p.connect(f);for(let[t,n]of[[`sawtooth`,311.3],[`sawtooth`,330.1],[`triangle`,622.9]]){let r=e.createOscillator();r.type=t,r.frequency.value=n,r.connect(p),r.start()}return this.drone={level:new sx(t.gain,e,0),cutoff:new sx(r.frequency,e,110),throb:new sx(c.frequency,e,.55),depth:new sx(s.gain,e,.1),base:new sx(n.gain,e,.9),grit:new sx(u.gain,e,0),strain:new sx(f.gain,e,0),gritHz:new sx(l.frequency,e,240),low:new sx(a.frequency,e,41.65),high:new sx(o.frequency,e,123.9),input:d},this.drone}setDrone({drone:e}){if(!this.drone&&e.level===0)return;let t=this.droneNodes();this.loop(this.droneLoops,`grit`,t.input),t.level.to(e.level*.32,e.level===0?.25:.4),t.cutoff.to(e.cutoff,.6),t.throb.to(e.throb,.5),t.depth.to(e.depth,.5),t.base.to(1-e.depth,.5),t.grit.to(e.grit*1.6,.5),t.strain.to(e.grit**2*.16,.8),t.gritHz.to(e.gritHz,.6),t.low.to(41.2+e.spread,.6),t.high.to(123.6+e.spread*2.4,.6)}body(e){let t=this.bodies.get(e.key);if(t)return t;let n=this.context,r=this.panner(e.x,e.z),i=this.ears(r,this.world),a=this.gain(0),o=n.createBiquadFilter();o.type=`lowpass`,o.Q.value=.5,o.frequency.value=e.tone;let s=this.gain(0);a.connect(o).connect(s).connect(r);let c=this.gain(e.room,this.send);s.connect(c);let l=this.gain(0);l.connect(r);let u=this.gain(.03,this.send);return l.connect(u),t={name:e.name,panner:r,x:r.positionX?new sx(r.positionX,n,e.x):null,z:r.positionZ?new sx(r.positionZ,n,e.z):null,ears:{left:new sx(i.left.gain,n,1),right:new sx(i.right.gain,n,1)},gate:new sx(a.gain,n,0),gateIn:a,toneIn:o,tone:new sx(o.frequency,n,e.tone),level:new sx(s.gain,n,0),room:new sx(c.gain,n,e.room),breathIn:l,breath:new sx(l.gain,n,0),breathRoom:new sx(u.gain,n,.03),nodes:[r,i.left,i.right,a,o,s,c,l,u],moving:!1,lastStroke:0,nextStroke:0,nextBreath:null,nextIdle:null,held:null,strokes:new Set,calls:new Set,left:null},this.bodies.set(e.key,t),this.wantBody(e.name),t}setBodies({creatures:e},t){for(let n of e)this.setBody(this.body(n),n,t);for(let[n,r]of this.bodies)if(!e.some(e=>e.key===n)&&(r.level.to(0,.08),r.breath.to(0,.12),this.stopMoving(r,t),r.nextBreath=null,r.nextIdle=null,r.held=null,(r.left??=t)<t-ox)){for(let e of r.nodes)e.disconnect();this.bodies.delete(n)}}setBody(e,t,n){let r=uy[e.name];e.left=null,e.x&&e.z?(e.x.to(t.x,.03),e.z.to(t.z,.03)):e.panner.setPosition(t.x,0,t.z),e.ears.left.to(t.ears.left,.03),e.ears.right.to(t.ears.right,.03),e.tone.to(t.tone,.05),e.level.to(t.level,.05),e.room.to(t.room,.1);let i=e.held===!1&&t.held;if(t.held&&e.held!==!0)for(let t of e.calls)r.idle?.held||t.stop(n+.05);if(e.held=t.held,i&&r.caught){let t=this.another(`${e.name}/caught`,r.caught.takes);this.source(this.partBuffer(e.name,`caught`,t),e.toneIn,n,1,this.rng.range(.93,1.07))}let a=t.step;if(!a)this.stopMoving(e,n);else{let t=!e.moving;if(t?(e.moving=!0,e.nextStroke=n,e.gate.forget(),e.gate.to(1,.008)):e.nextStroke=Math.min(e.nextStroke,e.lastStroke+a.every*(1+a.jitter)),e.nextStroke<n+g8){let i=Math.max(e.nextStroke,n),o=a.gallop&&r.gallop?`gallop`:`step`,s=this.another(`${e.name}/${o}`,r[o].takes),c=this.partBuffer(e.name,o,s),l=t&&e.name===`botis`?c.duration*.2:0,u=this.source(c,e.gateIn,i,a.gain*this.rng.range(.8,1),a.rate*this.rng.range(.93,1.07),l);e.strokes.add(u),u.addEventListener(`ended`,()=>e.strokes.delete(u)),e.lastStroke=i,e.nextStroke=i+a.every*this.rng.range(1-a.jitter,1+a.jitter)}}if(e.name===`bathin`&&this.snort!==null){if(this.snort>=n+g8)e.nextIdle=this.snort+2;else{let t=Math.max(this.snort,n);this.source(this.partBuffer(e.name,`idle`,this.another(`bathin/snort`,2)),e.toneIn,t,1.6,this.rng.range(.95,1.05)),this.snort=null,e.nextIdle=t+this.rng.range(2,3.5)}}if(!t.idle||!r.idle)e.nextIdle=null;else{let[t,i]=r.idle.every;if(e.nextIdle??=n+this.rng.range(.2,t),e.nextIdle<n+g8){let a=Math.max(e.nextIdle,n),o=this.another(`${e.name}/idle`,r.idle.takes),s=this.source(this.partBuffer(e.name,`idle`,o),e.toneIn,a,1,this.rng.range(.95,1.05));e.calls.add(s),s.addEventListener(`ended`,()=>e.calls.delete(s)),e.nextIdle=a+this.rng.range(t,i)}}if(!t.breath||!r.breath)e.breath.to(0,.3),e.nextBreath=null;else if(e.breath.to(t.breath.level*.75,.15),e.breathRoom.to(t.breath.room,.2),e.nextBreath??=n+.05,e.nextBreath<n+g8){let i=Math.max(e.nextBreath,n),a=this.another(`${e.name}/breath`,r.breath.takes),o=this.partBuffer(e.name,`breath`,a),s=t.breath.rate*this.rng.range(.94,1.06);this.source(o,e.breathIn,i,1,s),e.nextBreath=i+Math.max(t.breath.every,o.duration/s*.85)*this.rng.range(.95,1.12)}}stopMoving(e,t){if(e.moving){e.moving=!1,e.gate.forget(),e.gate.to(0,.022);for(let n of e.strokes)n.stop(t+.14);e.strokes.clear()}}play(e,t={}){let n=m8[e];if(!n)return;let r=this.context.currentTime;if(this.dead&&r>=this.dead.at){if(ix.has(e)&&r>this.dead.at+_8)this.revive();else if(!n.outlives)return}if(r-(this.lastPlayed.get(e)??-1)<.03)return;if(this.lastPlayed.set(e,r),e===`phone-dies`){this.dead||this.die(r);return}e===`flash-ready`&&this.stopWhine(r),e===`strike`&&(this.lastStrike=r),e===`carried`&&(this.snort=r+nx);let i=H(Number.isFinite(t.gain)?t.gain:1,0,2),a=t.who===void 0?this.demon:fy(t.who),o=a1(e===`arrival`?t.who??this.chapter.angel??this.scene.angel?.name:void 0),{name:s,who:c}=this.shotName(e,a,o),l=c?1:n.variants??1,u=l>1?this.another(e,l):0,d=`${s}/${u}`,f=()=>this.shotMade(e,u,c),p={cue:e,sounding:null};this.shots.add(p);let m=e=>this.fire(p,e,i,t,a,r);rx.has(e)&&!this.library.get(d)?this.library.soon(d,f,m):m(this.library.now(d,f));let h=tx[e];h&&this.duck(r,h.to,h.seconds),e===`flash`&&this.startWhine(r)}hush(e,t){let n=this.context.currentTime,r=H(Number.isFinite(t)?t:.8,.01,10),i=!1;for(let t of this.shots){if(t.cue!==e||(i=!0,this.shots.delete(t),!t.sounding))continue;let{gate:a,source:o}=t.sounding;a.gain.setValueAtTime(1,n),a.gain.linearRampToValueAtTime(0,n+r),o.stop(n+r+.02)}i&&(this.lastPlayed.delete(e),tx[e]&&this.duck(n,1,0),e===`flash`&&this.stopWhine(n),e===`carried`&&(this.snort=null))}fire(e,t,n,r,i,a){if(!this.shots.has(e))return;let{cue:o}=e,s=m8[o],c=this.context.currentTime,l=c-a;if(l>=t.duration||this.dead&&c>=this.dead.at&&!s.outlives){this.shots.delete(e);return}this.hallNow();let u=s.outlives?this.voice:this.fx,d=this.gain(n);this.placeShot(o,d,u,r,i),s.room>0&&d.connect(this.gain(s.room,this.send));let f=o===`step`||o===`hiss`?this.rng.range(.93,1.07):1,p=s.sudden?this.soften(d,a,s.sudden):d,m=this.gain(1,p),h=this.source(t,m,c,1,f,l);e.sounding={gate:m,source:h},h.addEventListener(`ended`,()=>this.shots.delete(e))}duck(e,t,n){let r=this.ducker.gain;r.cancelScheduledValues(e),r.setTargetAtTime(t,e,.02),r.setTargetAtTime(1,e+n,.15)}soften(e,t,{at:n,swell:r,soft:i=ex}){let a=this.sudden;if(a>=1)return e;let o=t+n,s=ch(i,1,a),c=this.gain(s,e),l=s*ch(.15,1,a),u=Math.max(t,o-.25);c.gain.setValueAtTime(o>u?s:l,u),o>u&&c.gain.linearRampToValueAtTime(l,o),c.gain.linearRampToValueAtTime(s,o+r*(1-a)+.005);let d=this.context.createBiquadFilter();return d.type=`lowpass`,d.Q.value=.5,d.frequency.value=4e3*4.5**a,d.connect(c),d}placeShot(e,t,n,r,i){let a=this.scene.creatures,o=m8[e].his?a?a.find(e=>fy(e.name)===i)??a[0]??null:this.scene.demon??null:null,s=e!==`carried`&&(r.right!==void 0||r.metres!==void 0||o!==null);if(e===`whisper`){if((r.right??0)<0){let e=this.context.createChannelSplitter(2),r=this.context.createChannelMerger(2);t.connect(e),e.connect(r,0,1),e.connect(r,1,0),r.connect(n)}else t.connect(n);return}if(!s){t.connect(n);return}let c=r.right??o?.right??0,l=r.metres??o?.metres??1.5,{x:u,z:d}=fb(c,l),f=this.panner(u,d),p=this.context.createBiquadFilter();p.type=`lowpass`,p.Q.value=.5,p.frequency.value=hb(l,c);let m=e===`bite`?1:H(Math.sqrt(mb(l))*1.15,.45,1);t.connect(p).connect(this.gain(m,f));let h=this.ears(f,n),g=pb(c);h.left.gain.value=g.left,h.right.gain.value=g.right}startWhine(e){this.stopWhine(e);let t=this.context.createBufferSource();t.buffer=this.library.now(`whine`,()=>this.whineJob());let n=this.gain(1,this.fx);t.connect(n),t.start(e+.12),this.whine={source:t,gain:n}}stopWhine(e){this.whine&&=(this.whine.gain.gain.setTargetAtTime(0,e,.012),this.whine.source.stop(e+.1),null)}die(e){let t=Math.max(e,this.lastStrike+.5);this.dead={at:t};for(let e of[this.world,this.fx])ux(e.gain,0,t,.015);ux(this.voice.gain,0,t,.015),this.voice.gain.setValueAtTime(1,t+.06);for(let e of this.playing)e.stop(t+.05);this.playing.clear(),this.shots.clear(),this.snort=null,this.stopWhine(t);for(let e of this.bodies.values())e.moving=!1,e.gate.forget(),e.gate.to(0,.01),e.strokes.clear(),e.calls.clear();this.device.gain.cancelScheduledValues(e),this.device.gain.setValueAtTime(1,e);let n=this.context.createBufferSource();n.buffer=this.library.now(`phone-dies/0`,()=>this.shotMade(`phone-dies`,0)),n.connect(this.device),n.start(t)}revive(){if(!this.dead)return;this.dead=null;let e=this.context.currentTime;for(let t of[this.world,this.fx,this.voice])t.gain.cancelScheduledValues(e),t.gain.setValueAtTime(+(t===this.voice),e),t.gain.linearRampToValueAtTime(1,e+.4);ux(this.device.gain,0,e,.05);for(let e of this.places.values())e.next.clear();for(let e of this.bodies.values())e.nextBreath=null,e.nextIdle=null}tapped(){this.dead&&this.context.currentTime>this.dead.at+_8&&this.revive()}setVolume(e){this.volume=e,this.setOut(.03)}setSudden(e){this.sudden=e}setAsleep(e){this.asleep=e,this.setOut(.008)}setOut(e){this.out.gain.setTargetAtTime(this.asleep?0:this.volume*this.volume,this.context.currentTime,e)}gain(e,t){let n=this.context.createGain();return n.gain.value=e,t&&n.connect(t),n}panner(e,t){let n=this.context.createPanner();return n.panningModel=`HRTF`,n.distanceModel=`inverse`,n.rolloffFactor=0,n.positionX?(n.positionX.value=e,n.positionZ.value=t):n.setPosition(e,0,t),n}ears(e,t){let n=this.context.createChannelSplitter(2),r=this.context.createChannelMerger(2),i=this.gain(1),a=this.gain(1);return e.connect(n),n.connect(i,0),n.connect(a,1),i.connect(r,0,0),a.connect(r,0,1),r.connect(t),{left:i,right:a}}source(e,t,n,r=1,i=1,a=0){let o=this.context.createBufferSource();return o.buffer=e,o.playbackRate.value=i,r===1?o.connect(t):o.connect(this.gain(r,t)),o.start(n,a),this.playing.add(o),o.addEventListener(`ended`,()=>{this.playing.delete(o),o.disconnect()}),o}another(e,t){let n=this.lastTake.get(e),r=this.rng.int(n===void 0?t:t-1);return n!==void 0&&r>=n&&r++,this.lastTake.set(e,r),r}};function*lx(e){return yield,e()}function ux(e,t,n,r){e.cancelScheduledValues(n),e.setValueAtTime(1,n),e.linearRampToValueAtTime(t,n+r)}function dx(){let e=new Float32Array(2049);for(let t=0;t<e.length;t++){let n=t/(e.length-1)*2-1,r=Math.abs(n);e[t]=Math.sign(n)*(r<=.8?r:.8+.17*Math.tanh((r-.8)/.17))}return e}var fx=class{seed;context=null;engine=null;level=1;startling=1;asleep=!1;complained=!1;chapter=null;ready=Promise.resolve();constructor(e=`sound`){this.seed=e}start(){try{if(this.context)return this.engine?.tapped(),this.resume();let e=globalThis.AudioContext??globalThis.webkitAudioContext;if(!e)return Promise.resolve();let t=globalThis.navigator?.audioSession;t&&(t.type=`playback`),this.context=new e({latencyHint:`interactive`}),this.engine=new cx(this.context,this.seed),this.engine.setVolume(this.level),this.engine.setSudden(this.startling),this.chapter&&this.engine.expect(this.chapter),this.engine.setAsleep(this.asleep);let n=this.context.createBufferSource();return n.buffer=this.context.createBuffer(1,1,this.context.sampleRate),n.connect(this.context.destination),n.start(),this.ready=this.engine.prepare().catch(e=>this.complain(e)),this.resume()}catch(e){return this.complain(e),Promise.resolve()}}prepare(e){this.chapter={...e},this.safely(()=>this.engine?.expect(e))}play(e,t){this.safely(()=>this.engine?.play(e,t))}hush(e,t=.8){this.safely(()=>this.engine?.hush(e,t))}set(e){this.safely(()=>this.engine?.set(e))}get volume(){return this.level}set volume(e){Number.isFinite(e)&&(this.level=Math.min(1,Math.max(0,e)),this.safely(()=>this.engine?.setVolume(this.level)))}get sudden(){return this.startling}set sudden(e){Number.isFinite(e)&&(this.startling=Math.min(1,Math.max(0,e)),this.safely(()=>this.engine?.setSudden(this.startling)))}sleep(e){this.asleep=e,this.safely(()=>{this.engine?.setAsleep(e);let t=this.context;t&&(e?setTimeout(()=>this.asleep&&t.suspend().catch(()=>{}),80):this.resume())})}revive(){this.safely(()=>this.engine?.revive())}resume(){let e=this.context;return!e||this.asleep||e.state===`running`?Promise.resolve():e.resume().catch(e=>this.complain(e))}safely(e){try{e()}catch(e){this.complain(e)}}complain(e){this.complained||(this.complained=!0,console.warn(`Sound:`,e))}},px=250,mx=[1.5,2.5,4,8,12],hx=class{element=R(`div`,`overlay`);cells=new Map;list=R(`dl`);problems=R(`p`);shownAt=-1/0;frames=[];constructor(e){let t=R(`div`,`row`);for(let n of mx)t.append(_x(`${n} m`,()=>e.distance(n)));let n=R(`div`,`row`);n.append(_x(`relief`,()=>e.relief()),_x(`close`,()=>this.toggle())),this.element.append(this.list,t,n,this.problems)}toggle(){this.element.hidden=!this.element.hidden}wants(e,t){return this.frames.push(t),this.frames.length>240&&this.frames.splice(0,120),this.element.hidden||e-this.shownAt<px?!1:(this.shownAt=e,!0)}update(e){let t=this.frames.slice(-60),n=t.reduce((e,t)=>e+t,0)/Math.max(1,t.length),r=Math.max(...t,0),i=n>0?1/n:0;this.set(`fps`,`${i.toFixed(0)}   worst ${(r*1e3).toFixed(0)} ms`,i<57),this.set(`picture`,`${e.pixels}  (${(e.scale*100).toFixed(0)}%)`),this.set(`drawn`,`${e.calls} calls, ${(e.triangles/1e3).toFixed(0)}k tris`,e.calls>150),this.set(`memory`,`${e.memory.textures} pictures + ${e.memory.shapes} shapes + ${e.memory.screens} screen${gx()} MB`),this.set(`demon`,e.pose?`${e.pose}, ${e.distance?.toFixed(1)} m`:`none`),this.set(`beam`,e.aim?`${(e.aim.light*100).toFixed(0)}% on face, ${e.aim.degrees.toFixed(0)}° off`:`none`),this.set(`hand`,`${e.hand.toFixed(0)}°/s`),this.set(`motion`,e.motion,e.motion===`refused`||e.motion===`missing`),this.set(`battery`,`${(e.battery*100).toFixed(0)}%, flash ${(e.flash*100).toFixed(0)}%`),this.problems.textContent=e.problems.join(`. `)}set(e,t,n=!1){let r=this.cells.get(e);r||(r=R(`dd`),this.cells.set(e,r),this.list.append(R(`dt`,``,e),r)),r.textContent=t,r.classList.toggle(`bad`,n)}};function gx(){let e=performance.memory?.usedJSHeapSize;return e?` + ${Math.round(e/1e6)} code`:``}function _x(e,t){let n=R(`button`,``,e);return n.type=`button`,n.addEventListener(`click`,t),n}var e5=1/30,t5=[{torn:.4,blank:0},{torn:.75,blank:0},{torn:1,blank:0},{torn:1,blank:1},{torn:.55,blank:.3},{torn:.2,blank:.06}],n5=3,r5=.5,i5=class{time=1/0;waited=r5;light=1;begin(e=1){this.light=e,this.time=0,this.waited=0}end(){this.waited=r5}step(e){let t=this.time+e;t>=4*e5-1e-6&&this.waited<r5?this.waited+=e:this.time=t}get isBlank(){return this.picture===n5}get fault(){let e=t5[this.picture];return e?{...e,light:this.light}:null}get picture(){return Math.floor(this.time/e5+1e-6)}},a5={start:.7,least:.42,down:.86,up:1.09,window:90,patience:6},o5=1/60,s5=class{most;scale;expected=o5;times=[];calm=0;patience=a5.patience;raised=!1;before=null;useless=0;constructor(e=a5.start){this.most=e,this.scale=e}push(e){if(e>.2||(this.times.push(e),this.times.length<a5.window))return!1;let t=[...this.times].sort((e,t)=>e-t);this.times.length=0;let n=t[t.length>>1];n<this.expected*.8&&(this.expected=o5);let r=t.filter(e=>e>this.expected*1.35).length/t.length;return this.before!==null&&(this.useless=n>this.before*.94?this.useless+1:0,this.before=null,this.useless>=2&&n>this.expected*1.6)?(this.expected=n,this.useless=0,this.calm=0,this.set(this.most)):r>.12?(this.calm=0,this.raised&&(this.patience*=4),this.raised=!1,this.scale<=a5.least?!1:(this.before=n,this.set(Math.max(a5.least,this.scale*a5.down)))):(this.raised=!1,this.calm=r<.02?this.calm+1:0,this.calm>=this.patience&&this.scale<this.most&&(this.calm=0,this.raised=!0,this.set(Math.min(this.most,this.scale*a5.up))))}set(e){let t=Math.abs(e-this.scale)>1e-6;return this.scale=e,t}},c5=1.4,l5=9.81,u5={chaff:{from:.18,down:.42,uneven:.05,slow:2.9,fast:5.5,bits:1400,high:.26,wide:.26,sinks:1.16},rust:{from:.2,down:.38,uneven:.06,slow:5,fast:12,bits:1200,high:.16,wide:.2,sinks:1.12}};function d5({from:e,down:t,uneven:n},r,i,a){let o=Math.min(1,Math.max(0,1-i/a)),s=.5*(Math.sin(r*6.1+i*2.3+1.7)+Math.sin(i*8.3-r*3.9+4.2));return e+t*o**.85+n*s}function f5(e,t){return t*t/l5*Math.log(Math.cosh(l5*e/t))}function p5(e,t){return t/l5*Math.acosh(Math.exp(l5*Math.max(0,e)/(t*t)))}function m5(e,t,n,r){let i=[];for(let a=1;i.length<e.bits&&a<e.bits*40;a++){let[o,s,c]=[a*.7548776662466927%1,a*.5698402909980532%1,a*.6180339887498949%1];if(!n(o,s))continue;let{x:l,y:u}=t(o,s),d=d5(e,l,u,r)+.1*(a*.41421356%1),f=e.slow+(e.fast-e.slow)*c**2,p=Math.max(.12,e.sinks-.04-d);for(;p5(u,f)>p&&f<40;)f*=1.15;i.push({u:o,v:s,goes:d,most:f,lands:p5(u,f)})}return i}var h5=class{group=new n;misty=!1;there=new Set;bursts=[];gather({actors:e,viewpoint:t,time:n},r){for(let t of this.there)e.some(e=>e.rig===t)||(this.group.remove(t.group),this.there.delete(t));this.bursts.length=0;for(let{falls:t=0,gathers:n=1,into:r}of e)(t>0?r===`crows`:n<1)&&this.bursts.push(t>0?t*c5:1/0);for(let i of e){let{rig:e,shows:a}=i;this.there.has(e)||(this.there.add(e),this.group.add(e.group)),e.stand(i,i.turn??t.body,i.size),e.cries=i.cries??0,e.live(n,i.strain,i.eyes),e.smear=(i.smear??0)/Math.max(1,i.s+r.position.z),i.falls||(i.gathers??1)>=1?e.fall(i.falls??0,i.into??`chaff`,this.bursts):e.gather(i.gathers),e.misty=this.misty,e.layer=a===`floor`?2:+(a===`room`)}this.standInTheMist(r)}standInTheMist({position:e}){ri.value.set(e.x,e.z,0,-1);let t=0;for(let{group:{position:n},deep:r}of this.there){let[i,a]=[n.x-e.x,n.z-e.z],o=Math.hypot(i,a),s=o-r;s<=t||(t=s,ri.value.set(e.x+i/o*t,e.z+a/o*t,i/o,a/o))}}tread(e,t){let n=({group:{position:e}})=>Math.hypot(e.x-t.position.x,e.z-t.position.z),r=[...this.there].sort((e,t)=>n(e)-n(t)),i=0;for(let t of r)i=t.tread(e,i);for(;i<e.length;i++)e[i].w=0}clear(){this.group.clear(),this.there.clear()}},g5={33321:1,33323:2,33325:2,33327:4,33326:4,32856:4,35907:4,32849:4,35905:4,35898:4,34842:8,34836:16,36208:16,33189:2,33190:4,35056:4,36012:4},_5={37808:16,37840:16,37488:8,37490:16,37492:8,37493:8,37496:16,37497:16},e7=class{textures=new Map;halved=new Set;screens=new Map;shapes=new Map;constructor(e){let t=(t,n)=>{let r=e[t];e[t]=(...t)=>(n(t),r.apply(e,t))},n=()=>e.getParameter(e.TEXTURE_BINDING_2D),r=(e,t,n)=>e in _5?_5[e]*Math.ceil(t/4)*Math.ceil(n/4):(g5[e]??4)*t*n,i=()=>this.halved.add(n());t(`texStorage2D`,([t,a,o,s,c])=>{t===e.TEXTURE_2D&&(this.textures.set(n(),r(o,s,c)),a>1&&i())}),t(`texImage2D`,t=>{let[i,a,o,s,c]=t;i===e.TEXTURE_2D&&a===0&&t.length>=9&&this.textures.set(n(),r(o,s,c))}),t(`compressedTexImage2D`,([t,a,o,s,c])=>{t===e.TEXTURE_2D&&(a===0?this.textures.set(n(),r(o,s,c)):i())}),t(`generateMipmap`,([t])=>{t===e.TEXTURE_2D&&i()}),t(`renderbufferStorage`,([,t,n,i])=>{this.screens.set(e.getParameter(e.RENDERBUFFER_BINDING),r(t,n,i))}),t(`renderbufferStorageMultisample`,([,t,n,i,a])=>{this.screens.set(e.getParameter(e.RENDERBUFFER_BINDING),r(n,i,a)*Math.max(1,t))}),t(`bufferData`,([t,n])=>{let r=n,i=t===e.ELEMENT_ARRAY_BUFFER?e.ELEMENT_ARRAY_BUFFER_BINDING:t===e.ARRAY_BUFFER?e.ARRAY_BUFFER_BINDING:0;i&&this.shapes.set(e.getParameter(i),ArrayBuffer.isView(r)?r.byteLength:n),t===e.PIXEL_PACK_BUFFER&&this.textures.set(e.getParameter(e.PIXEL_PACK_BUFFER_BINDING),n)}),t(`deleteBuffer`,([e])=>{this.shapes.delete(e),this.textures.delete(e)}),t(`deleteTexture`,([e])=>{this.textures.delete(e),this.halved.delete(e)}),t(`deleteRenderbuffer`,([e])=>this.screens.delete(e))}get used(){return{textures:t7(this.pictures()),shapes:t7(this.shapes.values()),screens:t7(this.screens.values())}}biggest(e=12){return[...this.pictures()].sort((e,t)=>t-e).slice(0,e).map(e=>Math.round(e/1e5)/10)}*pictures(){for(let[e,t]of this.textures)yield this.halved.has(e)?t*4/3:t}};function t7(e){let t=0;for(let n of e)t+=n;return Math.round(t/1e6)}var n7=`// A stalk is a hollow bar with a knot in it, a husk is pointed at both ends and curled, a flake of
// iron has broken edges and is never of one colour.
in vec2 vCorner;
in vec3 vFlat;
in vec3 vEdge;
flat in vec4 vOwn;
in vec2 vThere;
in float vHigh;
uniform sampler2D tCloud;
layout(location = 0) out vec4 outColor;

void main() {
  if (vHigh < 0.0) discard;
  vec2 q = vCorner;
  float edge = 1.0;   // how far inside, as a share of its size
  vec3 color;
#if FALLS == 1
  if (vOwn.w > 0.5) {
    float knot = smoothstep(0.045, 0.0, abs(q.y - (vOwn.x - 0.5) * 1.3));
    color = mix(vFlat, vEdge * 0.55, q.x * q.x * (1.0 - vThere.y)) * (0.84 + 0.22 * sin(q.y * (5.0 + 9.0 * vOwn.z) + vOwn.y * 40.0)) * (1.0 - 0.45 * knot);
  } else {
    edge = 1.0 - abs(q.y) - q.x * q.x * 0.9;
    float rib = smoothstep(0.16, 0.0, abs(q.x));
    color = mix(vFlat, vEdge, 0.5 + 0.5 * q.x) * (0.62 + 0.38 * smoothstep(0.0, 0.7, edge)) * (1.0 - 0.3 * rib);
  }
#else
  float turn = atan(q.y, q.x + 1e-5);
  vec4 cloud = texture(tCloud, q * 0.16 + vOwn.xy * 5.0);
  edge = 0.74 + 0.13 * sin(turn * 3.0 + vOwn.x * 20.0) + 0.55 * (cloud.b - 0.5) - length(q);
  float eaten = smoothstep(0.42, 0.62, cloud.r);
  color = mix(vFlat, vEdge, 0.5 + 0.5 * q.x) * mix(vec3(0.42, 0.46, 0.52), vec3(1.35, 1.20, 1.05), eaten) * (0.45 + 0.55 * smoothstep(0.0, 0.22, edge));
#endif
  float there = clamp(edge / max(fwidth(edge), 1e-3) + 0.5, 0.0, 1.0) * vThere.x * mix(1.0, 1.0 - q.x * q.x, vThere.y);
  if (there < 0.004) discard;
  outColor = vec4(color * there, there);
}
`,r7=`// What comes off somebody who falls to pieces: straw and husks, or flakes of old iron. Each begins
// where it was in the picture, falls no faster than the air lets its kind, and lies on the heap.
#include "light"
#include "plate"
#include "crumble"
#include "stuff"

in vec2 corner;            // -1..1 across it and along it
in vec4 spot;              // u, v; when it lets go, and how fast it falls at most
in vec4 own;               // length and width in metres; how long it falls; a number of its own
uniform float uFocal;      // pixels per metre at one metre
out vec2 vCorner;
out vec3 vFlat;            // the light on it, and on its far edge if it is round or curled
out vec3 vEdge;
flat out vec4 vOwn;
out vec2 vThere;           // how much of it is there, and how far it is smeared by its own fall (0..1)
out float vHigh;           // metres above the ground: what is under it must not show in a wet floor either

const vec3 UP = vec3(0.0, 1.0, 0.0);

void main() {
  float t = uFall.x - spot.z;
  if (t <= 0.0) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  vec4 some = fract(own.w * vec4(7.31, 17.77, 41.13, 97.31));
  float falls = min(t, own.z), most = spot.w;
  float light_ = clamp(3.4 / most, 0.0, 1.0);   // how much the air does with it
  bool stalk = own.y < 0.006;

  // Down, and a little to where the draught goes; the heap is wider than the figure was.
  vec3 p = onPlate(spot.xy) + vec3(0.0, 0.0, 0.02);
  p.y -= fallen(falls, most);
  float gone = 1.0 - exp(-2.6 * falls);
  p.xz += vec2(some.x - 0.5, some.y - 0.42) * SPREAD * gone;
  p.x += DRIFT * light_ * falls * falls;
  p.xz += vec2(sin(falls * 11.0 + some.z * 40.0), cos(falls * 8.0 + some.w * 40.0)) * FLUTTER * light_ * smoothstep(0.0, 0.3, falls);
  float ground = heapAt(p.xz, spot.z + own.z);
  p.y = max(p.y, ground + 0.004 + 0.022 * some.x * some.x) - sunk(uFall.x);

  // Straw falls lying flat, rocking and turning; a few stalks tumble, and so do the flakes. On the
  // heap it stays the way it came down, some of it sticking out.
  float down = own.z - falls;
  float way = some.w * 6.2832 + falls * (some.z - 0.5) * 9.0;
  float rests = (some.y - 0.5) * (stalk ? 0.75 : 0.45);
  float rocks = stalk && some.x < 0.62 ? 0.75 * sin(down * (7.0 + 8.0 * some.z) + 0.6) : down * (5.0 + 11.0 * some.z) * sign(some.x - 0.75);
  float tilt = rests + rocks * smoothstep(0.0, 0.10, down), roll = down * (some.y - 0.5) * 30.0 + rests;
  vec3 along = vec3(cos(way), 0.0, sin(way)), over = vec3(-along.z, 0.0, along.x);
  vec3 D = along * cos(tilt) + UP * sin(tilt), N = UP * cos(tilt) - along * sin(tilt);
  vec3 W = over * cos(roll) + N * sin(roll);
  float free = smoothstep(0.0, 0.16, t);
  D = normalize(mix(vec3((some.x - 0.5) * 1.4, 1.0, 0.1), D, free));
  W = mix(vec3(1.0, 0.0, 0.0), W, free);

  vec3 P = (modelMatrix * vec4(p, 1.0)).xyz;
  D = normalize(mat3(modelMatrix) * D);
  W = mat3(modelMatrix) * W;
  vec3 toEye = cameraPosition - P;
  float d = length(toEye);
  vec3 V = toEye / d;
  float size = length(modelMatrix[1].xyz);
  W = normalize(mix(W - D * dot(W, D), cross(V, D) + 1e-4, stalk ? 1.0 : 0.0));   // a stalk is as wide from everywhere
  N = cross(W, D);
  if (dot(N, V) < 0.0) N = -N;

  // No thinner than a pixel, but then less of it is there. And it falls while the picture is taken,
  // unless the flash holds it still: what moves across itself becomes wide and faint.
  float least = 0.62 * d / uFocal;
  float half_ = 0.5 * own.y * size, wide = max(half_, least), long_ = max(0.5 * own.x * size, least);
  float speed = down > 0.0 && uFlash <= 0.0 ? most * tanh(9.81 * falls / most) * size : 0.0;
  vec3 smear = -UP * speed * 0.5 * OPEN;
  float across = abs(dot(smear, W));
  long_ += abs(dot(smear, D)) * 0.7;
  vec3 breadth = W * wide + (dot(smear, W) < 0.0 ? -smear : smear);
  float smeared = across / (wide + across);
  vThere = vec2(clamp((half_ / (wide + across)) * (0.5 * own.x * size / long_) * (1.0 + 0.4 * smeared), 0.0, 1.0), smeared);
  vec3 at = P + breadth * corner.x + D * corner.y * long_;

  vec3 was = paintAt(spot.xy, 3.0).rgb;
  vec3 color = stuff(some.xzy, was) * 0.82;
  vFlat = shade(P, N, V, color, ROUGH, SHINE, 1.0) * clearAir(d);
  vEdge = shade(P, normalize(N + W * (stalk ? 1.6 : 0.8)), V, color, ROUGH, 0.0, 0.8) * clearAir(d);
  vCorner = corner;
  vHigh = at.y - modelMatrix[3].y;
  vOwn = vec4(some.xyz, stalk ? 1.0 : 0.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
}
`,i7=`#include "light"
#include "crumble"
#include "litter"
in vec3 vPos;
in vec2 vAt;
uniform mat4 modelMatrix;
layout(location = 0) out vec4 outColor;

void main() {
  if (vPos.y < modelMatrix[3].y) discard;
  float t = uFall.x;
  Litter bit = litterAt(vAt, length(fwidth(vAt)) * 0.7);
  // It ends in single bits, not in a line: only where it is high does one see the bottom of it.
  if (heapAt(bit.middle, t) < 0.012 + 0.060 * bit.deep * bit.deep) discard;
  const vec2 e = vec2(0.015, 0.0);
  vec3 n = vec3(heapAt(vAt - e.xy, t) - heapAt(vAt + e.xy, t), 2.0 * e.x, heapAt(vAt - e.yx, t) - heapAt(vAt + e.yx, t));
  n = normalize(normalize(n) + vec3(bit.tilt.x, 0.0, bit.tilt.y));
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  float open = 1.0 - 0.72 * bit.deep * bit.deep;
  vec3 color = shade(vPos, normalize(mat3(modelMatrix) * n), toEye / d, bit.color * open, ROUGH, SHINE * open, open);
  outColor = vec4(color * clearAir(d), max(d, 1.0));
}
`,a7=`// The heap that is left of somebody: low, uneven, and soon taken back by the ground.
#include "crumble"
in vec2 ring;     // how far out (0..1), and which way round
out vec3 vPos;
out vec2 vAt;     // where on the ground, in its own metres

void main() {
  vec2 at = uHeap.xy + vec2(cos(ring.y), sin(ring.y)) * ring.x * uHeap.zw;
  vAt = at;
  vec4 world = modelMatrix * vec4(at.x, heapAt(at, uFall.x) - sunk(uFall.x), at.y, 1.0);
  vPos = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`,o7=`// A creature: a still picture, lit as if it were standing there. The picture was made
// in flat light from the front, so multiplying it by our own light gives the truth.
#include "light"
#include "pictures"

in vec2 vUv;
in vec3 vPos;
uniform mat4 modelMatrix;
uniform float uShape;         // how much the relief shapes the light (0: a flat card)
uniform sampler2D tBrow;      // what is cut into its brow: how deep, how far the skin around it is drawn up
uniform vec4 uBrow;           // u, v, half its size in metres, how strongly it glows
uniform vec2 uLean;           // which way is right for it: along the line between the eyes
uniform float uMirror;        // -1 when the picture is shown the other way round
uniform vec4 uFrame;          // these three as in plate.glsl
uniform vec2 uCameraWas;
uniform float uRelief;
uniform float uSmear;         // how much larger it became while the picture was taken
uniform vec3 uIris[2];        // its eyes: u, v, radius in metres (0: they keep the colour they were painted in)
uniform vec3 uEyeColor;
#ifdef FALLS
in vec2 vRest;                // where this spot was before it let go: metres to the right of the middle, and up
in float vHigh;               // metres above the ground
#if FALLS == 3
in vec4 vWhen;
#include "feathers"
#else
#include "crumble"
#include "crumbs"
#endif
#endif

layout(location = 0) out vec4 outColor;

// The picture shows nothing of what was hidden behind an edge: under the jaw, behind an
// arm. Seen from another place the gap opens and the picture is stretched across it like
// rubber. How far it is stretched here (1: not at all) is known from the slope of the
// relief, from where the picture was taken and from where we look now.
float stretched(vec3 V) {
  // Measured over three centimetres, so that scales and folds do not count.
  vec2 e = vec2(0.016) / uFrame.xy;
  vec4 a = vec4(depthAt(vUv + vec2(-e.x, -e.y)), depthAt(vUv + vec2(e.x, -e.y)), depthAt(vUv + vec2(-e.x, e.y)), depthAt(vUv + vec2(e.x, e.y)));
  vec4 b = vec4(depthAt(vUv - vec2(e.x, 0.0)), depthAt(vUv + vec2(e.x, 0.0)), depthAt(vUv - vec2(0.0, e.y)), depthAt(vUv + vec2(0.0, e.y)));
  vec2 slope = vec2(a.y + a.w - a.x - a.z + 2.0 * (b.y - b.x), a.x + a.y - a.z - a.w + 2.0 * (b.z - b.w))
               * uRelief / (8.0 * 0.016);
  // In the picture's own metres, however large it is drawn.
  float sizeSquared = dot(modelMatrix[1].xyz, modelMatrix[1].xyz);
  vec3 here = (vPos - modelMatrix[3].xyz) * mat3(modelMatrix) / sizeSquared;
  vec3 was = normalize(vec3(-uFrame.w, uCameraWas) - here), now = V * mat3(modelMatrix) / sqrt(sizeSquared);
  return (now.z - dot(slope, now.xy)) / max(was.z - dot(slope, was.xy), 0.25);
}

// It was coming, so a moment ago it was smaller: around the point that is as high as the lens.
vec4 smeared() {
  vec2 still = vec2(0.5, uFrame.z - uCameraWas.x / uFrame.y);
  vec4 sum = vec4(0.0);
  float between = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));   // grain instead of eight edges
  for (int i = 0; i < 8; i++) sum += paintAt(still + (vUv - still) * (1.0 + uSmear * (float(i) + between) / 8.0));
  return sum / 8.0;
}

// Amber, green or pale blue: as this hunt has it, not as they were painted. From nearby the
// shine is gone, and one sees the iris itself. White, black and lids stay what they are.
vec3 withIrises(vec3 painted) {
  for (int i = 0; i < 2; i++) {
    float r = uIris[i].z;
    if (r < 0.001) continue;
    float away = length((vUv - uIris[i].xy) * uFrame.xy) / r;
    float most = max(painted.r, max(painted.g, painted.b)), least = min(painted.r, min(painted.g, painted.b));
    float strong = (most - least) / max(most, 0.0001);
    // What shines is the middle of the eye. The rim of the iris is known by its strong amber: skin is duller, flesh redder.
    float rim = smoothstep(2.5, 2.1, away) * smoothstep(0.58, 0.80, strong) * smoothstep(0.20, 0.36, painted.g / max(painted.r, 0.0001));
    painted = mix(painted, uEyeColor * most, max(smoothstep(1.2, 0.9, away) * smoothstep(0.30, 0.65, strong), rim));
  }
  return painted;
}

void main() {
  vec4 picture = uSmear > 0.0 ? smeared() : paintAt(vUv);
#ifndef DISTANCE_ONLY
  picture.rgb = withIrises(picture.rgb);
#endif
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);

#ifdef FALLS
  float pixel = length(fwidth(vRest)) * 0.7;
#if FALLS == 3
  Crumb crumb = feathered(vRest, vWhen, pixel);
  if (crumb.gone > 0.5 || vHigh < -0.02) discard;
#else
  // At any moment much of it is still whole, or has gone already.
  float late = uFall.x - letsGo(vRest);
  if (late > LATE || (vHigh < 0.0 && uFall.x > uFall.y + uFall.z)) discard;
  Crumb crumb = WHOLE;
  if (late > -EARLY) crumb = crumbled(vRest, pixel);
#endif
  // What has turned has the outline of its crumbs, not that of the picture. All of it is solid by now,
  // so its colour and its distance are drawn at once; grain instead of steps along the soft edges.
  picture.a = mix(picture.a, crumb.inside, crumb.turned) * (1.0 - crumb.gone);
  if (picture.a < 0.25 + 0.5 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard;
#endif

#ifdef DISTANCE_ONLY
  if (picture.a < 0.5) discard;
  outColor = vec4(0.0, 0.0, 0.0, d);
#else
  if (picture.a < 0.004) discard;
  vec3 shape = shapeAt(vUv);
  vec2 lean = shape.xy * 2.0 - 1.0;
  vec3 n = normalize(vec3(lean * uShape, max(sqrt(max(1.0 - dot(lean, lean), 0.0)), 0.05)));
  vec3 N = normalize(mat3(modelMatrix) * n);
  float gloss = shape.z;
#ifdef FALLS
  picture.rgb = mix(picture.rgb, crumb.color * mix(0.12, 1.0, crumb.gap), crumb.turned);
  gloss = mix(gloss, FALLS == 1 ? 0.30 : FALLS == 2 ? 0.28 : 0.0, crumb.turned);
  N = normalize(N + mat3(modelMatrix) * vec3(crumb.tilt * crumb.turned, 0.0));
#endif

  // Metal keeps its colour for its highlights and has little of its own otherwise. A
  // blade has a tight highlight and a broad one: polished, but not new.
  vec3 V = toEye / d;
  float metal = gloss * gloss;
  float shine = mix(0.035, 0.22, metal) * smoothstep(0.0, 0.22, gloss);   // black in the gloss map: cloth, which does not shine at all
  vec3 color = shade(vPos, N, V, picture.rgb * mix(1.0, 0.5, metal), mix(0.62, 0.40, gloss), shine, 1.0);
  float polish = 0.42 * metal * smoothstep(0.20, 0.45, gloss);
#ifdef FALLS
  if (crumb.turned > 0.5) polish = 0.0;
#endif
  if (polish > 0.0) color += shade(vPos, N, V, vec3(0.0), 0.16, polish, 1.0) * mix(vec3(1.0), picture.rgb * 1.6, 0.5);

  // Old cuts across its brow: raw and wet, dark at the bottom, with a pale lip where the skin has
  // closed over them. They are lost from a few metres on.
  vec2 b = (vUv - uBrow.xy) * uFrame.xy / uBrow.z;
  b = vec2(dot(b, uLean), b.y * uLean.x - b.x * uLean.y);
  if (uBrow.w > 0.0 && max(abs(b.x), abs(b.y)) < 1.0) {
    vec2 mark = texture(tBrow, vec2(b.x * uMirror, b.y) * 0.5 + 0.5).rg * uBrow.w * exp(-pow(d / 5.6, 4.0));
    // Flesh is as rough as the skin above it was.
    float torn = clamp(dot(picture.rgb, vec3(2.4)), 0.35, 1.6);
    vec3 raw = shade(vPos, N, V, vec3(0.46, 0.030, 0.016) * torn, 0.24, 0.06, 1.0);
    color *= 1.0 + 0.6 * mark.g * (1.0 - mark.r);
    color = mix(color, raw * mix(1.0, 0.18, smoothstep(0.62, 0.95, mark.r)), smoothstep(0.10, 0.50, mark.r));
  }

  // So the gap is left dark, as a gap is.
#ifdef FALLS
  if (d < 6.0 && crumb.turned < 0.5) color *= mix(1.0, 0.10, smoothstep(1.2, 2.0, stretched(V)));
  outColor = vec4(color * clearAir(d), d);
#else
  if (d < 6.0) color *= mix(1.0, 0.10, smoothstep(1.2, 2.0, stretched(V)));
  outColor = vec4(color * clearAir(d) * picture.a, picture.a);
#endif
#endif
}
`,s7=`#include "plate"
#ifdef FALLS
out vec2 vRest;     // where it was before it let go: metres to the right of its middle, and up
out float vHigh;    // metres above the ground now
#if FALLS == 3
in vec4 when;       // of this spot, for feathers.glsl
out vec4 vWhen;
#else
#include "crumble"
#endif
#endif
out vec2 vUv;
out vec3 vPos;
invariant gl_Position;   // drawn twice, and both must land on the same spot

void main() {
  vUv = uv;
  vec3 at = onPlate(uv);
#ifdef FALLS
  vRest = at.xy;
#if FALLS == 3
  vWhen = when;
#else
  at.y -= fallen(max(uFall.x - letsGo(at.xy), 0.0), uTop.y);
#endif
  vHigh = at.y;
#endif
  vec4 world = modelMatrix * vec4(at, 1.0);
  vPos = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`,c7=`in vec2 vCorner;
in vec2 vCloud;
in float vHigh;
in vec4 vDust;
uniform sampler2D tCloud;
layout(location = 0) out vec4 outColor;

void main() {
  float r = dot(vCorner, vCorner);
  if (r > 1.0 || vHigh < 0.0) discard;
  // Torn into wisps: two noises, one of them pushed about by the other.
  vec4 slow = texture(tCloud, vCloud * 0.45);
  float wisp = texture(tCloud, vCloud + (slow.rg - 0.5) * 0.55).b;
  float there = (1.0 - r) * (1.0 - r) * smoothstep(0.34, 0.86, wisp * 0.75 + slow.r * 0.45) * smoothstep(0.0, 0.16, vHigh) * vDust.a;
  outColor = vec4(vDust.rgb * there, there);
}
`,l7=`// Dust that rises from it: torn clouds that swell and thin out.
#include "light"
#include "crumble"
in vec2 corner;
in vec4 puff;     // x and z, from which height, and a number of its own
in vec4 blows;    // from when on; how long; how large it gets; how fast it goes outward
uniform float uFocal;
out vec2 vCorner;
out vec2 vCloud;
out float vHigh;
out vec4 vDust;   // what it sends back, and how thick it is

void main() {
  float t = (uFall.x - blows.x) / blows.y;
  if (t <= 0.0 || t >= 1.0) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  float own = puff.w, age = t * blows.y;
  float slow = 1.0 - exp(-2.5 * age);
  vec2 way = normalize(puff.xy - uHeap.xy + vec2(1e-3));
  float size = blows.z * (0.28 + 0.72 * sqrt(t));
  vec3 p = vec3(puff.x, puff.z, puff.y);
  p.xz += way * blows.w * slow * 0.4;
  p.y = max(p.y - DUST_FALLS * age, 0.0) + size * 0.42 + 0.10 * slow;
  vec3 P = (modelMatrix * vec4(p, 1.0)).xyz;
  vec3 to = P - uTorchPos;
  float d = max(length(to), 0.1);
  vec3 L = to / d;
  vec3 light = phoneLight(dot(L, uTorchDir), d) * exp(-uHaze * d) + uAmbient * 6.0;
  for (int i = 0; i < CANDLES; i++) {
    vec3 f = uCandles[i].xyz - P;
    light += uFlame * uCandles[i].w * 0.6 / (dot(f, f) + 0.3);
  }
  float thick = smoothstep(0.0, 0.16, t) * (1.0 - t) * (1.0 - t) * smoothstep(1.40, 1.15, uFall.x) * THICK;
  // Right before the lens it would be a grey wall.
  thick *= smoothstep(0.35, 1.3, d);
  vDust = vec4(DUST * light * clearAir(d), thick);
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  P += (right * corner.x + up * corner.y) * size * length(modelMatrix[1].xyz);
  vCorner = corner;
  float turn = own * 40.0 + age * (own - 0.5);
  vCloud = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * corner * 0.40 + vec2(own * 7.0, own * 13.0 - age * 0.10);
  vHigh = P.y - modelMatrix[3].y;
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}
`,u7=class e{cols;rows;opacity;depth;constructor(e,t,n,r){this.cols=e,this.rows=t,this.opacity=n,this.depth=r}static read(t,n,r=192,i=336){let a=(e,t)=>{let n=document.createElement(`canvas`);n.width=r,n.height=i;let a=n.getContext(`2d`,{willReadFrequently:!0});if(!a)throw Error(`This browser cannot read pictures`);a.imageSmoothingQuality=`high`,a.drawImage(e,0,0,r,i);let{data:o}=a.getImageData(0,0,r,i),s=new Float32Array(r*i);for(let e=0;e<s.length;e++)s[e]=o[e*4+t]/255;return s};return new e(r,i,a(t,3),a(n,0))}depthAt(e,t){return this.sample(this.depth,e,t)}opacityAt(e,t){return this.sample(this.opacity,e,t)}touches(e,t,n,r,i=.01){let a=d7(Math.floor(e*this.cols),0,this.cols-1),o=d7(Math.ceil(n*this.cols),a+1,this.cols),s=d7(Math.floor(t*this.rows),0,this.rows-1),c=d7(Math.ceil(r*this.rows),s+1,this.rows);for(let e=s;e<c;e++)for(let t=a;t<o;t++)if(this.opacity[e*this.cols+t]>i)return!0;return!1}sample(e,t,n){let r=d7(t*this.cols-.5,0,this.cols-1),i=d7(n*this.rows-.5,0,this.rows-1),a=Math.floor(r),o=Math.floor(i),s=Math.min(a+1,this.cols-1),c=Math.min(o+1,this.rows-1),[l,u]=[r-a,i-o],d=(t,n)=>e[n*this.cols+t];return(d(a,o)*(1-l)+d(s,o)*l)*(1-u)+(d(a,c)*(1-l)+d(s,c)*l)*u}},d7=(e,t,n)=>Math.min(n,Math.max(t,e));function f7(e,t=96,n=168){let r=new Float32Array((t+1)*(n+1)*2);for(let e=0;e<=n;e++)for(let i=0;i<=t;i++){let a=(e*(t+1)+i)*2;r[a]=i/t,r[a+1]=e/n}let i=1.2/e.cols,a=r=>{let a=[];for(let o=0;o<n;o+=r)for(let s=0;s<t;s+=r){let[c,l]=[Math.min(t,s+r),Math.min(n,o+r)];if(!e.touches(s/t-i,o/n-i,c/t+i,l/n+i))continue;let[u,d]=[o*(t+1),l*(t+1)];a.push(u+s,d+s,u+c,u+c,d+s,d+c)}return new Uint16Array(a)};return{uv:r,index:a(1),rough:a(2)}}var p7={value:null},m7=(()=>{let e=new I(`crumbs`),t=new j(Uint8Array.from({length:16384},()=>e.int(256)),64,64);return t.needsUpdate=!0,t})(),h7={crumble:`// Somebody who was only a lie comes apart, from the top down. When a spot lets go is one sum for
// the picture, for the bits that come off it and for the heap they make (and the same in fall.ts).

uniform vec4 uFall;     // seconds since it began; when the top lets go; how much later the feet do; how uneven that is
uniform vec4 uHeap;     // the middle of the heap: x, z; how far it reaches along both
uniform vec4 uPile;     // how high it gets; from when to when it grows; from when on the ground takes it back
uniform vec2 uTop;      // metres from the ground to its highest point; how fast what is left of its surface falls at most

float letsGo(vec2 at) {
  float lower = clamp(1.0 - at.y / uTop.x, 0.0, 1.0);
  return uFall.y + uFall.z * pow(lower, 0.85) + uFall.w * 0.5 * (sin(at.x * 6.1 + at.y * 2.3 + 1.7) + sin(at.y * 8.3 - at.x * 3.9 + 4.2));
}

// Metres that something has fallen after so many seconds, when the air lets it fall no faster than \`most\`.
float fallen(float seconds, float most) {
  return most * most / 9.81 * log(cosh(9.81 * seconds / most));
}

// How high the heap is there at that moment.
float heapAt(vec2 at, float t) {
  vec2 q = (at - uHeap.xy) / uHeap.zw;
  float way = atan(q.y, q.x + 1e-5);
  float away = length(q) * (1.0 + 0.10 * sin(way * 3.0 + 1.0) + 0.06 * sin(way * 7.0));
  float cone = max(0.0, 1.0 - away);
  cone *= 1.25 - 0.45 * cone;
  float bumps = sin(at.x * 17.0 + at.y * 11.0) * sin(at.y * 19.0 - at.x * 7.0);
  return uPile.x * smoothstep(uPile.y, uPile.z, t) * cone * (1.0 + 0.16 * bumps);
}

// How far the ground has taken it back, in metres.
float sunk(float t) {
  float s = clamp((t - uPile.w) / (1.4 - uPile.w), 0.0, 1.0);
  return s * (0.35 + 0.65 * s) * (uPile.x + 0.02);
}
`,crumbs:`// What the surface of somebody turns into before it lets go: straw laid over straw, or iron that
// rust has eaten into flakes. One crumb goes as a whole, so the outline breaks up into crumbs.
#include "stuff"

struct Crumb {
  float turned;   // 0 still what it seemed to be .. 1 only straw, only rust
  float gone;     // 1: it has let go
  float inside;   // 1: it belongs to the figure
  float gap;      // 0 in the dark between it and the next one
  vec3 color;
  vec2 tilt;      // how its surface leans, to the right and up
};

const Crumb WHOLE = Crumb(0.0, 0.0, 1.0, 1.0, vec3(0.0), vec2(0.0));

// So many seconds before a spot lets go nothing has turned there yet, and so many after it nothing is left.
#if FALLS == 1
const float EARLY = 0.30, LATE = 0.21;
#else
const float EARLY = 0.50, LATE = 0.18;
#endif

// The picture so many metres from here.
vec4 pictureAt(vec2 metres, float blur) {
  return paintAt(vUv + metres * vec2(1.0, -1.0) / uFrame.xy, blur);
}

#if FALLS == 1

// \`at\`: metres to the right of its middle, and up. \`pixel\`: how much of it one pixel shows, in metres.
Crumb crumbled(vec2 at, float pixel) {
  vec3 own = vec3(0.0);
  vec2 middle = vec2(0.0), side = vec2(1.0, 0.0);   // to the middle of the stalk; which way is across it
  float over = 0.0, end = 1.0, deep = 1.0;          // where across it, -1..1; how near its end; how much light gets there

  // On top lie single stalks, every which way but mostly upright.
  const vec2 TUFT = vec2(0.045, 0.060);
  ivec2 here = ivec2(floor(at / TUFT));
  float top = -1.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    ivec2 cell = here + ivec2(x, y);
    vec4 a = dice(cell, 31);
    vec2 to = (vec2(cell) + a.xy) * TUFT - at;
    if (a.w < top || dot(to, to) > 0.0037) continue;
    vec4 b = dice(cell, 32);
    float lean = (a.z - 0.5) * 1.74;
    vec2 D = vec2(lean, sqrt(1.0 - lean * lean)), S = vec2(D.y, -D.x);
    vec2 q = vec2(dot(to, S) / (0.0026 + 0.0018 * b.y), dot(to, D) / (0.026 + 0.034 * b.x));
    if (max(abs(q.x), abs(q.y)) > 1.0) continue;
    top = a.w;
    own = vec3(b.x, a.y, b.y); middle = to; side = S; over = -q.x; end = 1.0 - abs(q.y);
  }

  // Under them it is bound into bundles, each a little askew.
  if (top < 0.0) for (int k = 0; k < 3; k++) {
    const float WIDE = 0.0076, LONG = 0.11;
    float n = float(k), lean = (k == 0 ? 0.30 : k == 1 ? -0.24 : 0.03);
    float across = (at.x - at.y * lean - 0.075 * sin(at.y * 2.9 + at.x * 1.7 + n * 2.1)) / WIDE;
    int column = int(floor(across));
    float along = at.y / LONG + 9.0 * dice(ivec2(column, 77), k).x;
    own = dice(ivec2(column, int(floor(along))), 10 + k).xyz;
    if (k < 2 && own.x > 0.40) continue;
    lean += 0.22 * cos(at.y * 2.9 + at.x * 1.7 + n * 2.1);
    vec2 part = vec2(fract(across), fract(along)) - 0.5;
    middle = vec2(-part.x * WIDE - part.y * LONG * lean, -part.y * LONG);
    over = part.x * 2.0; end = 1.0 - 2.0 * abs(part.y);
    deep = 0.86 - 0.17 * n;
    own.x *= k < 2 ? 2.5 : 1.0;
    break;
  }

  Crumb crumb;
  float t = uFall.x, goes = letsGo(at + middle);
  float turns = goes - 0.25 + 0.17 * own.y;
  crumb.turned = smoothstep(turns, turns + 0.05, t);
  crumb.gone = step(goes + 0.16 * own.z - (own.x < 0.05 ? 0.16 : 0.0), t);
  vec4 was = pictureAt(middle, 1.5);
  crumb.inside = step(0.5, was.a);
  crumb.gap = smoothstep(1.0, 0.55, abs(over)) * smoothstep(0.0, 0.06, end) * deep;
  crumb.color = stuff(own.zxy, was.rgb);
  crumb.tilt = side * over * 0.9;
  return crumb;
}

#else

// The flake a spot belongs to: a number of its own, how near its edge is, and which way its middle lies.
vec4 flakeAt(vec2 at, float size, int seed) {
  vec2 p = at / size, f = fract(p), to = vec2(0.0);
  ivec2 i = ivec2(floor(p));
  float first = 8.0, second = 8.0, own = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec4 h = dice(i + ivec2(x, y), seed);
    vec2 way = vec2(x, y) + h.xy - f;
    float d = dot(way, way);
    if (d < first) { second = first; first = d; own = h.z; to = way; }
    else if (d < second) second = d;
  }
  return vec4(own, sqrt(second) - sqrt(first), to);
}

Crumb crumbled(vec2 at, float pixel) {
  Crumb crumb;
  float t = uFall.x, goes = letsGo(at);
  vec4 large = cloudy(at, 0.10, pixel), small = cloudy(at + 0.31, 0.013, pixel);
  float slow = large.r, mid = large.b, fine = small.r, finer = small.b;
  // It breaks along large lines first and along small ones after that. No line is straight.
  vec2 torn = at + 0.018 * vec2(slow, mid) + 0.007 * small.rg;
  vec4 plate = flakeAt(torn, 0.120, 21), flake = flakeAt(torn, 0.034, 22);
  float own = fract(plate.x + 0.5 * flake.x);

  // Rust comes through in blotches, and they run together. Here and there bare iron stays to the end.
  float turns = goes - 0.20 + 0.36 * (0.42 * slow + 0.24 * mid + 0.12 * fine);
  crumb.turned = smoothstep(turns, turns + 0.07, t) * (1.0 - 0.75 * smoothstep(0.45, 0.75, mid + 0.4 * fine));
  crumb.gone = step(goes - 0.02 + 0.19 * own - (own < 0.05 ? 0.12 : 0.0), t);
  vec4 was = pictureAt(vec2(0.0), 0.0);
  crumb.inside = step(0.5, was.a);

  // The cracks open just before it goes.
  float open = smoothstep(goes - 0.16, goes + 0.06, t);
  crumb.gap = mix(1.0, smoothstep(0.0, 0.14, flake.y) * smoothstep(0.0, 0.07, plate.y), open);
  // What it seemed to be is still to be made out: its edges, its rivets.
  float shape_ = clamp(bright(was.rgb) / max(bright(pictureAt(vec2(0.0), 5.0).rgb), 0.02), 0.35, 1.9);
  float pits = smoothstep(0.30, 0.62, finer + 0.35 * fine);
  crumb.color = stuff(vec3(clamp(0.50 + 0.55 * mid + 0.45 * fine + 0.3 * slow, 0.0, 1.0), clamp(0.5 - 0.9 * slow + 0.4 * fine, 0.0, 1.0), 0.5 + 0.5 * finer), vec3(0.16)) * 1.5 * mix(1.0, shape_, 0.75) * (1.0 - 0.6 * pits);
  crumb.tilt = 0.35 * vec2(fine, finer) + open * (-flake.zw * 0.55 + (vec2(flake.x, plate.x) - 0.5) * 0.7);
  return crumb;
}

#endif
`,feathers:`// Somebody made of crows: his own outline in black, and over it feathers that hang like tiles. Each is
// there or not as a whole; what he really looks like comes through last.
#include "stuff"

uniform vec2 uFlock;    // seconds since he burst apart (-1: he does not), and how much of him has come together (2: all)
uniform vec4 uFaceBox;  // his face in the picture: left, top, right, bottom
uniform float uTop;     // metres: how high he reaches

struct Crumb {
  float turned;   // 0 what he looks like .. 1 only feathers
  float gone;     // 1: nothing is there
  float inside;   // 1: it belongs to the figure
  float gap;      // 0 in the dark between one feather and the next
  vec3 color;
  vec2 tilt;      // how its surface leans, to the right and up
};

const vec3 BLACK = vec3(0.0042, 0.0046, 0.0054);

// Is something there, whose turn is so much earlier or later than its spot's? And is it black already, or still?
bool isThere(vec4 when, float later) {
  return uFlock.x >= 0.0 ? uFlock.x <= when.x + later : uFlock.y >= when.y + later;
}
// No feather is so much earlier or later than its spot that anything could be there now.
bool isNothingThere(vec4 when) {
  return uFlock.x >= 0.0 ? uFlock.x > when.x + LATE : uFlock.y < when.y - LATE;
}
// While he bursts, the black begins at his edge at once and runs inward ahead of the crows.
float blackens(vec4 when) {
  return 0.62 * (when.x - GOES);
}
float isBlack(vec4 when, float later) {
  return uFlock.x >= 0.0 ? smoothstep(0.02, 0.06, uFlock.x - blackens(when) + later) : 1.0 - smoothstep(when.z + 0.01, when.z + 0.03, uFlock.y + 0.5 * later);
}

// How far a spot of the picture is from the middle of his face; 1 is its edge.
float fromFace(vec2 uv) {
  return length((2.0 * uv - uFaceBox.xy - uFaceBox.zw) / (uFaceBox.zw - uFaceBox.xy));
}
// At which share a spot is his own again: as \`melts\` in flock.ts, but for the root of a feather.
// So each of them goes as a whole, and none is cut in two where the time runs out.
float meltsAt(vec2 uv) {
  return mix(MELTS.z, MELTS.x + MELTS.y * clamp((uFrame.z - uv.y) * uFrame.y / uTop, 0.0, 1.0), smoothstep(0.8, 1.5, fromFace(uv)));
}

// \`at\`: metres to the right of his middle, and up. \`when\`: at which second this spot lets go, at which
// share crows have settled there, at which it is his own again, and how thick he is there (0 thin .. 1).
Crumb feathered(vec2 at, vec4 when, float pixel) {
  if (isNothingThere(when)) return Crumb(1.0, 1.0, 0.0, 1.0, vec3(0.0), vec2(0.0));
  // Most of the time a spot is either not black yet, or he himself again. Only below his face
  // it may still be covered, by feathers that hang down from there and have more time.
  if (uFlock.x >= 0.0 ? uFlock.x < blackens(when) - 0.03 : uFlock.y > when.z + 0.07 && fromFace(vUv) > 2.6) return Crumb(0.0, 0.0, 1.0, 1.0, vec3(0.0), vec2(0.0));
  Crumb crumb = Crumb(1.0, 1.0, 0.0, 1.0, vec3(0.0), vec2(0.0));

  const vec2 CELL = vec2(0.050, 0.056);
  float thick = mix(0.38, 1.0, when.w);
  int row = int(floor(at.y / CELL.y));
  // The root of a feather that covers this spot lies up to three rows above, and a column to either side.
  for (int up = 3; up >= 0 && crumb.gone > 0.5; up--) {
    int j = row + up;
    float shift = 0.5 * float(j & 1);
    int first = int(floor(at.x / CELL.x - shift)) - 1;
    for (int k = 0; k < 3; k++) {
      ivec2 cell = ivec2(first + k, j);
      vec4 a = dice(cell, 80);
      vec2 root = (vec2(cell) + vec2(0.5 + shift, 0.5) + 0.45 * (a.xy - 0.5)) * CELL;
      vec2 q = at - root, D = normalize(vec2(0.8 * (a.z - 0.5) + 0.35 * clamp(at.x, -0.6, 0.6), -1.0));
      float along = dot(q, D), over = dot(q, vec2(-D.y, D.x));
      float long_ = (0.100 + 0.075 * a.w) * thick, tip = clamp((long_ - along) / (0.075 * thick), 0.0, 1.0);
      float half_ = 0.031 * thick * sqrt(tip * (2.0 - tip)) * smoothstep(-0.02, 0.05 * thick, along);
      if (along < -0.012 || abs(over) > half_) continue;
      // Is this one there, and does its root lie in the figure?
      vec2 from = vUv + (root + D * 0.02 - at) * vec2(1.0, -1.0) / uFrame.xy;
      if (!isThere(when, 0.09 * (fract(a.x + a.w) - 0.5)) || paintAt(from, 1.0).a < 0.5) continue;
      // One that is not black yet, or no longer, does not hide what lies under it.
      float black = isBlack(vec4(when.xy, meltsAt(from), when.w), 0.09 * (fract(a.y * 7.0 + a.z) - 0.5));
      if (black < 0.02) continue;
      float across = over / max(half_, 0.004);
      crumb = Crumb(
        black, 0.0, 1.0,
        (1.0 - 0.75 * smoothstep(0.45, 1.0, abs(across))) * mix(0.45, 1.0, smoothstep(0.0, 0.05, along)),
        BLACK * (0.5 + 1.1 * a.y) * (1.0 + 0.5 * smoothstep(0.12, 0.0, abs(across))),
        vec2(-D.y, D.x) * across * 0.55 + (a.zw - 0.5) * 0.5
      );
      break;
    }
  }
  if (crumb.gone > 0.5) {
    // Between them there is only he, in the dark: a little longer than the first feather, and never as long as the last.
    float own = 0.04 * cloudy(at, 0.14, pixel).x;
    if (isThere(when, own) && paintAt(vUv, 1.0).a > 0.5) crumb = Crumb(isBlack(when, own + (uFlock.x >= 0.0 ? -0.03 : 0.09)), 0.0, 1.0, 0.45, BLACK, vec2(0.0));
  }
  return crumb;
}
`,litter:`// What a heap is made of, seen from near: straw every which way, or flakes in their own dust.
#include "stuff"

struct Litter {
  vec2 middle;    // the middle of the bit that lies there
  float deep;     // 0 on top .. 1 under everything
  vec2 tilt;      // how it leans, along x and z
  vec3 color;
};

const vec3 PALE = vec3(0.2);

#if FALLS == 1

// Stalks side by side: how far from the middle of one, across it, and its own numbers.
Litter litterAt(vec2 at, float pixel) {
  Litter found;
  // At the bottom it lies densely, in tufts that each point somewhere else.
  float first = 8.0, turn = 0.0;
  ivec2 here = ivec2(floor(at / 0.06));
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec4 h = dice(here + ivec2(x, y), 60);
    vec2 way = (vec2(here + ivec2(x, y)) + h.xy) * 0.06 - at;
    float d = dot(way, way);
    if (d < first) { first = d; turn = h.z * 6.2832; }
  }
  vec2 S = vec2(-sin(turn), cos(turn));
  float across = dot(at, S) / 0.0058;
  float along = dot(at, vec2(S.y, -S.x)) / 0.07 + floor(across) * 0.37;
  vec3 own = dice(ivec2(int(floor(across)) + 7 * int(floor(along)), int(turn * 100.0)), 61).xyz;
  float over = fract(across) * 2.0 - 1.0;
  found = Litter(at + vec2(S.y, -S.x) * (0.5 - fract(along)) * 0.07, 0.6 + 0.4 * own.z, S * over * 0.9, stuff(own, PALE) * (1.0 - 0.75 * over * over));

  float top = -1.0;
  for (int layer = 0; layer < 3; layer++) {
    float shift = float(layer) * 0.37;
    vec2 p = at / 0.062 + shift;
    ivec2 i = ivec2(floor(p));
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      ivec2 cell = i + ivec2(x, y);
      vec4 a = dice(cell, 40 + layer);
      float order = 0.34 * (float(2 - layer) + a.w);
      vec2 middle = (vec2(cell) + a.xy - shift) * 0.062, to = at - middle;
      if (order < top || dot(to, to) > 0.0039) continue;
      vec4 b = dice(cell, 50 + layer);
      vec2 D = vec2(cos(a.z * 6.2832), sin(a.z * 6.2832));
      vec2 r = vec2(dot(to, D) / (0.026 + 0.036 * b.x), dot(to, vec2(-D.y, D.x)) / (0.0020 + 0.0018 * b.y));
      if (max(abs(r.x), abs(r.y)) > 1.0) continue;
      top = order;
      found = Litter(middle, 1.0 - order, vec2(-D.y, D.x) * r.y * 0.9 + D * (b.z - 0.5) * 0.8,
                     stuff(vec3(b.y, a.y, a.x), PALE) * (1.0 - 0.45 * r.y * r.y) * (0.85 + 0.2 * sin(r.x * 5.0 + b.x * 30.0)));
    }
  }
  return found;
}

#else

Litter litterAt(vec2 at, float pixel) {
  // At the bottom only dust and grit.
  vec4 fine = cloudy(at, 0.005, pixel);
  float grit = fine.r, lumps = cloudy(at, 0.017, pixel).g;
  float grain = dice(ivec2(floor(at / 0.0035)), 74).x;
  Litter found = Litter(at, 0.45 + 0.55 * grain, 0.7 * fine.rg + 0.4 * lumps, stuff(vec3(0.45 + 0.35 * lumps, 0.3, 0.45 + 0.5 * grit), PALE));
  float top = -1.0;
  for (int layer = 0; layer < 2; layer++) {
    float CELL = layer == 0 ? 0.046 : 0.019;
    ivec2 i = ivec2(floor(at / CELL));
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      ivec2 cell = i + ivec2(x, y);
      vec4 a = dice(cell, 40 + layer);
      float order = 0.5 * (float(1 - layer) + a.w);
      vec2 middle = (vec2(cell) + a.xy) * CELL, to = at - middle;
      if (order < top || a.z > 0.72 || dot(to, to) > 0.36 * CELL * CELL) continue;
      vec4 b = dice(cell, 50 + layer);
      vec2 D = vec2(cos(b.z * 40.0), sin(b.z * 40.0));
      vec2 r = vec2(dot(to, D) / (0.20 + 0.34 * b.x), dot(to, vec2(-D.y, D.x)) / (0.13 + 0.22 * b.y)) / CELL;
      float around = atan(r.y, r.x + 1e-5), edge = 0.80 + 0.13 * sin(around * 3.0 + b.x * 20.0) + 0.10 * sin(around * 7.0 + b.y * 20.0) - length(r);
      if (edge < 0.0) continue;
      top = order;
      found = Litter(middle, 0.7 - 0.7 * order, (a.xy - 0.5) * 1.5 + 0.3 * vec2(lumps, grit),
                     stuff(vec3(clamp(b.y + 0.4 * lumps, 0.0, 1.0), a.y, b.z), PALE) * (0.5 + 0.5 * smoothstep(0.0, 0.2, edge)) * (1.0 + 0.4 * grit));
    }
  }
  return found;
}

#endif
`,stuff:`// What somebody who was only a lie is made of: straw, or iron that rust has eaten.
uniform sampler2D tDice;    // 64 x 64 times four numbers by chance
uniform sampler2D tCloud;   // four slow noises

// Four numbers of its own for every cell. They come again after 64 cells, where nobody can tell.
vec4 dice(ivec2 cell, int seed) {
  return texelFetch(tDice, (cell + seed * ivec2(23, 41)) & 63, 0);
}

// Four noises, about -1..1, whose largest bits are about so many metres large. \`pixel\`: metres.
vec4 cloudy(vec2 at, float size, float pixel) {
  return textureLod(tCloud, at * 0.2 / size, log2(1.0 + 51.0 * pixel / size)) * 2.1 - 1.05;
}

float bright(vec3 color) {
  return dot(color, vec3(0.25, 0.65, 0.10));
}

// \`own\`: three numbers of this bit. \`was\`: the colour of the picture where it came from; the lie
// is still to be seen in it, dark where that was dark.
vec3 stuff(vec3 own, vec3 was) {
#if FALLS == 1
  vec3 color = mix(vec3(0.24, 0.160, 0.068), vec3(0.46, 0.350, 0.175), own.x);
  color = mix(color, vec3(0.38, 0.345, 0.255), 0.55 * own.y * own.y) * (0.42 + 0.68 * own.z);
#else
  vec3 color = mix(vec3(0.036, 0.019, 0.012), vec3(0.125, 0.048, 0.018), own.x * own.x);
  color = mix(color, vec3(0.026, 0.023, 0.023), smoothstep(0.70, 0.90, own.y)) * (0.65 + 0.7 * own.z);
#endif
  return color * mix(0.50, 1.25, smoothstep(0.0, 0.30, bright(was)));
}
`},g7=e=>ui(e.replace(/^[ \t]*#include "(\w+)"[ \t]*$/gm,(e,t)=>t in h7?g7(h7[t]):e)),_7={chaff:{FALLS:1,OPEN:`0.0050`,SPREAD:`0.62`,DRIFT:`0.10`,FLUTTER:`0.035`,ROUGH:`0.46`,SHINE:`0.050`,DUST:`vec3(0.27, 0.225, 0.155)`,DUST_FALLS:`0.55`,THICK:`0.34`},rust:{FALLS:2,OPEN:`0.0055`,SPREAD:`0.30`,DRIFT:`0.02`,FLUTTER:`0.008`,ROUGH:`0.66`,SHINE:`0.022`,DUST:`vec3(0.090, 0.043, 0.023)`,DUST_FALLS:`0.90`,THICK:`0.42`}},e9=56,t9=(e,t)=>e*t%1,n9=class{kind;parts;fall;constructor(e,t,n,r){this.kind=e;let i=u5[e],{outline:{top:a,left:o,right:s,near:c},body:l,bits:u,puffs:d}=i9(e,t,n);this.fall=new _n(0,i.from,i.down,i.uneven);let f={...r,tCloud:p7,tDice:{value:m7},uFocal:si,uFall:{value:this.fall},uTop:{value:new ce(a,(i.slow+i.fast)/2)},uHeap:{value:new _n((o+s)/2,c,(s-o)/2+i.wide,(s-o)/2*.55+i.wide)},uPile:{value:new _n(i.high,.45,1.02,i.sinks)}},p={glslVersion:lt,uniforms:f,side:2,defines:_7[e]},m=new rn(l,new gt({...p,vertexShader:g7(s7),fragmentShader:g7(o7)}));m.renderOrder=1;let h=new rn(u,new gt({...p,vertexShader:g7(r7),fragmentShader:g7(n7),...oi}));h.renderOrder=3;let g=new rn(l9(12,40),new gt({...p,vertexShader:g7(a7),fragmentShader:g7(i7)})),_=new rn(d,new gt({...p,vertexShader:g7(l7),fragmentShader:g7(c7),...oi}));_.renderOrder=4,this.parts=[m,h,g,_];for(let e of this.parts)e.frustumCulled=!1,e.visible=!1}set share(e){this.fall.x=Math.min(1,e)*c5;for(let t of this.parts)t.visible=e>0&&e<1}hide(){this.share=0}dispose(){for(let{geometry:e,material:t}of this.parts)e.dispose(),t.dispose()}},r9=new WeakMap;function i9(e,t,n){let r=r9.get(t)??{};return r9.set(t,r),r[e]??=a9(e,t,n)}function a9(e,t,n){let r=u5[e],i=o9(t,n),{top:a,left:o,right:s,near:c}=i,l=f7(s9(t,.035/n.width,.075/n.tall),64,112),u=new le;u.setAttribute(`position`,new ot(new Float32Array(l.uv.length/2*3),3)),u.setAttribute(`uv`,new ot(l.uv,2)),u.setIndex(new ot(l.index,1));let d=m5(r,(e,t)=>n.at(e,t),(e,n)=>t.opacityAt(e,n)>.5,a),f=new Float32Array(d.length*4),p=new Float32Array(d.length*4);d.forEach(({u:t,v:n,goes:r,most:i,lands:a},o)=>{let[s,c,l]=[t9(o,.7548776662),t9(o,.5698402911),t9(o,.3819660113)],[u,d]=e===`chaff`?s<.7?[.04+.12*c*c,.0024+.0024*l]:[.018+.03*c,.007+.007*l]:[.01+.07*c**3,.008+.05*c**3*(.6+.4*l)];f.set([t,n,r,i],o*4),p.set([u,d,a,t9(o,.6180339887)],o*4)});let m=new Float32Array(224),h=new Float32Array(224);for(let e=0;e<e9;e++){let[t,n,i]=[t9(e+1,.7548776662),t9(e+1,.5698402911),t9(e+1,.3819660113)],l=e%2==0,u=l?.05+.1*i:a*(.15+.8*i),d=o+(s-o)*t;m.set([d,c+(n-.4)*.3,u,t9(e+1,.6180339887)],e*4);let f=l?.42+.42*n:r.from+r.down*(1-u/a)+.05;h.set([f,.55+.35*t,l?.34+.28*i:.22+.2*n,l?.9:.25],e*4)}return{outline:i,body:u,bits:c9({spot:f,own:p}),puffs:c9({puff:m,blows:h})}}function o9(e,t){let[n,r,i,a,o]=[0,1/0,-1/0,0,0];for(let s=0;s<e.rows;s+=2)for(let c=0;c<e.cols;c+=2){let[l,u]=[(c+.5)/e.cols,(s+.5)/e.rows];if(e.opacityAt(l,u)<=.5)continue;let{x:d,y:f,z:p}=t.at(l,u);n=Math.max(n,f),f>.45||(r=Math.min(r,d),i=Math.max(i,d),a+=p,o++)}return o>0?{top:n,left:r,right:i,near:a/o}:{top:Math.max(n,.1),left:-.2,right:.2,near:0}}function s9(e,t,n){let r=Object.create(e);return r.touches=(r,i,a,o)=>e.touches(r-t,i-n,a+t,o+n),r}function c9(e){let t=new x;t.setAttribute(`position`,new ot(new Float32Array(12),3)),t.setAttribute(`corner`,new ot(new Float32Array([-1,-1,1,-1,1,1,-1,1]),2)),t.setIndex([0,1,2,0,2,3]);for(let[n,r]of Object.entries(e))t.setAttribute(n,new y(r,4)),t.instanceCount=r.length/4;return t}function l9(e,t){let n=[],r=[];for(let i=0;i<=e;i++)for(let a=0;a<=t;a++){if(n.push(i/e,a/t*2*Math.PI),i===e||a===t)continue;let o=i*(t+1)+a;r.push(o,o+t+1,o+1,o+1,o+t+1,o+t+2)}let i=new le;return i.setAttribute(`position`,new ot(new Float32Array(n.length/2*3),3)),i.setAttribute(`ring`,new ot(new Float32Array(n),2)),i.setIndex(r),i}var u9=`// The damp air between the lens and the stone, lit by the phone and by the candles.
// The torch is at the eye, so along any line of sight the angle to its axis never
// changes: the beam is a soft bright veil that ends exactly where the light lands.
#include "light"

in vec2 vUv;
uniform sampler2D tScene;   // a = distance to what is seen
uniform sampler2D tMacro;
uniform mat4 uEye;          // camera to world
uniform vec2 uLens;         // tangent of the half angles
uniform float uTime;
uniform float uThick;
uniform float uTurn;        // changes every picture
uniform float uFlameAir;    // how much of a flame's light hangs in the air round it
uniform float uFlashAir;    // and how much of the flash, which whitens a photo taken from far away
out vec4 outColor;

const int STEPS = 10;
const float NEAR = 0.55;

float smoke(vec3 p) {
  vec3 q = p + vec3(0.05, 0.015, -0.03) * uTime;
  float a = texture(tMacro, q.xz * 0.21 + q.y * 0.17).r;
  float b = texture(tMacro, q.zy * 0.37 + q.x * 0.11 + 0.3).b;
  return smoothstep(0.25, 0.85, a * 0.62 + b * 0.5) * 1.9 + 0.12;
}

void main() {
  vec3 dir = mat3(uEye) * normalize(vec3((vUv * 2.0 - 1.0) * uLens, -1.0));
  vec3 eye = uEye[3].xyz;
  float seen = texture(tScene, vUv).a;
  float far = clamp(seen, NEAR + 0.01, 16.0);
  float c = dot(dir, uTorchDir);

  // A little unevenness hides the steps; more would show as grain, for this is drawn small.
  float shift = 0.5 + 0.22 * (fract(52.9829189 * fract(dot(gl_FragCoord.xy + uTurn * 5.588238, vec2(0.06711056, 0.00583715)))) - 0.5);
  float ratio = pow(far / NEAR, 1.0 / float(STEPS));
  float from = NEAR;
  vec3 sum = vec3(0.0);
  for (int i = 0; i < STEPS; i++) {
    float to = from * ratio;
    float t = mix(from, to, shift);
    sum += (torchLight(c, t) + uFlashAir * flashLight(c, t)) * (exp(-2.0 * uHaze * t) * smoke(eye + dir * t) * (to - from));
    from = to;
  }
  vec3 color = sum * uThick;

  // Each flame hangs in a ball of lit damp.
  for (int i = 0; i < CANDLES; i++) {
    if (uCandles[i].w <= 0.0) continue;
    vec3 to = uCandles[i].xyz - eye;
    float along = dot(to, dir);
    float off = sqrt(max(dot(to, to) - along * along, 0.0012));
    float glow = (atan((far - along) / off) + atan(along / off)) / off;
    color += uFlame * uCandles[i].w * glow * uThick * 3.0 * uFlameAir * exp(-uHaze * length(to));
  }
  if (uDay.w > 0.0) {
    vec3 to = uDay.xyz - eye;
    float along = dot(to, dir);
    float off = sqrt(max(dot(to, to) - along * along, 0.12));
    float glow = (atan((seen - along) / off) + atan(along / off)) / off;
    color += uDayColor * uDay.w * glow * uThick * 0.8 * exp(-uHaze * length(to));
  }
  outColor = vec4(color, 1.0);
}
`,d9=`// Halves a picture. The first step also adds the air and calms single bright points. Nothing
// gets past it that is no light: at the rim of what is thinner than a pixel the chip guesses, and
// one point darker than nothing would make the meter shut the whole picture down.
in vec2 vUv;
uniform sampler2D tFrom;
uniform sampler2D tAir;
uniform vec2 uTexel;
out vec4 outColor;

vec3 at(float x, float y) {
  vec2 uv = vUv + vec2(x, y) * uTexel;
  vec3 c = texture(tFrom, uv).rgb;
#ifdef FIRST
  c = clamp(c + texture(tAir, uv).rgb, 0.0, 6e4);
#endif
  return c;
}

float calm(vec3 c) {
#ifdef FIRST
  return 1.0 / (1.0 + max(c.r, max(c.g, c.b)) * 0.25);
#else
  return 1.0;
#endif
}

void main() {
  vec3 m = at(0.0, 0.0);
  vec3 a = at(-1.0, -1.0), b = at(1.0, -1.0), c = at(-1.0, 1.0), d = at(1.0, 1.0);
  vec3 l = at(-2.0, 0.0), r = at(2.0, 0.0), t = at(0.0, 2.0), u = at(0.0, -2.0);
  vec3 lt = at(-2.0, 2.0), rt = at(2.0, 2.0), lb = at(-2.0, -2.0), rb = at(2.0, -2.0);
  vec3 g0 = (a + b + c + d) * 0.25;
  vec3 g1 = (lt + l + t + m) * 0.25, g2 = (rt + r + t + m) * 0.25;
  vec3 g3 = (lb + l + u + m) * 0.25, g4 = (rb + r + u + m) * 0.25;
  float w0 = calm(g0) * 0.5, w1 = calm(g1) * 0.125, w2 = calm(g2) * 0.125, w3 = calm(g3) * 0.125, w4 = calm(g4) * 0.125;
  outColor = vec4((g0 * w0 + g1 * w1 + g2 * w2 + g3 * w3 + g4 * w4) / (w0 + w1 + w2 + w3 + w4), 1.0);
}
`,f9=`// What can be the matter with the phone's picture, beside being broken: breath on its lens, and a
// moment in it that is not now. Only the shader that is used meanwhile has this in it.

uniform sampler2D tHaze;       // the picture as through frosted glass
uniform sampler2D tVeil;       // and through a thicker one
uniform sampler2D tMacro;      // four slow noises
uniform sampler2D tFar;        // how much is far away here, and all around (far.frag.glsl)
uniform vec4 uTrouble;         // how much breath, how much of another moment, which breath this is
uniform vec2 uLens;            // tangent of the half angles
uniform vec3 uFarEnd;          // which way the far end of the place is, seen from the lens

// A small picture drawn large, without its squares showing.
vec3 smoothly(sampler2D small, vec2 uv) {
  vec2 size = vec2(textureSize(small, 0));
  vec2 at = uv * size - 0.5, f = fract(at), g = 1.0 - f;
  at -= f;
  vec2 a = g * g * g / 6.0, b = (4.0 - 6.0 * f * f + 3.0 * f * f * f) / 6.0, d = f * f * f / 6.0;
  vec2 low = a + b, high = 1.0 - low;
  vec2 p = (at - 0.5 + b / low) / size, q = (at + 1.5 + d / high) / size;
  return (texture(small, p).rgb * low.x + texture(small, vec2(q.x, p.y)).rgb * high.x) * low.y +
         (texture(small, vec2(p.x, q.y)).rgb * low.x + texture(small, q).rgb * high.x) * high.y;
}

// ---- breath on the lens ----

// How thick it lies here, 0..1: most in the middle and below. It dries from its edge inward, in patches.
float breathAt(vec2 uv) {
  vec2 at = uv * vec2(uAspect, 1.0);
  float away = length((uv - vec2(0.5, 0.42)) * vec2(uAspect * 2.3, 1.7));
  vec2 own = uTrouble.z * vec2(0.37, 0.71);
  float patches = texture(tMacro, at * 0.50 + own).r * 0.62 + texture(tMacro, at * 1.7 + own.yx).g * 0.38 - 0.5;
  float dries = 0.08 + 0.50 * smoothstep(0.1, 1.25, away) + 0.85 * patches;
  return smoothstep(-0.12, 0.42, uTrouble.x - dries) * uTrouble.x;
}

// The drop in this square, if there is one: which way it bends the light, and how much of it is here.
vec3 dropAt(vec2 at, float many, int layer) {
  ivec2 square = ivec2(floor(at));
  vec3 own = hash(square, ivec2(4096), layer);
  if (own.z > many) return vec3(0.0);
  vec3 more = hash(square, ivec2(4096), layer + 1);
  float wide = 0.06 + 0.24 * more.x * more.x * more.x;
  vec2 to = (fract(at) - wide * 1.2 - own.xy * (1.0 - 2.4 * wide)) / wide;
  // None of them is quite round.
  float c = cos(more.y * 6.3), s = sin(more.y * 6.3);
  vec2 along = vec2(c * to.x + s * to.y, c * to.y - s * to.x) * vec2(0.86, 1.12);
  float r = dot(along, along);
  if (r > 1.6) return vec3(0.0);
  return vec3(to, 1.0 - smoothstep(0.55, 1.0, r * (1.0 + 0.3 * more.z * along.x)));
}

vec3 throughBreath(vec3 color, vec2 uv, float thick) {
  vec3 all = (texture(tVeil, vec2(0.5)).rgb * 2.0 + texture(tVeil, vec2(0.2, 0.25)).rgb + texture(tVeil, vec2(0.8, 0.25)).rgb +
              texture(tVeil, vec2(0.2, 0.75)).rgb + texture(tVeil, vec2(0.8, 0.75)).rgb) / 6.0;
  // Light is scattered on its way through: a little at first, then so often that only its brightness is left.
  vec3 veil = smoothly(tVeil, uv);
  vec3 milk = mix(smoothly(tHaze, uv), veil, 0.25 + 0.55 * thick) * 1.15 + all * (0.10 + 0.32 * thick);
  float clear = exp(-4.8 * thick * sqrt(thick));
  // It is no even veil but thousands of droplets.
  vec2 at = uv * vec2(uAspect, 1.0);
  vec2 frost = texture(tNoise, at * 1.31 + uTrouble.z * 0.13).rg - 0.5;
  milk *= 1.0 + (frost.x * 0.22 + frost.y * 0.16) * (1.0 - 0.5 * thick);
  color = mix(milk, color, clear);
  // Where it dries some of them have drawn together. Each shows the room small and upside down.
  float drying = smoothstep(0.01, 0.14, thick) * smoothstep(0.98, 0.55, uTrouble.x);
  if (drying > 0.0) {
    vec3 drop = dropAt(mat2(0.86, 0.51, -0.51, 0.86) * at * 46.0 + uTrouble.z, 0.30 * drying, 7);
    vec3 other = dropAt(mat2(0.57, -0.82, 0.82, 0.57) * at * 83.0 - uTrouble.z, 0.34 * drying, 11);
    if (other.z > drop.z) drop = other;
    vec3 room = texture(tHaze, uv - drop.xy * vec2(0.16 / uAspect, 0.16)).rgb;
    color = mix(color, room * (1.25 - 0.45 * dot(drop.xy, drop.xy)) + veil * 0.15, 0.62 * drop.z * drying);
  }
  return color;
}

// ---- another moment ----

// It comes in jerks, and its rows do not quite hold together.
vec2 unsteady(vec2 uv, float picture) {
  vec3 jerk = hash(ivec2(int(picture) / 3, 5), ivec2(1024), 3) - 0.5;
  float t = picture / 30.0;
  uv += uTrouble.y * vec2(jerk.x * 0.010, jerk.y * 0.005);
  uv.x += uTrouble.y * (0.0045 * sin(uv.y * 8.0 + t * 4.1) + 0.0016 * sin(uv.y * 57.0 - t * 19.0));
  return uv;
}

// 0 near .. 1 so far away that nothing is left of it but light (and the same in far.frag.glsl).
float farAway(vec2 uv) {
  float d = texture(tScene, uv).a / 15.0;
  return 1.0 - exp(-d * d * d);
}

// How much light comes from there. Water in the joints of a floor shows what is far away too; it
// would draw lines in the dark, so what is far away counts only if things beside it are as well.
float shines(vec2 uv) {
  float own = farAway(uv);
  vec2 around = texture(tFar, uv).rg;
  vec2 alike = around / max(own, 0.001);
  return mix(own * smoothstep(0.30, 0.90, alike.x) * smoothstep(0.05, 0.25, alike.y), around.y, 0.45);
}

vec3 foreseen(vec3 color, vec2 uv, vec2 further, float r2) {
  // It comes from the far end most of all, and eats into whoever stands before it.
  float toward = dot(normalize(vec3((uv * 2.0 - 1.0) * uLens, -1.0)), uFarEnd);
  // The phone holds it down where much of the picture is far away: a hall is not to be a white wall.
  float held = 1.35 / (1.0 + 7.0 * textureLod(tFar, vec2(0.5), 16.0).r);
  float light = mix(shines(uv), shines(further), 0.36) * held * (0.14 + 1.15 * exp((toward - 1.0) * 32.0));
  float tone = dot(color, LUMA);
  color = mix(color, vec3(0.84, 1.00, 1.12) * tone, 0.90) + vec3(0.80, 1.00, 1.13) * light * 0.95;
  return color * (1.0 - 0.80 * smoothstep(0.12, 1.30, r2));
}
`,p9=6,m9={bloom:.09,noise:1.5,thick:5e-4,flashAir:1,toe:.7,meterAim:.16,gloom:.89,gloomPower:.35,leastGain:.1,mostGain:7},h9={torn:0,blank:0,light:0},g9=(e,t,n={})=>new gt({glslVersion:lt,vertexShader:mi,fragmentShader:ui(e),uniforms:t,defines:n,depthTest:!1,depthWrite:!1}),_9=(e,t,n={})=>new te(e,t,{type:st,depthBuffer:!1,minFilter:P,magFilter:P,...n}),eS=`// What the phone does to the light: a small plastic lens, a small hot sensor, and
// software trying to make the best of it. Everything on screen passes through here,
// which is why coded stone and a still picture of a demon look like one recording.
in vec2 vUv;
uniform sampler2D tScene;
uniform sampler2D tAir;
uniform sampler2D tBloom;
uniform sampler2D tGain;
uniform sampler2D tNoise;
uniform vec2 uTexel;
uniform float uAspect;     // width / height
uniform vec4 uGrain;       // two offsets, changed about thirty times a second
uniform float uBloom;
uniform float uNoise;
uniform float uToe;        // how hard the shadows are crushed: 0 not at all
uniform vec4 uFault;       // the picture breaks: how torn it is, how empty, how bright where it is empty, and which picture this is
out vec4 outColor;

#include "develop"
#include "noise"
#ifdef TROUBLED
#include "trouble"
#endif

vec3 look(vec2 uv) {
  return texture(tScene, uv).rgb;
}

// As when a phone loses part of what it is recording: bands slip to the side, wide ones and
// narrow ones in them, and here and there a block keeps only one colour.
vec2 tear(vec2 uv, float torn, int picture) {
  const ivec2 ALL = ivec2(64);
  vec3 wide = hash(ivec2(int(uv.y * 7.0 + hash(ivec2(1), ALL, picture).x), 11), ALL, picture);
  vec3 narrow = hash(ivec2(int(uv.y * 46.0), 23), ALL, picture);
  float slip = (wide.x < 0.7 * torn ? (wide.y - 0.5) * 0.5 : 0.0) + (narrow.x < 0.4 * torn ? (narrow.y - 0.5) * 0.16 : 0.0);
  uv.x = fract(uv.x + slip * torn);
  vec2 blocks = vec2(14.0, 30.0);
  if (wide.z < 0.65 * torn && hash(ivec2(uv * blocks), ALL, picture + 7).x < 0.55 * torn) uv = (floor(uv * blocks) + 0.5) / blocks;
  return uv;
}

void main() {
  vec2 off = (vUv - 0.5) * vec2(uAspect, 1.0) * 2.0;
  float r2 = dot(off, off);
  vec2 uv = vUv;

  // Soft toward the corners, with a trace of colour fringing.
  vec2 fringe = (vUv - 0.5) * r2 * 0.0021;
  if (uFault.x > 0.0) {
    uv = tear(vUv, uFault.x, int(uFault.w));
    fringe.x += 0.02 * uFault.x;
  }
#ifdef TROUBLED
  if (uTrouble.y > 0.0) uv = unsteady(uv, uFault.w);
#endif
  float soft = 0.42 + 1.15 * r2;
  vec2 e = uTexel * soft;
  vec3 middle = look(uv);
  middle.r = texture(tScene, uv + fringe).r;
  middle.b = texture(tScene, uv - fringe).b;
  vec3 around = 0.25 * (look(uv + vec2(e.x, e.y * 0.4)) + look(uv + vec2(-e.x * 0.4, e.y)) +
                        look(uv - vec2(e.x, e.y * 0.4)) + look(uv - vec2(-e.x * 0.4, e.y)));
  float edge = smoothstep(0.1, 1.1, r2);
  // The phone sharpens the middle a little too much, as phones do.
  vec3 color = mix(max(middle + (middle - around) * 0.22, 0.0), mix(middle, around, 0.8), edge);

  color += texture(tAir, uv).rgb;
  color = mix(color, texture(tBloom, uv).rgb, uBloom);
#ifdef TROUBLED
  // Another moment lies over it, already a little further on.
  vec2 further = (uv - 0.5) * 0.972 + vec2(0.519, 0.493);
  if (uTrouble.y > 0.0) color = mix(color, look(further), 0.40 * uTrouble.y);
  float breath = uTrouble.x > 0.0 ? breathAt(vUv) : 0.0;
  if (breath > 0.0) color = throughBreath(color, vUv, breath);
#endif

  float gain = texelFetch(tGain, ivec2(0), 0).r;
  color *= gain;
  color *= corners(r2);
#ifdef TROUBLED
  if (uTrouble.y > 0.0) color = mix(color, foreseen(color, uv, further, r2), uTrouble.y);
#endif

  // Sensor noise: grows as light falls and as the phone turns up the gain. A fine
  // grain, and slower blotches of false colour left behind by the noise reduction.
  vec3 fine = texture(tNoise, gl_FragCoord.xy / 256.0 + uGrain.xy).rgb - 0.5;
  vec3 slow = texture(tNoise, gl_FragCoord.xy / 1180.0 + uGrain.zw).rgb - 0.5;
  float light = dot(color, LUMA);
  float amount = uNoise * (0.0056 + 0.062 * sqrt(max(light, 0.0)) / (1.0 + 2.0 * light)) * (0.45 + 0.40 * gain);
  color += amount * (vec3(fine.g) * 1.25 + (fine - fine.g) * 0.55);
  color += amount * (slow - dot(slow, vec3(0.3333))) * 0.9;

  color = film(max(color - 0.0012, 0.0) * 0.86);

  float tone = dot(color, LUMA);
  color = mix(vec3(tone), color * grade(tone), 0.90);

  color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));
  // Night footage has no shadows, only black: what is dim goes under, what is lit stays.
  vec3 dim = 1.0 - color;
  dim *= dim;
#ifdef TROUBLED
  // Milk has no black in it.
  dim *= 1.0 - 0.8 * breath;
#endif
  color *= 1.0 - uToe * dim * dim;
  color += (texture(tNoise, gl_FragCoord.xy / 256.0 + uGrain.yx).b - 0.5) / 255.0;
  color = mix(color, vec3(uFault.z), uFault.y);
  outColor = vec4(color, 1.0);
}
`.replace(`#include "trouble"`,()=>f9),tS=class{renderer;scene;look=m9;fault=null;trouble=null;air=_9(4,4);downs=[];ups=[];gains;exposed=_9(4,4);photoGain;settle=!0;shaking=_9(4,4);noAir=new j(new Uint8Array(4),1,1);throes=gi(0,0);beyond=_9(4,4,{generateMipmaps:!0,minFilter:i});breath={left:0,number:0};airPass;firstDown=g9(d9,{tFrom:{value:null},tAir:{value:null},uTexel:{value:new ce}},{FIRST:1});down=g9(d9,{tFrom:{value:null},uTexel:{value:new ce}});up=g9(`// Doubles a picture softly and adds it to the next sharper one.
in vec2 vUv;
uniform sampler2D tFrom;
uniform sampler2D tSharper;
uniform vec2 uTexel;
uniform float uSpread;
out vec4 outColor;
void main() {
  vec3 sum = texture(tFrom, vUv).rgb * 4.0;
  vec2 e = uTexel;
  sum += (texture(tFrom, vUv + vec2(-e.x, 0)).rgb + texture(tFrom, vUv + vec2(e.x, 0)).rgb +
          texture(tFrom, vUv + vec2(0, -e.y)).rgb + texture(tFrom, vUv + vec2(0, e.y)).rgb) * 2.0;
  sum += texture(tFrom, vUv - e).rgb + texture(tFrom, vUv + e).rgb +
         texture(tFrom, vUv + vec2(-e.x, e.y)).rgb + texture(tFrom, vUv + vec2(e.x, -e.y)).rgb;
  outColor = vec4(mix(texture(tSharper, vUv).rgb, sum / 16.0, uSpread), 1.0);
}
`,{tFrom:{value:null},tSharper:{value:null},uTexel:{value:new ce},uSpread:{value:.62}});meter=g9(`// The phone's light meter: looks mostly at the middle, follows with a short delay, and
// has limits. In the dark it gives up and lets the picture be black.
uniform sampler2D tSmall;
uniform sampler2D tBefore;
uniform float uSeconds;
uniform vec4 uMeter;    // aim, least gain, most gain, 1 = jump straight there
uniform vec2 uGloom;    // gain at brightness 1 on the dark side, and how it grows as light falls
out vec4 outColor;
void main() {
  float sum = 0.0, weight = 0.0;
  for (int y = 0; y < 9; y++) {
    for (int x = 0; x < 6; x++) {
      vec2 uv = (vec2(x, y) + 0.5) / vec2(6.0, 9.0);
      vec2 off = (uv - vec2(0.5, 0.53)) * vec2(1.7, 2.6);
      float w = exp(-dot(off, off) * 2.2);
      vec3 c = textureLod(tSmall, uv, 0.0).rgb;
      float light = dot(c, vec3(0.25, 0.65, 0.10));
      sum += pow(clamp(light, 0.0, 40.0), 1.35) * w;
      weight += w;
    }
  }
  float seen = pow(sum / weight, 1.0 / 1.35);
  // Bright scenes are held at the aim. Dim ones are only partly made up for, as a camera
  // set for night does, so a dark place stays dark.
  float wanted = min(uMeter.x / (seen + 0.004), uGloom.x * pow(seen + 1e-5, -uGloom.y));
  wanted = clamp(wanted, uMeter.y, uMeter.z);
  float before = texelFetch(tBefore, ivec2(0), 0).r;
  if (!(before > 0.0) || uMeter.w > 0.5) before = wanted;
  // Quick to protect, slow to recover: a flash is over before the picture is right, and
  // leaves it black for a moment.
  float pace = wanted < before ? mix(0.045, 0.16, smoothstep(0.15, 0.6, wanted / before)) : 0.85;
  float gain = before * pow(wanted / before, 1.0 - exp(-uSeconds / pace));
  outColor = vec4(gain, seen, wanted, 1.0);
}
`,{tSmall:{value:null},tBefore:{value:null},uSeconds:{value:0},uMeter:{value:new _n},uGloom:{value:new ce}});noise=nS();shutter=g9(`// What a photograph does to a picture that the screen does not show: the hand moved while
// the shutter was open, and the lens may have been sharp somewhere else. Done to the light
// itself, before the phone develops it, so that bright points draw lines and discs.
in vec2 vUv;
uniform sampler2D tScene;
uniform sampler2D tNoise;
uniform vec2 uMove;       // how far the picture moved, as a share of its width and height
uniform vec2 uSoft;       // radius of a point out of focus, likewise
out vec4 outColor;

const int TAPS = 44;

void main() {
  vec2 dice = texture(tNoise, gl_FragCoord.xy / 256.0).rg;
  vec3 sum = vec3(0.0);
  for (int i = 0; i < TAPS; i++) {
    float t = (float(i) + dice.x) / float(TAPS);
    // A golden spiral fills a disc evenly; the movement runs through it out of step.
    float angle = float(i) * 2.39996 + dice.y * 6.2832;
    vec2 disc = vec2(cos(angle), sin(angle)) * sqrt(t);
    float along = fract(float(i) * 0.61803 + dice.y) - 0.5;
    sum += clamp(texture(tScene, vUv + disc * uSoft + along * uMove).rgb, 0.0, 60.0);
  }
  outColor = vec4(sum / float(TAPS), texture(tScene, vUv).a);
}
`,{tScene:{value:null},tNoise:{value:this.noise},uMove:{value:new ce},uSoft:{value:new ce}});finish=g9(eS,{tScene:{value:null},tAir:{value:null},tBloom:{value:null},tGain:{value:null},tNoise:{value:this.noise},uTexel:{value:new ce},uAspect:{value:1},uGrain:{value:new _n},uBloom:{value:m9.bloom},uNoise:{value:1},uToe:{value:0},uFault:{value:new _n}});troubled;shake=g9(`// A voice too loud for the phone. The springs that hold its lens steady swing with it: the picture is
// thrown about, nothing in it stays sharp, and because its rows are read one after another it bends.
// Drawn at half the size: there is nothing small left to be seen.
in vec2 vUv;
uniform sampler2D tFrom;       // the room and its air, small and already a little soft
uniform sampler2D tScene;      // a = distance
uniform vec2 uPath[PLACES];    // where the picture is while the shutter is open
uniform vec4 uSlip;            // how far the rows slip to the side and up, where in their swing they begin, radians from the lowest to the highest
uniform vec2 uSoft;            // radius of a point
out vec4 outColor;

const int TAPS = 28;

// Beyond its edges the picture is folded back.
vec2 inside(vec2 uv) {
  return 1.0 - abs(1.0 - abs(uv));
}

void main() {
  float swing = vUv.y * uSlip.w + uSlip.z;
  vec2 from = vUv + uSlip.xy * vec2(sin(swing) + 0.4 * sin(swing * 2.7 + 1.0), cos(swing * 1.4));
  vec3 sum = vec3(0.0);
  for (int i = 0; i < TAPS; i++) {
    // A golden spiral fills the disc; the way of the lens runs through it out of step.
    float along = fract((float(i) + 0.5) * 0.61803) * (float(PLACES) - 1.001);
    int place = int(along);
    vec2 way = mix(uPath[place], uPath[place + 1], fract(along));
    float angle = float(i) * 2.39996;
    vec2 disc = vec2(cos(angle), sin(angle)) * sqrt((float(i) + 0.5) / float(TAPS));
    sum += texture(tFrom, inside(from + way + disc * uSoft)).rgb;
  }
  outColor = vec4(sum / float(TAPS), texture(tScene, inside(from + uPath[PLACES / 2])).a);
}
`,{tFrom:{value:null},tScene:{value:null},uPath:{value:Array.from({length:12},()=>new ce)},uSlip:{value:new _n},uSoft:{value:new ce}},{PLACES:12});far=g9(`// For another moment (trouble.glsl): how much of what is seen here is so far away that nothing is
// left of it but light, and how much of what is around. Drawn very small.
in vec2 vUv;
uniform sampler2D tScene;   // a = distance
uniform vec2 uTexel;        // one pixel of this small picture
uniform float uAspect;
out vec4 outColor;

float farAway(vec2 uv) {
  float d = texture(tScene, uv).a / 15.0;
  return 1.0 - exp(-d * d * d);
}

void main() {
  float here = 0.0, around = 0.0;
  for (int i = 0; i < 16; i++) here += farAway(vUv + (vec2(i & 3, i >> 2) - 1.5) * 0.25 * uTexel);
  vec2 way = vec2(1.0, 0.0);
  for (int i = 0; i < 32; i++) {
    way = mat2(-0.7374, 0.6755, -0.6755, -0.7374) * way;
    around += farAway(vUv + way * vec2(0.05 / uAspect, 0.05) * sqrt((float(i) + 0.5) / 32.0));
  }
  outColor = vec4(here / 16.0, around / 32.0, 0.0, 1.0);
}
`,{tScene:{value:null},uTexel:{value:new ce},uAspect:{value:1}});constructor(e,t,n){this.renderer=e,this.scene=new te(4,4,{type:st,samples:n,minFilter:P,magFilter:P}),this.airPass=g9(u9,{...fi,tScene:{value:this.scene.texture},tMacro:{value:t},uEye:{value:new _},uLens:{value:new ce},uTime:{value:0},uThick:{value:m9.thick},uFlashAir:{value:m9.flashAir},uTurn:{value:0}}),this.noAir.needsUpdate=!0,this.troubled=g9(eS,{...this.finish.uniforms,tHaze:{value:null},tVeil:{value:null},tMacro:{value:t},tFar:{value:this.beyond.texture},uTrouble:{value:new _n},uLens:this.airPass.uniforms.uLens,uFarEnd:{value:new pn}},{TROUBLED:1});for(let e=0;e<p9;e++)this.downs.push(_9(4,4)),e<5&&this.ups.push(_9(4,4));let r=()=>new te(1,1,{type:st,depthBuffer:!1,minFilter:se,magFilter:se});this.gains=[r(),r()],this.photoGain=r()}resize(e,t){this.scene.setSize(e,t),this.air.setSize(Math.ceil(e/4),Math.ceil(t/4));let n=e,r=t;for(let e=0;e<p9;e++)n=Math.max(2,Math.ceil(n/2)),r=Math.max(2,Math.ceil(r/2)),this.downs[e].setSize(n,r),this.ups[e]?.setSize(n,r)}settleNow(){this.settle=!0}warm(){this.shutter.uniforms.tScene.value=this.air.texture,hi(this.renderer,this.shutter,this.exposed),this.shake.uniforms.tFrom.value=this.shake.uniforms.tScene.value=this.air.texture,hi(this.renderer,this.shake,this.shaking),this.far.uniforms.tScene.value=this.air.texture,hi(this.renderer,this.far,this.beyond);let e=new te(4,4,{depthBuffer:!1});hi(this.renderer,this.troubled,e),e.dispose()}develop(e,t,n,r,i=null){let{renderer:a,look:o}=this,s=this.scene;if(i&&(i.soft>0||i.move.x!==0||i.move.y!==0)){(this.exposed.width!==s.width||this.exposed.height!==s.height)&&this.exposed.setSize(s.width,s.height);let e=this.shutter.uniforms;e.tScene.value=s.texture,e.uMove.value.set(i.move.x,i.move.y),e.uSoft.value.set(i.soft*s.height/s.width,i.soft),hi(a,this.shutter,this.exposed),s=this.exposed}let c=Math.floor(t*30+1e-4),l=this.airPass.uniforms;l.tScene.value=s.texture,l.uEye.value.copy(e.matrixWorld);let u=Math.tan(e.fov*Math.PI/360);l.uLens.value.set(u*e.aspect,u),l.uTime.value=t,l.uThick.value=o.thick,l.uFlashAir.value=o.flashAir,l.uTurn.value=c%64,hi(a,this.airPass,this.air);let d=s.texture,f={width:s.width,height:s.height};for(let e=0;e<p9;e++){let t=e===0?this.firstDown:this.down;t.uniforms.tFrom.value=d,e===0&&(t.uniforms.tAir.value=this.air.texture),t.uniforms.uTexel.value.set(1/f.width,1/f.height),hi(a,t,this.downs[e]),d=this.downs[e].texture,f=this.downs[e]}for(let e=4;e>=0;e--){let t=this.up.uniforms,n=e===4?this.downs[5]:this.ups[e+1];t.tFrom.value=n.texture,t.tSharper.value=this.downs[e].texture,t.uTexel.value.set(1/n.width,1/n.height),hi(a,this.up,this.ups[e])}let[p,m]=this.gains,h=i?this.photoGain:m,g=this.meter.uniforms;g.tSmall.value=this.downs[4].texture,g.tBefore.value=p.texture,g.uSeconds.value=n,g.uMeter.value.set(o.meterAim,o.leastGain,o.mostGain,i||this.settle?1:0),g.uGloom.value.set(o.gloom,o.gloomPower),hi(a,this.meter,h),i||(this.gains=[m,p],this.settle=!1);let{mist:_,vision:v,shake:y}=this.trouble??_i;_>this.breath.left+.1&&(this.breath.number=c%89),this.breath.left=_;let b=this.air.texture;y>0&&(s=this.shakeUp(y,t,s),b=this.noAir);let x=_>0||v>0?this.troubled:this.finish;if(x===this.troubled){let t=x.uniforms;t.tHaze.value=this.ups[2].texture,t.tVeil.value=this.ups[4].texture,t.uTrouble.value.set(_,v,this.breath.number,0),t.uFarEnd.value.set(0,0,-1).transformDirection(e.matrixWorldInverse),v>0&&this.lookFar(s)}let S=x.uniforms,ee=new I(c);S.uGrain.value.set(ee.next(),ee.next(),ee.next(),ee.next()),S.tScene.value=s.texture,S.tAir.value=b,S.tBloom.value=this.ups[y>0?2:0].texture,S.tGain.value=h.texture,S.uTexel.value.set(1/s.width,1/s.height),S.uAspect.value=s.width/s.height,S.uBloom.value=o.bloom,S.uNoise.value=o.noise,S.uToe.value=o.toe;let{torn:C,blank:w,light:T}=this.fault??h9;S.uFault.value.set(C,w,T,c%1024),hi(a,x,r),s===this.exposed&&this.exposed.dispose()}lookFar(e){let{beyond:t,far:{uniforms:n},downs:{2:r}}=this;(t.width!==r.width||t.height!==r.height)&&t.setSize(r.width,r.height),n.tScene.value=e.texture,n.uTexel.value.set(1/r.width,1/r.height),n.uAspect.value=e.width/e.height,hi(this.renderer,this.far,t)}shakeUp(e,t,n){let{shaking:r,throes:i,downs:[a,o]}=this;(r.width!==a.width||r.height!==a.height)&&r.setSize(a.width,a.height);let{path:s,slip:c,soft:l}=gi(e,t,i),u=n.height/n.width,d=this.shake.uniforms;return d.tFrom.value=o.texture,d.tScene.value=n.texture,d.uPath.value.forEach((e,t)=>e.set(s[t*2]*u,s[t*2+1])),d.uSlip.value.set(c.x*u,c.y,c.from,9),d.uSoft.value.set(l*u,l),hi(this.renderer,this.shake,r),r}};function nS(){let e=new I(`sensor`),t=new Uint8Array(262144);for(let n=0;n<t.length;n++)t[n]=Math.max(0,Math.min(255,127.5+e.gauss()*46));let n=new j(t,256,256,he);return n.wrapS=n.wrapT=an,n.minFilter=n.magFilter=P,n.needsUpdate=!0,n}var rS=`// Four slow, tiling noises (0..1) used to break up everything large: damp, stains, haze.
#include "noise"
in vec2 vUv;
out vec4 outColor;
void main() {
  outColor = vec4(fbm(vUv, 4, 1, 5), fbm(vUv, 5, 21, 5), fbm(vUv, 8, 41, 4), fbm(vUv, 3, 61, 6)) * 0.95 + 0.5;
}
`,iS=`// Stone, plaster, marble, wood, iron, brick, earth, bark, straw, sand, concrete, fallen leaves and slate, made by code. Two passes:
// STAGE 0 writes the relief (height and masks), STAGE 1 the finished maps from it.
//
//   colour map:  rgb = colour (stored as its square root), a = how open the spot is
//   detail map:  rg = normal, b = roughness, a = height

#include "noise"

in vec2 vUv;
uniform sampler2D tRelief;
uniform float uTexel;
uniform float uDepth;   // how deep the relief is, in tile widths

#define LIMESTONE 0
#define FLAG 1
#define PLASTER 2
#define MARBLE 3
#define WOOD 4
#define IRON 5
#define BRICK 6
#define SOIL 7
#define BARK 8
#define STRAW 9
#define SAND 10
#define CONCRETE 11
#define LEAVES 12
#define SLATE 13

#if STAGE == 0
out vec4 outRelief;

vec2 warp(vec2 uv, int period, float amount, int seed) {
  return uv + amount * vec2(fbm(uv, period, seed, 3), fbm(uv, period, seed + 7, 3));
}

// Holes with ragged edges, crowded in some places and missing in others.
float pits(vec2 uv, int period, int seed, float crowd) {
  float n = noise(uv * float(period), ivec2(period), seed)
          + 0.55 * noise(uv * float(period * 2), ivec2(period * 2), seed + 1)
          + 0.30 * noise(uv * float(period * 4), ivec2(period * 4), seed + 2);
  float edge = mix(1.05, 0.42, crowd);
  return smoothstep(edge, edge + 0.22, n);
}

// Stone breaks in short straight runs that meet at corners. Only part of the net is
// open, and it narrows to nothing where it ends.
float cracks(vec2 uv, int period, int seed, float width, float reach) {
  vec3 c = cells(warp(uv, period * 5, 0.10 / float(period), seed + 3), period, seed);
  float line = c.y - c.x;
  float open_ = smoothstep(0.06, 0.34, fbm(uv, period, seed + 9, 3) + reach);
  float wide = width * (0.25 + 0.9 * open_);
  return smoothstep(wide, wide * 0.1, line) * smoothstep(0.0, 0.25, open_);
}

// Things that have fallen, one to a cell: x = how high above the ground (0 where nothing lies),
// y = a number of its own, zw = where on it, along and across. \`long_\` and \`wide\` in cells.
vec4 litter(vec2 uv, int period, int seed, float long_, float wide) {
  vec2 p = uv * float(period);
  ivec2 i = ivec2(floor(p));
  vec4 top = vec4(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec3 h = hash(i + ivec2(x, y), ivec2(period), seed), k = hash(i + ivec2(x, y), ivec2(period), seed + 1);
    if (k.x > 0.72) continue;
    float a = h.z * 6.2832;
    vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * (p - vec2(i) - vec2(x, y) - h.xy);
    float size = 0.65 + 0.5 * k.y;
    q /= long_ * size;
    q.y += 0.22 * (k.z - 0.5) * (1.0 - q.x * q.x);                             // bent
    float broadest = wide * (1.0 - q.x * q.x) * (1.0 + 0.35 * q.x);
    float over = 1.0 - abs(q.y) / max(broadest, 1e-4);
    if (abs(q.x) >= 1.0 || over <= 0.0) continue;
    float rib = smoothstep(0.09, 0.0, abs(q.y)) + 0.22 * smoothstep(0.20, 0.0, abs(fract(q.x * 4.0 + abs(q.y) * 1.7 + h.x) - 0.5));
    // Dry ones curl: the rim or the tip stands up.
    float high = 0.45 + 0.5 * k.z * q.x + 0.35 * (1.0 - over) * h.y - 0.10 * rib * step(0.1, wide) + 0.25 * k.x;
    high = max(high, 0.05) * smoothstep(0.0, 0.10, over);
    if (high > top.x) top = vec4(high, fract(k.x * 13.7), q);
  }
  return top;
}

// Plates that have grown apart, with furrows between them: \`wide.x\` across, \`wide.y\` along (in tile
// widths). x = how far it is to the nearest furrow's middle, as shares of its width, y = the same in
// tile widths, z = a number per plate.
vec3 plates(vec2 uv, ivec2 period, vec2 wide, int seed) {
  vec2 p = uv * vec2(period), f = fract(p), one = vec2(8.0);
  ivec2 i = ivec2(floor(p));
  vec2 middles[9];
  float numbers[9];
  float number = 0.0;
  int mine = 0;
  for (int k = 0; k < 9; k++) {
    vec2 cell = vec2(k % 3 - 1, k / 3 - 1);
    vec3 h = hash(i + ivec2(cell), period, seed);
    middles[k] = cell + 0.04 + 0.92 * h.xy - f;
    numbers[k] = h.z;
    if (dot(middles[k], middles[k]) < dot(one, one)) { one = middles[k]; number = h.z; mine = k; }
  }
  vec2 near = vec2(9.0);
  for (int k = 0; k < 9; k++) {
    if (k == mine) continue;
    vec2 n = normalize(middles[k] - one);
    float d = dot(0.5 * (one + middles[k]), n) / length(n * vec2(period));
    // Not all of them have parted: some pairs still hold together.
    float parted = 0.16 + 0.84 * smoothstep(0.20, 0.55, fract((number + numbers[k]) * 13.0));
    near = min(near, vec2(d / (mix(wide.y, wide.x, abs(n.x)) * parted), d));
  }
  return vec3(near, number);
}

vec4 relief(vec2 uv) {
#if KIND == LIMESTONE
  // Dressed blocks: tool strokes nearly worn away, a dark crust that has come off in
  // scabs, and the pale soft stone under it eaten into holes.
  float broad = fbm(uv, 3, 11, 5);
  float strokes = slant(warp(uv, 6, 0.012, 21), 54, 7, 31) * smoothstep(-0.25, 0.35, fbm(uv, 4, 41, 3));
  float field = fbm(warp(uv, 5, 0.05, 91), 4, 101, 6);
  float bare = smoothstep(0.13, 0.20, field);
  float hole = pits(warp(uv, 9, 0.012, 51), 26, 61, smoothstep(-0.05, 0.4, fbm(uv, 4, 71, 3)) * 0.9);
  float specks = pits(uv, 84, 81, 0.62);
  float crack = cracks(uv, 3, 131, 0.016, -0.12);
  float grit = fbm(uv, 64, 111, 3);
  float h = 0.66 + 0.24 * broad + 0.06 * strokes * (1.0 - bare) - 0.10 * bare - 0.30 * hole - 0.12 * specks
          - 0.30 * crack + 0.08 * grit;
  return vec4(h, max(hole, crack), bare, broad);

#elif KIND == FLAG
  // Floor slabs: split along their bedding, then polished by feet for centuries.
  float t = fbm(warp(uv, 4, 0.03, 12), 3, 13, 6) * 3.4 + 0.5;
  float steps = (floor(t) + smoothstep(0.30, 0.55, fract(t))) / 3.4;
  float broad = fbm(uv, 2, 23, 4);
  float wear = smoothstep(-0.3, 0.3, fbm(uv, 3, 33, 3));
  float scratch = smoothstep(0.52, 0.8, abs(slant(warp(uv, 5, 0.02, 43), 120, 3, 53))) * step(0.1, broad);
  float hole = pits(warp(uv, 9, 0.014, 63), 30, 73, smoothstep(0.05, 0.5, fbm(uv, 5, 93, 3)) * 0.85);
  float specks = pits(uv, 96, 103, 0.45);
  float crack = cracks(uv, 3, 113, 0.013, -0.12);
  float grit = fbm(uv, 48, 83, 4) * mix(1.0, 0.35, wear);
  float h = 0.56 + 0.28 * steps + 0.18 * broad - 0.05 * scratch - 0.16 * hole - 0.07 * specks - 0.22 * crack + 0.10 * grit;
  return vec4(h, max(max(hole, crack), 0.6 * specks), scratch, broad);

#elif KIND == PLASTER
  // Lime plaster over rubble: crazed, blistered, and gone in patches.
  vec2 w = warp(uv, 5, 0.035, 14);
  float lossField = fbm(w, 3, 24, 5) + 0.16 * fbm(uv, 24, 34, 3);
  float loss = smoothstep(0.155, 0.185, lossField);
  float crack = cracks(uv, 4, 44, 0.020, -0.02);
  crack = max(crack, 0.6 * cracks(uv, 9, 64, 0.022, -0.10));
  // Hairlines, only seen up close.
  vec3 craze = cells(warp(uv, 9, 0.05, 74), 11, 84);
  crack = max(crack, 0.32 * smoothstep(0.03, 0.0, craze.y - craze.x) * smoothstep(0.02, 0.3, fbm(uv, 3, 94, 3)));
  vec3 stone = cells(warp(uv, 10, 0.02, 94), 15, 104);
  float dome = smoothstep(0.02, 0.42, stone.y - stone.x);
  float trowel = fbm(uv, 4, 114, 4);
  float grit = fbm(uv, 56, 124, 3);
  float skin = 0.80 + 0.10 * trowel + 0.035 * grit - 0.20 * crack;
  float rubble = 0.30 + 0.30 * dome + 0.10 * (stone.z - 0.5) + 0.12 * grit;
  // The plaster curls up a little where it has let go.
  float lip = smoothstep(0.09, 0.155, lossField) * (1.0 - loss);
  return vec4(mix(skin + 0.05 * lip, rubble, loss), loss, crack, stone.z);

#elif KIND == MARBLE
  // Tomb lids: worn smooth, veined, with old cracks.
  vec2 w = warp(uv, 3, 0.09, 15);
  float vein = 1.0 - abs(fbm(w, 3, 25, 5)) * 5.0;
  float fine = 1.0 - abs(fbm(warp(uv, 5, 0.05, 35), 7, 45, 4)) * 7.0;
  vein = max(pow(max(vein, 0.0), 3.0), 0.5 * pow(max(fine, 0.0), 4.0));
  float crack = cracks(uv, 2, 55, 0.0075, 0.0);
  float hole = pits(uv, 34, 75, 0.3);
  float broad = fbm(uv, 3, 85, 4);
  float h = 0.70 + 0.07 * broad - 0.30 * crack - 0.12 * hole + 0.025 * fbm(uv, 60, 95, 3) - 0.02 * vein;
  return vec4(h, vein, crack, broad);

#elif KIND == IRON
  // Cast iron, painted over and over and never scraped: the paint has crazed, blistered and
  // come off in flakes, and rust has eaten the metal under it. How much paint is left is
  // decided where it is used: \`field\` says where it lets go first.
  vec2 w = warp(uv, 6, 0.035, 17);
  float field = fbm(w, 4, 27, 6) + 0.38 * fbm(uv, 26, 37, 4);
  float crack = max(cracks(uv, 5, 47, 0.024, 0.02), 0.7 * cracks(uv, 13, 48, 0.03, -0.02));
  field -= 0.17 * crack;
  float paint = smoothstep(-0.135, -0.105, field);
  float blister = smoothstep(0.22, 0.52, fbm(uv, 22, 57, 3)) * paint;
  vec3 scab = cells(warp(uv, 20, 0.012, 87), 34, 97);
  float rust = 0.30 + 0.10 * smoothstep(0.02, 0.4, scab.y - scab.x) + 0.13 * fbm(uv, 48, 67, 4) + 0.08 * scab.z;
  float h = mix(rust, 0.62 + 0.035 * fbm(uv, 30, 77, 3) + 0.13 * blister, paint);
  return vec4(h, field, crack, fbm(uv, 3, 107, 4));

#elif KIND == BRICK
  // Running bond, eighteen courses of six: bricks made by hand, and lime mortar that the
  // rain has been washing out for a hundred and fifty years.
  vec2 g = vec2(uv.x * 6.0, uv.y * 18.0);
  float row = floor(g.y);
  g.x += 0.5 * mod(row, 2.0);
  ivec2 cell = ivec2(int(floor(g.x)), int(row));
  vec3 own = hash(cell, ivec2(6, 18), 18), two = hash(cell, ivec2(6, 18), 19);
  vec2 at = fract(g) - 0.5 + (two.xy - 0.5) * vec2(0.010, 0.030);
  vec2 inside = (vec2(0.478, 0.434) - abs(at)) * vec2(0.225, 0.075);         // metres from the edge
  float corner = length(max(vec2(0.011) - inside, 0.0));
  float edge = min(min(inside.x, inside.y), 0.011 - corner) + 0.0042 * fbm(uv, 40, 28, 4);
  edge -= 0.007 * smoothstep(0.28, 0.5, fbm(uv, 24, 38, 3));                  // chipped here and there
  float face = smoothstep(-0.0012, 0.0036, edge);
  float pit = pits(warp(uv, 18, 0.006, 58), 60, 68, 0.55);
  float crack = cracks(uv, 7, 78, 0.018, -0.10);
  float burst = smoothstep(0.80, 0.86, own.y + 0.28 * fbm(uv, 14, 88, 4));    // the frost has taken its face off
  float tilt = dot(at, own.xz - 0.5) * 0.16;
  float brick = 0.74 + 0.10 * (own.x - 0.5) + tilt + 0.05 * fbm(uv, 46, 98, 4) - 0.12 * pit - 0.16 * crack - 0.15 * burst;
  float mortar = 0.44 + 0.09 * fbm(uv, 56, 108, 4) - 0.20 * smoothstep(-0.10, 0.30, fbm(uv, 5, 118, 4));
  return vec4(mix(mortar, brick, face), 1.0 - face, max(burst, max(pit, crack)), own.z);

#elif KIND == SOIL
  // Black earth: clods and crumbs, small stones, and what has fallen on it for years.
  float broad = fbm(uv, 3, 19, 5);
  vec3 clod = cells(warp(uv, 12, 0.02, 29), 17, 39);
  vec3 crumb = cells(warp(uv, 30, 0.010, 49), 58, 59);
  float h = 0.36 + 0.20 * broad + 0.15 * smoothstep(0.0, 0.55, clod.y - clod.x) * clod.z
          + 0.09 * smoothstep(0.0, 0.5, crumb.y - crumb.x) + 0.07 * fbm(uv, 96, 69, 3);
  // Pebbles, knocked about and half sunk in.
  vec3 pebble = cells(warp(uv, 34, 0.013, 79), 24, 89);
  float big = 0.10 + 0.17 * fract(pebble.z * 57.0);
  float stone = smoothstep(big, big * 0.72, pebble.x) * step(0.83, pebble.z);
  h = max(h, stone * (0.40 + 0.14 * sqrt(max(0.0, 1.0 - pebble.x * pebble.x / (big * big))) + 0.05 * fbm(uv, 70, 129, 3)));
  vec2 ragged = warp(uv, 44, 0.0055, 139);
  vec4 fallen = litter(ragged, 9, 99, 0.44, 0.52);
  vec4 small = litter(ragged, 17, 109, 0.40, 0.36);
  if (small.x > fallen.x) fallen = small;
  vec4 twig = litter(uv, 6, 119, 0.80, 0.022);
  h = max(h + 0.02, fallen.x > 0.0 ? 0.50 + 0.16 * broad + 0.20 * fallen.x : 0.0);
  float wood = step(h, 0.60 + 0.1 * twig.x) * step(0.001, twig.x);
  h = mix(h, 0.60 + 0.12 * twig.x, wood);
  float leaf = (1.0 - wood) * step(0.001, fallen.x) * step(h, 0.501 + 0.16 * broad + 0.20 * fallen.x);
  return vec4(h, leaf, max(wood * 2.0, stone * (1.0 - leaf)), fallen.y);

#elif KIND == BARK
  // An old pine; v runs up the trunk. Its plates have grown apart and left deep furrows, and
  // every plate is a pile of thin scales that come off one by one.
  vec2 w = uv + vec2(0.026 * fbm(uv, 8, 20, 4), 0.040 * fbm(uv, 6, 22, 4)) + 0.0060 * vec2(fbm(uv, 40, 24, 3), fbm(uv, 40, 28, 3));
  float worn = 0.45 + 1.5 * smoothstep(-0.30, 0.34, fbm(uv, 11, 26, 4));
  vec3 plate = plates(w, ivec2(15, 4), vec2(0.0160, 0.0062) * worn, 30);
  float rise = smoothstep(0.12, 1.0, plate.x);
  // The scales: like the lines of heights on a map.
  float t = 5.0 * fract(plate.z * 7.3) + 4.4 * (0.5 + fbm(warp(uv, 13, 0.012, 40), 8, 42, 5)) + 58.0 * min(plate.y, 0.024);
  float scales = floor(t) + smoothstep(0.0, 0.14, fract(t));
  float split = smoothstep(0.46, 0.80, noise(vec2(w.x * 84.0, w.y * 9.0), ivec2(84, 9), 46)) * rise;
  float h = 0.06 + 0.44 * rise + 0.066 * scales * rise + 0.06 * fbm(uv, 64, 50, 3) - 0.13 * split;
  return vec4(h, max(1.0 - rise, 0.6 * split), fract(floor(t) * 0.37 + plate.z * 3.0), plate.z);

#elif KIND == STRAW
  // Stalks where they fell, many deep: straw on a field, needles under pines.
  vec4 top = vec4(0.0);
  for (int n = 0; n < 22; n++) {
    bool long_ = n % 3 < 2;
    vec4 stalk = litter(uv + 0.031 * float(n), long_ ? 11 : 17, 200 + 10 * n, long_ ? 0.98 : 0.88, long_ ? 0.021 : 0.030);
    if (stalk.x > 0.0) top = vec4(0.14 + 0.030 * float(n) + 0.15 * stalk.x, stalk.y, stalk.z, float(n) / 21.0);
  }
  float h = max(0.10 + 0.14 * fbm(uv, 9, 311, 4) + 0.05 * fbm(uv, 70, 321, 3), top.x);
  return vec4(h + 0.10 * fbm(uv, 3, 331, 3), step(0.001, top.x), top.y, top.w);

#elif KIND == SAND
  // Sand after the rain: trodden, pocked by drops, with a crust on it, crumbs, and a needle here and there.
  float broad = fbm(uv, 4, 25, 4), trodden = smoothstep(-0.12, 0.30, fbm(warp(uv, 6, 0.03, 35), 7, 45, 4));
  vec3 drop = cells(warp(uv, 30, 0.004, 53), 44, 55), fine = cells(uv, 84, 65);
  float crust = smoothstep(-0.10, 0.22, fbm(uv, 5, 67, 4));
  float pock = (smoothstep(0.46, 0.12, drop.x) * step(0.30, drop.z) + 0.5 * smoothstep(0.5, 0.1, fine.x) * step(0.4, fine.z)) * crust;
  float h = 0.50 + 0.30 * broad - 0.13 * trodden - 0.075 * pock + 0.05 * fbm(uv, 110, 75, 3) + 0.05 * fbm(uv, 26, 77, 3);
  vec3 crumb = cells(warp(uv, 40, 0.005, 87), 36, 97);
  float big = 0.08 + 0.20 * fract(crumb.z * 91.0), bit = smoothstep(big, big * 0.6, crumb.x + 0.16 * fbm(uv, 70, 99, 2)) * step(0.93, crumb.z);
  h += 0.11 * bit;
  vec4 needle = litter(uv, 8, 107, 0.92, 0.013), other = litter(uv, 12, 117, 0.80, 0.017);
  if (other.y > 0.45 && other.x > needle.x) needle = other;
  float lies = step(0.001, needle.x) * step(0.35, needle.y);
  h = mix(h, h + 0.06 + 0.07 * needle.x, lies);
  return vec4(h, max(lies * 2.0, bit), needle.y, crust);

#elif KIND == CONCRETE
  // A floor somebody smoothed by hand, long ago: where most was dragged over it the skin has come
  // off and the gravel shows; the rest is full of hairlines.
  float broad = fbm(uv, 3, 29, 5), grit = fbm(uv, 96, 39, 3);
  float field = fbm(warp(uv, 7, 0.035, 49), 5, 59, 6);
  float gone = smoothstep(0.09, 0.19, field);
  vec3 stone = cells(warp(uv, 44, 0.004, 69), 92, 79);
  float gravel = smoothstep(0.62, 0.20, stone.x) * step(0.32, stone.z);
  float crack = cracks(uv, 2, 89, 0.0085, -0.02);
  vec3 craze = cells(warp(uv, 11, 0.04, 99), 9, 109);
  float hair = smoothstep(0.022, 0.0, craze.y - craze.x) * smoothstep(0.02, 0.26, fbm(uv, 4, 119, 3)) * (1.0 - gone);
  float trowel = slant(warp(uv, 4, 0.05, 129), 40, 5, 139);
  float hole = pits(uv, 30, 149, smoothstep(0.10, 0.45, fbm(uv, 5, 159, 3)) * 0.7) * (1.0 - gone);
  float h = 0.70 + 0.12 * broad + 0.025 * trowel * (1.0 - gone) + mix(0.02, 0.08, gone) * grit
          - gone * (0.17 - 0.12 * gravel) - 0.46 * crack - 0.10 * hair - 0.26 * hole;
  return vec4(h, max(max(crack, 0.55 * hair), 0.7 * hole), gone, stone.z);

#elif KIND == LEAVES
  // The leaves of many autumns, one on the other. The lowest are earth already.
  vec4 top = vec4(0.0);
  vec2 ragged = warp(uv, 38, 0.0050, 412);
  for (int n = 0; n < 20; n++) {
    bool large = n % 3 != 1;
    vec4 leaf = litter(ragged + 0.037 * float(n), large ? 7 : 11, 420 + 10 * n, large ? 0.56 : 0.48, large ? 0.60 : 0.42);
    if (leaf.x <= 0.0) continue;
    // Its veins, as low ridges; the rest of it has sunk in between them.
    float vein = smoothstep(0.10, 0.0, abs(leaf.w)) + 0.5 * smoothstep(0.16, 0.0, abs(fract(leaf.z * 3.5 + abs(leaf.w) * 1.4) - 0.5));
    top = vec4(0.16 + 0.026 * float(n) + 0.26 * leaf.x + 0.018 * vein, leaf.y, vein, float(n) / 19.0);
  }
  vec4 twig = litter(uv, 5, 640, 0.90, 0.016), other = litter(uv, 8, 650, 0.70, 0.018);
  if (other.x > twig.x) twig = other;
  float wood = step(0.001, twig.x) * step(top.x, 0.60 + 0.14 * twig.x);
  float h = mix(max(top.x, 0.10 + 0.10 * fbm(uv, 12, 660, 4)), 0.60 + 0.14 * twig.x, wood) + 0.10 * fbm(uv, 3, 670, 4) + 0.02 * fbm(uv, 90, 680, 3);
  return vec4(h, mix(top.y, 2.0, wood), top.z, top.w);

#elif KIND == SLATE
  // Nobody has dressed it: it broke where it wanted to, along its layers, and frost has gone on breaking it.
  vec2 bent = warp(warp(uv, 5, 0.030, 712), 26, 0.0075, 716);
  float t = (0.80 * fbm(bent, 4, 713, 5) + 0.38 * grain(bent, 4, 13, 723)) * 2.5 + 0.5;
  float steps = (floor(t) + smoothstep(0.52, 0.90, fract(t))) / 2.5;
  vec3 chip = cells(warp(warp(uv, 11, 0.022, 733), 40, 0.0055, 737), 7, 743);
  float flakes = (chip.z - 0.5) * smoothstep(-0.16, 0.16, fbm(uv, 4, 753, 3));
  float crack = cracks(uv, 4, 763, 0.020, -0.06);
  float layers = smoothstep(0.36, 0.80, abs(grain(bent, 5, 38, 783))) * smoothstep(-0.05, 0.25, fbm(uv, 5, 787, 3));
  float hole = pits(warp(uv, 9, 0.014, 793), 34, 803, smoothstep(-0.1, 0.4, fbm(uv, 5, 813, 3)) * 0.8);
  float grit = fbm(warp(uv, 31, 0.006, 819), 26, 823, 5);
  // Lichen: crusts that grew outward, some of them already dead in the middle.
  vec3 grown = cells(warp(uv, 17, 0.030, 833), 9, 843);
  float size = 0.10 + 0.30 * fract(grown.z * 31.7);
  float crust = smoothstep(size, size * 0.72, grown.x + 0.55 * fbm(uv, 28, 853, 4)) * step(0.52, grown.z);
  float h = 0.52 + 0.40 * steps + 0.24 * flakes - 0.08 * layers - 0.34 * crack - 0.20 * hole + 0.26 * grit + 0.03 * crust;
  return vec4(h, max(max(crack, 0.8 * hole), 0.32 * layers), crust * (0.25 + 0.75 * fract(grown.z * 17.3)), chip.z);

#else
  // Oak: long grain, checks, soft valleys between the hard rings.
  vec2 w = vec2(uv.x + 0.012 * fbm(uv, 3, 16, 3), uv.y);
  float rings = grain(w, 46, 2, 26) * 0.6 + grain(w, 120, 4, 36) * 0.4;
  float check = smoothstep(0.45, 0.75, grain(w, 30, 1, 46)) * smoothstep(0.0, 0.3, fbm(uv, 3, 56, 3));
  float h = 0.6 + 0.20 * rings - 0.35 * check + 0.05 * fbm(uv, 40, 66, 3);
  return vec4(h, check, rings, fbm(uv, 3, 76, 4));
#endif
}

void main() { outRelief = relief(vUv); }

#else

layout(location = 0) out vec4 outColor;
layout(location = 1) out vec4 outDetail;

float heightAt(vec2 uv) { return texture(tRelief, uv).r; }

vec2 warp2(vec2 uv) {
  return uv + 0.06 * vec2(fbm(uv, 4, 905, 3), fbm(uv, 4, 915, 3));
}

// How much of the sky a spot sees, from the heights around it.
float openness(vec2 uv, float h) {
  float hidden = 0.0;
  for (int ring = 1; ring <= 3; ring++) {
    float r = float(ring * ring) * 1.6 * uTexel;
    for (int i = 0; i < 8; i++) {
      float a = (float(i) + 0.5 * float(ring)) * 0.7853982;
      float rise = (heightAt(uv + r * vec2(cos(a), sin(a))) - h) * uDepth / r;
      hidden += clamp(rise * 0.7, 0.0, 1.0);
    }
  }
  return clamp(1.0 - hidden / 24.0 * 2.1, 0.0, 1.0);
}

void main() {
  vec2 uv = vUv;
  vec4 r = texture(tRelief, uv);
  float e = uTexel;
  vec2 slope = vec2(heightAt(uv - vec2(e, 0)) - heightAt(uv + vec2(e, 0)),
                    heightAt(uv - vec2(0, e)) - heightAt(uv + vec2(0, e))) * uDepth / (2.0 * e);
  vec3 n = normalize(vec3(slope, 1.0));
  float open = openness(uv, r.x);

  float mottle = fbm(uv, 4, 205, 5);
  float patches = fbm(uv, 3, 305, 4);
  float speck = fbm(uv, 80, 405, 3);
  vec3 c;
  float rough = 0.85;

#if KIND == LIMESTONE
  vec3 crust = mix(vec3(0.185, 0.174, 0.150), vec3(0.318, 0.300, 0.258), clamp(0.5 + 1.25 * mottle, 0.0, 1.0));
  vec3 under = mix(vec3(0.262, 0.246, 0.210), vec3(0.392, 0.371, 0.322), clamp(0.5 + 1.0 * mottle + 0.3 * r.w, 0.0, 1.0));
  c = mix(crust, under, r.z);
  c = mix(c, vec3(0.128, 0.134, 0.106), smoothstep(0.10, 0.42, patches) * 0.6);    // algae
  float salt = smoothstep(0.2, 0.44, -patches + 0.3 * fbm(uv, 18, 705, 4));
  c = mix(c, vec3(0.44, 0.43, 0.40), salt * 0.28);                                  // salts
  c *= 1.0 - 0.62 * r.y;
  c *= 1.0 + 0.42 * speck;
  rough = 0.84 - 0.1 * mottle;
#elif KIND == FLAG
  c = mix(vec3(0.150, 0.147, 0.135), vec3(0.262, 0.250, 0.222), clamp(0.5 + 0.8 * mottle + 0.25 * r.w, 0.0, 1.0));
  c = mix(c, vec3(0.105, 0.108, 0.092), smoothstep(0.08, 0.45, patches) * 0.6);
  c = mix(c, c * 1.35 + 0.02, r.z * 0.6);
  float dirt = smoothstep(0.60, 0.40, r.x + 0.10 * speck);                          // dirt lies in the hollows
  c = mix(c, vec3(0.052, 0.047, 0.037), 0.60 * dirt);
  c *= 1.0 - 0.5 * r.y;
  c *= 1.0 + 0.36 * speck;
  rough = 0.58 - 0.12 * mottle + 0.15 * r.y;
#elif KIND == PLASTER
  vec3 skin = mix(vec3(0.300, 0.280, 0.238), vec3(0.470, 0.445, 0.388), clamp(0.55 + 0.9 * mottle, 0.0, 1.0));
  float tide = smoothstep(0.03, 0.0, abs(patches - 0.12)) + 0.6 * smoothstep(0.03, 0.0, abs(patches - 0.27));
  skin = mix(skin, vec3(0.235, 0.195, 0.140), 0.45 * tide);                         // tide marks of old damp
  skin = mix(skin, skin * vec3(0.62, 0.60, 0.56), smoothstep(0.1, 0.35, patches));
  float mould = smoothstep(0.16, 0.42, fbm(uv, 40, 505, 4)) * smoothstep(0.0, 0.34, fbm(uv, 4, 605, 4));
  skin = mix(skin, vec3(0.055, 0.060, 0.050), 0.75 * mould);
  skin = mix(skin, vec3(0.085, 0.076, 0.062), 0.75 * r.z);
  skin = mix(skin, skin * vec3(0.70, 0.64, 0.54), smoothstep(0.02, 0.30, fbm(warp2(uv), 5, 805, 5)) * 0.75);  // brown damp
  vec3 stone = mix(vec3(0.150, 0.138, 0.115), vec3(0.270, 0.248, 0.205), r.w) * (1.0 + 0.4 * mottle);
  c = mix(skin, stone, r.y) * (1.0 + 0.22 * speck);
  rough = mix(0.90, 0.80, r.y);
#elif KIND == MARBLE
  c = mix(vec3(0.355, 0.350, 0.335), vec3(0.500, 0.495, 0.475), clamp(0.5 + 0.8 * mottle, 0.0, 1.0));
  c = mix(c, vec3(0.165, 0.170, 0.172), 0.75 * r.y);
  c = mix(c, vec3(0.205, 0.185, 0.145), smoothstep(0.02, 0.4, patches) * 0.6);      // grime
  c = mix(c, vec3(0.06), 0.8 * r.z);
  c *= 1.0 + 0.12 * speck;
  rough = 0.46 + 0.25 * smoothstep(0.0, 0.4, patches);
#elif KIND == IRON
  // The metal, not the paint: scale nearly black, rust from chocolate to orange.
  c = mix(vec3(0.046, 0.026, 0.018), vec3(0.185, 0.078, 0.030), clamp(0.45 + 1.3 * mottle + 0.5 * speck, 0.0, 1.0));
  c = mix(c, vec3(0.255, 0.125, 0.045), smoothstep(0.16, 0.42, fbm(uv, 18, 505, 5)) * 0.7);
  c = mix(c, vec3(0.034, 0.030, 0.030), smoothstep(0.06, 0.40, patches) * 0.7);
  c *= 1.0 - 0.35 * r.z;
  rough = 0.5 + 0.9 * r.y;                                                             // not roughness: where the paint lets go
#elif KIND == BRICK
  float burnt = fbm(uv, 9, 505, 4);
  c = mix(vec3(0.098, 0.056, 0.044), vec3(0.182, 0.089, 0.059), smoothstep(-0.05, 0.60, r.w + 0.25 * burnt));
  c = mix(c, vec3(0.232, 0.132, 0.086), smoothstep(0.62, 1.05, r.w + 0.2 * burnt) * 0.7);
  c *= 1.0 + 0.75 * mottle + 0.34 * speck;
  c = mix(c, vec3(0.052, 0.044, 0.036), smoothstep(0.00, 0.40, fbm(warp2(uv), 5, 805, 5)) * 0.65);     // soot, in runs and clouds
  c = mix(c, c * vec3(1.30, 1.12, 1.0) + 0.012, r.z * 0.55 * (1.0 - r.y));             // fresh where it is broken
  vec3 lime = mix(vec3(0.150, 0.138, 0.112), vec3(0.262, 0.245, 0.205), clamp(0.5 + mottle, 0.0, 1.0));
  c = mix(c, lime * (1.0 + 0.4 * speck), r.y);
  c = mix(c, vec3(0.30, 0.29, 0.265), smoothstep(0.20, 0.46, fbm(uv, 7, 705, 5)) * 0.42);   // salts, and old whitewash
  c = mix(c, vec3(0.040, 0.047, 0.026), smoothstep(0.02, 0.40, patches + 0.35 * r.y) * 0.62);  // moss, first in the joints
  rough = 0.90 - 0.08 * mottle;
#elif KIND == SOIL
  c = mix(vec3(0.021, 0.016, 0.011), vec3(0.068, 0.050, 0.034), clamp(0.35 + 0.9 * mottle + 1.1 * (r.x - 0.45), 0.0, 1.0));
  c *= 1.0 + 0.5 * speck;
  vec3 dry = mix(vec3(0.036, 0.024, 0.016), vec3(0.128, 0.082, 0.046), fract(r.w * 7.3));
  dry = mix(dry, vec3(0.172, 0.134, 0.084), step(0.86, r.w) * 0.8);
  dry *= 1.0 + 1.3 * fbm(uv, 26, 505, 5);
  dry = mix(dry, c, smoothstep(0.02, 0.34, fbm(uv, 7, 605, 4)) * 0.75);                // half of it is earth again
  c = mix(c, dry, r.y);
  float twig = step(1.5, r.z), stone = r.z * (1.0 - twig);
  c = mix(c, vec3(0.098, 0.083, 0.064) * (1.0 + 0.6 * speck), twig);
  c = mix(c, vec3(0.088, 0.085, 0.078) * (1.0 + 1.1 * mottle + 0.5 * speck), stone);
  rough = mix(0.95, 0.62, r.y);
#elif KIND == BARK
  vec3 outer = mix(vec3(0.076, 0.059, 0.050), vec3(0.198, 0.166, 0.146), clamp(0.5 + 0.9 * mottle + 0.6 * speck, 0.0, 1.0));   // weathered grey
  vec3 inner = mix(vec3(0.112, 0.050, 0.026), vec3(0.222, 0.108, 0.054), fract(r.w * 5.0));   // where a scale has come off: fox red
  c = mix(outer, inner, smoothstep(0.42, 0.86, r.z) * 0.72);
  c *= (0.72 + 0.56 * fract(r.w * 23.0)) * (1.0 + 0.30 * speck);
  c = mix(c, vec3(0.034, 0.020, 0.013) * (1.0 + 1.2 * speck), 0.90 * smoothstep(0.10, 0.90, r.y));
  c *= 1.0 - 0.34 * smoothstep(0.98, 0.86, open) * (1.0 - r.y);                        // under every scale a dark line
  c = mix(c, vec3(0.150, 0.162, 0.128), smoothstep(0.20, 0.36, fbm(uv, 13, 505, 5)) * (1.0 - r.y) * 0.55);   // lichen
  rough = 0.90;
#elif KIND == STRAW
  // What colour the stalks have is said where the tile is used.
  vec3 earth = vec3(0.030, 0.023, 0.016) * (1.0 + mottle + 0.8 * speck);
  vec3 stalk = mix(vec3(0.105, 0.080, 0.052), vec3(0.385, 0.312, 0.208), fract(r.z * 3.7)) * (1.0 + 0.45 * mottle);
  c = mix(earth, stalk * mix(0.30, 1.0, smoothstep(0.0, 0.75, r.w)), r.y);
  rough = mix(0.95, 0.55, r.y);
#elif KIND == SAND
  c = mix(vec3(0.205, 0.172, 0.128), vec3(0.345, 0.302, 0.236), clamp(0.5 + 0.8 * mottle + 0.8 * (r.x - 0.5), 0.0, 1.0));
  c = mix(c, vec3(0.120, 0.098, 0.072), smoothstep(0.02, 0.38, patches) * 0.55);       // damp and humus
  c *= 1.0 + 0.55 * speck;
  float needle = step(1.5, r.y), bit = r.y * (1.0 - needle);
  c = mix(c, mix(vec3(0.060, 0.036, 0.020), vec3(0.175, 0.105, 0.054), fract(r.z * 9.1)), needle);
  c = mix(c, vec3(0.058, 0.042, 0.029) * (1.0 + speck), bit * 0.85);
  rough = 0.93;
#elif KIND == CONCRETE
  c = mix(vec3(0.165, 0.162, 0.150), vec3(0.292, 0.286, 0.264), clamp(0.5 + 1.0 * mottle, 0.0, 1.0));
  vec3 gravel = mix(vec3(0.125, 0.112, 0.092), vec3(0.335, 0.312, 0.272), fract(r.w * 7.3));
  c = mix(c, gravel, r.z * smoothstep(0.50, 0.68, r.x) * 0.75);
  // Oil that dripped and was walked about, and a bloom of lime where the damp dries.
  float oil = smoothstep(0.02, 0.34, patches + 0.45 * fbm(uv, 16, 505, 5));
  c = mix(c, vec3(0.048, 0.044, 0.038), oil * 0.66);
  float drip = smoothstep(0.30, 0.18, cells(uv, 13, 525).x + 0.35 * fbm(uv, 24, 515, 3) + 0.25 * speck) * step(0.18, patches + 0.2 * mottle);
  c = mix(c, vec3(0.040, 0.036, 0.031), drip * 0.5);
  c = mix(c, vec3(0.375, 0.365, 0.335), smoothstep(0.16, 0.42, fbm(warp2(uv), 6, 705, 5) - 0.25 * oil) * 0.40);
  c *= 1.0 - 0.60 * r.y;
  c *= 1.0 + 0.30 * speck;
  rough = 0.80 - 0.22 * oil + 0.08 * r.z;
#elif KIND == LEAVES
  // Oak and beech, wet since October: umber and fox red, a few still yellow, and black where they rot.
  float own = fract(r.y * 7.3);
  c = mix(vec3(0.034, 0.021, 0.013), vec3(0.128, 0.066, 0.031), own);
  c = mix(c, vec3(0.205, 0.128, 0.055), step(0.84, own) * 0.75);
  c = mix(c, vec3(0.092, 0.074, 0.056), step(own, 0.16) * 0.8);
  c *= (0.62 + 0.62 * r.w) * (1.0 + 0.5 * mottle + 0.35 * speck);
  c *= 1.0 + 0.30 * clamp(r.z, 0.0, 1.0);
  c = mix(c, vec3(0.018, 0.014, 0.010), smoothstep(0.04, 0.42, fbm(uv, 15, 505, 4)) * (0.75 - 0.4 * r.w));
  c = mix(c, vec3(0.060, 0.049, 0.038) * (1.0 + 0.6 * speck), step(1.5, r.y));
  rough = 0.62;
#elif KIND == SLATE
  c = mix(vec3(0.106, 0.110, 0.113), vec3(0.226, 0.214, 0.190), clamp(0.5 + 1.0 * mottle + 0.45 * (r.w - 0.5), 0.0, 1.0));
  c = mix(c, vec3(0.190, 0.122, 0.066), smoothstep(0.14, 0.46, patches + 0.30 * fbm(uv, 13, 505, 4)) * 0.55);    // iron in it has rusted
  c = mix(c, vec3(0.056, 0.060, 0.046), smoothstep(0.08, 0.40, -patches + 0.3 * mottle) * 0.6);                // algae
  vec3 crust = mix(vec3(0.300, 0.312, 0.262), vec3(0.285, 0.205, 0.080), step(0.93, r.z));
  c = mix(c, crust * (1.0 + 0.9 * speck), smoothstep(0.05, 0.25, r.z) * 0.62);
  c *= 1.0 - 0.78 * r.y;
  c *= 0.55 + 0.80 * smoothstep(0.22, 0.86, r.x);
  c *= 1.0 + 0.50 * speck;
  rough = 0.80 - 0.10 * mottle;
#else
  c = mix(vec3(0.050, 0.036, 0.024), vec3(0.120, 0.085, 0.055), clamp(0.5 + 0.7 * r.z + 0.5 * mottle, 0.0, 1.0));
  c = mix(c, vec3(0.105, 0.100, 0.088), smoothstep(0.05, 0.4, patches) * 0.5);      // greyed by damp
  c *= 1.0 - 0.7 * r.y;
  rough = 0.72;
#endif

  c *= mix(0.55, 1.0, open);
  outColor = vec4(sqrt(clamp(c, 0.0, 1.0)), open);
  outDetail = vec4(n.xy * 0.5 + 0.5, clamp(rough, 0.05, 1.0), clamp(r.x, 0.0, 1.0));
}
#endif
`,aS={limestone:{kind:0,size:1024,metres:1.3,depth:.02},flag:{kind:1,size:1024,metres:1.6,depth:.014},plaster:{kind:2,size:1024,metres:2.6,depth:.026},marble:{kind:3,size:1024,metres:1.7,depth:.01},wood:{kind:4,size:512,metres:1.1,depth:.016},iron:{kind:5,size:1024,metres:1.1,depth:.008},brick:{kind:6,size:1024,metres:1.35,depth:.018},soil:{kind:7,size:1024,metres:1.5,depth:.034},bark:{kind:8,size:1024,metres:1.1,depth:.03},straw:{kind:9,size:1024,metres:1,depth:.016},sand:{kind:10,size:1024,metres:1.6,depth:.018},concrete:{kind:11,size:1024,metres:2,depth:.012},leaves:{kind:12,size:1024,metres:1.3,depth:.03},slate:{kind:13,size:1024,metres:1.05,depth:.042}};function oS(e,t){let{kind:n,size:r,metres:a,depth:o}=aS[t],s=new te(r,r,{type:st,depthBuffer:!1,wrapS:an,wrapT:an,minFilter:se,magFilter:se}),c=new te(r,r,{count:2,depthBuffer:!1,wrapS:an,wrapT:an,magFilter:P,minFilter:i,generateMipmaps:!0,anisotropy:Math.min(4,e.capabilities.getMaxAnisotropy())});for(let t of[0,1]){let i=new gt({glslVersion:lt,vertexShader:mi,fragmentShader:ui(iS),defines:{KIND:n,STAGE:t},uniforms:{tRelief:{value:s.texture},uTexel:{value:1/r},uDepth:{value:o}},depthTest:!1,depthWrite:!1});hi(e,i,t===0?s:c),i.dispose()}return s.dispose(),ta(e,[c,`four`,null]),{color:c.textures[0],detail:c.textures[1],metres:a}}function sS(e){let t=new te(256,256,{depthBuffer:!1,wrapS:an,wrapT:an,magFilter:P,minFilter:i,generateMipmaps:!0}),n=new gt({glslVersion:lt,vertexShader:mi,fragmentShader:ui(rS),uniforms:{},depthTest:!1,depthWrite:!1});return hi(e,n,t),n.dispose(),t.texture}var cS=.36,lS=class{gl;camera=new un(65,1,.05,60);cost={calls:0,triangles:0};memory;mirror=new ai;cast=new h5;macro;largestPoint;phone;size=new ce;tiles=new Map;stage=null;constructor(e){this.gl=new mm({canvas:e,antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:`high-performance`}),this.gl.outputColorSpace=p,this.gl.toneMapping=0,this.gl.autoClear=!0,this.gl.setClearColor(0,40),this.gl.info.autoReset=!1;let t=this.gl.getContext();this.memory=new e7(t),this.largestPoint=t.getParameter(t.ALIASED_POINT_SIZE_RANGE)[1],this.macro=p7.value=sS(this.gl);let n=t.getInternalformatParameter(t.RENDERBUFFER,t.RGBA16F,t.SAMPLES);this.phone=new tS(this.gl,this.macro,Math.min(4,n?.[0]??0)),this.camera.layers.enable(1)}tile(e){let t=this.tiles.get(e);return t||this.tiles.set(e,t=oS(this.gl,e)),t}setSize(e,t,n){let r=Math.max(2,Math.round(e*n)),i=Math.max(2,Math.round(t*n));this.gl.setPixelRatio(1),this.gl.setSize(r,i,!1),this.size.set(r,i),this.camera.aspect=r/i,this.phone.resize(r,i),this.mirror.target.setSize(Math.max(2,Math.round(r*cS)),Math.max(2,Math.round(i*cS)))}enter(e){this.stage=e,this.cast.clear(),this.cast.misty=e.scene.getObjectByName(ii)!==void 0,e.scene.add(this.cast.group),fi.uAmbient.value.set(...e.mood.ambient),fi.uHaze.value=e.mood.haze,fi.uFlame.value.set(...e.mood.flame??di),fi.uFlameAir.value=1,fi.uDayColor.value.set(...e.mood.day??pi);for(let e of[...fi.uCandles.value,fi.uDay.value,fi.uGlow.value])e.set(0,0,0,0);this.phone.look={...m9,...e.mood.look},this.camera.far=e.mood.far,this.settleExposure()}settleExposure(){this.phone.settleNow()}async warm(e){let t=[];e.traverse(e=>{`material`in e&&t.push(e)});let n=[{camera:this.mirror.camera,target:this.mirror.target.clone()},{camera:this.camera,target:this.phone.scene.clone()}];for(let{target:e}of n)e.setSize(4,4);for(let e of t){let{visible:t,frustumCulled:r}=e;Object.assign(e,{visible:!0,frustumCulled:!1});for(let{camera:t,target:r}of n)e.layers.test(t.layers)&&(this.gl.setRenderTarget(r),this.gl.render(e,t));Object.assign(e,{visible:t,frustumCulled:r}),await ci()}for(let{target:e}of n)e.dispose();this.phone.warm()}live(e){this.stage&&this.look(e)}look(e){let{camera:t}=this;t.position.copy(e.viewpoint.position),t.quaternion.copy(e.viewpoint.view),t.fov=mr(e.zoom),t.updateProjectionMatrix(),t.updateMatrixWorld(),fi.uTorchPos.value.copy(t.position),t.getWorldDirection(fi.uTorchDir.value),fi.uTorch.value=e.torch*li.power,fi.uFlash.value=e.flash*li.power,this.cast.gather(e,t)}draw(e,t=null,n=null){let{camera:r,stage:i}=this;if(!i)return;this.gl.info.reset(),this.look(e),i.soles&&this.cast.tread(i.soles,r),i.prepare(e,r);let a=this.size.y/(2*Math.tan(r.fov*Math.PI/360));i.mirrored&&(si.value=a*cS,this.mirror.follow(r),this.gl.setRenderTarget(this.mirror.target),this.gl.render(i.scene,this.mirror.camera)),si.value=a,this.gl.setRenderTarget(this.phone.scene),this.gl.render(i.scene,r),this.phone.fault=n?null:e.fault??null,this.phone.trouble=e.trouble??null,this.phone.develop(r,e.time,e.seconds,t,n),this.cost.calls=this.gl.info.render.calls,this.cost.triangles=this.gl.info.render.triangles}},uS=class{rng;element=R(`canvas`,`cracks`);shown=0;constructor(e){this.rng=e,this.element.ariaHidden=`true`}show(e){if(e===this.shown)return;this.shown=e;let{clientWidth:t,clientHeight:n}=this.element,r=Math.min(devicePixelRatio,2);this.element.width=Math.round(t*r),this.element.height=Math.round(n*r);let i=this.element.getContext(`2d`);if(i&&t!==0){i.scale(r,r);for(let r=0;r<e;r++)dS(i,t,n,this.rng.fork(`blow ${r}`),r)}}};function dS(e,t,n,r,i){let a={x:t*(.5+((i+ +!!r.chance(.5))%2==0?1:-1)*r.range(.2,.42)),y:n*(i===1?r.range(.6,.78):r.range(.14,.34))},o=11+r.int(5),s=r.range(0,Math.PI*2),c=Array.from({length:o},(e,t)=>{let i=s+(t+r.range(-.32,.32))/o*Math.PI*2,c=n*(r.chance(.4)?r.range(.4,.85):r.range(.1,.3)),l=[a];for(let e=0;e<c;){let t=r.range(9,34)*(1+e/160);i+=r.gauss()*.09;let n=l[l.length-1];l.push({x:n.x+Math.cos(i)*t,y:n.y+Math.sin(i)*t}),e+=t}return l}),l=(e,t)=>{let n=t;for(let t=1;t<e.length;t++){let r=Math.hypot(e[t].x-e[t-1].x,e[t].y-e[t-1].y);if(n<=r)return{x:e[t-1].x+(e[t].x-e[t-1].x)*n/r,y:e[t-1].y+(e[t].y-e[t-1].y)*n/r};n-=r}return null},u=[7,15,27,46,78,124];c.forEach((t,n)=>{let i=c[(n+1)%o],s=[a,a];for(let n of u){let a=l(t,n*r.range(.85,1.15)),o=l(i,n*r.range(.85,1.15));if(!a||!o)break;e.beginPath(),e.moveTo(s[0].x,s[0].y),e.lineTo(a.x,a.y),e.lineTo(o.x,o.y),e.lineTo(s[1].x,s[1].y),e.closePath();let c=1-n/140;e.fillStyle=r.chance(.3)?`rgb(0 0 0 / ${(.22*c*r.next()).toFixed(3)})`:`rgb(225 238 255 / ${(.16*c*c*r.next()+.004).toFixed(3)})`,e.fill(),r.chance(n<50?.8:.42)&&fS(e,[a,{x:(a.x+o.x)/2+r.gauss()*1.5,y:(a.y+o.y)/2+r.gauss()*1.5},o],r,.7),s=[a,o]}});for(let t of c)fS(e,t,r,1);for(let t=0;t<70;t++){let t=Math.abs(r.gauss())*7,n=r.range(0,Math.PI*2);e.fillStyle=`rgb(240 247 255 / ${r.range(.15,.75).toFixed(2)})`,e.fillRect(a.x+Math.cos(n)*t,a.y+Math.sin(n)*t,r.range(.4,1.5),r.range(.4,1.5))}}function fS(e,t,n,r){let i=(n,r)=>{e.beginPath(),t.forEach(({x:t,y:i},a)=>a===0?e.moveTo(t+n,i+r):e.lineTo(t+n,i+r)),e.stroke()};e.lineCap=e.lineJoin=`round`,e.lineWidth=1.7*r,e.strokeStyle=`rgb(0 0 0 / 0.5)`,i(.9,.9),e.lineWidth=.7*r,e.strokeStyle=`rgb(222 235 250 / 0.42)`,i(0,0);for(let i=1;i<t.length;i++)n.chance(.4)&&(e.beginPath(),e.moveTo(t[i-1].x,t[i-1].y),e.lineTo(t[i].x,t[i].y),e.lineWidth=n.range(.7,1.5)*r,e.strokeStyle=`rgb(245 250 255 / ${n.range(.35,.9).toFixed(2)})`,e.stroke())}var pS=class{element=R(`div`,`curtain`);glide=new ea;get closed(){return this.glide.value}close(e,t){this.element.style.background=e===`black`?`#000`:`#fff`,this.draw(1,t)}open(e){this.draw(0,e)}step(e){this.glide.step(e)&&(this.element.style.opacity=this.closed.toFixed(3))}draw(e,t){this.glide.go(e,t),this.element.style.opacity=this.closed.toFixed(3)}},mS=(e,t=`0 0 24 24`)=>`<svg viewBox="${t}" aria-hidden="true">${e}</svg>`,hS=`M13.6 2.2 5.4 13.3c-.3.4 0 .9.5.9h4.9l-1.3 7.2c-.1.6.6.9 1 .5l8.3-11.2c.3-.4 0-.9-.5-.9h-4.9l1.2-7.1c.1-.6-.6-.9-1-.5Z`,gS={flashOn:mS(`<path d="${hS}" fill="currentColor"/>`),flashOff:mS(`<path d="${hS}" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M4 3.2 20.4 21" stroke="#000" stroke-opacity=".55" stroke-width="4.2"/><path d="M4 3.2 20.4 21" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`),torch:mS(`<path d="M7.6 2.4h8.8v2.1H7.6z" fill="currentColor"/><path d="M7.6 6h8.8c0 1.9-.5 2.8-1.3 3.7-.6.7-.8 1.2-.8 2.1v8c0 1-.8 1.8-1.8 1.8h-1c-1 0-1.8-.8-1.8-1.8v-8c0-.9-.2-1.4-.8-2.1C8.100 8.800 7.6 7.900 7.6 6Z" fill="currentColor"/><rect class="switch" x="11.1" y="11.3" width="1.8" height="4" rx=".9"/>`),settings:mS(`<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3.5 8h9.700M19 8h1.500M3.500 16h1.500M10.800 16h9.700"/><circle cx="16.100" cy="8" r="2.700"/><circle cx="7.900" cy="16" r="2.700"/></g>`),turning:mS(`<rect x="11" y="3" width="30" height="58" rx="6.500" fill="rgb(0 0 0 / 0.35)" stroke="currentColor" stroke-width="2.600"/><path d="M22 8.500h8" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>`,`0 0 52 64`),dragging:mS(`<circle cx="26" cy="32" r="13" fill="currentColor" fill-opacity=".32" stroke="currentColor" stroke-width="2.600"/>`,`0 0 52 64`),close:mS(`<path d="M6 6 18 18M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`),battery:mS(`<rect x=".6" y=".6" width="22.8" height="11.300" rx="3.600" fill="none" stroke="currentColor" stroke-opacity=".5" stroke-width="1.1"/><path d="M24.800 4.200v4.100c.9-.3 1.400-1.100 1.400-2.050s-.5-1.750-1.400-2.050Z" fill="currentColor" fill-opacity=".5"/><rect class="level" x="2.100" y="2.100" width="19.800" height="8.300" rx="2.200" fill="currentColor"/>`,`0 0 27 12.5`)},_S=class{element=R(`div`,`dead`);constructor(e){let t=R(`button`,`again`,rr.death.again),n=R(`button`,`notes`,rr.notes);t.type=n.type=`button`,t.addEventListener(`click`,e.again),n.addEventListener(`click`,e.notes),this.element.insertAdjacentHTML(`beforeend`,gS.battery),this.element.append(t,n),this.element.hidden=!0}show(e){this.element.hidden=!e}},eC=class{album;element=R(`div`,`gallery`);picture=R(`img`,`large`);verdict=R(`p`,`verdict`);strip=R(`div`,`strip`);at=0;constructor(e,t){this.album=e;let n=L(`close`,rr.labels.close,gS.close);n.addEventListener(`click`,()=>this.close());let r=R(`button`,`told`,rr.notes);r.type=`button`,r.addEventListener(`click`,t),this.picture.alt=``,this.picture.draggable=!1,this.element.hidden=!0,this.element.role=`dialog`,this.element.ariaLabel=rr.labels.photos,this.element.append(this.picture,this.verdict,this.strip,r,n);let i=null;this.element.addEventListener(`pointerdown`,e=>i={x:e.clientX,y:e.clientY}),this.element.addEventListener(`pointerup`,e=>{if(!i||e.target instanceof HTMLButtonElement)return;let[t,n]=[e.clientX-i.x,e.clientY-i.y];i=null,n>80&&n>Math.abs(t)?this.close():Math.abs(t)>36&&this.show(this.at+(t<0?1:-1))})}get isOpen(){return!this.element.hidden}open(){let{prints:e}=this.album;e.length!==0&&(this.strip.replaceChildren(...e.map((e,t)=>{let n=L(`small`,`${rr.labels.photo} ${t+1}`,``),r=R(`img`);return r.alt=``,e.ready.then(({url:e})=>e&&(r.src=e)),n.append(r),n.addEventListener(`click`,()=>this.show(t)),n})),this.element.hidden=!1,this.show(e.length-1))}close(){this.element.hidden=!0}show(e){let{prints:t}=this.album;this.at=Math.min(t.length-1,Math.max(0,e));let n=t[this.at];n&&(n.ready.then(({url:e})=>e&&t[this.at]===n&&(this.picture.src=e)),this.verdict.replaceChildren(...tC(n)),this.verdict.classList.toggle(`good`,n.photo.clarity.likeness),[...this.strip.children].forEach((e,t)=>e.ariaCurrent=String(t===this.at)),this.strip.children[this.at]?.scrollIntoView({inline:`center`,block:`nearest`}))}};function tC({photo:{clarity:e}}){return e.reason===`nobody`?[]:[e.reason?rr.reasons[e.reason]:e.perfect?rr.reasons.perfect:rr.reasons.likeness,R(`b`,``,String(e.score))]}var nC=40,rC=.2,iC=`<path d="M-7 4 0-3.5 7 4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,aC=(e,t)=>`<g class="${e}" transform="rotate(${t}) translate(0 -42)">${iC}</g>`,oC=class{element=R(`div`,`pad`);turn=0;walk=0;knob=R(`i`);finger=null;constructor(){this.element.role=`group`,this.element.ariaLabel=rr.labels.pad,this.element.innerHTML=`<svg viewBox="-60 -60 120 120" aria-hidden="true">${aC(`ahead`,0)}${aC(`right`,90)}${aC(`back`,180)}${aC(`left`,270)}</svg>`,this.element.append(this.knob),this.element.addEventListener(`pointerdown`,e=>{if(this.finger===null&&e.button===0){this.finger=e.pointerId;try{this.element.setPointerCapture(e.pointerId)}catch{}this.push(e),e.preventDefault()}}),this.element.addEventListener(`pointermove`,e=>{e.pointerId===this.finger&&this.push(e)});for(let e of[`pointerup`,`pointercancel`,`lostpointercapture`])this.element.addEventListener(e,e=>{e.pointerId===this.finger&&this.release()})}release(){this.finger=null,this.show(0,0)}push(e){let{left:t,top:n,width:r,height:i}=this.element.getBoundingClientRect();this.show((e.clientX-t-r/2)/nC,-(e.clientY-n-i/2)/nC)}show(e,t){let n=Math.hypot(e,t),r=n>1?e/n:e,i=n>1?t/n:t;[this.turn,this.walk]=sC(r,i),this.knob.style.transform=`translate(${(r*nC*.62).toFixed(1)}px, ${(-i*nC*.62).toFixed(1)}px)`,this.element.classList.toggle(`pressed`,this.finger!==null);for(let[e,t]of[[`ahead`,this.walk>0],[`back`,this.walk<0],[`left`,this.turn<0],[`right`,this.turn>0]])this.element.classList.toggle(e,t)}};function sC(e,t){let n=(e,t)=>{let n=Math.max(rC,Math.abs(t)*.42),r=(Math.abs(e)-n)/.8;return r<=0?0:Math.sign(e)*Math.min(1,r)};return[n(e,t),n(t,e)]}var cC=3600,lC=2800,uC=.24,dC={least:46,most:168,free:118},fC=class{element=R(`div`,`viewfinder`);pad=new oC;torch=L(`torch`,rr.labels.torch,gS.torch);shutter=L(`shutter`,rr.labels.shutter,``);flash=L(`flash`,rr.labels.flash,`<span>${gS.flashOn}</span>`);zoom=L(`zoom`,rr.labels.zoom,`<span>1×</span>`);settings=L(`adjust`,rr.labels.settings,`<span>${gS.settings}</span>`);battery=R(`div`,`battery`);percent=R(`span`);aim=R(`div`,`aim`);ears={left:R(`div`,`ear left`),right:R(`div`,`ear right`)};focus=R(`div`,`focus`,R(`i`),R(`i`),R(`i`),R(`i`));sign=R(`div`,`sign`);last=L(`last`,rr.labels.lastPhoto,``);thumb=R(`canvas`);count=R(`output`);verdict=R(`div`,`stamp`);notice=R(`div`,`notice`);noticeTimer=0;verdictTimer=0;shown=new Map;constructor(e){this.battery.append(this.percent),this.battery.insertAdjacentHTML(`beforeend`,gS.battery),this.battery.role=`img`,this.thumb.width=this.thumb.height=138,this.last.append(this.thumb,this.count),this.notice.role=`status`,this.verdict.role=`status`,this.focus.ariaHidden=this.aim.ariaHidden=this.sign.ariaHidden=this.ears.left.ariaHidden=this.ears.right.ariaHidden=`true`,this.element.append(this.ears.left,this.ears.right,R(`div`,`top`,this.flash,this.settings,this.battery),this.focus,this.aim,this.sign,this.notice,R(`div`,`controls`,this.last,this.verdict,this.torch,this.pad.element,this.zoom,this.shutter)),nr(this.torch,e.torch),nr(this.shutter,e.shutter),nr(this.flash,e.flash),nr(this.zoom,e.zoom),this.last.addEventListener(`click`,e.photos),this.settings.addEventListener(`click`,e.settings)}update(e,t,n){let{phone:r,sight:i,demon:a,light:o}=e;this.when(`torch`,r.torch.on!==r.torch.asked,e=>{this.torch.ariaPressed=String(e),e&&this.torch.classList.remove(`calling`)}),e.player.pace!==0&&this.pad.element.classList.remove(`calling`),this.when(`failing`,r.torch.on&&r.torch.level<.5,e=>this.torch.classList.toggle(`failing`,e)),this.when(`flash`,r.flash.armed,e=>{this.flash.ariaPressed=String(e),this.flash.firstElementChild.innerHTML=e?gS.flashOn:gS.flashOff}),this.when(`charging`,r.flash.armed&&r.flash.charge<1,e=>this.flash.classList.toggle(`charging`,e)),this.when(`zoom`,r.zoom,e=>{this.zoom.ariaPressed=String(e===2),this.zoom.firstElementChild.textContent=`${e}×`}),this.when(`battery`,Math.ceil(r.battery*100),e=>{this.percent.textContent=`${e}`,this.battery.ariaLabel=`${rr.labels.battery} ${e}%`,this.battery.style.setProperty(`--charge`,String(Math.max(.04,e/100))),this.battery.classList.toggle(`low`,e<=20)}),this.when(`waiting`,r.shutterWait>0,e=>this.shutter.classList.toggle(`waiting`,e)),this.when(`photos`,e.photos.length,e=>{e>0&&this.shutter.classList.remove(`calling`),this.count.textContent=e>0?String(e):``,this.last.classList.toggle(`empty`,e===0)}),this.when(`held`,o===`face`,e=>this.aim.classList.toggle(`held`,e)),this.when(`locked`,r.focus.locked,e=>this.focus.classList.toggle(`locked`,e));let s=a!==null&&(a.state===`caught`||a.state===`dazed`||a.state===`seen`)&&o!==`none`&&i?.at&&Math.abs(i.at.x)<.94&&Math.abs(i.at.y)<.94&&i.metres<F.torchRange?i:null,c=s?Math.min(dC.most,Math.max(dC.least,s.size*n*1.45)):dC.free,l=s?(s.at.x+1)/2*t:t/2,u=s?(1-s.at.y)/2*n:n/2;this.when(`box`,`${l.toFixed(0)} ${u.toFixed(0)} ${c.toFixed(0)}`,()=>{this.focus.style.setProperty(`--size`,`${c.toFixed(0)}px`),this.focus.style.translate=`${(l-c/2).toFixed(1)}px ${(u-c/2).toFixed(1)}px`}),this.when(`face`,s!==null,e=>this.focus.classList.toggle(`face`,e))}callToTorch(){this.shown.get(`torch`)||this.torch.classList.add(`calling`)}callToLook(e){e&&(this.sign.innerHTML=gS[e]),this.sign.className=e?`sign calling ${e}`:`sign`}callToWalk(){this.pad.element.classList.add(`calling`)}callToShutter(){this.shown.get(`photos`)||this.shutter.classList.add(`calling`)}hear(e,t=1){if(Math.abs(e)<uC)return;let n=e<0?this.ears.left:this.ears.right;n.style.setProperty(`--loud`,t.toFixed(2)),n.classList.remove(`heard`),n.offsetWidth,n.classList.add(`heard`)}keep(e){let t=this.thumb.getContext(`2d`);if(!t)return;let n=e.width,r=Math.max(0,e.height*.44-n/2);t.drawImage(e,0,r,n,n,0,0,this.thumb.width,this.thumb.height),this.last.classList.remove(`new`),this.last.offsetWidth,this.last.classList.add(`new`)}judge(e){let t=tC(e);clearTimeout(this.verdictTimer),this.verdict.classList.toggle(`shown`,t.length>0),t.length!==0&&(this.verdict.replaceChildren(...t),this.verdict.classList.toggle(`good`,e.photo.clarity.likeness),this.verdictTimer=window.setTimeout(()=>this.verdict.classList.remove(`shown`),lC))}say(e,t=cC){this.notice.textContent=e,this.notice.classList.add(`shown`),clearTimeout(this.noticeTimer),t<1/0&&(this.noticeTimer=window.setTimeout(()=>this.unsay(),t))}unsay(){this.notice.classList.remove(`shown`)}when(e,t,n){this.shown.get(e)!==t&&(this.shown.set(e,t),n(t))}},pC=`image/jpeg`,mC=30,hC=class{photo;width;height;url=null;ready;constructor(e,t,n,r){this.photo=e,this.width=t,this.height=n,this.ready=r.then(e=>(e&&(this.url=URL.createObjectURL(e)),this))}},gC=class{prints=[];kept=Promise.resolve();negatives;constructor(e=!1){this.negatives=e?null:new na(`angels-and-demons.photos`,`photos`,`number`,1)}add(e,t){let n=document.createElement(`canvas`),{width:r,height:i}=Object.assign(n,{width:t.width,height:t.height});n.getContext(`2d`)?.drawImage(t,0,0);let a=new Promise(e=>n.toBlob(e,pC,.88));a.then(()=>n.width=n.height=0);let o=new hC(e,r,i,a);this.prints.push(o);let{number:s}=e;this.keep(async t=>{let n=await(await a)?.arrayBuffer();n&&await t.put({number:s,photo:e,picture:n,width:r,height:i})});for(let e of _C(this.prints.map(e=>e.photo)))this.drop(e);return o}of(e){return this.prints.find(t=>t.photo===e)??null}async restore(){for(let{photo:e,picture:t,width:n,height:r}of await this.negatives?.all()??[])this.prints.push(new hC(e,n,r,Promise.resolve(new Blob([t],{type:pC}))));return this.prints.map(({photo:e})=>e)}forget(){this.keep(e=>e.clear())}drop(e){let[t]=this.prints.splice(this.prints.findIndex(t=>t.photo===e),1);t.ready.then(({url:e})=>e&&URL.revokeObjectURL(e)),this.keep(t=>t.remove(e.number))}keep(e){let{negatives:t}=this;t&&(this.kept=this.kept.then(()=>e(t)).catch(()=>void 0))}};function _C(e,t=mC){let n=ti(e);return e.slice(0,-t).filter(e=>e!==n)}var ew=k.degToRad(88),tw=class{sensor=new M;sensed=!1;turn;tilt;goal=null;constructor(e=0,t=0){this.turn=e,this.tilt=t}get hasSensor(){return this.sensed}sense(e){this.sensor.copy(e),this.sensed||(this.sensed=!0,this.turn-=gr(e),this.tilt=0)}release(){if(!this.sensed)return;let e=this.view(0);this.turn=gr(e),this.tilt=dr(e),this.sensor.identity(),this.sensed=!1,this.goal=null}nudge(e,t){let n=this.sensed?dr(this.sensor):0;this.turn=fr(this.turn+e),this.tilt=k.clamp(this.tilt+t,-ew-n,ew-n),this.goal&&=null}recentre(e=!1){let t=this.sensed?-gr(this.sensor):0;this.goal=e?null:{turn:t,tilt:0},e&&(this.turn=t,this.tilt=0)}view(e,t=new M){if(this.goal){let t=1-Math.exp(-e*14),n=fr(this.goal.turn-this.turn);this.turn=fr(this.turn+n*t),this.tilt+=(this.goal.tilt-this.tilt)*t,Math.abs(n)<.002&&Math.abs(this.goal.tilt-this.tilt)<.002&&(this.goal=null)}return ei(this.sensor,this.turn,this.tilt,t)}},nw=class{last=new M;delta=new M;lastTime=-1/0;wx=0;wy=0;wz=0;get hasReading(){return this.lastTime!==-1/0}push(e,t){let n=(t-this.lastTime)/1e3;if(n>5e-4&&n<.1){this.delta.copy(this.last).invert().multiply(e),this.delta.w<0&&this.delta.set(-this.delta.x,-this.delta.y,-this.delta.z,-this.delta.w);let t=Math.hypot(this.delta.x,this.delta.y,this.delta.z),r=2*Math.atan2(t,this.delta.w),i=t>1e-9?r/t/n:0,a=.6;this.wx+=(this.delta.x*i-this.wx)*a,this.wy+=(this.delta.y*i-this.wy)*a,this.wz+=(this.delta.z*i-this.wz)*a}else n!==0&&(this.wx=this.wy=this.wz=0);this.last.copy(e),this.lastTime=t}get speed(){return Math.hypot(this.wx,this.wy,this.wz)}at(e,t=new M){t.copy(this.last);let n=(e-this.lastTime)/1e3,r=this.speed;if(n<=0||n>.1||r<1e-6)return t;let i=r*Math.min(n,.03)/2,a=Math.sin(i)/r;return this.delta.set(this.wx*a,this.wy*a,this.wz*a,Math.cos(i)),t.multiply(this.delta).normalize()}},rw=class{stillHz;turnHz;value=new M;previous=new M;speed=0;started=!1;constructor(e=5,t=26){this.stillHz=e,this.turnHz=t}reset(){this.started=!1,this.speed=0}follow(e,t,n=new M){if(!this.started||t<=0)return this.value.copy(e),this.previous.copy(e),this.started=!0,n.copy(e);let r=this.previous.angleTo(e)/t;this.previous.copy(e),this.speed+=(r-this.speed)*(1-Math.exp(-2*Math.PI*4*t));let i=this.stillHz+this.turnHz*this.speed;return this.value.slerp(e,1-Math.exp(-2*Math.PI*i*t)).normalize(),n.copy(this.value)}},iw=class{tracker=new nw;state=`waiting`;reading=new M;listening=!1;async start(e=1200){if(this.state===`on`)return this.state;try{if(await globalThis.DeviceOrientationEvent?.requestPermission?.()===`denied`)return this.state=`refused`}catch{return this.state=`refused`}this.listen();let t=performance.now()+e;for(;!this.tracker.hasReading&&performance.now()<t;)await new Promise(e=>setTimeout(e,40));return this.state=this.tracker.hasReading?`on`:`missing`}listen(){this.listening||(this.listening=!0,addEventListener(`deviceorientation`,e=>{e.alpha!==null&&e.beta!==null&&e.gamma!==null&&(pr(e.alpha,e.beta,e.gamma,ow(),this.reading),this.tracker.push(this.reading,aw(e)),this.state=`on`)}))}};function aw(e){let t=performance.now();return Math.abs(t-e.timeStamp)<250?e.timeStamp:t}function ow(){return screen.orientation?.angle??window.orientation??0}var sw=12,cw=.04,lw=115,uw=.06,dw=class{viewpoint=new sr;motion=new iw;gait=new cr;look;turning=new pn;lens={position:this.viewpoint.position,view:this.viewpoint.view,body:this.viewpoint.body,aspect:402/874,swing:0};room=1/0;byHand=!1;steady=new rw;drift;held=new M;before=new M;since=new M;fresh=!0;thumb=0;constructor(e,t=0,n=0){this.look=new tw(k.degToRad(t),k.degToRad(n)),this.drift=new hr(e)}get dragOnly(){return this.byHand}set dragOnly(e){this.byHand=e,e&&this.look.release()}move(e,t,n,r,i){let{viewpoint:a,look:o,held:s}=this;this.motion.tracker.hasReading&&!this.byHand&&o.sense(this.steady.follow(this.motion.tracker.at(i+sw,s),n,s)),this.thumb+=(t*Math.sqrt(Math.abs(t))-this.thumb)*(1-Math.exp(-n/uw)),Math.abs(this.thumb)>.001&&o.nudge(-this.thumb*k.degToRad(lw)*n,0),a.place(e.s,o.view(n,s),e.x),this.drift.apply(r,o.hasSensor?.3:1,a.position,a.view),this.gait.apply(e.walked,e.pace,n,a.position,a.view),a.position.x=k.clamp(a.position.x,-this.room,this.room),this.measure(n)}settle(){this.fresh=!0}faceAhead(){this.look.recentre(!0),this.settle()}turnTo(e,t,n){let[r,i]=[gr(this.held),dr(this.held)].map(k.radToDeg);this.look.nudge(k.degToRad(_r(r,e,n)-r),k.degToRad(_r(i,t,n)-i))}measure(e){let{view:t}=this.viewpoint;if(this.fresh||e<=0)this.turning.set(0,0,0),this.fresh=!1;else{this.since.copy(this.before).invert().multiply(t),this.since.w<0&&this.since.set(-this.since.x,-this.since.y,-this.since.z,-this.since.w);let n=2/e,r=1-Math.exp(-e/cw);this.turning.x+=(this.since.x*n-this.turning.x)*r,this.turning.y+=(this.since.y*n-this.turning.y)*r,this.turning.z+=(this.since.z*n-this.turning.z)*r}this.before.copy(t),this.lens.swing=k.radToDeg(this.turning.length())}},fw=2.1,pw=.03,mw=.04,hw=.0075,gw={place:`none`,danger:0,creatures:[],angel:null},_w=1500,eT=class{jump;bus=new hm;later=new oh;album;sound;hand;renderer;viewfinder;gallery;curtain=new pS;cracks;overlay;layer=R(`div`,`layer`);pages=R(`div`,`layer pages`);notes=()=>{};onPicture=()=>{};bot=null;awake=!1;blind=!1;holds;entered=null;hushed=!1;screening=!1;dead=new _S({again:()=>this.again(),notes:()=>this.notes()});again=()=>{};blink=R(`div`,`blink`);glitch=new i5;canvas;pointer;keys;pace;loop;beat=null;ticks=0;charge=1;pressed=ni();held={walk:0,turn:0};feet={s:0,x:0,walked:0,pace:0};waiting=[];fixedSize=null;constructor(e,t,n){this.jump=t,this.holds=t.onTap;let r=this.canvas=R(`canvas`,`picture`);r.role=`img`,r.ariaLabel=rr.labels.picture,this.renderer=new lS(r),this.album=new gC(or(t)),this.gallery=new eC(this.album,()=>this.notes()),this.sound=new fx(n.seed),this.hand=new dw(n.fork(`hand`),t.yaw,t.pitch),this.cracks=new uS(n.fork(`glass`)),this.pace=new s5(t.scale??Math.min(1,fw/devicePixelRatio)),this.viewfinder=new fC({torch:()=>this.press(`torch`),shutter:()=>this.press(`shutter`),flash:()=>this.press(`flash`),zoom:()=>this.press(`zoom`),photos:()=>this.gallery.open(),settings:()=>this.showSettings(()=>location.assign(location.pathname))}),this.viewfinder.element.hidden=!0,this.overlay=new hx({distance:e=>this.standAt(e),relief:()=>this.beat?.relief?.()}),this.overlay.element.hidden=!t.debug,e.append(r,this.blink,this.viewfinder.element,this.layer,this.gallery.element,this.cracks.element,this.dead.element,this.curtain.element,this.pages,this.overlay.element),this.pointer=new ah(r,{turn:(e,t)=>this.awake&&this.hand.look.nudge(e,t),doubleTap:()=>this.hand.look.recentre(),threeFingerTap:()=>this.overlay.toggle()},()=>2*Math.tan(k.degToRad(mr(this.beat?.world.phone.zoom??1))/2)/Math.max(1,r.clientHeight)),this.keys=new _m(e=>this.key(e)),this.bus.on(`photo.taken`,e=>this.expose(e)),this.bus.on(`flash.armed`,({on:e})=>this.viewfinder.say(e?rr.notices.flashOn:rr.notices.flashOff)),r.addEventListener(`webglcontextlost`,e=>e.preventDefault()),r.addEventListener(`webglcontextrestored`,()=>location.reload()),document.addEventListener(`visibilitychange`,()=>this.sound.sleep(document.hidden)),ia(()=>{let{volume:e,sudden:t,dragOnly:n,leftHanded:r}=ra;Object.assign(this.sound,{volume:e,sudden:t}),this.viewfinder.element.classList.toggle(`left-handed`,r),this.hand.dragOnly!==n&&(this.hand.dragOnly=n,!n&&this.awake&&this.hand.motion.start())}),new ResizeObserver(()=>this.fit()).observe(r),this.fit(),this.loop=new tr({step:()=>this.step(),render:(e,t,n)=>this.render(e,t,n)})}enter(e){let t=e.stage!==this.beat?.stage;this.beat=e,this.hand.room=e.room??1/0,this.standStill(),t&&this.renderer.enter(e.stage),this.glitch.end(),this.loop.start(),this.entered?.()}async breakUp(e=`stutter`){e&&this.sound.play(e),this.glitch.begin(ra.softFlash?mw:1),await this.later.until(()=>this.glitch.isBlank)}heal(){this.glitch.end()}tap(){return new Promise(e=>this.canvas.addEventListener(`click`,()=>e(),{once:!0}))}standStill(){this.beat&&tT(this.beat.world.player,this.feet),this.hand.settle()}async begin(){this.sound.start(),this.wake(),this.pointer.mouseTurns=!nT();let e=ra.dragOnly?`missing`:this.hand.motion.start();rT(),this.tellAbout(await e)}async needs(e){let t=R(`div`,`notice shown`,rr.notices.loading);t.role=`status`;let n=setTimeout(()=>{this.holds||this.pages.prepend(t)},_w);try{return await e}finally{clearTimeout(n),t.remove()}}async beginOnTap(){this.wake();let{canvas:e,holds:t,viewfinder:n}=this;t&&!this.beat&&(n.say(rr.notices.loading,1/0),await new Promise(e=>this.entered=e)),t?n.say(rr.notices.tapToBegin,1/0):nT()&&n.say(rr.notices.tapForMotion);let r=new AbortController,{signal:i}=r,a=async()=>{r.abort(),this.sound.start();let e=nT();e&&rT();let i=e?await this.hand.motion.start():null;t&&(n.unsay(),this.pressed=ni(),this.holds=!1),i&&this.tellAbout(i)};(t?e.parentElement:e).addEventListener(`click`,a,{signal:i}),t&&addEventListener(`keydown`,({key:e})=>void(/^(.|Arrow\w+)$/.test(e)&&a()),{signal:i})}get deaf(){return this.hushed}set deaf(e){this.hushed=e,this.pressed=ni(),this.viewfinder.pad.release(),e&&this.gallery.close(),this.showButtons()}set filming(e){this.screening=e,this.deaf=e}showButtons(){let{hushed:e,screening:t,awake:n,jump:{hud:r},viewfinder:{element:i}}=this;i.hidden=!n||!r||e&&!t,i.classList.toggle(`idle`,t)}showSettings(e){let t=this.running;this.running=!1,this.viewfinder.pad.release(),this.sound.set(gw);let n=new ar({leave:e,close:()=>{n.element.remove(),this.standStill(),this.running=t},sample:e=>{this.sound.start(),this.sound.play(e===`sudden`?`sword`:`step`)}});this.pages.append(n.element)}rest(){this.running=!1,this.sound.set(gw)}wake(){this.awake=!0,this.deaf=this.hushed}async die(){this.deaf=!0,this.dead.show(!0),await new Promise(e=>this.again=e),this.dead.show(!1),this.deaf=!1}press(e){this.awake&&!this.hushed&&(this.pressed[e]=!0)}push({walk:e=this.held.walk,turn:t=this.held.turn}){this.held={walk:e,turn:t}}turn(e,t){this.hand.look.nudge(k.degToRad(e),k.degToRad(t))}standAt(e){if(!this.beat?.world.demon)return;let{demon:t,player:n,bounds:r}=this.beat.world;t.s=Math.min(n.s+e,r.far)}get world(){return this.beat?.world??null}get now(){return this.beat}get running(){return this.loop.isRunning}set running(e){e?this.loop.start():this.loop.stop()}advance(){this.step(),this.render(0,er,performance.now())}picture(){return new Promise(e=>this.waiting.push(e))}setSize(e){this.fixedSize=e,this.fit()}get scale(){return this.pace.scale}key(e){e===`overlay`?this.overlay.toggle():e===`recentre`?this.hand.look.recentre():this.press(e)}step(){let{beat:e,jump:t,hand:n}=this;if(!e)return;if(this.holds)return this.curtain.step(er);let{world:r}=e,i=t.freeze!==null;i||this.ticks++;let a=this.pressed;if(this.pressed=ni(),a.walk=i||!this.awake||this.hushed?0:this.held.walk||this.keys.walk||this.viewfinder.pad.walk,this.bot&&this.awake&&!this.hushed){let e=this.bot(r,n.lens);Object.assign(a,e.controls),n.turnTo(e.yaw,e.pitch,er)}tT(r.player,this.feet),lr(r,a,n.lens,this.bus),i&&(r.phone.torch.level=+!!r.phone.torch.on),e.step?.(er),this.glitch.step(er),this.later.step(er),this.curtain.step(er);let{battery:o}=r.phone;for(let e of[.2,.1])this.charge<=e||o>e||o===0||(this.viewfinder.say(rr.notices.batteryLow(e*100)),this.sound.play(`low-battery`));this.charge=o}render(e,t,n){let{beat:r,jump:i,hand:a,canvas:o}=this;if(!r)return;i.scale===null&&this.fixedSize===null&&i.freeze===null&&this.pace.push(t)&&this.fit(),this.onPicture(t);let{world:s}=r,{player:c,phone:l}=s,u=i.freeze??(this.ticks+e)*.016666666666666666;a.move({s:k.lerp(this.feet.s,c.s,e),x:k.lerp(this.feet.x,c.x,e),walked:k.lerp(this.feet.walked,c.walked,e),pace:c.pace},this.awake?this.held.turn||this.keys.turn||this.viewfinder.pad.turn:0,i.freeze===null?t:0,u,n);let d=l.black>0&&l.flash.burst===0||s.part===`dead`;if(this.blink.classList.toggle(`shut`,d),!d&&!this.blind||this.waiting.length>0?(i.freeze!==null&&this.renderer.settleExposure(),this.renderer.draw(this.frame(r,u,t))):this.blind&&this.renderer.live(this.frame(r,u,t)),this.waiting.length>0){let e=this.waiting.splice(0);o.toBlob(t=>e.forEach(e=>e(t)),`image/png`)}r.drawn?.(t),this.viewfinder.update(s,o.clientWidth,o.clientHeight),this.overlay.wants(n,t)&&this.report(s)}frame(e,t,n,r=!1){let{phone:i}=e.world;return ra.softFlash&&!r&&i.flash.burst>0&&(i={...i,flash:{...i.flash,burst:i.flash.burst*pw}}),{viewpoint:this.hand.viewpoint,time:t,seconds:n,...e.lights?.(i)??{torch:i.torch.level,flash:i.flash.burst},zoom:i.zoom,actors:e.actors?.()??[],fault:this.glitch.fault,trouble:e.trouble?.()??null}}async restoreAlbum(){let e=await this.album.restore(),t=(await this.album.prints.at(-1)?.ready)?.url;return t&&this.viewfinder.keep(await ir(t)),e}expose(e){let{beat:t,hand:n}=this;if(!t)return;let r=e.flash?F.exposure.flash:F.exposure.torch,i=2*Math.tan(k.degToRad(mr(t.world.phone.zoom))/2);this.renderer.draw(this.frame(t,this.jump.freeze??this.ticks*.016666666666666666,0,!0),null,{move:{x:n.turning.y*r/(i*n.lens.aspect),y:-n.turning.x*r/i},soft:e.focused?0:hw});let a=this.album.add(e,this.canvas);this.viewfinder.keep(this.canvas),e.clarity.likeness||this.later.in(.22,()=>this.viewfinder.judge(a))}report(e){let{cost:t,memory:n}=this.renderer,{phone:r,demon:i,sight:a}=e;this.overlay.update({scale:this.pace.scale,pixels:`${this.canvas.width} × ${this.canvas.height}`,calls:t.calls,triangles:t.triangles,memory:n.used,pose:i?`${i.state}, ${i.pose}`:null,distance:ur(e),aim:a,hand:this.hand.lens.swing,motion:this.hand.motion.state,battery:r.battery,flash:r.flash.charge,problems:this.jump.problems})}fit(){let{fixedSize:e,canvas:t,hand:n}=this,{width:r,height:i,density:a}=e??{width:t.clientWidth,height:t.clientHeight,density:devicePixelRatio*this.pace.scale};r!==0&&i!==0&&(n.lens.aspect=r/i,this.renderer.setSize(r,i,a))}tellAbout(e){nT()&&(e===`refused`?this.viewfinder.say(rr.notices.motionRefused):e===`missing`&&this.viewfinder.say(rr.notices.motionMissing))}};function tT({s:e,x:t,walked:n,pace:r},i){Object.assign(i,{s:e,x:t,walked:n,pace:r})}var nT=()=>matchMedia(`(pointer: coarse)`).matches;function rT(){let e=()=>navigator.wakeLock?.request(`screen`).catch(()=>void 0);e(),document.addEventListener(`visibilitychange`,()=>{document.visibilityState===`visible`&&e()})}export{m7 as a,s9 as c,s7 as d,o7 as f,c8 as g,p5 as h,n9 as i,u7 as l,f5 as m,nT as n,p7 as o,c5 as p,tC as r,g7 as s,eT as t,f7 as u};