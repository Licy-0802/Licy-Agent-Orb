// SPDX-License-Identifier: GPL-3.0-only
// Optional Custom Element (<licy-agent-orb>) wrapper for Licy Agent Orb.
(function (root) {
  'use strict';
  const Orb = typeof module === 'object' && module.exports
    ? require('./agent-orb.js')
    : root.LicyAgentOrb;

  const BaseElement = typeof HTMLElement === 'function' ? HTMLElement : class {};
  const OBSERVED = [
    'state',
    'size',
    'progress',
    'paused',
    'reduced-motion',
    'follow-pointer',
    'theme',
    'label',
    'compact',
  ];

  function parseBoolAttr(el, name) {
    if (!el.hasAttribute(name)) return null;
    const raw = (el.getAttribute(name) || '').trim().toLowerCase();
    if (raw === 'false' || raw === '0' || raw === 'off') return false;
    if (raw === 'auto') return null;
    return true;
  }

  function parseProgress(raw) {
    if (raw == null || raw === '' || raw === 'null') return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  }

  class LicyAgentOrbElement extends BaseElement {
    static get observedAttributes() { return OBSERVED; }

    constructor() {
      super();
      this._orb = null;
      this._mountEl = null;
      if (typeof this.attachShadow === 'function') {
        const shadow = this.attachShadow({ mode: 'open' });
        const style = this.ownerDocument.createElement('style');
        style.textContent =
          ':host{display:inline-block;line-height:0;vertical-align:middle;}' +
          ':host([hidden]){display:none;}' +
          '.orb-host{display:inline-block;line-height:0;}';
        const host = this.ownerDocument.createElement('div');
        host.className = 'orb-host';
        host.setAttribute('part', 'host');
        shadow.append(style, host);
        this._mountEl = host;
      }
    }

    get orb() { return this._orb; }

    connectedCallback() {
      if (!Orb || !this._mountEl) return;
      if (this._orb && !this._orb.snapshot().destroyed) return;
      const sizeRaw = Number(this.getAttribute('size'));
      const followAttr = parseBoolAttr(this, 'follow-pointer');
      this._orb = new Orb(this._mountEl, {
        state: this.getAttribute('state') || 'idle',
        size: Number.isFinite(sizeRaw) && sizeRaw > 0 ? sizeRaw : 48,
        progress: parseProgress(this.getAttribute('progress')),
        paused: parseBoolAttr(this, 'paused') === true,
        reducedMotion: parseBoolAttr(this, 'reduced-motion'),
        followPointer: followAttr !== false,
        theme: this.getAttribute('theme') || 'light',
        label: this.getAttribute('label') || undefined,
        compact: parseBoolAttr(this, 'compact'),
        replaceExisting: true,
        onStateChange: (next, prev) => {
          this.dispatchEvent?.(new CustomEvent('statechange', { detail: { state: next, previousState: prev }, bubbles: true }));
        },
      });
    }

    disconnectedCallback() {
      if (this._orb) {
        this._orb.destroy();
        this._orb = null;
      }
    }

    attributeChangedCallback(name, oldVal, newVal) {
      if (oldVal === newVal || !this._orb) return;
      switch (name) {
        case 'state':
          if (newVal && Orb.isValidState(newVal)) this._orb.setState(newVal);
          break;
        case 'size': {
          const n = Number(newVal);
          if (Number.isFinite(n) && n > 0) this._orb.setSize(n);
          break;
        }
        case 'progress':
          this._orb.setProgress(parseProgress(newVal));
          break;
        case 'paused':
          this._orb.setPaused(parseBoolAttr(this, 'paused') === true);
          break;
        case 'reduced-motion':
          this._orb.setReducedMotion(parseBoolAttr(this, 'reduced-motion'));
          break;
        case 'follow-pointer':
          this._orb.setFollowPointer(parseBoolAttr(this, 'follow-pointer') !== false);
          break;
        case 'theme':
          this._orb.setTheme(newVal || 'light');
          break;
        case 'label':
          this._orb.setLabel(newVal || null);
          break;
        case 'compact':
          this._orb.setCompact(parseBoolAttr(this, 'compact'));
          break;
      }
    }

    setState(state, options) {
      if (Orb.isValidState(state)) this.setAttribute('state', state);
      this._orb?.setState(state, options);
      return this;
    }

    setSize(size) {
      this.setAttribute('size', String(size));
      this._orb?.setSize(size);
      return this;
    }

    setProgress(value) {
      if (value == null) this.removeAttribute('progress');
      else this.setAttribute('progress', String(value));
      this._orb?.setProgress(value);
      return this;
    }

    poke() {
      this._orb?.poke();
      return this;
    }

    snapshot() {
      return this._orb ? this._orb.snapshot() : null;
    }
  }

  function defineAgentOrbElement(tagName = 'licy-agent-orb') {
    if (typeof customElements === 'undefined') return false;
    if (!customElements.get(tagName)) {
      customElements.define(tagName, LicyAgentOrbElement);
    }
    return true;
  }

  defineAgentOrbElement();

  const api = { LicyAgentOrbElement, defineAgentOrbElement };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.LicyAgentOrbElement = LicyAgentOrbElement;
    root.defineAgentOrbElement = defineAgentOrbElement;
  }
})(globalThis);
