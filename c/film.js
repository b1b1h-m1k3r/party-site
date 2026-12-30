// Drawing engine for the party site: engraved sky and sea, mirror ball, cut-out artwork in real perspective, flying mirror tiles, road and light spots.
// Units: 1 = the width of the phone screen at distance cam.f. z grows away from the viewer. Nothing here downloads a library.
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mx=(a,b,k)=>a+(b-a)*k,TAU=Math.PI*2;
// value along keys [[u,v],...]; v can be a number or a list
const key=(K,u)=>{let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const [a,x]=K[i],[b,y]=K[i+1]||K[i],k=b>a?sm(a,b,u):1;return Array.isArray(x)?x.map((v,j)=>mx(v,y[j],k)):mx(x,y,k)};
const INKC='#0e1a2b',CREAM='#fff6e6',HOTC='#f02f68',AQUA='#6fe6dc';
function Engine(c,art='art/'){
const gl=c.getContext('webgl2',{alpha:false,antialias:true,stencil:true,depth:true,powerPreference:'high-performance',preserveDrawingBuffer:!!window.KEEP});if(!gl)return null;
const H0='#version 300 es\nprecision highp float;precision highp int;\n#define PI 3.14159265\n#define TAU 6.2831853\n',NOISE=`
float hash(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.17;}
float ln(float x,float w){float fw=fwidth(x);float d=abs(fract(x)-.5),e=max(fw,1e-4)*.75;float c=1.-smoothstep(w*.5-e,w*.5+e,d);return mix(c,w,smoothstep(.45,.9,fw));}
const vec3 INK=vec3(.045,.075,.15);
vec3 tilec(float k,float r,float T,vec3 n,float li){k=fract(k);vec3 col=k<.3?vec3(1.,.36,.52):k<.55?vec3(1.,.70,.42):k<.8?vec3(.38,.88,.86):vec3(1.,.93,.86);float sp=pow(.5+.5*sin(r*TAU+T*2.6+n.x*4.),10.);return mix(col*li,vec3(1.),sp*.85);}
`,FULL=H0+'in vec2 a;out vec2 v;uniform vec4 G;uniform vec3 W;void main(){v=a*2.;gl_Position=vec4(a*2.,0,1);v=(v*G.xy-W.xy)/W.z;}';
// G.xy = half the screen in units, W = view offset and scale (for a picture inside a picture)
const QUAD=H0+`in vec2 a;out vec2 v,q;uniform mat4 M;uniform vec4 C,G;uniform vec3 W;uniform vec4 uv;uniform vec2 L;void main(){q=a;v=vec2(mix(uv.x,uv.z,a.x+.5),mix(uv.w,uv.y,a.y+.5));vec3 p=(M*vec4(a,0,1)).xyz-C.xyz;float s=sin(C.w),k=cos(C.w);p.xy=vec2(k*p.x-s*p.y,s*p.x+k*p.y);vec2 o=(p.xy*G.z+L*p.z)*W.z+W.xy*p.z;gl_Position=vec4(o/G.xy,p.z-.12,p.z);}`;
const P={
tex:[QUAD,H0+`in vec2 v,q;out vec4 o;uniform sampler2D t;uniform float al,foil;uniform vec4 tint;void main(){vec4 c=texture(t,v);c.rgb=mix(c.rgb,tint.rgb*c.a,tint.a);if(foil>0.){vec3 h=.5+.5*cos(TAU*(dot(q,vec2(.9,1.3))*1.6+foil+vec3(0.,.33,.67)));float s=pow(.5+.5*sin(TAU*(dot(q,vec2(.8,1.))*1.1-foil*.8)),5.);c.rgb=mix(c.rgb,c.rgb*(.55+.9*h)+h*.10*c.a,.55)+s*.42*h*c.a;}o=c*al;}`],
ball:[QUAD,H0+NOISE+`in vec2 v,q;out vec4 o;uniform float T,al,rows;uniform vec4 tint;void main(){vec2 p=q*2.12;float r=length(p),aa=fwidth(r);if(r>1.05+aa)discard;vec3 n=normalize(vec3(p,sqrt(max(1.-r*r,.0004))));float ti=.12;n.yz=vec2(n.y*cos(ti)-n.z*sin(ti),n.y*sin(ti)+n.z*cos(ti));
 float la=asin(clamp(n.y,-1.,1.)),N=rows;float j=floor((la/PI+.5)*N);float am=((j+.5)/N-.5)*PI;float M=floor(max(4.,N*2.1*cos(am)));float lo=(atan(n.x,n.z)/TAU+T*.05)*M;float i=floor(lo);vec2 f=vec2(fract(lo),fract((la/PI+.5)*N));float h=hash(vec2(mod(i,M),j)*1.7+3.);
 vec3 col=tilec(n.x*.35+n.y*.3+h*.55+T*.12,h,T,n,.62+.45*clamp(dot(n,normalize(vec3(-.4,.6,.7))),0.,1.));vec2 g=min(f,1.-f);float I=1.-smoothstep(.05,.09,min(g.x,g.y));I=max(I,smoothstep(.955,.985,r));col=mix(col,INK,I);col=mix(col,tint.rgb,tint.a);float A=1.-smoothstep(1.035-aa,1.035+aa,r);o=vec4(col,1.)*A*al;}`],
sky:[FULL,H0+NOISE+`in vec2 v;out vec4 o;uniform float T,dawn,day,beam,hor,hgt,al,ff,sea;uniform vec3 moon;
void main(){vec2 uv=v;vec3 rd=normalize(vec3(uv.x,uv.y-hor,ff));vec3 m=normalize(vec3(moon.x,moon.y-hor,ff));vec3 c;
 bool wet=rd.y<0.;float h=abs(rd.y);
 if(!wet||hgt<=0.){vec3 c0=mix(mix(vec3(1.,.72,.46),vec3(1.,.90,.62),dawn),vec3(1.,.95,.80),day),c1=mix(mix(vec3(1.,.38,.50),vec3(1.,.66,.50),dawn),vec3(1.,.80,.66),day),c2=mix(mix(vec3(.36,.16,.45),vec3(.98,.50,.56),dawn),vec3(.52,.86,.84),day),c3=mix(mix(vec3(.035,.13,.25),vec3(.36,.52,.68),dawn),vec3(.10,.60,.68),day);
  h=rd.y;c=mix(c0,c1,smoothstep(-.01,.12,h));c=mix(c,c2,smoothstep(.10,.30,h));c=mix(c,c3,smoothstep(.26,.62,h));
  vec2 q=uv-moon.xy;float r=length(q),a=atan(q.y,q.x);float rays=smoothstep(.15,.95,.5+.5*sin(a*14.+T*.35))*smoothstep(1.9,.15,r);c=mix(c,mix(vec3(1.,.55,.6),vec3(.45,.95,.9),.5+.5*sin(a*7.+1.)),rays*.0*beam*smoothstep(-.02,.1,h));
  if(moon.z>0.&&beam>0.){float g=0.,rr=r/moon.z,fw=fwidth(rr);if(rr<2.4)for(int k=0;k<4;k++){float ph=float(k)*TAU/4.;float w=1.42+.24*sin(a*18.+ph+T*.2);g=max(g,1.-smoothstep(0.,2.*fw,abs(rr-w)));w=1.95+.24*sin(a*24.-ph-T*.2);g=max(g,(1.-smoothstep(0.,1.8*fw,abs(rr-w)))*.8);}c=mix(c,vec3(1.,.86,.66),0.*g*min(beam,1.)*smoothstep(-.0,.08,h));}
  c=mix(c,INK,ln(h*92.+.25*sin(rd.x*9.),mix(.10,.42,smoothstep(.05,.6,h)))*0.);
  float cd=smoothstep(.60,.70,fbm(vec2(rd.x*3.2+T*.012,h*26.)))*smoothstep(.34,.16,h)*smoothstep(.015,.05,h);c=mix(c,mix(vec3(1.,.86,.70),vec3(1.,.50,.56),.5),cd*.28);
  vec2 sg=vec2(atan(rd.x,rd.z)*46.,h*46.),si=floor(sg);float hs=hash(si);vec2 sp=fract(sg)-.5-.3*(vec2(hash(si+3.),hash(si+9.))-.5);float tw=.6+.4*sin(T*3.+hs*40.);float s=step(.965,hs)*max(smoothstep(.10,.05,length(sp)),smoothstep(.025,.0,min(abs(sp.x),abs(sp.y)))*smoothstep(.34*tw,.0,length(sp)));c=mix(c,vec3(1.,.95,.84),s*smoothstep(.22,.45,h)*(1.-dawn));
 }else{float ts=min(hgt/h,900.);vec3 p=vec3(rd.x*ts,0.,-rd.z*ts);vec2 w=p.xz+vec2(sea,0.);float fo=1.-exp(-ts*.0045);float a=vn(w*.16+T*.25)+.5*vn(w*.42-T*.35);vec3 n=normalize(vec3((vn(w*.35+vec2(T*.5,0.))-.5)*.28,1.,(vn(w*.35+vec2(9.,T*.6))-.5)*.4));
  vec3 s0=mix(mix(vec3(.03,.24,.36),vec3(.05,.52,.56),a*.75),mix(vec3(.08,.62,.68),vec3(.45,.90,.84),a*.7),max(dawn*.35,day));float I=ln(p.z*.62+1.3*a+.25*sin(w.x*.5+T),.30+.25*a);c=mix(s0,INK,I*.16*exp(-ts*.004));
  vec3 rf=reflect(vec3(rd.xy,-rd.z),n);rf.y=abs(rf.y);float g=smoothstep(.955,.985,dot(rf,normalize(vec3(m.xy,-m.z))));c=mix(c,mix(vec3(1.,.55,.56),vec3(1.,.88,.62),vn(w*.5)),g*.55);c=mix(c,mix(vec3(1.,.55,.50),vec3(1.,.86,.70),max(dawn*.6,day)),fo*.8);}
 o=vec4(c,1.)*al;}`],
road:[FULL,H0+NOISE+`in vec2 v;out vec4 o;uniform float T,off,top,al,dawn;void main(){float y=top-v.y;float fy=fwidth(v.y);if(y<-.002)discard;float d=1./(y+.16);float x=v.x*d*.30+off;vec3 c=mix(mix(vec3(.20,.13,.36),vec3(.40,.20,.44),smoothstep(.0,.5,y)),vec3(.62,.42,.56),dawn);
 float lines=ln(y*46.+.35*vn(vec2(x*3.,y*9.)),.34);c=mix(c,INK,lines*.55);c=mix(c,vec3(1.,.42,.55),.30*exp(-y*7.));
 float kerb=smoothstep(.030+fy,.030,y);float k2=step(.5,fract(v.x*1.9+off*2.45));c=mix(c,k2>.5?vec3(1.,.97,.9):vec3(.94,.18,.41),kerb);c=mix(c,INK,smoothstep(fy*2.,0.,abs(y-.032)-.002)+smoothstep(fy*2.,0.,abs(y)-.002));
 float dash=step(.45,fract(x*1.5))*smoothstep(.020+fy,.020,abs(y-.30));c=mix(c,vec3(1.,.80,.45),dash);o=vec4(c,1.)*al;}`],
floor:[QUAD,H0+NOISE+`in vec2 v,q;out vec4 o;uniform float T,al,beat;uniform vec2 sz;void main(){vec2 g=q*sz;vec2 i=floor(g),f=fract(g);float h=hash(i+3.),s=hash(i+floor(beat)*7.);vec3 c=s<.28?vec3(1.,.30,.48):s<.5?vec3(1.,.70,.42):s<.76?vec3(.30,.84,.82):vec3(.16,.13,.36);c=mix(c,vec3(.12,.09,.28),.52+.25*fract(beat)*h);vec2 m=min(f,1.-f);vec2 w=fwidth(g);float e=min(m.x/max(w.x,1e-4),m.y/max(w.y,1e-4));float I=1.-smoothstep(1.,2.2,e*.8);I=max(I*smoothstep(.5,.2,max(w.x,w.y)),0.);I=max(I,(1.-smoothstep(.035,.055,min(m.x,m.y)))*smoothstep(.6,.2,max(w.x,w.y)));c=mix(c,INK,I);float fd=smoothstep(.5,.30,length(q));o=vec4(c,1.)*al*fd;}`],
pool:[QUAD,H0+NOISE+`in vec2 v,q;out vec4 o;uniform float T,al,dawn;uniform vec2 sz;void main(){vec2 w=q*sz;float k=sin(w.x*1.3+T*1.7+2.*vn(w*.8+T*.3))+sin(w.y*1.7-T*1.3+w.x*.4);vec3 c=mix(mix(vec3(.10,.78,.80),vec3(.98,.55,.60),dawn*.45),mix(vec3(.78,1.,.95),vec3(1.,.93,.76),dawn),smoothstep(1.1,2.2,abs(k))*.45);o=vec4(c,1.)*al;}`],
spots:[FULL,H0+NOISE+`in vec2 v;out vec4 o;uniform float T,al;uniform vec2 ce;void main(){vec2 p=v-ce;float r=length(p),a=atan(p.y,p.x);vec3 c=vec3(0);for(int j=0;j<2;j++){float fj=float(j);float g=log(r+.12)*3.4+fj*.5;float ri=floor(g);float M=11.+fj*4.;float aa=(a/TAU+T*(.012+.01*fj)*(mod(ri,2.)*2.-1.))*M;float ai=floor(aa);float h=hash(vec2(mod(ai,M),ri+fj*31.));vec2 f=vec2(fract(aa)-.5,fract(g)-.5);float d=length(f*vec2(TAU*(r+.12)/M,(r+.12)/3.4))/(.028+.045*r);vec3 k=h<.4?vec3(1.,.36,.5):h<.7?vec3(.36,.9,.86):vec3(1.,.82,.5);c+=k*smoothstep(1.,.72,d)*step(.35,fract(h*7.3))*(.5+.5*sin(T*2.+h*30.));}o=vec4(c*al,0.);}`],
flat:[FULL,H0+'in vec2 v;out vec4 o;uniform vec4 col;void main(){o=vec4(col.rgb,1.)*col.a;}'],
mask:[FULL,H0+'in vec2 v;out vec4 o;uniform vec4 bx;uniform vec2 rr;void main(){vec2 p=v-bx.xy;float s=sin(rr.y),k=cos(rr.y);p=vec2(k*p.x+s*p.y,-s*p.x+k*p.y);vec2 q=abs(p)-bx.zw+rr.x;if(length(max(q,0.))+min(max(q.x,q.y),0.)-rr.x>0.)discard;o=vec4(0);}'],
tiles:[H0+`in vec2 a;in vec3 i0,i1,i2;in vec4 i3,i4;out vec2 q;out vec2 v;out vec3 n;out vec4 z;uniform vec4 C,G;uniform vec3 W;uniform vec2 L;void main(){q=a;v=vec2(mix(i3.x,i3.z,a.x+.5),mix(i3.w,i3.y,a.y+.5));z=i4;n=normalize(cross(i1,i2));vec3 p=i0+i1*a.x+i2*a.y-C.xyz;float s=sin(C.w),k=cos(C.w);p.xy=vec2(k*p.x-s*p.y,s*p.x+k*p.y);vec2 o=(p.xy*G.z+L*p.z)*W.z+W.xy*p.z;gl_Position=vec4(o/G.xy,p.z-.12,p.z);}`,
 H0+NOISE+`in vec2 q,v;in vec3 n;in vec4 z;out vec4 o;uniform sampler2D A,B;uniform float T,al,fog;void main(){vec2 e=.5-abs(q);vec2 w=fwidth(q);float I=1.-smoothstep(0.,1.4,min(e.x/w.x,e.y/w.y)-.055/max(w.x,w.y)*z.w);vec3 N=n.z>0.?-n:n;float li=.62+.45*clamp(dot(N,normalize(vec3(-.4,.6,-.7))),0.,1.);vec3 c=tilec(N.x*.35+N.y*.3+z.x*.55+T*.12,z.x,T,N,li);c=mix(c,vec3(1.),.35*step(q.x+q.y,.0+.6*sin(z.x*30.+T))*step(.6,z.x));
  if(z.y>0.){vec3 ph=mix(texture(A,v).rgb,texture(B,v).rgb,step(.5,z.z));c=mix(c,ph,z.y);}o=vec4(mix(c,INK,I*clamp(z.w*1.0,0.,1.)),1.)*al;}`]};
// the banknote: a sheet that bends. side 1 = front, 2 = back. hole: 0 none, 1 window cut out, 2 only the window
P.note=[H0+`in vec2 a;out vec2 v;out vec3 n,wp;uniform mat4 M;uniform vec4 C,G;uniform vec3 W;uniform vec2 L;uniform vec4 bd;uniform float T;
vec3 S(vec2 q){float z=bd.x*(q.x*q.x*4.-.33)+bd.y*sin(q.x*5.+q.y*2.+T*1.7)+bd.z*q.x*q.y*4.;return (M*vec4(q,0,1)).xyz+normalize(cross(M[0].xyz,M[1].xyz))*z;}
void main(){v=vec2(a.x+.5,.5-a.y);vec3 p=S(a);n=normalize(cross(S(a+vec2(.01,0))-p,S(a+vec2(0,.01))-p));wp=p;p-=C.xyz;vec2 o=(p.xy*G.z+L*p.z)*W.z+W.xy*p.z;gl_Position=vec4(o/G.xy,p.z-.12,p.z);}`,
H0+NOISE+`in vec2 v;in vec3 n,wp;out vec4 o;uniform sampler2D F,B,K;uniform float T,al,hole,dim;uniform vec4 fc;void main(){bool fr=gl_FrontFacing;vec2 q=fr?v:vec2(1.-v.x,v.y);vec2 e=(v-vec2(1430./1867.,510./1080.))/vec2(268./1867.,350./1080.);float r=length(e),w=fwidth(r);
 if(hole>1.5){if(r>1.012)discard;o=vec4(0);return;}vec4 c=fr?texture(F,q):texture(B,q);vec3 N=normalize(n)*(fr?1.:-1.);if(N.z>0.)N=-N;
 float li=dot(N,normalize(vec3(-.35,.55,-.75)));vec3 k=c.rgb*(.74+.34*clamp(li*1.1,0.,1.));float sp=pow(clamp(dot(N,normalize(vec3(.25+.2*sin(T*.6),.35,-.9))),0.,1.),40.);k+=c.a*sp*.10;
 if(fr){float m=texture(K,q).r;float ph=dot(q,vec2(1.5,.9))+N.x*2.2+N.y*1.6+T*.05;vec3 h=.56+.44*cos(TAU*(ph+vec3(0.,.33,.67)));float gl=pow(.5+.5*sin(TAU*(ph*.8+.2)),6.);k=mix(k,mix(k,h,.62)+gl*.55,m);}
 k=mix(k,vec3(.05,.07,.15)*c.a,dim);float A=c.a;if(hole>.5&&fr){float g=smoothstep(.985-w,.985+w,r);k*=g;A*=g;}o=vec4(k,A)*al;}`];
// the road to the party, seen from behind the car
P.way=[FULL,H0+NOISE+`in vec2 v;out vec4 o;uniform float T,al,hor,ch,f,run,bend,wd,cx,dawn;uniform vec2 mn;void main(){float y=hor-v.y;if(y<.0015)discard;float d=ch*f/y;float x=v.x*d/f+cx-bend*d*d;float s=d+run,ax=abs(x),wx=d/f*fwidth(v.x)*1.2;if(ax>wd+wx)discard;float fs=fwidth(s);
 vec3 c=mix(vec3(.16,.11,.32),vec3(.27,.15,.42),.4);
 float gx=(v.x-mn.x);float gl=exp(-gx*gx*26.)*smoothstep(.0,.05,y)*smoothstep(.75,.1,y);float gm=ln(s*4.2+1.8*vn(vec2(x*3.,s*1.6+T*.4)),.42);c=mix(c,mix(vec3(1.,.36,.52),vec3(1.,.78,.50),vn(vec2(x*4.,s*2.))),gl*.42);
 float da=step(fract(s*.42),.46)*(1.-smoothstep(.045,.045+wx,abs(ax-wd*.36)))*(1.-smoothstep(.5,1.6,fs));c=mix(c,vec3(1.,.82,.48),da);
 float kb=smoothstep(wd-.13-wx,wd-.13,ax);vec3 kc=mix(true?vec3(.93,.80,.80):vec3(.94,.18,.41),vec3(1.,.62,.66),smoothstep(.3,1.,fs));c=mix(c,kc,kb);c=mix(c,INK,(1.-smoothstep(.012,.012+wx,abs(ax-wd+.13))));
 c=mix(c,vec3(1.,.50,.55),(1.-exp(-d*.035))*.75);o=vec4(c,1.)*al*(1.-smoothstep(wd-wx,wd+wx,ax));}`];
for(const k in P)if(!['flat','mask','spots'].includes(k))P[k][1]=P[k][1].replace('void main(){','uniform vec4 mo,pa,fl;void pic(){')+`
void main(){pic();if(mo.a>0.){vec2 q=gl_FragCoord.xy-fl.xy;float a=atan(q.y,q.x),e=length(q)-fl.z*(1.+.016*sin(a*28.)+.012*sin(a*17.+1.));float k=mo.a*smoothstep(-1.,1.,e);vec3 c=o.rgb/max(o.a,.001);float l=dot(c,vec3(.34,.52,.14));vec3 d=mix(mo.rgb,pa.rgb,smoothstep(.06,.86,l));o.rgb=mix(o.rgb,d*o.a,k);if(fl.z>0.)o.rgb=mix(o.rgb,vec3(1.,.96,.88)*o.a,mo.a*(smoothstep(9.*fl.w,7.*fl.w,abs(e))));}}`;
const prog={};for(const k in P){const p=gl.createProgram(),S=[];for(const [t,s] of [[gl.VERTEX_SHADER,P[k][0]],[gl.FRAGMENT_SHADER,P[k][1]]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);gl.attachShader(p,x);S.push(x)}gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);prog[k]={p,S,u:null}}
function use(k){const o=prog[k];if(!o.u){if(!gl.getProgramParameter(o.p,gl.LINK_STATUS))throw new Error(k+': '+o.S.map(s=>gl.getShaderInfoLog(s)).join(' '));o.u={};const n=gl.getProgramParameter(o.p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(o.p,i);o.u[a.name]=[gl.getUniformLocation(o.p,a.name),a.type]}}if(E.cur!=k){gl.useProgram(o.p);E.cur=k}return o.u}
const set=(u,n,...v)=>{const x=u[n];if(!x)return;const l=x[0];x[1]==gl.FLOAT_MAT4?gl.uniformMatrix4fv(l,false,v[0]):x[1]==gl.SAMPLER_2D?gl.uniform1i(l,v[0]):gl['uniform'+v.length+'f'](l,...v)};
const vao=gl.createVertexArray();gl.bindVertexArray(vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-.5,-.5,.5,-.5,-.5,.5,.5,.5]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);const af=gl.getExtension('EXT_texture_filter_anisotropic');
// a fine grid for the banknote
const GN=36,GM=14,gv=[],gi=[];for(let j=0;j<=GM;j++)for(let i=0;i<=GN;i++)gv.push(i/GN-.5,j/GM-.5);for(let j=0;j<GM;j++)for(let i=0;i<GN;i++){const k=j*(GN+1)+i;gi.push(k,k+1,k+GN+1,k+1,k+GN+2,k+GN+1)}
const nv=gl.createVertexArray();gl.bindVertexArray(nv);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(gv),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(gi),gl.STATIC_DRAW);gl.bindVertexArray(vao);
const M=new Float32Array(16),T={};
const upload=(o,src)=>{gl.bindTexture(gl.TEXTURE_2D,o.t=o.t||gl.createTexture());gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,4);o.w=src.width;o.h=src.height;o.ok=1;o.at=performance.now();E.dirty=1};
const E={gl,c,cur:'',cam:{x:0,y:0,z:0,r:0,f:1.6,lx:0,ly:0},view:{x:0,y:0,s:1},ox:0,mo:[0,0,0,0],pa:[1,1,1],fl:[0,0,0],px:1,W:1,H:1,U:1,hw:.5,hh:1,dirty:1,mis:0,T,
 size(w,h,d){const W=Math.round(w*d),H=Math.round(h*d);if(c.width!=W||c.height!=H){c.width=W;c.height=H}E.W=w;E.H=h;E.U=Math.min(w,h*.5);E.hw=w/E.U/2;E.hh=h/E.U/2;E.wide=w/E.U;E.px=E.U*d;gl.viewport(0,0,W,H);E.dirty=1},
 check(){for(const k in prog)use(k)},
 // pictures: load(name) starts a download, tex(name) returns it once it's there
 load(...names){return Promise.all(names.flat().map(n=>{const o=T[n]||(T[n]={});return o.p||(o.p=new Promise(r=>{const m=new Image();m.decoding='async';m.onload=()=>{const go=()=>{try{upload(o,m)}catch(e){}r()};m.decode?m.decode().then(go,go):go()};m.onerror=()=>r();m.src=n.includes('/')?n:art+n+'.webp'}))}))},
 canvas(n,w,h,fn){const o=T[n]||(T[n]={});if(o.ok&&!fn.force)return o;const k=document.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d');fn(x,w,h);upload(o,k);return o},
 drop(n){const o=T[n];if(o&&o.t){gl.deleteTexture(o.t);delete T[n]}},
 ready:n=>T[n]&&T[n].ok,
 base(u){set(u,'C',E.cam.x,E.cam.y,E.cam.z,E.cam.r);set(u,'G',E.hw,E.hh,E.cam.f,0);set(u,'W',E.view.x+E.ox,E.view.y,E.view.s);set(u,'L',E.cam.lx,E.cam.ly);if(u.mo){set(u,'mo',...E.mo);if(E.mo[3]){set(u,'pa',...E.pa,0);const [x,y,r]=E.fl;set(u,'fl',c.width/2+x*E.px,c.height/2+y*E.px,r*E.px,E.px/390)}}},
 // draw in two printing inks. k: how much, ink and paper as hex
 ink(k,a='#0e1a2b',b='#fff8ec'){const h=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)/255);E.mo=[...h(a),k];E.pa=h(b)},
 // the banknote. o: r, rx, ry, bd [curl, wave, twist], hole, dim
 note(F,B,K,x,y,z,w,o={}){const A=T[F],Q=T[B],R=T[K];if(!A||!A.ok)return;const u=use('note');gl.bindVertexArray(nv);[A,Q,R].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t&&t.ok?t.t:null)});gl.activeTexture(gl.TEXTURE0);set(u,'F',0);set(u,'B',1);set(u,'K',2);E.base(u);set(u,'M',E.mat(x,y,z,w,w*1080/1867,o));set(u,'T',(o.ph||0)+E.t);set(u,'bd',...(o.bd||[0,0,0]).map(k=>k*w),0);set(u,'hole',o.hole||0);set(u,'dim',o.dim||0);set(u,'al',o.a??1);gl.drawElements(gl.TRIANGLES,GN*GM*6,gl.UNSIGNED_SHORT,0);gl.bindVertexArray(vao)},
 // draw only inside the window of the note
 window(draw,fn){gl.enable(gl.STENCIL_TEST);gl.clear(gl.STENCIL_BUFFER_BIT);gl.stencilFunc(gl.ALWAYS,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);gl.colorMask(false,false,false,false);draw();gl.colorMask(true,true,true,true);gl.stencilFunc(gl.EQUAL,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);fn();gl.disable(gl.STENCIL_TEST)},
 mat(x,y,z,w,h,o){const r=o.r||0,ry=o.ry||0,rx=o.rx||0,cz=Math.cos(r),sz=Math.sin(r),cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx);const px=(o.px||0)*w,py=(o.py||0)*h; // turns around the point px,py of the picture
  const X=[cy*cz,cx*sz+sx*sy*cz,sx*sz-cx*sy*cz],Y=[-cy*sz,cx*cz-sx*sy*sz,sx*cz+cx*sy*sz];for(let i=0;i<3;i++){M[i]=X[i]*w;M[4+i]=Y[i]*h;M[8+i]=0;M[12+i]=[x+px,y+py,z][i]-X[i]*px-Y[i]*py}M[15]=1;M[3]=M[7]=M[11]=0;return M},
 // a cut-out picture. y is its middle, or its foot with b:1
 q(n,x,y,z,w,o={}){const t=typeof n=='string'?T[n]:n;if(!t){E.load(n);E.mis++;return}if(!t.ok||z-E.cam.z<.13)  {if(!t.ok)E.mis++;return}const uv=o.uv||[0,0,1,1],h=o.h||w*t.h*(uv[3]-uv[1])/(t.w*Math.abs(uv[2]-uv[0]));if(o.b)y+=h/2;const u=use('tex');gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t.t);set(u,'t',0);E.base(u);set(u,'M',E.mat(x,y,z,o.flip?-w:w,h,o));set(u,'uv',...uv);set(u,'al',o.a??1);set(u,'foil',o.foil||0);set(u,'tint',...(o.tint||[0,0,0,0]));gl.drawArrays(gl.TRIANGLE_STRIP,0,4)},
 ball(x,y,z,r,o={}){if(z-E.cam.z<.13)return;const u=use('ball');E.base(u);set(u,'M',E.mat(x,y,z,2.12*r,2.12*r,o));set(u,'uv',0,0,1,1);set(u,'T',o.T??E.t);set(u,'rows',o.rows||19);set(u,'al',o.a??1);set(u,'tint',...(o.tint||[0,0,0,0]));gl.drawArrays(gl.TRIANGLE_STRIP,0,4)},
 plane(k,x,y,z,w,h,o={}){const u=use(k);E.base(u);set(u,'M',E.mat(x,y,z,w,h,{rx:Math.PI/2,...o}));set(u,'uv',0,0,1,1);set(u,'T',E.t);set(u,'al',o.a??1);set(u,'beat',o.beat||0);set(u,'sz',w*(o.d||4),h*(o.d||4));set(u,'dawn',o.dawn||0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)},
 full(k,o){const u=use(k);E.base(u);set(u,'T',E.t);set(u,'al',1);for(const n in o)set(u,n,...[].concat(o[n]));gl.drawArrays(gl.TRIANGLE_STRIP,0,4)},
 // sky and sea. hor: height of the horizon on screen, moon: [x,y,r] of the ball on screen
 sky(o={}){E.full('sky',{ff:1.3,hor:-.35,hgt:5,dawn:0,day:0,beam:1,sea:0,moon:[0,.5,.4],...o})},
 fill(r,g,b,a){E.full('flat',{col:[r,g,b,a]})},spots(o){gl.blendFunc(gl.ONE,gl.ONE);E.full('spots',{ce:[0,.4],al:.6,...o});gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)},
 // where a point ends up on screen, in units
 at(x,y,z){const C=E.cam,d=z-C.z,s=Math.sin(C.r),k=Math.cos(C.r),a=x-C.x,b=y-C.y;return[(k*a-s*b)*C.f/d+C.lx,(s*a+k*b)*C.f/d+C.ly,C.f/d]},
 // draw inside a shape only (box: centre, half size; round corner; turn)
 inside(bx,rr,turn,fn,rim){const V=E.view;if(rim){const g=.004+.05*Math.min(bx[2],bx[3]);E.inside([bx[0],bx[1],bx[2]+g,bx[3]+g],rr+g*(rr>0),turn,()=>E.fill(.055,.10,.17,1));E.view=V}gl.enable(gl.STENCIL_TEST);gl.clear(gl.STENCIL_BUFFER_BIT);gl.stencilFunc(gl.ALWAYS,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);gl.colorMask(false,false,false,false);E.view={x:0,y:0,s:1};E.full('mask',{bx,rr:[rr,turn||0]});gl.colorMask(true,true,true,true);gl.stencilFunc(gl.EQUAL,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);E.view=V;fn();gl.disable(gl.STENCIL_TEST)},
 // mirror tiles: D holds 17 numbers each: middle, edge x, edge y, picture part, [random, photo, which photo, joint]
 tiles(D,n,o={}){if(!E.tv){E.tv=gl.createVertexArray();gl.bindVertexArray(E.tv);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);E.tb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,E.tb);gl.bufferData(gl.ARRAY_BUFFER,D.byteLength,gl.DYNAMIC_DRAW);let f=0;[3,3,3,4,4].forEach((s,i)=>{const l=gl.getAttribLocation(prog.tiles.p,'i'+i);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,68,f*4);gl.vertexAttribDivisor(l,1)}f+=s})}
  const u=use('tiles');gl.bindVertexArray(E.tv);gl.bindBuffer(gl.ARRAY_BUFFER,E.tb);gl.bufferSubData(gl.ARRAY_BUFFER,0,D.subarray(0,n*17));E.base(u);set(u,'T',E.t);set(u,'al',o.a??1);const A=T[o.A],B=T[o.B]||A;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,B&&B.ok?B.t:null);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,A&&A.ok?A.t:null);set(u,'A',0);set(u,'B',1);gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(vao)},
 begin(t){E.t=t;E.mis=0;E.mo=[0,0,0,0];E.fl=[0,0,0];gl.bindVertexArray(vao);gl.clearColor(.055,.10,.17,1);gl.clear(gl.COLOR_BUFFER_BIT)}};
