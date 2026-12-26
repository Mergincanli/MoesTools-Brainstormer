// The materials of the test range: what flies and burns (many copies of a few shapes, each in its own colour), ribbons
// for beams and trails, marks on the ground, and the ground itself. The ink of ink.js goes around all of it.
import { Color, CustomBlending, DoubleSide, GLSL3, NoBlending, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, SrcAlphaFactor } from 'three'
import { common, NOISE, VERT } from './ink.js'
import { coats } from './paint.js'

/** Copies of one shape. tone: the colour of each copy, and how much it shines by itself (0 to 1; below 0: it gets no ink, such as dust). */
export function solidMat() {
  const c = coats('sand')
  return new ShaderMaterial({ glslVersion: GLSL3, blending: NoBlending, uniforms: { ...common, lit: { value: c.lit } },
    vertexShader: VERT.replace('void main() {', 'in vec4 tone; flat out vec4 vTone; flat out float vNo;\nvoid main() { vTone = tone; vNo = info.y > 249. ? 239. : mod(info.y + float(gl_InstanceID) * 37., 238.) + 1.; if (tone.a < 0.) vNo = 0.;'),
    fragmentShader: `precision highp float; uniform vec3 lit[10], sun;
      in vec3 vN, vK, vP, vW; flat in vec2 vI; in float vHi, vThin; flat in vec4 vTone; flat in float vNo;
      layout(location = 0) out vec4 outC; layout(location = 1) out vec4 outK;
      void main() {
        int s = int(vI.x + .5);
        // the first surface has the colour of the copy, a lit one the same colour nearly white
        vec3 c = s == 0 ? vTone.rgb : s == 6 ? mix(vTone.rgb, vec3(1.), .72) : lit[s];
        float shine = s == 6 ? 1. : max(0., vTone.a), l = dot(normalize(vN), sun);
        vec3 dark = mix(c * .5, vec3(.16, .08, .26), .2);
        c = mix(c, dark, smoothstep(.34, .2, l) * .8 * (1. - shine));
        c = mix(c, vec3(1.), step(.86, l) * .35);
        // puffs that touch are one cloud: no lines inside it
        outC = vec4(c, 1.); outK = vec4(vNo > 238. ? vec2(.5) : normalize(vK).xy * .5 + .5, vNo > 0. ? vThin : 0., vNo / 255.);
      }` })
}

/** Flat strips that always look at you, from a to b. tone.a: how much of the middle is white. */
export function ribbonMat() {
  return new ShaderMaterial({ glslVersion: GLSL3, blending: NoBlending, side: DoubleSide, uniforms: { ...common },
    vertexShader: `in vec3 a, b; in vec4 tone; in vec3 wide_; uniform float high, wide; out float vV; flat out vec4 vTone; out float vThin; flat out float vNo;
      void main() {
        mat4 m = viewMatrix * modelMatrix; vec4 p = m * vec4(a, 1.), q = m * vec4(b, 1.);
        vec2 d = q.xy - p.xy; float n = length(d); d = n > 1e-4 ? d / n : vec2(1., 0.);
        // a little longer than asked, so that two strips in a row have no gap
        float w = mix(wide_.x, wide_.y, position.x) * length(m[0].xyz); vec4 e = mix(p, q, position.x); e.xy += (d * (position.x * 2. - 1.) * .25 + vec2(-d.y, d.x) * position.y) * w;
        gl_Position = projectionMatrix * e; vV = position.y; vTone = tone; vNo = wide_.z;
        vThin = clamp(w * 2. * projectionMatrix[1][1] * high * .5 / gl_Position.w * .095 / wide, 0., 1.);
      }`,
    fragmentShader: `precision highp float; in float vV; flat in vec4 vTone; in float vThin; flat in float vNo; layout(location = 0) out vec4 outC; layout(location = 1) out vec4 outK;
      void main() { outC = vec4(mix(vTone.rgb, vec3(1.), step(abs(vV), vTone.a)), 1.); outK = vec4(.5, .5, vThin, vNo / 255.); }` })
}

