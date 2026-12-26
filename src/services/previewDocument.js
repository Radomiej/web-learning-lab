const BRIDGE_SOURCE = 'web-learning-lab';
import { compileJsx, getReactRuntimeScripts } from './reactRuntimeAssets.js';
import { resolveDocumentResources } from './localResources.js';
import { getGameRuntimeScript } from './gameRuntime.js';
import { inlineGameUiFonts } from '../data/gameUiTheme.js';

function escapeInlineScript(source = '') {
  return String(source)
    .replace(/<\/script/gi, '\\x3c/script')
    .replace(/<script/gi, '\\x3cscript');
}

function extractAttributeText(openingTag = '') {
  return openingTag
    .replace(/^<html\b/i, '')
    .replace(/>\s*$/, '')
    .trim();
}

function serializeAttributes(element) {
  return [...element.attributes]
    .map((a) => `${a.name}="${a.value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`)
    .join(' ');
}

export function normalizeHtmlDocument(html = '') {
  // The editor shows ordinary file references. The sandbox supplies their
  // current contents inline, so they must not also load from the Vite server.
  const source = String(html).trim()
    .replace(/<link\b[^>]*href=["'](?:\.\/)?(?:base|theme)\.css["'][^>]*>/gi, '')
    .replace(/<script\b[^>]*src=["'](?:\.\/)?script\.js["'][^>]*>\s*<\/script>/gi, '');
  const isFullDocument = /<!doctype\s+html/i.test(source)
    || /<html\b/i.test(source)
    || /<head\b/i.test(source)
    || /<body\b/i.test(source);

  if (!isFullDocument) {
    return {
      doctype: '<!doctype html>',
      htmlAttributes: 'lang="pl"',
      headMarkup: '<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">',
      bodyMarkup: source,
      bodyAttributes: '',
    };
  }

  const doctype = source.match(/<!doctype[^>]*>/i)?.[0] ?? '<!doctype html>';

  // Parse like a browser: stray text outside head/body (np. echo przed
  // <!doctype> w wyjściu PHP) trafia do <body>, a atrybuty <html>/<body>
  // są zachowane. Regex fallback dla środowisk bez DOMParser.
  if (typeof DOMParser === 'function') {
    const doc = new DOMParser().parseFromString(source, 'text/html');
    return {
      doctype,
      htmlAttributes: serializeAttributes(doc.documentElement) || 'lang="pl"',
      headMarkup: doc.head?.innerHTML ?? '',
      bodyMarkup: doc.body?.innerHTML ?? '',
      bodyAttributes: doc.body ? serializeAttributes(doc.body) : '',
    };
  }

  const htmlOpeningTag = source.match(/<html\b[^>]*>/i)?.[0] ?? '<html lang="pl">';
  const headMarkup = source.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? '';
  const bodyMarkup = source.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? '';

  return {
    doctype,
    htmlAttributes: extractAttributeText(htmlOpeningTag) || 'lang="pl"',
    headMarkup,
    bodyMarkup,
    bodyAttributes: '',
  };
}

function selectorMatches(element, selector) {
  if (!selector) return false;
  try {
    return element.matches(selector);
  } catch {
    return false;
  }
}

export function createRuntimeBridge({ requestedSignals = [], runId = null } = {}) {
  const serializedSignals = JSON.stringify(requestedSignals);

  return `
(function webLearningLabBridge() {
  const source = ${JSON.stringify(BRIDGE_SOURCE)};
  const requestedSignals = ${serializedSignals};

  function send(type, payload) {
    window.parent.postMessage({ source, runId: ${JSON.stringify(runId)}, type, payload }, '*');
  }

  function stringify(value) {
    try {
      return String(value);
    } catch (error) {
      return '[unstringifiable value]';
    }
  }

  function selectorMatches(element, selector) {
    if (!element || !selector) return false;
    try { return element.matches(selector); } catch { return false; }
  }

  function describeElement(element) {
    if (!element) return { exists: false, text: '', attrs: {} };
    return {
      exists: true,
      text: element.textContent || '',
      className: typeof element.className === 'string' ? element.className : '',
      visible: Boolean(element.getClientRects().length),
      attrs: Array.from(element.attributes).reduce((result, attribute) => {
        result[attribute.name] = attribute.value;
        return result;
      }, {}),
    };
  }

  function cloneValue(value) {
    if (value === undefined) return null;
    try {
      return JSON.parse(JSON.stringify(value));
    } catch {
      return stringify(value);
    }
  }

  // Fetch shim: relatywne adresy .php nie istnieją w podglądzie srcdoc —
  // przekazujemy je do rodzica, który wykonuje projekt w php-wasm.
  const nativeFetch = typeof window.fetch === 'function' ? window.fetch.bind(window) : null;
  const fetchCalls = new Map();
  let fetchSeq = 0;
  window.fetch = function bridgedFetch(input, init = {}) {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    const isRelativePhp = url && !/^[a-z][a-z0-9+.-]*:/i.test(url) && !url.startsWith('//') && /\\.php($|[?#])/i.test(url);
    if (!isRelativePhp) {
      if (nativeFetch) return nativeFetch(input, init);
      return Promise.reject(new TypeError('W podglądzie działa fetch tylko do plików .php projektu: ' + url));
    }
    const method = String(init.method || 'GET').toUpperCase();
    let headers = {};
    try { headers = init.headers ? Object.fromEntries(new Headers(init.headers).entries()) : {}; } catch {}
    let body = init.body == null ? '' : init.body;
    if (body instanceof FormData || body instanceof URLSearchParams) {
      body = new URLSearchParams(body).toString();
      if (!Object.keys(headers).some(key => key.toLowerCase() === 'content-type')) {
        headers['content-type'] = 'application/x-www-form-urlencoded';
      }
    } else {
      body = String(body);
    }
    const queryIndex = url.indexOf('?');
    const path = queryIndex === -1 ? url : url.slice(0, queryIndex);
    const query = {};
    if (queryIndex !== -1) {
      try { for (const [key, value] of new URLSearchParams(url.slice(queryIndex + 1))) query[key] = value; } catch {}
    }
    const id = 'fetch-' + (++fetchSeq);
    send('php-fetch', { id, path, method, query, headers, body });
    return new Promise((resolve, reject) => { fetchCalls.set(id, { resolve, reject }); });
  };
  function handleFetchResult(payload = {}) {
    const call = fetchCalls.get(payload.id);
    if (!call) return;
    fetchCalls.delete(payload.id);
    if (payload.error) {
      call.reject(new TypeError(stringify(payload.error)));
      return;
    }
    try {
      call.resolve(new Response(payload.body == null ? '' : String(payload.body), {
        status: Number(payload.status) || 200,
        headers: payload.headers || {},
      }));
    } catch (error) {
      call.reject(error);
    }
  }

  // jsProbe checks evaluate an expression in the student's global scope, so
  // top-level let/const bindings are visible to the indirect eval below.
  function collectProbes() {
    const probes = {};
    for (const signal of requestedSignals) {
      if (!signal || signal.type !== 'jsProbe' || typeof signal.expression !== 'string') continue;
      try {
        const value = window.eval('(' + signal.expression + ')');
        probes[signal.id] = { ok: true, value: cloneValue(value), text: stringify(value) };
      } catch (error) {
        probes[signal.id] = { ok: false, error: stringify(error && error.message ? error.message : error) };
      }
    }
    return probes;
  }

  function snapshot() {
    const elements = Array.from(document.querySelectorAll('*')).map((element) => ({
      tagName: element.tagName.toLowerCase(),
      id: element.id,
      className: typeof element.className === 'string' ? element.className : '',
      text: element.textContent || '',
      attributes: Array.from(element.attributes).reduce((result, attribute) => {
        result[attribute.name] = attribute.value;
        return result;
      }, {}),
    }));
    const styles = requestedSignals
      .filter((signal) => signal && signal.type === 'computedStyle' && signal.selector && signal.property)
      .map((signal) => {
        let element = null;
        try { element = document.querySelector(signal.selector); } catch {}
        return {
          selector: signal.selector,
          property: signal.property,
          value: element ? getComputedStyle(element).getPropertyValue(signal.property).trim() : null,
        };
      });
    const dom = requestedSignals.reduce((result, signal) => {
      if (!signal || !signal.selector || !['elementExists', 'attributeEquals', 'textContains', 'textEquals', 'reactRendered'].includes(signal.type)) return result;
      let element = null;
      try { element = document.querySelector(signal.selector); } catch {}
      result[signal.selector] = describeElement(element);
      return result;
    }, {});
    const reactSignal = requestedSignals.find((signal) => signal && signal.type === 'reactRendered');
    let reactTarget = null;
    try { reactTarget = document.querySelector(reactSignal?.selector || '#root'); } catch {}

    send('signals', {
      html: document.documentElement.outerHTML,
      text: document.body ? document.body.innerText : '',
      elements,
      dom,
      styles,
      react: {
        rootReady: Boolean(window.React && window.ReactDOM && reactTarget && reactTarget.childElementCount > 0 && Object.keys(document.querySelector('#root') || {}).some(key => key.startsWith('__reactContainer'))),
      },
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight,
        clientWidth: document.documentElement.clientWidth || window.innerWidth,
        scrollWidth: Math.max(document.documentElement.scrollWidth, document.body ? document.body.scrollWidth : 0),
      },
      probes: collectProbes(),
    });
  }

  function collectGameScenarios() {
    const results = {};
    for (const check of requestedSignals.filter(check => check.type === 'gameScenario')) {
      try {
        if (!window.GameLab) throw new Error('Brak silnika GameLab.');
        results[check.id] = { ok: true, snapshot: window.GameLab.evaluateScenario(check.scenario || {}) };
      } catch (error) {
        results[check.id] = { ok: false, error: stringify(error.message || error) };
      }
    }
    if (Object.keys(results).length > 0) send('signals', { gameScenarios: results });
  }

  ['log', 'warn', 'error'].forEach((level) => {
    const original = typeof console[level] === 'function' ? console[level].bind(console) : function noop() {};
    console[level] = function bridgedConsole(...args) {
      original(...args);
      send('console', { level, args: args.map(stringify) });
    };
  });

  window.addEventListener('error', (event) => {
    send('runtime-error', { message: stringify(event.error || event.message), source: event.filename || '', line: event.lineno || 0 });
  });
  window.addEventListener('unhandledrejection', (event) => {
    send('runtime-error', { message: stringify(event.reason) });
  });

  // The sandboxed iframe blocks native form submission before the submit
  // event, so replay validation and the event after real activation — the
  // same path an unsandboxed browser would take. Capture phase sees clicks
  // and keys even when student code stops propagation; the defaultPrevented
  // check runs deferred, once every listener had its say.
  let lastFormSubmit = null;
  function replayFormSubmit(form) {
    if (typeof form.reportValidity === 'function' && !form.reportValidity()) {
      lastFormSubmit = { dispatched: false, canceled: false, validationFailed: true };
      return;
    }
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    // The submit listener below records the outcome on a microtask.
  }
  document.addEventListener('submit', (event) => {
    // Read canceled only after propagation — covers the replayed event and
    // a native one in environments that do not block submissions.
    queueMicrotask(() => {
      lastFormSubmit = { dispatched: true, canceled: event.defaultPrevented };
    });
  });
  document.addEventListener('click', (event) => {
    lastFormSubmit = null;
    const trigger = event.target && typeof event.target.closest === 'function'
      ? event.target.closest('button, input[type="submit"], input[type="image"]') : null;
    const form = trigger && (trigger.form || trigger.closest('form'));
    const isSubmitTrigger = trigger instanceof HTMLButtonElement
      ? trigger.type === 'submit'
      : trigger instanceof HTMLInputElement && /^(submit|image)$/i.test(trigger.type || '');
    if (!form || !isSubmitTrigger) return;
    window.setTimeout(() => {
      if (!event.defaultPrevented && !lastFormSubmit) replayFormSubmit(form);
    }, 0);
  }, true);
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;
    const field = event.target;
    if (!field || typeof field.closest !== 'function' || /^(TEXTAREA|BUTTON|SELECT|A)$/.test(field.tagName || '')) return;
    const form = field.form || field.closest('form');
    if (!form) return;
    const submitter = form.querySelector('button[type="submit"]:not([disabled]), input[type="submit"]:not([disabled]), input[type="image"]:not([disabled]), button:not([type]):not([disabled])');
    window.setTimeout(() => {
      if (event.defaultPrevented) return;
      if (submitter) submitter.click();
      else if (!lastFormSubmit) replayFormSubmit(form);
    }, 0);
  }, true);

  // Nawigacja między stronami .php: sandbox blokuje prawdziwe przejścia,
  // więc link i submit lecą przez shim fetch do php.wasm, a odpowiedź
  // podmienia dokument — jak natywna nawigacja przeglądarki. Kod strony,
  // który sam preventuje submit/click (np. własny fetch), ma pierwszeństwo.
  function isPhpHref(url) {
    return Boolean(url) && !/^[a-z][a-z0-9+.-]*:/i.test(url) && !url.startsWith('//') && /\.php($|[?#])/i.test(url);
  }
  function swapPhpDocument(html, fragment) {
    const doc = new DOMParser().parseFromString(String(html), 'text/html');
    document.title = doc.title;
    document.body.replaceChildren(...doc.body.childNodes);
    if (fragment) {
      const target = document.getElementById(fragment);
      if (target && typeof target.scrollIntoView === 'function') target.scrollIntoView();
    }
  }
  function navigatePhp(url, options = {}, depth = 0) {
    let target = String(url);
    let fragment = '';
    const hashIndex = target.indexOf('#');
    if (hashIndex !== -1) {
      fragment = target.slice(hashIndex + 1);
      target = target.slice(0, hashIndex) || 'index.php';
    }
    window.fetch(target, options).then(async (response) => {
      const location = response.headers && typeof response.headers.get === 'function'
        ? response.headers.get('location') : null;
      if (location && response.status >= 300 && response.status < 400 && depth < 4) {
        navigatePhp(location, {}, depth + 1);
        return;
      }
      swapPhpDocument(await response.text(), fragment);
    }).catch(() => {});
  }
  document.addEventListener('submit', (event) => {
    if (event.defaultPrevented) return;
    const form = event.target;
    if (!form || typeof form.getAttribute !== 'function' || typeof FormData !== 'function') return;
    const method = String(form.getAttribute('method') || 'get').toUpperCase();
    const action = form.getAttribute('action');
    if (!action || !isPhpHref(action)) return;
    event.preventDefault();
    const params = new URLSearchParams(new FormData(form));
    if (method === 'POST') {
      navigatePhp(action, { method: 'POST', body: params });
    } else {
      // Przeglądarka przy GET wymienia query z action na pola formularza;
      // fragment (#kotwica) zostaje z action i doklejamy go po query.
      const [pathAndFrag] = action.split('?');
      const [path, frag] = pathAndFrag.split('#');
      const target = params.toString() ? path + '?' + params : path;
      navigatePhp(frag ? target + '#' + frag : target);
    }
  });
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = event.target && typeof event.target.closest === 'function'
      ? event.target.closest('a[href]') : null;
    if (!anchor) return;
    const href = anchor.getAttribute('href') || '';
    if (!isPhpHref(href)) return;
    event.preventDefault();
    navigatePhp(href);
  });
  window.addEventListener('keydown', event => {
    if (!window.GameLab) return;
    if (event.key === 'Escape') send('exit-game-fullscreen', {});
    if (event.key === 'Tab' && !event.shiftKey && document.activeElement?.tagName === 'CANVAS') send('game-tab-boundary', {});
  });

  window.addEventListener('message', (event) => {
    const message = event.data;
    if (!message || message.source !== source) return;
    if (message.type === 'php-fetch-result') {
      handleFetchResult(message.payload || {});
      return;
    }
    if (message.type === 'collect-signals') {
      collectGameScenarios();
      snapshot();
      return;
    }
    if (message.type !== 'run-action') return;
    const action = message.payload || {};
    let element = null;
    try { element = document.querySelector(action.selector); } catch {}
    if (!element) {
      // Doc may still be settling after a run — retry briefly before failing.
      const interactionKey = action.checkId || action.id || action.selector;
      let missingRetries = 0;
      const retryMissing = () => {
        try { element = document.querySelector(action.selector); } catch {}
        if (element) {
          window.dispatchEvent(new MessageEvent('message', { data: { source, type: 'run-action', payload: action } }));
          return;
        }
        if (++missingRetries > 10) {
          send('signals', { interactions: { [interactionKey]: { ok: false, selector: action.selector, reason: 'missing-selector' } }, action: { ok: false, selector: action.selector, reason: 'missing-selector' } });
          snapshot();
          return;
        }
        window.setTimeout(retryMissing, 150);
      };
      window.setTimeout(retryMissing, 150);
      return;
    }
    const before = describeElement(action.resultSelector ? document.querySelector(action.resultSelector) : element);
    if (action.action === 'click') element.click();
    if (action.action === 'input') {
      const setter = Object.getOwnPropertyDescriptor(element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, 'value')?.set;
      if (setter) setter.call(element, action.value == null ? '' : String(action.value));
      else element.value = action.value == null ? '' : String(action.value);
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const interactionId = action.checkId || action.id || action.selector;
    const finishInteraction = () => {
      const target = action.resultSelector ? document.querySelector(action.resultSelector) : element;
      const interaction = describeElement(target);
      const formSubmit = action.action === 'click' ? lastFormSubmit : null;
      send('signals', { interactions: { [interactionId]: { ...interaction, before, ok: Boolean(target), ...(formSubmit ? { formSubmit } : {}) } } });
      snapshot();
    };
    // Async results (np. fetch → php-wasm) potrafią trwać sekundami — wydłużamy
    // oczekiwanie tylko dopóki któryś fetch jest w toku; bez niego kończymy
    // po krótkim czasie ustalenia jak dawniej.
    const checkSpec = requestedSignals.find(check => check && (check.id === interactionId));
    const expectsText = checkSpec && checkSpec.expected && (checkSpec.expected.text != null || checkSpec.expected.textEquals != null);
    if (!expectsText) {
      window.setTimeout(finishInteraction, 50);
      return;
    }
    const beforeKey = JSON.stringify(before);
    const startedAt = Date.now();
    const deadline = startedAt + 9000;
    const pollInteraction = () => {
      const target = action.resultSelector ? document.querySelector(action.resultSelector) : element;
      const changed = JSON.stringify(describeElement(target)) !== beforeKey;
      const elapsed = Date.now() - startedAt;
      const settled = fetchCalls.size === 0 && elapsed > 300;
      if (changed || settled || Date.now() > deadline) {
        finishInteraction();
        return;
      }
      window.setTimeout(pollInteraction, 100);
    };
    window.setTimeout(pollInteraction, 60);
  });

  // Only asynchronous lesson checks observe later DOM updates; other runtimes keep their existing cost.
  if (requestedSignals.some(check => check.pendingText)) {
    let pendingSnapshot;
    new MutationObserver(() => {
      window.clearTimeout(pendingSnapshot);
      pendingSnapshot = window.setTimeout(snapshot, 10);
    }).observe(document.documentElement, { childList: true, characterData: true, subtree: true });
  }
  // Ready meldujemy przy DOMContentLoaded — load czeka na podzasoby (fonty,
  // media), a ich utknięte żądanie zatrzymywało podgląd w stanie running.
  // Snapshot zostaje na load: wtedy obrazy i media mają już wymiary.
  let announced = false;
  function announce() {
    if (announced) return;
    announced = true;
    send('ready', { track: ${JSON.stringify('TRACK_PLACEHOLDER')} });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => window.setTimeout(announce, 100));
  } else {
    window.setTimeout(announce, 100);
  }
  window.addEventListener('load', () => {
    window.setTimeout(() => {
      announce();
      collectGameScenarios();
      snapshot();
    }, 100);
  });
})();
`;
}

import { orbitPreviewScripts } from './orbitPreview.js';

export function buildPreviewDocument(files = {}, options = {}) {
  const orbit = orbitPreviewScripts(import.meta.env.DEV && import.meta.env.VITE_ORBIT_PREVIEW === '1');
  if (files.files) {
    const documentPath = options.documentPath || files.entry;
    const runtimeModule = documentPath === files.entry && files.runtime?.kind === 'react-cra'
      ? files.runtime.module
      : null;
    const document = resolveDocumentResources(files, documentPath, { runtimeModule });
    const bridge = createRuntimeBridge({requestedSignals:options.requestedSignals ?? [],runId:options.runId}).replace('TRACK_PLACEHOLDER', String(options.track ?? 'html'));
    // A JSX file can be added on any track, so load the local runtime when present.
    const needsReact = options.track === 'react'
      || files.runtime?.kind?.startsWith('react')
      || Object.keys(files.files).some(path=>path.endsWith('.jsx'));
    const runtime=needsReact ? Object.values(getReactRuntimeScripts()) : [];
    const gameRuntime = files.runtime?.kind === 'game-js' ? [getGameRuntimeScript()] : [];
    const scripts=[bridge,...orbit,...runtime,...gameRuntime,...(options.runtimeScripts ?? [])].map(code=>`<script data-runtime="true">${escapeInlineScript(code)}</script>`).join('');
    const errorScript=document.errors.length ? `<script>throw new Error(${JSON.stringify(document.errors.join('\n')).replace(/</g,'\\u003c')});</script>` : '';
    return `${document.doctype}<html ${document.htmlAttributes}><head>${scripts}${inlineGameUiFonts(document.headMarkup)}</head><body ${document.bodyAttributes || ''}>${document.bodyMarkup}${errorScript}</body></html>`;
  }
  const normalized = normalizeHtmlDocument(files.html ?? '');
  const baseCss = inlineGameUiFonts(files.baseCss ?? '');
  const themeCss = inlineGameUiFonts(files.themeCss ?? '');
  const isReactTrack = options.track === 'react';
  const compilation = isReactTrack ? compileJsx(files.js ?? '') : null;
  const compiledStudentCode = compilation?.warnings.length ? 'throw new Error(' + JSON.stringify(compilation.warnings.join('\n')) + ');' : isReactTrack ? compilation.code : String(files.js ?? '');
  const studentJavaScript = escapeInlineScript(compiledStudentCode);
  const bridge = createRuntimeBridge({ requestedSignals: options.requestedSignals ?? [], runId:options.runId })
    .replace('TRACK_PLACEHOLDER', String(options.track ?? 'html'));
  const reactRuntime = isReactTrack ? getReactRuntimeScripts() : null;
  const localRuntimeScripts = reactRuntime ? [reactRuntime.react, reactRuntime.reactDom] : [];
  const runtimeScripts = localRuntimeScripts
    .concat(orbit, options.runtimeScripts ?? [])
    .map((script) => `<script data-runtime="true">${escapeInlineScript(script)}</script>`)
    .join('');
  const bridgeScript = `<script data-runtime="bridge">${escapeInlineScript(bridge)}</script>`;
  const styleMarkup = [
    `<style data-file="base.css">${baseCss}</style>`,
    `<style data-file="theme.css">${themeCss}</style>`,
  ].join('');

  return `${normalized.doctype}<html ${normalized.htmlAttributes}><head>${normalized.headMarkup}${styleMarkup}</head><body ${normalized.bodyAttributes || ''}>${normalized.bodyMarkup}${bridgeScript}${runtimeScripts}<script data-file="script.js">${studentJavaScript}</script></body></html>`;
}
