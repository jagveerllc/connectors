/* SPDX-License-Identifier: Apache-2.0
   Ayrport game SDK v2. No account tokens or cross-game identifiers enter the frame. */
(function (window) {
  'use strict';
  const pending = new Map();
  const listeners = new Map();
  let sequence = 0;
  let configuration = null;
  const methods = new Set(['capabilities', 'getPlayer', 'loadSave', 'save', 'listSlots', 'deleteSave',
    'loadPreferences', 'updatePreferences',
    'submitScore', 'leaderboard', 'myScore', 'unlockAchievement', 'listAchievements', 'createRoom', 'joinRoom', 'readRoom', 'sendMessage', 'leaveRoom',
    'getInvitation', 'inviteToRoom', 'realtimeConnect', 'realtimeSend', 'realtimeDisconnect']);
  const failure = (code, message) => Object.assign(new Error(message), { code });
  function unlockAchievement(id) {
    if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,32}$/.test(id))
      return Promise.reject(failure('invalid-achievement', 'An achievement id is 1 to 32 letters, digits, underscores or hyphens.'));
    return request('unlockAchievement', { achievement: id });
  }
  function updatePreferences(options) {
    const patch = options?.patch;
    try {
      if (!patch || typeof patch !== 'object' || Array.isArray(patch) ||
          Object.keys(options).some(key => key !== 'patch') || Object.keys(patch).length > 32)
        throw new Error();
      for (const [key, value] of Object.entries(patch)) {
        if (!/^[A-Za-z][A-Za-z0-9_-]{0,31}$/.test(key) || /[\r\n]/.test(key) || ['constructor', 'prototype'].includes(key) ||
            !(value === null || typeof value === 'boolean' ||
              (typeof value === 'string' && value.length <= 128) ||
              (typeof value === 'number' && Number.isFinite(value)))) throw new Error();
      }
      if (new TextEncoder().encode(JSON.stringify(patch)).length > 4096) throw new Error();
    } catch { return Promise.reject(failure('invalid-preferences', 'Preferences must be a bounded flat settings object.')); }
    return request('updatePreferences', options);
  }
  // A score as its board reads (the leaderboard answer's format and decimals): 12,345; 1:23.456; 12.34.
  const grouped = new Intl.NumberFormat('en');
  function formatScore(score, board) {
    if (typeof score !== 'number' || !Number.isFinite(score)) throw new TypeError('A score is a finite number');
    const abs = Math.abs(Math.trunc(score)), sign = score <= -1 ? '-' : '';
    const pad = (n, width) => String(n).padStart(width, '0');
    if (board?.format === 'time') {
      const hours = Math.floor(abs / 3600000), minutes = Math.floor(abs / 60000) % 60;
      const rest = `${pad(Math.floor(abs / 1000) % 60, 2)}.${pad(abs % 1000, 3)}`;
      return hours > 0 ? `${sign}${grouped.format(hours)}:${pad(minutes, 2)}:${rest}` : `${sign}${minutes}:${rest}`;
    }
    if (board?.format === 'decimal') {
      const places = Math.min(Math.max(Math.trunc(Number(board.decimals) || 0), 1), 4), unit = 10 ** places;
      return `${sign}${grouped.format(Math.floor(abs / unit))}.${pad(abs % unit, places)}`;
    }
    return sign + grouped.format(abs);
  }
  function validRoute(origin, nonce) {
    if (window.parent === window || typeof origin !== 'string' || typeof nonce !== 'string') return false;
    try {
      const url = new URL(origin);
      const local = ['localhost', '127.0.0.1', '[::1]', 'lvh.me'].includes(url.hostname) || url.hostname.endsWith('.localhost') || url.hostname.endsWith('.lvh.me');
      return url.origin === origin && (url.protocol === 'https:' || (url.protocol === 'http:' && local)) &&
        /^[A-Za-z0-9_-]{16,128}$/.test(nonce);
    } catch { return false; }
  }
  function configure(origin, nonce) {
    if (excerpt || gamelet || configuration || !validRoute(origin, nonce)) return false;
    configuration = { origin, nonce };
    return true;
  }
  function request(method, payload = {}) {
    return new Promise((resolve, reject) => {
      if (!configuration) return reject(failure('unavailable', 'Open this game inside Ayrport.'));
      if (!methods.has(method)) return reject(failure('unsupported-method', 'Unsupported service method.'));
      if (pending.size >= 32) return reject(failure('busy', 'Too many pending game requests.'));
      let encoded;
      try {
        if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error();
        encoded = JSON.stringify(payload);
      } catch { return reject(failure('invalid-request', 'Payload must be a JSON object.')); }
      if (encoded.length > 1100000) return reject(failure('too-large', 'The request is over 1 MiB of JSON.'));
      const id = `v2_${++sequence}`;
      const timer = window.setTimeout(() => { pending.delete(id); reject(failure('timeout', 'Ayrport did not respond.')); }, 15000);
      pending.set(id, { resolve, reject, timer });
      window.parent.postMessage({ protocol: 'ayrport.bridge', version: 2, type: 'request', id, method,
        payload: JSON.parse(encoded), nonce: configuration.nonce }, configuration.origin);
    });
  }
  // Lifecycle signals for the host's player (a loading bar, load times): fire and forget, no answer.
  let gameReady = false;
  let reportedProgress = -1;
  function notify(body) {
    if (!configuration) return false;
    window.parent.postMessage({ protocol: 'ayrport.bridge', version: 2, type: 'lifecycle', ...body,
      nonce: configuration.nonce }, configuration.origin);
    return true;
  }
  function loadingProgress(fraction) {
    if (typeof fraction !== 'number' || !Number.isFinite(fraction))
      throw new TypeError('Loading progress is a number from 0 to 1');
    // Whole percents only, never backwards, and nothing after ready(): at most 101 messages.
    const percent = Math.floor(Math.min(1, Math.max(0, fraction)) * 100);
    if (gameReady || percent <= reportedProgress) return false;
    reportedProgress = percent;
    return notify({ event: 'loading', progress: percent / 100 });
  }
  function ready() {
    if (gameReady) return false;
    gameReady = true;
    return notify({ event: 'ready' });
  }
  // Where the game's scripts fail, for its creator's statistics: the kind of error and its place in the game's own
  // files. Never the text of an error, which can contain what a player typed. At most 10 different ones.
  const failures = new Set();
  function reportFailure(error, address, line, column) {
    try {
      // A rejected promise has no place of its own, but the first line of its stack does.
      if (!address) [, address, line, column] = /(https?:\/\/[^\s()]+?):(\d+):(\d+)/.exec(error.stack);
      const url = new URL(address);
      if (url.origin !== window.location.origin) return;
      const body = { event: 'error', errorType: String(error?.name || 'Error').slice(0, 40),
        file: decodeURIComponent(url.pathname.slice(1)) || 'index.html', line: Number(line) || 0, column: Number(column) || 0 };
      const key = JSON.stringify(body);
      if (failures.size < 10 && !failures.has(key) && notify(body)) failures.add(key);
    } catch { /* An error that doesn't say where it comes from. */ }
  }
  window.addEventListener('error', event => reportFailure(event.error, event.filename, event.lineno, event.colno));
  window.addEventListener('unhandledrejection', event => reportFailure(event.reason));
  // Ayrport.storage: an opt-in mirror of the game's localStorage keys in one cloud save slot. Every launch has an
  // origin of its own, so localStorage starts empty each time; for signed-in players this brings it back.
  const MIRROR_FORMAT = 'ayrport.localStorage.v1';
  const MIRROR_SLOT = 'ayrport-storage';
  const MIRROR_MAX_BYTES = 1048576;
  const MIRROR_DELAY = 1000;
  const MIRROR_REST = 5000;
  const MIRROR_POLL = 5000;
  let mirror = null;
  const notMirrored = reason => ({ mirrored: false, restored: 0, reason });
  function mirrorItems(saved) {
    const data = saved?.data;
    if (!data || data.format !== MIRROR_FORMAT || !data.items || typeof data.items !== 'object' ||
        Array.isArray(data.items) || Object.values(data.items).some(value => typeof value !== 'string')) return null;
    return Object.assign(Object.create(null), data.items);
  }
  function isMirrored(state, key) {
    try { return typeof key === 'string' && Boolean(state.wanted(key)); } catch { return false; }
  }
  function mirrorSnapshot(state) {
    const items = Object.create(null);
    for (let i = 0; i < state.storage.length; i++) {
      const key = state.storage.key(i);
      if (isMirrored(state, key)) items[key] = state.storage.getItem(key);
    }
    return items;
  }
  /** The keys of a saved copy that this mirror keeps. */
  function mirroredItems(state, items) {
    const kept = Object.create(null);
    for (const [key, value] of Object.entries(items)) if (isMirrored(state, key)) kept[key] = value;
    return kept;
  }
  function sameItems(a, b) {
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every(key => b[key] === a[key]);
  }
  /** Writes `items` into localStorage, and with `exact` removes the other mirrored keys; not a change to save. */
  function applyItems(state, items, exact) {
    state.applying = true;
    try {
      if (exact) for (const key of Object.keys(mirrorSnapshot(state))) if (!(key in items)) state.storage.removeItem(key);
      for (const [key, value] of Object.entries(items)) if (state.storage.getItem(key) !== value) state.storage.setItem(key, value);
    } finally { state.applying = false; }
  }
  /** Three-way: a key the game changed since `base` keeps its value here, any other takes the saved one. */
  function mergeItems(base, local, remote) {
    const merged = Object.create(null);
    for (const key of new Set([...Object.keys(base), ...Object.keys(local), ...Object.keys(remote)])) {
      const value = local[key] !== base[key] ? local[key] : remote[key];
      if (value !== undefined) merged[key] = value;
    }
    return merged;
  }
  function mirrorChanged(state) {
    if (state.applying || mirror !== state) return;
    state.dirty = true;
    scheduleMirror(state);
  }
  function scheduleMirror(state) {
    if (mirror !== state) return;
    if (state.saving) { state.again = true; return; }
    if (state.timer || state.resting) return;
    state.timer = window.setTimeout(() => { state.timer = 0; void persistMirror(state); }, MIRROR_DELAY);
  }
  function persistMirror(state) {
    if (state.saving) { state.again = true; return state.saving; }
    state.again = false;
    const saving = (async () => {
      let items = mirrorSnapshot(state);
      for (let attempt = 0; attempt < 3; attempt++) {
        if (sameItems(items, state.base)) return false;
        const data = { format: MIRROR_FORMAT, items };
        if (new TextEncoder().encode(JSON.stringify(data)).length > MIRROR_MAX_BYTES)
          throw failure('too-large', 'The mirrored localStorage keys are over 1 MiB.');
        try {
          const saved = await request('save', { slot: state.slot, data, expectedRevision: state.revision,
            requestKey: window.crypto?.randomUUID?.() });
          state.revision = saved?.revision ?? state.revision;
          state.base = items;
          return true;
        } catch (error) {
          if (error?.code !== 'conflict') throw error;
          // Saved from another tab or device since: keep both sides' changes, then save on top of theirs.
          const saved = await request('loadSave', { slot: state.slot });
          const stored = saved ? mirrorItems(saved) : Object.create(null);
          if (!stored) throw failure('conflict', `Save slot ${state.slot} holds other data.`);
          if (mirror !== state) return false;
          const remote = mirroredItems(state, stored);
          const local = mirrorSnapshot(state);
          items = mergeItems(state.base, local, remote);
          applyItems(state, items, true);
          state.base = remote;
          state.revision = saved?.revision ?? null;
        }
      }
      throw failure('conflict', 'The mirrored save kept changing.');
    })();
    state.saving = saving;
    // Release the in-flight save in the first reaction, before a flush awaiting that same promise
    // resumes and snapshots changes made since the write began.
    function finished() {
      state.saving = null;
      if (mirror !== state) return;
      // At most one save every few seconds, longer after failures; changes meanwhile wait for the next.
      window.clearTimeout(state.restTimer);
      state.resting = true;
      state.restTimer = window.setTimeout(() => {
        state.resting = false;
        if (state.dirty || state.again || !sameItems(mirrorSnapshot(state), state.base)) scheduleMirror(state);
      }, Math.min(60000, MIRROR_REST * 2 ** state.failures));
      state.dirty = false;
    }
    saving.then(() => { state.failures = 0; finished(); }, error => {
      state.failures++;
      if (!configuration || ['session-ended', 'sign-in-required', 'forbidden'].includes(error?.code)) stopMirror(state);
      finished();
      if (state.onError) try { state.onError(error); } catch { /* The game's handler failed. */ }
      else window.console?.warn?.('Ayrport could not save localStorage', error);
    });
    return saving;
  }
  function pollMirror(state) {
    state.pollTimer = window.setTimeout(() => {
      if (mirror !== state) return;
      // Writes that bypass setItem (localStorage.key = value) show up here.
      if (!state.saving && !state.timer && !state.resting && !sameItems(mirrorSnapshot(state), state.base))
        mirrorChanged(state);
      pollMirror(state);
    }, MIRROR_POLL);
  }
  function stopMirror(state) {
    if (mirror !== state) return;
    mirror = null;
    for (const timer of [state.timer, state.restTimer, state.pollTimer]) window.clearTimeout(timer);
    const prototype = window.Storage?.prototype;
    if (prototype) for (const [name, original] of Object.entries(state.originals))
      if (prototype[name] === state.hooks[name]) prototype[name] = original;
    window.removeEventListener?.('pagehide', state.flushNow);
    window.document?.removeEventListener?.('visibilitychange', state.onVisibility);
  }
  async function mirrorStorage(options = {}) {
    if (!options || typeof options !== 'object' || Array.isArray(options) ||
        Object.keys(options).some(key => !['keys', 'slot', 'onError'].includes(key)))
      throw new TypeError('Storage options are { keys, slot, onError }');
    const slot = options.slot ?? MIRROR_SLOT;
    if (typeof slot !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(slot))
      throw new TypeError('A save slot is 1 to 64 letters, digits, underscores or hyphens');
    const keys = options.keys ?? '';
    if (typeof keys !== 'string' && typeof keys !== 'function')
      throw new TypeError('keys is a key prefix or a function of a key');
    if (options.onError !== undefined && typeof options.onError !== 'function')
      throw new TypeError('onError is a function');
    if (mirror) throw failure('busy', 'localStorage is already mirrored.');
    let storage;
    try { storage = window.localStorage; if (!storage || typeof storage.length !== 'number') throw new Error(); }
    catch { return notMirrored('storage-blocked'); }
    if (!configuration) return notMirrored('unavailable');
    let saved;
    try {
      if (!(await request('capabilities'))?.canSave) return notMirrored('no-cloud-saves');
      saved = await request('loadSave', { slot });
    } catch (error) { return notMirrored(error?.code || 'unavailable'); }
    const remote = saved ? mirrorItems(saved) : Object.create(null);
    if (!remote) return notMirrored('slot-in-use');
    if (mirror) throw failure('busy', 'localStorage is already mirrored.');
    const state = { slot, storage, wanted: typeof keys === 'function' ? keys : key => key.startsWith(keys),
      onError: options.onError, revision: saved?.revision ?? null, base: null, timer: 0, restTimer: 0,
      pollTimer: 0, saving: null, again: false, dirty: false, resting: false, applying: false, failures: 0,
      originals: {}, hooks: {} };
    // Restore before the game reads: the saved values win over anything written before mirror() was called.
    const restore = mirroredItems(state, remote);
    state.base = restore;
    try { applyItems(state, restore, false); } catch { return notMirrored('storage-full'); }
    mirror = state;
    const prototype = window.Storage?.prototype;
    if (prototype) for (const name of ['setItem', 'removeItem', 'clear']) {
      const original = prototype[name];
      if (typeof original !== 'function') continue;
      state.originals[name] = original;
      state.hooks[name] = function (...args) {
        const result = original.apply(this, args);
        if (this === state.storage) mirrorChanged(state);
        return result;
      };
      prototype[name] = state.hooks[name];
    }
    state.flushNow = () => { void flushStorage().catch(() => { /* persistMirror reports the error. */ }); };
    state.onVisibility = () => { if (window.document?.visibilityState === 'hidden') state.flushNow(); };
    window.addEventListener('pagehide', state.flushNow);
    window.document?.addEventListener?.('visibilitychange', state.onVisibility);
    pollMirror(state);
    if (!sameItems(mirrorSnapshot(state), state.base)) mirrorChanged(state);
    return { mirrored: true, restored: Object.keys(restore).length };
  }
  async function flushStorage() {
    const state = mirror;
    if (!state) return false;
    window.clearTimeout(state.timer); state.timer = 0;
    if (state.saving) { state.again = true; try { await state.saving; } catch { /* Saved again below. */ } }
    if (mirror !== state) return false;
    await persistMirror(state);
    return true;
  }
  function on(event, callback) {
    if (typeof callback !== 'function') throw new TypeError('An event handler is required');
    const group = listeners.get(event) || new Set(); group.add(callback); listeners.set(event, group);
    return () => { group.delete(callback); if (!group.size) listeners.delete(event); };
  }
  window.addEventListener('message', event => {
    if (!configuration || event.source !== window.parent || event.origin !== configuration.origin) return;
    const data = event.data;
    if (!data || data.protocol !== 'ayrport.bridge' || data.version !== 2 || data.nonce !== configuration.nonce) return;
    try { if (JSON.stringify(data).length > 1200000) return; } catch { return; }
    if (data.type === 'invalidate') {
      configuration = null;
      for (const call of pending.values()) { window.clearTimeout(call.timer); call.reject(failure('session-ended', 'Game session ended.')); }
      pending.clear(); listeners.clear(); if (mirror) stopMirror(mirror); return;
    }
    if (data.type === 'event') {
      for (const callback of listeners.get(data.event) || []) {
        try { callback(data.data); } catch (error) { window.console?.error('Ayrport event handler failed', error); }
      }
      return;
    }
    if (data.type !== 'response' || typeof data.ok !== 'boolean') return;
    const call = pending.get(data.id); if (!call) return;
    pending.delete(data.id); window.clearTimeout(call.timer);
    if (data.ok) call.resolve(data.result);
    else call.reject(failure(data.error?.code || 'unavailable', data.error?.message || 'Request failed.'));
  });
  const fragment = new URLSearchParams(window.location.hash.slice(1));
  // Explore addresses the same entrypoint, but its nonce scopes a lifecycle-only
  // channel. Never use it for full-game requests or fall back to a previous session.
  // Even a malformed story sample must not inherit an earlier full-reader grant.
  const excerpt = ['ayrport_excerpt', 'excerpt_origin', 'excerpt_nonce'].some(key => fragment.has(key));
  const slug = fragment.get('ayrport_gamelet');
  const gamelet = slug && slug.length <= 64 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) &&
    ['ayrport_gamelet', 'ayrport_origin', 'ayrport_nonce'].every(key => fragment.getAll(key).length === 1) &&
    validRoute(fragment.get('ayrport_origin'), fragment.get('ayrport_nonce')) ? slug : null;
  if (!gamelet && !excerpt) {
    if (fragment.has('ayrport_origin')) configure(fragment.get('ayrport_origin'), fragment.get('ayrport_nonce'));
    else try { configure(window.sessionStorage.getItem('ayrport.bridge.v1.origin'), window.sessionStorage.getItem('ayrport.bridge.v1.nonce')); } catch { /* Storage may be blocked. */ }
  }
  window.Ayrport = Object.freeze({
    version: 2, configure, capabilities: () => request('capabilities'), player: () => request('getPlayer'),
    game: Object.freeze({ gamelet, loadingProgress, ready }),
    storage: Object.freeze({ mirror: mirrorStorage, flush: flushStorage, stop: () => { if (mirror) stopMirror(mirror); } }),
    saves: Object.freeze({ load: options => request('loadSave', options), save: options => request('save', options),
      list: () => request('listSlots'), delete: options => request('deleteSave', options) }),
    preferences: Object.freeze({ load: () => request('loadPreferences'),
      update: updatePreferences }),
    scores: Object.freeze({ submit: options => request('submitScore', options), mine: options => request('myScore', options),
      leaderboard: options => request('leaderboard', options), format: formatScore }),
    achievements: Object.freeze({ unlock: unlockAchievement, list: () => request('listAchievements') }),
    multiplayer: Object.freeze({ create: () => request('createRoom'), join: options => request('joinRoom', options),
      read: options => request('readRoom', options), send: options => request('sendMessage', options),
      leave: options => request('leaveRoom', options),
      invitation: () => request('getInvitation'), invite: options => request('inviteToRoom', options),
      connect: options => request('realtimeConnect', options),
      broadcast: data => request('realtimeSend', { data }), disconnect: () => request('realtimeDisconnect'),
      onMessage: callback => on('multiplayer.message', callback), onDisconnect: callback => on('multiplayer.disconnected', callback) }),
  });
})(window);
