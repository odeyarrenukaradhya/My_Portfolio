import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Pencil, Camera, Sparkles, Aperture, PenTool } from 'lucide-react';

const INTERESTS = [
  {
    id: 'sketching',
    title: 'Sketching & Drawing',
    subtitle: 'Traditional & Concept Art',
    icon: Pencil,
    accentIcon: PenTool,
    badge: 'Paper First',
    description:
      'Translating raw ideas onto paper with pencil and ink before opening any design tool. Sketching sharpens observation, proportion, visual hierarchy, and expressive storytelling.',
    highlights: ['Pencil & Ink Studies', 'Character & Form', 'Light & Shading', 'Rapid Concepting'],
    metaLeft: 'HB – 6B Graphite',
    metaRight: 'Freehand & Observation',
  },
  {
    id: 'photography',
    title: 'Photography',
    subtitle: 'Composition & Visual Storytelling',
    icon: Camera,
    accentIcon: Aperture,
    badge: 'Through the Lens',
    description:
      'Capturing candid moments, natural light, and quiet details in everyday environments. Photography trains my eye for framing, contrast, color balance, and emotional mood in digital products.',
    highlights: ['Nature & Landscapes', 'Framing & Balance', 'Natural Lighting', 'Color & Contrast'],
    metaLeft: 'f/1.8 • Natural Light',
    metaRight: 'Visual Composition',
  },
];

export default function InterestsSection() {
  const [activeInterest, setActiveInterest] = useState(null);

  return (
    <div className="w-full max-w-[1280px] min-h-[calc(100dvh-85px)] md:min-h-0 md:h-full md:max-h-[95vh] bg-white rounded-[24px] sm:rounded-[32px] md:rounded-[40px] border border-neutral-200/90 shadow-[0_20px_50px_rgba(0,0,0,0.06)] p-3.5 sm:p-6 md:p-8 relative overflow-y-auto md:overflow-hidden flex flex-col justify-between">
      {/* Header */}
      <div className="w-full pb-2.5 sm:pb-4 border-b border-neutral-100 z-10 flex items-center justify-between gap-2 flex-shrink-0">
        <div>
          <h2 className="font-clash text-2xl sm:text-4xl md:text-5xl font-extrabold text-neutral-900 tracking-tight leading-none">
            Interests
          </h2>
          <p className="text-[11px] sm:text-xs font-sans text-neutral-500 font-medium mt-1">
            Creative pursuits that inspire my eye for design
          </p>
        </div>
        <span className="text-[10px] sm:text-xs font-sans text-neutral-700 font-semibold px-2.5 sm:px-3 py-1 rounded-full bg-[#a3f036]/25 border border-[#82cf17]/60 flex items-center gap-1.5 flex-shrink-0">
          <Sparkles className="w-3 h-3 text-[#456b10]" />
          <span>Beyond the Screen</span>
        </span>
      </div>

      {/* Main Two-Card Showcase */}
      <div className="w-full flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 my-auto py-3 sm:py-5 items-stretch">
        {INTERESTS.map((item, idx) => {
          const Icon = item.icon;
          const AccentIcon = item.accentIcon;
          const isSelected = activeInterest === item.id;

          return (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              whileHover={{ y: -4 }}
              onClick={() => setActiveInterest(isSelected ? null : item.id)}
              className={`group relative rounded-[22px] sm:rounded-[28px] border-2 p-4 sm:p-6 md:p-7 flex flex-col justify-between transition-all duration-300 cursor-pointer overflow-hidden ${
                isSelected
                  ? 'bg-[#f8fceb] border-black shadow-[4px_4px_0px_0px_#a3f036]'
                  : 'bg-[#f4f5f7] border-neutral-200/90 hover:border-black hover:bg-white hover:shadow-[6px_6px_0px_0px_#000000]'
              }`}
            >
              {/* Subtle Decorative Viewfinder / Sketch Corner Marks */}
              <div className="pointer-events-none absolute top-3 right-3 opacity-10 group-hover:opacity-20 transition-opacity">
                <AccentIcon className="w-20 h-20 sm:w-24 sm:h-24 text-neutral-900 stroke-[1.25]" />
              </div>

              <div>
                {/* Top Icon + Tag Row */}
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#a3f036] border-2 border-black shadow-[3px_3px_0px_0px_#000000] flex items-center justify-center text-black group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
                  </div>
                  <span className="text-[10px] sm:text-[11px] font-sans font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white border border-neutral-300 text-neutral-700">
                    {item.badge}
                  </span>
                </div>

                {/* Title & Subtitle */}
                <h3 className="font-clash font-extrabold text-xl sm:text-2xl md:text-3xl text-neutral-900 tracking-tight">
                  {item.title}
                </h3>
                <p className="font-sans text-xs sm:text-sm font-semibold text-[#456b10] mt-0.5">
                  {item.subtitle}
                </p>

                {/* Description */}
                <p className="font-serif text-neutral-700 text-xs sm:text-sm md:text-[15px] leading-relaxed mt-3 sm:mt-4 relative z-10">
                  {item.description}
                </p>

                {/* Highlight Chips */}
                <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-4 sm:mt-5 relative z-10">
                  {item.highlights.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 sm:px-3 py-1 rounded-full bg-white border border-neutral-300/90 group-hover:border-neutral-800 text-[10.5px] sm:text-xs font-sans font-semibold text-neutral-800 transition-colors"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Card Bottom Meta Bar */}
              <div className="mt-5 pt-3 border-t border-neutral-300/70 flex items-center justify-between text-[10.5px] sm:text-xs font-sans font-semibold text-neutral-500">
                <span>{item.metaLeft}</span>
                <span className="text-neutral-800">{item.metaRight}</span>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end pt-1 border-t border-neutral-100 text-xs text-neutral-400 font-sans flex-shrink-0">
        <a href="#home" className="hover:text-neutral-900 font-semibold transition-colors flex items-center gap-1">
          <span>Back to Top</span>
          <span>↑</span>
        </a>
      </div>
    </div>
  );
}
