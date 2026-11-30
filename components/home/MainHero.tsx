'use client';

import React from 'react';

const col1Images = [
  '/hero%20section/c3704644895e682030e64e6b28158764.jpg',
  '/story/ccstory23.jpg',
  '/hero%20section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
  '/hero%20section/389b2411a02123d77893478f9f904dee.jpg',
  '/hero%20section/c3704644895e682030e64e6b28158764.jpg',
  '/story/ccstory23.jpg',
  '/hero%20section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
  '/hero%20section/389b2411a02123d77893478f9f904dee.jpg',
];

const col2Images = [
  '/hero%20section/e2d1f099b04a18a0449fd8992bf96653.jpg',
  '/hero%20section/389b2411a02123d77893478f9f904dee.jpg',
  '/story/ccstory23.jpg',
  '/hero%20section/c3704644895e682030e64e6b28158764.jpg',
  '/hero%20section/e2d1f099b04a18a0449fd8992bf96653.jpg',
  '/hero%20section/389b2411a02123d77893478f9f904dee.jpg',
  '/story/ccstory23.jpg',
  '/hero%20section/c3704644895e682030e64e6b28158764.jpg',
];

const col3Images = [
  '/hero%20section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
  '/hero%20section/e2d1f099b04a18a0449fd8992bf96653.jpg',
  '/hero%20section/c3704644895e682030e64e6b28158764.jpg',
  '/story/ccstory23.jpg',
  '/hero%20section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
  '/hero%20section/e2d1f099b04a18a0449fd8992bf96653.jpg',
  '/hero%20section/c3704644895e682030e64e6b28158764.jpg',
  '/story/ccstory23.jpg',
];

const col4Images = [
  '/story/ccstory23.jpg',
  '/hero%20section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
  '/hero%20section/389b2411a02123d77893478f9f904dee.jpg',
  '/hero%20section/e2d1f099b04a18a0449fd8992bf96653.jpg',
  '/story/ccstory23.jpg',
  '/hero%20section/b365bc8b7168a4c58653c26aef2dfdaf.jpg',
  '/hero%20section/389b2411a02123d77893478f9f904dee.jpg',
  '/hero%20section/e2d1f099b04a18a0449fd8992bf96653.jpg',
];

export default function MainHero() {
  return (
    <section className="hero-wall-container" aria-label="Chef's Cake World cake gallery">
      <style>{`
        .hero-wall-container {
          position: relative;
          height: 100vh;
          min-height: 560px;
          overflow: hidden;
          background: radial-gradient(ellipse at 50% 50%, #FAF5ED, #EFE2D2 75%);
          isolation: isolate;
        }
        .hero-wall {
          position: absolute;
          inset: -6% -4%;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: clamp(10px, 1.4vw, 22px);
          transform: rotate(-6deg) scale(1.08);
          pointer-events: none;
        }
        .hero-col {
          display: flex;
          flex-direction: column;
          gap: clamp(10px, 1.4vw, 22px);
          animation: hero-col-up 60s linear infinite;
          will-change: transform;
        }
        .hero-col:nth-child(even) {
          animation-name: hero-col-down;
          animation-duration: 70s;
        }
        .hero-col:nth-child(3) {
          animation-duration: 52s;
        }
        .hero-col img {
          width: 100%;
          aspect-ratio: 3/4;
          object-fit: cover;
          border-radius: 18px;
          background: linear-gradient(135deg, #FAF4EB, #EADBC8);
          box-shadow: 0 16px 36px rgba(100, 30, 10, 0.12);
        }
        .hero-col img:nth-child(3n+2) {
          aspect-ratio: 1/1;
        }
        .hero-col img:nth-child(3n) {
          aspect-ratio: 4/5;
        }
        .hero-vignette {
          position: absolute;
          inset: 0;
          z-index: 2;
          pointer-events: none;
          background: radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(239, 226, 210, 0.75) 100%),
                      linear-gradient(180deg, rgba(253, 248, 240, 0.7) 0%, transparent 22%, transparent 70%, rgba(239, 226, 210, 0.85) 100%);
        }
        .hero-warm {
          position: absolute;
          inset: 0;
          z-index: 1;
          background: linear-gradient(135deg, rgba(217, 173, 91, 0.12), rgba(245, 230, 210, 0.3));
          mix-blend-mode: multiply;
          pointer-events: none;
        }
        .hero-cue {
          position: absolute;
          left: 50%;
          bottom: calc(2rem + env(safe-area-inset-bottom, 0px));
          z-index: 20;
          transform: translateX(-50%);
          animation: hero-cue-bob 2.4s ease-in-out infinite;
        }
        @keyframes hero-col-up {
          to { transform: translateY(-50%); }
        }
        @keyframes hero-col-down {
          from { transform: translateY(-50%); }
          to { transform: none; }
        }
        @keyframes hero-cue-bob {
          50% { transform: translate(-50%, 8px); }
        }
        @media (max-width: 768px) {
          .hero-wall {
            grid-template-columns: repeat(2, 1fr);
            transform: rotate(-4deg) scale(1.1);
          }
          .hero-col:nth-child(n+3) {
            display: none;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-col, .hero-cue {
            animation: none !important;
          }
        }
      `}</style>

      {/* 1. Animated Parallax Tilted Gallery Wall */}
      <div className="hero-wall" aria-hidden="true">
        <div className="hero-col">
          {col1Images.map((src, i) => (
            <img key={`c1-${i}`} src={src} alt="Artisan Cake Creation" loading={i < 3 ? 'eager' : 'lazy'} />
          ))}
        </div>
        <div className="hero-col">
          {col2Images.map((src, i) => (
            <img key={`c2-${i}`} src={src} alt="Celebration Cake Design" loading={i < 3 ? 'eager' : 'lazy'} />
          ))}
        </div>
        <div className="hero-col">
          {col3Images.map((src, i) => (
            <img key={`c3-${i}`} src={src} alt="Bespoke Cake Masterpiece" loading={i < 3 ? 'eager' : 'lazy'} />
          ))}
        </div>
        <div className="hero-col">
          {col4Images.map((src, i) => (
            <img key={`c4-${i}`} src={src} alt="Gourmet Wedding Tier" loading={i < 3 ? 'eager' : 'lazy'} />
          ))}
        </div>
      </div>

      {/* 2. Atmospheric Lighting and Vignette */}
      <div className="hero-warm" aria-hidden="true" />
      <div className="hero-vignette" aria-hidden="true" />

      {/* 3. Bobbing Scroll Down Cue Arrow */}
      <a
        href="#couture-atelier"
        aria-label="Scroll to Couture Atelier"
        className="hero-cue cursor-pointer text-amber-600 hover:text-amber-800 transition-colors"
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </a>
    </section>
  );
}
