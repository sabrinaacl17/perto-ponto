precision highp float;
uniform vec2 uRes;
uniform vec4 uView; // x0, y0, x1, y1 (mundo)
// ---------------------------------------------------------------- primitivas
float smin(float a, float b, float k){ float h = clamp(0.5 + 0.5*(b-a)/k, 0.0, 1.0); return mix(b, a, h) - k*h*(1.0-h); }
float smax(float a, float b, float k){ return -smin(-a, -b, k); }
float sdEll(vec3 p, vec3 r){ float k0 = length(p/r); float k1 = length(p/(r*r)); return k0*(k0-1.0)/k1; }
float sdRC(vec3 p, vec3 a, vec3 b, float r1, float r2){
  vec3 ba = b - a; float l2 = dot(ba,ba); float rr = r1 - r2; float a2 = l2 - rr*rr; float il2 = 1.0/l2;
  vec3 pa = p - a; float y = dot(pa,ba); float z = y - l2; vec3 q = pa*l2 - ba*y; float x2 = dot(q,q);
  float y2 = y*y*l2; float z2 = z*z*l2; float k = sign(rr)*rr*rr*x2;
  if (sign(z)*a2*z2 > k) return sqrt(x2 + z2)*il2 - r2;
  if (sign(y)*a2*y2 < k) return sqrt(x2 + y2)*il2 - r1;
  return (sqrt(x2*a2*il2) + y*rr)*il2 - r1;
}
float sdCap(vec3 p, vec3 a, vec3 b, float r){ vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }
// ---------------------------------------------------------------- corpo
float body(vec3 p){
  vec3 q = vec3(abs(p.x), p.y, p.z); // simetria
  // cabeça
  float d = sdEll(p - vec3(0.0, 1.665, 0.0), vec3(0.083, 0.108, 0.098));
  d = smin(d, sdEll(p - vec3(0.0, 1.598, 0.022), vec3(0.064, 0.062, 0.072)), 0.04); // mandíbula
  d = smin(d, sdEll(p - vec3(0.0, 1.565, 0.05), vec3(0.03, 0.022, 0.03)), 0.02); // queixo
  d = smin(d, sdEll(p - vec3(0.0, 1.652, 0.093), vec3(0.012, 0.026, 0.02)), 0.012); // nariz
  d = smin(d, sdEll(q - vec3(0.082, 1.655, -0.005), vec3(0.012, 0.03, 0.02)), 0.01); // orelhas
  d = smin(d, sdEll(q - vec3(0.03, 1.704, 0.078), vec3(0.03, 0.012, 0.02)), 0.015); // sobrancelhas
  d = smax(d, -sdEll(q - vec3(0.031, 1.676, 0.097), vec3(0.02, 0.012, 0.014)), 0.012); // olhos
  d = smin(d, sdEll(q - vec3(0.031, 1.676, 0.084), vec3(0.012, 0.008, 0.01)), 0.004);
  d = smax(d, -sdEll(p - vec3(0.0, 1.605, 0.094), vec3(0.018, 0.0025, 0.008)), 0.008); // boca
  d = smin(d, sdEll(q - vec3(0.05, 1.625, 0.065), vec3(0.025, 0.02, 0.02)), 0.02); // maçãs
  // pescoço e trapézio
  d = smin(d, sdRC(p, vec3(0.0, 1.47, -0.01), vec3(0.0, 1.585, 0.0), 0.058, 0.05), 0.03);
  d = smin(d, sdEll(q - vec3(0.03, 1.52, 0.035), vec3(0.018, 0.06, 0.02)), 0.02); // esternocleidomastoideo
  d = smin(d, sdCap(q, vec3(0.03, 1.51, -0.025), vec3(0.165, 1.455, -0.02), 0.04), 0.05);
  // tronco
  float t = sdEll(p - vec3(0.0, 1.335, -0.005), vec3(0.168, 0.145, 0.1));
  t = smin(t, sdEll(p - vec3(0.0, 1.14, 0.0), vec3(0.128, 0.17, 0.085)), 0.06);
  t = smin(t, sdEll(p - vec3(0.0, 0.955, -0.004), vec3(0.138, 0.1, 0.09)), 0.07);
  t = smin(t, sdEll(q - vec3(0.105, 1.2, -0.005), vec3(0.05, 0.12, 0.072)), 0.05); // dorsais/oblíquos
  t = smin(t, sdEll(q - vec3(0.075, 1.36, 0.062), vec3(0.082, 0.056, 0.042)), 0.035); // peitorais
  // abdominais
  for (int i = 0; i < 3; i++) {
    float yy = 1.245 - float(i)*0.068;
    t = smin(t, sdEll(q - vec3(0.033, yy, 0.068), vec3(0.028, 0.027, 0.013)), 0.016);
  }
  t = smin(t, sdEll(p - vec3(0.0, 1.04, 0.066), vec3(0.045, 0.04, 0.016)), 0.02);
  t = smin(t, sdEll(q - vec3(0.09, 1.07, 0.05), vec3(0.035, 0.07, 0.03)), 0.03); // oblíquo externo
  t = smin(t, sdEll(q - vec3(0.1, 1.25, 0.05), vec3(0.022, 0.05, 0.02)), 0.02); // serrátil
  d = smin(d, t, 0.035);
  // ombros e braços
  float a = sdEll(q - vec3(0.198, 1.428, 0.0), vec3(0.062, 0.068, 0.062)); // deltoide
  a = smin(a, sdRC(q, vec3(0.205, 1.41, -0.005), vec3(0.24, 1.17, -0.012), 0.048, 0.036), 0.03);
  a = smin(a, sdEll(q - vec3(0.222, 1.3, 0.022), vec3(0.034, 0.075, 0.034)), 0.025); // bíceps
  a = smin(a, sdEll(q - vec3(0.226, 1.3, -0.03), vec3(0.034, 0.075, 0.03)), 0.025); // tríceps
  a = smin(a, sdRC(q, vec3(0.242, 1.165, -0.01), vec3(0.282, 0.925, 0.008), 0.039, 0.022), 0.025);
  a = smin(a, sdEll(q - vec3(0.256, 1.095, 0.005), vec3(0.043, 0.08, 0.036)), 0.03); // antebraço
  // mão aberta, palma para frente
  a = smin(a, sdEll(q - vec3(0.292, 0.872, 0.012), vec3(0.03, 0.05, 0.015)), 0.018);
  a = smin(a, sdCap(q, vec3(0.272, 0.895, 0.026), vec3(0.258, 0.85, 0.04), 0.0085), 0.012); // polegar
  a = smin(a, sdCap(q, vec3(0.258, 0.85, 0.04), vec3(0.256, 0.825, 0.046), 0.0075), 0.006);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float fx = 0.279 + fi*0.0102;
    float len = (i==1) ? 0.08 : (i==2 ? 0.074 : (i==0 ? 0.07 : 0.058));
    vec3 a0 = vec3(fx, 0.832, 0.014);
    vec3 a1 = vec3(fx + (fi - 1.0)*0.006, 0.832 - len, 0.02);
    a = smin(a, sdRC(q, a0, a1, 0.0072, 0.0058), 0.007);
  }
  d = smin(d, a, 0.03);
  // pernas
  float l0 = 0.0;
  float l = sdRC(q, vec3(0.08, 0.89, 0.0), vec3(0.09, 0.52, 0.008), 0.09, 0.044);
  l = smin(l, sdEll(q - vec3(0.098, 0.73, 0.04), vec3(0.074, 0.16, 0.064)), 0.045); // quadríceps
  l = smin(l, sdEll(q - vec3(0.125, 0.78, 0.0), vec3(0.045, 0.13, 0.055)), 0.035); // vasto lateral
  l = smin(l, sdEll(q - vec3(0.062, 0.62, 0.032), vec3(0.026, 0.05, 0.03)), 0.03); // vasto medial
  l = smin(l, sdEll(q - vec3(0.092, 0.5, 0.035), vec3(0.026, 0.028, 0.02)), 0.03); // joelho
  l = smin(l, sdRC(q, vec3(0.09, 0.5, 0.0), vec3(0.097, 0.085, -0.008), 0.04, 0.026), 0.06);
  l = smin(l, sdEll(q - vec3(0.098, 0.37, -0.022), vec3(0.054, 0.105, 0.05)), 0.045); // panturrilha
  l = smin(l, sdEll(q - vec3(0.085, 0.37, 0.02), vec3(0.022, 0.1, 0.02)), 0.02); // tibial
  // pé
  float f = sdEll(q - vec3(0.102, 0.035, 0.04), vec3(0.036, 0.034, 0.088));
  f = smin(f, sdEll(q - vec3(0.098, 0.075, -0.005), vec3(0.03, 0.04, 0.035)), 0.03);
  f = max(f, -p.y);
  l = smin(l, f, 0.03);
  d = smin(d, l, 0.045);
  return d;
}
vec3 calcN(vec3 p){ vec2 e = vec2(0.0007, 0.0); return normalize(vec3(body(p+e.xyy)-body(p-e.xyy), body(p+e.yxy)-body(p-e.yxy), body(p+e.yyx)-body(p-e.yyx))); }
float ao(vec3 p, vec3 n){ float o = 0.0, s = 1.0; for (int i = 1; i <= 6; i++){ float h = 0.012*float(i); o += (h - body(p + n*h))*s; s *= 0.7; } return clamp(1.0 - 3.2*o, 0.0, 1.0); }
float shadow(vec3 ro, vec3 rd){ float r = 1.0, t = 0.01; for (int i = 0; i < 48; i++){ float h = body(ro + rd*t); r = min(r, 10.0*h/t); t += clamp(h, 0.004, 0.06); if (h < 0.0005 || t > 1.5) break; } return clamp(r, 0.0, 1.0); }
void main(){
  vec4 acc = vec4(0.0);
  for (int sx = 0; sx < 2; sx++) for (int sy = 0; sy < 2; sy++) {
    vec2 uv = (gl_FragCoord.xy + (vec2(float(sx), float(sy)) - 0.5)*0.5) / uRes;
    vec2 w = mix(uView.xy, uView.zw, uv);
    vec3 ro = vec3(w, 2.0); vec3 rd = vec3(0.0, 0.0, -1.0);
    float t = 0.0; bool hit = false;
    for (int i = 0; i < 160; i++){ float h = body(ro + rd*t); if (h < 0.0004){ hit = true; break; } t += h; if (t > 4.0) break; }
    if (!hit) continue;
    vec3 p = ro + rd*t; vec3 n = calcN(p);
    vec3 L1 = normalize(vec3(-0.55, 0.7, 0.75)); vec3 L2 = normalize(vec3(0.7, 0.2, 0.5));
    float dif = max(dot(n, L1), 0.0) * mix(0.55, 1.0, shadow(p + n*0.002, L1));
    float fil = max(dot(n, L2), 0.0);
    float occ = ao(p, n);
    float rim = pow(1.0 - max(n.z, 0.0), 3.0);
    float sky = 0.5 + 0.5*n.y;
    vec3 base = vec3(0.62, 0.68, 0.76);
    vec3 col = base*(0.32*sky*occ + 0.78*dif + 0.22*fil*occ) + vec3(0.86, 0.9, 0.96)*rim*0.35*occ;
    vec3 h = normalize(L1 + vec3(0,0,1)); col += vec3(0.08)*pow(max(dot(n,h),0.0), 24.0);
    acc += vec4(col, 1.0);
  }
  if (acc.a > 0.0) acc.rgb /= acc.a;
  acc.a /= 4.0;
  gl_FragColor = vec4(pow(acc.rgb, vec3(1.0/1.1))*acc.a, acc.a);
}
