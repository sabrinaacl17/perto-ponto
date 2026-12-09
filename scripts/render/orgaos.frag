precision highp float;
uniform vec2 uRes;
uniform vec4 uView;
uniform float uScene;
float smin(float a, float b, float k){ float h = clamp(0.5 + 0.5*(b-a)/k, 0.0, 1.0); return mix(b, a, h) - k*h*(1.0-h); }
float smax(float a, float b, float k){ return -smin(-a, -b, k); }
float sdEll(vec3 p, vec3 r){ float k0 = length(p/r); float k1 = length(p/(r*r)); return k0*(k0-1.0)/k1; }
float sdCap(vec3 p, vec3 a, vec3 b, float r){ vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }
float sdRC(vec3 p, vec3 a, vec3 b, float r1, float r2){ vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-mix(r1,r2,h); }
float sdTorus(vec3 p, vec2 t){ vec2 q = vec2(length(p.xz)-t.x, p.y); return length(q)-t.y; }
float sdRBox(vec3 p, vec3 b, float r){ vec3 q = abs(p) - b + r; return length(max(q,0.0)) + min(max(q.x,max(q.y,q.z)),0.0) - r; }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
int S;
// ---------------------------------------------------------------- órgãos (cada um cabe em ~[-0.45,0.45])
float heart(vec3 p){
  vec3 q = p; q.xy = rot(0.5)*q.xy;
  float d = sdEll(q - vec3(0.0, -0.06, 0.0), vec3(0.2, 0.26, 0.19)); // ventrículos
  d = smin(d, sdEll(p - vec3(-0.13, 0.06, 0.02), vec3(0.12, 0.13, 0.13)), 0.08); // átrio direito
  d = smin(d, sdEll(p - vec3(0.12, 0.1, -0.04), vec3(0.1, 0.09, 0.1)), 0.06); // átrio esquerdo
  // aorta: subida + arco + ramos
  d = smin(d, sdCap(p, vec3(0.0, 0.1, 0.0), vec3(0.0, 0.3, 0.0), 0.06), 0.04);
  vec3 a = p - vec3(0.07, 0.3, 0.0); a.xy = rot(1.5708)*a.xy;
  float arch = sdTorus(a.xzy, vec2(0.07, 0.048)); arch = max(arch, -(p.y - 0.3));
  d = smin(d, arch, 0.02);
  d = smin(d, sdCap(p, vec3(0.14, 0.3, 0.0), vec3(0.15, 0.08, -0.03), 0.045), 0.03);
  d = smin(d, sdCap(p, vec3(0.03, 0.36, 0.0), vec3(0.02, 0.45, 0.0), 0.018), 0.01);
  d = smin(d, sdCap(p, vec3(0.08, 0.37, 0.0), vec3(0.09, 0.46, 0.0), 0.018), 0.01);
  d = smin(d, sdCap(p, vec3(0.13, 0.35, 0.0), vec3(0.16, 0.44, 0.0), 0.016), 0.01);
  // tronco pulmonar e veia cava
  d = smin(d, sdCap(p, vec3(0.04, 0.12, 0.1), vec3(0.1, 0.26, 0.06), 0.045), 0.03);
  d = smin(d, sdCap(p, vec3(-0.15, 0.1, 0.0), vec3(-0.15, 0.38, -0.02), 0.042), 0.03);
  // coronárias em relevo
  vec3 c = q - vec3(-0.02, -0.06, 0.0);
  float cor = abs(length(c.xz*vec2(1.0, 1.05)) - 0.19) - 0.006; cor = max(cor, abs(c.y + 0.02) - 0.15);
  d = smin(d, max(cor, sdEll(q - vec3(0.0, -0.06, 0.0), vec3(0.212, 0.272, 0.202))), 0.01);
  return d;
}
float lungs(vec3 p){
  vec3 q = vec3(abs(p.x), p.y, p.z);
  float l = sdEll(q - vec3(0.17, -0.02, 0.0), vec3(0.14, 0.3, 0.13));
  l = smax(l, -(q.x - 0.045), 0.03); // face medial
  if (p.x > 0.0) l = smax(l, -sdEll(q - vec3(0.02, -0.17, 0.1), vec3(0.07, 0.1, 0.08)), 0.04); // incisura cardíaca (lado esquerdo)
  float d = smin(sdCap(p, vec3(0.0, 0.2, 0.0), vec3(0.0, 0.42, 0.0), 0.035), sdCap(q, vec3(0.0, 0.2, 0.0), vec3(0.1, 0.12, 0.0), 0.026), 0.02);
  d = min(d, l);
  for (int i = 0; i < 6; i++) { float y = 0.37 - float(i)*0.035; d = smin(d, sdTorus((p - vec3(0.0, y, 0.0)), vec2(0.034, 0.006)), 0.005); }
  return d;
}
float kidneys(vec3 p){
  vec3 q = vec3(abs(p.x), p.y, p.z);
  vec3 k = q - vec3(0.2, 0.05, 0.0); k.xy = rot(-0.2)*k.xy;
  float d = sdEll(k, vec3(0.11, 0.2, 0.09));
  d = smax(d, -sdEll(k - vec3(-0.11, 0.0, 0.0), vec3(0.05, 0.07, 0.12)), 0.03); // hilo
  d = smin(d, sdEll(q - vec3(0.17, 0.26, 0.0), vec3(0.06, 0.035, 0.04)), 0.03); // adrenal
  d = smin(d, sdRC(q, vec3(0.12, 0.02, 0.02), vec3(0.06, -0.42, 0.03), 0.025, 0.014), 0.02); // ureter
  return d;
}
float liver(vec3 p){
  float d = sdEll(p - vec3(0.06, 0.02, 0.0), vec3(0.36, 0.2, 0.17));
  d = smax(d, (p.y - 0.25 + p.x*0.0), 0.08);
  d = smax(d, -(p.y + 0.25 - (p.x + 0.4)*0.55), 0.08); // borda inferior inclinada
  d = smin(d, sdEll(p - vec3(-0.26, 0.04, 0.0), vec3(0.14, 0.1, 0.1)), 0.08); // lobo esquerdo
  d = smax(d, -sdEll(p - vec3(-0.06, -0.24, 0.12), vec3(0.06, 0.1, 0.08)), 0.03);
  d = smin(d, sdEll(p - vec3(0.04, -0.17, 0.12), vec3(0.035, 0.07, 0.035)), 0.02); // vesícula
  return d;
}
float stomach(vec3 p){
  float d = sdCap(p, vec3(-0.02, 0.42, 0.0), vec3(-0.04, 0.18, 0.0), 0.04); // esôfago
  vec3 c[6];
  c[0] = vec3(-0.05, 0.16, 0.0); c[1] = vec3(0.02, 0.12, 0.0); c[2] = vec3(0.08, -0.02, 0.0); c[3] = vec3(0.06, -0.18, 0.0); c[4] = vec3(-0.08, -0.25, 0.0); c[5] = vec3(-0.22, -0.2, 0.0);
  float r[6]; r[0] = 0.08; r[1] = 0.15; r[2] = 0.16; r[3] = 0.13; r[4] = 0.09; r[5] = 0.06;
  for (int i = 0; i < 5; i++) d = smin(d, sdRC(p, c[i], c[i+1], r[i], r[i+1]), 0.05);
  d = smin(d, sdCap(p, c[5], vec3(-0.3, -0.06, 0.0), 0.045), 0.03); // duodeno
  return d;
}
float brain(vec3 p){
  float d = sdEll(p - vec3(0.0, 0.05, 0.0), vec3(0.36, 0.25, 0.3));
  d = smin(d, sdEll(p - vec3(-0.08, -0.13, 0.08), vec3(0.2, 0.1, 0.18)), 0.08); // lobo temporal
  float g = sin(p.x*48.0 + sin(p.y*30.0)*2.0)*sin(p.y*44.0 + sin(p.z*36.0)*2.0)*sin(p.z*40.0 + p.x*20.0);
  d += 0.008*g;
  d = smin(d, sdEll(p - vec3(0.24, -0.18, 0.0), vec3(0.13, 0.08, 0.14)), 0.05); // cerebelo
  d = smin(d, sdRC(p, vec3(0.12, -0.12, 0.0), vec3(0.16, -0.38, 0.0), 0.05, 0.035), 0.04); // tronco
  return d;
}
float thyroid(vec3 p){
  vec3 q = vec3(abs(p.x), p.y, p.z);
  float d = sdCap(p, vec3(0.0, -0.42, -0.05), vec3(0.0, 0.42, -0.05), 0.075); // traqueia
  for (int i = 0; i < 11; i++) { float y = -0.38 + float(i)*0.075; d = smin(d, sdTorus(p - vec3(0.0, y, -0.05), vec2(0.075, 0.012)), 0.01); }
  float t = sdEll(q - vec3(0.13, 0.0, 0.03), vec3(0.08, 0.18, 0.07));
  t = smin(t, sdEll(p - vec3(0.0, -0.08, 0.07), vec3(0.08, 0.04, 0.03)), 0.04); // istmo
  return min(d, t);
}
float bladder(vec3 p){
  vec3 q = vec3(abs(p.x), p.y, p.z);
  float d = sdEll(p - vec3(0.0, -0.05, 0.0), vec3(0.24, 0.21, 0.2));
  d = smin(d, sdEll(p - vec3(0.0, 0.1, 0.02), vec3(0.18, 0.1, 0.15)), 0.06);
  d = smin(d, sdRC(p, vec3(0.0, -0.22, 0.0), vec3(0.0, -0.42, 0.0), 0.05, 0.03), 0.04); // uretra
  d = smin(d, sdRC(q, vec3(0.16, 0.06, -0.05), vec3(0.3, 0.42, -0.05), 0.022, 0.018), 0.03); // ureteres
  return d;
}
float ribs(vec3 p){
  vec3 q = vec3(abs(p.x), p.y, p.z);
  float d = sdRBox(p - vec3(0.0, 0.05, 0.16), vec3(0.03, 0.22, 0.015), 0.012); // esterno
  d = min(d, sdCap(p, vec3(0.0, -0.42, -0.14), vec3(0.0, 0.4, -0.14), 0.03)); // coluna
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float y = 0.3 - fi*0.085;
    float w = 0.17 + 0.12*sin(min(fi + 1.5, 7.0)/7.0*3.1416);
    vec3 r = p - vec3(0.0, y, 0.0); r.yz = rot(0.35)*r.yz;
    float tor = sdTorus(vec3(r.x/w*0.2, r.y, r.z/0.17*0.2), vec2(0.2, 0.012));
    tor = max(tor, -(r.z + 0.13)*0.5 + 0.0*q.x);
    tor = max(tor, q.x < 0.03 ? 1.0 : -1.0);
    d = min(d, tor);
  }
  for (int i = 0; i < 2; i++) { float y = 0.35 - float(i)*0.06; d = min(d, sdCap(q, vec3(0.03, y + 0.06, 0.02), vec3(0.24, y + 0.1, 0.02), 0.016)); } // clavículas
  return d;
}
float skin(vec3 p){
  float wave = 0.018*sin(p.x*22.0)*cos(p.z*14.0);
  float d = sdRBox(p - vec3(0.0, -0.1, 0.0), vec3(0.38, 0.17, 0.2), 0.05);
  d = smax(d, p.y - 0.1 - wave, 0.02); // epiderme ondulada
  d = smax(d, -sdRBox(p - vec3(0.0, 0.0, 0.24), vec3(0.4, 0.006, 0.05), 0.004), 0.004); // divisão das camadas
  d = smax(d, -sdRBox(p - vec3(0.0, -0.14, 0.24), vec3(0.4, 0.006, 0.05), 0.004), 0.004);
  d = min(d, sdRC(p, vec3(-0.08, 0.0, 0.06), vec3(-0.02, 0.44, 0.03), 0.016, 0.008)); // pelos
  d = min(d, sdRC(p, vec3(0.14, 0.02, 0.02), vec3(0.2, 0.38, 0.0), 0.014, 0.007));
  d = min(d, sdRC(p, vec3(-0.24, 0.02, -0.04), vec3(-0.27, 0.3, -0.06), 0.012, 0.006));
  return d;
}
float knee(vec3 p){
  float d = sdRC(p, vec3(0.0, 0.45, 0.0), vec3(0.0, 0.08, 0.0), 0.07, 0.085); // fêmur
  d = smin(d, sdEll(p - vec3(-0.06, 0.03, 0.0), vec3(0.075, 0.07, 0.09)), 0.04);
  d = smin(d, sdEll(p - vec3(0.06, 0.03, 0.0), vec3(0.075, 0.07, 0.09)), 0.04);
  float t = sdEll(p - vec3(0.0, -0.08, 0.0), vec3(0.15, 0.05, 0.1)); // tíbia
  t = smin(t, sdRC(p, vec3(0.0, -0.1, 0.0), vec3(0.0, -0.45, 0.0), 0.08, 0.06), 0.05);
  float f = sdRC(p, vec3(0.13, -0.1, -0.03), vec3(0.13, -0.45, -0.03), 0.03, 0.025); // fíbula
  float pt = sdEll(p - vec3(0.0, 0.06, 0.12), vec3(0.05, 0.065, 0.03)); // patela
  return min(min(d, t), min(f, pt));
}
float hand(vec3 p){
  float d = 1e9;
  for (int i = 0; i < 4; i++) {
    float x = -0.12 + float(i)*0.08;
    float len = (i==1) ? 0.13 : (i==3 ? 0.1 : 0.12);
    vec3 b = vec3(x*0.9, 0.0, 0.0);
    d = min(d, sdRC(p, vec3(x*0.6, -0.3, 0.0), b, 0.022, 0.024)); // metacarpo
    d = min(d, length(p - b) - 0.03);
    d = min(d, sdRC(p, b, b + vec3(x*0.1, len, 0.0), 0.022, 0.018));
    vec3 c = b + vec3(x*0.1, len, 0.0); d = min(d, length(p - c) - 0.024);
    d = min(d, sdRC(p, c, c + vec3(x*0.06, len*0.75, 0.0), 0.017, 0.012));
  }
  d = min(d, sdRC(p, vec3(-0.12, -0.38, 0.0), vec3(-0.27, -0.12, 0.02), 0.026, 0.02)); // polegar
  d = min(d, length(p - vec3(-0.27, -0.12, 0.02)) - 0.028);
  d = min(d, sdRC(p, vec3(-0.27, -0.12, 0.02), vec3(-0.33, 0.0, 0.03), 0.02, 0.014));
  d = min(d, sdRBox(p - vec3(0.0, -0.4, 0.0), vec3(0.14, 0.06, 0.04), 0.03)); // carpo
  return d;
}
float scene(vec3 p){
  if (S == 0) return heart(p);
  if (S == 1) return lungs(p);
  if (S == 2) return kidneys(p);
  if (S == 3) return liver(p);
  if (S == 4) return stomach(p);
  if (S == 5) return brain(p);
  if (S == 6) return thyroid(p);
  if (S == 7) return bladder(p);
  if (S == 8) return ribs(p);
  if (S == 9) return skin(p);
  if (S == 10) return knee(p);
  return hand(p);
}
vec3 calcN(vec3 p){ vec2 e = vec2(0.0012, 0.0); return normalize(vec3(scene(p+e.xyy)-scene(p-e.xyy), scene(p+e.yxy)-scene(p-e.yxy), scene(p+e.yyx)-scene(p-e.yyx))); }
float ao(vec3 p, vec3 n){ float o = 0.0, s = 1.0; for (int i = 1; i <= 6; i++){ float h = 0.02*float(i); o += (h - scene(p + n*h))*s; s *= 0.7; } return clamp(1.0 - 2.4*o, 0.0, 1.0); }
void main(){
  S = int(uScene + 0.5);
  vec4 acc = vec4(0.0);
  for (int sx = 0; sx < 2; sx++) for (int sy = 0; sy < 2; sy++) {
    vec2 uv = (gl_FragCoord.xy + (vec2(float(sx), float(sy)) - 0.5)*0.5) / uRes;
    vec2 w = mix(uView.xy, uView.zw, uv);
    // leve rotação para dar volume (vista 3/4 suave)
    vec3 ro = vec3(w, 2.0); vec3 rd = vec3(0.0, 0.0, -1.0);
    mat2 ry = rot(-0.35); mat2 rx = rot(0.18);
    ro.xz = ry*ro.xz; rd.xz = ry*rd.xz; ro.yz = rx*ro.yz; rd.yz = rx*rd.yz;
    float t = 0.0; bool hit = false;
    for (int i = 0; i < 180; i++){ float h = scene(ro + rd*t); if (h < 0.0006){ hit = true; break; } t += h*0.8; if (t > 5.0) break; }
    if (!hit) continue;
    vec3 p = ro + rd*t; vec3 n = calcN(p);
    vec3 v = -rd;
    vec3 L1 = normalize(vec3(-0.5, 0.75, 0.6)); L1.xz = ry*L1.xz;
    vec3 L2 = normalize(vec3(0.8, 0.1, 0.4)); L2.xz = ry*L2.xz;
    float dif = max(dot(n, L1), 0.0), fil = max(dot(n, L2), 0.0), occ = ao(p, n);
    float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0);
    vec3 base = S == 0 ? vec3(0.86, 0.12, 0.12) : vec3(0.8, 0.84, 0.89);
    vec3 col = base*(0.3*(0.5+0.5*n.y)*occ + 0.75*dif + 0.2*fil*occ) + (S == 0 ? vec3(1.0, 0.5, 0.45) : vec3(0.92, 0.95, 1.0))*rim*0.3*occ;
    vec3 h = normalize(L1 + v); col += vec3(S == 0 ? 0.35 : 0.12)*pow(max(dot(n, h), 0.0), S == 0 ? 40.0 : 20.0);
    acc += vec4(col, 1.0);
  }
  if (acc.a > 0.0) acc.rgb /= acc.a;
  acc.a /= 4.0;
  gl_FragColor = vec4(pow(acc.rgb, vec3(1.0/1.1))*acc.a, acc.a);
}
