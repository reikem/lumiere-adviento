import { AdventDay, CardTemplate } from '../types/advent';

/**
 * Loads an image cleanly for Canvas drawing, falling back gracefully on CORS/load failure.
 */
function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Wraps long text onto an HTML5 2D canvas within maxWidth and returns the next Y position.
 */
function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(/\s+/);
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

/**
 * Renders a high-resolution (1200x1600) Advent greeting card PNG onto an offscreen canvas
 * using the user's selected template, artwork, and personalized message.
 */
export async function renderAdventCardBlob(
  dayItem: AdventDay,
  template: CardTemplate
): Promise<Blob> {
  const width = 1200;
  const height = 1600;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('No se pudo inicializar el lienzo de exportación.');
  }

  // Background fill
  ctx.fillStyle = template.bgHex;
  ctx.fillRect(0, 0, width, height);

  // Optional template botanical texture background
  if (template.patternImage) {
    const bgImg = await loadImage(template.patternImage);
    if (bgImg) {
      ctx.save();
      ctx.globalAlpha = 0.25;
      ctx.drawImage(bgImg, 0, 0, width, height);
      ctx.restore();
    }
  }

  // Outer editorial hairline frame
  ctx.strokeStyle = template.borderHex;
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, width - 96, height - 96);

  ctx.strokeStyle = template.accentHex;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(64, 64, width - 128, height - 128);

  // Kicker header
  ctx.fillStyle = template.accentHex;
  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    `LUMIERE ADVIENTO  ·  DÍA ${String(dayItem.day).padStart(2, '0')} DE DICIEMBRE`,
    width / 2,
    132
  );

  // Portrait / Gift Artwork frame
  const artSize = 460;
  const artX = (width - artSize) / 2;
  const artY = 180;
  const artImg = await loadImage(dayItem.artworkUrl);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(artX, artY, artSize, artSize, 28);
  ctx.clip();

  if (artImg) {
    const imgRatio = artImg.width / artImg.height;
    let drawW = artSize;
    let drawH = artSize;
    let offsetX = artX;
    let offsetY = artY;
    if (imgRatio > 1) {
      drawW = artSize * imgRatio;
      offsetX = artX - (drawW - artSize) / 2;
    } else {
      drawH = artSize / imgRatio;
      offsetY = artY - (drawH - artSize) / 2;
    }
    ctx.drawImage(artImg, offsetX, offsetY, drawW, drawH);
  } else {
    ctx.fillStyle = template.surfaceHex;
    ctx.fillRect(artX, artY, artSize, artSize);
  }
  ctx.restore();

  ctx.strokeStyle = template.borderHex;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(artX, artY, artSize, artSize, 28);
  ctx.stroke();

  // Recipient line
  ctx.fillStyle = template.mutedHex;
  ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `Para ${dayItem.recipientName}  ·  ${dayItem.relationship}`,
    width / 2,
    706
  );

  // Card Title
  ctx.fillStyle = template.textHex;
  ctx.font = '700 54px "Fraunces", Georgia, serif';
  let nextY = drawWrappedText(ctx, dayItem.title, width / 2, 780, 920, 66);

  // Divider line
  ctx.strokeStyle = template.accentHex;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 90, nextY + 12);
  ctx.lineTo(width / 2 + 90, nextY + 12);
  ctx.stroke();

  // Personal Message
  ctx.fillStyle = template.textHex;
  ctx.font = '400 34px "Fraunces", Georgia, serif';
  nextY = drawWrappedText(
    ctx,
    `“${dayItem.personalMessage}”`,
    width / 2,
    nextY + 86,
    920,
    50
  );

  // Reflection Box
  const boxY = Math.max(nextY + 42, 1140);
  ctx.fillStyle = template.surfaceHex;
  ctx.beginPath();
  ctx.roundRect(110, boxY, width - 220, 265, 22);
  ctx.fill();
  ctx.strokeStyle = template.borderHex;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = template.accentHex;
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('REFLEXIÓN Y DESAFÍO DE BIENESTAR', width / 2, boxY + 52);

  ctx.fillStyle = template.mutedHex;
  ctx.font = '400 26px "Plus Jakarta Sans", sans-serif';
  drawWrappedText(ctx, dayItem.reflection, width / 2, boxY + 105, 860, 38);

  // Footer
  ctx.fillStyle = template.mutedHex;
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `Desafío del día: ${dayItem.challengeTitle}`,
    width / 2,
    height - 96
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('No se pudo generar la imagen PNG.'));
      },
      'image/png',
      1.0
    );
  });
}

/**
 * Triggers a clean browser PNG download for the rendered Advent card.
 */
export async function downloadAdventCardPng(
  dayItem: AdventDay,
  template: CardTemplate
): Promise<void> {
  const blob = await renderAdventCardBlob(dayItem, template);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `lumiere-adviento-dia-${dayItem.day}-${dayItem.recipientName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')}.png`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Shares an Advent card via Web Share API (with image file if supported)
 * or opens clean social share intents.
 */
export async function shareAdventCard(
  platform: 'native' | 'whatsapp' | 'x' | 'facebook',
  dayItem: AdventDay,
  template: CardTemplate
): Promise<{ shared: boolean; message: string }> {
  const shareText = `✨ Día ${dayItem.day} de Adviento para ${dayItem.recipientName}: "${dayItem.personalMessage}" — ${dayItem.reflection}`;
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  if (platform === 'native' && typeof navigator !== 'undefined' && navigator.share) {
    try {
      const blob = await renderAdventCardBlob(dayItem, template);
      const file = new File([blob], `adviento-dia-${dayItem.day}.png`, {
        type: 'image/png',
      });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `Sorpresa de Adviento · Día ${dayItem.day}`,
          text: shareText,
          files: [file],
        });
        return { shared: true, message: 'Tarjeta compartida con imagen.' };
      }
      await navigator.share({
        title: `Sorpresa de Adviento · Día ${dayItem.day}`,
        text: shareText,
        url: shareUrl,
      });
      return { shared: true, message: 'Mensaje compartido.' };
    } catch {
      return { shared: false, message: 'Compartir cancelado.' };
    }
  }

  let target = '';
  if (platform === 'whatsapp') {
    target = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`;
  } else if (platform === 'x') {
    target = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      shareText
    )}&url=${encodeURIComponent(shareUrl)}`;
  } else if (platform === 'facebook') {
    target = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
      shareUrl
    )}&quote=${encodeURIComponent(shareText)}`;
  }

  if (target && typeof window !== 'undefined') {
    const a = document.createElement('a');
    a.href = target;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return { shared: true, message: 'Abriendo red social para compartir.' };
  }

  return { shared: false, message: 'No disponible en este navegador.' };
}
