// The audio context stays on the page. Only the long, deterministic mono
// waveforms are computed here, then handed over without copying their buffers.
import { loopSamples } from './soundbank.js';

self.onmessage = ({ data: name }) => {
  const samples = loopSamples(name);
  self.postMessage(samples, [samples.buffer]);
};
