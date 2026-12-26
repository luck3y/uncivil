import { expect, test } from 'vitest';
import { keepApart } from '../src/ui/sheets';

test('pictures on a sheet are drawn without the edge of their neighbor', () => {
  const frames = {
    __BASE: { name: '__BASE', u0: 0, v0: 0, u1: 1, v1: 1 },
    second: { name: 'second', u0: 0.5, v0: 0, u1: 1, v1: 1 },
  };
  keepApart({ frames, getSourceImage: () => ({ width: 64, height: 32 }) }, 0.32);
  expect(frames.__BASE).toMatchObject({ u0: 0, v0: 0, u1: 1, v1: 1 });
  expect(frames.second.u0).toBeCloseTo(0.505);
  expect(frames.second.u1).toBeCloseTo(0.995);
  expect(frames.second.v0).toBeCloseTo(0.01);
  expect(frames.second.v1).toBeCloseTo(0.99);
});
