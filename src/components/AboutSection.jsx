import React, { useState } from 'react';
import { Download, Menu, Linkedin } from 'lucide-react';
import { motion } from 'framer-motion';
import ResumeModal from './ResumeModal';
import Lanyard from './Lanyard';

export default function AboutSection() {
  const [hoveredStat, setHoveredStat] = useState(null);
  const [isResumeOpen, setIsResumeOpen] = useState(false);

  const stats = [
    {
      id: 'products',
      value: '3+',
      label: 'PRODUCTS DESIGNED',
      details: 'SaaS platforms, Web Applications & Enterprise Dashboards'
    },
    {
      id: 'projects',
      value: '5+',
      label: 'PROJECTS DELIVERED',
      details: 'End-to-end UX research, wireframing & UI design systems'
    },
    {
      id: 'clients',
      value: '3',
      label: 'CLIENT PROJECTS',
      details: 'Active collaborations with startups and growing businesses'
    }
  ];

  return (
    <div className="w-full min-h-[100dvh] md:h-full relative overflow-hidden flex flex-col justify-between px-4 sm:px-8 md:px-12 lg:px-16 pt-6 sm:pt-8 md:pt-10 pb-24 md:pb-8">
      
      {/* Full-Section Interactive 3D Lanyard Layer (spans entire screen behind text) */}
      <div className="absolute inset-0 w-full h-full z-10">
        <Lanyard
          frontImage="/hero/hero-3.png"
          imageFit="cover"
          cardColor="#ffffff"
          strapColor="#111111"
          metal="silver"
          finish="glossy"
          anchor="left"
          size={0.55}
          strapLength={0.42}
        />
      </div>

      {/* Top Heading (above Lanyard visually, pointer-events pass through) */}
      <div className="w-full max-w-[1280px] mx-auto flex flex-col items-center z-20 flex-shrink-0 pointer-events-none select-none">
        <h2 className="font-serif font-bold text-2xl sm:text-4xl md:text-5xl lg:text-6xl text-neutral-900 tracking-tight drop-shadow-[0_4px_8px_rgba(0,0,0,0.15)] text-center">
          About Me
        </h2>
      </div>

      {/* Floating Right-Side Content Layer (sits above Lanyard so pulled ID goes behind text) */}
      <div className="w-full max-w-[1280px] mx-auto flex-1 flex items-center justify-end relative z-20 pointer-events-none mt-[250px] sm:mt-[300px] md:mt-0">
        <div className="w-full md:w-[52%] lg:w-[48%] flex flex-col justify-center text-center md:text-left py-2 sm:py-4">
          <div>
            <p className="font-serif text-neutral-800 text-xs sm:text-sm md:text-base lg:text-[17px] leading-relaxed font-normal">
              I have worked on SaaS platforms, business websites, and digital products, helping transform ideas into intuitive and user-friendly experiences. My approach combines design thinking, usability, and problem-solving to create meaningful solutions.
            </p>

            <p className="font-serif font-bold text-neutral-900 text-xs sm:text-sm md:text-base mt-3 sm:mt-4">
              UI/UX Designer • Product Designer • Frontend Designer
            </p>
          </div>

          {/* Interactive Stats Box with Tap/Hover Tooltips */}
          <div className="pointer-events-auto bg-white/95 backdrop-blur-sm rounded-[20px] sm:rounded-[24px] p-2.5 sm:p-4 border border-neutral-200/90 shadow-[0_12px_30px_rgba(0,0,0,0.08)] grid grid-cols-3 divide-x divide-neutral-200 mt-4 sm:mt-6 w-full">
            {stats.map((stat) => (
              <motion.div
                key={stat.id}
                onClick={() => setHoveredStat(hoveredStat === stat.id ? null : stat.id)}
                onMouseEnter={() => setHoveredStat(stat.id)}
                onMouseLeave={() => setHoveredStat(null)}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="px-1.5 xs:px-2 flex flex-col items-center justify-center cursor-pointer relative group select-none"
              >
                <span className="font-serif font-extrabold text-xl xs:text-2xl sm:text-3xl md:text-4xl text-neutral-900 leading-none group-hover:text-[#456b10] transition-colors">
                  {stat.value}
                </span>
                <span className="font-serif text-[9.5px] xs:text-[10px] sm:text-[11px] font-bold text-neutral-800 tracking-wide uppercase mt-1 xs:mt-1.5 text-center leading-tight">
                  {stat.label.split(' ')[0]}<br />{stat.label.split(' ').slice(1).join(' ')}
                </span>

                {/* Interactive Tap/Hover Tooltip */}
                {hoveredStat === stat.id && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute bottom-full mb-2 bg-neutral-900 text-white text-[10.5px] xs:text-[11px] p-2 rounded-xl shadow-xl border border-neutral-700 w-44 xs:w-48 text-center pointer-events-none z-50 font-sans"
                  >
                    {stat.details}
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>

          {/* Bottom Action Pill Buttons Row */}
          <div className="pointer-events-auto flex flex-wrap items-center justify-center md:justify-start gap-2 xs:gap-2.5 sm:gap-3 mt-5 sm:mt-7 pt-3 border-t border-neutral-300/60 w-fit mx-auto md:mx-0">
            {/* Resume Button */}
            <motion.button
              onClick={() => setIsResumeOpen(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-[#a3f036] hover:bg-[#b5ff47] text-black border-2 border-black shadow-[2px_2px_0px_0px_#000000] sm:shadow-[4px_4px_0px_0px_#000000] hover:shadow-[5px_5px_0px_0px_#000000] px-3.5 xs:px-4.5 sm:px-6 py-1.5 xs:py-2 rounded-full font-serif font-extrabold text-[11px] xs:text-xs sm:text-sm transition-all flex items-center gap-1.5 cursor-pointer active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_#000000]"
            >
              <span>Resume</span>
              <Download className="w-3.5 h-3.5 stroke-[2.5]" />
            </motion.button>

            {/* Case Studies Button */}
            <motion.a
              href="#works"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-[#a3f036] hover:bg-[#b5ff47] text-black border-2 border-black shadow-[2px_2px_0px_0px_#000000] sm:shadow-[4px_4px_0px_0px_#000000] hover:shadow-[5px_5px_0px_0px_#000000] px-3.5 xs:px-4.5 sm:px-6 py-1.5 xs:py-2 rounded-full font-serif font-extrabold text-[11px] xs:text-xs sm:text-sm transition-all flex items-center gap-1.5 cursor-pointer active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_#000000]"
            >
              <span>Case Studies</span>
              <Menu className="w-3.5 h-3.5 stroke-[2.5]" />
            </motion.a>

            {/* LinkedIn Button */}
            <motion.a
              href="https://www.linkedin.com/in/renukaradhyaodeyar/"
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-[#a3f036] hover:bg-[#b5ff47] text-black border-2 border-black shadow-[2px_2px_0px_0px_#000000] sm:shadow-[4px_4px_0px_0px_#000000] hover:shadow-[5px_5px_0px_0px_#000000] px-3.5 xs:px-4.5 sm:px-6 py-1.5 xs:py-2 rounded-full font-serif font-extrabold text-[11px] xs:text-xs sm:text-sm transition-all flex items-center gap-1.5 cursor-pointer active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_#000000]"
            >
              <span>LinkedIn</span>
              <Linkedin className="w-3.5 h-3.5 stroke-[2.5]" />
            </motion.a>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="w-full max-w-[1280px] mx-auto flex items-center justify-end pt-2 border-t border-neutral-300/60 text-xs text-neutral-500 font-serif z-20 pointer-events-none">
        <a href="#home" className="pointer-events-auto hover:text-neutral-900 font-semibold transition-colors flex items-center gap-1">
          <span>Back to Top</span>
          <span>↑</span>
        </a>
      </div>

      {/* Resume Modal */}
      <ResumeModal isOpen={isResumeOpen} onClose={() => setIsResumeOpen(false)} />
    </div>
  );
}
