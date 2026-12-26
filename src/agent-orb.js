// SPDX-License-Identifier: GPL-3.0-only
// Framework-neutral lifecycle wrapper around the original production SVG engine.
(function (root) {
  'use strict';
  const core = typeof module === 'object' && module.exports
    ? require('./orb-engine.js')
    : root.__agPrismPowerSuiteOrbEngine;
  if (!core || !Array.isArray(core.STATES)) {
    throw new Error(
      'LicyAgentOrb engine missing. Load src/orb-states.js and src/orb-engine.js before src/agent-orb.js, or use the ESM entry src/index.mjs.'
    );
  }

  const instances = new WeakMap();

  function addMediaListener(mq, fn) {
    if (!mq || !fn) return;
    if (typeof mq.addEventListener === 'function') mq.addEventListener('change', fn);
    else if (typeof mq.addListener === 'function') mq.addListener(fn);
  }
  function removeMediaListener(mq, fn) {
    if (!mq || !fn) return;
    if (typeof mq.removeEventListener === 'function') mq.removeEventListener('change', fn);
    else if (typeof mq.removeListener === 'function') mq.removeListener(fn);
  }

  class LicyAgentOrb {
    static get STATES() { return core.STATES; }
    static isValidState(name) { return typeof name === 'string' && core.STATES.includes(name); }
    static getInstance(host) { return host ? instances.get(host) || null : null; }

    constructor(host, options = {}) {
      if (!host || !host.ownerDocument || !host.appendChild) {
        throw new TypeError('An element host is required');
      }
      if (instances.has(host)) {
        if (options.replaceExisting) {
          instances.get(host).destroy();
        } else {
          throw new Error('Host already has an orb (pass { replaceExisting: true } or call destroy() first)');
        }
      }
      this.host = host;
      this.doc = host.ownerDocument;
      this.win = this.doc.defaultView || root;
      this.options = { ...options };
      this.state = LicyAgentOrb.isValidState(options.state) ? options.state : 'idle';
      this.size = Number.isFinite(options.size) ? Math.max(16, options.size) : 48;
      this.compactOverride = options.compact == null ? null : Boolean(options.compact);
      this.progress = Number.isFinite(options.progress) ? Math.min(1, Math.max(0, options.progress)) : null;
      this.paused = Boolean(options.paused);
      this.label = options.label ? String(options.label) : null;
      this.onStateChange = typeof options.onStateChange === 'function' ? options.onStateChange : null;

      this.media = this.win.matchMedia?.('(prefers-reduced-motion: reduce)') || null;
      this.schemeMedia = this.win.matchMedia?.('(prefers-color-scheme: dark)') || null;
      this.reducedOverride = options.reducedMotion == null ? null : Boolean(options.reducedMotion);
      this.reduced = this.reducedOverride ?? Boolean(this.media?.matches);
      this.themeMode = options.theme === 'dark' || options.theme === 'auto' ? options.theme : 'light';
      this.resolvedTheme = this.themeMode === 'auto' ? (this.schemeMedia?.matches ? 'dark' : 'light') : this.themeMode;

      this.follow = options.followPointer !== false;
      this.pointerTarget = options.pointerTarget || host;
      this.visible = true;
      this.dead = false;

      this._mount();
      this._visibility = () => this._sync();
      this._mediaChange = () => { if (this.reducedOverride === null) this.setReducedMotion(null); };
      this._schemeChange = () => {
        if (this.themeMode === 'auto') {
          this.resolvedTheme = this.schemeMedia?.matches ? 'dark' : 'light';
          this.inner.setTheme(this.resolvedTheme);
        }
      };
      this._move = (e) => {
        if (!this.follow || this.reduced || this.paused || !this.visible || this.dead) return;
        const r = this.host.getBoundingClientRect?.();
        if (!r || !r.width || !r.height) return;
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        if (this.pointerTarget === this.host) {
          this.inner.setPointer(((e.clientX - r.left) / r.width - 0.5) * 0.9, ((e.clientY - r.top) / r.height - 0.5) * 0.72);
        } else {
          const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / Math.max(120, r.width * 3)));
          const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / Math.max(120, r.height * 3)));
          this.inner.setPointer(dx * 0.45, dy * 0.36);
        }
      };
      this._leave = () => { if (!this.dead) this.inner.clearPointer(); };

      this._bindPointer(this.pointerTarget);
      this.doc.addEventListener?.('visibilitychange', this._visibility);
      addMediaListener(this.media, this._mediaChange);
      addMediaListener(this.schemeMedia, this._schemeChange);

      if (this.win.IntersectionObserver) {
        this.observer = new this.win.IntersectionObserver((entries) => {
          for (const entry of entries) {
            if (entry.target === host) {
              this.visible = entry.isIntersecting;
              this._sync();
            }
          }
        });
        this.observer.observe(host);
      }
      instances.set(host, this);
    }

    _bindPointer(target) {
      if (!target || typeof target.addEventListener !== 'function') return;
      target.addEventListener('pointermove', this._move);
      target.addEventListener('pointerleave', this._leave);
      target.addEventListener('pointercancel', this._leave);
    }

    _unbindPointer(target) {
      if (!target || typeof target.removeEventListener !== 'function') return;
      target.removeEventListener('pointermove', this._move);
      target.removeEventListener('pointerleave', this._leave);
      target.removeEventListener('pointercancel', this._leave);
    }

    _applyLabel() {
      if (this.label) {
        this.inner.svg.removeAttribute('aria-hidden');
        this.inner.svg.setAttribute('aria-label', this.label);
      } else {
        this.inner.svg.removeAttribute('aria-label');
        this.inner.svg.setAttribute('aria-hidden', 'true');
      }
    }

    _mount() {
      this.inner = core.create(this.host, this.win, this.doc, {
        size: this.size,
        compact: this.compactOverride ?? undefined,
        state: this.state,
        theme: this.resolvedTheme,
        palette: this.options.palette,
        progress: this.progress,
        paused: this.paused || !this.visible || this.doc.hidden,
        reducedMotion: this.reduced,
      });
      this.inner.svg.classList.add('licy-agent-orb-svg', 'op-orb-svg');
      this._applyLabel();
    }

    _sync() {
      if (!this.dead) this.inner.setPaused(this.paused || !this.visible || this.doc.hidden);
    }

    setState(state, options) {
      if (this.dead) return this;
      if (!LicyAgentOrb.isValidState(state)) throw new RangeError('Unknown orb state: ' + state);
      const prev = this.state;
      this.state = state;
      this.inner.setState(state, options);
      if (this.onStateChange && (prev !== state || (options && options.restart))) {
        try { this.onStateChange(state, prev); } catch { /* swallow consumer error */ }
      }
      return this;
    }

    setProgress(value) {
      if (this.dead) return this;
      this.progress = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : null;
      this.inner.setProgress(this.progress);
      return this;
    }

    setPaused(value) {
      if (!this.dead) {
        this.paused = Boolean(value);
        this._sync();
      }
      return this;
    }

    setReducedMotion(value) {
      if (!this.dead) {
        this.reducedOverride = value == null ? null : Boolean(value);
        this.reduced = this.reducedOverride ?? Boolean(this.media?.matches);
        this.inner.setReducedMotion(this.reduced);
        this._sync();
      }
      return this;
    }

    setFollowPointer(value) {
      if (!this.dead) {
        this.follow = Boolean(value);
        if (!this.follow) this.inner.clearPointer();
      }
      return this;
    }

    setPointerTarget(target) {
      if (this.dead) return this;
      const next = target || this.host;
      if (next === this.pointerTarget) return this;
      this._unbindPointer(this.pointerTarget);
      this.pointerTarget = next;
      this._bindPointer(this.pointerTarget);
      return this;
    }

    setSize(size) {
      if (!this.dead && Number.isFinite(size)) {
        const next = Math.max(16, size);
        if (next !== this.size) {
          this.size = next;
          this.inner.setSize(this.size, this.compactOverride);
        }
      }
      return this;
    }

    setCompact(value) {
      if (!this.dead) {
        this.compactOverride = value == null ? null : Boolean(value);
        this.inner.setCompact(this.compactOverride);
      }
      return this;
    }

    setTheme(theme) {
      if (!this.dead) {
        this.themeMode = theme === 'dark' || theme === 'auto' ? theme : 'light';
        this.resolvedTheme = this.themeMode === 'auto' ? (this.schemeMedia?.matches ? 'dark' : 'light') : this.themeMode;
        this.inner.setTheme(this.resolvedTheme);
      }
      return this;
    }

    setLabel(label) {
      if (!this.dead) {
        this.label = label ? String(label) : null;
        this._applyLabel();
      }
      return this;
    }

    poke() {
      if (!this.dead && !this.paused && this.visible) this.inner.poke();
      return this;
    }

    snapshot() {
      return {
        ...this.inner.snapshot(),
        themeMode: this.themeMode,
        paused: this.paused,
        visible: this.visible,
        reduced: this.reduced,
        label: this.label,
      };
    }

    destroy() {
      if (this.dead) return;
      this.dead = true;
      this.observer?.disconnect();
      this._unbindPointer(this.pointerTarget);
      this.doc.removeEventListener?.('visibilitychange', this._visibility);
      removeMediaListener(this.media, this._mediaChange);
      removeMediaListener(this.schemeMedia, this._schemeChange);
      this.inner.destroy();
      instances.delete(this.host);
    }
  }

  if (typeof module === 'object' && module.exports) module.exports = LicyAgentOrb;
  else root.LicyAgentOrb = LicyAgentOrb;
})(globalThis);
