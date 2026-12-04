import React from 'react';

const USER_STEP_IMAGE_MAP: Record<'01' | '02' | '03' | '04', { src: string; alt: string }> = {
  '01': { src: '/images/shopper-step-1.png', alt: 'Pick your city 3D city map illustration' },
  '02': { src: '/images/how-step-2.png', alt: 'Compare verified spots 3D laptop and magnifier illustration' },
  '03': { src: '/images/shopper-step-3.png', alt: 'Inquire or apply directly 3D form and pen illustration' },
  '04': { src: '/images/shopper-step-4.png', alt: 'Save and share reviews 3D award medal illustration' },
};

const VENDOR_STEP_IMAGE_MAP: Record<'01' | '02' | '03' | '04', { src: string; alt: string }> = {
  '01': { src: '/images/how-step-1.png', alt: 'Create your free vendor profile 3D map illustration' },
  '02': { src: '/images/how-step-2.png', alt: 'Publish services and store 3D illustration' },
  '03': { src: '/images/how-step-3.png', alt: 'Receive warm local leads 3D illustration' },
  '04': { src: '/images/how-step-4.png', alt: 'Upgrade to grow faster 3D illustration' },
};

/** High-resolution transparent 3D-rendered illustrations for each "How BizPot Works" step. */
export function HowItWorksIllustration({
  step,
  mode = 'user',
}: {
  step: '01' | '02' | '03' | '04';
  mode?: 'user' | 'vendor';
}) {
  const item = mode === 'vendor' ? VENDOR_STEP_IMAGE_MAP[step] : USER_STEP_IMAGE_MAP[step];
  return (
    <div className="w-32 h-24 mx-auto flex items-center justify-center">
      <img
        src={item.src}
        alt={item.alt}
        className="w-full h-full object-contain drop-shadow-[0_10px_16px_rgba(19,32,79,0.16)]"
      />
    </div>
  );
}
