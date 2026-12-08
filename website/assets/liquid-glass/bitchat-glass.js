var nw = Object.defineProperty;
var aw = (a, n, l) => n in a ? nw(a, n, { enumerable: !0, configurable: !0, writable: !0, value: l }) : a[n] = l;
var Jn = (a, n, l) => aw(a, typeof n != "symbol" ? n + "" : n, l);
var Od = { exports: {} }, Vs = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Wp;
function iw() {
  if (Wp) return Vs;
  Wp = 1;
  var a = Symbol.for("react.transitional.element"), n = Symbol.for("react.fragment");
  function l(s, u, f) {
    var d = null;
    if (f !== void 0 && (d = "" + f), u.key !== void 0 && (d = "" + u.key), "key" in u) {
      f = {};
      for (var h in u)
        h !== "key" && (f[h] = u[h]);
    } else f = u;
    return u = f.ref, {
      $$typeof: a,
      type: s,
      key: d,
      ref: u !== void 0 ? u : null,
      props: f
    };
  }
  return Vs.Fragment = n, Vs.jsx = l, Vs.jsxs = l, Vs;
}
var $p;
function lw() {
  return $p || ($p = 1, Od.exports = iw()), Od.exports;
}
var re = lw(), Dd = { exports: {} }, Rt = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Jp;
function rw() {
  if (Jp) return Rt;
  Jp = 1;
  var a = Symbol.for("react.transitional.element"), n = Symbol.for("react.portal"), l = Symbol.for("react.fragment"), s = Symbol.for("react.strict_mode"), u = Symbol.for("react.profiler"), f = Symbol.for("react.consumer"), d = Symbol.for("react.context"), h = Symbol.for("react.forward_ref"), m = Symbol.for("react.suspense"), g = Symbol.for("react.memo"), y = Symbol.for("react.lazy"), p = Symbol.for("react.activity"), b = Symbol.for("react.view_transition"), E = Symbol.iterator;
  function S(z) {
    return z === null || typeof z != "object" ? null : (z = E && z[E] || z["@@iterator"], typeof z == "function" ? z : null);
  }
  var T = {
    isMounted: function() {
      return !1;
    },
    enqueueForceUpdate: function() {
    },
    enqueueReplaceState: function() {
    },
    enqueueSetState: function() {
    }
  }, w = Object.assign, R = {};
  function C(z, W, k) {
    this.props = z, this.context = W, this.refs = R, this.updater = k || T;
  }
  C.prototype.isReactComponent = {}, C.prototype.setState = function(z, W) {
    if (typeof z != "object" && typeof z != "function" && z != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, z, W, "setState");
  }, C.prototype.forceUpdate = function(z) {
    this.updater.enqueueForceUpdate(this, z, "forceUpdate");
  };
  function O() {
  }
  O.prototype = C.prototype;
  function _(z, W, k) {
    this.props = z, this.context = W, this.refs = R, this.updater = k || T;
  }
  var B = _.prototype = new O();
  B.constructor = _, w(B, C.prototype), B.isPureReactComponent = !0;
  var G = Array.isArray;
  function P() {
  }
  var H = { H: null, A: null, T: null, S: null }, me = Object.prototype.hasOwnProperty;
  function Ee(z, W, k) {
    var we = k.ref;
    return {
      $$typeof: a,
      type: z,
      key: W,
      ref: we !== void 0 ? we : null,
      props: k
    };
  }
  function K(z, W) {
    return Ee(z.type, W, z.props);
  }
  function X(z) {
    return typeof z == "object" && z !== null && z.$$typeof === a;
  }
  function Y(z) {
    var W = { "=": "=0", ":": "=2" };
    return "$" + z.replace(/[=:]/g, function(k) {
      return W[k];
    });
  }
  var U = /\/+/g;
  function ae(z, W) {
    return typeof z == "object" && z !== null && z.key != null ? Y("" + z.key) : W.toString(36);
  }
  function L(z) {
    switch (z.status) {
      case "fulfilled":
        return z.value;
      case "rejected":
        throw z.reason;
      default:
        switch (typeof z.status == "string" ? z.then(P, P) : (z.status = "pending", z.then(
          function(W) {
            z.status === "pending" && (z.status = "fulfilled", z.value = W);
          },
          function(W) {
            z.status === "pending" && (z.status = "rejected", z.reason = W);
          }
        )), z.status) {
          case "fulfilled":
            return z.value;
          case "rejected":
            throw z.reason;
        }
    }
    throw z;
  }
  function I(z, W, k, we, ve) {
    var _e = typeof z;
    (_e === "undefined" || _e === "boolean") && (z = null);
    var Oe = !1;
    if (z === null) Oe = !0;
    else
      switch (_e) {
        case "bigint":
        case "string":
        case "number":
          Oe = !0;
          break;
        case "object":
          switch (z.$$typeof) {
            case a:
            case n:
              Oe = !0;
              break;
            case y:
              return Oe = z._init, I(
                Oe(z._payload),
                W,
                k,
                we,
                ve
              );
          }
      }
    if (Oe)
      return ve = ve(z), Oe = we === "" ? "." + ae(z, 0) : we, G(ve) ? (k = "", Oe != null && (k = Oe.replace(U, "$&/") + "/"), I(ve, W, k, "", function(Ze) {
        return Ze;
      })) : ve != null && (X(ve) && (ve = K(
        ve,
        k + (ve.key == null || z && z.key === ve.key ? "" : ("" + ve.key).replace(
          U,
          "$&/"
        ) + "/") + Oe
      )), W.push(ve)), 1;
    Oe = 0;
    var he = we === "" ? "." : we + ":";
    if (G(z))
      for (var Ce = 0; Ce < z.length; Ce++)
        we = z[Ce], _e = he + ae(we, Ce), Oe += I(
          we,
          W,
          k,
          _e,
          ve
        );
    else if (Ce = S(z), typeof Ce == "function")
      for (z = Ce.call(z), Ce = 0; !(we = z.next()).done; )
        we = we.value, _e = he + ae(we, Ce++), Oe += I(
          we,
          W,
          k,
          _e,
          ve
        );
    else if (_e === "object") {
      if (typeof z.then == "function")
        return I(
          L(z),
          W,
          k,
          we,
          ve
        );
      throw W = String(z), Error(
        "Objects are not valid as a React child (found: " + (W === "[object Object]" ? "object with keys {" + Object.keys(z).join(", ") + "}" : W) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return Oe;
  }
  function q(z, W, k) {
    if (z == null) return z;
    var we = [], ve = 0;
    return I(z, we, "", "", function(_e) {
      return W.call(k, _e, ve++);
    }), we;
  }
  function se(z) {
    if (z._status === -1) {
      var W = z._result, k = W();
      k.then(
        function(we) {
          (z._status === 0 || z._status === -1) && (z._status = 1, z._result = we, k.status === void 0 && (k.status = "fulfilled", k.value = we));
        },
        function(we) {
          (z._status === 0 || z._status === -1) && (z._status = 2, z._result = we, k.status === void 0 && (k.status = "rejected", k.reason = we));
        }
      ), z._status === -1 && (z._status = 0, z._result = k);
    }
    if (z._status === 1) return z._result.default;
    throw z._result;
  }
  var ue = typeof reportError == "function" ? reportError : function(z) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var W = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof z == "object" && z !== null && typeof z.message == "string" ? String(z.message) : String(z),
        error: z
      });
      if (!window.dispatchEvent(W)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", z);
      return;
    }
    console.error(z);
  };
  function Ge(z) {
    var W = H.T, k = {};
    k.types = W !== null ? W.types : null, H.T = k;
    try {
      var we = z(), ve = H.S;
      ve !== null && ve(k, we), typeof we == "object" && we !== null && typeof we.then == "function" && we.then(P, ue);
    } catch (_e) {
      ue(_e);
    } finally {
      W !== null && k.types !== null && (W.types = k.types), H.T = W;
    }
  }
  function Z(z) {
    var W = H.T;
    if (W !== null) {
      var k = W.types;
      k === null ? W.types = [z] : k.indexOf(z) === -1 && k.push(z);
    } else Ge(Z.bind(null, z));
  }
  var Ae = {
    map: q,
    forEach: function(z, W, k) {
      q(
        z,
        function() {
          W.apply(this, arguments);
        },
        k
      );
    },
    count: function(z) {
      var W = 0;
      return q(z, function() {
        W++;
      }), W;
    },
    toArray: function(z) {
      return q(z, function(W) {
        return W;
      }) || [];
    },
    only: function(z) {
      if (!X(z))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return z;
    }
  };
  return Rt.Activity = p, Rt.Children = Ae, Rt.Component = C, Rt.Fragment = l, Rt.Profiler = u, Rt.PureComponent = _, Rt.StrictMode = s, Rt.Suspense = m, Rt.ViewTransition = b, Rt.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = H, Rt.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(z) {
      return H.H.useMemoCache(z);
    }
  }, Rt.addTransitionType = Z, Rt.cache = function(z) {
    return function() {
      return z.apply(null, arguments);
    };
  }, Rt.cacheSignal = function() {
    return null;
  }, Rt.cloneElement = function(z, W, k) {
    if (z == null)
      throw Error(
        "The argument must be a React element, but you passed " + z + "."
      );
    var we = w({}, z.props), ve = z.key;
    if (W != null)
      for (_e in W.key !== void 0 && (ve = "" + W.key), W)
        !me.call(W, _e) || _e === "key" || _e === "__self" || _e === "__source" || _e === "ref" && W.ref === void 0 || (we[_e] = W[_e]);
    var _e = arguments.length - 2;
    if (_e === 1) we.children = k;
    else if (1 < _e) {
      for (var Oe = Array(_e), he = 0; he < _e; he++)
        Oe[he] = arguments[he + 2];
      we.children = Oe;
    }
    return Ee(z.type, ve, we);
  }, Rt.createContext = function(z) {
    return z = {
      $$typeof: d,
      _currentValue: z,
      _currentValue2: z,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, z.Provider = z, z.Consumer = {
      $$typeof: f,
      _context: z
    }, z;
  }, Rt.createElement = function(z, W, k) {
    var we, ve = {}, _e = null;
    if (W != null)
      for (we in W.key !== void 0 && (_e = "" + W.key), W)
        me.call(W, we) && we !== "key" && we !== "__self" && we !== "__source" && (ve[we] = W[we]);
    var Oe = arguments.length - 2;
    if (Oe === 1) ve.children = k;
    else if (1 < Oe) {
      for (var he = Array(Oe), Ce = 0; Ce < Oe; Ce++)
        he[Ce] = arguments[Ce + 2];
      ve.children = he;
    }
    if (z && z.defaultProps)
      for (we in Oe = z.defaultProps, Oe)
        ve[we] === void 0 && (ve[we] = Oe[we]);
    return Ee(z, _e, ve);
  }, Rt.createRef = function() {
    return { current: null };
  }, Rt.forwardRef = function(z) {
    return { $$typeof: h, render: z };
  }, Rt.isValidElement = X, Rt.lazy = function(z) {
    return {
      $$typeof: y,
      _payload: { _status: -1, _result: z },
      _init: se
    };
  }, Rt.memo = function(z, W) {
    return {
      $$typeof: g,
      type: z,
      compare: W === void 0 ? null : W
    };
  }, Rt.startTransition = Ge, Rt.unstable_useCacheRefresh = function() {
    return H.H.useCacheRefresh();
  }, Rt.use = function(z) {
    return H.H.use(z);
  }, Rt.useActionState = function(z, W, k) {
    return H.H.useActionState(z, W, k);
  }, Rt.useCallback = function(z, W) {
    return H.H.useCallback(z, W);
  }, Rt.useContext = function(z) {
    return H.H.useContext(z);
  }, Rt.useDebugValue = function() {
  }, Rt.useDeferredValue = function(z, W) {
    return H.H.useDeferredValue(z, W);
  }, Rt.useEffect = function(z, W) {
    return H.H.useEffect(z, W);
  }, Rt.useEffectEvent = function(z) {
    return H.H.useEffectEvent(z);
  }, Rt.useId = function() {
    return H.H.useId();
  }, Rt.useImperativeHandle = function(z, W, k) {
    return H.H.useImperativeHandle(z, W, k);
  }, Rt.useInsertionEffect = function(z, W) {
    return H.H.useInsertionEffect(z, W);
  }, Rt.useLayoutEffect = function(z, W) {
    return H.H.useLayoutEffect(z, W);
  }, Rt.useMemo = function(z, W) {
    return H.H.useMemo(z, W);
  }, Rt.useOptimistic = function(z, W) {
    return H.H.useOptimistic(z, W);
  }, Rt.useReducer = function(z, W, k) {
    return H.H.useReducer(z, W, k);
  }, Rt.useRef = function(z) {
    return H.H.useRef(z);
  }, Rt.useState = function(z) {
    return H.H.useState(z);
  }, Rt.useSyncExternalStore = function(z, W, k) {
    return H.H.useSyncExternalStore(
      z,
      W,
      k
    );
  }, Rt.useTransition = function() {
    return H.H.useTransition();
  }, Rt.version = "19.3.1", Rt;
}
var e1;
function zh() {
  return e1 || (e1 = 1, Dd.exports = rw()), Dd.exports;
}
var xe = zh(), Nd = { exports: {} }, xa = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var t1;
function sw() {
  if (t1) return xa;
  t1 = 1;
  var a = zh();
  function n(y) {
    var p = "https://react.dev/errors/" + y;
    if (1 < arguments.length) {
      p += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var b = 2; b < arguments.length; b++)
        p += "&args[]=" + encodeURIComponent(arguments[b]);
    }
    return "Minified React error #" + y + "; visit " + p + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function l() {
  }
  var s = {
    d: {
      f: l,
      r: function() {
        throw Error(n(522));
      },
      D: l,
      C: l,
      L: l,
      m: l,
      X: l,
      S: l,
      M: l
    },
    p: 0,
    findDOMNode: null
  }, u = Symbol.for("react.portal"), f = Symbol.for("react.recoverable"), d = Symbol.for("react.optimistic_key");
  function h(y, p, b) {
    var E = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: u,
      key: E == null ? null : E === d ? d : "" + E,
      children: y,
      containerInfo: p,
      implementation: b
    };
  }
  var m = a.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function g(y, p) {
    if (y === "font") return "";
    if (typeof p == "string")
      return p === "use-credentials" ? p : "";
  }
  return xa.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = s, xa.browser = function(y) {
    return { $$typeof: f, _reason: y };
  }, xa.createPortal = function(y, p) {
    var b = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!p || p.nodeType !== 1 && p.nodeType !== 9 && p.nodeType !== 11)
      throw Error(n(299));
    return h(y, p, null, b);
  }, xa.flushSync = function(y) {
    var p = m.T, b = s.p;
    try {
      if (m.T = null, s.p = 2, y) return y();
    } finally {
      m.T = p, s.p = b, s.d.f();
    }
  }, xa.preconnect = function(y, p) {
    typeof y == "string" && (p ? (p = p.crossOrigin, p = typeof p == "string" ? p === "use-credentials" ? p : "" : void 0) : p = null, s.d.C(y, p));
  }, xa.prefetchDNS = function(y) {
    typeof y == "string" && s.d.D(y);
  }, xa.preinit = function(y, p) {
    if (typeof y == "string" && p && typeof p.as == "string") {
      var b = p.as, E = g(b, p.crossOrigin), S = typeof p.integrity == "string" ? p.integrity : void 0, T = typeof p.fetchPriority == "string" ? p.fetchPriority : void 0;
      b === "style" ? s.d.S(
        y,
        typeof p.precedence == "string" ? p.precedence : void 0,
        {
          crossOrigin: E,
          integrity: S,
          fetchPriority: T
        }
      ) : b === "script" && s.d.X(y, {
        crossOrigin: E,
        integrity: S,
        fetchPriority: T,
        nonce: typeof p.nonce == "string" ? p.nonce : void 0
      });
    }
  }, xa.preinitModule = function(y, p) {
    if (typeof y == "string")
      if (typeof p == "object" && p !== null) {
        if (p.as == null || p.as === "script") {
          var b = g(
            p.as,
            p.crossOrigin
          );
          s.d.M(y, {
            crossOrigin: b,
            integrity: typeof p.integrity == "string" ? p.integrity : void 0,
            nonce: typeof p.nonce == "string" ? p.nonce : void 0,
            fetchPriority: typeof p.fetchPriority == "string" ? p.fetchPriority : void 0
          });
        }
      } else p == null && s.d.M(y);
  }, xa.preload = function(y, p) {
    if (typeof y == "string" && typeof p == "object" && p !== null && typeof p.as == "string") {
      var b = p.as, E = g(b, p.crossOrigin);
      s.d.L(y, b, {
        crossOrigin: E,
        integrity: typeof p.integrity == "string" ? p.integrity : void 0,
        nonce: typeof p.nonce == "string" ? p.nonce : void 0,
        type: typeof p.type == "string" ? p.type : void 0,
        fetchPriority: typeof p.fetchPriority == "string" ? p.fetchPriority : void 0,
        referrerPolicy: typeof p.referrerPolicy == "string" ? p.referrerPolicy : void 0,
        imageSrcSet: typeof p.imageSrcSet == "string" ? p.imageSrcSet : void 0,
        imageSizes: typeof p.imageSizes == "string" ? p.imageSizes : void 0,
        media: typeof p.media == "string" ? p.media : void 0
      });
    }
  }, xa.preloadModule = function(y, p) {
    if (typeof y == "string")
      if (p) {
        var b = g(p.as, p.crossOrigin);
        s.d.m(y, {
          as: typeof p.as == "string" && p.as !== "script" ? p.as : void 0,
          crossOrigin: b,
          integrity: typeof p.integrity == "string" ? p.integrity : void 0,
          nonce: typeof p.nonce == "string" ? p.nonce : void 0,
          fetchPriority: typeof p.fetchPriority == "string" ? p.fetchPriority : void 0
        });
      } else s.d.m(y);
  }, xa.requestFormReset = function(y) {
    s.d.r(y);
  }, xa.unstable_batchedUpdates = function(y, p) {
    return y(p);
  }, xa.useFormState = function(y, p, b) {
    return m.H.useFormState(y, p, b);
  }, xa.useFormStatus = function() {
    return m.H.useHostTransitionStatus();
  }, xa.version = "19.3.1", xa;
}
var n1;
function jv() {
  if (n1) return Nd.exports;
  n1 = 1;
  function a() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (n) {
        console.error(n);
      }
  }
  return a(), Nd.exports = sw(), Nd.exports;
}
var Xv = jv(), Bd = { exports: {} }, Ps = {}, kd = { exports: {} }, Ld = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var a1;
function ow() {
  return a1 || (a1 = 1, (function(a) {
    function n(L, I) {
      var q = L.length;
      L.push(I);
      e: for (; 0 < q; ) {
        var se = q - 1 >>> 1, ue = L[se];
        if (0 < u(ue, I))
          L[se] = I, L[q] = ue, q = se;
        else break e;
      }
    }
    function l(L) {
      return L.length === 0 ? null : L[0];
    }
    function s(L) {
      if (L.length === 0) return null;
      var I = L[0], q = L.pop();
      if (q !== I) {
        L[0] = q;
        e: for (var se = 0, ue = L.length, Ge = ue >>> 1; se < Ge; ) {
          var Z = 2 * (se + 1) - 1, Ae = L[Z], z = Z + 1, W = L[z];
          if (0 > u(Ae, q))
            z < ue && 0 > u(W, Ae) ? (L[se] = W, L[z] = q, se = z) : (L[se] = Ae, L[Z] = q, se = Z);
          else if (z < ue && 0 > u(W, q))
            L[se] = W, L[z] = q, se = z;
          else break e;
        }
      }
      return I;
    }
    function u(L, I) {
      var q = L.sortIndex - I.sortIndex;
      return q !== 0 ? q : L.id - I.id;
    }
    if (a.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
      var f = performance;
      a.unstable_now = function() {
        return f.now();
      };
    } else {
      var d = Date, h = d.now();
      a.unstable_now = function() {
        return d.now() - h;
      };
    }
    var m = [], g = [], y = 1, p = null, b = 3, E = !1, S = !1, T = !1, w = !1, R = typeof setTimeout == "function" ? setTimeout : null, C = typeof clearTimeout == "function" ? clearTimeout : null, O = typeof setImmediate < "u" ? setImmediate : null;
    function _(L) {
      for (var I = l(g); I !== null; ) {
        if (I.callback === null) s(g);
        else if (I.startTime <= L)
          s(g), I.sortIndex = I.expirationTime, n(m, I);
        else break;
        I = l(g);
      }
    }
    function B(L) {
      if (T = !1, _(L), !S)
        if (l(m) !== null)
          S = !0, G || (G = !0, X());
        else {
          var I = l(g);
          I !== null && ae(B, I.startTime - L);
        }
    }
    var G = !1, P = -1, H = 5, me = -1;
    function Ee() {
      return w ? !0 : !(a.unstable_now() - me < H);
    }
    function K() {
      if (w = !1, G) {
        var L = a.unstable_now();
        me = L;
        var I = !0;
        try {
          e: {
            S = !1, T && (T = !1, C(P), P = -1), E = !0;
            var q = b;
            try {
              t: {
                for (_(L), p = l(m); p !== null && !(p.expirationTime > L && Ee()); ) {
                  var se = p.callback;
                  if (typeof se == "function") {
                    p.callback = null, b = p.priorityLevel;
                    var ue = se(
                      p.expirationTime <= L
                    );
                    if (L = a.unstable_now(), typeof ue == "function") {
                      p.callback = ue, _(L), I = !0;
                      break t;
                    }
                    p === l(m) && s(m), _(L);
                  } else s(m);
                  p = l(m);
                }
                if (p !== null) I = !0;
                else {
                  var Ge = l(g);
                  Ge !== null && ae(
                    B,
                    Ge.startTime - L
                  ), I = !1;
                }
              }
              break e;
            } finally {
              p = null, b = q, E = !1;
            }
            I = void 0;
          }
        } finally {
          I ? X() : G = !1;
        }
      }
    }
    var X;
    if (typeof O == "function")
      X = function() {
        O(K);
      };
    else if (typeof MessageChannel < "u") {
      var Y = new MessageChannel(), U = Y.port2;
      Y.port1.onmessage = K, X = function() {
        U.postMessage(null);
      };
    } else
      X = function() {
        R(K, 0);
      };
    function ae(L, I) {
      P = R(function() {
        L(a.unstable_now());
      }, I);
    }
    a.unstable_IdlePriority = 5, a.unstable_ImmediatePriority = 1, a.unstable_LowPriority = 4, a.unstable_NormalPriority = 3, a.unstable_Profiling = null, a.unstable_UserBlockingPriority = 2, a.unstable_cancelCallback = function(L) {
      L.callback = null;
    }, a.unstable_forceFrameRate = function(L) {
      0 > L || 125 < L ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : H = 0 < L ? Math.floor(1e3 / L) : 5;
    }, a.unstable_getCurrentPriorityLevel = function() {
      return b;
    }, a.unstable_next = function(L) {
      switch (b) {
        case 1:
        case 2:
        case 3:
          var I = 3;
          break;
        default:
          I = b;
      }
      var q = b;
      b = I;
      try {
        return L();
      } finally {
        b = q;
      }
    }, a.unstable_requestPaint = function() {
      w = !0;
    }, a.unstable_runWithPriority = function(L, I) {
      switch (L) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          L = 3;
      }
      var q = b;
      b = L;
      try {
        return I();
      } finally {
        b = q;
      }
    }, a.unstable_scheduleCallback = function(L, I, q) {
      var se = a.unstable_now();
      switch (typeof q == "object" && q !== null ? (q = q.delay, q = typeof q == "number" && 0 < q ? se + q : se) : q = se, L) {
        case 1:
          var ue = -1;
          break;
        case 2:
          ue = 250;
          break;
        case 5:
          ue = 1073741823;
          break;
        case 4:
          ue = 1e4;
          break;
        default:
          ue = 5e3;
      }
      return ue = q + ue, L = {
        id: y++,
        callback: I,
        priorityLevel: L,
        startTime: q,
        expirationTime: ue,
        sortIndex: -1
      }, q > se ? (L.sortIndex = q, n(g, L), l(m) === null && L === l(g) && (T ? (C(P), P = -1) : T = !0, ae(B, q - se))) : (L.sortIndex = ue, n(m, L), S || E || (S = !0, G || (G = !0, X()))), L;
    }, a.unstable_shouldYield = Ee, a.unstable_wrapCallback = function(L) {
      var I = b;
      return function() {
        var q = b;
        b = I;
        try {
          return L.apply(this, arguments);
        } finally {
          b = q;
        }
      };
    };
  })(Ld)), Ld;
}
var i1;
function uw() {
  return i1 || (i1 = 1, kd.exports = ow()), kd.exports;
}
/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var l1;
function cw() {
  if (l1) return Ps;
  l1 = 1;
  var a = uw(), n = zh(), l = jv();
  function s(e) {
    var t = "https://react.dev/errors/" + e;
    if (1 < arguments.length) {
      t += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var i = 2; i < arguments.length; i++)
        t += "&args[]=" + encodeURIComponent(arguments[i]);
    }
    return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function u(e) {
    return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
  }
  function f(e) {
    for (var t = e, i = t; i && !i.alternate; )
      t = i, (t.flags & 4098) !== 0 && (e = t.return), i = t.return;
    for (; t.return; ) t = t.return;
    return t.tag === 3 ? e : null;
  }
  function d(e) {
    if (e.tag === 13) {
      var t = e.memoizedState;
      if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function h(e) {
    if (e.tag === 31) {
      var t = e.memoizedState;
      if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function m(e) {
    if (f(e) !== e)
      throw Error(s(188));
  }
  function g(e) {
    var t = e.alternate;
    if (!t) {
      if (t = f(e), t === null) throw Error(s(188));
      return t !== e ? null : e;
    }
    for (var i = e, r = t; ; ) {
      var o = i.return;
      if (o === null) break;
      var c = o.alternate;
      if (c === null) {
        if (r = o.return, r !== null) {
          i = r;
          continue;
        }
        break;
      }
      if (o.child === c.child) {
        for (c = o.child; c; ) {
          if (c === i) return m(o), e;
          if (c === r) return m(o), t;
          c = c.sibling;
        }
        throw Error(s(188));
      }
      if (i.return !== r.return) i = o, r = c;
      else {
        for (var v = !1, x = o.child; x; ) {
          if (x === i) {
            v = !0, i = o, r = c;
            break;
          }
          if (x === r) {
            v = !0, r = o, i = c;
            break;
          }
          x = x.sibling;
        }
        if (!v) {
          for (x = c.child; x; ) {
            if (x === i) {
              v = !0, i = c, r = o;
              break;
            }
            if (x === r) {
              v = !0, r = c, i = o;
              break;
            }
            x = x.sibling;
          }
          if (!v) throw Error(s(189));
        }
      }
      if (i.alternate !== r) throw Error(s(190));
    }
    if (i.tag !== 3) throw Error(s(188));
    return i.stateNode.current === i ? e : t;
  }
  function y(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e;
    for (e = e.child; e !== null; ) {
      if (t = y(e), t !== null) return t;
      e = e.sibling;
    }
    return null;
  }
  function p(e, t, i, r, o, c) {
    for (; e !== null; ) {
      if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && i(e, r, o, c) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && p(
        e.child,
        t,
        i,
        r,
        o,
        c
      ))
        return !0;
      e = e.sibling;
    }
    return !1;
  }
  function b(e) {
    for (e = e.return; e !== null; ) {
      if (e.tag === 3 || e.tag === 5 || e.tag === 27) return e;
      e = e.return;
    }
    return null;
  }
  function E(e) {
    var t = !1;
    for (e = e.return; e !== null && (e.tag === 4 && (t = !0), !(e.tag === 3 || e.tag === 5 || e.tag === 27)); )
      e = e.return;
    return t;
  }
  function S(e) {
    var t = [null, null], i = b(e);
    return i === null || T(
      t,
      e,
      i.child,
      { foundSelf: !1 }
    ), t;
  }
  function T(e, t, i, r) {
    for (; i !== null; ) {
      if (i === t) r.foundSelf = !0;
      else if (i.tag === 5 || i.tag === 27 || i.tag === 6) {
        if (r.foundSelf) return e[1] = i, !0;
        e[0] = i;
      } else if ((i.tag !== 22 || i.memoizedState === null) && T(
        e,
        t,
        i.child,
        r
      ))
        return !0;
      i = i.sibling;
    }
    return !1;
  }
  function w(e) {
    switch (e.tag) {
      case 5:
      case 27:
      case 6:
        return e.stateNode;
      case 3:
        return e.stateNode.containerInfo;
      default:
        throw Error(s(559));
    }
  }
  var R = null, C = null;
  function O(e, t, i) {
    return e === i ? !0 : e === t ? (R = e, !0) : !1;
  }
  function _(e, t, i) {
    return e === i ? (C = e, !1) : e === t ? (C !== null && (R = e), !0) : !1;
  }
  function B(e) {
    if (e === null) return null;
    do
      e = e === null ? null : e.return;
    while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
    return e || null;
  }
  function G(e, t, i) {
    for (var r = 0, o = e; o; o = i(o)) r++;
    o = 0;
    for (var c = t; c; c = i(c)) o++;
    for (; 0 < r - o; ) e = i(e), r--;
    for (; 0 < o - r; ) t = i(t), o--;
    for (; r--; ) {
      if (e === t || t !== null && e === t.alternate)
        return e;
      e = i(e), t = i(t);
    }
    return null;
  }
  var P = Object.assign, H = Symbol.for("react.element"), me = Symbol.for("react.transitional.element"), Ee = Symbol.for("react.portal"), K = Symbol.for("react.fragment"), X = Symbol.for("react.strict_mode"), Y = Symbol.for("react.profiler"), U = Symbol.for("react.consumer"), ae = Symbol.for("react.context"), L = Symbol.for("react.forward_ref"), I = Symbol.for("react.suspense"), q = Symbol.for("react.suspense_list"), se = Symbol.for("react.memo"), ue = Symbol.for("react.lazy"), Ge = Symbol.for("react.activity"), Z = Symbol.for("react.legacy_hidden"), Ae = Symbol.for("react.memo_cache_sentinel"), z = Symbol.for("react.view_transition"), W = Symbol.for("react.recoverable"), k = Symbol.iterator;
  function we(e) {
    return e === null || typeof e != "object" ? null : (e = k && e[k] || e["@@iterator"], typeof e == "function" ? e : null);
  }
  var ve = Symbol.for("react.client.reference");
  function _e(e) {
    if (e == null) return null;
    if (typeof e == "function")
      return e.$$typeof === ve ? null : e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case K:
        return "Fragment";
      case Y:
        return "Profiler";
      case X:
        return "StrictMode";
      case I:
        return "Suspense";
      case q:
        return "SuspenseList";
      case Ge:
        return "Activity";
      case z:
        return "ViewTransition";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case Ee:
          return "Portal";
        case ae:
          return e.displayName || "Context";
        case U:
          return (e._context.displayName || "Context") + ".Consumer";
        case L:
          var t = e.render;
          return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
        case se:
          return t = e.displayName || null, t !== null ? t : _e(e.type) || "Memo";
        case ue:
          t = e._payload, e = e._init;
          try {
            return _e(e(t));
          } catch {
          }
      }
    return null;
  }
  var Oe = Array.isArray, he = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, Ce = l.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, Ze = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, ce = [], _t = -1;
  function Et(e) {
    return { current: e };
  }
  function At(e) {
    0 > _t || (e.current = ce[_t], ce[_t] = null, _t--);
  }
  function je(e, t) {
    _t++, ce[_t] = e.current, e.current = t;
  }
  var et = Et(null), dt = Et(null), fe = Et(null), He = Et(null);
  function Le(e, t) {
    switch (je(fe, t), je(dt, e), je(et, null), t.nodeType) {
      case 9:
      case 11:
        e = (e = t.documentElement) && (e = e.namespaceURI) ? rp(e) : 0;
        break;
      default:
        if (e = t.tagName, t = t.namespaceURI)
          t = rp(t), e = sp(t, e);
        else
          switch (e) {
            case "svg":
              e = 1;
              break;
            case "math":
              e = 2;
              break;
            default:
              e = 0;
          }
    }
    At(et), je(et, e);
  }
  function qe() {
    At(et), At(dt), At(fe);
  }
  function tt(e) {
    var t = e.memoizedState;
    t !== null && (jr._currentValue = t.memoizedState, je(He, e)), t = et.current;
    var i = sp(t, e.type);
    t !== i && (je(dt, e), je(et, i));
  }
  function it(e) {
    dt.current === e && (At(et), At(dt)), He.current === e && (At(He), jr._currentValue = Ze);
  }
  var ht, gt;
  function mt(e) {
    if (ht === void 0)
      try {
        throw Error();
      } catch (i) {
        var t = i.stack.trim().match(/\n( *(at )?)/);
        ht = t && t[1] || "", gt = -1 < i.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < i.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + ht + e + gt;
  }
  var zt = !1;
  function qt(e, t) {
    if (!e || zt) return "";
    zt = !0;
    var i = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var r = {
        DetermineComponentFrameRoot: function() {
          try {
            if (t) {
              var pe = function() {
                throw Error();
              };
              if (Object.defineProperty(pe.prototype, "props", {
                set: function() {
                  throw Error();
                }
              }), typeof Reflect == "object" && Reflect.construct) {
                try {
                  Reflect.construct(pe, []);
                } catch (ke) {
                  var j = ke;
                }
                Reflect.construct(e, [], pe);
              } else {
                try {
                  pe.call();
                } catch (ke) {
                  j = ke;
                }
                pe = !1;
                try {
                  var ne = Object.getOwnPropertyDescriptor(
                    e.prototype,
                    "props"
                  );
                  Object.defineProperty(e.prototype, "props", {
                    configurable: !0,
                    set: function() {
                      throw Error();
                    }
                  }), pe = !0, new e();
                } finally {
                  pe && (ne !== void 0 ? Object.defineProperty(e.prototype, "props", ne) : delete e.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (ke) {
                j = ke;
              }
              (pe = e()) && typeof pe.catch == "function" && pe.catch(function() {
              });
            }
          } catch (ke) {
            if (ke && j && typeof ke.stack == "string")
              return [ke.stack, j.stack];
          }
          return [null, null];
        }
      };
      r.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var o = Object.getOwnPropertyDescriptor(
        r.DetermineComponentFrameRoot,
        "name"
      );
      o && o.configurable && Object.defineProperty(
        r.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
      var c = r.DetermineComponentFrameRoot(), v = c[0], x = c[1];
      if (v && x) {
        var D = v.split(`
`), Q = x.split(`
`);
        for (o = r = 0; r < D.length && !D[r].includes("DetermineComponentFrameRoot"); )
          r++;
        for (; o < Q.length && !Q[o].includes(
          "DetermineComponentFrameRoot"
        ); )
          o++;
        if (r === D.length || o === Q.length)
          for (r = D.length - 1, o = Q.length - 1; 1 <= r && 0 <= o && D[r] !== Q[o]; )
            o--;
        for (; 1 <= r && 0 <= o; r--, o--)
          if (D[r] !== Q[o]) {
            if (r !== 1 || o !== 1)
              do
                if (r--, o--, 0 > o || D[r] !== Q[o]) {
                  var ie = `
` + D[r].replace(" at new ", " at ");
                  return e.displayName && ie.includes("<anonymous>") && (ie = ie.replace("<anonymous>", e.displayName)), ie;
                }
              while (1 <= r && 0 <= o);
            break;
          }
      }
    } finally {
      zt = !1, Error.prepareStackTrace = i;
    }
    return (i = e ? e.displayName || e.name : "") ? mt(i) : "";
  }
  function mn(e, t) {
    switch (e.tag) {
      case 26:
      case 27:
      case 5:
        return mt(e.type);
      case 16:
        return mt("Lazy");
      case 13:
        return e.child !== t && t !== null ? mt("Suspense Fallback") : mt("Suspense");
      case 19:
        return mt("SuspenseList");
      case 0:
      case 15:
        return qt(e.type, !1);
      case 11:
        return qt(e.type.render, !1);
      case 1:
        return qt(e.type, !0);
      case 31:
        return mt("Activity");
      case 30:
        return mt("ViewTransition");
      default:
        return "";
    }
  }
  function Zt(e) {
    try {
      var t = "", i = null;
      do
        t += mn(e, i), i = e, e = e.return;
      while (e);
      return t;
    } catch (r) {
      return `
Error generating stack: ` + r.message + `
` + r.stack;
    }
  }
  var Gt = Object.prototype.hasOwnProperty, gn = a.unstable_scheduleCallback, pn = a.unstable_cancelCallback, $t = a.unstable_shouldYield, de = a.unstable_requestPaint, Xe = a.unstable_now, Ye = a.unstable_getCurrentPriorityLevel, St = a.unstable_ImmediatePriority, Ot = a.unstable_UserBlockingPriority, nt = a.unstable_NormalPriority, Ve = a.unstable_LowPriority, oe = a.unstable_IdlePriority, be = a.log, Qe = a.unstable_setDisableYieldValue, vt = null, Mt = null;
  function kt(e) {
    if (typeof be == "function" && Qe(e), Mt && typeof Mt.setStrictMode == "function")
      try {
        Mt.setStrictMode(vt, e);
      } catch {
      }
  }
  var De = Math.clz32 ? Math.clz32 : Wt, Kt = Math.log, Xt = Math.LN2;
  function Wt(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (Kt(e) / Xt | 0) | 0;
  }
  var Ct = 256, Jt = 262144, yt = 4194304;
  function $e(e) {
    var t = e & 42;
    if (t !== 0) return t;
    switch (e & -e) {
      case 1:
        return 1;
      case 2:
        return 2;
      case 4:
        return 4;
      case 8:
        return 8;
      case 16:
        return 16;
      case 32:
        return 32;
      case 64:
        return 64;
      case 128:
        return 128;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
        return e & -e;
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return e & 3932160;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return e & 62914560;
      case 67108864:
        return 67108864;
      case 134217728:
        return 134217728;
      case 268435456:
        return 268435456;
      case 536870912:
        return 536870912;
      case 1073741824:
        return 0;
      default:
        return e;
    }
  }
  function an(e, t, i) {
    var r = e.pendingLanes;
    if (r === 0) return 0;
    var o = 0, c = e.suspendedLanes, v = e.pingedLanes;
    e = e.warmLanes;
    var x = r & 134217727;
    return x !== 0 ? (r = x & ~c, r !== 0 ? o = $e(r) : (v &= x, v !== 0 ? o = $e(v) : i || (i = x & ~e, i !== 0 && (o = $e(i))))) : (x = r & ~c, x !== 0 ? o = $e(x) : v !== 0 ? o = $e(v) : i || (i = r & ~e, i !== 0 && (o = $e(i)))), o === 0 ? 0 : t !== 0 && t !== o && (t & c) === 0 && (c = o & -o, i = t & -t, c >= i || c === 32 && (i & 4194048) !== 0) ? t : o;
  }
  function vn(e, t) {
    return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
  }
  function Zn(e, t) {
    (t & 8) !== 0 && (t |= t & 32);
    var i = e.entangledLanes;
    if (i !== 0)
      for (e = e.entanglements, i &= t; 0 < i; ) {
        var r = 31 - De(i), o = 1 << r;
        t |= e[r], i &= ~o;
      }
    return t;
  }
  function ea(e, t) {
    switch (e) {
      case 1:
      case 2:
      case 4:
      case 8:
      case 64:
        return t + 250;
      case 16:
      case 32:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return t + 5e3;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return -1;
      case 67108864:
      case 134217728:
      case 268435456:
      case 536870912:
      case 1073741824:
        return -1;
      default:
        return -1;
    }
  }
  function wa() {
    var e = yt;
    return yt <<= 1, (yt & 62914560) === 0 && (yt = 4194304), e;
  }
  function st(e) {
    for (var t = [], i = 0; 31 > i; i++) t.push(e);
    return t;
  }
  function Ne(e, t) {
    e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
  }
  function ct(e, t, i, r, o, c) {
    var v = e.pendingLanes;
    e.pendingLanes = i, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= i, e.entangledLanes &= i, e.errorRecoveryDisabledLanes &= i, e.shellSuspendCounter = 0;
    var x = e.entanglements, D = e.expirationTimes, Q = e.hiddenUpdates;
    for (i = v & ~i; 0 < i; ) {
      var ie = 31 - De(i), pe = 1 << ie;
      x[ie] = 0, D[ie] = -1;
      var j = Q[ie];
      if (j !== null)
        for (Q[ie] = null, ie = 0; ie < j.length; ie++) {
          var ne = j[ie];
          ne !== null && (ne.lane &= -536870913);
        }
      i &= ~pe;
    }
    r !== 0 && ut(e, r, 0), c !== 0 && o === 0 && e.tag !== 0 && (e.suspendedLanes |= c & ~(v & ~t));
  }
  function ut(e, t, i) {
    e.pendingLanes |= t, e.suspendedLanes &= ~t;
    var r = 31 - De(t);
    e.entangledLanes |= t, e.entanglements[r] = e.entanglements[r] | 1073741824 | i & 261930;
  }
  function lt(e, t) {
    var i = e.entangledLanes |= t;
    for (e = e.entanglements; i; ) {
      var r = 31 - De(i), o = 1 << r;
      o & t | e[r] & t && (e[r] |= t), i &= ~o;
    }
  }
  function Kn(e, t) {
    var i = t & -t;
    return i = (i & 42) !== 0 ? 1 : Ea(i), (i & (e.suspendedLanes | t)) !== 0 ? 0 : i;
  }
  function Ea(e) {
    switch (e) {
      case 2:
        e = 1;
        break;
      case 8:
        e = 4;
        break;
      case 32:
        e = 16;
        break;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        e = 128;
        break;
      case 268435456:
        e = 134217728;
        break;
      default:
        e = 0;
    }
    return e;
  }
  function pt(e) {
    return e &= -e, 2 < e ? 8 < e ? (e & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function la() {
    var e = Ce.p;
    return e !== 0 ? e : (e = window.event, e === void 0 ? 32 : Yp(e.type));
  }
  function ma(e, t) {
    var i = Ce.p;
    try {
      return Ce.p = e, t();
    } finally {
      Ce.p = i;
    }
  }
  var On = Math.random().toString(36).slice(2), M = "__reactFiber$" + On, A = "__reactProps$" + On, J = "__reactContainer$" + On, ee = "__reactEvents$" + On, N = "__reactListeners$" + On, te = "__reactHandles$" + On, le = "__reactResources$" + On, ye = "__reactMarker$" + On, Me = "__reactLoad$" + On;
  function Te(e) {
    delete e[M], delete e[A], delete e[N], delete e[te];
  }
  function Re(e) {
    var t;
    if (t = e[M]) return t;
    for (var i = e.parentNode; i; ) {
      if (t = i[J] || i[M]) {
        if (i = t.alternate, t.child !== null || i !== null && i.child !== null)
          for (e = Mp(e); e !== null; ) {
            if (i = e[M]) return i;
            e = Mp(e);
          }
        return t;
      }
      e = i, i = e.parentNode;
    }
    return null;
  }
  function ze(e) {
    if (e = e[M] || e[J]) {
      var t = e.tag;
      if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3)
        return e;
    }
    return null;
  }
  function Ue(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
    throw Error(s(33));
  }
  function Ke(e) {
    var t = e[le];
    return t || (t = e[le] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
  }
  function at(e) {
    e[ye] = !0;
  }
  function Yt(e) {
    e[Me] = void 0;
  }
  var Se = /* @__PURE__ */ new Set(), fn = {};
  function sn(e, t) {
    en(e, t), en(e + "Capture", t);
  }
  function en(e, t) {
    for (fn[e] = t, e = 0; e < t.length; e++)
      Se.add(t[e]);
  }
  var Dt = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), Gn = {}, Wn = {};
  function bt(e) {
    return Gt.call(Wn, e) ? !0 : Gt.call(Gn, e) ? !1 : Dt.test(e) ? Wn[e] = !0 : (Gn[e] = !0, !1);
  }
  var Tt = !1;
  function tn() {
    var e = Tt;
    return Tt = !1, e;
  }
  function yn(e, t, i) {
    if (bt(t))
      if (i === null) e.removeAttribute(t);
      else {
        switch (typeof i) {
          case "undefined":
          case "function":
          case "symbol":
            e.removeAttribute(t);
            return;
          case "boolean":
            var r = t.toLowerCase().slice(0, 5);
            if (r !== "data-" && r !== "aria-") {
              e.removeAttribute(t);
              return;
            }
        }
        e.setAttribute(t, i);
      }
  }
  function xn(e, t, i) {
    if (i === null) e.removeAttribute(t);
    else {
      switch (typeof i) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(t);
          return;
      }
      e.setAttribute(t, i);
    }
  }
  function Dn(e, t, i, r) {
    if (r === null) e.removeAttribute(i);
    else {
      switch (typeof r) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(i);
          return;
      }
      e.setAttributeNS(t, i, r);
    }
  }
  function ln(e) {
    switch (typeof e) {
      case "bigint":
      case "boolean":
      case "number":
      case "string":
      case "undefined":
        return e;
      case "object":
        return e;
      default:
        return "";
    }
  }
  function Ln(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function jt(e, t, i) {
    var r = Object.getOwnPropertyDescriptor(
      e.constructor.prototype,
      t
    );
    if (!e.hasOwnProperty(t) && typeof r < "u" && typeof r.get == "function" && typeof r.set == "function") {
      var o = r.get, c = r.set;
      return Object.defineProperty(e, t, {
        configurable: !0,
        get: function() {
          return o.call(this);
        },
        set: function(v) {
          i = "" + v, c.call(this, v);
        }
      }), Object.defineProperty(e, t, {
        enumerable: r.enumerable
      }), {
        getValue: function() {
          return i;
        },
        setValue: function(v) {
          i = "" + v;
        },
        stopTracking: function() {
          e._valueTracker = null, delete e[t];
        }
      };
    }
  }
  function ft(e) {
    if (!e._valueTracker) {
      var t = Ln(e) ? "checked" : "value";
      e._valueTracker = jt(
        e,
        t,
        "" + e[t]
      );
    }
  }
  function rt(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var i = t.getValue(), r = "";
    return e && (r = Ln(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== i ? (t.setValue(e), !0) : !1;
  }
  var wt = /[\n"\\]/g;
  function Lt(e) {
    return e.replace(
      wt,
      function(t) {
        return "\\" + t.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function dn(e, t, i, r, o, c, v, x) {
    e.name = "", v != null && typeof v != "function" && typeof v != "symbol" && typeof v != "boolean" ? e.type = v : e.removeAttribute("type"), t != null ? v === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + ln(t)) : e.value !== "" + ln(t) && (e.value = "" + ln(t)) : v !== "submit" && v !== "reset" || e.removeAttribute("value"), t != null ? v === "number" && e.value == t ? Tn(e, ln(e.value)) : Tn(e, ln(t)) : i != null ? Tn(e, ln(i)) : r != null && e.removeAttribute("value"), o == null && c != null && (e.defaultChecked = !!c), o != null && (e.checked = o && typeof o != "function" && typeof o != "symbol"), x != null && typeof x != "function" && typeof x != "symbol" && typeof x != "boolean" ? e.name = "" + ln(x) : e.removeAttribute("name");
  }
  function jn(e, t, i, r, o, c, v, x) {
    if (c != null && typeof c != "function" && typeof c != "symbol" && typeof c != "boolean" && (e.type = c), t != null || i != null) {
      if (!(c !== "submit" && c !== "reset" || t != null)) {
        ft(e);
        return;
      }
      i = i != null ? "" + ln(i) : "", t = t != null ? "" + ln(t) : i, x || t === e.value || (e.value = t), e.defaultValue = t;
    }
    r = r ?? o, r = typeof r != "function" && typeof r != "symbol" && !!r, e.checked = x ? e.checked : !!r, e.defaultChecked = !!r, v != null && typeof v != "function" && typeof v != "symbol" && typeof v != "boolean" && (e.name = v), ft(e);
  }
  function Tn(e, t) {
    e.defaultValue !== "" + t && (e.defaultValue = "" + t);
  }
  function wn(e, t, i, r) {
    if (e = e.options, t) {
      t = {};
      for (var o = 0; o < i.length; o++)
        t["$" + i[o]] = !0;
      for (i = 0; i < e.length; i++)
        o = t.hasOwnProperty("$" + e[i].value), e[i].selected !== o && (e[i].selected = o), o && r && (e[i].defaultSelected = !0);
    } else {
      for (i = "" + ln(i), t = null, o = 0; o < e.length; o++) {
        if (e[o].value === i) {
          e[o].selected = !0, r && (e[o].defaultSelected = !0);
          return;
        }
        t !== null || e[o].disabled || (t = e[o]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function Xn(e, t, i) {
    if (t != null && (t = "" + ln(t), t !== e.value && (e.value = t), i == null)) {
      e.defaultValue !== t && (e.defaultValue = t);
      return;
    }
    e.defaultValue = i != null ? "" + ln(i) : "";
  }
  function Nn(e, t, i, r) {
    if (t == null) {
      if (r != null) {
        if (i != null) throw Error(s(92));
        if (Oe(r)) {
          if (1 < r.length) throw Error(s(93));
          r = r[0];
        }
        i = r;
      }
      i == null && (i = ""), t = i;
    }
    i = ln(t), e.defaultValue = i, r = e.textContent, r === i && r !== "" && r !== null && (e.value = r), ft(e);
  }
  function Ia(e, t) {
    if (t) {
      var i = e.firstChild;
      if (i && i === e.lastChild && i.nodeType === 3) {
        i.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var rn = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function on(e, t, i) {
    var r = t.indexOf("--") === 0;
    i == null || typeof i == "boolean" || i === "" ? r ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : r ? e.setProperty(t, i) : typeof i != "number" || i === 0 || rn.has(t) ? t === "float" ? e.cssFloat = i : e[t] = ("" + i).trim() : e[t] = i + "px";
  }
  function Aa(e, t, i) {
    if (t != null && typeof t != "object")
      throw Error(s(62));
    if (e = e.style, i != null) {
      for (var r in i)
        !i.hasOwnProperty(r) || t != null && t.hasOwnProperty(r) || (r.indexOf("--") === 0 ? e.setProperty(r, "") : r === "float" ? e.cssFloat = "" : e[r] = "", Tt = !0);
      for (var o in t)
        r = t[o], t.hasOwnProperty(o) && i[o] !== r && (on(e, o, r), Tt = !0);
    } else
      for (var c in t)
        t.hasOwnProperty(c) && on(e, c, t[c]);
  }
  function Qa(e) {
    if (e.indexOf("-") === -1) return !1;
    switch (e) {
      case "annotation-xml":
      case "color-profile":
      case "font-face":
      case "font-face-src":
      case "font-face-uri":
      case "font-face-format":
      case "font-face-name":
      case "missing-glyph":
        return !1;
      default:
        return !0;
    }
  }
  var Ra = /* @__PURE__ */ new Map([
    ["acceptCharset", "accept-charset"],
    ["htmlFor", "for"],
    ["httpEquiv", "http-equiv"],
    ["crossOrigin", "crossorigin"],
    ["accentHeight", "accent-height"],
    ["alignmentBaseline", "alignment-baseline"],
    ["arabicForm", "arabic-form"],
    ["baselineShift", "baseline-shift"],
    ["capHeight", "cap-height"],
    ["clipPath", "clip-path"],
    ["clipRule", "clip-rule"],
    ["colorInterpolation", "color-interpolation"],
    ["colorInterpolationFilters", "color-interpolation-filters"],
    ["colorProfile", "color-profile"],
    ["colorRendering", "color-rendering"],
    ["dominantBaseline", "dominant-baseline"],
    ["enableBackground", "enable-background"],
    ["fillOpacity", "fill-opacity"],
    ["fillRule", "fill-rule"],
    ["floodColor", "flood-color"],
    ["floodOpacity", "flood-opacity"],
    ["fontFamily", "font-family"],
    ["fontSize", "font-size"],
    ["fontSizeAdjust", "font-size-adjust"],
    ["fontStretch", "font-stretch"],
    ["fontStyle", "font-style"],
    ["fontVariant", "font-variant"],
    ["fontWeight", "font-weight"],
    ["glyphName", "glyph-name"],
    ["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
    ["glyphOrientationVertical", "glyph-orientation-vertical"],
    ["horizAdvX", "horiz-adv-x"],
    ["horizOriginX", "horiz-origin-x"],
    ["imageRendering", "image-rendering"],
    ["letterSpacing", "letter-spacing"],
    ["lightingColor", "lighting-color"],
    ["markerEnd", "marker-end"],
    ["markerMid", "marker-mid"],
    ["markerStart", "marker-start"],
    ["maskType", "mask-type"],
    ["overlinePosition", "overline-position"],
    ["overlineThickness", "overline-thickness"],
    ["paintOrder", "paint-order"],
    ["panose-1", "panose-1"],
    ["pointerEvents", "pointer-events"],
    ["renderingIntent", "rendering-intent"],
    ["shapeRendering", "shape-rendering"],
    ["stopColor", "stop-color"],
    ["stopOpacity", "stop-opacity"],
    ["strikethroughPosition", "strikethrough-position"],
    ["strikethroughThickness", "strikethrough-thickness"],
    ["strokeDasharray", "stroke-dasharray"],
    ["strokeDashoffset", "stroke-dashoffset"],
    ["strokeLinecap", "stroke-linecap"],
    ["strokeLinejoin", "stroke-linejoin"],
    ["strokeMiterlimit", "stroke-miterlimit"],
    ["strokeOpacity", "stroke-opacity"],
    ["strokeWidth", "stroke-width"],
    ["textAnchor", "text-anchor"],
    ["textDecoration", "text-decoration"],
    ["textRendering", "text-rendering"],
    ["transformOrigin", "transform-origin"],
    ["underlinePosition", "underline-position"],
    ["underlineThickness", "underline-thickness"],
    ["unicodeBidi", "unicode-bidi"],
    ["unicodeRange", "unicode-range"],
    ["unitsPerEm", "units-per-em"],
    ["vAlphabetic", "v-alphabetic"],
    ["vHanging", "v-hanging"],
    ["vIdeographic", "v-ideographic"],
    ["vMathematical", "v-mathematical"],
    ["vectorEffect", "vector-effect"],
    ["vertAdvY", "vert-adv-y"],
    ["vertOriginX", "vert-origin-x"],
    ["vertOriginY", "vert-origin-y"],
    ["wordSpacing", "word-spacing"],
    ["writingMode", "writing-mode"],
    ["xmlnsXlink", "xmlns:xlink"],
    ["xHeight", "x-height"]
  ]), ri = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function bi(e) {
    return ri.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
  }
  function Un() {
  }
  var Li = null;
  function Ui(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var Ft = null, Yn = null;
  function xi(e) {
    var t = ze(e);
    if (t && (e = t.stateNode)) {
      var i = e[A] || null;
      e: switch (e = t.stateNode, t.type) {
        case "input":
          if (dn(
            e,
            i.value,
            i.defaultValue,
            i.defaultValue,
            i.checked,
            i.defaultChecked,
            i.type,
            i.name
          ), t = i.name, i.type === "radio" && t != null) {
            for (i = e; i.parentNode; ) i = i.parentNode;
            for (i = i.querySelectorAll(
              'input[name="' + Lt(
                "" + t
              ) + '"][type="radio"]'
            ), t = 0; t < i.length; t++) {
              var r = i[t];
              if (r !== e && r.form === e.form) {
                var o = r[A] || null;
                if (!o) throw Error(s(90));
                dn(
                  r,
                  o.value,
                  o.defaultValue,
                  o.defaultValue,
                  o.checked,
                  o.defaultChecked,
                  o.type,
                  o.name
                );
              }
            }
            for (t = 0; t < i.length; t++)
              r = i[t], r.form === e.form && rt(r);
          }
          break e;
        case "textarea":
          Xn(e, i.value, i.defaultValue);
          break e;
        case "select":
          t = i.value, t != null && wn(e, !!i.multiple, t, !1);
      }
    }
  }
  var si = !1;
  function Bl(e, t, i) {
    if (si) return e(t, i);
    si = !0;
    try {
      var r = e(t);
      return r;
    } finally {
      if (si = !1, (Ft !== null || Yn !== null) && (cu(), Ft && (t = Ft, e = Yn, Yn = Ft = null, xi(t), e)))
        for (t = 0; t < e.length; t++) xi(e[t]);
    }
  }
  function Ha(e, t) {
    var i = e.stateNode;
    if (i === null) return null;
    var r = i[A] || null;
    if (r === null) return null;
    i = r[t];
    e: switch (t) {
      case "onClick":
      case "onClickCapture":
      case "onDoubleClick":
      case "onDoubleClickCapture":
      case "onMouseDown":
      case "onMouseDownCapture":
      case "onMouseMove":
      case "onMouseMoveCapture":
      case "onMouseUp":
      case "onMouseUpCapture":
      case "onMouseEnter":
        (r = !r.disabled) || (e = e.type, r = !(e === "button" || e === "input" || e === "select" || e === "textarea")), e = !r;
        break e;
      default:
        e = !1;
    }
    if (e) return null;
    if (i && typeof i != "function")
      throw Error(
        s(231, t, typeof i)
      );
    return i;
  }
  var ua = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), Oa = !1;
  if (ua)
    try {
      var Vn = {};
      Object.defineProperty(Vn, "passive", {
        get: function() {
          Oa = !0;
        }
      }), window.addEventListener("test", Vn, Vn), window.removeEventListener("test", Vn, Vn);
    } catch {
      Oa = !1;
    }
  var oi = null, or = null, kl = null;
  function ls() {
    if (kl) return kl;
    var e, t = or, i = t.length, r, o = "value" in oi ? oi.value : oi.textContent, c = o.length;
    for (e = 0; e < i && t[e] === o[e]; e++) ;
    var v = i - e;
    for (r = 1; r <= v && t[i - r] === o[c - r]; r++) ;
    return kl = o.slice(e, 1 < r ? 1 - r : void 0);
  }
  function Ll(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function Fe() {
    return !0;
  }
  function ra() {
    return !1;
  }
  function un(e) {
    function t(i, r, o, c, v) {
      this._reactName = i, this._targetInst = o, this.type = r, this.nativeEvent = c, this.target = v, this.currentTarget = null;
      for (var x in e)
        e.hasOwnProperty(x) && (i = e[x], this[x] = i ? i(c) : c[x]);
      return this.isDefaultPrevented = (c.defaultPrevented != null ? c.defaultPrevented : c.returnValue === !1) ? Fe : ra, this.isPropagationStopped = ra, this;
    }
    return P(t.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var i = this.nativeEvent;
        i && (i.preventDefault ? i.preventDefault() : typeof i.returnValue != "unknown" && (i.returnValue = !1), this.isDefaultPrevented = Fe);
      },
      stopPropagation: function() {
        var i = this.nativeEvent;
        i && (i.stopPropagation ? i.stopPropagation() : typeof i.cancelBubble != "unknown" && (i.cancelBubble = !0), this.isPropagationStopped = Fe);
      },
      persist: function() {
      },
      isPersistent: Fe
    }), t;
  }
  var Fn = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(e) {
      return e.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, Da = un(Fn), Pn = P({}, Fn, { view: 0, detail: 0 }), ur = un(Pn), gc, pc, rs, go = P({}, Pn, {
    screenX: 0,
    screenY: 0,
    clientX: 0,
    clientY: 0,
    pageX: 0,
    pageY: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    getModifierState: yc,
    button: 0,
    buttons: 0,
    relatedTarget: function(e) {
      return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
    },
    movementX: function(e) {
      return "movementX" in e ? e.movementX : (e !== rs && (rs && e.type === "mousemove" ? (gc = e.screenX - rs.screenX, pc = e.screenY - rs.screenY) : pc = gc = 0, rs = e), gc);
    },
    movementY: function(e) {
      return "movementY" in e ? e.movementY : pc;
    }
  }), i0 = un(go), Cb = P({}, go, { dataTransfer: 0 }), _b = un(Cb), zb = P({}, Pn, { relatedTarget: 0 }), vc = un(zb), Ob = P({}, Fn, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), Db = un(Ob), Nb = P({}, Fn, {
    clipboardData: function(e) {
      return "clipboardData" in e ? e.clipboardData : window.clipboardData;
    }
  }), Bb = un(Nb), kb = P({}, Fn, { data: 0 }), l0 = un(kb), Lb = {
    Esc: "Escape",
    Spacebar: " ",
    Left: "ArrowLeft",
    Up: "ArrowUp",
    Right: "ArrowRight",
    Down: "ArrowDown",
    Del: "Delete",
    Win: "OS",
    Menu: "ContextMenu",
    Apps: "ContextMenu",
    Scroll: "ScrollLock",
    MozPrintableKey: "Unidentified"
  }, Ub = {
    8: "Backspace",
    9: "Tab",
    12: "Clear",
    13: "Enter",
    16: "Shift",
    17: "Control",
    18: "Alt",
    19: "Pause",
    20: "CapsLock",
    27: "Escape",
    32: " ",
    33: "PageUp",
    34: "PageDown",
    35: "End",
    36: "Home",
    37: "ArrowLeft",
    38: "ArrowUp",
    39: "ArrowRight",
    40: "ArrowDown",
    45: "Insert",
    46: "Delete",
    112: "F1",
    113: "F2",
    114: "F3",
    115: "F4",
    116: "F5",
    117: "F6",
    118: "F7",
    119: "F8",
    120: "F9",
    121: "F10",
    122: "F11",
    123: "F12",
    144: "NumLock",
    145: "ScrollLock",
    224: "Meta"
  }, Fb = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function Hb(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = Fb[e]) ? !!t[e] : !1;
  }
  function yc() {
    return Hb;
  }
  var qb = P({}, Pn, {
    key: function(e) {
      if (e.key) {
        var t = Lb[e.key] || e.key;
        if (t !== "Unidentified") return t;
      }
      return e.type === "keypress" ? (e = Ll(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? Ub[e.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: yc,
    charCode: function(e) {
      return e.type === "keypress" ? Ll(e) : 0;
    },
    keyCode: function(e) {
      return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    },
    which: function(e) {
      return e.type === "keypress" ? Ll(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    }
  }), Gb = un(qb), jb = P({}, go, {
    pointerId: 0,
    width: 0,
    height: 0,
    pressure: 0,
    tangentialPressure: 0,
    tiltX: 0,
    tiltY: 0,
    twist: 0,
    pointerType: 0,
    isPrimary: 0
  }), r0 = un(jb), Xb = P({}, Fn, { submitter: 0 }), Yb = un(Xb), Vb = P({}, Pn, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: yc
  }), Pb = un(Vb), Ib = P({}, Fn, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), Qb = un(Ib), Zb = P({}, go, {
    deltaX: function(e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function(e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), Kb = un(Zb), Wb = P({}, Fn, {
    newState: 0,
    oldState: 0,
    source: 0
  }), $b = un(Wb), Jb = [9, 13, 27, 32], bc = ua && "CompositionEvent" in window, ss = null;
  ua && "documentMode" in document && (ss = document.documentMode);
  var e2 = ua && "TextEvent" in window && !ss, s0 = ua && (!bc || ss && 8 < ss && 11 >= ss), o0 = " ", u0 = !1;
  function c0(e, t) {
    switch (e) {
      case "keyup":
        return Jb.indexOf(t.keyCode) !== -1;
      case "keydown":
        return t.keyCode !== 229;
      case "keypress":
      case "mousedown":
      case "focusout":
        return !0;
      default:
        return !1;
    }
  }
  function f0(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var cr = !1;
  function t2(e, t) {
    switch (e) {
      case "compositionend":
        return f0(t);
      case "keypress":
        return t.which !== 32 ? null : (u0 = !0, o0);
      case "textInput":
        return e = t.data, e === o0 && u0 ? null : e;
      default:
        return null;
    }
  }
  function n2(e, t) {
    if (cr)
      return e === "compositionend" || !bc && c0(e, t) ? (e = ls(), kl = or = oi = null, cr = !1, e) : null;
    switch (e) {
      case "paste":
        return null;
      case "keypress":
        if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
          if (t.char && 1 < t.char.length)
            return t.char;
          if (t.which) return String.fromCharCode(t.which);
        }
        return null;
      case "compositionend":
        return s0 && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var a2 = {
    color: !0,
    date: !0,
    datetime: !0,
    "datetime-local": !0,
    email: !0,
    month: !0,
    number: !0,
    password: !0,
    range: !0,
    search: !0,
    tel: !0,
    text: !0,
    time: !0,
    url: !0,
    week: !0
  };
  function d0(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!a2[e.type] : t === "textarea";
  }
  function h0(e, t, i, r) {
    Ft ? Yn ? Yn.push(r) : Yn = [r] : Ft = r, t = pu(t, "onChange"), 0 < t.length && (i = new Da(
      "onChange",
      "change",
      null,
      i,
      r
    ), e.push({ event: i, listeners: t }));
  }
  var os = null, us = null;
  function i2(e) {
    ep(e, 0);
  }
  function po(e) {
    var t = Ue(e);
    if (rt(t)) return e;
  }
  function m0(e, t) {
    if (e === "change") return t;
  }
  var g0 = !1;
  if (ua) {
    var xc;
    if (ua) {
      var wc = "oninput" in document;
      if (!wc) {
        var p0 = document.createElement("div");
        p0.setAttribute("oninput", "return;"), wc = typeof p0.oninput == "function";
      }
      xc = wc;
    } else xc = !1;
    g0 = xc && (!document.documentMode || 9 < document.documentMode);
  }
  function v0() {
    os && (os.detachEvent("onpropertychange", y0), us = os = null);
  }
  function y0(e) {
    if (e.propertyName === "value" && po(us)) {
      var t = [];
      h0(
        t,
        us,
        e,
        Ui(e)
      ), Bl(i2, t);
    }
  }
  function l2(e, t, i) {
    e === "focusin" ? (v0(), os = t, us = i, os.attachEvent("onpropertychange", y0)) : e === "focusout" && v0();
  }
  function r2(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return po(us);
  }
  function s2(e, t) {
    if (e === "click") return po(t);
  }
  function o2(e, t) {
    if (e === "input" || e === "change")
      return po(t);
  }
  function u2(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var qa = typeof Object.is == "function" ? Object.is : u2;
  function cs(e, t) {
    if (qa(e, t)) return !0;
    if (typeof e != "object" || e === null || typeof t != "object" || t === null)
      return !1;
    var i = Object.keys(e), r = Object.keys(t);
    if (i.length !== r.length) return !1;
    for (r = 0; r < i.length; r++) {
      var o = i[r];
      if (!Gt.call(t, o) || !qa(e[o], t[o]))
        return !1;
    }
    return !0;
  }
  function Ec(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  function b0(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function x0(e, t) {
    var i = b0(e);
    e = 0;
    for (var r; i; ) {
      if (i.nodeType === 3) {
        if (r = e + i.textContent.length, e <= t && r >= t)
          return { node: i, offset: t - e };
        e = r;
      }
      e: {
        for (; i; ) {
          if (i.nextSibling) {
            i = i.nextSibling;
            break e;
          }
          i = i.parentNode;
        }
        i = void 0;
      }
      i = b0(i);
    }
  }
  function w0(e, t) {
    return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? w0(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
  }
  function E0(e) {
    e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
    for (var t = Ec(e.document); t instanceof e.HTMLIFrameElement; ) {
      try {
        var i = typeof t.contentWindow.location.href == "string";
      } catch {
        i = !1;
      }
      if (i) e = t.contentWindow;
      else break;
      t = Ec(e.document);
    }
    return t;
  }
  function Sc(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
  }
  var c2 = ua && "documentMode" in document && 11 >= document.documentMode, fr = null, Mc = null, fs = null, Tc = !1;
  function S0(e, t, i) {
    var r = i.window === i ? i.document : i.nodeType === 9 ? i : i.ownerDocument;
    Tc || fr == null || fr !== Ec(r) || (r = fr, "selectionStart" in r && Sc(r) ? r = { start: r.selectionStart, end: r.selectionEnd } : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = {
      anchorNode: r.anchorNode,
      anchorOffset: r.anchorOffset,
      focusNode: r.focusNode,
      focusOffset: r.focusOffset
    }), fs && cs(fs, r) || (fs = r, r = pu(Mc, "onSelect"), 0 < r.length && (t = new Da(
      "onSelect",
      "select",
      null,
      t,
      i
    ), e.push({ event: t, listeners: r }), t.target = fr)));
  }
  function Ul(e, t) {
    var i = {};
    return i[e.toLowerCase()] = t.toLowerCase(), i["Webkit" + e] = "webkit" + t, i["Moz" + e] = "moz" + t, i;
  }
  var dr = {
    animationend: Ul("Animation", "AnimationEnd"),
    animationiteration: Ul("Animation", "AnimationIteration"),
    animationstart: Ul("Animation", "AnimationStart"),
    transitionrun: Ul("Transition", "TransitionRun"),
    transitionstart: Ul("Transition", "TransitionStart"),
    transitioncancel: Ul("Transition", "TransitionCancel"),
    transitionend: Ul("Transition", "TransitionEnd")
  }, Ac = {}, M0 = {};
  ua && (M0 = document.createElement("div").style, "AnimationEvent" in window || (delete dr.animationend.animation, delete dr.animationiteration.animation, delete dr.animationstart.animation), "TransitionEvent" in window || delete dr.transitionend.transition);
  function Fl(e) {
    if (Ac[e]) return Ac[e];
    if (!dr[e]) return e;
    var t = dr[e], i;
    for (i in t)
      if (t.hasOwnProperty(i) && i in M0)
        return Ac[e] = t[i];
    return e;
  }
  var T0 = Fl("animationend"), A0 = Fl("animationiteration"), R0 = Fl("animationstart"), f2 = Fl("transitionrun"), d2 = Fl("transitionstart"), h2 = Fl("transitioncancel"), C0 = Fl("transitionend"), _0 = /* @__PURE__ */ new Map(), Rc = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  Rc.push("scrollEnd");
  function ui(e, t) {
    _0.set(e, t), sn(t, [e]);
  }
  var m2 = 0;
  function Fi(e, t) {
    if (e.name != null && e.name !== "auto") return e.name;
    if (t.autoName !== null) return t.autoName;
    e = hi.identifierPrefix;
    var i = m2++;
    return e = "_" + e + "t_" + i.toString(32) + "_", t.autoName = e;
  }
  function z0(e) {
    if (e == null || typeof e == "string")
      return e;
    var t = null, i = Dr;
    if (i !== null)
      for (var r = 0; r < i.length; r++) {
        var o = e[i[r]];
        if (o != null) {
          if (o === "none") return "none";
          t = t == null ? o : t + (" " + o);
        }
      }
    return t ?? e.default;
  }
  function Hi(e, t) {
    return e = z0(e), t = z0(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
  }
  var vo = typeof reportError == "function" ? reportError : function(e) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var t = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof e == "object" && e !== null && typeof e.message == "string" ? String(e.message) : String(e),
        error: e
      });
      if (!window.dispatchEvent(t)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", e);
      return;
    }
    console.error(e);
  }, Za = [], hr = 0, Cc = 0;
  function yo() {
    for (var e = hr, t = Cc = hr = 0; t < e; ) {
      var i = Za[t];
      Za[t++] = null;
      var r = Za[t];
      Za[t++] = null;
      var o = Za[t];
      Za[t++] = null;
      var c = Za[t];
      if (Za[t++] = null, r !== null && o !== null) {
        var v = r.pending;
        v === null ? o.next = o : (o.next = v.next, v.next = o), r.pending = o;
      }
      c !== 0 && O0(i, o, c);
    }
  }
  function bo(e, t, i, r) {
    Za[hr++] = e, Za[hr++] = t, Za[hr++] = i, Za[hr++] = r, Cc |= r, e.lanes |= r, e = e.alternate, e !== null && (e.lanes |= r);
  }
  function _c(e, t, i, r) {
    return bo(e, t, i, r), xo(e);
  }
  function Hl(e, t) {
    return bo(e, null, null, t), xo(e);
  }
  function O0(e, t, i) {
    e.lanes |= i;
    var r = e.alternate;
    r !== null && (r.lanes |= i);
    for (var o = !1, c = e.return; c !== null; )
      c.childLanes |= i, r = c.alternate, r !== null && (r.childLanes |= i), c.tag === 22 && (e = c.stateNode, e === null || e._visibility & 1 || (o = !0)), e = c, c = c.return;
    return e.tag === 3 ? (c = e.stateNode, o && t !== null && (o = 31 - De(i), e = c.hiddenUpdates, r = e[o], r === null ? e[o] = [t] : r.push(t), t.lane = i | 536870912), c) : null;
  }
  function xo(e) {
    if (50 < Ns)
      throw Ns = 0, uu = null, Error(s(185));
    for (var t = e.return; t !== null; )
      e = t, t = e.return;
    return e.tag === 3 ? e.stateNode : null;
  }
  var mr = {};
  function g2(e, t, i, r) {
    this.tag = e, this.key = i, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function Na(e, t, i, r) {
    return new g2(e, t, i, r);
  }
  function zc(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function qi(e, t) {
    var i = e.alternate;
    return i === null ? (i = Na(
      e.tag,
      t,
      e.key,
      e.mode
    ), i.elementType = e.elementType, i.type = e.type, i.stateNode = e.stateNode, i.alternate = e, e.alternate = i) : (i.pendingProps = t, i.type = e.type, i.flags = 0, i.subtreeFlags = 0, i.deletions = null), i.flags = e.flags & 1206910976, i.childLanes = e.childLanes, i.lanes = e.lanes, i.child = e.child, i.memoizedProps = e.memoizedProps, i.memoizedState = e.memoizedState, i.updateQueue = e.updateQueue, t = e.dependencies, i.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, i.sibling = e.sibling, i.index = e.index, i.ref = e.ref, i.refCleanup = e.refCleanup, i;
  }
  function D0(e, t) {
    e.flags &= 1206910978;
    var i = e.alternate;
    return i === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = i.childLanes, e.lanes = i.lanes, e.child = i.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = i.memoizedProps, e.memoizedState = i.memoizedState, e.updateQueue = i.updateQueue, e.type = i.type, t = i.dependencies, e.dependencies = t === null ? null : {
      lanes: t.lanes,
      firstContext: t.firstContext
    }), e;
  }
  function wo(e, t, i, r, o, c) {
    var v = 0;
    if (r = e, typeof r == "function") zc(r) && (v = 1);
    else if (typeof r == "string")
      v = Xx(
        e,
        i,
        et.current
      ) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
    else
      e: switch (r) {
        case Ge:
          return e = Na(31, i, t, o), e.elementType = Ge, e.lanes = c, e;
        case K:
          return ql(i.children, o, c, t);
        case X:
          v = 8, o |= 24;
          break;
        case Y:
          return e = Na(12, i, t, o | 2), e.elementType = Y, e.lanes = c, e;
        case I:
          return e = Na(13, i, t, o), e.elementType = I, e.lanes = c, e;
        case q:
          return e = Na(19, i, t, o), e.elementType = q, e.lanes = c, e;
        case Z:
        case z:
          return e = o | 32, e = Na(30, i, t, e), e.elementType = z, e.lanes = c, e.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }, e;
        default:
          if (typeof r == "object" && r !== null)
            switch (r.$$typeof) {
              case ae:
                v = 10;
                break e;
              case U:
                v = 9;
                break e;
              case L:
                v = 11;
                break e;
              case se:
                v = 14;
                break e;
              case ue:
                v = 16, r = null;
                break e;
            }
          v = 29, i = Error(
            s(130, e === null ? "null" : typeof e, "")
          ), r = null;
      }
    return t = Na(v, i, t, o), t.elementType = e, t.type = r, t.lanes = c, t;
  }
  function ql(e, t, i, r) {
    return e = Na(7, e, r, t), e.lanes = i, e;
  }
  function Oc(e, t, i) {
    return e = Na(6, e, null, t), e.lanes = i, e;
  }
  function N0(e) {
    var t = Na(18, null, null, 0);
    return t.stateNode = e, t;
  }
  function Dc(e, t, i) {
    return t = Na(
      4,
      e.children !== null ? e.children : [],
      e.key,
      t
    ), t.lanes = i, t.stateNode = {
      containerInfo: e.containerInfo,
      pendingChildren: null,
      implementation: e.implementation
    }, t;
  }
  var B0 = /* @__PURE__ */ new WeakMap();
  function Ka(e, t) {
    if (typeof e == "object" && e !== null) {
      var i = B0.get(e);
      return i !== void 0 ? i : (t = {
        value: e,
        source: t,
        stack: Zt(t)
      }, B0.set(e, t), t);
    }
    return {
      value: e,
      source: t,
      stack: Zt(t)
    };
  }
  var gr = [], pr = 0, Eo = null, ds = 0, Wa = [], $a = 0, el = null, wi = 1, Ei = "";
  function Gi(e, t) {
    gr[pr++] = ds, gr[pr++] = Eo, Eo = e, ds = t;
  }
  function k0(e, t, i) {
    Wa[$a++] = wi, Wa[$a++] = Ei, Wa[$a++] = el, el = e;
    var r = wi;
    e = Ei;
    var o = 32 - De(r) - 1;
    r &= ~(1 << o), i += 1;
    var c = 32 - De(t) + o;
    if (30 < c) {
      var v = o - o % 5;
      c = (r & (1 << v) - 1).toString(32), r >>= v, o -= v, wi = 1 << 32 - De(t) + o | i << o | r, Ei = c + e;
    } else
      wi = 1 << c | i << o | r, Ei = e;
  }
  function So(e) {
    e.return !== null && (Gi(e, 1), k0(e, 1, 0));
  }
  function Nc(e) {
    for (; e === Eo; )
      Eo = gr[--pr], gr[pr] = null, ds = gr[--pr], gr[pr] = null;
    for (; e === el; )
      el = Wa[--$a], Wa[$a] = null, Ei = Wa[--$a], Wa[$a] = null, wi = Wa[--$a], Wa[$a] = null;
  }
  function L0(e, t) {
    Wa[$a++] = wi, Wa[$a++] = Ei, Wa[$a++] = el, wi = t.id, Ei = t.overflow, el = e;
  }
  var ca = null, _n = null, Ht = !1, tl = null, Ja = !1, Bc = Error(s(519));
  function nl(e) {
    var t = Error(
      s(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw hs(Ka(t, e)), Bc;
  }
  function U0(e) {
    var t = e.stateNode, i = e.type, r = e.memoizedProps;
    switch (t[M] = e, t[A] = r, i) {
      case "dialog":
        Pt("cancel", t), Pt("close", t);
        break;
      case "iframe":
      case "object":
      case "embed":
        Pt("load", t);
        break;
      case "video":
      case "audio":
        for (i = 0; i < ks.length; i++)
          Pt(ks[i], t);
        break;
      case "source":
        Pt("error", t);
        break;
      case "img":
      case "image":
      case "link":
        Pt("error", t), Pt("load", t);
        break;
      case "details":
        Pt("toggle", t);
        break;
      case "input":
        Pt("invalid", t), jn(
          t,
          r.value,
          r.defaultValue,
          r.checked,
          r.defaultChecked,
          r.type,
          r.name,
          !0
        );
        break;
      case "select":
        Pt("invalid", t);
        break;
      case "textarea":
        Pt("invalid", t), Nn(t, r.value, r.defaultValue, r.children);
    }
    i = r.children, typeof i != "string" && typeof i != "number" && typeof i != "bigint" || t.textContent === "" + i || r.suppressHydrationWarning === !0 || ip(t.textContent, i) ? (r.popover != null && (Pt("beforetoggle", t), Pt("toggle", t)), r.onScroll != null && Pt("scroll", t), r.onScrollEnd != null && Pt("scrollend", t), r.onClick != null && (t.onclick = Un), t = !0) : t = !1, t || nl(e, !0);
  }
  function Mo(e) {
    for (ca = e.return; ca; )
      switch (ca.tag) {
        case 5:
        case 31:
        case 13:
          Ja = !1;
          return;
        case 27:
        case 3:
          Ja = !0;
          return;
        default:
          ca = ca.return;
      }
  }
  function vr(e) {
    if (e !== ca) return !1;
    if (!Ht) return Mo(e), Ht = !0, !1;
    var t = e.tag, i;
    if ((i = t !== 3 && t !== 27) && ((i = t === 5) && (i = e.type, i = !(i !== "form" && i !== "button") || fd(e.type, e.memoizedProps)), i = !i), i && _n && nl(e), Mo(e), t === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(s(317));
      _n = Sp(e);
    } else if (t === 31) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(s(317));
      _n = Sp(e);
    } else
      t === 27 ? (t = _n, yl(e.type) ? (e = xd, xd = null, _n = e) : _n = t) : _n = ca ? ti(e.stateNode.nextSibling) : null;
    return !0;
  }
  function Gl() {
    _n = ca = null, Ht = !1;
  }
  function kc() {
    var e = tl;
    return e !== null && (La === null ? La = e : La.push.apply(
      La,
      e
    ), tl = null), e;
  }
  function hs(e) {
    tl === null ? tl = [e] : tl.push(e);
  }
  var Lc = Et(null), jl = null, ji = null;
  function al(e, t, i) {
    je(Lc, t._currentValue), t._currentValue = i;
  }
  function Xi(e) {
    e._currentValue = Lc.current, At(Lc);
  }
  function To(e, t, i) {
    for (; e !== null; ) {
      var r = e.alternate;
      if ((e.childLanes & t) !== t ? (e.childLanes |= t, r !== null && (r.childLanes |= t)) : r !== null && (r.childLanes & t) !== t && (r.childLanes |= t), e === i) break;
      e = e.return;
    }
  }
  function Uc(e, t, i, r) {
    var o = e.child;
    for (o !== null && (o.return = e); o !== null; ) {
      var c = o.dependencies;
      if (c !== null) {
        var v = o.child;
        c = c.firstContext;
        e: for (; c !== null; ) {
          var x = c;
          c = o;
          for (var D = 0; D < t.length; D++)
            if (x.context === t[D]) {
              c.lanes |= i, x = c.alternate, x !== null && (x.lanes |= i), To(
                c.return,
                i,
                e
              ), r || (v = null);
              break e;
            }
          c = x.next;
        }
      } else if (o.tag === 18) {
        if (v = o.return, v === null) throw Error(s(341));
        v.lanes |= i, c = v.alternate, c !== null && (c.lanes |= i), To(v, i, e), v = null;
      } else
        o.tag === 13 && o.memoizedState !== null && o.memoizedState.dehydrated === null ? (o.lanes |= i, v = o.alternate, v !== null && (v.lanes |= i), To(
          o.return,
          i,
          e
        ), v = o.child, v = v !== null ? v.sibling : null) : v = o.child;
      if (v !== null) v.return = o;
      else
        for (v = o; v !== null; ) {
          if (v === e) {
            v = null;
            break;
          }
          if (o = v.sibling, o !== null) {
            o.return = v.return, v = o;
            break;
          }
          v = v.return;
        }
      o = v;
    }
  }
  function Xl(e, t, i, r) {
    e = null;
    for (var o = t, c = !1; o !== null; ) {
      if (!c) {
        if ((o.flags & 524288) !== 0) c = !0;
        else if ((o.flags & 262144) !== 0) break;
      }
      if (o.tag === 10) {
        var v = o.alternate;
        if (v === null) throw Error(s(387));
        if (v = v.memoizedProps, v !== null) {
          var x = o.type;
          qa(o.pendingProps.value, v.value) || (e !== null ? e.push(x) : e = [x]);
        }
      } else if (o === He.current) {
        if (v = o.alternate, v === null) throw Error(s(387));
        v.memoizedState.memoizedState !== o.memoizedState.memoizedState && (e !== null ? e.push(jr) : e = [jr]);
      }
      o = o.return;
    }
    return e !== null && Uc(
      t,
      e,
      i,
      r
    ), t.flags |= 262144, e !== null;
  }
  function Ao(e) {
    for (e = e.firstContext; e !== null; ) {
      if (!qa(
        e.context._currentValue,
        e.memoizedValue
      ))
        return !0;
      e = e.next;
    }
    return !1;
  }
  function Yl(e) {
    jl = e, ji = null, e = e.dependencies, e !== null && (e.firstContext = null);
  }
  function ga(e) {
    return F0(jl, e);
  }
  function Ro(e, t) {
    return jl === null && Yl(e), F0(e, t);
  }
  function F0(e, t) {
    var i = t._currentValue;
    if (t = { context: t, memoizedValue: i, next: null }, ji === null) {
      if (e === null) throw Error(s(308));
      ji = t, e.dependencies = { lanes: 0, firstContext: t }, e.flags |= 524288;
    } else ji = ji.next = t;
    return i;
  }
  var p2 = typeof AbortController < "u" ? AbortController : function() {
    var e = [], t = this.signal = {
      aborted: !1,
      addEventListener: function(i, r) {
        e.push(r);
      }
    };
    this.abort = function() {
      t.aborted = !0, e.forEach(function(i) {
        return i();
      });
    };
  }, v2 = a.unstable_scheduleCallback, y2 = a.unstable_NormalPriority, ta = {
    $$typeof: ae,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function Fc() {
    return {
      controller: new p2(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function ms(e) {
    e.refCount--, e.refCount === 0 && v2(y2, function() {
      e.controller.abort();
    });
  }
  function H0(e, t) {
    if ((e.pendingLanes & 4194048) !== 0) {
      var i = e.transitionTypes;
      for (i === null && (i = e.transitionTypes = []), e = 0; e < t.length; e++) {
        var r = t[e];
        i.indexOf(r) === -1 && i.push(r);
      }
    }
  }
  var gs = null;
  function b2(e) {
    var t = e.transitionTypes;
    return e.transitionTypes = null, t;
  }
  var ps = null, Hc = 0, Vl = 0, yr = null;
  function x2(e, t) {
    if (ps === null) {
      var i = ps = [];
      Hc = 0, Vl = nd(), yr = {
        status: "pending",
        value: void 0,
        then: function(r) {
          i.push(r);
        }
      };
    }
    return Hc++, t.then(q0, q0), t;
  }
  function q0() {
    if (--Hc === 0 && (gs = null, ps !== null)) {
      yr !== null && (yr.status = "fulfilled");
      var e = ps;
      ps = null, Vl = 0, yr = null;
      for (var t = 0; t < e.length; t++) (0, e[t])();
    }
  }
  function w2(e, t) {
    var i = [], r = {
      status: "pending",
      value: null,
      reason: null,
      then: function(o) {
        i.push(o);
      }
    };
    return e.then(
      function() {
        r.status = "fulfilled", r.value = t;
        for (var o = 0; o < i.length; o++) (0, i[o])(t);
      },
      function(o) {
        for (r.status = "rejected", r.reason = o, o = 0; o < i.length; o++)
          (0, i[o])(void 0);
      }
    ), r;
  }
  var G0 = he.S;
  he.S = function(e, t) {
    if (Ng = Xe(), typeof t == "object" && t !== null && typeof t.then == "function" && x2(e, t), gs !== null)
      for (var i = Lr; i !== null; )
        H0(i, gs), i = i.next;
    if (i = e.types, i !== null) {
      for (var r = Lr; r !== null; )
        H0(r, i), r = r.next;
      if (Vl !== 0) {
        r = gs, r === null && (r = gs = []);
        for (var o = 0; o < i.length; o++) {
          var c = i[o];
          r.indexOf(c) === -1 && r.push(c);
        }
      }
    }
    G0 !== null && G0(e, t);
  };
  var Pl = Et(null);
  function qc() {
    var e = Pl.current;
    return e !== null ? e : Cn.pooledCache;
  }
  function Co(e, t) {
    t === null ? je(Pl, Pl.current) : je(Pl, t.pool);
  }
  function j0() {
    var e = qc();
    return e === null ? null : { parent: ta._currentValue, pool: e };
  }
  var br = Error(s(460)), Gc = Error(s(474)), _o = Error(s(542)), zo = { then: function() {
  } };
  function X0(e) {
    return e = e.status, e === "fulfilled" || e === "rejected";
  }
  function Y0(e, t, i) {
    switch (i = e[i], i === void 0 ? e.push(t) : i !== t && (t.then(Un, Un), t = i), t.status) {
      case "fulfilled":
        return t.value;
      case "rejected":
        throw e = t.reason, P0(e), e === void 0 && !("reason" in t) ? Error(s(600)) : e;
      default:
        if (typeof t.status == "string") t.then(Un, Un);
        else {
          if (e = Cn, e !== null && 100 < e.shellSuspendCounter)
            throw Error(s(482));
          e = t, e.status = "pending", e.then(
            function(r) {
              if (t.status === "pending") {
                var o = t;
                o.status = "fulfilled", o.value = r;
              }
            },
            function(r) {
              if (t.status === "pending") {
                var o = t;
                o.status = "rejected", o.reason = r;
              }
            }
          );
        }
        switch (t.status) {
          case "fulfilled":
            return t.value;
          case "rejected":
            throw e = t.reason, P0(e), e;
        }
        throw Ql = t, br;
    }
  }
  function Il(e) {
    try {
      var t = e._init;
      return t(e._payload);
    } catch (i) {
      throw i !== null && typeof i == "object" && typeof i.then == "function" ? (Ql = i, br) : i;
    }
  }
  var Ql = null;
  function V0() {
    if (Ql === null) throw Error(s(459));
    var e = Ql;
    return Ql = null, e;
  }
  function P0(e) {
    if (e === br || e === _o)
      throw Error(s(483));
  }
  var xr = null, vs = 0;
  function Oo(e) {
    var t = vs;
    return vs += 1, xr === null && (xr = []), Y0(xr, e, t);
  }
  function il(e, t) {
    t = t.props.ref, e.ref = t !== void 0 ? t : null;
  }
  function Do(e, t) {
    throw t.$$typeof === H ? Error(s(525)) : (e = Object.prototype.toString.call(t), Error(
      s(
        31,
        e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e
      )
    ));
  }
  function I0(e) {
    function t(V, F) {
      if (e) {
        var $ = V.deletions;
        $ === null ? (V.deletions = [F], V.flags |= 16) : $.push(F);
      }
    }
    function i(V, F) {
      if (!e) return null;
      for (; F !== null; )
        t(V, F), F = F.sibling;
      return null;
    }
    function r(V) {
      for (var F = /* @__PURE__ */ new Map(); V !== null; )
        V.key === null ? F.set(V.index, V) : F.set(V.key, V), V = V.sibling;
      return F;
    }
    function o(V, F) {
      return V = qi(V, F), V.index = 0, V.sibling = null, V;
    }
    function c(V, F, $) {
      return V.index = $, e ? ($ = V.alternate, $ !== null ? ($ = $.index, $ < F ? (V.flags |= 2, F) : $) : (V.flags |= 134217730, F)) : (V.flags |= 1048576, F);
    }
    function v(V) {
      return e && V.alternate === null && (V.flags |= 134217730), V;
    }
    function x(V, F, $, ge) {
      return F === null || F.tag !== 6 ? (F = Oc($, V.mode, ge), F.return = V, F) : (F = o(F, $), F.return = V, F);
    }
    function D(V, F, $, ge) {
      var We = $.type;
      return We === K ? (V = ie(
        V,
        F,
        $.props.children,
        ge,
        $.key
      ), il(V, $), V) : F !== null && (F.elementType === We || typeof We == "object" && We !== null && We.$$typeof === ue && Il(We) === F.type) ? (F = o(F, $.props), il(F, $), F.return = V, F) : (F = wo(
        $.type,
        $.key,
        $.props,
        null,
        V.mode,
        ge
      ), il(F, $), F.return = V, F);
    }
    function Q(V, F, $, ge) {
      return F === null || F.tag !== 4 || F.stateNode.containerInfo !== $.containerInfo || F.stateNode.implementation !== $.implementation ? (F = Dc($, V.mode, ge), F.return = V, F) : (F = o(F, $.children || []), F.return = V, F);
    }
    function ie(V, F, $, ge, We) {
      return F === null || F.tag !== 7 ? (F = ql(
        $,
        V.mode,
        ge,
        We
      ), F.return = V, F) : (F = o(F, $), F.return = V, F);
    }
    function pe(V, F, $) {
      if (typeof F == "string" && F !== "" || typeof F == "number" || typeof F == "bigint")
        return F = Oc(
          "" + F,
          V.mode,
          $
        ), F.return = V, F;
      if (typeof F == "object" && F !== null) {
        switch (F.$$typeof) {
          case me:
            return $ = wo(
              F.type,
              F.key,
              F.props,
              null,
              V.mode,
              $
            ), il($, F), $.return = V, $;
          case Ee:
            return F = Dc(
              F,
              V.mode,
              $
            ), F.return = V, F;
          case ue:
            return F = Il(F), pe(V, F, $);
        }
        if (Oe(F) || we(F))
          return F = ql(
            F,
            V.mode,
            $,
            null
          ), F.return = V, F;
        if (typeof F.then == "function")
          return pe(V, Oo(F), $);
        if (F.$$typeof === ae)
          return pe(
            V,
            Ro(V, F),
            $
          );
        Do(V, F);
      }
      return null;
    }
    function j(V, F, $, ge) {
      var We = F !== null ? F.key : null;
      if (typeof $ == "string" && $ !== "" || typeof $ == "number" || typeof $ == "bigint")
        return We !== null ? null : x(V, F, "" + $, ge);
      if (typeof $ == "object" && $ !== null) {
        switch ($.$$typeof) {
          case me:
            return $.key === We ? D(V, F, $, ge) : null;
          case Ee:
            return $.key === We ? Q(V, F, $, ge) : null;
          case ue:
            return $ = Il($), j(V, F, $, ge);
        }
        if (Oe($) || we($))
          return We !== null ? null : ie(V, F, $, ge, null);
        if (typeof $.then == "function")
          return j(
            V,
            F,
            Oo($),
            ge
          );
        if ($.$$typeof === ae)
          return j(
            V,
            F,
            Ro(V, $),
            ge
          );
        Do(V, $);
      }
      return null;
    }
    function ne(V, F, $, ge, We) {
      if (typeof ge == "string" && ge !== "" || typeof ge == "number" || typeof ge == "bigint")
        return V = V.get($) || null, x(F, V, "" + ge, We);
      if (typeof ge == "object" && ge !== null) {
        switch (ge.$$typeof) {
          case me:
            return V = V.get(
              ge.key === null ? $ : ge.key
            ) || null, D(F, V, ge, We);
          case Ee:
            return V = V.get(
              ge.key === null ? $ : ge.key
            ) || null, Q(F, V, ge, We);
          case ue:
            return ge = Il(ge), ne(
              V,
              F,
              $,
              ge,
              We
            );
        }
        if (Oe(ge) || we(ge))
          return V = V.get($) || null, ie(F, V, ge, We, null);
        if (typeof ge.then == "function")
          return ne(
            V,
            F,
            $,
            Oo(ge),
            We
          );
        if (ge.$$typeof === ae)
          return ne(
            V,
            F,
            $,
            Ro(F, ge),
            We
          );
        Do(F, ge);
      }
      return null;
    }
    function ke(V, F, $, ge) {
      for (var We = null, Qt = null, ot = F, xt = F = 0, ia = null; ot !== null && xt < $.length; xt++) {
        ot.index > xt ? (ia = ot, ot = null) : ia = ot.sibling;
        var nn = j(
          V,
          ot,
          $[xt],
          ge
        );
        if (nn === null) {
          ot === null && (ot = ia);
          break;
        }
        e && ot && nn.alternate === null && t(V, ot), F = c(nn, F, xt), Qt === null ? We = nn : Qt.sibling = nn, Qt = nn, ot = ia;
      }
      if (xt === $.length)
        return i(V, ot), Ht && Gi(V, xt), We;
      if (ot === null) {
        for (; xt < $.length; xt++)
          ot = pe(V, $[xt], ge), ot !== null && (F = c(
            ot,
            F,
            xt
          ), Qt === null ? We = ot : Qt.sibling = ot, Qt = ot);
        return Ht && Gi(V, xt), We;
      }
      for (ot = r(ot); xt < $.length; xt++)
        ia = ne(
          ot,
          V,
          xt,
          $[xt],
          ge
        ), ia !== null && (e && (nn = ia.alternate, nn !== null && ot.delete(nn.key === null ? xt : nn.key)), F = c(
          ia,
          F,
          xt
        ), Qt === null ? We = ia : Qt.sibling = ia, Qt = ia);
      return e && ot.forEach(function(Sl) {
        return t(V, Sl);
      }), Ht && Gi(V, xt), We;
    }
    function Je(V, F, $, ge) {
      if ($ == null) throw Error(s(151));
      for (var We = null, Qt = null, ot = F, xt = F = 0, ia = null, nn = $.next(); ot !== null && !nn.done; xt++, nn = $.next()) {
        ot.index > xt ? (ia = ot, ot = null) : ia = ot.sibling;
        var Sl = j(V, ot, nn.value, ge);
        if (Sl === null) {
          ot === null && (ot = ia);
          break;
        }
        e && ot && Sl.alternate === null && t(V, ot), F = c(Sl, F, xt), Qt === null ? We = Sl : Qt.sibling = Sl, Qt = Sl, ot = ia;
      }
      if (nn.done)
        return i(V, ot), Ht && Gi(V, xt), We;
      if (ot === null) {
        for (; !nn.done; xt++, nn = $.next())
          nn = pe(V, nn.value, ge), nn !== null && (F = c(nn, F, xt), Qt === null ? We = nn : Qt.sibling = nn, Qt = nn);
        return Ht && Gi(V, xt), We;
      }
      for (ot = r(ot); !nn.done; xt++, nn = $.next())
        nn = ne(ot, V, xt, nn.value, ge), nn !== null && (e && (ia = nn.alternate, ia !== null && ot.delete(
          ia.key === null ? xt : ia.key
        )), F = c(nn, F, xt), Qt === null ? We = nn : Qt.sibling = nn, Qt = nn);
      return e && ot.forEach(function(tw) {
        return t(V, tw);
      }), Ht && Gi(V, xt), We;
    }
    function Bt(V, F, $, ge) {
      if (typeof $ == "object" && $ !== null && $.type === K && $.key === null && $.props.ref === void 0 && ($ = $.props.children), typeof $ == "object" && $ !== null) {
        switch ($.$$typeof) {
          case me:
            e: {
              for (var We = $.key; F !== null; ) {
                if (F.key === We) {
                  if (We = $.type, We === K) {
                    if (F.tag === 7) {
                      i(
                        V,
                        F.sibling
                      ), ge = o(
                        F,
                        $.props.children
                      ), il(ge, $), ge.return = V, V = ge;
                      break e;
                    }
                  } else if (F.elementType === We || typeof We == "object" && We !== null && We.$$typeof === ue && Il(We) === F.type) {
                    i(
                      V,
                      F.sibling
                    ), ge = o(F, $.props), il(ge, $), ge.return = V, V = ge;
                    break e;
                  }
                  i(V, F);
                  break;
                } else t(V, F);
                F = F.sibling;
              }
              $.type === K ? (ge = ql(
                $.props.children,
                V.mode,
                ge,
                $.key
              ), il(ge, $), ge.return = V, V = ge) : (ge = wo(
                $.type,
                $.key,
                $.props,
                null,
                V.mode,
                ge
              ), il(ge, $), ge.return = V, V = ge);
            }
            return v(V);
          case Ee:
            e: {
              for (We = $.key; F !== null; ) {
                if (F.key === We)
                  if (F.tag === 4 && F.stateNode.containerInfo === $.containerInfo && F.stateNode.implementation === $.implementation) {
                    i(
                      V,
                      F.sibling
                    ), ge = o(F, $.children || []), ge.return = V, V = ge;
                    break e;
                  } else {
                    i(V, F);
                    break;
                  }
                else t(V, F);
                F = F.sibling;
              }
              ge = Dc($, V.mode, ge), ge.return = V, V = ge;
            }
            return v(V);
          case ue:
            return $ = Il($), Bt(
              V,
              F,
              $,
              ge
            );
        }
        if (Oe($))
          return ke(
            V,
            F,
            $,
            ge
          );
        if (we($)) {
          if (We = we($), typeof We != "function") throw Error(s(150));
          return $ = We.call($), Je(
            V,
            F,
            $,
            ge
          );
        }
        if (typeof $.then == "function")
          return Bt(
            V,
            F,
            Oo($),
            ge
          );
        if ($.$$typeof === ae)
          return Bt(
            V,
            F,
            Ro(V, $),
            ge
          );
        Do(V, $);
      }
      return typeof $ == "string" && $ !== "" || typeof $ == "number" || typeof $ == "bigint" ? ($ = "" + $, F !== null && F.tag === 6 ? (i(V, F.sibling), ge = o(F, $), ge.return = V, V = ge) : (i(V, F), ge = Oc($, V.mode, ge), ge.return = V, V = ge), v(V)) : i(V, F);
    }
    return function(V, F, $, ge) {
      try {
        vs = 0;
        var We = Bt(
          V,
          F,
          $,
          ge
        );
        return xr = null, We;
      } catch (ot) {
        if (ot === br || ot === _o) throw ot;
        var Qt = Na(29, ot, null, V.mode);
        return Qt.lanes = ge, Qt.return = V, Qt;
      } finally {
      }
    };
  }
  var Zl = I0(!0), Q0 = I0(!1), ll = !1;
  function jc(e) {
    e.updateQueue = {
      baseState: e.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function Xc(e, t) {
    e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
      baseState: e.baseState,
      firstBaseUpdate: e.firstBaseUpdate,
      lastBaseUpdate: e.lastBaseUpdate,
      shared: e.shared,
      callbacks: null
    });
  }
  function rl(e) {
    return { lane: e, tag: 0, payload: null, callback: null, next: null };
  }
  function sl(e, t, i) {
    var r = e.updateQueue;
    if (r === null) return null;
    if (r = r.shared, (hn & 2) !== 0) {
      var o = r.pending;
      return o === null ? t.next = t : (t.next = o.next, o.next = t), r.pending = t, t = xo(e), O0(e, null, i), t;
    }
    return bo(e, r, t, i), xo(e);
  }
  function ys(e, t, i) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (i & 4194048) !== 0)) {
      var r = t.lanes;
      r &= e.pendingLanes, i |= r, t.lanes = i, lt(e, i);
    }
  }
  function Yc(e, t) {
    var i = e.updateQueue, r = e.alternate;
    if (r !== null && (r = r.updateQueue, i === r)) {
      var o = null, c = null;
      if (i = i.firstBaseUpdate, i !== null) {
        do {
          var v = {
            lane: i.lane,
            tag: i.tag,
            payload: i.payload,
            callback: null,
            next: null
          };
          c === null ? o = c = v : c = c.next = v, i = i.next;
        } while (i !== null);
        c === null ? o = c = t : c = c.next = t;
      } else o = c = t;
      i = {
        baseState: r.baseState,
        firstBaseUpdate: o,
        lastBaseUpdate: c,
        shared: r.shared,
        callbacks: r.callbacks
      }, e.updateQueue = i;
      return;
    }
    e = i.lastBaseUpdate, e === null ? i.firstBaseUpdate = t : e.next = t, i.lastBaseUpdate = t;
  }
  var Vc = !1;
  function bs() {
    if (Vc) {
      var e = yr;
      if (e !== null) throw e;
    }
  }
  function xs(e, t, i, r) {
    Vc = !1;
    var o = e.updateQueue;
    ll = !1;
    var c = o.firstBaseUpdate, v = o.lastBaseUpdate, x = o.shared.pending;
    if (x !== null) {
      o.shared.pending = null;
      var D = x, Q = D.next;
      D.next = null, v === null ? c = Q : v.next = Q, v = D;
      var ie = e.alternate;
      ie !== null && (ie = ie.updateQueue, x = ie.lastBaseUpdate, x !== v && (x === null ? ie.firstBaseUpdate = Q : x.next = Q, ie.lastBaseUpdate = D));
    }
    if (c !== null) {
      var pe = o.baseState;
      v = 0, ie = Q = D = null, x = c;
      do {
        var j = x.lane & -536870913, ne = j !== x.lane;
        if (ne ? (It & j) === j : (r & j) === j) {
          j !== 0 && j === Vl && (Vc = !0), ie !== null && (ie = ie.next = {
            lane: 0,
            tag: x.tag,
            payload: x.payload,
            callback: null,
            next: null
          });
          e: {
            var ke = e, Je = x;
            j = t;
            var Bt = i;
            switch (Je.tag) {
              case 1:
                if (ke = Je.payload, typeof ke == "function") {
                  pe = ke.call(Bt, pe, j);
                  break e;
                }
                pe = ke;
                break e;
              case 3:
                ke.flags = ke.flags & -65537 | 128;
              case 0:
                if (ke = Je.payload, j = typeof ke == "function" ? ke.call(Bt, pe, j) : ke, j == null) break e;
                pe = P({}, pe, j);
                break e;
              case 2:
                ll = !0;
            }
          }
          j = x.callback, j !== null && (e.flags |= 64, ne && (e.flags |= 8192), ne = o.callbacks, ne === null ? o.callbacks = [j] : ne.push(j));
        } else
          ne = {
            lane: j,
            tag: x.tag,
            payload: x.payload,
            callback: x.callback,
            next: null
          }, ie === null ? (Q = ie = ne, D = pe) : ie = ie.next = ne, v |= j;
        if (x = x.next, x === null) {
          if (x = o.shared.pending, x === null)
            break;
          ne = x, x = ne.next, ne.next = null, o.lastBaseUpdate = ne, o.shared.pending = null;
        }
      } while (!0);
      ie === null && (D = pe), o.baseState = D, o.firstBaseUpdate = Q, o.lastBaseUpdate = ie, c === null && (o.shared.lanes = 0), ml |= v, e.lanes = v, e.memoizedState = pe;
    }
  }
  function Z0(e, t) {
    if (typeof e != "function")
      throw Error(s(191, e));
    e.call(t);
  }
  function K0(e, t) {
    var i = e.callbacks;
    if (i !== null)
      for (e.callbacks = null, e = 0; e < i.length; e++)
        Z0(i[e], t);
  }
  var ol = Et(null), No = Et(0);
  function W0(e, t) {
    e = Qi, je(No, e), je(ol, t), Qi = e | t.baseLanes;
  }
  function Pc() {
    je(No, Qi), je(ol, ol.current);
  }
  function Ic() {
    Qi = No.current, At(ol), At(No);
  }
  var pa = Et(null), Sa = null;
  function ul(e) {
    var t = e.alternate;
    je(va, va.current & 1), je(pa, e), Sa === null && (t === null || ol.current !== null || t.memoizedState !== null) && (Sa = e);
  }
  function Qc(e) {
    je(va, va.current), je(pa, e), Sa === null && (Sa = e);
  }
  function $0(e) {
    e.tag === 22 ? (je(va, va.current), je(pa, e), Sa === null && (Sa = e)) : cl();
  }
  function cl() {
    je(va, va.current), je(pa, pa.current);
  }
  function Ga(e) {
    At(pa), Sa === e && (Sa = null), At(va);
  }
  var va = Et(0);
  function ws(e, t) {
    je(pa, pa.current), je(va, t);
  }
  function Zc(e) {
    At(va), At(pa), Sa === e && (Sa = null);
  }
  function Bo(e) {
    for (var t = e; t !== null; ) {
      if (t.tag === 13) {
        var i = t.memoizedState;
        if (i !== null && (i = i.dehydrated, i === null || yd(i) || bd(i)))
          return t;
      } else if (t.tag === 19 && t.memoizedProps.revealOrder !== "independent") {
        if ((t.flags & 128) !== 0) return t;
      } else if (t.child !== null) {
        t.child.return = t, t = t.child;
        continue;
      }
      if (t === e) break;
      for (; t.sibling === null; ) {
        if (t.return === null || t.return === e) return null;
        t = t.return;
      }
      t.sibling.return = t.return, t = t.sibling;
    }
    return null;
  }
  var Yi = 0, Nt = null, An = null, na = null, ko = !1, wr = !1, Kl = !1, Lo = 0, Es = 0, Er = null, E2 = 0;
  function In() {
    throw Error(s(321));
  }
  function Kc(e, t) {
    if (t === null) return !1;
    for (var i = 0; i < t.length && i < e.length; i++)
      if (!qa(e[i], t[i])) return !1;
    return !0;
  }
  function Wc(e, t, i, r, o, c) {
    return Yi = c, Nt = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, he.H = e === null || e.memoizedState === null ? km : Lm, Kl = !1, c = i(r, o), Kl = !1, wr && (c = em(
      t,
      i,
      r,
      o
    )), J0(e), c;
  }
  function J0(e) {
    he.H = Xo;
    var t = An !== null && An.next !== null;
    if (Yi = 0, na = An = Nt = null, ko = !1, Es = 0, Er = null, t) throw Error(s(300));
    e === null || aa || (e = e.dependencies, e !== null && Ao(e) && (aa = !0));
  }
  function em(e, t, i, r) {
    Nt = e;
    var o = 0;
    do {
      if (wr && (Er = null), Es = 0, wr = !1, 25 <= o) throw Error(s(301));
      if (o += 1, na = An = null, e.updateQueue != null) {
        var c = e.updateQueue;
        c.lastEffect = null, c.events = null, c.stores = null, c.memoCache != null && (c.memoCache.index = 0);
      }
      he.H = z2, c = t(i, r);
    } while (wr);
    return c;
  }
  function S2() {
    var e = he.H, t = e.useState()[0];
    return t = typeof t.then == "function" ? Ss(t) : t, e = e.useState()[0], (An !== null ? An.memoizedState : null) !== e && (Nt.flags |= 1024), t;
  }
  function $c() {
    var e = Lo !== 0;
    return Lo = 0, e;
  }
  function Jc(e, t, i) {
    t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~i;
  }
  function ef(e) {
    if (ko) {
      for (e = e.memoizedState; e !== null; ) {
        var t = e.queue;
        t !== null && (t.pending = null), e = e.next;
      }
      ko = !1;
    }
    Yi = 0, na = An = Nt = null, wr = !1, Es = Lo = 0, Er = null;
  }
  function Ca() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return na === null ? Nt.memoizedState = na = e : na = na.next = e, na;
  }
  function $n() {
    if (An === null) {
      var e = Nt.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = An.next;
    var t = na === null ? Nt.memoizedState : na.next;
    if (t !== null)
      na = t, An = e;
    else {
      if (e === null)
        throw Nt.alternate === null ? Error(s(467)) : Error(s(310));
      An = e, e = {
        memoizedState: An.memoizedState,
        baseState: An.baseState,
        baseQueue: An.baseQueue,
        queue: An.queue,
        next: null
      }, na === null ? Nt.memoizedState = na = e : na = na.next = e;
    }
    return na;
  }
  function Uo() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function Ss(e) {
    var t = Es;
    return Es += 1, Er === null && (Er = []), e = Y0(Er, e, t), t = Nt, (na === null ? t.memoizedState : na.next) === null && (t = t.alternate, he.H = t === null || t.memoizedState === null ? km : Lm), e;
  }
  function Fo(e) {
    if (e !== null && typeof e == "object") {
      if (typeof e.then == "function") return Ss(e);
      if (e.$$typeof === W) return;
      if (e.$$typeof === ae) return ga(e);
    }
    throw Error(s(438, String(e)));
  }
  function tf(e) {
    var t = null, i = Nt.updateQueue;
    if (i !== null && (t = i.memoCache), t == null) {
      var r = Nt.alternate;
      r !== null && (r = r.updateQueue, r !== null && (r = r.memoCache, r != null && (t = {
        data: r.data.map(function(o) {
          return o.slice();
        }),
        index: 0
      })));
    }
    if (t == null && (t = { data: [], index: 0 }), i === null && (i = Uo(), Nt.updateQueue = i), i.memoCache = t, i = t.data[t.index], i === void 0)
      for (i = t.data[t.index] = Array(e), r = 0; r < e; r++)
        i[r] = Ae;
    return t.index++, i;
  }
  function Vi(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function Ho(e) {
    var t = $n();
    return nf(t, An, e);
  }
  function nf(e, t, i) {
    var r = e.queue;
    if (r === null) throw Error(s(311));
    r.lastRenderedReducer = i;
    var o = e.baseQueue, c = r.pending;
    if (c !== null) {
      if (o !== null) {
        var v = o.next;
        o.next = c.next, c.next = v;
      }
      t.baseQueue = o = c, r.pending = null;
    }
    if (c = e.baseState, o === null) e.memoizedState = c;
    else {
      t = o.next;
      var x = v = null, D = null, Q = t, ie = !1;
      do {
        var pe = Q.lane & -536870913;
        if (pe !== Q.lane ? (It & pe) === pe : (Yi & pe) === pe) {
          var j = Q.revertLane;
          if (j === 0)
            D !== null && (D = D.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: Q.action,
              hasEagerState: Q.hasEagerState,
              eagerState: Q.eagerState,
              next: null
            }), pe === Vl && (ie = !0);
          else if ((Yi & j) === j) {
            Q = Q.next, j === Vl && (ie = !0);
            continue;
          } else
            pe = {
              lane: 0,
              revertLane: Q.revertLane,
              gesture: null,
              action: Q.action,
              hasEagerState: Q.hasEagerState,
              eagerState: Q.eagerState,
              next: null
            }, D === null ? (x = D = pe, v = c) : D = D.next = pe, Nt.lanes |= j, ml |= j;
          pe = Q.action, Kl && i(c, pe), c = Q.hasEagerState ? Q.eagerState : i(c, pe);
        } else
          j = {
            lane: pe,
            revertLane: Q.revertLane,
            gesture: Q.gesture,
            action: Q.action,
            hasEagerState: Q.hasEagerState,
            eagerState: Q.eagerState,
            next: null
          }, D === null ? (x = D = j, v = c) : D = D.next = j, Nt.lanes |= pe, ml |= pe;
        Q = Q.next;
      } while (Q !== null && Q !== t);
      if (D === null ? v = c : D.next = x, !qa(c, e.memoizedState) && (aa = !0, ie && (i = yr, i !== null)))
        throw i;
      e.memoizedState = c, e.baseState = v, e.baseQueue = D, r.lastRenderedState = c;
    }
    return o === null && (r.lanes = 0), [e.memoizedState, r.dispatch];
  }
  function af(e) {
    var t = $n(), i = t.queue;
    if (i === null) throw Error(s(311));
    i.lastRenderedReducer = e;
    var r = i.dispatch, o = i.pending, c = t.memoizedState;
    if (o !== null) {
      i.pending = null;
      var v = o = o.next;
      do
        c = e(c, v.action), v = v.next;
      while (v !== o);
      qa(c, t.memoizedState) || (aa = !0), t.memoizedState = c, t.baseQueue === null && (t.baseState = c), i.lastRenderedState = c;
    }
    return [c, r];
  }
  function tm(e, t, i) {
    var r = Nt, o = $n(), c = Ht;
    if (c) {
      if (i === void 0) throw Error(s(407));
      i = i();
    } else i = t();
    var v = !qa(
      (An || o).memoizedState,
      i
    );
    if (v && (o.memoizedState = i, aa = !0), o = o.queue, sf(im.bind(null, r, o, e), [
      e
    ]), e = o.getSnapshot !== t || v || na !== null && (na.memoizedState.tag & 1) !== 0, Sr(
      e ? 9 : 8,
      { destroy: void 0 },
      am.bind(null, r, o, i, t),
      null
    ), e) {
      if (r.flags |= 2048, Cn === null) throw Error(s(349));
      c || (Yi & 127) !== 0 || nm(r, t, i);
    }
    return i;
  }
  function nm(e, t, i) {
    e.flags |= 16384, e = { getSnapshot: t, value: i }, t = Nt.updateQueue, t === null ? (t = Uo(), Nt.updateQueue = t, t.stores = [e]) : (i = t.stores, i === null ? t.stores = [e] : i.push(e));
  }
  function am(e, t, i, r) {
    t.value = i, t.getSnapshot = r, lm(t) && rm(e);
  }
  function im(e, t, i) {
    return i(function() {
      lm(t) && rm(e);
    });
  }
  function lm(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var i = t();
      return !qa(e, i);
    } catch {
      return !0;
    }
  }
  function rm(e) {
    var t = Hl(e, 2);
    t !== null && Ua(t, e, 2);
  }
  function lf(e) {
    var t = Ca();
    if (typeof e == "function") {
      var i = e;
      if (e = i(), Kl) {
        kt(!0);
        try {
          i();
        } finally {
          kt(!1);
        }
      }
    }
    return t.memoizedState = t.baseState = e, t.queue = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Vi,
      lastRenderedState: e
    }, t;
  }
  function sm(e, t, i, r) {
    return e.baseState = i, nf(
      e,
      An,
      typeof r == "function" ? r : Vi
    );
  }
  function M2(e, t, i, r, o) {
    if (jo(e)) throw Error(s(485));
    if (e = t.action, e !== null) {
      var c = {
        payload: o,
        action: e,
        next: null,
        isTransition: !0,
        status: "pending",
        value: null,
        reason: null,
        listeners: [],
        then: function(v) {
          c.listeners.push(v);
        }
      };
      he.T !== null ? i(!0) : c.isTransition = !1, r(c), i = t.pending, i === null ? (c.next = t.pending = c, om(t, c)) : (c.next = i.next, t.pending = i.next = c);
    }
  }
  function om(e, t) {
    var i = t.action, r = t.payload, o = e.state;
    if (t.isTransition) {
      var c = he.T, v = {};
      v.types = c !== null ? c.types : null, he.T = v;
      try {
        var x = i(o, r), D = he.S;
        D !== null && D(v, x), um(e, t, x);
      } catch (Q) {
        rf(e, t, Q);
      } finally {
        c !== null && v.types !== null && (c.types = v.types), he.T = c;
      }
    } else
      try {
        c = i(o, r), um(e, t, c);
      } catch (Q) {
        rf(e, t, Q);
      }
  }
  function um(e, t, i) {
    i !== null && typeof i == "object" && typeof i.then == "function" ? i.then(
      function(r) {
        cm(e, t, r);
      },
      function(r) {
        return rf(e, t, r);
      }
    ) : cm(e, t, i);
  }
  function cm(e, t, i) {
    t.status = "fulfilled", t.value = i, fm(t), e.state = i, t = e.pending, t !== null && (i = t.next, i === t ? e.pending = null : (i = i.next, t.next = i, om(e, i)));
  }
  function rf(e, t, i) {
    var r = e.pending;
    if (e.pending = null, r !== null) {
      r = r.next;
      do
        t.status = "rejected", t.reason = i, fm(t), t = t.next;
      while (t !== r);
    }
    e.action = null;
  }
  function fm(e) {
    e = e.listeners;
    for (var t = 0; t < e.length; t++) (0, e[t])();
  }
  function dm(e, t) {
    return t;
  }
  function hm(e, t) {
    if (Ht) {
      var i = Cn.formState;
      if (i !== null) {
        e: {
          var r = Nt;
          if (Ht) {
            if (_n) {
              t: {
                for (var o = _n, c = Ja; o.nodeType !== 8; ) {
                  if (!c) {
                    o = null;
                    break t;
                  }
                  if (o = ti(
                    o.nextSibling
                  ), o === null) {
                    o = null;
                    break t;
                  }
                }
                c = o.data, o = c === "F!" || c === "F" ? o : null;
              }
              if (o) {
                _n = ti(
                  o.nextSibling
                ), r = o.data === "F!";
                break e;
              }
            }
            nl(r);
          }
          r = !1;
        }
        r && (t = i[0]);
      }
    }
    return i = Ca(), i.memoizedState = i.baseState = t, r = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: dm,
      lastRenderedState: t
    }, i.queue = r, i = Dm.bind(
      null,
      Nt,
      r
    ), r.dispatch = i, r = lf(!1), c = df.bind(
      null,
      Nt,
      !1,
      r.queue
    ), r = Ca(), o = {
      state: t,
      dispatch: null,
      action: e,
      pending: null
    }, r.queue = o, i = M2.bind(
      null,
      Nt,
      o,
      c,
      i
    ), o.dispatch = i, r.memoizedState = e, [t, i, !1];
  }
  function mm(e) {
    var t = $n();
    return gm(t, An, e);
  }
  function gm(e, t, i) {
    if (t = nf(
      e,
      t,
      dm
    )[0], e = Ho(Vi)[0], typeof t == "object" && t !== null && typeof t.then == "function")
      try {
        var r = Ss(t);
      } catch (v) {
        throw v === br ? _o : v;
      }
    else r = t;
    t = $n();
    var o = t.queue, c = o.dispatch;
    return i !== t.memoizedState && (Nt.flags |= 2048, Sr(
      9,
      { destroy: void 0 },
      T2.bind(null, o, i),
      null
    )), [r, c, e];
  }
  function T2(e, t) {
    e.action = t;
  }
  function pm(e) {
    var t = $n(), i = An;
    if (i !== null)
      return gm(t, i, e);
    $n(), t = t.memoizedState, i = $n();
    var r = i.queue.dispatch;
    return i.memoizedState = e, [t, r, !1];
  }
  function Sr(e, t, i, r) {
    return e = { tag: e, create: i, deps: r, inst: t, next: null }, t = Nt.updateQueue, t === null && (t = Uo(), Nt.updateQueue = t), i = t.lastEffect, i === null ? t.lastEffect = e.next = e : (r = i.next, i.next = e, e.next = r, t.lastEffect = e), e;
  }
  function vm() {
    return $n().memoizedState;
  }
  function qo(e, t, i, r) {
    var o = Ca();
    Nt.flags |= e, o.memoizedState = Sr(
      1 | t,
      { destroy: void 0 },
      i,
      r === void 0 ? null : r
    );
  }
  function Go(e, t, i, r) {
    var o = $n();
    r = r === void 0 ? null : r;
    var c = o.memoizedState.inst;
    An !== null && r !== null && Kc(r, An.memoizedState.deps) ? o.memoizedState = Sr(t, c, i, r) : (Nt.flags |= e, o.memoizedState = Sr(
      1 | t,
      c,
      i,
      r
    ));
  }
  function ym(e, t) {
    qo(8390656, 8, e, t);
  }
  function sf(e, t) {
    Go(2048, 8, e, t);
  }
  function A2(e) {
    Nt.flags |= 4;
    var t = Nt.updateQueue;
    if (t === null)
      t = Uo(), Nt.updateQueue = t, t.events = [e];
    else {
      var i = t.events;
      i === null ? t.events = [e] : i.push(e);
    }
  }
  function bm(e) {
    var t = $n().memoizedState;
    return A2({ ref: t, nextImpl: e }), function() {
      if ((hn & 2) !== 0) throw Error(s(440));
      return t.impl.apply(void 0, arguments);
    };
  }
  function xm(e, t) {
    return Go(4, 2, e, t);
  }
  function wm(e, t) {
    return Go(4, 4, e, t);
  }
  function Em(e, t) {
    if (typeof t == "function") {
      e = e();
      var i = t(e);
      return function() {
        typeof i == "function" ? i() : t(null);
      };
    }
    if (t != null)
      return e = e(), t.current = e, function() {
        t.current = null;
      };
  }
  function Sm(e, t, i) {
    i = i != null ? i.concat([e]) : null, Go(4, 4, Em.bind(null, t, e), i);
  }
  function of() {
  }
  function Mm(e, t) {
    var i = $n();
    t = t === void 0 ? null : t;
    var r = i.memoizedState;
    return t !== null && Kc(t, r[1]) ? r[0] : (i.memoizedState = [e, t], e);
  }
  function Tm(e, t) {
    var i = $n();
    t = t === void 0 ? null : t;
    var r = i.memoizedState;
    if (t !== null && Kc(t, r[1]))
      return r[0];
    if (r = e(), Kl) {
      kt(!0);
      try {
        e();
      } finally {
        kt(!1);
      }
    }
    return i.memoizedState = [r, t], r;
  }
  function uf(e, t, i) {
    return i === void 0 || (Yi & 1073741824) !== 0 && (It & 261930) === 0 ? e.memoizedState = t : (e.memoizedState = i, e = kg(), Nt.lanes |= e, ml |= e, i);
  }
  function Am(e, t, i, r) {
    return qa(i, t) ? i : ol.current !== null ? (e = uf(e, i, r), qa(e, t) || (aa = !0), e) : (Yi & 106) === 0 || (Yi & 1073741824) !== 0 && (It & 261930) === 0 ? (aa = !0, e.memoizedState = i) : (e = kg(), Nt.lanes |= e, ml |= e, t);
  }
  function Rm(e, t, i, r, o) {
    var c = Ce.p;
    Ce.p = c !== 0 && 8 > c ? c : 8;
    var v = he.T, x = {};
    x.types = v !== null ? v.types : null, he.T = x, df(e, !1, t, i);
    try {
      var D = o(), Q = he.S;
      if (Q !== null && Q(x, D), D !== null && typeof D == "object" && typeof D.then == "function") {
        var ie = w2(
          D,
          r
        );
        Ms(
          e,
          t,
          ie,
          Va(e)
        );
      } else
        Ms(
          e,
          t,
          r,
          Va(e)
        );
    } catch (pe) {
      Ms(
        e,
        t,
        { then: function() {
        }, status: "rejected", reason: pe },
        Va()
      );
    } finally {
      Ce.p = c, v !== null && x.types !== null && (v.types = x.types), he.T = v;
    }
  }
  function R2() {
  }
  function cf(e, t, i, r) {
    if (e.tag !== 5) throw Error(s(476));
    var o = Cm(e).queue;
    Rm(
      e,
      o,
      t,
      Ze,
      i === null ? R2 : function() {
        return _m(e), i(r);
      }
    );
  }
  function Cm(e) {
    var t = e.memoizedState;
    if (t !== null) return t;
    t = {
      memoizedState: Ze,
      baseState: Ze,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Vi,
        lastRenderedState: Ze
      },
      next: null
    };
    var i = {};
    return t.next = {
      memoizedState: i,
      baseState: i,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Vi,
        lastRenderedState: i
      },
      next: null
    }, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
  }
  function _m(e) {
    var t = Cm(e);
    t.next === null && (t = e.alternate.memoizedState), Ms(
      e,
      t.next.queue,
      {},
      Va()
    );
  }
  function ff() {
    return ga(jr);
  }
  function zm() {
    return $n().memoizedState;
  }
  function Om() {
    return $n().memoizedState;
  }
  function C2(e) {
    for (var t = e.return; t !== null; ) {
      switch (t.tag) {
        case 24:
        case 3:
          var i = Va();
          e = rl(i);
          var r = sl(t, e, i);
          r !== null && (Ua(r, t, i), ys(r, t, i)), t = { cache: Fc() }, e.payload = t;
          return;
      }
      t = t.return;
    }
  }
  function _2(e, t, i) {
    var r = Va();
    i = {
      lane: r,
      revertLane: 0,
      gesture: null,
      action: i,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, jo(e) ? Nm(t, i) : (i = _c(e, t, i, r), i !== null && (Ua(i, e, r), Bm(i, t, r)));
  }
  function Dm(e, t, i) {
    var r = Va();
    Ms(e, t, i, r);
  }
  function Ms(e, t, i, r) {
    var o = {
      lane: r,
      revertLane: 0,
      gesture: null,
      action: i,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (jo(e)) Nm(t, o);
    else {
      var c = e.alternate;
      if (e.lanes === 0 && (c === null || c.lanes === 0) && (c = t.lastRenderedReducer, c !== null))
        try {
          var v = t.lastRenderedState, x = c(v, i);
          if (o.hasEagerState = !0, o.eagerState = x, qa(x, v))
            return bo(e, t, o, 0), Cn === null && yo(), !1;
        } catch {
        } finally {
        }
      if (i = _c(e, t, o, r), i !== null)
        return Ua(i, e, r), Bm(i, t, r), !0;
    }
    return !1;
  }
  function df(e, t, i, r) {
    if (r = {
      lane: 2,
      revertLane: nd(),
      gesture: null,
      action: r,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, jo(e)) {
      if (t) throw Error(s(479));
    } else
      t = _c(
        e,
        i,
        r,
        2
      ), t !== null && Ua(t, e, 2);
  }
  function jo(e) {
    var t = e.alternate;
    return e === Nt || t !== null && t === Nt;
  }
  function Nm(e, t) {
    wr = ko = !0;
    var i = e.pending;
    i === null ? t.next = t : (t.next = i.next, i.next = t), e.pending = t;
  }
  function Bm(e, t, i) {
    if ((i & 4194048) !== 0) {
      var r = t.lanes;
      r &= e.pendingLanes, i |= r, t.lanes = i, lt(e, i);
    }
  }
  var Xo = {
    readContext: ga,
    use: Fo,
    useCallback: In,
    useContext: In,
    useEffect: In,
    useImperativeHandle: In,
    useLayoutEffect: In,
    useInsertionEffect: In,
    useMemo: In,
    useReducer: In,
    useRef: In,
    useState: In,
    useDebugValue: In,
    useDeferredValue: In,
    useTransition: In,
    useSyncExternalStore: In,
    useId: In,
    useHostTransitionStatus: In,
    useFormState: In,
    useActionState: In,
    useOptimistic: In,
    useMemoCache: In,
    useCacheRefresh: In,
    useEffectEvent: In
  }, km = {
    readContext: ga,
    use: Fo,
    useCallback: function(e, t) {
      return Ca().memoizedState = [
        e,
        t === void 0 ? null : t
      ], e;
    },
    useContext: ga,
    useEffect: ym,
    useImperativeHandle: function(e, t, i) {
      i = i != null ? i.concat([e]) : null, qo(
        4194308,
        4,
        Em.bind(null, t, e),
        i
      );
    },
    useLayoutEffect: function(e, t) {
      return qo(4194308, 4, e, t);
    },
    useInsertionEffect: function(e, t) {
      qo(4, 2, e, t);
    },
    useMemo: function(e, t) {
      var i = Ca();
      t = t === void 0 ? null : t;
      var r = e();
      if (Kl) {
        kt(!0);
        try {
          e();
        } finally {
          kt(!1);
        }
      }
      return i.memoizedState = [r, t], r;
    },
    useReducer: function(e, t, i) {
      var r = Ca();
      if (i !== void 0) {
        var o = i(t);
        if (Kl) {
          kt(!0);
          try {
            i(t);
          } finally {
            kt(!1);
          }
        }
      } else o = t;
      return r.memoizedState = r.baseState = o, e = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: e,
        lastRenderedState: o
      }, r.queue = e, e = e.dispatch = _2.bind(
        null,
        Nt,
        e
      ), [r.memoizedState, e];
    },
    useRef: function(e) {
      var t = Ca();
      return e = { current: e }, t.memoizedState = e;
    },
    useState: function(e) {
      e = lf(e);
      var t = e.queue, i = Dm.bind(null, Nt, t);
      return t.dispatch = i, [e.memoizedState, i];
    },
    useDebugValue: of,
    useDeferredValue: function(e, t) {
      var i = Ca();
      return uf(i, e, t);
    },
    useTransition: function() {
      var e = lf(!1);
      return e = Rm.bind(
        null,
        Nt,
        e.queue,
        !0,
        !1
      ), Ca().memoizedState = e, [!1, e];
    },
    useSyncExternalStore: function(e, t, i) {
      var r = Nt, o = Ca();
      if (Ht) {
        if (i === void 0)
          throw Error(s(407));
        i = i();
      } else {
        if (i = t(), Cn === null)
          throw Error(s(349));
        (It & 127) !== 0 || nm(r, t, i);
      }
      o.memoizedState = i;
      var c = { value: i, getSnapshot: t };
      return o.queue = c, ym(im.bind(null, r, c, e), [
        e
      ]), r.flags |= 2048, Sr(
        9,
        { destroy: void 0 },
        am.bind(
          null,
          r,
          c,
          i,
          t
        ),
        null
      ), i;
    },
    useId: function() {
      var e = Ca(), t = Cn.identifierPrefix;
      if (Ht) {
        var i = Ei, r = wi;
        i = (r & ~(1 << 32 - De(r) - 1)).toString(32) + i, t = "_" + t + "R_" + i, i = Lo++, 0 < i && (t += "H" + i.toString(32)), t += "_";
      } else
        i = E2++, t = "_" + t + "r_" + i.toString(32) + "_";
      return e.memoizedState = t;
    },
    useHostTransitionStatus: ff,
    useFormState: hm,
    useActionState: hm,
    useOptimistic: function(e) {
      var t = Ca();
      t.memoizedState = t.baseState = e;
      var i = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return t.queue = i, t = df.bind(
        null,
        Nt,
        !0,
        i
      ), i.dispatch = t, [e, t];
    },
    useMemoCache: tf,
    useCacheRefresh: function() {
      return Ca().memoizedState = C2.bind(
        null,
        Nt
      );
    },
    useEffectEvent: function(e) {
      var t = Ca(), i = { impl: e };
      return t.memoizedState = i, function() {
        if ((hn & 2) !== 0)
          throw Error(s(440));
        return i.impl.apply(void 0, arguments);
      };
    }
  }, Lm = {
    readContext: ga,
    use: Fo,
    useCallback: Mm,
    useContext: ga,
    useEffect: sf,
    useImperativeHandle: Sm,
    useInsertionEffect: xm,
    useLayoutEffect: wm,
    useMemo: Tm,
    useReducer: Ho,
    useRef: vm,
    useState: function() {
      return Ho(Vi);
    },
    useDebugValue: of,
    useDeferredValue: function(e, t) {
      var i = $n();
      return Am(
        i,
        An.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = Ho(Vi)[0], t = $n().memoizedState;
      return [
        typeof e == "boolean" ? e : Ss(e),
        t
      ];
    },
    useSyncExternalStore: tm,
    useId: zm,
    useHostTransitionStatus: ff,
    useFormState: mm,
    useActionState: mm,
    useOptimistic: function(e, t) {
      var i = $n();
      return sm(i, An, e, t);
    },
    useMemoCache: tf,
    useCacheRefresh: Om,
    useEffectEvent: bm
  }, z2 = {
    readContext: ga,
    use: Fo,
    useCallback: Mm,
    useContext: ga,
    useEffect: sf,
    useImperativeHandle: Sm,
    useInsertionEffect: xm,
    useLayoutEffect: wm,
    useMemo: Tm,
    useReducer: af,
    useRef: vm,
    useState: function() {
      return af(Vi);
    },
    useDebugValue: of,
    useDeferredValue: function(e, t) {
      var i = $n();
      return An === null ? uf(i, e, t) : Am(
        i,
        An.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = af(Vi)[0], t = $n().memoizedState;
      return [
        typeof e == "boolean" ? e : Ss(e),
        t
      ];
    },
    useSyncExternalStore: tm,
    useId: zm,
    useHostTransitionStatus: ff,
    useFormState: pm,
    useActionState: pm,
    useOptimistic: function(e, t) {
      var i = $n();
      return An !== null ? sm(i, An, e, t) : (i.baseState = e, [e, i.queue.dispatch]);
    },
    useMemoCache: tf,
    useCacheRefresh: Om,
    useEffectEvent: bm
  };
  function hf(e, t, i, r) {
    t = e.memoizedState, i = i(r, t), i = i == null ? t : P({}, t, i), e.memoizedState = i, e.lanes === 0 && (e.updateQueue.baseState = i);
  }
  var mf = {
    enqueueSetState: function(e, t, i) {
      e = e._reactInternals;
      var r = Va(), o = rl(r);
      o.payload = t, i != null && (o.callback = i), t = sl(e, o, r), t !== null && (Ua(t, e, r), ys(t, e, r));
    },
    enqueueReplaceState: function(e, t, i) {
      e = e._reactInternals;
      var r = Va(), o = rl(r);
      o.tag = 1, o.payload = t, i != null && (o.callback = i), t = sl(e, o, r), t !== null && (Ua(t, e, r), ys(t, e, r));
    },
    enqueueForceUpdate: function(e, t) {
      e = e._reactInternals;
      var i = Va(), r = rl(i);
      r.tag = 2, t != null && (r.callback = t), t = sl(e, r, i), t !== null && (Ua(t, e, i), ys(t, e, i));
    }
  };
  function Um(e, t, i, r, o, c, v) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, c, v) : t.prototype && t.prototype.isPureReactComponent ? !cs(i, r) || !cs(o, c) : !0;
  }
  function Fm(e, t, i, r) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(i, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(i, r), t.state !== e && mf.enqueueReplaceState(t, t.state, null);
  }
  function Wl(e, t) {
    var i = t;
    if ("ref" in t) {
      i = {};
      for (var r in t)
        r !== "ref" && (i[r] = t[r]);
    }
    if (e = e.defaultProps) {
      i === t && (i = P({}, i));
      for (var o in e)
        i[o] === void 0 && (i[o] = e[o]);
    }
    return i;
  }
  function Hm(e) {
    vo(e);
  }
  function qm(e) {
    console.error(e);
  }
  function Gm(e) {
    vo(e);
  }
  function Yo(e, t) {
    try {
      var i = e.onUncaughtError;
      i(t.value, { componentStack: t.stack });
    } catch (r) {
      setTimeout(function() {
        throw r;
      });
    }
  }
  function jm(e, t, i) {
    try {
      var r = e.onCaughtError;
      r(i.value, {
        componentStack: i.stack,
        errorBoundary: t.tag === 1 ? t.stateNode : null
      });
    } catch (o) {
      setTimeout(function() {
        throw o;
      });
    }
  }
  function gf(e, t, i) {
    return i = rl(i), i.tag = 3, i.payload = { element: null }, i.callback = function() {
      Yo(e, t);
    }, i;
  }
  function Xm(e) {
    return e = rl(e), e.tag = 3, e;
  }
  function Ym(e, t, i, r) {
    var o = i.type.getDerivedStateFromError;
    if (typeof o == "function") {
      var c = r.value;
      e.payload = function() {
        return o(c);
      }, e.callback = function() {
        jm(t, i, r);
      };
    }
    var v = i.stateNode;
    v !== null && typeof v.componentDidCatch == "function" && (e.callback = function() {
      jm(t, i, r), typeof o != "function" && (gl === null ? gl = /* @__PURE__ */ new Set([this]) : gl.add(this));
      var x = r.stack;
      this.componentDidCatch(r.value, {
        componentStack: x !== null ? x : ""
      });
    });
  }
  function O2(e, t, i, r, o) {
    if (i.flags |= 32768, r !== null && typeof r == "object" && typeof r.then == "function") {
      if (t = i.alternate, t !== null && Xl(
        t,
        i,
        o,
        !0
      ), i = pa.current, i !== null) {
        switch (i.tag) {
          case 31:
          case 13:
          case 19:
            return Sa === null ? fu() : i.alternate === null && Qn === 0 && (Qn = 3), i.flags &= -257, i.flags |= 65536, i.lanes = o, r === zo ? i.flags |= 16384 : (t = i.updateQueue, t === null ? i.updateQueue = /* @__PURE__ */ new Set([r]) : t.add(r), Jf(e, r, o)), !1;
          case 22:
            return i.flags |= 65536, r === zo ? i.flags |= 16384 : (t = i.updateQueue, t === null ? (t = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([r])
            }, i.updateQueue = t) : (i = t.retryQueue, i === null ? t.retryQueue = /* @__PURE__ */ new Set([r]) : i.add(r)), Jf(e, r, o)), !1;
        }
        throw Error(s(435, i.tag));
      }
      return Jf(e, r, o), fu(), !1;
    }
    if (Ht)
      return t = pa.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = o, r !== Bc && (e = Error(s(422), { cause: r }), hs(Ka(e, i)))) : (r !== Bc && (t = Error(s(423), {
        cause: r
      }), hs(
        Ka(t, i)
      )), e = e.current.alternate, e.flags |= 65536, o &= -o, e.lanes |= o, r = Ka(r, i), o = gf(
        e.stateNode,
        r,
        o
      ), Yc(e, o), Qn !== 4 && (Qn = 2)), !1;
    var c = Error(s(520), { cause: r });
    if (c = Ka(c, i), Ds === null ? Ds = [c] : Ds.push(c), Qn !== 4 && (Qn = 2), t === null) return !0;
    r = Ka(r, i), i = t;
    do {
      switch (i.tag) {
        case 3:
          return i.flags |= 65536, e = o & -o, i.lanes |= e, e = gf(i.stateNode, r, e), Yc(i, e), !1;
        case 1:
          if (t = i.type, c = i.stateNode, (i.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || c !== null && typeof c.componentDidCatch == "function" && (gl === null || !gl.has(c))))
            return i.flags |= 65536, o &= -o, i.lanes |= o, o = Xm(o), Ym(
              o,
              e,
              i,
              r
            ), Yc(i, o), !1;
          break;
        case 22:
          if (i.memoizedState !== null)
            return i.flags |= 65536, !1;
      }
      i = i.return;
    } while (i !== null);
    return !1;
  }
  var pf = Error(s(461)), aa = !1;
  function sa(e, t, i, r) {
    t.child = e === null ? Q0(t, null, i, r) : Zl(
      t,
      e.child,
      i,
      r
    );
  }
  function Vm(e, t, i, r, o) {
    i = i.render;
    var c = t.ref;
    if ("ref" in r) {
      var v = {};
      for (var x in r)
        x !== "ref" && (v[x] = r[x]);
    } else v = r;
    return Yl(t), r = Wc(
      e,
      t,
      i,
      v,
      c,
      o
    ), x = $c(), e !== null && !aa ? (Jc(e, t, o), Pi(e, t, o)) : (Ht && x && So(t), t.flags |= 1, sa(e, t, r, o), t.child);
  }
  function Pm(e, t, i, r, o) {
    if (e === null) {
      var c = i.type;
      return typeof c == "function" && !zc(c) && c.defaultProps === void 0 && i.compare === null ? (t.tag = 15, t.type = c, Im(
        e,
        t,
        c,
        r,
        o
      )) : (e = wo(
        i.type,
        null,
        r,
        t,
        t.mode,
        o
      ), e.ref = t.ref, e.return = t, t.child = e);
    }
    if (c = e.child, !Mf(e, o)) {
      var v = c.memoizedProps;
      if (i = i.compare, i = i !== null ? i : cs, i(v, r) && e.ref === t.ref)
        return Pi(e, t, o);
    }
    return t.flags |= 1, e = qi(c, r), e.ref = t.ref, e.return = t, t.child = e;
  }
  function Im(e, t, i, r, o) {
    if (e !== null) {
      var c = e.memoizedProps;
      if (cs(c, r) && e.ref === t.ref)
        if (aa = !1, t.pendingProps = r = c, Mf(e, o))
          (e.flags & 131072) !== 0 && (aa = !0);
        else
          return t.lanes = e.lanes, Pi(e, t, o);
    }
    return vf(
      e,
      t,
      i,
      r,
      o
    );
  }
  function Qm(e, t, i, r) {
    var o = r.children, c = e !== null ? e.memoizedState : null;
    if (e === null && t.stateNode === null && (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), r.mode === "hidden") {
      if ((t.flags & 128) !== 0) {
        if (c = c !== null ? c.baseLanes | i : i, e !== null) {
          for (r = t.child = e.child, o = 0; r !== null; )
            o = o | r.lanes | r.childLanes, r = r.sibling;
          r = o & ~c;
        } else r = 0, t.child = null;
        return Zm(
          e,
          t,
          c,
          i,
          r
        );
      }
      if ((i & 536870912) !== 0)
        t.memoizedState = { baseLanes: 0, cachePool: null }, e !== null && Co(
          t,
          c !== null ? c.cachePool : null
        ), c !== null ? W0(t, c) : Pc(), $0(t);
      else
        return r = t.lanes = 536870912, Zm(
          e,
          t,
          c !== null ? c.baseLanes | i : i,
          i,
          r
        );
    } else
      c !== null ? (Co(t, c.cachePool), W0(t, c), cl(), t.memoizedState = null) : (e !== null && Co(t, null), Pc(), cl());
    return sa(e, t, o, i), t.child;
  }
  function Ts(e, t) {
    return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), t.sibling;
  }
  function Zm(e, t, i, r, o) {
    var c = qc();
    return c = c === null ? null : { parent: ta._currentValue, pool: c }, t.memoizedState = {
      baseLanes: i,
      cachePool: c
    }, e !== null && Co(t, null), Pc(), $0(t), e !== null && Xl(e, t, r, !0), t.childLanes = o, null;
  }
  function Vo(e, t) {
    return t = Po(
      { mode: t.mode, children: t.children },
      e.mode
    ), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function Km(e, t, i) {
    return Zl(t, e.child, null, i), e = Vo(t, t.pendingProps), e.flags |= 2, Ga(t), t.memoizedState = null, e;
  }
  function D2(e, t, i) {
    var r = t.pendingProps, o = (t.flags & 128) !== 0;
    if (t.flags &= -129, e === null) {
      if (Ht) {
        if (r.mode === "hidden")
          return e = Vo(t, r), t.lanes = 536870912, e.memoizedState = { baseLanes: 0, cachePool: null }, Ts(null, e);
        if (Qc(t), (e = _n) ? (e = Ep(
          e,
          Ja
        ), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: el !== null ? { id: wi, overflow: Ei } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, i = N0(e), i.return = t, t.child = i, ca = t, _n = null)) : e = null, e === null) throw nl(t);
        return t.lanes = 536870912, null;
      }
      return Vo(t, r);
    }
    var c = e.memoizedState;
    if (c !== null) {
      var v = c.dehydrated;
      if (Qc(t), o)
        if (t.flags & 256)
          t.flags &= -257, t = Km(
            e,
            t,
            i
          );
        else if (t.memoizedState !== null)
          t.child = e.child, t.flags |= 128, t = null;
        else throw Error(s(558));
      else if (aa || Xl(e, t, i, !1), o = (i & e.childLanes) !== 0, aa || o) {
        if (ol.current === null) {
          if (r = Cn, r !== null && (v = Kn(r, i), v !== 0 && v !== c.retryLane))
            throw c.retryLane = v, Hl(e, v), Ua(r, e, v), pf;
          fu();
        }
        t = Km(
          e,
          t,
          i
        );
      } else
        e = c.treeContext, _n = ti(v.nextSibling), ca = t, Ht = !0, tl = null, Ja = !1, e !== null && L0(t, e), t = Vo(t, r), t.flags |= 134221824;
      return t;
    }
    return e = qi(e.child, {
      mode: r.mode,
      children: r.children
    }), e.ref = t.ref, t.child = e, e.return = t, e;
  }
  function Mr(e, t) {
    var i = t.ref;
    if (i === null)
      e !== null && e.ref !== null && (t.flags |= 4194816);
    else {
      if (typeof i != "function" && typeof i != "object")
        throw Error(s(284));
      (e === null || e.ref !== i) && (t.flags |= 4194816);
    }
  }
  function vf(e, t, i, r, o) {
    return Yl(t), i = Wc(
      e,
      t,
      i,
      r,
      void 0,
      o
    ), r = $c(), e !== null && !aa ? (Jc(e, t, o), Pi(e, t, o)) : (Ht && r && So(t), t.flags |= 1, sa(e, t, i, o), t.child);
  }
  function Wm(e, t, i, r, o, c) {
    return Yl(t), t.updateQueue = null, i = em(
      t,
      r,
      i,
      o
    ), J0(e), r = $c(), e !== null && !aa ? (Jc(e, t, c), Pi(e, t, c)) : (Ht && r && So(t), t.flags |= 1, sa(e, t, i, c), t.child);
  }
  function $m(e, t, i, r, o) {
    if (Yl(t), t.stateNode === null) {
      var c = mr, v = i.contextType;
      typeof v == "object" && v !== null && (c = ga(v)), c = new i(r, c), t.memoizedState = c.state !== null && c.state !== void 0 ? c.state : null, c.updater = mf, t.stateNode = c, c._reactInternals = t, c = t.stateNode, c.props = r, c.state = t.memoizedState, c.refs = {}, jc(t), v = i.contextType, c.context = typeof v == "object" && v !== null ? ga(v) : mr, c.state = t.memoizedState, v = i.getDerivedStateFromProps, typeof v == "function" && (hf(
        t,
        i,
        v,
        r
      ), c.state = t.memoizedState), typeof i.getDerivedStateFromProps == "function" || typeof c.getSnapshotBeforeUpdate == "function" || typeof c.UNSAFE_componentWillMount != "function" && typeof c.componentWillMount != "function" || (v = c.state, typeof c.componentWillMount == "function" && c.componentWillMount(), typeof c.UNSAFE_componentWillMount == "function" && c.UNSAFE_componentWillMount(), v !== c.state && mf.enqueueReplaceState(c, c.state, null), xs(t, r, c, o), bs(), c.state = t.memoizedState), typeof c.componentDidMount == "function" && (t.flags |= 4194308), r = !0;
    } else if (e === null) {
      c = t.stateNode;
      var x = t.memoizedProps, D = Wl(i, x);
      c.props = D;
      var Q = c.context, ie = i.contextType;
      v = mr, typeof ie == "object" && ie !== null && (v = ga(ie));
      var pe = i.getDerivedStateFromProps;
      ie = typeof pe == "function" || typeof c.getSnapshotBeforeUpdate == "function", x = t.pendingProps !== x, ie || typeof c.UNSAFE_componentWillReceiveProps != "function" && typeof c.componentWillReceiveProps != "function" || (x || Q !== v) && Fm(
        t,
        c,
        r,
        v
      ), ll = !1;
      var j = t.memoizedState;
      c.state = j, xs(t, r, c, o), bs(), Q = t.memoizedState, x || j !== Q || ll ? (typeof pe == "function" && (hf(
        t,
        i,
        pe,
        r
      ), Q = t.memoizedState), (D = ll || Um(
        t,
        i,
        D,
        r,
        j,
        Q,
        v
      )) ? (ie || typeof c.UNSAFE_componentWillMount != "function" && typeof c.componentWillMount != "function" || (typeof c.componentWillMount == "function" && c.componentWillMount(), typeof c.UNSAFE_componentWillMount == "function" && c.UNSAFE_componentWillMount()), typeof c.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof c.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = Q), c.props = r, c.state = Q, c.context = v, r = D) : (typeof c.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
    } else {
      c = t.stateNode, Xc(e, t), v = t.memoizedProps, ie = Wl(i, v), c.props = ie, pe = t.pendingProps, j = c.context, Q = i.contextType, D = mr, typeof Q == "object" && Q !== null && (D = ga(Q)), x = i.getDerivedStateFromProps, (Q = typeof x == "function" || typeof c.getSnapshotBeforeUpdate == "function") || typeof c.UNSAFE_componentWillReceiveProps != "function" && typeof c.componentWillReceiveProps != "function" || (v !== pe || j !== D) && Fm(
        t,
        c,
        r,
        D
      ), ll = !1, j = t.memoizedState, c.state = j, xs(t, r, c, o), bs();
      var ne = t.memoizedState;
      v !== pe || j !== ne || ll || e !== null && e.dependencies !== null && Ao(e.dependencies) ? (typeof x == "function" && (hf(
        t,
        i,
        x,
        r
      ), ne = t.memoizedState), (ie = ll || Um(
        t,
        i,
        ie,
        r,
        j,
        ne,
        D
      ) || e !== null && e.dependencies !== null && Ao(e.dependencies)) ? (Q || typeof c.UNSAFE_componentWillUpdate != "function" && typeof c.componentWillUpdate != "function" || (typeof c.componentWillUpdate == "function" && c.componentWillUpdate(r, ne, D), typeof c.UNSAFE_componentWillUpdate == "function" && c.UNSAFE_componentWillUpdate(
        r,
        ne,
        D
      )), typeof c.componentDidUpdate == "function" && (t.flags |= 4), typeof c.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof c.componentDidUpdate != "function" || v === e.memoizedProps && j === e.memoizedState || (t.flags |= 4), typeof c.getSnapshotBeforeUpdate != "function" || v === e.memoizedProps && j === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = ne), c.props = r, c.state = ne, c.context = D, r = ie) : (typeof c.componentDidUpdate != "function" || v === e.memoizedProps && j === e.memoizedState || (t.flags |= 4), typeof c.getSnapshotBeforeUpdate != "function" || v === e.memoizedProps && j === e.memoizedState || (t.flags |= 1024), r = !1);
    }
    return c = r, Mr(e, t), r = (t.flags & 128) !== 0, c || r ? (c = t.stateNode, i = r && typeof i.getDerivedStateFromError != "function" ? null : c.render(), t.flags |= 1, e !== null && r ? (t.child = Zl(
      t,
      e.child,
      null,
      o
    ), t.child = Zl(
      t,
      null,
      i,
      o
    )) : sa(e, t, i, o), t.memoizedState = c.state, e = t.child) : e = Pi(
      e,
      t,
      o
    ), e;
  }
  function Jm(e, t, i, r) {
    return Gl(), t.flags |= 256, sa(e, t, i, r), t.child;
  }
  var yf = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function bf(e) {
    return { baseLanes: e, cachePool: j0() };
  }
  function xf(e, t, i) {
    return e = e !== null ? e.childLanes & ~i : 0, t && (e |= Ya), e;
  }
  function eg(e, t, i) {
    var r = t.pendingProps, o = !1, c = (t.flags & 128) !== 0, v;
    if ((v = c) || (v = e !== null && e.memoizedState === null ? !1 : (va.current & 2) !== 0), v && (o = !0, t.flags &= -129), v = (t.flags & 32) !== 0, t.flags &= -33, e === null) {
      if (Ht) {
        if (o ? ul(t) : cl(), (e = _n) ? (e = Ep(
          e,
          Ja
        ), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: el !== null ? { id: wi, overflow: Ei } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, i = N0(e), i.return = t, t.child = i, ca = t, _n = null)) : e = null, e === null) throw nl(t);
        return bd(e) ? t.lanes = 32 : t.lanes = 536870912, null;
      }
      return c = r.children, r = r.fallback, o ? (cl(), o = t.mode, c = Po(
        { mode: "hidden", children: c },
        o
      ), r = ql(
        r,
        o,
        i,
        null
      ), c.return = t, r.return = t, c.sibling = r, t.child = c, r = t.child, r.memoizedState = bf(i), r.childLanes = xf(
        e,
        v,
        i
      ), t.memoizedState = yf, Ts(null, r)) : (ul(t), wf(t, c));
    }
    var x = e.memoizedState;
    if (x !== null) {
      var D = x.dehydrated;
      if (D !== null)
        return N2(
          e,
          t,
          c,
          v,
          r,
          D,
          x,
          i
        );
    }
    return o ? (cl(), o = r.fallback, c = t.mode, x = e.child, D = x.sibling, r = qi(x, {
      mode: "hidden",
      children: r.children
    }), r.subtreeFlags = x.subtreeFlags & 1206910976, D !== null ? o = qi(D, o) : (o = ql(
      o,
      c,
      i,
      null
    ), o.flags |= 2), o.return = t, r.return = t, r.sibling = o, t.child = r, Ts(null, r), r = t.child, o = e.child.memoizedState, o === null ? o = bf(i) : (c = o.cachePool, c !== null ? (x = ta._currentValue, c = c.parent !== x ? { parent: x, pool: x } : c) : c = j0(), o = {
      baseLanes: o.baseLanes | i,
      cachePool: c
    }), r.memoizedState = o, r.childLanes = xf(
      e,
      v,
      i
    ), t.memoizedState = yf, Ts(e.child, r)) : (ul(t), i = e.child, e = i.sibling, i = qi(i, {
      mode: "visible",
      children: r.children
    }), i.return = t, i.sibling = null, e !== null && (v = t.deletions, v === null ? (t.deletions = [e], t.flags |= 16) : v.push(e)), t.child = i, t.memoizedState = null, i);
  }
  function wf(e, t) {
    return t = Po(
      { mode: "visible", children: t },
      e.mode
    ), t.return = e, e.child = t;
  }
  function Po(e, t) {
    return e = Na(22, e, null, t), e.lanes = 0, e;
  }
  function Io(e, t, i) {
    return Zl(t, e.child, null, i), e = wf(
      t,
      t.pendingProps.children
    ), e.flags |= 2, t.memoizedState = null, e;
  }
  function N2(e, t, i, r, o, c, v, x) {
    if (i)
      return t.flags & 256 ? (ul(t), t.flags &= -257, Io(
        e,
        t,
        x
      )) : t.memoizedState !== null ? (cl(), t.child = e.child, t.flags |= 128, null) : (cl(), c = o.fallback, v = t.mode, o = Po(
        { mode: "visible", children: o.children },
        v
      ), c = ql(
        c,
        v,
        x,
        null
      ), c.flags |= 2, o.return = t, c.return = t, o.sibling = c, t.child = o, Zl(t, e.child, null, x), o = t.child, o.memoizedState = bf(x), o.childLanes = xf(
        e,
        r,
        x
      ), t.memoizedState = yf, Ts(null, o));
    if (ul(t), bd(c)) {
      if (r = c.nextSibling && c.nextSibling.dataset, r) var D = r.dgst;
      return r = D, r !== "" && (o = Error(s(419)), o.stack = "", o.digest = r, hs({ value: o, source: null, stack: null })), Io(
        e,
        t,
        x
      );
    }
    if (aa || Xl(e, t, x, !1), r = (x & e.childLanes) !== 0, aa || r) {
      if (ol.current !== null)
        return Io(
          e,
          t,
          x
        );
      if (r = Cn, r !== null && (o = Kn(
        r,
        x
      ), o !== 0 && o !== v.retryLane))
        throw v.retryLane = o, Hl(e, o), Ua(r, e, o), pf;
      return yd(c) || fu(), Io(
        e,
        t,
        x
      );
    }
    return yd(c) ? (t.flags |= 192, t.child = e.child, null) : (e = v.treeContext, _n = ti(c.nextSibling), ca = t, Ht = !0, tl = null, Ja = !1, e !== null && L0(t, e), t = wf(
      t,
      o.children
    ), t.flags |= 134221824, t);
  }
  function tg(e, t, i) {
    e.lanes |= t;
    var r = e.alternate;
    r !== null && (r.lanes |= t), To(e.return, t, i);
  }
  function ng(e) {
    for (var t = null; e !== null; ) {
      var i = e.alternate;
      i !== null && Bo(i) === null && (t = e), e = e.sibling;
    }
    return t;
  }
  function Qo(e, t, i, r, o, c) {
    var v = e.memoizedState;
    v === null ? e.memoizedState = {
      isBackwards: t,
      rendering: null,
      renderingStartTime: 0,
      last: r,
      tail: i,
      tailMode: o,
      treeForkCount: c
    } : (v.isBackwards = t, v.rendering = null, v.renderingStartTime = 0, v.last = r, v.tail = i, v.tailMode = o, v.treeForkCount = c);
  }
  function Ef(e) {
    var t = e.child;
    for (e.child = null; t !== null; ) {
      var i = t.sibling;
      t.sibling = e.child, e.child = t, t = i;
    }
  }
  function Sf(e, t, i) {
    var r = t.pendingProps, o = r.revealOrder, c = r.tail;
    r = r.children;
    var v = va.current;
    if (t.flags & 128)
      return ws(t, v), null;
    var x = (v & 2) !== 0;
    if (x ? (v = v & 1 | 2, t.flags |= 128) : v &= 1, ws(t, v), o === "backwards" && e !== null ? (Ef(e), sa(e, t, r, i), Ef(e)) : sa(e, t, r, i), r = Ht ? ds : 0, !x && e !== null && (e.flags & 128) !== 0)
      e: for (e = t.child; e !== null; ) {
        if (e.tag === 13)
          e.memoizedState !== null && tg(e, i, t);
        else if (e.tag === 19)
          tg(e, i, t);
        else if (e.child !== null) {
          e.child.return = e, e = e.child;
          continue;
        }
        if (e === t) break e;
        for (; e.sibling === null; ) {
          if (e.return === null || e.return === t)
            break e;
          e = e.return;
        }
        e.sibling.return = e.return, e = e.sibling;
      }
    switch (o) {
      case "backwards":
        i = ng(t.child), i === null ? (o = t.child, t.child = null) : (o = i.sibling, i.sibling = null, Ef(t)), Qo(
          t,
          !0,
          o,
          null,
          c,
          r
        );
        break;
      case "unstable_legacy-backwards":
        for (i = null, o = t.child, t.child = null; o !== null; ) {
          if (e = o.alternate, e !== null && Bo(e) === null) {
            t.child = o;
            break;
          }
          e = o.sibling, o.sibling = i, i = o, o = e;
        }
        Qo(
          t,
          !0,
          i,
          null,
          c,
          r
        );
        break;
      case "together":
        Qo(
          t,
          !1,
          null,
          null,
          void 0,
          r
        );
        break;
      case "independent":
        t.memoizedState = null;
        break;
      default:
        i = ng(t.child), i === null ? (o = t.child, t.child = null) : (o = i.sibling, i.sibling = null), Qo(
          t,
          !1,
          o,
          i,
          c,
          r
        );
    }
    return t.child;
  }
  function ag(e, t, i) {
    var r = t.pendingProps;
    return al(t, t.type, r.value), sa(e, t, r.children, i), t.child;
  }
  function Pi(e, t, i) {
    if (e !== null && (t.dependencies = e.dependencies), ml |= t.lanes, (i & t.childLanes) === 0)
      if (e !== null) {
        if (Xl(
          e,
          t,
          i,
          !1
        ), (i & t.childLanes) === 0)
          return null;
      } else return null;
    if (e !== null && t.child !== e.child)
      throw Error(s(153));
    if (t.child !== null) {
      for (e = t.child, i = qi(e, e.pendingProps), t.child = i, i.return = t; e.sibling !== null; )
        e = e.sibling, i = i.sibling = qi(e, e.pendingProps), i.return = t;
      i.sibling = null;
    }
    return t.child;
  }
  function Mf(e, t) {
    return (e.lanes & t) !== 0 ? !0 : (e = e.dependencies, !!(e !== null && Ao(e)));
  }
  function B2(e, t, i) {
    switch (t.tag) {
      case 3:
        Le(t, t.stateNode.containerInfo), al(t, ta, e.memoizedState.cache), Gl();
        break;
      case 27:
      case 5:
        tt(t);
        break;
      case 4:
        Le(t, t.stateNode.containerInfo);
        break;
      case 10:
        al(
          t,
          t.type,
          t.memoizedProps.value
        );
        break;
      case 31:
        if (t.memoizedState !== null)
          return t.flags |= 128, Qc(t), null;
        break;
      case 13:
        var r = t.memoizedState;
        if (r !== null) {
          if (r.dehydrated !== null)
            return ul(t), t.flags |= 128, null;
          r = Xl(
            e,
            t,
            i,
            !1
          );
          var o = t.child.childLanes;
          return r || (i & o) !== 0 ? eg(e, t, i) : (ul(t), e = Pi(
            e,
            t,
            i
          ), e !== null ? e.sibling : null);
        }
        ul(t);
        break;
      case 19:
        if (t.flags & 128)
          return Sf(
            e,
            t,
            i
          );
        if (o = (e.flags & 128) !== 0, r = (i & t.childLanes) !== 0, r || (Xl(
          e,
          t,
          i,
          !1
        ), r = (i & t.childLanes) !== 0), o) {
          if (r)
            return Sf(
              e,
              t,
              i
            );
          t.flags |= 128;
        }
        if (o = t.memoizedState, o !== null && (o.rendering = null, o.tail = null, o.lastEffect = null), ws(t, va.current), r) break;
        return null;
      case 22:
        return t.lanes = 0, Qm(
          e,
          t,
          i,
          t.pendingProps
        );
      case 24:
        al(t, ta, e.memoizedState.cache);
    }
    return Pi(e, t, i);
  }
  function ig(e, t, i) {
    if (e !== null)
      if (e.memoizedProps !== t.pendingProps)
        aa = !0;
      else {
        if (!Mf(e, i) && (t.flags & 128) === 0)
          return aa = !1, B2(
            e,
            t,
            i
          );
        aa = (e.flags & 131072) !== 0;
      }
    else
      aa = !1, Ht && (t.flags & 1048576) !== 0 && k0(t, ds, t.index);
    switch (t.lanes = 0, t.tag) {
      case 16:
        e: {
          var r = t.pendingProps;
          if (e = Il(t.elementType), t.type = e, typeof e == "function")
            zc(e) ? (r = Wl(e, r), t.tag = 1, t = $m(
              null,
              t,
              e,
              r,
              i
            )) : (t.tag = 0, t = vf(
              null,
              t,
              e,
              r,
              i
            ));
          else {
            if (e != null) {
              var o = e.$$typeof;
              if (o === L) {
                t.tag = 11, t = Vm(
                  null,
                  t,
                  e,
                  r,
                  i
                );
                break e;
              } else if (o === se) {
                t.tag = 14, t = Pm(
                  null,
                  t,
                  e,
                  r,
                  i
                );
                break e;
              } else if (o === ae) {
                t.tag = 10, t.type = e, t = ag(
                  null,
                  t,
                  i
                );
                break e;
              }
            }
            throw t = _e(e) || e, Error(s(306, t, ""));
          }
        }
        return t;
      case 0:
        return vf(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 1:
        return r = t.type, o = Wl(
          r,
          t.pendingProps
        ), $m(
          e,
          t,
          r,
          o,
          i
        );
      case 3:
        e: {
          if (Le(
            t,
            t.stateNode.containerInfo
          ), e === null) throw Error(s(387));
          r = t.pendingProps;
          var c = t.memoizedState;
          o = c.element, Xc(e, t), xs(t, r, null, i);
          var v = t.memoizedState;
          if (r = v.cache, al(t, ta, r), r !== c.cache && Uc(
            t,
            [ta],
            i,
            !0
          ), bs(), r = v.element, c.isDehydrated)
            if (c = {
              element: r,
              isDehydrated: !1,
              cache: v.cache
            }, t.updateQueue.baseState = c, t.memoizedState = c, t.flags & 256) {
              t = Jm(
                e,
                t,
                r,
                i
              );
              break e;
            } else if (r !== o) {
              o = Ka(
                Error(s(424)),
                t
              ), hs(o), t = Jm(
                e,
                t,
                r,
                i
              );
              break e;
            } else {
              switch (e = t.stateNode.containerInfo, e.nodeType) {
                case 9:
                  e = e.body;
                  break;
                default:
                  e = e.nodeName === "HTML" ? e.ownerDocument.body : e;
              }
              for (_n = ti(e.firstChild), ca = t, Ht = !0, tl = null, Ja = !0, i = Q0(
                t,
                null,
                r,
                i
              ), t.child = i; i; )
                i.flags = i.flags & -3 | 134221824, i = i.sibling;
            }
          else {
            if (Gl(), r === o) {
              t = Pi(
                e,
                t,
                i
              );
              break e;
            }
            sa(e, t, r, i);
          }
          t = t.child;
        }
        return t;
      case 26:
        return Mr(e, t), e === null ? (i = _p(
          t.type,
          null,
          t.pendingProps,
          null
        )) ? t.memoizedState = i : Ht || (t.stateNode = op(
          t.type,
          t.pendingProps,
          fe.current,
          t
        )) : t.memoizedState = _p(
          t.type,
          e.memoizedProps,
          t.pendingProps,
          e.memoizedState
        ), null;
      case 27:
        return tt(t), e === null && Ht && (r = t.stateNode = Tp(
          t.type,
          t.pendingProps,
          fe.current
        ), ca = t, Ja = !0, o = _n, yl(t.type) ? (xd = o, _n = ti(r.firstChild)) : _n = o), sa(
          e,
          t,
          t.pendingProps.children,
          i
        ), Mr(e, t), e === null && (t.flags |= 4194304), t.child;
      case 5:
        return e === null && Ht && ((o = r = _n) && (r = Cx(
          r,
          t.type,
          t.pendingProps,
          Ja
        ), r !== null ? (t.stateNode = r, ca = t, _n = ti(r.firstChild), Ja = !1, o = !0) : o = !1), o || nl(t)), tt(t), o = t.type, c = t.pendingProps, v = e !== null ? e.memoizedProps : null, r = c.children, fd(o, c) ? r = null : v !== null && fd(o, v) && (t.flags |= 32), t.memoizedState !== null && (o = Wc(
          e,
          t,
          S2,
          null,
          null,
          i
        ), jr._currentValue = o), Mr(e, t), sa(e, t, r, i), t.child;
      case 6:
        return e === null && Ht && ((e = i = _n) && (i = _x(
          i,
          t.pendingProps,
          Ja
        ), i !== null ? (t.stateNode = i, ca = t, _n = null, e = !0) : e = !1), e || nl(t)), null;
      case 13:
        return eg(e, t, i);
      case 4:
        return Le(
          t,
          t.stateNode.containerInfo
        ), r = t.pendingProps, e === null ? t.child = Zl(
          t,
          null,
          r,
          i
        ) : sa(e, t, r, i), t.child;
      case 11:
        return Vm(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 7:
        return r = t.pendingProps, Mr(e, t), sa(e, t, r, i), t.child;
      case 8:
        return sa(
          e,
          t,
          t.pendingProps.children,
          i
        ), t.child;
      case 12:
        return sa(
          e,
          t,
          t.pendingProps.children,
          i
        ), t.child;
      case 10:
        return ag(e, t, i);
      case 9:
        return o = t.type._context, r = t.pendingProps.children, Yl(t), o = ga(o), r = r(o), t.flags |= 1, sa(e, t, r, i), t.child;
      case 14:
        return Pm(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 15:
        return Im(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 19:
        return Sf(e, t, i);
      case 31:
        return D2(e, t, i);
      case 22:
        return Qm(
          e,
          t,
          i,
          t.pendingProps
        );
      case 24:
        return Yl(t), r = ga(ta), e === null ? (o = qc(), o === null && (o = Cn, c = Fc(), o.pooledCache = c, c.refCount++, c !== null && (o.pooledCacheLanes |= i), o = c), t.memoizedState = { parent: r, cache: o }, jc(t), al(t, ta, o)) : ((e.lanes & i) !== 0 && (Xc(e, t), xs(t, null, null, i), bs()), o = e.memoizedState, c = t.memoizedState, o.parent !== r ? (o = { parent: r, cache: r }, t.memoizedState = o, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = o), al(t, ta, r)) : (r = c.cache, al(t, ta, r), r !== o.cache && Uc(
          t,
          [ta],
          i,
          !0
        ))), sa(
          e,
          t,
          t.pendingProps.children,
          i
        ), t.child;
      case 30:
        return t.stateNode === null && (t.stateNode = {
          autoName: null,
          paired: null,
          clones: null,
          ref: null
        }), r = t.pendingProps, r.name != null && r.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : Ht && So(t), e !== null && e.memoizedProps.name !== r.name ? t.flags |= 4194816 : Mr(e, t), sa(e, t, r.children, i), t.child;
      case 29:
        throw t.pendingProps;
    }
    throw Error(s(156, t.tag));
  }
  function Ii(e) {
    e.flags |= 4;
  }
  function Tf(e, t, i, r, o) {
    var c;
    if ((c = (e.mode & 32) !== 0) && (c = i === null ? Np(t, r) : Np(t, r) && (r.src !== i.src || r.srcSet !== i.srcSet)), c) {
      if (e.flags |= 16777216, (o & 335544128) === o)
        if (e.stateNode.complete) e.flags |= 8192;
        else if (Hg()) e.flags |= 8192;
        else
          throw Ql = zo, Gc;
    } else e.flags &= -16777217;
  }
  function lg(e, t) {
    if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0)
      e.flags &= -16777217;
    else if (e.flags |= 16777216, !Bp(t))
      if (Hg()) e.flags |= 8192;
      else
        throw Ql = zo, Gc;
  }
  function Zo(e, t) {
    t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag !== 22 ? wa() : 536870912, e.lanes |= t, _r |= t);
  }
  function As(e, t) {
    if (!Ht)
      switch (e.tailMode) {
        case "visible":
          break;
        case "collapsed":
          for (var i = e.tail, r = null; i !== null; )
            i.alternate !== null && (r = i), i = i.sibling;
          r === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : r.sibling = null;
          break;
        default:
          for (t = e.tail, i = null; t !== null; )
            t.alternate !== null && (i = t), t = t.sibling;
          i === null ? e.tail = null : i.sibling = null;
      }
  }
  function zn(e) {
    var t = e.alternate !== null && e.alternate.child === e.child, i = 0, r = 0;
    if (t)
      for (var o = e.child; o !== null; )
        i |= o.lanes | o.childLanes, r |= o.subtreeFlags & 1206910976, r |= o.flags & 1206910976, o.return = e, o = o.sibling;
    else
      for (o = e.child; o !== null; )
        i |= o.lanes | o.childLanes, r |= o.subtreeFlags, r |= o.flags, o.return = e, o = o.sibling;
    return e.subtreeFlags |= r, e.childLanes = i, t;
  }
  function k2(e, t, i) {
    var r = t.pendingProps;
    switch (Nc(t), t.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return zn(t), null;
      case 1:
        return zn(t), null;
      case 3:
        return i = t.stateNode, r = null, e !== null && (r = e.memoizedState.cache), t.memoizedState.cache !== r && (t.flags |= 2048), Xi(ta), qe(), i.pendingContext && (i.context = i.pendingContext, i.pendingContext = null), (e === null || e.child === null) && (vr(t) ? Ii(t) : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, kc())), zn(t), null;
      case 26:
        var o = t.type, c = t.memoizedState;
        return e === null ? (Ii(t), c !== null ? (zn(t), lg(t, c)) : (zn(t), Tf(
          t,
          o,
          null,
          r,
          i
        ))) : c ? c !== e.memoizedState ? (Ii(t), zn(t), lg(t, c)) : (zn(t), t.flags &= -16777217) : (e = e.memoizedProps, e !== r && Ii(t), zn(t), Tf(
          t,
          o,
          e,
          r,
          i
        )), null;
      case 27:
        if (it(t), i = fe.current, o = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== r && Ii(t);
        else {
          if (!r) {
            if (t.stateNode === null)
              throw Error(s(166));
            return zn(t), t.subtreeFlags &= -33554433, null;
          }
          e = et.current, vr(t) ? U0(t) : (e = Tp(o, r, i), t.stateNode = e, Ii(t));
        }
        return zn(t), t.subtreeFlags &= -33554433, null;
      case 5:
        if (it(t), o = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== r && Ii(t);
        else {
          if (!r) {
            if (t.stateNode === null)
              throw Error(s(166));
            return zn(t), t.subtreeFlags &= -33554433, null;
          }
          if (c = et.current, vr(t))
            U0(t);
          else {
            var v = Us(
              fe.current
            );
            switch (c) {
              case 1:
                c = v.createElementNS(
                  "http://www.w3.org/2000/svg",
                  o
                );
                break;
              case 2:
                c = v.createElementNS(
                  "http://www.w3.org/1998/Math/MathML",
                  o
                );
                break;
              default:
                switch (o) {
                  case "svg":
                    c = v.createElementNS(
                      "http://www.w3.org/2000/svg",
                      o
                    );
                    break;
                  case "math":
                    c = v.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      o
                    );
                    break;
                  case "script":
                    c = v.createElement("div"), c.innerHTML = "<script><\/script>", c = c.removeChild(
                      c.firstChild
                    );
                    break;
                  case "select":
                    c = typeof r.is == "string" ? v.createElement("select", {
                      is: r.is
                    }) : v.createElement("select"), r.multiple ? c.multiple = !0 : r.size && (c.size = r.size);
                    break;
                  default:
                    c = typeof r.is == "string" ? v.createElement(o, { is: r.is }) : v.createElement(o);
                }
            }
            c[M] = t, c[A] = r;
            e: for (v = t.child; v !== null; ) {
              if (v.tag === 5 || v.tag === 6)
                c.appendChild(v.stateNode);
              else if (v.tag !== 4 && v.tag !== 27 && v.child !== null) {
                v.child.return = v, v = v.child;
                continue;
              }
              if (v === t) break e;
              for (; v.sibling === null; ) {
                if (v.return === null || v.return === t)
                  break e;
                v = v.return;
              }
              v.sibling.return = v.return, v = v.sibling;
            }
            t.stateNode = c;
            e: switch (ba(c, o, r), o) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                r = !!r.autoFocus;
                break e;
              case "img":
                r = !0;
                break e;
              default:
                r = !1;
            }
            r && Ii(t);
          }
        }
        return zn(t), t.subtreeFlags &= -33554433, Tf(
          t,
          t.type,
          e === null ? null : e.memoizedProps,
          t.pendingProps,
          i
        ), null;
      case 6:
        if (e && t.stateNode != null)
          e.memoizedProps !== r && Ii(t);
        else {
          if (typeof r != "string" && t.stateNode === null)
            throw Error(s(166));
          if (e = fe.current, vr(t)) {
            if (e = t.stateNode, i = t.memoizedProps, r = null, o = ca, o !== null)
              switch (o.tag) {
                case 27:
                case 5:
                  r = o.memoizedProps;
              }
            e[M] = t, e = !!(e.nodeValue === i || r !== null && r.suppressHydrationWarning === !0 || ip(e.nodeValue, i)), e || nl(t, !0);
          } else
            e = Us(e).createTextNode(
              r
            ), e[M] = t, t.stateNode = e;
        }
        return zn(t), null;
      case 31:
        if (i = t.memoizedState, e === null || e.memoizedState !== null) {
          if (r = vr(t), i !== null) {
            if (e === null) {
              if (!r) throw Error(s(318));
              if (e = t.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(s(557));
              e[M] = t;
            } else
              Gl(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            zn(t), e = !1;
          } else
            i = kc(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = i), e = !0;
          if (!e)
            return t.flags & 256 ? (Ga(t), t) : (Ga(t), null);
          if ((t.flags & 128) !== 0)
            throw Error(s(558));
        }
        return zn(t), null;
      case 13:
        if (r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (o = vr(t), r !== null && r.dehydrated !== null) {
            if (e === null) {
              if (!o) throw Error(s(318));
              if (o = t.memoizedState, o = o !== null ? o.dehydrated : null, !o) throw Error(s(317));
              o[M] = t;
            } else
              Gl(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            zn(t), o = !1;
          } else
            o = kc(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = o), o = !0;
          if (!o)
            return t.flags & 256 ? (Ga(t), t) : (Ga(t), null);
        }
        return Ga(t), (t.flags & 128) !== 0 ? (t.lanes = i, t) : (i = r !== null, e = e !== null && e.memoizedState !== null, i && (r = t.child, o = null, r.alternate !== null && r.alternate.memoizedState !== null && r.alternate.memoizedState.cachePool !== null && (o = r.alternate.memoizedState.cachePool.pool), c = null, r.memoizedState !== null && r.memoizedState.cachePool !== null && (c = r.memoizedState.cachePool.pool), c !== o && (r.flags |= 2048)), i !== e && i && (t.child.flags |= 8192), Zo(t, t.updateQueue), zn(t), null);
      case 4:
        return qe(), e === null && rd(t.stateNode.containerInfo), t.flags |= 67108864, zn(t), null;
      case 10:
        return Xi(t.type), zn(t), null;
      case 19:
        if (Zc(t), r = t.memoizedState, r === null) return zn(t), null;
        if (o = (t.flags & 128) !== 0, c = r.rendering, c === null)
          if (o) As(r, !1);
          else {
            if (Qn !== 0 || e !== null && (e.flags & 128) !== 0)
              for (e = t.child; e !== null; ) {
                if (c = Bo(e), c !== null) {
                  for (t.flags |= 128, As(r, !1), e = c.updateQueue, t.updateQueue = e, Zo(t, e), t.subtreeFlags = 0, e = i, i = t.child; i !== null; )
                    D0(i, e), i = i.sibling;
                  return ws(
                    t,
                    va.current & 1 | 2
                  ), Ht && Gi(t, r.treeForkCount), t.child;
                }
                e = e.sibling;
              }
            r.tail !== null && Xe() > su && (t.flags |= 128, o = !0, As(r, !1), t.lanes = 4194304);
          }
        else {
          if (!o)
            if (e = Bo(c), e !== null) {
              if (t.flags |= 128, o = !0, e = e.updateQueue, t.updateQueue = e, Zo(t, e), As(r, !0), r.tail === null && r.tailMode !== "collapsed" && r.tailMode !== "visible" && !c.alternate && !Ht)
                return zn(t), null;
            } else
              2 * Xe() - r.renderingStartTime > su && i !== 536870912 && (t.flags |= 128, o = !0, As(r, !1), t.lanes = 4194304);
          r.isBackwards ? (c.sibling = t.child, t.child = c) : (e = r.last, e !== null ? e.sibling = c : t.child = c, r.last = c);
        }
        if (r.tail !== null) {
          e = r.tail;
          e: {
            for (i = e; i !== null; ) {
              if (i.alternate !== null) {
                i = !1;
                break e;
              }
              i = i.sibling;
            }
            i = !0;
          }
          return r.rendering = e, r.tail = e.sibling, r.renderingStartTime = Xe(), e.sibling = null, c = va.current, c = o ? c & 1 | 2 : c & 1, r.tailMode === "visible" || r.tailMode === "collapsed" || !i || Ht ? ws(t, c) : (i = c, je(pa, t), je(va, i), Sa === null && (Sa = t)), Ht && Gi(t, r.treeForkCount), e;
        }
        return zn(t), null;
      case 22:
      case 23:
        return Ga(t), Ic(), r = t.memoizedState !== null, e !== null ? e.memoizedState !== null !== r && (t.flags |= 8192) : r && (t.flags |= 8192), r ? (i & 536870912) !== 0 && (t.flags & 128) === 0 && (zn(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : zn(t), i = t.updateQueue, i !== null && Zo(t, i.retryQueue), i = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (i = e.memoizedState.cachePool.pool), r = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (r = t.memoizedState.cachePool.pool), r !== i && (t.flags |= 2048), e !== null && At(Pl), null;
      case 24:
        return i = null, e !== null && (i = e.memoizedState.cache), t.memoizedState.cache !== i && (t.flags |= 2048), Xi(ta), zn(t), null;
      case 25:
        return null;
      case 30:
        return t.flags |= 33554432, zn(t), null;
    }
    throw Error(s(156, t.tag));
  }
  function L2(e, t) {
    switch (Nc(t), t.tag) {
      case 1:
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return Xi(ta), qe(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 26:
      case 27:
      case 5:
        return it(t), null;
      case 31:
        if (t.memoizedState !== null) {
          if (Ga(t), t.alternate === null)
            throw Error(s(340));
          Gl();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 13:
        if (Ga(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null)
            throw Error(s(340));
          Gl();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return Zc(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
      case 4:
        return qe(), null;
      case 10:
        return Xi(t.type), null;
      case 22:
      case 23:
        return Ga(t), Ic(), e !== null && At(Pl), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 24:
        return Xi(ta), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function rg(e, t) {
    switch (Nc(t), t.tag) {
      case 3:
        Xi(ta), qe();
        break;
      case 26:
      case 27:
      case 5:
        it(t);
        break;
      case 4:
        qe();
        break;
      case 31:
        t.memoizedState !== null && Ga(t);
        break;
      case 13:
        Ga(t);
        break;
      case 19:
        Zc(t);
        break;
      case 10:
        Xi(t.type);
        break;
      case 22:
      case 23:
        Ga(t), Ic(), e !== null && At(Pl);
        break;
      case 24:
        Xi(ta);
    }
  }
  function Rs(e, t) {
    try {
      var i = t.updateQueue, r = i !== null ? i.lastEffect : null;
      if (r !== null) {
        var o = r.next;
        i = o;
        do {
          if ((i.tag & e) === e) {
            r = void 0;
            var c = i.create, v = i.inst;
            r = c(), v.destroy = r;
          }
          i = i.next;
        } while (i !== o);
      }
    } catch (x) {
      Sn(t, t.return, x);
    }
  }
  function fl(e, t, i) {
    try {
      var r = t.updateQueue, o = r !== null ? r.lastEffect : null;
      if (o !== null) {
        var c = o.next;
        r = c;
        do {
          if ((r.tag & e) === e) {
            var v = r.inst, x = v.destroy;
            if (x !== void 0) {
              v.destroy = void 0, o = t;
              var D = i, Q = x;
              try {
                Q();
              } catch (ie) {
                Sn(
                  o,
                  D,
                  ie
                );
              }
            }
          }
          r = r.next;
        } while (r !== c);
      }
    } catch (ie) {
      Sn(t, t.return, ie);
    }
  }
  function sg(e) {
    var t = e.updateQueue;
    if (t !== null) {
      var i = e.stateNode;
      try {
        K0(t, i);
      } catch (r) {
        Sn(e, e.return, r);
      }
    }
  }
  function og(e, t, i) {
    i.props = Wl(
      e.type,
      e.memoizedProps
    ), i.state = e.memoizedState;
    try {
      i.componentWillUnmount();
    } catch (r) {
      Sn(e, t, r);
    }
  }
  function Si(e, t) {
    try {
      var i = e.ref;
      if (i !== null) {
        switch (e.tag) {
          case 26:
          case 27:
          case 5:
            var r = e.stateNode;
            break;
          case 30:
            var o = e.stateNode, c = Fi(e.memoizedProps, o);
            (o.ref === null || o.ref.name !== c) && (o.ref = gp(c)), r = o.ref;
            break;
          case 7:
            if (e.stateNode === null) {
              var v = new Pa(e);
              p(
                e.child,
                !1,
                Ax,
                v,
                void 0,
                void 0
              ), e.stateNode = v;
            }
            r = e.stateNode;
            break;
          default:
            r = e.stateNode;
        }
        typeof i == "function" ? e.refCleanup = i(r) : i.current = r;
      }
    } catch (x) {
      Sn(e, t, x);
    }
  }
  function ya(e, t) {
    var i = e.ref, r = e.refCleanup;
    if (i !== null)
      if (typeof r == "function")
        try {
          r();
        } catch (o) {
          Sn(e, t, o);
        } finally {
          e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
        }
      else if (typeof i == "function")
        try {
          i(null);
        } catch (o) {
          Sn(e, t, o);
        }
      else i.current = null;
  }
  function Ko(e, t) {
    if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null)
      for (var i = 0; i < t.length; i++)
        wp(
          e.stateNode,
          t[i]
        );
  }
  function ug(e) {
    for (var t = e.return; t !== null && (Rf(t) && wp(e.stateNode, t.stateNode), !Af(t)); )
      t = t.return;
  }
  function Cs(e) {
    for (var t = e.return; t !== null && (Rf(t) && Rx(e.stateNode, t.stateNode), !Af(t)); )
      t = t.return;
  }
  function Af(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 27;
  }
  function Rf(e) {
    return e && e.tag === 7 && e.stateNode !== null;
  }
  function Cf(e) {
    var t = e.type, i = e.memoizedProps, r = e.stateNode;
    try {
      e: switch (t) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          i.autoFocus && r.focus();
          break e;
        case "img":
          i.src ? r.src = i.src : i.srcSet && (r.srcset = i.srcSet);
      }
    } catch (o) {
      Sn(e, e.return, o);
    }
  }
  function _f(e, t, i) {
    try {
      var r = e.stateNode;
      ox(r, e.type, i, t), r[A] = t;
    } catch (o) {
      Sn(e, e.return, o);
    }
  }
  function cg(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && yl(e.type) || e.tag === 4;
  }
  function zf(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || cg(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.tag === 27 && yl(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function Of(e, t, i, r) {
    var o = e.tag;
    if (o === 5 || o === 6)
      o = e.stateNode, t ? (i.nodeType === 9 ? i.body : i.nodeName === "HTML" ? i.ownerDocument.body : i).insertBefore(o, t) : (t = i.nodeType === 9 ? i.body : i.nodeName === "HTML" ? i.ownerDocument.body : i, t.appendChild(o), i = i._reactRootContainer, i != null || t.onclick !== null || (t.onclick = Un)), Ko(e, r), Tt = !0;
    else if (o !== 4 && (o === 27 && (Ko(e, r), r = null, yl(e.type) && (i = e.stateNode, t = null)), e = e.child, e !== null))
      for (Of(
        e,
        t,
        i,
        r
      ), e = e.sibling; e !== null; )
        Of(
          e,
          t,
          i,
          r
        ), e = e.sibling;
  }
  function Wo(e, t, i, r) {
    var o = e.tag;
    if (o === 5 || o === 6)
      o = e.stateNode, t ? i.insertBefore(o, t) : i.appendChild(o), Ko(e, r), Tt = !0;
    else if (o !== 4 && (o === 27 && (Ko(e, r), r = null, yl(e.type) && (i = e.stateNode)), e = e.child, e !== null))
      for (Wo(
        e,
        t,
        i,
        r
      ), e = e.sibling; e !== null; )
        Wo(
          e,
          t,
          i,
          r
        ), e = e.sibling;
  }
  function fg(e) {
    var t = e.stateNode, i = e.memoizedProps;
    try {
      for (var r = e.type, o = t.attributes; o.length; )
        t.removeAttributeNode(o[0]);
      ba(t, r, i), t[M] = e, t[A] = i;
    } catch (c) {
      Sn(e, e.return, c);
    }
  }
  var $o = !1, ja = null;
  function dg(e) {
    (e.tag === 30 || (e.subtreeFlags & 33554432) !== 0) && ($o = !0);
  }
  var Mi = null;
  function hg() {
    var e = Mi;
    return Mi = null, e;
  }
  var Ba = 0;
  function Tr(e, t, i, r, o) {
    return Ba = 0, mg(
      e.child,
      t,
      i,
      r,
      o
    );
  }
  function mg(e, t, i, r, o) {
    for (var c = !1; e !== null; ) {
      if (e.tag === 5) {
        var v = e.stateNode;
        if (r !== null) {
          var x = md(v);
          r.push(x), x.view && (c = !0);
        } else
          c || md(v).view && (c = !0);
        $o = !0, hp(
          v,
          Ba === 0 ? t : t + "_" + Ba,
          i
        ), Ba++;
      } else (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && o || mg(
        e.child,
        t,
        i,
        r,
        o
      ) && (c = !0));
      e = e.sibling;
    }
    return c;
  }
  function Ti(e, t) {
    for (; e !== null; )
      e.tag === 5 ? mp(e.stateNode, e.memoizedProps) : (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && t || Ti(
        e.child,
        t
      )), e = e.sibling;
  }
  function Jo(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if ((e.tag !== 22 || e.memoizedState === null) && (Jo(e), e.tag === 30 && (e.flags & 18874368) !== 0 && e.stateNode.paired)) {
          var t = e.memoizedProps;
          if (t.name == null || t.name === "auto")
            throw Error(s(544));
          var i = t.name;
          t = Hi(t.default, t.share), t !== "none" && (Tr(
            e,
            i,
            t,
            null,
            !1
          ) || Ti(e.child, !1));
        }
        e = e.sibling;
      }
  }
  function Df(e, t) {
    if (e.tag === 30) {
      var i = e.stateNode, r = e.memoizedProps, o = Fi(r, i), c = Hi(
        r.default,
        i.paired ? r.share : r.enter
      );
      c !== "none" ? Tr(e, o, c, null, !1) ? (Jo(e), i.paired || t || Nr(e, r.onEnter)) : Ti(e.child, !1) : Jo(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Df(e, t), e = e.sibling;
    else Jo(e);
  }
  function Nf(e) {
    if (ja !== null && ja.size !== 0) {
      var t = ja;
      if ((e.subtreeFlags & 18874368) !== 0)
        for (e = e.child; e !== null; ) {
          if (e.tag !== 22 || e.memoizedState === null) {
            if (e.tag === 30 && (e.flags & 18874368) !== 0) {
              var i = e.memoizedProps, r = i.name;
              if (r != null && r !== "auto") {
                var o = t.get(r);
                if (o !== void 0) {
                  var c = Hi(
                    i.default,
                    i.share
                  );
                  if (c !== "none" && (Tr(
                    e,
                    r,
                    c,
                    null,
                    !1
                  ) ? (c = e.stateNode, o.paired = c, c.paired = o, Nr(e, i.onShare)) : Ti(e.child, !1)), t.delete(r), t.size === 0) break;
                }
              }
            }
            Nf(e);
          }
          e = e.sibling;
        }
    }
  }
  function Bf(e) {
    if (e.tag === 30) {
      var t = e.memoizedProps, i = Fi(t, e.stateNode), r = ja !== null ? ja.get(i) : void 0, o = Hi(
        t.default,
        r !== void 0 ? t.share : t.exit
      );
      o !== "none" && (Tr(e, i, o, null, !1) ? r !== void 0 ? (o = e.stateNode, r.paired = o, o.paired = r, ja.delete(i), Nr(e, t.onShare)) : Nr(e, t.onExit) : Ti(e.child, !1)), ja !== null && Nf(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Bf(e), e = e.sibling;
    else
      ja !== null && Nf(e);
  }
  function gg(e) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var t = e.memoizedProps, i = Fi(t, e.stateNode);
        t = Hi(t.default, t.update), e.flags &= -5, t !== "none" && Tr(
          e,
          i,
          t,
          e.memoizedState = [],
          !1
        );
      } else
        (e.subtreeFlags & 33554432) !== 0 && gg(e);
      e = e.sibling;
    }
  }
  function kf(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if (e.tag !== 22 || e.memoizedState === null) {
          if (e.tag === 30 && (e.flags & 18874368) !== 0) {
            var t = e.stateNode;
            t.paired !== null && (t.paired = null, Ti(e.child, !1));
          }
          kf(e);
        }
        e = e.sibling;
      }
  }
  function eu(e) {
    if (e.tag === 30)
      e.stateNode.paired = null, Ti(e.child, !1), kf(e);
    else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        eu(e), e = e.sibling;
    else kf(e);
  }
  function pg(e) {
    for (e = e.child; e !== null; )
      e.tag === 30 ? Ti(e.child, !1) : (e.subtreeFlags & 33554432) !== 0 && pg(e), e = e.sibling;
  }
  function Lf(e, t, i, r, o, c, v) {
    for (var x = !1; t !== null; ) {
      if (t.tag === 5) {
        var D = t.stateNode;
        if (c !== null && Ba < c.length) {
          var Q = c[Ba], ie = md(D);
          (Q.view || ie.view) && (x = !0);
          var pe;
          if (pe = (e.flags & 4) === 0)
            if (ie.clip) pe = !0;
            else {
              pe = Q.rect;
              var j = ie.rect;
              pe = pe.y !== j.y || pe.x !== j.x || pe.height !== j.height || pe.width !== j.width;
            }
          pe && (e.flags |= 4), ie.abs ? ie = !Q.abs : (Q = Q.rect, ie = ie.rect, ie = Q.height !== ie.height || Q.width !== ie.width), ie && (e.flags |= 32);
        } else e.flags |= 32;
        (e.flags & 4) !== 0 && hp(
          D,
          Ba === 0 ? i : i + "_" + Ba,
          o
        ), x && (e.flags & 4) !== 0 || (Mi === null && (Mi = []), Mi.push(
          D,
          Ba === 0 ? r : r + "_" + Ba,
          t.memoizedProps
        )), Ba++;
      } else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && v ? e.flags |= t.flags & 32 : Lf(
        e,
        t.child,
        i,
        r,
        o,
        c,
        v
      ) && (x = !0));
      t = t.sibling;
    }
    return x;
  }
  function vg(e, t) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var i = e.memoizedProps, r = e.stateNode, o = Fi(i, r), c = Hi(i.default, i.update), v;
        v = e.memoizedState, e.memoizedState = null, r = e;
        var x = e.child;
        Ba = 0, o = Lf(
          r,
          x,
          o,
          o,
          c,
          v,
          !1
        ), (e.flags & 4) !== 0 && o && Nr(e, i.onUpdate);
      } else
        (e.subtreeFlags & 33554432) !== 0 && vg(e);
      e = e.sibling;
    }
  }
  var fa = !1, bn = !1, Ai = !1, Uf = !1, yg = typeof WeakSet == "function" ? WeakSet : Set, da = null, Ri = !1, _s = !1, tu = !1, Ff = !1;
  function U2(e, t, i) {
    if (e = e.containerInfo, ud = Xr, e = E0(e), Sc(e)) {
      if ("selectionStart" in e)
        var r = {
          start: e.selectionStart,
          end: e.selectionEnd
        };
      else
        e: {
          r = (r = e.ownerDocument) && r.defaultView || window;
          var o = r.getSelection && r.getSelection();
          if (o && o.rangeCount !== 0) {
            r = o.anchorNode;
            var c = o.anchorOffset, v = o.focusNode;
            o = o.focusOffset;
            try {
              r.nodeType, v.nodeType;
            } catch {
              r = null;
              break e;
            }
            var x = 0, D = -1, Q = -1, ie = 0, pe = 0, j = e, ne = null;
            t: for (; ; ) {
              for (var ke; j !== r || c !== 0 && j.nodeType !== 3 || (D = x + c), j !== v || o !== 0 && j.nodeType !== 3 || (Q = x + o), j.nodeType === 3 && (x += j.nodeValue.length), (ke = j.firstChild) !== null; )
                ne = j, j = ke;
              for (; ; ) {
                if (j === e) break t;
                if (ne === r && ++ie === c && (D = x), ne === v && ++pe === o && (Q = x), (ke = j.nextSibling) !== null) break;
                j = ne, ne = j.parentNode;
              }
              j = ke;
            }
            r = D === -1 || Q === -1 ? null : { start: D, end: Q };
          } else r = null;
        }
      r = r || { start: 0, end: 0 };
    } else r = null;
    for (cd = { focusedElem: e, selectionRange: r }, Xr = !1, i = (i & 335544064) === i, da = t, t = i ? 9270 : 1024; da !== null; ) {
      if (e = da, i && (r = e.deletions, r !== null))
        for (c = 0; c < r.length; c++)
          i && Bf(r[c]);
      if (e.alternate === null && (e.flags & 2) !== 0)
        i && dg(e), nu(i);
      else {
        if (e.tag === 22) {
          if (r = e.alternate, e.memoizedState !== null) {
            r !== null && r.memoizedState === null && i && Bf(r), nu(i);
            continue;
          } else if (r !== null && r.memoizedState !== null) {
            i && dg(e), nu(i);
            continue;
          }
        }
        r = e.child, (e.subtreeFlags & t) !== 0 && r !== null ? (r.return = e, da = r) : (i && gg(e), nu(i));
      }
    }
    ja = null;
  }
  function nu(e) {
    for (; da !== null; ) {
      var t = da, i = e, r = t.alternate, o = t.flags;
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((o & 1024) !== 0 && r !== null) {
            i = void 0, o = r.memoizedProps, r = r.memoizedState;
            var c = t.stateNode;
            try {
              var v = Wl(
                t.type,
                o
              );
              i = c.getSnapshotBeforeUpdate(
                v,
                r
              ), c.__reactInternalSnapshotBeforeUpdate = i;
            } catch (x) {
              Sn(t, t.return, x);
            }
          }
          break;
        case 3:
          if ((o & 1024) !== 0) {
            if (r = t.stateNode.containerInfo, i = r.nodeType, i === 9)
              vd(r);
            else if (i === 1)
              switch (r.nodeName) {
                case "HEAD":
                case "HTML":
                case "BODY":
                  vd(r);
                  break;
                default:
                  r.textContent = "";
              }
          }
          break;
        case 5:
        case 26:
        case 27:
        case 6:
        case 4:
        case 17:
          break;
        case 30:
          i && r !== null && (i = Fi(
            r.memoizedProps,
            r.stateNode
          ), o = t.memoizedProps, o = Hi(o.default, o.update), o !== "none" && Tr(
            r,
            i,
            o,
            r.memoizedState = [],
            !0
          ));
          break;
        default:
          if ((o & 1024) !== 0) throw Error(s(163));
      }
      if (r = t.sibling, r !== null) {
        r.return = t.return, da = r;
        break;
      }
      da = t.return;
    }
  }
  function bg(e, t, i) {
    var r = i.flags;
    switch (i.tag) {
      case 0:
      case 11:
      case 15:
        Ci(e, i), r & 4 && Rs(5, i);
        break;
      case 1:
        if (Ci(e, i), r & 4)
          if (e = i.stateNode, t === null)
            try {
              e.componentDidMount();
            } catch (v) {
              Sn(i, i.return, v);
            }
          else {
            var o = Wl(
              i.type,
              t.memoizedProps
            );
            t = t.memoizedState;
            try {
              e.componentDidUpdate(
                o,
                t,
                e.__reactInternalSnapshotBeforeUpdate
              );
            } catch (v) {
              Sn(
                i,
                i.return,
                v
              );
            }
          }
        r & 64 && sg(i), r & 512 && Si(i, i.return);
        break;
      case 3:
        if (Ci(e, i), r & 64 && (e = i.updateQueue, e !== null)) {
          if (t = null, i.child !== null)
            switch (i.child.tag) {
              case 27:
              case 5:
                t = i.child.stateNode;
                break;
              case 1:
                t = i.child.stateNode;
            }
          try {
            K0(e, t);
          } catch (v) {
            Sn(i, i.return, v);
          }
        }
        break;
      case 27:
        t === null && r & 4 && fg(i);
      case 26:
      case 5:
        Ci(e, i), t === null && r & 4 && Cf(i), r & 512 && Si(i, i.return);
        break;
      case 12:
        Ci(e, i);
        break;
      case 31:
        Ci(e, i), r & 4 && Sg(e, i);
        break;
      case 13:
        Ci(e, i), r & 4 && Mg(e, i), r & 64 && (e = i.memoizedState, e !== null && (e = e.dehydrated, e !== null && (i = Z2.bind(
          null,
          i
        ), zx(e, i))));
        break;
      case 22:
        if (r = i.memoizedState !== null || fa, !r) {
          var c = t !== null && t.memoizedState !== null || bn;
          t = fa, o = bn, fa = r, (bn = c) && !o ? (r = 2, (i.subtreeFlags & 8772) !== 0 && (r |= 1), di(
            e,
            i,
            r
          )) : Ci(e, i), fa = t, bn = o;
        }
        break;
      case 30:
        Ci(e, i), r & 512 && Si(i, i.return);
        break;
      case 7:
        r & 512 && Si(i, i.return);
      default:
        Ci(e, i);
    }
  }
  function Hf(e, t) {
    for (e = e.child; e !== null; )
      xg(e, t), e = e.sibling;
  }
  function xg(e, t) {
    switch (e.tag) {
      case 5:
      case 26:
        try {
          var i = e.stateNode;
          if (t) {
            var r = i.style;
            typeof r.setProperty == "function" ? r.setProperty("display", "none", "important") : r.display = "none";
          } else {
            var o = e.stateNode, c = e.memoizedProps.style, v = c != null && c.hasOwnProperty("display") ? c.display : null;
            o.style.display = v == null || typeof v == "boolean" ? "" : ("" + v).trim();
          }
        } catch (D) {
          Sn(e, e.return, D);
        }
        qf(e, t);
        break;
      case 6:
        try {
          e.stateNode.nodeValue = t ? "" : e.memoizedProps, Tt = !0;
        } catch (D) {
          Sn(e, e.return, D);
        }
        break;
      case 18:
        try {
          var x = e.stateNode;
          t ? dp(x, !0) : dp(e.stateNode, !1);
        } catch (D) {
          Sn(e, e.return, D);
        }
        break;
      case 22:
      case 23:
        e.memoizedState === null && Hf(e, t);
        break;
      default:
        Hf(e, t);
    }
  }
  function qf(e, t) {
    if (e.subtreeFlags & 67108864)
      for (e = e.child; e !== null; ) {
        e: {
          var i = e, r = t;
          switch (i.tag) {
            case 4:
              xg(i, r);
              break e;
            case 22:
              i.memoizedState === null && qf(i, r);
              break e;
            default:
              qf(i, r);
          }
        }
        e = e.sibling;
      }
  }
  function wg(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, wg(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && Te(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  var Bn = null, ka = !1;
  function ci(e, t, i) {
    for (i = i.child; i !== null; )
      Eg(e, t, i), i = i.sibling;
  }
  function Eg(e, t, i) {
    if (Mt && typeof Mt.onCommitFiberUnmount == "function")
      try {
        Mt.onCommitFiberUnmount(vt, i);
      } catch {
      }
    switch (i.tag) {
      case 26:
        bn || ya(i, t), ci(
          e,
          t,
          i
        ), i.memoizedState ? i.memoizedState.count-- : i.stateNode && !bn && (i = i.stateNode, i.parentNode.removeChild(i));
        break;
      case 27:
        bn || ya(i, t), Cs(i);
        var r = Bn, o = ka;
        yl(i.type) && (Bn = i.stateNode, ka = !1), ci(
          e,
          t,
          i
        ), Ap(
          i.stateNode,
          i.type,
          i.memoizedProps
        ), Bn = r, ka = o;
        break;
      case 5:
        bn || ya(i, t), Cs(i);
      case 6:
        if (i.tag === 6 && Cs(i), r = Bn, o = ka, Bn = null, ci(
          e,
          t,
          i
        ), Bn = r, ka = o, Bn !== null)
          if (ka)
            try {
              (Bn.nodeType === 9 ? Bn.body : Bn.nodeName === "HTML" ? Bn.ownerDocument.body : Bn).removeChild(i.stateNode), Tt = !0;
            } catch (c) {
              Sn(
                i,
                t,
                c
              );
            }
          else
            try {
              Bn.removeChild(i.stateNode), Tt = !0;
            } catch (c) {
              Sn(
                i,
                t,
                c
              );
            }
        break;
      case 18:
        Bn !== null && (ka ? (e = Bn, fp(
          e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e,
          i.stateNode
        ), Yr(e)) : fp(Bn, i.stateNode));
        break;
      case 4:
        r = Bn, o = ka, Bn = i.stateNode.containerInfo, ka = !0, ci(
          e,
          t,
          i
        ), Bn = r, ka = o;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        fl(2, i, t), bn || fl(4, i, t), ci(
          e,
          t,
          i
        );
        break;
      case 1:
        bn || (ya(i, t), r = i.stateNode, typeof r.componentWillUnmount == "function" && og(
          i,
          t,
          r
        )), ci(
          e,
          t,
          i
        );
        break;
      case 21:
        ci(
          e,
          t,
          i
        );
        break;
      case 22:
        bn = (r = bn) || i.memoizedState !== null, ci(
          e,
          t,
          i
        ), bn = r;
        break;
      case 30:
        ya(i, t), ci(
          e,
          t,
          i
        );
        break;
      case 7:
        bn || ya(i, t), ci(
          e,
          t,
          i
        );
        break;
      default:
        ci(
          e,
          t,
          i
        );
    }
  }
  function Sg(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
      e = e.dehydrated;
      try {
        Yr(e);
      } catch (i) {
        Sn(t, t.return, i);
      }
    }
  }
  function Mg(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null))))
      try {
        Yr(e);
      } catch (i) {
        Sn(t, t.return, i);
      }
  }
  function F2(e) {
    switch (e.tag) {
      case 31:
      case 13:
      case 19:
        var t = e.stateNode;
        return t === null && (t = e.stateNode = new yg()), t;
      case 22:
        return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new yg()), t;
      default:
        throw Error(s(435, e.tag));
    }
  }
  function au(e, t) {
    var i = F2(e);
    t.forEach(function(r) {
      if (!i.has(r)) {
        i.add(r);
        var o = K2.bind(null, e, r);
        r.then(o, o);
      }
    });
  }
  function _a(e, t, i) {
    var r = t.deletions;
    if (r !== null)
      for (var o = 0; o < r.length; o++) {
        var c = r[o], v = e, x = t, D = x;
        e: for (; D !== null; ) {
          switch (D.tag) {
            case 27:
              if (yl(D.type)) {
                Bn = D.stateNode, ka = !1;
                break e;
              }
              break;
            case 5:
              Bn = D.stateNode, ka = !1;
              break e;
            case 3:
            case 4:
              Bn = D.stateNode.containerInfo, ka = !0;
              break e;
          }
          D = D.return;
        }
        if (Bn === null) throw Error(s(160));
        Eg(v, x, c), Bn = null, ka = !1, v = c.alternate, v !== null && (v.return = null), c.return = null;
      }
    if (t.subtreeFlags & 13886)
      for (t = t.child; t !== null; )
        Tg(t, e, i), t = t.sibling;
  }
  var fi = null;
  function Tg(e, t, i) {
    var r = e.alternate, o = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (o & 4 && (r = e.updateQueue, r = r !== null ? r.events : null, r !== null))
          for (var c = 0; c < r.length; c++) {
            var v = r[c];
            v.ref.impl = v.nextImpl;
          }
        _a(t, e, i), za(e), o & 4 && (fl(3, e, e.return), Rs(3, e), fl(5, e, e.return));
        break;
      case 1:
        _a(t, e, i), za(e), o & 512 && (bn || r === null || ya(r, r.return)), o & 64 && fa && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (i = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = i === null ? t : i.concat(t))));
        break;
      case 26:
        if (c = fi, _a(t, e, i), za(e), o & 512 && (bn || r === null || ya(r, r.return)), o & 4)
          if (o = r !== null ? r.memoizedState : null, i = e.memoizedState, r === null)
            if (i === null)
              if (e.stateNode === null)
                if (fa)
                  e.stateNode = op(
                    e.type,
                    e.memoizedProps,
                    t.containerInfo,
                    e
                  );
                else {
                  e: {
                    t = e.type, i = e.memoizedProps, o = c.ownerDocument || c;
                    t: switch (t) {
                      case "title":
                        r = o.getElementsByTagName("title")[0], (!r || r[ye] || r[M] || r.namespaceURI === "http://www.w3.org/2000/svg" || r.hasAttribute("itemprop")) && (r = o.createElement(t), o.head.insertBefore(
                          r,
                          o.querySelector("head > title")
                        )), ba(r, t, i), r[M] = e, at(r), t = r;
                        break e;
                      case "link":
                        if (c = Dp(
                          "link",
                          "href",
                          o
                        ).get(t + (i.href || ""))) {
                          for (v = 0; v < c.length; v++)
                            if (r = c[v], r.getAttribute("href") === (i.href == null || i.href === "" ? null : i.href) && r.getAttribute("rel") === (i.rel == null ? null : i.rel) && r.getAttribute("title") === (i.title == null ? null : i.title) && r.getAttribute("crossorigin") === (i.crossOrigin == null ? null : i.crossOrigin)) {
                              c.splice(v, 1);
                              break t;
                            }
                        }
                        r = o.createElement(t), ba(r, t, i), o.head.appendChild(r);
                        break;
                      case "meta":
                        if (c = Dp(
                          "meta",
                          "content",
                          o
                        ).get(t + (i.content || ""))) {
                          for (v = 0; v < c.length; v++)
                            if (r = c[v], r.getAttribute("content") === (i.content == null ? null : "" + i.content) && r.getAttribute("name") === (i.name == null ? null : i.name) && r.getAttribute("property") === (i.property == null ? null : i.property) && r.getAttribute("http-equiv") === (i.httpEquiv == null ? null : i.httpEquiv) && r.getAttribute("charset") === (i.charSet == null ? null : i.charSet)) {
                              c.splice(v, 1);
                              break t;
                            }
                        }
                        r = o.createElement(t), ba(r, t, i), o.head.appendChild(r);
                        break;
                      default:
                        throw Error(s(468, t));
                    }
                    r[M] = e, at(r), t = r;
                  }
                  e.stateNode = t;
                }
              else
                fa || Md(c, e.type, e.stateNode);
            else
              e.stateNode = Op(
                c,
                i,
                e.memoizedProps
              );
          else
            o !== i ? (o === null ? (t = r.stateNode, t === null || bn || t.parentNode.removeChild(t)) : o.count--, i === null ? fa || Md(c, e.type, e.stateNode) : Op(c, i, e.memoizedProps)) : i === null && e.stateNode !== null && _f(
              e,
              e.memoizedProps,
              r.memoizedProps
            );
        break;
      case 27:
        _a(t, e, i), za(e), o & 512 && (bn || r === null || ya(r, r.return)), r !== null && o & 4 && _f(
          e,
          e.memoizedProps,
          r.memoizedProps
        );
        break;
      case 5:
        if (c = Ai, Ai = !1, _a(t, e, i), Ai = c, za(e), o & 512 && (bn || r === null || ya(r, r.return)), e.flags & 32) {
          t = e.stateNode;
          try {
            Ia(t, ""), Tt = !0;
          } catch (ie) {
            Sn(e, e.return, ie);
          }
        }
        o & 4 && e.stateNode != null && (t = e.memoizedProps, _f(
          e,
          t,
          r !== null ? r.memoizedProps : t
        )), o & 1024 && (Uf = !0);
        break;
      case 6:
        if (_a(t, e, i), za(e), o & 4) {
          if (e.stateNode === null)
            throw Error(s(162));
          t = e.memoizedProps, i = e.stateNode;
          try {
            i.nodeValue = t, Tt = !0;
          } catch (ie) {
            Sn(e, e.return, ie);
          }
        }
        break;
      case 3:
        if (Tt = !1, yu = null, c = fi, fi = Fs(t.containerInfo), _a(t, e, i), fi = c, za(e), o & 4 && r !== null && r.memoizedState.isDehydrated)
          try {
            Yr(t.containerInfo);
          } catch (ie) {
            Sn(e, e.return, ie);
          }
        Uf && (Uf = !1, Ag(e)), Tt = !1;
        break;
      case 4:
        o = Ai, Ai = fa, r = tn(), c = fi, fi = Fs(
          e.stateNode.containerInfo
        ), _a(t, e, i), za(e), fi = c, Tt && _s && (tu = !0), Tt = r, Ai = o;
        break;
      case 12:
        _a(t, e, i), za(e);
        break;
      case 31:
        _a(t, e, i), za(e), o & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, au(e, t)));
        break;
      case 13:
        _a(t, e, i), za(e), e.child.flags & 8192 && e.memoizedState !== null != (r !== null && r.memoizedState !== null) && (ru = Xe()), o & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, au(e, t)));
        break;
      case 22:
        c = e.memoizedState !== null, v = r !== null && r.memoizedState !== null;
        var x = fa, D = bn, Q = Ai;
        fa = x || c, Ai = Q || c, bn = D || v, _a(t, e, i), bn = D, Ai = Q, fa = x, za(e), o & 8192 && (t = e.stateNode, t._visibility = c ? t._visibility & -2 : t._visibility | 1, !c || r === null || v || fa || bn || (t = v || bn, i = fa, r = bn, fa = c || fa, bn = t, dl(e, 2), fa = i, bn = r), !c && Ai || Hf(e, c)), o & 4 && (t = e.updateQueue, t !== null && (i = t.retryQueue, i !== null && (t.retryQueue = null, au(e, i))));
        break;
      case 19:
        _a(t, e, i), za(e), o & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, au(e, t)));
        break;
      case 30:
        o & 512 && (bn || r === null || ya(r, r.return)), o = tn(), c = _s, v = (i & 335544064) === i, x = e.memoizedProps, _s = v && Hi(
          x.default,
          x.update
        ) !== "none", _a(t, e, i), za(e), v && r !== null && Tt && (e.flags |= 4), _s = c, Tt = o;
        break;
      case 21:
        break;
      case 7:
        o & 512 && (bn || r === null || ya(r, r.return)), r && r.stateNode !== null && (r.stateNode._fragmentFiber = e);
      default:
        _a(t, e, i), za(e);
    }
  }
  function za(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        for (var i, r = e.return; r !== null; ) {
          if (cg(r)) {
            i = r;
            break;
          }
          r = r.return;
        }
        r = null;
        for (var o = e.return; o !== null; ) {
          if (Rf(o)) {
            var c = o.stateNode;
            r === null ? r = [c] : r.push(c);
          }
          if (Af(o)) break;
          o = o.return;
        }
        var v = r;
        if (i == null) throw Error(s(160));
        switch (i.tag) {
          case 27:
            var x = i.stateNode, D = zf(e);
            Wo(
              e,
              D,
              x,
              v
            );
            break;
          case 5:
            var Q = i.stateNode;
            i.flags & 32 && (Ia(Q, ""), i.flags &= -33);
            var ie = zf(e);
            Wo(
              e,
              ie,
              Q,
              v
            );
            break;
          case 3:
          case 4:
            var pe = i.stateNode.containerInfo, j = zf(e);
            Of(
              e,
              j,
              pe,
              v
            );
            break;
          default:
            throw Error(s(161));
        }
      } catch (ne) {
        Sn(e, e.return, ne);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function Ag(e) {
    if (e.subtreeFlags & 1024)
      for (e = e.child; e !== null; ) {
        var t = e;
        Ag(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, Xr = !0, t.reset(), Xr = !1), e = e.sibling;
      }
  }
  function Ar(e, t) {
    if (t.subtreeFlags & 9270)
      for (t = t.child; t !== null; )
        Rg(t, e), t = t.sibling;
    else vg(t);
  }
  function Rg(e, t) {
    var i = e.alternate;
    if (i === null) Df(e, !1);
    else
      switch (e.tag) {
        case 3:
          if (Ff = Ri = !1, hg(), Ar(t, e), !Ri && !tu) {
            if (e = Mi, e !== null)
              for (var r = 0; r < e.length; r += 3) {
                i = e[r];
                var o = e[r + 1];
                mp(i, e[r + 2]), i = i.ownerDocument.documentElement, i !== null && i.animate(
                  { opacity: [0, 0], pointerEvents: ["none", "none"] },
                  {
                    duration: 0,
                    fill: "forwards",
                    pseudoElement: "::view-transition-group(" + o + ")"
                  }
                );
              }
            e = t.containerInfo, e = e.nodeType === 9 ? e.documentElement : e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "" && (e.style.viewTransitionName = "none", e.animate(
              { opacity: [0, 0], pointerEvents: ["none", "none"] },
              {
                duration: 0,
                fill: "forwards",
                pseudoElement: "::view-transition-group(root)"
              }
            ), e.animate(
              { width: [0, 0], height: [0, 0] },
              {
                duration: 0,
                fill: "forwards",
                pseudoElement: "::view-transition"
              }
            )), Ff = !0;
          }
          Mi = null;
          break;
        case 5:
          Ar(t, e);
          break;
        case 4:
          r = Ri, Ri = !1, Ar(t, e), Ri && (tu = !0), Ri = r;
          break;
        case 22:
          e.memoizedState === null && (i.memoizedState !== null ? Df(e, !1) : Ar(t, e));
          break;
        case 30:
          r = Ri, o = hg(), Ri = !1, Ar(t, e), Ri && (e.flags |= 4);
          var c = e.memoizedProps, v = e.stateNode;
          t = Fi(c, v), v = Fi(i.memoizedProps, v);
          var x = Hi(c.default, c.update);
          x === "none" ? t = !1 : (c = i.memoizedState, i.memoizedState = null, i = e.child, Ba = 0, t = Lf(
            e,
            i,
            t,
            v,
            x,
            c,
            !0
          ), Ba !== (c === null ? 0 : c.length) && (e.flags |= 32)), (e.flags & 4) !== 0 && t ? (Nr(
            e,
            e.memoizedProps.onUpdate
          ), Mi = o) : o !== null && (o.push.apply(o, Mi), Mi = o), Ri = (e.flags & 32) !== 0 ? !0 : r;
          break;
        default:
          Ar(t, e);
      }
  }
  function Ci(e, t) {
    if (t.subtreeFlags & 8772)
      for (t = t.child; t !== null; )
        bg(e, t.alternate, t), t = t.sibling;
  }
  function dl(e, t) {
    for (e = e.child; e !== null; ) {
      var i = e, r = t;
      switch (i.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          fl(4, i, i.return), dl(
            i,
            r
          );
          break;
        case 1:
          ya(i, i.return);
          var o = i.stateNode;
          typeof o.componentWillUnmount == "function" && og(
            i,
            i.return,
            o
          ), dl(
            i,
            r
          );
          break;
        case 27:
          (r & 2) !== 0 && Ap(
            i.stateNode,
            i.type,
            i.memoizedProps
          );
        case 5:
          ya(i, i.return), i.tag !== 5 && i.tag !== 27 || Cs(i), dl(
            i,
            r
          );
          break;
        case 6:
          Cs(i);
          break;
        case 26:
          ya(i, i.return), o = i.stateNode, i.memoizedState !== null || o === null || bn || o.parentNode.removeChild(o), dl(
            i,
            r
          );
          break;
        case 22:
          i.memoizedState === null && dl(
            i,
            r
          );
          break;
        case 30:
          ya(i, i.return), dl(
            i,
            r
          );
          break;
        case 7:
          ya(i, i.return);
        default:
          dl(
            i,
            r
          );
      }
      e = e.sibling;
    }
  }
  function di(e, t, i) {
    for (i = (t.subtreeFlags & 8772) !== 0 ? i : i & -2, t = t.child; t !== null; ) {
      var r = t.alternate, o = e, c = t, v = c.flags, x = (i & 1) !== 0;
      switch (c.tag) {
        case 0:
        case 11:
        case 15:
          di(
            o,
            c,
            i
          ), Rs(4, c);
          break;
        case 1:
          if (di(
            o,
            c,
            i
          ), r = c, o = r.stateNode, typeof o.componentDidMount == "function")
            try {
              o.componentDidMount();
            } catch (ie) {
              Sn(r, r.return, ie);
            }
          if (r = c, o = r.updateQueue, o !== null) {
            var D = r.stateNode;
            try {
              var Q = o.shared.hiddenCallbacks;
              if (Q !== null)
                for (o.shared.hiddenCallbacks = null, o = 0; o < Q.length; o++)
                  Z0(Q[o], D);
            } catch (ie) {
              Sn(r, r.return, ie);
            }
          }
          x && v & 64 && sg(c), Si(c, c.return);
          break;
        case 27:
          (i & 2) !== 0 && fg(c);
        case 5:
          c.tag !== 5 && c.tag !== 27 || ug(c), di(
            o,
            c,
            i
          ), x && r === null && v & 4 && Cf(c), Si(c, c.return);
          break;
        case 6:
          ug(c);
          break;
        case 26:
          D = c.stateNode, c.memoizedState !== null || D === null || fa || Md(
            Fs(D.ownerDocument),
            c.type,
            D
          ), di(
            o,
            c,
            i
          ), x && r === null && v & 4 && Cf(c), Si(c, c.return);
          break;
        case 12:
          di(
            o,
            c,
            i
          );
          break;
        case 31:
          di(
            o,
            c,
            i
          ), x && v & 4 && Sg(o, c);
          break;
        case 13:
          di(
            o,
            c,
            i
          ), x && v & 4 && Mg(o, c);
          break;
        case 22:
          c.memoizedState === null && di(
            o,
            c,
            i
          ), Si(c, c.return);
          break;
        case 30:
          di(
            o,
            c,
            i
          ), Si(c, c.return);
          break;
        case 7:
          Si(c, c.return);
        default:
          di(
            o,
            c,
            i
          );
      }
      t = t.sibling;
    }
  }
  function Gf(e, t) {
    var i = null;
    e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (i = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== i && (e != null && e.refCount++, i != null && ms(i));
  }
  function jf(e, t) {
    e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && ms(e));
  }
  function ei(e, t, i, r) {
    var o = (i & 335544064) === i;
    if (t.subtreeFlags & (o ? 10262 : 10256))
      for (t = t.child; t !== null; )
        Cg(
          e,
          t,
          i,
          r
        ), t = t.sibling;
    else o && pg(t);
  }
  function Cg(e, t, i, r) {
    var o = (i & 335544064) === i;
    o && t.alternate === null && t.return !== null && t.return.alternate !== null && eu(t);
    var c = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        ei(
          e,
          t,
          i,
          r
        ), c & 2048 && Rs(9, t);
        break;
      case 1:
        ei(
          e,
          t,
          i,
          r
        );
        break;
      case 3:
        ei(
          e,
          t,
          i,
          r
        ), o && Ff && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), c & 2048 && (c = null, t.alternate !== null && (c = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== c && (t.refCount++, c != null && ms(c)));
        break;
      case 12:
        if (c & 2048) {
          ei(
            e,
            t,
            i,
            r
          ), c = t.stateNode;
          try {
            var v = t.memoizedProps, x = v.id, D = v.onPostCommit;
            typeof D == "function" && D(
              x,
              t.alternate === null ? "mount" : "update",
              c.passiveEffectDuration,
              -0
            );
          } catch (Q) {
            Sn(t, t.return, Q);
          }
        } else
          ei(
            e,
            t,
            i,
            r
          );
        break;
      case 31:
        ei(
          e,
          t,
          i,
          r
        );
        break;
      case 13:
        ei(
          e,
          t,
          i,
          r
        );
        break;
      case 23:
        break;
      case 22:
        v = t.stateNode, x = t.alternate, t.memoizedState !== null ? (o && x !== null && x.memoizedState === null && eu(x), v._visibility & 2 ? ei(
          e,
          t,
          i,
          r
        ) : zs(
          e,
          t
        )) : (o && x !== null && x.memoizedState !== null && eu(t), v._visibility & 2 ? ei(
          e,
          t,
          i,
          r
        ) : (v._visibility |= 2, Rr(
          e,
          t,
          i,
          r,
          (t.subtreeFlags & 10256) !== 0 || !1
        ))), c & 2048 && Gf(x, t);
        break;
      case 24:
        ei(
          e,
          t,
          i,
          r
        ), c & 2048 && jf(t.alternate, t);
        break;
      case 30:
        o && (c = t.alternate, c !== null && (Ti(c.child, !0), Ti(t.child, !0))), ei(
          e,
          t,
          i,
          r
        );
        break;
      default:
        ei(
          e,
          t,
          i,
          r
        );
    }
  }
  function Rr(e, t, i, r, o) {
    for (o = o && ((t.subtreeFlags & 10256) !== 0 || !1), t = t.child; t !== null; ) {
      var c = e, v = t, x = i, D = r, Q = v.flags;
      switch (v.tag) {
        case 0:
        case 11:
        case 15:
          Rr(
            c,
            v,
            x,
            D,
            o
          ), Rs(8, v);
          break;
        case 23:
          break;
        case 22:
          var ie = v.stateNode;
          v.memoizedState !== null ? ie._visibility & 2 ? Rr(
            c,
            v,
            x,
            D,
            o
          ) : zs(
            c,
            v
          ) : (ie._visibility |= 2, Rr(
            c,
            v,
            x,
            D,
            o
          )), o && Q & 2048 && Gf(
            v.alternate,
            v
          );
          break;
        case 24:
          Rr(
            c,
            v,
            x,
            D,
            o
          ), o && Q & 2048 && jf(v.alternate, v);
          break;
        default:
          Rr(
            c,
            v,
            x,
            D,
            o
          );
      }
      t = t.sibling;
    }
  }
  function zs(e, t) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; ) {
        var i = e, r = t, o = r.flags;
        switch (r.tag) {
          case 22:
            zs(i, r), o & 2048 && Gf(
              r.alternate,
              r
            );
            break;
          case 24:
            zs(i, r), o & 2048 && jf(r.alternate, r);
            break;
          default:
            zs(i, r);
        }
        t = t.sibling;
      }
  }
  var $l = 8192;
  function Jl(e, t, i) {
    if (e.subtreeFlags & $l)
      for (e = e.child; e !== null; )
        _g(
          e,
          t,
          i
        ), e = e.sibling;
  }
  function _g(e, t, i) {
    switch (e.tag) {
      case 26:
        Jl(
          e,
          t,
          i
        ), e.flags & $l && (e.memoizedState !== null ? Yx(
          i,
          fi,
          e.memoizedState,
          e.memoizedProps
        ) : (e = e.stateNode, (t & 335544128) === t && Lp(i, e)));
        break;
      case 5:
        Jl(
          e,
          t,
          i
        ), e.flags & $l && (e = e.stateNode, (t & 335544128) === t && Lp(i, e));
        break;
      case 3:
      case 4:
        var r = fi;
        fi = Fs(e.stateNode.containerInfo), Jl(
          e,
          t,
          i
        ), fi = r;
        break;
      case 22:
        e.memoizedState === null && (r = e.alternate, r !== null && r.memoizedState !== null ? (r = $l, $l = 16777216, Jl(
          e,
          t,
          i
        ), $l = r) : Jl(
          e,
          t,
          i
        ));
        break;
      case 30:
        if ((e.flags & $l) !== 0 && (r = e.memoizedProps.name, r != null && r !== "auto")) {
          var o = e.stateNode;
          o.paired = null, ja === null && (ja = /* @__PURE__ */ new Map()), ja.set(r, o);
        }
        Jl(
          e,
          t,
          i
        );
        break;
      default:
        Jl(
          e,
          t,
          i
        );
    }
  }
  function zg(e) {
    var t = e.alternate;
    if (t !== null && (e = t.child, e !== null)) {
      t.child = null;
      do
        t = e.sibling, e.sibling = null, e = t;
      while (e !== null);
    }
  }
  function Os(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var i = 0; i < t.length; i++) {
          var r = t[i];
          da = r, Dg(
            r,
            e
          );
        }
      zg(e);
    }
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; )
        Og(e), e = e.sibling;
  }
  function Og(e) {
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        Os(e), e.flags & 2048 && fl(9, e, e.return);
        break;
      case 3:
        Os(e);
        break;
      case 12:
        Os(e);
        break;
      case 22:
        var t = e.stateNode;
        e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, iu(e)) : Os(e);
        break;
      default:
        Os(e);
    }
  }
  function iu(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var i = 0; i < t.length; i++) {
          var r = t[i];
          da = r, Dg(
            r,
            e
          );
        }
      zg(e);
    }
    for (e = e.child; e !== null; ) {
      switch (t = e, t.tag) {
        case 0:
        case 11:
        case 15:
          fl(8, t, t.return), iu(t);
          break;
        case 22:
          i = t.stateNode, i._visibility & 2 && (i._visibility &= -3, iu(t));
          break;
        default:
          iu(t);
      }
      e = e.sibling;
    }
  }
  function Dg(e, t) {
    for (; da !== null; ) {
      var i = da;
      switch (i.tag) {
        case 0:
        case 11:
        case 15:
          fl(8, i, t);
          break;
        case 23:
        case 22:
          if (i.memoizedState !== null && i.memoizedState.cachePool !== null) {
            var r = i.memoizedState.cachePool.pool;
            r != null && r.refCount++;
          }
          break;
        case 24:
          ms(i.memoizedState.cache);
      }
      if (r = i.child, r !== null) r.return = i, da = r;
      else
        e: for (i = e; da !== null; ) {
          r = da;
          var o = r.sibling, c = r.return;
          if (wg(r), r === i) {
            da = null;
            break e;
          }
          if (o !== null) {
            o.return = c, da = o;
            break e;
          }
          da = c;
        }
    }
  }
  var H2 = {
    getCacheForType: function(e) {
      var t = ga(ta), i = t.data.get(e);
      return i === void 0 && (i = e(), t.data.set(e, i)), i;
    },
    cacheSignal: function() {
      return ga(ta).controller.signal;
    }
  }, q2 = typeof WeakMap == "function" ? WeakMap : Map, hn = 0, Cn = null, Vt = null, It = 0, En = 0, Xa = null, hl = !1, Cr = !1, Xf = !1, Qi = 0, Qn = 0, ml = 0, er = 0, lu = 0, Ya = 0, _r = 0, Ds = null, La = null, Yf = !1, ru = 0, Ng = 0, su = 1 / 0, ou = null, gl = null, Hn = 0, hi = null, tr = null, _i = 0, Vf = 0, Pf = null, Bg = null, zr = null, Or = null, Dr = null, Ns = 0, uu = null;
  function Va() {
    return (hn & 2) !== 0 && It !== 0 ? It & -It : he.T !== null ? nd() : la();
  }
  function kg() {
    if (Ya === 0)
      if ((It & 536870912) === 0 || Ht) {
        var e = Jt;
        Jt <<= 1, (Jt & 3932160) === 0 && (Jt = 262144), Ya = e;
      } else Ya = 536870912;
    return e = pa.current, e !== null && (e.flags |= 32), Ya;
  }
  function Nr(e, t) {
    if (t != null) {
      var i = e.stateNode, r = i.ref;
      r === null && (r = i.ref = gp(
        Fi(e.memoizedProps, i)
      )), Or === null && (Or = []), Or.push(t.bind(null, r));
    }
  }
  function Ua(e, t, i) {
    (e === Cn && (En === 2 || En === 9) || e.cancelPendingCommit !== null) && (Br(e, 0), pl(
      e,
      It,
      Ya,
      !1
    )), Ne(e, i), ((hn & 2) === 0 || e !== Cn) && (e === Cn && ((hn & 2) === 0 && (er |= i), Qn === 4 && pl(
      e,
      It,
      Ya,
      !1
    )), zi(e));
  }
  function Lg(e, t, i) {
    if ((hn & 6) !== 0) throw Error(s(327));
    var r = !i && (t & 127) === 0 && (t & e.expiredLanes) === 0 || vn(e, t), o = r ? X2(e, t) : Qf(e, t, !0), c = r;
    do {
      if (o === 0) {
        Cr && !r && pl(e, t, 0, !1);
        break;
      } else {
        if (i = e.current.alternate, c && !G2(i)) {
          o = Qf(e, t, !1), c = !1;
          continue;
        }
        if (o === 2) {
          if (c = t, e.errorRecoveryDisabledLanes & c)
            var v = 0;
          else
            v = e.pendingLanes & -536870913, v = v !== 0 ? v : v & 536870912 ? 536870912 : 0;
          if (v !== 0) {
            t = v;
            e: {
              var x = e;
              o = Ds;
              var D = x.current.memoizedState.isDehydrated;
              if (D && (Br(x, v).flags |= 256), v = Qf(
                x,
                v,
                !1
              ), v !== 2 && v !== 6) {
                if (Xf && !D) {
                  x.errorRecoveryDisabledLanes |= c, er |= c, o = 4;
                  break e;
                }
                c = La, La = o, c !== null && (La === null ? La = c : La.push.apply(
                  La,
                  c
                ));
              }
              o = v;
            }
            if (c = !1, o !== 2) continue;
          }
        }
        if (o === 1) {
          Br(e, 0), pl(e, t, 0, !0);
          break;
        }
        e: {
          switch (r = e, c = o, c) {
            case 0:
            case 1:
              throw Error(s(345));
            case 4:
              if ((t & 4194048) !== t && (t & 62914560) !== t)
                break;
            case 6:
              pl(
                r,
                t,
                Ya,
                !hl
              );
              break e;
            case 2:
              La = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(s(329));
          }
          if ((t & 62914560) === t && (o = ru + 300 - Xe(), 10 < o)) {
            if (pl(
              r,
              t,
              Ya,
              !hl
            ), an(r, 0, !0) !== 0) break e;
            _i = t, r.timeoutHandle = hd(
              Ug.bind(
                null,
                r,
                i,
                La,
                ou,
                Yf,
                t,
                Ya,
                er,
                _r,
                hl,
                c,
                "Throttled",
                -0,
                0
              ),
              o
            );
            break e;
          }
          Ug(
            r,
            i,
            La,
            ou,
            Yf,
            t,
            Ya,
            er,
            _r,
            hl,
            c,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (!0);
    zi(e);
  }
  function Ug(e, t, i, r, o, c, v, x, D, Q, ie, pe, j, ne) {
    e.timeoutHandle = -1;
    var ke = t.subtreeFlags, Je = (c & 335544064) === c;
    if (pe = null, (Je || ke & 8192 || (ke & 16785408) === 16785408) && (pe = {
      stylesheets: null,
      count: 0,
      imgCount: 0,
      imgBytes: 0,
      suspenseyImages: [],
      waitingForImages: !0,
      waitingForViewTransition: !1,
      unsuspend: Un
    }, ja = null, _g(
      t,
      c,
      pe
    ), Je && (ke = pe, Je = e.containerInfo, Je = (Je.nodeType === 9 ? Je : Je.ownerDocument).__reactViewTransition, Je != null && (ke.count++, ke.waitingForViewTransition = !0, ke = Gs.bind(ke), Je.finished.then(ke, ke))), ke = (c & 62914560) === c ? ru - Xe() : (c & 4194048) === c ? Ng - Xe() : 0, ke = Vx(
      pe,
      ke
    ), ke !== null)) {
      _i = c, e.cancelPendingCommit = ke(
        Vg.bind(
          null,
          e,
          t,
          c,
          i,
          r,
          o,
          v,
          x,
          D,
          Q,
          ie,
          pe,
          null,
          j,
          ne
        )
      ), pl(e, c, v, !Q);
      return;
    }
    Vg(
      e,
      t,
      c,
      i,
      r,
      o,
      v,
      x,
      D,
      Q,
      ie,
      pe
    );
  }
  function G2(e) {
    for (var t = e; ; ) {
      var i = t.tag;
      if ((i === 0 || i === 11 || i === 15) && t.flags & 16384 && (i = t.updateQueue, i !== null && (i = i.stores, i !== null)))
        for (var r = 0; r < i.length; r++) {
          var o = i[r], c = o.getSnapshot;
          o = o.value;
          try {
            if (!qa(c(), o)) return !1;
          } catch {
            return !1;
          }
        }
      if (i = t.child, t.subtreeFlags & 16384 && i !== null)
        i.return = t, t = i;
      else {
        if (t === e) break;
        for (; t.sibling === null; ) {
          if (t.return === null || t.return === e) return !0;
          t = t.return;
        }
        t.sibling.return = t.return, t = t.sibling;
      }
    }
    return !0;
  }
  function pl(e, t, i, r) {
    t = Zn(e, t), t &= ~lu, t &= ~er, e.suspendedLanes |= t, e.pingedLanes &= ~t, r && (e.warmLanes |= t), r = e.expirationTimes;
    for (var o = t; 0 < o; ) {
      var c = 31 - De(o), v = 1 << c;
      r[c] = -1, o &= ~v;
    }
    i !== 0 && ut(e, i, t);
  }
  function cu() {
    return (hn & 6) === 0 ? (Bs(0), !1) : !0;
  }
  function If() {
    if (Vt !== null) {
      if (En === 0)
        var e = Vt.return;
      else
        e = Vt, ji = jl = null, ef(e), xr = null, vs = 0, e = Vt;
      for (; e !== null; )
        rg(e.alternate, e), e = e.return;
      Vt = null;
    }
  }
  function Br(e, t) {
    var i = e.timeoutHandle;
    return i !== -1 && (e.timeoutHandle = -1, fx(i)), i = e.cancelPendingCommit, i !== null && (e.cancelPendingCommit = null, i()), _i = 0, If(), Cn = e, Vt = i = qi(e.current, null), It = t, En = 0, Xa = null, hl = !1, Cr = vn(e, t), Xf = !1, _r = Ya = lu = er = ml = Qn = 0, La = Ds = null, Yf = !1, Qi = Zn(e, t), yo(), i;
  }
  function Fg(e, t) {
    Nt = null, he.H = Xo, t === br || t === _o ? (t = V0(), En = 3) : t === Gc ? (t = V0(), En = 4) : En = t === pf ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, Xa = t, Vt === null && (Qn = 1, Yo(
      e,
      Ka(t, e.current)
    ));
  }
  function Hg() {
    var e = pa.current;
    return e === null ? !0 : (It & 4194048) === It ? Sa === null : (It & 62914560) === It || (It & 536870912) !== 0 ? e === Sa : !1;
  }
  function qg() {
    var e = he.H;
    return he.H = Xo, e === null ? Xo : e;
  }
  function Gg() {
    var e = he.A;
    return he.A = H2, e;
  }
  function fu() {
    Qn = 4, hl || (It & 4194048) !== It && pa.current !== null || (Cr = !0), (ml & 134217727) === 0 && (er & 134217727) === 0 || Cn === null || pl(
      Cn,
      It,
      Ya,
      !1
    );
  }
  function Qf(e, t, i) {
    var r = hn;
    hn |= 2;
    var o = qg(), c = Gg();
    (Cn !== e || It !== t) && (ou = null, Br(e, t)), t = !1;
    var v = Qn;
    e: do
      try {
        if (En !== 0 && Vt !== null) {
          var x = Vt, D = Xa;
          switch (En) {
            case 8:
              If(), v = 6;
              break e;
            case 3:
            case 2:
            case 9:
            case 6:
              pa.current === null && (t = !0);
              var Q = En;
              if (En = 0, Xa = null, kr(e, x, D, Q), i && Cr) {
                v = 0;
                break e;
              }
              break;
            default:
              Q = En, En = 0, Xa = null, kr(e, x, D, Q);
          }
        }
        j2(), v = Qn;
        break;
      } catch (ie) {
        Fg(e, ie);
      }
    while (!0);
    return t && e.shellSuspendCounter++, ji = jl = null, hn = r, he.H = o, he.A = c, Vt === null && (Cn = null, It = 0, yo()), v;
  }
  function j2() {
    for (; Vt !== null; ) jg(Vt);
  }
  function X2(e, t) {
    var i = hn;
    hn |= 2;
    var r = qg(), o = Gg();
    Cn !== e || It !== t ? (ou = null, su = Xe() + 500, Br(e, t)) : Cr = vn(
      e,
      t
    );
    e: do
      try {
        if (En !== 0 && Vt !== null) {
          t = Vt;
          var c = Xa;
          t: switch (En) {
            case 1:
              En = 0, Xa = null, kr(e, t, c, 1);
              break;
            case 2:
            case 9:
              if (X0(c)) {
                En = 0, Xa = null, Xg(t);
                break;
              }
              t = function() {
                En !== 2 && En !== 9 || Cn !== e || (En = 7), zi(e);
              }, c.then(t, t);
              break e;
            case 3:
              En = 7;
              break e;
            case 4:
              En = 5;
              break e;
            case 7:
              X0(c) ? (En = 0, Xa = null, Xg(t)) : (En = 0, Xa = null, kr(e, t, c, 7));
              break;
            case 5:
              var v = null;
              switch (Vt.tag) {
                case 26:
                  v = Vt.memoizedState;
                case 5:
                case 27:
                  var x = Vt;
                  if (v ? Bp(v) : x.stateNode.complete) {
                    En = 0, Xa = null;
                    var D = x.sibling;
                    if (D !== null) Vt = D;
                    else {
                      var Q = x.return;
                      Q !== null ? (Vt = Q, du(Q)) : Vt = null;
                    }
                    break t;
                  }
              }
              En = 0, Xa = null, kr(e, t, c, 5);
              break;
            case 6:
              En = 0, Xa = null, kr(e, t, c, 6);
              break;
            case 8:
              If(), Qn = 6;
              break e;
            default:
              throw Error(s(462));
          }
        }
        Y2();
        break;
      } catch (ie) {
        Fg(e, ie);
      }
    while (!0);
    return ji = jl = null, he.H = r, he.A = o, hn = i, Vt !== null ? 0 : (Cn = null, It = 0, yo(), Qn);
  }
  function Y2() {
    for (; Vt !== null && !$t(); )
      jg(Vt);
  }
  function jg(e) {
    var t = ig(e.alternate, e, Qi);
    e.memoizedProps = e.pendingProps, t === null ? du(e) : Vt = t;
  }
  function Xg(e) {
    var t = e, i = t.alternate;
    switch (t.tag) {
      case 15:
      case 0:
        t = Wm(
          i,
          t,
          t.pendingProps,
          t.type,
          void 0,
          It
        );
        break;
      case 11:
        t = Wm(
          i,
          t,
          t.pendingProps,
          t.type.render,
          t.ref,
          It
        );
        break;
      case 5:
        ef(t);
        var r = t;
        r === ca && (Ht ? (Mo(r), r.tag === 5 && r.stateNode != null && (_n = r.stateNode)) : (Mo(r), Ht = !0));
      default:
        rg(i, t), t = Vt = D0(t, Qi), t = ig(i, t, Qi);
    }
    e.memoizedProps = e.pendingProps, t === null ? du(e) : Vt = t;
  }
  function kr(e, t, i, r) {
    ji = jl = null, ef(t), xr = null, vs = 0;
    var o = t.return;
    try {
      if (O2(
        e,
        o,
        t,
        i,
        It
      )) {
        Qn = 1, Yo(
          e,
          Ka(i, e.current)
        ), Vt = null;
        return;
      }
    } catch (c) {
      if (o !== null) throw Vt = o, c;
      Qn = 1, Yo(
        e,
        Ka(i, e.current)
      ), Vt = null;
      return;
    }
    t.flags & 32768 ? (Ht || r === 1 ? e = !0 : Cr || (It & 536870912) !== 0 ? e = !1 : (hl = e = !0, (r === 2 || r === 9 || r === 3 || r === 6) && (r = pa.current, r !== null && r.tag === 13 && (r.flags |= 16384))), Yg(t, e)) : du(t);
  }
  function du(e) {
    var t = e;
    do {
      if ((t.flags & 32768) !== 0) {
        Yg(
          t,
          hl
        );
        return;
      }
      e = t.return;
      var i = k2(
        t.alternate,
        t,
        Qi
      );
      if (i !== null) {
        Vt = i;
        return;
      }
      if (t = t.sibling, t !== null) {
        Vt = t;
        return;
      }
      Vt = t = e;
    } while (t !== null);
    Qn === 0 && (Qn = 5);
  }
  function Yg(e, t) {
    do {
      var i = L2(e.alternate, e);
      if (i !== null) {
        i.flags &= 32767, Vt = i;
        return;
      }
      if (i = e.return, i !== null && (i.flags |= 32768, i.subtreeFlags = 0, i.deletions = null), !t && (e = e.sibling, e !== null)) {
        Vt = e;
        return;
      }
      Vt = e = i;
    } while (e !== null);
    Qn = 6, Vt = null;
  }
  function Vg(e, t, i, r, o, c, v, x, D, Q, ie, pe) {
    e.cancelPendingCommit = null;
    do
      hu();
    while (Hn !== 0);
    if ((hn & 6) !== 0) throw Error(s(327));
    if (t !== null) {
      if (t === e.current) throw Error(s(177));
      e === Cn && (Vt = Cn = null, It = 0), tr = t, hi = e, _i = i, Pf = o, Bg = r, V2(
        e,
        t,
        i,
        v,
        x,
        D,
        pe
      );
    }
  }
  function V2(e, t, i, r, o, c, v) {
    var x = t.lanes | t.childLanes;
    if (Vf = x, x |= Cc, ct(
      e,
      i,
      x,
      r,
      o,
      c
    ), Or = null, (i & 335544064) === i ? (Dr = b2(e), r = 10262) : (Dr = null, r = 10256), (t.subtreeFlags & r) !== 0 || (t.flags & r) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, W2(nt, function() {
      return $f(), null;
    })) : (e.callbackNode = null, e.callbackPriority = 0), $o = !1, r = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || r) {
      r = he.T, he.T = null, o = Ce.p, Ce.p = 2, c = hn, hn |= 4;
      try {
        U2(e, t, i);
      } finally {
        hn = c, Ce.p = o, he.T = r;
      }
    }
    Hn = 1, $o ? zr = vx(
      v,
      e.containerInfo,
      Dr,
      Zf,
      Kf,
      I2,
      Wf,
      $f,
      P2
    ) : (Zf(), Kf(), Wf());
  }
  function P2(e) {
    if (Hn !== 0) {
      var t = hi.onRecoverableError;
      t(e, { componentStack: null });
    }
  }
  function I2() {
    Hn === 3 && (Hn = 0, Rg(tr, hi), Hn = 4);
  }
  function Zf() {
    if (Hn === 1) {
      Hn = 0;
      var e = hi, t = tr, i = _i, r = (t.flags & 13878) !== 0;
      if ((t.subtreeFlags & 13878) !== 0 || r) {
        r = he.T, he.T = null;
        var o = Ce.p;
        Ce.p = 2;
        var c = hn;
        hn |= 4;
        try {
          _s = tu = !1, Tg(t, e, i), i = cd;
          var v = E0(e.containerInfo), x = i.focusedElem, D = i.selectionRange;
          if (v !== x && x && x.ownerDocument && w0(
            x.ownerDocument.documentElement,
            x
          )) {
            if (D !== null && Sc(x)) {
              var Q = D.start, ie = D.end;
              if (ie === void 0 && (ie = Q), "selectionStart" in x)
                x.selectionStart = Q, x.selectionEnd = Math.min(
                  ie,
                  x.value.length
                );
              else {
                var pe = x.ownerDocument || document, j = pe && pe.defaultView || window;
                if (j.getSelection) {
                  var ne = j.getSelection(), ke = x.textContent.length, Je = Math.min(D.start, ke), Bt = D.end === void 0 ? Je : Math.min(D.end, ke);
                  !ne.extend && Je > Bt && (v = Bt, Bt = Je, Je = v);
                  var V = x0(
                    x,
                    Je
                  ), F = x0(
                    x,
                    Bt
                  );
                  if (V && F && (ne.rangeCount !== 1 || ne.anchorNode !== V.node || ne.anchorOffset !== V.offset || ne.focusNode !== F.node || ne.focusOffset !== F.offset)) {
                    var $ = pe.createRange();
                    $.setStart(V.node, V.offset), ne.removeAllRanges(), Je > Bt ? (ne.addRange($), ne.extend(F.node, F.offset)) : ($.setEnd(F.node, F.offset), ne.addRange($));
                  }
                }
              }
            }
            for (pe = [], ne = x; ne = ne.parentNode; )
              ne.nodeType === 1 && pe.push({
                element: ne,
                left: ne.scrollLeft,
                top: ne.scrollTop
              });
            for (typeof x.focus == "function" && x.focus(), x = 0; x < pe.length; x++) {
              var ge = pe[x];
              ge.element.scrollLeft = ge.left, ge.element.scrollTop = ge.top;
            }
          }
          Xr = !!ud, cd = ud = null;
        } finally {
          hn = c, Ce.p = o, he.T = r;
        }
      }
      e.current = t, Hn = 2;
    }
  }
  function Kf() {
    if (Hn === 2) {
      Hn = 0;
      var e = hi, t = tr, i = (t.flags & 8772) !== 0;
      if ((t.subtreeFlags & 8772) !== 0 || i) {
        i = he.T, he.T = null;
        var r = Ce.p;
        Ce.p = 2;
        var o = hn;
        hn |= 4;
        try {
          bg(e, t.alternate, t);
        } finally {
          hn = o, Ce.p = r, he.T = i;
        }
      }
      Hn = 3;
    }
  }
  function Wf() {
    if (Hn === 4 || Hn === 3) {
      Hn = 0;
      var e = zr;
      zr = null, de();
      var t = hi, i = tr, r = _i, o = Bg, c = (r & 335544064) === r ? 10262 : 10256;
      if ((i.subtreeFlags & c) !== 0 || (i.flags & c) !== 0 ? Hn = 5 : (Hn = 0, tr = hi = null, Pg(t, t.pendingLanes)), c = t.pendingLanes, c === 0 && (gl = null), pt(r), i = i.stateNode, Mt && typeof Mt.onCommitFiberRoot == "function")
        try {
          Mt.onCommitFiberRoot(
            vt,
            i,
            void 0,
            (i.current.flags & 128) === 128
          );
        } catch {
        }
      if (o !== null) {
        i = he.T, c = Ce.p, Ce.p = 2, he.T = null;
        try {
          for (var v = t.onRecoverableError, x = 0; x < o.length; x++) {
            var D = o[x];
            v(D.value, {
              componentStack: D.stack
            });
          }
        } finally {
          he.T = i, Ce.p = c;
        }
      }
      if (o = Or, v = Dr, Dr = null, o !== null && (Or = null, v === null && (v = []), e !== null))
        for (D = 0; D < o.length; D++)
          i = (0, o[D])(
            v
          ), i !== void 0 && e.finished.finally(i);
      (_i & 3) !== 0 && hu(), zi(t), c = t.pendingLanes, (r & 261930) !== 0 && (c & 42) !== 0 ? t === uu ? Ns++ : (Ns = 0, uu = t) : (Ns = 0, uu = null), Bs(0);
    }
  }
  function Pg(e, t) {
    (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, ms(t)));
  }
  function hu() {
    return zr !== null && (zr.skipTransition(), zr = null), Zf(), Kf(), Wf(), $f();
  }
  function $f() {
    if (Hn !== 5) return !1;
    var e = hi, t = Vf;
    Vf = 0;
    var i = pt(_i), r = he.T, o = Ce.p;
    try {
      Ce.p = 32 > i ? 32 : i, he.T = null, i = Pf, Pf = null;
      var c = hi, v = _i;
      if (Hn = 0, tr = hi = null, _i = 0, (hn & 6) !== 0) throw Error(s(331));
      var x = hn;
      if (hn |= 4, Og(c.current), Cg(
        c,
        c.current,
        v,
        i
      ), hn = x, Bs(0, !1), Mt && typeof Mt.onPostCommitFiberRoot == "function")
        try {
          Mt.onPostCommitFiberRoot(vt, c);
        } catch {
        }
      return !0;
    } finally {
      Ce.p = o, he.T = r, Pg(e, t);
    }
  }
  function Ig(e, t, i) {
    t = Ka(i, t), t = gf(e.stateNode, t, 2), e = sl(e, t, 2), e !== null && (Ne(e, 2), zi(e));
  }
  function Sn(e, t, i) {
    if (e.tag === 3)
      Ig(e, e, i);
    else
      for (; t !== null; ) {
        if (t.tag === 3) {
          Ig(
            t,
            e,
            i
          );
          break;
        } else if (t.tag === 1) {
          var r = t.stateNode;
          if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (gl === null || !gl.has(r))) {
            e = Ka(i, e), i = Xm(2), r = sl(t, i, 2), r !== null && (Ym(
              i,
              r,
              t,
              e
            ), Ne(r, 2), zi(r));
            break;
          }
        }
        t = t.return;
      }
  }
  function Jf(e, t, i) {
    var r = e.pingCache;
    if (r === null) {
      r = e.pingCache = new q2();
      var o = /* @__PURE__ */ new Set();
      r.set(t, o);
    } else
      o = r.get(t), o === void 0 && (o = /* @__PURE__ */ new Set(), r.set(t, o));
    o.has(i) || (Xf = !0, o.add(i), e = Q2.bind(null, e, t, i), t.then(e, e));
  }
  function Q2(e, t, i) {
    var r = e.pingCache;
    r !== null && r.delete(t), e.pingedLanes |= e.suspendedLanes & i, e.warmLanes &= ~i, Cn === e && (It & i) === i && ((Qn === 4 || Qn === 3 && (It & 62914560) === It && 300 > Xe() - ru) && (hn & 2) === 0 ? Br(e, 0) : lu |= i, _r === It && (_r = 0)), zi(e);
  }
  function Qg(e, t) {
    t === 0 && (t = wa()), e = Hl(e, t), e !== null && (Ne(e, t), zi(e));
  }
  function Z2(e) {
    var t = e.memoizedState, i = 0;
    t !== null && (i = t.retryLane), Qg(e, i);
  }
  function K2(e, t) {
    var i = 0;
    switch (e.tag) {
      case 31:
      case 13:
        var r = e.stateNode, o = e.memoizedState;
        o !== null && (i = o.retryLane);
        break;
      case 19:
        r = e.stateNode;
        break;
      case 22:
        r = e.stateNode._retryCache;
        break;
      default:
        throw Error(s(314));
    }
    r !== null && r.delete(t), Qg(e, i);
  }
  function W2(e, t) {
    return gn(e, t);
  }
  var Lr = null, Ur = null, ed = !1, mu = !1, td = !1, vl = 0;
  function zi(e) {
    e !== Ur && e.next === null && (Ur === null ? Lr = Ur = e : Ur = Ur.next = e), mu = !0, ed || (ed = !0, J2());
  }
  function Bs(e, t) {
    if (!td && mu) {
      td = !0;
      do
        for (var i = !1, r = Lr; r !== null; ) {
          if (e !== 0) {
            var o = r.pendingLanes;
            if (o === 0) var c = 0;
            else {
              var v = r.suspendedLanes, x = r.pingedLanes;
              c = (1 << 31 - De(42 | e) + 1) - 1, c &= o & ~(v & ~x), c = c & 201326741 ? c & 201326741 | 1 : c ? c | 2 : 0;
            }
            c !== 0 && (i = !0, $g(r, c));
          } else
            c = It, c = an(
              r,
              r === Cn ? c : 0,
              r.cancelPendingCommit !== null || r.timeoutHandle !== -1
            ), (c & 3) === 0 || vn(r, c) || (i = !0, $g(r, c));
          r = r.next;
        }
      while (i);
      td = !1;
    }
  }
  function $2() {
    Zg();
  }
  function Zg() {
    mu = ed = !1;
    var e = 0;
    vl !== 0 && cx() && (e = vl);
    for (var t = Xe(), i = null, r = Lr; r !== null; ) {
      var o = r.next, c = Kg(r, t);
      c === 0 ? (r.next = null, i === null ? Lr = o : i.next = o, o === null && (Ur = i)) : (i = r, (e !== 0 || (c & 3) !== 0) && (mu = !0)), r = o;
    }
    Hn !== 0 && Hn !== 5 || Bs(e), vl !== 0 && (vl = 0);
  }
  function Kg(e, t) {
    for (var i = e.suspendedLanes, r = e.pingedLanes, o = e.expirationTimes, c = e.pendingLanes & -62914561; 0 < c; ) {
      var v = 31 - De(c), x = 1 << v, D = o[v];
      D === -1 ? ((x & i) === 0 || (x & r) !== 0) && (o[v] = ea(x, t)) : D <= t && (e.expiredLanes |= x), c &= ~x;
    }
    if (t = Cn, i = It, i = an(
      e,
      e === t ? i : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), r = e.callbackNode, i === 0 || e === t && (En === 2 || En === 9) || e.cancelPendingCommit !== null)
      return r !== null && r !== null && pn(r), e.callbackNode = null, e.callbackPriority = 0;
    if ((i & 3) === 0 || vn(e, i)) {
      if (t = i & -i, t === e.callbackPriority) return t;
      switch (r !== null && pn(r), pt(i)) {
        case 2:
        case 8:
          i = Ot;
          break;
        case 32:
          i = nt;
          break;
        case 268435456:
          i = oe;
          break;
        default:
          i = nt;
      }
      return r = Wg.bind(null, e), i = gn(i, r), e.callbackPriority = t, e.callbackNode = i, t;
    }
    return r !== null && r !== null && pn(r), e.callbackPriority = 2, e.callbackNode = null, 2;
  }
  function Wg(e, t) {
    if (Hn !== 0 && Hn !== 5)
      return e.callbackNode = null, e.callbackPriority = 0, null;
    var i = e.callbackNode;
    if (hu() && e.callbackNode !== i)
      return null;
    var r = It;
    return r = an(
      e,
      e === Cn ? r : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), r === 0 ? null : (Lg(e, r, t), Kg(e, Xe()), e.callbackNode != null && e.callbackNode === i ? Wg.bind(null, e) : null);
  }
  function $g(e, t) {
    if (hu()) return null;
    Lg(e, t, !0);
  }
  function J2() {
    dx(function() {
      (hn & 6) !== 0 ? gn(
        St,
        $2
      ) : Zg();
    });
  }
  function nd() {
    if (vl === 0) {
      var e = Vl;
      e === 0 && (e = Ct, Ct <<= 1, (Ct & 261888) === 0 && (Ct = 256)), vl = e;
    }
    return vl;
  }
  function Jg(e) {
    return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : bi(e);
  }
  function ex(e, t, i, r, o) {
    if (t === "submit" && i && i.stateNode === o) {
      var c = Jg(
        (o[A] || null).action
      ), v = r.submitter;
      v && (t = (t = v[A] || null) ? Jg(t.formAction) : v.getAttribute("formAction"), t !== null && (c = t, v = null));
      var x = new Da(
        "action",
        "action",
        null,
        r,
        o
      );
      e.push({
        event: x,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (r.defaultPrevented) {
                if (vl !== 0) {
                  var D = new FormData(o, v);
                  cf(
                    i,
                    {
                      pending: !0,
                      data: D,
                      method: o.method,
                      action: c
                    },
                    null,
                    D
                  );
                }
              } else
                typeof c == "function" && (x.preventDefault(), D = new FormData(o, v), cf(
                  i,
                  {
                    pending: !0,
                    data: D,
                    method: o.method,
                    action: c
                  },
                  c,
                  D
                ));
            },
            currentTarget: o
          }
        ]
      });
    }
  }
  for (var ad = 0; ad < Rc.length; ad++) {
    var id = Rc[ad], tx = id.toLowerCase(), nx = id[0].toUpperCase() + id.slice(1);
    ui(
      tx,
      "on" + nx
    );
  }
  ui(T0, "onAnimationEnd"), ui(A0, "onAnimationIteration"), ui(R0, "onAnimationStart"), ui("dblclick", "onDoubleClick"), ui("focusin", "onFocus"), ui("focusout", "onBlur"), ui(f2, "onTransitionRun"), ui(d2, "onTransitionStart"), ui(h2, "onTransitionCancel"), ui(C0, "onTransitionEnd"), en("onMouseEnter", ["mouseout", "mouseover"]), en("onMouseLeave", ["mouseout", "mouseover"]), en("onPointerEnter", ["pointerout", "pointerover"]), en("onPointerLeave", ["pointerout", "pointerover"]), sn(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  ), sn(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  ), sn("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]), sn(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  ), sn(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  ), sn(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var ks = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), ax = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(ks)
  );
  function ep(e, t) {
    t = (t & 4) !== 0;
    for (var i = 0; i < e.length; i++) {
      var r = e[i], o = r.event;
      r = r.listeners;
      e: {
        var c = void 0;
        if (t)
          for (var v = r.length - 1; 0 <= v; v--) {
            var x = r[v], D = x.instance, Q = x.currentTarget;
            if (x = x.listener, D !== c && o.isPropagationStopped())
              break e;
            c = x, o.currentTarget = Q;
            try {
              c(o);
            } catch (ie) {
              vo(ie);
            }
            o.currentTarget = null, c = D;
          }
        else
          for (v = 0; v < r.length; v++) {
            if (x = r[v], D = x.instance, Q = x.currentTarget, x = x.listener, D !== c && o.isPropagationStopped())
              break e;
            c = x, o.currentTarget = Q;
            try {
              c(o);
            } catch (ie) {
              vo(ie);
            }
            o.currentTarget = null, c = D;
          }
      }
    }
  }
  function Pt(e, t) {
    var i = t[ee];
    i === void 0 && (i = t[ee] = /* @__PURE__ */ new Set());
    var r = e + "__bubble";
    i.has(r) || (tp(t, e, 2, !1), i.add(r));
  }
  function ld(e, t, i) {
    var r = 0;
    t && (r |= 4), tp(
      i,
      e,
      r,
      t
    );
  }
  var gu = "_reactListening" + Math.random().toString(36).slice(2);
  function rd(e) {
    if (!e[gu]) {
      e[gu] = !0, Se.forEach(function(i) {
        i !== "selectionchange" && (ax.has(i) || ld(i, !1, e), ld(i, !0, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[gu] || (t[gu] = !0, ld("selectionchange", !1, t));
    }
  }
  function tp(e, t, i, r) {
    switch (Yp(t)) {
      case 2:
        var o = Zx;
        break;
      case 8:
        o = Kx;
        break;
      default:
        o = Ad;
    }
    i = o.bind(
      null,
      t,
      i,
      e
    ), o = void 0, !Oa || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (o = !0), r ? o !== void 0 ? e.addEventListener(t, i, {
      capture: !0,
      passive: o
    }) : e.addEventListener(t, i, !0) : o !== void 0 ? e.addEventListener(t, i, {
      passive: o
    }) : e.addEventListener(t, i, !1);
  }
  function sd(e, t, i, r, o) {
    var c = r;
    if ((t & 1) === 0 && (t & 2) === 0 && r !== null)
      e: for (; ; ) {
        if (r === null) return;
        var v = r.tag;
        if (v === 3 || v === 4) {
          var x = r.stateNode.containerInfo;
          if (x === o) break;
          if (v === 4)
            for (v = r.return; v !== null; ) {
              var D = v.tag;
              if ((D === 3 || D === 4) && v.stateNode.containerInfo === o)
                return;
              v = v.return;
            }
          for (; x !== null; ) {
            if (v = Re(x), v === null) return;
            if (D = v.tag, D === 5 || D === 6 || D === 26 || D === 27) {
              r = c = v;
              continue e;
            }
            x = x.parentNode;
          }
        }
        r = r.return;
      }
    Bl(function() {
      var Q = c, ie = Ui(i), pe = [];
      e: {
        var j = _0.get(e);
        if (j !== void 0) {
          var ne = Da, ke = e;
          switch (e) {
            case "keypress":
              if (Ll(i) === 0) break e;
            case "keydown":
            case "keyup":
              ne = Gb;
              break;
            case "focusin":
              ke = "focus", ne = vc;
              break;
            case "focusout":
              ke = "blur", ne = vc;
              break;
            case "beforeblur":
            case "afterblur":
              ne = vc;
              break;
            case "click":
              if (i.button === 2) break e;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              ne = i0;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              ne = _b;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              ne = Pb;
              break;
            case T0:
            case A0:
            case R0:
              ne = Db;
              break;
            case C0:
              ne = Qb;
              break;
            case "scroll":
            case "scrollend":
              ne = ur;
              break;
            case "wheel":
              ne = Kb;
              break;
            case "copy":
            case "cut":
            case "paste":
              ne = Bb;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              ne = r0;
              break;
            case "submit":
              ne = Yb;
              break;
            case "toggle":
            case "beforetoggle":
              ne = $b;
          }
          var Je = (t & 4) !== 0, Bt = !Je && (e === "scroll" || e === "scrollend"), V = Je ? j !== null ? j + "Capture" : null : j;
          Je = [];
          for (var F = Q, $; F !== null; ) {
            var ge = F;
            if ($ = ge.stateNode, ge = ge.tag, ge !== 5 && ge !== 26 && ge !== 27 || $ === null || V === null || (ge = Ha(F, V), ge != null && Je.push(
              Ls(F, ge, $)
            )), Bt) break;
            F = F.return;
          }
          0 < Je.length && (j = new ne(
            j,
            ke,
            null,
            i,
            ie
          ), pe.push({ event: j, listeners: Je }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (ne = e === "mouseover" || e === "pointerover", j = e === "mouseout" || e === "pointerout", ne && i !== Li && (ke = i.relatedTarget || i.fromElement) && (Re(ke) || ke[J]))
            break e;
          (j || ne) && (ke = ie.window === ie ? ie : (ne = ie.ownerDocument) ? ne.defaultView || ne.parentWindow : window, j ? (ne = i.relatedTarget || i.toElement, j = Q, ne = ne ? Re(ne) : null, ne !== null && (Bt = f(ne), Je = ne.tag, ne !== Bt || Je !== 5 && Je !== 27 && Je !== 6) && (ne = null)) : (j = null, ne = Q), j !== ne && (Je = i0, ge = "onMouseLeave", V = "onMouseEnter", F = "mouse", (e === "pointerout" || e === "pointerover") && (Je = r0, ge = "onPointerLeave", V = "onPointerEnter", F = "pointer"), Bt = j == null ? ke : Ue(j), $ = ne == null ? ke : Ue(ne), ke = new Je(
            ge,
            F + "leave",
            j,
            i,
            ie
          ), ke.target = Bt, ke.relatedTarget = $, ge = null, Re(ie) === Q && (Je = new Je(
            V,
            F + "enter",
            ne,
            i,
            ie
          ), Je.target = $, Je.relatedTarget = Bt, ge = Je), Bt = ge, Je = j && ne ? G(
            j,
            ne,
            ix
          ) : null, j !== null && np(
            pe,
            ke,
            j,
            Je,
            !1
          ), ne !== null && Bt !== null && np(
            pe,
            Bt,
            ne,
            Je,
            !0
          )));
        }
        e: {
          if (j = Q ? Ue(Q) : window, ne = j.nodeName && j.nodeName.toLowerCase(), ne === "select" || ne === "input" && j.type === "file")
            var We = m0;
          else if (d0(j))
            if (g0)
              We = o2;
            else {
              We = r2;
              var Qt = l2;
            }
          else
            ne = j.nodeName, !ne || ne.toLowerCase() !== "input" || j.type !== "checkbox" && j.type !== "radio" ? Q && Qa(Q.elementType) && (We = m0) : We = s2;
          if (We && (We = We(e, Q))) {
            h0(
              pe,
              We,
              i,
              ie
            );
            break e;
          }
          Qt && Qt(e, j, Q);
        }
        switch (Qt = Q ? Ue(Q) : window, e) {
          case "focusin":
            (d0(Qt) || Qt.contentEditable === "true") && (fr = Qt, Mc = Q, fs = null);
            break;
          case "focusout":
            fs = Mc = fr = null;
            break;
          case "mousedown":
            Tc = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            Tc = !1, S0(pe, i, ie);
            break;
          case "selectionchange":
            if (c2) break;
          case "keydown":
          case "keyup":
            S0(pe, i, ie);
        }
        var ot;
        if (bc)
          e: {
            switch (e) {
              case "compositionstart":
                var xt = "onCompositionStart";
                break e;
              case "compositionend":
                xt = "onCompositionEnd";
                break e;
              case "compositionupdate":
                xt = "onCompositionUpdate";
                break e;
            }
            xt = void 0;
          }
        else
          cr ? c0(e, i) && (xt = "onCompositionEnd") : e === "keydown" && i.keyCode === 229 && (xt = "onCompositionStart");
        xt && (s0 && i.locale !== "ko" && (cr || xt !== "onCompositionStart" ? xt === "onCompositionEnd" && cr && (ot = ls()) : (oi = ie, or = "value" in oi ? oi.value : oi.textContent, cr = !0)), Qt = pu(Q, xt), 0 < Qt.length && (xt = new l0(
          xt,
          e,
          null,
          i,
          ie
        ), pe.push({ event: xt, listeners: Qt }), ot ? xt.data = ot : (ot = f0(i), ot !== null && (xt.data = ot)))), (ot = e2 ? t2(e, i) : n2(e, i)) && (xt = pu(Q, "onBeforeInput"), 0 < xt.length && (Qt = new l0(
          "onBeforeInput",
          "beforeinput",
          null,
          i,
          ie
        ), pe.push({
          event: Qt,
          listeners: xt
        }), Qt.data = ot)), ex(
          pe,
          e,
          Q,
          i,
          ie
        );
      }
      ep(pe, t);
    });
  }
  function Ls(e, t, i) {
    return {
      instance: e,
      listener: t,
      currentTarget: i
    };
  }
  function pu(e, t) {
    for (var i = t + "Capture", r = []; e !== null; ) {
      var o = e, c = o.stateNode;
      if (o = o.tag, o !== 5 && o !== 26 && o !== 27 || c === null || (o = Ha(e, i), o != null && r.unshift(
        Ls(e, o, c)
      ), o = Ha(e, t), o != null && r.push(
        Ls(e, o, c)
      )), e.tag === 3) return r;
      e = e.return;
    }
    return [];
  }
  function ix(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5 && e.tag !== 27);
    return e || null;
  }
  function np(e, t, i, r, o) {
    for (var c = t._reactName, v = []; i !== null && i !== r; ) {
      var x = i, D = x.alternate, Q = x.stateNode;
      if (x = x.tag, D !== null && D === r) break;
      x !== 5 && x !== 26 && x !== 27 || Q === null || (D = Q, o ? (Q = Ha(i, c), Q != null && v.unshift(
        Ls(i, Q, D)
      )) : o || (Q = Ha(i, c), Q != null && v.push(
        Ls(i, Q, D)
      ))), i = i.return;
    }
    v.length !== 0 && e.push({ event: t, listeners: v });
  }
  var lx = /\r\n?/g, rx = /\u0000|\uFFFD/g;
  function ap(e) {
    return (typeof e == "string" ? e : "" + e).replace(lx, `
`).replace(rx, "");
  }
  function ip(e, t) {
    return t = ap(t), ap(e) === t;
  }
  function Mn(e, t, i, r, o, c) {
    switch (i) {
      case "children":
        if (typeof r == "string")
          t === "body" || t === "textarea" && r === "" || Ia(e, r);
        else if (typeof r == "number" || typeof r == "bigint")
          t !== "body" && Ia(e, "" + r);
        else return;
        break;
      case "className":
        xn(e, "class", r);
        break;
      case "tabIndex":
        xn(e, "tabindex", r);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        xn(e, i, r);
        break;
      case "style":
        Aa(e, r, c);
        return;
      case "data":
        if (t !== "object") {
          xn(e, "data", r);
          break;
        }
      case "src":
      case "href":
        if (r === "" && (t !== "a" || i !== "href")) {
          e.removeAttribute(i);
          break;
        }
        if (r == null || typeof r == "function" || typeof r == "symbol" || typeof r == "boolean") {
          e.removeAttribute(i);
          break;
        }
        r = bi(r), e.setAttribute(i, r);
        break;
      case "action":
      case "formAction":
        if (typeof r == "function") {
          e.setAttribute(
            i,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
          );
          break;
        } else
          typeof c == "function" && (i === "formAction" ? (t !== "input" && Mn(e, t, "name", o.name, o, null), Mn(
            e,
            t,
            "formEncType",
            o.formEncType,
            o,
            null
          ), Mn(
            e,
            t,
            "formMethod",
            o.formMethod,
            o,
            null
          ), Mn(
            e,
            t,
            "formTarget",
            o.formTarget,
            o,
            null
          )) : (Mn(e, t, "encType", o.encType, o, null), Mn(e, t, "method", o.method, o, null), Mn(e, t, "target", o.target, o, null)));
        if (r == null || typeof r == "symbol" || typeof r == "boolean") {
          e.removeAttribute(i);
          break;
        }
        r = bi(r), e.setAttribute(i, r);
        break;
      case "onClick":
        r != null && (e.onclick = Un);
        return;
      case "onScroll":
        r != null && Pt("scroll", e);
        return;
      case "onScrollEnd":
        r != null && Pt("scrollend", e);
        return;
      case "dangerouslySetInnerHTML":
        if (r != null) {
          if (typeof r != "object" || !("__html" in r))
            throw Error(s(61));
          if (i = r.__html, i != null) {
            if (o.children != null) throw Error(s(60));
            (c != null ? c.__html : void 0) !== i && (e.innerHTML = i);
          }
        }
        break;
      case "multiple":
        e.multiple = r && typeof r != "function" && typeof r != "symbol";
        break;
      case "muted":
        e.muted = r && typeof r != "function" && typeof r != "symbol";
        break;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "defaultValue":
      case "defaultChecked":
      case "innerHTML":
      case "ref":
        break;
      case "autoFocus":
        break;
      case "xlinkHref":
        if (r == null || typeof r == "function" || typeof r == "boolean" || typeof r == "symbol") {
          e.removeAttribute("xlink:href");
          break;
        }
        i = bi(r), e.setAttributeNS(
          "http://www.w3.org/1999/xlink",
          "xlink:href",
          i
        );
        break;
      case "contentEditable":
      case "spellCheck":
      case "draggable":
      case "value":
      case "autoReverse":
      case "externalResourcesRequired":
      case "focusable":
      case "preserveAlpha":
        r != null && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(i, r) : e.removeAttribute(i);
        break;
      case "inert":
      case "allowFullScreen":
      case "async":
      case "autoPlay":
      case "controls":
      case "credentialless":
      case "default":
      case "defer":
      case "disabled":
      case "disablePictureInPicture":
      case "disableRemotePlayback":
      case "formNoValidate":
      case "hidden":
      case "loop":
      case "noModule":
      case "noValidate":
      case "open":
      case "playsInline":
      case "readOnly":
      case "required":
      case "reversed":
      case "scoped":
      case "seamless":
      case "itemScope":
        r && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(i, "") : e.removeAttribute(i);
        break;
      case "capture":
      case "download":
        r === !0 ? e.setAttribute(i, "") : r !== !1 && r != null && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(i, r) : e.removeAttribute(i);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        r != null && typeof r != "function" && typeof r != "symbol" && !isNaN(r) && 1 <= r ? e.setAttribute(i, r) : e.removeAttribute(i);
        break;
      case "rowSpan":
      case "start":
        r == null || typeof r == "function" || typeof r == "symbol" || isNaN(r) ? e.removeAttribute(i) : e.setAttribute(i, r);
        break;
      case "popover":
        Pt("beforetoggle", e), Pt("toggle", e), yn(e, "popover", r);
        break;
      case "xlinkActuate":
        Dn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          r
        );
        break;
      case "xlinkArcrole":
        Dn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          r
        );
        break;
      case "xlinkRole":
        Dn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          r
        );
        break;
      case "xlinkShow":
        Dn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          r
        );
        break;
      case "xlinkTitle":
        Dn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          r
        );
        break;
      case "xlinkType":
        Dn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          r
        );
        break;
      case "xmlBase":
        Dn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          r
        );
        break;
      case "xmlLang":
        Dn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          r
        );
        break;
      case "xmlSpace":
        Dn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          r
        );
        break;
      case "is":
        yn(e, "is", r);
        break;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!(2 < i.length) || i[0] !== "o" && i[0] !== "O" || i[1] !== "n" && i[1] !== "N")
          i = Ra.get(i) || i, yn(e, i, r);
        else return;
    }
    Tt = !0;
  }
  function od(e, t, i, r, o, c) {
    switch (i) {
      case "style":
        Aa(e, r, c);
        return;
      case "dangerouslySetInnerHTML":
        if (r != null) {
          if (typeof r != "object" || !("__html" in r))
            throw Error(s(61));
          if (i = r.__html, i != null) {
            if (o.children != null) throw Error(s(60));
            (c != null ? c.__html : void 0) !== i && (e.innerHTML = i);
          }
        }
        break;
      case "children":
        if (typeof r == "string") Ia(e, r);
        else if (typeof r == "number" || typeof r == "bigint")
          Ia(e, "" + r);
        else return;
        break;
      case "onScroll":
        r != null && Pt("scroll", e);
        return;
      case "onScrollEnd":
        r != null && Pt("scrollend", e);
        return;
      case "onClick":
        r != null && (e.onclick = Un);
        return;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "innerHTML":
      case "ref":
        return;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!fn.hasOwnProperty(i))
          e: {
            if (i[0] === "o" && i[1] === "n" && (o = i.endsWith("Capture"), c = i.slice(2, o ? i.length - 7 : void 0), t = e[A] || null, t = t != null ? t[i] : null, typeof t == "function" && e.removeEventListener(c, t, o), typeof r == "function")) {
              typeof t != "function" && t !== null && (i in e ? e[i] = null : e.hasAttribute(i) && e.removeAttribute(i)), e.addEventListener(c, r, o);
              break e;
            }
            Tt = !0, i in e ? e[i] = r : r === !0 ? e.setAttribute(i, "") : yn(e, i, r);
          }
        return;
    }
    Tt = !0;
  }
  function ba(e, t, i) {
    switch (t) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "img":
        Pt("error", e), Pt("load", e);
        var r = !1, o = !1, c;
        for (c in i)
          if (i.hasOwnProperty(c)) {
            var v = i[c];
            if (v != null)
              switch (c) {
                case "src":
                  r = !0;
                  break;
                case "srcSet":
                  o = !0;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(s(137, t));
                default:
                  Mn(e, t, c, v, i, null);
              }
          }
        o && Mn(e, t, "srcSet", i.srcSet, i, null), r && Mn(e, t, "src", i.src, i, null);
        return;
      case "input":
        Pt("invalid", e);
        var x = c = v = o = null, D = null, Q = null;
        for (r in i)
          if (i.hasOwnProperty(r)) {
            var ie = i[r];
            if (ie != null)
              switch (r) {
                case "name":
                  o = ie;
                  break;
                case "type":
                  v = ie;
                  break;
                case "checked":
                  D = ie;
                  break;
                case "defaultChecked":
                  Q = ie;
                  break;
                case "value":
                  c = ie;
                  break;
                case "defaultValue":
                  x = ie;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (ie != null)
                    throw Error(s(137, t));
                  break;
                default:
                  Mn(e, t, r, ie, i, null);
              }
          }
        jn(
          e,
          c,
          x,
          D,
          Q,
          v,
          o,
          !1
        );
        return;
      case "select":
        Pt("invalid", e), r = v = c = null;
        for (o in i)
          if (i.hasOwnProperty(o) && (x = i[o], x != null))
            switch (o) {
              case "value":
                c = x;
                break;
              case "defaultValue":
                v = x;
                break;
              case "multiple":
                r = x;
              default:
                Mn(e, t, o, x, i, null);
            }
        t = c, i = v, e.multiple = !!r, t != null ? wn(e, !!r, t, !1) : i != null && wn(e, !!r, i, !0);
        return;
      case "textarea":
        Pt("invalid", e), c = o = r = null;
        for (v in i)
          if (i.hasOwnProperty(v) && (x = i[v], x != null))
            switch (v) {
              case "value":
                r = x;
                break;
              case "defaultValue":
                o = x;
                break;
              case "children":
                c = x;
                break;
              case "dangerouslySetInnerHTML":
                if (x != null) throw Error(s(91));
                break;
              default:
                Mn(e, t, v, x, i, null);
            }
        Nn(e, r, o, c);
        return;
      case "option":
        for (D in i)
          if (i.hasOwnProperty(D) && (r = i[D], r != null))
            switch (D) {
              case "selected":
                e.selected = r && typeof r != "function" && typeof r != "symbol";
                break;
              default:
                Mn(e, t, D, r, i, null);
            }
        return;
      case "dialog":
        Pt("beforetoggle", e), Pt("toggle", e), Pt("cancel", e), Pt("close", e);
        break;
      case "iframe":
      case "object":
        Pt("load", e);
        break;
      case "video":
      case "audio":
        for (r = 0; r < ks.length; r++)
          Pt(ks[r], e);
        break;
      case "image":
        Pt("error", e), Pt("load", e);
        break;
      case "details":
        Pt("toggle", e);
        break;
      case "embed":
      case "source":
      case "link":
        Pt("error", e), Pt("load", e);
      case "area":
      case "base":
      case "br":
      case "col":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "track":
      case "wbr":
      case "menuitem":
        for (Q in i)
          if (i.hasOwnProperty(Q) && (r = i[Q], r != null))
            switch (Q) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(s(137, t));
              default:
                Mn(e, t, Q, r, i, null);
            }
        return;
      default:
        if (Qa(t)) {
          for (ie in i)
            i.hasOwnProperty(ie) && (r = i[ie], r !== void 0 && od(
              e,
              t,
              ie,
              r,
              i,
              void 0
            ));
          return;
        }
    }
    for (x in i)
      i.hasOwnProperty(x) && (r = i[x], r != null && Mn(e, t, x, r, i, null));
  }
  var sx = {};
  function ox(e, t, i, r) {
    switch (t) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "input":
        var o = null, c = null, v = null, x = null, D = null, Q = null, ie = null;
        for (ne in i) {
          var pe = i[ne];
          if (i.hasOwnProperty(ne) && pe != null)
            switch (ne) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                D = pe;
              default:
                r.hasOwnProperty(ne) || Mn(e, t, ne, null, r, pe);
            }
        }
        for (var j in r) {
          var ne = r[j];
          if (pe = i[j], r.hasOwnProperty(j) && (ne != null || pe != null))
            switch (j) {
              case "type":
                ne !== pe && (Tt = !0), c = ne;
                break;
              case "name":
                ne !== pe && (Tt = !0), o = ne;
                break;
              case "checked":
                ne !== pe && (Tt = !0), Q = ne;
                break;
              case "defaultChecked":
                ne !== pe && (Tt = !0), ie = ne;
                break;
              case "value":
                ne !== pe && (Tt = !0), v = ne;
                break;
              case "defaultValue":
                ne !== pe && (Tt = !0), x = ne;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (ne != null)
                  throw Error(s(137, t));
                break;
              default:
                ne !== pe && Mn(
                  e,
                  t,
                  j,
                  ne,
                  r,
                  pe
                );
            }
        }
        dn(
          e,
          v,
          x,
          D,
          Q,
          ie,
          c,
          o
        );
        return;
      case "select":
        ne = v = x = j = null;
        for (c in i)
          if (D = i[c], i.hasOwnProperty(c) && D != null)
            switch (c) {
              case "value":
                break;
              case "multiple":
                ne = D;
              default:
                r.hasOwnProperty(c) || Mn(
                  e,
                  t,
                  c,
                  null,
                  r,
                  D
                );
            }
        for (o in r)
          if (c = r[o], D = i[o], r.hasOwnProperty(o) && (c != null || D != null))
            switch (o) {
              case "value":
                c !== D && (Tt = !0), j = c;
                break;
              case "defaultValue":
                c !== D && (Tt = !0), x = c;
                break;
              case "multiple":
                c !== D && (Tt = !0), v = c;
              default:
                c !== D && Mn(
                  e,
                  t,
                  o,
                  c,
                  r,
                  D
                );
            }
        t = x, i = v, r = ne, j != null ? wn(e, !!i, j, !1) : !!r != !!i && (t != null ? wn(e, !!i, t, !0) : wn(e, !!i, i ? [] : "", !1));
        return;
      case "textarea":
        ne = j = null;
        for (x in i)
          if (o = i[x], i.hasOwnProperty(x) && o != null && !r.hasOwnProperty(x))
            switch (x) {
              case "value":
                break;
              case "children":
                break;
              default:
                Mn(e, t, x, null, r, o);
            }
        for (v in r)
          if (o = r[v], c = i[v], r.hasOwnProperty(v) && (o != null || c != null))
            switch (v) {
              case "value":
                o !== c && (Tt = !0), j = o;
                break;
              case "defaultValue":
                o !== c && (Tt = !0), ne = o;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (o != null) throw Error(s(91));
                break;
              default:
                o !== c && Mn(e, t, v, o, r, c);
            }
        Xn(e, j, ne);
        return;
      case "option":
        for (var ke in i)
          if (j = i[ke], i.hasOwnProperty(ke) && j != null && !r.hasOwnProperty(ke))
            switch (ke) {
              case "selected":
                e.selected = !1;
                break;
              default:
                Mn(
                  e,
                  t,
                  ke,
                  null,
                  r,
                  j
                );
            }
        for (D in r)
          if (j = r[D], ne = i[D], r.hasOwnProperty(D) && j !== ne && (j != null || ne != null))
            switch (D) {
              case "selected":
                j !== ne && (Tt = !0), e.selected = j && typeof j != "function" && typeof j != "symbol";
                break;
              default:
                Mn(
                  e,
                  t,
                  D,
                  j,
                  r,
                  ne
                );
            }
        return;
      case "img":
      case "link":
      case "area":
      case "base":
      case "br":
      case "col":
      case "embed":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "source":
      case "track":
      case "wbr":
      case "menuitem":
        for (var Je in i)
          j = i[Je], i.hasOwnProperty(Je) && j != null && !r.hasOwnProperty(Je) && Mn(e, t, Je, null, r, j);
        for (Q in r)
          if (j = r[Q], ne = i[Q], r.hasOwnProperty(Q) && j !== ne && (j != null || ne != null))
            switch (Q) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (j != null)
                  throw Error(s(137, t));
                break;
              default:
                Mn(
                  e,
                  t,
                  Q,
                  j,
                  r,
                  ne
                );
            }
        return;
      default:
        if (Qa(t)) {
          for (var Bt in i)
            j = i[Bt], i.hasOwnProperty(Bt) && j !== void 0 && !r.hasOwnProperty(Bt) && od(
              e,
              t,
              Bt,
              void 0,
              r,
              j
            );
          for (ie in r)
            j = r[ie], ne = i[ie], !r.hasOwnProperty(ie) || j === ne || j === void 0 && ne === void 0 || od(
              e,
              t,
              ie,
              j,
              r,
              ne
            );
          return;
        }
    }
    for (var V in i)
      j = i[V], i.hasOwnProperty(V) && j != null && !r.hasOwnProperty(V) && Mn(e, t, V, null, r, j);
    for (pe in r)
      j = r[pe], ne = i[pe], !r.hasOwnProperty(pe) || j === ne || j == null && ne == null || Mn(e, t, pe, j, r, ne);
  }
  function lp(e) {
    switch (e) {
      case "css":
      case "script":
      case "font":
      case "img":
      case "image":
      case "input":
      case "link":
        return !0;
      default:
        return !1;
    }
  }
  function ux() {
    if (typeof performance.getEntriesByType == "function") {
      for (var e = 0, t = 0, i = performance.getEntriesByType("resource"), r = 0; r < i.length; r++) {
        var o = i[r], c = o.transferSize, v = o.initiatorType, x = o.duration;
        if (c && x && lp(v)) {
          for (v = 0, x = o.responseEnd, r += 1; r < i.length; r++) {
            var D = i[r], Q = D.startTime;
            if (Q > x) break;
            var ie = D.transferSize, pe = D.initiatorType;
            ie && lp(pe) && (D = D.responseEnd, v += ie * (D < x ? 1 : (x - Q) / (D - Q)));
          }
          if (--r, t += 8 * (c + v) / (o.duration / 1e3), e++, 10 < e) break;
        }
      }
      if (0 < e) return t / e / 1e6;
    }
    return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
  }
  var ud = null, cd = null;
  function Us(e) {
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  function rp(e) {
    switch (e) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function sp(e, t) {
    if (e === 0)
      switch (t) {
        case "svg":
          return 1;
        case "math":
          return 2;
        default:
          return 0;
      }
    return e === 1 && t === "foreignObject" ? 0 : e;
  }
  function op(e, t, i, r) {
    return i = Us(
      i
    ).createElement(e), i[M] = r, i[A] = t, ba(i, e, t), at(i), i;
  }
  function fd(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var dd = null;
  function cx() {
    var e = window.event;
    return e && e.type === "popstate" ? e === dd ? !1 : (dd = e, !0) : (dd = null, !1);
  }
  var hd = typeof setTimeout == "function" ? setTimeout : void 0, fx = typeof clearTimeout == "function" ? clearTimeout : void 0, up = typeof Promise == "function" ? Promise : void 0, cp = typeof requestAnimationFrame == "function" ? requestAnimationFrame : hd, dx = typeof queueMicrotask == "function" ? queueMicrotask : typeof up < "u" ? function(e) {
    return up.resolve(null).then(e).catch(hx);
  } : hd;
  function hx(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function yl(e) {
    return e === "head";
  }
  function fp(e, t) {
    var i = t, r = 0;
    do {
      var o = i.nextSibling;
      if (e.removeChild(i), o && o.nodeType === 8)
        if (i = o.data, i === "/$" || i === "/&") {
          if (r === 0) {
            e.removeChild(o), Yr(t);
            return;
          }
          r--;
        } else if (i === "$" || i === "$?" || i === "$~" || i === "$!" || i === "&")
          r++;
        else if (i === "html")
          wd(
            e.ownerDocument.documentElement
          );
        else if (i === "head") {
          i = e.ownerDocument.head, wd(i);
          for (var c = i.firstChild; c; ) {
            var v = c.nextSibling, x = c.nodeName;
            c[ye] || x === "SCRIPT" || x === "STYLE" || x === "LINK" && c.rel.toLowerCase() === "stylesheet" || i.removeChild(c), c = v;
          }
        } else
          i === "body" && wd(e.ownerDocument.body);
      i = o;
    } while (i);
    Yr(t);
  }
  function dp(e, t) {
    var i = e;
    e = 0;
    do {
      var r = i.nextSibling;
      if (i.nodeType === 1 ? t ? (i._stashedDisplay = i.style.display, i.style.display = "none") : (i.style.display = i._stashedDisplay || "", i.getAttribute("style") === "" && i.removeAttribute("style")) : i.nodeType === 3 && (t ? (i._stashedText = i.nodeValue, i.nodeValue = "") : i.nodeValue = i._stashedText || ""), r && r.nodeType === 8)
        if (i = r.data, i === "/$") {
          if (e === 0) break;
          e--;
        } else
          i !== "$" && i !== "$?" && i !== "$~" && i !== "$!" || e++;
      i = r;
    } while (i);
  }
  function hp(e, t, i) {
    if (t = CSS.escape(t) !== t ? "r-" + btoa(t).replace(/=/g, "") : t, e.style.viewTransitionName = t, i != null && (e.style.viewTransitionClass = i), i = getComputedStyle(e), i.display === "inline") {
      if (t = e.getClientRects(), t.length === 1) var r = 1;
      else
        for (var o = r = 0; o < t.length; o++) {
          var c = t[o];
          0 < c.width && 0 < c.height && r++;
        }
      r === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + i.paddingTop, e.marginBottom = "-" + i.paddingBottom);
    }
  }
  function mp(e, t) {
    e = e.style, t = t.style;
    var i = t != null ? t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null : null;
    e.viewTransitionName = i == null || typeof i == "boolean" ? "" : ("" + i).trim(), i = t != null ? t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null : null, e.viewTransitionClass = i == null || typeof i == "boolean" ? "" : ("" + i).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (i = t.display, e.display = i == null || typeof i == "boolean" ? "" : i, i = t.margin, i != null ? e.margin = i : (i = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = i == null || typeof i == "boolean" ? "" : i, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t)));
  }
  function mx(e, t, i) {
    return i = i.ownerDocument.defaultView, {
      rect: e,
      abs: t.position === "absolute" || t.position === "fixed",
      clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
      view: 0 <= e.bottom && 0 <= e.right && e.top <= i.innerHeight && e.left <= i.innerWidth
    };
  }
  function md(e) {
    var t = e.getBoundingClientRect(), i = getComputedStyle(e);
    return mx(t, i, e);
  }
  function gx(e) {
    return e.documentElement.clientHeight;
  }
  function px(e) {
    this.addEventListener("load", e), this.addEventListener("error", e);
  }
  function vx(e, t, i, r, o, c, v, x, D) {
    var Q = t.nodeType === 9 ? t : t.ownerDocument;
    try {
      var ie = Q.startViewTransition({
        update: function() {
          var j = Q.defaultView, ne = j.navigation && j.navigation.transition, ke = Q.fonts.status;
          r();
          var Je = [];
          if (ke === "loaded" && (gx(Q), Q.fonts.status === "loading" && Je.push(Q.fonts.ready)), ke = Je.length, e !== null)
            for (var Bt = e.suspenseyImages, V = 0, F = 0; F < Bt.length; F++) {
              var $ = Bt[F];
              if (!$.complete) {
                var ge = $.getBoundingClientRect();
                if (0 < ge.bottom && 0 < ge.right && ge.top < j.innerHeight && ge.left < j.innerWidth) {
                  if (V += kp($), V > bu) {
                    Je.length = ke;
                    break;
                  }
                  $ = new Promise(
                    px.bind($)
                  ), Je.push($);
                }
              }
            }
          if (0 < Je.length)
            return j = Promise.race([
              Promise.all(Je),
              new Promise(function(We) {
                return setTimeout(We, 500);
              })
            ]).then(o, o), (ne ? Promise.allSettled([ne.finished, j]) : j).then(c, c);
          if (o(), ne)
            return ne.finished.then(
              c,
              c
            );
          c();
        },
        types: i
      });
      Q.__reactViewTransition = ie;
      var pe = [];
      return ie.ready.then(
        function() {
          for (var j = Q.documentElement.getAnimations({
            subtree: !0
          }), ne = 0; ne < j.length; ne++) {
            var ke = j[ne], Je = ke.effect, Bt = Je.pseudoElement;
            if (Bt != null && Bt.startsWith("::view-transition")) {
              pe.push(ke), ke = Je.getKeyframes();
              for (var V = Bt = void 0, F = !0, $ = 0; $ < ke.length; $++) {
                var ge = ke[$], We = ge.width;
                if (Bt === void 0) Bt = We;
                else if (Bt !== We) {
                  F = !1;
                  break;
                }
                if (We = ge.height, V === void 0) V = We;
                else if (V !== We) {
                  F = !1;
                  break;
                }
                delete ge.width, delete ge.height, ge.transform === "none" && delete ge.transform;
              }
              F && Bt !== void 0 && V !== void 0 && (Je.setKeyframes(ke), F = getComputedStyle(
                Je.target,
                Je.pseudoElement
              ), F.width !== Bt || F.height !== V) && (F = ke[0], F.width = Bt, F.height = V, F = ke[ke.length - 1], F.width = Bt, F.height = V, Je.setKeyframes(ke));
            }
          }
          v();
        },
        function(j) {
          Q.__reactViewTransition === ie && (Q.__reactViewTransition = null);
          try {
            if (typeof j == "object" && j !== null)
              switch (j.name) {
                case "InvalidStateError":
                  (j.message === "View transition was skipped because document visibility state is hidden." || j.message === "Skipping view transition because document visibility state has become hidden." || j.message === "Skipping view transition because viewport size changed." || j.message === "Transition was aborted because of invalid state") && (j = null);
              }
            j !== null && D(j);
          } finally {
            r(), o(), v();
          }
        }
      ), ie.finished.finally(function() {
        for (var j = 0; j < pe.length; j++)
          pe[j].cancel();
        Q.__reactViewTransition === ie && (Q.__reactViewTransition = null), x();
      }), ie;
    } catch {
      return r(), o(), v(), null;
    }
  }
  function nr(e, t) {
    this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
  }
  nr.prototype.animate = function(e, t) {
    return t = typeof t == "number" ? { duration: t } : P({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
  }, nr.prototype.getAnimations = function() {
    for (var e = this._scope, t = this._selector, i = e.getAnimations({ subtree: !0 }), r = [], o = 0; o < i.length; o++) {
      var c = i[o].effect;
      c !== null && c.target === e && c.pseudoElement === t && r.push(i[o]);
    }
    return r;
  }, nr.prototype.getComputedStyle = function() {
    return getComputedStyle(this._scope, this._selector);
  };
  function gp(e) {
    return {
      name: e,
      group: new nr("group", e),
      imagePair: new nr("image-pair", e),
      old: new nr("old", e),
      new: new nr("new", e)
    };
  }
  function Pa(e) {
    this._fragmentFiber = e, this._observers = this._eventListeners = null;
  }
  Pa.prototype.addEventListener = function(e, t, i) {
    var r = null, o = null;
    if (!(i != null && typeof i != "boolean" && (r = i.signal || null, r !== null && r.aborted))) {
      this._eventListeners === null && (this._eventListeners = []);
      var c = this._eventListeners;
      if (vp(c, e, t, i) === -1) {
        var v = this, x = t;
        i != null && typeof i != "boolean" && i.once === !0 && (x = function(D) {
          v.removeEventListener(
            e,
            t,
            i
          ), typeof t == "function" ? t.call(this, D) : t.handleEvent(D);
        }), r !== null && (o = v.removeEventListener.bind(
          v,
          e,
          t,
          i
        ), r.addEventListener("abort", o, { once: !0 }), o = r.removeEventListener.bind(r, "abort", o)), r = Fr(i), c.push({
          type: e,
          listener: t,
          optionsOrUseCapture: i,
          attachedListener: x,
          cleanup: o
        }), p(
          this._fragmentFiber.child,
          !1,
          yx,
          e,
          x,
          r
        );
      }
      this._eventListeners = c;
    }
  };
  function yx(e, t, i, r) {
    return w(e).addEventListener(
      t,
      i,
      r
    ), !1;
  }
  Pa.prototype.removeEventListener = function(e, t, i) {
    var r = this._eventListeners;
    if (r !== null && (t = vp(
      r,
      e,
      t,
      i
    ), t !== -1)) {
      var o = r[t];
      i = o.attachedListener;
      var c = o.cleanup;
      o = Fr(o.optionsOrUseCapture), p(
        this._fragmentFiber.child,
        !1,
        bx,
        e,
        i,
        o
      ), r.splice(t, 1), c !== null && c();
    }
  };
  function bx(e, t, i, r) {
    return w(e).removeEventListener(
      t,
      i,
      r
    ), !1;
  }
  function Fr(e) {
    return e != null && typeof e != "boolean" && (e.once === !0 || e.signal instanceof AbortSignal) ? { capture: e.capture, passive: e.passive } : e;
  }
  function pp(e) {
    return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
  }
  function vp(e, t, i, r) {
    if (e.length === 0) return -1;
    r = pp(r);
    for (var o = 0; o < e.length; o++) {
      var c = e[o];
      if (c.type === t && c.listener === i && pp(c.optionsOrUseCapture) === r)
        return o;
    }
    return -1;
  }
  Pa.prototype.dispatchEvent = function(e) {
    var t = b(
      this._fragmentFiber
    );
    if (t === null) return !0;
    t = w(t);
    var i = this._eventListeners;
    if (i !== null && 0 < i.length || !e.bubbles) {
      var r = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
      if (i)
        for (var o = 0; o < i.length; o++) {
          var c = i[o];
          r.addEventListener(
            c.type,
            c.attachedListener,
            Fr(c.optionsOrUseCapture)
          );
        }
      if (t.appendChild(r), e = r.dispatchEvent(e), i)
        for (o = 0; o < i.length; o++)
          c = i[o], r.removeEventListener(
            c.type,
            c.attachedListener,
            Fr(c.optionsOrUseCapture)
          );
      return t.removeChild(r), e;
    }
    return t.dispatchEvent(e);
  }, Pa.prototype.focus = function(e) {
    p(
      this._fragmentFiber.child,
      !0,
      yp,
      e,
      void 0,
      void 0
    );
  };
  function yp(e, t) {
    return e.tag === 6 ? !1 : (e = w(e), Ox(e, t));
  }
  Pa.prototype.focusLast = function(e) {
    var t = [];
    p(
      this._fragmentFiber.child,
      !0,
      gd,
      t,
      void 0,
      void 0
    );
    for (var i = t.length - 1; 0 <= i && !yp(t[i], e); i--) ;
  };
  function gd(e, t) {
    return t.push(e), !1;
  }
  Pa.prototype.blur = function() {
    var e = b(
      this._fragmentFiber
    );
    e !== null && (e = w(e), e = Us(e).activeElement, e !== null && p(
      this._fragmentFiber.child,
      !1,
      xx,
      e,
      void 0,
      void 0
    ));
  };
  function xx(e, t) {
    return e.tag === 6 ? !1 : (e = w(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
  }
  Pa.prototype.observeUsing = function(e) {
    this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), p(
      this._fragmentFiber.child,
      !1,
      wx,
      e,
      void 0,
      void 0
    );
  };
  function wx(e, t) {
    return e.tag === 6 || (e = w(e), t.observe(e)), !1;
  }
  Pa.prototype.unobserveUsing = function(e) {
    var t = this._observers;
    if (t !== null && t.has(e)) {
      t.delete(e), p(
        this._fragmentFiber.child,
        !1,
        Ex,
        e,
        void 0,
        void 0
      );
      for (var i = t = 0; i < mi.length; i++) {
        var r = mi[i];
        r.fragmentInstance === this && r.observer === e ? e.unobserve(r.instance) : mi[t++] = r;
      }
      mi.length = t;
    }
  };
  function Ex(e, t) {
    return e.tag === 6 || (e = w(e), t.unobserve(e)), !1;
  }
  var mi = [], pd = !1;
  function Sx(e, t, i) {
    mi.push({
      fragmentInstance: e,
      observer: t,
      instance: i
    }), pd || (pd = !0, Dx(function() {
      pd = !1;
      var r = mi;
      mi = [];
      for (var o = 0; o < r.length; o++) {
        var c = r[o];
        c.observer.unobserve(c.instance);
      }
    }));
  }
  Pa.prototype.getClientRects = function() {
    var e = [];
    return p(
      this._fragmentFiber.child,
      !1,
      Mx,
      e,
      void 0,
      void 0
    ), e;
  };
  function Mx(e, t) {
    if (e.tag === 6) {
      e = e.stateNode;
      var i = e.ownerDocument.createRange();
      i.selectNodeContents(e), t.push.apply(t, i.getClientRects());
    } else
      e = w(e), t.push.apply(t, e.getClientRects());
    return !1;
  }
  Pa.prototype.getRootNode = function(e) {
    var t = b(
      this._fragmentFiber
    );
    return t === null ? this : w(t).getRootNode(e);
  }, Pa.prototype.compareDocumentPosition = function(e) {
    var t = b(
      this._fragmentFiber
    );
    if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
    var i = [];
    p(
      this._fragmentFiber.child,
      !1,
      gd,
      i,
      void 0,
      void 0
    );
    var r = w(t);
    if (i.length === 0) {
      if (i = r, E(this._fragmentFiber)) {
        e: {
          for (t = this._fragmentFiber.return; t !== null; ) {
            if (t.tag === 4) {
              t = t.stateNode.containerInfo;
              break e;
            }
            if (t.tag === 3 || t.tag === 5 || t.tag === 27)
              break;
            t = t.return;
          }
          t = null;
        }
        t != null && (i = t);
      }
      t = this._fragmentFiber;
      var o = r = i.compareDocumentPosition(e);
      return i === e ? o = Node.DOCUMENT_POSITION_CONTAINS : r & Node.DOCUMENT_POSITION_CONTAINED_BY && (i = S(t)[1], i === null ? o = Node.DOCUMENT_POSITION_PRECEDING : (e = w(i).compareDocumentPosition(
        e
      ), o = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), o |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    }
    t = w(i[0]), o = w(i[i.length - 1]);
    var c = E(this._fragmentFiber) ? t.parentElement : r;
    if (c == null)
      return Node.DOCUMENT_POSITION_DISCONNECTED;
    r = c.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, c = c.compareDocumentPosition(o) & Node.DOCUMENT_POSITION_CONTAINED_BY;
    var v = t.compareDocumentPosition(e), x = o.compareDocumentPosition(e), D = v & Node.DOCUMENT_POSITION_CONTAINED_BY || x & Node.DOCUMENT_POSITION_CONTAINED_BY;
    return x = r && c && v & Node.DOCUMENT_POSITION_FOLLOWING && x & Node.DOCUMENT_POSITION_PRECEDING, t = r && t === e || c && o === e || D || x ? Node.DOCUMENT_POSITION_CONTAINED_BY : !r && t === e || !c && o === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : v, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || Tx(
      t,
      this._fragmentFiber,
      i[0],
      i[i.length - 1],
      e
    ) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
  };
  function Tx(e, t, i, r, o) {
    var c = Re(o);
    if (e & Node.DOCUMENT_POSITION_CONTAINED_BY) {
      if (i = !!c)
        e: {
          for (; c !== null; ) {
            if (c.tag === 7 && (c === t || c.alternate === t)) {
              i = !0;
              break e;
            }
            c = c.return;
          }
          i = !1;
        }
      return i;
    }
    if (e & Node.DOCUMENT_POSITION_CONTAINS) {
      if (c === null)
        return c = o.ownerDocument, o === c || o === c.documentElement || o === c.body;
      e: {
        for (c = t, t = b(t); c !== null; ) {
          if (!(c.tag !== 5 && c.tag !== 3 && c.tag !== 27 || c !== t && c.alternate !== t)) {
            c = !0;
            break e;
          }
          c = c.return;
        }
        c = !1;
      }
      return c;
    }
    return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!c) && !(t = c === i) && (t = G(
      i,
      c,
      B
    ), t === null ? t = !1 : (p(
      t,
      !0,
      O,
      c,
      i
    ), c = R, R = null, t = c !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!c) && !(t = c === r) && (t = G(
      r,
      c,
      B
    ), t === null ? t = !1 : (p(
      t,
      !0,
      _,
      c,
      r
    ), c = R, C = R = null, t = c !== null)), t) : !1;
  }
  function bp(e, t) {
    var i = e.ownerDocument.createRange();
    i.selectNodeContents(e), e = i.getBoundingClientRect(), window.scrollTo(
      window.scrollX + e.left,
      t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight
    );
  }
  Pa.prototype.scrollIntoView = function(e) {
    if (typeof e == "object") throw Error(s(566));
    var t = [];
    p(
      this._fragmentFiber.child,
      !1,
      gd,
      t,
      void 0,
      void 0
    );
    var i = e !== !1;
    if (t.length === 0) {
      var r = S(
        this._fragmentFiber
      );
      if (r = i ? r[1] || r[0] || b(this._fragmentFiber) : r[0] || r[1], r === null) return;
      if (r.tag === 6) {
        e = w(r), bp(e, i);
        return;
      }
      if (r = w(r), r.nodeType !== 9) {
        if (r.nodeType === 11) {
          i = "host" in r ? r.host : null, i !== null && i.scrollIntoView(e);
          return;
        }
        r.scrollIntoView(e);
      }
    }
    for (r = i ? t.length - 1 : 0; r !== (i ? -1 : t.length); ) {
      var o = t[r];
      o.tag === 6 ? (o = w(o), bp(o, i)) : w(o).scrollIntoView(e), r += i ? -1 : 1;
    }
  };
  function Ax(e, t) {
    return e = w(e), xp(e, t), !1;
  }
  function xp(e, t) {
    e.reactFragments == null && (e.reactFragments = /* @__PURE__ */ new Set()), e.reactFragments.add(t);
  }
  function wp(e, t) {
    var i = t._eventListeners;
    if (i !== null)
      for (var r = 0; r < i.length; r++) {
        var o = i[r];
        e.addEventListener(
          o.type,
          o.attachedListener,
          Fr(o.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (i = t._observers, i !== null && i.forEach(function(c) {
      for (var v = 0, x = 0; x < mi.length; x++) {
        var D = mi[x];
        (D.fragmentInstance !== t || D.observer !== c || D.instance !== e) && (mi[v++] = D);
      }
      mi.length = v, c.observe(e);
    }), xp(e, t));
  }
  function Rx(e, t) {
    var i = t._eventListeners;
    if (i !== null)
      for (var r = 0; r < i.length; r++) {
        var o = i[r];
        e.removeEventListener(
          o.type,
          o.attachedListener,
          Fr(o.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (i = t._observers, i !== null && i.forEach(function(c) {
      typeof c.rootMargin == "string" ? Sx(
        t,
        c,
        e
      ) : c.unobserve(e);
    }), e.reactFragments != null && e.reactFragments.delete(t));
  }
  function vd(e) {
    var t = e.firstChild;
    for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
      var i = t;
      switch (t = t.nextSibling, i.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          vd(i), Te(i);
          continue;
        case "SCRIPT":
        case "STYLE":
          continue;
        case "LINK":
          if (i.rel.toLowerCase() === "stylesheet") continue;
      }
      e.removeChild(i);
    }
  }
  function Cx(e, t, i, r) {
    for (; e.nodeType === 1; ) {
      var o = i;
      if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
        if (!r && (e.nodeName !== "INPUT" || e.type !== "hidden"))
          break;
      } else if (r) {
        if (!e[ye])
          switch (t) {
            case "meta":
              if (!e.hasAttribute("itemprop")) break;
              return e;
            case "link":
              if (c = e.getAttribute("rel"), c === "stylesheet" && e.hasAttribute("data-precedence"))
                break;
              if (c !== o.rel || e.getAttribute("href") !== (o.href == null || o.href === "" ? null : o.href) || e.getAttribute("crossorigin") !== (o.crossOrigin == null ? null : o.crossOrigin) || e.getAttribute("title") !== (o.title == null ? null : o.title))
                break;
              return e;
            case "style":
              if (e.hasAttribute("data-precedence")) break;
              return e;
            case "script":
              if (c = e.getAttribute("src"), (c !== (o.src == null ? null : o.src) || e.getAttribute("type") !== (o.type == null ? null : o.type) || e.getAttribute("crossorigin") !== (o.crossOrigin == null ? null : o.crossOrigin)) && c && e.hasAttribute("async") && !e.hasAttribute("itemprop"))
                break;
              return e;
            default:
              return e;
          }
      } else if (t === "input" && e.type === "hidden") {
        var c = o.name == null ? null : "" + o.name;
        if (o.type === "hidden" && e.getAttribute("name") === c)
          return e;
      } else return e;
      if (e = ti(e.nextSibling), e === null) break;
    }
    return null;
  }
  function _x(e, t, i) {
    if (t === "") return null;
    for (; e.nodeType !== 3; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !i || (e = ti(e.nextSibling), e === null)) return null;
    return e;
  }
  function Ep(e, t) {
    for (; e.nodeType !== 8; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = ti(e.nextSibling), e === null)) return null;
    return e;
  }
  function yd(e) {
    return e.data === "$?" || e.data === "$~";
  }
  function bd(e) {
    return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
  }
  function zx(e, t) {
    var i = e.ownerDocument;
    if (e.data === "$~") e._reactRetry = t;
    else if (e.data !== "$?" || i.readyState !== "loading")
      t();
    else {
      var r = function() {
        t(), i.removeEventListener("DOMContentLoaded", r);
      };
      i.addEventListener("DOMContentLoaded", r), e._reactRetry = r;
    }
  }
  function ti(e) {
    for (; e != null; e = e.nextSibling) {
      var t = e.nodeType;
      if (t === 1 || t === 3) break;
      if (t === 8) {
        if (t = e.data, t === "$" || t === "$!" || t === "$?" || t === "$~" || t === "&" || t === "F!" || t === "F")
          break;
        if (t === "/$" || t === "/&") return null;
      }
    }
    return e;
  }
  var xd = null;
  function Sp(e) {
    e = e.nextSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var i = e.data;
        if (i === "/$" || i === "/&") {
          if (t === 0)
            return ti(e.nextSibling);
          t--;
        } else
          i !== "$" && i !== "$!" && i !== "$?" && i !== "$~" && i !== "&" || t++;
      }
      e = e.nextSibling;
    }
    return null;
  }
  function Mp(e) {
    e = e.previousSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var i = e.data;
        if (i === "$" || i === "$!" || i === "$?" || i === "$~" || i === "&") {
          if (t === 0) return e;
          t--;
        } else i !== "/$" && i !== "/&" || t++;
      }
      e = e.previousSibling;
    }
    return null;
  }
  function Ox(e, t) {
    function i() {
      r = !0;
    }
    if (e.ownerDocument.activeElement === e) return !0;
    var r = !1;
    try {
      e.ownerDocument.addEventListener("focus", i, !0), (e.focus || HTMLElement.prototype.focus).call(e, t);
    } finally {
      e.ownerDocument.removeEventListener("focus", i, !0);
    }
    return r;
  }
  function Dx(e) {
    cp(function() {
      cp(function(t) {
        return e(t);
      });
    });
  }
  function Tp(e, t, i) {
    switch (t = Us(i), e) {
      case "html":
        if (e = t.documentElement, !e) throw Error(s(452));
        return e;
      case "head":
        if (e = t.head, !e) throw Error(s(453));
        return e;
      case "body":
        if (e = t.body, !e) throw Error(s(454));
        return e;
      default:
        throw Error(s(451));
    }
  }
  function Ap(e, t, i) {
    for (var r in i) {
      var o = i[r];
      i.hasOwnProperty(r) && o != null && Mn(e, t, r, null, sx, o);
    }
    i.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === Un && (e.onclick = null), Te(e);
  }
  function wd(e) {
    for (var t = e.attributes; t.length; )
      e.removeAttributeNode(t[0]);
    Te(e);
  }
  var ni = /* @__PURE__ */ new Map(), Rp = /* @__PURE__ */ new Set();
  function Fs(e) {
    if (typeof e.getRootNode == "function") {
      var t = e.getRootNode();
      if (t.nodeType === 9 || t.nodeType === 11) return t;
    }
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  var Zi = Ce.d;
  Ce.d = {
    f: Nx,
    r: Bx,
    D: kx,
    C: Lx,
    L: Ux,
    m: Fx,
    X: qx,
    S: Hx,
    M: Gx
  };
  function Nx() {
    var e = Zi.f(), t = cu();
    return e || t;
  }
  function Bx(e) {
    var t = ze(e);
    t !== null && t.tag === 5 && t.type === "form" ? _m(t) : Zi.r(e);
  }
  var Hr = typeof document > "u" ? null : document;
  function Cp(e, t, i) {
    var r = Hr;
    if (r && typeof t == "string" && t) {
      var o = Lt(t);
      o = 'link[rel="' + e + '"][href="' + o + '"]', typeof i == "string" && (o += '[crossorigin="' + i + '"]'), Rp.has(o) || (Rp.add(o), e = { rel: e, crossOrigin: i, href: t }, r.querySelector(o) === null && (t = r.createElement("link"), ba(t, "link", e), at(t), r.head.appendChild(t)));
    }
  }
  function kx(e) {
    Zi.D(e), Cp("dns-prefetch", e, null);
  }
  function Lx(e, t) {
    Zi.C(e, t), Cp("preconnect", e, t);
  }
  function Ux(e, t, i) {
    Zi.L(e, t, i);
    var r = Hr;
    if (r && e && t) {
      var o = 'link[rel="preload"][as="' + Lt(t) + '"]';
      t === "image" && i && i.imageSrcSet ? (o += '[imagesrcset="' + Lt(
        i.imageSrcSet
      ) + '"]', typeof i.imageSizes == "string" && (o += '[imagesizes="' + Lt(
        i.imageSizes
      ) + '"]')) : o += '[href="' + Lt(e) + '"]';
      var c = o;
      switch (t) {
        case "style":
          c = qr(e);
          break;
        case "script":
          c = Gr(e);
      }
      if (!(ni.has(c) || (e = P(
        {
          rel: "preload",
          href: t === "image" && i && i.imageSrcSet ? void 0 : e,
          as: t
        },
        i
      ), ni.set(c, e), r.querySelector(o) !== null || t === "style" && r.querySelector(Hs(c)) || t === "script" && r.querySelector(qs(c))))) {
        var v = r.createElement("link");
        ba(v, "link", e), t === "style" && (v[Me] = !0, v.onload = v.onerror = function() {
          Yt(v);
        }), at(v), r.head.appendChild(v);
      }
    }
  }
  function Fx(e, t) {
    Zi.m(e, t);
    var i = Hr;
    if (i && e) {
      var r = t && typeof t.as == "string" ? t.as : "script", o = 'link[rel="modulepreload"][as="' + Lt(r) + '"][href="' + Lt(e) + '"]', c = o;
      switch (r) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          c = Gr(e);
      }
      if (!ni.has(c) && (e = P({ rel: "modulepreload", href: e }, t), ni.set(c, e), i.querySelector(o) === null)) {
        switch (r) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (i.querySelector(qs(c)))
              return;
        }
        r = i.createElement("link"), ba(r, "link", e), at(r), i.head.appendChild(r);
      }
    }
  }
  function Hx(e, t, i) {
    Zi.S(e, t, i);
    var r = Hr;
    if (r && e) {
      var o = Ke(r).hoistableStyles, c = qr(e);
      t = t || "default";
      var v = o.get(c);
      if (!v) {
        var x = { loading: 0, preload: null };
        if (v = r.querySelector(
          Hs(c)
        ))
          x.loading = 5;
        else {
          e = P(
            { rel: "stylesheet", href: e, "data-precedence": t },
            i
          ), (i = ni.get(c)) && Ed(e, i);
          var D = v = r.createElement("link");
          at(D), ba(D, "link", e), D._p = new Promise(function(Q, ie) {
            D.onload = Q, D.onerror = ie;
          }), D.addEventListener("load", function() {
            x.loading |= 1;
          }), D.addEventListener("error", function() {
            x.loading |= 2;
          }), x.loading |= 4, vu(v, t, r);
        }
        v = {
          type: "stylesheet",
          instance: v,
          count: 1,
          state: x
        }, o.set(c, v);
      }
    }
  }
  function qx(e, t) {
    Zi.X(e, t);
    var i = Hr;
    if (i && e) {
      var r = Ke(i).hoistableScripts, o = Gr(e), c = r.get(o);
      c || (c = i.querySelector(qs(o)), c || (e = P({ src: e, async: !0 }, t), (t = ni.get(o)) && Sd(e, t), c = i.createElement("script"), at(c), ba(c, "link", e), i.head.appendChild(c)), c = {
        type: "script",
        instance: c,
        count: 1,
        state: null
      }, r.set(o, c));
    }
  }
  function Gx(e, t) {
    Zi.M(e, t);
    var i = Hr;
    if (i && e) {
      var r = Ke(i).hoistableScripts, o = Gr(e), c = r.get(o);
      c || (c = i.querySelector(qs(o)), c || (e = P({ src: e, async: !0, type: "module" }, t), (t = ni.get(o)) && Sd(e, t), c = i.createElement("script"), at(c), ba(c, "link", e), i.head.appendChild(c)), c = {
        type: "script",
        instance: c,
        count: 1,
        state: null
      }, r.set(o, c));
    }
  }
  function _p(e, t, i, r) {
    var o = (o = fe.current) ? Fs(o) : null;
    if (!o) throw Error(s(446));
    switch (e) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof i.precedence == "string" && typeof i.href == "string" ? (i = qr(i.href), t = Ke(
          o
        ).hoistableStyles, r = t.get(i), r || (r = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, t.set(i, r)), r) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (i.rel === "stylesheet" && typeof i.href == "string" && typeof i.precedence == "string") {
          e = qr(i.href);
          var c = Ke(
            o
          ).hoistableStyles, v = c.get(e);
          if (v || (o = o.ownerDocument || o, v = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, c.set(e, v), (c = o.querySelector(
            Hs(e)
          )) ? c._p || (v.instance = c, v.state.loading = 5) : (c = ni.get(e), c || (c = {
            rel: "preload",
            as: "style",
            href: i.href,
            crossOrigin: i.crossOrigin,
            integrity: i.integrity,
            media: i.media,
            hrefLang: i.hrefLang,
            referrerPolicy: i.referrerPolicy
          }, ni.set(e, c)), jx(
            o,
            e,
            c,
            v.state
          ))), t && r === null)
            throw Error(s(528, ""));
          return v;
        }
        if (t && r !== null)
          throw Error(s(529, ""));
        return null;
      case "script":
        return t = i.async, i = i.src, typeof i == "string" && t && typeof t != "function" && typeof t != "symbol" ? (i = Gr(i), t = Ke(
          o
        ).hoistableScripts, r = t.get(i), r || (r = {
          type: "script",
          instance: null,
          count: 0,
          state: null
        }, t.set(i, r)), r) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(s(444, e));
    }
  }
  function qr(e) {
    return 'href="' + Lt(e) + '"';
  }
  function Hs(e) {
    return 'link[rel="stylesheet"][' + e + "]";
  }
  function zp(e) {
    return P({}, e, {
      "data-precedence": e.precedence,
      precedence: null
    });
  }
  function jx(e, t, i, r) {
    if (t = e.querySelector(
      'link[rel="preload"][as="style"][' + t + "]"
    )) {
      if (t[Me] !== !0) {
        r.loading = 1;
        return;
      }
    } else
      t = e.createElement("link"), t[Me] = !0, t.onload = t.onerror = Yt.bind(null, t), ba(t, "link", i), at(t), e.head.appendChild(t);
    r.preload = t, t.addEventListener("load", function() {
      return r.loading |= 1;
    }), t.addEventListener("error", function() {
      return r.loading |= 2;
    });
  }
  function Gr(e) {
    return '[src="' + Lt(e) + '"]';
  }
  function qs(e) {
    return "script[async]" + e;
  }
  function Op(e, t, i) {
    if (t.count++, t.instance === null)
      switch (t.type) {
        case "style":
          var r = e.querySelector(
            'style[data-href~="' + Lt(i.href) + '"]'
          );
          if (r)
            return t.instance = r, at(r), r;
          var o = P({}, i, {
            "data-href": i.href,
            "data-precedence": i.precedence,
            href: null,
            precedence: null
          });
          return r = (e.ownerDocument || e).createElement(
            "style"
          ), at(r), ba(r, "style", o), vu(r, i.precedence, e), t.instance = r;
        case "stylesheet":
          o = qr(i.href);
          var c = e.querySelector(
            Hs(o)
          );
          if (c)
            return t.state.loading |= 4, t.instance = c, at(c), c;
          r = zp(i), (o = ni.get(o)) && Ed(r, o), c = (e.ownerDocument || e).createElement("link"), at(c);
          var v = c;
          return v._p = new Promise(function(x, D) {
            v.onload = x, v.onerror = D;
          }), ba(c, "link", r), t.state.loading |= 4, vu(c, i.precedence, e), t.instance = c;
        case "script":
          return c = Gr(i.src), (o = e.querySelector(
            qs(c)
          )) ? (t.instance = o, at(o), o) : (r = i, (o = ni.get(c)) && (r = P({}, i), Sd(r, o)), e = e.ownerDocument || e, o = e.createElement("script"), at(o), ba(o, "link", r), e.head.appendChild(o), t.instance = o);
        case "void":
          return null;
        default:
          throw Error(s(443, t.type));
      }
    else
      t.type === "stylesheet" && (t.state.loading & 4) === 0 && (r = t.instance, t.state.loading |= 4, vu(r, i.precedence, e));
    return t.instance;
  }
  function vu(e, t, i) {
    for (var r = i.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), o = r.length ? r[r.length - 1] : null, c = o, v = 0; v < r.length; v++) {
      var x = r[v];
      if (x.dataset.precedence === t) c = x;
      else if (c !== o) break;
    }
    c ? c.parentNode.insertBefore(e, c.nextSibling) : (t = i.nodeType === 9 ? i.head : i, t.insertBefore(e, t.firstChild));
  }
  function Ed(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.title == null && (e.title = t.title);
  }
  function Sd(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.integrity == null && (e.integrity = t.integrity);
  }
  var yu = null;
  function Dp(e, t, i) {
    if (yu === null) {
      var r = /* @__PURE__ */ new Map(), o = yu = /* @__PURE__ */ new Map();
      o.set(i, r);
    } else
      o = yu, r = o.get(i), r || (r = /* @__PURE__ */ new Map(), o.set(i, r));
    if (r.has(e)) return r;
    for (r.set(e, null), i = i.getElementsByTagName(e), o = 0; o < i.length; o++) {
      var c = i[o];
      if (!(c[ye] || c[M] || e === "link" && c.getAttribute("rel") === "stylesheet") && c.namespaceURI !== "http://www.w3.org/2000/svg") {
        var v = c.getAttribute(t) || "";
        v = e + v;
        var x = r.get(v);
        x ? x.push(c) : r.set(v, [c]);
      }
    }
    return r;
  }
  function Md(e, t, i) {
    e = e.ownerDocument || e, e.head.insertBefore(
      i,
      t === "title" ? e.querySelector("head > title") : null
    );
  }
  function Xx(e, t, i) {
    if (i === 1 || t.itemProp != null) return !1;
    switch (e) {
      case "meta":
      case "title":
        return !0;
      case "style":
        if (typeof t.precedence != "string" || typeof t.href != "string" || t.href === "")
          break;
        return !0;
      case "link":
        if (typeof t.rel != "string" || typeof t.href != "string" || t.href === "" || t.onLoad || t.onError)
          break;
        switch (t.rel) {
          case "stylesheet":
            return e = t.disabled, typeof t.precedence == "string" && e == null;
          default:
            return !0;
        }
      case "script":
        if (t.async && typeof t.async != "function" && typeof t.async != "symbol" && !t.onLoad && !t.onError && t.src && typeof t.src == "string")
          return !0;
    }
    return !1;
  }
  function Np(e, t) {
    return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
  }
  function Bp(e) {
    return !(e.type === "stylesheet" && (e.state.loading & 3) === 0);
  }
  function kp(e) {
    return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
  }
  function Lp(e, t) {
    typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += kp(t), e.suspenseyImages.push(t)), e = Px.bind(e), t.decode().then(e, e));
  }
  function Yx(e, t, i, r) {
    if (i.type === "stylesheet" && (typeof r.media != "string" || matchMedia(r.media).matches !== !1) && (i.state.loading & 4) === 0) {
      if (i.instance === null) {
        var o = qr(r.href), c = t.querySelector(
          Hs(o)
        );
        if (c) {
          t = c._p, t !== null && typeof t == "object" && typeof t.then == "function" && (e.count++, e = Gs.bind(e), t.then(e, e)), i.state.loading |= 4, i.instance = c, at(c);
          return;
        }
        c = t.ownerDocument || t, r = zp(r), (o = ni.get(o)) && Ed(r, o), c = c.createElement("link"), at(c);
        var v = c;
        v._p = new Promise(function(x, D) {
          v.onload = x, v.onerror = D;
        }), ba(c, "link", r), i.instance = c;
      }
      e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(i, t), (t = i.state.preload) && (i.state.loading & 3) === 0 && (e.count++, i = Gs.bind(e), t.addEventListener("load", i), t.addEventListener("error", i));
    }
  }
  var bu = 0;
  function Vx(e, t) {
    return e.stylesheets && e.count === 0 && wu(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(i) {
      var r = setTimeout(function() {
        if (e.stylesheets && wu(e, e.stylesheets), e.unsuspend) {
          var c = e.unsuspend;
          e.unsuspend = null, c();
        }
      }, 6e4 + t);
      0 < e.imgBytes && bu === 0 && (bu = 62500 * ux());
      var o = setTimeout(
        function() {
          if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && wu(e, e.stylesheets), e.unsuspend)) {
            var c = e.unsuspend;
            e.unsuspend = null, c();
          }
        },
        (e.imgBytes > bu ? 50 : 800) + t
      );
      return e.unsuspend = i, function() {
        e.unsuspend = null, clearTimeout(r), clearTimeout(o);
      };
    } : null;
  }
  function Up(e) {
    if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
      if (e.stylesheets) wu(e, e.stylesheets);
      else if (e.unsuspend) {
        var t = e.unsuspend;
        e.unsuspend = null, t();
      }
    }
  }
  function Gs() {
    this.count--, Up(this);
  }
  function Px() {
    this.imgCount--, Up(this);
  }
  var xu = null;
  function wu(e, t) {
    e.stylesheets = null, e.unsuspend !== null && (e.count++, xu = /* @__PURE__ */ new Map(), t.forEach(Ix, e), xu = null, Gs.call(e));
  }
  function Ix(e, t) {
    if (!(t.state.loading & 4)) {
      var i = xu.get(e);
      if (i) var r = i.get(null);
      else {
        i = /* @__PURE__ */ new Map(), xu.set(e, i);
        for (var o = e.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), c = 0; c < o.length; c++) {
          var v = o[c];
          (v.nodeName === "LINK" || v.getAttribute("media") !== "not all") && (i.set(v.dataset.precedence, v), r = v);
        }
        r && i.set(null, r);
      }
      o = t.instance, v = o.getAttribute("data-precedence"), c = i.get(v) || r, c === r && i.set(null, o), i.set(v, o), this.count++, r = Gs.bind(this), o.addEventListener("load", r), o.addEventListener("error", r), c ? c.parentNode.insertBefore(o, c.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(o, e.firstChild)), t.state.loading |= 4;
    }
  }
  var jr = {
    $$typeof: ae,
    Provider: null,
    Consumer: null,
    _currentValue: Ze,
    _currentValue2: Ze,
    _threadCount: 0
  };
  function Qx(e, t, i, r, o, c, v, x, D) {
    this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = st(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = st(0), this.hiddenUpdates = st(null), this.identifierPrefix = r, this.onUncaughtError = o, this.onCaughtError = c, this.onRecoverableError = v, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = D, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function Fp(e, t, i, r, o, c, v, x, D, Q, ie, pe) {
    return e = new Qx(
      e,
      t,
      i,
      v,
      D,
      Q,
      ie,
      pe,
      x
    ), t = 1, c === !0 && (t |= 24), c = Na(3, null, null, t), e.current = c, c.stateNode = e, t = Fc(), t.refCount++, e.pooledCache = t, t.refCount++, c.memoizedState = {
      element: r,
      isDehydrated: i,
      cache: t
    }, jc(c), e;
  }
  function Hp(e) {
    return e ? (e = mr, e) : mr;
  }
  function qp(e, t, i, r, o, c) {
    o = Hp(o), r.context === null ? r.context = o : r.pendingContext = o, r = rl(t), r.payload = { element: i }, c = c === void 0 ? null : c, c !== null && (r.callback = c), i = sl(e, r, t), i !== null && (Ua(i, e, t), ys(i, e, t));
  }
  function Gp(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var i = e.retryLane;
      e.retryLane = i !== 0 && i < t ? i : t;
    }
  }
  function Td(e, t) {
    Gp(e, t), (e = e.alternate) && Gp(e, t);
  }
  function jp(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = Hl(e, 67108864);
      t !== null && Ua(t, e, 67108864), Td(e, 67108864);
    }
  }
  function Xp(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = Va();
      t = Ea(t);
      var i = Hl(e, t);
      i !== null && Ua(i, e, t), Td(e, t);
    }
  }
  var Xr = !0;
  function Zx(e, t, i, r) {
    var o = he.T;
    he.T = null;
    var c = Ce.p;
    try {
      Ce.p = 2, Ad(e, t, i, r);
    } finally {
      Ce.p = c, he.T = o;
    }
  }
  function Kx(e, t, i, r) {
    var o = he.T;
    he.T = null;
    var c = Ce.p;
    try {
      Ce.p = 8, Ad(e, t, i, r);
    } finally {
      Ce.p = c, he.T = o;
    }
  }
  function Ad(e, t, i, r) {
    if (Xr) {
      var o = Rd(r);
      if (o === null)
        sd(
          e,
          t,
          r,
          Eu,
          i
        ), Vp(e, r);
      else if ($x(
        o,
        e,
        t,
        i,
        r
      ))
        r.stopPropagation();
      else if (Vp(e, r), t & 4 && -1 < Wx.indexOf(e)) {
        for (; o !== null; ) {
          var c = ze(o);
          if (c !== null)
            switch (c.tag) {
              case 3:
                if (c = c.stateNode, c.current.memoizedState.isDehydrated) {
                  var v = $e(c.pendingLanes);
                  if (v !== 0) {
                    var x = c;
                    for (x.pendingLanes |= 2, x.entangledLanes |= 2; v; ) {
                      var D = 1 << 31 - De(v);
                      x.entanglements[1] |= D, v &= ~D;
                    }
                    zi(c), (hn & 6) === 0 && (su = Xe() + 500, Bs(0));
                  }
                }
                break;
              case 31:
              case 13:
                x = Hl(c, 2), x !== null && Ua(x, c, 2), cu(), Td(c, 2);
            }
          if (c = Rd(r), c === null && sd(
            e,
            t,
            r,
            Eu,
            i
          ), c === o) break;
          o = c;
        }
        o !== null && r.stopPropagation();
      } else
        sd(
          e,
          t,
          r,
          null,
          i
        );
    }
  }
  function Rd(e) {
    return e = Ui(e), Cd(e);
  }
  var Eu = null;
  function Cd(e) {
    if (Eu = null, e = Re(e), e !== null) {
      var t = f(e);
      if (t === null) e = null;
      else {
        var i = t.tag;
        if (i === 13) {
          if (e = d(t), e !== null) return e;
          e = null;
        } else if (i === 31) {
          if (e = h(t), e !== null) return e;
          e = null;
        } else if (i === 3) {
          if (t.stateNode.current.memoizedState.isDehydrated)
            return t.tag === 3 ? t.stateNode.containerInfo : null;
          e = null;
        } else t !== e && (e = null);
      }
    }
    return Eu = e, null;
  }
  function Yp(e) {
    switch (e) {
      case "beforetoggle":
      case "cancel":
      case "click":
      case "close":
      case "contextmenu":
      case "copy":
      case "cut":
      case "auxclick":
      case "dblclick":
      case "dragend":
      case "dragstart":
      case "drop":
      case "focusin":
      case "focusout":
      case "input":
      case "invalid":
      case "keydown":
      case "keypress":
      case "keyup":
      case "mousedown":
      case "mouseup":
      case "paste":
      case "pause":
      case "play":
      case "pointercancel":
      case "pointerdown":
      case "pointerup":
      case "ratechange":
      case "reset":
      case "seeked":
      case "submit":
      case "toggle":
      case "touchcancel":
      case "touchend":
      case "touchstart":
      case "volumechange":
      case "change":
      case "selectionchange":
      case "textInput":
      case "compositionstart":
      case "compositionend":
      case "compositionupdate":
      case "beforeblur":
      case "afterblur":
      case "beforeinput":
      case "blur":
      case "fullscreenchange":
      case "fullscreenerror":
      case "focus":
      case "hashchange":
      case "popstate":
      case "select":
      case "selectstart":
        return 2;
      case "drag":
      case "dragenter":
      case "dragexit":
      case "dragleave":
      case "dragover":
      case "mousemove":
      case "mouseout":
      case "mouseover":
      case "pointermove":
      case "pointerout":
      case "pointerover":
      case "resize":
      case "scroll":
      case "touchmove":
      case "wheel":
      case "mouseenter":
      case "mouseleave":
      case "pointerenter":
      case "pointerleave":
        return 8;
      case "message":
        switch (Ye()) {
          case St:
            return 2;
          case Ot:
            return 8;
          case nt:
          case Ve:
            return 32;
          case oe:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var _d = !1, bl = null, xl = null, wl = null, js = /* @__PURE__ */ new Map(), Xs = /* @__PURE__ */ new Map(), El = [], Wx = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function Vp(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        bl = null;
        break;
      case "dragenter":
      case "dragleave":
        xl = null;
        break;
      case "mouseover":
      case "mouseout":
        wl = null;
        break;
      case "pointerover":
      case "pointerout":
        js.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        Xs.delete(t.pointerId);
    }
  }
  function Ys(e, t, i, r, o, c) {
    return e === null || e.nativeEvent !== c ? (e = {
      blockedOn: t,
      domEventName: i,
      eventSystemFlags: r,
      nativeEvent: c,
      targetContainers: [o]
    }, t !== null && (t = ze(t), t !== null && jp(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, o !== null && t.indexOf(o) === -1 && t.push(o), e);
  }
  function $x(e, t, i, r, o) {
    switch (t) {
      case "focusin":
        return bl = Ys(
          bl,
          e,
          t,
          i,
          r,
          o
        ), !0;
      case "dragenter":
        return xl = Ys(
          xl,
          e,
          t,
          i,
          r,
          o
        ), !0;
      case "mouseover":
        return wl = Ys(
          wl,
          e,
          t,
          i,
          r,
          o
        ), !0;
      case "pointerover":
        var c = o.pointerId;
        return js.set(
          c,
          Ys(
            js.get(c) || null,
            e,
            t,
            i,
            r,
            o
          )
        ), !0;
      case "gotpointercapture":
        return c = o.pointerId, Xs.set(
          c,
          Ys(
            Xs.get(c) || null,
            e,
            t,
            i,
            r,
            o
          )
        ), !0;
    }
    return !1;
  }
  function Pp(e) {
    var t = Re(e.target);
    if (t !== null) {
      var i = f(t);
      if (i !== null) {
        if (t = i.tag, t === 13) {
          if (t = d(i), t !== null) {
            e.blockedOn = t, ma(e.priority, function() {
              Xp(i);
            });
            return;
          }
        } else if (t === 31) {
          if (t = h(i), t !== null) {
            e.blockedOn = t, ma(e.priority, function() {
              Xp(i);
            });
            return;
          }
        } else if (t === 3 && i.stateNode.current.memoizedState.isDehydrated) {
          e.blockedOn = i.tag === 3 ? i.stateNode.containerInfo : null;
          return;
        }
      }
    }
    e.blockedOn = null;
  }
  function Su(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length; ) {
      var i = Rd(e.nativeEvent);
      if (i === null) {
        i = e.nativeEvent;
        var r = new i.constructor(
          i.type,
          i
        );
        Li = r, i.target.dispatchEvent(r), Li = null;
      } else
        return t = ze(i), t !== null && jp(t), e.blockedOn = i, !1;
      t.shift();
    }
    return !0;
  }
  function Ip(e, t, i) {
    Su(e) && i.delete(t);
  }
  function Jx() {
    _d = !1, bl !== null && Su(bl) && (bl = null), xl !== null && Su(xl) && (xl = null), wl !== null && Su(wl) && (wl = null), js.forEach(Ip), Xs.forEach(Ip);
  }
  function Mu(e, t) {
    e.blockedOn === t && (e.blockedOn = null, _d || (_d = !0, a.unstable_scheduleCallback(
      a.unstable_NormalPriority,
      Jx
    )));
  }
  var Tu = null;
  function Qp(e) {
    Tu !== e && (Tu = e, a.unstable_scheduleCallback(
      a.unstable_NormalPriority,
      function() {
        Tu === e && (Tu = null);
        for (var t = 0; t < e.length; t += 3) {
          var i = e[t], r = e[t + 1], o = e[t + 2];
          if (typeof r != "function") {
            if (Cd(r || i) === null)
              continue;
            break;
          }
          var c = ze(i);
          c !== null && (e.splice(t, 3), t -= 3, cf(
            c,
            {
              pending: !0,
              data: o,
              method: i.method,
              action: r
            },
            r,
            o
          ));
        }
      }
    ));
  }
  function Yr(e) {
    function t(D) {
      return Mu(D, e);
    }
    bl !== null && Mu(bl, e), xl !== null && Mu(xl, e), wl !== null && Mu(wl, e), js.forEach(t), Xs.forEach(t);
    for (var i = 0; i < El.length; i++) {
      var r = El[i];
      r.blockedOn === e && (r.blockedOn = null);
    }
    for (; 0 < El.length && (i = El[0], i.blockedOn === null); )
      Pp(i), i.blockedOn === null && El.shift();
    if (i = (e.ownerDocument || e).$$reactFormReplay, i != null)
      for (r = 0; r < i.length; r += 3) {
        var o = i[r], c = i[r + 1], v = o[A] || null;
        if (typeof c == "function")
          v || Qp(i);
        else if (v) {
          var x = null;
          if (c && c.hasAttribute("formAction")) {
            if (o = c, v = c[A] || null)
              x = v.formAction;
            else if (Cd(o) !== null) continue;
          } else x = v.action;
          typeof x == "function" ? i[r + 1] = x : (i.splice(r, 3), r -= 3), Qp(i);
        }
      }
  }
  function Zp() {
    function e(c) {
      c.canIntercept && c.info === "react-transition" && c.intercept({
        handler: function() {
          return new Promise(function(v) {
            return o = v;
          });
        },
        focusReset: "manual",
        scroll: "manual"
      });
    }
    function t() {
      o !== null && (o(), o = null), r || setTimeout(i, 20);
    }
    function i() {
      if (!r && !navigation.transition) {
        var c = navigation.currentEntry;
        c && c.url != null && navigation.navigate(c.url, {
          state: c.getState(),
          info: "react-transition",
          history: "replace"
        });
      }
    }
    if (typeof navigation == "object") {
      var r = !1, o = null;
      return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(i, 100), function() {
        r = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), o !== null && (o(), o = null);
      };
    }
  }
  function zd(e) {
    this._internalRoot = e;
  }
  Au.prototype.render = zd.prototype.render = function(e) {
    var t = this._internalRoot;
    if (t === null) throw Error(s(409));
    var i = t.current, r = Va();
    qp(i, r, e, t, null, null);
  }, Au.prototype.unmount = zd.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      qp(e.current, 2, null, e, null, null), cu(), t[J] = null;
    }
  };
  function Au(e) {
    this._internalRoot = e;
  }
  Au.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = la();
      e = { blockedOn: null, target: e, priority: t };
      for (var i = 0; i < El.length && t !== 0 && t < El[i].priority; i++) ;
      El.splice(i, 0, e), i === 0 && Pp(e);
    }
  };
  var Kp = n.version;
  if (Kp !== "19.3.1")
    throw Error(
      s(
        527,
        Kp,
        "19.3.1"
      )
    );
  Ce.findDOMNode = function(e) {
    var t = e._reactInternals;
    if (t === void 0)
      throw typeof e.render == "function" ? Error(s(188)) : (e = Object.keys(e).join(","), Error(s(268, e)));
    return e = g(t), e = e !== null ? y(e) : null, e = e === null ? null : e.stateNode, e;
  };
  var ew = {
    bundleType: 0,
    version: "19.3.1",
    rendererPackageName: "react-dom",
    currentDispatcherRef: he,
    reconcilerVersion: "19.3.1"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var Ru = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Ru.isDisabled && Ru.supportsFiber)
      try {
        vt = Ru.inject(
          ew
        ), Mt = Ru;
      } catch {
      }
  }
  return Ps.createRoot = function(e, t) {
    if (!u(e)) throw Error(s(299));
    var i = !1, r = "", o = Hm, c = qm, v = Gm;
    return t != null && (t.unstable_strictMode === !0 && (i = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onUncaughtError !== void 0 && (o = t.onUncaughtError), t.onCaughtError !== void 0 && (c = t.onCaughtError), t.onRecoverableError !== void 0 && (v = t.onRecoverableError)), t = Fp(
      e,
      1,
      !1,
      null,
      null,
      i,
      r,
      null,
      o,
      c,
      v,
      Zp
    ), e[J] = t.current, rd(e), new zd(t);
  }, Ps.hydrateRoot = function(e, t, i) {
    if (!u(e)) throw Error(s(299));
    var r = !1, o = "", c = Hm, v = qm, x = Gm, D = null;
    return i != null && (i.unstable_strictMode === !0 && (r = !0), i.identifierPrefix !== void 0 && (o = i.identifierPrefix), i.onUncaughtError !== void 0 && (c = i.onUncaughtError), i.onCaughtError !== void 0 && (v = i.onCaughtError), i.onRecoverableError !== void 0 && (x = i.onRecoverableError), i.formState !== void 0 && (D = i.formState)), t = Fp(
      e,
      1,
      !0,
      t,
      i ?? null,
      r,
      o,
      D,
      c,
      v,
      x,
      Zp
    ), t.context = Hp(null), i = t.current, r = Va(), r = Ea(r), o = rl(r), o.callback = null, sl(i, o, r), i = r, t.current.lanes = i, Ne(t, i), zi(t), e[J] = t.current, rd(e), new Au(t);
  }, Ps.version = "19.3.1", Ps;
}
var r1;
function fw() {
  if (r1) return Bd.exports;
  r1 = 1;
  function a() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (n) {
        console.error(n);
      }
  }
  return a(), Bd.exports = cw(), Bd.exports;
}
var ki = fw();
const to = (a) => !!a && a !== "transparent" && !/rgba\(.*,\s*0\)$/.test(a) && !/\/\s*0\)$/.test(a);
function Rl(a, n) {
  const l = [];
  let s = 0, u = 0;
  for (let f = 0; f < a.length; f++) {
    const d = a[f];
    d === "(" ? s++ : d === ")" ? s-- : d === n && s === 0 && (l.push(a.slice(u, f)), u = f + 1);
  }
  return l.push(a.slice(u)), l.map((f) => f.trim()).filter(Boolean);
}
const io = (a, n) => a.endsWith("%") ? n * parseFloat(a) / 100 : parseFloat(a) || 0;
function Vr(a, n) {
  if (!a) return n / 2;
  const l = /^calc\(([-\d.]+)% ([+-]) ([\d.]+)px\)$/.exec(a);
  return l ? n * Number(l[1]) / 100 + (l[2] === "-" ? -1 : 1) * Number(l[3]) : /^-?[\d.]/.test(a) ? io(a, n) : a === "left" || a === "top" ? 0 : a === "right" || a === "bottom" ? n : n / 2;
}
function Oh(a, n, l) {
  let [s, u, f, d] = Rl(a, " ");
  return d ? [s === "right" ? n - Vr(u, n) : Vr(u, n), f === "bottom" ? l - Vr(d, l) : Vr(d, l)] : ((s === "top" || s === "bottom" || u === "left" || u === "right") && ([s, u] = [u, s]), [Vr(s, n), Vr(u, l)]);
}
const s1 = /* @__PURE__ */ new WeakMap();
function ts(a, n = "") {
  const l = s1.get(a);
  if (l && l.key === n) return l.ok;
  let s = !1;
  try {
    const u = document.createElement("canvas");
    u.width = u.height = 1;
    const f = u.getContext("2d", { willReadFrequently: !0 });
    f && (f.drawImage(a, 0, 0, 1, 1), f.getImageData(0, 0, 1, 1), s = !0);
  } catch {
  }
  return s1.set(a, { key: n, ok: s }), s;
}
const Ud = /* @__PURE__ */ new WeakMap();
function Dh(a, n) {
  if (a.complete) return a.naturalWidth > 0;
  if (!n) return !1;
  let l = Ud.get(a);
  if (!l) {
    const s = l = /* @__PURE__ */ new Set();
    Ud.set(a, s), a.addEventListener(
      "load",
      () => {
        Ud.delete(a), s.forEach((u) => u());
      },
      { once: !0 }
    );
  }
  return l.add(n), !1;
}
const dw = (a) => {
  try {
    const n = new URL(a, location.href);
    return n.protocol === "data:" || n.protocol === "blob:" || n.origin === location.origin;
  } catch {
    return !1;
  }
}, Cu = /* @__PURE__ */ new Map();
function Yv(a) {
  let n = Cu.get(a);
  return n || (Cu.size > 200 && Cu.clear(), n = new Image(), dw(a) || (n.crossOrigin = "anonymous"), n.decoding = "async", n.src = a, Cu.set(a, n)), n;
}
function o1(a, n, l, s, u, f, d) {
  const h = d.objectFit;
  let m = u.w, g = u.h;
  if (h !== "fill") {
    const E = Math.min(u.w / l, u.h / s), S = h === "cover" ? Math.max(u.w / l, u.h / s) : h === "none" ? 1 : h === "scale-down" ? Math.min(1, E) : E;
    m = l * S, g = s * S;
  }
  const [y, p] = Oh(d.objectPosition, u.w - m, u.h - g), b = f > 0 || m > u.w + 0.5 || g > u.h + 0.5;
  b && (a.save(), a.beginPath(), a.roundRect(u.x, u.y, u.w, u.h, f), a.clip()), a.drawImage(n, u.x + y, u.y + p, m, g), b && a.restore();
}
const u1 = /* @__PURE__ */ new WeakMap();
let c1 = !1;
function hw(a, n, l, s, u, f) {
  if (c1) return;
  const d = `${l}|${f}|${Math.round(s.w)}x${Math.round(s.h)}`;
  let h = u1.get(n);
  if (!h || h.key !== d) {
    const m = n.cloneNode(!0), g = [n, ...n.querySelectorAll("*")], y = [m, ...m.querySelectorAll("*")];
    g.forEach((b, E) => {
      const S = getComputedStyle(b), T = y[E];
      T.removeAttribute("class"), T.style.fill = S.fill, T.style.stroke = S.stroke, T.style.animation = "none";
    }), m.setAttribute("xmlns", "http://www.w3.org/2000/svg"), m.setAttribute("width", String(s.w)), m.setAttribute("height", String(s.h)), m.style.color = l;
    const p = new Image();
    p.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(m))}`, h = { key: d, image: p }, u1.set(n, h);
  }
  Dh(h.image, u) && (ts(h.image) ? a.drawImage(h.image, s.x, s.y, s.w, s.h) : c1 = !0);
}
function f1(a, n) {
  const l = [];
  for (const s of a) {
    const u = Rl(s, " "), f = [];
    for (; u.length && /^-?[\d.]+(%|px)$/.test(u[u.length - 1]); ) f.unshift(u.pop());
    if (!u.length) continue;
    const d = u.join(" ").replace(/currentcolor/gi, n);
    f.length || l.push({ color: d, at: null, px: !1 });
    for (const h of f) l.push({ color: d, at: parseFloat(h), px: h.endsWith("px") });
  }
  return l.length > 1 ? l : null;
}
function mw(a, n) {
  var S;
  const l = /^url\((['"]?)(.*)\1\)$/.exec(a);
  if (l) return { kind: "url", src: l[2] };
  const s = /^(repeating-)?(linear|radial)-gradient\(([\s\S]*)\)$/.exec(a);
  if (!s) return null;
  const u = !!s[1], f = Rl(s[3], ","), d = f[0] ?? "", h = d.replace(/\bin\s+[\w-]+(\s+\w+\s+hue)?/i, "").trim(), m = h === "" && d !== "";
  if (s[2] === "linear") {
    let T = Math.PI, w = "", R = m;
    if (/^to\s/.test(h)) {
      const O = /top/.test(h) ? "t" : /bottom/.test(h) ? "b" : "", _ = /left/.test(h) ? "l" : /right/.test(h) ? "r" : "";
      O && _ ? w = O + _ : T = { t: 0, r: Math.PI / 2, b: Math.PI, l: Math.PI * 1.5 }[O || _] ?? Math.PI, R = !0;
    } else if (/^-?[\d.]+(deg|grad|rad|turn)$/.test(h)) {
      const O = parseFloat(h);
      T = h.endsWith("turn") ? O * Math.PI * 2 : h.endsWith("grad") ? O * Math.PI / 200 : h.endsWith("rad") ? O : O * Math.PI / 180, R = !0;
    }
    const C = f1(R ? f.slice(1) : f, n);
    return C && { kind: "linear", repeating: u, stops: C, angle: T, corner: w };
  }
  const g = m || /^(circle|ellipse|closest-|farthest-|at\s|-?[\d.]+(px|%))/.test(h), [y = "", p = "center"] = g ? h.split(/\s*\bat\s+/) : [], b = y.match(/-?[\d.]+(px|%)/g) ?? [], E = f1(g ? f.slice(1) : f, n);
  return E && {
    kind: "radial",
    repeating: u,
    stops: E,
    circle: /circle/.test(y) || b.length === 1,
    extent: ((S = /(closest|farthest)-(side|corner)/.exec(y)) == null ? void 0 : S[0]) ?? "farthest-corner",
    size: b,
    at: p
  };
}
const _u = /* @__PURE__ */ new Map();
function gw(a) {
  const n = a.backgroundImage, l = /currentcolor/i.test(n) ? `${n}|${a.color}` : n;
  let s = _u.get(l);
  return s || (_u.size > 300 && _u.clear(), s = Rl(n, ",").map((u) => mw(u, a.color)), _u.set(l, s)), s;
}
function d1(a) {
  const n = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(a);
  if (n) return `rgba(${n[1]}, ${n[2]}, ${n[3]}, 0)`;
  const l = /^([a-z-]+\([^/)]+?)\s*(\/[^)]*)?\)$/.exec(a);
  return l ? `${l[1]} / 0)` : a;
}
function h1(a, n, l, s = 1) {
  const u = a.map((y) => y.at === null ? null : y.px ? y.at / Math.max(n, 1e-6) : y.at / 100);
  u[0] === null && (u[0] = 0), u[u.length - 1] === null && (u[u.length - 1] = 1);
  for (let y = 1; y < u.length; y++) {
    if (u[y] === null) {
      let p = y;
      for (; u[p] === null; ) p++;
      const b = u[y - 1], E = Math.max(u[p], b);
      for (let S = y; S < p; S++) u[S] = b + (E - b) * (S - y + 1) / (p - y + 1);
    }
    u[y] = Math.max(u[y], u[y - 1]);
  }
  let f = [];
  a.forEach((y, p) => {
    const b = u[p], E = a[p - 1], S = a[p + 1], T = !to(y.color), w = T && !!E && to(E.color), R = T && !!S && to(S.color);
    w && f.push([b, d1(E.color)]), R && f.push([b, d1(S.color)]), !w && !R && f.push([b, y.color]);
  });
  let d = f[0][0], h = f[f.length - 1][0];
  const m = h - d;
  if (l && m > 1e-4) {
    const y = Math.floor(-d / m), p = Math.ceil((s - d) / m) - y;
    if (p > 200) return null;
    const b = f;
    f = [];
    for (let E = y; E < y + p; E++) for (const [S, T] of b) f.push([S + E * m, T]);
    d += y * m, h = d + p * m;
  }
  const g = Math.max(h - d, 0.02 / Math.max(n, 1e-6));
  return { from: d, to: d + g, stops: f.map(([y, p]) => [Math.min(1, Math.max(0, (y - d) / g)), p]) };
}
function pw(a, n, l, s) {
  if (n.kind === "linear") {
    let S = n.angle;
    if (n.corner) {
      const G = Math.atan2(s, l);
      S = { tr: G, br: Math.PI - G, bl: Math.PI + G, tl: -G }[n.corner] ?? G;
    }
    const T = Math.sin(S), w = Math.cos(S), R = Math.abs(l * T) + Math.abs(s * w), C = h1(n.stops, R, n.repeating);
    if (!C) return;
    const O = (G) => l / 2 + T * R * (G - 0.5), _ = (G) => s / 2 - w * R * (G - 0.5), B = a.createLinearGradient(O(C.from), _(C.from), O(C.to), _(C.to));
    for (const [G, P] of C.stops) B.addColorStop(G, P);
    a.fillStyle = B, a.fillRect(0, 0, l, s);
    return;
  }
  const [u, f] = Oh(n.at, l, s), d = [Math.abs(u), Math.abs(l - u)], h = [Math.abs(f), Math.abs(s - f)], m = n.extent.startsWith("closest") ? Math.min : Math.max;
  let g = m(...d), y = m(...h);
  if (n.size.length ? (g = io(n.size[0], l), y = n.size[1] ? io(n.size[1], s) : g) : n.circle ? g = y = n.extent.endsWith("corner") ? Math.hypot(g, y) : m(g, y) : n.extent.endsWith("corner") && (g *= Math.SQRT2, y *= Math.SQRT2), g < 0.01 || y < 0.01) return;
  const p = h1(n.stops, g, n.repeating, Math.hypot(Math.max(...d) / g, Math.max(...h) / y));
  if (!p) return;
  const b = Math.max(0, g * p.from), E = a.createRadialGradient(0, 0, b, 0, 0, Math.max(g * p.to, b + 1e-3));
  for (const [S, T] of p.stops) E.addColorStop(S, T);
  a.save(), a.translate(u, f), a.scale(1, y / g), a.fillStyle = E, a.fillRect(-u, -f * g / y, l, s * g / y), a.restore();
}
function vw(a, n, l, s, u) {
  const f = gw(n), d = Rl(n.backgroundSize, ","), h = Rl(n.backgroundPosition, ","), m = Rl(n.backgroundRepeat, ",");
  for (let g = f.length - 1; g >= 0; g--) {
    const y = f[g];
    if (!y) continue;
    let p = null, b = l.w, E = l.h;
    if (y.kind === "url") {
      if (p = Yv(y.src), !Dh(p, u) || !ts(p)) continue;
      b = p.naturalWidth, E = p.naturalHeight;
    }
    const S = d[g % d.length] ?? "auto";
    if (S === "cover" || S === "contain") {
      const X = (S === "cover" ? Math.max : Math.min)(l.w / b, l.h / E);
      b *= X, E *= X;
    } else {
      const [X = "auto", Y = "auto"] = Rl(S, " "), U = b / E;
      X !== "auto" && (b = io(X, l.w)), Y !== "auto" && (E = io(Y, l.h)), p && X !== "auto" && Y === "auto" && (E = b / U), p && X === "auto" && Y !== "auto" && (b = E * U);
    }
    if (!(b >= 0.5 && E >= 0.5)) continue;
    const [T, w] = Oh(h[g % h.length] ?? "0% 0%", l.w - b, l.h - E), R = m[g % m.length] ?? "repeat", [C, O = C] = R.split(" "), _ = R !== "repeat-y" && C !== "no-repeat", B = R !== "repeat-x" && O !== "no-repeat", G = l.x + T, P = l.y + w, H = _ ? Math.floor((s.x - G) / b) : 0, me = _ ? Math.floor((s.x + s.w - G - 0.01) / b) : 0, Ee = B ? Math.floor((s.y - P) / E) : 0, K = B ? Math.floor((s.y + s.h - P - 0.01) / E) : 0;
    if (!((me - H + 1) * (K - Ee + 1) > 400))
      try {
        for (let X = Ee; X <= K; X++)
          for (let Y = H; Y <= me; Y++)
            a.save(), a.translate(G + Y * b, P + X * E), p ? a.drawImage(p, 0, 0, b, E) : pw(a, y, b, E), a.restore();
      } catch {
        a.restore();
      }
  }
}
function yw(a, n, l, s, u, f, d, h) {
  const m = n.textContent ?? "";
  let g = m.replace(/\s+/g, " ").trim();
  if (!g) return;
  h.selectNodeContents(n);
  const y = [...h.getClientRects()].filter((O) => O.width > 0.5);
  if (!y.some(d)) return;
  const p = l.textTransform;
  p === "uppercase" ? g = g.toLocaleUpperCase(f) : p === "lowercase" ? g = g.toLocaleLowerCase(f) : p === "capitalize" && (g = g.replace(/(^|\s)(\S)/g, (O, _, B) => _ + B.toUpperCase()));
  const b = l.direction === "rtl";
  a.font = `${l.fontStyle} ${l.fontWeight} ${l.fontSize} ${l.fontFamily}`, "letterSpacing" in a && (a.letterSpacing = l.letterSpacing === "normal" ? "0px" : l.letterSpacing), a.direction = b ? "rtl" : "ltr", a.textAlign = "left", a.fillStyle = l.color, a.textBaseline = "alphabetic";
  const E = a.measureText("Hgİş"), S = E.fontBoundingBoxAscent, T = E.fontBoundingBoxDescent, w = a.measureText(" ").width, R = g.split(" ");
  let C = 0;
  y.forEach((O, _) => {
    let B = "";
    if (_ === y.length - 1) B = R.slice(C).join(" ");
    else
      for (; C < R.length; ) {
        const H = B ? `${B} ${R[C]}` : R[C];
        if (B && a.measureText(H).width > O.width + 1) break;
        B = H, C++;
      }
    if (!B || !d(O)) return;
    const G = _ === 0 && !b && /^\s/.test(m) && O.width - a.measureText(B).width > w * 0.5 ? w : 0, P = O.top - u + (O.height - (S + T)) / 2 + S;
    a.fillText(B, O.left - s + G, P);
  });
}
let Ki;
function bw(a, n, l, s) {
  const u = a.getTransform(), f = u.a, d = u.d, h = Math.max(0, Math.floor(n.x * f + u.e)), m = Math.max(0, Math.floor(n.y * d + u.f)), g = Math.min(a.canvas.width, Math.ceil((n.x + n.w) * f + u.e)) - h, y = Math.min(a.canvas.height, Math.ceil((n.y + n.h) * d + u.f)) - m;
  if (g < 1 || y < 1) return;
  const p = Math.ceil(s * f * 3);
  Ki ?? (Ki = document.createElement("canvas")), Ki.width = g + 2 * p, Ki.height = y + 2 * p;
  const b = Ki.getContext("2d");
  b && (b.imageSmoothingEnabled = !1, b.drawImage(a.canvas, h, m, g, y, p, p, g, y), b.drawImage(Ki, p, p, 1, y, 0, p, p, y), b.drawImage(Ki, p + g - 1, p, 1, y, p + g, p, p, y), b.drawImage(Ki, 0, p, g + 2 * p, 1, 0, 0, g + 2 * p, p), b.drawImage(Ki, 0, p + y - 1, g + 2 * p, 1, 0, p + y, g + 2 * p, p), a.save(), a.beginPath(), a.roundRect(n.x, n.y, n.w, n.h, l), a.clip(), a.setTransform(1, 0, 0, 1, 0, 0), a.globalAlpha = 1, a.clearRect(h, m, g, y), a.filter = `blur(${s * f}px)`, a.drawImage(Ki, h - p, m - p), a.restore());
}
function xw(a, n) {
  const l = a.position !== "static", s = (l || n) && a.zIndex !== "auto" && parseInt(a.zIndex, 10) || 0;
  return s ? [s < 0 ? 0 : 3, s] : [l || a.opacity !== "1" || a.transform !== "none" || a.filter !== "none" || a.isolation === "isolate" || (a.backdropFilter || "none") !== "none" ? 2 : 1, 0];
}
function ww(a, n) {
  if (!a || a === "none") return null;
  const l = /^path\((?:[a-z-]+\s*,\s*)?["'](.*)["']\)$/s.exec(a);
  if (l) {
    const T = new Path2D();
    return T.addPath(new Path2D(l[1]), new DOMMatrix().translate(n.x, n.y)), T;
  }
  const s = /^inset\((.*)\)$/s.exec(a);
  if (!s) return null;
  const [u, f = ""] = s[1].split(/\s+round\s+/), d = (T, w) => T.endsWith("%") ? parseFloat(T) / 100 * w : parseFloat(T) || 0, h = u.trim().split(/\s+/), m = d(h[0], n.h), g = d(h[1] ?? h[0], n.w), y = d(h[2] ?? h[0], n.h), p = d(h[3] ?? h[1] ?? h[0], n.w), b = Math.max(0, n.w - p - g), E = Math.max(0, n.h - m - y), S = new Path2D();
  return S.roundRect(n.x + p, n.y + m, b, E, Math.min(f ? d(f.trim().split(/\s+/)[0], Math.min(b, E)) : 0, b / 2, E / 2)), S;
}
const m1 = (a) => a.width <= 0 || a.height <= 0 || a.width <= 1 && a.height <= 1;
let Is;
function Ew(a) {
  if ((Is == null ? void 0 : Is.of) === a) return Is.is;
  let n;
  try {
    n = Intl.getCanonicalLocales(a)[0];
  } catch {
  }
  return Is = { of: a, is: n }, n;
}
function uc(a, n, l) {
  const { origin: s, region: u, pinnedIn: f, skip: d, onStale: h, cacheKey: m = document.documentElement.className, found: g } = l, y = s.left, p = s.top, b = [], E = (C) => !u || C.right > u.left && C.left < u.right && C.bottom > u.top && C.top < u.bottom, S = Ew(document.documentElement.lang), T = document.createRange(), w = (C, O, _ = !1, B = getComputedStyle(C), G) => {
    if (d != null && d(C) || B.display === "none" || B.visibility === "hidden") return;
    const P = O * Number(B.opacity);
    if (P < 0.01) return;
    if (!_ && C !== n && (B.position === "fixed" || B.position === "sticky")) {
      b.push({ element: C, opacity: O }), g == null || g.pinned.push(C);
      return;
    }
    const H = () => {
      const X = /flex|grid/.test(B.display), Y = [];
      for (const U of C.childNodes) {
        if (!(U instanceof Element)) {
          Y.push({ node: U, childStyle: null, layer: 1, z: 0 });
          continue;
        }
        const ae = getComputedStyle(U);
        let L;
        if (ae.position !== "fixed" && ae.position !== "sticky" && ae.display !== "contents" && (L = U.getBoundingClientRect(), m1(L) || !E(L)))
          continue;
        const [I, q] = xw(ae, X);
        Y.push({ node: U, childStyle: ae, layer: I, z: q, rect: L });
      }
      Y.sort((U, ae) => U.layer - ae.layer || U.z - ae.z);
      for (const { node: U, childStyle: ae, rect: L } of Y)
        ae ? w(U, P, !1, ae, L) : U.nodeType === Node.TEXT_NODE && (a.globalAlpha = P, yw(a, U, B, y, p, S, E, T));
    };
    if (B.display === "contents") {
      H();
      return;
    }
    const me = G ?? C.getBoundingClientRect();
    if (m1(me) || !E(me)) return;
    if (g) {
      if (_) g.touched = !0;
      else if (!g.loose) {
        const X = C.style;
        g.loose = B.animationName !== "none" || B.backgroundImage !== "none" && B.backgroundAttachment.includes("fixed") || !!X && !!(X.transform || X.translate || X.rotate || X.scale);
      }
    }
    const Ee = { x: me.left - y, y: me.top - p, w: me.width, h: me.height }, K = ww(B.clipPath, Ee);
    K && (a.save(), a.clip(K));
    try {
      R(C, B, me, Ee, P, H);
    } finally {
      K && a.restore();
    }
  }, R = (C, O, _, B, G, P) => {
    const H = Math.min(parseFloat(O.borderTopLeftRadius) || 0, _.width / 2, _.height / 2), me = /blur\(([\d.]+)px\)/.exec(O.backdropFilter);
    me && bw(a, B, H, Number(me[1])), a.globalAlpha = G;
    const Ee = O.backgroundClip !== "text";
    if (Ee && to(O.backgroundColor) && (a.beginPath(), a.roundRect(B.x, B.y, B.w, B.h, H), a.fillStyle = O.backgroundColor, a.fill()), Ee && O.backgroundImage !== "none") {
      const Y = { ...B };
      u && (Y.x = Math.max(B.x, u.left - y), Y.y = Math.max(B.y, u.top - p), Y.w = Math.min(B.x + B.w, u.right - y) - Y.x, Y.h = Math.min(B.y + B.h, u.bottom - p) - Y.y);
      const U = O.backgroundAttachment.includes("fixed") ? { x: -y, y: -p, w: innerWidth, h: innerHeight } : B;
      a.save(), a.beginPath(), a.roundRect(B.x, B.y, B.w, B.h, H), a.clip(), vw(a, O, U, Y, h), a.restore();
    }
    const K = parseFloat(O.borderTopWidth) || 0;
    if (K > 0 && O.borderTopStyle !== "none" && to(O.borderTopColor) && (a.beginPath(), a.roundRect(B.x + K / 2, B.y + K / 2, B.w - K, B.h - K, Math.max(0, H - K / 2)), a.lineWidth = K, a.strokeStyle = O.borderTopColor, a.setLineDash(O.borderTopStyle === "dashed" ? [4, 3] : []), a.stroke(), a.setLineDash([])), C instanceof SVGSVGElement) {
      hw(a, C, O.color, B, h, m);
      return;
    }
    if (C instanceof HTMLCanvasElement) {
      C.width && C.height && ts(C) && a.drawImage(C, B.x, B.y, B.w, B.h);
      return;
    }
    if (C instanceof HTMLImageElement) {
      const Y = C.currentSrc || C.src;
      if (!Y) return;
      const U = C.complete && C.naturalWidth && ts(C, Y) ? C : Yv(Y);
      Dh(U, h) && ts(U, Y) && o1(a, U, U.naturalWidth, U.naturalHeight, B, H, O);
      return;
    }
    if (C instanceof HTMLVideoElement) {
      C.readyState >= 2 && C.videoWidth && ts(C, C.currentSrc) && o1(a, C, C.videoWidth, C.videoHeight, B, H, O);
      return;
    }
    const X = C !== n && O.overflow !== "visible" && C !== document.body && C !== document.documentElement;
    X && (a.save(), a.beginPath(), a.roundRect(B.x, B.y, B.w, B.h, H), a.clip()), P(), X && a.restore();
  };
  w(n, 1);
  for (let C = 0; C < b.length; C++) {
    if (f) {
      const O = b[C].element.getBoundingClientRect();
      if (!(O.right > f.left && O.left < f.right && O.bottom > f.top && O.top < f.bottom)) continue;
    }
    w(b[C].element, b[C].opacity, !0);
  }
  a.globalAlpha = 1;
}
function Vv(a, n, l, s, u) {
  uc(a, n, {
    ...u,
    origin: l,
    region: { left: l.left - s, top: l.top - s, right: l.left + l.width + s, bottom: l.top + l.height + s }
  });
}
function ha(a, n, { omega: l, zeta: s }, u) {
  const f = a.x - n;
  if (s > 0.9995) {
    const m = a.v + l * f, g = Math.exp(-l * u);
    a.x = n + (f + m * u) * g, a.v = (a.v - l * m * u) * g;
  } else {
    const m = l * Math.sqrt(1 - s * s), g = (a.v + s * l * f) / m, y = Math.exp(-s * l * u), p = Math.cos(m * u), b = Math.sin(m * u), E = (f * p + g * b) * y;
    a.x = n + E, a.v = y * m * (g * p - f * b) - s * l * E;
  }
  const d = Math.max(1, Math.abs(n)), h = Math.abs(a.x - n) < 5e-4 * d && Math.abs(a.v) < 5e-3 * d;
  return h && (a.x = n, a.v = 0), !h;
}
const no = {
  /** One press, at the centre of the light. Presses that land before the last has faded add up, to `stack` presses at most. */
  amount: 3.55,
  stack: 3,
  /**
   * A choice made inside an open surface: this much of a press, and a light of its own size. It
   * is a wide, soft light around the choice (`selectReach` at first, `selectSpread` more as it
   * fades, both × the control's height) and it leaves as the surface starts back in.
   */
  select: 0.45,
  selectReach: 1.6,
  selectSpread: 1.2,
  /** A choice's light is gone once the surface is this far back in (0–1 of the way open; higher = it leaves sooner). */
  selectLeave: 0.5,
  /** The light's reach at first, and how much further it spreads as it fades (both × the control's height). */
  reach: 1.65,
  spread: 3,
  /** It stays for at least this long (seconds), comes up at `riseSpeed`, fades at `fadeSpeed` and spreads at `spreadSpeed` (springs: higher = faster). */
  hold: 0.2,
  riseSpeed: 60,
  fadeSpeed: 5.5,
  spreadSpeed: 5,
  /**
   * The press that opens a surface: its light grows with the surface until it covers it whole
   * (its reach ends at `cover` × the surface's diagonal). It lets go once the surface is this
   * far open (0–1) and fades at `coverFadeSpeed`: a flash, not a wash.
   */
  cover: 0.9,
  coverUntil: 0.1,
  coverFadeSpeed: 10,
  /** How much of the light spills past an open surface's edge (0 = none). */
  halo: 0.35
}, cn = {
  /**
   * How much of a neighbour shows on the rim's line (1 at most: the line is the rim light's own,
   * as thin as the one that leans towards the cursor), and in the band that begins inside it.
   */
  line: 1,
  band: 0.7,
  /**
   * How deep that band goes: this × the glass's shorter half (or its reach, on taller glass).
   * The rim's edge looks `reach` far; the look shortens with depth and ends here, so a
   * neighbour's picture fills the band where it is near and thins out where the rim turns
   * away from it: a crescent on a round glass.
   */
  depth: 0.58,
  /** How fast the picture fades from the rim inwards, an exponent (1 = evenly, higher = it keeps closer to the rim). */
  fall: 1,
  /** How soft the picture is: the patch each point gathers, × the reach (0 = a sharp mirror). */
  soft: 1,
  /** How much more than its plain difference from the surface a neighbour counts. */
  gain: 1.8,
  /** How much a darker neighbour dims the rim (× the above; 0 = not at all). */
  dim: 0.65,
  /**
   * Glass that lies on a picture (a photo, a coloured block) mirrors what differs from that
   * picture, not from the page: what is under it shows through and is no neighbour, so the tint
   * covers the glass to its edge. The picture counts from this much difference from the page's
   * surface (0–1; below it, it is a neighbour's colour reaching in), and in full from `underFull`.
   */
  under: 0.08,
  underFull: 0.24,
  /** How far the rim's edge looks: this × the glass's height, between `reachMin` and `reachMax` px. */
  reach: 0.55,
  reachMin: 24,
  reachMax: 96,
  /** What a point gathers along its look: shares from its near part, from further out and from its far end. */
  near: 0.25,
  mid: 0.35,
  far: 0.4,
  /** The rim light's far side: its brightness (× the lit side's), and how much of the surroundings' colour it takes (0 = always white). */
  bounce: 0.6,
  tint: 1
}, fh = { ...no, reach: 0.7, spread: 0.7, riseSpeed: 24, coverUntil: 0.5 }, Sw = { hold: 0.05, riseSpeed: 90, fadeSpeed: 11, spreadSpeed: 10 };
({ ...no });
({ ...fh });
const Oi = {
  /** How white the glass is under the pointer at full light (0–1): on a light page, and on a dark one. */
  strength: 0.3,
  strengthDark: 0.16,
  /** How much of the full light a press brings. */
  press: 1,
  /** The light's radius: `size ×` the glass's longer side, between `sizeMin` and `sizeMax` px. */
  size: 0.9,
  sizeMin: 36,
  sizeMax: 180,
  /** A press comes up in about `rise` seconds, overshooting a little (`riseBounce`: 0 = none), and sinks back in `fade` seconds, without bounce. */
  rise: 0.24,
  riseBounce: 0.2,
  fade: 0.42
}, Fa = {
  press: { omega: 16, zeta: 0.6 },
  hoverX: { omega: 17, zeta: 0.42 },
  hoverY: { omega: 12, zeta: 0.34 },
  /** A droplet separating from the body: slow, one small overshoot. */
  dropletOut: { omega: 5, zeta: 0.72 },
  /** The droplet melting back in (pointer leaves or presses). */
  dropletIn: { omega: 13, zeta: 0.7 },
  /** A row of droplets budding off (BUD): the body pulling back, a droplet on its way out, and all of it going back in. */
  budBody: { omega: 9, zeta: 0.6 },
  budOut: { omega: 10.8, zeta: 0.75 },
  budIn: { omega: 31.46, zeta: 1 },
  /** A lens sliding to the newly selected option. */
  slide: { omega: 14, zeta: 0.75 },
  /** A dragged lens following the finger. */
  drag: { omega: 40, zeta: 0.999 }
}, kn = {
  /**
   * Glass whose longer side is at most this (px) is small: it follows the pointer from the point
   * it was pressed at. Larger glass moves only once the pointer is past its edge, by how far past.
   */
  smallUntil: 72,
  /** The furthest the pull moves small glass, px: `smallReach + smallReachPerPx × its longer side`. */
  smallReach: 4,
  smallReachPerPx: 0.15,
  /** The same for larger glass, `reachMax` at most. */
  reach: 3,
  reachPerPx: 0.04,
  reachMax: 10,
  /** How fast the band stiffens: 0.55 is a scroll view's. */
  resistance: 0.55,
  /** Following the pointer takes `follow + followPerPx × the longer side` seconds, without bounce (larger glass is heavier). */
  follow: 0.18,
  followPerPx: 5e-4,
  /** Let go: back to rest in about `release` seconds, overshooting like gel (`releaseBounce`: 0 = none, towards 1 = more). */
  release: 0.5,
  releaseBounce: 0.42,
  /**
   * The stretch along one axis: `stretch × the pull ÷ the glass's size that way`, plus
   * `stretchPerSpeed ×` the pull's own speed and `stretchPerDrift ×` the speed the glass's place
   * on the page moves at (px/s). Small glass stretches by `smallStretchMax` at most, larger by
   * `stretchMax`. Across, the glass thins by the square root of the stretch.
   */
  stretch: 0.5,
  stretchPerSpeed: 7e-5,
  stretchPerDrift: 5e-5,
  smallStretchMax: 0.2,
  stretchMax: 0.12,
  /** The drift speed is smoothed in at this rate while held, and dies out at `driftOut` (per second). */
  driftIn: 12,
  driftOut: 10
}, Cl = {
  on: !0,
  /**
   * How soft the bridge is: `reach ×` the shorter glass's height, between `reachMin` and
   * `reachMax` px. Two glasses begin to melt once the gap between them is under this (it eases in
   * until the gap is half of it), and join into one once the gap is under half of it.
   */
  reach: 1.2,
  reachMin: 2,
  reachMax: 6,
  /**
   * How much of the light of a press on one glass runs on into a glass it has melted into, once
   * the bridge between them has some body (0 = none: each keeps its own light; 1 = all of it, as
   * one body). Short of that, the light crosses only where the two meet.
   */
  light: 0.07,
  /** That light fades as it goes into the other glass, as a reflection would: it is down to a third this far from where the two meet (× that glass's half height). */
  lightFade: 1
};
function Pv(a) {
  return Math.min(Math.max(Cl.reach * a, Cl.reachMin), Math.max(Cl.reachMin, Cl.reachMax));
}
const Di = {
  /**
   * The body has pulled back for this long (seconds) before the first droplet shows. The others
   * follow it together, `lead` later, each of them `stagger` after the one before: the first is
   * out and free of the body while the rest are still a small cluster at its end.
   */
  wait: 0.117,
  lead: 0.05,
  stagger: 0.02,
  /** Where the others start from: this share of the way from the first droplet's place to their own (0 = all out of the first, 1 = each in its place). */
  from: 0.5,
  /** A droplet's size as it comes out (× its own). It is full size this far along its way (0–1), each one after the first that much later. */
  seed: 0.35,
  grown: 0.55,
  grownStep: 0.05,
  /** The furthest a droplet swings past its place (× its way there). The canvas keeps room for it. */
  overshoot: 0.06,
  /** The bridge between a droplet and what it buds from: its softness at most, × the glass's height at rest. */
  softness: 0.26
}, Fd = /* @__PURE__ */ new WeakSet(), Mw = `[data-glass-tempo=quick]{--glass-swap-time:.25s;--glass-swap-ease:cubic-bezier(0.23,1,0.32,1);--glass-letter-time:.25s;--glass-letter-ease:cubic-bezier(0.23,1,0.32,1)}
[data-glass-tempo=default]{--glass-swap-time:.38s;--glass-swap-ease:cubic-bezier(.2,.8,.2,1);--glass-letter-time:.4s;--glass-letter-ease:ease-out}`;
function g1(a, n, l = 0.55) {
  return n > 0 ? Math.sign(a) * n * (1 - 1 / (Math.abs(a) * l / n + 1)) : 0;
}
const Rn = (a, n, l) => a + (n - a) * l, Be = (a, n = 0, l = 1) => Math.max(n, Math.min(l, a)), Bi = (a, n, l) => {
  const s = Be((l - a) / (n - a));
  return s * s * (3 - 2 * s);
}, Pr = (a, n, l) => [Rn(a[0], n[0], l), Rn(a[1], n[1], l), Rn(a[2], n[2], l)], Tw = (a) => `rgb(${Math.round(a[0] * 255)} ${Math.round(a[1] * 255)} ${Math.round(a[2] * 255)})`, Aw = (a) => !!a && a !== "transparent" && !/rgba\(.*,\s*0\)$/.test(a) && !/\/\s*0\)$/.test(a);
function cc(a) {
  for (let n = a; n; n = n.parentElement) {
    const l = getComputedStyle(n).backgroundColor;
    if (Aw(l)) return l;
  }
  return getComputedStyle(document.documentElement).colorScheme.includes("dark") ? "black" : "white";
}
const $s = 120, p1 = ["uDrops[0]", "uDrops[1]", "uDrops[2]", "uDrops[3]"], Rw = `#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`, Cw = `#version 300 es
precision highp float;
uniform vec2 uSize, uCenter, uHalf, uLightDir;
uniform float uUnit, uDevicePx, uRadius, uBevel, uBodyX, uBand, uFieldRadius;
// The body's four corners, where they differ (GlassLens.corners): top left, top right, bottom
// right, bottom left. uCorners is their radius, uFieldCorners the radius the bend follows at each
// (as uRadius and uFieldRadius, which all four equal on every other glass).
uniform vec4 uCorners, uFieldCorners;
uniform vec3 uDrop;
// More droplets (GlassLens.droplets), four at most: centre, radius, bridge softness.
uniform vec4 uDrops[4];
uniform float uDropCount;
uniform vec4 uBlob;
uniform vec2 uBlobShape, uBlobNeck, uBlobFade;
uniform float uRim, uCaustic, uInner, uTopRefl, uTopBase, uRimWidth, uFresnel;
uniform float uShadow, uShadowSoft, uShadowOffset, uShadowFlush;
uniform float uLightMix, uEdgeClear;
uniform vec3 uSurface, uColor, uBorder;
uniform float uBorderWidth, uBorderAlpha;
// An outline (GlassLens.outline): its colour and opacity, and its width.
uniform vec4 uOutline;
uniform float uOutlineWidth;
uniform sampler2D uBack, uFront;
uniform float uTextured, uRefract, uMag, uDisp, uBlurCenter, uBlurEdge, uBlurShift, uFrost, uFrostBlur, uFrostMix;
uniform float uFrostEdge, uSaturation, uBendCurve, uEdgeBand;
uniform vec2 uRadial;
uniform vec4 uBezel;
uniform float uBezelShine;
uniform vec4 uGlow;
uniform vec2 uGlowHalo;
uniform float uGlowBlob;
uniform vec4 uLight;
uniform vec4 uBlobMat;
uniform vec4 uBlobLine;
uniform vec4 uBlobLook;
// The frost of large glass, worked out beforehand at a fraction of the size (FROST_PASS in the
// engine). uFrostPass.x: 0 = no such picture, the frost is worked out here as ever; 1 = this draw
// is that picture; 2 = this draw reads it. Then how many pixels one of its texels covers each
// way, and 1 / (that x the picture's size), to find a pixel in it.
uniform sampler2D uFrostPic;
uniform vec4 uFrostPass;
// How many halvings smaller the picture of the page was painted (BACK_SKIP in the engine): its
// mip levels are read that many lower.
uniform float uBackSkip;
uniform float uCssPx;
uniform sampler2D uAround;
uniform vec4 uAroundBox;
uniform float uAroundScale, uReach;
uniform vec4 uMirror, uSeen;
uniform vec2 uBounce;
uniform float uFall, uSoft;
uniform vec2 uUnder;
// The glass this one melts into (COHESION), up to four, in this glass's design units. uNear: centre
// (from the lens centre) and half size. uNearShape: corner radius, the radius its bend follows (as
// uFieldRadius), the bridge's softness, bevel. What the two share across the bridge: uNearTint
// (tint colour and how much of it covers clear glass, or the colour of tinted glass), uNearLine
// (rim line colour and opacity), uNearLook (bend, 1 = clear, rim line width, cursor light angle),
// uNearShade (shadow, its softness and offset, its design unit in this glass's), uNearMirror (as
// uMirror.z, uReach and uSoft, and how much it mirrors, × this glass's) and the light of a press,
// uNearGlow and uNearLight (as uGlow and uLight).
// uNearPair: 1 = that glass's canvas lies over this one's; how joined the two are (0 = apart, 1 =
// the bridge between them has some body: the light of a press on either fills both).
uniform float uNearCount;
uniform vec4 uNear[4], uNearShape[4], uNearTint[4], uNearLine[4], uNearLook[4], uNearShade[4], uNearMirror[4], uNearGlow[4], uNearLight[4];
uniform vec2 uNearPair[4];
// How far the light of a press runs into the glass it reaches before it has faded (× its half height).
uniform float uNearFade;
out vec4 outColor;

// design units -> texture uv (textures are uploaded flipped: top row at v = 1)
vec2 toUv(vec2 d) {
  vec2 q = d * uUnit;
  return clamp(vec2(q.x / uSize.x, 1.0 - q.y / uSize.y), vec2(0.0005), vec2(0.9995));
}
vec3 backdrop(vec2 st, float lod) {
  vec4 c = textureLod(uBack, st, max(lod - uBackSkip, 0.0));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// What surrounds the glass (GlassLens.reflection), at a point of the canvas in design units and
// blurred over spread. Where the picture is empty, or there is none, it is the surface colour.
vec3 around(vec2 d, float spread) {
  vec2 st = clamp((d - uAroundBox.xy) / uAroundBox.zw, vec2(0.002), vec2(0.998));
  vec4 c = textureLod(uAround, vec2(st.x, 1.0 - st.y), log2(max(spread * uAroundScale, 1.0)));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// Frosted glass: the backdrop under a gaussian blur of deviation sigma (design units),
// gathered from 32 taps on a golden-angle spiral out to 2.5 deviations. Each tap reads a
// mip about as wide as the gap between taps, so the frost stays smooth while the backdrop moves.
vec3 frosted(vec2 p, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    float w = exp(-0.5 * r * r / (sigma * sigma));
    sum += backdrop(toUv(p + r * vec2(cos(a), sin(a))), lod) * w;
    total += w;
  }
  return sum / total;
}
// The sharp bend: the backdrop at p pushed by bend, its colours split slightly.
vec3 bent(vec2 p, vec2 bend, float split, float lod) {
  return vec3(
    backdrop(toUv(p + bend * (1.0 + split)), lod).r,
    backdrop(toUv(p + bend), lod).g,
    backdrop(toUv(p + bend * (1.0 - split)), lod).b);
}
float roundRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
// The body: a rounded box with a radius of its own in each corner. (The four distances agree
// where the quadrants meet: away from a corner, a rounded box does not depend on its radius.)
float bodyRect(vec2 p, vec4 r) {
  return roundRect(p, uHalf, p.x < 0.0 ? (p.y < 0.0 ? r.x : r.w) : (p.y < 0.0 ? r.y : r.z));
}
float melt(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (a - b) / k, 0.0, 1.0);
  return mix(a, b, h) - k * h * (1.0 - h);
}
// The glass shape: a pill body, smoothly unioned with a separating droplet.
float bodyShape(vec2 p) {
  float body = bodyRect(p - vec2(uBodyX, 0.0), uCorners);
  if (uDrop.y > 0.0) {
    float d = length(p - vec2(uDrop.x, 0.0)) - uDrop.y;
    float k = max(uDrop.z, 1e-3);
    float h = clamp(0.5 + 0.5 * (d - body) / k, 0.0, 1.0);
    body = mix(d, body, h) - k * h * (1.0 - h);
  }
  // A row of droplets: each melts into the body and the droplets before it, so they leave as a chain.
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uDropCount) break;
    body = melt(length(p - uDrops[i].xy) - uDrops[i].z, body, max(uDrops[i].w, 1e-3));
  }
  return body;
}
// ...and with the optional second box (uBlobShape.y = its bridge softness, 0 = none).
float blobSoft(vec2 p) {
  float k = uBlobShape.y;
  if (uBlobNeck.y > 0.0) {
    float n = (p.x - uBlobNeck.x) / uBlobNeck.y;
    // A peaked falloff: as the softness drops, the bridge thins into a thread before it breaks.
    k *= exp(0.2 - sqrt(n * n + 0.04));
  }
  // On a small body the bridge belongs to the side that faces the second box: towards the far
  // edge the softness fades out (uBlobFade: how much, and how far in), or it raises a ridge there.
  if (uBlobFade.x > 0.0) {
    float back = smoothstep(-uHalf.y, -uHalf.y + 2.0 * uHalf.y * max(uBlobFade.y, 0.01), p.y * sign(uBlob.y));
    k *= mix(1.0, back, uBlobFade.x);
  }
  return max(k, 1e-3);
}
// The glass's own shape: the body, its droplet and its blob.
float selfShape(vec2 p) {
  float s = bodyShape(p);
  if (uBlobShape.y <= 0.0) return s;
  return melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), s, blobSoft(p));
}
// A glass this one melts into (COHESION): a rounded box.
float nearBox(int i, vec2 p) {
  return roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].x);
}
// The shape: its own, melted into every glass within reach.
float shape(vec2 p) {
  float s = selfShape(p);
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    s = melt(nearBox(i, p), s, max(uNearShape[i].z, 1e-3));
  }
  return s;
}
// What casts the drop shadow: the body alone once a blob has a glass of its own.
float caster(vec2 p) {
  return uBlobShape.y > 0.0 && uBlobLine.z > 0.5 ? bodyShape(p) : shape(p);
}
// The body with corners at least as round as the bend is deep (see uBand in main).
float field(vec2 p) {
  float f = bodyRect(p - vec2(uBodyX, 0.0), uFieldCorners);
  if (uBlobShape.y > 0.0) f = melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), f, blobSoft(p));
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    f = melt(roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].y), f, max(uNearShape[i].z, 1e-3));
  }
  return f;
}
// The reference darkens linear colour; on sRGB values the same factor is k^(1/2.2).
float dim(float k) { return pow(clamp(k, 0.0, 1.0), 1.0 / 2.2); }
vec3 dim(vec3 k) { return pow(clamp(k, 0.0, 1.0), vec3(1.0 / 2.2)); }
float height(vec2 p, float bevel) {
  float t = pow(clamp(-shape(p) / bevel, 0.0, 1.0), 1.0 / 1.4);
  return sqrt(1.0 - (1.0 - t) * (1.0 - t));
}
// Radial bend (the SVG card's): towards the centre, strongest at the rim, fading over the
// half size. uRadial is the full bend per axis (design units); uEdgeBand / 0.35 = bendDepth.
float radialRatio(float d) {
  return clamp(1.0 - abs(d) / (min(uHalf.x, uHalf.y) * uEdgeBand / 0.35), 0.0, 1.0);
}
// d = shape(q): the caller has it already.
vec2 radialBend(vec2 q, float d) {
  vec2 c = q - vec2(uBodyX, 0.0);
  float k = pow(radialRatio(d), uBendCurve) * smoothstep(1.5 * uCssPx, -0.5 * uCssPx, d);
  return -c / max(length(c), 1e-4) * k * uRadial;
}
// Frost after the bend: every tap is bent on its own, and taps outside the glass are left
// out (the SVG filter saw nothing beyond the card), so the rim keeps its colour.
vec3 frostedRadial(vec2 q, float dq, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    vec2 t = q + r * vec2(cos(a), sin(a));
    // One shape per tap: it masks the tap and bends it.
    float dt = shape(t);
    float w = exp(-0.5 * r * r / (sigma * sigma)) * step(dt, 0.0);
    sum += backdrop(toUv(uCenter + t + radialBend(t, dt)), lod) * w;
    total += w;
  }
  return total > 1e-4 ? sum / total : backdrop(toUv(uCenter + q + radialBend(q, dq)), lod);
}
// How much of the frost this deep in the glass is read from the picture (0 = worked out here).
// Within four of the picture's texels of the rim it is worked out in full: it changes too fast
// there for a smaller picture. The picture fades in over the inner half of that band.
float frostDeep(float d) {
  if (uFrostPass.x < 1.5) return 0.0;
  float band = 4.0 * uFrostPass.y * uDevicePx;
  return 1.0 - smoothstep(-band, -0.5 * band, d);
}
vec3 frostPicture() {
  return texture(uFrostPic, gl_FragCoord.xy * uFrostPass.zw).rgb;
}

void main() {
  // The frost's own pass draws one texel for every uFrostPass.y pixels each way, and a little
  // past the rim, so that a pixel on the rim finds its neighbours in the picture.
  bool pre = uFrostPass.x > 0.5 && uFrostPass.x < 1.5;
  vec2 fc = pre ? gl_FragCoord.xy * uFrostPass.y : gl_FragCoord.xy;
  float frostReach = pre ? 1.0 + 2.0 * uFrostPass.y * uDevicePx : 1.0;
  vec2 px = vec2(fc.x, uSize.y - fc.y);
  vec2 local = px / uUnit - uCenter;
  float dist = shape(local);

  // Melted into other glass (COHESION), both canvases draw one body: each its own side of the line
  // where the two glasses are as near (side: how much nearer the nearest neighbour is here). What
  // the look depends on is shared across the bridge: a neighbour takes r / (1 + Σ r) of it, none
  // deep in this glass, half on that line, all of it deep in its own glass. Both canvases work out
  // the same values on the line, so it does not show. Without neighbours, each is this glass's own.
  float side = -1.0;
  float share = 1.0;
  float mine = dist;
  float nearTotal = 1.0;
  float nearT[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float nearD[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float scale = 1.0;
  float bevel = uBevel;
  float refract = uRefract;
  float blurShift = uBlurShift;
  float shadowAmount = uShadow;
  float shadowSoft = uShadowSoft;
  float shadowOffset = uShadowOffset;
  float ny = local.y / uHalf.y;
  float nx = (local.x - uBodyX) / uHalf.x;
  float ly = local.y;
  vec2 lightDir = uLightDir;
  vec3 lineColor = uBorder;
  float lineAlpha = step(1e-4, uBorderWidth) * uBorderAlpha;
  float lineWidth = uBorderWidth;
  vec3 mirrorShape = vec3(uMirror.z, uReach, uSoft);
  float glowNear = 0.0;
  float lightNear = 0.0;
  float ownLight = 1.0;
  if (uNearCount > 0.0) {
    mine = selfShape(local);
    float nearest = 1e9;
    float sumScale = 1.0;
    float sumBevel = uBevel;
    float sumRefract = uRefract;
    vec3 sumShadow = vec3(uShadow, uShadowSoft, uShadowOffset);
    vec3 sumPlace = vec3(ny, nx, ly);
    vec2 sumDir = uLightDir;
    vec3 sumLine = uBorder * lineAlpha;
    float sumAlpha = lineAlpha;
    float sumWidth = uBorderWidth * lineAlpha;
    vec3 sumMirror = mirrorShape;
    float apartAll = 0.0;
    float glowJoined = 0.0;
    float lightJoined = 0.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float d = nearBox(i, local);
      nearD[i] = d;
      nearest = min(nearest, d);
      // How far this point has gone over to the neighbour: 0 to 1 across the bridge's softness.
      float t = clamp(0.5 + (mine - d) / max(uNearShape[i].z, 1e-3), 0.0, 1.0);
      nearT[i] = t;
      float r = t / max(1.0 - t, 1e-4);
      nearTotal += r;
      vec4 n = uNear[i];
      sumScale += r * uNearShade[i].w;
      sumBevel += r * uNearShape[i].w;
      sumRefract += r * uNearLook[i].x;
      sumShadow += r * uNearShade[i].xyz;
      sumPlace += r * vec3((local.y - n.y) / n.w, (local.x - n.x) / n.z, local.y - n.y);
      sumDir += r * vec2(cos(uNearLook[i].w), sin(uNearLook[i].w));
      float a = uNearLine[i].w;
      sumLine += r * a * uNearLine[i].rgb;
      sumAlpha += r * a;
      sumWidth += r * a * uNearLook[i].z;
      sumMirror += r * uNearMirror[i].xyz;
      // The light of a press on either glass: shared like the rest while they are apart, and all of
      // it everywhere once they are joined, so it runs on through the whole body.
      // ...fading as it goes deeper into this glass from the line between them, as a reflection would.
      float join = uNearPair[i].y * exp(-max(d - mine, 0.0) / max(uHalf.y * uNearFade, 0.5));
      float apart = r * (1.0 - join);
      apartAll += apart;
      vec2 gd = (local - uNearGlow[i].xy) / max(uNearGlow[i].z, 1.0);
      float glow = uNearGlow[i].w * exp(-dot(gd, gd));
      float light = uNearLight[i].w * max(1.0 - length(local - uNearLight[i].xy) / max(uNearLight[i].z, 1e-3), 0.0);
      glowNear += apart * glow;
      lightNear += apart * light;
      glowJoined += join * glow;
      lightJoined += join * light;
    }
    side = mine - nearest;
    share = clamp(0.5 - side / (4.0 * uDevicePx), 0.0, 1.0);
    // Lengths built into the look (in design units) follow the shared design unit.
    scale = sumScale / nearTotal;
    bevel = sumBevel / nearTotal;
    refract = sumRefract / nearTotal;
    blurShift = uBlurShift + log2(max(scale, 1e-3));
    shadowAmount = sumShadow.x / nearTotal;
    shadowSoft = sumShadow.y / nearTotal;
    shadowOffset = sumShadow.z / nearTotal;
    ny = sumPlace.x / nearTotal;
    nx = sumPlace.y / nearTotal;
    ly = sumPlace.z / nearTotal;
    if (dot(sumDir, sumDir) > 1e-6) lightDir = normalize(sumDir);
    lineAlpha = sumAlpha / nearTotal;
    if (sumAlpha > 1e-4) {
      lineColor = sumLine / sumAlpha;
      lineWidth = sumWidth / sumAlpha;
    }
    mirrorShape = sumMirror / nearTotal;
    glowNear = glowNear / nearTotal + glowJoined;
    lightNear = lightNear / nearTotal + lightJoined;
    ownLight = 1.0 - apartAll / nearTotal;
  }

  // Drop shadow: tight + ambient, kept near the glass, faded before the canvas edge.
  float vFade = smoothstep(-0.1, 0.9, ny) * 0.92 + 0.08;
  // (uShadowFlush: the shadow is whole from the edge on, with no lighter band between it and the glass.)
  float outside = mix(smoothstep(-4.0 * scale, 14.0 * scale, dist), 1.0, uShadowFlush);
  float near = 1.0 - smoothstep(-6.0 * scale, shadowSoft, caster(local - vec2(0.0, shadowOffset)));
  float far = 1.0 - smoothstep(-10.0 * scale, shadowSoft * 1.5, caster(local - vec2(0.0, shadowOffset * 1.6)));
  float border = min(min(px.x, px.y), min(uSize.x - px.x, uSize.y - px.y));
  float sh = clamp((near + far) * shadowAmount * vFade * outside, 0.0, 0.85) * smoothstep(0.0, 14.0, border);
  vec4 outsideCol = vec4(0.0, 0.0, 0.0, 1.0 - dim(1.0 - sh));

  // Glow (see below): its strength here. It stays inside the glass unless a halo is asked for
  // (uGlowHalo: 1 = around the body, 2 = around the blob; and how much).
  float glowAt = 0.0;
  if (uGlow.w > 0.0) {
    vec2 gd = (local - uGlow.xy) / max(uGlow.z, 1.0);
    glowAt = uGlow.w * exp(-dot(gd, gd));
    if (uGlowHalo.x > 0.5) {
      // Past that edge it brightens the page the same way: the page's own colour at its
      // brightest, laid over just thick enough to lift the surface colour to L^(1 / (1 + halo)).
      float edgeDist = uGlowHalo.x > 1.5 ? roundRect(local - uBlob.xy, uBlob.zw, uBlobShape.x) : bodyRect(local - vec2(uBodyX, 0.0), uCorners);
      float halo = glowAt * uGlowHalo.y * exp(-max(edgeDist, 0.0) / 28.0) * smoothstep(0.0, 14.0, border);
      float pageL = max(dot(uSurface, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
      float pageMax = max(max(uSurface.r, uSurface.g), uSurface.b);
      float cover = clamp((pow(pageL, 1.0 / (1.0 + halo)) / pageL - 1.0) * pageMax / max(1.0 - pageMax, 1e-3), 0.0, 1.0);
      outsideCol = vec4(uSurface / max(pageMax, 1e-3) * cover, cover + outsideCol.a * (1.0 - cover));
    }
  }

  // Outside the glass the shadow (and the halo) is the whole pixel: about half of every canvas
  // stops here, before the bevel, the bend and the light are worked out.
  float aa = max(fwidth(dist), 1e-4);
  float mask = 1.0 - smoothstep(-aa, aa, dist);
  // Past the line, the neighbour's own canvas draws the body: here only this glass's share of the
  // shadow the two cast together. Along the line the two canvases cross-fade over a few px: the
  // one beneath draws its glass a little past the line, and the one above fades in over it, so
  // what little the two pictures differ by (each blurs its own picture of the page) does not show
  // as a line. cover: how much of the glass this canvas draws here.
  float cover = 1.0;
  if (uNearCount > 0.0) {
    outsideCol *= share;
    float fade = 4.0 * uCssPx;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float s = mine - nearD[i];
      if (uNearPair[i].x > 0.5) cover *= step(s, fade + 2.0 * uDevicePx);
      else cover *= smoothstep(fade, -fade, s);
    }
    if (cover <= 0.0 && !pre) {
      outColor = outsideCol * (1.0 - mask);
      return;
    }
  }
  if (mask <= 0.0 && !pre) {
    outColor = outsideCol;
    return;
  }

  // The lighting belongs to the body. A melted blob takes none of it (no reflection, inner
  // shading, rim light or caustic): its face stays flat, and the light fades out where it begins.
  float lit = 1.0;
  if (uBlobShape.y > 0.0) lit = 1.0 - smoothstep(-2.0, 8.0, bodyRect(local - vec2(uBodyX, 0.0), uCorners));
  // A blob with a glass of its own: its tint, frost and bend take over where the light leaves.
  float own = (1.0 - lit) * uBlobLine.z;
  float frostCover = mix(uFrost, uBlobMat.x, own);
  float frostBlur = mix(uFrostBlur, uBlobMat.y, own);
  float bendCurve = mix(uBendCurve, uBlobMat.z, own);
  float edgeBand = mix(uEdgeBand, uBlobMat.w, own);

  // Surface normal from the bevel height field.
  float e = 1.25 * scale;
  float h = height(local, bevel);
  vec2 grad = vec2(height(local + vec2(e, 0.0), bevel) - h, height(local + vec2(0.0, e), bevel) - h) / e;
  vec3 normal = normalize(vec3(-grad * 42.0 * scale, 1.0));
  float depth = clamp(1.0 - h, 0.0, 1.0);
  float edge = 1.0 - smoothstep(0.0, bevel * edgeBand, -dist);
  vec2 dir = normalize(vec2(shape(local + vec2(e, 0.0)) - dist, shape(local + vec2(0.0, e)) - dist) + 1e-6);

  vec3 glass;
  if (uTextured > 0.5 && uBezel.x > 0.0) {
    // Bezel bend (Glisse's optics, MIT). uBezel: the bevel's width, the pull at the very edge
    // (design units), the zoom, and how far apart the colours are read along the pull.
    // The way in from the rim turns smoothly round each corner: that of a shape whose corners
    // are at least as round as the bevel is wide (the field; see uFieldRadius).
    float fd = field(local);
    vec2 way = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
    float x = clamp(-dist / uBezel.x, 0.0, 1.0);
    float pull = uBezel.y * (1.0 - sqrt((2.0 - x) * x));
    vec2 middle = uCenter + vec2(uBodyX, 0.0);
    vec2 base = middle + (local - vec2(uBodyX, 0.0)) / uBezel.z - way * pull;
    vec2 spread = way * pull * uBezel.w;
    // (Read apart by under a fifth of a device px, the colours are one reading.)
    bool split = dot(spread, spread) * uUnit * uUnit >= 0.04;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted: each colour gathers its own patch, where the weight of its readings lies.
      // (Deep in large glass it is read from the frost's own picture, as on every other bend.)
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) {
        vec3 here = split
          ? vec3(frosted(base + spread * 0.7778, frostBlur).r, frosted(base, frostBlur).g, frosted(base - spread * 0.7778, frostBlur).b)
          : frosted(base, frostBlur);
        frost = mix(here, frost, deep);
      }
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = frost;
    } else if (split) {
      // Seven readings along the bend: red weighted to the far end, blue to the near, green
      // between, each as soft as the readings are apart, so the colours run into each other.
      float wide = max(log2(max(length(spread) * uUnit / 3.0, 1.0)), 0.0);
      vec3 a = backdrop(toUv(base + spread), wide);
      vec3 b = backdrop(toUv(base + spread * 0.6667), wide);
      vec3 c = backdrop(toUv(base + spread * 0.3333), wide);
      vec3 d = backdrop(toUv(base), wide);
      vec3 f = backdrop(toUv(base - spread * 0.3333), wide);
      vec3 g = backdrop(toUv(base - spread * 0.6667), wide);
      vec3 k = backdrop(toUv(base - spread), wide);
      glass = vec3(
        (a.r + b.r * 0.6667 + c.r * 0.3333) * 0.5,
        (b.g * 0.3333 + c.g * 0.6667 + d.g + f.g * 0.6667 + g.g * 0.3333) / 3.0,
        (f.b * 0.3333 + g.b * 0.6667 + k.b) * 0.5);
    } else {
      glass = backdrop(toUv(base), 0.0);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5 && (uRadial.x > 0.0 || uRadial.y > 0.0)) {
    // Radial bend, then frost: the old SVG card's rim.
    float ratio = radialRatio(dist);
    float sharpLod = max(uBlurShift, 0.0);
    if (uFrostBlur > 0.0 && dist < frostReach) {
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frostedRadial(local, dist, uFrostBlur * mix(1.0, uFrostEdge, pow(ratio, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod), frost, uFrostMix) : frost;
    } else {
      glass = bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5) {
    // Refraction: magnify the middle, bend inwards at the rim, split colours slightly.
    // A lens with square corners (uBand > 0) bends deeper than its corner radius. The
    // bend then follows a shape whose corners are at least that round: on the real
    // shape its direction would break along the diagonals. Mask and light keep the real shape.
    float bendEdge = edge;
    vec2 bendDir = dir;
    if (uBand > 0.0) {
      float fd = field(local);
      bendDir = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
      bendEdge = 1.0 - smoothstep(0.0, uBand, -fd);
    }
    vec2 magnified = local / (uMag * h + 1.0);
    vec2 bend = -bendDir * refract * pow(bendEdge, bendCurve);
    float split = uDisp * 0.35 * (1.0 - own);
    float lod = max(mix(uBlurCenter, uBlurEdge, pow(bendEdge, 1.3)) + blurShift, 0.0);
    vec2 at = uCenter + magnified;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted (inside the glass only: outside, nothing of it shows). The frost hides the
      // colour split, so one bent point is enough; uFrostMix lets the sharp bend show through.
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frosted(at + bend, frostBlur * mix(1.0, uFrostEdge, pow(bendEdge, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(at, bend, split, lod), frost, uFrostMix) : frost;
    } else {
      glass = bent(at, bend, split, lod);
    }
    // Vibrancy: what shows through, more (or less) saturated; a blob's own glass has its own.
    float vivid = mix(uSaturation, uBlobLook.w, own);
    if (vivid != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, vivid), 0.0);
  } else {
    // Tinted glass: its own colour in the middle, thinning towards the rim.
    glass = mix(uSurface, uColor, 1.0 - edge * uEdgeClear);
  }

  // (The frost's own pass ends here: where there is no frost, its picture is empty.)
  if (pre) {
    outColor = vec4(0.0);
    return;
  }

  // Top reflection.
  float top = ((1.0 - smoothstep(-0.05, 0.75, ny)) * (1.0 - nx * 0.12) * uTopRefl * 0.6 + uTopBase) * lit;
  vec3 topDim = dim(1.0 - vec3(1.0, 1.0, 0.72) * top);
  glass *= topDim;
  vec3 seenThrough = glass;

  // Frosted resting state: a still lens is the flat highlight colour.
  glass = mix(glass, mix(uColor, uBlobLook.rgb, own), frostCover * step(0.5, uTextured));
  // Melted into a neighbour (COHESION), the glass turns into that one's tint or colour across the
  // bridge. Clear glass beside tinted turns all the way by the line, for the tinted side cannot
  // draw what lies behind: that one keeps its own look, and the clear side meets it there.
  float mirrorShare = 1.0;
  if (uNearCount > 0.0) {
    vec3 sumLook = glass;
    float sumW = 1.0;
    float sumMirrors = 1.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      bool clearNear = uNearLook[i].y > 0.5;
      float t = clearNear == (uTextured > 0.5) ? nearT[i] : (clearNear ? 0.0 : min(1.0, 2.0 * nearT[i]));
      float w = t / max(1.0 - t, 1e-4);
      vec3 look = clearNear ? mix(seenThrough, uNearTint[i].rgb, uNearTint[i].a) : mix(uSurface, uNearTint[i].rgb, 1.0 - edge * uEdgeClear) * topDim;
      sumLook += w * look;
      sumW += w;
      sumMirrors += w * uNearMirror[i].w;
    }
    glass = sumLook / sumW;
    // What it mirrors is shared the same way: towards tinted glass, which mirrors nothing, it fades
    // out. Each canvas mirrors its own picture of the surroundings, so the mirror fades out across
    // the bridge too, to nothing on the line: the middle of one body mirrors nothing anyway.
    mirrorShare = sumMirrors / sumW;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      mirrorShare *= 1.0 - 4.0 * nearT[i] * (1.0 - nearT[i]);
    }
  }

  // Inner shading: just inside the rim, a wide band on the left, a deep ring.
  float up = clamp(-dir.y, 0.0, 1.0);
  float right = clamp(dir.x, 0.0, 1.0);
  float left = clamp(-dir.x, 0.0, 1.0);
  float down = clamp(dir.y, 0.0, 1.0);
  float inner = uInner * lit;
  float innerBand = smoothstep(bevel * -0.19, bevel * -0.024, dist);
  glass *= dim(1.0 - innerBand * (up + left * 0.6 + right * 0.3 + down * 0.15) * inner * 2.2);
  float deepBand = smoothstep(bevel * -0.73, bevel * -0.13, dist);
  glass *= dim(1.0 - deepBand * left * inner * 2.0);
  float hx = (dist + bevel * 0.45) / (bevel * 0.26);
  float ring = exp(-hx * hx);
  glass *= dim(1.0 - ring * (right * 0.9 + up * 0.5 + left * 0.4 + down * 0.3) * inner * 1.5);

  // Rim light + fresnel; leans a little towards the cursor when there is one.
  float fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 6.0);
  float rimW = max(uDevicePx * 1.1, scale) * uRimWidth;
  float rimLine = 1.0 - smoothstep(0.0, rimW * 1.6, abs(dist + rimW * 1.8));
  float fall = exp(-(ly / (30.0 * scale)) * (ly / (30.0 * scale)));
  float studio = right * right * fall * 0.9 + down * down * 0.2 + left * left * 0.55;
  float lightCos = dot(dir, lightDir);
  float facing = clamp(lightCos, 0.0, 1.0);
  float away = clamp(-lightCos, 0.0, 1.0);
  float aimed = facing * facing * 0.9 + away * away * 0.55;
  float lean = uLightMix * 0.4;
  float rimDir = mix(studio, aimed, lean);
  float front = mix(right, facing, lean);
  float back = mix(left, away, lean);
  // What this point of the glass mirrors. The bevel is a curved mirror: its very edge looks far
  // out, the way the rim faces there, and the look shortens with depth, down to nothing at the
  // band's inner end (uMirror.z). So a neighbour's picture is squeezed into the rim, deepest
  // where it is nearest and thinner as the rim turns away from it: a crescent on a round glass,
  // on a pill a band that tapers round the ends. Each point gathers a soft patch of the
  // surroundings (uSoft wide) at three places along its look, so the picture has no hard edge.
  // What the glass lies on is gathered the same way on the rim's inner side, as far in as the
  // look goes out (no further than the glass's shorter half): the mirror shows what differs from
  // that, so a picture the glass lies on is not taken for a neighbour. It counts once it differs
  // from the page's surface by more than a neighbour's colour can reach in through those soft
  // patches (uUnder: from where, and where in full): on a plain page it is the surface itself.
  float into = clamp(-dist / mirrorShape.x, 0.0, 1.0);
  float look = mirrorShape.y * (1.0 - into);
  vec2 rimAt = uCenter + local - dir * dist;
  vec2 across = vec2(-dir.y, dir.x) * mirrorShape.z * 0.7;
  bool mirrors = uMirror.x + uMirror.y > 0.0 && into < 1.0;
  float inside = min(uHalf.x, uHalf.y);
  vec3 seen = vec3(0.0);
  vec3 under = mirrors ? vec3(0.0) : uSurface;
  for (int i = 0; i < 3; i++) {
    float ahead = look * (0.4 + 0.3 * float(i));
    vec2 at = rimAt + dir * ahead;
    seen += (around(at, mirrorShape.z) * 0.4 + around(at + across, mirrorShape.z) * 0.3 + around(at - across, mirrorShape.z) * 0.3) * uSeen[i];
    if (mirrors) {
      vec2 below = rimAt - dir * min(ahead, inside);
      under += (around(below, mirrorShape.z) * 0.4 + around(below + across, mirrorShape.z) * 0.3 + around(below - across, mirrorShape.z) * 0.3) * uSeen[i];
    }
  }
  vec3 lies = abs(under - uSurface);
  under = mix(uSurface, under, smoothstep(uUnder.x, uUnder.y, max(max(lies.r, lies.g), lies.b)));
  // The light is white where it lands; the far side and the bottom are lit by what bounces back
  // from the surroundings, and take their colour (white from anything dark or grey).
  float seenMax = max(max(seen.r, seen.g), seen.b);
  vec3 bounce = mix(vec3(1.0), seen / max(seenMax, 1e-3), smoothstep(0.08, 0.5, seenMax) * uBounce.y);
  vec3 rimCol = mix(vec3(1.0), bounce, down * 0.6);
  rimCol = mix(rimCol, bounce * uBounce.x, back * 0.85);
  glass += rimCol * (rimLine * rimDir * uRim + fresnel * front * uFresnel * step(0.001, uRim)) * lit;

  // Reflection: the rim mirrors what differs from what the glass lies on (the page's surface, or
  // the picture under it). A neighbour of another colour shows on the rim that faces it; a darker
  // one dims it a little. What lies under the glass itself shows through it and is mirrored
  // nowhere: the tint covers the glass to its edge.
  // (uMirror: on the line, in the band inside it, that band's depth, the dimming. uSeen.w: the gain.)
  // much: how far what is seen differs from what is under; hue: that difference at full strength.
  vec3 differs = (seen - under) * uSeen.w;
  float much = max(max(abs(differs.r), abs(differs.g)), abs(differs.b));
  vec3 hue = differs / max(much, 1e-4);
  much = min(much, 1.0);
  // On the rim it is the rim light's own line, no thicker; the band begins inside that line.
  float band = pow(1.0 - into, uFall) * uMirror.y * smoothstep(0.0, rimW * 1.8, -dist);
  float mirror = min(lit * max(rimLine * uMirror.x, band), 1.0) * much * mirrorShare;
  // What it lacks of the colour under the glass is taken out of the glass; then the glass is
  // lifted towards the neighbour's colour: dark glass mirrors it on any page.
  glass *= 1.0 - max(-hue, 0.0) * mirror * uMirror.w;
  glass += max(clamp(under + hue, 0.0, 1.0) - glass, 0.0) * mirror;

  // Glow: light let in at one point, fading smoothly with distance. It brightens whatever glass
  // is near, evenly from the middle to the rim, a melted blob included (the halo is above),
  // unless the light is kept to the body (uGlowBlob: how much of it the blob takes).
  // Melted, the light of a press on a neighbour runs on into this side of the bridge.
  float glassL = max(dot(glass, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
  float glowHere = glowAt * mix(uGlowBlob, 1.0, lit);
  if (uNearCount > 0.0) glowHere = glowHere * ownLight + glowNear;
  glass *= pow(glassL, 1.0 / (1.0 + glowHere)) / glassL;

  // Pointer light (LIGHT): white laid over the glass, strongest where the press landed and falling
  // off evenly to nothing at its radius. (uLight: its centre, its radius, how white.)
  float white = uLight.w > 0.0 ? uLight.w * max(1.0 - length(local - uLight.xy) / max(uLight.z, 1e-3), 0.0) : 0.0;
  if (uNearCount > 0.0) white = white * ownLight + lightNear;
  if (white > 0.0) glass = mix(glass, vec3(1.0), min(white, 1.0));

  // Caustic: warm light gathering inside the bottom edge.
  glass += vec3(1.0, 0.92, 0.86) * smoothstep(0.72, 0.98, depth) * down * uCaustic * lit;

  // Bordered body (outline buttons): a flat line just inside the edge.
  glass = mix(glass, lineColor, smoothstep(-lineWidth - aa, -lineWidth + aa, dist) * lineAlpha);
  // An outline on the very edge, over that line: what is left of the line shows just inside it.
  if (uOutlineWidth > 0.0) glass = mix(glass, uOutline.rgb, smoothstep(-uOutlineWidth - aa, -uOutlineWidth + aa, dist) * uOutline.a);
  // The light on a bezel's rim (Glisse's, as iOS draws it): a line brightest at the very edge
  // and gone 1.22px in, slightly bowed. A light from the upper left lights the left side and the
  // top, its echo the right side and the bottom; it fades out over the corners between and is a
  // little wider on the two it faces.
  if (uBezelShine > 0.0) {
    float toLight = abs(dir.x + dir.y);
    float along = max(-dist, 0.0) / (1.22 * uCssPx * sqrt(max(1.0, toLight)));
    if (along < 1.0) glass = mix(glass, vec3(1.0), uBezelShine * pow(min(1.0, toLight), 1.5) * (1.0 - pow(along, 1.5)));
  }
  // ...and the line of a blob with its own glass, in its own shade.
  glass = mix(glass, vec3(uBlobLine.w), smoothstep(-uBlobLine.x - aa, -uBlobLine.x + aa, dist) * uBlobLine.y * own);
  vec4 col = mix(outsideCol, vec4(clamp(glass, 0.0, 1.0), 1.0), mask * cover);
  // Front layer (selected labels) sits on the frosted pill and fades as the lens clears.
  vec4 fg = texture(uFront, gl_FragCoord.xy / uSize) * mask * cover * uFrost * step(0.5, uTextured);
  outColor = fg + col * (1.0 - fg.a);
}
`;
function _w() {
  const a = document.createElement("canvas"), n = a.getContext("webgl2", { alpha: !0, premultipliedAlpha: !0, antialias: !1 });
  if (!n) return null;
  const l = (M, A) => {
    const J = n.createShader(M);
    return J ? (n.shaderSource(J, A), n.compileShader(J), J) : null;
  }, s = l(n.VERTEX_SHADER, Rw), u = l(n.FRAGMENT_SHADER, Cw), f = n.createProgram();
  if (!s || !u || !f) return null;
  if (n.attachShader(f, s), n.attachShader(f, u), n.linkProgram(f), !n.getProgramParameter(f, n.LINK_STATUS)) {
    for (const M of [s, u]) n.getShaderParameter(M, n.COMPILE_STATUS) || console.warn("[liquid-glass] shader failed to compile", n.getShaderInfoLog(M));
    return null;
  }
  n.useProgram(f), n.bindBuffer(n.ARRAY_BUFFER, n.createBuffer()), n.bufferData(n.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), n.STATIC_DRAW);
  const d = n.getAttribLocation(f, "a");
  n.enableVertexAttribArray(d), n.vertexAttribPointer(d, 2, n.FLOAT, !1, 0, 0);
  const h = () => {
    const M = document.createElement("canvas");
    return { canvas: M, ctx: M.getContext("2d") };
  }, m = (M) => {
    n.texParameteri(n.TEXTURE_2D, n.TEXTURE_WRAP_S, n.CLAMP_TO_EDGE), n.texParameteri(n.TEXTURE_2D, n.TEXTURE_WRAP_T, n.CLAMP_TO_EDGE), n.texParameteri(n.TEXTURE_2D, n.TEXTURE_MAG_FILTER, n.LINEAR), n.texParameteri(n.TEXTURE_2D, n.TEXTURE_MIN_FILTER, M ? n.LINEAR_MIPMAP_LINEAR : n.LINEAR);
  }, g = (M) => {
    const A = n.createTexture();
    return n.bindTexture(n.TEXTURE_2D, A), n.texImage2D(n.TEXTURE_2D, 0, n.RGBA, 1, 1, 0, n.RGBA, n.UNSIGNED_BYTE, new Uint8Array(4)), m(M), M && n.generateMipmap(n.TEXTURE_2D), A;
  }, y = h(), p = (M, A, J, ee) => {
    const N = A.width, te = A.height;
    if (!M.tex || M.w !== N || M.h !== te ? (M.tex && n.deleteTexture(M.tex), M.tex = n.createTexture(), n.bindTexture(n.TEXTURE_2D, M.tex), m(J), n.texStorage2D(n.TEXTURE_2D, J ? Math.floor(Math.log2(Math.max(N, te))) + 1 : 1, n.RGBA8, N, te), M.w = N, M.h = te, ee = null) : n.bindTexture(n.TEXTURE_2D, M.tex), ee && y.ctx) {
      const le = Math.min(N, Math.max(y.canvas.width, ee.w)), ye = Math.min(te, Math.max(y.canvas.height, ee.h));
      (y.canvas.width !== le || y.canvas.height !== ye) && (y.canvas.width = le, y.canvas.height = ye), ee = { x: Math.min(ee.x, N - le), y: Math.min(ee.y, te - ye), w: le, h: ye };
      const Me = y.ctx;
      Me.globalCompositeOperation = "copy", Me.imageSmoothingEnabled = !1, Me.drawImage(A, ee.x, ee.y, ee.w, ee.h, 0, 0, ee.w, ee.h), n.texSubImage2D(n.TEXTURE_2D, 0, ee.x, te - ee.y - ee.h, n.RGBA, n.UNSIGNED_BYTE, y.canvas);
    } else
      ee = null, n.texSubImage2D(n.TEXTURE_2D, 0, 0, 0, n.RGBA, n.UNSIGNED_BYTE, A);
    return J && n.generateMipmap(n.TEXTURE_2D), ee ?? null;
  }, b = h(), E = h();
  if (!b.ctx || !E.ctx) return null;
  const S = 12, T = /* @__PURE__ */ new Map();
  let w = 0;
  const R = (M, A) => {
    const J = h();
    return J.canvas.width = M, J.canvas.height = A, J;
  }, C = (M, A, J, ee) => {
    const N = `${M}x${A}|${J}x${ee}`;
    let te = T.get(N);
    if (!te) {
      if (T.size >= S) {
        let le = "", ye = 1 / 0;
        for (const [Te, Re] of T) Re.used < ye && ([le, ye] = [Te, Re.used]);
        const Me = T.get(le);
        for (const Te of Me ? [Me.back, Me.front] : []) Te && (Te.canvas.width = Te.canvas.height = 0);
        T.delete(le);
      }
      T.set(N, te = { back: R(M, A), front: null, used: 0 });
    }
    return J && !te.front && (te.front = R(J, ee)), te.used = ++w, te;
  }, O = { most: 2 }, _ = (M, A) => {
    var N, te;
    const J = M.refraction;
    if (!J || (N = M.blob) != null && N.material || Be(J.blurMix ?? 1) < 1) return 0;
    const ee = Math.max(0, J.blur ?? 0) * Math.min(1, Math.max(0.05, ((te = M.tune) == null ? void 0 : te.frostEdge) ?? 1)) * A;
    return ee > 0 ? Be(Math.floor(Math.log2(ee * 0.8) - 0.5), 0, O.most) : 0;
  }, B = /* @__PURE__ */ new Map(), G = h();
  if (!G.ctx) return null;
  const P = [], H = /* @__PURE__ */ new Map(), me = 0.5, Ee = 400, K = 2e3;
  let X = !1, Y = !1;
  const U = { back: g(!0), front: g(!1) };
  n.activeTexture(n.TEXTURE3), n.bindTexture(n.TEXTURE_2D, U.front), n.activeTexture(n.TEXTURE0);
  const ae = 120;
  n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL, !0), n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !0), n.uniform1i(n.getUniformLocation(f, "uBack"), 0), n.uniform1i(n.getUniformLocation(f, "uFront"), 1), n.uniform1i(n.getUniformLocation(f, "uAround"), 2);
  const L = { area: 15e4, sigma: 5, texel: 2.5, most: 3 };
  n.uniform1i(n.getUniformLocation(f, "uFrostPic"), 3);
  const I = n.getUniformLocation(f, "uFrostPass");
  let q = 0;
  const se = { tex: null, fbo: null, w: 0, h: 0, broken: !1 }, ue = (M, A) => {
    if (se.broken) return !1;
    if (se.tex && se.w >= M && se.h >= A) return !0;
    const J = Math.max(se.w, M), ee = Math.max(se.h, A);
    return se.tex && n.deleteTexture(se.tex), se.tex = n.createTexture(), n.activeTexture(n.TEXTURE3), n.bindTexture(n.TEXTURE_2D, se.tex), m(!1), n.texStorage2D(n.TEXTURE_2D, 1, n.RGBA8, J, ee), se.fbo ?? (se.fbo = n.createFramebuffer()), n.bindFramebuffer(n.FRAMEBUFFER, se.fbo), n.framebufferTexture2D(n.FRAMEBUFFER, n.COLOR_ATTACHMENT0, n.TEXTURE_2D, se.tex, 0), se.broken = n.checkFramebufferStatus(n.FRAMEBUFFER) !== n.FRAMEBUFFER_COMPLETE, n.bindFramebuffer(n.FRAMEBUFFER, null), se.w = J, se.h = ee, !se.broken;
  }, Ge = /* @__PURE__ */ new Map(), Z = (M) => (Ge.has(M) || Ge.set(M, n.getUniformLocation(f, M)), Ge.get(M) ?? null), Ae = [], z = [], W = [], k = (M, A, J, ee, N) => {
    z.push(M), W.push(J === void 0 ? 1 : ee === void 0 ? 2 : N === void 0 ? 3 : 4), Ae.push(A, J ?? 0, ee ?? 0, N ?? 0);
  }, we = /* @__PURE__ */ new Map(), ve = () => {
    for (let M = 0; M < z.length; M++) {
      const A = M * 4, J = Ae[A], ee = Ae[A + 1], N = Ae[A + 2], te = Ae[A + 3];
      let le = we.get(z[M]);
      if (le && le[0] === J && le[1] === ee && le[2] === N && le[3] === te) continue;
      le ? [le[0], le[1], le[2], le[3]] = [J, ee, N, te] : we.set(z[M], le = [J, ee, N, te]);
      const ye = Z(z[M]);
      W[M] === 1 ? n.uniform1f(ye, J) : W[M] === 2 ? n.uniform2f(ye, J, ee) : W[M] === 3 ? n.uniform3f(ye, J, ee, N) : n.uniform4f(ye, J, ee, N, te);
    }
  }, _e = /* @__PURE__ */ new WeakMap(), Oe = /* @__PURE__ */ new Set(), he = window.matchMedia("(prefers-reduced-motion: reduce)");
  let Ce = !1;
  const Ze = document.createElement("canvas");
  Ze.width = Ze.height = 1;
  const ce = Ze.getContext("2d", { willReadFrequently: !0 }), _t = /^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|black|white|transparent)$/i, Et = /* @__PURE__ */ new Map(), At = (M) => {
    if (!ce) return [1, 1, 1, 1];
    const A = _t.test(M) && !/currentcolor/i.test(M), J = A ? Et.get(M) : void 0;
    if (J) return [J[0], J[1], J[2], J[3]];
    const ee = document.createElement("span");
    ee.style.color = M, document.body.appendChild(ee);
    const N = getComputedStyle(ee).color;
    ee.remove(), ce.clearRect(0, 0, 1, 1), ce.fillStyle = N, ce.fillRect(0, 0, 1, 1);
    const [te, le, ye, Me] = ce.getImageData(0, 0, 1, 1).data;
    return A && (Et.size > 400 && Et.clear(), Et.set(M, [te / 255, le / 255, ye / 255, Me / 255])), [te / 255, le / 255, ye / 255, Me / 255];
  }, je = { x: 0, y: 0, active: !1, moved: !1, mix: 0 }, et = { x: 0, y: 0, over: null, id: -1 }, dt = /* @__PURE__ */ new Map();
  let fe = !1;
  const He = (M) => M.canvas.parentElement, Le = (M) => !!M.blob && Math.abs(et.x - (M.sx - M.bodyX + M.blob.x)) <= M.blob.hx && Math.abs(et.y - (M.sy + M.blob.y)) <= M.blob.hy, qe = (M, A) => {
    if ((Math.abs(et.x - A.sx) > A.hx || Math.abs(et.y - A.sy) > A.hy) && !Le(A)) return !1;
    if (A.free) return !0;
    const J = He(M);
    return !!J && et.over instanceof Node && J.contains(et.over) && !J.matches(':disabled, [data-disabled], [aria-disabled="true"]');
  }, tt = (M) => {
    const A = He(M);
    for (const [J, ee] of dt) {
      const N = He(J);
      if (J !== M && !ee.free && J.visible && A && N && N !== A && A.contains(N) && qe(J, ee)) return !1;
    }
    return !0;
  }, it = (M, A, J) => {
    const ee = dt.get(M);
    if (!ee) return !1;
    const N = ee.press || ee.key, te = N ? Oi.press : 0;
    if (J) {
      const le = ee.glow.x !== te;
      return ee.glow.x = te, ee.glow.v = 0, le;
    }
    return ha(ee.glow, te, N ? { omega: 2 * Math.PI / Math.max(Oi.rise, 0.01), zeta: Be(1 - Oi.riseBounce, 0.05, 1) } : { omega: 2 * Math.PI / Math.max(Oi.fade, 0.01), zeta: 1 }, A);
  }, ht = ":is([role=option],[role=menuitem],[data-glass-item],[data-glass-pick])", gt = /* @__PURE__ */ new Map(), mt = (M, A = !1) => {
    if (A) return { ...mt(M), ...Sw };
    if (M <= 0) return no;
    if (M >= 1) return fh;
    const J = { ...no };
    for (const ee of Object.keys(J)) J[ee] = Rn(no[ee], fh[ee], M);
    return J;
  }, zt = (M, A, J, ee, N, te = !1, le = !1) => {
    const ye = He(M);
    if (!ye) return null;
    let Me = gt.get(M);
    Me || gt.set(M, Me = { glow: { x: 0, v: 0 }, spread: { x: 0, v: 0 }, x: 0, y: 0, hold: 0, level: 0, small: 0, height: 0, by: -1, key: !1, choice: !1, halo: !1, brief: !1 });
    const Te = ye.getBoundingClientRect();
    Me.glow.x < 0.08 && (Me.spread.x = Me.spread.v = 0), Me.x = A === void 0 ? 0 : Be(A - (Te.left + Te.width / 2), -Te.width / 2, Te.width / 2), Me.y = J === void 0 ? 0 : Be(J - (Te.top + Te.height / 2), -Te.height / 2, Te.height / 2), Me.choice = !!ee, Me.halo = te, Me.brief = le, Me.height = (ee ?? N ?? ye).offsetHeight, Me.small = ee ? 0 : 1 - Bi(2, 2.4, (N ?? ye).offsetWidth / Math.max(Me.height, 1));
    const Re = mt(Me.small, Me.brief);
    return Me.level = Math.min(Math.max(Me.glow.x, 0) + (ee ? Re.select : 1), Re.stack), Me.hold = Re.hold, ut(), Me;
  }, qt = (M, A, J) => {
    const ee = gt.get(M);
    if (!ee) return !1;
    if (J) {
      const Te = ee.glow.x !== 0;
      return ee.glow.x = ee.glow.v = ee.spread.x = ee.spread.v = ee.hold = 0, Te;
    }
    const N = ee.by !== -1 || ee.key || ee.hold > 0, te = ee.hold > 0;
    ee.hold = Math.max(0, ee.hold - A);
    const le = mt(ee.small, ee.brief), ye = ha(ee.glow, N ? ee.level : 0, { omega: N ? le.riseSpeed : le.fadeSpeed, zeta: 1 }, A), Me = ha(ee.spread, N || ee.glow.x > 4e-3 ? 1 : 0, { omega: le.spreadSpeed, zeta: 1 }, A);
    return te || ye || Me && ee.glow.x > 4e-3;
  }, mn = (M) => {
    const A = gt.get(M);
    if (!A || A.glow.x <= 4e-3) return;
    const J = mt(A.small, A.brief), ee = Math.max(0.5, M.grow ?? 1), N = Be(A.spread.x), te = A.choice ? J.selectReach + J.selectSpread * N : J.reach + J.spread * N;
    return { x: A.x / ee, y: A.y / ee, r: A.height * te, amount: Math.max(0, A.glow.x) * J.amount, blob: 1, halo: A.halo ? { around: "body", amount: J.halo } : void 0 };
  }, Zt = /* @__PURE__ */ new Map(), Gt = (M) => {
    let A = Zt.get(M);
    return A || Zt.set(M, A = { x: { x: 0, v: 0 }, y: { x: 0, v: 0 }, by: null, driftX: 0, driftY: 0, own: null, moved: "", scaled: "" }), A;
  }, gn = (M, A) => {
    const J = M.getBoundingClientRect();
    return { x: J.left + J.width / 2 - A.x.x, y: J.top + J.height / 2 - A.y.x };
  }, pn = (M, A) => {
    A.by = null, M.held = !1;
  }, $t = (M, A, J) => {
    const ee = Zt.get(M);
    if (!ee && M.grow === void 0) return !1;
    const N = He(M);
    if (!N) return !1;
    const te = ee ?? Gt(M);
    te.by && M.pull !== !0 && pn(M, te);
    let le = 1, ye = 1, Me = !1;
    if (J)
      te.x.x = te.x.v = te.y.x = te.y.v = te.driftX = te.driftY = 0;
    else if (te.by || te.x.x !== 0 || te.y.x !== 0 || te.x.v !== 0 || te.y.v !== 0 || te.driftX !== 0 || te.driftY !== 0) {
      const fn = Math.max(N.offsetWidth, 1), sn = Math.max(N.offsetHeight, 1), en = Math.max(fn, sn), Dt = en <= kn.smallUntil;
      let Gn = 0, Wn = 0;
      const bt = te.by;
      if (bt) {
        const jt = gn(N, te), ft = Dt ? bt.nowX - bt.x - (jt.x - bt.cx) : bt.nowX - Be(bt.nowX, jt.x - fn / 2, jt.x + fn / 2), rt = Dt ? bt.nowY - bt.y - (jt.y - bt.cy) : bt.nowY - Be(bt.nowY, jt.y - sn / 2, jt.y + sn / 2), wt = Dt ? kn.smallReach + kn.smallReachPerPx * en : Math.min(kn.reachMax, kn.reach + kn.reachPerPx * en);
        Gn = g1(ft, wt, kn.resistance), Wn = g1(rt, wt, kn.resistance), A > 0 && (te.driftX += ((jt.x - bt.lastX) / A - te.driftX) * Math.min(1, A * kn.driftIn), te.driftY += ((jt.y - bt.lastY) / A - te.driftY) * Math.min(1, A * kn.driftIn)), bt.lastX = jt.x, bt.lastY = jt.y;
      } else
        te.driftX = Math.abs(te.driftX) < 1 ? 0 : te.driftX * Math.exp(-A * kn.driftOut), te.driftY = Math.abs(te.driftY) < 1 ? 0 : te.driftY * Math.exp(-A * kn.driftOut);
      const Tt = bt ? { omega: 2 * Math.PI / (kn.follow + kn.followPerPx * bt.size), zeta: 1 } : { omega: 2 * Math.PI / kn.release, zeta: 1 - kn.releaseBounce }, tn = ha(te.x, Gn, Tt, A), yn = ha(te.y, Wn, Tt, A), xn = Dt ? kn.smallStretchMax : kn.stretchMax, Dn = (jt, ft, rt) => Math.min(xn, kn.stretch * Math.abs(jt.x) / ft + kn.stretchPerSpeed * Math.abs(jt.v) + kn.stretchPerDrift * Math.abs(rt)), ln = Dn(te.x, fn, te.driftX), Ln = Dn(te.y, sn, te.driftY);
      le = (1 + ln) / Math.sqrt(1 + Ln), ye = (1 + Ln) / Math.sqrt(1 + ln), Me = !!bt || tn || yn || te.driftX !== 0 || te.driftY !== 0;
    }
    const Te = Math.abs(te.x.x) > 0.01 || Math.abs(te.y.x) > 0.01, Re = `${te.x.x.toFixed(3)}px`, ze = `${te.y.x.toFixed(3)}px`, Ue = Te ? te.own ? `calc(${te.own[0]} + ${Re}) calc(${te.own[1] ?? "0px"} + ${ze})` : `${Re} ${ze}` : "", Ke = M.grow ?? 1, at = Math.abs(le - 1) < 1e-4 && Math.abs(ye - 1) < 1e-4, Yt = at ? Ke === 1 ? "" : Ke.toFixed(4) : `${(Ke * le).toFixed(5)} ${(Ke * ye).toFixed(5)}`;
    (Ue !== te.moved || Yt !== te.scaled) && (Me = !0), Ue !== te.moved && (N.style.translate = te.moved = Ue), Yt !== te.scaled && (N.style.scale = te.scaled = Yt);
    const Se = M.pulled ?? (M.pulled = { x: 0, y: 0, sx: 1, sy: 1 });
    return Se.x = Te ? te.x.x : 0, Se.y = Te ? te.y.x : 0, Se.sx = at ? 1 : le, Se.sy = at ? 1 : ye, Me;
  }, de = (M) => {
    const A = je.x - M.screenX, J = je.y - M.screenY, ee = Math.hypot(A, J), N = M.cursorLight ? je.mix : 0;
    return { aim: N > 0 && ee > 0.5 ? Math.round(Math.atan2(J, A) * (360 / Math.PI)) * Math.PI / 360 : -Math.PI / 2, mix: N };
  }, Xe = (M, A) => {
    const J = A.pointerLight !== !1 ? Be(M.glow.x) : 0;
    if (J <= 0) return null;
    const ee = 0.2126 * A.surface[0] + 0.7152 * A.surface[1] + 0.0722 * A.surface[2], N = M.onBlob && M.blob ? Math.max(M.blob.hx, M.blob.hy) : Math.max(A.hx, A.hy), te = Be(Oi.size * 2 * N, Oi.sizeMin, Math.max(Oi.sizeMin, Oi.sizeMax));
    return [M.x, M.y, te, J * Be(Rn(Oi.strengthDark, Oi.strength, Bi(0.25, 0.6, ee)))];
  }, Ye = 4, St = Array.from(
    { length: Ye },
    (M, A) => ["uNear", "uNearShape", "uNearTint", "uNearLine", "uNearLook", "uNearShade", "uNearMirror", "uNearGlow", "uNearLight"].map((J) => `${J}[${A}]`)
  ), Ot = Array.from({ length: Ye }, (M, A) => `uNearPair[${A}]`), nt = St[0].length * 4 + 2, Ve = (M) => {
    var A;
    return M.refraction ? M.strength * Math.max(0, ((A = M.tune) == null ? void 0 : A.mirror) ?? 1) * Be((1 - M.refraction.frost) / 0.4) : 0;
  }, oe = (M) => {
    const A = M.reflection ? Be(M.reflection.height * cn.reach, cn.reachMin, Math.max(cn.reachMin, cn.reachMax)) : 0;
    return { deep: Math.max(0.01, cn.depth) * Math.max(1, Math.min(M.hx, M.hy, A || 1 / 0)), reach: Ve(M) > 0 && M.reflection ? A : 0, soft: Math.max(0, cn.soft) * A };
  }, be = /* @__PURE__ */ new Map();
  let Qe = /* @__PURE__ */ new Set(), vt = !1;
  const Mt = (M, A) => {
    const J = He(M);
    if (!J || !A || A.width < 2 || A.height < 2) return null;
    const ee = A.scale && A.scale > 0 ? A.scale : 1, N = Math.max(0, Math.min(A.radius, A.hx - 0.5, A.hy - 0.5)), te = A.refraction ? (A.band ?? 0) * A.unit : 0;
    return {
      v: M,
      m: A,
      host: J,
      g: ee,
      sx: A.screenX,
      sy: A.screenY,
      x: A.screenX + A.bodyX * ee,
      y: A.screenY,
      hx: Math.max(A.hx, 0.5 * A.unit) * ee,
      hy: Math.max(A.hy, 0.5 * A.unit) * ee,
      r: N * ee,
      fr: Math.min(Math.max(N, te), Math.max(0, Math.min(A.hx, A.hy) - 0.5)) * ee,
      rest: $s * A.unit * ee,
      du: A.unit * ee
    };
  }, kt = (M, A, J, ee, N) => {
    const te = 1 / M.du, le = A.m, ye = le.refraction, Me = le.border ? Math.max(0, le.borderWidth ?? 1) : 0, Te = le.border ?? le.color;
    N.push((A.x - M.sx) * te, (A.y - M.sy) * te, A.hx * te, A.hy * te), N.push(A.r * te, A.fr * te, Math.max(J * te, 1e-3), Math.max(le.bevel, 2) * A.du * te), N.push(le.color[0], le.color[1], le.color[2], ye ? Be(ye.frost) : 0), N.push(Te[0], Te[1], Te[2], Me > 0 ? Be(le.borderAlpha ?? 1) : 0), N.push(((ye == null ? void 0 : ye.refract) ?? 0) * A.du * te, ye ? 1 : 0, Me * A.g * te, de(le).aim), N.push(le.shadow * le.strength, le.shadowSoftness * A.du * te, le.shadowOffset * A.du * te, A.du * te);
    const Re = oe(le), ze = Ve(M.m);
    N.push(Re.deep * A.g * te, Re.reach * A.g * te, Re.soft * A.g * te, ze > 0 ? Ve(le) / ze : 0);
    const Ue = le.glow ?? mn(A.v);
    Ue ? N.push((A.sx + Ue.x * A.g - M.sx) * te, (A.sy + Ue.y * A.g - M.sy) * te, Ue.r * A.g * te, Math.max(0, Ue.amount)) : N.push(0, 0, 1, 0);
    const Ke = dt.get(A.v), at = Ke ? Xe(Ke, le) : null;
    at ? N.push((A.sx + at[0] * A.g - M.sx) * te, (A.sy + at[1] * A.g - M.sy) * te, at[2] * A.g * te, at[3]) : N.push(0, 0, 1, 0), N.push(M.host.compareDocumentPosition(A.host) & Node.DOCUMENT_POSITION_FOLLOWING ? 1 : 0, ee);
  }, De = (M) => {
    const A = [], J = /* @__PURE__ */ new Set();
    for (const le of Oe) {
      if (le.button !== !0 || !le.visible) continue;
      J.add(le);
      let ye = M.get(le);
      ye === void 0 && M.set(le, ye = le.lens(!1));
      const Me = Mt(le, ye);
      Me && A.push(Me);
    }
    Qe = J;
    const ee = /* @__PURE__ */ new Set(), N = /* @__PURE__ */ new Set(), te = /* @__PURE__ */ new Set();
    for (const le of A) {
      const ye = [];
      for (const Ue of A) {
        if (Ue === le || le.host.contains(Ue.host) || Ue.host.contains(le.host)) continue;
        const Ke = Pv(Math.min(le.rest, Ue.rest));
        if (Ke <= 0) continue;
        const at = Math.max(Math.abs(Ue.x - le.x) - le.hx - Ue.hx, Math.abs(Ue.y - le.y) - le.hy - Ue.hy), Yt = Ke * (1 - Bi(0.5, 1, at / Ke));
        Yt > 0.05 && ye.push({ b: Ue, gap: at, k: Yt, join: (1 - Bi(Ke / 4, Ke / 2, at)) * Be(Cl.light) });
      }
      ye.sort((Ue, Ke) => Ue.gap - Ke.gap);
      const Me = [], Te = [];
      for (const { b: Ue, k: Ke, join: at } of ye.slice(0, Ye))
        kt(le, Ue, Ke, at, Me), Te.push(Ue.host);
      const Re = be.get(le.v);
      (((Re == null ? void 0 : Re.length) ?? 0) !== Me.length || Me.some((Ue, Ke) => Ue !== Re[Ke])) && ee.add(le.v), Me.length ? (be.set(le.v, Me), te.add(le.v)) : be.delete(le.v);
      const ze = le.v.near ?? [];
      (ze.length !== Te.length || Te.some((Ue) => !ze.includes(Ue))) && (le.v.near = Te.length ? Te : void 0, N.add(le.v));
    }
    for (const le of [...be.keys()])
      te.has(le) || (be.delete(le), ee.add(le));
    return { changed: ee, regrouped: N };
  }, Kt = { grain: 32, most: 0.85 }, Xt = (M, A, J, ee, N, te) => {
    var en, Dt;
    const le = A.refraction;
    if (!(le != null && le.part) || te || (le.blur ?? 0) > 0 || (le.radial ?? 0) > 0 || le.bezel && le.bezel.depth > 0 || le.magnify <= -1 || A.blob || A.droplet && A.droplet.r > 0 || (en = A.droplets) != null && en.length || M.button === !0 && Cl.on && ((Dt = be.get(M)) != null && Dt.length)) return null;
    const ye = A.unit, Me = le.magnify >= 0 ? 1 : 1 / (1 + le.magnify), Te = Math.max(A.hx, ye / 2) + 2, Re = Math.max(A.hy, ye / 2) + 2, ze = Math.abs(le.refract) * (1 + 0.35 * Math.abs(le.dispersion)) * ye, Ue = Math.max(le.blurCenter, le.blurEdge) + Math.log2(Math.max(ye * J / 2.27, 1e-3)), Ke = 2 ** (Math.ceil(Math.max(Ue, 0)) + 2) + 4, at = (Gn, Wn, bt) => {
      const Tt = Math.max(0, Math.floor(Be(Gn * J, 0, bt) - Ke)), tn = Math.min(bt, Math.ceil(Be(Wn * J, 0, bt) + Ke)), yn = Math.min(bt, Math.ceil((tn - Tt) / Kt.grain) * Kt.grain);
      return [Math.max(0, Math.min(Tt, bt - yn)), yn];
    }, [Yt, Se] = at(A.cx + Math.min(0, Me * (A.bodyX - Te)) - ze, A.cx + Math.max(0, Me * (A.bodyX + Te)) + ze, ee), [fn, sn] = at(A.cy - Me * Re - ze, A.cy + Me * Re + ze, N);
    return Se * sn < Kt.most * ee * N ? { x: Yt, y: fn, w: Se, h: sn } : null;
  }, Wt = (M, A) => !M || !!A && M.x <= A.x && M.y <= A.y && M.x + M.w >= A.x + A.w && M.y + M.h >= A.y + A.h, Ct = { pad: 3, most: 0.85 }, Jt = (M, A, J, ee, N, te) => {
    var en;
    if (N || te || M.blob || M.droplet && M.droplet.r > 0 || (en = M.droplets) != null && en.length) return null;
    const le = M.unit, ye = Math.max(M.hx / le, 0.5), Me = Math.max(M.hy / le, 0.5);
    let Te = ye, Re = Me, ze = Me;
    if (M.shadow * M.strength > 0) {
      const Dt = M.shadowSoftness, Gn = M.shadowOffset;
      if (!(Dt > 0) || !Number.isFinite(Gn)) return null;
      Te = ye + 1.5 * Dt, Re = Me + Math.max(0, Dt - Gn, 1.5 * Dt - 1.6 * Gn), ze = Me + Math.max(0, Dt + Gn, 1.5 * Dt + 1.6 * Gn);
    }
    const Ue = le * A, Ke = (M.cx + M.bodyX) / le, at = M.cy / le, Yt = Math.max(0, Math.floor((Ke - Te) * Ue) - Ct.pad), Se = Math.min(J, Math.ceil((Ke + Te) * Ue) + Ct.pad), fn = Math.max(0, Math.floor((at - Re) * Ue) - Ct.pad), sn = Math.min(ee, Math.ceil((at + ze) * Ue) + Ct.pad);
    return Se > Yt && sn > fn && (Se - Yt) * (sn - fn) < Ct.most * J * ee ? { x: Yt, y: fn, w: Se - Yt, h: sn - fn } : null;
  }, yt = (M, A, J, ee) => {
    var Yn, xi, si, Bl, Ha, ua, Oa, Vn, oi, or, kl, ls, Ll;
    const N = ee !== void 0 ? ee : M.lens(A);
    let te = _e.get(M);
    if (te || _e.set(M, te = { sent: [], box: "" }), !N || N.width < 2 || N.height < 2) {
      M.ctx.clearRect(0, 0, M.canvas.width, M.canvas.height), te.sent.length = 0;
      return;
    }
    const le = `${N.left}|${N.top}|${N.width}|${N.height}`;
    if (le !== te.box) {
      te.box = le;
      const Fe = M.canvas.style;
      Fe.left = `${N.left}px`, Fe.top = `${N.top}px`, Fe.width = `${N.width}px`, Fe.height = `${N.height}px`;
    }
    const ye = Math.min(window.devicePixelRatio || 1, 2), Me = Math.max(2, Math.round(N.width * ye)), Te = Math.max(2, Math.round(N.height * ye));
    (M.canvas.width !== Me || M.canvas.height !== Te) && (M.canvas.width = Me, M.canvas.height = Te, te.sent.length = 0);
    const Re = N.unit, ze = N.refraction;
    let Ue = !0, Ke, at;
    const Yt = !!ze && ze.paint.length > 1, Se = _(N, ye), fn = ze != null && ze.part ? Xt(M, N, ye, Me, Te, Se) : null;
    if (ze) {
      Ke = B.get(M), Ke || B.set(M, Ke = { back: { tex: null, w: 0, h: 0 }, front: { tex: null, w: 0, h: 0 }, w: 0, h: 0, skip: 0, at: 0, held: null });
      const Fe = performance.now(), ra = Ke.w === Me && Ke.h === Te && Ke.skip === Se, un = Wt(Ke.held, fn);
      if (Ue = !J && ra && un && Fe - Ke.at < ae, !Ue) {
        const Fn = Se ? Math.max(2, Math.ceil(Me / 2 ** Se)) : Me, Da = Se ? Math.max(2, Math.ceil(Te / 2 ** Se)) : Te, Pn = C(Fn, Da, Yt ? Me : 0, Yt ? Te : 0);
        Pn.back.ctx.setTransform(1, 0, 0, 1, 0, 0), Pn.back.ctx.clearRect(0, 0, Fn, Da), Se ? Pn.back.ctx.setTransform(Fn / N.width, 0, 0, Da / N.height, 0, 0) : Pn.back.ctx.setTransform(ye, 0, 0, ye, 0, 0), Yt && Pn.front && (Pn.front.ctx.setTransform(1, 0, 0, 1, 0, 0), Pn.front.ctx.clearRect(0, 0, Me, Te), Pn.front.ctx.setTransform(ye, 0, 0, ye, 0, 0)), Ue = ze.paint(Pn.back.ctx, (Pn.front ?? E).ctx) === !1 && ra && un, Ue || (at = Pn, Ke.w = Me, Ke.h = Te, Ke.skip = Se, Ke.at = Fe);
      }
    }
    Ae.length = z.length = W.length = 0;
    const sn = ze ? Be((1 - ze.frost) / 0.4) : 0, en = N.strength * Math.max(0, ((Yn = N.tune) == null ? void 0 : Yn.mirror) ?? 1) * sn, Dt = en > 1e-3 ? N.reflection : void 0;
    if (A && N.reflection && !Dt) {
      const Fe = H.get(M);
      Fe && (Fe.due = !0);
    }
    let Gn;
    if (Dt) {
      let Fe = H.get(M);
      Fe || H.set(M, Fe = { pic: { tex: null, w: 0, h: 0 }, w: 0, h: 0, at: 0, left: 0, top: 0, reach: 0, due: !0, timer: 0, busy: !1 });
      const ra = Fe, un = Be(Dt.height * cn.reach, cn.reachMin, Math.max(cn.reachMin, cn.reachMax)), Fn = Math.max(2, Math.ceil((N.width + 2 * un) * me)), Da = Math.max(2, Math.ceil((N.height + 2 * un) * me)), Pn = performance.now();
      if ((A || Dt.live && J || Fe.w !== Fn || Fe.h !== Da || Fe.reach !== un) && (Fe.due = !0), Fe.due && Fe.w && X && !Dt.live && Pn - Fe.at < K)
        Fe.busy = !0;
      else if (Fe.due && Fe.w && Pn - Fe.at < Ee)
        Fe.timer || (Fe.timer = window.setTimeout(
          () => {
            ra.timer = 0, H.get(M) === ra && (M.repaint = !0, ut());
          },
          Ee - (Pn - Fe.at)
        ));
      else if (Fe.due) {
        Fe.due = !1, (G.canvas.width !== Fn || G.canvas.height !== Da) && (G.canvas.width = Fn, G.canvas.height = Da);
        const ur = G.ctx;
        ur.setTransform(1, 0, 0, 1, 0, 0), ur.clearRect(0, 0, Fn, Da), ur.setTransform(me, 0, 0, me, un * me, un * me), Dt.paint(ur, un), Gn = Fe, Fe.w = Fn, Fe.h = Da, Fe.at = Pn, Fe.left = N.left, Fe.top = N.top, Fe.reach = un, P.push(Fe), Ue = !1;
      }
      k("uAroundBox", (Fe.left - N.left - Fe.reach) / Re, (Fe.top - N.top - Fe.reach) / Re, Fe.w / me / Re, Fe.h / me / Re), k("uAroundScale", me * Re), k("uReach", un / Re);
    } else
      k("uAroundBox", 0, 0, 1, 1), k("uAroundScale", 1), k("uReach", 0);
    k("uTextured", ze ? 1 : 0), k("uRefract", (ze == null ? void 0 : ze.refract) ?? 0), k("uMag", (ze == null ? void 0 : ze.magnify) ?? 0), k("uDisp", (ze == null ? void 0 : ze.dispersion) ?? 0), k("uBlurCenter", (ze == null ? void 0 : ze.blurCenter) ?? 0), k("uBlurEdge", (ze == null ? void 0 : ze.blurEdge) ?? 0), k("uBlurShift", Math.log2(Math.max(Re * ye / 2.27, 1e-3))), k("uFrost", (ze == null ? void 0 : ze.frost) ?? 0), k("uBackSkip", Se), k("uFrostBlur", Math.max(0, (ze == null ? void 0 : ze.blur) ?? 0) / Re), k("uFrostMix", Be((ze == null ? void 0 : ze.blurMix) ?? 1));
    const Wn = Math.max(0, (ze == null ? void 0 : ze.radial) ?? 0);
    k("uRadial", Wn * window.innerWidth / Re, Wn * window.innerHeight / Re);
    const bt = ze != null && ze.bezel && ze.bezel.depth > 0 ? ze.bezel : void 0;
    k("uBezel", bt ? bt.depth / Re : 0, bt ? bt.bend / Re : 0, bt ? Be(bt.zoom ?? 1, 0.25, 8) : 1, bt ? Math.max(0, bt.split ?? 0) : 0), k("uBezelShine", bt ? Be(bt.shine ?? 0) : 0), k("uCssPx", 1 / Re), k("uSize", Me, Te), k("uUnit", Re * ye), k("uDevicePx", 1 / (Re * ye)), k("uCenter", N.cx / Re, N.cy / Re), k("uHalf", Math.max(N.hx / Re, 0.5), Math.max(N.hy / Re, 0.5));
    const Tt = Math.max(0, Math.min(N.radius, N.hx - 0.5, N.hy - 0.5) / Re);
    k("uRadius", Tt);
    const tn = ze ? bt ? bt.depth / Re : N.band ?? 0 : 0;
    k("uBand", tn);
    const yn = (Fe) => Math.min(Math.max(Fe, tn), Math.max(0, (Math.min(N.hx, N.hy) - 0.5) / Re));
    k("uFieldRadius", yn(Tt));
    const [xn, Dn, ln, Ln] = N.corners ? N.corners.map((Fe) => Math.max(0, Math.min(Fe, N.hx - 0.5, N.hy - 0.5) / Re)) : [Tt, Tt, Tt, Tt];
    k("uCorners", xn, Dn, ln, Ln), k("uFieldCorners", yn(xn), yn(Dn), yn(ln), yn(Ln)), k("uBodyX", N.bodyX / Re), k("uDrop", (((xi = N.droplet) == null ? void 0 : xi.x) ?? 0) / Re, (((si = N.droplet) == null ? void 0 : si.r) ?? 0) / Re, (((Bl = N.droplet) == null ? void 0 : Bl.k) ?? 0) / Re);
    const jt = N.droplets, ft = jt ? Math.min(p1.length, jt.length) : 0;
    k("uDropCount", ft);
    for (let Fe = 0; Fe < ft; Fe++) k(p1[Fe], jt[Fe].x / Re, jt[Fe].y / Re, jt[Fe].r / Re, jt[Fe].k / Re);
    const rt = N.blob;
    k("uBlob", ((rt == null ? void 0 : rt.x) ?? 0) / Re, ((rt == null ? void 0 : rt.y) ?? 0) / Re, ((rt == null ? void 0 : rt.hx) ?? 0) / Re, ((rt == null ? void 0 : rt.hy) ?? 0) / Re), k("uBlobShape", ((rt == null ? void 0 : rt.r) ?? 0) / Re, ((rt == null ? void 0 : rt.k) ?? 0) / Re), k("uBlobNeck", (((Ha = rt == null ? void 0 : rt.neck) == null ? void 0 : Ha.x) ?? 0) / Re, (((ua = rt == null ? void 0 : rt.neck) == null ? void 0 : ua.w) ?? 0) / Re), k("uBlobFade", ((Oa = rt == null ? void 0 : rt.fade) == null ? void 0 : Oa.amount) ?? 0, ((Vn = rt == null ? void 0 : rt.fade) == null ? void 0 : Vn.reach) ?? 0.5);
    const wt = rt == null ? void 0 : rt.material;
    k("uBlobMat", Be((wt == null ? void 0 : wt.frost) ?? 0), Math.max(0, (wt == null ? void 0 : wt.blur) ?? 0) / Re, Math.max(0.05, (wt == null ? void 0 : wt.bendCurve) ?? 1.6), 0.35 * Math.max(0.05, (wt == null ? void 0 : wt.bendDepth) ?? 1)), k("uBlobLine", Math.max(0, (wt == null ? void 0 : wt.borderWidth) ?? 0) / Re, Be((wt == null ? void 0 : wt.borderAlpha) ?? 0), wt ? 1 : 0, Be((wt == null ? void 0 : wt.borderShade) ?? 1));
    const Lt = (wt == null ? void 0 : wt.color) ?? N.color;
    k("uBlobLook", Lt[0], Lt[1], Lt[2], Math.max(0, (wt == null ? void 0 : wt.saturation) ?? ((oi = N.tune) == null ? void 0 : oi.saturation) ?? 1)), k("uBevel", Math.max(N.bevel, 2));
    const dn = N.tune ?? {};
    k("uRim", 0.55 * N.strength * (dn.rim ?? 1)), k("uCaustic", 0.08 * N.strength * (dn.caustic ?? 1)), k("uInner", 0.1 * N.strength * (dn.inner ?? 1)), k("uTopRefl", 0.3 * N.strength * (dn.reflection ?? 1)), k("uTopBase", 0.02 * N.strength * (dn.reflection ?? 1)), k("uRimWidth", Math.max(0.05, dn.rimWidth ?? 1)), k("uFresnel", 0.02 * (dn.fresnel ?? 1));
    const jn = N.reflection ? Be(N.reflection.height * cn.reach, cn.reachMin, Math.max(cn.reachMin, cn.reachMax)) : 0, Tn = Math.max(0.01, cn.depth) * Math.max(1, Math.min(N.hx, N.hy, jn || 1 / 0)) / Re;
    k("uMirror", Be(cn.line) * en, cn.band * en, Tn, Be(cn.dim)), k("uSoft", Math.max(0, cn.soft) * jn / Re);
    const wn = Math.max(cn.near + cn.mid + cn.far, 1e-3);
    k("uSeen", cn.near / wn, cn.mid / wn, cn.far / wn, Math.max(0, cn.gain)), k("uBounce", Math.max(0, cn.bounce), Be(cn.tint) * sn), k("uFall", Math.max(0.05, cn.fall)), k("uUnder", Math.max(0, cn.under), Math.max(cn.under + 1e-3, cn.underFull)), k("uBendCurve", Math.max(0.05, dn.bendCurve ?? 1.6)), k("uEdgeBand", 0.35 * Math.max(0.05, dn.bendDepth ?? 1)), k("uSaturation", Math.max(0, dn.saturation ?? 1)), k("uFrostEdge", Math.max(0.05, dn.frostEdge ?? 1)), k("uShadow", N.shadow * N.strength), k("uShadowSoft", N.shadowSoftness), k("uShadowOffset", N.shadowOffset), k("uShadowFlush", N.shadowFlush ? 1 : 0), k("uSurface", ...N.surface), k("uColor", ...N.color), k("uEdgeClear", N.edgeClear), k("uBorder", ...N.border ?? N.color);
    const Xn = N.outline && N.outline.alpha > 0 ? Math.max(0, N.outline.width) : 0;
    k("uBorderWidth", N.border ? (Math.max(0, N.borderWidth ?? 1) + Xn) / Re : 0), k("uOutline", ...((or = N.outline) == null ? void 0 : or.color) ?? N.color, Xn ? Be(N.outline.alpha) : 0), k("uOutlineWidth", Xn / Re), k("uBorderAlpha", Be(N.borderAlpha ?? 1));
    const { aim: Nn, mix: Ia } = de(N);
    k("uLightDir", Math.cos(Nn), Math.sin(Nn)), k("uLightMix", Ia);
    const rn = N.glow ?? mn(M);
    k("uGlow", ((rn == null ? void 0 : rn.x) ?? 0) / Re, ((rn == null ? void 0 : rn.y) ?? 0) / Re, ((rn == null ? void 0 : rn.r) ?? 0) / Re, Math.max(0, (rn == null ? void 0 : rn.amount) ?? 0)), k("uGlowHalo", rn != null && rn.halo ? rn.halo.around === "blob" && rt ? 2 : 1 : 0, Be(((kl = rn == null ? void 0 : rn.halo) == null ? void 0 : kl.amount) ?? 0)), k("uGlowBlob", Be((rn == null ? void 0 : rn.blob) ?? 1));
    let on = dt.get(M);
    const Aa = N.lightOf && N.lightOf !== M ? dt.get(N.lightOf) : void 0;
    if (Aa)
      on = { ...Aa, x: Aa.x + Aa.sx - Aa.bodyX - N.screenX, y: Aa.y + Aa.sy - N.screenY };
    else if (N.pointerLight !== !1) {
      if (!on) {
        const ra = He(M);
        on = { glow: { x: 0, v: 0 }, x: 0, y: 0, press: !1, key: !1, free: !!ra && getComputedStyle(ra).pointerEvents === "none", sx: 0, sy: 0, hx: 0, hy: 0, bodyX: 0, blob: null, onBlob: !1 }, dt.set(M, on);
      }
      on.sx = N.screenX + N.bodyX, on.sy = N.screenY, on.hx = N.hx, on.hy = N.hy, on.bodyX = N.bodyX, on.blob = rt ? { x: rt.x, y: rt.y, hx: rt.hx, hy: rt.hy } : null;
      const Fe = on.press || et.id !== -1 && qe(M, on) && tt(M);
      Fe !== on.press && (fe = !0, Fe && (on.x = et.x - N.screenX, on.y = et.y - N.screenY, on.onBlob = Le(on) && (Math.abs(et.x - on.sx) > on.hx || Math.abs(et.y - on.sy) > on.hy))), on.press = Fe;
    }
    const Qa = on ? Xe(on, N) : null;
    Qa ? k("uLight", Qa[0] / Re, Qa[1] / Re, Qa[2] / Re, Qa[3]) : k("uLight", 0, 0, 1, 0);
    const Ra = M.button === !0 && Cl.on ? be.get(M) : void 0, ri = Ra ? Math.min(Ye, Ra.length / nt) : 0;
    k("uNearCount", ri), ri && k("uNearFade", Math.max(0.01, Cl.lightFade));
    for (let Fe = 0; Fe < ri; Fe++) {
      const ra = St[Fe];
      for (let un = 0; un < ra.length; un++) {
        const Fn = Fe * nt + un * 4;
        k(ra[un], Ra[Fn], Ra[Fn + 1], Ra[Fn + 2], Ra[Fn + 3]);
      }
      k(Ot[Fe], Ra[Fe * nt + nt - 2], Ra[Fe * nt + nt - 1]);
    }
    if (Ue && te.sent.length === Ae.length && Ae.every((Fe, ra) => Fe === te.sent[ra])) return;
    te.sent = Ae.slice(), (a.width < Me || a.height < Te) && (a.width = Math.max(a.width, Me), a.height = Math.max(a.height, Te)), n.viewport(0, 0, Me, Te), n.activeTexture(n.TEXTURE0), Ke && at ? Ke.held = p(Ke.back, at.back.canvas, !0, fn) : n.bindTexture(n.TEXTURE_2D, (Ke == null ? void 0 : Ke.back.tex) ?? U.back), n.activeTexture(n.TEXTURE1), Ke && (at != null && at.front) && Yt ? p(Ke.front, at.front.canvas, !1) : n.bindTexture(n.TEXTURE_2D, Yt && (Ke == null ? void 0 : Ke.front.tex) || U.front), n.activeTexture(n.TEXTURE2), Gn ? p(Gn.pic, G.canvas, !0) : n.bindTexture(n.TEXTURE_2D, Dt && ((ls = H.get(M)) == null ? void 0 : ls.pic.tex) || U.back), ve();
    const bi = ze && !(rt != null && rt.material) ? Math.max(0, ze.blur ?? 0) * Math.min(1, Math.max(0.05, dn.frostEdge ?? 1)) * ye : 0, Un = bi >= L.sigma && 4 * N.hx * N.hy * ye * ye >= L.area ? Math.min(L.most, Math.floor(bi / L.texel)) : 0, Li = Un >= 2 ? Math.ceil(Me / Un) + 1 : 0, Ui = Un >= 2 ? Math.ceil(Te / Un) + 1 : 0;
    if (Un >= 2 && ue(Li, Ui)) {
      const Fe = 1 / (Un * se.w), ra = 1 / (Un * se.h);
      n.activeTexture(n.TEXTURE3), n.bindTexture(n.TEXTURE_2D, U.front), n.bindFramebuffer(n.FRAMEBUFFER, se.fbo), n.invalidateFramebuffer(n.FRAMEBUFFER, [n.COLOR_ATTACHMENT0]), n.viewport(0, 0, Li, Ui), n.uniform4f(I, 1, Un, Fe, ra), n.drawArrays(n.TRIANGLES, 0, 3), n.bindFramebuffer(n.FRAMEBUFFER, null), n.viewport(0, 0, Me, Te), n.bindTexture(n.TEXTURE_2D, se.tex), n.uniform4f(I, 2, Un, Fe, ra), q = 2;
    } else q && (n.uniform4f(I, 0, 1, 0, 0), q = 0);
    const Ft = Jt(N, ye, Me, Te, ri, !!(rn != null && rn.halo));
    Ft && (n.enable(n.SCISSOR_TEST), n.scissor(Ft.x, Te - Ft.y - Ft.h, Ft.w, Ft.h)), n.drawArrays(n.TRIANGLES, 0, 3), M.ctx.clearRect(0, 0, Me, Te), Ft ? (n.disable(n.SCISSOR_TEST), M.ctx.drawImage(a, Ft.x, a.height - Te + Ft.y, Ft.w, Ft.h, Ft.x, Ft.y, Ft.w, Ft.h)) : M.ctx.drawImage(a, 0, a.height - Te, Me, Te, 0, 0, Me, Te), (Ll = M.drawn) == null || Ll.call(M);
  }, $e = /* @__PURE__ */ new Set(), an = (M) => {
    let A = !1;
    for (const J of [...$e])
      J(M) ? A = !0 : $e.delete(J);
    return A;
  };
  let vn = !1, Zn = 0;
  const ea = (M) => {
    const A = Zn ? Math.min((M - Zn) / 1e3, 0.03333333333333333) : 0.016666666666666666;
    Zn = M, vn = an(A), vn ? requestAnimationFrame(ea) : Zn = 0;
  }, wa = () => {
    vn || !$e.size || (vn = !0, requestAnimationFrame(ea));
  };
  let st = 0, Ne = 0;
  const ct = (M) => {
    if (st = 0, Ce) return;
    const A = Ne ? Math.min((M - Ne) / 1e3, 1 / 30) : 1 / 60;
    Ne = M;
    const J = he.matches, ee = je.active && !J ? 1 : 0, N = je.mix;
    je.mix += (ee - je.mix) * Math.min(1, A * 6), Math.abs(je.mix - ee) < 2e-3 && (je.mix = ee);
    const te = je.moved || je.mix !== N;
    je.moved = !1;
    let le = je.mix !== ee;
    X = Y || le, an(A) && (le = X = !0);
    const ye = [];
    let Me = vt;
    vt = !1;
    for (const Te of Oe) {
      const Re = Te.step(A, J), ze = $t(Te, A, J), Ue = Re || ze, Ke = it(Te, A, J), at = qt(Te, A, J), Yt = Ke || at;
      (Ue || Yt) && (le = X = !0);
      const Se = Te.button === !0;
      if (Se && Te.visible !== Qe.has(Te) && (Me = !0), !Te.visible) continue;
      const fn = Te.repaint === !0;
      if (Ue || Yt || Te.dirty || fn || te) {
        const sn = Te.dirty;
        Te.dirty = !1, Te.repaint = !1, Se ? ye.push({ v: Te, refresh: sn, repaint: Ue || sn || fn }) : yt(Te, sn, Ue || sn || fn);
      }
    }
    if (ye.length || Me) {
      const Te = /* @__PURE__ */ new Map();
      for (const Ue of ye) Te.set(Ue.v, Ue.v.lens(Ue.refresh));
      const { changed: Re, regrouped: ze } = De(Te);
      for (const Ue of ye) yt(Ue.v, Ue.refresh, Ue.repaint || ze.has(Ue.v), Te.get(Ue.v));
      for (const Ue of Re) Ue.visible && !ye.some((Ke) => Ke.v === Ue) && yt(Ue, !1, ze.has(Ue), Te.get(Ue));
    }
    if (fe && (le = !0), fe = !1, le) for (const Te of P) Te.busy = !0;
    if (P.length = 0, Y = le, le) ut();
    else {
      st || (Ne = 0);
      let Te = !1;
      for (const [Re, ze] of H)
        ze.busy && (ze.busy = !1, ze.due = !0, ze.at = 0, Re.repaint = !0, Te = !0);
      Te && ut();
    }
  }, ut = () => {
    !st && !Ce && (st = requestAnimationFrame(ct));
  }, lt = () => {
    for (const M of Oe) M.dirty = !0;
    ut();
  };
  window.addEventListener(
    "pointermove",
    (M) => {
      M.pointerType === "mouse" && (je.x = M.clientX, je.y = M.clientY, je.active = !0, je.moved = !0, ut());
    },
    { passive: !0 }
  ), document.documentElement.addEventListener("pointerleave", () => {
    je.active = !1, je.moved = !0, ut();
  }), window.addEventListener(
    "pointerdown",
    (M) => {
      var te;
      if (M.button !== 0 || he.matches || !(M.target instanceof Node) || Fd.has(M)) return;
      let A = null, J = null;
      for (const le of Oe) {
        const ye = He(le);
        if (!(le.pull !== !0 || !ye || !ye.contains(M.target) || ye.matches(':disabled, [data-disabled], [aria-disabled="true"]'))) {
          if ((te = Zt.get(le)) != null && te.by) return;
          (!J || J.contains(ye)) && (A = le, J = ye);
        }
      }
      if (!A || !J) return;
      const ee = Gt(A);
      if (!ee.moved) {
        const le = getComputedStyle(J).translate;
        ee.own = !le || le === "none" ? null : le.split(" ");
      }
      const N = gn(J, ee);
      ee.by = { id: M.pointerId, x: M.clientX, y: M.clientY, nowX: M.clientX, nowY: M.clientY, cx: N.x, cy: N.y, lastX: N.x, lastY: N.y, size: Math.max(J.offsetWidth, J.offsetHeight) }, ee.driftX = ee.driftY = 0, A.held = !0, ut();
    },
    { passive: !0, capture: !0 }
  ), window.addEventListener(
    "pointermove",
    (M) => {
      var A;
      for (const J of Zt.values())
        ((A = J.by) == null ? void 0 : A.id) === M.pointerId && (J.by.nowX = M.clientX, J.by.nowY = M.clientY, ut());
    },
    { passive: !0, capture: !0 }
  );
  const Kn = (M) => {
    var A;
    for (const [J, ee] of Zt)
      ((A = ee.by) == null ? void 0 : A.id) === M.pointerId && (pn(J, ee), ut());
  };
  window.addEventListener("pointerup", Kn, { passive: !0, capture: !0 }), window.addEventListener("pointercancel", Kn, { passive: !0, capture: !0 });
  const Ea = () => {
    je.moved = !0, ut();
  };
  window.addEventListener(
    "pointermove",
    (M) => {
      M.pointerId === et.id && (et.x = M.clientX, et.y = M.clientY, et.over = M.target, Ea());
    },
    { passive: !0, capture: !0 }
  ), window.addEventListener(
    "pointerdown",
    (M) => {
      M.button !== 0 || Fd.has(M) || (et.x = M.clientX, et.y = M.clientY, et.over = M.target, et.id = M.pointerId, Ea());
    },
    { passive: !0, capture: !0 }
  );
  const pt = (M) => {
    if (M.pointerId === et.id) {
      et.id = -1;
      for (const A of dt.values()) A.press = !1;
      Ea();
    }
  };
  window.addEventListener("pointerup", pt, { passive: !0, capture: !0 }), window.addEventListener("pointercancel", pt, { passive: !0, capture: !0 }), window.addEventListener(
    "pointerdown",
    (M) => {
      if (M.button !== 0 || Fd.has(M) || !(M.target instanceof Node)) return;
      const A = M.target instanceof Element ? M.target.closest(ht) : null, J = A && !A.matches('[data-disabled], [aria-disabled="true"]') ? A : null;
      let ee = null, N = null;
      for (const le of Oe) {
        const ye = He(le);
        !ye || ye.matches(':disabled, [data-disabled], [aria-disabled="true"]') || (le.button === !0 ? !(le.pressArea ?? ye).contains(M.target) : !J || le.choices === !1 || !le.visible || !ye.contains(J)) || (!N || N.contains(ye)) && (ee = le, N = ye);
      }
      const te = ee && zt(ee, M.clientX, M.clientY, ee.button === !0 ? void 0 : J ?? void 0);
      te && (te.by = M.pointerId);
    },
    { passive: !0, capture: !0 }
  );
  const la = (M) => {
    for (const A of gt.values())
      A.by === M.pointerId && (A.by = -1, ut());
  };
  window.addEventListener("pointerup", la, { passive: !0, capture: !0 }), window.addEventListener("pointercancel", la, { passive: !0, capture: !0 });
  const ma = (M) => {
    if (M.key !== " " && M.key !== "Enter") return;
    const A = M.type === "keydown";
    if (A && M.repeat) return;
    if (!A) {
      for (const ye of gt.values()) ye.key = !1;
      return ut();
    }
    const J = document.activeElement;
    if (!J) return;
    const ee = J.closest(ht), N = ee && !ee.matches('[data-disabled], [aria-disabled="true"]') ? ee : null;
    let te = null, le = null;
    for (const ye of Oe) {
      const Me = He(ye);
      if (!(!Me || Me.matches(':disabled, [data-disabled], [aria-disabled="true"]')))
        if (ye.button === !0) {
          if (!J.contains(ye.canvas)) continue;
          const Te = zt(ye);
          Te && (Te.key = !0);
        } else N && ye.choices !== !1 && ye.visible && Me.contains(N) && (!le || le.contains(Me)) && (te = ye, le = Me);
    }
    if (te && N) {
      const ye = N.getBoundingClientRect(), Me = zt(te, ye.left + ye.width / 2, ye.top + ye.height / 2, N);
      Me && (Me.key = !0);
    }
    ut();
  };
  window.addEventListener("keydown", ma, !0), window.addEventListener("keyup", ma, !0), window.addEventListener(
    "focusout",
    () => {
      for (const M of gt.values()) M.key = !1;
      ut();
    },
    !0
  );
  const On = (M) => {
    if (M.key !== " " && M.key !== "Enter") return;
    const A = M.type === "keydown";
    if (A && M.repeat) return;
    const J = document.activeElement;
    for (const [ee, N] of dt) {
      const te = A && !N.free && !!J && J.contains(ee.canvas);
      te && !N.key && !N.press && (N.x = N.bodyX, N.y = 0), N.key = te;
    }
    ut();
  };
  return window.addEventListener("keydown", On, !0), window.addEventListener("keyup", On, !0), window.addEventListener(
    "focusout",
    () => {
      for (const M of dt.values()) M.key = !1;
      ut();
    },
    !0
  ), new MutationObserver(lt).observe(document.documentElement, {
    attributes: !0,
    attributeFilter: ["class", "data-theme", "style"]
  }), new MutationObserver(lt).observe(document.body, { attributes: !0, attributeFilter: ["data-theme"], subtree: !0 }), window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", lt), window.addEventListener("resize", lt, { passive: !0 }), a.addEventListener("webglcontextlost", () => {
    Ce = !0;
    for (const M of Oe)
      M.lost(), M.ctx.clearRect(0, 0, M.canvas.width, M.canvas.height);
    for (const [M, A] of Zt) {
      const J = He(M);
      M.held = !1, J && A.moved && (J.style.translate = ""), J && A.scaled && (J.style.scale = "");
    }
    Zt.clear(), wa(), Pu = void 0;
  }), {
    add: (M) => {
      Oe.add(M), vt = !0, ut();
    },
    remove: (M) => {
      Oe.delete(M), dt.delete(M), gt.delete(M), M.button === !0 && (vt = !0, ut()), be.delete(M), Qe.delete(M), M.near = void 0;
      const A = Zt.get(M);
      if (A) {
        Zt.delete(M), M.held = !1;
        const N = He(M);
        N && A.moved && (N.style.translate = ""), N && A.scaled && (N.style.scale = "");
      }
      const J = H.get(M);
      J && (H.delete(M), clearTimeout(J.timer), n.deleteTexture(J.pic.tex));
      const ee = B.get(M);
      ee && (B.delete(M), n.deleteTexture(ee.back.tex), n.deleteTexture(ee.front.tex));
    },
    wake: ut,
    light: (M, A) => {
      M.button === !0 || A != null && A.press ? zt(M, void 0, void 0, void 0, A == null ? void 0 : A.on, (A == null ? void 0 : A.press) === !0 && M.button !== !0, A == null ? void 0 : A.brief) : zt(M, void 0, void 0, (A == null ? void 0 : A.on) ?? He(M) ?? void 0, void 0, !1, A == null ? void 0 : A.brief);
    },
    lit: (M) => {
      var A, J;
      return (((A = gt.get(M)) == null ? void 0 : A.glow.x) ?? 0) > 4e-3 || (((J = dt.get(M)) == null ? void 0 : J.glow.x) ?? 0) > 4e-3;
    },
    drive: (M) => ($e.add(M), Ce ? wa() : ut(), () => void $e.delete(M)),
    resolveColor: At
  };
}
let Pu;
function co() {
  return typeof window > "u" ? null : (Pu === void 0 && (Pu = _w()), Pu);
}
const v1 = 1.08, zw = 1.04, y1 = 0.08, Ow = 6, Dw = 0.25, b1 = /* @__PURE__ */ new WeakMap(), x1 = 0.16, w1 = 0.15, zu = { x: 24, y: 20 }, Qs = { amount: 0.5, in: 30, out: 5, even: 4, back: 12 }, Iu = { after: 120, apart: 50 };
let E1 = 0, Iv = 0;
function Nw(a, n) {
  const l = () => {
    const s = Math.max(E1, Iv + Iu.after) - performance.now();
    if (s > 0) return a(window.setTimeout(l, s));
    E1 = performance.now() + Iu.apart, a(0), n();
  };
  a(window.setTimeout(l, Iu.after));
}
const Hd = 24, qd = 128, Bw = `
${Mw}
/* Layered, so a utility class on the host (absolute, fixed) still wins over relative. */
@layer components{:where([data-glass-host]){position:relative;isolation:isolate}}
/* Unlayered on purpose: once the glass draws, it must beat the host's own fill utilities. */
/* No grey flash on a tap: the glass answers the press itself. */
[data-glass-host],[data-glass-anchor]{-webkit-tap-highlight-color:transparent}
[data-glass-host][data-glass-ready]{background:transparent!important;border-color:transparent!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
@keyframes glass-marquee{to{transform:translateX(-50%)}}
[data-glass-marquee]{animation:glass-marquee var(--glass-marquee-duration,5s) linear infinite}
/* Swapped labels and icons rise from a soft blur; a check draws itself in. */
@keyframes glass-in{from{opacity:0;filter:blur(3px);transform:translateY(4px)}}
[data-glass-in]{animation:glass-in var(--glass-swap-time,.38s) var(--glass-swap-ease,cubic-bezier(.2,.8,.2,1)) both}
/* What a button says changes letter by letter, each letter out of a blur and the dark (GlassSwap). */
@keyframes glass-letter{from{opacity:0;filter:blur(10px) brightness(0)}}
[data-glass-letter]{animation:glass-letter var(--glass-letter-time,.4s) var(--glass-letter-ease,ease-out) both;animation-delay:calc(var(--glass-c,0) * .01s)}
@keyframes glass-draw{from{stroke-dashoffset:25}}
[data-glass-draw]{stroke-dasharray:25;animation:glass-draw .42s cubic-bezier(.65,0,.35,1) .12s both}
@keyframes glass-spin{to{transform:rotate(1turn)}}
[data-glass-spin]{animation:glass-spin .8s linear infinite}
[data-glass-ready] [data-glass-fallback]{visibility:hidden}
/* A hidden fallback stops moving too. Its marquee ran on unseen, on the main thread, and made the browser work out the page's layers again on every frame of anything else on the page. */
[data-glass-ready] [data-glass-fallback] [data-glass-marquee]{animation:none}
/* Reduced motion keeps what is not movement: a swap fades, a spinner breathes instead of turning. */
@keyframes glass-fade{from{opacity:0}}
@keyframes glass-breathe{50%{opacity:.35}}
@media (prefers-reduced-motion:reduce){[data-glass-marquee],[data-glass-draw]{animation:none}[data-glass-in],[data-glass-letter]{animation:glass-fade .15s ease-out both}[data-glass-spin]{animation:glass-breathe 1.6s ease-in-out infinite}}
`;
function dh(a, n) {
  if (Object.is(a, n)) return !0;
  if (Array.isArray(a) && Array.isArray(n)) return a.length === n.length && a.every((u, f) => dh(u, n[f]));
  if (!xe.isValidElement(a) || !xe.isValidElement(n) || a.type !== n.type || a.key !== n.key) return !1;
  const l = a.props, s = n.props;
  for (const u of /* @__PURE__ */ new Set([...Object.keys(l), ...Object.keys(s)])) {
    const f = l[u], d = s[u];
    if (u === "children") {
      if (!dh(f, d)) return !1;
    } else if ((u === "icon" || (f === null || typeof f != "object") && typeof f != "function" || (d === null || typeof d != "object") && typeof d != "function") && !Object.is(f, d) && !(typeof f == "function" && typeof d == "function"))
      return !1;
  }
  return !0;
}
function Qu({ children: a }) {
  const [n, l] = xe.useState({ look: a, turn: 0 }), s = Array.isArray(a);
  if (!s && !dh(n.look, a) && l({ look: a, turn: n.turn + 1 }), s) return /* @__PURE__ */ re.jsx(re.Fragment, { children: a.map((u, f) => /* @__PURE__ */ re.jsx(Qu, { children: u }, f)) });
  if (n.turn === 0 || a === null || a === void 0 || typeof a == "boolean") return /* @__PURE__ */ re.jsx(re.Fragment, { children: a });
  if (typeof a == "string" || typeof a == "number") {
    const u = String(a);
    return /* @__PURE__ */ re.jsxs(re.Fragment, { children: [
      /* @__PURE__ */ re.jsx("span", { "aria-hidden": !0, children: Array.from(u, (f, d) => /* @__PURE__ */ re.jsx("span", { "data-glass-letter": "", style: { "--glass-c": d }, children: f }, d)) }, n.turn),
      /* @__PURE__ */ re.jsx("span", { className: "sr-only", children: u })
    ] });
  }
  return /* @__PURE__ */ re.jsx("span", { "data-glass-in": "", style: { display: "inline-flex" }, children: a }, n.turn);
}
function Qv() {
  return /* @__PURE__ */ re.jsx("style", { href: "liquid-glass", precedence: "default", children: Bw });
}
function Nh({
  material: a = "clear",
  droplet: n = "none",
  tint: l = 0.6,
  blur: s = 0,
  backdrop: u,
  live: f = !1,
  slack: d = 0,
  except: h,
  trigger: m,
  disabled: g = !1,
  swell: y = !0,
  pulse: p,
  pulseHold: b,
  pull: E = !0,
  restHeight: S,
  optics: T
}) {
  const w = xe.useRef(null), R = xe.useRef(n);
  R.current = n;
  const C = Math.max(0, typeof d == "number" ? d : d.x ?? 0), O = Math.max(0, typeof d == "number" ? d : d.y ?? 0), _ = typeof d == "object" && !!d.fixedWidth, B = xe.useRef({ tint: l, blur: s, optics: T, restHeight: S });
  B.current = { tint: l, blur: s, optics: T, restHeight: S };
  const G = xe.useRef(null);
  xe.useEffect(() => {
    var X;
    return (X = G.current) == null ? void 0 : X.call(G);
  }, [n, l, s, T, S]);
  const P = xe.useRef(null), H = xe.useRef(b);
  H.current = b;
  const me = xe.useRef(null), Ee = xe.useRef(n);
  xe.useEffect(() => {
    var Y;
    const X = Ee.current;
    Ee.current = n, X !== n && X !== "none" && n !== "none" && ((Y = me.current) == null || Y.call(me));
  }, [n]);
  const K = xe.useRef(p);
  return xe.useEffect(() => {
    var X;
    Object.is(K.current, p) || (K.current = p, (X = P.current) == null || X.call(P));
  }, [p]), xe.useEffect(() => {
    const X = w.current, Y = X == null ? void 0 : X.parentElement, U = X == null ? void 0 : X.getContext("2d"), ae = g ? null : co();
    if (!X || !Y || !U || !ae) return;
    const L = a === "clear";
    let I = 0, q = 0, se = !1, ue = null, Ge = null, Z = [1, 1, 1], Ae = [
      [1, 1, 1],
      [1, 1, 1]
    ], z = null, W = 1, k = null, we = !1, ve = 1, _e = !1, Oe = !1, he = !1, Ce = !1, Ze = !1;
    const ce = {
      canvas: document.createElement("canvas"),
      ctx: null,
      key: "",
      at: 0,
      stale: !0,
      /** The surface colour the picture was last filled with. */
      fill: "",
      // Where the glass and the page were when the picture was taken, and what the walk found:
      // elements pinned to the viewport, and whether everything else scrolls as one piece.
      size: "",
      lx: 0,
      ly: 0,
      sx: 0,
      sy: 0,
      pinned: [],
      /** Those of them the glass touched when the picture was taken, the only ones painted into it, and where, measured from the glass's place then. */
      painted: [],
      pins: [],
      rigid: !1,
      // A picture with room to spare (`slack`): how much each way (device px), the scale and offset
      // it was drawn at, and the part of the page it holds, measured from where the glass was.
      ex: 0,
      ey: 0,
      a: 1,
      d: 1,
      e: 0,
      f: 0,
      box: { left: 0, top: 0, right: 0, bottom: 0 },
      /** The size of the glass's canvas and the place the picture was read from, the last time it was. */
      read: "",
      /** A scroll asked for the frame being drawn: the page went by as one piece, nothing behind the glass changed. */
      scrolled: !1,
      timer: 0,
      /** The glass this one melted into when the picture was taken (COHESION): left out of it. */
      near: void 0
    }, _t = { x: 0, v: 0 }, Et = { x: 0, v: 0 }, At = { x: 0, v: 0 }, je = { x: 1, v: 0 }, et = { x: 0, v: 0 };
    let dt = [];
    const fe = [], He = (De, Kt, Xt, Wt) => {
      const Ct = `${Kt.toFixed(1)}|${Xt.toFixed(3)}|${Wt.toFixed(3)}`;
      if (fe[De] === Ct) return;
      fe[De] = Ct;
      const Jt = dt[De].el.style;
      Jt.setProperty("--glass-drop-x", `${Kt.toFixed(1)}px`), Jt.setProperty("--glass-drop-size", Xt.toFixed(3)), Jt.setProperty("--glass-drop-out", Wt.toFixed(3));
    };
    let Le = 0, qe = 0;
    const tt = [];
    let it = 0, ht = 0, gt = 0, mt = !1;
    const zt = () => {
      mt = !1, Ce ? (Et.v += zu.x, At.v += zu.y) : gt = x1;
    };
    let qt = 0, mn = 0, Zt = "", Gt = "", gn = "";
    const pn = (De) => {
      Zt !== De && (Zt = De, De ? Y.style.setProperty("--glass-bend", De) : Y.style.removeProperty("--glass-bend"));
    }, $t = () => 1 + 2 * Ow / Math.max(I, 1), de = {
      canvas: X,
      ctx: U,
      dirty: !0,
      visible: !1,
      // What this glass is, for the light of a press (see GLOW in engine.ts): one that swells is a
      // button and takes the flash of a press; one that holds still (a card) is a surface.
      button: y,
      // A button is pulled after the pointer that holds it (PULL); glass that holds still (a card) is not.
      pull: E && y,
      grow: 1,
      step: (De, Kt) => {
        if (Kt) {
          _t.x = Et.x = At.x = _t.v = Et.v = At.v = 0, et.x = se && R.current === "apart" ? 1 : 0, et.v = 0;
          for (const ut of tt)
            ut.x = et.x, ut.v = 0;
          return it = et.x ? 0 : 1, mn = Ce ? 1 : 0, ht = gt = qt = 0, mt = !1, pn(""), je.x = 1, de.grow = 1, ve !== 1 && (de.dirty = !0), ve = 1, !1;
        }
        const Xt = ht > 0;
        ht = Math.max(0, ht - De);
        const Wt = gt > 0;
        gt = Math.max(0, gt - De);
        const Ct = Ce || Xt || Wt ? 1 : 0, Jt = he || y && de.held === !0 || Xt, yt = Jt ? Math.min(v1, $t()) : Ct ? Math.min(zw, $t()) : 1, $e = ha(_t, Jt ? 1 : 0, Fa.press, De), an = ha(Et, Ct, Fa.hoverX, De), vn = ha(At, Ct, Fa.hoverY, De), Zn = ha(je, yt, Fa.press, De), ea = R.current === "apart" && de.visible && !he, wa = dt.length > 0;
        let st = se ? ha(et, ea ? 1 : 0, wa ? ea ? Fa.budBody : Fa.budIn : ea ? Fa.dropletOut : Fa.dropletIn, De) : !1;
        qe = wa && ea ? qe + De : 0;
        for (let ut = 0; ut < dt.length; ut++) {
          const lt = ea && qe >= Di.wait + (ut ? Di.lead + (ut - 1) * Di.stagger : 0);
          (ha(tt[ut] ?? (tt[ut] = { x: 0, v: 0 }), lt ? 1 : 0, lt ? Fa.budOut : Fa.budIn, De) || ea && !lt) && (st = !0);
        }
        it = Be(it + (ea ? -1 : 1) * De * 12), mt && (ea || et.x < w1) && zt(), qt = Be(qt + ((Xt ? 1 : 0) - qt) * Math.min(1, De * (Xt ? Qs.in : Qs.out))), !Xt && qt < 4e-3 && (qt = 0), mn = Be(mn + (Ct - mn) * Math.min(1, De * (Ct > mn ? Qs.even : Qs.back)));
        const Ne = qt * Qs.amount * 2 * y1;
        pn(qt ? `${(1 + Ne * (Et.x - mn) * q / Math.max(I, 1)).toFixed(4)} ${(1 + Ne * (At.x - mn)).toFixed(4)}` : ""), de.grow = je.x;
        const ct = 1 - ve > 4e-3;
        return ve = ct ? ve + (1 - ve) * Math.min(1, De * 14) : 1, $e || an || vn || Zn || st || Xt || Wt || mt || qt > 0 || ct || L && f && de.visible;
      },
      lens: (De) => {
        var Gn, Wn, bt, Tt;
        if (De) {
          I = Y.offsetWidth, q = Y.offsetHeight;
          const tn = getComputedStyle(Y), yn = (ft) => ft.endsWith("%") ? Math.min(I, q) * parseFloat(ft) / 100 : parseFloat(ft) || 0, xn = yn(tn.borderTopLeftRadius);
          ue = xn >= Math.min(I, q) / 2 - 0.5 ? null : xn;
          const Dn = [xn, yn(tn.borderTopRightRadius), yn(tn.borderBottomRightRadius), yn(tn.borderBottomLeftRadius)];
          Ge = ue !== null && Dn.some((ft) => Math.abs(ft - xn) > 0.01) ? Dn : null;
          const ln = se, Ln = R.current === "none" ? [] : [...Y.children].filter((ft) => ft.hasAttribute("data-glass-drop"));
          se = Ln.length > 0, dt = Ln.length > 1 ? Ln.map((ft) => ({ x: ft.offsetLeft + Y.clientLeft + ft.offsetWidth / 2 - I / 2, y: ft.offsetTop + Y.clientTop + ft.offsetHeight / 2 - q / 2, r: ft.offsetWidth / 2, el: ft })).sort((ft, rt) => ft.x - rt.x).slice(0, 4) : [], fe.length = 0, Le = dt.length ? Math.max(0, I / 2 - (dt[0].x - dt[0].r - Math.max(0, dt[1].x - dt[1].r - dt[0].x - dt[0].r))) : 0, se !== ln && ae.wake();
          const jt = ae.resolveColor(cc(Y.parentElement));
          if (Z = [jt[0], jt[1], jt[2]], L) {
            const ft = B.current.optics, rt = 0.2126 * Z[0] + 0.7152 * Z[1] + 0.0722 * Z[2], wt = (ft == null ? void 0 : ft.tintColor) || getComputedStyle(Y).getPropertyValue("--glass-tint").trim() || (rt > 0.5 ? "" : ((Gn = ft == null ? void 0 : ft.dark) == null ? void 0 : Gn.tintColor) ?? ""), Lt = wt ? ae.resolveColor(wt) : null, dn = Lt ? [Lt[0], Lt[1], Lt[2]] : rt > 0.5 ? [1, 1, 1] : [0, 0, 0], jn = 0.2126 * dn[0] + 0.7152 * dn[1] + 0.0722 * dn[2] > 0.5 ? "light" : "dark";
            Y.dataset.glassTone !== jn && (Y.dataset.glassTone = jn), we = jn === "dark", Ae = [dn, dn];
            const Tn = we ? { ...ft, ...ft == null ? void 0 : ft.dark } : ft, wn = Tn != null && Tn.borderColor && (Tn.borderAlpha ?? 0) > 0 ? ae.resolveColor(Tn.borderColor) : null;
            z = wn ? [[wn[0], wn[1], wn[2]], [wn[0], wn[1], wn[2]]] : null, W = wn ? Be(((Tn == null ? void 0 : Tn.borderAlpha) ?? 0) * wn[3]) : 1;
            const Xn = ((Tn == null ? void 0 : Tn.outlineAlpha) ?? 0) > 0 ? ae.resolveColor((Tn == null ? void 0 : Tn.outlineColor) || "#000000") : null;
            k = Xn ? { color: [Xn[0], Xn[1], Xn[2]], alpha: Be(((Tn == null ? void 0 : Tn.outlineAlpha) ?? 0) * Xn[3]) } : null, ve = 1, Oe = !0;
          } else {
            const ft = "glassReady" in Y.dataset, rt = Y.style.transition;
            Y.style.transition = "none", ft && delete Y.dataset.glassReady;
            const wt = getComputedStyle(Y), Lt = ae.resolveColor(wt.backgroundColor), dn = wt.borderTopStyle === "solid" && parseFloat(wt.borderTopWidth) || 0, jn = ae.resolveColor(wt.borderTopColor), Tn = wt.backgroundImage !== "none" || wt.borderTopStyle !== "solid" && wt.borderTopStyle !== "none";
            ft && (Y.dataset.glassReady = "", getComputedStyle(Y).backgroundColor), Y.style.transition = rt;
            const wn = Pr(Z, [Lt[0], Lt[1], Lt[2]], Lt[3]), Xn = dn > 0 && jn[3] > 0.02 ? Pr(wn, [jn[0], jn[1], jn[2]], jn[3]) : null;
            _e = Tn || Lt[3] < 0.02 && !Xn;
            const Nn = Oe ? Pr(Ae[0], Ae[1], ve) : wn, Ia = Oe && z ? Pr(z[0], z[1], ve) : Xn ?? wn, rn = Oe && (Nn.some((on, Aa) => Math.abs(on - wn[Aa]) > 4e-3) || !!z != !!Xn);
            Ae = [Nn, wn], z = Xn ? [Ia, Xn] : null, ve = rn ? 0 : 1, Oe = !0, rn && ae.wake();
          }
        }
        if (I < 2 || q < 2) return null;
        if (_e)
          return Ze && (Ze = !1, delete Y.dataset.glassReady), null;
        const Kt = Be(_t.x, -0.12, 1.15), Xt = Math.max(0.5, je.x), Wt = Rn(1, Math.min(v1, $t()), Kt) / Xt, Ct = q * y1 / Xt, Jt = dt.length > 0, yt = se ? Be(et.x, 0, Jt ? 1.2 : 1.06) : 0, $e = Jt ? Le * yt : q * (1 + Dw) * yt, an = Math.max(1, B.current.restHeight ?? q), vn = q / 2 * Wt + Ct * At.x, Zn = (I / 2 - q / 2) * Wt + Ct * Rn(Et.x - At.x, Et.x * 0.5, Bi(0, 0.15, yt)), ea = Jt ? Math.ceil((dt[dt.length - 1].x - (I / 2 - Le)) * Di.overshoot) + 2 : 0, wa = Math.max(I / 2 * Wt + Ct * Et.x, !Jt && yt > 1e-3 ? Zn + vn : 0), st = ((Wn = de.pulled) == null ? void 0 : Wn.sx) ?? 1, Ne = ((bt = de.pulled) == null ? void 0 : bt.sy) ?? 1, ct = st === 1 && Ne === 1 ? 0 : Math.max(I, q) <= kn.smallUntil ? kn.smallStretchMax : kn.stretchMax, ut = y ? Math.ceil(Pv(q) / 4) + 3 : 0, lt = B.current.optics, Kn = ((lt == null ? void 0 : lt.shadow) ?? 1) > 0, Ea = (y ? 34 : 34 * 0.6) * Math.max(0.05, (lt == null ? void 0 : lt.shadowSoftness) ?? 1) * 1.5, pt = ((y ? 22 : 22 * 0.5) * Math.max(0, (lt == null ? void 0 : lt.shadowOffset) ?? 1) * 1.6 + Ea) / $s, la = Kn && ((lt == null ? void 0 : lt.shadowSoftness) ?? 1) > 1 ? Math.ceil(an * Ea / $s) + 8 : 0, ma = (lt == null ? void 0 : lt.bendMode) !== "bezel" ? 0 : lt.bendDepth === void 0 ? Math.min(0.3 * Math.min(I, q), 36) : Be(lt.bendDepth) * Math.min(I, q) / 2, On = ma > 0 ? { depth: ma, bend: ((lt == null ? void 0 : lt.refraction) ?? 2) * 0.5 * ma, zoom: lt == null ? void 0 : lt.zoom, split: 0.2 * Math.max(0, (lt == null ? void 0 : lt.dispersion) ?? 0.6), shine: lt == null ? void 0 : lt.rimShine } : void 0, M = On && On.bend < 0 ? Math.ceil(-On.bend) + 2 : 0, A = Math.max(8, Math.ceil(wa * (1 + ct) - I / 2 + 2), ut, ea, la, M), J = Math.max(10, Math.ceil(vn * (1 + ct) - q / 2 + 2), ut, Math.ceil(la / 3), M), ee = Math.max(Kn ? Math.round(an * Math.max(0.8, pt + 0.08) + 4) + (la ? 8 : 0) : J, M), N = J + (C > 0 || O > 0 ? (Hd - (Math.ceil(q) + J + ee) % Hd) % Hd : 0), te = C > 0 && !_ ? (qd - (Math.ceil(I) + 2 * A) % qd) % qd : 0, le = `${A + I / 2}px ${N + q / 2}px`, ye = st === 1 && Ne === 1 ? "" : `${(1 / st).toFixed(6)} ${(1 / Ne).toFixed(6)}`;
        (ye !== Gt || ye && le !== gn) && (X.style.transformOrigin = gn = le, X.style.scale = Gt = ye);
        const Me = Y.getBoundingClientRect(), Te = Be(_t.x), Re = an / $s, ze = Rn($s * 0.42, 62, Te), Ue = ue === null ? 999 : ue * (vn / (q / 2)), Ke = Ge ? Ge.map((tn) => tn * (vn / (q / 2))) : void 0, { tint: at, blur: Yt, optics: Se } = B.current, fn = Math.max(Be((Se == null ? void 0 : Se.light) ?? 1, 0, 3), 1e-4), sn = q * 0.34 * Ne * Bi(0, 0.15, yt) * (1 - Bi(0.8, 1, yt)), en = Math.hypot(vn * Ne, $e * Wt * st / 2) - vn * Ne, Dt = Jt ? dt.flatMap((tn, yn) => {
          var jt;
          const xn = Math.min(((jt = tt[yn]) == null ? void 0 : jt.x) ?? 0, 1 + Di.overshoot), Dn = Rn(Di.seed, 1, Bi(0, Math.min(1, Di.grown + yn * Di.grownStep), xn)), ln = Rn(Rn(dt[0].x, tn.x, Be(Di.from)), tn.x, xn);
          if (He(yn, ln - tn.x, Dn, Be(xn)), xn <= 1e-3) return [];
          const Ln = an * Di.softness * Bi(0, 0.15, xn) * (1 - Bi(0.8, 1, xn));
          return [{ x: ln, y: tn.y, r: tn.r * Dn, k: Ln * (1 - 0.6 * it) }];
        }) : void 0;
        return {
          // The canvas is placed against the padding box; the glass is measured on the border box.
          left: -A - Y.clientLeft,
          top: -N - Y.clientTop,
          width: I + 2 * A + te,
          height: q + N + ee,
          unit: Re,
          cx: A + I / 2,
          cy: N + q / 2,
          hx: ((I / 2 - $e / 2) * Wt + Ct * Et.x) * st,
          hy: vn * Ne,
          radius: Ue,
          corners: Ke,
          bodyX: -$e / 2 * Wt * st,
          droplets: Dt,
          droplet: !Jt && yt > 1e-3 ? {
            x: Zn * st,
            r: vn * Ne,
            k: Rn(sn, Math.min(sn, 4 * en), it)
          } : void 0,
          // Shading bands deeper than a square corner would meet in diagonal seams: the bevel
          // stays within the corner, and the bend keeps the depth it has on a pill.
          bevel: (ue === null ? ze : Math.min(ze, Ue / Re * 1.2)) * Math.max(0.05, (Se == null ? void 0 : Se.bevel) ?? 1),
          band: ue === null || se ? void 0 : ze * 0.35 * Math.max(0.05, (Se == null ? void 0 : Se.bendDepth) ?? 1),
          shadow: 0.12 * Rn(0.55, 1, Te) * Math.max(0, (Se == null ? void 0 : Se.shadow) ?? 1) / fn,
          shadowSoftness: 34 * Rn(0.6, 1, Te) * Math.max(0.05, (Se == null ? void 0 : Se.shadowSoftness) ?? 1),
          shadowOffset: 22 * Rn(0.5, 1, Te) * Math.max(0, (Se == null ? void 0 : Se.shadowOffset) ?? 1),
          shadowFlush: Se == null ? void 0 : Se.shadowFlush,
          strength: fn,
          tune: Se && {
            rim: Se.rim,
            rimWidth: Se.rimWidth,
            fresnel: Se.fresnel,
            inner: Se.inner,
            reflection: Se.reflection,
            caustic: Se.caustic,
            mirror: Se.mirror,
            bendCurve: Se.bendCurve,
            bendDepth: Se.bendDepth,
            saturation: Se.saturation,
            frostEdge: Se.frostEdge
          },
          color: Pr(Ae[0], Ae[1], ve),
          border: z ? Pr(z[0], z[1], ve) : void 0,
          borderAlpha: L ? W : void 0,
          borderWidth: L ? Se == null ? void 0 : Se.borderWidth : void 0,
          outline: L && k ? { ...k, width: Math.max(0, (Se == null ? void 0 : Se.outlineWidth) ?? 1) } : void 0,
          surface: Z,
          edgeClear: 0.2,
          cursorLight: (Se == null ? void 0 : Se.cursorLight) ?? !0,
          pointerLight: !0,
          // What the rim of clear glass mirrors: the page around it. Tinted glass mirrors nothing.
          reflection: L ? {
            height: an,
            live: f,
            paint: (tn, yn) => {
              const xn = Y.getBoundingClientRect(), Dn = { left: xn.left + (xn.width - I) / 2 - A, top: xn.top + (xn.height - q) / 2 - N, width: I + 2 * A + te, height: q + N + ee };
              Vv(tn, (u ? Y.closest(u) : null) ?? document.body, Dn, yn, {
                skip: (ln) => ln === Y || ln.hasAttribute("data-glass-skip") || !!h && ln.matches(h),
                onStale: Ye
              });
            }
          } : void 0,
          refraction: L ? {
            paint: (tn) => {
              tn.translate(A, N);
              const yn = Tw(Z), xn = yn !== ce.fill;
              ce.fill = yn, tn.fillStyle = yn, tn.fillRect(-A, -N, I + 2 * A + te, q + N + ee);
              const Dn = (u ? Y.closest(u) : null) ?? document.body, ln = Y.getBoundingClientRect(), Ln = ln.left + (ln.width - I) / 2, jt = ln.top + (ln.height - q) / 2, ft = tn.canvas, rt = `${ft.width}:${ft.height}:${Math.round(Ln * 2)}:${Math.round(jt * 2)}:${Math.round(scrollX)}:${Math.round(scrollY)}`, wt = performance.now();
              ce.ctx || (ce.ctx = ce.canvas.getContext("2d"));
              const Lt = { left: Ln - A, top: jt - N, right: Ln + I + A, bottom: jt + q + ee }, dn = Ln - ce.lx + scrollX - ce.sx, jn = jt - ce.ly + scrollY - ce.sy, Tn = ce.pinned.filter((Ft) => {
                const Yn = Ft.getBoundingClientRect();
                return Yn.width > 0 && Yn.height > 0 && Yn.right > Lt.left && Yn.left < Lt.right && Yn.bottom > Lt.top && Yn.top < Lt.bottom;
              }), wn = scrollX === ce.sx && scrollY === ce.sy ? Tn.every((Ft) => ce.painted.includes(Ft)) : ce.rigid && !Tn.length && !ce.pins.some((Ft) => Ft.right > dn - A && Ft.left < dn + I + A && Ft.bottom > jn - N && Ft.top < jn + q + ee), Xn = !f && wn && ce.size === `${ft.width}:${ft.height}` && Math.abs(dn) < 0.05 && Math.abs(jn) < 0.05, Nn = tn.getTransform(), Ia = rt !== ce.key, rn = !f && ce.ex + ce.ey > 0 && wn && Nn.a === ce.a && Nn.d === ce.d && dn - A > ce.box.left - 0.05 && jn - N > ce.box.top - 0.05 && dn + I + A < ce.box.right + 0.05 && jn + q + ee < ce.box.bottom + 0.05, on = ce.scrolled;
              ce.scrolled = !1, ce.near !== de.near && (ce.near = de.near, ce.stale = !0);
              const Aa = wt - ce.at > (f ? 12 : 120), Qa = Xn && on, Ra = !!ce.ctx && (ce.stale || (rn ? xn : Ia && !Xn || Aa && !Qa));
              if (clearTimeout(ce.timer), ce.timer = 0, ce.ctx && Ra) {
                ce.stale = !1, ce.key = rt, ce.at = wt, ce.size = `${ft.width}:${ft.height}`, ce.lx = Ln, ce.ly = jt, ce.sx = scrollX, ce.sy = scrollY;
                const Ft = f ? 0 : C, Yn = f ? 0 : O, xi = Math.round(Ft * Nn.a), si = Math.round(Yn * Nn.d);
                ce.ex = xi, ce.ey = si, ce.a = Nn.a, ce.d = Nn.d, ce.e = Nn.e, ce.f = Nn.f, ce.box = { left: -A - Ft, top: -N - Yn, right: I + A + Ft, bottom: q + ee + Yn };
                const Bl = { left: Lt.left - Ft, top: Lt.top - Yn, right: Lt.right + Ft, bottom: Lt.bottom + Yn };
                (ce.canvas.width !== ft.width + 2 * xi || ce.canvas.height !== ft.height + 2 * si) && (ce.canvas.width = ft.width + 2 * xi, ce.canvas.height = ft.height + 2 * si);
                const Ha = ce.ctx;
                Ha.setTransform(1, 0, 0, 1, 0, 0), Ha.clearRect(0, 0, ce.canvas.width, ce.canvas.height), Ha.setTransform(Nn.a, Nn.b, Nn.c, Nn.d, Nn.e + xi, Nn.f + si);
                const ua = { pinned: [], touched: !1, loose: !1 };
                uc(Ha, Dn, {
                  origin: { left: Ln, top: jt },
                  region: Bl,
                  // (What is pinned to the viewport is pictured where the glass itself is, not in the room around it.)
                  pinnedIn: Lt,
                  skip: (Oa) => {
                    var Vn;
                    return Oa === Y || Oa.hasAttribute("data-glass-skip") || !!((Vn = de.near) != null && Vn.includes(Oa)) || !!h && Oa.matches(h);
                  },
                  onStale: () => {
                    ce.stale = !0, de.dirty = !0, ae.wake();
                  },
                  found: ua
                }), ce.pinned = ua.pinned, ce.rigid = !ua.loose, ce.painted = [], ce.pins = [];
                for (const Oa of ua.touched ? ua.pinned : []) {
                  const Vn = Oa.getBoundingClientRect();
                  Vn.width > 0 && Vn.height > 0 && Vn.right > Lt.left && Vn.left < Lt.right && Vn.bottom > Lt.top && Vn.top < Lt.bottom && (ce.painted.push(Oa), ce.pins.push({ left: Vn.left - Ln, top: Vn.top - jt, right: Vn.right - Ln, bottom: Vn.bottom - jt }));
                }
              }
              tn.save(), tn.setTransform(1, 0, 0, 1, 0, 0);
              const ri = rn && !Ra, bi = ri ? -Math.round(ce.ex + ce.a * dn + ce.e - Nn.e) : -ce.ex, Un = ri ? -Math.round(ce.ey + ce.d * jn + ce.f - Nn.f) : -ce.ey;
              tn.drawImage(ce.canvas, bi, Un), tn.restore(), (ri ? !Xn || !on && wt - ce.at > Iu.after : Qa && Aa && !Ra) && Nw(
                (Ft) => ce.timer = Ft,
                () => {
                  ce.stale = !0, de.repaint = !0, ae.wake();
                }
              );
              const Li = `${ft.width}:${ft.height}:${bi}:${Un}`, Ui = Li !== ce.read;
              return ce.read = Li, ri && Ui && (Iv = wt), Ra || xn || Ui;
            },
            refract: Rn(44, 37, Te) * Math.max(0, (Se == null ? void 0 : Se.refraction) ?? 1),
            magnify: Math.max(0, (Se == null ? void 0 : Se.magnify) ?? 0),
            dispersion: Math.max(0, (Se == null ? void 0 : Se.dispersion) ?? 0.12),
            blurCenter: Math.max(0, (Se == null ? void 0 : Se.clearBlur) ?? 0.35),
            blurEdge: Math.max(0, (Se == null ? void 0 : Se.clearBlurEdge) ?? 2.2),
            frost: Be(we ? ((Tt = Se == null ? void 0 : Se.dark) == null ? void 0 : Tt.tint) ?? at : at),
            blur: Yt,
            blurMix: Se == null ? void 0 : Se.frostMix,
            radial: (Se == null ? void 0 : Se.bendMode) === "radial" ? 0.065 * Math.max(0, (Se == null ? void 0 : Se.refraction) ?? 1) : void 0,
            bezel: On
          } : void 0,
          screenX: Me.left + Me.width / 2,
          screenY: Me.top + Me.height / 2,
          // The host's scale on screen (its own and its ancestors'), without a pull's stretch, which the canvas undoes.
          scale: Me.width / Math.max(I * st, 1e-3)
        };
      },
      drawn: () => {
        Ze || (Ze = !0, Y.dataset.glassReady = "");
      },
      lost: () => {
        delete Y.dataset.glassReady, de.grow = 1;
      }
    }, Xe = () => Y.matches(":disabled, [aria-disabled='true']"), Ye = () => {
      de.dirty = !0, ae.wake();
    };
    G.current = Ye, me.current = () => {
      !y || Y.matches(":disabled") || (se && R.current === "merged" && et.x >= w1 ? mt = !0 : zt(), Ye());
    }, P.current = () => {
      !y || Y.matches(":disabled") || (Ce && (Et.v += zu.x, At.v += zu.y), ht = Math.max(0, H.current ?? x1), ae.light(de), Ye());
    }, b1.set(Y, () => {
      ae.light(de), Ye();
    });
    const St = () => b1.delete(Y), Ot = () => {
      !y || Xe() || (he = !0, ae.wake());
    }, nt = () => {
      he = !1, ae.wake();
    }, Ve = (De) => {
      !y || De.pointerType !== "mouse" || Xe() || (Ce = !0, Ye());
    }, oe = () => {
      he = !1, Ce = !1, Ye();
    }, be = (m ? Y.closest(m) : null) ?? Y;
    be !== Y && (de.pressArea = be), be.addEventListener("pointerdown", Ot), be.addEventListener("pointerup", nt), be.addEventListener("pointercancel", nt), be.addEventListener("pointerenter", Ve), be.addEventListener("pointerleave", oe);
    const Qe = new IntersectionObserver(([De]) => {
      de.visible = De.isIntersecting, Ye();
    });
    Qe.observe(Y);
    const vt = new ResizeObserver(Ye);
    vt.observe(Y), Y.addEventListener("glass-measure", Ye);
    const Mt = new MutationObserver(Ye);
    Mt.observe(Y, {
      childList: !0,
      attributes: !0,
      attributeFilter: ["class", "disabled", "aria-pressed", "aria-checked", "aria-selected", "aria-expanded", "data-state"]
    });
    const kt = (De) => {
      const Kt = De.target instanceof Element ? De.target : null;
      if (!Kt) ce.scrolled = !0;
      else if (Kt.contains(Y)) ce.stale = !0;
      else {
        const Xt = Kt.getBoundingClientRect(), Wt = X.getBoundingClientRect();
        if (!(Xt.right > Wt.left && Xt.left < Wt.right && Xt.bottom > Wt.top && Xt.top < Wt.bottom)) return;
      }
      de.repaint = !0, ae.wake();
    };
    return L && addEventListener("scroll", kt, { passive: !0, capture: !0 }), ae.add(de), () => {
      ae.remove(de), clearTimeout(ce.timer), U.clearRect(0, 0, X.width, X.height), Qe.disconnect(), vt.disconnect(), Y.removeEventListener("glass-measure", Ye), Mt.disconnect(), removeEventListener("scroll", kt, { capture: !0 }), be.removeEventListener("pointerdown", Ot), be.removeEventListener("pointerup", nt), be.removeEventListener("pointercancel", nt), be.removeEventListener("pointerenter", Ve), be.removeEventListener("pointerleave", oe), delete Y.dataset.glassReady, delete Y.dataset.glassTone, Y.style.removeProperty("--glass-bend");
      for (const De of dt) for (const Kt of ["--glass-drop-x", "--glass-drop-size", "--glass-drop-out"]) De.el.style.removeProperty(Kt);
      X.style.scale = "", G.current = null, P.current = null, me.current = null, St();
    };
  }, [a, u, f, C, O, _, h, m, g, y, E]), /* @__PURE__ */ re.jsxs(re.Fragment, { children: [
    /* @__PURE__ */ re.jsx(Qv, {}),
    /* @__PURE__ */ re.jsx(
      "canvas",
      {
        ref: w,
        "aria-hidden": !0,
        style: { position: "absolute", zIndex: -1, maxWidth: "none", pointerEvents: "none", width: 0, height: 0 }
      }
    )
  ] });
}
const Ma = {
  span: 420,
  reach: 1.15,
  peek: 0.08,
  tight: 28,
  pull: 0.16,
  falloff: 0.45,
  haze: 16,
  crest: 22,
  trough: 8,
  wake: 14,
  split: 2
}, kw = 120, Lw = `#version 300 es
in vec2 aPos;
out vec2 vUV;
void main() {
  vUV = aPos * 0.5 + 0.5;
  vUV.y = 1.0 - vUV.y;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`, Uw = `#version 300 es
precision highp float;
in vec2 vUV;
out vec4 outColor;
uniform sampler2D uPage;
uniform vec2  uRes;     // the field, CSS px
uniform float uDpr;
uniform vec2  uO;       // the point, CSS px from the field's top left
uniform float uSpan;    // the length the lean is measured by, CSS px
uniform float uReach;   // where the field ends, CSS px from the point
uniform float uScale;   // 0..1, how hard the page moves, by the span
uniform float uGather;  // 0..1, pull towards the point (a lean its caller drives: up to 2)
uniform float uHaze;    // 0..1, how much the gather softens
uniform float uFront;   // the crest, CSS px from the point
uniform float uWidth;   // crest half-width, CSS px
uniform float uRing;    // 0..1, ripple strength (fades as it travels)
uniform vec2  uLean;    // the pull at the point, and the share of the span it fades over
uniform vec4  uWave;    // the haze, the crest, the trough and the wake, CSS px
uniform float uSplit;   // how far apart the colours are read at the crest, CSS px
uniform vec4  uKeep;    // what is left as it is: its centre and its half size, CSS px (no size: nothing is)
uniform float uKeepR;   // its corner radius, CSS px

vec4 page(vec2 p, float lod) {
  return textureLod(uPage, clamp(p / uRes, vec2(0.0), vec2(1.0)), lod);
}

vec4 soft(vec2 p, float r) {
  if (r < 0.4) return page(p, 0.0);
  float lod = max(0.0, log2(r * uDpr / 5.0));
  vec4 acc = page(p, lod);
  for (int i = 1; i < 16; i++) {
    float fi = float(i);
    float a = fi * 2.39996;
    acc += page(p + vec2(cos(a), sin(a)) * sqrt(fi / 16.0) * r, lod);
  }
  return acc / 16.0;
}

void main() {
  vec2 px = vUV * uRes;
  vec2 d = px - uO;
  float dist = length(d);
  vec2 dir = dist > 0.001 ? d / dist : vec2(0.0);
  // The field ends where nothing is moved any more: past it the page itself shows.
  float within = 1.0 - smoothstep(0.6 * uReach, uReach, dist);

  // Gather: read further out near the point, so the page there is drawn in towards it. The
  // softening rings it: the point is where something is about to stand, and the blur comes in around it.
  float near = exp(-dist / (uLean.y * uSpan));
  vec2 move = d * uGather * uLean.x * near;
  float blur = uHaze * uWave.x * uScale * near * near * smoothstep(48.0, 48.0 + 0.22 * uSpan, dist);

  // The crest pushes the page on as it passes and a weaker trough behind it pulls back, so the
  // surface ripples and springs flat. It runs out of the point, every way alike.
  float u = (dist - uFront) / uWidth;
  float crest = exp(-u * u);
  float trough = exp(-pow((u + 2.6) / 1.4, 2.0));
  move -= dir * (crest * uWave.y - trough * uWave.z) * uRing * uScale;
  // Heaviest just behind the crest, easing out ahead of it and over a longer run behind.
  blur += uWave.w * uScale * uRing * exp(-pow((u * 0.5 + 0.2) / 0.9, 2.0));

  move *= within;
  blur *= within;

  // The picture shows only where it differs from the page under it.
  float shown = smoothstep(0.2, 1.2, length(move) + blur);
  // What was pressed is left as it is, live: the page leans in around it.
  if (uKeep.z > 0.0) {
    vec2 q = abs(px - uKeep.xy) - uKeep.zw + uKeepR;
    shown *= smoothstep(-0.5, 0.5, length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uKeepR);
  }
  // Where it does not show, the picture is not read at all. (Only this: the lines above stay as
  // they are written. Keeping the ripple's own lines for when a ripple runs would spare three
  // exponentials a pixel, and the compiler then rounds one value in two million another way.)
  if (shown <= 0.0) {
    outColor = vec4(0.0);
    return;
  }

  vec2 sp = px + move;
  vec4 col = soft(sp, blur);

  // A hairline of colour either side of the crest, as soft as the page around it.
  float split = crest * uRing * uSplit * uScale * within;
  if (split > 0.3) {
    float lod = max(0.0, log2(blur * uDpr / 5.0));
    col.r = page(sp + dir * split, lod).r;
    col.b = page(sp - dir * split, lod).b;
  }

  outColor = vec4(col.rgb * shown, shown);
}`, Ou = 0.19;
function Fw(a, n, l, s) {
  const u = (h) => h * a * Math.exp(-h / l) + n * Math.exp(-2 * h / l);
  if (a * l / Math.E + n * Math.exp(-96 / l) < Ou) return 0;
  if (u(s) >= Ou) return s;
  let f = Math.min(l, s);
  if (u(f) < Ou) return f;
  let d = s;
  for (let h = 0; h < 24; h++) {
    const m = (f + d) / 2;
    u(m) >= Ou ? f = m : d = m;
  }
  return d;
}
let Ir;
function Zv() {
  if (Ir !== void 0) return Ir;
  Ir = null;
  const a = document.createElement("canvas"), n = a.getContext("webgl2", { alpha: !0, premultipliedAlpha: !0, antialias: !1 }), l = document.createElement("canvas"), s = l.getContext("2d");
  if (!n || !s) return null;
  const u = (y, p) => {
    const b = n.createShader(y);
    return b ? (n.shaderSource(b, p), n.compileShader(b), b) : null;
  }, f = u(n.VERTEX_SHADER, Lw), d = u(n.FRAGMENT_SHADER, Uw), h = n.createProgram();
  if (!f || !d || !h) return null;
  if (n.attachShader(h, f), n.attachShader(h, d), n.linkProgram(h), !n.getProgramParameter(h, n.LINK_STATUS)) {
    for (const y of [f, d]) n.getShaderParameter(y, n.COMPILE_STATUS) || console.warn("[liquid-glass] gather shader failed to compile", n.getShaderInfoLog(y));
    return null;
  }
  n.useProgram(h), n.bindBuffer(n.ARRAY_BUFFER, n.createBuffer()), n.bufferData(n.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), n.STATIC_DRAW);
  const m = n.getAttribLocation(h, "aPos");
  n.enableVertexAttribArray(m), n.vertexAttribPointer(m, 2, n.FLOAT, !1, 0, 0), n.uniform1i(n.getUniformLocation(h, "uPage"), 0);
  const g = {};
  for (const y of ["uRes", "uDpr", "uO", "uSpan", "uReach", "uScale", "uGather", "uHaze", "uFront", "uWidth", "uRing", "uLean", "uWave", "uSplit", "uKeep", "uKeepR"]) g[y] = n.getUniformLocation(h, y);
  return a.setAttribute("aria-hidden", "true"), a.setAttribute("data-glass-skip", ""), a.setAttribute("data-glass-gather", ""), a.style.cssText = "position:fixed;z-index:2147482999;pointer-events:none;margin:0", a.addEventListener("webglcontextlost", () => {
    ai == null || ai.end(), Ir = null;
  }), Ir = { canvas: a, gl: n, at: g, tex: null, tw: 0, th: 0, picture: l, ctx: s }, Ir;
}
let ai = null;
function Hw(a, n, l, s) {
  if (!qw()) return null;
  const u = co(), f = Zv();
  if (!u || !f) return null;
  const { canvas: d, gl: h, at: m, picture: g, ctx: y } = f, p = Math.max(120, n.span ?? Ma.span), b = p * Ma.reach, E = Math.max(0, Math.floor(a.x - b)), S = Math.max(0, Math.ceil(n.above ?? 0), Math.floor(a.y - b)), T = Math.min(innerWidth, Math.ceil(a.x + b)), w = Math.min(innerHeight, Math.ceil(a.y + b)), R = T - E, C = w - S;
  if (R < 8 || C < 8) return null;
  const O = Math.min(2, devicePixelRatio || 1), _ = (ai == null ? void 0 : ai.gather) ?? 0;
  ai == null || ai.end();
  const B = (k) => {
    var we;
    return k.hasAttribute("data-glass-skip") || !!((we = n.skip) != null && we.call(n, k));
  };
  let G = !1;
  const P = () => {
    G = !1, y.setTransform(O, 0, 0, O, 0, 0), y.fillStyle = cc(document.body), y.fillRect(0, 0, R, C), uc(y, document.body, { origin: { left: E, top: S }, region: { left: E, top: S, right: T, bottom: w }, skip: B, onStale: () => void (G = !0) }), h.texSubImage2D(h.TEXTURE_2D, 0, 0, 0, h.RGBA, h.UNSIGNED_BYTE, g), h.generateMipmap(h.TEXTURE_2D);
  }, H = () => document.getAnimations().some((k) => {
    var _e;
    if (k.playState !== "running") return !1;
    const we = (_e = k.effect) == null ? void 0 : _e.target;
    if (!we) return !1;
    for (let Oe = we; Oe; Oe = Oe.parentElement) if (B(Oe)) return !1;
    const ve = we.getBoundingClientRect();
    return ve.width > 0 && ve.height > 0 && ve.right > E && ve.left < T && ve.bottom > S && ve.top < w;
  });
  g.width = Math.round(R * O), g.height = Math.round(C * O), d.width = g.width, d.height = g.height, d.style.left = `${E}px`, d.style.top = `${S}px`, d.style.width = `${R}px`, d.style.height = `${C}px`, h.viewport(0, 0, d.width, d.height), h.activeTexture(h.TEXTURE0), !f.tex || f.tw !== g.width || f.th !== g.height ? (f.tex && h.deleteTexture(f.tex), f.tex = h.createTexture(), h.bindTexture(h.TEXTURE_2D, f.tex), h.texParameteri(h.TEXTURE_2D, h.TEXTURE_WRAP_S, h.CLAMP_TO_EDGE), h.texParameteri(h.TEXTURE_2D, h.TEXTURE_WRAP_T, h.CLAMP_TO_EDGE), h.texParameteri(h.TEXTURE_2D, h.TEXTURE_MAG_FILTER, h.LINEAR), h.texParameteri(h.TEXTURE_2D, h.TEXTURE_MIN_FILTER, h.LINEAR_MIPMAP_LINEAR), h.texStorage2D(h.TEXTURE_2D, Math.floor(Math.log2(Math.max(g.width, g.height))) + 1, h.RGBA8, g.width, g.height), f.tw = g.width, f.th = g.height) : h.bindTexture(h.TEXTURE_2D, f.tex), P();
  let me = performance.now();
  const Ee = Be(p / 600, 0.25, 1), K = 0.5 * b / Math.sqrt(Ma.tight);
  h.uniform2f(m.uRes, R, C), h.uniform1f(m.uDpr, O), h.uniform2f(m.uO, a.x - E, a.y - S), h.uniform1f(m.uSpan, p), h.uniform1f(m.uReach, b), h.uniform1f(m.uScale, Ee), h.uniform1f(m.uWidth, K);
  const X = Ma.pull, Y = Ma.falloff * p, U = (n.haze ?? Ma.haze) * Ee;
  h.uniform2f(m.uLean, X, Ma.falloff), h.uniform4f(m.uWave, n.haze ?? Ma.haze, Ma.crest, Ma.trough, Ma.wake), h.uniform1f(m.uSplit, Ma.split);
  const ae = n.keep && parseFloat(getComputedStyle(n.keep).borderTopLeftRadius) || 0;
  let L = "";
  const I = () => {
    var ve;
    const k = (ve = n.keep) == null ? void 0 : ve.getBoundingClientRect(), we = k ? `${k.left},${k.top},${k.width},${k.height}` : "";
    !k || we === L || (L = we, h.uniform4f(m.uKeep, k.left + k.width / 2 - E, k.top + k.height / 2 - S, k.width / 2, k.height / 2), h.uniform1f(m.uKeepR, Math.min(k.width / 2, k.height / 2, ae)));
  };
  h.uniform4f(m.uKeep, 0, 0, 0, 0), h.uniform1f(m.uKeepR, 0), I();
  const q = performance.now();
  let se = !1, ue = () => {
  };
  const Ge = () => {
    se || (se = !0, ue(), removeEventListener("scroll", Z, { capture: !0 }), removeEventListener("resize", Ge), d.remove(), ai === Ae && (ai = null));
  }, Z = () => {
    s != null && s() || Ge();
  }, Ae = { end: Ge, gather: _ };
  ai = Ae;
  let z = !0;
  const W = () => {
    var ce;
    if (se) return !1;
    const k = performance.now();
    s != null && s() || (G ? P() : k - me >= kw && (me = k, H() && P())), (ce = n.keep) != null && ce.isConnected && !(s != null && s()) && I();
    const we = l(k - q, _, b);
    if (!we)
      return Ge(), !1;
    Ae.gather = we.gather;
    const ve = we.ring > 0 ? b : Fw(Math.abs(we.gather) * X, Math.abs(we.haze) * U, Y, b);
    if (ve <= 0)
      return z || (z = !0, h.clearColor(0, 0, 0, 0), h.clear(h.COLOR_BUFFER_BIT)), !0;
    z = !1, h.uniform1f(m.uGather, we.gather), h.uniform1f(m.uHaze, we.haze), h.uniform1f(m.uFront, we.front), h.uniform1f(m.uRing, we.ring), h.clearColor(0, 0, 0, 0), h.clear(h.COLOR_BUFFER_BIT);
    const _e = Math.max(0, Math.floor((a.x - E - ve - 1) * O)), Oe = Math.min(d.width, Math.ceil((a.x - E + ve + 1) * O)), he = Math.max(0, Math.floor((a.y - S - ve - 1) * O)), Ce = Math.min(d.height, Math.ceil((a.y - S + ve + 1) * O)), Ze = Oe - _e < d.width || Ce - he < d.height;
    return Ze && (h.enable(h.SCISSOR_TEST), h.scissor(_e, d.height - Ce, Math.max(0, Oe - _e), Math.max(0, Ce - he))), h.drawArrays(h.TRIANGLES, 0, 3), Ze && h.disable(h.SCISSOR_TEST), !0;
  };
  return addEventListener("scroll", Z, { capture: !0, passive: !0 }), addEventListener("resize", Ge), h.clearColor(0, 0, 0, 0), h.clear(h.COLOR_BUFFER_BIT), document.body.appendChild(d), ue = u.drive(W), { end: Ge, canvas: d };
}
function qw() {
  return typeof window > "u" || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches ? !1 : !!co() && !!Zv();
}
const S1 = 2;
function Gw(a, n = {}) {
  let l = 0, s = 0, u = 0, f = 0, d = !1;
  const h = Hw(
    a,
    n,
    (m, g, y) => ({ gather: l, haze: s, front: u * y, ring: f }),
    () => d
  );
  return h && {
    lean: (m, g = m) => {
      l = Be(m, 0, S1), s = Be(g);
    },
    ripple: (m, g) => {
      u = Be(m), f = Be(g, 0, S1);
    },
    still: () => void (d = !0),
    end: h.end,
    canvas: h.canvas
  };
}
const M1 = {
  colorful: {
    colors: [
      [255, 201, 21],
      [126, 196, 255],
      [180, 40, 230],
      [235, 100, 160],
      [255, 176, 122],
      [154, 160, 255],
      [127, 217, 238]
    ],
    ahead: [255, 122, 182],
    behind: [90, 190, 255]
  },
  green: {
    colors: [
      [53, 186, 0],
      [140, 235, 90],
      [0, 196, 110],
      [190, 250, 130],
      [40, 160, 60],
      [110, 225, 160],
      [90, 210, 40]
    ],
    ahead: [196, 255, 120],
    behind: [0, 150, 70]
  }
};
function jw(a) {
  const n = {
    type: a,
    anticipation: 0.5,
    travel: 2.28,
    launchGap: 0,
    linger: -0.35,
    rimFade: 3.03,
    returnSpeed: 1.45,
    pull: 24,
    inhale: 56,
    gatherGlow: 0.33,
    gatherDots: 1,
    amplitude: 34,
    lensWidth: 150,
    aberration: 0.78,
    swell: 22,
    blur: 18,
    blurAhead: 90,
    blurBehind: 240,
    lead: 130,
    tail: 300,
    strength: 0.92,
    rimWidth: 14,
    rimUnevenness: 1,
    rimStrength: 0.82,
    rimSoftness: 343,
    cornerRadius: 62,
    rimPulse: 0.6,
    hairlineWidth: 1.5,
    hairlineOpacity: 0.9,
    hairlineWhite: 0.95,
    hairlineLinger: 0.47,
    hairlineFade: 3,
    orientation: 0.5,
    particleCount: 64,
    particleSize: 1.8,
    particleReach: 150,
    particleFlight: 30,
    particleGap: 24,
    particleLife: 2.19,
    particleSpread: 1,
    palette: M1.colorful
  };
  return a !== "center" ? n : {
    ...n,
    anticipation: 0.25,
    travel: 3.43,
    rimFade: 2.51,
    hairlineLinger: 0.96,
    strength: 0.6,
    rimStrength: 0.6,
    aberration: 0,
    gatherGlow: 0,
    gatherDots: 0,
    particleCount: 89,
    particleLife: 3.93,
    particleSpread: 0.64,
    palette: M1.green,
    cornerRadius: 48,
    pull: 14.4,
    inhale: 33.6,
    amplitude: 20.4,
    lensWidth: 90,
    swell: 13.2,
    blur: 10.8,
    blurAhead: 54,
    blurBehind: 144,
    lead: 78,
    tail: 180,
    rimSoftness: 205.8,
    particleReach: 90,
    particleFlight: 18,
    particleGap: 11
  };
}
function Kv(a) {
  return a.anticipation + Math.max(a.travel * 0.6, a.linger + a.rimFade, a.linger + a.hairlineLinger + a.hairlineFade, a.particleLife);
}
function Bh(a, n, l, s) {
  const u = (f, d, h) => {
    const m = 1 - f;
    return 3 * m * m * f * d + 3 * m * f * f * h + f * f * f;
  };
  return (f) => {
    if (f <= 0) return 0;
    if (f >= 1) return 1;
    let d = 0, h = 1;
    for (let m = 0; m < 24; m++) {
      const g = (d + h) / 2;
      u(g, a, l) < f ? d = g : h = g;
    }
    return u((d + h) / 2, n, s);
  };
}
const Wv = Bh(0.22, 1, 0.36, 1);
let Zs = [0.22, 1, 0.36, 1], T1 = Wv;
function Xw(a) {
  const n = a.easeX1 ?? 0.22, l = a.easeY1 ?? 1, s = a.easeX2 ?? 0.36, u = a.easeY2 ?? 1;
  return n === 0.22 && l === 1 && s === 0.36 && u === 1 ? Wv : ((n !== Zs[0] || l !== Zs[1] || s !== Zs[2] || u !== Zs[3]) && (Zs = [n, l, s, u], T1 = Bh(Math.min(Math.max(n, 0), 1), l, Math.min(Math.max(s, 0), 1), u)), T1);
}
const A1 = Bh(0.42, 0, 0.58, 1), Ta = (a, n, l) => {
  const s = Math.min(Math.max((l - a) / (n - a), 0), 1);
  return s * s * (3 - 2 * s);
};
function $v() {
  return {
    ox: 0,
    oy: 0,
    tilt: 0,
    spine: 0,
    radius: 0,
    moved: 0,
    squash: 1,
    time: 0,
    energy: 0,
    swell: 0,
    width: 0,
    height: 0,
    gravity: 0,
    glow: 0,
    clearRadius: 0,
    hairClearRadius: 0,
    rim: 0,
    sparkle: 0,
    flying: 0,
    launched: !1,
    hasCleared: !1,
    ring: !1,
    sideways: !1,
    hold: 0
  };
}
const ec = 60, Yw = 1.4, Vw = 0.22, Pw = 0.5, Iw = 100, Qw = 0.45, Zw = 0.2, Kw = 0.55;
function Ww(a, n, l, s, u, f, d) {
  const h = Kv(u), m = Math.min(Math.max(a, 0), 1) * h, g = m - u.anticipation, y = Ta(0, Math.max(u.anticipation, 1e-3), m), p = Math.min(Math.max(g / u.travel, 0), 1), b = Xw(u)(p), E = u.type === "center", S = u.type === "horizontal", T = E ? 1 : Yw, w = n.x + n.w / 2, R = n.y + n.h / 2, C = Math.min(n.w, n.h) / 2, O = S ? n.h : n.w, _ = E ? 0 : Math.max(0, O / 2 - C), B = S ? Math.PI / 2 : 0, G = Math.cos(B), P = Math.sin(B);
  let H = 0;
  const me = H * O / 2 * u.orientation, Ee = H * u.orientation * Qw, K = B + Ee, X = Ta(0, 0.45, b), Y = Math.cos(K), U = Math.sin(K);
  let ae = 0;
  for (let W = 0; W < 4; W++) {
    const k = (W & 1 ? l : 0) - w - me * G, we = (W & 2 ? s : 0) - R - me * P;
    ae = Math.max(ae, Math.hypot((Y * k + U * we) * T, -U * k + Y * we));
  }
  const L = ae + (u.swell + ec) * T, I = 1 - Ta(Zw, Kw, p), q = C + Math.max(u.launchGap, 0), se = g < 0 ? q + u.inhale * (1 - y) : q + (L + Iw - q) * b, ue = Math.min(Pw * Math.max(u.gatherGlow, 0), 1), Ge = C - u.rimSoftness, Z = ae + (u.rimSoftness + u.swell) * T, Ae = d ?? $v(), z = Ta(0, 0.1, b);
  return Ae.ox = w + me * z * G, Ae.oy = R + me * z * P, Ae.tilt = B + Ee * z, Ae.spine = _ * (1 - X), Ae.radius = se, Ae.moved = b, Ae.squash = 1 + (T - 1) * Ta(0, 0.5, b), Ae.time = m, Ae.energy = Ta(0, 0.05, p) * I, Ae.swell = u.swell * Ta(0, 0.3, b), Ae.width = l, Ae.height = s, Ae.gravity = u.pull * y * (1 - Ta(0, Vw, g)), Ae.glow = g < 0 ? ue * y : (ue + (1 - ue) * Ta(0, 0.07, p)) * I, Ae.clearRadius = Ge + (Z - Ge) * A1((g - u.linger) / Math.max(u.rimFade, 0.01)), Ae.hairClearRadius = Ge + (Z - Ge) * A1((g - u.linger - u.hairlineLinger) / Math.max(u.hairlineFade, 0.01)), Ae.rim = u.rimStrength * Ta(0, 0.1, p) * (1 - Ta(0.9, 1, m / h)), Ae.sparkle = Ta(0, Math.max(u.anticipation, 1e-3) * 0.35, m), Ae.flying = Math.max(g, 0), Ae.launched = g > 0, Ae.hasCleared = se > L, Ae.ring = E, Ae.sideways = S, Ae.hold = E ? C : 0, Ae;
}
const ns = 7, $w = new Float32Array(ns * 3), Gd = (a, n, l) => {
  const s = Math.sin(a * n + l) * 43758.5453;
  return s - Math.floor(s);
};
function Jw(a, n, l, s, u) {
  const f = Math.max(n / 2 - s, 0), d = Math.max(l / 2 - s, 0), h = 4 * (f + d + 0.5 * Math.PI * s), m = $w;
  for (let g = 0; g < ns; g++) {
    const y = Gd(g, 12.9898, 1.3), p = Gd(g, 78.233, 4.1), b = Gd(g, 39.425, 2.7), E = h * (g + 0.35 * y) / ns + a * (-22 + 44 * p) * (1 + 2 * u), S = h / ns * (0.2 + 0.25 * b), T = (0.25 + 0.3 * u) * Math.sin(a * (1.1 + 1.2 * y) * (1 + u) + g * 2.4);
    m[g * 3] = E, m[g * 3 + 1] = S, m[g * 3 + 2] = (0.2 + 2.6 * p) * (1 + T);
  }
  return m;
}
const e3 = 0.22, t3 = 0.3, Du = (a, n, l) => {
  const s = Math.sin(a * 12.9898 + n * 78.233 + l * 37.719) * 43758.5453;
  return s - Math.floor(s);
};
function n3(a) {
  const n = [];
  for (let l = 0; l < Math.round(a.particleCount); l++) {
    const s = l + 1, u = (d) => s * d % 1, f = u(0.5497004779);
    n.push({
      index: s,
      column: (u(0.7548776662) * 2 - 1) * 0.92,
      heading: u(0.7548776662) * 2 * Math.PI,
      pace: 0.35 + 0.72 * Math.sqrt(u(0.8191725134)),
      drift: 15 + 50 * u(0.6710436067),
      sway: 3 + 11 * u(0.4142135624),
      swayRate: 2.5 + 3.5 * u(0.7320508076),
      twinkleRate: 8 + 12 * u(0.2360679775),
      phase: u(0.6180339887) * 2 * Math.PI,
      life: a.particleLife * (0.4 + 0.6 * u(0.6457513111)),
      size: a.particleSize * (0.55 + 0.45 * f * f),
      brightness: 0.3 + 0.7 * u(0.6055512755),
      hop: 0.16 + 0.14 * u(0.1231056256),
      hopOffset: u(0.472135955)
    });
  }
  return n;
}
function a3(a, n, l, s, u = { x: 0, y: 0, a: 0 }) {
  const f = 0.5 + 0.5 * Math.sin(n.time * a.twinkleRate + a.phase), d = a.brightness * (0.7 + 0.3 * f), h = Math.min(Math.max(s.particleSpread, 0), 1), m = l.x + l.w / 2, g = l.y + l.h / 2;
  if (!n.launched) {
    const O = n.time / a.hop + a.hopOffset, _ = Math.floor(O), B = O - _, G = Ta(0, 0.25, B) * (1 - Ta(0.55, 1, B)), P = 1 - Ta(s.anticipation * 0.75, s.anticipation, n.time), H = n.sparkle * G * P * d * s.gatherDots;
    if (n.ring) {
      const Ae = Du(a.index, _, 1) * 2 * Math.PI, z = Math.min(l.w, l.h) / 2 + s.particleGap + s.particleFlight, k = z + Math.max(s.particleReach - z, 0) * Du(a.index, _, 2) - s.particleFlight * B * B;
      return u.x = m + Math.cos(Ae) * k, u.y = g + Math.sin(Ae) * k, u.a = H, u;
    }
    const me = (n.sideways ? l.h : l.w) / 2, Ee = (n.sideways ? l.w : l.h) / 2, K = (Du(a.index, _, 1) * 2 - 1) * (me + 24), X = s.particleGap + s.particleFlight, Y = X + Math.max(s.particleReach - X, 0) * Du(a.index, _, 2), U = Math.min(l.w, l.h) / 2, ae = Ee + Y, L = Math.min(Math.max(K, -me + U), me - U), I = n.sideways ? m + ae : m + K, q = n.sideways ? g + K : g - ae, se = (n.sideways ? m + Ee : m + L) - I, ue = (n.sideways ? g + L : g - Ee) - q, Ge = Math.max(Math.hypot(se, ue), 1), Z = s.particleFlight * B * B;
    return u.x = I + se / Ge * Z, u.y = q + ue / Ge * Z, u.a = H, u;
  }
  const p = (1 - Ta(a.life * 0.55, a.life, n.flying)) * d, b = a.sway * Math.sin(a.swayRate * n.flying + a.phase) * Math.min(n.flying / 0.25, 1);
  if (n.ring) {
    const O = Math.min(l.w, l.h) / 2, _ = O + ((n.radius - O) * a.pace + a.drift * n.flying) * h, B = Math.cos(a.heading), G = Math.sin(a.heading);
    return u.x = n.ox + B * _ - G * b, u.y = n.oy + G * _ + B * b, u.a = p, u;
  }
  const E = Math.min(l.w, l.h) / 2, S = 1 + e3 * n.moved * a.pace * h, T = a.column * (n.sideways ? l.h : l.w) / 2 * S + b, w = (E + (n.radius - E) * a.pace * h) * (1 - t3 * a.column * a.column) + a.drift * n.flying * h, R = Math.cos(n.tilt), C = Math.sin(n.tilt);
  return u.x = n.ox + R * T + C * w, u.y = n.oy + C * T - R * w, u.a = p, u;
}
function jd(a) {
  const n = (m) => {
    const g = m / 255;
    return g <= 0.04045 ? g / 12.92 : Math.pow((g + 0.055) / 1.055, 2.4);
  }, [l, s, u] = [n(a[0]), n(a[1]), n(a[2])], f = Math.cbrt(0.4122214708 * l + 0.5363325363 * s + 0.0514459929 * u), d = Math.cbrt(0.2119034982 * l + 0.6806995451 * s + 0.1073969566 * u), h = Math.cbrt(0.0883024619 * l + 0.2817188376 * s + 0.6299787005 * u);
  return [0.2104542553 * f + 0.793617785 * d - 0.0040720468 * h, 1.9779984951 * f - 2.428592205 * d + 0.4505937099 * h, 0.0259040371 * f + 0.7827717662 * d - 0.808675766 * h];
}
const Xd = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`, i3 = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uStep;
uniform float uSigma;
out vec4 outColor;
void main() {
  float r = ceil(uSigma * 3.0);
  vec4 acc = vec4(0.0);
  float wsum = 0.0;
  for (float i = -48.0; i <= 48.0; i += 1.0) {
    if (abs(i) > r) continue;
    float w = exp(-0.5 * i * i / (uSigma * uSigma));
    acc += texture(uTex, vUv + uStep * i) * w;
    wsum += w;
  }
  outColor = acc / wsum;
}`, l3 = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform float uLod;
out vec4 outColor;
void main() { outColor = textureLod(uTex, vUv, uLod); }`, r3 = `#version 300 es
precision highp float;
uniform vec2 uSize;
uniform vec2 uPx;
uniform float uF[19];
uniform sampler2D uC0;
uniform sampler2D uC1;
uniform sampler2D uC2;
uniform sampler2D uR0;
uniform sampler2D uR1;
uniform sampler2D uR2;
uniform int uContent;
uniform int uRevealed;
uniform int uLens;
uniform int uLive;
uniform int uSame;
uniform int uRound;
uniform float uFloor;
uniform float uRelease;
uniform float uAmplitude;
uniform float uLensWidth;
uniform float uAberration;
uniform float uBlur;
uniform float uBlurAhead;
uniform float uBlurBehind;
uniform float uNear;
uniform vec3 uPal[9];
uniform int uPalCount;
uniform vec3 uAhead;
uniform vec3 uBehind;
uniform float uLead;
uniform float uTail;
uniform float uStrength;
uniform float uRimWidth;
uniform float uRimSoftness;
uniform float uCorner;
uniform float uUneven;
uniform float uPulse;
uniform float uHairW;
uniform float uHairO;
uniform float uHairWhite;
uniform vec3 uLumps[${ns}];
out vec4 outColor;

const float coverZone = ${ec.toFixed(1)};
const float PI = 3.14159265;

struct Field { float d; vec2 n; vec2 q; vec2 raw; float g; };

float heldAt(vec2 p) {
  if (uF[16] <= 0.0) return 1.0;
  return smoothstep(uF[16] * 0.9, uF[16] * 1.8, length(p - vec2(uF[0], uF[1])));
}

Field fieldAt(vec2 p) {
  vec2 raw = p - vec2(uF[0], uF[1]);
  float cs = cos(uF[14]), sn = sin(uF[14]);
  vec2 q = vec2(cs * raw.x + sn * raw.y, -sn * raw.x + cs * raw.y);
  float spine = uF[2], radius = uF[3], squash = uF[4], time = uF[5], swell = uF[7];
  float mx = q.x * squash;
  vec2 v = vec2(max(abs(mx) - spine, 0.0), q.y);
  float l = max(length(v), 1e-3);
  vec2 grad = vec2(v.x * sign(q.x) * squash, v.y) / l;
  float g = max(length(grad), 1e-3);
  float bend;
  if (uF[15] > 0.5) {
    float a = atan(q.y, q.x);
    bend = 0.62 * sin(2.0 * a + time * 1.1) + 0.38 * sin(3.0 * a - time * 1.5 + 1.7);
  } else {
    float s = mx * 0.0058;
    bend = 0.62 * sin(s + time * 1.1) + 0.38 * sin(s * 2.1 - time * 1.5 + 1.7);
  }
  vec2 n = grad / g;
  Field o;
  o.d = (l - radius) / g + swell * bend;
  o.n = vec2(cs * n.x - sn * n.y, sn * n.x + cs * n.y);
  o.q = q;
  o.raw = raw;
  o.g = g;
  return o;
}

/* The progressive blur, as the stacked blurred copies: near over sharp, far
   over that, each taking over where the last ends.

   Every read names its level. These calls sit inside branches that differ
   from one pixel to the next, where the derivatives a plain texture() picks
   its mip level from are undefined: along each branch's boundary it would
   read a far smaller level, and draw the boundary as a thin dotted line. */
vec3 side(sampler2D a, sampler2D b, sampler2D c, vec2 s, float tn, float tf) {
  vec2 uv = clamp(s, vec2(0.5), uSize - 0.5) / uSize;
  vec3 col = textureLod(a, uv, 0.0).rgb;
  if (tn > 0.0) col = mix(col, textureLod(b, uv, 0.0).rgb, tn);
  if (tf > 0.0) col = mix(col, textureLod(c, uv, 0.0).rgb, tf);
  return col;
}

const vec3 spectrum[5] = vec3[5](
  vec3(0.571, 0.0, 0.0), vec3(0.343, 0.206, 0.0), vec3(0.086, 0.588, 0.086), vec3(0.0, 0.206, 0.343), vec3(0.0, 0.0, 0.571)
);

vec3 lensed(int which, vec2 s, vec2 split, float tn, float tf) {
  if (dot(split, split) < 0.0625) {
    return which == 0 ? side(uC0, uC1, uC2, s, tn, tf) : side(uR0, uR1, uR2, s, tn, tf);
  }
  vec3 o = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    float along = float(i) / 4.0 * 2.0 - 1.0;
    vec3 c = which == 0 ? side(uC0, uC1, uC2, s + split * along, tn, tf) : side(uR0, uR1, uR2, s + split * along, tn, tf);
    o += c * spectrum[i];
  }
  return o;
}

float continuousRectSDF(vec2 p, vec2 halfSize, float radius) {
  float a = min(radius * 1.528665, min(halfSize.x, halfSize.y));
  vec2 q = abs(p) - (halfSize - a);
  if (q.x <= 0.0 || q.y <= 0.0) return max(abs(p.x) - halfSize.x, abs(p.y) - halfSize.y);
  const float n = 3.26;
  vec2 u = q / a;
  float norm = pow(pow(u.x, n) + pow(u.y, n), 1.0 / n);
  vec2 gg = pow(u / max(norm, 1e-4), vec2(n - 1.0));
  return (norm - 1.0) * a / max(length(gg), 1e-3);
}

/* The area's edge: the continuous corners of an iOS screen, or the circular
   ones CSS draws. */
float edgeSDF(vec2 p, vec2 halfSize, float radius) {
  if (uRound == 0) return continuousRectSDF(p, halfSize, radius);
  float r = min(radius, min(halfSize.x, halfSize.y));
  vec2 q = abs(p) - (halfSize - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec2 perimeterAt(vec2 p, vec2 halfSize, float r) {
  float ex = max(halfSize.x - r, 0.0);
  float ey = max(halfSize.y - r, 0.0);
  float arc = 0.5 * PI * r;
  float P = 4.0 * (ex + ey + arc);
  float ax = abs(p.x), ay = abs(p.y);
  if (ax > ex && ay > ey) {
    vec2 v = p - vec2(sign(p.x) * ex, sign(p.y) * ey);
    float a, base;
    if (p.x >= 0.0 && p.y < 0.0) { a = atan(v.x, -v.y); base = ex; }
    else if (p.x >= 0.0) { a = atan(v.y, v.x); base = ex + arc + 2.0 * ey; }
    else if (p.y >= 0.0) { a = atan(-v.x, v.y); base = 3.0 * ex + 2.0 * arc + 2.0 * ey; }
    else { a = atan(-v.y, -v.x); base = 3.0 * ex + 3.0 * arc + 4.0 * ey; }
    return vec2(base + r * clamp(a, 0.0, 0.5 * PI), P);
  }
  bool sideHit = ax > ex ? true : (ay > ey ? false : (halfSize.x - ax) < (halfSize.y - ay));
  if (sideHit) return vec2(p.x >= 0.0 ? ex + arc + (p.y + ey) : 3.0 * ex + 3.0 * arc + 2.0 * ey + (ey - p.y), P);
  return vec2(p.y < 0.0 ? (p.x >= 0.0 ? p.x : P + p.x) : ex + 2.0 * arc + 2.0 * ey + (ex - p.x), P);
}

float rimThickness(float s, float P) {
  float t = 0.08;
  for (int i = 0; i < ${ns}; i++) {
    float ds = s - uLumps[i].x;
    ds -= P * floor(ds / P + 0.5);
    float k = ds / uLumps[i].y;
    t += uLumps[i].z * exp(-k * k);
  }
  return t / 1.0498;
}

float dither(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))) - 0.5; }

vec3 paletteAt(float u) {
  float x = fract(u) * float(uPalCount);
  int i = min(int(x), uPalCount - 1);
  int j = i + 1 == uPalCount ? 0 : i + 1;
  float m = fract(x);
  m = m * m * (3.0 - 2.0 * m);
  return mix(uPal[i], uPal[j], m);
}

vec3 oklabToSRGB(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l; m = m * m * m; s = s * s * s;
  vec3 lin = clamp(vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  ), 0.0, 1.0);
  return mix(12.92 * lin, 1.055 * pow(lin, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), lin));
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uPx.y - gl_FragCoord.y) * (uSize.x / uPx.x);

  if (uLive == 0) {
    outColor = vec4(uRevealed == 1 ? textureLod(uR0, p / uSize, 0.0).rgb : textureLod(uC0, p / uSize, 0.0).rgb, 1.0);
    return;
  }

  Field w = fieldAt(p);
  float energy = uF[6], gravity = uF[10];
  float held = heldAt(p);

  // ─── The two screens, through the swell (waveLens) ───
  vec2 s = p;
  vec2 split = vec2(0.0);
  if (uLens == 1) {
    float u = w.d / (uLensWidth * (w.d > 0.0 ? 0.85 : 1.5));
    float lift = exp(-u * u);
    float r = max(length(w.raw), 1.0);
    vec2 swollen = w.n * energy * uAmplitude * lift * held;
    vec2 inward = w.raw / r;
    s = p - swollen + inward * gravity * exp(-r / 900.0) * held;
    split = (swollen - inward * gravity * exp(-r / 240.0) * held) * uAberration;
  }
  // The progressive blur, read where the pixel is (waveBlurMask).
  float bu = w.d / (w.d > 0.0 ? uBlurAhead : uBlurBehind);
  float radius = energy * uBlur * exp(-bu * bu) * held;
  float tn = clamp(radius / max(uNear, 1e-3), 0.0, 1.0);
  tn = tn * tn * (3.0 - 2.0 * tn);
  float tf = clamp((radius - uNear) / max(uBlur - uNear, 1e-3), 0.0, 1.0);
  tf = tf * tf * (3.0 - 2.0 * tf);

  float cover = 1.0;
  if (uContent == 1 && uF[17] > 0.5) cover = smoothstep(-coverZone, coverZone, w.d);
  if (uContent == 0) cover = 0.0;

  // How much of this pixel the canvas owns. All of it when opaque; over a
  // page, only what the wave changes: where the lens moves, splits or blurs
  // the screen, and where the revealed screen has taken over from the
  // content the page is still showing. Each reaches 1 well before its
  // effect can be seen, so the hand-over to the page has no seam.
  float own = uFloor;
  if (own < 1.0) {
    float moved = max(smoothstep(0.03, 0.4, length(s - p)), smoothstep(0.03, 0.4, length(split)));
    own = max(own, max(moved, smoothstep(0.0, 0.6, radius)));
    // (Ours, for a whole page: behind the front the page itself is the revealed screen already, so
    // the canvas lets go of it uRelease points behind the front. 0: it keeps all of it, as the package does.)
    float kept = uRelease > 0.0 ? smoothstep(-uRelease - 40.0, -uRelease, w.d) : 1.0;
    if (uSame == 0 && uContent == 1) own = max(own, (1.0 - smoothstep(0.9, 1.0, cover)) * kept);
  }

  vec3 col = vec3(0.0);
  if (own > 0.0) {
    if (uSame == 1) {
      col = lensed(0, s, split, tn, tf);
    } else {
      bool showRevealed = uRevealed == 1 && w.d <= coverZone + 6.0 && cover < 1.0;
      if (showRevealed) col = lensed(1, s, split, tn, tf);
      if (cover > 0.0) col = mix(col, lensed(0, s, split, tn, tf), cover);
    }
  }

  // ─── The colour (waveBand) ───
  float d = w.d, time = uF[5], glow = uF[11], rim = uF[13];
  vec2 c = p - uSize * 0.5;
  float inset = max(-edgeSDF(c, uSize * 0.5, uCorner), 0.0);
  bool nearEdge = rim > 0.0 && inset < max(uRimWidth * 2.2 * (1.0 + 1.9 * uUneven), uHairW * 0.5 + 0.75);
  if (glow <= 0.0 && !nearEdge) {
    outColor = vec4((col + dither(gl_FragCoord.xy) / 255.0) * own, own);
    return;
  }
  bool ring = uF[15] > 0.5;
  float turn = atan(w.q.y, w.q.x);
  float along = w.q.x * 0.0068;
  float lobes = ring
    ? 0.5 + 0.5 * sin(2.0 * turn + time * 1.4) * cos(turn - time * 0.7 + 1.2)
    : 0.5 + 0.5 * sin(along * 1.3 + time * 1.4) * cos(along * 0.6 - time * 0.7 + 1.2);
  float bandA = 0.0;
  if (glow > 0.0 && d < uLead) {
    if (d >= 0.0) {
      float k = 1.0 - d / uLead;
      bandA = k * k * k * (k * (k * 6.0 - 15.0) + 10.0);
    } else {
      bandA = pow(1.0 - clamp(-d / (uTail * mix(0.6, 1.3, lobes)), 0.0, 1.0), 2.3);
    }
    bandA *= glow * uStrength * mix(0.6, 1.0, exp(-inset / 140.0)) * held;
  }
  float aroundA = atan(c.y / uSize.y, c.x / uSize.x);
  float rimA = 0.0;
  float hairA = 0.0;
  float shimmer = 0.5;
  if (nearEdge) {
    vec2 edge = perimeterAt(c, uSize * 0.5, uCorner);
    float thickness = 1.0;
    if (uUneven > 0.0) thickness = max(1.0 + (rimThickness(edge.x, edge.y) - 1.0) * uUneven, 0.04);
    float hk = inset / (uRimWidth * thickness);
    float hug = exp(-hk * hk);
    float reached = 1.0 - smoothstep(-uLead * 0.7, uLead * 0.5, d);
    float kept = smoothstep(-uRimSoftness, uRimSoftness, d + (uF[3] - uF[12]) / w.g);
    shimmer = 0.5 + 0.5 * sin(time * 3.4 - edge.x / edge.y * 4.0 * PI);
    rimA = hug * reached * kept * rim * mix(1.0, 0.7 + 0.3 * shimmer, uPulse);
    if (uHairW > 0.0) {
      float line = 1.0 - smoothstep(uHairW * 0.5, uHairW * 0.5 + 0.75, inset);
      float hairKept = smoothstep(-uRimSoftness, uRimSoftness, d + (uF[3] - uF[18]) / w.g);
      hairA = line * reached * hairKept * rim * uHairO
        * mix(0.5, 1.0, smoothstep(0.1, 1.5, thickness))
        * mix(1.0, 0.55 + 0.45 * shimmer, uPulse);
    }
  }
  float a = 1.0 - (1.0 - bandA) * (1.0 - rimA);
  float total = 1.0 - (1.0 - a) * (1.0 - hairA);
  if (total <= 0.0005) {
    outColor = vec4((col + dither(gl_FragCoord.xy) / 255.0) * own, own);
    return;
  }
  float flow = 0.62 + (ring ? turn / (2.0 * PI) : along * 0.2) + time * 0.13 + d * 0.0015 + (ring ? 0.0 : 0.05 * sin(w.q.y * 0.009 + time));
  vec3 lab = paletteAt(flow);
  lab = mix(lab, uAhead, 0.5 * exp(-pow((d - 30.0) / 50.0, 2.0)));
  lab = mix(lab, uBehind, 0.5 * exp(-pow((d + 84.0) / 72.0, 2.0)));
  lab.yz *= 1.22;
  lab = mix(lab, vec3(0.99, 0.0, 0.0), 0.7 * exp(-pow((d + 8.0) / 26.0, 2.0)));
  vec3 rimLab = paletteAt(aroundA / (2.0 * PI) + time * (0.12 + 0.25 * uPulse) + inset * 0.0012);
  rimLab.yz *= 1.1;
  lab = mix(lab, rimLab, rimA / (rimA + bandA + 1e-4));
  vec3 rgb = oklabToSRGB(lab);
  if (hairA > 0.0) {
    vec3 hair = mix(oklabToSRGB(rimLab), vec3(1.0), uHairWhite * (0.5 + 0.5 * shimmer));
    rgb = (rgb * a * (1.0 - hairA) + hair * hairA) / total;
  }
  float noise = dither(gl_FragCoord.xy) * 2.0 / 255.0;
  // The colour over the screens, as the band view over the transition —
  // premultiplied, so it lies as well over the page where the canvas is clear.
  float over = clamp(total + noise, 0.0, 1.0);
  outColor = vec4(col * own * (1.0 - over) + clamp(rgb + noise, 0.0, 1.0) * over, 1.0 - (1.0 - own) * (1.0 - over));
}`, s3 = `#version 300 es
in vec3 aDot;
uniform vec2 uSize;
uniform float uPoint;
out float vA;
void main() {
  vec2 clip = vec2(aDot.x / uSize.x * 2.0 - 1.0, 1.0 - aDot.y / uSize.y * 2.0);
  gl_Position = vec4(clip, 0.0, 1.0);
  gl_PointSize = uPoint;
  vA = aDot.z;
}`, o3 = `#version 300 es
precision highp float;
in float vA;
uniform float uScale;
uniform float uPoint;
out vec4 outColor;
void main() {
  float a = fract(vA);
  float size = floor(vA) / 10.0;
  float r = length(gl_PointCoord - 0.5) * uPoint;
  float edge = size * uScale * 0.5;
  float cov = clamp(edge - r + 0.5, 0.0, 1.0);
  outColor = vec4(vec3(1.0) * a * cov, a * cov);
}`;
function R1(a, n, l) {
  const s = a.createShader(n);
  if (a.shaderSource(s, l), a.compileShader(s), !a.getShaderParameter(s, a.COMPILE_STATUS))
    throw new Error(`${n === a.VERTEX_SHADER ? "vertex" : "fragment"} shader: ${a.isContextLost() ? "context lost" : a.getShaderInfoLog(s)}`);
  return s;
}
function Nu(a, n, l) {
  const s = a.createProgram();
  if (a.attachShader(s, R1(a, a.VERTEX_SHADER, n)), a.attachShader(s, R1(a, a.FRAGMENT_SHADER, l)), a.bindAttribLocation(s, 0, "aPos"), a.bindAttribLocation(s, 0, "aDot"), a.linkProgram(s), !a.getProgramParameter(s, a.LINK_STATUS)) throw new Error(a.getProgramInfoLog(s) || "link");
  const u = /* @__PURE__ */ new Map();
  return { p: s, loc: (d) => (u.has(d) || u.set(d, a.getUniformLocation(s, d)), u.get(d)) };
}
const u3 = ["uC0", "uC1", "uC2", "uR0", "uR1", "uR2"], ar = 7;
function C1(a) {
  const n = a;
  return {
    w: n.naturalWidth || n.videoWidth || n.displayWidth || n.width || 1,
    h: n.naturalHeight || n.videoHeight || n.displayHeight || n.height || 1
  };
}
class c3 {
  constructor(n, l = {}) {
    Jn(this, "gl");
    Jn(this, "quad");
    Jn(this, "dots");
    Jn(this, "main");
    Jn(this, "blur");
    Jn(this, "copy");
    Jn(this, "dot");
    Jn(this, "screens", { content: null, revealed: null });
    Jn(this, "blank", null);
    Jn(this, "sizePt", { w: 1, h: 1 });
    Jn(this, "farBlur", -1);
    /* Reused every frame, so a wave allocates nothing as it plays. */
    Jn(this, "field", new Float32Array(19));
    Jn(this, "dotsSize", 0);
    Jn(this, "pal", new Float32Array(27));
    Jn(this, "palKey", null);
    Jn(this, "ahead", new Float32Array(3));
    Jn(this, "behind", new Float32Array(3));
    Jn(this, "alpha");
    Jn(this, "ok");
    /** A scratch target per size, kept for the next blur. */
    Jn(this, "scratches", /* @__PURE__ */ new Map());
    this.canvas = n, this.alpha = !!l.alpha;
    const s = n.getContext("webgl2", {
      antialias: !1,
      premultipliedAlpha: !0,
      alpha: this.alpha,
      depth: !1,
      stencil: !1,
      preserveDrawingBuffer: !1
    });
    if (this.ok = !!s, this.gl = s, !s) {
      this.quad = this.dots = null, this.main = this.blur = this.copy = this.dot = null;
      return;
    }
    this.main = Nu(s, Xd, r3), this.blur = Nu(s, Xd, i3), this.copy = Nu(s, Xd, l3), this.dot = Nu(s, s3, o3), this.quad = s.createBuffer(), s.bindBuffer(s.ARRAY_BUFFER, this.quad), s.bufferData(s.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), s.STATIC_DRAW), this.dots = s.createBuffer();
  }
  /** True once the browser has taken the context away; make a new renderer
      on the canvas when `webglcontextrestored` fires. */
  get lost() {
    return !this.ok || this.gl.isContextLost();
  }
  /** The largest picture a screen can hold, per side, in pixels. */
  get maxTextureSize() {
    return this.ok ? this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE) : 0;
  }
  /** Whether a screen has been given for this slot. */
  has(n) {
    return !!this.screens[n];
  }
  texture(n, l, s, u = !1) {
    const f = this.gl, d = f.createTexture();
    return f.bindTexture(f.TEXTURE_2D, d), f.pixelStorei(f.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), s ? f.texImage2D(f.TEXTURE_2D, 0, f.RGBA, f.RGBA, f.UNSIGNED_BYTE, s) : f.texImage2D(f.TEXTURE_2D, 0, f.RGBA, n, l, 0, f.RGBA, f.UNSIGNED_BYTE, null), f.texParameteri(f.TEXTURE_2D, f.TEXTURE_MIN_FILTER, u ? f.LINEAR_MIPMAP_LINEAR : f.LINEAR), f.texParameteri(f.TEXTURE_2D, f.TEXTURE_MAG_FILTER, f.LINEAR), f.texParameteri(f.TEXTURE_2D, f.TEXTURE_WRAP_S, f.CLAMP_TO_EDGE), f.texParameteri(f.TEXTURE_2D, f.TEXTURE_WRAP_T, f.CLAMP_TO_EDGE), u && f.generateMipmap(f.TEXTURE_2D), d;
  }
  target(n, l) {
    const s = this.gl, u = this.texture(n, l), f = s.createFramebuffer();
    return s.bindFramebuffer(s.FRAMEBUFFER, f), s.framebufferTexture2D(s.FRAMEBUFFER, s.COLOR_ATTACHMENT0, s.TEXTURE_2D, u, 0), { tex: u, fb: f, w: n, h: l };
  }
  drop(n) {
    n && (this.gl.deleteTexture(n.tex), this.gl.deleteFramebuffer(n.fb));
  }
  quadDraw(n) {
    const l = this.gl;
    l.useProgram(n.p), l.bindBuffer(l.ARRAY_BUFFER, this.quad), l.enableVertexAttribArray(0), l.vertexAttribPointer(0, 2, l.FLOAT, !1, 0, 0), l.drawArrays(l.TRIANGLE_STRIP, 0, 4);
  }
  /** A blurred copy of `sharp` into `into` (made, or remade at a new size):
      downsampled so the kernel stays short, then blurred along x and y.
      `sigmaPt` is the blur radius in points. */
  blurred(n, l, s, u, f) {
    const d = this.gl, h = l / this.sizePt.w, m = u * h, g = Math.max(1, Math.round(m / 5)), y = Math.max(1, Math.round(l / g)), p = Math.max(1, Math.round(s / g));
    let b = f;
    (!b || b.w !== y || b.h !== p) && (this.drop(b), b = this.target(y, p));
    const E = this.scratch(y, p);
    d.viewport(0, 0, y, p), d.bindFramebuffer(d.FRAMEBUFFER, b.fb), d.activeTexture(d.TEXTURE0), d.bindTexture(d.TEXTURE_2D, n), d.useProgram(this.copy.p), d.uniform1i(this.copy.loc("uTex"), 0), d.uniform1f(this.copy.loc("uLod"), Math.log2(g)), this.quadDraw(this.copy);
    const S = m / g;
    return d.useProgram(this.blur.p), d.uniform1i(this.blur.loc("uTex"), 0), d.uniform1f(this.blur.loc("uSigma"), Math.max(S, 0.01)), d.bindFramebuffer(d.FRAMEBUFFER, E.fb), d.bindTexture(d.TEXTURE_2D, b.tex), d.uniform2f(this.blur.loc("uStep"), 1 / y, 0), this.quadDraw(this.blur), d.bindFramebuffer(d.FRAMEBUFFER, b.fb), d.bindTexture(d.TEXTURE_2D, E.tex), d.uniform2f(this.blur.loc("uStep"), 0, 1 / p), this.quadDraw(this.blur), d.bindFramebuffer(d.FRAMEBUFFER, null), b;
  }
  scratch(n, l) {
    const s = `${n}x${l}`;
    let u = this.scratches.get(s);
    return u || (u = this.target(n, l), this.scratches.set(s, u)), u;
  }
  /** A screen — any picture WebGL can read, drawn at the backing resolution —
        with its blurred copies. `widthPt` × `heightPt` is the wave's area.
  
        With only the content given, both sides of the wave show it, as both
        sides of the app's wave show the same morphing view; give the revealed
        screen too and the wave carries one into the other. Called again while
        a screen changes: the textures are refilled in place. */
  setScreen(n, l, s, u, f = "content") {
    if (!this.ok) return;
    const d = this.gl, { w: h, h: m } = C1(n);
    this.sizePt.w = l, this.sizePt.h = s;
    let g = this.screens[f];
    g && (g.w !== h || g.h !== m) && (this.dropScreen(g), g = null), g ? (d.bindTexture(d.TEXTURE_2D, g.sharp), d.pixelStorei(d.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), d.texImage2D(d.TEXTURE_2D, 0, d.RGBA, d.RGBA, d.UNSIGNED_BYTE, n), d.generateMipmap(d.TEXTURE_2D)) : g = { sharp: this.texture(h, m, n, !0), near: null, far: null, w: h, h: m }, g.near = this.blurred(g.sharp, g.w, g.h, ar, g.near), g.far = this.blurred(g.sharp, g.w, g.h, Math.max(u, ar), g.far), this.screens[f] = g, this.farBlur = u;
  }
  /** The wave's area in points, where no screen has said it: a renderer
      over a page can draw the colour alone. */
  setSize(n, l) {
    this.sizePt.w = Math.max(n, 1), this.sizePt.h = Math.max(l, 1);
  }
  /** Lets a screen go: the revealed one, to go back to one screen on both
      sides, or the content, to draw the colour alone. */
  clearScreen(n) {
    this.ok && (this.dropScreen(this.screens[n]), this.screens[n] = null);
  }
  dropScreen(n) {
    n && (this.gl.deleteTexture(n.sharp), this.drop(n.near), this.drop(n.far));
  }
  /** Writes `source` over part of a screen, its top left corner at pixel
      (x, y): a part of the element that changes while the wave is out, such
      as a canvas animating under it. Call `reblur` once the frame's patches
      are in, so the blurred copies carry them too. */
  patchScreen(n, l, s, u) {
    if (!this.ok) return;
    const f = this.screens[n];
    if (!f) return;
    const { w: d, h } = C1(l);
    if (s < 0 || u < 0 || s + d > f.w || u + h > f.h) return;
    const m = this.gl;
    m.bindTexture(m.TEXTURE_2D, f.sharp), m.pixelStorei(m.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), m.texSubImage2D(m.TEXTURE_2D, 0, s, u, m.RGBA, m.UNSIGNED_BYTE, l), m.generateMipmap(m.TEXTURE_2D);
  }
  /** Remakes a screen's blurred copies from its sharp one, after patches. */
  reblur(n) {
    if (!this.ok) return;
    const l = this.screens[n];
    l && (l.near = this.blurred(l.sharp, l.w, l.h, ar, l.near), l.far = this.blurred(l.sharp, l.w, l.h, Math.max(this.farBlur, ar), l.far));
  }
  /** Remake the far copies when the style's blur radius moves. */
  setBlur(n) {
    if (!(!this.ok || n === this.farBlur)) {
      this.farBlur = n;
      for (const l of [this.screens.content, this.screens.revealed])
        l && (l.far = this.blurred(l.sharp, l.w, l.h, Math.max(n, ar), l.far));
    }
  }
  /** Empties the canvas: over a page, the page alone shows. */
  clear() {
    if (!this.ok) return;
    const n = this.gl;
    n.bindFramebuffer(n.FRAMEBUFFER, null), n.viewport(0, 0, this.canvas.width, this.canvas.height), n.clearColor(0, 0, 0, 0), n.clear(n.COLOR_BUFFER_BIT);
  }
  /** A single clear texel, bound where a screen is missing. */
  blankTexture() {
    if (!this.blank) {
      const n = this.gl;
      this.blank = n.createTexture(), n.bindTexture(n.TEXTURE_2D, this.blank), n.texImage2D(n.TEXTURE_2D, 0, n.RGBA, 1, 1, 0, n.RGBA, n.UNSIGNED_BYTE, new Uint8Array(4)), n.texParameteri(n.TEXTURE_2D, n.TEXTURE_MIN_FILTER, n.NEAREST), n.texParameteri(n.TEXTURE_2D, n.TEXTURE_MAG_FILTER, n.NEAREST);
    }
    return this.blank;
  }
  /** One frame. `front` null draws the content at rest — or, over a page,
        nothing: the page is the picture.
  
        Without a content screen an opaque renderer has nothing to draw; one
        over a page draws the colour, the rim and the dots alone. */
  render(n, l, s, u, f = {}) {
    if (!this.ok) return;
    const d = this.screens.content;
    if (!d && !this.alpha) return;
    if (!n && this.alpha) {
      this.clear();
      return;
    }
    const h = f.same ? d : this.screens.revealed ?? d, m = this.gl, g = this.canvas.width, y = this.canvas.height;
    m.bindFramebuffer(m.FRAMEBUFFER, null), m.viewport(0, 0, g, y), m.disable(m.BLEND);
    const p = this.main;
    m.useProgram(p.p);
    const b = d ? null : this.blankTexture();
    for (let _ = 0; _ < 6; _++) {
      const B = _ < 3 ? d : h, G = B ? _ % 3 === 0 ? B.sharp : _ % 3 === 1 ? B.near.tex : B.far.tex : b;
      m.activeTexture(m.TEXTURE0 + _), m.bindTexture(m.TEXTURE_2D, G), m.uniform1i(p.loc(u3[_]), _);
    }
    m.uniform2f(p.loc("uSize"), this.sizePt.w, this.sizePt.h), m.uniform2f(p.loc("uPx"), g, y);
    const E = !!n;
    if (m.uniform1i(p.loc("uLive"), E ? 1 : 0), !n) {
      m.uniform1i(p.loc("uRevealed"), 0), this.quadDraw(p);
      return;
    }
    const S = d ? Math.min(Math.max(f.gain ?? 1, 0), 1) : 0, T = n.energy * S, w = n.gravity * S, R = this.field;
    R[0] = n.ox, R[1] = n.oy, R[2] = n.spine, R[3] = n.radius, R[4] = n.squash, R[5] = n.time, R[6] = T, R[7] = n.swell, R[8] = n.width, R[9] = n.height, R[10] = w, R[11] = n.glow, R[12] = n.clearRadius, R[13] = n.rim, R[14] = n.tilt, R[15] = n.ring ? 1 : 0, R[16] = n.hold, R[17] = n.launched ? 1 : 0, R[18] = n.hairClearRadius, m.uniform1fv(p.loc("uF"), R);
    const C = T > 0;
    m.uniform1i(p.loc("uContent"), n.hasCleared ? 0 : 1), m.uniform1i(p.loc("uRevealed"), n.launched ? 1 : 0), m.uniform1i(p.loc("uLens"), C || w > 0 ? 1 : 0), m.uniform1i(p.loc("uSame"), f.same || h === d ? 1 : 0), m.uniform1i(p.loc("uRound"), f.round ? 1 : 0), m.uniform1f(p.loc("uFloor"), Math.min(Math.max(f.floor ?? (this.alpha ? 0 : 1), 0), 1)), m.uniform1f(p.loc("uRelease"), Math.max(f.release ?? 0, 0)), m.uniform1f(p.loc("uAmplitude"), l.amplitude), m.uniform1f(p.loc("uLensWidth"), l.lensWidth), m.uniform1f(p.loc("uAberration"), l.aberration), m.uniform1f(p.loc("uBlur"), C ? Math.max(l.blur, ar) : 0), m.uniform1f(p.loc("uBlurAhead"), l.blurAhead), m.uniform1f(p.loc("uBlurBehind"), l.blurBehind), m.uniform1f(p.loc("uNear"), ar);
    const O = Math.min(l.palette.colors.length, 9);
    if (this.palKey !== l.palette) {
      this.palKey = l.palette;
      for (let _ = 0; _ < O; _++) this.pal.set(jd(l.palette.colors[_]), _ * 3);
      this.ahead.set(jd(l.palette.ahead)), this.behind.set(jd(l.palette.behind));
    }
    if (m.uniform3fv(p.loc("uPal"), this.pal), m.uniform1i(p.loc("uPalCount"), Math.max(O, 1)), m.uniform3fv(p.loc("uAhead"), this.ahead), m.uniform3fv(p.loc("uBehind"), this.behind), m.uniform1f(p.loc("uLead"), l.lead), m.uniform1f(p.loc("uTail"), l.tail), m.uniform1f(p.loc("uStrength"), l.strength), m.uniform1f(p.loc("uRimWidth"), l.rimWidth), m.uniform1f(p.loc("uRimSoftness"), l.rimSoftness), m.uniform1f(p.loc("uCorner"), l.cornerRadius), m.uniform1f(p.loc("uUneven"), l.rimUnevenness), m.uniform1f(p.loc("uPulse"), l.rimPulse), m.uniform1f(p.loc("uHairW"), l.hairlineWidth), m.uniform1f(p.loc("uHairO"), l.hairlineOpacity), m.uniform1f(p.loc("uHairWhite"), l.hairlineWhite), m.uniform3fv(p.loc("uLumps"), s), this.quadDraw(p), u && u.count > 0) {
      const _ = this.dot;
      m.enable(m.BLEND), m.blendFunc(m.ONE, m.ONE_MINUS_SRC_ALPHA), m.useProgram(_.p), m.uniform2f(_.loc("uSize"), this.sizePt.w, this.sizePt.h);
      const B = g / this.sizePt.w;
      m.uniform1f(_.loc("uScale"), B), m.uniform1f(_.loc("uPoint"), Math.ceil((l.particleSize + 1) * B) + 2), m.bindBuffer(m.ARRAY_BUFFER, this.dots), this.dotsSize < u.data.length && (m.bufferData(m.ARRAY_BUFFER, u.data.byteLength, m.DYNAMIC_DRAW), this.dotsSize = u.data.length), m.bufferSubData(m.ARRAY_BUFFER, 0, u.data, 0, u.count * 3), m.enableVertexAttribArray(0), m.vertexAttribPointer(0, 3, m.FLOAT, !1, 0, 0), m.drawArrays(m.POINTS, 0, u.count), m.disable(m.BLEND);
    }
  }
  /** Draws a frame nobody sees. A driver puts off the last of the work on a
      program until it first draws with it, and that would otherwise land in
      the first frame of the first wave. Call it with the screens in, at
      rest: the canvas is left clear. */
  prime(n, l, s, u, f = {}) {
    if (!this.ok) return;
    const d = this.gl;
    d.enable(d.SCISSOR_TEST), d.scissor(0, 0, 1, 1), this.render(n, l, s, u, f), d.disable(d.SCISSOR_TEST), this.clear();
  }
  /* Frees the textures and programs, but keeps the context: React's strict
     mode mounts the same canvas again straight after, and a lost context
     would not come back. The canvas going away frees it. */
  dispose() {
    if (!this.ok) return;
    const n = this.gl;
    this.dropScreen(this.screens.content), this.dropScreen(this.screens.revealed), this.screens = { content: null, revealed: null }, this.blank && n.deleteTexture(this.blank), this.blank = null;
    for (const l of this.scratches.values()) this.drop(l);
    this.scratches.clear();
    for (const l of [this.main, this.blur, this.copy, this.dot]) n.deleteProgram(l.p);
    n.deleteBuffer(this.quad), n.deleteBuffer(this.dots);
  }
}
const f3 = ["top", "bottom", "left", "right", "center"], Jv = {
  look: "wave",
  wave: {},
  letGo: 240,
  from: "top",
  colors: null,
  edge: 0,
  tones: 1,
  soft: 0,
  dusk: 0,
  wake: 600,
  line: 30,
  dots: 0.5,
  linger: 0.5,
  drag: 0.2,
  dragCurve: 3,
  dragHaze: 1,
  warm: 3e3,
  gather: 1500,
  hold: 1.35,
  strike: 1.8,
  sink: 0,
  beat: 0,
  snap: 700,
  ripple: 1,
  rippleRun: 900,
  release: 1200,
  run: 1700,
  ramp: 140,
  peek: 0.08,
  tight: 15,
  curve: 0.4,
  alpha: 1.1,
  brightness: 1.8,
  dim: 1.8,
  swell: 0.3,
  palette: {
    a: [0.3868, 0.4775, 0.9051],
    b: [0.3987, 0.2431, 0.0931],
    c: [0.5, 0.5, 0.5],
    d: [0.4333, 0.0268, 0.7671]
  }
}, d3 = `
html[data-sweep] { view-transition-name: root !important; }
html[data-sweep] [data-sweep-unnamed] { view-transition-name: none !important; }
html[data-sweep] [data-glass-gather] { view-transition-name: sweep-lean !important; }
html[data-sweep] [data-sweep-band] { view-transition-name: sweep-band !important; }
html[data-sweep] [data-sweep-kept] { view-transition-name: sweep-keep !important; }
@keyframes sweep-hold { from { opacity: 1; } to { opacity: 1; } }
html[data-sweep]::view-transition { pointer-events: none; }
html[data-sweep]::view-transition-group(*) { animation: sweep-hold 86400s linear both; }
html[data-sweep]::view-transition-image-pair(*) { isolation: auto; }
html[data-sweep]::view-transition-old(*),
html[data-sweep]::view-transition-new(*) { animation: none; mix-blend-mode: normal; opacity: 1; }
html[data-sweep]::view-transition-old(root) { z-index: 2; }
html[data-sweep]::view-transition-new(root) { z-index: 1; }
html[data-sweep]::view-transition-group(sweep-lean) { z-index: 2147483645; }
html[data-sweep]::view-transition-group(sweep-band) { z-index: 2147483646; }
html[data-sweep]::view-transition-group(sweep-keep) { z-index: 2147483647; }
html[data-sweep]::view-transition-old(sweep-lean),
html[data-sweep]::view-transition-old(sweep-band),
html[data-sweep]::view-transition-old(sweep-keep) { display: none; }
html[data-sweep]::view-transition-old(sweep-keep):only-child { display: block; }
`, ey = 200, tc = ["pointerdown", "wheel", "keydown"], h3 = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`, m3 = `
precision mediump float;
uniform vec2  uRes;
uniform float uTime;
uniform float uProgress;    // 0..1 along the travel
uniform float uAlpha;
uniform float uTight;
uniform vec2  uTravel;      // where the crest starts and ends, in screens from the side it leaves
uniform float uFrom;        // 0 top, 1 bottom, 2 left, 3 right, 4 a ring from uOrigin
uniform vec2  uOrigin;      // where the ring opens, in pixels from the top left corner
uniform float uEdge;        // how far in from the edges its colour is left, in pixels (0: none)
uniform float uWake;        // how long the wake behind the front is, in pixels (0: a crest)
uniform float uLine;        // how thick the pale line at the front is, in pixels
uniform float uDots;        // how many specks of light the wake carries, 0..1
uniform float uDpr;
uniform float uLinger;      // how far past an edge the front is when its colour has gone, in screens
uniform vec4  uUnder;       // what a ring comes out from under: its centre and half size, in pixels (no size: nothing)
uniform float uUnderR;      // its corner radius, in pixels
uniform float uUnderA;      // 0..1, how much of it is still kept clear of the band
uniform float uDusk;        // 0..1, how much the page away from uOrigin darkens (while it leans in)
uniform float uTones;       // how far the colours run across the band and along it
uniform float uStops;       // 1: four colours of its own, 0: the palette
uniform vec3  uC0;
uniform vec3  uC1;
uniform vec3  uC2;
uniform vec3  uC3;
uniform float uHue;
uniform float uBrightness;
uniform float uSwell;
uniform float uCurve;       // how far the ends trail the middle, in screen heights
uniform float uCenter;      // where the curve centres, 0..1 across
uniform vec3  uPalA;
uniform vec3  uPalB;
uniform vec3  uPalC;
uniform vec3  uPalD;

#define PI 3.14159265359

vec3 pal(float t) {
  if (uStops < 0.5) return uPalA + uPalB * cos(2.0 * PI * (uPalC * t + uPalD));
  // Four colours in a ring, each run into the next.
  float f = fract(t) * 4.0;
  float k = smoothstep(0.0, 1.0, fract(f));
  if (f < 1.0) return mix(uC0, uC1, k);
  if (f < 2.0) return mix(uC1, uC2, k);
  if (f < 3.0) return mix(uC2, uC3, k);
  return mix(uC3, uC0, k);
}

// The page under the band darkens a little while it leans in, least at the point it leans towards.
vec4 dusked(vec4 c) {
  if (uDusk <= 0.0) return c;
  vec2 at = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float near = exp(-distance(at, uOrigin) / (0.45 * min(uRes.x, uRes.y)));
  return vec4(c.rgb, c.a + (1.0 - c.a) * uDusk * (1.0 - near));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 s = vec2(uv.x, 1.0 - uv.y);   // from the top left corner
  // What a ring comes out from under is left clear: the band is drawn around it, not over it.
  float clear = 1.0;
  if (uUnder.z > 0.0) {
    vec2 q = abs(s * uRes - uUnder.xy) - uUnder.zw + uUnderR;
    float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uUnderR;
    clear = mix(1.0, smoothstep(-0.5 * uDpr, 0.5 * uDpr, edge), uUnderA);
  }
  float pos = uTravel.x + uProgress * (uTravel.y - uTravel.x);
  float cross = s.x;
  float unit = uRes.y;   // what d is measured in, in pixels
  float d;
  if (uFrom > 3.5) {
    // A ring: how far out from where it opened, in screen heights.
    d = distance(s * uRes, uOrigin) / uRes.y - pos;
  } else {
    // A band: away from the side it leaves, down the screen from the top.
    bool sideways = uFrom > 1.5;
    float axis = sideways ? s.x : s.y;
    if (sideways) cross = s.y;
    if (mod(uFrom, 2.0) > 0.5) axis = 1.0 - axis;
    float shape = sideways ? uRes.x / uRes.y : uRes.y / uRes.x;
    if (sideways) unit = uRes.x;

    // The ends trail the middle on a parabola.
    float c = (cross - uCenter) / 0.5;
    float cc = clamp(c, -1.0, 1.0);
    d = axis - pos + uCurve * cc * cc;
    // Measured square to the band, not along its travel: its slanted ends would come out thinner.
    // Past the end of the curve (a band centred on something near a side of the screen runs
    // straight from there on) the measure is let go over a quarter of the screen, not at once:
    // the band would change its width along a line.
    float bend = 2.0 * uCurve * cc / 0.5 * (1.0 - smoothstep(1.0, 1.5, abs(c))) * shape;
    d /= sqrt(1.0 + bend * bend);
  }
  if (uWake > 0.5 && uStops > 0.5) {
    // A front with a wake. From the front back: a pale line, the light colour, the vivid one,
    // then the deep one thinning out; ahead of it, a faint dark haze.
    float far = d * unit;
    vec2 at = s * uRes;
    float turn = uFrom > 3.5 ? atan(at.y - uOrigin.y, at.x - uOrigin.x) / (2.0 * PI) : cross;
    float uneven = 1.0 + uTones * (sin(turn * 2.0 * PI * 3.0 + uTime * 0.6) * 0.18 + sin(turn * 2.0 * PI * 7.0 - uTime * 0.4) * 0.08);
    float b = max(-far, 0.0) / (uWake * uneven);
    float a = max(far, 0.0) / (uWake * 0.3);
    vec3 wakeCol = b < 0.07 ? mix(uC3, uC2, b / 0.07) : b < 0.22 ? mix(uC2, uC1, (b - 0.07) / 0.15) : mix(uC1, uC0, clamp((b - 0.22) / 0.4, 0.0, 1.0));
    float wakeA = step(far, 0.0) * min(0.9 * exp(-b * 4.5) + 0.35 * (1.0 - smoothstep(0.35, 1.0, b)), 1.0);
    float hazeA = step(0.0, far) * 0.45 * exp(-a * a * 1.6);
    vec3 rgb = uC0 * 0.45 * hazeA + wakeCol * wakeA;
    float alpha = hazeA + wakeA;

    // Specks of light in the wake, each in a cell of its own, coming and going.
    vec2 cell = floor(at / (16.0 * uDpr));
    float h = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
    vec2 spot = (cell + 0.2 + 0.6 * vec2(fract(h * 17.0), fract(h * 71.0))) * 16.0 * uDpr;
    float speck = step(1.0 - uDots * 0.35, h) * (1.0 - smoothstep(0.5 * uDpr, 1.5 * uDpr, distance(at, spot)));
    speck *= (0.5 + 0.5 * sin(uTime * 3.0 + h * 40.0)) * step(far, 0.0) * (1.0 - smoothstep(0.1, 1.0, b));
    rgb = rgb * (1.0 - speck) + vec3(speck);
    alpha = alpha * (1.0 - speck) + speck;

    // The colour it leaves on the edges of the screen: pale as it arrives, then vivid, then deep, then gone.
    float behindIt = max(-d, 0.0);
    float inset = min(min(at.x, uRes.x - at.x), min(at.y, uRes.y - at.y)) / max(uEdge, 1.0);
    float age = clamp(behindIt / uLinger, 0.0, 1.0);
    vec3 rimCol = age < 0.12 ? mix(uC3, uC2, age / 0.12) : age < 0.4 ? mix(uC2, uC1, (age - 0.12) / 0.28) : mix(uC1, uC0, (age - 0.4) / 0.6);
    rimCol = mix(rimCol, uC0, clamp(inset * 0.6, 0.0, 1.0));
    float rimA = exp(-inset * inset) * smoothstep(0.0, 0.04, behindIt) * (1.0 - smoothstep(0.55, 1.0, age)) * step(0.5, uEdge);
    rgb = rgb * (1.0 - rimA) + rimCol * rimA;
    alpha = alpha * (1.0 - rimA) + rimA;

    // The line at the front, over all of it.
    float line = 0.85 * exp(-far * far / (uLine * uLine));
    rgb = rgb * (1.0 - line) + mix(uC3, vec3(1.0), 0.6) * line;
    alpha = alpha * (1.0 - line) + line;

    float k = min(uAlpha, 1.0);
    gl_FragColor = dusked(vec4(rgb * uBrightness * k, alpha * k) * clear);
    return;
  }

  float band = exp(-d * d * uTight);

  // The slope of the crest, as if it stood up from the page: the colours turn with it.
  float slope = -2.0 * d * uTight * band;
  vec3 N = normalize(vec3(0.0, -slope * 0.18, 1.0));

  // A short, faint wake behind the crest, and a halo while it is mid-screen.
  float behind = max(-d, 0.0);
  float trail = smoothstep(0.0, 0.08, behind) * (1.0 - smoothstep(0.12, 0.65, behind)) * 0.10;
  float halo = exp(-d * d * 2.5) * 0.05 * 4.0 * uProgress * (1.0 - uProgress);
  // The colour it leaves on the edges of the screen, where it has passed.
  vec2 px = s * uRes;
  float inset = min(min(px.x, uRes.x - px.x), min(px.y, uRes.y - px.y)) / max(uEdge, 1.0);
  float rim = exp(-inset * inset) * smoothstep(0.0, 0.12, behind) * step(0.5, uEdge);
  float intensity = clamp(max(band, trail) + halo * (1.0 - band) + rim, 0.0, 1.0);

  float ripple = sin(cross * 12.0 + uv.y * 3.0 + uTime * 0.40) * 0.015;
  float t = N.y * 0.08 + uv.y * 0.90 + cross * 0.16 + ripple + uHue + uTime * 0.04;
  // Several tones at once: the colours run across the band, front to back, and drift along it.
  float along = uFrom > 3.5 ? atan(s.y * uRes.y - uOrigin.y, s.x * uRes.x - uOrigin.x) / (2.0 * PI) : cross;
  t += uTones * (d * 2.4 + sin(along * 2.0 * PI * 2.0 + uTime * 0.30) * 0.14 + sin(along * 2.0 * PI * 5.0 - uTime * 0.22) * 0.06);
  // Neighbouring hues run into one another instead of standing in lanes (less so with tones on: they would run into one).
  float near = mix(0.18, 0.05, clamp(uTones, 0.0, 1.0));
  vec3 col = (pal(t) * 0.50 + pal(t - near) * 0.25 + pal(t + near) * 0.25) * uBrightness;

  vec3 H = normalize(normalize(vec3(0.35, 0.55, 0.9)) + vec3(0.0, 0.0, 1.0));
  float fresnel = pow(1.0 - clamp(N.z, 0.0, 1.0), 3.0);
  float spec = pow(clamp(dot(N, H), 0.0, 1.0), 80.0);

  // Weaker as it comes on and as it leaves the screen.
  float entry = mix(0.2, 1.0, 4.0 * uProgress * (1.0 - uProgress));
  float bodyA = intensity * uAlpha * entry;
  float high = band * uAlpha * entry * uSwell;
  vec3 emit = (col * fresnel * 0.55 + vec3(spec) * 1.1) * high;
  gl_FragColor = dusked(vec4(col * bodyA + emit, min(bodyA + (fresnel * 0.4 + spec * 0.9) * high, 1.0)) * clear);
}`;
let Qr;
function g3() {
  if (Qr !== void 0) return Qr;
  Qr = null;
  const a = document.createElement("canvas"), n = a.getContext("webgl", { alpha: !0, antialias: !1, premultipliedAlpha: !0 });
  if (!n) return null;
  const l = (m, g) => {
    const y = n.createShader(m);
    return y ? (n.shaderSource(y, g), n.compileShader(y), y) : null;
  }, s = l(n.VERTEX_SHADER, h3), u = l(n.FRAGMENT_SHADER, m3), f = n.createProgram();
  if (!s || !u || !f) return null;
  if (n.attachShader(f, s), n.attachShader(f, u), n.linkProgram(f), !n.getProgramParameter(f, n.LINK_STATUS))
    return console.warn("[sweep] the band shader failed to compile", n.getShaderInfoLog(u)), null;
  n.useProgram(f), n.bindBuffer(n.ARRAY_BUFFER, n.createBuffer()), n.bufferData(n.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), n.STATIC_DRAW);
  const d = n.getAttribLocation(f, "a");
  n.enableVertexAttribArray(d), n.vertexAttribPointer(d, 2, n.FLOAT, !1, 0, 0);
  const h = {};
  for (const m of ["uRes", "uTime", "uProgress", "uAlpha", "uTight", "uTravel", "uHue", "uBrightness", "uSwell", "uCurve", "uCenter", "uFrom", "uOrigin", "uEdge", "uWake", "uLine", "uDots", "uDpr", "uLinger", "uUnder", "uUnderR", "uUnderA", "uDusk", "uTones", "uStops", "uC0", "uC1", "uC2", "uC3", "uPalA", "uPalB", "uPalC", "uPalD"]) h[m] = n.getUniformLocation(f, m);
  return a.setAttribute("aria-hidden", "true"), a.setAttribute("data-glass-skip", ""), a.setAttribute("data-sweep-band", ""), a.style.cssText = "position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;margin:0", a.addEventListener("webglcontextlost", () => {
    a.remove(), Qr = void 0;
  }), ty(), Qr = { canvas: a, gl: n, at: h, hue: Math.random() * 0.4, born: performance.now() }, Qr;
}
function ty() {
  if (document.querySelector("style[data-sweep-css]")) return;
  const a = document.createElement("style");
  a.setAttribute("data-sweep-css", ""), a.textContent = d3, document.head.appendChild(a);
}
function nc(a) {
  const n = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_ELEMENT);
  let l = n.nextNode();
  for (; l; ) {
    let s = !0;
    if (!a.has(l) && !l.hasAttribute("data-glass-gather") && !l.hasAttribute("data-sweep-band")) {
      const u = getComputedStyle(l), f = u.getPropertyValue("view-transition-name");
      f && f !== "none" && (l.setAttribute("data-sweep-unnamed", ""), a.add(l)), s = u.display !== "none";
    }
    l = s ? n.nextNode() : p3(n);
  }
}
function p3(a) {
  do
    if (a.nextSibling()) return a.currentNode;
  while (a.parentNode());
  return null;
}
function ny(a) {
  for (const n of a) n.removeAttribute("data-sweep-unnamed");
  a.clear();
}
let Ks;
const v3 = 393 * 852, y3 = 9e6, b3 = { anticipation: 0, pull: 0, inhale: 0, gatherGlow: 0, gatherDots: 0 };
function x3() {
  if (Ks !== void 0) return Ks;
  Ks = null;
  const a = document.createElement("canvas"), n = new c3(a, { alpha: !0 });
  if (!n.ok) return null;
  a.setAttribute("aria-hidden", "true"), a.setAttribute("data-glass-skip", ""), a.setAttribute("data-sweep-band", ""), a.style.cssText = "position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;margin:0";
  const l = () => {
    const u = document.createElement("canvas");
    return u.setAttribute("aria-hidden", "true"), u.setAttribute("data-glass-skip", ""), u.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none", u;
  }, s = { canvas: a, renderer: n, pictures: [l(), l()], cut: null };
  a.addEventListener("webglcontextlost", () => {
    a.remove();
    for (const u of s.pictures) u.remove();
    Ks = void 0;
  }), ty();
  try {
    const u = document.createElement("style");
    u.setAttribute("data-sweep-cut", ""), document.head.appendChild(u);
    const f = u.sheet;
    f && (f.insertRule("html[data-sweep]::view-transition-old(root) {}", 0), f.insertRule("html[data-sweep]::view-transition-new(sweep-lean) {}", 1), s.cut = [f.cssRules[0], f.cssRules[1]]);
  } catch {
  }
  return Ks = s, s;
}
const w3 = (a) => {
  const [n, l, s] = iy(a);
  return [n * 255, l * 255, s * 255];
}, Bu = (a, n, l) => [a[0] + (n[0] - a[0]) * l, a[1] + (n[1] - a[1]) * l, a[2] + (n[2] - a[2]) * l];
function E3(a, n) {
  if (a) {
    const [s, u, f, d] = [0, 1, 2, 3].map((h) => w3(a[h % a.length]));
    return { colors: [u, f, s, d, u, Bu(f, d, 0.5), Bu(u, s, 0.5)], ahead: d, behind: s };
  }
  const l = (s) => [0, 1, 2].map((u) => Be(n.a[u] + n.b[u] * Math.cos(2 * Math.PI * (n.c[u] * s + n.d[u]))) * 255);
  return { colors: [0, 1, 2, 3, 4, 5, 6].map((s) => l(s / 7)), ahead: Bu(l(0.2), [255, 255, 255], 0.45), behind: Bu(l(0.7), [0, 0, 0], 0.3) };
}
function S3({ point: a, keep: n, under: l, span: s, above: u, work: f, change: d, S: h, from: m, colors: g, taken: y, engine: p, w: b }) {
  lr = !0;
  const E = n instanceof HTMLElement ? n : null, S = E != null && E.contains(document.activeElement) ? document.activeElement : null;
  E && (E.inert = !0);
  const T = () => {
    !E || !E.inert || (E.inert = !1, S != null && S.isConnected && document.activeElement === document.body && S.focus({ preventScroll: !0 }));
  }, { canvas: w, renderer: R, pictures: C } = b, O = document.documentElement, _ = innerWidth, B = innerHeight, G = y != null && y.lean.canvas.isConnected ? y : null;
  let P = G ? G.lean : ry(a, s, n, u);
  const H = (G == null ? void 0 : G.gather) ?? 0, me = (G == null ? void 0 : G.haze) ?? 0, Ee = sy(n, a, h.sink, H), K = () => h.beat > 0 ? as(h.beat) : void 0, X = m === "center", Y = X ? "center" : m === "left" || m === "right" ? "horizontal" : "vertical", U = m === "right", ae = m === "top", L = Be(Math.sqrt(_ * B / v3), 0.6, 2.2), I = _ / L, q = B / L, se = jw(Y), ue = se;
  for (const [de, Xe] of Object.entries({ ...b3, ...h.wave })) typeof Xe == "number" && Number.isFinite(Xe) && (ue[de] = Xe);
  se.palette = E3(g, h.palette), se.cornerRadius = 0, se.hairlineWidth /= Math.sqrt(L), se.particleSize /= Math.sqrt(L);
  const Ge = Kv(se), Z = n3(se), Ae = { data: new Float32Array(Z.length * 3), count: 0 }, z = $v(), W = { x: 0, y: 0, a: 0 }, k = X && (l != null && l.isConnected) ? l.getBoundingClientRect() : null, we = U ? _ - a.x : a.x, ve = ae ? B - a.y : a.y;
  let _e;
  if (X) _e = k && k.width > 0 ? { x: k.left, y: k.top, w: k.width, h: k.height } : { x: we - 29 * L, y: ve - 29 * L, w: 58 * L, h: 58 * L };
  else if (Y === "horizontal") {
    const de = Math.min(B * 0.5, 240 * L);
    _e = { x: -20 * L, y: ve - de / 2, w: 40 * L, h: de };
  } else {
    const de = Math.min(_ - 48 * L, 345 * L);
    _e = { x: we - de / 2, y: B - 20 * L, w: de, h: 40 * L };
  }
  const Oe = { x: _e.x / L, y: _e.y / L, w: _e.w / L, h: _e.h / L }, he = Math.min(2, devicePixelRatio || 1, Math.sqrt(y3 / (_ * B))), Ce = Math.max(1, Math.round(_ * he)), Ze = Math.max(1, Math.round(B * he)), ce = (de) => de.hasAttribute("data-glass-skip") || de === n, _t = (de, Xe) => {
    const Ye = C[de];
    Ye.isConnected || document.body.appendChild(Ye), (Ye.width !== Ce || Ye.height !== Ze) && (Ye.width = Ce, Ye.height = Ze);
    const St = Ye.getContext("2d");
    return St ? (St.setTransform(U ? -he : he, 0, 0, ae ? -he : he, U ? Ce : 0, ae ? Ze : 0), St.globalAlpha = 1, St.fillStyle = cc(document.body), St.fillRect(0, 0, _, B), uc(St, document.body, { origin: { left: 0, top: 0 }, region: { left: 0, top: 0, right: _, bottom: B }, skip: ce }), R.setScreen(Ye, I, q, se.blur, Xe), !0) : !1;
  };
  w.width = Ce, w.height = Ze, w.style.width = `${_}px`, w.style.height = `${B}px`, w.style.transform = U || ae ? `scale(${U ? -1 : 1}, ${ae ? -1 : 1})` : "", R.clear();
  const Et = (de = 0, Xe = 0) => {
    const Ye = z.radius - ec;
    if (Ye <= 0) return "none";
    const St = [], Ot = (oe, be) => St.push(`${(oe - de).toFixed(1)}px ${(be - Xe).toFixed(1)}px`);
    for (const [oe, be] of [[-0.02, -0.02], [1.02, -0.02], [1.02, 1.02], [-0.02, 1.02], [-0.02, -0.02]]) Ot(oe * _, be * B);
    const nt = Math.cos(z.tilt), Ve = Math.sin(z.tilt);
    for (let oe = 0; oe <= 56; oe++) {
      const be = oe / 56 * Math.PI * 2, Qe = ((Math.cos(be) >= 0 ? z.spine : -z.spine) + Ye * Math.cos(be)) / z.squash, vt = Ye * Math.sin(be), Mt = (z.ox + nt * Qe - Ve * vt) * L, kt = (z.oy + Ve * Qe + nt * vt) * L;
      Ot(U ? _ - Mt : Mt, ae ? B - kt : kt);
    }
    return `polygon(evenodd, ${St.join(", ")})`;
  }, At = ec + se.swell + 12;
  let je = "waiting";
  const et = performance.now();
  let dt = 0, fe = 0, He = 0, Le = 1, qe = { gather: H, haze: me }, tt = !1, it = null, ht = null;
  const gt = /* @__PURE__ */ new Set(), mt = () => {
    for (const de of b.cut ?? []) de.style.clipPath = "";
  }, zt = () => {
    const de = !!it && !z.hasCleared;
    it == null || it.skipTransition(), P == null || P.end(), P = null, T(), de && tt && (tt = !1, _t(1, "content"));
  }, qt = (de) => {
    zt(), de instanceof PointerEvent && de.isPrimary && de.button === 0 && ly(de);
  }, mn = () => {
    it = null, ht == null || ht.cancel(), ht = null, mt();
    for (const de of tc) removeEventListener(de, qt, !0);
    O.removeAttribute("data-sweep"), ny(gt), n == null || n.removeAttribute("data-sweep-kept"), je === "run" && zt();
  }, Zt = () => {
    He = performance.now(), Le = qe.gather, je = "run";
  }, Gt = (de) => de.catch(() => {
  }).then(() => {
    zt(), tt = !1, _t(0, "content"), requestAnimationFrame(Zt);
  }), gn = () => {
    je = "turn", P == null || P.still(), _t(0, "content"), document.body.appendChild(w), nc(gt), O.setAttribute("data-sweep", ""), k && (n == null || n.setAttribute("data-sweep-kept", ""));
    let de = Promise.resolve(), Xe = !1;
    const Ye = document.startViewTransition(async () => {
      de = Promise.resolve().then(d), Xe = !await Promise.race([de.then(() => !0, () => !0), as(ey).then(() => !1)]), Xe || (tt = _t(1, "revealed"), nc(gt));
    });
    it = Ye, Ye.finished.catch(() => {
    }).then(mn), Ye.ready.then(
      () => {
        if (Xe) {
          Ye.skipTransition(), Gt(de);
          return;
        }
        if (k)
          try {
            ht = O.animate({ opacity: [1, 0] }, { duration: 1e3, fill: "both", easing: "linear", pseudoElement: "::view-transition-old(sweep-keep)" }), ht.pause();
          } catch {
          }
        for (const St of tc) addEventListener(St, qt, { capture: !0, passive: !0 });
        Zt();
      },
      () => void Gt(de)
    );
  }, pn = () => {
    P == null || P.end(), P = null, Ee.end(), it == null || it.skipTransition(), mt(), R.lost || R.clear(), w.remove(), lr = !1, T();
  };
  Promise.all([f, as(h.gather)]).then(K).then(
    () => {
      dt = performance.now(), fe = qe.gather, je = "snap";
    },
    // The work failed: the page is let go and nothing turns.
    pn
  );
  const $t = k ? Math.max(...[k.left, k.right].flatMap((de) => [k.top, k.bottom].map((Xe) => Math.hypot(de - (k.left + k.width / 2), Xe - (k.top + k.height / 2))))) : 0;
  return p.drive(() => {
    if (!lr) return !1;
    const de = performance.now();
    let { gather: Xe, haze: Ye } = qe;
    if (je === "waiting" || je === "snap") {
      const St = Be((de - et) / (h.gather + h.beat));
      if (Xe = H + Math.max(0, h.hold - H) * ii(St) * St, Ye = me, je === "snap") {
        const Ot = Math.max(h.strike, fe), nt = Ot > 0 ? h.snap * (1 - fe / Ot) : 0, Ve = nt > 0 ? Be((de - dt) / nt) : 1;
        if (Xe = fe + (Ot - fe) * ay(Ve), Ye = me + (1 - me) * ii(Ve), Ve >= 1)
          return qe = { gather: Xe, haze: Ye }, P == null || P.lean(Xe, Ye), Ee.to(Xe), gn(), !0;
      }
    } else if (je === "run") {
      if (R.lost)
        return pn(), !1;
      const St = de - He, Ot = Be(St / (Ge * 1e3)), nt = Math.max(0, 1 - St / Math.max(1, h.letGo)) ** 2;
      if (Xe = Le * nt, Ye = Math.min(1, Le) * nt, Ot >= 1)
        return pn(), !1;
      if (Ww(Ot, Oe, I, q, se, null, z), it) {
        if (z.hasCleared) zt();
        else if (b.cut) {
          b.cut[0].style.clipPath = Et();
          const oe = P == null ? void 0 : P.canvas.getBoundingClientRect();
          b.cut[1].style.clipPath = oe ? Et(oe.left, oe.top) : "";
        }
        ht && (ht.currentTime = ii(Be((z.radius * L - $t - 24) / (0.3 * B))) * 1e3);
      }
      let Ve = 0;
      for (const oe of Z)
        a3(oe, z, Oe, se, W), !(W.a <= 2e-3) && (Ae.data[Ve * 3] = W.x, Ae.data[Ve * 3 + 1] = W.y, Ae.data[Ve * 3 + 2] = Math.floor(oe.size * 10) + Math.min(W.a, 0.999), Ve++);
      Ae.count = Ve, R.setSize(I, q), R.setBlur(se.blur), R.render(z, se, Jw(Ot * Ge, I, q, 0, se.rimPulse), Ae, { floor: 0, gain: 1, round: !0, same: !tt, release: tt ? At : 0 });
    }
    return qe = { gather: Xe, haze: Ye }, P == null || P.lean(Xe, Ye), Ee.to(Xe), !0;
  }), !0;
}
const ii = (a) => a * a * (3 - 2 * a), ay = (a) => 1 - (1 - a) ** 3, iy = (a) => {
  const n = a.replace("#", ""), l = parseInt(n.length === 3 ? n.replace(/./g, "$&$&") : n, 16) || 0;
  return [(l >> 16) / 255, (l >> 8 & 255) / 255, (l & 255) / 255];
}, as = (a) => new Promise((n) => setTimeout(n, a));
function ly(a) {
  const n = (u) => {
    var d;
    if (s(), u.target !== document.documentElement) return;
    const f = document.elementFromPoint(a.clientX, a.clientY);
    !(f instanceof HTMLElement) || f === document.documentElement || (u.stopImmediatePropagation(), (d = f.closest("a[href], button, input, select, textarea, summary, [tabindex]")) == null || d.focus({ preventScroll: !0 }), f.click());
  }, l = setTimeout(() => s(), 1500), s = () => {
    clearTimeout(l), removeEventListener("click", n, !0);
  };
  addEventListener("click", n, !0);
}
function M3({ zone: a, along: n, lag: l, center: s, sideways: u, far: f }) {
  var w;
  const m = l + a, g = Math.ceil((m + a + 1.5 * n) / 4), y = g * 4, p = document.createElement("canvas");
  p.width = u ? g : 96, p.height = u ? 96 : g;
  const b = p.getContext("2d");
  if (!b) return null;
  const E = b.createImageData(p.width, p.height);
  for (let R = 0; R < 96; R++) {
    const C = Be(((R + 0.5) / 96 - s) / 0.5, -1, 1), O = m - l * C * C;
    for (let _ = 0; _ < g; _++) {
      const B = Be(((_ + 0.5) * 4 - O + a) / (2 * a)), G = f ? g - 1 - _ : _;
      E.data[(u ? R * p.width + G : G * p.width + R) * 4 + 3] = Math.round(255 * B * B * (3 - 2 * B));
    }
  }
  b.putImageData(E, 0, 0);
  const S = p.toDataURL("image/png"), T = new Image();
  return T.src = S, (w = T.decode) == null || w.call(T).catch(() => {
  }), { url: S, length: y, crest: m, read: T };
}
let lr = !1;
const T3 = () => typeof document < "u" && !document.hidden && typeof document.startViewTransition == "function" && !matchMedia("(prefers-reduced-motion: reduce)").matches, ry = (a, n, l, s) => Gw(a, { span: n ?? Math.min(innerWidth, innerHeight), keep: l, above: s, skip: l && ((u) => u === l) });
function sy(a, n, l, s) {
  const u = l > 0 && a instanceof HTMLElement ? a : null;
  if (!u) return { to: (h) => {
  }, end: () => {
  } };
  const f = u.getBoundingClientRect(), d = { origin: u.style.transformOrigin, transform: u.style.transform };
  return u.style.transformOrigin = `${n.x - f.left}px ${n.y - f.top}px`, {
    to: (h) => void (u.style.transform = `scale(${(1 / (1 + l * Ma.pull * Math.max(0, h - s))).toFixed(4)})`),
    end: () => {
      u.style.transformOrigin = d.origin, u.style.transform = d.transform;
    }
  };
}
let _1 = null;
function A3({ at: a, keep: n, under: l = n, span: s, above: u, tune: f, work: d, change: h, ...m }) {
  const g = { ...Jv, ...f }, y = m.from ?? g.from, p = m.colors !== void 0 ? m.colors : g.colors, b = _1;
  _1 = null;
  const E = T3() && !lr ? co() : null, S = E && g.look === "wave" ? x3() : null;
  if (E && S) return S3({ point: a, keep: n, under: l, span: s, above: u, work: d, change: h, S: g, from: y, colors: p != null && p.length ? p : null, taken: b, engine: E, w: S });
  const T = E && g3();
  if (!E || !T)
    return b == null || b.lean.end(), !1;
  lr = !0;
  const w = n instanceof HTMLElement ? n : null, R = w != null && w.contains(document.activeElement) ? document.activeElement : null;
  w && (w.inert = !0);
  const { canvas: C, gl: O, at: _ } = T, B = document.documentElement, G = innerWidth, P = innerHeight, H = Math.min(2, devicePixelRatio || 1), me = b != null && b.lean.canvas.isConnected ? b : null;
  let Ee = me ? me.lean : ry(a, s, n, u);
  const K = (me == null ? void 0 : me.gather) ?? 0, X = (me == null ? void 0 : me.haze) ?? 0, Y = sy(n, a, g.sink, K), U = () => g.beat > 0 ? as(g.beat) : void 0, ae = p != null && p.length ? p : null, L = y === "center", I = y === "left" || y === "right", q = y === "bottom" || y === "right", se = g.wake > 0 && !!ae, ue = Math.max(0.2, g.linger), Ge = se ? ue : Math.max(0.2, Math.sqrt(4.6 / g.tight)), Z = Math.hypot(Math.max(a.x, G - a.x), Math.max(a.y, P - a.y)) / P, Ae = L ? { start: 0, end: Z + Ge } : { start: -0.2, end: 1 + Ge + g.curve }, z = Be(I ? a.y / P : a.x / G), W = (de, Xe) => {
    const Ye = q ? 1 - Xe : Xe;
    return I ? [Ye * G, de * P] : [de * G, Ye * P];
  }, k = (de, Xe = 0, Ye = 0) => {
    const St = Ae.start + (Ae.end - Ae.start) * de, Ot = [], nt = (Ve, oe) => Ot.push(`${(Ve - Xe).toFixed(1)}px ${(oe - Ye).toFixed(1)}px`);
    if (L) {
      const Ve = [[-0.02, -0.02], [1.02, -0.02], [1.02, 1.02], [-0.02, 1.02], [-0.02, -0.02]];
      for (const [oe, be] of Ve) nt(oe * G, be * P);
      for (let oe = 0; oe <= 48; oe++) {
        const be = oe / 48 * Math.PI * 2;
        nt(a.x + Math.cos(be) * St * P, a.y + Math.sin(be) * St * P);
      }
      return `polygon(evenodd, ${Ot.join(", ")})`;
    }
    for (let Ve = 0; Ve <= 32; Ve++) {
      const oe = -0.02 + 1.04 * Ve / 32, be = Be((oe - z) / 0.5, -1, 1);
      nt(...W(oe, St - g.curve * be * be));
    }
    return nt(...W(1.02, St + 3)), nt(...W(-0.02, St + 3)), `polygon(${Ot.join(", ")})`;
  }, we = I ? G : P, ve = L ? 0 : Math.max(0, g.soft) * 0.5 * we / Math.sqrt(g.tight), _e = ve > 0 ? M3({ zone: ve, along: we, lag: g.curve * we, center: z, sideways: I, far: q }) : null, Oe = ((L ? Z : 1 + g.curve + ve / we) - Ae.start) / (Ae.end - Ae.start);
  C.width = Math.round(G * H), C.height = Math.round(P * H), C.style.width = `${G}px`, C.style.height = `${P}px`, O.viewport(0, 0, C.width, C.height), O.uniform2f(_.uRes, C.width, C.height), O.uniform1f(_.uTight, g.tight), O.uniform2f(_.uTravel, Ae.start, Ae.end), O.uniform1f(_.uHue, T.hue), O.uniform1f(_.uBrightness, B.getAttribute("data-theme") === "dark" ? g.dim : g.brightness), O.uniform1f(_.uSwell, g.swell), O.uniform1f(_.uCurve, g.curve), O.uniform1f(_.uCenter, z), O.uniform1f(_.uFrom, f3.indexOf(y)), O.uniform2f(_.uOrigin, a.x * H, a.y * H), O.uniform1f(_.uEdge, g.edge * H), O.uniform1f(_.uTones, g.tones), O.uniform1f(_.uWake, g.wake * H), O.uniform1f(_.uLine, Math.max(0.5, g.line) * H), O.uniform1f(_.uDots, g.dots), O.uniform1f(_.uDpr, H), O.uniform1f(_.uLinger, ue);
  const he = L && l ? l.getBoundingClientRect() : null, Ce = () => {
    const de = l != null && l.isConnected ? l.getBoundingClientRect() : null;
    if (!l || !de || de.width <= 0) return;
    const Xe = Math.min(de.width / 2, de.height / 2, parseFloat(getComputedStyle(l).borderTopLeftRadius) || 0);
    O.uniform4f(_.uUnder, (de.left + de.width / 2) * H, (de.top + de.height / 2) * H, de.width / 2 * H, de.height / 2 * H), O.uniform1f(_.uUnderR, Xe * H);
  };
  O.uniform4f(_.uUnder, 0, 0, 0, 0), he && Ce();
  const Ze = he ? Math.max(Math.hypot(he.left - a.x, he.top - a.y), Math.hypot(he.right - a.x, he.top - a.y), Math.hypot(he.left - a.x, he.bottom - a.y), Math.hypot(he.right - a.x, he.bottom - a.y)) : 0, ce = [(Ze + 24) / (Ae.end * P), (Ze + 24) / (Ae.end * P) + 0.3 / Ae.end].map((de) => Be(de, 0, 0.98)), _t = (de) => 1 - ii(Be((de - ce[0]) / Math.max(1e-3, ce[1] - ce[0])));
  if (O.uniform1f(_.uStops, ae ? 1 : 0), ae) for (let de = 0; de < 4; de++) O.uniform3f(_[`uC${de}`], ...iy(ae[de % ae.length]));
  const { a: Et, b: At, c: je, d: et } = g.palette;
  O.uniform3f(_.uPalA, Et[0], Et[1], Et[2]), O.uniform3f(_.uPalB, At[0], At[1], At[2]), O.uniform3f(_.uPalC, je[0], je[1], je[2]), O.uniform3f(_.uPalD, et[0], et[1], et[2]), O.clearColor(0, 0, 0, 0), O.clear(O.COLOR_BUFFER_BIT), document.body.appendChild(C);
  const dt = g.hold >= g.strike;
  let fe = "waiting";
  const He = performance.now();
  let Le = 0, qe = 0, tt = 0, it = 1, ht = 1, gt = { gather: K, haze: X, progress: 0, strength: 0 }, mt = null, zt = [];
  const qt = /* @__PURE__ */ new Set(), mn = () => {
    mt == null || mt.skipTransition(), Ee == null || Ee.end(), Ee = null;
  }, Zt = (de) => {
    mn(), de instanceof PointerEvent && de.isPrimary && de.button === 0 && ly(de);
  }, Gt = () => {
    mt = null;
    for (const de of zt) de.cancel();
    zt = [];
    for (const de of tc) removeEventListener(de, Zt, !0);
    B.removeAttribute("data-sweep"), ny(qt), n == null || n.removeAttribute("data-sweep-kept"), fe === "run" && mn();
  }, gn = () => {
    tt = performance.now(), it = gt.strength, ht = gt.gather, fe = "run";
  }, pn = () => {
    fe = "turn", Ee == null || Ee.still(), nc(qt), B.setAttribute("data-sweep", ""), he && (n == null || n.setAttribute("data-sweep-kept", ""));
    let de = Promise.resolve(), Xe = !1;
    const Ye = document.startViewTransition(async () => {
      de = Promise.resolve().then(h), Xe = !await Promise.race([de.then(() => !0, () => !0), as(ey).then(() => !1)]), Xe || nc(qt);
    });
    mt = Ye, Ye.finished.catch(() => {
    }).then(Gt), Ye.ready.then(
      () => {
        if (Xe) {
          Ye.skipTransition(), de.catch(() => {
          }).then(() => {
            mn(), requestAnimationFrame(gn);
          });
          return;
        }
        const St = (oe, be = 0, Qe = 0) => {
          try {
            const vt = B.animate({ clipPath: [k(0, be, Qe), k(1, be, Qe)] }, { duration: 1e3, fill: "both", easing: "linear", pseudoElement: oe });
            vt.pause(), zt.push(vt);
          } catch {
          }
        }, Ot = (oe, be = 0, Qe = 0) => {
          if (!_e) return !1;
          try {
            const vt = (Kt) => {
              const Xt = (Ae.start + (Ae.end - Ae.start) * Kt) * we - _e.crest, Wt = q ? we - Xt - _e.length : Xt;
              return I ? `${(Wt - be).toFixed(1)}px ${-Qe}px` : `${-be}px ${(Wt - Qe).toFixed(1)}px`;
            }, Mt = I ? `${_e.length}px ${P}px` : `${G}px ${_e.length}px`, kt = `url("${_e.url}")`, De = B.animate(
              { maskImage: [kt, kt], maskSize: [Mt, Mt], maskRepeat: ["no-repeat", "no-repeat"], maskPosition: [vt(0), vt(1)] },
              { duration: 1e3, fill: "both", easing: "linear", pseudoElement: oe }
            );
            return De.pause(), zt.push(De), !0;
          } catch {
            return !1;
          }
        }, nt = (oe, be = 0, Qe = 0) => void (Ot(oe, be, Qe) || St(oe, be, Qe));
        nt("::view-transition-old(root)");
        const Ve = Ee == null ? void 0 : Ee.canvas.getBoundingClientRect();
        if (Ve && nt("::view-transition-new(sweep-lean)", Ve.left, Ve.top), he)
          try {
            const oe = B.animate({ opacity: [1, 1, 0, 0], offset: [0, ce[0], ce[1], 1] }, { duration: 1e3, fill: "both", easing: "linear", pseudoElement: "::view-transition-old(sweep-keep)" });
            oe.pause(), zt.push(oe);
          } catch {
          }
        for (const oe of tc) addEventListener(oe, Zt, { capture: !0, passive: !0 });
        gn();
      },
      // No transition after all (the browser skipped it): the band still runs, over the new page.
      () => de.catch(() => {
      }).then(() => {
        mn(), gn();
      })
    );
  }, $t = () => {
    Ee == null || Ee.end(), Ee = null, Y.end(), mt == null || mt.skipTransition(), C.remove(), lr = !1, w && (w.inert = !1, R != null && R.isConnected && document.activeElement === document.body && R.focus({ preventScroll: !0 }));
  };
  return Promise.all([d, as(g.gather)]).then(U).then(
    () => {
      Le = performance.now(), qe = gt.gather, fe = "snap";
    },
    // The work failed: the page is let go and nothing turns.
    $t
  ), E.drive(() => {
    if (!lr) return !1;
    const de = performance.now();
    let { gather: Xe, haze: Ye, progress: St, strength: Ot } = gt, nt = { along: 0, ring: 0 };
    if (fe === "waiting" || fe === "snap") {
      const Ve = Be((de - He) / (g.gather + g.beat));
      if (Xe = K + Math.max(0, g.hold - K) * ii(Ve) * Ve, Ye = dt ? Math.max(X, Math.min(1, Xe)) : X, Ot = (dt ? 1 : 0.55) * ii(Ve), St = g.peek * ii(Ve), fe === "snap") {
        const oe = Math.max(g.strike, qe), be = oe > 0 ? g.snap * (1 - qe / oe) : 0, Qe = be > 0 ? Be((de - Le) / be) : 1;
        Xe = qe + (oe - qe) * ay(Qe), Ye = X + (1 - X) * ii(Qe), Ot = Math.max(Ot, ii(Qe)), Qe >= 1 && pn();
      }
    } else if (fe === "run") {
      const Ve = de - tt, oe = Be(Ve / g.run), be = Math.max(0, 1 - Ve / g.release) ** 2;
      Xe = ht * be, Ye = Math.min(1, ht) * be;
      const Qe = g.rippleRun > 0 ? Be(Ve / g.rippleRun) : 1;
      nt = { along: Ma.peek + (1 - Ma.peek) * (1 - (1 - Qe) ** 2.4), ring: g.ripple * (1 - Qe) ** 1.2 * ii(Be(Ve / g.ramp)) }, St = g.peek + (1 - g.peek) * (1 - (1 - oe) ** 2.4), Ot = (se ? 1 - ii(Be((oe - 0.7) / 0.3)) : (1 - oe) ** 1.2) * (it + (1 - it) * ii(Be(Ve / g.ramp)));
      for (const vt of zt) vt.currentTime = Be(St) * 1e3;
      if (mt && St >= Oe && mn(), oe >= 1)
        return $t(), !1;
    }
    return gt = { gather: Xe, haze: Ye, progress: St, strength: Ot }, Ee == null || Ee.lean(Xe, Ye), Y.to(Xe), Ee == null || Ee.ripple(nt.along, nt.ring), O.uniform1f(_.uTime, (de - T.born) / 1e3), O.uniform1f(_.uProgress, St), O.uniform1f(_.uAlpha, Be(Ot * g.alpha, 0, 1.5)), O.uniform1f(_.uUnderA, fe === "run" ? _t(St) : 1), O.uniform1f(_.uDusk, Be(g.dusk) * Be(Xe)), he && Ce(), O.clear(O.COLOR_BUFFER_BIT), O.drawArrays(O.TRIANGLE_STRIP, 0, 4), !0;
  }), !0;
}
function R3(a, n = Jv.from) {
  const l = a.getBoundingClientRect(), s = n === "center" && a.matches('[role="slider"]'), u = { x: s ? l.right - l.height / 2 : l.left + l.width / 2, y: l.top + l.height / 2 };
  let f = 0;
  for (const y of document.querySelectorAll("[data-sweep-above]")) f = Math.max(f, y.getBoundingClientRect().bottom);
  const d = f < u.y ? f : 0, h = n === "top" ? { x: u.x, y: d } : n === "bottom" ? { x: u.x, y: innerHeight } : n === "left" ? { x: 0, y: u.y } : n === "right" ? { x: innerWidth, y: u.y } : u, m = n === "center" && f < u.y ? (u.y - f) / Ma.reach : 1 / 0, g = s && a.querySelector('[data-glass-slide="disc"]') || a;
  return { at: h, keep: a.closest("[data-sweep-keep]") ?? a, under: g, span: Math.min(innerWidth, innerHeight, m), above: d, from: n };
}
const C3 = {
  sm: { host: "h-8 pl-4 text-[13px]", drop: "size-8 [&_svg]:size-3.5", apart: 52, merged: 30, cap: 32 },
  md: { host: "h-10 pl-5 text-sm", drop: "size-10 [&_svg]:size-4", apart: 65, merged: 36, cap: 40 },
  lg: { host: "h-12 pl-6 text-[15px]", drop: "size-12 [&_svg]:size-[18px]", apart: 78, merged: 42, cap: 48 }
}, _3 = {
  // Text follows the glass's own tone once it draws, so it reads on any backdrop.
  clear: "border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900",
  tinted: ""
}, z1 = { duration: 0.25, gap: 0.01 }, z3 = 0.25, O3 = 0.54, D3 = 0.6, N3 = `
@keyframes glass-letter{from{opacity:0;filter:blur(10px) brightness(0)}}
[data-glass-letter]{animation:glass-letter var(--glass-letter-time,.4s) var(--glass-letter-ease,ease-out) both;animation-delay:calc(var(--glass-c,0) * .01s)}
@keyframes glass-fade{from{opacity:0}}
@media (prefers-reduced-motion:reduce){[data-glass-letter]{animation:glass-fade .15s ease-out both}}
`, ku = (a) => `linear-gradient(${a},transparent,#000 8px,#000 calc(100% - 8px),transparent)`, B3 = {
  maskImage: `${ku("to right")},${ku("to bottom")}`,
  maskComposite: "intersect",
  WebkitMaskImage: `${ku("to right")},${ku("to bottom")}`,
  WebkitMaskComposite: "source-in"
}, O1 = { scale: "var(--glass-bend, 1)" }, Yd = "duration-300 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none", kh = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": !0 }, k3 = () => /* @__PURE__ */ re.jsxs("svg", { ...kh, strokeWidth: "2", children: [
  /* @__PURE__ */ re.jsx("path", { d: "M4 12h14" }),
  /* @__PURE__ */ re.jsx("path", { d: "m11 5 7 7-7 7" })
] }), L3 = () => /* @__PURE__ */ re.jsx("svg", { ...kh, strokeWidth: "2.5", "data-glass-spin": "", children: /* @__PURE__ */ re.jsx("path", { d: "M21 12a9 9 0 1 1-6.22-8.56" }) }), U3 = () => /* @__PURE__ */ re.jsx("svg", { ...kh, strokeWidth: "2.5", children: /* @__PURE__ */ re.jsx("path", { "data-glass-draw": "", d: "M4.5 12.75l6 6 9-13.5" }) });
function F3({
  children: a,
  onAction: n,
  onActionError: l,
  pendingLabel: s,
  successLabel: u,
  errorLabel: f,
  resetAfter: d = 0,
  resetKey: h,
  icon: m,
  sweep: g = !1,
  material: y = "clear",
  size: p = "md",
  tint: b,
  disabled: E = !1,
  className: S = "",
  type: T = "button",
  ...w
}) {
  const R = C3[p], [C, O] = xe.useState("idle"), [_, B] = xe.useState(!1), [G, P] = xe.useState(!1), [H, me] = xe.useState(), [Ee, K] = xe.useState(0), X = xe.useRef(null), Y = xe.useRef(!0), U = C === "pending" ? s ?? a : C === "success" ? u ?? a : _ ? f ?? a : a;
  xe.useEffect(() => {
    const Z = X.current;
    if (!Z) return;
    const Ae = new ResizeObserver(() => me(Z.offsetWidth));
    return Ae.observe(Z), () => Ae.disconnect();
  }, []), xe.useEffect(() => (Y.current = !0, () => {
    Y.current = !1;
  }), []), xe.useEffect(() => {
    if (C !== "success" || !d) return;
    const Z = setTimeout(() => O("idle"), d);
    return () => clearTimeout(Z);
  }, [C, d]);
  const ae = xe.useRef(0), L = xe.useRef(h);
  xe.useEffect(() => {
    Object.is(L.current, h) || (L.current = h, ae.current++, O("idle"), B(!1));
  }, [h]);
  const I = (Z) => {
    if (C !== "idle" || E) return;
    const Ae = ++ae.current, z = () => Y.current && Ae === ae.current;
    P(!0), B(!1), O("pending");
    const W = new Promise((he) => he(n())), k = () => {
      z() && (O("success"), K((he) => he + 1));
    }, we = (he) => {
      z() && (O("idle"), B(!0)), l == null || l(he);
    }, ve = g === !0 ? {} : g || null;
    if (!ve) return void W.then(k, we);
    const _e = () => {
      let he;
      return Xv.flushSync(() => {
        var Ce;
        k(), he = (Ce = ve.change) == null ? void 0 : Ce.call(ve);
      }), he;
    }, Oe = R3(Z, ve.from);
    y === "clear" && (Oe.under = null), A3({ ...Oe, colors: ve.colors, tune: ve.tune, work: W, change: _e }) ? W.catch(we) : W.then(_e, we);
  }, q = G ? { "data-glass-in": "" } : {}, se = typeof U == "string", ue = G ? se ? z1.duration + z1.gap * Math.max(0, Array.from(U).length - 1) : z3 : 0, Ge = Math.max(ue, G ? O3 : 0) + D3;
  return /* @__PURE__ */ re.jsxs(
    "button",
    {
      type: T,
      "data-glass-host": "",
      "data-glass-tempo": "quick",
      "data-state": C,
      "aria-busy": C === "pending",
      "aria-disabled": C !== "idle" || void 0,
      disabled: E,
      onClick: (Z) => I(Z.currentTarget),
      style: { paddingRight: R.merged },
      className: `inline-flex shrink-0 cursor-pointer items-center rounded-full font-semibold whitespace-nowrap outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:cursor-default ${R.host} ${_3[y]} ${S}`,
      ...w,
      children: [
        /* @__PURE__ */ re.jsx(Nh, { material: y, tint: b, droplet: C === "idle" ? "apart" : "merged", pulse: Ee, pulseHold: Ge }),
        /* @__PURE__ */ re.jsx("style", { href: "liquid-glass-letters", precedence: "default", children: N3 }),
        /* @__PURE__ */ re.jsxs("span", { "aria-hidden": !0, className: `relative -m-4 box-content inline-flex overflow-hidden p-4 transition-[width] ${Yd}`, style: { width: H, ...B3, ...O1 }, children: [
          /* @__PURE__ */ re.jsx("span", { ref: X, className: "invisible absolute", children: U }),
          se ? /* @__PURE__ */ re.jsx("span", { children: Array.from(U, (Z, Ae) => /* @__PURE__ */ re.jsx("span", { ...G ? { "data-glass-letter": "" } : {}, style: { "--glass-c": Ae }, children: Z }, Ae)) }, C) : /* @__PURE__ */ re.jsx("span", { ...q, children: U }, C)
        ] }),
        /* @__PURE__ */ re.jsx("span", { "aria-hidden": !0, className: `shrink-0 transition-[width] ${Yd}`, style: { width: C === "idle" ? R.apart - R.merged : 0 } }),
        C === "idle" && /* @__PURE__ */ re.jsx("span", { "aria-hidden": !0, "data-glass-fallback": "", className: "pointer-events-none absolute inset-y-2 w-px bg-current opacity-20", style: { right: R.cap } }),
        /* @__PURE__ */ re.jsx("span", { "aria-hidden": !0, "data-glass-drop": "", className: `pointer-events-none absolute top-0 right-0 flex items-center justify-center transition-[translate] [&_svg]:shrink-0 ${Yd} ${R.drop}`, style: { ...O1, translate: C === "idle" ? void 0 : "-3px" }, children: /* @__PURE__ */ re.jsx("span", { className: "flex", ...q, children: C === "pending" ? /* @__PURE__ */ re.jsx(L3, {}) : C === "success" ? /* @__PURE__ */ re.jsx(U3, {}) : m ?? /* @__PURE__ */ re.jsx(k3, {}) }, C) }),
        /* @__PURE__ */ re.jsx("span", { className: "sr-only", children: a }),
        /* @__PURE__ */ re.jsx("span", { role: "status", className: "sr-only", children: C === "pending" ? s ?? "" : C === "success" ? u ?? "" : _ ? f ?? "" : "" })
      ]
    }
  );
}
var H3 = 4, oy = (a, n) => !!(a.compareDocumentPosition(n) & H3), uy = (a, n) => oy(a, n) ? -1 : 1, q3 = 16, G3 = 32;
function cy(a) {
  let n = a.length < q3 ? null : a[0].el.parentNode;
  for (; n && !a.every(({ el: l }) => n.contains(l)); )
    n = n.parentNode;
  if (n) {
    const l = new Map(
      a.map((d) => [d.el, d])
    ), s = [], u = a[0].el.ownerDocument.createTreeWalker(n, 1);
    let f = a.length * G3;
    for (let d = n; d && f--; d = u.nextNode()) {
      const h = l.get(d);
      if (h && s.push(h) === a.length)
        return s;
    }
  }
  return a.sort((l, s) => uy(l.el, s.el));
}
function j3() {
  const a = /* @__PURE__ */ new Map();
  let n, l = [], s = !1, u;
  const f = /* @__PURE__ */ new Set(), d = (y) => a.get(y.key) === y;
  function h(y, p) {
    var E;
    u ?? (u = new MutationObserver(() => n = void 0));
    const b = (E = p[p.length - 1]) == null ? void 0 : E.el;
    for (const { el: S } of y)
      for (let T = S.parentNode; T && !f.has(T) && (f.add(T), u.observe(T, { childList: !0 }), !T.contains(b)); T = T.parentNode)
        ;
  }
  function m() {
    const y = [...a.values()], p = cy(y.filter((b) => b.el.isConnected));
    return p.length < y.length ? p : (typeof MutationObserver < "u" && (u == null || u.disconnect(), f.clear(), h(p, p)), n = p);
  }
  function g(y) {
    const p = l.filter(d);
    if (p.some((E) => !E.el.isConnected))
      return;
    const b = y.filter(d);
    if (!(p.length * Math.log2(b.length + 2) > b.length)) {
      for (const E of p) {
        let S = 0, T = b.length;
        for (; S < T; ) {
          const w = S + T >> 1;
          oy(b[w].el, E.el) ? S = w + 1 : T = w;
        }
        b.splice(S, 0, E);
      }
      return u && h(p, b), b;
    }
  }
  return {
    /** The entries in the page, in document order. Shared until one is added, removed or moved. */
    list() {
      return u != null && u.takeRecords().length && (n = void 0), n && (l.length || s) && (n = g(n)), l = [], s = !1, n ?? m();
    },
    /** Adds an entry, or replaces the one with its key. Returns its removal. */
    add(y) {
      return n && a.has(y.key) && (s = !0), a.set(y.key, y), n && l.push(y), () => {
        d(y) && (a.delete(y.key), s = !0, a.size || (u == null || u.disconnect(), f.clear(), n = void 0));
      };
    },
    get: (y) => a.get(y),
    size: () => a.size
  };
}
var fy = (a) => a.isTrusted, Zu = /* @__PURE__ */ new WeakMap();
function dy(a) {
  return Object.getOwnPropertyDescriptor(Object.getPrototypeOf(a), "value");
}
function Lh(a, n) {
  setTimeout(() => {
    a.defaultPrevented || n();
  });
}
var X3 = /* @__PURE__ */ new Set();
function hy(a) {
  for (let n = a; n; n = n.parentElement)
    if (X3.has(n))
      return !0;
  return !1;
}
function hh(a, n, l) {
  l != null && l.asUser && !hy(a) ? (dy(a).set.call(a, n), a.dispatchEvent(new Event("input", { bubbles: !0, composed: !0 }))) : a.value !== n && (a.value = n);
}
function Vd(a, n) {
  var l;
  (l = Zu.get(a)) == null || l.forEach((s) => s(n));
}
function my(a, n) {
  let l = Zu.get(a);
  return l || (l = /* @__PURE__ */ new Set(), Zu.set(a, l), Y3(a)), l.add(n), () => {
    l.delete(n), !l.size && (Zu.delete(a), V3(a));
  };
}
var mh = /* @__PURE__ */ new WeakMap(), Pd = /* @__PURE__ */ new WeakMap();
function Y3(a) {
  let n = Pd.get(a);
  if (!n || !Object.getOwnPropertyDescriptor(a, "value")) {
    const d = Object.getOwnPropertyDescriptor(a, "value"), h = d ?? dy(a), m = {
      configurable: !0,
      enumerable: h.enumerable,
      get() {
        return h.get.call(a);
      },
      set(g) {
        h.set.call(a, g), Vd(a, "write");
      }
    };
    Object.defineProperty(a, "value", m), n = {
      wrapper: m,
      unwrap: () => {
        d ? Object.defineProperty(a, "value", d) : delete a.value;
      }
    }, Pd.set(a, n);
  }
  const { wrapper: l, unwrap: s } = n, u = () => Vd(a, "input"), f = (d) => {
    d.target === a.form && Lh(d, () => Vd(a, "reset"));
  };
  a.addEventListener("input", u), a.ownerDocument.addEventListener("reset", f, !0), mh.set(a, () => {
    var d;
    a.removeEventListener("input", u), a.ownerDocument.removeEventListener("reset", f, !0), ((d = Object.getOwnPropertyDescriptor(a, "value")) == null ? void 0 : d.set) === l.set && (s(), Pd.delete(a));
  });
}
function V3(a) {
  var n;
  (n = mh.get(a)) == null || n(), mh.delete(a);
}
function P3(a, n) {
  return a !== void 0 && n === void 0;
}
var Uh = /* @__PURE__ */ new WeakMap();
function gh(a) {
  var n;
  return a ? (n = Uh.get(a)) == null ? void 0 : n.internals : void 0;
}
var Id = /* @__PURE__ */ new Map();
function I3(a) {
  if (typeof document > "u")
    return "";
  if (!Id.has(a)) {
    const n = Object.assign(document.createElement("input"), { type: a });
    n.name = "message", n.required = !0, Id.set(a, n.validationMessage);
  }
  return Id.get(a);
}
var Q3 = /* @__PURE__ */ new Set([
  "text",
  "search",
  "url",
  "tel",
  "email",
  "password",
  "date",
  "month",
  "week",
  "time",
  "datetime-local",
  "number"
]), Z3 = /* @__PURE__ */ new WeakSet(), K3 = (a) => Array.from(
  a.getRootNode().querySelectorAll("button, input[type=submit], input[type=image]")
).find(
  (n) => n.form === a && (n.type === "submit" || n.type === "image")
), W3 = (a) => a.filter(
  (n) => n instanceof HTMLInputElement && Q3.has(n.type)
);
function $3(a) {
  if (!a)
    return;
  const n = K3(a);
  if (n) {
    n.disabled || n.click();
    return;
  }
  W3(Array.from(a.elements)).filter((l) => !Z3.has(l)).length <= 1 && a.requestSubmit();
}
function J3(a, n = ["input", "change"]) {
  !a || hy(a) || queueMicrotask(() => {
    a.isConnected && (n.includes("input") && a.dispatchEvent(new Event("input", { bubbles: !0, composed: !0 })), n.includes("change") && a.dispatchEvent(new Event("change", { bubbles: !0 })));
  });
}
function eE(a) {
  for (let n = a.parentElement; n; n = n.parentElement) {
    if (!(n instanceof HTMLFieldSetElement) || !n.disabled)
      continue;
    const l = n.querySelector(":scope > legend");
    if (!(l != null && l.contains(a)))
      return !0;
  }
  return !1;
}
var tE = "position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;opacity:0;pointer-events:none";
function nE(a, n) {
  const l = [], s = (f) => {
    f.target === a.form && Lh(f, () => {
      n.reset(), n.write();
    });
  };
  a.ownerDocument.addEventListener("reset", s, !0), l.push(
    () => a.ownerDocument.removeEventListener("reset", s, !0)
  );
  const u = () => n.focus();
  return a.addEventListener("focus", u), l.push(() => a.removeEventListener("focus", u)), l.push(Fh(a, n.disabled)), () => l.forEach((f) => f());
}
var D1 = /* @__PURE__ */ new WeakMap();
function Fh(a, n) {
  let l, s, u = !0;
  const f = () => {
    if (s) {
      s.disconnect();
      for (let m = a.parentElement; m != null && m.closest("fieldset"); m = m.parentElement)
        s.observe(m, {
          childList: !0,
          attributeFilter: ["disabled"]
        });
    }
    const h = eE(a);
    h !== l && n(l = h);
  }, d = () => {
    u && (typeof MutationObserver < "u" && (s = new MutationObserver(f)), f(), D1.set(a, f));
  };
  return a.isConnected ? d() : queueMicrotask(d), () => {
    u = !1, s == null || s.disconnect(), D1.delete(a);
  };
}
var li = (a) => a.disabled || a.formDisabled, aE = (a, n) => Fh(a, (l) => n.set({ formDisabled: l }));
function iE(a, n) {
  const l = () => {
    var h;
    const f = n.checked();
    a.checked !== f && (a.checked = f);
    const d = ((h = n.indeterminate) == null ? void 0 : h.call(n)) ?? !1;
    a.indeterminate !== d && (a.indeterminate = d);
  };
  l();
  const s = [
    n.subscribe(l),
    nE(a, { ...n, write: l })
  ], u = (f) => {
    var h, m;
    const d = (h = n.control) == null ? void 0 : h.call(n);
    !d || N1(d) || (f.preventDefault(), n.focus(), (m = n.activate) == null || m.call(n, f));
  };
  return a.addEventListener("click", u), s.push(() => a.removeEventListener("click", u)), queueMicrotask(() => {
    var d;
    const f = (d = n.control) == null ? void 0 : d.call(n);
    f && !N1(f) && s.push(py(f, () => gy(a)));
  }), () => s.forEach((f) => f());
}
function lE(a, n) {
  const l = Uh.get(a);
  return l ? l.bind(a, l.internals, n) : () => {
  };
}
var rE = 0;
function N1(a) {
  return a instanceof HTMLButtonElement || a instanceof HTMLInputElement || a instanceof HTMLSelectElement || a instanceof HTMLTextAreaElement || a instanceof HTMLMeterElement || a instanceof HTMLOutputElement || a instanceof HTMLProgressElement || Uh.has(a);
}
function sE(a, n = a) {
  return gh(a) ? py(n, () => gy(a), a) : () => {
  };
}
function gy(a) {
  const n = [], l = a.closest("label");
  return (l == null ? void 0 : l.control) === a && n.push(l), a.id && a.getRootNode().querySelectorAll(`label[for="${CSS.escape(a.id)}"]`).forEach((u) => {
    u !== l && u.control === a && n.push(u);
  }), n.sort(uy);
}
function py(a, n, l = a) {
  let s;
  const u = () => {
    const f = a.getAttribute("aria-labelledby");
    if (a.hasAttribute("aria-label") || f !== null && f !== s)
      return;
    const d = n();
    for (const m of d)
      m.id || (m.id = `ui-sdk-label-${++rE}`);
    const h = d.map((m) => m.id).join(" ");
    if (!h) {
      s !== void 0 && a.removeAttribute("aria-labelledby"), s = void 0;
      return;
    }
    s = h, f !== h && a.setAttribute("aria-labelledby", h);
  };
  return queueMicrotask(u), l.addEventListener("focusin", u), () => l.removeEventListener("focusin", u);
}
var B1 = !1;
var oE = /* @__PURE__ */ new Set([
  "image-load",
  "image-error",
  "imperative",
  "item-removed",
  "unmount",
  "reset",
  "restore",
  "timeout",
  "resize",
  "page-hide"
]), Tl;
function vy(a, n) {
  if (Tl === "agent")
    return Tl;
  if (oE.has(a))
    return "programmatic";
  if (n) {
    const l = n();
    return l === "programmatic" && Tl ? Tl : l;
  }
  return Tl ?? "programmatic";
}
function fc(a, n) {
  const l = Tl;
  Tl = a;
  try {
    return n();
  } finally {
    Tl = l;
  }
}
function uE(a, n, l = !0) {
  if (!l)
    return { ...a, source: n };
  let s = !1;
  return {
    ...a,
    source: n,
    cancel: () => {
      s = !0;
    },
    get canceled() {
      return s;
    }
  };
}
var cE = "Loading", fE = 1e3, dE = /* @__PURE__ */ new WeakSet(), hE = (a) => !!a && typeof a.then == "function" && !dE.has(a), mE = /* @__PURE__ */ Symbol("canceled action");
function gE(a, n, l) {
  const s = (d) => {
    l.failed(d);
  }, u = () => fc(n, l.done);
  let f;
  try {
    f = a({ source: n });
  } catch (d) {
    return s(d);
  }
  if (f !== mE) {
    if (!hE(f))
      return u();
    l.pending(!0), f.then(
      () => {
        l.pending(!1), u();
      },
      (d) => {
        l.pending(!1), s(d);
      }
    );
  }
}
function pE(a, n) {
  const l = () => {
    const d = a.options().pendingAnnouncement ?? cE;
    import("./announce-BOtyNZvg.js").then(
      ({ announce: h }) => u && h(d),
      () => {
      }
    );
  };
  let s, u = !1;
  const f = a.store.subscribe(() => {
    const d = n();
    d !== u && (u = d, clearTimeout(s), d && (s = setTimeout(l, fE)));
  });
  a.onDestroy(() => {
    u = !1, clearTimeout(s), f();
  });
}
function Hh(a) {
  return a.tagName === "BUTTON" ? "button" : a.matches("a[href]") ? "link" : "other";
}
function vE(a) {
  return {
    role: (n, l) => a(n, l) === "other" ? "button" : void 0,
    roles: ["button"]
  };
}
function yE(a, n) {
  const l = a === "button", s = a === "unknown", u = l || s, f = n.disabled && !n.focusable, h = f && !u ? "-1" : a === "other" ? "0" : void 0;
  return {
    type: u ? n.type : void 0,
    disabled: u && f ? "" : void 0,
    "aria-disabled": n.disabled && (s || !(l && f)) ? "true" : void 0,
    tabindex: n.tabindex ?? h
  };
}
function yy(a, n) {
  fy(a) ? fc("keyboard", () => n.click()) : n.click();
}
function bE(a, n) {
  a.target !== n || Hh(n) !== "other" || (a.key === "Enter" ? (a.preventDefault(), a.repeat || yy(a, n)) : a.key === " " && a.preventDefault());
}
function xE(a, n) {
  a.target === n && a.key === " " && Hh(n) === "other" && yy(a, n);
}
var fo = /* @__PURE__ */ new WeakMap(), _l, Ku = !1;
function wE(a) {
  try {
    a();
  } finally {
  }
}
function EE(a) {
  const n = _l, l = { starts: [] };
  _l = l;
  let s;
  try {
    s = a();
  } finally {
    _l = n;
  }
  return fo.set(s, l), n ? n.starts.push(() => (ph(s), () => qh(s))) : !Ku && typeof document < "u" && ph(s), s;
}
function SE(a) {
  const n = Ku;
  Ku = !0;
  try {
    return a();
  } finally {
    Ku = n;
  }
}
function by(a) {
  _l && _l.starts.push(a);
}
function ME(a, n) {
  const l = _l, s = { starts: [] };
  _l = s;
  try {
    n();
  } finally {
    _l = l;
  }
  const u = fo.get(a);
  if (u) {
    u.starts.push(...s.starts);
    for (const f of u.stops ? s.starts : []) {
      const d = f();
      d && u.stops.push(d);
    }
  }
}
function ph(a) {
  const n = fo.get(a);
  if (!n || n.stops)
    return;
  const l = n.stops = [];
  for (const s of n.starts) {
    const u = s();
    u && l.push(u);
  }
}
function qh(a) {
  const n = fo.get(a), l = n == null ? void 0 : n.stops;
  l && (n.stops = void 0, l.forEach((s) => s()));
}
function TE(a) {
  qh(a), fo.delete(a);
}
var xy = /* @__PURE__ */ Symbol.for("ui-sdk.controller.attach"), wy = /* @__PURE__ */ Symbol.for("ui-sdk.controller.detach"), AE = /* @__PURE__ */ Symbol.for("ui-sdk.controller.attached");
function k1(a, n) {
  var l;
  (l = a == null ? void 0 : a[xy]) == null || l.call(a, n);
}
function L1(a, n) {
  var l;
  (l = a == null ? void 0 : a[wy]) == null || l.call(a, n);
}
var RE = (a) => typeof a == "string" && /^[a-z]/.test(a) && !/^(internal|then|toJSON)$/.test(a) && !(a in {});
function CE() {
  let a;
  const n = /* @__PURE__ */ new Map(), l = (d) => d === "internal" || a == null ? void 0 : a[d], s = (d) => {
    let h = n.get(d);
    return h || (h = (...m) => {
      const g = l(d);
      if (typeof g == "function")
        return g.apply(a, m);
    }, n.set(d, h), h);
  }, u = (d) => {
    if (!a)
      return RE(d) ? s(d) : void 0;
    const h = l(d);
    return typeof h == "function" ? s(d) : h;
  }, f = (d) => d !== "internal" && !!a && Object.hasOwn(a, d);
  return new Proxy(/* @__PURE__ */ Object.create(null), {
    get(d, h) {
      return h === xy ? (m) => {
        a = m;
      } : h === AE ? a !== void 0 : h === wy ? (m) => {
        a === m && (a = void 0);
      } : u(h);
    },
    has: (d, h) => f(h),
    ownKeys: () => a ? Reflect.ownKeys(a).filter(f) : [],
    getOwnPropertyDescriptor: (d, h) => f(h) ? { value: u(h), enumerable: !0, configurable: !0 } : void 0
  });
}
function _E(a, n) {
  let l = a.options().controller, s = !1;
  by(() => (s = !0, k1(l, n), () => {
    s = !1, L1(l, n);
  })), a.onOptions(({ controller: u }) => {
    u !== l && (L1(l, n), l = u, s && k1(u, n));
  });
}
var vh = /* @__PURE__ */ new WeakMap();
function zE(a, n) {
  let l = vh.get(a);
  l || vh.set(a, l = []), l.push(n);
}
function OE(a, n, l) {
  zE(a.store, {
    from: "options",
    keys: n,
    derive: l
  });
}
function DE(a, n, l, s) {
  const u = vh.get(a);
  if (!u)
    return l;
  let f = l ?? {};
  for (const d of u) {
    if (!l && d.from === "state")
      continue;
    const h = { ...s, ...f }, m = d.from === "state" ? a.view(h, () => d.derive(h)) : d.derive(f, s, n);
    f = { ...f };
    for (const g of d.keys)
      m && g in m ? f[g] = m[g] : d.from === "state" && (f[g] = h[g]);
  }
  return l || Object.keys(f).length ? f : void 0;
}
var ac = /* @__PURE__ */ new Set();
function Ey(a) {
  ac.add(a), queueMicrotask(() => {
    ac.delete(a) && a();
  });
}
function NE() {
  for (const a of ac)
    ac.delete(a), a();
}
var U1 = () => {
  var a;
  return globalThis[a = /* @__PURE__ */ Symbol.for("ui-sdk.styles@1")] ?? (globalThis[a] = /* @__PURE__ */ new WeakMap());
}, Qd = /* @__PURE__ */ new WeakMap();
function Sy(a) {
  var s, u, f;
  if (Qd.has(a))
    return Qd.get(a);
  let n;
  for (let d = a; d && !n; d = (u = (s = d.defaultView) == null ? void 0 : s.frameElement) == null ? void 0 : u.ownerDocument)
    n = (f = d.head) == null ? void 0 : f.querySelector('meta[property="csp-nonce"]');
  const l = n ? n.nonce || n.getAttribute("nonce") || "" : null;
  return Qd.set(a, l), l;
}
function BE(a, n, l) {
  if (!a.head)
    return;
  const s = a.defaultView;
  Sy(a) === "" && s && "adoptedStyleSheets" in a ? LE(a, s, n, l) : kE(a, n, l);
}
var Zd = /* @__PURE__ */ new WeakMap();
function kE(a, n, l) {
  const s = a.getElementById(n);
  if (s) {
    if (Zd.get(s) === l)
      return;
    s.textContent !== l && (s.textContent = l), Zd.set(s, l);
    return;
  }
  const u = a.createElement("style");
  u.id = n;
  const f = Sy(a);
  f && (u.nonce = f), u.textContent = l, Zd.set(u, l);
  const d = a.head.querySelectorAll(':scope > style[id^="ui-sdk-"]');
  d.length ? d[d.length - 1].after(u) : a.head.prepend(u);
}
function LE(a, n, l, s) {
  let u = U1().get(a);
  u || U1().set(a, u = /* @__PURE__ */ new Map());
  let f = u.get(l);
  f || u.set(l, f = { sheet: new n.CSSStyleSheet(), css: "" }), f.css !== s && (f.sheet.replaceSync(s), f.css = s), a.adoptedStyleSheets.includes(f.sheet) || (a.adoptedStyleSheets = [...a.adoptedStyleSheets, f.sheet]);
}
function UE(a) {
  BE(
    a,
    "ui-sdk-hidden",
    '@layer ui-sdk { :where([data-slot][hidden]:not([hidden="until-found"])) { display: none !important } }'
  );
}
function Wu(a, n, l, s) {
  return a.addEventListener(n, l, s), () => a.removeEventListener(n, l, s);
}
function FE(a) {
  const n = "nativeEvent" in a ? a.nativeEvent : a;
  return n.isComposing === !0 || n.keyCode === 229;
}
var ic = /* @__PURE__ */ new WeakSet();
function zl(a, n) {
  return Object.is(a, n) ? !0 : !Array.isArray(a) || !Array.isArray(n) || a.length !== n.length || ic.has(a) || ic.has(n) ? !1 : a.every((l, s) => Object.is(l, n[s]));
}
var F1 = (a) => {
  if (typeof a != "object" || a === null)
    return !1;
  const n = Object.getPrototypeOf(a);
  return n === Object.prototype || n === null;
};
function HE(a, n) {
  return yh(a, n, void 0);
}
function yh(a, n, l) {
  if (Object.is(a, n))
    return !0;
  const s = Array.isArray(a) && Array.isArray(n);
  if (!s && !(F1(a) && F1(n)))
    return !1;
  if (l) {
    for (let f = 0; f < l.length; f += 2)
      if (l[f] === a && l[f + 1] === n)
        return !0;
  }
  const u = l ?? [];
  u.push(a, n);
  try {
    if (s) {
      const m = a, g = n;
      if (m.length !== g.length || ic.has(m) || ic.has(g))
        return !1;
      for (let y = 0; y < m.length; y++)
        if (!yh(m[y], g[y], u))
          return !1;
      return !0;
    }
    const f = a, d = n, h = Object.keys(f);
    if (h.length !== Object.keys(d).length)
      return !1;
    for (const m of h)
      if (!(m in d) || !yh(f[m], d[m], u))
        return !1;
    return !0;
  } finally {
    u.length -= 2;
  }
}
function qE(a, n) {
  let l = a, s = 0, u = 0, f, d, h = !1, m;
  const g = /* @__PURE__ */ new Set(), y = /* @__PURE__ */ new Map();
  let p;
  const b = {
    get() {
      return m ?? E();
    },
    // `delivered` marks keys `follow` already delivers, which parts that read
    // them through the framework skip.
    set(T, w = !1) {
      if (f && !w && !h) {
        const _ = E();
        if (_ !== l) {
          const B = { ..._ };
          for (const G in T)
            delete B[G];
          b.set(B, !0);
        }
      }
      const R = [];
      for (const _ in T)
        zl(l[_], T[_]) || R.push(_);
      if (!R.length)
        return;
      const C = l;
      l = { ...l, ...T };
      const O = R.every((_) => n.includes(_));
      S(R, C, O, w);
    },
    subscribe(T) {
      return g.add(T), () => {
        g.delete(T);
      };
    },
    // The listeners of parts that select values, which `kernel/selects.ts` installs once.
    setFanout(T) {
      p = T;
    },
    // Keys `get()` reads from `read` from now on, ahead of `set`, like a
    // framework's props it hands over from an effect. `read` gets the state
    // the store holds.
    follow(T) {
      f = T;
    },
    // Runs `read` with `get()` returning `next`, for state derived from state
    // the store doesn't hold yet, like what the framework is rendering.
    view(T, w) {
      const R = m;
      m = T;
      try {
        return w();
      } finally {
        m = R;
      }
    }
  };
  function E() {
    if (!f || h)
      return l;
    h = !0;
    let T;
    try {
      T = f(l);
    } finally {
      h = !1;
    }
    if (!T)
      return l;
    if ((d == null ? void 0 : d.state) === l && d.over === T)
      return d.result;
    let w = l;
    for (const R in T)
      if (!zl(l[R], T[R])) {
        w = { ...l, ...T };
        break;
      }
    return d = { state: l, over: T, result: w }, w;
  }
  function S(T, w, R, C) {
    R || s++, C || u++;
    const O = (_) => _(R, C, T);
    g.forEach(O);
    for (const [_, B] of y)
      (!T.length || T.some((G) => !Object.hasOwn(_, G))) && B.forEach(O);
    p == null || p(T, w, O);
  }
  return rr.set(b, {
    state: () => l,
    renders: () => s,
    writes: () => u,
    touch: () => S([], l, !1, !1),
    skipping: y
  }), b;
}
var rr = /* @__PURE__ */ new WeakMap();
function My(a, n, l) {
  return Gh(rr.get(a).skipping, n, l);
}
function Gh(a, n, l) {
  let s = a.get(n);
  return s || a.set(n, s = /* @__PURE__ */ new Set()), s.add(l), () => {
    s.delete(l), !s.size && a.get(n) === s && a.delete(n);
  };
}
var Lu = (a) => rr.get(a).state(), Ty = (a) => rr.get(a).renders(), GE = (a, n) => {
  rr.set(a, rr.get(n));
}, jE = (a) => rr.get(a).touch(), Uu = (a) => typeof a == "object" && a !== null && !Array.isArray(a), H1 = /* @__PURE__ */ new WeakMap();
function Ay(a) {
  const n = H1.get(a);
  if (n)
    return n;
  const l = {
    selectors: /* @__PURE__ */ new Map(),
    selecting: /* @__PURE__ */ new Map()
  };
  return H1.set(a, l), a.setFanout((s, u, f) => {
    const d = a.get();
    for (const h of s) {
      const m = l.selecting.get(h);
      if (!m)
        continue;
      const g = (p) => {
        var b;
        return (b = l.selectors.get(`${String(h)}:${p}`)) == null ? void 0 : b.forEach(f);
      }, y = u[h];
      for (const [p, b] of m)
        p(y, d[h], g) === !0 && b.forEach(f);
    }
  }), l;
}
function XE(a) {
  const n = Object.entries(a).filter(
    ([, u]) => Uu(u) || typeof u == "function" || u.length > 0
  ), l = (u, f) => Uu(u) ? u.values(f) : typeof u == "function" ? u(f) : u, s = (u, f) => {
    const d = sr(u, f);
    return n.map(
      ([h, m]) => [h, l(m, d)]
    );
  };
  return {
    /**
     * The values a part reads each key it lists by, an empty list for a key it
     * never reads. A key it doesn't list, it reads whole.
     */
    reading(u, f) {
      const d = sr(u, f);
      return new Map(
        Object.entries(a).flatMap(
          ([h, m]) => Uu(m) ? [] : [[h, l(m, d)]]
        )
      );
    },
    /** The values a part selects on, which it subscribes again for when they change. */
    selection(u, f) {
      const d = s(u, f);
      return d.length ? JSON.stringify(d) : "";
    },
    /**
     * Runs `listener` when a change can affect the part: a key it selects on
     * took or left one of its values, or any other key changed. Every part of
     * the slot skips the listed keys as one group.
     */
    subscribe(u, f, d) {
      const h = [My(u.store, a, f)];
      for (const [m, g] of s(u, d)) {
        const y = a[m], p = Uu(y) ? y.moved : bh;
        h.push(
          ...g.map(
            (b) => YE(u.store, m, b, f, p)
          )
        ), p !== bh && h.push(Ry(u.store, m, p, f));
      }
      return () => h.forEach((m) => m());
    }
  };
}
function YE(a, n, l, s, u = bh) {
  const f = Ry(a, n, u, () => {
  }), d = Gh(
    Ay(a).selectors,
    `${String(n)}:${l}`,
    s
  );
  return () => {
    d(), f();
  };
}
function Ry(a, n, l, s) {
  const { selecting: u } = Ay(a);
  let f = u.get(n);
  f || u.set(n, f = /* @__PURE__ */ new Map());
  const d = Gh(f, l, s);
  return () => {
    d(), !f.size && u.get(n) === f && u.delete(n);
  };
}
function bh(a, n, l) {
  if (a == null ? a = q1(n, a) : n == null && (n = q1(a, n)), xh(a) && xh(n)) {
    for (const f in a)
      (!Object.hasOwn(n, f) || !Object.is(a[f], n[f])) && l(f);
    for (const f in n)
      Object.hasOwn(a, f) || l(f);
    return;
  }
  if (!Array.isArray(a) || !Array.isArray(n))
    return [a, n].forEach(l);
  let s = 0, u = 0;
  for (; s < a.length && a[s] === n[s]; )
    s++;
  for (; u < a.length - s && u < n.length - s && a[a.length - 1 - u] === n[n.length - 1 - u]; )
    u++;
  for (const f of [a, n])
    for (let d = s; d < f.length - u; d++)
      l(f[d]);
}
var xh = (a) => !!a && Object.getPrototypeOf(a) === Object.prototype, VE = [], PE = {}, q1 = (a, n) => Array.isArray(a) ? VE : xh(a) ? PE : n, lo = (a) => a.owner, yi = (a) => lo(a).slots[a.slot], sr = (a, n) => ({
  id: a.id,
  key: a.key,
  props: n,
  api: a.api
}), G1 = (a, n = a.props) => ({
  el: a.el,
  id: a.id,
  key: a.key,
  props: n,
  store: a.store,
  api: a.api
});
function Cy(a) {
  const { parts: n } = a.owner, l = `${a.slot}:${a.key}`;
  n.has(l) || n.set(l, a), a.leases++;
  let s = !0;
  return () => {
    if (!s || (s = !1, --a.leases))
      return;
    const { owner: u } = a;
    u.released.length || queueMicrotask(() => _y(u)), u.released.push(a);
  };
}
function IE(a) {
  const { owner: n } = a;
  n.released.length || queueMicrotask(() => _y(n)), n.released.push(a);
}
function _y(a) {
  for (const n of a.released) {
    const l = `${n.slot}:${n.key}`;
    !n.leases && a.parts.get(l) === n && a.parts.delete(l);
  }
  a.released = [];
}
function wh(a, n = a.props, l = a.store.get()) {
  var y;
  const s = yi(a), u = sr(a, n), f = (y = s.attrs) == null ? void 0 : y.call(s, l, u), d = s.role, h = typeof d == "function" ? d(l, u) : d, { name: m } = lo(a), g = {
    "data-slot": a.slot === "root" ? m : `${m}-${a.slot}`,
    ...d === void 0 ? void 0 : { role: h },
    ...f
  };
  return d !== void 0 && (g.role = h), lS(a, g);
}
var QE = /* @__PURE__ */ new Set([
  "aria-label",
  "aria-labelledby",
  "aria-description",
  "title",
  "autocomplete",
  "autocapitalize",
  "autocorrect",
  "spellcheck",
  "inputmode",
  "enterkeyhint"
]);
function ZE(a, n) {
  let l;
  for (const s in a)
    a[s] !== void 0 && QE.has(s) && n(s) && ((l ?? (l = { ...a }))[s] = void 0);
  return l ?? a;
}
var KE = (a) => typeof a == "string" && a.split(/\s+/).every((n) => n.startsWith("ui-sdk-"));
function j1(a, n = a.props, l = a.store.get()) {
  var s, u;
  return ((u = (s = yi(a)).state) == null ? void 0 : u.call(s, l, sr(a, n))) ?? {};
}
function Eh(a, n = a.props, l = a.store.get()) {
  var s, u;
  return ((u = (s = yi(a)).present) == null ? void 0 : u.call(s, l, sr(a, n))) ?? !0;
}
var WE = (a) => {
  var n;
  return (n = yi(a).direct) == null ? void 0 : n.names;
}, $E = (a, n = a.props) => {
  var l;
  return ((l = yi(a).selects) == null ? void 0 : l.selection(a, n)) ?? "";
}, JE = {};
function eS(a, n, l = a.props) {
  const s = yi(a).selects, u = [
    Cy(a),
    s ? s.subscribe(a, n, l) : My(a.store, JE, n)
  ];
  return () => u.forEach((f) => f());
}
function zy(a) {
  const { on: n, press: l } = yi(a), s = {};
  for (const u in n) {
    const f = n[u];
    s[u] = (d) => {
      var h;
      d.defaultPrevented || fS(d) || ((h = lo(a).sleeping) == null || h.wake(), f(d, G1(a)));
    };
  }
  return typeof l == "function" && !s.click && (s.click = (u) => {
    var f;
    u.defaultPrevented || ((f = lo(a).sleeping) == null || f.wake(), l(G1(a), u));
  }), s;
}
function tS(a, n) {
  a.props !== n && (a.props = n, Oy(a));
}
function Oy(a) {
  var n;
  (n = a.propsListeners) == null || n.forEach((l) => l());
}
function nS(a, n) {
  const l = a.propsListeners ?? (a.propsListeners = /* @__PURE__ */ new Set());
  return l.add(n), () => {
    l.delete(n);
  };
}
var X1 = /* @__PURE__ */ new WeakMap();
function aS(a) {
  const n = yi(a);
  let l = X1.get(n);
  return l === void 0 && (l = !!n.attrs && "hidden" in n.attrs(a.store.get(), sr(a, a.props)), X1.set(n, l)), l;
}
function iS(a, n, l = { by: "core" }) {
  var b;
  const s = a, { parts: u } = s.owner, f = `${a.slot}:${a.key}`;
  !a.el && (u.get(f) ?? s) === s && (u.delete(f), u.set(f, s));
  const d = {};
  a.el = n, s.binding = d;
  const h = [Cy(s)];
  aS(a) && UE(n.ownerDocument);
  for (const [E, S] of Object.entries(zy(a)))
    (l.by === "core" || l.attaches !== "all" && !l.attaches.includes(E)) && h.push(Wu(n, E, S));
  const m = yi(a);
  m.live && h.push(m.live.attach(a, n)), l.by === "framework" && m.direct && h.push(m.direct.attach(a, n));
  const g = (b = m.asleep) == null ? void 0 : b.call(m, n, a);
  g && h.push(g);
  const y = () => {
    var S;
    const E = (S = m.bind) == null ? void 0 : S.call(m, n, a);
    E && h.push(E);
  }, { sleeping: p } = s.owner;
  return p && m.bind ? (p.binds.add(y), h.push(() => p.binds.delete(y))) : y(), m.attrs && typeof MutationObserver < "u" && h.push(sS(s, n)), () => {
    h.forEach((E) => E()), s.binding === d && (a.el = s.binding = void 0, s.own !== void 0 && Sh(s));
  };
}
function Dy(a, n) {
  const l = a;
  if (l.ref)
    return l.ref;
  let s = null, u = () => {
  };
  return l.ref = (f) => {
    f !== s && (u(), s = f, u = f ? iS(a, f, n) : () => {
    });
  };
}
var Y1 = [
  "aria-activedescendant",
  "aria-controls",
  "aria-describedby",
  "aria-details",
  "aria-errormessage",
  "aria-flowto",
  "aria-labelledby",
  "aria-owns",
  "for",
  "headers"
], Ny = (a) => {
  var n, l;
  return (l = (n = yi(a)).attrs) == null ? void 0 : l.call(
    n,
    a.store.get(),
    sr(a, { ...a.props, id: void 0 })
  ).id;
};
function lS(a, n) {
  var f;
  const { owner: l } = a;
  if (!((f = l.named) != null && f.size) || !Y1.some((d) => n[d]))
    return n;
  const s = rS(l, a.store);
  if (!s.size)
    return n;
  const u = { ...n };
  for (const d of Y1) {
    const h = u[d];
    h && (u[d] = h.split(" ").map((m) => s.get(m) ?? m).join(" "));
  }
  return u;
}
function rS(a, n) {
  var u;
  const l = Ty(n);
  if (((u = a.aliases) == null ? void 0 : u.version) === l)
    return a.aliases.map;
  const s = /* @__PURE__ */ new Map();
  for (const f of a.named) {
    const d = Ny(f);
    d !== void 0 && d !== f.own && s.set(d, f.own);
  }
  return a.aliases = { version: l, map: s }, s;
}
function sS(a, n) {
  (n.hasAttribute("id") || a.own !== void 0) && Sh(a);
  const l = new MutationObserver(() => Sh(a));
  return l.observe(n, { attributeFilter: ["id"] }), () => l.disconnect();
}
function Sh(a) {
  const { owner: n } = a;
  n.unread || (n.unread = /* @__PURE__ */ new Set(), Ey(() => oS(n, a.store))), n.unread.add(a);
}
function oS(a, n) {
  const l = a.unread;
  a.unread = void 0;
  let s = a.renamed === !0;
  a.renamed = void 0;
  for (const u of l)
    s = By(u, u.el && uS(u.el)) || s;
  s && jE(n);
}
var uS = (a) => a.localName === "form" ? a.getAttribute("id") : a.id;
function cS(a, n) {
  a.el || typeof n != "string" || !yi(a).attrs || By(a, n) && (lo(a).renamed = !0);
}
function By(a, n) {
  const l = Ny(a), s = n && n !== l ? n : void 0;
  if (s === a.own)
    return !1;
  const { owner: u } = a;
  return a.own = s, u.named ?? (u.named = /* @__PURE__ */ new Set()), s === void 0 ? u.named.delete(a) : u.named.add(a), u.aliases = void 0, l !== void 0;
}
function fS(a) {
  return (a.type === "keydown" || a.type === "keyup") && FE(a);
}
var Al = {}, Ws = /* @__PURE__ */ new Set(), dS = /* @__PURE__ */ new WeakMap();
function hS(a, n, l) {
  let s, u;
  const f = () => {
    s == null || s(), s = void 0, u && Ws.delete(u), u = void 0;
  };
  by(() => {
    if (Al.add)
      s = Al.add(a, n, l);
    else if (typeof document < "u" && (Ws.add(u = new WeakRef(a)), dS.set(
      a,
      () => {
        var d;
        return s = (d = Al.add) == null ? void 0 : d.call(Al, a, n, l);
      }
    ), Ws.size % 1e3 === 0))
      for (const d of Ws)
        d.deref() || Ws.delete(d);
    return f;
  });
}
function dc(a) {
  const n = a.slots((d) => d), l = a.name, s = a.label ?? l, u = (d) => {
    var X, Y;
    let h = d;
    const m = d.id, g = qE(
      { ...a.state(h), ...(X = a.sync) == null ? void 0 : X.call(a, h) },
      a.live ?? []
    ), y = [], p = [], b = Object.create(
      n
    ), E = /* @__PURE__ */ new Set();
    function S(U) {
      var ae;
      E.has(U) || (E.add(U), Object.assign(b, U.slots), H(), (ae = U.extend) == null || ae.call(U, G));
    }
    const T = {
      name: l,
      label: s,
      slots: b,
      parts: /* @__PURE__ */ new Map(),
      released: []
    }, { parts: w } = T;
    function R(U = {}) {
      return U.id ?? (U.value == null ? "" : String(U.value));
    }
    let C;
    function O(U, ae = {}, L = !1) {
      const I = R(ae), q = `${U}:${I}`;
      let se = w.get(q);
      if (!se)
        w.set(
          q,
          se = {
            slot: U,
            key: I,
            id: m,
            // Read when used, since an asleep instance builds its api later.
            get api() {
              return G;
            },
            store: g,
            props: ae,
            el: void 0,
            owner: T,
            leases: 0
          }
        ), L && IE(se);
      else if (L)
        return se;
      return se.props = ae, Oy(se), se;
    }
    function _(U, ae) {
      var I, q;
      if (ae === void 0) {
        for (const se of w.values())
          if (se.slot === U && ((I = se.el) != null && I.isConnected))
            return se.el;
        return;
      }
      const L = (q = w.get(`${U}:${ae}`)) == null ? void 0 : q.el;
      return L != null && L.isConnected ? L : void 0;
    }
    const B = {
      id: m,
      label: s,
      store: g,
      options: () => h,
      onOptions: (U) => p.push(U),
      onDestroy: (U) => y.push(U),
      parts: () => w.values(),
      element: _,
      props: (U, ae = "") => {
        var I;
        const L = C == null ? void 0 : C[U];
        return L && R(L) === ae ? L : (I = w.get(`${U}:${ae}`)) == null ? void 0 : I.props;
      }
    };
    let G;
    function P() {
      G = a.api(B), _E(B, G);
    }
    function H() {
      const { sleeping: U } = T;
      if (U) {
        T.sleeping = void 0, ME(K, P);
        for (const ae of [...U.binds])
          ae();
      }
    }
    (Y = a.asleep) != null && Y.call(a, h) ? T.sleeping = { wake: H, binds: /* @__PURE__ */ new Set() } : P();
    let me = !1;
    const Ee = (U, ae) => {
      var L;
      return DE(g, U, (L = a.sync) == null ? void 0 : L.call(a, U), ae);
    }, K = {
      // Type-only. Lets adapters read slot props, state and api types.
      types: void 0,
      name: l,
      id: m,
      get: g.get,
      subscribe: g.subscribe,
      get api() {
        return H(), G;
      },
      part: O,
      use: S,
      // The state `next` would make, or undefined when it makes none new, so
      // a framework can render a controlled value before it commits it.
      preview(U) {
        const ae = Ee({ ...U, id: m }, g.get()), L = g.get();
        for (const I in ae)
          if (!zl(L[I], ae[I]))
            return { ...L, ...ae };
      },
      // Runs `read` with `get()` returning `state`, and the api reading the
      // parts in `around` with the props given there, so a framework that
      // renders a preview reads the api, like a list's items or a radio
      // group's value, from it too.
      view(U, ae, L) {
        const I = C;
        C = L;
        try {
          return g.view(U, ae);
        } finally {
          C = I;
        }
      },
      setOptions(U) {
        const ae = Lu(g);
        h = U.id === m ? U : { ...U, id: m }, T.sleeping && !a.asleep(h) && H();
        const I = Ee(h, ae);
        let q;
        try {
          for (const ue of p)
            q = ue(h, I) ?? q;
          const se = Lu(g) === ae ? I : Ee(h, Lu(g));
          se && fc(q, () => g.set(se, !0));
        } finally {
        }
      },
      // The state a new instance with `next` would start at. The web adapter
      // reads a form reset's defaults from it when properties set before
      // connecting started an element elsewhere.
      startState: (U) => a.state({ ...U, id: m }),
      // Reads the keys `sync` makes from `current`, a framework's props, from
      // now on: state has them the moment the props change, before
      // `setOptions` hands them over from an effect, and parts the framework
      // renders read them through it rather than hear the store. Pass the same
      // object while the props stay the same. Returns a read of what `sync`
      // makes of them. Given the options an earlier read had as `before`, it
      // reads what those make of the same state, so a framework tells what
      // the props changed from what state did.
      follow(U) {
        let ae, L;
        const I = (q = Lu(g), se) => {
          if (se)
            return Ee({ ...se, id: m }, q);
          if (me)
            return L;
          const ue = U();
          return ((ae == null ? void 0 : ae.options) !== ue || ae.state !== q) && (ae = { options: ue, state: q }, L = Ee({ ...ue, id: m }, q)), L;
        };
        return g.follow(I), I;
      },
      // The instance left the page. Stops what it started outside itself for
      // good, then runs its `onDestroy` callbacks, which settle what waits on
      // it, like a popup's pending `open()`. Adapters call it once the
      // component unmounts, and a second call does nothing.
      destroy() {
        me || (me = !0, TE(K), wE(() => y.forEach((U) => U())));
      }
    };
    return GE(K, g), hS(K, w, a), K;
  }, f = (d) => EE(() => u(d));
  return Object.defineProperty(f, "name", { value: l }), Object.assign(f, {
    options: a.options,
    slots: n
  });
}
var V1 = /* @__PURE__ */ new WeakMap();
function ky(a) {
  let n = V1.get(a);
  if (!n) {
    const { options: l, slots: s = {} } = a;
    n = {
      options: { debug: "boolean", ...l },
      slots: Object.fromEntries(
        Object.entries(s).map(([u, f]) => [
          u,
          f.props ?? {}
        ])
      )
    }, V1.set(a, n);
  }
  return n;
}
var $u = (a) => Ty(a), mS = (a) => `${a[0].toUpperCase()}${a.slice(1)}`, gS = (a, n) => `on${mS(a)}${n}`;
function pS(a, n) {
  const { store: l, options: s } = a, u = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map();
  return a.onOptions((h, m) => {
    if (!m)
      return;
    let g;
    for (const [y, p] of u)
      y in m && (zl(m[y], p.value) && (g = p.source), u.delete(y));
    return g;
  }), (h, m, g) => {
    var O;
    if (d.has(h) && zl(d.get(h), m))
      return !1;
    const y = (f.get(h) ?? 0) + 1;
    f.set(h, y);
    const p = l.get()[h];
    if (zl(p, m))
      return !1;
    const { reason: b, event: E } = g, S = uE(
      g,
      g.source ?? n(b, E)
    );
    S.source;
    const T = s(), w = T[h] !== void 0, R = d.has(h), C = d.get(h);
    d.set(h, m);
    try {
      fc(S.source, () => {
        const _ = gS(h, "Change"), B = T[_];
        if (typeof B == "function") {
          const P = B1 && !!(E != null && E.defaultPrevented);
          B(m, S);
        }
        const G = f.get(h) !== y;
        !S.canceled && !w && !G && l.set({ [h]: m });
      });
    } finally {
      R ? d.set(h, C) : d.delete(h);
    }
    return S.canceled ? !1 : ((O = Al.change) == null || O.call(Al, a.id, h, m, S, p), w && u.set(h, { value: m, source: S.source }), !0);
  };
}
function vS(a, n, l, s) {
  s.source ?? vy(s.reason);
}
var jh = "pointer", Mh = !1, P1 = !1, ro = "mouse", Th = !1, yS = () => Th = !1, lc = null, bS = () => lc = null;
function Ly(a) {
  a.key !== "Enter" && a.key !== " " || (lc = a.target, setTimeout(bS));
}
function xS(a) {
  Ly(a);
  const n = a.metaKey || a.ctrlKey || a.altKey || /^(Meta|Control|Alt|Shift)$/.test(a.key);
  (a.key === "Tab" || !n) && (jh = "keyboard");
}
function I1(a) {
  if (jh = "pointer", !("pointerType" in a)) {
    Th || (ro = "touch");
    return;
  }
  Th = !0, setTimeout(yS);
  const n = a.pointerType;
  ro = Fy(a) ? "virtual" : n === "touch" || n === "pen" ? n : "mouse";
}
function Uy() {
  Mh || typeof document > "u" || (Mh = !0, document.addEventListener("keydown", xS, !0), document.addEventListener("keyup", Ly, !0), document.addEventListener("pointerdown", I1, !0), document.addEventListener("touchstart", I1, {
    capture: !0,
    passive: !0
  }), window.addEventListener("blur", (a) => {
    a.target;
  }));
}
function wS() {
  Mh || P1 || (P1 = !0, queueMicrotask(Uy));
}
function Fy(a) {
  return a.type === "pointermove" ? !1 : a.width === 0 && a.height === 0 && a.pressure === 0 ? !0 : a.pointerType === "mouse" && a.width === 1 && a.height === 1 && a.pressure === 0 && a.detail === 0;
}
function ES(a) {
  return a.detail > 0 ? ro : !!lc && lc.contains(a.target) ? "keyboard" : "virtual";
}
var Q1 = () => jh === "keyboard" ? "keyboard" : ro;
function SS(a) {
  if (Uy(), !a)
    return Q1();
  if (!fy(a))
    return "programmatic";
  if (a.type.startsWith("key"))
    return "keyboard";
  if (a.type.startsWith("touch"))
    return "touch";
  if (a.type === "click")
    return ES(a);
  const n = a.pointerType;
  return n === "mouse" || n === "touch" || n === "pen" ? Fy(a) ? "virtual" : n : "button" in a ? ro : Q1();
}
var MS = (a, n) => vy(a, n && (() => SS(n)));
function Xh() {
  return wS(), MS;
}
function Hy(a, n = Xh()) {
  return pS(a, n);
}
function TS(a) {
  const { store: n, options: l } = a, s = Xh(), u = (f, d, h) => {
    zl(n.get()[f], d) || (n.set({ [f]: d }), vS(a, f, d, { reason: "action", source: h }));
  };
  return pE(a, () => n.get().pending), {
    internal: {
      // A press runs the action, unless the button is disabled or still pending,
      // when the press is refused: preventing the click stops a second submit
      // and a disabled link from navigating. A returned Promise makes the
      // button pending until it settles. Adapters whose framework hands the
      // handler its own event, like React, pass `action` themselves.
      press(f, d = (h) => {
        var m, g;
        return (g = (m = l()).action) == null ? void 0 : g.call(m, f, h);
      }) {
        const h = n.get();
        if (li(h) || h.pending)
          return f == null ? void 0 : f.preventDefault();
        const m = s("action", f);
        u("error", void 0, m), gE(d, m, {
          pending: (g) => u("pending", g, m),
          done: () => {
          },
          failed: (g) => u("error", g, m)
        });
      }
    }
  };
}
var AS = TS, RS = /* @__PURE__ */ dc({
  name: "button",
  options: {
    disabled: "boolean",
    focusableWhenDisabled: "boolean",
    type: "string",
    pendingAnnouncement: "string",
    // Internal: passed by renderers.
    action: "action"
  },
  state: (a) => ({
    disabled: !!a.disabled,
    formDisabled: !1,
    focusableWhenDisabled: !!a.focusableWhenDisabled,
    type: a.type ?? "button",
    element: "unknown",
    pending: !1,
    error: void 0
  }),
  sync: (a) => ({
    disabled: !!a.disabled,
    focusableWhenDisabled: !!a.focusableWhenDisabled,
    type: a.type ?? "button"
  }),
  api: (a) => AS(a),
  slots: (a) => ({
    root: a({
      ...vE((n) => n.element),
      focus: "tab-stop",
      state: (n) => ({
        disabled: li(n),
        pending: n.pending,
        error: n.error
      }),
      attrs: (n) => ({
        ...yE(n.element, {
          type: n.type,
          disabled: li(n),
          focusable: n.focusableWhenDisabled
        }),
        // Presses do nothing while it's pending, so screen readers hear it's
        // unavailable. Not the native attribute, which would drop focus.
        ...n.pending && !li(n) && { "aria-disabled": "true" },
        "aria-busy": n.pending ? "true" : void 0,
        "data-disabled": li(n) ? "" : void 0,
        "data-pending": n.pending ? "" : void 0
      }),
      press: ({ api: n }, l) => n.internal.press(l),
      on: {
        keydown: (n, { el: l }) => bE(n, l),
        keyup: (n, { el: l }) => xE(n, l)
      },
      bind(n, { store: l }) {
        return l.set({ element: Hh(n) }), aE(n, l);
      }
    })
  })
}), CS = RS, _S = typeof window < "u" && typeof document < "u";
function zS(a) {
  return !!a && _S && getComputedStyle(a).direction === "rtl";
}
var OS = (a, n) => a === "horizontal" || a === "vertical" ? a : n;
function DS(a, n, l) {
  if (n === "both")
    return qy(a, l) ?? (a === "Home" ? "first" : a === "End" ? "last" : void 0);
  const s = n === "vertical" ? "ArrowDown" : l ? "ArrowLeft" : "ArrowRight", u = n === "vertical" ? "ArrowUp" : l ? "ArrowRight" : "ArrowLeft";
  if (a === s)
    return 1;
  if (a === u)
    return -1;
  if (a === "Home")
    return "first";
  if (a === "End")
    return "last";
}
function qy(a, n) {
  if (a === "ArrowDown" || a === (n ? "ArrowLeft" : "ArrowRight"))
    return 1;
  if (a === "ArrowUp" || a === (n ? "ArrowRight" : "ArrowLeft"))
    return -1;
}
function NS(a, n = null) {
  var u;
  const l = a.filter((f) => f.focusable);
  if (n !== null && l.some((f) => f.key === n))
    return n;
  const s = l.filter((f) => !f.disabled);
  return ((u = s.find((f) => f.preferred) ?? s[0] ?? l[0]) == null ? void 0 : u.key) ?? null;
}
function Gy(a, n, l, s) {
  if (n === "first")
    return 0;
  if (n === "last")
    return l - 1;
  const u = a + n;
  return s ? (u % l + l) % l : Math.max(0, Math.min(l - 1, u));
}
function Z1(a, n) {
  const l = [...a.parts()].filter(
    (s) => {
      var u;
      return s.slot === n && !!((u = s.el) != null && u.isConnected);
    }
  );
  return cy(l).map(({ el: s, key: u, props: f }) => ({
    el: s,
    key: u,
    props: f
  }));
}
function BS(a) {
  var l;
  const n = a;
  return !!(((l = n == null ? void 0 : n.isDefaultPrevented) == null ? void 0 : l.call(n)) ?? (n == null ? void 0 : n.defaultPrevented));
}
function jy(...a) {
  const n = {};
  for (const l of a)
    for (const s in l) {
      const u = l[s];
      if (u === void 0)
        continue;
      const f = n[s];
      f === void 0 ? n[s] = u : s === "className" && f ? n.className = `${f} ${u}` : s === "style" && f ? n.style = kS(f, u) : s === "ref" && f ? n.ref = LS(f, u) : /^on[A-Z]/.test(s) && typeof f == "function" && typeof u == "function" ? n[s] = (...d) => {
        u(...d), BS(d[0]) || f(...d);
      } : n[s] = u;
    }
  return n;
}
function kS(a, n) {
  if (typeof a != "function" && typeof n != "function")
    return { ...a, ...n };
  const l = (s, u) => typeof s == "function" ? s(u) : s;
  return (s) => ({
    ...l(a, s),
    ...l(n, s)
  });
}
var K1 = /* @__PURE__ */ new WeakMap();
function Kd(a, n) {
  if (typeof a == "function")
    return a(n);
  a && (a.current = n);
}
function LS(a, n) {
  if (!a || !n)
    return a ?? n;
  let l = K1.get(a);
  l || K1.set(a, l = /* @__PURE__ */ new WeakMap());
  let s = l.get(n);
  return s || (s = (u) => {
    const f = [Kd(a, u), Kd(n, u)];
    return () => f.forEach(
      (d, h) => typeof d == "function" ? d() : Kd(h ? n : a, null)
    );
  }, l.set(n, s)), s;
}
function Yh(a) {
  let n = a, l = n;
  for (; (l == null ? void 0 : l.$$typeof) === /* @__PURE__ */ Symbol.for("react.lazy"); )
    n = l._init(l._payload), l = n;
  return n;
}
function Vh(a, n, l, s = {}) {
  if (typeof n.className == "function" && (n = { ...n, className: n.className(s) }), typeof n.style == "function" && (n = { ...n, style: n.style(s) }), typeof n.children == "function" && (n = { ...n, children: n.children(s) }), typeof l == "function")
    return l(n, s);
  const u = Yh(l);
  return u ? xe.cloneElement(
    u,
    jy(n, u.props)
  ) : xe.createElement(a, n);
}
var Xy = (a, n = "") => Object.fromEntries(
  a.split(" ").map((l) => [l.toLowerCase(), n + l])
), Yy = {
  class: "className",
  for: "htmlFor",
  checked: "defaultChecked",
  .../* @__PURE__ */ Xy(
    "tabIndex readOnly inputMode enterKeyHint autoComplete autoCapitalize autoCorrect spellCheck contentEditable maxLength minLength"
  )
}, US = /* @__PURE__ */ new Set([
  "hidden",
  "disabled",
  "readonly",
  "required",
  "inert",
  "checked",
  "multiple"
]), Fu = /* @__PURE__ */ new Map();
function FS(a) {
  let n = Fu.get(a);
  if (n)
    return n;
  n = {};
  for (const l of a.split(";")) {
    const s = l.indexOf(":");
    if (s === -1)
      continue;
    const u = l.slice(0, s).trim();
    n[u.startsWith("--") ? u : u.replace(/-(\w)/g, (f, d) => d.toUpperCase())] = l.slice(s + 1).trim();
  }
  return Fu.size >= 500 && Fu.clear(), Fu.set(a, n), n;
}
var Vy = /* @__PURE__ */ Object.assign(
  /* @__PURE__ */ Xy(
    "Click KeyDown KeyUp ContextMenu PointerDown MouseDown PointerUp PointerMove",
    "on"
  ),
  {
    dblclick: "onDoubleClick",
    focusin: "onFocus",
    focusout: "onBlur",
    input: "onChange",
    submit: "onSubmit"
  }
), Py = {
  by: "framework",
  attaches: /* @__PURE__ */ Object.keys(Vy)
};
function HS(a) {
  const n = {};
  for (const l in a) {
    const s = a[l];
    s !== void 0 && (n[Yy[l] ?? l] = US.has(l) ? !0 : l === "style" ? FS(s) : s);
  }
  return n;
}
function ho(a, n) {
  const l = `ui-sdk-${xe.useId()}`, s = (S = {}) => SE(
    () => a({
      ...n,
      ...S,
      controller: void 0,
      id: l
    })
  ), [u, f] = xe.useState(() => s());
  xe.useLayoutEffect(() => ph(u), [u]);
  const d = { ...n, id: l }, h = jS(n), m = u.get(), g = Ph(h, () => u.preview(d)), y = g && {
    options: d,
    outers: h,
    base: m,
    state: g,
    handed: !1,
    pending: /* @__PURE__ */ new Set()
  };
  xe.useLayoutEffect(() => {
    qS(u, d, y, h);
  });
  const p = xe.useRef({ mounted: 0, destroyed: !1 });
  xe.useEffect(() => {
    const S = p.current;
    return S.mounted++, Js.delete(u), Zr == null || Zr.unregister(S), S.destroyed && (S.destroyed = !1, f(s(PS(a, u, n)))), () => {
      S.mounted--, queueMicrotask(() => {
        if (S.mounted || S.destroyed)
          return;
        qh(u);
        const T = () => {
          S.destroyed = !0, u.destroy();
        };
        Qh.has(u) ? Zh(u) ? VS(u, T) : T() : Zr == null || Zr.register(S, u, S);
      });
    };
  }, [u]), xe.useEffect(() => NE());
  const b = xe.useMemo(() => ({
    primitive: a,
    instance: u,
    get state() {
      return Ih(this);
    },
    // Read when used, since reading it wakes an asleep instance.
    get api() {
      return u.api;
    }
  }), [u]);
  if (!y)
    return b;
  const E = XS(b, {});
  return so.set(E, y), E;
}
var so = /* @__PURE__ */ new WeakMap(), is;
function qS(a, n, l, s) {
  l && (l.handed = !0);
  const u = is;
  is = l;
  try {
    Ph(s, () => a.setOptions(n));
  } finally {
    is = u;
  }
}
var GS = /* @__PURE__ */ new WeakMap();
function jS(a) {
  let n;
  for (const l in a) {
    const s = GS.get(a[l]);
    s && (n ?? (n = [])).push(s);
  }
  return n;
}
function Ph(a, n) {
  if (!a)
    return n();
  let l = n;
  for (const s of a) {
    const u = l;
    l = () => oo(s, u);
  }
  return l();
}
function XS(a, n) {
  const l = Object.defineProperties({}, {
    ...Object.getOwnPropertyDescriptors(a),
    ...Object.getOwnPropertyDescriptors(n),
    state: { get: () => Ih(l), enumerable: !0 }
  }), s = so.get(a);
  return s && so.set(l, s), l;
}
function YS(a, n, l, s = {}) {
  const u = a.instance.part(n, l);
  return oo(
    a,
    (f) => Iy(u, u.props, s, f)
  );
}
function Ih(a) {
  const { instance: n } = a, l = n.get(), s = so.get(a);
  return !s || s.handed ? l : (s.base !== l && (s.base = l, s.state = Ph(
    s.outers,
    () => n.preview(s.options)
  )), s.state ?? l);
}
function oo(a, n, l) {
  const s = Ih(a);
  return s === a.instance.get() && !l ? n(s) : a.instance.view(s, () => n(s), l);
}
var Qh = /* @__PURE__ */ new WeakMap(), Zh = (a) => {
  var n;
  return !!((n = Qh.get(a)) != null && n.isConnected);
}, Zr = typeof FinalizationRegistry > "u" ? void 0 : new FinalizationRegistry(
  (a) => a.destroy()
), Js = /* @__PURE__ */ new Map(), Wd;
function VS(a, n) {
  Js.set(a, n), Wd ?? (Wd = setInterval(() => {
    for (const [l, s] of Js)
      Zh(l) || (Js.delete(l), s());
    Js.size || (clearInterval(Wd), Wd = void 0);
  }, 1e3));
}
function PS(a, n, l) {
  const s = ky(a).options, u = n.get(), f = {};
  for (const d in u) {
    const h = `default${d[0].toUpperCase()}${d.slice(1)}`;
    h in s && l[d] === void 0 && (f[h] = u[d]);
  }
  return f;
}
var W1 = /* @__PURE__ */ new WeakMap();
function IS(a) {
  let n = W1.get(a);
  if (n)
    return n;
  const l = Dy(a, Py);
  let s = !1;
  return n = (u) => {
    if (s = !u, u)
      return l(u);
    queueMicrotask(() => {
      s && l(null);
    });
  }, W1.set(a, n), n;
}
function Iy(a, n, l, s) {
  cS(a, l.id);
  const u = {};
  for (const [d, h] of Object.entries(zy(a))) {
    const m = Vy[d];
    m && (u[m] = (g) => {
      h(g.nativeEvent), g.nativeEvent.defaultPrevented && !g.isDefaultPrevented() && g.preventDefault();
    });
  }
  const f = ZE(
    wh(a, n, s),
    (d) => l[Yy[d] ?? d] != null
  );
  return jy(u, l, HS(f), {
    id: l.id,
    ref: IS(a)
  });
}
function QS(a, n, l = []) {
  const s = Object.keys(a);
  return s.length === Object.keys(n).length && s.every((u) => a[u] === n[u] || l.includes(u));
}
var $d = /* @__PURE__ */ new WeakMap();
function ZS(a, n) {
  for (const l in { ...a, ...n })
    if (!(typeof a[l] == "function" && typeof n[l] == "function") && !zl(a[l], n[l]))
      return !0;
  return !1;
}
function KS(a, n, l, s) {
  const { instance: u } = a, [, f] = xe.useReducer((E) => E + 1, 0), d = u.part(n, l, !0), h = oo(
    a,
    (E) => ({
      handle: a,
      around: s,
      props: l,
      snapshot: j1(d, l, E),
      // The keys this render read, filled in as it reads them.
      read: /* @__PURE__ */ new Set(),
      attrs: wh(d, l, E),
      present: Eh(d, l, E),
      version: $u(u)
    }),
    s
  ), m = new Proxy(h.snapshot, {
    get(E, S) {
      return typeof S == "string" && h.read.add(S), E[S];
    }
  }), g = xe.useRef(h), y = so.get(a);
  y && !y.handed && y.pending.add(g);
  const p = xe.useCallback(
    (E, S = !1) => {
      const T = g.current;
      oo(
        T.handle,
        (R) => {
          if (T.read.size) {
            const O = j1(
              d,
              T.props,
              R
            );
            for (const _ of T.read)
              if (!HE(O[_], T.snapshot[_]))
                return T.snapshot = O, !0;
          }
          const C = Eh(d, T.props, R);
          return C !== T.present ? !0 : $u(u) === T.version && !S ? !1 : (T.version = $u(u), C && !QS(
            wh(d, T.props, R),
            T.attrs,
            E ? void 0 : WE(d)
          ));
        },
        T.around
      ) && f();
    },
    [u, d]
  );
  xe.useLayoutEffect(() => {
    var S;
    const E = d.props !== l && ZS(d.props, l);
    tS(d, l), y == null || y.pending.delete(g), d.el && !Zh(u) && Qh.set(u, d.el), g.current = h, p(!0), E && ((S = $d.get(u)) == null || S.forEach((T) => T()));
  });
  const b = $E(d, l);
  return xe.useLayoutEffect(() => {
    const E = () => p(!0, !0);
    let S = $d.get(u);
    S || $d.set(u, S = /* @__PURE__ */ new Set()), S.add(E);
    const T = eS(
      d,
      () => {
        is != null && is.pending.has(g) || p(!1);
      },
      g.current.props
    );
    return () => {
      S.delete(E), T();
    };
  }, [d, b, p]), m;
}
var Jd = (a) => typeof a == "object" ? a.kind : a, $1 = (a, n) => {
  if (typeof a != "object")
    return;
  const [l, s = n] = a.from.split(".");
  return { slot: l, prop: s };
}, Hu = (a) => a.replace(/(^|-)(\w)/g, (n, l, s) => s.toUpperCase());
function eh(a, n) {
  const l = {}, s = {};
  for (const u in a)
    (u in n ? l : s)[u] = a[u];
  return [l, s];
}
var J1 = /* @__PURE__ */ new WeakMap();
function Kh(a) {
  let n = J1.get(a);
  return n || J1.set(
    a,
    n = {
      context: xe.createContext(null),
      provides: /* @__PURE__ */ new Set(),
      keyed: /* @__PURE__ */ new Set()
    }
  ), n;
}
function WS({
  handle: a,
  children: n
}) {
  const { context: l } = Kh(a.primitive), s = xe.useMemo(() => ({ handle: a, around: {} }), [a]);
  return /* @__PURE__ */ re.jsx(l.Provider, { value: s, children: n });
}
function Dl(a, n, l, s = {}, u = "div") {
  const f = typeof a == "function" ? a : a.primitive, { context: d, provides: h, keyed: m } = Kh(f), g = xe.useContext(d), y = typeof a == "function" ? g == null ? void 0 : g.handle : a;
  if (!y)
    throw new Error(
      `The ${f.name} ${n} part must be used inside its root.`
    );
  const { render: p, ...b } = s, E = xe.useMemo(
    () => ({ handle: y, around: {} }),
    [y]
  ), S = (g == null ? void 0 : g.handle) === y ? g : E, T = m.has(n) ? { ...l, value: l.id } : l, w = h.has(n) ? {
    handle: y,
    around: { ...S.around, [n]: T },
    shown: { ...S.shown, [n]: l }
  } : S, R = KS(
    y,
    n,
    l,
    w.shown
  ), C = y.instance.part(n, l, !0);
  xe.useLayoutEffect(() => () => Dy(C, Py)(null), [C]);
  const O = oo(
    y,
    (B) => {
      if (!Eh(C, l, B))
        return;
      const G = Yh(p), P = xe.isValidElement(G) ? G.props.id : void 0, H = P === void 0 ? b : { ...b, id: P };
      return Iy(C, l, H, B);
    },
    w.shown
  ), _ = O ? Vh(u, O, p, R) : null;
  return w === g ? _ : /* @__PURE__ */ re.jsx(d.Provider, { value: w, children: _ });
}
function Qy(a, n) {
  const l = ky(a), { context: s, provides: u, keyed: f } = Kh(a);
  for (const [g, y] of Object.entries(l.slots))
    for (const p in y) {
      const b = $1(y[p], p);
      b && u.add(b.slot), Jd(y[p]) === "key" && f.add(g);
    }
  const d = Hu(a.name ?? ""), h = {};
  function m(g) {
    const [y, p] = eh(g, l.options), b = ho(
      a,
      y
    );
    return n.root ? Dl(
      b,
      "root",
      ...eh(p, l.slots.root ?? {}),
      n.root
    ) : /* @__PURE__ */ re.jsx(WS, { handle: b, children: g.children });
  }
  m.displayName = d, h.Root = m;
  for (const [g, y] of Object.entries(n)) {
    if (g === "root")
      continue;
    const p = l.slots[g] ?? {}, b = Object.keys(p).filter((T) => Jd(p[T]) === "id"), E = Object.keys(p).find((T) => Jd(p[T]) === "key"), S = (T) => {
      var O;
      const [w, R] = eh(T, p);
      T.id !== void 0 && (R.id = T.id);
      for (const _ of b) {
        const B = xe.useId();
        w[_] ?? (w[_] = B);
      }
      const C = xe.useContext(s);
      E && (w.id ?? (w.id = (O = C == null ? void 0 : C.handle.api) == null ? void 0 : O.internal.keyOf(w[E])));
      for (const _ in p) {
        const B = p[_], G = $1(B, _);
        if (!G || w[_] !== void 0)
          continue;
        const P = C == null ? void 0 : C.around[G.slot];
        if (!P && B.required)
          throw new Error(
            `<${S.displayName}> must be used inside <${d}${Hu(G.slot)}>.`
          );
        w[_] = P == null ? void 0 : P[G.prop];
      }
      return Dl(
        a,
        g,
        w,
        R,
        y
      );
    };
    S.displayName = d + Hu(g), h[Hu(g)] = S;
  }
  return h;
}
function $S({
  disabled: a,
  focusableWhenDisabled: n,
  type: l,
  pendingAnnouncement: s,
  debug: u,
  onClick: f,
  render: d,
  ...h
}) {
  const m = ho(CS, {
    disabled: a,
    focusableWhenDisabled: n,
    type: l,
    pendingAnnouncement: s,
    debug: u
  }), g = (y) => {
    m.api.internal.press(
      y.nativeEvent,
      (p) => f == null ? void 0 : f(y, p)
    ), y.nativeEvent.defaultPrevented && !y.isDefaultPrevented() && y.preventDefault();
  };
  return Dl(
    m,
    "root",
    {},
    {
      ...h,
      render: (y, p) => Vh("button", { ...y, onClick: g }, d, p)
    },
    "button"
  );
}
const JS = {
  sm: "h-8 gap-1.5 px-4 text-[13px] [&_svg]:size-3.5",
  md: "h-10 gap-2 px-5 text-sm [&_svg]:size-4",
  lg: "h-12 gap-2 px-6 text-[15px] [&_svg]:size-[18px]",
  xl: "h-16 gap-2.5 px-8 text-lg [&_svg]:size-5"
}, eM = {
  // Text follows the glass's own tone once it draws, so it reads on any backdrop.
  clear: "border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900",
  tinted: ""
};
function hc({
  children: a,
  material: n = "clear",
  size: l = "md",
  icon: s,
  iconPosition: u = "end",
  tint: f,
  pull: d = !0,
  asChild: h = !1,
  tempo: m,
  className: g = "",
  type: y = "button",
  ...p
}) {
  const b = h ? `${xe.Children.only(a).props.className ?? ""} ${g}` : g, S = `inline-flex shrink-0 cursor-pointer items-center justify-center ${/(^|\s)!?rounded-/.test(b) ? "" : "rounded-full"} font-semibold whitespace-nowrap select-none outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:opacity-40 [&_svg]:shrink-0 ${JS[l]} ${eM[n]}`, T = (w) => /* @__PURE__ */ re.jsxs(re.Fragment, { children: [
    /* @__PURE__ */ re.jsx(Nh, { material: n, tint: f, pull: d }),
    s && u === "start" && /* @__PURE__ */ re.jsx(Qu, { children: s }),
    /* @__PURE__ */ re.jsx(Qu, { children: w }),
    s && u === "end" && /* @__PURE__ */ re.jsx(Qu, { children: s })
  ] });
  if (h) {
    const w = xe.Children.only(a);
    return xe.cloneElement(
      w,
      { ...p, "data-glass-host": "", "data-glass-tempo": m, className: `${S} ${w.props.className ?? ""} ${g}` },
      T(w.props.children)
    );
  }
  return /* @__PURE__ */ re.jsx($S, { "data-glass-host": "", "data-glass-tempo": m, type: y, className: `${S} ${g}`, ...p, children: T(a) });
}
var Zy = xe.createContext(null), tM = () => () => {
}, nM = () => 0;
function aM(a) {
  return Ky(xe.useContext(Zy));
}
function Ky(a, n) {
  const l = a ? () => $u(a.instance) : nM;
  return xe.useSyncExternalStore(
    a ? a.instance.subscribe : tM,
    l,
    l
  ), a ? {
    name: a.name,
    disabled: a.disabled,
    // Merges the field's attributes for its control into the control's props,
    // keeping the control's own description ahead of the field's. The field
    // decides the id.
    props: (s) => {
      const u = s["aria-labelledby"], f = YS(
        a,
        "control",
        { id: s.id, describedBy: s["aria-describedby"] },
        {
          ...s,
          id: void 0,
          "aria-labelledby": KE(u) ? void 0 : u
        }
      );
      return {
        ...f,
        "aria-labelledby": f["aria-labelledby"] ?? u,
        "data-slot": s["data-slot"]
      };
    }
  } : null;
}
function iM(a, n) {
  const l = Yh(n), s = xe.isValidElement(l) ? l.props["aria-describedby"] : void 0;
  if (s === void 0 || !xe.isValidElement(l))
    return [a, l];
  const u = xe.cloneElement(l, {
    "aria-describedby": void 0
  });
  return [{ ...a, "aria-describedby": s }, u];
}
function Wh(a, n, l, s) {
  return !a && !s ? l : (u, f) => {
    const [d, h] = a ? iM(u, l) : [u, l];
    return xe.createElement(
      xe.Fragment,
      null,
      Vh(n, a ? a.props(d) : d, h, f),
      s
    );
  };
}
var Ah = /* @__PURE__ */ new WeakMap(), lM = (a) => {
  const n = a.value ?? a.defaultValue ?? "";
  return { value: n, filled: n !== "" };
}, rM = (a) => a.value === void 0 ? {} : { value: a.value, filled: a.value !== "" };
function sM({
  store: a,
  options: n,
  element: l
}, s, u) {
  const f = () => l(u), d = () => n().value !== void 0;
  let h = !1;
  const m = (b) => a.set({ value: b, filled: b !== "" });
  function g(b, E, S) {
    if (!s("value", b, { reason: E, event: S }))
      return !1;
    d() || m(b);
    const T = f();
    return !T || T.value === b || (h = !0, hh(T, b, { asUser: !0 }), h = !1), !0;
  }
  function y(b, E) {
    var C;
    if (h)
      return;
    const S = a.get().value, T = b.value;
    if (T === S)
      return;
    if (s("value", T, { reason: "input-change", event: E })) {
      d() || m(T);
      return;
    }
    if (E.isComposing)
      return;
    const w = T.length - S.length, R = Math.max(0, (b.selectionStart ?? T.length) - w);
    b.value = S, (C = b.setSelectionRange) == null || C.call(b, R, R);
  }
  const p = {
    getValue: () => a.get().value,
    setValue: (b, {
      reason: E = "imperative",
      event: S
    } = {}) => g(b, E, S),
    clear: ({
      reason: b = "imperative",
      event: E
    } = {}) => g("", b, E),
    focus: () => {
      var b;
      return (b = f()) == null ? void 0 : b.focus();
    },
    internal: {
      clearPress: (b) => g("", "clear-press", b),
      bind(b) {
        Ah.set(b, p), d() || (b.value === "" && b.defaultValue === "" && hh(b, a.get().value), m(b.value));
        const E = [
          // Typing goes through `change` below, and resets through the reset listener.
          my(b, (S) => {
            S === "write" && !d() && m(b.value);
          }),
          // Bound on the element, so it runs before frameworks hear the event at their root.
          Wu(b, "input", (S) => y(b, S)),
          // Browsers differ on whether an `input` follows the end of a composition.
          Wu(b, "compositionend", (S) => y(b, S)),
          // A reset puts the default back, unless the change is canceled. The
          // browser restores the element's own default, which React moves with
          // a controlled input's value, so `defaultValue` wins when it's set.
          Wu(
            b.ownerDocument,
            "reset",
            (S) => {
              S.target === b.form && Lh(S, () => {
                const T = n().defaultValue ?? b.value, w = (R) => {
                  b.value !== R && (b.value = R);
                };
                if (T === a.get().value) {
                  w(T);
                  return;
                }
                s("value", T, { reason: "reset" }) ? d() || (w(T), m(T)) : w(a.get().value);
              });
            },
            { capture: !0 }
          )
        ];
        return () => {
          Ah.delete(b), E.forEach((S) => S());
        };
      }
    }
  };
  return p;
}
function oM(a, n, l) {
  const s = a == null ? void 0 : a.target;
  if (!(s instanceof Element) || !n || !l)
    return;
  const u = s.closest(
    "button, a[href], input, textarea, select, label, [tabindex]"
  );
  u && n.contains(u) || l.focus();
}
function uM() {
  return CE();
}
function cM(a, n) {
  return {
    filled: a.filled,
    disabled: !!n.disabled,
    readOnly: !!n.readOnly,
    required: !!n.required
  };
}
function fM(a, n) {
  return {
    "data-filled": a.filled ? "" : void 0,
    "data-disabled": n.disabled ? "" : void 0,
    "data-readonly": n.readOnly ? "" : void 0,
    "data-required": n.required ? "" : void 0
  };
}
var dM = /* @__PURE__ */ dc({
  name: "input",
  options: {
    value: "string",
    defaultValue: "string",
    onValueChange: "callback",
    controller: "value"
  },
  state: (a) => lM(a),
  live: ["value"],
  sync: rM,
  api: (a) => sM(a, Hy(a), "root"),
  slots: (a) => ({
    root: a({
      props: { disabled: "boolean", readOnly: "boolean", required: "boolean" },
      state: (n, { props: l }) => cM(n, l),
      attrs: (n, { props: l }) => fM(n, l),
      bind: (n, { api: l }) => l.internal.bind(n)
    })
  }),
  agent: { actions: ["setValue", "clear"] }
}), hM = dM, mM = 'input:not([type="hidden"]), textarea';
function ev(a) {
  return {
    "data-filled": a.filled ? "" : void 0,
    "data-disabled": a.disabled ? "" : void 0,
    "data-readonly": a.readOnly ? "" : void 0
  };
}
var gM = /* @__PURE__ */ dc({
  // Its parts are `input-group` and `input-clear`.
  name: "input",
  state: (a) => ({
    filled: !1,
    disabled: !1,
    readOnly: !1
  }),
  api: ({ store: a, element: n }) => {
    Xh();
    const l = () => {
      var s;
      return ((s = n("group")) == null ? void 0 : s.querySelector(mM)) ?? void 0;
    };
    return {
      control: l,
      // Empties the field the way typing would, then returns focus to it.
      clear(s) {
        const u = l();
        if (!u || a.get().disabled || a.get().readOnly)
          return;
        const f = Ah.get(u);
        f ? f.internal.clearPress(s) : hh(u, "", { asUser: !0 }), u.focus();
      },
      internal: {
        // Sets the state the group shows, like the docs' attribute tables do without a field.
        update: (s) => a.set(s)
      }
    };
  },
  slots: (a) => ({
    group: a({
      state: (n) => n,
      attrs: (n) => ev(n),
      // Presses on the group's own text and icons focus the field, like a label would.
      press: ({ api: n, el: l }, s) => oM(s, l, n.control()),
      bind: (n, { store: l, api: s }) => {
        let u, f = !1, d = [], h = !0;
        const m = () => {
          u && l.set({
            filled: u.value !== "",
            disabled: u.disabled || f,
            readOnly: u.readOnly
          });
        }, g = () => {
          if (!h)
            return;
          const p = s.control();
          if (p === u || (d.forEach((E) => E()), d = [], u = p, !u))
            return;
          const b = new MutationObserver(m);
          b.observe(u, { attributeFilter: ["disabled", "readonly"] }), d = [
            my(u, m),
            Fh(u, (E) => {
              f = E, m();
            }),
            () => b.disconnect()
          ], m();
        };
        queueMicrotask(g);
        const y = new MutationObserver(g);
        return y.observe(n, { childList: !0, subtree: !0 }), () => {
          h = !1, y.disconnect(), d.forEach((p) => p());
        };
      }
    }),
    // Shown while the field has text it can clear.
    clear: a({
      present: (n) => n.filled && !n.disabled && !n.readOnly,
      state: (n) => n,
      attrs: (n) => ({ type: "button", ...ev(n) }),
      press: ({ api: n }, l) => n.clear(l)
    })
  }),
  // The Input inside is the component an agent reads and clears.
  agent: { shown: () => !1 }
}), Wy = gM, pM = () => {
};
function vM(a, n) {
  return {
    disabled: a.disabled || (n == null ? void 0 : n.disabled),
    readOnly: a.readOnly,
    required: a.required
  };
}
function yM(a, n, l, s) {
  return {
    name: n == null ? void 0 : n.name,
    ...a,
    value: l,
    defaultValue: s,
    onChange: a.onChange ?? (l === void 0 ? void 0 : pM)
  };
}
function bM({
  value: a,
  defaultValue: n,
  onValueChange: l,
  controller: s,
  debug: u,
  render: f,
  ...d
}) {
  const h = aM(), m = ho(hM, {
    value: a,
    defaultValue: n,
    onValueChange: l,
    controller: s,
    debug: u
  }), g = {
    ...yM(d, h, a, n),
    render: Wh(h, "input", f)
  };
  return Dl(m, "root", vM(d, h), g, "input");
}
var xM = Qy(Wy, { clear: "button" });
function wM({
  debug: a,
  ...n
}) {
  return Dl(ho(Wy, { debug: a }), "group", {}, n, "div");
}
xM.Clear;
const EM = {
  sm: { h: 32, pad: 12, text: "text-[16px] sm:text-[13px]", icon: "[&_svg]:size-3.5" },
  md: { h: 40, pad: 16, text: "text-[16px] sm:text-sm", icon: "[&_svg]:size-4" },
  lg: { h: 48, pad: 18, text: "text-[16px]", icon: "[&_svg]:size-[18px]" }
}, SM = 1.25, tv = {
  outlineColor: "#000000",
  outlineAlpha: 0.13,
  outlineWidth: 0.85,
  inner: 0.25,
  reflection: 0.25,
  caustic: 0.25,
  rim: 0.75,
  mirror: 0.25,
  saturation: 2,
  shadow: 1.74,
  shadowSoftness: 4.17,
  shadowOffset: 1.82,
  shadowFlush: !0
}, MM = {
  // Text follows the glass's own tone once it draws, so it reads on any backdrop.
  clear: "border border-black/10 bg-white/70 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-neutral-900/70 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900",
  tinted: ""
}, nv = "ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none", th = { x: [0, -2, 2, -2, 2, 0], ms: 200, ease: "cubic-bezier(.42,0,1,1)" }, TM = () => typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
function AM(a) {
  const n = document.timeline.currentTime;
  return n !== null && (a.startTime = n), a;
}
const RM = () => /* @__PURE__ */ re.jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.25, strokeLinecap: "round", "aria-hidden": !0, children: /* @__PURE__ */ re.jsx("path", { d: "M7 7l10 10M17 7 7 17" }) });
function CM({
  size: a = "md",
  start: n,
  end: l,
  clearable: s = !0,
  clearLabel: u = "Clear",
  shake: f = !0,
  material: d = "clear",
  tint: h = 0.74,
  blur: m = 3.5,
  optics: g,
  className: y = "",
  inputClassName: p = "",
  controller: b,
  value: E,
  defaultValue: S,
  onValueChange: T,
  disabled: w,
  readOnly: R,
  ...C
}) {
  const O = EM[a], _ = xe.useMemo(() => ({ ...tv, ...g, dark: { ...tv.dark, ...g == null ? void 0 : g.dark } }), [g]), [B] = xe.useState(uM), G = b ?? B, [P, H] = xe.useState(() => (S ?? "") !== ""), Ee = s && (E !== void 0 ? E !== "" : P) && !w && !R, K = (U) => {
    G.clear({ reason: "clear-press", event: U.nativeEvent }), G.focus();
  }, X = xe.useRef(null);
  xe.useEffect(() => {
    const U = X.current, ae = U == null ? void 0 : U.querySelector("input"), L = (U == null ? void 0 : U.closest('[data-slot="field"]')) ?? U;
    if (!L || !ae || !f) return;
    let I;
    const q = () => {
      TM() || (I == null ? void 0 : I.playState) === "running" && Number(I.currentTime ?? 0) < 60 || (I == null || I.cancel(), I = AM(
        L.animate(
          th.x.map((Ge) => ({ transform: `translateX(${Ge}px)`, easing: th.ease })),
          { duration: th.ms }
        )
      ));
    };
    let se = ae.getAttribute("aria-invalid") === "true";
    const ue = new MutationObserver(() => {
      const Ge = ae.getAttribute("aria-invalid") === "true";
      Ge && !se && q(), se = Ge;
    });
    return ue.observe(ae, { attributes: !0, attributeFilter: ["aria-invalid"] }), ae.addEventListener("invalid", q), () => {
      ue.disconnect(), ae.removeEventListener("invalid", q), I == null || I.cancel();
    };
  }, [f]);
  const Y = /(^|\s)!?(w-|max-w-full)/.test(y) ? "" : "w-72 max-w-full";
  return /* @__PURE__ */ re.jsxs(
    wM,
    {
      ref: X,
      "data-glass-host": "",
      style: { height: O.h, paddingLeft: O.pad, paddingRight: O.pad },
      className: `group/glass relative inline-flex shrink-0 cursor-text items-center gap-2 rounded-full has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-40 ${O.text} ${O.icon} ${Y} ${MM[d]} ${y}`,
      children: [
        /* @__PURE__ */ re.jsx(Nh, { material: d, tint: h, blur: m, swell: !1, droplet: s ? Ee ? "apart" : "merged" : "none", optics: _ }),
        n && /* @__PURE__ */ re.jsx("span", { className: "flex shrink-0 items-center whitespace-nowrap opacity-60 select-none", children: n }),
        /* @__PURE__ */ re.jsx(
          bM,
          {
            controller: G,
            value: E,
            defaultValue: S,
            disabled: w,
            readOnly: R,
            onValueChange: (U, ae) => {
              T == null || T(U, ae), queueMicrotask(() => H(G.getValue() !== ""));
            },
            className: `h-full min-w-0 flex-1 bg-transparent font-medium outline-none placeholder:font-normal placeholder:text-current/50 disabled:cursor-not-allowed ${p}`,
            ...C
          }
        ),
        l && /* @__PURE__ */ re.jsx("span", { className: "flex shrink-0 items-center whitespace-nowrap opacity-60 select-none", children: l }),
        s && /* @__PURE__ */ re.jsxs(re.Fragment, { children: [
          /* @__PURE__ */ re.jsx("span", { "aria-hidden": !0, className: `-ml-2 shrink-0 transition-[width] duration-300 ${nv}`, style: { width: Ee ? O.h * SM - O.pad / 2 : 0 } }),
          /* @__PURE__ */ re.jsx(
            "button",
            {
              type: "button",
              "data-glass-drop": "",
              "aria-label": u,
              "aria-hidden": !Ee || void 0,
              tabIndex: Ee ? 0 : -1,
              onClick: K,
              style: { width: O.h, height: O.h },
              className: `absolute top-1/2 -translate-y-1/2 ${d === "clear" ? "-right-px" : "right-0"} grid cursor-pointer place-items-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] ${Ee ? "" : "pointer-events-none"}`,
              children: /* @__PURE__ */ re.jsx(
                "span",
                {
                  "aria-hidden": !0,
                  className: `grid place-items-center transition-[opacity,scale,filter] ${nv} ${Ee ? "scale-100 opacity-70 blur-none delay-150 duration-300" : "scale-[.4] opacity-0 blur-[6px] duration-150 motion-reduce:scale-100 motion-reduce:blur-none"}`,
                  children: /* @__PURE__ */ re.jsx(RM, {})
                }
              )
            }
          )
        ] })
      ]
    }
  );
}
var _M = (a) => a.transform !== "none" || a.translate !== "none" || a.scale !== "none" || a.rotate !== "none";
function zM(a, n) {
  for (let l = a; l && l !== n; ) {
    if (l !== a && (l.scrollLeft || l.scrollTop) || _M(getComputedStyle(l)))
      return !0;
    l = l.parentElement;
  }
  return !1;
}
function OM(a, n) {
  const l = {
    x: a.offsetLeft + n.clientLeft,
    y: a.offsetTop + n.clientTop
  };
  if (n === a.ownerDocument.body || zM(a, n))
    return l;
  const s = a.getBoundingClientRect(), u = n.getBoundingClientRect(), f = $y(n), d = (s.left - u.left) * f.width / u.width + n.scrollLeft, h = (s.top - u.top) * f.height / u.height + n.scrollTop;
  return {
    x: Math.abs(d - l.x) < 1 ? d : l.x,
    y: Math.abs(h - l.y) < 1 ? h : l.y
  };
}
function av(a) {
  let n = 0, l = 0;
  for (let s = a; s; s = s.offsetParent) {
    const u = s.offsetParent;
    if (!u) {
      n += s.offsetLeft, l += s.offsetTop;
      continue;
    }
    const f = OM(s, u);
    n += f.x, l += f.y;
  }
  return { x: n, y: l };
}
function $y(a) {
  const n = getComputedStyle(a), l = (...d) => d.reduce(
    (h, m) => h + (parseFloat(n.getPropertyValue(m)) || 0),
    0
  ), s = n.boxSizing !== "border-box", u = parseFloat(n.width) + (s ? l(
    "padding-left",
    "padding-right",
    "border-left-width",
    "border-right-width"
  ) : 0), f = parseFloat(n.height) + (s ? l(
    "padding-top",
    "padding-bottom",
    "border-top-width",
    "border-bottom-width"
  ) : 0);
  return {
    width: Number.isFinite(u) ? u : a.offsetWidth,
    height: Number.isFinite(f) ? f : a.offsetHeight
  };
}
function DM(a, n) {
  const l = av(a), s = av(n), u = l.x - s.x - n.clientLeft, f = l.y - s.y - n.clientTop, { width: d, height: h } = $y(a), m = { width: n.scrollWidth, height: n.scrollHeight };
  return {
    left: u,
    top: f,
    width: d,
    height: h,
    right: m.width - (u + d),
    bottom: m.height - (f + h)
  };
}
function NM(a) {
  const n = () => {
    const d = a.list(), h = a.active();
    a.write(h && d ? DM(h, d) : void 0);
  }, l = typeof ResizeObserver > "u" ? void 0 : new ResizeObserver(n), s = /* @__PURE__ */ new Set(), u = () => {
    const d = a.list(), h = new Set(
      d ? [d, ...d.querySelectorAll(a.itemSelector)] : []
    );
    for (const m of s)
      h.has(m) || (s.delete(m), l == null || l.unobserve(m));
    for (const m of h)
      s.has(m) || (s.add(m), l == null || l.observe(m));
    n();
  }, f = a.subscribe(u);
  return queueMicrotask(u), () => {
    f(), l == null || l.disconnect();
  };
}
function BM(a, n, l) {
  if (!a || !n)
    return "none";
  const [s, u] = l === "vertical" ? [a.top, n.top] : [a.left, n.left];
  return u === s ? "none" : l === "vertical" ? u > s ? "down" : "up" : u > s ? "right" : "left";
}
function kM() {
  let a;
  return (n, l) => (a === void 0 && l && (a = n), a === n);
}
function LM(a, n) {
  const { store: l } = a, s = n.key, u = n.remember ?? !0, f = j3(), d = kM();
  let h = null, m = !1;
  const g = (K) => {
    m = !0, l.set({ [s]: K }), m = !1;
  };
  let y = null, p = null;
  const b = () => {
    var K;
    return ((K = n.orientation) == null ? void 0 : K.call(n)) ?? "vertical";
  }, E = (K) => {
    var X;
    return ((X = n.disabled) == null ? void 0 : X.call(n, K)) ?? !1;
  }, S = (K) => {
    var X;
    return ((X = n.focusable) == null ? void 0 : X.call(n, K)) ?? !0;
  }, T = (K) => {
    var X;
    return ((X = n.preferred) == null ? void 0 : X.call(n, K)) ?? !1;
  };
  function w(K = T) {
    const X = f.list();
    if (!X.length || y && !X.some(({ part: U }) => U.key === y.key && S(U)))
      return;
    const Y = X.map(({ part: U }) => ({
      key: U.key,
      disabled: E(U),
      focusable: S(U),
      preferred: K(U)
    }));
    return NS(Y, h);
  }
  function R() {
    const K = w();
    K !== void 0 && g(K);
  }
  let C = !1, O = !1;
  function _(K) {
    O || (O = K), !C && (C = !0, Ey(() => {
      var X;
      C = !1, R(), P(), O && ((X = n.onItemsChange) == null || X.call(n)), O = !1;
    }));
  }
  function B(K, X) {
    const Y = y = { key: K, from: X }, U = h;
    u && (h = K), g(K), setTimeout(() => {
      P(), y === Y && (y = null, h === K && (h = U), _(!1));
    });
  }
  const G = (K) => (K.focus(), K.ownerDocument.activeElement === K);
  function P() {
    if (!y)
      return;
    const K = f.list().find(({ part: U }) => U.key === y.key);
    if (!K || !S(K.part))
      return;
    const X = K.el.ownerDocument.activeElement;
    (!(X === y.from || X === null || X === K.el.ownerDocument.body) || G(K.el)) && (y = null);
  }
  let H = l.get()[s];
  a.onDestroy(
    l.subscribe(() => {
      const K = H;
      H = l.get()[s], H === null && K !== null && !m && (h = null), H === K && f.size() && _(!1);
    })
  );
  function me() {
    return f.list().filter(({ part: K }) => S(K)).map(({ part: K, el: X }) => ({ key: K.key, props: K.props, el: X }));
  }
  const Ee = {
    /** Joins a bound part to the group. Call it from the item slot's `bind` and return its cleanup. */
    bind(K, X) {
      const Y = f.add({ key: X.key, el: K, part: X });
      if (y != null && y.left && y.from === K) {
        const se = y.key;
        y.key = X.key, h === se && (h = X.key), l.get()[s] === se && g(X.key), K.ownerDocument.activeElement === K && (p = K);
      }
      const U = () => {
        p = K, u && Ee.remember(X.key);
      }, ae = () => {
        p === K && (p = null);
      };
      K.addEventListener("focus", U), K.addEventListener("blur", ae);
      let L = E(X), I = T(X);
      const q = nS(X, () => {
        E(X) === L && T(X) === I || (L = E(X), I = T(X), _(!1));
      });
      return _(!0), () => {
        q(), K.removeEventListener("focus", U), K.removeEventListener("blur", ae);
        const se = K.ownerDocument, ue = !!se && (se.activeElement === K || p === K && se.activeElement === se.body);
        if (p === K && (p = null), Y(), ue && !y && l.get()[s] === X.key) {
          const Ge = y = { key: X.key, from: K, left: !0 };
          setTimeout(() => {
            y === Ge && (y = null, _(!1));
          });
        }
        _(!0);
      };
    },
    /** The item's `tabindex`: `"0"` for the item with the stop, `"-1"` for the rest. Pure, so `attrs` can call it. */
    tabIndex(K, X) {
      const Y = K[s] ?? null;
      if (Y !== null)
        return Y === X.key ? "0" : "-1";
      const U = n.claims ? n.claims(K, X) : !E(X) && S(X);
      return d(X.key, U) ? "0" : "-1";
    },
    /**
     * Moves focus for a key pressed on an item's element. Returns the key it
     * moved to, the key it moved from and whether Shift was held, so the
     * caller can extend a selection, or `undefined` when the key isn't the
     * group's. At either end without `loop`, `key` is `from`.
     */
    keydown(K, X) {
      var q, se;
      if (K.defaultPrevented || K.altKey)
        return;
      const Y = me(), U = Y.find((ue) => ue.el === X);
      if (!U)
        return;
      const ae = zS(X);
      let L;
      if (n.move)
        L = n.move(K, { from: U, items: Y, rtl: ae });
      else if (!K.ctrlKey && !K.metaKey) {
        const ue = DS(K.key, b(), ae);
        ue !== void 0 && (L = (se = Y[Gy(
          Y.indexOf(U),
          ue,
          Y.length,
          ((q = n.loop) == null ? void 0 : q.call(n)) ?? !1
        )]) == null ? void 0 : se.key);
      }
      if (L === void 0)
        return;
      K.preventDefault();
      const I = Y.find((ue) => ue.key === L);
      return (!I || I !== U && !G(I.el)) && B(L, X), { key: L, from: U.key, shift: K.shiftKey };
    },
    /** The items that can take focus now, in document order, with their elements. */
    items: me,
    /**
     * Focuses an item, or the one with the stop, or the first. An item that
     * isn't rendered or focusable yet takes the stop now and focus once it can.
     */
    focus(K) {
      var Y;
      if (K !== void 0) {
        const U = f.list().find(({ part: ae }) => ae.key === K);
        if (U && S(U.part) && G(U.el))
          return;
        B(
          K,
          typeof document > "u" ? null : document.activeElement
        );
        return;
      }
      const X = f.list();
      (Y = X.find((U) => U.key === H) ?? X[0]) == null || Y.el.focus();
    },
    /**
     * Moves the stop to an item as if focus had landed on it, for an item
     * whose focus went elsewhere, like a menubar trigger whose menu took it.
     * A group that doesn't `remember` ignores it, since its stop follows the
     * preferred item.
     */
    remember(K) {
      u && (h = K, g(K));
    },
    /** Moves the stop to where the group's rules put it now. It also runs on its own after items join or leave and after state changes. */
    check: R,
    /**
     * Where the group's rules would put the stop if `preferred` said which
     * items are preferred, like the tab a value from options selects, without
     * moving it. Undefined while the bound items can't decide it, like when
     * none is preferred yet: the item may be about to bind, as when its value
     * changed, and the group decides once it has.
     */
    stopFor: (K) => f.list().some(({ part: X }) => K(X)) ? w(K) : void 0
  };
  return Ee;
}
function UM(a, n = {}) {
  const l = a.value !== void 0 ? a.value : a.defaultValue ?? null;
  return {
    value: l,
    initial: l,
    disabled: !!a.disabled,
    readOnly: !!a.readOnly,
    required: !!a.required,
    name: a.name,
    form: a.form,
    formDisabled: !1,
    stop: null,
    exiting: [],
    ...n
  };
}
function FM(a) {
  return {
    disabled: !!a.disabled,
    readOnly: !!a.readOnly,
    required: !!a.required,
    name: a.name,
    form: a.form,
    // Like a native radio's `defaultChecked`, changing it changes what a reset returns to.
    ...a.defaultValue === void 0 ? {} : { initial: a.defaultValue },
    ...a.value === void 0 ? {} : { value: a.value }
  };
}
var Jy = (a) => a instanceof HTMLButtonElement;
function HM(a, n = { group: "group", item: "root" }) {
  const { id: l, store: s, options: u, element: f, props: d } = a, h = Hy(a);
  let m = !1;
  const g = (w) => {
    var R;
    return !((R = w.props) != null && R.disabled) && !li(s.get());
  }, y = LM(a, {
    slot: n.item,
    key: "stop",
    remember: !1,
    disabled: (w) => !g(w),
    focusable: g,
    preferred: (w) => s.get().value === w.key,
    claims: (w, R) => (w.value ?? R.key) === R.key,
    move(w, { from: R, items: C, rtl: O }) {
      if (w.shiftKey)
        return;
      const _ = qy(w.key, O);
      if (_ !== void 0)
        return C[Gy(
          C.indexOf(R),
          _,
          C.length,
          u().loop ?? !0
        )].key;
    }
  }), p = (w, R, C) => [
    ...C.filter((O) => O !== R),
    ...w !== null && E(w) && !C.includes(w) ? [w] : []
  ];
  OE(a, ["exiting", "stop"], (w, R) => {
    if (!("value" in w) || w.value === R.value)
      return;
    const C = w.value ?? null, O = y.stopFor((_) => _.key === C);
    return {
      exiting: p(R.value, C, R.exiting),
      ...O !== void 0 && { stop: O }
    };
  });
  let b = s.get().value;
  s.subscribe(() => {
    const { value: w, exiting: R } = s.get();
    if (w === b)
      return;
    const C = b;
    b = w, m = !0, s.set({ exiting: p(C, w, R) }), y.check();
  });
  const E = (w) => {
    var R;
    return !!((R = f("indicator", w)) != null && R.isConnected);
  }, S = () => {
    const w = f(n.group);
    if (gh(w))
      return w;
    const { value: R } = s.get();
    return R === null ? void 0 : f("input", R);
  }, T = {
    id: l,
    getValue: () => s.get().value,
    isChanged: () => m,
    // Checks a radio, as a user would. Disabled radios and read-only groups ignore it.
    setValue(w, { reason: R = "imperative", event: C } = {}) {
      var G;
      const O = { reason: R, event: C }, _ = s.get();
      if (li(_) || _.readOnly || w !== null && ((G = d(n.item, w)) != null && G.disabled))
        return !1;
      const B = h("value", w, O);
      return B && R !== "restore" && J3(S()), B;
    },
    // Moves focus to the item that holds the tab stop, the checked one if it is enabled.
    focus: () => y.focus(),
    form: () => {
      var w, R, C;
      return ((w = gh(f(n.group))) == null ? void 0 : w.form) ?? ((C = (R = Z1(a, "input")[0]) == null ? void 0 : R.el) == null ? void 0 : C.form) ?? null;
    },
    internal: {
      // Checks the radio a press landed on. Rating unchecks a checked one.
      check: (w, R) => T.setValue(w, R),
      reset() {
        P3(u().value, u().defaultValue) || h("value", s.get().initial, { reason: "reset" });
      },
      // The browser restores a disabled or read-only group too, as a native one.
      restore(w) {
        h("value", w || null, { reason: "restore" });
      },
      setFormDisabled(w) {
        s.set({ formDisabled: w });
      },
      finishExit(w) {
        s.set({
          exiting: s.get().exiting.filter((R) => R !== w)
        });
      },
      roving: y,
      group: () => f(n.group),
      radio: (w) => f(n.item, w),
      // The props its item rendered with, for parts inside an item.
      itemProps: (w) => d(n.item, w) ?? {},
      anchor: () => {
        var w;
        return (w = y.items()[0] ?? Z1(a, n.item)[0]) == null ? void 0 : w.el;
      },
      onKeyDown(w, R) {
        if (w.altKey || w.ctrlKey || w.metaKey)
          return;
        if (w.key === "Enter") {
          w.preventDefault(), w.repeat || $3(T.form());
          return;
        }
        if (w.key === " ") {
          Jy(R) || w.preventDefault();
          return;
        }
        const C = y.keydown(w, R);
        C && C.key !== C.from && !s.get().readOnly && T.setValue(C.key, { reason: "list-navigation", event: w });
      }
    }
  };
  return T;
}
var qM = HM;
function Ju(a, n, l) {
  return {
    checked: a.value === n,
    disabled: !!l.disabled || li(a),
    readOnly: a.readOnly,
    required: a.required
  };
}
function GM(a, n, l) {
  const { checked: s, disabled: u } = Ju(a, n, l);
  return {
    "data-checked": s ? "" : void 0,
    "data-unchecked": s ? void 0 : "",
    "data-disabled": u ? "" : void 0,
    "data-readonly": a.readOnly ? "" : void 0,
    "data-required": a.required ? "" : void 0
  };
}
function jM(a, n, l) {
  const s = lE(a, {
    value: () => l.get().value,
    state: () => l.get().value ?? "",
    restore: n.internal.restore,
    valueMissing: () => l.get().required && l.get().value === null,
    message: () => I3("radio"),
    anchor: n.internal.anchor,
    focus: n.focus,
    reset: n.internal.reset,
    disabled: n.internal.setFormDisabled,
    subscribe: l.subscribe
  }), u = (g) => {
    g.target === a && n.focus();
  };
  let f = null;
  const d = (g) => {
    var y, p;
    f = li(l.get()) ? ((p = (y = g.target) == null ? void 0 : y.closest) == null ? void 0 : p.call(y, "label")) ?? null : null;
  }, h = (g) => {
    const y = f;
    f = null;
    const p = g.target;
    (y == null ? void 0 : y.control) === p && p !== a && p.blur();
  }, m = a.ownerDocument;
  return a.addEventListener("click", u), a.addEventListener("focusin", h), m.addEventListener("pointerdown", d, !0), () => {
    s(), a.removeEventListener("click", u), a.removeEventListener("focusin", h), m.removeEventListener("pointerdown", d, !0);
  };
}
var XM = (a) => ({
  "aria-orientation": a.orientation,
  "data-orientation": a.orientation,
  "aria-required": a.required ? "true" : void 0,
  "aria-readonly": a.readOnly ? "true" : void 0,
  "aria-disabled": li(a) ? "true" : void 0,
  "data-disabled": li(a) ? "" : void 0,
  "data-readonly": a.readOnly ? "" : void 0,
  "data-required": a.required ? "" : void 0
});
function YM(a, n, l = () => ({})) {
  return {
    group: a({
      role: "radiogroup",
      keys: { none: "Focus stays on a radio, whose keydown handles them." },
      state: n,
      attrs: XM,
      bind: (s, { api: u, store: f }) => jM(s, u, f)
    }),
    item: a({
      role: "radio",
      focus: "roving",
      keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter", " "],
      props: { value: "string", disabled: "boolean" },
      // Until there's a stop, the checked item holds it, or with nothing
      // checked, the first enabled one claims it: those hear a change to null.
      // Radios never read which indicators are exiting.
      selects: XE({
        value: ({ key: s }) => [s, null],
        stop: ({ key: s }) => [s, null],
        exiting: []
      }),
      state: (s, { key: u, props: f }) => Ju(s, u, f),
      attrs: (s, { key: u, props: f, api: d }) => {
        const { checked: h, disabled: m } = Ju(s, u, f);
        return {
          type: "button",
          "aria-checked": String(h),
          // Disabled items are skipped, like native radios.
          disabled: f.disabled ? "" : void 0,
          "aria-disabled": m ? "true" : void 0,
          tabindex: m ? f.disabled ? void 0 : "-1" : d.internal.roving.tabIndex(s, { key: u, props: f }),
          ...GM(s, u, f),
          ...l(s, u, d)
        };
      },
      press({ api: s, key: u, props: f }, d) {
        d == null || d.preventDefault(), !f.disabled && s.internal.check(u, { reason: "item-press", event: d });
      },
      on: {
        // A group's disabled leaves the item focusable to scripts, so a press
        // mustn't focus it either, like a disabled native radio.
        mousedown: (s, { store: u, key: f, props: d }) => {
          Ju(u.get(), f, d).disabled && s.preventDefault();
        },
        keydown: (s, { api: u, el: f }) => u.internal.onKeyDown(s, f),
        keyup: (s, { api: u, el: f, key: d, props: h }) => {
          s.key === " " && !Jy(f) && !h.disabled && u.internal.check(d, { reason: "item-press", event: s });
        }
      },
      bind(s, u) {
        const f = u.api.internal.roving.bind(s, u), d = sE(s);
        return () => {
          d(), f();
        };
      }
    }),
    // React and Vue: a native radio per item, so the form submits, resets and validates them.
    input: a({
      props: { value: "string", disabled: "boolean" },
      attrs: (s, { id: u, key: f, props: d }) => ({
        type: "radio",
        // Required radios need a group to validate as one.
        name: s.name ?? (s.required ? u : void 0),
        value: f,
        form: s.form,
        checked: s.initial === f ? "" : void 0,
        required: s.required ? "" : void 0,
        disabled: s.disabled || d.disabled ? "" : void 0,
        "aria-hidden": "true",
        tabindex: "-1",
        style: tE
      }),
      bind: (s, { api: u, store: f, key: d }) => iE(s, {
        checked: () => f.get().value === d,
        subscribe: f.subscribe,
        // The browser focuses an invalid radio on submit. Focus goes to the group's tab stop.
        focus: u.focus,
        control: () => u.internal.radio(d),
        activate: (h) => {
          u.internal.itemProps(d).disabled || u.internal.check(d, { reason: "item-press", event: h });
        },
        reset: u.internal.reset,
        disabled: u.internal.setFormDisabled
      })
    })
  };
}
var VM = { group: "root", item: "item" }, PM = [
  "left",
  "right",
  "top",
  "bottom",
  "width",
  "height"
], iv = (a) => OS(a.orientation, "horizontal"), IM = /* @__PURE__ */ dc({
  name: "segmented-control",
  options: {
    value: "string",
    defaultValue: "string",
    onValueChange: "callback",
    disabled: "boolean",
    readOnly: "boolean",
    required: "boolean",
    name: "string",
    form: "string",
    loop: "boolean",
    orientation: "string",
    controller: "value"
  },
  state: (a) => UM(a, {
    orientation: iv(a),
    direction: "none"
  }),
  sync: (a) => ({
    ...FM(a),
    orientation: iv(a)
  }),
  api: (a) => qM(a, VM),
  slots: (a) => {
    const { group: n, item: l, input: s } = YM(a, (u) => ({
      value: u.value,
      disabled: li(u),
      readOnly: u.readOnly,
      required: u.required,
      orientation: u.orientation ?? "horizontal"
    }));
    return {
      root: n,
      item: l,
      input: s,
      indicator: a({
        role: "presentation",
        state: (u) => ({
          value: u.value,
          orientation: u.orientation ?? "horizontal",
          direction: u.direction ?? "none"
        }),
        attrs: (u) => ({
          "data-orientation": u.orientation,
          "data-activation-direction": u.direction ?? "none"
        }),
        bind(u, { api: f, store: d }) {
          let h = d.get().value;
          const m = (g) => {
            var y;
            return g === null || (y = f.internal.radio(g)) == null ? void 0 : y.getBoundingClientRect();
          };
          return NM({
            list: () => f.internal.group() ?? u.parentElement,
            active: () => {
              const { value: g } = d.get();
              return g === null ? void 0 : f.internal.radio(g);
            },
            itemSelector: '[role="radio"]',
            subscribe: (g) => d.subscribe(() => {
              if (d.get().value === h)
                return;
              const y = BM(
                m(h),
                m(d.get().value),
                d.get().orientation ?? "horizontal"
              );
              h = d.get().value, u.setAttribute("data-activation-direction", y), d.set({ direction: y }), g();
            }),
            write(g) {
              for (const y of PM)
                g ? u.style.setProperty(
                  `--segmented-control-indicator-${y}`,
                  `${g[y]}px`
                ) : u.style.removeProperty(
                  `--segmented-control-indicator-${y}`
                );
            }
          });
        }
      })
    };
  },
  agent: { actions: ["setValue"], closed: !0 }
}), mc = IM, QM = Qy(mc, { indicator: "span" });
function ZM({
  value: a,
  defaultValue: n,
  onValueChange: l,
  disabled: s,
  readOnly: u,
  required: f,
  name: d,
  form: h,
  loop: m,
  orientation: g,
  controller: y,
  debug: p,
  render: b,
  ...E
}) {
  const S = Ky(xe.useContext(Zy)), T = ho(mc, {
    value: a,
    defaultValue: n,
    onValueChange: l,
    disabled: s || (S == null ? void 0 : S.disabled),
    readOnly: u,
    required: f,
    name: d ?? (S == null ? void 0 : S.name),
    form: h,
    loop: m,
    orientation: g,
    controller: y,
    debug: p
  });
  return Dl(
    T,
    "root",
    {},
    { ...E, render: Wh(S, "div", b) }
  );
}
function KM(a) {
  return Dl(mc, "input", a, {}, "input");
}
function WM({
  value: a,
  disabled: n,
  render: l,
  ...s
}) {
  return Dl(
    mc,
    "item",
    { value: a, disabled: n },
    { ...s, render: Wh(null, "button", l, /* @__PURE__ */ re.jsx(KM, { value: a, disabled: n })) },
    "button"
  );
}
QM.Indicator;
const Rh = 80, qu = Rh * 1.35 / 120, $M = 0.12, JM = 0.35, e5 = 100, t5 = 80;
function lv(a, n, l) {
  const s = getComputedStyle(a).borderTopLeftRadius;
  return s.endsWith("%") ? Math.min(n, l) * parseFloat(s) / 100 : parseFloat(s) || 0;
}
const rv = /* @__PURE__ */ new WeakMap();
function sv(a, n, l, s, u, f, d, h) {
  let m = rv.get(n);
  m || rv.set(n, m = /* @__PURE__ */ new Map());
  let g = m.get(l);
  if (!g) {
    const y = n.cloneNode(!0);
    y.removeAttribute("class"), y.setAttribute("xmlns", "http://www.w3.org/2000/svg"), y.setAttribute("width", String(f)), y.setAttribute("height", String(d)), y.style.color = l, g = new Image(), g.onload = h, g.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(y))}`, m.set(l, g);
  }
  g.complete && g.naturalWidth && a.drawImage(g, s, u, f, d);
}
const ov = (a) => !!a && a !== "transparent" && !/rgba\(.*,\s*0\)$/.test(a) && !/\/\s*0\)$/.test(a);
function n5(a, n, l, s, u, f) {
  const d = l.getBoundingClientRect();
  let h;
  try {
    h = Intl.getCanonicalLocales(document.documentElement.lang)[0];
  } catch {
  }
  const m = (g) => {
    var S;
    if (g instanceof HTMLCanvasElement || g.hasAttribute("data-glass-highlight")) return;
    const y = getComputedStyle(g);
    if (y.display === "none" || y.visibility === "hidden") return;
    const p = g.getBoundingClientRect(), b = p.left - d.left, E = p.top - d.top;
    if (g instanceof SVGSVGElement) {
      if (p.width < 1 || p.height < 1) return;
      sv(a, g, u(y.color), b, E, p.width, p.height, f), sv(n, g, s, b, E, p.width, p.height, f);
      return;
    }
    if (y.display !== "contents" && p.width > 1 && p.height > 1) {
      const T = Math.min(parseFloat(y.borderTopLeftRadius) || 0, p.width / 2, p.height / 2);
      ov(y.backgroundColor) && (a.beginPath(), a.roundRect(b, E, p.width, p.height, T), a.fillStyle = y.backgroundColor, a.fill());
      const w = parseFloat(y.borderTopWidth) || 0;
      w > 0 && y.borderTopStyle !== "none" && ov(y.borderTopColor) && (a.beginPath(), a.roundRect(b + w / 2, E + w / 2, p.width - w, p.height - w, Math.max(0, T - w / 2)), a.lineWidth = w, a.strokeStyle = y.borderTopColor, a.stroke());
    }
    for (const T of g.childNodes)
      if (T instanceof Element) m(T);
      else if (T.nodeType === Node.TEXT_NODE && ((S = T.textContent) != null && S.trim())) {
        const w = document.createRange();
        w.selectNodeContents(T);
        const R = w.getBoundingClientRect();
        if (R.width < 1) continue;
        const C = T.textContent.trim(), O = y.textTransform === "uppercase" ? C.toLocaleUpperCase(h) : y.textTransform === "lowercase" ? C.toLocaleLowerCase(h) : C;
        for (const [_, B] of [
          [a, u(y.color)],
          [n, s]
        ]) {
          _.font = `${y.fontStyle} ${y.fontWeight} ${y.fontSize} ${y.fontFamily}`, _.letterSpacing = y.letterSpacing === "normal" ? "0px" : y.letterSpacing, _.textAlign = "left", _.textBaseline = "alphabetic";
          const G = _.measureText(O);
          _.fillStyle = B, _.fillText(O, R.left - d.left, R.top - d.top + (R.height - G.fontBoundingBoxAscent - G.fontBoundingBoxDescent) / 2 + G.fontBoundingBoxAscent);
        }
      }
  };
  m(l);
}
function a5({ value: a, disabled: n = !1 }) {
  const l = xe.useRef(null), s = xe.useRef(null);
  return xe.useEffect(() => {
    const u = l.current, f = u == null ? void 0 : u.parentElement, d = u == null ? void 0 : u.getContext("2d"), h = n ? null : co();
    if (!u || !f || !d || !h) return;
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    let g = null, y = !1, p = !1, b = -1, E = !1, S = null, T = null, w = !1, R = !1, C = 0, O = 0, _ = null, B = [0, 0, 0], G = [1, 1, 1], P = "white", H = [1, 1, 1];
    const me = (fe) => {
      const [He, Le, qe] = fe.map((tt) => tt <= 0.04045 ? tt / 12.92 : ((tt + 0.055) / 1.055) ** 2.4);
      return 0.2126 * He + 0.7152 * Le + 0.0722 * qe;
    }, Ee = (fe) => {
      const He = h.resolveColor(fe), Le = me([0, 1, 2].map((tt) => Rn(H[tt], He[tt], He[3]))), qe = me(H);
      return (Math.max(Le, qe) + 0.05) / (Math.min(Le, qe) + 0.05);
    }, K = (fe) => Ee(P) >= Ee(fe) ? P : fe, X = { x: 0, v: 0 }, Y = { x: 0, v: 0 }, U = { x: 0, v: 0 }, ae = { x: 0, v: 0 }, L = { x: 0, v: 0 }, I = { x: 0, v: 0 }, q = { x: 1, v: 0 }, se = (fe) => {
      X.x = fe.x, Y.x = fe.y, U.x = fe.w, ae.x = fe.h, L.x = fe.r ?? Math.min(fe.w, fe.h) / 2, X.v = Y.v = U.v = ae.v = L.v = 0;
    }, ue = () => [...f.querySelectorAll('[role="radio"], [role="tab"]')].map((fe) => {
      const He = f.getBoundingClientRect(), Le = fe.getBoundingClientRect();
      return { el: fe, x: Le.left - He.left + Le.width / 2, y: Le.top - He.top + Le.height / 2, w: Le.width, h: Le.height };
    }), Ge = (fe, He) => {
      let Le = null, qe = 1 / 0;
      for (const tt of ue()) {
        const it = Math.abs(tt.x - fe) + Math.abs(tt.y - He) * 4;
        it < qe && (qe = it, Le = tt);
      }
      return Le;
    }, Z = () => {
      y = !1, I.x = I.v = 0, w = R = !1, q.x = 1, q.v = 0, _ == null || _.cancel(), _ = null, g && se(g), delete f.dataset.glassMoving, delete f.dataset.glassTraveling, W.dirty = !0, setTimeout(() => {
        var He;
        const fe = (He = f.querySelector("[data-glass-highlight]")) == null ? void 0 : He.parentElement;
        !y && fe && (P = getComputedStyle(fe).color);
      }, 400);
    };
    let Ae = !1;
    const z = () => {
      y || !g || (se(g), y = !0);
    }, W = {
      canvas: u,
      ctx: d,
      dirty: !1,
      visible: !1,
      step: (fe, He) => {
        if (!y || !g) return !1;
        if (He)
          return Z(), !1;
        let Le = g;
        if (S !== null) {
          const gn = ue(), pn = Ge(S, T ?? Y.x);
          if (pn && gn.length) {
            const $t = gn.map((de) => de.x);
            Le = { x: Be(S, Math.min(...$t), Math.max(...$t)), y: pn.y, w: pn.w, h: pn.h, r: g.r };
          }
        } else w && (Le = { x: X.x, y: Y.x, w: U.x, h: ae.x, r: g.r });
        const qe = S !== null ? Fa.drag : Fa.slide, tt = ha(X, Le.x, qe, fe), it = ha(Y, Le.y, qe, fe), ht = ha(U, Le.w, qe, fe), gt = ha(ae, Le.h, qe, fe), mt = Le.r !== null && ha(L, Le.r, qe, fe), zt = S === null && Math.hypot(X.x - Le.x, Y.x - Le.y) > g.w * 0.06;
        Ae && !zt && !p && !w && !R && h.light(W, { brief: !0 }), Ae = zt;
        const qt = p || zt || w;
        !qt || R ? delete f.dataset.glassTraveling : "glassMoving" in f.dataset && (f.dataset.glassTraveling = "");
        const mn = ha(I, qt ? 1 : 0, Fa.press, fe), Zt = ha(q, R ? 0 : 1, Fa.press, fe);
        if (R && q.x < 0.02)
          return Z(), !1;
        const Gt = tt || it || ht || gt || mn || mt || Zt;
        return !Gt && !p && !w && !h.lit(W) && Z(), Gt;
      },
      lens: () => {
        if (!y || !g) return null;
        const fe = Be(q.x, 0, 1.15);
        if (fe < 0.02) return null;
        const He = Be(I.x, -0.12, 1.15), Le = Be(I.x), qe = 1 - Le, tt = 16, it = Math.max(g.h, ae.x), ht = Math.round(it * 0.3 + 6), gt = Math.round(it * 1.1 + 8), mt = f.getBoundingClientRect(), zt = ae.x / Rh * fe, qt = 1 + JM * He, mn = U.x / 2 * (1 + $M * He) * fe, Zt = ae.x / 2 * qt * fe, Gt = Rn(Rh * 0.42, 62 * qu, Le), gn = g.r === null, pn = gn ? 999 : Math.min(L.x * qt * fe, mn, Zt);
        return {
          left: -tt,
          top: -ht,
          width: f.offsetWidth + 2 * tt,
          height: f.offsetHeight + ht + gt,
          unit: zt,
          cx: tt + X.x,
          cy: ht + Y.x,
          hx: mn,
          hy: Zt,
          radius: pn,
          bodyX: 0,
          // Shading deeper than a square corner would meet in diagonal seams: the bevel stays
          // within the corner, and the bend keeps the depth it has on a pill.
          bevel: gn ? Gt : Math.min(Gt, pn / zt * 1.2),
          band: gn ? void 0 : Gt * 0.35,
          shadow: 0.12 * Rn(0.55, 1, Le),
          shadowSoftness: 34 * qu * Rn(0.6, 1, Le),
          shadowOffset: 22 * qu * Rn(0.5, 1, Le),
          strength: Le,
          color: B,
          surface: G,
          edgeClear: 0,
          refraction: {
            paint: ($t, de) => {
              $t.translate(tt, ht), de.translate(tt, ht), n5($t, de, f, P, K, () => {
                W.dirty = !0, h.wake();
              });
            },
            refract: Rn(6, 37, Le) * qu * Rn(0.06, 1, Le),
            magnify: 0.12 * Le,
            dispersion: 0.12 * Le,
            blurCenter: Rn(0.35, 4, qe),
            blurEdge: Rn(2.2, 4, qe),
            frost: qe
          },
          cursorLight: !0,
          pointerLight: !0,
          // What the lens's rim mirrors while it travels (clear): the page around the options.
          reflection: {
            height: it,
            paint: ($t, de) => {
              Vv($t, document.body, { left: mt.left - tt, top: mt.top - ht, width: f.offsetWidth + 2 * tt, height: f.offsetHeight + ht + gt }, de, {
                skip: (Xe) => Xe === u || Xe.hasAttribute("data-glass-skip"),
                onStale: () => {
                  W.dirty = !0, h.wake();
                }
              });
            }
          },
          screenX: mt.left + X.x,
          screenY: mt.top + Y.x
        };
      },
      // The flat highlight hides only once the lens has drawn its first frame.
      drawn: () => {
        !y || "glassMoving" in f.dataset || (f.dataset.glassMoving = "", f.dataset.glassTraveling = "");
      },
      lost: () => {
        clearTimeout(C), clearTimeout(O), p = !1, b = -1, S = T = null, Z();
      }
    }, k = () => {
      const fe = f.querySelector("[data-glass-highlight]"), He = fe == null ? void 0 : fe.parentElement;
      if (!fe || !He) return null;
      const Le = f.getBoundingClientRect(), qe = He.getBoundingClientRect();
      if (qe.width < 2 || qe.height < 2) return null;
      const tt = h.resolveColor(getComputedStyle(fe).backgroundColor);
      B = [tt[0], tt[1], tt[2]];
      const it = h.resolveColor(cc(f.parentElement));
      G = [it[0], it[1], it[2]];
      const ht = h.resolveColor(getComputedStyle(f).backgroundColor);
      H = [Rn(it[0], ht[0], ht[3]), Rn(it[1], ht[1], ht[3]), Rn(it[2], ht[2], ht[3])];
      const gt = getComputedStyle(He);
      y || (P = gt.color);
      let mt = lv(fe, qe.width, qe.height);
      (gt.overflowX !== "visible" || gt.overflowY !== "visible") && (mt = Math.max(mt, lv(He, qe.width, qe.height)));
      const zt = qe.width, qt = qe.height;
      return { x: qe.left - Le.left + zt / 2, y: qe.top - Le.top + qt / 2, w: zt, h: qt, r: mt >= Math.min(zt, qt) / 2 - 0.5 ? null : mt };
    }, we = (fe) => {
      const He = P, Le = g, qe = k();
      if (!(qe && Le && Math.abs(qe.x - Le.x) < 0.5 && Math.abs(qe.y - Le.y) < 0.5 && Math.abs(qe.w - Le.w) < 0.5 && Math.abs(qe.h - Le.h) < 0.5 && qe.r === Le.r)) {
        if (w && (w = R = !1, clearTimeout(O), _ == null || _.cancel(), _ = null), !fe || E || !qe || !Le || !W.visible || m.matches) {
          g = qe, y && !p && Z();
          return;
        }
        P = He, z(), g = qe, h.wake();
      }
    };
    s.current = we, we(!1);
    let ve = 0, _e = 0, Oe = !1;
    const he = (fe) => fe.clientX - f.getBoundingClientRect().left, Ce = () => {
      if (C = 0, !p || y || !g || !W.visible) return;
      const fe = S ?? ve, He = Ge(fe, _e);
      if (!He) return;
      const Le = ue().map((tt) => tt.x);
      se({ x: Be(fe, Math.min(...Le), Math.max(...Le)), y: He.y, w: He.w, h: He.h, r: g.r }), q.x = q.v = 0, I.x = 1, I.v = 0, w = y = !0, S = fe, T = _e;
      const qe = f.querySelector("[data-glass-highlight]");
      _ = (qe == null ? void 0 : qe.animate([{ opacity: getComputedStyle(qe).opacity }, { opacity: 0 }], { duration: 140, easing: "ease-out", fill: "both" })) ?? null, h.wake();
    }, Ze = () => {
      O = 0, !(!w || p) && (R = !0, _ == null || _.reverse(), h.wake());
    }, ce = (fe) => {
      if (fe.pointerId !== b) return;
      const He = he(fe);
      !Oe && Math.abs(He - ve) < 4 || (Oe = !0, S = He, C && (clearTimeout(C), Ce()), h.wake());
    }, _t = (fe) => {
      if (fe.pointerId === b) {
        if (b = -1, removeEventListener("pointermove", ce), removeEventListener("pointerup", _t), removeEventListener("pointercancel", _t), clearTimeout(C), C = 0, p = !1, Oe && S !== null && fe.type === "pointerup") {
          const He = Ge(S, T ?? Y.x);
          He && !He.el.querySelector("[data-glass-highlight]") ? (He.el.dispatchEvent(new MouseEvent("mousedown", { bubbles: !0, cancelable: !0, button: 0 })), He.el.click()) : w = !1;
        }
        w && (fe.type === "pointercancel" ? Ze() : O = window.setTimeout(Ze, t5)), S = T = null, h.wake();
      }
    }, Et = (fe) => {
      if (E = !1, fe.button !== 0 || b !== -1 || m.matches || !g || !W.visible) return;
      const He = fe.target instanceof Element ? fe.target.closest('[role="radio"], [role="tab"]') : null;
      if (!He) return;
      clearTimeout(C), clearTimeout(O), R && Z(), p = !0, b = fe.pointerId, Oe = !1, ve = he(fe), _e = fe.clientY - f.getBoundingClientRect().top, !y && !He.querySelector("[data-glass-highlight]") && !He.matches(':disabled, [aria-disabled="true"], [data-disabled]') ? C = window.setTimeout(Ce, e5) : z(), addEventListener("pointermove", ce), addEventListener("pointerup", _t), addEventListener("pointercancel", _t), h.wake();
    }, At = () => {
      E = !0;
    };
    f.addEventListener("pointerdown", Et), f.addEventListener("keydown", At, { capture: !0 });
    const je = f.style.touchAction;
    f.style.touchAction = "pan-y";
    const et = new IntersectionObserver(([fe]) => {
      W.visible = fe.isIntersecting;
    });
    et.observe(f);
    const dt = new ResizeObserver(() => {
      y || we(!1);
    });
    return dt.observe(f), h.add(W), () => {
      h.remove(W), d.clearRect(0, 0, u.width, u.height), et.disconnect(), dt.disconnect(), f.removeEventListener("pointerdown", Et), f.removeEventListener("keydown", At, { capture: !0 }), removeEventListener("pointermove", ce), removeEventListener("pointerup", _t), removeEventListener("pointercancel", _t), clearTimeout(C), clearTimeout(O), _ == null || _.cancel(), f.style.touchAction = je, s.current = null, delete f.dataset.glassMoving, delete f.dataset.glassTraveling;
    };
  }, [n]), xe.useEffect(() => {
    var u;
    (u = s.current) == null || u.call(s, !0);
  }, [a]), /* @__PURE__ */ re.jsxs(re.Fragment, { children: [
    /* @__PURE__ */ re.jsx(Qv, {}),
    /* @__PURE__ */ re.jsx(
      "canvas",
      {
        ref: l,
        "aria-hidden": !0,
        style: { position: "absolute", zIndex: 30, maxWidth: "none", pointerEvents: "none", width: 0, height: 0 }
      }
    )
  ] });
}
const i5 = {
  sm: "h-7 px-3 text-xs gap-1.5 [&_svg]:size-3.5",
  md: "h-8 px-3.5 text-[13px] gap-1.5 [&_svg]:size-4",
  lg: "h-10 px-4 text-sm gap-2 [&_svg]:size-4"
};
function l5({
  options: a,
  value: n,
  onValueChange: l,
  name: s,
  size: u = "md",
  highlightClassName: f = "bg-white dark:bg-neutral-700",
  className: d = "",
  ...h
}) {
  return /* @__PURE__ */ re.jsxs(
    ZM,
    {
      "aria-label": h["aria-label"],
      value: n,
      onValueChange: (m) => {
        m !== null && l(m);
      },
      name: s,
      "data-glass-host": "",
      className: `relative isolate inline-flex items-center gap-1 rounded-full bg-black/[0.05] p-1 dark:bg-white/[0.08] ${d}`,
      children: [
        /* @__PURE__ */ re.jsx(a5, { value: n }),
        a.map((m) => {
          const g = m.value === n;
          return /* @__PURE__ */ re.jsxs(
            WM,
            {
              value: m.value,
              "aria-label": m["aria-label"],
              className: `relative inline-flex cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap transition-colors duration-200 outline-none [[data-glass-moving]_&]:transition-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] [&_svg]:shrink-0 ${i5[u]} ${g ? "text-neutral-900 dark:text-white [[data-glass-traveling]_&]:text-neutral-500 dark:[[data-glass-traveling]_&]:text-neutral-400" : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"}`,
              children: [
                g && /* @__PURE__ */ re.jsx(
                  "span",
                  {
                    "aria-hidden": !0,
                    "data-glass-highlight": "",
                    className: `absolute inset-0 rounded-full [[data-glass-moving]_&]:opacity-0 ${f}`
                  }
                ),
                m.icon && /* @__PURE__ */ re.jsx("span", { className: "relative z-20 flex", children: m.icon }),
                m.label !== void 0 && m.label !== null && m.label !== "" && /* @__PURE__ */ re.jsx("span", { className: "relative z-20", children: m.label })
              ]
            },
            m.value
          );
        })
      ]
    }
  );
}
const r5 = 24e5, nh = 31.5, Jr = 256, uv = ["#5227FF", "#FF9FFC", "#B497CF"], cv = { capsule: 0, sphere: 1, box: 2, tetrahedron: 3 }, fv = { conic: 0, radial: 1, random: 2 }, s5 = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec4 aParticle;
layout(location = 2) in vec4 aSeed;
uniform vec2 uSize;
uniform float uPixel;
uniform vec2 uCursor;
uniform float uRing;
uniform float uBand;
uniform float uParticle;
uniform float uAmbient;
uniform float uTime;
uniform float uPulse;
uniform float uVariance;
uniform float uDepth;
uniform float uShape;
uniform float uColorMode;
uniform float uStops;
uniform float uHue;
uniform float uReveal;
uniform float uStreak;
uniform float uCharge;
out vec2 vLocal;
out vec2 vBounds;
out float vU;
out float vAlpha;
out float vSoft;

void main() {
  vec2 rel = aParticle.xy - uCursor;
  float dist = length(rel);
  vec2 radial = dist > 1e-3 ? rel / dist : vec2(1.0, 0.0);
  vec2 dir = radial;
  float speed = length(aParticle.zw);
  float streak = clamp(speed / uStreak, 0.0, 2.5);
  if (speed > 1e-3) {
    vec2 heading = aParticle.zw / speed * sign(dot(aParticle.zw, radial) + 1e-4);
    dir = normalize(mix(radial, heading, smoothstep(0.0, 1.0, streak)));
  }
  float ring = exp(-pow((dist - uRing) / uBand, 2.0));
  float z = aSeed.x;
  float depth = 1.0 + z * 0.32 * uDepth;
  float pulse = 1.0 + sin(uTime * uPulse + aSeed.y) * 0.22 * uVariance;
  float grow = uAmbient + (1.0 - uAmbient) * ring;
  float size = uParticle * depth * pulse * (0.85 + 0.3 * aSeed.w) * (1.0 + uCharge * 0.25 * ring);
  vec2 bounds;
  if (uShape < 0.5) {
    float width = size * 0.17 * mix(0.55, 1.0, ring);
    bounds = vec2(max(width, size * 0.5 * grow) * (1.0 + streak * 1.2), width);
  } else if (uShape < 1.5) {
    bounds = vec2(size * 0.22 * mix(0.45, 1.0, grow));
  } else {
    bounds = vec2(size * 0.26 * mix(0.45, 1.0, grow));
  }
  float soft = 1.0 + max(-z, 0.0) * 1.6 * uDepth;
  vec2 local = aCorner * (bounds + soft * 1.5 / uPixel);
  vec2 world = aParticle.xy + dir * local.x + vec2(-dir.y, dir.x) * local.y;
  gl_Position = vec4(world.x / uSize.x * 2.0 - 1.0, 1.0 - world.y / uSize.y * 2.0, 0.0, 1.0);
  vLocal = local * uPixel;
  vBounds = bounds * uPixel;
  vSoft = soft;
  if (uColorMode < 0.5) {
    vU = atan(radial.y, radial.x) / 6.28318530718 + uHue + (aSeed.z - 0.5) * 0.06;
  } else if (uColorMode < 1.5) {
    vU = clamp(dist / (uRing * 2.4), 0.0, 1.0) + (aSeed.z - 0.5) * 0.06;
  } else {
    vU = floor(aSeed.z * uStops) / max(uStops - 1.0, 1.0);
  }
  float fog = 1.0 - max(-z, 0.0) * 0.35 * uDepth;
  vAlpha = mix(uAmbient, 1.0, ring) * fog * uReveal;
}`, o5 = `#version 300 es
precision highp float;
uniform sampler2D uPalette;
uniform float uShape;
uniform float uColorMode;
uniform float uOpacity;
in vec2 vLocal;
in vec2 vBounds;
in float vU;
in float vAlpha;
in float vSoft;
out vec4 fragColor;

void main() {
  vec2 p = vLocal;
  float d;
  if (uShape < 0.5) {
    float r = vBounds.y;
    d = length(vec2(max(abs(p.x) - max(vBounds.x - r, 0.0), 0.0), p.y)) - r;
  } else if (uShape < 1.5) {
    d = length(p) - vBounds.x;
  } else if (uShape < 2.5) {
    float r = vBounds.x * 0.28;
    vec2 q = abs(p) - (vBounds - r);
    d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  } else {
    float r = vBounds.x * 1.15;
    vec2 q = vec2(r * 0.5774 - p.x, abs(p.y));
    d = max(dot(q, vec2(0.5, 0.8660254)) - r * 0.5, -q.x - r * 0.5) * 1.2;
  }
  float alpha = clamp(0.5 - d / vSoft, 0.0, 1.0) * vAlpha * uOpacity;
  if (alpha < 0.002) discard;
  vec3 color = texture(uPalette, vec2(uColorMode < 0.5 ? fract(vU) : vU, uColorMode < 0.5 ? 0.25 : 0.75)).rgb;
  fragColor = vec4(color * alpha, alpha);
}`, pi = (a, n, l) => Math.min(l, Math.max(n, a)), u5 = (a) => {
  const n = String(a || "").trim(), l = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(n);
  if (l) {
    const u = l[1].length === 3 ? l[1].replace(/./g, (f) => f + f) : l[1];
    return [0, 2, 4].map((f) => parseInt(u.slice(f, f + 2), 16) / 255);
  }
  const s = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(n);
  return s ? [s[1], s[2], s[3]].map((u) => pi(parseFloat(u) / 255, 0, 1)) : null;
}, c5 = (a) => a <= 0.04045 ? a / 12.92 : Math.pow((a + 0.055) / 1.055, 2.4), f5 = (a) => a <= 31308e-7 ? a * 12.92 : 1.055 * Math.pow(Math.max(a, 0), 1 / 2.4) - 0.055, dv = (a) => {
  const [n, l, s] = a.map(c5), u = Math.cbrt(0.4122214708 * n + 0.5363325363 * l + 0.0514459929 * s), f = Math.cbrt(0.2119034982 * n + 0.6806995451 * l + 0.1073969566 * s), d = Math.cbrt(0.0883024619 * n + 0.2817188376 * l + 0.6299787005 * s);
  return [
    0.2104542553 * u + 0.793617785 * f - 0.0040720468 * d,
    1.9779984951 * u - 2.428592205 * f + 0.4505937099 * d,
    0.0259040371 * u + 0.7827717662 * f - 0.808675766 * d
  ];
}, d5 = ([a, n, l]) => {
  const s = Math.pow(a + 0.3963377774 * n + 0.2158037573 * l, 3), u = Math.pow(a - 0.1055613458 * n - 0.0638541728 * l, 3), f = Math.pow(a - 0.0894841775 * n - 1.291485548 * l, 3);
  return [
    4.0767416621 * s - 3.3077115913 * u + 0.2309699292 * f,
    -1.2684380046 * s + 2.6097574011 * u - 0.3413193965 * f,
    -0.0041960863 * s - 0.7034186147 * u + 1.707614701 * f
  ].map((d) => pi(f5(d), 0, 1));
}, h5 = (a, n) => {
  const l = [];
  a.forEach((f) => {
    const d = u5(f);
    if (!d) return;
    const h = dv(d), m = Math.atan2(h[2], h[1]) * 180 / Math.PI, g = pi(1 - Math.abs(m - 85) / 40, 0, 1), y = 0.62 + 0.14 * g * g * (3 - 2 * g);
    if (n && h[0] > y) {
      const p = 1 + (h[0] - y) * 1.6;
      l.push([y, h[1] * p, h[2] * p]);
    } else
      l.push(h);
  }), l.length || l.push(dv(n ? [0.1, 0.1, 0.12] : [1, 1, 1]));
  const s = new Uint8Array(Jr * 2 * 4);
  return [[...l, l[0]], l.length > 1 ? l : [l[0], l[0]]].forEach((f, d) => {
    for (let h = 0; h < Jr; h++) {
      const m = h / (Jr - (d === 0 ? 0 : 1)) * (f.length - 1), g = Math.min(Math.floor(m), f.length - 2), y = m - g, p = y * y * (3 - 2 * y), b = f[g], E = f[g + 1], S = Math.hypot(b[1], b[2]) * (1 - p) + Math.hypot(E[1], E[2]) * p, T = b[1] + (E[1] - b[1]) * p, w = b[2] + (E[2] - b[2]) * p, R = Math.hypot(T, w), C = R > 1e-4 ? S / R : 0, O = d5([b[0] + (E[0] - b[0]) * p, T * C, w * C]);
      for (let _ = 0; _ < 3; _++)
        s[(d * Jr + h) * 4 + _] = Math.round(O[_] * 255);
      s[(d * Jr + h) * 4 + 3] = 255;
    }
  }), s;
}, m5 = (a) => () => {
  a |= 0, a = a + 1831565813 | 0;
  let n = Math.imul(a ^ a >>> 15, 1 | a);
  return n = n + Math.imul(n ^ n >>> 7, 61 | n) ^ n, ((n ^ n >>> 14) >>> 0) / 4294967296;
}, hv = (a, n, l) => {
  const s = a.createShader(n);
  return s ? (a.shaderSource(s, l), a.compileShader(s), s) : null;
}, g5 = (a) => {
  const n = hv(a, a.VERTEX_SHADER, s5), l = hv(a, a.FRAGMENT_SHADER, o5), s = n && l ? a.createProgram() : null;
  return !n || !l || !s ? (n && a.deleteShader(n), l && a.deleteShader(l), null) : (a.attachShader(s, n), a.attachShader(s, l), a.linkProgram(s), { program: s, vertex: n, fragment: l });
}, mv = (a, { program: n, vertex: l, fragment: s }) => {
  const u = a.getProgramParameter(n, a.LINK_STATUS);
  if (!u) {
    let h = !0;
    for (const m of [l, s])
      a.getShaderParameter(m, a.COMPILE_STATUS) || (console.error(a.getShaderInfoLog(m)), h = !1);
    h && console.error(a.getProgramInfoLog(n));
  }
  if (a.deleteShader(l), a.deleteShader(s), !u)
    return a.deleteProgram(n), null;
  const f = {}, d = a.getProgramParameter(n, a.ACTIVE_UNIFORMS);
  for (let h = 0; h < d; h++) {
    const m = a.getActiveUniform(n, h);
    m && (f[m.name] = a.getUniformLocation(n, m.name));
  }
  return { program: n, uniforms: f };
}, eb = (a, n, l) => {
  if (n && a.getProgramParameter(l.program, n.COMPLETION_STATUS_KHR) === !1) {
    requestAnimationFrame(() => eb(a, n, l));
    return;
  }
  a.deleteShader(l.vertex), a.deleteShader(l.fragment), a.deleteProgram(l.program);
}, p5 = ({
  count: a = 1500,
  magnetRadius: n = 9,
  ringRadius: l = 7,
  waveSpeed: s = 0.4,
  waveAmplitude: u = 1,
  waveCount: f = 3,
  particleSize: d = 0.9,
  lerpSpeed: h = 0.05,
  color: m,
  colors: g = uv,
  colorMode: y = "conic",
  colorSpeed: p = 0.05,
  autoAnimate: b = !0,
  particleVariance: E = 1,
  rotationSpeed: S = 0,
  depthFactor: T = 1,
  pulseSpeed: w = 3,
  particleShape: R = "capsule",
  fieldStrength: C = 10,
  ambient: O = 0.25,
  interactive: _ = !0,
  clickBurst: B = !0,
  intro: G = !0,
  lightMode: P = !1,
  opacity: H = 1,
  maxDevicePixelRatio: me = 2,
  className: Ee = "",
  style: K
}) => {
  const X = xe.useRef(null), Y = xe.useRef(null), U = xe.useRef(null), [ae, L] = xe.useState(0), I = m ? [m] : Array.isArray(g) && g.length ? g : uv, q = {
    count: pi(Math.round(a), 1, 2e4),
    magnet: Math.max(0, n),
    ring: Math.max(0, l),
    waveSpeed: s,
    waveAmplitude: Math.max(0, u),
    waveCount: Math.max(0, Math.round(f)),
    size: Math.max(0, d),
    follow: pi(h, 1e-3, 1),
    palette: I,
    paletteKey: `${I.join(",")}|${P}`,
    colorMode: fv[y] ?? fv.conic,
    colorSpeed: p,
    autoAnimate: b,
    variance: Math.max(0, E),
    rotation: S,
    depth: Math.max(0, T),
    pulse: w,
    shape: cv[R] ?? cv.capsule,
    tightness: Math.max(0, C),
    ambient: pi(O, 0, 1),
    interactive: _,
    clickBurst: B,
    intro: G,
    light: P,
    opacity: pi(H, 0, 1),
    maxRatio: pi(me, 0.5, 3)
  }, se = xe.useRef(q);
  return se.current = q, xe.useEffect(() => {
    var ue;
    (ue = U.current) == null || ue.call(U);
  }), xe.useEffect(() => {
    const ue = X.current, Ge = Y.current;
    if (!ue || !Ge) return;
    const Z = Ge.getContext("webgl2", {
      alpha: !0,
      premultipliedAlpha: !0,
      antialias: !1,
      depth: !1,
      stencil: !1,
      powerPreference: "high-performance"
    }), Ae = Z ? Z.getExtension("KHR_parallel_shader_compile") : null, z = Z ? g5(Z) : null;
    let W = Z && z && !Ae ? mv(Z, z) : null;
    if (!Z || !z || !Ae && !W) return;
    const k = window.matchMedia("(prefers-reduced-motion: reduce)").matches, we = Z.createVertexArray();
    Z.bindVertexArray(we);
    const ve = Z.createBuffer();
    Z.bindBuffer(Z.ARRAY_BUFFER, ve), Z.bufferData(Z.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), Z.STATIC_DRAW), Z.enableVertexAttribArray(0), Z.vertexAttribPointer(0, 2, Z.FLOAT, !1, 0, 0);
    const _e = Z.createBuffer();
    Z.bindBuffer(Z.ARRAY_BUFFER, _e), Z.enableVertexAttribArray(1), Z.vertexAttribPointer(1, 4, Z.FLOAT, !1, 0, 0), Z.vertexAttribDivisor(1, 1);
    const Oe = Z.createBuffer();
    Z.bindBuffer(Z.ARRAY_BUFFER, Oe), Z.enableVertexAttribArray(2), Z.vertexAttribPointer(2, 4, Z.FLOAT, !1, 0, 0), Z.vertexAttribDivisor(2, 1);
    const he = Z.createTexture();
    Z.bindTexture(Z.TEXTURE_2D, he), Z.texParameteri(Z.TEXTURE_2D, Z.TEXTURE_MIN_FILTER, Z.LINEAR), Z.texParameteri(Z.TEXTURE_2D, Z.TEXTURE_MAG_FILTER, Z.LINEAR), Z.texParameteri(Z.TEXTURE_2D, Z.TEXTURE_WRAP_S, Z.REPEAT), Z.texParameteri(Z.TEXTURE_2D, Z.TEXTURE_WRAP_T, Z.CLAMP_TO_EDGE);
    const Ce = { width: 1, height: 1, ratio: 1 }, Ze = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, ready: !1 }, ce = { x: 0, y: 0, inside: !1, down: !1, moved: -1 / 0 };
    let _t = null, Et = "", At = 0, je = 0, et = 0, dt = se.current.intro && !k && ae === 0 ? 0 : 1 / 0, fe = 0, He = 0, Le = !0, qe = document.visibilityState !== "hidden", tt = !1;
    const it = (oe) => {
      oe.paletteKey !== Et && (Et = oe.paletteKey, Z.bindTexture(Z.TEXTURE_2D, he), Z.texImage2D(
        Z.TEXTURE_2D,
        0,
        Z.RGBA8,
        Jr,
        2,
        0,
        Z.RGBA,
        Z.UNSIGNED_BYTE,
        h5(oe.palette, oe.light)
      ));
    }, ht = (oe, be, Qe, vt) => {
      const Mt = m5(1337), kt = 0.06, De = be * (1 + kt * 2), Kt = Qe * (1 + kt * 2), Xt = Math.max(1, Math.ceil(Math.sqrt(oe * De / Kt))), Wt = Math.max(1, Math.ceil(oe / Xt)), Ct = Array.from({ length: Xt * Wt }, ($e, an) => an);
      for (let $e = Ct.length - 1; $e > 0; $e--) {
        const an = Math.floor(Mt() * ($e + 1));
        [Ct[$e], Ct[an]] = [Ct[an], Ct[$e]];
      }
      const Jt = Array.from({ length: oe }, () => Mt() * 2 - 1).sort(($e, an) => $e - an), yt = {
        total: oe,
        width: be,
        height: Qe,
        homeX: new Float32Array(oe),
        homeY: new Float32Array(oe),
        band: new Float32Array(oe),
        phase: new Float32Array(oe),
        agility: new Float32Array(oe),
        delay: new Float32Array(oe),
        orbit: new Float32Array(oe),
        x: new Float32Array(oe),
        y: new Float32Array(oe),
        vx: new Float32Array(oe),
        vy: new Float32Array(oe),
        particles: new Float32Array(oe * 4),
        seeds: new Float32Array(oe * 4)
      };
      for (let $e = 0; $e < oe; $e++) {
        const an = Ct[$e], vn = -be * kt + (an % Xt + 0.5 + (Mt() - 0.5) * 0.85) / Xt * De, Zn = -Qe * kt + (Math.floor(an / Xt) + 0.5 + (Mt() - 0.5) * 0.85) / Wt * Kt;
        yt.homeX[$e] = vn, yt.homeY[$e] = Zn, yt.band[$e] = Mt() * 2 - 1, yt.phase[$e] = Mt() * Math.PI * 2, yt.agility[$e] = 0.75 + Mt() * 0.5, yt.delay[$e] = Mt(), vt && $e < vt.total ? (yt.x[$e] = vt.x[$e] / vt.width * be, yt.y[$e] = vt.y[$e] / vt.height * Qe, yt.vx[$e] = vt.vx[$e], yt.vy[$e] = vt.vy[$e], yt.orbit[$e] = vt.orbit[$e]) : (yt.x[$e] = vn, yt.y[$e] = dt === 0 ? Zn + Qe * (0.45 + yt.delay[$e] * 0.4) : Zn), yt.seeds[$e * 4] = Jt[$e], yt.seeds[$e * 4 + 1] = yt.phase[$e], yt.seeds[$e * 4 + 2] = Mt(), yt.seeds[$e * 4 + 3] = Mt();
      }
      return Z.bindBuffer(Z.ARRAY_BUFFER, Oe), Z.bufferData(Z.ARRAY_BUFFER, yt.seeds, Z.STATIC_DRAW), Z.bindBuffer(Z.ARRAY_BUFFER, _e), Z.bufferData(Z.ARRAY_BUFFER, yt.particles.byteLength, Z.DYNAMIC_DRAW), yt;
    };
    let gt = !1;
    const mt = () => {
      const oe = se.current, be = ue.getBoundingClientRect(), Qe = Math.max(1, be.width), vt = Math.max(1, be.height), Mt = Math.min(
        window.devicePixelRatio || 1,
        oe.maxRatio,
        Math.sqrt(r5 / (Qe * vt))
      ), kt = Math.max(1, Math.round(Qe * Mt)), De = Math.max(1, Math.round(vt * Mt));
      (Ge.width !== kt || Ge.height !== De) && (Ge.width = kt, Ge.height = De), Ce.width = Qe, Ce.height = vt, Ce.ratio = kt / Qe, Ze.ready || (Ze.x = Ze.tx = Qe / 2, Ze.y = Ze.ty = vt / 2, Ze.ready = !0), (!_t || _t.total !== oe.count || Math.abs(_t.width - Qe) > 0.5 || Math.abs(_t.height - vt) > 0.5) && (_t = ht(oe.count, Qe, vt, _t));
    }, zt = () => {
      gt = !0, Gt();
    }, qt = (oe, be) => {
      if (!_t) return;
      const Qe = Ce.height / nh, vt = oe.ring * Qe * (1 - 0.38 * et), Mt = Math.max(oe.magnet * Qe, 1), kt = 5 / (oe.tightness + 0.1) * Qe, De = oe.waveAmplitude * Qe * 0.5, Kt = 2.2 + oe.follow * 80, Xt = (oe.rotation + et * 3) * (k ? 0.3 : 1), Wt = Ce.width / 2, Ct = Ce.height / 2, Jt = Mt * 0.18, { homeX: yt, homeY: $e, band: an, phase: vn, agility: Zn, delay: ea, orbit: wa, x: st, y: Ne, vx: ct, vy: ut, particles: lt, seeds: Kn, total: Ea } = _t;
      for (let pt = 0; pt < Ea; pt++) {
        const la = 1 - Kn[pt * 4] * 0.12 * oe.depth, ma = Wt + (Ze.x - Wt) * la, On = Ct + (Ze.y - Ct) * la, M = yt[pt], A = $e[pt] + Math.sin(At * 0.7 + vn[pt]) * Qe * 0.12 * oe.waveAmplitude, J = M - ma, ee = A - On, N = Math.sqrt(J * J + ee * ee), te = 1 - pi((N - (Mt - Jt)) / (Jt * 2), 0, 1), le = te * te * (3 - 2 * te);
        let ye = wa[pt] + Xt * le * be;
        ye -= Math.atan2(Math.sin(ye), Math.cos(ye)) * (1 - le) * Math.min(1, be * 2.5), wa[pt] = ye;
        let Me = M, Te = A;
        if (le > 0 || Math.abs(ye) > 1e-4) {
          const Yt = Math.atan2(ee, J) + ye, Se = De * (0.6 * Math.sin(Yt * oe.waveCount - At * oe.waveSpeed * 2) + 0.4 * Math.sin(vn[pt] + At * oe.waveSpeed * 1.3)), fn = N + (vt + Se + an[pt] * kt - N) * le;
          Me = ma + Math.cos(Yt) * fn, Te = On + Math.sin(Yt) * fn;
        }
        const Re = dt < ea[pt] * 0.9 ? 0 : Kt * Zn[pt], ze = 1.64 * Re, Ue = Re * Re, Ke = Math.min(4, Math.max(1, Math.ceil(Re * be * 2))), at = be / Ke;
        for (let Yt = 0; Yt < Ke; Yt++)
          ct[pt] += ((Me - st[pt]) * Ue - ct[pt] * ze) * at, ut[pt] += ((Te - Ne[pt]) * Ue - ut[pt] * ze) * at, st[pt] += ct[pt] * at, Ne[pt] += ut[pt] * at;
        lt[pt * 4] = st[pt], lt[pt * 4 + 1] = Ne[pt], lt[pt * 4 + 2] = ct[pt], lt[pt * 4 + 3] = ut[pt];
      }
    }, mn = (oe, be) => {
      if (!_t) return;
      const Qe = Ce.height / nh, vt = Math.max(oe.magnet, oe.ring) * Qe * 1.8, { x: Mt, y: kt, vx: De, vy: Kt, agility: Xt, total: Wt } = _t;
      for (let Ct = 0; Ct < Wt; Ct++) {
        const Jt = Mt[Ct] - Ze.x, yt = kt[Ct] - Ze.y, $e = Math.sqrt(Jt * Jt + yt * yt) + 1e-3, an = Qe * 110 * be * Math.exp(-Math.pow($e / vt, 2)) * Xt[Ct];
        De[Ct] += Jt / $e * an, Kt[Ct] += yt / $e * an;
      }
    }, Zt = (oe) => {
      if (fe = 0, !W) {
        if (tt || !Ae || Z.isContextLost()) return;
        if (!Z.getProgramParameter(z.program, Ae.COMPLETION_STATUS_KHR)) {
          He = Math.max(He, oe), Le && qe && (fe = requestAnimationFrame(Zt));
          return;
        }
        if (W = mv(Z, z), !W) {
          tt = !0;
          return;
        }
      }
      if (gt && (gt = !1, mt()), tt || !_t) return;
      const be = se.current;
      it(be);
      const Qe = pi((oe - He) / 1e3 || 0, 0, 1 / 30);
      He = Math.max(He, oe);
      const vt = k ? 0.3 : 1;
      At += Qe * vt, je += Qe * be.colorSpeed * vt, dt < 3 && (dt += Qe), et = ce.down ? Math.min(1, et + Qe / 0.9) : Math.max(0, et - Qe * 4);
      const Mt = performance.now() - ce.moved > 2e3 || !ce.inside;
      be.autoAnimate && !k && (Mt || !be.interactive) ? (Ze.tx = Ce.width / 2 + Math.sin(At * 0.5) * (Ce.width / 4), Ze.ty = Ce.height / 2 + Math.cos(At) * (Ce.height / 4)) : be.interactive && ce.inside && (Ze.tx = ce.x, Ze.ty = ce.y), Ze.vx += ((Ze.tx - Ze.x) * 49 - Ze.vx * 14) * Qe, Ze.vy += ((Ze.ty - Ze.y) * 49 - Ze.vy * 14) * Qe, Ze.x += Ze.vx * Qe, Ze.y += Ze.vy * Qe, qt(be, Qe);
      const kt = Ce.height / nh;
      Z.viewport(0, 0, Ge.width, Ge.height), Z.clearColor(0, 0, 0, 0), Z.clear(Z.COLOR_BUFFER_BIT), Z.enable(Z.BLEND), Z.blendFunc(Z.ONE, Z.ONE_MINUS_SRC_ALPHA), Z.useProgram(W.program), Z.bindVertexArray(we), Z.bindBuffer(Z.ARRAY_BUFFER, _e), Z.bufferSubData(Z.ARRAY_BUFFER, 0, _t.particles);
      const De = W.uniforms;
      Z.activeTexture(Z.TEXTURE0), Z.bindTexture(Z.TEXTURE_2D, he), Z.uniform1i(De.uPalette, 0), Z.uniform2f(De.uSize, Ce.width, Ce.height), Z.uniform1f(De.uPixel, Ce.ratio), Z.uniform2f(De.uCursor, Ze.x, Ze.y), Z.uniform1f(De.uRing, be.ring * kt * (1 - 0.38 * et)), Z.uniform1f(De.uBand, Math.max(kt * 6, 1)), Z.uniform1f(De.uParticle, be.size * kt * 0.6), Z.uniform1f(De.uAmbient, be.ambient), Z.uniform1f(De.uTime, At), Z.uniform1f(De.uPulse, be.pulse), Z.uniform1f(De.uVariance, be.variance), Z.uniform1f(De.uDepth, be.depth), Z.uniform1f(De.uShape, be.shape), Z.uniform1f(De.uColorMode, be.colorMode), Z.uniform1f(De.uStops, be.palette.length), Z.uniform1f(De.uHue, je), Z.uniform1f(De.uReveal, dt < 3 ? pi(dt / 0.6, 0, 1) : 1), Z.uniform1f(De.uStreak, kt * 30), Z.uniform1f(De.uCharge, et), Z.uniform1f(De.uOpacity, be.opacity), Z.drawArraysInstanced(Z.TRIANGLE_STRIP, 0, 4, _t.total), Le && qe && (fe = requestAnimationFrame(Zt));
    }, Gt = () => {
      fe || tt || !Le || !qe || (He = performance.now(), fe = requestAnimationFrame(Zt));
    };
    U.current = () => {
      zt(), Gt();
    };
    const gn = (oe) => {
      const be = ue.getBoundingClientRect();
      return {
        x: oe.clientX - be.left,
        y: oe.clientY - be.top,
        inside: oe.clientX >= be.left && oe.clientX <= be.right && oe.clientY >= be.top && oe.clientY <= be.bottom
      };
    }, pn = (oe) => {
      const be = gn(oe);
      ce.inside = be.inside, be.inside && (ce.x = be.x, ce.y = be.y, ce.moved = performance.now());
    }, $t = (oe) => {
      const be = se.current, Qe = gn(oe);
      !Qe.inside || !be.interactive || (ce.x = Qe.x, ce.y = Qe.y, ce.inside = !0, ce.moved = performance.now(), be.clickBurst && !k && (ce.down = !0));
    }, de = (oe) => {
      ce.down && mn(se.current, 0.45 + et), ce.down = !1, oe.pointerType !== "mouse" && (ce.inside = !1);
    }, Xe = () => {
      ce.inside = !1, ce.down = !1;
    };
    window.addEventListener("pointermove", pn, { passive: !0 }), window.addEventListener("pointerdown", $t, { passive: !0 }), window.addEventListener("pointerup", de, { passive: !0 }), window.addEventListener("pointercancel", de, { passive: !0 }), document.documentElement.addEventListener("pointerleave", Xe);
    const Ye = (oe) => {
      oe.preventDefault(), tt = !0, cancelAnimationFrame(fe), fe = 0;
    }, St = () => L((oe) => oe + 1);
    Ge.addEventListener("webglcontextlost", Ye), Ge.addEventListener("webglcontextrestored", St);
    const Ot = new ResizeObserver(() => {
      zt(), Gt();
    });
    Ot.observe(ue);
    const nt = new IntersectionObserver((oe) => {
      Le = oe.some((be) => be.isIntersecting), Gt();
    });
    nt.observe(ue);
    const Ve = () => {
      qe = document.visibilityState !== "hidden", Gt();
    };
    return document.addEventListener("visibilitychange", Ve), zt(), Gt(), () => {
      var oe;
      cancelAnimationFrame(fe), U.current = null, Ot.disconnect(), nt.disconnect(), window.removeEventListener("pointermove", pn), window.removeEventListener("pointerdown", $t), window.removeEventListener("pointerup", de), window.removeEventListener("pointercancel", de), document.documentElement.removeEventListener("pointerleave", Xe), document.removeEventListener("visibilitychange", Ve), Ge.removeEventListener("webglcontextlost", Ye), Ge.removeEventListener("webglcontextrestored", St), Z.isContextLost() || (Z.deleteBuffer(ve), Z.deleteBuffer(_e), Z.deleteBuffer(Oe), Z.deleteTexture(he), Z.deleteVertexArray(we), Ge.isConnected ? tt || eb(Z, Ae, z) : (oe = Z.getExtension("WEBGL_lose_context")) == null || oe.loseContext());
    };
  }, [ae]), /* @__PURE__ */ re.jsx("div", { ref: X, className: `antigravity${Ee ? ` ${Ee}` : ""}`, style: K, children: /* @__PURE__ */ re.jsx("canvas", { ref: Y, className: "antigravity__canvas", "aria-hidden": "true" }) });
};
function ao(a) {
  let n = a[0], l = a[1], s = a[2];
  return Math.sqrt(n * n + l * l + s * s);
}
function Ch(a, n) {
  return a[0] = n[0], a[1] = n[1], a[2] = n[2], a;
}
function v5(a, n, l, s) {
  return a[0] = n, a[1] = l, a[2] = s, a;
}
function gv(a, n, l) {
  return a[0] = n[0] + l[0], a[1] = n[1] + l[1], a[2] = n[2] + l[2], a;
}
function pv(a, n, l) {
  return a[0] = n[0] - l[0], a[1] = n[1] - l[1], a[2] = n[2] - l[2], a;
}
function y5(a, n, l) {
  return a[0] = n[0] * l[0], a[1] = n[1] * l[1], a[2] = n[2] * l[2], a;
}
function b5(a, n, l) {
  return a[0] = n[0] / l[0], a[1] = n[1] / l[1], a[2] = n[2] / l[2], a;
}
function ah(a, n, l) {
  return a[0] = n[0] * l, a[1] = n[1] * l, a[2] = n[2] * l, a;
}
function x5(a, n) {
  let l = n[0] - a[0], s = n[1] - a[1], u = n[2] - a[2];
  return Math.sqrt(l * l + s * s + u * u);
}
function w5(a, n) {
  let l = n[0] - a[0], s = n[1] - a[1], u = n[2] - a[2];
  return l * l + s * s + u * u;
}
function vv(a) {
  let n = a[0], l = a[1], s = a[2];
  return n * n + l * l + s * s;
}
function E5(a, n) {
  return a[0] = -n[0], a[1] = -n[1], a[2] = -n[2], a;
}
function S5(a, n) {
  return a[0] = 1 / n[0], a[1] = 1 / n[1], a[2] = 1 / n[2], a;
}
function _h(a, n) {
  let l = n[0], s = n[1], u = n[2], f = l * l + s * s + u * u;
  return f > 0 && (f = 1 / Math.sqrt(f)), a[0] = n[0] * f, a[1] = n[1] * f, a[2] = n[2] * f, a;
}
function tb(a, n) {
  return a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
}
function yv(a, n, l) {
  let s = n[0], u = n[1], f = n[2], d = l[0], h = l[1], m = l[2];
  return a[0] = u * m - f * h, a[1] = f * d - s * m, a[2] = s * h - u * d, a;
}
function M5(a, n, l, s) {
  let u = n[0], f = n[1], d = n[2];
  return a[0] = u + s * (l[0] - u), a[1] = f + s * (l[1] - f), a[2] = d + s * (l[2] - d), a;
}
function T5(a, n, l, s, u) {
  const f = Math.exp(-s * u);
  let d = n[0], h = n[1], m = n[2];
  return a[0] = l[0] + (d - l[0]) * f, a[1] = l[1] + (h - l[1]) * f, a[2] = l[2] + (m - l[2]) * f, a;
}
function A5(a, n, l) {
  let s = n[0], u = n[1], f = n[2], d = l[3] * s + l[7] * u + l[11] * f + l[15];
  return d = d || 1, a[0] = (l[0] * s + l[4] * u + l[8] * f + l[12]) / d, a[1] = (l[1] * s + l[5] * u + l[9] * f + l[13]) / d, a[2] = (l[2] * s + l[6] * u + l[10] * f + l[14]) / d, a;
}
function R5(a, n, l) {
  let s = n[0], u = n[1], f = n[2], d = l[3] * s + l[7] * u + l[11] * f + l[15];
  return d = d || 1, a[0] = (l[0] * s + l[4] * u + l[8] * f) / d, a[1] = (l[1] * s + l[5] * u + l[9] * f) / d, a[2] = (l[2] * s + l[6] * u + l[10] * f) / d, a;
}
function C5(a, n, l) {
  let s = n[0], u = n[1], f = n[2];
  return a[0] = s * l[0] + u * l[3] + f * l[6], a[1] = s * l[1] + u * l[4] + f * l[7], a[2] = s * l[2] + u * l[5] + f * l[8], a;
}
function _5(a, n, l) {
  let s = n[0], u = n[1], f = n[2], d = l[0], h = l[1], m = l[2], g = l[3], y = h * f - m * u, p = m * s - d * f, b = d * u - h * s, E = h * b - m * p, S = m * y - d * b, T = d * p - h * y, w = g * 2;
  return y *= w, p *= w, b *= w, E *= 2, S *= 2, T *= 2, a[0] = s + y + E, a[1] = u + p + S, a[2] = f + b + T, a;
}
const z5 = /* @__PURE__ */ (function() {
  const a = [0, 0, 0], n = [0, 0, 0];
  return function(l, s) {
    Ch(a, l), Ch(n, s), _h(a, a), _h(n, n);
    let u = tb(a, n);
    return u > 1 ? 0 : u < -1 ? Math.PI : Math.acos(u);
  };
})();
function O5(a, n) {
  return a[0] === n[0] && a[1] === n[1] && a[2] === n[2];
}
class vi extends Array {
  constructor(n = 0, l = n, s = n) {
    return super(n, l, s), this;
  }
  get x() {
    return this[0];
  }
  get y() {
    return this[1];
  }
  get z() {
    return this[2];
  }
  set x(n) {
    this[0] = n;
  }
  set y(n) {
    this[1] = n;
  }
  set z(n) {
    this[2] = n;
  }
  set(n, l = n, s = n) {
    return n.length ? this.copy(n) : (v5(this, n, l, s), this);
  }
  copy(n) {
    return Ch(this, n), this;
  }
  add(n, l) {
    return l ? gv(this, n, l) : gv(this, this, n), this;
  }
  sub(n, l) {
    return l ? pv(this, n, l) : pv(this, this, n), this;
  }
  multiply(n) {
    return n.length ? y5(this, this, n) : ah(this, this, n), this;
  }
  divide(n) {
    return n.length ? b5(this, this, n) : ah(this, this, 1 / n), this;
  }
  inverse(n = this) {
    return S5(this, n), this;
  }
  // Can't use 'length' as Array.prototype uses it
  len() {
    return ao(this);
  }
  distance(n) {
    return n ? x5(this, n) : ao(this);
  }
  squaredLen() {
    return vv(this);
  }
  squaredDistance(n) {
    return n ? w5(this, n) : vv(this);
  }
  negate(n = this) {
    return E5(this, n), this;
  }
  cross(n, l) {
    return l ? yv(this, n, l) : yv(this, this, n), this;
  }
  scale(n) {
    return ah(this, this, n), this;
  }
  normalize() {
    return _h(this, this), this;
  }
  dot(n) {
    return tb(this, n);
  }
  equals(n) {
    return O5(this, n);
  }
  applyMatrix3(n) {
    return C5(this, this, n), this;
  }
  applyMatrix4(n) {
    return A5(this, this, n), this;
  }
  scaleRotateMatrix4(n) {
    return R5(this, this, n), this;
  }
  applyQuaternion(n) {
    return _5(this, this, n), this;
  }
  angle(n) {
    return z5(this, n);
  }
  lerp(n, l) {
    return M5(this, this, n, l), this;
  }
  smoothLerp(n, l, s) {
    return T5(this, this, n, l, s), this;
  }
  clone() {
    return new vi(this[0], this[1], this[2]);
  }
  fromArray(n, l = 0) {
    return this[0] = n[l], this[1] = n[l + 1], this[2] = n[l + 2], this;
  }
  toArray(n = [], l = 0) {
    return n[l] = this[0], n[l + 1] = this[1], n[l + 2] = this[2], n;
  }
  transformDirection(n) {
    const l = this[0], s = this[1], u = this[2];
    return this[0] = n[0] * l + n[4] * s + n[8] * u, this[1] = n[1] * l + n[5] * s + n[9] * u, this[2] = n[2] * l + n[6] * s + n[10] * u, this.normalize();
  }
}
const bv = /* @__PURE__ */ new vi();
let D5 = 1, N5 = 1, xv = !1;
class nb {
  constructor(n, l = {}) {
    n.canvas || console.error("gl not passed as first argument to Geometry"), this.gl = n, this.attributes = l, this.id = D5++, this.VAOs = {}, this.drawRange = { start: 0, count: 0 }, this.instancedCount = 0, this.gl.renderer.bindVertexArray(null), this.gl.renderer.currentGeometry = null, this.glState = this.gl.renderer.state;
    for (let s in l)
      this.addAttribute(s, l[s]);
  }
  addAttribute(n, l) {
    if (this.attributes[n] = l, l.id = N5++, l.size = l.size || 1, l.type = l.type || (l.data.constructor === Float32Array ? this.gl.FLOAT : l.data.constructor === Uint16Array ? this.gl.UNSIGNED_SHORT : this.gl.UNSIGNED_INT), l.target = n === "index" ? this.gl.ELEMENT_ARRAY_BUFFER : this.gl.ARRAY_BUFFER, l.normalized = l.normalized || !1, l.stride = l.stride || 0, l.offset = l.offset || 0, l.count = l.count || (l.stride ? l.data.byteLength / l.stride : l.data.length / l.size), l.divisor = l.instanced || 0, l.needsUpdate = !1, l.usage = l.usage || this.gl.STATIC_DRAW, l.buffer || this.updateAttribute(l), l.divisor) {
      if (this.isInstanced = !0, this.instancedCount && this.instancedCount !== l.count * l.divisor)
        return console.warn("geometry has multiple instanced buffers of different length"), this.instancedCount = Math.min(this.instancedCount, l.count * l.divisor);
      this.instancedCount = l.count * l.divisor;
    } else n === "index" ? this.drawRange.count = l.count : this.attributes.index || (this.drawRange.count = Math.max(this.drawRange.count, l.count));
  }
  updateAttribute(n) {
    const l = !n.buffer;
    l && (n.buffer = this.gl.createBuffer()), this.glState.boundBuffer !== n.buffer && (this.gl.bindBuffer(n.target, n.buffer), this.glState.boundBuffer = n.buffer), l ? this.gl.bufferData(n.target, n.data, n.usage) : this.gl.bufferSubData(n.target, 0, n.data), n.needsUpdate = !1;
  }
  setIndex(n) {
    this.addAttribute("index", n);
  }
  setDrawRange(n, l) {
    this.drawRange.start = n, this.drawRange.count = l;
  }
  setInstancedCount(n) {
    this.instancedCount = n;
  }
  createVAO(n) {
    this.VAOs[n.attributeOrder] = this.gl.renderer.createVertexArray(), this.gl.renderer.bindVertexArray(this.VAOs[n.attributeOrder]), this.bindAttributes(n);
  }
  bindAttributes(n) {
    n.attributeLocations.forEach((l, { name: s, type: u }) => {
      if (!this.attributes[s]) {
        console.warn(`active attribute ${s} not being supplied`);
        return;
      }
      const f = this.attributes[s];
      this.gl.bindBuffer(f.target, f.buffer), this.glState.boundBuffer = f.buffer;
      let d = 1;
      u === 35674 && (d = 2), u === 35675 && (d = 3), u === 35676 && (d = 4);
      const h = f.size / d, m = d === 1 ? 0 : d * d * 4, g = d === 1 ? 0 : d * 4;
      for (let y = 0; y < d; y++)
        this.gl.vertexAttribPointer(l + y, h, f.type, f.normalized, f.stride + m, f.offset + y * g), this.gl.enableVertexAttribArray(l + y), this.gl.renderer.vertexAttribDivisor(l + y, f.divisor);
    }), this.attributes.index && this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, this.attributes.index.buffer);
  }
  draw({ program: n, mode: l = this.gl.TRIANGLES }) {
    var u;
    this.gl.renderer.currentGeometry !== `${this.id}_${n.attributeOrder}` && (this.VAOs[n.attributeOrder] || this.createVAO(n), this.gl.renderer.bindVertexArray(this.VAOs[n.attributeOrder]), this.gl.renderer.currentGeometry = `${this.id}_${n.attributeOrder}`), n.attributeLocations.forEach((f, { name: d }) => {
      const h = this.attributes[d];
      h.needsUpdate && this.updateAttribute(h);
    });
    let s = 2;
    ((u = this.attributes.index) == null ? void 0 : u.type) === this.gl.UNSIGNED_INT && (s = 4), this.isInstanced ? this.attributes.index ? this.gl.renderer.drawElementsInstanced(
      l,
      this.drawRange.count,
      this.attributes.index.type,
      this.attributes.index.offset + this.drawRange.start * s,
      this.instancedCount
    ) : this.gl.renderer.drawArraysInstanced(l, this.drawRange.start, this.drawRange.count, this.instancedCount) : this.attributes.index ? this.gl.drawElements(
      l,
      this.drawRange.count,
      this.attributes.index.type,
      this.attributes.index.offset + this.drawRange.start * s
    ) : this.gl.drawArrays(l, this.drawRange.start, this.drawRange.count);
  }
  getPosition() {
    const n = this.attributes.position;
    if (n.data) return n;
    if (!xv)
      return console.warn("No position buffer data found to compute bounds"), xv = !0;
  }
  computeBoundingBox(n) {
    n || (n = this.getPosition());
    const l = n.data, s = n.size;
    this.bounds || (this.bounds = {
      min: new vi(),
      max: new vi(),
      center: new vi(),
      scale: new vi(),
      radius: 1 / 0
    });
    const u = this.bounds.min, f = this.bounds.max, d = this.bounds.center, h = this.bounds.scale;
    u.set(1 / 0), f.set(-1 / 0);
    for (let m = 0, g = l.length; m < g; m += s) {
      const y = l[m], p = l[m + 1], b = l[m + 2];
      u.x = Math.min(y, u.x), u.y = Math.min(p, u.y), u.z = Math.min(b, u.z), f.x = Math.max(y, f.x), f.y = Math.max(p, f.y), f.z = Math.max(b, f.z);
    }
    h.sub(f, u), d.add(u, f).divide(2);
  }
  computeBoundingSphere(n) {
    n || (n = this.getPosition());
    const l = n.data, s = n.size;
    this.bounds || this.computeBoundingBox(n);
    let u = 0;
    for (let f = 0, d = l.length; f < d; f += s)
      bv.fromArray(l, f), u = Math.max(u, this.bounds.center.squaredDistance(bv));
    this.bounds.radius = Math.sqrt(u);
  }
  remove() {
    for (let n in this.VAOs)
      this.gl.renderer.deleteVertexArray(this.VAOs[n]), delete this.VAOs[n];
    for (let n in this.attributes)
      this.gl.deleteBuffer(this.attributes[n].buffer), delete this.attributes[n];
  }
}
let B5 = 1;
const wv = {};
class Gu {
  constructor(n, {
    vertex: l,
    fragment: s,
    uniforms: u = {},
    transparent: f = !1,
    cullFace: d = n.BACK,
    frontFace: h = n.CCW,
    depthTest: m = !0,
    depthWrite: g = !0,
    depthFunc: y = n.LEQUAL
  } = {}) {
    n.canvas || console.error("gl not passed as first argument to Program"), this.gl = n, this.uniforms = u, this.id = B5++, l || console.warn("vertex shader not supplied"), s || console.warn("fragment shader not supplied"), this.transparent = f, this.cullFace = d, this.frontFace = h, this.depthTest = m, this.depthWrite = g, this.depthFunc = y, this.blendFunc = {}, this.blendEquation = {}, this.stencilFunc = {}, this.stencilOp = {}, this.transparent && !this.blendFunc.src && (this.gl.renderer.premultipliedAlpha ? this.setBlendFunc(this.gl.ONE, this.gl.ONE_MINUS_SRC_ALPHA) : this.setBlendFunc(this.gl.SRC_ALPHA, this.gl.ONE_MINUS_SRC_ALPHA)), this.vertexShader = n.createShader(n.VERTEX_SHADER), this.fragmentShader = n.createShader(n.FRAGMENT_SHADER), this.program = n.createProgram(), n.attachShader(this.program, this.vertexShader), n.attachShader(this.program, this.fragmentShader), this.setShaders({ vertex: l, fragment: s });
  }
  setShaders({ vertex: n, fragment: l }) {
    if (n && (this.gl.shaderSource(this.vertexShader, n), this.gl.compileShader(this.vertexShader), this.gl.getShaderInfoLog(this.vertexShader) !== "" && console.warn(`${this.gl.getShaderInfoLog(this.vertexShader)}
Vertex Shader
${Ev(n)}`)), l && (this.gl.shaderSource(this.fragmentShader, l), this.gl.compileShader(this.fragmentShader), this.gl.getShaderInfoLog(this.fragmentShader) !== "" && console.warn(`${this.gl.getShaderInfoLog(this.fragmentShader)}
Fragment Shader
${Ev(l)}`)), this.gl.linkProgram(this.program), !this.gl.getProgramParameter(this.program, this.gl.LINK_STATUS))
      return console.warn(this.gl.getProgramInfoLog(this.program));
    this.uniformLocations = /* @__PURE__ */ new Map();
    let s = this.gl.getProgramParameter(this.program, this.gl.ACTIVE_UNIFORMS);
    for (let d = 0; d < s; d++) {
      let h = this.gl.getActiveUniform(this.program, d);
      this.uniformLocations.set(h, this.gl.getUniformLocation(this.program, h.name));
      const m = h.name.match(/(\w+)/g);
      h.uniformName = m[0], h.nameComponents = m.slice(1);
    }
    this.attributeLocations = /* @__PURE__ */ new Map();
    const u = [], f = this.gl.getProgramParameter(this.program, this.gl.ACTIVE_ATTRIBUTES);
    for (let d = 0; d < f; d++) {
      const h = this.gl.getActiveAttrib(this.program, d), m = this.gl.getAttribLocation(this.program, h.name);
      m !== -1 && (u[m] = h.name, this.attributeLocations.set(h, m));
    }
    this.attributeOrder = u.join("");
  }
  setBlendFunc(n, l, s, u) {
    this.blendFunc.src = n, this.blendFunc.dst = l, this.blendFunc.srcAlpha = s, this.blendFunc.dstAlpha = u, n && (this.transparent = !0);
  }
  setBlendEquation(n, l) {
    this.blendEquation.modeRGB = n, this.blendEquation.modeAlpha = l;
  }
  setStencilFunc(n, l, s) {
    this.stencilRef = l, this.stencilFunc.func = n, this.stencilFunc.ref = l, this.stencilFunc.mask = s;
  }
  setStencilOp(n, l, s) {
    this.stencilOp.stencilFail = n, this.stencilOp.depthFail = l, this.stencilOp.depthPass = s;
  }
  applyState() {
    this.depthTest ? this.gl.renderer.enable(this.gl.DEPTH_TEST) : this.gl.renderer.disable(this.gl.DEPTH_TEST), this.cullFace ? this.gl.renderer.enable(this.gl.CULL_FACE) : this.gl.renderer.disable(this.gl.CULL_FACE), this.blendFunc.src ? this.gl.renderer.enable(this.gl.BLEND) : this.gl.renderer.disable(this.gl.BLEND), this.cullFace && this.gl.renderer.setCullFace(this.cullFace), this.gl.renderer.setFrontFace(this.frontFace), this.gl.renderer.setDepthMask(this.depthWrite), this.gl.renderer.setDepthFunc(this.depthFunc), this.blendFunc.src && this.gl.renderer.setBlendFunc(this.blendFunc.src, this.blendFunc.dst, this.blendFunc.srcAlpha, this.blendFunc.dstAlpha), this.gl.renderer.setBlendEquation(this.blendEquation.modeRGB, this.blendEquation.modeAlpha), this.stencilFunc.func || this.stencilOp.stencilFail ? this.gl.renderer.enable(this.gl.STENCIL_TEST) : this.gl.renderer.disable(this.gl.STENCIL_TEST), this.gl.renderer.setStencilFunc(this.stencilFunc.func, this.stencilFunc.ref, this.stencilFunc.mask), this.gl.renderer.setStencilOp(this.stencilOp.stencilFail, this.stencilOp.depthFail, this.stencilOp.depthPass);
  }
  use({ flipFaces: n = !1 } = {}) {
    let l = -1;
    this.gl.renderer.state.currentProgram === this.id || (this.gl.useProgram(this.program), this.gl.renderer.state.currentProgram = this.id), this.uniformLocations.forEach((u, f) => {
      let d = this.uniforms[f.uniformName];
      for (const h of f.nameComponents) {
        if (!d) break;
        if (h in d)
          d = d[h];
        else {
          if (Array.isArray(d.value))
            break;
          d = void 0;
          break;
        }
      }
      if (!d)
        return Sv(`Active uniform ${f.name} has not been supplied`);
      if (d && d.value === void 0)
        return Sv(`${f.name} uniform is missing a value parameter`);
      if (d.value.texture)
        return l = l + 1, d.value.update(l), ih(this.gl, f.type, u, l);
      if (d.value.length && d.value[0].texture) {
        const h = [];
        return d.value.forEach((m) => {
          l = l + 1, m.update(l), h.push(l);
        }), ih(this.gl, f.type, u, h);
      }
      ih(this.gl, f.type, u, d.value);
    }), this.applyState(), n && this.gl.renderer.setFrontFace(this.frontFace === this.gl.CCW ? this.gl.CW : this.gl.CCW);
  }
  remove() {
    this.gl.deleteProgram(this.program);
  }
}
function ih(a, n, l, s) {
  s = s.length ? k5(s) : s;
  const u = a.renderer.state.uniformLocations.get(l);
  if (s.length)
    if (u === void 0 || u.length !== s.length)
      a.renderer.state.uniformLocations.set(l, s.slice(0));
    else {
      if (L5(u, s)) return;
      u.set ? u.set(s) : U5(u, s), a.renderer.state.uniformLocations.set(l, u);
    }
  else {
    if (u === s) return;
    a.renderer.state.uniformLocations.set(l, s);
  }
  switch (n) {
    case 5126:
      return s.length ? a.uniform1fv(l, s) : a.uniform1f(l, s);
    // FLOAT
    case 35664:
      return a.uniform2fv(l, s);
    // FLOAT_VEC2
    case 35665:
      return a.uniform3fv(l, s);
    // FLOAT_VEC3
    case 35666:
      return a.uniform4fv(l, s);
    // FLOAT_VEC4
    case 35670:
    // BOOL
    case 5124:
    // INT
    case 35678:
    // SAMPLER_2D
    case 36306:
    // U_SAMPLER_2D
    case 35680:
    // SAMPLER_CUBE
    case 36289:
      return s.length ? a.uniform1iv(l, s) : a.uniform1i(l, s);
    // SAMPLER_CUBE
    case 35671:
    // BOOL_VEC2
    case 35667:
      return a.uniform2iv(l, s);
    // INT_VEC2
    case 35672:
    // BOOL_VEC3
    case 35668:
      return a.uniform3iv(l, s);
    // INT_VEC3
    case 35673:
    // BOOL_VEC4
    case 35669:
      return a.uniform4iv(l, s);
    // INT_VEC4
    case 35674:
      return a.uniformMatrix2fv(l, !1, s);
    // FLOAT_MAT2
    case 35675:
      return a.uniformMatrix3fv(l, !1, s);
    // FLOAT_MAT3
    case 35676:
      return a.uniformMatrix4fv(l, !1, s);
  }
}
function Ev(a) {
  let n = a.split(`
`);
  for (let l = 0; l < n.length; l++)
    n[l] = l + 1 + ": " + n[l];
  return n.join(`
`);
}
function k5(a) {
  const n = a.length, l = a[0].length;
  if (l === void 0) return a;
  const s = n * l;
  let u = wv[s];
  u || (wv[s] = u = new Float32Array(s));
  for (let f = 0; f < n; f++) u.set(a[f], f * l);
  return u;
}
function L5(a, n) {
  if (a.length !== n.length) return !1;
  for (let l = 0, s = a.length; l < s; l++)
    if (a[l] !== n[l]) return !1;
  return !0;
}
function U5(a, n) {
  for (let l = 0, s = a.length; l < s; l++)
    a[l] = n[l];
}
let lh = 0;
function Sv(a) {
  lh > 100 || (console.warn(a), lh++, lh > 100 && console.warn("More than 100 program warnings - stopping logs."));
}
const rh = /* @__PURE__ */ new vi();
let F5 = 1;
class H5 {
  constructor({
    canvas: n = document.createElement("canvas"),
    width: l = 300,
    height: s = 150,
    dpr: u = 1,
    alpha: f = !1,
    depth: d = !0,
    stencil: h = !1,
    antialias: m = !1,
    premultipliedAlpha: g = !1,
    preserveDrawingBuffer: y = !1,
    powerPreference: p = "default",
    autoClear: b = !0,
    webgl: E = 2
  } = {}) {
    const S = { alpha: f, depth: d, stencil: h, antialias: m, premultipliedAlpha: g, preserveDrawingBuffer: y, powerPreference: p };
    this.dpr = u, this.alpha = f, this.color = !0, this.depth = d, this.stencil = h, this.premultipliedAlpha = g, this.autoClear = b, this.id = F5++, E === 2 && (this.gl = n.getContext("webgl2", S)), this.isWebgl2 = !!this.gl, this.gl || (this.gl = n.getContext("webgl", S)), this.gl || console.error("unable to create webgl context"), this.gl.renderer = this, this.setSize(l, s), this.state = {}, this.state.blendFunc = { src: this.gl.ONE, dst: this.gl.ZERO }, this.state.blendEquation = { modeRGB: this.gl.FUNC_ADD }, this.state.cullFace = !1, this.state.frontFace = this.gl.CCW, this.state.depthMask = !0, this.state.depthFunc = this.gl.LEQUAL, this.state.premultiplyAlpha = !1, this.state.flipY = !1, this.state.unpackAlignment = 4, this.state.framebuffer = null, this.state.viewport = { x: 0, y: 0, width: null, height: null }, this.state.textureUnits = [], this.state.activeTextureUnit = 0, this.state.boundBuffer = null, this.state.uniformLocations = /* @__PURE__ */ new Map(), this.state.currentProgram = null, this.extensions = {}, this.isWebgl2 ? (this.getExtension("EXT_color_buffer_float"), this.getExtension("OES_texture_float_linear")) : (this.getExtension("OES_texture_float"), this.getExtension("OES_texture_float_linear"), this.getExtension("OES_texture_half_float"), this.getExtension("OES_texture_half_float_linear"), this.getExtension("OES_element_index_uint"), this.getExtension("OES_standard_derivatives"), this.getExtension("EXT_sRGB"), this.getExtension("WEBGL_depth_texture"), this.getExtension("WEBGL_draw_buffers")), this.getExtension("WEBGL_compressed_texture_astc"), this.getExtension("EXT_texture_compression_bptc"), this.getExtension("WEBGL_compressed_texture_s3tc"), this.getExtension("WEBGL_compressed_texture_etc1"), this.getExtension("WEBGL_compressed_texture_pvrtc"), this.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc"), this.vertexAttribDivisor = this.getExtension("ANGLE_instanced_arrays", "vertexAttribDivisor", "vertexAttribDivisorANGLE"), this.drawArraysInstanced = this.getExtension("ANGLE_instanced_arrays", "drawArraysInstanced", "drawArraysInstancedANGLE"), this.drawElementsInstanced = this.getExtension("ANGLE_instanced_arrays", "drawElementsInstanced", "drawElementsInstancedANGLE"), this.createVertexArray = this.getExtension("OES_vertex_array_object", "createVertexArray", "createVertexArrayOES"), this.bindVertexArray = this.getExtension("OES_vertex_array_object", "bindVertexArray", "bindVertexArrayOES"), this.deleteVertexArray = this.getExtension("OES_vertex_array_object", "deleteVertexArray", "deleteVertexArrayOES"), this.drawBuffers = this.getExtension("WEBGL_draw_buffers", "drawBuffers", "drawBuffersWEBGL"), this.parameters = {}, this.parameters.maxTextureUnits = this.gl.getParameter(this.gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS), this.parameters.maxAnisotropy = this.getExtension("EXT_texture_filter_anisotropic") ? this.gl.getParameter(this.getExtension("EXT_texture_filter_anisotropic").MAX_TEXTURE_MAX_ANISOTROPY_EXT) : 0;
  }
  setSize(n, l) {
    this.width = n, this.height = l, this.gl.canvas.width = n * this.dpr, this.gl.canvas.height = l * this.dpr, this.gl.canvas.style && Object.assign(this.gl.canvas.style, {
      width: n + "px",
      height: l + "px"
    });
  }
  setViewport(n, l, s = 0, u = 0) {
    this.state.viewport.width === n && this.state.viewport.height === l || (this.state.viewport.width = n, this.state.viewport.height = l, this.state.viewport.x = s, this.state.viewport.y = u, this.gl.viewport(s, u, n, l));
  }
  setScissor(n, l, s = 0, u = 0) {
    this.gl.scissor(s, u, n, l);
  }
  enable(n) {
    this.state[n] !== !0 && (this.gl.enable(n), this.state[n] = !0);
  }
  disable(n) {
    this.state[n] !== !1 && (this.gl.disable(n), this.state[n] = !1);
  }
  setBlendFunc(n, l, s, u) {
    this.state.blendFunc.src === n && this.state.blendFunc.dst === l && this.state.blendFunc.srcAlpha === s && this.state.blendFunc.dstAlpha === u || (this.state.blendFunc.src = n, this.state.blendFunc.dst = l, this.state.blendFunc.srcAlpha = s, this.state.blendFunc.dstAlpha = u, s !== void 0 ? this.gl.blendFuncSeparate(n, l, s, u) : this.gl.blendFunc(n, l));
  }
  setBlendEquation(n, l) {
    n = n || this.gl.FUNC_ADD, !(this.state.blendEquation.modeRGB === n && this.state.blendEquation.modeAlpha === l) && (this.state.blendEquation.modeRGB = n, this.state.blendEquation.modeAlpha = l, l !== void 0 ? this.gl.blendEquationSeparate(n, l) : this.gl.blendEquation(n));
  }
  setCullFace(n) {
    this.state.cullFace !== n && (this.state.cullFace = n, this.gl.cullFace(n));
  }
  setFrontFace(n) {
    this.state.frontFace !== n && (this.state.frontFace = n, this.gl.frontFace(n));
  }
  setDepthMask(n) {
    this.state.depthMask !== n && (this.state.depthMask = n, this.gl.depthMask(n));
  }
  setDepthFunc(n) {
    this.state.depthFunc !== n && (this.state.depthFunc = n, this.gl.depthFunc(n));
  }
  setStencilMask(n) {
    this.state.stencilMask !== n && (this.state.stencilMask = n, this.gl.stencilMask(n));
  }
  setStencilFunc(n, l, s) {
    this.state.stencilFunc === n && this.state.stencilRef === l && this.state.stencilFuncMask === s || (this.state.stencilFunc = n || this.gl.ALWAYS, this.state.stencilRef = l || 0, this.state.stencilFuncMask = s || 0, this.gl.stencilFunc(n || this.gl.ALWAYS, l || 0, s || 0));
  }
  setStencilOp(n, l, s) {
    this.state.stencilFail === n && this.state.stencilDepthFail === l && this.state.stencilDepthPass === s || (this.state.stencilFail = n, this.state.stencilDepthFail = l, this.state.stencilDepthPass = s, this.gl.stencilOp(n, l, s));
  }
  activeTexture(n) {
    this.state.activeTextureUnit !== n && (this.state.activeTextureUnit = n, this.gl.activeTexture(this.gl.TEXTURE0 + n));
  }
  bindFramebuffer({ target: n = this.gl.FRAMEBUFFER, buffer: l = null } = {}) {
    this.state.framebuffer !== l && (this.state.framebuffer = l, this.gl.bindFramebuffer(n, l));
  }
  getExtension(n, l, s) {
    return l && this.gl[l] ? this.gl[l].bind(this.gl) : (this.extensions[n] || (this.extensions[n] = this.gl.getExtension(n)), l ? this.extensions[n] ? this.extensions[n][s].bind(this.extensions[n]) : null : this.extensions[n]);
  }
  sortOpaque(n, l) {
    return n.renderOrder !== l.renderOrder ? n.renderOrder - l.renderOrder : n.program.id !== l.program.id ? n.program.id - l.program.id : n.zDepth !== l.zDepth ? n.zDepth - l.zDepth : l.id - n.id;
  }
  sortTransparent(n, l) {
    return n.renderOrder !== l.renderOrder ? n.renderOrder - l.renderOrder : n.zDepth !== l.zDepth ? l.zDepth - n.zDepth : l.id - n.id;
  }
  sortUI(n, l) {
    return n.renderOrder !== l.renderOrder ? n.renderOrder - l.renderOrder : n.program.id !== l.program.id ? n.program.id - l.program.id : l.id - n.id;
  }
  getRenderList({ scene: n, camera: l, frustumCull: s, sort: u }) {
    let f = [];
    if (l && s && l.updateFrustum(), n.traverse((d) => {
      if (!d.visible) return !0;
      d.draw && (s && d.frustumCulled && l && !l.frustumIntersectsMesh(d) || f.push(d));
    }), u) {
      const d = [], h = [], m = [];
      f.forEach((g) => {
        g.program.transparent ? g.program.depthTest ? h.push(g) : m.push(g) : d.push(g), g.zDepth = 0, !(g.renderOrder !== 0 || !g.program.depthTest || !l) && (g.worldMatrix.getTranslation(rh), rh.applyMatrix4(l.projectionViewMatrix), g.zDepth = rh.z);
      }), d.sort(this.sortOpaque), h.sort(this.sortTransparent), m.sort(this.sortUI), f = d.concat(h, m);
    }
    return f;
  }
  render({ scene: n, camera: l, target: s = null, update: u = !0, sort: f = !0, frustumCull: d = !0, clear: h }) {
    s === null ? (this.bindFramebuffer(), this.setViewport(this.width * this.dpr, this.height * this.dpr)) : (this.bindFramebuffer(s), this.setViewport(s.width, s.height)), (h || this.autoClear && h !== !1) && (this.depth && (!s || s.depth) && (this.enable(this.gl.DEPTH_TEST), this.setDepthMask(!0)), (this.stencil || !s || s.stencil) && (this.enable(this.gl.STENCIL_TEST), this.setStencilMask(255)), this.gl.clear(
      (this.color ? this.gl.COLOR_BUFFER_BIT : 0) | (this.depth ? this.gl.DEPTH_BUFFER_BIT : 0) | (this.stencil ? this.gl.STENCIL_BUFFER_BIT : 0)
    )), u && n.updateMatrixWorld(), l && l.updateMatrixWorld(), this.getRenderList({ scene: n, camera: l, frustumCull: d, sort: f }).forEach((g) => {
      g.draw({ camera: l });
    });
  }
}
function q5(a, n) {
  return a[0] = n[0], a[1] = n[1], a[2] = n[2], a[3] = n[3], a;
}
function G5(a, n, l, s, u) {
  return a[0] = n, a[1] = l, a[2] = s, a[3] = u, a;
}
function j5(a, n) {
  let l = n[0], s = n[1], u = n[2], f = n[3], d = l * l + s * s + u * u + f * f;
  return d > 0 && (d = 1 / Math.sqrt(d)), a[0] = l * d, a[1] = s * d, a[2] = u * d, a[3] = f * d, a;
}
function X5(a, n) {
  return a[0] * n[0] + a[1] * n[1] + a[2] * n[2] + a[3] * n[3];
}
function Y5(a) {
  return a[0] = 0, a[1] = 0, a[2] = 0, a[3] = 1, a;
}
function V5(a, n, l) {
  l = l * 0.5;
  let s = Math.sin(l);
  return a[0] = s * n[0], a[1] = s * n[1], a[2] = s * n[2], a[3] = Math.cos(l), a;
}
function Mv(a, n, l) {
  let s = n[0], u = n[1], f = n[2], d = n[3], h = l[0], m = l[1], g = l[2], y = l[3];
  return a[0] = s * y + d * h + u * g - f * m, a[1] = u * y + d * m + f * h - s * g, a[2] = f * y + d * g + s * m - u * h, a[3] = d * y - s * h - u * m - f * g, a;
}
function P5(a, n, l) {
  l *= 0.5;
  let s = n[0], u = n[1], f = n[2], d = n[3], h = Math.sin(l), m = Math.cos(l);
  return a[0] = s * m + d * h, a[1] = u * m + f * h, a[2] = f * m - u * h, a[3] = d * m - s * h, a;
}
function I5(a, n, l) {
  l *= 0.5;
  let s = n[0], u = n[1], f = n[2], d = n[3], h = Math.sin(l), m = Math.cos(l);
  return a[0] = s * m - f * h, a[1] = u * m + d * h, a[2] = f * m + s * h, a[3] = d * m - u * h, a;
}
function Q5(a, n, l) {
  l *= 0.5;
  let s = n[0], u = n[1], f = n[2], d = n[3], h = Math.sin(l), m = Math.cos(l);
  return a[0] = s * m + u * h, a[1] = u * m - s * h, a[2] = f * m + d * h, a[3] = d * m - f * h, a;
}
function Z5(a, n, l, s) {
  let u = n[0], f = n[1], d = n[2], h = n[3], m = l[0], g = l[1], y = l[2], p = l[3], b, E, S, T, w;
  return E = u * m + f * g + d * y + h * p, E < 0 && (E = -E, m = -m, g = -g, y = -y, p = -p), 1 - E > 1e-6 ? (b = Math.acos(E), S = Math.sin(b), T = Math.sin((1 - s) * b) / S, w = Math.sin(s * b) / S) : (T = 1 - s, w = s), a[0] = T * u + w * m, a[1] = T * f + w * g, a[2] = T * d + w * y, a[3] = T * h + w * p, a;
}
function K5(a, n) {
  let l = n[0], s = n[1], u = n[2], f = n[3], d = l * l + s * s + u * u + f * f, h = d ? 1 / d : 0;
  return a[0] = -l * h, a[1] = -s * h, a[2] = -u * h, a[3] = f * h, a;
}
function W5(a, n) {
  return a[0] = -n[0], a[1] = -n[1], a[2] = -n[2], a[3] = n[3], a;
}
function $5(a, n) {
  let l = n[0] + n[4] + n[8], s;
  if (l > 0)
    s = Math.sqrt(l + 1), a[3] = 0.5 * s, s = 0.5 / s, a[0] = (n[5] - n[7]) * s, a[1] = (n[6] - n[2]) * s, a[2] = (n[1] - n[3]) * s;
  else {
    let u = 0;
    n[4] > n[0] && (u = 1), n[8] > n[u * 3 + u] && (u = 2);
    let f = (u + 1) % 3, d = (u + 2) % 3;
    s = Math.sqrt(n[u * 3 + u] - n[f * 3 + f] - n[d * 3 + d] + 1), a[u] = 0.5 * s, s = 0.5 / s, a[3] = (n[f * 3 + d] - n[d * 3 + f]) * s, a[f] = (n[f * 3 + u] + n[u * 3 + f]) * s, a[d] = (n[d * 3 + u] + n[u * 3 + d]) * s;
  }
  return a;
}
function J5(a, n, l = "YXZ") {
  let s = Math.sin(n[0] * 0.5), u = Math.cos(n[0] * 0.5), f = Math.sin(n[1] * 0.5), d = Math.cos(n[1] * 0.5), h = Math.sin(n[2] * 0.5), m = Math.cos(n[2] * 0.5);
  return l === "XYZ" ? (a[0] = s * d * m + u * f * h, a[1] = u * f * m - s * d * h, a[2] = u * d * h + s * f * m, a[3] = u * d * m - s * f * h) : l === "YXZ" ? (a[0] = s * d * m + u * f * h, a[1] = u * f * m - s * d * h, a[2] = u * d * h - s * f * m, a[3] = u * d * m + s * f * h) : l === "ZXY" ? (a[0] = s * d * m - u * f * h, a[1] = u * f * m + s * d * h, a[2] = u * d * h + s * f * m, a[3] = u * d * m - s * f * h) : l === "ZYX" ? (a[0] = s * d * m - u * f * h, a[1] = u * f * m + s * d * h, a[2] = u * d * h - s * f * m, a[3] = u * d * m + s * f * h) : l === "YZX" ? (a[0] = s * d * m + u * f * h, a[1] = u * f * m + s * d * h, a[2] = u * d * h - s * f * m, a[3] = u * d * m - s * f * h) : l === "XZY" && (a[0] = s * d * m - u * f * h, a[1] = u * f * m - s * d * h, a[2] = u * d * h + s * f * m, a[3] = u * d * m + s * f * h), a;
}
const eT = q5, tT = G5, nT = X5, aT = j5;
class iT extends Array {
  constructor(n = 0, l = 0, s = 0, u = 1) {
    super(n, l, s, u), this.onChange = () => {
    }, this._target = this;
    const f = ["0", "1", "2", "3"];
    return new Proxy(this, {
      set(d, h) {
        const m = Reflect.set(...arguments);
        return m && f.includes(h) && d.onChange(), m;
      }
    });
  }
  get x() {
    return this[0];
  }
  get y() {
    return this[1];
  }
  get z() {
    return this[2];
  }
  get w() {
    return this[3];
  }
  set x(n) {
    this._target[0] = n, this.onChange();
  }
  set y(n) {
    this._target[1] = n, this.onChange();
  }
  set z(n) {
    this._target[2] = n, this.onChange();
  }
  set w(n) {
    this._target[3] = n, this.onChange();
  }
  identity() {
    return Y5(this._target), this.onChange(), this;
  }
  set(n, l, s, u) {
    return n.length ? this.copy(n) : (tT(this._target, n, l, s, u), this.onChange(), this);
  }
  rotateX(n) {
    return P5(this._target, this._target, n), this.onChange(), this;
  }
  rotateY(n) {
    return I5(this._target, this._target, n), this.onChange(), this;
  }
  rotateZ(n) {
    return Q5(this._target, this._target, n), this.onChange(), this;
  }
  inverse(n = this._target) {
    return K5(this._target, n), this.onChange(), this;
  }
  conjugate(n = this._target) {
    return W5(this._target, n), this.onChange(), this;
  }
  copy(n) {
    return eT(this._target, n), this.onChange(), this;
  }
  normalize(n = this._target) {
    return aT(this._target, n), this.onChange(), this;
  }
  multiply(n, l) {
    return l ? Mv(this._target, n, l) : Mv(this._target, this._target, n), this.onChange(), this;
  }
  dot(n) {
    return nT(this._target, n);
  }
  fromMatrix3(n) {
    return $5(this._target, n), this.onChange(), this;
  }
  fromEuler(n, l) {
    return J5(this._target, n, n.order), l || this.onChange(), this;
  }
  fromAxisAngle(n, l) {
    return V5(this._target, n, l), this.onChange(), this;
  }
  slerp(n, l) {
    return Z5(this._target, this._target, n, l), this.onChange(), this;
  }
  fromArray(n, l = 0) {
    return this._target[0] = n[l], this._target[1] = n[l + 1], this._target[2] = n[l + 2], this._target[3] = n[l + 3], this.onChange(), this;
  }
  toArray(n = [], l = 0) {
    return n[l] = this[0], n[l + 1] = this[1], n[l + 2] = this[2], n[l + 3] = this[3], n;
  }
}
const lT = 1e-6;
function rT(a, n) {
  return a[0] = n[0], a[1] = n[1], a[2] = n[2], a[3] = n[3], a[4] = n[4], a[5] = n[5], a[6] = n[6], a[7] = n[7], a[8] = n[8], a[9] = n[9], a[10] = n[10], a[11] = n[11], a[12] = n[12], a[13] = n[13], a[14] = n[14], a[15] = n[15], a;
}
function sT(a, n, l, s, u, f, d, h, m, g, y, p, b, E, S, T, w) {
  return a[0] = n, a[1] = l, a[2] = s, a[3] = u, a[4] = f, a[5] = d, a[6] = h, a[7] = m, a[8] = g, a[9] = y, a[10] = p, a[11] = b, a[12] = E, a[13] = S, a[14] = T, a[15] = w, a;
}
function oT(a) {
  return a[0] = 1, a[1] = 0, a[2] = 0, a[3] = 0, a[4] = 0, a[5] = 1, a[6] = 0, a[7] = 0, a[8] = 0, a[9] = 0, a[10] = 1, a[11] = 0, a[12] = 0, a[13] = 0, a[14] = 0, a[15] = 1, a;
}
function uT(a, n) {
  let l = n[0], s = n[1], u = n[2], f = n[3], d = n[4], h = n[5], m = n[6], g = n[7], y = n[8], p = n[9], b = n[10], E = n[11], S = n[12], T = n[13], w = n[14], R = n[15], C = l * h - s * d, O = l * m - u * d, _ = l * g - f * d, B = s * m - u * h, G = s * g - f * h, P = u * g - f * m, H = y * T - p * S, me = y * w - b * S, Ee = y * R - E * S, K = p * w - b * T, X = p * R - E * T, Y = b * R - E * w, U = C * Y - O * X + _ * K + B * Ee - G * me + P * H;
  return U ? (U = 1 / U, a[0] = (h * Y - m * X + g * K) * U, a[1] = (u * X - s * Y - f * K) * U, a[2] = (T * P - w * G + R * B) * U, a[3] = (b * G - p * P - E * B) * U, a[4] = (m * Ee - d * Y - g * me) * U, a[5] = (l * Y - u * Ee + f * me) * U, a[6] = (w * _ - S * P - R * O) * U, a[7] = (y * P - b * _ + E * O) * U, a[8] = (d * X - h * Ee + g * H) * U, a[9] = (s * Ee - l * X - f * H) * U, a[10] = (S * G - T * _ + R * C) * U, a[11] = (p * _ - y * G - E * C) * U, a[12] = (h * me - d * K - m * H) * U, a[13] = (l * K - s * me + u * H) * U, a[14] = (T * O - S * B - w * C) * U, a[15] = (y * B - p * O + b * C) * U, a) : null;
}
function ab(a) {
  let n = a[0], l = a[1], s = a[2], u = a[3], f = a[4], d = a[5], h = a[6], m = a[7], g = a[8], y = a[9], p = a[10], b = a[11], E = a[12], S = a[13], T = a[14], w = a[15], R = n * d - l * f, C = n * h - s * f, O = n * m - u * f, _ = l * h - s * d, B = l * m - u * d, G = s * m - u * h, P = g * S - y * E, H = g * T - p * E, me = g * w - b * E, Ee = y * T - p * S, K = y * w - b * S, X = p * w - b * T;
  return R * X - C * K + O * Ee + _ * me - B * H + G * P;
}
function Tv(a, n, l) {
  let s = n[0], u = n[1], f = n[2], d = n[3], h = n[4], m = n[5], g = n[6], y = n[7], p = n[8], b = n[9], E = n[10], S = n[11], T = n[12], w = n[13], R = n[14], C = n[15], O = l[0], _ = l[1], B = l[2], G = l[3];
  return a[0] = O * s + _ * h + B * p + G * T, a[1] = O * u + _ * m + B * b + G * w, a[2] = O * f + _ * g + B * E + G * R, a[3] = O * d + _ * y + B * S + G * C, O = l[4], _ = l[5], B = l[6], G = l[7], a[4] = O * s + _ * h + B * p + G * T, a[5] = O * u + _ * m + B * b + G * w, a[6] = O * f + _ * g + B * E + G * R, a[7] = O * d + _ * y + B * S + G * C, O = l[8], _ = l[9], B = l[10], G = l[11], a[8] = O * s + _ * h + B * p + G * T, a[9] = O * u + _ * m + B * b + G * w, a[10] = O * f + _ * g + B * E + G * R, a[11] = O * d + _ * y + B * S + G * C, O = l[12], _ = l[13], B = l[14], G = l[15], a[12] = O * s + _ * h + B * p + G * T, a[13] = O * u + _ * m + B * b + G * w, a[14] = O * f + _ * g + B * E + G * R, a[15] = O * d + _ * y + B * S + G * C, a;
}
function cT(a, n, l) {
  let s = l[0], u = l[1], f = l[2], d, h, m, g, y, p, b, E, S, T, w, R;
  return n === a ? (a[12] = n[0] * s + n[4] * u + n[8] * f + n[12], a[13] = n[1] * s + n[5] * u + n[9] * f + n[13], a[14] = n[2] * s + n[6] * u + n[10] * f + n[14], a[15] = n[3] * s + n[7] * u + n[11] * f + n[15]) : (d = n[0], h = n[1], m = n[2], g = n[3], y = n[4], p = n[5], b = n[6], E = n[7], S = n[8], T = n[9], w = n[10], R = n[11], a[0] = d, a[1] = h, a[2] = m, a[3] = g, a[4] = y, a[5] = p, a[6] = b, a[7] = E, a[8] = S, a[9] = T, a[10] = w, a[11] = R, a[12] = d * s + y * u + S * f + n[12], a[13] = h * s + p * u + T * f + n[13], a[14] = m * s + b * u + w * f + n[14], a[15] = g * s + E * u + R * f + n[15]), a;
}
function fT(a, n, l) {
  let s = l[0], u = l[1], f = l[2];
  return a[0] = n[0] * s, a[1] = n[1] * s, a[2] = n[2] * s, a[3] = n[3] * s, a[4] = n[4] * u, a[5] = n[5] * u, a[6] = n[6] * u, a[7] = n[7] * u, a[8] = n[8] * f, a[9] = n[9] * f, a[10] = n[10] * f, a[11] = n[11] * f, a[12] = n[12], a[13] = n[13], a[14] = n[14], a[15] = n[15], a;
}
function dT(a, n, l, s) {
  let u = s[0], f = s[1], d = s[2], h = Math.hypot(u, f, d), m, g, y, p, b, E, S, T, w, R, C, O, _, B, G, P, H, me, Ee, K, X, Y, U, ae;
  return Math.abs(h) < lT ? null : (h = 1 / h, u *= h, f *= h, d *= h, m = Math.sin(l), g = Math.cos(l), y = 1 - g, p = n[0], b = n[1], E = n[2], S = n[3], T = n[4], w = n[5], R = n[6], C = n[7], O = n[8], _ = n[9], B = n[10], G = n[11], P = u * u * y + g, H = f * u * y + d * m, me = d * u * y - f * m, Ee = u * f * y - d * m, K = f * f * y + g, X = d * f * y + u * m, Y = u * d * y + f * m, U = f * d * y - u * m, ae = d * d * y + g, a[0] = p * P + T * H + O * me, a[1] = b * P + w * H + _ * me, a[2] = E * P + R * H + B * me, a[3] = S * P + C * H + G * me, a[4] = p * Ee + T * K + O * X, a[5] = b * Ee + w * K + _ * X, a[6] = E * Ee + R * K + B * X, a[7] = S * Ee + C * K + G * X, a[8] = p * Y + T * U + O * ae, a[9] = b * Y + w * U + _ * ae, a[10] = E * Y + R * U + B * ae, a[11] = S * Y + C * U + G * ae, n !== a && (a[12] = n[12], a[13] = n[13], a[14] = n[14], a[15] = n[15]), a);
}
function hT(a, n) {
  return a[0] = n[12], a[1] = n[13], a[2] = n[14], a;
}
function ib(a, n) {
  let l = n[0], s = n[1], u = n[2], f = n[4], d = n[5], h = n[6], m = n[8], g = n[9], y = n[10];
  return a[0] = Math.hypot(l, s, u), a[1] = Math.hypot(f, d, h), a[2] = Math.hypot(m, g, y), a;
}
function mT(a) {
  let n = a[0], l = a[1], s = a[2], u = a[4], f = a[5], d = a[6], h = a[8], m = a[9], g = a[10];
  const y = n * n + l * l + s * s, p = u * u + f * f + d * d, b = h * h + m * m + g * g;
  return Math.sqrt(Math.max(y, p, b));
}
const lb = /* @__PURE__ */ (function() {
  const a = [1, 1, 1];
  return function(n, l) {
    let s = a;
    ib(s, l);
    let u = 1 / s[0], f = 1 / s[1], d = 1 / s[2], h = l[0] * u, m = l[1] * f, g = l[2] * d, y = l[4] * u, p = l[5] * f, b = l[6] * d, E = l[8] * u, S = l[9] * f, T = l[10] * d, w = h + p + T, R = 0;
    return w > 0 ? (R = Math.sqrt(w + 1) * 2, n[3] = 0.25 * R, n[0] = (b - S) / R, n[1] = (E - g) / R, n[2] = (m - y) / R) : h > p && h > T ? (R = Math.sqrt(1 + h - p - T) * 2, n[3] = (b - S) / R, n[0] = 0.25 * R, n[1] = (m + y) / R, n[2] = (E + g) / R) : p > T ? (R = Math.sqrt(1 + p - h - T) * 2, n[3] = (E - g) / R, n[0] = (m + y) / R, n[1] = 0.25 * R, n[2] = (b + S) / R) : (R = Math.sqrt(1 + T - h - p) * 2, n[3] = (m - y) / R, n[0] = (E + g) / R, n[1] = (b + S) / R, n[2] = 0.25 * R), n;
  };
})();
function gT(a, n, l, s) {
  let u = ao([a[0], a[1], a[2]]);
  const f = ao([a[4], a[5], a[6]]), d = ao([a[8], a[9], a[10]]);
  ab(a) < 0 && (u = -u), l[0] = a[12], l[1] = a[13], l[2] = a[14];
  const m = a.slice(), g = 1 / u, y = 1 / f, p = 1 / d;
  m[0] *= g, m[1] *= g, m[2] *= g, m[4] *= y, m[5] *= y, m[6] *= y, m[8] *= p, m[9] *= p, m[10] *= p, lb(n, m), s[0] = u, s[1] = f, s[2] = d;
}
function pT(a, n, l, s) {
  const u = a, f = n[0], d = n[1], h = n[2], m = n[3], g = f + f, y = d + d, p = h + h, b = f * g, E = f * y, S = f * p, T = d * y, w = d * p, R = h * p, C = m * g, O = m * y, _ = m * p, B = s[0], G = s[1], P = s[2];
  return u[0] = (1 - (T + R)) * B, u[1] = (E + _) * B, u[2] = (S - O) * B, u[3] = 0, u[4] = (E - _) * G, u[5] = (1 - (b + R)) * G, u[6] = (w + C) * G, u[7] = 0, u[8] = (S + O) * P, u[9] = (w - C) * P, u[10] = (1 - (b + T)) * P, u[11] = 0, u[12] = l[0], u[13] = l[1], u[14] = l[2], u[15] = 1, u;
}
function vT(a, n) {
  let l = n[0], s = n[1], u = n[2], f = n[3], d = l + l, h = s + s, m = u + u, g = l * d, y = s * d, p = s * h, b = u * d, E = u * h, S = u * m, T = f * d, w = f * h, R = f * m;
  return a[0] = 1 - p - S, a[1] = y + R, a[2] = b - w, a[3] = 0, a[4] = y - R, a[5] = 1 - g - S, a[6] = E + T, a[7] = 0, a[8] = b + w, a[9] = E - T, a[10] = 1 - g - p, a[11] = 0, a[12] = 0, a[13] = 0, a[14] = 0, a[15] = 1, a;
}
function yT(a, n, l, s, u) {
  let f = 1 / Math.tan(n / 2), d = 1 / (s - u);
  return a[0] = f / l, a[1] = 0, a[2] = 0, a[3] = 0, a[4] = 0, a[5] = f, a[6] = 0, a[7] = 0, a[8] = 0, a[9] = 0, a[10] = (u + s) * d, a[11] = -1, a[12] = 0, a[13] = 0, a[14] = 2 * u * s * d, a[15] = 0, a;
}
function bT(a, n, l, s, u, f, d) {
  let h = 1 / (n - l), m = 1 / (s - u), g = 1 / (f - d);
  return a[0] = -2 * h, a[1] = 0, a[2] = 0, a[3] = 0, a[4] = 0, a[5] = -2 * m, a[6] = 0, a[7] = 0, a[8] = 0, a[9] = 0, a[10] = 2 * g, a[11] = 0, a[12] = (n + l) * h, a[13] = (u + s) * m, a[14] = (d + f) * g, a[15] = 1, a;
}
function xT(a, n, l, s) {
  let u = n[0], f = n[1], d = n[2], h = s[0], m = s[1], g = s[2], y = u - l[0], p = f - l[1], b = d - l[2], E = y * y + p * p + b * b;
  E === 0 ? b = 1 : (E = 1 / Math.sqrt(E), y *= E, p *= E, b *= E);
  let S = m * b - g * p, T = g * y - h * b, w = h * p - m * y;
  return E = S * S + T * T + w * w, E === 0 && (g ? h += 1e-6 : m ? g += 1e-6 : m += 1e-6, S = m * b - g * p, T = g * y - h * b, w = h * p - m * y, E = S * S + T * T + w * w), E = 1 / Math.sqrt(E), S *= E, T *= E, w *= E, a[0] = S, a[1] = T, a[2] = w, a[3] = 0, a[4] = p * w - b * T, a[5] = b * S - y * w, a[6] = y * T - p * S, a[7] = 0, a[8] = y, a[9] = p, a[10] = b, a[11] = 0, a[12] = u, a[13] = f, a[14] = d, a[15] = 1, a;
}
function Av(a, n, l) {
  return a[0] = n[0] + l[0], a[1] = n[1] + l[1], a[2] = n[2] + l[2], a[3] = n[3] + l[3], a[4] = n[4] + l[4], a[5] = n[5] + l[5], a[6] = n[6] + l[6], a[7] = n[7] + l[7], a[8] = n[8] + l[8], a[9] = n[9] + l[9], a[10] = n[10] + l[10], a[11] = n[11] + l[11], a[12] = n[12] + l[12], a[13] = n[13] + l[13], a[14] = n[14] + l[14], a[15] = n[15] + l[15], a;
}
function Rv(a, n, l) {
  return a[0] = n[0] - l[0], a[1] = n[1] - l[1], a[2] = n[2] - l[2], a[3] = n[3] - l[3], a[4] = n[4] - l[4], a[5] = n[5] - l[5], a[6] = n[6] - l[6], a[7] = n[7] - l[7], a[8] = n[8] - l[8], a[9] = n[9] - l[9], a[10] = n[10] - l[10], a[11] = n[11] - l[11], a[12] = n[12] - l[12], a[13] = n[13] - l[13], a[14] = n[14] - l[14], a[15] = n[15] - l[15], a;
}
function wT(a, n, l) {
  return a[0] = n[0] * l, a[1] = n[1] * l, a[2] = n[2] * l, a[3] = n[3] * l, a[4] = n[4] * l, a[5] = n[5] * l, a[6] = n[6] * l, a[7] = n[7] * l, a[8] = n[8] * l, a[9] = n[9] * l, a[10] = n[10] * l, a[11] = n[11] * l, a[12] = n[12] * l, a[13] = n[13] * l, a[14] = n[14] * l, a[15] = n[15] * l, a;
}
class rc extends Array {
  constructor(n = 1, l = 0, s = 0, u = 0, f = 0, d = 1, h = 0, m = 0, g = 0, y = 0, p = 1, b = 0, E = 0, S = 0, T = 0, w = 1) {
    return super(n, l, s, u, f, d, h, m, g, y, p, b, E, S, T, w), this;
  }
  get x() {
    return this[12];
  }
  get y() {
    return this[13];
  }
  get z() {
    return this[14];
  }
  get w() {
    return this[15];
  }
  set x(n) {
    this[12] = n;
  }
  set y(n) {
    this[13] = n;
  }
  set z(n) {
    this[14] = n;
  }
  set w(n) {
    this[15] = n;
  }
  set(n, l, s, u, f, d, h, m, g, y, p, b, E, S, T, w) {
    return n.length ? this.copy(n) : (sT(this, n, l, s, u, f, d, h, m, g, y, p, b, E, S, T, w), this);
  }
  translate(n, l = this) {
    return cT(this, l, n), this;
  }
  rotate(n, l, s = this) {
    return dT(this, s, n, l), this;
  }
  scale(n, l = this) {
    return fT(this, l, typeof n == "number" ? [n, n, n] : n), this;
  }
  add(n, l) {
    return l ? Av(this, n, l) : Av(this, this, n), this;
  }
  sub(n, l) {
    return l ? Rv(this, n, l) : Rv(this, this, n), this;
  }
  multiply(n, l) {
    return n.length ? l ? Tv(this, n, l) : Tv(this, this, n) : wT(this, this, n), this;
  }
  identity() {
    return oT(this), this;
  }
  copy(n) {
    return rT(this, n), this;
  }
  fromPerspective({ fov: n, aspect: l, near: s, far: u } = {}) {
    return yT(this, n, l, s, u), this;
  }
  fromOrthogonal({ left: n, right: l, bottom: s, top: u, near: f, far: d }) {
    return bT(this, n, l, s, u, f, d), this;
  }
  fromQuaternion(n) {
    return vT(this, n), this;
  }
  setPosition(n) {
    return this.x = n[0], this.y = n[1], this.z = n[2], this;
  }
  inverse(n = this) {
    return uT(this, n), this;
  }
  compose(n, l, s) {
    return pT(this, n, l, s), this;
  }
  decompose(n, l, s) {
    return gT(this, n, l, s), this;
  }
  getRotation(n) {
    return lb(n, this), this;
  }
  getTranslation(n) {
    return hT(n, this), this;
  }
  getScaling(n) {
    return ib(n, this), this;
  }
  getMaxScaleOnAxis() {
    return mT(this);
  }
  lookAt(n, l, s) {
    return xT(this, n, l, s), this;
  }
  determinant() {
    return ab(this);
  }
  fromArray(n, l = 0) {
    return this[0] = n[l], this[1] = n[l + 1], this[2] = n[l + 2], this[3] = n[l + 3], this[4] = n[l + 4], this[5] = n[l + 5], this[6] = n[l + 6], this[7] = n[l + 7], this[8] = n[l + 8], this[9] = n[l + 9], this[10] = n[l + 10], this[11] = n[l + 11], this[12] = n[l + 12], this[13] = n[l + 13], this[14] = n[l + 14], this[15] = n[l + 15], this;
  }
  toArray(n = [], l = 0) {
    return n[l] = this[0], n[l + 1] = this[1], n[l + 2] = this[2], n[l + 3] = this[3], n[l + 4] = this[4], n[l + 5] = this[5], n[l + 6] = this[6], n[l + 7] = this[7], n[l + 8] = this[8], n[l + 9] = this[9], n[l + 10] = this[10], n[l + 11] = this[11], n[l + 12] = this[12], n[l + 13] = this[13], n[l + 14] = this[14], n[l + 15] = this[15], n;
  }
}
function ET(a, n, l = "YXZ") {
  return l === "XYZ" ? (a[1] = Math.asin(Math.min(Math.max(n[8], -1), 1)), Math.abs(n[8]) < 0.99999 ? (a[0] = Math.atan2(-n[9], n[10]), a[2] = Math.atan2(-n[4], n[0])) : (a[0] = Math.atan2(n[6], n[5]), a[2] = 0)) : l === "YXZ" ? (a[0] = Math.asin(-Math.min(Math.max(n[9], -1), 1)), Math.abs(n[9]) < 0.99999 ? (a[1] = Math.atan2(n[8], n[10]), a[2] = Math.atan2(n[1], n[5])) : (a[1] = Math.atan2(-n[2], n[0]), a[2] = 0)) : l === "ZXY" ? (a[0] = Math.asin(Math.min(Math.max(n[6], -1), 1)), Math.abs(n[6]) < 0.99999 ? (a[1] = Math.atan2(-n[2], n[10]), a[2] = Math.atan2(-n[4], n[5])) : (a[1] = 0, a[2] = Math.atan2(n[1], n[0]))) : l === "ZYX" ? (a[1] = Math.asin(-Math.min(Math.max(n[2], -1), 1)), Math.abs(n[2]) < 0.99999 ? (a[0] = Math.atan2(n[6], n[10]), a[2] = Math.atan2(n[1], n[0])) : (a[0] = 0, a[2] = Math.atan2(-n[4], n[5]))) : l === "YZX" ? (a[2] = Math.asin(Math.min(Math.max(n[1], -1), 1)), Math.abs(n[1]) < 0.99999 ? (a[0] = Math.atan2(-n[9], n[5]), a[1] = Math.atan2(-n[2], n[0])) : (a[0] = 0, a[1] = Math.atan2(n[8], n[10]))) : l === "XZY" && (a[2] = Math.asin(-Math.min(Math.max(n[4], -1), 1)), Math.abs(n[4]) < 0.99999 ? (a[0] = Math.atan2(n[6], n[5]), a[1] = Math.atan2(n[8], n[0])) : (a[0] = Math.atan2(-n[9], n[10]), a[1] = 0)), a;
}
const Cv = /* @__PURE__ */ new rc();
class ST extends Array {
  constructor(n = 0, l = n, s = n, u = "YXZ") {
    super(n, l, s), this.order = u, this.onChange = () => {
    }, this._target = this;
    const f = ["0", "1", "2"];
    return new Proxy(this, {
      set(d, h) {
        const m = Reflect.set(...arguments);
        return m && f.includes(h) && d.onChange(), m;
      }
    });
  }
  get x() {
    return this[0];
  }
  get y() {
    return this[1];
  }
  get z() {
    return this[2];
  }
  set x(n) {
    this._target[0] = n, this.onChange();
  }
  set y(n) {
    this._target[1] = n, this.onChange();
  }
  set z(n) {
    this._target[2] = n, this.onChange();
  }
  set(n, l = n, s = n) {
    return n.length ? this.copy(n) : (this._target[0] = n, this._target[1] = l, this._target[2] = s, this.onChange(), this);
  }
  copy(n) {
    return this._target[0] = n[0], this._target[1] = n[1], this._target[2] = n[2], this.onChange(), this;
  }
  reorder(n) {
    return this._target.order = n, this.onChange(), this;
  }
  fromRotationMatrix(n, l = this.order) {
    return ET(this._target, n, l), this.onChange(), this;
  }
  fromQuaternion(n, l = this.order, s) {
    return Cv.fromQuaternion(n), this._target.fromRotationMatrix(Cv, l), s || this.onChange(), this;
  }
  fromArray(n, l = 0) {
    return this._target[0] = n[l], this._target[1] = n[l + 1], this._target[2] = n[l + 2], this;
  }
  toArray(n = [], l = 0) {
    return n[l] = this[0], n[l + 1] = this[1], n[l + 2] = this[2], n;
  }
}
class MT {
  constructor() {
    this.parent = null, this.children = [], this.visible = !0, this.matrix = new rc(), this.worldMatrix = new rc(), this.matrixAutoUpdate = !0, this.worldMatrixNeedsUpdate = !1, this.position = new vi(), this.quaternion = new iT(), this.scale = new vi(1), this.rotation = new ST(), this.up = new vi(0, 1, 0), this.rotation._target.onChange = () => this.quaternion.fromEuler(this.rotation, !0), this.quaternion._target.onChange = () => this.rotation.fromQuaternion(this.quaternion, void 0, !0);
  }
  setParent(n, l = !0) {
    this.parent && n !== this.parent && this.parent.removeChild(this, !1), this.parent = n, l && n && n.addChild(this, !1);
  }
  addChild(n, l = !0) {
    ~this.children.indexOf(n) || this.children.push(n), l && n.setParent(this, !1);
  }
  removeChild(n, l = !0) {
    ~this.children.indexOf(n) && this.children.splice(this.children.indexOf(n), 1), l && n.setParent(null, !1);
  }
  updateMatrixWorld(n) {
    this.matrixAutoUpdate && this.updateMatrix(), (this.worldMatrixNeedsUpdate || n) && (this.parent === null ? this.worldMatrix.copy(this.matrix) : this.worldMatrix.multiply(this.parent.worldMatrix, this.matrix), this.worldMatrixNeedsUpdate = !1, n = !0);
    for (let l = 0, s = this.children.length; l < s; l++)
      this.children[l].updateMatrixWorld(n);
  }
  updateMatrix() {
    this.matrix.compose(this.quaternion, this.position, this.scale), this.worldMatrixNeedsUpdate = !0;
  }
  traverse(n) {
    if (!n(this))
      for (let l = 0, s = this.children.length; l < s; l++)
        this.children[l].traverse(n);
  }
  decompose() {
    this.matrix.decompose(this.quaternion._target, this.position, this.scale), this.rotation.fromQuaternion(this.quaternion);
  }
  lookAt(n, l = !1) {
    l ? this.matrix.lookAt(this.position, n, this.up) : this.matrix.lookAt(n, this.position, this.up), this.matrix.getRotation(this.quaternion._target), this.rotation.fromQuaternion(this.quaternion);
  }
}
function TT(a, n) {
  return a[0] = n[0], a[1] = n[1], a[2] = n[2], a[3] = n[4], a[4] = n[5], a[5] = n[6], a[6] = n[8], a[7] = n[9], a[8] = n[10], a;
}
function AT(a, n) {
  let l = n[0], s = n[1], u = n[2], f = n[3], d = l + l, h = s + s, m = u + u, g = l * d, y = s * d, p = s * h, b = u * d, E = u * h, S = u * m, T = f * d, w = f * h, R = f * m;
  return a[0] = 1 - p - S, a[3] = y - R, a[6] = b + w, a[1] = y + R, a[4] = 1 - g - S, a[7] = E - T, a[2] = b - w, a[5] = E + T, a[8] = 1 - g - p, a;
}
function RT(a, n) {
  return a[0] = n[0], a[1] = n[1], a[2] = n[2], a[3] = n[3], a[4] = n[4], a[5] = n[5], a[6] = n[6], a[7] = n[7], a[8] = n[8], a;
}
function CT(a, n, l, s, u, f, d, h, m, g) {
  return a[0] = n, a[1] = l, a[2] = s, a[3] = u, a[4] = f, a[5] = d, a[6] = h, a[7] = m, a[8] = g, a;
}
function _T(a) {
  return a[0] = 1, a[1] = 0, a[2] = 0, a[3] = 0, a[4] = 1, a[5] = 0, a[6] = 0, a[7] = 0, a[8] = 1, a;
}
function zT(a, n) {
  let l = n[0], s = n[1], u = n[2], f = n[3], d = n[4], h = n[5], m = n[6], g = n[7], y = n[8], p = y * d - h * g, b = -y * f + h * m, E = g * f - d * m, S = l * p + s * b + u * E;
  return S ? (S = 1 / S, a[0] = p * S, a[1] = (-y * s + u * g) * S, a[2] = (h * s - u * d) * S, a[3] = b * S, a[4] = (y * l - u * m) * S, a[5] = (-h * l + u * f) * S, a[6] = E * S, a[7] = (-g * l + s * m) * S, a[8] = (d * l - s * f) * S, a) : null;
}
function _v(a, n, l) {
  let s = n[0], u = n[1], f = n[2], d = n[3], h = n[4], m = n[5], g = n[6], y = n[7], p = n[8], b = l[0], E = l[1], S = l[2], T = l[3], w = l[4], R = l[5], C = l[6], O = l[7], _ = l[8];
  return a[0] = b * s + E * d + S * g, a[1] = b * u + E * h + S * y, a[2] = b * f + E * m + S * p, a[3] = T * s + w * d + R * g, a[4] = T * u + w * h + R * y, a[5] = T * f + w * m + R * p, a[6] = C * s + O * d + _ * g, a[7] = C * u + O * h + _ * y, a[8] = C * f + O * m + _ * p, a;
}
function OT(a, n, l) {
  let s = n[0], u = n[1], f = n[2], d = n[3], h = n[4], m = n[5], g = n[6], y = n[7], p = n[8], b = l[0], E = l[1];
  return a[0] = s, a[1] = u, a[2] = f, a[3] = d, a[4] = h, a[5] = m, a[6] = b * s + E * d + g, a[7] = b * u + E * h + y, a[8] = b * f + E * m + p, a;
}
function DT(a, n, l) {
  let s = n[0], u = n[1], f = n[2], d = n[3], h = n[4], m = n[5], g = n[6], y = n[7], p = n[8], b = Math.sin(l), E = Math.cos(l);
  return a[0] = E * s + b * d, a[1] = E * u + b * h, a[2] = E * f + b * m, a[3] = E * d - b * s, a[4] = E * h - b * u, a[5] = E * m - b * f, a[6] = g, a[7] = y, a[8] = p, a;
}
function NT(a, n, l) {
  let s = l[0], u = l[1];
  return a[0] = s * n[0], a[1] = s * n[1], a[2] = s * n[2], a[3] = u * n[3], a[4] = u * n[4], a[5] = u * n[5], a[6] = n[6], a[7] = n[7], a[8] = n[8], a;
}
function BT(a, n) {
  let l = n[0], s = n[1], u = n[2], f = n[3], d = n[4], h = n[5], m = n[6], g = n[7], y = n[8], p = n[9], b = n[10], E = n[11], S = n[12], T = n[13], w = n[14], R = n[15], C = l * h - s * d, O = l * m - u * d, _ = l * g - f * d, B = s * m - u * h, G = s * g - f * h, P = u * g - f * m, H = y * T - p * S, me = y * w - b * S, Ee = y * R - E * S, K = p * w - b * T, X = p * R - E * T, Y = b * R - E * w, U = C * Y - O * X + _ * K + B * Ee - G * me + P * H;
  return U ? (U = 1 / U, a[0] = (h * Y - m * X + g * K) * U, a[1] = (m * Ee - d * Y - g * me) * U, a[2] = (d * X - h * Ee + g * H) * U, a[3] = (u * X - s * Y - f * K) * U, a[4] = (l * Y - u * Ee + f * me) * U, a[5] = (s * Ee - l * X - f * H) * U, a[6] = (T * P - w * G + R * B) * U, a[7] = (w * _ - S * P - R * O) * U, a[8] = (S * G - T * _ + R * C) * U, a) : null;
}
class kT extends Array {
  constructor(n = 1, l = 0, s = 0, u = 0, f = 1, d = 0, h = 0, m = 0, g = 1) {
    return super(n, l, s, u, f, d, h, m, g), this;
  }
  set(n, l, s, u, f, d, h, m, g) {
    return n.length ? this.copy(n) : (CT(this, n, l, s, u, f, d, h, m, g), this);
  }
  translate(n, l = this) {
    return OT(this, l, n), this;
  }
  rotate(n, l = this) {
    return DT(this, l, n), this;
  }
  scale(n, l = this) {
    return NT(this, l, n), this;
  }
  multiply(n, l) {
    return l ? _v(this, n, l) : _v(this, this, n), this;
  }
  identity() {
    return _T(this), this;
  }
  copy(n) {
    return RT(this, n), this;
  }
  fromMatrix4(n) {
    return TT(this, n), this;
  }
  fromQuaternion(n) {
    return AT(this, n), this;
  }
  fromBasis(n, l, s) {
    return this.set(n[0], n[1], n[2], l[0], l[1], l[2], s[0], s[1], s[2]), this;
  }
  inverse(n = this) {
    return zT(this, n), this;
  }
  getNormalMatrix(n) {
    return BT(this, n), this;
  }
}
let LT = 0;
class ju extends MT {
  constructor(n, { geometry: l, program: s, mode: u = n.TRIANGLES, frustumCulled: f = !0, renderOrder: d = 0 } = {}) {
    super(), n.canvas || console.error("gl not passed as first argument to Mesh"), this.gl = n, this.id = LT++, this.geometry = l, this.program = s, this.mode = u, this.frustumCulled = f, this.renderOrder = d, this.modelViewMatrix = new rc(), this.normalMatrix = new kT(), this.beforeRenderCallbacks = [], this.afterRenderCallbacks = [];
  }
  onBeforeRender(n) {
    return this.beforeRenderCallbacks.push(n), this;
  }
  onAfterRender(n) {
    return this.afterRenderCallbacks.push(n), this;
  }
  draw({ camera: n } = {}) {
    n && (this.program.uniforms.modelMatrix || Object.assign(this.program.uniforms, {
      modelMatrix: { value: null },
      viewMatrix: { value: null },
      modelViewMatrix: { value: null },
      normalMatrix: { value: null },
      projectionMatrix: { value: null },
      cameraPosition: { value: null }
    }), this.program.uniforms.projectionMatrix.value = n.projectionMatrix, this.program.uniforms.cameraPosition.value = n.worldPosition, this.program.uniforms.viewMatrix.value = n.viewMatrix, this.modelViewMatrix.multiply(n.viewMatrix, this.worldMatrix), this.normalMatrix.getNormalMatrix(this.modelViewMatrix), this.program.uniforms.modelMatrix.value = this.worldMatrix, this.program.uniforms.modelViewMatrix.value = this.modelViewMatrix, this.program.uniforms.normalMatrix.value = this.normalMatrix), this.beforeRenderCallbacks.forEach((s) => s && s({ mesh: this, camera: n }));
    let l = this.program.cullFace && this.worldMatrix.determinant() < 0;
    this.program.use({ flipFaces: l }), this.geometry.draw({ mode: this.mode, program: this.program }), this.afterRenderCallbacks.forEach((s) => s && s({ mesh: this, camera: n }));
  }
}
const zv = new Uint8Array(4);
function Ov(a) {
  return (a & a - 1) === 0;
}
let UT = 1;
class sc {
  constructor(n, {
    image: l,
    target: s = n.TEXTURE_2D,
    type: u = n.UNSIGNED_BYTE,
    format: f = n.RGBA,
    internalFormat: d = f,
    wrapS: h = n.CLAMP_TO_EDGE,
    wrapT: m = n.CLAMP_TO_EDGE,
    wrapR: g = n.CLAMP_TO_EDGE,
    generateMipmaps: y = s === (n.TEXTURE_2D || n.TEXTURE_CUBE_MAP),
    minFilter: p = y ? n.NEAREST_MIPMAP_LINEAR : n.LINEAR,
    magFilter: b = n.LINEAR,
    premultiplyAlpha: E = !1,
    unpackAlignment: S = 4,
    flipY: T = s == (n.TEXTURE_2D || n.TEXTURE_3D),
    anisotropy: w = 0,
    level: R = 0,
    width: C,
    // used for RenderTargets or Data Textures
    height: O = C,
    length: _ = 1
  } = {}) {
    this.gl = n, this.id = UT++, this.image = l, this.target = s, this.type = u, this.format = f, this.internalFormat = d, this.minFilter = p, this.magFilter = b, this.wrapS = h, this.wrapT = m, this.wrapR = g, this.generateMipmaps = y, this.premultiplyAlpha = E, this.unpackAlignment = S, this.flipY = T, this.anisotropy = Math.min(w, this.gl.renderer.parameters.maxAnisotropy), this.level = R, this.width = C, this.height = O, this.length = _, this.texture = this.gl.createTexture(), this.store = {
      image: null
    }, this.glState = this.gl.renderer.state, this.state = {}, this.state.minFilter = this.gl.NEAREST_MIPMAP_LINEAR, this.state.magFilter = this.gl.LINEAR, this.state.wrapS = this.gl.REPEAT, this.state.wrapT = this.gl.REPEAT, this.state.anisotropy = 0;
  }
  bind() {
    this.glState.textureUnits[this.glState.activeTextureUnit] !== this.id && (this.gl.bindTexture(this.target, this.texture), this.glState.textureUnits[this.glState.activeTextureUnit] = this.id);
  }
  update(n = 0) {
    const l = !(this.image === this.store.image && !this.needsUpdate);
    if ((l || this.glState.textureUnits[n] !== this.id) && (this.gl.renderer.activeTexture(n), this.bind()), !!l) {
      if (this.needsUpdate = !1, this.flipY !== this.glState.flipY && (this.gl.pixelStorei(this.gl.UNPACK_FLIP_Y_WEBGL, this.flipY), this.glState.flipY = this.flipY), this.premultiplyAlpha !== this.glState.premultiplyAlpha && (this.gl.pixelStorei(this.gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, this.premultiplyAlpha), this.glState.premultiplyAlpha = this.premultiplyAlpha), this.unpackAlignment !== this.glState.unpackAlignment && (this.gl.pixelStorei(this.gl.UNPACK_ALIGNMENT, this.unpackAlignment), this.glState.unpackAlignment = this.unpackAlignment), this.minFilter !== this.state.minFilter && (this.gl.texParameteri(this.target, this.gl.TEXTURE_MIN_FILTER, this.minFilter), this.state.minFilter = this.minFilter), this.magFilter !== this.state.magFilter && (this.gl.texParameteri(this.target, this.gl.TEXTURE_MAG_FILTER, this.magFilter), this.state.magFilter = this.magFilter), this.wrapS !== this.state.wrapS && (this.gl.texParameteri(this.target, this.gl.TEXTURE_WRAP_S, this.wrapS), this.state.wrapS = this.wrapS), this.wrapT !== this.state.wrapT && (this.gl.texParameteri(this.target, this.gl.TEXTURE_WRAP_T, this.wrapT), this.state.wrapT = this.wrapT), this.wrapR !== this.state.wrapR && (this.gl.texParameteri(this.target, this.gl.TEXTURE_WRAP_R, this.wrapR), this.state.wrapR = this.wrapR), this.anisotropy && this.anisotropy !== this.state.anisotropy && (this.gl.texParameterf(this.target, this.gl.renderer.getExtension("EXT_texture_filter_anisotropic").TEXTURE_MAX_ANISOTROPY_EXT, this.anisotropy), this.state.anisotropy = this.anisotropy), this.image) {
        if (this.image.width && (this.width = this.image.width, this.height = this.image.height), this.target === this.gl.TEXTURE_CUBE_MAP)
          for (let s = 0; s < 6; s++)
            this.gl.texImage2D(this.gl.TEXTURE_CUBE_MAP_POSITIVE_X + s, this.level, this.internalFormat, this.format, this.type, this.image[s]);
        else if (ArrayBuffer.isView(this.image))
          this.target === this.gl.TEXTURE_2D ? this.gl.texImage2D(this.target, this.level, this.internalFormat, this.width, this.height, 0, this.format, this.type, this.image) : (this.target === this.gl.TEXTURE_2D_ARRAY || this.target === this.gl.TEXTURE_3D) && this.gl.texImage3D(this.target, this.level, this.internalFormat, this.width, this.height, this.length, 0, this.format, this.type, this.image);
        else if (this.image.isCompressedTexture)
          for (let s = 0; s < this.image.length; s++)
            this.gl.compressedTexImage2D(this.target, s, this.internalFormat, this.image[s].width, this.image[s].height, 0, this.image[s].data);
        else
          this.target === this.gl.TEXTURE_2D ? this.gl.texImage2D(this.target, this.level, this.internalFormat, this.format, this.type, this.image) : this.gl.texImage3D(this.target, this.level, this.internalFormat, this.width, this.height, this.length, 0, this.format, this.type, this.image);
        this.generateMipmaps && (!this.gl.renderer.isWebgl2 && (!Ov(this.image.width) || !Ov(this.image.height)) ? (this.generateMipmaps = !1, this.wrapS = this.wrapT = this.gl.CLAMP_TO_EDGE, this.minFilter = this.gl.LINEAR) : this.gl.generateMipmap(this.target)), this.onUpdate && this.onUpdate();
      } else if (this.target === this.gl.TEXTURE_CUBE_MAP)
        for (let s = 0; s < 6; s++)
          this.gl.texImage2D(this.gl.TEXTURE_CUBE_MAP_POSITIVE_X + s, 0, this.gl.RGBA, 1, 1, 0, this.gl.RGBA, this.gl.UNSIGNED_BYTE, zv);
      else this.width ? this.target === this.gl.TEXTURE_2D ? this.gl.texImage2D(this.target, this.level, this.internalFormat, this.width, this.height, 0, this.format, this.type, null) : this.gl.texImage3D(this.target, this.level, this.internalFormat, this.width, this.height, this.length, 0, this.format, this.type, null) : this.gl.texImage2D(this.target, 0, this.gl.RGBA, 1, 1, 0, this.gl.RGBA, this.gl.UNSIGNED_BYTE, zv);
      this.store.image = this.image;
    }
  }
}
class Dv {
  constructor(n, {
    width: l = n.canvas.width,
    height: s = n.canvas.height,
    target: u = n.FRAMEBUFFER,
    color: f = 1,
    // number of color attachments
    depth: d = !0,
    stencil: h = !1,
    depthTexture: m = !1,
    wrapS: g = n.CLAMP_TO_EDGE,
    wrapT: y = n.CLAMP_TO_EDGE,
    wrapR: p = n.CLAMP_TO_EDGE,
    minFilter: b = n.LINEAR,
    magFilter: E = b,
    type: S = n.UNSIGNED_BYTE,
    format: T = n.RGBA,
    internalFormat: w = T,
    unpackAlignment: R,
    premultiplyAlpha: C
  } = {}) {
    this.gl = n, this.width = l, this.height = s, this.depth = d, this.stencil = h, this.buffer = this.gl.createFramebuffer(), this.target = u, this.gl.renderer.bindFramebuffer(this), this.textures = [];
    const O = [];
    for (let _ = 0; _ < f; _++)
      this.textures.push(
        new sc(n, {
          width: l,
          height: s,
          wrapS: g,
          wrapT: y,
          wrapR: p,
          minFilter: b,
          magFilter: E,
          type: S,
          format: T,
          internalFormat: w,
          unpackAlignment: R,
          premultiplyAlpha: C,
          flipY: !1,
          generateMipmaps: !1
        })
      ), this.textures[_].update(), this.gl.framebufferTexture2D(
        this.target,
        this.gl.COLOR_ATTACHMENT0 + _,
        this.gl.TEXTURE_2D,
        this.textures[_].texture,
        0
        /* level */
      ), O.push(this.gl.COLOR_ATTACHMENT0 + _);
    O.length > 1 && this.gl.renderer.drawBuffers(O), this.texture = this.textures[0], m && (this.gl.renderer.isWebgl2 || this.gl.renderer.getExtension("WEBGL_depth_texture")) ? (this.depthTexture = new sc(n, {
      width: l,
      height: s,
      minFilter: this.gl.NEAREST,
      magFilter: this.gl.NEAREST,
      format: this.stencil ? this.gl.DEPTH_STENCIL : this.gl.DEPTH_COMPONENT,
      internalFormat: n.renderer.isWebgl2 ? this.stencil ? this.gl.DEPTH24_STENCIL8 : this.gl.DEPTH_COMPONENT16 : this.gl.DEPTH_COMPONENT,
      type: this.stencil ? this.gl.UNSIGNED_INT_24_8 : this.gl.UNSIGNED_INT
    }), this.depthTexture.update(), this.gl.framebufferTexture2D(
      this.target,
      this.stencil ? this.gl.DEPTH_STENCIL_ATTACHMENT : this.gl.DEPTH_ATTACHMENT,
      this.gl.TEXTURE_2D,
      this.depthTexture.texture,
      0
      /* level */
    )) : (d && !h && (this.depthBuffer = this.gl.createRenderbuffer(), this.gl.bindRenderbuffer(this.gl.RENDERBUFFER, this.depthBuffer), this.gl.renderbufferStorage(this.gl.RENDERBUFFER, this.gl.DEPTH_COMPONENT16, l, s), this.gl.framebufferRenderbuffer(this.target, this.gl.DEPTH_ATTACHMENT, this.gl.RENDERBUFFER, this.depthBuffer)), h && !d && (this.stencilBuffer = this.gl.createRenderbuffer(), this.gl.bindRenderbuffer(this.gl.RENDERBUFFER, this.stencilBuffer), this.gl.renderbufferStorage(this.gl.RENDERBUFFER, this.gl.STENCIL_INDEX8, l, s), this.gl.framebufferRenderbuffer(this.target, this.gl.STENCIL_ATTACHMENT, this.gl.RENDERBUFFER, this.stencilBuffer)), d && h && (this.depthStencilBuffer = this.gl.createRenderbuffer(), this.gl.bindRenderbuffer(this.gl.RENDERBUFFER, this.depthStencilBuffer), this.gl.renderbufferStorage(this.gl.RENDERBUFFER, this.gl.DEPTH_STENCIL, l, s), this.gl.framebufferRenderbuffer(this.target, this.gl.DEPTH_STENCIL_ATTACHMENT, this.gl.RENDERBUFFER, this.depthStencilBuffer))), this.gl.renderer.bindFramebuffer({ target: this.target });
  }
  setSize(n, l) {
    if (!(this.width === n && this.height === l)) {
      this.width = n, this.height = l, this.gl.renderer.bindFramebuffer(this);
      for (let s = 0; s < this.textures.length; s++)
        this.textures[s].width = n, this.textures[s].height = l, this.textures[s].needsUpdate = !0, this.textures[s].update(), this.gl.framebufferTexture2D(
          this.target,
          this.gl.COLOR_ATTACHMENT0 + s,
          this.gl.TEXTURE_2D,
          this.textures[s].texture,
          0
          /* level */
        );
      this.depthTexture ? (this.depthTexture.width = n, this.depthTexture.height = l, this.depthTexture.needsUpdate = !0, this.depthTexture.update(), this.gl.framebufferTexture2D(
        this.target,
        this.gl.DEPTH_ATTACHMENT,
        this.gl.TEXTURE_2D,
        this.depthTexture.texture,
        0
        /* level */
      )) : (this.depthBuffer && (this.gl.bindRenderbuffer(this.gl.RENDERBUFFER, this.depthBuffer), this.gl.renderbufferStorage(this.gl.RENDERBUFFER, this.gl.DEPTH_COMPONENT16, n, l)), this.stencilBuffer && (this.gl.bindRenderbuffer(this.gl.RENDERBUFFER, this.stencilBuffer), this.gl.renderbufferStorage(this.gl.RENDERBUFFER, this.gl.STENCIL_INDEX8, n, l)), this.depthStencilBuffer && (this.gl.bindRenderbuffer(this.gl.RENDERBUFFER, this.depthStencilBuffer), this.gl.renderbufferStorage(this.gl.RENDERBUFFER, this.gl.DEPTH_STENCIL, n, l))), this.gl.renderer.bindFramebuffer({ target: this.target });
    }
  }
}
class FT extends nb {
  constructor(n, { attributes: l = {} } = {}) {
    Object.assign(l, {
      position: { size: 2, data: new Float32Array([-1, -1, 3, -1, -1, 3]) },
      uv: { size: 2, data: new Float32Array([0, 0, 2, 0, 0, 2]) }
    }), super(n, l);
  }
}
const Nv = {
  plasma: {
    color: "#F25BD0",
    strands: 6,
    crackle: 0.85,
    flares: 0.65,
    glow: 0.9,
    sparks: 0.6,
    particleCount: 15e3,
    fill: 0.5,
    motion: "rise",
    particleShape: "square",
    depth: 0.6,
    sway: 0.5,
    twinkle: 0.5,
    haze: 0.7,
    dustSpeed: 1
  },
  aurora: {
    color: "#5CFFC8",
    strands: 5,
    crackle: 0.6,
    flares: 0.5,
    glow: 0.8,
    sparks: 0.45,
    particleCount: 15e3,
    fill: 0.5,
    motion: "rise",
    particleShape: "square",
    depth: 0.6,
    sway: 0.5,
    twinkle: 0.5,
    haze: 0.7,
    dustSpeed: 1
  },
  nebula: {
    color: "#9478FF",
    strands: 6,
    crackle: 1,
    flares: 0.5,
    glow: 0.9,
    sparks: 0.6,
    particleCount: 18e3,
    fill: 0.45,
    motion: "rise",
    particleShape: "square",
    depth: 0.5,
    sway: 0.4,
    twinkle: 0.6,
    haze: 0.8,
    dustSpeed: 1.2
  },
  ember: {
    color: "#FF8A2A",
    strands: 5,
    crackle: 0.9,
    flares: 0.8,
    glow: 1,
    sparks: 0.8,
    particleCount: 12e3,
    fill: 0.35,
    motion: "rise",
    particleShape: "round",
    depth: 0.7,
    sway: 0.3,
    twinkle: 0.7,
    haze: 0.9,
    dustSpeed: 1.6
  },
  frost: {
    color: "#BFE6FF",
    strands: 3,
    crackle: 0.3,
    flares: 0.3,
    glow: 0.6,
    sparks: 0.2,
    particleCount: 16e3,
    fill: 0.6,
    motion: "fall",
    particleShape: "round",
    depth: 0.8,
    sway: 0.4,
    twinkle: 0.4,
    haze: 0.5,
    dustSpeed: 0.7
  },
  solar: {
    color: "#FFD36E",
    strands: 6,
    crackle: 0.7,
    flares: 1,
    glow: 1.1,
    sparks: 0.5,
    particleCount: 15e3,
    fill: 0.55,
    motion: "orbit",
    particleShape: "square",
    depth: 0.6,
    sway: 0.7,
    twinkle: 0.5,
    haze: 0.8,
    dustSpeed: 1
  },
  eclipse: {
    color: "#FFFFFF",
    strands: 4,
    crackle: 0.5,
    flares: 0.4,
    glow: 0.7,
    sparks: 0.35,
    particleCount: 14e3,
    fill: 0.5,
    motion: "drift",
    particleShape: "square",
    depth: 0.7,
    sway: 0.5,
    twinkle: 0.5,
    haze: 0.5,
    dustSpeed: 0.8
  },
  abyss: {
    color: "#3F7BFF",
    strands: 5,
    crackle: 0.55,
    flares: 0.6,
    glow: 0.9,
    sparks: 0.4,
    particleCount: 2e4,
    fill: 0.8,
    motion: "orbit",
    particleShape: "round",
    depth: 0.8,
    sway: 0.8,
    twinkle: 0.5,
    haze: 0.6,
    dustSpeed: 0.9
  }
}, HT = { rise: 0, fall: 1, drift: 2, orbit: 3 }, qT = { square: 0, round: 1 }, rb = 8, sh = 4, GT = 4e4, Ol = 256, jT = 45e5, XT = 2.2, YT = 7, Xu = [1, 1, 1], oh = [0, 0, 0], qn = (a, n, l) => Math.min(Math.max(a, n), l), $i = (a, n, l) => {
  const s = qn((l - a) / (n - a), 0, 1);
  return s * s * (3 - 2 * s);
}, Bv = (a) => 1 - Math.pow(1 - a, 3), es = (a, n, l) => a.map((s, u) => s + (n[u] - s) * l), kv = (a) => a - Math.PI * 2 * Math.floor((a + Math.PI) / (Math.PI * 2)), VT = (a, n) => {
  try {
    const l = document.createElement("canvas").getContext("2d");
    if (!l) return n;
    l.fillStyle = "#000000", l.fillStyle = a;
    const s = l.fillStyle;
    if (s.startsWith("#")) {
      const f = parseInt(s.slice(1), 16);
      return [(f >> 16 & 255) / 255, (f >> 8 & 255) / 255, (f & 255) / 255];
    }
    const u = s.match(/[\d.]+/g);
    return !u || u.length < 3 ? n : [Number(u[0]) / 255, Number(u[1]) / 255, Number(u[2]) / 255];
  } catch {
    return n;
  }
}, PT = (a) => a <= 0.04045 ? a / 12.92 : Math.pow((a + 0.055) / 1.055, 2.4), IT = (a) => a <= 31308e-7 ? a * 12.92 : 1.055 * Math.pow(a, 1 / 2.4) - 0.055, uo = (a) => {
  const [n, l, s] = a.map(PT), u = Math.cbrt(0.4122214708 * n + 0.5363325363 * l + 0.0514459929 * s), f = Math.cbrt(0.2119034982 * n + 0.6806995451 * l + 0.1073969566 * s), d = Math.cbrt(0.0883024619 * n + 0.2817188376 * l + 0.6299787005 * s);
  return [
    0.2104542553 * u + 0.793617785 * f - 0.0040720468 * d,
    1.9779984951 * u - 2.428592205 * f + 0.4505937099 * d,
    0.0259040371 * u + 0.7827717662 * f - 0.808675766 * d
  ];
}, $h = ([a, n, l]) => {
  const s = Math.pow(a + 0.3963377774 * n + 0.2158037573 * l, 3), u = Math.pow(a - 0.1055613458 * n - 0.0638541728 * l, 3), f = Math.pow(a - 0.0894841775 * n - 1.291485548 * l, 3);
  return [
    4.0767416621 * s - 3.3077115913 * u + 0.2309699292 * f,
    -1.2684380046 * s + 2.6097574011 * u - 0.3413193965 * f,
    -0.0041960863 * s - 0.7034186147 * u + 1.707614701 * f
  ].map((d) => qn(IT(qn(d, 0, 1)), 0, 1));
}, Lv = (a, n, l) => $h(es(uo(a), uo(n), l)), Kr = (a, n, l, s) => {
  const [u, f, d] = uo(a), h = Math.hypot(f, d) * s, m = Math.atan2(d, f) + n * Math.PI / 180;
  return $h([qn(u + l, 0, 1), h * Math.cos(m), h * Math.sin(m)]);
}, gi = (a, n, l, s) => {
  const [, u, f] = uo(a), d = Math.max(Math.hypot(u, f) * s, 0.02), h = Math.atan2(f, u) + n * Math.PI / 180;
  return $h([qn(l, 0, 1), d * Math.cos(h), d * Math.sin(h)]);
}, QT = (a, n) => {
  if (n) {
    const l = gi(a, 0, Math.min(uo(a)[0], 0.62), 1.15);
    return {
      rim: l,
      rimHot: l,
      rimMid: l,
      rimDeep: gi(a, 0, 0.72, 0.8),
      spark: gi(a, 0, 0.6, 1.2),
      sparkGlow: gi(a, 0, 0.78, 0.8),
      haze: gi(a, 0, 0.8, 0.6),
      edge: gi(a, 0, 0.72, 0.8),
      tones: [
        gi(a, 0, 0.56, 1.1),
        gi(a, 16, 0.6, 1.05),
        gi(a, -16, 0.5, 1.1),
        gi(a, 0, 0.66, 0.9),
        gi(a, 0, 0.74, 0.7)
      ]
    };
  }
  return {
    rim: a,
    rimHot: es(a, Xu, 0.72),
    rimMid: es(a, oh, 0.15),
    rimDeep: es(a, oh, 0.45),
    spark: es(a, Xu, 0.45),
    sparkGlow: Kr(a, 0, -0.15, 1),
    haze: es(a, oh, 0.6),
    edge: Kr(a, 0, -0.3, 0.9),
    tones: [
      Kr(a, 0, -0.06, 1),
      Kr(a, 16, -0.02, 1),
      Kr(a, -16, -0.12, 1.05),
      Kr(Lv(a, Xu, 0.25), 0, 0.04, 1),
      Lv(a, Xu, 0.7)
    ]
  };
}, Jh = (a) => {
  let n = a >>> 0;
  return () => {
    n = n + 1831565813 >>> 0;
    let l = n;
    return l = Math.imul(l ^ l >>> 15, l | 1), l ^= l + Math.imul(l ^ l >>> 7, l | 61), ((l ^ l >>> 14) >>> 0) / 4294967296;
  };
}, ZT = () => {
  const a = Jh(99), n = [
    [6, 12, 0.6, 1.6],
    [18, 34, 1.5, 3.5],
    [40, 70, 3, 7],
    [80, 130, 6, 12]
  ], l = { harmonics: [], rates: [], phases: [], flareHarmonics: [], flareRates: [], flarePhases: [] };
  for (let s = 0; s < rb; s++) {
    n.forEach(([f, d, h, m]) => {
      l.harmonics.push(Math.round(f + a() * (d - f))), l.rates.push((h + a() * (m - h)) * (a() < 0.5 ? -1 : 1)), l.phases.push(a() * Math.PI * 2);
    });
    for (let f = 0; f < 3; f++)
      l.flareHarmonics.push(4 + Math.floor(a() * 6)), l.flareRates.push((0.4 + a() * 0.8) * (a() < 0.5 ? -1 : 1)), l.flarePhases.push(a() * Math.PI * 2);
    const u = s === 0;
    l.flareHarmonics.push(u ? 0.75 : 0.95 + a() * 0.3), l.flareRates.push(u ? 1.15 : 0.8 + a() * 0.2), l.flarePhases.push(u ? 1 : 0.7 + a() * 0.25);
  }
  return l;
}, KT = (a) => {
  const n = Jh(1337), l = Math.max(1, Math.ceil(a / Ol)), s = new Float32Array(Ol * l * 4), u = new Float32Array(Ol * l * 4);
  let f = 0, d = 0;
  for (; f < a && d < a * 80; ) {
    d++;
    let h, m, g;
    if (n() < 0.28) {
      const p = n() * Math.PI * 2, b = 0.87 + Math.sqrt(n()) * 0.105;
      if (h = Math.cos(p) * b, m = Math.sin(p) * b, n() > $i(-0.6, 0.3, -m)) continue;
      const E = n();
      g = E < 0.5 ? 3 : E < 0.8 ? 2 : 1;
    } else {
      h = n() * 2 - 1, m = n() * 2 - 1;
      const p = Math.hypot(h, m);
      if (p > 0.975) continue;
      const b = Math.pow($i(-0.25, 0.85, -m), 1.3), E = $i(0.66, 0.96, p) * $i(-0.7, 0.3, -m), S = Math.max(b, E * 0.9);
      if (n() > 0.012 + 0.988 * S) continue;
      if (S < 0.12) g = 4;
      else {
        const T = n();
        g = T < 0.32 ? 0 : T < 0.52 ? 1 : T < 0.8 ? 2 : 3;
      }
    }
    const y = Math.sqrt(Math.max(0, 0.95 - h * h - m * m));
    s[f * 4] = h, s[f * 4 + 1] = m, s[f * 4 + 2] = (n() * 2 - 1) * y, s[f * 4 + 3] = g, u[f * 4] = g === 4 ? 1.8 : n() < 0.22 ? 2.1 : 1.3, u[f * 4 + 1] = n(), u[f * 4 + 2] = 2.5 + n() * 3.5, u[f * 4 + 3] = 0.16 + n() * 0.26, f++;
  }
  return { home: s, seed: u, count: f, rows: l };
}, uh = `#version 300 es
in vec2 position;
in vec2 uv;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`, e0 = `
uint scramble(uint v) {
  v = v * 747796405u + 2891336453u;
  uint w = ((v >> ((v >> 28u) + 4u)) ^ v) * 277803737u;
  return (w >> 22u) ^ w;
}

float random(uint v) {
  return float(scramble(v)) * (1.0 / 4294967295.0);
}
`, sb = `
uniform float uDustTime;
uniform vec2 uTurn;
uniform float uMotion;
uniform float uFill;

vec3 settle(vec3 p, out float spread) {
  float bend = exp2((0.5 - uFill) * 1.8);
  float h = clamp((p.y + 1.0) * 0.5, 0.0, 1.0);
  float y = 2.0 * pow(h, bend) - 1.0;
  float from = sqrt(max(1.0 - p.y * p.y, 1e-4));
  float to = sqrt(max(1.0 - y * y, 0.0));
  spread = clamp(bend * pow(max(h, 1e-3), bend - 1.0) * to / from, 0.25, 1.0);
  return vec3(p.xz * (to / from), y).xzy;
}

vec3 drift(vec4 home, vec4 seed, uint id, out float life, out float spread) {
  vec3 p = settle(home.xyz, spread);
  float t = uDustTime;
  float u = fract(t / seed.z + seed.y);
  life = sin(3.14159265 * u);
  float travel = seed.w;
  if (uMotion < 0.5) {
    p.y += travel * (u - 0.5);
  } else if (uMotion < 1.5) {
    p.y -= travel * (u - 0.5);
  } else if (uMotion < 2.5) {
    p += 0.045 * vec3(
      sin(t * 0.37 + seed.y * 17.0) + 0.5 * sin(t * 0.83 + seed.z * 5.0),
      sin(t * 0.29 + seed.z * 11.0) + 0.5 * sin(t * 0.61 + seed.w * 7.0),
      sin(t * 0.33 + seed.w * 23.0)
    );
  } else {
    float loop = t * (0.6 + 0.9 * random(id * 7u + 3u)) * (random(id * 7u + 10u) < 0.5 ? -1.0 : 1.0) + seed.y * 6.2831853;
    p.xy += (0.025 + 0.05 * random(id * 7u + 16u)) * vec2(cos(loop), sin(loop));
  }
  float wobble = 0.002 + 0.006 * random(id * 7u + 1u);
  float w1 = 0.8 + 2.4 * random(id * 7u + 2u);
  float w2 = 0.8 + 2.4 * random(id * 7u + 4u);
  p += wobble * vec3(sin(t * w1 + seed.y * 40.0), cos(t * w2 + seed.z * 30.0), sin(t * (w1 + w2) * 0.5 + seed.w * 20.0));
  float cy = cos(uTurn.x);
  float sy = sin(uTurn.x);
  p.xz = mat2(cy, -sy, sy, cy) * p.xz;
  float cx = cos(uTurn.y);
  float sx = sin(uTurn.y);
  p.yz = mat2(cx, -sx, sx, cx) * p.yz;
  return p;
}
`, WT = `#version 300 es
precision highp float;

uniform vec2 uCenter;
uniform float uRadius;
uniform float uDpr;
uniform float uLine;
uniform float uTime;
uniform float uFrame;
uniform float uBins;
uniform float uStrands;
uniform float uCrackle;
uniform float uFlares;
uniform float uGlow;
uniform float uHaze;
uniform float uFill;
uniform float uPresence;
uniform float uUnfold;
uniform float uBloom;
uniform float uInside;
uniform float uEncode;
uniform vec3 uRim;
uniform vec3 uRimHot;
uniform vec3 uRimMid;
uniform vec3 uRimDeep;
uniform vec3 uSpark;
uniform vec3 uSparkGlow;
uniform vec3 uHazeColor;
uniform vec3 uEdgeColor;
uniform vec4 uHeat;
uniform vec4 uHarmonics[8];
uniform vec4 uRates[8];
uniform vec4 uPhases[8];
uniform vec4 uFlareHarmonics[8];
uniform vec4 uFlareRates[8];
uniform vec4 uFlarePhases[8];
uniform vec4 uArcs[4];

out vec4 fragColor;
${e0}
const float PI = 3.14159265;
const float TAU = 6.28318531;
const vec4 AMPS = vec4(0.35, 0.3, 0.22, 0.13);

float bell(float d, float w) {
  float x = d / w;
  return exp(-x * x);
}

float segment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
  return length(pa - ba * h);
}

float pool(vec2 q) {
  float t = length(q - vec2(0.0, mix(-1.0, -0.66, uFill))) / mix(0.8, 1.35, uFill);
  return t < 0.6 ? mix(0.5, 0.22, t / 0.6) : mix(0.22, 0.0, clamp((t - 0.6) / 0.4, 0.0, 1.0));
}

void main() {
  vec2 p = gl_FragCoord.xy / uDpr - uCenter;
  float r = length(p);
  float R = uRadius;
  float theta = atan(p.y, p.x);
  float lift = p.y / max(r, 1e-3);
  float topDim = 1.0 - 0.35 * pow(max(lift, 0.0), 1.5);
  vec3 col = vec3(0.0);
  float hot = 0.0;
  uint frame = uint(uFrame);

  if (r < R) {
    vec2 q = p / R;
    float chord = sqrt(max(1.0 - dot(q, q), 0.0));
    float haze = pool(q) * (0.55 + 0.45 * chord);
    col += uHazeColor * haze * uHaze * uInside;
    float e = length(q - vec2(0.0, 0.2)) / 1.2;
    float edge = 0.5 * pow(smoothstep(0.62, 1.0, e), 1.4);
    col += uEdgeColor * edge * uInside * (0.5 + 0.5 * uHaze);
  }

  float dr = r - R;
  float halo = 1.0 - smoothstep(R * 0.05, R * 0.105, abs(dr - R * 0.0213));
  col += uRimDeep * 0.18 * halo * topDim * uGlow * uBloom;
  col += uRim * 0.12 * bell(dr + R * 0.0383, R * 0.032) * uGlow * uBloom;
  col += uRim * 0.32 * bell(dr, max(R * 0.0117, uLine)) * uPresence * uUnfold;

  float delta = mod(theta - uHeat.x + PI, TAU) - PI;
  float heat = uHeat.z * uHeat.y * exp(-delta * delta / 0.3);
  float crackle = uCrackle + heat * 0.9;
  float amp = R * 0.016 * (0.3 + 1.4 * crackle) * uUnfold;
  float jitterAmp = R * 0.0048 * (0.3 + 1.4 * uCrackle) * uUnfold * (1.0 + heat * 0.3);
  float flareAmp = R * 0.064 * (0.4 + 1.2 * crackle) * uFlares * 1.6 * uUnfold;

  if (abs(dr) < amp * 2.0 + flareAmp + R * 0.3) {
    float step = TAU / uBins;
    float binPos = (theta + PI) / step;
    float bin0 = floor(binPos);
    float binF = binPos - bin0;
    float th0 = bin0 * step - PI;
    float th1 = th0 + step;
    uint b0 = uint(mod(bin0, uBins));
    uint b1 = uint(mod(bin0 + 1.0, uBins));
    float gain = min(1.0, 2.4 / max(uStrands, 1.0));
    for (int k = 0; k < 8; k++) {
      if (float(k) >= uStrands) break;
      vec4 m = uHarmonics[k];
      vec4 lead = uRates[k] * uTime + uPhases[k];
      float wave0 = dot(AMPS, sin(m * th0 + lead));
      float wave1 = dot(AMPS, sin(m * th1 + lead));
      uint salt = uint(k) * 1013u + frame * 7919u;
      vec4 shape = uFlareHarmonics[k];
      vec4 look = uFlareRates[k];
      vec4 tone = uFlarePhases[k];
      float a = amp * shape.w;
      float off0 = a * wave0 + jitterAmp * (random(b0 + salt) - 0.5);
      float off1 = a * wave1 + jitterAmp * (random(b1 + salt) - 0.5);
      float rc = R + mix(off0, off1, binF);
      float grade = (off1 - off0) / (step * max(r, 1.0));
      float d = abs(r - rc) * inversesqrt(1.0 + grade * grade);
      float swell = 0.8 + 0.4 * (0.5 + 0.5 * sin(3.0 * theta + uTime * 0.7 + tone.x * 1.7));
      float width = uLine * look.w * swell * (1.0 + heat * 0.25);
      float core = exp(-d * d / (width * width));
      float sheath = exp(-d * d / (width * width * 3.0));
      float bright = tone.w * (1.0 + heat * 0.45) * uPresence;
      col += (uRimHot * core * 0.8 + uRim * sheath * 0.32) * bright;
      hot += core * bright;
      vec3 fargs = shape.xyz * theta + look.xyz * uTime + tone.xyz;
      float flare = max(0.0, (sin(fargs.x) + sin(fargs.y) + sin(fargs.z)) / 3.0);
      flare = (flare * flare + heat * 0.35) * flareAmp;
      float dw = abs(r - rc - flare);
      float dm = abs(r - rc - flare * 0.6);
      float dn = abs(r - rc - flare * 0.25);
      vec3 glow = uRimDeep * (0.07 * bell(dw, R * 0.09) + 0.16 * bell(dw, R * 0.05));
      glow += uRimMid * 0.28 * bell(dm, R * 0.027) + uRim * 0.38 * bell(dn, R * 0.013);
      col += glow * gain * topDim * uGlow * uBloom * (1.0 + heat * 1.4);
    }
  }

  for (int i = 0; i < 4; i++) {
    vec4 arc = uArcs[i];
    if (arc.w <= 0.002) continue;
    float mid = arc.x + arc.y * 0.5;
    vec2 center = R * 0.93 * vec2(cos(mid), sin(mid));
    if (distance(p, center) > R * (abs(arc.y) * 0.6 + 0.1) + 12.0) continue;
    float ar = R * 0.955;
    vec2 a0 = ar * vec2(cos(arc.x), sin(arc.x));
    vec2 a2 = ar * vec2(cos(arc.x + arc.y), sin(arc.x + arc.y));
    vec2 a1 = R * (0.955 - arc.z) * vec2(cos(mid), sin(mid));
    float dmin = 1e5;
    float along = 0.0;
    vec2 prev = a0;
    for (int s = 1; s <= 10; s++) {
      float u = float(s) / 10.0;
      vec2 b = mix(mix(a0, a1, u), mix(a1, a2, u), u);
      vec2 pa = p - prev;
      vec2 ba = b - prev;
      float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
      float dist = length(pa - ba * h);
      if (dist < dmin) {
        dmin = dist;
        along = (float(s) - 1.0 + h) / 10.0;
      }
      prev = b;
    }
    float taper = sqrt(max(sin(PI * along), 0.0));
    float arcWidth = uLine * (0.55 + 0.6 * taper);
    float arcCore = exp(-dmin * dmin / (arcWidth * arcWidth));
    float arcGlow = exp(-dmin * dmin / (arcWidth * arcWidth * 12.0));
    col += (uSpark * 0.95 * arcCore + uSparkGlow * 0.4 * arcGlow) * arc.w * taper;
    hot += arcCore * arc.w * taper * 0.6;
  }

  fragColor = vec4(col, hot) * uEncode;
}
`, $T = `#version 300 es
precision highp float;

in float aIndex;

uniform sampler2D tHome;
uniform sampler2D tSeed;
uniform sampler2D tOffset;
uniform float uStirred;
uniform vec2 uCenter;
uniform vec2 uViewport;
uniform float uRadius;
uniform float uDpr;
uniform float uDepth;
uniform float uTwinkle;
uniform float uPointScale;
uniform float uReveal;
uniform float uEncode;
uniform vec3 uTones[5];
uniform vec3 uRimTone;

out vec3 vColor;
out float vSize;
${e0}
${sb}
void main() {
  ivec2 cell = ivec2(int(mod(aIndex, ${Ol}.0)), int(floor(aIndex / ${Ol}.0)));
  uint id = uint(aIndex);
  vec4 home = texelFetch(tHome, cell, 0);
  vec4 seed = texelFetch(tSeed, cell, 0);
  float life;
  float spread;
  vec3 p = drift(home, seed, id, life, spread);
  if (uStirred > 0.5) p += texelFetch(tOffset, cell, 0).xyz;
  float len = length(p);
  float inside = 1.0 - smoothstep(0.955, 0.985, length(p.xy));
  if (len > 0.975) p *= 0.975 / len;

  float front = p.z * 0.5 + 0.5;
  float depthSize = mix(1.0, 0.7 + 0.6 * front, uDepth);
  float depthLight = mix(1.0, 0.35 + 0.8 * front, uDepth);
  float blink = sin(uDustTime * (2.0 + 6.0 * random(id * 7u + 5u)) + random(id * 7u + 6u) * 6.2831853);
  float twinkle = mix(1.0, smoothstep(-0.9, -0.6, blink), uTwinkle);
  float fade = smoothstep(0.04, 0.12, life);
  float order = (home.y + 1.0) * 0.5 * 0.55 + random(id * 7u + 8u) * 0.25;
  float reveal = smoothstep(order, order + 0.2, uReveal * 1.0);
  float alpha = random(id * 7u + 9u) < 0.5 || home.w > 3.5 ? 1.0 : 0.6;

  float size = seed.x * uPointScale * (0.35 + 0.95 * life) * depthSize * mix(0.5, 1.0, reveal);
  vec2 screen = uCenter + p.xy * uRadius;
  gl_Position = vec4(screen / uViewport * 2.0 - 1.0, 0.0, 1.0);
  float px = size * uDpr;
  gl_PointSize = px + 2.0;
  vSize = px;

  int tone = int(home.w + 0.5);
  float rimLit = smoothstep(0.8, 0.97, length(p.xy));
  vec3 color = uTones[tone] + uRimTone * rimLit * rimLit * 0.12;
  vColor = color * alpha * fade * twinkle * depthLight * reveal * inside * sqrt(spread) * uEncode;
}
`, JT = `#version 300 es
precision highp float;

uniform float uShape;

in vec3 vColor;
in float vSize;

out vec4 fragColor;

void main() {
  vec2 q = (gl_PointCoord - 0.5) * (vSize + 2.0);
  float half_ = max(vSize * 0.5, 0.5);
  float cover;
  if (uShape < 0.5) {
    vec2 c = clamp(half_ - abs(q) + 0.5, 0.0, 1.0);
    cover = c.x * c.y;
  } else {
    cover = clamp(half_ - length(q) + 0.5, 0.0, 1.0);
  }
  if (cover <= 0.0) discard;
  fragColor = vec4(vColor * cover, 0.0);
}
`, e4 = `#version 300 es
precision highp float;

uniform sampler2D tHome;
uniform sampler2D tSeed;
uniform sampler2D tOffset;
uniform sampler2D tVelocity;
uniform float uDt;
uniform float uReset;
uniform vec4 uBrush;
uniform float uBrushPower;
uniform vec4 uKick;

layout(location = 0) out vec4 outOffset;
layout(location = 1) out vec4 outVelocity;
${e0}
${sb}
vec3 swirl(vec3 p) {
  float t = uDustTime * 0.15;
  vec3 a = vec3(1.7, 1.9, 1.5) * p.yzx + vec3(t, 1.2, 2.1);
  vec3 b = vec3(2.3, 2.1, 2.7) * p.zxy + vec3(0.4, t * 1.3, 0.9);
  vec3 ca = cos(a) * vec3(1.7, 1.9, 1.5);
  vec3 cb = cos(b) * vec3(2.3, 2.1, 2.7);
  return vec3(ca.z - cb.x, cb.y - ca.x, ca.y - cb.z);
}

void main() {
  ivec2 cell = ivec2(gl_FragCoord.xy);
  if (uReset > 0.5) {
    outOffset = vec4(0.0);
    outVelocity = vec4(0.0);
    return;
  }
  uint id = uint(cell.y * ${Ol} + cell.x);
  vec4 home = texelFetch(tHome, cell, 0);
  vec4 seed = texelFetch(tSeed, cell, 0);
  vec3 o = texelFetch(tOffset, cell, 0).xyz;
  vec3 v = texelFetch(tVelocity, cell, 0).xyz;
  float life;
  float spread;
  vec3 base = drift(home, seed, id, life, spread);
  vec3 p = base + o;

  float k = mix(0.8, 2.2, random(id * 7u + 11u));
  vec3 acc = -k * o - 1.5 * sqrt(k) * v;

  vec2 gap = p.xy - uBrush.xy;
  float touch = exp(-dot(gap, gap) / 0.07) * uBrushPower;
  acc += (vec3(uBrush.zw, 0.0) - v) * touch * 14.0;
  float pace = length(v);
  if (pace > 1e-4) {
    vec3 heading = v / pace;
    vec3 curl = swirl(p * 1.6);
    acc += (curl - heading * dot(curl, heading)) * min(pace, 2.0) * 1.8;
  }

  if (uKick.z > 0.0) {
    vec3 jolt = vec3(random(id * 7u + 12u), random(id * 7u + 13u), random(id * 7u + 14u)) - 0.5;
    float near = exp(-dot(p.xy - uKick.xy, p.xy - uKick.xy) / 0.4);
    vec3 spinKick = vec3(-p.z, 0.0, p.x) * 0.9;
    vec3 lift = vec3(0.0, 0.5 + 0.8 * random(id * 7u + 15u), 0.0) * (0.3 + 0.7 * smoothstep(0.2, -0.8, p.y));
    v += (jolt * 0.8 + spinKick + lift) * uKick.z * (0.4 + 0.45 * near);
  }

  v += acc * uDt;
  o += v * uDt;
  vec3 q = base + o;
  float len = length(q);
  if (len > 0.97) {
    vec3 n = q / len;
    o -= n * (len - 0.97);
    v -= n * max(dot(v, n), 0.0) * 1.5;
  }
  outOffset = vec4(o, 1.0);
  outVelocity = vec4(v, 1.0);
}
`, t4 = `#version 300 es
precision highp float;

uniform sampler2D tScene;
uniform float uLight;
uniform float uDecode;

in vec2 vUv;
out vec4 fragColor;

vec3 soften(vec3 x) {
  vec3 over = max(x - 0.6, 0.0);
  return min(x, 0.6) + 0.4 * (1.0 - exp(-over / 0.4));
}

void main() {
  vec4 scene = texture(tScene, vUv) * uDecode;
  vec3 light = max(scene.rgb, 0.0);
  float peak = max(light.r, max(light.g, light.b));
  if (uLight > 0.5) {
    vec3 hue = light / max(peak, 1e-4);
    float cover = 1.0 - exp(-peak * 2.4);
    vec3 ink = hue * mix(0.92, 0.72, cover);
    float core = clamp(scene.a * 0.7, 0.0, 1.0) * cover;
    vec3 tint = mix(vec3(1.0), hue, 0.22);
    fragColor = vec4(tint * core + ink * cover * (1.0 - core), core + cover * (1.0 - core));
    return;
  }
  light += vec3(max(peak - 1.8, 0.0) * 0.25);
  vec3 shown = soften(light);
  fragColor = vec4(shown, max(shown.r, max(shown.g, shown.b)));
}
`, n4 = ({
  preset: a = "plasma",
  color: n,
  theme: l = "dark",
  size: s = 0.7,
  strands: u,
  crackle: f,
  flares: d,
  glow: h,
  sparks: m,
  particleCount: g,
  fill: y,
  motion: p,
  particleShape: b,
  depth: E,
  sway: S,
  twinkle: T,
  haze: w,
  speed: R = 1,
  dustSpeed: C,
  interactive: O = !0,
  hoverStrength: _ = 0.7,
  intro: B = !0,
  paused: G = !1,
  className: P = "",
  style: H
}) => {
  const me = xe.useRef(null), Ee = xe.useRef(null), K = xe.useRef(null), X = Nv[a] || Nv.plasma, Y = (L, I) => L ?? X[I], U = Y(n, "color"), ae = xe.useMemo(() => {
    const L = l === "light";
    return { light: L, palette: QT(VT(U, [0.95, 0.36, 0.82]), L) };
  }, [U, l]);
  return xe.useEffect(() => {
    var L;
    Ee.current = {
      ...ae,
      size: s,
      strands: Y(u, "strands"),
      crackle: Y(f, "crackle"),
      flares: Y(d, "flares"),
      glow: Y(h, "glow"),
      sparks: Y(m, "sparks"),
      particleCount: Y(g, "particleCount"),
      fill: Y(y, "fill"),
      motion: Y(p, "motion"),
      particleShape: Y(b, "particleShape"),
      depth: Y(E, "depth"),
      sway: Y(S, "sway"),
      twinkle: Y(T, "twinkle"),
      haze: Y(w, "haze"),
      dustSpeed: Y(C, "dustSpeed"),
      speed: R,
      interactive: O,
      hoverStrength: _,
      intro: B,
      paused: G
    }, (L = K.current) == null || L.call(K);
  }), xe.useEffect(() => {
    var ea, wa;
    const L = me.current;
    if (!L) return;
    const I = new H5({ alpha: !0, premultipliedAlpha: !0, antialias: !1, depth: !1 }), q = I.gl;
    if (!I.isWebgl2) {
      (ea = q.getExtension("WEBGL_lose_context")) == null || ea.loseContext();
      return;
    }
    const se = q.canvas;
    se.style.display = "block", se.style.width = "100%", se.style.height = "100%", se.setAttribute("aria-hidden", "true"), L.appendChild(se);
    const ue = !!q.getExtension("EXT_color_buffer_float"), Ge = ue || !!q.getExtension("EXT_color_buffer_half_float"), Z = Ge ? 1 : 0.25, Ae = new FT(q), z = new sc(q), W = ZT(), k = new Dv(q, {
      width: 1,
      height: 1,
      depth: !1,
      type: Ge ? q.HALF_FLOAT : q.UNSIGNED_BYTE,
      format: q.RGBA,
      internalFormat: Ge ? q.RGBA16F : q.RGBA,
      minFilter: q.NEAREST,
      magFilter: q.NEAREST
    }), we = new Array(sh * 4).fill(0), ve = {
      uCenter: { value: [0, 0] },
      uRadius: { value: 1 },
      uDpr: { value: 1 },
      uLine: { value: 0.6 },
      uTime: { value: 0 },
      uFrame: { value: 0 },
      uBins: { value: 420 },
      uStrands: { value: 5 },
      uCrackle: { value: 0.6 },
      uFlares: { value: 0.5 },
      uGlow: { value: 0.8 },
      uHaze: { value: 0.7 },
      uFill: { value: 0.5 },
      uPresence: { value: 0 },
      uUnfold: { value: 0 },
      uBloom: { value: 0 },
      uInside: { value: 0 },
      uEncode: { value: Z },
      uRim: { value: [1, 1, 1] },
      uRimHot: { value: [1, 1, 1] },
      uRimMid: { value: [1, 1, 1] },
      uRimDeep: { value: [1, 1, 1] },
      uSpark: { value: [1, 1, 1] },
      uSparkGlow: { value: [1, 1, 1] },
      uHazeColor: { value: [0, 0, 0] },
      uEdgeColor: { value: [0, 0, 0] },
      uHeat: { value: [0, 0, 0, 0] },
      uHarmonics: { value: W.harmonics },
      uRates: { value: W.rates },
      uPhases: { value: W.phases },
      uFlareHarmonics: { value: W.flareHarmonics },
      uFlareRates: { value: W.flareRates },
      uFlarePhases: { value: W.flarePhases },
      uArcs: { value: we }
    }, _e = {
      uDustTime: { value: 0 },
      uTurn: { value: [0, 0] },
      uMotion: { value: 0 },
      uFill: ve.uFill,
      tHome: { value: z },
      tSeed: { value: z }
    }, Oe = {
      ..._e,
      tOffset: { value: z },
      uStirred: { value: 0 },
      uCenter: ve.uCenter,
      uViewport: { value: [1, 1] },
      uRadius: ve.uRadius,
      uDpr: ve.uDpr,
      uDepth: { value: 0.6 },
      uTwinkle: { value: 0.5 },
      uPointScale: { value: 1 },
      uReveal: { value: 0 },
      uEncode: { value: Z },
      uTones: { value: new Array(15).fill(1) },
      uRimTone: { value: [1, 1, 1] },
      uShape: { value: 0 }
    }, he = {
      ..._e,
      tOffset: { value: z },
      tVelocity: { value: z },
      uDt: { value: 0.016 },
      uReset: { value: 1 },
      uBrush: { value: [0, 0, 0, 0] },
      uBrushPower: { value: 0 },
      uKick: { value: [0, 0, 0, 0] }
    }, Ce = {
      tScene: { value: k.texture },
      uLight: { value: 0 },
      uDecode: { value: 1 / Z }
    }, Ze = (st) => (st.setBlendFunc(q.ONE, q.ONE), st), ce = new ju(q, {
      geometry: Ae,
      program: Ze(
        new Gu(q, {
          vertex: uh,
          fragment: WT,
          uniforms: ve,
          transparent: !0,
          depthTest: !1,
          depthWrite: !1
        })
      )
    }), _t = Ze(
      new Gu(q, {
        vertex: $T,
        fragment: JT,
        uniforms: Oe,
        transparent: !0,
        depthTest: !1,
        depthWrite: !1
      })
    ), Et = Ge ? new ju(q, {
      geometry: Ae,
      program: new Gu(q, {
        vertex: uh,
        fragment: e4,
        uniforms: he,
        depthTest: !1,
        depthWrite: !1
      })
    }) : null, At = new ju(q, {
      geometry: Ae,
      program: new Gu(q, {
        vertex: uh,
        fragment: t4,
        uniforms: Ce,
        depthTest: !1,
        depthWrite: !1
      })
    }), je = (st) => {
      st && (q.deleteFramebuffer(st.buffer), st.textures.forEach((Ne) => q.deleteTexture(Ne.texture)));
    }, et = (st) => new Dv(q, {
      width: Ol,
      height: st,
      color: 2,
      depth: !1,
      type: ue ? q.FLOAT : q.HALF_FLOAT,
      format: q.RGBA,
      internalFormat: ue ? q.RGBA32F : q.RGBA16F,
      minFilter: q.NEAREST,
      magFilter: q.NEAREST
    }), dt = (st, Ne) => new sc(q, {
      image: st,
      width: Ol,
      height: Ne,
      type: q.FLOAT,
      format: q.RGBA,
      internalFormat: q.RGBA32F,
      minFilter: q.NEAREST,
      magFilter: q.NEAREST,
      generateMipmaps: !1,
      flipY: !1
    });
    let fe = null;
    const He = () => {
      fe && (fe.mesh.geometry.remove(), q.deleteTexture(fe.home.texture), q.deleteTexture(fe.seed.texture), je(fe.read), je(fe.write), fe = null);
    }, Le = () => {
      !Et || !fe || !fe.read || !fe.write || (he.tOffset.value = z, he.tVelocity.value = z, he.uReset.value = 1, I.render({ scene: Et, target: fe.read, clear: !1 }), I.render({ scene: Et, target: fe.write, clear: !1 }), he.uReset.value = 0);
    }, qe = (st) => {
      const Ne = qn(Math.round(st / 100) * 100, 0, GT);
      if (fe && fe.requested === Ne) return;
      if (He(), !Ne) {
        fe = null;
        return;
      }
      const ct = KT(Ne), ut = new Float32Array(ct.count);
      for (let Kn = 0; Kn < ct.count; Kn++) ut[Kn] = Kn;
      const lt = new nb(q, { aIndex: { size: 1, data: ut } });
      fe = {
        requested: Ne,
        rows: ct.rows,
        home: dt(ct.home, ct.rows),
        seed: dt(ct.seed, ct.rows),
        mesh: new ju(q, { mode: q.POINTS, geometry: lt, program: _t }),
        read: Et ? et(ct.rows) : null,
        write: Et ? et(ct.rows) : null
      }, _e.tHome.value = fe.home, _e.tSeed.value = fe.seed, Le(), de = 0;
    }, tt = ((wa = window.matchMedia) == null ? void 0 : wa.call(window, "(prefers-reduced-motion: reduce)").matches) ?? !1, it = Jh(913);
    let ht = 1, gt = 1, mt = 0, zt = performance.now(), qt = 0, mn = 0, Zt = 0, Gt = 0, gn = !0, pn = !0, $t = 0, de = 0, Xe = 0, Ye = null, St = 0.3;
    const Ot = [], nt = { x: 0, y: 0, inside: !1, fresh: !0 }, Ve = { angle: 0, velocity: 0, power: 0, near: 0 }, oe = { x: 0, y: 0, vx: 0, vy: 0 }, be = { x: 0, y: 0, vx: 0, vy: 0 };
    let Qe = !1;
    const vt = () => {
      ht = Math.max(1, L.clientWidth), gt = Math.max(1, L.clientHeight), I.dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(jT / (ht * gt))), I.setSize(ht, gt), k.setSize(q.canvas.width, q.canvas.height);
    }, Mt = () => {
      Qe = !0, Kt();
    }, kt = (st, Ne) => {
      Ot.length >= sh || Ot.push({
        start: st,
        span: (0.05 + it() * 0.07) * (it() < 0.5 ? -1 : 1),
        curl: 0.02 + it() * 0.04,
        life: 0,
        duration: 0.2 + it() * 0.2,
        drift: (it() - 0.5) * 0.3,
        strength: Ne
      });
    }, De = (st) => {
      if (mt = 0, Qe && (Qe = !1, vt()), !pn) return;
      const Ne = Ee.current, ct = Math.min(0.05, Math.max(1 / 240, (st - zt) / 1e3));
      if (zt = st, !Ne) return;
      const ut = !Ne.paused && !tt;
      Gt = Ne.intro && !tt ? Math.min(1, Gt + ct / XT) : 1;
      const lt = Bv($i(0, 0.42, Gt)), Kn = Bv($i(0, 0.32, Gt)), Ea = Math.sin(Math.PI * $i(0.22, 0.78, Gt)) * 0.35, pt = Math.max(8, qn(Ne.size, 0.1, 1.5) * Math.min(ht, gt) / 2), la = Ne.interactive && !tt ? qn(Ne.hoverStrength, 0, 1) : 0, ma = nt.x - ht / 2, On = gt / 2 - nt.y, M = Math.hypot(ma, On), A = nt.inside ? la : 0;
      Ve.power < 0.02 && (Ve.angle = Math.atan2(On, ma), Ve.velocity = 0);
      const J = kv(Math.atan2(On, ma) - Ve.angle);
      Ve.velocity += (120 * J - 19 * Ve.velocity) * ct, Ve.angle = kv(Ve.angle + Ve.velocity * ct), Ve.power += (A - Ve.power) * (1 - Math.exp(-ct / (A > Ve.power ? 0.3 : 0.55)));
      const ee = Math.exp(-Math.pow((M - pt) / (pt * 0.45), 2));
      Ve.near += (ee - Ve.near) * (1 - Math.exp(-ct / 0.15)), $t *= Math.exp(-ct / 0.7);
      const N = ma / pt, te = On / pt;
      Math.hypot(N - oe.x, te - oe.y) > 0.6 && (nt.fresh = !0), nt.fresh && (oe.x = N, oe.y = te, oe.vx = 0, oe.vy = 0, nt.fresh = !1);
      const le = 1 - Math.exp(-ct / 0.05);
      oe.vx += ((N - oe.x) / ct - oe.vx) * le, oe.vy += ((te - oe.y) / ct - oe.vy) * le, oe.x = N, oe.y = te;
      const ye = Math.hypot(oe.vx, oe.vy), Me = ye > 4 ? 4 / ye : 1, Te = Math.exp(-Math.max(0, Math.hypot(N, te) - 1) * 6), Re = nt.inside ? la * Te * lt : 0;
      if (Xe = Xe * Math.exp(-ct / 1.2) + Re * Math.min(ye, 4) * ct, ut) {
        const en = 1 + $t * 0.6 + Ve.power * Ve.near * 0.3, Dt = ct * Math.max(0, Ne.speed) * 2 * en;
        qt += Dt, mn += ct * Math.max(0, Ne.dustSpeed) * (1 + $t * 0.4), Zt += ct * Math.max(0, Ne.dustSpeed);
        const Gn = qn(Ne.crackle + $t * 0.5, 0, 1.5);
        if (Ne.sparks > 0.01 && Gt > 0.55 && (St -= Dt * Ne.sparks * 2 * (0.6 + Gn * 0.6), St <= 0)) {
          const Wn = Ve.power * Ve.near, bt = it() < Wn * 0.7 ? Ve.angle + (it() - 0.5) * 0.8 : it() < 0.7 ? Math.PI / 2 + (it() - 0.5) * 1.5 : it() * Math.PI * 2;
          kt(bt, 0.8 + Wn * 0.6 + $t * 0.4), St = 0.15 + it() * 0.6;
        }
        for (let Wn = Ot.length - 1; Wn >= 0; Wn--) {
          const bt = Ot[Wn];
          bt.life += Dt, bt.start += bt.drift * Dt, bt.life >= bt.duration && Ot.splice(Wn, 1);
        }
      } else
        Ot.length = 0;
      for (let en = 0; en < sh; en++) {
        const Dt = Ot[en];
        we[en * 4] = Dt ? Dt.start : 0, we[en * 4 + 1] = Dt ? Dt.span : 0, we[en * 4 + 2] = Dt ? Dt.curl : 0, we[en * 4 + 3] = Dt ? Math.sin(Math.PI * Dt.life / Dt.duration) * Dt.strength : 0;
      }
      qe(Ne.particleCount);
      const ze = Ne.palette;
      ve.uCenter.value = [ht / 2, gt / 2], ve.uRadius.value = pt, ve.uDpr.value = I.dpr, ve.uLine.value = Math.max(0.6, pt * 35e-4), ve.uTime.value = qt, ve.uFrame.value = Math.floor(qt * 24) % 1e5, ve.uBins.value = qn(Math.round(Math.PI * 2 * pt / 2.6), 240, 900), ve.uStrands.value = Math.round(qn(Ne.strands, 1, rb)), ve.uCrackle.value = qn(Ne.crackle, 0, 1) + $t * 0.5 + Ea, ve.uFlares.value = qn(Ne.flares, 0, 1), ve.uGlow.value = qn(Ne.glow, 0, 2) * (1 + $t * 0.5 + Ea) * (Ne.light ? 0.35 : 1), ve.uHaze.value = qn(Ne.haze, 0, 2) * (Ne.light ? 0.6 : 1), ve.uFill.value = qn(Ne.fill, 0, 1), ve.uPresence.value = lt, ve.uUnfold.value = Kn, ve.uBloom.value = lt * lt, ve.uInside.value = $i(0.2, 0.95, Gt), ve.uRim.value = ze.rim, ve.uRimHot.value = ze.rimHot, ve.uRimMid.value = ze.rimMid, ve.uRimDeep.value = ze.rimDeep, ve.uSpark.value = ze.spark, ve.uSparkGlow.value = ze.sparkGlow, ve.uHazeColor.value = ze.haze, ve.uEdgeColor.value = ze.edge, ve.uHeat.value = [Ve.angle, Ve.near, Ve.power * lt, 0], _e.uDustTime.value = mn;
      const Ue = nt.inside ? la * lt : 0, Ke = qn(N, -1.6, 1.6) * Ue, at = qn(te, -1.6, 1.6) * Ue;
      be.vx += (40 * (Ke - be.x) - 11 * be.vx) * ct, be.vy += (40 * (at - be.y) - 11 * be.vy) * ct, be.x += be.vx * ct, be.y += be.vy * ct;
      const Yt = qn(Ne.sway, 0, 1);
      _e.uTurn.value = [
        Yt * 0.42 * Math.sin(Zt * 0.23) + be.x * 0.3,
        Yt * 0.12 * Math.sin(Zt * 0.17 + 1.3) - be.y * 0.16
      ], _e.uMotion.value = HT[Ne.motion] ?? 0, Oe.uViewport.value = [ht, gt], Oe.uDepth.value = qn(Ne.depth, 0, 1), Oe.uTwinkle.value = qn(Ne.twinkle, 0, 1), Oe.uPointScale.value = Math.max(1, pt / 491), Oe.uReveal.value = $i(0.18, 1, Gt), Oe.uTones.value = ze.tones.flat(), Oe.uRimTone.value = ze.rim, Oe.uShape.value = qT[Ne.particleShape] ?? 0;
      const Se = fe;
      Se && Et && (Xe > 2e-3 || Ye) && (de = YT);
      let fn = !1;
      if (Se && Se.read && Se.write && Et && de > 0) {
        he.uDt.value = Math.min(ct, 1 / 30), he.uBrush.value = [oe.x, oe.y, oe.vx * Me, oe.vy * Me], he.uBrushPower.value = Re, he.uKick.value = Ye ? [Ye.x, Ye.y, Ye.strength, 0] : [0, 0, 0, 0], he.tOffset.value = Se.read.textures[0], he.tVelocity.value = Se.read.textures[1], I.render({ scene: Et, target: Se.write, clear: !1 });
        const en = Se.read;
        Se.read = Se.write, Se.write = en, de -= ct, fn = de > 0, fn || (de = 0, Le());
      }
      Ye = null, Oe.uStirred.value = fn ? 1 : 0, Oe.tOffset.value = Se && Se.read ? Se.read.textures[0] : z, q.clearColor(0, 0, 0, 0), I.render({ scene: ce, target: k, clear: !0 }), fe && I.render({ scene: fe.mesh, target: k, clear: !1 }), Ce.uLight.value = Ne.light ? 1 : 0, I.render({ scene: At, clear: !1 });
      const sn = Math.abs(A - Ve.power) > 2e-3 || $t > 2e-3 || de > 0 || Math.abs(Ve.velocity) > 0.01 || Math.hypot(be.vx, be.vy, be.x - Ke, be.y - at) > 1e-3;
      gn && (ut || Gt < 1 || sn) && (mt = requestAnimationFrame(De));
    }, Kt = () => {
      mt || !gn || !pn || (zt = performance.now(), mt = requestAnimationFrame(De));
    }, Xt = (st) => {
      const Ne = L.getBoundingClientRect(), ct = st.clientX - Ne.left, ut = st.clientY - Ne.top;
      return { x: ct, y: ut, inside: ct >= 0 && ut >= 0 && ct <= Ne.width && ut <= Ne.height };
    }, Wt = (st) => {
      const Ne = Xt(st);
      Ne.inside && !nt.inside && (nt.fresh = !0), nt.x = Ne.x, nt.y = Ne.y, nt.inside = Ne.inside, Ne.inside && Kt();
    }, Ct = (st) => {
      const Ne = Ee.current, ct = Xt(st);
      if (!Ne || !Ne.interactive || tt || !ct.inside) return;
      nt.inside || (nt.fresh = !0), nt.x = ct.x, nt.y = ct.y, nt.inside = !0;
      const ut = Math.max(8, qn(Ne.size, 0.1, 1.5) * Math.min(ht, gt) / 2), lt = (ct.x - ht / 2) / ut, Kn = (gt / 2 - ct.y) / ut;
      if (Math.hypot(lt, Kn) > 1.3) return;
      const pt = qn(Ne.hoverStrength, 0, 1);
      Ye = { x: lt, y: Kn, strength: pt * 1.2 }, $t = Math.max($t, pt);
      const la = Math.atan2(Kn, lt);
      kt(la + (it() - 0.5) * 0.5, 1.3), kt(la + Math.PI + (it() - 0.5) * 1.2, 1.1), Kt();
    }, Jt = () => {
      nt.inside = !1, Kt();
    }, yt = (st) => {
      st.relatedTarget || Jt();
    }, $e = (st) => {
      st.pointerType === "touch" && Jt();
    }, an = () => {
      document.hidden || Kt();
    };
    window.addEventListener("pointermove", Wt, { passive: !0 }), window.addEventListener("pointerdown", Ct, { passive: !0 }), window.addEventListener("pointerout", yt, { passive: !0 }), window.addEventListener("pointerup", $e, { passive: !0 }), window.addEventListener("blur", Jt), document.addEventListener("visibilitychange", an);
    const vn = new ResizeObserver(Mt);
    vn.observe(L);
    const Zn = new IntersectionObserver(([st]) => {
      gn = st.isIntersecting, Kt();
    });
    return Zn.observe(L), K.current = Kt, Mt(), () => {
      var st;
      pn = !1, gn = !1, cancelAnimationFrame(mt), vn.disconnect(), Zn.disconnect(), window.removeEventListener("pointermove", Wt), window.removeEventListener("pointerdown", Ct), window.removeEventListener("pointerout", yt), window.removeEventListener("pointerup", $e), window.removeEventListener("blur", Jt), document.removeEventListener("visibilitychange", an), K.current = null, He(), je(k), (st = q.getExtension("WEBGL_lose_context")) == null || st.loseContext(), se.parentNode && se.parentNode.removeChild(se);
    };
  }, []), /* @__PURE__ */ re.jsx("div", { ref: me, className: `crystalized-ball ${P}`.trim(), style: H });
};
function ob(a) {
  var n, l, s = "";
  if (typeof a == "string" || typeof a == "number") s += a;
  else if (typeof a == "object") if (Array.isArray(a)) {
    var u = a.length;
    for (n = 0; n < u; n++) a[n] && (l = ob(a[n])) && (s && (s += " "), s += l);
  } else for (l in a) a[l] && (s && (s += " "), s += l);
  return s;
}
function a4() {
  for (var a, n, l = 0, s = "", u = arguments.length; l < u; l++) (a = arguments[l]) && (n = ob(a)) && (s && (s += " "), s += n);
  return s;
}
const i4 = (a, n) => {
  const l = new Array(a.length + n.length);
  for (let s = 0; s < a.length; s++)
    l[s] = a[s];
  for (let s = 0; s < n.length; s++)
    l[a.length + s] = n[s];
  return l;
}, l4 = (a, n) => ({
  classGroupId: a,
  validator: n
}), ub = (a = /* @__PURE__ */ new Map(), n = null, l) => ({
  nextPart: a,
  validators: n,
  classGroupId: l
}), oc = "-", Uv = [], r4 = "arbitrary..", s4 = (a) => {
  const n = u4(a), {
    conflictingClassGroups: l,
    conflictingClassGroupModifiers: s
  } = a;
  return {
    getClassGroupId: (d) => {
      if (d.startsWith("[") && d.endsWith("]"))
        return o4(d);
      const h = d.split(oc), m = h[0] === "" && h.length > 1 ? 1 : 0;
      return cb(h, m, n);
    },
    getConflictingClassGroupIds: (d, h) => {
      if (h) {
        const m = s[d], g = l[d];
        return m ? g ? i4(g, m) : m : g || Uv;
      }
      return l[d] || Uv;
    }
  };
}, cb = (a, n, l) => {
  if (a.length - n === 0)
    return l.classGroupId;
  const u = a[n], f = l.nextPart.get(u);
  if (f) {
    const g = cb(a, n + 1, f);
    if (g) return g;
  }
  const d = l.validators;
  if (d === null)
    return;
  const h = n === 0 ? a.join(oc) : a.slice(n).join(oc), m = d.length;
  for (let g = 0; g < m; g++) {
    const y = d[g];
    if (y.validator(h))
      return y.classGroupId;
  }
}, o4 = (a) => a.slice(1, -1).indexOf(":") === -1 ? void 0 : (() => {
  const n = a.slice(1, -1), l = n.indexOf(":"), s = n.slice(0, l);
  return s ? r4 + s : void 0;
})(), u4 = (a) => {
  const {
    theme: n,
    classGroups: l
  } = a;
  return c4(l, n);
}, c4 = (a, n) => {
  const l = ub();
  for (const s in a) {
    const u = a[s];
    t0(u, l, s, n);
  }
  return l;
}, t0 = (a, n, l, s) => {
  const u = a.length;
  for (let f = 0; f < u; f++) {
    const d = a[f];
    f4(d, n, l, s);
  }
}, f4 = (a, n, l, s) => {
  if (typeof a == "string") {
    d4(a, n, l);
    return;
  }
  if (typeof a == "function") {
    h4(a, n, l, s);
    return;
  }
  m4(a, n, l, s);
}, d4 = (a, n, l) => {
  const s = a === "" ? n : fb(n, a);
  s.classGroupId = l;
}, h4 = (a, n, l, s) => {
  if (g4(a)) {
    t0(a(s), n, l, s);
    return;
  }
  n.validators === null && (n.validators = []), n.validators.push(l4(l, a));
}, m4 = (a, n, l, s) => {
  const u = Object.entries(a), f = u.length;
  for (let d = 0; d < f; d++) {
    const [h, m] = u[d];
    t0(m, fb(n, h), l, s);
  }
}, fb = (a, n) => {
  let l = a;
  const s = n.split(oc), u = s.length;
  for (let f = 0; f < u; f++) {
    const d = s[f];
    let h = l.nextPart.get(d);
    h || (h = ub(), l.nextPart.set(d, h)), l = h;
  }
  return l;
}, g4 = (a) => "isThemeGetter" in a && a.isThemeGetter === !0, p4 = (a) => {
  if (a < 1)
    return {
      get: () => {
      },
      set: () => {
      }
    };
  let n = 0, l = /* @__PURE__ */ Object.create(null), s = /* @__PURE__ */ Object.create(null);
  const u = (f, d) => {
    l[f] = d, n++, n > a && (n = 0, s = l, l = /* @__PURE__ */ Object.create(null));
  };
  return {
    get(f) {
      let d = l[f];
      if (d !== void 0)
        return d;
      if ((d = s[f]) !== void 0)
        return u(f, d), d;
    },
    set(f, d) {
      f in l ? l[f] = d : u(f, d);
    }
  };
}, eo = "!", Fv = ":", v4 = [], Hv = (a, n, l, s, u) => ({
  modifiers: a,
  hasImportantModifier: n,
  baseClassName: l,
  maybePostfixModifierPosition: s,
  isExternal: u
}), y4 = (a) => {
  const {
    prefix: n,
    experimentalParseClassName: l
  } = a;
  let s = (u) => {
    const f = [];
    let d = 0, h = 0, m = 0, g;
    const y = u.length;
    for (let w = 0; w < y; w++) {
      const R = u[w];
      if (d === 0 && h === 0) {
        if (R === Fv) {
          f.push(u.slice(m, w)), m = w + 1;
          continue;
        }
        if (R === "/") {
          g = w;
          continue;
        }
      }
      if (R === "[") d++;
      else if (R === "]") d--;
      else if (R === "(") h++;
      else if (R === ")") h--;
      else if (R === "\\") w++;
      else if (R === '"' || R === "'")
        for (; ++w < y; ) {
          const C = u[w];
          if (C === "\\") w++;
          else if (C === R) break;
        }
    }
    const p = f.length === 0 ? u : u.slice(m);
    let b = p, E = !1;
    p.endsWith(eo) ? (b = p.slice(0, -1), E = !0) : (
      /**
       * In Tailwind CSS v3 the important modifier was at the start of the base class name. This is still supported for legacy reasons.
       * @see https://github.com/dcastil/tailwind-merge/issues/513#issuecomment-2614029864
       */
      p.startsWith(eo) && (b = p.slice(1), E = !0)
    );
    const S = E && p.startsWith(eo) ? eo.length : 0, T = g && g > m ? g - m - S : void 0;
    return Hv(f, E, b, T);
  };
  if (n) {
    const u = n + Fv, f = s;
    s = (d) => d.startsWith(u) ? f(d.slice(u.length)) : Hv(v4, !1, d, void 0, !0);
  }
  if (l) {
    const u = s;
    s = (f) => l({
      className: f,
      parseClassName: u
    });
  }
  return s;
}, b4 = (a) => {
  const n = /* @__PURE__ */ new Map();
  return a.orderSensitiveModifiers.forEach((l, s) => {
    n.set(l, 1e6 + s);
  }), (l) => {
    const s = [];
    let u = [];
    for (let f = 0; f < l.length; f++) {
      const d = l[f], h = d[0] === "[", m = n.has(d);
      h || m ? (u.length > 0 && (u.sort(), s.push(...u), u = []), s.push(d)) : u.push(d);
    }
    return u.length > 0 && (u.sort(), s.push(...u)), s;
  };
}, x4 = (a) => ({
  cache: p4(a.cacheSize),
  parseClassName: y4(a),
  sortModifiers: b4(a),
  postfixLookupClassGroupIds: w4(a),
  ...s4(a)
}), w4 = (a) => {
  const n = /* @__PURE__ */ Object.create(null), l = a.postfixLookupClassGroups;
  if (l)
    for (let s = 0; s < l.length; s++)
      n[l[s]] = !0;
  return n;
}, E4 = /\s+/, S4 = (a, n) => {
  const {
    parseClassName: l,
    getClassGroupId: s,
    getConflictingClassGroupIds: u,
    sortModifiers: f,
    postfixLookupClassGroupIds: d
  } = n, h = [], m = a.trim().split(E4);
  let g = "";
  for (let y = m.length - 1; y >= 0; y -= 1) {
    const p = m[y], {
      isExternal: b,
      modifiers: E,
      hasImportantModifier: S,
      baseClassName: T,
      maybePostfixModifierPosition: w
    } = l(p);
    if (b) {
      g = p + (g.length > 0 ? " " + g : g);
      continue;
    }
    let R = !!w, C;
    if (R) {
      const P = T.substring(0, w);
      C = s(P);
      const H = C && d[C] ? s(T) : void 0;
      H && H !== C && (C = H, R = !1);
    } else
      C = s(T);
    if (!C) {
      if (!R) {
        g = p + (g.length > 0 ? " " + g : g);
        continue;
      }
      if (C = s(T), !C) {
        g = p + (g.length > 0 ? " " + g : g);
        continue;
      }
      R = !1;
    }
    const O = E.length === 0 ? "" : E.length === 1 ? E[0] : f(E).join(":"), _ = S ? O + eo : O, B = _ + C;
    if (h.indexOf(B) > -1)
      continue;
    h.push(B);
    const G = u(C, R);
    for (let P = 0; P < G.length; ++P) {
      const H = G[P];
      h.push(_ + H);
    }
    g = p + (g.length > 0 ? " " + g : g);
  }
  return g;
}, M4 = (...a) => {
  let n = 0, l, s, u = "";
  for (; n < a.length; )
    (l = a[n++]) && (s = db(l)) && (u && (u += " "), u += s);
  return u;
}, db = (a) => {
  if (typeof a == "string")
    return a;
  let n, l = "";
  for (let s = 0; s < a.length; s++)
    a[s] && (n = db(a[s])) && (l && (l += " "), l += n);
  return l;
}, T4 = (a, ...n) => {
  let l, s, u, f;
  const d = (m) => {
    const g = n.reduce((y, p) => p(y), a());
    return l = x4(g), s = l.cache.get, u = l.cache.set, f = h, h(m);
  }, h = (m) => {
    const g = s(m);
    if (g)
      return g;
    const y = S4(m, l);
    return u(m, y), y;
  };
  return f = d, (...m) => f(M4(...m));
}, A4 = [], oa = (a) => {
  const n = (l) => l[a] || A4;
  return n.isThemeGetter = !0, n.themeKey = a, n;
}, hb = /^\[(?:(\w[\w-]*):)?(.+)\]$/i, mb = /^\((?:(\w[\w-]*):)?(.+)\)$/i, R4 = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, C4 = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, _4 = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|Q|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^--spacing\(.+\)|^0$/, z4 = /^[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:r?ic|r(?:cap|ch|ex))$/, gb = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix|color|light-dark|contrast-color|device-cmyk|--alpha)\(.+\)$/i, O4 = /^(?:_*[+-]?(?:\d|\.\d)|[\w-]+\(|_*(?:inherit|initial|revert(?:-layer)?|unset)_*$)/i, D4 = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, N4 = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/, Ml = (a) => R4.test(a), Ut = (a) => !!a && !Number.isNaN(Number(a)), Ni = (a) => !!a && Number.isInteger(Number(a)), ch = (a) => a.endsWith("%") && Ut(a.slice(0, -1)), Wi = (a) => C4.test(a), pb = () => !0, B4 = (a) => (
  // `colorFunctionRegex` check is necessary because color functions can have percentages in them which which would be incorrectly classified as lengths.
  // For example, `hsl(0 0% 0%)` would be classified as a length without this check.
  // I could also use lookbehind assertion in `lengthUnitRegex` but that isn't supported widely enough.
  (_4.test(a) || z4.test(a)) && !gb.test(a)
), k4 = (a) => (
  // Mask stops default to positions for variables and non-color CSS functions, including angles, so color functions need to be excluded explicitly.
  O4.test(a) && !gb.test(a)
), n0 = () => !1, L4 = (a) => D4.test(a), U4 = (a) => N4.test(a), F4 = (a) => !Pe(a) && !Ie(a), H4 = (a) => a.startsWith("@container") && (a[10] === "/" && a[11] !== void 0 || a[11] === "s" && a[16] !== void 0 && a.startsWith("-size/", 10) || a[11] === "n" && a[18] !== void 0 && a.startsWith("-normal/", 10)), q4 = (a) => Ji(a, bb, n0), Pe = (a) => hb.test(a), ir = (a) => Ji(a, xb, B4), G4 = (a) => Ji(a, wb, k4), j4 = (a) => Ji(a, $4, Ut), X4 = (a) => Ji(a, Sb, pb), Y4 = (a) => Ji(a, Eb, n0), V4 = (a) => Ji(a, vb, n0), P4 = (a) => Ji(a, yb, U4), Yu = (a) => Ji(a, Mb, L4), Ie = (a) => mb.test(a), Wr = (a) => Nl(a, xb), I4 = (a) => Nl(a, wb, !0), Q4 = (a) => Nl(a, Eb), qv = (a) => Nl(a, vb), Z4 = (a) => Nl(a, bb), K4 = (a) => Nl(a, yb), Vu = (a) => Nl(a, Mb, !0), W4 = (a) => Nl(a, Sb, !0), Ji = (a, n, l) => {
  const s = hb.exec(a);
  return s ? s[1] ? n(s[1]) : l(s[2]) : !1;
}, Nl = (a, n, l = !1) => {
  const s = mb.exec(a);
  return s ? s[1] ? n(s[1]) : l : !1;
}, vb = (a) => a === "position" || a === "percentage", yb = (a) => a === "image" || a === "url", bb = (a) => a === "length" || a === "size" || a === "bg-size", xb = (a) => a === "length", wb = (a) => a !== "color", $4 = (a) => a === "number", Eb = (a) => a === "family-name", Sb = (a) => a === "number" || a === "weight", Mb = (a) => a === "shadow", J4 = () => {
  const a = oa("color"), n = oa("font"), l = oa("text"), s = oa("font-weight"), u = oa("tracking"), f = oa("leading"), d = oa("breakpoint"), h = oa("container"), m = oa("spacing"), g = oa("radius"), y = oa("shadow"), p = oa("inset-shadow"), b = oa("text-shadow"), E = oa("drop-shadow"), S = oa("blur"), T = oa("perspective"), w = oa("aspect"), R = oa("ease"), C = oa("animate"), O = () => ["auto", "avoid", "all", "avoid-page", "page", "left", "right", "column"], _ = () => [
    "center",
    "top",
    "bottom",
    "left",
    "right",
    "top-left",
    // Deprecated since Tailwind CSS v4.1.0, see https://github.com/tailwindlabs/tailwindcss/pull/17378
    "left-top",
    "top-right",
    // Deprecated since Tailwind CSS v4.1.0, see https://github.com/tailwindlabs/tailwindcss/pull/17378
    "right-top",
    "bottom-right",
    // Deprecated since Tailwind CSS v4.1.0, see https://github.com/tailwindlabs/tailwindcss/pull/17378
    "right-bottom",
    "bottom-left",
    // Deprecated since Tailwind CSS v4.1.0, see https://github.com/tailwindlabs/tailwindcss/pull/17378
    "left-bottom"
  ], B = () => [..._(), Ie, Pe], G = () => ["auto", "hidden", "clip", "visible", "scroll"], P = () => ["auto", "contain", "none"], H = () => [Ie, Pe, m], me = () => [Ml, "full", "auto", ...H()], Ee = () => [Ni, "none", "subgrid", Ie, Pe], K = () => ["auto", {
    span: ["full", Ni, Ie, Pe]
  }, Ni, Ie, Pe], X = () => [Ni, "auto", Ie, Pe], Y = () => ["auto", "min", "max", "fr", Ut, Ie, Pe], U = () => ["start", "end", "center", "between", "around", "evenly", "stretch", "baseline", "center-safe", "end-safe"], ae = () => ["start", "end", "center", "stretch", "center-safe", "end-safe"], L = () => ["auto", ...H()], I = () => [Ml, "auto", "full", "dvw", "dvh", "lvw", "lvh", "svw", "svh", "min", "max", "fit", ...H()], q = () => [h, Ml, "screen", "full", "dvw", "lvw", "svw", "min", "max", "fit", ...H()], se = () => [Ml, "screen", "full", "lh", "dvh", "lvh", "svh", "min", "max", "fit", ...H()], ue = () => [a, Ie, Pe], Ge = () => [..._(), qv, V4, {
    position: [Ie, Pe]
  }], Z = () => ["no-repeat", {
    repeat: ["", "x", "y", "space", "round"]
  }], Ae = () => ["auto", "cover", "contain", Z4, q4, {
    size: [Ie, Pe]
  }], z = () => [ch, Wr, ir], W = () => [
    // Deprecated since Tailwind CSS v4.0.0
    "",
    "none",
    "full",
    g,
    Ie,
    Pe
  ], k = () => ["", Ut, Wr, ir], we = () => ["solid", "dashed", "dotted", "double"], ve = () => ["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity"], _e = () => [Ut, ch, I4, G4], Oe = () => [
    // Deprecated since Tailwind CSS v4.0.0
    "",
    "none",
    S,
    Ie,
    Pe
  ], he = () => ["none", Ut, Ie, Pe], Ce = () => ["none", Ut, Ie, Pe], Ze = () => [Ut, Ie, Pe], ce = () => [Ml, "full", ...H()];
  return {
    cacheSize: 500,
    theme: {
      animate: ["spin", "ping", "pulse", "bounce"],
      aspect: ["video"],
      blur: [Wi],
      breakpoint: [Wi],
      color: [pb],
      container: [Wi],
      "drop-shadow": [Wi],
      ease: ["in", "out", "in-out"],
      font: [F4],
      "font-weight": ["thin", "extralight", "light", "normal", "medium", "semibold", "bold", "extrabold", "black"],
      "inset-shadow": [Wi],
      leading: ["none", "tight", "snug", "normal", "relaxed", "loose"],
      perspective: ["dramatic", "near", "normal", "midrange", "distant", "none"],
      radius: [Wi],
      shadow: [Wi],
      spacing: ["px", Ut],
      text: [Wi],
      "text-shadow": [Wi],
      tracking: ["tighter", "tight", "normal", "wide", "wider", "widest"]
    },
    classGroups: {
      // --------------
      // --- Layout ---
      // --------------
      /**
       * Aspect Ratio
       * @see https://tailwindcss.com/docs/aspect-ratio
       */
      aspect: [{
        aspect: ["auto", "square", Ml, Pe, Ie, w]
      }],
      /**
       * Container
       * @see https://tailwindcss.com/docs/container
       * @deprecated since Tailwind CSS v4.0.0
       */
      container: ["container"],
      /**
       * Container Type
       * @see https://tailwindcss.com/docs/responsive-design#container-queries
       */
      "container-type": [{
        "@container": ["", "normal", "size", Ie, Pe]
      }],
      /**
       * Container Name
       * @see https://tailwindcss.com/docs/responsive-design#named-containers
       */
      "container-named": [H4],
      /**
       * Columns
       * @see https://tailwindcss.com/docs/columns
       */
      columns: [{
        columns: [Ut, "auto", Pe, Ie, h]
      }],
      /**
       * Break After
       * @see https://tailwindcss.com/docs/break-after
       */
      "break-after": [{
        "break-after": O()
      }],
      /**
       * Break Before
       * @see https://tailwindcss.com/docs/break-before
       */
      "break-before": [{
        "break-before": O()
      }],
      /**
       * Break Inside
       * @see https://tailwindcss.com/docs/break-inside
       */
      "break-inside": [{
        "break-inside": ["auto", "avoid", "avoid-page", "avoid-column"]
      }],
      /**
       * Box Decoration Break
       * @see https://tailwindcss.com/docs/box-decoration-break
       */
      "box-decoration": [{
        "box-decoration": ["slice", "clone"]
      }],
      /**
       * Box Sizing
       * @see https://tailwindcss.com/docs/box-sizing
       */
      box: [{
        box: ["border", "content"]
      }],
      /**
       * Display
       * @see https://tailwindcss.com/docs/display
       */
      display: ["block", "inline-block", "inline", "flex", "inline-flex", "table", "inline-table", "table-caption", "table-cell", "table-column", "table-column-group", "table-footer-group", "table-header-group", "table-row-group", "table-row", "flow-root", "grid", "inline-grid", "contents", "list-item", "hidden"],
      /**
       * Screen Reader Only
       * @see https://tailwindcss.com/docs/display#screen-reader-only
       */
      sr: ["sr-only"],
      /**
       * Not Screen Reader Only
       * @see https://tailwindcss.com/docs/display#screen-reader-only
       */
      "not-sr": ["not-sr-only"],
      /**
       * Floats
       * @see https://tailwindcss.com/docs/float
       */
      float: [{
        float: ["right", "left", "none", "start", "end"]
      }],
      /**
       * Clear
       * @see https://tailwindcss.com/docs/clear
       */
      clear: [{
        clear: ["left", "right", "both", "none", "start", "end"]
      }],
      /**
       * Isolation
       * @see https://tailwindcss.com/docs/isolation
       */
      isolation: ["isolate", "isolation-auto"],
      /**
       * Contain
       * @see https://github.com/tailwindlabs/tailwindcss/pull/12993
       */
      contain: [{
        contain: ["none", "content", "strict", Ie, Pe]
      }],
      /**
       * Contain Size
       * @see https://github.com/tailwindlabs/tailwindcss/pull/12993
       */
      "contain-size": [{
        contain: ["size", "inline-size"]
      }],
      /**
       * Contain Layout
       * @see https://github.com/tailwindlabs/tailwindcss/pull/12993
       */
      "contain-layout": ["contain-layout"],
      /**
       * Contain Paint
       * @see https://github.com/tailwindlabs/tailwindcss/pull/12993
       */
      "contain-paint": ["contain-paint"],
      /**
       * Contain Style
       * @see https://github.com/tailwindlabs/tailwindcss/pull/12993
       */
      "contain-style": ["contain-style"],
      /**
       * Object Fit
       * @see https://tailwindcss.com/docs/object-fit
       */
      "object-fit": [{
        object: ["contain", "cover", "fill", "none", "scale-down"]
      }],
      /**
       * Object Position
       * @see https://tailwindcss.com/docs/object-position
       */
      "object-position": [{
        object: B()
      }],
      /**
       * Overflow
       * @see https://tailwindcss.com/docs/overflow
       */
      overflow: [{
        overflow: G()
      }],
      /**
       * Overflow X
       * @see https://tailwindcss.com/docs/overflow
       */
      "overflow-x": [{
        "overflow-x": G()
      }],
      /**
       * Overflow Y
       * @see https://tailwindcss.com/docs/overflow
       */
      "overflow-y": [{
        "overflow-y": G()
      }],
      /**
       * Overscroll Behavior
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      overscroll: [{
        overscroll: P()
      }],
      /**
       * Overscroll Behavior X
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      "overscroll-x": [{
        "overscroll-x": P()
      }],
      /**
       * Overscroll Behavior Y
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      "overscroll-y": [{
        "overscroll-y": P()
      }],
      /**
       * Position
       * @see https://tailwindcss.com/docs/position
       */
      position: ["static", "fixed", "absolute", "relative", "sticky"],
      /**
       * Inset
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      inset: [{
        inset: me()
      }],
      /**
       * Inset Inline
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-x": [{
        "inset-x": me()
      }],
      /**
       * Inset Block
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-y": [{
        "inset-y": me()
      }],
      /**
       * Inset Inline Start
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       * @todo class group will be renamed to `inset-s` in next major release
       */
      start: [{
        "inset-s": me(),
        /**
         * @deprecated since Tailwind CSS v4.2.0 in favor of `inset-s-*` utilities.
         * @see https://github.com/tailwindlabs/tailwindcss/pull/19613
         */
        start: me()
      }],
      /**
       * Inset Inline End
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       * @todo class group will be renamed to `inset-e` in next major release
       */
      end: [{
        "inset-e": me(),
        /**
         * @deprecated since Tailwind CSS v4.2.0 in favor of `inset-e-*` utilities.
         * @see https://github.com/tailwindlabs/tailwindcss/pull/19613
         */
        end: me()
      }],
      /**
       * Inset Block Start
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-bs": [{
        "inset-bs": me()
      }],
      /**
       * Inset Block End
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-be": [{
        "inset-be": me()
      }],
      /**
       * Top
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      top: [{
        top: me()
      }],
      /**
       * Right
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      right: [{
        right: me()
      }],
      /**
       * Bottom
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      bottom: [{
        bottom: me()
      }],
      /**
       * Left
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      left: [{
        left: me()
      }],
      /**
       * Visibility
       * @see https://tailwindcss.com/docs/visibility
       */
      visibility: ["visible", "invisible", "collapse"],
      /**
       * Z-Index
       * @see https://tailwindcss.com/docs/z-index
       */
      z: [{
        z: [Ni, "auto", Ie, Pe]
      }],
      // ------------------------
      // --- Flexbox and Grid ---
      // ------------------------
      /**
       * Flex Basis
       * @see https://tailwindcss.com/docs/flex-basis
       */
      basis: [{
        basis: [Ml, "full", "auto", h, ...H()]
      }],
      /**
       * Flex Direction
       * @see https://tailwindcss.com/docs/flex-direction
       */
      "flex-direction": [{
        flex: ["row", "row-reverse", "col", "col-reverse"]
      }],
      /**
       * Flex Wrap
       * @see https://tailwindcss.com/docs/flex-wrap
       */
      "flex-wrap": [{
        flex: ["nowrap", "wrap", "wrap-reverse"]
      }],
      /**
       * Flex
       * @see https://tailwindcss.com/docs/flex
       */
      flex: [{
        flex: [Ut, Ml, "auto", "initial", "none", Ie, Pe]
      }],
      /**
       * Flex Grow
       * @see https://tailwindcss.com/docs/flex-grow
       */
      grow: [{
        grow: ["", Ut, Ie, Pe]
      }],
      /**
       * Flex Shrink
       * @see https://tailwindcss.com/docs/flex-shrink
       */
      shrink: [{
        shrink: ["", Ut, Ie, Pe]
      }],
      /**
       * Order
       * @see https://tailwindcss.com/docs/order
       */
      order: [{
        order: [Ni, "first", "last", "none", Ie, Pe]
      }],
      /**
       * Grid Template Columns
       * @see https://tailwindcss.com/docs/grid-template-columns
       */
      "grid-cols": [{
        "grid-cols": Ee()
      }],
      /**
       * Grid Column Start / End
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-start-end": [{
        col: K()
      }],
      /**
       * Grid Column Start
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-start": [{
        "col-start": X()
      }],
      /**
       * Grid Column End
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-end": [{
        "col-end": X()
      }],
      /**
       * Grid Template Rows
       * @see https://tailwindcss.com/docs/grid-template-rows
       */
      "grid-rows": [{
        "grid-rows": Ee()
      }],
      /**
       * Grid Row Start / End
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-start-end": [{
        row: K()
      }],
      /**
       * Grid Row Start
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-start": [{
        "row-start": X()
      }],
      /**
       * Grid Row End
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-end": [{
        "row-end": X()
      }],
      /**
       * Grid Auto Flow
       * @see https://tailwindcss.com/docs/grid-auto-flow
       */
      "grid-flow": [{
        "grid-flow": ["row", "col", "dense", "row-dense", "col-dense"]
      }],
      /**
       * Grid Auto Columns
       * @see https://tailwindcss.com/docs/grid-auto-columns
       */
      "auto-cols": [{
        "auto-cols": Y()
      }],
      /**
       * Grid Auto Rows
       * @see https://tailwindcss.com/docs/grid-auto-rows
       */
      "auto-rows": [{
        "auto-rows": Y()
      }],
      /**
       * Gap
       * @see https://tailwindcss.com/docs/gap
       */
      gap: [{
        gap: H()
      }],
      /**
       * Gap X
       * @see https://tailwindcss.com/docs/gap
       */
      "gap-x": [{
        "gap-x": H()
      }],
      /**
       * Gap Y
       * @see https://tailwindcss.com/docs/gap
       */
      "gap-y": [{
        "gap-y": H()
      }],
      /**
       * Justify Content
       * @see https://tailwindcss.com/docs/justify-content
       */
      "justify-content": [{
        justify: [...U(), "normal"]
      }],
      /**
       * Justify Items
       * @see https://tailwindcss.com/docs/justify-items
       */
      "justify-items": [{
        "justify-items": [...ae(), "normal"]
      }],
      /**
       * Justify Self
       * @see https://tailwindcss.com/docs/justify-self
       */
      "justify-self": [{
        "justify-self": ["auto", ...ae()]
      }],
      /**
       * Align Content
       * @see https://tailwindcss.com/docs/align-content
       */
      "align-content": [{
        content: ["normal", ...U()]
      }],
      /**
       * Align Items
       * @see https://tailwindcss.com/docs/align-items
       */
      "align-items": [{
        items: [...ae(), {
          baseline: ["", "last"]
        }]
      }],
      /**
       * Align Self
       * @see https://tailwindcss.com/docs/align-self
       */
      "align-self": [{
        self: ["auto", ...ae(), {
          baseline: ["", "last"]
        }]
      }],
      /**
       * Place Content
       * @see https://tailwindcss.com/docs/place-content
       */
      "place-content": [{
        "place-content": U()
      }],
      /**
       * Place Items
       * @see https://tailwindcss.com/docs/place-items
       */
      "place-items": [{
        "place-items": [...ae(), "baseline"]
      }],
      /**
       * Place Self
       * @see https://tailwindcss.com/docs/place-self
       */
      "place-self": [{
        "place-self": ["auto", ...ae()]
      }],
      // Spacing
      /**
       * Padding
       * @see https://tailwindcss.com/docs/padding
       */
      p: [{
        p: H()
      }],
      /**
       * Padding Inline
       * @see https://tailwindcss.com/docs/padding
       */
      px: [{
        px: H()
      }],
      /**
       * Padding Block
       * @see https://tailwindcss.com/docs/padding
       */
      py: [{
        py: H()
      }],
      /**
       * Padding Inline Start
       * @see https://tailwindcss.com/docs/padding
       */
      ps: [{
        ps: H()
      }],
      /**
       * Padding Inline End
       * @see https://tailwindcss.com/docs/padding
       */
      pe: [{
        pe: H()
      }],
      /**
       * Padding Block Start
       * @see https://tailwindcss.com/docs/padding
       */
      pbs: [{
        pbs: H()
      }],
      /**
       * Padding Block End
       * @see https://tailwindcss.com/docs/padding
       */
      pbe: [{
        pbe: H()
      }],
      /**
       * Padding Top
       * @see https://tailwindcss.com/docs/padding
       */
      pt: [{
        pt: H()
      }],
      /**
       * Padding Right
       * @see https://tailwindcss.com/docs/padding
       */
      pr: [{
        pr: H()
      }],
      /**
       * Padding Bottom
       * @see https://tailwindcss.com/docs/padding
       */
      pb: [{
        pb: H()
      }],
      /**
       * Padding Left
       * @see https://tailwindcss.com/docs/padding
       */
      pl: [{
        pl: H()
      }],
      /**
       * Margin
       * @see https://tailwindcss.com/docs/margin
       */
      m: [{
        m: L()
      }],
      /**
       * Margin Inline
       * @see https://tailwindcss.com/docs/margin
       */
      mx: [{
        mx: L()
      }],
      /**
       * Margin Block
       * @see https://tailwindcss.com/docs/margin
       */
      my: [{
        my: L()
      }],
      /**
       * Margin Inline Start
       * @see https://tailwindcss.com/docs/margin
       */
      ms: [{
        ms: L()
      }],
      /**
       * Margin Inline End
       * @see https://tailwindcss.com/docs/margin
       */
      me: [{
        me: L()
      }],
      /**
       * Margin Block Start
       * @see https://tailwindcss.com/docs/margin
       */
      mbs: [{
        mbs: L()
      }],
      /**
       * Margin Block End
       * @see https://tailwindcss.com/docs/margin
       */
      mbe: [{
        mbe: L()
      }],
      /**
       * Margin Top
       * @see https://tailwindcss.com/docs/margin
       */
      mt: [{
        mt: L()
      }],
      /**
       * Margin Right
       * @see https://tailwindcss.com/docs/margin
       */
      mr: [{
        mr: L()
      }],
      /**
       * Margin Bottom
       * @see https://tailwindcss.com/docs/margin
       */
      mb: [{
        mb: L()
      }],
      /**
       * Margin Left
       * @see https://tailwindcss.com/docs/margin
       */
      ml: [{
        ml: L()
      }],
      /**
       * Space Between X
       * @see https://tailwindcss.com/docs/margin#adding-space-between-children
       */
      "space-x": [{
        "space-x": H()
      }],
      /**
       * Space Between X Reverse
       * @see https://tailwindcss.com/docs/margin#adding-space-between-children
       */
      "space-x-reverse": ["space-x-reverse"],
      /**
       * Space Between Y
       * @see https://tailwindcss.com/docs/margin#adding-space-between-children
       */
      "space-y": [{
        "space-y": H()
      }],
      /**
       * Space Between Y Reverse
       * @see https://tailwindcss.com/docs/margin#adding-space-between-children
       */
      "space-y-reverse": ["space-y-reverse"],
      // --------------
      // --- Sizing ---
      // --------------
      /**
       * Size
       * @see https://tailwindcss.com/docs/width#setting-both-width-and-height
       */
      size: [{
        size: I()
      }],
      /**
       * Inline Size
       * @see https://tailwindcss.com/docs/inline-size
       */
      "inline-size": [{
        inline: ["auto", ...q()]
      }],
      /**
       * Min-Inline Size
       * @see https://tailwindcss.com/docs/min-inline-size
       */
      "min-inline-size": [{
        "min-inline": ["auto", ...q()]
      }],
      /**
       * Max-Inline Size
       * @see https://tailwindcss.com/docs/max-inline-size
       */
      "max-inline-size": [{
        "max-inline": ["none", ...q()]
      }],
      /**
       * Block Size
       * @see https://tailwindcss.com/docs/block-size
       */
      "block-size": [{
        block: ["auto", ...se()]
      }],
      /**
       * Min-Block Size
       * @see https://tailwindcss.com/docs/min-block-size
       */
      "min-block-size": [{
        "min-block": ["auto", ...se()]
      }],
      /**
       * Max-Block Size
       * @see https://tailwindcss.com/docs/max-block-size
       */
      "max-block-size": [{
        "max-block": ["none", ...se()]
      }],
      /**
       * Width
       * @see https://tailwindcss.com/docs/width
       */
      w: [{
        w: [h, "screen", ...I()]
      }],
      /**
       * Min-Width
       * @see https://tailwindcss.com/docs/min-width
       */
      "min-w": [{
        "min-w": [
          h,
          "screen",
          /** Deprecated. @see https://github.com/tailwindlabs/tailwindcss.com/issues/2027#issuecomment-2620152757 */
          "none",
          ...I()
        ]
      }],
      /**
       * Max-Width
       * @see https://tailwindcss.com/docs/max-width
       */
      "max-w": [{
        "max-w": [
          h,
          "screen",
          "none",
          /** Deprecated since Tailwind CSS v4.0.0. @see https://github.com/tailwindlabs/tailwindcss.com/issues/2027#issuecomment-2620152757 */
          "prose",
          /** Deprecated since Tailwind CSS v4.0.0. @see https://github.com/tailwindlabs/tailwindcss.com/issues/2027#issuecomment-2620152757 */
          {
            screen: [d]
          },
          ...I()
        ]
      }],
      /**
       * Height
       * @see https://tailwindcss.com/docs/height
       */
      h: [{
        h: ["screen", "lh", ...I()]
      }],
      /**
       * Min-Height
       * @see https://tailwindcss.com/docs/min-height
       */
      "min-h": [{
        "min-h": ["screen", "lh", "none", ...I()]
      }],
      /**
       * Max-Height
       * @see https://tailwindcss.com/docs/max-height
       */
      "max-h": [{
        "max-h": ["screen", "lh", "none", ...I()]
      }],
      // ------------------
      // --- Typography ---
      // ------------------
      /**
       * Font Size
       * @see https://tailwindcss.com/docs/font-size
       */
      "font-size": [{
        text: ["base", l, Wr, ir]
      }],
      /**
       * Font Smoothing
       * @see https://tailwindcss.com/docs/font-smoothing
       */
      "font-smoothing": ["antialiased", "subpixel-antialiased"],
      /**
       * Font Style
       * @see https://tailwindcss.com/docs/font-style
       */
      "font-style": ["italic", "not-italic"],
      /**
       * Font Weight
       * @see https://tailwindcss.com/docs/font-weight
       */
      "font-weight": [{
        font: [s, W4, X4]
      }],
      /**
       * Font Stretch
       * @see https://tailwindcss.com/docs/font-stretch
       */
      "font-stretch": [{
        "font-stretch": ["ultra-condensed", "extra-condensed", "condensed", "semi-condensed", "normal", "semi-expanded", "expanded", "extra-expanded", "ultra-expanded", ch, Ie, Pe]
      }],
      /**
       * Font Family
       * @see https://tailwindcss.com/docs/font-family
       */
      "font-family": [{
        font: [Q4, Y4, n]
      }],
      /**
       * Font Feature Settings
       * @see https://tailwindcss.com/docs/font-feature-settings
       */
      "font-features": [{
        "font-features": [Ie, Pe]
      }],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-normal": ["normal-nums"],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-ordinal": ["ordinal"],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-slashed-zero": ["slashed-zero"],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-figure": ["lining-nums", "oldstyle-nums"],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-spacing": ["proportional-nums", "tabular-nums"],
      /**
       * Font Variant Numeric
       * @see https://tailwindcss.com/docs/font-variant-numeric
       */
      "fvn-fraction": ["diagonal-fractions", "stacked-fractions"],
      /**
       * Letter Spacing
       * @see https://tailwindcss.com/docs/letter-spacing
       */
      tracking: [{
        tracking: [u, Ie, Pe]
      }],
      /**
       * Line Clamp
       * @see https://tailwindcss.com/docs/line-clamp
       */
      "line-clamp": [{
        "line-clamp": [Ut, "none", Ie, Pe]
      }],
      /**
       * Line Height
       * @see https://tailwindcss.com/docs/line-height
       */
      leading: [{
        leading: [
          "none",
          /** Deprecated since Tailwind CSS v4.0.0. @see https://github.com/tailwindlabs/tailwindcss.com/issues/2027#issuecomment-2620152757 */
          f,
          ...H()
        ]
      }],
      /**
       * List Style Image
       * @see https://tailwindcss.com/docs/list-style-image
       */
      "list-image": [{
        "list-image": ["none", Ie, Pe]
      }],
      /**
       * List Style Position
       * @see https://tailwindcss.com/docs/list-style-position
       */
      "list-style-position": [{
        list: ["inside", "outside"]
      }],
      /**
       * List Style Type
       * @see https://tailwindcss.com/docs/list-style-type
       */
      "list-style-type": [{
        list: ["disc", "decimal", "none", Ie, Pe]
      }],
      /**
       * Text Alignment
       * @see https://tailwindcss.com/docs/text-align
       */
      "text-alignment": [{
        text: ["left", "center", "right", "justify", "start", "end"]
      }],
      /**
       * Placeholder Color
       * @deprecated since Tailwind CSS v3.0.0
       * @see https://v3.tailwindcss.com/docs/placeholder-color
       */
      "placeholder-color": [{
        placeholder: ue()
      }],
      /**
       * Text Color
       * @see https://tailwindcss.com/docs/text-color
       */
      "text-color": [{
        text: ue()
      }],
      /**
       * Text Decoration
       * @see https://tailwindcss.com/docs/text-decoration
       */
      "text-decoration": ["underline", "overline", "line-through", "no-underline"],
      /**
       * Text Decoration Style
       * @see https://tailwindcss.com/docs/text-decoration-style
       */
      "text-decoration-style": [{
        decoration: [...we(), "wavy"]
      }],
      /**
       * Text Decoration Thickness
       * @see https://tailwindcss.com/docs/text-decoration-thickness
       */
      "text-decoration-thickness": [{
        decoration: [Ut, "from-font", "auto", Wr, qv, ir]
      }],
      /**
       * Text Decoration Color
       * @see https://tailwindcss.com/docs/text-decoration-color
       */
      "text-decoration-color": [{
        decoration: ue()
      }],
      /**
       * Text Underline Offset
       * @see https://tailwindcss.com/docs/text-underline-offset
       */
      "underline-offset": [{
        "underline-offset": [Ut, "auto", Ie, Pe]
      }],
      /**
       * Text Transform
       * @see https://tailwindcss.com/docs/text-transform
       */
      "text-transform": ["uppercase", "lowercase", "capitalize", "normal-case"],
      /**
       * Text Overflow
       * @see https://tailwindcss.com/docs/text-overflow
       */
      "text-overflow": ["text-ellipsis", "text-clip"],
      /**
       * Truncate
       * @see https://tailwindcss.com/docs/text-overflow
       */
      truncate: ["truncate"],
      /**
       * Text Wrap
       * @see https://tailwindcss.com/docs/text-wrap
       */
      "text-wrap": [{
        text: ["wrap", "nowrap", "balance", "pretty"]
      }],
      /**
       * Text Indent
       * @see https://tailwindcss.com/docs/text-indent
       */
      indent: [{
        indent: H()
      }],
      /**
       * Tab Size
       * @see https://tailwindcss.com/docs/tab-size
       */
      "tab-size": [{
        tab: [Ni, Ie, Pe]
      }],
      /**
       * Vertical Alignment
       * @see https://tailwindcss.com/docs/vertical-align
       */
      "vertical-align": [{
        align: ["baseline", "top", "middle", "bottom", "text-top", "text-bottom", "sub", "super", Ie, Pe]
      }],
      /**
       * Whitespace
       * @see https://tailwindcss.com/docs/whitespace
       */
      whitespace: [{
        whitespace: ["normal", "nowrap", "pre", "pre-line", "pre-wrap", "break-spaces"]
      }],
      /**
       * Word Break
       * @see https://tailwindcss.com/docs/word-break
       */
      break: [{
        break: ["normal", "words", "all", "keep"]
      }],
      /**
       * Overflow Wrap
       * @see https://tailwindcss.com/docs/overflow-wrap
       */
      wrap: [{
        wrap: ["break-word", "anywhere", "normal"]
      }],
      /**
       * Hyphens
       * @see https://tailwindcss.com/docs/hyphens
       */
      hyphens: [{
        hyphens: ["none", "manual", "auto"]
      }],
      /**
       * Content
       * @see https://tailwindcss.com/docs/content
       */
      content: [{
        content: ["none", Ie, Pe]
      }],
      // -------------------
      // --- Backgrounds ---
      // -------------------
      /**
       * Background Attachment
       * @see https://tailwindcss.com/docs/background-attachment
       */
      "bg-attachment": [{
        bg: ["fixed", "local", "scroll"]
      }],
      /**
       * Background Clip
       * @see https://tailwindcss.com/docs/background-clip
       */
      "bg-clip": [{
        "bg-clip": ["border", "padding", "content", "text"]
      }],
      /**
       * Background Origin
       * @see https://tailwindcss.com/docs/background-origin
       */
      "bg-origin": [{
        "bg-origin": ["border", "padding", "content"]
      }],
      /**
       * Background Position
       * @see https://tailwindcss.com/docs/background-position
       */
      "bg-position": [{
        bg: Ge()
      }],
      /**
       * Background Repeat
       * @see https://tailwindcss.com/docs/background-repeat
       */
      "bg-repeat": [{
        bg: Z()
      }],
      /**
       * Background Size
       * @see https://tailwindcss.com/docs/background-size
       */
      "bg-size": [{
        bg: Ae()
      }],
      /**
       * Background Image
       * @see https://tailwindcss.com/docs/background-image
       */
      "bg-image": [{
        bg: ["none", {
          linear: [{
            to: ["t", "tr", "r", "br", "b", "bl", "l", "tl"]
          }, Ni, Ie, Pe],
          radial: ["", Ie, Pe],
          conic: ["", Ni, Ie, Pe]
        }, K4, P4]
      }],
      /**
       * Background Color
       * @see https://tailwindcss.com/docs/background-color
       */
      "bg-color": [{
        bg: ue()
      }],
      /**
       * Gradient Color Stops From Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-from-pos": [{
        from: z()
      }],
      /**
       * Gradient Color Stops Via Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-via-pos": [{
        via: z()
      }],
      /**
       * Gradient Color Stops To Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-to-pos": [{
        to: z()
      }],
      /**
       * Gradient Color Stops From
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-from": [{
        from: ue()
      }],
      /**
       * Gradient Color Stops Via
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-via": [{
        via: ue()
      }],
      /**
       * Gradient Color Stops To
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-to": [{
        to: ue()
      }],
      // ---------------
      // --- Borders ---
      // ---------------
      /**
       * Border Radius
       * @see https://tailwindcss.com/docs/border-radius
       */
      rounded: [{
        rounded: W()
      }],
      /**
       * Border Radius Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-s": [{
        "rounded-s": W()
      }],
      /**
       * Border Radius End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-e": [{
        "rounded-e": W()
      }],
      /**
       * Border Radius Top
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-t": [{
        "rounded-t": W()
      }],
      /**
       * Border Radius Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-r": [{
        "rounded-r": W()
      }],
      /**
       * Border Radius Bottom
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-b": [{
        "rounded-b": W()
      }],
      /**
       * Border Radius Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-l": [{
        "rounded-l": W()
      }],
      /**
       * Border Radius Start Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-ss": [{
        "rounded-ss": W()
      }],
      /**
       * Border Radius Start End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-se": [{
        "rounded-se": W()
      }],
      /**
       * Border Radius End End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-ee": [{
        "rounded-ee": W()
      }],
      /**
       * Border Radius End Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-es": [{
        "rounded-es": W()
      }],
      /**
       * Border Radius Top Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-tl": [{
        "rounded-tl": W()
      }],
      /**
       * Border Radius Top Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-tr": [{
        "rounded-tr": W()
      }],
      /**
       * Border Radius Bottom Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-br": [{
        "rounded-br": W()
      }],
      /**
       * Border Radius Bottom Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-bl": [{
        "rounded-bl": W()
      }],
      /**
       * Border Width
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w": [{
        border: k()
      }],
      /**
       * Border Width Inline
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-x": [{
        "border-x": k()
      }],
      /**
       * Border Width Block
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-y": [{
        "border-y": k()
      }],
      /**
       * Border Width Inline Start
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-s": [{
        "border-s": k()
      }],
      /**
       * Border Width Inline End
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-e": [{
        "border-e": k()
      }],
      /**
       * Border Width Block Start
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-bs": [{
        "border-bs": k()
      }],
      /**
       * Border Width Block End
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-be": [{
        "border-be": k()
      }],
      /**
       * Border Width Top
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-t": [{
        "border-t": k()
      }],
      /**
       * Border Width Right
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-r": [{
        "border-r": k()
      }],
      /**
       * Border Width Bottom
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-b": [{
        "border-b": k()
      }],
      /**
       * Border Width Left
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-l": [{
        "border-l": k()
      }],
      /**
       * Divide Width X
       * @see https://tailwindcss.com/docs/border-width#between-children
       */
      "divide-x": [{
        "divide-x": k()
      }],
      /**
       * Divide Width X Reverse
       * @see https://tailwindcss.com/docs/border-width#between-children
       */
      "divide-x-reverse": ["divide-x-reverse"],
      /**
       * Divide Width Y
       * @see https://tailwindcss.com/docs/border-width#between-children
       */
      "divide-y": [{
        "divide-y": k()
      }],
      /**
       * Divide Width Y Reverse
       * @see https://tailwindcss.com/docs/border-width#between-children
       */
      "divide-y-reverse": ["divide-y-reverse"],
      /**
       * Border Style
       * @see https://tailwindcss.com/docs/border-style
       */
      "border-style": [{
        border: [...we(), "hidden", "none"]
      }],
      /**
       * Divide Style
       * @see https://tailwindcss.com/docs/border-style#setting-the-divider-style
       */
      "divide-style": [{
        divide: [...we(), "hidden", "none"]
      }],
      /**
       * Border Color
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color": [{
        border: ue()
      }],
      /**
       * Border Color Inline
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-x": [{
        "border-x": ue()
      }],
      /**
       * Border Color Block
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-y": [{
        "border-y": ue()
      }],
      /**
       * Border Color Inline Start
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-s": [{
        "border-s": ue()
      }],
      /**
       * Border Color Inline End
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-e": [{
        "border-e": ue()
      }],
      /**
       * Border Color Block Start
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-bs": [{
        "border-bs": ue()
      }],
      /**
       * Border Color Block End
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-be": [{
        "border-be": ue()
      }],
      /**
       * Border Color Top
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-t": [{
        "border-t": ue()
      }],
      /**
       * Border Color Right
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-r": [{
        "border-r": ue()
      }],
      /**
       * Border Color Bottom
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-b": [{
        "border-b": ue()
      }],
      /**
       * Border Color Left
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-l": [{
        "border-l": ue()
      }],
      /**
       * Divide Color
       * @see https://tailwindcss.com/docs/divide-color
       */
      "divide-color": [{
        divide: ue()
      }],
      /**
       * Outline Style
       * @see https://tailwindcss.com/docs/outline-style
       */
      "outline-style": [{
        outline: [...we(), "none", "hidden"]
      }],
      /**
       * Outline Offset
       * @see https://tailwindcss.com/docs/outline-offset
       */
      "outline-offset": [{
        "outline-offset": [Ut, Ie, Pe]
      }],
      /**
       * Outline Width
       * @see https://tailwindcss.com/docs/outline-width
       */
      "outline-w": [{
        outline: ["", Ut, Wr, ir]
      }],
      /**
       * Outline Color
       * @see https://tailwindcss.com/docs/outline-color
       */
      "outline-color": [{
        outline: ue()
      }],
      // ---------------
      // --- Effects ---
      // ---------------
      /**
       * Box Shadow
       * @see https://tailwindcss.com/docs/box-shadow
       */
      shadow: [{
        shadow: [
          // Deprecated since Tailwind CSS v4.0.0
          "",
          // Deprecated since Tailwind CSS v4.0.0
          "inner",
          "none",
          y,
          Vu,
          Yu
        ]
      }],
      /**
       * Box Shadow Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-shadow-color
       */
      "shadow-color": [{
        shadow: ue()
      }],
      /**
       * Inset Box Shadow
       * @see https://tailwindcss.com/docs/box-shadow#adding-an-inset-shadow
       */
      "inset-shadow": [{
        "inset-shadow": ["none", p, Vu, Yu]
      }],
      /**
       * Inset Box Shadow Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-inset-shadow-color
       */
      "inset-shadow-color": [{
        "inset-shadow": ue()
      }],
      /**
       * Ring Width
       * @see https://tailwindcss.com/docs/box-shadow#adding-a-ring
       */
      "ring-w": [{
        ring: k()
      }],
      /**
       * Ring Width Inset
       * @see https://v3.tailwindcss.com/docs/ring-width#inset-rings
       * @deprecated since Tailwind CSS v4.0.0
       * @see https://github.com/tailwindlabs/tailwindcss/blob/v4.0.0/packages/tailwindcss/src/utilities.ts#L4158
       */
      "ring-w-inset": ["ring-inset"],
      /**
       * Ring Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-ring-color
       */
      "ring-color": [{
        ring: ue()
      }],
      /**
       * Ring Offset Width
       * @see https://v3.tailwindcss.com/docs/ring-offset-width
       * @deprecated since Tailwind CSS v4.0.0
       * @see https://github.com/tailwindlabs/tailwindcss/blob/v4.0.0/packages/tailwindcss/src/utilities.ts#L4158
       */
      "ring-offset-w": [{
        "ring-offset": [Ut, ir]
      }],
      /**
       * Ring Offset Color
       * @see https://v3.tailwindcss.com/docs/ring-offset-color
       * @deprecated since Tailwind CSS v4.0.0
       * @see https://github.com/tailwindlabs/tailwindcss/blob/v4.0.0/packages/tailwindcss/src/utilities.ts#L4158
       */
      "ring-offset-color": [{
        "ring-offset": ue()
      }],
      /**
       * Inset Ring Width
       * @see https://tailwindcss.com/docs/box-shadow#adding-an-inset-ring
       */
      "inset-ring-w": [{
        "inset-ring": k()
      }],
      /**
       * Inset Ring Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-inset-ring-color
       */
      "inset-ring-color": [{
        "inset-ring": ue()
      }],
      /**
       * Text Shadow
       * @see https://tailwindcss.com/docs/text-shadow
       */
      "text-shadow": [{
        "text-shadow": ["none", b, Vu, Yu]
      }],
      /**
       * Text Shadow Color
       * @see https://tailwindcss.com/docs/text-shadow#setting-the-shadow-color
       */
      "text-shadow-color": [{
        "text-shadow": ue()
      }],
      /**
       * Opacity
       * @see https://tailwindcss.com/docs/opacity
       */
      opacity: [{
        opacity: [Ut, Ie, Pe]
      }],
      /**
       * Mix Blend Mode
       * @see https://tailwindcss.com/docs/mix-blend-mode
       */
      "mix-blend": [{
        "mix-blend": [...ve(), "plus-darker", "plus-lighter"]
      }],
      /**
       * Background Blend Mode
       * @see https://tailwindcss.com/docs/background-blend-mode
       */
      "bg-blend": [{
        "bg-blend": ve()
      }],
      /**
       * Mask Clip
       * @see https://tailwindcss.com/docs/mask-clip
       */
      "mask-clip": [{
        "mask-clip": ["border", "padding", "content", "fill", "stroke", "view"]
      }, "mask-no-clip"],
      /**
       * Mask Composite
       * @see https://tailwindcss.com/docs/mask-composite
       */
      "mask-composite": [{
        mask: ["add", "subtract", "intersect", "exclude"]
      }],
      /**
       * Mask Image
       * @see https://tailwindcss.com/docs/mask-image
       */
      "mask-image-linear-pos": [{
        "mask-linear": [Ut, Ie, Pe]
      }],
      "mask-image-linear-from-pos": [{
        "mask-linear-from": _e()
      }],
      "mask-image-linear-to-pos": [{
        "mask-linear-to": _e()
      }],
      "mask-image-linear-from-color": [{
        "mask-linear-from": ue()
      }],
      "mask-image-linear-to-color": [{
        "mask-linear-to": ue()
      }],
      "mask-image-t-from-pos": [{
        "mask-t-from": _e()
      }],
      "mask-image-t-to-pos": [{
        "mask-t-to": _e()
      }],
      "mask-image-t-from-color": [{
        "mask-t-from": ue()
      }],
      "mask-image-t-to-color": [{
        "mask-t-to": ue()
      }],
      "mask-image-r-from-pos": [{
        "mask-r-from": _e()
      }],
      "mask-image-r-to-pos": [{
        "mask-r-to": _e()
      }],
      "mask-image-r-from-color": [{
        "mask-r-from": ue()
      }],
      "mask-image-r-to-color": [{
        "mask-r-to": ue()
      }],
      "mask-image-b-from-pos": [{
        "mask-b-from": _e()
      }],
      "mask-image-b-to-pos": [{
        "mask-b-to": _e()
      }],
      "mask-image-b-from-color": [{
        "mask-b-from": ue()
      }],
      "mask-image-b-to-color": [{
        "mask-b-to": ue()
      }],
      "mask-image-l-from-pos": [{
        "mask-l-from": _e()
      }],
      "mask-image-l-to-pos": [{
        "mask-l-to": _e()
      }],
      "mask-image-l-from-color": [{
        "mask-l-from": ue()
      }],
      "mask-image-l-to-color": [{
        "mask-l-to": ue()
      }],
      "mask-image-x-from-pos": [{
        "mask-x-from": _e()
      }],
      "mask-image-x-to-pos": [{
        "mask-x-to": _e()
      }],
      "mask-image-x-from-color": [{
        "mask-x-from": ue()
      }],
      "mask-image-x-to-color": [{
        "mask-x-to": ue()
      }],
      "mask-image-y-from-pos": [{
        "mask-y-from": _e()
      }],
      "mask-image-y-to-pos": [{
        "mask-y-to": _e()
      }],
      "mask-image-y-from-color": [{
        "mask-y-from": ue()
      }],
      "mask-image-y-to-color": [{
        "mask-y-to": ue()
      }],
      "mask-image-radial": [{
        "mask-radial": [Ie, Pe]
      }],
      "mask-image-radial-from-pos": [{
        "mask-radial-from": _e()
      }],
      "mask-image-radial-to-pos": [{
        "mask-radial-to": _e()
      }],
      "mask-image-radial-from-color": [{
        "mask-radial-from": ue()
      }],
      "mask-image-radial-to-color": [{
        "mask-radial-to": ue()
      }],
      "mask-image-radial-shape": [{
        mask: ["circle", "ellipse"]
      }],
      "mask-image-radial-size": [{
        "mask-radial": [{
          closest: ["side", "corner"],
          farthest: ["side", "corner"]
        }]
      }],
      "mask-image-radial-pos": [{
        "mask-radial-at": B()
      }],
      "mask-image-conic-pos": [{
        "mask-conic": [Ut, Ie, Pe]
      }],
      "mask-image-conic-from-pos": [{
        "mask-conic-from": _e()
      }],
      "mask-image-conic-to-pos": [{
        "mask-conic-to": _e()
      }],
      "mask-image-conic-from-color": [{
        "mask-conic-from": ue()
      }],
      "mask-image-conic-to-color": [{
        "mask-conic-to": ue()
      }],
      /**
       * Mask Mode
       * @see https://tailwindcss.com/docs/mask-mode
       */
      "mask-mode": [{
        mask: ["alpha", "luminance", "match"]
      }],
      /**
       * Mask Origin
       * @see https://tailwindcss.com/docs/mask-origin
       */
      "mask-origin": [{
        "mask-origin": ["border", "padding", "content", "fill", "stroke", "view"]
      }],
      /**
       * Mask Position
       * @see https://tailwindcss.com/docs/mask-position
       */
      "mask-position": [{
        mask: Ge()
      }],
      /**
       * Mask Repeat
       * @see https://tailwindcss.com/docs/mask-repeat
       */
      "mask-repeat": [{
        mask: Z()
      }],
      /**
       * Mask Size
       * @see https://tailwindcss.com/docs/mask-size
       */
      "mask-size": [{
        mask: Ae()
      }],
      /**
       * Mask Type
       * @see https://tailwindcss.com/docs/mask-type
       */
      "mask-type": [{
        "mask-type": ["alpha", "luminance"]
      }],
      /**
       * Mask Image
       * @see https://tailwindcss.com/docs/mask-image
       */
      "mask-image": [{
        mask: ["none", Ie, Pe]
      }],
      // ---------------
      // --- Filters ---
      // ---------------
      /**
       * Filter
       * @see https://tailwindcss.com/docs/filter
       */
      filter: [{
        filter: [
          // Deprecated since Tailwind CSS v3.0.0
          "",
          "none",
          Ie,
          Pe
        ]
      }],
      /**
       * Blur
       * @see https://tailwindcss.com/docs/blur
       */
      blur: [{
        blur: Oe()
      }],
      /**
       * Brightness
       * @see https://tailwindcss.com/docs/brightness
       */
      brightness: [{
        brightness: [Ut, Ie, Pe]
      }],
      /**
       * Contrast
       * @see https://tailwindcss.com/docs/contrast
       */
      contrast: [{
        contrast: [Ut, Ie, Pe]
      }],
      /**
       * Drop Shadow
       * @see https://tailwindcss.com/docs/drop-shadow
       */
      "drop-shadow": [{
        "drop-shadow": [
          // Deprecated since Tailwind CSS v4.0.0
          "",
          "none",
          E,
          Vu,
          Yu
        ]
      }],
      /**
       * Drop Shadow Color
       * @see https://tailwindcss.com/docs/filter-drop-shadow#setting-the-shadow-color
       */
      "drop-shadow-color": [{
        "drop-shadow": ue()
      }],
      /**
       * Grayscale
       * @see https://tailwindcss.com/docs/grayscale
       */
      grayscale: [{
        grayscale: ["", Ut, Ie, Pe]
      }],
      /**
       * Hue Rotate
       * @see https://tailwindcss.com/docs/hue-rotate
       */
      "hue-rotate": [{
        "hue-rotate": [Ut, Ie, Pe]
      }],
      /**
       * Invert
       * @see https://tailwindcss.com/docs/invert
       */
      invert: [{
        invert: ["", Ut, Ie, Pe]
      }],
      /**
       * Saturate
       * @see https://tailwindcss.com/docs/saturate
       */
      saturate: [{
        saturate: [Ut, Ie, Pe]
      }],
      /**
       * Sepia
       * @see https://tailwindcss.com/docs/sepia
       */
      sepia: [{
        sepia: ["", Ut, Ie, Pe]
      }],
      /**
       * Backdrop Filter
       * @see https://tailwindcss.com/docs/backdrop-filter
       */
      "backdrop-filter": [{
        "backdrop-filter": [
          // Deprecated since Tailwind CSS v3.0.0
          "",
          "none",
          Ie,
          Pe
        ]
      }],
      /**
       * Backdrop Blur
       * @see https://tailwindcss.com/docs/backdrop-blur
       */
      "backdrop-blur": [{
        "backdrop-blur": Oe()
      }],
      /**
       * Backdrop Brightness
       * @see https://tailwindcss.com/docs/backdrop-brightness
       */
      "backdrop-brightness": [{
        "backdrop-brightness": [Ut, Ie, Pe]
      }],
      /**
       * Backdrop Contrast
       * @see https://tailwindcss.com/docs/backdrop-contrast
       */
      "backdrop-contrast": [{
        "backdrop-contrast": [Ut, Ie, Pe]
      }],
      /**
       * Backdrop Grayscale
       * @see https://tailwindcss.com/docs/backdrop-grayscale
       */
      "backdrop-grayscale": [{
        "backdrop-grayscale": ["", Ut, Ie, Pe]
      }],
      /**
       * Backdrop Hue Rotate
       * @see https://tailwindcss.com/docs/backdrop-hue-rotate
       */
      "backdrop-hue-rotate": [{
        "backdrop-hue-rotate": [Ut, Ie, Pe]
      }],
      /**
       * Backdrop Invert
       * @see https://tailwindcss.com/docs/backdrop-invert
       */
      "backdrop-invert": [{
        "backdrop-invert": ["", Ut, Ie, Pe]
      }],
      /**
       * Backdrop Opacity
       * @see https://tailwindcss.com/docs/backdrop-opacity
       */
      "backdrop-opacity": [{
        "backdrop-opacity": [Ut, Ie, Pe]
      }],
      /**
       * Backdrop Saturate
       * @see https://tailwindcss.com/docs/backdrop-saturate
       */
      "backdrop-saturate": [{
        "backdrop-saturate": [Ut, Ie, Pe]
      }],
      /**
       * Backdrop Sepia
       * @see https://tailwindcss.com/docs/backdrop-sepia
       */
      "backdrop-sepia": [{
        "backdrop-sepia": ["", Ut, Ie, Pe]
      }],
      // --------------
      // --- Tables ---
      // --------------
      /**
       * Border Collapse
       * @see https://tailwindcss.com/docs/border-collapse
       */
      "border-collapse": [{
        border: ["collapse", "separate"]
      }],
      /**
       * Border Spacing
       * @see https://tailwindcss.com/docs/border-spacing
       */
      "border-spacing": [{
        "border-spacing": H()
      }],
      /**
       * Border Spacing X
       * @see https://tailwindcss.com/docs/border-spacing
       */
      "border-spacing-x": [{
        "border-spacing-x": H()
      }],
      /**
       * Border Spacing Y
       * @see https://tailwindcss.com/docs/border-spacing
       */
      "border-spacing-y": [{
        "border-spacing-y": H()
      }],
      /**
       * Table Layout
       * @see https://tailwindcss.com/docs/table-layout
       */
      "table-layout": [{
        table: ["auto", "fixed"]
      }],
      /**
       * Caption Side
       * @see https://tailwindcss.com/docs/caption-side
       */
      caption: [{
        caption: ["top", "bottom"]
      }],
      // ---------------------------------
      // --- Transitions and Animation ---
      // ---------------------------------
      /**
       * Transition Property
       * @see https://tailwindcss.com/docs/transition-property
       */
      transition: [{
        transition: ["", "all", "colors", "opacity", "shadow", "transform", "none", Ie, Pe]
      }],
      /**
       * Transition Behavior
       * @see https://tailwindcss.com/docs/transition-behavior
       */
      "transition-behavior": [{
        transition: ["normal", "discrete"]
      }],
      /**
       * Transition Duration
       * @see https://tailwindcss.com/docs/transition-duration
       */
      duration: [{
        duration: [Ut, "initial", Ie, Pe]
      }],
      /**
       * Transition Timing Function
       * @see https://tailwindcss.com/docs/transition-timing-function
       */
      ease: [{
        ease: ["linear", "initial", R, Ie, Pe]
      }],
      /**
       * Transition Delay
       * @see https://tailwindcss.com/docs/transition-delay
       */
      delay: [{
        delay: [Ut, Ie, Pe]
      }],
      /**
       * Animation
       * @see https://tailwindcss.com/docs/animation
       */
      animate: [{
        animate: ["none", C, Ie, Pe]
      }],
      // ------------------
      // --- Transforms ---
      // ------------------
      /**
       * Backface Visibility
       * @see https://tailwindcss.com/docs/backface-visibility
       */
      backface: [{
        backface: ["hidden", "visible"]
      }],
      /**
       * Perspective
       * @see https://tailwindcss.com/docs/perspective
       */
      perspective: [{
        perspective: [T, Ie, Pe]
      }],
      /**
       * Perspective Origin
       * @see https://tailwindcss.com/docs/perspective-origin
       */
      "perspective-origin": [{
        "perspective-origin": B()
      }],
      /**
       * Rotate
       * @see https://tailwindcss.com/docs/rotate
       */
      rotate: [{
        rotate: he()
      }],
      /**
       * Rotate X
       * @see https://tailwindcss.com/docs/rotate
       */
      "rotate-x": [{
        "rotate-x": he()
      }],
      /**
       * Rotate Y
       * @see https://tailwindcss.com/docs/rotate
       */
      "rotate-y": [{
        "rotate-y": he()
      }],
      /**
       * Rotate Z
       * @see https://tailwindcss.com/docs/rotate
       */
      "rotate-z": [{
        "rotate-z": he()
      }],
      /**
       * Scale
       * @see https://tailwindcss.com/docs/scale
       */
      scale: [{
        scale: Ce()
      }],
      /**
       * Scale X
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-x": [{
        "scale-x": Ce()
      }],
      /**
       * Scale Y
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-y": [{
        "scale-y": Ce()
      }],
      /**
       * Scale Z
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-z": [{
        "scale-z": Ce()
      }],
      /**
       * Scale 3D
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-3d": ["scale-3d"],
      /**
       * Skew
       * @see https://tailwindcss.com/docs/skew
       */
      skew: [{
        skew: Ze()
      }],
      /**
       * Skew X
       * @see https://tailwindcss.com/docs/skew
       */
      "skew-x": [{
        "skew-x": Ze()
      }],
      /**
       * Skew Y
       * @see https://tailwindcss.com/docs/skew
       */
      "skew-y": [{
        "skew-y": Ze()
      }],
      /**
       * Transform
       * @see https://tailwindcss.com/docs/transform
       */
      transform: [{
        transform: [Ie, Pe, "", "none", "gpu", "cpu"]
      }],
      /**
       * Transform Origin
       * @see https://tailwindcss.com/docs/transform-origin
       */
      "transform-origin": [{
        origin: B()
      }],
      /**
       * Transform Style
       * @see https://tailwindcss.com/docs/transform-style
       */
      "transform-style": [{
        transform: ["3d", "flat"]
      }],
      /**
       * Transform Box
       * @see https://github.com/tailwindlabs/tailwindcss/pull/13248
       */
      "transform-box": [{
        transform: ["content", "border", "fill", "stroke", "view"]
      }],
      /**
       * Translate
       * @see https://tailwindcss.com/docs/translate
       */
      translate: [{
        translate: ce()
      }],
      /**
       * Translate X
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-x": [{
        "translate-x": ce()
      }],
      /**
       * Translate Y
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-y": [{
        "translate-y": ce()
      }],
      /**
       * Translate Z
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-z": [{
        "translate-z": ce()
      }],
      /**
       * Translate None
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-none": ["translate-none"],
      /**
       * Translate 3D
       * @see https://github.com/tailwindlabs/tailwindcss/pull/13248
       */
      "translate-3d": ["translate-3d"],
      /**
       * Zoom
       * @see https://tailwindcss.com/docs/zoom
       */
      zoom: [{
        zoom: [Ni, Ie, Pe]
      }],
      // ---------------------
      // --- Interactivity ---
      // ---------------------
      /**
       * Accent Color
       * @see https://tailwindcss.com/docs/accent-color
       */
      accent: [{
        accent: ue()
      }],
      /**
       * Appearance
       * @see https://tailwindcss.com/docs/appearance
       */
      appearance: [{
        appearance: ["none", "auto"]
      }],
      /**
       * Caret Color
       * @see https://tailwindcss.com/docs/just-in-time-mode#caret-color-utilities
       */
      "caret-color": [{
        caret: ue()
      }],
      /**
       * Color Scheme
       * @see https://tailwindcss.com/docs/color-scheme
       */
      "color-scheme": [{
        scheme: ["normal", "dark", "light", "light-dark", "only-dark", "only-light"]
      }],
      /**
       * Cursor
       * @see https://tailwindcss.com/docs/cursor
       */
      cursor: [{
        cursor: ["auto", "default", "pointer", "wait", "text", "move", "help", "not-allowed", "none", "context-menu", "progress", "cell", "crosshair", "vertical-text", "alias", "copy", "no-drop", "grab", "grabbing", "all-scroll", "col-resize", "row-resize", "n-resize", "e-resize", "s-resize", "w-resize", "ne-resize", "nw-resize", "se-resize", "sw-resize", "ew-resize", "ns-resize", "nesw-resize", "nwse-resize", "zoom-in", "zoom-out", Ie, Pe]
      }],
      /**
       * Field Sizing
       * @see https://tailwindcss.com/docs/field-sizing
       */
      "field-sizing": [{
        "field-sizing": ["fixed", "content"]
      }],
      /**
       * Pointer Events
       * @see https://tailwindcss.com/docs/pointer-events
       */
      "pointer-events": [{
        "pointer-events": ["auto", "none"]
      }],
      /**
       * Resize
       * @see https://tailwindcss.com/docs/resize
       */
      resize: [{
        resize: ["none", "", "y", "x"]
      }],
      /**
       * Scroll Behavior
       * @see https://tailwindcss.com/docs/scroll-behavior
       */
      "scroll-behavior": [{
        scroll: ["auto", "smooth"]
      }],
      /**
       * Scrollbar Thumb Color
       * @see https://tailwindcss.com/docs/scrollbar-color
       */
      "scrollbar-thumb-color": [{
        "scrollbar-thumb": ue()
      }],
      /**
       * Scrollbar Track Color
       * @see https://tailwindcss.com/docs/scrollbar-color
       */
      "scrollbar-track-color": [{
        "scrollbar-track": ue()
      }],
      /**
       * Scrollbar Gutter
       * @see https://tailwindcss.com/docs/scrollbar-gutter
       */
      "scrollbar-gutter": [{
        "scrollbar-gutter": ["auto", "stable", "both"]
      }],
      /**
       * Scrollbar Width
       * @see https://tailwindcss.com/docs/scrollbar-width
       */
      "scrollbar-w": [{
        scrollbar: ["auto", "thin", "none"]
      }],
      /**
       * Scroll Margin
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-m": [{
        "scroll-m": H()
      }],
      /**
       * Scroll Margin Inline
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mx": [{
        "scroll-mx": H()
      }],
      /**
       * Scroll Margin Block
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-my": [{
        "scroll-my": H()
      }],
      /**
       * Scroll Margin Inline Start
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-ms": [{
        "scroll-ms": H()
      }],
      /**
       * Scroll Margin Inline End
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-me": [{
        "scroll-me": H()
      }],
      /**
       * Scroll Margin Block Start
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mbs": [{
        "scroll-mbs": H()
      }],
      /**
       * Scroll Margin Block End
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mbe": [{
        "scroll-mbe": H()
      }],
      /**
       * Scroll Margin Top
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mt": [{
        "scroll-mt": H()
      }],
      /**
       * Scroll Margin Right
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mr": [{
        "scroll-mr": H()
      }],
      /**
       * Scroll Margin Bottom
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mb": [{
        "scroll-mb": H()
      }],
      /**
       * Scroll Margin Left
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-ml": [{
        "scroll-ml": H()
      }],
      /**
       * Scroll Padding
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-p": [{
        "scroll-p": H()
      }],
      /**
       * Scroll Padding Inline
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-px": [{
        "scroll-px": H()
      }],
      /**
       * Scroll Padding Block
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-py": [{
        "scroll-py": H()
      }],
      /**
       * Scroll Padding Inline Start
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-ps": [{
        "scroll-ps": H()
      }],
      /**
       * Scroll Padding Inline End
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pe": [{
        "scroll-pe": H()
      }],
      /**
       * Scroll Padding Block Start
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pbs": [{
        "scroll-pbs": H()
      }],
      /**
       * Scroll Padding Block End
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pbe": [{
        "scroll-pbe": H()
      }],
      /**
       * Scroll Padding Top
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pt": [{
        "scroll-pt": H()
      }],
      /**
       * Scroll Padding Right
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pr": [{
        "scroll-pr": H()
      }],
      /**
       * Scroll Padding Bottom
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pb": [{
        "scroll-pb": H()
      }],
      /**
       * Scroll Padding Left
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pl": [{
        "scroll-pl": H()
      }],
      /**
       * Scroll Snap Align
       * @see https://tailwindcss.com/docs/scroll-snap-align
       */
      "snap-align": [{
        snap: ["start", "end", "center", "align-none"]
      }],
      /**
       * Scroll Snap Stop
       * @see https://tailwindcss.com/docs/scroll-snap-stop
       */
      "snap-stop": [{
        snap: ["normal", "always"]
      }],
      /**
       * Scroll Snap Type
       * @see https://tailwindcss.com/docs/scroll-snap-type
       */
      "snap-type": [{
        snap: ["none", "x", "y", "both"]
      }],
      /**
       * Scroll Snap Type Strictness
       * @see https://tailwindcss.com/docs/scroll-snap-type
       */
      "snap-strictness": [{
        snap: ["mandatory", "proximity"]
      }],
      /**
       * Touch Action
       * @see https://tailwindcss.com/docs/touch-action
       */
      touch: [{
        touch: ["auto", "none", "manipulation"]
      }],
      /**
       * Touch Action X
       * @see https://tailwindcss.com/docs/touch-action
       */
      "touch-x": [{
        "touch-pan": ["x", "left", "right"]
      }],
      /**
       * Touch Action Y
       * @see https://tailwindcss.com/docs/touch-action
       */
      "touch-y": [{
        "touch-pan": ["y", "up", "down"]
      }],
      /**
       * Touch Action Pinch Zoom
       * @see https://tailwindcss.com/docs/touch-action
       */
      "touch-pz": ["touch-pinch-zoom"],
      /**
       * User Select
       * @see https://tailwindcss.com/docs/user-select
       */
      select: [{
        select: ["none", "text", "all", "auto"]
      }],
      /**
       * Will Change
       * @see https://tailwindcss.com/docs/will-change
       */
      "will-change": [{
        "will-change": ["auto", "scroll", "contents", "transform", Ie, Pe]
      }],
      // -----------
      // --- SVG ---
      // -----------
      /**
       * Fill
       * @see https://tailwindcss.com/docs/fill
       */
      fill: [{
        fill: ["none", ...ue()]
      }],
      /**
       * Stroke Width
       * @see https://tailwindcss.com/docs/stroke-width
       */
      "stroke-w": [{
        stroke: [Ut, Wr, ir, j4]
      }],
      /**
       * Stroke
       * @see https://tailwindcss.com/docs/stroke
       */
      stroke: [{
        stroke: ["none", ...ue()]
      }],
      // ---------------------
      // --- Accessibility ---
      // ---------------------
      /**
       * Forced Color Adjust
       * @see https://tailwindcss.com/docs/forced-color-adjust
       */
      "forced-color-adjust": [{
        "forced-color-adjust": ["auto", "none"]
      }]
    },
    conflictingClassGroups: {
      "container-named": ["container-type"],
      overflow: ["overflow-x", "overflow-y"],
      overscroll: ["overscroll-x", "overscroll-y"],
      inset: ["inset-x", "inset-y", "inset-bs", "inset-be", "start", "end", "top", "right", "bottom", "left"],
      "inset-x": ["start", "end", "right", "left"],
      "inset-y": ["inset-bs", "inset-be", "top", "bottom"],
      flex: ["basis", "grow", "shrink"],
      gap: ["gap-x", "gap-y"],
      "place-content": ["align-content", "justify-content"],
      "place-items": ["align-items", "justify-items"],
      "place-self": ["align-self", "justify-self"],
      p: ["px", "py", "ps", "pe", "pbs", "pbe", "pt", "pr", "pb", "pl"],
      px: ["ps", "pe", "pr", "pl"],
      py: ["pbs", "pbe", "pt", "pb"],
      m: ["mx", "my", "ms", "me", "mbs", "mbe", "mt", "mr", "mb", "ml"],
      mx: ["ms", "me", "mr", "ml"],
      my: ["mbs", "mbe", "mt", "mb"],
      size: ["w", "h"],
      // Kept for compatibility although Tailwind CSS v4 doesn't need it: font sizes without a line-height modifier don't override an earlier `leading-*` class (see `conflictingClassGroupModifiers` below). Removing it in v3.7.1 changed merge results that projects relied on, so it was restored and stays until the next major version. Overriding it with an empty array opts into the Tailwind CSS v4 behavior, see the configuration docs.
      "font-size": ["leading"],
      "fvn-normal": ["fvn-ordinal", "fvn-slashed-zero", "fvn-figure", "fvn-spacing", "fvn-fraction"],
      "fvn-ordinal": ["fvn-normal"],
      "fvn-slashed-zero": ["fvn-normal"],
      "fvn-figure": ["fvn-normal"],
      "fvn-spacing": ["fvn-normal"],
      "fvn-fraction": ["fvn-normal"],
      "line-clamp": ["display", "overflow"],
      // Tailwind emits `truncate` before the `overflow`, `text-overflow` and `whitespace` utilities, so keeping an earlier `overflow-x-auto` or `whitespace-normal` undoes part of it. A later one is meant to override just its own property.
      truncate: ["text-overflow", "overflow", "overflow-x", "overflow-y", "whitespace"],
      // Tailwind emits these utilities after `sr-only`, so keeping an earlier `relative` or `p-4` undoes the hide. Removing them is safe because `not-sr-only` resets the same properties when the element is revealed.
      // Border width and min/max sizes stay independent because `not-sr-only` doesn't reset them, so they still apply once the element is revealed. While hidden they don't undo the hide: the element is absolutely positioned and clipped away.
      // `not-sr-only` only conflicts with `sr-only`: Tailwind emits these utilities after it too, so an earlier `relative` or `p-4` is meant to apply once the element is visible.
      sr: ["not-sr", "position", "size", "w", "h", "p", "px", "py", "ps", "pe", "pbs", "pbe", "pt", "pr", "pb", "pl", "m", "mx", "my", "ms", "me", "mbs", "mbe", "mt", "mr", "mb", "ml", "overflow", "overflow-x", "overflow-y", "whitespace"],
      "not-sr": ["sr"],
      rounded: ["rounded-s", "rounded-e", "rounded-t", "rounded-r", "rounded-b", "rounded-l", "rounded-ss", "rounded-se", "rounded-ee", "rounded-es", "rounded-tl", "rounded-tr", "rounded-br", "rounded-bl"],
      "rounded-s": ["rounded-ss", "rounded-es"],
      "rounded-e": ["rounded-se", "rounded-ee"],
      "rounded-t": ["rounded-tl", "rounded-tr"],
      "rounded-r": ["rounded-tr", "rounded-br"],
      "rounded-b": ["rounded-br", "rounded-bl"],
      "rounded-l": ["rounded-tl", "rounded-bl"],
      "border-spacing": ["border-spacing-x", "border-spacing-y"],
      "border-w": ["border-w-x", "border-w-y", "border-w-s", "border-w-e", "border-w-bs", "border-w-be", "border-w-t", "border-w-r", "border-w-b", "border-w-l"],
      "border-w-x": ["border-w-s", "border-w-e", "border-w-r", "border-w-l"],
      "border-w-y": ["border-w-bs", "border-w-be", "border-w-t", "border-w-b"],
      "border-color": ["border-color-x", "border-color-y", "border-color-s", "border-color-e", "border-color-bs", "border-color-be", "border-color-t", "border-color-r", "border-color-b", "border-color-l"],
      "border-color-x": ["border-color-s", "border-color-e", "border-color-r", "border-color-l"],
      "border-color-y": ["border-color-bs", "border-color-be", "border-color-t", "border-color-b"],
      "mask-image-x-from-pos": ["mask-image-r-from-pos", "mask-image-l-from-pos"],
      "mask-image-x-to-pos": ["mask-image-r-to-pos", "mask-image-l-to-pos"],
      "mask-image-x-from-color": ["mask-image-r-from-color", "mask-image-l-from-color"],
      "mask-image-x-to-color": ["mask-image-r-to-color", "mask-image-l-to-color"],
      "mask-image-y-from-pos": ["mask-image-t-from-pos", "mask-image-b-from-pos"],
      "mask-image-y-to-pos": ["mask-image-t-to-pos", "mask-image-b-to-pos"],
      "mask-image-y-from-color": ["mask-image-t-from-color", "mask-image-b-from-color"],
      "mask-image-y-to-color": ["mask-image-t-to-color", "mask-image-b-to-color"],
      translate: ["translate-x", "translate-y", "translate-none"],
      "translate-none": ["translate", "translate-x", "translate-y", "translate-z", "translate-3d"],
      "translate-x": ["translate-none"],
      "translate-y": ["translate-none"],
      "translate-z": ["translate-none"],
      // `translate-3d` only switches the `translate` property to all three axis variables, so it composes with the axis utilities like `scale-3d` does with the scale ones. Only `translate-none` sets the property to something else.
      "translate-3d": ["translate-none"],
      "scroll-m": ["scroll-mx", "scroll-my", "scroll-ms", "scroll-me", "scroll-mbs", "scroll-mbe", "scroll-mt", "scroll-mr", "scroll-mb", "scroll-ml"],
      "scroll-mx": ["scroll-ms", "scroll-me", "scroll-mr", "scroll-ml"],
      "scroll-my": ["scroll-mbs", "scroll-mbe", "scroll-mt", "scroll-mb"],
      "scroll-p": ["scroll-px", "scroll-py", "scroll-ps", "scroll-pe", "scroll-pbs", "scroll-pbe", "scroll-pt", "scroll-pr", "scroll-pb", "scroll-pl"],
      "scroll-px": ["scroll-ps", "scroll-pe", "scroll-pr", "scroll-pl"],
      "scroll-py": ["scroll-pbs", "scroll-pbe", "scroll-pt", "scroll-pb"],
      contain: ["contain-size", "contain-layout", "contain-paint", "contain-style"],
      "contain-size": ["contain"],
      "contain-layout": ["contain"],
      "contain-paint": ["contain"],
      "contain-style": ["contain"],
      touch: ["touch-x", "touch-y", "touch-pz"],
      "touch-x": ["touch"],
      "touch-y": ["touch"],
      "touch-pz": ["touch"]
    },
    conflictingClassGroupModifiers: {
      // Only a font size with a line-height modifier like `text-lg/7` sets `line-height` directly. Without a modifier, font sizes don't conflict with `leading-*` in Tailwind CSS v4: arbitrary ones only set `font-size`, and the theme ones set `line-height: var(--tw-leading, …)`, so an earlier `leading-*` keeps applying. This entry is what's left when the `font-size` conflict in `conflictingClassGroups` is removed.
      "font-size": ["leading"]
    },
    postfixLookupClassGroups: ["container-type"],
    orderSensitiveModifiers: ["*", "**", "after", "backdrop", "before", "details-content", "file", "first-letter", "first-line", "marker", "placeholder", "selection"]
  };
}, eA = /* @__PURE__ */ T4(J4);
function tA(...a) {
  return eA(a4(a));
}
function Tb({
  children: a,
  className: n,
  contentClassName: l,
  radius: s = 999,
  bevelDepth: u = 14,
  scale: f = 48,
  aberration: d = 4,
  frost: h = 0.4,
  tint: m = 0.12,
  style: g,
  ...y
}) {
  const p = xe.useId().replace(/:/g, ""), b = xe.useRef(null), E = xe.useRef(null), [S, T] = xe.useState({ w: 0, h: 0 }), [w, R] = xe.useState(
    null
  ), [C, O] = xe.useState("pending");
  xe.useEffect(() => {
    aA() ? O("opaque") : (iA() || !nA()) && O("simple");
  }, []), xe.useEffect(() => {
    const B = b.current;
    if (!B || C !== "pending") return;
    const G = new ResizeObserver(([P]) => {
      var K;
      if (!P) return;
      const H = (K = P.borderBoxSize) == null ? void 0 : K[0], me = (H == null ? void 0 : H.inlineSize) ?? P.contentRect.width, Ee = (H == null ? void 0 : H.blockSize) ?? P.contentRect.height;
      T({
        w: Math.max(1, Math.round(me)),
        h: Math.max(1, Math.round(Ee))
      });
    });
    return G.observe(B), () => G.disconnect();
  }, [C]), xe.useEffect(() => {
    if (C !== "pending" || S.w <= 1 || S.h <= 1) return;
    let B = !1;
    return (async () => {
      const G = await uA({
        width: S.w,
        height: S.h,
        radius: Math.min(s, S.w / 2, S.h / 2),
        bevelDepth: Math.min(u, Math.min(S.w, S.h) / 2),
        dpr: Math.min(window.devicePixelRatio || 1, 2)
      });
      if (await new Promise((H) => {
        const me = new Image();
        me.onload = me.onerror = () => H(), me.src = G;
      }), B) {
        URL.revokeObjectURL(G);
        return;
      }
      E.current && URL.revokeObjectURL(E.current), E.current = G;
      const P = `lg-${p}-${S.w}x${S.h}-${Date.now().toString(36)}`;
      R({
        id: P,
        svg: cA({
          id: P,
          mapUrl: G,
          width: S.w,
          height: S.h,
          scale: f,
          aberration: d,
          frost: h
        })
      });
    })(), () => {
      B = !0;
    };
  }, [C, S.w, S.h, s, u, f, d, h, p]), xe.useEffect(
    () => () => {
      E.current && URL.revokeObjectURL(E.current);
    },
    []
  );
  const _ = C === "opaque" ? "none" : C === "simple" ? "blur(20px) saturate(1.4)" : w ? `url(#${w.id}) blur(0.5px) saturate(1.85) brightness(1.02)` : "blur(10px) saturate(1.6) brightness(1.04)";
  return /* @__PURE__ */ re.jsxs(
    "div",
    {
      ref: b,
      "data-refract": C === "pending" && w ? "true" : "false",
      className: tA(
        "relative overflow-hidden",
        C === "simple" && "bg-white/70 dark:bg-neutral-900/60",
        C === "opaque" && "bg-white dark:bg-neutral-900",
        n
      ),
      style: {
        borderRadius: s,
        backgroundColor: C === "pending" ? `rgb(255 255 255 / ${m})` : void 0,
        backdropFilter: _,
        WebkitBackdropFilter: _,
        ...g
      },
      ...y,
      children: [
        w ? /* @__PURE__ */ re.jsx(
          "span",
          {
            "aria-hidden": !0,
            className: "pointer-events-none absolute size-0 overflow-hidden",
            dangerouslySetInnerHTML: { __html: w.svg }
          },
          w.id
        ) : null,
        l ? /* @__PURE__ */ re.jsx("div", { className: l, children: a }) : a
      ]
    }
  );
}
function nA() {
  return typeof CSS > "u" || !CSS.supports ? !1 : CSS.supports("backdrop-filter", "url(#x)") || CSS.supports("-webkit-backdrop-filter", "url(#x)");
}
function aA() {
  return typeof window > "u" || !window.matchMedia ? !1 : window.matchMedia("(prefers-reduced-transparency: reduce)").matches;
}
function iA() {
  if (typeof navigator > "u") return !1;
  const a = navigator.userAgent;
  return /Safari/.test(a) && !/Chrome|Chromium|Edg|OPR/.test(a);
}
function $r(a, n, l, s, u) {
  const f = Math.abs(a) - l + u, d = Math.abs(n) - s + u, h = Math.hypot(Math.max(f, 0), Math.max(d, 0));
  return Math.min(Math.max(f, d), 0) + h - u;
}
function lA(a) {
  const n = 1 - Math.min(1, Math.max(0, a)), l = (1 - n ** 4) ** 0.75;
  if (l < 1e-6) return 0;
  const s = Math.atan(Math.min(n ** 3 / l, 8)), u = Math.sin(s) / 1.5;
  return u >= 1 ? Math.sin(s) : Math.sin(s - Math.asin(u));
}
function rA(a) {
  const n = Math.max(1, Math.ceil(a)), l = new Float32Array(n + 1);
  for (let s = 1; s <= n; s++) l[s] = l[s - 1] + lA(s / n);
  return l;
}
function sA(a, n) {
  const l = a.length - 1;
  if (n <= 0) return a[0];
  if (n >= l) return a[l];
  const s = Math.floor(n), u = n - s;
  return a[s] * (1 - u) + a[s + 1] * u;
}
function oA(a) {
  const n = a.dpr ?? 1, l = a.gain ?? 1.35, s = a.light ?? { x: -0.55, y: -0.85 }, u = Math.hypot(s.x, s.y) || 1, f = s.x / u, d = s.y / u, h = Math.max(1, Math.round(a.width * n)), m = Math.max(1, Math.round(a.height * n)), g = h / 2, y = m / 2, p = Math.min(a.radius * n, g, y), b = Math.max(1, a.bevelDepth * n), E = rA(b), S = new Float32Array(h * m);
  for (let w = 0; w < m; w++) {
    const R = w - y + 0.5;
    for (let C = 0; C < h; C++) {
      const O = $r(C - g + 0.5, R, g, y, p);
      S[w * h + C] = O > 0 ? 0 : sA(E, Math.min(b, -O));
    }
  }
  const T = new Uint8ClampedArray(h * m * 4);
  for (let w = 0; w < m; w++) {
    const R = w - y + 0.5;
    for (let C = 0; C < h; C++) {
      const O = C - g + 0.5, _ = w * h + C << 2, B = $r(O, R, g, y, p);
      if (B > 0) {
        T[_] = T[_ + 1] = T[_ + 2] = 128, T[_ + 3] = 0;
        continue;
      }
      const G = Math.max(0, C - 1), P = Math.min(h - 1, C + 1), H = Math.max(0, w - 1), me = Math.min(m - 1, w + 1), Ee = (S[w * h + P] - S[w * h + G]) / (P - G || 1), K = (S[me * h + C] - S[H * h + C]) / (me - H || 1), X = Math.max(-1, Math.min(1, Ee * l)), Y = Math.max(-1, Math.min(1, K * l));
      let U = 0;
      if (B >= -b) {
        const ae = $r(O + 1, R, g, y, p) - $r(O - 1, R, g, y, p), L = $r(O, R + 1, g, y, p) - $r(O, R - 1, g, y, p), I = Math.hypot(ae, L) || 1, q = ae / I * f + L / I * d, se = 1 - Math.min(1, -B / b);
        U = (Math.max(0, q) + Math.max(0, -q) * 0.35) * se;
      }
      T[_] = 128 + X * 127, T[_ + 1] = 128 + Y * 127, T[_ + 2] = Math.round(U * 255), T[_ + 3] = 255;
    }
  }
  return { data: T, width: h, height: m };
}
async function uA(a) {
  const { data: n, width: l, height: s } = oA(a), u = document.createElement("canvas");
  u.width = l, u.height = s;
  const f = u.getContext("2d");
  if (!f) throw new Error("2d context unavailable");
  f.putImageData(new ImageData(n, l, s), 0, 0);
  const d = await new Promise(
    (h) => u.toBlob(h, "image/png")
  );
  if (!d) throw new Error("Failed to encode displacement map");
  return URL.createObjectURL(d);
}
function cA({
  id: a,
  mapUrl: n,
  width: l,
  height: s,
  scale: u,
  aberration: f,
  frost: d
}) {
  const h = Math.ceil(u + f + 4), m = h / Math.max(1, l) * 100, g = h / Math.max(1, s) * 100, y = `x="-${m.toFixed(3)}%" y="-${g.toFixed(3)}%" width="${(100 + 2 * m).toFixed(3)}%" height="${(100 + 2 * g).toFixed(3)}%"`, p = `<feImage href="${n}" xlink:href="${n}" x="0" y="0" width="${l}" height="${s}" result="map" preserveAspectRatio="none"/>`, b = (S, T) => `<feDisplacementMap in="SourceGraphic" in2="map" scale="${S}" xChannelSelector="R" yChannelSelector="G" result="${T}"/>`, E = f <= 0 ? `${b(u, "rgb")}` : `${b(u + f, "dispR")}
  <feColorMatrix in="dispR" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red"/>
  ${b(u, "dispG")}
  <feColorMatrix in="dispG" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="green"/>
  ${b(Math.max(0, u - f), "dispB")}
  <feColorMatrix in="dispB" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue"/>
  <feBlend in="red" in2="green" mode="screen" result="rg"/>
  <feBlend in="rg" in2="blue" mode="screen" result="rgb"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="0" height="0" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden"><filter id="${a}" color-interpolation-filters="sRGB" ${y}>
  ${p}
  ${E}
  <feGaussianBlur in="rgb" stdDeviation="${d}"/>
</filter></svg>`;
}
const Ab = "bg-[#0A2454] text-white border border-white/22 hover:bg-[#0E2E69] transition-colors", a0 = "bg-[#071120]/82 text-white border border-[#B7C7E6]/24 hover:bg-[#0C1D38]/90 transition-colors", fA = "bg-[#071120]/75 text-[#B7C7E6] border border-[#B7C7E6]/18 hover:text-white hover:bg-[#0C1D38]/85 transition-colors", Rb = {
  backgroundColor: "rgba(3, 9, 20, 0.58)",
  border: "1px solid rgba(183, 199, 230, 0.22)",
  boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 14px 36px rgba(0, 0, 0, 0.42)"
};
function mo(a) {
  switch (a) {
    case "github":
      return /* @__PURE__ */ re.jsx("svg", { viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": "true", children: /* @__PURE__ */ re.jsx("path", { d: "M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" }) });
    case "download":
      return /* @__PURE__ */ re.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
        /* @__PURE__ */ re.jsx("path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }),
        /* @__PURE__ */ re.jsx("polyline", { points: "7 10 12 15 17 10" }),
        /* @__PURE__ */ re.jsx("line", { x1: "12", y1: "15", x2: "12", y2: "3" })
      ] });
    case "arrow-down":
      return /* @__PURE__ */ re.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
        /* @__PURE__ */ re.jsx("line", { x1: "12", y1: "5", x2: "12", y2: "19" }),
        /* @__PURE__ */ re.jsx("polyline", { points: "19 12 12 19 5 12" })
      ] });
    case "arrow-right":
      return /* @__PURE__ */ re.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
        /* @__PURE__ */ re.jsx("line", { x1: "5", y1: "12", x2: "19", y2: "12" }),
        /* @__PURE__ */ re.jsx("polyline", { points: "12 5 19 12 12 19" })
      ] });
    case "arrow-up-right":
      return /* @__PURE__ */ re.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
        /* @__PURE__ */ re.jsx("line", { x1: "7", y1: "17", x2: "17", y2: "7" }),
        /* @__PURE__ */ re.jsx("polyline", { points: "7 7 17 7 17 17" })
      ] });
    case "book":
      return /* @__PURE__ */ re.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
        /* @__PURE__ */ re.jsx("path", { d: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20" }),
        /* @__PURE__ */ re.jsx("path", { d: "M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" })
      ] });
    case "shield":
      return /* @__PURE__ */ re.jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ re.jsx("path", { d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" }) });
    case "home":
      return /* @__PURE__ */ re.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
        /* @__PURE__ */ re.jsx("path", { d: "m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }),
        /* @__PURE__ */ re.jsx("polyline", { points: "9 22 9 12 15 12 15 22" })
      ] });
    case "file-check":
      return /* @__PURE__ */ re.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
        /* @__PURE__ */ re.jsx("path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" }),
        /* @__PURE__ */ re.jsx("polyline", { points: "14 2 14 8 20 8" }),
        /* @__PURE__ */ re.jsx("path", { d: "m9 15 2 2 4-4" })
      ] });
    case "copy":
      return /* @__PURE__ */ re.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
        /* @__PURE__ */ re.jsx("rect", { x: "9", y: "9", width: "13", height: "13", rx: "2", ry: "2" }),
        /* @__PURE__ */ re.jsx("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" })
      ] });
    case "search":
      return /* @__PURE__ */ re.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
        /* @__PURE__ */ re.jsx("circle", { cx: "11", cy: "11", r: "8" }),
        /* @__PURE__ */ re.jsx("line", { x1: "21", y1: "21", x2: "16.65", y2: "16.65" })
      ] });
    case "chevron-up":
      return /* @__PURE__ */ re.jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ re.jsx("polyline", { points: "18 15 12 9 6 15" }) });
    case "menu":
      return /* @__PURE__ */ re.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
        /* @__PURE__ */ re.jsx("line", { x1: "3", y1: "6", x2: "21", y2: "6" }),
        /* @__PURE__ */ re.jsx("line", { x1: "3", y1: "12", x2: "21", y2: "12" }),
        /* @__PURE__ */ re.jsx("line", { x1: "3", y1: "18", x2: "21", y2: "18" })
      ] });
    case "close":
      return /* @__PURE__ */ re.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
        /* @__PURE__ */ re.jsx("line", { x1: "18", y1: "6", x2: "6", y2: "18" }),
        /* @__PURE__ */ re.jsx("line", { x1: "6", y1: "6", x2: "18", y2: "18" })
      ] });
    default:
      return;
  }
}
async function dA(a) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText == "function")
    try {
      await navigator.clipboard.writeText(a);
      return;
    } catch {
    }
  const n = document.createElement("textarea");
  n.value = a, n.setAttribute("readonly", ""), n.style.position = "fixed", n.style.opacity = "0", document.body.appendChild(n), n.select();
  const l = document.execCommand("copy");
  if (document.body.removeChild(n), !l)
    throw new Error("Clipboard copy failed");
}
function hA({
  nodes: a,
  className: n,
  radius: l,
  bevelDepth: s,
  scale: u,
  aberration: f,
  frost: d,
  style: h,
  ariaLabel: m,
  ariaLive: g
}) {
  const y = xe.useRef(null);
  return xe.useLayoutEffect(() => {
    const p = y.current;
    p && a.forEach((b) => p.appendChild(b));
  }, [a]), /* @__PURE__ */ re.jsx(
    Tb,
    {
      radius: l,
      bevelDepth: s,
      scale: u,
      aberration: f,
      frost: d,
      tint: 0.04,
      className: n,
      style: h,
      "aria-label": m,
      "aria-live": g,
      children: /* @__PURE__ */ re.jsx("div", { ref: y, style: { display: "contents" } })
    }
  );
}
function mA({ payload: a, label: n }) {
  const l = xe.useCallback(async () => {
    await dA(a);
  }, [a]);
  return /* @__PURE__ */ re.jsx(
    F3,
    {
      size: "sm",
      material: "tinted",
      className: a0,
      icon: mo("copy"),
      pendingLabel: "Copying",
      successLabel: "Copied",
      errorLabel: "Retry",
      resetAfter: 1800,
      onAction: l,
      "aria-label": `Copy command: ${a}`,
      children: n
    }
  );
}
function gA() {
  const [a, n] = xe.useState("ble"), l = xe.useCallback((s) => {
    n(s), window.dispatchEvent(
      new CustomEvent("bitchat:transport-change", { detail: { transport: s } })
    );
  }, []);
  return /* @__PURE__ */ re.jsx(
    l5,
    {
      "aria-label": "Select transport path to inspect",
      size: "md",
      value: a,
      onValueChange: l,
      highlightClassName: "bg-[#0A2454]",
      className: "border border-[#B7C7E6]/22 bg-[#040A14]/90",
      options: [
        { value: "ble", label: "Bluetooth LE" },
        { value: "lan", label: "LAN / Wi-Fi" }
      ]
    }
  );
}
function pA({ options: a }) {
  var u;
  const [n, l] = xe.useState(((u = a[0]) == null ? void 0 : u.value) ?? "all"), s = xe.useCallback((f) => {
    l(f), window.dispatchEvent(
      new CustomEvent("bitchat:filter-change", { detail: { filter: f } })
    );
  }, []);
  return /* @__PURE__ */ re.jsx("div", { className: "bitchat-filter-glass-row", role: "group", "aria-label": "Filter packages by platform", children: a.map((f) => {
    const d = n === f.value;
    return /* @__PURE__ */ re.jsx(
      hc,
      {
        size: "sm",
        material: "tinted",
        "aria-pressed": d,
        className: d ? Ab : fA,
        onClick: () => s(f.value),
        children: f.label
      },
      f.value
    );
  }) });
}
function vA({ placeholder: a }) {
  const [n, l] = xe.useState(""), s = xe.useCallback((u) => {
    l(u), window.dispatchEvent(
      new CustomEvent("bitchat:search-change", { detail: { query: u } })
    );
  }, []);
  return /* @__PURE__ */ re.jsx(
    CM,
    {
      size: "md",
      material: "tinted",
      value: n,
      onValueChange: s,
      placeholder: a,
      "aria-label": "Filter packages by filename, format, or SHA-256",
      clearLabel: "Clear package filter",
      start: mo("search"),
      className: "w-full sm:w-80 bg-[#050D1B]/90 text-white border border-[#B7C7E6]/22",
      inputClassName: "text-white placeholder:text-[#7D93BA]"
    }
  );
}
function yA() {
  const [a, n] = xe.useState(!1), l = xe.useCallback((s) => {
    const u = document.querySelector(".mobile-nav");
    u && u.classList.toggle("open", s), n(s);
  }, []);
  return xe.useEffect(() => {
    const s = document.querySelector(".mobile-nav"), u = () => l(!1), f = (h) => {
      h.key === "Escape" && l(!1);
    }, d = s ? Array.from(s.querySelectorAll("a")) : [];
    return d.forEach((h) => h.addEventListener("click", u)), document.addEventListener("keydown", f), () => {
      d.forEach((h) => h.removeEventListener("click", u)), document.removeEventListener("keydown", f);
    };
  }, [l]), /* @__PURE__ */ re.jsx(
    hc,
    {
      size: "sm",
      material: "tinted",
      className: `${a0} !px-2.5`,
      "aria-label": a ? "Close navigation menu" : "Open navigation menu",
      "aria-expanded": a,
      icon: mo(a ? "close" : "menu"),
      onClick: () => l(!a)
    }
  );
}
function bA() {
  const [a, n] = xe.useState(!1);
  xe.useEffect(() => {
    const s = () => n(window.scrollY > 360);
    return s(), window.addEventListener("scroll", s, { passive: !0 }), () => window.removeEventListener("scroll", s);
  }, []);
  const l = xe.useCallback(() => {
    const s = typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: s ? "auto" : "smooth" });
  }, []);
  return a ? /* @__PURE__ */ re.jsx(
    Tb,
    {
      radius: 999,
      bevelDepth: 10,
      scale: 24,
      aberration: 0,
      frost: 0.6,
      tint: 0.04,
      style: Rb,
      className: "inline-flex",
      children: /* @__PURE__ */ re.jsx(
        hc,
        {
          size: "md",
          material: "tinted",
          pull: !1,
          className: "bg-transparent text-white !px-3",
          "aria-label": "Back to top",
          icon: mo("chevron-up"),
          onClick: l
        }
      )
    }
  ) : null;
}
function xA() {
  const a = document.querySelector(".site-header .nav-inner");
  if (!a || a.dataset.glassMounted === "true") return;
  a.dataset.glassMounted = "true";
  const n = Array.from(a.childNodes), l = document.createElement("div");
  l.className = "nav-glass-wrapper", a.replaceWith(l), Xv.flushSync(() => {
    ki.createRoot(l).render(
      /* @__PURE__ */ re.jsx(
        hA,
        {
          nodes: n,
          className: "nav-inner nav-glass-bar",
          radius: 999,
          bevelDepth: 12,
          scale: 32,
          aberration: 0,
          frost: 0.8,
          style: Rb
        }
      )
    );
  });
}
function wA() {
  Array.from(document.querySelectorAll("a[data-glass-btn]")).forEach((n) => {
    if (n.dataset.glassMounted === "true") return;
    n.dataset.glassMounted = "true";
    const l = n.getAttribute("href") || "#", s = n.getAttribute("target") || void 0, u = n.getAttribute("rel") || void 0, f = (n.textContent || "").trim(), d = n.dataset.glassVariant || "secondary", h = n.dataset.glassSize || "md", m = n.dataset.glassIcon || void 0, g = m === "arrow-right" || m === "arrow-down" || m === "arrow-up-right" ? "end" : "start", y = n.dataset.glassIconPos || g, p = n.getAttribute("aria-label") || void 0, b = n.dataset.glassFull === "true" ? "w-full" : "", E = d === "primary", S = document.createElement("span");
    S.className = b ? "bitchat-glass-slot bitchat-glass-slot--full" : "bitchat-glass-slot", n.replaceWith(S), ki.createRoot(S).render(
      /* @__PURE__ */ re.jsx(xe.StrictMode, { children: /* @__PURE__ */ re.jsx(
        hc,
        {
          asChild: !0,
          size: h,
          material: "tinted",
          pull: h === "lg",
          className: `${E ? Ab : a0} ${b}`.trim(),
          icon: mo(m),
          iconPosition: y,
          children: /* @__PURE__ */ re.jsx("a", { href: l, target: s, rel: u, "aria-label": p, children: f })
        }
      ) })
    );
  });
}
function EA() {
  Array.from(document.querySelectorAll("button[data-glass-copy]")).forEach((n) => {
    if (n.dataset.glassMounted === "true") return;
    n.dataset.glassMounted = "true";
    const l = n.dataset.glassCopy || "", s = (n.textContent || "Copy").trim(), u = document.createElement("span");
    u.className = "bitchat-glass-slot", n.replaceWith(u), ki.createRoot(u).render(
      /* @__PURE__ */ re.jsx(xe.StrictMode, { children: /* @__PURE__ */ re.jsx(mA, { payload: l, label: s }) })
    );
  });
}
function SA() {
  const a = document.getElementById("bitchat-transport-tabs-root");
  !a || a.dataset.glassMounted === "true" || (a.dataset.glassMounted = "true", ki.createRoot(a).render(
    /* @__PURE__ */ re.jsx(xe.StrictMode, { children: /* @__PURE__ */ re.jsx(gA, {}) })
  ));
}
function MA() {
  Array.from(document.querySelectorAll("[data-glass-filter-group]")).forEach((n) => {
    if (n.dataset.glassMounted === "true") return;
    n.dataset.glassMounted = "true";
    const l = Array.from(
      n.querySelectorAll("button[data-filter]")
    ).map((s) => ({
      value: s.dataset.filter || "all",
      label: (s.textContent || "").trim()
    }));
    l.length !== 0 && ki.createRoot(n).render(
      /* @__PURE__ */ re.jsx(xe.StrictMode, { children: /* @__PURE__ */ re.jsx(pA, { options: l }) })
    );
  });
}
function TA() {
  const a = document.getElementById("pkg-search");
  if (!a || a.dataset.glassMounted === "true") return;
  a.dataset.glassMounted = "true";
  const n = a.placeholder || "Filter filename, format, or SHA-256…", l = document.createElement("div");
  l.className = "bitchat-glass-search-slot", a.replaceWith(l), ki.createRoot(l).render(
    /* @__PURE__ */ re.jsx(xe.StrictMode, { children: /* @__PURE__ */ re.jsx(vA, { placeholder: n }) })
  );
}
function AA() {
  const a = document.querySelector("[data-glass-menu-toggle]");
  !a || a.dataset.glassMounted === "true" || (a.dataset.glassMounted = "true", ki.createRoot(a).render(
    /* @__PURE__ */ re.jsx(xe.StrictMode, { children: /* @__PURE__ */ re.jsx(yA, {}) })
  ));
}
function RA() {
  const a = document.querySelector("[data-glass-back-top]");
  !a || a.dataset.glassMounted === "true" || (a.dataset.glassMounted = "true", ki.createRoot(a).render(
    /* @__PURE__ */ re.jsx(xe.StrictMode, { children: /* @__PURE__ */ re.jsx(bA, {}) })
  ));
}
function CA() {
  if (document.getElementById("bitchat-antigravity-bg")) return;
  const a = document.createElement("div");
  a.id = "bitchat-antigravity-bg", a.setAttribute("aria-hidden", "true"), document.body.prepend(a), ki.createRoot(a).render(
    /* @__PURE__ */ re.jsx(xe.StrictMode, { children: /* @__PURE__ */ re.jsx(
      p5,
      {
        colors: ["#0A2454", "#2F5FBF", "#B7C7E6"],
        count: 650,
        magnetRadius: 8,
        ringRadius: 7,
        particleSize: 0.8,
        waveAmplitude: 0.8,
        ambient: 0.2,
        opacity: 0.6,
        autoAnimate: !0,
        interactive: !0,
        clickBurst: !1,
        maxDevicePixelRatio: 1.25
      }
    ) })
  );
}
function _A() {
  const a = document.querySelector(".hero-schematic");
  if (!a) return;
  const n = document.createElement("div");
  n.className = "hero-ball", n.setAttribute("aria-label", "Decorative interactive crystal sphere"), a.replaceWith(n), ki.createRoot(n).render(
    /* @__PURE__ */ re.jsx(xe.StrictMode, { children: /* @__PURE__ */ re.jsx(
      n4,
      {
        preset: "nebula",
        color: "#2F5FBF",
        size: 0.8,
        particleCount: 9e3,
        hoverStrength: 0.7
      }
    ) })
  );
}
function Gv() {
  CA(), _A(), xA(), wA(), EA(), SA(), MA(), TA(), AA(), RA();
}
document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", Gv) : Gv();
