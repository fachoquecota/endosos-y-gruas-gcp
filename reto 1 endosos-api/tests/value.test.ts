import { setPath } from '../src/mappers/value';

describe('setPath', () => {
  it('crea objetos y arreglos intermedios', () => {
    const o: Record<string, unknown> = {};
    setPath(o, 'a.0.b', 1);
    expect(o).toEqual({ a: [{ b: 1 }] });
  });
});
