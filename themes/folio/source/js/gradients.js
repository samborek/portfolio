// Gradients: small 3D pieces drawn live in WebGL2. No video, no 3D library.
// Shapes, colours, light and motion come from the original Spline scenes, converted into one small file.
// Source scenes and the converter: HydrationProjects/portfolio-gradients.
(() => {
  if (window.folioGradients) return;
  const VS = `#version 300 es
in vec3 p;in vec2 n;uniform mat4 M;uniform mat3 N;uniform vec4 G;uniform vec3 X,Y,Z;uniform vec4 V;out vec3 o,w,m;
uniform vec4 E,Q[16];uniform vec3 K[16],F[2];uniform vec4 D,D2;uniform int dk;
uniform vec4 B[20],sw,fw;uniform float rp,fat;uniform int bn;
vec3 h3(vec3 a){a=fract(a*vec3(.1031,.1030,.0973));a+=dot(a,a.yxz+33.33);return fract((a.xxy+a.yxx)*a.zyx);}
vec3 r3(vec3 c){float j=4096.*sin(dot(c,vec3(17,59.4,15)));vec3 r;r.z=fract(512.*j);j*=.125;r.x=fract(512.*j);j*=.125;r.y=fract(512.*j);return r-.5;}
float cells(vec3 x){vec3 c=floor(x),f=x-c;float e=9.;for(int i=0;i<27;i++){vec3 b=vec3(i%3,(i/3)%3,i/9)-1.,r=b+h3(c+b+.21)-f;e=min(e,dot(r,r));}return clamp((sqrt(e)-D.y)/(D.z-D.y),0.,1.);}
float soft(vec3 p){vec3 s=floor(p+dot(p,vec3(1./3.))),x=p-s+dot(s,vec3(1./6.)),e=step(vec3(0),x-x.yzx),i=e*(1.-e.zxy),j=1.-e.zxy*(1.-e),a=x-i+1./6.,b=x-j+1./3.,c=x-.5;
vec4 v=max(.6-vec4(dot(x,x),dot(a,a),dot(b,b),dot(c,c)),0.);v*=v;return dot(vec4(dot(r3(s),x),dot(r3(s+i),a),dot(r3(s+j),b),dot(r3(s+1.),c))*v*v,vec4(52));}
vec3 puff(vec3 a,vec3 d){vec3 x=(a+D2.xyz)*D.x+D2.w;return a+d*D.w*(dk==1?cells(x):soft(x));}
vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
// Soft shape: distance to simple bodies that melt into each other. sw: a swelling under the pointer, rp: a ripple on the edge of the colour wave. Both stay small near fw.xyz, so the little hole never closes
float goo(vec3 x){float s=1e3;for(int i=0;i<bn;i++){vec4 a=B[i*4],b=B[i*4+2],e=B[i*4+3];vec3 q=rot(B[i*4+1],x-a.xyz)/e.x;float d;
if(a.w<.5)d=length(q)-b.x;else if(a.w<1.5){vec3 u=abs(q)-b.xyz;d=length(max(u,0.))+min(max(u.x,max(u.y,u.z)),0.);}else if(a.w<2.5)d=length(vec2(length(q.xy)-b.x,q.z))-b.y;
else{vec2 c=vec2(length(q.xz),q.y),u=vec2(max(c.x-b.x,0.),abs(c.y)-b.y),v=vec2(c.x-b.x,c.y-clamp(c.y,-abs(b.y),abs(b.y)));d=(v.x<0.&&u.y<0.?-1.:1.)*sqrt(min(dot(u,u),dot(v,v)));}
d=(d-b.w)*e.x;float h=clamp(.5+.5*(s-d)/e.y,0.,1.);s=mix(s,d,h)-e.y*h*(1.-h);}
vec2 p=vec2(dot(x,X),dot(x,Y))-sw.xy;float l=distance(x,fw.xyz),r=(l-fw.w+45.)/38.;return s-(1.-.8*exp(-l*l/2300.))*(sw.w*exp(-dot(p,p)/(sw.z*sw.z))+rp*exp(-r*r));}
void main(){o=p*G.w+G.xyz;vec3 q=vec3(n,1.-abs(n.x)-abs(n.y));if(q.z<0.)q.xy=(1.-abs(q.yx))*vec2(q.x<0.?-1.:1.,q.y<0.?-1.:1.);
if(bn>0){vec3 g;for(int i=0;i<5;i++){vec2 e=vec2(.5,-.5);vec4 d=vec4(goo(o+e.xyy),goo(o+e.yyx),goo(o+e.yxy),goo(o+e.xxx));g=(e.xyy*d.x+e.yyx*d.y+e.yxy*d.z+e.xxx*d.w);if(i<4)o-=g*dot(d,vec4(.25))/max(dot(g,g),.4);}q=g;}
vec3 O=o+normalize(q)*fat;if(dk>0){vec3 d=normalize(q),s=normalize(abs(d.x)>abs(d.z)?vec3(-d.y,d.x,0):vec3(0,-d.z,d.y)),t=cross(d,s);O=puff(o,d);q=cross(puff(o+s,d)-O,puff(o+t,d)-O);o=O;}
vec4 W=M*vec4(O,1);w=W.xyz;m=N*q;
if(E.w>0.){int e=w.x>E.z?1:0;vec3 A=F[e];float k=clamp((w.y-A.y)/E.x,0.,1.)*7.;int i=min(int(k),6),j=e*8+i;float t=k-float(i),l=E.x/7.;
vec4 r=normalize(mix(Q[j],Q[j+1],t));vec3 U=vec3(0,l,0),d=w-A-vec3(0,k*l,0);float a=t*t,b=a*t;
w=(2.*b-3.*a+1.)*K[j]+(b-2.*a+t)*rot(Q[j],U)+(3.*a-2.*b)*K[j+1]+(b-a)*rot(Q[j+1],U)+rot(r,d);m=rot(r,m);}
gl_Position=vec4((dot(w,X)-V.x)*V.z,(dot(w,Y)-V.y)*V.w,-dot(w,Z)*4e-5,1);}`;
  // Colour by distance, soft grain, light and rim: the same formulas Spline uses
  const FS = `#version 300 es
precision highp float;in vec3 o,w,m;out vec4 C;
struct R{vec4 o,d,k;float s[7];vec4 c[7];};
uniform R g,a,b,e;uniform vec4 base,tc,ts,tn,uc,us,un,l,f,fk,f2,k2,V;uniform vec3 to,uo,ld,X,Y,Z,sp;uniform vec4 li;uniform ivec4 on;uniform vec3 ed;uniform float op;uniform vec4 cut,E;uniform vec3 rg;
uniform sampler2D tA,tG,tD,tZ;uniform vec4 px,gx,rb,LV,fw;uniform vec3 gs,ro,LX,LY;uniform sampler2D tS;
float sun(){if(LV.z<=0.)return 1.;vec3 p=vec3((dot(w,LX)-LV.x)*LV.z,(dot(w,LY)-LV.y)*LV.z,-dot(w,ld)*4e-5)*.5+.5;float s=0.;float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*.7;for(int i=0;i<56;i++){float t=float(i)*2.39996+a;s+=smoothstep(-6e-5,6e-5,texture(tS,p.xy+vec2(cos(t),sin(t))*sqrt((float(i)+.5)/56.)*.045).r-p.z+LV.w);}return s/56.;}
vec4 ramp(R r){vec3 q=(r.k.y>.5?w:o)-r.o.xyz;float t=((r.k.x>.5?length(q):dot(normalize(r.d.xyz),q))-r.o.w)/(r.d.w-r.o.w);int n=int(r.k.w);vec4 c=r.c[0];
for(int i=1;i<n;i++){if(t<=r.s[i-1])break;float x=clamp((t-r.s[i-1])/max(1e-5,r.s[i]-r.s[i-1]),0.,1.);if(r.k.z>.5)x=x*x*(3.-2.*x);c=mix(c,r.c[i],x);}return c;}
// The shade is half size: reads the four nearest points and keeps those on this surface, so edges stay clean
float shade(){vec2 u=(gl_FragCoord.xy-vec2(0,px.z))/px.xy*vec2(textureSize(tA,0))-.5,f=fract(u);ivec2 b=ivec2(floor(u)),e=textureSize(tA,0)-1;float z=gl_FragCoord.z,a=0.,k=0.;vec2 g=clamp(vec2(dFdx(z),dFdy(z))*px.xy/vec2(textureSize(tA,0)),-2e-3,2e-3);
for(int i=0;i<4;i++){ivec2 c=ivec2(i&1,i>>1),s=clamp(b+c,ivec2(0),e);vec2 w=mix(1.-f,f,vec2(c));float v=w.x*w.y*(1e-4+exp(-abs(texelFetch(tZ,s,0).r-z-dot(g,vec2(c)-f))*V.w*2.5e6))+1e-7;a+=texelFetch(tA,s,0).r*v;k+=v;}return a/k;}
float h(vec3 q){q=fract(q*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.x+q.y)*q.z);}
vec3 bl(vec3 x,vec3 y,float t,int k){return mix(x,k==2?1.-(1.-x)*(1.-y):k==3?mix(2.*x*y,1.-2.*(1.-x)*(1.-y),step(.5,x)):y,t);}
vec4 A4(float k,inout float A){float z=k/clamp(k+A,1e-5,1.);A+=(1.-A)*k;return vec4(z);}
float toon(vec3 n,vec3 to,vec4 tn,vec4 tc,vec4 ts){float t=dot(normalize(to-(tn.z>.5?w:o)),n)*.5+.5;if(tn.x>0.){float z=h(floor(o/tn.y)),y=h(floor(o/tn.y)+7.);t+=(.48+.13*(z+y-1.))*tn.x;}t=clamp(t,0.,1.);
float v=tc.x;for(int i=1;i<4;i++){float x=clamp((t-ts[i-1])/max(1e-5,ts[i]-ts[i-1]),0.,1.);v=mix(v,tc[i],x*x*(3.-2.*x));}return v;}
vec2 at(vec3 q){return vec2(dot(q,X)-V.x,dot(q,Y)-V.y)*V.zw*.5+.5;}
// Frosted glass: what is behind, bent by the surface and blurred
vec3 glass(vec3 n){vec2 u=at(w+refract(-Z,n,1./gx.y)*gx.x*gs),u0=at(w);float R=gx.z*clamp(2.*abs(gx.y-1.),0.,1.),L=min(2.*R,8.5),H=log2(px.w/450.);vec3 c=vec3(0);
for(int j=0;j<3;j++){float q=L;for(int i=0;i<12;i++){float t=float(i)*2.399963+float(j)*2.0944;vec2 v=u+vec2(cos(t),sin(t))*sqrt((float(i)+.5)/12.)*R*L*10./900.*vec2(px.y/px.x,1);
c+=textureLod(tG,v,max(0.,q+H)).rgb;}}return c/36.;}
void main(){vec3 n=normalize(m);if(!gl_FrontFacing&&E.w<.5&&fw.w<-1500.)n=-n;if(cut.w>.5){float t=fract(atan(o.y-cut.y,o.x-cut.x)/6.2832-cut.z);if(t>cut.w-1.)discard;}
vec3 c=base.rgb;float A=base.a;
if(on.w>0)A*=ramp(e).a;
float gk=1.;if(on.x>0&&on.y>1){vec4 v=ramp(a);gk=v.a*v.r;}if(on.x>0&&gk>0.){vec4 q=ramp(g);if(fw.w>-999.)q=mix(ramp(b),q,smoothstep(fw.w-90.,fw.w,distance(o,fw.xyz)));c=bl(c,q.rgb,A4(q.a*gk,A).x,0);}
if(gx.w>2.5){c=glass(n)*(1.-A)+c*A;A=1.;}
if(rb.w>0.){vec3 q=clamp(.5+.5*cos(rb.x/(ro*vec3(1,.8,.6)+1.)*dot(normalize(-Z-vec3(-300,-40,4340)*.001),n)),0.,2.);c=bl(c,q,A4(rb.w*min(1.,q.r+q.g+q.b),A).x,3);}
bool late=tn.w>3.5;
if(tn.w>0.&&!late)c=bl(c,vec3(toon(n,to,tn,tc,ts)),A4(1.,A).x,0);
if(gx.w>.5&&gx.w<1.5)c=glass(n);
if(l.x>0.){float d=max(0.,dot(n,ld));if(d>0.)d*=sun();vec3 I=c*(d*li.x+li.y*mix(li.w,li.z,.5*n.y+.5))/3.1416;
if(sp.x>0.){vec3 H=normalize(ld+Z);float v=max(0.,dot(Z,H)),F=exp2((-5.55473*v-6.98316)*v);I+=d*li.x*(sp*(1.-F)+F)*.25*(l.w*.5+1.)/3.1416*pow(max(1e-4,dot(n,H)),max(1e-4,l.w));}
c=bl(c,I,l.x,int(l.y));if(px.z>-1.)c*=shade();}
float r=dot(n,Z);
if(on.z>0){float k=clamp(fk.x+fk.y*pow(abs(fk.w-r),fk.z),0.,1.)*f.a;if(k>0.){if(on.y>2){vec4 v=ramp(b);k*=v.a*v.r;}else if(on.y>1)k*=gk;else if(on.y>0){vec4 v=ramp(a);k*=v.a*v.r;}c=bl(c,f.rgb,A4(k,A).x,on.z-1);}}
if(f2.a>0.)c=bl(c,f2.rgb,clamp(k2.x+k2.y*pow(abs(k2.w-r),k2.z),0.,1.)*f2.a,2);
if(gx.w>1.5&&gx.w<2.5)c=bl(c,glass(n),1.,2);
if(late){float k=tn.w>4.5?ramp(b).r*ramp(b).a:1.;c=bl(c,vec3(toon(n,to,tn,tc,ts)),A4(k,A).x,0);}
if(un.w>0.)c=bl(c,vec3(toon(n,uo,un,uc,us)),un.w,2);
if(rg.z>0.){float q=o.y*rg.z,d=fwidth(q);c=bl(c,vec3(rg.x),rg.y*(1.-smoothstep(d*.5,d*1.5,abs(fract(q)-d))),2);} // thin rings across the shape
if(ed.y>0.){float k=ed.y*(1.-smoothstep(.6,1.8,abs(r)/max(1e-4,fwidth(r))));if(ed.z>0.){vec4 v=ramp(a);k*=v.a*v.r;}c=mix(c,vec3(ed.x),k);}
A*=op;C=vec4(clamp(c,0.,1.)*A,A);}`;
  // Soft darkening where shapes sit close together (ambient occlusion), measured from depth and direction of every surface
  const NS = `#version 300 es
precision highp float;in vec3 m;in vec3 o;out vec4 C;uniform vec3 X,Y,Z;uniform vec4 cut;void main(){if(cut.w>.5){float t=fract(atan(o.y-cut.y,o.x-cut.x)/6.2832-cut.z);if(t>cut.w-1.)discard;}vec3 n=normalize(m);if(!gl_FrontFacing)n=-n;C=vec4(vec3(dot(n,X),dot(n,Y),dot(n,Z))*.5+.5,1);}`;
  const FULL = `#version 300 es
void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}`;
  const AO = `#version 300 es
precision highp float;uniform sampler2D tN,tD;uniform vec4 V;uniform vec4 q;out vec4 C;
const vec2 K[16]=vec2[16](vec2(.479,.876),vec2(-.338,-.794),vec2(-.955,-.028),vec2(.865,.326),vec2(.209,-.396),vec2(-.107,.673),vec2(.156,.235),vec2(-.414,-.083),vec2(-.416,.324),vec2(.142,-.94),vec2(.955,-.183),vec2(-.766,.411),vec2(-.435,-.459),vec2(.415,-.079),vec2(.728,-.492),vec2(-.058,-.066));
vec3 at(vec2 u){return vec3((u*2.-1.)/V.zw,(1.-2.*texture(tD,u).r)/4e-5);}
void main(){vec2 u=gl_FragCoord.xy/q.xy;if(texture(tD,u).r>=1.){C=vec4(1);return;}vec3 p=at(u),n=texture(tN,u).xyz*2.-1.;ivec2 z=ivec2(gl_FragCoord.xy)&3;int id=(z.x*5+z.y*11+(z.x^z.y)*3)&15;float t=float(id)*.3926991,j=(float(z.x+z.y*4)+.5)/16.,c=cos(t),s=sin(t),a=0.,k=max(q.z*V.w*q.y*.25,5.)/5.;
for(int i=0;i<16;i++){vec2 d=mat2(c,s,-s,c)*K[i]*(k*(.5+4.*fract(float(i)*.618034+j))+1.);vec3 v=at(u+d/q.xy)-p;float r=dot(v,v);a+=clamp(dot(n,v)/max(sqrt(r),1e-4)-q.w,0.,1.)*clamp(1.-r/(q.z*q.z),0.,1.);}
C=vec4(clamp(1.-a/(8.*(1.-q.w)),0.,1.));}`;
  // Smooths the shade along each surface, never across an edge. dir 0: evens out the 4 x 4 pattern, then wider along x and along y
  const BLUR = `#version 300 es
precision highp float;uniform sampler2D tN,tD,tM;uniform vec4 V,q;uniform ivec2 dir;out vec4 C;
vec3 at(ivec2 p,float z){return vec3(((vec2(p)+.5)/q.xy*2.-1.)/V.zw,(1.-2.*z)/4e-5);}
void main(){ivec2 p=ivec2(gl_FragCoord.xy),e=textureSize(tN,0)-1;float d=texelFetch(tD,p,0).r,a=0.,k=0.;vec3 o=at(p,d),n=texelFetch(tM,p,0).xyz*2.-1.;bool box=dir.x+dir.y==0;int N=box?16:13;
for(int i=0;i<N;i++){ivec2 s=clamp(p+(box?ivec2(i%4,i/4)-2:dir*(i-6)),ivec2(0),e);float z=texelFetch(tD,s,0).r,v=0.;if(z<1.){v=box?1.:exp(-float((i-6)*(i-6))*.06);if(d<1.){vec3 m=texelFetch(tM,s,0).xyz*2.-1.;v*=exp(-abs(dot(n,at(s,z)-o))*V.w*60.)*pow(max(dot(n,m),0.),4.);}}a+=texelFetch(tN,s,0).r*v;k+=v;}C=vec4(k>1e-4?a/k:texelFetch(tN,p,0).r);}`;
  // The glow is worked out on a quarter-size picture (it is blurry anyway) and laid over the finished one in a single step
  const GLOW = `#version 300 es
precision highp float;uniform sampler2D tN;uniform vec4 q,V;out vec4 C;void main(){vec2 u=gl_FragCoord.xy/q.xy;vec3 c=vec3(0);float k=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec2 d=vec2(i,j);float v=exp(-dot(d,d)*.35);vec3 x=textureLod(tN,u+d*.0085*vec2(V.x,1),q.z).rgb;c+=x*smoothstep(.25,.25+q.w,dot(x,vec3(.2126,.7152,.0722)))*v;k+=v;}C=vec4(c/k*.557,1);}`;
  const LAST = `#version 300 es
precision highp float;uniform sampler2D tN,tD;uniform vec4 q;out vec4 C;void main(){vec2 u=(gl_FragCoord.xy-vec2(0,q.z))/q.xy;vec3 c=texture(tN,u).rgb;if(q.w>0.)c+=texture(tD,u).rgb*(1.-c);C=vec4(c,1);}`;
  const NONE = { o: [0, 0, 0], d: [0, 0, 0], n: 0, f: 1, s: [0], c: [[0, 0, 0, 0]], k: 0, w: 0, q: 0 };
  const mix = (a, b, t) => Array.isArray(a) ? a.map((v, i) => mix(v, b[i], t)) : a + (b - a) * t;
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const place = (p, e, s) => { const A = Math.cos(e[0]), B = Math.sin(e[0]), C = Math.cos(e[1]), D = Math.sin(e[1]), X = Math.cos(e[2]), F = Math.sin(e[2]); return [C * X * s[0], (A * F + B * X * D) * s[0], (B * F - A * X * D) * s[0], 0, -C * F * s[1], (A * X - B * F * D) * s[1], (B * X + A * F * D) * s[1], 0, D * s[2], -B * C * s[2], A * C * s[2], 0, p[0], p[1], p[2], 1]; };
  // Turns a placed shape on the spot around the axis k
  const around = (m, k, a) => { const C = Math.cos(a), S = Math.sin(a), o = m.slice(); for (let c = 0; c < 12; c += 4) { const v = m.slice(c, c + 3), d = (k[0] * v[0] + k[1] * v[1] + k[2] * v[2]) * (1 - C); [0, 1, 2].forEach(i => { const p = (i + 1) % 3, q = (i + 2) % 3; o[c + i] = v[i] * C + (k[p] * v[q] - k[q] * v[p]) * S + k[i] * d; }); } return o; };
  const turned = m => { const [a, b, c, , d, e, f, , g, h, i] = m; return [e * i - f * h, f * g - d * i, d * h - e * g, c * h - b * i, a * i - c * g, b * g - a * h, b * f - c * e, c * d - a * f, a * e - b * d]; };
  // Bodies of a soft shape. In the file: kind (0 ball, 1 box, 2 ring, 3 cylinder), scale, blend, turn, then two poses of [place, half size, corner], and the corner in the second look.
  // u: between the poses, look: between the looks. The same numbers go to the shader
  const solids = (L, u, look) => L.map(([kind, scale, blend, turn, A, B, corner]) => { const [p, z, c] = B ? mix(A, B, u) : A, r = corner === undefined ? c : c + (corner - c) * look, k = kind % 2 ? r : 0; return [...p, kind, ...turn, ...z.map(x => x - k), k, scale, blend, 0, 0]; });
  const goo = L => (x, y, z) => { let s = 1e3; for (let n = 0; n < L.length; n++) { const [px, py, pz, kind, a, b, c, w, X, Y, Z, r, scale, k] = L[n], u = x - px, v = y - py, t = z - pz, e = b * t - c * v + w * u, f = c * u - a * t + w * v, g = a * v - b * u + w * t;
    const i = (u + 2 * (b * g - c * f)) / scale, j = (v + 2 * (c * e - a * g)) / scale, l = (t + 2 * (a * f - b * e)) / scale; let d;
    if (!kind) d = Math.sqrt(i * i + j * j + l * l) - X; else if (kind === 1) { const A = Math.abs(i) - X, B = Math.abs(j) - Y, C = Math.abs(l) - Z, P = Math.max(A, 0), Q = Math.max(B, 0), R = Math.max(C, 0); d = Math.sqrt(P * P + Q * Q + R * R) + Math.min(Math.max(A, B, C), 0); } else if (kind === 2) { const q = Math.sqrt(i * i + j * j) - X; d = Math.sqrt(q * q + l * l) - Y; }
    else { const A = Math.sqrt(i * i + l * l) - X, B = Math.abs(j) - Y, C = Math.max(A, 0), D = Math.max(0, Math.abs(j) - Math.abs(Y)); d = (A < 0 && B < 0 ? -1 : 1) * Math.sqrt(Math.min(C * C + B * B, A * A + D * D)); }
    d = (d - r) * scale; const h = Math.max(0, Math.min(1, .5 + .5 * (s - d) / k)); s += (d - s) * h - k * h * (1 - h); } return s; };
  // Shapes made in code: tubes along a line, spheres and thin rings. A point is stored as x, y, z and its direction packed in two numbers
  const pack = ([x, y, z]) => { const l = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= l; y /= l; return z < 0 ? [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)] : [x, y]; };
  const grid = (n, m, at) => { const v = [], i = []; for (let a = 0; a <= n; a++) for (let b = 0; b <= m; b++) { const [p, d] = at(a, b); v.push(...p, ...pack(d)); if (a < n && b < m) { const k = a * (m + 1) + b; i.push(k, k + m + 1, k + 1, k + 1, k + m + 1, k + m + 2); } } return { v, i }; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  // line(k) gives a point for k from 0 to 1. The last step around lands exactly on the first one (%), or what is behind shows through the seam as dots. ends: 'round', 'flat' or none for a closed loop. knot: the line leaves its plane, so the tube is turned by the direction from the middle
  const tube = (line, r, n, m, ends, knot) => { const e = ends === 'round' ? 8 : ends === 'flat' ? 2 : 0;
    return grid(n + e * 2, m, (a, b) => { const k = e ? Math.max(0, Math.min(1, (a - e) / n)) : a % n / n, c = line(k), t = unit(line(k + 1e-4).map((x, i) => x - line(k - 1e-4)[i]));
      const s = unit(cross(t, knot ? c : [0, 0, 1])), q = cross(s, t), h = b % m / m * 6.28318, o = a < e ? (a - e) / e : a > n + e ? (a - n - e) / e : 0;
      const w = s.map((x, i) => x * Math.cos(h) + q[i] * Math.sin(h)); let y = 1, z = 0, d = w;
      if (o && ends === 'round') { y = Math.cos(o * 1.5708); z = Math.sin(o * 1.5708); d = w.map((x, i) => x * y + t[i] * z); } else if (o) { y = Math.abs(o) > .9 ? 0 : 1; d = t.map(x => x * Math.sign(o)); }
      return [c.map((x, i) => x + (w[i] * y + t[i] * z) * r), d]; }); };
  const make = {
    t: (R, r, arc, round, from = 90) => tube(k => { const a = (from + (from > 90 ? -1 : 1) * k * arc) * .0174533; return [Math.cos(a) * R, Math.sin(a) * R, 0]; }, r, Math.max(16, Math.round(arc / 3)), r > 40 ? 40 : 10, arc < 360 ? (round ? 'round' : 'flat') : ''),
    s: R => grid(64, 96, (a, b) => { const u = a / 64 * 3.14159, h = b % 96 / 96 * 6.28318, d = [Math.sin(u) * Math.cos(h), Math.cos(u), -Math.sin(u) * Math.sin(h)]; return [d.map(x => x * R), d]; }),
    r: (a, b, k) => grid(160, 1, (i, j) => { const h = i / 160 * 6.28318, s = j ? k : 1; return [[Math.cos(h) * a * s, Math.sin(h) * b * s, 0], [0, 0, 1]]; }),
    k: (p, q, R, r) => { const f = k => { const u = k * p * 6.283185, s = q / p * u, c = R * (2 + Math.cos(s)) * .5; return [c * Math.cos(u), c * Math.sin(u), R * Math.sin(s) * .5]; }; return tube(f, r, r > 9 ? 560 : 420, r > 9 ? 28 : 4, '', true); },
    // Short band: inner and outer radius, depth. Hard edges, only the outside faces show
    b: (a, b, h) => { const N = 96, v = [], x = [], add = (p, q, d) => { const k = v.length / 5; for (let i = 0; i <= N; i++) { const t = i / N * 6.28318, C = Math.cos(t), S = Math.sin(t); [p, q].forEach(e => v.push(C * e[0], S * e[0], e[1], ...pack([C * d[0], S * d[0], d[1]]))); if (i < N) { const j = k + i * 2; x.push(j, j + 2, j + 1, j + 1, j + 2, j + 3); } } };
      add([a, h], [b, h], [0, 1]); add([b, h], [b, 0], [1, 0]); add([b, 0], [a, 0], [0, -1]); add([a, 0], [a, h], [-1, 0]); return { v, i: x.flatMap((q, k) => k % 3 ? [] : [x[k], x[k + 2], x[k + 1]]) }; },
    // Wide band with rounded rims: inner and outer radius, height, rim, steps in the rim, steps around. The wall itself has no steps, so moving noise cuts it in straight slits, as in the scene
    w: (a, b, h, c, n, N) => { const E = [], q = (b - a) / 2, k = Math.min(c, q); [[b - k, h - k], [a + k, h - k], [a + k, k], [b - k, k]].forEach(([x, y], i) => { for (let j = 0; j <= n; j++) { const t = (i + j / n) * 1.570796; E.push([x + Math.cos(t) * k, y + Math.sin(t) * k, Math.cos(t), Math.sin(t)]); } }); E.push(E[0]);
      if (matchMedia('(max-width: 768px)').matches) N >>= 1;
      return grid(N, E.length - 1, (i, j) => { const t = i % N / N * 6.283185, [x, y, d, z] = E[j], C = Math.cos(t), S = Math.sin(t); return [[C * x, S * x, y], [C * d, S * d, z]]; }); },
    // Soft shape: the skin of melted bodies at moment u of their motion, as an even net. The shader then pulls every point onto the exact skin
    m: (cell, lo, hi, bodies, u) => { const f = goo(solids(bodies, u, .5)), [a, b, c] = lo.map((v, i) => Math.ceil((hi[i] - v) / cell) + 1), F = new Float32Array(a * b * c), id = new Int32Array(a * b * c).fill(-1), v = [], i = [], at = (x, y, z) => x + a * (y + b * z), val = (x, y, z) => f(lo[0] + x * cell, lo[1] + y * cell, lo[2] + z * cell);
      for (let Z = 0; Z < c; Z += 4) for (let Y = 0; Y < b; Y += 4) for (let X = 0; X < a; X += 4) { const m = val(X + 1.5, Y + 1.5, Z + 1.5), far = Math.abs(m) > cell * 2.8; // a block of points this far from the skin needs no closer look
        for (let z = Z; z < Math.min(c, Z + 4); z++) for (let y = Y; y < Math.min(b, Y + 4); y++) for (let x = X; x < Math.min(a, X + 4); x++) F[at(x, y, z)] = far ? m : val(x, y, z); }
      const s = [1, a, a * b], p = [0, 0, 0];
      for (let z = 0; z < c - 1; z++) for (let y = 0; y < b - 1; y++) for (let x = 0; x < a - 1; x++) { const o = at(x, y, z); let k = 0; p.fill(0);
        for (let d = 0; d < 3; d++) for (let e = 0; e < 4; e++) { const q = (d + 1) % 3, r = (d + 2) % 3, j = o + (e & 1) * s[q] + (e >> 1) * s[r], g = F[j], h = F[j + s[d]]; if (g < 0 !== h < 0) { p[d] += g / (g - h); p[q] += e & 1; p[r] += e >> 1; k++; } }
        if (k) { id[o] = v.length / 5; v.push(lo[0] + (x + p[0] / k) * cell, lo[1] + (y + p[1] / k) * cell, lo[2] + (z + p[2] / k) * cell, 0, 0); } }
      for (let z = 1; z < c - 1; z++) for (let y = 1; y < b - 1; y++) for (let x = 1; x < a - 1; x++) { const o = at(x, y, z), g = F[o] < 0; for (let d = 0; d < 3; d++) { if (g === F[o + s[d]] < 0) continue; const q = s[(d + 1) % 3], r = s[(d + 2) % 3], A = id[o], B = id[o - q], C = id[o - q - r], D = id[o - r]; if (g) i.push(A, B, C, A, C, D); else i.push(A, C, B, A, D, C); } }
      return { v, i }; },
    // Triangle with rounded corners
    l: (c, r) => { const P = [[0, 692], [692, -692], [-692, -692]], line = []; P.forEach((p, i) => { const a = unit(P[(i + 2) % 3].map((x, k) => x - p[k])), b = unit(P[(i + 1) % 3].map((x, k) => x - p[k])), h = Math.acos(a[0] * b[0] + a[1] * b[1]) / 2, m = unit([a[0] + b[0], a[1] + b[1]]), o = p.map((x, k) => x + m[k] * c / Math.sin(h)), A = Math.atan2(-m[1], -m[0]), s = 1.5708 - h; for (let j = 0; j <= 20; j++) { const z = A + s * (1 - j / 10); line.push([o[0] + Math.cos(z) * c, o[1] + Math.sin(z) * c, 0]); } });
      const L = [0]; line.push(line[0]); line.forEach((p, i) => { if (i) L.push(L[i - 1] + Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1])); });
      const at = k => { k = (k % 1 + 1) % 1 * L[L.length - 1]; let i = 1; while (L[i] < k) i++; const z = (k - L[i - 1]) / (L[i] - L[i - 1]); return line[i - 1].map((x, j) => x + (line[i][j] - x) * z); }; return { ...tube(at, r, 220, r > 40 ? 40 : 10), at }; },
  };
  let gl, P, U = {}, empty, shapes, data;
  const use = p => { gl.useProgram(p.p); U = p.u; };
  const canvas = document.createElement('canvas');
  const calm = window.folioCalm || (job => job()), each = calm.each || ((list, run) => list.map(run)); let onScreen = () => false; // calm.js: heavy work runs in small steps while nobody scrolls
  const setup = async file => {
    const size = new DataView(file).getUint32(0, true), json = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, size))), buffer = file, start = 4 + size;
    data = json; gl = await calm(() => canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false }), onScreen); if (!gl) return false;
    if ('drawingBufferColorSpace' in gl) gl.drawingBufferColorSpace = 'display-p3'; // Spline draws in this wider colour range too
    const build = calm.program ? (vs, fs) => calm.program(gl, vs, fs, ['p', 'n'], onScreen) : (vs, fs) => { const p = gl.createProgram(), u = {}; [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); });
      gl.bindAttribLocation(p, 0, 'p'); gl.bindAttribLocation(p, 1, 'n'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(p)); throw 0; }
      for (let i = 0, k = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < k; i++) { const x = gl.getActiveUniform(p, i); u[x.name.replace('[0]', '')] = gl.getUniformLocation(p, x.name); } return { p, u }; };
    const [main, flat, ao, blur, glow, last] = await Promise.all([[VS, FS], [VS, NS], [FULL, AO], [FULL, BLUR], [FULL, GLOW], [FULL, LAST]].map(x => build(...x))); P = { main, shape: flat, ao, blur, glow, last }; empty = gl.createVertexArray();
    const shape = code => {
      // a soft shape gets a net for each of six moments, made when it is first needed. They all land on the same skin, so changing nets never shows
      if (code[0] === 'm' && code.length < 6) { const L = [], c = code.slice(); if (matchMedia('(max-width: 768px)').matches) c[1] *= 1.3; return { soft: code[4], g: [0, 0, 0, 1], net: u => { const k = Math.round(u * 5); return L[k] || (L[k] = shape([...c, k / 5])); } }; }
      const v = gl.createVertexArray(); gl.bindVertexArray(v);
      if (typeof code[0] === 'string') {
        const m = make[code[0]](...code.slice(1)), big = m.v.length > 5 * 65535; gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.v), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, big ? new Uint32Array(m.i) : new Uint16Array(m.i), gl.STATIC_DRAW);
        return { v, count: m.i.length, g: [0, 0, 0, 1], big, at: m.at, one: code[0] === 'b' || code[4] === 'line', line: code[4] === 'line' && code[2] };
      }
      const [at, points, count, ...g] = code;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(buffer, start + at, points * 8), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.SHORT, true, 8, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.BYTE, true, 8, 6);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(buffer, start + at + points * 8, count * 2), gl.STATIC_DRAW);
      return { v, count, g };
    };
    shapes = await each(json.geos, shape, onScreen);
    return true;
  };
  const f4 = (n, v) => U[n] && gl.uniform4f(U[n], ...v), f3 = (n, v) => U[n] && gl.uniform3f(U[n], ...v);
  const ramp = (n, r) => { f4(n + '.o', [...r.o, r.n]); f4(n + '.d', [...r.d, r.f]); f4(n + '.k', [r.k, r.w, r.q, r.s.length]); const s = new Float32Array(7), c = new Float32Array(28); r.s.forEach((x, i) => { s[i] = x; c.set(r.c[i], i * 4); }); gl.uniform1fv(U[n + '.s'], s); gl.uniform4fv(U[n + '.c'], c); };
  // Rig: the head turns, and each ear is a chain of 7 bones. The shader bends the ear smoothly along that chain
  const qm = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const qv = (x, y, z) => { const a = Math.hypot(x, y, z), s = a > 1e-6 ? Math.sin(a / 2) / a : .5; return [x * s, y * s, z * s, Math.cos(a / 2)]; };
  const qr = (q, v) => { const c = cross(q, v).map((x, i) => x + q[3] * v[i]), d = cross(q, c); return v.map((x, i) => x + 2 * d[i]); };
  const pose = (R, r) => {
    f4('E', r ? [R.len, 0, R.mid, 1] : [1, 0, 0, 0]); if (!r) return;
    const [yaw, pitch, roll] = r.head, H = qm(qm(qv(0, yaw, 0), qv(pitch, 0, 0)), qv(0, 0, roll)), Q = [], K = [], l = R.len / 7;
    R.ears.forEach((foot, e) => {
      let p = qr(H, foot.map((x, i) => x - R.head[i])).map((x, i) => x + R.head[i]), q = H, up = qr(H, [0, l, 0]); Q.push(...q); K.push(...p);
      r.ears[e].forEach(([side, fore]) => { q = qm(H, qv(fore, 0, side)); const n = qr(q, [0, l, 0]); p = p.map((x, i) => x + (up[i] + n[i]) / 2); up = n; Q.push(...q); K.push(...p); });
    });
    gl.uniform4fv(U.Q, Q); gl.uniform3fv(U.K, K); gl.uniform3fv(U.F, R.ears.flat());
  };
  // Off-screen pictures for one size, kept for the sizes in use. half: direction, depth and shade; back: what is behind glass; full: the picture for the glow
  const kept = new Map(), tex = (w, h, f, mip) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, f, w, h); const k = f === gl.DEPTH_COMPONENT24 ? gl.NEAREST : gl.LINEAR; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : k); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, k); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(x => gl.texParameteri(gl.TEXTURE_2D, x, gl.CLAMP_TO_EDGE)); return t; };
  const target = (c, d) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); if (d) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d, 0); return f; };
  // One smooth-edged picture for all pieces, as big as the biggest one
  let big; const smooth = (w, h) => { if (big && big.w >= w && big.h >= h) return big.b; if (big) { big.r.forEach(x => gl.deleteRenderbuffer(x)); gl.deleteFramebuffer(big.b); } w = Math.max(w, big?.w || 0); h = Math.max(h, big?.h || 0); const b = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, b);
    const r = [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]].map(([f, at]) => { const x = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, x); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 4, f, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, x); return x; }); big = { w, h, b, r }; return b; };
  const room = (w, h) => { const k = w + 'x' + h; let r = kept.get(k); if (r) { kept.delete(k); kept.set(k, r); return r; }
    if (kept.size > 7) { const [o, x] = kept.entries().next().value; kept.delete(o); x.T.forEach(t => gl.deleteTexture(t)); x.B.forEach(b => gl.deleteFramebuffer(b)); }
    r = { w: Math.ceil(w / 2), h: Math.ceil(h / 2), T: [], B: [] }; const t = (...a) => { const x = tex(...a); r.T.push(x); return x; }, b = (...a) => { const x = target(...a); r.B.push(x); return x; };
    r.n = t(r.w, r.h, gl.RGBA8); r.d = t(r.w, r.h, gl.DEPTH_COMPONENT24); r.a = t(r.w, r.h, gl.RGBA8); r.s = t(r.w, r.h, gl.RGBA8); r.fn = b(r.n, r.d); r.fa = b(r.a); r.fs = b(r.s);
    r.glass = () => { if (!r.g) { r.g = t(r.w, r.h, gl.RGBA8, true); r.gd = t(r.w, r.h, gl.DEPTH_COMPONENT24); r.fg = b(r.g, r.gd); } }; r.sun = () => { if (!r.l) { r.l = t(1024, 1024, gl.DEPTH_COMPONENT24); r.lc = t(1024, 1024, gl.RGBA8); r.fl = b(r.lc, r.l); } }; r.f = t(w, h, gl.RGBA8); r.ff = b(r.f); r.soft = () => { if (!r.m) { r.mw = Math.max(1, w >> 1); r.mh = Math.max(1, h >> 1); r.qw = Math.max(1, w >> 2); r.qh = Math.max(1, h >> 2); r.m = t(r.mw, r.mh, gl.RGBA8, true); r.fm = b(r.m); r.q = t(r.qw, r.qh, gl.RGBA8); r.fq = b(r.q); } }; kept.set(k, r); return r; };
  const bind = (n, t) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); }, tri = (t, P) => 1 - Math.abs(1 - (t / P % 1 + 1) % 1 * 2);
  // The pace of the scenes: cubic-bezier(.42, 0, .58, 1), there and back in P seconds
  const ease = x => { let a = 0, b = 1; for (let i = 0; i < 18; i++) { const t = (a + b) / 2, y = 3 * (1 - t) * (1 - t) * t * .42 + 3 * (1 - t) * t * t * .58 + t * t * t; if (y < x) a = t; else b = t; } const t = (a + b) / 2; return t * t * (3 - 2 * t); };
  // name: which piece. t: seconds. view: {x,y,s} framing. turn: extra matrix
  // Where every copy in a field stands at second t. The field slides along slowly; copies keep their own numbers, so nothing jumps when new ones come in
  const field = ([dx, dy], t, s, hx, hy, S) => {
    const lean = .5, go = t * 95, gx = Math.sin(lean) * go, gy = -Math.cos(lean) * go, out = [], pad = 620, px = s.x * hx, py = -s.y * hy;
    for (let i = Math.floor((-hx - pad - gx) / dx); i <= (hx + pad - gx) / dx; i++) for (let j = Math.floor((-hy - pad - gy) / dy) - 1; j <= (hy + pad - gy) / dy; j++) {
      const R = n => { const v = Math.sin(i * 127.1 + j * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); };
      let x = i * dx + gx + (R(1) - .5) * 150, y = (j + (i & 1) / 2) * dy + gy + (R(2) - .5) * 200 + Math.sin(t * .9 + R(3) * 6.28) * 40;
      const X = x - px, Y = y - py, far = Math.hypot(X, Y) || 1, near = Math.exp(-((far / S) ** 2) * 5) * (s.over || 0) * .05; x += X * near; y += Y * near; // the pointer only nudges them, about half a percent of the height at most, and not at all right under it, so none jumps aside as it passes
      const q = Math.max(0, Math.min(1, (s.tap - far / 4200) / 1.2)), hop = 1 - (1 - q) ** 3; // a press sends a full turn through the field
      const spin = R(4) * 6.28 + t * (.3 + R(5) * .35) * (R(6) < .5 ? -1 : 1) + hop * 6.283185, tilt = lean + (R(10) - .5) * .5 + Math.sin(t * .5 + R(3) * 6.28) * .1;
      const up = Math.max(0, Math.abs(Y * Math.cos(tilt) - X * Math.sin(tilt)) - 330), side = X * Math.cos(tilt) + Y * Math.sin(tilt), grow = Math.exp(-(up * up + side * side) / 67600) * (s.over || 0) ** 2; // 1 with the pointer anywhere along this carrot, leaves to tip
      const k = 1 + .14 * Math.sin(q * 3.14159) + .18 * grow;
      out.push(mul(place([x, y, (R(7) - .5) * 500], [(R(8) - .5) * .8 + Math.sin(t * .6 + R(9) * 6.28) * .16, 0, tilt], [k, k, k]), place([0, 0, 0], [0, spin, 0], [1, 1, 1])));
    }
    return out;
  };
  const draw = (name, t, w, h, o = {}) => {
    // mood: 0 to 1, from the first look to the second one (colours, view and camera of the other scene)
    const S = data.pieces[name], mood = S.other && o.mood || 0, even = mood * mood * (3 - 2 * mood), cam = mood ? mix(S.cam, S.other.cam, even) : S.cam, [X, Y, Z] = mood ? [unit(cam.slice(0, 3)), unit(cam.slice(3, 6)), unit(cam.slice(6, 9))] : [cam.slice(0, 3), cam.slice(3, 6), cam.slice(6, 9)];
    const u = o.u ?? ease(tri(t, S.P));
    if (canvas.width < w || canvas.height < h) { canvas.width = Math.max(canvas.width, w); canvas.height = Math.max(canvas.height, h); }
    const V = o.view || (mood ? { ...S.view, ...Object.fromEntries('xyzs'.split('').map(k => [k, mix(S.view[k], S.other.view[k], even)])) } : S.view), k = Math.min(1, w / h / V.w) * (o.zoom || 1), VV = [V.x, V.y, 1 / V.s * h / w * k, 1 / V.s * k], oy = canvas.height - h; // fits the height, or the width on narrow screens. zoom: closer, edges may run out of the box
    const rig = S.rig && o.rig, R = room(w, h), sun = S.lights[0], sky = S.lights[1], L = Math.hypot(...sun.p);
    const world = [];
    // Turns the whole piece around its middle, seen from the camera
    let turn = null; if (o.turn) { const [a, b] = o.turn, c = [V.x, V.y, V.z], R = place([0, 0, 0], [b, a, 0], [1, 1, 1]), q = [0, 1, 2].map(i => c[i] - R[i] * c[0] - R[4 + i] * c[1] - R[8 + i] * c[2]); turn = [...R.slice(0, 12), ...q, 1]; }
    // A node moves between two poses with the pace above, or evenly (lin: seconds there and back), or spins (sway: swings by that angle and back). orbit: it also travels around y
    S.nodes.forEach(([par, p, r, s, st, spin, lin, sway, orbit], i) => { let q = p, e = r, z = s; if (st) { const v = lin ? tri(t, lin) : u; q = mix(p, st[0], v); e = mix(r, st[1], v); z = mix(s, st[2], v); } if (spin) e = e.map((v, j) => v + spin[j] * (sway ? Math.sin(t * 2 * Math.PI / sway) : t)); if (orbit) { const C = Math.cos(orbit * t), D = Math.sin(orbit * t); q = [q[0] * C - q[2] * D, q[1], q[0] * D + q[2] * C]; }
      let m = place(q, e, z); const toy = o.toy && S.toy ? S.toy.indexOf(i) : -1; if (toy >= 0) { const [own, lift, spin] = o.toy[toy], up = place([0, 0, 0], S.nodes[S.toy[0]][2], [1, 1, 1]); m = mul(m, own); if (spin) m = around(m, up.slice(4, 7), spin); [0, 1, 2].forEach(k => { m[12 + k] += up[4 + k] * lift; }); } // the bunny's carrot and ring
      world[i] = par < 0 ? (turn ? mul(turn, m) : m) : mul(world[par], m); });
    // One shape repeated as a field: every copy has its own place, lean and spin
    const list = (S.field ? field(S.field, t, o.field, 1 / VV[2], 1 / VV[3], V.s) : [null]).flatMap(cell => S.draw.map((d, i) => {
      let m = world[d[0]]; if (cell) m = mul(cell, m);
      if (o.shift && S.follow) { const f = S.follow[i]; m = m.slice(); for (let c = 0; c < 3; c++) m[12 + c] += (X[c] * o.shift[0] + Y[c] * o.shift[1]) * V.s * f; }
      if (o.blink && S.eyes?.includes(i)) { const G = shapes[d[1]].g, y = m[1] * G[0] + m[5] * G[1] + m[9] * G[2] + m[13]; m = mul([1, 0, 0, 0, 0, 1 - o.blink, 0, 0, 0, 0, 1, 0, 0, y * o.blink, 0, 1], m); }
      if (rig && S.eyes?.includes(i)) { const c = S.rig.face, R = place([0, 0, 0], [rig.eyes[1], rig.eyes[0], 0], [1, 1, 1]); [0, 1, 2].forEach(k => { R[12 + k] = c[k] - R[k] * c[0] - R[4 + k] * c[1] - R[8 + k] * c[2]; }); m = mul(R, m); } // the eyes slide on the face
      let M = S.mats[d[2]]; const v = M.lin ? tri(t, M.lin) : u; if (M.T) { M = { ...M }; for (const k in M.T) M[k] = mix(M[k], M.T[k], v); } if (mood && M.L) { M = { ...M }; for (const k of ['f', 'sp', 'l']) M[k] = mix(M[k], M.L[k], even); } return { d, M, m, v };
    }));
    // See-through pieces go last, from back to front, glass after them and its edges on top
    list.forEach(x => { const g = shapes[x.d[1]].g; x.z = (x.M.line ? 2e6 : x.M.x?.[3] < 3 ? 1e6 : 0) + (x.M.cm || x.M.c?.[3] < 1 || x.M.op < 1 ? 1e5 : 0) + Z.reduce((a, v, i) => a + v * (x.m[i] * g[0] + x.m[4 + i] * g[1] + x.m[8 + i] * g[2] + x.m[12 + i]), 0) * .01; }); if (S.field) list.forEach(x => { x.z += x.d[2] * 1e3; }); list.sort((a, b) => a.z - b.z); // in a field, equal materials go one after another
    const camera = () => { f3('X', X); f3('Y', Y); f3('Z', Z); f4('V', VV); pose(S.rig, rig); };
    const free = x => S.toy && x.d[0] >= S.toy[0]; // not part of the rig: the head's turn leaves the carrot alone
    const place_ = ({ d, M, m, v }) => { const s = shapes[d[1]]; if (S.toy && rig) f4('E', free({ d }) ? [1, 0, 0, 0] : [S.rig.len, 0, S.rig.mid, 1]); gl.bindVertexArray((s.net ? s.net(v) : s).v); gl.uniformMatrix4fv(U.M, false, m); gl.uniformMatrix3fv(U.N, false, turned(m)); gl.uniform4f(U.G, ...s.g); gl.uniform1f(U.fat, s.line ? Math.max(0, 1.4 / (VV[3] * h * Math.hypot(m[0], m[1], m[2])) - s.line) : 0); // a line never gets thinner than about a pixel and a half, or it would break into dots

      const D = M.D; gl.uniform1i(U.dk, D ? D[0] : 0); if (D) { f4('D', [D[1] * .001, D[2], D[3], D[4]]); f4('D2', [D[5], D[6], D[7], D[8] * .1 + 1e-4]); }
      // The soft shape at this moment, the swelling under the pointer and the front of the colour wave
      if (s.soft) { gl.uniform4fv(U.B, solids(s.soft, v, even).flat()); const [x, y, on] = o.swell || [0, 0, 0], up = o.shift || [0, 0]; f4('sw', [V.x + x / VV[2] - up[0] * V.s, V.y - y / VV[3] - up[1] * V.s, 64, 7 * on * (1 - .6 * Math.sin(mood * 3.14159))]); }
      gl.uniform1i(U.bn, s.soft ? s.soft.length : 0); f4('fw', s.soft ? [...S.other.from, mood ? mood * S.other.far : -1e3] : [0, 0, 0, -2e3]); gl.uniform1f(U.rp, s.soft && mood ? 3.5 * Math.sin(mood * 3.14159) : 0);
      let cut = M.cut; if (M.run) { const [from, len, P] = M.run, q = s.at, e = k => { const p = q(k); return Math.atan2(p[1] + 190, p[0]) / 6.28318; }, a = e(from + tri(t, P)), b = e(from + tri(t, P) + len); cut = [0, -190, b, ((a - b) % 1 + 1) % 1]; } // a piece of the outline that runs around it
      f4('cut', cut ? [cut[0], cut[1], cut[2], 1 + cut[3]] : [0, 0, 0, 0]); };
    const show = ({ d, v }) => { let s = shapes[d[1]]; if (s.net) s = s.net(v); gl.drawElements(gl.TRIANGLES, s.count, s.big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0); };
    const frame = (f, w, h, y, c) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, y, w, h); gl.scissor(0, y, w, h); if (c) { gl.depthMask(true); gl.clearColor(...c); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); } };
    gl.enable(gl.SCISSOR_TEST); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    // 0. What the light sees, only where the scene casts shadows
    let lamp = null; if (S.shadow) { R.sun(); const z = sun.p.map(v => v / L), x = unit(cross([0, 1, 0], z)), y = cross(z, x), c = [0, 1, 2].map(i => X[i] * V.x + Y[i] * V.y + Z[i] * V.z), at = a => a.reduce((s, v, i) => s + v * c[i], 0), s = 1 / (V.s * 1.5); lamp = { x, y, v: [at(x), at(y), s, 2e-4] };
      use(P.shape); f3('X', x); f3('Y', y); f3('Z', z); f4('V', [at(x), at(y), s, s]); pose(S.rig, rig); frame(R.fl, 1024, 1024, 0, [0, 0, 0, 1]); list.forEach(x => { if (!(x.M.c?.[3] < 1)) { place_(x); show(x); } }); }
    // 1. Direction and depth of every surface, then the soft shade between them
    if (S.ao) {
      use(P.shape); camera(); frame(R.fn, R.w, R.h, 0, [0, 0, 0, 1]); list.forEach(x => { if (x.M.line) return; place_(x); show(x); });
      gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(empty);
      use(P.ao); frame(R.fa, R.w, R.h, 0); bind(0, R.n); bind(1, R.d); gl.uniform1i(U.tN, 0); gl.uniform1i(U.tD, 1); f4('V', VV); f4('q', [R.w, R.h, ...S.ao]); gl.drawArrays(gl.TRIANGLES, 0, 3);
      use(P.blur); bind(2, R.n); gl.uniform1i(U.tN, 0); gl.uniform1i(U.tD, 1); gl.uniform1i(U.tM, 2); f4('V', VV); f4('q', [R.w, R.h, 0, 0]); [[0, 0], [2, 0], [0, 2]].forEach((d, i) => { frame(i & 1 ? R.fa : R.fs, R.w, R.h, 0); bind(0, i & 1 ? R.s : R.a); gl.uniform2i(U.dir, ...d); gl.drawArrays(gl.TRIANGLES, 0, 3); }); gl.enable(gl.DEPTH_TEST);
    }
    const bg = S.bg || [0, 0, 0], paint = (list, w, h, y) => {
      use(P.main); camera(); gl.enable(gl.BLEND); f3('ld', sun.p.map(v => v / L)); f4('li', [sun.i, sky.i, sky.c[0], sky.g[0]]); gl.uniform1i(U.tA, 0); gl.uniform1i(U.tG, 1); gl.uniform1i(U.tD, 2); gl.uniform1i(U.tS, 3); gl.uniform1i(U.tZ, 4); if (S.ao) bind(4, R.d); if (lamp) { bind(3, R.l); f3('LX', lamp.x); f3('LY', lamp.y); } f4('LV', lamp ? lamp.v : [0, 0, 0, 0]); f4('px', [w, h, S.ao ? y : -2, R.h]);
      let was = null;
      for (const x of list) {
        const { M, m, v } = x; place_(x); if ((S.field || S.outside) && was === M && !M.x) { show(x); continue; } was = M; // same material as the one before: only its place is new
        let g = M.g; if (g && o.flow) g = { ...g, n: g.n + o.flow * (g.f - g.n), f: g.f + o.flow * (g.f - g.n) }; if (g && g.t) g = { ...g, o: mix(g.o, g.t.o, v), n: mix(g.n, g.t.n, v), f: mix(g.f, g.t.f, v), s: mix(g.s, g.t.s, v), c: mix(g.c, g.t.c, v) };
        f4('base', M.c || [0, 0, 0, M.g || M.t ? 0 : 1]); ramp('g', g || NONE); ramp('a', M.gk || M.fk || M.ek || NONE); ramp('b', M.L ? M.L.g : M.tk || M.gk && M.fk || NONE); ramp('e', M.cm || NONE);
        gl.uniform4i(U.on, g ? 1 : 0, M.gk ? M.fk && !M.L && !M.tk ? 3 : 2 : M.fk ? 1 : 0, M.f ? 1 + M.fm : 0, M.cm ? 1 : 0);
        const pad = a => [0, 1, 2, 3].map(i => a[Math.min(i, a.length - 1)] + (i >= a.length ? .001 * i : 0));
        if (M.t) { f3('to', M.t.o); f4('tc', pad(M.t.c)); f4('ts', pad(M.t.s)); f4('tn', [M.t.a, M.t.z || 1, M.t.w, M.late ? M.tk ? 5 : 4 : 1]); } else f4('tn', [0, 1, 0, 0]);
        if (M.t2) { f3('uo', M.t2.o); f4('uc', pad(M.t2.c)); f4('us', pad(M.t2.s)); f4('un', [0, 1, M.t2.w, M.t2.k]); } else f4('un', [0, 1, 0, 0]);
        f4('l', M.l || [0, 0, 0, 1]); f3('sp', M.sp || [0, 0, 0]); f4('f', M.f ? M.f.slice(0, 4) : [0, 0, 0, 0]); f4('fk', M.f ? M.f.slice(4, 8) : [0, 0, 1, 1]);
        f4('f2', M.f2 ? M.f2.slice(0, 4) : [0, 0, 0, 0]); f4('k2', M.f2 ? M.f2.slice(4, 8) : [0, 0, 1, 1]);
        f3('ed', [...(M.e || [0, 0]), M.ek ? 1 : 0]); gl.uniform1f(U.op, M.op ?? 1); f3('rg', M.rg || [0, 0, 0]);
        f4('gx', M.x || [0, 1, 0, 0]); f3('gs', [0, 4, 8].map(i => Math.hypot(m[i], m[i + 1], m[i + 2]))); f4('rb', M.rb ? [M.rb[0], 0, 0, M.rb[1]] : [0, 0, 0, 0]); f3('ro', M.rb ? M.rb.slice(2) : [0, 0, 0]);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); if (shapes[x.d[1]].one || M.x?.[3] < 3 || S.outside) gl.enable(gl.CULL_FACE); else gl.disable(gl.CULL_FACE);
        show(x);
      }
      gl.disable(gl.CULL_FACE); gl.depthMask(true);
    };
    // 2. What the glass sees behind it, with smaller and smaller copies for the blur
    const pane = list.some(x => x.M.x); if (pane) R.glass(); bind(0, R.s);
    if (pane) { bind(1, null); bind(2, null); frame(R.fg, R.w, R.h, 0, [...bg, 1]); paint(list.filter(x => !x.M.x && !x.M.line && !free(x)), R.w, R.h, 0); bind(1, R.g); gl.generateMipmap(gl.TEXTURE_2D); bind(2, R.gd); }
    // 3. The picture itself
    const B = smooth(w, h); frame(B, w, h, 0, [...bg, 1]); paint(list, w, h, 0);
    const shrink = (from, to, w, h, W, H, f) => { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, from); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, to); gl.scissor(0, 0, W, H); gl.blitFramebuffer(0, 0, w, h, 0, 0, W, H, gl.COLOR_BUFFER_BIT, f); };
    shrink(B, R.ff, w, h, w, h, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(empty);
    // 4. A soft glow around the bright parts
    if (S.glow) { R.soft(); shrink(R.ff, R.fm, w, h, R.mw, R.mh, gl.LINEAR); bind(0, R.m); gl.generateMipmap(gl.TEXTURE_2D); use(P.glow); frame(R.fq, R.qw, R.qh, 0); gl.uniform1i(U.tN, 0); f4('q', [R.qw, R.qh, Math.max(0, Math.log2(h / 220) - 1), S.glow]); f4('V', [h / w, 0, 0, 0]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    use(P.last); frame(null, w, h, oy); bind(0, R.f); if (S.glow) bind(1, R.q); gl.uniform1i(U.tN, 0); gl.uniform1i(U.tD, 1); f4('q', [w, h, oy, S.glow ? 1 : 0]); gl.drawArrays(gl.TRIANGLES, 0, 3);
    return canvas;
  };
  // How each piece moves and reacts. No two do the same. P (seconds) comes from its own Spline scene.
  // s: { x, y } the pointer, -1 to 1 and smoothed, over: 0 to 1 while the pointer is on it, tap: seconds since the last press
  // Bunny: where it looks and how the ears curl. Start second, turn right, down, tilt, then sideways and forward curl of the left and the right ear
  // It rests in the pose of the scene, turned a little towards the carrot. The carrot floats on its left, so the left ear never flops that way
  const LOOK = [[0, -.279, -.046, -.167, 0, 0, 0, 0], [.8, .62, .04, -.1, -.1, .1, -.6, .35], [2.7, -.62, -.02, -.04, .05, .5, .1, -.05], [4.7, -.32, -.3, -.06, -.05, -.5, -.1, -.45], [6.3, .45, .26, -.1, -.1, .3, -.95, .55], [8.4, .05, .06, .06, -.05, 1.25, -.1, .1], [10.4, -.279, -.046, -.167, 0, 0, 0, 0]], LOOP = 12;
  const look = t => { t = (t % LOOP + LOOP) % LOOP; let i = LOOK.length - 1; while (LOOK[i][0] > t) i--; const f = Math.min(1, (t - LOOK[i][0]) / .6); return mix(LOOK[(i || LOOK.length) - 1], LOOK[i], f * f * f * (f * (f * 6 - 15) + 10)); };
  const CURL = [.04, .08, .16, .22, .22, .17, .11], STEP = 1 / 120; // how much of the curl each bone takes, foot to tip
  // Every bone chases the one below it on a spring, so a turn of the head travels up the ears and they swing a little past
  const bunny = (t, s) => {
    const aim = z => { const g = look(z), on = s.over || 0, hit = s.tap - (t - z), nod = hit > 0 && hit < .4 ? .2 * Math.sin(hit / .4 * 3.14159) : 0; return [mix(g[1], s.x * .62, on), mix(g[2], s.y * .34, on) + (s.touch ? s.y * .2 : 0) + nod, mix(g[3], -s.x * .1, on), ...g.slice(4).map(v => v * (1 - on * .5))]; };
    let r = s.rig; if (!r || t < r.t || t - r.t > .5) r = s.rig = { t: Math.max(0, t - 3), a: [0, 1].map(() => CURL.map(() => [0, 0, 0, 0])) };
    for (; r.t + STEP <= t; r.t += STEP) {
      const g = aim(r.t), base = [g[2] - .8 * g[0], g[1]]; // the turn also drags the ears sideways
      r.a.forEach((ear, e) => { let below = base; ear.forEach((b, i) => { const w = (24 - i * 1.3) * (e ? .92 : 1); for (let k = 0; k < 2; k++) { const to = below[k] + CURL[i] * (g[3 + e * 2 + k] + .05 * Math.sin(r.t * 1.7 + e * 2 + k) * Math.min(1, r.t)); b[2 + k] += (w * w * (to - b[k]) - 1.24 * w * b[2 + k]) * STEP; b[k] += b[2 + k] * STEP; } below = b; }); });
    }
    const g = aim(t), n = look(t + .13), h = look(t), base = [g[2] - .8 * g[0], g[1]], ears = r.a.map(ear => ear.map(b => [b[0] - base[0], b[1] - base[1]]));
    ears[0].forEach((l, i) => { const x = ears[1][i], d = (x[0] - l[0] - .05) / 2; if (d > 0) { l[0] += d; x[0] -= d; } }); // the ears never cross
    const lead = k => Math.max(-.12, Math.min(.12, (n[k] - h[k]) * .5)) * (1 - (s.over || 0));
    return { head: g.slice(0, 3), eyes: [lead(1), lead(2)], ears };
  };
  // The carrot next to the bunny bobs through its ring and turns slowly; the ring rocks a little. A press: the carrot hops, and both spin once around the carrot's axis, the ring flat like a hoop and lifted clear of the head. More presses add turns
  const toy = (t, s) => { const w = s.whirl = s.whirl || { t, a: 0, v: 0, n: s.press || 0 }, d = Math.max(0, Math.min(.1, t - w.t)), hop = Math.sin(Math.min(1, s.tap / 1.5) * 3.14159), bob = Math.sin(t * 1.1) * 26;
    w.a -= ((s.press || 0) - w.n) * 6.283185; w.n = s.press || 0; w.t = t; const k = 3.4, c = w.v + k * w.a, f = Math.exp(-k * d); w.v = (w.v - k * c * d) * f; w.a = (w.a + c * d) * f; // eases to the end of the last turn
    return [[place([0, 0, 0], [Math.sin(t * .7) * .07, t * .3 + w.a, Math.sin(t * .9) * .06], [1, 1, 1]), bob + hop * 80], [place([0, 0, 0], [Math.sin(t * .8) * .14, (Math.cos(t * .57) - 1) * .08, 0], [1, 1, 1]), bob * .3 + hop * 120, w.a]]; };
  const REACT = {
    planet: () => ({}),                       // still in Spline: here the ring and the orbits only sway around that pose
    links: () => ({}),                        // the links swing, a marker runs around the outline
    donuts: () => ({}),                       // the rings stack up tight and open again
    petals: () => ({}),                       // the circle blooms
    capsule: () => ({}),                      // two pistons push in and out, colours roll through them
    knot: () => ({}),                         // a full turn and back, colours swap
    balls: (t, s) => ({ shift: [s.x * .12, -s.y * .12] }), // follows the pointer, the rings lag behind
    // looks around, blinks as it turns, the ears bend and follow. Pointer: it looks at it. Press: it blinks and ducks
    bunny: (t, s) => { const b = x => x < 0 ? 0 : x < .1 ? x / .1 : x < .32 ? 1 - (x - .1) / .22 : 0, k = Math.max(b(s.tap), ...[.85, 4.75, 8.45, 11].map(z => b(t % LOOP - z))); return { blink: k * .9, flow: .06 * Math.sin(t * .8), rig: bunny(t, s), toy: toy(t, s) }; },
    carrots: (t, s) => ({ field: s }),        // a field of them floats by, each one turning. The one under the pointer grows a little in place, a press spins them
    // its bodies melt into each other as in the scene. Pointer: the skin swells under it and the blob drifts up and down after it (the scene's own reaction).
    // Press: a wave of the other scene's colours runs through it from the small hole, the next press takes it back
    blob: (t, s) => { const m = s.mood = s.mood || { t, k: 0, to: 0, n: s.press || 0 }, d = Math.max(0, Math.min(.1, t - m.t)) / 2.2; if (m.n !== (s.press || 0)) { m.n = s.press; m.to = 1 - m.to; } m.t = t; m.k = m.to ? Math.min(1, m.k + d) : Math.max(0, m.k - d); return { mood: m.k, swell: [s.x, s.y, s.over], shift: [0, -s.y * .07] }; },
    ring: (t, s) => ({ turn: [s.x * .32, s.y * .22] }), // moving slits run around it; it turns to the pointer
  };
  const start = () => {
    const boxes = [...document.querySelectorAll('[data-gradient]')];
    if (!boxes.length || window.folioReducedMotion === true || !window.WebGL2RenderingContext) return; // the stills stay
    const touch = matchMedia('(hover: none)').matches, phone = matchMedia('(max-width: 768px)').matches, mouse = { x: 0, y: 0, seen: false };
    const track = (x, y) => { mouse.x = x; mouse.y = y; mouse.seen = true; mouse.t = performance.now(); };
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') track(e.clientX, e.clientY); }, { passive: true });
    ['touchstart', 'touchmove'].forEach(n => addEventListener(n, e => track(e.touches[0].clientX, e.touches[0].clientY), { passive: true }));
    ['touchend', 'touchcancel'].forEach(n => addEventListener(n, () => { mouse.seen = false; }, { passive: true }));
    document.documentElement.addEventListener('pointerleave', () => { mouse.seen = false; });
    // Copies of a slide share one state, so swapping them never shows
    const state = {}, items = boxes.map(box => { const name = box.dataset.gradient; return { box, name, zoom: +(phone && box.dataset.zoomPhone || box.dataset.zoom) || 1, part: box.classList.contains('piece-tile') ? .34 : 1, s: state[name] = state[name] || { x: 0, y: 0, over: 0, tap: 9, touch, t: 0 }, seen: 0 }; });
    const under = e => items.find(i => i.seen && i.box.contains(e.target.closest?.('[data-gradient]') || null)) || items.find(i => { const r = i.box.getBoundingClientRect(); return i.seen > .5 && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; });
    let down = [0, 0]; addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; const it = under(e); if (it) it.s.tap = 0; }, { passive: true });
    addEventListener('click', e => { if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 10) return; const it = under(e); if (it) { it.s.press = (it.s.press || 0) + 1; it.s.tap = 0; } }); // a real press, not the start of a swipe
    const ratio = Math.min(devicePixelRatio || 1, phone ? 2 : 1.5);
    let loading, ready = false, frame = 0, last = 0; const warmed = new Set();
    // The published file is packed (gzip, scripts/page-weight.js), the one in the local preview isn't. Low priority: the stills on screen go first
    const unpack = data => { const [a, b] = new Uint8Array(data, 0, 2); return a === 0x1f && b === 0x8b ? new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : data; };
    const load = () => loading || (loading = fetch(boxes[0].dataset.gradientFile, { priority: 'low' }).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(unpack).then(setup).catch(() => false).then(ok => { ready = ok; if (ok) ready_(); return ok; }));
    // Every piece draws a few times at a tiny size first, one new shader at a time, so its real first picture is quick. Pieces on screen go first
    const ready_ = async () => {
      const names = [...new Set(items.map(i => i.name))], shown = n => items.some(i => i.seen > .02 && i.name === n); onScreen = () => items.some(i => i.seen > .02 && !warmed.has(i.name));
      while (names.length) { const n = names.splice(Math.max(0, names.findIndex(shown)), 1)[0]; if (calm.warm) await calm.warm(gl, () => draw(n, 0, 64, 64, REACT[n](0, { x: 0, y: 0, over: 0, tap: 9, t: 0 })), () => shown(n)); if (gl.isContextLost()) return; warmed.add(n); sync(); }
    };
    const paint = (it, w, h) => {
      const { name, s } = it;
      if (!it.c) {
        it.c = document.createElement('canvas'); it.c.setAttribute('aria-hidden', 'true'); it.c.className = 'gradient-live'; it.q = it.c.getContext('2d', { alpha: false, colorSpace: 'display-p3' }); it.box.append(it.c);
        if (s.shown) it.c.classList.add('is-on'); else requestAnimationFrame(() => it.c.classList.add('is-on')); // a copy takes over at once, only the first one fades in
        s.shown = true;
      }
      if (it.c.width !== w || it.c.height !== h) { it.c.width = w; it.c.height = h; }
      it.q.drawImage(draw(name, s.t, w, h, { ...REACT[name](s.t, s), zoom: it.zoom }), 0, 0, w, h, 0, 0, w, h);
      if (it.off) { it.off = false; it.c.classList.add('is-on'); } // back after a pause: fades in over the still again
    };
    // The slider just swapped a copy for the real slide (main.js): draw the same moment there right away
    addEventListener('folio:slide-loop', () => { if (ready && !gl.isContextLost()) items.forEach(it => { const r = it.box.getBoundingClientRect(); if (it.s.shown && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight) { it.seen = Math.max(it.seen, .03); paint(it, Math.round(r.width * ratio), Math.round(r.height * ratio)); } }); });
    // How often to draw: 30 pictures a second while a piece just drifts, 60 while someone plays with it, also on 120 Hz screens.
    // Tiles take turns, so no single moment has to draw all of them. Each piece keeps its own clock.
    let beat = 16.7;
    const busy = ({ s }) => (mouse.seen && s.over > .02 && performance.now() - mouse.t < 1200) || (s.over > .03 && s.over < .97) || s.tap < 2.6;
    let credit = 0;
    const turns = (live, now) => {
      const gap = i => busy(i) ? 16.7 : i.seen < .35 ? 66.6 : 33.3; // a slide that only peeks in gets 15
      credit = Math.min(1.4, credit + live.reduce((a, i) => a + i.part * Math.min(1, beat / gap(i)), 0) * 1.15); // unused turns carry over
      return live.filter(i => now - (i.at || 0) >= gap(i) - 4).sort((a, b) => (a.at || 0) - (b.at || 0)).filter(i => credit > 0 && (credit -= i.part, true));
    };
    const tick = now => {
      frame = requestAnimationFrame(tick);
      if (gl.isContextLost()) return;
      if (calm.fast?.()) { last = now; return; } // racing past: hold still, scrolling goes first
      const step = now - (last || now); last = now; if (step > 0 && step < 100) beat += (step - beat) * .1;
      let room = 3.4; // about three full slides per frame; a tile in the grid counts as a third
      const live = items.filter(i => i.seen > .02 && warmed.has(i.name)).sort((a, b) => b.seen - a.seen).filter(i => (room -= i.part) >= 0), lead = {}; live.forEach(i => { lead[i.name] = lead[i.name] || i; });
      for (const it of turns(live, now)) {
        const { box, name, s } = it, r = box.getBoundingClientRect(), w = Math.round(r.width * ratio), h = Math.round(r.height * ratio); if (!w || !h) continue;
        it.at = now;
        if (lead[name] === it) { // the most visible copy steers
          const gone = now - (s.at || now), dt = gone > 250 ? 0 : Math.min(.1, gone / 1e3); s.at = now; s.t += dt; s.tap += dt;
          const x = (mouse.x - r.left) / r.width * 2 - 1, y = (mouse.y - r.top) / r.height * 2 - 1, on = mouse.seen && Math.abs(x) <= 1 && Math.abs(y) <= 1, k = 1 - Math.exp(-dt * 4.5);
          const lean = touch ? Math.max(-1, Math.min(1, (r.top + r.height / 2) / innerHeight * 2 - 1)) * -.7 : 0; // phones: leans a little as it scrolls past
          s.x += ((on ? x : 0) - s.x) * k; s.y += ((on ? y : lean) - s.y) * k; s.over += ((on ? 1 : 0) - s.over) * k;
        }
        paint(it, w, h);
      }
    };
    const sync = () => { const on = ready && !document.hidden && items.some(i => i.seen > .02 && warmed.has(i.name)); if (on && !frame) frame = requestAnimationFrame(tick); if (!on) { cancelAnimationFrame(frame); frame = last = 0; } };
    const seen = new IntersectionObserver(list => { list.forEach(e => { items.find(i => i.box === e.target).seen = e.isIntersecting ? Math.max(.03, e.intersectionRatio) : 0; }); sync(); }, { threshold: [0, .1, .3, .5, .7, .9, 1] });
    const near = new IntersectionObserver(list => { if (list.some(e => e.isIntersecting)) { near.disconnect(); load(); } }, { rootMargin: '200% 0px' });
    boxes.forEach(b => { seen.observe(b); near.observe(b); }); calm.early?.(load);
    document.addEventListener('visibilitychange', sync);
    // Back button or low memory: the phone may clear the pictures or take the 3D drawing away.
    // The stills show at once (no black tiles); after a back step the pieces fade in again once drawn. A lost drawing keeps the stills until the next visit
    const rest = () => items.forEach(it => { if (!it.c) return; it.c.style.transition = 'none'; it.c.classList.remove('is-on'); it.c.offsetWidth; it.c.style.transition = ''; it.off = true; });
    canvas.addEventListener('webglcontextlost', () => { ready = false; sync(); rest(); });
    addEventListener('pageshow', e => { if (!e.persisted) return; rest(); items.forEach(it => { it.at = 0; }); sync(); });
  };
  window.folioGradients = { setup, draw, REACT }; // for checks and for making the stills
  const go = () => requestAnimationFrame(() => setTimeout(start, 60)); // after the sliders have made their copies, and once the first still is on screen: its 3D data comes after it
  if (document.readyState === 'complete') go(); else addEventListener('load', go);
})();
