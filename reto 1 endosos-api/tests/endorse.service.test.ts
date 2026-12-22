import { MissingFieldsError, TemplateNotFoundError } from '../src/entities/errors';
import { TranslateRequestDto } from '../src/entities/translate-request.dto';
import { EndorseService } from '../src/services/endorse.service';
import { InMemoryTemplateRepository } from './fixtures/in-memory.repository';
import { pdfInput, pdfOutput } from './fixtures/pdf-example';
import { rumboTemplate } from './fixtures/rumbo.template';

describe('EndorseService', () => {
  const service = new EndorseService(new InMemoryTemplateRepository([rumboTemplate]));
  const dto = (o: object) => o as TranslateRequestDto;

  it('traduce con la plantilla vigente', async () => {
    await expect(service.translate(dto(pdfInput))).resolves.toEqual(pdfOutput);
  });

  it('falla con TemplateNotFoundError si no hay plantilla para producto + tipo', async () => {
    await expect(service.translate(dto({ ...pdfInput, producto: 'RentaTotal' }))).rejects.toBeInstanceOf(TemplateNotFoundError);
  });

  it('lista todos los campos obligatorios faltantes sin valor por defecto', async () => {
    const { fechaCliente, fechaEfectiva, plan, ...incompleto } = pdfInput;
    const err = await service.translate(dto(incompleto)).catch((e) => e);
    expect(err).toBeInstanceOf(MissingFieldsError);
    expect(err.missing.sort()).toEqual(['fechaCliente', 'fechaEfectiva', 'plan']);
  });

  it('un campo vacío cuenta como faltante', async () => {
    const err = await service.translate(dto({ ...pdfInput, usuario: '' })).catch((e) => e);
    expect(err.missing).toEqual(['usuario']);
  });
});
