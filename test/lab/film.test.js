import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hardwareContext } from '../../components/webglContext';
import { createFilm } from '../../components/lab/base/film';

vi.mock('../../components/webglContext', () => ({ hardwareContext: vi.fn() }));

/** A graphics card that says yes to everything but what `how` changes. */
function card(how = {}) {
  const loseContext = vi.fn();
  const own = { isContextLost: () => false, getExtension: (name) => (name === 'WEBGL_lose_context' ? { loseContext } : {}), getProgramParameter: () => true, getShaderInfoLog: () => '', getProgramInfoLog: () => 'broken', getInternalformatParameter: () => [4], loseContext, ...how };
  return new Proxy(own, { get: (it, name) => it[name] ?? (/^[A-Z]/.test(name) ? name : () => ({})) });
}

describe('Lab: a film whose graphics card fails while it is asked for', () => {
  let host;
  let told;
  let canvas;
  const film = () => createFilm(host, { programs: {}, develop: '' });
  /** What the page gets when it asks for a card, one time after another. */
  const cards = (...list) => list.forEach((gl) => hardwareContext.mockImplementationOnce((element) => { canvas = element; return gl; }));

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'] });
    hardwareContext.mockReset().mockReturnValue(null);
    host = document.body.appendChild(document.createElement('div'));
    told = vi.fn();
    host.addEventListener('webglcontextlost', told, true);
  });
  afterEach(() => { host.remove(); vi.useRealTimers(); vi.restoreAllMocks(); });

  it('says so when there was a card after all, and is quiet where there is none', () => {
    const later = card();
    cards(null, later);
    expect(film()).toBeNull();
    vi.advanceTimersByTime(2000);
    expect(told).toHaveBeenCalledOnce();
    expect(later.loseContext).toHaveBeenCalledOnce();

    expect(film()).toBeNull();
    vi.advanceTimersByTime(60000);
    expect(told).toHaveBeenCalledOnce();
    // It is asked for once more, and no more than once.
    expect(hardwareContext).toHaveBeenCalledTimes(4);
  });

  it('asks for nothing more once its page is gone', () => {
    expect(film()).toBeNull();
    host.remove();
    vi.advanceTimersByTime(2000);
    expect(hardwareContext).toHaveBeenCalledOnce();
  });

  it.each([
    ['came lost', { isContextLost: () => true }],
    ['answers that it can do nothing', { getExtension: () => null }],
  ])('tells the page when a card that %s was taken away', (_, how) => {
    cards(card(how));
    expect(film()).toBeNull();
    canvas.dispatchEvent(new Event('webglcontextlost'));
    expect(told).toHaveBeenCalledOnce();
  });

  it('lets go of a card that cannot hold the picture, without a word', () => {
    const gl = card();
    gl.getExtension = (name) => (name === 'WEBGL_lose_context' ? { loseContext: () => canvas.dispatchEvent(new Event('webglcontextlost')) } : null);
    cards(gl);
    expect(film()).toBeNull();
    vi.advanceTimersByTime(2000);
    expect(told).not.toHaveBeenCalled();
  });

  it('lets go of a picture whose programs come back broken, so that it is made again', () => {
    const said = vi.spyOn(console, 'error').mockImplementation(() => {});
    const gl = card({ getProgramParameter: (_, what) => what !== 'LINK_STATUS' });
    cards(gl);
    const made = film();
    expect(made).not.toBeNull();
    vi.advanceTimersByTime(100);
    expect(said).toHaveBeenCalledOnce();
    expect(gl.loseContext).toHaveBeenCalledOnce();
    expect(made.live).toBe(false);
  });
});
