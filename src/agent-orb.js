// SPDX-License-Identifier: GPL-3.0-only
// Framework-neutral lifecycle wrapper around the original production SVG engine.
(function(root) {
  'use strict';
  const core = typeof module === 'object' && module.exports
    ? require('./orb-engine.js') : root.__agPrismPowerSuiteOrbEngine;
  const instances = new WeakMap();
  class LicyAgentOrb {
    static get STATES() { return core.STATES; }
    constructor(host, options = {}) {
      if (!host || !host.ownerDocument || !host.appendChild) throw new TypeError('An element host is required');
      if (instances.has(host)) throw new Error('Host already has an orb');
      this.host = host; this.doc = host.ownerDocument; this.win = this.doc.defaultView || root;
      this.options = {...options};
      this.state = core.STATES.includes(options.state) ? options.state : 'idle';
      this.size = Number.isFinite(options.size) ? Math.max(16, options.size) : 48;
      this.progress = Number.isFinite(options.progress) ? Math.min(1, Math.max(0,options.progress)) : null;
      this.paused = !!options.paused;
      this.media = this.win.matchMedia?.('(prefers-reduced-motion: reduce)');
      this.reducedOverride = options.reducedMotion == null ? null : !!options.reducedMotion;
      this.reduced = this.reducedOverride ?? !!this.media?.matches;
      this.follow = options.followPointer !== false;
      this.visible = true; this.dead = false;
      this._mount();
      this._visibility = () => this._sync();
      this._mediaChange = () => { if (this.reducedOverride === null) this.setReducedMotion(null); };
      this._move = e => {
        if (!this.follow || this.reduced || this.paused || !this.visible) return;
        const r = host.getBoundingClientRect();
        if (r.width && r.height) this.inner.setPointer(((e.clientX-r.left)/r.width-.5)*.9, ((e.clientY-r.top)/r.height-.5)*.72);
      };
      this._leave = () => this.inner.clearPointer();
      host.addEventListener('pointermove',this._move);
      host.addEventListener('pointerleave',this._leave);
      host.addEventListener('pointercancel',this._leave);
      this.doc.addEventListener('visibilitychange', this._visibility);
      this.media?.addEventListener?.('change',this._mediaChange);
      if (this.win.IntersectionObserver) {
        this.observer = new this.win.IntersectionObserver(entries => {
          for (const e of entries) if (e.target === host) { this.visible=e.isIntersecting; this._sync(); }
        }); this.observer.observe(host);
      }
      instances.set(host,this);
    }
    _mount() {
      this.inner = core.create(this.host,this.win,this.doc,{size:this.size,compact:this.options.compact,state:this.state,
        progress:this.progress,paused:this.paused||!this.visible||this.doc.hidden,reducedMotion:this.reduced});
      this.inner.svg.classList.add('licy-agent-orb-svg','op-orb-svg');
      if (this.options.label) {
        this.inner.svg.removeAttribute('aria-hidden'); this.inner.svg.setAttribute('aria-label',String(this.options.label));
      }
    }
    _sync() { if (!this.dead) this.inner.setPaused(this.paused||!this.visible||this.doc.hidden); }
    setState(state, options) {
      if (this.dead) return this;
      if (!core.STATES.includes(state)) throw new RangeError('Unknown orb state: '+state);
      this.state=state; this.inner.setState(state,options); return this;
    }
    setProgress(value) {
      if (this.dead) return this;
      this.progress=Number.isFinite(value)?Math.max(0,Math.min(1,value)):null;
      this.inner.setProgress(this.progress); return this;
    }
    setPaused(value) { if (!this.dead) {this.paused=!!value;this._sync();} return this; }
    setReducedMotion(value) {
      if (!this.dead) {
        this.reducedOverride=value==null?null:!!value;
        this.reduced=this.reducedOverride??!!this.media?.matches;
        this.inner.setReducedMotion(this.reduced);
        this._sync();
      } return this;
    }
    setFollowPointer(value) { if (!this.dead) {this.follow=!!value;if (!this.follow) this.inner.clearPointer();} return this; }
    setSize(size) {
      if (!this.dead && Number.isFinite(size) && Math.max(16,size)!==this.size) {
        this.size=Math.max(16,size); this.inner.destroy(); this._mount();
      } return this;
    }
    poke() { if (!this.dead && !this.paused && this.visible) this.inner.poke(); return this; }
    snapshot() { return {...this.inner.snapshot(), paused:this.paused, visible:this.visible, reduced:this.reduced}; }
    destroy() {
      if (this.dead) return; this.dead=true; this.observer?.disconnect();
      this.host.removeEventListener('pointermove',this._move);
      this.host.removeEventListener('pointerleave',this._leave);
      this.host.removeEventListener('pointercancel',this._leave);
      this.doc.removeEventListener('visibilitychange',this._visibility);
      this.media?.removeEventListener?.('change',this._mediaChange);
      this.inner.destroy();instances.delete(this.host);
    }
  }
  if (typeof module === 'object' && module.exports) module.exports=LicyAgentOrb;
  else root.LicyAgentOrb=LicyAgentOrb;
})(globalThis);
