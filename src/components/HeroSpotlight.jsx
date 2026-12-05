import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';

const SIM_RES = 160;

const QUAD_VERTEX = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

// 2D Viscous Fluid + Ripple Simulation Shader (UnsignedByte-safe packing)
// R: fluid density [0..1]
// G: wave ripple height (0.5 = neutral)
// B: velocity X (0.5 = 0)
// A: velocity Y (0.5 = 0)
const SIM_FRAGMENT = `
precision highp float;

uniform sampler2D uPrevSim;
uniform vec2 uTexel;
uniform vec2 uMouse;
uniform vec2 uPrevMouse;
uniform vec2 uResolution;
uniform float uRadius;
uniform float uActive;
uniform float uTime;
uniform float uDt;

varying vec2 vUv;

float segDist(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h);
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

void main() {
  vec4 center = texture2D(uPrevSim, vUv);
  vec2 vel = (center.ba - 0.5) * 2.0;

  // Advect fluid density & velocity along fluid flow
  vec2 advectUv = clamp(vUv - vel * uDt * 0.42, 0.0, 1.0);
  vec4 adv = texture2D(uPrevSim, advectUv);

  // Sample neighbors for viscous diffusion & ripple propagation
  vec4 l = texture2D(uPrevSim, vUv - vec2(uTexel.x, 0.0));
  vec4 r = texture2D(uPrevSim, vUv + vec2(uTexel.x, 0.0));
  vec4 d = texture2D(uPrevSim, vUv - vec2(0.0, uTexel.y));
  vec4 u = texture2D(uPrevSim, vUv + vec2(0.0, uTexel.y));

  float avgDensity = (l.r + r.r + d.r + u.r) * 0.25;
  float avgWave = (l.g + r.g + d.g + u.g) * 0.25;
  vec2 avgVel = ((l.ba + r.ba + d.ba + u.ba) * 0.25 - 0.5) * 2.0;

  // Viscous blend + gentle curl turbulence
  float density = mix(adv.r, avgDensity, 0.24);
  float curlAngle = (noise2(vUv * 6.5 + vec2(uTime * 0.35, -uTime * 0.28)) - 0.5) * 6.2831;
  vec2 swirl = vec2(cos(curlAngle), sin(curlAngle)) * 0.06 * density;
  vec2 nextVel = mix((adv.ba - 0.5) * 2.0, avgVel, 0.25) + swirl * uDt;

  // Wave ripple propagation around 0.5 neutral
  float wave = mix(center.g, avgWave, 0.45);
  wave = 0.5 + (wave - 0.5) * pow(0.18, uDt);

  // Natural liquid evaporation / settling
  float decayRate = uActive > 0.5 ? 0.52 : 0.14;
  density *= pow(decayRate, uDt);
  nextVel *= pow(0.16, uDt);

  // Inject liquid & momentum along pointer capsule
  if (uActive > 0.5) {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = vec2(vUv.x * aspect, vUv.y);
    vec2 m1 = vec2(uMouse.x * aspect, uMouse.y);
    vec2 m0 = vec2(uPrevMouse.x * aspect, uPrevMouse.y);

    float dist = segDist(p, m0, m1);
    float normR = uRadius / max(uResolution.y, 1.0);

    // Organic wavy brush radius
    float wobble = (noise2(vUv * 10.0 + uTime * 1.6) - 0.5) * 0.28;
    float brushR = normR * (1.0 + wobble);
    float inject = smoothstep(brushR, brushR * 0.15, dist);

    density = max(density, inject * 0.96);

    vec2 moveDelta = (uMouse - uPrevMouse);
    float moveSpeed = length(moveDelta);
    vec2 impulse = clamp(moveDelta * 18.0, -0.95, 0.95);
    nextVel = mix(nextVel, impulse, inject * 0.72);

    // Concentric ripple ring around cursor edge
    float ring = exp(-pow((dist - brushR * 0.72) / max(brushR * 0.28, 0.01), 2.0));
    float rippleBoost = clamp(moveSpeed * 12.0, 0.12, 0.45);
    wave += ring * rippleBoost * 0.35;
  }

  density = clamp(density, 0.0, 1.0);
  wave = clamp(wave, 0.0, 1.0);
  nextVel = clamp(nextVel, -1.0, 1.0);

  gl_FragColor = vec4(density, wave, nextVel * 0.5 + 0.5);
}
`;

