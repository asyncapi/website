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
  root.querySelector('[data-star-glow]')?.setAttribute('style', 'transform: translate(-50%, -50%)');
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
 * @description Copies a GitHub photo into the download. If that fails, the file shows initials.
 */
function inlinePortrait(image: HTMLImageElement): Promise<void> {
  const source = image.currentSrc || image.src;

  if (!source) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const probe = new Image();

    probe.crossOrigin = 'anonymous';
    probe.onload = () => {
      const canvas = document.createElement('canvas');

      canvas.width = probe.naturalWidth || 1;
      canvas.height = probe.naturalHeight || 1;
      canvas.getContext('2d')?.drawImage(probe, 0, 0);

      try {
        image.setAttribute('src', canvas.toDataURL('image/png'));
      } catch {
        replaceWithInitials(image);
      }

      resolve();
    };
    probe.onerror = () => {
      replaceWithInitials(image);
      resolve();
    };
    probe.src = source;
  });
}

/**
 * @description Saves a picture of the star card. The live page is not changed.
 */
export async function downloadStarCard(node: HTMLElement, fileName: string) {
  const clone = node.cloneNode(true) as HTMLElement;

  clone.setAttribute('aria-hidden', 'true');
  clone.style.position = 'fixed';
  clone.style.left = '-10000px';
  clone.style.top = '0';
  clone.style.margin = '0';
  document.body.appendChild(clone);

  try {
    freezeAnimations(clone);
    centerGlow(clone);
    await Promise.all([...clone.querySelectorAll('img')].map((image) => inlinePortrait(image)));

    const { toPng } = await import('html-to-image');
    const dataUrl = await toPng(clone, { pixelRatio: 2, cacheBust: true, skipFonts: true });
    const link = document.createElement('a');

    link.href = dataUrl;
    link.download = fileName;
    link.click();
  } finally {
    clone.remove();
  }
}
