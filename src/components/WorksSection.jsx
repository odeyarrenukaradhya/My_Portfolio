import React, { useState, useRef, useEffect } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, useScroll, useMotionValueEvent } from 'framer-motion';
import Stack from './Stack';

export default function WorksSection({ projects = [], onSelectProject, onViewAll, containerRef, sectionRef }) {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 768;
    }
    return false;
  });

  const stackRef = useRef(null);
  const lastScrollIndexRef = useRef(0);
  const ignoreScrollUntilRef = useRef(0);

  useEffect(() => {
    const checkViewport = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  // Bind to vertical scroll progress across the Works section
  const { scrollYProgress } = useScroll(
    containerRef && sectionRef && !isMobile
      ? { target: sectionRef, container: containerRef }
      : {}
  );

  // Swap cards automatically as the user scrolls through the Works section
  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (isMobile || projects.length < 2) return;
    if (performance.now() < ignoreScrollUntilRef.current) return;

    const clamped = Math.max(0, Math.min(0.9999, latest));
    const nextIndex = Math.min(projects.length - 1, Math.floor(clamped * projects.length));

    if (nextIndex !== lastScrollIndexRef.current) {
      lastScrollIndexRef.current = nextIndex;
      stackRef.current?.goTo(nextIndex);
    }
  });

  const handleStackChange = (newTopIndex) => {
    lastScrollIndexRef.current = newTopIndex;
  };

  const handlePrev = () => {
    ignoreScrollUntilRef.current = performance.now() + 500;
    stackRef.current?.prev();
  };

  const handleNext = () => {
    ignoreScrollUntilRef.current = performance.now() + 500;
    stackRef.current?.next();
  };

  const stackCards = projects.map((project) => (
    <div
      key={project.id}
      className="bg-white text-neutral-900 w-full h-full rounded-[20px] sm:rounded-[24px] border border-neutral-200/90 p-3.5 xs:p-4 sm:p-5 flex flex-col justify-between relative overflow-hidden select-none"
    >
      {/* Image Showcase Container */}
      <div className="w-full rounded-xl sm:rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-200/80 mb-2.5 xs:mb-3 flex-1 min-h-0 relative pointer-events-none">
        <img
          src={project.image}
          alt={project.title}
          loading="lazy"
          draggable={false}
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent" />
      </div>

      {/* Card Content & Action */}
      <div className="w-full flex items-end justify-between gap-2.5 xs:gap-3 pt-0.5 xs:pt-1">
        <div className="flex-1 pr-1 min-w-0">
          <h3 className="font-serif font-extrabold text-neutral-900 text-sm xs:text-base sm:text-lg tracking-wider uppercase truncate">
            {project.title}
          </h3>
          <p className="font-serif text-neutral-600 text-[11px] xs:text-xs sm:text-sm mt-0.5 leading-snug line-clamp-1">
            {project.subtitle}
          </p>
          <p className="font-serif italic text-neutral-400 text-[10px] xs:text-xs mt-0.5 xs:mt-1 tracking-tight truncate">
            {project.tags}
          </p>
        </div>

        {/* View Work Button (stops propagation so it opens case study instead of swapping) */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onSelectProject(project);
          }}
          className="bg-neutral-900 text-white hover:bg-[#a3f036] hover:text-black rounded-full px-3 xs:px-4 py-1.5 xs:py-2 font-serif text-[11px] xs:text-xs font-bold transition-colors flex items-center gap-1 shadow-md whitespace-nowrap cursor-pointer flex-shrink-0"
        >
          <span>View Work</span>
          <ArrowUpRight className="w-3 xs:w-3.5 h-3 xs:h-3.5 stroke-[2.5]" />
        </motion.button>
      </div>
    </div>
  ));

  return (
    <div className="w-full max-w-[1280px] min-h-[calc(100dvh-85px)] md:min-h-0 md:h-full md:max-h-[93vh] bg-white rounded-[24px] sm:rounded-[32px] md:rounded-[40px] border border-neutral-200/90 shadow-[0_20px_50px_rgba(0,0,0,0.06)] p-3 sm:p-5 md:p-6 relative overflow-hidden flex flex-col justify-between">
      
      {/* Top Header */}
      <div className="flex items-center justify-between pb-1 pt-1 z-20 flex-shrink-0 gap-2">
        <div className="flex-1 min-w-0 pr-2">
          <h2 className="font-serif font-black text-2xl sm:text-4xl md:text-5xl text-neutral-900 tracking-tight drop-shadow-sm uppercase">
            WORKS
          </h2>
        </div>

        {/* Top Right View All Button */}
        <motion.button
          onClick={onViewAll}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="bg-[#a3f036] hover:bg-[#b5ff47] text-black border border-black sm:border-2 shadow-[2px_2px_0px_0px_#000000] sm:shadow-[3px_3px_0px_0px_#000000] px-2.5 xs:px-3 sm:px-5 py-1 sm:py-2 rounded-full font-sans font-bold text-[10px] xs:text-[11px] sm:text-xs uppercase tracking-wider transition-all duration-200 flex items-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap flex-shrink-0 active:translate-x-0.5 active:translate-y-0.5"
        >
          <span>View All</span>
          <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[2.5]" />
        </motion.button>
      </div>

      {/* Center Interactive Stack Showcase */}
      <div className="relative w-full my-auto flex-1 flex items-center justify-center py-3 sm:py-4">
        
        {/* Left Arrow Button (Desktop / Tablet) */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous Project"
          className="z-30 absolute left-1 sm:left-3 top-1/2 -translate-y-1/2 hidden sm:flex bg-black/90 text-white hover:bg-black p-2 sm:p-2.5 rounded-full shadow-xl transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer flex-shrink-0 backdrop-blur-md border border-white/20 items-center justify-center"
        >
          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 stroke-[3]" />
        </button>

        {/* React Bits Stack */}
        <div className="w-[84vw] max-w-[340px] sm:w-[460px] sm:max-w-none md:w-[530px] lg:w-[570px] h-[340px] xs:h-[360px] sm:h-[385px] md:h-[415px] relative z-20">
          <Stack
            ref={stackRef}
            layout="fan"
            visible={4}
            spread={0.52}
            depth={0.45}
            radius={22}
            frame={0}
            tilt={22}
            threshold={85}
            speed={1.05}
            sendToBackOnClick
            cards={stackCards}
            onChange={handleStackChange}
          />
        </div>

        {/* Right Arrow Button (Desktop / Tablet) */}
        <button
          type="button"
          onClick={handleNext}
          aria-label="Next Project"
          className="z-30 absolute right-1 sm:right-3 top-1/2 -translate-y-1/2 hidden sm:flex bg-black/90 text-white hover:bg-black p-2 sm:p-2.5 rounded-full shadow-xl transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer flex-shrink-0 backdrop-blur-md border border-white/20 items-center justify-center"
        >
          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 stroke-[3]" />
        </button>
      </div>
    </div>
  );
}
