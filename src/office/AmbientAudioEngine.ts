import { ZoneId } from './types';

export type SoundProfileId =
  | 'plaza'
  | 'lobby'
  | 'office'
  | 'studio'
  | 'cafe'
  | 'mushola'
  | 'lounge';

export interface SoundProfileMeta {
  id: SoundProfileId;
  label: string;
}

const ZONE_TO_PROFILE: Record<ZoneId, SoundProfileMeta> = {
  overview: { id: 'plaza', label: 'Suasana Plaza' },
  gate: { id: 'plaza', label: 'Angin Gerbang' },
  floorplan: { id: 'plaza', label: 'Suasana Kampus' },
  reception: { id: 'lobby', label: 'Lobi Tenang' },
  workspace: { id: 'office', label: 'Ketikan Kantor' },
  meeting: { id: 'office', label: 'Ruang Rapat' },
  director: { id: 'office', label: 'Ruang Eksekutif' },
  studio: { id: 'studio', label: 'Hum Studio' },
  podcast: { id: 'studio', label: 'Booth Kedap' },
  coffeeshop: { id: 'cafe', label: 'Kafe & Espresso' },
  mushola: { id: 'mushola', label: 'Tenang & Wudhu' },
  lounge: { id: 'lounge', label: 'Lounge Santai' },
};

export function getSoundProfileForZone(zoneId: ZoneId): SoundProfileMeta {
  return ZONE_TO_PROFILE[zoneId] || ZONE_TO_PROFILE.overview;
}