// Display Shader: Refractions, Glossy Liquid Meniscus & Full-Color Portrait Reveal
const DISPLAY_FRAGMENT = `
precision highp float;

uniform sampler2D uPortrait;
uniform sampler2D uSimTex;
uniform vec2 uResolution;
uniform vec2 uImageSize;
uniform vec2 uSimTexel;
uniform float uTime;

varying vec2 vUv;

vec2 coverTopUV(vec2 uv, vec2 boxSize, vec2 imgSize) {
  float boxAspect = boxSize.x / max(boxSize.y, 1.0);
  float imgAspect = imgSize.x / max(imgSize.y, 1.0);
  vec2 scale = vec2(1.0);
  if (boxAspect > imgAspect) {
    scale.y = imgAspect / boxAspect;
  } else {
    scale.x = boxAspect / imgAspect;
  }
  float u = (uv.x - 0.5) * scale.x + 0.5;
  float v = 1.0 - (1.0 - uv.y) * scale.y;
  return vec2(u, v);
}

float liquidHeight(vec2 uv) {
  vec4 s = texture2D(uSimTex, uv);
  return s.r + (s.g - 0.5) * 0.48;
}

void main() {
  vec4 sim = texture2D(uSimTex, vUv);
  float hL = liquidHeight(vUv - vec2(uSimTexel.x, 0.0));
  float hR = liquidHeight(vUv + vec2(uSimTexel.x, 0.0));
  float hD = liquidHeight(vUv - vec2(0.0, uSimTexel.y));
  float hU = liquidHeight(vUv + vec2(0.0, uSimTexel.y));

  vec2 grad = vec2(hR - hL, hU - hD);
  float h = sim.r + (sim.g - 0.5) * 0.22;

  // Crisp, organic surface-tension liquid boundary
  float liquidMask = smoothstep(0.14, 0.36, h);
  if (liquidMask <= 0.002) discard;

  vec2 baseUV = coverTopUV(vUv, uResolution, uImageSize);
  vec4 basePortrait = texture2D(uPortrait, clamp(baseUV, 0.0, 1.0));
  if (basePortrait.a <= 0.01) discard;

  // Water refraction along the liquid wave normal
  vec2 refractOffset = -grad * 0.055 * liquidMask;
  vec2 refractedUV = clamp(baseUV + refractOffset, 0.001, 0.999);
  vec4 colorSample = texture2D(uPortrait, refractedUV);

  // Match color layer brightness(1.05) + saturate(1.25)
  vec3 col = colorSample.rgb * 1.05;
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(lum), col, 1.25);

  // Subtle glossy specular highlight on liquid waves & rim
  vec3 normal = normalize(vec3(-grad * 6.5, 1.0));
  vec3 lightDir = normalize(vec3(-0.35, 0.55, 0.8));
  float spec = pow(max(dot(normal, lightDir), 0.0), 26.0);
  float rim = smoothstep(0.12, 0.28, h) * (1.0 - smoothstep(0.28, 0.65, h));
  col += vec3(0.95, 1.0, 0.92) * (spec * 0.26 + rim * 0.08);

  float outAlpha = liquidMask * min(basePortrait.a, colorSample.a);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), outAlpha);
}
`;