return E}
// Lettering from the cards, drawn once into a picture
const fit=(x,t,font,max,w)=>{x.font='100px '+font;const m=x.measureText(t).width;return Math.min(max,100*w/m)};
function bigText(x,t,cx,y,sz,face='aq',d=12){x.save();x.font=sz+'px Limelight';x.textAlign='center';x.lineJoin='round';x.fillStyle=x.strokeStyle=INKC;x.lineWidth=sz*.05;for(let k=d;k>=0;k--){const o=k*sz*.0052;x.strokeText(t,cx+o,y+o*1.05);x.fillText(t,cx+o,y+o*1.05)}x.lineWidth=sz*.068;x.strokeText(t,cx,y);
 const g=x.createLinearGradient(0,y-sz*.74,0,y+sz*.02);(face=='aq'?[[0,'#e9fffa'],[.5,'#6fe6dc'],[.52,'#12a7ad'],[1,'#0b8f96']]:[[0,'#fff3d8'],[.45,'#ffc06a'],[.5,'#ff5f86'],[1,'#f02f68']]).forEach(s=>g.addColorStop(...s));x.fillStyle=g;x.fillText(t,cx,y);x.strokeStyle=CREAM;x.lineWidth=sz*.0136;x.strokeText(t,cx,y);
 const p=document.createElement('canvas'),s=Math.max(3,Math.round(sz*.034));p.width=4;p.height=s;const q=p.getContext('2d');q.fillStyle='rgba(14,26,43,.30)';q.fillRect(0,0,4,s*.38);x.fillStyle=x.createPattern(p,'repeat');x.fillText(t,cx,y);x.restore()}
