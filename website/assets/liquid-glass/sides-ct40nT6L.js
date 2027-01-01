// node_modules/@ui-sdk/core/dist/foundation/platform/style.js
function e(e, t, n) {
	let r = e.style.getPropertyValue(t), i = e.style.getPropertyPriority(t);
	e.style.setProperty(t, n);
	let a = e.style.getPropertyValue(t);
	return () => {
		e.style.getPropertyValue(t) === a && (r ? e.style.setProperty(t, r, i) : e.style.removeProperty(t));
	};
}
var t = /* @__PURE__ */ new Set();
function n(e) {
	if (typeof CSS < "u" && CSS.registerProperty) {
		for (let n of e) if (!t.has(n)) {
			t.add(n);
			try {
				CSS.registerProperty({
					name: n,
					syntax: "*",
					inherits: !1
				});
			} catch {}
		}
	}
}
var r = () => globalThis[/* @__PURE__ */ Symbol.for("ui-sdk.styles@1")] ??= /* @__PURE__ */ new WeakMap(), i = /* @__PURE__ */ new WeakMap();
function a(e) {
	if (i.has(e)) return i.get(e);
	let t;
	for (let n = e; n && !t; n = n.defaultView?.frameElement?.ownerDocument) t = n.head?.querySelector("meta[property=\"csp-nonce\"]");
	let n = t ? t.nonce || t.getAttribute("nonce") || "" : null;
	return i.set(e, n), n;
}
function o(e, t, n) {
	if (!e.head) return;
	let i = e.defaultView;
	a(e) === "" && i && "adoptedStyleSheets" in e ? function(e, t, n, i) {
		let a = r().get(e);
		a || r().set(e, a = /* @__PURE__ */ new Map());
		let o = a.get(n);
		o || a.set(n, o = {
			sheet: new t.CSSStyleSheet(),
			css: ""
		}), o.css !== i && (o.sheet.replaceSync(i), o.css = i), e.adoptedStyleSheets.includes(o.sheet) || (e.adoptedStyleSheets = [...e.adoptedStyleSheets, o.sheet]);
	}(e, i, t, n) : function(e, t, n) {
		let r = e.getElementById(t);
		if (r) {
			if (s.get(r) === n) return;
			r.textContent !== n && (r.textContent = n), s.set(r, n);
			return;
		}
		let i = e.createElement("style");
		i.id = t;
		let o = a(e);
		o && (i.nonce = o), i.textContent = n, s.set(i, n);
		let c = e.head.querySelectorAll(":scope > style[id^=\"ui-sdk-\"]");
		c.length ? c[c.length - 1].after(i) : e.head.prepend(i);
	}(e, t, n);
}
var s = /* @__PURE__ */ new WeakMap();
function c(e) {
	o(e, "ui-sdk-hidden", "@layer ui-sdk { :where([data-slot][hidden]:not([hidden=\"until-found\"])) { display: none !important } }");
}
var l;
function u(e) {
	typeof window < "u" && (performance.getEntriesByType("paint").length ? l ? l.push(e) : (l = [e], (window.requestIdleCallback ?? setTimeout)(() => {
		let e = l;
		l = void 0, e.forEach((e) => e());
	})) : e());
}
function d(e) {
	let t, n = requestAnimationFrame(() => {
		t = setTimeout(e);
	});
	return () => {
		cancelAnimationFrame(n), clearTimeout(t);
	};
}
// node_modules/@ui-sdk/core/dist/foundation/kernel/events.js
function f(e, t, n, r) {
	return e.addEventListener(t, n, r), () => e.removeEventListener(t, n, r);
}
var p = () => new Event("select", { cancelable: !0 });
function m(e) {
	let t = "nativeEvent" in e ? e.nativeEvent : e;
	return t.isComposing === !0 || t.keyCode === 229;
}
// node_modules/@ui-sdk/core/dist/foundation/platform/env.js
var h = typeof window < "u" && typeof document < "u";
function g() {
	return h && (/iP(hone|ad|od)/.test(navigator.platform) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}
function _(e) {
	return !!e && h && getComputedStyle(e).direction === "rtl";
}
// node_modules/@ui-sdk/core/dist/foundation/platform/sides.js
function v(e, t = !1) {
	return e === "start" ? t ? "right" : "left" : e === "end" ? t ? "left" : "right" : e;
}
var y = {
	top: "bottom",
	bottom: "top",
	left: "right",
	right: "left"
};
export { _ as a, p as c, c as d, n as f, g as i, d as l, o as m, v as n, m as o, e as p, h as r, f as s, y as t, u };
