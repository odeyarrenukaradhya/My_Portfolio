import React, { useState } from 'react';
import { motion } from 'framer-motion';

export default function ProjectDeviceMockup3D({
  laptopImage,
  phoneImage,
  title = 'Project Showcase',
}) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setTilt({ x: -ny * 6, y: nx * 8 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="w-full bg-transparent flex items-end justify-center py-3 sm:py-5 px-2 select-none"
      style={{ perspective: '1200px' }}
    >
      <motion.div
        animate={{
          rotateX: tilt.x,
          rotateY: tilt.y,
        }}
        transition={{ type: 'spring', stiffness: 220, damping: 24 }}
        className="relative w-full max-w-[490px] flex items-end justify-center"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* OPEN LAPTOP (Left / Back) */}
        <div
          className="relative w-[78%] sm:w-[76%] flex flex-col items-center z-10"
          style={{ transform: 'translateZ(0px)' }}
        >
          {/* Laptop Display Lid */}
          <div className="w-full rounded-t-[12px] sm:rounded-t-[16px] bg-[#14161a] p-[5px] sm:p-[8px] pb-[7px] sm:pb-[10px] ring-1 ring-neutral-700/80 shadow-[0_18px_36px_rgba(0,0,0,0.16)] relative">
            {/* Webcam Dot */}
            <span className="block w-1.5 h-1.5 rounded-full bg-neutral-700 mx-auto mb-[3px] sm:mb-[5px]" />

            {/* Laptop Screen */}
            <div className="relative w-full aspect-[16/10] rounded-[4px] sm:rounded-[6px] overflow-hidden bg-neutral-950">
              <img
                src={laptopImage}
                alt={`${title} desktop interface`}
                className="w-full h-full object-cover object-top"
              />
              {/* Subtle Glass Reflection */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.03] to-white/[0.12]"
              />
            </div>
          </div>

          {/* Laptop Aluminum Base Lip */}
          <div className="w-[109%] h-[9px] sm:h-[13px] rounded-b-[10px] sm:rounded-b-[12px] bg-gradient-to-b from-[#dcdfe4] via-[#b8bec7] to-[#8f96a0] border-t border-white/60 shadow-[0_10px_20px_rgba(0,0,0,0.16)] relative flex justify-center">
            <div className="w-10 sm:w-14 h-[3px] sm:h-[4px] bg-neutral-600/50 rounded-b-md" />
          </div>

          {/* Laptop Floor Shadow */}
          <div
            aria-hidden="true"
            className="w-[96%] h-3 -mt-1 rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(0,0,0,0.24) 0%, rgba(0,0,0,0.08) 55%, transparent 80%)',
              filter: 'blur(3px)',
            }}
          />
        </div>

        {/* SMARTPHONE STANDING BESIDE LAPTOP (Right / Front) */}
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="relative w-[27%] sm:w-[25%] max-w-[126px] -ml-6 sm:-ml-8 mb-1 flex flex-col items-center z-20"
          style={{ transform: 'translateZ(28px)' }}
        >
          {/* Phone Side Volume/Power Hardware Accents */}
          <span
            aria-hidden="true"
            className="absolute -left-[2px] top-[22%] w-[2px] h-5 sm:h-6 rounded-l-sm bg-neutral-600"
          />
          <span
            aria-hidden="true"
            className="absolute -right-[2px] top-[26%] w-[2px] h-7 sm:h-8 rounded-r-sm bg-neutral-600"
          />

          {/* Phone Chassis */}
          <div className="w-full rounded-[16px] sm:rounded-[22px] bg-[#14161a] p-[4px] sm:p-[6px] ring-1 ring-neutral-500/60 shadow-[0_18px_35px_rgba(0,0,0,0.26)] relative">
            <div className="relative w-full aspect-[9/19.2] rounded-[12px] sm:rounded-[16px] overflow-hidden bg-neutral-950">
              <img
                src={phoneImage || laptopImage}
                alt={`${title} mobile interface`}
                className="w-full h-full object-cover object-top"
              />
              {/* Subtle Glass Reflection */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.03] to-white/[0.14]"
              />
            </div>
          </div>

          {/* Phone Floor Shadow */}
          <div
            aria-hidden="true"
            className="w-[88%] h-2.5 mt-0.5 rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0.09) 55%, transparent 80%)',
              filter: 'blur(3px)',
            }}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}
