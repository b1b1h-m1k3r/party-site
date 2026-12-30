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
  vec2 q=uv-moon.xy;float r=length(q),a=atan(q.y,q.x);float rays=smoothstep(.15,.95,.5+.5*sin(a*14.+T*.35))*smoothstep(1.9,.15,r);c=mix(c,mix(vec3(1.,.55,.6),vec3(.45,.95,.9),.5+.5*sin(a*7.+1.)),rays*.34*beam*smoothstep(-.02,.1,h));
  if(moon.z>0.&&beam>0.){float g=0.,rr=r/moon.z,fw=fwidth(rr);if(rr<2.4)for(int k=0;k<4;k++){float ph=float(k)*TAU/4.;float w=1.42+.24*sin(a*18.+ph+T*.2);g=max(g,1.-smoothstep(0.,2.*fw,abs(rr-w)));w=1.95+.24*sin(a*24.-ph-T*.2);g=max(g,(1.-smoothstep(0.,1.8*fw,abs(rr-w)))*.8);}c=mix(c,vec3(1.,.86,.66),g*.5*min(beam,1.)*smoothstep(-.0,.08,h));}
  c=mix(c,INK,ln(h*92.+.25*sin(rd.x*9.),mix(.10,.42,smoothstep(.05,.6,h)))*.38);
  float cd=smoothstep(.60,.70,fbm(vec2(rd.x*3.2+T*.012,h*26.)))*smoothstep(.34,.16,h)*smoothstep(.015,.05,h);c=mix(c,mix(vec3(1.,.86,.70),vec3(1.,.50,.56),ln(h*150.,.5)),cd*.85);
  vec2 sg=vec2(atan(rd.x,rd.z)*46.,h*46.),si=floor(sg);float hs=hash(si);vec2 sp=fract(sg)-.5-.3*(vec2(hash(si+3.),hash(si+9.))-.5);float tw=.6+.4*sin(T*3.+hs*40.);float s=step(.90,hs)*max(smoothstep(.10,.05,length(sp)),smoothstep(.025,.0,min(abs(sp.x),abs(sp.y)))*smoothstep(.34*tw,.0,length(sp)));c=mix(c,vec3(1.,.95,.84),s*smoothstep(.22,.45,h)*(1.-dawn));
 }else{float ts=min(hgt/h,900.);vec3 p=vec3(rd.x*ts,0.,-rd.z*ts);vec2 w=p.xz+vec2(sea,0.);float fo=1.-exp(-ts*.0045);float a=vn(w*.16+T*.25)+.5*vn(w*.42-T*.35);vec3 n=normalize(vec3((vn(w*.35+vec2(T*.5,0.))-.5)*.28,1.,(vn(w*.35+vec2(9.,T*.6))-.5)*.4));
  vec3 s0=mix(mix(vec3(.03,.24,.36),vec3(.05,.52,.56),a*.75),mix(vec3(.08,.62,.68),vec3(.45,.90,.84),a*.7),max(dawn*.35,day));float I=ln(p.z*.62+1.3*a+.25*sin(w.x*.5+T),.30+.25*a);c=mix(s0,INK,I*.8*exp(-ts*.004));
  vec3 rf=reflect(vec3(rd.xy,-rd.z),n);rf.y=abs(rf.y);float g=smoothstep(.955,.985,dot(rf,normalize(vec3(m.xy,-m.z))));c=mix(c,mix(vec3(1.,.55,.56),vec3(1.,.88,.62),vn(w*.5)),g*ln(p.z*.9+2.*a,.55));c=mix(c,mix(vec3(1.,.55,.50),vec3(1.,.86,.70),max(dawn*.6,day)),fo*.8);}
 o=vec4(c,1.)*al;}`],
road:[FULL,H0+NOISE+`in vec2 v;out vec4 o;uniform float T,off,top,al,dawn;void main(){float y=top-v.y;float fy=fwidth(v.y);if(y<-.002)discard;float d=1./(y+.16);float x=v.x*d*.30+off;vec3 c=mix(mix(vec3(.20,.13,.36),vec3(.40,.20,.44),smoothstep(.0,.5,y)),vec3(.62,.42,.56),dawn);
 float lines=ln(y*46.+.35*vn(vec2(x*3.,y*9.)),.34);c=mix(c,INK,lines*.55);c=mix(c,vec3(1.,.42,.55),.30*exp(-y*7.));
 float kerb=smoothstep(.030+fy,.030,y);float k2=step(.5,fract(v.x*1.9+off*2.45));c=mix(c,k2>.5?vec3(1.,.97,.9):vec3(.94,.18,.41),kerb);c=mix(c,INK,smoothstep(fy*2.,0.,abs(y-.032)-.002)+smoothstep(fy*2.,0.,abs(y)-.002));
 float dash=step(.45,fract(x*1.5))*smoothstep(.020+fy,.020,abs(y-.30));c=mix(c,vec3(1.,.80,.45),dash);o=vec4(c,1.)*al;}`],
floor:[QUAD,H0+NOISE+`in vec2 v,q;out vec4 o;uniform float T,al,beat;uniform vec2 sz;void main(){vec2 g=q*sz;vec2 i=floor(g),f=fract(g);float h=hash(i+3.),s=hash(i+floor(beat)*7.);vec3 c=s<.28?vec3(1.,.30,.48):s<.5?vec3(1.,.70,.42):s<.76?vec3(.30,.84,.82):vec3(.16,.13,.36);c=mix(c,vec3(.10,.10,.28),.25+.35*fract(beat)*h);vec2 m=min(f,1.-f);vec2 w=fwidth(g);float e=min(m.x/max(w.x,1e-4),m.y/max(w.y,1e-4));float I=1.-smoothstep(1.,2.2,e*.8);I=max(I*smoothstep(.5,.2,max(w.x,w.y)),0.);I=max(I,(1.-smoothstep(.035,.055,min(m.x,m.y)))*smoothstep(.6,.2,max(w.x,w.y)));c=mix(c,INK,I);c=mix(c,INK,ln(g.y*6.,.22)*.30);float fd=smoothstep(.5,.30,length(q));o=vec4(c,1.)*al*fd;}`],
pool:[QUAD,H0+NOISE+`in vec2 v,q;out vec4 o;uniform float T,al,dawn;uniform vec2 sz;void main(){vec2 w=q*sz;float k=sin(w.x*1.3+T*1.7+2.*vn(w*.8+T*.3))+sin(w.y*1.7-T*1.3+w.x*.4);vec3 c=mix(mix(vec3(.10,.78,.80),vec3(.98,.55,.60),dawn*.45),mix(vec3(.78,1.,.95),vec3(1.,.93,.76),dawn),smoothstep(.9,1.5,abs(k)));c=mix(c,INK,ln(w.y*2.+.25*sin(w.x*1.2+T*2.),.16));o=vec4(c,1.)*al;}`],
spots:[FULL,H0+NOISE+`in vec2 v;out vec4 o;uniform float T,al;uniform vec2 ce;void main(){vec2 p=v-ce;float r=length(p),a=atan(p.y,p.x);vec3 c=vec3(0);for(int j=0;j<2;j++){float fj=float(j);float g=log(r+.12)*3.4+fj*.5;float ri=floor(g);float M=11.+fj*4.;float aa=(a/TAU+T*(.012+.01*fj)*(mod(ri,2.)*2.-1.))*M;float ai=floor(aa);float h=hash(vec2(mod(ai,M),ri+fj*31.));vec2 f=vec2(fract(aa)-.5,fract(g)-.5);float d=length(f*vec2(TAU*(r+.12)/M,(r+.12)/3.4))/(.028+.045*r);vec3 k=h<.4?vec3(1.,.36,.5):h<.7?vec3(.36,.9,.86):vec3(1.,.82,.5);c+=k*smoothstep(1.,.72,d)*step(.35,fract(h*7.3))*(.5+.5*sin(T*2.+h*30.));}o=vec4(c*al,0.);}`],
flat:[FULL,H0+'in vec2 v;out vec4 o;uniform vec4 col;void main(){o=vec4(col.rgb,1.)*col.a;}'],
mask:[FULL,H0+'in vec2 v;out vec4 o;uniform vec4 bx;uniform vec2 rr;void main(){vec2 p=v-bx.xy;float s=sin(rr.y),k=cos(rr.y);p=vec2(k*p.x+s*p.y,-s*p.x+k*p.y);vec2 q=abs(p)-bx.zw+rr.x;if(length(max(q,0.))+min(max(q.x,q.y),0.)-rr.x>0.)discard;o=vec4(0);}'],
tiles:[H0+`in vec2 a;in vec3 i0,i1,i2;in vec4 i3,i4;out vec2 q;out vec2 v;out vec3 n;out vec4 z;uniform vec4 C,G;uniform vec3 W;uniform vec2 L;void main(){q=a;v=vec2(mix(i3.x,i3.z,a.x+.5),mix(i3.w,i3.y,a.y+.5));z=i4;n=normalize(cross(i1,i2));vec3 p=i0+i1*a.x+i2*a.y-C.xyz;float s=sin(C.w),k=cos(C.w);p.xy=vec2(k*p.x-s*p.y,s*p.x+k*p.y);vec2 o=(p.xy*G.z+L*p.z)*W.z+W.xy*p.z;gl_Position=vec4(o/G.xy,p.z-.12,p.z);}`,
 H0+NOISE+`in vec2 q,v;in vec3 n;in vec4 z;out vec4 o;uniform sampler2D A,B;uniform float T,al,fog;void main(){vec2 e=.5-abs(q);vec2 w=fwidth(q);float I=1.-smoothstep(0.,1.4,min(e.x/w.x,e.y/w.y)-.055/max(w.x,w.y)*z.w);vec3 N=n.z>0.?-n:n;float li=.62+.45*clamp(dot(N,normalize(vec3(-.4,.6,-.7))),0.,1.);vec3 c=tilec(N.x*.35+N.y*.3+z.x*.55+T*.12,z.x,T,N,li);c=mix(c,vec3(1.),.35*step(q.x+q.y,.0+.6*sin(z.x*30.+T))*step(.6,z.x));
  if(z.y>0.){vec3 ph=mix(texture(A,v).rgb,texture(B,v).rgb,step(.5,z.z));c=mix(c,ph,z.y);}o=vec4(mix(c,INK,I*clamp(z.w*1.0,0.,1.)),1.)*al;}`]};
const prog={};for(const k in P){const p=gl.createProgram(),S=[];for(const [t,s] of [[gl.VERTEX_SHADER,P[k][0]],[gl.FRAGMENT_SHADER,P[k][1]]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);gl.attachShader(p,x);S.push(x)}gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);prog[k]={p,S,u:null}}
function use(k){const o=prog[k];if(!o.u){if(!gl.getProgramParameter(o.p,gl.LINK_STATUS))throw new Error(k+': '+o.S.map(s=>gl.getShaderInfoLog(s)).join(' '));o.u={};const n=gl.getProgramParameter(o.p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(o.p,i);o.u[a.name]=[gl.getUniformLocation(o.p,a.name),a.type]}}if(E.cur!=k){gl.useProgram(o.p);E.cur=k}return o.u}
const set=(u,n,...v)=>{const x=u[n];if(!x)return;const l=x[0];x[1]==gl.FLOAT_MAT4?gl.uniformMatrix4fv(l,false,v[0]):x[1]==gl.SAMPLER_2D?gl.uniform1i(l,v[0]):gl['uniform'+v.length+'f'](l,...v)};
const vao=gl.createVertexArray();gl.bindVertexArray(vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-.5,-.5,.5,-.5,-.5,.5,.5,.5]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);const af=gl.getExtension('EXT_texture_filter_anisotropic');
const M=new Float32Array(16),T={};
const upload=(o,src)=>{gl.bindTexture(gl.TEXTURE_2D,o.t=o.t||gl.createTexture());gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,4);o.w=src.width;o.h=src.height;o.ok=1;o.at=performance.now();E.dirty=1};
const E={gl,c,cur:'',cam:{x:0,y:0,z:0,r:0,f:1.6,lx:0,ly:0},view:{x:0,y:0,s:1},ox:0,W:1,H:1,U:1,hw:.5,hh:1,dirty:1,mis:0,T,
 size(w,h,d){const W=Math.round(w*d),H=Math.round(h*d);if(c.width!=W||c.height!=H){c.width=W;c.height=H}E.W=w;E.H=h;E.U=Math.min(w,h*.5);E.hw=w/E.U/2;E.hh=h/E.U/2;E.wide=w/E.U;gl.viewport(0,0,W,H);E.dirty=1},
 check(){for(const k in prog)use(k)},
 // pictures: load(name) starts a download, tex(name) returns it once it's there
 load(...names){return Promise.all(names.flat().map(n=>{const o=T[n]||(T[n]={});return o.p||(o.p=new Promise(r=>{const m=new Image();m.decoding='async';m.onload=()=>{const go=()=>{try{upload(o,m)}catch(e){}r()};m.decode?m.decode().then(go,go):go()};m.onerror=()=>r();m.src=n.includes('/')?n:art+n+'.webp'}))}))},
 canvas(n,w,h,fn){const o=T[n]||(T[n]={});if(o.ok&&!fn.force)return o;const k=document.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d');fn(x,w,h);upload(o,k);return o},
 drop(n){const o=T[n];if(o&&o.t){gl.deleteTexture(o.t);delete T[n]}},
 ready:n=>T[n]&&T[n].ok,
 base(u){set(u,'C',E.cam.x,E.cam.y,E.cam.z,E.cam.r);set(u,'G',E.hw,E.hh,E.cam.f,0);set(u,'W',E.view.x+E.ox,E.view.y,E.view.s);set(u,'L',E.cam.lx,E.cam.ly)},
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
 begin(t){E.t=t;E.mis=0;gl.bindVertexArray(vao);gl.clearColor(.055,.10,.17,1);gl.clear(gl.COLOR_BUFFER_BIT)}};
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
 (o.bg||['#1b2a5c','#3c1b56']).forEach((c,i,a)=>g.addColorStop(i/Math.max(1,a.length-1),c));x.fillStyle=g;x.beginPath();x.roundRect(52,52,w-104,h-104,10);x.fill();x.save();x.clip();x.lineWidth=3;x.strokeStyle=o.ln||'rgba(111,230,220,.20)';for(let k=0;k<40;k++){x.beginPath();x.arc(w/2,h*1.1,60+k*28,Math.PI,TAU);x.stroke()}x.restore();x.lineWidth=7;x.strokeStyle=INKC;x.strokeRect(52,52,w-104,h-104);o.draw(x,w,h)};fn.force=o.force;E.canvas(n,BW,BH,fn)}
const big=(x,t,y,s,f,w=1040)=>bigText(x,t,BW/2-6,y,fit(x,t,'Limelight',s,w),f),small=(x,t,y,c=CREAM,s=58)=>{x.textAlign='center';x.fillStyle=c;x.font='700 '+s+'px "Josefin Sans"';x.fillText(t,BW/2,y)};
function roadArt(E){E.canvas('bulbs',BW,BH,(x,w,h)=>{const B=(a,b)=>{const g=x.createRadialGradient(a,b,2,a,b,20);g.addColorStop(0,'#fff');g.addColorStop(.42,'#fff3cf');g.addColorStop(.5,'rgba(255,220,140,.5)');g.addColorStop(1,'rgba(255,190,90,0)');x.fillStyle=g;x.fillRect(a-20,b-20,40,40)};let k=0;for(let i=0;i<21;i++)for(const y of[32,h-32])if((i+(y>99))%2)B(32+i*(w-64)/20,y);for(let j=1;j<12;j++)for(const a of[32,w-32])if((j+(a>99))%2)B(a,32+j*(h-64)/12)});
 E.canvas('post',60,900,(x,w,h)=>{x.fillStyle=INKC;x.fillRect(0,0,w,h);x.fillStyle='#ffc98a';x.fillRect(9,0,42,h);x.strokeStyle=INKC;x.lineWidth=4;for(let y=0;y<h;y+=13){x.beginPath();x.moveTo(26,y);x.lineTo(60,y+8);x.stroke()}});
 E.canvas('rail',1500,190,(x,w,h)=>{x.fillStyle=INKC;x.fillRect(0,0,w,h);x.fillStyle=CREAM;x.fillRect(0,8,w,38);x.fillRect(0,h-26,w,20);x.fillStyle='#16324e';x.fillRect(0,52,w,h-84);for(let i=0;i<30;i++){x.fillStyle=INKC;x.fillRect(i*50,46,34,h-72);x.fillStyle=i%5?'#ffb0a4':'#6fe6dc';x.fillRect(i*50+5,46,24,h-72);x.fillStyle='rgba(14,26,43,.4)';for(let y=54;y<h-30;y+=9)x.fillRect(i*50+16,y,13,4)}x.fillStyle='rgba(14,26,43,.35)';for(let y=16;y<44;y+=9)x.fillRect(0,y,w,3)});
 E.canvas('beam',900,360,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(255,240,190,.75)');g.addColorStop(1,'rgba(255,240,190,0)');x.fillStyle=g;x.beginPath();x.moveTo(0,h*.36);x.lineTo(w,0);x.lineTo(w,h);x.lineTo(0,h*.50);x.fill()});
 E.canvas('shade',600,90,(x,w,h)=>{x.save();x.scale(1,h/w);const g=x.createRadialGradient(w/2,w/2,w*.2,w/2,w/2,w/2);g.addColorStop(0,'rgba(8,14,28,.85)');g.addColorStop(1,'rgba(8,14,28,0)');x.fillStyle=g;x.fillRect(0,0,w,w);x.restore()});
 E.canvas('dash',400,30,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(255,246,230,0)');g.addColorStop(1,'rgba(255,246,230,.8)');x.fillStyle=g;x.fillRect(0,11,w,8)});
 E.canvas('wall',1500,1100,(x,w,h)=>{x.fillStyle='#17405f';x.fillRect(0,0,w,h);x.strokeStyle='#0e2236';x.lineWidth=7;for(let y=90;y<h;y+=19){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke()}for(const [y,b,c] of [[0,64,'#ffc98a'],[84,20,'#f02f68'],[118,12,'#6fe6dc']]){x.fillStyle=INKC;x.fillRect(0,y-6,w,b+12);x.fillStyle=c;x.fillRect(0,y,w,b)}});
 E.canvas('pave',1200,700,(x,w,h)=>{x.fillStyle='#ffe3cf';x.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<8;i++){if((i+j)%2){x.fillStyle='#ffa79b';x.fillRect(i*150,j*175,150,175)}}x.fillStyle='rgba(120,30,80,.28)';for(let y=0;y<h;y+=14)x.fillRect(0,y,w,4);x.strokeStyle=INKC;x.lineWidth=5;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*150,0);x.lineTo(i*150,h);x.stroke()}for(let j=0;j<=4;j++){x.beginPath();x.moveTo(0,j*175);x.lineTo(w,j*175);x.stroke()}});
}
const jump=(i,a=.05)=>calm?0:Math.abs(Math.sin(E.t*5.86/2+i))*a;
// the car. y is where the tyres touch the ground
function car(E,x,y,z,w,o={}){const h=w*900/2400,cy=y+h*.455,r=o.roll||0,b=o.b||0,B=(n,fx,bw,k={})=>E.q(n,x+(fx-.5)*w,y+h*.24+b*.7,z,bw*w,{b:1,py:-.5,...k});
 E.q('shade',x,y+.005,z,w*.98,{h:w*.09,a:o.sh??1});E.q('car',x,cy+b,z,w,{r:o.p||0});
 const l=o.lean||0,t=E.t,n=i=>calm?0:Math.sin(t*2.93+i)*.02;if(o.birds)o.birds(B);else{B('b00y',.275,.34,{r:l*1.3+n(2)});B('b10',.405,.35,{r:l+n(1)});B('b00',.495,.36,{r:l*.8+n(0)})}
 E.q('carnear',x,cy+b,z,w,{r:o.p||0});for(const fx of[.217,.787])E.q('wheel',x+(fx-.5)*w,y+w*.089,z,w*.188,{r});if(o.beam)E.q('beam',x+w*.76,y+h*.60+b,z,w*.62,{a:o.beam})}

// The guest types a name and becomes the lead: mirrors spell it, the guest list has it, the house lights up with it.
const V='img/villa/',FILM={len:17.2,cover:.5,first:['b00'],then:[['car','carnear','wheel','b00y','b10'],['palm','grill','gate'],['house','dance','speaker','b00a','b14','b04y','b10a','b10y'],['drink','float','sofa','b1s','b0s','b0sy']]};
const GAP=3.3,GX=GAP*4,CZ=2,GY=-.30,road=u=>{const p=cl((u-4.25)/1.02,0,4);return GAP*(p-.10*Math.sin(p*TAU))};let lean=0,px=0,G=null,NP=null;
const nice=n=>(n||'YOU').toUpperCase(),two=n=>{const L=[];for(const w of nice(n).split(' '))if(L.length&&(L.at(-1)+' '+w).length<=8)L[L.length-1]+=' '+w;else L.push(w);return L};
FILM.setName=n=>{const e=E;if(!e||!G)return;const L=two(n);const lg=Math.max(...L.map(l=>l.length));NP=G.text(L.join('\n'),lg>6?80:66,lg>4?'"Josefin Sans"':'Limelight');NP.rows=L.length;
 const F=f=>(f.force=1,f),N=nice(n),S=(n||'You');
 board(e,'bd1',F({draw(x){small(x,'NOW SHOWING',190,'#ffc98a',60);big(x,N,450,250,'face');small(x,'in Uluwatu Vice. One night only.',610,CREAM,58)}}));
 board(e,'bd3',F({draw(x){small(x,'KEEP GOING,',190,CREAM,60);big(x,N,440,240,'aq',980);small(x,'they won’t start without you',610,'#ffc98a',60)}}));
 e.canvas('name',1400,460,F((x,w,h)=>{x.clearRect(0,0,w,h);const z=fit(x,S,'"Mr Dafoe"',300,w*.84);x.font=z+'px "Mr Dafoe"';x.textAlign='center';x.lineJoin='round';const y=h/2+z*.28;x.shadowColor='#f02f68';for(const b of[60,34,16]){x.shadowBlur=b;x.lineWidth=z*.085;x.strokeStyle='#f02f68';x.strokeText(S,w/2,y)}x.shadowBlur=0;x.lineWidth=z*.075;x.strokeStyle='#ff7fa6';x.strokeText(S,w/2,y);x.fillStyle='#fffaf0';x.fillText(S,w/2,y)}));
 e.canvas('tag',900,300,F((x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle=INKC;x.beginPath();x.roundRect(6,6,w-12,h-12,40);x.fill();x.fillStyle=CREAM;x.beginPath();x.roundRect(20,20,w-40,h-40,30);x.fill();const z=fit(x,S,'"Mr Dafoe"',190,w*.80);x.font=z+'px "Mr Dafoe"';x.textAlign='center';x.fillStyle=HOTC;x.fillText(S,w/2,h/2+z*.27)}));
 e.canvas('list',1000,1360,F((x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle=INKC;x.beginPath();x.roundRect(0,60,w,h-60,40);x.fill();x.fillStyle=CREAM;x.beginPath();x.roundRect(16,76,w-32,h-92,28);x.fill();x.fillStyle=INKC;x.beginPath();x.roundRect(w/2-190,0,380,120,26);x.fill();x.fillStyle='#ffc98a';x.beginPath();x.roundRect(w/2-176,14,352,92,16);x.fill();
  x.textAlign='center';x.fillStyle=INKC;x.font='110px Limelight';x.fillText('The list',w/2,270);x.fillRect(80,310,w-160,7);const Y=[420,0,760,870,980,1090,1200],W=[520,0,430,610,380,560,470];Y.forEach((y,i)=>{if(!y)return;x.fillStyle=INKC;x.beginPath();x.roundRect(190,y-52,W[i],62,8);x.fill();x.strokeStyle='#08767c';x.lineWidth=13;x.lineCap='round';x.beginPath();x.moveTo(92,y-28);x.lineTo(116,y-2);x.lineTo(156,y-56);x.stroke()});
  const z=fit(x,S,'"Mr Dafoe"',230,w*.70);x.font=z+'px "Mr Dafoe"';x.fillStyle=HOTC;x.save();x.translate(w/2,600);x.rotate(-.05);x.fillText(S,0,z*.24);x.strokeStyle=HOTC;x.lineWidth=11;x.lineCap='round';x.beginPath();x.ellipse(0,0,Math.min(430,x.measureText(S).width/2+70),z*.46+34,-.02,.3,TAU+.05);x.stroke();x.restore()}));
 // a hand-drawn arrow that says who is who
 e.canvas('you',900,520,F((x,w,h)=>{x.clearRect(0,0,w,h);scriptText(x,S,w/2,190,fit(x,S,'"Mr Dafoe"',230,w*.8),8,HOTC);x.lineCap=x.lineJoin='round';for(const [c,l] of [[INKC,34],[CREAM,18]]){x.strokeStyle=c;x.lineWidth=l;x.beginPath();x.moveTo(w*.60,270);x.quadraticCurveTo(w*.70,370,w*.52,480);x.moveTo(w*.47,390);x.lineTo(w*.515,482);x.lineTo(w*.63,448);x.stroke()}}))};
FILM.init=E=>{for(const [n,t,f] of [['t-u','ULUWATU','aq'],['t-v','VICE','face']])E.canvas(n,1400,n=='t-u'?420:620,(x,w,h)=>bigText(x,t,w/2-8,h*.80,fit(x,t,'Limelight',620,w*.90),f));roadArt(E);G=Mirrors(E,false,1500);
 board(E,'bd2',{bg:['#ff8a6b','#f02f68'],ln:'rgba(14,26,43,.20)',draw(x){big(x,'CUBAN BBQ',285,230,'aq');small(x,'All halal. No pork.',392,CREAM,72)}});
 for(const [n,t] of [['st1','Habib presents'],['st2','in']])E.canvas(n,1200,260,(x,w,h)=>scriptText(x,t,w/2,h*.68,fit(x,t,'"Mr Dafoe"',190,w*.9),8,HOTC));
 E.canvas('gold',64,64,(x)=>{const g=x.createLinearGradient(0,0,64,64);g.addColorStop(0,'#fffaf0');g.addColorStop(.55,'#ffd38a');g.addColorStop(1,'#ff9a7c');x.fillStyle=g;x.fillRect(0,0,64,64)});FILM.setName(window.STAR||'')};
const PZ=[[0,0],[9.95,0],[10.9,3.3],[11.5,4.6],[12.15,4.9],[13.0,10.2],[14.15,10.9],[15.2,15.6],[17.2,16.1]],PY=[[0,0],[12.15,0],[12.55,1.7],[12.75,1.65],[13.15,.16],[14.2,.12],[15.2,.04]];
FILM.draw=(E,u,t,dt)=>{const X=road(u),A=E.wide>1.35,dawn=sm(14.2,15.3,u);lean+=((dt?cl((X-px)/dt*.035,-.22,.22):0)-lean)*.1;px=X;const zz=key(PZ,u),yy=key(PY,u);
 const C=E.cam={x:X,y:yy,z:zz,r:0,f:1.6,lx:0,ly:-yy*.12};const top=u<4,hor=key([[0,-.42],[3.2,-.42],[4.2,-.10],[8,-.06],[17,-.04]],u)-yy*.12;
 const My=key([[0,.60],[2,.2],[4,1.7],[4.8,.72],[8.5,.74],[10.6,.86],[12.2,.80],[13,.86],[14.2,.86],[15.3,.34]],u),Mr=key([[0,.44],[4,.26],[8.5,.26],[10.6,.34],[14,.34],[15.3,.44]],u);
 E.sky({hor,moon:[0,top?key([[0,.62],[2,.25],[4,.9]],u):My,key([[0,.5],[2,.5],[4,.3],[10,.4],[17,.4]],u)],beam:key([[0,1.2],[2,1.5],[2.4,.5],[3.4,.5],[4,1.05],[17,1]],u),dawn});
 if(u>4)E.ball(C.x,yy+(My-C.ly)*2.2/1.6,zz+2.2,Mr*2.2/1.6,{tint:[1,.86,.6,.4*dawn]});
 if(u<4.6)opening(E,u,t);
 if(u>3.7&&u<11.3){const W=E.hw+.2,seen=(z,m)=>{const s=(z-zz)/1.6*W+m;return[C.x-s,C.x+s]},g=(z,k=0)=>(GY+k)*z/1.6,up=1-sm(3.75,4.35,u),dn=-up*1.6;
  if(zz<3&&u<10){const [a,b]=seen(3.6,.9);for(let i=Math.floor(a/1.15);i<=b/1.15;i++)if(i*1.15<GX-1.4)E.q('palm',i*1.15+.4*Math.sin(i*7),g(3.6,-.02)+dn,3.6,.95+.18*Math.sin(i*5),{b:1,flip:i%2,tint:[.42,.18,.46,.45]})}
  for(let i=1;i<=3;i++){const x=i*GAP+.03;if(Math.abs(x-C.x)>W*2.9/1.6+1||u>9)continue;const n='bd'+[1,2,3][i-1],z=2.9,w=1.64,h=w*BH/BW,y=.84,on=Math.floor(t*2.4)%2;for(const s of[-1,1])E.q('post',x+s*.55,(y-h/2+g(z))/2,z,.06,{h:y-h/2-g(z)+.05});E.q(n,x,y,z,w);if(i==2)E.q('grill',x,y-h*.20,z,w*.44,{r:-.02});E.q('bulbs',x,y,z,w,{flip:on})}
  if(X>GX-4.5&&zz<3.1){const z=3.2,y=g(z)-.02,gh=1.80,op=sm(9.8,10.6,u),a=sm(.16,.5,z-zz);if(X>GX-1.2)inner(E,u,t,zz,dawn);
   for(const s of[-1,1]){E.q('wall',GX+s*1.85,y,z,1.7,{h:gh*1.06,b:1,a});E.q('palm',GX+s*1.55,y-.05,z-.1,1.35,{b:1,flip:s<0,a});E.q('gate',GX+s*.475,y+gh/2,z,.95,{h:gh,flip:s>0,px:-.5,ry:-s*op*1.45,a})}}
  else if(zz>=3.1)inner(E,u,t,zz,dawn);
  if(zz<2.2){const tp=GY*2.6/(2.6-zz)+dn;const [a,b]=seen(2.5,1.6);for(let i=Math.floor(a/2.1);i<=b/2.1;i++){const x=i*2.1;if(x<=GX-3)E.q('rail',x,g(2.5,-.012)+dn,2.5,2.1,{h:.25,b:1})}
   E.full('road',{off:X*.52,top:tp,dawn:0});const gone=Math.pow(sm(9.7,10.3,u),1.6)*3.4,inn=-(1-sm(3.9,4.6,u))*2.2,k=calm?0:1,cx=X+gone+inn;
   if(gone<3.2&&u>3.9){car(E,cx,g(CZ,-.30),CZ,1.24,{roll:-cx/.11,b:k*(Math.sin(t*23)*.0016+Math.sin(X*9)*.006*(Math.abs(lean)*8)),lean:lean*.7,p:-lean*.05,beam:.55});const q=sm(4.3,4.42,u)*sm(4.9,4.76,u);if(q)E.q('you',cx+.12,.42+Math.sin(t*3)*.012,CZ,.72,{a:q})}
   const v=Math.abs(lean);if(v>.02)for(let i=0;i<7;i++)E.q('dash',C.x+W*1.2-((i*.37*W+X*(2+i%3*.4))%(2.6*W)),-.25+((i*.61)%1)*1.1,1.8,.5+.2*(i%3),{a:v*2.2})}
  // the guest list comes down, and goes up again
  const L=sm(8.35,8.75,u)*sm(9.95,9.6,u);if(L>0)E.q('list',X,.30+(1-L)*1.9,1.7,.90,{r:.02+Math.sin(t*1.3)*.012,py:.5})}
 else if(u>=11.3)inner(E,u,t,zz,dawn)};
// the ball, the lead flamingo, then 1100 mirrors spell the name
function opening(E,u,t){const cov=sm(1.5,.4,u),W=1.24,rows=NP.rows,q=W*NP.cell*.95;let a,b,k,p={};
 if(u<2.1){a=G.ball(0,mx(.30,.20,sm(.3,1.5,u)),2.2,mx(.62,.80,sm(.3,1.8,u)),t*.3);b=G.burst(0,.2,2.6,1.8,t);k=sm(1.7,2.15,u)*.999;p={swirl:.1}}
 else if(u<3.25){a=G.burst(0,.2,2.6,1.8,t);b=G.points(NP,0,.14,2.2,W,q);k=sm(2.1,2.65,u);p={swirl:.2,A:'gold',pa:0,pb:.92,jb:.4}}
 else{a=G.points(NP,0,.14,2.2,W,q);b=G.burst(0,1.2,3.2,3.4,t);k=sm(3.3,4.3,u)*.999;p={swirl:.3,A:'gold',pa:.92,pb:0,ja:.4,jb:1,a:sm(4.5,4.1,u)}}
 G.draw(a,b,k,p);
 if(cov>0){const d=(1-cov)*1.6,b0=calm?0:Math.sin(t*2.93)*.008;E.q('b00',.02,-.22-d,1.6,1.0,{r:b0});E.q('t-u',0,.82+(1-cov)*.7,1.45,.9,{r:.05});E.q('t-v',0,.575+(1-cov)*.7,1.42,.56,{r:.05})}
 const s=sm(2.35,2.6,u)*sm(3.35,3.15,u);if(s){E.q('st1',0,.62+(rows-1)*.17,2.0,.98,{a:s,r:.05});E.q('st2',0,-.24-(rows-1)*.17,2.0,1.0,{a:s,r:.05});E.q('t-u',0,-.50-(rows-1)*.17,2.0,.78,{a:s,r:.03});E.q('t-v',0,-.70-(rows-1)*.17,1.95,.48,{a:s,r:.03})}}
// behind the gate: the floor, over the roof to the pool and the grill, then the sofa and the morning
function inner(E,u,t,zz,dawn){const FY=-.62,x0=GX,Q=(n,x,z,w,o={})=>{const d=z-zz;if(d<.2||d>9.5)return;E.q(n,x0+x,FY+(o.y||0),z,w,{b:1,a:sm(.2,.45,d),...o})},bo=calm?0:Math.sin(t*1.4)*.016;
 if(u>12){for(const s of[-1,1]){Q('palm',s*1.35,20.0,1.7,{flip:s<0});Q('palm',s*1.25,17.6,1.5,{flip:s<0})}
  for(let i=5;i>=0;i--){const z=16.9+i*.6;if(z-zz>.14)E.q('pave',x0,FY,z,3.0,{h:.62,rx:Math.PI/2})}
  // sleepy friends behind the sofa, looking at the sun
  Q('b0sy',-.44,18.42,.84,{y:-.02,r:.05});Q('b1s',.46,18.40,.86,{y:-.02,flip:1,r:-.05});Q('b0s',.02,18.35,.90,{y:-.0,r:-.02});Q('sofa',0,18.2,1.75,{});
  if(zz<16.4)E.plane('pool',x0,FY+.003,14.2,3.0,5.0,{d:3.4,dawn:dawn*.6});
  Q('b00',.02,13.05,.60,{y:.16+bo,r:bo*2});Q('float',.10,13.0,1.12,{y:-.10+bo,r:bo*2});
  const s=sm(12.05,11.35,zz);Q('grill',-.46,12.15,.95,{y:-.05});Q('drink',.40,11.95,.46,{y:-.08});if(11.9-zz>.2)E.q('tag',x0+.40,FY+.22,11.9,.30,{r:.05,a:sm(.2,.45,11.9-zz)})}
 if(u<12.95){for(let i=9;i>=-2;i--){const z=3.7+i*.95;if(z-zz>.14)E.q('pave',x0,FY,z,3.4,{h:.97,rx:Math.PI/2})}
  if(8.7-zz>.2){for(const s of[-1,1])Q('palm',s*1.7,9.0,1.9,{flip:s<0});const w=3.5,h=w*1400/2600,cy=FY+h/2-.12,al=sm(.2,.4,8.7-zz);E.q('house',x0,cy,8.7,w,{a:al});const f=Math.floor(t*5.6)%6;E.q('dance',x0+(1236/2600-.5)*w,cy+(.5-870/1400)*h,8.7,w*1200/2600,{uv:[0,f/6+.002,1,(f+1)/6-.002],a:al});
   const fl=calm||u>11?1:(Math.sin(t*31)*Math.sin(t*7.3)>-.2?1:.25)*sm(10.5,10.8,u);E.q('name',x0,FY+1.78,8.5,2.3,{a:fl*al})}
  if(zz<7.6)E.plane('floor',x0,FY+.004,6.9,2.9,3.4,{beat:t*1.87,d:3});
  for(const s of[-1,1]){Q('speaker',s*1.0,8.0,.6,{flip:s>0,h:1.05*(1+(calm?0:.02*Math.max(0,Math.sin(t*11.7))))});Q('palm',s*1.15,5.2,1.35,{flip:s<0})}
  const turn=sm(10.6,11.1,u);[['b14',-.42,7.9,.62],['b04y',.42,7.85,.62,1],['b10a',-.62,7.45,.68],['b00a',.62,7.4,.68,1],['b10y',-.80,7.0,.74],['b00y',.80,6.95,.74,1]].forEach(([n,x,z,w,f],i)=>{const o=sm(1.7,.6,z-zz)*.5;Q(n,x+Math.sign(x)*o,z,w,{flip:f,y:-.10+jump(i*.9,.05)*turn,r:calm?0:Math.sin(t*2.93+i*1.3)*.06*turn,py:-.4})});
  Q('b00',0,6.75,.86,{y:-.08+jump(.5,.08),r:calm?0:Math.sin(t*2.93)*.08,py:-.4});const q=sm(10.9,11.1,u)*sm(12.1,11.9,u);
  if(u>10.2)E.spots({ce:[0,.55],al:.45*sm(10.2,11.0,u)*sm(12.6,12.1,u)})}}

// The scroll film: turns the scroll position into u and hands it to FILM.draw, shows the captions, and keeps the page smooth.
const $=s=>document.querySelector(s),film=$('.film'),stage=$('.stage'),cv=$('#cv'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const caps=[...document.querySelectorAll('.sub,.say')].map(e=>({e,a:+e.dataset.a,b:+e.dataset.b,o:-1})),cov=$('.cov');
let E=null,u=0,goal=0,W=1,H=1,unit=1,dpr=1,seen=-1,last=0,t=1.5,avg=12,slow=0,frame=0,idle=0;
try{E=Engine(cv);E&&E.check()}catch(e){console.warn(e.message);E=null}
const place=()=>cl((scrollY-film.offsetTop)/unit,0,FILM.len);
function measure(){const w=stage.clientWidth,h=stage.clientHeight;const same=w==W;W=w;H=h;unit=(film.offsetHeight-H)/FILM.len;goal=place();if(!same)u=goal;if(E)E.size(W,H,dpr)}
function words(){for(const c of caps){const i=.06,o=u<=c.a||u>=c.b?0:Math.min(sm(c.a,c.a+i,u),sm(c.b,c.b-i,u));if(o!=c.o){c.o=o;c.e.style.opacity=o;c.e.style.visibility=o?'visible':'hidden'}}if(cov){const o=sm(FILM.cover||.5,.08,u);cov.style.opacity=o;cov.style.visibility=o?'visible':'hidden'}
 const past=film.getBoundingClientRect().bottom<innerHeight*.6;document.body.classList.toggle('pl',u>.5&&!past)}
function loop(now){requestAnimationFrame(loop);const dt=Math.min(60,now-last||16);last=now;goal=place();if(film.getBoundingClientRect().bottom<0||document.hidden){u=goal;return}
 const mv=Math.abs(goal-u)>.0004;u=mv?u+(goal-u)*(calm?1:1-Math.exp(-dt/95)):goal;idle=mv?0:idle+dt;
 if(calm){if(!mv&&!E?.dirty&&frame>4)return}else t+=dt/1000;frame++;
 // lower the resolution a little on phones that can't keep up, raise it again when they rest
 if(!window.FIX){avg+=(dt-avg)*.06;if(frame>50&&avg>23&&dpr>.9){dpr*=.84;avg=15;E&&E.size(W,H,dpr);frame=1}}
 if(E){E.dirty=0;E.ox=E.wide>1.35?-E.hw*.44*sm((FILM.cover||.5)+.75,.15,u):0;E.begin(t);FILM.draw(E,u,t,dt/1000)}words()}
async function start(){dpr=window.FIX||Math.min(devicePixelRatio||1,2.5,Math.sqrt(5e6/(stage.clientWidth*stage.clientHeight)));measure();u=goal;if(!E){document.body.classList.add('nogl')}
 try{await Promise.all(['40px Limelight','40px "Mr Dafoe"','700 40px "Josefin Sans"'].map(f=>document.fonts.load(f,'AaÖ’')))}catch(e){}
 if(E){await E.load(FILM.first||[]);FILM.init&&FILM.init(E);document.body.classList.add('up');for(const g of FILM.then||[])E.load(g)}requestAnimationFrame(loop)}
addEventListener('resize',measure);cv.addEventListener('webglcontextlost',e=>{e.preventDefault();E=null;document.body.classList.add('nogl')});
window.go=x=>{scrollTo(0,film.offsetTop+x*unit);u=goal=x};window.shotReady=()=>E&&!E.mis;