export default function HeroSpotlight({ imageSrc, alt = 'Renukaradhya Odeyar' }) {
  const wrapperRef = useRef(null);
  const canvasRef = useRef(null);
  const touchTimerRef = useRef(null);

  const stateRef = useRef({
    active: false,
    mouseX: 0.5,
    mouseY: 0.5,
    prevMouseX: 0.5,
    prevMouseY: 0.5,
    radius: 118,
    coolDown: 0,
    visible: true,
    reducedMotion: false,
    startLoop: null,
  });

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return undefined;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    stateRef.current.reducedMotion = reducedMotion;

    const updateRadius = () => {
      stateRef.current.radius = window.innerWidth < 640 ? 84 : 118;
    };
    updateRadius();
    window.addEventListener('resize', updateRadius);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return () => window.removeEventListener('resize', updateRadius);
    }

    renderer.setClearColor(0x000000, 0);

    const rtOpts = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      depthBuffer: false,
      stencilBuffer: false,
    };

    let rtA = new THREE.WebGLRenderTarget(SIM_RES, SIM_RES, rtOpts);
    let rtB = new THREE.WebGLRenderTarget(SIM_RES, SIM_RES, rtOpts);

    // Initialize simulation render targets to neutral (density=0, wave=0.5, vel=0.5)
    const initScene = new THREE.Scene();
    const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const initMat = new THREE.ShaderMaterial({
      vertexShader: QUAD_VERTEX,
      fragmentShader: 'void main() { gl_FragColor = vec4(0.0, 0.5, 0.5, 0.5); }',
      depthTest: false,
      depthWrite: false,
    });
    initScene.add(new THREE.Mesh(quadGeo, initMat));
    renderer.setRenderTarget(rtA);
    renderer.render(initScene, orthoCam);
    renderer.setRenderTarget(rtB);
    renderer.render(initScene, orthoCam);
    renderer.setRenderTarget(null);
    initMat.dispose();

    const simUniforms = {
      uPrevSim: { value: rtA.texture },
      uTexel: { value: new THREE.Vector2(1 / SIM_RES, 1 / SIM_RES) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uPrevMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uRadius: { value: stateRef.current.radius },
      uActive: { value: 0 },
      uTime: { value: 0 },
      uDt: { value: 1 / 60 },
    };

    const simMat = new THREE.ShaderMaterial({
      uniforms: simUniforms,
      vertexShader: QUAD_VERTEX,
      fragmentShader: SIM_FRAGMENT,
      depthTest: false,
      depthWrite: false,
    });
    const simScene = new THREE.Scene();
    simScene.add(new THREE.Mesh(quadGeo, simMat));

    const portraitTex = new THREE.Texture();
    portraitTex.colorSpace = THREE.SRGBColorSpace;
    portraitTex.minFilter = THREE.LinearFilter;
    portraitTex.magFilter = THREE.LinearFilter;

    const displayUniforms = {
      uPortrait: { value: portraitTex },
      uSimTex: { value: rtB.texture },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uImageSize: { value: new THREE.Vector2(410, 450) },
      uSimTexel: { value: new THREE.Vector2(1 / SIM_RES, 1 / SIM_RES) },
      uTime: { value: 0 },
    };

    const displayMat = new THREE.ShaderMaterial({
      uniforms: displayUniforms,
      vertexShader: QUAD_VERTEX,
      fragmentShader: DISPLAY_FRAGMENT,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const displayScene = new THREE.Scene();
    displayScene.add(new THREE.Mesh(quadGeo, displayMat));

    let alive = true;
    let imageReady = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!alive) return;
      portraitTex.image = img;
      portraitTex.needsUpdate = true;
      displayUniforms.uImageSize.value.set(img.naturalWidth || 410, img.naturalHeight || 450);
      imageReady = true;
      stateRef.current.startLoop?.();
    };
    img.src = imageSrc;

    const resize = () => {
      const w = Math.max(1, wrapper.clientWidth);
      const h = Math.max(1, wrapper.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      simUniforms.uResolution.value.set(w, h);
      displayUniforms.uResolution.value.set(w, h);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(wrapper);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      stateRef.current.visible = entry.isIntersecting;
      if (entry.isIntersecting && (stateRef.current.active || stateRef.current.coolDown > 0)) {
        stateRef.current.startLoop?.();
      }
    });
    intersectionObserver.observe(wrapper);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now) => {
      rafId = 0;
      if (!alive) return;
      const s = stateRef.current;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      if (s.active) {
        s.coolDown = 2.6;
      } else {
        s.coolDown = Math.max(0, s.coolDown - dt);
      }

      if (imageReady && !s.reducedMotion) {
        simUniforms.uPrevSim.value = rtA.texture;
        simUniforms.uMouse.value.set(s.mouseX, s.mouseY);
        simUniforms.uPrevMouse.value.set(s.prevMouseX, s.prevMouseY);
        simUniforms.uRadius.value = s.radius;
        simUniforms.uActive.value = s.active ? 1 : 0;
        simUniforms.uTime.value = elapsed;
        simUniforms.uDt.value = dt;

        s.prevMouseX = s.mouseX;
        s.prevMouseY = s.mouseY;

        renderer.setRenderTarget(rtB);
        renderer.render(simScene, orthoCam);

        displayUniforms.uSimTex.value = rtB.texture;
        displayUniforms.uTime.value = elapsed;
        renderer.setRenderTarget(null);
        renderer.render(displayScene, orthoCam);

        const tmp = rtA;
        rtA = rtB;
        rtB = tmp;
      }

      if (s.visible && !document.hidden && (s.active || s.coolDown > 0)) {
        rafId = requestAnimationFrame(tick);
      } else if (s.coolDown <= 0) {
        renderer.setRenderTarget(null);
        renderer.clear();
      }
    };

    const startLoop = () => {
      if (rafId || !alive || !stateRef.current.visible || document.hidden) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };
    stateRef.current.startLoop = startLoop;

    const onVisibility = () => {
      if (!document.hidden && (stateRef.current.active || stateRef.current.coolDown > 0)) {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      alive = false;
      stateRef.current.startLoop = null;
      if (rafId) cancelAnimationFrame(rafId);
      if (touchTimerRef.current) clearTimeout(touchTimerRef.current);
      window.removeEventListener('resize', updateRadius);
      document.removeEventListener('visibilitychange', onVisibility);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      quadGeo.dispose();
      simMat.dispose();
      displayMat.dispose();
      portraitTex.dispose();
      rtA.dispose();
      rtB.dispose();
      renderer.dispose();
    };
  }, [imageSrc]);

  const updatePointer = (clientX, clientY, isEnter = false) => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    const nx = Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(rect.width, 1)));
    const ny = Math.min(1, Math.max(0, 1 - (clientY - rect.top) / Math.max(rect.height, 1)));
    const s = stateRef.current;

    if (isEnter || (!s.active && s.coolDown <= 0)) {
      s.prevMouseX = nx;
      s.prevMouseY = ny;
    }
    s.mouseX = nx;
    s.mouseY = ny;
    s.active = true;
    s.coolDown = 2.6;
    s.startLoop?.();
  };

  const handleMouseEnter = (e) => {
    updatePointer(e.clientX, e.clientY, true);
  };

  const handleMouseMove = (e) => {
    updatePointer(e.clientX, e.clientY, false);
  };

  const handleMouseLeave = () => {
    stateRef.current.active = false;
    stateRef.current.startLoop?.();
  };

  const handleTouchStart = (e) => {
    if (!e.touches[0]) return;
    if (touchTimerRef.current) clearTimeout(touchTimerRef.current);
    updatePointer(e.touches[0].clientX, e.touches[0].clientY, true);
  };

  const handleTouchMove = (e) => {
    if (!e.touches[0]) return;
    if (touchTimerRef.current) clearTimeout(touchTimerRef.current);
    updatePointer(e.touches[0].clientX, e.touches[0].clientY, false);
  };

  const handleTouchEnd = () => {
    if (touchTimerRef.current) clearTimeout(touchTimerRef.current);
    touchTimerRef.current = setTimeout(() => {
      stateRef.current.active = false;
      stateRef.current.startLoop?.();
    }, 450);
  };

  return (
    <div className="relative flex justify-center items-end w-full select-none z-20 md:z-30">
      <div
        ref={wrapperRef}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="relative inline-block cursor-crosshair overflow-hidden touch-none"
      >
        {/* Layer 1: Base Black and White Grayscale Image */}
        <img
          src={imageSrc}
          alt={alt}
          className="block w-[220px] xs:w-[250px] sm:w-[320px] md:w-[370px] lg:w-[410px] h-[255px] xs:h-[290px] sm:h-[360px] md:h-[410px] lg:h-[450px] object-cover object-top filter grayscale contrast-[1.15] brightness-[0.95] drop-shadow-[0_15px_30px_rgba(0,0,0,0.18)] pointer-events-auto"
        />

        {/* Layer 2: WebGL 2D Fluid Simulation + Refraction Color Reveal */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none block"
        />
      </div>
    </div>
  );
}
