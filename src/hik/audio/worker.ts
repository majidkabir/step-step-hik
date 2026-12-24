import { bake } from './bake';
import { seedRnd } from './dsp';

const port = self as unknown as { onmessage: (e: MessageEvent<{ seed?: number; slot: string; what: string }>) => void; postMessage(m: unknown, t: Transferable[]): void };
port.onmessage = ({ data: { seed, slot, what } }) => {
  if (seed !== undefined) { seedRnd(seed); return; }
  const { data, sr } = bake(what);
  port.postMessage({ slot, data, sr }, [data.buffer]);
};
