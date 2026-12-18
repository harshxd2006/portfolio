/** Northern-lights palette shared by tunnel + chip background scenes */

export const AURORA_RGB = {
  iceCyan: { r: 125, g: 249, b: 255 },
  platinumWhite: { r: 240, g: 253, b: 255 },
  cyan: { r: 56, g: 189, b: 248 },
  sky: { r: 186, g: 230, b: 253 },
  violet: { r: 168, g: 85, b: 247 },
  indigo: { r: 99, g: 102, b: 241 },
};

export const AURORA_HEX = {
  ring: 0x38bdf8,
  ringAlt: 0x364a4f,
  chipBody: 0x0e1517,
  chipDie: 0x19282c,
  chipMarkBg: '#364a4f',
  chipMarkFg: '#090e0f',
  star: 0x7df9ff,
  scan: 0x38bdf8,
  floor: 0x0e1517,
  ambient: 0x142125,
  key: 0xe0ffff,
  rim: 0x364a4f,
  under: 0x090e0f,
};

/** GLSL vec3 (0–1) */
export const AURORA_GLSL = {
  tunnelEdge: 'vec3(0.49, 0.98, 1.0)',
  tunnelWarp: 'vec3(0.22, 0.74, 0.97)',
  tunnelBokehEdge: 'vec3(0.73, 0.9, 0.99)',
  chipSilver: 'vec3(0.8, 0.95, 1.0)',
  chipObsidian: 'vec3(0.02, 0.05, 0.09)',
  chipGlow: 'vec3(0.49, 0.98, 1.0)',
};

export function auroraRgba({ r, g, b }, alpha) {
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function lerpChannel(a, b, t) {
  return Math.round(a + (b - a) * t);
}

export function lerpAuroraRgb(from, to, t) {
  return {
    r: lerpChannel(from.r, to.r, t),
    g: lerpChannel(from.g, to.g, t),
    b: lerpChannel(from.b, to.b, t),
  };
}
