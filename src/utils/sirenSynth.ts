// Polyfill or create a simple Web Audio API synth siren sound
let audioCtx: AudioContext | null = null;
let oscillator: OscillatorNode | null = null;
let gainNode: GainNode | null = null;
let lfo: OscillatorNode | null = null;

export const startSiren = () => {
  try {
    // Lazy initialize to avoid browser blocking on startup
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    // Stop existing if any
    stopSiren();

    // Create high-frequency alarm synthesizer
    oscillator = audioCtx.createOscillator();
    gainNode = audioCtx.createGain();
    lfo = audioCtx.createOscillator();
    const lfoGain = audioCtx.createGain();

    oscillator.type = 'sawtooth';
    oscillator.frequency.value = 880; // High pitch base

    lfo.type = 'sine';
    lfo.frequency.value = 2.5; // Wobbles 2.5 times a second
    lfoGain.gain.value = 350; // Wobble depth (Hz)

    // Connect LFO sound modulator
    lfo.connect(lfoGain);
    lfoGain.connect(oscillator.frequency);

    // Dynamic Volume gain control
    gainNode.gain.setValueAtTime(0.01, audioCtx.currentTime);
    // Linear scale volume up to safeguard ears
    gainNode.gain.linearRampToValueAtTime(0.18, audioCtx.currentTime + 0.1);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    lfo.start();
    oscillator.start();
  } catch (error) {
    console.warn("Web Audio API not supported or blocked by user guest settings: ", error);
  }
};

export const stopSiren = () => {
  try {
    if (oscillator) {
      oscillator.stop();
      oscillator.disconnect();
      oscillator = null;
    }
    if (lfo) {
      lfo.stop();
      lfo.disconnect();
      lfo = null;
    }
    if (gainNode) {
      gainNode.disconnect();
      gainNode = null;
    }
  } catch (err) {
    console.error("Failed to release audio oscillators: ", err);
  }
};
