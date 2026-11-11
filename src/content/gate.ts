// Pure gating decisions for the frame content script (frame.ts).
import type { AmISimReply } from '../shared/messages';
import { parseFrameConfig } from './frameConfig';

// sim: the simulated frame itself (direct child of top carrying a FrameFit config in window.name).
// nested: a frame deeper than that; it may be inside a simulated frame, so it asks the worker.
// off: everything else (top documents, direct children of top without a config); sends nothing.
export type FrameRole = 'off' | 'sim' | 'nested';

export function frameRole(f: { isTop: boolean; parentIsTop: boolean; name: unknown }): FrameRole {
  if (f.isTop) return 'off';
  if (f.parentIsTop) return parseFrameConfig(f.name) ? 'sim' : 'off';
  return 'nested';
}

export function parseAmISim(r: unknown): AmISimReply {
  const o = (typeof r === 'object' && r !== null ? r : {}) as Record<string, unknown>;
  return { sim: o.sim === true, touch: o.touch === true };
}

export function touchWanted(role: FrameRole, name: unknown, reply: AmISimReply): boolean {
  if (!reply.sim) return false;
  if (role === 'sim') return parseFrameConfig(name)?.ffTouch === true;
  if (role === 'nested') return reply.touch;
  return false;
}
