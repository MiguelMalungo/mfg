import{A as e,K as t,L as n,M as r,N as i,P as a,a as o,at as s,i as c,in as l,k as u,nn as d,q as f,tn as p,vn as m,x as h,yn as g}from"./three.core-CX-HbF2M.js";import{n as _,t as v}from"./bake-B6ESHk4f.js";import{t as y}from"./feather-tile.frag-DdHUWPx3.js";import{t as b}from"./dust-dWKczfF-.js";import{n as x}from"./ease-WNsE76jG.js";import{o as S,s as C,t as w}from"./surface.vert-BxR-ja2O.js";import{i as T}from"./torch-Df27TcOZ.js";import{c as E,i as ee,l as D,n as O,r as k,s as te,t as ne,u as A}from"./feather-mesh-C_Fpinar.js";import{i as re,n as ie,t as ae}from"./old-stair-Cs881cQf.js";import{t as oe}from"./masonry-DeGYeOVu.js";import{t as se}from"./glsl-CKfxjATY.js";var ce=(e,t)=>e.two*Math.sin(2*t+e.twoAt)+e.three*Math.sin(3*t+e.threeAt),le=(e,t)=>2*e.two*Math.cos(2*t+e.twoAt)+3*e.three*Math.cos(3*t+e.threeAt),ue=.44,de=Math.PI*2,et=[{radius:5.5,chord:2.85,thick:.74,flight:2.2,sweep:[.95,.34],wings:4,stream:1,lead:1},{radius:3.9,chord:2.25,thick:.58,flight:1.8,sweep:[.92,.34],wings:3,stream:-1,lead:1},{radius:2.55,chord:1.12,thick:.34,flight:1.38,sweep:[1.36,.74],wings:3,stream:1,lead:1}];function tt(e){return et.map(({wings:t,...n},r)=>{let i=e.fork(`hoop ${r}`),a=(e,t)=>({two:e*i.range(.8,1.2),twoAt:i.range(0,de),three:t*i.range(.7,1.3),threeAt:i.range(0,de)}),o=Array.from({length:t},()=>i.range(.84,1.18)),s=o.reduce((e,t)=>e+t,0),c=i.range(0,de);return{...n,sway:a(.15,.07),swell:a(.009,.007),twist:a(.14,.1),wings:o.map(e=>{let t={from:A(c),span:e/s*de};return c+=t.span,t})}})}var nt=(e,t)=>A(t*e.stream),rt=(e,t)=>A(t*e.stream);function j(e,t){for(let n=0;n<e.wings.length;n++){let r=A(t-e.wings[n].from);if(r<e.wings[n].span)return{wing:n,at:r/e.wings[n].span}}return{wing:0,at:0}}var it=(e,t)=>.5+.5*Math.cos((e-t)*de);function M(e,t){return{chord:e.chord*(.84+.22*it(t,.3)),thick:e.thick*(.74+.42*it(t,.1)),flight:e.flight*(.7+.42*D(.12,.78,t)-.16*D(.86,1,t)),sweep:E(e.sweep[0],e.sweep[1],D(-.05,1,t))}}var at=()=>({at:new m,along:new m,out:new m,across:new m});function ot(e,t,n){let r=ce(e.sway,t),i=e.radius*(1+ce(e.swell,t)),a=le(e.sway,t),o=e.radius*le(e.swell,t),[s,c,l,u]=[Math.cos(r),Math.sin(r),Math.cos(t),Math.sin(t)],{at:d,along:f,out:p,across:m}=n;d.set(s*l,c,s*u),f.copy(d).multiplyScalar(o),f.x+=i*(-c*a*l-s*u),f.y+=i*s*a,f.z+=i*(-c*a*u+s*l),f.normalize(),p.copy(d).addScaledVector(f,-d.dot(f)).normalize(),m.crossVectors(f,p);let h=ce(e.twist,t),[g,_]=[Math.cos(h),Math.sin(h)],{x:v,y,z:b}=p;return p.multiplyScalar(g).addScaledVector(m,_),m.multiplyScalar(g),m.x-=v*_,m.y-=y*_,m.z-=b*_,d.multiplyScalar(i),f.multiplyScalar(e.stream),m.multiplyScalar(-e.lead),n}var st=()=>({at:new m,normal:new m,back:new m,along:new m}),N=at(),ct=.6;function lt(e,t,n,r,i){ot(e,t,N);let{chord:a,thick:o}=M(e,j(e,nt(e,t)).at),s=o*(n>0?1:ct),c=r*r,l=Math.max(0,1-c),u=(c-ue)*a,d=s*2.6*r*l,f=2*r*a,p=s*2.6*(1-3*c),m=u/e.radius,h=n*d-u*m/2,g=n*p-m*f,_=Math.hypot(f,g);return i.along.copy(N.along),i.at.copy(N.at).addScaledVector(N.across,u).addScaledVector(N.out,h),i.back.copy(N.across).multiplyScalar(f/_).addScaledVector(N.out,g/_),i.normal.copy(N.out).multiplyScalar(f/_).addScaledVector(N.across,-g/_).multiplyScalar(n),i}function ut(e,t,n){let r=e.thick*.95*(t>0?1:ct),i=0;for(let t=0;t<24;t++){let a=(t+.5)/24*n;i+=Math.hypot(2*a*e.chord*.95,r*2.6*(1-3*a*a))*(n/24)}return i}function dt(e,t,n){let r=0,i=1;for(let a=0;a<18;a++){let a=(r+i)/2;ut(e,t,a)<n?r=a:i=a}return(r+i)/2}function en(e){let t=-.44*e.chord*.95,n=.56*e.chord*.95+e.flight*.85*Math.sin((e.sweep[0]+e.sweep[1])/2);return{offset:-e.lead*(t+n)/2/e.radius,half:(n-t)/2/e.radius}}var tn=()=>({centre:new m,sun:new m,power:0,size:1,burn:0,aperture:1,opened:0,smoke:0,white:0,hoops:Array.from({length:3},()=>({turn:new s,scale:1,unfold:0}))}),nn=[new m(-.7,.16,.7),new m(.36,.46,.81),new m(.3,.86,-.41)].map(e=>e.normalize()),rn=[1,1,-1],an=[.12,.14,.19],on=[[.36,1.57],[.42,2.5],[.3,.7]],sn={first:.38,apart:.1,lasts:.27},cn=.62,ln=1.2,un=[1,0,2],dn=new m(0,1,0),er=new m(1,0,0),tr=new m(0,0,1);function nr(e,t){let n=un.indexOf(e),r=Math.floor(Math.max(0,t));return Math.floor((r+3-1-n)/3)+(r%3===n?te(Math.max(0,t)-r):0)}var rr=class{shapes;stand;phases;covers;rest;closed;constructor(e,t,n){this.shapes=t,this.stand=n,this.phases=nn.map((t,n)=>{let r=e.fork(`wheel ${n}`);return Array.from({length:8},()=>r.range(0,Math.PI*2))}),this.covers=t.map(en),this.rest=nn.map(e=>new s().setFromUnitVectors(dn,e)),this.closed=on.map(([e,t])=>new s().setFromUnitVectors(dn,new m(Math.sin(e)*Math.cos(t),Math.cos(e),Math.sin(e)*Math.sin(t))))}at(e,{presence:t,voice:n,notches:r,binding:i},a,o){let{rest:s,sky:c,stair:l}=this.stand,u=Math.min(1,Math.max(0,t)),d=Math.min(1,Math.max(0,i));o.burn=D(0,.17,u)*E(1,.3,D(.19,.34,u))*(1-.8*D(.5,.96,u)),o.aperture=1-.76*D(.16,.3,u)*(1-D(.5,.76,u));let f=D(.12,.5,u),p=Math.exp(-(((u-.44)/.13)**2));o.power=D(.08,.3,u)*(1+3.2*p)*(1+.9*n*(1+.12*Math.sin(e*5.3)+.1*Math.sin(e*8.9+1))),o.smoke=D(.34,.78,u)*(1-D(0,.42,d)),o.opened=Math.min(1,Math.max(0,(u-.7)/.3)),o.centre.copy(s),o.centre.y+=Math.sin(e*.21+1)*.16+Math.sin(e*.093)*.12,o.centre.x+=Math.sin(e*.13+2)*.12,o.centre.y=E(c,o.centre.y,1-(1-f)**1.6),o.sun.copy(o.centre);let m=D(.04,.46,d),h=D(.08,.56,d),g=te((d-.54)/.2);return o.size=E(1,.72,h),d>0&&(o.centre.lerp(ar.set(l.x,l.y+E(1.2,.8,g),l.z),h),o.sun.lerp(ar.set(l.x,l.y+E(3.9,2.7,D(.54,1,d)),l.z),h),o.power*=1+5*D(.62,.86,d)+60*D(.8,1,d)),o.white=D(.76,1,d)**2,o.aperture*=1+7*o.white**2,sr.subVectors(a,o.sun).normalize(),o.hoops.forEach((t,i)=>{let a=this.phases[i],o=sn.first+(2-i)*sn.apart,s=Math.min(1,Math.max(0,(u-o)/sn.lasts));t.unfold=s;let c=1-(1-s)**3;t.scale=E(.16,1,c)*(1+.05*Math.sin(s*Math.PI))*E(1,.54,h)*E(1,.8,g);let l=1-m,d=1+i*.13,f=n*.085,p=.3*Math.sin(e*.117*d+a[0])+.16*Math.sin(e*.0713*d+a[1])+f*Math.sin(e*2.1*d+a[2]),_=.28*Math.sin(e*.0931*d+a[3])+.15*Math.sin(e*.151*d+a[4])+f*Math.cos(e*2.1*d+a[2]),v=i%2?-1:1,y=v*(e*(.034+.006*i)+a[5]-1.9*(1-s)**2+.12*n*Math.sin(e*1.3+a[6])),b=nr(i,r)*cn*v;t.turn.copy(this.rest[i]).multiply(or.setFromAxisAngle(er,p*l+b)).multiply(or.setFromAxisAngle(tr,_*l)),m>0&&t.turn.slerp(this.closed[i],m),t.turn.multiply(or.setFromAxisAngle(dn,y+v*b*ln+v*cn*g)),this.spare(i,t.turn,l)}),o}spare(e,t,n){cr.copy(dn).applyQuaternion(t),lr.crossVectors(cr,sr);let r=lr.length();if(r<1e-6)return;let{sway:i}=this.shapes[e],{offset:a,half:o}=this.covers[e];ur.copy(sr).applyQuaternion(or.copy(t).invert());let s=rn[e],c=ce(i,Math.atan2(ur.z,ur.x))+a+s*o,l=s*(ir(cr.dot(sr))-ir(c)),u=Math.hypot(l,an[e])-l;t.premultiply(or.setFromAxisAngle(lr.divideScalar(r),s*u*n*D(0,.3,r)))}},ir=e=>Math.asin(Math.min(1,Math.max(-1,e))),ar=new m,or=new s,sr=new m,cr=new m,lr=new m,ur=new m,P={half:1.15,high:2.72,length:10.4,mouthHalf:.94,mouthHigh:2.34,jamb:.42},F={radius:17.2,high:3.02},I={foot:18.8,top:17.6,rim:30},L=-(P.length+Math.sqrt(F.radius**2-P.mouthHalf**2)),R={half:.82,from:L+1.25,to:L-2.75,steps:13,rise:.19,tread:.29,way:2.6,wayHigh:1.75},dr=[-.5,-R.steps*R.rise+.5,R.to-1.1],ei={axis:L,wall:I.top,rim:I.rim,gallery:F.high,mouth:[P.mouthHalf,P.mouthHigh,-P.length]},z=e=>I.foot+(I.top-I.foot)*Math.max(0,e-F.high)/(I.rim-F.high);function ti(e,t,n){let r=Math.hypot(e,n-L),i=Math.min(F.radius-r,t),a=Math.min(z(t)-r,t-F.high),o=Math.min(P.half-Math.abs(e),t,P.high-t,-n,n+P.length+.6),s=Math.min(P.mouthHalf-Math.abs(e),t,P.mouthHigh-t,n+P.length+1.2,-n-P.length+1.4);return Math.max(i,a,o,s)}function ni(e,t){let{half:n,high:r,length:i}=P;if(e.z<-i)return 1/0;let a=Math.min(t.x?(Math.sign(t.x)*n-e.x)/t.x:1/0,t.y?((t.y>0?r:0)-e.y)/t.y:1/0,t.z>0?-e.z/t.z:1/0);return e.z+t.z*a<-i?1/0:a}var B={yellow:.1,grey:.3,bare:.5,concrete:.7,dark:.9},V=(e=.5,t=0)=>({tone:[e,e,e],number:t});function ri(e){let t=new oe,n=new oe,r=new oe,i=new oe,a=new oe;return ii(t,e.fork(`wall`)),ai(n,e.fork(`passage`)),oi(r),si(i,e.fork(`stair`)),li(a,e.fork(`fittings`)),{wall:t.finish(ti),passage:n.finish(ti),floor:r.finish(ti),stair:i.finish((e,t,n)=>ie(R,e,t,n)),fittings:a.finish(ti)}}var H=Math.PI*2,U=(e,t)=>[Math.sin(e)*t,L+Math.cos(e)*t];function ii(e,t){let n=Array.from({length:181},()=>t.chance(.12)?t.range(-.34,-.05):t.gauss()*.025);n[180]=n[0];let r=[F.high,3.3,4,5.5,8,11,14,18,22,26,29,I.rim-.12,I.rim];e.sheet(180,r.length-1,V(),(e,t,i)=>{let a=r[t]+(t===r.length-1?n[e]:0);[i.x,i.z]=U(H*(1-e/180),z(a)),i.y=a});for(let t=0;t<9;t++){let n=H*((t+.32)/9),r=.62/I.foot,i=.24,a=[[r,0],[r,i],[-r,i],[-r,0]];e.sheet(a.length-1,10,V(.55,.4),(e,t,r)=>{let i=F.high+(I.rim+.05-F.high)*t/10;[r.x,r.z]=U(n+a[e][0],z(i)-a[e][1]),r.y=i})}let i=Math.asin((P.mouthHalf+.02)/F.radius);{let t=i+(H-2*i),n=i,r=[[0,0],[0,.4],[0,1.1],[0,1.9],[0,P.mouthHigh],[0,2.8],[-.07,2.82],[-.07,F.high],[1.7,F.high+.01]];e.sheet(160,r.length-1,V(.5,.8),(e,i,a)=>{let[o,s]=r[i];[a.x,a.z]=U(t+(n-t)*e/160,F.radius+o),a.y=s})}let a=[[0,P.mouthHigh],[0,2.8],[-.07,2.82],[-.07,F.high],[1.7,F.high+.01]];e.sheet(6,a.length-1,V(.5,.8),(e,t,n)=>{let[r,o]=a[t];[n.x,n.z]=U(i-2*i*e/6,F.radius+r),n.y=o})}function ai(e,t){let{half:n,high:r,length:i,mouthHalf:a,mouthHigh:o,jamb:s}=P,c=-(i-s),l=Array.from({length:4},()=>t.range(0,6)),u=(e,t)=>.012*Math.sin(e*1.1+l[t])+.007*Math.sin(e*2.7+l[(t+1)%4]);e.sheet(26,7,V(.5,.21),(e,t,i)=>{i.z=c*e/26,i.y=r*t/7,i.x=-n+u(i.z,0)*Math.sin(t/7*Math.PI)}),e.sheet(26,7,V(.5,.57),(e,t,i)=>{i.z=c*(1-e/26),i.y=r*t/7,i.x=n-u(i.z,1)*Math.sin(t/7*Math.PI)}),e.sheet(8,26,V(.47,.83),(e,t,i)=>{i.x=-n+2*n*e/8,i.z=c+-c*t/26,i.y=r-Math.abs(u(i.z,2))*Math.sin(e/8*Math.PI)}),e.sheet(2,2,V(.3,.9),(e,t,i)=>{i.x=n-n*e,i.y=r*t/2,i.z=0});let d=()=>t.chance(.3)?t.range(.004,.028):t.range(0,.006),f=[0,.03,s*.5,s-.03,s];for(let t of[-1,1]){let r=Array.from({length:17},d),i=Array.from({length:17},d);e.sheet(f.length-1,16,V(.5,.37),(e,n,s)=>{let l=t>0?f.length-1-e:e,u=l===0?r[n]+.012:l===f.length-1?i[n]+.012:0;s.x=t*(a+u),s.y=o*n/16,s.z=c-f[l]}),e.sheet(1,16,V(.5,.63),(e,i,s)=>{s.x=t*((t>0?e===1:e===0)?n+.04:a+r[i]+.012),s.y=o*i/16,s.z=c})}let p=Array.from({length:13},d);e.sheet(12,f.length-1,V(.45,.37),(e,t,n)=>{let r=f.length-1-t;n.x=-a-.03+(2*a+.06)*e/12,n.y=o+(r===0||r===f.length-1?p[e]+.012:0),n.z=c-f[r]});let m=e=>{let t=Math.min(11.999,Math.max(0,(e+a+.03)/(2*a+.06)*12)),n=Math.floor(t);return p[n]+(p[n+1]-p[n])*(t-n)};e.sheet(48,1,V(.5,.63),(e,t,i)=>{i.x=-n-.04+(2*n+.08)*e/48,i.y=t===0?o+(Math.abs(i.x)<a?m(i.x)+.006:-.03):r,i.z=c})}function oi(e){let t={left:-R.half-.18,right:R.half+.18,near:R.from+.2,far:R.to-.18},n=F.radius+.1,r=[-n,-11,-6,-3,-1.6,t.left,0,t.right,1.6,3,6,11,n],i=[L+n,L+n-.6,L+n-1.8,L+12,L+7,L+3.5,t.near,t.far,L-5,L-8,L-12,L-n];for(let n=0;n<i.length-1;n++)for(let a=0;a<r.length-1;a++){if(i[n]===t.near&&r[a]>=t.left&&r[a+1]<=t.right)continue;let[o,s,c,l]=[r[a],r[a+1],i[n],i[n+1]];e.sheet(2,2,V(),(e,t,n)=>{n.x=o+(s-o)*e/2,n.y=0,n.z=c+(l-c)*t/2})}e.sheet(4,22,V(.5,1),(e,t,n)=>{n.x=P.half*(e/2-1),n.y=.003,n.z=-((P.length+.02)*t)/22})}function si(e,t){let{half:n,from:r,to:i}=R;ae(e,R,t);let a=e=>re(t,e),o=(n,r,i,o,s,c=0)=>{let l=s+t.range(-.012,.02),u=[c?0:t.gauss()*.018,t.gauss()*.014],d=[{y:-.6,halfX:i,halfZ:o,power:14,joint:.6},{y:-.02,halfX:i,halfZ:o,power:14,joint:.5},{y:l-.045,halfX:i,halfZ:o,power:12},{y:l-.012,halfX:i-.014,halfZ:o-.014,power:10},{y:l,halfX:i-.05,halfZ:o-.05,power:9},{y:l+.002,halfX:i*.5,halfZ:o*.4,power:6},{y:l+.002,halfX:.001,halfZ:.001,power:4}],f=t.range(0,6);e.loft(n,r,d,c?56:28,a(.52),(e,t,i)=>{if(t.y<-.5)return;let a=.01*Math.sin(e*5+f)+.007*Math.sin(e*11+f*2);i.x+=Math.cos(e)*a,i.z+=Math.sin(e)*a,i.y+=(i.x-n)*u[0]+(i.z-r)*u[1],t.y>0&&(i.y-=c*Math.exp(-(((i.x-n)/.4)**2)))})};for(let e of[-1,1]){let a=r+.02;for(;a>i+.02;){let r=t.range(.6,1.05);a-r<i+.35&&(r=a-i),o(e*(n+.17),a-r/2,.17,r/2-.006,.075),a-=r}}o(-.5,i-.17,.66,.17,.08),o(.68,i-.17,.5,.17,.08),o(0,r+.2,n+.34,.2,.05,.034)}function W(e,t,n,r,i,a=5){let o=[n[0]-t[0],n[1]-t[1],n[2]-t[2]],s=Math.hypot(...o),c=o.map(e=>e/s),l=ci(c,Math.abs(c[1])>.8?[1,0,0]:[0,1,0]),u=Math.hypot(...l);for(let e=0;e<3;e++)l[e]/=u;let d=ci(c,l);e.sheet(a,1,i,(e,i,o)=>{let s=e/a*H,[c,u]=[Math.cos(s)*r,Math.sin(s)*r],f=i===0?t:n;o.x=f[0]+l[0]*c+d[0]*u,o.y=f[1]+l[1]*c+d[1]*u,o.z=f[2]+l[2]*c+d[2]*u})}var ci=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function G(e,t,n,r,i,a,o,s){let c=a/n,l=(e,r,i)=>{let[a,o]=U(t-e*c,n-i);return[a,r,o]},u=(t,n,r,i)=>e.sheet(1,1,s,(e,a,o)=>{[o.x,o.y,o.z]=a===0?e===0?t:n:e===0?i:r});u(l(-1,r,o),l(1,r,o),l(1,i,o),l(-1,i,o)),u(l(-1,r,0),l(-1,r,o),l(-1,i,o),l(-1,i,0)),u(l(1,r,o),l(1,r,0),l(1,i,0),l(1,i,o)),u(l(-1,r,0),l(1,r,0),l(1,r,o),l(-1,r,o)),u(l(-1,i,o),l(1,i,o),l(1,i,0),l(-1,i,0))}function li(e,t){let n=(e,n=.5)=>{let r=n+t.gauss()*.03;return{tone:[r+t.gauss()*.006,r,r+t.gauss()*.006],number:e}},r=Math.PI,i=F.radius+.1;for(let r=0;r<62;r++){let[a,o]=[r/62*H,(r+1)/62*H],s=t.gauss()*.03,[c,l]=U(a,i),[u,d]=U(o,i),f=F.high;if(W(e,[c,f,l],[c+s,f+1.1,l+s],.026,n(B.yellow),4),t.chance(.06))continue;let p=t.chance(.06)?t.range(.15,.7):0;for(let t of[.55,1.08])W(e,[c,f+t,l],[u,f+t-p,d],.022,n(B.yellow),4);t.chance(.85)&&W(e,[c,f+.07,l],[u,f+.07,d],.045,n(B.yellow,.42),4)}let a=r-.37;for(let t of[-1,1]){let[r,i]=U(a+t*.24/F.radius,F.radius-.2);W(e,[r,0,i],[r,F.high+1.05,i],.03,n(B.yellow,.46),4)}for(let t=.3;t<F.high+.9;t+=.3){let[r,i]=U(a-.24/F.radius,F.radius-.2),[o,s]=U(a+.24/F.radius,F.radius-.2);W(e,[r,t,i],[o,t,s],.016,n(B.yellow,.4),4)}let o=r-.18,s=z(4);G(e,o,s,F.high,F.high+2.22,.62,.09,n(B.bare,.4)),G(e,o,s,F.high+.02,F.high+2.12,.5,.115,n(B.grey,.62)),G(e,o,s,F.high+2.4,F.high+2.54,.12,.2,n(B.dark,.5)),G(e,o+.05,s,F.high+1.2,F.high+1.62,.14,.16,n(B.bare,.5)),G(e,o-.066,s,F.high+.9,F.high+1.75,.2,.22,n(B.bare,.42)),G(e,r+.33,s,F.high+.6,F.high+1.5,.3,.26,n(B.grey,.4));for(let[t,i,a,o]of[[r-.085,F.high,13.2,.035],[r-.235,F.high,24,.06],[r-.25,F.high,24,.035],[r+.62,F.high,27,.07],[r+1.4,F.high,18,.05],[r-1.3,F.high,26,.06],[.5,F.high,26,.06],[-.6,F.high,15,.05]]){let r=i;for(;r<a;){let i=Math.min(a,r+3),[s,c]=U(t,z(r)-.11),[l,u]=U(t,z(i)-.11);W(e,[s,r,c],[l,i,u],o,n(B.bare,.42),6),G(e,t,z(i),i-.06,i+.02,o*1.8,.2,n(B.bare,.36)),r=i}}G(e,r-.085,z(13),13,13.55,.3,.3,n(B.bare,.42));let c=(r,i,a,o)=>{let s=Array.from({length:10},()=>o*t.range(.55,1.1)),c=z(a),l=(e,t)=>U(r-i*(e/9-.5)/c,c-t),u=n(B.concrete,.47);e.sheet(9,1,u,(e,t,n)=>{[n.x,n.z]=l(e,t===0?0:s[e]),n.y=a}),e.sheet(9,1,u,(e,n,r)=>{[r.x,r.z]=l(e,s[e]+(n?t.range(-.1,.02):0)),r.y=a+n*.42});for(let[t,n]of[[0,!1],[9,!0]])e.sheet(1,1,u,(e,r,i)=>{let o=n?e===0:e===1;[i.x,i.z]=l(t,o?s[t]:0),i.y=a+r*.42});for(let r=0;r<9;r++){let r=t.range(.4,8.6),[i,s]=l(r,o*.5),[c,u]=l(r+t.gauss()*.25,o*t.range(1.05,1.5));W(e,[i,a+.2,s],[c,a+.2-t.range(0,.5),u],.014,n(B.bare,.3),3)}for(let t of[.8,4.5,8.2]){let[n,r]=l(t,0),[i,s]=l(t,o*.62);W(e,[n,a-1.5,r],[i,a,s],.11,u,4)}};c(r-.86,7.5,22.2,2.7),c(r+1.75,5,21.4,2.2);let{half:l,high:u,length:d,jamb:f}=P,p=-l+.34,m=u-.08,h=-(d-f-.28);for(let t=0;t>h;t-=2.2)W(e,[p,m,t],[p,m,Math.max(h,t-2.2)],.024,n(B.bare,.5),6);W(e,[p,m,h],[p+.95,m-.02,h],.024,n(B.bare,.5),6),W(e,[-l+.05,m-.02,h-.05],[-l+.05,.02,h-.05],.022,n(B.bare,.46),6),W(e,[p,m,h],[-l+.05,m-.02,h-.05],.022,n(B.bare,.46),6);let g=(t,n,r,i,a,o,s)=>e.loft(t,r,[{y:n-a,halfX:.001,halfZ:.001,power:20},{y:n-a,halfX:i,halfZ:o,power:20},{y:n+a,halfX:i,halfZ:o,power:20},{y:n+a,halfX:.001,halfZ:.001,power:20}],12,s);g(p,m-.02,-3.1,.075,.05,.11,n(B.bare,.55)),g(p,m-.02,-7.4,.06,.05,.08,n(B.bare,.5));let _=(t,n,r,i,a,o,s)=>{let c=(...t)=>e.sheet(1,1,s,(e,n,r)=>{[r.x,r.y,r.z]=t[n===0?e:3-e]});c([t,r,o],[n,r,o],[n,r,a],[t,r,a]),c([t,r,a],[t,i,a],[t,i,o],[t,r,o]),c([n,r,o],[n,i,o],[n,i,a],[n,r,a]),c([t,r,a],[n,r,a],[n,i,a],[t,i,a]),c([n,r,o],[t,r,o],[t,i,o],[n,i,o])},[v,y,b]=[.27,-5.4,u-.055];_(v-.085,v+.085,b,u+.02,y-.64,y+.64,n(B.grey,.5));for(let e of[-.6,.57])_(v-.07,v+.07,b-.05,b,y+e,y+e+.03,n(B.bare,.45));W(e,[v-.035,b-.032,y+.57],[v-.05,b-.13,y-.6],.013,n(B.grey,.8),6);for(let r=0;r<90;r++){let i=r<26,[a,o]=U(t.range(0,H),F.radius-.1-Math.abs(t.gauss())*.5);if(i)a=(t.chance(.5)?1:-1)*(l-.04-Math.abs(t.gauss())*.12),o=-t.range(.4,d-.6);else if(o>L&&Math.abs(a)<1.4)continue;let s=.012+.07*t.next()**3,[c,u]=[t.range(.7,1.3),t.range(.7,1.3)],f=(e,t)=>({y:-.004+s*1.4*e,halfX:s*t*c,halfZ:s*t*u,power:2.8});e.loft(a,o,[f(0,.85),f(.35,1),f(.75,.8),f(1,.35),f(1.02,.02)],7,n(B.concrete,.5),(e,n,r)=>{let i=1+t.range(-.18,.18);r.x=a+(r.x-a)*i,r.z=o+(r.z-o)*i,n.y>0&&(r.y*=1+t.range(-.12,.12))})}}var K={sky:15,skyShown:.4,bounce:1.75,grey:1.7,thick:.0035,smoke:[.86,4.7,.012,.135],sun:300,sunSize:.34},ui=new m(.985,1,1.02),di=new m(1.02,1,.955),ea=class{hoops;uniforms={uTower:{value:new g},uSky:{value:new m},uSkyShown:{value:1},uBounce:{value:new m},uGrey:{value:new m},uThick:{value:K.thick},uSun:{value:new g(0,0,0,K.sunSize)},uSunLight:{value:new m},uWheel:{value:new m},uAxle:{value:ta()},uSpoke:{value:ta()},uSway:{value:ta()},uBand:{value:ta()},uSmoke:{value:new g},uMouth:{value:new g},uMouthLight:{value:new m},uSkyTint:{value:ui.clone()},uSunTint:{value:di.clone()}};constructor(e,t){this.hoops=t;let{uTower:n,uMouth:r,uSway:i}=this.uniforms;n.value.set(e.axis,e.wall,e.rim,e.gallery),r.value.set(...e.mouth,0),t.forEach(({sway:e},t)=>i.value[t].set(e.two*Math.cos(e.twoAt),e.two*Math.sin(e.twoAt),e.three*Math.cos(e.threeAt),e.three*Math.sin(e.threeAt)))}follow({centre:e,hoops:t,sun:n,power:r,size:i,burn:a,smoke:o,white:s},c=1){let l=this.uniforms,u=K.sky*(1+3.4*a)*c;l.uSky.value.copy(ui).multiplyScalar(u),l.uSkyShown.value=K.skyShown+(1-K.skyShown)*a,l.uBounce.value.set(.99,1,.965).multiplyScalar(c*K.bounce*(1+1.6*a+.22*Math.min(r,4))*(1+20*s)),l.uGrey.value.set(1,1,1).multiplyScalar(c*K.grey*(1+1.3*a+.15*Math.min(r,4))*(1+60*s)),l.uMouthLight.value.copy(l.uBounce.value).multiplyScalar(1.05).addScalar(.045*u+.5*c*Math.min(r,5)),l.uSun.value.set(n.x,n.y,n.z,K.sunSize*i),l.uSunLight.value.copy(di).multiplyScalar(K.sun*r*c),l.uWheel.value.copy(e);let d=t[0].scale;l.uSmoke.value.set(K.smoke[0]*o/d,K.smoke[1]*d,K.smoke[2],K.smoke[3]),t.forEach((e,t)=>{let{offset:n,half:r}=en(this.hoops[t]);q.set(0,1,0).applyQuaternion(e.turn),J.set(1,0,0).applyQuaternion(e.turn),l.uAxle.value[t].set(q.x,q.y,q.z,this.hoops[t].radius*e.scale),l.uSpoke.value[t].set(J.x,J.y,J.z,r),l.uBand.value[t].set(n,.93*e.unfold,0,0)})}past(e,t,n=.11){let{uWheel:r,uAxle:i,uBand:a}=this.uniforms;Y.subVectors(t,e);let o=Y.length();Y.divideScalar(o),ra.subVectors(e,r.value);let s=ra.dot(Y),c=ra.lengthSq(),l=1;for(let e=0;e<3;e++){let t=i.value[e].w,r=s*s-c+t*t;if(r<=0||a.value[e].y<=0)continue;let u=Math.sqrt(r),d=D(0,.3+n,u/t),[f,p]=[-s-u,-s+u];f>0&&f<o&&(l*=1-d*this.bandAt(e,ia.copy(ra).addScaledVector(Y,f).divideScalar(t),n)),p>0&&p<o&&(l*=1-d*this.bandAt(e,ia.copy(ra).addScaledVector(Y,p).divideScalar(t),n))}return l}bandAt(e,t,n){let{uAxle:r,uSpoke:i,uSway:a,uBand:o}=this.uniforms,[s,c,l,u]=[r.value[e],i.value[e],a.value[e],o.value[e]];q.set(s.x,s.y,s.z),J.set(c.x,c.y,c.z);let d=t.dot(q),f=t.dot(J),p=t.dot(na.crossVectors(J,q)),m=Math.max(.01,Math.hypot(f,p));f/=m,p/=m;let h=l.x*2*f*p+l.y*(f*f-p*p)+l.z*p*(3-4*p*p)+l.w*f*(4*f*f-3);return u.y*(1-D(c.w-n,c.w+n,Math.abs(d-h-u.x)))}on(e,t){let{uSky:n,uBounce:r,uSun:i,uSunLight:a,uTower:o}=this.uniforms,s=o.value.z,c=o.value.y,l=c*c/(c*c+s*s),u=Math.max(1,i.value.y**2+(i.value.x-e.x)**2+(i.value.z-e.z)**2);return t.copy(n.value).multiplyScalar(l*.45).add(r.value).addScaledVector(a.value,.35/u)}},ta=()=>Array.from({length:3},()=>new g),q=new m,J=new m,na=new m,Y=new m,ra=new m,ia=new m,aa={built:`// What reaches the things that are built: walls, floor, steps, rails.
#include "day"
#include "light"
#include "stone"

uniform vec3 uMouthLight;   // how bright the tower is, seen from inside the passage

// The share of the sky seen by a level sheet anywhere in the tower, and by one standing on
// the wall: how much of the view a round opening takes up.
float skyAbove(float r, float up) {
  float R2 = uTower.y * uTower.y, H2 = up * up, r2 = r * r;
  float all = H2 + r2 + R2;
  return 0.5 * (1.0 - (H2 + r2 - R2) / sqrt(max(all * all - 4.0 * R2 * r2, 1e-3)));
}

float skyBeside(float up) {
  float z = up / (2.0 * uTower.y);
  return (z * z + 0.5) / sqrt(z * z + 1.0) - z;
}

// Which part of all that a spot sees is the mouth of the passage (Lambert, for four corners).
float mouthSeen(vec3 P, vec3 N) {
  vec3 at[4];
  at[0] = normalize(vec3(-uMouth.x, 0.0, uMouth.z) - P);
  at[1] = normalize(vec3(uMouth.x, 0.0, uMouth.z) - P);
  at[2] = normalize(vec3(uMouth.x, uMouth.y, uMouth.z) - P);
  at[3] = normalize(vec3(-uMouth.x, uMouth.y, uMouth.z) - P);
  float sum = 0.0;
  for (int i = 0; i < 4; i++) {
    vec3 a = at[(i + 1) & 3], b = at[i];
    vec3 n = cross(a, b);
    float l = max(length(n), 1e-5);
    sum += acos(clamp(dot(a, b), -0.99999, 0.99999)) * dot(n / l, N);
  }
  return clamp(sum / 6.2831853, 0.0, 1.0);
}

// Everything the day and the small sun give a white sheet at P. \`open\`: how open the spot is.
vec3 dayOn(vec3 P, vec3 N, float open) {
  // The wall over the doorway stands a finger's breadth behind its plane, but faces the tower.
  float inside = P.z - uMouth.z - (N.z < -0.5 ? 0.05 : 0.0);
  if (inside > 0.0 && abs(P.x) < 1.6 && P.y < 2.85) {
    // In the passage light only comes in at its mouth. The sky itself is steep, and reaches
    // no farther than a few steps in.
    float seen = mouthSeen(P, N);
    float steep = smoothstep(2.9, 0.0, inside + P.y * 1.1) * max(0.0, N.y * 0.75 - N.z * 0.35);
    float round_ = 0.040 * exp(-inside * 0.42) + 0.0025;
    return uMouthLight * ((seen + round_) * open) + uSky * (steep * 0.15 * open);
  }
  vec2 from = P.xz - vec2(0.0, uTower.x);
  float r = min(length(from), uTower.y);
  float up = max(uTower.z - P.y, 0.05);
  float facing = 0.5 + 0.5 * dot(N.xz, -from) / max(r, 0.01);
  float sky = max(N.y, 0.0) * skyAbove(r, up) + (1.0 - abs(N.y)) * facing * skyBeside(up);

  // The wheels hang in the way of it.
  float past = 0.0;
  for (int i = 0; i < 3; i++) {
    float a = float(i) * 2.0943951 + 0.6;
    vec3 to = vec3(cos(a) * uTower.y * 0.55, uTower.z, uTower.x + sin(a) * uTower.y * 0.55) - P;
    past += pastWheels(P, normalize(to), 0.0, 90.0, 0.16);
  }
  vec3 light = uSky * (sky * past / 3.0 * open);

  vec3 toSun = uSun.xyz - P;
  float d2 = dot(toSun, toSun), d = sqrt(d2);
  vec3 L = toSun / d;
  float c = dot(N, L);
  if (c > 0.0) light += uSunLight * (c / d2 * pastWheels(P, L, 0.0, d, 0.085) * mix(open, 1.0, 0.4));

  // Round and round between the walls: more of it high up, less in the shade of the gallery.
  float height = clamp(P.y / uTower.z, 0.0, 1.0);
  return light + uBounce * ((0.72 + 0.55 * height + 0.10 * N.y) * open);
}

// A spot of colour under the day and under the phone's own light, seen through the air.
vec4 seenAs(vec3 P, vec3 N, vec3 albedo, float rough, float shine, float open) {
  vec3 toEye = cameraPosition - P;
  float d = length(toEye);
  vec3 color = albedo * dayOn(P, N, open);
  if (uTorch + uFlash > 0.0 && d < 16.0) color += shade(P, N, toEye / d, albedo, rough, shine, open);
  vec4 air = airTo(P);
  return vec4(color * air.a + air.rgb, d);
}

float number1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
float number2(vec2 n) { return fract(sin(dot(n, vec2(12.9898, 78.233))) * 43758.5453); }
`,day:`// The daylight in the tower, and hers. All light here is written as the brightness a
// white sheet would show in it, so a surface is simply its colour times the light.
//
// The wheels throw shadows without anyone looking at a feather: each hoop is a band on a
// ball around the wheels' centre, so whether a sight line passes through it is a short sum.

#define HOOPS 3

// How much of the light that goes round between the walls gets in among the wheels.
const float AMONG_LESS = 0.36;

uniform vec4 uTower;           // z of the axis; radius of the wall; height of the rim; height of the gallery
uniform vec3 uSky;             // how bright the white sky is
uniform vec3 uBounce;          // light that has been round the walls and the floor
uniform vec3 uGrey;            // what the damp air looks like where it is thick
uniform float uThick;          // how much of it there is, per metre
uniform vec4 uSun;             // the small sun: where, and how large
uniform vec3 uSunLight;        // how bright a white sheet is one metre from it
uniform vec3 uWheel;           // the middle of the wheels
uniform vec4 uAxle[HOOPS];     // the way each axle points; the radius of its ball now
uniform vec4 uSpoke[HOOPS];    // where its angles are counted from; half the width of its band (radians)
uniform vec4 uSway[HOOPS];     // how the band wanders: two crests (sin, cos), three crests (sin, cos)
uniform vec4 uBand[HOOPS];     // how far the band lies off its circle; how solid it is
uniform vec4 uSmoke;           // the dark between the wheels: how thick, how far out, how it glows, how grey it is
uniform vec4 uMouth;           // where the passage opens: half its width, its height, z of its outer edge; -

// How much of hoop i is in the way, looking from the wheels' centre along q.
float bandAt(int i, vec3 q, float soft) {
  vec3 y = uAxle[i].xyz, x = uSpoke[i].xyz, z = cross(x, y);
  vec2 c = vec2(dot(q, x), dot(q, z));
  c *= inversesqrt(max(dot(c, c), 1e-4));
  vec4 waves = vec4(2.0 * c.x * c.y, c.x * c.x - c.y * c.y, c.y * (3.0 - 4.0 * c.y * c.y), c.x * (4.0 * c.x * c.x - 3.0));
  float off = abs(dot(q, y) - dot(uSway[i], waves) - uBand[i].x);
  return uBand[i].y * smoothstep(uSpoke[i].w + soft, uSpoke[i].w - soft, off);
}

// What the wheels let through on the way from P along D, between two distances.
float pastWheels(vec3 P, vec3 D, float from, float to, float soft) {
  vec3 o = P - uWheel;
  float b = dot(o, D), oo = dot(o, o), light = 1.0;
  for (int i = 0; i < HOOPS; i++) {
    float r = uAxle[i].w;
    float inside = b * b - oo + r * r;
    if (inside <= 0.0 || uBand[i].y <= 0.0) continue;
    float root = sqrt(inside);
    float near = -b - root, far = -b + root;
    // A look that only grazes the ball goes through ever less of it.
    float whole = smoothstep(0.0, 0.30 + soft, root / r);
    if (near > from && near < to) light *= 1.0 - whole * bandAt(i, (o + D * near) / r, soft);
    if (far > from && far < to) light *= 1.0 - whole * bandAt(i, (o + D * far) / r, soft);
  }
  return light;
}

// How much of the sky above the open mouth of the tower a level sheet sees from a height.
float openSky(float y) {
  float up = max(uTower.z - y, 0.5);
  return uTower.y * uTower.y / (uTower.y * uTower.y + up * up);
}

// Three patches of it stand for the whole. Behind the clouds over the passage is the day's
// own sun, so the side of her that one sees first is the bright one.
const vec3 SKY_A = vec3(-0.396, 0.774, 0.494);
const vec3 SKY_B = vec3(0.600, 0.792, 0.110);
const vec3 SKY_C = vec3(-0.060, 0.840, -0.539);
const vec3 SKY_SHARE = vec3(2.10, 0.74, 0.60);

// Light from the sky on something among the wheels: x on the side N looks to, y on the other.
vec2 skyLight(vec3 P, vec3 N, float from) {
  vec3 seen = SKY_SHARE * vec3(pastWheels(P, SKY_A, from, 60.0, 0.10), pastWheels(P, SKY_B, from, 60.0, 0.10), pastWheels(P, SKY_C, from, 60.0, 0.10));
  vec3 c = vec3(dot(N, SKY_A), dot(N, SKY_B), dot(N, SKY_C));
  vec3 front = max((c + 0.20) / 1.20, 0.0), rear = max((0.20 - c) / 1.20, 0.0);
  return vec2(dot(front, seen), dot(rear, seen)) * (openSky(P.y) / 3.0);
}

// Someone who is still in the passage looks through dark air first: where the lit air begins.
float airFrom(vec3 ray, float d) {
  float inside = cameraPosition.z - uMouth.z;
  if (inside <= 0.0) return 0.0;
  return ray.z < 0.0 ? min(inside / -ray.z * d, d) : d;
}

// The glow of the damp air round the small sun, between the eye and P. Exact for even air.
float sunVeil(vec3 way, float d, float from) {
  vec3 to = uSun.xyz - cameraPosition;
  float along = dot(to, way);
  float off = sqrt(max(dot(to, to) - along * along, uSun.w * uSun.w));
  return (atan((d - along) / off) - atan((from - along) / off)) / off;
}

// What the air adds on the way (rgb) and what it lets through (a).
vec4 airTo(vec3 P) {
  vec3 ray = P - cameraPosition;
  float d = length(ray), from = airFrom(ray, d);
  float clear = exp(-uThick * (d - from));
  vec3 adds = uGrey * (1.0 - clear) + uSunLight * (sunVeil(ray / d, d, from) * uThick * 0.16);

  // Between the wheels hangs something darker: a ball of smoke, thickest in the middle, that
  // only the small sun lights. All of it is one sum, since it thins out evenly.
  vec3 o = cameraPosition - uWheel;
  float b = dot(o, ray) / d, R2 = uSmoke.y * uSmoke.y;
  float k = 1.0 - (dot(o, o) - b * b) / R2;
  if (uSmoke.x > 0.0 && k > 0.0) {
    float h = uSmoke.y * sqrt(k);
    float a = clamp(from + b, -h, h), z = clamp(d + b, -h, h);
    float thick = (k * z - z * z * z / (3.0 * R2)) - (k * a - a * a * a / (3.0 * R2));
    float past = exp(-uSmoke.x * thick);
    // Its light does not get far in there.
    vec3 off = uSun.xyz - cameraPosition;
    off -= ray * (dot(off, ray) / (d * d));
    float glow = max(0.0, sunVeil(ray / d, z - b, a - b) - (z - a) / R2) * uSmoke.z * exp(-1.15 * length(off));
    adds = adds * past + (uGrey * uSmoke.w) * (1.0 - past) + uSunLight * (glow * uSmoke.x);
    clear *= past;
  }
  return vec4(adds, clear);
}
`};function X(e){return se(e.replace(/^[ \t]*#include "(\w+)"[ \t]*$/gm,(e,t)=>t in aa?X(aa[t]):e))}var oa=`// Concrete poured between steel plates sixty years ago, made by code. Two passes, as for
// the stone of the crypt: STAGE 0 writes the relief, STAGE 1 the finished maps from it.
//   colour map:  rgb = colour (stored as its square root), a = how open the spot is
//   detail map:  rg = normal, b = roughness, a = height
#include "noise"

in vec2 vUv;
uniform sampler2D tRelief;
uniform float uTexel;
uniform float uDepth;

#if STAGE == 0
out vec4 outRelief;

vec2 warp(vec2 uv, int period, float amount, int seed) {
  return uv + amount * vec2(fbm(uv, period, seed, 3), fbm(uv, period, seed + 7, 3));
}

// Bubbles of air that were left against the plates.
float bubbles(vec2 uv, int period, int seed, float share) {
  vec3 c = cells(warp(uv, period, 0.12 / float(period), seed + 3), period, seed);
  float size = mix(0.05, 0.22, pow(fract(c.z * 9.7), 4.0));
  return step(1.0 - share, c.z) * smoothstep(size, size * 0.62, c.x);
}

void main() {
  vec2 uv = vUv;
  float broad = fbm(uv, 3, 201, 5);
  float sand = fbm(uv, 80, 211, 3);
  float crowd = smoothstep(-0.2, 0.35, fbm(uv, 4, 216, 3));
  float hole = max(bubbles(uv, 34, 221, 0.07 + 0.13 * crowd), 0.8 * bubbles(uv, 83, 226, 0.08 + 0.16 * crowd));

  // Where the smooth skin has weathered off, sand and gravel stand out.
  float field = fbm(warp(uv, 5, 0.05, 231), 4, 236, 6);
  float gone = smoothstep(0.10, 0.24, field);
  vec3 stone = cells(warp(uv, 40, 0.004, 241), 96, 246);
  float gravel = smoothstep(0.62, 0.18, stone.x) * step(0.38, stone.z);

  vec3 c = cells(warp(uv, 12, 0.035, 251), 2, 256);
  float reach = smoothstep(0.02, 0.3, fbm(uv, 3, 261, 3));
  float crack = smoothstep(0.010, 0.002, c.y - c.x) * reach;
  vec3 z = cells(warp(uv, 14, 0.02, 266), 7, 271);
  crack = max(crack, 0.4 * smoothstep(0.016, 0.0, z.y - z.x) * smoothstep(0.1, 0.4, fbm(uv, 4, 276, 3)));

  float h = 0.72 + 0.10 * broad + mix(0.02, 0.10, gone) * sand - 0.52 * hole - gone * (0.13 - 0.10 * gravel) - 0.40 * crack;
  outRelief = vec4(h, max(hole, crack), gone, stone.z);
}

#else
layout(location = 0) out vec4 outColor;
layout(location = 1) out vec4 outDetail;

float heightAt(vec2 uv) { return texture(tRelief, uv).r; }

void main() {
  vec4 r = texture(tRelief, vUv);
  float hidden = 0.0;
  for (int ring = 1; ring <= 3; ring++) {
    float away = float(ring * ring) * 1.5 * uTexel;
    for (int i = 0; i < 8; i++) {
      float a = (float(i) + 0.5 * float(ring)) * 0.7853982;
      hidden += clamp((heightAt(vUv + away * vec2(cos(a), sin(a))) - r.r) * uDepth / away * 0.7, 0.0, 1.0);
    }
  }
  float open = clamp(1.0 - hidden / 24.0 * 2.2, 0.0, 1.0);

  float mottle = fbm(vUv, 5, 301, 5), fine = fbm(vUv, 44, 311, 4);
  vec3 grey = mix(vec3(0.335, 0.330, 0.305), vec3(0.455, 0.450, 0.425), 0.5 + 1.1 * mottle + 0.35 * fine);
  grey = mix(grey, mix(vec3(0.30, 0.275, 0.235), vec3(0.47, 0.44, 0.39), r.a), r.b * 0.65);
  grey *= 1.0 - 0.50 * r.g;
  outColor = vec4(sqrt(clamp(grey, 0.0, 1.0)), open);

  float e = uTexel;
  vec2 slope = vec2(heightAt(vUv - vec2(e, 0.0)) - heightAt(vUv + vec2(e, 0.0)),
                    heightAt(vUv - vec2(0.0, e)) - heightAt(vUv + vec2(0.0, e))) * uDepth / (2.0 * e);
  outDetail = vec4(clamp(slope * 0.5 + 0.5, 0.0, 1.0), clamp(0.80 + 0.12 * r.b - 0.25 * mottle, 0.0, 1.0), r.r);
}
#endif
`,sa=`// Feathers she has shed: each falls its own way, rocking, and begins again when it lands.
#include "day"
in vec4 barb;    // as in feather.vert.glsl
in vec4 iFall;   // where it falls: x, z; a number of its own; its length
uniform float uTime;
uniform float uShed;    // how many there are: 0 none .. 1
uniform float uTop;     // the height they come from
out vec4 vVane;
centroid out vec4 vLight;
centroid out vec4 vTone;
centroid out vec4 vAir;
centroid out vec2 vSpot;

void main() {
  float seed = iFall.z;
  float speed = 0.42 + 0.35 * fract(seed * 7.3);
  float fallen = fract(uTime * speed / uTop + seed * 5.0) * uTop;
  float beat = uTime * (1.5 + fract(seed * 3.7)) + seed * 40.0;
  // It slides to one side, stalls, and slides back.
  float slide = sin(beat), tip = cos(beat);
  float way = seed * 40.0 + uTime * 0.12;
  vec3 X = vec3(cos(way), 0.0, sin(way)), Z = vec3(-X.z, 0.0, X.x);
  vec3 at = vec3(iFall.x, uTop - fallen + 0.12 * cos(beat * 2.0), iFall.y) + X * slide * 0.45 + Z * 0.2 * sin(uTime * 0.7 + seed * 9.0);
  // One that passes right in front of the lens would cover half the picture.
  float tall = iFall.w * step(seed, uShed) * smoothstep(0.8, 2.2, distance(at, cameraPosition));
  vec3 D = normalize(X * cos(tip * 0.8) + vec3(0, 1, 0) * sin(tip * 0.8) * 0.9 + Z * 0.3 * sin(seed * 60.0));
  vec3 N = normalize(cross(Z, D)), S = cross(D, N);

  float side = barb.x, edge = barb.y, t = barb.z;
  float s = t + edge * 0.30 * (1.0 - t) * smoothstep(-0.12, 0.35, t);
  float toTip = max(0.0, (s - 0.5) / 0.5);
  float wide = sqrt(max(0.0, 1.0 - toTip * toTip)) * smoothstep(-0.14, 0.32, s) * tall * 0.2;
  float bend = 0.9;
  vec3 P = at + D * ((s - 0.5) * tall) + S * (side * edge * wide) + N * ((0.25 * s - 0.5 * bend * s * s) * tall + edge * wide * 0.25);
  vec3 n = normalize(N + D * (bend * s - 0.25) + S * (side * edge * 0.4));

  vec2 sky = skyLight(P, n, 0.0);
  vec3 toSun = uSun.xyz - P;
  float d2 = max(dot(toSun, toSun), 0.6);
  vec3 L = toSun * inversesqrt(d2);
  float c = dot(n, L), reach = pastWheels(P, L, 0.0, sqrt(d2), 0.09) / d2;
  vLight = vec4(sky.x * uSky.g + uBounce.g, max(0.0, (c + 0.22) / 1.22) * reach * uSunLight.g,
                sky.y * uSky.g + uBounce.g, max(0.0, (0.22 - c) / 1.22) * reach * uSunLight.g);
  vTone = vec4(vec3(0.86, 0.84, 0.79), 1.0);
  vVane = vec4(side * edge, t, floor(seed * 2.999), s);
  vSpot = vec2(1.0, distance(P, cameraPosition));
  vAir = airTo(P);
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}
`,ca=`in vec4 vVane;
centroid in vec4 vLight;
centroid in vec4 vTone;
centroid in vec4 vAir;
centroid in vec2 vSpot;

uniform sampler2D tFeather;   // r the hairs of the vane, g how much of it is there, b how thin it is, a the shaft
uniform vec3 uSkyTint;
uniform vec3 uSunTint;
uniform vec3 uBounce;

layout(location = 0) out vec4 outColor;

// Light that has gone from feather to feather is as warm as they are.
const vec3 AMONG = vec3(1.030, 0.974, 0.898);

vec3 dayFrom(vec2 light) {
  return mix(AMONG, uSkyTint, clamp(1.0 - 0.6 * uBounce.g / max(light.x, 1e-3), 0.0, 1.0)) * light.x + uSunTint * light.y;
}

void main() {
  vec4 hair = texture(tFeather, vec2((vVane.z + 0.5 + vVane.x * 0.47) * 0.25, vVane.y));
  vec4 light4 = max(vLight, 0.0);
  vec2 here = gl_FrontFacing ? light4.xy : light4.zw;
  vec2 behind = gl_FrontFacing ? light4.zw : light4.xy;

  // The underside of a feather is duller than its back.
  vec3 color = vTone.rgb * (gl_FrontFacing ? vec3(1.0) : vec3(0.78, 0.755, 0.745));
  float shade = vSpot.x * (0.74 + 0.52 * hair.r);
  vec3 light = dayFrom(here) * shade * mix(AMONG, vec3(1.0), clamp(shade * 1.1, 0.0, 1.0));
  // What comes through a vane from behind has become warmer on the way, and there is more
  // of it where the hairs end.
  float rim = smoothstep(0.55, 1.0, max(abs(vVane.x), vVane.w * 1.02));
  light += dayFrom(behind) * vec3(1.0, 0.90, 0.74) * (0.40 * vTone.a * hair.b * (1.0 + 0.6 * rim) * (0.4 + 0.6 * vSpot.x));
  color = mix(color, vec3(0.80, 0.735, 0.635), hair.a * 0.22) * light * (1.0 + 0.12 * rim);

  // Its edge is hairs, and a hair covers only some of the samples of a pixel (alpha to
  // coverage). Where the feather is whole the same number says how far away it is.
  float there = hair.g * 1.12;
  outColor = vec4(color * vAir.a + vAir.rgb, there >= 0.94 ? max(vSpot.y, 1.0) : there);
}
`,la=`// The floor of the tower: a hard skin of cement that has come off in plates, with the
// rough stuff showing where it is gone, and everything that was ever spilt on it.
// Two passes: STAGE 0 the relief, STAGE 1 the colour with the shade the relief throws.
//   rgb = colour (stored as its square root)   a = height
#include "noise"
in vec2 vUv;
uniform sampler2D tRelief;
uniform float uTexel;
uniform float uDepth;

vec2 warp(vec2 uv, int period, float amount, int seed) {
  return uv + amount * vec2(fbm(uv, period, seed, 4), fbm(uv, period, seed + 7, 4));
}

// As fbm, but the small sizes count for more: edges cut from it are torn, not drawn.
float torn(vec2 uv, int period, int seed, int octaves) {
  float sum = 0.0, size = 0.42;
  for (int i = 0; i < octaves; i++) {
    sum += noise(uv * float(period), ivec2(period), seed + i) * size;
    period *= 2;
    size *= 0.66;
  }
  return sum;
}

#if STAGE == 0
out vec4 outRelief;

void main() {
  vec2 uv = vUv;
  // Two skins, one over the other, each with a crisp broken edge.
  float field = torn(warp(uv, 5, 0.040, 1), 4, 11, 8);
  float skin = smoothstep(-0.13, -0.09, field);
  float second = smoothstep(0.10, 0.14, torn(warp(uv, 7, 0.030, 21), 7, 31, 7) + 0.12 * field);
  float sand = fbm(uv, 170, 41, 3);
  float rough = fbm(uv, 48, 46, 4);

  vec3 stone = cells(warp(uv, 90, 0.003, 51), 260, 56);
  float gravel = smoothstep(0.55, 0.15, stone.x) * step(0.62, stone.z);
  vec3 bits = cells(warp(uv, 150, 0.003, 63), 210, 61);
  float litter = smoothstep(0.26, 0.10, bits.x) * step(0.955 - 0.10 * smoothstep(0.0, 0.3, fbm(uv, 6, 66, 3)), bits.z);
  float pit = smoothstep(0.40, 0.50, torn(warp(uv, 40, 0.006, 71), 34, 76, 4));

  vec3 c = cells(warp(uv, 10, 0.030, 81), 3, 86);
  float crack = smoothstep(0.006, 0.0012, c.y - c.x) * smoothstep(-0.05, 0.2, fbm(uv, 5, 91, 3));
  vec3 z = cells(warp(uv, 16, 0.016, 96), 11, 101);
  crack = max(crack, 0.6 * smoothstep(0.010, 0.001, z.y - z.x) * smoothstep(0.08, 0.35, fbm(uv, 4, 106, 3)));

  float h = 0.42 + 0.20 * skin + 0.10 * second * skin + 0.05 * sand + 0.06 * rough
          + (1.0 - skin) * 0.07 * gravel + 0.16 * litter - 0.22 * pit - 0.30 * crack;
  outRelief = vec4(h, skin, second * skin, max(litter, 0.3 * gravel * (1.0 - skin)) + 2.0 * floor((litter > 0.0 ? bits.z * 17.0 - floor(bits.z * 17.0) : stone.z) * 32.0));
}

#else
out vec4 outColor;

float heightAt(vec2 uv) { return texture(tRelief, uv).r; }

void main() {
  vec4 r = texture(tRelief, vUv);
  float stone = floor(r.a * 0.5) / 32.0, litter = r.a - 2.0 * floor(r.a * 0.5);
  // Shade gathers at the foot of every edge.
  float hidden = 0.0;
  for (int ring = 1; ring <= 3; ring++) {
    float away = float(ring * ring) * 1.4 * uTexel;
    for (int i = 0; i < 8; i++) {
      float a = (float(i) + 0.5 * float(ring)) * 0.7853982;
      hidden += clamp((heightAt(vUv + away * vec2(cos(a), sin(a))) - r.r) * uDepth / away * 0.7, 0.0, 1.0);
    }
  }
  float open = clamp(1.0 - hidden / 24.0 * 2.6, 0.0, 1.0);

  vec2 uv = vUv;
  float broad = fbm(uv, 3, 201, 5), mottle = fbm(uv, 11, 211, 5), fine = fbm(uv, 90, 221, 3);
  // What was dragged and washed over it, one way and the other.
  float swept = noise(vec2(uv.x * 7.0, uv.y * 64.0), ivec2(7, 64), 231) * 0.6 + noise(vec2(uv.x * 15.0, uv.y * 150.0), ivec2(15, 150), 232) * 0.5;
  float across = noise(vec2(uv.x * 52.0, uv.y * 6.0), ivec2(52, 6), 233) * 0.6 + noise(vec2(uv.x * 140.0, uv.y * 13.0), ivec2(140, 13), 234) * 0.5;

  vec3 bare = mix(vec3(0.140, 0.119, 0.102), vec3(0.235, 0.207, 0.180), clamp(0.5 + 0.8 * mottle + 0.5 * fine, 0.0, 1.0));
    vec3 skin = mix(vec3(0.196, 0.174, 0.154), vec3(0.302, 0.276, 0.250), clamp(0.5 + 0.9 * broad + 0.45 * mottle, 0.0, 1.0));
  vec3 newer = mix(vec3(0.250, 0.227, 0.205), vec3(0.362, 0.337, 0.310), clamp(0.5 + 0.8 * mottle, 0.0, 1.0));
  vec3 color = mix(bare, mix(skin, newer, r.b), r.g);
  color *= 1.0 + 0.30 * fine + 0.24 * swept + 0.18 * across;

  // Spilt and soaked in: rust, oil, mud.
  float rust = smoothstep(0.10, 0.34, fbm(warp(uv, 6, 0.04, 241), 3, 251, 6) + 0.10 * swept);
  color = mix(color, color * vec3(0.70, 0.50, 0.38), rust * 0.70);
  float oil = smoothstep(0.14, 0.30, fbm(warp(uv, 6, 0.03, 261), 4, 271, 6));
  color *= 1.0 - 0.50 * oil;
  float white = smoothstep(0.18, 0.40, fbm(warp(uv, 8, 0.05, 281), 5, 291, 6) + 0.12 * across) * r.g;
  color = mix(color, vec3(0.455, 0.432, 0.400), white * 0.42);
  color = mix(color, mix(vec3(0.080, 0.062, 0.050), vec3(0.330, 0.302, 0.272), stone), clamp(litter, 0.0, 1.0) * 0.65);
  color *= mix(0.42, 1.0, open) * vec3(1.10, 1.03, 0.95);
  outColor = vec4(sqrt(clamp(color, 0.0, 1.0)), r.r);
}
#endif
`,ua=`// Iron and paint: rails, ladder, door, pipes, boxes. The stone's number says which.
#include "built"
layout(location = 0) out vec4 outColor;

void main() {
  vec3 N = normalize(vNormal);
  Skin skin = laidFromThreeSides(vPos, N);
  float kind = vStone.x;
  vec4 slow = texture(tMacro, vec2(vPos.x + vPos.z, vPos.y) * 0.37);
  vec4 fine = texture(tMacro, vec2(vPos.x - vPos.z, vPos.y + vPos.x) * 1.9);
  vec4 close_ = texture(tMacro, vec2(vPos.x + vPos.z * 0.7, vPos.y - vPos.z * 0.4) * 5.3);
  float eaten = slow.g * 0.35 + fine.r * 0.35 + close_.g * 0.40;

  vec3 iron = mix(vec3(0.105, 0.058, 0.036), vec3(0.235, 0.115, 0.058), fine.b);
  vec3 albedo;
  float open = vTint.a, rough = 0.75, shine = 0.04;
  if (kind < 0.2) {
    vec3 yellow = mix(vec3(0.40, 0.285, 0.085), vec3(0.52, 0.395, 0.150), slow.a);
    albedo = mix(yellow, iron, smoothstep(0.58, 0.68, eaten) * 0.85);
  } else if (kind < 0.4) {
    vec3 grey = mix(vec3(0.27, 0.29, 0.295), vec3(0.36, 0.375, 0.37), slow.a);
    grey *= 1.0 - 0.45 * smoothstep(0.5, 0.75, texture(tMacro, vec2((vPos.x + vPos.z) * 1.1, vPos.y * 0.09)).g);
    albedo = mix(grey, iron, smoothstep(0.70, 0.80, eaten) * 0.8);
  } else if (kind < 0.6) {
    albedo = mix(iron, vec3(0.20, 0.195, 0.185), smoothstep(0.62, 0.42, eaten) * 0.7);
  } else if (kind < 0.8) {
    albedo = skin.color * (0.72 + 0.5 * slow.a);
    open *= skin.open;
    N = skin.normal;
  } else {
    albedo = vec3(0.035);
  }
  outColor = seenAs(vPos, N, albedo * vTint.rgb * 2.0, rough, shine, open);
}
`,da=`// The floor of the tower and of the passage: one poured slab after another, dirty, never
// quite dry. Where it has sunk, rain stands on it and mirrors what hangs above.
#include "built"
uniform sampler2D tFloor;     // the painted floor (floor-tile.frag.glsl)
uniform sampler2D tMirror;
uniform mat4 uMirror;
uniform float uTime;
uniform vec4 uSoles[4];       // where somebody stands: xz, radius, how firmly
layout(location = 0) out vec4 outColor;

// Rain that still drips from the rim and the wings: rings that cross the water.
vec2 drops(vec2 p) {
  vec2 slope = vec2(0.0);
  for (int i = 0; i < 2; i++) {
    float n = float(i);
    vec2 cell = floor(p / 2.3 + n * 0.5);
    float own = number2(cell + n * 13.0);
    float period = 3.0 + 5.0 * own;
    float cycle = uTime / period + own * 7.0;
    float age = fract(cycle) * period;
    vec2 centre = (cell - n * 0.5 + 0.25 + 0.5 * vec2(number2(cell + floor(cycle)), number2(cell + floor(cycle) + 31.0))) * 2.3;
    vec2 to = p - centre;
    float r = length(to) + 1e-4, front = age * 0.42;
    slope += to / r * sin((r - front) * 70.0) * exp(-abs(r - front) * 12.0) * exp(-age * 1.9) * step(age, 2.2);
  }
  return slope * 0.05;
}

void main() {
  vec3 N = vec3(0, 1, 0);
  Skin skin = laidFromAbove(vPos, N);
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d;
  vec2 p = vPos.xz;
  // The passage is damper and has no slabs. It becomes so over a step or two, not at a line.
  float sill = vPos.z - uMouth.z;
  bool inside = sill > 0.0 && abs(p.x) < 1.2;
  float within = inside ? smoothstep(0.0, 1.9, sill) : 0.0;

  vec4 slow = texture(tMacro, p * 0.043 + 0.17), mid = texture(tMacro, p * 0.127 + 0.4), quick = texture(tMacro, p * 0.53);
  // The painting is laid on twice, turned and larger the second time, so that it never
  // comes round again.
  vec2 a = p / 9.4, b = mat2(0.788, 0.616, -0.616, 0.788) * p / 12.7 + 0.37;
  vec4 one = texture(tFloor, a), two = texture(tFloor, b);
  float turned = smoothstep(0.44, 0.56, slow.b + 0.25 * (one.a - two.a));
  vec4 laid = mix(one, two, turned);
  vec3 albedo = laid.rgb * laid.rgb;
  float height = laid.a;
  // Close by, the grain of it: the same painting once more, small, since what breaks a
  // slab breaks a crumb the same way. No bubbles: those are left against plates only.
  vec3 grain = mix(skin.color / vec3(0.370, 0.365, 0.342), vec3(0.95), smoothstep(0.60, 0.42, skin.height));
  albedo *= mix(vec3(1.0), grain, 0.62);
  float close_ = smoothstep(9.0, 2.5, d);
  if (close_ > 0.0) {
    vec4 crumbs = texture(tFloor, mat2(0.454, 0.891, -0.891, 0.454) * p / 1.9);
    albedo *= mix(vec3(1.0), crumbs.rgb * crumbs.rgb / vec3(0.215, 0.190, 0.165), 0.55 * close_);
    height += (crumbs.a - 0.6) * 0.25 * close_;
  }
  skin.open = mix(skin.open, 1.0, 0.5);
  skin.normal = normalize(mix(skin.normal, N, 0.35));
  albedo *= 0.72 + 0.56 * mid.a;

  // Slabs: long seams across the tower, askew to the way one walks, and broken along the edge.
  vec2 q = mat2(0.921, 0.390, -0.390, 0.921) * (p - vec2(0.0, uTower.x));
  vec2 slab = q / vec2(6.4, 8.3);
  vec2 off = (abs(fract(slab) - 0.5) - 0.5) * vec2(6.4, 8.3);
  float ragged = (quick.r - 0.5) * 0.07 + (height - 0.6) * 0.05;
  vec2 fine = vec2(fwidth(q.x), fwidth(q.y));
  vec2 lines = smoothstep(vec2(0.020) + fine, vec2(0.004), abs(off) + ragged) * (0.02 / (0.02 + fine));
  // Its floor was poured by itself: there is one joint, where it meets the tower's.
  float thin = fwidth(p.y);
  float joint = abs(p.x) < 1.2 ? smoothstep(0.016 + thin, 0.003, abs(sill) + ragged) * (0.02 / (0.02 + thin)) : 0.0;
  float seam = max(inside ? 0.0 : max(lines.x, lines.y), joint) * (0.55 + 0.9 * (mid.b - 0.3));
  seam = clamp(seam, 0.0, 1.0);
  albedo *= 1.0 + (inside ? 0.0 : 0.07) * (number2(floor(slab)) - 0.5);
  albedo *= 1.0 - 0.72 * seam;

  // Mud at the foot of the walls.
  float r = length(p - vec2(0.0, uTower.x));
  float edge = mix(smoothstep(13.0, 17.2, r + (slow.g - 0.5) * 6.0), smoothstep(0.7, 1.15, abs(p.x) + (mid.r - 0.5) * 0.5), within);
  float mud = smoothstep(0.50, 0.74, slow.g * 0.5 + mid.b * 0.35 + 0.34 * edge);
  albedo = mix(albedo, vec3(0.070, 0.058, 0.045) * (0.6 + 0.8 * quick.b), mud * 0.66);

  // Water: a level sheet over an uneven floor.
  float ground = (slow.r - 0.5) * 0.085 + (mid.r - 0.5) * 0.030 + (height - 0.6) * 0.030 - seam * 0.012;
  float level = mix(-0.0075, -0.030, within);
  float depth = level - ground;
  float water = smoothstep(-0.0008, 0.0028, depth);
  float damp = max(smoothstep(-0.019, 0.0, depth), mix(0.30, 0.75, within) * smoothstep(0.42, 0.62, mid.g));
  albedo *= mix(1.0, 0.50, damp);
  float open = vTint.a * mix(skin.open, 1.0, water);
  for (int i = 0; i < 4; i++) {
    if (uSoles[i].w <= 0.0) continue;
    vec2 to = p - uSoles[i].xy;
    float r2 = dot(to, to) / (uSoles[i].z * uSoles[i].z);
    open *= 1.0 - uSoles[i].w * (0.70 * exp(-r2 * 1.5) + 0.28 * exp(-r2 * 0.20));
  }

  vec3 lies = normalize(mix(skin.normal, N, water));
  vec3 day = dayOn(vPos, lies, open);
  // Nor does its shade begin at a line.
  float shade_ = smoothstep(-0.9, 0.9, sill) * smoothstep(1.5, 0.8, abs(p.x));
  if (inside && sill < 0.9) day = mix(dayOn(vec3(vPos.xy, uMouth.z - 0.02), lies, open), day, smoothstep(-0.9, 0.9, sill));
  else if (!inside && shade_ > 0.0 && sill <= 0.0) day = mix(day, dayOn(vec3(vPos.xy, uMouth.z + 0.02), lies, open), shade_);
  vec3 color = albedo * day * mix(1.0, 0.55, water);
  if (uTorch + uFlash > 0.0 && d < 16.0) color += shade(vPos, skin.normal, V, albedo, mix(skin.rough, 0.25, damp), 0.04, open);

  // What the water sees. Damp concrete is a poor, broken mirror of the same.
  vec2 swell = (texture(tMacro, p * 0.7 + uTime * vec2(0.011, 0.007)).rg - 0.5) * 0.007 + drops(p) * water;
  vec3 waterN = normalize(vec3(swell.x, 1.0, swell.y));
  vec3 mirrorN = normalize(mix(normalize(N + (skin.normal - N) * 0.35), waterN, water));
  vec3 bounced = reflect(-V, mirrorN);
  bounced.y = max(bounced.y, 0.03);
  vec4 seen = uMirror * vec4(vPos + bounced * 9.0, 1.0);
  vec2 at = seen.xy / seen.w * 0.5 + 0.5;
  float away = 0.022 + 0.978 * pow(1.0 - clamp(dot(mirrorN, V), 0.0, 1.0), 5.0);
  float shines = mix(damp * 0.42 * open, 1.0, water) * away;
  vec3 image = min(textureLod(tMirror, at, mix(4.2, 0.6, water)).rgb, 60.0);

  // The small sun is left out of that picture: none could hold a thing so small and so
  // bright. In water it is a disc with a glare round it, on damp concrete a long smear.
  vec3 toSun = uSun.xyz - vPos;
  float far = length(toSun);
  vec3 L = toSun / far;
  float beside = dot(bounced, L) > 0.0 ? length(cross(bounced, toSun)) / uSun.w : 1e3;   // in sizes of the sun
  float smear = damp * (1.0 - water) * open * exp((dot(mirrorN, normalize(V + L)) - 1.0) * 130.0);
  if (uSunLight.y > 0.0 && (smear > 0.004 || (water > 0.0 && beside < 9.0))) {
    float past = pastWheels(vPos, L, 0.0, far, 0.07);
    if (inside) {
      // From in here one sees it only through the mouth of the passage.
      vec2 through = mix(vPos.xy, uSun.xy, clamp((vPos.z - uMouth.z) / (vPos.z - uSun.z), 0.0, 1.0));
      past *= step(abs(through.x), uMouth.x) * step(through.y, uMouth.y);
    }
    image += min(uSunLight / (uSun.w * uSun.w), 1200.0) * (past * water * (smoothstep(1.0, 0.72, beside) + 0.24 * exp(-beside * 0.9)));
    color += uSunLight * (0.5 * smear * past / (far * far));
  }

  vec4 air = airTo(vPos);
  outColor = vec4((color + image * shines) * air.a + air.rgb, d);
}
`,eo=`// The way in: a low concrete passage nobody has cleaned, black except where the tower
// shines into it or the torch goes.
#include "built"
layout(location = 0) out vec4 outColor;

// Behind the player: a steel door in a steel frame. It has been painted more often than cleaned.
bool door(vec2 p, float corners, inout vec3 albedo, inout float open, out float rough) {
  float leaf = max(abs(p.x) - 0.50, p.y - 2.06), frame = max(abs(p.x) - 0.575, p.y - 2.135);
  rough = 0.5;
  if (frame > 0.0) {
    open *= 0.55 + 0.45 * smoothstep(0.0, 0.05, frame);
    return false;
  }
  open = corners;       // none of the holes and cracks of the concrete round it
  vec4 fleck = texture(tMacro, p * vec2(0.9, 0.7) + 0.31), fine = texture(tMacro, p * vec2(5.3, 2.1) + 0.7), grit = texture(tMacro, p * 11.0);
  float runs = 0.72 * texture(tMacro, vec2(p.x * 2.6, p.y * 0.13)).r + 0.28 * texture(tMacro, vec2(p.x * 11.0, p.y * 0.41)).g;
  vec3 paint = (leaf < 0.0 ? vec3(0.128, 0.146, 0.138) : vec3(0.098, 0.106, 0.102)) * (0.78 + 0.44 * fine.a);
  paint *= mix(1.0, 0.55, smoothstep(0.50, 0.72, runs + 0.2 * fine.b));
  // From close by: the strokes of the brush, long scratches, and specks where it has flaked.
  float strokes = texture(tMacro, p * vec2(41.0, 2.3)).r, speck = texture(tMacro, p * 19.0 + 0.2).b, where_ = texture(tMacro, p * 3.1 + 0.6).g;
  float scratch = smoothstep(0.035, 0.0, abs(texture(tMacro, p * vec2(1.7, 0.6) + 0.9).r - 0.5)) * smoothstep(0.52, 0.66, where_) * smoothstep(0.45, 0.6, fine.g);
  paint *= 0.86 + 0.28 * strokes;
  paint = mix(paint, vec3(0.205, 0.200, 0.185), 0.55 * scratch);
  // It flakes where it is already going: round the rust, along its runs, hardly anywhere else.
  float going = smoothstep(0.50, 0.70, 0.62 * fleck.b + 0.38 * where_);
  float flaked = smoothstep(0.78, 0.83, speck + 0.24 * going) * smoothstep(0.15, 0.5, going);
  paint = mix(paint, vec3(0.070, 0.036, 0.022), flaked * 0.85);

  // The bar one pushes to get out, on its two arms, and the plate under it where boots have been.
  float bar = length(vec2(max(abs(p.x) - 0.40, 0.0), p.y - 1.02)), arm = max(abs(abs(p.x) - 0.36) - 0.026, abs(p.y - 1.02) - 0.075);
  float plate = max(abs(p.x) - 0.46, abs(p.y - 0.17) - 0.13);
  float worn = 0.0;
  if (leaf < 0.0) {
    open *= 1.0 - 0.75 * smoothstep(0.075, 0.0, max(bar - 0.02, 0.0) + 0.6 * max(p.y - 1.02, 0.0));
    if (plate < 0.0) worn = 0.55;
    open *= 1.0 - 0.45 * smoothstep(0.006, 0.0, abs(plate));
    if (arm < 0.0) { paint = vec3(0.060); open = 0.8 * corners; }
    if (bar < 0.017) { worn = 0.7 * smoothstep(0.62, 0.40, fine.r); open = corners * (0.35 + 0.65 * smoothstep(-0.017, 0.010, p.y - 1.02)); }
  }
  albedo = mix(paint, vec3(0.150, 0.147, 0.136) * (0.6 + 0.8 * grit.g), worn);

  // Rust comes up from the wet floor, and out of every edge.
  float rust = smoothstep(0.50, 0.68, 0.55 * fleck.g + 0.30 * fine.r + 0.12 * grit.b + 0.34 * smoothstep(0.42, 0.0, p.y) + 0.22 * smoothstep(0.045, 0.0, abs(leaf)) - 0.10 * worn);
  albedo = mix(albedo, vec3(0.128, 0.060, 0.030) * (0.45 + 1.1 * grit.g), rust * 0.9);
  rough = mix(0.46, 0.9, rust);
  open *= 1.0 - 0.9 * smoothstep(0.007, 0.002, abs(leaf));                    // the gap round it
  open *= 0.35 + 0.65 * smoothstep(0.0, 0.10, p.y);
  return true;
}

void main() {
  vec3 N = normalize(vNormal);
  Skin skin = laidFromThreeSides(vPos, N);
  vec3 albedo = skin.color * vTint.rgb * 2.0 * 0.78;
  float open = vTint.a * skin.open;

  bool overhead = N.y < -0.6;
  float along = overhead ? vPos.x : vPos.y, run = vPos.z;
  // Boards, a hand and a half wide.
  float board = along / 0.145;
  float own = number2(vec2(floor(board), floor(run / 2.4 + number1(floor(board)) * 3.0)));
  float seam = smoothstep(0.05 + fwidth(board), 0.01, min(fract(board), 1.0 - fract(board)));
  albedo *= (0.86 + 0.26 * own) * (1.0 - 0.34 * seam);

  // Water from the ceiling, dirt from the floor, soot, salts.
  vec4 slow = texture(tMacro, vec2(run * 0.13, along * 0.17 + N.x * 0.3));
  vec4 thin = texture(tMacro, vec2(run * 0.71, along * 0.045 + N.x * 0.2));
  float wet = overhead ? smoothstep(0.55, 0.72, slow.g) : smoothstep(0.50, 0.70, thin.g + 0.12 * (vPos.y / 2.7 - 0.5));
  float dirt = overhead ? 0.0 : smoothstep(0.75, 0.0, vPos.y + (slow.r - 0.5) * 0.9);
  float salt = smoothstep(0.64, 0.76, slow.b + 0.2 * (thin.r - 0.5)) * (1.0 - wet);
  albedo *= 0.70 + 0.60 * slow.a;
  albedo *= mix(vec3(1.0), vec3(0.42, 0.40, 0.36), wet * 0.85);
  albedo *= mix(vec3(1.0), vec3(0.40, 0.35, 0.29), dirt);
  albedo = mix(albedo, vec3(0.50, 0.49, 0.45), salt * 0.45);
  float iron = smoothstep(0.60, 0.74, thin.b) * smoothstep(0.45, 0.6, slow.g);
  albedo = mix(albedo, vec3(0.20, 0.095, 0.045), iron * 0.55);

  float rough = mix(skin.rough, 0.28, wet), shine = 0.04, steel;
  if (vStone.x > 0.86 && door(vPos.xy, vTint.a, albedo, open, steel)) {
    skin.normal = N;
    rough = steel;
    shine = 0.07;
  }
  outColor = seenAs(vPos, skin.normal, albedo, rough, shine, open);
}
`,to=`// An overcast sky, thin in places. The phone cannot hold it and the walls at once.
#include "day"
in vec3 vPos;
uniform sampler2D tMacro;
uniform float uTime;
uniform float uSkyShown;
layout(location = 0) out vec4 outColor;

void main() {
  vec3 ray = normalize(vPos - cameraPosition);
  vec2 at = ray.xz / max(ray.y, 0.05);
  vec4 far = texture(tMacro, at * 0.21 + uTime * vec2(0.00045, 0.0002));
  vec4 near = texture(tMacro, at * 0.55 + far.rg * 0.10 + uTime * vec2(0.0009, 0.0005));
  float cover = smoothstep(0.34, 0.62, far.a * 0.65 + near.r * 0.42);
  float body = smoothstep(0.28, 0.74, near.a * 0.55 + far.g * 0.5);
  vec3 shown = uSky * uSkyShown;
  vec3 cloud = shown * mix(vec3(0.60, 0.625, 0.655), vec3(1.10, 1.09, 1.07), body);
  vec3 gap = shown * vec3(0.30, 0.42, 0.55);
  vec4 air = airTo(vPos);
  // Smoke with the bright sky behind it is itself bright.
  vec3 sky = mix(gap, cloud, 0.25 + 0.75 * cover);
  // While the small sun is still up among the clouds they glow around it.
  float near_ = max(dot(ray, normalize(uSun.xyz - cameraPosition)), 0.0);
  near_ *= near_ * near_ * near_;
  near_ *= near_ * near_;
  float high = smoothstep(uTower.z * 0.5, uTower.z, uSun.y);
  sky += uSunLight * (high * (0.012 * near_ + 0.05 * pow(near_, 14.0)) * (0.5 + body));
  outColor = vec4(sky * mix(air.a, 1.0, 0.72) + air.rgb, 90.0);
}
`,no=`out vec3 vPos;
void main() {
  vPos = position;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}
`,ro=`// The old stair: far older than the tower. What light there is on the lower steps comes up
// from the candles below.
#include "built"
layout(location = 0) out vec4 outColor;
uniform vec4 uBelow;    // where the glow comes from; how strong it is now

void main() {
  vec3 N = normalize(vNormal);
  Skin skin = laidFromThreeSides(vPos, N);
  addMortar(skin, vec3(0.120, 0.108, 0.088));
  vec3 albedo = skin.color * vTint.rgb * 2.0 * vec3(0.85, 0.755, 0.66);
  vec4 slow = texture(tMacro, vPos.xz * 0.23 + vPos.y * 0.31);
  albedo *= 0.62 + 0.70 * slow.a;
  float open = vTint.a * skin.open;

  // Daylight falls down the shaft and is soon used up. Rain has washed the top steps.
  float deep = max(-vPos.y, 0.0);
  float day = 1.0 / (1.0 + deep * deep * 1.5 + deep * 0.7);
  float wet = smoothstep(0.40, 0.62, slow.g) * smoothstep(1.6, 0.2, deep);
  albedo *= mix(vec3(1.0), vec3(0.50, 0.49, 0.46), wet);

  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 color = albedo * dayOn(vPos, skin.normal, open * day);

  vec3 toGlow = uBelow.xyz - vPos;
  float g2 = dot(toGlow, toGlow);
  float facing = max(0.0, (dot(skin.normal, toGlow) * inversesqrt(g2) + 0.35) / 1.35);
  color += albedo * uFlame * (uBelow.w * facing / (g2 + 0.5) * open * smoothstep(0.35, -0.6, vPos.y));
  if (uTorch + uFlash > 0.0 && d < 16.0) color += shade(vPos, skin.normal, toEye / d, albedo, mix(skin.rough, 0.3, wet), 0.04, open);

  vec4 air = airTo(vPos);
  outColor = vec4(color * air.a + air.rgb, d);
}
`,io=`// The great wall and the ring of wall under the gallery. What the years have done to them
// is painted (wall-tile.frag.glsl); this lays it on, and the light with it.
#include "built"
uniform sampler2D tWall;
uniform sampler2D tRing;
layout(location = 0) out vec4 outColor;

const float ROUND = 18.0;      // metres of wall per radian, for everything drawn on it
const vec2 PIECE = vec2(18.85, 12.25);
const float EDGE = 3.02;

void main() {
  vec3 N = normalize(vNormal);
  vec2 from = vec2(vPos.x, uTower.x - vPos.z);
  float u = atan(from.x, from.y) * ROUND;
  // Where the round closes, u jumps: how fast it changes is worked out without it.
  vec3 px = dFdx(vPos), py = dFdy(vPos);
  float r2 = dot(from, from);
  vec2 du = vec2(from.y * px.x + from.x * px.z, from.y * py.x + from.x * py.z) * (ROUND / r2);
  bool gallery = vStone.x > 0.6;
  bool rib = vStone.x > 0.3 && !gallery;
  bool level = abs(N.y) > 0.7;

  // Close by, the grain of the concrete itself.
  vec2 at = level ? vPos.xz / uTile : vec2(u, vPos.y) / uTile;
  vec2 ax = level ? px.xz / uTile : vec2(du.x, px.y) / uTile, ay = level ? py.xz / uTile : vec2(du.y, py.y) / uTile;
  vec4 c = textureGrad(tColor, at, ax, ay), d = textureGrad(tDetail, at, ax, ay);
  vec3 grain = c.rgb * c.rgb / vec3(0.370, 0.365, 0.342);
  float open = vTint.a * mix(1.0, c.a, 0.6);
  vec3 side = normalize(cross(vec3(0, 1, 0), N) + vec3(1e-4, 0, 0));
  N = normalize(N + (side * (d.r * 2.0 - 1.0) + vec3(0, 1, 0) * (d.g * 2.0 - 1.0)) * uBump);

  vec4 slow = texture(tMacro, vec2(sin(u / ROUND), vPos.y * 0.03) * vec2(1.3, 1.0) + cos(u / ROUND) * 0.7);
  vec3 albedo;
  if (gallery) {
    vec4 w = textureGrad(tRing, vec2(u / PIECE.x, vPos.y / EDGE), vec2(du.x / PIECE.x, px.y / EDGE), vec2(du.y / PIECE.x, py.y / EDGE));
    albedo = w.rgb * w.rgb;
    if (level) albedo = vec3(0.19, 0.18, 0.16) * (0.6 + 0.8 * slow.b);
    open *= 0.55 + 0.45 * w.a;
  } else {
    float v = vPos.y - EDGE, story = floor(v / PIECE.y);
    // The next piece up is another part of the same painting, so that nothing repeats in a column.
    vec4 w = textureGrad(tWall, vec2(u / PIECE.x + story * 0.413 + (rib ? 0.29 : 0.0), v / PIECE.y), vec2(du.x, px.y) / PIECE, vec2(du.y, py.y) / PIECE);
    albedo = w.rgb * w.rgb;
    open *= 0.6 + 0.4 * w.a;
    // Rain comes over the rim first: up there the wall is black.
    float down = uTower.z - vPos.y;
    if (down < 8.0) {
      vec4 rim = textureGrad(tRing, vec2(u / PIECE.x * 2.0 + 0.2, 1.0 - down / 8.0), vec2(du.x / PIECE.x * 2.0, px.y / 8.0), vec2(du.y / PIECE.x * 2.0, py.y / 8.0));
      float black = smoothstep(0.42, 0.24, rim.g) * smoothstep(8.0, 5.0, down);
      albedo *= 1.0 - 0.72 * black;
    }
  }
  albedo *= mix(vec3(1.0), grain, 0.55) * (0.74 + 0.52 * slow.a) * vTint.rgb * 2.0;

  outColor = seenAs(vPos, N, albedo, 0.85, 0.03, open);
}
`,ao=`// Sixty years of rain on concrete, painted once at load. GALLERY 0: a piece of the great
// wall, fifteen plates wide and five lifts high. GALLERY 1: the ring of wall under the
// gallery, floor to edge.
//   rgb = colour (stored as its square root)   a = how far the surface has sunk (0 seams and holes, 1 whole)
#include "noise"
in vec2 vUv;
out vec4 outColor;

#if GALLERY
const vec2 METRES = vec2(18.85, 3.02);
const vec2 PLATES = vec2(6.0, 1.0);
#else
const vec2 METRES = vec2(18.85, 12.25);
const vec2 PLATES = vec2(15.0, 5.0);
#endif

float sq(float x) { return x * x; }

// Noise along one line.
float along(float x, int period, int seed) {
  return noise(vec2(x * float(period), 0.37), ivec2(period, 8), seed);
}

vec3 chance(int n, int seed) {
  return hash(ivec2(n, 5), ivec2(4096), seed);
}

// What seeps out of a line and runs down from it: a curtain that ends in many single
// runs. \`below\` is metres under the line, \`longest\` how far the longest of them gets.
float curtain(float u, float below, float longest, float amount, int seed) {
  if (below < 0.0) return 0.0;
  // A run is not a ruled line: it follows the grain of the wall.
  u += (noise(vec2(u * 60.0, below * 1.3), ivec2(60, 64), seed + 9) * 0.0016 + noise(vec2(u * 170.0, below * 5.0), ivec2(170, 256), seed + 10) * 0.0006);
  float where_ = 0.5 + 0.9 * along(u, 7, seed) + 0.35 * along(u, 19, seed + 1);
  float sum = 0.0;
  int fine[4] = int[4](38, 95, 210, 460);
  float reach[4] = float[4](0.55, 0.85, 1.0, 0.7);
  float weight[4] = float[4](0.75, 0.75, 0.6, 0.42);
  for (int i = 0; i < 4; i++) {
    float a = clamp(0.5 + 0.62 * along(u, fine[i], seed + 2 + i), 0.0, 1.0);
    float far = longest * reach[i] * pow(a, 3.2) * clamp(where_ * amount, 0.0, 1.4) + 0.01;
    float t = below / far;
    sum = max(sum, weight[i] * (1.0 - smoothstep(0.25, 1.0, t)) * (0.75 + 0.35 * a));
  }
  return clamp(sum, 0.0, 1.0);
}

// Broad bands that have run down for years, darker at one side.
float bands(float u, float v, int fine, int slow, int seed) {
  u += noise(vec2(u * 90.0, v * float(slow) * 9.0), ivec2(90, slow * 9), seed + 5) * 0.0011;
  float n = noise(vec2(u * float(fine), v * float(slow)), ivec2(fine, slow), seed);
  float m = noise(vec2(u * float(fine) * 3.0, v * float(slow) * 2.0), ivec2(fine * 3, slow * 2), seed + 1);
  return n + 0.4 * m;
}

void main() {
  vec2 uv = vUv;
  float U = uv.x * METRES.x, V = uv.y * METRES.y;
  float sunk = 1.0;

  // ---- the pour itself
  float broad = fbm(uv, 2, 1, 4), cloud = fbm(uv, 7, 11, 5);
  float sand = fbm(uv * vec2(1.0, METRES.y / METRES.x), 170, 21, 3);
  float brushed = noise(vec2(uv.x * 610.0, uv.y * 9.0), ivec2(610, 9), 31) * 0.6 + noise(vec2(uv.x * 230.0, uv.y * 5.0), ivec2(230, 5), 32) * 0.6;
  float level = noise(vec2(uv.x * 11.0, uv.y * 380.0), ivec2(11, 380), 33) * 0.6 + noise(vec2(uv.x * 6.0, uv.y * 120.0), ivec2(6, 120), 34) * 0.7;
#if GALLERY
  vec3 color = mix(vec3(0.150, 0.136, 0.119), vec3(0.290, 0.267, 0.239), clamp(0.5 + 0.75 * broad + 0.45 * cloud, 0.0, 1.0));
#else
  vec3 color = mix(vec3(0.285, 0.281, 0.258), vec3(0.412, 0.406, 0.375), clamp(0.5 + 0.65 * broad + 0.55 * cloud, 0.0, 1.0));
#endif
  color *= 1.0 + 0.16 * sand + 0.13 * brushed + 0.07 * level;

  // ---- plates and lifts
  vec2 plate = uv * PLATES;
  ivec2 which = ivec2(floor(plate));
  vec2 in_ = fract(plate), size = METRES / PLATES;
  vec3 own = hash(which, ivec2(PLATES), 41);
  color *= 1.0 + 0.11 * (own.x - 0.5) + 0.07 * (hash(ivec2(0, which.y), ivec2(64), 42).x - 0.5);
  color = mix(color, color * vec3(1.03, 1.0, 0.94), own.y);
  // The upright seams: hardly there in one place, a dark fin in the next.
  float toSeam = (min(in_.x, 1.0 - in_.x)) * size.x + 0.006 * noise(vec2(uv.x * 40.0, uv.y * 160.0), ivec2(40, 160), 43);
  int seamAt = int(floor(plate.x + 0.5)) % int(PLATES.x);
  float strong = hash(ivec2(seamAt, which.y), ivec2(PLATES.x, 64), 44).x;
  float broken = smoothstep(-0.25, 0.35, noise(vec2(float(seamAt) * 3.7, uv.y * 46.0), ivec2(64, 46), 45));
  float seam = smoothstep(0.016, 0.004, toSeam) * (0.12 + 0.55 * strong * strong) * (0.35 + 0.65 * broken);
  seam += 0.10 * smoothstep(0.09, 0.0, toSeam) * strong;      // dirt gathers beside it
  color *= 1.0 - seam;
  sunk -= 0.5 * seam;

  // The level joints, where one day's pour ends and the next begins: water comes out there.
#if GALLERY
  float joint = V - 1.42;
#else
  float joint = in_.y > 0.5 ? (in_.y - 1.0) * size.y : in_.y * size.y;
#endif
  float wavy = joint + 0.010 * noise(vec2(uv.x * 130.0, 2.5), ivec2(130, 8), 51) + 0.012 * noise(vec2(uv.x * 34.0, 4.5), ivec2(34, 8), 52);
  float thick = 0.007 + 0.013 * clamp(0.5 + along(uv.x, 44, 53), 0.0, 1.0);
  float line = smoothstep(thick + 0.006, thick * 0.4, abs(wavy)) * (0.35 + 0.5 * clamp(0.5 + 1.1 * along(uv.x, 24, 54), 0.0, 1.0));
#if !GALLERY
  // Some days' work closed on the last without a mark.
  float heavy = hash(ivec2(1, joint < 0.0 ? which.y + 1 : which.y), ivec2(8, 5), 57).x;
  line *= mix(0.16, 1.0, smoothstep(0.25, 0.85, heavy));
#endif
  color *= 1.0 - 0.85 * line;
  sunk -= 0.6 * line;

  // ---- what has run down
  vec3 black = vec3(0.062, 0.060, 0.052), olive = vec3(0.150, 0.132, 0.080), lime = vec3(0.560, 0.545, 0.505);
#if GALLERY
  // From the edge above comes a black curtain, with a little moss where it begins.
  float top = METRES.y - V;
  float mould = smoothstep(0.85, 0.12, top + 0.35 * noise(vec2(uv.x * 26.0, uv.y * 9.0), ivec2(26, 9), 61) + 0.16 * noise(vec2(uv.x * 120.0, uv.y * 40.0), ivec2(120, 40), 62));
  float curtains = max(curtain(uv.x, top, 7.0, 1.5, 63), 0.9 * curtain(uv.x + 0.31, top, 11.0, 1.1, 73));
  float dim = smoothstep(-0.12, 0.34, along(uv.x, 3, 81) + 0.3 * along(uv.x, 9, 82) + 0.15 * brushed);   // whole stretches that never dry
  // Lime has washed out between the runs and left the wall pale.
  float pale = smoothstep(0.02, 0.42, bands(uv.x, uv.y, 24, 2, 91) + 0.25 * broad) * smoothstep(0.15, 0.7, top) * (1.0 - 0.8 * dim);
  color = mix(color, lime * vec3(0.92, 0.86, 0.80), pale * 0.40 * (0.7 + 0.5 * brushed));
  color *= mix(1.0, 0.34, dim * (0.75 + 0.35 * sand));
  color = mix(color, black, clamp(curtains * 0.92, 0.0, 0.94));
  float green = 0.45 * noise(vec2(uv.x * 96.0, uv.y * 15.0), ivec2(96, 15), 64) + 0.45 * noise(vec2(uv.x * 330.0, uv.y * 53.0), ivec2(330, 53), 65) + 0.45 * noise(vec2(uv.x * 800.0, uv.y * 128.0), ivec2(800, 128), 66);
  color = mix(color, mix(black * 0.7, vec3(0.074, 0.076, 0.045), smoothstep(-0.15, 0.55, green)), mould * 0.92);
  color = mix(color, black, 0.80 * curtain(uv.x, -joint, 3.0, 1.0, 101));
  // Mud splashed up from the floor.
  float foot = smoothstep(0.42, 0.02, V + 0.22 * noise(vec2(uv.x * 30.0, 1.5), ivec2(30, 8), 111) + 0.10 * noise(vec2(uv.x * 140.0, uv.y * 20.0), ivec2(140, 20), 112));
  color = mix(color, vec3(0.085, 0.070, 0.055), foot * 0.85);
#else
  float under = joint < 0.0 ? -joint : size.y - joint;        // metres under the joint above
  int lift = joint < 0.0 ? which.y : which.y - 1;
  float shift = hash(ivec2(0, lift), ivec2(8, 5), 60).y;
  color = mix(color, black * 1.6, 0.72 * mix(0.35, 1.0, hash(ivec2(1, lift + 1), ivec2(8, 5), 57).x) * curtain(uv.x + shift, under, 5.2, 0.80, 63));
  // Broad old runs over all the lifts, grey and olive.
  float grey = smoothstep(0.06, 0.52, bands(uv.x, uv.y, 31, 2, 71) + 0.40 * broad);
  color *= mix(vec3(1.0), vec3(0.42, 0.42, 0.395), grey * 0.72 * (0.8 + 0.5 * brushed));
  float moss = smoothstep(0.36, 0.56, bands(uv.x, uv.y, 17, 1, 76)) * smoothstep(-0.2, 0.3, brushed + 0.3);
  color = mix(color, olive, moss * 0.60);
  float pale = smoothstep(0.30, 0.74, bands(uv.x, uv.y, 43, 3, 81) + 0.25 * cloud) * (1.0 - grey);
  color = mix(color, lime, pale * 0.34 * (0.75 + 0.5 * brushed));
  color = mix(color, lime, 0.40 * curtain(uv.x + shift + 0.43, under, 1.9, 0.34, 86));

  // Patches where somebody has mended it.
  for (int k = 0; k < 7; k++) {
    vec3 a = chance(k, 121), b = chance(k, 122);
    vec2 to = abs(fract(uv - a.xy + 0.5) - 0.5) * METRES - vec2(0.3 + 0.9 * b.x, 0.2 + 0.8 * b.y);
    float in2 = smoothstep(0.02, -0.02, max(to.x, to.y) + 0.03 * noise(uv * 90.0, ivec2(90), 123));
    color = mix(color, mix(vec3(0.33, 0.33, 0.315), vec3(0.44, 0.44, 0.42), b.z) * (1.0 + 0.2 * sand + 0.1 * brushed), in2 * 0.5);
  }

  // The bolts that held the plates. Most holes were filled; a few weep.
  vec2 grid = size * 0.5, cell = vec2(U, V) / grid;
  ivec2 bolt = ivec2(floor(cell));
  vec2 to = (fract(cell) - vec2(0.5, 0.62)) * grid;
  vec3 kind = hash(bolt, ivec2(PLATES) * 2, 131);
  float r = length(to) + 0.004 * noise(uv * 300.0, ivec2(300), 132);
  float hole = smoothstep(0.024, 0.014, r) * (kind.x < 0.45 ? 1.0 : 0.28);
  color *= 1.0 - 0.60 * hole;
  color *= 1.0 + 0.10 * smoothstep(0.050, 0.034, r) * (1.0 - hole);
  sunk -= 0.5 * hole;
  float weeps = step(0.72, kind.y) * smoothstep(0.022, 0.004, abs(to.x + 0.010 * noise(vec2(uv.x * 80.0, uv.y * 60.0), ivec2(80, 60), 133))) * smoothstep(0.0, 0.03, -to.y) * smoothstep(0.3 + 0.7 * kind.z, 0.0, -to.y);
  color *= 1.0 - 0.38 * weeps;
#endif

  // Iron in the wall bleeds through it in a few places.
  for (int k = 0; k < 11; k++) {
    vec3 a = chance(k, 141 + GALLERY * 7), b = chance(k, 142 + GALLERY * 7);
    vec2 to = (fract(uv - a.xy + 0.5) - 0.5) * METRES;
    float long_ = mix(0.25, 1.9, b.x * b.x), wide = mix(0.018, 0.075, b.y);
    float wander = 0.03 * noise(vec2(uv.y * 30.0, float(k)), ivec2(30, 16), 143) * smoothstep(0.0, 0.6, -to.y);
    float run = smoothstep(wide, wide * 0.15, abs(to.x + wander)) * smoothstep(0.02, -0.03, to.y) * smoothstep(long_, long_ * 0.1, -to.y);
    run = max(run, smoothstep(0.05, 0.01, length(to)));
    color = mix(color, vec3(0.140, 0.082, 0.048), run * mix(0.35, 0.8, b.z) * (0.8 + 0.5 * brushed));
  }

  // Hair cracks, and chips along them.
  vec2 bent = uv + 0.010 * vec2(fbm(uv, 9, 151, 4), fbm(uv, 9, 156, 4));
  vec3 c = cells(bent * vec2(1.0, 1.0), 5, 161);
  float crack = smoothstep(0.0075, 0.001, c.y - c.x) * smoothstep(0.05, 0.3, fbm(uv, 4, 166, 3));
  color *= 1.0 - 0.45 * crack;
  sunk -= 0.4 * crack;

  color *= vec3(1.045, 1.0, 0.935);
  outColor = vec4(sqrt(clamp(color, 0.0, 1.0)), clamp(sunk, 0.0, 1.0));
}
`,oo=class{group=new e;soles=[so(),so(),so(),so()];time={value:0};shed={value:0};below={value:new g(...dr,0)};loose;painted;constructor(e,t,n,r){let{gl:i,macro:a,mirror:o}=e,s=ri(r.fork(`building`)),c=new v(i,ao,{width:2048,height:1344,defines:{GALLERY:0},holds:[`four`]}),l=new v(i,ao,{width:2048,height:384,defines:{GALLERY:1},holds:[`four`]}),p=_(i,la,2048,.006,1,{holds:[`four`]}),h=_(i,oa,1024,.012,2,{holds:[`four`,null]});this.painted=[c,l,p,h];let g={color:h.pictures[0],detail:h.pictures[1],metres:2.1},y=(e,n,r,i,o={},s=0)=>{let c=new f(e,new d({glslVersion:u,vertexShader:w,fragmentShader:X(n),side:0,uniforms:{...S,uAmbient:{value:new m},...t.uniforms,...o,tColor:{value:r.color},tDetail:{value:r.detail},tMacro:{value:a},uTile:{value:r.metres},uBump:{value:i},uWet:{value:1}}}));return c.matrixAutoUpdate=!1,c.layers.set(s),this.group.add(c),c};y(s.wall,io,g,.6,{tWall:{value:c.pictures[0]},tRing:{value:l.pictures[0]}}),y(s.passage,eo,g,.55),y(s.fittings,ua,g,.8),y(s.stair,ro,e.tile(`limestone`),1,{uBelow:this.below},1),y(s.floor,da,g,.9,{tFloor:{value:p.pictures[0]},tMirror:{value:o.target.texture},uMirror:{value:o.matrix},uTime:this.time,uSoles:{value:this.soles}},1),this.group.add(this.openSky(t,a)),this.loose=this.shedFeathers(t,n,r.fork(`loose feathers`)),this.group.add(this.loose)}openSky(e,t){let n=ei.rim+30,r=new o;r.setAttribute(`position`,new c(new Float32Array([-95,n,L-95,95,n,L-95,95,n,L+95,-95,n,L+95]),3)),r.setIndex([0,1,2,0,2,3]);let i=new f(r,new d({glslVersion:u,vertexShader:no,fragmentShader:X(to),side:2,uniforms:{...e.uniforms,tMacro:{value:t},uTime:this.time}}));return i.frustumCulled=!1,i.renderOrder=5,i}shedFeathers(e,t,n){let a=new Float32Array(136);for(let e=0;e<34;e++){let t=1.5+9*Math.sqrt(n.next()),r=n.range(0,Math.PI*2);a.set([Math.cos(r)*t,L+Math.sin(r)*t,n.next(),n.range(.16,.34)],e*4)}let o=new i,s=ne(6);o.setIndex(s.getIndex());for(let e of[`position`,`barb`])o.setAttribute(e,s.getAttribute(e));o.setAttribute(`iFall`,new r(a,4)),o.instanceCount=34;let c=new f(o,new d({glslVersion:u,vertexShader:X(sa),fragmentShader:ca,side:2,alphaToCoverage:!0,uniforms:{...e.uniforms,tFeather:{value:t},uTime:this.time,uShed:this.shed,uTop:{value:13}}}));return c.frustumCulled=!1,c.layers.set(1),c}live(e,t,n){this.time.value=e,this.shed.value=t,this.loose.visible=t>0;let r=1+.1*Math.sin(e*7.3)*Math.sin(e*3.1+1)+.07*Math.sin(e*13.7+2);this.below.value.w=4.2*r*n}dispose(){for(let e of this.painted)e.dispose();this.group.traverse(e=>{e instanceof f&&(e.geometry.dispose(),e.material.dispose())})}},so=()=>new g(0,0,.2,0);F.radius;var co=(e,t,n,r,i,a,o)=>({flow:A(e),face:t,over:n,size:r,tilt:i,round:a,seed:o.next(),order:o.next()});function lo(e,t,n){if(t.face!==n.face)return 1/0;let r=A(t.flow-n.flow);return Math.hypot(Math.min(r,Math.PI*2-r)*e.radius,t.over-n.over)}var uo=(e,t,n)=>n.every(n=>lo(e,t,n)>(t.size+n.size)*1.4);function es(e,t){let n=[],r=Math.min(1,e.radius/5),i=Math.PI*2*e.radius,a={1:ut(e,1,1),[-1]:ut(e,-1,1)};for(let o of[1,-1]){let s=Math.max(3,Math.round(i/(o>0?2.65:2.6))),c=t.next();for(let i=0;i<s;i++){let l=(i+c+t.range(-.2,.2))/s*Math.PI*2,u=t.chance(.55),d=r*(u?t.range(.54,.72):t.range(.34,.48)),f=co(l,o,a[o]*t.range(.3,.42),d,t.gauss()*.1,u?t.range(0,.25):t.range(.15,.5),t);uo(e,f,n)&&n.push(f)}for(let i=0;i<s;i++){let i=co(t.range(0,Math.PI*2),o,a[o]*t.range(.2,.74),r*t.range(.17,.27),t.gauss()*.22,t.range(.4,.9),t);n.filter(e=>e.face===o).length<s*1.6&&uo(e,i,n)&&n.push(i)}{let i=t.range(0,Math.PI*2),s=a[o]*t.range(.35,.6);for(let a=0;a<5;a++){let a=t.range(0,Math.PI*2),c=t.range(.1,.6)*r,l=co(i+Math.cos(a)*c/e.radius,o,s+Math.sin(a)*c*.8,r*t.range(.11,.16),t.gauss()*.3,t.range(.85,1),t);uo(e,l,n)&&n.push(l)}}}return n}function ts(e,t){return{angle:rt(e,t.flow),around:dt(e,t.face,t.over)}}var ns=`#include "day"
in vec3 vAt;
in vec3 vEye;
flat in vec4 vLook;
flat in vec4 vSelf;
flat in mat3 vToWorld;
centroid in vec4 vAir;
centroid in vec4 vLight;
flat in vec3 vCentre;
uniform sampler2D tMacro;
layout(location = 0) out vec4 outColor;

const float BALL = 1.35;        // radius of the eyeball, in half lengths of the eye
const vec3 MIDDLE = vec3(0.0, 0.0, -1.14);
const float IRIS = 1.06;        // radius of the iris: it fills nearly all one sees

float sq(float x) { return x * x; }

// Where the lids end, over a point x between the corners: an almond, or for the small
// ones a bead.
vec2 lids(float x, float open) {
  float c = max(0.0, 1.0 - x * x), bead = sqrt(c);
  float up = mix(0.60 * pow(c, 0.66) * (1.0 + 0.14 * x), 0.88 * bead, vSelf.w);
  float down = -mix(0.50 * pow(c, 0.82) * (1.0 - 0.16 * x), 0.80 * bead, vSelf.w);
  float shut = -0.20 * c;
  return vec2(mix(shut, up, open), mix(shut, down, min(1.0, 0.30 + 0.70 * open)));
}

// What a wet surface mirrors: the round mouth of the tower, the walls.
vec3 mirrored(vec3 P, vec3 R, float blur) {
  float up = uTower.z - P.y;
  float t = up / max(R.y, 1e-3);
  vec2 at = P.xz + R.xz * t - vec2(0.0, uTower.x);
  float sky = step(0.0, R.y) * smoothstep(1.0 + blur, 1.0 - blur, length(at) / uTower.y);
  return mix(uBounce * 0.4, uSky, sky * pastWheels(P, R, 0.9, 60.0, 0.12));
}

void main() {
  vec3 rd = normalize(vAt - vEye);
  float x = vAt.x, y = vAt.y;
  float seed = vSelf.x, bead = vSelf.w;
  float open = vLook.x;
  vec2 lid = lids(x, open), rest = lids(x, 0.95);
  // How much of the eye one point of the picture covers. Measured here and not between the
  // lids, where neighbouring points may not have been worked out at all.
  float grain = fwidth(y);
  float width = grain * 0.75 + 0.008;
  float inside = abs(x) < 1.0 ? min(lid.x - y, y - lid.y) : -1.0;
  float seen = smoothstep(-width, width, inside);

  vec4 light4 = max(vLight, 0.0);
  vec3 skyHere = uSky * light4.x, bounce = uBounce * light4.w;
  vec3 toSun = normalize(uSun.xyz - vCentre) * vToWorld;

  // ---- the lids. Bare skin, thin and a little violet, lies in fine folds round the ball;
  // farther out it goes over into wisps of down.
  float over = y - lid.x, below = lid.y - y;
  bool upper = over > below;
  float corner = length(vec2(max(abs(x) - 1.0, 0.0), y * 0.8));
  float away = max(abs(x) >= 1.0 ? corner : max(over, below), 0.0);             // from the edge of the lid as it is
  float out_ = max(abs(x) >= 1.0 ? corner : max(y - rest.x, rest.y - y), 0.0);  // from where it is when open
  vec4 slow = texture(tMacro, vec2(x * 0.31 + seed * 7.0, y * 0.37 + seed));
  float turn = atan(y * 1.45, x) * 0.15915494;                                  // once round is 1
  float bent = turn + 0.012 * (slow.g - 0.5) + 0.03 * out_ * (slow.b - 0.5);
  float fold = 0.5 + 0.5 * sin((away + 0.05 * (slow.r - 0.5) + 0.02 * x) * 62.0);
  float crease = exp(-sq((away - 0.115 - 0.03 * x) / 0.026)) * (upper ? 1.0 : 0.35) * open;
  // Shut, a lid is drawn thin and pale over the ball, and there is down on it.
  float shut = 1.0 - open;
  float laid = max(out_, shut * min(away * 1.9, 0.44));
  vec3 skin = mix(vec3(0.420, 0.315, 0.305), vec3(0.580, 0.490, 0.450), smoothstep(0.0, 0.26, laid)) * (0.80 + 0.40 * slow.a);
  skin *= 1.0 - 0.13 * fold * smoothstep(0.02, 0.06, away) - 0.34 * crease;
  // Wet and dark where it meets the ball; the lower lid has a pale rim that catches the sky.
  skin = mix(skin, vec3(0.165, 0.108, 0.102), 0.80 * smoothstep(upper ? 0.034 : 0.012, 0.0, away));
  if (!upper) skin = mix(skin, vec3(0.640, 0.560, 0.520), 0.62 * exp(-sq((away - 0.026) / 0.013)) * smoothstep(0.1, 0.4, open));
  float strands = texture(tMacro, vec2(bent * 29.0 + seed, out_ * 0.55 + seed * 3.0)).r * 0.5
                + texture(tMacro, vec2(bent * 53.0, out_ * 0.8 + seed)).b * 0.5;
  float wisps = 0.8 * smoothstep(0.62 - 0.50 * smoothstep(0.10, 0.50, laid), 0.86 - 0.16 * smoothstep(0.10, 0.50, laid), strands);
  vec3 down_ = mix(vec3(0.60, 0.525, 0.465), vec3(0.80, 0.735, 0.655), smoothstep(0.36, 0.72, strands));
  skin = mix(skin, down_ * (vSelf.z > 0.0 ? 1.0 : 0.66), wisps * smoothstep(0.03, 0.16, laid));

  // They bulge over the ball and sink away around it.
  vec3 ln = normalize(vec3(x * 0.55, y * 0.95 + (upper ? 0.10 : -0.10), 1.0));
  float ls = max(0.0, (dot(ln, toSun) + 0.25) / 1.25);
  float hollow = mix(0.68, 1.0, smoothstep(0.0, 0.40, laid + shut * 0.2)) * (upper ? mix(1.0, 0.90, open) : 1.0);
  const vec3 WARM = vec3(1.05, 0.95, 0.85);
  vec3 color = skin * (skyHere * (0.74 + 0.40 * ln.y) + bounce * WARM + uSunLight * light4.y * ls) * hollow;

  // ---- the ball
  if (seen > 0.0) {
    vec3 o = vEye - MIDDLE;
    float b = dot(o, rd), c = dot(o, o) - BALL * BALL;
    float disc = max(b * b - c, 0.0);
    vec3 q = (o + rd * (-b - sqrt(disc))) / BALL;    // on the ball, unit
    // The pupil turns to the lens, but never so far that the lids would hide it.
    vec2 aside = normalize(o).xy;
    aside /= max(1.0, length(aside / mix(vec2(0.40, 0.23), vec2(0.36), bead)));
    vec3 gaze = vec3(aside, sqrt(1.0 - dot(aside, aside)));
    vec3 gx = normalize(cross(vec3(0, 1, 0), gaze)), gy = cross(gaze, gx);
    gaze = normalize(gaze + gx * vLook.y + gy * vLook.z);
    gx = normalize(cross(vec3(0, 1, 0), gaze));
    gy = cross(gaze, gx);

    // Look through the clear front of the eye onto the iris, which lies a little behind it.
    vec3 bentRay = refract(rd, q, 0.75);
    float depth = max(0.0, dot(q, gaze) - 0.80) * BALL;
    vec3 iris = q * BALL + bentRay * (depth / max(0.15, -dot(bentRay, gaze)));
    vec2 p = vec2(dot(iris, gx), dot(iris, gy)) / IRIS;
    float r = length(p);
    float turnAt = atan(p.y, p.x + 1e-6) * 0.15915494;
    float fibre = texture(tMacro, vec2(turnAt * 9.0 + seed * 3.0, r * 0.30 + seed)).b * 0.6 + texture(tMacro, vec2(turnAt * 23.0 + seed, r * 0.22)).r * 0.4;
    float milk = texture(tMacro, p * 0.13 + seed * 5.0).a * 0.6 + texture(tMacro, p * 0.37 + seed).r * 0.4;

    // Slate, almost even: old eyes, clouded. A paler ring, then the dark rim of the iris;
    // the pupil is a soft darkness with no edge. The small ones are browner and quicker.
    vec3 slate = mix(vec3(0.450, 0.438, 0.462), vec3(0.175, 0.138, 0.118), 0.72 * bead);
    slate *= 0.74 + 0.52 * milk;
    slate *= 1.0 + 0.34 * (fibre - 0.5) * smoothstep(0.25, 0.65, r);
    slate = mix(slate, vec3(0.600, 0.588, 0.606), 0.36 * exp(-sq((r - 0.72) / 0.18)) * (1.0 - 0.6 * bead));
    slate *= 1.0 - 0.38 * smoothstep(0.80, 1.04, r);
    float pupil = 0.42 * vLook.w;
    vec3 dark = mix(vec3(0.190, 0.188, 0.208), vec3(0.018), 0.82 * bead);
    slate = mix(dark, slate, smoothstep(pupil - 0.24, pupil + 0.26 - 0.12 * bead, r));
    // What shows beside it is dark and wet, darkest in the corners.
    float far = smoothstep(0.55, 1.0, abs(x));
    vec3 white = mix(vec3(0.380, 0.360, 0.366), vec3(0.330, 0.240, 0.230), far) * (0.7 + 0.6 * milk);
    vec3 ball = mix(slate, white, smoothstep(0.93, 1.13, r));
    float edge = smoothstep(0.0, 0.30, disc);
    ball = mix(vec3(0.230, 0.160, 0.154), ball, edge);

    // The lids shade it, the upper one most.
    float under = 0.54 + 0.46 * smoothstep(0.0, 0.36, lid.x - y);
    under *= 0.76 + 0.24 * smoothstep(0.0, 0.14, y - lid.y);
    under *= 1.0 - 0.24 * far;
    float bs = max(0.0, (dot(q, toSun) + 0.15) / 1.15);
    // Clouded as it is, an eye holds light like milk in a glass: it is never quite in shade.
    float held = mix(1.45, 1.0, bead);
    vec3 lit = ball * (((skyHere * (0.78 + 0.30 * q.y) + bounce) * held + uSunLight * light4.y * bs) * under);

    // The wet front mirrors the sky; on the small ones that is most of what one sees.
    vec3 bulge = normalize(q + gaze * 0.28 * smoothstep(1.1, 0.4, r));
    vec3 mirror = reflect(rd, bulge);
    float f = 0.026 + 0.97 * pow(clamp(1.0 + dot(rd, bulge), 0.0, 1.0), 5.0);
    lit += mirrored(vCentre, vToWorld * mirror, 0.30) * min(f, 0.25) * mix(0.26, 1.7, bead) * smoothstep(0.05, 0.34, lid.x - y) * edge;
    vec3 lamp = normalize(vec3(0.16, 0.90, 0.40)) * vToWorld;
    float spark = dot(bulge, normalize(normalize(lamp + gaze * 0.9) - rd));
    lit += uSky * (0.24 * smoothstep(0.9978 - 0.06 * grain, 0.9994, spark) * smoothstep(0.0, 0.08, inside));
    // A line of wet along the lower lid, too fine to be seen from afar.
    float line = 0.010 + 0.5 * grain;
    lit += (skyHere + bounce) * (0.0010 / line) * exp(-sq((y - lid.y - 0.016) / line)) * smoothstep(0.9, 0.5, abs(x));
    color = mix(color, lit, seen);
  }
  // Outward the skin is lost among the feathers, wisp by wisp (alpha to coverage; where it
  // is whole the number says how far away it is).
  float rim = length(vAt.xy / vec2(1.44, mix(1.02, 1.34, bead)));
  float there = smoothstep(1.0, 0.74, rim + 0.42 * (0.56 - strands));
  outColor = vec4(color * vAir.a + vAir.rgb, there >= 0.94 ? max(vLight.z, 1.0) : there);
}
`,rs=`// A living eye in its lids. The mesh is only a low mound; the lids, the opening and the
// ball behind it are worked out for every point of the picture (eye.frag.glsl).
#include "day"
in vec4 iPlace;   // where it sits, half its length
in vec4 iTurn;    // which way it lies (quaternion: x along the lids, y across, z out)
in vec4 iLook;    // how far open; pupil aside; pupil above; size of the pupil
in vec4 iSelf;    // a number of its own; when its place unfolds; which face of the hoop; how round it is
uniform float uUnfold;

out vec3 vAt;        // on the mound, in lengths of the eye
out vec3 vEye;       // where the lens is, the same way
flat out vec4 vLook;
flat out vec4 vSelf;
flat out mat3 vToWorld;
centroid out vec4 vAir;
centroid out vec4 vLight;     // sky here, sun here, how far, bounce
flat out vec3 vCentre;

vec3 rotated(vec4 q, vec3 v) {
  return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
}

void main() {
  vec2 at = position.xy;                      // -1..1 both ways
  vec2 spread = at * vec2(1.44, mix(1.02, 1.34, iSelf.w));
  float r2 = dot(at, at);
  float mound = 0.27 * pow(max(0.0, 1.0 - r2 / 0.74), 0.8) - 0.15 * smoothstep(0.52, 1.0, r2);
  // Seen from the side an eye is lost among the feathers.
  vec3 lies = normalize(mat3(modelMatrix) * rotated(iTurn, vec3(0, 0, 1)));
  vec3 from = normalize(cameraPosition - (modelMatrix * vec4(iPlace.xyz, 1.0)).xyz);
  mound -= 0.40 * smoothstep(0.30, 0.04, dot(lies, from));
  vec3 local = vec3(spread, mound);

  float grown = smoothstep(0.0, 1.0, (uUnfold * 1.35 - iSelf.y) / 0.35);
  float size = iPlace.w * grown;
  mat3 turn = mat3(modelMatrix);
  float scale = length(turn[0]);
  vec3 P = (modelMatrix * vec4(iPlace.xyz + rotated(iTurn, local * size), 1.0)).xyz;
  vCentre = (modelMatrix * vec4(iPlace.xyz, 1.0)).xyz;
  vToWorld = mat3(turn * rotated(iTurn, vec3(1, 0, 0)), turn * rotated(iTurn, vec3(0, 1, 0)), turn * rotated(iTurn, vec3(0, 0, 1))) / scale;

  vAt = local;
  vEye = (cameraPosition - vCentre) * vToWorld / max(size * scale, 1e-4);
  vLook = iLook;
  vSelf = iSelf;

  vec3 n = vToWorld[2];
  vec2 sky = skyLight(vCentre, n, 0.9);
  vec3 toSun = uSun.xyz - vCentre;
  float d2 = max(dot(toSun, toSun), 0.6);
  float sun = pastWheels(vCentre, toSun * inversesqrt(d2), 0.75, sqrt(d2), 0.09) / d2;
  vLight = vec4(sky.x, sun, distance(P, cameraPosition), AMONG_LESS - 0.16 * n.y);
  vAir = airTo(P);
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}
`,is=`// One feather of a wheel: a shaft and two vanes, bent and lit here; its hairs, its worn
// places and its soft edge are drawn on it (feather-tile.frag.glsl). A SKETCH is what the
// puddles show: half as many, broader, and lit without asking what stands in the way.
#include "day"

in vec4 barb;     // side (-1, 1; 0 the shaft); 0 at the shaft, 1 at the end of the barb; where on the shaft it grows; -
in vec4 iRoot;    // the numbers of plumage.ts
in vec4 iAlong;
in vec4 iUp;
in vec4 iLook;
in vec4 iBend;
in vec4 iLight;

uniform float uTime;
uniform float uUnfold;
uniform float uStir;      // how much the air moves the feathers

out vec4 vVane;             // side; along the shaft; which picture; how near the tip
centroid out vec4 vLight;   // sky and sun on its back, sky and sun on its underside
centroid out vec4 vTone;    // colour of the feather, how much light goes through
centroid out vec4 vAir;
centroid out vec2 vSpot;    // how open the spot is; distance

float chance(float n) {
  return fract(sin(n * 12.9898) * 43758.5453);
}

void main() {
  float side = barb.x, edge = barb.y, t = barb.z;
  float seed = iLook.x * 40.0, frayed = iLook.y, shape = iLook.w;

  // The hoop unfolds from one shoulder both ways round: a feather rises as its turn comes.
  float grown = smoothstep(0.0, 1.0, (uUnfold * 1.35 - iRoot.w) / 0.35);
  float tall = iAlong.w * grown, half_ = iUp.w * mix(0.35, 1.0, grown);
#ifdef SKETCH
  half_ *= 1.7;
#endif

  // Barbs lean toward the tip.
  float s = t + edge * mix(0.34, 0.20, shape) * (1.0 - t) * smoothstep(-0.12, 0.35, t);

  // The outline: round for the small ones, long and even for the great ones, never quite
  // the same on both sides.
  float round_ = mix(0.44, 0.74, shape);
  float toTip = max(0.0, (s - round_) / (1.0 - round_));
  float wide = sqrt(max(0.0, 1.0 - toTip * toTip)) * smoothstep(-0.16, mix(0.34, 0.20, shape), s);
  wide *= (1.0 + side * shape * 0.28) * (1.0 + 0.10 * sin(s * 7.0 + seed + side * 2.0));

  // It stirs, seldom, and never with its neighbours.
  float gust = sin(uTime * 0.37 + seed * 3.0) * sin(uTime * 0.23 + iRoot.x * 0.6 + seed);
  float stir = uStir * iLight.z * smoothstep(0.35, 0.9, gust) * sin(uTime * (7.0 + 5.0 * iLook.x) + seed);
  stir += uStir * 0.10 * sin(uTime * 0.9 + iRoot.x * 1.7 + iRoot.y * 1.3 + iRoot.z * 1.1);

  float lift = iBend.x + stir * 0.22 + (1.0 - grown) * 0.8;
  float bend = iBend.y;
  float slope = lift - bend * s;
  float across = side * edge * wide * half_;
  float rise = (lift * s - 0.5 * bend * s * s) * tall - edge * half_ * wide * (0.10 + 0.10 * s);
  // Some lie a little askew along their length.
  float curl = (chance(seed + 5.0) - 0.5) * 0.16 * tall * s * s;

  vec3 D = iAlong.xyz, N = iUp.xyz, X = cross(D, N);
  vec3 p = iRoot.xyz + D * (s * tall) + X * (across + curl) + N * rise;
  // For the light a feather is half itself and half the wing it lies on, or a wing would
  // glitter like a heap of leaves.
  vec3 n = normalize(N - D * slope * 0.42 + X * edge * side * 0.12);

  vec4 world = modelMatrix * vec4(p, 1.0);
  mat3 turn = mat3(modelMatrix);
  vec3 P = world.xyz;
  n = normalize(turn * n);
  gl_Position = projectionMatrix * viewMatrix * world;

  // The sky, past the other wheels; the walls; and the small sun, past the inner wheels.
#ifdef SKETCH
  vec2 sky = max(vec2(0.55 + 0.45 * n.y, 0.55 - 0.45 * n.y), 0.0) * (0.62 * openSky(P.y));
#else
  vec2 sky = skyLight(P, n, 0.9);
#endif
  vec3 toSun = uSun.xyz - P;
  float d2 = max(dot(toSun, toSun), 0.6);
  vec3 L = toSun * inversesqrt(d2);
  float c = dot(n, L);
  float reach = (1.0 - mix(iLight.x, iLight.y, s)) / d2;
#ifndef SKETCH
  reach *= pastWheels(P, L, 0.75, sqrt(d2), 0.09);
#endif
  vec2 bounce = uBounce.g * (AMONG_LESS + vec2(-0.16, 0.16) * n.y);   // the wheels keep some of it from one another
  // So near the sun a feather would burn out altogether; the phone keeps a little of it.
  float strong = reach * uSunLight.g;
  strong /= 1.0 + strong * 0.018;
  vLight = vec4(sky.x * uSky.g + bounce.x, max(0.0, (c + 0.22) / 1.22) * strong,
                sky.y * uSky.g + bounce.y, max(0.0, (0.22 - c) / 1.22) * strong);

  // Dark at the root, where the row before lies over it, and on the side its neighbour
  // covers. Most lie close; now and then one stands off, and the gap is deep.
  float out_ = smoothstep(iBend.z - 0.12, iBend.z + 0.20, s);
  float beside = smoothstep(-0.2, 1.0, side * edge * wide);
  float deep = chance(seed + 2.0);
  vSpot = vec2(iBend.w * mix(mix(0.66, 0.30, deep * deep * deep), 1.0, out_) * mix(1.0, 0.90, beside * (1.0 - 0.5 * s)), distance(P, cameraPosition));

  vec3 brown = vec3(0.330, 0.280, 0.256), cream = mix(vec3(0.856, 0.822, 0.726), vec3(0.886, 0.872, 0.812), iLight.w);
  vTone = vec4(mix(brown, cream, iLook.z) * (0.95 + 0.09 * iLook.x), mix(0.5, 1.0, s) * mix(0.8, 1.1, edge));
  float picture = frayed < 0.24 ? floor(iLook.x * 1.999) : frayed < 0.55 ? 2.0 : 3.0;
  vVane = vec4(side * edge, t, picture, s);
  vAir = airTo(P);
}
`,as=`centroid in vec3 vLight;
centroid in vec4 vAir;
in vec3 vAt;
in float vPale;
uniform sampler2D tMacro;
layout(location = 0) out vec4 outColor;

void main() {
  // Down lies in small soft wisps, so close that hardly any skin shows between them.
  float a = texture(tMacro, vec2(vAt.y * 0.21 + vAt.x * 0.4, vAt.x * 1.7)).b;
  float b = texture(tMacro, vec2(vAt.y * 0.6 + vAt.x * 1.1, vAt.x * 5.3)).r;
  float c = texture(tMacro, vec2(vAt.y * 2.6 + vAt.x * 2.1 + a, vAt.x * 9.0 - vAt.y * 1.3 + b)).g;
  float e = texture(tMacro, vec2(vAt.y * 7.3 - vAt.x * 6.0 + b, vAt.x * 21.0 + vAt.y * 3.1 + a * 2.0)).b;
  float tuft = smoothstep(0.30, 0.74, a * 0.26 + b * 0.26 + c * 0.28 + e * 0.26);
  vec3 color = mix(mix(vec3(0.255, 0.220, 0.205), vec3(0.450, 0.402, 0.375), tuft), mix(vec3(0.56, 0.505, 0.455), vec3(0.86, 0.820, 0.750), tuft), vPale);
  outColor = vec4(color * vec3(1.030, 0.974, 0.898) * vLight * vAir.a + vAir.rgb, vAt.z);
}
`,os=`// What the feathers grow from: a dark downy skin, seen only where they part.
#include "day"
in vec4 fold;   // when this place unfolds; how open it is; around the wing; along the hoop
in vec3 bone;   // the middle of the band here: the skin grows out of it
uniform float uUnfold;
centroid out vec3 vLight;
centroid out vec4 vAir;
out vec3 vAt;   // across, along, distance
out float vPale; // 1 on the back of the wing, 0 on its underside

void main() {
  float grown = smoothstep(0.0, 1.0, (uUnfold * 1.35 - fold.x) / 0.35);
  vec4 world = modelMatrix * vec4(mix(bone, position, grown), 1.0);
  vec3 n = normalize(mat3(modelMatrix) * normal);
  vec3 P = world.xyz;
  vec2 sky = skyLight(P, n, 0.9);
  vec3 toSun = uSun.xyz - P;
  float d2 = max(dot(toSun, toSun), 0.6);
  vec3 L = toSun * inversesqrt(d2);
  float sun = max(0.0, (dot(n, L) + 0.2) / 1.2) * pastWheels(P, L, 0.75, sqrt(d2), 0.09) / d2;
  vLight = (uSky * sky.x + uBounce * (AMONG_LESS - 0.16 * n.y) + uSunLight * sun) * fold.y;
  vAir = airTo(P);
  vAt = vec3(fold.zw, distance(P, cameraPosition));
  vPale = smoothstep(0.45, 0.65, fold.y);
  gl_Position = projectionMatrix * viewMatrix * world;
}
`,ss=`in vec2 vAt;
uniform vec4 uSun;
uniform vec3 uSunLight;
uniform float uSeen;      // how much of it the wheels let the lens see
uniform vec4 uSmoke;
layout(location = 0) out vec4 outColor;
void main() {
  float r = length(vAt) / uSun.w;
#ifdef GLARE
  // Light scattered inside the lens of the phone itself: nobody cleans it.
  float far = 1.0 / (1.0 + r * r * 0.5);
  float edge = smoothstep(1.0, 0.0, r / 13.0);
  float ray = 0.0;
  float a = atan(vAt.y, vAt.x);
  ray = 0.5 + 0.5 * sin(a * 6.0 + 0.7) * sin(a * 11.0 + 2.0);
  // Close around it there is no telling where the light ends. Without smoke before it, it
  // burns itself deeper into the lens: still a small core, but a longer tail.
  float bare = 1.0 - clamp(uSmoke.x * 1.2, 0.0, 1.0);
  outColor = vec4(uSunLight * uSeen * edge * edge * (far * (mix(0.034, 0.085, bare) + 0.012 * ray) + mix(0.17, 0.10, bare) * exp(-r * 1.45)), 1.0);
#else
  float disc = smoothstep(1.0, 0.72, r) + 0.12 * exp(-r * 2.0) * smoothstep(1.6, 0.8, r);
  outColor = vec4(uSunLight * disc / (uSun.w * uSun.w), 1.0);
#endif
}
`,cs=`// A card that always faces the lens, around the small sun.
#include "day"
uniform float uReach;     // half its width, metres
out vec2 vAt;
void main() {
  vAt = position.xy * uReach;
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  gl_Position = projectionMatrix * viewMatrix * vec4(uSun.xyz + right * vAt.x + up * vAt.y, 1.0);
}
`,Z={floats:24,root:0,along:4,up:8,look:12,bend:16,light:20},Q=(e,t,n,r,i=.12,a=.1)=>({face:1,at:e,length:t,wide:n,shape:r,frayed:i,lift:a}),$=(e,t,n,r,i=.2,a=.09)=>({face:-1,at:e,length:t,wide:n,shape:r,frayed:i,lift:a}),ls=[{...Q(.06,.7,.24,.2,.7,.26),turned:-.45},{...$(.08,.64,.25,.2,.7,.24),turned:-.4},{...Q(.03,.72,.26,.2,.5,.2),turned:.5},{...$(.04,.66,.26,.2,.6,.2),turned:.5},{...Q(.065,.68,.27,.2,.5,.17),turned:.12,sink:-.02},{...$(.085,.62,.27,.2,.6,.16),turned:.12,sink:-.02},Q(.1,.95,.32,.15,.56,.13),Q(.21,1.08,.31,.2,.5),Q(.34,1.2,.3,.28,.44),Q(.49,1.34,.285,.36,.38),Q(.65,1.44,.27,.45,.34,.095),Q(.8,1.48,.25,.55,.28,.09),$(.14,.9,.31,.15,.62,.12),$(.28,1.06,.3,.2,.56),$(.44,1.2,.285,.3,.5),$(.62,1.34,.27,.42,.42),$(.8,1.4,.25,.52,.34,.08)],us={lengths:[.66,.5,.37,.27,.2],asides:[0,.3,-.3,.6,-.6,.95,-.95]},ds=[{face:1,at:.9,length:1,wide:.225,frayed:.05,shape:1,lift:.08},{face:-1,at:.93,length:.84,wide:.23,frayed:.05,shape:.9,lift:.03}];function ec(e,t,n){let r=Array.from({length:12},()=>[]),i={1:ut(e,1,1),[-1]:ut(e,-1,1)},a=E(e.chord/2.1,1,.3),o=Math.PI*2*e.radius,s=st(),c=new m,l=new m,u=new m,d=e.wings[0].from,f=[0,1,2,3].map(()=>n.range(0,Math.PI*2)),p=(e,t)=>.5*Math.sin(e*7+t*2.1+f[0])+.3*Math.sin(e*17-t*3.4+f[1])+.2*Math.sin(e*31+t*5+f[2]),h={1:new tc(o,i[1]),[-1]:new tc(o,i[-1])},[g,_,v]=[nc(n,o),nc(n,o),nc(n,o)],y=(t,a,o,f,{length:p,half:m,frayed:g,tone:_,shape:v,lift:y,shows:b,open:x,sink:S=.018})=>{h[o].lay(t*e.radius,a,f,p,m);let C=rt(e,t);lt(e,C,o,dt(e,o,Math.min(a,i[o])),s),c.copy(s.along).multiplyScalar(Math.cos(f)).addScaledVector(s.back,Math.sin(f)).normalize(),u.copy(s.normal),l.crossVectors(c,u);let w=(.075+.02*n.gauss())*(Math.sin(f)>=0?1:-1);u.multiplyScalar(Math.cos(w)).addScaledVector(l,Math.sin(w)).normalize();let T=o*p/e.radius,E=e=>a+p*e*Math.sin(f),ee=e=>o<0?0:1-.78*D(i[1]*.86,i[1]*1.3,E(e)),O=Math.abs(A(t-d)/Math.PI%2-1);r[Math.min(11,Math.floor(A(C)/(Math.PI*2)*12))].push(s.at.x-s.normal.x*S,s.at.y-s.normal.y*S,s.at.z-s.normal.z*S,1-O,c.x,c.y,c.z,p,u.x,u.y,u.z,m,n.next(),g,_,v,y,y*1.25+T+n.gauss()*.05,b,x,ee(.1),ee(1),n.next()**3,n.next())},b=(n,r,i,a,o,s)=>{let c=1;for(let l of t){if(l.face!==i)continue;let t=A(n-l.flow);t>Math.PI&&(t-=Math.PI*2);let u=t*e.radius,d=r-l.over;if(Math.hypot(u,d)>o+l.size*1.6+s)continue;let[f,p]=[Math.cos(l.tilt),Math.sin(l.tilt)],m=O(l),h=l.size*m.long*.96+s*.75,g=l.size*m.high*.96+s*.75,[_,v]=[(u*f+d*p)/h,(d*f-u*p)/g],[y,b]=[Math.cos(a)*o,Math.sin(a)*o],[x,S]=[(y*f+b*p)/h,(b*f-y*p)/g],C=_*_+v*v-1;if(C<=0)return 0;let w=x*x+S*S,T=_*x+v*S,E=T*T-w*C;T<0&&E>0&&(c=Math.min(c,(-T-Math.sqrt(E))/w))}return Math.max(0,c)},x=(t,n,r)=>{let i=A(n-t.flow);i>Math.PI&&(i-=Math.PI*2);let[a,o,s,c]=[i*e.radius,r-t.over,Math.cos(t.tilt),Math.sin(t.tilt)],{long:l,high:u}=O(t);return Math.hypot((a*s+o*c)/l,(o*s-a*c)/u)<t.size*1.05},S=(n,r,i)=>{let a=0;for(let o of t){if(o.face!==i)continue;let t=A(n-o.flow);t>Math.PI&&(t-=Math.PI*2);let{long:s,high:c}=O(o),l=Math.hypot(t*e.radius/s,(r-o.over)/c)/o.size;a=Math.max(a,1-D(.9,2.1,l))}return a};for(let t of[...ls,...ds]){let r=t.shape>=.85,s=t.face,c=n.next()*.2;for(;c<o;){let o=c/e.radius,l=j(e,o),u=M(e,l.at),d=p(o,t.at*2),f=t.at*i[s],m=_(o,f*s),h=(r?t.length*u.flight:t.length*a*(.9+.22*l.at))*(1+.1*m)*n.range(.9,1.1),x=h*t.wide*n.range(.9,1.1)/2,C=u.sweep*(t.turned??(r?1:E(.9,1.08,t.at)))+d*.1+g(o,f*s)*(r?.09:.2)+n.gauss()*(r?.02:.04),[w,T]=[Math.cos(C),Math.sin(C)],ee=1/Math.hypot(T/(x*2*.53),w/(h*.27));c+=ee*n.range(.86,1.14);let O=Math.max(0,f+(r?n.gauss()*.02:(d*.045+n.gauss()*.016)*i[s]*(t.turned===void 0?1:.3))),k=b(o,O,s,C,h,x);if(k<.3)continue;let te=S(o,O,s),ne=D(.25,.8,p(o*.45+2,t.at)),A=(s>0?E(.95,.68,te):E(.22,.09,te)+(r?.28:0))-ne*(s>0?.3:.14);y(o,O,s,C,{length:h*E(.985,1,k)*k,half:x*Math.sqrt(k),frayed:Math.min(1,Math.max(0,t.frayed+(r?0:n.range(-.2,.2))+(k<1?.2:0)+(n.chance(.05)?.4:0))),tone:Math.min(1,Math.max(0,A+v(o,f*s)*.07+n.gauss()*.02)),shape:t.shape,lift:t.lift*n.range(.85,1.15)+Math.max(0,m)*.09+Math.max(0,d-.35)*.12+(r&&l.at>.8?.09:0),shows:r?.22:t.turned===void 0?.42:-.2,open:(s>0?1:.86)*E(1,.78,te)*(.95+.05*n.next()),...t.sink===void 0?{}:{sink:t.sink}})}}for(let e of t)w(e);return C(1),C(-1),rc(r);function C(r){let o=t.filter(e=>e.face===r),s=(e,t)=>!o.some(n=>x(n,e,t)),c=h[r].bare().filter(([t,n])=>n<i[r]*.96&&s(t/e.radius,n));for(let t=c.length-1;t>=0;t--){let o=n.int(t+1),[l,u]=c[o];if(c[o]=c[t],h[r].at(l,u))continue;let d=M(e,j(e,A(l/e.radius)).at).sweep;e:for(let t of us.lengths)for(let o of us.asides){let c=t*a*n.range(.92,1.08),f=c*n.range(.15,.18),p=d+o+n.gauss()*.07,m=u-Math.sin(p)*c*.4,h=A((l-Math.cos(p)*c*.4)/e.radius);if(m<.01||m>i[r]||!s(h,m)||b(h,m,r,p,c,f)<1)continue;let g=S(h,m,r);y(h,m,r,p,{length:c,half:f,frayed:n.range(.35,.8),tone:Math.min(1,Math.max(0,(r>0?E(.92,.7,g):E(.21,.1,g))+n.gauss()*.04)),shape:.2,lift:n.range(.07,.13),shows:.05,open:.93,sink:.01});break e}}}function w(r){let{size:a,face:o,tilt:s,round:c}=r,{long:l,high:u}=O(r),[d,f]=[Math.cos(s),Math.sin(s)],p=(n,s,l,u)=>{let[p,m]=[(n*d-s*f)*a,(n*f+s*d)*a],h=r.over+m;if(h<0||h>i[o])return;let g=A(r.flow+p/e.radius);t.some(e=>e!==r&&e.face===o&&x(e,g,h))||y(g,h,o,l(M(e,j(e,g).at).sweep),{...u,sink:.012-(u.above??0)-ee(c,n,s)*a})},m=Math.round(14+a*48);for(let e of a>.2?[0,1,2]:[0,1])for(let t=0;t<m;t++){let r=(t+n.range(-.4,.4)+e*.5)/m*Math.PI*2,[i,s]=[Math.cos(r),Math.sin(r)],c=.93+e*.15+n.range(-.04,.07),h=Math.atan2(s/u*d+i/l*f,i/l*d-s/u*f),g=n.gauss()*.13;p(i*l*c,s*u*c,e=>{let t=Math.atan2(Math.sin(h-e),Math.cos(h-e)),n=h-Math.PI/2*(t<0?-1:1),[r,i]=[.35+Math.abs(Math.sin(t)),.25+Math.max(0,Math.cos(t))];return Math.atan2(r*Math.sin(n)+i*Math.sin(e)+.36*Math.sin(h),r*Math.cos(n)+i*Math.cos(e)+.36*Math.cos(h))+g},{...k(a*n.range(.46,.8)*(.85+e*.3)+.05,n.range(.09,.15)),frayed:n.range(.5,1),tone:Math.min(1,Math.max(0,(o>0?.52+.17*e:.14+.07*e)+n.gauss()*.08)),shape:.15,lift:n.range(.03,.14),shows:-.1,open:.78+.09*e})}if(T(r),a<.2)return;let h=Math.round(9+a*14);for(let e=0;e<h;e++){let t=-1.02+1.75*(e+n.range(-.3,.3))/h,r=-u*(.9+.26*Math.sqrt(Math.max(0,1-t*t))+n.range(-.04,.1)),i=n.range(.1,.42)+.2*t;p(t,r,e=>E(i,e,.25),{...k(a*n.range(.95,1.45),n.range(.12,.17)),frayed:n.range(.2,.65),tone:Math.min(1,Math.max(0,(o>0?.94:.32)+n.gauss()*.05)),shape:.2,lift:n.range(.1,.26),shows:-.1,open:1,above:.02})}}function T(t){let{size:r,face:o,tilt:s}=t,{long:c,high:l}=O(t),{sweep:u}=M(e,j(e,t.flow).at);for(let d of[0,1]){let f=Math.round((3+r*9)*(1+d*.3));for(let p=0;p<f;p++){let m=u+((p+.5+n.range(-.3,.3))/f-.5)*2.5,h=r*(1/Math.hypot(Math.cos(m-s)/c,Math.sin(m-s)/l)*(1.04+.05*n.next())+.02)+d*n.range(.12,.2),g=t.over+Math.sin(m)*h;if(g<.02||g>i[o]*.92)continue;let _=A(t.flow+Math.cos(m)*h/e.radius),v=M(e,j(e,_).at).sweep+(m-u)*.16+n.gauss()*.06,x=a*E(.72,1.05,Math.min(1,g/i[o]))*n.range(.85,1.1),S=x*n.range(.14,.165),C=b(_,g,o,v,x,S);C<.45||y(_,g,o,v,{length:x*C,half:S*Math.sqrt(C),frayed:n.range(.3,.8),tone:Math.min(1,Math.max(0,(o>0?.82:.2)+n.gauss()*.05)),shape:.22,lift:n.range(.07,.13),shows:.12,open:.92,sink:.012-d*.012})}}}function k(e,t){return{length:e,half:e*t}}}var tc=class e{circle;static SIDE=.06;around;across;laid;constructor(t,n){this.circle=t,this.around=Math.round(t/e.SIDE),this.across=Math.ceil(n/e.SIDE),this.laid=new Uint8Array(this.around*this.across)}index(t,n){let r=Math.floor(t/this.circle*this.around)%this.around,i=Math.floor(n/e.SIDE);return i<0||i>=this.across?-1:(r<0?r+this.around:r)*this.across+i}lay(t,n,r,i,a){let[o,s]=[Math.cos(r),Math.sin(r)],c=e.SIDE*.7,l=a*.62;for(let e=i*.15;e<i*.8;e+=c)for(let r=-l;r<=l;r+=Math.min(c,l)){let i=this.index(t+e*o-r*s,n+e*s+r*o);i>=0&&(this.laid[i]=1)}}at(e,t){let n=this.index(e,t);return n<0||this.laid[n]===1}bare(){let t=[];return this.laid.forEach((n,r)=>{n||t.push([(Math.floor(r/this.across)+.5)/this.around*this.circle,(r%this.across+.5)*e.SIDE])}),t}};function nc(e,t){let n=Math.max(6,Math.round(t/.62)),r=Array.from({length:n*24},()=>e.range(-1,1));return(e,t)=>{let i=A(e)/(Math.PI*2)*n,a=t/.4+960,[o,s]=[Math.floor(i),Math.floor(a)],[c,l]=[D(0,1,i-o),D(0,1,a-s)],u=(e,t)=>r[(o+e)%n*24+(s+t)%24];return E(E(u(0,0),u(1,0),c),E(u(0,1),u(1,1),c),l)}}function rc(e){let{floats:t,along:n}=Z,r=new Float32Array(e.reduce((e,t)=>e+t.length,0)),i=[],a=0,o=new m;for(let s of e){r.set(s,a);let e=new m(1/0,1/0,1/0),c=new m(-1/0,-1/0,-1/0),l=0;for(let r=0;r<s.length;r+=t)o.set(s[r],s[r+1],s[r+2]),e.min(o),c.max(o),l=Math.max(l,s[r+n+3]);let u=e.clone().add(c).multiplyScalar(.5);i.push({from:a/t,count:s.length/t,centre:u,radius:u.distanceTo(c)+l}),a+=s.length}return{data:r,count:r.length/t,sectors:i}}var ic=[{parts:9,within:4},{parts:6,within:9},{parts:4,within:1/0}],ac=2,oc=class{day;group=new e;wheels;time={value:0};stir={value:1};seen={value:1};sun;glare;bases=new Map;constructor(e,t,n,r,i){this.day=t,this.wheels=e.map((e,t)=>this.build(e,n,r,i.fork(`hoop ${t}`)));for(let{group:e}of this.wheels)this.group.add(e);let a=new o;a.setAttribute(`position`,new c(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),a.setIndex([0,1,2,0,2,3]);let s=(e,n,r)=>{let i=new f(a,new d({glslVersion:u,vertexShader:X(cs),fragmentShader:ss,defines:n,uniforms:{...t.uniforms,uReach:{value:e},uSeen:this.seen},...C,depthTest:r}));return i.frustumCulled=!1,i};this.sun=s(.72,{},!0),this.sun.renderOrder=6,this.sun.layers.set(1),this.glare=s(5.4,{GLARE:1},!1),this.glare.renderOrder=9,this.glare.layers.set(1),this.group.add(this.sun,this.glare)}build(t,r,o,s){let c=new e,p={value:1},m=es(t,s.fork(`eyes`)),h=ec(t,m,s.fork(`feathers`)),g={...this.day.uniforms,uUnfold:p,uTime:this.time,tMacro:{value:o}},_=e=>new d({glslVersion:u,vertexShader:X(is),fragmentShader:ca,defines:e,uniforms:{...g,uStir:this.stir,tFeather:{value:r}},side:2,alphaToCoverage:!0}),v=_({}),y=new a(h.data,Z.floats,1),b=(e,t,r,a)=>{let o=this.bases.get(e);o||this.bases.set(e,o=ne(e,e===ac));let s=new i;s.setIndex(o.getIndex());for(let e of[`position`,`barb`])s.setAttribute(e,o.getAttribute(e));let c=r*Z.floats;for(let[e,r]of[[`iRoot`,Z.root],[`iAlong`,Z.along],[`iUp`,Z.up],[`iLook`,Z.look],[`iBend`,Z.bend],[`iLight`,Z.light]])s.setAttribute(e,new n(t,4,c+r));return s.instanceCount=a,s},x=h.sectors.filter(({count:e})=>e>0).map(({from:e,count:t,centre:n,radius:r})=>{let i=new l(n,r);return{cuts:ic.map(({parts:n})=>{let r=new f(b(n,y,e,t),v);return r.geometry.boundingSphere=i,r.layers.set(1),c.add(r),r}),sphere:i}}),S=sc(h.data,Z.floats),C=new f(b(ac,new a(S,Z.floats,1),0,S.length/Z.floats),_({SKETCH:1}));C.frustumCulled=!1,C.layers.set(2),c.add(C);let w=new f(lc(t),new d({glslVersion:u,vertexShader:X(os),fragmentShader:as,uniforms:g,side:0}));w.frustumCulled=!1,c.add(w);let{mesh:T,looks:E}=this.openEyes(t,m,g);return c.add(T),{group:c,pieces:x,unfold:p,eyes:m,looks:E}}openEyes(e,n,a){let o=new i,c=uc(14,7);o.setIndex(c.getIndex()),o.setAttribute(`position`,c.getAttribute(`position`));let l=[],p=[],g=[],_=st(),[v,y]=[new m,new m],b=new t,x=new s,S=e.wings[0].from;for(let t of n){let{angle:n,around:r}=ts(e,t);lt(e,n,t.face,r,_),y.copy(_.back).multiplyScalar(-Math.cos(t.tilt)).addScaledVector(_.along,Math.sin(t.tilt)).normalize(),v.crossVectors(y,_.normal),x.setFromRotationMatrix(b.makeBasis(v,y,_.normal));let i=Math.abs(A(t.flow-S)/Math.PI%2-1);l.push(_.at.x+_.normal.x*t.size*.02,_.at.y+_.normal.y*t.size*.02,_.at.z+_.normal.z*t.size*.02,t.size),p.push(x.x,x.y,x.z,x.w),g.push(t.seed,1-i,t.face,t.round)}let C=new r(new Float32Array(n.length*4),4);C.setUsage(h),o.setAttribute(`iPlace`,new r(new Float32Array(l),4)),o.setAttribute(`iTurn`,new r(new Float32Array(p),4)),o.setAttribute(`iSelf`,new r(new Float32Array(g),4)),o.setAttribute(`iLook`,C),o.instanceCount=n.length;let w=new f(o,new d({glslVersion:u,vertexShader:X(rs),fragmentShader:X(ns),uniforms:a,side:0,alphaToCoverage:!0}));return w.frustumCulled=!1,w.layers.set(1),{mesh:w,looks:C}}follow(e,t,n,r){this.time.value=t,this.stir.value=1+.8*n,this.wheels.forEach(({group:i,pieces:a,unfold:o,eyes:s,looks:c},l)=>{let{turn:u,scale:d,unfold:f}=e.hoops[l];if(i.visible=f>0,i.visible){o.value=f,i.position.copy(e.centre),i.quaternion.copy(u),i.scale.setScalar(d),i.updateMatrixWorld();for(let{cuts:e,sphere:t}of a){let n=cc.copy(t).applyMatrix4(i.matrixWorld).distanceToPoint(r.position),a=ic.findIndex(({within:e})=>n<e*d);e.forEach((e,t)=>e.visible=t===a)}s.forEach((r,i)=>{let{open:a,aside:o,above:s,pupil:l}=k(r,t,e.opened,n);c.setXYZW(i,a,o,s,l)}),c.needsUpdate=!0}}),this.sun.visible=this.glare.visible=e.power>.001,this.seen.value=this.day.past(e.sun,r.position)*this.throughMouth(r.position)}throughMouth(e){let{uMouth:t,uSun:n}=this.day.uniforms,r=e.z-t.value.z;if(r<=0)return 1;let i=r/(e.z-n.value.z),a=e.x+(n.value.x-e.x)*i,o=e.y+(n.value.y-e.y)*i;return D(-.03,.06,Math.min(t.value.x-Math.abs(a),t.value.y-o))}get featherCount(){return this.wheels.reduce((e,{pieces:t})=>e+t.reduce((e,{cuts:t})=>e+t[0].geometry.instanceCount,0),0)}get eyeCount(){return this.wheels.reduce((e,{eyes:t})=>e+t.length,0)}dispose(){this.group.traverse(e=>{e instanceof f&&(e.geometry.dispose(),e.material.dispose())});for(let e of this.bases.values())e.dispose()}};function sc(e,t){let n=Math.ceil(e.length/t/2),r=new Float32Array(n*t);for(let i=0;i<n;i++)r.set(e.subarray(i*2*t,(i*2+1)*t),i*t);return r}var cc=new l;function lc(e){let t=[];for(let e of[1,.9,.74,.57,.4,.24,.1])t.push({face:-1,around:e});for(let e of[0,.1,.24,.4,.57,.74,.9,1])t.push({face:1,around:e});let n=[],r=[],i=[],a=[],s=[],l=st(),u=at(),d=e.wings[0].from;for(let o=0;o<=132;o++){let s=o%132/132*Math.PI*2;ot(e,s,u);let c=Math.abs(A(nt(e,s)-d)/Math.PI%2-1);t.forEach(({face:t,around:d})=>{lt(e,s,t,d,l);let f=.03*d*(1-d)*4;n.push(l.at.x-l.normal.x*f,l.at.y-l.normal.y*f,l.at.z-l.normal.z*f),r.push(l.normal.x,l.normal.y,l.normal.z),i.push(1-c,t>0?.62:.4,t*d*1.7,o/132*Math.PI*2*e.radius),a.push(u.at.x,u.at.y,u.at.z)})}let f=t.length;for(let t=0;t<132;t++)for(let n=0;n<f-1;n++){let r=t*f+n,[i,a,o]=[r+1,r+f+1,r+f];e.lead<0?s.push(r,i,a,r,a,o):s.push(r,a,i,r,o,a)}let p=new o;return p.setAttribute(`position`,new c(new Float32Array(n),3)),p.setAttribute(`normal`,new c(new Float32Array(r),3)),p.setAttribute(`fold`,new c(new Float32Array(i),4)),p.setAttribute(`bone`,new c(new Float32Array(a),3)),p.setIndex(s),p}function uc(e,t){let n=[0,0,0],r=[];for(let r=1;r<=t;r++){let i=Math.sqrt(r/t)*.45+r/t*.55;for(let t=0;t<e;t++){let r=t/e*Math.PI*2;n.push(Math.cos(r)*i,Math.sin(r)*i,0)}}for(let t=0;t<e;t++)r.push(0,1+t,1+(t+1)%e);for(let n=1;n<t;n++)for(let t=0;t<e;t++){let i=(t+1)%e,[a,o]=[1+(n-1)*e+t,1+(n-1)*e+i],[s,c]=[a+e,o+e];r.push(a,s,c,a,c,o)}let i=new o;return i.setAttribute(`position`,new c(new Float32Array(n),3)),i.setIndex(r),i}var dc=6.5,el=.075,tl=10.4,nl=class{renderer;kit=`tower`;room=.86;scene=new p;angel={presence:0,voice:0,notches:0,binding:0};path={start:1.2,mouth:P.length,stair:-R.from-.35};mood={ambient:[0,0,0],haze:.004,far:140,look:{meterAim:.36,leastGain:.1,mostGain:.165,gloom:1.6,toe:.35,bloom:.09,noise:1.6,thick:4e-4}};day;wheels;place;apparition;dust;feather;pose=tn();floorInView=!0;resting=!1;constructor(e,t){this.renderer=e;let{gl:n,macro:r,largestPoint:i}=e,a=tt(t.fork(`hoops`));this.day=new ea(ei,a),this.feather=new v(n,y,{width:1024,height:1024});let[o]=this.feather.pictures;this.wheels=new oc(a,this.day,o,r,t.fork(`wheels`)),this.place=new oo(e,this.day,o,t.fork(`place`)),this.dust=new b(t.fork(`dust`),Math.min(i,160)),this.apparition=new rr(t.fork(`apparition`),a,{rest:new m(0,tl,L),sky:ei.rim+12,stair:new m(0,0,-this.path.stair)}),this.scene.add(this.place.group,this.wheels.group,this.dust.points)}get mirrored(){return this.floorInView}get soles(){return this.place.soles}prepare({time:e,torch:t,flash:n,actors:r},i){let{angel:a,pose:o}=this;this.apparition.at(e,a,i.position,o),i.getWorldDirection(rl);let s=1+dc*D(-.6,P.length-1.4,P.length+i.position.z),c=el*S.uTorch.value*T(ni(i.position,rl)),l=o.aperture*s/Math.cbrt(1+(s*c)**3);S.uTorch.value*=l,S.uFlash.value*=l,this.day.follow(o,l),this.wheels.follow(o,e,a.voice,i),this.place.live(e,D(.6,.95,a.presence),l);let u=Math.asin(Math.max(-1,Math.min(1,rl.y)))-i.fov*Math.PI/360*1.08;this.floorInView=u<-.01;let d=-i.position.z<P.length+1.5;this.dust.points.visible=d&&t+n>0,this.dust.points.visible&&this.dust.drift(i,e);let[f]=r;if(f){this.day.on(f.rig.group.position,S.uAmbient.value);let{sun:e}=o;S.uDay.value.set(e.x,e.y+.2,e.z-1.6,.33*this.day.uniforms.uSunLight.value.y)}else S.uDay.value.w=0}rest(){this.resting=!0;for(let e of[this.feather,...this.place.painted])e.rest()}async wake(){if(this.resting){this.resting=!1;for(let e of[this.feather,...this.place.painted])await e.paint(),await x(this.renderer.gl)}}dispose(){this.wheels.dispose(),this.place.dispose(),this.feather.dispose(),this.dust.points.geometry.dispose(),this.dust.points.material.dispose()}},rl=new m,il=async(e,{rng:t})=>new nl(e,t.fork(`tower`));export{il as make};