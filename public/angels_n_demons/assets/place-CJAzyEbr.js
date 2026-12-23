import{A as e,K as t,M as n,N as r,_n as i,a,i as o,k as s,nn as c,q as l,tn as u,vn as d,yn as f}from"./three.core-CX-HbF2M.js";import{t as p}from"./bake-AytC4jS0.js";import{a as m,c as h,l as g,n as _,o as v,r as y,t as b}from"./plumes-BdHEBTV9.js";import{t as x}from"./feather-tile.frag-DdHUWPx3.js";import{a as S,c as C,l as w,n as T,s as E}from"./surfaces-BuIKZL9T.js";import{c as D,i as O,l as k,n as A,o as j,s as M}from"./feather-mesh-C_Fpinar.js";import{i as ee,n as N,r as te}from"./sky-C2VjDmfe.js";import{t as ne}from"./sun-Dp0HllPN.js";import{t as re}from"./dust-DJ-GA3p8.js";import{n as ie,t as P}from"./ease-WNsE76jG.js";import{n as F,t as I}from"./masonry-BkNifW9-.js";import{t as ae}from"./foliage-LclP8SK4.js";import{C as oe,_ as L,b as R,d as se,f as ce,g as le,h as ue,m as z,n as de,o as et,t as tt,x as nt}from"./stretches-mIM2ggdC.js";import{i as rt,r as it}from"./light-CRVZG3fp.js";import{t as at}from"./quad-0J2MwVou.js";import{c as ot,i as st,l as ct,n as lt}from"./gothic-BCBSaMSz.js";import{n as ut,t as dt}from"./old-stair-Cs881cQf.js";import{n as en,r as tn}from"./wing--KCy8QOf.js";var B={half:.95,springs:1.42,high:2.37,length:7.6},V={left:-1.55,right:1.5,end:28.8},nn={start:1.4,mouth:8.6,stair:22.2},H={half:.74,from:-22.55,to:-26.4,steps:13,rise:.19,tread:.285,way:2.4,wayHigh:1.72},U={left:1.15,right:.56},rn=-.012,an=[[13.7,5.8],[14.35,3.05],[15.2,2.4],[16.1,1.3],[17.5,.66],[19.4,.34],[21.3,.64],[23,.32],[25,.7],[26.6,.36],[28,.16],[99,0]],on=[[8.75,1.04],[9.5,.4],[10.3,.16],[12.7,0],[13.6,.16],[15.9,0],[16.7,.14],[17.6,.34],[18.9,.66],[20,.33],[21.7,.88],[23.1,.35],[24.8,.62],[26.1,.3],[27.5,.46],[28.3,.14],[99,0]],sn={from:9.6,to:17.2},cn=(e,t)=>t<B.length||t>V.end?0:e.find(([e])=>t<e)[1],ln=e=>cn(an,e),un=e=>cn(on,e),dn=[[.1,14.9,1,2.5,.04],[-.7,11.2,.7,1.1,.03],[.75,18.4,.7,1.5,.034],[-.35,20.6,.9,1.1,.03],[.55,9.6,.5,.7,.022]];function er(e,t){let n=.008*Math.sin(t*1.9+e*1.3)+.006*Math.sin(t*.83-e*2.1+2);for(let[r,i,a,o,s]of dn)n-=s*Math.exp(-(((e-r)/a)**2)-((t-i)/o)**2);return n}function tr(e,t,n){let r=-n,{half:i,springs:a,length:o}=B,s=t<a?i-Math.abs(e):i-Math.hypot(e,t-a),c=Math.min(s,t-er(e,r),r,o+.9-r),l=(e,n)=>t<n?e:Math.hypot(Math.max(0,e<0?0:e),t-n),u=Math.min(t+.03,r-o+(t>9?9:0),l(e-V.left,ln(r)),l(V.right-e,un(r)));return Math.max(c,u)}var nr=[.47,.455,.43],W=(e,t=.13)=>L(e,t,nr),rr={tone:[.13,.12,.11],number:.2},ir={joint:.012,groove:.034,round:.026,cell:.3,rough:.013};function ar(e){let[t,n,r]=[new I,new I,new I],i=[];return sr(t,e.fork(`passage`)),cr(t,e.fork(`tower`)),lr(t,{side:-1,face:V.left,deep:U.left,high:ln,steps:an},e.fork(`left`)),lr(t,{side:1,face:V.right,deep:U.right,high:un,steps:on},e.fork(`right`)),ur(t,e.fork(`edge`)),dr(t,e.fork(`cornice`)),dt(t,H,e.fork(`stair`)),ei(t,e.fork(`break`)),ti(t,e.fork(`fallen`)),ni(n,e.fork(`walk`)),ri(r),ai(i,e.fork(`growing`)),{stone:t.finish((e,t,n)=>t<-.05&&Math.abs(e)<H.half+.05&&n<H.from+.05?ut(H,e,t,n):tr(e,t,n)),walk:n.finish(tr),shapes:r.finish(()=>1),growing:i,triangles:t.triangleCount+n.triangleCount+r.triangleCount}}function or(e){let{half:t,springs:n}=B,r=Math.PI*t;if(e<n)return{x:-t,y:e,nx:1,ny:0};if(e>n+r)return{x:t,y:2*n+r-e,nx:-1,ny:0};let i=(e-n)/t;return{x:-t*Math.cos(i),y:n+t*Math.sin(i),nx:Math.cos(i),ny:-Math.sin(i)}}function sr(e,t){let{half:n,springs:r,length:i}=B,a=2*r+Math.PI*n,o=R(t,2.1);e.sheet(4,26,rr,(e,t,n)=>{let{x:r,y:o,nx:s,ny:c}=or(a*t/26);[n.x,n.y,n.z]=[r-s*.09,o-c*.09,-(i*e)/4]});let s=-.05;for(let n of z(a+.1,.2,.34,t)){let r=-.02;for(let a of z(i+.02,.32,.86,t)){let[c,l,u]=[r,s,t.gauss()*.013];e.block(a,n,W(t,.1),ir,t,(e,t,n,r)=>{let a=c+e,{x:s,y:d,nx:f,ny:p}=or(l+t),m=n+u+.028*o(a,l+t)*k(0,.6,a)*k(i,i-.6,a);[r.x,r.y,r.z]=[s+f*m,d+p*m,-a]}),r+=a}s+=n}e.sheet(4,4,rr,(e,t,n)=>{[n.x,n.y,n.z]=[1.1*(1-e/2),2.6*t/4-.05,-.02]});for(let n=0;n<8;n++)for(let r=0;r<4;r++){let i=[t.range(.42,.66),t.range(.3,.4),t.range(.4,.6)];ce(e,i,nt([-.78+r*.52+t.gauss()*.06,.14+n*.31,-.18-t.range(0,.22)-.05*Math.max(0,5-n)],t.gauss()*.3,t.gauss()*.12,t.gauss()*.12),W(t),t,{breaks:3,small:!0})}}function cr(e,t){let{half:n,springs:r,length:i}=B,a=ct(i+.06),[o,s]=[-2.6,3.1],c=n+.34,[l,u]=[8.6,6.9],d=R(t,3),f=e=>e<r?c:Math.sqrt(Math.max(0,c*c-(e-r)**2)),p=0;for(let i of[...z(r,.26,.42,t),...z(Math.PI*n,.2,.27,t),...z(r,.26,.42,t)]){let[n,r]=[p,.02+t.gauss()*.008];e.block(i,.34,W(t,.09),{...ir,cell:.2},t,(e,t,i,o)=>{let{x:s,y:c,nx:l,ny:u}=or(n+e);[o.x,o.y,o.z]=a(s-l*t,c-u*t,i+r)}),p+=i}let m=Array.from({length:25},(e,t)=>{let n=Math.PI*(1-t/24);return t===0?[-c+.05,0]:t===24?[c-.05,0]:[Math.cos(n)*(c-.05),r+Math.sin(n)*(c-.05)]}),h=m.map(([,e],t)=>t<5?[o,e]:t>19?[s,e]:[D(o,s,(t-5)/14),u]);lt(e,a,m,h,{tone:[.2,.185,.16],number:.3},{rows:1,inN:-.045,outN:-.045});let g=-.05;for(let n of z(l,.28,.44,t)){let i=g+n/2<r+c?Math.max(f(g),f(g+n)):0;for(let[r,c]of i>.1?[[o,-i],[i,s]]:[[o,s]]){let o=r;for(let s of z(c-r,.42,1,t)){let[p,m,h]=[o,g,t.gauss()*.014];o+=s;let[_,v]=[i>.1&&r>0&&p===r,i>.1&&r<0&&o>c-.01];if(g>u-.3){if(l-g<.75+.7*d(p,3))continue;ce(e,[s*1.02,n*1.05,.55],nt(a(p+s/2,m+n/2,h-.26),Math.PI,0,t.gauss()*.012),W(t,.15),t,{breaks:3,worn:.1,small:!0})}else e.block(s,n,W(t),{...ir,cell:.5},t,(e,t,n,r)=>{let i=f(m+t)+.012;[r.x,r.y,r.z]=a(_?D(i,p+s,e/s):v?D(p,-i,e/s):p+e,m+t,n+h)})}}g+=n}}function lr(e,{side:t,face:n,deep:r,high:i,steps:a},o){let s=Math.max(...a.map(([,e])=>e)),c=(e,r,i)=>(a,o,s,c)=>{c.x=n-t*(s+i),c.y=r+o,c.z=t<0?-(e+a):-(e-a)},l=-.06;for(;l<s;){let a=o.range(.24,.37),s=l+a*.5,u=1/0,d=[];for(let e=B.length;e<=V.end+.05;e+=.05){let t=e<=V.end&&i(e)>s;t&&u===1/0&&(u=e),!t&&u<1/0&&(d.push([u,e]),u=1/0)}for(let[s,u]of d){let d=s>B.length+.1?s+o.range(-.18,.12):s-.02,f=u+o.range(-.2,.16);if(f-d<.25)continue;let p=d,m=z(f-d,.4,.92,o);m.forEach((u,d)=>{let[f,h]=[p,l];p+=u;let g=Math.min(i(f+.1),i(f+u/2),i(f+u-.1))>h+a*1.6,_=d===0&&s>B.length+.1||d===m.length-1;if(g&&!_){e.block(u,a,W(o),ir,o,c(t<0?f:f+u,h,o.gauss()*.014));return}let v=r>.8?2:1;for(let i=0;i<v;i++){let s=r/v,c=[n+t*(s*(i+.5))+o.gauss()*.012,h+a/2,-(f+u/2)];ce(e,[u*1.02,a*1.04,s*1.04],nt(c,Math.PI/2+o.gauss()*.02,o.gauss()*.014,o.gauss()*.014),W(o,.15),o,{breaks:_?4:3,worn:.13,rough:.8,small:i>0||!_})}});let[h,g]=[-(d+.12),-(f-.12)],_=[n+t*.05,n+t*(r-.05)],v=t=>e.sheet(1,1,rr,(e,n,r)=>[r.x,r.y,r.z]=t(e,n)),y=l+a*.86;v((e,n)=>[_[0],n?y:l-.06,t<0==(e===0)?h:g]),v((e,n)=>[_[+(t<0==(e===0))],y,n?g:h]),v((e,n)=>[_[+(t<0==(e===0))],n?l-.06:y,g]),v((e,n)=>[_[1],n?y:l-.06,t<0==(e===0)?g:h])}l+=a}}function ur(e,t){let n=sn.from;for(;n<sn.to;){let r=t.range(.46,.95),i=t.range(.42,.86),a=[V.right-.02+i/2,-.17+t.gauss()*.012,-(n+r/2)];ce(e,[r*1.03,.36,i],nt(a,Math.PI/2+t.gauss()*.03,t.gauss()*.02,t.gauss()*.02+.02),W(t),t,{breaks:4,worn:.1,rough:.7}),n+=r}}function dr(e,t){let n=11.45;for(let r of[.7,.62,.74]){for(let[i,a,o]of[[4.86,.13,.13],[5.01,.23,.17],[5.2,.33,.2]]){let s=V.left+a-.35,c=t.gauss()*.006;se(e,[[s,i,-n],[s,i+c,-(n+r/2)],[s,i+2*c,-(n+r-.012)]],[.7,o],[1,0,0],W(t,.08),{closed:!0,edge:.2})}n+=r}}function ei(e,t){let n=R(t,1.4);e.sheet(10,6,{tone:[.27,.25,.23],number:.4},(e,t,r)=>{let i=D(V.left-U.left,V.right+U.right,e/10),a=[.06,.12,.5,1.1,2.2,4,7][t];[r.x,r.y,r.z]=[i,-a,-(V.end-.9+.35*n(i*2,a*2)+.12*t+(t===0?-.6:0))]});for(let r=0;r<26;r++){let r=t.range(V.left-.7,V.right+.4),i=V.end-t.range(0,1.3)+.25*n(r*2,1),a=[t.range(.3,.7),t.range(.2,.34),t.range(.26,.5)];ce(e,a,nt([r,-.06-t.range(0,.35)*(i-V.end+1.3),-i],t.range(0,3),t.gauss()*.16,t.gauss()*.16),W(t),t,{breaks:5,worn:.12,small:!0})}}function ti(e,t){let n=(n,r,i,a)=>ce(e,i,nt([n,er(n,r)+i[1]*.42,-r],t.range(0,6.2),t.gauss()*.2,t.gauss()*.2),W(t,.16),t,{breaks:6,worn:.12,rough:.9,small:a});for(let e=0;e<26;e++){let e=t.chance(.62),r=e?13.6+8*t.next()**1.4:t.range(17,28),i=.09+.24*t.next()**2.4,a=e?V.left+.1+i*.6+t.range(0,.34):V.right-.08-i*.6-t.range(0,.2);r>22&&r<27||n(a,r,[i*t.range(1,1.7),i*t.range(.6,.9),i],i<.2)}for(let[e,t,r]of[[-1.12,15.1,.44],[-1.2,16.4,.34],[-1.06,18.2,.3],[1.2,17.9,.3]])n(e,t,[r*1.4,r*.8,r],!1)}function ni(e,t){let n=R(t,1.1),r={joint:.01,groove:.02,round:.026,dome:.004},i=-.05,a=[];for(;i<V.end-.3;)a.push(i),i+=t.range(.52,.94),Math.abs(i-B.length)<.36&&(i=B.length),Math.abs(i+H.from)<.36&&(i=-H.from-.2),Math.abs(i+H.to)<.36&&(i=-H.to+.2);let o=(e,t)=>a[t]+(t===0||Math.abs(a[t]-B.length)<.01?0:.022*n(e*3,a[t]));for(let n=0;n<a.length-1;n++){let i=(a[n]+a[n+1])/2,[s,c]=i<B.length?[-B.half-.05,B.half+.05]:[V.left-.08,V.right+.08],l=i>-H.from-.22&&i<-H.to+.22;for(let[a,u]of l?[[s,-H.half],[H.half,c]]:[[s,c]]){let s=[a];for(let e of z(u-a,.42,1.02,t))s.push(s[s.length-1]+e);let c=s.map((e,n)=>n===0||n===s.length-1?0:t.gauss()*.02);for(let a=0;a<s.length-1;a++){let[l,u]=[s[a],s[a+1]],[d,f]=[c[a],c[a+1]];if(i>V.end-1.5&&t.chance(.25+.4*(i-V.end+1.5)))continue;let p=[[l-d,o(l,n)],[(l+u)/2,o((l+u)/2,n)],[u-f,o(u,n)],[u+f,o(u,n+1)],[(l+u)/2,o((l+u)/2,n+1)],[l+d,o(l,n+1)]],m=(l+u)/2,h=(e,t)=>(er(m+e,i+t)-er(m-e,i-t))/(2*(e||t));le(e,p,r,{height:t.gauss()*.006,tiltX:h(.2,0)+t.gauss()*.008,tiltS:h(0,.2)+t.gauss()*.008},er,L(t,.15,[.5,.485,.46]))}}}}function ri(e){let t={tone:[.36,.34,.31],number:.5};for(let[n,r,i,a]of[[-1,an,V.left,U.left],[1,on,V.right,U.right]]){let o=B.length;for(let[s,c]of r){let r=Math.min(s,V.end);if(r<=o||c<=0)continue;let[l,u]=n<0?[o,r]:[r,o];e.sheet(2,2,t,(e,t,n)=>[n.x,n.y,n.z]=[i,c*t/2,-D(l,u,e/2)]),e.sheet(1,1,t,(e,t,r)=>[r.x,r.y,r.z]=[n<0==(e===0)?i-a*+(n<0):n<0?i:i+(e===0?0:a),c*t,-o]),o=r}}}var ii=[[.3,.29,.13],[.36,.31,.15],[.22,.25,.11],[.42,.34,.18]];function ai(e,t){let n=(n,r,i)=>{let a=t.pick(ii);for(let o=0;o<i;o++){let i=t.range(.75,1.2);e.push({kind:`grass`,root:[n[0]+t.gauss()*.04,n[1]-.01,n[2]+t.gauss()*.05],yaw:t.range(0,6.28),lift:t.range(1.05,1.5),bend:t.range(.2,.9),length:r*t.range(.7,1.2),width:r*t.range(.5,.8),loose:1,colour:[a[0]*i,a[1]*i,a[2]*i],open:.8})}};for(let e=0;e<46;e++){let e=t.chance(.55),r=t.range(B.length+.3,V.end-.6);if(r>22&&r<26.6&&t.chance(.6))continue;let i=e?V.left+t.range(.02,.12):V.right-t.range(.02,.12);n([i,er(i,r),-r],t.range(.1,.24),3+t.int(4))}for(let e=0;e<64;e++){let e=t.chance(.6),r=t.range(e?13.9:B.length+.4,V.end-.5),i=(e?ln:un)(r);i<.1||n([e?V.left-t.range(.1,U.left-.1):V.right+t.range(.1,U.right-.1),i-.07,-r],t.range(.14,.34),4+t.int(5))}for(let e=0;e<22;e++)n([V.right+t.range(.05,.6),-.03,-t.range(sn.from,sn.to)],t.range(.12,.3),4+t.int(5));for(let e=0;e<16;e++)n([t.range(V.left,V.right),-.05,-(V.end-t.range(.3,1.4))],t.range(.16,.34),4+t.int(5));for(let[n,r]of[[9.3,2.9],[10.8,1.7],[11.9,3.6],[13.4,2.4],[12.9,4.3],[13.6,1.4],[14.1,2.7]]){let i=4+t.int(4);for(let a=0;a<i;a++)e.push({kind:t.chance(.3)?`deadFern`:`fern`,root:[V.left+.01,r+t.gauss()*.02,-n+t.gauss()*.03],yaw:-Math.PI/2+t.range(-1.1,1.1),lift:t.range(.1,.8),bend:t.range(.9,1.7),length:t.range(.18,.36),width:t.range(.07,.12),loose:.8,colour:[.24,.3,.13],open:.7})}}var oi={built:0,wild:.5,lit:1},si=[1,.74,.56,.43,.33,.25,.19,.142,.104,.074,.05,.031,.016,.006],ci=[0,1.6,4.5,9,16,27,44,70,110];function li(e,{rim:t,high:n,deep:r,lean:i,rises:a,columns:o},s){let c=st(oe(t.map(([e,t])=>[e,0,t]),8).map(([e,,t])=>[e,t]),o),[l,u,d]=[ue(s,90),ue(s,26),ue(s,8)],f=Array.from({length:90},()=>s.next()),p=si.length+ci.length;e.sheet(o,p-1,{tone:[.5,.5,.5],number:s.next()},(e,t,s)=>{let[p,m]=[c[Math.max(0,e-1)],c[Math.min(o,e+1)]],h=Math.hypot(m[0]-p[0],m[1]-p[1])||1,[g,_]=[(m[1]-p[1])/h,-(m[0]-p[0])/h],[v,y]=c[e],b=e/o,x=n(b)+1.4*u(v,0,y);if(t<si.length){let e=si[t]*r,n=x-e,a=(e+3*u(v,n*.3,y)+200)/6.4,[o,c]=[Math.floor(a)%f.length,a-Math.floor(a)],p=2.6*f[o]*Math.min(1,c*5)*(1-.7*c),m=9*l(v,n*.35,y)+4.6*u(v*1.3,n*.22,y*1.3)+1.7*d(v,n*.4,y),h=e*i+(m+p)*k(0,r*.14,e);[s.x,s.y,s.z]=[v+g*h,n,-(y+_*h)]}else{let n=ci[t-si.length]*(.9+.2*f[e%f.length]),r=x+a(n,b)+.9*d(v-g*n,3,y-_*n)*k(0,6,n);[s.x,s.y,s.z]=[v-g*n,r,-(y-_*n)]}s.joint=oi.wild})}function ui(e,[t,n],[r,i],[a,o],s){let c=t=>e.sheet(1,1,s,(e,n,r)=>[r.x,r.y,r.z]=t(e,n));c((e,i)=>[e?n:t,i?o:a,-r]),c((e,n)=>[t,n?o:a,e?-r:-i]),c((e,t)=>[n,t?o:a,e?-i:-r]),c((e,a)=>[e?n:t,o,a?-i:-r])}function G(e,t,n,r,i,{teeth:a=1.5,tall:o=1.3,whole:s=.86}={}){let c=L(i,.1,[.47,.455,.43]);ui(e,t,n,r,c);let l=(t,n,l)=>{let u=Math.max(2,Math.round((n-t)/(a*1.9))),d=(n-t)/u;for(let f=0;f<=u;f++){if(f>0&&f<u&&!i.chance(s))continue;let p=t+f*d,[m,h]=[Math.max(t,p-a/2),Math.min(n,p+a/2)],[g,_]=l(m,h);ui(e,g,_,[r[1]-.05,r[1]+o*i.range(.72,1.08)],c)}};l(t[0],t[1],(e,t)=>[[e,t],[n[0],n[0]+.7]]),l(n[0],n[1],(e,n)=>[[t[0],t[0]+.7],[e,n]])}function di(e,t,n,r,[i,a]){e.sheet(1,1,{tone:[.5,.5,.5],number:.5},(e,o,s)=>{[s.x,s.y,s.z]=[t+(e-.5)*i,n+o*a,-r+.12],s.joint=oi.lit})}function ea(e,t){G(e,[30,35.4],[216,222],[-3,8],t,{teeth:1.2,tall:1}),G(e,[35.2,42.2],[218.5,220],[-1,5.9],t,{teeth:.9,tall:.5,whole:.3}),G(e,[41.8,45.4],[214,236],[0,17.4],t,{teeth:1.3,tall:1.5}),G(e,[45.2,59],[216,238],[0,15.4],t,{teeth:1.6,tall:1.6,whole:.8}),G(e,[57.4,74],[219,236],[0,29.4],t,{teeth:1.9,tall:1.9}),G(e,[74,98],[222,224],[3,13.6],t,{teeth:1.5,tall:1.2,whole:.7}),G(e,[97,104],[219,227],[4,21.5],t,{teeth:1.5,tall:1.5}),G(e,[66,71.5],[224,230],[29,34.2],t,{teeth:1.4,tall:1.2,whole:.6}),di(e,50.4,9.3,216,[.42,.8]),di(e,53.9,8.8,216,[.8,1.9]),di(e,56.2,8.9,216,[.8,1.9])}var ta=-3.6,na=e=>28.6+22*k(2,44,-e)-16*k(48,90,-e);function ra(e,{face:t,long:n,high:r,thick:i,windows:a},o){let s=L(o,.08,[.44,.425,.4]),c=(n,r,a,o)=>{let c=Math.max(1,Math.round((r-n)/.8));e.sheet(c,2,s,(e,i,s)=>{let l=D(n,r,e/c);[s.x,s.y,s.z]=t(l,D(a(l),o(l),i/2),0)}),e.sheet(c,1,s,(e,a,s)=>{let l=D(n,r,e/c);[s.x,s.y,s.z]=t(l,o(l),a?-i:0)})},l=()=>-4.1,u=0;for(let{at:n,half:o,foot:d,spring:f,rise:p}of a){c(u,n-o,l,r),c(n-o,n+o,l,()=>d);let a=ot(o,d,f,p,{jambs:3,arcs:5,middle:n}),m=a.some(([e,t])=>t>r(e)-.3),h=a.map(([e,t])=>[e,Math.min(t,r(e))]);lt(e,t,h.map(([e,t])=>[e,t]),h,s,{inN:-i,outN:0}),m||lt(e,t,h,h.map(([e])=>[e,r(e)]),s),u=n+o}c(u,n,l,r)}function ia(e,t){let[n,r]=[ue(t,17),ue(t,4.2)],i=-V.left+1.1;e.sheet(24,30,{tone:[.5,.5,.5],number:.3},(e,t,a)=>{let o=-i-86*(1-e/24)**1.5,s=D(-46,na(o),t/30);a.x=o,a.z=-s,a.y=ta+.7*n(o,0,s)+.28*r(o,0,s)+1.7*Math.exp(-((-o-i)/3.4))-1.8*k(na(o)-7,na(o),s),a.joint=oi.wild});let a=R(t,9),o=(e,t)=>n=>Math.max(-3.2,e+t*a(n,e)+.35*a(n*5,7));ra(e,{face:(e,t,n)=>[-33+e,t,-31+n],long:17,thick:1.3,high:e=>Math.min(o(9.4,.7)(e),14.6-1.05*Math.abs(e-8)+.3*a(e*4,1),-1.1+2.6*(17-e)+a(e*3,2)),windows:[{at:4.9,half:1.25,foot:.6,spring:5,rise:2.2},{at:10.6,half:1.25,foot:.6,spring:5,rise:2.2}]},t),ra(e,{face:(e,t,n)=>[-33+n,t,-5-e],long:26,thick:1.3,high:e=>D(o(1.6,1.5)(e),o(8.2,1)(e),k(6,23,e)),windows:[5,10.4,15.8,21.2].map(e=>({at:e,half:1.1,foot:.4,spring:3.6,rise:1.9}))},t),ra(e,{face:(e,t,n)=>[-15.5+n,t,-13-e],long:13,thick:1.2,high:e=>o(-.6,1.3)(e)-.12*Math.abs(e-6),windows:[]},t)}var aa=110;function oa(e){let t=new I;return li(t,{rim:[[2,560],[30,470],[16,390],[32,310],[21,246],[23,207],[44,196],[92,188],[150,158],[205,100],[238,20],[246,-70],[232,-170]],high:e=>D(-9,1.5,k(.1,.42,e))-5.5*k(.08,0,Math.abs(e-.372))+7*k(.5,1,e),rises:(e,t)=>e*D(.1,.055,t)+(e>0?2.4*k(0,10,e):0),deep:aa,lean:.17,columns:150},e.fork(`right`)),li(t,{rim:[[-30,700],[-86,600],[-66,510],[-98,440],[-84,392],[-128,356],[-196,330],[-276,276],[-338,180],[-366,60],[-356,-60]],high:e=>D(-14,-6,k(.1,.45,e))+9*k(.5,1,e),rises:e=>.15*e,deep:aa,lean:.72,columns:104},e.fork(`left`)),ea(t,e.fork(`castle`)),ia(t,e.fork(`yard`)),{land:t.finish(()=>2),triangles:t.triangleCount}}var sa=`// What a thousand years of rain have left on old stone: black where it soaks, moss in every
// joint and on every ledge, pale lichen on whatever looks at the sky.
uniform vec4 uGrown;      // how much moss, how much lichen, how wet all of it is, how pale the lichen is

struct Grown {
  vec3 albedo;
  float moss;
  float lichen;
  float wet;
};

vec3 number3(vec2 p) {
  return fract(sin(vec3(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)), dot(p, vec2(419.2, 371.9)))) * 43758.5453);
}

// Rosettes with lobed edges, one here and there in squares of \`size\` metres: how much of one is here, and how near its middle.
vec2 rosette(vec2 at, float size, float many, float ragged) {
  vec2 cell = floor(at / size);
  vec3 own = number3(cell);
  vec2 off = fract(at / size) - 0.5 - (own.xy - 0.5) * 0.42;
  float wide = mix(0.09, 0.30, own.z * own.z), r = length(off * vec2(1.0, 0.8 + 0.5 * own.x)) + ragged;
  float there = step(number3(cell + 17.0).x, many);
  return vec2(smoothstep(wide, wide - 0.030, r) * there, clamp(1.0 - r / wide, 0.0, 1.0));
}

// \`at\`: metres on the face; \`up\`: how much it looks at the sky; \`joint\`: 1 at the bottom of one; \`walked\`: how much feet have kept it bare.
Grown grownOver(vec3 stone, vec2 at, float up, float height, float joint, float walked) {
  vec4 slow = texture(tMacro, at * 0.12), quick = texture(tMacro, at * 0.47 + 0.3), fine = texture(tMacro, at * 2.3 + 0.7), finer = texture(tMacro, at * 7.1 + 0.2);
  Grown g;
  float black = smoothstep(0.30, 0.72, slow.g * 0.55 + quick.a * 0.45);
  g.albedo = stone * mix(1.0, 0.40, black) * (0.62 + 0.76 * slow.a) * (0.80 + 0.40 * fine.a);

  g.moss = smoothstep(0.50, 0.68, slow.r * 0.42 + quick.b * 0.36 + 0.22 * max(up, 0.0) + 0.17 * joint + 0.40 * (0.60 - height) - 0.20 * walked) * uGrown.x;
  vec3 green = mix(vec3(0.034, 0.033, 0.012), vec3(0.088, 0.068, 0.024), fine.b) * (0.45 + 0.7 * fine.r + 0.5 * finer.r);
  g.albedo = mix(g.albedo, green, g.moss);

  // It likes the light and hates moss, and where there is one there are many.
  float likes = uGrown.y * smoothstep(0.40, 0.66, quick.g * 0.6 + slow.b * 0.4 + 0.12 * up) * mix(0.4, 1.0, smoothstep(-0.1, 0.8, up)) * (1.0 - 0.7 * walked);
  float ragged = 0.85 * (fine.g - 0.5) + 0.55 * (finer.b - 0.5);
  vec2 one = rosette(at, 0.31, likes, ragged), two = rosette(at + 0.37, 0.13, likes, ragged * 1.2), three = rosette(at + 0.71, 0.052, 0.8 * likes, ragged);
  float ring = 0.72 + 0.28 * smoothstep(0.75, 0.25, one.y);          // the old ones are hollow in the middle
  g.lichen = clamp(max(one.x * ring, max(two.x * 0.9, three.x * 0.7)) * (0.55 + 0.9 * finer.g), 0.0, 1.0) * (1.0 - g.moss) * (1.0 - 0.8 * smoothstep(0.3, 0.8, joint));
  vec3 pale = mix(vec3(0.30, 0.305, 0.30), vec3(0.23, 0.175, 0.075), step(0.88, number3(floor(at / 0.31) + 5.0).y));
  g.albedo = mix(g.albedo, pale * uGrown.w * (0.70 + 0.55 * fine.b), g.lichen);

  g.wet = uGrown.z * (1.0 - g.moss) * (1.0 - 0.7 * g.lichen);
  return g;
}
`,ca=`// Everything beyond the wall: rock, the grass on it, the other castle, the ruins of this one.
// It is far away and half lost in the mist.
#include "seen"
#include "stone"
#define TAP(uv) texture(tClouds, uv)
#include "mist"
uniform vec3 uWindow;     // the fire behind the windows over there
layout(location = 0) out vec4 outColor;

float number2(vec2 n) { return fract(sin(dot(n, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec4 tint = clamp(vTint, 0.0, 1.0);
  vec3 N = normalize(vNormal), toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d;
  vec3 color;
  if (vStone.y > 0.75) {
    // Two panes wide and three high, and someone goes past now and then.
    color = uWindow;
  } else {
    Skin skin = laidFromThreeSides(vPos, N);
    vec2 along = vec2(vPos.x + vPos.z, vPos.y);
    vec4 slow = texture(tMacro, mix(along, vPos.xz, smoothstep(0.35, 0.75, N.y)) * vec2(0.011, 0.0052) + 0.21), quick = texture(tMacro, vPos.xz * 0.043 + vPos.y * 0.031);
    vec3 albedo;
    if (vStone.y > 0.25) {
      // Bare rock, black where water runs down it; grass wherever something can hold on.
      vec3 rock = mix(vec3(0.030, 0.029, 0.028), vec3(0.125, 0.121, 0.117), smoothstep(0.34, 0.72, skin.height * 0.55 + slow.g * 0.45)) * (0.4 + 1.1 * slow.r);
      // Upright cracks, layers across them, and long wet streaks: that is what one still sees from here.
      float side = along.x;
      float crack = texture(tMacro, vec2(side * 0.034, vPos.y * 0.0062) + 0.17).g * 0.6 + texture(tMacro, vec2(side * 0.093, vPos.y * 0.021)).r * 0.4;
      float layer = texture(tMacro, vec2(side * 0.006, vPos.y * 0.075 + 0.6 * slow.b)).r;
      rock *= mix(1.25, 0.46, smoothstep(0.38, 0.64, crack)) * (0.62 + 0.76 * smoothstep(0.30, 0.68, layer));
      float flat_ = mix(N.y, skin.normal.y, 0.35);
      float grown = smoothstep(0.30, 0.62, flat_ + 0.55 * (quick.r - 0.5) + 0.3 * (skin.height - 0.5));
      vec3 grass = mix(vec3(0.024, 0.021, 0.012), vec3(0.062, 0.048, 0.027), smoothstep(0.35, 0.65, quick.b * 0.6 + skin.height * 0.4));
      albedo = mix(rock, grass, grown);
      skin.normal = normalize(mix(skin.normal, N, 0.5 * grown));
    } else {
      // Courses of blocks, as far as one can tell from here.
      float row = floor(vPos.y / 0.46);
      float block = along.x / 0.92 + number2(vec2(row, 4.7));
      float own = number2(vec2(floor(block), row));
      vec2 edge = vec2(0.5) - abs(vec2(fract(block), fract(vPos.y / 0.46)) - 0.5);
      float seam = fwidth(along.x) + fwidth(vPos.y);
      float joint = (1.0 - smoothstep(0.02, 0.05 + seam, min(edge.x * 0.92, edge.y * 0.46))) * smoothstep(0.30, 0.05, seam);
      albedo = vec3(0.066, 0.064, 0.060) * tint.rgb * 2.0 * (0.72 + 0.40 * own) * (0.70 + 0.45 * skin.height) * (1.0 - 0.6 * joint);
      // Rain has run down it in long streaks.
      vec4 runs = texture(tMacro, vec2(along.x * 0.09, along.y * 0.016) + 0.6);
      albedo *= mix(1.0, 0.42, smoothstep(0.44, 0.70, runs.g * 0.6 + slow.a * 0.4));
      albedo = mix(albedo, vec3(0.022, 0.023, 0.012), smoothstep(0.55, 0.75, quick.g + 0.35 * N.y));
    }
    color = albedo * dayOn(vPos, skin.normal, tint.a * skin.open);
  }
  outColor = vec4(mix(color, mistAt(-V), mistTo(vPos)), d);
}
`,la=`// The mist in the gorge: what it looks like in every direction, and how much of it lies between
// the lens and a place. TAP asks the picture of the clouds: whoever includes this says how.
uniform sampler2D tClouds;
uniform vec3 uFoot;       // the air just over the edge of the world
uniform float uDrift;     // how far the banks of mist have drifted, in pictures

// It is palest just over the horizon, and the deeper one looks the less light has come down.
// Whole banks of it drift through the depth.
vec3 mistAt(vec3 ray) {
  float t = ray.y / max(length(ray.xz), 1e-3);
  float light = 0.64 * exp(min(t, 0.0) * 3.3) + 0.36 * smoothstep(-0.03, 0.07, t);
  if (t < 0.0) light *= 1.0 + 0.9 * (TAP(vec2(atan(ray.x, -ray.z) * 0.9 + uDrift * 2.0, t * 1.9)).r - 0.5) * smoothstep(0.0, -0.08, t);
  return uFoot * mix(vec3(0.95, 1.0, 1.0), vec3(1.0), smoothstep(-0.02, 0.06, t)) * light;
}

float mistTo(vec3 P) {
  float d = distance(P, cameraPosition);
  float banks = TAP(vec2(P.x + 0.4 * P.z, P.y * 2.6) * 0.0036 + vec2(uDrift, 0.0)).r * 0.65 + TAP(vec2(P.x - 0.3 * P.z, P.y * 2.2) * 0.011 + vec2(uDrift * 1.7, 0.3)).a * 0.35;
  // Hardly any on this side of the gorge; beyond it nothing is left after half a mile.
  float thick = d / 300.0;
  // Nobody has ever seen the bottom.
  return max(1.0 - exp(-thick * thick * thick * (0.25 + 1.5 * banks) * (1.0 + 1.6 * smoothstep(-6.0, -80.0, P.y))), smoothstep(-38.0, -92.0, P.y));
}
`,ua=`// What keeps the sky from the wall: the storey that still stands on the left, and he himself
// when he comes down over somebody. And the lamp at the foot of the stair, which lights only that.
uniform vec4 uRoof;       // the middle of what hangs over the path, and how wide that is (0: nothing)
uniform vec4 uPit;        // the stair: half its width, z of its near and far edge; 1: there is a light at its foot

vec3 skyPast(vec3 P) {
  vec3 free = vec3(1.0);
  float beside = smoothstep(16.4, 12.8, -P.z) * smoothstep(3.4, 0.2, P.x + 1.55) * smoothstep(5.6, 1.4, P.y);
  free.x -= 0.62 * beside;
  if (uRoof.w > 0.0) {
    vec3 to = uRoof.xyz - P;
    for (int i = 0; i < 3; i++) {
      float on = dot(to, uPatch[i]);
      free[i] *= 1.0 - 0.8 * smoothstep(1.5, 0.5, length(to - uPatch[i] * on) / uRoof.w) * smoothstep(-0.6, 1.6, on);
    }
  }
  return free;
}

float sunPast(vec3 P) {
  if (uPit.w < 0.5) return 1.0;
  float inside = smoothstep(uPit.x + 0.30, uPit.x, abs(P.x)) * smoothstep(uPit.y + 0.5, uPit.y - 0.1, P.z);
  return inside * smoothstep(0.5, -0.1, P.y);
}
`,da=`// The whole sky, and under it the depth of the gorge.
#define TAP(uv) texture(tClouds, uv)
#include "storm"
in vec3 vRay;
uniform vec4 uAir;        // what the lens makes of the very last light: added to all of it; -
layout(location = 0) out vec4 outColor;

void main() {
  vec3 ray = normalize(vRay);
  vec3 sky = stormAt(ray);
  // Two ridges far beyond the gorge, hardly darker than the air before them.
  float turn = atan(ray.x, -ray.z), steep = ray.y / max(length(ray.xz), 1e-3);
  float far = 0.012 + 0.060 * (TAP(vec2(turn * 0.37, 0.31)).r - 0.5) + 0.010 * (TAP(vec2(turn * 2.3, 0.77)).a - 0.5);
  float near = -0.026 + 0.075 * (TAP(vec2(turn * 0.61 + 0.4, 0.13)).r - 0.5) + 0.016 * (TAP(vec2(turn * 3.1, 0.52)).a - 0.5);
  sky *= 1.0 - 0.13 * smoothstep(far + 0.003, far - 0.005, steep) * smoothstep(far - 0.10, far, steep);
  sky *= 1.0 - 0.17 * smoothstep(near + 0.003, near - 0.006, steep) * smoothstep(near - 0.13, near, steep);
  outColor = vec4(sky + uAir.rgb, 90.0);
}
`,eo=`// The storm: one great wheel of cloud that turns slowly round one point. The sky asks for it,
// and so do the wings that are lost in it.
#include "mist"
uniform vec4 uWheel;      // the point it turns round (a way one metre long), and how far it has turned
uniform vec3 uHeavy;      // where the cloud is thick
uniform vec3 uThin;       // where it is thin
uniform vec3 uGap;        // where hardly any is left
uniform vec4 uFlare;      // light deep inside it: where (xy, the tangent of half the angle from the middle), how wide, how strong
uniform vec4 uEmber;      // his own light on the cloud behind him, and how far it reaches (the same way)

vec3 stormAt(vec3 ray) {
  vec3 side = normalize(vec3(-uWheel.z, 0.0, uWheel.x)), up = cross(side, uWheel.xyz);
  vec2 p = vec2(dot(ray, side), dot(ray, up)) / (1.02 + dot(ray, uWheel.xyz));
  float r = length(p);
  // It is wound up toward its middle.
  float turn = uWheel.w - 0.62 * log(r + 0.20);
  float c = cos(turn), s = sin(turn);
  vec2 q = vec2(p.x * c + p.y * s, p.y * c - p.x * s), above = vec2(s, c);
  // Great heaps, smaller ones on them, and torn pieces that hang before them.
  vec4 vast = TAP(q * 0.58 + 0.37), large = TAP(q * 1.35 + 0.11), small = TAP(q * 3.3 + 0.61);
  vec2 swell = (vast.gb - 0.5) * 1.1 + (large.gb - 0.5) * 0.9 + (small.gb - 0.5) * 0.35;
  float thick = clamp(0.5 + (vast.r - 0.5) * 1.75 + (large.r - 0.5) * 0.95 + (small.r - 0.5) * 0.28, 0.0, 1.0);
  float torn = smoothstep(0.50, 0.78, large.a * 0.62 + small.a * 0.38) * smoothstep(0.30, 0.62, vast.a);
  thick = min(1.0, thick + 0.30 * torn);
  // Every heap is paler on the side from which the light comes.
  float lit = dot(swell, above);
  vec3 cloud = mix(uThin, uHeavy, smoothstep(0.34, 0.86, thick + 0.55 * lit));
  cloud = mix(cloud, uGap, 0.90 * smoothstep(0.52, 0.24, thick + 0.16 * lit));
  if (uFlare.w > 0.0) {
    vec2 off = p - uFlare.xy;
    cloud += (uGap + 0.4 * uThin) * (uFlare.w * exp(-dot(off, off) / (uFlare.z * uFlare.z)) * (1.25 - thick) * (1.0 - 0.8 * lit));
  }
  cloud += uEmber.rgb * (exp(-r * r / (uEmber.w * uEmber.w)) * (1.15 - 0.8 * thick));
  // Toward the edge of the world it is lost in its own rain.
  return mix(mistAt(ray), cloud, smoothstep(-0.02, 0.26, ray.y + 0.10 * (vast.a - 0.5)));
}
`,to=`// His wings are lost in the storm: whatever is far from his middle, and what is far back before
// anything else. What one sees there is the storm itself.
#define TAP(uv) textureLod(tClouds, uv, 2.5)
#include "storm"
uniform vec4 uKnot;       // his middle, and how large he is
uniform vec4 uLost;       // metres from the middle where that begins and where nothing is left; how much more a metre back counts; how much of all this there is
uniform vec2 uBank;       // the cloud he comes out of: metres away where it begins, and where nothing is seen any more

float veiled(vec3 P) {
  vec3 from = (P - uKnot.xyz) / uKnot.w;
  vec2 at = from.xy * 0.034 + vec2(uDrift * 3.0, 0.0);
  float drift = TAP(at).r * 0.6 + TAP(at * 2.7 + 0.4).a * 0.4 - 0.5;
  float far = length(from.xy) + uLost.z * max(0.0, -from.z - 0.6) + 11.0 * drift;
  // A breath of it lies before all of him.
  float lost = 1.0 - (1.0 - smoothstep(uLost.x, uLost.y, far) * uLost.w) * (1.0 - (0.20 + 0.20 * drift) * uLost.w);
  return max(lost, smoothstep(uBank.x, uBank.y, -P.z + 22.0 * drift));
}

vec3 inStorm(vec3 P, float lost) {
  return lost < 0.004 ? vec3(0.0) : stormAt(normalize(P - cameraPosition));
}
#define uVeil inStorm(P, lost)
`,no=`// The top of the wall, where one walks: worn flags, moss in their joints, and rain in every
// hollow. The water shows the storm and the wings, and his light broken up in it.
#include "seen"
#include "stone"
#include "wet"
#include "grown"
uniform float uTime;
uniform vec3 uMortar;
uniform vec4 uWater;       // the height it stands at; metres the relief of a flag stands for; how far off what it mirrors is; how strongly it does
uniform vec4 uSoles[8];    // where something stands: xz, radius, how firmly
uniform vec4 uKnot;        // his middle, and how large he is
layout(location = 0) out vec4 outColor;

// His light is left out of the picture from below. In the water it is a glow with a hot middle.
vec3 knotInWater(vec3 bounced) {
  vec3 to = uKnot.xyz - vPos;
  float along = dot(bounced, to);
  if (along <= 0.0) return vec3(0.0);
  float beside = length(to - bounced * along) / uKnot.w;
  return uSunLight * uKnot.w * uKnot.w * (0.028 * exp(-beside * beside * 0.10) + 0.065 * exp(-beside * beside * 0.7));
}

void main() {
  vec4 tint = clamp(vTint, 0.0, 1.0);
  vec3 N = normalize(vNormal), toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d;
  vec2 p = vPos.xz;
  Skin skin = laidFromAbove(vPos, N);
  addMortar(skin, uMortar);
  bool within = inPassage(vPos);
  vec4 mid = texture(tMacro, p * 0.21 + 0.4);
  // Feet have kept the middle bare, and worn it down.
  float walked = smoothstep(1.05, 0.30, abs(p.x) + 0.5 * (mid.a - 0.5)) * (1.0 - 0.5 * smoothstep(20.0, 27.0, -p.y));
  Grown g = grownOver(skin.color * tint.rgb * 2.0, p, within ? 0.2 : N.y, skin.height, vStone.y, walked);
  vec3 albedo = g.albedo;

  // Joints are full of what has been washed into them.
  float depth = uWater.x - (vPos.y + (skin.height - 0.6) * uWater.y) - 0.13 * g.moss * uWater.y - vStone.y * (0.012 + 0.05 * smoothstep(0.34, 0.60, texture(tMacro, p * 1.7).g));
  float water = smoothstep(-0.0006, 0.0022, depth);
  float damp = max(smoothstep(-0.016, 0.0, depth), (0.45 + 0.40 * smoothstep(0.36, 0.62, mid.g)) * (1.0 - 0.6 * g.moss) * (1.0 - 0.6 * g.lichen));
  float open = tint.a * skin.open;
  for (int i = 0; i < 8; i++) {
    if (uSoles[i].w <= 0.0) continue;
    vec2 to = p - uSoles[i].xy;
    float r2 = dot(to, to) / (uSoles[i].z * uSoles[i].z), cover = uSoles[i].w * (0.72 * exp(-r2 * 1.6) + 0.30 * exp(-r2 * 0.16));
    open *= 1.0 - cover;
    albedo *= 1.0 - 0.55 * cover;
  }
  albedo *= mix(1.0, 0.46, damp);

  vec3 lies = normalize(mix(skin.normal, N, water));
  vec3 color = albedo * dayAcross(vPos, lies, open) * mix(1.0, 0.55, water);
  if (uTorch + uFlash > 0.0 && d < 18.0) color += byPhone(vPos, skin.normal, V, albedo, mix(skin.rough, 0.25, damp), 0.04, open);

  // The wind goes over it.
  vec2 swell = (texture(tMacro, p * 0.9 + uTime * vec2(0.017, 0.011)).rg - 0.5) * 0.012;
  if (water > 0.0) swell += (texture(tMacro, p * 3.1 + uTime * vec2(-0.05, 0.08)).rg - 0.5) * 0.016 + drops(p, uTime, 2.4);
  vec3 mirrorN = normalize(mix(normalize(N + (skin.normal - N) * 0.45), normalize(vec3(swell.x, 1.0, swell.y)), water));
  vec3 bounced = reflect(-V, mirrorN);
  float shines = mix(damp * 0.46 * open, 1.0, water) * uWater.w * mirrors(mirrorN, V);
  vec3 image = imageAt(vPos, bounced, uWater.z, mix(4.4, 0.6, water));
  if (uSunLight.g > 0.0 && !within) image += knotInWater(bounced) * mix(0.6, 1.0, water);
  outColor = throughDay(color + image * min(shines, 0.9), d, vPos);
}
`,ro=`// The old stones of the wall.
#include "seen"
#include "stone"
#include "grown"
uniform vec3 uMortar;
layout(location = 0) out vec4 outColor;

void main() {
  // At the rim of something thinner than a pixel the chip guesses from beside it, and far too much or less than nothing.
  vec4 tint = clamp(vTint, 0.0, 1.0);
  vec3 N = normalize(vNormal), toEye = cameraPosition - vPos;
  float d = length(toEye);
  Skin skin = laidFromThreeSides(vPos, N);
  addMortar(skin, uMortar);
  vec2 at = abs(N.y) > 0.62 ? vPos.xz : vec2(vPos.x + vPos.z, vPos.y);
  Grown g = grownOver(skin.color * tint.rgb * 2.0, at + vPos.y * 0.21, N.y, skin.height, vStone.y, 0.0);
  float rough = mix(skin.rough, 0.30, g.wet * 0.8);
  vec3 normal = normalize(mix(skin.normal, N, 0.55 * g.moss));
  outColor = throughAir(shade(vPos, normal, toEye / d, g.albedo * mix(1.0, 0.62, g.wet), rough, 0.04, tint.a * skin.open), d);
}
`,io=[`brow`,`crest`,`high`,`right`,`low`,`down`,`dark`,`small`,`core`],ao=e=>io.indexOf(e),K=io.slice(0,8),oo=[0,.06,-1],q=(e,t=oo)=>e.map(e=>[...e,...t]),J={brow:{lead:1,chord:2.8,thick:.4,flight:[2.5,4],broad:[.8,.95],sweep:[1.22,.3],rest:q([[-.6,1.7,1],[-2.7,3.7,2.7],[-5.2,5,3.6],[-8,6.2,3.4],[-10.6,7.3,2.8]],[0,.12,-1]),fist:[3.9,.5],order:.12,sky:[[.95,.72,.5],[1.25,1.1,.9]]},crest:{lead:1,chord:2.9,thick:.4,flight:[3.2,4.8],broad:[.95,1.1],sweep:[1.3,.34],rest:q([[-2.1,2.8,-1],[-4,5.6,-1.6],[-5.3,8.4,-2.2],[-6.4,11.2,-2.8],[-7.1,13.4,-3.4]]),fist:[3.5,-1.3],order:.62,sky:[[.6,.5,.4],[1.05,1,.9]]},high:{lead:-1,chord:3,thick:.42,flight:[3.4,5.9],broad:[1,1.25],sweep:[1.22,.22],rest:q([[.7,2.7,-.4],[.2,5.7,-.8],[.8,8.4,-1.4],[2.5,10.6,-2],[5,12.7,-2.8]]),fist:[3.6,1],order:0,sky:[[.72,.85,.45],[1.1,1.1,.9]]},right:{lead:-1,chord:2.7,thick:.38,flight:[2.7,4.6],broad:[.8,.95],sweep:[1.18,.24],rest:q([[1,1,.8],[2.7,2,1.7],[4.5,2.6,2.2],[7.3,2.4,2.2],[10.5,2.4,1.8]],[0,.1,-1]),fist:[3.75,-.4],order:.24,sky:[[.8,.88,.4],[1.2,1.2,.9]]},low:{lead:-1,chord:2.6,thick:.34,flight:[2.6,4.4],broad:[.85,1],sweep:[1.2,.3],rest:q([[1.7,-2,-1.2],[3.5,-2.1,-1.8],[5,-2.7,-2.4],[6.4,-4,-3],[7.5,-6.1,-3.4]]),fist:[3.4,.6],order:.86,sky:[[.4,.55,.25],[.95,1,.8]]},down:{lead:-1,chord:2.9,thick:.4,flight:[2.7,4.3],broad:[.85,.95],sweep:[1.24,.22],rest:q([[-1.7,-1.5,.7],[-1.1,-3.8,2.4],[-.1,-5.9,3.2],[1.6,-8.6,2.6],[3.5,-10.8,1.6]],[.05,-.05,-1]),fist:[4,-.7],order:.38,sky:[[.95,.82,.2],[1.2,1.15,.7]]},dark:{lead:1,chord:2.7,thick:.36,flight:[3,4.4],broad:[.95,1],sweep:[1.26,.28],rest:q([[-3.3,-1.1,.4],[-4.5,-3.1,.2],[-5.9,-5.1,-.2],[-7.5,-6.5,-.6],[-8.6,-7.8,-1]]),fist:[3.65,.9],order:.74,sky:[[.55,.32,.2],[.95,.85,.7]]},small:{lead:1,chord:1.9,thick:.26,flight:[2,3],broad:[.6,.7],sweep:[1.22,.3],rest:q([[-3.2,-.6,-.6],[-5,0,-1],[-6.8,.4,-1.4],[-8.4,.1,-1.6],[-9.8,-.8,-1.8]]),fist:[3.3,-.2],order:1,sky:[[.75,.4,.3],[1.2,1.05,.8]]}};function so({rest:e,fist:[t,n]}){let[r,i]=e[1],a=Math.atan2(i,r),[o,s]=[Math.cos(a),Math.sin(a)];return Array.from({length:e.length},(r,i)=>{let a=D(1.62,-.72,i/(e.length-1)),[c,l]=[Math.sin(a),Math.cos(a)],u=(n+.5)/t,[d,f,p]=[o*c-s*u,s*c+o*u,l],m=Math.hypot(d,f,p);return[d/m*t,f/m*t,p/m*t-.4,d,f,p]})}function co({rest:e}){let[t,n]=e[1],r=Math.hypot(t,n);return e.map(([,,i],a)=>{let o=a/(e.length-1),s=2.6+4.2*o*o;return[t/r*s,n/r*s,i*(1-o)+1.2+7.5*o,t/r,n/r,-.45]})}var lo=Object.fromEntries(K.map(e=>[e,so(J[e])])),uo=Object.fromEntries(K.map(e=>[e,co(J[e])])),es=Math.PI/180,ts=(e,t,n,r)=>Array.from({length:5},(i,a)=>{let o=a/4,s=D(e,t,o)*es,c=D(r[0],r[1],o);return[Math.sin(s)*c,D(n[0],n[1],k(0,1,o)),Math.cos(s)*c-.1,Math.sin(s),.12,Math.cos(s)]}),ns=(e,t,n)=>Array.from({length:5},(r,i)=>{let a=i/4,o=D(-52,n,a)*es;return[D(e[0],e[1],a),1.7+Math.cos(o)*(t+.5),Math.sin(o)*t,Math.sign(e[0])*.18,Math.cos(o),Math.sin(o)]}),Y=(e,t,n)=>Array.from({length:5},(r,i)=>{let a=i/4;return[e*(.7+t*a),3.4+n*a-.8*a*a,-3-1.4*Math.sin(a*Math.PI)+.6*a,e*.25,.2,-1]}),rs=(e,t,n)=>Array.from({length:5},(r,i)=>{let a=i/4;return[e*D(1.2,n,k(0,.6,a)),D(t[0],t[1],k(0,1,a)),-2.9+5.4*a,e,.25,.1]}),is={brow:{over:Y(-1,3.6,2.6),beside:rs(-1,[4,3.2],3),round:ts(-158,16,[3.3,2.55],[1.9,2.25])},crest:{over:Y(-1,1.9,3.9),beside:ns([-.7,-2.2],2.7,20),round:ns([-.75,-.35],2.2,62)},high:{over:Y(1,1.6,4.2),beside:ns([.7,2.3],2.8,22),round:ns([.75,.4],2.35,70)},right:{over:Y(1,3.7,2.4),beside:rs(1,[3.9,3.1],3.1),round:ts(156,-14,[3.1,2.2],[1.95,2.4])},low:{over:Y(1,3.3,.9),beside:rs(1,[2.6,1.7],2.9),round:ts(152,4,[2.2,1.35],[1.8,2.1])},down:{over:Y(1,2.6,-.3),beside:rs(1,[1.6,.8],2.7),round:ts(150,-20,[1.3,.72],[1.75,2.3])},dark:{over:Y(-1,3.4,1),beside:rs(-1,[2.6,1.8],2.9),round:ts(-152,20,[2.3,1.62],[1.8,2.15])},small:{over:Y(-1,2.7,-.4),beside:rs(-1,[1.5,.8],2.6),round:ts(-150,0,[1.4,.95],[1.66,1.62])}},X=(e,t,n,r,i,a,o)=>({face:e,at:t,length:n,wide:r,shape:i,frayed:a,lift:o}),as=[{...X(-1,.006,.17,.17,.2,.85,.22),turned:.12,close:.9},{...X(-1,.03,.17,.2,.2,.8,.24),turned:.35,close:.8},{...X(-1,.075,.22,.19,.2,.74,.17),turned:.75,sink:-.008,close:.8},{...X(-1,.14,.27,.19,.25,.64,.14),close:.85},{...X(-1,.22,.32,.19,.35,.52,.12),close:.9},X(-1,.31,.38,.205,.5,.38,.11),X(-1,.41,.45,.225,.7,.22,.1),X(-1,.52,.53,.245,.84,.1,.09),{face:-1,at:.9,length:.98,wide:.2,frayed:.06,shape:1.3,lift:.05,close:1.15}],os=[{...X(1,.01,.17,.18,.2,.8,.2),turned:.16,close:.9},{...X(1,.04,.2,.24,.15,.6,.2),turned:.5,close:.8},{...X(1,.12,.27,.26,.2,.5,.15),turned:.9,close:.85},{...X(1,.24,.34,.27,.4,.36,.13),close:.9},X(1,.39,.42,.27,.65,.22,.11),X(1,.56,.5,.27,.84,.12,.09)],ss={brow:{tone:[.8,.56],long:.09,aged:.24,warm:.45},crest:{tone:[.62,.4],long:.12,aged:.2,warm:.25},high:{tone:[.9,.44],long:.14,aged:.22,warm:.7},right:{tone:[.84,.6],long:.13,aged:.24,warm:.5},low:{tone:[.52,.34],long:.14,aged:.2,warm:.3},down:{tone:[.92,.74],long:.13,aged:.24,warm:.6},dark:{tone:[.38,.2],long:.07,aged:.14,warm:.1},small:{tone:[.72,.52],long:.18,aged:.2,warm:.4}},cs=e=>{let{tone:t,long:n,aged:r,warm:i}=ss[e];return{rows:[...as,...os],scale:J[e].chord,uneven:1.3,wild:1.4,snug:1,hand:{count:11,length:.98,from:.5,to:-.2,slim:.11,blunt:1.3},along:e=>D(1.04,.46,k(.34,.92,e)),tone:(e,i,a,o,s,c)=>{let l=D(t[0],t[1],k(.12,.85,s))*(e>0?.78:1)-r*a;return o?n-.3*r*a+.3*k(.2,0,s)*t[0]:l*D(.86,1.06,k(.1,.55,c))},colour:(e,t,n,r,a,o,s)=>j(i*k(.9,.1,a)+.3*n+.8*(s-.5))}},ls=e=>({length:en.long(e.rest),closed:!1,lead:e.lead,build:t=>({chord:e.chord*(.62+.42*k(0,.28,t)-.66*k(.46,1,t)),thick:e.thick*(1.1-.78*t),flight:D(e.flight[0],e.flight[1],k(.35,.95,t))*D(.72,1,k(0,.2,t)),broad:D(e.broad[0],e.broad[1],k(.4,.95,t))*D(.8,1,k(0,.2,t)),sweep:D(e.sweep[0],e.sweep[1],k(.3,1,t))})}),Z={round:4.5,wide:52*es,chord:7.2,thick:.5,high:.35,front:1.5},Q={length:2*Z.wide*Z.round,closed:!1,lead:1,build:e=>({chord:Z.chord*(.62+.38*Math.sin(Math.PI*j(e))**.7),thick:Z.thick,flight:1.5,sweep:Math.PI/2})},us={rows:[{...X(1,.05,.62,.42,.2,.6,.3),turned:-.9},{...X(1,.1,.52,.42,.2,.7,.24),turned:-.8},X(1,.86,.62,.4,.25,.6,.26),X(1,.93,.8,.38,.3,.55,.24),{face:1,at:.97,length:1,wide:.3,frayed:.4,shape:.9,lift:.2}],scale:1.6,hollow:!0,snug:1,bald:[.12,.84],shaded:.66,uneven:2.6,wild:2.6,tone:(e,t,n)=>.84-.3*n,colour:(e,t,n,r,i,a,o)=>j(.6+.3*n+.6*(o-.5))},ds=m();function ec(e,t,n,r,i){let[a,o]=[e,t-Z.high],s=Math.hypot(a,o),c=Math.min(s/Z.round,1.5),[l,u]=[Math.cos(c),Math.sin(c)],d=s<1e-6?0:u/s;i?.set(a*d,o*d,l);let f=Z.round+n+function(e,t,n){let r=Q.build(j(.5+Math.atan2(e,n)*Z.round/Q.length));return v(r,1,Math.sqrt(j(_-Math.asin(j(t,-1,1))*Z.round/r.chord)),ds).out}(a*d,o*d,l);return r.set(a*d*f,Z.high+o*d*f,Z.front-Z.round+l*f)}var tc=[{at:[.5,.45],size:1.62,round:.5,tilt:.05,order:1,close:.71},{at:[-1.25,2.05],size:.52,round:.62,tilt:.12,order:.3,close:.76},{at:[-3.05,.95],size:.44,round:.72,tilt:.3,order:.12,close:.78},{at:[-3,-.3],size:.42,round:.62,tilt:-.1,order:.55,close:.74},{at:[-1.95,-1.35],size:.46,round:.78,tilt:-.22,order:.2,close:.8},{at:[-.25,-2.75],size:.46,round:.7,tilt:.06,order:.62,close:.76},{at:[1.65,-2.15],size:.38,round:.74,tilt:.24,order:.42,close:.78},{at:[.35,3.05],size:.44,round:.76,tilt:-.08,order:.5,close:.6,waits:1},{at:[2.75,1.65],size:.44,round:.66,tilt:-.34,order:.5,close:.6,waits:2},{at:[-1.35,-.05],size:.36,round:.8,tilt:.2,order:.5,close:.6,waits:3}];function nc(e,t,n){let{chord:r}=Q.build(t),i=Math.sqrt(j(_+n/r)),[a,o]=[0,e.wide(1,t)];for(let n=0;n<24;n++){let n=(a+o)/2;e.around(1,t,n)<i?a=n:o=n}return(a+o)/2}function rc(e){let t=new y(Q);return tc.map(({at:[n,r],size:i,round:a,tilt:o,order:s,waits:c})=>{let l=Q.length/2+Math.asin(j(n/Z.round,-.95,.95))*Z.round;return{along:l,over:nc(t,l/Q.length,Z.high-r),size:i,face:1,tilt:-o,round:a,seed:e.next(),order:s,parts:i>1?.76:e.range(.62,.78),clear:1.2,lit:i>1?.6:2.4,blinks:i>1?.55:1,waits:c}})}function ic(e){return[...K.map(e=>({strip:ls(J[e]),dress:cs(e),eyes:[]})),{strip:Q,dress:us,eyes:rc(e.fork(`eyes`))}]}var ac=()=>({frame:new t,core:new d,size:1,wheel:0,flung:K.map(()=>0),answers:[0,0,0],opened:0,over:0,beside:0,shut:0,gold:0,storm:0,dawn:0,cloud:1,white:0,aperture:1,voice:0}),oc=14*es,sc=13*es,cc=.54,lc=46,uc=class{hangs;him;wings=K.map(()=>new en(5));core=new en(5);phases;over;constructor(e,t,n){this.hangs=t,this.him=n,this.phases=Array.from({length:24},()=>e.range(0,Math.PI*2)),this.over=n.clone().add(new d(0,4.45,-2.5))}at(e,{presence:t,voice:n,notches:r,binding:i},a){let{phases:o,hangs:s,over:c}=this,l=j(t),u=j(i);a.dawn=k(.01,.16,l)*(1-k(.42,.72,l));let d=k(.08,.5,l);a.flung=K.map(e=>j((l-.42-.2*J[e].order)/.24,0,1.4)),a.opened=j((l-.7)/.26);let f=j(r,0,3),p=Math.floor(f);a.wheel=sc*(p+M(f-p))+.012*Math.sin(e*.17+o[0]),a.answers=[0,1,2].map(e=>j(f-e));let[m,h,g]=[M(u/.25),M((u-.25)/.25),M((u-.5)/.24)];[a.over,a.beside,a.shut]=[m,h,g],a.size=D(1,cc,j(m)),a.core.set(s.x+.16*Math.sin(e*.23+o[1]),s.y+.24*Math.sin(e*.31+o[2])+.3*n*Math.sin(e*1.1),s.z-lc*(1-d)**1.6).lerp(c,m),a.core.y-=.35*g,a.voice=n,a.storm=.0102*e+.35*k(0,.5,l)+.1*f,a.cloud=1-m;let _=.9+.1*Math.sin(e*.7+o[3])*Math.sin(e*.43+o[4]);a.gold=(.55*k(.12,.4,l)+.45*k(.45,.75,l))*_*(1+.28*f+.55*n)*(1+1.4*g+6*k(.74,.88,u)+50*k(.84,1,u)),a.white=k(.8,1,u)**2,a.aperture=1+7*a.white**2;let{size:v,core:y}=a;return a.frame.makeRotationX(oc+.01*Math.sin(e*.27+o[5])).scale(nl.set(v,v,v)).setPosition(y),a}lay(e,t,n){let{phases:r,him:i,wings:a}=this,{frame:o,wheel:s,over:c,beside:l,shut:u,size:d,voice:f}=e,[p,m]=[Math.cos(s),Math.sin(s)],h=(e,t)=>{e.applyMatrix4(o),t.transformDirection(o)};K.forEach((o,s)=>{let{chord:g,sky:[_,v]}=J[o],y=a[s],b=r[6+s],x=e.flung[s];tn(y,lo[o],uo[o],J[o].rest,Math.min(1,x));let S=x>.72?Math.sin((x-.72)*9)*Math.exp(-(x-.72)*5.5):0,C=k(.4,1,x),w=Math.sin(n*.52+b),T=Math.sign(J[o].rest[4][0]);y.move((e,t,r)=>{let i=t*t;e.z+=i*C*(.55*Math.sin(n*.52+b-1.1*t)+2.4*S+.5*f),e.y+=i*C*(.3*w-.9*S),e.x+=i*C*.22*Math.sin(n*.37+b*1.7)-T*i*.5*S,[e.x,e.y]=[e.x*p-e.y*m,e.x*m+e.y*p],[r.x,r.y]=[r.x*p-r.y*m,r.x*m+r.y*p]}),y.move((e,t,n)=>h(e,n));let E=d,O=.52*k(.55,.1,x);if(c>0){let e=is[o];tl.copy(y.at[0]),y.toward(el(e.over,i),c).toward(el(e.beside,i),l).toward(el(e.round,i),u),y.at[0].lerp(tl,.45),E=D(d,cc*.92,c),O=Math.max(O,.5*j(l))}let A=D(.45,1,j(x));y.lay(t,s,(e,t,n,r)=>{let i=k(.04,.55,n);for(let e=0;e<3;e++)r[e]=D(_[e],v[e],i)*A*(1+.5*u);r[3]=1},{size:O>0?e=>E*(1-O*k(.35,1,e)):E,cup:(D(.62,.3,C)+.25*u)/g,ripple:e=>e*(.04*Math.sin(n*.8-e*5+b)+f*.08*Math.sin(n*8.3-e*9+b))*d})}),this.core.at.forEach((e,t)=>{let n=D(-Z.wide,Z.wide,t/4),r=this.core.out[t];e.set(Math.sin(n)*Z.round,Z.high,Z.front-Z.round*(1-Math.cos(n))),r.set(Math.sin(n),0,Math.cos(n)),h(e,r)}),this.core.lay(t,ao(`core`),(e,t,n,r)=>void([r[0],r[1],r[2],r[3]]=[1.5,1.3,.3,1]),{size:d,cup:1/Z.round+.01*Math.sin(n*.6+r[20])+.03*f*Math.sin(n*7)})}},dc=new Map;function el(e,t){let n=dc.get(e);return n||dc.set(e,n=e.map(([e,n,r,...i])=>[e+t.x,n+t.y,r+t.z,...i])),n}var[tl,nl]=[new d,new d],rl=`in vec2 vAt;
centroid in vec2 vShine;
uniform vec3 uGold;
layout(location = 0) out vec4 outColor;

void main() {
  float r = length(vAt);
  if (r > 1.0) discard;
  // White hot in its middle, like a wet grain that has caught the light, and a soft glow around it.
  float grain = length(vAt * vec2(0.72, 1.25));
  float core = exp(-grain * grain * 260.0), near = exp(-grain * grain * 34.0), glow = exp(-r * 4.6) * smoothstep(1.0, 0.45, r);
  outColor = vec4((uGold * vec3(1.0, 1.08, 1.25) * (core * 1.4 + near * 0.20) + uGold * vec3(1.0, 0.92, 0.74) * glow * 0.15) * (vShine.x * vShine.y), 1.0);
}
`,il=`// The gold itself, where one sees it between the threads.
#include "day"
in vec3 iAt;                // the knot's space
in vec4 iSpark;             // how large, a number of its own, how it is turned, 1: at the root of the small wing
uniform mat4 uFrame;
uniform vec4 uMood;        // -; how large he is; how much of the small wing's light there is; how far he is closed
uniform float uTime;
out vec2 vAt;
centroid out vec2 vShine;   // how strong; how much of it the cloud lets through

void main() {
  float own = iSpark.y * 40.0;
  // Each flickers slowly, and none ever goes out.
  float beat = 0.72 + 0.28 * sin(uTime * (0.7 + iSpark.y) + own) * sin(uTime * 0.41 + own * 2.0);
  vec3 P = (uFrame * vec4(iAt, 1.0)).xyz;
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  float c = cos(iSpark.z), s = sin(iSpark.z), wide = iSpark.x * uMood.y * (2.4 + 0.6 * beat);
  // Closed, he lets it out between his feathers, here and there.
  P += normalize(cameraPosition - P) * (4.2 * uMood.y * uMood.w);
  P += (right * (position.x * c - position.y * s) + up * (position.x * s + position.y * c)) * wide;
  vAt = position.xy;
  vShine = vec2(beat * mix(1.0, uMood.z, iSpark.w) * mix(1.0, iSpark.x > 0.30 ? 0.05 : 0.35 + 0.5 * iSpark.y, uMood.w), airTo(P).a);
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}
`,al=`centroid in vec4 vAlong;
centroid in vec3 vSky;
centroid in vec3 vGold;
centroid in vec4 vAir;
centroid in float vFar;
uniform sampler2D tMacro;
uniform vec3 uGold;
uniform vec3 uDark;
uniform vec3 uPale;
layout(location = 0) out vec4 outColor;

void main() {
  float own = vAlong.w, wide = max(vAlong.z, 1e-4), aside = clamp(vAlong.y / wide, -1.0, 1.0);
  float slow = texture(tMacro, vec2(vAlong.x * 0.07 + own * 5.0, own * 9.0)).a;
  // A broad one is a lock of many hairs, side by side.
  float hairs = texture(tMacro, vec2(vAlong.x * 0.045 + own * 3.0, vAlong.y * 4.3 + own * 7.0)).r * 0.55 + texture(tMacro, vec2(vAlong.x * 0.08 + own, vAlong.y * 11.0 + own * 2.0)).b * 0.45;
  float parted = smoothstep(0.012, 0.045, wide);
  float tone = clamp(0.15 + 0.70 * fract(own * 7.31) + 0.9 * (slow - 0.5) + 1.1 * parted * (hairs - 0.5), 0.0, 1.0);
  vec3 color = mix(uDark, uPale, tone) * (1.0 - 0.62 * parted * smoothstep(0.50, 0.32, hairs));
  // Round, so darker toward its two sides.
  float round_ = 1.0 - 0.50 * aside * aside;
  vec3 light = max(vSky, 0.0) * (vGold.z * round_);
  // The gold goes through a thin thread, and comes out redder.
  light += uGold * (max(vGold.x, 0.0) * round_ * (0.35 + 0.65 * vGold.z)) + uGold * vec3(1.0, 0.82, 0.60) * (max(vGold.y, 0.0) * mix(0.5, 0.3, parted));
  outColor = vec4(color * light * vAir.a + vAir.rgb, vFar);
}
`,ol=`// The pale hair between his eyes. It moves a little, like weed in slow water, and the gold
// light stands between the threads.
#include "day"
in vec3 run;                // which way it runs
in vec4 strand;             // metres along it; half its width, with the sign of its side; how open it lies; a number of its own
uniform mat4 uFrame;        // from the knot's space to the world, with his size in it
uniform vec3 uBall;         // the middle of the ball the skin under it is cut from
uniform vec4 uLamps[6];     // the knot's space: where the gold comes out; how strong
uniform vec4 uMood;         // how much it moves; how large he is; -; -
uniform float uTime;

centroid out vec4 vAlong;   // metres along and across it; half its width; its own number
centroid out vec3 vSky;     // what falls on it from the sky and from his light
centroid out vec3 vGold;    // the gold from its lamps, from this side and through from the other; how open
centroid out vec4 vAir;
centroid out float vFar;

void main() {
  float own = strand.w * 40.0, s = strand.x;
  vec3 p = position, out_ = normalize(position - uBall);
  float free = strand.z * strand.z;
  p += uMood.x * 0.050 * free * vec3(sin(uTime * 0.31 + p.x * 1.3 + p.y * 0.9 + own * 0.12), sin(uTime * 0.27 + p.y * 1.1 - p.x * 0.7 + own * 0.12), 0.7 * sin(uTime * 0.36 + p.x + own * 0.2));
  mat3 turn = mat3(uFrame);
  vec3 P = (uFrame * vec4(p, 1.0)).xyz, T = normalize(turn * run), toEye = cameraPosition - P;
  float far = length(toEye);
  vec3 V = toEye / far, X = normalize(cross(T, V));
  // Never thinner than the picture can show: then it is there, only fainter.
  float wide = abs(strand.y) * uMood.y, side = sign(strand.y);
  P += X * (side * wide);

  // A thread is lit from everywhere it does not point to.
  vec2 gold = vec2(0.0);
  for (int i = 0; i < 6; i++) {
    vec3 to = uLamps[i].xyz - p;
    float d2 = dot(to, to) + 0.07;
    vec3 L = to * inversesqrt(d2);
    float along = dot(L, run), round_ = sqrt(max(0.0, 1.0 - along * along)), front = dot(L, out_);
    // It is caught in the tangle, and does not get far.
    gold += uLamps[i].w * round_ * smoothstep(9.0, 0.2, d2) / d2 * vec2(smoothstep(-0.6, 0.5, front), smoothstep(0.4, -0.5, front));
  }
  // Two tenths of a metre from a lamp nothing burns out further.
  vGold = vec3(gold / (1.0 + gold * 0.30), strand.z);
  vec3 N = normalize(turn * out_), toSun = uSun.xyz - P;
  float d2 = max(dot(toSun, toSun), 1.5), across = dot(T, toSun) * inversesqrt(d2);
  vSky = uSky * (skyOn(N, vec3(1.0, 1.0, 0.3)).x) + uBounce * (0.36 - 0.16 * N.y)
       + uSunLight * (0.55 * max(0.0, (dot(N, toSun) * inversesqrt(d2) + 0.3) / 1.3) * sqrt(max(0.0, 1.0 - across * across)) / d2);
  vAlong = vec4(s, strand.y, abs(strand.y), strand.w);
  vAir = airTo(P);
  vFar = far;
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}
`,sl=[[-1,-1.55,1],[1.35,-1.75,.95],[.35,2.5,1],[-.75,4.1,.6],[-2.35,.35,.5],[2.6,.9,.5]],cl=18;function ll(e,t,n){let[r,i,a]=[1/0,1,0];for(let{at:[o,s],size:c,round:l,tilt:u,close:d}of tc){let{long:f,high:p}=A({round:l}),[m,h]=[Math.cos(u),Math.sin(u)],[g,_]=[c*f*d+n,c*p*d+n],[v,y]=[e-o,t-s],[b,x]=[(v*m+y*h)/g,(-v*h+y*m)/_],S=Math.hypot(b,x)||.001,[C,w]=[b/g*m-x/_*h,b/g*h+x/_*m],T=Math.hypot(C,w)||1;if(S<1){let[n,r]=[b/S*g,x/S*_];e=o+n*m-r*h,t=s+n*h+r*m}S<r&&([r,i,a]=[S,-w/T,C/T])}return{x:e,y:t,near:r,roundX:i,roundY:a}}function ul(e,t){let n=0;for(let{at:[r,i],size:a,round:o,tilt:s}of tc){let[c,l,u,d]=[(e-r)/a,(t-i)/a,Math.cos(s),Math.sin(s)];c*c+l*l<4&&(n=Math.max(n,O(o,c*u+l*d,-c*d+l*u)*a))}return n}function dl(e){let t=[],n=Array.from({length:6},()=>[e.range(-1,1),e.range(-1,1),e.range(0,6.3)]),r=(e,t)=>n.reduce((n,[r,i,a],o)=>n+Math.sin((e*r+t*i)*(.5+.22*o)+a)/(1+.5*o),0),i=new d,a=({from:[n,a],long:o,threads:s,spread:c,thick:[l,u],high:d,hangs:f})=>{let p=o/cl,[m,h,g]=[e.next(),e.range(4,9),e.range(0,6.3)],[_,v]=[n,a],y=r(_,v)*1.3+e.gauss()*.4+(e.chance(.5)?Math.PI:0),b=[];for(let e=0;e<=cl;e++){let e=ll(_,v,c*.8);[_,v]=[e.x,e.y];let t=Math.cos(y)*e.roundX+Math.sin(y)*e.roundY>=0?1:-1,n=Math.atan2(e.roundY*t,e.roundX*t),i=y+.3*Math.sin(r(_*1.3,v*1.3)*2+m*9);y=i+Math.atan2(Math.sin(n-i),Math.cos(n-i))*k(2.2,1.05,e.near)*.8,b.push({x:_,y:v,turn:y}),_+=Math.cos(y)*p,v+=Math.sin(y)*p,Math.hypot(_,v-Z.high)>4.5&&(y+=Math.sin(Math.atan2(Z.high-v,-_)-y)*.3)}let x=e.next();for(let n=0;n<s;n++){let[n,r,a,o]=[e.gauss()*.5,e.next(),e.range(0,6.3),e.range(.1,.34)],[s,p]=[e.int(3),cl-e.int(4)],m=[],_=0;for(let e=s;e<=p;e++){let t=e/cl,{x:s,y:l,turn:u}=b[e],p=k(0,o,t)*k(1,1-o,t),v=c*(n*(.3+.7*p)+.16*Math.sin(t*h*2+a)),y=ll(s-Math.sin(u)*v,l+Math.cos(u)*v,.02+.05*r),S=d*(.25+.45*(.5+.5*Math.sin(t*h+g))*(.4+.6*x)+.3*r);ec(y.x,y.y,D(-.03,S,p)+ul(y.x,y.y),i);let C=f*Math.sin(Math.PI*t)**1.4*(.75+.5*r);m.push([i.x+.1*C*Math.sin(a),i.y-C,i.z+.35*C]),_+=S/d}t.push({way:m,own:e.next(),thick:D(l,u,e.next()**2.2),open:j(.1+1.05*(_/m.length)*(.4+.6*x)+.25*r,.12,1)})}},o=()=>{let[t,n]=[e.range(0,Math.PI*2),3.8*Math.sqrt(e.next())];return[Math.cos(t)*n,Z.high+Math.sin(t)*n]},s=(e,t)=>{for(let n=0;n<e;n++)a({from:o(),...t(n)})};s(72,()=>({long:e.range(3.2,6.5),threads:5,spread:e.range(.22,.42),thick:[.035,.085],high:.09,hangs:0})),s(48,()=>({long:e.range(3,7),threads:9,spread:e.range(.08,.2),thick:[.008,.034],high:.26,hangs:0})),s(60,()=>({long:e.range(2.2,5.5),threads:2,spread:.5,thick:[.004,.01],high:.42,hangs:0}));let[c]=tc;return s(26,t=>({from:[c.at[0]+e.range(-1.9,1.9),c.at[1]+(t%3?1:-1)*e.range(1,1.6)],long:e.range(2.6,4.6),threads:9,spread:e.range(.1,.24),thick:[.01,.046],high:.1,hangs:0})),s(13,()=>({from:[e.range(-2.4,1.6),e.range(-3.4,-2.3)],long:e.range(2.2,4.4),threads:9,spread:e.range(.12,.34),thick:[.005,.02],high:.3,hangs:e.range(.2,.9)})),t}function eu(e){let t=e.reduce((e,{way:t})=>e+t.length*2,0),[n,r,i]=[new Float32Array(t*3),new Float32Array(t*3),new Float32Array(t*4)],s=[],c=0;for(let{way:t,thick:a,open:o,own:l}of e){let e=0;t.forEach((u,d)=>{let[f,p]=[t[Math.max(0,d-1)],t[Math.min(t.length-1,d+1)]],m=[p[0]-f[0],p[1]-f[1],p[2]-f[2]],h=Math.hypot(...m)||1;d>0&&(e+=Math.hypot(u[0]-f[0],u[1]-f[1],u[2]-f[2]));let g=d/(t.length-1),_=a*(.25+.75*k(0,.22,g)*k(1,.7,g));for(let t of[-1,1])n.set(u,c*3),r.set(m.map(e=>e/h),c*3),i.set([e,t*_,o,l],c*4),c+=1;d>0&&s.push(c-4,c-3,c-1,c-4,c-1,c-2)})}let l=new a;return l.setAttribute(`position`,new o(n,3)),l.setAttribute(`run`,new o(r,3)),l.setAttribute(`strand`,new o(i,4)),l.setIndex(s),l}function tu(e){let t=[],n=new d,r=(r,i,a,o)=>{let s=ll(r+e.gauss()*a,i+e.gauss()*a,.1);ec(s.x,s.y,.14+ul(s.x,s.y),n),t.push({at:[n.x,n.y,n.z],size:o,afar:!1})};for(let[t,n,i]of sl){r(t,n,.06,.62*i);for(let a=0;a<4;a++)r(t,n,.45,e.range(.14,.36)*i)}for(let t=0;t<16;t++)r(e.range(-3.2,3),e.range(-3,3.6),.2,e.range(.06,.16));for(let[e,n,r]of[[-6.1,-.1,.24],[-5.6,.25,.3],[-5.1,.15,.22],[-4.5,.05,.16],[-6.5,.9,.12],[-5.3,.5,.13],[-5.9,.45,.1],[-4.9,-.2,.1]])t.push({at:[e,n,-.55],size:r,afar:!0});return t}var nu=class{group=new e;time={value:0};gold={value:new d};mood={value:new f(1,1,0,0)};constructor(e,t,i,a,u,p){let m={value:sl.map(([e,t,n])=>new f(...ec(e,t,.24,new d).toArray(),n))},g={...e.uniforms,...a.uniforms,uFrame:{value:i},uTime:this.time,uGold:this.gold,uMood:this.mood,uLamps:m,uBall:{value:new d(0,Z.high,Z.front-Z.round)}},_=new l(eu(dl(p.fork(`strands`))),new c({glslVersion:s,vertexShader:h(ol,a.pieces),fragmentShader:al,side:2,uniforms:{...g,tMacro:{value:t},uDark:{value:new d(...u.dark)},uPale:{value:new d(...u.pale)}}})),v=new r;v.setAttribute(`position`,new o(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),v.setIndex([0,1,2,0,2,3]);let y=tu(p.fork(`sparks`)),b=p.fork(`turns`);v.instanceCount=y.length,v.setAttribute(`iAt`,new n(new Float32Array(y.flatMap(({at:e})=>e)),3)),v.setAttribute(`iSpark`,new n(new Float32Array(y.flatMap(({size:e,afar:t})=>[e,b.next(),b.range(-.7,.7),+!!t])),4));let x=new l(v,new c({glslVersion:s,vertexShader:h(il,a.pieces),fragmentShader:rl,uniforms:g,...rt}));x.renderOrder=7;for(let e of[_,x])e.frustumCulled=!1,e.matrixAutoUpdate=!1,e.layers.set(1),this.group.add(e)}follow(e,t,{voice:n,size:r,tight:i,afar:a,closed:o}){this.time.value=e,this.gold.value.copy(t),this.mood.value.set((1+.9*n)*(1-.8*i),r,a,o)}dispose(){this.group.traverse(e=>{e instanceof l&&(e.geometry.dispose(),e.material.dispose())})}},$={sky:3.2,storm:6,bounce:.3,thick:6e-4,gold:26,glow:6.5,heart:900,dusk:.06,afterglow:.17,lamp:5},ru={dark:[.036,.038,.044],pale:[.44,.362,.345],white:[.62,.52,.44],stain:[.35,.24,.185],shaft:[.38,.33,.29],tip:[.55,.6,.66],fringe:.16,deep:1.25,through:.34,iris:[.15,.092,.046],bead:[.15,.112,.08],cloud:.42,lid:[.3,.236,.205],lidPale:[.47,.4,.352],lids:[1,1,.12],ball:[.36,.32,.29],irisSize:.64,down:[.3,.25,.225],downPale:[.54,.47,.42]},iu={heavy:[.032,.035,.041],thin:[.069,.072,.08],gap:[.099,.108,.11],foot:[.074,.069,.0725]},au=[.62,.8,1.25],ou=[1,.875,.66],su=7,cu=new d(.2,11.4,-48.6),lu=new d(.004,.24,-.97).normalize(),uu={length:30.4,parts:4},du=e=>({tClouds:{value:e.pictures[0]},uFoot:{value:new d},uHeavy:{value:new d},uThin:{value:new d},uGap:{value:new d},uDrift:{value:0},uWheel:{value:new f(lu.x,lu.y,lu.z,0)},uFlare:{value:new f(0,0,.1,0)},uEmber:{value:new f(0,0,0,.2)},uKnot:{value:new f(0,0,0,1)},uLost:{value:new f(9,19,1.1,1)},uBank:{value:new i(64,86)},uAir:{value:new f},uRoof:{value:new f},uPit:{value:new f(H.half,H.from,H.to,0)},uWindow:{value:new d}}),ed=class e{renderer;parts;pose;kit=`wallgap`;room=.62;scene=new u;angel={presence:0,voice:0,notches:0,binding:0};path=nn;mood={ambient:[0,0,0],haze:.004,far:720,look:{meterAim:.25,leastGain:.08,mostGain:.3,gloom:1.6,toe:.35,bloom:.09,noise:1.6,thick:4e-4}};floorInView=!0;resting=!1;constructor(e,t,n){this.renderer=e,this.parts=t,this.pose=n;let{walls:r,land:i,sky:a,plumes:o,nest:s,heart:c,dust:l}=t;this.scene.add(r,i,a,o.group,s.group,c.group,l.points)}static async build(t,n){let{gl:r,macro:i,mirror:a}=t,o=new g({patches:[new d(-.5,.7,.5),new d(.55,.66,.5),new d(0,.6,-.8)],shares:[.42,.28,.3],thick:$.thick,mouth:[B.half,B.high,-B.length]}),u=new p(r,x,{width:1024,height:1024}),m=N(r);await P();let _=du(m),v={pieces:{veil:to,storm:eo,mist:la},uniforms:_},y=ac(),D=await b.grow(ic(n.fork(`hakamiah`)),{day:o,feather:u.pictures[0],macro:i,colours:ru,stations:17,near:[1.4,.03],fine:!0,closed:.8,drawn:!0,pieces:io.map((e,t)=>[t,1]),cuts:[{parts:4,long:12,within:13,round:1.8},{parts:3,long:6,within:1/0,round:1.6}],sketch:{every:3,parts:2},own:v},n.fork(`plumage`));await P();let O=new nu(o,i,y.frame,v,{dark:[.15,.128,.114],pale:[.5,.44,.392]},n.fork(`nest`));await P();let k=at(new c({glslVersion:s,vertexShader:C,fragmentShader:h(da,{storm:eo,mist:la}),uniforms:_,side:2,depthWrite:!1}));k.renderOrder=5;let A=ar(n.fork(`wall`));await P();let j=oa(n.fork(`gorge`));for(let e of[`limestone`,`flag`])t.tile(e),await P();let M={day:o,pieces:{shadow:ua},uniforms:_},ee=(e,t,n,r=t.metres,a=1.2)=>new c({glslVersion:s,vertexShader:F,fragmentShader:h(e,{seen:w,mist:la,grown:sa,wet:E,...M.pieces}),side:0,uniforms:{...it,...T(M),tColor:{value:t.color},tDetail:{value:t.detail},uTile:{value:r},uBump:{value:a},uWet:{value:1},tMacro:{value:i},...n}}),te=t.tile(`limestone`),ie=ee(ro,te,{uMortar:{value:new d(.075,.068,.055)},uGrown:{value:new f(.9,.85,.55,1)}}),I=new tt(uu.length,uu.parts),oe=(e,t,n)=>I.add(e,t,{seenFar:!0,layer:n});oe(A.stone,ie,1),oe(A.shapes,ie,2);let L={uTime:{value:0},uSoles:{value:Array.from({length:8},()=>new f(0,0,.2,0))}};oe(A.walk,ee(no,t.tile(`flag`),{...L,uMortar:{value:new d(.05,.047,.03)},uGrown:{value:new f(.95,.7,0,.9)},uWater:{value:new f(rn,.012,9,1.5)},tMirror:{value:a.target.texture},uMirror:{value:a.matrix}}),1);let R=new ae(t);R.plant(A.growing,I,uu.length/uu.parts,n.fork(`growing`),{seenFar:!0,layer:1}),S(I.group,M);let se=new l(j.land,ee(ca,te,{},15,1.6));return se.matrixAutoUpdate=!1,new e(t,{day:o,painted:[u,m],hakamiah:new uc(n.fork(`ways`),cu,new d(0,0,-nn.stair)),plumes:D,nest:O,sky:k,heart:new ne(o,{reach:7}),dust:new re(n.fork(`dust`),Math.min(t.largestPoint,160)),foliage:R,walls:I.group,land:se,water:L,numbers:_,flares:nd(n.fork(`flares`))},y)}get mirrored(){return this.floorInView}get soles(){return this.parts.water.uSoles.value}prepare({time:e,torch:t,flash:n,actors:r},i){let{angel:a,pose:o,parts:{day:s,hakamiah:c,plumes:l,nest:u,heart:d,dust:f,foliage:p,water:m,numbers:h,flares:g}}=this,_=s.uniforms;c.at(e,a,o);let v=a.presence>0;l.group.visible=u.group.visible=v,v&&(c.lay(o,l.bones,e),l.follow(e,a.voice,i,(e,t)=>{let n=t.waits;return n?o.answers[n-1]*o.opened*1.2:o.opened}));let y=-i.position.z,b=(1-k(0,.45,a.presence))*k(10,20.5,y);i.getWorldDirection(od);let{gold:x,white:S,aperture:C,shut:w,over:T,dawn:E}=o,O=ee(B,i.position,od,C);it.uTorch.value*=O*te(1+su*b**2,od.y<-.02?-i.position.y/od.y:40),it.uFlash.value*=O;let A=rd(g,e,h.uFlare.value)*(1-.5*b),M=D(1,$.dusk,b)*O,N=(e,[t,n,r],i)=>e.set(t*D(1,au[0],b),n*D(1,au[1],b),r*D(1,au[2],b)).multiplyScalar(i),ne=$.storm*D(1,$.afterglow,b)*O;N(h.uHeavy.value,iu.heavy,ne),N(h.uThin.value,iu.thin,ne),N(h.uGap.value,iu.gap,ne),N(h.uFoot.value,iu.foot,ne),h.uFlare.value.w=1.6*A,h.uWheel.value.w=o.storm,h.uDrift.value=.0016*e;let re=(.03*x*(1-T)+.34*E)*ne;h.uEmber.value.set(1,D(.8,.72,1-E),D(.55,.42,1-E),0).multiplyScalar(re),h.uEmber.value.w=D(.19,.13,E),h.uKnot.value.set(o.core.x,o.core.y,o.core.z,o.size),h.uLost.value.w=o.cloud,h.uAir.value.set(1,.97,.9,0).multiplyScalar(60*S**3);let ie=$.sky*M*(1+.35*A)*(1-.12*k(.4,.9,a.presence));N(_.uSky.value,[.98,1,1.05],ie),N(_.uBounce.value,[.98,1,1.02],$.bounce*M*(1+30*S+260*S**4)),_.uGrey.value.copy(h.uFoot.value),_.uMouthLight.value.copy(_.uSky.value).multiplyScalar(.36).add(_.uBounce.value),h.uWindow.value.set(1,.45,.12).multiplyScalar(4.5*O*(1-.35*b)*(1+.06*Math.sin(e*3.1)*Math.sin(e*1.3)));let{core:P,size:F}=o,I=o.flung.reduce((e,t)=>e+Math.min(1,t),0)/o.flung.length;h.uPit.value.w=+!v,v?(sd.set(P.x+.2*F,P.y-.9*F,P.z+D(.9,4.2,k(.25,.8,I))*F).lerp(cd.set(0,2.2,-nn.stair-.4),w),_.uSun.value.set(sd.x,sd.y,sd.z,D(.55*F,.12,w)),_.uSunLight.value.set(...ou).lerp(ad,j(w*.4+S)).multiplyScalar(($.gold*x*F*F+$.heart*.02*w*x)*C)):(_.uSun.value.set(0,H.steps*-H.rise+.9,H.to+.25,.1),_.uSunLight.value.set(1.05,.62,.26).multiplyScalar($.lamp*D(.35,1,b)*(1+.1*Math.sin(e*7.1)*Math.sin(e*4.3)))),u.follow(e,ld.set(...ou).multiplyScalar($.glow*x*D(1,.42,T)*C),{voice:a.voice,size:F,tight:w,afar:j(o.flung[io.indexOf(`small`)]*2-1)*(1-T),closed:1-k(.05,.4,I)}),d.follow(w>.4?_.uSunLight.value.y*k(.4,.9,w):0,.6*k(.4,1,w)+S),h.uRoof.value.set(P.x,P.y,P.z+1.5*T,5.5*T),p.stir(e),m.uTime.value=e,et.value.copy(_.uGrey.value);let ae=Math.asin(j(od.y,-1,1))-i.fov*Math.PI/360*1.08;this.floorInView=ae<-.01&&y<V.end,f.points.visible=y<B.length+1.2&&t+n>0,f.points.visible&&f.drift(i,e),r[0]?(s.on(id,it.uAmbient.value,2.2*(1-.4*T)),it.uDay.value.set(_.uSun.value.x,_.uSun.value.y+.3,_.uSun.value.z-1.6,T>0?.3*_.uSunLight.value.y:0)):it.uDay.value.w=0}rest(){this.resting=!0;for(let e of this.parts.painted)e.rest()}async wake(){if(this.resting){this.resting=!1;for(let e of this.parts.painted)e.paint(),await ie(this.renderer.gl)}}dispose(){let{plumes:e,nest:t,heart:n,foliage:r,dust:i,walls:a,land:o,sky:s,painted:c}=this.parts;de(a),de(o),s.material.dispose();for(let i of[e,t,n,r,...c])i.dispose();i.points.geometry.dispose(),i.points.material.dispose()}},td=9,nd=e=>Array.from({length:11},()=>({after:e.range(0,5),lasts:e.range(1.6,3.2),at:[e.range(-.26,.26),e.range(-.1,.34)],wide:e.range(.05,.12),strong:e.range(.45,1)}));function rd(e,t,n){let r=Math.max(0,Math.floor(t/td)),{after:i,lasts:a,at:o,wide:s,strong:c}=e[r%e.length],l=(t-r*td-i)/a;return n.set(o[0],o[1],s,0),l<=0||l>=1?0:c*k(0,.16,l)*(1-l)**1.3*(.72+.28*Math.cos(l*13))}var id=new d(0,.3,.95).normalize(),ad=new d(1.02,1,.94),[od,sd,cd,ld]=[new d,new d,new d,new d],ud=(e,{rng:t})=>ed.build(e,t.fork(`wall gap`));export{ud as make};