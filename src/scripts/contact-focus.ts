export const CONTACT_HASH = '#contact';
export const CONTACT_INPUT_SELECTOR = '#contact #contact-name';

function focusContactInput(root: Document): void {
  const input = root.querySelector<HTMLElement>(CONTACT_INPUT_SELECTOR);
  input?.focus({ preventScroll: true });
}

function isSamePageContactLink(link: HTMLAnchorElement, view: Window): boolean {
  if (link.target && link.target !== '_self') return false;

  const href = link.getAttribute('href');
  if (!href) return false;

  let url: URL;
  try {
    url = new URL(href, view.location.href);
  } catch {
    return false;
  }

  return (
    url.origin === view.location.origin &&
    url.pathname === view.location.pathname &&
    url.search === view.location.search &&
    url.hash === CONTACT_HASH
  );
}

function hashFromEvent(event: Event, view: Window): string {
  const newURL = (event as HashChangeEvent).newURL;
  if (typeof newURL === 'string' && newURL) {
    try {
      return new URL(newURL, view.location.href).hash;
    } catch {
      // Fall through to the current location hash.
    }
  }
  return view.location.hash;
}

export function setupContactFocus(
  root: Document = document,
  win: (Window & typeof globalThis) | null = root.defaultView,
): () => void {
  const view = win;
  if (!view) return () => {};

  const onClick = (event: Event): void => {
    if (event.defaultPrevented) return;

    const mouse = event as MouseEvent;
    if (typeof mouse.button === 'number' && mouse.button !== 0) return;
    if (mouse.metaKey || mouse.ctrlKey || mouse.shiftKey || mouse.altKey) return;

    const target = event.target;
    const element =
      target instanceof view.Element ? target : ((target as Node | null)?.parentElement ?? null);
    const link = element?.closest<HTMLAnchorElement>('a[href]');
    if (!link) return;

    if (!isSamePageContactLink(link, view)) return;

    focusContactInput(root);
  };

  const onHashChange = (event: Event): void => {
    if (hashFromEvent(event, view) !== CONTACT_HASH) return;
    focusContactInput(root);
  };

  root.addEventListener('click', onClick);
  view.addEventListener('hashchange', onHashChange);

  return () => {
    root.removeEventListener('click', onClick);
    view.removeEventListener('hashchange', onHashChange);
  };
}
