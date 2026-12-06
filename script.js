/* ==========================================================
   eero — Time Ring figure + clock
   1) Time Ring: WebGL metaball ring around the figure
   2) Clock: HH:MM:SS in joined rings, updated every second
   ========================================================== */

/* ---------- 1. Time Ring ---------- */
(function(){
'use strict';
var N=5,Mr=84,NB=N*Mr,TAU=Math.PI*2;
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function lerp(a,b,t){return a+(b-a)*t}
function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
var GR=[
 {c:'#A5DA32',m:'#DDF56E',b:'#F8F53D'},
 {c:'#1FC8C9',m:'#A6E4DE',b:'#A9E9C6'},
 {c:'#A27BFF',m:'#D9A6FF',b:'#D3BCFF'},
 {c:'#8C9BFF',m:'#5FBDFF',b:'#C3E3FF'},
 {c:'#F4504F',m:'#F39B4A',b:'#FCC75E'}];
function hexToLab(hex){
  var n=parseInt(hex.slice(1),16);
  function lin(c){c/=255;return c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4)}
  var r=lin((n>>16)&255),g=lin((n>>8)&255),b=lin(n&255);
  var l=Math.cbrt(0.4122214708*r+0.5363325363*g+0.0514459929*b);
  var m=Math.cbrt(0.2119034982*r+0.6806995451*g+0.1073969566*b);
  var s=Math.cbrt(0.0883024619*r+0.2817188376*g+0.6299787005*b);
  return [0.2104542553*l+0.7936177850*m-0.0040720468*s,1.9779984951*l-2.4285922050*m+0.4505937099*s,0.0259040371*l+0.7827717662*m-0.8086757660*s];
}

var RT=[.0000,.0086,.0157,.0356,.0497,.0618,.0683,.0910,.0969,.1076,.1186,.1313,.1429,.1537,.1645,.1772,.1905,.2019,.2202,.2288,.2397,.2505,.2614,.2741,.2857,.2965,.3074,.3201,.3328,.3454,.3631,.3716,.3826,.3933,.4043,.4170,.4286,.4394,.4502,.4630,.4761,.4897,.5028,.5145,.5254,.5362,.5472,.5598,.5714,.5822,.5931,.6058,.6190,.6326,.6456,.6574,.6683,.6790,.6900,.7027,.7143,.7251,.7359,.7487,.7626,.7755,.7918,.7983,.8111,.8219,.8329,.8455,.8571,.8679,.8788,.8915,.8987,.9226,.9303,.9464,.9571,.9665,.9757,.9884,.0000,.0090,.0196,.0403,.0420,.0667,.0698,.0918,.0969,.1076,.1186,.1369,.1429,.1537,.1645,.1772,.1908,.2036,.2171,.2288,.2397,.2505,.2614,.2741,.2857,.2965,.3074,.3201,.3350,.3464,.3599,.3716,.3826,.3933,.4043,.4170,.4286,.4394,.4502,.4630,.4761,.4897,.5028,.5145,.5254,.5362,.5472,.5598,.5714,.5822,.5931,.6058,.6190,.6326,.6456,.6574,.6683,.6790,.6900,.7083,.7143,.7251,.7359,.7487,.7589,.7754,.7883,.8035,.8110,.8219,.8329,.8455,.8571,.8750,.8788,.8915,.8987,.9126,.9254,.9490,.9529,.9651,.9757,.9884,.0000,.0101,.0298,.0384,.0416,.0616,.0791,.0919,.0969,.1076,.1186,.1313,.1429,.1537,.1726,.1845,.1900,.2040,.2171,.2288,.2397,.2505,.2614,.2741,.2857,.2965,.3074,.3201,.3332,.3469,.3599,.3716,.3826,.3933,.4043,.4170,.4286,.4394,.4502,.4630,.4761,.4897,.5028,.5145,.5254,.5362,.5472,.5598,.5714,.5822,.5931,.6058,.6190,.6326,.6456,.6574,.6683,.6790,.6900,.7027,.7143,.7251,.7359,.7487,.7659,.7771,.7881,.8013,.8105,.8219,.8329,.8455,.8571,.8679,.8788,.8915,.8987,.9227,.9373,.9490,.9593,.9648,.9757,.9884,.0000,.0090,.0157,.0284,.0535,.0645,.0774,.0919,.0969,.1076,.1186,.1313,.1429,.1537,.1645,.1772,.1904,.2059,.2171,.2288,.2397,.2505,.2614,.2741,.2857,.2965,.3074,.3201,.3334,.3487,.3599,.3716,.3826,.3933,.4043,.4170,.4286,.4394,.4502,.4630,.4761,.4897,.5028,.5145,.5254,.5362,.5472,.5598,.5714,.5822,.5931,.6058,.6190,.6326,.6456,.6574,.6683,.6790,.6900,.7027,.7143,.7251,.7359,.7487,.7611,.7747,.7841,.8005,.8128,.8219,.8329,.8455,.8571,.8679,.8788,.8915,.8987,.9123,.9299,.9490,.9595,.9635,.9757,.9884,.0000,.0111,.0181,.0377,.0474,.0656,.0700,.0919,.0969,.1076,.1186,.1313,.1429,.1537,.1645,.1772,.1904,.2043,.2171,.2288,.2397,.2505,.2614,.2741,.2857,.2965,.3074,.3201,.3323,.3469,.3599,.3716,.3826,.3933,.4043,.4170,.4286,.4394,.4502,.4630,.4761,.4897,.5028,.5145,.5254,.5362,.5472,.5598,.5714,.5822,.5931,.6058,.6190,.6326,.6456,.6574,.6683,.6790,.6900,.7027,.7143,.7251,.7359,.7487,.7648,.7793,.7941,.7957,.8113,.8219,.8329,.8455,.8571,.8679,.8788,.8915,.9049,.9243,.9254,.9371,.9559,.9646,.9757,.9884],RD=[1.3,6.4,-11.8,-17.3,4.5,.0,1.4,-12.4,-3.1,-7.9,6.6,4.1,-4.0,4.5,-4.0,-1.6,17.3,4.4,.0,-6.1,-5.5,5.5,-7.5,-7.1,2.3,-4.0,4.7,11.9,8.6,-13.3,.0,-5.6,-.5,1.4,5.3,4.5,3.9,.5,-8.8,-8.4,-15.5,4.5,-1.8,-1.0,-1.9,-3.2,-6.6,-.2,-.7,3.9,6.6,3.9,5.5,-.1,14.3,.4,1.4,5.9,-2.3,5.5,3.4,7.3,-6.7,-7.3,8.0,-1.1,5.4,8.6,-7.4,7.6,-3.9,-2.6,9.0,.1,2.5,2.4,1.1,.0,-8.6,.0,3.7,-3.7,4.3,-7.8,4.4,3.5,-15.9,-18.9,-8.9,-13.9,-16.8,7.0,6.6,4.4,1.3,.0,-1.1,1.4,-9.2,-3.9,1.7,7.5,5.7,6.9,6.6,-1.3,7.2,1.0,5.8,8.3,1.3,8.6,5.6,-16.8,-5.3,-2.4,-7.1,4.8,1.5,-11.7,7.4,-2.7,7.6,6.0,-12.1,11.6,-3.5,-6.9,-4.9,-6.6,7.5,5.5,-7.7,.8,3.0,7.8,-.1,3.6,-2.6,3.5,7.3,-3.7,-8.7,.0,-11.1,.2,3.2,-3.8,1.1,-12.1,-3.2,8.7,8.6,4.3,2.8,-7.6,5.5,.0,-4.2,8.9,-13.6,-28.0,4.6,-1.9,-2.5,-.9,-2.5,7.7,-6.3,-2.3,.0,-16.8,-14.1,9.9,-2.2,-9.8,3.6,-1.8,-8.8,-5.1,6.5,7.6,.0,.0,14.0,-4.1,-6.6,3.5,.9,-4.6,-4.0,3.4,-1.6,2.3,7.9,18.2,-4.3,4.0,4.6,5.4,2.4,-1.6,-2.6,-3.5,-6.7,6.8,-5.7,-.9,.8,-2.0,9.8,1.9,3.6,6.1,-2.7,-8.1,-4.5,7.1,-.4,-6.1,-3.5,-4.2,8.3,-6.8,4.1,2.8,11.5,-3.2,1.0,3.6,6.4,2.5,5.5,15.3,7.5,-1.6,4.3,-2.7,-.7,9.7,.9,-5.4,5.9,-.4,-6.6,-25.2,2.3,-24.7,.8,6.5,7.6,-4.1,7.5,.5,-15.5,8.0,-13.2,1.0,.0,4.1,-6.1,-4.8,-2.3,1.5,-7.4,-1.6,2.6,6.9,-1.0,5.0,1.0,.5,3.6,2.2,2.9,-11.1,-9.0,5.3,-5.3,-1.1,12.8,-13.5,-1.5,-8.5,5.4,-4.6,-6.9,-14.6,.3,3.7,-.6,-4.7,11.0,7.9,2.7,-3.6,.7,-.1,.8,9.5,2.9,-5.4,-3.9,-1.2,-8.5,-9.0,-13.8,7.0,-1.4,9.1,6.1,-9.0,-3.4,-6.9,-3.4,5.8,-4.3,1.6,5.0,8.0,6.1,-5.7,6.4,2.6,-8.3,9.5,-7.3,-4.8,-25.6,-7.4,-4.7,43.2,4.5,-3.5,1.0,.1,-2.3,-5.2,-13.4,-14.0,1.3,-18.4,13.7,14.9,.2,1.2,3.7,.3,2.5,-4.7,-12.6,-.1,21.1,11.4,-1.1,-2.8,-2.3,-7.7,-.9,-3.5,-5.5,-.8,-1.8,14.8,4.9,-9.5,-9.3,1.6,-3.8,-7.8,-1.5,-8.2,-3.1,-5.8,4.5,2.6,-9.1,-8.8,6.1,5.5,6.8,3.0,4.2,13.7,6.3,-2.2,-7.2,-9.6,-13.0,7.8,-1.6,-3.0,-4.7,-.4,-11.9,-14.5,-7.6,-3.3,-.0,-.7,11.2,7.2,2.9,6.6,-1.8,.8,-7.5,6.4,-4.0,5.4,-.9,5.5,-25.0,-2.3,3.2,-5.6,-1.1,2.9,-5.9,4.1],RR=[.82,.68,.60,.96,1.85,.87,.49,.55,.69,.74,.71,.80,.69,.74,.64,2.44,.73,.95,.00,.68,.75,.92,.86,.91,1.24,.84,.95,.68,1.15,.94,.00,.68,.64,.71,1.26,4.46,1.16,.79,.71,1.10,.90,.88,.73,.56,.48,.79,1.18,3.35,1.21,.71,.86,1.14,3.42,1.03,.77,.66,.56,.73,3.86,4.31,3.39,1.02,.85,.91,1.88,7.16,1.00,.58,.70,.86,.91,2.18,.91,.67,.89,.70,1.33,.00,.92,.00,.75,.78,.88,.92,.70,.70,.84,.76,.98,1.79,1.18,.66,.70,.83,1.06,.00,.65,.71,1.08,1.54,.90,1.17,1.36,.92,.73,.99,1.27,.82,.69,.72,.80,.97,.93,1.12,.83,.97,.81,.89,.95,.62,.70,.76,.84,1.29,.73,1.13,3.87,1.06,.68,.89,.87,.81,.72,.71,1.06,1.14,.58,1.06,5.42,.90,.80,.84,.91,.00,.90,.83,.77,.76,1.49,2.09,6.73,1.48,1.11,.86,1.16,1.14,.96,.00,.78,1.01,1.60,1.52,1.28,1.74,1.01,1.00,.96,1.07,1.23,.78,.00,.63,2.47,6.08,15.04,.69,.71,.71,1.18,2.56,1.09,.73,.00,.00,.96,6.36,2.04,.81,.53,.73,.69,4.11,1.06,.74,.71,.97,6.76,9.99,3.84,.86,.71,.75,1.54,1.77,1.03,.71,.77,1.13,7.24,3.79,.85,.75,.65,.71,.90,1.83,.92,.78,.77,1.03,1.26,1.40,3.61,1.04,.52,.73,1.06,.83,1.58,.95,.79,.80,.93,1.20,2.04,7.31,1.13,.80,.74,.87,2.00,2.88,.91,.43,.95,2.29,19.98,18.45,1.55,.76,.84,1.15,.74,.71,1.27,21.43,1.76,1.15,.00,.64,.66,.63,3.68,1.19,.78,.71,4.08,4.70,8.81,.99,.69,.65,.66,.81,1.33,1.09,.72,.69,1.30,6.59,1.36,.96,.47,.65,.66,.70,1.11,.68,.78,.78,2.79,1.01,1.33,.92,.70,.49,.61,.72,1.00,1.51,.83,.84,1.10,2.27,1.97,1.61,.71,.65,.64,.76,2.68,2.96,1.68,.82,.83,.89,8.81,2.77,1.23,.73,.65,.66,.82,1.38,1.41,.91,.74,1.98,5.38,14.61,1.10,.54,.65,.67,.88,1.46,1.11,.87,.71,.67,.83,1.26,1.67,5.46,1.06,.77,.59,1.23,1.30,.78,.68,.70,.94,1.12,1.75,.99,.86,.74,.79,.99,1.18,.79,.67,.72,.96,1.74,1.19,1.36,.93,.80,.81,1.29,.97,.74,.67,.58,.70,1.09,1.18,.92,.94,.77,.82,1.07,.98,.74,.68,.84,.99,1.19,.91,1.14,1.03,.85,.79,.97,.94,1.10,.92,.78,.82,.83,1.17,1.38,3.34,1.03,.86,.82,1.23,1.57,.93,.78,.79,.72,1.19,3.86,1.42,1.23,.86,.92]; /* the eero Time Ring layout: per variable and 2-hour column, angle (turns), radial offset and radius (model units) */
/* on the weekend (Sat, Sun) the big shapes are the orange ones: where one variable is big, it trades places with the orange variable. Weekdays keep their other colours */
var WKE=Mr/7*5; /* first weekend column */
(function(){for(var c=WKE;c<Mr;c++){var mi=0;for(var k=1;k<N;k++)if(RR[k*Mr+c]>RR[mi*Mr+c])mi=k;
  if(mi!==4&&RR[mi*Mr+c]>3){var a=mi*Mr+c,b=4*Mr+c,t=RR[a];RR[a]=RR[b];RR[b]=t;t=RD[a];RD[a]=RD[b];RD[b]=t}}})();
RR[4*Mr+79]=0; /* Sunday: the cluster of three orange shapes loses its top one */
/* weekdays: more shapes grow big (the mid-sized ones are enlarged) */
(function(){for(var q=0;q<RR.length;q++){if(q%Mr<WKE&&RR[q]>1.2&&RR[q]<=12)RR[q]=Math.min(RR[q]*2.4,16)}})();
function bigCut(r){return r<4?r:4+(r-4)*.5} /* big shapes are eased down a little */
var RBIG=0;(function(){var m=-1;for(var q=0;q<RR.length;q++)if(q%Mr>=WKE&&RR[q]>m){m=RR[q];RBIG=q}})(); /* the biggest shape: the zoom goes there */
var VERT='#version 300 es\nin vec2 aPos;void main(){gl_Position=vec4(aPos,0.0,1.0);}';
var FRAG=['#version 300 es','precision highp float;','#define N '+NB,
'uniform vec2 uRes;uniform float uDpr,uK,uAA,uSoft,uBlk;uniform int uN;uniform vec4 uB[N];',
'uniform vec3 uGC[5],uGM[5],uGB[5];out vec4 oc;',
'vec3 l2l(vec3 c){float l_=c.x+0.3963377774*c.y+0.2158037573*c.z;float m_=c.x-0.1055613458*c.y-0.0638541728*c.z;float s_=c.x-0.0894841775*c.y-1.2914855480*c.z;float l=l_*l_*l_,m=m_*m_*m_,s=s_*s_*s_;',
' return vec3(4.0767416621*l-3.3077115913*m+0.2309699292*s,-1.2684380046*l+2.6097574011*m-0.3413193965*s,-0.0041960863*l-0.7034186147*m+1.7076147010*s);}',
'vec3 sr(vec3 c){c=clamp(c,0.0,1.0);return mix(1.055*pow(c,vec3(1.0/2.4))-0.055,c*12.92,step(c,vec3(0.0031308)));}',
'void main(){',
' vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr;',
' float Wr=1.0-1.0/(uK*uK);Wr*=Wr;',
' float F=0.0;vec2 G=vec2(0.0);vec3 ls=vec3(0.0);float cs=0.0,ws=0.0,rs=0.0;',
' for(int i=0;i<N;i++){if(i>=uN)break;vec4 d=uB[i];float r=d.z;if(r<0.4)continue;',
'  vec2 v=p-d.xy;float d2=dot(v,v)+0.001;float Rc=r*uK;float q=1.0-d2/(Rc*Rc);if(q<=0.0)continue;',
'  float f=(r*r/d2)*q*q/Wr;F+=f;',
'  G-=((r*r/Wr)*(2.0*q*q/(d2*d2)+4.0*q/(d2*Rc*Rc)))*v;',
'  float w=pow(f,0.7);int k=int(d.w+0.5);',
'  vec2 u=v/r;float yb=smoothstep(-0.1,0.95,u.y);vec3 g=mix(uGM[k],uGB[k],yb);',
'  vec2 hq=(u-vec2(0.0,-0.5))*vec2(0.78,1.0);float hs=1.0-smoothstep(0.0,0.95,length(hq));',
'  g=mix(g,uGC[k],hs*hs*(3.0-2.0*hs));',
'  ls+=w*g;cs+=w*length(g.yz);ws+=w;rs+=w*r;}',
' if(ws<=0.0){oc=vec4(0.0);return;}',
' vec3 lo=ls/ws;float c0=length(lo.yz),cT=cs/ws;if(c0>0.0001)lo.yz*=mix(1.0,clamp(cT/c0,1.0,1.8),0.7);',
' vec3 rgb=mix(sr(l2l(lo)),vec3(0.075,0.078,0.09),uBlk);',
' float Fs=max(F,1e-8);float h=inversesqrt(Fs);float gh=0.5*length(G)/(Fs*sqrt(Fs));',
' float sdIn=(1.0-h)/max(gh,0.0001);float sdOut=(F-1.0)/max(length(G),0.0001);float sd=mix(sdOut,sdIn,step(1.0,F));',
' float aa=max(uAA,uSoft*rs/ws);float a=smoothstep(-aa,aa,sd);a=a*a*(3.0-2.0*a);',
' oc=vec4(rgb*a,a);}'].join('\n');

var reduced=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
var STW=1080,STH=1920;                 /* design size of the stage in px; everything scales from it */
var CX=548,CY=936,RX=426,ELEV=.33,ROLL=-26*Math.PI/180,PERS=.30;
var SE=0,CE=1,SR=0,CR=1,RSC=1;
var ctx=[];
function mkGL(cv){
  var gl=cv.getContext('webgl2',{antialias:false,alpha:true,premultipliedAlpha:true});if(!gl)return null;
  function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(o));throw new Error('shader')}return o}
  var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VERT));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(p);gl.useProgram(p);
  var vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  var ap=gl.getAttribLocation(p,'aPos');gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
  var loc={};['uRes','uDpr','uK','uAA','uSoft','uBlk','uN','uB','uGC','uGM','uGB'].forEach(function(n){loc[n]=gl.getUniformLocation(p,n)});
  var gc=new Float32Array(15),gm=new Float32Array(15),gb=new Float32Array(15);
  GR.forEach(function(g,i){gc.set(hexToLab(g.c),i*3);gm.set(hexToLab(g.m),i*3);gb.set(hexToLab(g.b),i*3)});
  gl.uniform3fv(loc.uGC,gc);gl.uniform3fv(loc.uGM,gm);gl.uniform3fv(loc.uGB,gb);
  return {gl:gl,loc:loc,cv:cv};
}
ctx[0]=mkGL(document.getElementById('back'));ctx[1]=mkGL(document.getElementById('front'));
if(!ctx[0]||!ctx[1]){document.getElementById('nogl').hidden=false;return}
var stage=document.getElementById('stage'),dpr=1,cssW=STW;
function resize(){var r=stage.getBoundingClientRect();cssW=r.width;dpr=Math.min(window.devicePixelRatio||1,1.5,2200/Math.max(r.width,1)*1);
  ctx.forEach(function(c){c.cv.width=Math.round(r.width*dpr);c.cv.height=Math.round(r.height*dpr);c.gl.viewport(0,0,c.cv.width,c.cv.height)})}
