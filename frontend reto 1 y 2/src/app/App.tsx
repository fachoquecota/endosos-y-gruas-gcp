import { useState } from 'react';
import { EndososPage } from '@/features/endosos';
import { GruasPage } from '@/features/gruas';

/** Pestañas de la app: una por reto. */
const TABS = {
  endosos: { label: 'Reto 1 · Endosos', Page: EndososPage },
  gruas: { label: 'Reto 2 · Grúas', Page: GruasPage },
} as const;

type TabKey = keyof typeof TABS;

export function App() {
  const [tab, setTab] = useState<TabKey>('endosos');
  const { Page } = TABS[tab];
  return (
    <>
      <header>
        <h1>Interseguro · Evolution</h1>
        <nav>
          {(Object.keys(TABS) as TabKey[]).map((key) => (
            <button key={key} className={tab === key ? 'on' : ''} onClick={() => setTab(key)}>
              {TABS[key].label}
            </button>
          ))}
        </nav>
      </header>
      <main>
        <Page />
      </main>
    </>
  );
}
