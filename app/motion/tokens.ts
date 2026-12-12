/** Motion tokens: defined once, used everywhere (mirrored as CSS vars in app.css). */
export const ease = {
  zip: "cubic-bezier(0.83, 0, 0.17, 1)",
  snap: "cubic-bezier(0.22, 1, 0.36, 1)",
  belt: "linear",
  /** GSAP equivalents (CustomEase-free approximations). */
  gsapZip: "expo.inOut",
  gsapSnap: "expo.out",
} as const;

export const duration = {
  micro: 0.15,
  ui: 0.26,
  reveal: 0.65,
} as const;

export const stagger = 0.055;
export const maxConcurrent = 8;

export const spring = {
  /** Taps and tags: a little bounce, like a tag on a string. */
  tap: { type: "spring", stiffness: 320, damping: 22 },
  sheet: { type: "spring", stiffness: 140, damping: 22 },
} as const;

/** ScrollTrigger scrub smoothing (0.6–1). */
export const scrub = 0.8;
