import React, { useState } from 'react';
import { motion } from 'framer-motion';

const FigmaIcon = ({ className = 'w-8 h-8' }) => (
  <svg className={className} viewBox="0 0 38 57" fill="none">
    <path d="M19 28.5C19 23.2533 23.2533 19 28.5 19C33.7467 19 38 23.2533 38 28.5C38 33.7467 33.7467 38 28.5 38H19V28.5Z" fill="#1ABCFE" />
    <path d="M0 47.5C0 42.2533 4.25329 38 9.5 38H19V47.5C19 52.7467 14.7467 57 9.5 57C4.25329 57 0 52.7467 0 47.5Z" fill="#0ACF83" />
    <path d="M19 0V19H28.5C33.7467 19 38 14.7467 38 9.5C38 4.25329 33.7467 0 28.5 0H19Z" fill="#FF7262" />
    <path d="M0 9.5C0 14.7467 4.25329 19 9.5 19H19V0H9.5C4.25329 0 0 4.25329 0 9.5Z" fill="#F24E1E" />
    <path d="M0 28.5C0 33.7467 4.25329 38 9.5 38H19V19H9.5C4.25329 19 0 23.2533 0 28.5Z" fill="#A259FF" />
  </svg>
);

const NotionIcon = ({ className = 'w-7 h-7' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M4.459 4.208c.746.606 1.026.56 2.428.466l11.213-.746c.327 0 .047-.327-.047-.42L16.48 2.062c-.42-.373-.84-.56-1.587-.514L3.62 2.342c-.42.046-.56.326-.373.56l1.213 1.306zm.7 2.753v13.623c0 .84.373 1.213 1.26 1.166l12.755-.84c.887-.047 1.12-.653 1.12-1.447V5.98c0-.793-.327-1.12-1.027-1.073l-13.082.84c-.746.046-1.026.42-1.026 1.214zm13.129.747c.093.42.046.793-.327.84l-1.073.187v10.593c.7.28 1.213.14 1.447-.28.187-.327.28-.793.28-1.587V7.754l-.327-.046z" />
  </svg>
);

const FramerIcon = ({ className = 'w-7 h-7' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M4 0h16v8h-8zM4 8h8l8 8H4zM4 16h8v8z" />
  </svg>
);

const JiraIcon = ({ className = 'w-7 h-7' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M11.53 2c0 2.4 1.97 4.35 4.35 4.35h1.78v1.78c0 2.4 1.95 4.35 4.35 4.35V2h-10.48zm-4.35 4.35c0 2.4 1.95 4.35 4.35 4.35h1.78v1.78c0 2.4 1.95 4.35 4.35 4.35V6.35H7.18zM2.83 10.7c0 2.4 1.95 4.35 4.35 4.35h1.78v1.78c0 2.4 1.95 4.35 4.35 4.35V10.7H2.83z" />
  </svg>
);

const ConfluenceIcon = ({ className = 'w-7 h-7' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M.952 18.067c-.422.615-.815 1.341-1.037 2.053a1.59 1.59 0 0 0 1.508 2.06h9.702c.983 0 1.696-.867 1.34-1.782a17.84 17.84 0 0 0-4.707-6.844 19.34 19.34 0 0 0-6.806-4.487zm22.096-12.134H13.346c-.983 0-1.696.867-1.34 1.782a17.84 17.84 0 0 0 4.707 6.844 19.34 19.34 0 0 0 6.806 4.487c.422-.615.815-1.341 1.037-2.053a1.59 1.59 0 0 0-1.508-2.06z" />
  </svg>
);

const SlackIcon = ({ className = 'w-7 h-7' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165c0-1.394 1.127-2.523 2.522-2.523h2.52v2.523zm1.266 0c0-1.394 1.127-2.523 2.522-2.523s2.522 1.129 2.522 2.523v6.313A2.528 2.528 0 0 1 8.83 24a2.528 2.528 0 0 1-2.522-2.523v-6.312zM8.83 5.042a2.528 2.528 0 0 1-2.522-2.52A2.528 2.528 0 0 1 8.83 0c1.395 0 2.522 1.127 2.522 2.522v2.52H8.83zm0 1.266c1.395 0 2.522 1.127 2.522 2.522s-1.127 2.522-2.522 2.522H2.522A2.528 2.528 0 0 1 0 8.83a2.528 2.528 0 0 1 2.522-2.522h6.308zm10.128 3.78a2.528 2.528 0 0 1 2.52-2.523A2.528 2.528 0 0 1 24 8.83c0 1.394-1.127 2.523-2.522 2.523h-2.52V8.83zm-1.266 0c0 1.394-1.127 2.523-2.522 2.523s-2.522-1.129-2.522-2.523V2.517A2.528 2.528 0 0 1 15.17 0a2.528 2.528 0 0 1 2.522 2.523v6.307zm-3.784 10.128a2.528 2.528 0 0 1 2.522 2.52A2.528 2.528 0 0 1 15.17 24c-1.395 0-2.522-1.127-2.522-2.522v-2.52h2.522zm0-1.266c-1.395 0-2.522-1.127-2.522-2.522s1.127-2.522 2.522-2.522h6.308A2.528 2.528 0 0 1 24 15.17a2.528 2.528 0 0 1-2.522 2.522h-6.308z" />
  </svg>
);

const OpenAiIcon = ({ className = 'w-7 h-7' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 10.9803 0a6.0018 6.0018 0 0 0-5.7389 4.2127 6.0462 6.0462 0 0 0-4.3218 4.3168 5.9847 5.9847 0 0 0 .5157 4.9108 6.0462 6.0462 0 0 0 6.5098 2.9A6.0651 6.0651 0 0 0 13.0197 24a6.0018 6.0018 0 0 0 5.7389-4.2127 6.0462 6.0462 0 0 0 4.3218-4.3168ZM13.0197 22.463a4.5262 4.5262 0 0 1-2.9-1.047l.1428-.0826 3.6163-2.0881a.7651.7651 0 0 0 .3853-.6632v-5.1017l1.5307.8837a.14.14 0 0 1 .0714.1132v4.2045a4.5422 4.5422 0 0 1-2.8465 3.7812ZM4.4447 18.3614a4.5126 4.5126 0 0 1-.5376-3.045l.1428.0862 3.6163 2.0881a.7651.7651 0 0 0 .7706 0l4.4179-2.5508v1.7674a.14.14 0 0 1-.0596.1197l-3.6406 2.1009a4.5422 4.5422 0 0 1-4.71-.4865ZM3.4087 9.8703A4.5262 4.5262 0 0 1 5.77 7.0396l-.0017.1652v4.1762a.7651.7651 0 0 0 .3853.6632l4.4179 2.5508-1.5307.8837a.14.14 0 0 1-.131.0065l-3.6406-2.1009a4.5422 4.5422 0 0 1-1.8605-3.5141Zm14.8219-2.0125l-3.6163 2.0881a.7651.7651 0 0 0-.3853.6632v5.1017l-1.5307-.8837a.14.14 0 0 1-.0714-.1132V10.51a4.5422 4.5422 0 0 1 7.5565-3.2947l-.1428-.0826ZM19.5553 5.6386a4.5126 4.5126 0 0 1 .5376 3.045l-.1428-.0862-3.6163-2.0881a.7651.7651 0 0 0-.7706 0L11.1453 9.06V7.2926a.14.14 0 0 1 .0596-.1197l3.6406-2.1009a4.5422 4.5422 0 0 1 4.71.4866ZM10.9803 1.537a4.5262 4.5262 0 0 1 2.9 1.047l-.1428.0826-3.6163 2.0881a.7651.7651 0 0 0-.3853.6632v5.1017l-1.5307-.8837a.14.14 0 0 1-.0714-.1132V5.3182a4.5422 4.5422 0 0 1 2.8465-3.7812ZM9.4496 11.2335l2.5507-1.4727 2.5507 1.4727v2.9454l-2.5507 1.4727-2.5507-1.4727Z" />
  </svg>
);

const ReactIcon = ({ className = 'w-8 h-8' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <ellipse cx="12" cy="12" rx="10" ry="4.5" />
    <ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(60 12 12)" />
    <ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(120 12 12)" />
    <circle cx="12" cy="12" r="2" fill="currentColor" />
  </svg>
);

const TailwindIcon = ({ className = 'w-8 h-8' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.336 6.182 14.975 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C7.666 17.818 9.027 19.2 12.001 19.2c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.336 13.382 8.975 12 6.001 12z" />
  </svg>
);

const AdobeBadge = ({ text, bg, color, border }) => (
  <div className={`w-8 h-8 rounded-lg ${bg} ${border} border flex items-center justify-center ${color} font-sans font-black text-xs`}>
    {text}
  </div>
);

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'design', label: 'Design' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'creative', label: 'Creative' },
  { id: 'workflow', label: 'Workflow' },
];

const SKILLS = [
  { id: 'figma', name: 'Figma', category: 'design', tag: 'Design', icon: <FigmaIcon /> },
  { id: 'framer', name: 'Framer', category: 'design', tag: 'Design', icon: <FramerIcon className="w-7 h-7 text-neutral-900" /> },
  { id: 'react', name: 'React.js', category: 'frontend', tag: 'Frontend', icon: <ReactIcon className="w-8 h-8 text-[#0ea5e9]" /> },
  { id: 'tailwind', name: 'Tailwind CSS', category: 'frontend', tag: 'Frontend', icon: <TailwindIcon className="w-8 h-8 text-[#38BDF8]" /> },
  { id: 'illustrator', name: 'Illustrator', category: 'creative', tag: 'Creative', icon: <AdobeBadge text="Ai" bg="bg-[#330000]" color="text-[#FF9A00]" border="border-[#FF9A00]/40" /> },
  { id: 'photoshop', name: 'Photoshop', category: 'creative', tag: 'Creative', icon: <AdobeBadge text="Ps" bg="bg-[#001E36]" color="text-[#31A8FF]" border="border-[#31A8FF]/40" /> },
  { id: 'aftereffects', name: 'After Effects', category: 'creative', tag: 'Creative', icon: <AdobeBadge text="Ae" bg="bg-[#000055]" color="text-[#9999FF]" border="border-[#9999FF]/40" /> },
  { id: 'openai', name: 'OpenAI', category: 'workflow', tag: 'Workflow', icon: <OpenAiIcon className="w-7 h-7 text-neutral-900" /> },
  { id: 'notion', name: 'Notion', category: 'workflow', tag: 'Workflow', icon: <NotionIcon className="w-7 h-7 text-neutral-900" /> },
  { id: 'jira', name: 'Jira', category: 'workflow', tag: 'Workflow', icon: <JiraIcon className="w-7 h-7 text-[#0052CC]" /> },
  { id: 'confluence', name: 'Confluence', category: 'workflow', tag: 'Workflow', icon: <ConfluenceIcon className="w-7 h-7 text-[#172B4D]" /> },
  { id: 'slack', name: 'Slack', category: 'workflow', tag: 'Workflow', icon: <SlackIcon className="w-7 h-7 text-[#E01E5A]" /> },
];

export default function SkillsSection() {
  const [activeCategory, setActiveCategory] = useState('all');

  const visibleSkills = activeCategory === 'all'
    ? SKILLS
    : SKILLS.filter((skill) => skill.category === activeCategory);

  return (
    <div className="w-full max-w-[1280px] min-h-[calc(100dvh-85px)] md:min-h-0 md:h-full md:max-h-[94vh] bg-white rounded-[24px] sm:rounded-[32px] md:rounded-[40px] border border-neutral-200/90 shadow-[0_20px_50px_rgba(0,0,0,0.06)] p-4 sm:p-7 md:p-9 relative overflow-y-auto md:overflow-hidden flex flex-col justify-between">
      
      {/* Simple Header & Clean Category Pills */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 sm:pb-4 border-b border-neutral-100 flex-shrink-0">
        <h2 className="font-clash font-extrabold text-2xl sm:text-4xl md:text-5xl text-neutral-900 tracking-tight uppercase leading-none">
          Skills & Tools
        </h2>

        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5 sm:pb-0">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-sans font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? 'bg-neutral-900 text-white shadow-sm'
                    : 'bg-neutral-100 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/70'
                }`}
              >
                {active && <span className="w-1.5 h-1.5 rounded-full bg-[#a3f036]" />}
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Minimal Icon Tile Grid */}
      <div className="flex-1 flex items-center justify-center py-3 sm:py-5">
        <div className="w-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-4">
          {visibleSkills.map((skill, idx) => (
            <motion.div
              key={skill.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.025 }}
              whileHover={{ y: -3 }}
              className="group bg-[#f6f7f9] hover:bg-white rounded-[18px] sm:rounded-[22px] border border-neutral-200/80 hover:border-black hover:shadow-[4px_4px_0px_0px_#a3f036] px-3.5 py-3.5 sm:px-5 sm:py-5 flex items-center gap-3 sm:gap-4 transition-all duration-200"
            >
              <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-xl sm:rounded-2xl bg-white border border-neutral-200/80 shadow-xs flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                {skill.icon}
              </div>

              <div className="min-w-0">
                <h3 className="font-sans font-bold text-xs sm:text-sm md:text-[15px] text-neutral-900 truncate">
                  {skill.name}
                </h3>
                <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-neutral-400 block mt-0.5">
                  {skill.tag}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Clean Minimal Footer */}
      <div className="flex items-center justify-end pt-2 border-t border-neutral-100 text-xs text-neutral-400 font-sans flex-shrink-0">
        <a href="#home" className="hover:text-neutral-900 font-semibold transition-colors flex items-center gap-1">
          <span>Back to Top</span>
          <span>↑</span>
        </a>
      </div>
    </div>
  );
}
