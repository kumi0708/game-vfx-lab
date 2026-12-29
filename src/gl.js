// WebGL2 の薄いラッパー。扱う図形は「画面を覆う三角形」と「2Dの四角形・帯」だけ。
// 深度バッファもカメラ行列も持たない。
import { HEAD, FULL_VS } from './glsl.js';

export class GPU {
  constructor(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2');
    this.gl = gl;
    this.canvas = canvas;
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('float RT');
    this.vaoEmpty = gl.createVertexArray();
    this.globals = {};
    this.programs = new Map(); // 同じソースのプログラムは使い回す
    this.memos = new Map();
    this.owned = null; // 表示中の作品が作った資源。切り替え時にまとめて解放する
    this.white = this.texture(new Uint8Array([255, 255, 255, 255]), { w: 1, h: 1 });
  }

  // fs は本体だけを書く。共通ノイズ・SDF関数は HEAD が供給する。
  program(fs, vs) {
    const key = fs + '|' + (vs || '');
    if (!this.programs.has(key)) this.programs.set(key, this.compile(fs, vs));
    return this.programs.get(key);
  }
  // 重い絵づくりの結果を保存し、画面サイズが変わっても描き直さない
  memo(key, fn) {
    if (!this.memos.has(key)) { const o = this.owned; this.owned = null; try { this.memos.set(key, fn()); } finally { this.owned = o; } }
    return this.memos.get(key);
  }
  own(o) { if (this.owned) this.owned.push(o); return o; }
  beginOwned() { (this.owned || []).forEach((o) => this.free(o)); this.owned = []; }

  compile(fs, vs) {
    const gl = this.gl;
    const mk = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(s) || '';
        const n = +(log.match(/0:(\d+)/) || [])[1] || 0;
        throw new Error(log + '\n' + src.split('\n').slice(Math.max(0, n - 3), n + 2).join('\n'));
      }
      return s;
    };
    const p = gl.createProgram();
    gl.attachShader(p, mk(gl.VERTEX_SHADER, vs ? HEAD + vs : FULL_VS));
    gl.attachShader(p, mk(gl.FRAGMENT_SHADER, HEAD + 'out vec4 o;\n' + fs));
    for (let i = 0; i < 4; i++) gl.bindAttribLocation(p, i, 'a' + i);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const a = gl.getActiveUniform(p, i);
      u[a.name.replace('[0]', '')] = { loc: gl.getUniformLocation(p, a.name), type: a.type, size: a.size };
    }
    return { p, u };
  }

  texture(src, { w, h, repeat = false, nearest = false, mip = false } = {}) {
    const gl = this.gl;
    const t = gl.createTexture();
    const o = { t, w: w || src.width, h: h || src.height, mip };
    gl.bindTexture(gl.TEXTURE_2D, t);
    const f = nearest ? gl.NEAREST : gl.LINEAR;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : f);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
    const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    this.upload(o, src);
    return this.own(o);
  }

  // Canvas は上下反転＋乗算済みアルファで、配列データはそのまま送る。
  upload(o, src) {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, o.t);
    const raw = ArrayBuffer.isView(src);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !raw);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !raw);
    if (raw) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, o.w, o.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, src);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src);
    if (o.mip) gl.generateMipmap(gl.TEXTURE_2D);
  }

  // HDR (16bit float) の描画先
  target(w, h, { nearest = false, repeat = false } = {}) {
    const gl = this.gl;
    w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h);
    const f = nearest ? gl.NEAREST : gl.LINEAR;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
    const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    const o = { t, fb, w, h };
    this.clear(o);
    return this.own(o);
  }

  // 前フレームを読みながら書くための2枚組
  pair(w, h, opt) {
    const o = { a: this.target(w, h, opt), b: this.target(w, h, opt) };
    o.swap = () => { const x = o.a; o.a = o.b; o.b = x; };
    return o;
  }

  free(o) {
    if (!o) return;
    if (o.a) { this.free(o.a); this.free(o.b); return; }
    if (o.vao) { this.gl.deleteVertexArray(o.vao); this.gl.deleteBuffer(o.vbo); }
    if (o.fb) this.gl.deleteFramebuffer(o.fb);
    if (o.t) this.gl.deleteTexture(o.t);
  }

  clear(target, c = [0, 0, 0, 0]) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null);
    gl.clearColor(...c);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  // 1インスタンス = vec4 × slots の動的バッファ
  buffer(slots, max) {
    const gl = this.gl;
    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, max * slots * 16, gl.DYNAMIC_DRAW);
    for (let i = 0; i < slots; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, slots * 16, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
    return this.own({ vao, vbo, slots, data: new Float32Array(max * slots * 4) });
  }

  // blend: null | 'add' | 'over'（乗算済みアルファ。alpha=0 で出力すれば加算になる）
  draw(prog, uniforms, target, { verts = 3, count = 0, first = 0, strip = false, points = false, blend = null, buf = null } = {}) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null);
    gl.viewport(0, 0, target ? target.w : this.canvas.width, target ? target.h : this.canvas.height);
    gl.useProgram(prog.p);
    let unit = 0;
    const set = (k, v) => {
      const u = prog.u[k];
      if (!u || v === undefined) return;
      const T = u.type;
      if (T === gl.SAMPLER_2D) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, (v || this.white).t);
        gl.uniform1i(u.loc, unit++);
      } else if (T === gl.FLOAT) u.size > 1 ? gl.uniform1fv(u.loc, v) : gl.uniform1f(u.loc, v);
      else if (T === gl.INT || T === gl.BOOL) gl.uniform1i(u.loc, v);
      else if (T === gl.FLOAT_VEC2) gl.uniform2fv(u.loc, v);
      else if (T === gl.FLOAT_VEC3) gl.uniform3fv(u.loc, v);
      else if (T === gl.FLOAT_VEC4) gl.uniform4fv(u.loc, v);
    };
    for (const k in this.globals) if (!(k in uniforms)) set(k, this.globals[k]);
    set('uFirst', first);
    for (const k in uniforms) set(k, uniforms[k]);
    if (blend) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, blend === 'add' ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
    } else gl.disable(gl.BLEND);
    if (buf) {
      gl.bindVertexArray(buf.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf.vbo);
      if (!buf.still || !buf.sent) { gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf.data, 0, count * buf.slots * 4); buf.sent = true; }
    } else gl.bindVertexArray(this.vaoEmpty);
    const mode = points ? gl.POINTS : strip ? gl.TRIANGLE_STRIP : gl.TRIANGLES;
    if (count) gl.drawArraysInstanced(mode, 0, verts, count);
    else if (!buf) gl.drawArrays(mode, 0, verts);
  }
}
