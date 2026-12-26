// The ink look: painted metal with smooth shade, soft cast shadows, worn edges, and steady ink lines.
// Two passes: the first draws paint, normals and piece numbers; the second draws the ink where those change.
import { WebGLRenderer, WebGLRenderTarget, DepthTexture, Scene, Mesh, BufferGeometry, Float32BufferAttribute, BufferAttribute, ShaderMaterial, GLSL3, OrthographicCamera, Camera, Vector2, Vector3, Matrix4, Color, NearestFilter, LinearFilter, ColorManagement, LinearSRGBColorSpace, NoBlending, DoubleSide, FrontSide } from 'three'
import { coats } from './paint.js'

ColorManagement.enabled = false
const LessEqualCompare = 515 // three.js's own number for it; the small bundle leaves the name out

/** What all paint shares. */
export const shared = {
  sun: { value: new Vector3(-.5, .92, .34).normalize() },
  sunMap: { value: null }, sunMat: { value: new Matrix4() }, sunOn: { value: 0 },
  time: { value: 0 },
}

const VERT = /* glsl */`
in vec3 inkN; in vec3 info;
out vec3 vN, vK, vP, vW; flat out vec2 vI; out float vHi;
void main() {
  mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
    m = modelMatrix * instanceMatrix;
  #endif
  vec4 w = m * vec4(position, 1.);
  vN = mat3(m) * normal; vK = mat3(viewMatrix) * (mat3(m) * inkN);
  vP = position; vW = w.xyz; vI = info.xy; vHi = info.z;
  gl_Position = projectionMatrix * viewMatrix * w;
}`
const NOISE = /* glsl */`
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
uniform highp sampler2DShadow sunMap; uniform mat4 sunMat; uniform float sunOn; uniform vec3 sun;
uniform float time;
/** 0 in the light, 1 in the shadow. soft: how wide the edge is, in points of the shadow picture. */
float shadowAt(vec3 w, vec3 n, float soft) {
  if (sunOn < .5) return 0.;
  vec4 s = sunMat * vec4(w + n * .15, 1.); vec3 p = s.xyz / s.w * .5 + .5; p.z -= .0022 + soft * .0004;
  if (p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1.) return 0.;
  float t = soft / 1536., k = 0.;
  // a few looks around first: most places are all light or all shadow
  k = texture(sunMap, p) + texture(sunMap, p + vec3(t, 0., 0.) * 2.) + texture(sunMap, p - vec3(t, 0., 0.) * 2.) + texture(sunMap, p + vec3(0., t, 0.) * 2.) + texture(sunMap, p - vec3(0., t, 0.) * 2.)
    + texture(sunMap, p + vec3(t, t, 0.) * 1.4) + texture(sunMap, p + vec3(-t, t, 0.) * 1.4) + texture(sunMap, p + vec3(t, -t, 0.) * 1.4) + texture(sunMap, p + vec3(-t, -t, 0.) * 1.4);
  if (k < .01) return 1.;
  if (k > 8.99) return 0.;
  k = 0.; float all = 0.;
  for (int i = -3; i <= 3; i++) for (int j = -3; j <= 3; j++) { float q = exp(-float(i * i + j * j) * .16); k += q * texture(sunMap, vec3(p.xy + vec2(i, j) * t * .72, p.z)); all += q; }
  return 1. - k / all;
}`
const FRAG = /* glsl */`
precision highp float;
${NOISE}
uniform vec3 lit[10], shade[10], light[10];
uniform float tint, tag, flash;
uniform vec3 tintC;
in vec3 vN, vK, vP, vW; flat in vec2 vI; in float vHi;
layout(location = 0) out vec4 outC; layout(location = 1) out vec4 outK;
void main() {
  vec3 n = normalize(vN), k = normalize(vK);
  int s = int(vI.x + .5);
  float l = dot(n, sun), sh = shadowAt(vW, n, 1.6);
  // how dark: 0 is lit, 1 is full shade
  float d = clamp((.56 - l) * 1.25, 0., 1.);
  d = max(d, sh * (.72 + .2 * clamp(1. - l, 0., 1.)));
  d = clamp(d + .22 * smoothstep(1.6, 0., vW.y) * step(.2, d + .15), 0., 1.);
  vec3 c = lit[s];
  // brushwork: the paint is never quite even
  vec2 g = abs(n.y) > .6 ? vP.xz : (abs(n.x) > .6 ? vP.zy : vP.xy);
  float b = noise(g * vec2(.9, 2.6) + vI.y) * .6 + noise(g * vec2(5., 1.3) + vI.y * 3.) * .4;
  c *= .955 + .09 * b;
  if (s == 6) { outC = vec4(mix(c, vec3(1.), .25 + .25 * sin(time * 5. + vI.y)), 1.); outK = vec4(k * .5 + .5, vI.y / 255.); return; }
  if (s == 9) c = mix(c, vec3(1.), step(.62, fract((vP.x + vP.y * 1.4) * 1.1 + .2)) * .55);
  // paint worn off at the edges
  if (vHi > .5) { float w = noise(g * 3.1 + vI.y * 7.); c = mix(c, light[s], w > .26 ? 1. : .25); }
  else if (s != 8 && s != 5) c = mix(c, light[s], .5 * step(.9, noise(g * vec2(1.4, 9.) + vI.y * 5.)) * step(.5, noise(g * .7 + 9.)));
  c = mix(c, shade[s] * (.96 + .08 * b), smoothstep(.06, .86, d));
  c = mix(c, shade[s] * .55, .6 * smoothstep(.72, 1., d));
  c = mix(c, tintC, tint * .6); c += flash;
  outC = vec4(c, 1.); outK = vec4(k * .5 + .5, vI.y / 255.);
}`
// only depth, from the sun
const DEEP = /* glsl */`precision highp float; layout(location = 0) out vec4 o; layout(location = 1) out vec4 p; void main() { o = vec4(1.); p = vec4(1.); }`

