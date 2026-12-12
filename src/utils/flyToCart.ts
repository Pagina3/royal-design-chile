export interface FlyToCartOptions {
  imageSrc: string;
  sourceRect: DOMRect;
  targetEl: HTMLElement | null;
  onArrive?: () => void;
}

export function flyToCart({
  imageSrc,
  sourceRect,
  targetEl,
  onArrive,
}: FlyToCartOptions): void {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || !targetEl) {
    onArrive?.();
    return;
  }

  const img = document.createElement('img');
  img.src = imageSrc;
  img.alt = '';
  img.className = 'fly';

  const size = Math.min(140, Math.max(72, sourceRect.width * 0.45));
  const x = sourceRect.left + sourceRect.width / 2 - size / 2;
  const y = sourceRect.top + sourceRect.height / 2 - size / 2;
  const targetRect = targetEl.getBoundingClientRect();
  const dx = targetRect.left + targetRect.width / 2 - (x + size / 2);
  const dy = targetRect.top + targetRect.height / 2 - (y + size / 2);

  Object.assign(img.style, {
    left: `${x}px`,
    top: `${y}px`,
    width: `${size}px`,
    height: `${size}px`,
  });

  document.body.appendChild(img);

  const frames: Keyframe[] = Array.from({ length: 25 }, (_, i) => {
    const s = i / 24;
    const arcY = dy * s - Math.sin(s * Math.PI) * 140;
    const scale = 1 - s * 0.84;
    return {
      transform: `translate(${dx * s}px, ${arcY}px) rotate(${s * 220}deg) scale(${scale})`,
      opacity: String(1 - s * s * 0.45),
    };
  });

  const anim = img.animate(frames, {
    duration: 850,
    easing: 'cubic-bezier(.2,.7,.3,1)',
    fill: 'forwards',
  });

  anim.onfinish = () => {
    img.remove();
    onArrive?.();
  };
  anim.oncancel = () => {
    img.remove();
  };
}