function scriptText(x,t,cx,y,sz,d=9,col=HOTC){x.save();x.font=sz+'px "Mr Dafoe"';x.textAlign='center';x.lineJoin='round';x.strokeStyle=x.fillStyle=INKC;x.lineWidth=sz*.10;for(let k=d;k>0;k--){x.strokeText(t,cx+k*sz*.006,y+k*sz*.006)}x.strokeStyle=CREAM;x.lineWidth=sz*.085;x.strokeText(t,cx,y);x.fillStyle=col;x.fillText(t,cx,y);x.restore()}
// 600 mirrors that can become anything: a ball, letters, a floor, water, a sun, a photo. A shape gives each mirror a middle and two edges.
function Mirrors(E,wide,more){const rows=21,list=[];for(let j=0;j<rows;j++){const la=((j+.5)/rows-.5)*Math.PI*-1,m=Math.max(4,Math.floor(rows*2.1*Math.cos(la)));for(let i=0;i<m;i++)list.push([la,(i+.5*(j%2))/m*TAU,m])}
 const COL=wide?30:22,ROW=wide?20:27,N=more||COL*ROW,rnd=[];let s=7;for(let i=0;i<N*4;i++){s=(s*16807)%2147483647;rnd.push(s/2147483647)}const R=(i,k)=>rnd[(i*4+k)%rnd.length];
 const o=new Float32Array(9),D=new Float32Array(N*17);const put=(a,...v)=>{for(let i=0;i<9;i++)a[i]=v[i]};
 const S={N,COL,ROW,R,
 ball:(x,y,z,r,spin=0)=>(i,a)=>{const l=list[i];if(!l)return put(a,x,y,z,0,0,0,0,0,0);const lo=l[1]+spin,c=Math.cos(l[0]),sn=Math.sin(l[0]),q=Math.sin(lo),p=Math.cos(lo),w=TAU*c*r/l[2]*.985,h=Math.PI*r/rows*.985;put(a,x+r*c*q,y+r*sn,z-r*c*p,w*p,0,w*q,-h*sn*q,h*c,h*sn*p)},
 wall:(x,y,z,w)=>(i,a)=>{const t=w/COL,c=i%COL,r=i/COL|0;put(a,x+(c+.5-COL/2)*t,y-(r+.5-ROW/2)*t,z,t,0,0,0,t,0)},
 floor:(x,y,z,w,wave=0,t=0,gap=.96)=>(i,a)=>{const n=24,q=w/n,c=i%n,r=i/n|0,px=x+(c+.5-n/2)*q,pz=z+(r+.5)*q,h=wave*Math.sin(c*.7+t*1.6+r*.35)+wave*.7*Math.sin(r*.9-t*1.2),dx=wave*.7*Math.cos(c*.7+t*1.6+r*.35),dz=wave*(.35*Math.cos(c*.7+t*1.6+r*.35)+.63*Math.cos(r*.9-t*1.2));put(a,px,y+h,pz,q*gap,dx,0,0,dz,q*gap)},
 sun:(x,y,z,r)=>(i,a)=>{const k=Math.sqrt((i+.5)/N)*r,g=i*2.399963,q=r*.0815*Math.sqrt(594/N);put(a,x+k*Math.cos(g),y+k*Math.sin(g),z-.002*i/N,q,0,0,0,q,0)},
 points:(P,x,y,z,w,q)=>(i,a)=>{const p=P[i%P.length];put(a,x+p[0]*w,y+p[1]*w,z+(i>=P.length?.02:0),q,0,0,0,q,0)},
 burst:(x,y,z,r,t=0)=>(i,a)=>{const g=R(i,0)*TAU,h=R(i,1)*2-1,c=Math.sqrt(1-h*h),d=r*(.45+.8*R(i,2)),e=t*(R(i,3)-.5)*.6+R(i,3)*9,w=.075;put(a,x+d*c*Math.cos(g),y+d*h*1.25,z+d*c*Math.sin(g),w*Math.cos(e),0,w*Math.sin(e),0,w*Math.cos(e*1.3),w*Math.sin(e*1.3))},
 sparks:(x,y,z,w,h,t)=>(i,a)=>{const k=(R(i,0)+t*(.05+.07*R(i,1)))%1,e=t*2*(R(i,2)-.5)+i,q=.012+.03*(1-k)*R(i,3);put(a,x+(R(i,1)-.5)*w*(1+k)+.10*Math.sin(k*9+i),y+k*h,z+(R(i,2)-.5)*.5,q*Math.cos(e),0,q*Math.sin(e),0,q*Math.cos(e*.7),q*Math.sin(e*.7))},
 text(t,cols=60,ff='Limelight'){const k=document.createElement('canvas'),x=k.getContext('2d',{willReadFrequently:true});let P=[],c=cols;for(;c>20;c--){k.width=c;const L=t.split('\n');k.height=Math.ceil(c*L.length*.86+c*.1);x.font=''+(ff[0]=='L'?'':'700 ')+'100px '+ff;const z=100*c*.98/Math.max(...L.map(l=>x.measureText(l).width));x.font=(ff[0]=='L'?'':'700 ')+z+'px '+ff;x.textAlign='center';L.forEach((l,i)=>x.fillText(l,c/2,k.height/2+z*(.36+(i-(L.length-1)/2)*(ff[0]=='L'?.76:.90))));const d=x.getImageData(0,0,k.width,k.height).data;P=[];for(let j=0;j<k.height;j++)for(let i=0;i<c;i++)if(d[(j*c+i)*4+3]>110)P.push([(i+.5)/c-.5,-(j+.5-k.height/2)/c]);if(P.length<=N)break}P.cell=1/c;return P},
 // mirrors on their way from shape a to shape b. k: 0..1, look: how much of the picture they show, before and after
 A:new Float32Array(9),B:new Float32Array(9),
 draw(a,b,k,p={}){const A=S.A,B=S.B,sp=p.spread??.55,crop=p.crop||[0,0,1,1],cols=p.cols||COL,rws=p.rows||ROW;let n=0;for(let i=0;i<N;i++){a(i,A);let q=0;if(k>0){const de=p.wave?((i%COL)/COL*.6+(i/COL|0)/ROW*.4):R(i,1);q=sm(de*sp,de*sp+1-sp,k);b(i,B)}const f=n*17,sw=Math.sin(q*Math.PI)*(p.swirl??.35);
   for(let j=0;j<9;j++)o[j]=k>0?A[j]+(B[j]-A[j])*q:A[j];if(sw){o[0]+=sw*Math.sin(i*1.7+q*5);o[1]+=sw*Math.cos(i*2.3+q*4)*.8;o[2]-=sw*(p.pop??.5)*R(i,2)}
   let an=q>0&&q<1?q*TAU*(1+Math.round(R(i,3)*1)):0,ph=mx(p.pa??0,p.pb??0,sm(.35,.65,q)),wh=0;
   if(p.flip!=null){const d=((i%COL)/COL*.5+(i/COL|0)/ROW*.5)*.62,g=cl((p.flip-d)/.38);an=g<.5?g*Math.PI:(g-1)*Math.PI;wh=g>=.5?1:0}
   const lx=Math.hypot(o[3],o[4],o[5])||1e-6,ly=Math.hypot(o[6],o[7],o[8])||1e-6;let nx=(o[4]*o[8]-o[5]*o[7])/lx,ny=(o[5]*o[6]-o[3]*o[8])/lx,nz=(o[3]*o[7]-o[4]*o[6])/lx;const c=Math.cos(an),s=Math.sin(an);
   for(let j=0;j<6;j++)D[f+j]=o[j];D[f+6]=o[6]*c+nx*s;D[f+7]=o[7]*c+ny*s;D[f+8]=o[8]*c+nz*s;
   const cx=i%cols,cy=(i/cols|0),u0=crop[0]+(crop[2]-crop[0])*cx/cols,u1=crop[0]+(crop[2]-crop[0])*(cx+1)/cols,v0=crop[1]+(crop[3]-crop[1])*cy/rws,v1=crop[1]+(crop[3]-crop[1])*(cy+1)/rws;D[f+9]=u0;D[f+10]=v0;D[f+11]=u1;D[f+12]=v1;D[f+13]=R(i,0);D[f+14]=ph;D[f+15]=wh;D[f+16]=mx(p.ja??1,p.jb??p.ja??1,q);n++}
  E.tiles(D,n,p)}};return S}

// The road, the billboards and the car, shared by the versions that drive.
const BW=1300,BH=800;
function board(E,n,o){const fn=(x,w,h)=>{x.clearRect(0,0,w,h);const g=x.createLinearGradient(0,0,0,h);x.fillStyle=INKC;x.beginPath();x.roundRect(0,0,w,h,34);x.fill();x.fillStyle='#ffc06a';x.beginPath();x.roundRect(12,12,w-24,h-24,26);x.fill();
 (o.bg||['#1b2a5c','#3c1b56']).forEach((c,i,a)=>g.addColorStop(i/Math.max(1,a.length-1),c));x.fillStyle=g;x.beginPath();x.roundRect(52,52,w-104,h-104,10);x.fill();x.save();x.clip();x.lineWidth=3;x.strokeStyle=o.ln||'rgba(111,230,220,.20)';x.restore();x.lineWidth=7;x.strokeStyle=INKC;x.strokeRect(52,52,w-104,h-104);o.draw(x,w,h)};fn.force=o.force;E.canvas(n,BW,BH,fn)}
