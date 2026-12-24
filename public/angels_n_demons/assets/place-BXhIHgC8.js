import{K as e,M as t,N as n,i as r,in as i,k as a,nn as o,q as s,tn as c,vn as l,yn as u}from"./three.core-CX-HbF2M.js";import{t as d}from"./dust-dWKczfF-.js";import{t as f}from"./ease-WNsE76jG.js";import{o as p,t as m}from"./surface.vert-BxR-ja2O.js";import{t as h}from"./foliage-auv01Vpn.js";import{c as g,i as _,t as v}from"./surfaces-DFgGb_Ka.js";import{t as y}from"./low-mist-B-XzNS2O.js";import{t as b}from"./moving-CBMlnf7s.js";import{t as x}from"./night-CAlUuow7.js";import{_ as S,g as ee,i as C,n as te,p as w,t as ne,u as T}from"./stretches-BgNx6eCN.js";import{t as re}from"./masonry-DeGYeOVu.js";import{t as E}from"./wrapped-pSamK091.js";import{n as ie}from"./ground-300mCGhR.js";import{t as D}from"./bake-B6ESHk4f.js";import{t as O}from"./glsl-CKfxjATY.js";import{t as ae}from"./stubble.frag-DPLfIHTx.js";var k={radius:.74,wide:1.2},oe=[.44,.345,.225],se=.078,A=Math.PI*2;function j(e,t,n,{at:[r,i,a],yaw:o,close:s},c){let{radius:l,wide:u}=k,[d,f]=[w(c,.9),c.range(.9,.95)],[p,m]=[Math.cos(o),Math.sin(o)],h=T(c,.07,oe),g=(e,t,n)=>{let[o,s]=[Math.cos(t)*n,Math.max(-l*f,Math.sin(t)*n)];return[r+e*p+o*m,i+s,a-e*m+o*p]},_=(e,t)=>1+.02*d(Math.cos(e)*1.4+t,Math.sin(e)*1.4-t),v=s?34:14,y=s?[-.5,-.485,-.46,-.41,-.36,-.3,-.24,-.17,-.1,-.03,.04,.11,.18,.25,.31,.37,.42,.46,.485,.5]:[-.5,-.46,0,.46,.5];e.sheet(v,y.length-1,h,(e,t,n)=>{let r=-Math.PI/2-e/v*A,i=Math.abs(y[t])>.49?.955:Math.abs(y[t])>.48?.985:1,a=s&&t%2==0?.991:1;[n.x,n.y,n.z]=g(y[t]*u,r,l*i*a*_(e===v?-Math.PI/2:r,y[t])),n.joint=s&&t%2==0?.35:0});let b=s?34:3;for(let e of[-1,1])t.sheet(s?30:14,b,h,(t,n,r)=>{let i=s?30:14,a=-Math.PI/2+t/i*e*A,o=l*.955*(1-n/b),c=Math.sin(o/se*A-t/i*e*A),f=u*.5+(s?.013*c*Math.min(1,o/.1)-.03*(o/l)**6+.014*d(Math.cos(a)*o*3+e*7,Math.sin(a)*o*3):0);[r.x,r.y,r.z]=g(e*f,a,o*(n===0?_(a,e*.5):1)),r.joint=s?.42*Math.max(0,-c):0});if(s)for(let e=0;e<190;e++){let e=c.range(-.35,Math.PI+.35),t=c.chance(.42),r=t?(c.chance(.5)?.5:-.5)*u:c.range(-.5,.5)*u,i=g(r,e,t?l*c.range(.1,.95):l*.985),a=t?[Math.sign(r)*p,-Math.sign(r)*m]:[Math.cos(e)*m,Math.cos(e)*p],o=Math.atan2(-a[0],-a[1])+c.gauss()*1.5,s=c.range(.55,1.35);n.push({kind:`stalk`,root:i,yaw:o,lift:(t?-.5:Math.sin(e)*.6-.2)+c.gauss()*.6,bend:c.range(0,1.4),roll:c.range(-.9,.9),length:.03+.17*c.next()**2.4,width:c.range(.0025,.005),loose:.05,colour:[.25*s,.19*s,.11*s],open:.9})}}var M={crow:{from:1.5,to:6,room:0},hare:{from:1.6,to:4.2,room:.45},hound:{from:1.9,to:5.6,room:.75},stag:{from:5.05,to:5.95,room:1.35}},ce=[5.4,19.8],le=36;function ue(e,t,n,r,i){let[a,o]=ce.map(t=>t*Math.min(1,e/le)),s=[],c=[...n,...t],l=Math.min(2.1,(o-a)/6),u=(e,t,r)=>s.every(n=>Math.hypot(n.s-t,n.x-r)>l+M[e].room)&&c.every(i=>e===`crow`?!n.includes(i)||Math.hypot(i.s-t,i.x-r)>i.r:Math.hypot(i.s-t,i.x-r)>i.r+M[e].room)&&[2.5,5,8,11].every(e=>!ie(n.map(e=>({...e,low:!1,r:e.r+.25})),{s:Math.max(.5,t-e),x:0},{s:t,x:r})),d=t.filter(({x:e,s:t,whole:n})=>n&&Math.abs(e)>=M.crow.from&&Math.abs(e)<=M.crow.to&&t>a&&t<o),f=[...d.filter(({x:e})=>e<0),...d.filter(({x:e})=>e>0)];for(let e of[-1,1,1,-1]){let t=f.filter(t=>Math.sign(t.x)===e&&u(`crow`,t.s,t.x));if(t.length===0)continue;let{head:n}=i.pick(t);s.push({who:`crow`,s:-n[2],x:n[0],y:n[1]})}let p=(e,t)=>{let n=i.chance(.5)?1:-1,c=(o-a)/t;for(let l=0;l<t;l++){for(let t=0;t<90;t++){let d=t<60?a+(l+i.next())*c:i.range(a,o),f=(t<40?n:i.chance(.5)?1:-1)*i.range(M[e].from,M[e].to);if(u(e,d,f)){s.push({who:e,s:d,x:f,y:r(f,d)});break}}n=-n}};return p(`stag`,3),p(`hound`,3),p(`hare`,4),s}var N={left:-1.95,right:5.6,apart:6,track:1.95,wide:.24,swath:.58,rows:.17},P={x:1.75,half:.38},F={share:.36,slant:.11,from:-1.7},I=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},L=(e,t)=>e*F.share-F.slant*(t-F.from);function R(e,t,n){let r=e-(e>P.x?N.right:N.left),i=Math.abs(r-Math.round(r/N.apart)*N.apart),a=Math.min(Math.abs(e-P.x),e<F.from+.3?Math.abs(t-L(n,e)):1/0),o=I(P.half*1.15,P.half*.8,a);return{strip:o,swath:(1-o)*I(N.swath*1.35,N.swath*.75,i),track:(1-o)*I(N.wide*1.3,N.wide*.8,Math.abs(i-N.track))}}function z(e,t){let[n,r]=[w(t,11),w(t,1.3)];return(t,i)=>{let{track:a,strip:o}=R(t,i,e),s=I(7,26,Math.abs(t));return-.036*a+.055*o*(1+.4*r(t,-i))+.011*r(t,-i)+(.018+.34*s)*n(t,-i)}}var B={half:1.44,high:1.14,hinge:-1.55},V=[.262,.27,.29],H=Math.PI*2;function U(e,t,n){let r=[],i=(e,i,a,o,s,c=!0)=>{let[l,u]=[n.gauss()*s*o,n.gauss()*s*o];r.push({s:i,x:e,r:a,low:!0,whole:c,tall:o,head:[e+l,t(e,i)+o,-i+u]})},a=e*F.share,o=(e,t)=>{for(let r=e;r<t;r+=n.range(2.15,2.75)){let e=n.chance(.14);i(P.x+n.gauss()*.05,r,n.range(.052,.072),e?n.range(.35,.75):n.range(1.05,1.32),.055,!e)}};o(1.1,a-1.2),i(P.x,a,.098,1.46,.02),i(F.from,L(e,F.from),.092,1.42,.035),o(a+2.3,e-1.4);for(let t=F.from-n.range(1.9,2.3);t>-15;t-=n.range(1.9,2.6)){let r=t<-4.5&&n.chance(.2);i(t,L(e,t)+n.gauss()*.05,n.range(.052,.072),r?n.range(.4,.8):n.range(1.05,1.3),.06,!r)}return r}function de(e,t,n,r,i){for(let{x:t,s:a,r:o,head:s,whole:c}of n){let n=Math.abs(t)<7,l=r(t,a),[u,d,f]=[s[0]-t,s[1]-l,s[2]+a],p=(e,n=0)=>[t+u*e+n,l+d*e,-a+f*e+n*.6],m=[p(-.2),p(.02),p(.3,i.gauss()*.006),p(.62,i.gauss()*.006),p(.93),p(1)],[h,g]=[i.range(.05,.14),i.range(0,H)];if(S(e,m,(e,t)=>o*(e<.05?.88:e>.97?c?.9:.72:1)*(1-h*(1+Math.cos(t/10*H*2+g))),T(i,.17,V),{sides:n?11:6,knots:i,uneven:c?.048:.09,closed:!0}),!c&&n)for(let t=0;t<6;t++){let[t,n]=[i.range(0,H),o*i.range(.2,.75)],[r,a,c]=[s[0]+Math.cos(t)*n,s[2]+Math.sin(t)*n,i.range(.04,.15)];S(e,[[r,s[1]-.05,a],[r+u*.05,s[1]+c,a+i.gauss()*.01]],e=>.013*(1-.85*e),T(i,.15,[.78,.7,.58]),{sides:4,closed:!0})}}et(t,n,r,i)}function et(e,t,n,r){let i=()=>T(r,.12,[.4,.29,.22]),a=t=>S(e,t,.0021,i(),{sides:3}),o=t.filter(({x:e})=>e>0).sort((e,t)=>e.s-t.s),s=t.filter(({x:e})=>e<0).sort((e,t)=>t.x-e.x);for(let t of[o,s])t.slice(1).forEach((o,s)=>{let c=t[s];for(let t of[.45,.84]){let[l,u]=[c,o].map(({x:e,s:r,head:i,tall:a})=>{let o=Math.min(t*1.18,a-.06),s=o/a;return[e+(i[0]-e)*s,n(e,r)+o,-r+(i[2]+r)*s]}),d=r.chance(.42),f=d?1:r.range(.25,.6),p=Array.from({length:9},(e,r)=>{let i=r/8*f,[a,o]=[l[0]+(u[0]-l[0])*i+(d?0:.1*Math.sin(i*9+s)),l[2]+(u[2]-l[2])*i],c=d?.05+.1*t:0,p=n(a,-o)+.02+.03*Math.abs(Math.sin(i*17+s));return[a,d?l[1]+(u[1]-l[1])*i-c*4*i*(1-i):Math.max(p,l[1]-(l[1]-p)*(i/.24)**.7),o]});if(a(p),!d||Math.abs(l[0])>3)continue;let m=Math.hypot(u[0]-l[0],u[2]-l[2]);for(let n=.1;n<m;n+=.14){let a=n/m,o=[l[0]+(u[0]-l[0])*a,l[1]+(u[1]-l[1])*a-(.05+.1*t)*4*a*(1-a),l[2]+(u[2]-l[2])*a],s=r.range(0,H),[c,d]=[Math.cos(s)*.013,Math.sin(s)*.013];S(e,[[o[0]-c,o[1]-d,o[2]-.003],[o[0]+c,o[1]+d,o[2]+.003]],.0016,i(),{sides:3})}}if(!r.chance(.16))return;let[l,u]=[c.x+r.range(-.1,.1),(c.s+o.s)/2],d=Array.from({length:46},(e,t)=>{let r=t/11*H,i=.17+.03*Math.sin(t*1.7);return[l+Math.cos(r)*i*.9,n(l,u)+.17+Math.sin(r)*i,-u+.004*t+.03*Math.cos(t*.9)]});a(ee(d,2))})}function tt(e,t,n,r){let i=()=>T(r,.14,V);for(let t of[-1,1]){let a=t*(B.half+.27);S(e,[[a,-.3,-n],[a+.012*t,.6,-n],[a+.03*t,1.4,-n+.02],[a+.032*t,1.47,-n+.02]],e=>.125-.012*e,i(),{sides:12,knots:r,uneven:.03,closed:!0})}let a=-n,[o,s,c]=[B.half,.17,B.high],l=()=>T(r,.06,[.5,.5,.5]),u=(e,n)=>S(t,e,n,l(),{sides:8,closed:!0}),d=.1,f=(e,t)=>.09*Math.exp(-(((e-.45)/.42)**2)-((t-.62)/.55)**2),p=(e,t)=>[e,t,a-f(e,t)],m=(e,t,n)=>[0,1,2,3].map(r=>p(e+Math.cos(n+r*Math.PI/6)*d,t+Math.sin(n+r*Math.PI/6)*d)),h=(e,t,n)=>Array.from({length:n-1},(r,i)=>p(e[0]+(t[0]-e[0])*(i+1)/n,e[1]+(t[1]-e[1])*(i+1)/n)),g=[m(-o+d,s+d,Math.PI),m(o-d,s+d,-Math.PI/2),m(o-d,c-d,0),m(-o+d,c-d,Math.PI/2)];u(g.flatMap((e,t)=>[...e,...h(e[3],g[(t+1)%4][0],8)]).concat([g[0][0]]),.021);for(let e of[.36,.55,.75,.95])u([p(-o,e),...h([-o,e,a],[o,e,a],12),p(o,e)],.0135);for(let e of[-.52,.5])u([[e,s,a+.026-f(e,s)],[e,.65,a+.026-f(e,.65)],[e,c,a+.026-f(e,c)]],.013);for(let e of[.32,c-.16])S(t,[[-o-.13,e,a],[-o+.02,e,a]],.013,l(),{sides:6,closed:!0}),S(t,[[-o-.02,e-.05,a],[-o-.02,e+.05,a]],.019,l(),{sides:7,closed:!0});for(let e=0;e<9;e++){let n=.86-e*.046,r=e%2==0,i=Array.from({length:9},(e,t)=>{let i=t/8*H,[s,c]=[Math.cos(i)*.014,Math.sin(i)*.029];return[o+.02+(r?s:0),n+c,a+.03+(r?0:s)]});S(t,i,.0042,l(),{sides:4})}}function nt(e,t,n,r){let i=()=>T(r,.16,V);for(let n of[-.72,.74])S(e,[[n,-.2,-t],[n,.7,-t+.01],[n+r.gauss()*.02,1.32,-t]],.072,i(),{sides:9,knots:r,uneven:.05,closed:!0});for(let n of[.5,.84,1.17]){let[a,o,s]=[r.gauss()*.022,r.range(.044,.06),r.range(.7,.85)],c=Array.from({length:11},(e,i)=>{let o=i/10;return[-1.02+2.08*o,n+a*Math.sin(o*Math.PI)+r.gauss()*.004,-t-.085-.012*Math.sin(o*5+n*9)]});S(e,c,e=>o*(1-(1-s)*e),i(),{sides:10,knots:r,uneven:.055,closed:!0})}let a=Array.from({length:6},(e,n)=>[.1-.008*n,.36+r.gauss()*.004,-t-.5+.184*n]);C(e,a,[.21,.045],[1,0,0],i(),{edge:.22,closed:!0});for(let a of[-.36,.28])S(e,[[.08,n(0,t)-.1,-t+a],[.08,.35,-t+a]],.05,i(),{sides:7,knots:r,uneven:.06})}var W=Math.PI*2,G=2.7,rt=[{inside:G,wide:4.6,row:1,each:.15,card:.15,stalks:0},{inside:4.6,wide:8.2,row:1,each:.25,card:.27,stalks:1},{inside:8.2,wide:17,row:2,each:.6,card:.6,stalks:2}];function K(e,t,n,r,i){let{swath:a,track:o,strip:s}=R(e,t,n);return i.next()<Math.max(a*.9,o*.96,s)||i.next()<.06+.26*I(.3,1.1,r(e,t))?0:1-.45*Math.max(o,a,I(.62,.3,Math.abs(e)))}function it(e,t,n){let r=[],i=w(n,3.4);for(let a=Math.ceil(-2.7/N.rows);(a+.5)*N.rows<=G;a++)for(let o=-1.5+n.next()*.07;o<e+5;o+=n.range(.042,.105)){let s=(a+.5)*N.rows+n.gauss()*.011,c=K(s,o,e,i,n);if(c===0)continue;let l=1+n.int(4),u=n.range(.145,.205)*c,d=n.range(.75,1.15);for(let e=0;e<l;e++){let e=d*(.55+.75*n.next()),i=n.chance(.07);r.push({kind:`stalk`,root:[s+n.gauss()*.009,t(s,o)-.006,-o+n.gauss()*.011],yaw:n.range(0,W),lift:Math.PI/2-(i?n.range(.6,1.3):.3*n.next()**1.5),bend:n.gauss()*.1,roll:n.range(-.9,.9),length:u*n.range(.72,1.08),width:n.range(.0036,.0062),loose:.018,colour:[.385*e,.292*e,.16*e*n.range(.9,1.15)],open:.95})}}return r}function at(e,t,n){let r=[],i=w(n,3.4);for(let{inside:a,wide:o,row:s,each:c,card:l,stalks:u}of rt){let d=N.rows*s;for(let s=Math.ceil(-o/d);(s+.5)*d<=o;s++){let o=(s+.5)*d;if(!(Math.abs(o)<a))for(let a=-3+n.next()*c;a<e+6;a+=c*n.range(.75,1.25)){let s=o+n.gauss()*.012,c=K(s,a,e,i,n);c>0&&r.push({root:[s,t(s,a)-.006,-a],wide:l*n.range(.85,1.25),high:n.range(.135,.215)*c,lean:n.gauss()*.13,tone:n.next(),stalks:u})}}}return r}var ot=[.215,.172,.105],st=[.085,.098,.05],q=([e,t,n],r,i=.26)=>{let[a,o]=[Math.max(.35,1+r.gauss()*i),r.gauss()*.08];return[e*a*(1+o),t*a,n*a*(1-o)]};function ct(e,t,n){let r=[],i=(e,i,a)=>{let o=8+n.int(7)+Math.round(a*12);for(let s=0;s<o;s++){let o=a*n.range(.4,1.25),s=n.range(0,W),c=Math.max(0,Math.sin(s))*+(e>0);r.push({kind:`blade`,root:[e+n.gauss()*.05,t(e,i)-.02,-i+n.gauss()*.05],yaw:s,lift:Math.PI/2-.7*n.next()**1.4,bend:n.range(.1,.6)+o*n.range(.4,1.5),length:o*(1-.45*c),width:n.range(.003,.006),loose:.05+.07*o,colour:q(n.chance(.84)?ot:st,n)})}},a=(e,i)=>{let a=n.range(.45,.95);r.push({kind:`umbel`,root:[e,t(e,i)-.03,-i],yaw:n.range(0,W),lift:Math.PI/2-n.next()*.22,bend:n.range(-.1,.35),roll:n.range(0,W),length:a,width:a*n.range(.34,.46),loose:.03,colour:q([.058,.046,.034],n),open:1})};for(let t=-.4;t<e+.6;t+=n.range(.05,.13))i(P.x+n.gauss()*.15,t,n.range(.2,.55));for(let t=1.5;t<e;t+=n.range(1.2,4.2))a(P.x+n.range(.05,.36),t);for(let t=F.from+.1;t>-14;t-=n.range(.05,.14)*(t<-7?2.4:1))i(t,L(e,t)+n.gauss()*.16,n.range(.22,.58));for(let t=F.from-.5;t>-13;t-=n.range(.5,2.2))a(t,L(e,t)+n.gauss()*.16);for(let t=0;t<e*1.5;t++){let[t,r]=[n.range(-7,7),n.range(0,e)];Math.abs(t)>1.25&&i(t,r,n.range(.1,.22))}return r}function lt(e,t,n){let r=[],i=(e,i,a,o,s)=>{let c=.42+.95*n.next()**1.7;r.push({kind:`stalk`,root:[e,t(e,i)+a,-i],yaw:n.range(0,W),lift:o,bend:n.range(-.2,.7),roll:n.range(-.9,.9),length:s,width:n.range(.0035,.0068),loose:.05,colour:[.4*c,.3*c,.165*c]})};for(let t=0;t<e*46;t++){let t=Math.max(-1.3,Math.min(1.3,n.gauss()*.55));i(N.left+t*N.swath,n.range(-1,e+1),n.range(.008,.07),n.range(-.05,.5),n.range(.14,.42))}for(let t=0;t<e*40;t++){let[t,r]=[n.gauss()*2.1,n.range(-1,e+2)];i(t,r,.01,n.range(0,.16),n.range(.08,.3))}return r}var J=[.05,.043,.036];function Y(e,t,{s:n,from:r,to:i,high:a,faces:o},s,c){let[l,u,d]=[w(c,3.3),w(c,1.7),w(c,.62)],f=Math.max(6,Math.round((i-r)/.24)),p=[[.34,-.15],[.44,.12],[.46,.28],[.38,.46],[.22,.6],[0,.68],[-.22,.6],[-.42,.34],[-.36,-.15]],m=e=>.52+.48*I(0,1.3,Math.min(e-r,i-e)),h=e=>a*m(e)*(1+.2*l(e,n)+.07*d(e,n)),g=(e,t)=>1+.3*u(e,t)+.16*d(e+5,t);e.sheet(f,p.length-1,{tone:[.1,.088,.075],number:c.next()},(e,t,a)=>{let c=e/f,l=o>0?r+(i-r)*c:i-(i-r)*c,[u,m]=p[t],_=e===0||e===f?.15:1;a.x=l,a.y=s(l,n)+h(l)*(m>0?m*(.4+.6*_)*(1+.16*d(l*1.7+t,n+t)):m),a.z=-n+o*u*_*g(l,m*2),a.joint=m<.2?.6:.2});for(let e=0;e<(i-r)*96;e++){let e=c.range(r,i);if(Math.abs(e)>5&&c.chance(.45))continue;let a=.05+.88*c.next()**.62,l=c.chance(.72)?o:-o,u=.42*g(e,a*2)*Math.max(.05,1-Math.max(0,a-.35)*1.7),d=c.range(.28,.8)*(Math.abs(e)>5?1.3:1);t.push({kind:`twig`,root:[e,s(e,n)+h(e)*a*.92,-n+l*u],yaw:(l>0?Math.PI:0)+c.gauss()*1.1,lift:c.range(-.15,.7)+1.5*Math.max(0,a-.45),bend:c.range(-.4,.4),roll:c.range(0,W),length:d,width:d*c.range(.6,.95),loose:.018,colour:q(J,c,.2),open:.35+.6*a})}for(let e=r+.15;e<i;e+=c.range(.2,.75)){let r=c.range(.5,1.15)*(.6+.4*m(e));t.push({kind:`twig`,root:[e,s(e,n)+h(e)*.66,-n+c.gauss()*.15],yaw:c.range(0,W),lift:Math.PI/2-c.next()*.45,bend:c.range(-.25,.25),roll:c.range(0,W),length:r,width:r*c.range(.4,.6),loose:.03,colour:q(J,c,.2),open:1})}for(let e=0;e<(i-r)*4;e++){let e=c.range(r,i);t.push({kind:`blade`,root:[e,s(e,n)+h(e)*c.range(.35,.68),-n+o*.2],yaw:(o>0?Math.PI:0)+c.gauss()*1.2,lift:c.range(.5,1.4),bend:c.range(1.2,2.6),length:c.range(.7,1.7),width:c.range(.006,.01),loose:.03,colour:q(J,c,.25),open:1})}}var X=Math.hypot(k.radius,k.wide/2)-.02,ut=7.6;function dt(e,t){let n=z(e,t.fork(`earth`)),r=U(e,n,t.fork(`posts`)),i=en(e,r,n,t.fork(`bales`)),a=i.filter(({close:e})=>e).map(({at:e})=>({s:-e[2],x:e[0],r:X,low:!0})),o=ue(e,r,a,n,t.fork(`beasts`)),[s,c,l]=[new E(1.7),new E(1.1),new E(1.1)],[u,d,f,p,m]=Array.from({length:5},()=>new re),h=lt(e,n,t.fork(`straws`)),g=t.fork(`rolled`);for(let e of i)j(s,d,h,e,g);de(c,f,r,n,t.fork(`fence`)),tt(c,p,e,t.fork(`gate`)),nt(c,-.95,n,t.fork(`stile`)),an(l,t.fork(`poles`));let _=[],v=t.fork(`hedges`);for(let[t,r]of[[-17,-1.95],[1.95,17]])Y(m,_,{s:e+.35,from:t,to:r,high:2.15,faces:1},n,v);for(let[e,t]of[[-15,-.85],[.9,15]])Y(m,_,{s:-1.35,from:e,to:t,high:2.6,faces:-1},n,v);Y(m,_,{s:-3.1,from:-3,to:3,high:3.3,faces:-1},n,v),nn(u,e,n);let y=rn(n,i,r),b=(e,t,r)=>t-n(e,-r),x=[s,c,l,u,d,f,p,m];return{length:e,ground:u.finish(y),bales:s.finish(b),ends:d.finish(b),posts:c.finish(b),wire:f.finish(()=>1),gate:p.finish(()=>1),poles:l.finish(()=>1),thicket:m.finish(b),stalks:it(e,n,t.fork(`stalks`)),tufts:at(e,n,t.fork(`stubble`)),grass:ct(e,n,t.fork(`grass`)),straws:h,twigs:_,stands:r,perches:o,obstacles:[...a,...r.filter(({x:e})=>Math.abs(e)<ut).map(({s:e,x:t,r:n})=>({s:e,x:t,r:n,low:!0}))],triangles:x.reduce((e,t)=>e+t.triangleCount,0)}}function en(e,t,n,r){let i=[],a=(a,o,s)=>t.some(e=>Math.hypot(e.s-o,e.x-a)<X+.35)||Math.abs(o-L(e,a))<X+.35&&a<F.from||i.some(({at:e})=>Math.hypot(-e[2]-o,e[0]-a)<3.4)?!1:(i.push({at:[a,n(a,o)+k.radius*.9,-o],yaw:r.chance(.6)?r.gauss()*.4:r.range(.6,2.4),close:s}),!0),o=r.chance(.7)?-1:1;for(let t=6.2;t<e-4.5;t+=r.range(4.6,6.6)){for(let e=0;e<40&&!a(o*r.range(o<0?2.65:3.35,6.1),t+r.range(-.9,1.6),!0);e++);o=r.chance(.8)?-o:o}for(let t=0,n=0;t<300&&n<e*.42;t++)a((r.chance(.5)?1:-1)*r.range(8.6,21),r.range(-.5,e+3),!1)&&n++;return i}var tn=[58,42,31,24,19,15.5,13,11,9.6,8.6,7.8,7,6.3,5.6,5,4.5,4.15,3.9,3.65,3.3,2.9,2.5,2.1,1.7,1.3,.9,.55,.3,.16],Z=[0,.16,.3,.55,.9,1.2,1.45,1.75,2.05,2.35,2.8,3.2,3.42,3.65,3.88,4.3,4.9,5.5,6.2,6.9,7.3,7.55,7.8,8.6,9.6,11,13,15.5,19,24,31,42,58];function nn(e,t,n){let r=[...tn.map(e=>-e),...Z],i=[];for(let e=-9;e<t+7;e+=.4)i.push(e);for(let e=t+7,n=.6;e<t+95;e+=n,n*=1.3)i.push(e);e.sheet(r.length-1,i.length-1,{tone:[.5,.5,.5],number:.37},(e,t,a)=>{[a.x,a.y,a.z]=[r[e],n(r[e],i[t]),-i[t]]})}function rn(e,t,n){return(r,i,a)=>{let o=i-e(r,-a);for(let{at:e,yaw:n}of t){let[t,s]=[r-e[0],a-e[2]];if(Math.abs(t)+Math.abs(s)>3)continue;let[c,l]=[t*Math.cos(n)-s*Math.sin(n),t*Math.sin(n)+s*Math.cos(n)];o=Math.min(o,Math.hypot(Math.max(0,Math.abs(c)-k.wide/2),Math.max(0,Math.hypot(l,i-e[1])-k.radius)))}for(let e of n)Math.abs(e.s+a)<1&&(o=Math.min(o,Math.hypot(r-e.x,a+e.s)-e.r+Math.max(0,i-e.head[1])));return Math.max(0,o)}}var Q={x:-8.7,aside:-.056,first:-17,apart:31,count:6,tall:7.7};function an(e,t){let n=()=>T(t,.1,[.42,.41,.4]),r=null;for(let i=0;i<Q.count;i++){let a=Q.first+i*Q.apart,o=Q.x+Q.aside*a,[s,c]=[t.gauss()*.022,t.gauss()*.012],l=e=>[o+s*e,e,-a+c*e],u=i<2;S(e,[l(-.4),l(.3),l(2.2),l(4.6),l(Q.tall)],e=>.15-.055*e,n(),{sides:u?11:6,knots:t,uneven:.015,closed:!0});let d=l(Q.tall-.55);C(e,[[d[0]-.95,d[1]+t.gauss()*.02,d[2]+.13],[d[0]+.95,d[1]+t.gauss()*.02,d[2]+.13]],[.11,.09],[0,0,1],n(),{closed:!0});let f=[-.84,0,.84].map(e=>[d[0]+e,e===0?Q.tall+.16:d[1]+.21,d[2]+(e===0?0:.13)]);for(let[t,n,r]of f)S(e,[[t,n-.17,r],[t,n-.02,r],[t,n,r]],e=>.045-.018*e,{tone:[.75,.75,.72],number:.2},{sides:6,closed:!0});r?.forEach((n,r)=>{let a=.75+.16*r+t.next()*.1,o=Array.from({length:13},(e,t)=>{let i=t/12;return[n[0]+(f[r][0]-n[0])*i,n[1]+(f[r][1]-n[1])*i-a*4*i*(1-i),n[2]+(f[r][2]-n[2])*i]});S(e,o,e=>.007+42e-5*Math.max(0,Q.first+(i-1+e)*Q.apart),{tone:[.1,.1,.11],number:.6},{sides:3})}),r=f}}var on=`// The field at night: earth with chaff on it, rows of stalks a hand apart, the tracks of the
// wheels with the rain still in them, and under the fences the strip that nobody mows.
#include "seen"
#include "stone"

uniform sampler2D tStraw;        // straw where it fell, many deep
uniform sampler2D tStrawDetail;
uniform vec4 uStraw;             // its colour here; metres across its tile
uniform vec4 uLanes;             // the middle of a lane to the left of the fence and to the right of it, metres to the next, metres from row to row
uniform vec4 uWheels;            // where in a lane they ran, half as wide as one is, half as wide as the straw lay, how wet it is
uniform vec4 uFence;             // where it runs, half as wide as its strip; where the other one crosses at x = 0, and how much it slants
uniform vec4 uSoles[8];          // where something stands: xz, radius, how firmly
layout(location = 0) out vec4 outColor;

void main() {
  vec3 N = normalize(vNormal), toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d;
  float x = vPos.x, s = -vPos.z;
  vec4 slow = texture(tMacro, vPos.xz * 0.031), quick = texture(tMacro, vPos.xz * 0.27 + 0.4), small = texture(tMacro, vPos.xz * 1.13 + 0.15);

  // Which lane, and where in it (lanes.ts).
  float own = x - (x > uFence.x ? uLanes.y : uLanes.x) + 0.05 * (quick.g - 0.5);
  float across = abs(mod(own + 0.5 * uLanes.z, uLanes.z) - 0.5 * uLanes.z);
  float swath = 1.0 - smoothstep(uWheels.z * 0.70, uWheels.z * 1.30, across + 0.16 * (quick.r - 0.5));
  float track = 1.0 - smoothstep(uWheels.y * 0.70, uWheels.y * 1.35, abs(across - uWheels.x) + 0.10 * (quick.b - 0.5));
  float toFence = min(abs(x - uFence.x), x < -1.4 ? abs(s - uFence.z + uFence.w * x) : 99.0);
  float strip = 1.0 - smoothstep(uFence.y * 0.70, uFence.y * 1.25, toFence + 0.24 * (quick.a - 0.5));
  swath *= 1.0 - strip;
  track *= 1.0 - strip;
  // The rows melt together where they are finer than the picture.
  float pitch = own / uLanes.w, blur = fwidth(pitch);
  float row = 1.0 - abs(fract(pitch) - 0.5) * 2.0;   // 1 where the stalks stand, 0 between them
  float drawn = 1.0 - smoothstep(0.22, 0.80, blur);

  Skin skin = laidFromAbove(vPos, N);
  skin.color *= vec3(0.80, 0.78, 0.80);
  // Straw and chaff over the earth, laid one of two ways so that nobody sees it come again.
  vec2 p = vPos.xz / uStraw.w, dx = dFdx(vPos.xz) / uStraw.w, dy = dFdy(vPos.xz) / uStraw.w;
  mat2 turn = texture(tMacro, vPos.xz * 0.19 + 0.55).g > 0.5 ? mat2(1.0) : mat2(0.545, 0.839, -0.839, 0.545) * 0.83;
  vec4 c = textureGrad(tStraw, turn * p, turn * dx, turn * dy), e = textureGrad(tStrawDetail, turn * p, turn * dx, turn * dy);
  float lies = 0.34 + 0.60 * (quick.a - 0.5) + 0.50 * (slow.g - 0.5) + 0.40 * swath - 0.34 * track + 0.52 * strip;
  float share = smoothstep(-0.06, 0.06, e.a - 0.95 * (1.0 - lies));
  // From afar it is as much straw as there is of it.
  share = mix(share, clamp(lies * 0.9, 0.0, 1.0), smoothstep(0.004, 0.02, max(length(dx), length(dy)) * 0.5));
  vec2 b = ((e.rg * 2.0 - 1.0) * uBump) * turn / length(turn[0]);
  vec3 straw = c.rgb * c.rgb * uStraw.rgb * mix(vec3(1.0), vec3(0.50, 0.52, 0.55), strip);
  skin.color = mix(skin.color * mix(1.0, 0.62, track), straw * mix(1.0, 0.62, track), share);
  skin.normal = normalize(mix(skin.normal, normalize(N + vec3(b.x, 0.0, b.y)), share));
  float rough = mix(skin.rough, e.b, share), open = mix(skin.open, c.a, share) * clamp(vTint.a, 0.0, 1.0);

  // Where stalks stand it is dark between them; seen from low down they are all there is.
  float grown = (1.0 - swath) * (1.0 - track) * (1.0 - strip);
  open *= 1.0 - 0.45 * grown * mix(0.62, 0.35 + 0.65 * smoothstep(0.1, 0.7, row), drawn);
  vec3 albedo = skin.color * (0.66 + 0.70 * slow.a) * (0.82 + 0.40 * small.b);
  float stalks = (1.0 - exp(-0.10 / max(V.y, 0.006))) * smoothstep(7.0, 17.0, d) * grown;
  albedo = mix(albedo, vec3(0.180, 0.140, 0.086) * (0.7 + 0.6 * quick.r), 0.8 * stalks);
  skin.normal = normalize(mix(skin.normal, normalize(vec3(V.x, 0.55, V.z)), stalks * 0.8));

  // The tracks are pressed hard and hold the rain; elsewhere the earth is only damp.
  float hollow = quick.g + 0.55 * (0.5 - skin.height) + 0.25 * (small.r - 0.5);
  float damp = clamp(uWheels.w * (track * smoothstep(0.36, 0.56, hollow) + 0.55 * (1.0 - share) * smoothstep(0.38, 0.62, slow.b + 0.3 * (quick.r - 0.5))), 0.0, 1.0);
  float water = track * uWheels.w * smoothstep(0.56, 0.60, hollow + 0.10 * (slow.r - 0.5)) * (1.0 - 0.75 * share);
  albedo *= 1.0 - 0.48 * damp;

  for (int i = 0; i < 8; i++) {
    if (uSoles[i].w <= 0.0) continue;
    vec2 to = vPos.xz - uSoles[i].xy;
    float r2 = dot(to, to) / (uSoles[i].z * uSoles[i].z);
    float cover = uSoles[i].w * (0.70 * exp(-r2 * 1.6) + 0.30 * exp(-r2 * 0.16));
    open *= 1.0 - cover;
    albedo *= 1.0 - 0.5 * cover;
  }

  vec3 color = shade(vPos, skin.normal, V, albedo, mix(rough, 0.62, damp), 0.03, open);
  // Every wet grain that happens to face the lens sends the torch straight back.
  vec3 grain = normalize(skin.normal + (skin.normal - N) * 3.0 * damp);
  color += shade(vPos, grain, V, vec3(0.0), 0.28, 0.14 * damp * (1.0 - share), open);
  // Water in the ruts: one looks through it at the mud, and far off it shows the sky over the horizon.
  vec2 swell = (texture(tMacro, vPos.xz * 0.9).rg - 0.5) * 0.03;
  vec3 waterN = normalize(vec3(swell.x, 1.0, swell.y));
  float away = pow(1.0 - clamp(dot(waterN, V), 0.0, 1.0), 5.0);
  color = mix(color, color * 0.45 + shade(vPos, waterN, V, vec3(0.0), 0.10, 0.03, 1.0) + uMist * (0.05 + 1.7 * away) * open, water);
  outColor = throughAir(color, d);
}
`,sn=`// Stubble as it grew: several stalks to a plant, cut at one height and leaning apart since. Eight
// pictures side by side: four of one or two plants, two of a hand's breadth, two of a whole
// stretch of a row. What the numbers mean is as in cutfield/glsl/stubble-tile.frag.glsl:
//   r how pale   g how much of it is there (0.5 is the edge)   b round: which side catches light   a how near the cut
#include "noise"
in vec2 vUv;
out vec4 outColor;

void main() {
  float own = floor(vUv.x * 8.0);
  vec2 at = vec2(fract(vUv.x * 8.0), vUv.y);
  int plants = own < 4.0 ? 2 : own < 6.0 ? 4 : 9;
  float each = 1.0 / float(plants), thick = own < 4.0 ? 0.034 : own < 6.0 ? 0.020 : 0.0092, px = 1.0 / 128.0;
  float edge = -9.0, tone = 0.5, side = 0.5, near = 0.0, front = -1.0;
  for (int k = 0; k < plants; k++) {
    vec3 plant = hash(ivec2(k, int(own)), ivec2(64), 7);
    float foot = (float(k) + 0.5 + 0.7 * (plant.x - 0.5)) * each;
    int stalks = 2 + int(plant.y * 3.0);
    for (int n = 0; n < stalks; n++) {
      vec3 h = hash(ivec2(k * 5 + n, int(own)), ivec2(64), 11), j = hash(ivec2(k * 5 + n, int(own)), ivec2(64), 23);
      // Some were cut lower, some have broken over.
      float tall = 0.99 - 0.55 * j.x * j.x, broken = step(0.86, j.z);
      float leans = (h.y - 0.5) * (own < 4.0 ? 0.62 : own < 6.0 ? 0.36 : 0.17) + (h.x - 0.5) * 0.06;
      float from = foot + (float(n) - 0.5 * float(stalks - 1)) * thick * 1.1;
      tall *= 1.0 - 0.45 * broken;
      float middle = from + leans * at.y * (0.6 + 0.4 * at.y) + 0.010 * sin(at.y * 6.0 + h.x * 20.0);
      middle = clamp(middle, 0.03, 0.97);
      float wide = thick * mix(0.40, 0.64, h.z) * (1.0 - 0.15 * at.y) * (1.0 + 0.30 * smoothstep(0.016, 0.0, abs(at.y - 0.40 - 0.3 * j.y)));
      // A dry leaf still hangs from one or the other.
      float leaf = step(0.70, j.y) * smoothstep(0.30, 0.10, abs(at.y - 0.30 - 0.25 * h.z)) * thick * (0.7 + 0.8 * noise(vec2(at.y * 9.0, float(k * 5 + n)), ivec2(9, 64), 5));
      float x = at.x - middle, slant = tall + (h.x - 0.5) * 1.2 * x;
      float in_ = min((wide - abs(x)) / px, (slant - at.y) * 128.0);
      float hangs = min((wide + leaf * step(0.0, x * (j.x - 0.5)) - abs(x)) / px, (tall * 0.75 - at.y) * 128.0);
      float here = max(in_, hangs - 0.2);
      if (here > edge && (here > -0.5 || edge < -0.5) && (h.z > front || edge < 0.5)) {
        edge = here;
        front = h.z;
        side = 0.5 + 0.5 * clamp(x / max(wide, 1e-3), -1.0, 1.0);
        tone = 0.20 + 0.62 * j.x + 0.20 * noise(vec2(at.y * 40.0, float(k * 5 + n) * 1.7), ivec2(40, 64), 31) - 0.20 * step(in_, 0.0);
        near = smoothstep(0.035, 0.0, slant - at.y);
      }
    }
  }
  outColor = clamp(vec4(tone, 0.5 + edge * 0.22, side, near), 0.0, 1.0);
}
`,cn=`// Stubble at night. A few stalks to a card, and every card turns to the lens. How they are coloured
// is the day field's (cutfield/glsl/stubble.frag.glsl); here is only their light.
#include "light"
in vec4 iRoot;    // where it stands; a number of its own
in vec4 iForm;    // how wide and how high; which picture, and whether it is turned round; how it leans
uniform vec3 uMist;
uniform float uTime;
centroid out vec3 vLight;
centroid out vec4 vAir;
out vec4 vAt;     // place in the picture; how high on the stalk; distance
flat out vec2 vOwn;

void main() {
  vec3 at = iRoot.xyz;
  vec2 to = cameraPosition.xz - at.xz;
  float far = max(length(to), 1e-3), t = position.y;
  vec2 side = vec2(to.y, -to.x) / far;
  // Stalks are stiff: they only shiver, where the wind goes over them.
  float gust = smoothstep(0.05, 1.0, sin(uTime * 0.83 - at.z * 0.30 + at.x * 0.21) * sin(uTime * 0.31 + at.x * 0.13 + 1.7));
  float shiver = (0.012 + 0.11 * gust) * sin(uTime * (8.0 + 5.0 * iRoot.w) + iRoot.w * 40.0) + 0.07 * gust;
  float aside = position.x * iForm.x * 0.5 + (iForm.w + shiver) * t * iForm.y;
  vec3 P = at + vec3(side.x * aside, t * iForm.y, side.y * aside);

  // Down between the others it is dark.
  float open = mix(0.20, 1.0, smoothstep(0.0, 0.9, t));
  vec3 toLamp = uTorchPos - P;
  float d = length(toLamp);
  vec3 light = phoneLight(-dot(toLamp, uTorchDir) / max(d, 1e-3), d) * (exp(-uHaze * d) * 0.72 * mix(0.35, 1.0, open)) + uAmbient * open;
  if (uDay.w > 0.0) {
    // From behind it goes round them, and through what is thin.
    vec3 toDay = uDay.xyz - P;
    float d2 = dot(toDay, toDay);
    light += uDayColor * (uDay.w * max(-toDay.z, 0.0) * inversesqrt(d2) / (d2 + 1.2) * 0.62 * open);
  }
  // It has stood in the rain since the summer: what was gold is grey.
  vLight = light * vec3(0.80, 0.98, 1.36);
  float clear = clearAir(d);
  vAir = vec4(uMist * (1.0 - clear), clear);
  float picture = floor(iForm.z), turned = fract(iForm.z) > 0.25 ? -1.0 : 1.0;
  vAt = vec4((picture + 0.5 + 0.49 * position.x * turned) / 8.0, t, position.x, d);
  vOwn = vec2(iRoot.w, turned);
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}
`,ln=class{picture;material;time={value:0};constructor({gl:e}){this.picture=new D(e,sn,{width:1024,height:256}),this.material=new o({glslVersion:a,vertexShader:O(cn),fragmentShader:ae,side:2,alphaToCoverage:!0,uniforms:{...p,uMist:_,tStubble:{value:this.picture.pictures[0]},uTime:this.time}})}plant(e,t,n,r){let i=new Map;for(let t of e){let e=Math.floor(-t.root[2]/n),r=i.get(e);r?r.push(t):i.set(e,[t])}for(let[e,a]of i){let i=new s(un(a,r),this.material);i.matrixAutoUpdate=!1,t.put(i,e*n,(e+1)*n)}}stir(e){this.time.value=e}dispose(){this.picture.dispose(),this.material.dispose()}};function un(e,a){let[o,s]=[new Float32Array(e.length*4),new Float32Array(e.length*4)],[c,u,d]=[new l(1/0,1/0,1/0),new l(-1/0,-1/0,-1/0),new l];e.forEach(({root:e,wide:t,high:n,lean:r,tone:i,stalks:l},f)=>{o.set([...e,i],f*4);let p=l===0?a.int(4):(l===1?4:6)+a.int(2);s.set([t,n,p+(a.chance(.5)?.5:0),r],f*4),c.min(d.set(...e)),u.max(d)});let f=new n;f.setAttribute(`position`,new r(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3)),f.setIndex([0,1,2,0,2,3]),f.setAttribute(`iRoot`,new t(o,4)),f.setAttribute(`iForm`,new t(s,4)),f.instanceCount=e.length;let p=c.clone().add(u).multiplyScalar(.5);return f.boundingSphere=new i(p,p.distanceTo(u)+.4),f}var dn=[1.02,.78,.5],$=6,er=class t{kit=`stubble`;mirrored=!1;room=1.12;mood={ambient:[.0026,.0029,.0034],haze:.021,far:190,day:[1,.95,.86],look:{thick:26e-5}};scene=new c;length;exit={open:0};ground;soles=Array.from({length:8},()=>new u(0,0,.2,0));stretches;foliage;tufts;night;lowMist;dust;gate;ahead=new l;static async build(e,{recipe:n,rng:r}){if(!(`length`in n))throw Error(`A field has to be told how long it is`);let i=dt(n.length,r.fork(`field`));await f();for(let t of[`soil`,`straw`,`wood`,`iron`])e.tile(t),await f();return new t(e,i,r)}constructor(e,t,n){let{macro:r}=e,i=t.length/$;this.length=t.length,this.ground={obstacles:t.obstacles,perches:t.perches},this.stretches=new ne(t.length,$),this.stretches.add(t.ground,this.earth(e),{seenFar:!0});let a=e.tile(`straw`);this.stretches.add(t.bales,v({tile:{...a,metres:1.7},macro:r,wrapped:!0,bump:1.5,mortar:[.03,.022,.013],damp:{rises:.55,rising:.45,runs:.35}})),this.stretches.add(t.ends,v({tile:{...a,metres:.9},macro:r,turned:!0,bump:1.6,mortar:[.02,.014,.008],damp:{rises:.45,rising:.4,runs:.2}}));let o={tile:e.tile(`wood`),macro:r,wrapped:!0,bump:1.4,damp:{rises:.5,rising:.6,runs:.5,moss:.55}};this.stretches.add(t.posts,v(o)),this.stretches.add(t.poles,v({...o,damp:{rises:1.5,rising:.5,runs:.6}}),{seenFar:!0});let s={tile:e.tile(`iron`),macro:r};this.stretches.add(t.wire,v({...s,bump:.5,shine:.12})),this.stretches.add(t.thicket,v({tile:e.tile(`soil`),macro:r,bump:1.6}),{seenFar:!0}),this.gate=new b(t.gate,v({...s,bump:.8,shine:.25,paint:{colour:[.105,.15,.125],left:.62}}),1),this.tufts=new ln(e),this.tufts.plant(t.tufts,this.stretches,i,n.fork(`tufts`)),this.foliage=new h(e),this.foliage.plant(t.grass,this.stretches,i,n.fork(`grass`)),this.foliage.plant([...t.stalks,...t.straws],this.stretches,i,n.fork(`straws`)),this.foliage.plant(t.twigs,this.stretches,i,n.fork(`twigs`),{seenFar:!0}),this.night=new x(r,{high:[.0052,.0058,.007],low:[.0118,.013,.015],clouds:{shows:.5,size:.8,torn:.75},glow:{yaw:.04,narrow:7,high:.13,colour:[.032,.0292,.0258]},trees:{high:.03,uneven:.018,fine:1.5,pale:.42},land:!0}),this.lowMist=new y(r,{high:.55,thick:.026,torn:.85,speed:1.3,pale:.1}),this.dust=new d(n.fork(`dust`),Math.min(e.largestPoint,160)),this.scene.add(this.stretches.group,this.night.mesh,this.gate.mesh,this.lowMist.group,this.dust.points)}earth(e){let[t,n]=[e.tile(`soil`),e.tile(`straw`)];return new o({glslVersion:a,vertexShader:m,fragmentShader:g(on),side:0,uniforms:{...p,uMist:_,tMacro:{value:e.macro},uBump:{value:1.3},uWet:{value:1},tColor:{value:t.color},tDetail:{value:t.detail},uTile:{value:t.metres},tStraw:{value:n.color},tStrawDetail:{value:n.detail},uStraw:{value:new u(...dn,n.metres)},uLanes:{value:new u(N.left,N.right,N.apart,N.rows)},uWheels:{value:new u(N.track,N.wide,N.swath,1)},uFence:{value:new u(P.x,P.half,L(this.length,0),F.slant)},uSoles:{value:this.soles}}})}prepare({time:t},n){let{open:r}=this.exit;n.getWorldDirection(this.ahead),this.night.glowing=1+13*r,this.night.toward(Math.atan2(-this.ahead.x,-this.ahead.z),_.value,.62),this.night.pass(t),this.tufts.stir(t),this.foliage.stir(t),this.lowMist.drift(t),this.dust.drift(n,t),p.uDay.value.set(0,2.4,-this.length-6,r*62);let i=1.62*r**1.4+.01*Math.sin(t*1.1)*Math.max(0,Math.sin(t*.27)),a=new e().makeTranslation(B.hinge,0,-this.length);this.gate.places[0].copy(a).multiply(new e().makeRotationY(i)).multiply(a.invert()),this.stretches.reach(n.position,r>0?[{s:this.length,far:15}]:[])}dispose(){this.tufts.dispose(),this.foliage.dispose(),te(this.scene)}},tr=(e,t)=>er.build(e,t);export{tr as make};