const common = { sun: shared.sun, sunMap: shared.sunMap, sunMat: shared.sunMat, sunOn: shared.sunOn, time: shared.time }
export function paintOf(paint) {
  const c = coats(paint)
  return new ShaderMaterial({ glslVersion: GLSL3, vertexShader: VERT, fragmentShader: FRAG, blending: NoBlending, uniforms: { ...common, lit: { value: c.lit }, shade: { value: c.shade }, light: { value: c.light }, tint: { value: 0 }, tintC: { value: new Color('#fff') }, tag: { value: 0 }, flash: { value: 0 } } })
}
export function repaint(mat, paint) { const c = coats(paint); mat.uniforms.lit.value = c.lit; mat.uniforms.shade.value = c.shade; mat.uniforms.light.value = c.light }

/** The ground: see-through, so that the page's own colour is the table. Shadows fall on it, and it can carry the squares of a blueprint. */
export function groundMat(colour = '#120d0c', strength = .85) {
  return new ShaderMaterial({ glslVersion: GLSL3, blending: NoBlending, depthWrite: false,
    vertexShader: 'out vec3 vW; out vec2 vG; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vG = position.xy; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `precision highp float; ${NOISE} uniform vec3 ink, line; uniform float strength, grid; in vec3 vW; in vec2 vG; layout(location = 0) out vec4 outC; layout(location = 1) out vec4 outK;
      // lines every step, never thinner than the screen can show: far away they fade instead
      float rule(vec2 p, float step_, float wide) { vec2 q = p / step_, f = fwidth(q), d = abs(fract(q - .5) - .5), w = max(vec2(wide / step_), f * .75); vec2 k = (1. - smoothstep(w - f * .5, w + f * .5, d)) * clamp(vec2(wide / step_) / w, 0., 1.) * (1. - smoothstep(.25, .6, f)); return max(k.x, k.y); }
      void main() {
        float s = shadowAt(vW, vec3(0., .4, 0.), 5.), a = s * strength; vec4 c = vec4(0.);
        if (grid > .001) {
          float r = length(vG), far = 1. - smoothstep(26., 74., r);
          float g = max(rule(vG, 1.5, .035) * .26, rule(vG, 7.5, .07) * .7) * far * grid;
          // the tooth of the paper
          float t = (noise(vG * 9.) * .5 + noise(vG * 27.) * .5 - .5) * .10 * grid * far;
          c = vec4(line * g, g); c = c * (1. - abs(t)) + (t > 0. ? vec4(vec3(t), t) : vec4(0., 0., 0., -t));
        }
        c = c * (1. - a) + vec4(ink * a, a);
        if (c.a < .003) discard; outC = c; outK = vec4(.5, .5, .5, 0.);
      }`,
    uniforms: { ...common, ink: { value: new Color(colour) }, strength: { value: strength }, line: { value: new Color('#ffffff') }, grid: { value: 0 } } })
}

const POST = /* glsl */`
precision highp float;
uniform sampler2D tC, tK, tD; uniform vec2 res; uniform float w, near, far; uniform vec3 ink; uniform bool ortho;
out vec4 o;
float deep(vec2 u) { float d = texture(tD, u).x; if (ortho) return near + d * (far - near); float z = d * 2. - 1.; return 2. * near * far / (far + near - z * (far - near)); }
void main() {
  vec2 px = gl_FragCoord.xy;
  vec2 u = px / res;
  // one odd point must not draw a ring around itself: a line needs more than one of the four directions
  float joint = 0., crease = 0., gap = 0.;
  vec4 m = texture(tK, u); float md = deep(u);
  float r1 = w * 1.55, r2 = w * 1.02, r3 = w * .56;
  // the outer line, measured on two rings, so that its edge is smooth
  float A1 = 0., B1 = 0.;
  for (int i = 0; i < 12; i++) { float a = float(i) * .5236; A1 += step(.001, texture(tK, u + vec2(cos(a), sin(a)) * (r1 + .45) / res).a); a += .2618; B1 += step(.001, texture(tK, u + vec2(cos(a), sin(a)) * max(r1 - .45, .5) / res).a); }
  // a gap of one point between two plates is not an edge: 11 or 12 hits out of 12 count as inside
  float outer = .5 * step(.5, A1) * step(A1, 10.5) + .5 * step(.5, B1) * step(B1, 10.5); bool hole = m.a < .001 && A1 > 10.5 && B1 > 10.5;
  if (m.a < .001 && !hole) outer = .5 * step(.5, A1) + .5 * step(.5, B1);
  for (int i = 0; i < 4; i++) {
    float a = float(i) * .7854; vec2 v = vec2(cos(a), sin(a)) / res;
    vec4 A = texture(tK, u - v * r2), B = texture(tK, u + v * r2);
    if (A.a > .001 && B.a > .001) {
      joint += step(.003, abs(A.a - B.a));
      float da = deep(u - v * r2), db = deep(u + v * r2);
      gap += smoothstep(.25, .5, abs(da + db - 2. * md));
    }
    A = texture(tK, u - v * r3); B = texture(tK, u + v * r3);
    if (A.a > .001 && B.a > .001) crease += smoothstep(.3, .5, length(A.rgb - B.rgb));
  }
  float e = max(outer, max(smoothstep(1.02, 2.1, joint), max(smoothstep(1.02, 2.1, gap), .92 * smoothstep(1.02, 2.1, crease))));
  vec4 c = texture(tC, hole ? u + vec2(1.5, 1.5) / res : u);
  o = vec4(mix(c.rgb, ink, e), max(c.a, e));
}`

/** A renderer that draws a scene in ink, on its own canvas or into small pictures. */
export class Ink {
  constructor(canvas) {
    this.canvas = canvas
    this.gl = new WebGLRenderer({ canvas, antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' })
    this.gl.outputColorSpace = LinearSRGBColorSpace; this.gl.autoClear = false; this.gl.setPixelRatio(1)
    this.post = new ShaderMaterial({ glslVersion: GLSL3, depthTest: false, depthWrite: false, blending: NoBlending, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: POST,
      uniforms: { tC: { value: null }, tK: { value: null }, tD: { value: null }, res: { value: new Vector2() }, w: { value: 2 }, near: { value: 1 }, far: { value: 100 }, ink: { value: new Color('#120d0c') }, ortho: { value: false } } })
    const tri = new BufferGeometry(); tri.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
    this.quad = new Scene().add(new Mesh(tri, this.post)); this.quad.children[0].frustumCulled = false; this.flat = new Camera()
    this.sunRt = new WebGLRenderTarget(1536, 1536); this.sunRt.depthTexture = new DepthTexture(1536, 1536); this.sunRt.depthTexture.minFilter = this.sunRt.depthTexture.magFilter = LinearFilter; this.sunRt.depthTexture.compareFunction = LessEqualCompare
    this.sunCam = new OrthographicCamera(-10, 10, 10, -10, 1, 80)
    this.deep = new ShaderMaterial({ glslVersion: GLSL3, vertexShader: VERT, fragmentShader: DEEP.replace('layout(location = 1) out vec4 p;', '').replace(' p = vec4(1.);', ''), side: DoubleSide })
    this.rts = new Map(); this.reach = 13; this.around = new Vector3(0, 2, 0)
  }
  #rt(w, h, key) {
    let t = this.rts.get(key)
    if (!t || t.width !== w || t.height !== h) {
      t?.dispose(); t = new WebGLRenderTarget(w, h, { count: 2, samples: 4 }); t.depthTexture = new DepthTexture(w, h); t.textures[1].minFilter = t.textures[1].magFilter = NearestFilter
      this.rts.set(key, t)
    }
    return t
  }
  size(w, h) { this.w = Math.max(2, Math.round(w)); this.h = Math.max(2, Math.round(h)); this.gl.setSize(this.w, this.h, false) }
  /** The sun looks at the place `around`, `reach` wide. */
  sun(scene) {
    const c = this.sunCam, r = this.reach
    c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = r * 5; c.updateProjectionMatrix()
    c.position.copy(this.around).addScaledVector(shared.sun.value, r * 2.5); c.lookAt(this.around); c.updateMatrixWorld()
    shared.sunMat.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)
    const hidden = []; scene.traverse(o => { if (o.userData.noShadow && o.visible) { o.visible = false; hidden.push(o) } })
    shared.sunOn.value = 0; shared.sunMap.value = null
    scene.overrideMaterial = this.deep; this.gl.setRenderTarget(this.sunRt); this.gl.clear(); this.gl.render(scene, c); scene.overrideMaterial = null
    for (const o of hidden) o.visible = true
    shared.sunMap.value = this.sunRt.depthTexture; shared.sunOn.value = 1
  }
  /** Draws the scene. line: how thick the ink is, in pixels. to: a render target, or none for the canvas. */
  draw(scene, camera, { line = 2, ink, w = this.w, h = this.h, key = 'main', to = null, x = 0, y = 0 } = {}) {
    this.sun(scene)
    const t = this.#rt(w, h, key), u = this.post.uniforms
    this.gl.setRenderTarget(t); this.gl.setClearColor(0, 0); this.gl.clear(); this.gl.render(scene, camera)
    u.tC.value = t.textures[0]; u.tK.value = t.textures[1]; u.tD.value = t.depthTexture; u.res.value.set(w, h); u.w.value = line
    u.near.value = camera.near; u.far.value = camera.far; u.ortho.value = !!camera.isOrthographicCamera; if (ink) u.ink.value.set(ink)
    this.gl.setRenderTarget(to); this.gl.setClearColor(0, 0); this.gl.clear(); this.gl.render(this.quad, this.flat); this.gl.setRenderTarget(null)
  }
  /** A small picture of a scene, as ImageData. */
  snap(scene, camera, size, o = {}) {
    this.snapRt ??= new Map(); let rt = this.snapRt.get(size); if (!rt) { rt = new WebGLRenderTarget(size, size); this.snapRt.set(size, rt) }
    this.draw(scene, camera, { ...o, w: size, h: size, key: 'snap' + size, to: rt })
    const buf = new Uint8Array(size * size * 4); this.gl.readRenderTargetPixels(rt, 0, 0, size, size, buf)
    const out = new ImageData(size, size), row = size * 4
    for (let y = 0; y < size; y++) for (let x = 0; x < row; x += 4) {
      const i = (size - 1 - y) * row + x, j = y * row + x, a = buf[i + 3]
      if (!a) continue
      out.data[j] = Math.min(255, buf[i] * 255 / a); out.data[j + 1] = Math.min(255, buf[i + 1] * 255 / a); out.data[j + 2] = Math.min(255, buf[i + 2] * 255 / a); out.data[j + 3] = a
    }
    return out
  }
}
