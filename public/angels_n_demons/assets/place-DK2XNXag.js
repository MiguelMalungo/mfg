import{A as e,M as t,N as n,_n as r,a as i,i as a,in as o,k as s,nn as c,q as l,tn as u,vn as d,yn as f}from"./three.core-CX-HbF2M.js";import{t as p}from"./bake-Nj3jGyph.js";import{c as m,l as h,r as g,t as _}from"./plumes-lj0_P0M5.js";import{t as v}from"./feather-tile.frag-DdHUWPx3.js";import{a as y,l as b,n as x,t as S}from"./surfaces-0j-rpsZS.js";import{c as C,l as w,o as T,s as E,u as D}from"./feather-mesh-C_Fpinar.js";import{n as O,r as k,t as ee}from"./sky-QUmpQK6d.js";import{t as te}from"./sun-D6vbGwVE.js";import{n as ne,t as re}from"./ease-WNsE76jG.js";import{o as A,r as ie,t as ae}from"./surface.vert-BgNHbX5I.js";import{t as oe}from"./foliage-BMPq68XM.js";import{_ as j,g as se,i as ce,m as M,n as le,p as N,t as ue,u as P}from"./stretches-D0oGmKmN.js";import{a as de}from"./surfaces-DPtTIPj7.js";import{r as F}from"./light-BKrLYgNe.js";import{n as et,r as tt,t as nt}from"./wing--KCy8QOf.js";import{t as rt}from"./masonry-DeGYeOVu.js";import{t as it}from"./stubble.frag-DPLfIHTx.js";var at=22.8,ot=new nt(4.3,3.1),I=new nt(5.7,4.3),st=new nt(4.3,3.2),ct=[`left`,`right`,`middle`,`front`,`aside`,`flank`,`far`,`train`,`behind`,`collar`,`belt`,`skirt`],lt=e=>ct.indexOf(e),ut=ct.slice(0,9),dt={left:{lead:1,chord:4.7,thick:.62,flight:[6,10],broad:[1.7,2.3],sweep:[1.46,.5],rest:[[-2.6,23.2,-2.2,.3,0,-1],[-4.6,28.8,-2.8,.25,.05,-1],[-6,34.4,-3.2,.15,.1,-1],[-8.2,39.2,-3.6,.1,.15,-1],[-12,42.9,-4.2,0,.2,-1]],folded:[[-2.8,24.6,-2,-.7,.3,-.5],[-5.2,22.9,-2.4,-.85,.3,-.45],[-6.3,18.6,-2.4,-.9,.05,-.45],[-6.3,13.9,-2.2,-.9,0,-.45],[-5.7,9.8,-1.8,-.9,-.1,-.45]],spread:[[-2.6,24,-2.2,0,.5,-1],[-6.6,25.7,-2.8,0,.45,-1],[-11,26.8,-3.2,0,.4,-1],[-15.2,26.8,-3.5,0,.35,-1],[-19.4,25.6,-3.8,0,.3,-1]],sky:[[.3,.1,.34],[1,1,1]]},right:{lead:-1,chord:4.9,thick:.64,flight:[7.8,11],broad:[2.1,2.3],sweep:[.86,.16],rest:[[2.6,24,-1.2,-.3,0,-1],[3.7,28.6,-1.7,-.2,.05,-1],[4,33.4,-2.1,-.1,.1,-1],[4.8,38.4,-2.6,0,.15,-1],[6.4,43,-3.2,0,.2,-1]],folded:[[3,25,-.6,.6,.4,.4],[5.4,23.2,1.2,.7,.3,.6],[6.2,18.7,2.4,.75,.05,.6],[6,13.9,2.6,.75,0,.6],[5.2,9.8,2.4,.75,-.1,.6]],spread:[[3,24.4,-1.4,0,.5,-1],[7,26.2,-2,0,.45,-1],[11.4,27.2,-2.4,0,.4,-1],[15.6,27.2,-2.6,0,.35,-1],[19.8,26,-2.9,0,.3,-1]],sky:[[.12,.34,.3],[1,1,1]]},middle:{lead:-1,chord:5.4,thick:.86,flight:[6,10.4],broad:[1.5,2.4],sweep:[1.58,.46],rest:[[.5,23.9,2.5,.35,0,1],[1,30,2.7,.24,.04,1],[.8,36.6,2.3,.12,.08,1],[-.8,42.9,1.4,.05,.2,1],[-3.6,48.4,.2,0,.3,1]],folded:[[.2,25.9,3,0,.8,.8],[-2.8,24.3,5.2,-.1,.4,1],[-3.7,19.6,6.1,-.1,.05,1],[-3.5,14.7,6,-.05,0,1],[-2.6,10.4,5.6,0,-.1,1]],spread:[[.4,24.8,2.9,0,.5,1],[-4.2,26.6,4.2,0,.45,1],[-9,27.5,4.7,0,.4,1],[-13.8,27.2,4.6,0,.35,1],[-18.2,25.6,4.2,0,.3,1]],sky:[[.62,.56,.12],[1,1,1]]},front:{lead:1,chord:5.4,thick:.9,flight:[4.3,9.6],broad:[1.5,1.75],sweep:[1.52,.42],rest:[[-.4,21,3.7,.1,.3,1],[.9,17.6,4.9,.08,.1,1],[1.5,14.2,5.4,0,.05,1],[1,10.7,5.4,-.05,.05,1],[-.5,7.7,5.2,-.1,.1,1]],sky:[[.74,.6,.04],[.92,.7,.06]]},aside:{lead:-1,chord:3.6,thick:.52,flight:[4.6,9.4],broad:[1.2,1.25],sweep:[1.22,.24],rest:[[-4,22.9,1.7,-.3,.4,.9],[-6.9,21.6,2.4,-.4,.25,.9],[-8.3,19.2,2.7,-.35,.1,.95],[-9,16.6,2.7,-.3,.05,.95],[-9.8,14.2,2.6,-.3,.1,.95]],risen:[[-4.4,22.9,1.7,0,.5,.9],[-7.4,24.9,2.5,0,.45,.9],[-10.6,26.5,2.9,0,.4,.95],[-13.9,27.5,3,0,.35,.95],[-17.1,27.8,2.9,0,.3,.95]],sky:[[.6,.26,.12],[1,.6,.56]]},flank:{lead:1,chord:4.3,thick:.66,flight:[6.2,9],broad:[1.4,1.5],sweep:[.98,.14],rest:[[3.2,21.2,2,.3,.3,.9],[4.9,18.8,2.9,.3,.1,.95],[5.8,16,3.2,.28,.05,.95],[6.4,13.2,3.1,.25,.02,.95],[6.8,10.8,2.9,.2,.05,.95]],sky:[[.3,.48,.04],[.46,.86,.26]]},far:{lead:1,chord:3.6,thick:.52,flight:[4.4,8.4],broad:[1.2,1.2],sweep:[1.26,.26],rest:[[4.6,23.6,-1.4,.6,.4,.6],[7,21.7,-1.2,.72,.2,.6],[7.9,18.3,-1,.74,.08,.6],[7.9,14.8,-.8,.74,0,.6],[7.6,11.8,-.6,.74,-.05,.6]],risen:[[4.6,23.8,-1.4,0,.5,.9],[7.9,25.6,-1.4,0,.45,.9],[11.4,27,-1.2,0,.4,.95],[14.9,27.8,-1,0,.35,.95],[18.3,28,-1,0,.3,.95]],sky:[[.14,.34,.24],[.3,.8,.6]]},train:{lead:1,chord:4.4,thick:.6,flight:[4.6,8.4],broad:[1.1,1],sweep:[1.3,.34],rest:[[-2.6,20.6,-.6,-.2,.2,.95],[-3.7,16.4,-.6,-.22,.1,.95],[-4.7,12,-.4,-.22,.05,.95],[-6,8,0,-.24,.1,.95],[-7.9,4.9,.4,-.26,.2,.95]],sky:[[.1,.03,.12],[.52,.14,.44]]},behind:{lead:1,chord:5,thick:.7,flight:[5,9.6],broad:[1.5,2.1],sweep:[1.46,.46],rest:[[.2,23.4,-3.2,0,.2,-1],[1,20,-4.3,0,.1,-1],[1.2,15.8,-4.6,0,.05,-1],[1,11.6,-4.5,0,0,-1],[.4,7.9,-4.2,0,0,-1]],spread:[[-.2,25,-3.6,0,.5,-1],[-4.6,27.8,-4.4,0,.45,-1],[-9.2,29.6,-4.8,0,.4,-1],[-13.8,30.2,-5,0,.35,-1],[-18.2,29.4,-5,0,.3,-1]],risen:[[.4,24.6,-3.4,0,.1,-1],[2.2,30.6,-4.3,0,.1,-1],[2.7,36.6,-4.9,0,.1,-1],[2.3,42.4,-5.2,0,.12,-1],[.7,47.8,-5.4,0,.15,-1]],sky:[[.06,.06,.3],[.3,.3,.7]]}},en=.5,tn={left:{over:[[-2.6,20.5,-17,-.5,.85,0],[-6.6,26,-12,-.5,.85,0],[-8.4,27.6,-6.4,-.5,.85,0],[-8.6,26,-.6,-.5,.85,.1],[-7.4,22.6,4.4,-.45,.8,.3]],beside:[[-2.6,20.5,-17,-.7,.7,0],[-7.6,20.4,-10.6,-.9,.45,.05],[-7.9,16.2,-5,-.95,.3,.1],[-5.4,10.4,-1.8,-.92,.25,.3],[-3,4.9,.2,-.86,.15,.5]],round:[[-2.6,20.5,-17,-.7,.7,0],[-6.8,19.6,-10.4,-.9,.4,.1],[-6.7,15.2,-4.6,-.93,.25,.25],[-4,9.8,-.6,-.72,.3,.62],[-1.3,4.6,1.4,-.3,.2,.93]]},right:{over:[[3,20.8,-17,.5,.85,0],[7,26.4,-12.4,.5,.85,0],[8.8,28,-6.8,.5,.85,0],[9,26.2,-1,.5,.85,.1],[7.8,22.8,4,.45,.8,.3]],beside:[[3,20.8,-17,.7,.7,0],[8,20.8,-11,.9,.45,.05],[8.3,16.6,-5.4,.95,.3,.1],[5.8,10.8,-2.2,.92,.25,.3],[3.2,5.1,-.2,.86,.15,.5]],round:[[3,20.8,-17,.7,.7,0],[7.2,20,-10.8,.9,.4,.1],[7.1,15.6,-5,.93,.25,.25],[4.3,10.2,-1,.72,.3,.62],[1.4,4.9,.8,.3,.2,.93]]}},L=(e,t,n,r,i,a,o)=>({face:e,at:t,length:n,wide:r,shape:i,frayed:a,lift:o}),R=[{...L(1,.035,.16,.34,.15,.55,.22),turned:.4},{...L(1,.07,.17,.36,.15,.5,.17),turned:.9,sink:-.008},L(1,.13,.185,.4,.15,.45,.16),L(1,.2,.2,.42,.15,.42,.15),L(1,.28,.225,.42,.2,.36,.14),L(1,.37,.26,.41,.3,.32,.13),L(1,.47,.315,.4,.45,.28,.12),L(1,.585,.4,.36,.7,.22,.11),{face:1,at:.88,length:1,wide:.2,frayed:.1,shape:1.4,lift:.07,close:1.15}],nn=[{...L(-1,.04,.18,.34,.15,.65,.22),turned:.4},{...L(-1,.08,.2,.36,.15,.6,.18),turned:.9,sink:-.008},L(-1,.15,.23,.38,.2,.56,.16),L(-1,.24,.27,.38,.25,.52,.15),L(-1,.35,.32,.36,.35,.46,.14),L(-1,.48,.39,.34,.5,.4,.12),L(-1,.63,.46,.31,.7,.3,.1),{face:-1,at:.9,length:.98,wide:.2,frayed:.1,shape:1.35,lift:.04,close:1.5}],z=e=>[{...L(e,.06,.26,.38,.2,.4,.07),turned:.92},{...L(e,.16,.38,.38,.3,.36,.11),close:.9},{...L(e,.4,.48,.36,.4,.3,.1),close:.9},{...L(e,.68,.56,.34,.5,.25,.08),close:.9}],rn=(e,t)=>w(.17,0,e)*(.2+.9*t),an={left:{rows:[...nn,...R],tone:.62,aged:.26,root:.1,deep:1.05,arm:.6,behind:.35,long:.35},right:{rows:[...nn,...R],tone:.78,aged:.26,root:.8,arm:1,behind:.45,long:.15},middle:{rows:[...R,...z(-1)],tone:.64,aged:.34,root:.86,arm:.95,behind:.62,long:.08},front:{rows:[...R,...z(-1)],tone:.96,aged:.44,root:.94,arm:1,behind:.8,long:.5},aside:{rows:[...R,...z(-1)],tone:.6,aged:.28,root:.8,arm:.55,behind:.2,long:.25},flank:{rows:[...R,...z(-1)],tone:.52,aged:.3,root:.8,arm:.9,behind:.6,long:.55},far:{rows:[...R,...z(-1)],tone:.34,aged:.16,root:.7,arm:.3,behind:.1,long:.1},train:{rows:[...z(1),{face:1,at:.92,length:1,wide:.2,frayed:.1,shape:1,lift:.05},...z(-1)],tone:.34,aged:.2,root:.6,arm:.6,behind:.6,long:.6},behind:{rows:[...nn,...z(1)],tone:.56,aged:.24,root:.6,arm:.7,behind:.3,long:.3}},on=e=>Math.max(...[e.rest,e.risen].map(e=>e?et.long(e):0)),sn=e=>({length:on(e),closed:!1,lead:e.lead,build:t=>({chord:e.chord*(.72+.3*w(0,.28,t)-.58*w(.55,1.03,t)),thick:e.thick*(1.15-.82*t),flight:C(e.flight[0],e.flight[1],w(.4,.96,t)),broad:C(e.broad[0],e.broad[1],w(.45,.95,t)),sweep:C(e.sweep[0],e.sweep[1],w(.34,1,t))})}),cn=e=>{let{rows:t,tone:n,aged:r,root:i,deep:a=.62,arm:o,behind:s,long:c}=an[e],{chord:l}=dt[e];return{rows:t,scale:l,uneven:2.6,wild:2.1,snug:1,hand:{count:11,length:.96,from:e===`front`?.8:.6,to:e===`front`?-.42:-.18,slim:e===`aside`||e===`far`?.062:.094,blunt:1.3},tone:(t,o,s,c,l,u)=>(t<0&&e!==`left`&&e!==`right`&&e!==`behind`?.62:1)*n*(c?1:C(i,1,w(a-.5,a,u)))-.2*o-r*s*(c?.5:1)-.16*w(.18,0,l),colour:(e,t,n,r,i,a,l)=>T((r?c:C(o,s,w(.1,.5,a)))+.35*n+.8*(l-.5))+(r?0:rn(i,l))}},ln={rows:[{...L(1,0,.62,.34,.2,.5,.05),sink:-.02},{...L(1,.14,.8,.3,.2,.6,.12),close:.9},{...L(1,.34,1.05,.28,.3,.5,.24),close:.9},{...L(1,.62,1.15,.27,.4,.45,.26),close:.9},{face:1,at:.9,length:1,wide:.24,frayed:.3,shape:.9,lift:.24}],scale:2.2,hollow:!0,snug:1,uneven:3,wild:2.4,tone:(e,t,n,r)=>.74-.44*n,colour:(e,t,n,r,i,a,o)=>T(.35+.4*n+.8*(o-.5))+(o>.86?.5:0)},un={rows:[{...L(1,.035,.42,.3,.2,.6,.24),turned:.8},L(1,.09,.4,.3,.2,.6,.2),{...L(1,.34,.34,.26,.2,.8,.2),close:.2},{...L(1,.54,.4,.26,.25,.8,.22),close:.3},L(1,.64,.5,.28,.25,.7,.2),L(1,.74,.6,.27,.3,.65,.2),L(1,.84,.72,.26,.35,.6,.2),{face:1,at:.94,length:1,wide:.24,frayed:.4,shape:.9,lift:.2}],scale:2.6,uneven:3,wild:2.6,bald:[.15,.68],hollow:!0,snug:1,tone:(e,t,n,r)=>(r?.8:.86)-.3*t-.3*n,colour:(e,t,n,r,i,a,o)=>T(.55+.3*n+.8*(o-.5))+(r?0:T(.6*t*o))},dn={rows:[{...L(1,.06,.36,.36,.3,.4,.16),turned:.8},L(1,.24,.42,.34,.35,.36,.1),L(1,.46,.48,.32,.4,.3,.1),L(1,.7,.54,.3,.5,.26,.09),{face:1,at:.92,length:1,wide:.13,frayed:.05,shape:1,lift:.05}],scale:4.6,hollow:!0,snug:1,uneven:2.6,tone:(e,t,n)=>.3-.18*n,colour:(e,t,n,r,i,a,o)=>.5*o},er=({length:e},t,n,r)=>({length:e,closed:!0,lead:1,build:()=>({chord:t,thick:n,flight:r,sweep:1.5})}),tr=er(ot,3,.3,2.3),nr=er(I,4.7,.26,2.3),rr=er(st,5,.2,7.6),ir=[[5,.52,1.24],[-34,.6,1.12],[-15,.29,1.06],[27,.25,1.1],[38.5,.6,.92],[6,.14,.62],[-39,.24,.78],[-60,.44,.84],[61,.4,.9]],ar=Math.PI/180;function or(e){let t=new g(nr),n=[],r=(r,i,a,o)=>{let s=i*t.wide(1,0);return!n.every(e=>{let t=Math.abs(r-e.along);return(Math.min(t,I.length-t)/(1.2*(a+e.size)))**2+((s-e.over)/(.98*(a+e.size)))**2>1})||r<a*1.3||r>I.length-a*1.3?!1:(n.push({along:r,over:s,size:a,face:1,tilt:e.gauss()*.09,round:e.range(.55,.85),seed:e.next(),order:o,parts:e.range(.6,.76),clear:1.22}),!0)},i=e=>(I.metresTo(e*ar)+I.length/2)%I.length;ir.forEach(([t,n,a],o)=>r(i(t),n,a,o===0?1:e.range(.1,.9)));for(let t=0;t<900&&n.length<25;t++){let n=t<260;r(e.range(0,I.length),e.range(.16,.66),n?e.range(.9,1.15):e.range(.52,.8),e.range(.1,.9))}return n}function sr(e){return[...ut.map(e=>({strip:sn(dt[e]),dress:cn(e),eyes:[]})),{strip:tr,dress:ln,eyes:[]},{strip:nr,dress:un,eyes:or(e.fork(`belt`))},{strip:rr,dress:dn,eyes:[]}]}var cr=()=>({root:new d,aloft:0,landed:0,rises:[0,0,0],answers:[0,0,0],belt:0,opened:0,bow:0,over:0,down:0,shut:0,burn:0,aperture:1,wind:0,power:0,white:0,voice:0}),lr=74,ur=.11,dr=27;function ei(e,t,n,r){if(Math.abs(e)<1e-5)return;let i=T(t.y,0,dr),a=e*i/dr,[o,s]=[Math.cos(a),Math.sin(a)],[c,l]=[dr/e*s,dr/e*(1-o)],u=t.y-i;t.set(t.x,c+u*o-t.z*s,l+u*s+t.z*o);for(let e of[n,r])e?.set(e.x,e.y*o-e.z*s,e.y*s+e.z*o)}var ti=class{foot;him;wings=ut.map(e=>new et(dt[e].rest.length));phases;constructor(e,t,n){this.foot=t,this.him=n,this.phases=Array.from({length:24},()=>e.range(0,Math.PI*2))}at(e,{presence:t,voice:n,notches:r,binding:i},a){let{phases:o}=this,s=T(t),c=T(i);a.burn=w(0,.13,s)*(1-w(.42,.82,s)),a.aloft=lr*(1-w(.03,.47,s))**1.45,a.landed=w(.4,.56,s),a.rises=[.45,.5,.555].map(e=>(s-e)/.27),a.opened=T((s-.68)/.28),a.aperture=1-.3*w(.05,.2,s)*(1-w(.55,.95,s));let l=T(r,0,3),u=Math.floor(l);a.belt=ur*(u+E(l-u))+.008*Math.sin(e*.083+o[0]),a.answers=[0,1,2].map(e=>T(l-e));let[d,f,p]=[E(c/.25),E((c-.25)/.25),E((c-.5)/.24)];[a.over,a.down,a.shut]=[d,f,p],a.bow=.022*Math.sin(e*.21+o[1])+.013*Math.sin(e*.37+o[2])+.02*l+1.06*d,a.bow+=.05*Math.sin(Math.PI*T((s-.44)/.14))*s,a.voice=n;let m=Math.exp(-(((s-.475)/.05)**2));return a.wind=T(w(.01,.1,s)*(1-w(.5,.86,s))+.7*m+.45*n+.12*w(.8,1,s)+.8*w(.2,.34,c)*(1-.6*w(.4,.6,c))),a.power=w(.58,.74,c)*(1+5*w(.74,.88,c)+60*w(.84,1,c)),a.white=w(.8,1,c)**2,a.aperture*=1+7*a.white**2,a.root.copy(this.foot),a}lay(e,t,n,r){let{phases:i,him:a}=this,{root:o,aloft:s,landed:c,rises:l,answers:u,bow:d,over:f,down:p,shut:m,voice:h}=e,g=(e,t,n)=>{ei(d,e,t,n),e.x+=o.x,e.y+=o.y+s,e.z+=o.z},_=1-c;ut.forEach((e,n)=>{let o=dt[e],s=this.wings[n],c=lt(e),d=i[3+n],v=n<3,y=v?w(0,1,l[n]):e===`aside`?E(u[0]):e===`far`?E(u[1]):e===`behind`?E(u[2]):0;v?tt(s,o.folded,o.spread,o.rest,y):e===`behind`?tt(s,o.rest,o.spread,o.risen,y):s.lie(o.rest).toward(o.risen??o.rest,y);let b=v||e===`behind`?y:0,x=Math.sin(r*.46+d),[S,T]=[C(.22,.62,b),C(.18,.5,b)],D=v&&l[n]>.7?Math.sin((l[n]-.7)*6.5)*Math.exp(-(l[n]-.7)*3.4):0;s.move((e,t)=>{let n=t*t;e.x+=n*(S*Math.sin(r*.31+d*1.7-t)+Math.sign(e.x)*1.5*D),e.z+=n*T*Math.sin(r*.39+d*2.3-t*1.3),e.y+=n*(.34*x*b+.5*h*b+1.4*D),!v&&_>0&&(e.x*=1-.24*_*t,e.y+=n*_*1.2)}),s.move((e,t,n)=>g(e,n));let O=.3,k=1;if((e===`left`||e===`right`)&&f>0){let t=tn[e],n=[t.over,t.beside,t.round],r=ii.copy(s.at[0]),i=ai.copy(s.at[1]);[f,p,m].forEach((e,t)=>{e>0&&s.toward(ri(n[t],a),e)}),s.at[0].copy(r),s.at[1].lerp(i,.12),O=1,k=C(1,en,w(0,1,.35*f+.65*p))}let[ee,te]=o.sky,ne=e===`behind`?y:1;s.lay(t,c,(t,n,r,i)=>{let a=w(.02,v?.46:.75,r),o=v?C(.55,1,y):1;for(let t=0;t<3;t++)i[t]=C(ee[t],ne>0&&e===`behind`?C(te[t],1,ne):te[t],a)*o;i[3]=O},{size:k<1?e=>C(1,k,w(.2,.8,e)):1,cup:(v?C(1.1,.34,y):.42)/o.chord,ripple:e=>e*(.05*Math.sin(r*.8-e*5+d)+h*.1*Math.sin(r*8.7-e*9+d))})});let v=n.patches,y=e=>(t,n,r,i)=>{v.forEach((t,r)=>i[r]=e*w(-.55,.6,n.x*t.x+n.z*t.z)),i[3]=.3},b=.07*Math.sin(r*.52+i[14])+h*.08*Math.sin(r*7.9);ot.lay(t,lt(`collar`),27.3+.3*b,g,y(.9),{lean:.5}),I.lay(t,lt(`belt`),at,g,y(1),{cup:.075+.05*b,turned:.5+e.belt}),st.lay(t,lt(`skirt`),17.6,g,y(.34),{lean:-.05})}},ni=new Map;function ri(e,t){let n=ni.get(e);return n||ni.set(e,n=e.map(([e,n,r,...i])=>[e+t.x,n+t.y,r+t.z,...i])),n}var[ii,ai]=[new d,new d],oi=`in vec2 vAt;
in vec4 vColor;
flat in vec2 vOwn;
uniform sampler2D tMacro;
layout(location = 0) out vec4 outColor;

void main() {
  float r2 = dot(vAt, vAt);
  if (r2 > 1.0) discard;
  vec2 at = vAt * 0.21 + vOwn.x * vec2(7.3, 3.1) + vec2(0.0, -vOwn.y);
  float cloud = texture(tMacro, at).r * 0.55 + texture(tMacro, at * 2.7).g * 0.30 + texture(tMacro, at * 7.1).b * 0.15;
  float there = vColor.a * smoothstep(0.30, 0.78, cloud + 0.42 * (1.0 - r2) - 0.16) * smoothstep(1.0, 0.45, r2);
  outColor = vec4(vColor.rgb * (0.82 + 0.4 * (cloud - 0.5)) * there, there) * vec4(vec3(0.72), 0.72);
}
`,si=`// What his weight drives out of the field when he comes down: clouds of dust and chaff that roll
// away from his foot, rise, and thin out.
#include "day"
#include "shadow"
in vec4 iPuff;       // which way it goes, how far, how large, a number of its own
uniform vec4 uRoll;      // where it begins (xyz), and how long ago: 0 just now .. 1 gone
uniform float uTime;
out vec2 vAt;
out vec4 vColor;
flat out vec2 vOwn;

void main() {
  float own = iPuff.w, since = clamp(uRoll.w * (1.0 + 0.25 * own), 0.0, 1.0);
  float far = 1.0 - pow(1.0 - since, 2.6);
  float r = 5.0 + iPuff.y * far, size = iPuff.z * (0.45 + 0.75 * far);
  vec3 P = uRoll.xyz + vec3(sin(iPuff.x) * r, size * 0.62 + 2.2 * since * own - 0.5, cos(iPuff.x) * r * 0.9);
  vec3 to = P - cameraPosition;
  float d = length(to);
  vec3 side = normalize(vec3(-to.z, 0.0, to.x)), up = normalize(cross(side, to));
  float turn = (own - 0.5) * 1.6 + since * (own - 0.5) * 1.4;
  vec2 q = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * position.xy;
  P += side * (q.x * size) + up * (q.y * size * 0.8);
  float shown = smoothstep(0.0, 0.03, since) * pow(1.0 - since, 1.7);
  vec4 air = airTo(P);
  vec3 light = uSky * dot(uShare, mix(skyPast(P), vec3(1.0), 0.4)) * mix(0.55, 1.0, smoothstep(-1.0, 1.0, q.y)) + uBounce * 0.6;
  vColor = vec4(vec3(0.46, 0.345, 0.205) * light * air.a + air.rgb, shown * smoothstep(3.0, 9.0, d));
  vAt = position.xy;
  vOwn = vec2(own, uTime * 0.02);
  gl_Position = shown > 0.0 ? projectionMatrix * viewMatrix * vec4(P, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}
`,ci=`in vec2 vAt;
in vec4 vColor;
layout(location = 0) out vec4 outColor;

void main() {
  vec2 in_ = 1.0 - vAt * vAt;
  float there = vColor.a * smoothstep(0.0, 0.5, in_.x) * smoothstep(0.0, 0.7, in_.y);
  outColor = vec4(vColor.rgb * there, there);
}
`,li=`// Chaff on the wind: husks and bits of straw that fly past the lens and out over the field.
#include "day"
#include "shadow"
in vec4 iBit;        // where it is in its part of the air, and a number of its own
uniform float uTime;
uniform float uWind;     // how much of it is up: 0 none .. 1
uniform vec3 uBox;       // metres of air there are of it around the lens
uniform vec2 uWay;       // how the wind goes: x and z, metres a second
uniform float uFocal;    // pixels per metre at one metre
out vec2 vAt;
out vec4 vColor;

void main() {
  float own = iBit.w, t = uTime;
  vec2 half_ = 0.5 * uBox.xz;
  vec2 flown = iBit.xz * uBox.xz + uWay * (0.55 + 0.9 * own) * t + 0.35 * vec2(sin(t * 1.7 + own * 50.0), cos(t * 1.3 + own * 70.0));
  vec3 P;
  P.xz = cameraPosition.xz + mod(flown - cameraPosition.xz + half_, uBox.xz) - half_;
  // Most of it stays low; the harder it blows the higher it goes.
  float up = iBit.y * iBit.y;
  P.y = 0.10 + uBox.y * up * (0.35 + 0.65 * uWind) + 0.22 * sin(t * (1.1 + own) + own * 90.0) * (0.3 + up);

  vec3 to = P - cameraPosition;
  float d = max(length(to), 0.05);
  // It leaves the air at the edge of its box, so that nothing comes from nowhere.
  vec2 edge = smoothstep(half_, half_ * 0.8, abs(P.xz - cameraPosition.xz));
  float there = smoothstep(own * 0.92, own * 0.92 + 0.08, uWind) * edge.x * edge.y * smoothstep(0.35, 1.1, d);

  float turn = t * (5.0 + 7.0 * fract(own * 7.0)) + own * 60.0, tip = t * (3.0 + 4.0 * fract(own * 13.0)) + own * 30.0;
  vec3 D = normalize(vec3(cos(turn) * cos(tip), sin(tip) * 0.8, sin(turn) * cos(tip)) + 0.6 * vec3(normalize(uWay), 0.0).xzy);
  vec3 S = normalize(cross(D, to));
  float long_ = mix(0.006, 0.034, fract(own * 23.0) * fract(own * 23.0)), thin = mix(0.0016, 0.0042, fract(own * 31.0));
  float seen = max(thin, 0.75 * d / uFocal);
  P += D * (position.x * max(long_, seen)) + S * (position.y * seen);

  vec3 gold = mix(vec3(0.40, 0.27, 0.11), vec3(0.72, 0.58, 0.34), fract(own * 41.0));
  float side = 0.55 + 0.45 * sin(turn * 2.0);
  vec4 air = airTo(P);
  vColor = vec4(gold * (uSky * dot(uShare, skyPast(P)) * side + uBounce * 0.6) * air.a + air.rgb, there * thin / seen);
  vAt = position.xy;
  gl_Position = there > 0.0 ? projectionMatrix * viewMatrix * vec4(P, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}
`,ui=420,di=26,ea=class{group=new e;time={value:0};wind={value:0};roll;bits;billows;constructor({day:e,pieces:t,uniforms:n},i,a,o){this.roll={value:new f(a.x,a.y,a.z,0)};let l={...e.uniforms,...n,uTime:this.time};this.bits=this.cards(ui,`iBit`,()=>[o.next(),o.next(),o.next(),o.next()],new c({glslVersion:s,vertexShader:m(li,t),fragmentShader:ci,...A,uniforms:{...l,uWind:this.wind,uBox:{value:new d(22,5.5,22)},uWay:{value:new r(2.6,1.5)},uFocal:ie}}),7),this.billows=this.cards(di,`iPuff`,e=>[(e+o.range(-.4,.4))/di*Math.PI*2,o.range(9,24),o.range(3.6,7.2),o.next()],new c({glslVersion:s,vertexShader:m(si,t),fragmentShader:oi,...A,uniforms:{...l,uRoll:this.roll,tMacro:{value:i}}}),6)}cards(e,r,i,o,s){let c=new n;c.setAttribute(`position`,new a(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),c.setIndex([0,1,2,0,2,3]),c.setAttribute(r,new t(new Float32Array(Array.from({length:e},(e,t)=>i(t)).flat()),4)),c.instanceCount=e;let u=new l(c,o);return u.frustumCulled=!1,u.matrixAutoUpdate=!1,u.renderOrder=s,this.group.add(u),u}blow(e,t,n){this.time.value=e,this.wind.value=t,this.roll.value.w=n,this.bits.visible=t>.01,this.billows.visible=n>0&&n<1}dispose(){for(let e of[this.bits,this.billows])e.geometry.dispose(),e.material.dispose()}},ta={start:2,mouth:9,stair:28},B={x:1.3,s:56},na={x:3.3,s:47.5},V={first:-1.5,apart:6.3,track:1.5,wide:.27,swath:.66,rows:.17},H={from:27,slope:.36,slow:30},ra=e=>{let t=Math.max(0,e-H.from);return H.slope*(Math.hypot(t,H.slow)-H.slow)};function U(e,t){let n=Math.max(w(3.5,26,Math.abs(e)),w(33,70,t)),r=.26*Math.sin(e*.051+t*.023+.7)+.18*Math.sin(e*.027-t*.046+2.1);return-2.7*w(28.5,53,t)+3.7*w(95,330,t)+.5*w(4,40,-t)+r*n}function ia(e,t){let n=e-ra(t)-V.first,r=D(n+V.apart/2,V.apart)-V.apart/2;return{across:r,swath:w(V.swath*1.35,V.swath*.75,Math.abs(r)),track:w(V.wide*1.25,V.wide*.75,Math.abs(Math.abs(r)-V.track))}}var W=(e,t,n=0)=>[e,U(e,t)+n,-t],aa=[.92,.6,.32];function oa(e){let[t,n,r]=[new rt,new rt,new rt];{let e=t,n=[...sa.slice(1).map(e=>-e).reverse(),...sa];e.sheet(n.length-1,ca.length-1,{tone:[.5,.5,.5],number:.37},(e,t,r)=>{[r.x,r.y,r.z]=W(n[e],ca[t])})}let i=la(n,e.fork(`swaths`)),a=da(n,e.fork(`heaps`));no(n,e.fork(`bales`)),io(r,e.fork(`poles`));let o=[t,n,r],s=(e,t,n)=>t-U(e,-n);return{soil:t.finish(()=>9),straw:n.finish(s),poles:r.finish(s),loose:ao(i,a,e.fork(`loose`)),tufts:so(e.fork(`stubble`)),triangles:o.reduce((e,t)=>e+t.triangleCount,0)}}var sa=[0,1.5,3,5,8,12,17,24,34,48,68,95,135,200],ca=[-34,-22,-14,-8,-4,0,3,6,9,12,15,18,21,24,27,30,33,36,39,42,45,48,51,54,57,60,65,72,80,90,105,125,150,185,230,290,370],G={near:.42,far:1.5,from:-5,to:74,across:9};function la(e,t){let n=[];for(let r of[0,1,-1,2,-2,3]){let[i,a,o]=[N(t,2.6),N(t,5.5),N(t,.9)],s=V.first+r*V.apart,c=r*13.7,l={middle:e=>s+ra(e)+.13*a(c,e),high:e=>.24+.075*i(e,c),half:e=>V.swath*(1+.16*i(c,e+40))};n.push(l);let u=r===0||r===1||r===-1,d=[];for(let e=G.from;e<G.to;e+=u&&e<34?G.near:G.far)d.push(e);for(let n=0;n<d.length-1;n+=12){let r=d.slice(n,n+13);e.sheet(G.across,r.length-1,P(t,.05,aa),(e,t,n)=>{let i=r[t],a=e/G.across*2-1,s=l.middle(i)+a*l.half(i)*1.08,u=Math.max(0,1-a*a)**.8,d=l.high(i)*u*(1+.34*o(s*1.3+c,i*1.3))-.03*Math.abs(a)**6;[n.x,n.y,n.z]=W(s,i,d),n.joint=.5*Math.abs(a)**4})}}return n}var ua=30;function da(e,t){let n=[],r=N(t,.7);for(let i=0;n.length<ua&&i<400;i++){let i={x:t.gauss()*6.5,s:10.5+27*t.next()**1.15,turned:t.gauss()*.42,long:t.range(.7,1.9),wide:t.range(.3,.56),high:t.range(.17,.34)};if(Math.abs(i.x)<.75+i.long*Math.cos(i.turned)||n.some(e=>Math.hypot(i.x-e.x,i.s-e.s)<i.long+e.long))continue;n.push(i);let{x:a,s:o,turned:s,long:c,wide:l,high:u}=i,[d,f]=[Math.cos(s),Math.sin(s)];e.sheet(12,7,P(t,.09,aa),(e,t,n)=>{let[i,s]=[e/12*2-1,t/7*2-1],p=1+.22*r(i*2.3+a,s*2.3+o),[m,h]=[i*c*p,s*l*p],[g,_]=[a+m*d-h*f,o+m*f+h*d],v=Math.max(0,1-i*i)**.6*Math.max(0,1-s*s)**.7;[n.x,n.y,n.z]=W(g,_,u*v*(1+.5*r(g*1.7,_*1.7))-.02),n.joint=.4*Math.max(Math.abs(i),Math.abs(s))**5})}return n}var eo=[[-15.5,47,.5],[-29,71,1.4],[23,74,-.4],[-13,98,.9],[38,108,1.2],[-52,124,.1],[14,142,2.2],[66,150,.6],[-88,175,1.8]],to={radius:.76,wide:1.2,sides:22};function no(e,t){for(let[n,r,i]of eo){let a=N(t,.8),o=P(t,.05,aa),[s,c]=[Math.cos(i),Math.sin(i)],l=U(n,r),{radius:u,wide:d,sides:f}=to,p=(e,t,i,a)=>{let[o,d]=[Math.cos(t)*i,Math.max(-u*.93,Math.sin(t)*i)];[a.x,a.y,a.z]=[n+e*s-o*c,l+u*.93+d,-r+e*c+o*s]},m=[-.5,-.47,-.25,0,.25,.47,.5];e.sheet(f,m.length-1,o,(e,t,n)=>{let r=-(e/f)*Math.PI*2,i=Math.abs(m[t])===.5?.93:1;p(m[t]*d,r,u*i*(1+.022*a(Math.cos(r)*3,Math.sin(r)*3+m[t]*4)),n)});for(let t of[-1,1])e.sheet(f,4,o,(e,n,r)=>{let i=e/f*t*Math.PI*2,a=u*[.93,.7,.45,.2,0][n];p(t*d*(.5+.012*Math.sin(a*26+i)),i,a,r)})}}var ro=[[-34,0,88],[-41,0,118],[-50,0,152],[-61,0,190],[-74,0,232],[-20,0,60]];function io(e,t){let n=[...ro].sort((e,t)=>e[2]-t[2]),r=[];for(let[i,,a]of n){let n=P(t,.08,[.42,.41,.4]),o=t.gauss()*.02,[s,c,l]=W(i,a),u=7.6;j(e,[[s,c-.2,l],[s+o*u*.5,c+u*.5,l],[s+o*u,c+u,l]],e=>.15-.045*e,n,{sides:7});let[d,f]=[s+o*7.1,c+u-.55];ce(e,[[d-.95,f,l+.12],[d+.95,f,l-.12]],[.1,.12],[0,0,1],n,{closed:!0}),r.push([-.85,0,.85].map(e=>[d+e,f+(e===0?.75:.2),l]))}let i={tone:[.12,.12,.13],number:.2};r.slice(1).forEach((t,n)=>t.forEach((t,a)=>{let o=r[n][a],s=.9+.12*a,c=Array.from({length:9},(e,n)=>{let r=n/8;return[C(o[0],t[0],r),C(o[1],t[1],r)-s*4*r*(1-r),C(o[2],t[2],r)]});j(e,se(c,1),.016,i,{sides:3})}))}function ao(e,t,n){let r=[],i=()=>{let e=.45+.95*n.next()**1.6;return[.5*e,.335*e,.15*e*n.range(.8,1.2)]},a=(e,t,a,o,s,c=n.range(-Math.PI,Math.PI))=>{r.push({kind:`stalk`,root:W(e,t,a),yaw:c,lift:o,bend:n.range(-.2,.6),roll:n.range(-.9,.9),length:s,width:n.range(.004,.0075),loose:.04,colour:i()})};for(let{x:e,s:r,turned:i,long:o,wide:s,high:c}of t){let[t,l]=[Math.cos(i),Math.sin(i)];for(let u=0;u<46+34*o;u++){let[u,d]=[T(n.gauss()*.5,-1.05,1.05),T(n.gauss()*.5,-1.05,1.05)],f=c*Math.max(0,1-u*u)**.6*Math.max(0,1-d*d)**.7;a(e+u*o*t-d*s*l,r+u*o*l+d*s*t,Math.max(.01,f-.03),n.range(-.1,.55),n.range(.25,.6),(n.chance(.5)?1:-1)*Math.PI/2+i+n.gauss()*.5)}}e.slice(0,3).forEach((e,t)=>{let r=[1700,900,600][t];for(let t=0;t<r;t++){let t=-3+34*n.next()**1.25,r=T(n.gauss()*.46,-1.15,1.15),i=e.high(t)*Math.max(0,1-r*r)**.8;a(e.middle(t)+r*e.half(t),t,Math.max(.01,i-.05),n.range(-.05,.6),n.range(.22,.5))}});for(let e=0;e<1500;e++){let e=-2+26*n.next()**1.4;a(n.gauss()*3.2,e,.012,n.range(0,.2),n.range(.12,.36))}return r}var oo=[{from:-5,to:15,wide:7.2,inside:0,row:1,each:.115,card:.095},{from:-5,to:15,wide:16,inside:7.2,row:1,each:.3,card:.19},{from:15,to:32,wide:14,inside:0,row:1,each:.28,card:.19},{from:32,to:62,wide:24,inside:0,row:3,each:.62,card:.52}];function so(e){let t=[],n=N(e,3.4);for(let{from:r,to:i,wide:a,inside:o,row:s,each:c,card:l}of oo){let u=V.rows*s;for(let d=Math.ceil(-a/u);d*u<=a;d++){let a=(d+.5)*u;for(let u=r+e.next()*c;u<i;u+=c*e.range(.75,1.25)){let r=a+ra(u)+e.gauss()*.012;if(Math.abs(a)<o)continue;let{swath:i,track:c}=ia(r,u);if(e.next()<Math.max(i,c*.96)||e.next()<.1+.22*w(.3,1.1,n(r,u)))continue;let d=e.range(.12,.225)*(1-.3*Math.max(c,i));t.push({root:W(r,u,-.006),wide:l*e.range(.85,1.25),high:d,lean:e.gauss()*.16,tone:e.next(),stalks:s>1?2:+(l>.12)})}}}return t}var co=`// The cut field: earth with chaff on it, rows of stalks a hand apart, the tracks of the wheels.
// Straw lies in the middle of every lane. From afar one sees only the sides of the stalks.
#include "seen"
#include "stone"

uniform sampler2D tStraw;        // straw where it fell, many deep
uniform sampler2D tStrawDetail;
uniform vec4 uStraw;             // its colour here; metres across its tile
uniform vec4 uLanes;             // the middle of one lane, metres to the next, where in it the wheels ran, half as wide as a wheel
uniform vec4 uBend;              // from where on the lanes bend, how far, how slowly; metres from one row of stalks to the next
uniform float uSwath;            // half as wide as the straw lies
uniform vec4 uSoles[8];          // where something stands: xz, radius, how firmly
layout(location = 0) out vec4 outColor;

void main() {
  vec3 N = normalize(vNormal), toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d;
  vec4 slow = texture(tMacro, vPos.xz * 0.031), quick = texture(tMacro, vPos.xz * 0.27 + 0.4), wide = texture(tMacro, vPos.xz * 0.0065 + 0.2);

  // Which lane, and where in it. The lanes bend as they were driven (field.ts).
  float past = max(0.0, -vPos.z - uBend.x);
  float own = vPos.x - uBend.y * (sqrt(past * past + uBend.z * uBend.z) - uBend.z) - uLanes.x + 0.05 * (quick.g - 0.5);
  float across = abs(mod(own + 0.5 * uLanes.y, uLanes.y) - 0.5 * uLanes.y);
  float swath = 1.0 - smoothstep(uSwath * 0.70, uSwath * 1.30, across + 0.16 * (quick.r - 0.5));
  float track = 1.0 - smoothstep(uLanes.w * 0.70, uLanes.w * 1.35, abs(across - uLanes.z) + 0.10 * (quick.b - 0.5));
  // The rows melt together where they are finer than the picture.
  float pitch = own / uBend.w, blur = fwidth(pitch);
  float row = 1.0 - abs(fract(pitch) - 0.5) * 2.0;   // 1 where the stalks stand, 0 between them
  float drawn = 1.0 - smoothstep(0.22, 0.80, blur);

  Skin skin = laidFromAbove(vPos, N);
  // Straw and chaff over the earth, laid one of two ways so that nobody sees it come again.
  vec2 p = vPos.xz / uStraw.w, dx = dFdx(vPos.xz) / uStraw.w, dy = dFdy(vPos.xz) / uStraw.w;
  mat2 turn = texture(tMacro, vPos.xz * 0.19 + 0.55).g > 0.5 ? mat2(1.0) : mat2(0.545, 0.839, -0.839, 0.545) * 0.83;
  vec4 c = textureGrad(tStraw, turn * p, turn * dx, turn * dy), e = textureGrad(tStrawDetail, turn * p, turn * dx, turn * dy);
  float lies = 0.60 + 0.42 * (quick.a - 0.5) + 0.36 * (slow.g - 0.5) + 0.5 * swath - 0.20 * track;
  float share = smoothstep(-0.06, 0.06, e.a - 0.95 * (1.0 - lies));
  // From afar it is as much straw as there is of it.
  share = mix(share, clamp(lies * 1.15, 0.0, 1.0), smoothstep(0.004, 0.02, max(length(dx), length(dy)) * 0.5));
  vec2 b = ((e.rg * 2.0 - 1.0) * uBump) * turn / length(turn[0]);
  vec3 straw = c.rgb * c.rgb * uStraw.rgb;
  skin.color = mix(skin.color * mix(vec3(1.0), vec3(0.62, 0.60, 0.58), track), straw * mix(1.0, 0.70, track), share);
  skin.normal = normalize(mix(skin.normal, normalize(N + vec3(b.x, 0.0, b.y)), share));
  float rough = mix(skin.rough, e.b, share), open = mix(skin.open, c.a, share);

  // Where stalks stand it is dark between them, and a pale line goes along the row.
  float grown = (1.0 - swath) * (1.0 - track);
  open *= 1.0 - 0.42 * grown * mix(0.62, 0.35 + 0.65 * smoothstep(0.1, 0.7, row), drawn);
  vec3 albedo = skin.color * (0.72 + 0.62 * slow.a) * (0.80 + 0.42 * wide.b);

  // The lower one looks over a field the more of it is stalks from the side, and no earth at all.
  float stalks = (1.0 - exp(-0.115 / max(V.y, 0.006))) * smoothstep(9.0, 46.0, d) * (0.30 + 0.70 * grown);
  vec3 gold = mix(vec3(0.195, 0.092, 0.024), vec3(0.330, 0.182, 0.058), clamp(0.5 + 1.3 * (slow.r - 0.5) + 1.1 * (wide.g - 0.5), 0.0, 1.0));
  gold *= 0.86 + 0.42 * (quick.r - 0.5) + 0.30 * (texture(tMacro, vec2(own * 0.9, vPos.z * 0.05)).b - 0.5);
  albedo = mix(albedo, gold, stalks);
  open = mix(open, 0.86, stalks);
  vec3 side = normalize(vec3(V.x, 0.55, V.z));
  skin.normal = normalize(mix(skin.normal, side, stalks * 0.8));

  // The tracks are pressed hard, and still hold some of the rain.
  float damp = track * smoothstep(0.48, 0.72, quick.g + 0.5 * (0.5 - skin.height)) * (1.0 - 0.6 * share) * (1.0 - stalks);
  albedo *= 1.0 - 0.42 * damp;
  rough = mix(rough, 0.24, damp);

  for (int i = 0; i < 8; i++) {
    if (uSoles[i].w <= 0.0) continue;
    vec2 to = vPos.xz - uSoles[i].xy;
    float r2 = dot(to, to) / (uSoles[i].z * uSoles[i].z);
    open *= 1.0 - uSoles[i].w * (0.70 * exp(-r2 * 1.6) + 0.30 * exp(-r2 * 0.16));
  }
  outColor = throughAir(shade(vPos, skin.normal, V, albedo, rough, 0.035, open), d);
}
`,lo=`// What Cahetel keeps from the field: he stands in the way of the sky like a tower, and when he
// bows he is a roof.
uniform vec4 uTower;   // where he stands (xz), how far over the field he still hangs, how high he reaches (0: he is not here)
uniform vec4 uRoof;    // the middle of what hangs over the path, and how wide that is (0: nothing)

vec3 skyPast(vec3 P) {
  vec3 free = vec3(1.0);
  if (uTower.w > 0.0) {
    vec2 to = uTower.xy - P.xz;
    for (int i = 0; i < 3; i++) {
      float flat_ = max(length(uPatch[i].xz), 0.05);
      vec2 way = uPatch[i].xz / flat_;
      float on = dot(to, way), beside = abs(to.x * way.y - to.y * way.x), high = P.y + max(on, 0.0) * uPatch[i].y / flat_;
      // Each of the three stands for a good part of the sky, so its shade has no edge.
      float soft = 2.0 + 0.24 * abs(on);
      free[i] *= 1.0 - 0.88 * smoothstep(6.5 + soft, 6.5 - soft, beside) * smoothstep(-4.0, 5.0, on)
        * smoothstep(uTower.z - 5.0, uTower.z + 2.0, high) * smoothstep(uTower.w + 5.0, uTower.w - 7.0, high);
    }
    // Between his feathers and the ground only little light finds its way.
    free *= mix(0.16, 1.0, smoothstep(20.0, 150.0, dot(to, to) + uTower.z * uTower.z * 4.0));
  }
  if (uRoof.w > 0.0) {
    vec3 to = uRoof.xyz - P;
    for (int i = 0; i < 3; i++) {
      float on = dot(to, uPatch[i]);
      free[i] *= 1.0 - 0.85 * smoothstep(1.5, 0.5, length(to - uPatch[i] * on) / uRoof.w) * smoothstep(-1.0, 3.0, on);
    }
  }
  return free;
}

float sunPast(vec3 P) { return 1.0; }
`,uo=`// He comes down out of the clouds, and his highest feathers are never quite clear of them.
uniform vec2 uClouds;   // the height at which they begin, and from which on nothing else is seen

float veiled(vec3 P) {
  float ragged = 2.6 * sin(P.x * 0.13 + P.z * 0.21) + 1.5 * sin(P.x * 0.37 - P.z * 0.11 + 1.7);
  return smoothstep(uClouds.x, uClouds.y, P.y + ragged);
}
`,K=[.205,.021,.022],q=[.165,.022,.021],J=[.034,.034,.035],es=[.05,.062,.07],ts=[.006,.006,.006],ns=[.2,.19,.17],rs=[.47,.44,.35],is=[.56,.4,.18],as=[.56,.19,.02],os=[.45,3.66,2.62];function ss(e,t,n,r){let i=new rt,a=M(e,-t),o=e=>P(r,.05,e);return us(i,a,o),ds(i,a,o),ec(i,(t,r,i)=>{let[o,s,c]=a(t,r,i);return[o,s+(n(o,c)-e[1])*T((i-1.4)/2),c]},o),tc(i,a,o),{mesh:rc(i.finish((e,t,r)=>t-n(e,r)),r,n),lamp:a(...os),triangles:i.triangleCount}}function Y(e,t,n,r,i,a=.03){let o=t.length,s=t.reduce((e,[n,r],i)=>e+(t[(i+1)%o][0]*r-n*t[(i+1)%o][1]),0)>0?t:[...t].reverse(),[c,l]=[s.reduce((e,[t])=>e+t,0)/o,s.reduce((e,[,t])=>e+t,0)/o],u=([e,t],[n,r],i)=>{let a=Math.hypot(n-e,r-t)||1;return[e+(n-e)*i/a,t+(r-t)*i/a]},d=s.flatMap((e,t)=>[u(e,s[(t+o-1)%o],a),u(e,s[(t+1)%o],a)]),f=typeof n==`function`?n:()=>n;e.sheet(d.length,5,r,(e,t,n)=>{let r=d[e%d.length],[o,s]=t===0||t===5?[c,l]:t===1||t===4?u(r,[c,l],a):r,[p,m]=f(s),h=[p,p,p+a,m-a,m,m][t];[n.x,n.y,n.z]=i(h,s,o)})}var cs=e=>[1,-1].forEach(t=>e(t)),ls=(e,t,n)=>e>0?[t,n]:[-n,-t],X=(e,t,n,r,i,a=8)=>j(e,n.map(e=>t(...e)),r,i,{sides:a,closed:!0}),Z=(e,t,n,r,i,a,o=[1,0,0])=>{let[s,c]=[t(0,0,0),t(...o)];ce(e,[t(...n),t(...r)],i,[c[0]-s[0],c[1]-s[1],c[2]-s[2]],a,{closed:!0})};function us(e,t,n){Y(e,[[.95,1],[.95,2.72],[-3.7,2.72],[-4.55,2.3],[-4.7,1.75],[-4.2,1.35],[-3.1,1.05]],[-1.42,1.42],n(q),t),Y(e,[[.65,.5],[.65,1.02],[-.6,1.02],[-.6,.5]],[-1.05,1.05],n(J),t),cs(r=>{let[i,a]=[ls(r,1.42,1.53),ls(r,1.42,1.545)];Y(e,[[.86,1.72],[.86,2.64],[-.14,2.64],[-.14,1.3],[.34,1.3]],i,n(K),t,.045),Y(e,[[-.2,1.3],[-.2,2.64],[-2.44,2.64],[-2.44,1.18]],i,n(K),t,.05),Y(e,[[-2.5,1.18],[-2.5,2.64],[-3.68,2.64],[-4.4,2.26],[-4.52,1.78],[-4.1,1.42]],i,n(K),t,.045),Y(e,[[-.24,2.14],[-.24,2.22],[-4.3,2.22],[-4.38,2.14]],a,n(rs),t,.012),Y(e,[[-.6,1.42],[-.6,1.86],[-1.02,1.86],[-1.02,1.42]],a,n(J),t,.012),Z(e,t,[r*1.55,1.24,.1],[r*1.55,1.1,-2.9],[.05,.09],n(J))}),Y(e,[[.52,2.72],[.52,3.12],[-2.56,3.12],[-2.56,2.72]],[-1.36,1.36],n(q),t),Y(e,[[.4,3.12],[.86,3.62],[-2.98,3.62],[-2.46,3.12]],e=>{let t=C(1.24,1.66,T((e-3.12)/.5));return[-t,t]},n(q),t,.02);let r=n(is);e.sheet(20,5,r,(e,n,r)=>{let[i,a]=[-(e/20)*Math.PI*2,1-n/5];[r.x,r.y,r.z]=t(Math.sin(i)*1.52*a,3.6+.3*(1-a*a)+.03*Math.sin(e*2.4+n),-1.05+Math.cos(i)*1.78*a)}),Y(e,[[-2.72,2.72],[-2.72,3.02],[-3.7,2.98],[-4.02,2.7]],[-1.28,1.28],n(J),t,.04),Y(e,[[-4.4,2.2],[-5.3,1.76],[-5.44,1.04],[-4.96,.78],[-4.05,1.2]],[-1.12,1.12],n(q),t,.04),Y(e,[[-5.02,1.62],[-5.46,1.5],[-5.52,.96],[-5.06,.74]],[-1.18,1.18],n(J),t,.03),X(e,t,[[-.92,2.9,-3.3],[-.92,3.4,-3.32],[-.92,3.62,-3.44]],.062,n(J)),X(e,t,[[1.14,2.86,.1],[1.42,3.12,-.12],[1.58,3.26,-.7],[1.6,3.28,-2.8],[1.6,3.27,-5.62]],.165,n(K),10),X(e,t,[[1.6,3.27,-5.58],[1.6,3.25,-5.92],[1.6,3.1,-6.2],[1.6,2.8,-6.34]],e=>.2-.03*e,n(J),10),Z(e,t,[1.5,2.66,-4.1],[1.58,3.16,-4.1],[.06,.06],n(J))}function ds(e,t,n){Y(e,[[.9,1.52],[2.36,1.52],[2.42,1.8],[.9,1.8]],[-.97,.97],n(J),t),Y(e,[[.98,1.78],[2.3,1.78],[2.56,2.46],[2.42,3.32],[.98,3.32]],[-.86,.86],n(es),t,.04),cs(r=>{let i=(i,a,o=.075)=>Z(e,t,[r*i[0],i[1],i[2]],[r*a[0],a[1],a[2]],[.05,o],n(J));i([.86,1.78,2.28],[.86,2.46,2.54]),i([.86,2.46,2.54],[.86,3.32,2.41]),i([.87,1.78,1.02],[.87,3.32,1.02],.1),X(e,t,[[r*.9,3.2,2.5],[r*1.5,3.16,2.86]],.018,n(J),5),Y(e,[[2.84,2.72],[2.84,3.2],[2.91,3.2],[2.91,2.72]],ls(r,1.42,1.66),n(J),t,.015)}),Y(e,[[.82,3.32],[2.68,3.32],[2.74,3.42],[2.52,3.56],[.9,3.56]],[-1,1],n(K),t,.045);for(let r of[-.75,-.45,.45,.75])Y(e,[[2.46,3.58],[2.6,3.58],[2.62,3.72],[2.46,3.72]],[r-.09,r+.09],n(rs),t,.012);X(e,t,[[-.6,3.54,1.15],[-.6,3.76,1.15]],.07,n(as)),Y(e,[[1.1,1.84],[2.12,1.84],[2.22,2.44],[2.12,3.24],[1.1,3.24]],[.85,.875],n(ts),t,.008);let r=t(.9,0,1.06),i=t(0,0,0),a=t(0,0,1),o=M([r[0],i[1],r[2]],Math.atan2(a[0]-i[0],a[2]-i[2])+1.38);for(let[t,r,i,a]of[[0,.07,1.84,3.24],[.98,1.05,1.84,3.24],[0,1.05,1.84,1.96],[0,1.05,3.16,3.24]])Y(e,[[t,i],[r,i],[r,a],[t,a]],[-.025,.025],n(J),o,.01);Y(e,[[.05,1.94],[1,1.94],[1,3.18],[.05,3.18]],[-.008,.008],n(es),o,.004),Y(e,[[.92,1.54],[2.05,1.54],[2.05,1.6],[.92,1.6]],[.95,1.62],n(J),t,.01);let s=n(ns);X(e,t,[[1.6,1.58,.96],[1.6,2.6,.96],[1.6,2.62,1.2],[1.6,1.58,1.22]],.02,s,5),X(e,t,[[1.6,1.58,2.02],[1.6,2.5,2.02],[1.2,2.52,2.06],[.98,2.5,2.08]],.02,s,5);for(let r of[1.34,1.86])Z(e,t,[1.6,1.58,r],[1.86,.42,r],[.03,.06],n(J),[0,0,1]);for(let n=0;n<4;n++)Z(e,t,[1.64+.066*n,1.36-.29*n,1.34],[1.64+.066*n,1.36-.29*n,1.86],[.15,.03],s)}function ec(e,t,n){let r=3.1;Y(e,[[.9,.95],[2.74,.28],[2.74,.98],[.95,1.75]],[-.62,.62],n(q),t,.04),Y(e,[[2.72,.1],[2.84,.1],[2.84,1.1],[2.72,1.1]],[-3.1,r],n(q),t,.02),Y(e,[[2.8,.07],[3.86,.04],[3.86,.09],[2.8,.22]],[-3.1,r],n(ns),t,.01),X(e,t,[[-3.1,1.14,2.78],[r,1.14,2.78]],.075,n(q)),X(e,t,[[-3.04,.52,3.14],[3.04,.52,3.14]],.14,n(ns));let i=n(J);cs(a=>{let o=Array.from({length:66},(e,t)=>{let n=t/65,r=n*6.5*Math.PI*2;return[a*(3-n*2.6),.52+.25*Math.sin(r),3.14+.25*Math.cos(r)]});j(e,o.map(e=>t(...e)),.035,i,{sides:3}),Y(e,[[2.62,.08],[4.62,.05],[4.15,.52],[3.4,.98],[2.62,1.12]],ls(a,r,3.23),n(K),t,.03),Z(e,t,[a*3.04,1.16,2.82],[a*3.04,1.24,3.8],[.06,.1],n(J))});let[a,o,s]=[1.22,3.74,.56],c=(e,t=s)=>[a+Math.sin(e/6*Math.PI*2+.35)*t,o+Math.cos(e/6*Math.PI*2+.35)*t];X(e,t,[[-3.02,a,o],[3.02,a,o]],.045,n(J),6);for(let r=0;r<6;r++){let[i,a]=c(r);Z(e,t,[-3,i,a],[3,i,a],[.1,.035],n(r%2?J:ns),[0,0,1]);for(let r=0;r<20;r++){let o=-3.1+.24+r*.295;X(e,t,[[o,i,a],[o,i-.22,a-.05]],.012,n(ns),3)}}for(let r of[-3,-1.05,1.05,3])for(let i=0;i<6;i++){let[[s,l],[u,d]]=[c(i),c(i+1)];Z(e,t,[r,a,o],[r,s,l],[.025,.045],n(J)),Z(e,t,[r,s,l],[r,u,d],[.02,.04],n(J))}}function tc(e,t,n){X(e,t,[[-1.2,.92,.12],[1.2,.92,.12]],.16,n(J)),X(e,t,[[-1.3,.62,-3.72],[1.3,.62,-3.72]],.11,n(J)),Y(e,[[-3.5,.55],[-3.5,1.2],[-3.95,1.4],[-3.95,.55]],[-.3,.3],n(J),t),cs(r=>{nc(e,t,[r*1.46,.93,.12],.95,.7,r,22,n),nc(e,t,[r*1.4,.57,-3.72],.59,.42,r,16,n)})}function nc(e,t,[n,r,i],a,o,s,c,l){let u=c*4,d=[[.5,.36],[.6,.49],[.88,.5],[1,.4],[1,0],[1,-.4],[.88,-.5],[.5,-.4]],f=(c,l,d)=>e.sheet(u,l.length-1,c,(e,c,f)=>{let[p,m]=l[c],h=-s*(e/u)*Math.PI*2,g=a*(p+(d&&p>.85?(e+Math.round(Math.abs(m)*5))%4<2?0:-.055*(p>.95?1:.4):0)),_=Math.max(-a*.965,Math.sin(h)*g);[f.x,f.y,f.z]=t(n+s*m*o,r+_,i+Math.cos(h)*g)});f(l(J),d,!0),f(l(rs),[[0,.1],[.14,.12],[.18,.02],[.4,.06],[.47,.34],[.52,.37]].slice().reverse(),!1)}function rc(e,t,n){let{array:r}=e.getAttribute(`position`),{array:i}=e.getAttribute(`normal`),a=e.getAttribute(`tint`),o=N(t,.9),s=[.3,.235,.145];for(let e=0;e<a.count;e++){let[t,c,l]=[r[e*3],r[e*3+1],r[e*3+2]],u=T(1-(c-n(t,l))/1.5),d=T(.1+.4*Math.max(0,i[e*3+1])+.36*u+.12*o(t+c,l-c*.7));[0,1,2].forEach(t=>a.setComponent(e,t,C(a.getComponent(e,t),s[t],d)))}return e}var ic=`// Stalks that were cut a hand high: eight pictures side by side, four with a few of them, two
// with a handful, two with many.
//   r how pale   g how much of it is there (0.5 is the edge)   b round: which side catches light   a how near the cut
#include "noise"
in vec2 vUv;
out vec4 outColor;

void main() {
  float own = floor(vUv.x * 8.0);
  vec2 at = vec2(fract(vUv.x * 8.0), vUv.y);
  int count = own < 4.0 ? 5 : own < 6.0 ? 9 : 17;
  float each = 1.0 / float(count), px = 1.0 / 128.0;
  float edge = -9.0, tone = 0.5, side = 0.5, near = 0.0, front = -1.0;
  for (int k = 0; k < count; k++) {
    vec3 h = hash(ivec2(k, int(own)), ivec2(64), 11), j = hash(ivec2(k, int(own)), ivec2(64), 23);
    float half_ = each * mix(0.17, 0.27, h.x);
    float tall = 0.985 - 0.34 * j.x * j.x;
    float from = (float(k) + 0.5 + 0.5 * (h.y - 0.5)) * each;
    // They lean a little apart, and never out of the picture.
    float to = clamp(from + (h.z - 0.5) * 0.30, 0.06, 0.94);
    float middle = mix(clamp(from, 0.05, 0.95), to, at.y) + 0.012 * sin(at.y * 7.0 + h.x * 20.0);
    // Dry leaves hang from some of them.
    float leaf = step(0.62, j.y) * smoothstep(0.55, 0.40, abs(at.y - 0.30 - 0.3 * j.z)) * each * 0.5 * (0.6 + 0.6 * noise(vec2(at.y * 9.0, float(k)), ivec2(9, 64), 5));
    float x = at.x - middle, wide = half_ * (1.0 - 0.12 * at.y) * (1.0 + 0.35 * smoothstep(0.014, 0.0, abs(at.y - 0.46 - 0.2 * j.z)));
    float slant = tall + (h.x - 0.5) * 1.4 * x;                                   // the blade cut it aslant
    float in_ = min((wide - abs(x)) / px, (slant - at.y) * 256.0 * 0.5);
    float hangs = min((wide + leaf * step(0.0, x * (j.x - 0.5)) - abs(x)) / px, (tall * 0.75 - at.y) * 128.0);
    float here = max(in_, hangs - 0.2);
    if (here > edge && (here > -0.5 || edge < -0.5) && (j.z > front || edge < 0.5)) {
      edge = here;
      front = j.z;
      side = 0.5 + 0.5 * clamp(x / wide, -1.0, 1.0);
      tone = 0.30 + 0.55 * j.x + 0.16 * noise(vec2(at.y * 40.0, float(k) * 1.7), ivec2(40, 64), 31) - 0.20 * step(in_, 0.0);
      near = smoothstep(0.035, 0.0, slant - at.y);
    }
  }
  outColor = clamp(vec4(tone, 0.5 + edge * 0.22, side, near), 0.0, 1.0);
}
`,ac=`// Stubble: what is left standing of a field. A few stalks to a card, and every card turns to the lens.
#include "light"
#include "day"
#include "shadow"
in vec4 iRoot;    // where it stands; a number of its own
in vec4 iForm;    // how wide and how high; which picture, and whether it is turned round; how it leans
uniform float uTime;
uniform float uWind;
centroid out vec3 vLight;
centroid out vec4 vAir;
out vec4 vAt;     // place in the picture; how high on the stalk; distance
flat out vec2 vOwn;

void main() {
  vec3 at = iRoot.xyz;
  vec2 to = cameraPosition.xz - at.xz;
  float far = max(length(to), 1e-3), t = position.y;
  vec2 side = vec2(to.y, -to.x) / far;
  float number = iRoot.w * 40.0;
  // Stalks are stiff: they only shiver.
  float gust = 0.5 + 0.5 * sin(uTime * 2.1 - at.z * 0.35 + at.x * 0.23) * sin(uTime * 0.83 + at.x * 0.31 + 1.7);
  float shiver = (0.012 + uWind * gust * 0.30) * sin(uTime * (9.0 + 6.0 * iRoot.w) + number) + uWind * 0.16 * gust;
  float aside = position.x * iForm.x * 0.5 + (iForm.w + shiver) * t * iForm.y;
  vec3 P = at + vec3(side.x * aside, t * iForm.y, side.y * aside);

  // Half of what a stalk sees is sky. Down between the others it is dark.
  vec3 toward = normalize(vec3(to.x, 0.55 * far, to.y));
  float open = mix(0.20, 1.0, smoothstep(0.0, 0.9, t));
  vec3 past = skyPast(P);
  vLight = uSky * (skyOn(toward, past).x * open) + uBounce * (0.5 * open);
  if (uSunLight.g > 0.0) {
    vec3 toSun = uSun.xyz - P;
    float d2 = max(dot(toSun, toSun), 1.0);
    vLight += uSunLight * (0.5 * (1.0 + dot(toward, toSun * inversesqrt(d2))) * open / d2 * sunPast(P));
  }
  if (uTorch + uFlash > 0.0) {
    vec3 toLamp = uTorchPos - P;
    float d = length(toLamp);
    vLight += phoneLight(-dot(toLamp, uTorchDir) / d, d) * (exp(-uHaze * d) * 0.72 * mix(0.35, 1.0, open));
  }
  vAir = airTo(P);
  float picture = floor(iForm.z), turned = fract(iForm.z) > 0.25 ? -1.0 : 1.0;
  vAt = vec4((picture + 0.5 + 0.49 * position.x * turned) / 8.0, t, position.x, distance(P, cameraPosition));
  vOwn = vec2(iRoot.w, turned);
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}
`,oc=class{picture;material;time={value:0};wind={value:0};constructor({gl:e},t){this.picture=new p(e,ic,{width:1024,height:256}),this.material=new c({glslVersion:s,vertexShader:m(ac,t.pieces),fragmentShader:it,side:2,alphaToCoverage:!0,uniforms:{...F,...x(t),tStubble:{value:this.picture.pictures[0]},uTime:this.time,uWind:this.wind}})}plant(e,t,n,r){let i=new Map;for(let t of e){let e=Math.floor(-t.root[2]/n),r=i.get(e);r?r.push(t):i.set(e,[t])}for(let[e,a]of i){let i=new l(sc(a,r),this.material);i.matrixAutoUpdate=!1,t.put(i,e*n,(e+1)*n,!0)}}stir(e,t){this.time.value=e,this.wind.value=t}get painted(){return this.picture}dispose(){this.picture.dispose(),this.material.dispose()}};function sc(e,r){let[s,c]=[new Float32Array(e.length*4),new Float32Array(e.length*4)],[l,u,f]=[new d(1/0,1/0,1/0),new d(-1/0,-1/0,-1/0),new d];e.forEach(({root:e,wide:t,high:n,lean:i,tone:a,stalks:o},d)=>{s.set([...e,a],d*4);let p=o===0?r.int(4):(o===1?4:6)+r.int(2);c.set([t,n,p+(r.chance(.5)?.5:0),i],d*4),f.set(...e),l.min(f),u.max(f)});let p=new i;p.setAttribute(`position`,new a(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3));let m=new n;m.setAttribute(`position`,p.getAttribute(`position`)),m.setIndex([0,1,2,0,2,3]),m.setAttribute(`iRoot`,new t(s,4)),m.setAttribute(`iForm`,new t(c,4)),m.instanceCount=e.length;let h=l.clone().add(u).multiplyScalar(.5);return m.boundingSphere=new o(h,h.distanceTo(u)+.4),m}var Q={sky:7,shown:.36,bounce:.45,thick:.0011,lamp:34,heart:900,dusk:.03},cc={dark:[.054,.042,.04],pale:[.415,.332,.345],white:[.66,.49,.33],stain:[.205,.078,.064],shaft:[.42,.34,.26],tip:[.34,.31,.32],fringe:.1,deep:1.9,through:.34,iris:[.52,.62,.7],bead:[.3,.31,.33],cloud:.9,lid:[.165,.08,.068],lidPale:[.33,.195,.168],lids:[1,1,.6],ball:[.52,.45,.44],irisSize:.66,down:[.24,.15,.13],downPale:[.42,.32,.27]},lc=7,uc=[1.45,.94,.47],dc=[52,84],el=()=>({uTower:{value:new f(B.x,-B.s,0,0)},uRoof:{value:new f(0,0,0,0)}}),tl=class t{renderer;parts;kit=`cutfield`;room=1.2;scene=new u;mirrored=!1;angel={presence:0,voice:0,notches:0,binding:0};path=ta;mood={ambient:[0,0,0],haze:.004,far:430,look:{meterAim:.29,leastGain:.08,mostGain:.3,gloom:1.6,toe:.35,bloom:.09,noise:1.6,thick:4e-4}};pose=cr();resting=!1;constructor(e,t){this.renderer=e,this.parts=t;let{land:n,sky:r,plumes:i,heart:a,chaff:o}=t;this.scene.add(n,r.mesh,i.group,a.group,o.group)}static async build(n,i){let{gl:a,macro:o}=n,u=new h({patches:[new d(-.6,.52,.6),new d(.66,.58,.48),new d(.05,.74,-.67)],shares:[.44,.2,.36],thick:Q.thick}),g=new p(a,v,{width:1024,height:1024}),C=O(a);await re();let w=new d(B.x,U(B.x,B.s),-B.s),T=await _.grow(sr(i.fork(`cahetel`)),{day:u,feather:g.pictures[0],macro:o,colours:cc,stations:17,near:[1.6,.03],fine:!0,closed:1,drawn:!0,pieces:ct.map((e,t)=>[t,1]),cuts:[{parts:9,long:14,within:12,round:2},{parts:6,within:1/0,round:2.3}],sketch:{every:0,parts:2},own:{pieces:{veil:uo},uniforms:{uClouds:{value:new r(...dc)}}}},i.fork(`plumage`));await re();let E=new ee(u,C.pictures[0],o,{lay:[.17,.62,0,.35],wind:[.0011,6e-4,5e-4,3e-4],land:[.02,.7,.24,5]}),D=oa(i.fork(`field`));await re();let k=ss([na.x,U(na.x,na.s),-na.s],.96,(e,t)=>U(e,-t),i.fork(`harvester`));for(let e of[`soil`,`straw`,`iron`])n.tile(e),await re();let ne=el(),A={day:u,pieces:{shadow:lo},uniforms:ne},ie=new e,j=(e,t)=>{let n=new l(e,t);n.matrixAutoUpdate=!1,ie.add(n)},se=Array.from({length:8},()=>new f(0,0,.2,0)),[ce,M]=[n.tile(`soil`),n.tile(`straw`)];j(D.soil,new c({glslVersion:s,vertexShader:ae,fragmentShader:m(co,{seen:b,...A.pieces}),side:0,uniforms:{...F,...x(A),tColor:{value:ce.color},tDetail:{value:ce.detail},uTile:{value:ce.metres},tMacro:{value:o},uBump:{value:1.2},uWet:{value:1},tStraw:{value:M.color},tStrawDetail:{value:M.detail},uStraw:{value:new f(...uc,M.metres)},uSwath:{value:V.swath},uSoles:{value:se},uLanes:{value:new f(V.first,V.apart,V.track,V.wide)},uBend:{value:new f(H.from,H.slope,H.slow,V.rows)}}})),j(D.straw,S({tile:M,macro:o,bump:1.4,mortar:[.05,.036,.02]},A));let le=S({tile:n.tile(`iron`),macro:o,bump:.8,shine:.3,paint:{colour:[.5,.5,.5],left:.86}},A);j(k.mesh,le),j(D.poles,le);let N=new ue(80,5),P=new oe(n);P.plant(D.loose,N,16,i.fork(`loose`),{seenFar:!0}),y(N.group,A);let de=new oc(n,A);de.plant(D.tufts,N,9,i.fork(`tufts`)),ie.add(N.group);let et=new ti(i.fork(`ways`),w,new d(0,0,-ta.stair));return new t(n,{day:u,painted:[g,C,de.painted],cahetel:et,plumes:T,sky:E,heart:new te(u,{reach:7}),chaff:new ea(A,o,w,i.fork(`chaff`)),stubble:de,foliage:P,land:ie,shade:ne,soles:se,lamp:new d(...k.lamp)})}get soles(){return this.parts.soles}prepare({time:e,actors:t},n){let{angel:r,pose:i,parts:{day:a,cahetel:o,plumes:s,sky:c,heart:l,chaff:u,stubble:d,foliage:f,shade:p,lamp:m}}=this,h=a.uniforms;o.at(e,r,i),s.group.visible=r.presence>0,s.group.visible&&(o.lay(i,s.bones,a,e),s.follow(e,r.voice,n,()=>i.opened));let g=-n.position.z,_=(1-w(0,.45,r.presence))*w(10.5,26.5,g);n.getWorldDirection($),F.uTorch.value*=k(1+lc*_**2,$.y<-.02?-n.position.y/$.y:40);let v=w(.4,.9,r.presence),{burn:y,aperture:b,power:x,white:S}=i,E=Q.sky*(1+2.3*y)*(1-.22*v)*C(1,Q.dusk,_)*b,D=(e,t,n,r)=>e.set(C(t[0],n[0],_),C(t[1],n[1],_),C(t[2],n[2],_)).multiplyScalar(r);D(h.uSky.value,[1,.99,1],[.66,.8,1.2],E),D(h.uBounce.value,[1.03,.97,.84],[.8,.84,1],Q.bounce*(E/Q.sky)*(1+30*S+260*S**4));let O=E*C(Q.shown,1,.8*y);D(c.bright,[.68,.92,1.02],[.5,.66,1],O),D(c.deep,[.46,.68,.8],[.3,.4,.66],O),D(c.foot,[.76,.95,1.02],[2.1,1.45,1.05],O),h.uGrey.value.copy(c.foot).multiplyScalar(.86),h.uVeil.value.copy(c.bright).multiplyScalar(.86),$.set(i.root.x,i.root.y+46+.5*i.aloft,i.root.z).sub(n.position).normalize(),c.behind.set($.x,$.y,$.z,7),c.behindLight.set(1.03,1,.95).multiplyScalar((4.5*y+.22*v+.6*r.voice)*b),c.at(e),x>0?(h.uSun.value.set(0,1.9,-ta.stair-.5,.11),h.uSunLight.value.set(1.02,1,.94).multiplyScalar(Q.heart*x*.02*b)):(h.uSun.value.set(m.x,m.y,m.z,.1),h.uSunLight.value.set(1.05,.86,.55).multiplyScalar(Q.lamp*w(.45,.8,_))),l.follow(h.uSunLight.value.y,C(1,.5,i.shut)+S);let ee=(w(0,1,i.rises[0])+w(0,1,i.rises[1])+w(0,1,i.rises[2]))/3;rl.set(0,at,0),ei(i.bow,rl),p.uTower.value.set(i.root.x,i.root.z,i.aloft,r.presence>0?C(28,46,ee)*(1-.35*i.over)+i.aloft:0),p.uRoof.value.set(C(i.root.x+rl.x,0,i.shut),i.root.y+rl.y,C(i.root.z+rl.z,-ta.stair-6,i.down),10*i.over);let te=r.binding>0?0:T((r.presence-.452)/.36);if(u.blow(e,i.wind*(1-S),te),d.stir(e,i.wind),f.stir(e),de.value.copy(h.uGrey.value),t[0]){a.on(nl,F.uAmbient.value,1.4*(1-.62*i.over));let e=.1*h.uSunLight.value.y;x>0?F.uDay.value.set(0,2.4,-ta.stair-2.4,e):F.uDay.value.w=0}else F.uDay.value.w=0}rest(){this.resting=!0;for(let e of this.parts.painted)e.rest()}async wake(){if(this.resting){this.resting=!1;for(let e of this.parts.painted)e.paint(),await ne(this.renderer.gl)}}dispose(){let{plumes:e,sky:t,heart:n,chaff:r,stubble:i,foliage:a,land:o,painted:s}=this.parts;le(o);for(let o of[e,t,n,r,i,a,...s])o.dispose()}},nl=new d(0,.3,.95).normalize(),$=new d,rl=new d,il=(e,{rng:t})=>tl.build(e,t.fork(`cut field`));export{il as make};