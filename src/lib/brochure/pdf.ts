import type { BrochurePageSize } from './types';

/**
 * Generates a crisp vector A4/A5/DL PDF using the browser's native print engine
 * on the exact React-rendered WYSIWYG brochure pages container.
 */
export async function exportBrochureToPdf(params: {
  containerEl: HTMLElement;
  filename: string;
  pageSize: BrochurePageSize;
  showBleedMarks?: boolean;
}): Promise<void> {
  const { containerEl, filename, pageSize, showBleedMarks } = params;
  const pageDims =
    pageSize === 'A5'
      ? { w: '148mm', h: '210mm' }
      : pageSize === 'DL'
      ? { w: '99mm', h: '210mm' }
      : { w: '210mm', h: '297mm' };

  const bleedPad = showBleedMarks ? '3mm' : '0mm';
  const printWin = window.open('', '_blank', 'width=1024,height=900');
  if (!printWin) {
    throw new Error('Pop-up blocked. Please allow pop-ups to download the PDF brochure.');
  }

  // Collect compiled stylesheets so Tailwind utility classes render identically
  const stylesHtml = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
    .map((el) => el.outerHTML)
    .join('\n');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${filename.replace(/\.pdf$/i, '')}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700&family=Sora:wght@600;700;800&display=swap" rel="stylesheet" />
  ${stylesHtml}
  <style>
    @page {
      size: ${pageDims.w} ${pageDims.h};
      margin: 0;
    }
    html, body {
      margin: 0 !important;
      padding: 0 !important;
      background: #ffffff !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .bp-brochure-print-page {
      width: ${pageDims.w} !important;
      height: ${pageDims.h} !important;
      margin: 0 !important;
      padding: ${bleedPad} !important;
      box-sizing: border-box !important;
      page-break-after: always !important;
      break-after: page !important;
      overflow: hidden !important;
      transform: none !important;
      box-shadow: none !important;
      border-radius: 0 !important;
      position: relative !important;
    }
    .bp-brochure-print-page:last-child {
      page-break-after: auto !important;
      break-after: auto !important;
    }
    ${
      showBleedMarks
        ? `.bp-brochure-print-page::before, .bp-brochure-print-page::after {
            content: '';
            position: absolute;
            inset: 3mm;
            border: 0.25mm dashed rgba(0,0,0,0.35);
            pointer-events: none;
            z-index: 9999;
          }`
        : ''
    }
  </style>
</head>
<body>
  ${containerEl.innerHTML}
</body>
</html>`;

  printWin.document.open();
  printWin.document.write(html);
  printWin.document.close();

  // Wait for fonts and images to load cleanly before opening Print/Save as PDF
  await new Promise<void>((resolve) => {
    const start = Date.now();
    const checkReady = () => {
      const imgs = Array.from(printWin.document.images);
      const allLoaded = imgs.every((img) => img.complete);
      if ((allLoaded && printWin.document.readyState === 'complete') || Date.now() - start > 5000) {
        resolve();
      } else {
        setTimeout(checkReady, 150);
      }
    };
    checkReady();
  });

  if (printWin.document.fonts?.ready) {
    await printWin.document.fonts.ready.catch(() => {});
  }

  printWin.focus();
  printWin.print();
}

/**
 * Compresses an uploaded image client-side before sending to /media/.
 * Keeps brochure exports crisp while keeping file size lightweight.
 */
export async function compressImageFile(
  file: File,
  maxWidth = 1600,
  quality = 0.82
): Promise<{ file: File; lowResWarning: boolean }> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const lowResWarning = img.naturalWidth < 600 || img.naturalHeight < 400;
      const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({ file, lowResWarning });
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve({ file, lowResWarning });
            return;
          }
          const out = new File([blob], file.name.replace(/\.[^/.]+$/, '.jpg'), {
            type: 'image/jpeg',
          });
          resolve({ file: out, lowResWarning });
        },
        'image/jpeg',
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({ file, lowResWarning: false });
    };
    img.src = url;
  });
}
