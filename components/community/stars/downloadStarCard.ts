import { getInitials } from '@/utils/stars';

/**
 * @description Stops motion in the copied card so the saved picture is steady.
 */
function freezeAnimations(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('*').forEach((element) => {
    element.style.setProperty('animation', 'none');
  });
}

/**
 * @description Puts the glow back in the center of the saved picture.
 */
function centerGlow(root: HTMLElement) {
  root.querySelector<HTMLElement>('[data-star-glow]')?.style.setProperty('transform', 'translate(-50%, -50%)');
}

/**
 * @description Swaps a photo that cannot be saved for the person's initials.
 */
function replaceWithInitials(image: HTMLImageElement) {
  const name = image.closest('article')?.querySelector('h1')?.textContent || '';
  const initials = document.createElement('span');

  initials.textContent = getInitials(name);
  initials.className = image.className;
  image.replaceWith(initials);
}

/**
 * @description GitHub profile photos redirect, and that redirect cannot be copied into the file.
 * The avatar host can.
 */
function avatarSources(source: string): string[] {
  const sources = [source];

  try {
    const url = new URL(source);
    const login = url.pathname.slice(1).replace(/\.png$/, '');

    if (url.hostname === 'github.com' && login && !login.includes('/')) {
      sources.push(`https://avatars.githubusercontent.com/${login}`);
    }
  } catch {
    return sources;
  }

  return sources;
}

/**
 * @description Loads one photo in a way the saved file is allowed to keep.
 */
function loadDrawableImage(source: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const probe = new Image();

    probe.crossOrigin = 'anonymous';
    probe.onload = () => resolve(probe);
    probe.onerror = () => resolve(null);
    probe.src = source;
  });
}

/**
 * @description Copies a GitHub photo into the download. If that fails, the file shows initials.
 */
async function inlinePortrait(image: HTMLImageElement) {
  const source = image.currentSrc || image.src;

  if (!source || source.startsWith('data:')) {
    return;
  }

  const probe = await avatarSources(source).reduce<Promise<HTMLImageElement | null>>(async (previous, candidate) => {
    const found = await previous;

    return found || loadDrawableImage(candidate);
  }, Promise.resolve(null));

  if (!probe) {
    if (!image.hasAttribute('data-star-badge')) {
      replaceWithInitials(image);
    }

    return;
  }

  const canvas = document.createElement('canvas');

  canvas.width = probe.naturalWidth || 1;
  canvas.height = probe.naturalHeight || 1;
  canvas.getContext('2d')?.drawImage(probe, 0, 0);

  try {
    image.setAttribute('src', canvas.toDataURL('image/png'));
  } catch {
    if (!image.hasAttribute('data-star-badge')) {
      replaceWithInitials(image);
    }
  }
}

/**
 * @description Builds a copy the browser can measure. It stays off screen so the page does not jump.
 */
function placeClone(node: HTMLElement) {
  const clone = node.cloneNode(true) as HTMLElement;

  clone.setAttribute('aria-hidden', 'true');
  clone.style.position = 'fixed';
  clone.style.top = '0';
  clone.style.left = '-10000px';
  clone.style.margin = '0';
  clone.style.width = `${node.offsetWidth}px`;
  clone.style.pointerEvents = 'none';
  document.body.appendChild(clone);

  return clone;
}

/**
 * @description Saves a picture of the star card. The live page is not changed.
 */
export async function downloadStarCard(node: HTMLElement, fileName: string) {
  const clone = placeClone(node);

  try {
    freezeAnimations(clone);
    centerGlow(clone);
    await Promise.all([...clone.querySelectorAll('img')].map((item) => inlinePortrait(item)));

    const { toPng } = await import('html-to-image');
    const width = clone.offsetWidth;
    const height = clone.offsetHeight;
    const dataUrl = await toPng(clone, {
      pixelRatio: 2,
      skipFonts: true,
      width,
      height,
      canvasWidth: width * 2,
      canvasHeight: height * 2,
      style: {
        position: 'static',
        left: '0',
        top: '0',
        margin: '0',
        transform: 'none'
      }
    });
    const link = document.createElement('a');

    link.href = dataUrl;
    link.download = fileName;
    link.click();
  } finally {
    clone.remove();
  }
}
