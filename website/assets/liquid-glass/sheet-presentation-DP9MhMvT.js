import { a as ot, i as er, m as n, n as r, p as i, s as a, u as o } from "./sides-ct40nT6L.js";
// node_modules/@ui-sdk/core/dist/foundation/platform/keyboard.js
var s = /* @__PURE__ */ new WeakMap();
function c(e, t) {
	return {
		width: t.width,
		layoutHeight: e.innerHeight,
		height: t.height,
		offsetTop: t.offsetTop,
		scale: t.scale
	};
}
var l = /* @__PURE__ */ new WeakMap(), u = /* @__PURE__ */ new WeakMap(), 
// node_modules/@ui-sdk/core/dist/foundation/drag-and-drop/pointer.js
d = /* @__PURE__ */ new WeakSet(), f = (e) => d.has(e);
function p(e, t = !1, n) {
	let r = e.defaultView ?? window, i = (e) => n === void 0 || !("pointerId" in e) || e.pointerId === n, a = (t) => {
		i(t) && (t.preventDefault(), t.stopPropagation(), e.removeEventListener("click", a, !0));
	}, o = () => {
		e.removeEventListener("click", a, !0), e.removeEventListener("pointerdown", s, !0), e.removeEventListener("pointerup", c, !0), e.removeEventListener("pointercancel", c, !0);
	}, s = (e) => i(e) && o(), c = (e) => i(e) && r.setTimeout(o);
	if (e.addEventListener("click", a, !0), e.addEventListener("pointerdown", s, !0), !t) return r.setTimeout(o);
	e.addEventListener("pointerup", c, !0), e.addEventListener("pointercancel", c, !0);
}
// node_modules/@ui-sdk/core/dist/foundation/motion/rubber-band.js
var m = .55;
function h(e, t, n = m) {
	return e <= 0 ? 0 : (1 - 1 / (e * n / t + 1)) * t;
}
function g(e, t, n = m) {
	return e <= 0 ? 0 : (1 / (1 - Math.min(e / t, .999999)) - 1) * t / n;
}
function _(e, t, n = m) {
	if (e <= 0) return 1;
	let r = e * n / t + 1;
	return n / (r * r);
}
// node_modules/@ui-sdk/core/dist/foundation/motion/velocity.js
var v = {
	horizon: 70,
	staleAfter: 40,
	maxSpeed: 8,
	capacity: 20
};
function y(e, t, n = 0, r = e.length) {
	let i = r - n;
	if (i < 2) return 0;
	let a = e[r - 1];
	if (i < 4) return b(e, t, n, r);
	let o = 0, s = 0, c = 0, l = 0, u = 0, d = 0, f = 0, p = 0;
	for (let i = n; i < r; i++) {
		let n = e[i] - a, r = t[i], m = n * n;
		o += 1, s += n, c += m, l += m * n, u += m * m, d += r, f += r * n, p += r * m;
	}
	let m = o * (c * u - l * l) - s * (s * u - l * c) + c * (s * l - c * c);
	return Math.abs(m) < 1e-9 ? b(e, t, n, r) : (o * (f * u - l * p) - d * (s * u - l * c) + c * (s * p - f * c)) / m;
}
function b(e, t, n, r) {
	let i = 0, a = 0, o = r - n;
	for (let s = n; s < r; s++) i += e[s] / o, a += t[s] / o;
	let s = 0, c = 0;
	for (let o = n; o < r; o++) {
		let n = e[o] - i;
		s += n * (t[o] - a), c += n * n;
	}
	return c > 0 ? s / c : 0;
}
function x(e = {}) {
	let { horizon: t, staleAfter: n, maxSpeed: r, capacity: i } = {
		...v,
		...e
	}, a = new Float64Array(i), o = new Float64Array(i), s = new Float64Array(i), c = new Float64Array(i), l = 0, u = -1;
	return {
		add: function(e, t) {
			l > 0 && e <= a[u] || (u = (u + 1) % i, a[u] = e, o[u] = t, l = Math.min(l + 1, i));
		},
		velocity: function(e) {
			if (l < 2) return 0;
			let d = a[u];
			if (e - d > n) return 0;
			let f = 0;
			for (let e = l - 1; e >= 0; e--) {
				let n = (u - e + i) % i;
				d - a[n] > t || (s[f] = a[n], c[f] = o[n], f++);
			}
			let p = y(s, c, 0, f);
			return Math.max(-r, Math.min(r, p));
		},
		reset: function() {
			l = 0, u = -1;
		}
	};
}
function S(e) {
	let { extent: t, velocity: n, candidates: r } = e;
	if (Math.abs(n) < e.minFlingVelocity) return C(r, t);
	let i = t + (
	// node_modules/@ui-sdk/core/dist/foundation/motion/projection.js
	function(e, t) {
		return e * t / (1 - t);
	})(n, e.rate), a = function(e, t, n) {
		if (n > 0) return e.findIndex((e) => e > t + .5);
		for (let n = e.length - 1; n >= 0; n--) if (e[n] < t - .5) return n;
		return -1;
	}(r, t, Math.sign(n)), o = C(r, i);
	return (n > 0 ? r[o] <= t + .5 : r[o] >= t - .5) && a !== -1 && (o = a), !e.skipSnapPoints && a !== -1 && (o = n > 0 ? Math.min(o, a) : Math.max(o, a)), o;
}
function C(e, t) {
	let n = 0;
	for (let r = 1; r < e.length; r++) Math.abs(e[r] - t) < Math.abs(e[n] - t) && (n = r);
	return n;
}
// node_modules/@ui-sdk/core/dist/foundation/motion/handoff.js
function ee(e) {
	return e.towardMore ? !e.atLargest && e.expandOnScroll ? "sheet" : "scroll" : e.scrollAtStart ? "sheet" : "scroll";
}
// node_modules/@ui-sdk/core/dist/foundation/motion/spring.js
function te(e, t, n, r) {
	let i = 2 * Math.PI / (e * 1e3);
	return Math.abs(t - 1) < 1e-6 ? function(e, t, n) {
		let r = n + e * t;
		return {
			position: (n) => Math.exp(-e * n) * (t + r * n),
			velocity: (n) => Math.exp(-e * n) * (r - e * (t + r * n))
		};
	}(i, n, r) : t < 1 ? function(e, t, n, r) {
		let i = t * e, a = e * Math.sqrt(1 - t * t), o = (r + i * n) / a;
		return {
			position: (e) => Math.exp(-i * e) * (n * Math.cos(a * e) + o * Math.sin(a * e)),
			velocity: (e) => {
				let t = Math.cos(a * e), r = Math.sin(a * e);
				return Math.exp(-i * e) * ((o * a - i * n) * t - (n * a + i * o) * r);
			}
		};
	}(i, t, n, r) : function(e, t, n, r) {
		let i = Math.sqrt(t * t - 1), a = -e * (t + i), o = -e * (t - i), s = (r - a * n) / (o - a), c = n - s;
		return {
			position: (e) => s * Math.exp(o * e) + c * Math.exp(a * e),
			velocity: (e) => s * o * Math.exp(o * e) + c * a * Math.exp(a * e)
		};
	}(i, t, n, r);
}
function ne(e, { positionTolerance: t = .5, velocityTolerance: n = .02, step: r = 1, limit: i = 1e4 } = {}) {
	for (let a = 0; a <= i; a += r) if (Math.abs(e.position(a)) <= t && Math.abs(e.velocity(a)) <= n) return a;
	return i;
}
function re(e, t, n, r, i = 1e3 / 120) {
	let a = n - t;
	if (Math.abs(a) < 1e-6) return "linear";
	let o = [];
	for (let t = 0; t < r; t += i) o.push(w(1 + e.position(t) / a));
	return o.push("1"), `linear(${o.join(", ")})`;
}
function w(e) {
	return String(Math.round(e * 1e4) / 1e4);
}
// node_modules/@ui-sdk/core/dist/foundation/motion/machine.js
var T = [], E = 1;
function D(e, t) {
	return {
		phase: "idle",
		extent: e,
		restingIndex: t
	};
}
function ie(e, t, n) {
	switch (t.type) {
		case "down": return k(e, t, n);
		case "move": return A(e, t, n);
		case "up": return M(e, t, n);
		case "settled": return N(e);
		case "rest": return P(e, t, n);
		case "snap-to": return F(e, t, n);
		case "nudge": return I(e, t, n);
		case "close": return L(e, n, {
			targetIndex: -1,
			motion: O(e, t.time),
			time: t.time,
			reason: "imperative",
			outcome: {
				type: "dismiss",
				reason: "imperative"
			}
		});
	}
}
function O(e, t) {
	if (e.phase !== "settling") return {
		extent: e.extent,
		velocity: 0
	};
	let n = te(e.response, e.dampingRatio, e.from - e.to, e.velocity), r = Math.max(0, t - e.startTime);
	return {
		extent: e.to + n.position(r),
		velocity: n.velocity(r)
	};
}
function k(e, t, n) {
	let r = t.pointer === "mouse" ? n.physics.mouseSlop : n.physics.touchSlop;
	if (e.phase === "idle" && e.restingIndex >= 0) return {
		state: {
			...e,
			phase: "pending",
			originX: t.x,
			originY: t.y,
			slop: r
		},
		effects: T
	};
	if (e.phase !== "settling") return {
		state: e,
		effects: T
	};
	let { extent: i } = O(e, t.time);
	return {
		state: {
			phase: "dragging",
			extent: i,
			restingIndex: e.restingIndex,
			anchorY: t.y,
			anchorExtent: function(e, t) {
				let n = B(t), { coefficient: r, dimension: i } = z(t);
				if (e > n) return n + g(e - n, i, r);
				let a = t.snapPoints[0].extent;
				return !t.dismissible && e < a ? a - g(a - e, i, r) : e;
			}(i, n),
			lastY: t.y,
			isScrollingContent: !1
		},
		effects: [{
			type: "move",
			extent: i
		}]
	};
}
function A(e, t, n) {
	return e.phase === "pending" ? function(e, t, n) {
		let r = t.x - e.originX, i = t.y - e.originY;
		if (Math.max(Math.abs(r), Math.abs(i)) < e.slop) return {
			state: e,
			effects: T
		};
		if (Math.abs(r) > Math.abs(i)) return {
			state: D(e.extent, e.restingIndex),
			effects: T
		};
		let a = n.contentScroll?.claim(e, t, i < 0, n);
		if (a) return {
			state: a,
			effects: T
		};
		let o = {
			...j(e, e.originY + Math.sign(i) * e.slop),
			lastY: t.y
		}, s = R(o.anchorExtent + (o.anchorY - t.y), n);
		return {
			state: {
				...o,
				extent: s
			},
			effects: [{
				type: "move",
				extent: s
			}]
		};
	}(e, t, n) : e.phase === "scrolling" && n.contentScroll ? n.contentScroll.move(e, t) : e.phase === "dragging" ? function(e, t, n) {
		let r = e.lastY - t.y, i = e.isScrollingContent ? {
			anchorY: e.lastY,
			anchorExtent: e.extent
		} : e, a = i.anchorExtent + (i.anchorY - t.y), o = n.contentScroll?.drag(e, t, r, a, n);
		if (o) return o;
		let s = R(a, n);
		return {
			state: {
				...e,
				anchorY: i.anchorY,
				anchorExtent: i.anchorExtent,
				extent: s,
				lastY: t.y,
				isScrollingContent: !1
			},
			effects: [{
				type: "move",
				extent: s
			}]
		};
	}(e, t, n) : {
		state: e,
		effects: T
	};
}
function j(e, t) {
	return {
		phase: "dragging",
		extent: e.extent,
		restingIndex: e.restingIndex,
		anchorY: t,
		anchorExtent: e.extent,
		lastY: t,
		isScrollingContent: !1
	};
}
function M(e, t, n) {
	if (e.phase === "pending" || e.phase === "scrolling") return {
		state: D(e.extent, e.restingIndex),
		effects: T
	};
	if (e.phase !== "dragging") return {
		state: e,
		effects: T
	};
	let r = n.contentScroll?.release(e, t, n);
	if (r) return r;
	let i = -t.velocity * function(e, t) {
		let { coefficient: n, dimension: r } = z(t), i = B(t), a = t.snapPoints[0].extent, o = e > i ? e - i : !t.dismissible && e < a ? a - e : 0;
		return o <= 0 ? 1 : _(g(o, r, n), r, n);
	}(e.extent, n), a = [0, ...V(n)], o = n.physics, s = {
		candidates: a,
		rate: o.projectionRate,
		minFlingVelocity: o.minFlingVelocity,
		skipSnapPoints: o.skipSnapPoints
	}, c = S({
		...s,
		extent: e.extent,
		velocity: i
	}), l = {
		motion: {
			extent: e.extent,
			velocity: i
		},
		time: t.time,
		reason: "swipe"
	};
	if (n.dismissible) return c > 0 ? L(e, n, {
		...l,
		targetIndex: c - 1
	}) : L(e, n, {
		...l,
		targetIndex: -1,
		outcome: {
			type: "dismiss",
			reason: "swipe"
		}
	});
	let u = e.anchorExtent + (e.anchorY - e.lastY), d = S({
		...s,
		extent: u,
		velocity: -t.velocity
	}) === 0, f = Math.max(0, c - 1);
	return d ? L(e, n, {
		...l,
		targetIndex: 0,
		outcome: {
			type: "attempt-dismiss",
			reason: "swipe"
		}
	}) : L(e, n, {
		...l,
		targetIndex: f
	});
}
function N(e) {
	return e.phase === "settling" ? {
		state: D(e.to, e.targetIndex),
		effects: T
	} : {
		state: e,
		effects: T
	};
}
function P(e, t, n) {
	if (t.extent < 1 && n.dismissible) return {
		state: D(0, -1),
		effects: [{
			type: "dismiss",
			reason: "swipe"
		}]
	};
	let r = C(V(n), t.extent), i = r === e.restingIndex ? [] : [{
		type: "snap",
		id: n.snapPoints[r].id,
		reason: "swipe"
	}];
	return {
		state: D(t.extent, r),
		effects: i
	};
}
function F(e, t, n) {
	let r = n.snapPoints.findIndex((e) => e.id === t.id);
	return r === -1 || e.phase === "dragging" ? {
		state: e,
		effects: T
	} : L(e, n, {
		targetIndex: r,
		motion: O(e, t.time),
		time: t.time,
		reason: t.reason
	});
}
function I(e, t, n) {
	return e.phase !== "idle" || e.restingIndex < 0 ? {
		state: e,
		effects: T
	} : L(e, n, {
		targetIndex: e.restingIndex,
		motion: {
			extent: e.extent,
			velocity: -E
		},
		time: t.time,
		reason: "imperative"
	});
}
function L(e, t, n) {
	let { targetIndex: r, motion: i, time: a, reason: o } = n, s = t.physics, c = r < 0 ? 0 : t.snapPoints[r].extent, l = Math.abs(i.velocity) >= s.minFlingVelocity ? s.momentumDampingRatio : s.dampingRatio, u = {
		phase: "settling",
		extent: i.extent,
		restingIndex: e.restingIndex,
		targetIndex: r,
		from: i.extent,
		to: c,
		velocity: i.velocity,
		response: s.response,
		dampingRatio: l,
		startTime: a
	}, d = [{
		type: "settle",
		from: i.extent,
		to: c,
		velocity: i.velocity,
		response: s.response,
		dampingRatio: l
	}];
	return r >= 0 && r !== e.restingIndex && d.push({
		type: "snap",
		id: t.snapPoints[r].id,
		reason: o
	}), n.outcome && d.push(n.outcome), {
		state: u,
		effects: d
	};
}
function R(e, t) {
	let n = B(t), { coefficient: r, dimension: i } = z(t);
	if (e > n) return n + h(e - n, i, r);
	if (t.dismissible) return Math.max(0, e);
	let a = t.snapPoints[0].extent;
	return e < a ? a - h(a - e, i, r) : e;
}
function z(e) {
	return {
		coefficient: e.physics.rubberBand,
		dimension: e.physics.rubberBandDimension ?? e.dimension
	};
}
function B(e) {
	return e.snapPoints[e.snapPoints.length - 1].extent;
}
function V(e) {
	return e.snapPoints.map((e) => e.extent);
}
// node_modules/@ui-sdk/core/dist/foundation/motion/content-scroll.js
var H = [], U = {
	claim(e, t, n, r) {
		if (t.scroll && ee({
			towardMore: n,
			scrollAtStart: t.scroll.atStart,
			atLargest: e.extent >= B(r) - .5,
			expandOnScroll: r.expandOnScroll
		}) === "scroll") return {
			phase: "scrolling",
			extent: e.extent,
			restingIndex: e.restingIndex,
			lastY: t.y
		};
	},
	move(e, t) {
		return t.y > e.lastY && t.scroll?.atStart ? {
			state: j(e, t.y),
			effects: H
		} : {
			state: {
				...e,
				lastY: t.y
			},
			effects: H
		};
	},
	drag(e, t, n, r, i) {
		let a = t.scroll;
		if (!a) return;
		if (e.isScrollingContent && (n > 0 ? !a.atEnd : !a.atStart)) {
			let r = [{
				type: "scroll",
				delta: n
			}];
			return {
				state: {
					...e,
					lastY: t.y
				},
				effects: r
			};
		}
		let o = B(i);
		if (!(n > 0 && r > o && e.extent <= o && !a.atEnd)) return;
		let s = [{
			type: "scroll",
			delta: r - o
		}];
		return e.extent !== o && s.unshift({
			type: "move",
			extent: o
		}), {
			state: {
				...e,
				extent: o,
				anchorY: t.y,
				anchorExtent: o,
				lastY: t.y,
				isScrollingContent: !0
			},
			effects: s
		};
	},
	release(e, t, n) {
		if (!e.isScrollingContent) return;
		let r = n.snapPoints.length - 1, i = [{
			type: "fling-scroll",
			velocity: -t.velocity
		}];
		return e.restingIndex !== r && i.push({
			type: "snap",
			id: n.snapPoints[r].id,
			reason: "swipe"
		}), {
			state: D(e.extent, r),
			effects: i
		};
	}
}, 
// node_modules/@ui-sdk/core/dist/foundation/motion/physics.js
W = { ios: {
	response: .34,
	dampingRatio: 1,
	momentumDampingRatio: .88,
	projectionRate: .99,
	minFlingVelocity: .5,
	skipSnapPoints: !0,
	rubberBand: 1.9,
	rubberBandDimension: 24,
	touchSlop: 8,
	mouseSlop: 4,
	dim: .2,
	velocityHorizon: 70
} };
// node_modules/@ui-sdk/core/dist/foundation/motion/snap-points.js
function ae(e) {
	return String(e);
}
function G(e, t) {
	if (t == null) return -1;
	let n = String(t);
	return e.findIndex((e) => e.ids.includes(n));
}
// node_modules/@ui-sdk/core/dist/foundation/popups/sheet-axis.js
function oe(e, t) {
	return r(e, e === "start" || e === "end" ? ot(t) : !1);
}
var K = (e) => e === "bottom" || e === "top", q = (e) => e === "bottom" || e === "right" ? 1 : -1;
function J(e, t, n, r) {
	let i = K(e);
	return r.y = (i ? n : t) * q(e), r.x = i ? t : n, r;
}
function Y(e, t) {
	let n = `${Math.round(t * q(e) * 100) / 100}px`;
	return K(e) ? `0 ${n}` : `${n} 0`;
}
function se(e, t, n) {
	let r = t.ownerDocument.defaultView;
	if (!r || !(e instanceof Element) || !t.contains(e)) return null;
	let i = K(n);
	for (let n = e; n && n !== t.parentElement; n = n.parentElement) {
		if (!(i ? n.scrollHeight > n.clientHeight + 1 : n.scrollWidth > n.clientWidth + 1) || !(n instanceof HTMLElement)) continue;
		let e = i ? r.getComputedStyle(n).overflowY : r.getComputedStyle(n).overflowX;
		if (/auto|scroll/.test(e)) return n;
	}
	return null;
}
function ce(e, t, n) {
	if (K(t)) e.scrollTop += t === "bottom" ? n : -n;
	else {
		let r = t === "right" ? n : -n;
		e.scrollLeft += ot(e) ? -r : r;
	}
}
// node_modules/@ui-sdk/core/dist/foundation/popups/sheet-driver.js
var le = 1e3;
function ue(e, t) {
	e.requestAnimationFrame(() => e.requestAnimationFrame(t));
}
function de(e) {
	return e === "bottom" ? -120 : -32;
}
function et(e, t) {
	let n = [];
	for (let r = 0; r < e.duration; r += 1e3 / 60) n.push(t(e.extentAt(r)));
	return n.push(t(e.extentAt(e.duration))), n;
}
function X(e, t) {
	let n = Object.entries(t).map(([t, n]) => i(e, t, n));
	return () => n.forEach((e) => e());
}
// node_modules/@ui-sdk/core/dist/foundation/motion/curves.js
var tt = (e) => Math.max(0, Math.min(1, e));
function nt(e, t, n = -1) {
	let r = n < 0 ? 0 : t[n], i = n < 0 ? t[0] : t[n + 1];
	return i === void 0 || i <= r ? +(e > r) : tt((e - r) / (i - r));
}
// node_modules/@ui-sdk/core/dist/foundation/popups/sheet-effects.js
var rt = 1e3 / 60, it = [
	"--drawer-progress",
	"--drawer-dim",
	"--drawer-expand",
	"--drawer-stack"
], Z = /* @__PURE__ */ new WeakSet();
function at(e) {
	let t = e.defaultView?.CSS;
	if (!Z.has(e) && t?.registerProperty) {
		Z.add(e);
		for (let e of it) try {
			t.registerProperty({
				name: e,
				syntax: "<number>",
				inherits: !1,
				initialValue: "0"
			});
		} catch {}
	}
}
function e() {
	typeof document < "u" && !Z.has(document) && o(() => at(document));
}
var st = () => typeof CSS < "u" && CSS.supports("animation-timing-function", "linear(0, 1)"), Q = (e) => Math.round(e * 1e4) / 1e4, ct = { pseudoElement: "::backdrop" }, lt = (e) => e;
function ut(e) {
	return e.startsWith("--") ? e : e.replace(/[A-Z]/g, (e) => `-${e.toLowerCase()}`);
}
// node_modules/@ui-sdk/core/dist/foundation/popups/sheet-pointer.js
var dt = .998, en = "input, textarea, select, [contenteditable]:not([contenteditable=\"false\"]), [data-drawer-no-drag]", 
// node_modules/@ui-sdk/core/dist/foundation/popups/sheet-scroll-snap.js
tn = 120, nn = 24;
function rn(e) {
	let t = e.ownerDocument.defaultView ?? window;
	return Array.from(e.querySelectorAll("*")).filter((e) => /auto|scroll/.test(t.getComputedStyle(e).overflowY));
}
// node_modules/@ui-sdk/core/dist/foundation/popups/sheet.js
var an = "a[href], button, label, summary, [role=\"button\"], [role=\"link\"], [role=\"slider\"], [tabindex]:not([tabindex=\"-1\"])", on = (e) => !e.closest(an), $ = () => {}, sn = /* @__PURE__ */ new WeakSet(), cn = /* @__PURE__ */ new WeakMap(), ln = 24, un = {
	duration: 250,
	easing: "cubic-bezier(0.38, 0.7, 0.125, 1)"
};
function dn(e, t, n) {
	let r = K(t), i = r ? t === "bottom" : t === "right" != (n.ownerDocument.defaultView?.getComputedStyle(e).direction === "rtl");
	return X(e, {
		position: "fixed",
		inset: "0 0 var(--keyboard-inset, 0px) 0",
		width: "auto",
		height: "auto",
		"max-width": "none",
		"max-height": "none",
		margin: "0",
		padding: "0",
		border: "0",
		background: "transparent",
		color: "inherit",
		overflow: "visible",
		display: "flex",
		"flex-direction": r ? "column" : "row",
		"justify-content": i ? "flex-end" : "flex-start",
		"pointer-events": "none"
	});
}
function t(e, t, r) {
	if (r.drillIn) return function(e, t, n) {
		let r, a = t.bind(e, {
			...n,
			position: void 0,
			inline: !0,
			onShow() {
				let [t, a] = n.drillIn();
				return t && (r = function(e, t) {
					let n = [], r = (e) => {
						for (let a of Array.from(e.children)) t.includes(a) || (t.some((e) => e && a.contains(e)) ? r(a) : a instanceof HTMLElement && n.push(i(a, "display", "none")));
					};
					return r(e), () => n.forEach((e) => e());
				}(t, [e, a])), () => r?.();
			},
			onClose() {
				r?.(), r = i(e, "display", "none");
			}
		});
		return () => {
			a(), r?.();
		};
	}(e, t, r);
	let o = e.parentElement;
	if (!o) return;
	{
		let e = o.getAttribute("data-slot");
		e && n(o.ownerDocument, `ui-sdk-sheet-${e}`, `@layer ui-sdk { :where([data-slot="${e}"])::backdrop { background: var(--sheet-backdrop, rgb(0 0 0 / 0.2)); pointer-events: auto } }`);
	}
	let d;
	return t.bind(e, {
		...r,
		position: void 0,
		host: () => o,
		onShow(n) {
			let i = function(e, t, n, r, i) {
				let o = null, d = function(e) {
					for (let t = e.parent; t; t = t.parent) {
						let e = cn.get(t);
						if (e) return e;
					}
				}(i), m = !r.backdrop?.(), h = function(e, t) {
					let n = function(e) {
						return {
							side: () => "bottom",
							snapPoints: () => ["content"],
							snapPoint: () => null,
							dismissible: () => !0,
							modalAbove: () => void 0,
							driver: () => "auto",
							expandOnScroll: () => !0,
							physics: () => void 0,
							backdrop: () => void 0,
							hostBackdrop: !1,
							outlets: () => [],
							parent: () => void 0,
							themeColor: () => !1,
							preventEdgeSwipe: () => !1,
							canMouseDrag: on,
							onSnap: $,
							onRest: $,
							onDismissAttempt: $,
							onDragChange: $,
							onLayout: $,
							...function(e) {
								return Object.fromEntries(Object.entries(e).filter(([, e]) => e !== void 0));
							}(e)
						};
					}(t), { host: r } = n, i = e.ownerDocument, o = i.defaultView ?? window, d = o.matchMedia?.("(prefers-reduced-motion: reduce)"), m = oe(n.side(), e), h = [], g = 0, _, v = W.ios, y, b, S = {
						snapPoints: [],
						dimension: 0,
						dismissible: !0,
						expandOnScroll: !0,
						physics: v,
						contentScroll: U
					}, w = m === "bottom" && function(e, t) {
						let n = t.driver();
						return n === "auto" ? t.modalAbove() === void 0 && t.expandOnScroll() && !!e.matchMedia?.("(hover: none) and (pointer: coarse)").matches : n === "scroll-snap";
					}(o, n);
					sn.add(e);
					let T = [dn(r, m, e), function(e) {
						return X(e, {
							"pointer-events": "auto",
							"overscroll-behavior": "contain",
							"will-change": "translate"
						});
					}(e)], E = [], O = function(e) {
						at(e.sheet.ownerDocument);
						let t = [1], n = -1, r = [], i = /* @__PURE__ */ new Map(), a = {
							dim: 0,
							progress: 0,
							expand: 0
						}, o;
						function s(e, r = a) {
							return r.dim = Q(nt(e, t, n)), r.progress = Q(function(e, t) {
								let n = t[t.length - 1];
								return n > 0 ? tt(e / n) : 0;
							}(e, t)), r.expand = Q(function(e, t) {
								let n = t[t.length - 1], r = t.length > 1 ? t[t.length - 2] : 0;
								return n <= r ? +(e >= n) : tt((e - r) / (n - r));
							}(e, t)), r;
						}
						let c = !1;
						function l(t, { rest: n = !1 } = {}) {
							if (!c) {
								_(), s(t), u(a.dim), p(e.sheet, a), f(a.progress);
								for (let t of e.outlets()) p(t.el, a), t.keyframes && m(t, a.expand, n);
								n && e.themeColor?.(a.dim);
							}
						}
						function u(t) {
							let n = e.backdrop();
							n && (n.style.opacity = String(t));
							let r = d();
							r && (r.currentTime = t * 1e3);
						}
						function d() {
							return !e.dimmed || o || (o = e.dimmed.animate({ opacity: [0, 1] }, {
								...ct,
								duration: 1e3,
								fill: "both"
							}), o.pause(), o.currentTime = 0), o;
						}
						function f(t) {
							let n = e.ancestors();
							for (let e = 0; e < n.length; e++) n[e].style.setProperty("--drawer-stack", String(e + t));
						}
						function p(e, { dim: t, progress: n, expand: r }) {
							e.style.setProperty("--drawer-progress", String(n)), e.style.setProperty("--drawer-dim", String(t)), e.style.setProperty("--drawer-expand", String(r));
						}
						function m(e, t, n) {
							let r = i.get(e.el);
							r || ((r = e.el.animate(lt(e.keyframes), {
								duration: 1e3,
								fill: "both"
							})).pause(), i.set(e.el, r)), r.currentTime = t * 1e3, n && (r.commitStyles?.(), r.cancel(), i.delete(e.el));
						}
						function h(t) {
							if (c) return;
							if (_(), v(), !st()) return l(t.type === "settle" ? t.extentAt(t.duration) : 0, { rest: !0 });
							let n = function(e) {
								let t = {
									dim: [],
									progress: [],
									expand: []
								}, n = {
									dim: 0,
									progress: 0,
									expand: 0
								}, r = e.type === "settle" ? Math.max(2, Math.ceil(e.duration / rt) + 1) : 61;
								for (let i = 0; i < r; i++) {
									let a = i / (r - 1);
									s(e.type === "settle" ? e.extentAt(Math.min(e.duration, i * rt)) : e.extentAt(a), n), t.dim.push(n.dim), t.progress.push(n.progress), t.expand.push(n.expand);
								}
								return t;
							}(t);
							d();
							let i = t.type === "settle" ? {
								duration: Math.max(1, t.duration),
								fill: "both"
							} : {
								timeline: t.timeline,
								fill: "both"
							}, a = (e, n, a, o) => {
								let s = e.animate(n, {
									...i,
									...o,
									easing: function(e) {
										return `linear(${e.map(Q).join(", ")})`;
									}(a)
								});
								t.type === "settle" && (s.startTime = t.startTime), r.push(s);
							}, o = e.backdrop();
							o && a(o, { opacity: [0, 1] }, n.dim), e.dimmed && a(e.dimmed, { opacity: [0, 1] }, n.dim, ct), g(e.sheet, n, a), e.ancestors().forEach((e, t) => a(e, { "--drawer-stack": [t, t + 1] }, n.progress));
							for (let t of e.outlets()) g(t.el, n, a), t.keyframes && a(t.el, lt(t.keyframes), n.expand);
							if (t.type !== "settle") return;
							{
								let n = s(t.extentAt(t.duration), {
									dim: 0,
									progress: 0,
									expand: 0
								});
								u(n.dim), p(e.sheet, n), f(n.progress);
								for (let t of e.outlets()) if (p(t.el, n), t.keyframes) for (let [e, r] of Object.entries(t.keyframes)) {
									let i = r[n.expand >= .5 ? r.length - 1 : 0];
									t.el.style.setProperty(ut(e), String(i));
								}
								e.themeColor?.(n.dim);
							}
							let m = r;
							m[0] && (m[0].onfinish = () => r === m && _());
						}
						function g(e, t, n) {
							n(e, { "--drawer-progress": [0, 1] }, t.progress), n(e, { "--drawer-dim": [0, 1] }, t.dim), n(e, { "--drawer-expand": [0, 1] }, t.expand);
						}
						function _() {
							if (r.length) {
								for (let e of r) e.cancel();
								r = [];
							}
						}
						function v() {
							for (let e of i.values()) e.cancel();
							i.clear();
						}
						return {
							configure: function(e) {
								t = e.snapExtents.length ? e.snapExtents : [1], n = e.undimmedIndex;
							},
							compute: s,
							apply: l,
							play: h,
							sync: function(e) {
								for (let t of r) t.startTime = e;
							},
							follow: h,
							stop: _,
							destroy: function() {
								c = !0, _(), v(), e.backdrop()?.style.removeProperty("opacity"), o?.cancel();
								for (let t of it.slice(0, 3)) e.sheet.style.removeProperty(t);
								for (let t of e.outlets()) {
									for (let e of it.slice(0, 3)) t.el.style.removeProperty(e);
									for (let e of Object.keys(t.keyframes ?? {})) t.el.style.removeProperty(ut(e));
								}
							}
						};
					}({
						sheet: e,
						backdrop: n.backdrop,
						dimmed: n.hostBackdrop ? r : void 0,
						outlets: n.outlets,
						ancestors: () => E,
						themeColor: (e) => y?.write(e)
					});
					function k() {
						let e = n.physics();
						return e !== _ && (_ = e, v = e ? {
							...W.ios,
							...e
						} : W.ios), S.physics = v, S.dismissible = n.dismissible(), S.expandOnScroll = n.expandOnScroll(), S;
					}
					let A = !1;
					function j() {
						A = !0;
						let t = oe(n.side(), e);
						t !== m && (m = t, T[0](), T[0] = dn(r, m, e));
						let a = (K(m) ? r.clientHeight : r.clientWidth) - (w ? 120 : 0);
						z ??= o.visualViewport?.height, g = function(e, t) {
							return K(t) ? e.offsetHeight : e.offsetWidth;
						}(e, m);
						let s = parseFloat(o.getComputedStyle(i.documentElement).fontSize) || 16, c = function(e, t) {
							let n = e.map((e, n) => ({
								value: e,
								index: n,
								extent: Math.min(function(e, t) {
									if (typeof e == "number") return e <= 1 ? e * t.container : e;
									if (e === "content") return t.content;
									let n = parseFloat(e);
									return e.endsWith("rem") ? n * t.rootFontSize : e.endsWith("%") ? n / 100 * t.container : e.endsWith("px") ? n : NaN;
								}(e, t), t.content)
							})).filter((e) => e.extent > 0).sort((e, t) => e.extent - t.extent || e.index - t.index), r = [];
							for (let e of n) {
								let t = ae(e.value), n = r[r.length - 1];
								n && e.extent - n.extent < 1 ? (n.ids.push(t), e.index > n.index && Object.assign(n, {
									id: t,
									value: e.value,
									index: e.index
								}), n.extent = Math.max(n.extent, e.extent)) : r.push({
									id: t,
									value: e.value,
									extent: Math.round(e.extent * 100) / 100,
									ids: [t],
									index: e.index
								});
							}
							return r.map(({ index: e, ...t }) => t);
						}(n.snapPoints(), {
							container: a,
							content: g,
							rootFontSize: s
						});
						c.length || c.push({
							id: "content",
							value: "content",
							extent: g,
							ids: ["content"]
						});
						let l = a !== S.dimension || c.length !== h.length || c.some((e, t) => e.id !== h[t].id || Math.abs(e.extent - h[t].extent) >= .5);
						return h = c, S.dimension = a, S.snapPoints = h.map(({ id: e, extent: t }) => ({
							id: e,
							extent: t
						})), O.configure({
							snapExtents: S.snapPoints.map((e) => e.extent),
							undimmedIndex: G(h, n.modalAbove())
						}), l && function() {
							if (!F) return n.onLayout({
								side: m,
								snapPoints: h
							});
							queueMicrotask(() => M || n.onLayout({
								side: m,
								snapPoints: h
							}));
						}(), l;
					}
					let M = !1, N = (e) => e === null ? null : h.find((t) => t.id === e)?.value ?? null, P = {
						sheet: e,
						host: r,
						side: () => m,
						config: k,
						size: () => g,
						closedExtent: () => de(m),
						reducedMotion: () => !!d?.matches,
						owns: (t) => function(e) {
							for (let t = e instanceof Element ? e : null; t;) {
								if (sn.has(t)) return t;
								let e = t.getRootNode();
								t = t.parentElement ?? (e instanceof ShadowRoot ? e.host : null);
							}
							return null;
						}(t) === e,
						canMouseDrag: n.canMouseDrag,
						onSnap: (e, t, r) => {
							let i = N(e);
							i !== null && n.onSnap(i, t, r);
						},
						onRest(e) {
							if (M) return;
							let t = h.find((t) => t.id === e);
							O.apply(t?.extent ?? de(m), { rest: !0 }), n.onRest(N(e)), H && e !== null && q(), H = !1;
						},
						onDismiss: n.onDismiss,
						onDismissAttempt: n.onDismissAttempt,
						onDragChange: n.onDragChange,
						isInteractive: (e) => an.isInteractiveAt(N(e)),
						onFrame: (e) => M || O.apply(e),
						onMotion: (e) => M || O.play(e),
						onMotionStart: (e) => M || O.sync(e)
					}, F = !0;
					k();
					let I = w ? function(e) {
						let { sheet: t, host: n } = e, r = t.ownerDocument, i = r.defaultView ?? window, o = D(0, -1), s = 0, c = [], l = null, u = !1, d = !1, f = !1, p = null, m = 0, h = 0, g = null, _ = /* @__PURE__ */ new Map(), v = null, y = X(n, {
							inset: "0 0 calc(var(--keyboard-inset, 0px) - 120px) 0",
							display: "block",
							"overflow-y": "scroll",
							"overflow-x": "hidden",
							"scroll-snap-type": "y mandatory",
							"scrollbar-width": "none",
							"overscroll-behavior": "contain",
							"pointer-events": "auto"
						}), b = X(t, {
							position: "absolute",
							left: "0",
							right: "0"
						}), x = "onscrollend" in n, S = i.ScrollTimeline, ee = [
							a(n, "scroll", function() {
								l || p || (v && u && Math.abs(n.scrollTop - v.offsetTop) > 1 && F(), u && !f && N(!0), S || (h ||= i.requestAnimationFrame(j)), i.clearTimeout(m), !x && !u && (m = i.setTimeout(P, tn)));
							}, { passive: !0 }),
							...x ? [a(n, "scrollend", P)] : [],
							a(n, "touchstart", () => {
								u = !0, d = !1, l && !p && function() {
									if (!l) return;
									let e = Math.max(0, l.extentAt(performance.now() - l.startTime) - s);
									L(), v = A(e, "start"), n.append(v), n.scrollTop = e, j(), z();
								}();
							}, { passive: !0 }),
							a(n, "touchend", M, { passive: !0 }),
							a(n, "touchcancel", M, { passive: !0 })
						], w = new IntersectionObserver(function(t) {
							t[t.length - 1].isIntersecting || l || p || g === null || !e.config().dismissible || (p = "swipe", g = null, e.onDismiss());
						}, {
							root: n,
							rootMargin: "0px 0px -1px 0px",
							threshold: 0
						});
						w.observe(t);
						let T = () => e.config().snapPoints.at(-1)?.extent ?? 0, E = () => T() + nn - s, O = () => Math.min(n.scrollTop + s, T());
						function k() {
							let r = e.config();
							s = r.dismissible ? -120 : r.snapPoints[0].extent, t.style.top = `${e.config().dimension - s}px`;
							for (let e of c) e.remove();
							let i = r.snapPoints.map((e) => e.extent);
							c = (r.dismissible ? [s, ...i] : i).map((e) => A(e - s, "start")), c.push(A(E() + n.clientHeight - 1, "none")), n.append(...c);
							for (let e of _.keys()) t.contains(e) || _.delete(e);
							for (let e of rn(t)) _.has(e) || _.set(e, [e.style.getPropertyValue("overflow-y"), e.style.getPropertyPriority("overflow-y")]);
						}
						function A(e, t) {
							let n = r.createElement("div");
							return n.setAttribute("aria-hidden", "true"), n.style.cssText = `position:absolute;left:0;width:1px;height:1px;top:${e}px;scroll-snap-align:${t};pointer-events:none`, n;
						}
						function j() {
							h = 0, e.onFrame(O());
						}
						function M() {
							if (u = !1, N(!1), v) {
								F();
								let t = e.config().snapPoints;
								return B(t[C(t.map((e) => e.extent), O())].id, "swipe");
							}
							!e.config().dismissible && n.scrollTop < -2 && e.onDismissAttempt(), (d || !x) && (m = i.setTimeout(P, tn)), d = !1;
						}
						function N(t) {
							f !== t && (f = t, e.onDragChange(t));
						}
						function P() {
							if (u) {
								d = !0;
								return;
							}
							if (l || p) return;
							let t = e.config(), n = ie(o, {
								type: "rest",
								extent: O()
							}, t);
							o = n.state;
							for (let t of n.effects) t.type === "snap" && (g = t.id, e.onSnap(t.id, t.reason));
							o.restingIndex >= 0 && R(t.snapPoints[o.restingIndex].id);
						}
						function F() {
							v?.remove(), v = null;
						}
						function I(r, i, a, o) {
							L();
							let c = e.config().physics, u = te(c.response, c.dampingRatio, i - r, 0), d = Math.max(1, ne(u)), f = Math.max(s, r);
							n.scrollTop = f - s;
							let p = (e) => r + u.position(Math.max(0, e)), m = Math.abs(r - i) < .5, h = !m && !st(), g = t.animate({ translate: h ? et({
								duration: d,
								extentAt: p
							}, (e) => `0 ${f - e}px`) : [`0 ${f - i}px`, `0 ${f - r}px`] }, {
								duration: d,
								easing: m || h ? "linear" : re(u, i, r, d),
								fill: "both"
							});
							g.startTime = a, l = {
								animation: g,
								to: r,
								extentAt: p,
								startTime: a
							}, e.onMotion({
								type: "settle",
								extentAt: p,
								startTime: a,
								duration: d
							}), g.onfinish = () => {
								l?.animation === g && (l = null, o(), g.cancel());
							};
						}
						function L() {
							l?.animation.cancel(), l = null;
						}
						function R(t) {
							let r = e.config(), i = r.snapPoints.findIndex((e) => e.id === t);
							o = D(r.snapPoints[i].extent, i), g = t, n.style.pointerEvents = e.isInteractive(t) ? "none" : "auto";
							let a = i === r.snapPoints.length - 1;
							for (let [e, [t, n]] of _) a ? e.style.setProperty("overflow-y", t, n) : e.style.overflowY = "hidden";
							e.onRest(t), z();
						}
						function z() {
							if (!S) return;
							let t = E(), r = new S({
								source: n,
								axis: "block"
							});
							e.onMotion({
								type: "timeline",
								timeline: r,
								extentAt: (e) => Math.min(T(), e * t + s)
							});
						}
						function B(t, n) {
							let r = e.config().snapPoints.find((e) => e.id === t);
							if (!r || p === "close") return;
							p = null, t !== g && (g = t, e.onSnap(t, n));
							let i = l ? l.extentAt(performance.now() - l.startTime) : O();
							I(r.extent, i, performance.now(), () => R(t));
						}
						return {
							open(t, r) {
								p = null, g = t, k();
								let a = e.config().snapPoints.find((e) => e.id === t);
								if (!a) return;
								if (!r) return n.scrollTop = a.extent - s, R(t);
								I(a.extent, -120, performance.now() + le, () => R(t));
								let o = l;
								ue(i, (t) => {
									o && l === o && (o.animation.startTime = t, o.startTime = t, e.onMotionStart(t));
								});
							},
							close() {
								let t = p;
								p = "close", t || (g = null, I(-120, l ? l.extentAt(performance.now() - l.startTime) : O(), performance.now(), () => e.onRest(null)));
							},
							snapTo: B,
							nudge() {
								if (p || e.reducedMotion() || g === null) return;
								let t = e.config().snapPoints.find((e) => e.id === g);
								t && I(t.extent, t.extent - 20, performance.now(), () => R(t.id));
							},
							relayout(t, r) {
								if (p || u) return;
								let i = e.config().snapPoints, a = i.findIndex((e) => e.id === g), o = i.findIndex((e) => e.id === r), c = a >= 0 ? a : o >= 0 ? o : C(i.map((e) => e.extent), O()), d = s;
								k();
								let f = i[c];
								if (f.id !== g && (g = f.id, e.onSnap(f.id, "content-resize")), l) {
									let e = l, t = performance.now();
									(e.to !== f.extent || s !== d) && (I(f.extent, e.extentAt(t - e.startTime), Math.max(t, e.startTime), () => R(f.id)), l = Object.assign(e, l));
								} else n.scrollTop = f.extent - s, R(f.id);
							},
							target: () => p ? null : g,
							isMoving: () => !!l || f,
							destroy() {
								L(), F(), i.clearTimeout(m), h && i.cancelAnimationFrame(h), w.disconnect(), ee.forEach((e) => e());
								for (let e of c) e.remove();
								for (let [e, [t, n]] of _) e.style.setProperty("overflow-y", t, n);
								f && e.onDragChange(!1), t.style.removeProperty("top"), b(), y();
							}
						};
					}(P) : function(e) {
						let { sheet: t } = e, n = t.ownerDocument, r = n.defaultView ?? window, i = D(0, -1), o = 0, s = null, c = 0, l = 0, u = null, d = null, m = null, h = null, g = null, _ = null, v = null, y = !1, b = !1, S = null, w = null, T = null, E = {
							x: 0,
							y: 0
						}, O = x({ horizon: e.config().physics.velocityHorizon }), k = [
							a(n, "touchstart", function(t) {
								let n = S !== null && f(S);
								if (S = null, _ || t.touches.length > 1 || m || n || !e.owns(t.target) || z(t.target)) return;
								let r = t.changedTouches[0];
								_ = {
									id: r.identifier,
									originX: r.clientX,
									originY: r.clientY
								}, h = null, O.reset(), J(e.side(), r.clientX, r.clientY, E), O.add(t.timeStamp, E.y), M({
									type: "down",
									time: t.timeStamp,
									x: E.x,
									y: E.y,
									pointer: "touch"
								}, t);
							}, {
								capture: !0,
								passive: !0
							}),
							a(n, "touchmove", function(t) {
								let n = H(t.changedTouches);
								if (!n) return;
								J(e.side(), n.clientX, n.clientY, E), O.add(t.timeStamp, E.y);
								let r = i.phase === "dragging", a = B(t.target);
								if (M({
									type: "move",
									time: t.timeStamp,
									x: E.x,
									y: E.y,
									scroll: a
								}, t), i.phase === "pending") return function(t, n, r) {
									if (!t.cancelable || !_) return;
									let i = J(e.side(), _.originX, _.originY, {
										x: 0,
										y: 0
									});
									if (Math.abs(E.y - i.y) < Math.abs(E.x - i.x)) return;
									let a = e.config().snapPoints.at(-1)?.extent ?? 0;
									(r ? ee({
										towardMore: E.y < i.y,
										scrollAtStart: r.atStart,
										atLargest: o >= a - .5,
										expandOnScroll: e.config().expandOnScroll
									}) : "sheet") === "sheet" && t.preventDefault();
								}(t, n, a);
								i.phase === "dragging" && (t.cancelable ? t.preventDefault() : !r && g && (g.style.overscrollBehavior = "none"));
							}, {
								capture: !0,
								passive: !1
							}),
							a(n, "touchend", V, {
								capture: !0,
								passive: !0
							}),
							a(n, "touchcancel", V, {
								capture: !0,
								passive: !0
							}),
							a(t, "pointerdown", function(t) {
								if (S = t, t.pointerType === "touch" || t.button !== 0 || v !== null || m) return;
								let r = t.target;
								if (!e.owns(r) || z(r) || !(r instanceof Element) || !e.canMouseDrag(r)) return;
								v = t.pointerId, b = !1, T = i.phase === "settling" && i.targetIndex >= 0 ? w : null, h = null, O.reset(), J(e.side(), t.clientX, t.clientY, E), O.add(t.timeStamp, E.y), U = [
									a(n, "pointermove", W, { capture: !0 }),
									a(n, "pointerup", ae, { capture: !0 }),
									a(n, "pointercancel", ae, { capture: !0 })
								];
								let o = t.pointerType === "pen" ? "pen" : "mouse";
								M({
									type: "down",
									time: t.timeStamp,
									x: E.x,
									y: E.y,
									pointer: o
								}, t);
							})
						], A = !1;
						function j(n) {
							A || (t.style.translate = Y(e.side(), e.size() - n), o = n);
						}
						function M(t, n) {
							if (A) return;
							let r = ie(i, t, e.config());
							i = r.state;
							let a = "time" in t ? t.time : performance.now();
							for (let e of r.effects) N(e, a, n);
							let o = i.phase === "dragging";
							o !== y && (y = o, e.onDragChange(y));
						}
						function N(t, n, r) {
							switch (t.type) {
								case "move":
									u ? (F(), j(t.extent), e.onFrame(t.extent)) : (s = t.extent, L());
									return;
								case "settle": return P(t, n);
								case "scroll": return c += t.delta, L();
								case "fling-scroll": return g && (h = {
									velocity: t.velocity,
									startTime: n,
									startScroll: 0,
									area: g
								}), L();
								case "snap": return w = t.id, e.onSnap(t.id, t.reason, r);
								case "dismiss": return t.reason === "swipe" ? (m = "swipe", e.onDismiss(r)) : void 0;
								case "attempt-dismiss": return e.onDismissAttempt(r);
							}
						}
						function P(n, r) {
							F(), s = null;
							let i = e.closedExtent(), a = n.from <= 0 ? i : n.from, o = n.to <= 0 ? i : n.to, c = e.reducedMotion() && (a === i || o === i), l = e.reducedMotion() ? function(e, t, n) {
								let r = n ? 150 : 200;
								return {
									duration: r,
									easing: "cubic-bezier(0.33, 1, 0.68, 1)",
									extentAt: (n) => e + (t - e) * ((e) => 1 - (1 - e) ** 3)(Math.min(1, n / r))
								};
							}(a, o, c) : function(e, t, n) {
								let r = te(n.response, n.dampingRatio, e - t, n.velocity), i = ne(r);
								return {
									duration: i,
									easing: re(r, e, t, i),
									extentAt: (e) => t + r.position(e)
								};
							}(a, o, n);
							if (j(c ? Math.max(o, 0) : o), Math.abs(o - a) < .5 && n.velocity === 0 || l.duration === 0) return I();
							let f = e.size(), p = e.side();
							u = c ? t.animate({ opacity: a === i ? [0, 1] : [1, 0] }, {
								duration: l.duration,
								fill: "both"
							}) : Math.abs(o - a) < 1 || !st() ? t.animate({ translate: et(l, (e) => Y(p, f - e)) }, {
								duration: l.duration,
								fill: "backwards"
							}) : t.animate({ translate: [Y(p, f - a), Y(p, f - o)] }, {
								duration: l.duration,
								easing: l.easing,
								fill: "backwards"
							}), c && (d = u);
							let m = u;
							u.onfinish = () => {
								u === m && I();
							}, u.startTime = r, e.onMotion({
								type: "settle",
								extentAt: l.extentAt,
								startTime: r,
								duration: l.duration
							});
						}
						function F() {
							u?.cancel(), u = null, d &&= (d.cancel(), null);
						}
						function I() {
							if (F(), M({ type: "settled" }), i.phase === "idle") {
								if (i.restingIndex < 0) return m = null, w = null, e.onRest(null);
								w = e.config().snapPoints[i.restingIndex].id, e.onRest(w);
							}
						}
						function L() {
							l ||= r.requestAnimationFrame(R);
						}
						function R(t) {
							l = 0, c && g && (ce(g, e.side(), c), c = 0), h && function(t) {
								if (!h) return;
								let n = Math.max(0, t - h.startTime), r = h.velocity * (dt ** n - 1) / Math.log(dt);
								ce(h.area, e.side(), r - h.startScroll), h.startScroll = r, Math.abs(h.velocity * dt ** n) < .01 ? h = null : L();
							}(t), s !== null && (j(s), s = null, e.onFrame(o));
						}
						function z(e) {
							return e instanceof Element && e.closest(en) !== null;
						}
						function B(n) {
							let r = function(e, t, n) {
								let r = se(e, t, n);
								if (!r) return null;
								let { start: i, end: a } = function(e, t) {
									let { position: n, max: r } = function(e, t) {
										if (K(t)) {
											let n = e.scrollHeight - e.clientHeight;
											return {
												position: t === "bottom" ? e.scrollTop : n - e.scrollTop,
												max: n
											};
										}
										let n = e.scrollWidth - e.clientWidth, r = Math.abs(e.scrollLeft), i = ot(e) ? n - r : r;
										return {
											position: t === "right" ? i : n - i,
											max: n
										};
									}(e, t);
									return {
										start: n <= .5,
										end: n >= r - 1
									};
								}(r, n);
								return {
									atStart: i,
									atEnd: a,
									area: r
								};
							}(n, t, e.side());
							return g = r?.area ?? null, r && {
								atStart: r.atStart,
								atEnd: r.atEnd
							};
						}
						function V(e) {
							if (!H(e.changedTouches)) return;
							_ = null, g && g.style.removeProperty("overscroll-behavior");
							let t = e.type === "touchcancel" ? 0 : O.velocity(e.timeStamp);
							M({
								type: "up",
								time: e.timeStamp,
								velocity: t
							}, e);
						}
						function H(e) {
							if (!_) return null;
							for (let t = 0; t < e.length; t++) if (e[t].identifier === _.id) return e[t];
							return null;
						}
						let U = [];
						function W(r) {
							if (r.pointerId !== v) return;
							if (S && f(S)) return G(r, 0, T);
							let a = r.getCoalescedEvents?.();
							for (let t of a?.length ? a : [r]) O.add(t.timeStamp, J(e.side(), t.clientX, t.clientY, E).y);
							if (J(e.side(), r.clientX, r.clientY, E), M({
								type: "move",
								time: r.timeStamp,
								x: E.x,
								y: E.y,
								scroll: B(r.target)
							}, r), !(i.phase !== "dragging" || b)) {
								b = !0, n.getSelection()?.removeAllRanges(), t.style.userSelect = "none";
								try {
									t.setPointerCapture(r.pointerId);
								} catch {}
							}
						}
						function ae(e) {
							if (e.pointerId === v) {
								if (S && f(S)) return G(e, 0, T);
								G(e, e.type === "pointercancel" ? 0 : O.velocity(e.timeStamp));
							}
						}
						function G(r, a, o = null) {
							v = null, S = null, U.forEach((e) => e()), U = [], t.style.removeProperty("user-select");
							let s = r.timeStamp, c = e.config().snapPoints.findIndex((e) => e.id === o);
							o !== null && c >= 0 ? (i = D(i.extent, c), M({
								type: "snap-to",
								time: s,
								id: o,
								reason: "imperative"
							})) : M({
								type: "up",
								time: s,
								velocity: a
							}, r), b && p(n);
						}
						return {
							open(t, n) {
								m = null, w = t, F();
								let a = e.config().snapPoints.findIndex((e) => e.id === t);
								if (!n && a >= 0) return i = D(e.config().snapPoints[a].extent, a), j(i.extent), e.onRest(t);
								i = D(0, -1), j(e.closedExtent()), M({
									type: "snap-to",
									time: performance.now() + le,
									id: t,
									reason: "imperative"
								});
								let o = u;
								o && ue(r, (t) => {
									u === o && i.phase === "settling" && (o.startTime = t, i = {
										...i,
										startTime: t
									}, e.onMotionStart(t));
								});
							},
							close() {
								let e = m;
								m = "close", e || M({
									type: "close",
									time: performance.now()
								});
							},
							snapTo(e, t) {
								m !== "close" && (m = null, M({
									type: "snap-to",
									time: performance.now(),
									id: e,
									reason: t
								}));
							},
							nudge() {
								!m && !e.reducedMotion() && M({
									type: "nudge",
									time: performance.now()
								});
							},
							relayout(t, n) {
								let r = e.config().snapPoints;
								if (m || w === null || i.phase === "dragging" || i.phase === "pending") return j(o);
								let a = r.findIndex((e) => e.id === w), s = r.findIndex((e) => e.id === n), c = a >= 0 ? a : s >= 0 ? s : C(r.map((e) => e.extent), o), { id: l, extent: u } = r[c];
								if (i.phase === "idle" && (i = D(o, a), t || Math.abs(u - o) < .5)) return i = D(u, c), j(u), t ? (l !== w && N({
									type: "snap",
									id: l,
									reason: "content-resize"
								}, performance.now()), e.onRest(l)) : void 0;
								M({
									type: "snap-to",
									time: performance.now(),
									id: l,
									reason: "content-resize"
								});
							},
							target: () => m ? null : w,
							isMoving: () => i.phase !== "idle",
							destroy() {
								A = !0, F(), l && r.cancelAnimationFrame(l), k.forEach((e) => e()), U.forEach((e) => e()), y && e.onDragChange(!1);
								for (let e of [
									"translate",
									"user-select",
									"opacity"
								]) t.style.removeProperty(e);
							}
						};
					}(P);
					e.setAttribute("data-driver", w ? "scroll-snap" : "pointer"), F = !1;
					let L = new ResizeObserver(() => {
						Z(!1);
					});
					L.observe(e), L.observe(r);
					let R = 0, z, B = null, V = [
						function(e, t) {
							let n = e.ownerDocument.defaultView, r = n?.visualViewport;
							if (!n || !r) return () => {};
							let i = null, a = (r) => {
								let a = function(e, t, n) {
									let r = Math.max(0, t.layoutHeight - t.offsetTop - t.height);
									return Math.abs(t.height - t.layoutHeight) <= 1 && s.set(e, t.scale), t.scale > (s.get(e) ?? 1) + .01 ? 0 : Math.round(r);
								}(n, r, 0), o = i !== null && a !== i;
								i = a, o && t?.before(), e.style.setProperty("--keyboard-inset", `${a}px`), e.style.setProperty("--visual-viewport-height", `${Math.round(r.height)}px`), a > 0 ? e.setAttribute("data-keyboard", "") : e.removeAttribute("data-keyboard"), o && t?.after();
							}, o = u.get(n);
							a(o && o.layoutHeight - o.offsetTop - o.height <= 1 ? o : c(n, r));
							let d = function(e, t, n) {
								let { followers: r, stop: i } = l.get(t) ?? function(e, t) {
									let n = /* @__PURE__ */ new Set(), r = (r) => {
										let i = c(e, t);
										for (let e of n) e(i, r);
									};
									t.addEventListener("resize", r), t.addEventListener("scroll", r);
									let i = {
										followers: n,
										stop: () => {
											t.removeEventListener("resize", r), t.removeEventListener("scroll", r), l.delete(t);
										}
									};
									return l.set(t, i), i;
								}(e, t);
								return r.add(n), () => {
									r.delete(n) && !r.size && i();
								};
							}(n, r, a);
							return () => {
								d(), e.style.removeProperty("--keyboard-inset"), e.style.removeProperty("--visual-viewport-height"), e.removeAttribute("data-keyboard");
							};
						}(r, {
							before: () => R = e.getBoundingClientRect().top,
							after: function() {
								Z(!0), q();
								let t = o.visualViewport?.height;
								if (t === z) return;
								z = t, B?.cancel(), B = null;
								let n = R - e.getBoundingClientRect().top;
								Math.abs(n) < 1 || d?.matches || (B = r.animate({ translate: [`0 ${n}px`, "0 0"] }, un));
							}
						}),
						...n.preventEdgeSwipe() ? [a(i, "touchstart", function(e) {
							if (!e.cancelable) return;
							let t = e.touches[0];
							if (!t || t.clientX > ln && t.clientX < o.innerWidth - ln) return;
							let i = e.target;
							i && (r.contains(i) || n.backdrop()?.contains(i)) && e.preventDefault();
						}, {
							capture: !0,
							passive: !1
						})] : [],
						...er() ? [a(i, "touchend", function(t) {
							let n = t.target;
							(n instanceof HTMLInputElement || n instanceof HTMLTextAreaElement) && e.contains(n) && n !== i.activeElement && !I.isMoving() && t.cancelable && (t.preventDefault(), n.focus({ preventScroll: !0 }));
						}, {
							capture: !0,
							passive: !1
						})] : [],
						a(e, "focusin", function() {
							I.isMoving() ? H = !0 : q();
						})
					], H = !1;
					function q() {
						let t = i.activeElement;
						if (!(t instanceof HTMLElement) || !e.contains(t) || t === e) return;
						let n = se(t, e, "bottom");
						if (!n) return;
						let r = o.visualViewport, a = Math.min(n.getBoundingClientRect().bottom, r ? r.offsetTop + r.height : o.innerHeight), { top: s, bottom: c } = t.getBoundingClientRect(), l = n.getBoundingClientRect().top, u = c + 16 > a ? c + 16 - a : s - 16 < l ? s - 16 - l : 0;
						u && n.scrollBy({
							top: u,
							behavior: d?.matches ? "instant" : "smooth"
						});
					}
					function Z(e) {
						let t = !A;
						j() && !t && I.relayout(e, h[G(h, n.snapPoint())]?.id);
					}
					let an = {
						element: e,
						parent: n.parent,
						open(e) {
							if (M) return;
							E = [];
							for (let e = n.parent(); e; e = e.parent()) E.push(e.element);
							j(), k(), n.themeColor() && (y ??= function(e, t) {
								let n = Array.from(e.querySelectorAll("meta[name=\"theme-color\"]")), r = n.map((e) => e.content), i = r.map((t) => (
								// node_modules/@ui-sdk/core/dist/foundation/popups/theme-color.js
								function(e) {
									let t = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(e);
									return t ? [
										t[1],
										t[2],
										t[3]
									].map(Number) : null;
								})(function(e, t) {
									let n = e.createElement("span");
									n.style.color = t, n.style.display = "none", e.body.append(n);
									let r = e.defaultView?.getComputedStyle(n).color ?? t;
									return n.remove(), r;
								}(e, t))), a = -1;
								return {
									write: function(e) {
										let o = Math.round(e * t * 100) / 100;
										o !== a && (a = o, n.forEach((e, t) => {
											let n = i[t];
											n && (e.content = o ? `rgb(${n.map((e) => Math.round(e * (1 - o))).join(" ")})` : r[t]);
										}));
									},
									restore: function() {
										n.forEach((e, t) => e.content = r[t]), a = -1;
									}
								};
							}(i, v.dim)), e && O.apply(de(m)), b?.();
							let t = n.backdrop();
							b = t && X(t, { "will-change": "opacity" }), I.open(function(e) {
								let t = G(h, e);
								return h[t >= 0 ? t : 0]?.id;
							}(n.snapPoint()), e);
						},
						close: () => M || I.close(),
						snapTo(e, t) {
							let n = G(h, e);
							n >= 0 && h[n].id !== I.target() && I.snapTo(h[n].id, t);
						},
						nudge: () => I.nudge(),
						snapPoints: () => h,
						target: () => N(I.target()),
						isInteractiveAt: (e) => function(e, t, n) {
							let r = G(e, n), i = G(e, t);
							return r >= 0 && i >= 0 && i <= r;
						}(h, e, n.modalAbove()),
						refresh() {
							Z(!1);
						},
						destroy() {
							M = !0, L.disconnect(), B?.cancel(), V.forEach((e) => e()), I.destroy(), O.destroy(), b?.(), y?.restore(), T.forEach((e) => e()), e.removeAttribute("data-driver"), sn.delete(e);
						}
					};
					return an;
				}(e, {
					host: t,
					snapPoints: () => r.snapPoints ?? ["content"],
					snapPoint: () => o,
					backdrop: r.backdrop,
					hostBackdrop: m,
					dismissible: r.dismissible,
					onDismissAttempt: r.onDismissAttempt,
					parent: () => d?.(),
					onSnap: (e) => o = e,
					onDismiss(e) {
						n.requestClose("swipe", e), requestAnimationFrame(() => {
							let e = o ?? h.snapPoints()[0]?.value;
							i.active() && e !== void 0 && h.snapTo(e, "imperative");
						});
					}
				});
				cn.set(i, () => h), r.onSheet?.(h);
				let g = a(e, "focusin", (e) => {
					let t = h.snapPoints().at(-1);
					t && h.snapPoints().length > 1 && e.target.matches("input, textarea") && h.snapTo(t.value, "imperative");
				}), _ = m ? getComputedStyle(e).getPropertyValue("--sheet-backdrop") : "transparent";
				return _ && t.style.setProperty("--sheet-backdrop", _), i.active() && h.open(n.opener() !== "initial"), {
					sheet: h,
					hide() {
						g(), cn.delete(i), h.destroy(), r.onSheet?.(void 0), t.style.removeProperty("--sheet-backdrop");
					}
				};
			}(e, o, t, r, n);
			return d = i.sheet, () => {
				i.hide(), d = void 0;
			};
		},
		onClose: () => d?.close()
	});
}
export { e as prepareVariables, t as presentSheet };
