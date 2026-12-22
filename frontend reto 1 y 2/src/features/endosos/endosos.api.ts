import { env } from '@/config/env';
import { postJson } from '@/shared/api/http-client';

export const TRANSLATE_PATH = '/v1/endorse/translate';

/** Traduce el JSON plano de la app cliente al JSON estructurado del core. */
export const translateEndorsement = (body: unknown) => postJson(env.api.endosos, TRANSLATE_PATH, body);
