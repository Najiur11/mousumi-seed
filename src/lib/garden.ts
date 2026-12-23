import type { Plant } from '../data/field';

/**
 * The plants in front of the field. Each picture stands at its own distance,
 * and a camera walks forward between them.
 */

const VERTEX = `#version 300 es
uniform vec4 uBox; // left, top, width, height as a share of the screen
out vec2 vUv, vScreen;
void main(){
  vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vUv = c;
  vScreen = uBox.xy + c*uBox.zw;
  gl_Position = vec4(vScreen.x*2.-1., 1.-vScreen.y*2., 0., 1.);
}`;

const PLANT = `#version 300 es
precision highp float;
in vec2 vUv, vScreen;
uniform sampler2D uTex;
uniform float uTime, uDawn, uSeed, uBlur, uFade, uFar, uSunX;
out vec4 o;
vec4 at(vec2 uv){
  return uv.x<0. || uv.x>1. || uv.y<0. ? vec4(0.) : texture(uTex, uv, uBlur);
}
void main(){
  vec2 uv = vUv;
  float tall = 1.-uv.y;
  float t = uTime + uSeed*7.;
  float gust = .6+.4*sin(uTime*.31+vScreen.x*3.);
  uv.x += gust*(sin(t*.9+uv.x*3.)*.012*tall*tall + sin(t*2.2+uv.x*22.+uv.y*9.)*.0022*tall);
  vec4 c = at(uv);
  if(uBlur>.4){ // a soft lens for plants right in front of the camera
    vec2 r = vec2(.0011)*exp2(uBlur);
    c = (c*2. + at(uv+r) + at(uv-r) + at(uv+vec2(r.x,-r.y)) + at(uv+vec2(-r.x,r.y)))/6.;
  }
  // Uneven soft sides, so no plant ends in a straight line.
  float rough = .05 + .045*sin(uv.y*23.+uSeed*2.) + .03*sin(uv.y*61.+uSeed);
  c *= smoothstep(rough*.3, rough+.05, uv.x)*smoothstep(rough*.3, rough+.05, 1.-uv.x);
  float l = dot(c.rgb, vec3(.3,.59,.11));
  vec3 night = mix(c.rgb, vec3(l), .5)*vec3(.15,.23,.37);
  float near = exp(-pow((vScreen.x-uSunX)*1.6, 2.));
  vec3 day = c.rgb*mix(vec3(.80,.84,.88), vec3(1.16,1.03,.86), near);
  c.rgb = mix(night, day, uDawn);
  c.rgb *= mix(1., .38, smoothstep(.35, 1., uv.y));
  vec3 air = mix(vec3(.13,.19,.30), mix(vec3(.55,.60,.62), vec3(.95,.74,.50), near), uDawn);
  c.rgb = mix(c.rgb, air*c.a, uFar);
  o = c*uFade;
}`;

const POLLEN = `#version 300 es
precision highp float;
in vec2 vScreen;
uniform float uTime, uDawn, uRatio, uWalk;
out vec4 o;
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float motes(vec2 p, float cells, float seed){
  vec2 g = p*cells + vec2(uTime*.10, -uTime*.16)*(1.+seed);
  vec2 id = floor(g), f = fract(g)-.5;
  float r = hash(id+seed*31.);
  vec2 at = (vec2(r, fract(r*37.))-.5)*.7;
  return step(.62,r)*(.55+.45*sin(uTime*(.6+r)+r*40.))*smoothstep(.045,.0,length(f-at));
}
void main(){
  vec2 p = (vScreen-vec2(.5,.6))*vec2(uRatio,1.);
  float m = motes(p/(1.+uWalk*.5), 9., 1.) + .6*motes(p/(1.+uWalk*.25), 16., 2.);
  o = vec4(vec3(1.,.80,.42)*m*uDawn*.8*smoothstep(.15,.5,vScreen.y), 0.);
}`;

