import { CoreMapper } from '../src/mappers/core.mapper';
import { TranslateRequestDto } from '../src/entities/translate-request.dto';
import { pdfInput, pdfOutput } from './fixtures/pdf-example';
import { rumboTemplate } from './fixtures/rumbo.template';

describe('CoreMapper', () => {
  const mapper = new CoreMapper();
  const build = (dto: object) => mapper.build(rumboTemplate, dto as TranslateRequestDto);

  it('produce exactamente el JSON del ejemplo del PDF, incluido el orden de las claves', () => {
    const out = build(pdfInput);
    expect(out).toEqual(pdfOutput);
    expect(JSON.stringify(out)).toBe(JSON.stringify(pdfOutput));
  });

  it('usa el valor por defecto cuando el campo no llega', () => {
    const { moneda, ...sinMoneda } = pdfInput;
    expect((build(sinMoneda).currency as any).description).toBe('Nuevo Sol');
  });

  it('el valor enviado gana al valor por defecto', () => {
    expect((build({ ...pdfInput, moneda: 'Dólar' }).currency as any).description).toBe('Dólar');
  });

  it('ordena dynamicData y eventAppliedEntities según la plantilla', () => {
    const out = build(pdfInput);
    expect(out.eventEntity.dynamicData.map((d) => d.etiqueta)[0]).toBe('ProductosVida');
    expect(out.eventAppliedEntities.map((e) => e.orderEvent)).toEqual([1, 2]);
  });

  it('no modifica la plantilla original (función pura)', () => {
    const before = JSON.stringify(rumboTemplate);
    build(pdfInput);
    expect(JSON.stringify(rumboTemplate)).toBe(before);
  });

  it('ignora campos extra que la plantilla no usa', () => {
    expect(build({ ...pdfInput, campoQueNoExiste: 'x' })).toEqual(pdfOutput);
  });
});
