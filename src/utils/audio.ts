export const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();

export function playNote(value: number | string, maxVal: number) {
  if (!audioCtx) return;
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  let numVal = typeof value === 'number' ? value : 
               (typeof value === 'string' && value.length > 0 ? value.charCodeAt(0) : 0);

  // Map value to frequency (e.g. 200Hz to 1200Hz)
  const minFreq = 200;
  const maxFreq = 1200;
  const freq = minFreq + ((numVal || 0) / (maxVal || 1)) * (maxFreq - minFreq);

  oscillator.type = 'triangle';
  oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);

  gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime); // increase volume
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);

  oscillator.start(audioCtx.currentTime);
  oscillator.stop(audioCtx.currentTime + 0.1);
}
