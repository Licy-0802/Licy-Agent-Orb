export type OrbState =
  | "idle"
  | "ready"
  | "listening"
  | "thinking"
  | "streaming"
  | "searching"
  | "reading"
  | "working"
  | "coding"
  | "running"
  | "computing"
  | "controlling"
  | "waiting"
  | "blocked"
  | "finished"
  | "failed"
  | "sleeping"
  | "waking"
  | "happy"
  | "excited"
  | "laughing"
  | "proud"
  | "curious"
  | "playful"
  | "shy"
  | "surprised"
  | "suspicious"
  | "angry"
  | "confused"
  | "sad"
  | "drowsy"
  | "bored"
  | "scared"
  | "celebrate"
  | "approving"
  | "orbit"
  | "radar"
  | "progress"
  | "spawning"
  | "loading"
  | "dictating"
  | "sending"
  | "receiving"
  | "uploading"
  | "writing"
  | "alerting"
  | "bouncing"
  | "powering-down"
  | "humming"
  | "notifying"
  | "dragging"
  | "logo"
  | "showcase"
  | "turntable";

export type OrbThemeMode = "light" | "dark" | "auto";
export type OrbResolvedTheme = "light" | "dark";

export interface OrbPalette {
  ringTrack?: string;
  ringArc?: string;
  shadow?: string;
  halo?: string;
}

export interface OrbOptions {
  size?: number;
  compact?: boolean | null;
  state?: OrbState;
  progress?: number | null;
  paused?: boolean;
  reducedMotion?: boolean | null;
  followPointer?: boolean;
  pointerTarget?: HTMLElement | Document | Window;
  theme?: OrbThemeMode;
  palette?: OrbPalette;
  label?: string | null;
  replaceExisting?: boolean;
  onStateChange?: (next: OrbState, previous: OrbState) => void;
}

export interface OrbSetStateOptions {
  restart?: boolean;
}

export interface OrbSnapshot {
  state: OrbState;
  size: number;
  compact: boolean;
  theme: OrbResolvedTheme;
  themeMode: OrbThemeMode;
  paused: boolean;
  visible: boolean;
  reduced: boolean;
  progress: number | null;
  particles: number;
  running: boolean;
  destroyed: boolean;
  elapsed: number;
  label: string | null;
}

export declare class LicyAgentOrb {
  static readonly STATES: readonly OrbState[];
  static isValidState(name: string): name is OrbState;
  static getInstance(host: Element | null | undefined): LicyAgentOrb | null;

  constructor(host: Element, options?: OrbOptions);
  setState(state: OrbState, options?: OrbSetStateOptions): this;
  setProgress(value: number | null): this;
  setPaused(value: boolean): this;
  setReducedMotion(value: boolean | null): this;
  setFollowPointer(value: boolean): this;
  setPointerTarget(target: HTMLElement | Document | Window | null): this;
  setSize(size: number): this;
  setCompact(value: boolean | null): this;
  setTheme(theme: OrbThemeMode): this;
  setLabel(label: string | null): this;
  poke(): this;
  snapshot(): OrbSnapshot;
  destroy(): void;
}

export declare const ORB_STATES: readonly OrbState[];
export declare function isValidState(name: string): name is OrbState;
export default LicyAgentOrb;
