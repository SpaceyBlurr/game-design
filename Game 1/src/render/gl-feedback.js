// WebGL feedback pass: program, fullscreen triangle, textures P (previous frame)
// and S (previous foreground), uniforms, and draw/copy order.
import { FRAGMENT_SOURCE, VERTEX_SOURCE } from '../../shaders/feedback.frag.js';

export function createFeedback(canvas) {
  const gl = canvas.getContext('webgl');
  if (!gl) return null;

  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Feedback shader compile failed:', gl.getShaderInfoLog(shader));
      return null;
    }
    return shader;
  };

  const vertexShader = compile(gl.VERTEX_SHADER, VERTEX_SOURCE);
  const fragmentShader = compile(gl.FRAGMENT_SHADER, FRAGMENT_SOURCE);
  if (!vertexShader || !fragmentShader) return null;

  const program = gl.createProgram();
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.bindAttribLocation(program, 0, 'a');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Feedback shader link failed:', gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const loc = (name) => gl.getUniformLocation(program, name);
  const U = { r: loc('r'), m: loc('m'), z: loc('z'), s: loc('s'), h: loc('h') };
  gl.uniform1i(loc('P'), 0);
  gl.uniform1i(loc('S'), 1);

  // S is uploaded from the 2D canvas, so its rows must be flipped.
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  const textures = [0, 1].map((unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    // Wrap is CLAMP_TO_EDGE for both axes (the reference ternary always chose it).
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return texture;
  });
  const [texP, texS] = textures;

  return {
    resize(width, height) {
      gl.viewport(0, 0, width, height);
    },
    draw({ width, height, aim, z, spin, heat, foreground }) {
      gl.useProgram(program);
      gl.uniform2f(U.r, width, height);
      gl.uniform2f(U.m, aim.x / width - .5, .5 - aim.y / height);
      gl.uniform1f(U.z, z % 100);
      gl.uniform1f(U.s, spin % 1);
      gl.uniform1f(U.h, heat);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, texS);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, foreground);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texP);
      gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGB, 0, 0, width, height, 0);
    },
  };
}
