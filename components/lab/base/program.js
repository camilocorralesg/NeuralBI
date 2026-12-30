/**
 * Compiles a WebGL program without holding the page: the driver works on its own thread and `ready()` says, without
 * waiting, whether it has finished. Where the browser cannot tell, the first question waits for the answer, as always.
 * `varyings` names what the vertex shader writes back to a buffer, for a program that moves points instead of painting.
 */
export function buildProgram(gl, vertex, fragment, varyings) {
  const program = gl.createProgram();
  const shaders = [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]].map(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    return shader;
  });
  if (varyings) gl.transformFeedbackVaryings(program, varyings, gl.INTERLEAVED_ATTRIBS);
  gl.linkProgram(program);
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  let done = false;
  return {
    program,
    ready() {
      if (done) return true;
      if (gl.isContextLost()) return false;
      if (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) return false;
      // One that was lost in this very moment answers the same as one that is wrong.
      if (!gl.getProgramParameter(program, gl.LINK_STATUS) && gl.isContextLost()) return false;
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error([...shaders.map((shader) => gl.getShaderInfoLog(shader)), gl.getProgramInfoLog(program)].filter(Boolean).join('\n'));
      done = true;
      return true;
    },
  };
}

/**
 * Sets a program's uniforms by name: a number, a list of two to four, `{ of, list }` for an array of `of`-vectors,
 * `{ matrix, list }` for a square matrix, column by column, or `{ unit }` for a texture.
 */
export function setter(gl, program) {
  const places = new Map();
  const at = (name) => { if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name)); return places.get(name); };
  return (values) => Object.entries(values).forEach(([name, value]) => {
    if (typeof value === 'number') gl.uniform1f(at(name), value);
    else if ('unit' in value) gl.uniform1i(at(name), value.unit);
    else if (value.of) gl[`uniform${value.of}fv`](at(name), value.list);
    else if (value.matrix) gl[`uniformMatrix${value.matrix}fv`](at(name), false, value.list);
    else gl[`uniform${value.length}f`](at(name), ...value);
  });
}
