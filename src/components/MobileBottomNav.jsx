import React, { useState, useEffect, useRef } from 'react';
import { Home, User, Briefcase, Sparkles, Palette, Camera, Mail, MoreHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function MobileBottomNav({ activeSection = '#home', onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef(null);

  const primaryLeft = [
    { id: 'works', label: 'Works', icon: Briefcase },
    { id: 'about', label: 'About Me', icon: User },
  ];
  const primaryCenter = { id: 'home', label: 'Home', icon: Home };
  const primaryRight = { id: 'contact', label: 'Contact', icon: Mail };

  const moreItems = [
    { id: 'skills', label: 'Skills', icon: Sparkles },
    { id: 'designs', label: 'Designs', icon: Palette },
    { id: 'interests', label: 'Interests', icon: Camera },
  ];

  const cleanActiveId = activeSection.replace('#', '');
  const isMoreActive = moreItems.some((item) => item.id === cleanActiveId);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };

    document.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  const handleClick = (id) => {
    setMenuOpen(false);
    if (onNavigate) {
      onNavigate(id);
    } else {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const renderTabButton = (item) => {
    const Icon = item.icon;
    const isActive = cleanActiveId === item.id;

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleClick(item.id)}
        aria-label={item.label}
        className="relative flex flex-col items-center justify-center py-1 px-1 rounded-xl cursor-pointer transition-all duration-200 active:scale-95 group focus:outline-none w-full"
      >
        {isActive && (
          <motion.div
            layoutId="bottomNavPill"
            className="absolute inset-0 bg-neutral-100/90 rounded-xl -z-10 shadow-xs"
            transition={{ type: 'spring', stiffness: 450, damping: 32 }}
          />
        )}

        <Icon
          className={`w-4.5 h-4.5 transition-all duration-200 ${
            isActive ? 'text-neutral-950 scale-105' : 'text-neutral-400 group-hover:text-neutral-700'
          }`}
          strokeWidth={isActive ? 2.5 : 1.9}
        />

        <span
          className={`text-[10px] font-sans tracking-tight transition-colors duration-200 leading-none mt-1 whitespace-nowrap ${
            isActive ? 'text-neutral-950 font-extrabold' : 'text-neutral-400 font-medium'
          }`}
        >
          {item.label}
        </span>

        {isActive && (
          <motion.span
            layoutId="bottomNavDot"
            className="w-1 h-1 rounded-full bg-[#82cf17] shadow-[0_0_6px_#a3f036] mt-0.5"
            transition={{ type: 'spring', stiffness: 450, damping: 32 }}
          />
        )}
      </button>
    );
  };

  return (
    <nav
      ref={navRef}
      aria-label="Mobile Bottom Navigation"
      className="fixed bottom-0 inset-x-0 z-[999] md:hidden bg-white/95 backdrop-blur-2xl border-t border-neutral-200/90 shadow-[0_-4px_25px_rgba(0,0,0,0.08)] px-2 pt-2 pb-[max(0.65rem,env(safe-area-inset-bottom))] select-none"
    >
      {/* 3-Dots Popover Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="absolute bottom-full right-3 mb-2.5 w-44 bg-white/95 backdrop-blur-2xl border border-neutral-200 rounded-2xl shadow-[0_12px_35px_rgba(0,0,0,0.14)] p-1.5 z-[1000]"
            role="menu"
          >
            {moreItems.map((item) => {
              const Icon = item.icon;
              const isActive = cleanActiveId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  onClick={() => handleClick(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-sans text-xs transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-neutral-900 text-white font-bold'
                      : 'text-neutral-700 hover:bg-neutral-100 font-semibold'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#a3f036]' : 'text-neutral-500'}`} />
                    <span>{item.label}</span>
                  </span>
                  {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#a3f036]" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Symmetrical 5-Slot Bar: Works | About Me | Home (Center) | Contact | More (3 Dots) */}
      <div className="grid grid-cols-5 items-center w-full max-w-md mx-auto gap-1">
        {primaryLeft.map((item) => renderTabButton(item))}
        {renderTabButton(primaryCenter)}
        {renderTabButton(primaryRight)}

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="More navigation options"
          aria-expanded={menuOpen}
          className="relative flex flex-col items-center justify-center py-1 px-1 rounded-xl cursor-pointer transition-all duration-200 active:scale-95 group focus:outline-none w-full"
        >
          {(isMoreActive || menuOpen) && (
            <motion.div
              layoutId="bottomNavPill"
              className="absolute inset-0 bg-neutral-100/90 rounded-xl -z-10 shadow-xs"
              transition={{ type: 'spring', stiffness: 450, damping: 32 }}
            />
          )}

          <MoreHorizontal
            className={`w-4.5 h-4.5 transition-all duration-200 ${
              isMoreActive || menuOpen ? 'text-neutral-950 scale-105' : 'text-neutral-400 group-hover:text-neutral-700'
            }`}
            strokeWidth={isMoreActive || menuOpen ? 2.5 : 1.9}
          />

          <span
            className={`text-[10px] font-sans tracking-tight transition-colors duration-200 leading-none mt-1 ${
              isMoreActive || menuOpen ? 'text-neutral-950 font-extrabold' : 'text-neutral-400 font-medium'
            }`}
          >
            More
          </span>

          {isMoreActive && (
            <motion.span
              layoutId="bottomNavDot"
              className="w-1 h-1 rounded-full bg-[#82cf17] shadow-[0_0_6px_#a3f036] mt-0.5"
              transition={{ type: 'spring', stiffness: 450, damping: 32 }}
            />
          )}
        </button>
      </div>
    </nav>
  );
}
