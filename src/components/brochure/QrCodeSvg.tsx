import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export function QrCodeSvg({
  value,
  size = 112,
  color = '#1E2A5E',
  bg = '#FFFFFF',
  className = '',
}: {
  value: string;
  size?: number;
  color?: string;
  bg?: string;
  className?: string;
}) {
  const [svg, setSvg] = useState('');

  useEffect(() => {
    let active = true;
    const safeVal = (value || 'https://bizpot.in').trim();
    QRCode.toString(safeVal, {
      type: 'svg',
      margin: 1,
      width: size,
      color: { dark: color, light: bg },
    })
      .then((markup) => {
        if (active) setSvg(markup);
      })
      .catch(() => {
        if (active) setSvg('');
      });
    return () => {
      active = false;
    };
  }, [bg, color, size, value]);

  if (!svg) {
    return (
      <div
        style={{ width: size, height: size, backgroundColor: bg }}
        className={`rounded-xl border border-[#EBE4DA] flex items-center justify-center text-[10px] font-semibold text-[#8E94AC] ${className}`}
      >
        QR
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`overflow-hidden rounded-lg [&_svg]:w-full [&_svg]:h-full ${className}`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
