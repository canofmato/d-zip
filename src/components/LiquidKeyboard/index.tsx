'use client';

import dynamic from 'next/dynamic';
import {
  Component,
  useState,
  useEffect,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import useMediaQuery from '@mui/material/useMediaQuery';
import { KeyboardInput, connect } from './input';
import styles from './keyboard.module.css';

const Scene = dynamic(() => import('./Scene'), { ssr: false });
const rows = [
  [...'QWERTYUIOP'],
  [...'ASDFGHJKL'],
  ['Shift', ...'ZXCVBNM', 'Backspace'],
  ['Ctrl', 'Opt', 'Cmd', 'Space', 'Period', 'Enter'],
];
const labels: Record<string, string> = {
  Shift: '⇧',
  Backspace: '⌫',
  Period: '.',
  Space: ' ',
  Ctrl: 'ctrl',
  Opt: 'opt',
  Cmd: 'cmd',
  Enter: 'enter',
};

function Fallback({ input }: { input: KeyboardInput }) {
  return (
    <div className={styles.fallback}>
      {rows.map((row) => (
        <div className={styles.row} key={row[0]}>
          {row.map((key) => (
            <button
              key={key}
              type="button"
              aria-label={key}
              style={{
                flex: key === 'Space' ? 4 : ['Shift', 'Backspace', 'Enter'].includes(key) ? 1.5 : 1,
                maxWidth: key.length === 1 ? '9.6%' : undefined,
              }}
              onMouseDown={(e) => e.preventDefault()}
              onPointerDown={(e) => {
                if (e.button === 0 && ['Shift', 'Ctrl', 'Opt', 'Cmd'].includes(key)) {
                  input.down('pointer' + e.pointerId, key);
                }
              }}
              onClick={() => {
                // Touch also synthesizes a click, sometimes with detail=0.
                // Commit characters on click only, while modifiers track holds.
                input.down('fallback', key);
                input.up('fallback');
              }}
            >
              {labels[key] ?? key}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

class ModelBoundary extends Component<{ children: ReactNode; fallback: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function Output({ input }: { input: KeyboardInput }) {
  const text = useSyncExternalStore(
    input.subscribe,
    () => input.text,
    () => ''
  );
  const output = useRef<HTMLOutputElement>(null);
  useEffect(() => {
    const element = output.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [text]);
  return (
    <output ref={output} aria-label="Typed text" className={styles.output}>
      {text}
    </output>
  );
}

export default function LiquidKeyboard() {
  const [input] = useState(() => new KeyboardInput());
  const [status, setStatus] = useState<'checking' | 'loading' | 'ready' | 'failed'>('checking');
  const [visible, setVisible] = useState(true);
  const stage = useRef<HTMLDivElement>(null);
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const mobile = useMediaQuery('(max-width: 700px)');
  useEffect(() => {
    const element = stage.current!;
    let intersecting = true;
    const update = () => setVisible(intersecting && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting;
      update();
    });
    document.addEventListener('visibilitychange', update);
    observer.observe(element);
    const probe = document.createElement('canvas').getContext('webgl2');
    queueMicrotask(() => setStatus(probe ? 'loading' : 'failed'));
    probe?.getExtension('WEBGL_lose_context')?.loseContext();
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);
  useEffect(() => {
    if (visible) return connect(input);
    input.clear();
  }, [input, visible]);
  const fallback = <Fallback input={input} />;
  return (
    <section className={styles.keyboard} aria-label="Liquid keyboard">
      <div ref={stage} className={styles.stage} data-status={status}>
        <ModelBoundary fallback={fallback}>
          {(status === 'loading' || status === 'ready') && (
            <Scene
              input={input}
              reduced={reduced}
              mobile={mobile}
              visible={visible}
              onStatus={setStatus}
            />
          )}
          {status !== 'ready' && fallback}
        </ModelBoundary>
      </div>
      <Output input={input} />
      <p className={styles.prompt}>PRESS THE KEYS. MAKE IT MOVE.</p>
    </section>
  );
}
