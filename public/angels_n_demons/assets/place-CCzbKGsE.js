import{B as e,K as t,M as n,N as r,c as i,i as a,k as o,nn as s,q as c,qt as l,tn as u,vn as d,yn as f,z as p}from"./three.core-CX-HbF2M.js";import{i as m}from"./surface.vert-BgNHbX5I.js";import{n as h}from"./candles-DZBzFEn0.js";import{t as g}from"./dust-vr6zT4Tn.js";import{t as _}from"./ease-WNsE76jG.js";import{i as v,n as y,r as b,t as x}from"./fires-CZNCu2sG.js";import{n as S,t as C}from"./foliage-BMPq68XM.js";import{a as w,c as T,n as E,u as ee}from"./surfaces-DPtTIPj7.js";import{t as te}from"./night.vert-CJetYLE0.js";import{n as ne}from"./low-mist-SSo9rf58.js";import{t as re}from"./moving-BNZ91d1x.js";import{_ as D,d as O,i as k,m as ie,n as ae,p as A,t as oe,u as j}from"./stretches-D0oGmKmN.js";import{r as M}from"./light-BKrLYgNe.js";import{t as se}from"./quad-0J2MwVou.js";import{n as ce,t as le}from"./bare-trees-DFbL8CwZ.js";import{t as ue}from"./beasts-BrySn9RD.js";import{t as de}from"./masonry-DeGYeOVu.js";import{t as N}from"./wrapped-pSamK091.js";import{t as et}from"./bracken-CSdWsoAU.js";var[P,F,I]=[.44,.36,.27],tt=[1,0,0],nt=[0,1,0];function rt({wood:e,iron:t,gold:n},r,i,a){let o=ie(r,i,-.05,.03),s=()=>j(a,.2,[.2,.158,.128]),c=(t,n,r,a=s())=>k(e,t.map(e=>o(...e)),n,L(r,i),a,{edge:.12,closed:!0});for(let e=0;e<3;e++){let t=-.03+F/3*(e+.5);for(let e of[-I,I])c([[-P,t,e],[0,t,e+.004],[P,t,e]],[F/3-.004,.026],nt);for(let e of[-P,P])c([[e,t,-I],[e,t,I]],[F/3-.004,.026],nt)}let[l,u]=[1.96,.33],d=(e,t,n)=>{let[r,i]=[I-(I-Math.cos(t)*u*.86),Math.sin(t)*u*.62],[a,o]=[r*(1+n/u)+I,i*(1+n/u)];return[e,F-.03+o*Math.cos(l)+a*Math.sin(l),-I-o*Math.sin(l)+a*Math.cos(l)]};for(let e=0;e<7;e++){let t=Math.PI*(e+.5)/7,[n,r]=[d(-P,t,0),d(P,t,0)],[i,o]=[d(0,t-.05,0),d(0,t+.05,0)];c([n,r],[Math.PI*u*.9/7,.02],[0,o[1]-i[1],o[2]-i[2]],j(a,.24,[.115,.09,.072]))}for(let t of[-P+.012,P-.012])e.sheet(8,1,s(),(e,n,r)=>{[r.x,r.y,r.z]=o(...n?d(t,Math.PI*e/8,0):d(t,Math.PI*e/8,-u*.98))});let f=()=>j(a,.14,[.22,.185,.165]);for(let e of[-.3,0,.3]){k(t,[[e,-.03,I+.016],[e,F*.5,I+.018],[e,F-.035,I+.016]].map(e=>o(e[0],e[1],e[2])),[.042,.006],L(tt,i),f(),{closed:!0}),k(t,Array.from({length:9},(t,n)=>o(...d(e,Math.PI*n/8,.014))),[.042,.006],L(tt,i),f());for(let n of[.03,.15,.27])D(t,[o(e,n,I+.018),o(e,n,I+.027)],e=>.011-.006*e,f(),{sides:6,closed:!0})}D(t,Array.from({length:11},(e,t)=>o(P+.03+.045*Math.sin(t/10*Math.PI),.24-.07*Math.sin(t/10*Math.PI),-.09+.018*t)),.008,f(),{sides:5});let p=(e,t,r,i)=>{let s=a.range(.019,.026),c=ie(o(e,t,r),a.range(0,6.3),i,0),l=a.range(.45,1.3);n.loft(0,0,[{y:-.0015,halfX:s*.2,halfZ:s*.2,power:2},{y:-.0015,halfX:s,halfZ:s,power:2},{y:.0018,halfX:s,halfZ:s,power:2},{y:.0018,halfX:s*.86,halfZ:s*.86,power:2},{y:9e-4,halfX:s*.8,halfZ:s*.8,power:2},{y:9e-4,halfX:5e-4,halfZ:5e-4,power:2}],9,{tone:[.76*l,.47*l,.095*l],number:a.next()},(e,t,n)=>{[n.x,n.y,n.z]=c(n.x,n.y,n.z)})},m=(e,t)=>F-.13+.1*Math.cos(e/P*1.35)*Math.cos(t/I*1.3);n.sheet(8,6,{tone:[.17,.1,.022],number:.7},(e,t,n)=>{let[r,i]=[-P*.96+P*1.92*e/8,I*.94-I*1.88*t/6];[n.x,n.y,n.z]=o(r,m(r,i)-.012,i)});for(let e=0;e<128;e++){let[e,t]=[a.range(-.92,.92)*P,a.range(-.9,.92)*I];p(e,m(e,t)+a.range(-.004,.012),t,a.gauss()*.42)}for(let e=0;e<9;e++)p(a.range(-.55,.45),-.012,I+a.range(.05,.32),a.gauss()*.12)}var L=([e,t,n],r)=>[e*Math.cos(r)+n*Math.sin(r),t,-e*Math.sin(r)+n*Math.cos(r)],R=Math.PI*2,it=[.118,.062,.03],at=[.12,.09,.055],ot=[.052,.036,.034],z=(e,t,n=.25)=>{let[r,i]=[Math.max(.35,1+t.gauss()*n),t.gauss()*.1];return[e[0]*r*(1+i),e[1]*r,e[2]*r*(1-i)]};function st(e,t,n,r,i){let a=[],o=(e,t)=>r.some(n=>Math.hypot(n.s-e,n.x-t)<n.r+.1),s=(e,r,s)=>{if(o(e,r)||n(r,e)>.62)return;let c=3+i.int(4),l=i.range(0,R);for(let n=0;n<c;n++){let o=l+n/c*R+i.gauss()*.35,u=Math.max(0,Math.sin(o)*Math.sign(r)),d=Math.min(s*i.range(.75,1.2),u>.35?Math.max(.3,(Math.abs(r)-.95)*1.1)/u:9),f={kind:`bracken`,root:[r+i.gauss()*.05,t(r,e)-.02,-e+i.gauss()*.05],yaw:o,lift:i.range(.7,1.35),bend:i.range(.7,2),roll:i.gauss()*.25,length:d*1.05,width:d*.7,loose:.035,colour:z(it,i),open:i.range(.6,1)};Math.abs(r)>2.6?a.push(f):et(a,f,i)}};for(let t of[-1,1])for(let n=.6;n<e-.6;n+=i.range(.7,2.1))s(n,t*(1.45+1.8*i.next()**1.5),i.range(.35,.75));for(let t=0;t<105;t++)s(i.range(-2.5,e+3),(i.chance(.5)?1:-1)*i.range(2.8,12),i.range(.5,1));for(let n=0;n<34;n++){let[n,r]=[i.range(-2,e+1),(i.chance(.5)?1:-1)*i.range(2.2,8)];if(!o(n,r))for(let e=0;e<5;e++){let e=i.range(.8,2),o=i.range(0,R),s=Math.max(0,Math.sin(o)*Math.sign(r));Math.abs(r)-s*e<1.2||a.push({kind:`blade`,root:[r,t(r,n)-.02,-n],yaw:o,lift:i.range(.7,1.25),bend:i.range(1.7,2.6),length:e,width:i.range(.007,.011),loose:.02,colour:z(ot,i),open:1})}}for(let n=0;n<70;n++){let[n,r]=[i.range(0,e+9),(i.chance(.5)?1:-1)*i.range(1.2,6)];if(o(n,r))continue;let s=i.range(.12,.34)*(n>e?1.5:1);for(let e=0;e<8;e++)a.push({kind:`blade`,root:[r+i.gauss()*.05,t(r,n)-.02,-n+i.gauss()*.05],yaw:i.range(0,R),lift:Math.PI/2-.7*i.next(),bend:i.range(.3,1.6),length:s*i.range(.6,1.3),width:i.range(.003,.005),loose:.06,colour:z(at,i),open:.9})}return a}function ct(e,t,n){let r=[];for(let i=0;i<e*58;i++){let i=n.gauss(),a=Math.sign(i)*(.28+Math.abs(i)*1.25),o=n.range(-1,e+2),s=n.range(.055,.115);r.push({kind:`dry`,flat:!0,root:[a,t(a,o)+.006,-o],yaw:n.range(0,R),lift:n.range(-.02,.55)*n.next(),bend:0,roll:n.gauss()*.5,length:s,width:s*n.range(.55,.8),loose:.02,colour:z(n.chance(.25)?[.15,.1,.05]:[.088,.05,.027],n,.35),open:.9})}return r}var lt=7.6,B={wide:27,behind:9,beyond:30},ut={half:1.12,high:1.28},[dt,V]=[-.17,.43],H=[-Math.sin(dt)*Math.cos(V),Math.sin(V),-Math.cos(dt)*Math.cos(V)];function en(e,t){let[n,r]=[A(t,9),A(t,1.7)];return(t,i)=>{let a=Math.abs(t),o=-.05*(1-O(.45,1.35,a+.12*r(i,3))),s=1-O(e+1,e+9,i),c=Math.max(0,a-8.2)*(.085+.055*n(t,-i))*s;return o+.017*r(t,-i)+.026*n(t,-i)*O(1,3,a)+Math.min(2.2,c)}}function tn(e,t){let[n,r,i]=[A(t,7),A(t,1.9),A(t,5)];return(t,a)=>{let o=Math.abs(t),s=Math.exp(-(((o-1.55)/.95)**2)),c=.55*Math.exp(-(((o-.38)/.2)**2)),l=.46*n(t*.9,-a*.36)+.2*r(t,-a)+.3*i(t,-a*.5),u=.3*O(3.6,7.5,o)+.4*O(e-1,e+5,a);return Math.min(1,Math.max(0,.33+.66*l+.27*Math.max(s,c)-u))}}function nn([e,t,n]){for(let r=2;r<24;r+=2){let[i,a]=[t-1.56,n+r],o=Math.hypot(e,i,a);if((e*H[0]+i*H[1]+a*H[2])/o>.9955)return!1}return Math.abs(e)>2.4||t>3.6||t<.5}function rn(e,t){return[[e+t.range(2.2,3.2),-t.range(5.2,6)],[e+t.range(1.4,2.6),t.range(5,5.8)],[e+t.range(6,8),t.range(7.6,8.8)],[e-t.range(.4,1.8),-t.range(8.4,9.2)],[e*.78,t.range(8.6,9.6)],[e*.62,-t.range(8.8,9.8)],[e*.38,t.range(9.6,11)],[e*.2,-t.range(9.6,11)]].flatMap(([e,n],r)=>[0,1].map(i=>({s:e+(i?t.range(.9,1.7):0),x:n+Math.sign(n)*(i?t.range(.7,1.5):0),kind:(r+i)%2,size:t.range(.95,1.07),number:t.next()})))}function an(e,t,n){let r=[],i=(e,n,i)=>r.every(t=>Math.hypot(t.s-e,t.x-n)>=i)&&t.every(t=>Math.hypot(t.s-e,t.x-n)>.9),a=(e,t,i,a,o=.045)=>{let s=n.gauss()*o;r.push({s:e,x:t,r:i,near:a,tall:n.range(13,19)*(.75+1.1*i),fork:a===2?n.range(.24,.36):n.range(.28,.48),lean:[a===2?Math.sign(t)*Math.abs(s):s,n.gauss()*o]})};for(let t of[-1,1])a(e+n.range(.1,.5),t*n.range(2.1,2.5),n.range(.3,.36),2,.09);let o=n.chance(.5)?1:-1;for(let t=n.range(1.6,3.2);t<e-3;t+=n.range(3.6,6.4))a(t,o*n.range(2.2,3.3),n.range(.22,.34),2),o=n.chance(.78)?-o:o;for(let t=0;t<260;t++){let[t,r]=[n.range(-B.behind,e+.8),(n.chance(.5)?1:-1)*n.range(3.4,8.2)];i(t,r,3.9)&&a(t,r,n.range(.13,.27),Math.abs(r)<5?2:1)}for(let t=0;t<1500;t++){let t=n.range(-B.behind-6,e+B.beyond),r=(n.chance(.5)?1:-1)*n.range(3,B.wide),o=t>e+1?4.4+.34*(t-e):8.4;Math.abs(r)<o||!i(t,r,n.range(1.7,2.9))||a(t,r,n.range(.11,.26),+(Math.abs(r)<11.5&&t<e+4),.07)}for(let e=-3.1;e<=3.2;e+=n.range(1.2,1.8))i(-3.4,e,1.1)&&a(-n.range(2.9,4.4),e,n.range(.14,.28),1);return r}var on=[.3,.315,.335],sn=[.03,.027,.026],U=[.215,.195,.18],cn=[.46,.38,.3];function ln(e,t){let n=en(e,t.fork(`earth`)),r=tn(e,t.fork(`pools`)),i=rn(e,t.fork(`watchers`)),a=an(e,i,t.fork(`trees`)),[o,s,c,l]=[new N(.82),new N(.8),new N(.8),new N(.5)],[u,d,f]=Array.from({length:3},()=>new de),p=[],m=t.fork(`grown`);for(let e of a)le(o,p,e,n(e.x,e.s),m,{bark:on,twig:sn,free:nn});let h=a.filter(({x:e})=>Math.abs(e)<lt+.6).map(e=>{let[t,n]=ce(e,1.3);return{s:n,x:t,r:e.r*1.08}}),g=un(e,h,t.fork(`chest place`));rt({wood:l,iron:d,gold:f},[g.x,n(g.x,g.s)+.015,-g.s],g.x<0?.42:-.42,t.fork(`chest`));let _=dn(o,e,[...h,g],n,t.fork(`log`)),v=er(o,e,[...h,g,..._],n,t.fork(`stumps`));tr(o,p,e,n,t.fork(`branches`)),nr(o,e,n,t.fork(`roots`)),rr(s,c,e,n,t.fork(`hurdles`)),ir(u,e,n,r);let y=[...h,g,..._,...v.map(({s:e,x:t,r:n})=>({s:e,x:t,r:n,low:!0}))],b=ue(e,v,[...h,g,..._],n,t.fork(`beasts`)),x=st(e,n,r,y,t.fork(`growing`)),C=ct(e,n,t.fork(`leaves`)),w=(e,t,r)=>t-n(e,-r),T=ar(n,a),E=[o,s,c,u,l,d,f];return{length:e,trees:a,watchers:i,stands:v,obstacles:y,perches:b,twigs:p,growing:x,fallen:C,earth:n,bark:o.finish(w),fence:s.finish(w),hurdle:c.finish(()=>1),ground:u.finish(T),chest:{wood:l.finish(w),iron:d.finish(()=>1),gold:f.finish(()=>1)},triangles:E.reduce((e,t)=>e+t.triangleCount,0)+S([...p,...x,...C])}}function un(e,t,n){let r=Math.min(7,e*.3),i={s:r,x:-1.7,room:-1};for(let e=0;e<60;e++){let[a,o]=[r+n.range(0,2.6),(e<40?-1:1)*n.range(1.52,1.95)],s=t.reduce((e,t)=>Math.min(e,Math.hypot(t.s-a,t.x-o)-t.r),1/0);if(s>i.room&&(i={s:a,x:o,room:s}),s>.95)break}return{s:i.s,x:i.x,r:.52,low:!0}}function dn(e,t,n,r,i){let a=e=>e.every(e=>n.every(t=>Math.hypot(t.s-e.s,t.x-e.x)>t.r+.42));for(let n=0;n<120;n++){let n=i.chance(.5)?1:-1,[o,s,c,l]=[i.range(t*.34,t*.78),n*i.range(2.3,2.9),i.range(-.55,.55),i.range(3.4,4.8)],u=e=>({s:o+Math.sin(c)*l*e,x:s+n*Math.cos(c)*l*e}),d=[.05,.3,.55,.8].map(u);if(!a(d))continue;let f=i.range(.24,.3),p=Array.from({length:9},(e,t)=>{let n=u(t/8);return[n.x,r(n.x,n.s)+f*.62+.05*Math.sin(t*1.3),-n.s]}),m=j(i,.08,U);D(e,p,e=>f*(1.05-.28*e),m,{sides:14,knots:i,uneven:.05,closed:!0});for(let t=0;t<9;t++){let a=t/9*Math.PI*2+i.gauss()*.2,o=i.range(.25,.7),[s,c,l]=p[0],u=[s-n*i.range(.05,.25),Math.max(r(s,-l)-.03,c+Math.sin(a)*o),l+Math.cos(a)*o];D(e,[[s+n*.05,c,l],[(s+u[0])/2,(c+u[1])/2+.05,(l+u[2])/2],u],e=>.075*(1-.8*e),m,{sides:5,knots:i,uneven:.12})}return d.map(e=>({...e,r:.42,low:!0}))}return[]}function er(e,t,n,r,i){let a=[],[o,s]=[5.6,19.6].map(e=>e*Math.min(1,t/36));for(let t=0;t<7;t++){let c=t%2?1:-1;for(let l=0;l<80;l++){let[l,u]=[o+(t+i.next())/7*(s-o),c*i.range(1.75,5.4)],d=i.chance(.55),f=d?i.range(.13,.19):i.range(.19,.28);if([...n,...a].some(e=>Math.hypot(e.s-l,e.x-u)<e.r+f+.55))continue;let p=d?i.range(1.35,2.15):i.range(.5,.95),[m,h]=[i.gauss()*.04,i.gauss()*.04],g=r(u,l),_=e=>[u+m*e,g+e,-l+h*e],v=j(i,.12,U),[y,b]=[d?i.range(.14,.32):.05,i.range(0,6.3)],x=Array.from({length:11},(e,t)=>y*(.5+.5*Math.cos(t/11*Math.PI*2-b))+i.range(-.06,.05)*(d?1:.4));if(e.sheet(11,6,v,(e,n,r)=>{let i=-(e%11)/11*Math.PI*2,[a,o]=[[-.2,1.5],[.04,1.34],[.18,1.12],[p*.5,1],[p,.93],[p-.02,.55],[p-.05,0]][n],s=n===4?a+x[e%11]*(d?1:.6):n===5?a+x[e%11]*.3:a,[c,l,u]=_(s),m=f*o*(1+.1*Math.sin(i*4+t)*(n<3?1:.3));[r.x,r.y,r.z]=[c+Math.cos(i)*m,l,u+Math.sin(i)*m],r.joint=n>4?.55:0}),d){let t=p*i.range(.55,.8),n=i.range(0,6.3),[r,a,o]=_(t);D(e,[[r,a,o],[r+Math.cos(n)*.22,a+.1,o+Math.sin(n)*.22],[r+Math.cos(n)*.34,a+.24,o+Math.sin(n)*.34]],e=>.045*(1-.45*e),v,{sides:6,knots:i,uneven:.08,closed:!0})}let S=x.indexOf(Math.max(...x)),C=-S/11*Math.PI*2,[w,T,E]=_(p+x[S]*(d?1:.6));a.push({s:l,x:u,r:f*1.1,low:!0,whole:!0,head:[w+Math.cos(C)*f*.9,T,E+Math.sin(C)*f*.9]});break}}return a}function tr(e,t,n,r,i){for(let a=0;a<n*1.1;a++){let o=a<n*.45,[s,c]=[i.range(-1,n+2),(i.chance(.5)?1:-1)*(o?i.range(.7,2.6):i.range(2.6,11))],[l,u]=[i.range(0,6.3),o?i.range(.4,1.1):i.range(.9,2.6)],d=u*i.range(.012,.02),f=[0,.35,.7,1].map(e=>{let[t,n]=[c+Math.cos(l+e*.5)*u*e,s+Math.sin(l+e*.5)*u*e];return[t,r(t,n)+d*.7+.07*u*Math.sin(e*Math.PI),-n]});if(f.some(([e])=>Math.abs(e)<.55))continue;D(e,f,e=>d*(1-.6*e),j(i,.2,U),{sides:5,closed:!0});let p=f[2];for(let e=0;e<2;e++)t.push({kind:`spray`,root:p,yaw:Math.atan2(-Math.cos(l),Math.sin(l))+i.gauss()*.6,lift:i.range(.05,.4),bend:i.range(0,.5),roll:i.gauss()*.7,length:u*i.range(.4,.75),width:u*i.range(.25,.4),loose:.004,colour:sn,open:.8})}}function nr(e,t,n,r){for(let i=r.range(1.4,3);i<t-1;i+=r.range(1.2,4.2)){let t=r.chance(.5)?1:-1,[a,o,s,c]=[r.range(1.3,2.3),-r.range(.1,2),r.gauss()*.7,r.range(.02,.055)],l=Array.from({length:9},(e,l)=>{let u=l/8,[d,f]=[t*(a+(o-a)*u)+r.gauss()*.03,i+s*(u-.5)*2+r.gauss()*.05];return[d,n(d,f)+(l===0||l===8?-.08:r.range(-.55,.42)*c),-f]});D(e,l,e=>c*(1.1-.5*e),j(r,.12,[.4,.35,.31]),{sides:6,knots:r,uneven:.12})}}function W(e,t,n,r,i,a){let o=()=>j(a,.2,cn),s=Math.max(3,Math.round((n-t)/.36)),c=(n-t)/s;for(let n=0;n<=s;n++){let s=t+n*c,{y:l,z:u}=i(s);D(e,[[s,l-.12,u],[s+a.gauss()*.01,l+r*.5,u],[s+a.gauss()*.02,l+r+a.range(.04,.16),u]],e=>.021-.004*e,o(),{sides:6,closed:!0})}for(let n=.07,l=0;n<r;n+=a.range(.066,.094),l++){if(a.chance(.07))continue;let r=a.range(.012,.018),u=Array.from({length:s*2+1},(e,r)=>{let o=t+r*c/2,s=i(o),u=r%2==0?((r/2+l)%2?1:-1)*.03:0;return[o,s.y+n+a.gauss()*.006,s.z+u]});D(e,[[u[0][0]-a.range(.02,.1),u[0][1],u[0][2]],...u,[u[u.length-1][0]+a.range(.02,.1),u[u.length-1][1],u[u.length-1][2]]],e=>r*(1.05-.3*(l%2?e:1-e)),o(),{sides:4})}}function rr(e,t,n,r,i){let{half:a,high:o}=ut;W(t,-a,a,o,()=>({y:.05,z:-n}),i);for(let t of[-1,1]){let s=t*(a+.16);D(e,[[s,-.3,-n],[s+.02*t,.8,-n],[s+.05*t,1.62,-n+.02]],e=>.075-.01*e,j(i,.1,cn),{sides:9,knots:i,uneven:.05,closed:!0});let c=a+.34;for(let a=0;a<3;a++){let s=c+i.range(1.6,2),l=.1*a*a+i.gauss()*.05,[u,d]=t<0?[-s,-c]:[c,s];W(e,u,d,o*i.range(.86,1.06),e=>({y:r(e,n+l),z:-n-l}),i),c=s+i.range(.06,.2)}}}var G=[0,.18,.36,.54,.72,.92,1.14,1.38,1.64,1.92,2.24,2.6,3,3.45,3.95,4.5,5.15,5.9,6.8,7.8,9,10.6,12.6,15,18,22,27,34,46];function ir(e,t,n,r){let i=[...G.slice(1).reverse().map(e=>-e),...G],a=[];for(let e=-16;e<-4;e+=1.5)a.push(e);for(let e=-4;e<t+4;e+=.42)a.push(e);for(let e=t+4,n=.6;e<t+62;e+=n,n*=1.22)a.push(e);e.sheet(i.length-1,a.length-1,{tone:[.5,.5,.5],number:.37},(e,t,o)=>{let s=r(i[e],a[t]);[o.x,o.y,o.z]=[i[e],n(i[e],a[t])-.03*s,-a[t]],o.joint=s})}function ar(e,t){let n=new Map,r=(e,t)=>Math.floor(e/2)*1e3+Math.floor(t/2);for(let e of t)if(!(Math.abs(e.x)>12))for(let t of[-2,0,2])for(let i of[-2,0,2]){let a=r(e.x+t,e.s+i);n.set(a,[...n.get(a)??[],e])}return(t,i,a)=>(n.get(r(t,-a))??[]).reduce((e,n)=>Math.min(e,Math.hypot(t-n.x,-a-n.s)-n.r*1.25),i-e(t,-a))}var or=[.15,.128,.11],sr={tone:[.004,.0035,.003],number:.1},K=[[-.05,.4,.36,0],[.06,.39,.35,0],[.3,.335,.295,0],[.62,.29,.25,0],[.95,.262,.215,.01],[1.18,.262,.2,.01],[1.32,.272,.185,0],[1.41,.248,.17,.005],[1.47,.185,.155,.02],[1.53,.148,.158,.035],[1.62,.138,.165,.045],[1.71,.122,.152,.035],[1.79,.088,.112,.005],[1.85,.04,.055,-.035],[1.87,.004,.006,-.055]];function cr(e,t){let n=new de,r=j(t,.05,or),[i,a]=[7+t.int(3),t.range(0,6.3)],o=K.map(([e,t,n])=>({y:e,halfX:t,halfZ:n,power:2.2}));n.loft(0,0,o,26,r,(e,{y:t},n)=>{let r=1+.085*Math.max(0,1-t/1.35)**.7*(Math.sin(e*i+a+t*.7)+.5*Math.sin(e*(i*2+1)-a));n.x*=r,n.z=n.z*r+(K.find(([e])=>e===t)?.[3]??0)});let s=e=>{let t=e/12*Math.PI*2;return[Math.sin(t)*.078,1.615+Math.cos(t)*.108,.2-.022*Math.cos(t)-.03*Math.sin(t)**2]};n.sheet(12,1,sr,(e,t,n)=>{[n.x,n.y,n.z]=t?[0,1.6,.205]:s(e)}),D(n,Array.from({length:13},(e,t)=>s(t)),.019,r,{sides:5,side:[0,0,1]});let[c,l]=e===0?[[.33,1.3,.26],[.37,2.02,.2]]:[[-.05,1.12,.34],[-.17,1.98,.36]],u=e=>[c[0]+(l[0]-c[0])*e,c[1]+(l[1]-c[1])*e,c[2]+(l[2]-c[2])*e],d=j(t,.08,[.2,.16,.12]);D(n,[u(-.75),u(.2),u(.86)],.017,d,{sides:5,closed:!0}),D(n,[u(.78),u(.84),u(.95),u(1)],e=>.03+.02*Math.sin(Math.min(1,e*1.25)*Math.PI),{tone:[.05,.04,.03],number:.4},{sides:7,knots:t,uneven:.12,closed:!0});let f=(e,i)=>{let a=[(e[0]+i[0])/2+.06*Math.sign(e[0]),Math.min(e[1],i[1])-.1,(e[2]+i[2])/2+.02];D(n,[e,a,i],e=>.078+.034*e,r,{sides:8,knots:t,uneven:.05,closed:!0}),D(n,[i,[i[0]*.98+c[0]*.02,i[1]+.05,i[2]+.045]],.036,{tone:[.26,.19,.145],number:.5},{sides:5,closed:!0})};if(e===0)f([.22,1.33,.03],[c[0]-.02,c[1]-.04,c[2]-.05]);else for(let e of[-1,1])f([e*.22,1.33,.04],[c[0]+e*.035,c[1]+e*.05,c[2]-.04]);let p=n.finish((e,t)=>Math.max(0,t)+.05);return{shape:b(p,[{x:l[0],y:l[1]+.12,z:l[2],tall:.3}]),flame:l}}var q={round:4,high:.88,ground:.045},lr=2048*q.round/(Math.PI*2),[J,Y]=[2048,1024],ur=[{colour:`#00f`,many:34,tall:[.16,.27],thick:4.5,deep:6,ride:.03},{colour:`#0f0`,many:21,tall:[.28,.46],thick:8,deep:7,ride:.085},{colour:`#f00`,many:10,tall:[.5,.78],thick:16,deep:8,ride:.175}];function dr(t,n){let r=document.createElement(`canvas`);[r.width,r.height]=[J,Y];let a=r.getContext(`2d`);a.fillStyle=`#000`,a.fillRect(0,0,J,Y),a.globalCompositeOperation=`lighter`,a.lineCap=`round`;let o=Y*(1-q.ground);for(let{colour:e,many:n,tall:r,thick:i,deep:s,ride:c}of ur){let[l,u]=[c*lr,J-2*c*lr],d=t.fork(e);a.strokeStyle=e;for(let e=0;e<n;e++){let t=l+(e+.5+d.range(-.42,.42))/n*u,c=d.range(r[0],r[1])/q.high*Y,f=ei(t,o+12,c,i*d.range(.6,1.25),s,d);for(let e of[-J,0,J])if(!(t+e<-c||t+e>J+c))for(let{from:t,to:n,wide:r}of f)a.lineWidth=r,a.beginPath(),a.moveTo(t[0]+e,t[1]),a.lineTo(n[0]+e,n[1]),a.stroke()}let[f,p]=[d.int(5)+7,d.range(0,6.3)];for(let e=0;e<J;e+=d.range(1.2,4)){let t=e/J*Math.PI*2,n=.42+.34*Math.sin(t*f+p)+.24*Math.sin(t*(f*2+3)-p),r=Math.max(.1,n)*d.range(.35,1.1)*(13+i*2),s=d.gauss()*.75;a.lineWidth=d.range(.8,2),a.beginPath(),a.moveTo(e,o+14),a.quadraticCurveTo(e+s*r*.15,o-r*.7,e+s*r,o-r*d.range(.55,1)),a.stroke()}}let s=new i(r);return Object.assign(s,{wrapS:l,minFilter:e,magFilter:p,generateMipmaps:!0,anisotropy:n}),s}function ei(e,t,n,r,i,a){let o=[],s=(e,t,n,r,c)=>{let l=e,u=c>i-1?5:3;for(let e=0;e<u;e++){t+=a.gauss()*(c>i-1?.035:.16);let d=[l[0]+Math.sin(t)*n/u,l[1]-Math.cos(t)*n/u];o.push({from:l,to:d,wide:Math.max(.8,r*(1-.34*e/u))}),l=d,c>1&&c<i&&a.chance(.42)&&s(l,t+(a.chance(.5)?1:-1)*a.range(.5,1.1),n*a.range(.35,.6),r*.42,Math.min(c-1,3))}if(c<=1)return;let d=c>i-1||a.chance(.3)?3:2,f=c>i-1?.55:.48;for(let e=0;e<d;e++){let o=(t+(e/(d-1)-.5)*2*f+a.gauss()*.14)*.9;s(l,o,n*a.range(.56,.8)*(c>i-1?.62:1),r*a.range(.5,.68),c-1)}};return s([e,t],a.gauss()*.06,n*a.range(.34,.48),r,i),o}var ti=`// The ground of the wood: black earth and the leaves of many autumns, a track trodden into it, and
// rain that stands wherever it is low. The water shows the sky, the moon, and a long streak for every torch.
#include "seen"
#include "stone"
#include "heaven"

uniform vec4 uSoles[8];        // where something stands: xz, radius, how firmly
uniform vec4 uTorches[TORCHES]; // where theirs burn, and how strongly
#ifdef FIRELIT
in float vFire;
#endif
layout(location = 0) out vec4 outColor;

// The same leaves again, turned and larger: they never come round.
void layAgain(inout Skin skin, vec3 P, vec3 N, float share) {
  mat2 turn = mat2(0.788, 0.616, -0.616, 0.788);
  vec2 b;
  Skin other = Skin(vec3(0.0), N, 0.0, 0.0, 0.0);
  lay(other, turn * P.xz / (uTile * 1.31) + 0.37, turn * dFdx(P.xz) / (uTile * 1.31), turn * dFdy(P.xz) / (uTile * 1.31), 1.0, b);
  b = b * turn;
  skin.color = mix(skin.color, other.color, share);
  skin.open = mix(skin.open, other.open, share);
  skin.rough = mix(skin.rough, other.rough, share);
  skin.height = mix(skin.height, other.height, share);
  skin.normal = normalize(mix(skin.normal, normalize(N + vec3(b.x, 0.0, b.y)), share));
}

void main() {
  vec4 tint = clamp(vTint, 0.0, 1.0);
  vec3 N = normalize(vNormal), toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d;
  vec4 slow = texture(tMacro, vPos.xz * 0.043), quick = texture(tMacro, vPos.xz * 0.27 + 0.4), small = texture(tMacro, vPos.xz * 1.17 + 0.15);

  Skin skin = laidFromAbove(vPos, N);
  layAgain(skin, vPos, N, smoothstep(0.42, 0.58, texture(tMacro, vPos.xz * 0.19 + 0.7).b + 0.3 * (skin.height - 0.5)));
  // Where feet went for a hundred years there are few leaves, and what lies there has been trodden to mud.
  float track = 1.0 - smoothstep(0.42, 1.05, abs(vPos.x) + 0.34 * (quick.r - 0.5) + 0.16 * (small.g - 0.5));
  vec3 leaves = skin.color * mix(vec3(0.92, 0.90, 0.88), vec3(1.30, 1.10, 0.92), smoothstep(0.35, 0.7, quick.g)) * (0.70 + 0.75 * slow.a);
  vec3 mud = vec3(0.034, 0.028, 0.022) * (0.6 + 0.8 * small.r) + skin.color * 0.30;
  vec3 albedo = mix(leaves, mud, track * 0.8) * tint.rgb * 2.0;

  // Rain: the mesh says where it runs together, leaves and clods stand out of it.
  float lies = vStone.y + 0.34 * (quick.b - 0.5) + 0.12 * (small.a - 0.5) + 0.26 * (0.5 - skin.height) * (1.0 - 0.5 * track);
  float water = smoothstep(0.505, 0.535, lies);
  float damp = clamp(0.42 + 0.75 * smoothstep(0.22, 0.54, lies), 0.0, 1.0);
  float open = tint.a / (1.0 - 0.62 * vStone.y) * skin.open;
  for (int i = 0; i < 8; i++) {
    if (uSoles[i].w <= 0.0) continue;
    vec2 to = vPos.xz - uSoles[i].xy;
    float r2 = dot(to, to) / (uSoles[i].z * uSoles[i].z);
    float cover = uSoles[i].w * (0.70 * exp(-r2 * 1.6) + 0.30 * exp(-r2 * 0.16));
    open *= 1.0 - cover;
    albedo *= 1.0 - 0.5 * cover;
  }
  albedo *= mix(1.0, 0.52, damp);

  vec3 color = shade(vPos, skin.normal, V, albedo, mix(skin.rough, 0.50, damp), 0.035, open);
  // Every wet leaf that happens to face the lens sends the torch straight back; and some of them the moon.
  vec3 leaf = normalize(skin.normal + (skin.normal - N) * 1.6);
  color += shade(vPos, leaf, V, vec3(0.0), 0.30, 0.10 * damp, open);
  float shines = glint(leaf, uMoon.xyz, V, 0.24);
  color += uMoonLight * (albedo * 1.15 * max(dot(skin.normal, uMoon.xyz), 0.0) + 0.045 * shines * damp) * open;
#ifdef FIRELIT
  color += uFlame * (albedo * clamp(vFire, 0.0, 40.0)) * open;
#endif

  if (water > 0.0) {
    vec2 swell = (texture(tMacro, vPos.xz * 0.9 + uTime * vec2(0.013, 0.009)).rg - 0.5) * 0.020 + (texture(tMacro, vPos.xz * 3.1 - uTime * vec2(0.02, 0.03)).rg - 0.5) * 0.008;
    vec3 M = normalize(vec3(swell.x, 1.0, swell.y));
    vec3 R = reflect(-V, M);
    R.y = max(R.y, 0.012);
    float away = pow(1.0 - clamp(dot(M, V), 0.0, 1.0), 5.0), mirrors = 0.05 + 0.95 * away;
    float turn = atan(R.x, -R.z), slope = R.y / max(length(R.xz), 1e-3);
    // The trunks stand in it too: dark bars, broken by every breath of air.
    float bars = texture(tMacro, vec2(turn * 1.9, 0.37)).g * 0.6 + texture(tMacro, vec2(turn * 6.3, 0.11 + slope * 0.1)).b * 0.4;
    vec3 image = skyAt(R, 0.0) * mix(1.0, 0.42, smoothstep(0.44, 0.56, bars) * smoothstep(0.03, 0.16, abs(turn))) + emberAt(turn, slope) * 1.2 + dawnAt(turn, slope);
    for (int i = 0; i < TORCHES; i++) {
      vec3 to = uTorches[i].xyz - vPos;
      float far = length(to);
      to /= far;
      // As wide as the flame, and as long as the ripples make it.
      vec2 off = vec2(length(cross(vec3(R.x, 0.0, R.z), vec3(to.x, 0.0, to.z))) + step(dot(R.xz, to.xz), 0.0), R.y - to.y);
      image += uFlame * uTorches[i].w * 2.4 * exp(-off.x * off.x * 2600.0 - off.y * off.y * 90.0) * exp(-uHaze * far);
    }
    vec3 under = color * 0.30 + shade(vPos, M, V, vec3(0.0), 0.09, 0.03, 1.0);
    color = mix(color, under + image * mirrors * mix(0.5, 1.0, open), water);
  }
  // Far off it goes over into the mist that they stand in, and has no edge.
  float clear = clearAir(d);
  outColor = vec4(max(vec3(0.0), color) * clear + (uMist + emberAt(atan(-V.x, V.z), 0.0) * 0.45 * smoothstep(7.0, 30.0, d)) * (1.0 - clear), d);
}
`,ni=`in vec2 vAt;
in vec3 vHalo;
uniform sampler2D tMacro;
uniform vec3 uFlame;
uniform float uHaze;
uniform float uTime;
layout(location = 0) out vec4 outColor;

void main() {
  float r = length(vAt);
  if (r > 1.0) discard;
  // The mist lies low: under the flame there is more of it to be lit.
  float smoke = 0.55 + 0.9 * texture(tMacro, vAt * 0.31 + vHalo.y * 7.0 + uTime * vec2(0.010, -0.014)).r;
  float ball = pow(1.0 - r, 2.2) * (0.80 - 0.35 * vAt.y) + 0.9 * exp(-r * 13.0);
  outColor = vec4(uFlame * vHalo.x * ball * smoke * exp(-uHaze * vHalo.z), 0.0);
}
`,ri=`// The mist round a torch, lit by it: a soft ball that always turns to the lens.
in vec4 halo;      // which torch, how large, how strongly, a number of its own
uniform vec4 uTorches[TORCHES];
out vec2 vAt;
out vec3 vHalo;

void main() {
  vec4 torch = uTorches[int(halo.x + 0.5)];
  vec4 seen = viewMatrix * vec4(torch.xyz, 1.0);
  seen.xy += position.xy * halo.y;
  vAt = position.xy;
  vHalo = vec3(torch.w * halo.z, halo.w, length(seen.xyz));
  gl_Position = projectionMatrix * seen;
}
`,ii=`// The sky over the wood: one sees it between the branches, and the rain on the ground shows it again.
uniform vec3 uHigh;        // straight above
uniform vec3 uLow;         // at the horizon
uniform vec4 uMoon;        // the way to it, and how large it is (radians)
uniform vec3 uMoonLight;   // what it gives the clouds
uniform vec3 uEmber;       // what all their torches together give the mist
uniform float uDawn;       // 0 night .. 1 morning, behind the way out
uniform float uTime;

// The mist between the trunks, lit from below: it lies low, and less of it straight ahead and behind.
vec3 emberAt(float turn, float slope) {
  float side = abs(turn);
  float many = mix(0.40, 1.0, smoothstep(0.04, 0.24, side)) * (1.0 - 0.60 * smoothstep(1.5, 2.6, side));
  float drifts = texture(tMacro, vec2(turn * 0.9 + uTime * 0.002, slope * 1.1)).r;
  // It hangs in banks: where nobody stands it is nearly dark.
  float banks = smoothstep(0.30, 0.68, texture(tMacro, vec2(turn * 0.37 + 0.2, 0.61)).g * 0.6 + texture(tMacro, vec2(turn * 1.7, 0.23)).b * 0.4);
  return uEmber * (many * (0.30 + 0.95 * banks) * exp(-max(slope, 0.0) * (7.0 + 6.0 * drifts)) * (0.50 + 1.0 * drifts));
}

vec3 dawnAt(float turn, float slope) {
  return vec3(1.0, 0.86, 0.66) * (uDawn * exp(-turn * turn * 2.2) * (exp(-max(slope, 0.0) * 5.5) + 0.10 * exp(-max(slope, 0.0) * 1.6)));
}

// Torn clouds on a flat sheet far above, and a full moon behind them. \`fine\`: 0 as still water shows it.
vec3 skyAt(vec3 D, float fine) {
  float up = max(D.y, 0.0);
  vec3 color = mix(uLow, uHigh, 1.0 - exp(-up * 3.4));
  vec2 sheet = D.xz / (up + 0.12) * 0.86;
  vec2 drift = uTime * 0.0016 * vec2(0.8, 0.6);
  float cloud = texture(tMacro, sheet * 0.055 + drift).r * 0.56 + texture(tMacro, sheet * 0.145 - drift * 1.7 + 0.3).g * 0.32;
  if (fine > 0.0) cloud += (texture(tMacro, sheet * 0.41 + drift * 2.6 + 0.6).b * 0.18 + texture(tMacro, sheet * 0.97 - drift * 3.0).a * 0.13) * fine;
  else cloud += 0.15;
  float torn = smoothstep(0.42, 0.68, cloud);
  color *= 0.52 + 0.86 * torn;

  // Where they are thin it shines through them, and their rims are bright.
  float to = max(dot(D, uMoon.xyz), 0.0);
  float off = length(cross(D, uMoon.xyz));
  float thin = 0.34 + 0.40 * torn + 2.3 * torn * (1.0 - torn);
  color += uMoonLight * (0.16 * pow(to, 9.0) + 0.55 * pow(to, 70.0) + 1.5 * pow(to, 640.0)) * thin;
  float face = smoothstep(uMoon.w, uMoon.w * 0.90, off) * step(0.0, to);
  if (face > 0.0) {
    // Its seas are a little darker.
    vec2 at = vec2(dot(D, normalize(vec3(-uMoon.z, 0.0, uMoon.x))), D.y - uMoon.y) / uMoon.w;
    float seas = 0.70 + 0.55 * texture(tMacro, at * 0.16 + 0.37).r;
    color += uMoonLight * 26.0 * face * seas * mix(1.0, 0.22, smoothstep(0.35, 0.95, torn));
  }
  return color;
}
`,ai=`// Behind the real trees: the wood as far as one sees, three rows deep, torchlight in the mist
// between them, and the sky.
in vec3 vWay;
uniform sampler2D tMacro;
uniform sampler2D tWood;     // three rows of bare trees, the nearest in red, the farthest in blue (far-wood.ts)
uniform vec3 uWoodShape;     // how often they come round, how high the picture is (as a slope), and where the ground is in it
uniform vec3 uMist;
#include "heaven"
layout(location = 0) out vec4 outColor;

vec2 aheadOf(vec3 D) {
  return vec2(atan(D.x, -D.z), D.y / max(length(D.xz), 1e-3));
}

// Straight ahead every row has its ride: that is where its picture begins.
float woodAt(vec2 at, vec2 dx, vec2 dy, int row) {
  vec2 size = vec2(uWoodShape.x / 6.2831853, 1.0 / uWoodShape.y);
  vec2 uv = vec2(at.x * size.x, at.y * size.y + uWoodShape.z);
  return textureGrad(tWood, vec2(uv.x, min(uv.y, 0.995)), dx * size, dy * size)[row] * smoothstep(0.995, 0.93, uv.y);
}

// People who are too far away to be more than a flame and a hood beside it.
vec3 torchesAt(vec2 at, float many, float seed, float high, inout vec3 color) {
  float x = (at.x / 6.2831853 + 0.5) * many, cell = floor(x);
  vec3 own = fract(sin(vec3(cell, cell + 57.0, cell + 113.0) * 12.9898 + seed) * 43758.5453);
  if (own.z > 0.62 || abs((cell + 0.5) / many - 0.5) * 6.2831853 < 0.075) return vec3(0.0);
  float across = (fract(x) - 0.32 - 0.36 * own.x) * 6.2831853 / many, up = at.y - high * (0.75 + 0.5 * own.y);
  float beat = uTime * (7.0 + 4.0 * own.y) + own.x * 40.0;
  float burns = 0.80 + 0.14 * sin(beat) + 0.10 * sin(beat * 2.3 + 1.0);
  // Whoever holds it: shoulders, and a hood.
  vec2 body = vec2(across - high * 0.36 * (own.x > 0.5 ? 1.0 : -1.0), at.y);
  float cloak = smoothstep(high * 0.26, high * 0.20, abs(body.x) * (1.0 + 1.6 * smoothstep(-high * 0.2, high * 0.55, body.y))) * smoothstep(high * 0.58, high * 0.50, body.y);
  color *= 1.0 - 0.74 * cloak;
  float tongue = up / (high * 0.62), wide = high * 0.10 * sqrt(max(1.0 - tongue, 0.0));
  float flame = smoothstep(wide, wide * 0.3, abs(across + 0.12 * high * tongue * sin(beat * 0.7))) * step(0.0, tongue) * step(tongue, 1.0);
  float r2 = (across * across + up * up) / (high * high);
  return burns * (vec3(1.0, 0.56, 0.20) * 2.6 * flame + vec3(1.0, 0.42, 0.12) * (0.16 * exp(-r2 * 0.9) + 0.030 * exp(-r2 * 0.10)));
}

void main() {
  vec3 D = normalize(vWay);
  vec2 at = aheadOf(D);
  // How fast they change from pixel to pixel; the turn itself jumps behind the player.
  vec3 Dx = dFdx(D), Dy = dFdy(D);
  float flat_ = max(dot(D.xz, D.xz), 1e-4);
  vec2 dx = vec2((D.x * Dx.z - D.z * Dx.x) / flat_, dFdx(at.y)), dy = vec2((D.x * Dy.z - D.z * Dy.x) / flat_, dFdy(at.y));

  vec3 color = skyAt(D, 1.0) + dawnAt(at.x, at.y);
  if (at.y < 0.95) {
    vec3 ember = emberAt(at.x, at.y);
    vec3 veil = uLow * 0.60 + ember + 0.45 * dawnAt(at.x, at.y);
    color = mix(color, veil, 0.60 * woodAt(at, dx, dy, 2));
    color += ember * 0.80;
    color += torchesAt(at, 118.0, 5.3, 0.011, color) * 0.75;
    color = mix(color, veil * 0.36, 0.84 * woodAt(at, dx, dy, 1));
    color += torchesAt(at, 74.0, 3.1, 0.016, color) + ember * 0.45;
    color = mix(color, veil * 0.12, 0.93 * woodAt(at, dx, dy, 0));
    color += torchesAt(at, 41.0, 9.7, 0.026, color);
  }
  // Under the horizon there is nothing but mist.
  color = mix(color, uMist, smoothstep(0.002, -0.014, at.y));
  outColor = vec4(color, 90.0);
}
`,X={high:[.0017,.006,.0102],low:[.005,.011,.0152],moon:[.048,.057,.054]},Z=[.041,.011,.0019],oi=[.026,.0086,.0022],Q=1.5,si=.0185,ci=6,$=16,li=e=>ee(e.replace(`#include "heaven"`,()=>ii)),ui=class e{wood;kit=`moonwood`;mirrored=!1;room=1.12;mood={ambient:[.0011,.0019,.0024],haze:.03,far:120,day:[1,.94,.84],flame:[1,.36,.075],look:{thick:26e-5,flashAir:.3}};scene=new u;length;exit={open:0};ground;soles=Array.from({length:8},()=>new f(0,0,.2,0));stretches;foliage;lowMist;dust;hurdle;robes;company;flames;farWood;torches={value:Array.from({length:$},()=>new f)};far=y();near=y();dawn={value:0};time={value:0};spot=new d;ahead=new d;static async build(t,{recipe:n,rng:r}){if(!(`length`in n))throw Error(`A wood has to be told how long it is`);let i=ln(n.length,r.fork(`wood`));await _();let a=i.watchers.map(({s:e,x:t,size:n})=>({x:t*.98,y:i.earth(t,e)+2.1*n,z:-e}));for(let e of[i.bark,i.ground])v(e,a),await _();for(let e of[`bark`,`leaves`,`wood`,`iron`])t.tile(e),await _();let o=dr(r.fork(`far`),Math.min(4,t.gl.capabilities.getMaxAnisotropy()));return await _(),new e(t,i,o,r)}constructor(e,t,n,r){this.wood=t;let{macro:i}=e,a=t.length/ci;this.length=t.length,this.ground={obstacles:t.obstacles,perches:t.perches},this.farWood=n,this.stretches=new oe(t.length,ci);let c={uHigh:{value:new d(...X.high)},uLow:{value:new d(...X.low)},uMoon:{value:new f(...H,si)},uMoonLight:{value:new d(...X.moon)},uEmber:{value:new d(...Z)},uDawn:this.dawn,uTime:this.time},l=e.tile(`leaves`);this.stretches.add(t.ground,new s({glslVersion:o,vertexShader:T,fragmentShader:li(ti),side:0,defines:{FIRELIT:1,TORCHES:$},uniforms:{...M,...c,uMist:w,tMacro:{value:i},uBump:{value:1.45},uWet:{value:1},tColor:{value:l.color},tDetail:{value:l.detail},uTile:{value:l.metres},uSoles:{value:this.soles},uTorches:this.torches,uFar:this.far}}),{seenFar:!0}),this.stretches.add(t.bark,E({tile:e.tile(`bark`),macro:i,wrapped:!0,bump:1.25,fires:{far:this.far},damp:{rises:1.1,rising:.7,runs:.75,moss:.6}}),{seenFar:!0});let u={tile:e.tile(`wood`),macro:i,bump:1.4},p={...u,wrapped:!0,damp:{rises:.5,rising:.5,runs:.4,moss:.5}};this.stretches.add(t.fence,E(p),{seenFar:!0}),this.hurdle=new re(t.hurdle,E(p),1),this.stretches.add(t.chest.wood,E({...u,wrapped:!0,damp:{rises:.25,rising:.6,runs:.5,moss:.25}})),this.stretches.add(t.chest.iron,E({tile:e.tile(`iron`),macro:i,bump:.7,shine:.05})),this.stretches.add(t.chest.gold,E({tile:{...u.tile,metres:.5},macro:i,bump:.3,shine:.2})),this.foliage=new C(e),this.foliage.plant(t.twigs,this.stretches,a,r.fork(`twigs`),{seenFar:!0}),this.foliage.plant([...t.growing,...t.fallen],this.stretches,a,r.fork(`growing`)),this.robes=[0,1].map(e=>cr(e,r.fork(`robe ${e}`))),this.company=this.robes.map(({shape:e},n)=>new re(e,E({tile:{...u.tile,metres:.35},macro:i,bump:.6,shine:.02,fires:{far:this.near}}),t.watchers.filter(e=>e.kind===n).length));let m=t.watchers.map(({s:e,x:t,size:n})=>({x:t,y:2,z:-e,tall:.46*n,wide:.13,wild:.85,strength:Q}));this.flames=[m.slice(0,$/2),m.slice($/2)].map((e,t)=>new x(i,e,r.fork(`flames ${t}`)));let h=se(new s({glslVersion:o,vertexShader:te,fragmentShader:li(ai),depthWrite:!1,uniforms:{...c,uMist:w,tMacro:{value:i},tWood:{value:n},uWoodShape:{value:new d(q.round,q.high,q.ground)}}}));h.renderOrder=5,this.lowMist=new ne(i,{high:.8,thick:.03,torn:.85,speed:1.1,pale:.052}),this.dust=new g(r.fork(`dust`),Math.min(e.largestPoint,160)),this.scene.add(this.stretches.group,h,this.hurdle.mesh,...this.company.map(({mesh:e})=>e),this.halos(e,r),...this.flames.map(({mesh:e})=>e),this.lowMist.group,this.dust.points)}halos({macro:e},t){let i=new r;i.setAttribute(`position`,new a(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),i.setIndex([0,1,2,0,2,3]),i.setAttribute(`halo`,new n(new Float32Array(this.wood.watchers.flatMap((e,n)=>[n,t.range(2.3,3.2),.07,t.next()])),4)),i.instanceCount=this.wood.watchers.length;let l=new c(i,new s({glslVersion:o,vertexShader:ri,fragmentShader:ni,defines:{TORCHES:$},...m,uniforms:{...M,uTorches:this.torches,tMacro:{value:e},uTime:this.time}}));return l.frustumCulled=!1,l.renderOrder=6,l}prepare({time:e},n){let{open:r}=this.exit;this.time.value=e,this.dawn.value=.5*r,n.getWorldDirection(this.ahead);let i=Math.abs(Math.atan2(this.ahead.x,-this.ahead.z)),a=(.4+.6*Math.min(1,i/.5))*(1-.5*Math.min(1,Math.max(0,i-1.5))),o=.055*r*Math.max(0,Math.cos(i))**3;w.value.set(X.low[0]*.55+Z[0]*.2*a+o,X.low[1]*.55+Z[1]*.2*a+o*.94,X.low[2]*.55+Z[2]*.2*a+o*.84),M.uDay.value.set(0,2.4,-this.length-6,r*40),this.watch(e,n),this.foliage.stir(e),this.lowMist.drift(e),this.dust.drift(n,e);let s=1.66*r**1.4+.008*Math.sin(e*1.1)*Math.max(0,Math.sin(e*.27)),c=new t().makeTranslation(-ut.half-.1,0,-this.length);this.hurdle.places[0].copy(c).multiply(new t().makeRotationY(s)).multiply(c.invert()),this.stretches.reach(n.position,r>0?[{s:this.length,far:15}]:[])}watch(e,{position:n}){let{watchers:r,earth:i}=this.wood,a=[0,0],o=oi.map(t=>t*(.94+.06*Math.sin(e*3.1)*Math.sin(e*1.7)));for(let e of[...this.far.value,...this.near.value])e.set(0,0,0,0);r.forEach(({s:r,x:o,kind:s,size:c,number:l},u)=>{let d=this.company[s].places[a[s]++],f=.012*Math.sin(e*(.5+.3*l)+l*40);d.makeRotationY(Math.atan2(n.x-o,n.z+r)+.1*Math.sin(e*.21+l*20)).multiply(new t().makeRotationZ(f)),d.scale(this.spot.setScalar(c)).setPosition(o,i(o,r)-.02,-r),this.spot.set(...this.robes[s].flame).applyMatrix4(d);let p=$/2;this.flames[Math.floor(u/p)].move(u%p,this.spot.x,this.spot.y,this.spot.z);let m=h(e,l)+.12*Math.sin(e*11+l*50)*Math.sin(e*4.7+l*9);this.torches.value[u].set(this.spot.x,this.spot.y+.18,this.spot.z,Q*m),this.far.value[u%8>>2].setComponent(u&3,Q*12*m)}),this.near.value[0].x=.55*Q*12;for(let t of this.flames)t.burn(e,n);for(let e of M.uCandles.value)e.set(0,0,0,0);M.uGlow.value.set(o[0],o[1],o[2],9)}dispose(){this.foliage.dispose(),this.farWood.dispose(),ae(this.scene)}},di=(e,t)=>ui.build(e,t);export{di as make};