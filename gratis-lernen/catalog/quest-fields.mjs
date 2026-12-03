export const t = (de, en, ar, ru) => ({ de, en, ar, ru });
export const item = (id, glyph, label) => ({ id, glyph, label });
export const dial = (id, label, min, max, initial, unit = '') =>
  ({ id, label, min, max, initial, step: 1, unit });
export const stage = (id, title, brief, lessonIds, steps) => ({ id, title, brief, lessonIds, steps });
export const step = (id, title, startLabel, instruction, scene, control, hint, success) =>
  ({ id, title, startLabel, instruction, scene, ...control, hint, success });
export const objects = (items, answer) => ({ kind: 'objects', items, answer, required: answer.length });
export const sequence = (items, answer) => ({ kind: 'sequence', items, answer, required: answer.length });
export const dials = (controls, answer) => ({ kind: 'dials', dials: controls, answer });
export const terminal = (sample, answer, output) => ({ kind: 'terminal', initial: '', sample, answer, output });
export const typing = (initial, answer, fileName) => ({ kind: 'typing', initial, answer, fileName });
