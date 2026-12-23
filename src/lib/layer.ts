import { counted } from './loading';

/** A full-screen WebGL2 layer: one picture, one fragment shader. */

const VERTEX = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

export type Uniforms = Record<string, number | readonly number[]>;

export class Layer {
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram;
  private places = new Map<string, WebGLUniformLocation | null>();
  private imageSize: [number, number] = [1, 1];
  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement, fragment: string) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) throw new Error('WebGL2 is not available');
    this.canvas = canvas;
    this.gl = gl;
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    this.program = program;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(program, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  }

  setImage(image: HTMLImageElement) {
    const { gl } = this;
    this.imageSize = [image.naturalWidth, image.naturalHeight];
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  resize(width: number, height: number, ratio: number) {
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  draw(uniforms: Uniforms) {
    const { gl } = this;
    const all: Uniforms = { ...uniforms, uRes: [this.canvas.width, this.canvas.height], uImg: this.imageSize };
    for (const [name, value] of Object.entries(all)) {
      if (!this.places.has(name)) this.places.set(name, gl.getUniformLocation(this.program, name));
      const place = this.places.get(name)!;
      if (typeof value === 'number') gl.uniform1f(place, value);
      else gl.uniform2f(place, value[0], value[1]);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

/** Loading through a blob keeps the picture usable in WebGL on every host. */
export const loadImage = (name: string) => counted(fetchImage(name));

async function fetchImage(name: string): Promise<HTMLImageElement> {
  const response = await fetch(`${import.meta.env.BASE_URL}images/${name}`);
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  const image = new Image();
  image.src = URL.createObjectURL(await response.blob());
  await image.decode();
  return image;
}