const big=(x,t,y,s,f,w=1040)=>bigText(x,t,BW/2-6,y,fit(x,t,'Limelight',s,w),f),small=(x,t,y,c=CREAM,s=58)=>{x.textAlign='center';x.fillStyle=c;x.font='700 '+s+'px "Josefin Sans"';x.fillText(t,BW/2,y)};
function roadArt(E){E.canvas('bulbs',BW,BH,(x,w,h)=>{const B=(a,b)=>{const g=x.createRadialGradient(a,b,2,a,b,20);g.addColorStop(0,'#fff');g.addColorStop(.42,'#fff3cf');g.addColorStop(.5,'rgba(255,220,140,.5)');g.addColorStop(1,'rgba(255,190,90,0)');x.fillStyle=g;x.fillRect(a-20,b-20,40,40)};let k=0;for(let i=0;i<21;i++)for(const y of[32,h-32])if((i+(y>99))%2)B(32+i*(w-64)/20,y);for(let j=1;j<12;j++)for(const a of[32,w-32])if((j+(a>99))%2)B(a,32+j*(h-64)/12)});
 E.canvas('post',60,900,(x,w,h)=>{x.fillStyle=INKC;x.fillRect(0,0,w,h);x.fillStyle='#ffc98a';x.fillRect(9,0,42,h);x.strokeStyle=INKC;x.lineWidth=4;});
 E.canvas('rail',1500,190,(x,w,h)=>{x.fillStyle=INKC;x.fillRect(0,0,w,h);x.clearRect(0,0,w,h);x.fillStyle='#f0cfc6';x.fillRect(0,8,w,30);for(let i=0;i<8;i++){x.fillStyle='#e9b7b4';x.fillRect(i*187+80,46,26,h-72)}});
 E.canvas('beam',900,360,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(255,240,190,.75)');g.addColorStop(1,'rgba(255,240,190,0)');x.fillStyle=g;x.beginPath();x.moveTo(0,h*.36);x.lineTo(w,0);x.lineTo(w,h);x.lineTo(0,h*.50);x.fill()});
 E.canvas('shade',600,90,(x,w,h)=>{x.save();x.scale(1,h/w);const g=x.createRadialGradient(w/2,w/2,w*.2,w/2,w/2,w/2);g.addColorStop(0,'rgba(8,14,28,.85)');g.addColorStop(1,'rgba(8,14,28,0)');x.fillStyle=g;x.fillRect(0,0,w,w);x.restore()});
 E.canvas('dash',400,30,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(255,246,230,0)');g.addColorStop(1,'rgba(255,246,230,.8)');x.fillStyle=g;x.fillRect(0,11,w,8)});
 E.canvas('wall',1500,1100,(x,w,h)=>{x.fillStyle='#17405f';x.fillRect(0,0,w,h);x.strokeStyle='#0e2236';x.lineWidth=7;for(const [y,b,c] of [[0,40,'#ffc98a']]){x.fillStyle=INKC;x.fillRect(0,y-6,w,b+12);x.fillStyle=c;x.fillRect(0,y,w,b)}});
 E.canvas('pave',1200,700,(x,w,h)=>{x.fillStyle='#f3c3bb';x.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<8;i++){if((i+j)%2){x.fillStyle='#ecb3ae';x.fillRect(i*150,j*175,150,175)}}x.strokeStyle='rgba(90,40,90,.35)';x.lineWidth=4;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*150,0);x.lineTo(i*150,h);x.stroke()}for(let j=0;j<=4;j++){x.beginPath();x.moveTo(0,j*175);x.lineTo(w,j*175);x.stroke()}});
}
const jump=(i,a=.05)=>calm?0:Math.abs(Math.sin(E.t*5.86/2+i))*a;
// the car. y is where the tyres touch the ground
function car(E,x,y,z,w,o={}){const h=w*900/2400,cy=y+h*.455,r=o.roll||0,b=o.b||0,B=(n,fx,bw,k={})=>E.q(n,x+(fx-.5)*w,y+h*.24+b*.7,z,bw*w,{b:1,py:-.5,...k});
 E.q('shade',x,y+.005,z,w*.98,{h:w*.09,a:o.sh??1});E.q('car',x,cy+b,z,w,{r:o.p||0});
 const l=o.lean||0,t=E.t,n=i=>calm?0:Math.sin(t*2.93+i)*.02;if(o.birds)o.birds(B);else{B('b00y',.275,.34,{r:l*1.3+n(2)});B('b10',.405,.35,{r:l+n(1)});B('b00',.495,.36,{r:l*.8+n(0)})}
 E.q('carnear',x,cy+b,z,w,{r:o.p||0});for(const fx of[.217,.787])E.q('wheel',x+(fx-.5)*w,y+w*.089,z,w*.188,{r});if(o.beam)E.q('beam',x+w*.76,y+h*.60+b,z,w*.62,{a:o.beam})}

// Card number -> colours, licence. Names are only here as numbers that can’t be read back.
const NOTES={"P":[["#ffb56b","#ff9ab0","#7a2a78"],["#ff6fae","#c79bff","#6a2fb8"],["#ffe39a","#ffd28a","#b3421e"],["#b8f2dc","#8ff0e0","#0b7c84"],["#ff7f9c","#8fb6ff","#24408f"],["#ffe0d0","#ffc4d6","#a81f5a"],["#ffb347","#ffcf6b","#a31c2c"],["#ffeab0","#b9f2c0","#17705a"],["#ffe6f2","#cfe4ff","#3560b8"],["#e03050","#ff8aa0","#a01f3c"],["#fff0b8","#ffe39a","#96560c"]],"N":[[0,"Make the first toast","Make the second one too"],[5,"Skip any queue at the bar","Wink at the bartender"],[1,"Run the dance floor","Turn the bass up"],[3,"Overrule the DJ once","Say Habib sent you"],[2,"Declare any song an anthem","Sing it louder"],[4,"Judge everyone’s dance moves","Show them how it’s done"],[1,"Make one dramatic entrance","Go out and do it again"],[2,"Take the last skewer","Chew faster"],[4,"Wear sunglasses in the dark","Say it’s the sunrise"],[0,"Restart the countdown at 4 AM","Blame your watch"],[6,"Be announced on arrival","Blame the First and Second"],[3,"Call everyone habibi","Call them habibi too"],[2,"Lead one conga line","Don’t stop, turn left"],[3,"Cause mild chaos","Look innocent"],[0,"Run the grill for one song","Say it’s medium rare"],[9,"Make offers nobody can refuse","You were never here"],[1,"Open the dance floor","Keep dancing"],[5,"Demand one more song","Ask for two"],[7,"Wear every flower in sight","Pretend to be a garden"],[6,"Fire one guest per hour","Fire the witness"],[10,"Be worshipped by the pool","Bless them and move on"],[2,"Pick the spot for sunrise","Point east"],[9,"Direct the group photo","Say cheese"],[6,"Enter in slow motion","Go even slower"],[8,"Send back the ice for being warm","Order snow"],[0,"Give one speech, two minutes max","Say “in conclusion”"],[4,"Park on the dance floor","Put the hazards on"],[1,"Arrive a stranger, leave a legend","Say you know Habib"],[5,"Know nobody until 1:15 AM","Hug someone"],[9,"Invent your own backstory","Add a yacht"],[2,"Dance like a regular","Order the usual"],[6,"Take the empty sofa","Put your feet up"],[10,"Make a best friend by 3 AM","Make another"],[3,"Bring one terrible joke","Tell it again"],[7,"Steal the aux with your eyes","Look at the ceiling"],[0,"Learn every name by sunrise","Call them all boss"],[4,"Start a rumour about the ball","Deny everything"],[8,"Accept every compliment","Ask for one more"],[1,"Carry somebody’s shoes","Say they’re yours"],[5,"Pick a stranger to toast","Clink first"],[9,"Be the mystery guest","Leave no surname"],[2,"Change your name for one night","Sign with a kiss"],[6,"Turn the pool into a catwalk","Do the turn"],[10,"Challenge the best dancer","Demand a rematch"],[3,"Ask the flamingo anything","Quote the flamingo"],[7,"Taste everything on the grill","Call it quality control"],[0,"Be first on the dance floor","Be last off it"],[4,"Borrow the best sunglasses here","Look better in them"],[8,"Applaud every song","Shout encore"],[1,"Request a song nobody knows","Know every word"],[5,"Give directions to nowhere","Follow the disco ball"],[9,"Read palms until sunrise","Predict a swim"],[2,"Rate every entrance out of ten","Hold up both hands"],[6,"Wear a shirt that’s too loud","Unbutton one more"],[10,"Arrive late to your own dance","Bow"],[3,"Hold a drink like a film star","Raise one eyebrow"],[7,"Swap shoes with a new friend","Keep the left one"]],"H":{"3857338679":1,"194066935":2,"953941518":3,"2062125945":4,"4200897229":5,"1250059426":6,"4293286904":7,"2890562127":8,"2700681076":9,"2078732941":10,"2714502464":11,"1010809215":12,"3214696784":13,"2818861231":14,"2163707690":15,"3774140632":16,"2196735397":17,"1947221259":18,"2272347284":19,"780759403":20,"2957259635":21,"2139277444":22,"1536416215":23,"2638101512":24,"3535778608":25,"2666589598":26,"1467382091":27,"3158248330":12,"1493476851":9,"537763272":7,"2622120223":8}};

// The Vice Note, drawn exactly like the printed card: 1867 x 1080 units. NOTES (guests.js) holds colours and licences by card number.
const NW=1867,NH=1080,NK=1.1,PKC='#f02f68';
const mixH=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const plain=n=>(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,'').trim(),hashN=n=>{let h=2166136261;for(const c of 'uv'+n){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
// a name on the list gets its own card back, everybody else gets one of the others, always the same one
function noteOf(n){const p=plain(n);let id=NOTES.H[hashN(p)]||NOTES.H[hashN(p.split(' ')[0])];const known=!!id;if(!id)id=p?28+hashN(p)%30:33;const [s,lic,caught]=NOTES.N[id-1],[l,q,dk]=NOTES.P[s];return{id,known,no:String(id).padStart(3,'0'),lic,caught,l,q,dk,name:n||'Your name'}}
const nText=(x,t,cx,y,z,f,c,sp=0,al='center')=>{x.font=f.replace('$',z+'px');x.letterSpacing=sp+'px';x.textAlign=al;x.fillStyle=c;x.fillText(t,cx+(al=='center'?sp/2:0),y)},LIM='$ Limelight',DAF='$ "Mr Dafoe"',JOS='700 $ "Josefin Sans"';
const nFit=(x,t,f,w,max)=>{x.letterSpacing='0px';x.font=f.replace('$','100px');return Math.min(max,100*w/x.measureText(t).width)};
const under={};
function paper(d,back){const k=d.dk+back;if(under[k])return under[k];const c=document.createElement('canvas');c.width=NW*NK;c.height=NH*NK;const x=c.getContext('2d');x.scale(NK,NK);const K=d.dk;
 let g=x.createLinearGradient(0,0,NW,0);g.addColorStop(0,mixH(d.q,'#fff8ec',.35));g.addColorStop(.5,'#fff8ec');g.addColorStop(1,mixH(d.l,'#fff8ec',.45));x.fillStyle=g;x.beginPath();x.roundRect(0,0,NW,NH,34);x.fill();x.clip();
 const L=(n,f)=>{x.beginPath();for(let i=0;i<=n;i++){const p=f(i);i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])}x.stroke()};
 x.lineWidth=1.5;x.globalAlpha=.20;for(let k=0;k<64;k++){x.strokeStyle=k%2?K:PKC;L(118,i=>{const q=-10+i*16;return[q,k*18-20+26*Math.sin(q/170+k*.22)+9*Math.sin(q/61-k*.35)]})}
 const ros=(cx,cy,R,n,a,c,op,w)=>{x.strokeStyle=c;x.globalAlpha=op;x.lineWidth=w;for(let k=0;k<12;k++)L(540,i=>{const u=i/540*TAU,r=R*(.55+.45*Math.cos(u*n+k*Math.PI/6)*a)+R*.12*Math.cos(u*n*2-k*.5);return[cx+r*Math.cos(u),cy+r*Math.sin(u)]})};
 g=x.createLinearGradient(240,0,1100,0);g.addColorStop(0,K);g.addColorStop(.55,PKC);g.addColorStop(1,K);back?ros(790,520,440,18,.8,g,.30,1.6):ros(670,520,430,14,.8,g,.42,1.6);
 x.globalAlpha=1;const lace=(a,b,y,v)=>{const n=Math.round((b-a)/46);for(let k=0;k<8;k++){x.strokeStyle=k%2?K:PKC;x.lineWidth=1.7;L(n*16,i=>{const u=a+(b-a)*i/n/16,z=21*Math.sin(i/16*TAU+k*Math.PI/4)*(.65+.35*Math.cos(i/8*TAU));return v?[y+z,u]:[u,y+z]})}};
 lace(128,NW-128,94);lace(128,NW-128,NH-94);lace(128,NH-128,94,1);lace(128,NH-128,NW-94,1);for(const [a,b] of [[94,94],[NW-94,94],[94,NH-94],[NW-94,NH-94]])ros(a,b,36,8,.8,K,.9,1.5);x.globalAlpha=1;x.strokeStyle=K;
 for(const [m,w,r] of [[64,3,16],[124,3,10],[131,1.2,6]]){x.lineWidth=w;x.beginPath();x.roundRect(m,m,NW-2*m,NH-2*m,r);x.stroke()}return under[k]=c}
const flour=(x,cx,y,w,c)=>{x.strokeStyle=x.fillStyle=c;x.lineWidth=4;x.beginPath();x.moveTo(cx-w,y);x.lineTo(cx-26,y);x.moveTo(cx+26,y);x.lineTo(cx+w,y);x.stroke();x.beginPath();[[0,-15],[5,-5],[15,0],[5,5],[0,15],[-5,5],[-15,0],[-5,-5]].forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](cx+a,y+b));x.fill()};
function nameOn(x,d,foil){const n=d.name,ds=/[gjpqyfJ]/.test(n);const z=nFit(x,n,DAF,/^G/.test(n)?600:780,ds?230:260);x.save();x.translate(655,500);x.rotate(-5*Math.PI/180);x.translate(-655,-500);const y=ds?545:/^G/.test(n)?510:590;x.font=z+'px "Mr Dafoe"';x.textAlign='center';x.lineJoin='round';
 if(foil){x.fillStyle='#fff';x.fillText(n,655,y)}else{x.fillStyle=x.strokeStyle=INKC;x.lineWidth=14;for(let k=9;k>0;k--){x.strokeText(n,655+k,y+k);x.fillText(n,655+k,y+k)}x.strokeStyle='#fff6e6';x.lineWidth=13;x.strokeText(n,655,y);x.fillStyle=PKC;x.fillText(n,655,y)}x.restore()}
const OV=[1430,510,268,350];
function noteFront(x,d,pic){const K=d.dk;x.save();x.scale(NK,NK);x.clearRect(0,0,NW,NH);x.drawImage(paper(d,0),0,0,NW,NH);
 if(pic){x.save();x.beginPath();x.ellipse(...OV,0,0,TAU);x.clip();x.drawImage(pic,OV[0]-OV[2],OV[1]-OV[3],OV[2]*2,OV[3]*2);x.restore()}
 nText(x,'ULUWATU VICE',655,302,nFit(x,'ULUWATU VICE',LIM,860,130),LIM,K);nText(x,'THIS NOTE ENTITLES',655,356,28,JOS,INKC,5.6);nameOn(x,d);nText(x,'TO ONE NIGHT THAT DOESN’T HAPPEN TWICE',655,716,28,JOS,INKC,2.8);flour(x,655,752,400,K);
 for(const [a,h,b,w] of [[290,'DATE','1 JAN 2027',250],[655,'VALID','1 AM TILL SUNRISE',400]]){nText(x,h,a,798,24,JOS,K,4.3);nText(x,b,a,860,nFit(x,b,LIM,w,58),LIM,INKC)}nText(x,'Habib',1020,852,76,DAF,PKC);nText(x,'THE FLAMINGO MAFIA',1020,892,18,JOS,INKC,1.6);
 nText(x,'UV '+d.no+' 2027',172,186,32,JOS,K,5,'left');nText(x,'UV '+d.no+' 2027',1700,908,32,JOS,K,5,'right');x.strokeStyle=K;for(const [m,w] of [[0,10],[14,3]]){x.lineWidth=w;x.beginPath();x.ellipse(OV[0],OV[1],OV[2]+m,OV[3]+m,0,0,TAU);x.stroke()}x.restore()}
