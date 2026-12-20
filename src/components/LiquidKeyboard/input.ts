const special: Record<string, string> = {
  ShiftLeft: 'Shift',
  ShiftRight: 'Shift',
  ControlLeft: 'Ctrl',
  ControlRight: 'Ctrl',
  AltLeft: 'Opt',
  AltRight: 'Opt',
  MetaLeft: 'Cmd',
  MetaRight: 'Cmd',
  Space: 'Space',
  Period: 'Period',
  Enter: 'Enter',
  NumpadEnter: 'Enter',
  Backspace: 'Backspace',
};

export function physicalKey(code: string): string | undefined {
  return /^Key[A-Z]$/.test(code) ? code.slice(3) : special[code];
}

export class KeyboardInput {
  text = '';
  private owners = new Map<string, string>();
  private listeners = new Set<(key?: string) => void>();

  subscribe = (listener: (key?: string) => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  held(key: string) {
    for (const value of this.owners.values()) if (value === key) return true;
    return false;
  }

  down(id: string, key: string, shortcut = false, shift = false) {
    if (this.owners.has(id)) return;
    this.owners.set(id, key);
    if (!shortcut && !['Ctrl', 'Cmd', 'Opt'].some((k) => this.held(k))) {
      if (key === 'Backspace') this.text = this.text.slice(0, -1);
      else if (key === 'Space') this.text += ' ';
      else if (key === 'Enter') this.text += '\n';
      else if (key === 'Period') this.text += '.';
      else if (key.length === 1) this.text += shift || this.held('Shift') ? key : key.toLowerCase();
    }
    this.listeners.forEach((notify) => notify(key));
  }

  up(id: string) {
    if (this.owners.delete(id)) this.listeners.forEach((notify) => notify());
  }

  // OS shortcuts can consume keyup. Reconcile physical keys only.
  syncModifiers(event: Pick<KeyboardEvent, 'metaKey' | 'shiftKey' | 'altKey' | 'ctrlKey'>) {
    for (const side of ['Left', 'Right']) {
      if (!event.metaKey) this.up('Meta' + side);
      if (!event.shiftKey) this.up('Shift' + side);
      if (!event.altKey) this.up('Alt' + side);
      if (!event.ctrlKey) this.up('Control' + side);
    }
  }

  releaseCommandKeys() {
    for (const id of this.owners.keys()) {
      if (
        !id.startsWith('pointer') &&
        !id.startsWith('Shift') &&
        !id.startsWith('Control') &&
        !id.startsWith('Alt')
      )
        this.up(id);
    }
  }

  clear = () => {
    this.owners.clear();
    this.listeners.forEach((notify) => notify());
  };
}

export function connect(input: KeyboardInput) {
  const events = new AbortController();
  const options = { signal: events.signal };
  window.addEventListener(
    'keydown',
    (event) => {
      input.syncModifiers(event);
      const key = physicalKey(event.code);
      if (!key || event.isComposing || event.defaultPrevented) return;
      if (
        event.target instanceof HTMLElement &&
        (event.target.isContentEditable ||
          event.target.closest('input,textarea,select,button,a[href],[role=textbox]'))
      )
        return;
      const shortcut = event.ctrlKey || event.metaKey || event.altKey;
      if (!shortcut && key === 'Space') event.preventDefault();
      if (!event.repeat) input.down(event.code, key, shortcut, event.shiftKey);
    },
    options
  );
  window.addEventListener(
    'keyup',
    (e) => {
      input.up(e.code);
      input.syncModifiers(e);
      // macOS may swallow keyup events while Command is held.
      if (e.key === 'Meta' && !e.metaKey) input.releaseCommandKeys();
    },
    options
  );
  for (const type of ['pointerup', 'pointercancel'] as const) {
    window.addEventListener(type, (e) => input.up('pointer' + e.pointerId), options);
  }
  window.addEventListener('pointermove', (e) => input.syncModifiers(e), options);
  window.addEventListener('blur', input.clear, options);
  document.addEventListener('visibilitychange', input.clear, options);
  return () => events.abort();
}
