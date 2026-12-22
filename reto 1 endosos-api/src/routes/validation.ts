import Boom from '@hapi/boom';
import Joi from 'joi';

/** JSON plano: producto y tipoEndoso obligatorios; el resto, valores simples (sin objetos anidados). */
export const translatePayload = Joi.object({
  producto: Joi.string().trim().min(1).required(),
  tipoEndoso: Joi.string().trim().min(1).required()
})
  .pattern(Joi.string(), Joi.alternatives(Joi.string().allow(''), Joi.number(), Joi.boolean()))
  .required();

export const tokenPayload = Joi.object({
  clientId: Joi.string().required(),
  clientSecret: Joi.string().required()
}).required();

export const failAction = async (_req: unknown, _h: unknown, err?: Error) => {
  throw Boom.badRequest(err?.message ?? 'Solicitud inválida');
};
