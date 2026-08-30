let ctx: AudioContext | null = null;
let bgGain: GainNode | null = null;
let sfxGain: GainNode | null = null;
let engineOsc: OscillatorNode | null = null;
let engineGain: GainNode | null = null;
let bgNodes: AudioNode[] = [];

let masterVolume = 0.6;
let sfxVolume = 0.8;
let engineVolume = 0.6;
let enabled = true;

function getCtx(): AudioContext {
  if (!ctx) {
    ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  }
  return ctx;
}

function resume() {
  const c = getCtx();
  if (c.state === "suspended") c.resume();
}

export const audio = {
  setEnabled(v: boolean) {
    enabled = v;
    if (!v) {
      bgGain?.gain.setValueAtTime(0, getCtx().currentTime);
      engineGain?.gain.setValueAtTime(0, getCtx().currentTime);
    } else {
      bgGain?.gain.setValueAtTime(masterVolume * 0.15, getCtx().currentTime);
    }
  },

  setMasterVolume(v: number) {
    masterVolume = v;
    if (bgGain && enabled) bgGain.gain.setValueAtTime(v * 0.15, getCtx().currentTime);
  },

  setSfxVolume(v: number) {
    sfxVolume = v;
    if (sfxGain) sfxGain.gain.setValueAtTime(v, getCtx().currentTime);
  },

  setEngineVolume(v: number) {
    engineVolume = v;
    if (engineGain && enabled) engineGain.gain.setValueAtTime(0.07 * v, getCtx().currentTime);
  },

  startBgMusic() {
    if (!enabled) return;
    resume();
    const c = getCtx();
    if (bgGain) return;

    bgGain = c.createGain();
    bgGain.gain.setValueAtTime(masterVolume * 0.15, c.currentTime);
    bgGain.connect(c.destination);

    const NOTES = [220, 247, 262, 294, 330, 349, 392, 440];
    const pattern = [0, 2, 4, 2, 5, 3, 1, 4, 0, 3, 5, 2, 4, 1, 3, 0];
    let step = 0;

    const scheduleNote = () => {
      if (!bgGain || !enabled) return;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "sawtooth";
      osc.frequency.value = NOTES[pattern[step % pattern.length]];
      g.gain.setValueAtTime(0.001, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.3, c.currentTime + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.35);
      osc.connect(g);
      g.connect(bgGain!);
      osc.start(c.currentTime);
      osc.stop(c.currentTime + 0.4);
      bgNodes.push(osc, g);
      step++;
      setTimeout(scheduleNote, 220);
    };

    const scheduleBass = () => {
      if (!bgGain || !enabled) return;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "square";
      osc.frequency.value = 55 + (step % 4) * 10;
      g.gain.setValueAtTime(0.001, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.4, c.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.4);
      osc.connect(g);
      g.connect(bgGain!);
      osc.start(c.currentTime);
      osc.stop(c.currentTime + 0.45);
      setTimeout(scheduleBass, 440);
    };

    scheduleNote();
    scheduleBass();
  },

  stopBgMusic() {
    bgNodes.forEach(n => { try { (n as OscillatorNode).stop?.(); } catch {} });
    bgNodes = [];
    bgGain?.disconnect();
    bgGain = null;
  },

  startEngine(speed: number) {
    if (!enabled) return;
    resume();
    const c = getCtx();
    if (!engineOsc) {
      engineOsc = c.createOscillator();
      engineGain = c.createGain();
      const filter = c.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 800;
      engineOsc.type = "sawtooth";
      engineOsc.frequency.value = 80 + speed * 8;
      engineOsc.connect(filter);
      filter.connect(engineGain!);
      engineGain!.gain.setValueAtTime(0.07 * engineVolume * masterVolume, c.currentTime);
      engineGain!.connect(c.destination);
      engineOsc.start();
    } else {
      engineOsc.frequency.setValueAtTime(80 + speed * 8, c.currentTime);
    }
  },

  updateEngineSpeed(speed: number) {
    if (!engineOsc || !enabled) return;
    const c = getCtx();
    engineOsc.frequency.setTargetAtTime(80 + speed * 8, c.currentTime, 0.1);
  },

  stopEngine() {
    try { engineOsc?.stop(); } catch {}
    engineOsc = null;
    engineGain?.disconnect();
    engineGain = null;
  },

  playCoin() {
    if (!enabled) return;
    resume();
    const c = getCtx();
    const osc = c.createOscillator();
    const g = c.createGain();
    sfxGain = sfxGain || (() => {
      const sg = c.createGain();
      sg.gain.value = sfxVolume;
      sg.connect(c.destination);
      return sg;
    })();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1760, c.currentTime + 0.1);
    g.gain.setValueAtTime(0.3, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.15);
    osc.connect(g);
    g.connect(sfxGain!);
    osc.start();
    osc.stop(c.currentTime + 0.15);
  },

  playCrash() {
    if (!enabled) return;
    resume();
    const c = getCtx();
    const bufferSize = c.sampleRate * 0.5;
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const source = c.createBufferSource();
    source.buffer = buffer;
    const g = c.createGain();
    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 400;
    g.gain.setValueAtTime(1.5, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.5);
    source.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    source.start();
    source.stop(c.currentTime + 0.5);
  },

  playNitro() {
    if (!enabled) return;
    resume();
    const c = getCtx();
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(200, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, c.currentTime + 0.3);
    g.gain.setValueAtTime(0.4, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.3);
    osc.connect(g);
    g.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.3);
  },

  playPowerup() {
    if (!enabled) return;
    resume();
    const c = getCtx();
    [440, 554, 659, 880].forEach((freq, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      const t = c.currentTime + i * 0.07;
      osc.type = "sine";
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(0.25, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  },

  playNearMiss() {
    if (!enabled) return;
    resume();
    const c = getCtx();
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(330, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(165, c.currentTime + 0.2);
    g.gain.setValueAtTime(0.2, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.2);
    osc.connect(g);
    g.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.2);
  },

  playDrift() {
    if (!enabled) return;
    resume();
    const c = getCtx();
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(120, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(75, c.currentTime + 0.18);
    g.gain.setValueAtTime(0.05, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.18);
    osc.connect(g);
    g.connect(sfxGain || c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.2);
  },

  playOvertake() {
    if (!enabled) return;
    resume();
    const c = getCtx();
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(520, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(780, c.currentTime + 0.1);
    g.gain.setValueAtTime(0.1, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.14);
    osc.connect(g);
    g.connect(sfxGain || c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.16);
  },

  playCombo(multiplier: number) {
    if (!enabled) return;
    resume();
    const c = getCtx();
    const notes = [440, 554, 659, 880, 1046];
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = multiplier >= 4 ? "sawtooth" : "sine";
    osc.frequency.setValueAtTime(notes[Math.min(notes.length - 1, multiplier - 1)], c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(notes[Math.min(notes.length - 1, multiplier)], c.currentTime + 0.16);
    g.gain.setValueAtTime(0.16, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.25);
    osc.connect(g);
    g.connect(sfxGain || c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.28);
  },

  playFinish() {
    if (!enabled) return;
    resume();
    const c = getCtx();
    [523, 659, 784, 1046].forEach((frequency, index) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      const t = c.currentTime + index * 0.1;
      osc.type = "sine";
      osc.frequency.value = frequency;
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(0.2, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(g);
      g.connect(sfxGain || c.destination);
      osc.start(t);
      osc.stop(t + 0.28);
    });
  },

  playChallengeComplete() {
    this.playFinish();
  },

  playLevelUp() {
    this.playFinish();
  },

  playGameOver() {
    if (!enabled) return;
    resume();
    const c = getCtx();
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(240, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(70, c.currentTime + 0.5);
    g.gain.setValueAtTime(0.18, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.5);
    osc.connect(g);
    g.connect(sfxGain || c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.52);
  },
};
