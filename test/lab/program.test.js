import { describe, expect, it, vi } from 'vitest';
import { buildProgram, setter } from '../../components/lab/base/program';

const LINK = 1;
const COMPLETE = 2;

/** Just enough of a WebGL context: `state` says how far the driver has got. */
const fakeGl = (state) => ({
  VERTEX_SHADER: 10, FRAGMENT_SHADER: 11, LINK_STATUS: LINK, INTERLEAVED_ATTRIBS: 12,
  createProgram: () => ({}), createShader: () => ({}), shaderSource() {}, compileShader() {}, attachShader() {}, linkProgram: vi.fn(),
  transformFeedbackVaryings: vi.fn(),
  getExtension: (name) => (state.parallel && name === 'KHR_parallel_shader_compile' ? { COMPLETION_STATUS_KHR: COMPLETE } : null),
  getProgramParameter: vi.fn((program, what) => (what === COMPLETE ? state.complete : state.linked)),
  getShaderInfoLog: () => state.log || '', getProgramInfoLog: () => 'link',
  isContextLost: () => Boolean(state.lost),
});

describe('Lab: shaders that do not hold the page', () => {
  it('never asks for the result before the driver has finished', () => {
    const state = { parallel: true, complete: false, linked: true };
    const gl = fakeGl(state);
    const { ready } = buildProgram(gl, 'v', 'f');
    expect(gl.getProgramParameter).not.toHaveBeenCalled();
    expect(ready()).toBe(false);
    expect(gl.getProgramParameter.mock.calls.every(([, what]) => what === COMPLETE)).toBe(true);
    state.complete = true;
    expect(ready()).toBe(true);
  });

  it('works where the browser cannot tell', () => {
    expect(buildProgram(fakeGl({ linked: true }), 'v', 'f').ready()).toBe(true);
  });

  it('says what is wrong with a shader, and waits when the context is lost', () => {
    expect(() => buildProgram(fakeGl({ linked: false, log: 'bad line 3' }), 'v', 'f').ready()).toThrow(/bad line 3/);
    expect(buildProgram(fakeGl({ lost: true, linked: false }), 'v', 'f').ready()).toBe(false);
    // Lost between one question and the next, it answers as one that is wrong, and it is not.
    const gl = fakeGl({ linked: false });
    let asked = 0;
    gl.isContextLost = () => (asked += 1) > 1;
    expect(buildProgram(gl, 'v', 'f').ready()).toBe(false);
  });

  it('says what a program that moves grains gives back before it is linked, and nothing for the others', () => {
    const gl = fakeGl({ linked: true });
    buildProgram(gl, 'v', 'f');
    expect(gl.transformFeedbackVaryings).not.toHaveBeenCalled();
    buildProgram(gl, 'v', 'f', ['vPlace', 'vWay']);
    expect(gl.transformFeedbackVaryings.mock.calls[0].slice(1)).toEqual([['vPlace', 'vWay'], gl.INTERLEAVED_ATTRIBS]);
    expect(gl.transformFeedbackVaryings.mock.invocationCallOrder[0]).toBeLessThan(gl.linkProgram.mock.invocationCallOrder[1]);
  });
});

describe('Lab: the numbers a shader is given', () => {
  it('sends each one the way its shape asks, and looks its name up once', () => {
    const sent = [];
    const gl = { getUniformLocation: vi.fn((program, name) => name) };
    ['1f', '2f', '3f', '4f', '1fv', '3fv'].forEach((kind) => { gl[`uniform${kind}`] = (...values) => sent.push([kind, ...values]); });
    const set = setter(gl, {});
    const list = new Float32Array(6);
    set({ uTime: 2, uPlace: [1, 2], uBox: [1, 2, 3, 4], uDrop: { of: 3, list } });
    set({ uTime: 3 });
    expect(sent).toEqual([['1f', 'uTime', 2], ['2f', 'uPlace', 1, 2], ['4f', 'uBox', 1, 2, 3, 4], ['3fv', 'uDrop', list], ['1f', 'uTime', 3]]);
    expect(gl.getUniformLocation).toHaveBeenCalledTimes(4);
  });
});
