// Aura bayangan di belakang level: asap hitam dengan tepi menyala, digambar shader beresolusi rendah
// supaya ringan di HP. Berhenti sendiri saat tidak terlihat.
const TITIK = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const WARNA = `
precision highp float;
uniform vec2 u; uniform float t, kuat; uniform vec3 dalam, terang;
float acak(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
float riak(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(acak(i),acak(i+vec2(1,0)),f.x),mix(acak(i+vec2(0,1)),acak(i+vec2(1,1)),f.x),f.y); }
float lapis(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*riak(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
void main(){
  vec2 q=gl_FragCoord.xy/u; float x=(q.x-.5)*u.x/u.y, y=q.y;
  vec2 g=vec2(x*3.4,y*2.1-t*.34);
  float belok=lapis(g+vec2(0.,-t*.12));
  float asap=lapis(g+vec2(belok*1.7-.8,belok*.9));
  float lidah=1.-abs(2.*lapis(vec2(x*5.2+belok*1.4,y*1.7-t*.55))-1.);
  // tiang aura: lebar di bawah, meruncing dan terpecah di atas
  float tiang=1.-smoothstep(.06,.60-.24*y,abs(x)+(asap-.5)*.42*(.4+y));
  float tinggi=1.-smoothstep(.45,1.02,y+(asap-.5)*.55);
  float i=tiang*tinggi*kuat;
  float tepi=pow(clamp(lidah,0.,1.),7.)*i;
  vec3 c=dalam*i*(.30+asap*.95)+terang*tepi*.62;
  // inti bayangan yang gelap di tengah
  c*=1.-.5*exp(-pow(x*4.2,2.)-pow((y-.42)*2.6,2.));
  // bara kecil yang naik
  vec2 b=vec2(x*17.,y*15.-t*1.5); vec2 s=floor(b); float r=acak(s);
  float bara=smoothstep(.11,.0,length(fract(b)-.5-.3*vec2(sin(t+r*40.),0.)))*step(.955,r);
  c+=terang*bara*i*1.3;
  gl_FragColor=vec4(c,1.);
}`;
const PALET = {
  biru: { dalam: [0.03, 0.22, 0.86], terang: [0.42, 0.72, 1.0] },
  segel: { dalam: [0.34, 0.02, 0.05], terang: [0.85, 0.20, 0.24] },
  ungu: { dalam: [0.27, 0.05, 0.72], terang: [0.70, 0.46, 1.0] },
};
const diam = matchMedia('(prefers-reduced-motion: reduce)');

export class Aura {
  constructor(kanvas, kuat = 1) {
    this.k = kanvas;
    this.kuat = kuat;
    this.kini = structuredClone(PALET.biru);
    this.tuju = PALET.biru;
    this.waktu = 7;
    const g = this.g = kanvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!g) return;                       // tanpa WebGL tersisa gradasi dari CSS
    const buat = (jenis, isi) => { const s = g.createShader(jenis); g.shaderSource(s, isi); g.compileShader(s); return s; };
    const p = g.createProgram();
    g.attachShader(p, buat(g.VERTEX_SHADER, TITIK));
    g.attachShader(p, buat(g.FRAGMENT_SHADER, WARNA));
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) { console.error('aura', g.getProgramInfoLog(p)); this.g = null; kanvas.style.visibility = 'hidden'; return; }
    g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const titik = g.getAttribLocation(p, 'p');
    g.enableVertexAttribArray(titik);
    g.vertexAttribPointer(titik, 2, g.FLOAT, false, 0, 0);
    this.u = Object.fromEntries(['u', 't', 'kuat', 'dalam', 'terang'].map((n) => [n, g.getUniformLocation(p, n)]));
    this.terlihat = true;
    this.pantau = new IntersectionObserver(([e]) => { this.terlihat = e.isIntersecting; this.#atur(); });
    this.pantau.observe(kanvas);
    this.saatTampil = () => this.#atur();
    document.addEventListener('visibilitychange', this.saatTampil);
  }

  warna(nama, langsung = false) {
    this.tuju = PALET[nama];
    if (langsung || diam.matches) this.kini = structuredClone(this.tuju);
    if (diam.matches) this.#lukis();
  }
  main(ya) { this.jalan = ya; this.#atur(); }
  buang() {
    this.main(false);
    this.pantau?.disconnect();
    document.removeEventListener('visibilitychange', this.saatTampil);
    this.g?.getExtension('WEBGL_lose_context')?.loseContext();
  }

  #atur() {
    if (!this.g) return;
    cancelAnimationFrame(this.id);
    if (!this.jalan || !this.terlihat || document.hidden) return;
    if (diam.matches) return this.#lukis();
    let lalu = performance.now();
    const detak = (kini) => {
      this.id = requestAnimationFrame(detak);
      const beda = kini - lalu;
      if (beda < 30) return;              // sekitar 30 gambar per detik sudah halus untuk asap
      lalu = kini;
      this.waktu += Math.min(beda, 100) / 1000;
      for (const k of ['dalam', 'terang']) for (let i = 0; i < 3; i++) this.kini[k][i] += (this.tuju[k][i] - this.kini[k][i]) * 0.05;
      this.#lukis();
    };
    this.id = requestAnimationFrame(detak);
  }

  #lukis() {
    const { g, k, u } = this;
    if (!g || !k.clientWidth) return;
    const l = Math.min(300, Math.round(k.clientWidth * 0.6)), t = Math.round((l * k.clientHeight) / k.clientWidth);
    if (k.width !== l || k.height !== t) { k.width = l; k.height = t; g.viewport(0, 0, l, t); }
    g.uniform2f(u.u, l, t);
    g.uniform1f(u.t, this.waktu);
    g.uniform1f(u.kuat, this.kuat);
    g.uniform3fv(u.dalam, this.kini.dalam);
    g.uniform3fv(u.terang, this.kini.terang);
    g.drawArrays(g.TRIANGLES, 0, 3);
  }
}
