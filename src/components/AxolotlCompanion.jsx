import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Pause, Play, EyeOff, Sparkles } from 'lucide-react';
import './AxolotlCompanion.css';

export const AXOLOTL_STATES = {
  IDLE: 'IDLE',
  WALKING: 'WALKING',
  RUNNING: 'RUNNING',
  LOOKING: 'LOOKING',
  SITTING: 'SITTING',
  JUMPING: 'JUMPING',
  SLEEPING: 'SLEEPING',
  HIDING: 'HIDING',
  PEEKING: 'PEEKING',
  WAVING: 'WAVING',
};

const CLICK_MESSAGES = [
  'Hey! What are you doing?',
  'Catch me if you can!',
  'Oops!',
];

const PEEK_MESSAGES = [
  "I'm hiding!",
  'You found me!',
  'Hello there!',
];

const AMBIENT_MESSAGES = [
  'Hello there!',
  'Just exploring...',
  'Catch me if you can!',
];

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const randRange = (min, max) => min + Math.random() * (max - min);
const pickRandom = (arr, exclude) => {
  const pool = exclude ? arr.filter((item) => item !== exclude) : arr;
  return (pool.length ? pool : arr)[Math.floor(Math.random() * (pool.length ? pool : arr).length)];
};

export default function AxolotlCompanion({
  imageSrc = '/axolotl-mascot.png',
  enabled = true,
}) {
  const actorRef = useRef(null);
  const spriteRef = useRef(null);
  const shadowRef = useRef(null);
  const bubbleAnchorRef = useRef(null);

  const [uiState, setUiState] = useState(AXOLOTL_STATES.IDLE);
  const [speech, setSpeech] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isHiddenByUser, setIsHiddenByUser] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [puffs, setPuffs] = useState([]);

  const speechTimerRef = useRef(null);
  const lastSpeechRef = useRef('');
  const lastAutoSpeechRef = useRef(0);
  const puffIdRef = useRef(0);

  const getSpriteSize = () => {
    if (typeof window === 'undefined') return 88;
    if (window.innerWidth < 640) return 68;
    if (window.innerWidth < 1024) return 82;
    return 94;
  };

  const getGroundBottom = () => {
    if (typeof window === 'undefined') return 14;
    return window.innerWidth < 768 ? 72 : 12;
  };

  // Mutable simulation state updated inside requestAnimationFrame (avoids React re-render per frame)
  const simRef = useRef({
    state: AXOLOTL_STATES.WALKING,
    x: 120,
    yOffset: 0, // offset upward from ground rail (negative = higher up)
    targetX: 320,
    facing: 1, // -1 = facing left (natural art direction), 1 = facing right (flipped)
    vx: 0,
    stateTimer: 0,
    stateDuration: 3.2,
    elapsed: 0,
    lastTime: 0,
    gaitPhase: 0,
    blinkTimer: 2.8,
    blinkProgress: 0,
    jumpProgress: 0,
    startleTimer: 0,
    runawayMode: false,
    runawayEdge: 'right',
    peekEdge: 'right',
    peekYRatio: 0.72,
    peekDepth: 0, // 0 = hidden, 1 = peeking head/torso
    peekWaitReappear: false,
    clickCount: 0,
    pointerX: 0,
    pointerY: 0,
    hasPointer: false,
    hovered: false,
    curScaleX: 1,
    curScaleY: 1,
    curRotZ: 0,
    curRotY: 0,
    curTiltX: 0,
    curBobY: 0,
    nextPuffIn: 0,
    rafId: 0,
    initialized: false,
  });

  // Respect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener?.('change', update);
    return () => media.removeEventListener?.('change', update);
  }, []);

  const showSpeech = useCallback((pool, { force = false, duration = 2700 } = {}) => {
    const now = Date.now();
    if (!force && now - lastAutoSpeechRef.current < 10500) return;
    const text = Array.isArray(pool) ? pickRandom(pool, lastSpeechRef.current) : pool;
    if (!text) return;
    lastSpeechRef.current = text;
    if (!force) lastAutoSpeechRef.current = now;

    if (speechTimerRef.current) clearTimeout(speechTimerRef.current);
    setSpeech({ id: now, text });
    speechTimerRef.current = setTimeout(() => {
      setSpeech(null);
    }, duration);
  }, []);

  const spawnPuff = useCallback((x, bottomY, dir) => {
    const id = ++puffIdRef.current;
    setPuffs((prev) => [...prev.slice(-3), { id, x, bottomY, dx: -dir * (14 + Math.random() * 12) }]);
    setTimeout(() => {
      setPuffs((prev) => prev.filter((p) => p.id !== id));
    }, 580);
  }, []);

  const enterState = useCallback((nextState, customDuration) => {
    const s = simRef.current;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const size = getSpriteSize();
    const minX = 16;
    const maxX = Math.max(minX + 60, vw - size - 16);

    s.state = nextState;
    s.stateTimer = 0;
    setUiState(nextState);

    switch (nextState) {
      case AXOLOTL_STATES.IDLE:
        s.stateDuration = customDuration ?? randRange(2.2, 4.2);
        s.yOffset = 0;
        break;
      case AXOLOTL_STATES.WALKING: {
        let nextTarget = randRange(minX, maxX);
        if (Math.abs(nextTarget - s.x) < Math.min(160, (maxX - minX) * 0.45)) {
          nextTarget = s.x < (minX + maxX) / 2 ? randRange((minX + maxX) / 2, maxX) : randRange(minX, (minX + maxX) / 2);
        }
        s.targetX = clamp(nextTarget, minX, maxX);
        s.facing = s.targetX >= s.x ? 1 : -1;
        s.yOffset = 0;
        s.stateDuration = customDuration ?? 9;
        break;
      }
      case AXOLOTL_STATES.RUNNING:
        s.yOffset = 0;
        s.stateDuration = customDuration ?? 5;
        break;
      case AXOLOTL_STATES.LOOKING:
        s.stateDuration = customDuration ?? randRange(2.4, 3.6);
        s.yOffset = 0;
        break;
      case AXOLOTL_STATES.SITTING:
        s.stateDuration = customDuration ?? randRange(3.6, 5.8);
        s.yOffset = 0;
        break;
      case AXOLOTL_STATES.JUMPING:
        s.jumpProgress = 1;
        s.stateDuration = 0.78;
        s.yOffset = 0;
        break;
      case AXOLOTL_STATES.SLEEPING:
        s.stateDuration = customDuration ?? randRange(5.2, 8.2);
        s.yOffset = 0;
        break;
      case AXOLOTL_STATES.WAVING:
        s.stateDuration = customDuration ?? randRange(2.0, 2.8);
        s.yOffset = 0;
        if (Math.random() < 0.32) {
          showSpeech(AMBIENT_MESSAGES, { force: false });
        }
        break;
      case AXOLOTL_STATES.HIDING:
        s.stateDuration = customDuration ?? randRange(1.0, 1.9);
        break;
      case AXOLOTL_STATES.PEEKING:
        s.peekDepth = 0;
        s.stateDuration = customDuration ?? randRange(2.6, 3.8);
        // Peek from side edge in lower-middle or bottom area without overlapping center content
        s.peekYRatio = randRange(0.28, 0.72);
        if (Math.random() < 0.45) {
          showSpeech(PEEK_MESSAGES, { force: false });
        }
        break;
      default:
        s.stateDuration = 2.5;
        break;
    }
  }, [showSpeech]);

  const chooseNextAutonomousState = useCallback(() => {
    const s = simRef.current;

    if (s.state === AXOLOTL_STATES.HIDING) {
      // Occasionally reappear from the opposite edge
      if (Math.random() < 0.42) {
        s.peekEdge = s.peekEdge === 'left' ? 'right' : 'left';
      }
      enterState(AXOLOTL_STATES.PEEKING);
      return;
    }

    if (s.state === AXOLOTL_STATES.PEEKING) {
      if (s.peekWaitReappear || Math.random() < 0.25) {
        s.peekWaitReappear = false;
        s.peekEdge = s.peekEdge === 'left' ? 'right' : 'left';
        enterState(AXOLOTL_STATES.HIDING, randRange(0.8, 1.4));
        return;
      }
      // Step back onto the ground rail from the edge
      const vw = window.innerWidth;
      const size = getSpriteSize();
      s.x = s.peekEdge === 'left' ? -size * 0.35 : vw - size * 0.65;
      s.yOffset = 0;
      s.targetX = s.peekEdge === 'left' ? randRange(70, Math.min(280, vw * 0.4)) : randRange(Math.max(vw - 280, vw * 0.6), vw - size - 40);
      s.facing = s.peekEdge === 'left' ? 1 : -1;
      s.runawayMode = false;
      enterState(AXOLOTL_STATES.WALKING);
      s.targetX = s.peekEdge === 'left' ? randRange(70, Math.min(280, vw * 0.4)) : randRange(Math.max(vw - 280, vw * 0.6), vw - size - 40);
      s.facing = s.peekEdge === 'left' ? 1 : -1;
      return;
    }

    if (s.state === AXOLOTL_STATES.WALKING) {
      const r = Math.random();
      if (r < 0.24) enterState(AXOLOTL_STATES.IDLE);
      else if (r < 0.44) enterState(AXOLOTL_STATES.LOOKING);
      else if (r < 0.62) enterState(AXOLOTL_STATES.SITTING);
      else if (r < 0.76) enterState(AXOLOTL_STATES.JUMPING);
      else if (r < 0.88) enterState(AXOLOTL_STATES.WAVING);
      else if (r < 0.95) enterState(AXOLOTL_STATES.SLEEPING);
      else {
        // Occasionally wander off-screen to peek
        const vw = window.innerWidth;
        const size = getSpriteSize();
        s.peekEdge = s.x < vw / 2 ? 'left' : 'right';
        s.runawayEdge = s.peekEdge;
        s.targetX = s.peekEdge === 'left' ? -size - 28 : vw + 28;
        s.facing = s.peekEdge === 'left' ? -1 : 1;
        s.runawayMode = true;
        enterState(AXOLOTL_STATES.WALKING);
        s.targetX = s.peekEdge === 'left' ? -size - 28 : vw + 28;
        s.facing = s.peekEdge === 'left' ? -1 : 1;
      }
      return;
    }

    if (s.state === AXOLOTL_STATES.JUMPING) {
      enterState(Math.random() < 0.65 ? AXOLOTL_STATES.WALKING : AXOLOTL_STATES.IDLE);
      return;
    }

    // From IDLE, LOOKING, SITTING, WAVING, SLEEPING -> mostly walk again or do a brief quirk
    const r = Math.random();
    if (r < 0.68) enterState(AXOLOTL_STATES.WALKING);
    else if (r < 0.82) enterState(AXOLOTL_STATES.LOOKING);
    else if (r < 0.92) enterState(AXOLOTL_STATES.JUMPING);
    else enterState(AXOLOTL_STATES.WAVING);
  }, [enterState]);

  // Pointer awareness (subtle nearby glance, does NOT chase cursor across page)
  useEffect(() => {
    const onPointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      simRef.current.pointerX = e.clientX;
      simRef.current.pointerY = e.clientY;
      simRef.current.hasPointer = true;
    };
    const onPointerLeave = () => {
      simRef.current.hasPointer = false;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, []);

  // Main animation & state-machine loop
  useEffect(() => {
    if (!enabled || isHiddenByUser) return undefined;

    const s = simRef.current;
    if (!s.initialized && typeof window !== 'undefined') {
      const vw = window.innerWidth;
      const size = getSpriteSize();
      s.x = clamp(vw * 0.18, 24, Math.max(40, vw - size - 40));
      s.targetX = clamp(vw * 0.62, 40, Math.max(60, vw - size - 40));
      s.facing = s.targetX >= s.x ? 1 : -1;
      s.curScaleX = -s.facing;
      s.initialized = true;
      enterState(AXOLOTL_STATES.WALKING);
    }

    if (reducedMotion || isPaused) {
      // Position cleanly in resting spot without continuous motion
      if (actorRef.current) {
        const bottom = getGroundBottom();
        actorRef.current.style.transform = `translate3d(${Math.round(s.x)}px, ${-bottom}px, 0)`;
      }
      if (spriteRef.current) {
        spriteRef.current.style.transform = `scaleX(${s.facing === 1 ? -1 : 1})`;
      }
      return undefined;
    }

    let alive = true;

    const tick = (now) => {
      if (!alive) return;
      if (document.hidden) {
        s.rafId = 0;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - (s.lastTime || now)) / 1000));
      s.lastTime = now;
      s.elapsed += dt;
      s.stateTimer += dt;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const size = getSpriteSize();
      const groundBottom = getGroundBottom();

      // Keep character inside viewport bounds on window resize when not off-screen
      if (
        s.state !== AXOLOTL_STATES.HIDING &&
        s.state !== AXOLOTL_STATES.PEEKING &&
        !s.runawayMode
      ) {
        s.x = clamp(s.x, 12, Math.max(12, vw - size - 12));
        s.targetX = clamp(s.targetX, 16, Math.max(16, vw - size - 16));
      }

      // Blink timer (occasional natural blink squish)
      s.blinkTimer -= dt;
      if (s.blinkTimer <= 0) {
        s.blinkProgress = 1;
        s.blinkTimer = randRange(2.8, 5.8);
      }
      if (s.blinkProgress > 0) {
        s.blinkProgress = Math.max(0, s.blinkProgress - dt * 5.5);
      }

      // Startle pre-runaway pop
      if (s.startleTimer > 0) {
        s.startleTimer = Math.max(0, s.startleTimer - dt);
        if (s.startleTimer === 0 && s.runawayMode) {
          s.facing = s.runawayEdge === 'left' ? -1 : 1;
          s.targetX = s.runawayEdge === 'left' ? -size - 30 : vw + 30;
          enterState(AXOLOTL_STATES.RUNNING);
        }
      }

      let targetBobY = Math.sin(s.elapsed * 2.4) * 1.8;
      let targetRotZ = 0;
      let targetRotY = 0;
      let targetTiltX = 0;
      let targetScaleY = 1 + Math.sin(s.elapsed * 2.4 + 0.5) * 0.015;
      let targetScaleX = 1 / Math.sqrt(targetScaleY);
      let renderYBottom = groundBottom;

      // State-specific kinematics
      if (s.state === AXOLOTL_STATES.WALKING) {
        const dx = s.targetX - s.x;
        const speed = vw < 640 ? 58 : 78;
        if (Math.abs(dx) <= speed * dt + 2) {
          s.x = s.targetX;
          if (s.runawayMode) {
            s.runawayMode = false;
            s.peekEdge = s.runawayEdge;
            enterState(AXOLOTL_STATES.HIDING);
          } else {
            chooseNextAutonomousState();
          }
        } else {
          const dir = dx > 0 ? 1 : -1;
          s.facing = dir;
          s.x += dir * speed * dt;
          s.gaitPhase += dt * 9.5;
          const step = Math.abs(Math.sin(s.gaitPhase));
          targetBobY = -step * 6.5;
          targetRotZ = Math.sin(s.gaitPhase) * 4.5;
          targetScaleY = 1 + (step - 0.4) * 0.045;
          targetScaleX = 1 / Math.sqrt(targetScaleY);
        }
      } else if (s.state === AXOLOTL_STATES.RUNNING) {
        const dx = s.targetX - s.x;
        const speed = vw < 640 ? 250 : 340;
        s.nextPuffIn -= dt;
        if (s.nextPuffIn <= 0 && s.x > 0 && s.x < vw - size) {
          spawnPuff(s.x + size * 0.5, groundBottom + 4, s.facing);
          s.nextPuffIn = 0.11;
        }

        if (Math.abs(dx) <= speed * dt + 4) {
          s.x = s.targetX;
          s.peekEdge = s.runawayEdge;
          s.runawayMode = false;
          enterState(AXOLOTL_STATES.HIDING, randRange(0.95, 1.65));
        } else {
          const dir = dx > 0 ? 1 : -1;
          s.facing = dir;
          s.x += dir * speed * dt;
          s.gaitPhase += dt * 19;
          const step = Math.abs(Math.sin(s.gaitPhase));
          targetBobY = -step * 11;
          targetRotZ = Math.sin(s.gaitPhase) * 7 + dir * 9;
          targetScaleY = 0.94 + step * 0.08;
          targetScaleX = 1.05 - step * 0.04;
        }
      } else if (s.state === AXOLOTL_STATES.LOOKING) {
        const t = s.stateTimer;
        targetRotY = Math.sin(t * 2.4) * 20;
        targetRotZ = Math.sin(t * 2.4) * 5;
        if (t > s.stateDuration * 0.5 && t < s.stateDuration * 0.5 + dt * 2) {
          s.facing = -s.facing;
        }
        if (s.stateTimer >= s.stateDuration) chooseNextAutonomousState();
      } else if (s.state === AXOLOTL_STATES.SITTING) {
        targetBobY = 4;
        targetScaleY = 0.93 + Math.sin(s.elapsed * 1.8) * 0.014;
        targetScaleX = 1.05;
        if (s.stateTimer >= s.stateDuration) chooseNextAutonomousState();
      } else if (s.state === AXOLOTL_STATES.JUMPING) {
        s.jumpProgress = Math.max(0, 1 - s.stateTimer / s.stateDuration);
        const p = 1 - s.jumpProgress;
        const arc = Math.sin(p * Math.PI);
        targetBobY = -arc * 38;
        targetScaleY = p < 0.18 ? 0.86 : p > 0.85 ? 0.88 : 1.07;
        targetScaleX = 1 / Math.sqrt(targetScaleY);
        targetRotZ = Math.sin(p * Math.PI * 2) * 5;
        if (s.stateTimer >= s.stateDuration) chooseNextAutonomousState();
      } else if (s.state === AXOLOTL_STATES.SLEEPING) {
        targetBobY = 5 + Math.sin(s.elapsed * 1.1) * 1.2;
        targetScaleY = 0.91 + Math.sin(s.elapsed * 1.1) * 0.015;
        targetScaleX = 1.06;
        targetRotZ = s.facing * -5;
        targetTiltX = -8;
        if (s.stateTimer >= s.stateDuration) chooseNextAutonomousState();
      } else if (s.state === AXOLOTL_STATES.WAVING) {
        targetBobY = -Math.abs(Math.sin(s.elapsed * 6.5)) * 4;
        targetRotZ = Math.sin(s.elapsed * 9.5) * 9;
        if (s.stateTimer >= s.stateDuration) chooseNextAutonomousState();
      } else if (s.state === AXOLOTL_STATES.HIDING) {
        s.x = s.peekEdge === 'left' ? -size - 34 : vw + 34;
        targetBobY = 0;
        if (s.stateTimer >= s.stateDuration) chooseNextAutonomousState();
      } else if (s.state === AXOLOTL_STATES.PEEKING) {
        // Slide head & upper body partially in from the screen edge at peekYRatio
        const peekDuration = s.stateDuration;
        const p = s.stateTimer / peekDuration;
        let peekAmt = 1;
        if (p < 0.25) peekAmt = p / 0.25;
        else if (p > 0.78) peekAmt = Math.max(0, (1 - p) / 0.22);
        const smoothPeek = peekAmt * peekAmt * (3 - 2 * peekAmt);

        const visibleFraction = 0.56 * smoothPeek;
        s.x = s.peekEdge === 'left'
          ? -size + size * visibleFraction
          : vw - size * visibleFraction;
        s.facing = s.peekEdge === 'left' ? 1 : -1;
        renderYBottom = Math.round(clamp(vh * (1 - s.peekYRatio), groundBottom + 30, vh - size - 60));

        // Tilt inward from the edge like peeking around a corner
        targetRotZ = (s.peekEdge === 'left' ? 24 : -24) + Math.sin(s.elapsed * 2.5) * 3.5;
        targetRotY = (s.peekEdge === 'left' ? 12 : -12);
        targetBobY = Math.sin(s.elapsed * 2.1) * 2;

        if (s.stateTimer >= peekDuration) chooseNextAutonomousState();
      }

      // Startled bounce override
      if (s.startleTimer > 0) {
        const sp = 1 - s.startleTimer / 0.26;
        targetBobY = -Math.sin(sp * Math.PI) * 18;
        targetScaleY = 1.12;
        targetScaleX = 0.91;
      }

      // Subtle cursor reaction when cursor is nearby (does not follow cursor continuously)
      if (
        s.hasPointer &&
        s.state !== AXOLOTL_STATES.HIDING &&
        s.state !== AXOLOTL_STATES.RUNNING &&
        s.state !== AXOLOTL_STATES.SLEEPING
      ) {
        const centerX = s.x + size / 2;
        const centerY = vh - renderYBottom - size / 2;
        const dist = Math.hypot(s.pointerX - centerX, s.pointerY - centerY);
        if (dist < 220) {
          const proximity = 1 - dist / 220;
          const dx = clamp((s.pointerX - centerX) / 140, -1, 1);
          const dy = clamp((s.pointerY - centerY) / 140, -1, 1);
          targetRotY += dx * 15 * proximity;
          targetTiltX += -dy * 10 * proximity;
        }
      }

      // Hover curiosity tilt
      if (s.hovered && s.state !== AXOLOTL_STATES.HIDING) {
        targetRotZ += s.facing * -7;
        targetScaleX *= 1.04;
        targetScaleY *= 1.04;
        targetBobY -= 2.5;
      }

      // Natural eye-blink micro squish (except while sleeping)
      if (s.blinkProgress > 0 && s.state !== AXOLOTL_STATES.SLEEPING) {
        const b = Math.sin(s.blinkProgress * Math.PI);
        targetScaleY *= 1 - b * 0.045;
        targetScaleX *= 1 + b * 0.025;
      }

      // Smooth spring interpolation
      const ease = 1 - Math.exp(-11 * dt);
      const flipTarget = s.facing === 1 ? -1 : 1; // native image faces left (-1)
      s.curScaleX += (flipTarget * targetScaleX - s.curScaleX) * ease;
      s.curScaleY += (targetScaleY - s.curScaleY) * ease;
      s.curRotZ += (targetRotZ - s.curRotZ) * ease;
      s.curRotY += (targetRotY - s.curRotY) * ease;
      s.curTiltX += (targetTiltX - s.curTiltX) * ease;
      s.curBobY += (targetBobY - s.curBobY) * ease;

      if (actorRef.current) {
        actorRef.current.style.transform = `translate3d(${s.x.toFixed(1)}px, ${(-renderYBottom + s.curBobY).toFixed(1)}px, 0)`;
      }

      if (spriteRef.current) {
        spriteRef.current.style.transform = `perspective(520px) rotateX(${s.curTiltX.toFixed(2)}deg) rotateY(${s.curRotY.toFixed(2)}deg) rotateZ(${s.curRotZ.toFixed(2)}deg) scale(${s.curScaleX.toFixed(4)}, ${s.curScaleY.toFixed(4)})`;
      }

      if (shadowRef.current) {
        const isPeekingOrHiding = s.state === AXOLOTL_STATES.PEEKING || s.state === AXOLOTL_STATES.HIDING;
        const heightFactor = clamp(1 - Math.abs(s.curBobY) / 48, 0.45, 1);
        shadowRef.current.style.opacity = isPeekingOrHiding ? '0' : ((s.hovered ? 0.36 : 0.24) * heightFactor).toFixed(3);
        shadowRef.current.style.transform = `scaleX(${heightFactor.toFixed(3)})`;
      }

      if (bubbleAnchorRef.current) {
        // Keep speech bubble inside viewport bounds
        const maxLeft = vw - 220;
        const bubbleX = clamp(s.x + size / 2, 110, Math.max(110, maxLeft));
        const bubbleBottom = renderYBottom + size + 10 - Math.min(0, s.curBobY);
        bubbleAnchorRef.current.style.transform = `translate3d(${bubbleX.toFixed(1)}px, ${(-bubbleBottom).toFixed(1)}px, 0) translateX(-50%)`;
      }

      s.rafId = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!simRef.current.rafId && !document.hidden) {
        simRef.current.lastTime = performance.now();
        simRef.current.rafId = requestAnimationFrame(tick);
      }
    };

    const onVisibility = () => {
      if (!document.hidden) start();
    };

    document.addEventListener('visibilitychange', onVisibility);
    start();

    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', onVisibility);
      if (simRef.current.rafId) {
        cancelAnimationFrame(simRef.current.rafId);
        simRef.current.rafId = 0;
      }
    };
  }, [enabled, isHiddenByUser, isPaused, reducedMotion, enterState, chooseNextAutonomousState, spawnPuff]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (speechTimerRef.current) clearTimeout(speechTimerRef.current);
    };
  }, []);

  const handleClick = (e) => {
    e.stopPropagation();
    const s = simRef.current;
    s.clickCount += 1;

    if (reducedMotion || isPaused) {
      showSpeech(CLICK_MESSAGES, { force: true });
      return;
    }

    // If clicked while peeking, duck back in playfully and peek from other edge!
    if (s.state === AXOLOTL_STATES.PEEKING) {
      showSpeech('You found me!', { force: true });
      s.peekWaitReappear = true;
      s.peekEdge = s.peekEdge === 'left' ? 'right' : 'left';
      enterState(AXOLOTL_STATES.HIDING, randRange(0.9, 1.4));
      return;
    }

    if (s.state === AXOLOTL_STATES.RUNNING || s.state === AXOLOTL_STATES.HIDING) return;

    const vw = window.innerWidth;
    const size = getSpriteSize();
    const centerX = s.x + size / 2;

    // On subsequent clicks, occasionally dart to the opposite edge for variety
    const preferOpposite = s.clickCount % 3 === 0;
    let edge = centerX < vw / 2 ? 'left' : 'right';
    if (preferOpposite) edge = edge === 'left' ? 'right' : 'left';

    s.runawayEdge = edge;
    s.runawayMode = true;
    s.startleTimer = 0.26;
    s.facing = edge === 'left' ? -1 : 1;

    if (s.clickCount === 1 || Math.random() < 0.72) {
      showSpeech(CLICK_MESSAGES, { force: true });
    }
  };

  if (!enabled) return null;

  return (
    <>
      {/* Full-viewport non-blocking roaming stage */}
      {!isHiddenByUser && (
        <div
          className="fixed inset-0 z-40 pointer-events-none overflow-hidden select-none"
          aria-live="polite"
        >
          {/* Running dust puffs */}
          {puffs.map((puff) => (
            <span
              key={puff.id}
              className="axolotl-puff fixed bottom-0 left-0 w-2.5 h-2.5 rounded-full bg-[#a3f036]/70 pointer-events-none"
              style={{
                left: `${puff.x}px`,
                bottom: `${puff.bottomY}px`,
                '--puff-dx': `${puff.dx}px`,
              }}
            />
          ))}

          {/* Speech Bubble anchored above character & clamped inside viewport */}
          <div ref={bubbleAnchorRef} className="fixed bottom-0 left-0 z-50 pointer-events-none">
            <AnimatePresence>
              {speech && (
                <motion.div
                  key={speech.id}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.92 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="bg-white/95 backdrop-blur-md text-neutral-900 border border-neutral-900 rounded-2xl px-3 py-1.5 shadow-[2px_3px_0px_0px_#a3f036] flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#82cf17] flex-shrink-0" />
                  <span className="font-sans font-semibold text-[11px] sm:text-xs text-neutral-900">
                    {speech.text}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Roaming Character Actor */}
          <div
            ref={actorRef}
            className="fixed bottom-0 left-0 will-change-transform pointer-events-none"
          >
            <button
              type="button"
              onClick={handleClick}
              onMouseEnter={() => {
                setIsHovered(true);
                simRef.current.hovered = true;
              }}
              onMouseLeave={() => {
                setIsHovered(false);
                simRef.current.hovered = false;
              }}
              aria-label="Interactive roaming axolotl companion. Click to play."
              className="pointer-events-auto relative cursor-pointer bg-transparent border-0 p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a3f036] rounded-full"
            >
              {/* Sleeping indicator */}
              <AnimatePresence>
                {uiState === AXOLOTL_STATES.SLEEPING && !isPaused && !reducedMotion && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="axolotl-sleep-z absolute -top-3 right-2 text-[11px] font-sans font-bold text-[#5a8f10] pointer-events-none"
                  >
                    zz
                  </motion.span>
                )}
              </AnimatePresence>

              {/* Character Artwork */}
              <div
                ref={spriteRef}
                className="relative w-[68px] h-[68px] sm:w-[82px] sm:h-[82px] lg:w-[94px] lg:h-[94px] will-change-transform origin-bottom"
              >
                <img
                  src={imageSrc}
                  alt="Neon-green axolotl portfolio companion"
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.16)]"
                  style={{
                    filter:
                      uiState === AXOLOTL_STATES.SLEEPING
                        ? 'brightness(0.94) saturate(0.92)'
                        : isHovered
                          ? 'brightness(1.05) saturate(1.08)'
                          : undefined,
                    transition: 'filter 0.25s ease',
                  }}
                />
              </div>

              {/* Subtle green ambient floor glow */}
              <div
                ref={shadowRef}
                aria-hidden="true"
                className="mx-auto -mt-2 w-[66%] h-2.5 rounded-full pointer-events-none"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(163, 240, 54, 0.72) 0%, rgba(130, 207, 23, 0.24) 58%, transparent 82%)',
                  filter: 'blur(3.5px)',
                  opacity: 0.24,
                }}
              />
            </button>
          </div>
        </div>
      )}

      {/* Discreet Companion Controls (pause / hide / wake) */}
      <div className="fixed bottom-[74px] left-2.5 md:bottom-3 md:left-3 z-40 flex items-center gap-1 opacity-55 hover:opacity-100 focus-within:opacity-100 transition-opacity">
        {!isHiddenByUser ? (
          <>
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              title={isPaused ? 'Resume companion' : 'Pause companion'}
              aria-label={isPaused ? 'Resume axolotl companion' : 'Pause axolotl companion'}
              className="w-6 h-6 rounded-full bg-white/85 backdrop-blur-sm border border-neutral-300 text-neutral-700 hover:text-black hover:border-black flex items-center justify-center shadow-xs transition-colors cursor-pointer"
            >
              {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsHiddenByUser(true);
                setSpeech(null);
              }}
              title="Hide companion"
              aria-label="Hide axolotl companion"
              className="w-6 h-6 rounded-full bg-white/85 backdrop-blur-sm border border-neutral-300 text-neutral-700 hover:text-black hover:border-black flex items-center justify-center shadow-xs transition-colors cursor-pointer"
            >
              <EyeOff className="w-3 h-3" />
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => {
              setIsHiddenByUser(false);
              setIsPaused(false);
            }}
            title="Show axolotl companion"
            aria-label="Show axolotl companion"
            className="px-2 py-1 rounded-full bg-white/90 backdrop-blur-sm border border-neutral-300 text-neutral-700 hover:text-black hover:border-black flex items-center gap-1 text-[10px] font-sans font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <Sparkles className="w-3 h-3 text-[#6db30d]" />
            <span>Axolotl</span>
          </button>
        )}
      </div>
    </>
  );
}