resize();window.addEventListener('resize',resize);
/* the ring blobs (the same data as the Time Ring screen) */
var bl=[];for(var k=0;k<N;k++)for(var c=0;c<Mr;c++){var qi=k*Mr+c;bl.push({k:k,th:TAU*RT[qi],d:RD[qi],r:bigCut(RR[qi]),ph:(c*7+k*13)%11/11*TAU})}
var ub=new Float32Array(NB*4),ubF=new Float32Array(NB*4),hub=new Float32Array(NB),zs=new Float32Array(NB);
var t0=performance.now(),rot=.9,last=t0,paused=false;
function frame(now){
  var dt=Math.min(.05,(now-last)/1000);last=now;var time=(now-t0)/1000;
  rot+=dt*(reduced?0:.11);                       /* one turn in about a minute */
  var grow=ease(clamp((time-.15)/1.8,0,1)),S=cssW/STW;
  SE=Math.sin(ELEV);CE=Math.cos(ELEV);SR=Math.sin(ROLL);CR=Math.cos(ROLL);RSC=RX/200.5;
  for(var i=0;i<NB;i++){
    var b=bl[i],th=b.th+rot,rho=RX+b.d*RSC,X=rho*Math.cos(th),Z=rho*Math.sin(th),sy=Z*SE,dep=Z*CE,pf=1/(1-dep*PERS/RX);
    var xr=X*CR-sy*SR,yr=X*SR+sy*CR,x=CX+xr*pf,y=CY+yr*pf,r=b.r*RSC*pf*grow;
    x+=Math.sin(time*.5+b.ph)*1.2;y+=Math.cos(time*.42+b.ph*1.3)*1.2;
    ub[i*4]=x*S;ub[i*4+1]=y*S;ub[i*4+2]=r*S;ub[i*4+3]=b.k;zs[i]=Z;
  }
  for(var ia=0;ia<NB;ia++){var ra=ub[ia*4+2];hub[ia]=0;if(ra<.4*S)continue;var hide=0,xa=ub[ia*4],ya=ub[ia*4+1];
    for(var ib=0;ib<NB;ib++){var rb=ub[ib*4+2];if(ib===ia||rb<2.2*ra)continue;var ex=ub[ib*4]-xa,ey=ub[ib*4+1]-ya,dd=Math.sqrt(ex*ex+ey*ey);
      var hv=clamp((rb/ra-2.2)/.5,0,1)*clamp((1.8*rb-dd)/(.15*rb),0,1);if(hv>hide)hide=hv}
    hub[ia]=hide}
  for(var ic=0;ic<NB;ic++){ub[ic*4+2]*=1-hub[ic];ubF[ic*4]=ub[ic*4];ubF[ic*4+1]=ub[ic*4+1];ubF[ic*4+3]=ub[ic*4+3];ubF[ic*4+2]=zs[ic]>0?ub[ic*4+2]:0}
  /* tiny radii are skipped by the shader (r<0.4 px); scale the threshold to the stage */
  for(var w=0;w<2;w++){var c=ctx[w],gl=c.gl,loc=c.loc,u=w?ubF:ub;
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(loc.uRes,c.cv.width,c.cv.height);gl.uniform1f(loc.uDpr,dpr);gl.uniform1f(loc.uK,2.4);gl.uniform1f(loc.uAA,.8);gl.uniform1f(loc.uSoft,0);gl.uniform1f(loc.uBlk,0);
    gl.uniform1i(loc.uN,NB);gl.uniform4fv(loc.uB,u);gl.drawArrays(gl.TRIANGLES,0,3)}
  requestAnimationFrame(frame)}