/** The kinds of marks on the ground, by number. */
export const MARKS = { disc: 0, ring: 1, tread: 2, scorch: 3, print: 4, aim: 5, pool: 6, slab: 7 }
/** Marks that lie flat on the ground: rings, burnt spots, tracks. tone: colour and strength. kind.y: how wide a ring is, or how a mark differs from the next. */
export function markMat() {
  return new ShaderMaterial({ glslVersion: GLSL3, transparent: true, depthWrite: false, side: DoubleSide, blending: CustomBlending, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneMinusSrcAlphaFactor, uniforms: { ...common },
    vertexShader: 'in vec4 place, turn; in vec4 tone; in vec2 kind; out vec2 vU, vW; flat out vec4 vTone; flat out vec2 vKind; void main() { vec2 q = position.xy * turn.zw; vec2 w = place.xz + vec2(q.x * turn.x + q.y * turn.y, q.y * turn.x - q.x * turn.y); vU = position.xy; vW = w; vTone = tone; vKind = kind; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(w.x, place.y, w.y, 1.); }',
    fragmentShader: `precision highp float; ${NOISE} in vec2 vU, vW; flat in vec4 vTone; flat in vec2 vKind; layout(location = 0) out vec4 outC; layout(location = 1) out vec4 outK;
      float edge(float d) { float f = fwidth(d); return smoothstep(f, -f, d); }
      void main() {
        int k = int(vKind.x + .5); float r = length(vU), a = 0.; vec3 c = vTone.rgb;
        if (k == 0) a = edge(r - .97);
        else if (k == 1) { a = edge(r - .97) * edge(.97 - vKind.y - r); c = mix(c, vec3(1.), edge(abs(r - .97 + vKind.y * .5) - vKind.y * .2)); }
        else if (k == 2) a = edge(abs(vU.x) - .9) * (.45 + .55 * step(.42, fract(vU.y * 2.5))) * step(.18, noise(vW * 1.7) + .35);
        else if (k == 3) { float t = atan(vU.y, vU.x), z = .62 + .3 * noise(vec2(t * 2.2 + vKind.y, vKind.y)) - .22 * noise(vU * 5. + vKind.y); a = edge(r - z) * .7 + edge(r - z * .62) * .3; }
        else if (k == 4) a = edge(length(vU * vec2(1.3, 1.)) - .9);
        else if (k == 5) { float t = fract(atan(vU.y, vU.x) / 6.2832 * 4. + .125 + time * .4); a = max(edge(abs(r - .82) - .09) * step(.3, t), edge(r - .14)); }
        else if (k == 7) { a = edge(max(abs(vU.x) - .97, abs(vU.y) - 1.)); c = mix(c, vec3(1.), .75 * edge(abs(abs(vU.x) - .84) - .05)); }
        else { float z = .8 + .16 * noise(vU * 3. + vKind.y + time * .7); a = edge(r - z); c = mix(c, c * .62, edge(abs(r - z + .05) - .05)); c = mix(c, vec3(1.), .3 * edge(length(vU - vec2(.2, -.3)) - .13)); }
        a *= vTone.a; if (a < .01) discard;
        outC = vec4(c, a); outK = vec4(0.);
      }` })
}

/**
 * The ground of the test range, painted by its own rules, so that it is sharp from near and far.
 * o: { base, dark, light, pale, line, deep } are colours, kind is 0 snow, 1 sand, 2 grass, and mark the sign in the middle: 0 a star, 1 a ring of stars, 2 a blossom.
 */
