import React from 'react';
import {C} from '../theme';

/** Logical app canvas (iPhone-like points). Screens are designed at this size and scaled. */
export const APP_W = 390;
export const APP_H = 844;

/**
 * Premium smartphone mockup. `width` is the outer width in px; the height follows the
 * device ratio so the device is never distorted.
 */
export const Phone: React.FC<{
  width?: number;
  children?: React.ReactNode;
  glare?: number; // 0..1 position of the glass reflection
  screenGlow?: number;
  style?: React.CSSProperties;
}> = ({width = 540, children, glare = 0.3, screenGlow = 0.35, style}) => {
  const bezel = width * 0.026;
  const screenW = width - bezel * 2;
  const scale = screenW / APP_W;
  const screenH = APP_H * scale;
  const height = screenH + bezel * 2;
  const r = width * 0.135;
  return (
    <div style={{position: 'relative', width, height, ...style}}>
      {/* drop shadow + warm glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: r,
          boxShadow: `0 ${width * 0.09}px ${width * 0.22}px rgba(0,0,0,0.65), 0 0 ${width * 0.25}px rgba(214,178,94,${0.18 * screenGlow})`,
        }}
      />
      {/* side buttons */}
      <div style={{position: 'absolute', left: -width * 0.008, top: height * 0.2, width: width * 0.012, height: height * 0.05, borderRadius: 3, background: '#3a3f52'}} />
      <div style={{position: 'absolute', left: -width * 0.008, top: height * 0.28, width: width * 0.012, height: height * 0.085, borderRadius: 3, background: '#3a3f52'}} />
      <div style={{position: 'absolute', right: -width * 0.008, top: height * 0.25, width: width * 0.012, height: height * 0.12, borderRadius: 3, background: '#3a3f52'}} />
      {/* frame */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: r,
          background: 'linear-gradient(135deg, #5b6177 0%, #22263a 22%, #0d0f18 50%, #2a2e42 78%, #6b6f84 100%)',
          padding: width * 0.006,
        }}
      >
        <div style={{width: '100%', height: '100%', borderRadius: r * 0.97, background: '#05060b'}} />
      </div>
      {/* gold hairline on the edge */}
      <div style={{position: 'absolute', inset: 0, borderRadius: r, border: `1px solid rgba(243,219,154,0.28)`}} />
      {/* screen */}
      <div
        style={{
          position: 'absolute',
          left: bezel,
          top: bezel,
          width: screenW,
          height: screenH,
          borderRadius: r - bezel,
          overflow: 'hidden',
          background: C.navy900,
        }}
      >
        <div style={{width: APP_W, height: APP_H, transform: `scale(${scale})`, transformOrigin: '0 0', position: 'relative'}}>{children}</div>
        {/* dynamic island */}
        <div
          style={{
            position: 'absolute',
            top: 11 * scale,
            left: '50%',
            width: 112 * scale,
            height: 33 * scale,
            marginLeft: -56 * scale,
            borderRadius: 20 * scale,
            background: '#000',
          }}
        />
        {/* glass reflection */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(118deg, transparent ${glare * 100 - 22}%, rgba(255,255,255,0.09) ${glare * 100}%, transparent ${glare * 100 + 14}%)`,
            pointerEvents: 'none',
          }}
        />
      </div>
    </div>
  );
};

export const phoneHeight = (width: number) => {
  const bezel = width * 0.026;
  return APP_H * ((width - bezel * 2) / APP_W) + bezel * 2;
};

/** Finger tap indicator in app coordinates. p: 0..1 of a ~14 frame tap. */
export const Tap: React.FC<{x: number; y: number; p: number}> = ({x, y, p}) => {
  if (p <= 0 || p >= 1) return null;
  const press = p < 0.35 ? p / 0.35 : 1;
  const ring = Math.max(0, (p - 0.2) / 0.8);
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: x - 22,
          top: y - 22,
          width: 44,
          height: 44,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.35)',
          border: '1.5px solid rgba(255,255,255,0.7)',
          transform: `scale(${0.6 + 0.4 * press})`,
          opacity: 1 - ring,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: x - 40,
          top: y - 40,
          width: 80,
          height: 80,
          borderRadius: '50%',
          border: `2px solid ${C.goldLight}`,
          transform: `scale(${0.4 + ring * 0.9})`,
          opacity: (1 - ring) * 0.9,
        }}
      />
    </>
  );
};
