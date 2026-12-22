import { Request, ResponseToolkit } from '@hapi/hapi';
import { TranslateRequestDto } from '../entities/translate-request.dto';
import { EndorseService } from '../services/endorse.service';

export class EndorseController {
  constructor(private readonly service: EndorseService) {}

  translate = async (request: Request, h: ResponseToolkit) => {
    const result = await this.service.translate(request.payload as TranslateRequestDto);
    return h.response(result).code(200);
  };
}
