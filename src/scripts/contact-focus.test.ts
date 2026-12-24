import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { setupContactFocus } from './contact-focus';

function buildFixture(withInput = true): HTMLInputElement | null {
  document.body.innerHTML = `
    <nav>
      <a id="plain" href="#contact">Contact</a>
      <a id="absolute" href="/en/#contact">Contact</a>
      <a id="other-path" href="/pt/#contact">Contact</a>
      <a id="unrelated" href="#services">Services</a>
      <a id="new-tab" href="#contact" target="_blank">Contact</a>
      <a id="outer" href="#contact"><span id="inner">Contact</span></a>
    </nav>
    <section id="contact">
      ${withInput ? '<input id="contact-name" type="text" />' : ''}
    </section>
  `;
  return document.querySelector<HTMLInputElement>('#contact-name');
}

function click(element: Element, init: MouseEventInit = {}): MouseEvent {
  const event = new MouseEvent('click', {
    bubbles: true,
    cancelable: true,
    button: 0,
    ...init,
  });
  // The handler on `document` runs before this bubble listener on `window`;
  // preventing default here keeps happy-dom from navigating during the test.
  const suppressNavigation = (event: Event) => event.preventDefault();
  window.addEventListener('click', suppressNavigation);
  element.dispatchEvent(event);
  window.removeEventListener('click', suppressNavigation);
  return event;
}

function hashchange(newURL: string): void {
  window.dispatchEvent(new HashChangeEvent('hashchange', { newURL }));
}

let cleanup: (() => void) | undefined;

beforeEach(() => {
  window.history.replaceState(null, '', '/en/');
});

afterEach(() => {
  cleanup?.();
  cleanup = undefined;
  document.body.innerHTML = '';
  vi.restoreAllMocks();
  window.history.replaceState(null, '', '/en/');
});

describe('setupContactFocus', () => {
  test('focuses the name input on a plain #contact link click', () => {
    const input = buildFixture()!;
    const focus = vi.spyOn(input, 'focus');
    cleanup = setupContactFocus();

    click(document.querySelector('#plain')!);

    expect(focus).toHaveBeenCalledTimes(1);
  });

  test('focuses on a same-path absolute link to #contact', () => {
    const input = buildFixture()!;
    const focus = vi.spyOn(input, 'focus');
    cleanup = setupContactFocus();

    click(document.querySelector('#absolute')!);

    expect(focus).toHaveBeenCalledTimes(1);
  });

  test('focuses when a child element of the link is clicked', () => {
    const input = buildFixture()!;
    const focus = vi.spyOn(input, 'focus');
    cleanup = setupContactFocus();

    click(document.querySelector('#inner')!);

    expect(focus).toHaveBeenCalledTimes(1);
  });

  test('focuses on repeated clicks while the hash is already #contact', () => {
    const input = buildFixture()!;
    const focus = vi.spyOn(input, 'focus');
    cleanup = setupContactFocus();
    window.history.replaceState(null, '', '/en/#contact');

    click(document.querySelector('#plain')!);
    click(document.querySelector('#plain')!);

    expect(focus).toHaveBeenCalledTimes(2);
  });

  test('ignores modified clicks', () => {
    const input = buildFixture()!;
    const focus = vi.spyOn(input, 'focus');
    cleanup = setupContactFocus();
    const link = document.querySelector('#plain')!;

    click(link, { ctrlKey: true });
    click(link, { metaKey: true });
    click(link, { shiftKey: true });
    click(link, { altKey: true });

    expect(focus).not.toHaveBeenCalled();
  });

  test('ignores non-primary buttons', () => {
    const input = buildFixture()!;
    const focus = vi.spyOn(input, 'focus');
    cleanup = setupContactFocus();

    click(document.querySelector('#plain')!, { button: 1 });
    click(document.querySelector('#plain')!, { button: 2 });

    expect(focus).not.toHaveBeenCalled();
  });

  test('ignores links that target another browsing context', () => {
    const input = buildFixture()!;
    const focus = vi.spyOn(input, 'focus');
    cleanup = setupContactFocus();

    click(document.querySelector('#new-tab')!);

    expect(focus).not.toHaveBeenCalled();
  });

  test('ignores links to another path', () => {
    const input = buildFixture()!;
    const focus = vi.spyOn(input, 'focus');
    cleanup = setupContactFocus();

    click(document.querySelector('#other-path')!);

    expect(focus).not.toHaveBeenCalled();
  });

  test('ignores unrelated hashes', () => {
    const input = buildFixture()!;
    const focus = vi.spyOn(input, 'focus');
    cleanup = setupContactFocus();

    click(document.querySelector('#unrelated')!);

    expect(focus).not.toHaveBeenCalled();
  });

  test('ignores default-prevented click events', () => {
    const input = buildFixture()!;
    const focus = vi.spyOn(input, 'focus');
    cleanup = setupContactFocus();
    const link = document.querySelector('#plain')!;

    const event = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 });
    event.preventDefault();
    link.dispatchEvent(event);

    expect(focus).not.toHaveBeenCalled();
  });

  test('focuses on hashchange to #contact', () => {
    const input = buildFixture()!;
    const focus = vi.spyOn(input, 'focus');
    cleanup = setupContactFocus();

    hashchange(`${window.location.origin}/en/#contact`);

    expect(focus).toHaveBeenCalledTimes(1);
  });

  test('ignores unrelated hashchange events', () => {
    const input = buildFixture()!;
    const focus = vi.spyOn(input, 'focus');
    cleanup = setupContactFocus();

    hashchange(`${window.location.origin}/en/#services`);

    expect(focus).not.toHaveBeenCalled();
  });

  test('does not throw when there is no contact name input', () => {
    buildFixture(false);
    cleanup = setupContactFocus();

    expect(() => click(document.querySelector('#plain')!)).not.toThrow();
    expect(() => hashchange(`${window.location.origin}/en/#contact`)).not.toThrow();
  });

  test('does not focus on initial setup', () => {
    const input = buildFixture()!;
    const focus = vi.spyOn(input, 'focus');

    cleanup = setupContactFocus();

    expect(focus).not.toHaveBeenCalled();
  });

  test('cleanup removes click and hashchange listeners', () => {
    const input = buildFixture()!;
    const focus = vi.spyOn(input, 'focus');
    cleanup = setupContactFocus();

    cleanup();
    cleanup = undefined;

    click(document.querySelector('#plain')!);
    hashchange(`${window.location.origin}/en/#contact`);

    expect(focus).not.toHaveBeenCalled();
  });

  test('focuses with preventScroll', () => {
    const input = buildFixture()!;
    const focus = vi.spyOn(input, 'focus');
    cleanup = setupContactFocus();

    click(document.querySelector('#plain')!);

    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  });
});
