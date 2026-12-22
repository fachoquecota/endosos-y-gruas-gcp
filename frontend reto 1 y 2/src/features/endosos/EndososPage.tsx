import { env } from '@/config/env';
import { JsonPanel } from '@/shared/components/JsonPanel';
import { TRANSLATE_PATH, translateEndorsement } from './endosos.api';
import { endosoExamples } from './endosos.examples';

/** Reto 1: traductor de endosos. */
export function EndososPage() {
  return (
    <section>
      <h2>Traductor de endosos</h2>
      <p className="lead">
        Envía el JSON plano de la app cliente y recibe el JSON estructurado que consume el core. API: <code>{env.api.endosos}</code>
      </p>
      <JsonPanel title="JSON plano" endpoint={TRANSLATE_PATH} examples={endosoExamples} onSend={translateEndorsement} />
    </section>
  );
}