function noteFoil(x,d){x.save();x.fillStyle='#000';x.fillRect(0,0,x.canvas.width,x.canvas.height);x.scale(NK/2,NK/2);nameOn(x,d,1);nText(x,'ULUWATU VICE',655,302,nFit(x,'ULUWATU VICE',LIM,860,130),LIM,'#fff');x.strokeStyle='#fff';x.lineWidth=10;x.beginPath();x.ellipse(...OV,0,0,TAU);x.stroke();x.restore()}
function noteBack(x,d){const K=d.dk;x.save();x.scale(NK,NK);x.clearRect(0,0,NW,NH);x.drawImage(paper(d,1),0,0,NW,NH);const c=NW/2;nText(x,'VICE LICENCE  No. '+d.no,c,232,40,JOS,K,7);nText(x,d.name,c,372,nFit(x,d.name,DAF,900,140),DAF,PKC);nText(x,'IS OFFICIALLY ALLOWED TO',c,446,36,JOS,INKC,4.4);
 const wrapN=(t,z,w)=>{x.letterSpacing='0px';x.font=z+'px Limelight';const L=[''];for(const q of t.split(' ')){const s=(L.at(-1)+' '+q).trim();if(x.measureText(s).width>w&&L.at(-1))L.push(q);else L[L.length-1]=s}return L};let z=128;while(wrapN(d.lic,z,1420).length>2)z-=2;let L=wrapN(d.lic,z,1420);if(L.length>1){let w=1420;while(w>500&&wrapN(d.lic,z,w-40).length<3)w-=40;L=wrapN(d.lic,z,w)}let y=L.length>1?448:500;for(const l of L){y+=z*1.08;nText(x,l,c,y,z,LIM,PKC)}
 flour(x,c,762,520,INKC);nText(x,'IF CAUGHT',c,824,32,JOS,K,6.4);nText(x,d.caught,c,924,nFit(x,d.caught,DAF,1200,112),DAF,PKC);x.restore()}

// One take. The Vice Note in your hand, into its window, the ride, the gate, the floor, the pool, the sunrise, and back out into the note.
const FILM={len:20,seg:[[0, 0.98, 0.9, 2.2], [0.98, 1.52, 0.7, 2.3], [1.52, 2.6, 0.8, 1.7], [2.6, 3.2, 0.7, 2], [3.2, 3.78, 1.1, 3.8], [3.78, 3.95, 0.2, 0.6], [3.95, 3.9502, 0.05, 0.1], [3.9502, 3.96, 1.6, 6.8], [3.96, 3.975, 1.6, 6.8], [3.975, 4.25, 0, 0], [4.25, 4.35, 0.1, 0.3], [4.35, 5.4, 1.1, 3.9], [5.4, 5.75, 0.15, 0.5], [5.75, 8.6, 0, 0], [8.6, 8.72, 0.12, 0.4], [8.72, 8.94, 0.55, 1.4], [8.94, 8.97, 0.1, 0.3], [8.97, 9.26, 0.55, 1.4], [9.26, 9.29, 0.1, 0.3], [9.29, 9.6, 1.1, 2.9], [9.6, 10.2, 0.35, 1.1], [10.2, 10.92, 1.2, 4.4], [10.92, 11.0, 0.1, 0.3], [11.0, 12.1, 1.1, 3.7], [12.1, 12.25, 0.15, 0.4], [12.25, 14.3, 0, 0], [14.3, 14.85, 0.3, 0.9], [14.85, 15.6, 0.9, 3.3], [15.6, 15.7, 0.1, 0.3], [15.7, 16.6, 0, 0], [16.6, 16.9, 0.2, 0.6], [16.9, 17.75, 1.1, 3.8], [17.75, 17.9, 0.12, 0.3], [17.9, 20, 1.9, 5.6]],cuts:[7.65, 9.0, 14.42, 15.72],cover:.42,first:[],then:[['crowd','rear','rearb','rearc','palm','grill'],['m09','m07','m11','h09','h07','h11'],['m10','m12','m08','house','dance','speaker','h10','h12','h12b','h12c','h08'],['drink','float','sofab']]};
const V='img/villa/';let D=null,ID=0,NP=null,G=null,mx0=0,my0=0,px=0,py=0,snapAt=0,wT=0;
// poses of a flamingo sheet: yaw .15 .55 .8 1.05 1.3 1.57 | glasses down in 3 steps, wink | from behind 4.71 ... 2.2
const FR=[.15,.55,.8,1.05,1.3,1.57],BK=[4.71,4.2,3.7,3.2,2.7,2.2];
const near=(L,y)=>{let b=0;L.forEach((v,i)=>{if(Math.abs(v-y)<Math.abs(L[b]-y))b=i});return b};
// a flamingo. yaw: 1.57 looks at us; back: seen from behind, 4.71 looks away. pose: a fixed picture of the sheet
function bird(E,n,x,y,z,w,o={}){let fl=o.flip,i=o.pose;if(i==null){let a=o.yaw??.55;if(o.back){if(a>4.71){a=9.42-a;fl=!fl}i=10+near(BK,a)}else{if(a>1.57){a=3.14-a;fl=!fl}i=near(FR,a)}}
 let uv;if(typeof n=='number'){const j=[-1,0,1,2,3,4,-1,-1,5][i]??0,k=Math.max(0,j),c=(n%2)*6+k,r=n/2|0;uv=[c/12+.0006,r/7+.0006,(c+1)/12-.0006,(r+1)/7-.0006];n='crowd'}else uv=[i%4/4+.0008,(i/4|0)/4+.0008,(i%4+1)/4-.0008,((i/4|0)+1)/4-.0008];
 if(!E.ready(n)){E.load(n);E.mis++;return}E.q(n,x,y,z,w,{b:1,...o,flip:fl,uv,h:w*1.5926*(o.sq||1)})}
const LEAD=()=>'c'+D.no;
// ---------- texts drawn into pictures
const two=(x,N,y,z,f,w)=>{const p=N.split(' ');if(N.length<12||p.length<2)return big(x,N,y,z,f,w);let b=1,d=99;for(let i=1;i<p.length;i++){const q=Math.abs(p.slice(0,i).join(' ').length-p.slice(i).join(' ').length);if(q<d){d=q;b=i}}big(x,p.slice(0,b).join(' '),y-75,z*.60,f,w);big(x,p.slice(b).join(' '),y+45,z*.60,f,w)};
FILM.setName=n=>{const e=E;if(!e||!G)return;D=noteOf(n);const S=n||'You',N=(n||'YOU').toUpperCase(),F=f=>(f.force=1,f);if(ID!=D.id){ID=D.id;E.load(LEAD()).then(()=>{snapAt=1})}snapAt=1;
 const L=[];for(const w of N.split(' '))if(L.length&&(L.at(-1)+' '+w).length<=8)L[L.length-1]+=' '+w;else L.push(w);const lg=Math.max(...L.map(l=>l.length));NP=G.text(L.join('\n'),lg>6?80:66,lg>4?'"Josefin Sans"':'Limelight');NP.rows=L.length;
 e.canvas('nB',NW*NK|0,NH*NK|0,F(x=>noteBack(x,D)));e.canvas('nK',NW*NK/2|0,NH*NK/2|0,F(x=>noteFoil(x,D)));e.canvas('nF',NW*NK|0,NH*NK|0,F(x=>noteFront(x,D)));
 
 board(e,'bd4',F({draw(x){small(x,'NOW SHOWING',190,'#ffc98a',60);two(x,N,450,250,'face');small(x,'One night only',600,CREAM,64)}}));
 board(e,'bd3',F({draw(x){small(x,'KEEP GOING,',190,CREAM,60);two(x,N,440,240,'aq',980);small(x,'they won’t start without you',610,'#ffc98a',60)}}));
 e.canvas('name',1400,460,F((x,w,h)=>{x.clearRect(0,0,w,h);const z=fit(x,S,'"Mr Dafoe"',300,w*.84);x.font=z+'px "Mr Dafoe"';x.textAlign='center';x.lineJoin='round';const y=h/2+z*.28;x.shadowColor='#f02f68';for(const b of[60,34,16]){x.shadowBlur=b;x.lineWidth=z*.085;x.strokeStyle='#f02f68';x.strokeText(S,w/2,y)}x.shadowBlur=0;x.lineWidth=z*.075;x.strokeStyle='#ff7fa6';x.strokeText(S,w/2,y);x.fillStyle='#fffaf0';x.fillText(S,w/2,y)}));
 e.canvas('tag',900,300,F((x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle=INKC;x.beginPath();x.roundRect(6,6,w-12,h-12,40);x.fill();x.fillStyle=CREAM;x.beginPath();x.roundRect(20,20,w-40,h-40,30);x.fill();const z=fit(x,S,'"Mr Dafoe"',190,w*.80);x.font=z+'px "Mr Dafoe"';x.textAlign='center';x.fillStyle=HOTC;x.fillText(S,w/2,h/2+z*.27)}));
 e.canvas('plate',480,170,F((x,w,h)=>{x.fillStyle=CREAM;x.beginPath();x.roundRect(0,0,w,h,18);x.fill();x.strokeStyle=INKC;x.lineWidth=8;x.strokeRect(12,12,w-24,h-24);nText(x,'ULUWATU',w/2,46,26,JOS,'#0b8f96',5);const t='VICE '+D.no;nText(x,t,w/2,138,nFit(x,t,LIM,w*.84,100),LIM,INKC)}));
 e.canvas('list',1000,1360,F((x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle=INKC;x.beginPath();x.roundRect(0,60,w,h-60,40);x.fill();x.fillStyle=CREAM;x.beginPath();x.roundRect(16,76,w-32,h-92,28);x.fill();x.fillStyle=INKC;x.beginPath();x.roundRect(w/2-190,0,380,120,26);x.fill();x.fillStyle='#ffc98a';x.beginPath();x.roundRect(w/2-176,14,352,92,16);x.fill();
  x.textAlign='center';x.fillStyle=INKC;x.font='110px Limelight';x.fillText('The list',w/2,270);x.fillRect(80,310,w-160,7);const Y=[420,0,760,870,980,1090,1200],W=[520,0,430,610,380,560,470];Y.forEach((y,i)=>{if(!y)return;x.fillStyle=INKC;x.beginPath();x.roundRect(190,y-52,W[i],62,8);x.fill();x.strokeStyle='#08767c';x.lineWidth=13;x.lineCap='round';x.beginPath();x.moveTo(92,y-28);x.lineTo(116,y-2);x.lineTo(156,y-56);x.stroke()});
  const z=fit(x,S,'"Mr Dafoe"',230,w*.70);x.font=z+'px "Mr Dafoe"';x.fillStyle=HOTC;x.save();x.translate(w/2,590);x.rotate(-.05);x.fillText(S,0,z*.24);x.strokeStyle=HOTC;x.lineWidth=11;x.lineCap='round';x.beginPath();x.ellipse(0,0,Math.min(430,x.measureText(S).width/2+70),z*.42+30,-.02,.3,TAU+.05);x.stroke();x.restore()}))};
FILM.init=E=>{for(const [n,t,f,z] of [['t-u','ULUWATU','aq'],['t-v','VICE','face'],['t-m','MAFIA','face'],['t-f','FLAMINGO','aq']])E.canvas(n,1400,n=='t-u'||n=='t-f'?420:620,(x,w,h)=>bigText(x,t,w/2-8,h*.80,fit(x,t,'Limelight',620,w*.90),f));roadArt(E);G=Mirrors(E,false,1500);
 board(E,'bd2',{bg:['#ff8a6b','#f02f68'],ln:'rgba(14,26,43,.20)',draw(x){big(x,'CUBAN BBQ',285,230,'aq');small(x,'It’s on us',392,CREAM,72)}});
 board(E,'bd0',{draw(x){}});board(E,'bd1',{draw(x){small(x,'NEW YEAR’S EVE AT',190,'#ffc98a',60);big(x,'EL KABRON',430,230,'face');small(x,'The countdown to 2027',600,CREAM,60)}});
 for(const [n,t] of [['st2','has everything but']])E.canvas(n,1200,260,(x,w,h)=>scriptText(x,t,w/2,h*.68,fit(x,t,'"Mr Dafoe"',190,w*.9),8,HOTC));
['BUSES','DINNER','DRINKS','DJ','POOLS','SUNRISE'].forEach((t,i)=>E.canvas('w'+i,900,240,(x,w,h)=>bigText(x,t,w/2-5,h*.76,fit(x,t,'Limelight',190,w*.92),i%4==0||i%4==3?'aq':'face')));
// one door: flat colour, gold frame, half a sun
 E.canvas('door',900,1720,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0f4a5c');g.addColorStop(1,'#0a2f45');x.fillStyle=INKC;x.fillRect(0,0,w,h);x.fillStyle='#ffc98a';x.fillRect(14,14,w-28,h-28);x.fillStyle=INKC;x.fillRect(44,44,w-88,h-88);x.fillStyle=g;x.fillRect(54,54,w-108,h-108);x.save();x.beginPath();x.rect(54,54,w-108,h-108);x.clip();for(const [r,c] of[[560,'#ffc98a'],[528,'#c93066'],[300,'#ffc98a'],[272,'#0a2f45']]){x.fillStyle=c;x.beginPath();x.arc(w-54,h-54,r,0,TAU);x.fill()}x.restore();x.fillStyle='#ffc98a';x.beginPath();x.roundRect(w-150,720,34,300,17);x.fill()});
 E.canvas('gold',64,64,x=>{const g=x.createLinearGradient(0,0,64,64);g.addColorStop(0,'#fffaf0');g.addColorStop(.55,'#ffd38a');g.addColorStop(1,'#ff9a7c');x.fillStyle=g;x.fillRect(0,0,64,64)});
 // long legs, because everybody dances
 E.canvas('legs',400,640,(x,w,h)=>{x.lineCap=x.lineJoin='round';const leg=(P)=>{for(const [c,l] of [[INKC,30],['#ff7f8c',18]]){x.strokeStyle=c;x.lineWidth=l;x.beginPath();P.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0],p[1]));x.stroke()}x.strokeStyle='rgba(14,26,43,.5)';x.lineWidth=3;for(let i=1;i<P.length-1;i++)for(let k=.06;k<.96;k+=.045){const a=mx(P[i-1][0],P[i][0],k),b=mx(P[i-1][1],P[i][1],k);x.beginPath();x.moveTo(a-7,b);x.lineTo(a+8,b+3);x.stroke()}};
  leg([[150,20],[150,330],[140,612],[92,618]]);leg([[250,20],[286,300],[236,560],[190,574]]);x.fillStyle=INKC;x.beginPath();x.ellipse(200,26,196,26,0,0,TAU);x.fill()});
 E.canvas('lamp',300,900,(x,w,h)=>{x.fillStyle=INKC;x.fillRect(136,120,28,h-120);x.fillStyle='#ffc98a';x.fillRect(143,120,14,h-120);const g=x.createRadialGradient(150,100,8,150,100,100);g.addColorStop(0,'#fff');g.addColorStop(.36,'#fff0d0');g.addColorStop(.42,'rgba(255,120,150,.75)');g.addColorStop(1,'rgba(255,60,110,0)');x.fillStyle=g;x.fillRect(50,0,200,200)});
 E.canvas('stamp',560,560,(x,w,h)=>{x.translate(w/2,h/2);x.strokeStyle=x.fillStyle='#d81f55';x.lineWidth=16;x.beginPath();x.arc(0,0,250,0,TAU);x.stroke();x.lineWidth=6;x.beginPath();x.arc(0,0,166,0,TAU);x.stroke();const arc=(t,r,s,a0)=>{x.font='700 48px "Josefin Sans"';x.textAlign='center';[...t].forEach((c,i)=>{x.save();x.rotate(a0+(i-(t.length-1)/2)*s);x.fillText(c,0,-r);x.restore()})};arc('THE FLAMINGO MAFIA',190,.166,0);x.save();x.rotate(Math.PI);arc('ULUWATU VICE',190,.17,0);x.restore();nText(x,'You’re',0,-4,120,DAF,'#d81f55');nText(x,'in',0,92,120,DAF,'#d81f55')});
 FILM.setName(window.STAR||'')};
