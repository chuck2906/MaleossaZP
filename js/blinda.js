// Blinda: va per primo nel pacchetto. Blocca le funzioni di base del browser che ricevono i dati
// veri del gioco (soldi, garage, codici),
// così dalla console non si possono sostituire con altre che li cambiano. Non ferma chi modifica
// gioco.js o esegue codice prima del gioco.
{
  const chiodo = (o, k) => {
    const d = o && Object.getOwnPropertyDescriptor(o, k);

    if (!d?.configurable) {
      return;
    }

    try {
      Object.defineProperty(
        o,
        k,
        'value' in d ? { writable: false, configurable: false } : { configurable: false },
      );
    } catch (e) {}
  };

  const blocca = o => {
    if (!o) {
      return;
    }

    for (const k of Reflect.ownKeys(o)) {
      chiodo(o, k);
    }

    try {
      Object.preventExtensions(o);
    } catch (e) {}
  };

  const G = [
    'JSON',
    'Math',
    'Reflect',
    'Object',
    'Array',
    'String',
    'Number',
    'Date',
    'Map',
    'Set',
    'RegExp',
    'Promise',
    'Uint8Array',
    'TextEncoder',
    'TextDecoder',
  ];

  const iter = x => Object.getPrototypeOf(x[Symbol.iterator]());

  for (const n of G) {
    const g = globalThis[n];

    if (!g) {
      continue;
    }

    if (g.prototype && n !== 'Object') {
      blocca(g.prototype);
    }

    blocca(g);
  }

  for (const o of [
    iter([]),
    iter(new Map()),
    iter(new Set()),
    iter(''),
    iter('a'.matchAll(/a/g)),
    Object.getPrototypeOf(iter([])),
    Object.getPrototypeOf(Uint8Array),
    Object.getPrototypeOf(Uint8Array.prototype),
    globalThis.Crypto?.prototype,
    globalThis.SubtleCrypto?.prototype,
    globalThis.Performance?.prototype,
    globalThis.Storage?.prototype,
  ]) {
    blocca(o);
  }

  for (const k of ['call', 'apply', 'bind']) {
    chiodo(Function.prototype, k);
  }

  // Object.prototype resta scrivibile, le librerie ridefiniscono toString e constructor sui propri
  // oggetti: qui basta che non si possa aggiungere nulla
  Object.preventExtensions(Object.prototype);

  // anche gli oggetti veri, non solo i loro prototipi: altrimenti si aggiunge una funzione con lo
  // stesso nome direttamente lì sopra
  for (const o of [globalThis.crypto, globalThis.crypto?.subtle, globalThis.performance]) {
    if (o) {
      try {
        Object.preventExtensions(o);
      } catch (e) {}
    }
  }

  for (const k of [
    ...G,
    'crypto',
    'performance',
    'localStorage',
    'requestAnimationFrame',
    'setTimeout',
    'clearTimeout',
    'parseInt',
    'parseFloat',
    'isFinite',
  ]) {
    chiodo(globalThis, k);
  }
}
