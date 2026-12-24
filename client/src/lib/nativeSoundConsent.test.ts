import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { tbSoundEngine } from "./TBSoundEngine";

// Callback-only graph model. No real AudioContext or waveform/audio output.
class FakeParam {
  value = 1;
  scheduled: Array<{ value: number; time: number }> = [];
  setValueAtTime = vi.fn((value: number, time: number) => {
    this.scheduled.push({ value, time });
  });
  linearRampToValueAtTime = vi.fn((value: number, time: number) => {
    this.scheduled.push({ value, time });
  });
  exponentialRampToValueAtTime = vi.fn((value: number, time: number) => {
    this.scheduled.push({ value, time });
  });
  cancelScheduledValues = vi.fn(() => {
    this.scheduled = [];
  });
}
class FakeNode {
  linked = new Set<unknown>();
  gain = new FakeParam();
  frequency = new FakeParam();
  connect = <T>(node: T): T => {
    this.linked.add(node);
    return node;
  };
  disconnect = () => {
    this.linked.clear();
  };
  start = vi.fn();
  stop = vi.fn();
}
class FakeContext {
  static all: FakeContext[] = [];
  static state = "running";
  destination = {};
  currentTime = 5;
  state = FakeContext.state;
  gains: FakeNode[] = [];
  oscillators: FakeNode[] = [];
  resolveResume?: () => void;
  rejectResume?: () => void;
  constructor() {
    FakeContext.all.push(this);
  }
  createGain() {
    const n = new FakeNode();
    this.gains.push(n);
    return n;
  }
  createOscillator() {
    const n = new FakeNode();
    this.oscillators.push(n);
    return n;
  }
  resume() {
    return new Promise<void>((resolve, reject) => {
      this.resolveResume = () => {
        this.state = "running";
        resolve();
      };
      this.rejectResume = () => reject(new Error("synthetic resume failure"));
    });
  }
  close = vi.fn(async () => {
    this.state = "closed";
  });
}

beforeEach(() => {
  tbSoundEngine.setMuted(true);
  tbSoundEngine.destroy();
  FakeContext.all = [];
  FakeContext.state = "running";
  vi.stubGlobal("AudioContext", FakeContext);
});
afterEach(() => {
  tbSoundEngine.setMuted(true);
  tbSoundEngine.destroy();
  vi.unstubAllGlobals();
});

