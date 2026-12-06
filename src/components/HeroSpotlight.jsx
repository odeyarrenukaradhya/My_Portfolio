import React from 'react';
import HalftoneReveal from './HalftoneReveal';

export default function HeroSpotlight({ imageSrc, alt = 'Renukaradhya Odeyar' }) {
  return (
    <div className="relative flex justify-center items-end w-full select-none z-20 md:z-30">
      <div
        role="img"
        aria-label={alt}
        className="relative inline-block w-[240px] xs:w-[270px] sm:w-[335px] md:w-[395px] lg:w-[445px] h-[220px] xs:h-[248px] sm:h-[305px] md:h-[360px] lg:h-[405px] cursor-crosshair overflow-hidden touch-pan-y pointer-events-auto"
      >
        <HalftoneReveal
          src={imageSrc}
          fit="cover"
          align="top"
          mode="mono"
          shape="dot"
          cellSize={6}
          angle={45}
          inkColor="#120f17"
          accentColor="#84cc16"
          paperColor="#ffffff"
          revealRadius={150}
          softness={0.6}
          linger={1.2}
          clickBurst={true}
          intro={true}
          transparent={true}
        />
      </div>
    </div>
  );
}
