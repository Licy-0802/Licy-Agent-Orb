const {test}=require('node:test');
const assert=require('node:assert/strict');
const Core=require('../src/orb-engine.js');
const Orb=require('../src/agent-orb.js');
require('../src/gallery-metadata.js');
function createMockDom() {
  class MockNode {
    constructor(tag, doc) {
      this.nodeType = 1;
      this.tagName = tag;
      this.ownerDocument = doc;
      this.attrs = new Map();
      this.children = [];
      this.parentNode = null;
      this.textContent = '';
      this.dataset = {};
      this.listeners = new Map();
      this.classList = {add:()=>{}};
    }
    get firstChild() { return this.children[0] || null; }
    setAttribute(k, v) { this.attrs.set(k, String(v)); }
    removeAttribute(k) { this.attrs.delete(k); }
    getAttribute(k) { return this.attrs.has(k) ? this.attrs.get(k) : null; }
    appendChild(child) {
      if (child.parentNode) child.parentNode.removeChild(child);
      child.parentNode = this;
      this.children.push(child);
      return child;
    }
    removeChild(child) {
      const i = this.children.indexOf(child);
      if (i >= 0) this.children.splice(i, 1);
      child.parentNode = null;
      return child;
    }
    remove() {
      if (this.parentNode) this.parentNode.removeChild(this);
    }
    addEventListener(k, fn) {
      if (!this.listeners.has(k)) this.listeners.set(k, new Set());
      this.listeners.get(k).add(fn);
    }
    removeEventListener(k, fn) {
      const set = this.listeners.get(k);
      if (set) set.delete(fn);
    }
    collectIds(out = []) {
      if (this.attrs.has('id')) out.push(this.attrs.get('id'));
      for (const c of this.children) c.collectIds(out);
      return out;
    }
    collectAttrs(key, out = []) {
      if (this.attrs.has(key)) out.push(this.attrs.get(key));
      for (const c of this.children) c.collectAttrs(key, out);
      return out;
    }
  }
  const doc = {
    hidden: false,
    listeners: new Map(),
    createElementNS(_ns, tag) { return new MockNode(tag, doc); },
    createElement(tag) { return new MockNode(tag, doc); },
    addEventListener(k, fn) {
      if (!doc.listeners.has(k)) doc.listeners.set(k, new Set());
      doc.listeners.get(k).add(fn);
    },
    removeEventListener(k, fn) {
      const set = doc.listeners.get(k);
      if (set) set.delete(fn);
    },
  };
  return doc;
}


test('54 catalog states and gallery metadata match',()=>{
 assert.equal(Orb.STATES.length,54);
 assert.deepEqual(globalThis.OpOrbStates.STATES.map(x=>x.id),Orb.STATES);
 assert.equal(new Set(Orb.STATES).size,54);
 assert.equal(globalThis.OpOrbStates.GROUPS.reduce((n,g)=>n+g.count,0),54);
});
for(const state of Orb.STATES) test('renders '+state+' through time and reduced motion',()=>{
 const doc=createMockDom(), host=doc.createElement('div');
 const orb=Core.create(host,{},doc,{state,size:48,paused:true});
 for (const dt of [.1,.5,1,2]) {
   orb.step(dt);
   for(const key of ['d','transform','opacity']) for(const val of orb.svg.collectAttrs(key)) assert.ok(!/NaN|Infinity/.test(val),state+' '+val);
 }
 orb.setReducedMotion(true);orb.step(.5);
 assert.equal(orb.snapshot().state,state);
 orb.destroy(); assert.equal(host.children.length,0);
});
test('progress clamps, instance IDs are distinct, destroy is idempotent',()=>{
 const doc=createMockDom(),a=new Orb(doc.createElement('div'),{state:'progress',paused:true}),b=new Orb(doc.createElement('div'),{paused:true});
 assert.equal(a.setProgress(3).snapshot().progress,1);
 assert.equal(a.setProgress(-1).snapshot().progress,0);
 assert.equal(a.setProgress(null).snapshot().progress,null);
 const ids=new Set(a.inner.svg.collectIds());assert.ok(b.inner.svg.collectIds().every(id=>!ids.has(id)));
 assert.throws(()=>a.setState('not-a-state'),RangeError);
 a.setSize(32);assert.equal(a.snapshot().size,32);assert.equal(a.snapshot().compact,true);
 a.destroy();a.destroy();b.destroy();
 assert.equal(Core._activeCount(),0);assert.ok([...doc.listeners.values()].every(s=>s.size===0));
});