export class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private profileGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private activeSources: AudioScheduledSourceNode[] = [];
  private schedulerTimers: number[] = [];
  private noiseBuffer: AudioBuffer | null = null;

  private enabled = false;
  private volume = 0.45;
  private currentProfile: SoundProfileId = 'plaza';
  private disposed = false;

  private ensureContext(): AudioContext | null {
    if (this.disposed) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.ctx.destination);

      this.noiseBuffer = this.createPinkNoiseBuffer(this.ctx, 4);
    }
    return this.ctx;
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * seconds;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;

    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
      b6 = white * 0.115926;
    }

    return buffer;
  }

  private clearActiveProfileNodes() {
    this.schedulerTimers.forEach((id) => window.clearTimeout(id));
    this.schedulerTimers = [];

    this.activeSources.forEach((src) => {
      try {
        src.stop();
      } catch {
        // Ignore already-stopped source
      }
      try {
        src.disconnect();
      } catch {
        // Ignore disconnect error
      }
    });
    this.activeSources = [];

    this.activeNodes.forEach((node) => {
      try {
        node.disconnect();
      } catch {
        // Ignore disconnect error
      }
    });
    this.activeNodes = [];

    if (this.profileGain) {
      try {
        this.profileGain.disconnect();
      } catch {
        // Ignore
      }
      this.profileGain = null;
    }
  }

  private createLoopedNoise(
    ctx: AudioContext,
    filterType: BiquadFilterType,
    freq: number,
    q: number,
    gainVal: number,
    dest: AudioNode,
  ): { filter: BiquadFilterNode; gain: GainNode } {
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    src.loopStart = 0;
    src.loopEnd = this.noiseBuffer ? this.noiseBuffer.duration : 4;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    filter.Q.value = q;

    const gain = ctx.createGain();
    gain.gain.value = gainVal;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(0, Math.random() * 2);

    this.activeSources.push(src);
    this.activeNodes.push(filter, gain);
    return { filter, gain };
  }

  private createTone(
    ctx: AudioContext,
    type: OscillatorType,
    freq: number,
    gainVal: number,
    dest: AudioNode,
  ) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;

    const gain = ctx.createGain();
    gain.gain.value = gainVal;

    osc.connect(gain);
    gain.connect(dest);
    osc.start();

    this.activeSources.push(osc);
    this.activeNodes.push(gain);
    return { osc, gain };
  }

  private buildProfileGraph(profile: SoundProfileId) {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;

    this.clearActiveProfileNodes();

    const pGain = ctx.createGain();
    pGain.gain.setValueAtTime(0.001, ctx.currentTime);
    pGain.gain.linearRampToValueAtTime(1.0, ctx.currentTime + 0.45);
    pGain.connect(this.masterGain);
    this.profileGain = pGain;

    if (profile === 'office') {
      // Soft office HVAC room tone + gentle murmur
      this.createLoopedNoise(ctx, 'lowpass', 210, 0.7, 0.24, pGain);
      this.createLoopedNoise(ctx, 'bandpass', 480, 1.4, 0.06, pGain);

      // Scheduled soft keyboard typing clusters
      const scheduleKeystroke = () => {
        if (!this.enabled || this.currentProfile !== 'office' || !this.ctx || !this.profileGain) {
          return;
        }
        const now = this.ctx.currentTime;
        const burstCount = 3 + Math.floor(Math.random() * 7);
        let t = now;
        for (let i = 0; i < burstCount; i++) {
          this.triggerSoftClick(this.ctx, this.profileGain, t, 1400 + Math.random() * 1400, 0.045);
          t += 0.07 + Math.random() * 0.11;
        }
        const nextDelay = 750 + Math.random() * 1850;
        this.schedulerTimers.push(window.setTimeout(scheduleKeystroke, nextDelay));
      };
      this.schedulerTimers.push(window.setTimeout(scheduleKeystroke, 220));
    } else if (profile === 'studio') {
      // Media studio equipment & lighting ballast hum + clean air circulation
      this.createTone(ctx, 'sine', 60, 0.032, pGain);
      this.createTone(ctx, 'triangle', 120, 0.012, pGain);
      this.createTone(ctx, 'sine', 180, 0.006, pGain);
      this.createLoopedNoise(ctx, 'bandpass', 240, 1.1, 0.14, pGain);
    } else if (profile === 'cafe') {
      // Warm coffee shop chatter swell + occasional espresso steam & ceramic clink
      const { gain: murmurGain } = this.createLoopedNoise(
        ctx,
        'bandpass',
        540,
        0.9,
        0.18,
        pGain,
      );
      this.createLoopedNoise(ctx, 'lowpass', 220, 0.6, 0.2, pGain);

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.22;
      const lfoScale = ctx.createGain();
      lfoScale.gain.value = 0.06;
      lfo.connect(lfoScale);
      lfoScale.connect(murmurGain.gain);
      lfo.start();
      this.activeSources.push(lfo);
      this.activeNodes.push(lfoScale);

      const scheduleCafeDetail = () => {
        if (!this.enabled || this.currentProfile !== 'cafe' || !this.ctx || !this.profileGain) {
          return;
        }
        const now = this.ctx.currentTime;
        if (Math.random() < 0.65) {
          // Delicate ceramic cup clink
          this.triggerBellPing(this.ctx, this.profileGain, now, 2250 + Math.random() * 650, 0.028);
        } else {
          // Soft espresso steam hiss
          this.triggerSteamBurst(this.ctx, this.profileGain, now);
        }
        this.schedulerTimers.push(
          window.setTimeout(scheduleCafeDetail, 2600 + Math.random() * 3400),
        );
      };
      this.schedulerTimers.push(window.setTimeout(scheduleCafeDetail, 700));
    } else if (profile === 'mushola') {
      // Peaceful sanctuary room stillness + subtle Wudhu water shimmer
      this.createLoopedNoise(ctx, 'lowpass', 160, 0.5, 0.14, pGain);
      const { filter: waterFilter } = this.createLoopedNoise(
        ctx,
        'bandpass',
        1450,
        2.2,
        0.035,
        pGain,
      );
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.35;
      const lfoScale = ctx.createGain();
      lfoScale.gain.value = 320;
      lfo.connect(lfoScale);
      lfoScale.connect(waterFilter.frequency);
      lfo.start();
      this.activeSources.push(lfo);
      this.activeNodes.push(lfoScale);
    } else if (profile === 'lounge') {
      // Relaxed ambient pad + soft lounge warmth
      this.createLoopedNoise(ctx, 'lowpass', 220, 0.7, 0.16, pGain);
      this.createTone(ctx, 'sine', 130.81, 0.022, pGain); // C3
      this.createTone(ctx, 'sine', 196.0, 0.015, pGain); // G3
      this.createTone(ctx, 'sine', 293.66, 0.008, pGain); // D4
    } else if (profile === 'lobby') {
      // Open architectural lobby airiness
      this.createLoopedNoise(ctx, 'lowpass', 240, 0.6, 0.18, pGain);
      this.createTone(ctx, 'sine', 146.83, 0.012, pGain);
    } else {
      // 'plaza' — Outdoor architectural breeze with slow LFO filter sweep
      const { filter: breezeFilter } = this.createLoopedNoise(
        ctx,
        'bandpass',
        360,
        0.85,
        0.22,
        pGain,
      );
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.14;
      const lfoScale = ctx.createGain();
      lfoScale.gain.value = 140;
      lfo.connect(lfoScale);
      lfoScale.connect(breezeFilter.frequency);
      lfo.start();
      this.activeSources.push(lfo);
      this.activeNodes.push(lfoScale);
    }
  }

  private triggerSoftClick(
    ctx: AudioContext,
    dest: AudioNode,
    when: number,
    freq: number,
    peakGain: number,
  ) {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = 3.2;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, when);
    env.gain.exponentialRampToValueAtTime(peakGain, when + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, when + 0.038);

    src.connect(filter);
    filter.connect(env);
    env.connect(dest);

    src.start(when, Math.random() * 2, 0.045);
  }

  private triggerBellPing(
    ctx: AudioContext,
    dest: AudioNode,
    when: number,
    freq: number,
    peakGain: number,
  ) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, when);
    env.gain.exponentialRampToValueAtTime(peakGain, when + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, when + 0.28);

    osc.connect(env);
    env.connect(dest);
    osc.start(when);
    osc.stop(when + 0.3);
  }

  private triggerSteamBurst(ctx: AudioContext, dest: AudioNode, when: number) {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2800;
    filter.Q.value = 1.6;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(0.035, when + 0.18);
    env.gain.exponentialRampToValueAtTime(0.0001, when + 0.95);

    src.connect(filter);
    filter.connect(env);
    env.connect(dest);
    src.start(when, Math.random() * 1.5, 1.0);
  }

  public async setEnabled(enabled: boolean, zoneId: ZoneId) {
    this.enabled = enabled;
    const profile = getSoundProfileForZone(zoneId).id;
    this.currentProfile = profile;

    if (!enabled) {
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.12);
      }
      this.schedulerTimers.forEach((id) => window.clearTimeout(id));
      this.schedulerTimers = [];
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    this.buildProfileGraph(profile);
    this.masterGain.gain.setTargetAtTime(this.volume, ctx.currentTime, 0.18);
  }

  public setZone(zoneId: ZoneId) {
    const nextProfile = getSoundProfileForZone(zoneId).id;
    if (nextProfile === this.currentProfile) return;
    this.currentProfile = nextProfile;

    if (this.enabled && this.ctx) {
      this.buildProfileGraph(nextProfile);
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.enabled && this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
    }
  }

  public dispose() {
    this.disposed = true;
    this.enabled = false;
    this.clearActiveProfileNodes();
    if (this.ctx) {
      this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
    this.masterGain = null;
    this.noiseBuffer = null;
  }
}
