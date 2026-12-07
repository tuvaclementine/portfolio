/* dc-lite: a tiny runtime that runs the portfolio pages outside the design canvas.
   Each page has one component class (Component extends DCLogic) with renderVals().
   Holes like {{name}} in text and attributes are filled from renderVals(), data-dc-on wires events,
   data-dc-ref hands elements to the component, and setState()/forceUpdate() re-fill the holes. */
(function () {
  'use strict';
  var HOLE = /\{\{\s*([\w$.]+)\s*\}\}/g;

  function get(obj, path) {
    return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, obj);
  }
  function fill(tpl, vals) {
    return tpl.replace(HOLE, function (_, k) { var v = get(vals, k); return v == null ? '' : String(v); });
  }
  function hasHole(s) { HOLE.lastIndex = 0; var r = HOLE.test(s); HOLE.lastIndex = 0; return r; }

  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(patch) {
      var prev = this.state;
      var next = typeof patch === 'function' ? patch(this.state, this.props) : patch;
      this.state = Object.assign({}, this.state, next);
      if (this.__schedule) this.__schedule(prev);
    }
    forceUpdate() { if (this.__schedule) this.__schedule(this.state); }
  }
  window.DCLogic = DCLogic;

  window.dcMount = function (root, Comp, props) {
    var comp = new Comp(props);
    if (!comp.state) comp.state = {};
    var vals = comp.renderVals ? comp.renderVals() : {};

    // Repeat <sc-for list="{{x}}"> children once per item.
    Array.prototype.slice.call(root.querySelectorAll('sc-for')).forEach(function (el) {
      var m = /\{\{\s*([\w$.]+)\s*\}\}/.exec(el.getAttribute('list') || '');
      var list = (m && get(vals, m[1])) || [];
      var t = document.createElement('template');
      t.innerHTML = Array.prototype.map.call(list, function () { return el.innerHTML; }).join('');
      el.replaceWith(t.content);
    });

    var binds = [], refs = [];
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    var nodes = [root], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      if (node.nodeType === 3) {
        if (hasHole(node.nodeValue)) binds.push({ t: 'text', node: node, tpl: node.nodeValue, last: null });
        return;
      }
      var on = node.getAttribute('data-dc-on');
      if (on) on.split(' ').forEach(function (pair) {
        var i = pair.indexOf(':'), evt = pair.slice(0, i), key = pair.slice(i + 1);
        node.addEventListener(evt, function (e) { var f = get(vals, key); if (typeof f === 'function') f(e); });
      });
      var ref = node.getAttribute('data-dc-ref');
      if (ref) refs.push([node, ref]);
      Array.prototype.slice.call(node.attributes).forEach(function (a) {
        if (!hasHole(a.value)) return;
        if (a.name === 'class') binds.push({ t: 'class', node: node, tpl: a.value, prev: [] });
        else binds.push({ t: 'attr', node: node, name: a.name, tpl: a.value, last: null });
      });
    });

    function apply() {
      binds.forEach(function (b) {
        var v = fill(b.tpl, vals);
        if (b.t === 'text') { if (v !== b.last) { b.node.nodeValue = v; b.last = v; } }
        else if (b.t === 'attr') { if (v !== b.last) { b.node.setAttribute(b.name, v); b.last = v; } }
        else {
          var toks = v.split(/\s+/).filter(Boolean);
          if (!b.init) { b.node.setAttribute('class', ''); b.init = true; }
          b.prev.forEach(function (c) { if (toks.indexOf(c) < 0) b.node.classList.remove(c); });
          toks.forEach(function (c) { b.node.classList.add(c); });
          b.prev = toks;
        }
      });
    }

    var queued = false, prevState = null;
    comp.__schedule = function (prev) {
      if (!queued) prevState = prev;
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        vals = comp.renderVals ? comp.renderVals() : {};
        apply();
        if (comp.componentDidUpdate) comp.componentDidUpdate(comp.props, prevState);
      });
    };

    apply();
    refs.forEach(function (r) { var f = get(vals, r[1]); if (typeof f === 'function') f(r[0]); });
    if (comp.componentDidMount) comp.componentDidMount();
    window.addEventListener('pagehide', function () { if (comp.componentWillUnmount) comp.componentWillUnmount(); });
    return comp;
  };
})();
