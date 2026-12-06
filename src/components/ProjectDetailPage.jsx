import React, { useState, useEffect, useRef } from 'react';
import { ArrowUpRight, ArrowLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import ProjectDeviceMockup3D from './ProjectDeviceMockup3D';

const CASE_STUDY_SECTIONS = [
  { id: 'overview', label: 'OVERVIEW' },
  { id: 'challenge', label: 'CHALLENGE' },
  { id: 'strategy', label: 'STRATEGY' },
  { id: 'screens', label: 'APP SCREENS' },
  { id: 'outcome', label: 'OUTCOME' },
];

export default function ProjectDetailPage({ project, onBack, onNextProject, onPrevProject }) {
  const [activeNav, setActiveNav] = useState('overview');
  const scrollContainerRef = useRef(null);

  if (!project) return null;

  const caseStudy = getCaseStudyDetails(project);
  const { laptopImage, phoneImage } = resolveDeviceImages(project);

  // Reset scroll and active nav when switching projects
  useEffect(() => {
    setActiveNav('overview');
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [project.id]);

  // Update active sidebar dot based on scroll position inside the case study
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return undefined;

    const handleScroll = () => {
      const containerTop = container.getBoundingClientRect().top;
      const triggerOffset = container.clientHeight * 0.3;

      let current = CASE_STUDY_SECTIONS[0].id;
      for (const sec of CASE_STUDY_SECTIONS) {
        const el = document.getElementById(`case-${sec.id}`);
        if (el) {
          const relTop = el.getBoundingClientRect().top - containerTop;
          if (relTop <= triggerOffset) {
            current = sec.id;
          }
        }
      }
      setActiveNav(current);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [project.id]);

  const scrollToSection = (sectionId) => {
    setActiveNav(sectionId);
    const container = scrollContainerRef.current;
    if (!container) return;
    if (sectionId === 'overview') {
      container.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(`case-${sectionId}`);
    if (el) {
      const containerRect = container.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      const top = container.scrollTop + (elRect.top - containerRect.top) - 16;
      container.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 15 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-[1280px] min-h-[calc(100dvh-85px)] md:min-h-0 md:h-full md:max-h-[93vh] bg-white rounded-[24px] sm:rounded-[32px] md:rounded-[40px] border border-neutral-200/90 shadow-[0_20px_50px_rgba(0,0,0,0.08)] p-3.5 sm:p-6 md:p-8 relative overflow-hidden flex flex-col justify-between my-auto"
    >
      {/* Top Back Navigation Bar */}
      <div className="flex items-center justify-between pb-2.5 sm:pb-3.5 border-b border-neutral-100 z-10 flex-shrink-0">
        <button
          onClick={onBack}
          className="font-serif font-bold text-neutral-700 hover:text-black flex items-center gap-1.5 sm:gap-2 text-xs sm:text-base cursor-pointer transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span>Back to Works</span>
        </button>

        {onNextProject && (
          <div className="flex items-center gap-2 sm:gap-3 font-serif text-[11px] sm:text-sm text-neutral-500">
            {onPrevProject && (
              <button onClick={onPrevProject} className="hover:text-black transition-colors cursor-pointer">
                ← Prev
              </button>
            )}
            <span>|</span>
            <button onClick={onNextProject} className="hover:text-black transition-colors cursor-pointer font-bold flex items-center gap-1">
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Main Scrollable Case Study Container */}
      <div
        ref={scrollContainerRef}
        className="w-full flex-1 overflow-y-auto my-2 sm:my-3 pr-1 sm:pr-3 scroll-smooth [-webkit-overflow-scrolling:touch] relative"
      >
        {/* FIRST SCREEN: COMPLETE-WIDTH HERO & SIDE-BY-SIDE LAPTOP + PHONE */}
        <section
          id="case-overview"
          className="min-h-full flex flex-col justify-center py-2 sm:py-4"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
            {/* Left Info Block */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <span className="text-[11px] sm:text-xs font-serif italic text-amber-600 uppercase tracking-widest font-bold mb-1">
                Detailed Case Study
              </span>

              <h1 className="font-serif font-black text-2xl xs:text-3xl sm:text-5xl lg:text-[54px] text-neutral-900 tracking-tight uppercase drop-shadow-sm leading-[1.05]">
                {project.title}
              </h1>

              <h2 className="font-serif font-bold text-neutral-900 text-sm sm:text-xl mt-2.5 sm:mt-3.5 leading-snug">
                {project.heading || project.subtitle}
              </h2>

              <p className="font-serif text-neutral-700 text-xs sm:text-sm md:text-base mt-2 sm:mt-3 leading-relaxed">
                {project.description}
              </p>

              {/* Category Tags */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-4 sm:mt-5">
                {project.tagPills?.map((tag) => (
                  <span
                    key={tag}
                    className="border border-neutral-800 rounded-lg px-2.5 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-xs font-serif font-bold uppercase tracking-wide text-neutral-900 bg-white shadow-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 mt-5 sm:mt-6">
                <motion.a
                  href={project.liveUrl && project.liveUrl !== '#' ? project.liveUrl : '#'}
                  target={project.liveUrl && project.liveUrl !== '#' ? '_blank' : '_self'}
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    if (!project.liveUrl || project.liveUrl === '#') {
                      e.preventDefault();
                      alert('Live demo for this project will be available soon!');
                    }
                  }}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="bg-black hover:bg-neutral-800 text-white px-4 sm:px-6 py-2 sm:py-2.5 rounded-full font-serif font-bold text-[11px] sm:text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer inline-flex items-center justify-center"
                >
                  LIVE DEMO
                </motion.a>

                <motion.button
                  type="button"
                  onClick={() => scrollToSection('challenge')}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="bg-[#a3f036] hover:bg-[#b5ff47] text-black border-2 border-black shadow-[2px_2px_0px_0px_#000000] sm:shadow-[4px_4px_0px_0px_#000000] hover:shadow-[5px_5px_0px_0px_#000000] px-4 sm:px-6 py-2 sm:py-2.5 rounded-full font-serif font-extrabold text-[11px] sm:text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center gap-1.5 sm:gap-2 active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_#000000]"
                >
                  <span>VIEW CASE STUDY</span>
                  <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[3]" />
                </motion.button>
              </div>

              {/* Project Specs Summary */}
              <p className="font-serif font-bold text-xs sm:text-sm text-neutral-900 mt-5 tracking-tight">
                {project.specs}
              </p>
            </div>

            {/* Right Visual Showcase Block: Background-Removed Side-by-Side Laptop + Phone */}
            <div className="lg:col-span-6 flex items-center justify-center">
              <ProjectDeviceMockup3D
                laptopImage={laptopImage}
                phoneImage={phoneImage}
                title={project.title}
              />
            </div>
          </div>
        </section>

        {/* BELOW FIRST SCREEN (AFTER SCROLL): LEFT STICKY SIDEBAR + EDITORIAL CASE STUDY */}
        <div className="pt-8 sm:pt-12 mt-4 border-t border-neutral-200/70 flex flex-col lg:flex-row gap-6 lg:gap-12 items-start">
          
          {/* Mobile / Tablet Sticky Jump Bar */}
          <div className="w-full flex lg:hidden items-center gap-1.5 overflow-x-auto scrollbar-none py-2 sticky top-0 bg-white/95 backdrop-blur-sm z-20 border-b border-neutral-100">
            {CASE_STUDY_SECTIONS.map((sec) => {
              const isActive = activeNav === sec.id;
              return (
                <button
                  key={sec.id}
                  onClick={() => scrollToSection(sec.id)}
                  className={`px-2.5 py-1 rounded-full font-mono text-[10px] tracking-wider uppercase flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-neutral-900 text-white font-bold'
                      : 'bg-neutral-100 text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isActive ? 'bg-[#a3f036]' : 'bg-neutral-400'
                    }`}
                  />
                  <span>{sec.label}</span>
                </button>
              );
            })}
          </div>

          {/* LEFT STICKY EDITORIAL SIDEBAR (Desktop) */}
          <aside className="hidden lg:flex lg:sticky lg:top-4 lg:w-[245px] xl:w-[270px] flex-shrink-0 flex-col justify-between border-r border-neutral-100 pr-6 py-1 select-none">
            <div>
              <h2 className="font-clash font-extrabold text-xl xl:text-2xl text-neutral-900 tracking-tight leading-tight uppercase">
                {project.title}
              </h2>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-neutral-400 mt-1">
                CASE STUDY
              </p>

              {/* Stacked Category Tags */}
              <div className="mt-4 space-y-1">
                {project.tagPills?.map((tag) => (
                  <div
                    key={tag}
                    className="font-mono text-[11px] uppercase tracking-[0.12em] text-neutral-500 leading-snug"
                  >
                    {tag}
                  </div>
                ))}
              </div>

              {/* Short Summary */}
              <p className="font-sans text-[12.5px] xl:text-[13px] text-neutral-600 leading-relaxed mt-4">
                {project.description}
              </p>

              {/* Section Navigation */}
              <div className="mt-7">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400 mb-3">
                  NAVIGATION
                </p>

                <nav aria-label="Case study sections" className="space-y-2.5">
                  {CASE_STUDY_SECTIONS.map((sec) => {
                    const isActive = activeNav === sec.id;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => scrollToSection(sec.id)}
                        className={`w-full flex items-center gap-3 text-left font-mono text-xs tracking-[0.14em] uppercase transition-colors cursor-pointer group ${
                          isActive
                            ? 'text-[#5b940b] font-bold'
                            : 'text-neutral-600 hover:text-neutral-950'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full flex-shrink-0 transition-all duration-200 ${
                            isActive
                              ? 'bg-[#82cf17] shadow-[0_0_8px_#a3f036] scale-110'
                              : 'bg-[#a3f036]/45 group-hover:bg-[#82cf17]'
                          }`}
                        />
                        <span>{sec.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </div>

            {/* Back to All Projects Link */}
            <div className="pt-6 mt-6 border-t border-neutral-100">
              <button
                type="button"
                onClick={onBack}
                className="font-mono text-xs text-neutral-500 hover:text-neutral-950 transition-colors cursor-pointer flex items-center gap-1.5 group"
              >
                <span className="transition-transform group-hover:-translate-x-0.5">←</span>
                <span>Back to all projects</span>
              </button>
            </div>
          </aside>

          {/* RIGHT EDITORIAL CASE STUDY CONTENT */}
          <div className="w-full flex-1 space-y-10 sm:space-y-14 pb-6">
            
            {/* Flat Architectural Metadata Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 py-4 border-y border-neutral-200/80">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-400 block">
                  Role
                </span>
                <span className="font-sans font-semibold text-neutral-900 text-sm sm:text-[15px] mt-1 block">
                  {caseStudy.role}
                </span>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-400 block">
                  Timeline
                </span>
                <span className="font-sans font-semibold text-neutral-900 text-sm sm:text-[15px] mt-1 block">
                  {caseStudy.timeline}
                </span>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-400 block">
                  Deliverables
                </span>
                <span className="font-sans font-semibold text-neutral-900 text-sm sm:text-[15px] mt-1 block">
                  {caseStudy.deliverables}
                </span>
              </div>
            </div>

            {/* 01 — THE CHALLENGE */}
            <section id="case-challenge" className="space-y-5">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5b940b] font-semibold">
                  01 / Challenge
                </span>
                <h3 className="font-clash font-bold text-2xl sm:text-3xl text-neutral-900 tracking-tight mt-1">
                  {caseStudy.challengeTitle}
                </h3>
                <p className="font-sans text-neutral-600 text-sm sm:text-[15px] leading-relaxed mt-2.5 max-w-2xl">
                  {caseStudy.problemOverview}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
                {caseStudy.problems.map((prob, i) => (
                  <div key={i} className="pt-3 border-t border-neutral-200">
                    <span className="font-mono text-xs text-neutral-400 block mb-2">
                      0{i + 1}
                    </span>
                    <h4 className="font-sans font-bold text-neutral-900 text-sm sm:text-[15px] mb-1.5">
                      {prob.title}
                    </h4>
                    <p className="font-sans text-neutral-600 text-xs sm:text-[13px] leading-relaxed">
                      {prob.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 02 — STRATEGY & APPROACH */}
            <section id="case-strategy" className="space-y-5 pt-2 border-t border-neutral-100">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5b940b] font-semibold">
                  02 / Strategy
                </span>
                <h3 className="font-clash font-bold text-2xl sm:text-3xl text-neutral-900 tracking-tight mt-1">
                  {caseStudy.strategyTitle}
                </h3>
                <p className="font-sans text-neutral-600 text-sm sm:text-[15px] leading-relaxed mt-2.5 max-w-2xl">
                  {caseStudy.solutionOverview}
                </p>
              </div>

              <div className="divide-y divide-neutral-200/80 border-y border-neutral-200/80">
                {caseStudy.solutions.map((sol, i) => (
                  <div
                    key={i}
                    className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 sm:gap-8"
                  >
                    <div className="flex items-baseline gap-3 sm:w-5/12 flex-shrink-0">
                      <span className="font-mono text-[11px] text-neutral-400">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <h4 className="font-sans font-bold text-neutral-900 text-sm sm:text-[15px]">
                        {sol.title}
                      </h4>
                    </div>
                    <p className="font-sans text-neutral-600 text-xs sm:text-[13.5px] leading-relaxed sm:w-7/12">
                      {sol.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 03 — APP SCREENS & MOCKUP GALLERY */}
            <section id="case-screens" className="space-y-5 pt-2 border-t border-neutral-100">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5b940b] font-semibold">
                  03 / Interface &amp; Mockups
                </span>
                <h3 className="font-clash font-bold text-2xl sm:text-3xl text-neutral-900 tracking-tight mt-1">
                  Product Screens &amp; Flows
                </h3>
                <p className="font-sans text-neutral-600 text-sm sm:text-[15px] leading-relaxed mt-2 max-w-2xl">
                  {caseStudy.screensIntro}
                </p>
              </div>

              {/* Primary Wide Mockup Visual */}
              <figure className="space-y-2">
                <div className="w-full rounded-2xl overflow-hidden bg-[#f5f6f8] border border-neutral-200/80">
                  <img
                    src={caseStudy.primaryMockup.src}
                    alt={caseStudy.primaryMockup.caption}
                    loading="lazy"
                    className="w-full h-auto max-h-[420px] object-cover object-center"
                  />
                </div>
                <figcaption className="flex items-center justify-between text-[11px] font-mono text-neutral-500 px-1">
                  <span>{caseStudy.primaryMockup.caption}</span>
                  <span>{caseStudy.primaryMockup.tag}</span>
                </figcaption>
              </figure>

              {/* Secondary App Screens Grid */}
              {caseStudy.appScreens.length > 0 && (
                <div
                  className={`grid grid-cols-1 ${
                    caseStudy.appScreens.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'
                  } gap-5 pt-1`}
                >
                  {caseStudy.appScreens.map((screen, idx) => (
                    <figure key={idx} className="space-y-2">
                      <div className="w-full rounded-2xl overflow-hidden bg-[#f5f6f8] border border-neutral-200/80 p-3 sm:p-4 flex items-center justify-center">
                        <img
                          src={screen.src}
                          alt={screen.caption}
                          loading="lazy"
                          className={`w-full ${
                            screen.portrait ? 'max-h-[340px] object-contain rounded-xl shadow-md' : 'h-[220px] sm:h-[240px] object-cover object-top rounded-xl shadow-sm'
                          }`}
                        />
                      </div>
                      <figcaption className="text-[11px] font-mono text-neutral-500 px-1 flex items-center justify-between">
                        <span>{screen.caption}</span>
                        <span className="text-neutral-400">{screen.tag}</span>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              )}
            </section>

            {/* 04 — OUTCOME (Clean Editorial Metrics, no dark AI box) */}
            <section id="case-outcome" className="space-y-5 pt-2 border-t border-neutral-100">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5b940b] font-semibold">
                  04 / Outcome
                </span>
                <h3 className="font-clash font-bold text-2xl sm:text-3xl text-neutral-900 tracking-tight mt-1">
                  Measured Impact
                </h3>
                <p className="font-sans text-neutral-600 text-sm sm:text-[15px] leading-relaxed mt-2 max-w-2xl">
                  {caseStudy.impactOverview}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-5 border-y border-neutral-200/80">
                {caseStudy.metrics.map((m, i) => (
                  <div key={i}>
                    <span className="font-clash font-extrabold text-3xl sm:text-4xl text-neutral-900 tracking-tight block">
                      {m.value}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-neutral-500 mt-1.5 block">
                      {m.label}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 sm:pt-3 border-t border-neutral-100 text-xs text-neutral-400 font-serif flex-shrink-0">
        <span>Project Case Study — {project.title}</span>
        {onNextProject && (
          <button onClick={onNextProject} className="hover:text-neutral-900 font-bold transition-colors cursor-pointer flex items-center gap-1">
            <span>Next Project</span>
            <span>→</span>
          </button>
        )}
      </div>
    </motion.div>
  );
}

function resolveDeviceImages(project) {
  if (project.id === 'eco-snap') {
    return {
      laptopImage: project.laptopImage || '/mockups/eco-snap-laptop.jpg',
      phoneImage: project.phoneImage || '/mockups/eco-snap-phone.jpg',
    };
  }
  if (project.id === 'cortineix') {
    return {
      laptopImage: project.laptopImage || '/mockups/cortineix-laptop.jpg',
      phoneImage: project.phoneImage || '/mockups/cortineix-phone.jpg',
    };
  }
  const fallback = project.image || '/eco-snap.jpg';
  return {
    laptopImage: project.laptopImage || fallback,
    phoneImage: project.phoneImage || fallback,
  };
}

function getCaseStudyDetails(project) {
  if (project.id === 'eco-snap') {
    return {
      role: 'Product & UI/UX Designer',
      timeline: '6 Weeks',
      deliverables: 'Mobile App UI, Map Flows & Design System',
      challengeTitle: 'Making waste reporting effortless in the moment',
      problemOverview:
        'Citizens wanted to report illegal dumping and join neighborhood cleanups, but existing civic portals felt slow, buried under forms, and gave zero feedback on their real environmental impact.',
      problems: [
        {
          title: 'High Reporting Friction',
          desc: 'Multi-page civic forms discouraged quick on-the-spot submissions while walking outdoors.',
        },
        {
          title: 'Low Visibility of Events',
          desc: 'Local cleanup drives lacked clear location pins, progress goals, and easy RSVP triggers.',
        },
        {
          title: 'No Progress Feedback',
          desc: 'Volunteers could not see how sorted waste, carbon saved, or weekly actions added up.',
        },
      ],
      strategyTitle: 'Map-first reporting paired with tangible impact tracking',
      solutionOverview:
        'I designed a dark-mode mobile experience centered on a live city map for two-tap disposal reporting and a personal impact hub that turns every action into measurable progress.',
      solutions: [
        {
          title: 'Pinpoint Disposal Map',
          desc: 'Color-coded pins separate recycling spots from illegal dumping zones with instant Report Now triggers.',
        },
        {
          title: 'Impact Telemetry Ring',
          desc: 'Weekly carbon, waste-sorted, and water-saved indicators keep motivation visible at a glance.',
        },
        {
          title: 'Community Event Cards',
          desc: 'Live cleanup progress bars and one-tap Join Event actions connect neighbors directly.',
        },
      ],
      screensIntro:
        'Key mobile app views and multi-device showcase highlighting the map reporting workflow and impact dashboard.',
      primaryMockup: {
        src: '/eco-snap.jpg',
        caption: 'EcoLyfe / EcoSnap — Full Mobile Experience',
        tag: 'APP SHOWCASE',
      },
      appScreens: [
        {
          src: '/mockups/eco-snap-phone.jpg',
          caption: 'Pinpoint Disposal & Waste Report Map',
          tag: 'MOBILE UI',
          portrait: true,
        },
        {
          src: '/mockups/eco-snap-impact.jpg',
          caption: 'My Eco Impact & Cleanup Goals',
          tag: 'ANALYTICS UI',
          portrait: true,
        },
      ],
      impactOverview:
        'Usability testing showed users completed a waste report in under 20 seconds and stayed engaged across weekly cleanup milestones.',
      metrics: [
        { value: '< 20s', label: 'Report Submission Time' },
        { value: '82%', label: 'Waste Sorting Clarity Score' },
        { value: '3 Flows', label: 'End-to-End Mobile System' },
      ],
    };
  }

  if (project.id === 'cortineix') {
    return {
      role: 'Lead Product & Frontend Designer',
      timeline: '8 Weeks',
      deliverables: 'SaaS Dashboard, POS Modules & Component Library',
      challengeTitle: 'Unifying billing, inventory, and revenue analytics',
      problemOverview:
        'Retail teams were juggling disconnected spreadsheets for invoices, stock checks, and daily POS settlement, causing slow checkout handoffs and delayed visibility into monthly revenue.',
      problems: [
        {
          title: 'Fragmented Retail Tools',
          desc: 'Switching between invoicing, customer lists, and stock tabs slowed down store staff.',
        },
        {
          title: 'Dense Financial Tables',
          desc: 'Key KPIs like monthly revenue growth and expiring plans were buried in raw rows.',
        },
        {
          title: 'Desktop-Only Workflows',
          desc: 'Store owners needed quick mobile visibility when away from the register.',
        },
      ],
      strategyTitle: 'Clarity-first SaaS hierarchy across web and mobile',
      solutionOverview:
        'I structured the Cortineix workspace around scannable top-level KPI cards, clean chart comparisons, and responsive status pills so teams can act on billing and inventory in seconds.',
      solutions: [
        {
          title: 'Executive KPI Strip',
          desc: 'Total revenue, sales delta, and transaction count sit front-and-center above every chart.',
        },
        {
          title: 'Readable Status Badges',
          desc: 'Active, Expiring Soon, and Pro tiers use clear semantic color tags for instant scanning.',
        },
        {
          title: 'Responsive Companion View',
          desc: 'Core revenue cards and service breakdown charts adapt cleanly down to mobile screens.',
        },
      ],
      screensIntro:
        'Desktop SaaS workspace and responsive mobile overview designed for retail owners and finance operators.',
      primaryMockup: {
        src: '/cortineix.jpg',
        caption: 'Cortineix Billing System — Studio Environment',
        tag: 'PRODUCT MOCKUP',
      },
      appScreens: [
        {
          src: '/mockups/cortineix-laptop.jpg',
          caption: 'Web Dashboard — Revenue & Customer Inventory',
          tag: 'WEB APP',
          portrait: false,
        },
        {
          src: '/mockups/cortineix-phone.jpg',
          caption: 'Mobile Companion — KPIs & Service Split',
          tag: 'MOBILE VIEW',
          portrait: true,
        },
      ],
      impactOverview:
        'The unified billing interface streamlined invoice lookup, plan renewals, and monthly revenue reviews across retail pilot teams.',
      metrics: [
        { value: '24+', label: 'Production Screens' },
        { value: '5 Modules', label: 'Integrated Retail Suite' },
        { value: '-45%', label: 'Invoice Lookup Time' },
      ],
    };
  }

  return {
    role: 'Lead UI/UX & Product Designer',
    timeline: '6 - 8 Weeks',
    deliverables: 'Design System, Wireframes & Interactive UI',
    challengeTitle: 'Simplifying complex workflows without losing depth',
    problemOverview:
      'Users struggled with fragmented navigation and unclear status feedback across core product tasks, slowing down daily adoption.',
    problems: [
      {
        title: 'Nested Navigation',
        desc: 'Deep menus forced unnecessary clicks before reaching primary actions.',
      },
      {
        title: 'Visual Inconsistency',
        desc: 'Mixed component patterns across modules reduced clarity and trust.',
      },
      {
        title: 'Weak Action Feedback',
        desc: 'Key state changes lacked crisp visual confirmation.',
      },
    ],
    strategyTitle: 'Streamlined architecture backed by reusable tokens',
    solutionOverview:
      'Rebuilt the core user flows around clear hierarchy, shared UI tokens, and direct visual feedback at every step.',
    solutions: [
      {
        title: 'Focused Information Hierarchy',
        desc: 'Elevated primary metrics and actions while tucking secondary settings cleanly away.',
      },
      {
        title: 'Tokenized Component System',
        desc: 'Standardized spacing, contrast, and typography for rapid engineering handoff.',
      },
      {
        title: 'Responsive Adaptive Grids',
        desc: 'Ensured core views remain clear and operable across desktop and mobile.',
      },
    ],
    screensIntro: 'Interface previews showcasing the visual hierarchy and responsive workspace design.',
    primaryMockup: {
      src: project.image || '/eco-snap.jpg',
      caption: `${project.title} — Primary Interface Showcase`,
      tag: 'PRODUCT UI',
    },
    appScreens: [
      {
        src: laptopImage,
        caption: 'Desktop Workspace View',
        tag: 'WEB UI',
        portrait: false,
      },
      {
        src: phoneImage,
        caption: 'Compact Mobile Layout',
        tag: 'MOBILE UI',
        portrait: true,
      },
    ],
    impactOverview:
      'Delivering a unified design system improved task velocity, usability clarity, and cross-screen consistency.',
    metrics: [
      { value: '+45%', label: 'Task Completion Rate' },
      { value: '-60%', label: 'Navigation Steps' },
      { value: '98%', label: 'Usability Feedback' },
    ],
  };
}
