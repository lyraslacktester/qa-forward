import { teas } from '../routes/teas';

describe('teas router', () => {
  it('registers the list route', () => {
    expect(teas.stack.some(layer => layer.route?.path === '/')).toBe(true);
  });
});