requestAnimationFrame(frame);
}());


/* ---------- 2. Clock ---------- */
(function(){
'use strict';
/* 자산_1.svg 기준 치수 */
var PAIR_W=133.95,STEP=159.11,H=76.89,CY=38.44,CX=[38.44,95.51];
var DOT_X=146.53,DOT_DY=16,DOT_R=4.15;
var FS=44,CAP=0.7;   /* 숫자 크기, 숫자 높이 비율(세로 중앙 맞춤) */
var PAIR_D='M95.51,76.89c-10.97,0-21.24-4.59-28.54-12.68-7.29,8.09-17.56,12.68-28.54,12.68C17.25,76.89,0,59.64,0,38.44S17.25,0,38.44,0c10.97,0,21.24,4.59,28.54,12.68C74.27,4.59,84.54,0,95.51,0c21.2,0,38.44,17.25,38.44,38.44s-17.25,38.44-38.44,38.44ZM66.98,57.95l1.55,1.95c6.59,8.27,16.42,13.02,26.98,13.02,19.01,0,34.47-15.46,34.47-34.47S114.52,3.97,95.51,3.97c-10.56,0-20.39,4.74-26.98,13.02l-1.55,1.95-1.55-1.95c-6.59-8.27-16.42-13.02-26.98-13.02C19.44,3.97,3.97,19.44,3.97,38.44s15.46,34.47,34.47,34.47c10.56,0,20.39-4.74,26.98-13.02l1.55-1.95Z';
var NS='http://www.w3.org/2000/svg',svg=document.getElementById('clk');if(!svg)return;
function el(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);return e}
var pairs=3,W=(pairs-1)*STEP+PAIR_W,digits=[];
svg.setAttribute('viewBox','0 0 '+W.toFixed(2)+' '+H);
var gD=el('g',{fill:'currentColor','text-anchor':'middle'}),gR=el('g',{fill:'currentColor'});
for(var p=0;p<pairs;p++){var ox=p*STEP;
  gR.appendChild(el('path',{d:PAIR_D,transform:'translate('+ox.toFixed(2)+' 0)'}));
  CX.forEach(function(cx){var t=el('text',{x:(ox+cx).toFixed(2),y:(CY+FS*CAP/2).toFixed(2),'font-size':FS});gD.appendChild(t);digits.push(t)});
  if(p<pairs-1){var dx=(DOT_X+ox).toFixed(2);
    gR.appendChild(el('circle',{cx:dx,cy:(CY-DOT_DY).toFixed(2),r:DOT_R}));
    gR.appendChild(el('circle',{cx:dx,cy:(CY+DOT_DY).toFixed(2),r:DOT_R}))}}
svg.appendChild(gD);svg.appendChild(gR);
function pad(v){return (v<10?'0':'')+v}
function tick(){var n=new Date(),s=pad(n.getHours())+pad(n.getMinutes())+pad(n.getSeconds());
  for(var i=0;i<6;i++)if(digits[i].textContent!==s[i])digits[i].textContent=s[i];
  svg.setAttribute('aria-label','현재 시각 '+s.slice(0,2)+':'+s.slice(2,4)+':'+s.slice(4))}
/* 초가 바뀌는 순간에 맞춰 갱신 */
function loop(){tick();setTimeout(loop,1000-new Date().getMilliseconds()+5)}
loop();
}());
