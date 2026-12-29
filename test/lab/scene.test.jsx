import React from 'react';
import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../../context/LanguageContext';
import useScene from '../../components/lab/base/useScene';

/** A page with one picture, whose engine leaves a style behind it as the real ones do. */
function page() {
  const made = [];
  const create = ({ root, stage, host }) => {
    if (host.dataset.gone !== undefined) stage.dataset.flat = 'true';
    else root.querySelector('p').style.setProperty('opacity', '.2');
    const engine = { setMotion: vi.fn(), remeasure: vi.fn(), destroy: vi.fn() };
    made.push(engine);
    return engine;
  };
  const Page = ({ create: make }) => {
    const { root, stage, host, toggle } = useScene(make);
    return <div ref={root}><div ref={stage}><div ref={host}><canvas /></div></div><p style={{ color: 'white' }}>.</p><button type="button" onClick={toggle}>Pause</button></div>;
  };
  const { container, unmount } = render(<LanguageProvider><Page create={create} /></LanguageProvider>);
  const lose = () => act(() => { container.querySelector('canvas').dispatchEvent(new Event('webglcontextlost')); });
  return { made, container, unmount, lose, wait: (ms) => act(() => { vi.advanceTimersByTime(ms); }) };
}

describe('Lab: a picture whose graphics card is taken away', () => {
  let hidden;
  beforeEach(() => { vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] }); hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false); });
  afterEach(() => { hidden.mockRestore(); vi.useRealTimers(); });

  it('is made again, and told once more what it may do', () => {
    const { made, container, lose, wait } = page();
    act(() => { container.querySelector('button').click(); });
    wait(10000);
    lose();
    expect(made).toHaveLength(1);
    wait(500);
    expect(made).toHaveLength(2);
    expect(made[0].destroy).toHaveBeenCalledOnce();
    expect(made[1].setMotion).toHaveBeenLastCalledWith(expect.objectContaining({ paused: true }));
    expect(container.querySelector('[data-flat]')).toBeNull();
  });

  it('waits until somebody sees the page', () => {
    const { made, lose, wait } = page();
    hidden.mockReturnValue(true);
    lose();
    wait(60000);
    expect(made).toHaveLength(1);
    hidden.mockReturnValue(false);
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(made).toHaveLength(2);
  });

  it('stays still and complete when it does not last three times over', () => {
    const { made, container, lose, wait } = page();
    [0, 1, 2].forEach(() => { lose(); wait(500); });
    expect(made).toHaveLength(4);
    expect(container.querySelector('[data-flat]')).not.toBeNull();
    // Nothing that a picture left halfway stays on the page, and what the page brought does.
    const words = container.querySelector('p');
    expect(words.style.opacity).toBe('');
    expect(words.style.color).toBe('white');
  });

  it.each([
    ['is taken to it where the page got shorter over it', { with: [-1500, 1900], without: [-200, 700] }, -200 - 0.12 * window.innerHeight],
    ['keeps its height on the screen if it can be read there', { with: [0.3 * window.innerHeight, 1900], without: [-200, 700] }, -200 - 0.3 * window.innerHeight],
    ['is not moved if nothing did', { with: [-300, 900], without: [-300, 900] }, null],
  ])('who was reading a piece of the page %s', (_, tops, by) => {
    const { container, lose, wait } = page();
    const words = container.querySelector('p');
    words.dataset.mark = 'words';
    vi.spyOn(words, 'getBoundingClientRect').mockImplementation(() => { const [top, height] = tops[container.querySelector('[data-flat]') ? 'without' : 'with']; return { top, height }; });
    const moved = vi.spyOn(window, 'scrollBy').mockImplementation(() => {});
    [0, 1].forEach(() => { lose(); wait(500); });
    expect(moved).not.toHaveBeenCalled();
    lose();
    wait(500);
    if (by === null) expect(moved).not.toHaveBeenCalled();
    else expect(moved).toHaveBeenCalledExactlyOnceWith({ top: by, behavior: 'instant' });
    moved.mockRestore();
  });

  it('does not count the ones that were seen for a while', () => {
    const { made, container, lose, wait } = page();
    [0, 1, 2, 3, 4].forEach(() => { wait(10000); lose(); wait(500); });
    expect(made).toHaveLength(6);
    expect(container.querySelector('[data-gone]')).toBeNull();
  });

  it('does not come back to a page that is gone', () => {
    const { made, unmount, lose, wait } = page();
    lose();
    unmount();
    wait(5000);
    expect(made).toHaveLength(1);
    expect(made[0].destroy).toHaveBeenCalledOnce();
  });
});