describe("TechBridge native consent epoch", () => {
  it("initial, ordinary H.K. init and muted cues cannot prepare a context", async () => {
    expect(tbSoundEngine.isEnabled()).toBe(false);
    await tbSoundEngine.init();
    tbSoundEngine.play("hk_open");
    expect(FakeContext.all).toHaveLength(0);
  });

  it("immediate mute cancels the ramp, hard-disconnects the master and retires the old context", async () => {
    await tbSoundEngine.init();
    tbSoundEngine.setMuted(false);
    const ctx = FakeContext.all[0];
    const output = ctx.gains[0];
    tbSoundEngine.play("nav_click");
    expect(output.linked.has(ctx.destination)).toBe(true);
    tbSoundEngine.setVolume(0.5);
    tbSoundEngine.setMuted(true);
    expect(tbSoundEngine.isEnabled()).toBe(false);
    expect(output.gain.cancelScheduledValues).toHaveBeenCalledOnce();
    expect(output.gain.scheduled).toHaveLength(0);
    expect(output.gain.value).toBe(0);
    expect(output.linked.size).toBe(0);
    expect(ctx.close).toHaveBeenCalledOnce();
    const before = ctx.oscillators.length;
    tbSoundEngine.play("nav_click");
    expect(ctx.oscillators).toHaveLength(before);
  });

  it("a rapid opt-in cannot reconnect the retired graph", async () => {
    await tbSoundEngine.init();
    tbSoundEngine.setMuted(false);
    const old = FakeContext.all[0];
    tbSoundEngine.play("nav_click");
    tbSoundEngine.setMuted(true);
    tbSoundEngine.setMuted(false);
    const replacement = FakeContext.all[1];
    expect(replacement).not.toBe(old);
    expect(old.gains[0].linked.size).toBe(0);
    expect(replacement.gains[0].linked.has(replacement.destination)).toBe(true);
  });

  it("resolves obsolete resume without restoring retired sound", async () => {
    FakeContext.state = "suspended";
    await tbSoundEngine.init();
    tbSoundEngine.setMuted(false);
    const old = FakeContext.all[0];
    tbSoundEngine.setMuted(true);
    FakeContext.state = "running";
    tbSoundEngine.setMuted(false);
    const replacement = FakeContext.all[1];
    old.resolveResume?.();
    await Promise.resolve();
    expect(tbSoundEngine.isEnabled()).toBe(true);
    expect(old.gains[0].linked.size).toBe(0);
    expect(replacement.gains[0].linked.has(replacement.destination)).toBe(true);
  });

  it("obsolete rejected resume cannot disable the replacement consent", async () => {
    FakeContext.state = "suspended";
    await tbSoundEngine.init();
    tbSoundEngine.setMuted(false);
    const old = FakeContext.all[0];
    tbSoundEngine.setMuted(true);
    FakeContext.state = "running";
    tbSoundEngine.setMuted(false);
    const replacement = FakeContext.all[1];
    old.rejectResume?.();
    await Promise.resolve();
    await Promise.resolve();
    expect(tbSoundEngine.isEnabled()).toBe(true);
    expect(old.gains[0].linked.size).toBe(0);
    expect(replacement.gains[0].linked.has(replacement.destination)).toBe(true);
  });

  it("current rejected resume disables snapshot and immediately disconnects", async () => {
    const snapshots: boolean[] = [];
    const off = tbSoundEngine.subscribe(() =>
      snapshots.push(tbSoundEngine.isEnabled())
    );
    try {
      FakeContext.state = "suspended";
      tbSoundEngine.setMuted(false);
      const ctx = FakeContext.all[0];
      ctx.rejectResume?.();
      await Promise.resolve();
      await Promise.resolve();
      expect(snapshots).toEqual([true, false]);
      expect(tbSoundEngine.isEnabled()).toBe(false);
      expect(ctx.gains[0].linked.size).toBe(0);
    } finally {
      off();
    }
  });

  it("an unavailable AudioContext fails closed for the visible snapshot", () => {
    vi.stubGlobal("AudioContext", undefined);
    expect(tbSoundEngine.setMuted(false)).toBe(false);
    expect(tbSoundEngine.isEnabled()).toBe(false);
    expect(FakeContext.all).toHaveLength(0);
  });

  it("preserves consented pending-context cue scheduling and cancels the old output", async () => {
    FakeContext.state = "suspended";
    await tbSoundEngine.init();
    tbSoundEngine.setMuted(false);
    const ctx = FakeContext.all[0];
    const before = ctx.oscillators.length;
    tbSoundEngine.play("nav_click");
    expect(ctx.oscillators.length).toBeGreaterThan(before);
    tbSoundEngine.setMuted(true);
    ctx.resolveResume?.();
    await Promise.resolve();
    expect(tbSoundEngine.isEnabled()).toBe(false);
    expect(ctx.gains[0].linked.size).toBe(0);
  });

  it("delayed H.K. response from a revoked or never-consented epoch makes no new cue", async () => {
    const silent = tbSoundEngine.captureCue("hk_message");
    tbSoundEngine.setMuted(false);
    const stale = tbSoundEngine.captureCue("hk_message");
    tbSoundEngine.setMuted(true);
    tbSoundEngine.setMuted(false);
    const current = FakeContext.all.at(-1)!;
    const before = current.oscillators.length;
    silent();
    stale();
    expect(current.oscillators).toHaveLength(before);
    tbSoundEngine.captureCue("hk_message")();
    expect(current.oscillators.length).toBeGreaterThan(before);
  });

  it("destroy revokes consent, disconnects and updates subscribers", async () => {
    await tbSoundEngine.init();
    tbSoundEngine.setMuted(false);
    const ctx = FakeContext.all[0];
    tbSoundEngine.destroy();
    expect(tbSoundEngine.isEnabled()).toBe(false);
    expect(ctx.gains[0].linked.size).toBe(0);
  });

  it("actual SoundToggle uses one engine snapshot for visual and ARIA state", () => {
    const source = readFileSync(
      new URL("../components/SoundToggle.tsx", import.meta.url),
      "utf8"
    );
    expect(source).toContain(
      "useSyncExternalStore(subscribe, snapshot, serverSnapshot)"
    );
    expect(source).toContain("tbSoundEngine.isEnabled()");
    expect(source).toContain("aria-pressed={!muted}");
    expect(source).toContain('data-techbridge-sound={muted ? "off" : "on"}');
    expect(source).toContain(
      'aria-label={muted ? "Enable sounds" : "Mute sounds"}'
    );
  });

  it("actual deferred H.K. response binds its original consent", () => {
    const source = readFileSync(
      new URL("../components/HKChatBubble.tsx", import.meta.url),
      "utf8"
    );
    const capture = source.indexOf(
      'const playResponseCue = tbSoundEngine.captureCue("hk_message")'
    );
    const timer = source.indexOf("window.setTimeout", capture);
    const callback = source.indexOf("playResponseCue();", timer);
    expect(capture).toBeGreaterThan(0);
    expect(timer).toBeGreaterThan(capture);
    expect(callback).toBeGreaterThan(timer);
  });
});
