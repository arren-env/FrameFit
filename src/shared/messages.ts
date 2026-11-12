import type { Device } from '../devices/types';

export type ToWorker =
  | { type: 'sim/hello' } // overlay → reply { device: Device }
  | { type: 'sim/apply-device'; device: Device } // overlay → reply { ok: boolean; error?: string }
  | { type: 'sim/exit'; url: string } // overlay
  | { type: 'sim/go'; action: 'back' | 'forward' | 'reload' } // overlay → relayed to all frames of the tab
  | { type: 'sim/capture' } // overlay → reply CaptureReply
  | { type: 'sim/open-tab'; url: string } // overlay: open this page in a normal tab beside this one
  | { type: 'sim/request-bypass' } // overlay: skip the site's service worker, asking for the debugger permission first if needed
  | { type: 'frame/am-i-sim' } // frame script → reply AmISimReply
  | { type: 'frame/navigated'; url: string; title: string; top: boolean } // simulated frame only → relayed to frameId 0
  | { type: 'frame/scrolled'; dir: 'up' | 'down'; atTop: boolean } // simulated frame only → relayed to frameId 0
  | { type: 'frame/theme'; color: string; source: ThemeSource } // simulated frame only → sanitised, relayed to frameId 0
  | { type: 'frame/viewport'; width: number | null }; // simulated frame only → clamped, relayed to frameId 0

// meta: from <meta name="theme-color">; background: from the body or html background.
export type ThemeSource = 'meta' | 'background';

// The visible tab as a PNG data URL, or why it could not be captured.
export type CaptureReply = { ok: true; dataUrl: string } | { ok: false; error: string };

// sim: the sender's tab has device view on. touch: its device is a phone, tablet or watch.
export interface AmISimReply { sim: boolean; touch: boolean }

export type ToOverlay =
  | { type: 'frame/navigated'; url: string; title: string; top: boolean }
  | { type: 'frame/scrolled'; dir: 'up' | 'down'; atTop: boolean }
  | { type: 'frame/theme'; color: string; source: ThemeSource }
  | { type: 'frame/viewport'; width: number | null } // layout width the page asks for; null: the device's own
  | { type: 'sim/command'; command: 'rotate' | 'exit' }
  | { type: 'sim/notice'; text: string }; // worker: show this text in the overlay's toast
export type ToFrame = { type: 'sim/go'; action: 'back' | 'forward' | 'reload' };