export interface Look { time: number; dawn: number; walk: number; grow: number; mouse: readonly number[]; sunX: number; horizon: number }

interface Shader { program: WebGLProgram; at: (name: string) => WebGLUniformLocation | null }
interface Standing extends Plant { texture: WebGLTexture; shape: number }

const ease = (t: number) => { const c = Math.min(1, Math.max(0, t)); return 1 - (1 - c) ** 3; };

export class Garden {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private plant: Shader;
  private pollen: Shader;
  private plants: Standing[] = [];

  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) throw new Error('WebGL2 is not available');
    this.canvas = canvas;
    this.gl = gl;
    this.plant = this.shader(PLANT);
    this.pollen = this.shader(POLLEN);
    gl.bindVertexArray(gl.createVertexArray());
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  private shader(fragment: string): Shader {
    const { gl } = this;
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const part = gl.createShader(type)!;
      gl.shaderSource(part, source);
      gl.compileShader(part);
      if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(part) ?? 'shader');
      gl.attachShader(program, part);
    }
    gl.linkProgram(program);
    const places = new Map<string, WebGLUniformLocation | null>();
    return {
      program,
      at: (name) => {
        if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
        return places.get(name)!;
      },
    };
  }

  setPlants(list: Plant[], images: HTMLImageElement[]) {
    const { gl } = this;
    this.plants.forEach((p) => gl.deleteTexture(p.texture));
    this.plants = list.map((plant, i) => {
      const texture = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, images[i]);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return { ...plant, texture, shape: images[i].naturalHeight / images[i].naturalWidth };
    }).sort((a, b) => b.depth - a.depth);
  }

  resize(width: number, height: number, ratio: number) {
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  draw(look: Look) {
    const { gl, plant, pollen } = this;
    const ratio = this.canvas.width / this.canvas.height;
    // On squarer screens plants stay large enough to reach the ground.
    const unit = ratio > 0.9 ? Math.max(1, 1.7 / ratio) : Math.max(1, 0.462 / ratio);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(plant.program);
    gl.uniform1f(plant.at('uTime'), look.time);
    gl.uniform1f(plant.at('uDawn'), look.dawn);
    gl.uniform1f(plant.at('uSunX'), look.sunX);
    this.plants.forEach((p, i) => {
      const distance = p.depth - look.walk;
      if (distance < 0.12) return; // the camera has walked past it
      const zoom = p.depth / distance;
      const w = p.width * unit;
      const h = w * p.shape * ratio;
      const hidden = p.grow === 0 ? 0 : 1 - ease((look.grow - p.grow) / 0.2);
      const x = 0.5 + (p.x - 0.5 - w / 2) * zoom - (look.mouse[0] * 0.02) / distance;
      const y = look.horizon + (p.top - look.horizon) * zoom + hidden * (1.08 - p.top) - (look.mouse[1] * 0.008) / distance;
      if (y > 1 || x > 1 || x + w * zoom < 0) return;
      gl.bindTexture(gl.TEXTURE_2D, p.texture);
      gl.uniform4f(plant.at('uBox'), x, y, w * zoom, h * zoom);
      gl.uniform1f(plant.at('uSeed'), i + 1);
      gl.uniform1f(plant.at('uBlur'), Math.min(4, Math.max(0, (1 / distance - 0.95) * 2.2)));
      gl.uniform1f(plant.at('uFade'), Math.min(1, (distance - 0.12) / 0.3));
      gl.uniform1f(plant.at('uFar'), Math.min(0.18, Math.max(0, (distance - 1.7) * 0.1)));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });

    gl.useProgram(pollen.program);
    gl.uniform4f(pollen.at('uBox'), 0, 0, 1, 1);
    gl.uniform1f(pollen.at('uTime'), look.time);
    gl.uniform1f(pollen.at('uDawn'), look.dawn);
    gl.uniform1f(pollen.at('uRatio'), ratio);
    gl.uniform1f(pollen.at('uWalk'), look.walk);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
