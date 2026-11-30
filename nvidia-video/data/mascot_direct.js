// Per-shot placement for the mascot, modelled on the reference stickman:
// peekR = leans in from the right edge (pointer on the document), popBR = pops up from the bottom,
// headR / headBR = only his head pokes in from the side / corner; shots not listed keep him standing.
window.MASCOT_DIRECT = (function () {
  const P = 'peekR', B = 'popBR', H = 'headR', C = 'headBR';
  const idle = { pose: 'idle' };
  const plan = {
    0: B, 1: P, 2: B, 4: [H, idle], 5: P, 8: B, 9: B, 10: P, 11: [H, idle], 12: C, 14: H, 17: P, 18: B, 19: [H, idle],
    20: [C, idle], 21: P, 23: B, 24: P, 25: H, 27: C, 28: P, 30: P, 33: [H, idle], 34: P, 35: P, 37: [H, idle], 38: B,
    39: B, 42: P, 43: H, 46: C, 47: B, 51: H, 52: P, 53: B, 54: H, 56: P, 57: B, 59: P, 60: H, 61: C, 62: [H, idle],
    63: C, 65: [H, idle], 67: C, 69: H, 70: P, 71: C, 72: [H, idle], 73: C, 75: C, 76: [P, { pose: 'point', tx: 1000, ty: 600 }],
    77: P, 78: B, 81: H, 82: P, 83: C, 84: B, 85: P, 87: [H, idle], 89: B, 90: H, 92: H, 93: [C, idle], 95: P, 96: P,
    97: P, 98: H, 100: P, 101: H, 103: B, 104: C, 105: P, 107: P, 108: H, 109: C, 110: B, 111: B, 112: C, 113: H,
    114: B, 115: C, 117: P, 118: B, 120: H, 121: B, 122: [C, idle], 124: B, 125: H, 126: P, 127: C, 128: H, 129: C,
    131: H, 132: C, 133: B, 136: P, 137: B, 139: H, 141: C, 142: B, 143: H, 144: C, 145: P, 146: H, 147: C, 148: H,
    150: B, 151: P, 153: B, 156: H, 157: P, 158: B, 159: H, 160: H, 161: C, 162: P, 166: B, 168: B, 169: [H, idle],
    170: C, 171: B, 173: H, 174: P, 175: C, 177: C, 179: B, 181: C, 182: H, 183: C, 184: [H, idle], 185: C,
  };
  const out = {};
  for (const k in plan) { const v = plan[k]; out[k] = Array.isArray(v) ? Object.assign({ frame: v[0] }, v[1]) : { frame: v }; }
  return out;
})();