// the six hosts, each caught in the act: the world turns to banknote, they stay in colour
const FZ=[],MF={a:99,b:99};
FILM.draw=(E,u,t,dt)=>{px+=(mx0-px)*.07;py+=(my0-py)*.07;E.cam={x:0,y:0,z:0,r:0,f:1.6,lx:0,ly:0};
 if(!D||!E.ready('nF'))return;
 if(snapAt&&E.ready(LEAD())){snapAt=0;snap(E,t);E.begin(t)}
 if(u>3.95&&u<3.96)return busScene(E,cl((u-3.9502)/.0096,0,1),t),dip(E);if(u>=3.96&&u<=3.975)return kabron(E,cl((u-3.96)/.015,0,1),t),dip(E);
 if(u<2.02||u>17.9)noteScene(E,u,t);else world(E,u,t);
 if(u>2&&u<3.95)opening(E,u,t);dip(E);
 const z=FZ.findIndex(k=>u>=k.a&&u<k.b);if(z>=0){if(z&&u<FZ[z].a+.04)freeze(E,FZ[z-1],u,t,1);freeze(E,FZ[z],u,t)}};
// a cut in the film: the picture dips into the dark and comes back somewhere else
function dip(E){if(window.STILL)return;let d=9;for(const c of FILM.cuts)d=Math.min(d,Math.abs(s-c));const a=1-sm(.015,.15,d);if(a>0){E.mo=[0,0,0,0];E.fl=[0,0,0];E.fill(.035,.055,.12,a)}}
const flatCam=E=>{E.cam={x:0,y:0,z:0,r:0,f:1.6,lx:0,ly:0};E.mo=[0,0,0,0];E.fl=[0,0,0]};
// two buses along the coast, with the guests in the windows
function busScene(E,k,t){flatCam(E);const W=E.hw,go=calm?0:t;const Y=.20;E.sky({hor:-.12+Y*.5,moon:[.12*W/.5,.20,.34],beam:.9,dawn:.12});
 E.canvas('lane',1600,420,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3a2468');g.addColorStop(1,'#1c1740');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle=INKC;x.fillRect(0,0,w,8);x.fillStyle='#fff0dc';x.fillRect(0,8,w,6)});E.canvas('dash',1600,24,(x,w,h)=>{x.fillStyle='#ffc98a';for(let i=0;i<4;i++)x.fillRect(i*400+60,0,230,h)});
 const P=(z,y,w,sp,n)=>{for(let i=-n;i<=n;i++){let q=((i*1.35-go*sp)%(1.35*(2*n+1)));if(q<-1.35*(n+.5))q+=1.35*(2*n+1);E.q('palm',q,y,z,w,{b:1,flip:i%2,tint:PALM})}};
 P(3.2,-.62+Y*1.6,1.5,.30,2);E.q('lane',0,-1.73+Y,1.7,7,{h:2.7});for(let i=-2;i<4;i++)E.q('dash',i*2.0-(go*1.1)%2.0,-.60+Y,1.69,2.0);
 const X=(a,b)=>mx(a,0,1-Math.pow(1-sm(0,.34,k),2))+.10*k+b*Math.pow(sm(.78,1,k),2),B=(x,y,z,w,q)=>{const j=calm?0:Math.sin(go*13+q)*.004;E.q('bus',x,y+j,z,w,{b:1,r:j*.6})};
 const w=Math.min(1.12,W*2.1);B(X(-2.6,2.6)-w*.62,-.335+Y,1.68,w*.86,2);B(X(-1.9,2.8)+w*.02,-.535+Y,1.6,w,0)}
// the cliff club, and everybody watching the last sun of the year
function kabron(E,k,t){flatCam(E);const W=E.hw,w0=Math.min(1,W/.5);E.sky({hor:-.16,moon:[-.10*w0,mx(.10,.0,k),.46],beam:1.1,dawn:.2,sea:t*.02});
 E.canvas('cliff',1500,1100,(x,w,h)=>{const pt=[[1500,250],[1130,250],[1080,262],[520,270],[470,300],[500,360],[455,430],[500,520],[440,610],[480,700],[400,800],[430,900],[330,1000],[300,1100],[1500,1100]];x.beginPath();pt.forEach((p,i)=>x[i?'lineTo':'moveTo'](...p));x.closePath();const g=x.createLinearGradient(0,250,0,1100);g.addColorStop(0,'#5a2a6e');g.addColorStop(1,'#1b1a48');x.fillStyle=g;x.fill();x.save();x.clip();x.strokeStyle='rgba(255,170,130,.35)';x.lineWidth=4;for(let i=0;i<40;i++){x.beginPath();for(let j=0;j<=12;j++){const X=360+i*32+Math.sin(j*1.3+i)*16-j*9;x[j?'lineTo':'moveTo'](X,290+j*70)}x.stroke()}x.restore();x.lineWidth=14;x.strokeStyle=INKC;x.stroke();
  x.fillStyle='#ffc98a';x.fillRect(500,240,1000,16);x.fillStyle=INKC;x.fillRect(500,256,1000,8);for(let i=0;i<11;i++)x.fillRect(520+i*92,196,8,50);x.fillRect(510,190,990,8);
  const um=(X,c)=>{x.fillStyle=INKC;x.fillRect(X-4,96,8,146);x.beginPath();x.moveTo(X-92,120);x.quadraticCurveTo(X,20,X+92,120);x.closePath();x.fillStyle=c;x.fill();x.lineWidth=8;x.strokeStyle=INKC;x.stroke();x.fillStyle='#fff0dc';x.beginPath();x.moveTo(X-32,120);x.quadraticCurveTo(X,24,X+32,120);x.fill()};um(640,'#f02f68');um(870,'#16b5b8');um(1100,'#f02f68');um(1330,'#16b5b8')});
 E.canvas('sunset',600,600,(x,w)=>{const g=x.createLinearGradient(0,60,0,540);g.addColorStop(0,'#fff0c4');g.addColorStop(.6,'#ffb36b');g.addColorStop(1,'#ff6f7d');x.beginPath();x.arc(300,300,270,0,TAU);x.fillStyle=g;x.fill();x.globalCompositeOperation='destination-out';[330,382,430,474,512].forEach((y,i)=>x.fillRect(0,y,600,8+i*4))});
 E.q('sunset',-.12*w0,mx(.18,.06,k),2.6,.80);{const hw=W*2.3/1.6,cw=2.3;E.q('cliff',Math.max(.55,hw-cw*.36),-.62,2.3,cw)}const bw=Math.min(.86,W*1.62);E.q('bd1',0,.50,1.75,bw,{r:calm?0:Math.sin(t*.9)*.006});E.q('bulbs',0,.50,1.74,bw,{r:calm?0:Math.sin(t*.9)*.006,flip:Math.floor(t*2.4)%2});
 const b=i=>calm?0:Math.sin(t*1.7+i*2)*.03,y=-.92+(1-sm(0,.25,k))*-.35;bird(E,'c021',-.31*w0,y+.05,1.72,.52,{back:1,yaw:4.71+b(1)*3,r:b(1)*.5});bird(E,'c045',.33*w0,y+.03,1.72,.52,{back:1,yaw:4.71-b(2)*3,r:b(2)*.5});bird(E,LEAD(),0,y-.03,1.6,.56,{back:1,yaw:4.71+.5*Math.sin(t*.6),r:b(0)*.5})}
// ---------- the portrait on the note
function portrait(E,t,o={}){const k=o.k??1,b=calm?0:Math.sin(t*2.4)*.006;const P=E.mo;
 E.ink(k,mixH(PKC,'#fff8ec',.42),'#fff8ec');E.sky({hor:-.62,moon:[.03,.10,.52],beam:.9,dawn:.0});
 E.ink(k,'#f02f68','#fff1ea');E.ball(.03,.10,1.6,.56,{T:t*.6});
 E.ink(k,mixH(D.dk,INKC,.45),'#fff8ec');bird(E,LEAD(),.0+(o.x||0),-1.17+(o.y||0),1.6,1.10,{r:b,...(o.pose!=null?{pose:o.pose}:{yaw:o.yaw??.55})});E.mo=P}
// photograph the portrait once, so that the flying notes and the saved picture show it too
function snap(E,t){const c=document.createElement('canvas');c.width=536;c.height=700;const v=E.view,o=E.ox;E.ox=0;const s=Math.min(1,E.hh/.72);E.view={x:0,y:-.10*s,s};E.begin(t);E.sky({});portrait(E,t);const w=1.0*s*E.px*536/700*1.30,h=1.30*s*E.px;c.getContext('2d').drawImage(E.c,E.c.width/2-w/2,E.c.height/2-h/2,w,h,0,0,536,700);E.view=v;E.ox=o;FILM.pic=c;const f=x=>noteFront(x,D,c);f.force=1;E.canvas('nF',NW*NK|0,NH*NK|0,f)}
// where the window of the note is, for a note at x,y of width w turned by r
const win=(x,y,w,r)=>{const a=.2660*w,b=.0278*w*.5785,c=Math.cos(r),s=Math.sin(r);return[x+a*c-b*s,y+a*s+b*c]};
function rain(E,t,a,m=1){if(a<=0)return;const n=6;for(let i=0;i<n;i++){const q=(i*.381966)%1,sp=.028+.03*((i*.73)%1),k=(q+t*sp*(calm?0:1))%1,z=2.3+2.6*((i*.618)%1),W=(E.hw+.35)*z/1.6;if(i%2&&m<1)continue;
  E.note('nF','nB','nK',(((i*.7548)%1)*2-1)*W+.10*Math.sin(t*.7+i),(1.35-2.7*k)*(E.hh+.1)*z/1.6,z,.62,{r:i*1.3+t*.11*(i%2?1:-1),rx:t*(.35+.2*((i*.37)%1))+i,ry:Math.sin(t*.5+i*2)*.8,bd:[.10*Math.sin(t*.8+i),.03,.05],ph:i,dim:.30+.5*(z-2.3)/2.6,a})}}
function table(E,t){E.full('flat',{col:[.040,.060,.125,1]});E.spots({ce:[.12,E.hh*.9],al:.10})}
// the free space between the button on top and the words below: the note sits in the middle of it
let rm=null,rmAt=0;function room(E){const n=performance.now();if(!rm||n-rmAt>250){rmAt=n;const S=stage.getBoundingClientRect(),h=document.querySelector('.cov .foot>:not(.vh)').getBoundingClientRect().top-S.top-16,a=66,H=S.height;rm=[E.hh*(1-(a+h)/H),2*E.hh*(h-a)/H]}return rm}
function noteScene(E,u,t){const S=(E.hw*2.5+E.hh*.6)/.1435,ox0=E.ox;let w,x,y,r,rx=0,ry=0,cur,live=true;
 if(u<3){const K=sm(.12,.80,u),K2=sm(1.0,1.5,u),k3=sm(1.55,2.02,u);const FR0=room(E),w0=E.wide>1.52?Math.min(1.3,E.hw*.86):Math.min(E.hw*1.66,FR0[1]*1.42),cy=E.wide>1.52?0:FR0[0];const lw=Math.exp(mx(mx(Math.log(w0),Math.log(Math.min(2.45,E.hw*4.9+.0)),K),Math.log(3.1),K2*.55)+k3*k3*(Math.log(S)-Math.log(2.8)));w=lw;r=-.13*(1-K)+(calm?0:.012*Math.sin(t*.9)*(1-K));
  const [ax,ay]=win(0,cy,w0,-.13),tx=mx(ax,0,K),ty=mx(ay,.10,K)+(calm?0:.012*Math.sin(t*1.3)*(1-K));const o=win(0,0,w,r);x=tx-o[0];y=ty-o[1];const h=1-sm(.15,.7,u);rx=(-.16+py*.35+(calm?0:.07*Math.sin(t*.8)))*h;ry=(px*.5+(calm?0:.16*Math.sin(t*.6)))*h;cur=[.05*h+.02*(1-k3),.012*h,.03*h];
  table(E,t);rain(E,t,1-sm(.5,.95,u));const oc=[tx,ty],Ho=.1875*w,s=Math.min(1,Ho/.62);
  // turns its head, looks at you, glasses down, a wink, glasses up
  const yaw=mx(.55,1.57,sm(.45,.85,u)*sm(1.12,1.02,u)),down=sm(1.08,1.26,u)*sm(1.72,1.58,u);let pose=null;if(down>.05)pose=down<.35?6:down<.75?7:(u>1.38&&u<1.47)?9:8;
  const N={r,rx,ry,bd:cur};E.window(()=>E.note('nF','nB','nK',x,y,1.6,w,{...N,hole:2}),()=>{E.view={x:oc[0],y:oc[1]-.10*s,s};portrait(E,t,{pose,yaw});E.view={x:0,y:0,s:1}});
  E.note('nF','nB','nK',x,y,1.6,w,{...N,hole:1});return}
 // the way back: the morning becomes the picture on your note, then the note turns over
 const K=sm(17.9,18.75,u),f=sm(18.85,19.5,u);w=Math.exp(mx(Math.log(S*.9),Math.log(.95),K));const rr=.05;r=mx(0,rr,sm(18.2,18.8,u))*(1-2*f)+(calm?0:.012*Math.sin(t*.9)*f);if(E.wide>1.52)E.ox=-E.hw*.44*sm(18.6,19.3,u);const cy=E.hh*mx(.34,.03,sm(18.9,19.5,u)),e=win(0,cy,.95,rr),tx=mx(0,e[0],K),ty=mx(.06,e[1],K),o=win(0,0,w,r);x=mx(tx-o[0],0,sm(.0,.5,f));y=mx(ty-o[1],cy,sm(0,.5,f));
 const h=sm(18.5,18.9,u);rx=(-.10+py*.3+(calm?0:.04*Math.sin(t*.8)))*h;ry=Math.PI*f+(px*.4+(calm?0:.07*Math.sin(t*.6)))*h;cur=[.05*h,.012*h+.05*Math.sin(f*Math.PI),.03*h];table(E,t);rain(E,t,sm(18.2,18.9,u));const Ho=.1875*w,s=Math.min(1,Ho/.80),N={r,rx,ry,bd:cur};const z=1.6+Math.sin(f*Math.PI)*.5;family(E,u,t,cy);
 if(f<.5){E.window(()=>E.note('nF','nB','nK',x,y,z,w,{...N,hole:2}),()=>{E.view={x:tx,y:ty+.10*s-.16*(1-sm(0,.45,K)),s}; world(E,Math.min(u,18.6),t,1);E.view={x:0,y:0,s:1};E.mo=[0,0,0,0];E.fl=[0,0,0];E.cam={x:0,y:0,z:0,r:0,f:1.6,lx:0,ly:0}})}
 E.note('nF','nB','nK',x,y,z,w,{...N,hole:f<.5?1:0});
 const st=sm(19.5,19.62,u);if(st>0){const q=1+(1-st)*1.2;E.q('stamp',.36,cy-.165,1.55,.21*q,{r:-.25,a:st*.92})}}
// everybody behind your note
function family(E,u,t,cy){const g=sm(18.95,19.35,u);if(g<=0)return;E.canvas('sun-end',900,900,(x,W)=>{x.translate(W/2,W/2);for(let i=0;i<40;i++){x.fillStyle=i%2?'#b52a63':'#a32059';x.beginPath();x.moveTo(0,0);x.arc(0,0,450,i/40*TAU,(i+1)/40*TAU);x.fill()}x.globalCompositeOperation='destination-in';const q=x.createRadialGradient(0,0,60,0,0,450);q.addColorStop(0,'#000');q.addColorStop(.45,'rgba(0,0,0,.85)');q.addColorStop(1,'transparent');x.fillStyle=q;x.fillRect(-450,-450,900,900)});
 E.q('sun-end',0,cy+.26,1.9,2.1*(.6+.4*g),{r:t*.03,a:g*.95});const own='m'+D.no.slice(1);const H=(n,x,y,w,d,o)=>{if(n==own)return;const k=sm(19.24+d,19.5+d,u);if(k>0)bird(E,n,x,cy+y*k-(1-k)*.12+(calm?0:Math.abs(Math.sin(t*2.93+x*7))*.012),1.72,w*(.35+.65*k),{r:calm?0:Math.sin(t*2.93+x*9)*.03,...o})};
 H('m09',-.37,.10,.36,.10,{yaw:.8});H('m08',.37,.10,.36,.14,{yaw:.8,flip:1});H('m07',-.21,.24,.36,.06,{yaw:1.05});H('m11',.21,.24,.36,.12,{yaw:1.05,flip:1});H('m10',0,.33,.36,.16,{yaw:1.57});H('m12',-.145,-.035,.50,.2,{yaw:1.3});H(LEAD(),.155,-.05,.50,.24,{yaw:1.3,flip:1})}
// ---------- the mirror ball bursts and spells the name
const lead0=(E,u,t)=>{const d=sm(2.15,2.7,u);if(E.mo[3])E.ink(1,mixH(D.dk,INKC,.45),'#fff8ec');bird(E,LEAD(),0,-1.17-d*1.9,1.6,1.10,{yaw:.55,r:(calm?0:Math.sin(t*2.4)*.006)-d*.2});E.mo=[0,0,0,0]};
function opening(E,u,t){E.cam={x:0,y:0,z:0,r:0,f:1.6,lx:0,ly:0};const rows=NP.rows,W=1.24,q=W*NP.cell*.95;let a,b,k,p={};const out=sm(2.35,2.75,u);
 if(u<2.75){a=G.burst(0,.15,2.4,1.7,t);if(u<2.12)return lead0(E,u,t);b=a;a=G.ball(.03,.10,1.6,.56,t*.05*TAU*.6);k=sm(2.12,2.62,u)*.999;p={swirl:.1}}
 else if(u<3.75){a=G.burst(0,.15,2.4,1.7,t);b=G.points(NP,0,.06,2.2,W,q);k=sm(2.72,3.22,u);p={swirl:.2,A:'gold',pa:0,pb:.92,jb:.4}}
 else{a=G.points(NP,0,.06,2.2,W,q);b=G.burst(0,.9,1.6,3.6,t);k=sm(3.8,4.5,u)*.999;p={swirl:.3,A:'gold',pa:.92,pb:0,ja:.4,jb:1,a:sm(4.5,4.25,u)}}
 G.draw(a,b,k,p);if(u<2.75)lead0(E,u,t);const s1=sm(2.62,2.8,u)*sm(3.95,3.8,u);if(s1){const up=(rows-1)*.17;const P=(n,y,w,d,x=0)=>{const s=sm(d,d+.10,u)*sm(3.95,3.8,u);if(s)E.q(n,x,y+(1-s)*.05,2.0,w,{a:s,r:.04})};
  P('t-u',.86+up,1.06,2.62);P('t-v',.635+up,.66,2.70);P('st2',.385+up,.98,2.85);for(let i=0;i<6;i++)P('w'+i,-.33-up-(i>>1)*.19,.60,3.16+i*.07,i%2?.31:-.31)}}
// ---------- one long road: z<0 is the ride, 0 the gate, then the floor, the house, the pool, the sofa
const CZ=[[2,-47],[4.2,-46],[4.72,-37.6],[5.6,-36.6],[6.2,-24.9],[7.42,-23.8],[7.75,-14.9],[8.1,-14.0],[8.62,-4.1],[10.3,-3.5],[10.95,.7],[11.72,3.0],[12.22,3.5],[12.72,5.2],[13.36,5.45],[13.75,7.6],[14.3,11.9],[14.85,14.6],[15.72,15.0],[16.14,15.25],[16.85,20.9],[17.9,21.6],[18.7,21.9]],
 CY=[[2,.62],[8.15,.62],[8.7,1.0],[13.4,.98],[13.95,3.6],[14.25,3.5],[14.75,1.02],[15.8,.98],[16.9,1.02],[18.7,1.02]],CL=[[2,-.25],[4.1,-.25],[4.8,-.22],[8.15,-.22],[8.7,.0],[13.4,.0],[13.95,-.42],[14.3,-.40],[14.8,.0],[16.2,.0],[16.9,-.26],[18.7,-.26]];
const PALM=[.20,.10,.30,.86];
const GT=[[-31.2,'bd4'],[-18.4,'bd2'],[-8.6,'bd3']],SOFA=24.6,FLO=[17.0,0];
let bend=0;
function world(E,u,t,back){const z0=key(CZ,u),y0=key(CY,u),ly=key(CL,u);const fz=u>MF.a&&u<MF.b?MF:null;bend=z0<-14?.0022*Math.sin(z0*.21)*sm(4.3,4.8,u):.0022*Math.sin(z0*.21)*sm(-7,-14,z0);const dawn=sm(16.0,17.4,u),drive=u<8.7;
 const bob=calm?0:drive&&u>4.3?Math.sin(t*21)*.0012:0;E.cam={x:calm?0:Math.sin(t*.5)*.012,y:y0+bob,z:z0,r:drive?bend*2.2:0,f:1.6,lx:0,ly};
 if(back){const q=sm(17.95,18.5,u);E.fl=[0,0,0];E.ink(q,mixH(D.dk,INKC,.35),'#fff4e2')}
 else if(u<2.75&&u>=2.0){const r=sm(2.02,2.5,u);E.fl=[.13+E.ox*0,.42,.02+r*r*3.6];E.ink(r<.999?1:0,mixH(PKC,'#fff8ec',.42*sm(2.3,2.05,u)),'#fff4ea')}
 else if(fz){const r=1-sm(fz.a,fz.a+.05,u)*sm(fz.b,fz.b-.05,u);E.fl=[0,-.1,r>0?r*r*3+.001:0];E.ink(1,fz.i,fz.p)}
 const hor=ly,my=key([[2,.10],[2.6,.3],[4.2,.62],[5,.50],[8.2,.52],[8.8,.52],[13.4,.52],[14.2,.42],[14.9,.60],[16,.62],[17.2,.12],[18.7,.06]],u),mr=key([[2,.56],[4.2,.34],[8.2,.36],[8.9,.27],[13.2,.28],[14.9,.30],[16,.32],[17.2,.50],[18.7,.52]],u);
 const sx=-bend*34;E.sky({hor:u<4.2?mx(-.62,hor,sm(2.1,3.2,u)):hor,moon:[sx,my,mr],beam:key([[2,.9],[2.5,1.4],[4,1.0],[18,1.0]],u),dawn,sea:-bend*60});
 if(u>2.62||u<2.12||back){const a=u<4.2?0:u<13.5?sm(10.15,10.6,u):u<15.9?sm(13.95,13.6,u):sm(16.2,16.7,u);if(u<2.12&&!back)E.ball(.03,y0+(.10-ly),z0+1.6,.56,{T:t*.6});else if(a)E.ball(E.cam.x+sx*4/1.6,y0+(my-ly)*4/1.6,z0+4,mr*4/1.6,{T:t*.6,a,tint:[1,.86,.55,.55*dawn]})}
 if(u<2.62)return;
 if(u<4.0)return;const S=[],put=(z,fn)=>{if(z-z0>.14)S.push([z,fn])};
 if(z0<.6)ride(E,u,t,z0,y0,put,dawn);if(z0>-14)house(E,u,t,z0,y0,put,dawn);
 S.sort((a,b)=>b[0]-a[0]);for(const s of S)s[1]();
 if(u>10.3&&u<14)E.spots({ce:[0,.6],al:.16*sm(10.3,11.0,u)*sm(14,13.5,u)*(fz?.0:1)});
 // the list comes down
 const L=sm(8.98,9.12,u)*sm(9.62,9.5,u);if(L>0)E.q('list',E.cam.x,y0+(-.02-ly)*1.0+(1-L)*2.0,z0+1.6,.86,{r:.02+(calm?0:Math.sin(t*1.3)*.012),py:.5})}
const bx=(z,z0)=>-bend*(z-z0)*(z-z0);
function ride(E,u,t,z0,y0,put,dawn){const up=sm(4.0,4.5,u),dn=(up-1)*2.4,W=1.55;
 E.cam.y=y0-dn*.0;E.full('way',{hor:E.cam.ly+dn*.35,ch:y0,f:1.6,run:z0,bend,wd:W,cx:E.cam.x,dawn,mn:[-bend*34,0],al:up});if(up<.05)return;
 for(let i=Math.ceil((z0+.3)/2.1);i*2.1<Math.min(z0+26,-1.4);i++){const z=i*2.1,d=z-z0,o=bx(z,z0),a=Math.min(1,(26-d)/8)*up;
  put(z+1,()=>{for(const s of[-1,1])E.q('rail',o+s*(W+.02),.17+dn,z,2.1,{h:.34,ry:-Math.PI/2-2*bend*d*1.0,a})});
  if(i%4==1||i%4==-3)put(z,()=>{for(const s of[-1,1])E.q('palm',o+s*(W+.95+.3*Math.sin(i*3)),-.05+dn,z,2.6+.4*Math.sin(i*5),{b:1,flip:s<0,a,tint:PALM})});}
 for(const [z,n] of GT){const d=z-z0;if(d<.2||d>24)continue;put(z,()=>{const o=bx(z,z0),w=2.4,h=w*BH/BW,y=3.42,a=Math.min(1,(24-d)/6)*up;for(const s of[-1,1])E.q('post',o+s*(W+.25),y/2,z,.12,{h:y+.4,a});E.q(n,o,y,z,w,{a});if(n=='bd2')E.q('grill',o,y-h*.20,z-.01,w*.44,{r:-.02,a});E.q('bulbs',o,y,z-.01,w,{flip:Math.floor(t*2.4)%2,a})})}
 // the car, with two of the hosts in front and you on the back
 const gone=sm(8.42,8.66,u),inn=1-sm(4.25,4.75,u);if(gone<1&&u>4.2){const z=z0+2.6-inn*1.6+gone*2.0,o=bx(z,z0)+gone*3.6,k=calm?0:1,b=k*(Math.sin(t*23)*.002+Math.abs(Math.sin(t*3.1))*.006),w=2.22,h=w*1100/1500,l=-bend*6,Y=.80;
  const talk=(a,c)=>sm(a,a+.1,u)*sm(c,c-.1,u);
  put(z,()=>{E.q('shade',o,.02,z,1.56,{h:.30});E.q('rear',o,b,z,w,{b:1,r:l*.3});const e=talk(4.62,5.62)*.55+talk(5.5,6.2),y7=talk(5.1,5.6)*.5+talk(6.3,7.5);
   bird(E,'m09',o-.32,.693+b,z,.533,{back:1,yaw:4.71-e*2.0,r:l+.03+k*Math.sin(t*2.9)*.015,flip:1});bird(E,'m07',o+.32,.693+b,z,.533,{back:1,yaw:4.71-y7*2.0,r:l-.03+k*Math.sin(t*2.9+1)*.015});
   E.q('rearb',o,b,z,w,{b:1,r:l*.3});bird(E,LEAD(),o,.71+b*1.4,z-.06,.57,{back:1,yaw:4.71+k*.5*Math.sin(t*.7),r:l*1.4+k*Math.sin(t*2.93)*.02});E.q('rearc',o,b,z,w,{b:1,r:l*.3});E.q('plate',o,.233+b,z-.02,.342,{r:l*.3})})}}
function house(E,u,t,z0,y0,put,dawn){const cl1=calm?0:1,far=z=>Math.min(1,Math.max(0,(z-z0-.16)/.35)),Q=(n,x,y,z,w,o={})=>{const d=z-z0;if(d<.2||d>22)return;put(o.s??z,()=>E.q(n,x+bx(z,z0),y,z,w,{b:1,a:far(z),...o}))},J=(i,a=.05)=>calm?0:Math.abs(Math.sin(t*5.86/2+i))*a,sw=i=>calm?0:Math.sin(t*2.93+i)*.05;
 // somebody with legs
 const P=(n,x,z,w,o={})=>{const d=z-z0;if(d<.45||d>13)return;put(z,()=>{const a=sm(.45,.8,d),j=o.j||0,lg=w*.86;E.q('shade',x,.01,z,w*.8,{h:.05,a:a*.8});E.q('legs',x,-.01+j*.4,z+.005,w*.50,{b:1,h:lg+j*.6,a,flip:Math.floor(t*1.87+(o.i||0))%2});bird(E,n,x,lg-.06+j,z,w,{a,...o})})};
 if(z0<.4){const gh=3.0,op=sm(10.12,10.7,u),gz=0;for(const s of[-1,1]){Q('wall',s*3.0,0,.02,2.9,{h:gh*1.02});Q('palm',s*2.55,-.1,-.3,2.5,{flip:s<0,tint:PALM});put(gz,()=>E.q('door',s*.80,gh/2,gz,1.6,{h:gh,flip:s>0,px:-.5,ry:-s*op*1.5,a:far(gz)}))}
  // the door: Hassan and the list, seen over your shoulder
  const ap=sm(8.5,8.75,u);if(ap>0&&u<10.75){const st=sm(10.12,10.45,u),dn=sm(9.42,9.55,u)*sm(10.12,10.0,u);const z=-1.55;put(z,()=>{const X=.16+st*1.5;E.q('shade',X,.01,z,.7,{h:.05});E.q('legs',X,-.01,z+.01,.42,{b:1,h:.36});bird(E,'m11',X,.31,z,.98,{...(dn>.05?{pose:dn<.4?6:dn<.8?7:8}:{yaw:1.57-.9*sm(9.05,9.2,u)*sm(9.45,9.35,u)}),r:sw(0)*.3-st*.1,flip:1})});
   put(z-1.3,()=>bird(E,LEAD(),-.30-st*.12,-.62+(1-ap)*-.6,z0+1.35,.86,{back:1,yaw:mx(4.2,4.71,st),r:sw(1)*.3,a:ap}))}}
 const op=sm(10.0,10.3,u);if(z0<13&&(u>10.0)){for(let i=11;i>=0;i--){const z=.6+i*1.2;if(z-z0>.12)put(90-i*0-(z*.001),()=>E.q('pave',0,0,z,6.2,{h:1.22,rx:Math.PI/2}))}
  put(80,()=>{if(z0<9.6)E.plane('floor',0,.006,6.4,5.0,7.2,{beat:t*1.87,d:1.7})});
  const hz=12.2;put(hz,()=>{const w=6.6,h=w*1400/2600,cy=h/2-.2,al=far(hz);E.q('house',0,cy,hz,w,{a:al,tint:[.30,.13,.36,.60]});const f=Math.floor(t*5.6)%6;E.q('dance',(1236/2600-.5)*w,cy+(.5-870/1400)*h,hz,w*1200/2600,{uv:[0,f/6+.002,1,(f+1)/6-.002],a:al})});
  put(hz-.2,()=>{const fl=calm||u>11.6?1:(Math.sin(t*31)*Math.sin(t*7.3)>-.2?1:.25)*sm(10.75,10.95,u);E.q('name',0,3.05,hz-.2,4.4,{a:fl*far(hz)*Math.max(sm(12.45,12.2,u),sm(13.4,13.55,u))})});
  for(const s of[-1,1]){Q('speaker',s*1.95,0,9.6,1.15,{flip:s>0,tint:[.16,.09,.28,.55],h:2.0*(1+(calm?0:.02*Math.max(0,Math.sin(t*11.7))))});for(const z of[2.2,6,9.9])Q('palm',s*(2.7+.2*Math.sin(z)),0,z,2.7,{flip:s<0,tint:PALM})}
  // the crowd: they face each other, and turn round when you walk past
  const C=[[0,-.95,2.5],[1,.98,2.9],[2,-1.45,3.4],[3,1.5,3.7],[4,-.92,4.3],[5,.95,4.6],[6,-1.6,5.0],[7,1.62,5.3],[8,-1.05,6.1],[9,1.08,6.3],[10,-1.75,6.9],[11,1.7,7.1],[12,-.75,8.6],[13,.8,8.7]];
  for(const [i,x,z] of C){const d=z-z0,look=sm(3.4,2.0,d);P(i,x+Math.sign(x)*.10*sm(1.6,.7,d),z,.74,{i,yaw:mx(.55+.2*Math.sin(i),1.35,look),tint:[.30,.13,.38,.18+.42*sm(.8,3.6,d)],flip:x>0,j:J(i*.9,.07),r:sw(i*1.3)})}
  // Hamza, then Habib in the middle of the floor
  P('m10',.62,5.05,.80,{yaw:mx(.55,1.57,sm(11.45,11.68,u)),flip:1,j:J(2,.05),r:sw(2),i:3});
  const hd=sm(12.5,12.68,u);P('m12',1.5*sm(13.38,13.62,u),7.55,.92,{...(hd>.05?{pose:hd<.4?6:hd<.8?7:8}:{yaw:mx(.55,1.05,sm(12.1,12.4,u))}),j:J(.4,.04)*(1-hd),r:sw(.5)*.6,i:7});
  // you, from behind, leading the way
  const wk=sm(10.3,10.5,u)*sm(13.2,12.9,u);if(wk>0&&u<13.4){const z=z0+1.5,st=calm?0:Math.abs(Math.sin(z0*3.2))*.035,tn=sm(11.98,12.1,u)*sm(12.5,12.35,u);put(z,()=>bird(E,LEAD(),-.30*sm(11.4,11.7,u)+.02,-.42+st-(1-wk)*.9,z,.82,{back:1,yaw:4.71-tn*1.7+(calm?0:.35*Math.sin(z0*1.6)*(1-tn)),r:calm?0:Math.sin(z0*3.2)*.025}))}}
 // over the roof
 if(z0>7){for(let i=0;i<8;i++){const z=19.6+i*1.1;if(z-z0>.12)put(89,()=>E.q('pave',0,0,z,6.0,{h:1.12,rx:Math.PI/2}))}
  if(z0<19)put(88,()=>E.plane('pool',0,.004,16.4,5.4,5.6,{d:2.4,dawn:dawn*.6}));
  for(const s of[-1,1])for(const z of[13.4,16.2,19.4,22.6])Q('palm',s*(3.0+.2*Math.sin(z)),-.1,z,2.8,{flip:s<0,tint:PALM});
  // you in the ring, two friends in the water, Gany at the grill
  const bo=cl1*Math.sin(t*1.4)*.02;if(z0<17.4){for(const [i,x,z] of [[3,-.95,18.6],[9,1.12,18.9]]){const d=z-z0;if(d>.4)put(z,()=>bird(E,i,x,-.52+bo*(i%2?1:-1),z,.8,{yaw:.9,flip:x>0,r:sw(i)*.5,a:far(z)}))}
   put(17.25,()=>{const a=far(17.25);const X=mx(.30,-.12,sm(15.55,15.7,u));bird(E,LEAD(),X-.08,-.12+bo,17.25,.74,{pose:u>15.8&&u<16.12?8:3,r:bo*1.5,a});E.q('float',X,-.24+bo,17.2,1.5,{b:1,r:bo*1.5,a})});
   put(16.3,()=>{const a=sm(14.35,14.75,u)*sm(15.74,15.70,u);if(a<=0)return;const o=-.27-(1-a)*.5;bird(E,'m08',o-.02,.16,16.34,.86,{yaw:mx(.55,1.3,sm(14.95,15.18,u)),r:sw(1)*.5,a});E.q('grill',o+.04,-.10,16.22,.80,{b:1,a})});
   put(16.2,()=>{const a=sm(15.70,15.76,u)*sm(16.26,16.14,u);if(a<=0)return;const o=.17,y=.44+(1-sm(15.70,15.82,u))*-.7;E.q('drink',o,y,16.2,.40,{b:1,a,r:.03});E.q('tag',o,y+.20,16.18,.36,{r:-.06,a})})}
  // the sofa, from behind, and the sun
  const sz=SOFA;if(sz-z0<11){const a=far(sz);const e1=sm(16.85,16.95,u)*sm(17.36,17.28,u),e2=sm(17.34,17.44,u)*sm(17.9,17.8,u),me=sm(17.5,17.75,u);
   put(sz,()=>{bird(E,'m10',-.62,.30,sz+.02,.80,{back:1,yaw:4.71-.0,r:.05+sw(1)*.3,a});bird(E,'m12',.62,.30,sz+.02,.84,{back:1,yaw:4.71-e1*1.5,r:-.03+sw(2)*.3,a});bird(E,LEAD(),.0,.32,sz,.84,{back:1,yaw:4.71+e2*1.5-0*me,r:sw(0)*.3,a});E.q('sofab',0,-.06,sz-.05,2.9,{b:1,a})})}}}
// a freeze frame: the host in full colour in front, everything behind printed in two inks
function freeze(E,z,u,t,full){const k=full?1:sm(z.a,z.a+(z.a>MF.a?.04:.05),u)*(z.b>MF.b-.01?sm(z.b,z.b-.05,u):1);if(k<=0)return;E.mo=[0,0,0,0];E.cam={x:0,y:0,z:0,r:0,f:1.6,lx:0,ly:0};const p=(u-z.a)/(z.b-z.a),H=z.h=='h12',w=1.24+p*.05;let n=z.h;if(H)n=p<.30?'h12':p>.52&&p<.64?'h12c':'h12b';
 E.canvas('disc'+z.h,600,600,(x,W)=>{x.fillStyle=z.p;x.beginPath();x.arc(W/2,W/2,W/2-4,0,TAU);x.fill()});const h=[1,3,5].map(i=>parseInt(z.i.slice(i,i+2),16)/255);E.full('flat',{col:[...h,k]});
 E.q('disc'+z.h,(z.f?-.06:.06)*k,.24,1.6,.98*(.7+.3*k)+p*.04,{a:k});if(!E.ready(n)){E.load(n);E.mis++;n=E.ready('h12')&&H?'h12':n}
 E.q(n,.0+(z.f?-1:1)*(1-k)*.9,-1.14,1.6,w,{b:1,flip:z.f,r:(1-k)*(z.f?.3:-.3)})}
addEventListener('pointermove',e=>{mx0=(e.clientX/innerWidth-.5)*2;my0=(e.clientY/innerHeight-.5)*2},{passive:true});
if(window.DeviceOrientationEvent&&!DeviceOrientationEvent.requestPermission)addEventListener('deviceorientation',e=>{if(e.gamma!=null){mx0=cl(e.gamma/28,-1,1);my0=cl((e.beta-45)/30,-1,1)}},{passive:true});

// The scroll film: turns the scroll position into u and hands it to FILM.draw, shows the captions, and keeps the page smooth.
const $=s=>document.querySelector(s),film=$('.film'),stage=$('.stage'),cv=$('#cv'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const caps=[...document.querySelectorAll('.sub,.say,.intro,.stop')].map(e=>({e,a:+e.dataset.a,b:+e.dataset.b,o:-1})),cov=$('.cov');
let top0=1,low=0,touched=performance.now();for(const e of['touchstart','pointerdown','pointermove','keydown'])addEventListener(e,()=>touched=performance.now(),{passive:true});
let E=null,u=0,goal=0,W=1,H=1,unit=1,dpr=1,seen=-1,last=0,t=1.5,avg=12,slow=0,frame=0,idle=0;
try{E=Engine(cv);E&&E.check()}catch(e){console.warn(e.message);E=null}
const MAP=(()=>{const M=[[0,0]];let s=0,p=0;for(const [a,b,w] of FILM.seg||[]){if(a>p){s+=a-p;M.push([a,s])}s+=w;M.push([b,s]);p=b}s+=FILM.len-p;M.push([FILM.len,s]);return M})();FILM.S=MAP.at(-1)[1];
const lin=(x,i,j)=>{let k=1;while(k<MAP.length-1&&MAP[k][i]<x)k++;const a=MAP[k-1],b=MAP[k];return a[j]+(b[j]-a[j])*(b[i]>a[i]?cl((x-a[i])/(b[i]-a[i]),0,1):1)},toU=s=>lin(s,1,0),toS=u=>lin(u,0,1);let s=0;
const place=()=>cl((scrollY-film.offsetTop)/unit,0,FILM.S);
function measure(){const w=stage.clientWidth,h=stage.clientHeight;const same=w==W;W=w;H=h;unit=(film.offsetHeight-H)/FILM.S;goal=place();if(!same)u=toU(s=goal);if(E)E.size(W,H,dpr)}
function words(){for(const c of caps){const i=Math.min(.06,(c.b-c.a)*.22),o0=u<=c.a||u>=c.b?0:Math.min(sm(c.a,c.a+i,u),sm(c.b,c.b-i,u));let o=o0;if(idle>140&&c.o>=0){const w=o>.45?1:0;o=calm?w:c.o+(w-c.o)*.18;if(Math.abs(o-w)<.02)o=w}if(o!=c.o){c.o=o;c.e.style.opacity=o;c.e.style.visibility=o?'visible':'hidden'}}if(cov){const o=sm(FILM.cover||.5,.08,u);cov.style.opacity=o;cov.style.visibility=o?'visible':'hidden'}
 const past=film.getBoundingClientRect().bottom<innerHeight*.6;const B=document.body.classList;B.toggle('pl',u>.5&&!past);B.toggle('quiet',u>.5&&!past&&performance.now()-touched>2600&&u<FILM.len-.6);B.toggle('hint',u>.5&&u<2.2)}
function loop(now){requestAnimationFrame(loop);const dt=Math.min(60,now-last||16);last=now;goal=place();if(film.getBoundingClientRect().bottom<0||film.getBoundingClientRect().top>innerHeight*1.2||document.hidden){u=toU(s=goal);return}
 const gap=goal-s,mv=Math.abs(gap)>.0004,lim=(1.7+Math.max(0,Math.abs(gap)-1.6)*3)*dt/1000;s=mv?s+(calm?gap:cl(gap*(1-Math.exp(-dt/95)),-lim,lim)):goal;u=toU(s);idle=mv?0:idle+dt;
 if(calm){if(!mv&&!E?.dirty&&frame>4)return}else t+=dt/1000;frame++;
 // lower the resolution a little on phones that can't keep up, raise it again when they rest
 if(!window.FIX){avg+=(dt-avg)*.06;if(frame>50&&avg>23&&dpr>.9){dpr*=.84;avg=15;low++;E&&E.size(W,H,dpr);frame=1}}
 if(!window.FIX&&idle>900&&avg<18&&dpr<top0*.98&&low<4&&frame>90){dpr=Math.min(top0,dpr*1.19);E&&E.size(W,H,dpr);frame=1}
 if(E){E.dirty=0;E.ox=E.wide>1.52?-E.hw*.44*sm((FILM.cover||.5)+.75,.15,u):0;E.begin(t);FILM.draw(E,u,t,dt/1000)}words()}
async function start(){dpr=window.FIX||Math.min(devicePixelRatio||1,2.5,Math.sqrt(5e6/(stage.clientWidth*stage.clientHeight)));top0=dpr;measure();u=toU(s=goal);if(!E){document.body.classList.add('nogl')}
 try{await Promise.all(['40px Limelight','40px "Mr Dafoe"','700 40px "Josefin Sans"'].map(f=>document.fonts.load(f,'AaÖ’')))}catch(e){}
 if(E){await E.load(FILM.first||[]);FILM.init&&FILM.init(E);document.body.classList.add('up');for(const g of FILM.then||[])E.load(g)}requestAnimationFrame(loop)}
addEventListener('resize',measure);cv.addEventListener('webglcontextlost',e=>{e.preventDefault();E=null;document.body.classList.add('nogl')});
window.go=x=>{s=goal=toS(x);scrollTo(0,film.offsetTop+s*unit);u=x};window.shotReady=()=>E&&!E.mis;
