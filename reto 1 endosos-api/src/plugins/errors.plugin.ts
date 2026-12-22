import Boom from '@hapi/boom';
import { Plugin, Request, ResponseToolkit } from '@hapi/hapi';
import { MissingFieldsError, TemplateNotFoundError } from '../entities/errors';

/** Traduce errores de negocio a respuestas HTTP uniformes { statusCode, error, message, missing? }. */
export const errorsPlugin: Plugin<void> = {
  name: 'errors',
  register(server) {
    server.ext('onPreResponse', (request: Request, h: ResponseToolkit) => {
      const response = request.response;
      if (!Boom.isBoom(response)) return h.continue;

      if (response instanceof TemplateNotFoundError) {
        return h.response({ statusCode: 404, error: 'Not Found', message: response.message }).code(404);
      }
      if (response instanceof MissingFieldsError) {
        return h.response({ statusCode: 422, error: 'Unprocessable Entity', message: response.message, missing: response.missing }).code(422);
      }
      if (response.output.statusCode >= 500) request.log(['error'], response);
      return h.continue;
    });
  }
};
