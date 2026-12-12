import {Easing, interpolate, spring} from 'remotion';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const easeIn = Easing.bezier(0.7, 0, 0.84, 0);

/** 0..1 progress between two frames with an easing. */
export const prog = (frame: number, from: number, to: number, ease = easeOut) =>
  interpolate(frame, [from, to], [0, 1], {...clamp, easing: ease});

/** Map progress to a range. */
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const sec = (s: number, fps = 30) => Math.round(s * fps);

export const spr = (frame: number, fps: number, delay = 0, damping = 18, mass = 0.9) =>
  spring({frame: frame - delay, fps, config: {damping, mass, stiffness: 120}});

/** Deterministic pseudo random in [0,1). */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Fade-in over n frames at the start and fade-out over m frames at the end of a window. */
export const window01 = (frame: number, start: number, end: number, fin = 8, fout = 8) =>
  Math.min(prog(frame, start, start + fin, easeInOut), 1 - prog(frame, end - fout, end, easeInOut));
