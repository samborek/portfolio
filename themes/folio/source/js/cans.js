// Three spinning cans drawn live in WebGL2: no video, no library.
// Shape and light are measured from the YesWeCan renderer (angled snapshot); the timing is the same 12 s loop as the old video.
// Source and bake scripts: HydrationProjects/portfolio-caps/live/cans.
(() => {
  if (window.folioCans || !window.folioLive3d) return; // live3d.js runs the slide
  window.folioCans = true;
  const G = {"label":[[0.03521,0.01025,0.99,-0.14,1.0],[0.03524,0.01046,1.0,-0.09,0.9981],[0.03545,0.01659,1.0,-0.02,0.9449],[0.03566,0.03193,1.0,-0.01,0.8117],[0.03569,0.10173,1.0,0.03,0.2056],[0.03528,0.10872,0.99,0.11,0.1448],[0.03512,0.10968,0.97,0.26,0.1363],[0.03499,0.11004,0.88,0.48,0.133],[0.03428,0.11099,0.79,0.62,0.1227],[0.03355,0.11186,0.74,0.67,0.1128],[0.0326,0.11284,0.71,0.71,0.101],[0.03181,0.11361,0.73,0.68,0.0915],[0.03094,0.11465,0.79,0.61,0.0797],[0.02961,0.11655,0.84,0.54,0.0595],[0.02888,0.11782,0.88,0.47,0.0468],[0.02864,0.11832,0.91,0.4,0.042],[0.02841,0.11887,0.94,0.34,0.0368],[0.02825,0.11938,0.97,0.26,0.0321],[0.02816,0.1198,0.99,0.17,0.0284],[0.02812,0.12012,1.0,0.04,0.0256],[0.02815,0.12104,1.0,-0.05,0.0176],[0.0282,0.12173,1.0,-0.05,0.0116],[0.02822,0.12231,1.0,-0.01,0.0066],[0.02822,0.12307,1.0,0.01,0.0]],"base":[[0.0,0.00643,0.0,-1.0],[0.01283,0.00518,-0.153,-0.988],[0.01611,0.00454,-0.226,-0.974],[0.01779,0.00402,-0.375,-0.927],[0.0192,0.00336,-0.455,-0.89],[0.02063,0.00257,-0.525,-0.851],[0.02142,0.00203,-0.602,-0.8],[0.02185,0.00167,-0.67,-0.743],[0.02223,0.00127,-0.777,-0.63],[0.02238,0.00108,-0.805,-0.594],[0.0226,0.00077,-0.777,-0.629],[0.0228,0.00055,-0.714,-0.7],[0.02314,0.00026,-0.56,-0.828],[0.02342,0.00011,-0.38,-0.925],[0.02389,1e-05,0.0,-1.0],[0.02452,0.00013,0.34,-0.94],[0.02492,0.00032,0.518,-0.855],[0.02528,0.00059,0.671,-0.741],[0.02557,0.0009,0.789,-0.615],[0.02573,0.00113,0.819,-0.574],[0.02596,0.00146,0.791,-0.611],[0.02625,0.0018,0.727,-0.687],[0.02674,0.00227,0.663,-0.749],[0.0274,0.00281,0.615,-0.788],[0.03068,0.00527,0.628,-0.778],[0.03238,0.00674,0.672,-0.741],[0.03362,0.00792,0.716,-0.698],[0.0342,0.00856,0.773,-0.634],[0.03459,0.00909,0.823,-0.568],[0.03492,0.00963,0.884,-0.467],[0.03521,0.01025,0.941,-0.339]],"V":[0.97483,0.15971,-0.15555,-0.19245,0.95506,-0.22545,0.11255,0.24971,0.96176],"KK":53.6121,"P0":[-0.22908,0.35087,-21.1],"PC":[-0.00202,0.07123,-0.00149],"FL":1277.71,"max":{"W":1.41933,"K":0.3095,"M":0.46838},"light":"data:image/webp;base64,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"}; // outlines [radius, height, normal out, normal up, label v], camera, light maps
  const AT = [420, 960, 1500], CAN = 770 / 893, HOP = 92; // where the cans stand in a 1920 x 1080 frame
  // Square slides (phones): all three, smaller and stepping down. x, y from the middle, before the size is applied
  const SQUARE = { size: .72, at: [[-450, -190], [0, 0], [450, 190]] };
  const TURN = 120, LOOP = 720, DISSOLVE = 8; // frames at 60 per second: one label, all six, half the label change
  const TILT = .24, DEPTH = 2400; // how far the scene turns with the pointer (radians), and how strong the perspective is
  const SKY = [[112, 205, 255, 36, 138, 255], [206, 182, 255, 146, 108, 250], [255, 132, 120, 250, 70, 86], [255, 226, 74, 255, 190, 10], [120, 238, 232, 20, 184, 205], [58, 120, 255, 16, 58, 232]];

  const VS = `#version 300 es
in vec3 p,n;in vec3 t;uniform mat3 R;uniform vec4 X;uniform vec2 F;out vec3 N,T,L;
void main(){vec3 q=R*(p-vec3(${G.PC}))*${G.KK}+vec3(${G.P0});N=R*n;T=R*vec3(p.z,0,-p.x);L=t;
vec2 a=vec2(270,300)+${G.FL}*vec2(q.x,-q.y)/-q.z;vec2 g=X.xy+(a-vec2(260,297))*X.z;float w=-q.z/21.;
gl_Position=vec4((g-vec2(960,540))*F*vec2(1,-1)*w,(-q.z-21.)*.12*w,w);}`;
  const FS = `#version 300 es
precision highp float;in vec3 N,T,L;uniform sampler2D A,B,C,D;uniform vec3 Y;out vec4 c;
vec3 light(vec3 n){vec3 s=texture(C,n.xy*vec2(.49,-.49)+.5).rgb;return s*s*vec3(${[G.max.W, G.max.K, G.max.M].map(v => v.toFixed(4))});}
vec3 label(vec2 u){if(Y.y<.0025)return mix(texture(B,u).rgb,texture(A,u).rgb,Y.z);
vec3 s=vec3(0);for(int i=0;i<14;i++){vec2 v=u+vec2((float(i)+.5)/14.-.5,0)*Y.y;s+=mix(texture(B,v).rgb,texture(A,v).rgb,Y.z);}return s/14.;}
vec3 film(vec3 x){ // the renderer's film curve (ACES), then the same grade as the video
x=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);
x=clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*x,0.,1.);
x=mix(12.92*x,1.055*pow(x,vec3(1./2.4))-.055,step(.0031308,x));
x=pow(x,vec3(1./1.8));x=mix(x,x*x*(3.-2.*x),.25);return clamp(mix(vec3(dot(x,vec3(.299,.587,.114))),x,1.3),0.,1.);}
void main(){vec3 n=normalize(N),s;
if(L.z<.5){s=vec3(light(n).b);}
else{vec2 u=vec2(L.x-Y.x,L.y);vec4 d=texture(D,u);float w=d.b*(1.-smoothstep(.002,.03,Y.y));
vec2 f=(d.rg*255.-128.)/127.;vec3 t=normalize(T),m=normalize(t*f.x+cross(t,n)*f.y+n*sqrt(max(1.-dot(f,f),.02)));
float z=dot(f,f),y=dot(f,vec2(.6,.8));
vec3 a=label(u-f*w*(.35+z)*vec2(.016,.032)),l=light(n),r=light(m);l.g*=.82;
s=a*(l.r-l.g)/.91*(1.-.5*d.a*(1.-w)*(1.-smoothstep(.002,.02,Y.y)))+l.g;
vec3 q=a*mix(l.r,r.r,.5)*(1.+.75*y*smoothstep(.1,.7,z))*(1.-.8*smoothstep(.5,.95,z)*(1.-smoothstep(.1,.6,y)))+l.g*.6+r.g*.7*z+vec3(.9)*pow(max(dot(m,normalize(vec3(-.5,.55,.67))),0.),160.)+.35*pow(max(dot(m,normalize(vec3(.62,-.45,.62))),0.),60.);
s=mix(s,q,w);}
c=vec4(film(s),1);}`;
  const SKY_VS = `#version 300 es
out vec2 u;void main(){u=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;gl_Position=vec4(u,1,1);}`;
  const SKY_FS = `#version 300 es
precision highp float;in vec2 u;uniform vec2 F;uniform vec3 I,O;out vec4 c;
void main(){vec2 p=u/F*vec2(1,-1);float m=pow(min(1.,length(p/vec2(1280,840))),1.5),g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
c=vec4(mix(I,O,m)+(g-.5)/255.,1);}`;

  // The can: its outline turned around the axis. The rim and lid are simplified, they are seen from below.
  const SIDES = 128;
  const RIM = [[.0282, .1222], [.0286, .1224], [.029, .1228], [.02915, .1235], [.02915, .1246], [.029, .1251], [.0285, .1253], [.028, .1251], [.0277, .1242], [.0257, .1222], [.022, .1225], [0, .1225]];
  const mesh = () => {
    const P = [], I = [];
    const rim = RIM.map(([r, y], i) => { const a = RIM[Math.max(0, i - 1)], b = RIM[Math.min(RIM.length - 1, i + 1)], x = b[1] - a[1], z = a[0] - b[0], l = Math.hypot(x, z); return [r, y, x / l, z / l]; });
    [[G.base, 0], [G.label, 1], [rim, 0]].forEach(([line, kind]) => {
      const first = P.length / 9, n = line.length;
      for (let i = 0; i <= SIDES; i++) {
        const a = i / SIDES * Math.PI * 2, x = Math.cos(a), z = Math.sin(a);
        line.forEach(([r, y, o, up, v]) => P.push(Math.max(r, 1e-5) * x, y, Math.max(r, 1e-5) * z, o * x, up, o * z, .75 - i / SIDES, v || 0, kind));
      }
      for (let i = 0; i < SIDES; i++) for (let k = 0; k < n - 1; k++) { const a = first + i * n + k, b = a + n; I.push(a, a + 1, b, b, a + 1, b + 1); }
    });
    return [new Float32Array(P), new Uint16Array(I)];
  };

  // Water drops, painted into a map: which way the surface leans (r, g), drop (b), shadow (a)
  const drops = w => {
    const h = w / 2, map = new Uint8Array(w * h * 4), unit = w / (Math.PI * 2);
    for (let i = 0; i < map.length; i += 4) map[i] = map[i + 1] = 128;
    let seed = 7; const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const paint = (x, y, rx, ry, put) => {
      for (let j = Math.floor(y - ry); j <= y + ry; j++) if (j >= 0 && j < h) for (let i = Math.floor(x - rx); i <= x + rx; i++) {
        const a = (i + .5 - x) / rx, b = (j + .5 - y) / ry, d = (a * a + b * b) * (1 + .22 * Math.sin(2 * Math.atan2(b, a) + x) + .12 * Math.sin(3 * Math.atan2(b, a) + y));
        if (d < 1) put(((i % w + w) % w + j * w) * 4, a, b, d);
      }
    };
    const all = [];
    for (let i = 0; i < 5200; i++) {
      const u = random(), v = random(), big = i < 2600, clump = .5 + .25 * (Math.sin(u * 12.57 + v * 5) + Math.sin(u * 18.85 - v * 9 + 2));
      const keep = Math.max(0, (.854 - .708 * v - .29) / .71) * (big ? clump : clump * clump);
      const size = (big ? .01 + .03 * random() ** 1.4 : .004 + .006 * random()) * unit, a = .85 + .3 * random(), b = .85 + .3 * random(), twist = random() * .24;
      if (random() > keep) continue;
      const row = G.label.findIndex(p => p[4] <= v), narrow = .0357 / G.label[Math.max(0, row)][0];
      all.push([u * w, v * h, Math.max(size * a * narrow, .8), Math.max(size * b * .92, .8), twist]);
    }
    all.forEach(([x, y, rx, ry]) => paint(x + rx * .3, y + ry * .4, rx * 1.25, ry * 1.25, (p, a, b, d) => { map[p + 3] = Math.max(map[p + 3], 255 * (1 - d)); }));
    all.forEach(([x, y, rx, ry, twist]) => paint(x, y, rx, ry, (p, a, b, d) => {
      const bend = 1 + twist * Math.sin(a * 3 + b * 2), z = 1.7 * Math.sqrt(1 - d), l = Math.hypot(a, b, z) / bend;
      map[p] = 128 + 127 * Math.max(-1, Math.min(1, a / l)); map[p + 1] = 128 + 127 * Math.max(-1, Math.min(1, b / l)); map[p + 2] = 255 * Math.min(1, (1 - d) * Math.min(rx, ry) * .9);
    }));
    return map;
  };

  // 3x3 matrices, column by column
  const mul = (a, b) => b.map((_, i) => { const c = i - i % 3, r = i % 3; return a[r] * b[c] + a[3 + r] * b[c + 1] + a[6 + r] * b[c + 2]; });
  const rx = t => { const c = Math.cos(t), s = Math.sin(t); return [1, 0, 0, 0, c, s, 0, -s, c]; };
  const ry = t => { const c = Math.cos(t), s = Math.sin(t); return [c, 0, -s, 0, 1, 0, s, 0, c]; };
  const rz = t => { const c = Math.cos(t), s = Math.sin(t); return [c, s, 0, -s, c, 0, 0, 0, 1]; };
  const soft = u => u * u * (3 - 2 * u), clamp = u => Math.min(1, Math.max(0, u));

  let gl, sky, can, maps;
  const light = new Image(); light.src = G.light;
  const build = async (image, canvas) => {
    await light.decode();
    gl = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'low-power' });
    if (!gl) return null;
    const program = (vs, fs) => {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, code]) => {
        const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(p, s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error('cans: webgl shader', gl.getShaderInfoLog(s));
      });
      ['p', 'n', 't'].forEach((name, i) => gl.bindAttribLocation(p, i, name));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'cans: shader');
      const u = {};
      for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const { name } = gl.getActiveUniform(p, i); u[name] = gl.getUniformLocation(p, name); }
      return { p, u };
    };
    sky = program(SKY_VS, SKY_FS); can = program(VS, FS);
    const [P, I] = mesh();
    sky.vao = gl.createVertexArray(); can.vao = gl.createVertexArray(); can.count = I.length;
    gl.bindVertexArray(can.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, P, gl.STATIC_DRAW);
    [0, 12, 24].forEach((at, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, at); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
    const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
    const texture = (load, mips) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); load();
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, mips ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (mips) { gl.generateMipmap(gl.TEXTURE_2D); if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
      return t;
    };
    const w = image.width / 2, h = image.height / 3, cut = document.createElement('canvas'), pen = cut.getContext('2d');
    cut.width = w; cut.height = h;
    maps = {
      labels: SKY.map((_, i) => texture(() => { pen.drawImage(image, -(i % 2) * w, -(i >> 1) * h); gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, cut); }, true)),
      light: texture(() => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, light)),
      drops: texture(() => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, w / 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, drops(w)), true)
    };
    cut.width = cut.height = 0;
    gl.useProgram(can.p); ['A', 'B', 'C', 'D'].forEach((name, i) => gl.uniform1i(can.u[name], i));
    gl.enable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST);
    return gl;
  };
  const bind = (unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); };

  const draw = (time, pointer, w, h) => {
    const f = time * 60 % LOOP, s = Math.max(w / 1920, h / 1080), F = [2 * s / w, 2 * s / h]; // cover the box, like the still
    const ty = TILT * pointer.x, tx = TILT * .6 * pointer.y;
    gl.viewport(0, 0, w, h);
    // The background moves to the next colour while the middle can shows its back
    const k = Math.floor((f + 108) / TURN), fade = soft(clamp((f - 72 - TURN * (k - 1)) / 40 + .5)), from = SKY[(k + 5) % 6], to = SKY[k % 6];
    const color = from.map((v, i) => (v ** 2.2 * (1 - fade) + to[i] ** 2.2 * fade) ** (1 / 2.2) / 255);
    gl.depthMask(false); gl.useProgram(sky.p); gl.bindVertexArray(sky.vao); gl.disable(gl.DEPTH_TEST);
    gl.uniform2f(sky.u.F, ...F); gl.uniform3f(sky.u.I, ...color.slice(0, 3)); gl.uniform3f(sky.u.O, ...color.slice(3));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(can.p); gl.bindVertexArray(can.vao); gl.uniform2f(can.u.F, ...F);
    bind(2, maps.light); bind(3, maps.drops);
    const lean = mul(rx(tx), ry(ty)), square = w / s < 1200, size = square ? SQUARE.size : 1;
    AT.forEach((at, j) => {
      const t = (f + 60 + 228 * j) % LOOP, n = Math.floor(t / TURN), i = t % TURN, u = (i + .5) / TURN, side = n % 2 ? 1 : -1;
      const x = 2 * u - 1, m = Math.abs(x), yaw = Math.sign(x) * ((Math.PI - .3) * m ** 6.5 + .3 * m); // one quick turn, then a slow drift
      const roll = (13 + side * 14 * (Math.sin(Math.PI * u) + .14 * Math.sin(3 * Math.PI * u) + .07 * Math.sin(5 * Math.PI * u))) * Math.PI / 180;
      const pitch = 13 * Math.cos(Math.PI * u) ** 2 * Math.PI / 180, speed = (6.5 * (Math.PI - .3) * m ** 5.5 + .3) / 60;
      let other = n, mix = 1;
      if (i < DISSOLVE) { other = (n + 5) % 6; mix = .5 + i / (2 * DISSOLVE); } else if (i > TURN - DISSOLVE) { other = (n + 1) % 6; mix = .5 + (TURN - i) / (2 * DISSOLVE); }
      const [left, top] = square ? SQUARE.at[j] : [at - 960, 0], X = left * size, Y = (top + 24 - HOP * Math.cos(Math.PI * u) ** 4) * size, z = DEPTH / (DEPTH + X * Math.sin(ty) + Y * Math.sin(tx));
      bind(0, maps.labels[n]); bind(1, maps.labels[other]);
      gl.uniformMatrix3fv(can.u.R, false, mul(lean, mul(rz(-roll), mul(rx(pitch), G.V))));
      gl.uniform4f(can.u.X, 960 + X * z, 540 + Y * z, 2 * CAN * size * z, 0);
      gl.uniform3f(can.u.Y, yaw / (Math.PI * 2), speed * .6 / (Math.PI * 2), soft(mix));
      gl.drawElements(gl.TRIANGLES, can.count, gl.UNSIGNED_SHORT, 0);
    });
  };
  // A click brings the next flavours: how many seconds to rush to where the next turn begins
  const tap = time => { const at = time * 60 % TURN; return at > 42 && at < 102 ? 0 : (42 - at + TURN) % TURN / 60; };
  window.folioLive3d('cans', { build, draw, tap });
})();