export function landMat(o) {
  const c = k => ({ value: new Color(o[k]) })
  return new ShaderMaterial({ glslVersion: GLSL3, blending: NoBlending, uniforms: { ...common, base: c('base'), dark: c('dark'), light: c('light'), pale: c('pale'), line: c('line'), deep: c('deep'), kind: { value: o.kind }, sign: { value: o.mark }, field: { value: o.field } },
    vertexShader: 'out vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `precision highp float; ${NOISE} uniform vec3 base, dark, light, pale, line, deep, field[2]; uniform int kind, sign; in vec3 vW; layout(location = 0) out vec4 outC; layout(location = 1) out vec4 outK;
      const float PI = 3.14159265;
      float edge(float d) { float f = fwidth(d) * .75; return smoothstep(f, -f, d); }
      float loud(vec2 p) { return noise(p) * .6 + noise(p * 2.1 + 7.) * .28 + noise(p * 4.7 + 3.) * .12; }
      float star(vec2 p, float r, float k) { float a = atan(p.x, -p.y), q = PI / 5.; a = mod(a + q, 2. * q) - q; vec2 v = length(p) * vec2(cos(a), abs(sin(a))), i = r * k * vec2(cos(q), sin(q)), e = i - vec2(r, 0.); v -= vec2(r, 0.); return (v.x * e.y - v.y * e.x) / length(e); }
      float petal(vec2 p, float r) { float a = atan(p.x, -p.y), q = PI / 5.; a = mod(a + q, 2. * q) - q; vec2 v = length(p) * vec2(cos(a), abs(sin(a))); float d = length((v - vec2(r * .6, 0.)) * vec2(1., 1.45)) - r * .4; return max(d, -(length(v - vec2(r * 1.06, 0.)) - r * .13)); }
      /** Twelve times the same place, in a circle r wide. */
      vec2 ring(vec2 p, float r) { float a = (mod(atan(p.x, -p.y) / PI * 6. + .5, 1.) - .5) * PI / 6.; return length(p) * vec2(sin(a), -cos(a)) + vec2(0., r); }
      void main() {
        vec2 p = vW.xz, m = p - field[1].xy; float r = length(m);
        // large patches, small ones, and grit: hard edges, like cut paper
        float n = loud(p * .035), e = loud(p * .11 + 31.), g = noise(p * 2.3);
        vec3 c = base;
        c = mix(c, light, edge(.42 - n + .1 * (e - .5)));
        c = mix(c, dark, edge(n - .36 + .16 * (e - .5)));
        c = mix(c, dark, .55 * edge(e - .25));
        if (kind == 0) c = mix(c, pale, edge(.6 - e));
        if (kind == 1) { float s = sin((p.x * .35 + p.y + loud(p * .06) * 22.) * 1.15); c = mix(c, light, .6 * edge(.93 - s) * step(.4, n)); }
        if (kind == 2) { c = mix(c, pale, .5 * edge(.64 - e)); c = mix(c, light, .7 * edge(.86 - g) * step(.3, e)); }
        c = mix(c, dark, .5 * edge(.9 - g) * step(n, .5));
        // the round place in the middle, with plates, a worn rim and the sign of the side
        float pad = r - 27., wear = noise(p * .9) * .6 + noise(p * 3.7) * .4;
        if (pad < 1.) {
          vec3 q = mix(deep, pale, .16 + .1 * step(.5, noise(floor(m / 9. + .5) * 3.3 + 5.)));
          q = mix(q, deep, .55 * edge(.3 - wear) * .5);
          vec2 h = abs(fract(m / 9.) - .5) * 9.; q = mix(q, deep * .55, .7 * edge(4.42 - max(h.x, h.y)));
          float worn = smoothstep(.2, .34, wear), d = sign == 0 ? star(m, 9.5, .42) : sign == 1 ? star(ring(m, 9.), 1.55, .42) : petal(m, 9.5);
          q = mix(q, line, .92 * worn * edge(d));
          if (sign == 0) q = mix(q, line, .92 * worn * edge(abs(r - 12.) - .45));
          if (sign == 1) q = mix(q, line, .92 * worn * max(edge(abs(r - 12.) - .5), edge(star(m, 5.2, .42))));
          if (sign == 2) { q = mix(q, deep, .9 * worn * edge(r - 1.5)); q = mix(q, line, .92 * worn * edge(abs(r - 12.) - .4)); }
          q = mix(q, line, .85 * worn * edge(abs(r - 25.4) - .5));
          // four marks to line up on
          q = mix(q, line, .85 * worn * edge(min(max(abs(m.x) - .5, abs(abs(m.y) - 21.) - 2.6), max(abs(m.y) - .5, abs(abs(m.x) - 21.) - 2.6))));
          c = mix(c, q, edge(pad + .5 * (wear - .5)));
          c = mix(c, deep * .5, .8 * edge(abs(pad + .5 * (wear - .5)) - .16));
        }
        // the lanes that lead there
        vec2 lane = abs(m); float road = min(lane.x, lane.y), along = max(lane.x, lane.y);
        if (r > 27.4) { float dash = step(.42, fract(along / 7.)); c = mix(c, line, .7 * smoothstep(.3, .45, wear) * dash * edge(road - .36)); }
        // outside the fence it gets darker
        vec2 o = abs(p - field[0].xy * .5) - field[0].xy * .5; float out_ = max(o.x, o.y);
        c = mix(c, dark * .82, .6 * edge(-out_ - 1.5 + 2. * (e - .5)));
        float s = shadowAt(vW, vec3(0., .4, 0.), 2.2);
        c = mix(c, mix(c * .42, vec3(.12, .07, .22), .3), s * .72);
        outC = vec4(c, 1.); outK = vec4(.5, .5, 0., 0.);
      }` })
}
