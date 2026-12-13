var fw = Object.defineProperty;
var dw = (a, n, l) => n in a ? fw(a, n, { enumerable: !0, configurable: !0, writable: !0, value: l }) : a[n] = l;
var ia = (a, n, l) => dw(a, typeof n != "symbol" ? n + "" : n, l);
var Bd = { exports: {} }, Is = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var e1;
function hw() {
  if (e1) return Is;
  e1 = 1;
  var a = Symbol.for("react.transitional.element"), n = Symbol.for("react.fragment");
  function l(s, o, f) {
    var d = null;
    if (f !== void 0 && (d = "" + f), o.key !== void 0 && (d = "" + o.key), "key" in o) {
      f = {};
      for (var h in o)
        h !== "key" && (f[h] = o[h]);
    } else f = o;
    return o = f.ref, {
      $$typeof: a,
      type: s,
      key: d,
      ref: o !== void 0 ? o : null,
      props: f
    };
  }
  return Is.Fragment = n, Is.jsx = l, Is.jsxs = l, Is;
}
var t1;
function mw() {
  return t1 || (t1 = 1, Bd.exports = hw()), Bd.exports;
}
var re = mw(), kd = { exports: {} }, kt = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var n1;
function gw() {
  if (n1) return kt;
  n1 = 1;
  var a = Symbol.for("react.transitional.element"), n = Symbol.for("react.portal"), l = Symbol.for("react.fragment"), s = Symbol.for("react.strict_mode"), o = Symbol.for("react.profiler"), f = Symbol.for("react.consumer"), d = Symbol.for("react.context"), h = Symbol.for("react.forward_ref"), m = Symbol.for("react.suspense"), g = Symbol.for("react.memo"), y = Symbol.for("react.lazy"), p = Symbol.for("react.activity"), b = Symbol.for("react.view_transition"), S = Symbol.iterator;
  function M(z) {
    return z === null || typeof z != "object" ? null : (z = S && z[S] || z["@@iterator"], typeof z == "function" ? z : null);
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
  function C(z, ee, k) {
    this.props = z, this.context = ee, this.refs = R, this.updater = k || T;
  }
  C.prototype.isReactComponent = {}, C.prototype.setState = function(z, ee) {
    if (typeof z != "object" && typeof z != "function" && z != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, z, ee, "setState");
  }, C.prototype.forceUpdate = function(z) {
    this.updater.enqueueForceUpdate(this, z, "forceUpdate");
  };
  function O() {
  }
  O.prototype = C.prototype;
  function _(z, ee, k) {
    this.props = z, this.context = ee, this.refs = R, this.updater = k || T;
  }
  var B = _.prototype = new O();
  B.constructor = _, w(B, C.prototype), B.isPureReactComponent = !0;
  var Y = Array.isArray;
  function Q() {
  }
  var X = { H: null, A: null, T: null, S: null }, he = Object.prototype.hasOwnProperty;
  function Se(z, ee, k) {
    var Me = k.ref;
    return {
      $$typeof: a,
      type: z,
      key: ee,
      ref: Me !== void 0 ? Me : null,
      props: k
    };
  }
  function K(z, ee) {
    return Se(z.type, ee, z.props);
  }
  function G(z) {
    return typeof z == "object" && z !== null && z.$$typeof === a;
  }
  function H(z) {
    var ee = { "=": "=0", ":": "=2" };
    return "$" + z.replace(/[=:]/g, function(k) {
      return ee[k];
    });
  }
  var U = /\/+/g;
  function te(z, ee) {
    return typeof z == "object" && z !== null && z.key != null ? H("" + z.key) : ee.toString(36);
  }
  function F(z) {
    switch (z.status) {
      case "fulfilled":
        return z.value;
      case "rejected":
        throw z.reason;
      default:
        switch (typeof z.status == "string" ? z.then(Q, Q) : (z.status = "pending", z.then(
          function(ee) {
            z.status === "pending" && (z.status = "fulfilled", z.value = ee);
          },
          function(ee) {
            z.status === "pending" && (z.status = "rejected", z.reason = ee);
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
  function V(z, ee, k, Me, ve) {
    var Be = typeof z;
    (Be === "undefined" || Be === "boolean") && (z = null);
    var ke = !1;
    if (z === null) ke = !0;
    else
      switch (Be) {
        case "bigint":
        case "string":
        case "number":
          ke = !0;
          break;
        case "object":
          switch (z.$$typeof) {
            case a:
            case n:
              ke = !0;
              break;
            case y:
              return ke = z._init, V(
                ke(z._payload),
                ee,
                k,
                Me,
                ve
              );
          }
      }
    if (ke)
      return ve = ve(z), ke = Me === "" ? "." + te(z, 0) : Me, Y(ve) ? (k = "", ke != null && (k = ke.replace(U, "$&/") + "/"), V(ve, ee, k, "", function(We) {
        return We;
      })) : ve != null && (G(ve) && (ve = K(
        ve,
        k + (ve.key == null || z && z.key === ve.key ? "" : ("" + ve.key).replace(
          U,
          "$&/"
        ) + "/") + ke
      )), ee.push(ve)), 1;
    ke = 0;
    var me = Me === "" ? "." : Me + ":";
    if (Y(z))
      for (var _e = 0; _e < z.length; _e++)
        Me = z[_e], Be = me + te(Me, _e), ke += V(
          Me,
          ee,
          k,
          Be,
          ve
        );
    else if (_e = M(z), typeof _e == "function")
      for (z = _e.call(z), _e = 0; !(Me = z.next()).done; )
        Me = Me.value, Be = me + te(Me, _e++), ke += V(
          Me,
          ee,
          k,
          Be,
          ve
        );
    else if (Be === "object") {
      if (typeof z.then == "function")
        return V(
          F(z),
          ee,
          k,
          Me,
          ve
        );
      throw ee = String(z), Error(
        "Objects are not valid as a React child (found: " + (ee === "[object Object]" ? "object with keys {" + Object.keys(z).join(", ") + "}" : ee) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return ke;
  }
  function q(z, ee, k) {
    if (z == null) return z;
    var Me = [], ve = 0;
    return V(z, Me, "", "", function(Be) {
      return ee.call(k, Be, ve++);
    }), Me;
  }
  function ie(z) {
    if (z._status === -1) {
      var ee = z._result, k = ee();
      k.then(
        function(Me) {
          (z._status === 0 || z._status === -1) && (z._status = 1, z._result = Me, k.status === void 0 && (k.status = "fulfilled", k.value = Me));
        },
        function(Me) {
          (z._status === 0 || z._status === -1) && (z._status = 2, z._result = Me, k.status === void 0 && (k.status = "rejected", k.reason = Me));
        }
      ), z._status === -1 && (z._status = 0, z._result = k);
    }
    if (z._status === 1) return z._result.default;
    throw z._result;
  }
  var oe = typeof reportError == "function" ? reportError : function(z) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var ee = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof z == "object" && z !== null && typeof z.message == "string" ? String(z.message) : String(z),
        error: z
      });
      if (!window.dispatchEvent(ee)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", z);
      return;
    }
    console.error(z);
  };
  function Pe(z) {
    var ee = X.T, k = {};
    k.types = ee !== null ? ee.types : null, X.T = k;
    try {
      var Me = z(), ve = X.S;
      ve !== null && ve(k, Me), typeof Me == "object" && Me !== null && typeof Me.then == "function" && Me.then(Q, oe);
    } catch (Be) {
      oe(Be);
    } finally {
      ee !== null && k.types !== null && (ee.types = k.types), X.T = ee;
    }
  }
  function I(z) {
    var ee = X.T;
    if (ee !== null) {
      var k = ee.types;
      k === null ? ee.types = [z] : k.indexOf(z) === -1 && k.push(z);
    } else Pe(I.bind(null, z));
  }
  var ze = {
    map: q,
    forEach: function(z, ee, k) {
      q(
        z,
        function() {
          ee.apply(this, arguments);
        },
        k
      );
    },
    count: function(z) {
      var ee = 0;
      return q(z, function() {
        ee++;
      }), ee;
    },
    toArray: function(z) {
      return q(z, function(ee) {
        return ee;
      }) || [];
    },
    only: function(z) {
      if (!G(z))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return z;
    }
  };
  return kt.Activity = p, kt.Children = ze, kt.Component = C, kt.Fragment = l, kt.Profiler = o, kt.PureComponent = _, kt.StrictMode = s, kt.Suspense = m, kt.ViewTransition = b, kt.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = X, kt.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(z) {
      return X.H.useMemoCache(z);
    }
  }, kt.addTransitionType = I, kt.cache = function(z) {
    return function() {
      return z.apply(null, arguments);
    };
  }, kt.cacheSignal = function() {
    return null;
  }, kt.cloneElement = function(z, ee, k) {
    if (z == null)
      throw Error(
        "The argument must be a React element, but you passed " + z + "."
      );
    var Me = w({}, z.props), ve = z.key;
    if (ee != null)
      for (Be in ee.key !== void 0 && (ve = "" + ee.key), ee)
        !he.call(ee, Be) || Be === "key" || Be === "__self" || Be === "__source" || Be === "ref" && ee.ref === void 0 || (Me[Be] = ee[Be]);
    var Be = arguments.length - 2;
    if (Be === 1) Me.children = k;
    else if (1 < Be) {
      for (var ke = Array(Be), me = 0; me < Be; me++)
        ke[me] = arguments[me + 2];
      Me.children = ke;
    }
    return Se(z.type, ve, Me);
  }, kt.createContext = function(z) {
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
  }, kt.createElement = function(z, ee, k) {
    var Me, ve = {}, Be = null;
    if (ee != null)
      for (Me in ee.key !== void 0 && (Be = "" + ee.key), ee)
        he.call(ee, Me) && Me !== "key" && Me !== "__self" && Me !== "__source" && (ve[Me] = ee[Me]);
    var ke = arguments.length - 2;
    if (ke === 1) ve.children = k;
    else if (1 < ke) {
      for (var me = Array(ke), _e = 0; _e < ke; _e++)
        me[_e] = arguments[_e + 2];
      ve.children = me;
    }
    if (z && z.defaultProps)
      for (Me in ke = z.defaultProps, ke)
        ve[Me] === void 0 && (ve[Me] = ke[Me]);
    return Se(z, Be, ve);
  }, kt.createRef = function() {
    return { current: null };
  }, kt.forwardRef = function(z) {
    return { $$typeof: h, render: z };
  }, kt.isValidElement = G, kt.lazy = function(z) {
    return {
      $$typeof: y,
      _payload: { _status: -1, _result: z },
      _init: ie
    };
  }, kt.memo = function(z, ee) {
    return {
      $$typeof: g,
      type: z,
      compare: ee === void 0 ? null : ee
    };
  }, kt.startTransition = Pe, kt.unstable_useCacheRefresh = function() {
    return X.H.useCacheRefresh();
  }, kt.use = function(z) {
    return X.H.use(z);
  }, kt.useActionState = function(z, ee, k) {
    return X.H.useActionState(z, ee, k);
  }, kt.useCallback = function(z, ee) {
    return X.H.useCallback(z, ee);
  }, kt.useContext = function(z) {
    return X.H.useContext(z);
  }, kt.useDebugValue = function() {
  }, kt.useDeferredValue = function(z, ee) {
    return X.H.useDeferredValue(z, ee);
  }, kt.useEffect = function(z, ee) {
    return X.H.useEffect(z, ee);
  }, kt.useEffectEvent = function(z) {
    return X.H.useEffectEvent(z);
  }, kt.useId = function() {
    return X.H.useId();
  }, kt.useImperativeHandle = function(z, ee, k) {
    return X.H.useImperativeHandle(z, ee, k);
  }, kt.useInsertionEffect = function(z, ee) {
    return X.H.useInsertionEffect(z, ee);
  }, kt.useLayoutEffect = function(z, ee) {
    return X.H.useLayoutEffect(z, ee);
  }, kt.useMemo = function(z, ee) {
    return X.H.useMemo(z, ee);
  }, kt.useOptimistic = function(z, ee) {
    return X.H.useOptimistic(z, ee);
  }, kt.useReducer = function(z, ee, k) {
    return X.H.useReducer(z, ee, k);
  }, kt.useRef = function(z) {
    return X.H.useRef(z);
  }, kt.useState = function(z) {
    return X.H.useState(z);
  }, kt.useSyncExternalStore = function(z, ee, k) {
    return X.H.useSyncExternalStore(
      z,
      ee,
      k
    );
  }, kt.useTransition = function() {
    return X.H.useTransition();
  }, kt.version = "19.3.1", kt;
}
var a1;
function Nh() {
  return a1 || (a1 = 1, kd.exports = gw()), kd.exports;
}
var be = Nh(), Ld = { exports: {} }, Ea = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var i1;
function pw() {
  if (i1) return Ea;
  i1 = 1;
  var a = Nh();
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
  }, o = Symbol.for("react.portal"), f = Symbol.for("react.recoverable"), d = Symbol.for("react.optimistic_key");
  function h(y, p, b) {
    var S = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: o,
      key: S == null ? null : S === d ? d : "" + S,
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
  return Ea.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = s, Ea.browser = function(y) {
    return { $$typeof: f, _reason: y };
  }, Ea.createPortal = function(y, p) {
    var b = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!p || p.nodeType !== 1 && p.nodeType !== 9 && p.nodeType !== 11)
      throw Error(n(299));
    return h(y, p, null, b);
  }, Ea.flushSync = function(y) {
    var p = m.T, b = s.p;
    try {
      if (m.T = null, s.p = 2, y) return y();
    } finally {
      m.T = p, s.p = b, s.d.f();
    }
  }, Ea.preconnect = function(y, p) {
    typeof y == "string" && (p ? (p = p.crossOrigin, p = typeof p == "string" ? p === "use-credentials" ? p : "" : void 0) : p = null, s.d.C(y, p));
  }, Ea.prefetchDNS = function(y) {
    typeof y == "string" && s.d.D(y);
  }, Ea.preinit = function(y, p) {
    if (typeof y == "string" && p && typeof p.as == "string") {
      var b = p.as, S = g(b, p.crossOrigin), M = typeof p.integrity == "string" ? p.integrity : void 0, T = typeof p.fetchPriority == "string" ? p.fetchPriority : void 0;
      b === "style" ? s.d.S(
        y,
        typeof p.precedence == "string" ? p.precedence : void 0,
        {
          crossOrigin: S,
          integrity: M,
          fetchPriority: T
        }
      ) : b === "script" && s.d.X(y, {
        crossOrigin: S,
        integrity: M,
        fetchPriority: T,
        nonce: typeof p.nonce == "string" ? p.nonce : void 0
      });
    }
  }, Ea.preinitModule = function(y, p) {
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
  }, Ea.preload = function(y, p) {
    if (typeof y == "string" && typeof p == "object" && p !== null && typeof p.as == "string") {
      var b = p.as, S = g(b, p.crossOrigin);
      s.d.L(y, b, {
        crossOrigin: S,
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
  }, Ea.preloadModule = function(y, p) {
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
  }, Ea.requestFormReset = function(y) {
    s.d.r(y);
  }, Ea.unstable_batchedUpdates = function(y, p) {
    return y(p);
  }, Ea.useFormState = function(y, p, b) {
    return m.H.useFormState(y, p, b);
  }, Ea.useFormStatus = function() {
    return m.H.useHostTransitionStatus();
  }, Ea.version = "19.3.1", Ea;
}
var l1;
function $v() {
  if (l1) return Ld.exports;
  l1 = 1;
  function a() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (n) {
        console.error(n);
      }
  }
  return a(), Ld.exports = pw(), Ld.exports;
}
var Wv = $v(), Ud = { exports: {} }, Zs = {}, Fd = { exports: {} }, Hd = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var r1;
function vw() {
  return r1 || (r1 = 1, (function(a) {
    function n(F, V) {
      var q = F.length;
      F.push(V);
      e: for (; 0 < q; ) {
        var ie = q - 1 >>> 1, oe = F[ie];
        if (0 < o(oe, V))
          F[ie] = V, F[q] = oe, q = ie;
        else break e;
      }
    }
    function l(F) {
      return F.length === 0 ? null : F[0];
    }
    function s(F) {
      if (F.length === 0) return null;
      var V = F[0], q = F.pop();
      if (q !== V) {
        F[0] = q;
        e: for (var ie = 0, oe = F.length, Pe = oe >>> 1; ie < Pe; ) {
          var I = 2 * (ie + 1) - 1, ze = F[I], z = I + 1, ee = F[z];
          if (0 > o(ze, q))
            z < oe && 0 > o(ee, ze) ? (F[ie] = ee, F[z] = q, ie = z) : (F[ie] = ze, F[I] = q, ie = I);
          else if (z < oe && 0 > o(ee, q))
            F[ie] = ee, F[z] = q, ie = z;
          else break e;
        }
      }
      return V;
    }
    function o(F, V) {
      var q = F.sortIndex - V.sortIndex;
      return q !== 0 ? q : F.id - V.id;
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
    var m = [], g = [], y = 1, p = null, b = 3, S = !1, M = !1, T = !1, w = !1, R = typeof setTimeout == "function" ? setTimeout : null, C = typeof clearTimeout == "function" ? clearTimeout : null, O = typeof setImmediate < "u" ? setImmediate : null;
    function _(F) {
      for (var V = l(g); V !== null; ) {
        if (V.callback === null) s(g);
        else if (V.startTime <= F)
          s(g), V.sortIndex = V.expirationTime, n(m, V);
        else break;
        V = l(g);
      }
    }
    function B(F) {
      if (T = !1, _(F), !M)
        if (l(m) !== null)
          M = !0, Y || (Y = !0, G());
        else {
          var V = l(g);
          V !== null && te(B, V.startTime - F);
        }
    }
    var Y = !1, Q = -1, X = 5, he = -1;
    function Se() {
      return w ? !0 : !(a.unstable_now() - he < X);
    }
    function K() {
      if (w = !1, Y) {
        var F = a.unstable_now();
        he = F;
        var V = !0;
        try {
          e: {
            M = !1, T && (T = !1, C(Q), Q = -1), S = !0;
            var q = b;
            try {
              t: {
                for (_(F), p = l(m); p !== null && !(p.expirationTime > F && Se()); ) {
                  var ie = p.callback;
                  if (typeof ie == "function") {
                    p.callback = null, b = p.priorityLevel;
                    var oe = ie(
                      p.expirationTime <= F
                    );
                    if (F = a.unstable_now(), typeof oe == "function") {
                      p.callback = oe, _(F), V = !0;
                      break t;
                    }
                    p === l(m) && s(m), _(F);
                  } else s(m);
                  p = l(m);
                }
                if (p !== null) V = !0;
                else {
                  var Pe = l(g);
                  Pe !== null && te(
                    B,
                    Pe.startTime - F
                  ), V = !1;
                }
              }
              break e;
            } finally {
              p = null, b = q, S = !1;
            }
            V = void 0;
          }
        } finally {
          V ? G() : Y = !1;
        }
      }
    }
    var G;
    if (typeof O == "function")
      G = function() {
        O(K);
      };
    else if (typeof MessageChannel < "u") {
      var H = new MessageChannel(), U = H.port2;
      H.port1.onmessage = K, G = function() {
        U.postMessage(null);
      };
    } else
      G = function() {
        R(K, 0);
      };
    function te(F, V) {
      Q = R(function() {
        F(a.unstable_now());
      }, V);
    }
    a.unstable_IdlePriority = 5, a.unstable_ImmediatePriority = 1, a.unstable_LowPriority = 4, a.unstable_NormalPriority = 3, a.unstable_Profiling = null, a.unstable_UserBlockingPriority = 2, a.unstable_cancelCallback = function(F) {
      F.callback = null;
    }, a.unstable_forceFrameRate = function(F) {
      0 > F || 125 < F ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : X = 0 < F ? Math.floor(1e3 / F) : 5;
    }, a.unstable_getCurrentPriorityLevel = function() {
      return b;
    }, a.unstable_next = function(F) {
      switch (b) {
        case 1:
        case 2:
        case 3:
          var V = 3;
          break;
        default:
          V = b;
      }
      var q = b;
      b = V;
      try {
        return F();
      } finally {
        b = q;
      }
    }, a.unstable_requestPaint = function() {
      w = !0;
    }, a.unstable_runWithPriority = function(F, V) {
      switch (F) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          F = 3;
      }
      var q = b;
      b = F;
      try {
        return V();
      } finally {
        b = q;
      }
    }, a.unstable_scheduleCallback = function(F, V, q) {
      var ie = a.unstable_now();
      switch (typeof q == "object" && q !== null ? (q = q.delay, q = typeof q == "number" && 0 < q ? ie + q : ie) : q = ie, F) {
        case 1:
          var oe = -1;
          break;
        case 2:
          oe = 250;
          break;
        case 5:
          oe = 1073741823;
          break;
        case 4:
          oe = 1e4;
          break;
        default:
          oe = 5e3;
      }
      return oe = q + oe, F = {
        id: y++,
        callback: V,
        priorityLevel: F,
        startTime: q,
        expirationTime: oe,
        sortIndex: -1
      }, q > ie ? (F.sortIndex = q, n(g, F), l(m) === null && F === l(g) && (T ? (C(Q), Q = -1) : T = !0, te(B, q - ie))) : (F.sortIndex = oe, n(m, F), M || S || (M = !0, Y || (Y = !0, G()))), F;
    }, a.unstable_shouldYield = Se, a.unstable_wrapCallback = function(F) {
      var V = b;
      return function() {
        var q = b;
        b = V;
        try {
          return F.apply(this, arguments);
        } finally {
          b = q;
        }
      };
    };
  })(Hd)), Hd;
}
var s1;
function yw() {
  return s1 || (s1 = 1, Fd.exports = vw()), Fd.exports;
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
var o1;
function bw() {
  if (o1) return Zs;
  o1 = 1;
  var a = yw(), n = Nh(), l = $v();
  function s(e) {
    var t = "https://react.dev/errors/" + e;
    if (1 < arguments.length) {
      t += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var i = 2; i < arguments.length; i++)
        t += "&args[]=" + encodeURIComponent(arguments[i]);
    }
    return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function o(e) {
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
      var u = i.return;
      if (u === null) break;
      var c = u.alternate;
      if (c === null) {
        if (r = u.return, r !== null) {
          i = r;
          continue;
        }
        break;
      }
      if (u.child === c.child) {
        for (c = u.child; c; ) {
          if (c === i) return m(u), e;
          if (c === r) return m(u), t;
          c = c.sibling;
        }
        throw Error(s(188));
      }
      if (i.return !== r.return) i = u, r = c;
      else {
        for (var v = !1, x = u.child; x; ) {
          if (x === i) {
            v = !0, i = u, r = c;
            break;
          }
          if (x === r) {
            v = !0, r = u, i = c;
            break;
          }
          x = x.sibling;
        }
        if (!v) {
          for (x = c.child; x; ) {
            if (x === i) {
              v = !0, i = c, r = u;
              break;
            }
            if (x === r) {
              v = !0, r = c, i = u;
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
  function p(e, t, i, r, u, c) {
    for (; e !== null; ) {
      if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && i(e, r, u, c) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && p(
        e.child,
        t,
        i,
        r,
        u,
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
  function S(e) {
    var t = !1;
    for (e = e.return; e !== null && (e.tag === 4 && (t = !0), !(e.tag === 3 || e.tag === 5 || e.tag === 27)); )
      e = e.return;
    return t;
  }
  function M(e) {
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
  function Y(e, t, i) {
    for (var r = 0, u = e; u; u = i(u)) r++;
    u = 0;
    for (var c = t; c; c = i(c)) u++;
    for (; 0 < r - u; ) e = i(e), r--;
    for (; 0 < u - r; ) t = i(t), u--;
    for (; r--; ) {
      if (e === t || t !== null && e === t.alternate)
        return e;
      e = i(e), t = i(t);
    }
    return null;
  }
  var Q = Object.assign, X = Symbol.for("react.element"), he = Symbol.for("react.transitional.element"), Se = Symbol.for("react.portal"), K = Symbol.for("react.fragment"), G = Symbol.for("react.strict_mode"), H = Symbol.for("react.profiler"), U = Symbol.for("react.consumer"), te = Symbol.for("react.context"), F = Symbol.for("react.forward_ref"), V = Symbol.for("react.suspense"), q = Symbol.for("react.suspense_list"), ie = Symbol.for("react.memo"), oe = Symbol.for("react.lazy"), Pe = Symbol.for("react.activity"), I = Symbol.for("react.legacy_hidden"), ze = Symbol.for("react.memo_cache_sentinel"), z = Symbol.for("react.view_transition"), ee = Symbol.for("react.recoverable"), k = Symbol.iterator;
  function Me(e) {
    return e === null || typeof e != "object" ? null : (e = k && e[k] || e["@@iterator"], typeof e == "function" ? e : null);
  }
  var ve = Symbol.for("react.client.reference");
  function Be(e) {
    if (e == null) return null;
    if (typeof e == "function")
      return e.$$typeof === ve ? null : e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case K:
        return "Fragment";
      case H:
        return "Profiler";
      case G:
        return "StrictMode";
      case V:
        return "Suspense";
      case q:
        return "SuspenseList";
      case Pe:
        return "Activity";
      case z:
        return "ViewTransition";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case Se:
          return "Portal";
        case te:
          return e.displayName || "Context";
        case U:
          return (e._context.displayName || "Context") + ".Consumer";
        case F:
          var t = e.render;
          return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
        case ie:
          return t = e.displayName || null, t !== null ? t : Be(e.type) || "Memo";
        case oe:
          t = e._payload, e = e._init;
          try {
            return Be(e(t));
          } catch {
          }
      }
    return null;
  }
  var ke = Array.isArray, me = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, _e = l.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, We = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, ce = [], _t = -1;
  function Mt(e) {
    return { current: e };
  }
  function xt(e) {
    0 > _t || (e.current = ce[_t], ce[_t] = null, _t--);
  }
  function $e(e, t) {
    _t++, ce[_t] = e.current, e.current = t;
  }
  var ot = Mt(null), ht = Mt(null), fe = Mt(null), De = Mt(null);
  function qe(e, t) {
    switch ($e(fe, t), $e(ht, e), $e(ot, null), t.nodeType) {
      case 9:
      case 11:
        e = (e = t.documentElement) && (e = e.namespaceURI) ? up(e) : 0;
        break;
      default:
        if (e = t.tagName, t = t.namespaceURI)
          t = up(t), e = cp(t, e);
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
    xt(ot), $e(ot, e);
  }
  function Le() {
    xt(ot), xt(ht), xt(fe);
  }
  function ut(e) {
    var t = e.memoizedState;
    t !== null && (Yr._currentValue = t.memoizedState, $e(De, e)), t = ot.current;
    var i = cp(t, e.type);
    t !== i && ($e(ht, e), $e(ot, i));
  }
  function je(e) {
    ht.current === e && (xt(ot), xt(ht)), De.current === e && (xt(De), Yr._currentValue = We);
  }
  var gt, wt;
  function yt(e) {
    if (gt === void 0)
      try {
        throw Error();
      } catch (i) {
        var t = i.stack.trim().match(/\n( *(at )?)/);
        gt = t && t[1] || "", wt = -1 < i.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < i.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + gt + e + wt;
  }
  var Nt = !1;
  function Yt(e, t) {
    if (!e || Nt) return "";
    Nt = !0;
    var i = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var r = {
        DetermineComponentFrameRoot: function() {
          try {
            if (t) {
              var Ee = function() {
                throw Error();
              };
              if (Object.defineProperty(Ee.prototype, "props", {
                set: function() {
                  throw Error();
                }
              }), typeof Reflect == "object" && Reflect.construct) {
                try {
                  Reflect.construct(Ee, []);
                } catch (Qe) {
                  var P = Qe;
                }
                Reflect.construct(e, [], Ee);
              } else {
                try {
                  Ee.call();
                } catch (Qe) {
                  P = Qe;
                }
                Ee = !1;
                try {
                  var ae = Object.getOwnPropertyDescriptor(
                    e.prototype,
                    "props"
                  );
                  Object.defineProperty(e.prototype, "props", {
                    configurable: !0,
                    set: function() {
                      throw Error();
                    }
                  }), Ee = !0, new e();
                } finally {
                  Ee && (ae !== void 0 ? Object.defineProperty(e.prototype, "props", ae) : delete e.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (Qe) {
                P = Qe;
              }
              (Ee = e()) && typeof Ee.catch == "function" && Ee.catch(function() {
              });
            }
          } catch (Qe) {
            if (Qe && P && typeof Qe.stack == "string")
              return [Qe.stack, P.stack];
          }
          return [null, null];
        }
      };
      r.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var u = Object.getOwnPropertyDescriptor(
        r.DetermineComponentFrameRoot,
        "name"
      );
      u && u.configurable && Object.defineProperty(
        r.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
      var c = r.DetermineComponentFrameRoot(), v = c[0], x = c[1];
      if (v && x) {
        var N = v.split(`
`), W = x.split(`
`);
        for (u = r = 0; r < N.length && !N[r].includes("DetermineComponentFrameRoot"); )
          r++;
        for (; u < W.length && !W[u].includes(
          "DetermineComponentFrameRoot"
        ); )
          u++;
        if (r === N.length || u === W.length)
          for (r = N.length - 1, u = W.length - 1; 1 <= r && 0 <= u && N[r] !== W[u]; )
            u--;
        for (; 1 <= r && 0 <= u; r--, u--)
          if (N[r] !== W[u]) {
            if (r !== 1 || u !== 1)
              do
                if (r--, u--, 0 > u || N[r] !== W[u]) {
                  var se = `
` + N[r].replace(" at new ", " at ");
                  return e.displayName && se.includes("<anonymous>") && (se = se.replace("<anonymous>", e.displayName)), se;
                }
              while (1 <= r && 0 <= u);
            break;
          }
      }
    } finally {
      Nt = !1, Error.prepareStackTrace = i;
    }
    return (i = e ? e.displayName || e.name : "") ? yt(i) : "";
  }
  function dn(e, t) {
    switch (e.tag) {
      case 26:
      case 27:
      case 5:
        return yt(e.type);
      case 16:
        return yt("Lazy");
      case 13:
        return e.child !== t && t !== null ? yt("Suspense Fallback") : yt("Suspense");
      case 19:
        return yt("SuspenseList");
      case 0:
      case 15:
        return Yt(e.type, !1);
      case 11:
        return Yt(e.type.render, !1);
      case 1:
        return Yt(e.type, !0);
      case 31:
        return yt("Activity");
      case 30:
        return yt("ViewTransition");
      default:
        return "";
    }
  }
  function Zt(e) {
    try {
      var t = "", i = null;
      do
        t += dn(e, i), i = e, e = e.return;
      while (e);
      return t;
    } catch (r) {
      return `
Error generating stack: ` + r.message + `
` + r.stack;
    }
  }
  var Vt = Object.prototype.hasOwnProperty, un = a.unstable_scheduleCallback, hn = a.unstable_cancelCallback, Jt = a.unstable_shouldYield, ge = a.unstable_requestPaint, Xe = a.unstable_now, Je = a.unstable_getCurrentPriorityLevel, Tt = a.unstable_ImmediatePriority, Lt = a.unstable_UserBlockingPriority, ct = a.unstable_NormalPriority, et = a.unstable_LowPriority, ue = a.unstable_IdlePriority, we = a.log, nt = a.unstable_setDisableYieldValue, Et = null, At = null;
  function Ut(e) {
    if (typeof we == "function" && nt(e), At && typeof At.setStrictMode == "function")
      try {
        At.setStrictMode(Et, e);
      } catch {
      }
  }
  var Ge = Math.clz32 ? Math.clz32 : $t, Bt = Math.log, Pt = Math.LN2;
  function $t(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (Bt(e) / Pt | 0) | 0;
  }
  var Ot = 256, en = 262144, pe = 4194304;
  function de(e) {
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
  function rt(e, t, i) {
    var r = e.pendingLanes;
    if (r === 0) return 0;
    var u = 0, c = e.suspendedLanes, v = e.pingedLanes;
    e = e.warmLanes;
    var x = r & 134217727;
    return x !== 0 ? (r = x & ~c, r !== 0 ? u = de(r) : (v &= x, v !== 0 ? u = de(v) : i || (i = x & ~e, i !== 0 && (u = de(i))))) : (x = r & ~c, x !== 0 ? u = de(x) : v !== 0 ? u = de(v) : i || (i = r & ~e, i !== 0 && (u = de(i)))), u === 0 ? 0 : t !== 0 && t !== u && (t & c) === 0 && (c = u & -u, i = t & -t, c >= i || c === 32 && (i & 4194048) !== 0) ? t : u;
  }
  function dt(e, t) {
    return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
  }
  function Ft(e, t) {
    (t & 8) !== 0 && (t |= t & 32);
    var i = e.entangledLanes;
    if (i !== 0)
      for (e = e.entanglements, i &= t; 0 < i; ) {
        var r = 31 - Ge(i), u = 1 << r;
        t |= e[r], i &= ~u;
      }
    return t;
  }
  function Ue(e, t) {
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
  function St() {
    var e = pe;
    return pe <<= 1, (pe & 62914560) === 0 && (pe = 4194304), e;
  }
  function He(e) {
    for (var t = [], i = 0; 31 > i; i++) t.push(e);
    return t;
  }
  function Ne(e, t) {
    e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
  }
  function Ye(e, t, i, r, u, c) {
    var v = e.pendingLanes;
    e.pendingLanes = i, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= i, e.entangledLanes &= i, e.errorRecoveryDisabledLanes &= i, e.shellSuspendCounter = 0;
    var x = e.entanglements, N = e.expirationTimes, W = e.hiddenUpdates;
    for (i = v & ~i; 0 < i; ) {
      var se = 31 - Ge(i), Ee = 1 << se;
      x[se] = 0, N[se] = -1;
      var P = W[se];
      if (P !== null)
        for (W[se] = null, se = 0; se < P.length; se++) {
          var ae = P[se];
          ae !== null && (ae.lane &= -536870913);
        }
      i &= ~Ee;
    }
    r !== 0 && Ie(e, r, 0), c !== 0 && u === 0 && e.tag !== 0 && (e.suspendedLanes |= c & ~(v & ~t));
  }
  function Ie(e, t, i) {
    e.pendingLanes |= t, e.suspendedLanes &= ~t;
    var r = 31 - Ge(t);
    e.entangledLanes |= t, e.entanglements[r] = e.entanglements[r] | 1073741824 | i & 261930;
  }
  function at(e, t) {
    var i = e.entangledLanes |= t;
    for (e = e.entanglements; i; ) {
      var r = 31 - Ge(i), u = 1 << r;
      u & t | e[r] & t && (e[r] |= t), i &= ~u;
    }
  }
  function Tn(e, t) {
    var i = t & -t;
    return i = (i & 42) !== 0 ? 1 : En(i), (i & (e.suspendedLanes | t)) !== 0 ? 0 : i;
  }
  function En(e) {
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
  function Un() {
    var e = _e.p;
    return e !== 0 ? e : (e = window.event, e === void 0 ? 32 : Ip(e.type));
  }
  function jn(e, t) {
    var i = _e.p;
    try {
      return _e.p = e, t();
    } finally {
      _e.p = i;
    }
  }
  var yn = Math.random().toString(36).slice(2), E = "__reactFiber$" + yn, A = "__reactProps$" + yn, L = "__reactContainer$" + yn, Z = "__reactEvents$" + yn, D = "__reactListeners$" + yn, J = "__reactHandles$" + yn, le = "__reactResources$" + yn, ye = "__reactMarker$" + yn, Ae = "__reactLoad$" + yn;
  function Ce(e) {
    delete e[E], delete e[A], delete e[D], delete e[J];
  }
  function Oe(e) {
    var t;
    if (t = e[E]) return t;
    for (var i = e.parentNode; i; ) {
      if (t = i[L] || i[E]) {
        if (i = t.alternate, t.child !== null || i !== null && i.child !== null)
          for (e = Rp(e); e !== null; ) {
            if (i = e[E]) return i;
            e = Rp(e);
          }
        return t;
      }
      e = i, i = e.parentNode;
    }
    return null;
  }
  function Te(e) {
    if (e = e[E] || e[L]) {
      var t = e.tag;
      if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3)
        return e;
    }
    return null;
  }
  function Fe(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
    throw Error(s(33));
  }
  function Ve(e) {
    var t = e[le];
    return t || (t = e[le] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
  }
  function tt(e) {
    e[ye] = !0;
  }
  function Ht(e) {
    e[Ae] = void 0;
  }
  var Re = /* @__PURE__ */ new Set(), bn = {};
  function mn(e, t) {
    rn(e, t), rn(e + "Capture", t);
  }
  function rn(e, t) {
    for (bn[e] = t, e = 0; e < t.length; e++)
      Re.add(t[e]);
  }
  var qt = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), Zn = {}, na = {};
  function Rt(e) {
    return Vt.call(na, e) ? !0 : Vt.call(Zn, e) ? !1 : qt.test(e) ? na[e] = !0 : (Zn[e] = !0, !1);
  }
  var Dt = !1;
  function sn() {
    var e = Dt;
    return Dt = !1, e;
  }
  function Sn(e, t, i) {
    if (Rt(t))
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
  function An(e, t, i) {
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
  function Fn(e, t, i, r) {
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
  function cn(e) {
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
  function Xn(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function Wt(e, t, i) {
    var r = Object.getOwnPropertyDescriptor(
      e.constructor.prototype,
      t
    );
    if (!e.hasOwnProperty(t) && typeof r < "u" && typeof r.get == "function" && typeof r.set == "function") {
      var u = r.get, c = r.set;
      return Object.defineProperty(e, t, {
        configurable: !0,
        get: function() {
          return u.call(this);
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
  function bt(e) {
    if (!e._valueTracker) {
      var t = Xn(e) ? "checked" : "value";
      e._valueTracker = Wt(
        e,
        t,
        "" + e[t]
      );
    }
  }
  function mt(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var i = t.getValue(), r = "";
    return e && (r = Xn(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== i ? (t.setValue(e), !0) : !1;
  }
  var zt = /[\n"\\]/g;
  function Xt(e) {
    return e.replace(
      zt,
      function(t) {
        return "\\" + t.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function xn(e, t, i, r, u, c, v, x) {
    e.name = "", v != null && typeof v != "function" && typeof v != "symbol" && typeof v != "boolean" ? e.type = v : e.removeAttribute("type"), t != null ? v === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + cn(t)) : e.value !== "" + cn(t) && (e.value = "" + cn(t)) : v !== "submit" && v !== "reset" || e.removeAttribute("value"), t != null ? v === "number" && e.value == t ? On(e, cn(e.value)) : On(e, cn(t)) : i != null ? On(e, cn(i)) : r != null && e.removeAttribute("value"), u == null && c != null && (e.defaultChecked = !!c), u != null && (e.checked = u && typeof u != "function" && typeof u != "symbol"), x != null && typeof x != "function" && typeof x != "symbol" && typeof x != "boolean" ? e.name = "" + cn(x) : e.removeAttribute("name");
  }
  function Qn(e, t, i, r, u, c, v, x) {
    if (c != null && typeof c != "function" && typeof c != "symbol" && typeof c != "boolean" && (e.type = c), t != null || i != null) {
      if (!(c !== "submit" && c !== "reset" || t != null)) {
        bt(e);
        return;
      }
      i = i != null ? "" + cn(i) : "", t = t != null ? "" + cn(t) : i, x || t === e.value || (e.value = t), e.defaultValue = t;
    }
    r = r ?? u, r = typeof r != "function" && typeof r != "symbol" && !!r, e.checked = x ? e.checked : !!r, e.defaultChecked = !!r, v != null && typeof v != "function" && typeof v != "symbol" && typeof v != "boolean" && (e.name = v), bt(e);
  }
  function On(e, t) {
    e.defaultValue !== "" + t && (e.defaultValue = "" + t);
  }
  function Rn(e, t, i, r) {
    if (e = e.options, t) {
      t = {};
      for (var u = 0; u < i.length; u++)
        t["$" + i[u]] = !0;
      for (i = 0; i < e.length; i++)
        u = t.hasOwnProperty("$" + e[i].value), e[i].selected !== u && (e[i].selected = u), u && r && (e[i].defaultSelected = !0);
    } else {
      for (i = "" + cn(i), t = null, u = 0; u < e.length; u++) {
        if (e[u].value === i) {
          e[u].selected = !0, r && (e[u].defaultSelected = !0);
          return;
        }
        t !== null || e[u].disabled || (t = e[u]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function Kn(e, t, i) {
    if (t != null && (t = "" + cn(t), t !== e.value && (e.value = t), i == null)) {
      e.defaultValue !== t && (e.defaultValue = t);
      return;
    }
    e.defaultValue = i != null ? "" + cn(i) : "";
  }
  function Hn(e, t, i, r) {
    if (t == null) {
      if (r != null) {
        if (i != null) throw Error(s(92));
        if (ke(r)) {
          if (1 < r.length) throw Error(s(93));
          r = r[0];
        }
        i = r;
      }
      i == null && (i = ""), t = i;
    }
    i = cn(t), e.defaultValue = i, r = e.textContent, r === i && r !== "" && r !== null && (e.value = r), bt(e);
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
  var fn = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function gn(e, t, i) {
    var r = t.indexOf("--") === 0;
    i == null || typeof i == "boolean" || i === "" ? r ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : r ? e.setProperty(t, i) : typeof i != "number" || i === 0 || fn.has(t) ? t === "float" ? e.cssFloat = i : e[t] = ("" + i).trim() : e[t] = i + "px";
  }
  function Aa(e, t, i) {
    if (t != null && typeof t != "object")
      throw Error(s(62));
    if (e = e.style, i != null) {
      for (var r in i)
        !i.hasOwnProperty(r) || t != null && t.hasOwnProperty(r) || (r.indexOf("--") === 0 ? e.setProperty(r, "") : r === "float" ? e.cssFloat = "" : e[r] = "", Dt = !0);
      for (var u in t)
        r = t[u], t.hasOwnProperty(u) && i[u] !== r && (gn(e, u, r), Dt = !0);
    } else
      for (var c in t)
        t.hasOwnProperty(c) && gn(e, c, t[c]);
  }
  function Za(e) {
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
  function xi(e) {
    return ri.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
  }
  function Yn() {
  }
  var Ui = null;
  function Fi(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var Qt = null, $n = null;
  function wi(e) {
    var t = Te(e);
    if (t && (e = t.stateNode)) {
      var i = e[A] || null;
      e: switch (e = t.stateNode, t.type) {
        case "input":
          if (xn(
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
              'input[name="' + Xt(
                "" + t
              ) + '"][type="radio"]'
            ), t = 0; t < i.length; t++) {
              var r = i[t];
              if (r !== e && r.form === e.form) {
                var u = r[A] || null;
                if (!u) throw Error(s(90));
                xn(
                  r,
                  u.value,
                  u.defaultValue,
                  u.defaultValue,
                  u.checked,
                  u.defaultChecked,
                  u.type,
                  u.name
                );
              }
            }
            for (t = 0; t < i.length; t++)
              r = i[t], r.form === e.form && mt(r);
          }
          break e;
        case "textarea":
          Kn(e, i.value, i.defaultValue);
          break e;
        case "select":
          t = i.value, t != null && Rn(e, !!i.multiple, t, !1);
      }
    }
  }
  var si = !1;
  function kl(e, t, i) {
    if (si) return e(t, i);
    si = !0;
    try {
      var r = e(t);
      return r;
    } finally {
      if (si = !1, (Qt !== null || $n !== null) && (hu(), Qt && (t = Qt, e = $n, $n = Qt = null, wi(t), e)))
        for (t = 0; t < e.length; t++) wi(e[t]);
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
  var da = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), Oa = !1;
  if (da)
    try {
      var Wn = {};
      Object.defineProperty(Wn, "passive", {
        get: function() {
          Oa = !0;
        }
      }), window.addEventListener("test", Wn, Wn), window.removeEventListener("test", Wn, Wn);
    } catch {
      Oa = !1;
    }
  var oi = null, cr = null, Ll = null;
  function ss() {
    if (Ll) return Ll;
    var e, t = cr, i = t.length, r, u = "value" in oi ? oi.value : oi.textContent, c = u.length;
    for (e = 0; e < i && t[e] === u[e]; e++) ;
    var v = i - e;
    for (r = 1; r <= v && t[i - r] === u[c - r]; r++) ;
    return Ll = u.slice(e, 1 < r ? 1 - r : void 0);
  }
  function Ul(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function Ke() {
    return !0;
  }
  function ua() {
    return !1;
  }
  function pn(e) {
    function t(i, r, u, c, v) {
      this._reactName = i, this._targetInst = u, this.type = r, this.nativeEvent = c, this.target = v, this.currentTarget = null;
      for (var x in e)
        e.hasOwnProperty(x) && (i = e[x], this[x] = i ? i(c) : c[x]);
      return this.isDefaultPrevented = (c.defaultPrevented != null ? c.defaultPrevented : c.returnValue === !1) ? Ke : ua, this.isPropagationStopped = ua, this;
    }
    return Q(t.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var i = this.nativeEvent;
        i && (i.preventDefault ? i.preventDefault() : typeof i.returnValue != "unknown" && (i.returnValue = !1), this.isDefaultPrevented = Ke);
      },
      stopPropagation: function() {
        var i = this.nativeEvent;
        i && (i.stopPropagation ? i.stopPropagation() : typeof i.cancelBubble != "unknown" && (i.cancelBubble = !0), this.isPropagationStopped = Ke);
      },
      persist: function() {
      },
      isPersistent: Ke
    }), t;
  }
  var Vn = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(e) {
      return e.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, Da = pn(Vn), Jn = Q({}, Vn, { view: 0, detail: 0 }), fr = pn(Jn), yc, bc, os, yo = Q({}, Jn, {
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
    getModifierState: wc,
    button: 0,
    buttons: 0,
    relatedTarget: function(e) {
      return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
    },
    movementX: function(e) {
      return "movementX" in e ? e.movementX : (e !== os && (os && e.type === "mousemove" ? (yc = e.screenX - os.screenX, bc = e.screenY - os.screenY) : bc = yc = 0, os = e), yc);
    },
    movementY: function(e) {
      return "movementY" in e ? e.movementY : bc;
    }
  }), s0 = pn(yo), Ub = Q({}, yo, { dataTransfer: 0 }), Fb = pn(Ub), Hb = Q({}, Jn, { relatedTarget: 0 }), xc = pn(Hb), qb = Q({}, Vn, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), Gb = pn(qb), jb = Q({}, Vn, {
    clipboardData: function(e) {
      return "clipboardData" in e ? e.clipboardData : window.clipboardData;
    }
  }), Xb = pn(jb), Yb = Q({}, Vn, { data: 0 }), o0 = pn(Yb), Vb = {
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
  }, Pb = {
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
  }, Ib = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function Zb(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = Ib[e]) ? !!t[e] : !1;
  }
  function wc() {
    return Zb;
  }
  var Qb = Q({}, Jn, {
    key: function(e) {
      if (e.key) {
        var t = Vb[e.key] || e.key;
        if (t !== "Unidentified") return t;
      }
      return e.type === "keypress" ? (e = Ul(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? Pb[e.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: wc,
    charCode: function(e) {
      return e.type === "keypress" ? Ul(e) : 0;
    },
    keyCode: function(e) {
      return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    },
    which: function(e) {
      return e.type === "keypress" ? Ul(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    }
  }), Kb = pn(Qb), $b = Q({}, yo, {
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
  }), u0 = pn($b), Wb = Q({}, Vn, { submitter: 0 }), Jb = pn(Wb), e2 = Q({}, Jn, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: wc
  }), t2 = pn(e2), n2 = Q({}, Vn, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), a2 = pn(n2), i2 = Q({}, yo, {
    deltaX: function(e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function(e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), l2 = pn(i2), r2 = Q({}, Vn, {
    newState: 0,
    oldState: 0,
    source: 0
  }), s2 = pn(r2), o2 = [9, 13, 27, 32], Ec = da && "CompositionEvent" in window, us = null;
  da && "documentMode" in document && (us = document.documentMode);
  var u2 = da && "TextEvent" in window && !us, c0 = da && (!Ec || us && 8 < us && 11 >= us), f0 = " ", d0 = !1;
  function h0(e, t) {
    switch (e) {
      case "keyup":
        return o2.indexOf(t.keyCode) !== -1;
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
  function m0(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var dr = !1;
  function c2(e, t) {
    switch (e) {
      case "compositionend":
        return m0(t);
      case "keypress":
        return t.which !== 32 ? null : (d0 = !0, f0);
      case "textInput":
        return e = t.data, e === f0 && d0 ? null : e;
      default:
        return null;
    }
  }
  function f2(e, t) {
    if (dr)
      return e === "compositionend" || !Ec && h0(e, t) ? (e = ss(), Ll = cr = oi = null, dr = !1, e) : null;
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
        return c0 && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var d2 = {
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
  function g0(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!d2[e.type] : t === "textarea";
  }
  function p0(e, t, i, r) {
    Qt ? $n ? $n.push(r) : $n = [r] : Qt = r, t = bu(t, "onChange"), 0 < t.length && (i = new Da(
      "onChange",
      "change",
      null,
      i,
      r
    ), e.push({ event: i, listeners: t }));
  }
  var cs = null, fs = null;
  function h2(e) {
    ap(e, 0);
  }
  function bo(e) {
    var t = Fe(e);
    if (mt(t)) return e;
  }
  function v0(e, t) {
    if (e === "change") return t;
  }
  var y0 = !1;
  if (da) {
    var Sc;
    if (da) {
      var Mc = "oninput" in document;
      if (!Mc) {
        var b0 = document.createElement("div");
        b0.setAttribute("oninput", "return;"), Mc = typeof b0.oninput == "function";
      }
      Sc = Mc;
    } else Sc = !1;
    y0 = Sc && (!document.documentMode || 9 < document.documentMode);
  }
  function x0() {
    cs && (cs.detachEvent("onpropertychange", w0), fs = cs = null);
  }
  function w0(e) {
    if (e.propertyName === "value" && bo(fs)) {
      var t = [];
      p0(
        t,
        fs,
        e,
        Fi(e)
      ), kl(h2, t);
    }
  }
  function m2(e, t, i) {
    e === "focusin" ? (x0(), cs = t, fs = i, cs.attachEvent("onpropertychange", w0)) : e === "focusout" && x0();
  }
  function g2(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return bo(fs);
  }
  function p2(e, t) {
    if (e === "click") return bo(t);
  }
  function v2(e, t) {
    if (e === "input" || e === "change")
      return bo(t);
  }
  function y2(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var qa = typeof Object.is == "function" ? Object.is : y2;
  function ds(e, t) {
    if (qa(e, t)) return !0;
    if (typeof e != "object" || e === null || typeof t != "object" || t === null)
      return !1;
    var i = Object.keys(e), r = Object.keys(t);
    if (i.length !== r.length) return !1;
    for (r = 0; r < i.length; r++) {
      var u = i[r];
      if (!Vt.call(t, u) || !qa(e[u], t[u]))
        return !1;
    }
    return !0;
  }
  function Tc(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  function E0(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function S0(e, t) {
    var i = E0(e);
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
      i = E0(i);
    }
  }
  function M0(e, t) {
    return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? M0(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
  }
  function T0(e) {
    e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
    for (var t = Tc(e.document); t instanceof e.HTMLIFrameElement; ) {
      try {
        var i = typeof t.contentWindow.location.href == "string";
      } catch {
        i = !1;
      }
      if (i) e = t.contentWindow;
      else break;
      t = Tc(e.document);
    }
    return t;
  }
  function Ac(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
  }
  var b2 = da && "documentMode" in document && 11 >= document.documentMode, hr = null, Rc = null, hs = null, Cc = !1;
  function A0(e, t, i) {
    var r = i.window === i ? i.document : i.nodeType === 9 ? i : i.ownerDocument;
    Cc || hr == null || hr !== Tc(r) || (r = hr, "selectionStart" in r && Ac(r) ? r = { start: r.selectionStart, end: r.selectionEnd } : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = {
      anchorNode: r.anchorNode,
      anchorOffset: r.anchorOffset,
      focusNode: r.focusNode,
      focusOffset: r.focusOffset
    }), hs && ds(hs, r) || (hs = r, r = bu(Rc, "onSelect"), 0 < r.length && (t = new Da(
      "onSelect",
      "select",
      null,
      t,
      i
    ), e.push({ event: t, listeners: r }), t.target = hr)));
  }
  function Fl(e, t) {
    var i = {};
    return i[e.toLowerCase()] = t.toLowerCase(), i["Webkit" + e] = "webkit" + t, i["Moz" + e] = "moz" + t, i;
  }
  var mr = {
    animationend: Fl("Animation", "AnimationEnd"),
    animationiteration: Fl("Animation", "AnimationIteration"),
    animationstart: Fl("Animation", "AnimationStart"),
    transitionrun: Fl("Transition", "TransitionRun"),
    transitionstart: Fl("Transition", "TransitionStart"),
    transitioncancel: Fl("Transition", "TransitionCancel"),
    transitionend: Fl("Transition", "TransitionEnd")
  }, _c = {}, R0 = {};
  da && (R0 = document.createElement("div").style, "AnimationEvent" in window || (delete mr.animationend.animation, delete mr.animationiteration.animation, delete mr.animationstart.animation), "TransitionEvent" in window || delete mr.transitionend.transition);
  function Hl(e) {
    if (_c[e]) return _c[e];
    if (!mr[e]) return e;
    var t = mr[e], i;
    for (i in t)
      if (t.hasOwnProperty(i) && i in R0)
        return _c[e] = t[i];
    return e;
  }
  var C0 = Hl("animationend"), _0 = Hl("animationiteration"), z0 = Hl("animationstart"), x2 = Hl("transitionrun"), w2 = Hl("transitionstart"), E2 = Hl("transitioncancel"), O0 = Hl("transitionend"), D0 = /* @__PURE__ */ new Map(), zc = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  zc.push("scrollEnd");
  function ui(e, t) {
    D0.set(e, t), mn(t, [e]);
  }
  var S2 = 0;
  function Hi(e, t) {
    if (e.name != null && e.name !== "auto") return e.name;
    if (t.autoName !== null) return t.autoName;
    e = hi.identifierPrefix;
    var i = S2++;
    return e = "_" + e + "t_" + i.toString(32) + "_", t.autoName = e;
  }
  function N0(e) {
    if (e == null || typeof e == "string")
      return e;
    var t = null, i = Br;
    if (i !== null)
      for (var r = 0; r < i.length; r++) {
        var u = e[i[r]];
        if (u != null) {
          if (u === "none") return "none";
          t = t == null ? u : t + (" " + u);
        }
      }
    return t ?? e.default;
  }
  function qi(e, t) {
    return e = N0(e), t = N0(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
  }
  var xo = typeof reportError == "function" ? reportError : function(e) {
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
  }, Qa = [], gr = 0, Oc = 0;
  function wo() {
    for (var e = gr, t = Oc = gr = 0; t < e; ) {
      var i = Qa[t];
      Qa[t++] = null;
      var r = Qa[t];
      Qa[t++] = null;
      var u = Qa[t];
      Qa[t++] = null;
      var c = Qa[t];
      if (Qa[t++] = null, r !== null && u !== null) {
        var v = r.pending;
        v === null ? u.next = u : (u.next = v.next, v.next = u), r.pending = u;
      }
      c !== 0 && B0(i, u, c);
    }
  }
  function Eo(e, t, i, r) {
    Qa[gr++] = e, Qa[gr++] = t, Qa[gr++] = i, Qa[gr++] = r, Oc |= r, e.lanes |= r, e = e.alternate, e !== null && (e.lanes |= r);
  }
  function Dc(e, t, i, r) {
    return Eo(e, t, i, r), So(e);
  }
  function ql(e, t) {
    return Eo(e, null, null, t), So(e);
  }
  function B0(e, t, i) {
    e.lanes |= i;
    var r = e.alternate;
    r !== null && (r.lanes |= i);
    for (var u = !1, c = e.return; c !== null; )
      c.childLanes |= i, r = c.alternate, r !== null && (r.childLanes |= i), c.tag === 22 && (e = c.stateNode, e === null || e._visibility & 1 || (u = !0)), e = c, c = c.return;
    return e.tag === 3 ? (c = e.stateNode, u && t !== null && (u = 31 - Ge(i), e = c.hiddenUpdates, r = e[u], r === null ? e[u] = [t] : r.push(t), t.lane = i | 536870912), c) : null;
  }
  function So(e) {
    if (50 < ks)
      throw ks = 0, du = null, Error(s(185));
    for (var t = e.return; t !== null; )
      e = t, t = e.return;
    return e.tag === 3 ? e.stateNode : null;
  }
  var pr = {};
  function M2(e, t, i, r) {
    this.tag = e, this.key = i, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function Na(e, t, i, r) {
    return new M2(e, t, i, r);
  }
  function Nc(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function Gi(e, t) {
    var i = e.alternate;
    return i === null ? (i = Na(
      e.tag,
      t,
      e.key,
      e.mode
    ), i.elementType = e.elementType, i.type = e.type, i.stateNode = e.stateNode, i.alternate = e, e.alternate = i) : (i.pendingProps = t, i.type = e.type, i.flags = 0, i.subtreeFlags = 0, i.deletions = null), i.flags = e.flags & 1206910976, i.childLanes = e.childLanes, i.lanes = e.lanes, i.child = e.child, i.memoizedProps = e.memoizedProps, i.memoizedState = e.memoizedState, i.updateQueue = e.updateQueue, t = e.dependencies, i.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, i.sibling = e.sibling, i.index = e.index, i.ref = e.ref, i.refCleanup = e.refCleanup, i;
  }
  function k0(e, t) {
    e.flags &= 1206910978;
    var i = e.alternate;
    return i === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = i.childLanes, e.lanes = i.lanes, e.child = i.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = i.memoizedProps, e.memoizedState = i.memoizedState, e.updateQueue = i.updateQueue, e.type = i.type, t = i.dependencies, e.dependencies = t === null ? null : {
      lanes: t.lanes,
      firstContext: t.firstContext
    }), e;
  }
  function Mo(e, t, i, r, u, c) {
    var v = 0;
    if (r = e, typeof r == "function") Nc(r) && (v = 1);
    else if (typeof r == "string")
      v = Wx(
        e,
        i,
        ot.current
      ) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
    else
      e: switch (r) {
        case Pe:
          return e = Na(31, i, t, u), e.elementType = Pe, e.lanes = c, e;
        case K:
          return Gl(i.children, u, c, t);
        case G:
          v = 8, u |= 24;
          break;
        case H:
          return e = Na(12, i, t, u | 2), e.elementType = H, e.lanes = c, e;
        case V:
          return e = Na(13, i, t, u), e.elementType = V, e.lanes = c, e;
        case q:
          return e = Na(19, i, t, u), e.elementType = q, e.lanes = c, e;
        case I:
        case z:
          return e = u | 32, e = Na(30, i, t, e), e.elementType = z, e.lanes = c, e.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }, e;
        default:
          if (typeof r == "object" && r !== null)
            switch (r.$$typeof) {
              case te:
                v = 10;
                break e;
              case U:
                v = 9;
                break e;
              case F:
                v = 11;
                break e;
              case ie:
                v = 14;
                break e;
              case oe:
                v = 16, r = null;
                break e;
            }
          v = 29, i = Error(
            s(130, e === null ? "null" : typeof e, "")
          ), r = null;
      }
    return t = Na(v, i, t, u), t.elementType = e, t.type = r, t.lanes = c, t;
  }
  function Gl(e, t, i, r) {
    return e = Na(7, e, r, t), e.lanes = i, e;
  }
  function Bc(e, t, i) {
    return e = Na(6, e, null, t), e.lanes = i, e;
  }
  function L0(e) {
    var t = Na(18, null, null, 0);
    return t.stateNode = e, t;
  }
  function kc(e, t, i) {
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
  var U0 = /* @__PURE__ */ new WeakMap();
  function Ka(e, t) {
    if (typeof e == "object" && e !== null) {
      var i = U0.get(e);
      return i !== void 0 ? i : (t = {
        value: e,
        source: t,
        stack: Zt(t)
      }, U0.set(e, t), t);
    }
    return {
      value: e,
      source: t,
      stack: Zt(t)
    };
  }
  var vr = [], yr = 0, To = null, ms = 0, $a = [], Wa = 0, tl = null, Ei = 1, Si = "";
  function ji(e, t) {
    vr[yr++] = ms, vr[yr++] = To, To = e, ms = t;
  }
  function F0(e, t, i) {
    $a[Wa++] = Ei, $a[Wa++] = Si, $a[Wa++] = tl, tl = e;
    var r = Ei;
    e = Si;
    var u = 32 - Ge(r) - 1;
    r &= ~(1 << u), i += 1;
    var c = 32 - Ge(t) + u;
    if (30 < c) {
      var v = u - u % 5;
      c = (r & (1 << v) - 1).toString(32), r >>= v, u -= v, Ei = 1 << 32 - Ge(t) + u | i << u | r, Si = c + e;
    } else
      Ei = 1 << c | i << u | r, Si = e;
  }
  function Ao(e) {
    e.return !== null && (ji(e, 1), F0(e, 1, 0));
  }
  function Lc(e) {
    for (; e === To; )
      To = vr[--yr], vr[yr] = null, ms = vr[--yr], vr[yr] = null;
    for (; e === tl; )
      tl = $a[--Wa], $a[Wa] = null, Si = $a[--Wa], $a[Wa] = null, Ei = $a[--Wa], $a[Wa] = null;
  }
  function H0(e, t) {
    $a[Wa++] = Ei, $a[Wa++] = Si, $a[Wa++] = tl, Ei = t.id, Si = t.overflow, tl = e;
  }
  var ha = null, kn = null, Kt = !1, nl = null, Ja = !1, Uc = Error(s(519));
  function al(e) {
    var t = Error(
      s(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw gs(Ka(t, e)), Uc;
  }
  function q0(e) {
    var t = e.stateNode, i = e.type, r = e.memoizedProps;
    switch (t[E] = e, t[A] = r, i) {
      case "dialog":
        nn("cancel", t), nn("close", t);
        break;
      case "iframe":
      case "object":
      case "embed":
        nn("load", t);
        break;
      case "video":
      case "audio":
        for (i = 0; i < Us.length; i++)
          nn(Us[i], t);
        break;
      case "source":
        nn("error", t);
        break;
      case "img":
      case "image":
      case "link":
        nn("error", t), nn("load", t);
        break;
      case "details":
        nn("toggle", t);
        break;
      case "input":
        nn("invalid", t), Qn(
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
        nn("invalid", t);
        break;
      case "textarea":
        nn("invalid", t), Hn(t, r.value, r.defaultValue, r.children);
    }
    i = r.children, typeof i != "string" && typeof i != "number" && typeof i != "bigint" || t.textContent === "" + i || r.suppressHydrationWarning === !0 || sp(t.textContent, i) ? (r.popover != null && (nn("beforetoggle", t), nn("toggle", t)), r.onScroll != null && nn("scroll", t), r.onScrollEnd != null && nn("scrollend", t), r.onClick != null && (t.onclick = Yn), t = !0) : t = !1, t || al(e, !0);
  }
  function Ro(e) {
    for (ha = e.return; ha; )
      switch (ha.tag) {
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
          ha = ha.return;
      }
  }
  function br(e) {
    if (e !== ha) return !1;
    if (!Kt) return Ro(e), Kt = !0, !1;
    var t = e.tag, i;
    if ((i = t !== 3 && t !== 27) && ((i = t === 5) && (i = e.type, i = !(i !== "form" && i !== "button") || md(e.type, e.memoizedProps)), i = !i), i && kn && al(e), Ro(e), t === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(s(317));
      kn = Ap(e);
    } else if (t === 31) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(s(317));
      kn = Ap(e);
    } else
      t === 27 ? (t = kn, bl(e.type) ? (e = Sd, Sd = null, kn = e) : kn = t) : kn = ha ? ti(e.stateNode.nextSibling) : null;
    return !0;
  }
  function jl() {
    kn = ha = null, Kt = !1;
  }
  function Fc() {
    var e = nl;
    return e !== null && (La === null ? La = e : La.push.apply(
      La,
      e
    ), nl = null), e;
  }
  function gs(e) {
    nl === null ? nl = [e] : nl.push(e);
  }
  var Hc = Mt(null), Xl = null, Xi = null;
  function il(e, t, i) {
    $e(Hc, t._currentValue), t._currentValue = i;
  }
  function Yi(e) {
    e._currentValue = Hc.current, xt(Hc);
  }
  function Co(e, t, i) {
    for (; e !== null; ) {
      var r = e.alternate;
      if ((e.childLanes & t) !== t ? (e.childLanes |= t, r !== null && (r.childLanes |= t)) : r !== null && (r.childLanes & t) !== t && (r.childLanes |= t), e === i) break;
      e = e.return;
    }
  }
  function qc(e, t, i, r) {
    var u = e.child;
    for (u !== null && (u.return = e); u !== null; ) {
      var c = u.dependencies;
      if (c !== null) {
        var v = u.child;
        c = c.firstContext;
        e: for (; c !== null; ) {
          var x = c;
          c = u;
          for (var N = 0; N < t.length; N++)
            if (x.context === t[N]) {
              c.lanes |= i, x = c.alternate, x !== null && (x.lanes |= i), Co(
                c.return,
                i,
                e
              ), r || (v = null);
              break e;
            }
          c = x.next;
        }
      } else if (u.tag === 18) {
        if (v = u.return, v === null) throw Error(s(341));
        v.lanes |= i, c = v.alternate, c !== null && (c.lanes |= i), Co(v, i, e), v = null;
      } else
        u.tag === 13 && u.memoizedState !== null && u.memoizedState.dehydrated === null ? (u.lanes |= i, v = u.alternate, v !== null && (v.lanes |= i), Co(
          u.return,
          i,
          e
        ), v = u.child, v = v !== null ? v.sibling : null) : v = u.child;
      if (v !== null) v.return = u;
      else
        for (v = u; v !== null; ) {
          if (v === e) {
            v = null;
            break;
          }
          if (u = v.sibling, u !== null) {
            u.return = v.return, v = u;
            break;
          }
          v = v.return;
        }
      u = v;
    }
  }
  function Yl(e, t, i, r) {
    e = null;
    for (var u = t, c = !1; u !== null; ) {
      if (!c) {
        if ((u.flags & 524288) !== 0) c = !0;
        else if ((u.flags & 262144) !== 0) break;
      }
      if (u.tag === 10) {
        var v = u.alternate;
        if (v === null) throw Error(s(387));
        if (v = v.memoizedProps, v !== null) {
          var x = u.type;
          qa(u.pendingProps.value, v.value) || (e !== null ? e.push(x) : e = [x]);
        }
      } else if (u === De.current) {
        if (v = u.alternate, v === null) throw Error(s(387));
        v.memoizedState.memoizedState !== u.memoizedState.memoizedState && (e !== null ? e.push(Yr) : e = [Yr]);
      }
      u = u.return;
    }
    return e !== null && qc(
      t,
      e,
      i,
      r
    ), t.flags |= 262144, e !== null;
  }
  function _o(e) {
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
  function Vl(e) {
    Xl = e, Xi = null, e = e.dependencies, e !== null && (e.firstContext = null);
  }
  function va(e) {
    return G0(Xl, e);
  }
  function zo(e, t) {
    return Xl === null && Vl(e), G0(e, t);
  }
  function G0(e, t) {
    var i = t._currentValue;
    if (t = { context: t, memoizedValue: i, next: null }, Xi === null) {
      if (e === null) throw Error(s(308));
      Xi = t, e.dependencies = { lanes: 0, firstContext: t }, e.flags |= 524288;
    } else Xi = Xi.next = t;
    return i;
  }
  var T2 = typeof AbortController < "u" ? AbortController : function() {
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
  }, A2 = a.unstable_scheduleCallback, R2 = a.unstable_NormalPriority, la = {
    $$typeof: te,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function Gc() {
    return {
      controller: new T2(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function ps(e) {
    e.refCount--, e.refCount === 0 && A2(R2, function() {
      e.controller.abort();
    });
  }
  function j0(e, t) {
    if ((e.pendingLanes & 4194048) !== 0) {
      var i = e.transitionTypes;
      for (i === null && (i = e.transitionTypes = []), e = 0; e < t.length; e++) {
        var r = t[e];
        i.indexOf(r) === -1 && i.push(r);
      }
    }
  }
  var vs = null;
  function C2(e) {
    var t = e.transitionTypes;
    return e.transitionTypes = null, t;
  }
  var ys = null, jc = 0, Pl = 0, xr = null;
  function _2(e, t) {
    if (ys === null) {
      var i = ys = [];
      jc = 0, Pl = ld(), xr = {
        status: "pending",
        value: void 0,
        then: function(r) {
          i.push(r);
        }
      };
    }
    return jc++, t.then(X0, X0), t;
  }
  function X0() {
    if (--jc === 0 && (vs = null, ys !== null)) {
      xr !== null && (xr.status = "fulfilled");
      var e = ys;
      ys = null, Pl = 0, xr = null;
      for (var t = 0; t < e.length; t++) (0, e[t])();
    }
  }
  function z2(e, t) {
    var i = [], r = {
      status: "pending",
      value: null,
      reason: null,
      then: function(u) {
        i.push(u);
      }
    };
    return e.then(
      function() {
        r.status = "fulfilled", r.value = t;
        for (var u = 0; u < i.length; u++) (0, i[u])(t);
      },
      function(u) {
        for (r.status = "rejected", r.reason = u, u = 0; u < i.length; u++)
          (0, i[u])(void 0);
      }
    ), r;
  }
  var Y0 = me.S;
  me.S = function(e, t) {
    if (Lg = Xe(), typeof t == "object" && t !== null && typeof t.then == "function" && _2(e, t), vs !== null)
      for (var i = Fr; i !== null; )
        j0(i, vs), i = i.next;
    if (i = e.types, i !== null) {
      for (var r = Fr; r !== null; )
        j0(r, i), r = r.next;
      if (Pl !== 0) {
        r = vs, r === null && (r = vs = []);
        for (var u = 0; u < i.length; u++) {
          var c = i[u];
          r.indexOf(c) === -1 && r.push(c);
        }
      }
    }
    Y0 !== null && Y0(e, t);
  };
  var Il = Mt(null);
  function Xc() {
    var e = Il.current;
    return e !== null ? e : Bn.pooledCache;
  }
  function Oo(e, t) {
    t === null ? $e(Il, Il.current) : $e(Il, t.pool);
  }
  function V0() {
    var e = Xc();
    return e === null ? null : { parent: la._currentValue, pool: e };
  }
  var wr = Error(s(460)), Yc = Error(s(474)), Do = Error(s(542)), No = { then: function() {
  } };
  function P0(e) {
    return e = e.status, e === "fulfilled" || e === "rejected";
  }
  function I0(e, t, i) {
    switch (i = e[i], i === void 0 ? e.push(t) : i !== t && (t.then(Yn, Yn), t = i), t.status) {
      case "fulfilled":
        return t.value;
      case "rejected":
        throw e = t.reason, Q0(e), e === void 0 && !("reason" in t) ? Error(s(600)) : e;
      default:
        if (typeof t.status == "string") t.then(Yn, Yn);
        else {
          if (e = Bn, e !== null && 100 < e.shellSuspendCounter)
            throw Error(s(482));
          e = t, e.status = "pending", e.then(
            function(r) {
              if (t.status === "pending") {
                var u = t;
                u.status = "fulfilled", u.value = r;
              }
            },
            function(r) {
              if (t.status === "pending") {
                var u = t;
                u.status = "rejected", u.reason = r;
              }
            }
          );
        }
        switch (t.status) {
          case "fulfilled":
            return t.value;
          case "rejected":
            throw e = t.reason, Q0(e), e;
        }
        throw Ql = t, wr;
    }
  }
  function Zl(e) {
    try {
      var t = e._init;
      return t(e._payload);
    } catch (i) {
      throw i !== null && typeof i == "object" && typeof i.then == "function" ? (Ql = i, wr) : i;
    }
  }
  var Ql = null;
  function Z0() {
    if (Ql === null) throw Error(s(459));
    var e = Ql;
    return Ql = null, e;
  }
  function Q0(e) {
    if (e === wr || e === Do)
      throw Error(s(483));
  }
  var Er = null, bs = 0;
  function Bo(e) {
    var t = bs;
    return bs += 1, Er === null && (Er = []), I0(Er, e, t);
  }
  function ll(e, t) {
    t = t.props.ref, e.ref = t !== void 0 ? t : null;
  }
  function ko(e, t) {
    throw t.$$typeof === X ? Error(s(525)) : (e = Object.prototype.toString.call(t), Error(
      s(
        31,
        e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e
      )
    ));
  }
  function K0(e) {
    function t($, j) {
      if (e) {
        var ne = $.deletions;
        ne === null ? ($.deletions = [j], $.flags |= 16) : ne.push(j);
      }
    }
    function i($, j) {
      if (!e) return null;
      for (; j !== null; )
        t($, j), j = j.sibling;
      return null;
    }
    function r($) {
      for (var j = /* @__PURE__ */ new Map(); $ !== null; )
        $.key === null ? j.set($.index, $) : j.set($.key, $), $ = $.sibling;
      return j;
    }
    function u($, j) {
      return $ = Gi($, j), $.index = 0, $.sibling = null, $;
    }
    function c($, j, ne) {
      return $.index = ne, e ? (ne = $.alternate, ne !== null ? (ne = ne.index, ne < j ? ($.flags |= 2, j) : ne) : ($.flags |= 134217730, j)) : ($.flags |= 1048576, j);
    }
    function v($) {
      return e && $.alternate === null && ($.flags |= 134217730), $;
    }
    function x($, j, ne, xe) {
      return j === null || j.tag !== 6 ? (j = Bc(ne, $.mode, xe), j.return = $, j) : (j = u(j, ne), j.return = $, j);
    }
    function N($, j, ne, xe) {
      var st = ne.type;
      return st === K ? ($ = se(
        $,
        j,
        ne.props.children,
        xe,
        ne.key
      ), ll($, ne), $) : j !== null && (j.elementType === st || typeof st == "object" && st !== null && st.$$typeof === oe && Zl(st) === j.type) ? (j = u(j, ne.props), ll(j, ne), j.return = $, j) : (j = Mo(
        ne.type,
        ne.key,
        ne.props,
        null,
        $.mode,
        xe
      ), ll(j, ne), j.return = $, j);
    }
    function W($, j, ne, xe) {
      return j === null || j.tag !== 4 || j.stateNode.containerInfo !== ne.containerInfo || j.stateNode.implementation !== ne.implementation ? (j = kc(ne, $.mode, xe), j.return = $, j) : (j = u(j, ne.children || []), j.return = $, j);
    }
    function se($, j, ne, xe, st) {
      return j === null || j.tag !== 7 ? (j = Gl(
        ne,
        $.mode,
        xe,
        st
      ), j.return = $, j) : (j = u(j, ne), j.return = $, j);
    }
    function Ee($, j, ne) {
      if (typeof j == "string" && j !== "" || typeof j == "number" || typeof j == "bigint")
        return j = Bc(
          "" + j,
          $.mode,
          ne
        ), j.return = $, j;
      if (typeof j == "object" && j !== null) {
        switch (j.$$typeof) {
          case he:
            return ne = Mo(
              j.type,
              j.key,
              j.props,
              null,
              $.mode,
              ne
            ), ll(ne, j), ne.return = $, ne;
          case Se:
            return j = kc(
              j,
              $.mode,
              ne
            ), j.return = $, j;
          case oe:
            return j = Zl(j), Ee($, j, ne);
        }
        if (ke(j) || Me(j))
          return j = Gl(
            j,
            $.mode,
            ne,
            null
          ), j.return = $, j;
        if (typeof j.then == "function")
          return Ee($, Bo(j), ne);
        if (j.$$typeof === te)
          return Ee(
            $,
            zo($, j),
            ne
          );
        ko($, j);
      }
      return null;
    }
    function P($, j, ne, xe) {
      var st = j !== null ? j.key : null;
      if (typeof ne == "string" && ne !== "" || typeof ne == "number" || typeof ne == "bigint")
        return st !== null ? null : x($, j, "" + ne, xe);
      if (typeof ne == "object" && ne !== null) {
        switch (ne.$$typeof) {
          case he:
            return ne.key === st ? N($, j, ne, xe) : null;
          case Se:
            return ne.key === st ? W($, j, ne, xe) : null;
          case oe:
            return ne = Zl(ne), P($, j, ne, xe);
        }
        if (ke(ne) || Me(ne))
          return st !== null ? null : se($, j, ne, xe, null);
        if (typeof ne.then == "function")
          return P(
            $,
            j,
            Bo(ne),
            xe
          );
        if (ne.$$typeof === te)
          return P(
            $,
            j,
            zo($, ne),
            xe
          );
        ko($, ne);
      }
      return null;
    }
    function ae($, j, ne, xe, st) {
      if (typeof xe == "string" && xe !== "" || typeof xe == "number" || typeof xe == "bigint")
        return $ = $.get(ne) || null, x(j, $, "" + xe, st);
      if (typeof xe == "object" && xe !== null) {
        switch (xe.$$typeof) {
          case he:
            return $ = $.get(
              xe.key === null ? ne : xe.key
            ) || null, N(j, $, xe, st);
          case Se:
            return $ = $.get(
              xe.key === null ? ne : xe.key
            ) || null, W(j, $, xe, st);
          case oe:
            return xe = Zl(xe), ae(
              $,
              j,
              ne,
              xe,
              st
            );
        }
        if (ke(xe) || Me(xe))
          return $ = $.get(ne) || null, se(j, $, xe, st, null);
        if (typeof xe.then == "function")
          return ae(
            $,
            j,
            ne,
            Bo(xe),
            st
          );
        if (xe.$$typeof === te)
          return ae(
            $,
            j,
            ne,
            zo(j, xe),
            st
          );
        ko(j, xe);
      }
      return null;
    }
    function Qe($, j, ne, xe) {
      for (var st = null, ln = null, vt = j, Ct = j = 0, oa = null; vt !== null && Ct < ne.length; Ct++) {
        vt.index > Ct ? (oa = vt, vt = null) : oa = vt.sibling;
        var on = P(
          $,
          vt,
          ne[Ct],
          xe
        );
        if (on === null) {
          vt === null && (vt = oa);
          break;
        }
        e && vt && on.alternate === null && t($, vt), j = c(on, j, Ct), ln === null ? st = on : ln.sibling = on, ln = on, vt = oa;
      }
      if (Ct === ne.length)
        return i($, vt), Kt && ji($, Ct), st;
      if (vt === null) {
        for (; Ct < ne.length; Ct++)
          vt = Ee($, ne[Ct], xe), vt !== null && (j = c(
            vt,
            j,
            Ct
          ), ln === null ? st = vt : ln.sibling = vt, ln = vt);
        return Kt && ji($, Ct), st;
      }
      for (vt = r(vt); Ct < ne.length; Ct++)
        oa = ae(
          vt,
          $,
          Ct,
          ne[Ct],
          xe
        ), oa !== null && (e && (on = oa.alternate, on !== null && vt.delete(on.key === null ? Ct : on.key)), j = c(
          oa,
          j,
          Ct
        ), ln === null ? st = oa : ln.sibling = oa, ln = oa);
      return e && vt.forEach(function(Ml) {
        return t($, Ml);
      }), Kt && ji($, Ct), st;
    }
    function ft($, j, ne, xe) {
      if (ne == null) throw Error(s(151));
      for (var st = null, ln = null, vt = j, Ct = j = 0, oa = null, on = ne.next(); vt !== null && !on.done; Ct++, on = ne.next()) {
        vt.index > Ct ? (oa = vt, vt = null) : oa = vt.sibling;
        var Ml = P($, vt, on.value, xe);
        if (Ml === null) {
          vt === null && (vt = oa);
          break;
        }
        e && vt && Ml.alternate === null && t($, vt), j = c(Ml, j, Ct), ln === null ? st = Ml : ln.sibling = Ml, ln = Ml, vt = oa;
      }
      if (on.done)
        return i($, vt), Kt && ji($, Ct), st;
      if (vt === null) {
        for (; !on.done; Ct++, on = ne.next())
          on = Ee($, on.value, xe), on !== null && (j = c(on, j, Ct), ln === null ? st = on : ln.sibling = on, ln = on);
        return Kt && ji($, Ct), st;
      }
      for (vt = r(vt); !on.done; Ct++, on = ne.next())
        on = ae(vt, $, Ct, on.value, xe), on !== null && (e && (oa = on.alternate, oa !== null && vt.delete(
          oa.key === null ? Ct : oa.key
        )), j = c(on, j, Ct), ln === null ? st = on : ln.sibling = on, ln = on);
      return e && vt.forEach(function(cw) {
        return t($, cw);
      }), Kt && ji($, Ct), st;
    }
    function jt($, j, ne, xe) {
      if (typeof ne == "object" && ne !== null && ne.type === K && ne.key === null && ne.props.ref === void 0 && (ne = ne.props.children), typeof ne == "object" && ne !== null) {
        switch (ne.$$typeof) {
          case he:
            e: {
              for (var st = ne.key; j !== null; ) {
                if (j.key === st) {
                  if (st = ne.type, st === K) {
                    if (j.tag === 7) {
                      i(
                        $,
                        j.sibling
                      ), xe = u(
                        j,
                        ne.props.children
                      ), ll(xe, ne), xe.return = $, $ = xe;
                      break e;
                    }
                  } else if (j.elementType === st || typeof st == "object" && st !== null && st.$$typeof === oe && Zl(st) === j.type) {
                    i(
                      $,
                      j.sibling
                    ), xe = u(j, ne.props), ll(xe, ne), xe.return = $, $ = xe;
                    break e;
                  }
                  i($, j);
                  break;
                } else t($, j);
                j = j.sibling;
              }
              ne.type === K ? (xe = Gl(
                ne.props.children,
                $.mode,
                xe,
                ne.key
              ), ll(xe, ne), xe.return = $, $ = xe) : (xe = Mo(
                ne.type,
                ne.key,
                ne.props,
                null,
                $.mode,
                xe
              ), ll(xe, ne), xe.return = $, $ = xe);
            }
            return v($);
          case Se:
            e: {
              for (st = ne.key; j !== null; ) {
                if (j.key === st)
                  if (j.tag === 4 && j.stateNode.containerInfo === ne.containerInfo && j.stateNode.implementation === ne.implementation) {
                    i(
                      $,
                      j.sibling
                    ), xe = u(j, ne.children || []), xe.return = $, $ = xe;
                    break e;
                  } else {
                    i($, j);
                    break;
                  }
                else t($, j);
                j = j.sibling;
              }
              xe = kc(ne, $.mode, xe), xe.return = $, $ = xe;
            }
            return v($);
          case oe:
            return ne = Zl(ne), jt(
              $,
              j,
              ne,
              xe
            );
        }
        if (ke(ne))
          return Qe(
            $,
            j,
            ne,
            xe
          );
        if (Me(ne)) {
          if (st = Me(ne), typeof st != "function") throw Error(s(150));
          return ne = st.call(ne), ft(
            $,
            j,
            ne,
            xe
          );
        }
        if (typeof ne.then == "function")
          return jt(
            $,
            j,
            Bo(ne),
            xe
          );
        if (ne.$$typeof === te)
          return jt(
            $,
            j,
            zo($, ne),
            xe
          );
        ko($, ne);
      }
      return typeof ne == "string" && ne !== "" || typeof ne == "number" || typeof ne == "bigint" ? (ne = "" + ne, j !== null && j.tag === 6 ? (i($, j.sibling), xe = u(j, ne), xe.return = $, $ = xe) : (i($, j), xe = Bc(ne, $.mode, xe), xe.return = $, $ = xe), v($)) : i($, j);
    }
    return function($, j, ne, xe) {
      try {
        bs = 0;
        var st = jt(
          $,
          j,
          ne,
          xe
        );
        return Er = null, st;
      } catch (vt) {
        if (vt === wr || vt === Do) throw vt;
        var ln = Na(29, vt, null, $.mode);
        return ln.lanes = xe, ln.return = $, ln;
      } finally {
      }
    };
  }
  var Kl = K0(!0), $0 = K0(!1), rl = !1;
  function Vc(e) {
    e.updateQueue = {
      baseState: e.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function Pc(e, t) {
    e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
      baseState: e.baseState,
      firstBaseUpdate: e.firstBaseUpdate,
      lastBaseUpdate: e.lastBaseUpdate,
      shared: e.shared,
      callbacks: null
    });
  }
  function sl(e) {
    return { lane: e, tag: 0, payload: null, callback: null, next: null };
  }
  function ol(e, t, i) {
    var r = e.updateQueue;
    if (r === null) return null;
    if (r = r.shared, (wn & 2) !== 0) {
      var u = r.pending;
      return u === null ? t.next = t : (t.next = u.next, u.next = t), r.pending = t, t = So(e), B0(e, null, i), t;
    }
    return Eo(e, r, t, i), So(e);
  }
  function xs(e, t, i) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (i & 4194048) !== 0)) {
      var r = t.lanes;
      r &= e.pendingLanes, i |= r, t.lanes = i, at(e, i);
    }
  }
  function Ic(e, t) {
    var i = e.updateQueue, r = e.alternate;
    if (r !== null && (r = r.updateQueue, i === r)) {
      var u = null, c = null;
      if (i = i.firstBaseUpdate, i !== null) {
        do {
          var v = {
            lane: i.lane,
            tag: i.tag,
            payload: i.payload,
            callback: null,
            next: null
          };
          c === null ? u = c = v : c = c.next = v, i = i.next;
        } while (i !== null);
        c === null ? u = c = t : c = c.next = t;
      } else u = c = t;
      i = {
        baseState: r.baseState,
        firstBaseUpdate: u,
        lastBaseUpdate: c,
        shared: r.shared,
        callbacks: r.callbacks
      }, e.updateQueue = i;
      return;
    }
    e = i.lastBaseUpdate, e === null ? i.firstBaseUpdate = t : e.next = t, i.lastBaseUpdate = t;
  }
  var Zc = !1;
  function ws() {
    if (Zc) {
      var e = xr;
      if (e !== null) throw e;
    }
  }
  function Es(e, t, i, r) {
    Zc = !1;
    var u = e.updateQueue;
    rl = !1;
    var c = u.firstBaseUpdate, v = u.lastBaseUpdate, x = u.shared.pending;
    if (x !== null) {
      u.shared.pending = null;
      var N = x, W = N.next;
      N.next = null, v === null ? c = W : v.next = W, v = N;
      var se = e.alternate;
      se !== null && (se = se.updateQueue, x = se.lastBaseUpdate, x !== v && (x === null ? se.firstBaseUpdate = W : x.next = W, se.lastBaseUpdate = N));
    }
    if (c !== null) {
      var Ee = u.baseState;
      v = 0, se = W = N = null, x = c;
      do {
        var P = x.lane & -536870913, ae = P !== x.lane;
        if (ae ? (an & P) === P : (r & P) === P) {
          P !== 0 && P === Pl && (Zc = !0), se !== null && (se = se.next = {
            lane: 0,
            tag: x.tag,
            payload: x.payload,
            callback: null,
            next: null
          });
          e: {
            var Qe = e, ft = x;
            P = t;
            var jt = i;
            switch (ft.tag) {
              case 1:
                if (Qe = ft.payload, typeof Qe == "function") {
                  Ee = Qe.call(jt, Ee, P);
                  break e;
                }
                Ee = Qe;
                break e;
              case 3:
                Qe.flags = Qe.flags & -65537 | 128;
              case 0:
                if (Qe = ft.payload, P = typeof Qe == "function" ? Qe.call(jt, Ee, P) : Qe, P == null) break e;
                Ee = Q({}, Ee, P);
                break e;
              case 2:
                rl = !0;
            }
          }
          P = x.callback, P !== null && (e.flags |= 64, ae && (e.flags |= 8192), ae = u.callbacks, ae === null ? u.callbacks = [P] : ae.push(P));
        } else
          ae = {
            lane: P,
            tag: x.tag,
            payload: x.payload,
            callback: x.callback,
            next: null
          }, se === null ? (W = se = ae, N = Ee) : se = se.next = ae, v |= P;
        if (x = x.next, x === null) {
          if (x = u.shared.pending, x === null)
            break;
          ae = x, x = ae.next, ae.next = null, u.lastBaseUpdate = ae, u.shared.pending = null;
        }
      } while (!0);
      se === null && (N = Ee), u.baseState = N, u.firstBaseUpdate = W, u.lastBaseUpdate = se, c === null && (u.shared.lanes = 0), gl |= v, e.lanes = v, e.memoizedState = Ee;
    }
  }
  function W0(e, t) {
    if (typeof e != "function")
      throw Error(s(191, e));
    e.call(t);
  }
  function J0(e, t) {
    var i = e.callbacks;
    if (i !== null)
      for (e.callbacks = null, e = 0; e < i.length; e++)
        W0(i[e], t);
  }
  var ul = Mt(null), Lo = Mt(0);
  function em(e, t) {
    e = Qi, $e(Lo, e), $e(ul, t), Qi = e | t.baseLanes;
  }
  function Qc() {
    $e(Lo, Qi), $e(ul, ul.current);
  }
  function Kc() {
    Qi = Lo.current, xt(ul), xt(Lo);
  }
  var ya = Mt(null), Sa = null;
  function cl(e) {
    var t = e.alternate;
    $e(ba, ba.current & 1), $e(ya, e), Sa === null && (t === null || ul.current !== null || t.memoizedState !== null) && (Sa = e);
  }
  function $c(e) {
    $e(ba, ba.current), $e(ya, e), Sa === null && (Sa = e);
  }
  function tm(e) {
    e.tag === 22 ? ($e(ba, ba.current), $e(ya, e), Sa === null && (Sa = e)) : fl();
  }
  function fl() {
    $e(ba, ba.current), $e(ya, ya.current);
  }
  function Ga(e) {
    xt(ya), Sa === e && (Sa = null), xt(ba);
  }
  var ba = Mt(0);
  function Ss(e, t) {
    $e(ya, ya.current), $e(ba, t);
  }
  function Wc(e) {
    xt(ba), xt(ya), Sa === e && (Sa = null);
  }
  function Uo(e) {
    for (var t = e; t !== null; ) {
      if (t.tag === 13) {
        var i = t.memoizedState;
        if (i !== null && (i = i.dehydrated, i === null || wd(i) || Ed(i)))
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
  var Vi = 0, Gt = null, Dn = null, ra = null, Fo = !1, Sr = !1, $l = !1, Ho = 0, Ms = 0, Mr = null, O2 = 0;
  function ea() {
    throw Error(s(321));
  }
  function Jc(e, t) {
    if (t === null) return !1;
    for (var i = 0; i < t.length && i < e.length; i++)
      if (!qa(e[i], t[i])) return !1;
    return !0;
  }
  function ef(e, t, i, r, u, c) {
    return Vi = c, Gt = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, me.H = e === null || e.memoizedState === null ? Fm : Hm, $l = !1, c = i(r, u), $l = !1, Sr && (c = am(
      t,
      i,
      r,
      u
    )), nm(e), c;
  }
  function nm(e) {
    me.H = Po;
    var t = Dn !== null && Dn.next !== null;
    if (Vi = 0, ra = Dn = Gt = null, Fo = !1, Ms = 0, Mr = null, t) throw Error(s(300));
    e === null || sa || (e = e.dependencies, e !== null && _o(e) && (sa = !0));
  }
  function am(e, t, i, r) {
    Gt = e;
    var u = 0;
    do {
      if (Sr && (Mr = null), Ms = 0, Sr = !1, 25 <= u) throw Error(s(301));
      if (u += 1, ra = Dn = null, e.updateQueue != null) {
        var c = e.updateQueue;
        c.lastEffect = null, c.events = null, c.stores = null, c.memoCache != null && (c.memoCache.index = 0);
      }
      me.H = H2, c = t(i, r);
    } while (Sr);
    return c;
  }
  function D2() {
    var e = me.H, t = e.useState()[0];
    return t = typeof t.then == "function" ? Ts(t) : t, e = e.useState()[0], (Dn !== null ? Dn.memoizedState : null) !== e && (Gt.flags |= 1024), t;
  }
  function tf() {
    var e = Ho !== 0;
    return Ho = 0, e;
  }
  function nf(e, t, i) {
    t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~i;
  }
  function af(e) {
    if (Fo) {
      for (e = e.memoizedState; e !== null; ) {
        var t = e.queue;
        t !== null && (t.pending = null), e = e.next;
      }
      Fo = !1;
    }
    Vi = 0, ra = Dn = Gt = null, Sr = !1, Ms = Ho = 0, Mr = null;
  }
  function Ca() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return ra === null ? Gt.memoizedState = ra = e : ra = ra.next = e, ra;
  }
  function aa() {
    if (Dn === null) {
      var e = Gt.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = Dn.next;
    var t = ra === null ? Gt.memoizedState : ra.next;
    if (t !== null)
      ra = t, Dn = e;
    else {
      if (e === null)
        throw Gt.alternate === null ? Error(s(467)) : Error(s(310));
      Dn = e, e = {
        memoizedState: Dn.memoizedState,
        baseState: Dn.baseState,
        baseQueue: Dn.baseQueue,
        queue: Dn.queue,
        next: null
      }, ra === null ? Gt.memoizedState = ra = e : ra = ra.next = e;
    }
    return ra;
  }
  function qo() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function Ts(e) {
    var t = Ms;
    return Ms += 1, Mr === null && (Mr = []), e = I0(Mr, e, t), t = Gt, (ra === null ? t.memoizedState : ra.next) === null && (t = t.alternate, me.H = t === null || t.memoizedState === null ? Fm : Hm), e;
  }
  function Go(e) {
    if (e !== null && typeof e == "object") {
      if (typeof e.then == "function") return Ts(e);
      if (e.$$typeof === ee) return;
      if (e.$$typeof === te) return va(e);
    }
    throw Error(s(438, String(e)));
  }
  function lf(e) {
    var t = null, i = Gt.updateQueue;
    if (i !== null && (t = i.memoCache), t == null) {
      var r = Gt.alternate;
      r !== null && (r = r.updateQueue, r !== null && (r = r.memoCache, r != null && (t = {
        data: r.data.map(function(u) {
          return u.slice();
        }),
        index: 0
      })));
    }
    if (t == null && (t = { data: [], index: 0 }), i === null && (i = qo(), Gt.updateQueue = i), i.memoCache = t, i = t.data[t.index], i === void 0)
      for (i = t.data[t.index] = Array(e), r = 0; r < e; r++)
        i[r] = ze;
    return t.index++, i;
  }
  function Pi(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function jo(e) {
    var t = aa();
    return rf(t, Dn, e);
  }
  function rf(e, t, i) {
    var r = e.queue;
    if (r === null) throw Error(s(311));
    r.lastRenderedReducer = i;
    var u = e.baseQueue, c = r.pending;
    if (c !== null) {
      if (u !== null) {
        var v = u.next;
        u.next = c.next, c.next = v;
      }
      t.baseQueue = u = c, r.pending = null;
    }
    if (c = e.baseState, u === null) e.memoizedState = c;
    else {
      t = u.next;
      var x = v = null, N = null, W = t, se = !1;
      do {
        var Ee = W.lane & -536870913;
        if (Ee !== W.lane ? (an & Ee) === Ee : (Vi & Ee) === Ee) {
          var P = W.revertLane;
          if (P === 0)
            N !== null && (N = N.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: W.action,
              hasEagerState: W.hasEagerState,
              eagerState: W.eagerState,
              next: null
            }), Ee === Pl && (se = !0);
          else if ((Vi & P) === P) {
            W = W.next, P === Pl && (se = !0);
            continue;
          } else
            Ee = {
              lane: 0,
              revertLane: W.revertLane,
              gesture: null,
              action: W.action,
              hasEagerState: W.hasEagerState,
              eagerState: W.eagerState,
              next: null
            }, N === null ? (x = N = Ee, v = c) : N = N.next = Ee, Gt.lanes |= P, gl |= P;
          Ee = W.action, $l && i(c, Ee), c = W.hasEagerState ? W.eagerState : i(c, Ee);
        } else
          P = {
            lane: Ee,
            revertLane: W.revertLane,
            gesture: W.gesture,
            action: W.action,
            hasEagerState: W.hasEagerState,
            eagerState: W.eagerState,
            next: null
          }, N === null ? (x = N = P, v = c) : N = N.next = P, Gt.lanes |= Ee, gl |= Ee;
        W = W.next;
      } while (W !== null && W !== t);
      if (N === null ? v = c : N.next = x, !qa(c, e.memoizedState) && (sa = !0, se && (i = xr, i !== null)))
        throw i;
      e.memoizedState = c, e.baseState = v, e.baseQueue = N, r.lastRenderedState = c;
    }
    return u === null && (r.lanes = 0), [e.memoizedState, r.dispatch];
  }
  function sf(e) {
    var t = aa(), i = t.queue;
    if (i === null) throw Error(s(311));
    i.lastRenderedReducer = e;
    var r = i.dispatch, u = i.pending, c = t.memoizedState;
    if (u !== null) {
      i.pending = null;
      var v = u = u.next;
      do
        c = e(c, v.action), v = v.next;
      while (v !== u);
      qa(c, t.memoizedState) || (sa = !0), t.memoizedState = c, t.baseQueue === null && (t.baseState = c), i.lastRenderedState = c;
    }
    return [c, r];
  }
  function im(e, t, i) {
    var r = Gt, u = aa(), c = Kt;
    if (c) {
      if (i === void 0) throw Error(s(407));
      i = i();
    } else i = t();
    var v = !qa(
      (Dn || u).memoizedState,
      i
    );
    if (v && (u.memoizedState = i, sa = !0), u = u.queue, cf(sm.bind(null, r, u, e), [
      e
    ]), e = u.getSnapshot !== t || v || ra !== null && (ra.memoizedState.tag & 1) !== 0, Tr(
      e ? 9 : 8,
      { destroy: void 0 },
      rm.bind(null, r, u, i, t),
      null
    ), e) {
      if (r.flags |= 2048, Bn === null) throw Error(s(349));
      c || (Vi & 127) !== 0 || lm(r, t, i);
    }
    return i;
  }
  function lm(e, t, i) {
    e.flags |= 16384, e = { getSnapshot: t, value: i }, t = Gt.updateQueue, t === null ? (t = qo(), Gt.updateQueue = t, t.stores = [e]) : (i = t.stores, i === null ? t.stores = [e] : i.push(e));
  }
  function rm(e, t, i, r) {
    t.value = i, t.getSnapshot = r, om(t) && um(e);
  }
  function sm(e, t, i) {
    return i(function() {
      om(t) && um(e);
    });
  }
  function om(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var i = t();
      return !qa(e, i);
    } catch {
      return !0;
    }
  }
  function um(e) {
    var t = ql(e, 2);
    t !== null && Ua(t, e, 2);
  }
  function of(e) {
    var t = Ca();
    if (typeof e == "function") {
      var i = e;
      if (e = i(), $l) {
        Ut(!0);
        try {
          i();
        } finally {
          Ut(!1);
        }
      }
    }
    return t.memoizedState = t.baseState = e, t.queue = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Pi,
      lastRenderedState: e
    }, t;
  }
  function cm(e, t, i, r) {
    return e.baseState = i, rf(
      e,
      Dn,
      typeof r == "function" ? r : Pi
    );
  }
  function N2(e, t, i, r, u) {
    if (Vo(e)) throw Error(s(485));
    if (e = t.action, e !== null) {
      var c = {
        payload: u,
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
      me.T !== null ? i(!0) : c.isTransition = !1, r(c), i = t.pending, i === null ? (c.next = t.pending = c, fm(t, c)) : (c.next = i.next, t.pending = i.next = c);
    }
  }
  function fm(e, t) {
    var i = t.action, r = t.payload, u = e.state;
    if (t.isTransition) {
      var c = me.T, v = {};
      v.types = c !== null ? c.types : null, me.T = v;
      try {
        var x = i(u, r), N = me.S;
        N !== null && N(v, x), dm(e, t, x);
      } catch (W) {
        uf(e, t, W);
      } finally {
        c !== null && v.types !== null && (c.types = v.types), me.T = c;
      }
    } else
      try {
        c = i(u, r), dm(e, t, c);
      } catch (W) {
        uf(e, t, W);
      }
  }
  function dm(e, t, i) {
    i !== null && typeof i == "object" && typeof i.then == "function" ? i.then(
      function(r) {
        hm(e, t, r);
      },
      function(r) {
        return uf(e, t, r);
      }
    ) : hm(e, t, i);
  }
  function hm(e, t, i) {
    t.status = "fulfilled", t.value = i, mm(t), e.state = i, t = e.pending, t !== null && (i = t.next, i === t ? e.pending = null : (i = i.next, t.next = i, fm(e, i)));
  }
  function uf(e, t, i) {
    var r = e.pending;
    if (e.pending = null, r !== null) {
      r = r.next;
      do
        t.status = "rejected", t.reason = i, mm(t), t = t.next;
      while (t !== r);
    }
    e.action = null;
  }
  function mm(e) {
    e = e.listeners;
    for (var t = 0; t < e.length; t++) (0, e[t])();
  }
  function gm(e, t) {
    return t;
  }
  function pm(e, t) {
    if (Kt) {
      var i = Bn.formState;
      if (i !== null) {
        e: {
          var r = Gt;
          if (Kt) {
            if (kn) {
              t: {
                for (var u = kn, c = Ja; u.nodeType !== 8; ) {
                  if (!c) {
                    u = null;
                    break t;
                  }
                  if (u = ti(
                    u.nextSibling
                  ), u === null) {
                    u = null;
                    break t;
                  }
                }
                c = u.data, u = c === "F!" || c === "F" ? u : null;
              }
              if (u) {
                kn = ti(
                  u.nextSibling
                ), r = u.data === "F!";
                break e;
              }
            }
            al(r);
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
      lastRenderedReducer: gm,
      lastRenderedState: t
    }, i.queue = r, i = km.bind(
      null,
      Gt,
      r
    ), r.dispatch = i, r = of(!1), c = gf.bind(
      null,
      Gt,
      !1,
      r.queue
    ), r = Ca(), u = {
      state: t,
      dispatch: null,
      action: e,
      pending: null
    }, r.queue = u, i = N2.bind(
      null,
      Gt,
      u,
      c,
      i
    ), u.dispatch = i, r.memoizedState = e, [t, i, !1];
  }
  function vm(e) {
    var t = aa();
    return ym(t, Dn, e);
  }
  function ym(e, t, i) {
    if (t = rf(
      e,
      t,
      gm
    )[0], e = jo(Pi)[0], typeof t == "object" && t !== null && typeof t.then == "function")
      try {
        var r = Ts(t);
      } catch (v) {
        throw v === wr ? Do : v;
      }
    else r = t;
    t = aa();
    var u = t.queue, c = u.dispatch;
    return i !== t.memoizedState && (Gt.flags |= 2048, Tr(
      9,
      { destroy: void 0 },
      B2.bind(null, u, i),
      null
    )), [r, c, e];
  }
  function B2(e, t) {
    e.action = t;
  }
  function bm(e) {
    var t = aa(), i = Dn;
    if (i !== null)
      return ym(t, i, e);
    aa(), t = t.memoizedState, i = aa();
    var r = i.queue.dispatch;
    return i.memoizedState = e, [t, r, !1];
  }
  function Tr(e, t, i, r) {
    return e = { tag: e, create: i, deps: r, inst: t, next: null }, t = Gt.updateQueue, t === null && (t = qo(), Gt.updateQueue = t), i = t.lastEffect, i === null ? t.lastEffect = e.next = e : (r = i.next, i.next = e, e.next = r, t.lastEffect = e), e;
  }
  function xm() {
    return aa().memoizedState;
  }
  function Xo(e, t, i, r) {
    var u = Ca();
    Gt.flags |= e, u.memoizedState = Tr(
      1 | t,
      { destroy: void 0 },
      i,
      r === void 0 ? null : r
    );
  }
  function Yo(e, t, i, r) {
    var u = aa();
    r = r === void 0 ? null : r;
    var c = u.memoizedState.inst;
    Dn !== null && r !== null && Jc(r, Dn.memoizedState.deps) ? u.memoizedState = Tr(t, c, i, r) : (Gt.flags |= e, u.memoizedState = Tr(
      1 | t,
      c,
      i,
      r
    ));
  }
  function wm(e, t) {
    Xo(8390656, 8, e, t);
  }
  function cf(e, t) {
    Yo(2048, 8, e, t);
  }
  function k2(e) {
    Gt.flags |= 4;
    var t = Gt.updateQueue;
    if (t === null)
      t = qo(), Gt.updateQueue = t, t.events = [e];
    else {
      var i = t.events;
      i === null ? t.events = [e] : i.push(e);
    }
  }
  function Em(e) {
    var t = aa().memoizedState;
    return k2({ ref: t, nextImpl: e }), function() {
      if ((wn & 2) !== 0) throw Error(s(440));
      return t.impl.apply(void 0, arguments);
    };
  }
  function Sm(e, t) {
    return Yo(4, 2, e, t);
  }
  function Mm(e, t) {
    return Yo(4, 4, e, t);
  }
  function Tm(e, t) {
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
  function Am(e, t, i) {
    i = i != null ? i.concat([e]) : null, Yo(4, 4, Tm.bind(null, t, e), i);
  }
  function ff() {
  }
  function Rm(e, t) {
    var i = aa();
    t = t === void 0 ? null : t;
    var r = i.memoizedState;
    return t !== null && Jc(t, r[1]) ? r[0] : (i.memoizedState = [e, t], e);
  }
  function Cm(e, t) {
    var i = aa();
    t = t === void 0 ? null : t;
    var r = i.memoizedState;
    if (t !== null && Jc(t, r[1]))
      return r[0];
    if (r = e(), $l) {
      Ut(!0);
      try {
        e();
      } finally {
        Ut(!1);
      }
    }
    return i.memoizedState = [r, t], r;
  }
  function df(e, t, i) {
    return i === void 0 || (Vi & 1073741824) !== 0 && (an & 261930) === 0 ? e.memoizedState = t : (e.memoizedState = i, e = Fg(), Gt.lanes |= e, gl |= e, i);
  }
  function _m(e, t, i, r) {
    return qa(i, t) ? i : ul.current !== null ? (e = df(e, i, r), qa(e, t) || (sa = !0), e) : (Vi & 106) === 0 || (Vi & 1073741824) !== 0 && (an & 261930) === 0 ? (sa = !0, e.memoizedState = i) : (e = Fg(), Gt.lanes |= e, gl |= e, t);
  }
  function zm(e, t, i, r, u) {
    var c = _e.p;
    _e.p = c !== 0 && 8 > c ? c : 8;
    var v = me.T, x = {};
    x.types = v !== null ? v.types : null, me.T = x, gf(e, !1, t, i);
    try {
      var N = u(), W = me.S;
      if (W !== null && W(x, N), N !== null && typeof N == "object" && typeof N.then == "function") {
        var se = z2(
          N,
          r
        );
        As(
          e,
          t,
          se,
          Va(e)
        );
      } else
        As(
          e,
          t,
          r,
          Va(e)
        );
    } catch (Ee) {
      As(
        e,
        t,
        { then: function() {
        }, status: "rejected", reason: Ee },
        Va()
      );
    } finally {
      _e.p = c, v !== null && x.types !== null && (v.types = x.types), me.T = v;
    }
  }
  function L2() {
  }
  function hf(e, t, i, r) {
    if (e.tag !== 5) throw Error(s(476));
    var u = Om(e).queue;
    zm(
      e,
      u,
      t,
      We,
      i === null ? L2 : function() {
        return Dm(e), i(r);
      }
    );
  }
  function Om(e) {
    var t = e.memoizedState;
    if (t !== null) return t;
    t = {
      memoizedState: We,
      baseState: We,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Pi,
        lastRenderedState: We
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
        lastRenderedReducer: Pi,
        lastRenderedState: i
      },
      next: null
    }, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
  }
  function Dm(e) {
    var t = Om(e);
    t.next === null && (t = e.alternate.memoizedState), As(
      e,
      t.next.queue,
      {},
      Va()
    );
  }
  function mf() {
    return va(Yr);
  }
  function Nm() {
    return aa().memoizedState;
  }
  function Bm() {
    return aa().memoizedState;
  }
  function U2(e) {
    for (var t = e.return; t !== null; ) {
      switch (t.tag) {
        case 24:
        case 3:
          var i = Va();
          e = sl(i);
          var r = ol(t, e, i);
          r !== null && (Ua(r, t, i), xs(r, t, i)), t = { cache: Gc() }, e.payload = t;
          return;
      }
      t = t.return;
    }
  }
  function F2(e, t, i) {
    var r = Va();
    i = {
      lane: r,
      revertLane: 0,
      gesture: null,
      action: i,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, Vo(e) ? Lm(t, i) : (i = Dc(e, t, i, r), i !== null && (Ua(i, e, r), Um(i, t, r)));
  }
  function km(e, t, i) {
    var r = Va();
    As(e, t, i, r);
  }
  function As(e, t, i, r) {
    var u = {
      lane: r,
      revertLane: 0,
      gesture: null,
      action: i,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (Vo(e)) Lm(t, u);
    else {
      var c = e.alternate;
      if (e.lanes === 0 && (c === null || c.lanes === 0) && (c = t.lastRenderedReducer, c !== null))
        try {
          var v = t.lastRenderedState, x = c(v, i);
          if (u.hasEagerState = !0, u.eagerState = x, qa(x, v))
            return Eo(e, t, u, 0), Bn === null && wo(), !1;
        } catch {
        } finally {
        }
      if (i = Dc(e, t, u, r), i !== null)
        return Ua(i, e, r), Um(i, t, r), !0;
    }
    return !1;
  }
  function gf(e, t, i, r) {
    if (r = {
      lane: 2,
      revertLane: ld(),
      gesture: null,
      action: r,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, Vo(e)) {
      if (t) throw Error(s(479));
    } else
      t = Dc(
        e,
        i,
        r,
        2
      ), t !== null && Ua(t, e, 2);
  }
  function Vo(e) {
    var t = e.alternate;
    return e === Gt || t !== null && t === Gt;
  }
  function Lm(e, t) {
    Sr = Fo = !0;
    var i = e.pending;
    i === null ? t.next = t : (t.next = i.next, i.next = t), e.pending = t;
  }
  function Um(e, t, i) {
    if ((i & 4194048) !== 0) {
      var r = t.lanes;
      r &= e.pendingLanes, i |= r, t.lanes = i, at(e, i);
    }
  }
  var Po = {
    readContext: va,
    use: Go,
    useCallback: ea,
    useContext: ea,
    useEffect: ea,
    useImperativeHandle: ea,
    useLayoutEffect: ea,
    useInsertionEffect: ea,
    useMemo: ea,
    useReducer: ea,
    useRef: ea,
    useState: ea,
    useDebugValue: ea,
    useDeferredValue: ea,
    useTransition: ea,
    useSyncExternalStore: ea,
    useId: ea,
    useHostTransitionStatus: ea,
    useFormState: ea,
    useActionState: ea,
    useOptimistic: ea,
    useMemoCache: ea,
    useCacheRefresh: ea,
    useEffectEvent: ea
  }, Fm = {
    readContext: va,
    use: Go,
    useCallback: function(e, t) {
      return Ca().memoizedState = [
        e,
        t === void 0 ? null : t
      ], e;
    },
    useContext: va,
    useEffect: wm,
    useImperativeHandle: function(e, t, i) {
      i = i != null ? i.concat([e]) : null, Xo(
        4194308,
        4,
        Tm.bind(null, t, e),
        i
      );
    },
    useLayoutEffect: function(e, t) {
      return Xo(4194308, 4, e, t);
    },
    useInsertionEffect: function(e, t) {
      Xo(4, 2, e, t);
    },
    useMemo: function(e, t) {
      var i = Ca();
      t = t === void 0 ? null : t;
      var r = e();
      if ($l) {
        Ut(!0);
        try {
          e();
        } finally {
          Ut(!1);
        }
      }
      return i.memoizedState = [r, t], r;
    },
    useReducer: function(e, t, i) {
      var r = Ca();
      if (i !== void 0) {
        var u = i(t);
        if ($l) {
          Ut(!0);
          try {
            i(t);
          } finally {
            Ut(!1);
          }
        }
      } else u = t;
      return r.memoizedState = r.baseState = u, e = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: e,
        lastRenderedState: u
      }, r.queue = e, e = e.dispatch = F2.bind(
        null,
        Gt,
        e
      ), [r.memoizedState, e];
    },
    useRef: function(e) {
      var t = Ca();
      return e = { current: e }, t.memoizedState = e;
    },
    useState: function(e) {
      e = of(e);
      var t = e.queue, i = km.bind(null, Gt, t);
      return t.dispatch = i, [e.memoizedState, i];
    },
    useDebugValue: ff,
    useDeferredValue: function(e, t) {
      var i = Ca();
      return df(i, e, t);
    },
    useTransition: function() {
      var e = of(!1);
      return e = zm.bind(
        null,
        Gt,
        e.queue,
        !0,
        !1
      ), Ca().memoizedState = e, [!1, e];
    },
    useSyncExternalStore: function(e, t, i) {
      var r = Gt, u = Ca();
      if (Kt) {
        if (i === void 0)
          throw Error(s(407));
        i = i();
      } else {
        if (i = t(), Bn === null)
          throw Error(s(349));
        (an & 127) !== 0 || lm(r, t, i);
      }
      u.memoizedState = i;
      var c = { value: i, getSnapshot: t };
      return u.queue = c, wm(sm.bind(null, r, c, e), [
        e
      ]), r.flags |= 2048, Tr(
        9,
        { destroy: void 0 },
        rm.bind(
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
      var e = Ca(), t = Bn.identifierPrefix;
      if (Kt) {
        var i = Si, r = Ei;
        i = (r & ~(1 << 32 - Ge(r) - 1)).toString(32) + i, t = "_" + t + "R_" + i, i = Ho++, 0 < i && (t += "H" + i.toString(32)), t += "_";
      } else
        i = O2++, t = "_" + t + "r_" + i.toString(32) + "_";
      return e.memoizedState = t;
    },
    useHostTransitionStatus: mf,
    useFormState: pm,
    useActionState: pm,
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
      return t.queue = i, t = gf.bind(
        null,
        Gt,
        !0,
        i
      ), i.dispatch = t, [e, t];
    },
    useMemoCache: lf,
    useCacheRefresh: function() {
      return Ca().memoizedState = U2.bind(
        null,
        Gt
      );
    },
    useEffectEvent: function(e) {
      var t = Ca(), i = { impl: e };
      return t.memoizedState = i, function() {
        if ((wn & 2) !== 0)
          throw Error(s(440));
        return i.impl.apply(void 0, arguments);
      };
    }
  }, Hm = {
    readContext: va,
    use: Go,
    useCallback: Rm,
    useContext: va,
    useEffect: cf,
    useImperativeHandle: Am,
    useInsertionEffect: Sm,
    useLayoutEffect: Mm,
    useMemo: Cm,
    useReducer: jo,
    useRef: xm,
    useState: function() {
      return jo(Pi);
    },
    useDebugValue: ff,
    useDeferredValue: function(e, t) {
      var i = aa();
      return _m(
        i,
        Dn.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = jo(Pi)[0], t = aa().memoizedState;
      return [
        typeof e == "boolean" ? e : Ts(e),
        t
      ];
    },
    useSyncExternalStore: im,
    useId: Nm,
    useHostTransitionStatus: mf,
    useFormState: vm,
    useActionState: vm,
    useOptimistic: function(e, t) {
      var i = aa();
      return cm(i, Dn, e, t);
    },
    useMemoCache: lf,
    useCacheRefresh: Bm,
    useEffectEvent: Em
  }, H2 = {
    readContext: va,
    use: Go,
    useCallback: Rm,
    useContext: va,
    useEffect: cf,
    useImperativeHandle: Am,
    useInsertionEffect: Sm,
    useLayoutEffect: Mm,
    useMemo: Cm,
    useReducer: sf,
    useRef: xm,
    useState: function() {
      return sf(Pi);
    },
    useDebugValue: ff,
    useDeferredValue: function(e, t) {
      var i = aa();
      return Dn === null ? df(i, e, t) : _m(
        i,
        Dn.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = sf(Pi)[0], t = aa().memoizedState;
      return [
        typeof e == "boolean" ? e : Ts(e),
        t
      ];
    },
    useSyncExternalStore: im,
    useId: Nm,
    useHostTransitionStatus: mf,
    useFormState: bm,
    useActionState: bm,
    useOptimistic: function(e, t) {
      var i = aa();
      return Dn !== null ? cm(i, Dn, e, t) : (i.baseState = e, [e, i.queue.dispatch]);
    },
    useMemoCache: lf,
    useCacheRefresh: Bm,
    useEffectEvent: Em
  };
  function pf(e, t, i, r) {
    t = e.memoizedState, i = i(r, t), i = i == null ? t : Q({}, t, i), e.memoizedState = i, e.lanes === 0 && (e.updateQueue.baseState = i);
  }
  var vf = {
    enqueueSetState: function(e, t, i) {
      e = e._reactInternals;
      var r = Va(), u = sl(r);
      u.payload = t, i != null && (u.callback = i), t = ol(e, u, r), t !== null && (Ua(t, e, r), xs(t, e, r));
    },
    enqueueReplaceState: function(e, t, i) {
      e = e._reactInternals;
      var r = Va(), u = sl(r);
      u.tag = 1, u.payload = t, i != null && (u.callback = i), t = ol(e, u, r), t !== null && (Ua(t, e, r), xs(t, e, r));
    },
    enqueueForceUpdate: function(e, t) {
      e = e._reactInternals;
      var i = Va(), r = sl(i);
      r.tag = 2, t != null && (r.callback = t), t = ol(e, r, i), t !== null && (Ua(t, e, i), xs(t, e, i));
    }
  };
  function qm(e, t, i, r, u, c, v) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, c, v) : t.prototype && t.prototype.isPureReactComponent ? !ds(i, r) || !ds(u, c) : !0;
  }
  function Gm(e, t, i, r) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(i, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(i, r), t.state !== e && vf.enqueueReplaceState(t, t.state, null);
  }
  function Wl(e, t) {
    var i = t;
    if ("ref" in t) {
      i = {};
      for (var r in t)
        r !== "ref" && (i[r] = t[r]);
    }
    if (e = e.defaultProps) {
      i === t && (i = Q({}, i));
      for (var u in e)
        i[u] === void 0 && (i[u] = e[u]);
    }
    return i;
  }
  function jm(e) {
    xo(e);
  }
  function Xm(e) {
    console.error(e);
  }
  function Ym(e) {
    xo(e);
  }
  function Io(e, t) {
    try {
      var i = e.onUncaughtError;
      i(t.value, { componentStack: t.stack });
    } catch (r) {
      setTimeout(function() {
        throw r;
      });
    }
  }
  function Vm(e, t, i) {
    try {
      var r = e.onCaughtError;
      r(i.value, {
        componentStack: i.stack,
        errorBoundary: t.tag === 1 ? t.stateNode : null
      });
    } catch (u) {
      setTimeout(function() {
        throw u;
      });
    }
  }
  function yf(e, t, i) {
    return i = sl(i), i.tag = 3, i.payload = { element: null }, i.callback = function() {
      Io(e, t);
    }, i;
  }
  function Pm(e) {
    return e = sl(e), e.tag = 3, e;
  }
  function Im(e, t, i, r) {
    var u = i.type.getDerivedStateFromError;
    if (typeof u == "function") {
      var c = r.value;
      e.payload = function() {
        return u(c);
      }, e.callback = function() {
        Vm(t, i, r);
      };
    }
    var v = i.stateNode;
    v !== null && typeof v.componentDidCatch == "function" && (e.callback = function() {
      Vm(t, i, r), typeof u != "function" && (pl === null ? pl = /* @__PURE__ */ new Set([this]) : pl.add(this));
      var x = r.stack;
      this.componentDidCatch(r.value, {
        componentStack: x !== null ? x : ""
      });
    });
  }
  function q2(e, t, i, r, u) {
    if (i.flags |= 32768, r !== null && typeof r == "object" && typeof r.then == "function") {
      if (t = i.alternate, t !== null && Yl(
        t,
        i,
        u,
        !0
      ), i = ya.current, i !== null) {
        switch (i.tag) {
          case 31:
          case 13:
          case 19:
            return Sa === null ? mu() : i.alternate === null && ta === 0 && (ta = 3), i.flags &= -257, i.flags |= 65536, i.lanes = u, r === No ? i.flags |= 16384 : (t = i.updateQueue, t === null ? i.updateQueue = /* @__PURE__ */ new Set([r]) : t.add(r), nd(e, r, u)), !1;
          case 22:
            return i.flags |= 65536, r === No ? i.flags |= 16384 : (t = i.updateQueue, t === null ? (t = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([r])
            }, i.updateQueue = t) : (i = t.retryQueue, i === null ? t.retryQueue = /* @__PURE__ */ new Set([r]) : i.add(r)), nd(e, r, u)), !1;
        }
        throw Error(s(435, i.tag));
      }
      return nd(e, r, u), mu(), !1;
    }
    if (Kt)
      return t = ya.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = u, r !== Uc && (e = Error(s(422), { cause: r }), gs(Ka(e, i)))) : (r !== Uc && (t = Error(s(423), {
        cause: r
      }), gs(
        Ka(t, i)
      )), e = e.current.alternate, e.flags |= 65536, u &= -u, e.lanes |= u, r = Ka(r, i), u = yf(
        e.stateNode,
        r,
        u
      ), Ic(e, u), ta !== 4 && (ta = 2)), !1;
    var c = Error(s(520), { cause: r });
    if (c = Ka(c, i), Bs === null ? Bs = [c] : Bs.push(c), ta !== 4 && (ta = 2), t === null) return !0;
    r = Ka(r, i), i = t;
    do {
      switch (i.tag) {
        case 3:
          return i.flags |= 65536, e = u & -u, i.lanes |= e, e = yf(i.stateNode, r, e), Ic(i, e), !1;
        case 1:
          if (t = i.type, c = i.stateNode, (i.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || c !== null && typeof c.componentDidCatch == "function" && (pl === null || !pl.has(c))))
            return i.flags |= 65536, u &= -u, i.lanes |= u, u = Pm(u), Im(
              u,
              e,
              i,
              r
            ), Ic(i, u), !1;
          break;
        case 22:
          if (i.memoizedState !== null)
            return i.flags |= 65536, !1;
      }
      i = i.return;
    } while (i !== null);
    return !1;
  }
  var bf = Error(s(461)), sa = !1;
  function ca(e, t, i, r) {
    t.child = e === null ? $0(t, null, i, r) : Kl(
      t,
      e.child,
      i,
      r
    );
  }
  function Zm(e, t, i, r, u) {
    i = i.render;
    var c = t.ref;
    if ("ref" in r) {
      var v = {};
      for (var x in r)
        x !== "ref" && (v[x] = r[x]);
    } else v = r;
    return Vl(t), r = ef(
      e,
      t,
      i,
      v,
      c,
      u
    ), x = tf(), e !== null && !sa ? (nf(e, t, u), Ii(e, t, u)) : (Kt && x && Ao(t), t.flags |= 1, ca(e, t, r, u), t.child);
  }
  function Qm(e, t, i, r, u) {
    if (e === null) {
      var c = i.type;
      return typeof c == "function" && !Nc(c) && c.defaultProps === void 0 && i.compare === null ? (t.tag = 15, t.type = c, Km(
        e,
        t,
        c,
        r,
        u
      )) : (e = Mo(
        i.type,
        null,
        r,
        t,
        t.mode,
        u
      ), e.ref = t.ref, e.return = t, t.child = e);
    }
    if (c = e.child, !Rf(e, u)) {
      var v = c.memoizedProps;
      if (i = i.compare, i = i !== null ? i : ds, i(v, r) && e.ref === t.ref)
        return Ii(e, t, u);
    }
    return t.flags |= 1, e = Gi(c, r), e.ref = t.ref, e.return = t, t.child = e;
  }
  function Km(e, t, i, r, u) {
    if (e !== null) {
      var c = e.memoizedProps;
      if (ds(c, r) && e.ref === t.ref)
        if (sa = !1, t.pendingProps = r = c, Rf(e, u))
          (e.flags & 131072) !== 0 && (sa = !0);
        else
          return t.lanes = e.lanes, Ii(e, t, u);
    }
    return xf(
      e,
      t,
      i,
      r,
      u
    );
  }
  function $m(e, t, i, r) {
    var u = r.children, c = e !== null ? e.memoizedState : null;
    if (e === null && t.stateNode === null && (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), r.mode === "hidden") {
      if ((t.flags & 128) !== 0) {
        if (c = c !== null ? c.baseLanes | i : i, e !== null) {
          for (r = t.child = e.child, u = 0; r !== null; )
            u = u | r.lanes | r.childLanes, r = r.sibling;
          r = u & ~c;
        } else r = 0, t.child = null;
        return Wm(
          e,
          t,
          c,
          i,
          r
        );
      }
      if ((i & 536870912) !== 0)
        t.memoizedState = { baseLanes: 0, cachePool: null }, e !== null && Oo(
          t,
          c !== null ? c.cachePool : null
        ), c !== null ? em(t, c) : Qc(), tm(t);
      else
        return r = t.lanes = 536870912, Wm(
          e,
          t,
          c !== null ? c.baseLanes | i : i,
          i,
          r
        );
    } else
      c !== null ? (Oo(t, c.cachePool), em(t, c), fl(), t.memoizedState = null) : (e !== null && Oo(t, null), Qc(), fl());
    return ca(e, t, u, i), t.child;
  }
  function Rs(e, t) {
    return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), t.sibling;
  }
  function Wm(e, t, i, r, u) {
    var c = Xc();
    return c = c === null ? null : { parent: la._currentValue, pool: c }, t.memoizedState = {
      baseLanes: i,
      cachePool: c
    }, e !== null && Oo(t, null), Qc(), tm(t), e !== null && Yl(e, t, r, !0), t.childLanes = u, null;
  }
  function Zo(e, t) {
    return t = Qo(
      { mode: t.mode, children: t.children },
      e.mode
    ), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function Jm(e, t, i) {
    return Kl(t, e.child, null, i), e = Zo(t, t.pendingProps), e.flags |= 2, Ga(t), t.memoizedState = null, e;
  }
  function G2(e, t, i) {
    var r = t.pendingProps, u = (t.flags & 128) !== 0;
    if (t.flags &= -129, e === null) {
      if (Kt) {
        if (r.mode === "hidden")
          return e = Zo(t, r), t.lanes = 536870912, e.memoizedState = { baseLanes: 0, cachePool: null }, Rs(null, e);
        if ($c(t), (e = kn) ? (e = Tp(
          e,
          Ja
        ), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: tl !== null ? { id: Ei, overflow: Si } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, i = L0(e), i.return = t, t.child = i, ha = t, kn = null)) : e = null, e === null) throw al(t);
        return t.lanes = 536870912, null;
      }
      return Zo(t, r);
    }
    var c = e.memoizedState;
    if (c !== null) {
      var v = c.dehydrated;
      if ($c(t), u)
        if (t.flags & 256)
          t.flags &= -257, t = Jm(
            e,
            t,
            i
          );
        else if (t.memoizedState !== null)
          t.child = e.child, t.flags |= 128, t = null;
        else throw Error(s(558));
      else if (sa || Yl(e, t, i, !1), u = (i & e.childLanes) !== 0, sa || u) {
        if (ul.current === null) {
          if (r = Bn, r !== null && (v = Tn(r, i), v !== 0 && v !== c.retryLane))
            throw c.retryLane = v, ql(e, v), Ua(r, e, v), bf;
          mu();
        }
        t = Jm(
          e,
          t,
          i
        );
      } else
        e = c.treeContext, kn = ti(v.nextSibling), ha = t, Kt = !0, nl = null, Ja = !1, e !== null && H0(t, e), t = Zo(t, r), t.flags |= 134221824;
      return t;
    }
    return e = Gi(e.child, {
      mode: r.mode,
      children: r.children
    }), e.ref = t.ref, t.child = e, e.return = t, e;
  }
  function Ar(e, t) {
    var i = t.ref;
    if (i === null)
      e !== null && e.ref !== null && (t.flags |= 4194816);
    else {
      if (typeof i != "function" && typeof i != "object")
        throw Error(s(284));
      (e === null || e.ref !== i) && (t.flags |= 4194816);
    }
  }
  function xf(e, t, i, r, u) {
    return Vl(t), i = ef(
      e,
      t,
      i,
      r,
      void 0,
      u
    ), r = tf(), e !== null && !sa ? (nf(e, t, u), Ii(e, t, u)) : (Kt && r && Ao(t), t.flags |= 1, ca(e, t, i, u), t.child);
  }
  function eg(e, t, i, r, u, c) {
    return Vl(t), t.updateQueue = null, i = am(
      t,
      r,
      i,
      u
    ), nm(e), r = tf(), e !== null && !sa ? (nf(e, t, c), Ii(e, t, c)) : (Kt && r && Ao(t), t.flags |= 1, ca(e, t, i, c), t.child);
  }
  function tg(e, t, i, r, u) {
    if (Vl(t), t.stateNode === null) {
      var c = pr, v = i.contextType;
      typeof v == "object" && v !== null && (c = va(v)), c = new i(r, c), t.memoizedState = c.state !== null && c.state !== void 0 ? c.state : null, c.updater = vf, t.stateNode = c, c._reactInternals = t, c = t.stateNode, c.props = r, c.state = t.memoizedState, c.refs = {}, Vc(t), v = i.contextType, c.context = typeof v == "object" && v !== null ? va(v) : pr, c.state = t.memoizedState, v = i.getDerivedStateFromProps, typeof v == "function" && (pf(
        t,
        i,
        v,
        r
      ), c.state = t.memoizedState), typeof i.getDerivedStateFromProps == "function" || typeof c.getSnapshotBeforeUpdate == "function" || typeof c.UNSAFE_componentWillMount != "function" && typeof c.componentWillMount != "function" || (v = c.state, typeof c.componentWillMount == "function" && c.componentWillMount(), typeof c.UNSAFE_componentWillMount == "function" && c.UNSAFE_componentWillMount(), v !== c.state && vf.enqueueReplaceState(c, c.state, null), Es(t, r, c, u), ws(), c.state = t.memoizedState), typeof c.componentDidMount == "function" && (t.flags |= 4194308), r = !0;
    } else if (e === null) {
      c = t.stateNode;
      var x = t.memoizedProps, N = Wl(i, x);
      c.props = N;
      var W = c.context, se = i.contextType;
      v = pr, typeof se == "object" && se !== null && (v = va(se));
      var Ee = i.getDerivedStateFromProps;
      se = typeof Ee == "function" || typeof c.getSnapshotBeforeUpdate == "function", x = t.pendingProps !== x, se || typeof c.UNSAFE_componentWillReceiveProps != "function" && typeof c.componentWillReceiveProps != "function" || (x || W !== v) && Gm(
        t,
        c,
        r,
        v
      ), rl = !1;
      var P = t.memoizedState;
      c.state = P, Es(t, r, c, u), ws(), W = t.memoizedState, x || P !== W || rl ? (typeof Ee == "function" && (pf(
        t,
        i,
        Ee,
        r
      ), W = t.memoizedState), (N = rl || qm(
        t,
        i,
        N,
        r,
        P,
        W,
        v
      )) ? (se || typeof c.UNSAFE_componentWillMount != "function" && typeof c.componentWillMount != "function" || (typeof c.componentWillMount == "function" && c.componentWillMount(), typeof c.UNSAFE_componentWillMount == "function" && c.UNSAFE_componentWillMount()), typeof c.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof c.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = W), c.props = r, c.state = W, c.context = v, r = N) : (typeof c.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
    } else {
      c = t.stateNode, Pc(e, t), v = t.memoizedProps, se = Wl(i, v), c.props = se, Ee = t.pendingProps, P = c.context, W = i.contextType, N = pr, typeof W == "object" && W !== null && (N = va(W)), x = i.getDerivedStateFromProps, (W = typeof x == "function" || typeof c.getSnapshotBeforeUpdate == "function") || typeof c.UNSAFE_componentWillReceiveProps != "function" && typeof c.componentWillReceiveProps != "function" || (v !== Ee || P !== N) && Gm(
        t,
        c,
        r,
        N
      ), rl = !1, P = t.memoizedState, c.state = P, Es(t, r, c, u), ws();
      var ae = t.memoizedState;
      v !== Ee || P !== ae || rl || e !== null && e.dependencies !== null && _o(e.dependencies) ? (typeof x == "function" && (pf(
        t,
        i,
        x,
        r
      ), ae = t.memoizedState), (se = rl || qm(
        t,
        i,
        se,
        r,
        P,
        ae,
        N
      ) || e !== null && e.dependencies !== null && _o(e.dependencies)) ? (W || typeof c.UNSAFE_componentWillUpdate != "function" && typeof c.componentWillUpdate != "function" || (typeof c.componentWillUpdate == "function" && c.componentWillUpdate(r, ae, N), typeof c.UNSAFE_componentWillUpdate == "function" && c.UNSAFE_componentWillUpdate(
        r,
        ae,
        N
      )), typeof c.componentDidUpdate == "function" && (t.flags |= 4), typeof c.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof c.componentDidUpdate != "function" || v === e.memoizedProps && P === e.memoizedState || (t.flags |= 4), typeof c.getSnapshotBeforeUpdate != "function" || v === e.memoizedProps && P === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = ae), c.props = r, c.state = ae, c.context = N, r = se) : (typeof c.componentDidUpdate != "function" || v === e.memoizedProps && P === e.memoizedState || (t.flags |= 4), typeof c.getSnapshotBeforeUpdate != "function" || v === e.memoizedProps && P === e.memoizedState || (t.flags |= 1024), r = !1);
    }
    return c = r, Ar(e, t), r = (t.flags & 128) !== 0, c || r ? (c = t.stateNode, i = r && typeof i.getDerivedStateFromError != "function" ? null : c.render(), t.flags |= 1, e !== null && r ? (t.child = Kl(
      t,
      e.child,
      null,
      u
    ), t.child = Kl(
      t,
      null,
      i,
      u
    )) : ca(e, t, i, u), t.memoizedState = c.state, e = t.child) : e = Ii(
      e,
      t,
      u
    ), e;
  }
  function ng(e, t, i, r) {
    return jl(), t.flags |= 256, ca(e, t, i, r), t.child;
  }
  var wf = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function Ef(e) {
    return { baseLanes: e, cachePool: V0() };
  }
  function Sf(e, t, i) {
    return e = e !== null ? e.childLanes & ~i : 0, t && (e |= Ya), e;
  }
  function ag(e, t, i) {
    var r = t.pendingProps, u = !1, c = (t.flags & 128) !== 0, v;
    if ((v = c) || (v = e !== null && e.memoizedState === null ? !1 : (ba.current & 2) !== 0), v && (u = !0, t.flags &= -129), v = (t.flags & 32) !== 0, t.flags &= -33, e === null) {
      if (Kt) {
        if (u ? cl(t) : fl(), (e = kn) ? (e = Tp(
          e,
          Ja
        ), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: tl !== null ? { id: Ei, overflow: Si } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, i = L0(e), i.return = t, t.child = i, ha = t, kn = null)) : e = null, e === null) throw al(t);
        return Ed(e) ? t.lanes = 32 : t.lanes = 536870912, null;
      }
      return c = r.children, r = r.fallback, u ? (fl(), u = t.mode, c = Qo(
        { mode: "hidden", children: c },
        u
      ), r = Gl(
        r,
        u,
        i,
        null
      ), c.return = t, r.return = t, c.sibling = r, t.child = c, r = t.child, r.memoizedState = Ef(i), r.childLanes = Sf(
        e,
        v,
        i
      ), t.memoizedState = wf, Rs(null, r)) : (cl(t), Mf(t, c));
    }
    var x = e.memoizedState;
    if (x !== null) {
      var N = x.dehydrated;
      if (N !== null)
        return j2(
          e,
          t,
          c,
          v,
          r,
          N,
          x,
          i
        );
    }
    return u ? (fl(), u = r.fallback, c = t.mode, x = e.child, N = x.sibling, r = Gi(x, {
      mode: "hidden",
      children: r.children
    }), r.subtreeFlags = x.subtreeFlags & 1206910976, N !== null ? u = Gi(N, u) : (u = Gl(
      u,
      c,
      i,
      null
    ), u.flags |= 2), u.return = t, r.return = t, r.sibling = u, t.child = r, Rs(null, r), r = t.child, u = e.child.memoizedState, u === null ? u = Ef(i) : (c = u.cachePool, c !== null ? (x = la._currentValue, c = c.parent !== x ? { parent: x, pool: x } : c) : c = V0(), u = {
      baseLanes: u.baseLanes | i,
      cachePool: c
    }), r.memoizedState = u, r.childLanes = Sf(
      e,
      v,
      i
    ), t.memoizedState = wf, Rs(e.child, r)) : (cl(t), i = e.child, e = i.sibling, i = Gi(i, {
      mode: "visible",
      children: r.children
    }), i.return = t, i.sibling = null, e !== null && (v = t.deletions, v === null ? (t.deletions = [e], t.flags |= 16) : v.push(e)), t.child = i, t.memoizedState = null, i);
  }
  function Mf(e, t) {
    return t = Qo(
      { mode: "visible", children: t },
      e.mode
    ), t.return = e, e.child = t;
  }
  function Qo(e, t) {
    return e = Na(22, e, null, t), e.lanes = 0, e;
  }
  function Ko(e, t, i) {
    return Kl(t, e.child, null, i), e = Mf(
      t,
      t.pendingProps.children
    ), e.flags |= 2, t.memoizedState = null, e;
  }
  function j2(e, t, i, r, u, c, v, x) {
    if (i)
      return t.flags & 256 ? (cl(t), t.flags &= -257, Ko(
        e,
        t,
        x
      )) : t.memoizedState !== null ? (fl(), t.child = e.child, t.flags |= 128, null) : (fl(), c = u.fallback, v = t.mode, u = Qo(
        { mode: "visible", children: u.children },
        v
      ), c = Gl(
        c,
        v,
        x,
        null
      ), c.flags |= 2, u.return = t, c.return = t, u.sibling = c, t.child = u, Kl(t, e.child, null, x), u = t.child, u.memoizedState = Ef(x), u.childLanes = Sf(
        e,
        r,
        x
      ), t.memoizedState = wf, Rs(null, u));
    if (cl(t), Ed(c)) {
      if (r = c.nextSibling && c.nextSibling.dataset, r) var N = r.dgst;
      return r = N, r !== "" && (u = Error(s(419)), u.stack = "", u.digest = r, gs({ value: u, source: null, stack: null })), Ko(
        e,
        t,
        x
      );
    }
    if (sa || Yl(e, t, x, !1), r = (x & e.childLanes) !== 0, sa || r) {
      if (ul.current !== null)
        return Ko(
          e,
          t,
          x
        );
      if (r = Bn, r !== null && (u = Tn(
        r,
        x
      ), u !== 0 && u !== v.retryLane))
        throw v.retryLane = u, ql(e, u), Ua(r, e, u), bf;
      return wd(c) || mu(), Ko(
        e,
        t,
        x
      );
    }
    return wd(c) ? (t.flags |= 192, t.child = e.child, null) : (e = v.treeContext, kn = ti(c.nextSibling), ha = t, Kt = !0, nl = null, Ja = !1, e !== null && H0(t, e), t = Mf(
      t,
      u.children
    ), t.flags |= 134221824, t);
  }
  function ig(e, t, i) {
    e.lanes |= t;
    var r = e.alternate;
    r !== null && (r.lanes |= t), Co(e.return, t, i);
  }
  function lg(e) {
    for (var t = null; e !== null; ) {
      var i = e.alternate;
      i !== null && Uo(i) === null && (t = e), e = e.sibling;
    }
    return t;
  }
  function $o(e, t, i, r, u, c) {
    var v = e.memoizedState;
    v === null ? e.memoizedState = {
      isBackwards: t,
      rendering: null,
      renderingStartTime: 0,
      last: r,
      tail: i,
      tailMode: u,
      treeForkCount: c
    } : (v.isBackwards = t, v.rendering = null, v.renderingStartTime = 0, v.last = r, v.tail = i, v.tailMode = u, v.treeForkCount = c);
  }
  function Tf(e) {
    var t = e.child;
    for (e.child = null; t !== null; ) {
      var i = t.sibling;
      t.sibling = e.child, e.child = t, t = i;
    }
  }
  function Af(e, t, i) {
    var r = t.pendingProps, u = r.revealOrder, c = r.tail;
    r = r.children;
    var v = ba.current;
    if (t.flags & 128)
      return Ss(t, v), null;
    var x = (v & 2) !== 0;
    if (x ? (v = v & 1 | 2, t.flags |= 128) : v &= 1, Ss(t, v), u === "backwards" && e !== null ? (Tf(e), ca(e, t, r, i), Tf(e)) : ca(e, t, r, i), r = Kt ? ms : 0, !x && e !== null && (e.flags & 128) !== 0)
      e: for (e = t.child; e !== null; ) {
        if (e.tag === 13)
          e.memoizedState !== null && ig(e, i, t);
        else if (e.tag === 19)
          ig(e, i, t);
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
    switch (u) {
      case "backwards":
        i = lg(t.child), i === null ? (u = t.child, t.child = null) : (u = i.sibling, i.sibling = null, Tf(t)), $o(
          t,
          !0,
          u,
          null,
          c,
          r
        );
        break;
      case "unstable_legacy-backwards":
        for (i = null, u = t.child, t.child = null; u !== null; ) {
          if (e = u.alternate, e !== null && Uo(e) === null) {
            t.child = u;
            break;
          }
          e = u.sibling, u.sibling = i, i = u, u = e;
        }
        $o(
          t,
          !0,
          i,
          null,
          c,
          r
        );
        break;
      case "together":
        $o(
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
        i = lg(t.child), i === null ? (u = t.child, t.child = null) : (u = i.sibling, i.sibling = null), $o(
          t,
          !1,
          u,
          i,
          c,
          r
        );
    }
    return t.child;
  }
  function rg(e, t, i) {
    var r = t.pendingProps;
    return il(t, t.type, r.value), ca(e, t, r.children, i), t.child;
  }
  function Ii(e, t, i) {
    if (e !== null && (t.dependencies = e.dependencies), gl |= t.lanes, (i & t.childLanes) === 0)
      if (e !== null) {
        if (Yl(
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
      for (e = t.child, i = Gi(e, e.pendingProps), t.child = i, i.return = t; e.sibling !== null; )
        e = e.sibling, i = i.sibling = Gi(e, e.pendingProps), i.return = t;
      i.sibling = null;
    }
    return t.child;
  }
  function Rf(e, t) {
    return (e.lanes & t) !== 0 ? !0 : (e = e.dependencies, !!(e !== null && _o(e)));
  }
  function X2(e, t, i) {
    switch (t.tag) {
      case 3:
        qe(t, t.stateNode.containerInfo), il(t, la, e.memoizedState.cache), jl();
        break;
      case 27:
      case 5:
        ut(t);
        break;
      case 4:
        qe(t, t.stateNode.containerInfo);
        break;
      case 10:
        il(
          t,
          t.type,
          t.memoizedProps.value
        );
        break;
      case 31:
        if (t.memoizedState !== null)
          return t.flags |= 128, $c(t), null;
        break;
      case 13:
        var r = t.memoizedState;
        if (r !== null) {
          if (r.dehydrated !== null)
            return cl(t), t.flags |= 128, null;
          r = Yl(
            e,
            t,
            i,
            !1
          );
          var u = t.child.childLanes;
          return r || (i & u) !== 0 ? ag(e, t, i) : (cl(t), e = Ii(
            e,
            t,
            i
          ), e !== null ? e.sibling : null);
        }
        cl(t);
        break;
      case 19:
        if (t.flags & 128)
          return Af(
            e,
            t,
            i
          );
        if (u = (e.flags & 128) !== 0, r = (i & t.childLanes) !== 0, r || (Yl(
          e,
          t,
          i,
          !1
        ), r = (i & t.childLanes) !== 0), u) {
          if (r)
            return Af(
              e,
              t,
              i
            );
          t.flags |= 128;
        }
        if (u = t.memoizedState, u !== null && (u.rendering = null, u.tail = null, u.lastEffect = null), Ss(t, ba.current), r) break;
        return null;
      case 22:
        return t.lanes = 0, $m(
          e,
          t,
          i,
          t.pendingProps
        );
      case 24:
        il(t, la, e.memoizedState.cache);
    }
    return Ii(e, t, i);
  }
  function sg(e, t, i) {
    if (e !== null)
      if (e.memoizedProps !== t.pendingProps)
        sa = !0;
      else {
        if (!Rf(e, i) && (t.flags & 128) === 0)
          return sa = !1, X2(
            e,
            t,
            i
          );
        sa = (e.flags & 131072) !== 0;
      }
    else
      sa = !1, Kt && (t.flags & 1048576) !== 0 && F0(t, ms, t.index);
    switch (t.lanes = 0, t.tag) {
      case 16:
        e: {
          var r = t.pendingProps;
          if (e = Zl(t.elementType), t.type = e, typeof e == "function")
            Nc(e) ? (r = Wl(e, r), t.tag = 1, t = tg(
              null,
              t,
              e,
              r,
              i
            )) : (t.tag = 0, t = xf(
              null,
              t,
              e,
              r,
              i
            ));
          else {
            if (e != null) {
              var u = e.$$typeof;
              if (u === F) {
                t.tag = 11, t = Zm(
                  null,
                  t,
                  e,
                  r,
                  i
                );
                break e;
              } else if (u === ie) {
                t.tag = 14, t = Qm(
                  null,
                  t,
                  e,
                  r,
                  i
                );
                break e;
              } else if (u === te) {
                t.tag = 10, t.type = e, t = rg(
                  null,
                  t,
                  i
                );
                break e;
              }
            }
            throw t = Be(e) || e, Error(s(306, t, ""));
          }
        }
        return t;
      case 0:
        return xf(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 1:
        return r = t.type, u = Wl(
          r,
          t.pendingProps
        ), tg(
          e,
          t,
          r,
          u,
          i
        );
      case 3:
        e: {
          if (qe(
            t,
            t.stateNode.containerInfo
          ), e === null) throw Error(s(387));
          r = t.pendingProps;
          var c = t.memoizedState;
          u = c.element, Pc(e, t), Es(t, r, null, i);
          var v = t.memoizedState;
          if (r = v.cache, il(t, la, r), r !== c.cache && qc(
            t,
            [la],
            i,
            !0
          ), ws(), r = v.element, c.isDehydrated)
            if (c = {
              element: r,
              isDehydrated: !1,
              cache: v.cache
            }, t.updateQueue.baseState = c, t.memoizedState = c, t.flags & 256) {
              t = ng(
                e,
                t,
                r,
                i
              );
              break e;
            } else if (r !== u) {
              u = Ka(
                Error(s(424)),
                t
              ), gs(u), t = ng(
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
              for (kn = ti(e.firstChild), ha = t, Kt = !0, nl = null, Ja = !0, i = $0(
                t,
                null,
                r,
                i
              ), t.child = i; i; )
                i.flags = i.flags & -3 | 134221824, i = i.sibling;
            }
          else {
            if (jl(), r === u) {
              t = Ii(
                e,
                t,
                i
              );
              break e;
            }
            ca(e, t, r, i);
          }
          t = t.child;
        }
        return t;
      case 26:
        return Ar(e, t), e === null ? (i = Dp(
          t.type,
          null,
          t.pendingProps,
          null
        )) ? t.memoizedState = i : Kt || (t.stateNode = fp(
          t.type,
          t.pendingProps,
          fe.current,
          t
        )) : t.memoizedState = Dp(
          t.type,
          e.memoizedProps,
          t.pendingProps,
          e.memoizedState
        ), null;
      case 27:
        return ut(t), e === null && Kt && (r = t.stateNode = Cp(
          t.type,
          t.pendingProps,
          fe.current
        ), ha = t, Ja = !0, u = kn, bl(t.type) ? (Sd = u, kn = ti(r.firstChild)) : kn = u), ca(
          e,
          t,
          t.pendingProps.children,
          i
        ), Ar(e, t), e === null && (t.flags |= 4194304), t.child;
      case 5:
        return e === null && Kt && ((u = r = kn) && (r = Ux(
          r,
          t.type,
          t.pendingProps,
          Ja
        ), r !== null ? (t.stateNode = r, ha = t, kn = ti(r.firstChild), Ja = !1, u = !0) : u = !1), u || al(t)), ut(t), u = t.type, c = t.pendingProps, v = e !== null ? e.memoizedProps : null, r = c.children, md(u, c) ? r = null : v !== null && md(u, v) && (t.flags |= 32), t.memoizedState !== null && (u = ef(
          e,
          t,
          D2,
          null,
          null,
          i
        ), Yr._currentValue = u), Ar(e, t), ca(e, t, r, i), t.child;
      case 6:
        return e === null && Kt && ((e = i = kn) && (i = Fx(
          i,
          t.pendingProps,
          Ja
        ), i !== null ? (t.stateNode = i, ha = t, kn = null, e = !0) : e = !1), e || al(t)), null;
      case 13:
        return ag(e, t, i);
      case 4:
        return qe(
          t,
          t.stateNode.containerInfo
        ), r = t.pendingProps, e === null ? t.child = Kl(
          t,
          null,
          r,
          i
        ) : ca(e, t, r, i), t.child;
      case 11:
        return Zm(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 7:
        return r = t.pendingProps, Ar(e, t), ca(e, t, r, i), t.child;
      case 8:
        return ca(
          e,
          t,
          t.pendingProps.children,
          i
        ), t.child;
      case 12:
        return ca(
          e,
          t,
          t.pendingProps.children,
          i
        ), t.child;
      case 10:
        return rg(e, t, i);
      case 9:
        return u = t.type._context, r = t.pendingProps.children, Vl(t), u = va(u), r = r(u), t.flags |= 1, ca(e, t, r, i), t.child;
      case 14:
        return Qm(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 15:
        return Km(
          e,
          t,
          t.type,
          t.pendingProps,
          i
        );
      case 19:
        return Af(e, t, i);
      case 31:
        return G2(e, t, i);
      case 22:
        return $m(
          e,
          t,
          i,
          t.pendingProps
        );
      case 24:
        return Vl(t), r = va(la), e === null ? (u = Xc(), u === null && (u = Bn, c = Gc(), u.pooledCache = c, c.refCount++, c !== null && (u.pooledCacheLanes |= i), u = c), t.memoizedState = { parent: r, cache: u }, Vc(t), il(t, la, u)) : ((e.lanes & i) !== 0 && (Pc(e, t), Es(t, null, null, i), ws()), u = e.memoizedState, c = t.memoizedState, u.parent !== r ? (u = { parent: r, cache: r }, t.memoizedState = u, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = u), il(t, la, r)) : (r = c.cache, il(t, la, r), r !== u.cache && qc(
          t,
          [la],
          i,
          !0
        ))), ca(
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
        }), r = t.pendingProps, r.name != null && r.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : Kt && Ao(t), e !== null && e.memoizedProps.name !== r.name ? t.flags |= 4194816 : Ar(e, t), ca(e, t, r.children, i), t.child;
      case 29:
        throw t.pendingProps;
    }
    throw Error(s(156, t.tag));
  }
  function Zi(e) {
    e.flags |= 4;
  }
  function Cf(e, t, i, r, u) {
    var c;
    if ((c = (e.mode & 32) !== 0) && (c = i === null ? Lp(t, r) : Lp(t, r) && (r.src !== i.src || r.srcSet !== i.srcSet)), c) {
      if (e.flags |= 16777216, (u & 335544128) === u)
        if (e.stateNode.complete) e.flags |= 8192;
        else if (jg()) e.flags |= 8192;
        else
          throw Ql = No, Yc;
    } else e.flags &= -16777217;
  }
  function og(e, t) {
    if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0)
      e.flags &= -16777217;
    else if (e.flags |= 16777216, !Up(t))
      if (jg()) e.flags |= 8192;
      else
        throw Ql = No, Yc;
  }
  function Wo(e, t) {
    t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag !== 22 ? St() : 536870912, e.lanes |= t, Or |= t);
  }
  function Cs(e, t) {
    if (!Kt)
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
  function Ln(e) {
    var t = e.alternate !== null && e.alternate.child === e.child, i = 0, r = 0;
    if (t)
      for (var u = e.child; u !== null; )
        i |= u.lanes | u.childLanes, r |= u.subtreeFlags & 1206910976, r |= u.flags & 1206910976, u.return = e, u = u.sibling;
    else
      for (u = e.child; u !== null; )
        i |= u.lanes | u.childLanes, r |= u.subtreeFlags, r |= u.flags, u.return = e, u = u.sibling;
    return e.subtreeFlags |= r, e.childLanes = i, t;
  }
  function Y2(e, t, i) {
    var r = t.pendingProps;
    switch (Lc(t), t.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return Ln(t), null;
      case 1:
        return Ln(t), null;
      case 3:
        return i = t.stateNode, r = null, e !== null && (r = e.memoizedState.cache), t.memoizedState.cache !== r && (t.flags |= 2048), Yi(la), Le(), i.pendingContext && (i.context = i.pendingContext, i.pendingContext = null), (e === null || e.child === null) && (br(t) ? Zi(t) : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, Fc())), Ln(t), null;
      case 26:
        var u = t.type, c = t.memoizedState;
        return e === null ? (Zi(t), c !== null ? (Ln(t), og(t, c)) : (Ln(t), Cf(
          t,
          u,
          null,
          r,
          i
        ))) : c ? c !== e.memoizedState ? (Zi(t), Ln(t), og(t, c)) : (Ln(t), t.flags &= -16777217) : (e = e.memoizedProps, e !== r && Zi(t), Ln(t), Cf(
          t,
          u,
          e,
          r,
          i
        )), null;
      case 27:
        if (je(t), i = fe.current, u = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== r && Zi(t);
        else {
          if (!r) {
            if (t.stateNode === null)
              throw Error(s(166));
            return Ln(t), t.subtreeFlags &= -33554433, null;
          }
          e = ot.current, br(t) ? q0(t) : (e = Cp(u, r, i), t.stateNode = e, Zi(t));
        }
        return Ln(t), t.subtreeFlags &= -33554433, null;
      case 5:
        if (je(t), u = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== r && Zi(t);
        else {
          if (!r) {
            if (t.stateNode === null)
              throw Error(s(166));
            return Ln(t), t.subtreeFlags &= -33554433, null;
          }
          if (c = ot.current, br(t))
            q0(t);
          else {
            var v = Hs(
              fe.current
            );
            switch (c) {
              case 1:
                c = v.createElementNS(
                  "http://www.w3.org/2000/svg",
                  u
                );
                break;
              case 2:
                c = v.createElementNS(
                  "http://www.w3.org/1998/Math/MathML",
                  u
                );
                break;
              default:
                switch (u) {
                  case "svg":
                    c = v.createElementNS(
                      "http://www.w3.org/2000/svg",
                      u
                    );
                    break;
                  case "math":
                    c = v.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      u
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
                    c = typeof r.is == "string" ? v.createElement(u, { is: r.is }) : v.createElement(u);
                }
            }
            c[E] = t, c[A] = r;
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
            e: switch (wa(c, u, r), u) {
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
            r && Zi(t);
          }
        }
        return Ln(t), t.subtreeFlags &= -33554433, Cf(
          t,
          t.type,
          e === null ? null : e.memoizedProps,
          t.pendingProps,
          i
        ), null;
      case 6:
        if (e && t.stateNode != null)
          e.memoizedProps !== r && Zi(t);
        else {
          if (typeof r != "string" && t.stateNode === null)
            throw Error(s(166));
          if (e = fe.current, br(t)) {
            if (e = t.stateNode, i = t.memoizedProps, r = null, u = ha, u !== null)
              switch (u.tag) {
                case 27:
                case 5:
                  r = u.memoizedProps;
              }
            e[E] = t, e = !!(e.nodeValue === i || r !== null && r.suppressHydrationWarning === !0 || sp(e.nodeValue, i)), e || al(t, !0);
          } else
            e = Hs(e).createTextNode(
              r
            ), e[E] = t, t.stateNode = e;
        }
        return Ln(t), null;
      case 31:
        if (i = t.memoizedState, e === null || e.memoizedState !== null) {
          if (r = br(t), i !== null) {
            if (e === null) {
              if (!r) throw Error(s(318));
              if (e = t.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(s(557));
              e[E] = t;
            } else
              jl(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            Ln(t), e = !1;
          } else
            i = Fc(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = i), e = !0;
          if (!e)
            return t.flags & 256 ? (Ga(t), t) : (Ga(t), null);
          if ((t.flags & 128) !== 0)
            throw Error(s(558));
        }
        return Ln(t), null;
      case 13:
        if (r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (u = br(t), r !== null && r.dehydrated !== null) {
            if (e === null) {
              if (!u) throw Error(s(318));
              if (u = t.memoizedState, u = u !== null ? u.dehydrated : null, !u) throw Error(s(317));
              u[E] = t;
            } else
              jl(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            Ln(t), u = !1;
          } else
            u = Fc(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = u), u = !0;
          if (!u)
            return t.flags & 256 ? (Ga(t), t) : (Ga(t), null);
        }
        return Ga(t), (t.flags & 128) !== 0 ? (t.lanes = i, t) : (i = r !== null, e = e !== null && e.memoizedState !== null, i && (r = t.child, u = null, r.alternate !== null && r.alternate.memoizedState !== null && r.alternate.memoizedState.cachePool !== null && (u = r.alternate.memoizedState.cachePool.pool), c = null, r.memoizedState !== null && r.memoizedState.cachePool !== null && (c = r.memoizedState.cachePool.pool), c !== u && (r.flags |= 2048)), i !== e && i && (t.child.flags |= 8192), Wo(t, t.updateQueue), Ln(t), null);
      case 4:
        return Le(), e === null && ud(t.stateNode.containerInfo), t.flags |= 67108864, Ln(t), null;
      case 10:
        return Yi(t.type), Ln(t), null;
      case 19:
        if (Wc(t), r = t.memoizedState, r === null) return Ln(t), null;
        if (u = (t.flags & 128) !== 0, c = r.rendering, c === null)
          if (u) Cs(r, !1);
          else {
            if (ta !== 0 || e !== null && (e.flags & 128) !== 0)
              for (e = t.child; e !== null; ) {
                if (c = Uo(e), c !== null) {
                  for (t.flags |= 128, Cs(r, !1), e = c.updateQueue, t.updateQueue = e, Wo(t, e), t.subtreeFlags = 0, e = i, i = t.child; i !== null; )
                    k0(i, e), i = i.sibling;
                  return Ss(
                    t,
                    ba.current & 1 | 2
                  ), Kt && ji(t, r.treeForkCount), t.child;
                }
                e = e.sibling;
              }
            r.tail !== null && Xe() > cu && (t.flags |= 128, u = !0, Cs(r, !1), t.lanes = 4194304);
          }
        else {
          if (!u)
            if (e = Uo(c), e !== null) {
              if (t.flags |= 128, u = !0, e = e.updateQueue, t.updateQueue = e, Wo(t, e), Cs(r, !0), r.tail === null && r.tailMode !== "collapsed" && r.tailMode !== "visible" && !c.alternate && !Kt)
                return Ln(t), null;
            } else
              2 * Xe() - r.renderingStartTime > cu && i !== 536870912 && (t.flags |= 128, u = !0, Cs(r, !1), t.lanes = 4194304);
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
          return r.rendering = e, r.tail = e.sibling, r.renderingStartTime = Xe(), e.sibling = null, c = ba.current, c = u ? c & 1 | 2 : c & 1, r.tailMode === "visible" || r.tailMode === "collapsed" || !i || Kt ? Ss(t, c) : (i = c, $e(ya, t), $e(ba, i), Sa === null && (Sa = t)), Kt && ji(t, r.treeForkCount), e;
        }
        return Ln(t), null;
      case 22:
      case 23:
        return Ga(t), Kc(), r = t.memoizedState !== null, e !== null ? e.memoizedState !== null !== r && (t.flags |= 8192) : r && (t.flags |= 8192), r ? (i & 536870912) !== 0 && (t.flags & 128) === 0 && (Ln(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : Ln(t), i = t.updateQueue, i !== null && Wo(t, i.retryQueue), i = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (i = e.memoizedState.cachePool.pool), r = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (r = t.memoizedState.cachePool.pool), r !== i && (t.flags |= 2048), e !== null && xt(Il), null;
      case 24:
        return i = null, e !== null && (i = e.memoizedState.cache), t.memoizedState.cache !== i && (t.flags |= 2048), Yi(la), Ln(t), null;
      case 25:
        return null;
      case 30:
        return t.flags |= 33554432, Ln(t), null;
    }
    throw Error(s(156, t.tag));
  }
  function V2(e, t) {
    switch (Lc(t), t.tag) {
      case 1:
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return Yi(la), Le(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 26:
      case 27:
      case 5:
        return je(t), null;
      case 31:
        if (t.memoizedState !== null) {
          if (Ga(t), t.alternate === null)
            throw Error(s(340));
          jl();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 13:
        if (Ga(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null)
            throw Error(s(340));
          jl();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return Wc(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
      case 4:
        return Le(), null;
      case 10:
        return Yi(t.type), null;
      case 22:
      case 23:
        return Ga(t), Kc(), e !== null && xt(Il), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 24:
        return Yi(la), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function ug(e, t) {
    switch (Lc(t), t.tag) {
      case 3:
        Yi(la), Le();
        break;
      case 26:
      case 27:
      case 5:
        je(t);
        break;
      case 4:
        Le();
        break;
      case 31:
        t.memoizedState !== null && Ga(t);
        break;
      case 13:
        Ga(t);
        break;
      case 19:
        Wc(t);
        break;
      case 10:
        Yi(t.type);
        break;
      case 22:
      case 23:
        Ga(t), Kc(), e !== null && xt(Il);
        break;
      case 24:
        Yi(la);
    }
  }
  function _s(e, t) {
    try {
      var i = t.updateQueue, r = i !== null ? i.lastEffect : null;
      if (r !== null) {
        var u = r.next;
        i = u;
        do {
          if ((i.tag & e) === e) {
            r = void 0;
            var c = i.create, v = i.inst;
            r = c(), v.destroy = r;
          }
          i = i.next;
        } while (i !== u);
      }
    } catch (x) {
      _n(t, t.return, x);
    }
  }
  function dl(e, t, i) {
    try {
      var r = t.updateQueue, u = r !== null ? r.lastEffect : null;
      if (u !== null) {
        var c = u.next;
        r = c;
        do {
          if ((r.tag & e) === e) {
            var v = r.inst, x = v.destroy;
            if (x !== void 0) {
              v.destroy = void 0, u = t;
              var N = i, W = x;
              try {
                W();
              } catch (se) {
                _n(
                  u,
                  N,
                  se
                );
              }
            }
          }
          r = r.next;
        } while (r !== c);
      }
    } catch (se) {
      _n(t, t.return, se);
    }
  }
  function cg(e) {
    var t = e.updateQueue;
    if (t !== null) {
      var i = e.stateNode;
      try {
        J0(t, i);
      } catch (r) {
        _n(e, e.return, r);
      }
    }
  }
  function fg(e, t, i) {
    i.props = Wl(
      e.type,
      e.memoizedProps
    ), i.state = e.memoizedState;
    try {
      i.componentWillUnmount();
    } catch (r) {
      _n(e, t, r);
    }
  }
  function Mi(e, t) {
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
            var u = e.stateNode, c = Hi(e.memoizedProps, u);
            (u.ref === null || u.ref.name !== c) && (u.ref = yp(c)), r = u.ref;
            break;
          case 7:
            if (e.stateNode === null) {
              var v = new Pa(e);
              p(
                e.child,
                !1,
                kx,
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
      _n(e, t, x);
    }
  }
  function xa(e, t) {
    var i = e.ref, r = e.refCleanup;
    if (i !== null)
      if (typeof r == "function")
        try {
          r();
        } catch (u) {
          _n(e, t, u);
        } finally {
          e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
        }
      else if (typeof i == "function")
        try {
          i(null);
        } catch (u) {
          _n(e, t, u);
        }
      else i.current = null;
  }
  function Jo(e, t) {
    if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null)
      for (var i = 0; i < t.length; i++)
        Mp(
          e.stateNode,
          t[i]
        );
  }
  function dg(e) {
    for (var t = e.return; t !== null && (zf(t) && Mp(e.stateNode, t.stateNode), !_f(t)); )
      t = t.return;
  }
  function zs(e) {
    for (var t = e.return; t !== null && (zf(t) && Lx(e.stateNode, t.stateNode), !_f(t)); )
      t = t.return;
  }
  function _f(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 27;
  }
  function zf(e) {
    return e && e.tag === 7 && e.stateNode !== null;
  }
  function Of(e) {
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
    } catch (u) {
      _n(e, e.return, u);
    }
  }
  function Df(e, t, i) {
    try {
      var r = e.stateNode;
      vx(r, e.type, i, t), r[A] = t;
    } catch (u) {
      _n(e, e.return, u);
    }
  }
  function hg(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && bl(e.type) || e.tag === 4;
  }
  function Nf(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || hg(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.tag === 27 && bl(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function Bf(e, t, i, r) {
    var u = e.tag;
    if (u === 5 || u === 6)
      u = e.stateNode, t ? (i.nodeType === 9 ? i.body : i.nodeName === "HTML" ? i.ownerDocument.body : i).insertBefore(u, t) : (t = i.nodeType === 9 ? i.body : i.nodeName === "HTML" ? i.ownerDocument.body : i, t.appendChild(u), i = i._reactRootContainer, i != null || t.onclick !== null || (t.onclick = Yn)), Jo(e, r), Dt = !0;
    else if (u !== 4 && (u === 27 && (Jo(e, r), r = null, bl(e.type) && (i = e.stateNode, t = null)), e = e.child, e !== null))
      for (Bf(
        e,
        t,
        i,
        r
      ), e = e.sibling; e !== null; )
        Bf(
          e,
          t,
          i,
          r
        ), e = e.sibling;
  }
  function eu(e, t, i, r) {
    var u = e.tag;
    if (u === 5 || u === 6)
      u = e.stateNode, t ? i.insertBefore(u, t) : i.appendChild(u), Jo(e, r), Dt = !0;
    else if (u !== 4 && (u === 27 && (Jo(e, r), r = null, bl(e.type) && (i = e.stateNode)), e = e.child, e !== null))
      for (eu(
        e,
        t,
        i,
        r
      ), e = e.sibling; e !== null; )
        eu(
          e,
          t,
          i,
          r
        ), e = e.sibling;
  }
  function mg(e) {
    var t = e.stateNode, i = e.memoizedProps;
    try {
      for (var r = e.type, u = t.attributes; u.length; )
        t.removeAttributeNode(u[0]);
      wa(t, r, i), t[E] = e, t[A] = i;
    } catch (c) {
      _n(e, e.return, c);
    }
  }
  var tu = !1, ja = null;
  function gg(e) {
    (e.tag === 30 || (e.subtreeFlags & 33554432) !== 0) && (tu = !0);
  }
  var Ti = null;
  function pg() {
    var e = Ti;
    return Ti = null, e;
  }
  var Ba = 0;
  function Rr(e, t, i, r, u) {
    return Ba = 0, vg(
      e.child,
      t,
      i,
      r,
      u
    );
  }
  function vg(e, t, i, r, u) {
    for (var c = !1; e !== null; ) {
      if (e.tag === 5) {
        var v = e.stateNode;
        if (r !== null) {
          var x = vd(v);
          r.push(x), x.view && (c = !0);
        } else
          c || vd(v).view && (c = !0);
        tu = !0, pp(
          v,
          Ba === 0 ? t : t + "_" + Ba,
          i
        ), Ba++;
      } else (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && u || vg(
        e.child,
        t,
        i,
        r,
        u
      ) && (c = !0));
      e = e.sibling;
    }
    return c;
  }
  function Ai(e, t) {
    for (; e !== null; )
      e.tag === 5 ? vp(e.stateNode, e.memoizedProps) : (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && t || Ai(
        e.child,
        t
      )), e = e.sibling;
  }
  function nu(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if ((e.tag !== 22 || e.memoizedState === null) && (nu(e), e.tag === 30 && (e.flags & 18874368) !== 0 && e.stateNode.paired)) {
          var t = e.memoizedProps;
          if (t.name == null || t.name === "auto")
            throw Error(s(544));
          var i = t.name;
          t = qi(t.default, t.share), t !== "none" && (Rr(
            e,
            i,
            t,
            null,
            !1
          ) || Ai(e.child, !1));
        }
        e = e.sibling;
      }
  }
  function kf(e, t) {
    if (e.tag === 30) {
      var i = e.stateNode, r = e.memoizedProps, u = Hi(r, i), c = qi(
        r.default,
        i.paired ? r.share : r.enter
      );
      c !== "none" ? Rr(e, u, c, null, !1) ? (nu(e), i.paired || t || kr(e, r.onEnter)) : Ai(e.child, !1) : nu(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        kf(e, t), e = e.sibling;
    else nu(e);
  }
  function Lf(e) {
    if (ja !== null && ja.size !== 0) {
      var t = ja;
      if ((e.subtreeFlags & 18874368) !== 0)
        for (e = e.child; e !== null; ) {
          if (e.tag !== 22 || e.memoizedState === null) {
            if (e.tag === 30 && (e.flags & 18874368) !== 0) {
              var i = e.memoizedProps, r = i.name;
              if (r != null && r !== "auto") {
                var u = t.get(r);
                if (u !== void 0) {
                  var c = qi(
                    i.default,
                    i.share
                  );
                  if (c !== "none" && (Rr(
                    e,
                    r,
                    c,
                    null,
                    !1
                  ) ? (c = e.stateNode, u.paired = c, c.paired = u, kr(e, i.onShare)) : Ai(e.child, !1)), t.delete(r), t.size === 0) break;
                }
              }
            }
            Lf(e);
          }
          e = e.sibling;
        }
    }
  }
  function Uf(e) {
    if (e.tag === 30) {
      var t = e.memoizedProps, i = Hi(t, e.stateNode), r = ja !== null ? ja.get(i) : void 0, u = qi(
        t.default,
        r !== void 0 ? t.share : t.exit
      );
      u !== "none" && (Rr(e, i, u, null, !1) ? r !== void 0 ? (u = e.stateNode, r.paired = u, u.paired = r, ja.delete(i), kr(e, t.onShare)) : kr(e, t.onExit) : Ai(e.child, !1)), ja !== null && Lf(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Uf(e), e = e.sibling;
    else
      ja !== null && Lf(e);
  }
  function yg(e) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var t = e.memoizedProps, i = Hi(t, e.stateNode);
        t = qi(t.default, t.update), e.flags &= -5, t !== "none" && Rr(
          e,
          i,
          t,
          e.memoizedState = [],
          !1
        );
      } else
        (e.subtreeFlags & 33554432) !== 0 && yg(e);
      e = e.sibling;
    }
  }
  function Ff(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if (e.tag !== 22 || e.memoizedState === null) {
          if (e.tag === 30 && (e.flags & 18874368) !== 0) {
            var t = e.stateNode;
            t.paired !== null && (t.paired = null, Ai(e.child, !1));
          }
          Ff(e);
        }
        e = e.sibling;
      }
  }
  function au(e) {
    if (e.tag === 30)
      e.stateNode.paired = null, Ai(e.child, !1), Ff(e);
    else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        au(e), e = e.sibling;
    else Ff(e);
  }
  function bg(e) {
    for (e = e.child; e !== null; )
      e.tag === 30 ? Ai(e.child, !1) : (e.subtreeFlags & 33554432) !== 0 && bg(e), e = e.sibling;
  }
  function Hf(e, t, i, r, u, c, v) {
    for (var x = !1; t !== null; ) {
      if (t.tag === 5) {
        var N = t.stateNode;
        if (c !== null && Ba < c.length) {
          var W = c[Ba], se = vd(N);
          (W.view || se.view) && (x = !0);
          var Ee;
          if (Ee = (e.flags & 4) === 0)
            if (se.clip) Ee = !0;
            else {
              Ee = W.rect;
              var P = se.rect;
              Ee = Ee.y !== P.y || Ee.x !== P.x || Ee.height !== P.height || Ee.width !== P.width;
            }
          Ee && (e.flags |= 4), se.abs ? se = !W.abs : (W = W.rect, se = se.rect, se = W.height !== se.height || W.width !== se.width), se && (e.flags |= 32);
        } else e.flags |= 32;
        (e.flags & 4) !== 0 && pp(
          N,
          Ba === 0 ? i : i + "_" + Ba,
          u
        ), x && (e.flags & 4) !== 0 || (Ti === null && (Ti = []), Ti.push(
          N,
          Ba === 0 ? r : r + "_" + Ba,
          t.memoizedProps
        )), Ba++;
      } else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && v ? e.flags |= t.flags & 32 : Hf(
        e,
        t.child,
        i,
        r,
        u,
        c,
        v
      ) && (x = !0));
      t = t.sibling;
    }
    return x;
  }
  function xg(e, t) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var i = e.memoizedProps, r = e.stateNode, u = Hi(i, r), c = qi(i.default, i.update), v;
        v = e.memoizedState, e.memoizedState = null, r = e;
        var x = e.child;
        Ba = 0, u = Hf(
          r,
          x,
          u,
          u,
          c,
          v,
          !1
        ), (e.flags & 4) !== 0 && u && kr(e, i.onUpdate);
      } else
        (e.subtreeFlags & 33554432) !== 0 && xg(e);
      e = e.sibling;
    }
  }
  var ma = !1, Mn = !1, Ri = !1, qf = !1, wg = typeof WeakSet == "function" ? WeakSet : Set, ga = null, Ci = !1, Os = !1, iu = !1, Gf = !1;
  function P2(e, t, i) {
    if (e = e.containerInfo, dd = Vr, e = T0(e), Ac(e)) {
      if ("selectionStart" in e)
        var r = {
          start: e.selectionStart,
          end: e.selectionEnd
        };
      else
        e: {
          r = (r = e.ownerDocument) && r.defaultView || window;
          var u = r.getSelection && r.getSelection();
          if (u && u.rangeCount !== 0) {
            r = u.anchorNode;
            var c = u.anchorOffset, v = u.focusNode;
            u = u.focusOffset;
            try {
              r.nodeType, v.nodeType;
            } catch {
              r = null;
              break e;
            }
            var x = 0, N = -1, W = -1, se = 0, Ee = 0, P = e, ae = null;
            t: for (; ; ) {
              for (var Qe; P !== r || c !== 0 && P.nodeType !== 3 || (N = x + c), P !== v || u !== 0 && P.nodeType !== 3 || (W = x + u), P.nodeType === 3 && (x += P.nodeValue.length), (Qe = P.firstChild) !== null; )
                ae = P, P = Qe;
              for (; ; ) {
                if (P === e) break t;
                if (ae === r && ++se === c && (N = x), ae === v && ++Ee === u && (W = x), (Qe = P.nextSibling) !== null) break;
                P = ae, ae = P.parentNode;
              }
              P = Qe;
            }
            r = N === -1 || W === -1 ? null : { start: N, end: W };
          } else r = null;
        }
      r = r || { start: 0, end: 0 };
    } else r = null;
    for (hd = { focusedElem: e, selectionRange: r }, Vr = !1, i = (i & 335544064) === i, ga = t, t = i ? 9270 : 1024; ga !== null; ) {
      if (e = ga, i && (r = e.deletions, r !== null))
        for (c = 0; c < r.length; c++)
          i && Uf(r[c]);
      if (e.alternate === null && (e.flags & 2) !== 0)
        i && gg(e), lu(i);
      else {
        if (e.tag === 22) {
          if (r = e.alternate, e.memoizedState !== null) {
            r !== null && r.memoizedState === null && i && Uf(r), lu(i);
            continue;
          } else if (r !== null && r.memoizedState !== null) {
            i && gg(e), lu(i);
            continue;
          }
        }
        r = e.child, (e.subtreeFlags & t) !== 0 && r !== null ? (r.return = e, ga = r) : (i && yg(e), lu(i));
      }
    }
    ja = null;
  }
  function lu(e) {
    for (; ga !== null; ) {
      var t = ga, i = e, r = t.alternate, u = t.flags;
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((u & 1024) !== 0 && r !== null) {
            i = void 0, u = r.memoizedProps, r = r.memoizedState;
            var c = t.stateNode;
            try {
              var v = Wl(
                t.type,
                u
              );
              i = c.getSnapshotBeforeUpdate(
                v,
                r
              ), c.__reactInternalSnapshotBeforeUpdate = i;
            } catch (x) {
              _n(t, t.return, x);
            }
          }
          break;
        case 3:
          if ((u & 1024) !== 0) {
            if (r = t.stateNode.containerInfo, i = r.nodeType, i === 9)
              xd(r);
            else if (i === 1)
              switch (r.nodeName) {
                case "HEAD":
                case "HTML":
                case "BODY":
                  xd(r);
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
          i && r !== null && (i = Hi(
            r.memoizedProps,
            r.stateNode
          ), u = t.memoizedProps, u = qi(u.default, u.update), u !== "none" && Rr(
            r,
            i,
            u,
            r.memoizedState = [],
            !0
          ));
          break;
        default:
          if ((u & 1024) !== 0) throw Error(s(163));
      }
      if (r = t.sibling, r !== null) {
        r.return = t.return, ga = r;
        break;
      }
      ga = t.return;
    }
  }
  function Eg(e, t, i) {
    var r = i.flags;
    switch (i.tag) {
      case 0:
      case 11:
      case 15:
        _i(e, i), r & 4 && _s(5, i);
        break;
      case 1:
        if (_i(e, i), r & 4)
          if (e = i.stateNode, t === null)
            try {
              e.componentDidMount();
            } catch (v) {
              _n(i, i.return, v);
            }
          else {
            var u = Wl(
              i.type,
              t.memoizedProps
            );
            t = t.memoizedState;
            try {
              e.componentDidUpdate(
                u,
                t,
                e.__reactInternalSnapshotBeforeUpdate
              );
            } catch (v) {
              _n(
                i,
                i.return,
                v
              );
            }
          }
        r & 64 && cg(i), r & 512 && Mi(i, i.return);
        break;
      case 3:
        if (_i(e, i), r & 64 && (e = i.updateQueue, e !== null)) {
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
            J0(e, t);
          } catch (v) {
            _n(i, i.return, v);
          }
        }
        break;
      case 27:
        t === null && r & 4 && mg(i);
      case 26:
      case 5:
        _i(e, i), t === null && r & 4 && Of(i), r & 512 && Mi(i, i.return);
        break;
      case 12:
        _i(e, i);
        break;
      case 31:
        _i(e, i), r & 4 && Ag(e, i);
        break;
      case 13:
        _i(e, i), r & 4 && Rg(e, i), r & 64 && (e = i.memoizedState, e !== null && (e = e.dehydrated, e !== null && (i = ix.bind(
          null,
          i
        ), Hx(e, i))));
        break;
      case 22:
        if (r = i.memoizedState !== null || ma, !r) {
          var c = t !== null && t.memoizedState !== null || Mn;
          t = ma, u = Mn, ma = r, (Mn = c) && !u ? (r = 2, (i.subtreeFlags & 8772) !== 0 && (r |= 1), di(
            e,
            i,
            r
          )) : _i(e, i), ma = t, Mn = u;
        }
        break;
      case 30:
        _i(e, i), r & 512 && Mi(i, i.return);
        break;
      case 7:
        r & 512 && Mi(i, i.return);
      default:
        _i(e, i);
    }
  }
  function jf(e, t) {
    for (e = e.child; e !== null; )
      Sg(e, t), e = e.sibling;
  }
  function Sg(e, t) {
    switch (e.tag) {
      case 5:
      case 26:
        try {
          var i = e.stateNode;
          if (t) {
            var r = i.style;
            typeof r.setProperty == "function" ? r.setProperty("display", "none", "important") : r.display = "none";
          } else {
            var u = e.stateNode, c = e.memoizedProps.style, v = c != null && c.hasOwnProperty("display") ? c.display : null;
            u.style.display = v == null || typeof v == "boolean" ? "" : ("" + v).trim();
          }
        } catch (N) {
          _n(e, e.return, N);
        }
        Xf(e, t);
        break;
      case 6:
        try {
          e.stateNode.nodeValue = t ? "" : e.memoizedProps, Dt = !0;
        } catch (N) {
          _n(e, e.return, N);
        }
        break;
      case 18:
        try {
          var x = e.stateNode;
          t ? gp(x, !0) : gp(e.stateNode, !1);
        } catch (N) {
          _n(e, e.return, N);
        }
        break;
      case 22:
      case 23:
        e.memoizedState === null && jf(e, t);
        break;
      default:
        jf(e, t);
    }
  }
  function Xf(e, t) {
    if (e.subtreeFlags & 67108864)
      for (e = e.child; e !== null; ) {
        e: {
          var i = e, r = t;
          switch (i.tag) {
            case 4:
              Sg(i, r);
              break e;
            case 22:
              i.memoizedState === null && Xf(i, r);
              break e;
            default:
              Xf(i, r);
          }
        }
        e = e.sibling;
      }
  }
  function Mg(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, Mg(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && Ce(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  var qn = null, ka = !1;
  function ci(e, t, i) {
    for (i = i.child; i !== null; )
      Tg(e, t, i), i = i.sibling;
  }
  function Tg(e, t, i) {
    if (At && typeof At.onCommitFiberUnmount == "function")
      try {
        At.onCommitFiberUnmount(Et, i);
      } catch {
      }
    switch (i.tag) {
      case 26:
        Mn || xa(i, t), ci(
          e,
          t,
          i
        ), i.memoizedState ? i.memoizedState.count-- : i.stateNode && !Mn && (i = i.stateNode, i.parentNode.removeChild(i));
        break;
      case 27:
        Mn || xa(i, t), zs(i);
        var r = qn, u = ka;
        bl(i.type) && (qn = i.stateNode, ka = !1), ci(
          e,
          t,
          i
        ), _p(
          i.stateNode,
          i.type,
          i.memoizedProps
        ), qn = r, ka = u;
        break;
      case 5:
        Mn || xa(i, t), zs(i);
      case 6:
        if (i.tag === 6 && zs(i), r = qn, u = ka, qn = null, ci(
          e,
          t,
          i
        ), qn = r, ka = u, qn !== null)
          if (ka)
            try {
              (qn.nodeType === 9 ? qn.body : qn.nodeName === "HTML" ? qn.ownerDocument.body : qn).removeChild(i.stateNode), Dt = !0;
            } catch (c) {
              _n(
                i,
                t,
                c
              );
            }
          else
            try {
              qn.removeChild(i.stateNode), Dt = !0;
            } catch (c) {
              _n(
                i,
                t,
                c
              );
            }
        break;
      case 18:
        qn !== null && (ka ? (e = qn, mp(
          e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e,
          i.stateNode
        ), Pr(e)) : mp(qn, i.stateNode));
        break;
      case 4:
        r = qn, u = ka, qn = i.stateNode.containerInfo, ka = !0, ci(
          e,
          t,
          i
        ), qn = r, ka = u;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        dl(2, i, t), Mn || dl(4, i, t), ci(
          e,
          t,
          i
        );
        break;
      case 1:
        Mn || (xa(i, t), r = i.stateNode, typeof r.componentWillUnmount == "function" && fg(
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
        Mn = (r = Mn) || i.memoizedState !== null, ci(
          e,
          t,
          i
        ), Mn = r;
        break;
      case 30:
        xa(i, t), ci(
          e,
          t,
          i
        );
        break;
      case 7:
        Mn || xa(i, t), ci(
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
  function Ag(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
      e = e.dehydrated;
      try {
        Pr(e);
      } catch (i) {
        _n(t, t.return, i);
      }
    }
  }
  function Rg(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null))))
      try {
        Pr(e);
      } catch (i) {
        _n(t, t.return, i);
      }
  }
  function I2(e) {
    switch (e.tag) {
      case 31:
      case 13:
      case 19:
        var t = e.stateNode;
        return t === null && (t = e.stateNode = new wg()), t;
      case 22:
        return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new wg()), t;
      default:
        throw Error(s(435, e.tag));
    }
  }
  function ru(e, t) {
    var i = I2(e);
    t.forEach(function(r) {
      if (!i.has(r)) {
        i.add(r);
        var u = lx.bind(null, e, r);
        r.then(u, u);
      }
    });
  }
  function _a(e, t, i) {
    var r = t.deletions;
    if (r !== null)
      for (var u = 0; u < r.length; u++) {
        var c = r[u], v = e, x = t, N = x;
        e: for (; N !== null; ) {
          switch (N.tag) {
            case 27:
              if (bl(N.type)) {
                qn = N.stateNode, ka = !1;
                break e;
              }
              break;
            case 5:
              qn = N.stateNode, ka = !1;
              break e;
            case 3:
            case 4:
              qn = N.stateNode.containerInfo, ka = !0;
              break e;
          }
          N = N.return;
        }
        if (qn === null) throw Error(s(160));
        Tg(v, x, c), qn = null, ka = !1, v = c.alternate, v !== null && (v.return = null), c.return = null;
      }
    if (t.subtreeFlags & 13886)
      for (t = t.child; t !== null; )
        Cg(t, e, i), t = t.sibling;
  }
  var fi = null;
  function Cg(e, t, i) {
    var r = e.alternate, u = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (u & 4 && (r = e.updateQueue, r = r !== null ? r.events : null, r !== null))
          for (var c = 0; c < r.length; c++) {
            var v = r[c];
            v.ref.impl = v.nextImpl;
          }
        _a(t, e, i), za(e), u & 4 && (dl(3, e, e.return), _s(3, e), dl(5, e, e.return));
        break;
      case 1:
        _a(t, e, i), za(e), u & 512 && (Mn || r === null || xa(r, r.return)), u & 64 && ma && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (i = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = i === null ? t : i.concat(t))));
        break;
      case 26:
        if (c = fi, _a(t, e, i), za(e), u & 512 && (Mn || r === null || xa(r, r.return)), u & 4)
          if (u = r !== null ? r.memoizedState : null, i = e.memoizedState, r === null)
            if (i === null)
              if (e.stateNode === null)
                if (ma)
                  e.stateNode = fp(
                    e.type,
                    e.memoizedProps,
                    t.containerInfo,
                    e
                  );
                else {
                  e: {
                    t = e.type, i = e.memoizedProps, u = c.ownerDocument || c;
                    t: switch (t) {
                      case "title":
                        r = u.getElementsByTagName("title")[0], (!r || r[ye] || r[E] || r.namespaceURI === "http://www.w3.org/2000/svg" || r.hasAttribute("itemprop")) && (r = u.createElement(t), u.head.insertBefore(
                          r,
                          u.querySelector("head > title")
                        )), wa(r, t, i), r[E] = e, tt(r), t = r;
                        break e;
                      case "link":
                        if (c = kp(
                          "link",
                          "href",
                          u
                        ).get(t + (i.href || ""))) {
                          for (v = 0; v < c.length; v++)
                            if (r = c[v], r.getAttribute("href") === (i.href == null || i.href === "" ? null : i.href) && r.getAttribute("rel") === (i.rel == null ? null : i.rel) && r.getAttribute("title") === (i.title == null ? null : i.title) && r.getAttribute("crossorigin") === (i.crossOrigin == null ? null : i.crossOrigin)) {
                              c.splice(v, 1);
                              break t;
                            }
                        }
                        r = u.createElement(t), wa(r, t, i), u.head.appendChild(r);
                        break;
                      case "meta":
                        if (c = kp(
                          "meta",
                          "content",
                          u
                        ).get(t + (i.content || ""))) {
                          for (v = 0; v < c.length; v++)
                            if (r = c[v], r.getAttribute("content") === (i.content == null ? null : "" + i.content) && r.getAttribute("name") === (i.name == null ? null : i.name) && r.getAttribute("property") === (i.property == null ? null : i.property) && r.getAttribute("http-equiv") === (i.httpEquiv == null ? null : i.httpEquiv) && r.getAttribute("charset") === (i.charSet == null ? null : i.charSet)) {
                              c.splice(v, 1);
                              break t;
                            }
                        }
                        r = u.createElement(t), wa(r, t, i), u.head.appendChild(r);
                        break;
                      default:
                        throw Error(s(468, t));
                    }
                    r[E] = e, tt(r), t = r;
                  }
                  e.stateNode = t;
                }
              else
                ma || Rd(c, e.type, e.stateNode);
            else
              e.stateNode = Bp(
                c,
                i,
                e.memoizedProps
              );
          else
            u !== i ? (u === null ? (t = r.stateNode, t === null || Mn || t.parentNode.removeChild(t)) : u.count--, i === null ? ma || Rd(c, e.type, e.stateNode) : Bp(c, i, e.memoizedProps)) : i === null && e.stateNode !== null && Df(
              e,
              e.memoizedProps,
              r.memoizedProps
            );
        break;
      case 27:
        _a(t, e, i), za(e), u & 512 && (Mn || r === null || xa(r, r.return)), r !== null && u & 4 && Df(
          e,
          e.memoizedProps,
          r.memoizedProps
        );
        break;
      case 5:
        if (c = Ri, Ri = !1, _a(t, e, i), Ri = c, za(e), u & 512 && (Mn || r === null || xa(r, r.return)), e.flags & 32) {
          t = e.stateNode;
          try {
            Ia(t, ""), Dt = !0;
          } catch (se) {
            _n(e, e.return, se);
          }
        }
        u & 4 && e.stateNode != null && (t = e.memoizedProps, Df(
          e,
          t,
          r !== null ? r.memoizedProps : t
        )), u & 1024 && (qf = !0);
        break;
      case 6:
        if (_a(t, e, i), za(e), u & 4) {
          if (e.stateNode === null)
            throw Error(s(162));
          t = e.memoizedProps, i = e.stateNode;
          try {
            i.nodeValue = t, Dt = !0;
          } catch (se) {
            _n(e, e.return, se);
          }
        }
        break;
      case 3:
        if (Dt = !1, wu = null, c = fi, fi = qs(t.containerInfo), _a(t, e, i), fi = c, za(e), u & 4 && r !== null && r.memoizedState.isDehydrated)
          try {
            Pr(t.containerInfo);
          } catch (se) {
            _n(e, e.return, se);
          }
        qf && (qf = !1, _g(e)), Dt = !1;
        break;
      case 4:
        u = Ri, Ri = ma, r = sn(), c = fi, fi = qs(
          e.stateNode.containerInfo
        ), _a(t, e, i), za(e), fi = c, Dt && Os && (iu = !0), Dt = r, Ri = u;
        break;
      case 12:
        _a(t, e, i), za(e);
        break;
      case 31:
        _a(t, e, i), za(e), u & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, ru(e, t)));
        break;
      case 13:
        _a(t, e, i), za(e), e.child.flags & 8192 && e.memoizedState !== null != (r !== null && r.memoizedState !== null) && (uu = Xe()), u & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, ru(e, t)));
        break;
      case 22:
        c = e.memoizedState !== null, v = r !== null && r.memoizedState !== null;
        var x = ma, N = Mn, W = Ri;
        ma = x || c, Ri = W || c, Mn = N || v, _a(t, e, i), Mn = N, Ri = W, ma = x, za(e), u & 8192 && (t = e.stateNode, t._visibility = c ? t._visibility & -2 : t._visibility | 1, !c || r === null || v || ma || Mn || (t = v || Mn, i = ma, r = Mn, ma = c || ma, Mn = t, hl(e, 2), ma = i, Mn = r), !c && Ri || jf(e, c)), u & 4 && (t = e.updateQueue, t !== null && (i = t.retryQueue, i !== null && (t.retryQueue = null, ru(e, i))));
        break;
      case 19:
        _a(t, e, i), za(e), u & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, ru(e, t)));
        break;
      case 30:
        u & 512 && (Mn || r === null || xa(r, r.return)), u = sn(), c = Os, v = (i & 335544064) === i, x = e.memoizedProps, Os = v && qi(
          x.default,
          x.update
        ) !== "none", _a(t, e, i), za(e), v && r !== null && Dt && (e.flags |= 4), Os = c, Dt = u;
        break;
      case 21:
        break;
      case 7:
        u & 512 && (Mn || r === null || xa(r, r.return)), r && r.stateNode !== null && (r.stateNode._fragmentFiber = e);
      default:
        _a(t, e, i), za(e);
    }
  }
  function za(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        for (var i, r = e.return; r !== null; ) {
          if (hg(r)) {
            i = r;
            break;
          }
          r = r.return;
        }
        r = null;
        for (var u = e.return; u !== null; ) {
          if (zf(u)) {
            var c = u.stateNode;
            r === null ? r = [c] : r.push(c);
          }
          if (_f(u)) break;
          u = u.return;
        }
        var v = r;
        if (i == null) throw Error(s(160));
        switch (i.tag) {
          case 27:
            var x = i.stateNode, N = Nf(e);
            eu(
              e,
              N,
              x,
              v
            );
            break;
          case 5:
            var W = i.stateNode;
            i.flags & 32 && (Ia(W, ""), i.flags &= -33);
            var se = Nf(e);
            eu(
              e,
              se,
              W,
              v
            );
            break;
          case 3:
          case 4:
            var Ee = i.stateNode.containerInfo, P = Nf(e);
            Bf(
              e,
              P,
              Ee,
              v
            );
            break;
          default:
            throw Error(s(161));
        }
      } catch (ae) {
        _n(e, e.return, ae);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function _g(e) {
    if (e.subtreeFlags & 1024)
      for (e = e.child; e !== null; ) {
        var t = e;
        _g(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, Vr = !0, t.reset(), Vr = !1), e = e.sibling;
      }
  }
  function Cr(e, t) {
    if (t.subtreeFlags & 9270)
      for (t = t.child; t !== null; )
        zg(t, e), t = t.sibling;
    else xg(t);
  }
  function zg(e, t) {
    var i = e.alternate;
    if (i === null) kf(e, !1);
    else
      switch (e.tag) {
        case 3:
          if (Gf = Ci = !1, pg(), Cr(t, e), !Ci && !iu) {
            if (e = Ti, e !== null)
              for (var r = 0; r < e.length; r += 3) {
                i = e[r];
                var u = e[r + 1];
                vp(i, e[r + 2]), i = i.ownerDocument.documentElement, i !== null && i.animate(
                  { opacity: [0, 0], pointerEvents: ["none", "none"] },
                  {
                    duration: 0,
                    fill: "forwards",
                    pseudoElement: "::view-transition-group(" + u + ")"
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
            )), Gf = !0;
          }
          Ti = null;
          break;
        case 5:
          Cr(t, e);
          break;
        case 4:
          r = Ci, Ci = !1, Cr(t, e), Ci && (iu = !0), Ci = r;
          break;
        case 22:
          e.memoizedState === null && (i.memoizedState !== null ? kf(e, !1) : Cr(t, e));
          break;
        case 30:
          r = Ci, u = pg(), Ci = !1, Cr(t, e), Ci && (e.flags |= 4);
          var c = e.memoizedProps, v = e.stateNode;
          t = Hi(c, v), v = Hi(i.memoizedProps, v);
          var x = qi(c.default, c.update);
          x === "none" ? t = !1 : (c = i.memoizedState, i.memoizedState = null, i = e.child, Ba = 0, t = Hf(
            e,
            i,
            t,
            v,
            x,
            c,
            !0
          ), Ba !== (c === null ? 0 : c.length) && (e.flags |= 32)), (e.flags & 4) !== 0 && t ? (kr(
            e,
            e.memoizedProps.onUpdate
          ), Ti = u) : u !== null && (u.push.apply(u, Ti), Ti = u), Ci = (e.flags & 32) !== 0 ? !0 : r;
          break;
        default:
          Cr(t, e);
      }
  }
  function _i(e, t) {
    if (t.subtreeFlags & 8772)
      for (t = t.child; t !== null; )
        Eg(e, t.alternate, t), t = t.sibling;
  }
  function hl(e, t) {
    for (e = e.child; e !== null; ) {
      var i = e, r = t;
      switch (i.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          dl(4, i, i.return), hl(
            i,
            r
          );
          break;
        case 1:
          xa(i, i.return);
          var u = i.stateNode;
          typeof u.componentWillUnmount == "function" && fg(
            i,
            i.return,
            u
          ), hl(
            i,
            r
          );
          break;
        case 27:
          (r & 2) !== 0 && _p(
            i.stateNode,
            i.type,
            i.memoizedProps
          );
        case 5:
          xa(i, i.return), i.tag !== 5 && i.tag !== 27 || zs(i), hl(
            i,
            r
          );
          break;
        case 6:
          zs(i);
          break;
        case 26:
          xa(i, i.return), u = i.stateNode, i.memoizedState !== null || u === null || Mn || u.parentNode.removeChild(u), hl(
            i,
            r
          );
          break;
        case 22:
          i.memoizedState === null && hl(
            i,
            r
          );
          break;
        case 30:
          xa(i, i.return), hl(
            i,
            r
          );
          break;
        case 7:
          xa(i, i.return);
        default:
          hl(
            i,
            r
          );
      }
      e = e.sibling;
    }
  }
  function di(e, t, i) {
    for (i = (t.subtreeFlags & 8772) !== 0 ? i : i & -2, t = t.child; t !== null; ) {
      var r = t.alternate, u = e, c = t, v = c.flags, x = (i & 1) !== 0;
      switch (c.tag) {
        case 0:
        case 11:
        case 15:
          di(
            u,
            c,
            i
          ), _s(4, c);
          break;
        case 1:
          if (di(
            u,
            c,
            i
          ), r = c, u = r.stateNode, typeof u.componentDidMount == "function")
            try {
              u.componentDidMount();
            } catch (se) {
              _n(r, r.return, se);
            }
          if (r = c, u = r.updateQueue, u !== null) {
            var N = r.stateNode;
            try {
              var W = u.shared.hiddenCallbacks;
              if (W !== null)
                for (u.shared.hiddenCallbacks = null, u = 0; u < W.length; u++)
                  W0(W[u], N);
            } catch (se) {
              _n(r, r.return, se);
            }
          }
          x && v & 64 && cg(c), Mi(c, c.return);
          break;
        case 27:
          (i & 2) !== 0 && mg(c);
        case 5:
          c.tag !== 5 && c.tag !== 27 || dg(c), di(
            u,
            c,
            i
          ), x && r === null && v & 4 && Of(c), Mi(c, c.return);
          break;
        case 6:
          dg(c);
          break;
        case 26:
          N = c.stateNode, c.memoizedState !== null || N === null || ma || Rd(
            qs(N.ownerDocument),
            c.type,
            N
          ), di(
            u,
            c,
            i
          ), x && r === null && v & 4 && Of(c), Mi(c, c.return);
          break;
        case 12:
          di(
            u,
            c,
            i
          );
          break;
        case 31:
          di(
            u,
            c,
            i
          ), x && v & 4 && Ag(u, c);
          break;
        case 13:
          di(
            u,
            c,
            i
          ), x && v & 4 && Rg(u, c);
          break;
        case 22:
          c.memoizedState === null && di(
            u,
            c,
            i
          ), Mi(c, c.return);
          break;
        case 30:
          di(
            u,
            c,
            i
          ), Mi(c, c.return);
          break;
        case 7:
          Mi(c, c.return);
        default:
          di(
            u,
            c,
            i
          );
      }
      t = t.sibling;
    }
  }
  function Yf(e, t) {
    var i = null;
    e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (i = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== i && (e != null && e.refCount++, i != null && ps(i));
  }
  function Vf(e, t) {
    e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && ps(e));
  }
  function ei(e, t, i, r) {
    var u = (i & 335544064) === i;
    if (t.subtreeFlags & (u ? 10262 : 10256))
      for (t = t.child; t !== null; )
        Og(
          e,
          t,
          i,
          r
        ), t = t.sibling;
    else u && bg(t);
  }
  function Og(e, t, i, r) {
    var u = (i & 335544064) === i;
    u && t.alternate === null && t.return !== null && t.return.alternate !== null && au(t);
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
        ), c & 2048 && _s(9, t);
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
        ), u && Gf && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), c & 2048 && (c = null, t.alternate !== null && (c = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== c && (t.refCount++, c != null && ps(c)));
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
            var v = t.memoizedProps, x = v.id, N = v.onPostCommit;
            typeof N == "function" && N(
              x,
              t.alternate === null ? "mount" : "update",
              c.passiveEffectDuration,
              -0
            );
          } catch (W) {
            _n(t, t.return, W);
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
        v = t.stateNode, x = t.alternate, t.memoizedState !== null ? (u && x !== null && x.memoizedState === null && au(x), v._visibility & 2 ? ei(
          e,
          t,
          i,
          r
        ) : Ds(
          e,
          t
        )) : (u && x !== null && x.memoizedState !== null && au(t), v._visibility & 2 ? ei(
          e,
          t,
          i,
          r
        ) : (v._visibility |= 2, _r(
          e,
          t,
          i,
          r,
          (t.subtreeFlags & 10256) !== 0 || !1
        ))), c & 2048 && Yf(x, t);
        break;
      case 24:
        ei(
          e,
          t,
          i,
          r
        ), c & 2048 && Vf(t.alternate, t);
        break;
      case 30:
        u && (c = t.alternate, c !== null && (Ai(c.child, !0), Ai(t.child, !0))), ei(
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
  function _r(e, t, i, r, u) {
    for (u = u && ((t.subtreeFlags & 10256) !== 0 || !1), t = t.child; t !== null; ) {
      var c = e, v = t, x = i, N = r, W = v.flags;
      switch (v.tag) {
        case 0:
        case 11:
        case 15:
          _r(
            c,
            v,
            x,
            N,
            u
          ), _s(8, v);
          break;
        case 23:
          break;
        case 22:
          var se = v.stateNode;
          v.memoizedState !== null ? se._visibility & 2 ? _r(
            c,
            v,
            x,
            N,
            u
          ) : Ds(
            c,
            v
          ) : (se._visibility |= 2, _r(
            c,
            v,
            x,
            N,
            u
          )), u && W & 2048 && Yf(
            v.alternate,
            v
          );
          break;
        case 24:
          _r(
            c,
            v,
            x,
            N,
            u
          ), u && W & 2048 && Vf(v.alternate, v);
          break;
        default:
          _r(
            c,
            v,
            x,
            N,
            u
          );
      }
      t = t.sibling;
    }
  }
  function Ds(e, t) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; ) {
        var i = e, r = t, u = r.flags;
        switch (r.tag) {
          case 22:
            Ds(i, r), u & 2048 && Yf(
              r.alternate,
              r
            );
            break;
          case 24:
            Ds(i, r), u & 2048 && Vf(r.alternate, r);
            break;
          default:
            Ds(i, r);
        }
        t = t.sibling;
      }
  }
  var Jl = 8192;
  function er(e, t, i) {
    if (e.subtreeFlags & Jl)
      for (e = e.child; e !== null; )
        Dg(
          e,
          t,
          i
        ), e = e.sibling;
  }
  function Dg(e, t, i) {
    switch (e.tag) {
      case 26:
        er(
          e,
          t,
          i
        ), e.flags & Jl && (e.memoizedState !== null ? Jx(
          i,
          fi,
          e.memoizedState,
          e.memoizedProps
        ) : (e = e.stateNode, (t & 335544128) === t && Hp(i, e)));
        break;
      case 5:
        er(
          e,
          t,
          i
        ), e.flags & Jl && (e = e.stateNode, (t & 335544128) === t && Hp(i, e));
        break;
      case 3:
      case 4:
        var r = fi;
        fi = qs(e.stateNode.containerInfo), er(
          e,
          t,
          i
        ), fi = r;
        break;
      case 22:
        e.memoizedState === null && (r = e.alternate, r !== null && r.memoizedState !== null ? (r = Jl, Jl = 16777216, er(
          e,
          t,
          i
        ), Jl = r) : er(
          e,
          t,
          i
        ));
        break;
      case 30:
        if ((e.flags & Jl) !== 0 && (r = e.memoizedProps.name, r != null && r !== "auto")) {
          var u = e.stateNode;
          u.paired = null, ja === null && (ja = /* @__PURE__ */ new Map()), ja.set(r, u);
        }
        er(
          e,
          t,
          i
        );
        break;
      default:
        er(
          e,
          t,
          i
        );
    }
  }
  function Ng(e) {
    var t = e.alternate;
    if (t !== null && (e = t.child, e !== null)) {
      t.child = null;
      do
        t = e.sibling, e.sibling = null, e = t;
      while (e !== null);
    }
  }
  function Ns(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var i = 0; i < t.length; i++) {
          var r = t[i];
          ga = r, kg(
            r,
            e
          );
        }
      Ng(e);
    }
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; )
        Bg(e), e = e.sibling;
  }
  function Bg(e) {
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        Ns(e), e.flags & 2048 && dl(9, e, e.return);
        break;
      case 3:
        Ns(e);
        break;
      case 12:
        Ns(e);
        break;
      case 22:
        var t = e.stateNode;
        e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, su(e)) : Ns(e);
        break;
      default:
        Ns(e);
    }
  }
  function su(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var i = 0; i < t.length; i++) {
          var r = t[i];
          ga = r, kg(
            r,
            e
          );
        }
      Ng(e);
    }
    for (e = e.child; e !== null; ) {
      switch (t = e, t.tag) {
        case 0:
        case 11:
        case 15:
          dl(8, t, t.return), su(t);
          break;
        case 22:
          i = t.stateNode, i._visibility & 2 && (i._visibility &= -3, su(t));
          break;
        default:
          su(t);
      }
      e = e.sibling;
    }
  }
  function kg(e, t) {
    for (; ga !== null; ) {
      var i = ga;
      switch (i.tag) {
        case 0:
        case 11:
        case 15:
          dl(8, i, t);
          break;
        case 23:
        case 22:
          if (i.memoizedState !== null && i.memoizedState.cachePool !== null) {
            var r = i.memoizedState.cachePool.pool;
            r != null && r.refCount++;
          }
          break;
        case 24:
          ps(i.memoizedState.cache);
      }
      if (r = i.child, r !== null) r.return = i, ga = r;
      else
        e: for (i = e; ga !== null; ) {
          r = ga;
          var u = r.sibling, c = r.return;
          if (Mg(r), r === i) {
            ga = null;
            break e;
          }
          if (u !== null) {
            u.return = c, ga = u;
            break e;
          }
          ga = c;
        }
    }
  }
  var Z2 = {
    getCacheForType: function(e) {
      var t = va(la), i = t.data.get(e);
      return i === void 0 && (i = e(), t.data.set(e, i)), i;
    },
    cacheSignal: function() {
      return va(la).controller.signal;
    }
  }, Q2 = typeof WeakMap == "function" ? WeakMap : Map, wn = 0, Bn = null, tn = null, an = 0, Cn = 0, Xa = null, ml = !1, zr = !1, Pf = !1, Qi = 0, ta = 0, gl = 0, tr = 0, ou = 0, Ya = 0, Or = 0, Bs = null, La = null, If = !1, uu = 0, Lg = 0, cu = 1 / 0, fu = null, pl = null, Pn = 0, hi = null, nr = null, zi = 0, Zf = 0, Qf = null, Ug = null, Dr = null, Nr = null, Br = null, ks = 0, du = null;
  function Va() {
    return (wn & 2) !== 0 && an !== 0 ? an & -an : me.T !== null ? ld() : Un();
  }
  function Fg() {
    if (Ya === 0)
      if ((an & 536870912) === 0 || Kt) {
        var e = en;
        en <<= 1, (en & 3932160) === 0 && (en = 262144), Ya = e;
      } else Ya = 536870912;
    return e = ya.current, e !== null && (e.flags |= 32), Ya;
  }
  function kr(e, t) {
    if (t != null) {
      var i = e.stateNode, r = i.ref;
      r === null && (r = i.ref = yp(
        Hi(e.memoizedProps, i)
      )), Nr === null && (Nr = []), Nr.push(t.bind(null, r));
    }
  }
  function Ua(e, t, i) {
    (e === Bn && (Cn === 2 || Cn === 9) || e.cancelPendingCommit !== null) && (Lr(e, 0), vl(
      e,
      an,
      Ya,
      !1
    )), Ne(e, i), ((wn & 2) === 0 || e !== Bn) && (e === Bn && ((wn & 2) === 0 && (tr |= i), ta === 4 && vl(
      e,
      an,
      Ya,
      !1
    )), Oi(e));
  }
  function Hg(e, t, i) {
    if ((wn & 6) !== 0) throw Error(s(327));
    var r = !i && (t & 127) === 0 && (t & e.expiredLanes) === 0 || dt(e, t), u = r ? W2(e, t) : $f(e, t, !0), c = r;
    do {
      if (u === 0) {
        zr && !r && vl(e, t, 0, !1);
        break;
      } else {
        if (i = e.current.alternate, c && !K2(i)) {
          u = $f(e, t, !1), c = !1;
          continue;
        }
        if (u === 2) {
          if (c = t, e.errorRecoveryDisabledLanes & c)
            var v = 0;
          else
            v = e.pendingLanes & -536870913, v = v !== 0 ? v : v & 536870912 ? 536870912 : 0;
          if (v !== 0) {
            t = v;
            e: {
              var x = e;
              u = Bs;
              var N = x.current.memoizedState.isDehydrated;
              if (N && (Lr(x, v).flags |= 256), v = $f(
                x,
                v,
                !1
              ), v !== 2 && v !== 6) {
                if (Pf && !N) {
                  x.errorRecoveryDisabledLanes |= c, tr |= c, u = 4;
                  break e;
                }
                c = La, La = u, c !== null && (La === null ? La = c : La.push.apply(
                  La,
                  c
                ));
              }
              u = v;
            }
            if (c = !1, u !== 2) continue;
          }
        }
        if (u === 1) {
          Lr(e, 0), vl(e, t, 0, !0);
          break;
        }
        e: {
          switch (r = e, c = u, c) {
            case 0:
            case 1:
              throw Error(s(345));
            case 4:
              if ((t & 4194048) !== t && (t & 62914560) !== t)
                break;
            case 6:
              vl(
                r,
                t,
                Ya,
                !ml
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
          if ((t & 62914560) === t && (u = uu + 300 - Xe(), 10 < u)) {
            if (vl(
              r,
              t,
              Ya,
              !ml
            ), rt(r, 0, !0) !== 0) break e;
            zi = t, r.timeoutHandle = pd(
              qg.bind(
                null,
                r,
                i,
                La,
                fu,
                If,
                t,
                Ya,
                tr,
                Or,
                ml,
                c,
                "Throttled",
                -0,
                0
              ),
              u
            );
            break e;
          }
          qg(
            r,
            i,
            La,
            fu,
            If,
            t,
            Ya,
            tr,
            Or,
            ml,
            c,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (!0);
    Oi(e);
  }
  function qg(e, t, i, r, u, c, v, x, N, W, se, Ee, P, ae) {
    e.timeoutHandle = -1;
    var Qe = t.subtreeFlags, ft = (c & 335544064) === c;
    if (Ee = null, (ft || Qe & 8192 || (Qe & 16785408) === 16785408) && (Ee = {
      stylesheets: null,
      count: 0,
      imgCount: 0,
      imgBytes: 0,
      suspenseyImages: [],
      waitingForImages: !0,
      waitingForViewTransition: !1,
      unsuspend: Yn
    }, ja = null, Dg(
      t,
      c,
      Ee
    ), ft && (Qe = Ee, ft = e.containerInfo, ft = (ft.nodeType === 9 ? ft : ft.ownerDocument).__reactViewTransition, ft != null && (Qe.count++, Qe.waitingForViewTransition = !0, Qe = Xs.bind(Qe), ft.finished.then(Qe, Qe))), Qe = (c & 62914560) === c ? uu - Xe() : (c & 4194048) === c ? Lg - Xe() : 0, Qe = ew(
      Ee,
      Qe
    ), Qe !== null)) {
      zi = c, e.cancelPendingCommit = Qe(
        Zg.bind(
          null,
          e,
          t,
          c,
          i,
          r,
          u,
          v,
          x,
          N,
          W,
          se,
          Ee,
          null,
          P,
          ae
        )
      ), vl(e, c, v, !W);
      return;
    }
    Zg(
      e,
      t,
      c,
      i,
      r,
      u,
      v,
      x,
      N,
      W,
      se,
      Ee
    );
  }
  function K2(e) {
    for (var t = e; ; ) {
      var i = t.tag;
      if ((i === 0 || i === 11 || i === 15) && t.flags & 16384 && (i = t.updateQueue, i !== null && (i = i.stores, i !== null)))
        for (var r = 0; r < i.length; r++) {
          var u = i[r], c = u.getSnapshot;
          u = u.value;
          try {
            if (!qa(c(), u)) return !1;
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
  function vl(e, t, i, r) {
    t = Ft(e, t), t &= ~ou, t &= ~tr, e.suspendedLanes |= t, e.pingedLanes &= ~t, r && (e.warmLanes |= t), r = e.expirationTimes;
    for (var u = t; 0 < u; ) {
      var c = 31 - Ge(u), v = 1 << c;
      r[c] = -1, u &= ~v;
    }
    i !== 0 && Ie(e, i, t);
  }
  function hu() {
    return (wn & 6) === 0 ? (Ls(0), !1) : !0;
  }
  function Kf() {
    if (tn !== null) {
      if (Cn === 0)
        var e = tn.return;
      else
        e = tn, Xi = Xl = null, af(e), Er = null, bs = 0, e = tn;
      for (; e !== null; )
        ug(e.alternate, e), e = e.return;
      tn = null;
    }
  }
  function Lr(e, t) {
    var i = e.timeoutHandle;
    return i !== -1 && (e.timeoutHandle = -1, xx(i)), i = e.cancelPendingCommit, i !== null && (e.cancelPendingCommit = null, i()), zi = 0, Kf(), Bn = e, tn = i = Gi(e.current, null), an = t, Cn = 0, Xa = null, ml = !1, zr = dt(e, t), Pf = !1, Or = Ya = ou = tr = gl = ta = 0, La = Bs = null, If = !1, Qi = Ft(e, t), wo(), i;
  }
  function Gg(e, t) {
    Gt = null, me.H = Po, t === wr || t === Do ? (t = Z0(), Cn = 3) : t === Yc ? (t = Z0(), Cn = 4) : Cn = t === bf ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, Xa = t, tn === null && (ta = 1, Io(
      e,
      Ka(t, e.current)
    ));
  }
  function jg() {
    var e = ya.current;
    return e === null ? !0 : (an & 4194048) === an ? Sa === null : (an & 62914560) === an || (an & 536870912) !== 0 ? e === Sa : !1;
  }
  function Xg() {
    var e = me.H;
    return me.H = Po, e === null ? Po : e;
  }
  function Yg() {
    var e = me.A;
    return me.A = Z2, e;
  }
  function mu() {
    ta = 4, ml || (an & 4194048) !== an && ya.current !== null || (zr = !0), (gl & 134217727) === 0 && (tr & 134217727) === 0 || Bn === null || vl(
      Bn,
      an,
      Ya,
      !1
    );
  }
  function $f(e, t, i) {
    var r = wn;
    wn |= 2;
    var u = Xg(), c = Yg();
    (Bn !== e || an !== t) && (fu = null, Lr(e, t)), t = !1;
    var v = ta;
    e: do
      try {
        if (Cn !== 0 && tn !== null) {
          var x = tn, N = Xa;
          switch (Cn) {
            case 8:
              Kf(), v = 6;
              break e;
            case 3:
            case 2:
            case 9:
            case 6:
              ya.current === null && (t = !0);
              var W = Cn;
              if (Cn = 0, Xa = null, Ur(e, x, N, W), i && zr) {
                v = 0;
                break e;
              }
              break;
            default:
              W = Cn, Cn = 0, Xa = null, Ur(e, x, N, W);
          }
        }
        $2(), v = ta;
        break;
      } catch (se) {
        Gg(e, se);
      }
    while (!0);
    return t && e.shellSuspendCounter++, Xi = Xl = null, wn = r, me.H = u, me.A = c, tn === null && (Bn = null, an = 0, wo()), v;
  }
  function $2() {
    for (; tn !== null; ) Vg(tn);
  }
  function W2(e, t) {
    var i = wn;
    wn |= 2;
    var r = Xg(), u = Yg();
    Bn !== e || an !== t ? (fu = null, cu = Xe() + 500, Lr(e, t)) : zr = dt(
      e,
      t
    );
    e: do
      try {
        if (Cn !== 0 && tn !== null) {
          t = tn;
          var c = Xa;
          t: switch (Cn) {
            case 1:
              Cn = 0, Xa = null, Ur(e, t, c, 1);
              break;
            case 2:
            case 9:
              if (P0(c)) {
                Cn = 0, Xa = null, Pg(t);
                break;
              }
              t = function() {
                Cn !== 2 && Cn !== 9 || Bn !== e || (Cn = 7), Oi(e);
              }, c.then(t, t);
              break e;
            case 3:
              Cn = 7;
              break e;
            case 4:
              Cn = 5;
              break e;
            case 7:
              P0(c) ? (Cn = 0, Xa = null, Pg(t)) : (Cn = 0, Xa = null, Ur(e, t, c, 7));
              break;
            case 5:
              var v = null;
              switch (tn.tag) {
                case 26:
                  v = tn.memoizedState;
                case 5:
                case 27:
                  var x = tn;
                  if (v ? Up(v) : x.stateNode.complete) {
                    Cn = 0, Xa = null;
                    var N = x.sibling;
                    if (N !== null) tn = N;
                    else {
                      var W = x.return;
                      W !== null ? (tn = W, gu(W)) : tn = null;
                    }
                    break t;
                  }
              }
              Cn = 0, Xa = null, Ur(e, t, c, 5);
              break;
            case 6:
              Cn = 0, Xa = null, Ur(e, t, c, 6);
              break;
            case 8:
              Kf(), ta = 6;
              break e;
            default:
              throw Error(s(462));
          }
        }
        J2();
        break;
      } catch (se) {
        Gg(e, se);
      }
    while (!0);
    return Xi = Xl = null, me.H = r, me.A = u, wn = i, tn !== null ? 0 : (Bn = null, an = 0, wo(), ta);
  }
  function J2() {
    for (; tn !== null && !Jt(); )
      Vg(tn);
  }
  function Vg(e) {
    var t = sg(e.alternate, e, Qi);
    e.memoizedProps = e.pendingProps, t === null ? gu(e) : tn = t;
  }
  function Pg(e) {
    var t = e, i = t.alternate;
    switch (t.tag) {
      case 15:
      case 0:
        t = eg(
          i,
          t,
          t.pendingProps,
          t.type,
          void 0,
          an
        );
        break;
      case 11:
        t = eg(
          i,
          t,
          t.pendingProps,
          t.type.render,
          t.ref,
          an
        );
        break;
      case 5:
        af(t);
        var r = t;
        r === ha && (Kt ? (Ro(r), r.tag === 5 && r.stateNode != null && (kn = r.stateNode)) : (Ro(r), Kt = !0));
      default:
        ug(i, t), t = tn = k0(t, Qi), t = sg(i, t, Qi);
    }
    e.memoizedProps = e.pendingProps, t === null ? gu(e) : tn = t;
  }
  function Ur(e, t, i, r) {
    Xi = Xl = null, af(t), Er = null, bs = 0;
    var u = t.return;
    try {
      if (q2(
        e,
        u,
        t,
        i,
        an
      )) {
        ta = 1, Io(
          e,
          Ka(i, e.current)
        ), tn = null;
        return;
      }
    } catch (c) {
      if (u !== null) throw tn = u, c;
      ta = 1, Io(
        e,
        Ka(i, e.current)
      ), tn = null;
      return;
    }
    t.flags & 32768 ? (Kt || r === 1 ? e = !0 : zr || (an & 536870912) !== 0 ? e = !1 : (ml = e = !0, (r === 2 || r === 9 || r === 3 || r === 6) && (r = ya.current, r !== null && r.tag === 13 && (r.flags |= 16384))), Ig(t, e)) : gu(t);
  }
  function gu(e) {
    var t = e;
    do {
      if ((t.flags & 32768) !== 0) {
        Ig(
          t,
          ml
        );
        return;
      }
      e = t.return;
      var i = Y2(
        t.alternate,
        t,
        Qi
      );
      if (i !== null) {
        tn = i;
        return;
      }
      if (t = t.sibling, t !== null) {
        tn = t;
        return;
      }
      tn = t = e;
    } while (t !== null);
    ta === 0 && (ta = 5);
  }
  function Ig(e, t) {
    do {
      var i = V2(e.alternate, e);
      if (i !== null) {
        i.flags &= 32767, tn = i;
        return;
      }
      if (i = e.return, i !== null && (i.flags |= 32768, i.subtreeFlags = 0, i.deletions = null), !t && (e = e.sibling, e !== null)) {
        tn = e;
        return;
      }
      tn = e = i;
    } while (e !== null);
    ta = 6, tn = null;
  }
  function Zg(e, t, i, r, u, c, v, x, N, W, se, Ee) {
    e.cancelPendingCommit = null;
    do
      pu();
    while (Pn !== 0);
    if ((wn & 6) !== 0) throw Error(s(327));
    if (t !== null) {
      if (t === e.current) throw Error(s(177));
      e === Bn && (tn = Bn = null, an = 0), nr = t, hi = e, zi = i, Qf = u, Ug = r, ex(
        e,
        t,
        i,
        v,
        x,
        N,
        Ee
      );
    }
  }
  function ex(e, t, i, r, u, c, v) {
    var x = t.lanes | t.childLanes;
    if (Zf = x, x |= Oc, Ye(
      e,
      i,
      x,
      r,
      u,
      c
    ), Nr = null, (i & 335544064) === i ? (Br = C2(e), r = 10262) : (Br = null, r = 10256), (t.subtreeFlags & r) !== 0 || (t.flags & r) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, rx(ct, function() {
      return td(), null;
    })) : (e.callbackNode = null, e.callbackPriority = 0), tu = !1, r = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || r) {
      r = me.T, me.T = null, u = _e.p, _e.p = 2, c = wn, wn |= 4;
      try {
        P2(e, t, i);
      } finally {
        wn = c, _e.p = u, me.T = r;
      }
    }
    Pn = 1, tu ? Dr = Ax(
      v,
      e.containerInfo,
      Br,
      Wf,
      Jf,
      nx,
      ed,
      td,
      tx
    ) : (Wf(), Jf(), ed());
  }
  function tx(e) {
    if (Pn !== 0) {
      var t = hi.onRecoverableError;
      t(e, { componentStack: null });
    }
  }
  function nx() {
    Pn === 3 && (Pn = 0, zg(nr, hi), Pn = 4);
  }
  function Wf() {
    if (Pn === 1) {
      Pn = 0;
      var e = hi, t = nr, i = zi, r = (t.flags & 13878) !== 0;
      if ((t.subtreeFlags & 13878) !== 0 || r) {
        r = me.T, me.T = null;
        var u = _e.p;
        _e.p = 2;
        var c = wn;
        wn |= 4;
        try {
          Os = iu = !1, Cg(t, e, i), i = hd;
          var v = T0(e.containerInfo), x = i.focusedElem, N = i.selectionRange;
          if (v !== x && x && x.ownerDocument && M0(
            x.ownerDocument.documentElement,
            x
          )) {
            if (N !== null && Ac(x)) {
              var W = N.start, se = N.end;
              if (se === void 0 && (se = W), "selectionStart" in x)
                x.selectionStart = W, x.selectionEnd = Math.min(
                  se,
                  x.value.length
                );
              else {
                var Ee = x.ownerDocument || document, P = Ee && Ee.defaultView || window;
                if (P.getSelection) {
                  var ae = P.getSelection(), Qe = x.textContent.length, ft = Math.min(N.start, Qe), jt = N.end === void 0 ? ft : Math.min(N.end, Qe);
                  !ae.extend && ft > jt && (v = jt, jt = ft, ft = v);
                  var $ = S0(
                    x,
                    ft
                  ), j = S0(
                    x,
                    jt
                  );
                  if ($ && j && (ae.rangeCount !== 1 || ae.anchorNode !== $.node || ae.anchorOffset !== $.offset || ae.focusNode !== j.node || ae.focusOffset !== j.offset)) {
                    var ne = Ee.createRange();
                    ne.setStart($.node, $.offset), ae.removeAllRanges(), ft > jt ? (ae.addRange(ne), ae.extend(j.node, j.offset)) : (ne.setEnd(j.node, j.offset), ae.addRange(ne));
                  }
                }
              }
            }
            for (Ee = [], ae = x; ae = ae.parentNode; )
              ae.nodeType === 1 && Ee.push({
                element: ae,
                left: ae.scrollLeft,
                top: ae.scrollTop
              });
            for (typeof x.focus == "function" && x.focus(), x = 0; x < Ee.length; x++) {
              var xe = Ee[x];
              xe.element.scrollLeft = xe.left, xe.element.scrollTop = xe.top;
            }
          }
          Vr = !!dd, hd = dd = null;
        } finally {
          wn = c, _e.p = u, me.T = r;
        }
      }
      e.current = t, Pn = 2;
    }
  }
  function Jf() {
    if (Pn === 2) {
      Pn = 0;
      var e = hi, t = nr, i = (t.flags & 8772) !== 0;
      if ((t.subtreeFlags & 8772) !== 0 || i) {
        i = me.T, me.T = null;
        var r = _e.p;
        _e.p = 2;
        var u = wn;
        wn |= 4;
        try {
          Eg(e, t.alternate, t);
        } finally {
          wn = u, _e.p = r, me.T = i;
        }
      }
      Pn = 3;
    }
  }
  function ed() {
    if (Pn === 4 || Pn === 3) {
      Pn = 0;
      var e = Dr;
      Dr = null, ge();
      var t = hi, i = nr, r = zi, u = Ug, c = (r & 335544064) === r ? 10262 : 10256;
      if ((i.subtreeFlags & c) !== 0 || (i.flags & c) !== 0 ? Pn = 5 : (Pn = 0, nr = hi = null, Qg(t, t.pendingLanes)), c = t.pendingLanes, c === 0 && (pl = null), pt(r), i = i.stateNode, At && typeof At.onCommitFiberRoot == "function")
        try {
          At.onCommitFiberRoot(
            Et,
            i,
            void 0,
            (i.current.flags & 128) === 128
          );
        } catch {
        }
      if (u !== null) {
        i = me.T, c = _e.p, _e.p = 2, me.T = null;
        try {
          for (var v = t.onRecoverableError, x = 0; x < u.length; x++) {
            var N = u[x];
            v(N.value, {
              componentStack: N.stack
            });
          }
        } finally {
          me.T = i, _e.p = c;
        }
      }
      if (u = Nr, v = Br, Br = null, u !== null && (Nr = null, v === null && (v = []), e !== null))
        for (N = 0; N < u.length; N++)
          i = (0, u[N])(
            v
          ), i !== void 0 && e.finished.finally(i);
      (zi & 3) !== 0 && pu(), Oi(t), c = t.pendingLanes, (r & 261930) !== 0 && (c & 42) !== 0 ? t === du ? ks++ : (ks = 0, du = t) : (ks = 0, du = null), Ls(0);
    }
  }
  function Qg(e, t) {
    (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, ps(t)));
  }
  function pu() {
    return Dr !== null && (Dr.skipTransition(), Dr = null), Wf(), Jf(), ed(), td();
  }
  function td() {
    if (Pn !== 5) return !1;
    var e = hi, t = Zf;
    Zf = 0;
    var i = pt(zi), r = me.T, u = _e.p;
    try {
      _e.p = 32 > i ? 32 : i, me.T = null, i = Qf, Qf = null;
      var c = hi, v = zi;
      if (Pn = 0, nr = hi = null, zi = 0, (wn & 6) !== 0) throw Error(s(331));
      var x = wn;
      if (wn |= 4, Bg(c.current), Og(
        c,
        c.current,
        v,
        i
      ), wn = x, Ls(0, !1), At && typeof At.onPostCommitFiberRoot == "function")
        try {
          At.onPostCommitFiberRoot(Et, c);
        } catch {
        }
      return !0;
    } finally {
      _e.p = u, me.T = r, Qg(e, t);
    }
  }
  function Kg(e, t, i) {
    t = Ka(i, t), t = yf(e.stateNode, t, 2), e = ol(e, t, 2), e !== null && (Ne(e, 2), Oi(e));
  }
  function _n(e, t, i) {
    if (e.tag === 3)
      Kg(e, e, i);
    else
      for (; t !== null; ) {
        if (t.tag === 3) {
          Kg(
            t,
            e,
            i
          );
          break;
        } else if (t.tag === 1) {
          var r = t.stateNode;
          if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (pl === null || !pl.has(r))) {
            e = Ka(i, e), i = Pm(2), r = ol(t, i, 2), r !== null && (Im(
              i,
              r,
              t,
              e
            ), Ne(r, 2), Oi(r));
            break;
          }
        }
        t = t.return;
      }
  }
  function nd(e, t, i) {
    var r = e.pingCache;
    if (r === null) {
      r = e.pingCache = new Q2();
      var u = /* @__PURE__ */ new Set();
      r.set(t, u);
    } else
      u = r.get(t), u === void 0 && (u = /* @__PURE__ */ new Set(), r.set(t, u));
    u.has(i) || (Pf = !0, u.add(i), e = ax.bind(null, e, t, i), t.then(e, e));
  }
  function ax(e, t, i) {
    var r = e.pingCache;
    r !== null && r.delete(t), e.pingedLanes |= e.suspendedLanes & i, e.warmLanes &= ~i, Bn === e && (an & i) === i && ((ta === 4 || ta === 3 && (an & 62914560) === an && 300 > Xe() - uu) && (wn & 2) === 0 ? Lr(e, 0) : ou |= i, Or === an && (Or = 0)), Oi(e);
  }
  function $g(e, t) {
    t === 0 && (t = St()), e = ql(e, t), e !== null && (Ne(e, t), Oi(e));
  }
  function ix(e) {
    var t = e.memoizedState, i = 0;
    t !== null && (i = t.retryLane), $g(e, i);
  }
  function lx(e, t) {
    var i = 0;
    switch (e.tag) {
      case 31:
      case 13:
        var r = e.stateNode, u = e.memoizedState;
        u !== null && (i = u.retryLane);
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
    r !== null && r.delete(t), $g(e, i);
  }
  function rx(e, t) {
    return un(e, t);
  }
  var Fr = null, Hr = null, ad = !1, vu = !1, id = !1, yl = 0;
  function Oi(e) {
    e !== Hr && e.next === null && (Hr === null ? Fr = Hr = e : Hr = Hr.next = e), vu = !0, ad || (ad = !0, ox());
  }
  function Ls(e, t) {
    if (!id && vu) {
      id = !0;
      do
        for (var i = !1, r = Fr; r !== null; ) {
          if (e !== 0) {
            var u = r.pendingLanes;
            if (u === 0) var c = 0;
            else {
              var v = r.suspendedLanes, x = r.pingedLanes;
              c = (1 << 31 - Ge(42 | e) + 1) - 1, c &= u & ~(v & ~x), c = c & 201326741 ? c & 201326741 | 1 : c ? c | 2 : 0;
            }
            c !== 0 && (i = !0, tp(r, c));
          } else
            c = an, c = rt(
              r,
              r === Bn ? c : 0,
              r.cancelPendingCommit !== null || r.timeoutHandle !== -1
            ), (c & 3) === 0 || dt(r, c) || (i = !0, tp(r, c));
          r = r.next;
        }
      while (i);
      id = !1;
    }
  }
  function sx() {
    Wg();
  }
  function Wg() {
    vu = ad = !1;
    var e = 0;
    yl !== 0 && bx() && (e = yl);
    for (var t = Xe(), i = null, r = Fr; r !== null; ) {
      var u = r.next, c = Jg(r, t);
      c === 0 ? (r.next = null, i === null ? Fr = u : i.next = u, u === null && (Hr = i)) : (i = r, (e !== 0 || (c & 3) !== 0) && (vu = !0)), r = u;
    }
    Pn !== 0 && Pn !== 5 || Ls(e), yl !== 0 && (yl = 0);
  }
  function Jg(e, t) {
    for (var i = e.suspendedLanes, r = e.pingedLanes, u = e.expirationTimes, c = e.pendingLanes & -62914561; 0 < c; ) {
      var v = 31 - Ge(c), x = 1 << v, N = u[v];
      N === -1 ? ((x & i) === 0 || (x & r) !== 0) && (u[v] = Ue(x, t)) : N <= t && (e.expiredLanes |= x), c &= ~x;
    }
    if (t = Bn, i = an, i = rt(
      e,
      e === t ? i : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), r = e.callbackNode, i === 0 || e === t && (Cn === 2 || Cn === 9) || e.cancelPendingCommit !== null)
      return r !== null && r !== null && hn(r), e.callbackNode = null, e.callbackPriority = 0;
    if ((i & 3) === 0 || dt(e, i)) {
      if (t = i & -i, t === e.callbackPriority) return t;
      switch (r !== null && hn(r), pt(i)) {
        case 2:
        case 8:
          i = Lt;
          break;
        case 32:
          i = ct;
          break;
        case 268435456:
          i = ue;
          break;
        default:
          i = ct;
      }
      return r = ep.bind(null, e), i = un(i, r), e.callbackPriority = t, e.callbackNode = i, t;
    }
    return r !== null && r !== null && hn(r), e.callbackPriority = 2, e.callbackNode = null, 2;
  }
  function ep(e, t) {
    if (Pn !== 0 && Pn !== 5)
      return e.callbackNode = null, e.callbackPriority = 0, null;
    var i = e.callbackNode;
    if (pu() && e.callbackNode !== i)
      return null;
    var r = an;
    return r = rt(
      e,
      e === Bn ? r : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), r === 0 ? null : (Hg(e, r, t), Jg(e, Xe()), e.callbackNode != null && e.callbackNode === i ? ep.bind(null, e) : null);
  }
  function tp(e, t) {
    if (pu()) return null;
    Hg(e, t, !0);
  }
  function ox() {
    wx(function() {
      (wn & 6) !== 0 ? un(
        Tt,
        sx
      ) : Wg();
    });
  }
  function ld() {
    if (yl === 0) {
      var e = Pl;
      e === 0 && (e = Ot, Ot <<= 1, (Ot & 261888) === 0 && (Ot = 256)), yl = e;
    }
    return yl;
  }
  function np(e) {
    return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : xi(e);
  }
  function ux(e, t, i, r, u) {
    if (t === "submit" && i && i.stateNode === u) {
      var c = np(
        (u[A] || null).action
      ), v = r.submitter;
      v && (t = (t = v[A] || null) ? np(t.formAction) : v.getAttribute("formAction"), t !== null && (c = t, v = null));
      var x = new Da(
        "action",
        "action",
        null,
        r,
        u
      );
      e.push({
        event: x,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (r.defaultPrevented) {
                if (yl !== 0) {
                  var N = new FormData(u, v);
                  hf(
                    i,
                    {
                      pending: !0,
                      data: N,
                      method: u.method,
                      action: c
                    },
                    null,
                    N
                  );
                }
              } else
                typeof c == "function" && (x.preventDefault(), N = new FormData(u, v), hf(
                  i,
                  {
                    pending: !0,
                    data: N,
                    method: u.method,
                    action: c
                  },
                  c,
                  N
                ));
            },
            currentTarget: u
          }
        ]
      });
    }
  }
  for (var rd = 0; rd < zc.length; rd++) {
    var sd = zc[rd], cx = sd.toLowerCase(), fx = sd[0].toUpperCase() + sd.slice(1);
    ui(
      cx,
      "on" + fx
    );
  }
  ui(C0, "onAnimationEnd"), ui(_0, "onAnimationIteration"), ui(z0, "onAnimationStart"), ui("dblclick", "onDoubleClick"), ui("focusin", "onFocus"), ui("focusout", "onBlur"), ui(x2, "onTransitionRun"), ui(w2, "onTransitionStart"), ui(E2, "onTransitionCancel"), ui(O0, "onTransitionEnd"), rn("onMouseEnter", ["mouseout", "mouseover"]), rn("onMouseLeave", ["mouseout", "mouseover"]), rn("onPointerEnter", ["pointerout", "pointerover"]), rn("onPointerLeave", ["pointerout", "pointerover"]), mn(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  ), mn(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  ), mn("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]), mn(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  ), mn(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  ), mn(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var Us = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), dx = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Us)
  );
  function ap(e, t) {
    t = (t & 4) !== 0;
    for (var i = 0; i < e.length; i++) {
      var r = e[i], u = r.event;
      r = r.listeners;
      e: {
        var c = void 0;
        if (t)
          for (var v = r.length - 1; 0 <= v; v--) {
            var x = r[v], N = x.instance, W = x.currentTarget;
            if (x = x.listener, N !== c && u.isPropagationStopped())
              break e;
            c = x, u.currentTarget = W;
            try {
              c(u);
            } catch (se) {
              xo(se);
            }
            u.currentTarget = null, c = N;
          }
        else
          for (v = 0; v < r.length; v++) {
            if (x = r[v], N = x.instance, W = x.currentTarget, x = x.listener, N !== c && u.isPropagationStopped())
              break e;
            c = x, u.currentTarget = W;
            try {
              c(u);
            } catch (se) {
              xo(se);
            }
            u.currentTarget = null, c = N;
          }
      }
    }
  }
  function nn(e, t) {
    var i = t[Z];
    i === void 0 && (i = t[Z] = /* @__PURE__ */ new Set());
    var r = e + "__bubble";
    i.has(r) || (ip(t, e, 2, !1), i.add(r));
  }
  function od(e, t, i) {
    var r = 0;
    t && (r |= 4), ip(
      i,
      e,
      r,
      t
    );
  }
  var yu = "_reactListening" + Math.random().toString(36).slice(2);
  function ud(e) {
    if (!e[yu]) {
      e[yu] = !0, Re.forEach(function(i) {
        i !== "selectionchange" && (dx.has(i) || od(i, !1, e), od(i, !0, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[yu] || (t[yu] = !0, od("selectionchange", !1, t));
    }
  }
  function ip(e, t, i, r) {
    switch (Ip(t)) {
      case 2:
        var u = iw;
        break;
      case 8:
        u = lw;
        break;
      default:
        u = _d;
    }
    i = u.bind(
      null,
      t,
      i,
      e
    ), u = void 0, !Oa || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (u = !0), r ? u !== void 0 ? e.addEventListener(t, i, {
      capture: !0,
      passive: u
    }) : e.addEventListener(t, i, !0) : u !== void 0 ? e.addEventListener(t, i, {
      passive: u
    }) : e.addEventListener(t, i, !1);
  }
  function cd(e, t, i, r, u) {
    var c = r;
    if ((t & 1) === 0 && (t & 2) === 0 && r !== null)
      e: for (; ; ) {
        if (r === null) return;
        var v = r.tag;
        if (v === 3 || v === 4) {
          var x = r.stateNode.containerInfo;
          if (x === u) break;
          if (v === 4)
            for (v = r.return; v !== null; ) {
              var N = v.tag;
              if ((N === 3 || N === 4) && v.stateNode.containerInfo === u)
                return;
              v = v.return;
            }
          for (; x !== null; ) {
            if (v = Oe(x), v === null) return;
            if (N = v.tag, N === 5 || N === 6 || N === 26 || N === 27) {
              r = c = v;
              continue e;
            }
            x = x.parentNode;
          }
        }
        r = r.return;
      }
    kl(function() {
      var W = c, se = Fi(i), Ee = [];
      e: {
        var P = D0.get(e);
        if (P !== void 0) {
          var ae = Da, Qe = e;
          switch (e) {
            case "keypress":
              if (Ul(i) === 0) break e;
            case "keydown":
            case "keyup":
              ae = Kb;
              break;
            case "focusin":
              Qe = "focus", ae = xc;
              break;
            case "focusout":
              Qe = "blur", ae = xc;
              break;
            case "beforeblur":
            case "afterblur":
              ae = xc;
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
              ae = s0;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              ae = Fb;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              ae = t2;
              break;
            case C0:
            case _0:
            case z0:
              ae = Gb;
              break;
            case O0:
              ae = a2;
              break;
            case "scroll":
            case "scrollend":
              ae = fr;
              break;
            case "wheel":
              ae = l2;
              break;
            case "copy":
            case "cut":
            case "paste":
              ae = Xb;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              ae = u0;
              break;
            case "submit":
              ae = Jb;
              break;
            case "toggle":
            case "beforetoggle":
              ae = s2;
          }
          var ft = (t & 4) !== 0, jt = !ft && (e === "scroll" || e === "scrollend"), $ = ft ? P !== null ? P + "Capture" : null : P;
          ft = [];
          for (var j = W, ne; j !== null; ) {
            var xe = j;
            if (ne = xe.stateNode, xe = xe.tag, xe !== 5 && xe !== 26 && xe !== 27 || ne === null || $ === null || (xe = Ha(j, $), xe != null && ft.push(
              Fs(j, xe, ne)
            )), jt) break;
            j = j.return;
          }
          0 < ft.length && (P = new ae(
            P,
            Qe,
            null,
            i,
            se
          ), Ee.push({ event: P, listeners: ft }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (ae = e === "mouseover" || e === "pointerover", P = e === "mouseout" || e === "pointerout", ae && i !== Ui && (Qe = i.relatedTarget || i.fromElement) && (Oe(Qe) || Qe[L]))
            break e;
          (P || ae) && (Qe = se.window === se ? se : (ae = se.ownerDocument) ? ae.defaultView || ae.parentWindow : window, P ? (ae = i.relatedTarget || i.toElement, P = W, ae = ae ? Oe(ae) : null, ae !== null && (jt = f(ae), ft = ae.tag, ae !== jt || ft !== 5 && ft !== 27 && ft !== 6) && (ae = null)) : (P = null, ae = W), P !== ae && (ft = s0, xe = "onMouseLeave", $ = "onMouseEnter", j = "mouse", (e === "pointerout" || e === "pointerover") && (ft = u0, xe = "onPointerLeave", $ = "onPointerEnter", j = "pointer"), jt = P == null ? Qe : Fe(P), ne = ae == null ? Qe : Fe(ae), Qe = new ft(
            xe,
            j + "leave",
            P,
            i,
            se
          ), Qe.target = jt, Qe.relatedTarget = ne, xe = null, Oe(se) === W && (ft = new ft(
            $,
            j + "enter",
            ae,
            i,
            se
          ), ft.target = ne, ft.relatedTarget = jt, xe = ft), jt = xe, ft = P && ae ? Y(
            P,
            ae,
            hx
          ) : null, P !== null && lp(
            Ee,
            Qe,
            P,
            ft,
            !1
          ), ae !== null && jt !== null && lp(
            Ee,
            jt,
            ae,
            ft,
            !0
          )));
        }
        e: {
          if (P = W ? Fe(W) : window, ae = P.nodeName && P.nodeName.toLowerCase(), ae === "select" || ae === "input" && P.type === "file")
            var st = v0;
          else if (g0(P))
            if (y0)
              st = v2;
            else {
              st = g2;
              var ln = m2;
            }
          else
            ae = P.nodeName, !ae || ae.toLowerCase() !== "input" || P.type !== "checkbox" && P.type !== "radio" ? W && Za(W.elementType) && (st = v0) : st = p2;
          if (st && (st = st(e, W))) {
            p0(
              Ee,
              st,
              i,
              se
            );
            break e;
          }
          ln && ln(e, P, W);
        }
        switch (ln = W ? Fe(W) : window, e) {
          case "focusin":
            (g0(ln) || ln.contentEditable === "true") && (hr = ln, Rc = W, hs = null);
            break;
          case "focusout":
            hs = Rc = hr = null;
            break;
          case "mousedown":
            Cc = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            Cc = !1, A0(Ee, i, se);
            break;
          case "selectionchange":
            if (b2) break;
          case "keydown":
          case "keyup":
            A0(Ee, i, se);
        }
        var vt;
        if (Ec)
          e: {
            switch (e) {
              case "compositionstart":
                var Ct = "onCompositionStart";
                break e;
              case "compositionend":
                Ct = "onCompositionEnd";
                break e;
              case "compositionupdate":
                Ct = "onCompositionUpdate";
                break e;
            }
            Ct = void 0;
          }
        else
          dr ? h0(e, i) && (Ct = "onCompositionEnd") : e === "keydown" && i.keyCode === 229 && (Ct = "onCompositionStart");
        Ct && (c0 && i.locale !== "ko" && (dr || Ct !== "onCompositionStart" ? Ct === "onCompositionEnd" && dr && (vt = ss()) : (oi = se, cr = "value" in oi ? oi.value : oi.textContent, dr = !0)), ln = bu(W, Ct), 0 < ln.length && (Ct = new o0(
          Ct,
          e,
          null,
          i,
          se
        ), Ee.push({ event: Ct, listeners: ln }), vt ? Ct.data = vt : (vt = m0(i), vt !== null && (Ct.data = vt)))), (vt = u2 ? c2(e, i) : f2(e, i)) && (Ct = bu(W, "onBeforeInput"), 0 < Ct.length && (ln = new o0(
          "onBeforeInput",
          "beforeinput",
          null,
          i,
          se
        ), Ee.push({
          event: ln,
          listeners: Ct
        }), ln.data = vt)), ux(
          Ee,
          e,
          W,
          i,
          se
        );
      }
      ap(Ee, t);
    });
  }
  function Fs(e, t, i) {
    return {
      instance: e,
      listener: t,
      currentTarget: i
    };
  }
  function bu(e, t) {
    for (var i = t + "Capture", r = []; e !== null; ) {
      var u = e, c = u.stateNode;
      if (u = u.tag, u !== 5 && u !== 26 && u !== 27 || c === null || (u = Ha(e, i), u != null && r.unshift(
        Fs(e, u, c)
      ), u = Ha(e, t), u != null && r.push(
        Fs(e, u, c)
      )), e.tag === 3) return r;
      e = e.return;
    }
    return [];
  }
  function hx(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5 && e.tag !== 27);
    return e || null;
  }
  function lp(e, t, i, r, u) {
    for (var c = t._reactName, v = []; i !== null && i !== r; ) {
      var x = i, N = x.alternate, W = x.stateNode;
      if (x = x.tag, N !== null && N === r) break;
      x !== 5 && x !== 26 && x !== 27 || W === null || (N = W, u ? (W = Ha(i, c), W != null && v.unshift(
        Fs(i, W, N)
      )) : u || (W = Ha(i, c), W != null && v.push(
        Fs(i, W, N)
      ))), i = i.return;
    }
    v.length !== 0 && e.push({ event: t, listeners: v });
  }
  var mx = /\r\n?/g, gx = /\u0000|\uFFFD/g;
  function rp(e) {
    return (typeof e == "string" ? e : "" + e).replace(mx, `
`).replace(gx, "");
  }
  function sp(e, t) {
    return t = rp(t), rp(e) === t;
  }
  function zn(e, t, i, r, u, c) {
    switch (i) {
      case "children":
        if (typeof r == "string")
          t === "body" || t === "textarea" && r === "" || Ia(e, r);
        else if (typeof r == "number" || typeof r == "bigint")
          t !== "body" && Ia(e, "" + r);
        else return;
        break;
      case "className":
        An(e, "class", r);
        break;
      case "tabIndex":
        An(e, "tabindex", r);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        An(e, i, r);
        break;
      case "style":
        Aa(e, r, c);
        return;
      case "data":
        if (t !== "object") {
          An(e, "data", r);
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
        r = xi(r), e.setAttribute(i, r);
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
          typeof c == "function" && (i === "formAction" ? (t !== "input" && zn(e, t, "name", u.name, u, null), zn(
            e,
            t,
            "formEncType",
            u.formEncType,
            u,
            null
          ), zn(
            e,
            t,
            "formMethod",
            u.formMethod,
            u,
            null
          ), zn(
            e,
            t,
            "formTarget",
            u.formTarget,
            u,
            null
          )) : (zn(e, t, "encType", u.encType, u, null), zn(e, t, "method", u.method, u, null), zn(e, t, "target", u.target, u, null)));
        if (r == null || typeof r == "symbol" || typeof r == "boolean") {
          e.removeAttribute(i);
          break;
        }
        r = xi(r), e.setAttribute(i, r);
        break;
      case "onClick":
        r != null && (e.onclick = Yn);
        return;
      case "onScroll":
        r != null && nn("scroll", e);
        return;
      case "onScrollEnd":
        r != null && nn("scrollend", e);
        return;
      case "dangerouslySetInnerHTML":
        if (r != null) {
          if (typeof r != "object" || !("__html" in r))
            throw Error(s(61));
          if (i = r.__html, i != null) {
            if (u.children != null) throw Error(s(60));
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
        i = xi(r), e.setAttributeNS(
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
        nn("beforetoggle", e), nn("toggle", e), Sn(e, "popover", r);
        break;
      case "xlinkActuate":
        Fn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          r
        );
        break;
      case "xlinkArcrole":
        Fn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          r
        );
        break;
      case "xlinkRole":
        Fn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          r
        );
        break;
      case "xlinkShow":
        Fn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          r
        );
        break;
      case "xlinkTitle":
        Fn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          r
        );
        break;
      case "xlinkType":
        Fn(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          r
        );
        break;
      case "xmlBase":
        Fn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          r
        );
        break;
      case "xmlLang":
        Fn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          r
        );
        break;
      case "xmlSpace":
        Fn(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          r
        );
        break;
      case "is":
        Sn(e, "is", r);
        break;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!(2 < i.length) || i[0] !== "o" && i[0] !== "O" || i[1] !== "n" && i[1] !== "N")
          i = Ra.get(i) || i, Sn(e, i, r);
        else return;
    }
    Dt = !0;
  }
  function fd(e, t, i, r, u, c) {
    switch (i) {
      case "style":
        Aa(e, r, c);
        return;
      case "dangerouslySetInnerHTML":
        if (r != null) {
          if (typeof r != "object" || !("__html" in r))
            throw Error(s(61));
          if (i = r.__html, i != null) {
            if (u.children != null) throw Error(s(60));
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
        r != null && nn("scroll", e);
        return;
      case "onScrollEnd":
        r != null && nn("scrollend", e);
        return;
      case "onClick":
        r != null && (e.onclick = Yn);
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
        if (!bn.hasOwnProperty(i))
          e: {
            if (i[0] === "o" && i[1] === "n" && (u = i.endsWith("Capture"), c = i.slice(2, u ? i.length - 7 : void 0), t = e[A] || null, t = t != null ? t[i] : null, typeof t == "function" && e.removeEventListener(c, t, u), typeof r == "function")) {
              typeof t != "function" && t !== null && (i in e ? e[i] = null : e.hasAttribute(i) && e.removeAttribute(i)), e.addEventListener(c, r, u);
              break e;
            }
            Dt = !0, i in e ? e[i] = r : r === !0 ? e.setAttribute(i, "") : Sn(e, i, r);
          }
        return;
    }
    Dt = !0;
  }
  function wa(e, t, i) {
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
        nn("error", e), nn("load", e);
        var r = !1, u = !1, c;
        for (c in i)
          if (i.hasOwnProperty(c)) {
            var v = i[c];
            if (v != null)
              switch (c) {
                case "src":
                  r = !0;
                  break;
                case "srcSet":
                  u = !0;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(s(137, t));
                default:
                  zn(e, t, c, v, i, null);
              }
          }
        u && zn(e, t, "srcSet", i.srcSet, i, null), r && zn(e, t, "src", i.src, i, null);
        return;
      case "input":
        nn("invalid", e);
        var x = c = v = u = null, N = null, W = null;
        for (r in i)
          if (i.hasOwnProperty(r)) {
            var se = i[r];
            if (se != null)
              switch (r) {
                case "name":
                  u = se;
                  break;
                case "type":
                  v = se;
                  break;
                case "checked":
                  N = se;
                  break;
                case "defaultChecked":
                  W = se;
                  break;
                case "value":
                  c = se;
                  break;
                case "defaultValue":
                  x = se;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (se != null)
                    throw Error(s(137, t));
                  break;
                default:
                  zn(e, t, r, se, i, null);
              }
          }
        Qn(
          e,
          c,
          x,
          N,
          W,
          v,
          u,
          !1
        );
        return;
      case "select":
        nn("invalid", e), r = v = c = null;
        for (u in i)
          if (i.hasOwnProperty(u) && (x = i[u], x != null))
            switch (u) {
              case "value":
                c = x;
                break;
              case "defaultValue":
                v = x;
                break;
              case "multiple":
                r = x;
              default:
                zn(e, t, u, x, i, null);
            }
        t = c, i = v, e.multiple = !!r, t != null ? Rn(e, !!r, t, !1) : i != null && Rn(e, !!r, i, !0);
        return;
      case "textarea":
        nn("invalid", e), c = u = r = null;
        for (v in i)
          if (i.hasOwnProperty(v) && (x = i[v], x != null))
            switch (v) {
              case "value":
                r = x;
                break;
              case "defaultValue":
                u = x;
                break;
              case "children":
                c = x;
                break;
              case "dangerouslySetInnerHTML":
                if (x != null) throw Error(s(91));
                break;
              default:
                zn(e, t, v, x, i, null);
            }
        Hn(e, r, u, c);
        return;
      case "option":
        for (N in i)
          if (i.hasOwnProperty(N) && (r = i[N], r != null))
            switch (N) {
              case "selected":
                e.selected = r && typeof r != "function" && typeof r != "symbol";
                break;
              default:
                zn(e, t, N, r, i, null);
            }
        return;
      case "dialog":
        nn("beforetoggle", e), nn("toggle", e), nn("cancel", e), nn("close", e);
        break;
      case "iframe":
      case "object":
        nn("load", e);
        break;
      case "video":
      case "audio":
        for (r = 0; r < Us.length; r++)
          nn(Us[r], e);
        break;
      case "image":
        nn("error", e), nn("load", e);
        break;
      case "details":
        nn("toggle", e);
        break;
      case "embed":
      case "source":
      case "link":
        nn("error", e), nn("load", e);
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
        for (W in i)
          if (i.hasOwnProperty(W) && (r = i[W], r != null))
            switch (W) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(s(137, t));
              default:
                zn(e, t, W, r, i, null);
            }
        return;
      default:
        if (Za(t)) {
          for (se in i)
            i.hasOwnProperty(se) && (r = i[se], r !== void 0 && fd(
              e,
              t,
              se,
              r,
              i,
              void 0
            ));
          return;
        }
    }
    for (x in i)
      i.hasOwnProperty(x) && (r = i[x], r != null && zn(e, t, x, r, i, null));
  }
  var px = {};
  function vx(e, t, i, r) {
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
        var u = null, c = null, v = null, x = null, N = null, W = null, se = null;
        for (ae in i) {
          var Ee = i[ae];
          if (i.hasOwnProperty(ae) && Ee != null)
            switch (ae) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                N = Ee;
              default:
                r.hasOwnProperty(ae) || zn(e, t, ae, null, r, Ee);
            }
        }
        for (var P in r) {
          var ae = r[P];
          if (Ee = i[P], r.hasOwnProperty(P) && (ae != null || Ee != null))
            switch (P) {
              case "type":
                ae !== Ee && (Dt = !0), c = ae;
                break;
              case "name":
                ae !== Ee && (Dt = !0), u = ae;
                break;
              case "checked":
                ae !== Ee && (Dt = !0), W = ae;
                break;
              case "defaultChecked":
                ae !== Ee && (Dt = !0), se = ae;
                break;
              case "value":
                ae !== Ee && (Dt = !0), v = ae;
                break;
              case "defaultValue":
                ae !== Ee && (Dt = !0), x = ae;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (ae != null)
                  throw Error(s(137, t));
                break;
              default:
                ae !== Ee && zn(
                  e,
                  t,
                  P,
                  ae,
                  r,
                  Ee
                );
            }
        }
        xn(
          e,
          v,
          x,
          N,
          W,
          se,
          c,
          u
        );
        return;
      case "select":
        ae = v = x = P = null;
        for (c in i)
          if (N = i[c], i.hasOwnProperty(c) && N != null)
            switch (c) {
              case "value":
                break;
              case "multiple":
                ae = N;
              default:
                r.hasOwnProperty(c) || zn(
                  e,
                  t,
                  c,
                  null,
                  r,
                  N
                );
            }
        for (u in r)
          if (c = r[u], N = i[u], r.hasOwnProperty(u) && (c != null || N != null))
            switch (u) {
              case "value":
                c !== N && (Dt = !0), P = c;
                break;
              case "defaultValue":
                c !== N && (Dt = !0), x = c;
                break;
              case "multiple":
                c !== N && (Dt = !0), v = c;
              default:
                c !== N && zn(
                  e,
                  t,
                  u,
                  c,
                  r,
                  N
                );
            }
        t = x, i = v, r = ae, P != null ? Rn(e, !!i, P, !1) : !!r != !!i && (t != null ? Rn(e, !!i, t, !0) : Rn(e, !!i, i ? [] : "", !1));
        return;
      case "textarea":
        ae = P = null;
        for (x in i)
          if (u = i[x], i.hasOwnProperty(x) && u != null && !r.hasOwnProperty(x))
            switch (x) {
              case "value":
                break;
              case "children":
                break;
              default:
                zn(e, t, x, null, r, u);
            }
        for (v in r)
          if (u = r[v], c = i[v], r.hasOwnProperty(v) && (u != null || c != null))
            switch (v) {
              case "value":
                u !== c && (Dt = !0), P = u;
                break;
              case "defaultValue":
                u !== c && (Dt = !0), ae = u;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (u != null) throw Error(s(91));
                break;
              default:
                u !== c && zn(e, t, v, u, r, c);
            }
        Kn(e, P, ae);
        return;
      case "option":
        for (var Qe in i)
          if (P = i[Qe], i.hasOwnProperty(Qe) && P != null && !r.hasOwnProperty(Qe))
            switch (Qe) {
              case "selected":
                e.selected = !1;
                break;
              default:
                zn(
                  e,
                  t,
                  Qe,
                  null,
                  r,
                  P
                );
            }
        for (N in r)
          if (P = r[N], ae = i[N], r.hasOwnProperty(N) && P !== ae && (P != null || ae != null))
            switch (N) {
              case "selected":
                P !== ae && (Dt = !0), e.selected = P && typeof P != "function" && typeof P != "symbol";
                break;
              default:
                zn(
                  e,
                  t,
                  N,
                  P,
                  r,
                  ae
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
        for (var ft in i)
          P = i[ft], i.hasOwnProperty(ft) && P != null && !r.hasOwnProperty(ft) && zn(e, t, ft, null, r, P);
        for (W in r)
          if (P = r[W], ae = i[W], r.hasOwnProperty(W) && P !== ae && (P != null || ae != null))
            switch (W) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (P != null)
                  throw Error(s(137, t));
                break;
              default:
                zn(
                  e,
                  t,
                  W,
                  P,
                  r,
                  ae
                );
            }
        return;
      default:
        if (Za(t)) {
          for (var jt in i)
            P = i[jt], i.hasOwnProperty(jt) && P !== void 0 && !r.hasOwnProperty(jt) && fd(
              e,
              t,
              jt,
              void 0,
              r,
              P
            );
          for (se in r)
            P = r[se], ae = i[se], !r.hasOwnProperty(se) || P === ae || P === void 0 && ae === void 0 || fd(
              e,
              t,
              se,
              P,
              r,
              ae
            );
          return;
        }
    }
    for (var $ in i)
      P = i[$], i.hasOwnProperty($) && P != null && !r.hasOwnProperty($) && zn(e, t, $, null, r, P);
    for (Ee in r)
      P = r[Ee], ae = i[Ee], !r.hasOwnProperty(Ee) || P === ae || P == null && ae == null || zn(e, t, Ee, P, r, ae);
  }
  function op(e) {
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
  function yx() {
    if (typeof performance.getEntriesByType == "function") {
      for (var e = 0, t = 0, i = performance.getEntriesByType("resource"), r = 0; r < i.length; r++) {
        var u = i[r], c = u.transferSize, v = u.initiatorType, x = u.duration;
        if (c && x && op(v)) {
          for (v = 0, x = u.responseEnd, r += 1; r < i.length; r++) {
            var N = i[r], W = N.startTime;
            if (W > x) break;
            var se = N.transferSize, Ee = N.initiatorType;
            se && op(Ee) && (N = N.responseEnd, v += se * (N < x ? 1 : (x - W) / (N - W)));
          }
          if (--r, t += 8 * (c + v) / (u.duration / 1e3), e++, 10 < e) break;
        }
      }
      if (0 < e) return t / e / 1e6;
    }
    return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
  }
  var dd = null, hd = null;
  function Hs(e) {
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  function up(e) {
    switch (e) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function cp(e, t) {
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
  function fp(e, t, i, r) {
    return i = Hs(
      i
    ).createElement(e), i[E] = r, i[A] = t, wa(i, e, t), tt(i), i;
  }
  function md(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var gd = null;
  function bx() {
    var e = window.event;
    return e && e.type === "popstate" ? e === gd ? !1 : (gd = e, !0) : (gd = null, !1);
  }
  var pd = typeof setTimeout == "function" ? setTimeout : void 0, xx = typeof clearTimeout == "function" ? clearTimeout : void 0, dp = typeof Promise == "function" ? Promise : void 0, hp = typeof requestAnimationFrame == "function" ? requestAnimationFrame : pd, wx = typeof queueMicrotask == "function" ? queueMicrotask : typeof dp < "u" ? function(e) {
    return dp.resolve(null).then(e).catch(Ex);
  } : pd;
  function Ex(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function bl(e) {
    return e === "head";
  }
  function mp(e, t) {
    var i = t, r = 0;
    do {
      var u = i.nextSibling;
      if (e.removeChild(i), u && u.nodeType === 8)
        if (i = u.data, i === "/$" || i === "/&") {
          if (r === 0) {
            e.removeChild(u), Pr(t);
            return;
          }
          r--;
        } else if (i === "$" || i === "$?" || i === "$~" || i === "$!" || i === "&")
          r++;
        else if (i === "html")
          Md(
            e.ownerDocument.documentElement
          );
        else if (i === "head") {
          i = e.ownerDocument.head, Md(i);
          for (var c = i.firstChild; c; ) {
            var v = c.nextSibling, x = c.nodeName;
            c[ye] || x === "SCRIPT" || x === "STYLE" || x === "LINK" && c.rel.toLowerCase() === "stylesheet" || i.removeChild(c), c = v;
          }
        } else
          i === "body" && Md(e.ownerDocument.body);
      i = u;
    } while (i);
    Pr(t);
  }
  function gp(e, t) {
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
  function pp(e, t, i) {
    if (t = CSS.escape(t) !== t ? "r-" + btoa(t).replace(/=/g, "") : t, e.style.viewTransitionName = t, i != null && (e.style.viewTransitionClass = i), i = getComputedStyle(e), i.display === "inline") {
      if (t = e.getClientRects(), t.length === 1) var r = 1;
      else
        for (var u = r = 0; u < t.length; u++) {
          var c = t[u];
          0 < c.width && 0 < c.height && r++;
        }
      r === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + i.paddingTop, e.marginBottom = "-" + i.paddingBottom);
    }
  }
  function vp(e, t) {
    e = e.style, t = t.style;
    var i = t != null ? t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null : null;
    e.viewTransitionName = i == null || typeof i == "boolean" ? "" : ("" + i).trim(), i = t != null ? t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null : null, e.viewTransitionClass = i == null || typeof i == "boolean" ? "" : ("" + i).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (i = t.display, e.display = i == null || typeof i == "boolean" ? "" : i, i = t.margin, i != null ? e.margin = i : (i = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = i == null || typeof i == "boolean" ? "" : i, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t)));
  }
  function Sx(e, t, i) {
    return i = i.ownerDocument.defaultView, {
      rect: e,
      abs: t.position === "absolute" || t.position === "fixed",
      clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
      view: 0 <= e.bottom && 0 <= e.right && e.top <= i.innerHeight && e.left <= i.innerWidth
    };
  }
  function vd(e) {
    var t = e.getBoundingClientRect(), i = getComputedStyle(e);
    return Sx(t, i, e);
  }
  function Mx(e) {
    return e.documentElement.clientHeight;
  }
  function Tx(e) {
    this.addEventListener("load", e), this.addEventListener("error", e);
  }
  function Ax(e, t, i, r, u, c, v, x, N) {
    var W = t.nodeType === 9 ? t : t.ownerDocument;
    try {
      var se = W.startViewTransition({
        update: function() {
          var P = W.defaultView, ae = P.navigation && P.navigation.transition, Qe = W.fonts.status;
          r();
          var ft = [];
          if (Qe === "loaded" && (Mx(W), W.fonts.status === "loading" && ft.push(W.fonts.ready)), Qe = ft.length, e !== null)
            for (var jt = e.suspenseyImages, $ = 0, j = 0; j < jt.length; j++) {
              var ne = jt[j];
              if (!ne.complete) {
                var xe = ne.getBoundingClientRect();
                if (0 < xe.bottom && 0 < xe.right && xe.top < P.innerHeight && xe.left < P.innerWidth) {
                  if ($ += Fp(ne), $ > Eu) {
                    ft.length = Qe;
                    break;
                  }
                  ne = new Promise(
                    Tx.bind(ne)
                  ), ft.push(ne);
                }
              }
            }
          if (0 < ft.length)
            return P = Promise.race([
              Promise.all(ft),
              new Promise(function(st) {
                return setTimeout(st, 500);
              })
            ]).then(u, u), (ae ? Promise.allSettled([ae.finished, P]) : P).then(c, c);
          if (u(), ae)
            return ae.finished.then(
              c,
              c
            );
          c();
        },
        types: i
      });
      W.__reactViewTransition = se;
      var Ee = [];
      return se.ready.then(
        function() {
          for (var P = W.documentElement.getAnimations({
            subtree: !0
          }), ae = 0; ae < P.length; ae++) {
            var Qe = P[ae], ft = Qe.effect, jt = ft.pseudoElement;
            if (jt != null && jt.startsWith("::view-transition")) {
              Ee.push(Qe), Qe = ft.getKeyframes();
              for (var $ = jt = void 0, j = !0, ne = 0; ne < Qe.length; ne++) {
                var xe = Qe[ne], st = xe.width;
                if (jt === void 0) jt = st;
                else if (jt !== st) {
                  j = !1;
                  break;
                }
                if (st = xe.height, $ === void 0) $ = st;
                else if ($ !== st) {
                  j = !1;
                  break;
                }
                delete xe.width, delete xe.height, xe.transform === "none" && delete xe.transform;
              }
              j && jt !== void 0 && $ !== void 0 && (ft.setKeyframes(Qe), j = getComputedStyle(
                ft.target,
                ft.pseudoElement
              ), j.width !== jt || j.height !== $) && (j = Qe[0], j.width = jt, j.height = $, j = Qe[Qe.length - 1], j.width = jt, j.height = $, ft.setKeyframes(Qe));
            }
          }
          v();
        },
        function(P) {
          W.__reactViewTransition === se && (W.__reactViewTransition = null);
          try {
            if (typeof P == "object" && P !== null)
              switch (P.name) {
                case "InvalidStateError":
                  (P.message === "View transition was skipped because document visibility state is hidden." || P.message === "Skipping view transition because document visibility state has become hidden." || P.message === "Skipping view transition because viewport size changed." || P.message === "Transition was aborted because of invalid state") && (P = null);
              }
            P !== null && N(P);
          } finally {
            r(), u(), v();
          }
        }
      ), se.finished.finally(function() {
        for (var P = 0; P < Ee.length; P++)
          Ee[P].cancel();
        W.__reactViewTransition === se && (W.__reactViewTransition = null), x();
      }), se;
    } catch {
      return r(), u(), v(), null;
    }
  }
  function ar(e, t) {
    this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
  }
  ar.prototype.animate = function(e, t) {
    return t = typeof t == "number" ? { duration: t } : Q({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
  }, ar.prototype.getAnimations = function() {
    for (var e = this._scope, t = this._selector, i = e.getAnimations({ subtree: !0 }), r = [], u = 0; u < i.length; u++) {
      var c = i[u].effect;
      c !== null && c.target === e && c.pseudoElement === t && r.push(i[u]);
    }
    return r;
  }, ar.prototype.getComputedStyle = function() {
    return getComputedStyle(this._scope, this._selector);
  };
  function yp(e) {
    return {
      name: e,
      group: new ar("group", e),
      imagePair: new ar("image-pair", e),
      old: new ar("old", e),
      new: new ar("new", e)
    };
  }
  function Pa(e) {
    this._fragmentFiber = e, this._observers = this._eventListeners = null;
  }
  Pa.prototype.addEventListener = function(e, t, i) {
    var r = null, u = null;
    if (!(i != null && typeof i != "boolean" && (r = i.signal || null, r !== null && r.aborted))) {
      this._eventListeners === null && (this._eventListeners = []);
      var c = this._eventListeners;
      if (xp(c, e, t, i) === -1) {
        var v = this, x = t;
        i != null && typeof i != "boolean" && i.once === !0 && (x = function(N) {
          v.removeEventListener(
            e,
            t,
            i
          ), typeof t == "function" ? t.call(this, N) : t.handleEvent(N);
        }), r !== null && (u = v.removeEventListener.bind(
          v,
          e,
          t,
          i
        ), r.addEventListener("abort", u, { once: !0 }), u = r.removeEventListener.bind(r, "abort", u)), r = qr(i), c.push({
          type: e,
          listener: t,
          optionsOrUseCapture: i,
          attachedListener: x,
          cleanup: u
        }), p(
          this._fragmentFiber.child,
          !1,
          Rx,
          e,
          x,
          r
        );
      }
      this._eventListeners = c;
    }
  };
  function Rx(e, t, i, r) {
    return w(e).addEventListener(
      t,
      i,
      r
    ), !1;
  }
  Pa.prototype.removeEventListener = function(e, t, i) {
    var r = this._eventListeners;
    if (r !== null && (t = xp(
      r,
      e,
      t,
      i
    ), t !== -1)) {
      var u = r[t];
      i = u.attachedListener;
      var c = u.cleanup;
      u = qr(u.optionsOrUseCapture), p(
        this._fragmentFiber.child,
        !1,
        Cx,
        e,
        i,
        u
      ), r.splice(t, 1), c !== null && c();
    }
  };
  function Cx(e, t, i, r) {
    return w(e).removeEventListener(
      t,
      i,
      r
    ), !1;
  }
  function qr(e) {
    return e != null && typeof e != "boolean" && (e.once === !0 || e.signal instanceof AbortSignal) ? { capture: e.capture, passive: e.passive } : e;
  }
  function bp(e) {
    return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
  }
  function xp(e, t, i, r) {
    if (e.length === 0) return -1;
    r = bp(r);
    for (var u = 0; u < e.length; u++) {
      var c = e[u];
      if (c.type === t && c.listener === i && bp(c.optionsOrUseCapture) === r)
        return u;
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
        for (var u = 0; u < i.length; u++) {
          var c = i[u];
          r.addEventListener(
            c.type,
            c.attachedListener,
            qr(c.optionsOrUseCapture)
          );
        }
      if (t.appendChild(r), e = r.dispatchEvent(e), i)
        for (u = 0; u < i.length; u++)
          c = i[u], r.removeEventListener(
            c.type,
            c.attachedListener,
            qr(c.optionsOrUseCapture)
          );
      return t.removeChild(r), e;
    }
    return t.dispatchEvent(e);
  }, Pa.prototype.focus = function(e) {
    p(
      this._fragmentFiber.child,
      !0,
      wp,
      e,
      void 0,
      void 0
    );
  };
  function wp(e, t) {
    return e.tag === 6 ? !1 : (e = w(e), qx(e, t));
  }
  Pa.prototype.focusLast = function(e) {
    var t = [];
    p(
      this._fragmentFiber.child,
      !0,
      yd,
      t,
      void 0,
      void 0
    );
    for (var i = t.length - 1; 0 <= i && !wp(t[i], e); i--) ;
  };
  function yd(e, t) {
    return t.push(e), !1;
  }
  Pa.prototype.blur = function() {
    var e = b(
      this._fragmentFiber
    );
    e !== null && (e = w(e), e = Hs(e).activeElement, e !== null && p(
      this._fragmentFiber.child,
      !1,
      _x,
      e,
      void 0,
      void 0
    ));
  };
  function _x(e, t) {
    return e.tag === 6 ? !1 : (e = w(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
  }
  Pa.prototype.observeUsing = function(e) {
    this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), p(
      this._fragmentFiber.child,
      !1,
      zx,
      e,
      void 0,
      void 0
    );
  };
  function zx(e, t) {
    return e.tag === 6 || (e = w(e), t.observe(e)), !1;
  }
  Pa.prototype.unobserveUsing = function(e) {
    var t = this._observers;
    if (t !== null && t.has(e)) {
      t.delete(e), p(
        this._fragmentFiber.child,
        !1,
        Ox,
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
  function Ox(e, t) {
    return e.tag === 6 || (e = w(e), t.unobserve(e)), !1;
  }
  var mi = [], bd = !1;
  function Dx(e, t, i) {
    mi.push({
      fragmentInstance: e,
      observer: t,
      instance: i
    }), bd || (bd = !0, Gx(function() {
      bd = !1;
      var r = mi;
      mi = [];
      for (var u = 0; u < r.length; u++) {
        var c = r[u];
        c.observer.unobserve(c.instance);
      }
    }));
  }
  Pa.prototype.getClientRects = function() {
    var e = [];
    return p(
      this._fragmentFiber.child,
      !1,
      Nx,
      e,
      void 0,
      void 0
    ), e;
  };
  function Nx(e, t) {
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
      yd,
      i,
      void 0,
      void 0
    );
    var r = w(t);
    if (i.length === 0) {
      if (i = r, S(this._fragmentFiber)) {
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
      var u = r = i.compareDocumentPosition(e);
      return i === e ? u = Node.DOCUMENT_POSITION_CONTAINS : r & Node.DOCUMENT_POSITION_CONTAINED_BY && (i = M(t)[1], i === null ? u = Node.DOCUMENT_POSITION_PRECEDING : (e = w(i).compareDocumentPosition(
        e
      ), u = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), u |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    }
    t = w(i[0]), u = w(i[i.length - 1]);
    var c = S(this._fragmentFiber) ? t.parentElement : r;
    if (c == null)
      return Node.DOCUMENT_POSITION_DISCONNECTED;
    r = c.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, c = c.compareDocumentPosition(u) & Node.DOCUMENT_POSITION_CONTAINED_BY;
    var v = t.compareDocumentPosition(e), x = u.compareDocumentPosition(e), N = v & Node.DOCUMENT_POSITION_CONTAINED_BY || x & Node.DOCUMENT_POSITION_CONTAINED_BY;
    return x = r && c && v & Node.DOCUMENT_POSITION_FOLLOWING && x & Node.DOCUMENT_POSITION_PRECEDING, t = r && t === e || c && u === e || N || x ? Node.DOCUMENT_POSITION_CONTAINED_BY : !r && t === e || !c && u === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : v, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || Bx(
      t,
      this._fragmentFiber,
      i[0],
      i[i.length - 1],
      e
    ) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
  };
  function Bx(e, t, i, r, u) {
    var c = Oe(u);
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
        return c = u.ownerDocument, u === c || u === c.documentElement || u === c.body;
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
    return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!c) && !(t = c === i) && (t = Y(
      i,
      c,
      B
    ), t === null ? t = !1 : (p(
      t,
      !0,
      O,
      c,
      i
    ), c = R, R = null, t = c !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!c) && !(t = c === r) && (t = Y(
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
  function Ep(e, t) {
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
      yd,
      t,
      void 0,
      void 0
    );
    var i = e !== !1;
    if (t.length === 0) {
      var r = M(
        this._fragmentFiber
      );
      if (r = i ? r[1] || r[0] || b(this._fragmentFiber) : r[0] || r[1], r === null) return;
      if (r.tag === 6) {
        e = w(r), Ep(e, i);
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
      var u = t[r];
      u.tag === 6 ? (u = w(u), Ep(u, i)) : w(u).scrollIntoView(e), r += i ? -1 : 1;
    }
  };
  function kx(e, t) {
    return e = w(e), Sp(e, t), !1;
  }
  function Sp(e, t) {
    e.reactFragments == null && (e.reactFragments = /* @__PURE__ */ new Set()), e.reactFragments.add(t);
  }
  function Mp(e, t) {
    var i = t._eventListeners;
    if (i !== null)
      for (var r = 0; r < i.length; r++) {
        var u = i[r];
        e.addEventListener(
          u.type,
          u.attachedListener,
          qr(u.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (i = t._observers, i !== null && i.forEach(function(c) {
      for (var v = 0, x = 0; x < mi.length; x++) {
        var N = mi[x];
        (N.fragmentInstance !== t || N.observer !== c || N.instance !== e) && (mi[v++] = N);
      }
      mi.length = v, c.observe(e);
    }), Sp(e, t));
  }
  function Lx(e, t) {
    var i = t._eventListeners;
    if (i !== null)
      for (var r = 0; r < i.length; r++) {
        var u = i[r];
        e.removeEventListener(
          u.type,
          u.attachedListener,
          qr(u.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (i = t._observers, i !== null && i.forEach(function(c) {
      typeof c.rootMargin == "string" ? Dx(
        t,
        c,
        e
      ) : c.unobserve(e);
    }), e.reactFragments != null && e.reactFragments.delete(t));
  }
  function xd(e) {
    var t = e.firstChild;
    for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
      var i = t;
      switch (t = t.nextSibling, i.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          xd(i), Ce(i);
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
  function Ux(e, t, i, r) {
    for (; e.nodeType === 1; ) {
      var u = i;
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
              if (c !== u.rel || e.getAttribute("href") !== (u.href == null || u.href === "" ? null : u.href) || e.getAttribute("crossorigin") !== (u.crossOrigin == null ? null : u.crossOrigin) || e.getAttribute("title") !== (u.title == null ? null : u.title))
                break;
              return e;
            case "style":
              if (e.hasAttribute("data-precedence")) break;
              return e;
            case "script":
              if (c = e.getAttribute("src"), (c !== (u.src == null ? null : u.src) || e.getAttribute("type") !== (u.type == null ? null : u.type) || e.getAttribute("crossorigin") !== (u.crossOrigin == null ? null : u.crossOrigin)) && c && e.hasAttribute("async") && !e.hasAttribute("itemprop"))
                break;
              return e;
            default:
              return e;
          }
      } else if (t === "input" && e.type === "hidden") {
        var c = u.name == null ? null : "" + u.name;
        if (u.type === "hidden" && e.getAttribute("name") === c)
          return e;
      } else return e;
      if (e = ti(e.nextSibling), e === null) break;
    }
    return null;
  }
  function Fx(e, t, i) {
    if (t === "") return null;
    for (; e.nodeType !== 3; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !i || (e = ti(e.nextSibling), e === null)) return null;
    return e;
  }
  function Tp(e, t) {
    for (; e.nodeType !== 8; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = ti(e.nextSibling), e === null)) return null;
    return e;
  }
  function wd(e) {
    return e.data === "$?" || e.data === "$~";
  }
  function Ed(e) {
    return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
  }
  function Hx(e, t) {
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
  var Sd = null;
  function Ap(e) {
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
  function Rp(e) {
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
  function qx(e, t) {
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
  function Gx(e) {
    hp(function() {
      hp(function(t) {
        return e(t);
      });
    });
  }
  function Cp(e, t, i) {
    switch (t = Hs(i), e) {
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
  function _p(e, t, i) {
    for (var r in i) {
      var u = i[r];
      i.hasOwnProperty(r) && u != null && zn(e, t, r, null, px, u);
    }
    i.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === Yn && (e.onclick = null), Ce(e);
  }
  function Md(e) {
    for (var t = e.attributes; t.length; )
      e.removeAttributeNode(t[0]);
    Ce(e);
  }
  var ni = /* @__PURE__ */ new Map(), zp = /* @__PURE__ */ new Set();
  function qs(e) {
    if (typeof e.getRootNode == "function") {
      var t = e.getRootNode();
      if (t.nodeType === 9 || t.nodeType === 11) return t;
    }
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  var Ki = _e.d;
  _e.d = {
    f: jx,
    r: Xx,
    D: Yx,
    C: Vx,
    L: Px,
    m: Ix,
    X: Qx,
    S: Zx,
    M: Kx
  };
  function jx() {
    var e = Ki.f(), t = hu();
    return e || t;
  }
  function Xx(e) {
    var t = Te(e);
    t !== null && t.tag === 5 && t.type === "form" ? Dm(t) : Ki.r(e);
  }
  var Gr = typeof document > "u" ? null : document;
  function Op(e, t, i) {
    var r = Gr;
    if (r && typeof t == "string" && t) {
      var u = Xt(t);
      u = 'link[rel="' + e + '"][href="' + u + '"]', typeof i == "string" && (u += '[crossorigin="' + i + '"]'), zp.has(u) || (zp.add(u), e = { rel: e, crossOrigin: i, href: t }, r.querySelector(u) === null && (t = r.createElement("link"), wa(t, "link", e), tt(t), r.head.appendChild(t)));
    }
  }
  function Yx(e) {
    Ki.D(e), Op("dns-prefetch", e, null);
  }
  function Vx(e, t) {
    Ki.C(e, t), Op("preconnect", e, t);
  }
  function Px(e, t, i) {
    Ki.L(e, t, i);
    var r = Gr;
    if (r && e && t) {
      var u = 'link[rel="preload"][as="' + Xt(t) + '"]';
      t === "image" && i && i.imageSrcSet ? (u += '[imagesrcset="' + Xt(
        i.imageSrcSet
      ) + '"]', typeof i.imageSizes == "string" && (u += '[imagesizes="' + Xt(
        i.imageSizes
      ) + '"]')) : u += '[href="' + Xt(e) + '"]';
      var c = u;
      switch (t) {
        case "style":
          c = jr(e);
          break;
        case "script":
          c = Xr(e);
      }
      if (!(ni.has(c) || (e = Q(
        {
          rel: "preload",
          href: t === "image" && i && i.imageSrcSet ? void 0 : e,
          as: t
        },
        i
      ), ni.set(c, e), r.querySelector(u) !== null || t === "style" && r.querySelector(Gs(c)) || t === "script" && r.querySelector(js(c))))) {
        var v = r.createElement("link");
        wa(v, "link", e), t === "style" && (v[Ae] = !0, v.onload = v.onerror = function() {
          Ht(v);
        }), tt(v), r.head.appendChild(v);
      }
    }
  }
  function Ix(e, t) {
    Ki.m(e, t);
    var i = Gr;
    if (i && e) {
      var r = t && typeof t.as == "string" ? t.as : "script", u = 'link[rel="modulepreload"][as="' + Xt(r) + '"][href="' + Xt(e) + '"]', c = u;
      switch (r) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          c = Xr(e);
      }
      if (!ni.has(c) && (e = Q({ rel: "modulepreload", href: e }, t), ni.set(c, e), i.querySelector(u) === null)) {
        switch (r) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (i.querySelector(js(c)))
              return;
        }
        r = i.createElement("link"), wa(r, "link", e), tt(r), i.head.appendChild(r);
      }
    }
  }
  function Zx(e, t, i) {
    Ki.S(e, t, i);
    var r = Gr;
    if (r && e) {
      var u = Ve(r).hoistableStyles, c = jr(e);
      t = t || "default";
      var v = u.get(c);
      if (!v) {
        var x = { loading: 0, preload: null };
        if (v = r.querySelector(
          Gs(c)
        ))
          x.loading = 5;
        else {
          e = Q(
            { rel: "stylesheet", href: e, "data-precedence": t },
            i
          ), (i = ni.get(c)) && Td(e, i);
          var N = v = r.createElement("link");
          tt(N), wa(N, "link", e), N._p = new Promise(function(W, se) {
            N.onload = W, N.onerror = se;
          }), N.addEventListener("load", function() {
            x.loading |= 1;
          }), N.addEventListener("error", function() {
            x.loading |= 2;
          }), x.loading |= 4, xu(v, t, r);
        }
        v = {
          type: "stylesheet",
          instance: v,
          count: 1,
          state: x
        }, u.set(c, v);
      }
    }
  }
  function Qx(e, t) {
    Ki.X(e, t);
    var i = Gr;
    if (i && e) {
      var r = Ve(i).hoistableScripts, u = Xr(e), c = r.get(u);
      c || (c = i.querySelector(js(u)), c || (e = Q({ src: e, async: !0 }, t), (t = ni.get(u)) && Ad(e, t), c = i.createElement("script"), tt(c), wa(c, "link", e), i.head.appendChild(c)), c = {
        type: "script",
        instance: c,
        count: 1,
        state: null
      }, r.set(u, c));
    }
  }
  function Kx(e, t) {
    Ki.M(e, t);
    var i = Gr;
    if (i && e) {
      var r = Ve(i).hoistableScripts, u = Xr(e), c = r.get(u);
      c || (c = i.querySelector(js(u)), c || (e = Q({ src: e, async: !0, type: "module" }, t), (t = ni.get(u)) && Ad(e, t), c = i.createElement("script"), tt(c), wa(c, "link", e), i.head.appendChild(c)), c = {
        type: "script",
        instance: c,
        count: 1,
        state: null
      }, r.set(u, c));
    }
  }
  function Dp(e, t, i, r) {
    var u = (u = fe.current) ? qs(u) : null;
    if (!u) throw Error(s(446));
    switch (e) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof i.precedence == "string" && typeof i.href == "string" ? (i = jr(i.href), t = Ve(
          u
        ).hoistableStyles, r = t.get(i), r || (r = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, t.set(i, r)), r) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (i.rel === "stylesheet" && typeof i.href == "string" && typeof i.precedence == "string") {
          e = jr(i.href);
          var c = Ve(
            u
          ).hoistableStyles, v = c.get(e);
          if (v || (u = u.ownerDocument || u, v = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, c.set(e, v), (c = u.querySelector(
            Gs(e)
          )) ? c._p || (v.instance = c, v.state.loading = 5) : (c = ni.get(e), c || (c = {
            rel: "preload",
            as: "style",
            href: i.href,
            crossOrigin: i.crossOrigin,
            integrity: i.integrity,
            media: i.media,
            hrefLang: i.hrefLang,
            referrerPolicy: i.referrerPolicy
          }, ni.set(e, c)), $x(
            u,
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
        return t = i.async, i = i.src, typeof i == "string" && t && typeof t != "function" && typeof t != "symbol" ? (i = Xr(i), t = Ve(
          u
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
  function jr(e) {
    return 'href="' + Xt(e) + '"';
  }
  function Gs(e) {
    return 'link[rel="stylesheet"][' + e + "]";
  }
  function Np(e) {
    return Q({}, e, {
      "data-precedence": e.precedence,
      precedence: null
    });
  }
  function $x(e, t, i, r) {
    if (t = e.querySelector(
      'link[rel="preload"][as="style"][' + t + "]"
    )) {
      if (t[Ae] !== !0) {
        r.loading = 1;
        return;
      }
    } else
      t = e.createElement("link"), t[Ae] = !0, t.onload = t.onerror = Ht.bind(null, t), wa(t, "link", i), tt(t), e.head.appendChild(t);
    r.preload = t, t.addEventListener("load", function() {
      return r.loading |= 1;
    }), t.addEventListener("error", function() {
      return r.loading |= 2;
    });
  }
  function Xr(e) {
    return '[src="' + Xt(e) + '"]';
  }
  function js(e) {
    return "script[async]" + e;
  }
  function Bp(e, t, i) {
    if (t.count++, t.instance === null)
      switch (t.type) {
        case "style":
          var r = e.querySelector(
            'style[data-href~="' + Xt(i.href) + '"]'
          );
          if (r)
            return t.instance = r, tt(r), r;
          var u = Q({}, i, {
            "data-href": i.href,
            "data-precedence": i.precedence,
            href: null,
            precedence: null
          });
          return r = (e.ownerDocument || e).createElement(
            "style"
          ), tt(r), wa(r, "style", u), xu(r, i.precedence, e), t.instance = r;
        case "stylesheet":
          u = jr(i.href);
          var c = e.querySelector(
            Gs(u)
          );
          if (c)
            return t.state.loading |= 4, t.instance = c, tt(c), c;
          r = Np(i), (u = ni.get(u)) && Td(r, u), c = (e.ownerDocument || e).createElement("link"), tt(c);
          var v = c;
          return v._p = new Promise(function(x, N) {
            v.onload = x, v.onerror = N;
          }), wa(c, "link", r), t.state.loading |= 4, xu(c, i.precedence, e), t.instance = c;
        case "script":
          return c = Xr(i.src), (u = e.querySelector(
            js(c)
          )) ? (t.instance = u, tt(u), u) : (r = i, (u = ni.get(c)) && (r = Q({}, i), Ad(r, u)), e = e.ownerDocument || e, u = e.createElement("script"), tt(u), wa(u, "link", r), e.head.appendChild(u), t.instance = u);
        case "void":
          return null;
        default:
          throw Error(s(443, t.type));
      }
    else
      t.type === "stylesheet" && (t.state.loading & 4) === 0 && (r = t.instance, t.state.loading |= 4, xu(r, i.precedence, e));
    return t.instance;
  }
  function xu(e, t, i) {
    for (var r = i.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), u = r.length ? r[r.length - 1] : null, c = u, v = 0; v < r.length; v++) {
      var x = r[v];
      if (x.dataset.precedence === t) c = x;
      else if (c !== u) break;
    }
    c ? c.parentNode.insertBefore(e, c.nextSibling) : (t = i.nodeType === 9 ? i.head : i, t.insertBefore(e, t.firstChild));
  }
  function Td(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.title == null && (e.title = t.title);
  }
  function Ad(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.integrity == null && (e.integrity = t.integrity);
  }
  var wu = null;
  function kp(e, t, i) {
    if (wu === null) {
      var r = /* @__PURE__ */ new Map(), u = wu = /* @__PURE__ */ new Map();
      u.set(i, r);
    } else
      u = wu, r = u.get(i), r || (r = /* @__PURE__ */ new Map(), u.set(i, r));
    if (r.has(e)) return r;
    for (r.set(e, null), i = i.getElementsByTagName(e), u = 0; u < i.length; u++) {
      var c = i[u];
      if (!(c[ye] || c[E] || e === "link" && c.getAttribute("rel") === "stylesheet") && c.namespaceURI !== "http://www.w3.org/2000/svg") {
        var v = c.getAttribute(t) || "";
        v = e + v;
        var x = r.get(v);
        x ? x.push(c) : r.set(v, [c]);
      }
    }
    return r;
  }
  function Rd(e, t, i) {
    e = e.ownerDocument || e, e.head.insertBefore(
      i,
      t === "title" ? e.querySelector("head > title") : null
    );
  }
  function Wx(e, t, i) {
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
  function Lp(e, t) {
    return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
  }
  function Up(e) {
    return !(e.type === "stylesheet" && (e.state.loading & 3) === 0);
  }
  function Fp(e) {
    return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
  }
  function Hp(e, t) {
    typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += Fp(t), e.suspenseyImages.push(t)), e = tw.bind(e), t.decode().then(e, e));
  }
  function Jx(e, t, i, r) {
    if (i.type === "stylesheet" && (typeof r.media != "string" || matchMedia(r.media).matches !== !1) && (i.state.loading & 4) === 0) {
      if (i.instance === null) {
        var u = jr(r.href), c = t.querySelector(
          Gs(u)
        );
        if (c) {
          t = c._p, t !== null && typeof t == "object" && typeof t.then == "function" && (e.count++, e = Xs.bind(e), t.then(e, e)), i.state.loading |= 4, i.instance = c, tt(c);
          return;
        }
        c = t.ownerDocument || t, r = Np(r), (u = ni.get(u)) && Td(r, u), c = c.createElement("link"), tt(c);
        var v = c;
        v._p = new Promise(function(x, N) {
          v.onload = x, v.onerror = N;
        }), wa(c, "link", r), i.instance = c;
      }
      e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(i, t), (t = i.state.preload) && (i.state.loading & 3) === 0 && (e.count++, i = Xs.bind(e), t.addEventListener("load", i), t.addEventListener("error", i));
    }
  }
  var Eu = 0;
  function ew(e, t) {
    return e.stylesheets && e.count === 0 && Mu(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(i) {
      var r = setTimeout(function() {
        if (e.stylesheets && Mu(e, e.stylesheets), e.unsuspend) {
          var c = e.unsuspend;
          e.unsuspend = null, c();
        }
      }, 6e4 + t);
      0 < e.imgBytes && Eu === 0 && (Eu = 62500 * yx());
      var u = setTimeout(
        function() {
          if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && Mu(e, e.stylesheets), e.unsuspend)) {
            var c = e.unsuspend;
            e.unsuspend = null, c();
          }
        },
        (e.imgBytes > Eu ? 50 : 800) + t
      );
      return e.unsuspend = i, function() {
        e.unsuspend = null, clearTimeout(r), clearTimeout(u);
      };
    } : null;
  }
  function qp(e) {
    if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
      if (e.stylesheets) Mu(e, e.stylesheets);
      else if (e.unsuspend) {
        var t = e.unsuspend;
        e.unsuspend = null, t();
      }
    }
  }
  function Xs() {
    this.count--, qp(this);
  }
  function tw() {
    this.imgCount--, qp(this);
  }
  var Su = null;
  function Mu(e, t) {
    e.stylesheets = null, e.unsuspend !== null && (e.count++, Su = /* @__PURE__ */ new Map(), t.forEach(nw, e), Su = null, Xs.call(e));
  }
  function nw(e, t) {
    if (!(t.state.loading & 4)) {
      var i = Su.get(e);
      if (i) var r = i.get(null);
      else {
        i = /* @__PURE__ */ new Map(), Su.set(e, i);
        for (var u = e.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), c = 0; c < u.length; c++) {
          var v = u[c];
          (v.nodeName === "LINK" || v.getAttribute("media") !== "not all") && (i.set(v.dataset.precedence, v), r = v);
        }
        r && i.set(null, r);
      }
      u = t.instance, v = u.getAttribute("data-precedence"), c = i.get(v) || r, c === r && i.set(null, u), i.set(v, u), this.count++, r = Xs.bind(this), u.addEventListener("load", r), u.addEventListener("error", r), c ? c.parentNode.insertBefore(u, c.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(u, e.firstChild)), t.state.loading |= 4;
    }
  }
  var Yr = {
    $$typeof: te,
    Provider: null,
    Consumer: null,
    _currentValue: We,
    _currentValue2: We,
    _threadCount: 0
  };
  function aw(e, t, i, r, u, c, v, x, N) {
    this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = He(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = He(0), this.hiddenUpdates = He(null), this.identifierPrefix = r, this.onUncaughtError = u, this.onCaughtError = c, this.onRecoverableError = v, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = N, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function Gp(e, t, i, r, u, c, v, x, N, W, se, Ee) {
    return e = new aw(
      e,
      t,
      i,
      v,
      N,
      W,
      se,
      Ee,
      x
    ), t = 1, c === !0 && (t |= 24), c = Na(3, null, null, t), e.current = c, c.stateNode = e, t = Gc(), t.refCount++, e.pooledCache = t, t.refCount++, c.memoizedState = {
      element: r,
      isDehydrated: i,
      cache: t
    }, Vc(c), e;
  }
  function jp(e) {
    return e ? (e = pr, e) : pr;
  }
  function Xp(e, t, i, r, u, c) {
    u = jp(u), r.context === null ? r.context = u : r.pendingContext = u, r = sl(t), r.payload = { element: i }, c = c === void 0 ? null : c, c !== null && (r.callback = c), i = ol(e, r, t), i !== null && (Ua(i, e, t), xs(i, e, t));
  }
  function Yp(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var i = e.retryLane;
      e.retryLane = i !== 0 && i < t ? i : t;
    }
  }
  function Cd(e, t) {
    Yp(e, t), (e = e.alternate) && Yp(e, t);
  }
  function Vp(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = ql(e, 67108864);
      t !== null && Ua(t, e, 67108864), Cd(e, 67108864);
    }
  }
  function Pp(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = Va();
      t = En(t);
      var i = ql(e, t);
      i !== null && Ua(i, e, t), Cd(e, t);
    }
  }
  var Vr = !0;
  function iw(e, t, i, r) {
    var u = me.T;
    me.T = null;
    var c = _e.p;
    try {
      _e.p = 2, _d(e, t, i, r);
    } finally {
      _e.p = c, me.T = u;
    }
  }
  function lw(e, t, i, r) {
    var u = me.T;
    me.T = null;
    var c = _e.p;
    try {
      _e.p = 8, _d(e, t, i, r);
    } finally {
      _e.p = c, me.T = u;
    }
  }
  function _d(e, t, i, r) {
    if (Vr) {
      var u = zd(r);
      if (u === null)
        cd(
          e,
          t,
          r,
          Tu,
          i
        ), Zp(e, r);
      else if (sw(
        u,
        e,
        t,
        i,
        r
      ))
        r.stopPropagation();
      else if (Zp(e, r), t & 4 && -1 < rw.indexOf(e)) {
        for (; u !== null; ) {
          var c = Te(u);
          if (c !== null)
            switch (c.tag) {
              case 3:
                if (c = c.stateNode, c.current.memoizedState.isDehydrated) {
                  var v = de(c.pendingLanes);
                  if (v !== 0) {
                    var x = c;
                    for (x.pendingLanes |= 2, x.entangledLanes |= 2; v; ) {
                      var N = 1 << 31 - Ge(v);
                      x.entanglements[1] |= N, v &= ~N;
                    }
                    Oi(c), (wn & 6) === 0 && (cu = Xe() + 500, Ls(0));
                  }
                }
                break;
              case 31:
              case 13:
                x = ql(c, 2), x !== null && Ua(x, c, 2), hu(), Cd(c, 2);
            }
          if (c = zd(r), c === null && cd(
            e,
            t,
            r,
            Tu,
            i
          ), c === u) break;
          u = c;
        }
        u !== null && r.stopPropagation();
      } else
        cd(
          e,
          t,
          r,
          null,
          i
        );
    }
  }
  function zd(e) {
    return e = Fi(e), Od(e);
  }
  var Tu = null;
  function Od(e) {
    if (Tu = null, e = Oe(e), e !== null) {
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
    return Tu = e, null;
  }
  function Ip(e) {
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
        switch (Je()) {
          case Tt:
            return 2;
          case Lt:
            return 8;
          case ct:
          case et:
            return 32;
          case ue:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var Dd = !1, xl = null, wl = null, El = null, Ys = /* @__PURE__ */ new Map(), Vs = /* @__PURE__ */ new Map(), Sl = [], rw = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function Zp(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        xl = null;
        break;
      case "dragenter":
      case "dragleave":
        wl = null;
        break;
      case "mouseover":
      case "mouseout":
        El = null;
        break;
      case "pointerover":
      case "pointerout":
        Ys.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        Vs.delete(t.pointerId);
    }
  }
  function Ps(e, t, i, r, u, c) {
    return e === null || e.nativeEvent !== c ? (e = {
      blockedOn: t,
      domEventName: i,
      eventSystemFlags: r,
      nativeEvent: c,
      targetContainers: [u]
    }, t !== null && (t = Te(t), t !== null && Vp(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, u !== null && t.indexOf(u) === -1 && t.push(u), e);
  }
  function sw(e, t, i, r, u) {
    switch (t) {
      case "focusin":
        return xl = Ps(
          xl,
          e,
          t,
          i,
          r,
          u
        ), !0;
      case "dragenter":
        return wl = Ps(
          wl,
          e,
          t,
          i,
          r,
          u
        ), !0;
      case "mouseover":
        return El = Ps(
          El,
          e,
          t,
          i,
          r,
          u
        ), !0;
      case "pointerover":
        var c = u.pointerId;
        return Ys.set(
          c,
          Ps(
            Ys.get(c) || null,
            e,
            t,
            i,
            r,
            u
          )
        ), !0;
      case "gotpointercapture":
        return c = u.pointerId, Vs.set(
          c,
          Ps(
            Vs.get(c) || null,
            e,
            t,
            i,
            r,
            u
          )
        ), !0;
    }
    return !1;
  }
  function Qp(e) {
    var t = Oe(e.target);
    if (t !== null) {
      var i = f(t);
      if (i !== null) {
        if (t = i.tag, t === 13) {
          if (t = d(i), t !== null) {
            e.blockedOn = t, jn(e.priority, function() {
              Pp(i);
            });
            return;
          }
        } else if (t === 31) {
          if (t = h(i), t !== null) {
            e.blockedOn = t, jn(e.priority, function() {
              Pp(i);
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
  function Au(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length; ) {
      var i = zd(e.nativeEvent);
      if (i === null) {
        i = e.nativeEvent;
        var r = new i.constructor(
          i.type,
          i
        );
        Ui = r, i.target.dispatchEvent(r), Ui = null;
      } else
        return t = Te(i), t !== null && Vp(t), e.blockedOn = i, !1;
      t.shift();
    }
    return !0;
  }
  function Kp(e, t, i) {
    Au(e) && i.delete(t);
  }
  function ow() {
    Dd = !1, xl !== null && Au(xl) && (xl = null), wl !== null && Au(wl) && (wl = null), El !== null && Au(El) && (El = null), Ys.forEach(Kp), Vs.forEach(Kp);
  }
  function Ru(e, t) {
    e.blockedOn === t && (e.blockedOn = null, Dd || (Dd = !0, a.unstable_scheduleCallback(
      a.unstable_NormalPriority,
      ow
    )));
  }
  var Cu = null;
  function $p(e) {
    Cu !== e && (Cu = e, a.unstable_scheduleCallback(
      a.unstable_NormalPriority,
      function() {
        Cu === e && (Cu = null);
        for (var t = 0; t < e.length; t += 3) {
          var i = e[t], r = e[t + 1], u = e[t + 2];
          if (typeof r != "function") {
            if (Od(r || i) === null)
              continue;
            break;
          }
          var c = Te(i);
          c !== null && (e.splice(t, 3), t -= 3, hf(
            c,
            {
              pending: !0,
              data: u,
              method: i.method,
              action: r
            },
            r,
            u
          ));
        }
      }
    ));
  }
  function Pr(e) {
    function t(N) {
      return Ru(N, e);
    }
    xl !== null && Ru(xl, e), wl !== null && Ru(wl, e), El !== null && Ru(El, e), Ys.forEach(t), Vs.forEach(t);
    for (var i = 0; i < Sl.length; i++) {
      var r = Sl[i];
      r.blockedOn === e && (r.blockedOn = null);
    }
    for (; 0 < Sl.length && (i = Sl[0], i.blockedOn === null); )
      Qp(i), i.blockedOn === null && Sl.shift();
    if (i = (e.ownerDocument || e).$$reactFormReplay, i != null)
      for (r = 0; r < i.length; r += 3) {
        var u = i[r], c = i[r + 1], v = u[A] || null;
        if (typeof c == "function")
          v || $p(i);
        else if (v) {
          var x = null;
          if (c && c.hasAttribute("formAction")) {
            if (u = c, v = c[A] || null)
              x = v.formAction;
            else if (Od(u) !== null) continue;
          } else x = v.action;
          typeof x == "function" ? i[r + 1] = x : (i.splice(r, 3), r -= 3), $p(i);
        }
      }
  }
  function Wp() {
    function e(c) {
      c.canIntercept && c.info === "react-transition" && c.intercept({
        handler: function() {
          return new Promise(function(v) {
            return u = v;
          });
        },
        focusReset: "manual",
        scroll: "manual"
      });
    }
    function t() {
      u !== null && (u(), u = null), r || setTimeout(i, 20);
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
      var r = !1, u = null;
      return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(i, 100), function() {
        r = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), u !== null && (u(), u = null);
      };
    }
  }
  function Nd(e) {
    this._internalRoot = e;
  }
  _u.prototype.render = Nd.prototype.render = function(e) {
    var t = this._internalRoot;
    if (t === null) throw Error(s(409));
    var i = t.current, r = Va();
    Xp(i, r, e, t, null, null);
  }, _u.prototype.unmount = Nd.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      Xp(e.current, 2, null, e, null, null), hu(), t[L] = null;
    }
  };
  function _u(e) {
    this._internalRoot = e;
  }
  _u.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = Un();
      e = { blockedOn: null, target: e, priority: t };
      for (var i = 0; i < Sl.length && t !== 0 && t < Sl[i].priority; i++) ;
      Sl.splice(i, 0, e), i === 0 && Qp(e);
    }
  };
  var Jp = n.version;
  if (Jp !== "19.3.1")
    throw Error(
      s(
        527,
        Jp,
        "19.3.1"
      )
    );
  _e.findDOMNode = function(e) {
    var t = e._reactInternals;
    if (t === void 0)
      throw typeof e.render == "function" ? Error(s(188)) : (e = Object.keys(e).join(","), Error(s(268, e)));
    return e = g(t), e = e !== null ? y(e) : null, e = e === null ? null : e.stateNode, e;
  };
  var uw = {
    bundleType: 0,
    version: "19.3.1",
    rendererPackageName: "react-dom",
    currentDispatcherRef: me,
    reconcilerVersion: "19.3.1"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var zu = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!zu.isDisabled && zu.supportsFiber)
      try {
        Et = zu.inject(
          uw
        ), At = zu;
      } catch {
      }
  }
  return Zs.createRoot = function(e, t) {
    if (!o(e)) throw Error(s(299));
    var i = !1, r = "", u = jm, c = Xm, v = Ym;
    return t != null && (t.unstable_strictMode === !0 && (i = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onUncaughtError !== void 0 && (u = t.onUncaughtError), t.onCaughtError !== void 0 && (c = t.onCaughtError), t.onRecoverableError !== void 0 && (v = t.onRecoverableError)), t = Gp(
      e,
      1,
      !1,
      null,
      null,
      i,
      r,
      null,
      u,
      c,
      v,
      Wp
    ), e[L] = t.current, ud(e), new Nd(t);
  }, Zs.hydrateRoot = function(e, t, i) {
    if (!o(e)) throw Error(s(299));
    var r = !1, u = "", c = jm, v = Xm, x = Ym, N = null;
    return i != null && (i.unstable_strictMode === !0 && (r = !0), i.identifierPrefix !== void 0 && (u = i.identifierPrefix), i.onUncaughtError !== void 0 && (c = i.onUncaughtError), i.onCaughtError !== void 0 && (v = i.onCaughtError), i.onRecoverableError !== void 0 && (x = i.onRecoverableError), i.formState !== void 0 && (N = i.formState)), t = Gp(
      e,
      1,
      !0,
      t,
      i ?? null,
      r,
      u,
      N,
      c,
      v,
      x,
      Wp
    ), t.context = jp(null), i = t.current, r = Va(), r = En(r), u = sl(r), u.callback = null, ol(i, u, r), i = r, t.current.lanes = i, Ne(t, i), Oi(t), e[L] = t.current, ud(e), new _u(t);
  }, Zs.version = "19.3.1", Zs;
}
var u1;
function xw() {
  if (u1) return Ud.exports;
  u1 = 1;
  function a() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (n) {
        console.error(n);
      }
  }
  return a(), Ud.exports = bw(), Ud.exports;
}
var yi = xw();
const io = (a) => !!a && a !== "transparent" && !/rgba\(.*,\s*0\)$/.test(a) && !/\/\s*0\)$/.test(a);
function Cl(a, n) {
  const l = [];
  let s = 0, o = 0;
  for (let f = 0; f < a.length; f++) {
    const d = a[f];
    d === "(" ? s++ : d === ")" ? s-- : d === n && s === 0 && (l.push(a.slice(o, f)), o = f + 1);
  }
  return l.push(a.slice(o)), l.map((f) => f.trim()).filter(Boolean);
}
const so = (a, n) => a.endsWith("%") ? n * parseFloat(a) / 100 : parseFloat(a) || 0;
function Ir(a, n) {
  if (!a) return n / 2;
  const l = /^calc\(([-\d.]+)% ([+-]) ([\d.]+)px\)$/.exec(a);
  return l ? n * Number(l[1]) / 100 + (l[2] === "-" ? -1 : 1) * Number(l[3]) : /^-?[\d.]/.test(a) ? so(a, n) : a === "left" || a === "top" ? 0 : a === "right" || a === "bottom" ? n : n / 2;
}
function Bh(a, n, l) {
  let [s, o, f, d] = Cl(a, " ");
  return d ? [s === "right" ? n - Ir(o, n) : Ir(o, n), f === "bottom" ? l - Ir(d, l) : Ir(d, l)] : ((s === "top" || s === "bottom" || o === "left" || o === "right") && ([s, o] = [o, s]), [Ir(s, n), Ir(o, l)]);
}
const c1 = /* @__PURE__ */ new WeakMap();
function as(a, n = "") {
  const l = c1.get(a);
  if (l && l.key === n) return l.ok;
  let s = !1;
  try {
    const o = document.createElement("canvas");
    o.width = o.height = 1;
    const f = o.getContext("2d", { willReadFrequently: !0 });
    f && (f.drawImage(a, 0, 0, 1, 1), f.getImageData(0, 0, 1, 1), s = !0);
  } catch {
  }
  return c1.set(a, { key: n, ok: s }), s;
}
const qd = /* @__PURE__ */ new WeakMap();
function kh(a, n) {
  if (a.complete) return a.naturalWidth > 0;
  if (!n) return !1;
  let l = qd.get(a);
  if (!l) {
    const s = l = /* @__PURE__ */ new Set();
    qd.set(a, s), a.addEventListener(
      "load",
      () => {
        qd.delete(a), s.forEach((o) => o());
      },
      { once: !0 }
    );
  }
  return l.add(n), !1;
}
const ww = (a) => {
  try {
    const n = new URL(a, location.href);
    return n.protocol === "data:" || n.protocol === "blob:" || n.origin === location.origin;
  } catch {
    return !1;
  }
}, Ou = /* @__PURE__ */ new Map();
function Jv(a) {
  let n = Ou.get(a);
  return n || (Ou.size > 200 && Ou.clear(), n = new Image(), ww(a) || (n.crossOrigin = "anonymous"), n.decoding = "async", n.src = a, Ou.set(a, n)), n;
}
function f1(a, n, l, s, o, f, d) {
  const h = d.objectFit;
  let m = o.w, g = o.h;
  if (h !== "fill") {
    const S = Math.min(o.w / l, o.h / s), M = h === "cover" ? Math.max(o.w / l, o.h / s) : h === "none" ? 1 : h === "scale-down" ? Math.min(1, S) : S;
    m = l * M, g = s * M;
  }
  const [y, p] = Bh(d.objectPosition, o.w - m, o.h - g), b = f > 0 || m > o.w + 0.5 || g > o.h + 0.5;
  b && (a.save(), a.beginPath(), a.roundRect(o.x, o.y, o.w, o.h, f), a.clip()), a.drawImage(n, o.x + y, o.y + p, m, g), b && a.restore();
}
const d1 = /* @__PURE__ */ new WeakMap();
let h1 = !1;
function Ew(a, n, l, s, o, f) {
  if (h1) return;
  const d = `${l}|${f}|${Math.round(s.w)}x${Math.round(s.h)}`;
  let h = d1.get(n);
  if (!h || h.key !== d) {
    const m = n.cloneNode(!0), g = [n, ...n.querySelectorAll("*")], y = [m, ...m.querySelectorAll("*")];
    g.forEach((b, S) => {
      const M = getComputedStyle(b), T = y[S];
      T.removeAttribute("class"), T.style.fill = M.fill, T.style.stroke = M.stroke, T.style.animation = "none";
    }), m.setAttribute("xmlns", "http://www.w3.org/2000/svg"), m.setAttribute("width", String(s.w)), m.setAttribute("height", String(s.h)), m.style.color = l;
    const p = new Image();
    p.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(m))}`, h = { key: d, image: p }, d1.set(n, h);
  }
  kh(h.image, o) && (as(h.image) ? a.drawImage(h.image, s.x, s.y, s.w, s.h) : h1 = !0);
}
function m1(a, n) {
  const l = [];
  for (const s of a) {
    const o = Cl(s, " "), f = [];
    for (; o.length && /^-?[\d.]+(%|px)$/.test(o[o.length - 1]); ) f.unshift(o.pop());
    if (!o.length) continue;
    const d = o.join(" ").replace(/currentcolor/gi, n);
    f.length || l.push({ color: d, at: null, px: !1 });
    for (const h of f) l.push({ color: d, at: parseFloat(h), px: h.endsWith("px") });
  }
  return l.length > 1 ? l : null;
}
function Sw(a, n) {
  var M;
  const l = /^url\((['"]?)(.*)\1\)$/.exec(a);
  if (l) return { kind: "url", src: l[2] };
  const s = /^(repeating-)?(linear|radial)-gradient\(([\s\S]*)\)$/.exec(a);
  if (!s) return null;
  const o = !!s[1], f = Cl(s[3], ","), d = f[0] ?? "", h = d.replace(/\bin\s+[\w-]+(\s+\w+\s+hue)?/i, "").trim(), m = h === "" && d !== "";
  if (s[2] === "linear") {
    let T = Math.PI, w = "", R = m;
    if (/^to\s/.test(h)) {
      const O = /top/.test(h) ? "t" : /bottom/.test(h) ? "b" : "", _ = /left/.test(h) ? "l" : /right/.test(h) ? "r" : "";
      O && _ ? w = O + _ : T = { t: 0, r: Math.PI / 2, b: Math.PI, l: Math.PI * 1.5 }[O || _] ?? Math.PI, R = !0;
    } else if (/^-?[\d.]+(deg|grad|rad|turn)$/.test(h)) {
      const O = parseFloat(h);
      T = h.endsWith("turn") ? O * Math.PI * 2 : h.endsWith("grad") ? O * Math.PI / 200 : h.endsWith("rad") ? O : O * Math.PI / 180, R = !0;
    }
    const C = m1(R ? f.slice(1) : f, n);
    return C && { kind: "linear", repeating: o, stops: C, angle: T, corner: w };
  }
  const g = m || /^(circle|ellipse|closest-|farthest-|at\s|-?[\d.]+(px|%))/.test(h), [y = "", p = "center"] = g ? h.split(/\s*\bat\s+/) : [], b = y.match(/-?[\d.]+(px|%)/g) ?? [], S = m1(g ? f.slice(1) : f, n);
  return S && {
    kind: "radial",
    repeating: o,
    stops: S,
    circle: /circle/.test(y) || b.length === 1,
    extent: ((M = /(closest|farthest)-(side|corner)/.exec(y)) == null ? void 0 : M[0]) ?? "farthest-corner",
    size: b,
    at: p
  };
}
const Du = /* @__PURE__ */ new Map();
function Mw(a) {
  const n = a.backgroundImage, l = /currentcolor/i.test(n) ? `${n}|${a.color}` : n;
  let s = Du.get(l);
  return s || (Du.size > 300 && Du.clear(), s = Cl(n, ",").map((o) => Sw(o, a.color)), Du.set(l, s)), s;
}
function g1(a) {
  const n = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(a);
  if (n) return `rgba(${n[1]}, ${n[2]}, ${n[3]}, 0)`;
  const l = /^([a-z-]+\([^/)]+?)\s*(\/[^)]*)?\)$/.exec(a);
  return l ? `${l[1]} / 0)` : a;
}
function p1(a, n, l, s = 1) {
  const o = a.map((y) => y.at === null ? null : y.px ? y.at / Math.max(n, 1e-6) : y.at / 100);
  o[0] === null && (o[0] = 0), o[o.length - 1] === null && (o[o.length - 1] = 1);
  for (let y = 1; y < o.length; y++) {
    if (o[y] === null) {
      let p = y;
      for (; o[p] === null; ) p++;
      const b = o[y - 1], S = Math.max(o[p], b);
      for (let M = y; M < p; M++) o[M] = b + (S - b) * (M - y + 1) / (p - y + 1);
    }
    o[y] = Math.max(o[y], o[y - 1]);
  }
  let f = [];
  a.forEach((y, p) => {
    const b = o[p], S = a[p - 1], M = a[p + 1], T = !io(y.color), w = T && !!S && io(S.color), R = T && !!M && io(M.color);
    w && f.push([b, g1(S.color)]), R && f.push([b, g1(M.color)]), !w && !R && f.push([b, y.color]);
  });
  let d = f[0][0], h = f[f.length - 1][0];
  const m = h - d;
  if (l && m > 1e-4) {
    const y = Math.floor(-d / m), p = Math.ceil((s - d) / m) - y;
    if (p > 200) return null;
    const b = f;
    f = [];
    for (let S = y; S < y + p; S++) for (const [M, T] of b) f.push([M + S * m, T]);
    d += y * m, h = d + p * m;
  }
  const g = Math.max(h - d, 0.02 / Math.max(n, 1e-6));
  return { from: d, to: d + g, stops: f.map(([y, p]) => [Math.min(1, Math.max(0, (y - d) / g)), p]) };
}
function Tw(a, n, l, s) {
  if (n.kind === "linear") {
    let M = n.angle;
    if (n.corner) {
      const Y = Math.atan2(s, l);
      M = { tr: Y, br: Math.PI - Y, bl: Math.PI + Y, tl: -Y }[n.corner] ?? Y;
    }
    const T = Math.sin(M), w = Math.cos(M), R = Math.abs(l * T) + Math.abs(s * w), C = p1(n.stops, R, n.repeating);
    if (!C) return;
    const O = (Y) => l / 2 + T * R * (Y - 0.5), _ = (Y) => s / 2 - w * R * (Y - 0.5), B = a.createLinearGradient(O(C.from), _(C.from), O(C.to), _(C.to));
    for (const [Y, Q] of C.stops) B.addColorStop(Y, Q);
    a.fillStyle = B, a.fillRect(0, 0, l, s);
    return;
  }
  const [o, f] = Bh(n.at, l, s), d = [Math.abs(o), Math.abs(l - o)], h = [Math.abs(f), Math.abs(s - f)], m = n.extent.startsWith("closest") ? Math.min : Math.max;
  let g = m(...d), y = m(...h);
  if (n.size.length ? (g = so(n.size[0], l), y = n.size[1] ? so(n.size[1], s) : g) : n.circle ? g = y = n.extent.endsWith("corner") ? Math.hypot(g, y) : m(g, y) : n.extent.endsWith("corner") && (g *= Math.SQRT2, y *= Math.SQRT2), g < 0.01 || y < 0.01) return;
  const p = p1(n.stops, g, n.repeating, Math.hypot(Math.max(...d) / g, Math.max(...h) / y));
  if (!p) return;
  const b = Math.max(0, g * p.from), S = a.createRadialGradient(0, 0, b, 0, 0, Math.max(g * p.to, b + 1e-3));
  for (const [M, T] of p.stops) S.addColorStop(M, T);
  a.save(), a.translate(o, f), a.scale(1, y / g), a.fillStyle = S, a.fillRect(-o, -f * g / y, l, s * g / y), a.restore();
}
function Aw(a, n, l, s, o) {
  const f = Mw(n), d = Cl(n.backgroundSize, ","), h = Cl(n.backgroundPosition, ","), m = Cl(n.backgroundRepeat, ",");
  for (let g = f.length - 1; g >= 0; g--) {
    const y = f[g];
    if (!y) continue;
    let p = null, b = l.w, S = l.h;
    if (y.kind === "url") {
      if (p = Jv(y.src), !kh(p, o) || !as(p)) continue;
      b = p.naturalWidth, S = p.naturalHeight;
    }
    const M = d[g % d.length] ?? "auto";
    if (M === "cover" || M === "contain") {
      const G = (M === "cover" ? Math.max : Math.min)(l.w / b, l.h / S);
      b *= G, S *= G;
    } else {
      const [G = "auto", H = "auto"] = Cl(M, " "), U = b / S;
      G !== "auto" && (b = so(G, l.w)), H !== "auto" && (S = so(H, l.h)), p && G !== "auto" && H === "auto" && (S = b / U), p && G === "auto" && H !== "auto" && (b = S * U);
    }
    if (!(b >= 0.5 && S >= 0.5)) continue;
    const [T, w] = Bh(h[g % h.length] ?? "0% 0%", l.w - b, l.h - S), R = m[g % m.length] ?? "repeat", [C, O = C] = R.split(" "), _ = R !== "repeat-y" && C !== "no-repeat", B = R !== "repeat-x" && O !== "no-repeat", Y = l.x + T, Q = l.y + w, X = _ ? Math.floor((s.x - Y) / b) : 0, he = _ ? Math.floor((s.x + s.w - Y - 0.01) / b) : 0, Se = B ? Math.floor((s.y - Q) / S) : 0, K = B ? Math.floor((s.y + s.h - Q - 0.01) / S) : 0;
    if (!((he - X + 1) * (K - Se + 1) > 400))
      try {
        for (let G = Se; G <= K; G++)
          for (let H = X; H <= he; H++)
            a.save(), a.translate(Y + H * b, Q + G * S), p ? a.drawImage(p, 0, 0, b, S) : Tw(a, y, b, S), a.restore();
      } catch {
        a.restore();
      }
  }
}
function Rw(a, n, l, s, o, f, d, h) {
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
  const S = a.measureText("Hgİş"), M = S.fontBoundingBoxAscent, T = S.fontBoundingBoxDescent, w = a.measureText(" ").width, R = g.split(" ");
  let C = 0;
  y.forEach((O, _) => {
    let B = "";
    if (_ === y.length - 1) B = R.slice(C).join(" ");
    else
      for (; C < R.length; ) {
        const X = B ? `${B} ${R[C]}` : R[C];
        if (B && a.measureText(X).width > O.width + 1) break;
        B = X, C++;
      }
    if (!B || !d(O)) return;
    const Y = _ === 0 && !b && /^\s/.test(m) && O.width - a.measureText(B).width > w * 0.5 ? w : 0, Q = O.top - o + (O.height - (M + T)) / 2 + M;
    a.fillText(B, O.left - s + Y, Q);
  });
}
let $i;
function Cw(a, n, l, s) {
  const o = a.getTransform(), f = o.a, d = o.d, h = Math.max(0, Math.floor(n.x * f + o.e)), m = Math.max(0, Math.floor(n.y * d + o.f)), g = Math.min(a.canvas.width, Math.ceil((n.x + n.w) * f + o.e)) - h, y = Math.min(a.canvas.height, Math.ceil((n.y + n.h) * d + o.f)) - m;
  if (g < 1 || y < 1) return;
  const p = Math.ceil(s * f * 3);
  $i ?? ($i = document.createElement("canvas")), $i.width = g + 2 * p, $i.height = y + 2 * p;
  const b = $i.getContext("2d");
  b && (b.imageSmoothingEnabled = !1, b.drawImage(a.canvas, h, m, g, y, p, p, g, y), b.drawImage($i, p, p, 1, y, 0, p, p, y), b.drawImage($i, p + g - 1, p, 1, y, p + g, p, p, y), b.drawImage($i, 0, p, g + 2 * p, 1, 0, 0, g + 2 * p, p), b.drawImage($i, 0, p + y - 1, g + 2 * p, 1, 0, p + y, g + 2 * p, p), a.save(), a.beginPath(), a.roundRect(n.x, n.y, n.w, n.h, l), a.clip(), a.setTransform(1, 0, 0, 1, 0, 0), a.globalAlpha = 1, a.clearRect(h, m, g, y), a.filter = `blur(${s * f}px)`, a.drawImage($i, h - p, m - p), a.restore());
}
function _w(a, n) {
  const l = a.position !== "static", s = (l || n) && a.zIndex !== "auto" && parseInt(a.zIndex, 10) || 0;
  return s ? [s < 0 ? 0 : 3, s] : [l || a.opacity !== "1" || a.transform !== "none" || a.filter !== "none" || a.isolation === "isolate" || (a.backdropFilter || "none") !== "none" ? 2 : 1, 0];
}
function zw(a, n) {
  if (!a || a === "none") return null;
  const l = /^path\((?:[a-z-]+\s*,\s*)?["'](.*)["']\)$/s.exec(a);
  if (l) {
    const T = new Path2D();
    return T.addPath(new Path2D(l[1]), new DOMMatrix().translate(n.x, n.y)), T;
  }
  const s = /^inset\((.*)\)$/s.exec(a);
  if (!s) return null;
  const [o, f = ""] = s[1].split(/\s+round\s+/), d = (T, w) => T.endsWith("%") ? parseFloat(T) / 100 * w : parseFloat(T) || 0, h = o.trim().split(/\s+/), m = d(h[0], n.h), g = d(h[1] ?? h[0], n.w), y = d(h[2] ?? h[0], n.h), p = d(h[3] ?? h[1] ?? h[0], n.w), b = Math.max(0, n.w - p - g), S = Math.max(0, n.h - m - y), M = new Path2D();
  return M.roundRect(n.x + p, n.y + m, b, S, Math.min(f ? d(f.trim().split(/\s+/)[0], Math.min(b, S)) : 0, b / 2, S / 2)), M;
}
const v1 = (a) => a.width <= 0 || a.height <= 0 || a.width <= 1 && a.height <= 1;
let Qs;
function Ow(a) {
  if ((Qs == null ? void 0 : Qs.of) === a) return Qs.is;
  let n;
  try {
    n = Intl.getCanonicalLocales(a)[0];
  } catch {
  }
  return Qs = { of: a, is: n }, n;
}
function dc(a, n, l) {
  const { origin: s, region: o, pinnedIn: f, skip: d, onStale: h, cacheKey: m = document.documentElement.className, found: g } = l, y = s.left, p = s.top, b = [], S = (C) => !o || C.right > o.left && C.left < o.right && C.bottom > o.top && C.top < o.bottom, M = Ow(document.documentElement.lang), T = document.createRange(), w = (C, O, _ = !1, B = getComputedStyle(C), Y) => {
    if (d != null && d(C) || B.display === "none" || B.visibility === "hidden") return;
    const Q = O * Number(B.opacity);
    if (Q < 0.01) return;
    if (!_ && C !== n && (B.position === "fixed" || B.position === "sticky")) {
      b.push({ element: C, opacity: O }), g == null || g.pinned.push(C);
      return;
    }
    const X = () => {
      const G = /flex|grid/.test(B.display), H = [];
      for (const U of C.childNodes) {
        if (!(U instanceof Element)) {
          H.push({ node: U, childStyle: null, layer: 1, z: 0 });
          continue;
        }
        const te = getComputedStyle(U);
        let F;
        if (te.position !== "fixed" && te.position !== "sticky" && te.display !== "contents" && (F = U.getBoundingClientRect(), v1(F) || !S(F)))
          continue;
        const [V, q] = _w(te, G);
        H.push({ node: U, childStyle: te, layer: V, z: q, rect: F });
      }
      H.sort((U, te) => U.layer - te.layer || U.z - te.z);
      for (const { node: U, childStyle: te, rect: F } of H)
        te ? w(U, Q, !1, te, F) : U.nodeType === Node.TEXT_NODE && (a.globalAlpha = Q, Rw(a, U, B, y, p, M, S, T));
    };
    if (B.display === "contents") {
      X();
      return;
    }
    const he = Y ?? C.getBoundingClientRect();
    if (v1(he) || !S(he)) return;
    if (g) {
      if (_) g.touched = !0;
      else if (!g.loose) {
        const G = C.style;
        g.loose = B.animationName !== "none" || B.backgroundImage !== "none" && B.backgroundAttachment.includes("fixed") || !!G && !!(G.transform || G.translate || G.rotate || G.scale);
      }
    }
    const Se = { x: he.left - y, y: he.top - p, w: he.width, h: he.height }, K = zw(B.clipPath, Se);
    K && (a.save(), a.clip(K));
    try {
      R(C, B, he, Se, Q, X);
    } finally {
      K && a.restore();
    }
  }, R = (C, O, _, B, Y, Q) => {
    const X = Math.min(parseFloat(O.borderTopLeftRadius) || 0, _.width / 2, _.height / 2), he = /blur\(([\d.]+)px\)/.exec(O.backdropFilter);
    he && Cw(a, B, X, Number(he[1])), a.globalAlpha = Y;
    const Se = O.backgroundClip !== "text";
    if (Se && io(O.backgroundColor) && (a.beginPath(), a.roundRect(B.x, B.y, B.w, B.h, X), a.fillStyle = O.backgroundColor, a.fill()), Se && O.backgroundImage !== "none") {
      const H = { ...B };
      o && (H.x = Math.max(B.x, o.left - y), H.y = Math.max(B.y, o.top - p), H.w = Math.min(B.x + B.w, o.right - y) - H.x, H.h = Math.min(B.y + B.h, o.bottom - p) - H.y);
      const U = O.backgroundAttachment.includes("fixed") ? { x: -y, y: -p, w: innerWidth, h: innerHeight } : B;
      a.save(), a.beginPath(), a.roundRect(B.x, B.y, B.w, B.h, X), a.clip(), Aw(a, O, U, H, h), a.restore();
    }
    const K = parseFloat(O.borderTopWidth) || 0;
    if (K > 0 && O.borderTopStyle !== "none" && io(O.borderTopColor) && (a.beginPath(), a.roundRect(B.x + K / 2, B.y + K / 2, B.w - K, B.h - K, Math.max(0, X - K / 2)), a.lineWidth = K, a.strokeStyle = O.borderTopColor, a.setLineDash(O.borderTopStyle === "dashed" ? [4, 3] : []), a.stroke(), a.setLineDash([])), C instanceof SVGSVGElement) {
      Ew(a, C, O.color, B, h, m);
      return;
    }
    if (C instanceof HTMLCanvasElement) {
      C.width && C.height && as(C) && a.drawImage(C, B.x, B.y, B.w, B.h);
      return;
    }
    if (C instanceof HTMLImageElement) {
      const H = C.currentSrc || C.src;
      if (!H) return;
      const U = C.complete && C.naturalWidth && as(C, H) ? C : Jv(H);
      kh(U, h) && as(U, H) && f1(a, U, U.naturalWidth, U.naturalHeight, B, X, O);
      return;
    }
    if (C instanceof HTMLVideoElement) {
      C.readyState >= 2 && C.videoWidth && as(C, C.currentSrc) && f1(a, C, C.videoWidth, C.videoHeight, B, X, O);
      return;
    }
    const G = C !== n && O.overflow !== "visible" && C !== document.body && C !== document.documentElement;
    G && (a.save(), a.beginPath(), a.roundRect(B.x, B.y, B.w, B.h, X), a.clip()), Q(), G && a.restore();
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
function ey(a, n, l, s, o) {
  dc(a, n, {
    ...o,
    origin: l,
    region: { left: l.left - s, top: l.top - s, right: l.left + l.width + s, bottom: l.top + l.height + s }
  });
}
function pa(a, n, { omega: l, zeta: s }, o) {
  const f = a.x - n;
  if (s > 0.9995) {
    const m = a.v + l * f, g = Math.exp(-l * o);
    a.x = n + (f + m * o) * g, a.v = (a.v - l * m * o) * g;
  } else {
    const m = l * Math.sqrt(1 - s * s), g = (a.v + s * l * f) / m, y = Math.exp(-s * l * o), p = Math.cos(m * o), b = Math.sin(m * o), S = (f * p + g * b) * y;
    a.x = n + S, a.v = y * m * (g * p - f * b) - s * l * S;
  }
  const d = Math.max(1, Math.abs(n)), h = Math.abs(a.x - n) < 5e-4 * d && Math.abs(a.v) < 5e-3 * d;
  return h && (a.x = n, a.v = 0), !h;
}
const lo = {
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
}, vn = {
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
}, mh = { ...lo, reach: 0.7, spread: 0.7, riseSpeed: 24, coverUntil: 0.5 }, Dw = { hold: 0.05, riseSpeed: 90, fadeSpeed: 11, spreadSpeed: 10 };
({ ...lo });
({ ...mh });
const Di = {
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
}, Gn = {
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
}, _l = {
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
function ty(a) {
  return Math.min(Math.max(_l.reach * a, _l.reachMin), Math.max(_l.reachMin, _l.reachMax));
}
const Ni = {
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
}, Gd = /* @__PURE__ */ new WeakSet(), Nw = `[data-glass-tempo=quick]{--glass-swap-time:.25s;--glass-swap-ease:cubic-bezier(0.23,1,0.32,1);--glass-letter-time:.25s;--glass-letter-ease:cubic-bezier(0.23,1,0.32,1)}
[data-glass-tempo=default]{--glass-swap-time:.38s;--glass-swap-ease:cubic-bezier(.2,.8,.2,1);--glass-letter-time:.4s;--glass-letter-ease:ease-out}`;
function y1(a, n, l = 0.55) {
  return n > 0 ? Math.sign(a) * n * (1 - 1 / (Math.abs(a) * l / n + 1)) : 0;
}
const Nn = (a, n, l) => a + (n - a) * l, Ze = (a, n = 0, l = 1) => Math.max(n, Math.min(l, a)), Li = (a, n, l) => {
  const s = Ze((l - a) / (n - a));
  return s * s * (3 - 2 * s);
}, Zr = (a, n, l) => [Nn(a[0], n[0], l), Nn(a[1], n[1], l), Nn(a[2], n[2], l)], Bw = (a) => `rgb(${Math.round(a[0] * 255)} ${Math.round(a[1] * 255)} ${Math.round(a[2] * 255)})`, kw = (a) => !!a && a !== "transparent" && !/rgba\(.*,\s*0\)$/.test(a) && !/\/\s*0\)$/.test(a);
function hc(a) {
  for (let n = a; n; n = n.parentElement) {
    const l = getComputedStyle(n).backgroundColor;
    if (kw(l)) return l;
  }
  return getComputedStyle(document.documentElement).colorScheme.includes("dark") ? "black" : "white";
}
const eo = 120, b1 = ["uDrops[0]", "uDrops[1]", "uDrops[2]", "uDrops[3]"], Lw = `#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`, Uw = `#version 300 es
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
function Fw() {
  const a = document.createElement("canvas"), n = a.getContext("webgl2", { alpha: !0, premultipliedAlpha: !0, antialias: !1 });
  if (!n) return null;
  const l = (E, A) => {
    const L = n.createShader(E);
    return L ? (n.shaderSource(L, A), n.compileShader(L), L) : null;
  }, s = l(n.VERTEX_SHADER, Lw), o = l(n.FRAGMENT_SHADER, Uw), f = n.createProgram();
  if (!s || !o || !f) return null;
  if (n.attachShader(f, s), n.attachShader(f, o), n.linkProgram(f), !n.getProgramParameter(f, n.LINK_STATUS)) {
    for (const E of [s, o]) n.getShaderParameter(E, n.COMPILE_STATUS) || console.warn("[liquid-glass] shader failed to compile", n.getShaderInfoLog(E));
    return null;
  }
  n.useProgram(f), n.bindBuffer(n.ARRAY_BUFFER, n.createBuffer()), n.bufferData(n.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), n.STATIC_DRAW);
  const d = n.getAttribLocation(f, "a");
  n.enableVertexAttribArray(d), n.vertexAttribPointer(d, 2, n.FLOAT, !1, 0, 0);
  const h = () => {
    const E = document.createElement("canvas");
    return { canvas: E, ctx: E.getContext("2d") };
  }, m = (E) => {
    n.texParameteri(n.TEXTURE_2D, n.TEXTURE_WRAP_S, n.CLAMP_TO_EDGE), n.texParameteri(n.TEXTURE_2D, n.TEXTURE_WRAP_T, n.CLAMP_TO_EDGE), n.texParameteri(n.TEXTURE_2D, n.TEXTURE_MAG_FILTER, n.LINEAR), n.texParameteri(n.TEXTURE_2D, n.TEXTURE_MIN_FILTER, E ? n.LINEAR_MIPMAP_LINEAR : n.LINEAR);
  }, g = (E) => {
    const A = n.createTexture();
    return n.bindTexture(n.TEXTURE_2D, A), n.texImage2D(n.TEXTURE_2D, 0, n.RGBA, 1, 1, 0, n.RGBA, n.UNSIGNED_BYTE, new Uint8Array(4)), m(E), E && n.generateMipmap(n.TEXTURE_2D), A;
  }, y = h(), p = (E, A, L, Z) => {
    const D = A.width, J = A.height;
    if (!E.tex || E.w !== D || E.h !== J ? (E.tex && n.deleteTexture(E.tex), E.tex = n.createTexture(), n.bindTexture(n.TEXTURE_2D, E.tex), m(L), n.texStorage2D(n.TEXTURE_2D, L ? Math.floor(Math.log2(Math.max(D, J))) + 1 : 1, n.RGBA8, D, J), E.w = D, E.h = J, Z = null) : n.bindTexture(n.TEXTURE_2D, E.tex), Z && y.ctx) {
      const le = Math.min(D, Math.max(y.canvas.width, Z.w)), ye = Math.min(J, Math.max(y.canvas.height, Z.h));
      (y.canvas.width !== le || y.canvas.height !== ye) && (y.canvas.width = le, y.canvas.height = ye), Z = { x: Math.min(Z.x, D - le), y: Math.min(Z.y, J - ye), w: le, h: ye };
      const Ae = y.ctx;
      Ae.globalCompositeOperation = "copy", Ae.imageSmoothingEnabled = !1, Ae.drawImage(A, Z.x, Z.y, Z.w, Z.h, 0, 0, Z.w, Z.h), n.texSubImage2D(n.TEXTURE_2D, 0, Z.x, J - Z.y - Z.h, n.RGBA, n.UNSIGNED_BYTE, y.canvas);
    } else
      Z = null, n.texSubImage2D(n.TEXTURE_2D, 0, 0, 0, n.RGBA, n.UNSIGNED_BYTE, A);
    return L && n.generateMipmap(n.TEXTURE_2D), Z ?? null;
  }, b = h(), S = h();
  if (!b.ctx || !S.ctx) return null;
  const M = 12, T = /* @__PURE__ */ new Map();
  let w = 0;
  const R = (E, A) => {
    const L = h();
    return L.canvas.width = E, L.canvas.height = A, L;
  }, C = (E, A, L, Z) => {
    const D = `${E}x${A}|${L}x${Z}`;
    let J = T.get(D);
    if (!J) {
      if (T.size >= M) {
        let le = "", ye = 1 / 0;
        for (const [Ce, Oe] of T) Oe.used < ye && ([le, ye] = [Ce, Oe.used]);
        const Ae = T.get(le);
        for (const Ce of Ae ? [Ae.back, Ae.front] : []) Ce && (Ce.canvas.width = Ce.canvas.height = 0);
        T.delete(le);
      }
      T.set(D, J = { back: R(E, A), front: null, used: 0 });
    }
    return L && !J.front && (J.front = R(L, Z)), J.used = ++w, J;
  }, O = { most: 2 }, _ = (E, A) => {
    var D, J;
    const L = E.refraction;
    if (!L || (D = E.blob) != null && D.material || Ze(L.blurMix ?? 1) < 1) return 0;
    const Z = Math.max(0, L.blur ?? 0) * Math.min(1, Math.max(0.05, ((J = E.tune) == null ? void 0 : J.frostEdge) ?? 1)) * A;
    return Z > 0 ? Ze(Math.floor(Math.log2(Z * 0.8) - 0.5), 0, O.most) : 0;
  }, B = /* @__PURE__ */ new Map(), Y = h();
  if (!Y.ctx) return null;
  const Q = [], X = /* @__PURE__ */ new Map(), he = 0.5, Se = 400, K = 2e3;
  let G = !1, H = !1;
  const U = { back: g(!0), front: g(!1) };
  n.activeTexture(n.TEXTURE3), n.bindTexture(n.TEXTURE_2D, U.front), n.activeTexture(n.TEXTURE0);
  const te = 120;
  n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL, !0), n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !0), n.uniform1i(n.getUniformLocation(f, "uBack"), 0), n.uniform1i(n.getUniformLocation(f, "uFront"), 1), n.uniform1i(n.getUniformLocation(f, "uAround"), 2);
  const F = { area: 15e4, sigma: 5, texel: 2.5, most: 3 };
  n.uniform1i(n.getUniformLocation(f, "uFrostPic"), 3);
  const V = n.getUniformLocation(f, "uFrostPass");
  let q = 0;
  const ie = { tex: null, fbo: null, w: 0, h: 0, broken: !1 }, oe = (E, A) => {
    if (ie.broken) return !1;
    if (ie.tex && ie.w >= E && ie.h >= A) return !0;
    const L = Math.max(ie.w, E), Z = Math.max(ie.h, A);
    return ie.tex && n.deleteTexture(ie.tex), ie.tex = n.createTexture(), n.activeTexture(n.TEXTURE3), n.bindTexture(n.TEXTURE_2D, ie.tex), m(!1), n.texStorage2D(n.TEXTURE_2D, 1, n.RGBA8, L, Z), ie.fbo ?? (ie.fbo = n.createFramebuffer()), n.bindFramebuffer(n.FRAMEBUFFER, ie.fbo), n.framebufferTexture2D(n.FRAMEBUFFER, n.COLOR_ATTACHMENT0, n.TEXTURE_2D, ie.tex, 0), ie.broken = n.checkFramebufferStatus(n.FRAMEBUFFER) !== n.FRAMEBUFFER_COMPLETE, n.bindFramebuffer(n.FRAMEBUFFER, null), ie.w = L, ie.h = Z, !ie.broken;
  }, Pe = /* @__PURE__ */ new Map(), I = (E) => (Pe.has(E) || Pe.set(E, n.getUniformLocation(f, E)), Pe.get(E) ?? null), ze = [], z = [], ee = [], k = (E, A, L, Z, D) => {
    z.push(E), ee.push(L === void 0 ? 1 : Z === void 0 ? 2 : D === void 0 ? 3 : 4), ze.push(A, L ?? 0, Z ?? 0, D ?? 0);
  }, Me = /* @__PURE__ */ new Map(), ve = () => {
    for (let E = 0; E < z.length; E++) {
      const A = E * 4, L = ze[A], Z = ze[A + 1], D = ze[A + 2], J = ze[A + 3];
      let le = Me.get(z[E]);
      if (le && le[0] === L && le[1] === Z && le[2] === D && le[3] === J) continue;
      le ? [le[0], le[1], le[2], le[3]] = [L, Z, D, J] : Me.set(z[E], le = [L, Z, D, J]);
      const ye = I(z[E]);
      ee[E] === 1 ? n.uniform1f(ye, L) : ee[E] === 2 ? n.uniform2f(ye, L, Z) : ee[E] === 3 ? n.uniform3f(ye, L, Z, D) : n.uniform4f(ye, L, Z, D, J);
    }
  }, Be = /* @__PURE__ */ new WeakMap(), ke = /* @__PURE__ */ new Set(), me = window.matchMedia("(prefers-reduced-motion: reduce)");
  let _e = !1;
  const We = document.createElement("canvas");
  We.width = We.height = 1;
  const ce = We.getContext("2d", { willReadFrequently: !0 }), _t = /^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|black|white|transparent)$/i, Mt = /* @__PURE__ */ new Map(), xt = (E) => {
    if (!ce) return [1, 1, 1, 1];
    const A = _t.test(E) && !/currentcolor/i.test(E), L = A ? Mt.get(E) : void 0;
    if (L) return [L[0], L[1], L[2], L[3]];
    const Z = document.createElement("span");
    Z.style.color = E, document.body.appendChild(Z);
    const D = getComputedStyle(Z).color;
    Z.remove(), ce.clearRect(0, 0, 1, 1), ce.fillStyle = D, ce.fillRect(0, 0, 1, 1);
    const [J, le, ye, Ae] = ce.getImageData(0, 0, 1, 1).data;
    return A && (Mt.size > 400 && Mt.clear(), Mt.set(E, [J / 255, le / 255, ye / 255, Ae / 255])), [J / 255, le / 255, ye / 255, Ae / 255];
  }, $e = { x: 0, y: 0, active: !1, moved: !1, mix: 0 }, ot = { x: 0, y: 0, over: null, id: -1 }, ht = /* @__PURE__ */ new Map();
  let fe = !1;
  const De = (E) => E.canvas.parentElement, qe = (E) => !!E.blob && Math.abs(ot.x - (E.sx - E.bodyX + E.blob.x)) <= E.blob.hx && Math.abs(ot.y - (E.sy + E.blob.y)) <= E.blob.hy, Le = (E, A) => {
    if ((Math.abs(ot.x - A.sx) > A.hx || Math.abs(ot.y - A.sy) > A.hy) && !qe(A)) return !1;
    if (A.free) return !0;
    const L = De(E);
    return !!L && ot.over instanceof Node && L.contains(ot.over) && !L.matches(':disabled, [data-disabled], [aria-disabled="true"]');
  }, ut = (E) => {
    const A = De(E);
    for (const [L, Z] of ht) {
      const D = De(L);
      if (L !== E && !Z.free && L.visible && A && D && D !== A && A.contains(D) && Le(L, Z)) return !1;
    }
    return !0;
  }, je = (E, A, L) => {
    const Z = ht.get(E);
    if (!Z) return !1;
    const D = Z.press || Z.key, J = D ? Di.press : 0;
    if (L) {
      const le = Z.glow.x !== J;
      return Z.glow.x = J, Z.glow.v = 0, le;
    }
    return pa(Z.glow, J, D ? { omega: 2 * Math.PI / Math.max(Di.rise, 0.01), zeta: Ze(1 - Di.riseBounce, 0.05, 1) } : { omega: 2 * Math.PI / Math.max(Di.fade, 0.01), zeta: 1 }, A);
  }, gt = ":is([role=option],[role=menuitem],[data-glass-item],[data-glass-pick])", wt = /* @__PURE__ */ new Map(), yt = (E, A = !1) => {
    if (A) return { ...yt(E), ...Dw };
    if (E <= 0) return lo;
    if (E >= 1) return mh;
    const L = { ...lo };
    for (const Z of Object.keys(L)) L[Z] = Nn(lo[Z], mh[Z], E);
    return L;
  }, Nt = (E, A, L, Z, D, J = !1, le = !1) => {
    const ye = De(E);
    if (!ye) return null;
    let Ae = wt.get(E);
    Ae || wt.set(E, Ae = { glow: { x: 0, v: 0 }, spread: { x: 0, v: 0 }, x: 0, y: 0, hold: 0, level: 0, small: 0, height: 0, by: -1, key: !1, choice: !1, halo: !1, brief: !1 });
    const Ce = ye.getBoundingClientRect();
    Ae.glow.x < 0.08 && (Ae.spread.x = Ae.spread.v = 0), Ae.x = A === void 0 ? 0 : Ze(A - (Ce.left + Ce.width / 2), -Ce.width / 2, Ce.width / 2), Ae.y = L === void 0 ? 0 : Ze(L - (Ce.top + Ce.height / 2), -Ce.height / 2, Ce.height / 2), Ae.choice = !!Z, Ae.halo = J, Ae.brief = le, Ae.height = (Z ?? D ?? ye).offsetHeight, Ae.small = Z ? 0 : 1 - Li(2, 2.4, (D ?? ye).offsetWidth / Math.max(Ae.height, 1));
    const Oe = yt(Ae.small, Ae.brief);
    return Ae.level = Math.min(Math.max(Ae.glow.x, 0) + (Z ? Oe.select : 1), Oe.stack), Ae.hold = Oe.hold, Ie(), Ae;
  }, Yt = (E, A, L) => {
    const Z = wt.get(E);
    if (!Z) return !1;
    if (L) {
      const Ce = Z.glow.x !== 0;
      return Z.glow.x = Z.glow.v = Z.spread.x = Z.spread.v = Z.hold = 0, Ce;
    }
    const D = Z.by !== -1 || Z.key || Z.hold > 0, J = Z.hold > 0;
    Z.hold = Math.max(0, Z.hold - A);
    const le = yt(Z.small, Z.brief), ye = pa(Z.glow, D ? Z.level : 0, { omega: D ? le.riseSpeed : le.fadeSpeed, zeta: 1 }, A), Ae = pa(Z.spread, D || Z.glow.x > 4e-3 ? 1 : 0, { omega: le.spreadSpeed, zeta: 1 }, A);
    return J || ye || Ae && Z.glow.x > 4e-3;
  }, dn = (E) => {
    const A = wt.get(E);
    if (!A || A.glow.x <= 4e-3) return;
    const L = yt(A.small, A.brief), Z = Math.max(0.5, E.grow ?? 1), D = Ze(A.spread.x), J = A.choice ? L.selectReach + L.selectSpread * D : L.reach + L.spread * D;
    return { x: A.x / Z, y: A.y / Z, r: A.height * J, amount: Math.max(0, A.glow.x) * L.amount, blob: 1, halo: A.halo ? { around: "body", amount: L.halo } : void 0 };
  }, Zt = /* @__PURE__ */ new Map(), Vt = (E) => {
    let A = Zt.get(E);
    return A || Zt.set(E, A = { x: { x: 0, v: 0 }, y: { x: 0, v: 0 }, by: null, driftX: 0, driftY: 0, own: null, moved: "", scaled: "" }), A;
  }, un = (E, A) => {
    const L = E.getBoundingClientRect();
    return { x: L.left + L.width / 2 - A.x.x, y: L.top + L.height / 2 - A.y.x };
  }, hn = (E, A) => {
    A.by = null, E.held = !1;
  }, Jt = (E, A, L) => {
    const Z = Zt.get(E);
    if (!Z && E.grow === void 0) return !1;
    const D = De(E);
    if (!D) return !1;
    const J = Z ?? Vt(E);
    J.by && E.pull !== !0 && hn(E, J);
    let le = 1, ye = 1, Ae = !1;
    if (L)
      J.x.x = J.x.v = J.y.x = J.y.v = J.driftX = J.driftY = 0;
    else if (J.by || J.x.x !== 0 || J.y.x !== 0 || J.x.v !== 0 || J.y.v !== 0 || J.driftX !== 0 || J.driftY !== 0) {
      const bn = Math.max(D.offsetWidth, 1), mn = Math.max(D.offsetHeight, 1), rn = Math.max(bn, mn), qt = rn <= Gn.smallUntil;
      let Zn = 0, na = 0;
      const Rt = J.by;
      if (Rt) {
        const Wt = un(D, J), bt = qt ? Rt.nowX - Rt.x - (Wt.x - Rt.cx) : Rt.nowX - Ze(Rt.nowX, Wt.x - bn / 2, Wt.x + bn / 2), mt = qt ? Rt.nowY - Rt.y - (Wt.y - Rt.cy) : Rt.nowY - Ze(Rt.nowY, Wt.y - mn / 2, Wt.y + mn / 2), zt = qt ? Gn.smallReach + Gn.smallReachPerPx * rn : Math.min(Gn.reachMax, Gn.reach + Gn.reachPerPx * rn);
        Zn = y1(bt, zt, Gn.resistance), na = y1(mt, zt, Gn.resistance), A > 0 && (J.driftX += ((Wt.x - Rt.lastX) / A - J.driftX) * Math.min(1, A * Gn.driftIn), J.driftY += ((Wt.y - Rt.lastY) / A - J.driftY) * Math.min(1, A * Gn.driftIn)), Rt.lastX = Wt.x, Rt.lastY = Wt.y;
      } else
        J.driftX = Math.abs(J.driftX) < 1 ? 0 : J.driftX * Math.exp(-A * Gn.driftOut), J.driftY = Math.abs(J.driftY) < 1 ? 0 : J.driftY * Math.exp(-A * Gn.driftOut);
      const Dt = Rt ? { omega: 2 * Math.PI / (Gn.follow + Gn.followPerPx * Rt.size), zeta: 1 } : { omega: 2 * Math.PI / Gn.release, zeta: 1 - Gn.releaseBounce }, sn = pa(J.x, Zn, Dt, A), Sn = pa(J.y, na, Dt, A), An = qt ? Gn.smallStretchMax : Gn.stretchMax, Fn = (Wt, bt, mt) => Math.min(An, Gn.stretch * Math.abs(Wt.x) / bt + Gn.stretchPerSpeed * Math.abs(Wt.v) + Gn.stretchPerDrift * Math.abs(mt)), cn = Fn(J.x, bn, J.driftX), Xn = Fn(J.y, mn, J.driftY);
      le = (1 + cn) / Math.sqrt(1 + Xn), ye = (1 + Xn) / Math.sqrt(1 + cn), Ae = !!Rt || sn || Sn || J.driftX !== 0 || J.driftY !== 0;
    }
    const Ce = Math.abs(J.x.x) > 0.01 || Math.abs(J.y.x) > 0.01, Oe = `${J.x.x.toFixed(3)}px`, Te = `${J.y.x.toFixed(3)}px`, Fe = Ce ? J.own ? `calc(${J.own[0]} + ${Oe}) calc(${J.own[1] ?? "0px"} + ${Te})` : `${Oe} ${Te}` : "", Ve = E.grow ?? 1, tt = Math.abs(le - 1) < 1e-4 && Math.abs(ye - 1) < 1e-4, Ht = tt ? Ve === 1 ? "" : Ve.toFixed(4) : `${(Ve * le).toFixed(5)} ${(Ve * ye).toFixed(5)}`;
    (Fe !== J.moved || Ht !== J.scaled) && (Ae = !0), Fe !== J.moved && (D.style.translate = J.moved = Fe), Ht !== J.scaled && (D.style.scale = J.scaled = Ht);
    const Re = E.pulled ?? (E.pulled = { x: 0, y: 0, sx: 1, sy: 1 });
    return Re.x = Ce ? J.x.x : 0, Re.y = Ce ? J.y.x : 0, Re.sx = tt ? 1 : le, Re.sy = tt ? 1 : ye, Ae;
  }, ge = (E) => {
    const A = $e.x - E.screenX, L = $e.y - E.screenY, Z = Math.hypot(A, L), D = E.cursorLight ? $e.mix : 0;
    return { aim: D > 0 && Z > 0.5 ? Math.round(Math.atan2(L, A) * (360 / Math.PI)) * Math.PI / 360 : -Math.PI / 2, mix: D };
  }, Xe = (E, A) => {
    const L = A.pointerLight !== !1 ? Ze(E.glow.x) : 0;
    if (L <= 0) return null;
    const Z = 0.2126 * A.surface[0] + 0.7152 * A.surface[1] + 0.0722 * A.surface[2], D = E.onBlob && E.blob ? Math.max(E.blob.hx, E.blob.hy) : Math.max(A.hx, A.hy), J = Ze(Di.size * 2 * D, Di.sizeMin, Math.max(Di.sizeMin, Di.sizeMax));
    return [E.x, E.y, J, L * Ze(Nn(Di.strengthDark, Di.strength, Li(0.25, 0.6, Z)))];
  }, Je = 4, Tt = Array.from(
    { length: Je },
    (E, A) => ["uNear", "uNearShape", "uNearTint", "uNearLine", "uNearLook", "uNearShade", "uNearMirror", "uNearGlow", "uNearLight"].map((L) => `${L}[${A}]`)
  ), Lt = Array.from({ length: Je }, (E, A) => `uNearPair[${A}]`), ct = Tt[0].length * 4 + 2, et = (E) => {
    var A;
    return E.refraction ? E.strength * Math.max(0, ((A = E.tune) == null ? void 0 : A.mirror) ?? 1) * Ze((1 - E.refraction.frost) / 0.4) : 0;
  }, ue = (E) => {
    const A = E.reflection ? Ze(E.reflection.height * vn.reach, vn.reachMin, Math.max(vn.reachMin, vn.reachMax)) : 0;
    return { deep: Math.max(0.01, vn.depth) * Math.max(1, Math.min(E.hx, E.hy, A || 1 / 0)), reach: et(E) > 0 && E.reflection ? A : 0, soft: Math.max(0, vn.soft) * A };
  }, we = /* @__PURE__ */ new Map();
  let nt = /* @__PURE__ */ new Set(), Et = !1;
  const At = (E, A) => {
    const L = De(E);
    if (!L || !A || A.width < 2 || A.height < 2) return null;
    const Z = A.scale && A.scale > 0 ? A.scale : 1, D = Math.max(0, Math.min(A.radius, A.hx - 0.5, A.hy - 0.5)), J = A.refraction ? (A.band ?? 0) * A.unit : 0;
    return {
      v: E,
      m: A,
      host: L,
      g: Z,
      sx: A.screenX,
      sy: A.screenY,
      x: A.screenX + A.bodyX * Z,
      y: A.screenY,
      hx: Math.max(A.hx, 0.5 * A.unit) * Z,
      hy: Math.max(A.hy, 0.5 * A.unit) * Z,
      r: D * Z,
      fr: Math.min(Math.max(D, J), Math.max(0, Math.min(A.hx, A.hy) - 0.5)) * Z,
      rest: eo * A.unit * Z,
      du: A.unit * Z
    };
  }, Ut = (E, A, L, Z, D) => {
    const J = 1 / E.du, le = A.m, ye = le.refraction, Ae = le.border ? Math.max(0, le.borderWidth ?? 1) : 0, Ce = le.border ?? le.color;
    D.push((A.x - E.sx) * J, (A.y - E.sy) * J, A.hx * J, A.hy * J), D.push(A.r * J, A.fr * J, Math.max(L * J, 1e-3), Math.max(le.bevel, 2) * A.du * J), D.push(le.color[0], le.color[1], le.color[2], ye ? Ze(ye.frost) : 0), D.push(Ce[0], Ce[1], Ce[2], Ae > 0 ? Ze(le.borderAlpha ?? 1) : 0), D.push(((ye == null ? void 0 : ye.refract) ?? 0) * A.du * J, ye ? 1 : 0, Ae * A.g * J, ge(le).aim), D.push(le.shadow * le.strength, le.shadowSoftness * A.du * J, le.shadowOffset * A.du * J, A.du * J);
    const Oe = ue(le), Te = et(E.m);
    D.push(Oe.deep * A.g * J, Oe.reach * A.g * J, Oe.soft * A.g * J, Te > 0 ? et(le) / Te : 0);
    const Fe = le.glow ?? dn(A.v);
    Fe ? D.push((A.sx + Fe.x * A.g - E.sx) * J, (A.sy + Fe.y * A.g - E.sy) * J, Fe.r * A.g * J, Math.max(0, Fe.amount)) : D.push(0, 0, 1, 0);
    const Ve = ht.get(A.v), tt = Ve ? Xe(Ve, le) : null;
    tt ? D.push((A.sx + tt[0] * A.g - E.sx) * J, (A.sy + tt[1] * A.g - E.sy) * J, tt[2] * A.g * J, tt[3]) : D.push(0, 0, 1, 0), D.push(E.host.compareDocumentPosition(A.host) & Node.DOCUMENT_POSITION_FOLLOWING ? 1 : 0, Z);
  }, Ge = (E) => {
    const A = [], L = /* @__PURE__ */ new Set();
    for (const le of ke) {
      if (le.button !== !0 || !le.visible) continue;
      L.add(le);
      let ye = E.get(le);
      ye === void 0 && E.set(le, ye = le.lens(!1));
      const Ae = At(le, ye);
      Ae && A.push(Ae);
    }
    nt = L;
    const Z = /* @__PURE__ */ new Set(), D = /* @__PURE__ */ new Set(), J = /* @__PURE__ */ new Set();
    for (const le of A) {
      const ye = [];
      for (const Fe of A) {
        if (Fe === le || le.host.contains(Fe.host) || Fe.host.contains(le.host)) continue;
        const Ve = ty(Math.min(le.rest, Fe.rest));
        if (Ve <= 0) continue;
        const tt = Math.max(Math.abs(Fe.x - le.x) - le.hx - Fe.hx, Math.abs(Fe.y - le.y) - le.hy - Fe.hy), Ht = Ve * (1 - Li(0.5, 1, tt / Ve));
        Ht > 0.05 && ye.push({ b: Fe, gap: tt, k: Ht, join: (1 - Li(Ve / 4, Ve / 2, tt)) * Ze(_l.light) });
      }
      ye.sort((Fe, Ve) => Fe.gap - Ve.gap);
      const Ae = [], Ce = [];
      for (const { b: Fe, k: Ve, join: tt } of ye.slice(0, Je))
        Ut(le, Fe, Ve, tt, Ae), Ce.push(Fe.host);
      const Oe = we.get(le.v);
      (((Oe == null ? void 0 : Oe.length) ?? 0) !== Ae.length || Ae.some((Fe, Ve) => Fe !== Oe[Ve])) && Z.add(le.v), Ae.length ? (we.set(le.v, Ae), J.add(le.v)) : we.delete(le.v);
      const Te = le.v.near ?? [];
      (Te.length !== Ce.length || Ce.some((Fe) => !Te.includes(Fe))) && (le.v.near = Ce.length ? Ce : void 0, D.add(le.v));
    }
    for (const le of [...we.keys()])
      J.has(le) || (we.delete(le), Z.add(le));
    return { changed: Z, regrouped: D };
  }, Bt = { grain: 32, most: 0.85 }, Pt = (E, A, L, Z, D, J) => {
    var rn, qt;
    const le = A.refraction;
    if (!(le != null && le.part) || J || (le.blur ?? 0) > 0 || (le.radial ?? 0) > 0 || le.bezel && le.bezel.depth > 0 || le.magnify <= -1 || A.blob || A.droplet && A.droplet.r > 0 || (rn = A.droplets) != null && rn.length || E.button === !0 && _l.on && ((qt = we.get(E)) != null && qt.length)) return null;
    const ye = A.unit, Ae = le.magnify >= 0 ? 1 : 1 / (1 + le.magnify), Ce = Math.max(A.hx, ye / 2) + 2, Oe = Math.max(A.hy, ye / 2) + 2, Te = Math.abs(le.refract) * (1 + 0.35 * Math.abs(le.dispersion)) * ye, Fe = Math.max(le.blurCenter, le.blurEdge) + Math.log2(Math.max(ye * L / 2.27, 1e-3)), Ve = 2 ** (Math.ceil(Math.max(Fe, 0)) + 2) + 4, tt = (Zn, na, Rt) => {
      const Dt = Math.max(0, Math.floor(Ze(Zn * L, 0, Rt) - Ve)), sn = Math.min(Rt, Math.ceil(Ze(na * L, 0, Rt) + Ve)), Sn = Math.min(Rt, Math.ceil((sn - Dt) / Bt.grain) * Bt.grain);
      return [Math.max(0, Math.min(Dt, Rt - Sn)), Sn];
    }, [Ht, Re] = tt(A.cx + Math.min(0, Ae * (A.bodyX - Ce)) - Te, A.cx + Math.max(0, Ae * (A.bodyX + Ce)) + Te, Z), [bn, mn] = tt(A.cy - Ae * Oe - Te, A.cy + Ae * Oe + Te, D);
    return Re * mn < Bt.most * Z * D ? { x: Ht, y: bn, w: Re, h: mn } : null;
  }, $t = (E, A) => !E || !!A && E.x <= A.x && E.y <= A.y && E.x + E.w >= A.x + A.w && E.y + E.h >= A.y + A.h, Ot = { pad: 3, most: 0.85 }, en = (E, A, L, Z, D, J) => {
    var rn;
    if (D || J || E.blob || E.droplet && E.droplet.r > 0 || (rn = E.droplets) != null && rn.length) return null;
    const le = E.unit, ye = Math.max(E.hx / le, 0.5), Ae = Math.max(E.hy / le, 0.5);
    let Ce = ye, Oe = Ae, Te = Ae;
    if (E.shadow * E.strength > 0) {
      const qt = E.shadowSoftness, Zn = E.shadowOffset;
      if (!(qt > 0) || !Number.isFinite(Zn)) return null;
      Ce = ye + 1.5 * qt, Oe = Ae + Math.max(0, qt - Zn, 1.5 * qt - 1.6 * Zn), Te = Ae + Math.max(0, qt + Zn, 1.5 * qt + 1.6 * Zn);
    }
    const Fe = le * A, Ve = (E.cx + E.bodyX) / le, tt = E.cy / le, Ht = Math.max(0, Math.floor((Ve - Ce) * Fe) - Ot.pad), Re = Math.min(L, Math.ceil((Ve + Ce) * Fe) + Ot.pad), bn = Math.max(0, Math.floor((tt - Oe) * Fe) - Ot.pad), mn = Math.min(Z, Math.ceil((tt + Te) * Fe) + Ot.pad);
    return Re > Ht && mn > bn && (Re - Ht) * (mn - bn) < Ot.most * L * Z ? { x: Ht, y: bn, w: Re - Ht, h: mn - bn } : null;
  }, pe = (E, A, L, Z) => {
    var $n, wi, si, kl, Ha, da, Oa, Wn, oi, cr, Ll, ss, Ul;
    const D = Z !== void 0 ? Z : E.lens(A);
    let J = Be.get(E);
    if (J || Be.set(E, J = { sent: [], box: "" }), !D || D.width < 2 || D.height < 2) {
      E.ctx.clearRect(0, 0, E.canvas.width, E.canvas.height), J.sent.length = 0;
      return;
    }
    const le = `${D.left}|${D.top}|${D.width}|${D.height}`;
    if (le !== J.box) {
      J.box = le;
      const Ke = E.canvas.style;
      Ke.left = `${D.left}px`, Ke.top = `${D.top}px`, Ke.width = `${D.width}px`, Ke.height = `${D.height}px`;
    }
    const ye = Math.min(window.devicePixelRatio || 1, 2), Ae = Math.max(2, Math.round(D.width * ye)), Ce = Math.max(2, Math.round(D.height * ye));
    (E.canvas.width !== Ae || E.canvas.height !== Ce) && (E.canvas.width = Ae, E.canvas.height = Ce, J.sent.length = 0);
    const Oe = D.unit, Te = D.refraction;
    let Fe = !0, Ve, tt;
    const Ht = !!Te && Te.paint.length > 1, Re = _(D, ye), bn = Te != null && Te.part ? Pt(E, D, ye, Ae, Ce, Re) : null;
    if (Te) {
      Ve = B.get(E), Ve || B.set(E, Ve = { back: { tex: null, w: 0, h: 0 }, front: { tex: null, w: 0, h: 0 }, w: 0, h: 0, skip: 0, at: 0, held: null });
      const Ke = performance.now(), ua = Ve.w === Ae && Ve.h === Ce && Ve.skip === Re, pn = $t(Ve.held, bn);
      if (Fe = !L && ua && pn && Ke - Ve.at < te, !Fe) {
        const Vn = Re ? Math.max(2, Math.ceil(Ae / 2 ** Re)) : Ae, Da = Re ? Math.max(2, Math.ceil(Ce / 2 ** Re)) : Ce, Jn = C(Vn, Da, Ht ? Ae : 0, Ht ? Ce : 0);
        Jn.back.ctx.setTransform(1, 0, 0, 1, 0, 0), Jn.back.ctx.clearRect(0, 0, Vn, Da), Re ? Jn.back.ctx.setTransform(Vn / D.width, 0, 0, Da / D.height, 0, 0) : Jn.back.ctx.setTransform(ye, 0, 0, ye, 0, 0), Ht && Jn.front && (Jn.front.ctx.setTransform(1, 0, 0, 1, 0, 0), Jn.front.ctx.clearRect(0, 0, Ae, Ce), Jn.front.ctx.setTransform(ye, 0, 0, ye, 0, 0)), Fe = Te.paint(Jn.back.ctx, (Jn.front ?? S).ctx) === !1 && ua && pn, Fe || (tt = Jn, Ve.w = Ae, Ve.h = Ce, Ve.skip = Re, Ve.at = Ke);
      }
    }
    ze.length = z.length = ee.length = 0;
    const mn = Te ? Ze((1 - Te.frost) / 0.4) : 0, rn = D.strength * Math.max(0, (($n = D.tune) == null ? void 0 : $n.mirror) ?? 1) * mn, qt = rn > 1e-3 ? D.reflection : void 0;
    if (A && D.reflection && !qt) {
      const Ke = X.get(E);
      Ke && (Ke.due = !0);
    }
    let Zn;
    if (qt) {
      let Ke = X.get(E);
      Ke || X.set(E, Ke = { pic: { tex: null, w: 0, h: 0 }, w: 0, h: 0, at: 0, left: 0, top: 0, reach: 0, due: !0, timer: 0, busy: !1 });
      const ua = Ke, pn = Ze(qt.height * vn.reach, vn.reachMin, Math.max(vn.reachMin, vn.reachMax)), Vn = Math.max(2, Math.ceil((D.width + 2 * pn) * he)), Da = Math.max(2, Math.ceil((D.height + 2 * pn) * he)), Jn = performance.now();
      if ((A || qt.live && L || Ke.w !== Vn || Ke.h !== Da || Ke.reach !== pn) && (Ke.due = !0), Ke.due && Ke.w && G && !qt.live && Jn - Ke.at < K)
        Ke.busy = !0;
      else if (Ke.due && Ke.w && Jn - Ke.at < Se)
        Ke.timer || (Ke.timer = window.setTimeout(
          () => {
            ua.timer = 0, X.get(E) === ua && (E.repaint = !0, Ie());
          },
          Se - (Jn - Ke.at)
        ));
      else if (Ke.due) {
        Ke.due = !1, (Y.canvas.width !== Vn || Y.canvas.height !== Da) && (Y.canvas.width = Vn, Y.canvas.height = Da);
        const fr = Y.ctx;
        fr.setTransform(1, 0, 0, 1, 0, 0), fr.clearRect(0, 0, Vn, Da), fr.setTransform(he, 0, 0, he, pn * he, pn * he), qt.paint(fr, pn), Zn = Ke, Ke.w = Vn, Ke.h = Da, Ke.at = Jn, Ke.left = D.left, Ke.top = D.top, Ke.reach = pn, Q.push(Ke), Fe = !1;
      }
      k("uAroundBox", (Ke.left - D.left - Ke.reach) / Oe, (Ke.top - D.top - Ke.reach) / Oe, Ke.w / he / Oe, Ke.h / he / Oe), k("uAroundScale", he * Oe), k("uReach", pn / Oe);
    } else
      k("uAroundBox", 0, 0, 1, 1), k("uAroundScale", 1), k("uReach", 0);
    k("uTextured", Te ? 1 : 0), k("uRefract", (Te == null ? void 0 : Te.refract) ?? 0), k("uMag", (Te == null ? void 0 : Te.magnify) ?? 0), k("uDisp", (Te == null ? void 0 : Te.dispersion) ?? 0), k("uBlurCenter", (Te == null ? void 0 : Te.blurCenter) ?? 0), k("uBlurEdge", (Te == null ? void 0 : Te.blurEdge) ?? 0), k("uBlurShift", Math.log2(Math.max(Oe * ye / 2.27, 1e-3))), k("uFrost", (Te == null ? void 0 : Te.frost) ?? 0), k("uBackSkip", Re), k("uFrostBlur", Math.max(0, (Te == null ? void 0 : Te.blur) ?? 0) / Oe), k("uFrostMix", Ze((Te == null ? void 0 : Te.blurMix) ?? 1));
    const na = Math.max(0, (Te == null ? void 0 : Te.radial) ?? 0);
    k("uRadial", na * window.innerWidth / Oe, na * window.innerHeight / Oe);
    const Rt = Te != null && Te.bezel && Te.bezel.depth > 0 ? Te.bezel : void 0;
    k("uBezel", Rt ? Rt.depth / Oe : 0, Rt ? Rt.bend / Oe : 0, Rt ? Ze(Rt.zoom ?? 1, 0.25, 8) : 1, Rt ? Math.max(0, Rt.split ?? 0) : 0), k("uBezelShine", Rt ? Ze(Rt.shine ?? 0) : 0), k("uCssPx", 1 / Oe), k("uSize", Ae, Ce), k("uUnit", Oe * ye), k("uDevicePx", 1 / (Oe * ye)), k("uCenter", D.cx / Oe, D.cy / Oe), k("uHalf", Math.max(D.hx / Oe, 0.5), Math.max(D.hy / Oe, 0.5));
    const Dt = Math.max(0, Math.min(D.radius, D.hx - 0.5, D.hy - 0.5) / Oe);
    k("uRadius", Dt);
    const sn = Te ? Rt ? Rt.depth / Oe : D.band ?? 0 : 0;
    k("uBand", sn);
    const Sn = (Ke) => Math.min(Math.max(Ke, sn), Math.max(0, (Math.min(D.hx, D.hy) - 0.5) / Oe));
    k("uFieldRadius", Sn(Dt));
    const [An, Fn, cn, Xn] = D.corners ? D.corners.map((Ke) => Math.max(0, Math.min(Ke, D.hx - 0.5, D.hy - 0.5) / Oe)) : [Dt, Dt, Dt, Dt];
    k("uCorners", An, Fn, cn, Xn), k("uFieldCorners", Sn(An), Sn(Fn), Sn(cn), Sn(Xn)), k("uBodyX", D.bodyX / Oe), k("uDrop", (((wi = D.droplet) == null ? void 0 : wi.x) ?? 0) / Oe, (((si = D.droplet) == null ? void 0 : si.r) ?? 0) / Oe, (((kl = D.droplet) == null ? void 0 : kl.k) ?? 0) / Oe);
    const Wt = D.droplets, bt = Wt ? Math.min(b1.length, Wt.length) : 0;
    k("uDropCount", bt);
    for (let Ke = 0; Ke < bt; Ke++) k(b1[Ke], Wt[Ke].x / Oe, Wt[Ke].y / Oe, Wt[Ke].r / Oe, Wt[Ke].k / Oe);
    const mt = D.blob;
    k("uBlob", ((mt == null ? void 0 : mt.x) ?? 0) / Oe, ((mt == null ? void 0 : mt.y) ?? 0) / Oe, ((mt == null ? void 0 : mt.hx) ?? 0) / Oe, ((mt == null ? void 0 : mt.hy) ?? 0) / Oe), k("uBlobShape", ((mt == null ? void 0 : mt.r) ?? 0) / Oe, ((mt == null ? void 0 : mt.k) ?? 0) / Oe), k("uBlobNeck", (((Ha = mt == null ? void 0 : mt.neck) == null ? void 0 : Ha.x) ?? 0) / Oe, (((da = mt == null ? void 0 : mt.neck) == null ? void 0 : da.w) ?? 0) / Oe), k("uBlobFade", ((Oa = mt == null ? void 0 : mt.fade) == null ? void 0 : Oa.amount) ?? 0, ((Wn = mt == null ? void 0 : mt.fade) == null ? void 0 : Wn.reach) ?? 0.5);
    const zt = mt == null ? void 0 : mt.material;
    k("uBlobMat", Ze((zt == null ? void 0 : zt.frost) ?? 0), Math.max(0, (zt == null ? void 0 : zt.blur) ?? 0) / Oe, Math.max(0.05, (zt == null ? void 0 : zt.bendCurve) ?? 1.6), 0.35 * Math.max(0.05, (zt == null ? void 0 : zt.bendDepth) ?? 1)), k("uBlobLine", Math.max(0, (zt == null ? void 0 : zt.borderWidth) ?? 0) / Oe, Ze((zt == null ? void 0 : zt.borderAlpha) ?? 0), zt ? 1 : 0, Ze((zt == null ? void 0 : zt.borderShade) ?? 1));
    const Xt = (zt == null ? void 0 : zt.color) ?? D.color;
    k("uBlobLook", Xt[0], Xt[1], Xt[2], Math.max(0, (zt == null ? void 0 : zt.saturation) ?? ((oi = D.tune) == null ? void 0 : oi.saturation) ?? 1)), k("uBevel", Math.max(D.bevel, 2));
    const xn = D.tune ?? {};
    k("uRim", 0.55 * D.strength * (xn.rim ?? 1)), k("uCaustic", 0.08 * D.strength * (xn.caustic ?? 1)), k("uInner", 0.1 * D.strength * (xn.inner ?? 1)), k("uTopRefl", 0.3 * D.strength * (xn.reflection ?? 1)), k("uTopBase", 0.02 * D.strength * (xn.reflection ?? 1)), k("uRimWidth", Math.max(0.05, xn.rimWidth ?? 1)), k("uFresnel", 0.02 * (xn.fresnel ?? 1));
    const Qn = D.reflection ? Ze(D.reflection.height * vn.reach, vn.reachMin, Math.max(vn.reachMin, vn.reachMax)) : 0, On = Math.max(0.01, vn.depth) * Math.max(1, Math.min(D.hx, D.hy, Qn || 1 / 0)) / Oe;
    k("uMirror", Ze(vn.line) * rn, vn.band * rn, On, Ze(vn.dim)), k("uSoft", Math.max(0, vn.soft) * Qn / Oe);
    const Rn = Math.max(vn.near + vn.mid + vn.far, 1e-3);
    k("uSeen", vn.near / Rn, vn.mid / Rn, vn.far / Rn, Math.max(0, vn.gain)), k("uBounce", Math.max(0, vn.bounce), Ze(vn.tint) * mn), k("uFall", Math.max(0.05, vn.fall)), k("uUnder", Math.max(0, vn.under), Math.max(vn.under + 1e-3, vn.underFull)), k("uBendCurve", Math.max(0.05, xn.bendCurve ?? 1.6)), k("uEdgeBand", 0.35 * Math.max(0.05, xn.bendDepth ?? 1)), k("uSaturation", Math.max(0, xn.saturation ?? 1)), k("uFrostEdge", Math.max(0.05, xn.frostEdge ?? 1)), k("uShadow", D.shadow * D.strength), k("uShadowSoft", D.shadowSoftness), k("uShadowOffset", D.shadowOffset), k("uShadowFlush", D.shadowFlush ? 1 : 0), k("uSurface", ...D.surface), k("uColor", ...D.color), k("uEdgeClear", D.edgeClear), k("uBorder", ...D.border ?? D.color);
    const Kn = D.outline && D.outline.alpha > 0 ? Math.max(0, D.outline.width) : 0;
    k("uBorderWidth", D.border ? (Math.max(0, D.borderWidth ?? 1) + Kn) / Oe : 0), k("uOutline", ...((cr = D.outline) == null ? void 0 : cr.color) ?? D.color, Kn ? Ze(D.outline.alpha) : 0), k("uOutlineWidth", Kn / Oe), k("uBorderAlpha", Ze(D.borderAlpha ?? 1));
    const { aim: Hn, mix: Ia } = ge(D);
    k("uLightDir", Math.cos(Hn), Math.sin(Hn)), k("uLightMix", Ia);
    const fn = D.glow ?? dn(E);
    k("uGlow", ((fn == null ? void 0 : fn.x) ?? 0) / Oe, ((fn == null ? void 0 : fn.y) ?? 0) / Oe, ((fn == null ? void 0 : fn.r) ?? 0) / Oe, Math.max(0, (fn == null ? void 0 : fn.amount) ?? 0)), k("uGlowHalo", fn != null && fn.halo ? fn.halo.around === "blob" && mt ? 2 : 1 : 0, Ze(((Ll = fn == null ? void 0 : fn.halo) == null ? void 0 : Ll.amount) ?? 0)), k("uGlowBlob", Ze((fn == null ? void 0 : fn.blob) ?? 1));
    let gn = ht.get(E);
    const Aa = D.lightOf && D.lightOf !== E ? ht.get(D.lightOf) : void 0;
    if (Aa)
      gn = { ...Aa, x: Aa.x + Aa.sx - Aa.bodyX - D.screenX, y: Aa.y + Aa.sy - D.screenY };
    else if (D.pointerLight !== !1) {
      if (!gn) {
        const ua = De(E);
        gn = { glow: { x: 0, v: 0 }, x: 0, y: 0, press: !1, key: !1, free: !!ua && getComputedStyle(ua).pointerEvents === "none", sx: 0, sy: 0, hx: 0, hy: 0, bodyX: 0, blob: null, onBlob: !1 }, ht.set(E, gn);
      }
      gn.sx = D.screenX + D.bodyX, gn.sy = D.screenY, gn.hx = D.hx, gn.hy = D.hy, gn.bodyX = D.bodyX, gn.blob = mt ? { x: mt.x, y: mt.y, hx: mt.hx, hy: mt.hy } : null;
      const Ke = gn.press || ot.id !== -1 && Le(E, gn) && ut(E);
      Ke !== gn.press && (fe = !0, Ke && (gn.x = ot.x - D.screenX, gn.y = ot.y - D.screenY, gn.onBlob = qe(gn) && (Math.abs(ot.x - gn.sx) > gn.hx || Math.abs(ot.y - gn.sy) > gn.hy))), gn.press = Ke;
    }
    const Za = gn ? Xe(gn, D) : null;
    Za ? k("uLight", Za[0] / Oe, Za[1] / Oe, Za[2] / Oe, Za[3]) : k("uLight", 0, 0, 1, 0);
    const Ra = E.button === !0 && _l.on ? we.get(E) : void 0, ri = Ra ? Math.min(Je, Ra.length / ct) : 0;
    k("uNearCount", ri), ri && k("uNearFade", Math.max(0.01, _l.lightFade));
    for (let Ke = 0; Ke < ri; Ke++) {
      const ua = Tt[Ke];
      for (let pn = 0; pn < ua.length; pn++) {
        const Vn = Ke * ct + pn * 4;
        k(ua[pn], Ra[Vn], Ra[Vn + 1], Ra[Vn + 2], Ra[Vn + 3]);
      }
      k(Lt[Ke], Ra[Ke * ct + ct - 2], Ra[Ke * ct + ct - 1]);
    }
    if (Fe && J.sent.length === ze.length && ze.every((Ke, ua) => Ke === J.sent[ua])) return;
    J.sent = ze.slice(), (a.width < Ae || a.height < Ce) && (a.width = Math.max(a.width, Ae), a.height = Math.max(a.height, Ce)), n.viewport(0, 0, Ae, Ce), n.activeTexture(n.TEXTURE0), Ve && tt ? Ve.held = p(Ve.back, tt.back.canvas, !0, bn) : n.bindTexture(n.TEXTURE_2D, (Ve == null ? void 0 : Ve.back.tex) ?? U.back), n.activeTexture(n.TEXTURE1), Ve && (tt != null && tt.front) && Ht ? p(Ve.front, tt.front.canvas, !1) : n.bindTexture(n.TEXTURE_2D, Ht && (Ve == null ? void 0 : Ve.front.tex) || U.front), n.activeTexture(n.TEXTURE2), Zn ? p(Zn.pic, Y.canvas, !0) : n.bindTexture(n.TEXTURE_2D, qt && ((ss = X.get(E)) == null ? void 0 : ss.pic.tex) || U.back), ve();
    const xi = Te && !(mt != null && mt.material) ? Math.max(0, Te.blur ?? 0) * Math.min(1, Math.max(0.05, xn.frostEdge ?? 1)) * ye : 0, Yn = xi >= F.sigma && 4 * D.hx * D.hy * ye * ye >= F.area ? Math.min(F.most, Math.floor(xi / F.texel)) : 0, Ui = Yn >= 2 ? Math.ceil(Ae / Yn) + 1 : 0, Fi = Yn >= 2 ? Math.ceil(Ce / Yn) + 1 : 0;
    if (Yn >= 2 && oe(Ui, Fi)) {
      const Ke = 1 / (Yn * ie.w), ua = 1 / (Yn * ie.h);
      n.activeTexture(n.TEXTURE3), n.bindTexture(n.TEXTURE_2D, U.front), n.bindFramebuffer(n.FRAMEBUFFER, ie.fbo), n.invalidateFramebuffer(n.FRAMEBUFFER, [n.COLOR_ATTACHMENT0]), n.viewport(0, 0, Ui, Fi), n.uniform4f(V, 1, Yn, Ke, ua), n.drawArrays(n.TRIANGLES, 0, 3), n.bindFramebuffer(n.FRAMEBUFFER, null), n.viewport(0, 0, Ae, Ce), n.bindTexture(n.TEXTURE_2D, ie.tex), n.uniform4f(V, 2, Yn, Ke, ua), q = 2;
    } else q && (n.uniform4f(V, 0, 1, 0, 0), q = 0);
    const Qt = en(D, ye, Ae, Ce, ri, !!(fn != null && fn.halo));
    Qt && (n.enable(n.SCISSOR_TEST), n.scissor(Qt.x, Ce - Qt.y - Qt.h, Qt.w, Qt.h)), n.drawArrays(n.TRIANGLES, 0, 3), E.ctx.clearRect(0, 0, Ae, Ce), Qt ? (n.disable(n.SCISSOR_TEST), E.ctx.drawImage(a, Qt.x, a.height - Ce + Qt.y, Qt.w, Qt.h, Qt.x, Qt.y, Qt.w, Qt.h)) : E.ctx.drawImage(a, 0, a.height - Ce, Ae, Ce, 0, 0, Ae, Ce), (Ul = E.drawn) == null || Ul.call(E);
  }, de = /* @__PURE__ */ new Set(), rt = (E) => {
    let A = !1;
    for (const L of [...de])
      L(E) ? A = !0 : de.delete(L);
    return A;
  };
  let dt = !1, Ft = 0;
  const Ue = (E) => {
    const A = Ft ? Math.min((E - Ft) / 1e3, 0.03333333333333333) : 0.016666666666666666;
    Ft = E, dt = rt(A), dt ? requestAnimationFrame(Ue) : Ft = 0;
  }, St = () => {
    dt || !de.size || (dt = !0, requestAnimationFrame(Ue));
  };
  let He = 0, Ne = 0;
  const Ye = (E) => {
    if (He = 0, _e) return;
    const A = Ne ? Math.min((E - Ne) / 1e3, 1 / 30) : 1 / 60;
    Ne = E;
    const L = me.matches, Z = $e.active && !L ? 1 : 0, D = $e.mix;
    $e.mix += (Z - $e.mix) * Math.min(1, A * 6), Math.abs($e.mix - Z) < 2e-3 && ($e.mix = Z);
    const J = $e.moved || $e.mix !== D;
    $e.moved = !1;
    let le = $e.mix !== Z;
    G = H || le, rt(A) && (le = G = !0);
    const ye = [];
    let Ae = Et;
    Et = !1;
    for (const Ce of ke) {
      const Oe = Ce.step(A, L), Te = Jt(Ce, A, L), Fe = Oe || Te, Ve = je(Ce, A, L), tt = Yt(Ce, A, L), Ht = Ve || tt;
      (Fe || Ht) && (le = G = !0);
      const Re = Ce.button === !0;
      if (Re && Ce.visible !== nt.has(Ce) && (Ae = !0), !Ce.visible) continue;
      const bn = Ce.repaint === !0;
      if (Fe || Ht || Ce.dirty || bn || J) {
        const mn = Ce.dirty;
        Ce.dirty = !1, Ce.repaint = !1, Re ? ye.push({ v: Ce, refresh: mn, repaint: Fe || mn || bn }) : pe(Ce, mn, Fe || mn || bn);
      }
    }
    if (ye.length || Ae) {
      const Ce = /* @__PURE__ */ new Map();
      for (const Fe of ye) Ce.set(Fe.v, Fe.v.lens(Fe.refresh));
      const { changed: Oe, regrouped: Te } = Ge(Ce);
      for (const Fe of ye) pe(Fe.v, Fe.refresh, Fe.repaint || Te.has(Fe.v), Ce.get(Fe.v));
      for (const Fe of Oe) Fe.visible && !ye.some((Ve) => Ve.v === Fe) && pe(Fe, !1, Te.has(Fe), Ce.get(Fe));
    }
    if (fe && (le = !0), fe = !1, le) for (const Ce of Q) Ce.busy = !0;
    if (Q.length = 0, H = le, le) Ie();
    else {
      He || (Ne = 0);
      let Ce = !1;
      for (const [Oe, Te] of X)
        Te.busy && (Te.busy = !1, Te.due = !0, Te.at = 0, Oe.repaint = !0, Ce = !0);
      Ce && Ie();
    }
  }, Ie = () => {
    !He && !_e && (He = requestAnimationFrame(Ye));
  }, at = () => {
    for (const E of ke) E.dirty = !0;
    Ie();
  };
  window.addEventListener(
    "pointermove",
    (E) => {
      E.pointerType === "mouse" && ($e.x = E.clientX, $e.y = E.clientY, $e.active = !0, $e.moved = !0, Ie());
    },
    { passive: !0 }
  ), document.documentElement.addEventListener("pointerleave", () => {
    $e.active = !1, $e.moved = !0, Ie();
  }), window.addEventListener(
    "pointerdown",
    (E) => {
      var J;
      if (E.button !== 0 || me.matches || !(E.target instanceof Node) || Gd.has(E)) return;
      let A = null, L = null;
      for (const le of ke) {
        const ye = De(le);
        if (!(le.pull !== !0 || !ye || !ye.contains(E.target) || ye.matches(':disabled, [data-disabled], [aria-disabled="true"]'))) {
          if ((J = Zt.get(le)) != null && J.by) return;
          (!L || L.contains(ye)) && (A = le, L = ye);
        }
      }
      if (!A || !L) return;
      const Z = Vt(A);
      if (!Z.moved) {
        const le = getComputedStyle(L).translate;
        Z.own = !le || le === "none" ? null : le.split(" ");
      }
      const D = un(L, Z);
      Z.by = { id: E.pointerId, x: E.clientX, y: E.clientY, nowX: E.clientX, nowY: E.clientY, cx: D.x, cy: D.y, lastX: D.x, lastY: D.y, size: Math.max(L.offsetWidth, L.offsetHeight) }, Z.driftX = Z.driftY = 0, A.held = !0, Ie();
    },
    { passive: !0, capture: !0 }
  ), window.addEventListener(
    "pointermove",
    (E) => {
      var A;
      for (const L of Zt.values())
        ((A = L.by) == null ? void 0 : A.id) === E.pointerId && (L.by.nowX = E.clientX, L.by.nowY = E.clientY, Ie());
    },
    { passive: !0, capture: !0 }
  );
  const Tn = (E) => {
    var A;
    for (const [L, Z] of Zt)
      ((A = Z.by) == null ? void 0 : A.id) === E.pointerId && (hn(L, Z), Ie());
  };
  window.addEventListener("pointerup", Tn, { passive: !0, capture: !0 }), window.addEventListener("pointercancel", Tn, { passive: !0, capture: !0 });
  const En = () => {
    $e.moved = !0, Ie();
  };
  window.addEventListener(
    "pointermove",
    (E) => {
      E.pointerId === ot.id && (ot.x = E.clientX, ot.y = E.clientY, ot.over = E.target, En());
    },
    { passive: !0, capture: !0 }
  ), window.addEventListener(
    "pointerdown",
    (E) => {
      E.button !== 0 || Gd.has(E) || (ot.x = E.clientX, ot.y = E.clientY, ot.over = E.target, ot.id = E.pointerId, En());
    },
    { passive: !0, capture: !0 }
  );
  const pt = (E) => {
    if (E.pointerId === ot.id) {
      ot.id = -1;
      for (const A of ht.values()) A.press = !1;
      En();
    }
  };
  window.addEventListener("pointerup", pt, { passive: !0, capture: !0 }), window.addEventListener("pointercancel", pt, { passive: !0, capture: !0 }), window.addEventListener(
    "pointerdown",
    (E) => {
      if (E.button !== 0 || Gd.has(E) || !(E.target instanceof Node)) return;
      const A = E.target instanceof Element ? E.target.closest(gt) : null, L = A && !A.matches('[data-disabled], [aria-disabled="true"]') ? A : null;
      let Z = null, D = null;
      for (const le of ke) {
        const ye = De(le);
        !ye || ye.matches(':disabled, [data-disabled], [aria-disabled="true"]') || (le.button === !0 ? !(le.pressArea ?? ye).contains(E.target) : !L || le.choices === !1 || !le.visible || !ye.contains(L)) || (!D || D.contains(ye)) && (Z = le, D = ye);
      }
      const J = Z && Nt(Z, E.clientX, E.clientY, Z.button === !0 ? void 0 : L ?? void 0);
      J && (J.by = E.pointerId);
    },
    { passive: !0, capture: !0 }
  );
  const Un = (E) => {
    for (const A of wt.values())
      A.by === E.pointerId && (A.by = -1, Ie());
  };
  window.addEventListener("pointerup", Un, { passive: !0, capture: !0 }), window.addEventListener("pointercancel", Un, { passive: !0, capture: !0 });
  const jn = (E) => {
    if (E.key !== " " && E.key !== "Enter") return;
    const A = E.type === "keydown";
    if (A && E.repeat) return;
    if (!A) {
      for (const ye of wt.values()) ye.key = !1;
      return Ie();
    }
    const L = document.activeElement;
    if (!L) return;
    const Z = L.closest(gt), D = Z && !Z.matches('[data-disabled], [aria-disabled="true"]') ? Z : null;
    let J = null, le = null;
    for (const ye of ke) {
      const Ae = De(ye);
      if (!(!Ae || Ae.matches(':disabled, [data-disabled], [aria-disabled="true"]')))
        if (ye.button === !0) {
          if (!L.contains(ye.canvas)) continue;
          const Ce = Nt(ye);
          Ce && (Ce.key = !0);
        } else D && ye.choices !== !1 && ye.visible && Ae.contains(D) && (!le || le.contains(Ae)) && (J = ye, le = Ae);
    }
    if (J && D) {
      const ye = D.getBoundingClientRect(), Ae = Nt(J, ye.left + ye.width / 2, ye.top + ye.height / 2, D);
      Ae && (Ae.key = !0);
    }
    Ie();
  };
  window.addEventListener("keydown", jn, !0), window.addEventListener("keyup", jn, !0), window.addEventListener(
    "focusout",
    () => {
      for (const E of wt.values()) E.key = !1;
      Ie();
    },
    !0
  );
  const yn = (E) => {
    if (E.key !== " " && E.key !== "Enter") return;
    const A = E.type === "keydown";
    if (A && E.repeat) return;
    const L = document.activeElement;
    for (const [Z, D] of ht) {
      const J = A && !D.free && !!L && L.contains(Z.canvas);
      J && !D.key && !D.press && (D.x = D.bodyX, D.y = 0), D.key = J;
    }
    Ie();
  };
  return window.addEventListener("keydown", yn, !0), window.addEventListener("keyup", yn, !0), window.addEventListener(
    "focusout",
    () => {
      for (const E of ht.values()) E.key = !1;
      Ie();
    },
    !0
  ), new MutationObserver(at).observe(document.documentElement, {
    attributes: !0,
    attributeFilter: ["class", "data-theme", "style"]
  }), new MutationObserver(at).observe(document.body, { attributes: !0, attributeFilter: ["data-theme"], subtree: !0 }), window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", at), window.addEventListener("resize", at, { passive: !0 }), a.addEventListener("webglcontextlost", () => {
    _e = !0;
    for (const E of ke)
      E.lost(), E.ctx.clearRect(0, 0, E.canvas.width, E.canvas.height);
    for (const [E, A] of Zt) {
      const L = De(E);
      E.held = !1, L && A.moved && (L.style.translate = ""), L && A.scaled && (L.style.scale = "");
    }
    Zt.clear(), St(), Qu = void 0;
  }), {
    add: (E) => {
      ke.add(E), Et = !0, Ie();
    },
    remove: (E) => {
      ke.delete(E), ht.delete(E), wt.delete(E), E.button === !0 && (Et = !0, Ie()), we.delete(E), nt.delete(E), E.near = void 0;
      const A = Zt.get(E);
      if (A) {
        Zt.delete(E), E.held = !1;
        const D = De(E);
        D && A.moved && (D.style.translate = ""), D && A.scaled && (D.style.scale = "");
      }
      const L = X.get(E);
      L && (X.delete(E), clearTimeout(L.timer), n.deleteTexture(L.pic.tex));
      const Z = B.get(E);
      Z && (B.delete(E), n.deleteTexture(Z.back.tex), n.deleteTexture(Z.front.tex));
    },
    wake: Ie,
    light: (E, A) => {
      E.button === !0 || A != null && A.press ? Nt(E, void 0, void 0, void 0, A == null ? void 0 : A.on, (A == null ? void 0 : A.press) === !0 && E.button !== !0, A == null ? void 0 : A.brief) : Nt(E, void 0, void 0, (A == null ? void 0 : A.on) ?? De(E) ?? void 0, void 0, !1, A == null ? void 0 : A.brief);
    },
    lit: (E) => {
      var A, L;
      return (((A = wt.get(E)) == null ? void 0 : A.glow.x) ?? 0) > 4e-3 || (((L = ht.get(E)) == null ? void 0 : L.glow.x) ?? 0) > 4e-3;
    },
    drive: (E) => (de.add(E), _e ? St() : Ie(), () => void de.delete(E)),
    resolveColor: xt
  };
}
let Qu;
function mo() {
  return typeof window > "u" ? null : (Qu === void 0 && (Qu = Fw()), Qu);
}
const x1 = 1.08, Hw = 1.04, w1 = 0.08, qw = 6, Gw = 0.25, E1 = /* @__PURE__ */ new WeakMap(), S1 = 0.16, M1 = 0.15, Nu = { x: 24, y: 20 }, Ks = { amount: 0.5, in: 30, out: 5, even: 4, back: 12 }, Ku = { after: 120, apart: 50 };
let T1 = 0, ny = 0;
function jw(a, n) {
  const l = () => {
    const s = Math.max(T1, ny + Ku.after) - performance.now();
    if (s > 0) return a(window.setTimeout(l, s));
    T1 = performance.now() + Ku.apart, a(0), n();
  };
  a(window.setTimeout(l, Ku.after));
}
const jd = 24, Xd = 128, Xw = `
${Nw}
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
function gh(a, n) {
  if (Object.is(a, n)) return !0;
  if (Array.isArray(a) && Array.isArray(n)) return a.length === n.length && a.every((o, f) => gh(o, n[f]));
  if (!be.isValidElement(a) || !be.isValidElement(n) || a.type !== n.type || a.key !== n.key) return !1;
  const l = a.props, s = n.props;
  for (const o of /* @__PURE__ */ new Set([...Object.keys(l), ...Object.keys(s)])) {
    const f = l[o], d = s[o];
    if (o === "children") {
      if (!gh(f, d)) return !1;
    } else if ((o === "icon" || (f === null || typeof f != "object") && typeof f != "function" || (d === null || typeof d != "object") && typeof d != "function") && !Object.is(f, d) && !(typeof f == "function" && typeof d == "function"))
      return !1;
  }
  return !0;
}
function $u({ children: a }) {
  const [n, l] = be.useState({ look: a, turn: 0 }), s = Array.isArray(a);
  if (!s && !gh(n.look, a) && l({ look: a, turn: n.turn + 1 }), s) return /* @__PURE__ */ re.jsx(re.Fragment, { children: a.map((o, f) => /* @__PURE__ */ re.jsx($u, { children: o }, f)) });
  if (n.turn === 0 || a === null || a === void 0 || typeof a == "boolean") return /* @__PURE__ */ re.jsx(re.Fragment, { children: a });
  if (typeof a == "string" || typeof a == "number") {
    const o = String(a);
    return /* @__PURE__ */ re.jsxs(re.Fragment, { children: [
      /* @__PURE__ */ re.jsx("span", { "aria-hidden": !0, children: Array.from(o, (f, d) => /* @__PURE__ */ re.jsx("span", { "data-glass-letter": "", style: { "--glass-c": d }, children: f }, d)) }, n.turn),
      /* @__PURE__ */ re.jsx("span", { className: "sr-only", children: o })
    ] });
  }
  return /* @__PURE__ */ re.jsx("span", { "data-glass-in": "", style: { display: "inline-flex" }, children: a }, n.turn);
}
function ay() {
  return /* @__PURE__ */ re.jsx("style", { href: "liquid-glass", precedence: "default", children: Xw });
}
function Lh({
  material: a = "clear",
  droplet: n = "none",
  tint: l = 0.6,
  blur: s = 0,
  backdrop: o,
  live: f = !1,
  slack: d = 0,
  except: h,
  trigger: m,
  disabled: g = !1,
  swell: y = !0,
  pulse: p,
  pulseHold: b,
  pull: S = !0,
  restHeight: M,
  optics: T
}) {
  const w = be.useRef(null), R = be.useRef(n);
  R.current = n;
  const C = Math.max(0, typeof d == "number" ? d : d.x ?? 0), O = Math.max(0, typeof d == "number" ? d : d.y ?? 0), _ = typeof d == "object" && !!d.fixedWidth, B = be.useRef({ tint: l, blur: s, optics: T, restHeight: M });
  B.current = { tint: l, blur: s, optics: T, restHeight: M };
  const Y = be.useRef(null);
  be.useEffect(() => {
    var G;
    return (G = Y.current) == null ? void 0 : G.call(Y);
  }, [n, l, s, T, M]);
  const Q = be.useRef(null), X = be.useRef(b);
  X.current = b;
  const he = be.useRef(null), Se = be.useRef(n);
  be.useEffect(() => {
    var H;
    const G = Se.current;
    Se.current = n, G !== n && G !== "none" && n !== "none" && ((H = he.current) == null || H.call(he));
  }, [n]);
  const K = be.useRef(p);
  return be.useEffect(() => {
    var G;
    Object.is(K.current, p) || (K.current = p, (G = Q.current) == null || G.call(Q));
  }, [p]), be.useEffect(() => {
    const G = w.current, H = G == null ? void 0 : G.parentElement, U = G == null ? void 0 : G.getContext("2d"), te = g ? null : mo();
    if (!G || !H || !U || !te) return;
    const F = a === "clear";
    let V = 0, q = 0, ie = !1, oe = null, Pe = null, I = [1, 1, 1], ze = [
      [1, 1, 1],
      [1, 1, 1]
    ], z = null, ee = 1, k = null, Me = !1, ve = 1, Be = !1, ke = !1, me = !1, _e = !1, We = !1;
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
    }, _t = { x: 0, v: 0 }, Mt = { x: 0, v: 0 }, xt = { x: 0, v: 0 }, $e = { x: 1, v: 0 }, ot = { x: 0, v: 0 };
    let ht = [];
    const fe = [], De = (Ge, Bt, Pt, $t) => {
      const Ot = `${Bt.toFixed(1)}|${Pt.toFixed(3)}|${$t.toFixed(3)}`;
      if (fe[Ge] === Ot) return;
      fe[Ge] = Ot;
      const en = ht[Ge].el.style;
      en.setProperty("--glass-drop-x", `${Bt.toFixed(1)}px`), en.setProperty("--glass-drop-size", Pt.toFixed(3)), en.setProperty("--glass-drop-out", $t.toFixed(3));
    };
    let qe = 0, Le = 0;
    const ut = [];
    let je = 0, gt = 0, wt = 0, yt = !1;
    const Nt = () => {
      yt = !1, _e ? (Mt.v += Nu.x, xt.v += Nu.y) : wt = S1;
    };
    let Yt = 0, dn = 0, Zt = "", Vt = "", un = "";
    const hn = (Ge) => {
      Zt !== Ge && (Zt = Ge, Ge ? H.style.setProperty("--glass-bend", Ge) : H.style.removeProperty("--glass-bend"));
    }, Jt = () => 1 + 2 * qw / Math.max(V, 1), ge = {
      canvas: G,
      ctx: U,
      dirty: !0,
      visible: !1,
      // What this glass is, for the light of a press (see GLOW in engine.ts): one that swells is a
      // button and takes the flash of a press; one that holds still (a card) is a surface.
      button: y,
      // A button is pulled after the pointer that holds it (PULL); glass that holds still (a card) is not.
      pull: S && y,
      grow: 1,
      step: (Ge, Bt) => {
        if (Bt) {
          _t.x = Mt.x = xt.x = _t.v = Mt.v = xt.v = 0, ot.x = ie && R.current === "apart" ? 1 : 0, ot.v = 0;
          for (const Ie of ut)
            Ie.x = ot.x, Ie.v = 0;
          return je = ot.x ? 0 : 1, dn = _e ? 1 : 0, gt = wt = Yt = 0, yt = !1, hn(""), $e.x = 1, ge.grow = 1, ve !== 1 && (ge.dirty = !0), ve = 1, !1;
        }
        const Pt = gt > 0;
        gt = Math.max(0, gt - Ge);
        const $t = wt > 0;
        wt = Math.max(0, wt - Ge);
        const Ot = _e || Pt || $t ? 1 : 0, en = me || y && ge.held === !0 || Pt, pe = en ? Math.min(x1, Jt()) : Ot ? Math.min(Hw, Jt()) : 1, de = pa(_t, en ? 1 : 0, Fa.press, Ge), rt = pa(Mt, Ot, Fa.hoverX, Ge), dt = pa(xt, Ot, Fa.hoverY, Ge), Ft = pa($e, pe, Fa.press, Ge), Ue = R.current === "apart" && ge.visible && !me, St = ht.length > 0;
        let He = ie ? pa(ot, Ue ? 1 : 0, St ? Ue ? Fa.budBody : Fa.budIn : Ue ? Fa.dropletOut : Fa.dropletIn, Ge) : !1;
        Le = St && Ue ? Le + Ge : 0;
        for (let Ie = 0; Ie < ht.length; Ie++) {
          const at = Ue && Le >= Ni.wait + (Ie ? Ni.lead + (Ie - 1) * Ni.stagger : 0);
          (pa(ut[Ie] ?? (ut[Ie] = { x: 0, v: 0 }), at ? 1 : 0, at ? Fa.budOut : Fa.budIn, Ge) || Ue && !at) && (He = !0);
        }
        je = Ze(je + (Ue ? -1 : 1) * Ge * 12), yt && (Ue || ot.x < M1) && Nt(), Yt = Ze(Yt + ((Pt ? 1 : 0) - Yt) * Math.min(1, Ge * (Pt ? Ks.in : Ks.out))), !Pt && Yt < 4e-3 && (Yt = 0), dn = Ze(dn + (Ot - dn) * Math.min(1, Ge * (Ot > dn ? Ks.even : Ks.back)));
        const Ne = Yt * Ks.amount * 2 * w1;
        hn(Yt ? `${(1 + Ne * (Mt.x - dn) * q / Math.max(V, 1)).toFixed(4)} ${(1 + Ne * (xt.x - dn)).toFixed(4)}` : ""), ge.grow = $e.x;
        const Ye = 1 - ve > 4e-3;
        return ve = Ye ? ve + (1 - ve) * Math.min(1, Ge * 14) : 1, de || rt || dt || Ft || He || Pt || $t || yt || Yt > 0 || Ye || F && f && ge.visible;
      },
      lens: (Ge) => {
        var Zn, na, Rt, Dt;
        if (Ge) {
          V = H.offsetWidth, q = H.offsetHeight;
          const sn = getComputedStyle(H), Sn = (bt) => bt.endsWith("%") ? Math.min(V, q) * parseFloat(bt) / 100 : parseFloat(bt) || 0, An = Sn(sn.borderTopLeftRadius);
          oe = An >= Math.min(V, q) / 2 - 0.5 ? null : An;
          const Fn = [An, Sn(sn.borderTopRightRadius), Sn(sn.borderBottomRightRadius), Sn(sn.borderBottomLeftRadius)];
          Pe = oe !== null && Fn.some((bt) => Math.abs(bt - An) > 0.01) ? Fn : null;
          const cn = ie, Xn = R.current === "none" ? [] : [...H.children].filter((bt) => bt.hasAttribute("data-glass-drop"));
          ie = Xn.length > 0, ht = Xn.length > 1 ? Xn.map((bt) => ({ x: bt.offsetLeft + H.clientLeft + bt.offsetWidth / 2 - V / 2, y: bt.offsetTop + H.clientTop + bt.offsetHeight / 2 - q / 2, r: bt.offsetWidth / 2, el: bt })).sort((bt, mt) => bt.x - mt.x).slice(0, 4) : [], fe.length = 0, qe = ht.length ? Math.max(0, V / 2 - (ht[0].x - ht[0].r - Math.max(0, ht[1].x - ht[1].r - ht[0].x - ht[0].r))) : 0, ie !== cn && te.wake();
          const Wt = te.resolveColor(hc(H.parentElement));
          if (I = [Wt[0], Wt[1], Wt[2]], F) {
            const bt = B.current.optics, mt = 0.2126 * I[0] + 0.7152 * I[1] + 0.0722 * I[2], zt = (bt == null ? void 0 : bt.tintColor) || getComputedStyle(H).getPropertyValue("--glass-tint").trim() || (mt > 0.5 ? "" : ((Zn = bt == null ? void 0 : bt.dark) == null ? void 0 : Zn.tintColor) ?? ""), Xt = zt ? te.resolveColor(zt) : null, xn = Xt ? [Xt[0], Xt[1], Xt[2]] : mt > 0.5 ? [1, 1, 1] : [0, 0, 0], Qn = 0.2126 * xn[0] + 0.7152 * xn[1] + 0.0722 * xn[2] > 0.5 ? "light" : "dark";
            H.dataset.glassTone !== Qn && (H.dataset.glassTone = Qn), Me = Qn === "dark", ze = [xn, xn];
            const On = Me ? { ...bt, ...bt == null ? void 0 : bt.dark } : bt, Rn = On != null && On.borderColor && (On.borderAlpha ?? 0) > 0 ? te.resolveColor(On.borderColor) : null;
            z = Rn ? [[Rn[0], Rn[1], Rn[2]], [Rn[0], Rn[1], Rn[2]]] : null, ee = Rn ? Ze(((On == null ? void 0 : On.borderAlpha) ?? 0) * Rn[3]) : 1;
            const Kn = ((On == null ? void 0 : On.outlineAlpha) ?? 0) > 0 ? te.resolveColor((On == null ? void 0 : On.outlineColor) || "#000000") : null;
            k = Kn ? { color: [Kn[0], Kn[1], Kn[2]], alpha: Ze(((On == null ? void 0 : On.outlineAlpha) ?? 0) * Kn[3]) } : null, ve = 1, ke = !0;
          } else {
            const bt = "glassReady" in H.dataset, mt = H.style.transition;
            H.style.transition = "none", bt && delete H.dataset.glassReady;
            const zt = getComputedStyle(H), Xt = te.resolveColor(zt.backgroundColor), xn = zt.borderTopStyle === "solid" && parseFloat(zt.borderTopWidth) || 0, Qn = te.resolveColor(zt.borderTopColor), On = zt.backgroundImage !== "none" || zt.borderTopStyle !== "solid" && zt.borderTopStyle !== "none";
            bt && (H.dataset.glassReady = "", getComputedStyle(H).backgroundColor), H.style.transition = mt;
            const Rn = Zr(I, [Xt[0], Xt[1], Xt[2]], Xt[3]), Kn = xn > 0 && Qn[3] > 0.02 ? Zr(Rn, [Qn[0], Qn[1], Qn[2]], Qn[3]) : null;
            Be = On || Xt[3] < 0.02 && !Kn;
            const Hn = ke ? Zr(ze[0], ze[1], ve) : Rn, Ia = ke && z ? Zr(z[0], z[1], ve) : Kn ?? Rn, fn = ke && (Hn.some((gn, Aa) => Math.abs(gn - Rn[Aa]) > 4e-3) || !!z != !!Kn);
            ze = [Hn, Rn], z = Kn ? [Ia, Kn] : null, ve = fn ? 0 : 1, ke = !0, fn && te.wake();
          }
        }
        if (V < 2 || q < 2) return null;
        if (Be)
          return We && (We = !1, delete H.dataset.glassReady), null;
        const Bt = Ze(_t.x, -0.12, 1.15), Pt = Math.max(0.5, $e.x), $t = Nn(1, Math.min(x1, Jt()), Bt) / Pt, Ot = q * w1 / Pt, en = ht.length > 0, pe = ie ? Ze(ot.x, 0, en ? 1.2 : 1.06) : 0, de = en ? qe * pe : q * (1 + Gw) * pe, rt = Math.max(1, B.current.restHeight ?? q), dt = q / 2 * $t + Ot * xt.x, Ft = (V / 2 - q / 2) * $t + Ot * Nn(Mt.x - xt.x, Mt.x * 0.5, Li(0, 0.15, pe)), Ue = en ? Math.ceil((ht[ht.length - 1].x - (V / 2 - qe)) * Ni.overshoot) + 2 : 0, St = Math.max(V / 2 * $t + Ot * Mt.x, !en && pe > 1e-3 ? Ft + dt : 0), He = ((na = ge.pulled) == null ? void 0 : na.sx) ?? 1, Ne = ((Rt = ge.pulled) == null ? void 0 : Rt.sy) ?? 1, Ye = He === 1 && Ne === 1 ? 0 : Math.max(V, q) <= Gn.smallUntil ? Gn.smallStretchMax : Gn.stretchMax, Ie = y ? Math.ceil(ty(q) / 4) + 3 : 0, at = B.current.optics, Tn = ((at == null ? void 0 : at.shadow) ?? 1) > 0, En = (y ? 34 : 34 * 0.6) * Math.max(0.05, (at == null ? void 0 : at.shadowSoftness) ?? 1) * 1.5, pt = ((y ? 22 : 22 * 0.5) * Math.max(0, (at == null ? void 0 : at.shadowOffset) ?? 1) * 1.6 + En) / eo, Un = Tn && ((at == null ? void 0 : at.shadowSoftness) ?? 1) > 1 ? Math.ceil(rt * En / eo) + 8 : 0, jn = (at == null ? void 0 : at.bendMode) !== "bezel" ? 0 : at.bendDepth === void 0 ? Math.min(0.3 * Math.min(V, q), 36) : Ze(at.bendDepth) * Math.min(V, q) / 2, yn = jn > 0 ? { depth: jn, bend: ((at == null ? void 0 : at.refraction) ?? 2) * 0.5 * jn, zoom: at == null ? void 0 : at.zoom, split: 0.2 * Math.max(0, (at == null ? void 0 : at.dispersion) ?? 0.6), shine: at == null ? void 0 : at.rimShine } : void 0, E = yn && yn.bend < 0 ? Math.ceil(-yn.bend) + 2 : 0, A = Math.max(8, Math.ceil(St * (1 + Ye) - V / 2 + 2), Ie, Ue, Un, E), L = Math.max(10, Math.ceil(dt * (1 + Ye) - q / 2 + 2), Ie, Math.ceil(Un / 3), E), Z = Math.max(Tn ? Math.round(rt * Math.max(0.8, pt + 0.08) + 4) + (Un ? 8 : 0) : L, E), D = L + (C > 0 || O > 0 ? (jd - (Math.ceil(q) + L + Z) % jd) % jd : 0), J = C > 0 && !_ ? (Xd - (Math.ceil(V) + 2 * A) % Xd) % Xd : 0, le = `${A + V / 2}px ${D + q / 2}px`, ye = He === 1 && Ne === 1 ? "" : `${(1 / He).toFixed(6)} ${(1 / Ne).toFixed(6)}`;
        (ye !== Vt || ye && le !== un) && (G.style.transformOrigin = un = le, G.style.scale = Vt = ye);
        const Ae = H.getBoundingClientRect(), Ce = Ze(_t.x), Oe = rt / eo, Te = Nn(eo * 0.42, 62, Ce), Fe = oe === null ? 999 : oe * (dt / (q / 2)), Ve = Pe ? Pe.map((sn) => sn * (dt / (q / 2))) : void 0, { tint: tt, blur: Ht, optics: Re } = B.current, bn = Math.max(Ze((Re == null ? void 0 : Re.light) ?? 1, 0, 3), 1e-4), mn = q * 0.34 * Ne * Li(0, 0.15, pe) * (1 - Li(0.8, 1, pe)), rn = Math.hypot(dt * Ne, de * $t * He / 2) - dt * Ne, qt = en ? ht.flatMap((sn, Sn) => {
          var Wt;
          const An = Math.min(((Wt = ut[Sn]) == null ? void 0 : Wt.x) ?? 0, 1 + Ni.overshoot), Fn = Nn(Ni.seed, 1, Li(0, Math.min(1, Ni.grown + Sn * Ni.grownStep), An)), cn = Nn(Nn(ht[0].x, sn.x, Ze(Ni.from)), sn.x, An);
          if (De(Sn, cn - sn.x, Fn, Ze(An)), An <= 1e-3) return [];
          const Xn = rt * Ni.softness * Li(0, 0.15, An) * (1 - Li(0.8, 1, An));
          return [{ x: cn, y: sn.y, r: sn.r * Fn, k: Xn * (1 - 0.6 * je) }];
        }) : void 0;
        return {
          // The canvas is placed against the padding box; the glass is measured on the border box.
          left: -A - H.clientLeft,
          top: -D - H.clientTop,
          width: V + 2 * A + J,
          height: q + D + Z,
          unit: Oe,
          cx: A + V / 2,
          cy: D + q / 2,
          hx: ((V / 2 - de / 2) * $t + Ot * Mt.x) * He,
          hy: dt * Ne,
          radius: Fe,
          corners: Ve,
          bodyX: -de / 2 * $t * He,
          droplets: qt,
          droplet: !en && pe > 1e-3 ? {
            x: Ft * He,
            r: dt * Ne,
            k: Nn(mn, Math.min(mn, 4 * rn), je)
          } : void 0,
          // Shading bands deeper than a square corner would meet in diagonal seams: the bevel
          // stays within the corner, and the bend keeps the depth it has on a pill.
          bevel: (oe === null ? Te : Math.min(Te, Fe / Oe * 1.2)) * Math.max(0.05, (Re == null ? void 0 : Re.bevel) ?? 1),
          band: oe === null || ie ? void 0 : Te * 0.35 * Math.max(0.05, (Re == null ? void 0 : Re.bendDepth) ?? 1),
          shadow: 0.12 * Nn(0.55, 1, Ce) * Math.max(0, (Re == null ? void 0 : Re.shadow) ?? 1) / bn,
          shadowSoftness: 34 * Nn(0.6, 1, Ce) * Math.max(0.05, (Re == null ? void 0 : Re.shadowSoftness) ?? 1),
          shadowOffset: 22 * Nn(0.5, 1, Ce) * Math.max(0, (Re == null ? void 0 : Re.shadowOffset) ?? 1),
          shadowFlush: Re == null ? void 0 : Re.shadowFlush,
          strength: bn,
          tune: Re && {
            rim: Re.rim,
            rimWidth: Re.rimWidth,
            fresnel: Re.fresnel,
            inner: Re.inner,
            reflection: Re.reflection,
            caustic: Re.caustic,
            mirror: Re.mirror,
            bendCurve: Re.bendCurve,
            bendDepth: Re.bendDepth,
            saturation: Re.saturation,
            frostEdge: Re.frostEdge
          },
          color: Zr(ze[0], ze[1], ve),
          border: z ? Zr(z[0], z[1], ve) : void 0,
          borderAlpha: F ? ee : void 0,
          borderWidth: F ? Re == null ? void 0 : Re.borderWidth : void 0,
          outline: F && k ? { ...k, width: Math.max(0, (Re == null ? void 0 : Re.outlineWidth) ?? 1) } : void 0,
          surface: I,
          edgeClear: 0.2,
          cursorLight: (Re == null ? void 0 : Re.cursorLight) ?? !0,
          pointerLight: !0,
          // What the rim of clear glass mirrors: the page around it. Tinted glass mirrors nothing.
          reflection: F ? {
            height: rt,
            live: f,
            paint: (sn, Sn) => {
              const An = H.getBoundingClientRect(), Fn = { left: An.left + (An.width - V) / 2 - A, top: An.top + (An.height - q) / 2 - D, width: V + 2 * A + J, height: q + D + Z };
              ey(sn, (o ? H.closest(o) : null) ?? document.body, Fn, Sn, {
                skip: (cn) => cn === H || cn.hasAttribute("data-glass-skip") || !!h && cn.matches(h),
                onStale: Je
              });
            }
          } : void 0,
          refraction: F ? {
            paint: (sn) => {
              sn.translate(A, D);
              const Sn = Bw(I), An = Sn !== ce.fill;
              ce.fill = Sn, sn.fillStyle = Sn, sn.fillRect(-A, -D, V + 2 * A + J, q + D + Z);
              const Fn = (o ? H.closest(o) : null) ?? document.body, cn = H.getBoundingClientRect(), Xn = cn.left + (cn.width - V) / 2, Wt = cn.top + (cn.height - q) / 2, bt = sn.canvas, mt = `${bt.width}:${bt.height}:${Math.round(Xn * 2)}:${Math.round(Wt * 2)}:${Math.round(scrollX)}:${Math.round(scrollY)}`, zt = performance.now();
              ce.ctx || (ce.ctx = ce.canvas.getContext("2d"));
              const Xt = { left: Xn - A, top: Wt - D, right: Xn + V + A, bottom: Wt + q + Z }, xn = Xn - ce.lx + scrollX - ce.sx, Qn = Wt - ce.ly + scrollY - ce.sy, On = ce.pinned.filter((Qt) => {
                const $n = Qt.getBoundingClientRect();
                return $n.width > 0 && $n.height > 0 && $n.right > Xt.left && $n.left < Xt.right && $n.bottom > Xt.top && $n.top < Xt.bottom;
              }), Rn = scrollX === ce.sx && scrollY === ce.sy ? On.every((Qt) => ce.painted.includes(Qt)) : ce.rigid && !On.length && !ce.pins.some((Qt) => Qt.right > xn - A && Qt.left < xn + V + A && Qt.bottom > Qn - D && Qt.top < Qn + q + Z), Kn = !f && Rn && ce.size === `${bt.width}:${bt.height}` && Math.abs(xn) < 0.05 && Math.abs(Qn) < 0.05, Hn = sn.getTransform(), Ia = mt !== ce.key, fn = !f && ce.ex + ce.ey > 0 && Rn && Hn.a === ce.a && Hn.d === ce.d && xn - A > ce.box.left - 0.05 && Qn - D > ce.box.top - 0.05 && xn + V + A < ce.box.right + 0.05 && Qn + q + Z < ce.box.bottom + 0.05, gn = ce.scrolled;
              ce.scrolled = !1, ce.near !== ge.near && (ce.near = ge.near, ce.stale = !0);
              const Aa = zt - ce.at > (f ? 12 : 120), Za = Kn && gn, Ra = !!ce.ctx && (ce.stale || (fn ? An : Ia && !Kn || Aa && !Za));
              if (clearTimeout(ce.timer), ce.timer = 0, ce.ctx && Ra) {
                ce.stale = !1, ce.key = mt, ce.at = zt, ce.size = `${bt.width}:${bt.height}`, ce.lx = Xn, ce.ly = Wt, ce.sx = scrollX, ce.sy = scrollY;
                const Qt = f ? 0 : C, $n = f ? 0 : O, wi = Math.round(Qt * Hn.a), si = Math.round($n * Hn.d);
                ce.ex = wi, ce.ey = si, ce.a = Hn.a, ce.d = Hn.d, ce.e = Hn.e, ce.f = Hn.f, ce.box = { left: -A - Qt, top: -D - $n, right: V + A + Qt, bottom: q + Z + $n };
                const kl = { left: Xt.left - Qt, top: Xt.top - $n, right: Xt.right + Qt, bottom: Xt.bottom + $n };
                (ce.canvas.width !== bt.width + 2 * wi || ce.canvas.height !== bt.height + 2 * si) && (ce.canvas.width = bt.width + 2 * wi, ce.canvas.height = bt.height + 2 * si);
                const Ha = ce.ctx;
                Ha.setTransform(1, 0, 0, 1, 0, 0), Ha.clearRect(0, 0, ce.canvas.width, ce.canvas.height), Ha.setTransform(Hn.a, Hn.b, Hn.c, Hn.d, Hn.e + wi, Hn.f + si);
                const da = { pinned: [], touched: !1, loose: !1 };
                dc(Ha, Fn, {
                  origin: { left: Xn, top: Wt },
                  region: kl,
                  // (What is pinned to the viewport is pictured where the glass itself is, not in the room around it.)
                  pinnedIn: Xt,
                  skip: (Oa) => {
                    var Wn;
                    return Oa === H || Oa.hasAttribute("data-glass-skip") || !!((Wn = ge.near) != null && Wn.includes(Oa)) || !!h && Oa.matches(h);
                  },
                  onStale: () => {
                    ce.stale = !0, ge.dirty = !0, te.wake();
                  },
                  found: da
                }), ce.pinned = da.pinned, ce.rigid = !da.loose, ce.painted = [], ce.pins = [];
                for (const Oa of da.touched ? da.pinned : []) {
                  const Wn = Oa.getBoundingClientRect();
                  Wn.width > 0 && Wn.height > 0 && Wn.right > Xt.left && Wn.left < Xt.right && Wn.bottom > Xt.top && Wn.top < Xt.bottom && (ce.painted.push(Oa), ce.pins.push({ left: Wn.left - Xn, top: Wn.top - Wt, right: Wn.right - Xn, bottom: Wn.bottom - Wt }));
                }
              }
              sn.save(), sn.setTransform(1, 0, 0, 1, 0, 0);
              const ri = fn && !Ra, xi = ri ? -Math.round(ce.ex + ce.a * xn + ce.e - Hn.e) : -ce.ex, Yn = ri ? -Math.round(ce.ey + ce.d * Qn + ce.f - Hn.f) : -ce.ey;
              sn.drawImage(ce.canvas, xi, Yn), sn.restore(), (ri ? !Kn || !gn && zt - ce.at > Ku.after : Za && Aa && !Ra) && jw(
                (Qt) => ce.timer = Qt,
                () => {
                  ce.stale = !0, ge.repaint = !0, te.wake();
                }
              );
              const Ui = `${bt.width}:${bt.height}:${xi}:${Yn}`, Fi = Ui !== ce.read;
              return ce.read = Ui, ri && Fi && (ny = zt), Ra || An || Fi;
            },
            refract: Nn(44, 37, Ce) * Math.max(0, (Re == null ? void 0 : Re.refraction) ?? 1),
            magnify: Math.max(0, (Re == null ? void 0 : Re.magnify) ?? 0),
            dispersion: Math.max(0, (Re == null ? void 0 : Re.dispersion) ?? 0.12),
            blurCenter: Math.max(0, (Re == null ? void 0 : Re.clearBlur) ?? 0.35),
            blurEdge: Math.max(0, (Re == null ? void 0 : Re.clearBlurEdge) ?? 2.2),
            frost: Ze(Me ? ((Dt = Re == null ? void 0 : Re.dark) == null ? void 0 : Dt.tint) ?? tt : tt),
            blur: Ht,
            blurMix: Re == null ? void 0 : Re.frostMix,
            radial: (Re == null ? void 0 : Re.bendMode) === "radial" ? 0.065 * Math.max(0, (Re == null ? void 0 : Re.refraction) ?? 1) : void 0,
            bezel: yn
          } : void 0,
          screenX: Ae.left + Ae.width / 2,
          screenY: Ae.top + Ae.height / 2,
          // The host's scale on screen (its own and its ancestors'), without a pull's stretch, which the canvas undoes.
          scale: Ae.width / Math.max(V * He, 1e-3)
        };
      },
      drawn: () => {
        We || (We = !0, H.dataset.glassReady = "");
      },
      lost: () => {
        delete H.dataset.glassReady, ge.grow = 1;
      }
    }, Xe = () => H.matches(":disabled, [aria-disabled='true']"), Je = () => {
      ge.dirty = !0, te.wake();
    };
    Y.current = Je, he.current = () => {
      !y || H.matches(":disabled") || (ie && R.current === "merged" && ot.x >= M1 ? yt = !0 : Nt(), Je());
    }, Q.current = () => {
      !y || H.matches(":disabled") || (_e && (Mt.v += Nu.x, xt.v += Nu.y), gt = Math.max(0, X.current ?? S1), te.light(ge), Je());
    }, E1.set(H, () => {
      te.light(ge), Je();
    });
    const Tt = () => E1.delete(H), Lt = () => {
      !y || Xe() || (me = !0, te.wake());
    }, ct = () => {
      me = !1, te.wake();
    }, et = (Ge) => {
      !y || Ge.pointerType !== "mouse" || Xe() || (_e = !0, Je());
    }, ue = () => {
      me = !1, _e = !1, Je();
    }, we = (m ? H.closest(m) : null) ?? H;
    we !== H && (ge.pressArea = we), we.addEventListener("pointerdown", Lt), we.addEventListener("pointerup", ct), we.addEventListener("pointercancel", ct), we.addEventListener("pointerenter", et), we.addEventListener("pointerleave", ue);
    const nt = new IntersectionObserver(([Ge]) => {
      ge.visible = Ge.isIntersecting, Je();
    });
    nt.observe(H);
    const Et = new ResizeObserver(Je);
    Et.observe(H), H.addEventListener("glass-measure", Je);
    const At = new MutationObserver(Je);
    At.observe(H, {
      childList: !0,
      attributes: !0,
      attributeFilter: ["class", "disabled", "aria-pressed", "aria-checked", "aria-selected", "aria-expanded", "data-state"]
    });
    const Ut = (Ge) => {
      const Bt = Ge.target instanceof Element ? Ge.target : null;
      if (!Bt) ce.scrolled = !0;
      else if (Bt.contains(H)) ce.stale = !0;
      else {
        const Pt = Bt.getBoundingClientRect(), $t = G.getBoundingClientRect();
        if (!(Pt.right > $t.left && Pt.left < $t.right && Pt.bottom > $t.top && Pt.top < $t.bottom)) return;
      }
      ge.repaint = !0, te.wake();
    };
    return F && addEventListener("scroll", Ut, { passive: !0, capture: !0 }), te.add(ge), () => {
      te.remove(ge), clearTimeout(ce.timer), U.clearRect(0, 0, G.width, G.height), nt.disconnect(), Et.disconnect(), H.removeEventListener("glass-measure", Je), At.disconnect(), removeEventListener("scroll", Ut, { capture: !0 }), we.removeEventListener("pointerdown", Lt), we.removeEventListener("pointerup", ct), we.removeEventListener("pointercancel", ct), we.removeEventListener("pointerenter", et), we.removeEventListener("pointerleave", ue), delete H.dataset.glassReady, delete H.dataset.glassTone, H.style.removeProperty("--glass-bend");
      for (const Ge of ht) for (const Bt of ["--glass-drop-x", "--glass-drop-size", "--glass-drop-out"]) Ge.el.style.removeProperty(Bt);
      G.style.scale = "", Y.current = null, Q.current = null, he.current = null, Tt();
    };
  }, [a, o, f, C, O, _, h, m, g, y, S]), /* @__PURE__ */ re.jsxs(re.Fragment, { children: [
    /* @__PURE__ */ re.jsx(ay, {}),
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
}, Yw = 120, Vw = `#version 300 es
in vec2 aPos;
out vec2 vUV;
void main() {
  vUV = aPos * 0.5 + 0.5;
  vUV.y = 1.0 - vUV.y;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`, Pw = `#version 300 es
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
}`, Bu = 0.19;
function Iw(a, n, l, s) {
  const o = (h) => h * a * Math.exp(-h / l) + n * Math.exp(-2 * h / l);
  if (a * l / Math.E + n * Math.exp(-96 / l) < Bu) return 0;
  if (o(s) >= Bu) return s;
  let f = Math.min(l, s);
  if (o(f) < Bu) return f;
  let d = s;
  for (let h = 0; h < 24; h++) {
    const m = (f + d) / 2;
    o(m) >= Bu ? f = m : d = m;
  }
  return d;
}
let Qr;
function iy() {
  if (Qr !== void 0) return Qr;
  Qr = null;
  const a = document.createElement("canvas"), n = a.getContext("webgl2", { alpha: !0, premultipliedAlpha: !0, antialias: !1 }), l = document.createElement("canvas"), s = l.getContext("2d");
  if (!n || !s) return null;
  const o = (y, p) => {
    const b = n.createShader(y);
    return b ? (n.shaderSource(b, p), n.compileShader(b), b) : null;
  }, f = o(n.VERTEX_SHADER, Vw), d = o(n.FRAGMENT_SHADER, Pw), h = n.createProgram();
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
    ai == null || ai.end(), Qr = null;
  }), Qr = { canvas: a, gl: n, at: g, tex: null, tw: 0, th: 0, picture: l, ctx: s }, Qr;
}
let ai = null;
function Zw(a, n, l, s) {
  if (!Qw()) return null;
  const o = mo(), f = iy();
  if (!o || !f) return null;
  const { canvas: d, gl: h, at: m, picture: g, ctx: y } = f, p = Math.max(120, n.span ?? Ma.span), b = p * Ma.reach, S = Math.max(0, Math.floor(a.x - b)), M = Math.max(0, Math.ceil(n.above ?? 0), Math.floor(a.y - b)), T = Math.min(innerWidth, Math.ceil(a.x + b)), w = Math.min(innerHeight, Math.ceil(a.y + b)), R = T - S, C = w - M;
  if (R < 8 || C < 8) return null;
  const O = Math.min(2, devicePixelRatio || 1), _ = (ai == null ? void 0 : ai.gather) ?? 0;
  ai == null || ai.end();
  const B = (k) => {
    var Me;
    return k.hasAttribute("data-glass-skip") || !!((Me = n.skip) != null && Me.call(n, k));
  };
  let Y = !1;
  const Q = () => {
    Y = !1, y.setTransform(O, 0, 0, O, 0, 0), y.fillStyle = hc(document.body), y.fillRect(0, 0, R, C), dc(y, document.body, { origin: { left: S, top: M }, region: { left: S, top: M, right: T, bottom: w }, skip: B, onStale: () => void (Y = !0) }), h.texSubImage2D(h.TEXTURE_2D, 0, 0, 0, h.RGBA, h.UNSIGNED_BYTE, g), h.generateMipmap(h.TEXTURE_2D);
  }, X = () => document.getAnimations().some((k) => {
    var Be;
    if (k.playState !== "running") return !1;
    const Me = (Be = k.effect) == null ? void 0 : Be.target;
    if (!Me) return !1;
    for (let ke = Me; ke; ke = ke.parentElement) if (B(ke)) return !1;
    const ve = Me.getBoundingClientRect();
    return ve.width > 0 && ve.height > 0 && ve.right > S && ve.left < T && ve.bottom > M && ve.top < w;
  });
  g.width = Math.round(R * O), g.height = Math.round(C * O), d.width = g.width, d.height = g.height, d.style.left = `${S}px`, d.style.top = `${M}px`, d.style.width = `${R}px`, d.style.height = `${C}px`, h.viewport(0, 0, d.width, d.height), h.activeTexture(h.TEXTURE0), !f.tex || f.tw !== g.width || f.th !== g.height ? (f.tex && h.deleteTexture(f.tex), f.tex = h.createTexture(), h.bindTexture(h.TEXTURE_2D, f.tex), h.texParameteri(h.TEXTURE_2D, h.TEXTURE_WRAP_S, h.CLAMP_TO_EDGE), h.texParameteri(h.TEXTURE_2D, h.TEXTURE_WRAP_T, h.CLAMP_TO_EDGE), h.texParameteri(h.TEXTURE_2D, h.TEXTURE_MAG_FILTER, h.LINEAR), h.texParameteri(h.TEXTURE_2D, h.TEXTURE_MIN_FILTER, h.LINEAR_MIPMAP_LINEAR), h.texStorage2D(h.TEXTURE_2D, Math.floor(Math.log2(Math.max(g.width, g.height))) + 1, h.RGBA8, g.width, g.height), f.tw = g.width, f.th = g.height) : h.bindTexture(h.TEXTURE_2D, f.tex), Q();
  let he = performance.now();
  const Se = Ze(p / 600, 0.25, 1), K = 0.5 * b / Math.sqrt(Ma.tight);
  h.uniform2f(m.uRes, R, C), h.uniform1f(m.uDpr, O), h.uniform2f(m.uO, a.x - S, a.y - M), h.uniform1f(m.uSpan, p), h.uniform1f(m.uReach, b), h.uniform1f(m.uScale, Se), h.uniform1f(m.uWidth, K);
  const G = Ma.pull, H = Ma.falloff * p, U = (n.haze ?? Ma.haze) * Se;
  h.uniform2f(m.uLean, G, Ma.falloff), h.uniform4f(m.uWave, n.haze ?? Ma.haze, Ma.crest, Ma.trough, Ma.wake), h.uniform1f(m.uSplit, Ma.split);
  const te = n.keep && parseFloat(getComputedStyle(n.keep).borderTopLeftRadius) || 0;
  let F = "";
  const V = () => {
    var ve;
    const k = (ve = n.keep) == null ? void 0 : ve.getBoundingClientRect(), Me = k ? `${k.left},${k.top},${k.width},${k.height}` : "";
    !k || Me === F || (F = Me, h.uniform4f(m.uKeep, k.left + k.width / 2 - S, k.top + k.height / 2 - M, k.width / 2, k.height / 2), h.uniform1f(m.uKeepR, Math.min(k.width / 2, k.height / 2, te)));
  };
  h.uniform4f(m.uKeep, 0, 0, 0, 0), h.uniform1f(m.uKeepR, 0), V();
  const q = performance.now();
  let ie = !1, oe = () => {
  };
  const Pe = () => {
    ie || (ie = !0, oe(), removeEventListener("scroll", I, { capture: !0 }), removeEventListener("resize", Pe), d.remove(), ai === ze && (ai = null));
  }, I = () => {
    s != null && s() || Pe();
  }, ze = { end: Pe, gather: _ };
  ai = ze;
  let z = !0;
  const ee = () => {
    var ce;
    if (ie) return !1;
    const k = performance.now();
    s != null && s() || (Y ? Q() : k - he >= Yw && (he = k, X() && Q())), (ce = n.keep) != null && ce.isConnected && !(s != null && s()) && V();
    const Me = l(k - q, _, b);
    if (!Me)
      return Pe(), !1;
    ze.gather = Me.gather;
    const ve = Me.ring > 0 ? b : Iw(Math.abs(Me.gather) * G, Math.abs(Me.haze) * U, H, b);
    if (ve <= 0)
      return z || (z = !0, h.clearColor(0, 0, 0, 0), h.clear(h.COLOR_BUFFER_BIT)), !0;
    z = !1, h.uniform1f(m.uGather, Me.gather), h.uniform1f(m.uHaze, Me.haze), h.uniform1f(m.uFront, Me.front), h.uniform1f(m.uRing, Me.ring), h.clearColor(0, 0, 0, 0), h.clear(h.COLOR_BUFFER_BIT);
    const Be = Math.max(0, Math.floor((a.x - S - ve - 1) * O)), ke = Math.min(d.width, Math.ceil((a.x - S + ve + 1) * O)), me = Math.max(0, Math.floor((a.y - M - ve - 1) * O)), _e = Math.min(d.height, Math.ceil((a.y - M + ve + 1) * O)), We = ke - Be < d.width || _e - me < d.height;
    return We && (h.enable(h.SCISSOR_TEST), h.scissor(Be, d.height - _e, Math.max(0, ke - Be), Math.max(0, _e - me))), h.drawArrays(h.TRIANGLES, 0, 3), We && h.disable(h.SCISSOR_TEST), !0;
  };
  return addEventListener("scroll", I, { capture: !0, passive: !0 }), addEventListener("resize", Pe), h.clearColor(0, 0, 0, 0), h.clear(h.COLOR_BUFFER_BIT), document.body.appendChild(d), oe = o.drive(ee), { end: Pe, canvas: d };
}
function Qw() {
  return typeof window > "u" || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches ? !1 : !!mo() && !!iy();
}
const A1 = 2;
function Kw(a, n = {}) {
  let l = 0, s = 0, o = 0, f = 0, d = !1;
  const h = Zw(
    a,
    n,
    (m, g, y) => ({ gather: l, haze: s, front: o * y, ring: f }),
    () => d
  );
  return h && {
    lean: (m, g = m) => {
      l = Ze(m, 0, A1), s = Ze(g);
    },
    ripple: (m, g) => {
      o = Ze(m), f = Ze(g, 0, A1);
    },
    still: () => void (d = !0),
    end: h.end,
    canvas: h.canvas
  };
}
const R1 = {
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
function $w(a) {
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
    palette: R1.colorful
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
    palette: R1.green,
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
function ly(a) {
  return a.anticipation + Math.max(a.travel * 0.6, a.linger + a.rimFade, a.linger + a.hairlineLinger + a.hairlineFade, a.particleLife);
}
function Uh(a, n, l, s) {
  const o = (f, d, h) => {
    const m = 1 - f;
    return 3 * m * m * f * d + 3 * m * f * f * h + f * f * f;
  };
  return (f) => {
    if (f <= 0) return 0;
    if (f >= 1) return 1;
    let d = 0, h = 1;
    for (let m = 0; m < 24; m++) {
      const g = (d + h) / 2;
      o(g, a, l) < f ? d = g : h = g;
    }
    return o((d + h) / 2, n, s);
  };
}
const ry = Uh(0.22, 1, 0.36, 1);
let $s = [0.22, 1, 0.36, 1], C1 = ry;
function Ww(a) {
  const n = a.easeX1 ?? 0.22, l = a.easeY1 ?? 1, s = a.easeX2 ?? 0.36, o = a.easeY2 ?? 1;
  return n === 0.22 && l === 1 && s === 0.36 && o === 1 ? ry : ((n !== $s[0] || l !== $s[1] || s !== $s[2] || o !== $s[3]) && ($s = [n, l, s, o], C1 = Uh(Math.min(Math.max(n, 0), 1), l, Math.min(Math.max(s, 0), 1), o)), C1);
}
const _1 = Uh(0.42, 0, 0.58, 1), Ta = (a, n, l) => {
  const s = Math.min(Math.max((l - a) / (n - a), 0), 1);
  return s * s * (3 - 2 * s);
};
function sy() {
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
const ac = 60, Jw = 1.4, e3 = 0.22, t3 = 0.5, n3 = 100, a3 = 0.45, i3 = 0.2, l3 = 0.55;
function r3(a, n, l, s, o, f, d) {
  const h = ly(o), m = Math.min(Math.max(a, 0), 1) * h, g = m - o.anticipation, y = Ta(0, Math.max(o.anticipation, 1e-3), m), p = Math.min(Math.max(g / o.travel, 0), 1), b = Ww(o)(p), S = o.type === "center", M = o.type === "horizontal", T = S ? 1 : Jw, w = n.x + n.w / 2, R = n.y + n.h / 2, C = Math.min(n.w, n.h) / 2, O = M ? n.h : n.w, _ = S ? 0 : Math.max(0, O / 2 - C), B = M ? Math.PI / 2 : 0, Y = Math.cos(B), Q = Math.sin(B);
  let X = 0;
  const he = X * O / 2 * o.orientation, Se = X * o.orientation * a3, K = B + Se, G = Ta(0, 0.45, b), H = Math.cos(K), U = Math.sin(K);
  let te = 0;
  for (let ee = 0; ee < 4; ee++) {
    const k = (ee & 1 ? l : 0) - w - he * Y, Me = (ee & 2 ? s : 0) - R - he * Q;
    te = Math.max(te, Math.hypot((H * k + U * Me) * T, -U * k + H * Me));
  }
  const F = te + (o.swell + ac) * T, V = 1 - Ta(i3, l3, p), q = C + Math.max(o.launchGap, 0), ie = g < 0 ? q + o.inhale * (1 - y) : q + (F + n3 - q) * b, oe = Math.min(t3 * Math.max(o.gatherGlow, 0), 1), Pe = C - o.rimSoftness, I = te + (o.rimSoftness + o.swell) * T, ze = d ?? sy(), z = Ta(0, 0.1, b);
  return ze.ox = w + he * z * Y, ze.oy = R + he * z * Q, ze.tilt = B + Se * z, ze.spine = _ * (1 - G), ze.radius = ie, ze.moved = b, ze.squash = 1 + (T - 1) * Ta(0, 0.5, b), ze.time = m, ze.energy = Ta(0, 0.05, p) * V, ze.swell = o.swell * Ta(0, 0.3, b), ze.width = l, ze.height = s, ze.gravity = o.pull * y * (1 - Ta(0, e3, g)), ze.glow = g < 0 ? oe * y : (oe + (1 - oe) * Ta(0, 0.07, p)) * V, ze.clearRadius = Pe + (I - Pe) * _1((g - o.linger) / Math.max(o.rimFade, 0.01)), ze.hairClearRadius = Pe + (I - Pe) * _1((g - o.linger - o.hairlineLinger) / Math.max(o.hairlineFade, 0.01)), ze.rim = o.rimStrength * Ta(0, 0.1, p) * (1 - Ta(0.9, 1, m / h)), ze.sparkle = Ta(0, Math.max(o.anticipation, 1e-3) * 0.35, m), ze.flying = Math.max(g, 0), ze.launched = g > 0, ze.hasCleared = ie > F, ze.ring = S, ze.sideways = M, ze.hold = S ? C : 0, ze;
}
const is = 7, s3 = new Float32Array(is * 3), Yd = (a, n, l) => {
  const s = Math.sin(a * n + l) * 43758.5453;
  return s - Math.floor(s);
};
function o3(a, n, l, s, o) {
  const f = Math.max(n / 2 - s, 0), d = Math.max(l / 2 - s, 0), h = 4 * (f + d + 0.5 * Math.PI * s), m = s3;
  for (let g = 0; g < is; g++) {
    const y = Yd(g, 12.9898, 1.3), p = Yd(g, 78.233, 4.1), b = Yd(g, 39.425, 2.7), S = h * (g + 0.35 * y) / is + a * (-22 + 44 * p) * (1 + 2 * o), M = h / is * (0.2 + 0.25 * b), T = (0.25 + 0.3 * o) * Math.sin(a * (1.1 + 1.2 * y) * (1 + o) + g * 2.4);
    m[g * 3] = S, m[g * 3 + 1] = M, m[g * 3 + 2] = (0.2 + 2.6 * p) * (1 + T);
  }
  return m;
}
const u3 = 0.22, c3 = 0.3, ku = (a, n, l) => {
  const s = Math.sin(a * 12.9898 + n * 78.233 + l * 37.719) * 43758.5453;
  return s - Math.floor(s);
};
function f3(a) {
  const n = [];
  for (let l = 0; l < Math.round(a.particleCount); l++) {
    const s = l + 1, o = (d) => s * d % 1, f = o(0.5497004779);
    n.push({
      index: s,
      column: (o(0.7548776662) * 2 - 1) * 0.92,
      heading: o(0.7548776662) * 2 * Math.PI,
      pace: 0.35 + 0.72 * Math.sqrt(o(0.8191725134)),
      drift: 15 + 50 * o(0.6710436067),
      sway: 3 + 11 * o(0.4142135624),
      swayRate: 2.5 + 3.5 * o(0.7320508076),
      twinkleRate: 8 + 12 * o(0.2360679775),
      phase: o(0.6180339887) * 2 * Math.PI,
      life: a.particleLife * (0.4 + 0.6 * o(0.6457513111)),
      size: a.particleSize * (0.55 + 0.45 * f * f),
      brightness: 0.3 + 0.7 * o(0.6055512755),
      hop: 0.16 + 0.14 * o(0.1231056256),
      hopOffset: o(0.472135955)
    });
  }
  return n;
}
function d3(a, n, l, s, o = { x: 0, y: 0, a: 0 }) {
  const f = 0.5 + 0.5 * Math.sin(n.time * a.twinkleRate + a.phase), d = a.brightness * (0.7 + 0.3 * f), h = Math.min(Math.max(s.particleSpread, 0), 1), m = l.x + l.w / 2, g = l.y + l.h / 2;
  if (!n.launched) {
    const O = n.time / a.hop + a.hopOffset, _ = Math.floor(O), B = O - _, Y = Ta(0, 0.25, B) * (1 - Ta(0.55, 1, B)), Q = 1 - Ta(s.anticipation * 0.75, s.anticipation, n.time), X = n.sparkle * Y * Q * d * s.gatherDots;
    if (n.ring) {
      const ze = ku(a.index, _, 1) * 2 * Math.PI, z = Math.min(l.w, l.h) / 2 + s.particleGap + s.particleFlight, k = z + Math.max(s.particleReach - z, 0) * ku(a.index, _, 2) - s.particleFlight * B * B;
      return o.x = m + Math.cos(ze) * k, o.y = g + Math.sin(ze) * k, o.a = X, o;
    }
    const he = (n.sideways ? l.h : l.w) / 2, Se = (n.sideways ? l.w : l.h) / 2, K = (ku(a.index, _, 1) * 2 - 1) * (he + 24), G = s.particleGap + s.particleFlight, H = G + Math.max(s.particleReach - G, 0) * ku(a.index, _, 2), U = Math.min(l.w, l.h) / 2, te = Se + H, F = Math.min(Math.max(K, -he + U), he - U), V = n.sideways ? m + te : m + K, q = n.sideways ? g + K : g - te, ie = (n.sideways ? m + Se : m + F) - V, oe = (n.sideways ? g + F : g - Se) - q, Pe = Math.max(Math.hypot(ie, oe), 1), I = s.particleFlight * B * B;
    return o.x = V + ie / Pe * I, o.y = q + oe / Pe * I, o.a = X, o;
  }
  const p = (1 - Ta(a.life * 0.55, a.life, n.flying)) * d, b = a.sway * Math.sin(a.swayRate * n.flying + a.phase) * Math.min(n.flying / 0.25, 1);
  if (n.ring) {
    const O = Math.min(l.w, l.h) / 2, _ = O + ((n.radius - O) * a.pace + a.drift * n.flying) * h, B = Math.cos(a.heading), Y = Math.sin(a.heading);
    return o.x = n.ox + B * _ - Y * b, o.y = n.oy + Y * _ + B * b, o.a = p, o;
  }
  const S = Math.min(l.w, l.h) / 2, M = 1 + u3 * n.moved * a.pace * h, T = a.column * (n.sideways ? l.h : l.w) / 2 * M + b, w = (S + (n.radius - S) * a.pace * h) * (1 - c3 * a.column * a.column) + a.drift * n.flying * h, R = Math.cos(n.tilt), C = Math.sin(n.tilt);
  return o.x = n.ox + R * T + C * w, o.y = n.oy + C * T - R * w, o.a = p, o;
}
function Vd(a) {
  const n = (m) => {
    const g = m / 255;
    return g <= 0.04045 ? g / 12.92 : Math.pow((g + 0.055) / 1.055, 2.4);
  }, [l, s, o] = [n(a[0]), n(a[1]), n(a[2])], f = Math.cbrt(0.4122214708 * l + 0.5363325363 * s + 0.0514459929 * o), d = Math.cbrt(0.2119034982 * l + 0.6806995451 * s + 0.1073969566 * o), h = Math.cbrt(0.0883024619 * l + 0.2817188376 * s + 0.6299787005 * o);
  return [0.2104542553 * f + 0.793617785 * d - 0.0040720468 * h, 1.9779984951 * f - 2.428592205 * d + 0.4505937099 * h, 0.0259040371 * f + 0.7827717662 * d - 0.808675766 * h];
}
const Pd = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`, h3 = `#version 300 es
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
}`, m3 = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform float uLod;
out vec4 outColor;
void main() { outColor = textureLod(uTex, vUv, uLod); }`, g3 = `#version 300 es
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
uniform vec3 uLumps[${is}];
out vec4 outColor;

const float coverZone = ${ac.toFixed(1)};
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
  for (int i = 0; i < ${is}; i++) {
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
}`, p3 = `#version 300 es
in vec3 aDot;
uniform vec2 uSize;
uniform float uPoint;
out float vA;
void main() {
  vec2 clip = vec2(aDot.x / uSize.x * 2.0 - 1.0, 1.0 - aDot.y / uSize.y * 2.0);
  gl_Position = vec4(clip, 0.0, 1.0);
  gl_PointSize = uPoint;
  vA = aDot.z;
}`, v3 = `#version 300 es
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
function z1(a, n, l) {
  const s = a.createShader(n);
  if (a.shaderSource(s, l), a.compileShader(s), !a.getShaderParameter(s, a.COMPILE_STATUS))
    throw new Error(`${n === a.VERTEX_SHADER ? "vertex" : "fragment"} shader: ${a.isContextLost() ? "context lost" : a.getShaderInfoLog(s)}`);
  return s;
}
function Lu(a, n, l) {
  const s = a.createProgram();
  if (a.attachShader(s, z1(a, a.VERTEX_SHADER, n)), a.attachShader(s, z1(a, a.FRAGMENT_SHADER, l)), a.bindAttribLocation(s, 0, "aPos"), a.bindAttribLocation(s, 0, "aDot"), a.linkProgram(s), !a.getProgramParameter(s, a.LINK_STATUS)) throw new Error(a.getProgramInfoLog(s) || "link");
  const o = /* @__PURE__ */ new Map();
  return { p: s, loc: (d) => (o.has(d) || o.set(d, a.getUniformLocation(s, d)), o.get(d)) };
}
const y3 = ["uC0", "uC1", "uC2", "uR0", "uR1", "uR2"], ir = 7;
function O1(a) {
  const n = a;
  return {
    w: n.naturalWidth || n.videoWidth || n.displayWidth || n.width || 1,
    h: n.naturalHeight || n.videoHeight || n.displayHeight || n.height || 1
  };
}
class b3 {
  constructor(n, l = {}) {
    ia(this, "gl");
    ia(this, "quad");
    ia(this, "dots");
    ia(this, "main");
    ia(this, "blur");
    ia(this, "copy");
    ia(this, "dot");
    ia(this, "screens", { content: null, revealed: null });
    ia(this, "blank", null);
    ia(this, "sizePt", { w: 1, h: 1 });
    ia(this, "farBlur", -1);
    /* Reused every frame, so a wave allocates nothing as it plays. */
    ia(this, "field", new Float32Array(19));
    ia(this, "dotsSize", 0);
    ia(this, "pal", new Float32Array(27));
    ia(this, "palKey", null);
    ia(this, "ahead", new Float32Array(3));
    ia(this, "behind", new Float32Array(3));
    ia(this, "alpha");
    ia(this, "ok");
    /** A scratch target per size, kept for the next blur. */
    ia(this, "scratches", /* @__PURE__ */ new Map());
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
    this.main = Lu(s, Pd, g3), this.blur = Lu(s, Pd, h3), this.copy = Lu(s, Pd, m3), this.dot = Lu(s, p3, v3), this.quad = s.createBuffer(), s.bindBuffer(s.ARRAY_BUFFER, this.quad), s.bufferData(s.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), s.STATIC_DRAW), this.dots = s.createBuffer();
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
  texture(n, l, s, o = !1) {
    const f = this.gl, d = f.createTexture();
    return f.bindTexture(f.TEXTURE_2D, d), f.pixelStorei(f.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), s ? f.texImage2D(f.TEXTURE_2D, 0, f.RGBA, f.RGBA, f.UNSIGNED_BYTE, s) : f.texImage2D(f.TEXTURE_2D, 0, f.RGBA, n, l, 0, f.RGBA, f.UNSIGNED_BYTE, null), f.texParameteri(f.TEXTURE_2D, f.TEXTURE_MIN_FILTER, o ? f.LINEAR_MIPMAP_LINEAR : f.LINEAR), f.texParameteri(f.TEXTURE_2D, f.TEXTURE_MAG_FILTER, f.LINEAR), f.texParameteri(f.TEXTURE_2D, f.TEXTURE_WRAP_S, f.CLAMP_TO_EDGE), f.texParameteri(f.TEXTURE_2D, f.TEXTURE_WRAP_T, f.CLAMP_TO_EDGE), o && f.generateMipmap(f.TEXTURE_2D), d;
  }
  target(n, l) {
    const s = this.gl, o = this.texture(n, l), f = s.createFramebuffer();
    return s.bindFramebuffer(s.FRAMEBUFFER, f), s.framebufferTexture2D(s.FRAMEBUFFER, s.COLOR_ATTACHMENT0, s.TEXTURE_2D, o, 0), { tex: o, fb: f, w: n, h: l };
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
  blurred(n, l, s, o, f) {
    const d = this.gl, h = l / this.sizePt.w, m = o * h, g = Math.max(1, Math.round(m / 5)), y = Math.max(1, Math.round(l / g)), p = Math.max(1, Math.round(s / g));
    let b = f;
    (!b || b.w !== y || b.h !== p) && (this.drop(b), b = this.target(y, p));
    const S = this.scratch(y, p);
    d.viewport(0, 0, y, p), d.bindFramebuffer(d.FRAMEBUFFER, b.fb), d.activeTexture(d.TEXTURE0), d.bindTexture(d.TEXTURE_2D, n), d.useProgram(this.copy.p), d.uniform1i(this.copy.loc("uTex"), 0), d.uniform1f(this.copy.loc("uLod"), Math.log2(g)), this.quadDraw(this.copy);
    const M = m / g;
    return d.useProgram(this.blur.p), d.uniform1i(this.blur.loc("uTex"), 0), d.uniform1f(this.blur.loc("uSigma"), Math.max(M, 0.01)), d.bindFramebuffer(d.FRAMEBUFFER, S.fb), d.bindTexture(d.TEXTURE_2D, b.tex), d.uniform2f(this.blur.loc("uStep"), 1 / y, 0), this.quadDraw(this.blur), d.bindFramebuffer(d.FRAMEBUFFER, b.fb), d.bindTexture(d.TEXTURE_2D, S.tex), d.uniform2f(this.blur.loc("uStep"), 0, 1 / p), this.quadDraw(this.blur), d.bindFramebuffer(d.FRAMEBUFFER, null), b;
  }
  scratch(n, l) {
    const s = `${n}x${l}`;
    let o = this.scratches.get(s);
    return o || (o = this.target(n, l), this.scratches.set(s, o)), o;
  }
  /** A screen — any picture WebGL can read, drawn at the backing resolution —
        with its blurred copies. `widthPt` × `heightPt` is the wave's area.
  
        With only the content given, both sides of the wave show it, as both
        sides of the app's wave show the same morphing view; give the revealed
        screen too and the wave carries one into the other. Called again while
        a screen changes: the textures are refilled in place. */
  setScreen(n, l, s, o, f = "content") {
    if (!this.ok) return;
    const d = this.gl, { w: h, h: m } = O1(n);
    this.sizePt.w = l, this.sizePt.h = s;
    let g = this.screens[f];
    g && (g.w !== h || g.h !== m) && (this.dropScreen(g), g = null), g ? (d.bindTexture(d.TEXTURE_2D, g.sharp), d.pixelStorei(d.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), d.texImage2D(d.TEXTURE_2D, 0, d.RGBA, d.RGBA, d.UNSIGNED_BYTE, n), d.generateMipmap(d.TEXTURE_2D)) : g = { sharp: this.texture(h, m, n, !0), near: null, far: null, w: h, h: m }, g.near = this.blurred(g.sharp, g.w, g.h, ir, g.near), g.far = this.blurred(g.sharp, g.w, g.h, Math.max(o, ir), g.far), this.screens[f] = g, this.farBlur = o;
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
  patchScreen(n, l, s, o) {
    if (!this.ok) return;
    const f = this.screens[n];
    if (!f) return;
    const { w: d, h } = O1(l);
    if (s < 0 || o < 0 || s + d > f.w || o + h > f.h) return;
    const m = this.gl;
    m.bindTexture(m.TEXTURE_2D, f.sharp), m.pixelStorei(m.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), m.texSubImage2D(m.TEXTURE_2D, 0, s, o, m.RGBA, m.UNSIGNED_BYTE, l), m.generateMipmap(m.TEXTURE_2D);
  }
  /** Remakes a screen's blurred copies from its sharp one, after patches. */
  reblur(n) {
    if (!this.ok) return;
    const l = this.screens[n];
    l && (l.near = this.blurred(l.sharp, l.w, l.h, ir, l.near), l.far = this.blurred(l.sharp, l.w, l.h, Math.max(this.farBlur, ir), l.far));
  }
  /** Remake the far copies when the style's blur radius moves. */
  setBlur(n) {
    if (!(!this.ok || n === this.farBlur)) {
      this.farBlur = n;
      for (const l of [this.screens.content, this.screens.revealed])
        l && (l.far = this.blurred(l.sharp, l.w, l.h, Math.max(n, ir), l.far));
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
  render(n, l, s, o, f = {}) {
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
      const B = _ < 3 ? d : h, Y = B ? _ % 3 === 0 ? B.sharp : _ % 3 === 1 ? B.near.tex : B.far.tex : b;
      m.activeTexture(m.TEXTURE0 + _), m.bindTexture(m.TEXTURE_2D, Y), m.uniform1i(p.loc(y3[_]), _);
    }
    m.uniform2f(p.loc("uSize"), this.sizePt.w, this.sizePt.h), m.uniform2f(p.loc("uPx"), g, y);
    const S = !!n;
    if (m.uniform1i(p.loc("uLive"), S ? 1 : 0), !n) {
      m.uniform1i(p.loc("uRevealed"), 0), this.quadDraw(p);
      return;
    }
    const M = d ? Math.min(Math.max(f.gain ?? 1, 0), 1) : 0, T = n.energy * M, w = n.gravity * M, R = this.field;
    R[0] = n.ox, R[1] = n.oy, R[2] = n.spine, R[3] = n.radius, R[4] = n.squash, R[5] = n.time, R[6] = T, R[7] = n.swell, R[8] = n.width, R[9] = n.height, R[10] = w, R[11] = n.glow, R[12] = n.clearRadius, R[13] = n.rim, R[14] = n.tilt, R[15] = n.ring ? 1 : 0, R[16] = n.hold, R[17] = n.launched ? 1 : 0, R[18] = n.hairClearRadius, m.uniform1fv(p.loc("uF"), R);
    const C = T > 0;
    m.uniform1i(p.loc("uContent"), n.hasCleared ? 0 : 1), m.uniform1i(p.loc("uRevealed"), n.launched ? 1 : 0), m.uniform1i(p.loc("uLens"), C || w > 0 ? 1 : 0), m.uniform1i(p.loc("uSame"), f.same || h === d ? 1 : 0), m.uniform1i(p.loc("uRound"), f.round ? 1 : 0), m.uniform1f(p.loc("uFloor"), Math.min(Math.max(f.floor ?? (this.alpha ? 0 : 1), 0), 1)), m.uniform1f(p.loc("uRelease"), Math.max(f.release ?? 0, 0)), m.uniform1f(p.loc("uAmplitude"), l.amplitude), m.uniform1f(p.loc("uLensWidth"), l.lensWidth), m.uniform1f(p.loc("uAberration"), l.aberration), m.uniform1f(p.loc("uBlur"), C ? Math.max(l.blur, ir) : 0), m.uniform1f(p.loc("uBlurAhead"), l.blurAhead), m.uniform1f(p.loc("uBlurBehind"), l.blurBehind), m.uniform1f(p.loc("uNear"), ir);
    const O = Math.min(l.palette.colors.length, 9);
    if (this.palKey !== l.palette) {
      this.palKey = l.palette;
      for (let _ = 0; _ < O; _++) this.pal.set(Vd(l.palette.colors[_]), _ * 3);
      this.ahead.set(Vd(l.palette.ahead)), this.behind.set(Vd(l.palette.behind));
    }
    if (m.uniform3fv(p.loc("uPal"), this.pal), m.uniform1i(p.loc("uPalCount"), Math.max(O, 1)), m.uniform3fv(p.loc("uAhead"), this.ahead), m.uniform3fv(p.loc("uBehind"), this.behind), m.uniform1f(p.loc("uLead"), l.lead), m.uniform1f(p.loc("uTail"), l.tail), m.uniform1f(p.loc("uStrength"), l.strength), m.uniform1f(p.loc("uRimWidth"), l.rimWidth), m.uniform1f(p.loc("uRimSoftness"), l.rimSoftness), m.uniform1f(p.loc("uCorner"), l.cornerRadius), m.uniform1f(p.loc("uUneven"), l.rimUnevenness), m.uniform1f(p.loc("uPulse"), l.rimPulse), m.uniform1f(p.loc("uHairW"), l.hairlineWidth), m.uniform1f(p.loc("uHairO"), l.hairlineOpacity), m.uniform1f(p.loc("uHairWhite"), l.hairlineWhite), m.uniform3fv(p.loc("uLumps"), s), this.quadDraw(p), o && o.count > 0) {
      const _ = this.dot;
      m.enable(m.BLEND), m.blendFunc(m.ONE, m.ONE_MINUS_SRC_ALPHA), m.useProgram(_.p), m.uniform2f(_.loc("uSize"), this.sizePt.w, this.sizePt.h);
      const B = g / this.sizePt.w;
      m.uniform1f(_.loc("uScale"), B), m.uniform1f(_.loc("uPoint"), Math.ceil((l.particleSize + 1) * B) + 2), m.bindBuffer(m.ARRAY_BUFFER, this.dots), this.dotsSize < o.data.length && (m.bufferData(m.ARRAY_BUFFER, o.data.byteLength, m.DYNAMIC_DRAW), this.dotsSize = o.data.length), m.bufferSubData(m.ARRAY_BUFFER, 0, o.data, 0, o.count * 3), m.enableVertexAttribArray(0), m.vertexAttribPointer(0, 3, m.FLOAT, !1, 0, 0), m.drawArrays(m.POINTS, 0, o.count), m.disable(m.BLEND);
    }
  }
  /** Draws a frame nobody sees. A driver puts off the last of the work on a
      program until it first draws with it, and that would otherwise land in
      the first frame of the first wave. Call it with the screens in, at
      rest: the canvas is left clear. */
  prime(n, l, s, o, f = {}) {
    if (!this.ok) return;
    const d = this.gl;
    d.enable(d.SCISSOR_TEST), d.scissor(0, 0, 1, 1), this.render(n, l, s, o, f), d.disable(d.SCISSOR_TEST), this.clear();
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
const x3 = ["top", "bottom", "left", "right", "center"], oy = {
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
}, w3 = `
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
`, uy = 200, ic = ["pointerdown", "wheel", "keydown"], E3 = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`, S3 = `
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
let Kr;
function M3() {
  if (Kr !== void 0) return Kr;
  Kr = null;
  const a = document.createElement("canvas"), n = a.getContext("webgl", { alpha: !0, antialias: !1, premultipliedAlpha: !0 });
  if (!n) return null;
  const l = (m, g) => {
    const y = n.createShader(m);
    return y ? (n.shaderSource(y, g), n.compileShader(y), y) : null;
  }, s = l(n.VERTEX_SHADER, E3), o = l(n.FRAGMENT_SHADER, S3), f = n.createProgram();
  if (!s || !o || !f) return null;
  if (n.attachShader(f, s), n.attachShader(f, o), n.linkProgram(f), !n.getProgramParameter(f, n.LINK_STATUS))
    return console.warn("[sweep] the band shader failed to compile", n.getShaderInfoLog(o)), null;
  n.useProgram(f), n.bindBuffer(n.ARRAY_BUFFER, n.createBuffer()), n.bufferData(n.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), n.STATIC_DRAW);
  const d = n.getAttribLocation(f, "a");
  n.enableVertexAttribArray(d), n.vertexAttribPointer(d, 2, n.FLOAT, !1, 0, 0);
  const h = {};
  for (const m of ["uRes", "uTime", "uProgress", "uAlpha", "uTight", "uTravel", "uHue", "uBrightness", "uSwell", "uCurve", "uCenter", "uFrom", "uOrigin", "uEdge", "uWake", "uLine", "uDots", "uDpr", "uLinger", "uUnder", "uUnderR", "uUnderA", "uDusk", "uTones", "uStops", "uC0", "uC1", "uC2", "uC3", "uPalA", "uPalB", "uPalC", "uPalD"]) h[m] = n.getUniformLocation(f, m);
  return a.setAttribute("aria-hidden", "true"), a.setAttribute("data-glass-skip", ""), a.setAttribute("data-sweep-band", ""), a.style.cssText = "position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;margin:0", a.addEventListener("webglcontextlost", () => {
    a.remove(), Kr = void 0;
  }), cy(), Kr = { canvas: a, gl: n, at: h, hue: Math.random() * 0.4, born: performance.now() }, Kr;
}
function cy() {
  if (document.querySelector("style[data-sweep-css]")) return;
  const a = document.createElement("style");
  a.setAttribute("data-sweep-css", ""), a.textContent = w3, document.head.appendChild(a);
}
function lc(a) {
  const n = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_ELEMENT);
  let l = n.nextNode();
  for (; l; ) {
    let s = !0;
    if (!a.has(l) && !l.hasAttribute("data-glass-gather") && !l.hasAttribute("data-sweep-band")) {
      const o = getComputedStyle(l), f = o.getPropertyValue("view-transition-name");
      f && f !== "none" && (l.setAttribute("data-sweep-unnamed", ""), a.add(l)), s = o.display !== "none";
    }
    l = s ? n.nextNode() : T3(n);
  }
}
function T3(a) {
  do
    if (a.nextSibling()) return a.currentNode;
  while (a.parentNode());
  return null;
}
function fy(a) {
  for (const n of a) n.removeAttribute("data-sweep-unnamed");
  a.clear();
}
let Ws;
const A3 = 393 * 852, R3 = 9e6, C3 = { anticipation: 0, pull: 0, inhale: 0, gatherGlow: 0, gatherDots: 0 };
function _3() {
  if (Ws !== void 0) return Ws;
  Ws = null;
  const a = document.createElement("canvas"), n = new b3(a, { alpha: !0 });
  if (!n.ok) return null;
  a.setAttribute("aria-hidden", "true"), a.setAttribute("data-glass-skip", ""), a.setAttribute("data-sweep-band", ""), a.style.cssText = "position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;margin:0";
  const l = () => {
    const o = document.createElement("canvas");
    return o.setAttribute("aria-hidden", "true"), o.setAttribute("data-glass-skip", ""), o.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none", o;
  }, s = { canvas: a, renderer: n, pictures: [l(), l()], cut: null };
  a.addEventListener("webglcontextlost", () => {
    a.remove();
    for (const o of s.pictures) o.remove();
    Ws = void 0;
  }), cy();
  try {
    const o = document.createElement("style");
    o.setAttribute("data-sweep-cut", ""), document.head.appendChild(o);
    const f = o.sheet;
    f && (f.insertRule("html[data-sweep]::view-transition-old(root) {}", 0), f.insertRule("html[data-sweep]::view-transition-new(sweep-lean) {}", 1), s.cut = [f.cssRules[0], f.cssRules[1]]);
  } catch {
  }
  return Ws = s, s;
}
const z3 = (a) => {
  const [n, l, s] = hy(a);
  return [n * 255, l * 255, s * 255];
}, Uu = (a, n, l) => [a[0] + (n[0] - a[0]) * l, a[1] + (n[1] - a[1]) * l, a[2] + (n[2] - a[2]) * l];
function O3(a, n) {
  if (a) {
    const [s, o, f, d] = [0, 1, 2, 3].map((h) => z3(a[h % a.length]));
    return { colors: [o, f, s, d, o, Uu(f, d, 0.5), Uu(o, s, 0.5)], ahead: d, behind: s };
  }
  const l = (s) => [0, 1, 2].map((o) => Ze(n.a[o] + n.b[o] * Math.cos(2 * Math.PI * (n.c[o] * s + n.d[o]))) * 255);
  return { colors: [0, 1, 2, 3, 4, 5, 6].map((s) => l(s / 7)), ahead: Uu(l(0.2), [255, 255, 255], 0.45), behind: Uu(l(0.7), [0, 0, 0], 0.3) };
}
function D3({ point: a, keep: n, under: l, span: s, above: o, work: f, change: d, S: h, from: m, colors: g, taken: y, engine: p, w: b }) {
  sr = !0;
  const S = n instanceof HTMLElement ? n : null, M = S != null && S.contains(document.activeElement) ? document.activeElement : null;
  S && (S.inert = !0);
  const T = () => {
    !S || !S.inert || (S.inert = !1, M != null && M.isConnected && document.activeElement === document.body && M.focus({ preventScroll: !0 }));
  }, { canvas: w, renderer: R, pictures: C } = b, O = document.documentElement, _ = innerWidth, B = innerHeight, Y = y != null && y.lean.canvas.isConnected ? y : null;
  let Q = Y ? Y.lean : gy(a, s, n, o);
  const X = (Y == null ? void 0 : Y.gather) ?? 0, he = (Y == null ? void 0 : Y.haze) ?? 0, Se = py(n, a, h.sink, X), K = () => h.beat > 0 ? ls(h.beat) : void 0, G = m === "center", H = G ? "center" : m === "left" || m === "right" ? "horizontal" : "vertical", U = m === "right", te = m === "top", F = Ze(Math.sqrt(_ * B / A3), 0.6, 2.2), V = _ / F, q = B / F, ie = $w(H), oe = ie;
  for (const [ge, Xe] of Object.entries({ ...C3, ...h.wave })) typeof Xe == "number" && Number.isFinite(Xe) && (oe[ge] = Xe);
  ie.palette = O3(g, h.palette), ie.cornerRadius = 0, ie.hairlineWidth /= Math.sqrt(F), ie.particleSize /= Math.sqrt(F);
  const Pe = ly(ie), I = f3(ie), ze = { data: new Float32Array(I.length * 3), count: 0 }, z = sy(), ee = { x: 0, y: 0, a: 0 }, k = G && (l != null && l.isConnected) ? l.getBoundingClientRect() : null, Me = U ? _ - a.x : a.x, ve = te ? B - a.y : a.y;
  let Be;
  if (G) Be = k && k.width > 0 ? { x: k.left, y: k.top, w: k.width, h: k.height } : { x: Me - 29 * F, y: ve - 29 * F, w: 58 * F, h: 58 * F };
  else if (H === "horizontal") {
    const ge = Math.min(B * 0.5, 240 * F);
    Be = { x: -20 * F, y: ve - ge / 2, w: 40 * F, h: ge };
  } else {
    const ge = Math.min(_ - 48 * F, 345 * F);
    Be = { x: Me - ge / 2, y: B - 20 * F, w: ge, h: 40 * F };
  }
  const ke = { x: Be.x / F, y: Be.y / F, w: Be.w / F, h: Be.h / F }, me = Math.min(2, devicePixelRatio || 1, Math.sqrt(R3 / (_ * B))), _e = Math.max(1, Math.round(_ * me)), We = Math.max(1, Math.round(B * me)), ce = (ge) => ge.hasAttribute("data-glass-skip") || ge === n, _t = (ge, Xe) => {
    const Je = C[ge];
    Je.isConnected || document.body.appendChild(Je), (Je.width !== _e || Je.height !== We) && (Je.width = _e, Je.height = We);
    const Tt = Je.getContext("2d");
    return Tt ? (Tt.setTransform(U ? -me : me, 0, 0, te ? -me : me, U ? _e : 0, te ? We : 0), Tt.globalAlpha = 1, Tt.fillStyle = hc(document.body), Tt.fillRect(0, 0, _, B), dc(Tt, document.body, { origin: { left: 0, top: 0 }, region: { left: 0, top: 0, right: _, bottom: B }, skip: ce }), R.setScreen(Je, V, q, ie.blur, Xe), !0) : !1;
  };
  w.width = _e, w.height = We, w.style.width = `${_}px`, w.style.height = `${B}px`, w.style.transform = U || te ? `scale(${U ? -1 : 1}, ${te ? -1 : 1})` : "", R.clear();
  const Mt = (ge = 0, Xe = 0) => {
    const Je = z.radius - ac;
    if (Je <= 0) return "none";
    const Tt = [], Lt = (ue, we) => Tt.push(`${(ue - ge).toFixed(1)}px ${(we - Xe).toFixed(1)}px`);
    for (const [ue, we] of [[-0.02, -0.02], [1.02, -0.02], [1.02, 1.02], [-0.02, 1.02], [-0.02, -0.02]]) Lt(ue * _, we * B);
    const ct = Math.cos(z.tilt), et = Math.sin(z.tilt);
    for (let ue = 0; ue <= 56; ue++) {
      const we = ue / 56 * Math.PI * 2, nt = ((Math.cos(we) >= 0 ? z.spine : -z.spine) + Je * Math.cos(we)) / z.squash, Et = Je * Math.sin(we), At = (z.ox + ct * nt - et * Et) * F, Ut = (z.oy + et * nt + ct * Et) * F;
      Lt(U ? _ - At : At, te ? B - Ut : Ut);
    }
    return `polygon(evenodd, ${Tt.join(", ")})`;
  }, xt = ac + ie.swell + 12;
  let $e = "waiting";
  const ot = performance.now();
  let ht = 0, fe = 0, De = 0, qe = 1, Le = { gather: X, haze: he }, ut = !1, je = null, gt = null;
  const wt = /* @__PURE__ */ new Set(), yt = () => {
    for (const ge of b.cut ?? []) ge.style.clipPath = "";
  }, Nt = () => {
    const ge = !!je && !z.hasCleared;
    je == null || je.skipTransition(), Q == null || Q.end(), Q = null, T(), ge && ut && (ut = !1, _t(1, "content"));
  }, Yt = (ge) => {
    Nt(), ge instanceof PointerEvent && ge.isPrimary && ge.button === 0 && my(ge);
  }, dn = () => {
    je = null, gt == null || gt.cancel(), gt = null, yt();
    for (const ge of ic) removeEventListener(ge, Yt, !0);
    O.removeAttribute("data-sweep"), fy(wt), n == null || n.removeAttribute("data-sweep-kept"), $e === "run" && Nt();
  }, Zt = () => {
    De = performance.now(), qe = Le.gather, $e = "run";
  }, Vt = (ge) => ge.catch(() => {
  }).then(() => {
    Nt(), ut = !1, _t(0, "content"), requestAnimationFrame(Zt);
  }), un = () => {
    $e = "turn", Q == null || Q.still(), _t(0, "content"), document.body.appendChild(w), lc(wt), O.setAttribute("data-sweep", ""), k && (n == null || n.setAttribute("data-sweep-kept", ""));
    let ge = Promise.resolve(), Xe = !1;
    const Je = document.startViewTransition(async () => {
      ge = Promise.resolve().then(d), Xe = !await Promise.race([ge.then(() => !0, () => !0), ls(uy).then(() => !1)]), Xe || (ut = _t(1, "revealed"), lc(wt));
    });
    je = Je, Je.finished.catch(() => {
    }).then(dn), Je.ready.then(
      () => {
        if (Xe) {
          Je.skipTransition(), Vt(ge);
          return;
        }
        if (k)
          try {
            gt = O.animate({ opacity: [1, 0] }, { duration: 1e3, fill: "both", easing: "linear", pseudoElement: "::view-transition-old(sweep-keep)" }), gt.pause();
          } catch {
          }
        for (const Tt of ic) addEventListener(Tt, Yt, { capture: !0, passive: !0 });
        Zt();
      },
      () => void Vt(ge)
    );
  }, hn = () => {
    Q == null || Q.end(), Q = null, Se.end(), je == null || je.skipTransition(), yt(), R.lost || R.clear(), w.remove(), sr = !1, T();
  };
  Promise.all([f, ls(h.gather)]).then(K).then(
    () => {
      ht = performance.now(), fe = Le.gather, $e = "snap";
    },
    // The work failed: the page is let go and nothing turns.
    hn
  );
  const Jt = k ? Math.max(...[k.left, k.right].flatMap((ge) => [k.top, k.bottom].map((Xe) => Math.hypot(ge - (k.left + k.width / 2), Xe - (k.top + k.height / 2))))) : 0;
  return p.drive(() => {
    if (!sr) return !1;
    const ge = performance.now();
    let { gather: Xe, haze: Je } = Le;
    if ($e === "waiting" || $e === "snap") {
      const Tt = Ze((ge - ot) / (h.gather + h.beat));
      if (Xe = X + Math.max(0, h.hold - X) * ii(Tt) * Tt, Je = he, $e === "snap") {
        const Lt = Math.max(h.strike, fe), ct = Lt > 0 ? h.snap * (1 - fe / Lt) : 0, et = ct > 0 ? Ze((ge - ht) / ct) : 1;
        if (Xe = fe + (Lt - fe) * dy(et), Je = he + (1 - he) * ii(et), et >= 1)
          return Le = { gather: Xe, haze: Je }, Q == null || Q.lean(Xe, Je), Se.to(Xe), un(), !0;
      }
    } else if ($e === "run") {
      if (R.lost)
        return hn(), !1;
      const Tt = ge - De, Lt = Ze(Tt / (Pe * 1e3)), ct = Math.max(0, 1 - Tt / Math.max(1, h.letGo)) ** 2;
      if (Xe = qe * ct, Je = Math.min(1, qe) * ct, Lt >= 1)
        return hn(), !1;
      if (r3(Lt, ke, V, q, ie, null, z), je) {
        if (z.hasCleared) Nt();
        else if (b.cut) {
          b.cut[0].style.clipPath = Mt();
          const ue = Q == null ? void 0 : Q.canvas.getBoundingClientRect();
          b.cut[1].style.clipPath = ue ? Mt(ue.left, ue.top) : "";
        }
        gt && (gt.currentTime = ii(Ze((z.radius * F - Jt - 24) / (0.3 * B))) * 1e3);
      }
      let et = 0;
      for (const ue of I)
        d3(ue, z, ke, ie, ee), !(ee.a <= 2e-3) && (ze.data[et * 3] = ee.x, ze.data[et * 3 + 1] = ee.y, ze.data[et * 3 + 2] = Math.floor(ue.size * 10) + Math.min(ee.a, 0.999), et++);
      ze.count = et, R.setSize(V, q), R.setBlur(ie.blur), R.render(z, ie, o3(Lt * Pe, V, q, 0, ie.rimPulse), ze, { floor: 0, gain: 1, round: !0, same: !ut, release: ut ? xt : 0 });
    }
    return Le = { gather: Xe, haze: Je }, Q == null || Q.lean(Xe, Je), Se.to(Xe), !0;
  }), !0;
}
const ii = (a) => a * a * (3 - 2 * a), dy = (a) => 1 - (1 - a) ** 3, hy = (a) => {
  const n = a.replace("#", ""), l = parseInt(n.length === 3 ? n.replace(/./g, "$&$&") : n, 16) || 0;
  return [(l >> 16) / 255, (l >> 8 & 255) / 255, (l & 255) / 255];
}, ls = (a) => new Promise((n) => setTimeout(n, a));
function my(a) {
  const n = (o) => {
    var d;
    if (s(), o.target !== document.documentElement) return;
    const f = document.elementFromPoint(a.clientX, a.clientY);
    !(f instanceof HTMLElement) || f === document.documentElement || (o.stopImmediatePropagation(), (d = f.closest("a[href], button, input, select, textarea, summary, [tabindex]")) == null || d.focus({ preventScroll: !0 }), f.click());
  }, l = setTimeout(() => s(), 1500), s = () => {
    clearTimeout(l), removeEventListener("click", n, !0);
  };
  addEventListener("click", n, !0);
}
function N3({ zone: a, along: n, lag: l, center: s, sideways: o, far: f }) {
  var w;
  const m = l + a, g = Math.ceil((m + a + 1.5 * n) / 4), y = g * 4, p = document.createElement("canvas");
  p.width = o ? g : 96, p.height = o ? 96 : g;
  const b = p.getContext("2d");
  if (!b) return null;
  const S = b.createImageData(p.width, p.height);
  for (let R = 0; R < 96; R++) {
    const C = Ze(((R + 0.5) / 96 - s) / 0.5, -1, 1), O = m - l * C * C;
    for (let _ = 0; _ < g; _++) {
      const B = Ze(((_ + 0.5) * 4 - O + a) / (2 * a)), Y = f ? g - 1 - _ : _;
      S.data[(o ? R * p.width + Y : Y * p.width + R) * 4 + 3] = Math.round(255 * B * B * (3 - 2 * B));
    }
  }
  b.putImageData(S, 0, 0);
  const M = p.toDataURL("image/png"), T = new Image();
  return T.src = M, (w = T.decode) == null || w.call(T).catch(() => {
  }), { url: M, length: y, crest: m, read: T };
}
let sr = !1;
const B3 = () => typeof document < "u" && !document.hidden && typeof document.startViewTransition == "function" && !matchMedia("(prefers-reduced-motion: reduce)").matches, gy = (a, n, l, s) => Kw(a, { span: n ?? Math.min(innerWidth, innerHeight), keep: l, above: s, skip: l && ((o) => o === l) });
function py(a, n, l, s) {
  const o = l > 0 && a instanceof HTMLElement ? a : null;
  if (!o) return { to: (h) => {
  }, end: () => {
  } };
  const f = o.getBoundingClientRect(), d = { origin: o.style.transformOrigin, transform: o.style.transform };
  return o.style.transformOrigin = `${n.x - f.left}px ${n.y - f.top}px`, {
    to: (h) => void (o.style.transform = `scale(${(1 / (1 + l * Ma.pull * Math.max(0, h - s))).toFixed(4)})`),
    end: () => {
      o.style.transformOrigin = d.origin, o.style.transform = d.transform;
    }
  };
}
let D1 = null;
function k3({ at: a, keep: n, under: l = n, span: s, above: o, tune: f, work: d, change: h, ...m }) {
  const g = { ...oy, ...f }, y = m.from ?? g.from, p = m.colors !== void 0 ? m.colors : g.colors, b = D1;
  D1 = null;
  const S = B3() && !sr ? mo() : null, M = S && g.look === "wave" ? _3() : null;
  if (S && M) return D3({ point: a, keep: n, under: l, span: s, above: o, work: d, change: h, S: g, from: y, colors: p != null && p.length ? p : null, taken: b, engine: S, w: M });
  const T = S && M3();
  if (!S || !T)
    return b == null || b.lean.end(), !1;
  sr = !0;
  const w = n instanceof HTMLElement ? n : null, R = w != null && w.contains(document.activeElement) ? document.activeElement : null;
  w && (w.inert = !0);
  const { canvas: C, gl: O, at: _ } = T, B = document.documentElement, Y = innerWidth, Q = innerHeight, X = Math.min(2, devicePixelRatio || 1), he = b != null && b.lean.canvas.isConnected ? b : null;
  let Se = he ? he.lean : gy(a, s, n, o);
  const K = (he == null ? void 0 : he.gather) ?? 0, G = (he == null ? void 0 : he.haze) ?? 0, H = py(n, a, g.sink, K), U = () => g.beat > 0 ? ls(g.beat) : void 0, te = p != null && p.length ? p : null, F = y === "center", V = y === "left" || y === "right", q = y === "bottom" || y === "right", ie = g.wake > 0 && !!te, oe = Math.max(0.2, g.linger), Pe = ie ? oe : Math.max(0.2, Math.sqrt(4.6 / g.tight)), I = Math.hypot(Math.max(a.x, Y - a.x), Math.max(a.y, Q - a.y)) / Q, ze = F ? { start: 0, end: I + Pe } : { start: -0.2, end: 1 + Pe + g.curve }, z = Ze(V ? a.y / Q : a.x / Y), ee = (ge, Xe) => {
    const Je = q ? 1 - Xe : Xe;
    return V ? [Je * Y, ge * Q] : [ge * Y, Je * Q];
  }, k = (ge, Xe = 0, Je = 0) => {
    const Tt = ze.start + (ze.end - ze.start) * ge, Lt = [], ct = (et, ue) => Lt.push(`${(et - Xe).toFixed(1)}px ${(ue - Je).toFixed(1)}px`);
    if (F) {
      const et = [[-0.02, -0.02], [1.02, -0.02], [1.02, 1.02], [-0.02, 1.02], [-0.02, -0.02]];
      for (const [ue, we] of et) ct(ue * Y, we * Q);
      for (let ue = 0; ue <= 48; ue++) {
        const we = ue / 48 * Math.PI * 2;
        ct(a.x + Math.cos(we) * Tt * Q, a.y + Math.sin(we) * Tt * Q);
      }
      return `polygon(evenodd, ${Lt.join(", ")})`;
    }
    for (let et = 0; et <= 32; et++) {
      const ue = -0.02 + 1.04 * et / 32, we = Ze((ue - z) / 0.5, -1, 1);
      ct(...ee(ue, Tt - g.curve * we * we));
    }
    return ct(...ee(1.02, Tt + 3)), ct(...ee(-0.02, Tt + 3)), `polygon(${Lt.join(", ")})`;
  }, Me = V ? Y : Q, ve = F ? 0 : Math.max(0, g.soft) * 0.5 * Me / Math.sqrt(g.tight), Be = ve > 0 ? N3({ zone: ve, along: Me, lag: g.curve * Me, center: z, sideways: V, far: q }) : null, ke = ((F ? I : 1 + g.curve + ve / Me) - ze.start) / (ze.end - ze.start);
  C.width = Math.round(Y * X), C.height = Math.round(Q * X), C.style.width = `${Y}px`, C.style.height = `${Q}px`, O.viewport(0, 0, C.width, C.height), O.uniform2f(_.uRes, C.width, C.height), O.uniform1f(_.uTight, g.tight), O.uniform2f(_.uTravel, ze.start, ze.end), O.uniform1f(_.uHue, T.hue), O.uniform1f(_.uBrightness, B.getAttribute("data-theme") === "dark" ? g.dim : g.brightness), O.uniform1f(_.uSwell, g.swell), O.uniform1f(_.uCurve, g.curve), O.uniform1f(_.uCenter, z), O.uniform1f(_.uFrom, x3.indexOf(y)), O.uniform2f(_.uOrigin, a.x * X, a.y * X), O.uniform1f(_.uEdge, g.edge * X), O.uniform1f(_.uTones, g.tones), O.uniform1f(_.uWake, g.wake * X), O.uniform1f(_.uLine, Math.max(0.5, g.line) * X), O.uniform1f(_.uDots, g.dots), O.uniform1f(_.uDpr, X), O.uniform1f(_.uLinger, oe);
  const me = F && l ? l.getBoundingClientRect() : null, _e = () => {
    const ge = l != null && l.isConnected ? l.getBoundingClientRect() : null;
    if (!l || !ge || ge.width <= 0) return;
    const Xe = Math.min(ge.width / 2, ge.height / 2, parseFloat(getComputedStyle(l).borderTopLeftRadius) || 0);
    O.uniform4f(_.uUnder, (ge.left + ge.width / 2) * X, (ge.top + ge.height / 2) * X, ge.width / 2 * X, ge.height / 2 * X), O.uniform1f(_.uUnderR, Xe * X);
  };
  O.uniform4f(_.uUnder, 0, 0, 0, 0), me && _e();
  const We = me ? Math.max(Math.hypot(me.left - a.x, me.top - a.y), Math.hypot(me.right - a.x, me.top - a.y), Math.hypot(me.left - a.x, me.bottom - a.y), Math.hypot(me.right - a.x, me.bottom - a.y)) : 0, ce = [(We + 24) / (ze.end * Q), (We + 24) / (ze.end * Q) + 0.3 / ze.end].map((ge) => Ze(ge, 0, 0.98)), _t = (ge) => 1 - ii(Ze((ge - ce[0]) / Math.max(1e-3, ce[1] - ce[0])));
  if (O.uniform1f(_.uStops, te ? 1 : 0), te) for (let ge = 0; ge < 4; ge++) O.uniform3f(_[`uC${ge}`], ...hy(te[ge % te.length]));
  const { a: Mt, b: xt, c: $e, d: ot } = g.palette;
  O.uniform3f(_.uPalA, Mt[0], Mt[1], Mt[2]), O.uniform3f(_.uPalB, xt[0], xt[1], xt[2]), O.uniform3f(_.uPalC, $e[0], $e[1], $e[2]), O.uniform3f(_.uPalD, ot[0], ot[1], ot[2]), O.clearColor(0, 0, 0, 0), O.clear(O.COLOR_BUFFER_BIT), document.body.appendChild(C);
  const ht = g.hold >= g.strike;
  let fe = "waiting";
  const De = performance.now();
  let qe = 0, Le = 0, ut = 0, je = 1, gt = 1, wt = { gather: K, haze: G, progress: 0, strength: 0 }, yt = null, Nt = [];
  const Yt = /* @__PURE__ */ new Set(), dn = () => {
    yt == null || yt.skipTransition(), Se == null || Se.end(), Se = null;
  }, Zt = (ge) => {
    dn(), ge instanceof PointerEvent && ge.isPrimary && ge.button === 0 && my(ge);
  }, Vt = () => {
    yt = null;
    for (const ge of Nt) ge.cancel();
    Nt = [];
    for (const ge of ic) removeEventListener(ge, Zt, !0);
    B.removeAttribute("data-sweep"), fy(Yt), n == null || n.removeAttribute("data-sweep-kept"), fe === "run" && dn();
  }, un = () => {
    ut = performance.now(), je = wt.strength, gt = wt.gather, fe = "run";
  }, hn = () => {
    fe = "turn", Se == null || Se.still(), lc(Yt), B.setAttribute("data-sweep", ""), me && (n == null || n.setAttribute("data-sweep-kept", ""));
    let ge = Promise.resolve(), Xe = !1;
    const Je = document.startViewTransition(async () => {
      ge = Promise.resolve().then(h), Xe = !await Promise.race([ge.then(() => !0, () => !0), ls(uy).then(() => !1)]), Xe || lc(Yt);
    });
    yt = Je, Je.finished.catch(() => {
    }).then(Vt), Je.ready.then(
      () => {
        if (Xe) {
          Je.skipTransition(), ge.catch(() => {
          }).then(() => {
            dn(), requestAnimationFrame(un);
          });
          return;
        }
        const Tt = (ue, we = 0, nt = 0) => {
          try {
            const Et = B.animate({ clipPath: [k(0, we, nt), k(1, we, nt)] }, { duration: 1e3, fill: "both", easing: "linear", pseudoElement: ue });
            Et.pause(), Nt.push(Et);
          } catch {
          }
        }, Lt = (ue, we = 0, nt = 0) => {
          if (!Be) return !1;
          try {
            const Et = (Bt) => {
              const Pt = (ze.start + (ze.end - ze.start) * Bt) * Me - Be.crest, $t = q ? Me - Pt - Be.length : Pt;
              return V ? `${($t - we).toFixed(1)}px ${-nt}px` : `${-we}px ${($t - nt).toFixed(1)}px`;
            }, At = V ? `${Be.length}px ${Q}px` : `${Y}px ${Be.length}px`, Ut = `url("${Be.url}")`, Ge = B.animate(
              { maskImage: [Ut, Ut], maskSize: [At, At], maskRepeat: ["no-repeat", "no-repeat"], maskPosition: [Et(0), Et(1)] },
              { duration: 1e3, fill: "both", easing: "linear", pseudoElement: ue }
            );
            return Ge.pause(), Nt.push(Ge), !0;
          } catch {
            return !1;
          }
        }, ct = (ue, we = 0, nt = 0) => void (Lt(ue, we, nt) || Tt(ue, we, nt));
        ct("::view-transition-old(root)");
        const et = Se == null ? void 0 : Se.canvas.getBoundingClientRect();
        if (et && ct("::view-transition-new(sweep-lean)", et.left, et.top), me)
          try {
            const ue = B.animate({ opacity: [1, 1, 0, 0], offset: [0, ce[0], ce[1], 1] }, { duration: 1e3, fill: "both", easing: "linear", pseudoElement: "::view-transition-old(sweep-keep)" });
            ue.pause(), Nt.push(ue);
          } catch {
          }
        for (const ue of ic) addEventListener(ue, Zt, { capture: !0, passive: !0 });
        un();
      },
      // No transition after all (the browser skipped it): the band still runs, over the new page.
      () => ge.catch(() => {
      }).then(() => {
        dn(), un();
      })
    );
  }, Jt = () => {
    Se == null || Se.end(), Se = null, H.end(), yt == null || yt.skipTransition(), C.remove(), sr = !1, w && (w.inert = !1, R != null && R.isConnected && document.activeElement === document.body && R.focus({ preventScroll: !0 }));
  };
  return Promise.all([d, ls(g.gather)]).then(U).then(
    () => {
      qe = performance.now(), Le = wt.gather, fe = "snap";
    },
    // The work failed: the page is let go and nothing turns.
    Jt
  ), S.drive(() => {
    if (!sr) return !1;
    const ge = performance.now();
    let { gather: Xe, haze: Je, progress: Tt, strength: Lt } = wt, ct = { along: 0, ring: 0 };
    if (fe === "waiting" || fe === "snap") {
      const et = Ze((ge - De) / (g.gather + g.beat));
      if (Xe = K + Math.max(0, g.hold - K) * ii(et) * et, Je = ht ? Math.max(G, Math.min(1, Xe)) : G, Lt = (ht ? 1 : 0.55) * ii(et), Tt = g.peek * ii(et), fe === "snap") {
        const ue = Math.max(g.strike, Le), we = ue > 0 ? g.snap * (1 - Le / ue) : 0, nt = we > 0 ? Ze((ge - qe) / we) : 1;
        Xe = Le + (ue - Le) * dy(nt), Je = G + (1 - G) * ii(nt), Lt = Math.max(Lt, ii(nt)), nt >= 1 && hn();
      }
    } else if (fe === "run") {
      const et = ge - ut, ue = Ze(et / g.run), we = Math.max(0, 1 - et / g.release) ** 2;
      Xe = gt * we, Je = Math.min(1, gt) * we;
      const nt = g.rippleRun > 0 ? Ze(et / g.rippleRun) : 1;
      ct = { along: Ma.peek + (1 - Ma.peek) * (1 - (1 - nt) ** 2.4), ring: g.ripple * (1 - nt) ** 1.2 * ii(Ze(et / g.ramp)) }, Tt = g.peek + (1 - g.peek) * (1 - (1 - ue) ** 2.4), Lt = (ie ? 1 - ii(Ze((ue - 0.7) / 0.3)) : (1 - ue) ** 1.2) * (je + (1 - je) * ii(Ze(et / g.ramp)));
      for (const Et of Nt) Et.currentTime = Ze(Tt) * 1e3;
      if (yt && Tt >= ke && dn(), ue >= 1)
        return Jt(), !1;
    }
    return wt = { gather: Xe, haze: Je, progress: Tt, strength: Lt }, Se == null || Se.lean(Xe, Je), H.to(Xe), Se == null || Se.ripple(ct.along, ct.ring), O.uniform1f(_.uTime, (ge - T.born) / 1e3), O.uniform1f(_.uProgress, Tt), O.uniform1f(_.uAlpha, Ze(Lt * g.alpha, 0, 1.5)), O.uniform1f(_.uUnderA, fe === "run" ? _t(Tt) : 1), O.uniform1f(_.uDusk, Ze(g.dusk) * Ze(Xe)), me && _e(), O.clear(O.COLOR_BUFFER_BIT), O.drawArrays(O.TRIANGLE_STRIP, 0, 4), !0;
  }), !0;
}
function L3(a, n = oy.from) {
  const l = a.getBoundingClientRect(), s = n === "center" && a.matches('[role="slider"]'), o = { x: s ? l.right - l.height / 2 : l.left + l.width / 2, y: l.top + l.height / 2 };
  let f = 0;
  for (const y of document.querySelectorAll("[data-sweep-above]")) f = Math.max(f, y.getBoundingClientRect().bottom);
  const d = f < o.y ? f : 0, h = n === "top" ? { x: o.x, y: d } : n === "bottom" ? { x: o.x, y: innerHeight } : n === "left" ? { x: 0, y: o.y } : n === "right" ? { x: innerWidth, y: o.y } : o, m = n === "center" && f < o.y ? (o.y - f) / Ma.reach : 1 / 0, g = s && a.querySelector('[data-glass-slide="disc"]') || a;
  return { at: h, keep: a.closest("[data-sweep-keep]") ?? a, under: g, span: Math.min(innerWidth, innerHeight, m), above: d, from: n };
}
const U3 = {
  sm: { host: "h-8 pl-4 text-[13px]", drop: "size-8 [&_svg]:size-3.5", apart: 52, merged: 30, cap: 32 },
  md: { host: "h-10 pl-5 text-sm", drop: "size-10 [&_svg]:size-4", apart: 65, merged: 36, cap: 40 },
  lg: { host: "h-12 pl-6 text-[15px]", drop: "size-12 [&_svg]:size-[18px]", apart: 78, merged: 42, cap: 48 }
}, F3 = {
  // Text follows the glass's own tone once it draws, so it reads on any backdrop.
  clear: "border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900",
  tinted: ""
}, N1 = { duration: 0.25, gap: 0.01 }, H3 = 0.25, q3 = 0.54, G3 = 0.6, j3 = `
@keyframes glass-letter{from{opacity:0;filter:blur(10px) brightness(0)}}
[data-glass-letter]{animation:glass-letter var(--glass-letter-time,.4s) var(--glass-letter-ease,ease-out) both;animation-delay:calc(var(--glass-c,0) * .01s)}
@keyframes glass-fade{from{opacity:0}}
@media (prefers-reduced-motion:reduce){[data-glass-letter]{animation:glass-fade .15s ease-out both}}
`, Fu = (a) => `linear-gradient(${a},transparent,#000 8px,#000 calc(100% - 8px),transparent)`, X3 = {
  maskImage: `${Fu("to right")},${Fu("to bottom")}`,
  maskComposite: "intersect",
  WebkitMaskImage: `${Fu("to right")},${Fu("to bottom")}`,
  WebkitMaskComposite: "source-in"
}, B1 = { scale: "var(--glass-bend, 1)" }, Id = "duration-300 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none", Fh = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": !0 }, Y3 = () => /* @__PURE__ */ re.jsxs("svg", { ...Fh, strokeWidth: "2", children: [
  /* @__PURE__ */ re.jsx("path", { d: "M4 12h14" }),
  /* @__PURE__ */ re.jsx("path", { d: "m11 5 7 7-7 7" })
] }), V3 = () => /* @__PURE__ */ re.jsx("svg", { ...Fh, strokeWidth: "2.5", "data-glass-spin": "", children: /* @__PURE__ */ re.jsx("path", { d: "M21 12a9 9 0 1 1-6.22-8.56" }) }), P3 = () => /* @__PURE__ */ re.jsx("svg", { ...Fh, strokeWidth: "2.5", children: /* @__PURE__ */ re.jsx("path", { "data-glass-draw": "", d: "M4.5 12.75l6 6 9-13.5" }) });
function I3({
  children: a,
  onAction: n,
  onActionError: l,
  pendingLabel: s,
  successLabel: o,
  errorLabel: f,
  resetAfter: d = 0,
  resetKey: h,
  icon: m,
  sweep: g = !1,
  material: y = "clear",
  size: p = "md",
  tint: b,
  disabled: S = !1,
  className: M = "",
  type: T = "button",
  ...w
}) {
  const R = U3[p], [C, O] = be.useState("idle"), [_, B] = be.useState(!1), [Y, Q] = be.useState(!1), [X, he] = be.useState(), [Se, K] = be.useState(0), G = be.useRef(null), H = be.useRef(!0), U = C === "pending" ? s ?? a : C === "success" ? o ?? a : _ ? f ?? a : a;
  be.useEffect(() => {
    const I = G.current;
    if (!I) return;
    const ze = new ResizeObserver(() => he(I.offsetWidth));
    return ze.observe(I), () => ze.disconnect();
  }, []), be.useEffect(() => (H.current = !0, () => {
    H.current = !1;
  }), []), be.useEffect(() => {
    if (C !== "success" || !d) return;
    const I = setTimeout(() => O("idle"), d);
    return () => clearTimeout(I);
  }, [C, d]);
  const te = be.useRef(0), F = be.useRef(h);
  be.useEffect(() => {
    Object.is(F.current, h) || (F.current = h, te.current++, O("idle"), B(!1));
  }, [h]);
  const V = (I) => {
    if (C !== "idle" || S) return;
    const ze = ++te.current, z = () => H.current && ze === te.current;
    Q(!0), B(!1), O("pending");
    const ee = new Promise((me) => me(n())), k = () => {
      z() && (O("success"), K((me) => me + 1));
    }, Me = (me) => {
      z() && (O("idle"), B(!0)), l == null || l(me);
    }, ve = g === !0 ? {} : g || null;
    if (!ve) return void ee.then(k, Me);
    const Be = () => {
      let me;
      return Wv.flushSync(() => {
        var _e;
        k(), me = (_e = ve.change) == null ? void 0 : _e.call(ve);
      }), me;
    }, ke = L3(I, ve.from);
    y === "clear" && (ke.under = null), k3({ ...ke, colors: ve.colors, tune: ve.tune, work: ee, change: Be }) ? ee.catch(Me) : ee.then(Be, Me);
  }, q = Y ? { "data-glass-in": "" } : {}, ie = typeof U == "string", oe = Y ? ie ? N1.duration + N1.gap * Math.max(0, Array.from(U).length - 1) : H3 : 0, Pe = Math.max(oe, Y ? q3 : 0) + G3;
  return /* @__PURE__ */ re.jsxs(
    "button",
    {
      type: T,
      "data-glass-host": "",
      "data-glass-tempo": "quick",
      "data-state": C,
      "aria-busy": C === "pending",
      "aria-disabled": C !== "idle" || void 0,
      disabled: S,
      onClick: (I) => V(I.currentTarget),
      style: { paddingRight: R.merged },
      className: `inline-flex shrink-0 cursor-pointer items-center rounded-full font-semibold whitespace-nowrap outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:cursor-default ${R.host} ${F3[y]} ${M}`,
      ...w,
      children: [
        /* @__PURE__ */ re.jsx(Lh, { material: y, tint: b, droplet: C === "idle" ? "apart" : "merged", pulse: Se, pulseHold: Pe }),
        /* @__PURE__ */ re.jsx("style", { href: "liquid-glass-letters", precedence: "default", children: j3 }),
        /* @__PURE__ */ re.jsxs("span", { "aria-hidden": !0, className: `relative -m-4 box-content inline-flex overflow-hidden p-4 transition-[width] ${Id}`, style: { width: X, ...X3, ...B1 }, children: [
          /* @__PURE__ */ re.jsx("span", { ref: G, className: "invisible absolute", children: U }),
          ie ? /* @__PURE__ */ re.jsx("span", { children: Array.from(U, (I, ze) => /* @__PURE__ */ re.jsx("span", { ...Y ? { "data-glass-letter": "" } : {}, style: { "--glass-c": ze }, children: I }, ze)) }, C) : /* @__PURE__ */ re.jsx("span", { ...q, children: U }, C)
        ] }),
        /* @__PURE__ */ re.jsx("span", { "aria-hidden": !0, className: `shrink-0 transition-[width] ${Id}`, style: { width: C === "idle" ? R.apart - R.merged : 0 } }),
        C === "idle" && /* @__PURE__ */ re.jsx("span", { "aria-hidden": !0, "data-glass-fallback": "", className: "pointer-events-none absolute inset-y-2 w-px bg-current opacity-20", style: { right: R.cap } }),
        /* @__PURE__ */ re.jsx("span", { "aria-hidden": !0, "data-glass-drop": "", className: `pointer-events-none absolute top-0 right-0 flex items-center justify-center transition-[translate] [&_svg]:shrink-0 ${Id} ${R.drop}`, style: { ...B1, translate: C === "idle" ? void 0 : "-3px" }, children: /* @__PURE__ */ re.jsx("span", { className: "flex", ...q, children: C === "pending" ? /* @__PURE__ */ re.jsx(V3, {}) : C === "success" ? /* @__PURE__ */ re.jsx(P3, {}) : m ?? /* @__PURE__ */ re.jsx(Y3, {}) }, C) }),
        /* @__PURE__ */ re.jsx("span", { className: "sr-only", children: a }),
        /* @__PURE__ */ re.jsx("span", { role: "status", className: "sr-only", children: C === "pending" ? s ?? "" : C === "success" ? o ?? "" : _ ? f ?? "" : "" })
      ]
    }
  );
}
var Z3 = 4, vy = (a, n) => !!(a.compareDocumentPosition(n) & Z3), yy = (a, n) => vy(a, n) ? -1 : 1, Q3 = 16, K3 = 32;
function by(a) {
  let n = a.length < Q3 ? null : a[0].el.parentNode;
  for (; n && !a.every(({ el: l }) => n.contains(l)); )
    n = n.parentNode;
  if (n) {
    const l = new Map(
      a.map((d) => [d.el, d])
    ), s = [], o = a[0].el.ownerDocument.createTreeWalker(n, 1);
    let f = a.length * K3;
    for (let d = n; d && f--; d = o.nextNode()) {
      const h = l.get(d);
      if (h && s.push(h) === a.length)
        return s;
    }
  }
  return a.sort((l, s) => yy(l.el, s.el));
}
function $3() {
  const a = /* @__PURE__ */ new Map();
  let n, l = [], s = !1, o;
  const f = /* @__PURE__ */ new Set(), d = (y) => a.get(y.key) === y;
  function h(y, p) {
    var S;
    o ?? (o = new MutationObserver(() => n = void 0));
    const b = (S = p[p.length - 1]) == null ? void 0 : S.el;
    for (const { el: M } of y)
      for (let T = M.parentNode; T && !f.has(T) && (f.add(T), o.observe(T, { childList: !0 }), !T.contains(b)); T = T.parentNode)
        ;
  }
  function m() {
    const y = [...a.values()], p = by(y.filter((b) => b.el.isConnected));
    return p.length < y.length ? p : (typeof MutationObserver < "u" && (o == null || o.disconnect(), f.clear(), h(p, p)), n = p);
  }
  function g(y) {
    const p = l.filter(d);
    if (p.some((S) => !S.el.isConnected))
      return;
    const b = y.filter(d);
    if (!(p.length * Math.log2(b.length + 2) > b.length)) {
      for (const S of p) {
        let M = 0, T = b.length;
        for (; M < T; ) {
          const w = M + T >> 1;
          vy(b[w].el, S.el) ? M = w + 1 : T = w;
        }
        b.splice(M, 0, S);
      }
      return o && h(p, b), b;
    }
  }
  return {
    /** The entries in the page, in document order. Shared until one is added, removed or moved. */
    list() {
      return o != null && o.takeRecords().length && (n = void 0), n && (l.length || s) && (n = g(n)), l = [], s = !1, n ?? m();
    },
    /** Adds an entry, or replaces the one with its key. Returns its removal. */
    add(y) {
      return n && a.has(y.key) && (s = !0), a.set(y.key, y), n && l.push(y), () => {
        d(y) && (a.delete(y.key), s = !0, a.size || (o == null || o.disconnect(), f.clear(), n = void 0));
      };
    },
    get: (y) => a.get(y),
    size: () => a.size
  };
}
var xy = (a) => a.isTrusted, Wu = /* @__PURE__ */ new WeakMap();
function wy(a) {
  return Object.getOwnPropertyDescriptor(Object.getPrototypeOf(a), "value");
}
function Hh(a, n) {
  setTimeout(() => {
    a.defaultPrevented || n();
  });
}
var W3 = /* @__PURE__ */ new Set();
function Ey(a) {
  for (let n = a; n; n = n.parentElement)
    if (W3.has(n))
      return !0;
  return !1;
}
function ph(a, n, l) {
  l != null && l.asUser && !Ey(a) ? (wy(a).set.call(a, n), a.dispatchEvent(new Event("input", { bubbles: !0, composed: !0 }))) : a.value !== n && (a.value = n);
}
function Zd(a, n) {
  var l;
  (l = Wu.get(a)) == null || l.forEach((s) => s(n));
}
function Sy(a, n) {
  let l = Wu.get(a);
  return l || (l = /* @__PURE__ */ new Set(), Wu.set(a, l), J3(a)), l.add(n), () => {
    l.delete(n), !l.size && (Wu.delete(a), eE(a));
  };
}
var vh = /* @__PURE__ */ new WeakMap(), Qd = /* @__PURE__ */ new WeakMap();
function J3(a) {
  let n = Qd.get(a);
  if (!n || !Object.getOwnPropertyDescriptor(a, "value")) {
    const d = Object.getOwnPropertyDescriptor(a, "value"), h = d ?? wy(a), m = {
      configurable: !0,
      enumerable: h.enumerable,
      get() {
        return h.get.call(a);
      },
      set(g) {
        h.set.call(a, g), Zd(a, "write");
      }
    };
    Object.defineProperty(a, "value", m), n = {
      wrapper: m,
      unwrap: () => {
        d ? Object.defineProperty(a, "value", d) : delete a.value;
      }
    }, Qd.set(a, n);
  }
  const { wrapper: l, unwrap: s } = n, o = () => Zd(a, "input"), f = (d) => {
    d.target === a.form && Hh(d, () => Zd(a, "reset"));
  };
  a.addEventListener("input", o), a.ownerDocument.addEventListener("reset", f, !0), vh.set(a, () => {
    var d;
    a.removeEventListener("input", o), a.ownerDocument.removeEventListener("reset", f, !0), ((d = Object.getOwnPropertyDescriptor(a, "value")) == null ? void 0 : d.set) === l.set && (s(), Qd.delete(a));
  });
}
function eE(a) {
  var n;
  (n = vh.get(a)) == null || n(), vh.delete(a);
}
function tE(a, n) {
  return a !== void 0 && n === void 0;
}
var qh = /* @__PURE__ */ new WeakMap();
function yh(a) {
  var n;
  return a ? (n = qh.get(a)) == null ? void 0 : n.internals : void 0;
}
var Kd = /* @__PURE__ */ new Map();
function nE(a) {
  if (typeof document > "u")
    return "";
  if (!Kd.has(a)) {
    const n = Object.assign(document.createElement("input"), { type: a });
    n.name = "message", n.required = !0, Kd.set(a, n.validationMessage);
  }
  return Kd.get(a);
}
var aE = /* @__PURE__ */ new Set([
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
]), iE = /* @__PURE__ */ new WeakSet(), lE = (a) => Array.from(
  a.getRootNode().querySelectorAll("button, input[type=submit], input[type=image]")
).find(
  (n) => n.form === a && (n.type === "submit" || n.type === "image")
), rE = (a) => a.filter(
  (n) => n instanceof HTMLInputElement && aE.has(n.type)
);
function sE(a) {
  if (!a)
    return;
  const n = lE(a);
  if (n) {
    n.disabled || n.click();
    return;
  }
  rE(Array.from(a.elements)).filter((l) => !iE.has(l)).length <= 1 && a.requestSubmit();
}
function oE(a, n = ["input", "change"]) {
  !a || Ey(a) || queueMicrotask(() => {
    a.isConnected && (n.includes("input") && a.dispatchEvent(new Event("input", { bubbles: !0, composed: !0 })), n.includes("change") && a.dispatchEvent(new Event("change", { bubbles: !0 })));
  });
}
function uE(a) {
  for (let n = a.parentElement; n; n = n.parentElement) {
    if (!(n instanceof HTMLFieldSetElement) || !n.disabled)
      continue;
    const l = n.querySelector(":scope > legend");
    if (!(l != null && l.contains(a)))
      return !0;
  }
  return !1;
}
var cE = "position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;opacity:0;pointer-events:none";
function fE(a, n) {
  const l = [], s = (f) => {
    f.target === a.form && Hh(f, () => {
      n.reset(), n.write();
    });
  };
  a.ownerDocument.addEventListener("reset", s, !0), l.push(
    () => a.ownerDocument.removeEventListener("reset", s, !0)
  );
  const o = () => n.focus();
  return a.addEventListener("focus", o), l.push(() => a.removeEventListener("focus", o)), l.push(Gh(a, n.disabled)), () => l.forEach((f) => f());
}
var k1 = /* @__PURE__ */ new WeakMap();
function Gh(a, n) {
  let l, s, o = !0;
  const f = () => {
    if (s) {
      s.disconnect();
      for (let m = a.parentElement; m != null && m.closest("fieldset"); m = m.parentElement)
        s.observe(m, {
          childList: !0,
          attributeFilter: ["disabled"]
        });
    }
    const h = uE(a);
    h !== l && n(l = h);
  }, d = () => {
    o && (typeof MutationObserver < "u" && (s = new MutationObserver(f)), f(), k1.set(a, f));
  };
  return a.isConnected ? d() : queueMicrotask(d), () => {
    o = !1, s == null || s.disconnect(), k1.delete(a);
  };
}
var li = (a) => a.disabled || a.formDisabled, dE = (a, n) => Gh(a, (l) => n.set({ formDisabled: l }));
function hE(a, n) {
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
    fE(a, { ...n, write: l })
  ], o = (f) => {
    var h, m;
    const d = (h = n.control) == null ? void 0 : h.call(n);
    !d || L1(d) || (f.preventDefault(), n.focus(), (m = n.activate) == null || m.call(n, f));
  };
  return a.addEventListener("click", o), s.push(() => a.removeEventListener("click", o)), queueMicrotask(() => {
    var d;
    const f = (d = n.control) == null ? void 0 : d.call(n);
    f && !L1(f) && s.push(Ty(f, () => My(a)));
  }), () => s.forEach((f) => f());
}
function mE(a, n) {
  const l = qh.get(a);
  return l ? l.bind(a, l.internals, n) : () => {
  };
}
var gE = 0;
function L1(a) {
  return a instanceof HTMLButtonElement || a instanceof HTMLInputElement || a instanceof HTMLSelectElement || a instanceof HTMLTextAreaElement || a instanceof HTMLMeterElement || a instanceof HTMLOutputElement || a instanceof HTMLProgressElement || qh.has(a);
}
function pE(a, n = a) {
  return yh(a) ? Ty(n, () => My(a), a) : () => {
  };
}
function My(a) {
  const n = [], l = a.closest("label");
  return (l == null ? void 0 : l.control) === a && n.push(l), a.id && a.getRootNode().querySelectorAll(`label[for="${CSS.escape(a.id)}"]`).forEach((o) => {
    o !== l && o.control === a && n.push(o);
  }), n.sort(yy);
}
function Ty(a, n, l = a) {
  let s;
  const o = () => {
    const f = a.getAttribute("aria-labelledby");
    if (a.hasAttribute("aria-label") || f !== null && f !== s)
      return;
    const d = n();
    for (const m of d)
      m.id || (m.id = `ui-sdk-label-${++gE}`);
    const h = d.map((m) => m.id).join(" ");
    if (!h) {
      s !== void 0 && a.removeAttribute("aria-labelledby"), s = void 0;
      return;
    }
    s = h, f !== h && a.setAttribute("aria-labelledby", h);
  };
  return queueMicrotask(o), l.addEventListener("focusin", o), () => l.removeEventListener("focusin", o);
}
var U1 = !1;
var vE = /* @__PURE__ */ new Set([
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
]), Al;
function Ay(a, n) {
  if (Al === "agent")
    return Al;
  if (vE.has(a))
    return "programmatic";
  if (n) {
    const l = n();
    return l === "programmatic" && Al ? Al : l;
  }
  return Al ?? "programmatic";
}
function mc(a, n) {
  const l = Al;
  Al = a;
  try {
    return n();
  } finally {
    Al = l;
  }
}
function yE(a, n, l = !0) {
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
var bE = "Loading", xE = 1e3, wE = /* @__PURE__ */ new WeakSet(), EE = (a) => !!a && typeof a.then == "function" && !wE.has(a), SE = /* @__PURE__ */ Symbol("canceled action");
function ME(a, n, l) {
  const s = (d) => {
    l.failed(d);
  }, o = () => mc(n, l.done);
  let f;
  try {
    f = a({ source: n });
  } catch (d) {
    return s(d);
  }
  if (f !== SE) {
    if (!EE(f))
      return o();
    l.pending(!0), f.then(
      () => {
        l.pending(!1), o();
      },
      (d) => {
        l.pending(!1), s(d);
      }
    );
  }
}
function TE(a, n) {
  const l = () => {
    const d = a.options().pendingAnnouncement ?? bE;
    import("./announce-BOtyNZvg.js").then(
      ({ announce: h }) => o && h(d),
      () => {
      }
    );
  };
  let s, o = !1;
  const f = a.store.subscribe(() => {
    const d = n();
    d !== o && (o = d, clearTimeout(s), d && (s = setTimeout(l, xE)));
  });
  a.onDestroy(() => {
    o = !1, clearTimeout(s), f();
  });
}
function jh(a) {
  return a.tagName === "BUTTON" ? "button" : a.matches("a[href]") ? "link" : "other";
}
function AE(a) {
  return {
    role: (n, l) => a(n, l) === "other" ? "button" : void 0,
    roles: ["button"]
  };
}
function RE(a, n) {
  const l = a === "button", s = a === "unknown", o = l || s, f = n.disabled && !n.focusable, h = f && !o ? "-1" : a === "other" ? "0" : void 0;
  return {
    type: o ? n.type : void 0,
    disabled: o && f ? "" : void 0,
    "aria-disabled": n.disabled && (s || !(l && f)) ? "true" : void 0,
    tabindex: n.tabindex ?? h
  };
}
function Ry(a, n) {
  xy(a) ? mc("keyboard", () => n.click()) : n.click();
}
function CE(a, n) {
  a.target !== n || jh(n) !== "other" || (a.key === "Enter" ? (a.preventDefault(), a.repeat || Ry(a, n)) : a.key === " " && a.preventDefault());
}
function _E(a, n) {
  a.target === n && a.key === " " && jh(n) === "other" && Ry(a, n);
}
var go = /* @__PURE__ */ new WeakMap(), zl, Ju = !1;
function zE(a) {
  try {
    a();
  } finally {
  }
}
function OE(a) {
  const n = zl, l = { starts: [] };
  zl = l;
  let s;
  try {
    s = a();
  } finally {
    zl = n;
  }
  return go.set(s, l), n ? n.starts.push(() => (bh(s), () => Xh(s))) : !Ju && typeof document < "u" && bh(s), s;
}
function DE(a) {
  const n = Ju;
  Ju = !0;
  try {
    return a();
  } finally {
    Ju = n;
  }
}
function Cy(a) {
  zl && zl.starts.push(a);
}
function NE(a, n) {
  const l = zl, s = { starts: [] };
  zl = s;
  try {
    n();
  } finally {
    zl = l;
  }
  const o = go.get(a);
  if (o) {
    o.starts.push(...s.starts);
    for (const f of o.stops ? s.starts : []) {
      const d = f();
      d && o.stops.push(d);
    }
  }
}
function bh(a) {
  const n = go.get(a);
  if (!n || n.stops)
    return;
  const l = n.stops = [];
  for (const s of n.starts) {
    const o = s();
    o && l.push(o);
  }
}
function Xh(a) {
  const n = go.get(a), l = n == null ? void 0 : n.stops;
  l && (n.stops = void 0, l.forEach((s) => s()));
}
function BE(a) {
  Xh(a), go.delete(a);
}
var _y = /* @__PURE__ */ Symbol.for("ui-sdk.controller.attach"), zy = /* @__PURE__ */ Symbol.for("ui-sdk.controller.detach"), kE = /* @__PURE__ */ Symbol.for("ui-sdk.controller.attached");
function F1(a, n) {
  var l;
  (l = a == null ? void 0 : a[_y]) == null || l.call(a, n);
}
function H1(a, n) {
  var l;
  (l = a == null ? void 0 : a[zy]) == null || l.call(a, n);
}
var LE = (a) => typeof a == "string" && /^[a-z]/.test(a) && !/^(internal|then|toJSON)$/.test(a) && !(a in {});
function UE() {
  let a;
  const n = /* @__PURE__ */ new Map(), l = (d) => d === "internal" || a == null ? void 0 : a[d], s = (d) => {
    let h = n.get(d);
    return h || (h = (...m) => {
      const g = l(d);
      if (typeof g == "function")
        return g.apply(a, m);
    }, n.set(d, h), h);
  }, o = (d) => {
    if (!a)
      return LE(d) ? s(d) : void 0;
    const h = l(d);
    return typeof h == "function" ? s(d) : h;
  }, f = (d) => d !== "internal" && !!a && Object.hasOwn(a, d);
  return new Proxy(/* @__PURE__ */ Object.create(null), {
    get(d, h) {
      return h === _y ? (m) => {
        a = m;
      } : h === kE ? a !== void 0 : h === zy ? (m) => {
        a === m && (a = void 0);
      } : o(h);
    },
    has: (d, h) => f(h),
    ownKeys: () => a ? Reflect.ownKeys(a).filter(f) : [],
    getOwnPropertyDescriptor: (d, h) => f(h) ? { value: o(h), enumerable: !0, configurable: !0 } : void 0
  });
}
function FE(a, n) {
  let l = a.options().controller, s = !1;
  Cy(() => (s = !0, F1(l, n), () => {
    s = !1, H1(l, n);
  })), a.onOptions(({ controller: o }) => {
    o !== l && (H1(l, n), l = o, s && F1(o, n));
  });
}
var xh = /* @__PURE__ */ new WeakMap();
function HE(a, n) {
  let l = xh.get(a);
  l || xh.set(a, l = []), l.push(n);
}
function qE(a, n, l) {
  HE(a.store, {
    from: "options",
    keys: n,
    derive: l
  });
}
function GE(a, n, l, s) {
  const o = xh.get(a);
  if (!o)
    return l;
  let f = l ?? {};
  for (const d of o) {
    if (!l && d.from === "state")
      continue;
    const h = { ...s, ...f }, m = d.from === "state" ? a.view(h, () => d.derive(h)) : d.derive(f, s, n);
    f = { ...f };
    for (const g of d.keys)
      m && g in m ? f[g] = m[g] : d.from === "state" && (f[g] = h[g]);
  }
  return l || Object.keys(f).length ? f : void 0;
}
var rc = /* @__PURE__ */ new Set();
function Oy(a) {
  rc.add(a), queueMicrotask(() => {
    rc.delete(a) && a();
  });
}
function jE() {
  for (const a of rc)
    rc.delete(a), a();
}
var q1 = () => {
  var a;
  return globalThis[a = /* @__PURE__ */ Symbol.for("ui-sdk.styles@1")] ?? (globalThis[a] = /* @__PURE__ */ new WeakMap());
}, $d = /* @__PURE__ */ new WeakMap();
function Dy(a) {
  var s, o, f;
  if ($d.has(a))
    return $d.get(a);
  let n;
  for (let d = a; d && !n; d = (o = (s = d.defaultView) == null ? void 0 : s.frameElement) == null ? void 0 : o.ownerDocument)
    n = (f = d.head) == null ? void 0 : f.querySelector('meta[property="csp-nonce"]');
  const l = n ? n.nonce || n.getAttribute("nonce") || "" : null;
  return $d.set(a, l), l;
}
function XE(a, n, l) {
  if (!a.head)
    return;
  const s = a.defaultView;
  Dy(a) === "" && s && "adoptedStyleSheets" in a ? VE(a, s, n, l) : YE(a, n, l);
}
var Wd = /* @__PURE__ */ new WeakMap();
function YE(a, n, l) {
  const s = a.getElementById(n);
  if (s) {
    if (Wd.get(s) === l)
      return;
    s.textContent !== l && (s.textContent = l), Wd.set(s, l);
    return;
  }
  const o = a.createElement("style");
  o.id = n;
  const f = Dy(a);
  f && (o.nonce = f), o.textContent = l, Wd.set(o, l);
  const d = a.head.querySelectorAll(':scope > style[id^="ui-sdk-"]');
  d.length ? d[d.length - 1].after(o) : a.head.prepend(o);
}
function VE(a, n, l, s) {
  let o = q1().get(a);
  o || q1().set(a, o = /* @__PURE__ */ new Map());
  let f = o.get(l);
  f || o.set(l, f = { sheet: new n.CSSStyleSheet(), css: "" }), f.css !== s && (f.sheet.replaceSync(s), f.css = s), a.adoptedStyleSheets.includes(f.sheet) || (a.adoptedStyleSheets = [...a.adoptedStyleSheets, f.sheet]);
}
function PE(a) {
  XE(
    a,
    "ui-sdk-hidden",
    '@layer ui-sdk { :where([data-slot][hidden]:not([hidden="until-found"])) { display: none !important } }'
  );
}
function ec(a, n, l, s) {
  return a.addEventListener(n, l, s), () => a.removeEventListener(n, l, s);
}
function IE(a) {
  const n = "nativeEvent" in a ? a.nativeEvent : a;
  return n.isComposing === !0 || n.keyCode === 229;
}
var sc = /* @__PURE__ */ new WeakSet();
function Ol(a, n) {
  return Object.is(a, n) ? !0 : !Array.isArray(a) || !Array.isArray(n) || a.length !== n.length || sc.has(a) || sc.has(n) ? !1 : a.every((l, s) => Object.is(l, n[s]));
}
var G1 = (a) => {
  if (typeof a != "object" || a === null)
    return !1;
  const n = Object.getPrototypeOf(a);
  return n === Object.prototype || n === null;
};
function ZE(a, n) {
  return wh(a, n, void 0);
}
function wh(a, n, l) {
  if (Object.is(a, n))
    return !0;
  const s = Array.isArray(a) && Array.isArray(n);
  if (!s && !(G1(a) && G1(n)))
    return !1;
  if (l) {
    for (let f = 0; f < l.length; f += 2)
      if (l[f] === a && l[f + 1] === n)
        return !0;
  }
  const o = l ?? [];
  o.push(a, n);
  try {
    if (s) {
      const m = a, g = n;
      if (m.length !== g.length || sc.has(m) || sc.has(g))
        return !1;
      for (let y = 0; y < m.length; y++)
        if (!wh(m[y], g[y], o))
          return !1;
      return !0;
    }
    const f = a, d = n, h = Object.keys(f);
    if (h.length !== Object.keys(d).length)
      return !1;
    for (const m of h)
      if (!(m in d) || !wh(f[m], d[m], o))
        return !1;
    return !0;
  } finally {
    o.length -= 2;
  }
}
function QE(a, n) {
  let l = a, s = 0, o = 0, f, d, h = !1, m;
  const g = /* @__PURE__ */ new Set(), y = /* @__PURE__ */ new Map();
  let p;
  const b = {
    get() {
      return m ?? S();
    },
    // `delivered` marks keys `follow` already delivers, which parts that read
    // them through the framework skip.
    set(T, w = !1) {
      if (f && !w && !h) {
        const _ = S();
        if (_ !== l) {
          const B = { ..._ };
          for (const Y in T)
            delete B[Y];
          b.set(B, !0);
        }
      }
      const R = [];
      for (const _ in T)
        Ol(l[_], T[_]) || R.push(_);
      if (!R.length)
        return;
      const C = l;
      l = { ...l, ...T };
      const O = R.every((_) => n.includes(_));
      M(R, C, O, w);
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
  function S() {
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
      if (!Ol(l[R], T[R])) {
        w = { ...l, ...T };
        break;
      }
    return d = { state: l, over: T, result: w }, w;
  }
  function M(T, w, R, C) {
    R || s++, C || o++;
    const O = (_) => _(R, C, T);
    g.forEach(O);
    for (const [_, B] of y)
      (!T.length || T.some((Y) => !Object.hasOwn(_, Y))) && B.forEach(O);
    p == null || p(T, w, O);
  }
  return or.set(b, {
    state: () => l,
    renders: () => s,
    writes: () => o,
    touch: () => M([], l, !1, !1),
    skipping: y
  }), b;
}
var or = /* @__PURE__ */ new WeakMap();
function Ny(a, n, l) {
  return Yh(or.get(a).skipping, n, l);
}
function Yh(a, n, l) {
  let s = a.get(n);
  return s || a.set(n, s = /* @__PURE__ */ new Set()), s.add(l), () => {
    s.delete(l), !s.size && a.get(n) === s && a.delete(n);
  };
}
var Hu = (a) => or.get(a).state(), By = (a) => or.get(a).renders(), KE = (a, n) => {
  or.set(a, or.get(n));
}, $E = (a) => or.get(a).touch(), qu = (a) => typeof a == "object" && a !== null && !Array.isArray(a), j1 = /* @__PURE__ */ new WeakMap();
function ky(a) {
  const n = j1.get(a);
  if (n)
    return n;
  const l = {
    selectors: /* @__PURE__ */ new Map(),
    selecting: /* @__PURE__ */ new Map()
  };
  return j1.set(a, l), a.setFanout((s, o, f) => {
    const d = a.get();
    for (const h of s) {
      const m = l.selecting.get(h);
      if (!m)
        continue;
      const g = (p) => {
        var b;
        return (b = l.selectors.get(`${String(h)}:${p}`)) == null ? void 0 : b.forEach(f);
      }, y = o[h];
      for (const [p, b] of m)
        p(y, d[h], g) === !0 && b.forEach(f);
    }
  }), l;
}
function WE(a) {
  const n = Object.entries(a).filter(
    ([, o]) => qu(o) || typeof o == "function" || o.length > 0
  ), l = (o, f) => qu(o) ? o.values(f) : typeof o == "function" ? o(f) : o, s = (o, f) => {
    const d = ur(o, f);
    return n.map(
      ([h, m]) => [h, l(m, d)]
    );
  };
  return {
    /**
     * The values a part reads each key it lists by, an empty list for a key it
     * never reads. A key it doesn't list, it reads whole.
     */
    reading(o, f) {
      const d = ur(o, f);
      return new Map(
        Object.entries(a).flatMap(
          ([h, m]) => qu(m) ? [] : [[h, l(m, d)]]
        )
      );
    },
    /** The values a part selects on, which it subscribes again for when they change. */
    selection(o, f) {
      const d = s(o, f);
      return d.length ? JSON.stringify(d) : "";
    },
    /**
     * Runs `listener` when a change can affect the part: a key it selects on
     * took or left one of its values, or any other key changed. Every part of
     * the slot skips the listed keys as one group.
     */
    subscribe(o, f, d) {
      const h = [Ny(o.store, a, f)];
      for (const [m, g] of s(o, d)) {
        const y = a[m], p = qu(y) ? y.moved : Eh;
        h.push(
          ...g.map(
            (b) => JE(o.store, m, b, f, p)
          )
        ), p !== Eh && h.push(Ly(o.store, m, p, f));
      }
      return () => h.forEach((m) => m());
    }
  };
}
function JE(a, n, l, s, o = Eh) {
  const f = Ly(a, n, o, () => {
  }), d = Yh(
    ky(a).selectors,
    `${String(n)}:${l}`,
    s
  );
  return () => {
    d(), f();
  };
}
function Ly(a, n, l, s) {
  const { selecting: o } = ky(a);
  let f = o.get(n);
  f || o.set(n, f = /* @__PURE__ */ new Map());
  const d = Yh(f, l, s);
  return () => {
    d(), !f.size && o.get(n) === f && o.delete(n);
  };
}
function Eh(a, n, l) {
  if (a == null ? a = X1(n, a) : n == null && (n = X1(a, n)), Sh(a) && Sh(n)) {
    for (const f in a)
      (!Object.hasOwn(n, f) || !Object.is(a[f], n[f])) && l(f);
    for (const f in n)
      Object.hasOwn(a, f) || l(f);
    return;
  }
  if (!Array.isArray(a) || !Array.isArray(n))
    return [a, n].forEach(l);
  let s = 0, o = 0;
  for (; s < a.length && a[s] === n[s]; )
    s++;
  for (; o < a.length - s && o < n.length - s && a[a.length - 1 - o] === n[n.length - 1 - o]; )
    o++;
  for (const f of [a, n])
    for (let d = s; d < f.length - o; d++)
      l(f[d]);
}
var Sh = (a) => !!a && Object.getPrototypeOf(a) === Object.prototype, eS = [], tS = {}, X1 = (a, n) => Array.isArray(a) ? eS : Sh(a) ? tS : n, oo = (a) => a.owner, bi = (a) => oo(a).slots[a.slot], ur = (a, n) => ({
  id: a.id,
  key: a.key,
  props: n,
  api: a.api
}), Y1 = (a, n = a.props) => ({
  el: a.el,
  id: a.id,
  key: a.key,
  props: n,
  store: a.store,
  api: a.api
});
function Uy(a) {
  const { parts: n } = a.owner, l = `${a.slot}:${a.key}`;
  n.has(l) || n.set(l, a), a.leases++;
  let s = !0;
  return () => {
    if (!s || (s = !1, --a.leases))
      return;
    const { owner: o } = a;
    o.released.length || queueMicrotask(() => Fy(o)), o.released.push(a);
  };
}
function nS(a) {
  const { owner: n } = a;
  n.released.length || queueMicrotask(() => Fy(n)), n.released.push(a);
}
function Fy(a) {
  for (const n of a.released) {
    const l = `${n.slot}:${n.key}`;
    !n.leases && a.parts.get(l) === n && a.parts.delete(l);
  }
  a.released = [];
}
function Mh(a, n = a.props, l = a.store.get()) {
  var y;
  const s = bi(a), o = ur(a, n), f = (y = s.attrs) == null ? void 0 : y.call(s, l, o), d = s.role, h = typeof d == "function" ? d(l, o) : d, { name: m } = oo(a), g = {
    "data-slot": a.slot === "root" ? m : `${m}-${a.slot}`,
    ...d === void 0 ? void 0 : { role: h },
    ...f
  };
  return d !== void 0 && (g.role = h), mS(a, g);
}
var aS = /* @__PURE__ */ new Set([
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
function iS(a, n) {
  let l;
  for (const s in a)
    a[s] !== void 0 && aS.has(s) && n(s) && ((l ?? (l = { ...a }))[s] = void 0);
  return l ?? a;
}
var lS = (a) => typeof a == "string" && a.split(/\s+/).every((n) => n.startsWith("ui-sdk-"));
function V1(a, n = a.props, l = a.store.get()) {
  var s, o;
  return ((o = (s = bi(a)).state) == null ? void 0 : o.call(s, l, ur(a, n))) ?? {};
}
function Th(a, n = a.props, l = a.store.get()) {
  var s, o;
  return ((o = (s = bi(a)).present) == null ? void 0 : o.call(s, l, ur(a, n))) ?? !0;
}
var rS = (a) => {
  var n;
  return (n = bi(a).direct) == null ? void 0 : n.names;
}, sS = (a, n = a.props) => {
  var l;
  return ((l = bi(a).selects) == null ? void 0 : l.selection(a, n)) ?? "";
}, oS = {};
function uS(a, n, l = a.props) {
  const s = bi(a).selects, o = [
    Uy(a),
    s ? s.subscribe(a, n, l) : Ny(a.store, oS, n)
  ];
  return () => o.forEach((f) => f());
}
function Hy(a) {
  const { on: n, press: l } = bi(a), s = {};
  for (const o in n) {
    const f = n[o];
    s[o] = (d) => {
      var h;
      d.defaultPrevented || xS(d) || ((h = oo(a).sleeping) == null || h.wake(), f(d, Y1(a)));
    };
  }
  return typeof l == "function" && !s.click && (s.click = (o) => {
    var f;
    o.defaultPrevented || ((f = oo(a).sleeping) == null || f.wake(), l(Y1(a), o));
  }), s;
}
function cS(a, n) {
  a.props !== n && (a.props = n, qy(a));
}
function qy(a) {
  var n;
  (n = a.propsListeners) == null || n.forEach((l) => l());
}
function fS(a, n) {
  const l = a.propsListeners ?? (a.propsListeners = /* @__PURE__ */ new Set());
  return l.add(n), () => {
    l.delete(n);
  };
}
var P1 = /* @__PURE__ */ new WeakMap();
function dS(a) {
  const n = bi(a);
  let l = P1.get(n);
  return l === void 0 && (l = !!n.attrs && "hidden" in n.attrs(a.store.get(), ur(a, a.props)), P1.set(n, l)), l;
}
function hS(a, n, l = { by: "core" }) {
  var b;
  const s = a, { parts: o } = s.owner, f = `${a.slot}:${a.key}`;
  !a.el && (o.get(f) ?? s) === s && (o.delete(f), o.set(f, s));
  const d = {};
  a.el = n, s.binding = d;
  const h = [Uy(s)];
  dS(a) && PE(n.ownerDocument);
  for (const [S, M] of Object.entries(Hy(a)))
    (l.by === "core" || l.attaches !== "all" && !l.attaches.includes(S)) && h.push(ec(n, S, M));
  const m = bi(a);
  m.live && h.push(m.live.attach(a, n)), l.by === "framework" && m.direct && h.push(m.direct.attach(a, n));
  const g = (b = m.asleep) == null ? void 0 : b.call(m, n, a);
  g && h.push(g);
  const y = () => {
    var M;
    const S = (M = m.bind) == null ? void 0 : M.call(m, n, a);
    S && h.push(S);
  }, { sleeping: p } = s.owner;
  return p && m.bind ? (p.binds.add(y), h.push(() => p.binds.delete(y))) : y(), m.attrs && typeof MutationObserver < "u" && h.push(pS(s, n)), () => {
    h.forEach((S) => S()), s.binding === d && (a.el = s.binding = void 0, s.own !== void 0 && Ah(s));
  };
}
function Gy(a, n) {
  const l = a;
  if (l.ref)
    return l.ref;
  let s = null, o = () => {
  };
  return l.ref = (f) => {
    f !== s && (o(), s = f, o = f ? hS(a, f, n) : () => {
    });
  };
}
var I1 = [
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
], jy = (a) => {
  var n, l;
  return (l = (n = bi(a)).attrs) == null ? void 0 : l.call(
    n,
    a.store.get(),
    ur(a, { ...a.props, id: void 0 })
  ).id;
};
function mS(a, n) {
  var f;
  const { owner: l } = a;
  if (!((f = l.named) != null && f.size) || !I1.some((d) => n[d]))
    return n;
  const s = gS(l, a.store);
  if (!s.size)
    return n;
  const o = { ...n };
  for (const d of I1) {
    const h = o[d];
    h && (o[d] = h.split(" ").map((m) => s.get(m) ?? m).join(" "));
  }
  return o;
}
function gS(a, n) {
  var o;
  const l = By(n);
  if (((o = a.aliases) == null ? void 0 : o.version) === l)
    return a.aliases.map;
  const s = /* @__PURE__ */ new Map();
  for (const f of a.named) {
    const d = jy(f);
    d !== void 0 && d !== f.own && s.set(d, f.own);
  }
  return a.aliases = { version: l, map: s }, s;
}
function pS(a, n) {
  (n.hasAttribute("id") || a.own !== void 0) && Ah(a);
  const l = new MutationObserver(() => Ah(a));
  return l.observe(n, { attributeFilter: ["id"] }), () => l.disconnect();
}
function Ah(a) {
  const { owner: n } = a;
  n.unread || (n.unread = /* @__PURE__ */ new Set(), Oy(() => vS(n, a.store))), n.unread.add(a);
}
function vS(a, n) {
  const l = a.unread;
  a.unread = void 0;
  let s = a.renamed === !0;
  a.renamed = void 0;
  for (const o of l)
    s = Xy(o, o.el && yS(o.el)) || s;
  s && $E(n);
}
var yS = (a) => a.localName === "form" ? a.getAttribute("id") : a.id;
function bS(a, n) {
  a.el || typeof n != "string" || !bi(a).attrs || Xy(a, n) && (oo(a).renamed = !0);
}
function Xy(a, n) {
  const l = jy(a), s = n && n !== l ? n : void 0;
  if (s === a.own)
    return !1;
  const { owner: o } = a;
  return a.own = s, o.named ?? (o.named = /* @__PURE__ */ new Set()), s === void 0 ? o.named.delete(a) : o.named.add(a), o.aliases = void 0, l !== void 0;
}
function xS(a) {
  return (a.type === "keydown" || a.type === "keyup") && IE(a);
}
var Rl = {}, Js = /* @__PURE__ */ new Set(), wS = /* @__PURE__ */ new WeakMap();
function ES(a, n, l) {
  let s, o;
  const f = () => {
    s == null || s(), s = void 0, o && Js.delete(o), o = void 0;
  };
  Cy(() => {
    if (Rl.add)
      s = Rl.add(a, n, l);
    else if (typeof document < "u" && (Js.add(o = new WeakRef(a)), wS.set(
      a,
      () => {
        var d;
        return s = (d = Rl.add) == null ? void 0 : d.call(Rl, a, n, l);
      }
    ), Js.size % 1e3 === 0))
      for (const d of Js)
        d.deref() || Js.delete(d);
    return f;
  });
}
function gc(a) {
  const n = a.slots((d) => d), l = a.name, s = a.label ?? l, o = (d) => {
    var G, H;
    let h = d;
    const m = d.id, g = QE(
      { ...a.state(h), ...(G = a.sync) == null ? void 0 : G.call(a, h) },
      a.live ?? []
    ), y = [], p = [], b = Object.create(
      n
    ), S = /* @__PURE__ */ new Set();
    function M(U) {
      var te;
      S.has(U) || (S.add(U), Object.assign(b, U.slots), X(), (te = U.extend) == null || te.call(U, Y));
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
    function O(U, te = {}, F = !1) {
      const V = R(te), q = `${U}:${V}`;
      let ie = w.get(q);
      if (!ie)
        w.set(
          q,
          ie = {
            slot: U,
            key: V,
            id: m,
            // Read when used, since an asleep instance builds its api later.
            get api() {
              return Y;
            },
            store: g,
            props: te,
            el: void 0,
            owner: T,
            leases: 0
          }
        ), F && nS(ie);
      else if (F)
        return ie;
      return ie.props = te, qy(ie), ie;
    }
    function _(U, te) {
      var V, q;
      if (te === void 0) {
        for (const ie of w.values())
          if (ie.slot === U && ((V = ie.el) != null && V.isConnected))
            return ie.el;
        return;
      }
      const F = (q = w.get(`${U}:${te}`)) == null ? void 0 : q.el;
      return F != null && F.isConnected ? F : void 0;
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
      props: (U, te = "") => {
        var V;
        const F = C == null ? void 0 : C[U];
        return F && R(F) === te ? F : (V = w.get(`${U}:${te}`)) == null ? void 0 : V.props;
      }
    };
    let Y;
    function Q() {
      Y = a.api(B), FE(B, Y);
    }
    function X() {
      const { sleeping: U } = T;
      if (U) {
        T.sleeping = void 0, NE(K, Q);
        for (const te of [...U.binds])
          te();
      }
    }
    (H = a.asleep) != null && H.call(a, h) ? T.sleeping = { wake: X, binds: /* @__PURE__ */ new Set() } : Q();
    let he = !1;
    const Se = (U, te) => {
      var F;
      return GE(g, U, (F = a.sync) == null ? void 0 : F.call(a, U), te);
    }, K = {
      // Type-only. Lets adapters read slot props, state and api types.
      types: void 0,
      name: l,
      id: m,
      get: g.get,
      subscribe: g.subscribe,
      get api() {
        return X(), Y;
      },
      part: O,
      use: M,
      // The state `next` would make, or undefined when it makes none new, so
      // a framework can render a controlled value before it commits it.
      preview(U) {
        const te = Se({ ...U, id: m }, g.get()), F = g.get();
        for (const V in te)
          if (!Ol(F[V], te[V]))
            return { ...F, ...te };
      },
      // Runs `read` with `get()` returning `state`, and the api reading the
      // parts in `around` with the props given there, so a framework that
      // renders a preview reads the api, like a list's items or a radio
      // group's value, from it too.
      view(U, te, F) {
        const V = C;
        C = F;
        try {
          return g.view(U, te);
        } finally {
          C = V;
        }
      },
      setOptions(U) {
        const te = Hu(g);
        h = U.id === m ? U : { ...U, id: m }, T.sleeping && !a.asleep(h) && X();
        const V = Se(h, te);
        let q;
        try {
          for (const oe of p)
            q = oe(h, V) ?? q;
          const ie = Hu(g) === te ? V : Se(h, Hu(g));
          ie && mc(q, () => g.set(ie, !0));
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
        let te, F;
        const V = (q = Hu(g), ie) => {
          if (ie)
            return Se({ ...ie, id: m }, q);
          if (he)
            return F;
          const oe = U();
          return ((te == null ? void 0 : te.options) !== oe || te.state !== q) && (te = { options: oe, state: q }, F = Se({ ...oe, id: m }, q)), F;
        };
        return g.follow(V), V;
      },
      // The instance left the page. Stops what it started outside itself for
      // good, then runs its `onDestroy` callbacks, which settle what waits on
      // it, like a popup's pending `open()`. Adapters call it once the
      // component unmounts, and a second call does nothing.
      destroy() {
        he || (he = !0, BE(K), zE(() => y.forEach((U) => U())));
      }
    };
    return KE(K, g), ES(K, w, a), K;
  }, f = (d) => OE(() => o(d));
  return Object.defineProperty(f, "name", { value: l }), Object.assign(f, {
    options: a.options,
    slots: n
  });
}
var Z1 = /* @__PURE__ */ new WeakMap();
function Yy(a) {
  let n = Z1.get(a);
  if (!n) {
    const { options: l, slots: s = {} } = a;
    n = {
      options: { debug: "boolean", ...l },
      slots: Object.fromEntries(
        Object.entries(s).map(([o, f]) => [
          o,
          f.props ?? {}
        ])
      )
    }, Z1.set(a, n);
  }
  return n;
}
var tc = (a) => By(a), SS = (a) => `${a[0].toUpperCase()}${a.slice(1)}`, MS = (a, n) => `on${SS(a)}${n}`;
function TS(a, n) {
  const { store: l, options: s } = a, o = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map();
  return a.onOptions((h, m) => {
    if (!m)
      return;
    let g;
    for (const [y, p] of o)
      y in m && (Ol(m[y], p.value) && (g = p.source), o.delete(y));
    return g;
  }), (h, m, g) => {
    var O;
    if (d.has(h) && Ol(d.get(h), m))
      return !1;
    const y = (f.get(h) ?? 0) + 1;
    f.set(h, y);
    const p = l.get()[h];
    if (Ol(p, m))
      return !1;
    const { reason: b, event: S } = g, M = yE(
      g,
      g.source ?? n(b, S)
    );
    M.source;
    const T = s(), w = T[h] !== void 0, R = d.has(h), C = d.get(h);
    d.set(h, m);
    try {
      mc(M.source, () => {
        const _ = MS(h, "Change"), B = T[_];
        if (typeof B == "function") {
          const Q = U1 && !!(S != null && S.defaultPrevented);
          B(m, M);
        }
        const Y = f.get(h) !== y;
        !M.canceled && !w && !Y && l.set({ [h]: m });
      });
    } finally {
      R ? d.set(h, C) : d.delete(h);
    }
    return M.canceled ? !1 : ((O = Rl.change) == null || O.call(Rl, a.id, h, m, M, p), w && o.set(h, { value: m, source: M.source }), !0);
  };
}
function AS(a, n, l, s) {
  s.source ?? Ay(s.reason);
}
var Vh = "pointer", Rh = !1, Q1 = !1, uo = "mouse", Ch = !1, RS = () => Ch = !1, oc = null, CS = () => oc = null;
function Vy(a) {
  a.key !== "Enter" && a.key !== " " || (oc = a.target, setTimeout(CS));
}
function _S(a) {
  Vy(a);
  const n = a.metaKey || a.ctrlKey || a.altKey || /^(Meta|Control|Alt|Shift)$/.test(a.key);
  (a.key === "Tab" || !n) && (Vh = "keyboard");
}
function K1(a) {
  if (Vh = "pointer", !("pointerType" in a)) {
    Ch || (uo = "touch");
    return;
  }
  Ch = !0, setTimeout(RS);
  const n = a.pointerType;
  uo = Iy(a) ? "virtual" : n === "touch" || n === "pen" ? n : "mouse";
}
function Py() {
  Rh || typeof document > "u" || (Rh = !0, document.addEventListener("keydown", _S, !0), document.addEventListener("keyup", Vy, !0), document.addEventListener("pointerdown", K1, !0), document.addEventListener("touchstart", K1, {
    capture: !0,
    passive: !0
  }), window.addEventListener("blur", (a) => {
    a.target;
  }));
}
function zS() {
  Rh || Q1 || (Q1 = !0, queueMicrotask(Py));
}
function Iy(a) {
  return a.type === "pointermove" ? !1 : a.width === 0 && a.height === 0 && a.pressure === 0 ? !0 : a.pointerType === "mouse" && a.width === 1 && a.height === 1 && a.pressure === 0 && a.detail === 0;
}
function OS(a) {
  return a.detail > 0 ? uo : !!oc && oc.contains(a.target) ? "keyboard" : "virtual";
}
var $1 = () => Vh === "keyboard" ? "keyboard" : uo;
function DS(a) {
  if (Py(), !a)
    return $1();
  if (!xy(a))
    return "programmatic";
  if (a.type.startsWith("key"))
    return "keyboard";
  if (a.type.startsWith("touch"))
    return "touch";
  if (a.type === "click")
    return OS(a);
  const n = a.pointerType;
  return n === "mouse" || n === "touch" || n === "pen" ? Iy(a) ? "virtual" : n : "button" in a ? uo : $1();
}
var NS = (a, n) => Ay(a, n && (() => DS(n)));
function Ph() {
  return zS(), NS;
}
function Zy(a, n = Ph()) {
  return TS(a, n);
}
function BS(a) {
  const { store: n, options: l } = a, s = Ph(), o = (f, d, h) => {
    Ol(n.get()[f], d) || (n.set({ [f]: d }), AS(a, f, d, { reason: "action", source: h }));
  };
  return TE(a, () => n.get().pending), {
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
        o("error", void 0, m), ME(d, m, {
          pending: (g) => o("pending", g, m),
          done: () => {
          },
          failed: (g) => o("error", g, m)
        });
      }
    }
  };
}
var kS = BS, LS = /* @__PURE__ */ gc({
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
  api: (a) => kS(a),
  slots: (a) => ({
    root: a({
      ...AE((n) => n.element),
      focus: "tab-stop",
      state: (n) => ({
        disabled: li(n),
        pending: n.pending,
        error: n.error
      }),
      attrs: (n) => ({
        ...RE(n.element, {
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
        keydown: (n, { el: l }) => CE(n, l),
        keyup: (n, { el: l }) => _E(n, l)
      },
      bind(n, { store: l }) {
        return l.set({ element: jh(n) }), dE(n, l);
      }
    })
  })
}), US = LS, FS = typeof window < "u" && typeof document < "u";
function HS(a) {
  return !!a && FS && getComputedStyle(a).direction === "rtl";
}
var qS = (a, n) => a === "horizontal" || a === "vertical" ? a : n;
function GS(a, n, l) {
  if (n === "both")
    return Qy(a, l) ?? (a === "Home" ? "first" : a === "End" ? "last" : void 0);
  const s = n === "vertical" ? "ArrowDown" : l ? "ArrowLeft" : "ArrowRight", o = n === "vertical" ? "ArrowUp" : l ? "ArrowRight" : "ArrowLeft";
  if (a === s)
    return 1;
  if (a === o)
    return -1;
  if (a === "Home")
    return "first";
  if (a === "End")
    return "last";
}
function Qy(a, n) {
  if (a === "ArrowDown" || a === (n ? "ArrowLeft" : "ArrowRight"))
    return 1;
  if (a === "ArrowUp" || a === (n ? "ArrowRight" : "ArrowLeft"))
    return -1;
}
function jS(a, n = null) {
  var o;
  const l = a.filter((f) => f.focusable);
  if (n !== null && l.some((f) => f.key === n))
    return n;
  const s = l.filter((f) => !f.disabled);
  return ((o = s.find((f) => f.preferred) ?? s[0] ?? l[0]) == null ? void 0 : o.key) ?? null;
}
function Ky(a, n, l, s) {
  if (n === "first")
    return 0;
  if (n === "last")
    return l - 1;
  const o = a + n;
  return s ? (o % l + l) % l : Math.max(0, Math.min(l - 1, o));
}
function W1(a, n) {
  const l = [...a.parts()].filter(
    (s) => {
      var o;
      return s.slot === n && !!((o = s.el) != null && o.isConnected);
    }
  );
  return by(l).map(({ el: s, key: o, props: f }) => ({
    el: s,
    key: o,
    props: f
  }));
}
function XS(a) {
  var l;
  const n = a;
  return !!(((l = n == null ? void 0 : n.isDefaultPrevented) == null ? void 0 : l.call(n)) ?? (n == null ? void 0 : n.defaultPrevented));
}
function $y(...a) {
  const n = {};
  for (const l of a)
    for (const s in l) {
      const o = l[s];
      if (o === void 0)
        continue;
      const f = n[s];
      f === void 0 ? n[s] = o : s === "className" && f ? n.className = `${f} ${o}` : s === "style" && f ? n.style = YS(f, o) : s === "ref" && f ? n.ref = VS(f, o) : /^on[A-Z]/.test(s) && typeof f == "function" && typeof o == "function" ? n[s] = (...d) => {
        o(...d), XS(d[0]) || f(...d);
      } : n[s] = o;
    }
  return n;
}
function YS(a, n) {
  if (typeof a != "function" && typeof n != "function")
    return { ...a, ...n };
  const l = (s, o) => typeof s == "function" ? s(o) : s;
  return (s) => ({
    ...l(a, s),
    ...l(n, s)
  });
}
var J1 = /* @__PURE__ */ new WeakMap();
function Jd(a, n) {
  if (typeof a == "function")
    return a(n);
  a && (a.current = n);
}
function VS(a, n) {
  if (!a || !n)
    return a ?? n;
  let l = J1.get(a);
  l || J1.set(a, l = /* @__PURE__ */ new WeakMap());
  let s = l.get(n);
  return s || (s = (o) => {
    const f = [Jd(a, o), Jd(n, o)];
    return () => f.forEach(
      (d, h) => typeof d == "function" ? d() : Jd(h ? n : a, null)
    );
  }, l.set(n, s)), s;
}
function Ih(a) {
  let n = a, l = n;
  for (; (l == null ? void 0 : l.$$typeof) === /* @__PURE__ */ Symbol.for("react.lazy"); )
    n = l._init(l._payload), l = n;
  return n;
}
function Zh(a, n, l, s = {}) {
  if (typeof n.className == "function" && (n = { ...n, className: n.className(s) }), typeof n.style == "function" && (n = { ...n, style: n.style(s) }), typeof n.children == "function" && (n = { ...n, children: n.children(s) }), typeof l == "function")
    return l(n, s);
  const o = Ih(l);
  return o ? be.cloneElement(
    o,
    $y(n, o.props)
  ) : be.createElement(a, n);
}
var Wy = (a, n = "") => Object.fromEntries(
  a.split(" ").map((l) => [l.toLowerCase(), n + l])
), Jy = {
  class: "className",
  for: "htmlFor",
  checked: "defaultChecked",
  .../* @__PURE__ */ Wy(
    "tabIndex readOnly inputMode enterKeyHint autoComplete autoCapitalize autoCorrect spellCheck contentEditable maxLength minLength"
  )
}, PS = /* @__PURE__ */ new Set([
  "hidden",
  "disabled",
  "readonly",
  "required",
  "inert",
  "checked",
  "multiple"
]), Gu = /* @__PURE__ */ new Map();
function IS(a) {
  let n = Gu.get(a);
  if (n)
    return n;
  n = {};
  for (const l of a.split(";")) {
    const s = l.indexOf(":");
    if (s === -1)
      continue;
    const o = l.slice(0, s).trim();
    n[o.startsWith("--") ? o : o.replace(/-(\w)/g, (f, d) => d.toUpperCase())] = l.slice(s + 1).trim();
  }
  return Gu.size >= 500 && Gu.clear(), Gu.set(a, n), n;
}
var eb = /* @__PURE__ */ Object.assign(
  /* @__PURE__ */ Wy(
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
), tb = {
  by: "framework",
  attaches: /* @__PURE__ */ Object.keys(eb)
};
function ZS(a) {
  const n = {};
  for (const l in a) {
    const s = a[l];
    s !== void 0 && (n[Jy[l] ?? l] = PS.has(l) ? !0 : l === "style" ? IS(s) : s);
  }
  return n;
}
function po(a, n) {
  const l = `ui-sdk-${be.useId()}`, s = (M = {}) => DE(
    () => a({
      ...n,
      ...M,
      controller: void 0,
      id: l
    })
  ), [o, f] = be.useState(() => s());
  be.useLayoutEffect(() => bh(o), [o]);
  const d = { ...n, id: l }, h = $S(n), m = o.get(), g = Qh(h, () => o.preview(d)), y = g && {
    options: d,
    outers: h,
    base: m,
    state: g,
    handed: !1,
    pending: /* @__PURE__ */ new Set()
  };
  be.useLayoutEffect(() => {
    QS(o, d, y, h);
  });
  const p = be.useRef({ mounted: 0, destroyed: !1 });
  be.useEffect(() => {
    const M = p.current;
    return M.mounted++, to.delete(o), $r == null || $r.unregister(M), M.destroyed && (M.destroyed = !1, f(s(tM(a, o, n)))), () => {
      M.mounted--, queueMicrotask(() => {
        if (M.mounted || M.destroyed)
          return;
        Xh(o);
        const T = () => {
          M.destroyed = !0, o.destroy();
        };
        $h.has(o) ? Wh(o) ? eM(o, T) : T() : $r == null || $r.register(M, o, M);
      });
    };
  }, [o]), be.useEffect(() => jE());
  const b = be.useMemo(() => ({
    primitive: a,
    instance: o,
    get state() {
      return Kh(this);
    },
    // Read when used, since reading it wakes an asleep instance.
    get api() {
      return o.api;
    }
  }), [o]);
  if (!y)
    return b;
  const S = WS(b, {});
  return co.set(S, y), S;
}
var co = /* @__PURE__ */ new WeakMap(), rs;
function QS(a, n, l, s) {
  l && (l.handed = !0);
  const o = rs;
  rs = l;
  try {
    Qh(s, () => a.setOptions(n));
  } finally {
    rs = o;
  }
}
var KS = /* @__PURE__ */ new WeakMap();
function $S(a) {
  let n;
  for (const l in a) {
    const s = KS.get(a[l]);
    s && (n ?? (n = [])).push(s);
  }
  return n;
}
function Qh(a, n) {
  if (!a)
    return n();
  let l = n;
  for (const s of a) {
    const o = l;
    l = () => fo(s, o);
  }
  return l();
}
function WS(a, n) {
  const l = Object.defineProperties({}, {
    ...Object.getOwnPropertyDescriptors(a),
    ...Object.getOwnPropertyDescriptors(n),
    state: { get: () => Kh(l), enumerable: !0 }
  }), s = co.get(a);
  return s && co.set(l, s), l;
}
function JS(a, n, l, s = {}) {
  const o = a.instance.part(n, l);
  return fo(
    a,
    (f) => nb(o, o.props, s, f)
  );
}
function Kh(a) {
  const { instance: n } = a, l = n.get(), s = co.get(a);
  return !s || s.handed ? l : (s.base !== l && (s.base = l, s.state = Qh(
    s.outers,
    () => n.preview(s.options)
  )), s.state ?? l);
}
function fo(a, n, l) {
  const s = Kh(a);
  return s === a.instance.get() && !l ? n(s) : a.instance.view(s, () => n(s), l);
}
var $h = /* @__PURE__ */ new WeakMap(), Wh = (a) => {
  var n;
  return !!((n = $h.get(a)) != null && n.isConnected);
}, $r = typeof FinalizationRegistry > "u" ? void 0 : new FinalizationRegistry(
  (a) => a.destroy()
), to = /* @__PURE__ */ new Map(), eh;
function eM(a, n) {
  to.set(a, n), eh ?? (eh = setInterval(() => {
    for (const [l, s] of to)
      Wh(l) || (to.delete(l), s());
    to.size || (clearInterval(eh), eh = void 0);
  }, 1e3));
}
function tM(a, n, l) {
  const s = Yy(a).options, o = n.get(), f = {};
  for (const d in o) {
    const h = `default${d[0].toUpperCase()}${d.slice(1)}`;
    h in s && l[d] === void 0 && (f[h] = o[d]);
  }
  return f;
}
var ev = /* @__PURE__ */ new WeakMap();
function nM(a) {
  let n = ev.get(a);
  if (n)
    return n;
  const l = Gy(a, tb);
  let s = !1;
  return n = (o) => {
    if (s = !o, o)
      return l(o);
    queueMicrotask(() => {
      s && l(null);
    });
  }, ev.set(a, n), n;
}
function nb(a, n, l, s) {
  bS(a, l.id);
  const o = {};
  for (const [d, h] of Object.entries(Hy(a))) {
    const m = eb[d];
    m && (o[m] = (g) => {
      h(g.nativeEvent), g.nativeEvent.defaultPrevented && !g.isDefaultPrevented() && g.preventDefault();
    });
  }
  const f = iS(
    Mh(a, n, s),
    (d) => l[Jy[d] ?? d] != null
  );
  return $y(o, l, ZS(f), {
    id: l.id,
    ref: nM(a)
  });
}
function aM(a, n, l = []) {
  const s = Object.keys(a);
  return s.length === Object.keys(n).length && s.every((o) => a[o] === n[o] || l.includes(o));
}
var th = /* @__PURE__ */ new WeakMap();
function iM(a, n) {
  for (const l in { ...a, ...n })
    if (!(typeof a[l] == "function" && typeof n[l] == "function") && !Ol(a[l], n[l]))
      return !0;
  return !1;
}
function lM(a, n, l, s) {
  const { instance: o } = a, [, f] = be.useReducer((S) => S + 1, 0), d = o.part(n, l, !0), h = fo(
    a,
    (S) => ({
      handle: a,
      around: s,
      props: l,
      snapshot: V1(d, l, S),
      // The keys this render read, filled in as it reads them.
      read: /* @__PURE__ */ new Set(),
      attrs: Mh(d, l, S),
      present: Th(d, l, S),
      version: tc(o)
    }),
    s
  ), m = new Proxy(h.snapshot, {
    get(S, M) {
      return typeof M == "string" && h.read.add(M), S[M];
    }
  }), g = be.useRef(h), y = co.get(a);
  y && !y.handed && y.pending.add(g);
  const p = be.useCallback(
    (S, M = !1) => {
      const T = g.current;
      fo(
        T.handle,
        (R) => {
          if (T.read.size) {
            const O = V1(
              d,
              T.props,
              R
            );
            for (const _ of T.read)
              if (!ZE(O[_], T.snapshot[_]))
                return T.snapshot = O, !0;
          }
          const C = Th(d, T.props, R);
          return C !== T.present ? !0 : tc(o) === T.version && !M ? !1 : (T.version = tc(o), C && !aM(
            Mh(d, T.props, R),
            T.attrs,
            S ? void 0 : rS(d)
          ));
        },
        T.around
      ) && f();
    },
    [o, d]
  );
  be.useLayoutEffect(() => {
    var M;
    const S = d.props !== l && iM(d.props, l);
    cS(d, l), y == null || y.pending.delete(g), d.el && !Wh(o) && $h.set(o, d.el), g.current = h, p(!0), S && ((M = th.get(o)) == null || M.forEach((T) => T()));
  });
  const b = sS(d, l);
  return be.useLayoutEffect(() => {
    const S = () => p(!0, !0);
    let M = th.get(o);
    M || th.set(o, M = /* @__PURE__ */ new Set()), M.add(S);
    const T = uS(
      d,
      () => {
        rs != null && rs.pending.has(g) || p(!1);
      },
      g.current.props
    );
    return () => {
      M.delete(S), T();
    };
  }, [d, b, p]), m;
}
var nh = (a) => typeof a == "object" ? a.kind : a, tv = (a, n) => {
  if (typeof a != "object")
    return;
  const [l, s = n] = a.from.split(".");
  return { slot: l, prop: s };
}, ju = (a) => a.replace(/(^|-)(\w)/g, (n, l, s) => s.toUpperCase());
function ah(a, n) {
  const l = {}, s = {};
  for (const o in a)
    (o in n ? l : s)[o] = a[o];
  return [l, s];
}
var nv = /* @__PURE__ */ new WeakMap();
function Jh(a) {
  let n = nv.get(a);
  return n || nv.set(
    a,
    n = {
      context: be.createContext(null),
      provides: /* @__PURE__ */ new Set(),
      keyed: /* @__PURE__ */ new Set()
    }
  ), n;
}
function rM({
  handle: a,
  children: n
}) {
  const { context: l } = Jh(a.primitive), s = be.useMemo(() => ({ handle: a, around: {} }), [a]);
  return /* @__PURE__ */ re.jsx(l.Provider, { value: s, children: n });
}
function Nl(a, n, l, s = {}, o = "div") {
  const f = typeof a == "function" ? a : a.primitive, { context: d, provides: h, keyed: m } = Jh(f), g = be.useContext(d), y = typeof a == "function" ? g == null ? void 0 : g.handle : a;
  if (!y)
    throw new Error(
      `The ${f.name} ${n} part must be used inside its root.`
    );
  const { render: p, ...b } = s, S = be.useMemo(
    () => ({ handle: y, around: {} }),
    [y]
  ), M = (g == null ? void 0 : g.handle) === y ? g : S, T = m.has(n) ? { ...l, value: l.id } : l, w = h.has(n) ? {
    handle: y,
    around: { ...M.around, [n]: T },
    shown: { ...M.shown, [n]: l }
  } : M, R = lM(
    y,
    n,
    l,
    w.shown
  ), C = y.instance.part(n, l, !0);
  be.useLayoutEffect(() => () => Gy(C, tb)(null), [C]);
  const O = fo(
    y,
    (B) => {
      if (!Th(C, l, B))
        return;
      const Y = Ih(p), Q = be.isValidElement(Y) ? Y.props.id : void 0, X = Q === void 0 ? b : { ...b, id: Q };
      return nb(C, l, X, B);
    },
    w.shown
  ), _ = O ? Zh(o, O, p, R) : null;
  return w === g ? _ : /* @__PURE__ */ re.jsx(d.Provider, { value: w, children: _ });
}
function ab(a, n) {
  const l = Yy(a), { context: s, provides: o, keyed: f } = Jh(a);
  for (const [g, y] of Object.entries(l.slots))
    for (const p in y) {
      const b = tv(y[p], p);
      b && o.add(b.slot), nh(y[p]) === "key" && f.add(g);
    }
  const d = ju(a.name ?? ""), h = {};
  function m(g) {
    const [y, p] = ah(g, l.options), b = po(
      a,
      y
    );
    return n.root ? Nl(
      b,
      "root",
      ...ah(p, l.slots.root ?? {}),
      n.root
    ) : /* @__PURE__ */ re.jsx(rM, { handle: b, children: g.children });
  }
  m.displayName = d, h.Root = m;
  for (const [g, y] of Object.entries(n)) {
    if (g === "root")
      continue;
    const p = l.slots[g] ?? {}, b = Object.keys(p).filter((T) => nh(p[T]) === "id"), S = Object.keys(p).find((T) => nh(p[T]) === "key"), M = (T) => {
      var O;
      const [w, R] = ah(T, p);
      T.id !== void 0 && (R.id = T.id);
      for (const _ of b) {
        const B = be.useId();
        w[_] ?? (w[_] = B);
      }
      const C = be.useContext(s);
      S && (w.id ?? (w.id = (O = C == null ? void 0 : C.handle.api) == null ? void 0 : O.internal.keyOf(w[S])));
      for (const _ in p) {
        const B = p[_], Y = tv(B, _);
        if (!Y || w[_] !== void 0)
          continue;
        const Q = C == null ? void 0 : C.around[Y.slot];
        if (!Q && B.required)
          throw new Error(
            `<${M.displayName}> must be used inside <${d}${ju(Y.slot)}>.`
          );
        w[_] = Q == null ? void 0 : Q[Y.prop];
      }
      return Nl(
        a,
        g,
        w,
        R,
        y
      );
    };
    M.displayName = d + ju(g), h[ju(g)] = M;
  }
  return h;
}
function sM({
  disabled: a,
  focusableWhenDisabled: n,
  type: l,
  pendingAnnouncement: s,
  debug: o,
  onClick: f,
  render: d,
  ...h
}) {
  const m = po(US, {
    disabled: a,
    focusableWhenDisabled: n,
    type: l,
    pendingAnnouncement: s,
    debug: o
  }), g = (y) => {
    m.api.internal.press(
      y.nativeEvent,
      (p) => f == null ? void 0 : f(y, p)
    ), y.nativeEvent.defaultPrevented && !y.isDefaultPrevented() && y.preventDefault();
  };
  return Nl(
    m,
    "root",
    {},
    {
      ...h,
      render: (y, p) => Zh("button", { ...y, onClick: g }, d, p)
    },
    "button"
  );
}
const oM = {
  sm: "h-8 gap-1.5 px-4 text-[13px] [&_svg]:size-3.5",
  md: "h-10 gap-2 px-5 text-sm [&_svg]:size-4",
  lg: "h-12 gap-2 px-6 text-[15px] [&_svg]:size-[18px]",
  xl: "h-16 gap-2.5 px-8 text-lg [&_svg]:size-5"
}, uM = {
  // Text follows the glass's own tone once it draws, so it reads on any backdrop.
  clear: "border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900",
  tinted: ""
};
function pc({
  children: a,
  material: n = "clear",
  size: l = "md",
  icon: s,
  iconPosition: o = "end",
  tint: f,
  pull: d = !0,
  asChild: h = !1,
  tempo: m,
  className: g = "",
  type: y = "button",
  ...p
}) {
  const b = h ? `${be.Children.only(a).props.className ?? ""} ${g}` : g, M = `inline-flex shrink-0 cursor-pointer items-center justify-center ${/(^|\s)!?rounded-/.test(b) ? "" : "rounded-full"} font-semibold whitespace-nowrap select-none outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:opacity-40 [&_svg]:shrink-0 ${oM[l]} ${uM[n]}`, T = (w) => /* @__PURE__ */ re.jsxs(re.Fragment, { children: [
    /* @__PURE__ */ re.jsx(Lh, { material: n, tint: f, pull: d }),
    s && o === "start" && /* @__PURE__ */ re.jsx($u, { children: s }),
    /* @__PURE__ */ re.jsx($u, { children: w }),
    s && o === "end" && /* @__PURE__ */ re.jsx($u, { children: s })
  ] });
  if (h) {
    const w = be.Children.only(a);
    return be.cloneElement(
      w,
      { ...p, "data-glass-host": "", "data-glass-tempo": m, className: `${M} ${w.props.className ?? ""} ${g}` },
      T(w.props.children)
    );
  }
  return /* @__PURE__ */ re.jsx(sM, { "data-glass-host": "", "data-glass-tempo": m, type: y, className: `${M} ${g}`, ...p, children: T(a) });
}
var ib = be.createContext(null), cM = () => () => {
}, fM = () => 0;
function dM(a) {
  return lb(be.useContext(ib));
}
function lb(a, n) {
  const l = a ? () => tc(a.instance) : fM;
  return be.useSyncExternalStore(
    a ? a.instance.subscribe : cM,
    l,
    l
  ), a ? {
    name: a.name,
    disabled: a.disabled,
    // Merges the field's attributes for its control into the control's props,
    // keeping the control's own description ahead of the field's. The field
    // decides the id.
    props: (s) => {
      const o = s["aria-labelledby"], f = JS(
        a,
        "control",
        { id: s.id, describedBy: s["aria-describedby"] },
        {
          ...s,
          id: void 0,
          "aria-labelledby": lS(o) ? void 0 : o
        }
      );
      return {
        ...f,
        "aria-labelledby": f["aria-labelledby"] ?? o,
        "data-slot": s["data-slot"]
      };
    }
  } : null;
}
function hM(a, n) {
  const l = Ih(n), s = be.isValidElement(l) ? l.props["aria-describedby"] : void 0;
  if (s === void 0 || !be.isValidElement(l))
    return [a, l];
  const o = be.cloneElement(l, {
    "aria-describedby": void 0
  });
  return [{ ...a, "aria-describedby": s }, o];
}
function e0(a, n, l, s) {
  return !a && !s ? l : (o, f) => {
    const [d, h] = a ? hM(o, l) : [o, l];
    return be.createElement(
      be.Fragment,
      null,
      Zh(n, a ? a.props(d) : d, h, f),
      s
    );
  };
}
var _h = /* @__PURE__ */ new WeakMap(), mM = (a) => {
  const n = a.value ?? a.defaultValue ?? "";
  return { value: n, filled: n !== "" };
}, gM = (a) => a.value === void 0 ? {} : { value: a.value, filled: a.value !== "" };
function pM({
  store: a,
  options: n,
  element: l
}, s, o) {
  const f = () => l(o), d = () => n().value !== void 0;
  let h = !1;
  const m = (b) => a.set({ value: b, filled: b !== "" });
  function g(b, S, M) {
    if (!s("value", b, { reason: S, event: M }))
      return !1;
    d() || m(b);
    const T = f();
    return !T || T.value === b || (h = !0, ph(T, b, { asUser: !0 }), h = !1), !0;
  }
  function y(b, S) {
    var C;
    if (h)
      return;
    const M = a.get().value, T = b.value;
    if (T === M)
      return;
    if (s("value", T, { reason: "input-change", event: S })) {
      d() || m(T);
      return;
    }
    if (S.isComposing)
      return;
    const w = T.length - M.length, R = Math.max(0, (b.selectionStart ?? T.length) - w);
    b.value = M, (C = b.setSelectionRange) == null || C.call(b, R, R);
  }
  const p = {
    getValue: () => a.get().value,
    setValue: (b, {
      reason: S = "imperative",
      event: M
    } = {}) => g(b, S, M),
    clear: ({
      reason: b = "imperative",
      event: S
    } = {}) => g("", b, S),
    focus: () => {
      var b;
      return (b = f()) == null ? void 0 : b.focus();
    },
    internal: {
      clearPress: (b) => g("", "clear-press", b),
      bind(b) {
        _h.set(b, p), d() || (b.value === "" && b.defaultValue === "" && ph(b, a.get().value), m(b.value));
        const S = [
          // Typing goes through `change` below, and resets through the reset listener.
          Sy(b, (M) => {
            M === "write" && !d() && m(b.value);
          }),
          // Bound on the element, so it runs before frameworks hear the event at their root.
          ec(b, "input", (M) => y(b, M)),
          // Browsers differ on whether an `input` follows the end of a composition.
          ec(b, "compositionend", (M) => y(b, M)),
          // A reset puts the default back, unless the change is canceled. The
          // browser restores the element's own default, which React moves with
          // a controlled input's value, so `defaultValue` wins when it's set.
          ec(
            b.ownerDocument,
            "reset",
            (M) => {
              M.target === b.form && Hh(M, () => {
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
          _h.delete(b), S.forEach((M) => M());
        };
      }
    }
  };
  return p;
}
function vM(a, n, l) {
  const s = a == null ? void 0 : a.target;
  if (!(s instanceof Element) || !n || !l)
    return;
  const o = s.closest(
    "button, a[href], input, textarea, select, label, [tabindex]"
  );
  o && n.contains(o) || l.focus();
}
function yM() {
  return UE();
}
function bM(a, n) {
  return {
    filled: a.filled,
    disabled: !!n.disabled,
    readOnly: !!n.readOnly,
    required: !!n.required
  };
}
function xM(a, n) {
  return {
    "data-filled": a.filled ? "" : void 0,
    "data-disabled": n.disabled ? "" : void 0,
    "data-readonly": n.readOnly ? "" : void 0,
    "data-required": n.required ? "" : void 0
  };
}
var wM = /* @__PURE__ */ gc({
  name: "input",
  options: {
    value: "string",
    defaultValue: "string",
    onValueChange: "callback",
    controller: "value"
  },
  state: (a) => mM(a),
  live: ["value"],
  sync: gM,
  api: (a) => pM(a, Zy(a), "root"),
  slots: (a) => ({
    root: a({
      props: { disabled: "boolean", readOnly: "boolean", required: "boolean" },
      state: (n, { props: l }) => bM(n, l),
      attrs: (n, { props: l }) => xM(n, l),
      bind: (n, { api: l }) => l.internal.bind(n)
    })
  }),
  agent: { actions: ["setValue", "clear"] }
}), EM = wM, SM = 'input:not([type="hidden"]), textarea';
function av(a) {
  return {
    "data-filled": a.filled ? "" : void 0,
    "data-disabled": a.disabled ? "" : void 0,
    "data-readonly": a.readOnly ? "" : void 0
  };
}
var MM = /* @__PURE__ */ gc({
  // Its parts are `input-group` and `input-clear`.
  name: "input",
  state: (a) => ({
    filled: !1,
    disabled: !1,
    readOnly: !1
  }),
  api: ({ store: a, element: n }) => {
    Ph();
    const l = () => {
      var s;
      return ((s = n("group")) == null ? void 0 : s.querySelector(SM)) ?? void 0;
    };
    return {
      control: l,
      // Empties the field the way typing would, then returns focus to it.
      clear(s) {
        const o = l();
        if (!o || a.get().disabled || a.get().readOnly)
          return;
        const f = _h.get(o);
        f ? f.internal.clearPress(s) : ph(o, "", { asUser: !0 }), o.focus();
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
      attrs: (n) => av(n),
      // Presses on the group's own text and icons focus the field, like a label would.
      press: ({ api: n, el: l }, s) => vM(s, l, n.control()),
      bind: (n, { store: l, api: s }) => {
        let o, f = !1, d = [], h = !0;
        const m = () => {
          o && l.set({
            filled: o.value !== "",
            disabled: o.disabled || f,
            readOnly: o.readOnly
          });
        }, g = () => {
          if (!h)
            return;
          const p = s.control();
          if (p === o || (d.forEach((S) => S()), d = [], o = p, !o))
            return;
          const b = new MutationObserver(m);
          b.observe(o, { attributeFilter: ["disabled", "readonly"] }), d = [
            Sy(o, m),
            Gh(o, (S) => {
              f = S, m();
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
      attrs: (n) => ({ type: "button", ...av(n) }),
      press: ({ api: n }, l) => n.clear(l)
    })
  }),
  // The Input inside is the component an agent reads and clears.
  agent: { shown: () => !1 }
}), rb = MM, TM = () => {
};
function AM(a, n) {
  return {
    disabled: a.disabled || (n == null ? void 0 : n.disabled),
    readOnly: a.readOnly,
    required: a.required
  };
}
function RM(a, n, l, s) {
  return {
    name: n == null ? void 0 : n.name,
    ...a,
    value: l,
    defaultValue: s,
    onChange: a.onChange ?? (l === void 0 ? void 0 : TM)
  };
}
function CM({
  value: a,
  defaultValue: n,
  onValueChange: l,
  controller: s,
  debug: o,
  render: f,
  ...d
}) {
  const h = dM(), m = po(EM, {
    value: a,
    defaultValue: n,
    onValueChange: l,
    controller: s,
    debug: o
  }), g = {
    ...RM(d, h, a, n),
    render: e0(h, "input", f)
  };
  return Nl(m, "root", AM(d, h), g, "input");
}
var _M = ab(rb, { clear: "button" });
function zM({
  debug: a,
  ...n
}) {
  return Nl(po(rb, { debug: a }), "group", {}, n, "div");
}
_M.Clear;
const OM = {
  sm: { h: 32, pad: 12, text: "text-[16px] sm:text-[13px]", icon: "[&_svg]:size-3.5" },
  md: { h: 40, pad: 16, text: "text-[16px] sm:text-sm", icon: "[&_svg]:size-4" },
  lg: { h: 48, pad: 18, text: "text-[16px]", icon: "[&_svg]:size-[18px]" }
}, DM = 1.25, iv = {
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
}, NM = {
  // Text follows the glass's own tone once it draws, so it reads on any backdrop.
  clear: "border border-black/10 bg-white/70 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-neutral-900/70 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900",
  tinted: ""
}, lv = "ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none", ih = { x: [0, -2, 2, -2, 2, 0], ms: 200, ease: "cubic-bezier(.42,0,1,1)" }, BM = () => typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
function kM(a) {
  const n = document.timeline.currentTime;
  return n !== null && (a.startTime = n), a;
}
const LM = () => /* @__PURE__ */ re.jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.25, strokeLinecap: "round", "aria-hidden": !0, children: /* @__PURE__ */ re.jsx("path", { d: "M7 7l10 10M17 7 7 17" }) });
function UM({
  size: a = "md",
  start: n,
  end: l,
  clearable: s = !0,
  clearLabel: o = "Clear",
  shake: f = !0,
  material: d = "clear",
  tint: h = 0.74,
  blur: m = 3.5,
  optics: g,
  className: y = "",
  inputClassName: p = "",
  controller: b,
  value: S,
  defaultValue: M,
  onValueChange: T,
  disabled: w,
  readOnly: R,
  ...C
}) {
  const O = OM[a], _ = be.useMemo(() => ({ ...iv, ...g, dark: { ...iv.dark, ...g == null ? void 0 : g.dark } }), [g]), [B] = be.useState(yM), Y = b ?? B, [Q, X] = be.useState(() => (M ?? "") !== ""), Se = s && (S !== void 0 ? S !== "" : Q) && !w && !R, K = (U) => {
    Y.clear({ reason: "clear-press", event: U.nativeEvent }), Y.focus();
  }, G = be.useRef(null);
  be.useEffect(() => {
    const U = G.current, te = U == null ? void 0 : U.querySelector("input"), F = (U == null ? void 0 : U.closest('[data-slot="field"]')) ?? U;
    if (!F || !te || !f) return;
    let V;
    const q = () => {
      BM() || (V == null ? void 0 : V.playState) === "running" && Number(V.currentTime ?? 0) < 60 || (V == null || V.cancel(), V = kM(
        F.animate(
          ih.x.map((Pe) => ({ transform: `translateX(${Pe}px)`, easing: ih.ease })),
          { duration: ih.ms }
        )
      ));
    };
    let ie = te.getAttribute("aria-invalid") === "true";
    const oe = new MutationObserver(() => {
      const Pe = te.getAttribute("aria-invalid") === "true";
      Pe && !ie && q(), ie = Pe;
    });
    return oe.observe(te, { attributes: !0, attributeFilter: ["aria-invalid"] }), te.addEventListener("invalid", q), () => {
      oe.disconnect(), te.removeEventListener("invalid", q), V == null || V.cancel();
    };
  }, [f]);
  const H = /(^|\s)!?(w-|max-w-full)/.test(y) ? "" : "w-72 max-w-full";
  return /* @__PURE__ */ re.jsxs(
    zM,
    {
      ref: G,
      "data-glass-host": "",
      style: { height: O.h, paddingLeft: O.pad, paddingRight: O.pad },
      className: `group/glass relative inline-flex shrink-0 cursor-text items-center gap-2 rounded-full has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-40 ${O.text} ${O.icon} ${H} ${NM[d]} ${y}`,
      children: [
        /* @__PURE__ */ re.jsx(Lh, { material: d, tint: h, blur: m, swell: !1, droplet: s ? Se ? "apart" : "merged" : "none", optics: _ }),
        n && /* @__PURE__ */ re.jsx("span", { className: "flex shrink-0 items-center whitespace-nowrap opacity-60 select-none", children: n }),
        /* @__PURE__ */ re.jsx(
          CM,
          {
            controller: Y,
            value: S,
            defaultValue: M,
            disabled: w,
            readOnly: R,
            onValueChange: (U, te) => {
              T == null || T(U, te), queueMicrotask(() => X(Y.getValue() !== ""));
            },
            className: `h-full min-w-0 flex-1 bg-transparent font-medium outline-none placeholder:font-normal placeholder:text-current/50 disabled:cursor-not-allowed ${p}`,
            ...C
          }
        ),
        l && /* @__PURE__ */ re.jsx("span", { className: "flex shrink-0 items-center whitespace-nowrap opacity-60 select-none", children: l }),
        s && /* @__PURE__ */ re.jsxs(re.Fragment, { children: [
          /* @__PURE__ */ re.jsx("span", { "aria-hidden": !0, className: `-ml-2 shrink-0 transition-[width] duration-300 ${lv}`, style: { width: Se ? O.h * DM - O.pad / 2 : 0 } }),
          /* @__PURE__ */ re.jsx(
            "button",
            {
              type: "button",
              "data-glass-drop": "",
              "aria-label": o,
              "aria-hidden": !Se || void 0,
              tabIndex: Se ? 0 : -1,
              onClick: K,
              style: { width: O.h, height: O.h },
              className: `absolute top-1/2 -translate-y-1/2 ${d === "clear" ? "-right-px" : "right-0"} grid cursor-pointer place-items-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] ${Se ? "" : "pointer-events-none"}`,
              children: /* @__PURE__ */ re.jsx(
                "span",
                {
                  "aria-hidden": !0,
                  className: `grid place-items-center transition-[opacity,scale,filter] ${lv} ${Se ? "scale-100 opacity-70 blur-none delay-150 duration-300" : "scale-[.4] opacity-0 blur-[6px] duration-150 motion-reduce:scale-100 motion-reduce:blur-none"}`,
                  children: /* @__PURE__ */ re.jsx(LM, {})
                }
              )
            }
          )
        ] })
      ]
    }
  );
}
var FM = (a) => a.transform !== "none" || a.translate !== "none" || a.scale !== "none" || a.rotate !== "none";
function HM(a, n) {
  for (let l = a; l && l !== n; ) {
    if (l !== a && (l.scrollLeft || l.scrollTop) || FM(getComputedStyle(l)))
      return !0;
    l = l.parentElement;
  }
  return !1;
}
function qM(a, n) {
  const l = {
    x: a.offsetLeft + n.clientLeft,
    y: a.offsetTop + n.clientTop
  };
  if (n === a.ownerDocument.body || HM(a, n))
    return l;
  const s = a.getBoundingClientRect(), o = n.getBoundingClientRect(), f = sb(n), d = (s.left - o.left) * f.width / o.width + n.scrollLeft, h = (s.top - o.top) * f.height / o.height + n.scrollTop;
  return {
    x: Math.abs(d - l.x) < 1 ? d : l.x,
    y: Math.abs(h - l.y) < 1 ? h : l.y
  };
}
function rv(a) {
  let n = 0, l = 0;
  for (let s = a; s; s = s.offsetParent) {
    const o = s.offsetParent;
    if (!o) {
      n += s.offsetLeft, l += s.offsetTop;
      continue;
    }
    const f = qM(s, o);
    n += f.x, l += f.y;
  }
  return { x: n, y: l };
}
function sb(a) {
  const n = getComputedStyle(a), l = (...d) => d.reduce(
    (h, m) => h + (parseFloat(n.getPropertyValue(m)) || 0),
    0
  ), s = n.boxSizing !== "border-box", o = parseFloat(n.width) + (s ? l(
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
    width: Number.isFinite(o) ? o : a.offsetWidth,
    height: Number.isFinite(f) ? f : a.offsetHeight
  };
}
function GM(a, n) {
  const l = rv(a), s = rv(n), o = l.x - s.x - n.clientLeft, f = l.y - s.y - n.clientTop, { width: d, height: h } = sb(a), m = { width: n.scrollWidth, height: n.scrollHeight };
  return {
    left: o,
    top: f,
    width: d,
    height: h,
    right: m.width - (o + d),
    bottom: m.height - (f + h)
  };
}
function jM(a) {
  const n = () => {
    const d = a.list(), h = a.active();
    a.write(h && d ? GM(h, d) : void 0);
  }, l = typeof ResizeObserver > "u" ? void 0 : new ResizeObserver(n), s = /* @__PURE__ */ new Set(), o = () => {
    const d = a.list(), h = new Set(
      d ? [d, ...d.querySelectorAll(a.itemSelector)] : []
    );
    for (const m of s)
      h.has(m) || (s.delete(m), l == null || l.unobserve(m));
    for (const m of h)
      s.has(m) || (s.add(m), l == null || l.observe(m));
    n();
  }, f = a.subscribe(o);
  return queueMicrotask(o), () => {
    f(), l == null || l.disconnect();
  };
}
function XM(a, n, l) {
  if (!a || !n)
    return "none";
  const [s, o] = l === "vertical" ? [a.top, n.top] : [a.left, n.left];
  return o === s ? "none" : l === "vertical" ? o > s ? "down" : "up" : o > s ? "right" : "left";
}
function YM() {
  let a;
  return (n, l) => (a === void 0 && l && (a = n), a === n);
}
function VM(a, n) {
  const { store: l } = a, s = n.key, o = n.remember ?? !0, f = $3(), d = YM();
  let h = null, m = !1;
  const g = (K) => {
    m = !0, l.set({ [s]: K }), m = !1;
  };
  let y = null, p = null;
  const b = () => {
    var K;
    return ((K = n.orientation) == null ? void 0 : K.call(n)) ?? "vertical";
  }, S = (K) => {
    var G;
    return ((G = n.disabled) == null ? void 0 : G.call(n, K)) ?? !1;
  }, M = (K) => {
    var G;
    return ((G = n.focusable) == null ? void 0 : G.call(n, K)) ?? !0;
  }, T = (K) => {
    var G;
    return ((G = n.preferred) == null ? void 0 : G.call(n, K)) ?? !1;
  };
  function w(K = T) {
    const G = f.list();
    if (!G.length || y && !G.some(({ part: U }) => U.key === y.key && M(U)))
      return;
    const H = G.map(({ part: U }) => ({
      key: U.key,
      disabled: S(U),
      focusable: M(U),
      preferred: K(U)
    }));
    return jS(H, h);
  }
  function R() {
    const K = w();
    K !== void 0 && g(K);
  }
  let C = !1, O = !1;
  function _(K) {
    O || (O = K), !C && (C = !0, Oy(() => {
      var G;
      C = !1, R(), Q(), O && ((G = n.onItemsChange) == null || G.call(n)), O = !1;
    }));
  }
  function B(K, G) {
    const H = y = { key: K, from: G }, U = h;
    o && (h = K), g(K), setTimeout(() => {
      Q(), y === H && (y = null, h === K && (h = U), _(!1));
    });
  }
  const Y = (K) => (K.focus(), K.ownerDocument.activeElement === K);
  function Q() {
    if (!y)
      return;
    const K = f.list().find(({ part: U }) => U.key === y.key);
    if (!K || !M(K.part))
      return;
    const G = K.el.ownerDocument.activeElement;
    (!(G === y.from || G === null || G === K.el.ownerDocument.body) || Y(K.el)) && (y = null);
  }
  let X = l.get()[s];
  a.onDestroy(
    l.subscribe(() => {
      const K = X;
      X = l.get()[s], X === null && K !== null && !m && (h = null), X === K && f.size() && _(!1);
    })
  );
  function he() {
    return f.list().filter(({ part: K }) => M(K)).map(({ part: K, el: G }) => ({ key: K.key, props: K.props, el: G }));
  }
  const Se = {
    /** Joins a bound part to the group. Call it from the item slot's `bind` and return its cleanup. */
    bind(K, G) {
      const H = f.add({ key: G.key, el: K, part: G });
      if (y != null && y.left && y.from === K) {
        const ie = y.key;
        y.key = G.key, h === ie && (h = G.key), l.get()[s] === ie && g(G.key), K.ownerDocument.activeElement === K && (p = K);
      }
      const U = () => {
        p = K, o && Se.remember(G.key);
      }, te = () => {
        p === K && (p = null);
      };
      K.addEventListener("focus", U), K.addEventListener("blur", te);
      let F = S(G), V = T(G);
      const q = fS(G, () => {
        S(G) === F && T(G) === V || (F = S(G), V = T(G), _(!1));
      });
      return _(!0), () => {
        q(), K.removeEventListener("focus", U), K.removeEventListener("blur", te);
        const ie = K.ownerDocument, oe = !!ie && (ie.activeElement === K || p === K && ie.activeElement === ie.body);
        if (p === K && (p = null), H(), oe && !y && l.get()[s] === G.key) {
          const Pe = y = { key: G.key, from: K, left: !0 };
          setTimeout(() => {
            y === Pe && (y = null, _(!1));
          });
        }
        _(!0);
      };
    },
    /** The item's `tabindex`: `"0"` for the item with the stop, `"-1"` for the rest. Pure, so `attrs` can call it. */
    tabIndex(K, G) {
      const H = K[s] ?? null;
      if (H !== null)
        return H === G.key ? "0" : "-1";
      const U = n.claims ? n.claims(K, G) : !S(G) && M(G);
      return d(G.key, U) ? "0" : "-1";
    },
    /**
     * Moves focus for a key pressed on an item's element. Returns the key it
     * moved to, the key it moved from and whether Shift was held, so the
     * caller can extend a selection, or `undefined` when the key isn't the
     * group's. At either end without `loop`, `key` is `from`.
     */
    keydown(K, G) {
      var q, ie;
      if (K.defaultPrevented || K.altKey)
        return;
      const H = he(), U = H.find((oe) => oe.el === G);
      if (!U)
        return;
      const te = HS(G);
      let F;
      if (n.move)
        F = n.move(K, { from: U, items: H, rtl: te });
      else if (!K.ctrlKey && !K.metaKey) {
        const oe = GS(K.key, b(), te);
        oe !== void 0 && (F = (ie = H[Ky(
          H.indexOf(U),
          oe,
          H.length,
          ((q = n.loop) == null ? void 0 : q.call(n)) ?? !1
        )]) == null ? void 0 : ie.key);
      }
      if (F === void 0)
        return;
      K.preventDefault();
      const V = H.find((oe) => oe.key === F);
      return (!V || V !== U && !Y(V.el)) && B(F, G), { key: F, from: U.key, shift: K.shiftKey };
    },
    /** The items that can take focus now, in document order, with their elements. */
    items: he,
    /**
     * Focuses an item, or the one with the stop, or the first. An item that
     * isn't rendered or focusable yet takes the stop now and focus once it can.
     */
    focus(K) {
      var H;
      if (K !== void 0) {
        const U = f.list().find(({ part: te }) => te.key === K);
        if (U && M(U.part) && Y(U.el))
          return;
        B(
          K,
          typeof document > "u" ? null : document.activeElement
        );
        return;
      }
      const G = f.list();
      (H = G.find((U) => U.key === X) ?? G[0]) == null || H.el.focus();
    },
    /**
     * Moves the stop to an item as if focus had landed on it, for an item
     * whose focus went elsewhere, like a menubar trigger whose menu took it.
     * A group that doesn't `remember` ignores it, since its stop follows the
     * preferred item.
     */
    remember(K) {
      o && (h = K, g(K));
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
    stopFor: (K) => f.list().some(({ part: G }) => K(G)) ? w(K) : void 0
  };
  return Se;
}
function PM(a, n = {}) {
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
function IM(a) {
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
var ob = (a) => a instanceof HTMLButtonElement;
function ZM(a, n = { group: "group", item: "root" }) {
  const { id: l, store: s, options: o, element: f, props: d } = a, h = Zy(a);
  let m = !1;
  const g = (w) => {
    var R;
    return !((R = w.props) != null && R.disabled) && !li(s.get());
  }, y = VM(a, {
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
      const _ = Qy(w.key, O);
      if (_ !== void 0)
        return C[Ky(
          C.indexOf(R),
          _,
          C.length,
          o().loop ?? !0
        )].key;
    }
  }), p = (w, R, C) => [
    ...C.filter((O) => O !== R),
    ...w !== null && S(w) && !C.includes(w) ? [w] : []
  ];
  qE(a, ["exiting", "stop"], (w, R) => {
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
  const S = (w) => {
    var R;
    return !!((R = f("indicator", w)) != null && R.isConnected);
  }, M = () => {
    const w = f(n.group);
    if (yh(w))
      return w;
    const { value: R } = s.get();
    return R === null ? void 0 : f("input", R);
  }, T = {
    id: l,
    getValue: () => s.get().value,
    isChanged: () => m,
    // Checks a radio, as a user would. Disabled radios and read-only groups ignore it.
    setValue(w, { reason: R = "imperative", event: C } = {}) {
      var Y;
      const O = { reason: R, event: C }, _ = s.get();
      if (li(_) || _.readOnly || w !== null && ((Y = d(n.item, w)) != null && Y.disabled))
        return !1;
      const B = h("value", w, O);
      return B && R !== "restore" && oE(M()), B;
    },
    // Moves focus to the item that holds the tab stop, the checked one if it is enabled.
    focus: () => y.focus(),
    form: () => {
      var w, R, C;
      return ((w = yh(f(n.group))) == null ? void 0 : w.form) ?? ((C = (R = W1(a, "input")[0]) == null ? void 0 : R.el) == null ? void 0 : C.form) ?? null;
    },
    internal: {
      // Checks the radio a press landed on. Rating unchecks a checked one.
      check: (w, R) => T.setValue(w, R),
      reset() {
        tE(o().value, o().defaultValue) || h("value", s.get().initial, { reason: "reset" });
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
        return (w = y.items()[0] ?? W1(a, n.item)[0]) == null ? void 0 : w.el;
      },
      onKeyDown(w, R) {
        if (w.altKey || w.ctrlKey || w.metaKey)
          return;
        if (w.key === "Enter") {
          w.preventDefault(), w.repeat || sE(T.form());
          return;
        }
        if (w.key === " ") {
          ob(R) || w.preventDefault();
          return;
        }
        const C = y.keydown(w, R);
        C && C.key !== C.from && !s.get().readOnly && T.setValue(C.key, { reason: "list-navigation", event: w });
      }
    }
  };
  return T;
}
var QM = ZM;
function nc(a, n, l) {
  return {
    checked: a.value === n,
    disabled: !!l.disabled || li(a),
    readOnly: a.readOnly,
    required: a.required
  };
}
function KM(a, n, l) {
  const { checked: s, disabled: o } = nc(a, n, l);
  return {
    "data-checked": s ? "" : void 0,
    "data-unchecked": s ? void 0 : "",
    "data-disabled": o ? "" : void 0,
    "data-readonly": a.readOnly ? "" : void 0,
    "data-required": a.required ? "" : void 0
  };
}
function $M(a, n, l) {
  const s = mE(a, {
    value: () => l.get().value,
    state: () => l.get().value ?? "",
    restore: n.internal.restore,
    valueMissing: () => l.get().required && l.get().value === null,
    message: () => nE("radio"),
    anchor: n.internal.anchor,
    focus: n.focus,
    reset: n.internal.reset,
    disabled: n.internal.setFormDisabled,
    subscribe: l.subscribe
  }), o = (g) => {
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
  return a.addEventListener("click", o), a.addEventListener("focusin", h), m.addEventListener("pointerdown", d, !0), () => {
    s(), a.removeEventListener("click", o), a.removeEventListener("focusin", h), m.removeEventListener("pointerdown", d, !0);
  };
}
var WM = (a) => ({
  "aria-orientation": a.orientation,
  "data-orientation": a.orientation,
  "aria-required": a.required ? "true" : void 0,
  "aria-readonly": a.readOnly ? "true" : void 0,
  "aria-disabled": li(a) ? "true" : void 0,
  "data-disabled": li(a) ? "" : void 0,
  "data-readonly": a.readOnly ? "" : void 0,
  "data-required": a.required ? "" : void 0
});
function JM(a, n, l = () => ({})) {
  return {
    group: a({
      role: "radiogroup",
      keys: { none: "Focus stays on a radio, whose keydown handles them." },
      state: n,
      attrs: WM,
      bind: (s, { api: o, store: f }) => $M(s, o, f)
    }),
    item: a({
      role: "radio",
      focus: "roving",
      keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter", " "],
      props: { value: "string", disabled: "boolean" },
      // Until there's a stop, the checked item holds it, or with nothing
      // checked, the first enabled one claims it: those hear a change to null.
      // Radios never read which indicators are exiting.
      selects: WE({
        value: ({ key: s }) => [s, null],
        stop: ({ key: s }) => [s, null],
        exiting: []
      }),
      state: (s, { key: o, props: f }) => nc(s, o, f),
      attrs: (s, { key: o, props: f, api: d }) => {
        const { checked: h, disabled: m } = nc(s, o, f);
        return {
          type: "button",
          "aria-checked": String(h),
          // Disabled items are skipped, like native radios.
          disabled: f.disabled ? "" : void 0,
          "aria-disabled": m ? "true" : void 0,
          tabindex: m ? f.disabled ? void 0 : "-1" : d.internal.roving.tabIndex(s, { key: o, props: f }),
          ...KM(s, o, f),
          ...l(s, o, d)
        };
      },
      press({ api: s, key: o, props: f }, d) {
        d == null || d.preventDefault(), !f.disabled && s.internal.check(o, { reason: "item-press", event: d });
      },
      on: {
        // A group's disabled leaves the item focusable to scripts, so a press
        // mustn't focus it either, like a disabled native radio.
        mousedown: (s, { store: o, key: f, props: d }) => {
          nc(o.get(), f, d).disabled && s.preventDefault();
        },
        keydown: (s, { api: o, el: f }) => o.internal.onKeyDown(s, f),
        keyup: (s, { api: o, el: f, key: d, props: h }) => {
          s.key === " " && !ob(f) && !h.disabled && o.internal.check(d, { reason: "item-press", event: s });
        }
      },
      bind(s, o) {
        const f = o.api.internal.roving.bind(s, o), d = pE(s);
        return () => {
          d(), f();
        };
      }
    }),
    // React and Vue: a native radio per item, so the form submits, resets and validates them.
    input: a({
      props: { value: "string", disabled: "boolean" },
      attrs: (s, { id: o, key: f, props: d }) => ({
        type: "radio",
        // Required radios need a group to validate as one.
        name: s.name ?? (s.required ? o : void 0),
        value: f,
        form: s.form,
        checked: s.initial === f ? "" : void 0,
        required: s.required ? "" : void 0,
        disabled: s.disabled || d.disabled ? "" : void 0,
        "aria-hidden": "true",
        tabindex: "-1",
        style: cE
      }),
      bind: (s, { api: o, store: f, key: d }) => hE(s, {
        checked: () => f.get().value === d,
        subscribe: f.subscribe,
        // The browser focuses an invalid radio on submit. Focus goes to the group's tab stop.
        focus: o.focus,
        control: () => o.internal.radio(d),
        activate: (h) => {
          o.internal.itemProps(d).disabled || o.internal.check(d, { reason: "item-press", event: h });
        },
        reset: o.internal.reset,
        disabled: o.internal.setFormDisabled
      })
    })
  };
}
var e5 = { group: "root", item: "item" }, t5 = [
  "left",
  "right",
  "top",
  "bottom",
  "width",
  "height"
], sv = (a) => qS(a.orientation, "horizontal"), n5 = /* @__PURE__ */ gc({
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
  state: (a) => PM(a, {
    orientation: sv(a),
    direction: "none"
  }),
  sync: (a) => ({
    ...IM(a),
    orientation: sv(a)
  }),
  api: (a) => QM(a, e5),
  slots: (a) => {
    const { group: n, item: l, input: s } = JM(a, (o) => ({
      value: o.value,
      disabled: li(o),
      readOnly: o.readOnly,
      required: o.required,
      orientation: o.orientation ?? "horizontal"
    }));
    return {
      root: n,
      item: l,
      input: s,
      indicator: a({
        role: "presentation",
        state: (o) => ({
          value: o.value,
          orientation: o.orientation ?? "horizontal",
          direction: o.direction ?? "none"
        }),
        attrs: (o) => ({
          "data-orientation": o.orientation,
          "data-activation-direction": o.direction ?? "none"
        }),
        bind(o, { api: f, store: d }) {
          let h = d.get().value;
          const m = (g) => {
            var y;
            return g === null || (y = f.internal.radio(g)) == null ? void 0 : y.getBoundingClientRect();
          };
          return jM({
            list: () => f.internal.group() ?? o.parentElement,
            active: () => {
              const { value: g } = d.get();
              return g === null ? void 0 : f.internal.radio(g);
            },
            itemSelector: '[role="radio"]',
            subscribe: (g) => d.subscribe(() => {
              if (d.get().value === h)
                return;
              const y = XM(
                m(h),
                m(d.get().value),
                d.get().orientation ?? "horizontal"
              );
              h = d.get().value, o.setAttribute("data-activation-direction", y), d.set({ direction: y }), g();
            }),
            write(g) {
              for (const y of t5)
                g ? o.style.setProperty(
                  `--segmented-control-indicator-${y}`,
                  `${g[y]}px`
                ) : o.style.removeProperty(
                  `--segmented-control-indicator-${y}`
                );
            }
          });
        }
      })
    };
  },
  agent: { actions: ["setValue"], closed: !0 }
}), vc = n5, a5 = ab(vc, { indicator: "span" });
function i5({
  value: a,
  defaultValue: n,
  onValueChange: l,
  disabled: s,
  readOnly: o,
  required: f,
  name: d,
  form: h,
  loop: m,
  orientation: g,
  controller: y,
  debug: p,
  render: b,
  ...S
}) {
  const M = lb(be.useContext(ib)), T = po(vc, {
    value: a,
    defaultValue: n,
    onValueChange: l,
    disabled: s || (M == null ? void 0 : M.disabled),
    readOnly: o,
    required: f,
    name: d ?? (M == null ? void 0 : M.name),
    form: h,
    loop: m,
    orientation: g,
    controller: y,
    debug: p
  });
  return Nl(
    T,
    "root",
    {},
    { ...S, render: e0(M, "div", b) }
  );
}
function l5(a) {
  return Nl(vc, "input", a, {}, "input");
}
function r5({
  value: a,
  disabled: n,
  render: l,
  ...s
}) {
  return Nl(
    vc,
    "item",
    { value: a, disabled: n },
    { ...s, render: e0(null, "button", l, /* @__PURE__ */ re.jsx(l5, { value: a, disabled: n })) },
    "button"
  );
}
a5.Indicator;
const zh = 80, Xu = zh * 1.35 / 120, s5 = 0.12, o5 = 0.35, u5 = 100, c5 = 80;
function ov(a, n, l) {
  const s = getComputedStyle(a).borderTopLeftRadius;
  return s.endsWith("%") ? Math.min(n, l) * parseFloat(s) / 100 : parseFloat(s) || 0;
}
const uv = /* @__PURE__ */ new WeakMap();
function cv(a, n, l, s, o, f, d, h) {
  let m = uv.get(n);
  m || uv.set(n, m = /* @__PURE__ */ new Map());
  let g = m.get(l);
  if (!g) {
    const y = n.cloneNode(!0);
    y.removeAttribute("class"), y.setAttribute("xmlns", "http://www.w3.org/2000/svg"), y.setAttribute("width", String(f)), y.setAttribute("height", String(d)), y.style.color = l, g = new Image(), g.onload = h, g.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(y))}`, m.set(l, g);
  }
  g.complete && g.naturalWidth && a.drawImage(g, s, o, f, d);
}
const fv = (a) => !!a && a !== "transparent" && !/rgba\(.*,\s*0\)$/.test(a) && !/\/\s*0\)$/.test(a);
function f5(a, n, l, s, o, f) {
  const d = l.getBoundingClientRect();
  let h;
  try {
    h = Intl.getCanonicalLocales(document.documentElement.lang)[0];
  } catch {
  }
  const m = (g) => {
    var M;
    if (g instanceof HTMLCanvasElement || g.hasAttribute("data-glass-highlight")) return;
    const y = getComputedStyle(g);
    if (y.display === "none" || y.visibility === "hidden") return;
    const p = g.getBoundingClientRect(), b = p.left - d.left, S = p.top - d.top;
    if (g instanceof SVGSVGElement) {
      if (p.width < 1 || p.height < 1) return;
      cv(a, g, o(y.color), b, S, p.width, p.height, f), cv(n, g, s, b, S, p.width, p.height, f);
      return;
    }
    if (y.display !== "contents" && p.width > 1 && p.height > 1) {
      const T = Math.min(parseFloat(y.borderTopLeftRadius) || 0, p.width / 2, p.height / 2);
      fv(y.backgroundColor) && (a.beginPath(), a.roundRect(b, S, p.width, p.height, T), a.fillStyle = y.backgroundColor, a.fill());
      const w = parseFloat(y.borderTopWidth) || 0;
      w > 0 && y.borderTopStyle !== "none" && fv(y.borderTopColor) && (a.beginPath(), a.roundRect(b + w / 2, S + w / 2, p.width - w, p.height - w, Math.max(0, T - w / 2)), a.lineWidth = w, a.strokeStyle = y.borderTopColor, a.stroke());
    }
    for (const T of g.childNodes)
      if (T instanceof Element) m(T);
      else if (T.nodeType === Node.TEXT_NODE && ((M = T.textContent) != null && M.trim())) {
        const w = document.createRange();
        w.selectNodeContents(T);
        const R = w.getBoundingClientRect();
        if (R.width < 1) continue;
        const C = T.textContent.trim(), O = y.textTransform === "uppercase" ? C.toLocaleUpperCase(h) : y.textTransform === "lowercase" ? C.toLocaleLowerCase(h) : C;
        for (const [_, B] of [
          [a, o(y.color)],
          [n, s]
        ]) {
          _.font = `${y.fontStyle} ${y.fontWeight} ${y.fontSize} ${y.fontFamily}`, _.letterSpacing = y.letterSpacing === "normal" ? "0px" : y.letterSpacing, _.textAlign = "left", _.textBaseline = "alphabetic";
          const Y = _.measureText(O);
          _.fillStyle = B, _.fillText(O, R.left - d.left, R.top - d.top + (R.height - Y.fontBoundingBoxAscent - Y.fontBoundingBoxDescent) / 2 + Y.fontBoundingBoxAscent);
        }
      }
  };
  m(l);
}
function d5({ value: a, disabled: n = !1 }) {
  const l = be.useRef(null), s = be.useRef(null);
  return be.useEffect(() => {
    const o = l.current, f = o == null ? void 0 : o.parentElement, d = o == null ? void 0 : o.getContext("2d"), h = n ? null : mo();
    if (!o || !f || !d || !h) return;
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    let g = null, y = !1, p = !1, b = -1, S = !1, M = null, T = null, w = !1, R = !1, C = 0, O = 0, _ = null, B = [0, 0, 0], Y = [1, 1, 1], Q = "white", X = [1, 1, 1];
    const he = (fe) => {
      const [De, qe, Le] = fe.map((ut) => ut <= 0.04045 ? ut / 12.92 : ((ut + 0.055) / 1.055) ** 2.4);
      return 0.2126 * De + 0.7152 * qe + 0.0722 * Le;
    }, Se = (fe) => {
      const De = h.resolveColor(fe), qe = he([0, 1, 2].map((ut) => Nn(X[ut], De[ut], De[3]))), Le = he(X);
      return (Math.max(qe, Le) + 0.05) / (Math.min(qe, Le) + 0.05);
    }, K = (fe) => Se(Q) >= Se(fe) ? Q : fe, G = { x: 0, v: 0 }, H = { x: 0, v: 0 }, U = { x: 0, v: 0 }, te = { x: 0, v: 0 }, F = { x: 0, v: 0 }, V = { x: 0, v: 0 }, q = { x: 1, v: 0 }, ie = (fe) => {
      G.x = fe.x, H.x = fe.y, U.x = fe.w, te.x = fe.h, F.x = fe.r ?? Math.min(fe.w, fe.h) / 2, G.v = H.v = U.v = te.v = F.v = 0;
    }, oe = () => [...f.querySelectorAll('[role="radio"], [role="tab"]')].map((fe) => {
      const De = f.getBoundingClientRect(), qe = fe.getBoundingClientRect();
      return { el: fe, x: qe.left - De.left + qe.width / 2, y: qe.top - De.top + qe.height / 2, w: qe.width, h: qe.height };
    }), Pe = (fe, De) => {
      let qe = null, Le = 1 / 0;
      for (const ut of oe()) {
        const je = Math.abs(ut.x - fe) + Math.abs(ut.y - De) * 4;
        je < Le && (Le = je, qe = ut);
      }
      return qe;
    }, I = () => {
      y = !1, V.x = V.v = 0, w = R = !1, q.x = 1, q.v = 0, _ == null || _.cancel(), _ = null, g && ie(g), delete f.dataset.glassMoving, delete f.dataset.glassTraveling, ee.dirty = !0, setTimeout(() => {
        var De;
        const fe = (De = f.querySelector("[data-glass-highlight]")) == null ? void 0 : De.parentElement;
        !y && fe && (Q = getComputedStyle(fe).color);
      }, 400);
    };
    let ze = !1;
    const z = () => {
      y || !g || (ie(g), y = !0);
    }, ee = {
      canvas: o,
      ctx: d,
      dirty: !1,
      visible: !1,
      step: (fe, De) => {
        if (!y || !g) return !1;
        if (De)
          return I(), !1;
        let qe = g;
        if (M !== null) {
          const un = oe(), hn = Pe(M, T ?? H.x);
          if (hn && un.length) {
            const Jt = un.map((ge) => ge.x);
            qe = { x: Ze(M, Math.min(...Jt), Math.max(...Jt)), y: hn.y, w: hn.w, h: hn.h, r: g.r };
          }
        } else w && (qe = { x: G.x, y: H.x, w: U.x, h: te.x, r: g.r });
        const Le = M !== null ? Fa.drag : Fa.slide, ut = pa(G, qe.x, Le, fe), je = pa(H, qe.y, Le, fe), gt = pa(U, qe.w, Le, fe), wt = pa(te, qe.h, Le, fe), yt = qe.r !== null && pa(F, qe.r, Le, fe), Nt = M === null && Math.hypot(G.x - qe.x, H.x - qe.y) > g.w * 0.06;
        ze && !Nt && !p && !w && !R && h.light(ee, { brief: !0 }), ze = Nt;
        const Yt = p || Nt || w;
        !Yt || R ? delete f.dataset.glassTraveling : "glassMoving" in f.dataset && (f.dataset.glassTraveling = "");
        const dn = pa(V, Yt ? 1 : 0, Fa.press, fe), Zt = pa(q, R ? 0 : 1, Fa.press, fe);
        if (R && q.x < 0.02)
          return I(), !1;
        const Vt = ut || je || gt || wt || dn || yt || Zt;
        return !Vt && !p && !w && !h.lit(ee) && I(), Vt;
      },
      lens: () => {
        if (!y || !g) return null;
        const fe = Ze(q.x, 0, 1.15);
        if (fe < 0.02) return null;
        const De = Ze(V.x, -0.12, 1.15), qe = Ze(V.x), Le = 1 - qe, ut = 16, je = Math.max(g.h, te.x), gt = Math.round(je * 0.3 + 6), wt = Math.round(je * 1.1 + 8), yt = f.getBoundingClientRect(), Nt = te.x / zh * fe, Yt = 1 + o5 * De, dn = U.x / 2 * (1 + s5 * De) * fe, Zt = te.x / 2 * Yt * fe, Vt = Nn(zh * 0.42, 62 * Xu, qe), un = g.r === null, hn = un ? 999 : Math.min(F.x * Yt * fe, dn, Zt);
        return {
          left: -ut,
          top: -gt,
          width: f.offsetWidth + 2 * ut,
          height: f.offsetHeight + gt + wt,
          unit: Nt,
          cx: ut + G.x,
          cy: gt + H.x,
          hx: dn,
          hy: Zt,
          radius: hn,
          bodyX: 0,
          // Shading deeper than a square corner would meet in diagonal seams: the bevel stays
          // within the corner, and the bend keeps the depth it has on a pill.
          bevel: un ? Vt : Math.min(Vt, hn / Nt * 1.2),
          band: un ? void 0 : Vt * 0.35,
          shadow: 0.12 * Nn(0.55, 1, qe),
          shadowSoftness: 34 * Xu * Nn(0.6, 1, qe),
          shadowOffset: 22 * Xu * Nn(0.5, 1, qe),
          strength: qe,
          color: B,
          surface: Y,
          edgeClear: 0,
          refraction: {
            paint: (Jt, ge) => {
              Jt.translate(ut, gt), ge.translate(ut, gt), f5(Jt, ge, f, Q, K, () => {
                ee.dirty = !0, h.wake();
              });
            },
            refract: Nn(6, 37, qe) * Xu * Nn(0.06, 1, qe),
            magnify: 0.12 * qe,
            dispersion: 0.12 * qe,
            blurCenter: Nn(0.35, 4, Le),
            blurEdge: Nn(2.2, 4, Le),
            frost: Le
          },
          cursorLight: !0,
          pointerLight: !0,
          // What the lens's rim mirrors while it travels (clear): the page around the options.
          reflection: {
            height: je,
            paint: (Jt, ge) => {
              ey(Jt, document.body, { left: yt.left - ut, top: yt.top - gt, width: f.offsetWidth + 2 * ut, height: f.offsetHeight + gt + wt }, ge, {
                skip: (Xe) => Xe === o || Xe.hasAttribute("data-glass-skip"),
                onStale: () => {
                  ee.dirty = !0, h.wake();
                }
              });
            }
          },
          screenX: yt.left + G.x,
          screenY: yt.top + H.x
        };
      },
      // The flat highlight hides only once the lens has drawn its first frame.
      drawn: () => {
        !y || "glassMoving" in f.dataset || (f.dataset.glassMoving = "", f.dataset.glassTraveling = "");
      },
      lost: () => {
        clearTimeout(C), clearTimeout(O), p = !1, b = -1, M = T = null, I();
      }
    }, k = () => {
      const fe = f.querySelector("[data-glass-highlight]"), De = fe == null ? void 0 : fe.parentElement;
      if (!fe || !De) return null;
      const qe = f.getBoundingClientRect(), Le = De.getBoundingClientRect();
      if (Le.width < 2 || Le.height < 2) return null;
      const ut = h.resolveColor(getComputedStyle(fe).backgroundColor);
      B = [ut[0], ut[1], ut[2]];
      const je = h.resolveColor(hc(f.parentElement));
      Y = [je[0], je[1], je[2]];
      const gt = h.resolveColor(getComputedStyle(f).backgroundColor);
      X = [Nn(je[0], gt[0], gt[3]), Nn(je[1], gt[1], gt[3]), Nn(je[2], gt[2], gt[3])];
      const wt = getComputedStyle(De);
      y || (Q = wt.color);
      let yt = ov(fe, Le.width, Le.height);
      (wt.overflowX !== "visible" || wt.overflowY !== "visible") && (yt = Math.max(yt, ov(De, Le.width, Le.height)));
      const Nt = Le.width, Yt = Le.height;
      return { x: Le.left - qe.left + Nt / 2, y: Le.top - qe.top + Yt / 2, w: Nt, h: Yt, r: yt >= Math.min(Nt, Yt) / 2 - 0.5 ? null : yt };
    }, Me = (fe) => {
      const De = Q, qe = g, Le = k();
      if (!(Le && qe && Math.abs(Le.x - qe.x) < 0.5 && Math.abs(Le.y - qe.y) < 0.5 && Math.abs(Le.w - qe.w) < 0.5 && Math.abs(Le.h - qe.h) < 0.5 && Le.r === qe.r)) {
        if (w && (w = R = !1, clearTimeout(O), _ == null || _.cancel(), _ = null), !fe || S || !Le || !qe || !ee.visible || m.matches) {
          g = Le, y && !p && I();
          return;
        }
        Q = De, z(), g = Le, h.wake();
      }
    };
    s.current = Me, Me(!1);
    let ve = 0, Be = 0, ke = !1;
    const me = (fe) => fe.clientX - f.getBoundingClientRect().left, _e = () => {
      if (C = 0, !p || y || !g || !ee.visible) return;
      const fe = M ?? ve, De = Pe(fe, Be);
      if (!De) return;
      const qe = oe().map((ut) => ut.x);
      ie({ x: Ze(fe, Math.min(...qe), Math.max(...qe)), y: De.y, w: De.w, h: De.h, r: g.r }), q.x = q.v = 0, V.x = 1, V.v = 0, w = y = !0, M = fe, T = Be;
      const Le = f.querySelector("[data-glass-highlight]");
      _ = (Le == null ? void 0 : Le.animate([{ opacity: getComputedStyle(Le).opacity }, { opacity: 0 }], { duration: 140, easing: "ease-out", fill: "both" })) ?? null, h.wake();
    }, We = () => {
      O = 0, !(!w || p) && (R = !0, _ == null || _.reverse(), h.wake());
    }, ce = (fe) => {
      if (fe.pointerId !== b) return;
      const De = me(fe);
      !ke && Math.abs(De - ve) < 4 || (ke = !0, M = De, C && (clearTimeout(C), _e()), h.wake());
    }, _t = (fe) => {
      if (fe.pointerId === b) {
        if (b = -1, removeEventListener("pointermove", ce), removeEventListener("pointerup", _t), removeEventListener("pointercancel", _t), clearTimeout(C), C = 0, p = !1, ke && M !== null && fe.type === "pointerup") {
          const De = Pe(M, T ?? H.x);
          De && !De.el.querySelector("[data-glass-highlight]") ? (De.el.dispatchEvent(new MouseEvent("mousedown", { bubbles: !0, cancelable: !0, button: 0 })), De.el.click()) : w = !1;
        }
        w && (fe.type === "pointercancel" ? We() : O = window.setTimeout(We, c5)), M = T = null, h.wake();
      }
    }, Mt = (fe) => {
      if (S = !1, fe.button !== 0 || b !== -1 || m.matches || !g || !ee.visible) return;
      const De = fe.target instanceof Element ? fe.target.closest('[role="radio"], [role="tab"]') : null;
      if (!De) return;
      clearTimeout(C), clearTimeout(O), R && I(), p = !0, b = fe.pointerId, ke = !1, ve = me(fe), Be = fe.clientY - f.getBoundingClientRect().top, !y && !De.querySelector("[data-glass-highlight]") && !De.matches(':disabled, [aria-disabled="true"], [data-disabled]') ? C = window.setTimeout(_e, u5) : z(), addEventListener("pointermove", ce), addEventListener("pointerup", _t), addEventListener("pointercancel", _t), h.wake();
    }, xt = () => {
      S = !0;
    };
    f.addEventListener("pointerdown", Mt), f.addEventListener("keydown", xt, { capture: !0 });
    const $e = f.style.touchAction;
    f.style.touchAction = "pan-y";
    const ot = new IntersectionObserver(([fe]) => {
      ee.visible = fe.isIntersecting;
    });
    ot.observe(f);
    const ht = new ResizeObserver(() => {
      y || Me(!1);
    });
    return ht.observe(f), h.add(ee), () => {
      h.remove(ee), d.clearRect(0, 0, o.width, o.height), ot.disconnect(), ht.disconnect(), f.removeEventListener("pointerdown", Mt), f.removeEventListener("keydown", xt, { capture: !0 }), removeEventListener("pointermove", ce), removeEventListener("pointerup", _t), removeEventListener("pointercancel", _t), clearTimeout(C), clearTimeout(O), _ == null || _.cancel(), f.style.touchAction = $e, s.current = null, delete f.dataset.glassMoving, delete f.dataset.glassTraveling;
    };
  }, [n]), be.useEffect(() => {
    var o;
    (o = s.current) == null || o.call(s, !0);
  }, [a]), /* @__PURE__ */ re.jsxs(re.Fragment, { children: [
    /* @__PURE__ */ re.jsx(ay, {}),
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
const h5 = {
  sm: "h-7 px-3 text-xs gap-1.5 [&_svg]:size-3.5",
  md: "h-8 px-3.5 text-[13px] gap-1.5 [&_svg]:size-4",
  lg: "h-10 px-4 text-sm gap-2 [&_svg]:size-4"
};
function m5({
  options: a,
  value: n,
  onValueChange: l,
  name: s,
  size: o = "md",
  highlightClassName: f = "bg-white dark:bg-neutral-700",
  className: d = "",
  ...h
}) {
  return /* @__PURE__ */ re.jsxs(
    i5,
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
        /* @__PURE__ */ re.jsx(d5, { value: n }),
        a.map((m) => {
          const g = m.value === n;
          return /* @__PURE__ */ re.jsxs(
            r5,
            {
              value: m.value,
              "aria-label": m["aria-label"],
              className: `relative inline-flex cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap transition-colors duration-200 outline-none [[data-glass-moving]_&]:transition-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] [&_svg]:shrink-0 ${h5[o]} ${g ? "text-neutral-900 dark:text-white [[data-glass-traveling]_&]:text-neutral-500 dark:[[data-glass-traveling]_&]:text-neutral-400" : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"}`,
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
const g5 = 24e5, lh = 31.5, ts = 256, dv = ["#5227FF", "#FF9FFC", "#B497CF"], hv = { capsule: 0, sphere: 1, box: 2, tetrahedron: 3 }, mv = { conic: 0, radial: 1, random: 2 }, p5 = `#version 300 es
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
}`, v5 = `#version 300 es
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
}`, pi = (a, n, l) => Math.min(l, Math.max(n, a)), y5 = (a) => {
  const n = String(a || "").trim(), l = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(n);
  if (l) {
    const o = l[1].length === 3 ? l[1].replace(/./g, (f) => f + f) : l[1];
    return [0, 2, 4].map((f) => parseInt(o.slice(f, f + 2), 16) / 255);
  }
  const s = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(n);
  return s ? [s[1], s[2], s[3]].map((o) => pi(parseFloat(o) / 255, 0, 1)) : null;
}, b5 = (a) => a <= 0.04045 ? a / 12.92 : Math.pow((a + 0.055) / 1.055, 2.4), x5 = (a) => a <= 31308e-7 ? a * 12.92 : 1.055 * Math.pow(Math.max(a, 0), 1 / 2.4) - 0.055, gv = (a) => {
  const [n, l, s] = a.map(b5), o = Math.cbrt(0.4122214708 * n + 0.5363325363 * l + 0.0514459929 * s), f = Math.cbrt(0.2119034982 * n + 0.6806995451 * l + 0.1073969566 * s), d = Math.cbrt(0.0883024619 * n + 0.2817188376 * l + 0.6299787005 * s);
  return [
    0.2104542553 * o + 0.793617785 * f - 0.0040720468 * d,
    1.9779984951 * o - 2.428592205 * f + 0.4505937099 * d,
    0.0259040371 * o + 0.7827717662 * f - 0.808675766 * d
  ];
}, w5 = ([a, n, l]) => {
  const s = Math.pow(a + 0.3963377774 * n + 0.2158037573 * l, 3), o = Math.pow(a - 0.1055613458 * n - 0.0638541728 * l, 3), f = Math.pow(a - 0.0894841775 * n - 1.291485548 * l, 3);
  return [
    4.0767416621 * s - 3.3077115913 * o + 0.2309699292 * f,
    -1.2684380046 * s + 2.6097574011 * o - 0.3413193965 * f,
    -0.0041960863 * s - 0.7034186147 * o + 1.707614701 * f
  ].map((d) => pi(x5(d), 0, 1));
}, E5 = (a, n) => {
  const l = [];
  a.forEach((f) => {
    const d = y5(f);
    if (!d) return;
    const h = gv(d), m = Math.atan2(h[2], h[1]) * 180 / Math.PI, g = pi(1 - Math.abs(m - 85) / 40, 0, 1), y = 0.62 + 0.14 * g * g * (3 - 2 * g);
    if (n && h[0] > y) {
      const p = 1 + (h[0] - y) * 1.6;
      l.push([y, h[1] * p, h[2] * p]);
    } else
      l.push(h);
  }), l.length || l.push(gv(n ? [0.1, 0.1, 0.12] : [1, 1, 1]));
  const s = new Uint8Array(ts * 2 * 4);
  return [[...l, l[0]], l.length > 1 ? l : [l[0], l[0]]].forEach((f, d) => {
    for (let h = 0; h < ts; h++) {
      const m = h / (ts - (d === 0 ? 0 : 1)) * (f.length - 1), g = Math.min(Math.floor(m), f.length - 2), y = m - g, p = y * y * (3 - 2 * y), b = f[g], S = f[g + 1], M = Math.hypot(b[1], b[2]) * (1 - p) + Math.hypot(S[1], S[2]) * p, T = b[1] + (S[1] - b[1]) * p, w = b[2] + (S[2] - b[2]) * p, R = Math.hypot(T, w), C = R > 1e-4 ? M / R : 0, O = w5([b[0] + (S[0] - b[0]) * p, T * C, w * C]);
      for (let _ = 0; _ < 3; _++)
        s[(d * ts + h) * 4 + _] = Math.round(O[_] * 255);
      s[(d * ts + h) * 4 + 3] = 255;
    }
  }), s;
}, S5 = (a) => () => {
  a |= 0, a = a + 1831565813 | 0;
  let n = Math.imul(a ^ a >>> 15, 1 | a);
  return n = n + Math.imul(n ^ n >>> 7, 61 | n) ^ n, ((n ^ n >>> 14) >>> 0) / 4294967296;
}, pv = (a, n, l) => {
  const s = a.createShader(n);
  return s ? (a.shaderSource(s, l), a.compileShader(s), s) : null;
}, M5 = (a) => {
  const n = pv(a, a.VERTEX_SHADER, p5), l = pv(a, a.FRAGMENT_SHADER, v5), s = n && l ? a.createProgram() : null;
  return !n || !l || !s ? (n && a.deleteShader(n), l && a.deleteShader(l), null) : (a.attachShader(s, n), a.attachShader(s, l), a.linkProgram(s), { program: s, vertex: n, fragment: l });
}, vv = (a, { program: n, vertex: l, fragment: s }) => {
  const o = a.getProgramParameter(n, a.LINK_STATUS);
  if (!o) {
    let h = !0;
    for (const m of [l, s])
      a.getShaderParameter(m, a.COMPILE_STATUS) || (console.error(a.getShaderInfoLog(m)), h = !1);
    h && console.error(a.getProgramInfoLog(n));
  }
  if (a.deleteShader(l), a.deleteShader(s), !o)
    return a.deleteProgram(n), null;
  const f = {}, d = a.getProgramParameter(n, a.ACTIVE_UNIFORMS);
  for (let h = 0; h < d; h++) {
    const m = a.getActiveUniform(n, h);
    m && (f[m.name] = a.getUniformLocation(n, m.name));
  }
  return { program: n, uniforms: f };
}, ub = (a, n, l) => {
  if (n && a.getProgramParameter(l.program, n.COMPLETION_STATUS_KHR) === !1) {
    requestAnimationFrame(() => ub(a, n, l));
    return;
  }
  a.deleteShader(l.vertex), a.deleteShader(l.fragment), a.deleteProgram(l.program);
}, T5 = ({
  count: a = 1500,
  magnetRadius: n = 9,
  ringRadius: l = 7,
  waveSpeed: s = 0.4,
  waveAmplitude: o = 1,
  waveCount: f = 3,
  particleSize: d = 0.9,
  lerpSpeed: h = 0.05,
  color: m,
  colors: g = dv,
  colorMode: y = "conic",
  colorSpeed: p = 0.05,
  autoAnimate: b = !0,
  particleVariance: S = 1,
  rotationSpeed: M = 0,
  depthFactor: T = 1,
  pulseSpeed: w = 3,
  particleShape: R = "capsule",
  fieldStrength: C = 10,
  ambient: O = 0.25,
  interactive: _ = !0,
  clickBurst: B = !0,
  intro: Y = !0,
  lightMode: Q = !1,
  opacity: X = 1,
  maxDevicePixelRatio: he = 2,
  className: Se = "",
  style: K
}) => {
  const G = be.useRef(null), H = be.useRef(null), U = be.useRef(null), [te, F] = be.useState(0), V = m ? [m] : Array.isArray(g) && g.length ? g : dv, q = {
    count: pi(Math.round(a), 1, 2e4),
    magnet: Math.max(0, n),
    ring: Math.max(0, l),
    waveSpeed: s,
    waveAmplitude: Math.max(0, o),
    waveCount: Math.max(0, Math.round(f)),
    size: Math.max(0, d),
    follow: pi(h, 1e-3, 1),
    palette: V,
    paletteKey: `${V.join(",")}|${Q}`,
    colorMode: mv[y] ?? mv.conic,
    colorSpeed: p,
    autoAnimate: b,
    variance: Math.max(0, S),
    rotation: M,
    depth: Math.max(0, T),
    pulse: w,
    shape: hv[R] ?? hv.capsule,
    tightness: Math.max(0, C),
    ambient: pi(O, 0, 1),
    interactive: _,
    clickBurst: B,
    intro: Y,
    light: Q,
    opacity: pi(X, 0, 1),
    maxRatio: pi(he, 0.5, 3)
  }, ie = be.useRef(q);
  return ie.current = q, be.useEffect(() => {
    var oe;
    (oe = U.current) == null || oe.call(U);
  }), be.useEffect(() => {
    const oe = G.current, Pe = H.current;
    if (!oe || !Pe) return;
    const I = Pe.getContext("webgl2", {
      alpha: !0,
      premultipliedAlpha: !0,
      antialias: !1,
      depth: !1,
      stencil: !1,
      powerPreference: "high-performance"
    }), ze = I ? I.getExtension("KHR_parallel_shader_compile") : null, z = I ? M5(I) : null;
    let ee = I && z && !ze ? vv(I, z) : null;
    if (!I || !z || !ze && !ee) return;
    const k = window.matchMedia("(prefers-reduced-motion: reduce)").matches, Me = I.createVertexArray();
    I.bindVertexArray(Me);
    const ve = I.createBuffer();
    I.bindBuffer(I.ARRAY_BUFFER, ve), I.bufferData(I.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), I.STATIC_DRAW), I.enableVertexAttribArray(0), I.vertexAttribPointer(0, 2, I.FLOAT, !1, 0, 0);
    const Be = I.createBuffer();
    I.bindBuffer(I.ARRAY_BUFFER, Be), I.enableVertexAttribArray(1), I.vertexAttribPointer(1, 4, I.FLOAT, !1, 0, 0), I.vertexAttribDivisor(1, 1);
    const ke = I.createBuffer();
    I.bindBuffer(I.ARRAY_BUFFER, ke), I.enableVertexAttribArray(2), I.vertexAttribPointer(2, 4, I.FLOAT, !1, 0, 0), I.vertexAttribDivisor(2, 1);
    const me = I.createTexture();
    I.bindTexture(I.TEXTURE_2D, me), I.texParameteri(I.TEXTURE_2D, I.TEXTURE_MIN_FILTER, I.LINEAR), I.texParameteri(I.TEXTURE_2D, I.TEXTURE_MAG_FILTER, I.LINEAR), I.texParameteri(I.TEXTURE_2D, I.TEXTURE_WRAP_S, I.REPEAT), I.texParameteri(I.TEXTURE_2D, I.TEXTURE_WRAP_T, I.CLAMP_TO_EDGE);
    const _e = { width: 1, height: 1, ratio: 1 }, We = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, ready: !1 }, ce = { x: 0, y: 0, inside: !1, down: !1, moved: -1 / 0 };
    let _t = null, Mt = "", xt = 0, $e = 0, ot = 0, ht = ie.current.intro && !k && te === 0 ? 0 : 1 / 0, fe = 0, De = 0, qe = !0, Le = document.visibilityState !== "hidden", ut = !1;
    const je = (ue) => {
      ue.paletteKey !== Mt && (Mt = ue.paletteKey, I.bindTexture(I.TEXTURE_2D, me), I.texImage2D(
        I.TEXTURE_2D,
        0,
        I.RGBA8,
        ts,
        2,
        0,
        I.RGBA,
        I.UNSIGNED_BYTE,
        E5(ue.palette, ue.light)
      ));
    }, gt = (ue, we, nt, Et) => {
      const At = S5(1337), Ut = 0.06, Ge = we * (1 + Ut * 2), Bt = nt * (1 + Ut * 2), Pt = Math.max(1, Math.ceil(Math.sqrt(ue * Ge / Bt))), $t = Math.max(1, Math.ceil(ue / Pt)), Ot = Array.from({ length: Pt * $t }, (de, rt) => rt);
      for (let de = Ot.length - 1; de > 0; de--) {
        const rt = Math.floor(At() * (de + 1));
        [Ot[de], Ot[rt]] = [Ot[rt], Ot[de]];
      }
      const en = Array.from({ length: ue }, () => At() * 2 - 1).sort((de, rt) => de - rt), pe = {
        total: ue,
        width: we,
        height: nt,
        homeX: new Float32Array(ue),
        homeY: new Float32Array(ue),
        band: new Float32Array(ue),
        phase: new Float32Array(ue),
        agility: new Float32Array(ue),
        delay: new Float32Array(ue),
        orbit: new Float32Array(ue),
        x: new Float32Array(ue),
        y: new Float32Array(ue),
        vx: new Float32Array(ue),
        vy: new Float32Array(ue),
        particles: new Float32Array(ue * 4),
        seeds: new Float32Array(ue * 4)
      };
      for (let de = 0; de < ue; de++) {
        const rt = Ot[de], dt = -we * Ut + (rt % Pt + 0.5 + (At() - 0.5) * 0.85) / Pt * Ge, Ft = -nt * Ut + (Math.floor(rt / Pt) + 0.5 + (At() - 0.5) * 0.85) / $t * Bt;
        pe.homeX[de] = dt, pe.homeY[de] = Ft, pe.band[de] = At() * 2 - 1, pe.phase[de] = At() * Math.PI * 2, pe.agility[de] = 0.75 + At() * 0.5, pe.delay[de] = At(), Et && de < Et.total ? (pe.x[de] = Et.x[de] / Et.width * we, pe.y[de] = Et.y[de] / Et.height * nt, pe.vx[de] = Et.vx[de], pe.vy[de] = Et.vy[de], pe.orbit[de] = Et.orbit[de]) : (pe.x[de] = dt, pe.y[de] = ht === 0 ? Ft + nt * (0.45 + pe.delay[de] * 0.4) : Ft), pe.seeds[de * 4] = en[de], pe.seeds[de * 4 + 1] = pe.phase[de], pe.seeds[de * 4 + 2] = At(), pe.seeds[de * 4 + 3] = At();
      }
      return I.bindBuffer(I.ARRAY_BUFFER, ke), I.bufferData(I.ARRAY_BUFFER, pe.seeds, I.STATIC_DRAW), I.bindBuffer(I.ARRAY_BUFFER, Be), I.bufferData(I.ARRAY_BUFFER, pe.particles.byteLength, I.DYNAMIC_DRAW), pe;
    };
    let wt = !1;
    const yt = () => {
      const ue = ie.current, we = oe.getBoundingClientRect(), nt = Math.max(1, we.width), Et = Math.max(1, we.height), At = Math.min(
        window.devicePixelRatio || 1,
        ue.maxRatio,
        Math.sqrt(g5 / (nt * Et))
      ), Ut = Math.max(1, Math.round(nt * At)), Ge = Math.max(1, Math.round(Et * At));
      (Pe.width !== Ut || Pe.height !== Ge) && (Pe.width = Ut, Pe.height = Ge), _e.width = nt, _e.height = Et, _e.ratio = Ut / nt, We.ready || (We.x = We.tx = nt / 2, We.y = We.ty = Et / 2, We.ready = !0), (!_t || _t.total !== ue.count || Math.abs(_t.width - nt) > 0.5 || Math.abs(_t.height - Et) > 0.5) && (_t = gt(ue.count, nt, Et, _t));
    }, Nt = () => {
      wt = !0, Vt();
    }, Yt = (ue, we) => {
      if (!_t) return;
      const nt = _e.height / lh, Et = ue.ring * nt * (1 - 0.38 * ot), At = Math.max(ue.magnet * nt, 1), Ut = 5 / (ue.tightness + 0.1) * nt, Ge = ue.waveAmplitude * nt * 0.5, Bt = 2.2 + ue.follow * 80, Pt = (ue.rotation + ot * 3) * (k ? 0.3 : 1), $t = _e.width / 2, Ot = _e.height / 2, en = At * 0.18, { homeX: pe, homeY: de, band: rt, phase: dt, agility: Ft, delay: Ue, orbit: St, x: He, y: Ne, vx: Ye, vy: Ie, particles: at, seeds: Tn, total: En } = _t;
      for (let pt = 0; pt < En; pt++) {
        const Un = 1 - Tn[pt * 4] * 0.12 * ue.depth, jn = $t + (We.x - $t) * Un, yn = Ot + (We.y - Ot) * Un, E = pe[pt], A = de[pt] + Math.sin(xt * 0.7 + dt[pt]) * nt * 0.12 * ue.waveAmplitude, L = E - jn, Z = A - yn, D = Math.sqrt(L * L + Z * Z), J = 1 - pi((D - (At - en)) / (en * 2), 0, 1), le = J * J * (3 - 2 * J);
        let ye = St[pt] + Pt * le * we;
        ye -= Math.atan2(Math.sin(ye), Math.cos(ye)) * (1 - le) * Math.min(1, we * 2.5), St[pt] = ye;
        let Ae = E, Ce = A;
        if (le > 0 || Math.abs(ye) > 1e-4) {
          const Ht = Math.atan2(Z, L) + ye, Re = Ge * (0.6 * Math.sin(Ht * ue.waveCount - xt * ue.waveSpeed * 2) + 0.4 * Math.sin(dt[pt] + xt * ue.waveSpeed * 1.3)), bn = D + (Et + Re + rt[pt] * Ut - D) * le;
          Ae = jn + Math.cos(Ht) * bn, Ce = yn + Math.sin(Ht) * bn;
        }
        const Oe = ht < Ue[pt] * 0.9 ? 0 : Bt * Ft[pt], Te = 1.64 * Oe, Fe = Oe * Oe, Ve = Math.min(4, Math.max(1, Math.ceil(Oe * we * 2))), tt = we / Ve;
        for (let Ht = 0; Ht < Ve; Ht++)
          Ye[pt] += ((Ae - He[pt]) * Fe - Ye[pt] * Te) * tt, Ie[pt] += ((Ce - Ne[pt]) * Fe - Ie[pt] * Te) * tt, He[pt] += Ye[pt] * tt, Ne[pt] += Ie[pt] * tt;
        at[pt * 4] = He[pt], at[pt * 4 + 1] = Ne[pt], at[pt * 4 + 2] = Ye[pt], at[pt * 4 + 3] = Ie[pt];
      }
    }, dn = (ue, we) => {
      if (!_t) return;
      const nt = _e.height / lh, Et = Math.max(ue.magnet, ue.ring) * nt * 1.8, { x: At, y: Ut, vx: Ge, vy: Bt, agility: Pt, total: $t } = _t;
      for (let Ot = 0; Ot < $t; Ot++) {
        const en = At[Ot] - We.x, pe = Ut[Ot] - We.y, de = Math.sqrt(en * en + pe * pe) + 1e-3, rt = nt * 110 * we * Math.exp(-Math.pow(de / Et, 2)) * Pt[Ot];
        Ge[Ot] += en / de * rt, Bt[Ot] += pe / de * rt;
      }
    }, Zt = (ue) => {
      if (fe = 0, !ee) {
        if (ut || !ze || I.isContextLost()) return;
        if (!I.getProgramParameter(z.program, ze.COMPLETION_STATUS_KHR)) {
          De = Math.max(De, ue), qe && Le && (fe = requestAnimationFrame(Zt));
          return;
        }
        if (ee = vv(I, z), !ee) {
          ut = !0;
          return;
        }
      }
      if (wt && (wt = !1, yt()), ut || !_t) return;
      const we = ie.current;
      je(we);
      const nt = pi((ue - De) / 1e3 || 0, 0, 1 / 30);
      De = Math.max(De, ue);
      const Et = k ? 0.3 : 1;
      xt += nt * Et, $e += nt * we.colorSpeed * Et, ht < 3 && (ht += nt), ot = ce.down ? Math.min(1, ot + nt / 0.9) : Math.max(0, ot - nt * 4);
      const At = performance.now() - ce.moved > 2e3 || !ce.inside;
      we.autoAnimate && !k && (At || !we.interactive) ? (We.tx = _e.width / 2 + Math.sin(xt * 0.5) * (_e.width / 4), We.ty = _e.height / 2 + Math.cos(xt) * (_e.height / 4)) : we.interactive && ce.inside && (We.tx = ce.x, We.ty = ce.y), We.vx += ((We.tx - We.x) * 49 - We.vx * 14) * nt, We.vy += ((We.ty - We.y) * 49 - We.vy * 14) * nt, We.x += We.vx * nt, We.y += We.vy * nt, Yt(we, nt);
      const Ut = _e.height / lh;
      I.viewport(0, 0, Pe.width, Pe.height), I.clearColor(0, 0, 0, 0), I.clear(I.COLOR_BUFFER_BIT), I.enable(I.BLEND), I.blendFunc(I.ONE, I.ONE_MINUS_SRC_ALPHA), I.useProgram(ee.program), I.bindVertexArray(Me), I.bindBuffer(I.ARRAY_BUFFER, Be), I.bufferSubData(I.ARRAY_BUFFER, 0, _t.particles);
      const Ge = ee.uniforms;
      I.activeTexture(I.TEXTURE0), I.bindTexture(I.TEXTURE_2D, me), I.uniform1i(Ge.uPalette, 0), I.uniform2f(Ge.uSize, _e.width, _e.height), I.uniform1f(Ge.uPixel, _e.ratio), I.uniform2f(Ge.uCursor, We.x, We.y), I.uniform1f(Ge.uRing, we.ring * Ut * (1 - 0.38 * ot)), I.uniform1f(Ge.uBand, Math.max(Ut * 6, 1)), I.uniform1f(Ge.uParticle, we.size * Ut * 0.6), I.uniform1f(Ge.uAmbient, we.ambient), I.uniform1f(Ge.uTime, xt), I.uniform1f(Ge.uPulse, we.pulse), I.uniform1f(Ge.uVariance, we.variance), I.uniform1f(Ge.uDepth, we.depth), I.uniform1f(Ge.uShape, we.shape), I.uniform1f(Ge.uColorMode, we.colorMode), I.uniform1f(Ge.uStops, we.palette.length), I.uniform1f(Ge.uHue, $e), I.uniform1f(Ge.uReveal, ht < 3 ? pi(ht / 0.6, 0, 1) : 1), I.uniform1f(Ge.uStreak, Ut * 30), I.uniform1f(Ge.uCharge, ot), I.uniform1f(Ge.uOpacity, we.opacity), I.drawArraysInstanced(I.TRIANGLE_STRIP, 0, 4, _t.total), qe && Le && (fe = requestAnimationFrame(Zt));
    }, Vt = () => {
      fe || ut || !qe || !Le || (De = performance.now(), fe = requestAnimationFrame(Zt));
    };
    U.current = () => {
      Nt(), Vt();
    };
    const un = (ue) => {
      const we = oe.getBoundingClientRect();
      return {
        x: ue.clientX - we.left,
        y: ue.clientY - we.top,
        inside: ue.clientX >= we.left && ue.clientX <= we.right && ue.clientY >= we.top && ue.clientY <= we.bottom
      };
    }, hn = (ue) => {
      const we = un(ue);
      ce.inside = we.inside, we.inside && (ce.x = we.x, ce.y = we.y, ce.moved = performance.now());
    }, Jt = (ue) => {
      const we = ie.current, nt = un(ue);
      !nt.inside || !we.interactive || (ce.x = nt.x, ce.y = nt.y, ce.inside = !0, ce.moved = performance.now(), we.clickBurst && !k && (ce.down = !0));
    }, ge = (ue) => {
      ce.down && dn(ie.current, 0.45 + ot), ce.down = !1, ue.pointerType !== "mouse" && (ce.inside = !1);
    }, Xe = () => {
      ce.inside = !1, ce.down = !1;
    };
    window.addEventListener("pointermove", hn, { passive: !0 }), window.addEventListener("pointerdown", Jt, { passive: !0 }), window.addEventListener("pointerup", ge, { passive: !0 }), window.addEventListener("pointercancel", ge, { passive: !0 }), document.documentElement.addEventListener("pointerleave", Xe);
    const Je = (ue) => {
      ue.preventDefault(), ut = !0, cancelAnimationFrame(fe), fe = 0;
    }, Tt = () => F((ue) => ue + 1);
    Pe.addEventListener("webglcontextlost", Je), Pe.addEventListener("webglcontextrestored", Tt);
    const Lt = new ResizeObserver(() => {
      Nt(), Vt();
    });
    Lt.observe(oe);
    const ct = new IntersectionObserver((ue) => {
      qe = ue.some((we) => we.isIntersecting), Vt();
    });
    ct.observe(oe);
    const et = () => {
      Le = document.visibilityState !== "hidden", Vt();
    };
    return document.addEventListener("visibilitychange", et), Nt(), Vt(), () => {
      var ue;
      cancelAnimationFrame(fe), U.current = null, Lt.disconnect(), ct.disconnect(), window.removeEventListener("pointermove", hn), window.removeEventListener("pointerdown", Jt), window.removeEventListener("pointerup", ge), window.removeEventListener("pointercancel", ge), document.documentElement.removeEventListener("pointerleave", Xe), document.removeEventListener("visibilitychange", et), Pe.removeEventListener("webglcontextlost", Je), Pe.removeEventListener("webglcontextrestored", Tt), I.isContextLost() || (I.deleteBuffer(ve), I.deleteBuffer(Be), I.deleteBuffer(ke), I.deleteTexture(me), I.deleteVertexArray(Me), Pe.isConnected ? ut || ub(I, ze, z) : (ue = I.getExtension("WEBGL_lose_context")) == null || ue.loseContext());
    };
  }, [te]), /* @__PURE__ */ re.jsx("div", { ref: G, className: `antigravity${Se ? ` ${Se}` : ""}`, style: K, children: /* @__PURE__ */ re.jsx("canvas", { ref: H, className: "antigravity__canvas", "aria-hidden": "true" }) });
};
function ro(a) {
  let n = a[0], l = a[1], s = a[2];
  return Math.sqrt(n * n + l * l + s * s);
}
function Oh(a, n) {
  return a[0] = n[0], a[1] = n[1], a[2] = n[2], a;
}
function A5(a, n, l, s) {
  return a[0] = n, a[1] = l, a[2] = s, a;
}
function yv(a, n, l) {
  return a[0] = n[0] + l[0], a[1] = n[1] + l[1], a[2] = n[2] + l[2], a;
}
function bv(a, n, l) {
  return a[0] = n[0] - l[0], a[1] = n[1] - l[1], a[2] = n[2] - l[2], a;
}
function R5(a, n, l) {
  return a[0] = n[0] * l[0], a[1] = n[1] * l[1], a[2] = n[2] * l[2], a;
}
function C5(a, n, l) {
  return a[0] = n[0] / l[0], a[1] = n[1] / l[1], a[2] = n[2] / l[2], a;
}
function rh(a, n, l) {
  return a[0] = n[0] * l, a[1] = n[1] * l, a[2] = n[2] * l, a;
}
function _5(a, n) {
  let l = n[0] - a[0], s = n[1] - a[1], o = n[2] - a[2];
  return Math.sqrt(l * l + s * s + o * o);
}
function z5(a, n) {
  let l = n[0] - a[0], s = n[1] - a[1], o = n[2] - a[2];
  return l * l + s * s + o * o;
}
function xv(a) {
  let n = a[0], l = a[1], s = a[2];
  return n * n + l * l + s * s;
}
function O5(a, n) {
  return a[0] = -n[0], a[1] = -n[1], a[2] = -n[2], a;
}
function D5(a, n) {
  return a[0] = 1 / n[0], a[1] = 1 / n[1], a[2] = 1 / n[2], a;
}
function Dh(a, n) {
  let l = n[0], s = n[1], o = n[2], f = l * l + s * s + o * o;
  return f > 0 && (f = 1 / Math.sqrt(f)), a[0] = n[0] * f, a[1] = n[1] * f, a[2] = n[2] * f, a;
}
function cb(a, n) {
  return a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
}
function wv(a, n, l) {
  let s = n[0], o = n[1], f = n[2], d = l[0], h = l[1], m = l[2];
  return a[0] = o * m - f * h, a[1] = f * d - s * m, a[2] = s * h - o * d, a;
}
function N5(a, n, l, s) {
  let o = n[0], f = n[1], d = n[2];
  return a[0] = o + s * (l[0] - o), a[1] = f + s * (l[1] - f), a[2] = d + s * (l[2] - d), a;
}
function B5(a, n, l, s, o) {
  const f = Math.exp(-s * o);
  let d = n[0], h = n[1], m = n[2];
  return a[0] = l[0] + (d - l[0]) * f, a[1] = l[1] + (h - l[1]) * f, a[2] = l[2] + (m - l[2]) * f, a;
}
function k5(a, n, l) {
  let s = n[0], o = n[1], f = n[2], d = l[3] * s + l[7] * o + l[11] * f + l[15];
  return d = d || 1, a[0] = (l[0] * s + l[4] * o + l[8] * f + l[12]) / d, a[1] = (l[1] * s + l[5] * o + l[9] * f + l[13]) / d, a[2] = (l[2] * s + l[6] * o + l[10] * f + l[14]) / d, a;
}
function L5(a, n, l) {
  let s = n[0], o = n[1], f = n[2], d = l[3] * s + l[7] * o + l[11] * f + l[15];
  return d = d || 1, a[0] = (l[0] * s + l[4] * o + l[8] * f) / d, a[1] = (l[1] * s + l[5] * o + l[9] * f) / d, a[2] = (l[2] * s + l[6] * o + l[10] * f) / d, a;
}
function U5(a, n, l) {
  let s = n[0], o = n[1], f = n[2];
  return a[0] = s * l[0] + o * l[3] + f * l[6], a[1] = s * l[1] + o * l[4] + f * l[7], a[2] = s * l[2] + o * l[5] + f * l[8], a;
}
function F5(a, n, l) {
  let s = n[0], o = n[1], f = n[2], d = l[0], h = l[1], m = l[2], g = l[3], y = h * f - m * o, p = m * s - d * f, b = d * o - h * s, S = h * b - m * p, M = m * y - d * b, T = d * p - h * y, w = g * 2;
  return y *= w, p *= w, b *= w, S *= 2, M *= 2, T *= 2, a[0] = s + y + S, a[1] = o + p + M, a[2] = f + b + T, a;
}
const H5 = /* @__PURE__ */ (function() {
  const a = [0, 0, 0], n = [0, 0, 0];
  return function(l, s) {
    Oh(a, l), Oh(n, s), Dh(a, a), Dh(n, n);
    let o = cb(a, n);
    return o > 1 ? 0 : o < -1 ? Math.PI : Math.acos(o);
  };
})();
function q5(a, n) {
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
    return n.length ? this.copy(n) : (A5(this, n, l, s), this);
  }
  copy(n) {
    return Oh(this, n), this;
  }
  add(n, l) {
    return l ? yv(this, n, l) : yv(this, this, n), this;
  }
  sub(n, l) {
    return l ? bv(this, n, l) : bv(this, this, n), this;
  }
  multiply(n) {
    return n.length ? R5(this, this, n) : rh(this, this, n), this;
  }
  divide(n) {
    return n.length ? C5(this, this, n) : rh(this, this, 1 / n), this;
  }
  inverse(n = this) {
    return D5(this, n), this;
  }
  // Can't use 'length' as Array.prototype uses it
  len() {
    return ro(this);
  }
  distance(n) {
    return n ? _5(this, n) : ro(this);
  }
  squaredLen() {
    return xv(this);
  }
  squaredDistance(n) {
    return n ? z5(this, n) : xv(this);
  }
  negate(n = this) {
    return O5(this, n), this;
  }
  cross(n, l) {
    return l ? wv(this, n, l) : wv(this, this, n), this;
  }
  scale(n) {
    return rh(this, this, n), this;
  }
  normalize() {
    return Dh(this, this), this;
  }
  dot(n) {
    return cb(this, n);
  }
  equals(n) {
    return q5(this, n);
  }
  applyMatrix3(n) {
    return U5(this, this, n), this;
  }
  applyMatrix4(n) {
    return k5(this, this, n), this;
  }
  scaleRotateMatrix4(n) {
    return L5(this, this, n), this;
  }
  applyQuaternion(n) {
    return F5(this, this, n), this;
  }
  angle(n) {
    return H5(this, n);
  }
  lerp(n, l) {
    return N5(this, this, n, l), this;
  }
  smoothLerp(n, l, s) {
    return B5(this, this, n, l, s), this;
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
    const l = this[0], s = this[1], o = this[2];
    return this[0] = n[0] * l + n[4] * s + n[8] * o, this[1] = n[1] * l + n[5] * s + n[9] * o, this[2] = n[2] * l + n[6] * s + n[10] * o, this.normalize();
  }
}
const Ev = /* @__PURE__ */ new vi();
let G5 = 1, j5 = 1, Sv = !1;
class fb {
  constructor(n, l = {}) {
    n.canvas || console.error("gl not passed as first argument to Geometry"), this.gl = n, this.attributes = l, this.id = G5++, this.VAOs = {}, this.drawRange = { start: 0, count: 0 }, this.instancedCount = 0, this.gl.renderer.bindVertexArray(null), this.gl.renderer.currentGeometry = null, this.glState = this.gl.renderer.state;
    for (let s in l)
      this.addAttribute(s, l[s]);
  }
  addAttribute(n, l) {
    if (this.attributes[n] = l, l.id = j5++, l.size = l.size || 1, l.type = l.type || (l.data.constructor === Float32Array ? this.gl.FLOAT : l.data.constructor === Uint16Array ? this.gl.UNSIGNED_SHORT : this.gl.UNSIGNED_INT), l.target = n === "index" ? this.gl.ELEMENT_ARRAY_BUFFER : this.gl.ARRAY_BUFFER, l.normalized = l.normalized || !1, l.stride = l.stride || 0, l.offset = l.offset || 0, l.count = l.count || (l.stride ? l.data.byteLength / l.stride : l.data.length / l.size), l.divisor = l.instanced || 0, l.needsUpdate = !1, l.usage = l.usage || this.gl.STATIC_DRAW, l.buffer || this.updateAttribute(l), l.divisor) {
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
    n.attributeLocations.forEach((l, { name: s, type: o }) => {
      if (!this.attributes[s]) {
        console.warn(`active attribute ${s} not being supplied`);
        return;
      }
      const f = this.attributes[s];
      this.gl.bindBuffer(f.target, f.buffer), this.glState.boundBuffer = f.buffer;
      let d = 1;
      o === 35674 && (d = 2), o === 35675 && (d = 3), o === 35676 && (d = 4);
      const h = f.size / d, m = d === 1 ? 0 : d * d * 4, g = d === 1 ? 0 : d * 4;
      for (let y = 0; y < d; y++)
        this.gl.vertexAttribPointer(l + y, h, f.type, f.normalized, f.stride + m, f.offset + y * g), this.gl.enableVertexAttribArray(l + y), this.gl.renderer.vertexAttribDivisor(l + y, f.divisor);
    }), this.attributes.index && this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, this.attributes.index.buffer);
  }
  draw({ program: n, mode: l = this.gl.TRIANGLES }) {
    var o;
    this.gl.renderer.currentGeometry !== `${this.id}_${n.attributeOrder}` && (this.VAOs[n.attributeOrder] || this.createVAO(n), this.gl.renderer.bindVertexArray(this.VAOs[n.attributeOrder]), this.gl.renderer.currentGeometry = `${this.id}_${n.attributeOrder}`), n.attributeLocations.forEach((f, { name: d }) => {
      const h = this.attributes[d];
      h.needsUpdate && this.updateAttribute(h);
    });
    let s = 2;
    ((o = this.attributes.index) == null ? void 0 : o.type) === this.gl.UNSIGNED_INT && (s = 4), this.isInstanced ? this.attributes.index ? this.gl.renderer.drawElementsInstanced(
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
    if (!Sv)
      return console.warn("No position buffer data found to compute bounds"), Sv = !0;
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
    const o = this.bounds.min, f = this.bounds.max, d = this.bounds.center, h = this.bounds.scale;
    o.set(1 / 0), f.set(-1 / 0);
    for (let m = 0, g = l.length; m < g; m += s) {
      const y = l[m], p = l[m + 1], b = l[m + 2];
      o.x = Math.min(y, o.x), o.y = Math.min(p, o.y), o.z = Math.min(b, o.z), f.x = Math.max(y, f.x), f.y = Math.max(p, f.y), f.z = Math.max(b, f.z);
    }
    h.sub(f, o), d.add(o, f).divide(2);
  }
  computeBoundingSphere(n) {
    n || (n = this.getPosition());
    const l = n.data, s = n.size;
    this.bounds || this.computeBoundingBox(n);
    let o = 0;
    for (let f = 0, d = l.length; f < d; f += s)
      Ev.fromArray(l, f), o = Math.max(o, this.bounds.center.squaredDistance(Ev));
    this.bounds.radius = Math.sqrt(o);
  }
  remove() {
    for (let n in this.VAOs)
      this.gl.renderer.deleteVertexArray(this.VAOs[n]), delete this.VAOs[n];
    for (let n in this.attributes)
      this.gl.deleteBuffer(this.attributes[n].buffer), delete this.attributes[n];
  }
}
let X5 = 1;
const Mv = {};
class Yu {
  constructor(n, {
    vertex: l,
    fragment: s,
    uniforms: o = {},
    transparent: f = !1,
    cullFace: d = n.BACK,
    frontFace: h = n.CCW,
    depthTest: m = !0,
    depthWrite: g = !0,
    depthFunc: y = n.LEQUAL
  } = {}) {
    n.canvas || console.error("gl not passed as first argument to Program"), this.gl = n, this.uniforms = o, this.id = X5++, l || console.warn("vertex shader not supplied"), s || console.warn("fragment shader not supplied"), this.transparent = f, this.cullFace = d, this.frontFace = h, this.depthTest = m, this.depthWrite = g, this.depthFunc = y, this.blendFunc = {}, this.blendEquation = {}, this.stencilFunc = {}, this.stencilOp = {}, this.transparent && !this.blendFunc.src && (this.gl.renderer.premultipliedAlpha ? this.setBlendFunc(this.gl.ONE, this.gl.ONE_MINUS_SRC_ALPHA) : this.setBlendFunc(this.gl.SRC_ALPHA, this.gl.ONE_MINUS_SRC_ALPHA)), this.vertexShader = n.createShader(n.VERTEX_SHADER), this.fragmentShader = n.createShader(n.FRAGMENT_SHADER), this.program = n.createProgram(), n.attachShader(this.program, this.vertexShader), n.attachShader(this.program, this.fragmentShader), this.setShaders({ vertex: l, fragment: s });
  }
  setShaders({ vertex: n, fragment: l }) {
    if (n && (this.gl.shaderSource(this.vertexShader, n), this.gl.compileShader(this.vertexShader), this.gl.getShaderInfoLog(this.vertexShader) !== "" && console.warn(`${this.gl.getShaderInfoLog(this.vertexShader)}
Vertex Shader
${Tv(n)}`)), l && (this.gl.shaderSource(this.fragmentShader, l), this.gl.compileShader(this.fragmentShader), this.gl.getShaderInfoLog(this.fragmentShader) !== "" && console.warn(`${this.gl.getShaderInfoLog(this.fragmentShader)}
Fragment Shader
${Tv(l)}`)), this.gl.linkProgram(this.program), !this.gl.getProgramParameter(this.program, this.gl.LINK_STATUS))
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
    const o = [], f = this.gl.getProgramParameter(this.program, this.gl.ACTIVE_ATTRIBUTES);
    for (let d = 0; d < f; d++) {
      const h = this.gl.getActiveAttrib(this.program, d), m = this.gl.getAttribLocation(this.program, h.name);
      m !== -1 && (o[m] = h.name, this.attributeLocations.set(h, m));
    }
    this.attributeOrder = o.join("");
  }
  setBlendFunc(n, l, s, o) {
    this.blendFunc.src = n, this.blendFunc.dst = l, this.blendFunc.srcAlpha = s, this.blendFunc.dstAlpha = o, n && (this.transparent = !0);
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
    this.gl.renderer.state.currentProgram === this.id || (this.gl.useProgram(this.program), this.gl.renderer.state.currentProgram = this.id), this.uniformLocations.forEach((o, f) => {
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
        return Av(`Active uniform ${f.name} has not been supplied`);
      if (d && d.value === void 0)
        return Av(`${f.name} uniform is missing a value parameter`);
      if (d.value.texture)
        return l = l + 1, d.value.update(l), sh(this.gl, f.type, o, l);
      if (d.value.length && d.value[0].texture) {
        const h = [];
        return d.value.forEach((m) => {
          l = l + 1, m.update(l), h.push(l);
        }), sh(this.gl, f.type, o, h);
      }
      sh(this.gl, f.type, o, d.value);
    }), this.applyState(), n && this.gl.renderer.setFrontFace(this.frontFace === this.gl.CCW ? this.gl.CW : this.gl.CCW);
  }
  remove() {
    this.gl.deleteProgram(this.program);
  }
}
function sh(a, n, l, s) {
  s = s.length ? Y5(s) : s;
  const o = a.renderer.state.uniformLocations.get(l);
  if (s.length)
    if (o === void 0 || o.length !== s.length)
      a.renderer.state.uniformLocations.set(l, s.slice(0));
    else {
      if (V5(o, s)) return;
      o.set ? o.set(s) : P5(o, s), a.renderer.state.uniformLocations.set(l, o);
    }
  else {
    if (o === s) return;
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
function Tv(a) {
  let n = a.split(`
`);
  for (let l = 0; l < n.length; l++)
    n[l] = l + 1 + ": " + n[l];
  return n.join(`
`);
}
function Y5(a) {
  const n = a.length, l = a[0].length;
  if (l === void 0) return a;
  const s = n * l;
  let o = Mv[s];
  o || (Mv[s] = o = new Float32Array(s));
  for (let f = 0; f < n; f++) o.set(a[f], f * l);
  return o;
}
function V5(a, n) {
  if (a.length !== n.length) return !1;
  for (let l = 0, s = a.length; l < s; l++)
    if (a[l] !== n[l]) return !1;
  return !0;
}
function P5(a, n) {
  for (let l = 0, s = a.length; l < s; l++)
    a[l] = n[l];
}
let oh = 0;
function Av(a) {
  oh > 100 || (console.warn(a), oh++, oh > 100 && console.warn("More than 100 program warnings - stopping logs."));
}
const uh = /* @__PURE__ */ new vi();
let I5 = 1;
class Z5 {
  constructor({
    canvas: n = document.createElement("canvas"),
    width: l = 300,
    height: s = 150,
    dpr: o = 1,
    alpha: f = !1,
    depth: d = !0,
    stencil: h = !1,
    antialias: m = !1,
    premultipliedAlpha: g = !1,
    preserveDrawingBuffer: y = !1,
    powerPreference: p = "default",
    autoClear: b = !0,
    webgl: S = 2
  } = {}) {
    const M = { alpha: f, depth: d, stencil: h, antialias: m, premultipliedAlpha: g, preserveDrawingBuffer: y, powerPreference: p };
    this.dpr = o, this.alpha = f, this.color = !0, this.depth = d, this.stencil = h, this.premultipliedAlpha = g, this.autoClear = b, this.id = I5++, S === 2 && (this.gl = n.getContext("webgl2", M)), this.isWebgl2 = !!this.gl, this.gl || (this.gl = n.getContext("webgl", M)), this.gl || console.error("unable to create webgl context"), this.gl.renderer = this, this.setSize(l, s), this.state = {}, this.state.blendFunc = { src: this.gl.ONE, dst: this.gl.ZERO }, this.state.blendEquation = { modeRGB: this.gl.FUNC_ADD }, this.state.cullFace = !1, this.state.frontFace = this.gl.CCW, this.state.depthMask = !0, this.state.depthFunc = this.gl.LEQUAL, this.state.premultiplyAlpha = !1, this.state.flipY = !1, this.state.unpackAlignment = 4, this.state.framebuffer = null, this.state.viewport = { x: 0, y: 0, width: null, height: null }, this.state.textureUnits = [], this.state.activeTextureUnit = 0, this.state.boundBuffer = null, this.state.uniformLocations = /* @__PURE__ */ new Map(), this.state.currentProgram = null, this.extensions = {}, this.isWebgl2 ? (this.getExtension("EXT_color_buffer_float"), this.getExtension("OES_texture_float_linear")) : (this.getExtension("OES_texture_float"), this.getExtension("OES_texture_float_linear"), this.getExtension("OES_texture_half_float"), this.getExtension("OES_texture_half_float_linear"), this.getExtension("OES_element_index_uint"), this.getExtension("OES_standard_derivatives"), this.getExtension("EXT_sRGB"), this.getExtension("WEBGL_depth_texture"), this.getExtension("WEBGL_draw_buffers")), this.getExtension("WEBGL_compressed_texture_astc"), this.getExtension("EXT_texture_compression_bptc"), this.getExtension("WEBGL_compressed_texture_s3tc"), this.getExtension("WEBGL_compressed_texture_etc1"), this.getExtension("WEBGL_compressed_texture_pvrtc"), this.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc"), this.vertexAttribDivisor = this.getExtension("ANGLE_instanced_arrays", "vertexAttribDivisor", "vertexAttribDivisorANGLE"), this.drawArraysInstanced = this.getExtension("ANGLE_instanced_arrays", "drawArraysInstanced", "drawArraysInstancedANGLE"), this.drawElementsInstanced = this.getExtension("ANGLE_instanced_arrays", "drawElementsInstanced", "drawElementsInstancedANGLE"), this.createVertexArray = this.getExtension("OES_vertex_array_object", "createVertexArray", "createVertexArrayOES"), this.bindVertexArray = this.getExtension("OES_vertex_array_object", "bindVertexArray", "bindVertexArrayOES"), this.deleteVertexArray = this.getExtension("OES_vertex_array_object", "deleteVertexArray", "deleteVertexArrayOES"), this.drawBuffers = this.getExtension("WEBGL_draw_buffers", "drawBuffers", "drawBuffersWEBGL"), this.parameters = {}, this.parameters.maxTextureUnits = this.gl.getParameter(this.gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS), this.parameters.maxAnisotropy = this.getExtension("EXT_texture_filter_anisotropic") ? this.gl.getParameter(this.getExtension("EXT_texture_filter_anisotropic").MAX_TEXTURE_MAX_ANISOTROPY_EXT) : 0;
  }
  setSize(n, l) {
    this.width = n, this.height = l, this.gl.canvas.width = n * this.dpr, this.gl.canvas.height = l * this.dpr, this.gl.canvas.style && Object.assign(this.gl.canvas.style, {
      width: n + "px",
      height: l + "px"
    });
  }
  setViewport(n, l, s = 0, o = 0) {
    this.state.viewport.width === n && this.state.viewport.height === l || (this.state.viewport.width = n, this.state.viewport.height = l, this.state.viewport.x = s, this.state.viewport.y = o, this.gl.viewport(s, o, n, l));
  }
  setScissor(n, l, s = 0, o = 0) {
    this.gl.scissor(s, o, n, l);
  }
  enable(n) {
    this.state[n] !== !0 && (this.gl.enable(n), this.state[n] = !0);
  }
  disable(n) {
    this.state[n] !== !1 && (this.gl.disable(n), this.state[n] = !1);
  }
  setBlendFunc(n, l, s, o) {
    this.state.blendFunc.src === n && this.state.blendFunc.dst === l && this.state.blendFunc.srcAlpha === s && this.state.blendFunc.dstAlpha === o || (this.state.blendFunc.src = n, this.state.blendFunc.dst = l, this.state.blendFunc.srcAlpha = s, this.state.blendFunc.dstAlpha = o, s !== void 0 ? this.gl.blendFuncSeparate(n, l, s, o) : this.gl.blendFunc(n, l));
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
  getRenderList({ scene: n, camera: l, frustumCull: s, sort: o }) {
    let f = [];
    if (l && s && l.updateFrustum(), n.traverse((d) => {
      if (!d.visible) return !0;
      d.draw && (s && d.frustumCulled && l && !l.frustumIntersectsMesh(d) || f.push(d));
    }), o) {
      const d = [], h = [], m = [];
      f.forEach((g) => {
        g.program.transparent ? g.program.depthTest ? h.push(g) : m.push(g) : d.push(g), g.zDepth = 0, !(g.renderOrder !== 0 || !g.program.depthTest || !l) && (g.worldMatrix.getTranslation(uh), uh.applyMatrix4(l.projectionViewMatrix), g.zDepth = uh.z);
      }), d.sort(this.sortOpaque), h.sort(this.sortTransparent), m.sort(this.sortUI), f = d.concat(h, m);
    }
    return f;
  }
  render({ scene: n, camera: l, target: s = null, update: o = !0, sort: f = !0, frustumCull: d = !0, clear: h }) {
    s === null ? (this.bindFramebuffer(), this.setViewport(this.width * this.dpr, this.height * this.dpr)) : (this.bindFramebuffer(s), this.setViewport(s.width, s.height)), (h || this.autoClear && h !== !1) && (this.depth && (!s || s.depth) && (this.enable(this.gl.DEPTH_TEST), this.setDepthMask(!0)), (this.stencil || !s || s.stencil) && (this.enable(this.gl.STENCIL_TEST), this.setStencilMask(255)), this.gl.clear(
      (this.color ? this.gl.COLOR_BUFFER_BIT : 0) | (this.depth ? this.gl.DEPTH_BUFFER_BIT : 0) | (this.stencil ? this.gl.STENCIL_BUFFER_BIT : 0)
    )), o && n.updateMatrixWorld(), l && l.updateMatrixWorld(), this.getRenderList({ scene: n, camera: l, frustumCull: d, sort: f }).forEach((g) => {
      g.draw({ camera: l });
    });
  }
}
function Q5(a, n) {
  return a[0] = n[0], a[1] = n[1], a[2] = n[2], a[3] = n[3], a;
}
function K5(a, n, l, s, o) {
  return a[0] = n, a[1] = l, a[2] = s, a[3] = o, a;
}
function $5(a, n) {
  let l = n[0], s = n[1], o = n[2], f = n[3], d = l * l + s * s + o * o + f * f;
  return d > 0 && (d = 1 / Math.sqrt(d)), a[0] = l * d, a[1] = s * d, a[2] = o * d, a[3] = f * d, a;
}
function W5(a, n) {
  return a[0] * n[0] + a[1] * n[1] + a[2] * n[2] + a[3] * n[3];
}
function J5(a) {
  return a[0] = 0, a[1] = 0, a[2] = 0, a[3] = 1, a;
}
function eT(a, n, l) {
  l = l * 0.5;
  let s = Math.sin(l);
  return a[0] = s * n[0], a[1] = s * n[1], a[2] = s * n[2], a[3] = Math.cos(l), a;
}
function Rv(a, n, l) {
  let s = n[0], o = n[1], f = n[2], d = n[3], h = l[0], m = l[1], g = l[2], y = l[3];
  return a[0] = s * y + d * h + o * g - f * m, a[1] = o * y + d * m + f * h - s * g, a[2] = f * y + d * g + s * m - o * h, a[3] = d * y - s * h - o * m - f * g, a;
}
function tT(a, n, l) {
  l *= 0.5;
  let s = n[0], o = n[1], f = n[2], d = n[3], h = Math.sin(l), m = Math.cos(l);
  return a[0] = s * m + d * h, a[1] = o * m + f * h, a[2] = f * m - o * h, a[3] = d * m - s * h, a;
}
function nT(a, n, l) {
  l *= 0.5;
  let s = n[0], o = n[1], f = n[2], d = n[3], h = Math.sin(l), m = Math.cos(l);
  return a[0] = s * m - f * h, a[1] = o * m + d * h, a[2] = f * m + s * h, a[3] = d * m - o * h, a;
}
function aT(a, n, l) {
  l *= 0.5;
  let s = n[0], o = n[1], f = n[2], d = n[3], h = Math.sin(l), m = Math.cos(l);
  return a[0] = s * m + o * h, a[1] = o * m - s * h, a[2] = f * m + d * h, a[3] = d * m - f * h, a;
}
function iT(a, n, l, s) {
  let o = n[0], f = n[1], d = n[2], h = n[3], m = l[0], g = l[1], y = l[2], p = l[3], b, S, M, T, w;
  return S = o * m + f * g + d * y + h * p, S < 0 && (S = -S, m = -m, g = -g, y = -y, p = -p), 1 - S > 1e-6 ? (b = Math.acos(S), M = Math.sin(b), T = Math.sin((1 - s) * b) / M, w = Math.sin(s * b) / M) : (T = 1 - s, w = s), a[0] = T * o + w * m, a[1] = T * f + w * g, a[2] = T * d + w * y, a[3] = T * h + w * p, a;
}
function lT(a, n) {
  let l = n[0], s = n[1], o = n[2], f = n[3], d = l * l + s * s + o * o + f * f, h = d ? 1 / d : 0;
  return a[0] = -l * h, a[1] = -s * h, a[2] = -o * h, a[3] = f * h, a;
}
function rT(a, n) {
  return a[0] = -n[0], a[1] = -n[1], a[2] = -n[2], a[3] = n[3], a;
}
function sT(a, n) {
  let l = n[0] + n[4] + n[8], s;
  if (l > 0)
    s = Math.sqrt(l + 1), a[3] = 0.5 * s, s = 0.5 / s, a[0] = (n[5] - n[7]) * s, a[1] = (n[6] - n[2]) * s, a[2] = (n[1] - n[3]) * s;
  else {
    let o = 0;
    n[4] > n[0] && (o = 1), n[8] > n[o * 3 + o] && (o = 2);
    let f = (o + 1) % 3, d = (o + 2) % 3;
    s = Math.sqrt(n[o * 3 + o] - n[f * 3 + f] - n[d * 3 + d] + 1), a[o] = 0.5 * s, s = 0.5 / s, a[3] = (n[f * 3 + d] - n[d * 3 + f]) * s, a[f] = (n[f * 3 + o] + n[o * 3 + f]) * s, a[d] = (n[d * 3 + o] + n[o * 3 + d]) * s;
  }
  return a;
}
function oT(a, n, l = "YXZ") {
  let s = Math.sin(n[0] * 0.5), o = Math.cos(n[0] * 0.5), f = Math.sin(n[1] * 0.5), d = Math.cos(n[1] * 0.5), h = Math.sin(n[2] * 0.5), m = Math.cos(n[2] * 0.5);
  return l === "XYZ" ? (a[0] = s * d * m + o * f * h, a[1] = o * f * m - s * d * h, a[2] = o * d * h + s * f * m, a[3] = o * d * m - s * f * h) : l === "YXZ" ? (a[0] = s * d * m + o * f * h, a[1] = o * f * m - s * d * h, a[2] = o * d * h - s * f * m, a[3] = o * d * m + s * f * h) : l === "ZXY" ? (a[0] = s * d * m - o * f * h, a[1] = o * f * m + s * d * h, a[2] = o * d * h + s * f * m, a[3] = o * d * m - s * f * h) : l === "ZYX" ? (a[0] = s * d * m - o * f * h, a[1] = o * f * m + s * d * h, a[2] = o * d * h - s * f * m, a[3] = o * d * m + s * f * h) : l === "YZX" ? (a[0] = s * d * m + o * f * h, a[1] = o * f * m + s * d * h, a[2] = o * d * h - s * f * m, a[3] = o * d * m - s * f * h) : l === "XZY" && (a[0] = s * d * m - o * f * h, a[1] = o * f * m - s * d * h, a[2] = o * d * h + s * f * m, a[3] = o * d * m + s * f * h), a;
}
const uT = Q5, cT = K5, fT = W5, dT = $5;
class hT extends Array {
  constructor(n = 0, l = 0, s = 0, o = 1) {
    super(n, l, s, o), this.onChange = () => {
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
    return J5(this._target), this.onChange(), this;
  }
  set(n, l, s, o) {
    return n.length ? this.copy(n) : (cT(this._target, n, l, s, o), this.onChange(), this);
  }
  rotateX(n) {
    return tT(this._target, this._target, n), this.onChange(), this;
  }
  rotateY(n) {
    return nT(this._target, this._target, n), this.onChange(), this;
  }
  rotateZ(n) {
    return aT(this._target, this._target, n), this.onChange(), this;
  }
  inverse(n = this._target) {
    return lT(this._target, n), this.onChange(), this;
  }
  conjugate(n = this._target) {
    return rT(this._target, n), this.onChange(), this;
  }
  copy(n) {
    return uT(this._target, n), this.onChange(), this;
  }
  normalize(n = this._target) {
    return dT(this._target, n), this.onChange(), this;
  }
  multiply(n, l) {
    return l ? Rv(this._target, n, l) : Rv(this._target, this._target, n), this.onChange(), this;
  }
  dot(n) {
    return fT(this._target, n);
  }
  fromMatrix3(n) {
    return sT(this._target, n), this.onChange(), this;
  }
  fromEuler(n, l) {
    return oT(this._target, n, n.order), l || this.onChange(), this;
  }
  fromAxisAngle(n, l) {
    return eT(this._target, n, l), this.onChange(), this;
  }
  slerp(n, l) {
    return iT(this._target, this._target, n, l), this.onChange(), this;
  }
  fromArray(n, l = 0) {
    return this._target[0] = n[l], this._target[1] = n[l + 1], this._target[2] = n[l + 2], this._target[3] = n[l + 3], this.onChange(), this;
  }
  toArray(n = [], l = 0) {
    return n[l] = this[0], n[l + 1] = this[1], n[l + 2] = this[2], n[l + 3] = this[3], n;
  }
}
const mT = 1e-6;
function gT(a, n) {
  return a[0] = n[0], a[1] = n[1], a[2] = n[2], a[3] = n[3], a[4] = n[4], a[5] = n[5], a[6] = n[6], a[7] = n[7], a[8] = n[8], a[9] = n[9], a[10] = n[10], a[11] = n[11], a[12] = n[12], a[13] = n[13], a[14] = n[14], a[15] = n[15], a;
}
function pT(a, n, l, s, o, f, d, h, m, g, y, p, b, S, M, T, w) {
  return a[0] = n, a[1] = l, a[2] = s, a[3] = o, a[4] = f, a[5] = d, a[6] = h, a[7] = m, a[8] = g, a[9] = y, a[10] = p, a[11] = b, a[12] = S, a[13] = M, a[14] = T, a[15] = w, a;
}
function vT(a) {
  return a[0] = 1, a[1] = 0, a[2] = 0, a[3] = 0, a[4] = 0, a[5] = 1, a[6] = 0, a[7] = 0, a[8] = 0, a[9] = 0, a[10] = 1, a[11] = 0, a[12] = 0, a[13] = 0, a[14] = 0, a[15] = 1, a;
}
function yT(a, n) {
  let l = n[0], s = n[1], o = n[2], f = n[3], d = n[4], h = n[5], m = n[6], g = n[7], y = n[8], p = n[9], b = n[10], S = n[11], M = n[12], T = n[13], w = n[14], R = n[15], C = l * h - s * d, O = l * m - o * d, _ = l * g - f * d, B = s * m - o * h, Y = s * g - f * h, Q = o * g - f * m, X = y * T - p * M, he = y * w - b * M, Se = y * R - S * M, K = p * w - b * T, G = p * R - S * T, H = b * R - S * w, U = C * H - O * G + _ * K + B * Se - Y * he + Q * X;
  return U ? (U = 1 / U, a[0] = (h * H - m * G + g * K) * U, a[1] = (o * G - s * H - f * K) * U, a[2] = (T * Q - w * Y + R * B) * U, a[3] = (b * Y - p * Q - S * B) * U, a[4] = (m * Se - d * H - g * he) * U, a[5] = (l * H - o * Se + f * he) * U, a[6] = (w * _ - M * Q - R * O) * U, a[7] = (y * Q - b * _ + S * O) * U, a[8] = (d * G - h * Se + g * X) * U, a[9] = (s * Se - l * G - f * X) * U, a[10] = (M * Y - T * _ + R * C) * U, a[11] = (p * _ - y * Y - S * C) * U, a[12] = (h * he - d * K - m * X) * U, a[13] = (l * K - s * he + o * X) * U, a[14] = (T * O - M * B - w * C) * U, a[15] = (y * B - p * O + b * C) * U, a) : null;
}
function db(a) {
  let n = a[0], l = a[1], s = a[2], o = a[3], f = a[4], d = a[5], h = a[6], m = a[7], g = a[8], y = a[9], p = a[10], b = a[11], S = a[12], M = a[13], T = a[14], w = a[15], R = n * d - l * f, C = n * h - s * f, O = n * m - o * f, _ = l * h - s * d, B = l * m - o * d, Y = s * m - o * h, Q = g * M - y * S, X = g * T - p * S, he = g * w - b * S, Se = y * T - p * M, K = y * w - b * M, G = p * w - b * T;
  return R * G - C * K + O * Se + _ * he - B * X + Y * Q;
}
function Cv(a, n, l) {
  let s = n[0], o = n[1], f = n[2], d = n[3], h = n[4], m = n[5], g = n[6], y = n[7], p = n[8], b = n[9], S = n[10], M = n[11], T = n[12], w = n[13], R = n[14], C = n[15], O = l[0], _ = l[1], B = l[2], Y = l[3];
  return a[0] = O * s + _ * h + B * p + Y * T, a[1] = O * o + _ * m + B * b + Y * w, a[2] = O * f + _ * g + B * S + Y * R, a[3] = O * d + _ * y + B * M + Y * C, O = l[4], _ = l[5], B = l[6], Y = l[7], a[4] = O * s + _ * h + B * p + Y * T, a[5] = O * o + _ * m + B * b + Y * w, a[6] = O * f + _ * g + B * S + Y * R, a[7] = O * d + _ * y + B * M + Y * C, O = l[8], _ = l[9], B = l[10], Y = l[11], a[8] = O * s + _ * h + B * p + Y * T, a[9] = O * o + _ * m + B * b + Y * w, a[10] = O * f + _ * g + B * S + Y * R, a[11] = O * d + _ * y + B * M + Y * C, O = l[12], _ = l[13], B = l[14], Y = l[15], a[12] = O * s + _ * h + B * p + Y * T, a[13] = O * o + _ * m + B * b + Y * w, a[14] = O * f + _ * g + B * S + Y * R, a[15] = O * d + _ * y + B * M + Y * C, a;
}
function bT(a, n, l) {
  let s = l[0], o = l[1], f = l[2], d, h, m, g, y, p, b, S, M, T, w, R;
  return n === a ? (a[12] = n[0] * s + n[4] * o + n[8] * f + n[12], a[13] = n[1] * s + n[5] * o + n[9] * f + n[13], a[14] = n[2] * s + n[6] * o + n[10] * f + n[14], a[15] = n[3] * s + n[7] * o + n[11] * f + n[15]) : (d = n[0], h = n[1], m = n[2], g = n[3], y = n[4], p = n[5], b = n[6], S = n[7], M = n[8], T = n[9], w = n[10], R = n[11], a[0] = d, a[1] = h, a[2] = m, a[3] = g, a[4] = y, a[5] = p, a[6] = b, a[7] = S, a[8] = M, a[9] = T, a[10] = w, a[11] = R, a[12] = d * s + y * o + M * f + n[12], a[13] = h * s + p * o + T * f + n[13], a[14] = m * s + b * o + w * f + n[14], a[15] = g * s + S * o + R * f + n[15]), a;
}
function xT(a, n, l) {
  let s = l[0], o = l[1], f = l[2];
  return a[0] = n[0] * s, a[1] = n[1] * s, a[2] = n[2] * s, a[3] = n[3] * s, a[4] = n[4] * o, a[5] = n[5] * o, a[6] = n[6] * o, a[7] = n[7] * o, a[8] = n[8] * f, a[9] = n[9] * f, a[10] = n[10] * f, a[11] = n[11] * f, a[12] = n[12], a[13] = n[13], a[14] = n[14], a[15] = n[15], a;
}
function wT(a, n, l, s) {
  let o = s[0], f = s[1], d = s[2], h = Math.hypot(o, f, d), m, g, y, p, b, S, M, T, w, R, C, O, _, B, Y, Q, X, he, Se, K, G, H, U, te;
  return Math.abs(h) < mT ? null : (h = 1 / h, o *= h, f *= h, d *= h, m = Math.sin(l), g = Math.cos(l), y = 1 - g, p = n[0], b = n[1], S = n[2], M = n[3], T = n[4], w = n[5], R = n[6], C = n[7], O = n[8], _ = n[9], B = n[10], Y = n[11], Q = o * o * y + g, X = f * o * y + d * m, he = d * o * y - f * m, Se = o * f * y - d * m, K = f * f * y + g, G = d * f * y + o * m, H = o * d * y + f * m, U = f * d * y - o * m, te = d * d * y + g, a[0] = p * Q + T * X + O * he, a[1] = b * Q + w * X + _ * he, a[2] = S * Q + R * X + B * he, a[3] = M * Q + C * X + Y * he, a[4] = p * Se + T * K + O * G, a[5] = b * Se + w * K + _ * G, a[6] = S * Se + R * K + B * G, a[7] = M * Se + C * K + Y * G, a[8] = p * H + T * U + O * te, a[9] = b * H + w * U + _ * te, a[10] = S * H + R * U + B * te, a[11] = M * H + C * U + Y * te, n !== a && (a[12] = n[12], a[13] = n[13], a[14] = n[14], a[15] = n[15]), a);
}
function ET(a, n) {
  return a[0] = n[12], a[1] = n[13], a[2] = n[14], a;
}
function hb(a, n) {
  let l = n[0], s = n[1], o = n[2], f = n[4], d = n[5], h = n[6], m = n[8], g = n[9], y = n[10];
  return a[0] = Math.hypot(l, s, o), a[1] = Math.hypot(f, d, h), a[2] = Math.hypot(m, g, y), a;
}
function ST(a) {
  let n = a[0], l = a[1], s = a[2], o = a[4], f = a[5], d = a[6], h = a[8], m = a[9], g = a[10];
  const y = n * n + l * l + s * s, p = o * o + f * f + d * d, b = h * h + m * m + g * g;
  return Math.sqrt(Math.max(y, p, b));
}
const mb = /* @__PURE__ */ (function() {
  const a = [1, 1, 1];
  return function(n, l) {
    let s = a;
    hb(s, l);
    let o = 1 / s[0], f = 1 / s[1], d = 1 / s[2], h = l[0] * o, m = l[1] * f, g = l[2] * d, y = l[4] * o, p = l[5] * f, b = l[6] * d, S = l[8] * o, M = l[9] * f, T = l[10] * d, w = h + p + T, R = 0;
    return w > 0 ? (R = Math.sqrt(w + 1) * 2, n[3] = 0.25 * R, n[0] = (b - M) / R, n[1] = (S - g) / R, n[2] = (m - y) / R) : h > p && h > T ? (R = Math.sqrt(1 + h - p - T) * 2, n[3] = (b - M) / R, n[0] = 0.25 * R, n[1] = (m + y) / R, n[2] = (S + g) / R) : p > T ? (R = Math.sqrt(1 + p - h - T) * 2, n[3] = (S - g) / R, n[0] = (m + y) / R, n[1] = 0.25 * R, n[2] = (b + M) / R) : (R = Math.sqrt(1 + T - h - p) * 2, n[3] = (m - y) / R, n[0] = (S + g) / R, n[1] = (b + M) / R, n[2] = 0.25 * R), n;
  };
})();
function MT(a, n, l, s) {
  let o = ro([a[0], a[1], a[2]]);
  const f = ro([a[4], a[5], a[6]]), d = ro([a[8], a[9], a[10]]);
  db(a) < 0 && (o = -o), l[0] = a[12], l[1] = a[13], l[2] = a[14];
  const m = a.slice(), g = 1 / o, y = 1 / f, p = 1 / d;
  m[0] *= g, m[1] *= g, m[2] *= g, m[4] *= y, m[5] *= y, m[6] *= y, m[8] *= p, m[9] *= p, m[10] *= p, mb(n, m), s[0] = o, s[1] = f, s[2] = d;
}
function TT(a, n, l, s) {
  const o = a, f = n[0], d = n[1], h = n[2], m = n[3], g = f + f, y = d + d, p = h + h, b = f * g, S = f * y, M = f * p, T = d * y, w = d * p, R = h * p, C = m * g, O = m * y, _ = m * p, B = s[0], Y = s[1], Q = s[2];
  return o[0] = (1 - (T + R)) * B, o[1] = (S + _) * B, o[2] = (M - O) * B, o[3] = 0, o[4] = (S - _) * Y, o[5] = (1 - (b + R)) * Y, o[6] = (w + C) * Y, o[7] = 0, o[8] = (M + O) * Q, o[9] = (w - C) * Q, o[10] = (1 - (b + T)) * Q, o[11] = 0, o[12] = l[0], o[13] = l[1], o[14] = l[2], o[15] = 1, o;
}
function AT(a, n) {
  let l = n[0], s = n[1], o = n[2], f = n[3], d = l + l, h = s + s, m = o + o, g = l * d, y = s * d, p = s * h, b = o * d, S = o * h, M = o * m, T = f * d, w = f * h, R = f * m;
  return a[0] = 1 - p - M, a[1] = y + R, a[2] = b - w, a[3] = 0, a[4] = y - R, a[5] = 1 - g - M, a[6] = S + T, a[7] = 0, a[8] = b + w, a[9] = S - T, a[10] = 1 - g - p, a[11] = 0, a[12] = 0, a[13] = 0, a[14] = 0, a[15] = 1, a;
}
function RT(a, n, l, s, o) {
  let f = 1 / Math.tan(n / 2), d = 1 / (s - o);
  return a[0] = f / l, a[1] = 0, a[2] = 0, a[3] = 0, a[4] = 0, a[5] = f, a[6] = 0, a[7] = 0, a[8] = 0, a[9] = 0, a[10] = (o + s) * d, a[11] = -1, a[12] = 0, a[13] = 0, a[14] = 2 * o * s * d, a[15] = 0, a;
}
function CT(a, n, l, s, o, f, d) {
  let h = 1 / (n - l), m = 1 / (s - o), g = 1 / (f - d);
  return a[0] = -2 * h, a[1] = 0, a[2] = 0, a[3] = 0, a[4] = 0, a[5] = -2 * m, a[6] = 0, a[7] = 0, a[8] = 0, a[9] = 0, a[10] = 2 * g, a[11] = 0, a[12] = (n + l) * h, a[13] = (o + s) * m, a[14] = (d + f) * g, a[15] = 1, a;
}
function _T(a, n, l, s) {
  let o = n[0], f = n[1], d = n[2], h = s[0], m = s[1], g = s[2], y = o - l[0], p = f - l[1], b = d - l[2], S = y * y + p * p + b * b;
  S === 0 ? b = 1 : (S = 1 / Math.sqrt(S), y *= S, p *= S, b *= S);
  let M = m * b - g * p, T = g * y - h * b, w = h * p - m * y;
  return S = M * M + T * T + w * w, S === 0 && (g ? h += 1e-6 : m ? g += 1e-6 : m += 1e-6, M = m * b - g * p, T = g * y - h * b, w = h * p - m * y, S = M * M + T * T + w * w), S = 1 / Math.sqrt(S), M *= S, T *= S, w *= S, a[0] = M, a[1] = T, a[2] = w, a[3] = 0, a[4] = p * w - b * T, a[5] = b * M - y * w, a[6] = y * T - p * M, a[7] = 0, a[8] = y, a[9] = p, a[10] = b, a[11] = 0, a[12] = o, a[13] = f, a[14] = d, a[15] = 1, a;
}
function _v(a, n, l) {
  return a[0] = n[0] + l[0], a[1] = n[1] + l[1], a[2] = n[2] + l[2], a[3] = n[3] + l[3], a[4] = n[4] + l[4], a[5] = n[5] + l[5], a[6] = n[6] + l[6], a[7] = n[7] + l[7], a[8] = n[8] + l[8], a[9] = n[9] + l[9], a[10] = n[10] + l[10], a[11] = n[11] + l[11], a[12] = n[12] + l[12], a[13] = n[13] + l[13], a[14] = n[14] + l[14], a[15] = n[15] + l[15], a;
}
function zv(a, n, l) {
  return a[0] = n[0] - l[0], a[1] = n[1] - l[1], a[2] = n[2] - l[2], a[3] = n[3] - l[3], a[4] = n[4] - l[4], a[5] = n[5] - l[5], a[6] = n[6] - l[6], a[7] = n[7] - l[7], a[8] = n[8] - l[8], a[9] = n[9] - l[9], a[10] = n[10] - l[10], a[11] = n[11] - l[11], a[12] = n[12] - l[12], a[13] = n[13] - l[13], a[14] = n[14] - l[14], a[15] = n[15] - l[15], a;
}
function zT(a, n, l) {
  return a[0] = n[0] * l, a[1] = n[1] * l, a[2] = n[2] * l, a[3] = n[3] * l, a[4] = n[4] * l, a[5] = n[5] * l, a[6] = n[6] * l, a[7] = n[7] * l, a[8] = n[8] * l, a[9] = n[9] * l, a[10] = n[10] * l, a[11] = n[11] * l, a[12] = n[12] * l, a[13] = n[13] * l, a[14] = n[14] * l, a[15] = n[15] * l, a;
}
class uc extends Array {
  constructor(n = 1, l = 0, s = 0, o = 0, f = 0, d = 1, h = 0, m = 0, g = 0, y = 0, p = 1, b = 0, S = 0, M = 0, T = 0, w = 1) {
    return super(n, l, s, o, f, d, h, m, g, y, p, b, S, M, T, w), this;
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
  set(n, l, s, o, f, d, h, m, g, y, p, b, S, M, T, w) {
    return n.length ? this.copy(n) : (pT(this, n, l, s, o, f, d, h, m, g, y, p, b, S, M, T, w), this);
  }
  translate(n, l = this) {
    return bT(this, l, n), this;
  }
  rotate(n, l, s = this) {
    return wT(this, s, n, l), this;
  }
  scale(n, l = this) {
    return xT(this, l, typeof n == "number" ? [n, n, n] : n), this;
  }
  add(n, l) {
    return l ? _v(this, n, l) : _v(this, this, n), this;
  }
  sub(n, l) {
    return l ? zv(this, n, l) : zv(this, this, n), this;
  }
  multiply(n, l) {
    return n.length ? l ? Cv(this, n, l) : Cv(this, this, n) : zT(this, this, n), this;
  }
  identity() {
    return vT(this), this;
  }
  copy(n) {
    return gT(this, n), this;
  }
  fromPerspective({ fov: n, aspect: l, near: s, far: o } = {}) {
    return RT(this, n, l, s, o), this;
  }
  fromOrthogonal({ left: n, right: l, bottom: s, top: o, near: f, far: d }) {
    return CT(this, n, l, s, o, f, d), this;
  }
  fromQuaternion(n) {
    return AT(this, n), this;
  }
  setPosition(n) {
    return this.x = n[0], this.y = n[1], this.z = n[2], this;
  }
  inverse(n = this) {
    return yT(this, n), this;
  }
  compose(n, l, s) {
    return TT(this, n, l, s), this;
  }
  decompose(n, l, s) {
    return MT(this, n, l, s), this;
  }
  getRotation(n) {
    return mb(n, this), this;
  }
  getTranslation(n) {
    return ET(n, this), this;
  }
  getScaling(n) {
    return hb(n, this), this;
  }
  getMaxScaleOnAxis() {
    return ST(this);
  }
  lookAt(n, l, s) {
    return _T(this, n, l, s), this;
  }
  determinant() {
    return db(this);
  }
  fromArray(n, l = 0) {
    return this[0] = n[l], this[1] = n[l + 1], this[2] = n[l + 2], this[3] = n[l + 3], this[4] = n[l + 4], this[5] = n[l + 5], this[6] = n[l + 6], this[7] = n[l + 7], this[8] = n[l + 8], this[9] = n[l + 9], this[10] = n[l + 10], this[11] = n[l + 11], this[12] = n[l + 12], this[13] = n[l + 13], this[14] = n[l + 14], this[15] = n[l + 15], this;
  }
  toArray(n = [], l = 0) {
    return n[l] = this[0], n[l + 1] = this[1], n[l + 2] = this[2], n[l + 3] = this[3], n[l + 4] = this[4], n[l + 5] = this[5], n[l + 6] = this[6], n[l + 7] = this[7], n[l + 8] = this[8], n[l + 9] = this[9], n[l + 10] = this[10], n[l + 11] = this[11], n[l + 12] = this[12], n[l + 13] = this[13], n[l + 14] = this[14], n[l + 15] = this[15], n;
  }
}
function OT(a, n, l = "YXZ") {
  return l === "XYZ" ? (a[1] = Math.asin(Math.min(Math.max(n[8], -1), 1)), Math.abs(n[8]) < 0.99999 ? (a[0] = Math.atan2(-n[9], n[10]), a[2] = Math.atan2(-n[4], n[0])) : (a[0] = Math.atan2(n[6], n[5]), a[2] = 0)) : l === "YXZ" ? (a[0] = Math.asin(-Math.min(Math.max(n[9], -1), 1)), Math.abs(n[9]) < 0.99999 ? (a[1] = Math.atan2(n[8], n[10]), a[2] = Math.atan2(n[1], n[5])) : (a[1] = Math.atan2(-n[2], n[0]), a[2] = 0)) : l === "ZXY" ? (a[0] = Math.asin(Math.min(Math.max(n[6], -1), 1)), Math.abs(n[6]) < 0.99999 ? (a[1] = Math.atan2(-n[2], n[10]), a[2] = Math.atan2(-n[4], n[5])) : (a[1] = 0, a[2] = Math.atan2(n[1], n[0]))) : l === "ZYX" ? (a[1] = Math.asin(-Math.min(Math.max(n[2], -1), 1)), Math.abs(n[2]) < 0.99999 ? (a[0] = Math.atan2(n[6], n[10]), a[2] = Math.atan2(n[1], n[0])) : (a[0] = 0, a[2] = Math.atan2(-n[4], n[5]))) : l === "YZX" ? (a[2] = Math.asin(Math.min(Math.max(n[1], -1), 1)), Math.abs(n[1]) < 0.99999 ? (a[0] = Math.atan2(-n[9], n[5]), a[1] = Math.atan2(-n[2], n[0])) : (a[0] = 0, a[1] = Math.atan2(n[8], n[10]))) : l === "XZY" && (a[2] = Math.asin(-Math.min(Math.max(n[4], -1), 1)), Math.abs(n[4]) < 0.99999 ? (a[0] = Math.atan2(n[6], n[5]), a[1] = Math.atan2(n[8], n[0])) : (a[0] = Math.atan2(-n[9], n[10]), a[1] = 0)), a;
}
const Ov = /* @__PURE__ */ new uc();
class DT extends Array {
  constructor(n = 0, l = n, s = n, o = "YXZ") {
    super(n, l, s), this.order = o, this.onChange = () => {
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
    return OT(this._target, n, l), this.onChange(), this;
  }
  fromQuaternion(n, l = this.order, s) {
    return Ov.fromQuaternion(n), this._target.fromRotationMatrix(Ov, l), s || this.onChange(), this;
  }
  fromArray(n, l = 0) {
    return this._target[0] = n[l], this._target[1] = n[l + 1], this._target[2] = n[l + 2], this;
  }
  toArray(n = [], l = 0) {
    return n[l] = this[0], n[l + 1] = this[1], n[l + 2] = this[2], n;
  }
}
class NT {
  constructor() {
    this.parent = null, this.children = [], this.visible = !0, this.matrix = new uc(), this.worldMatrix = new uc(), this.matrixAutoUpdate = !0, this.worldMatrixNeedsUpdate = !1, this.position = new vi(), this.quaternion = new hT(), this.scale = new vi(1), this.rotation = new DT(), this.up = new vi(0, 1, 0), this.rotation._target.onChange = () => this.quaternion.fromEuler(this.rotation, !0), this.quaternion._target.onChange = () => this.rotation.fromQuaternion(this.quaternion, void 0, !0);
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
function BT(a, n) {
  return a[0] = n[0], a[1] = n[1], a[2] = n[2], a[3] = n[4], a[4] = n[5], a[5] = n[6], a[6] = n[8], a[7] = n[9], a[8] = n[10], a;
}
function kT(a, n) {
  let l = n[0], s = n[1], o = n[2], f = n[3], d = l + l, h = s + s, m = o + o, g = l * d, y = s * d, p = s * h, b = o * d, S = o * h, M = o * m, T = f * d, w = f * h, R = f * m;
  return a[0] = 1 - p - M, a[3] = y - R, a[6] = b + w, a[1] = y + R, a[4] = 1 - g - M, a[7] = S - T, a[2] = b - w, a[5] = S + T, a[8] = 1 - g - p, a;
}
function LT(a, n) {
  return a[0] = n[0], a[1] = n[1], a[2] = n[2], a[3] = n[3], a[4] = n[4], a[5] = n[5], a[6] = n[6], a[7] = n[7], a[8] = n[8], a;
}
function UT(a, n, l, s, o, f, d, h, m, g) {
  return a[0] = n, a[1] = l, a[2] = s, a[3] = o, a[4] = f, a[5] = d, a[6] = h, a[7] = m, a[8] = g, a;
}
function FT(a) {
  return a[0] = 1, a[1] = 0, a[2] = 0, a[3] = 0, a[4] = 1, a[5] = 0, a[6] = 0, a[7] = 0, a[8] = 1, a;
}
function HT(a, n) {
  let l = n[0], s = n[1], o = n[2], f = n[3], d = n[4], h = n[5], m = n[6], g = n[7], y = n[8], p = y * d - h * g, b = -y * f + h * m, S = g * f - d * m, M = l * p + s * b + o * S;
  return M ? (M = 1 / M, a[0] = p * M, a[1] = (-y * s + o * g) * M, a[2] = (h * s - o * d) * M, a[3] = b * M, a[4] = (y * l - o * m) * M, a[5] = (-h * l + o * f) * M, a[6] = S * M, a[7] = (-g * l + s * m) * M, a[8] = (d * l - s * f) * M, a) : null;
}
function Dv(a, n, l) {
  let s = n[0], o = n[1], f = n[2], d = n[3], h = n[4], m = n[5], g = n[6], y = n[7], p = n[8], b = l[0], S = l[1], M = l[2], T = l[3], w = l[4], R = l[5], C = l[6], O = l[7], _ = l[8];
  return a[0] = b * s + S * d + M * g, a[1] = b * o + S * h + M * y, a[2] = b * f + S * m + M * p, a[3] = T * s + w * d + R * g, a[4] = T * o + w * h + R * y, a[5] = T * f + w * m + R * p, a[6] = C * s + O * d + _ * g, a[7] = C * o + O * h + _ * y, a[8] = C * f + O * m + _ * p, a;
}
function qT(a, n, l) {
  let s = n[0], o = n[1], f = n[2], d = n[3], h = n[4], m = n[5], g = n[6], y = n[7], p = n[8], b = l[0], S = l[1];
  return a[0] = s, a[1] = o, a[2] = f, a[3] = d, a[4] = h, a[5] = m, a[6] = b * s + S * d + g, a[7] = b * o + S * h + y, a[8] = b * f + S * m + p, a;
}
function GT(a, n, l) {
  let s = n[0], o = n[1], f = n[2], d = n[3], h = n[4], m = n[5], g = n[6], y = n[7], p = n[8], b = Math.sin(l), S = Math.cos(l);
  return a[0] = S * s + b * d, a[1] = S * o + b * h, a[2] = S * f + b * m, a[3] = S * d - b * s, a[4] = S * h - b * o, a[5] = S * m - b * f, a[6] = g, a[7] = y, a[8] = p, a;
}
function jT(a, n, l) {
  let s = l[0], o = l[1];
  return a[0] = s * n[0], a[1] = s * n[1], a[2] = s * n[2], a[3] = o * n[3], a[4] = o * n[4], a[5] = o * n[5], a[6] = n[6], a[7] = n[7], a[8] = n[8], a;
}
function XT(a, n) {
  let l = n[0], s = n[1], o = n[2], f = n[3], d = n[4], h = n[5], m = n[6], g = n[7], y = n[8], p = n[9], b = n[10], S = n[11], M = n[12], T = n[13], w = n[14], R = n[15], C = l * h - s * d, O = l * m - o * d, _ = l * g - f * d, B = s * m - o * h, Y = s * g - f * h, Q = o * g - f * m, X = y * T - p * M, he = y * w - b * M, Se = y * R - S * M, K = p * w - b * T, G = p * R - S * T, H = b * R - S * w, U = C * H - O * G + _ * K + B * Se - Y * he + Q * X;
  return U ? (U = 1 / U, a[0] = (h * H - m * G + g * K) * U, a[1] = (m * Se - d * H - g * he) * U, a[2] = (d * G - h * Se + g * X) * U, a[3] = (o * G - s * H - f * K) * U, a[4] = (l * H - o * Se + f * he) * U, a[5] = (s * Se - l * G - f * X) * U, a[6] = (T * Q - w * Y + R * B) * U, a[7] = (w * _ - M * Q - R * O) * U, a[8] = (M * Y - T * _ + R * C) * U, a) : null;
}
class YT extends Array {
  constructor(n = 1, l = 0, s = 0, o = 0, f = 1, d = 0, h = 0, m = 0, g = 1) {
    return super(n, l, s, o, f, d, h, m, g), this;
  }
  set(n, l, s, o, f, d, h, m, g) {
    return n.length ? this.copy(n) : (UT(this, n, l, s, o, f, d, h, m, g), this);
  }
  translate(n, l = this) {
    return qT(this, l, n), this;
  }
  rotate(n, l = this) {
    return GT(this, l, n), this;
  }
  scale(n, l = this) {
    return jT(this, l, n), this;
  }
  multiply(n, l) {
    return l ? Dv(this, n, l) : Dv(this, this, n), this;
  }
  identity() {
    return FT(this), this;
  }
  copy(n) {
    return LT(this, n), this;
  }
  fromMatrix4(n) {
    return BT(this, n), this;
  }
  fromQuaternion(n) {
    return kT(this, n), this;
  }
  fromBasis(n, l, s) {
    return this.set(n[0], n[1], n[2], l[0], l[1], l[2], s[0], s[1], s[2]), this;
  }
  inverse(n = this) {
    return HT(this, n), this;
  }
  getNormalMatrix(n) {
    return XT(this, n), this;
  }
}
let VT = 0;
class Vu extends NT {
  constructor(n, { geometry: l, program: s, mode: o = n.TRIANGLES, frustumCulled: f = !0, renderOrder: d = 0 } = {}) {
    super(), n.canvas || console.error("gl not passed as first argument to Mesh"), this.gl = n, this.id = VT++, this.geometry = l, this.program = s, this.mode = o, this.frustumCulled = f, this.renderOrder = d, this.modelViewMatrix = new uc(), this.normalMatrix = new YT(), this.beforeRenderCallbacks = [], this.afterRenderCallbacks = [];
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
const Nv = new Uint8Array(4);
function Bv(a) {
  return (a & a - 1) === 0;
}
let PT = 1;
class cc {
  constructor(n, {
    image: l,
    target: s = n.TEXTURE_2D,
    type: o = n.UNSIGNED_BYTE,
    format: f = n.RGBA,
    internalFormat: d = f,
    wrapS: h = n.CLAMP_TO_EDGE,
    wrapT: m = n.CLAMP_TO_EDGE,
    wrapR: g = n.CLAMP_TO_EDGE,
    generateMipmaps: y = s === (n.TEXTURE_2D || n.TEXTURE_CUBE_MAP),
    minFilter: p = y ? n.NEAREST_MIPMAP_LINEAR : n.LINEAR,
    magFilter: b = n.LINEAR,
    premultiplyAlpha: S = !1,
    unpackAlignment: M = 4,
    flipY: T = s == (n.TEXTURE_2D || n.TEXTURE_3D),
    anisotropy: w = 0,
    level: R = 0,
    width: C,
    // used for RenderTargets or Data Textures
    height: O = C,
    length: _ = 1
  } = {}) {
    this.gl = n, this.id = PT++, this.image = l, this.target = s, this.type = o, this.format = f, this.internalFormat = d, this.minFilter = p, this.magFilter = b, this.wrapS = h, this.wrapT = m, this.wrapR = g, this.generateMipmaps = y, this.premultiplyAlpha = S, this.unpackAlignment = M, this.flipY = T, this.anisotropy = Math.min(w, this.gl.renderer.parameters.maxAnisotropy), this.level = R, this.width = C, this.height = O, this.length = _, this.texture = this.gl.createTexture(), this.store = {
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
        this.generateMipmaps && (!this.gl.renderer.isWebgl2 && (!Bv(this.image.width) || !Bv(this.image.height)) ? (this.generateMipmaps = !1, this.wrapS = this.wrapT = this.gl.CLAMP_TO_EDGE, this.minFilter = this.gl.LINEAR) : this.gl.generateMipmap(this.target)), this.onUpdate && this.onUpdate();
      } else if (this.target === this.gl.TEXTURE_CUBE_MAP)
        for (let s = 0; s < 6; s++)
          this.gl.texImage2D(this.gl.TEXTURE_CUBE_MAP_POSITIVE_X + s, 0, this.gl.RGBA, 1, 1, 0, this.gl.RGBA, this.gl.UNSIGNED_BYTE, Nv);
      else this.width ? this.target === this.gl.TEXTURE_2D ? this.gl.texImage2D(this.target, this.level, this.internalFormat, this.width, this.height, 0, this.format, this.type, null) : this.gl.texImage3D(this.target, this.level, this.internalFormat, this.width, this.height, this.length, 0, this.format, this.type, null) : this.gl.texImage2D(this.target, 0, this.gl.RGBA, 1, 1, 0, this.gl.RGBA, this.gl.UNSIGNED_BYTE, Nv);
      this.store.image = this.image;
    }
  }
}
class kv {
  constructor(n, {
    width: l = n.canvas.width,
    height: s = n.canvas.height,
    target: o = n.FRAMEBUFFER,
    color: f = 1,
    // number of color attachments
    depth: d = !0,
    stencil: h = !1,
    depthTexture: m = !1,
    wrapS: g = n.CLAMP_TO_EDGE,
    wrapT: y = n.CLAMP_TO_EDGE,
    wrapR: p = n.CLAMP_TO_EDGE,
    minFilter: b = n.LINEAR,
    magFilter: S = b,
    type: M = n.UNSIGNED_BYTE,
    format: T = n.RGBA,
    internalFormat: w = T,
    unpackAlignment: R,
    premultiplyAlpha: C
  } = {}) {
    this.gl = n, this.width = l, this.height = s, this.depth = d, this.stencil = h, this.buffer = this.gl.createFramebuffer(), this.target = o, this.gl.renderer.bindFramebuffer(this), this.textures = [];
    const O = [];
    for (let _ = 0; _ < f; _++)
      this.textures.push(
        new cc(n, {
          width: l,
          height: s,
          wrapS: g,
          wrapT: y,
          wrapR: p,
          minFilter: b,
          magFilter: S,
          type: M,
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
    O.length > 1 && this.gl.renderer.drawBuffers(O), this.texture = this.textures[0], m && (this.gl.renderer.isWebgl2 || this.gl.renderer.getExtension("WEBGL_depth_texture")) ? (this.depthTexture = new cc(n, {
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
class IT extends fb {
  constructor(n, { attributes: l = {} } = {}) {
    Object.assign(l, {
      position: { size: 2, data: new Float32Array([-1, -1, 3, -1, -1, 3]) },
      uv: { size: 2, data: new Float32Array([0, 0, 2, 0, 0, 2]) }
    }), super(n, l);
  }
}
const Lv = {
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
}, ZT = { rise: 0, fall: 1, drift: 2, orbit: 3 }, QT = { square: 0, round: 1 }, gb = 8, ch = 4, KT = 4e4, Dl = 256, $T = 45e5, WT = 2.2, JT = 7, Pu = [1, 1, 1], fh = [0, 0, 0], In = (a, n, l) => Math.min(Math.max(a, n), l), Ji = (a, n, l) => {
  const s = In((l - a) / (n - a), 0, 1);
  return s * s * (3 - 2 * s);
}, Uv = (a) => 1 - Math.pow(1 - a, 3), ns = (a, n, l) => a.map((s, o) => s + (n[o] - s) * l), Fv = (a) => a - Math.PI * 2 * Math.floor((a + Math.PI) / (Math.PI * 2)), eA = (a, n) => {
  try {
    const l = document.createElement("canvas").getContext("2d");
    if (!l) return n;
    l.fillStyle = "#000000", l.fillStyle = a;
    const s = l.fillStyle;
    if (s.startsWith("#")) {
      const f = parseInt(s.slice(1), 16);
      return [(f >> 16 & 255) / 255, (f >> 8 & 255) / 255, (f & 255) / 255];
    }
    const o = s.match(/[\d.]+/g);
    return !o || o.length < 3 ? n : [Number(o[0]) / 255, Number(o[1]) / 255, Number(o[2]) / 255];
  } catch {
    return n;
  }
}, tA = (a) => a <= 0.04045 ? a / 12.92 : Math.pow((a + 0.055) / 1.055, 2.4), nA = (a) => a <= 31308e-7 ? a * 12.92 : 1.055 * Math.pow(a, 1 / 2.4) - 0.055, ho = (a) => {
  const [n, l, s] = a.map(tA), o = Math.cbrt(0.4122214708 * n + 0.5363325363 * l + 0.0514459929 * s), f = Math.cbrt(0.2119034982 * n + 0.6806995451 * l + 0.1073969566 * s), d = Math.cbrt(0.0883024619 * n + 0.2817188376 * l + 0.6299787005 * s);
  return [
    0.2104542553 * o + 0.793617785 * f - 0.0040720468 * d,
    1.9779984951 * o - 2.428592205 * f + 0.4505937099 * d,
    0.0259040371 * o + 0.7827717662 * f - 0.808675766 * d
  ];
}, t0 = ([a, n, l]) => {
  const s = Math.pow(a + 0.3963377774 * n + 0.2158037573 * l, 3), o = Math.pow(a - 0.1055613458 * n - 0.0638541728 * l, 3), f = Math.pow(a - 0.0894841775 * n - 1.291485548 * l, 3);
  return [
    4.0767416621 * s - 3.3077115913 * o + 0.2309699292 * f,
    -1.2684380046 * s + 2.6097574011 * o - 0.3413193965 * f,
    -0.0041960863 * s - 0.7034186147 * o + 1.707614701 * f
  ].map((d) => In(nA(In(d, 0, 1)), 0, 1));
}, Hv = (a, n, l) => t0(ns(ho(a), ho(n), l)), Wr = (a, n, l, s) => {
  const [o, f, d] = ho(a), h = Math.hypot(f, d) * s, m = Math.atan2(d, f) + n * Math.PI / 180;
  return t0([In(o + l, 0, 1), h * Math.cos(m), h * Math.sin(m)]);
}, gi = (a, n, l, s) => {
  const [, o, f] = ho(a), d = Math.max(Math.hypot(o, f) * s, 0.02), h = Math.atan2(f, o) + n * Math.PI / 180;
  return t0([In(l, 0, 1), d * Math.cos(h), d * Math.sin(h)]);
}, aA = (a, n) => {
  if (n) {
    const l = gi(a, 0, Math.min(ho(a)[0], 0.62), 1.15);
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
    rimHot: ns(a, Pu, 0.72),
    rimMid: ns(a, fh, 0.15),
    rimDeep: ns(a, fh, 0.45),
    spark: ns(a, Pu, 0.45),
    sparkGlow: Wr(a, 0, -0.15, 1),
    haze: ns(a, fh, 0.6),
    edge: Wr(a, 0, -0.3, 0.9),
    tones: [
      Wr(a, 0, -0.06, 1),
      Wr(a, 16, -0.02, 1),
      Wr(a, -16, -0.12, 1.05),
      Wr(Hv(a, Pu, 0.25), 0, 0.04, 1),
      Hv(a, Pu, 0.7)
    ]
  };
}, n0 = (a) => {
  let n = a >>> 0;
  return () => {
    n = n + 1831565813 >>> 0;
    let l = n;
    return l = Math.imul(l ^ l >>> 15, l | 1), l ^= l + Math.imul(l ^ l >>> 7, l | 61), ((l ^ l >>> 14) >>> 0) / 4294967296;
  };
}, iA = () => {
  const a = n0(99), n = [
    [6, 12, 0.6, 1.6],
    [18, 34, 1.5, 3.5],
    [40, 70, 3, 7],
    [80, 130, 6, 12]
  ], l = { harmonics: [], rates: [], phases: [], flareHarmonics: [], flareRates: [], flarePhases: [] };
  for (let s = 0; s < gb; s++) {
    n.forEach(([f, d, h, m]) => {
      l.harmonics.push(Math.round(f + a() * (d - f))), l.rates.push((h + a() * (m - h)) * (a() < 0.5 ? -1 : 1)), l.phases.push(a() * Math.PI * 2);
    });
    for (let f = 0; f < 3; f++)
      l.flareHarmonics.push(4 + Math.floor(a() * 6)), l.flareRates.push((0.4 + a() * 0.8) * (a() < 0.5 ? -1 : 1)), l.flarePhases.push(a() * Math.PI * 2);
    const o = s === 0;
    l.flareHarmonics.push(o ? 0.75 : 0.95 + a() * 0.3), l.flareRates.push(o ? 1.15 : 0.8 + a() * 0.2), l.flarePhases.push(o ? 1 : 0.7 + a() * 0.25);
  }
  return l;
}, lA = (a) => {
  const n = n0(1337), l = Math.max(1, Math.ceil(a / Dl)), s = new Float32Array(Dl * l * 4), o = new Float32Array(Dl * l * 4);
  let f = 0, d = 0;
  for (; f < a && d < a * 80; ) {
    d++;
    let h, m, g;
    if (n() < 0.28) {
      const p = n() * Math.PI * 2, b = 0.87 + Math.sqrt(n()) * 0.105;
      if (h = Math.cos(p) * b, m = Math.sin(p) * b, n() > Ji(-0.6, 0.3, -m)) continue;
      const S = n();
      g = S < 0.5 ? 3 : S < 0.8 ? 2 : 1;
    } else {
      h = n() * 2 - 1, m = n() * 2 - 1;
      const p = Math.hypot(h, m);
      if (p > 0.975) continue;
      const b = Math.pow(Ji(-0.25, 0.85, -m), 1.3), S = Ji(0.66, 0.96, p) * Ji(-0.7, 0.3, -m), M = Math.max(b, S * 0.9);
      if (n() > 0.012 + 0.988 * M) continue;
      if (M < 0.12) g = 4;
      else {
        const T = n();
        g = T < 0.32 ? 0 : T < 0.52 ? 1 : T < 0.8 ? 2 : 3;
      }
    }
    const y = Math.sqrt(Math.max(0, 0.95 - h * h - m * m));
    s[f * 4] = h, s[f * 4 + 1] = m, s[f * 4 + 2] = (n() * 2 - 1) * y, s[f * 4 + 3] = g, o[f * 4] = g === 4 ? 1.8 : n() < 0.22 ? 2.1 : 1.3, o[f * 4 + 1] = n(), o[f * 4 + 2] = 2.5 + n() * 3.5, o[f * 4 + 3] = 0.16 + n() * 0.26, f++;
  }
  return { home: s, seed: o, count: f, rows: l };
}, dh = `#version 300 es
in vec2 position;
in vec2 uv;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`, a0 = `
uint scramble(uint v) {
  v = v * 747796405u + 2891336453u;
  uint w = ((v >> ((v >> 28u) + 4u)) ^ v) * 277803737u;
  return (w >> 22u) ^ w;
}

float random(uint v) {
  return float(scramble(v)) * (1.0 / 4294967295.0);
}
`, pb = `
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
`, rA = `#version 300 es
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
${a0}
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
`, sA = `#version 300 es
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
${a0}
${pb}
void main() {
  ivec2 cell = ivec2(int(mod(aIndex, ${Dl}.0)), int(floor(aIndex / ${Dl}.0)));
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
`, oA = `#version 300 es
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
`, uA = `#version 300 es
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
${a0}
${pb}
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
  uint id = uint(cell.y * ${Dl} + cell.x);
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
`, cA = `#version 300 es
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
`, fA = ({
  preset: a = "plasma",
  color: n,
  theme: l = "dark",
  size: s = 0.7,
  strands: o,
  crackle: f,
  flares: d,
  glow: h,
  sparks: m,
  particleCount: g,
  fill: y,
  motion: p,
  particleShape: b,
  depth: S,
  sway: M,
  twinkle: T,
  haze: w,
  speed: R = 1,
  dustSpeed: C,
  interactive: O = !0,
  hoverStrength: _ = 0.7,
  intro: B = !0,
  paused: Y = !1,
  className: Q = "",
  style: X
}) => {
  const he = be.useRef(null), Se = be.useRef(null), K = be.useRef(null), G = Lv[a] || Lv.plasma, H = (F, V) => F ?? G[V], U = H(n, "color"), te = be.useMemo(() => {
    const F = l === "light";
    return { light: F, palette: aA(eA(U, [0.95, 0.36, 0.82]), F) };
  }, [U, l]);
  return be.useEffect(() => {
    var F;
    Se.current = {
      ...te,
      size: s,
      strands: H(o, "strands"),
      crackle: H(f, "crackle"),
      flares: H(d, "flares"),
      glow: H(h, "glow"),
      sparks: H(m, "sparks"),
      particleCount: H(g, "particleCount"),
      fill: H(y, "fill"),
      motion: H(p, "motion"),
      particleShape: H(b, "particleShape"),
      depth: H(S, "depth"),
      sway: H(M, "sway"),
      twinkle: H(T, "twinkle"),
      haze: H(w, "haze"),
      dustSpeed: H(C, "dustSpeed"),
      speed: R,
      interactive: O,
      hoverStrength: _,
      intro: B,
      paused: Y
    }, (F = K.current) == null || F.call(K);
  }), be.useEffect(() => {
    var Ue, St;
    const F = he.current;
    if (!F) return;
    const V = new Z5({ alpha: !0, premultipliedAlpha: !0, antialias: !1, depth: !1 }), q = V.gl;
    if (!V.isWebgl2) {
      (Ue = q.getExtension("WEBGL_lose_context")) == null || Ue.loseContext();
      return;
    }
    const ie = q.canvas;
    ie.style.display = "block", ie.style.width = "100%", ie.style.height = "100%", ie.setAttribute("aria-hidden", "true"), F.appendChild(ie);
    const oe = !!q.getExtension("EXT_color_buffer_float"), Pe = oe || !!q.getExtension("EXT_color_buffer_half_float"), I = Pe ? 1 : 0.25, ze = new IT(q), z = new cc(q), ee = iA(), k = new kv(q, {
      width: 1,
      height: 1,
      depth: !1,
      type: Pe ? q.HALF_FLOAT : q.UNSIGNED_BYTE,
      format: q.RGBA,
      internalFormat: Pe ? q.RGBA16F : q.RGBA,
      minFilter: q.NEAREST,
      magFilter: q.NEAREST
    }), Me = new Array(ch * 4).fill(0), ve = {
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
      uEncode: { value: I },
      uRim: { value: [1, 1, 1] },
      uRimHot: { value: [1, 1, 1] },
      uRimMid: { value: [1, 1, 1] },
      uRimDeep: { value: [1, 1, 1] },
      uSpark: { value: [1, 1, 1] },
      uSparkGlow: { value: [1, 1, 1] },
      uHazeColor: { value: [0, 0, 0] },
      uEdgeColor: { value: [0, 0, 0] },
      uHeat: { value: [0, 0, 0, 0] },
      uHarmonics: { value: ee.harmonics },
      uRates: { value: ee.rates },
      uPhases: { value: ee.phases },
      uFlareHarmonics: { value: ee.flareHarmonics },
      uFlareRates: { value: ee.flareRates },
      uFlarePhases: { value: ee.flarePhases },
      uArcs: { value: Me }
    }, Be = {
      uDustTime: { value: 0 },
      uTurn: { value: [0, 0] },
      uMotion: { value: 0 },
      uFill: ve.uFill,
      tHome: { value: z },
      tSeed: { value: z }
    }, ke = {
      ...Be,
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
      uEncode: { value: I },
      uTones: { value: new Array(15).fill(1) },
      uRimTone: { value: [1, 1, 1] },
      uShape: { value: 0 }
    }, me = {
      ...Be,
      tOffset: { value: z },
      tVelocity: { value: z },
      uDt: { value: 0.016 },
      uReset: { value: 1 },
      uBrush: { value: [0, 0, 0, 0] },
      uBrushPower: { value: 0 },
      uKick: { value: [0, 0, 0, 0] }
    }, _e = {
      tScene: { value: k.texture },
      uLight: { value: 0 },
      uDecode: { value: 1 / I }
    }, We = (He) => (He.setBlendFunc(q.ONE, q.ONE), He), ce = new Vu(q, {
      geometry: ze,
      program: We(
        new Yu(q, {
          vertex: dh,
          fragment: rA,
          uniforms: ve,
          transparent: !0,
          depthTest: !1,
          depthWrite: !1
        })
      )
    }), _t = We(
      new Yu(q, {
        vertex: sA,
        fragment: oA,
        uniforms: ke,
        transparent: !0,
        depthTest: !1,
        depthWrite: !1
      })
    ), Mt = Pe ? new Vu(q, {
      geometry: ze,
      program: new Yu(q, {
        vertex: dh,
        fragment: uA,
        uniforms: me,
        depthTest: !1,
        depthWrite: !1
      })
    }) : null, xt = new Vu(q, {
      geometry: ze,
      program: new Yu(q, {
        vertex: dh,
        fragment: cA,
        uniforms: _e,
        depthTest: !1,
        depthWrite: !1
      })
    }), $e = (He) => {
      He && (q.deleteFramebuffer(He.buffer), He.textures.forEach((Ne) => q.deleteTexture(Ne.texture)));
    }, ot = (He) => new kv(q, {
      width: Dl,
      height: He,
      color: 2,
      depth: !1,
      type: oe ? q.FLOAT : q.HALF_FLOAT,
      format: q.RGBA,
      internalFormat: oe ? q.RGBA32F : q.RGBA16F,
      minFilter: q.NEAREST,
      magFilter: q.NEAREST
    }), ht = (He, Ne) => new cc(q, {
      image: He,
      width: Dl,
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
    const De = () => {
      fe && (fe.mesh.geometry.remove(), q.deleteTexture(fe.home.texture), q.deleteTexture(fe.seed.texture), $e(fe.read), $e(fe.write), fe = null);
    }, qe = () => {
      !Mt || !fe || !fe.read || !fe.write || (me.tOffset.value = z, me.tVelocity.value = z, me.uReset.value = 1, V.render({ scene: Mt, target: fe.read, clear: !1 }), V.render({ scene: Mt, target: fe.write, clear: !1 }), me.uReset.value = 0);
    }, Le = (He) => {
      const Ne = In(Math.round(He / 100) * 100, 0, KT);
      if (fe && fe.requested === Ne) return;
      if (De(), !Ne) {
        fe = null;
        return;
      }
      const Ye = lA(Ne), Ie = new Float32Array(Ye.count);
      for (let Tn = 0; Tn < Ye.count; Tn++) Ie[Tn] = Tn;
      const at = new fb(q, { aIndex: { size: 1, data: Ie } });
      fe = {
        requested: Ne,
        rows: Ye.rows,
        home: ht(Ye.home, Ye.rows),
        seed: ht(Ye.seed, Ye.rows),
        mesh: new Vu(q, { mode: q.POINTS, geometry: at, program: _t }),
        read: Mt ? ot(Ye.rows) : null,
        write: Mt ? ot(Ye.rows) : null
      }, Be.tHome.value = fe.home, Be.tSeed.value = fe.seed, qe(), ge = 0;
    }, ut = ((St = window.matchMedia) == null ? void 0 : St.call(window, "(prefers-reduced-motion: reduce)").matches) ?? !1, je = n0(913);
    let gt = 1, wt = 1, yt = 0, Nt = performance.now(), Yt = 0, dn = 0, Zt = 0, Vt = 0, un = !0, hn = !0, Jt = 0, ge = 0, Xe = 0, Je = null, Tt = 0.3;
    const Lt = [], ct = { x: 0, y: 0, inside: !1, fresh: !0 }, et = { angle: 0, velocity: 0, power: 0, near: 0 }, ue = { x: 0, y: 0, vx: 0, vy: 0 }, we = { x: 0, y: 0, vx: 0, vy: 0 };
    let nt = !1;
    const Et = () => {
      gt = Math.max(1, F.clientWidth), wt = Math.max(1, F.clientHeight), V.dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt($T / (gt * wt))), V.setSize(gt, wt), k.setSize(q.canvas.width, q.canvas.height);
    }, At = () => {
      nt = !0, Bt();
    }, Ut = (He, Ne) => {
      Lt.length >= ch || Lt.push({
        start: He,
        span: (0.05 + je() * 0.07) * (je() < 0.5 ? -1 : 1),
        curl: 0.02 + je() * 0.04,
        life: 0,
        duration: 0.2 + je() * 0.2,
        drift: (je() - 0.5) * 0.3,
        strength: Ne
      });
    }, Ge = (He) => {
      if (yt = 0, nt && (nt = !1, Et()), !hn) return;
      const Ne = Se.current, Ye = Math.min(0.05, Math.max(1 / 240, (He - Nt) / 1e3));
      if (Nt = He, !Ne) return;
      const Ie = !Ne.paused && !ut;
      Vt = Ne.intro && !ut ? Math.min(1, Vt + Ye / WT) : 1;
      const at = Uv(Ji(0, 0.42, Vt)), Tn = Uv(Ji(0, 0.32, Vt)), En = Math.sin(Math.PI * Ji(0.22, 0.78, Vt)) * 0.35, pt = Math.max(8, In(Ne.size, 0.1, 1.5) * Math.min(gt, wt) / 2), Un = Ne.interactive && !ut ? In(Ne.hoverStrength, 0, 1) : 0, jn = ct.x - gt / 2, yn = wt / 2 - ct.y, E = Math.hypot(jn, yn), A = ct.inside ? Un : 0;
      et.power < 0.02 && (et.angle = Math.atan2(yn, jn), et.velocity = 0);
      const L = Fv(Math.atan2(yn, jn) - et.angle);
      et.velocity += (120 * L - 19 * et.velocity) * Ye, et.angle = Fv(et.angle + et.velocity * Ye), et.power += (A - et.power) * (1 - Math.exp(-Ye / (A > et.power ? 0.3 : 0.55)));
      const Z = Math.exp(-Math.pow((E - pt) / (pt * 0.45), 2));
      et.near += (Z - et.near) * (1 - Math.exp(-Ye / 0.15)), Jt *= Math.exp(-Ye / 0.7);
      const D = jn / pt, J = yn / pt;
      Math.hypot(D - ue.x, J - ue.y) > 0.6 && (ct.fresh = !0), ct.fresh && (ue.x = D, ue.y = J, ue.vx = 0, ue.vy = 0, ct.fresh = !1);
      const le = 1 - Math.exp(-Ye / 0.05);
      ue.vx += ((D - ue.x) / Ye - ue.vx) * le, ue.vy += ((J - ue.y) / Ye - ue.vy) * le, ue.x = D, ue.y = J;
      const ye = Math.hypot(ue.vx, ue.vy), Ae = ye > 4 ? 4 / ye : 1, Ce = Math.exp(-Math.max(0, Math.hypot(D, J) - 1) * 6), Oe = ct.inside ? Un * Ce * at : 0;
      if (Xe = Xe * Math.exp(-Ye / 1.2) + Oe * Math.min(ye, 4) * Ye, Ie) {
        const rn = 1 + Jt * 0.6 + et.power * et.near * 0.3, qt = Ye * Math.max(0, Ne.speed) * 2 * rn;
        Yt += qt, dn += Ye * Math.max(0, Ne.dustSpeed) * (1 + Jt * 0.4), Zt += Ye * Math.max(0, Ne.dustSpeed);
        const Zn = In(Ne.crackle + Jt * 0.5, 0, 1.5);
        if (Ne.sparks > 0.01 && Vt > 0.55 && (Tt -= qt * Ne.sparks * 2 * (0.6 + Zn * 0.6), Tt <= 0)) {
          const na = et.power * et.near, Rt = je() < na * 0.7 ? et.angle + (je() - 0.5) * 0.8 : je() < 0.7 ? Math.PI / 2 + (je() - 0.5) * 1.5 : je() * Math.PI * 2;
          Ut(Rt, 0.8 + na * 0.6 + Jt * 0.4), Tt = 0.15 + je() * 0.6;
        }
        for (let na = Lt.length - 1; na >= 0; na--) {
          const Rt = Lt[na];
          Rt.life += qt, Rt.start += Rt.drift * qt, Rt.life >= Rt.duration && Lt.splice(na, 1);
        }
      } else
        Lt.length = 0;
      for (let rn = 0; rn < ch; rn++) {
        const qt = Lt[rn];
        Me[rn * 4] = qt ? qt.start : 0, Me[rn * 4 + 1] = qt ? qt.span : 0, Me[rn * 4 + 2] = qt ? qt.curl : 0, Me[rn * 4 + 3] = qt ? Math.sin(Math.PI * qt.life / qt.duration) * qt.strength : 0;
      }
      Le(Ne.particleCount);
      const Te = Ne.palette;
      ve.uCenter.value = [gt / 2, wt / 2], ve.uRadius.value = pt, ve.uDpr.value = V.dpr, ve.uLine.value = Math.max(0.6, pt * 35e-4), ve.uTime.value = Yt, ve.uFrame.value = Math.floor(Yt * 24) % 1e5, ve.uBins.value = In(Math.round(Math.PI * 2 * pt / 2.6), 240, 900), ve.uStrands.value = Math.round(In(Ne.strands, 1, gb)), ve.uCrackle.value = In(Ne.crackle, 0, 1) + Jt * 0.5 + En, ve.uFlares.value = In(Ne.flares, 0, 1), ve.uGlow.value = In(Ne.glow, 0, 2) * (1 + Jt * 0.5 + En) * (Ne.light ? 0.35 : 1), ve.uHaze.value = In(Ne.haze, 0, 2) * (Ne.light ? 0.6 : 1), ve.uFill.value = In(Ne.fill, 0, 1), ve.uPresence.value = at, ve.uUnfold.value = Tn, ve.uBloom.value = at * at, ve.uInside.value = Ji(0.2, 0.95, Vt), ve.uRim.value = Te.rim, ve.uRimHot.value = Te.rimHot, ve.uRimMid.value = Te.rimMid, ve.uRimDeep.value = Te.rimDeep, ve.uSpark.value = Te.spark, ve.uSparkGlow.value = Te.sparkGlow, ve.uHazeColor.value = Te.haze, ve.uEdgeColor.value = Te.edge, ve.uHeat.value = [et.angle, et.near, et.power * at, 0], Be.uDustTime.value = dn;
      const Fe = ct.inside ? Un * at : 0, Ve = In(D, -1.6, 1.6) * Fe, tt = In(J, -1.6, 1.6) * Fe;
      we.vx += (40 * (Ve - we.x) - 11 * we.vx) * Ye, we.vy += (40 * (tt - we.y) - 11 * we.vy) * Ye, we.x += we.vx * Ye, we.y += we.vy * Ye;
      const Ht = In(Ne.sway, 0, 1);
      Be.uTurn.value = [
        Ht * 0.42 * Math.sin(Zt * 0.23) + we.x * 0.3,
        Ht * 0.12 * Math.sin(Zt * 0.17 + 1.3) - we.y * 0.16
      ], Be.uMotion.value = ZT[Ne.motion] ?? 0, ke.uViewport.value = [gt, wt], ke.uDepth.value = In(Ne.depth, 0, 1), ke.uTwinkle.value = In(Ne.twinkle, 0, 1), ke.uPointScale.value = Math.max(1, pt / 491), ke.uReveal.value = Ji(0.18, 1, Vt), ke.uTones.value = Te.tones.flat(), ke.uRimTone.value = Te.rim, ke.uShape.value = QT[Ne.particleShape] ?? 0;
      const Re = fe;
      Re && Mt && (Xe > 2e-3 || Je) && (ge = JT);
      let bn = !1;
      if (Re && Re.read && Re.write && Mt && ge > 0) {
        me.uDt.value = Math.min(Ye, 1 / 30), me.uBrush.value = [ue.x, ue.y, ue.vx * Ae, ue.vy * Ae], me.uBrushPower.value = Oe, me.uKick.value = Je ? [Je.x, Je.y, Je.strength, 0] : [0, 0, 0, 0], me.tOffset.value = Re.read.textures[0], me.tVelocity.value = Re.read.textures[1], V.render({ scene: Mt, target: Re.write, clear: !1 });
        const rn = Re.read;
        Re.read = Re.write, Re.write = rn, ge -= Ye, bn = ge > 0, bn || (ge = 0, qe());
      }
      Je = null, ke.uStirred.value = bn ? 1 : 0, ke.tOffset.value = Re && Re.read ? Re.read.textures[0] : z, q.clearColor(0, 0, 0, 0), V.render({ scene: ce, target: k, clear: !0 }), fe && V.render({ scene: fe.mesh, target: k, clear: !1 }), _e.uLight.value = Ne.light ? 1 : 0, V.render({ scene: xt, clear: !1 });
      const mn = Math.abs(A - et.power) > 2e-3 || Jt > 2e-3 || ge > 0 || Math.abs(et.velocity) > 0.01 || Math.hypot(we.vx, we.vy, we.x - Ve, we.y - tt) > 1e-3;
      un && (Ie || Vt < 1 || mn) && (yt = requestAnimationFrame(Ge));
    }, Bt = () => {
      yt || !un || !hn || (Nt = performance.now(), yt = requestAnimationFrame(Ge));
    }, Pt = (He) => {
      const Ne = F.getBoundingClientRect(), Ye = He.clientX - Ne.left, Ie = He.clientY - Ne.top;
      return { x: Ye, y: Ie, inside: Ye >= 0 && Ie >= 0 && Ye <= Ne.width && Ie <= Ne.height };
    }, $t = (He) => {
      const Ne = Pt(He);
      Ne.inside && !ct.inside && (ct.fresh = !0), ct.x = Ne.x, ct.y = Ne.y, ct.inside = Ne.inside, Ne.inside && Bt();
    }, Ot = (He) => {
      const Ne = Se.current, Ye = Pt(He);
      if (!Ne || !Ne.interactive || ut || !Ye.inside) return;
      ct.inside || (ct.fresh = !0), ct.x = Ye.x, ct.y = Ye.y, ct.inside = !0;
      const Ie = Math.max(8, In(Ne.size, 0.1, 1.5) * Math.min(gt, wt) / 2), at = (Ye.x - gt / 2) / Ie, Tn = (wt / 2 - Ye.y) / Ie;
      if (Math.hypot(at, Tn) > 1.3) return;
      const pt = In(Ne.hoverStrength, 0, 1);
      Je = { x: at, y: Tn, strength: pt * 1.2 }, Jt = Math.max(Jt, pt);
      const Un = Math.atan2(Tn, at);
      Ut(Un + (je() - 0.5) * 0.5, 1.3), Ut(Un + Math.PI + (je() - 0.5) * 1.2, 1.1), Bt();
    }, en = () => {
      ct.inside = !1, Bt();
    }, pe = (He) => {
      He.relatedTarget || en();
    }, de = (He) => {
      He.pointerType === "touch" && en();
    }, rt = () => {
      document.hidden || Bt();
    };
    window.addEventListener("pointermove", $t, { passive: !0 }), window.addEventListener("pointerdown", Ot, { passive: !0 }), window.addEventListener("pointerout", pe, { passive: !0 }), window.addEventListener("pointerup", de, { passive: !0 }), window.addEventListener("blur", en), document.addEventListener("visibilitychange", rt);
    const dt = new ResizeObserver(At);
    dt.observe(F);
    const Ft = new IntersectionObserver(([He]) => {
      un = He.isIntersecting, Bt();
    });
    return Ft.observe(F), K.current = Bt, At(), () => {
      var He;
      hn = !1, un = !1, cancelAnimationFrame(yt), dt.disconnect(), Ft.disconnect(), window.removeEventListener("pointermove", $t), window.removeEventListener("pointerdown", Ot), window.removeEventListener("pointerout", pe), window.removeEventListener("pointerup", de), window.removeEventListener("blur", en), document.removeEventListener("visibilitychange", rt), K.current = null, De(), $e(k), (He = q.getExtension("WEBGL_lose_context")) == null || He.loseContext(), ie.parentNode && ie.parentNode.removeChild(ie);
    };
  }, []), /* @__PURE__ */ re.jsx("div", { ref: he, className: `crystalized-ball ${Q}`.trim(), style: X });
}, dA = /^(currentcolor|inherit)$/i, Bi = 12, no = 8, hA = 36, mA = 3, qv = Math.PI * 2, Gv = -Math.PI / 4, jv = 7.5, Xv = [0, 0.12, 0.42, 0.78, 1, 0.78, 0.42, 0.12, 0], gA = { gather: 0, rain: 0.55, spiral: 0.45, scan: 0.35 }, lr = (a, n, l) => Math.min(Math.max(a, n), l), pA = (a) => 1 - Math.pow(1 - a, 3), vA = (a) => Math.pow(a, 1.7), yA = (a) => a < 0.5 ? 4 * a * a * a : 1 - Math.pow(-2 * a + 2, 3) / 2, Yv = (a) => 0.35 + 0.65 * a / (no - 1), bA = (a) => (a % Math.PI + Math.PI * 1.5) % Math.PI - Math.PI / 2, xA = (a, n, l, s) => {
  if (typeof a == "number") return a;
  const o = document.createElement("span");
  o.textContent = "M", o.style.position = "absolute", o.style.visibility = "hidden", o.style.pointerEvents = "none", o.style.fontSize = a, o.style.fontWeight = String(l), o.style.fontFamily = s, n.appendChild(o);
  const f = parseFloat(window.getComputedStyle(o).fontSize) || 96;
  return o.remove(), f;
}, Vv = async (a) => {
  if ("fonts" in document) {
    try {
      await document.fonts.load(a);
    } catch {
    }
    await document.fonts.ready;
  }
}, wA = ({
  text: a = "React Bits",
  particleSize: n = 2,
  density: l = 4,
  color: s = "currentColor",
  highlightColor: o = "#ff5a36",
  highlightMode: f = "motion",
  shape: d = "circle",
  intro: h = "gather",
  scatter: m = 180,
  gatherDuration: g = 1600,
  stagger: y = 420,
  clickBurst: p = !0,
  burstStrength: b = 1,
  pointerRepel: S = 40,
  repelRadius: M = 120,
  idleDrift: T = 0.7,
  trigger: w = "mount",
  fontSize: R = "clamp(3rem, 12vw, 8rem)",
  fontWeight: C = 800,
  fontFamily: O = "inherit",
  glow: _ = !0,
  className: B = "",
  style: Y
}) => {
  const Q = be.useRef(null), X = be.useRef(null), he = be.useRef(null), Se = be.useRef(() => {
  });
  return be.useEffect(() => {
    he.current = {
      text: a,
      particleSize: n,
      density: l,
      color: s,
      highlightColor: o,
      highlightMode: f,
      shape: d,
      intro: h,
      scatter: m,
      gatherDuration: g,
      stagger: y,
      clickBurst: p,
      burstStrength: b,
      pointerRepel: S,
      repelRadius: M,
      idleDrift: T,
      trigger: w,
      fontSize: R,
      fontWeight: C,
      fontFamily: O,
      glow: _
    }, Se.current();
  }), be.useEffect(() => {
    var Pt, $t, Ot, en;
    const K = Q.current, G = X.current, H = G == null ? void 0 : G.getContext("2d"), U = document.createElement("canvas"), te = U.getContext("2d"), F = document.createElement("canvas");
    F.width = 1, F.height = 1;
    const V = F.getContext("2d", { willReadFrequently: !0 });
    if (!K || !G || !H || !te || !V) return;
    const q = (Pt = window.matchMedia) == null ? void 0 : Pt.call(window, "(prefers-reduced-motion: reduce)");
    let ie = !!(q != null && q.matches), oe = [], Pe = 0, I = 0, ze = 0, z = !0, ee = "", k = "", Me = "", ve = !1, Be = 0, ke = "gather", me = !1, _e = 0, We = 0, ce = 1, _t = 0, Mt = !0, xt = !0, $e = "", ot = [], ht = "#000000", fe = { r: 0, g: 0, b: 0 };
    const De = { left: 0, right: 0, top: 0, bottom: 0 }, qe = { x: 0, y: 0, aspect: 1 }, Le = { from: 0, to: 0, top: 0, bottom: 0, duration: 1 }, ut = Array.from({ length: Bi * no }, () => []), je = { active: !1, x: 0, y: 0, smoothX: 0, smoothY: 0 }, gt = (pe) => !pe.fontFamily || pe.fontFamily === "inherit" ? window.getComputedStyle(K).fontFamily || "sans-serif" : pe.fontFamily, wt = (pe) => [pe.text, pe.fontSize, pe.fontWeight, gt(pe), pe.density].join("|"), yt = () => {
      const pe = K.getBoundingClientRect();
      return `${Math.floor(pe.width)}x${Math.floor(pe.height)}@${Math.min(window.devicePixelRatio || 1, 2)}`;
    }, Nt = (pe) => {
      V.clearRect(0, 0, 1, 1), V.fillStyle = "#000000", V.fillStyle = pe, V.fillRect(0, 0, 1, 1);
      const [de, rt, dt] = V.getImageData(0, 0, 1, 1).data;
      return { r: de, g: rt, b: dt };
    }, Yt = (pe) => {
      const de = window.getComputedStyle(K).color || "#000000", rt = (He) => !He || dA.test(String(He).trim()) ? de : He, dt = rt(pe.color), Ft = rt(pe.highlightColor), Ue = `${dt}|${Ft}`;
      if (Ue === $e) return;
      $e = Ue;
      const St = Nt(dt);
      fe = Nt(Ft), ht = `rgb(${fe.r}, ${fe.g}, ${fe.b})`, ot = Array.from({ length: Bi }, (He, Ne) => {
        const Ye = Ne / (Bi - 1), Ie = Math.round(St.r + (fe.r - St.r) * Ye), at = Math.round(St.g + (fe.g - St.g) * Ye), Tn = Math.round(St.b + (fe.b - St.b) * Ye);
        return `rgb(${Ie}, ${at}, ${Tn})`;
      });
    }, dn = (pe, de) => ie ? 1 : ke === "scan" ? pe.gatherDuration * 0.4 : ke === "rain" ? pe.gatherDuration * (0.45 + de.depth * 0.3) : pe.gatherDuration, Zt = (pe) => {
      const de = he.current;
      if (!oe.length || !de) return;
      ke = de.intro;
      const rt = ie ? 0 : de.scatter, dt = Math.max(1, De.bottom - De.top);
      qe.x = (De.left + De.right) / 2, qe.y = (De.top + De.bottom) / 2, qe.aspect = lr(_e / Math.max(1, We), 1, 2.5), Le.from = De.left - 24, Le.to = De.right + 24, Le.top = De.top - dt * 0.3, Le.bottom = De.bottom + dt * 0.3, Le.duration = Math.max(200, de.gatherDuration * 0.8);
      let Ft = 1;
      if (ke === "spiral")
        for (const Ue of oe) {
          const St = Ue.targetX - qe.x, He = (Ue.targetY - qe.y) * qe.aspect;
          Ue.radius = Math.hypot(St, He), Ue.heading = Math.atan2(He, St), Ft = Math.max(Ft, Ue.radius);
        }
      for (const Ue of oe) {
        let St = Ue.seed * de.stagger, He, Ne;
        if (ke === "rain")
          He = Ue.targetX + (Ue.depth - 0.9) * 16, Ne = -12 - Ue.depth * 30 - Ue.seed * We * 0.22, St = Ue.seed * de.stagger * 1.3;
        else if (ke === "spiral") {
          Ue.startRadius = Ue.radius * (1.04 + Ue.depth * 0.22) + rt * 0.3 * Ue.seed, Ue.swirl = (1.5 + 2.6 * (1 - Ue.radius / Ft)) * (0.85 + Ue.seed * 0.3);
          const Ye = Ue.heading + Ue.swirl;
          He = qe.x + Math.cos(Ye) * Ue.startRadius, Ne = qe.y + Math.sin(Ye) * Ue.startRadius / qe.aspect, St = Ue.seed * de.stagger;
        } else if (ke === "scan") {
          const Ye = (Ue.targetX - Le.from) / Math.max(1, Le.to - Le.from);
          He = Ue.targetX + 3 + Ue.seed * 8, Ne = Le.top + (Ue.seed * 7.31 + Ue.depth * 3.7) % 1 * (Le.bottom - Le.top), St = Ye * Le.duration + Ue.seed * de.stagger * 0.15;
        } else {
          const Ye = Ue.seed * qv, Ie = rt * (0.35 + Ue.depth * 0.75);
          He = Ue.targetX + Math.cos(Ye) * Ie + (Ue.seed - 0.5) * rt * 0.45, Ne = Ue.targetY + Math.sin(Ye) * Ie + (Ue.depth - 0.9) * rt * 0.45;
        }
        Ue.startX = He, Ue.startY = Ne, Ue.delay = ie ? 0 : St, pe && (Ue.x = He, Ue.y = Ne);
      }
      Be = performance.now(), ve = !0, Xe();
    }, Vt = (pe, de) => {
      const rt = he.current;
      if (!rt || !oe.length) return;
      const dt = Math.max(0, Number(rt.burstStrength) || 0);
      if (!dt) return;
      const Ft = 90 + 70 * Math.sqrt(dt) + rt.repelRadius * 0.25;
      for (const Ue of oe) {
        const St = Ue.x - pe, He = Ue.y - de, Ne = Math.hypot(St, He);
        if (Ne > Ft) continue;
        const Ye = 1 - Ne / Ft, Ie = 950 * dt * (0.2 + 0.8 * Ye * Ye) * (0.65 + Ue.depth * 0.45), at = Math.atan2(He, St) + (Ue.seed - 0.5) * 0.9;
        Ue.vx += Math.cos(at) * Ie, Ue.vy += Math.sin(at) * Ie;
      }
      me = !0, Xe();
    }, un = (pe, de, rt, dt) => {
      if (pe.beginPath(), dt === "line") {
        for (const Ue of de) {
          const St = Math.cos(Ue.angle) * Ue.length * 0.5, He = Math.sin(Ue.angle) * Ue.length * 0.5;
          pe.moveTo(Ue.x - St, Ue.y - He), pe.lineTo(Ue.x + St, Ue.y + He);
        }
        pe.stroke();
        return;
      }
      const Ft = dt === "square";
      for (const Ue of de) {
        const St = Ft ? rt : Math.max(0.6, rt * (0.75 + Ue.weight * 0.45));
        Ft || St <= 2.1 ? pe.rect(Ue.x - St / 2, Ue.y - St / 2, St, St) : (pe.moveTo(Ue.x + St / 2, Ue.y), pe.arc(Ue.x, Ue.y, St / 2, 0, qv));
      }
      pe.fill();
    }, hn = (pe, de) => {
      const rt = (pe - Be) / Le.duration;
      if (ke !== "scan" || rt < 0 || rt > 1.3 || ie) return !1;
      const dt = Le.from + (Le.to - Le.from) * lr(rt, 0, 1), Ft = lr(rt / 0.08, 0, 1) * lr((1.3 - rt) / 0.3, 0, 1), Ue = H.createLinearGradient(0, Le.top, 0, Le.bottom);
      return Xv.forEach((St, He) => {
        Ue.addColorStop(He / (Xv.length - 1), `rgba(${fe.r}, ${fe.g}, ${fe.b}, ${St})`);
      }), H.globalAlpha = Ft * 0.85, H.fillStyle = Ue, de.glow && (H.shadowColor = ht, H.shadowBlur = 8 * ce), H.fillRect(dt - 0.75, Le.top, 1.5, Le.bottom - Le.top), H.shadowBlur = 0, H.shadowColor = "transparent", H.globalAlpha = 1, !0;
    }, Jt = (pe) => {
      const de = he.current;
      if (!de) return !1;
      const rt = _t ? Math.min(0.05, Math.max(0, (pe - _t) / 1e3)) : 1 / 60;
      _t = pe, Yt(de);
      const dt = Math.max(rt * 60, 1e-3), Ft = ie ? 1 : 1 - Math.pow(0.78, dt), Ue = 1 - Math.pow(0.82, dt), St = 1 - Math.pow(0.72, dt);
      je.smoothX += (je.x - je.smoothX) * Ue, je.smoothY += (je.y - je.smoothY) * Ue;
      const He = je.active && !ie && de.pointerRepel > 0 && de.repelRadius > 0, Ne = !ie && de.idleDrift > 0, Ye = de.highlightMode !== "gradient", Ie = de.shape === "line", at = ve ? gA[ke] ?? 0 : 0, Tn = pe * 1e-3, En = Math.max(0.1, Number(de.particleSize) || 0), pt = Math.max(2, En * 0.8 + Math.max(2, Math.floor(Number(de.density) || 0)) * 0.7);
      let Un = !0, jn = !1, yn = !1;
      for (const L of ut) L.length = 0;
      for (const L of oe) {
        let Z = L.targetX, D = L.targetY, J = 1, le = !1;
        if (ve) {
          const Fe = (pe - Be - L.delay) / Math.max(1, dn(de, L));
          if (J = lr(Fe, 0, 1), ke === "scan" && Fe < 0 && (le = !0), ke === "spiral") {
            const Ve = yA(J), tt = L.startRadius + (L.radius - L.startRadius) * Ve, Ht = L.heading + L.swirl * (1 - Ve);
            Z = qe.x + Math.cos(Ht) * tt, D = qe.y + Math.sin(Ht) * tt / qe.aspect;
          } else {
            const Ve = ke === "rain" ? vA(J) : pA(J);
            Z = L.startX + (L.targetX - L.startX) * Ve, D = L.startY + (L.targetY - L.startY) * Ve;
          }
          J < 1 && (Un = !1);
        } else Ne && (Z += Math.sin(Tn * 0.9 + L.seed * 10) * de.idleDrift * L.depth, D += Math.cos(Tn * 0.75 + L.depth * 10) * de.idleDrift * L.depth);
        if (me && (L.vx += (-18 * L.ox - jv * L.vx) * rt, L.vy += (-18 * L.oy - jv * L.vy) * rt, L.ox += L.vx * rt, L.oy += L.vy * rt, Math.abs(L.ox) + Math.abs(L.oy) > 0.05 || Math.abs(L.vx) + Math.abs(L.vy) > 1 ? yn = !0 : (L.ox = 0, L.oy = 0, L.vx = 0, L.vy = 0), Z += L.ox, D += L.oy), He) {
          const Fe = Z - je.smoothX, Ve = D - je.smoothY, tt = Math.hypot(Fe, Ve);
          if (tt > 0 && tt < de.repelRadius) {
            const Ht = Math.pow(1 - tt / de.repelRadius, 2) * de.pointerRepel;
            Z += Fe / tt * Ht, D += Ve / tt * Ht;
          }
        }
        const ye = (Z - L.x) * Ft, Ae = (D - L.y) * Ft;
        if (L.x += ye, L.y += Ae, Math.abs(ye) + Math.abs(Ae) > 0.02 && (jn = !0), Ie) {
          const Fe = Math.hypot(ye, Ae) / dt, Ve = Fe > 0.3 ? Math.atan2(Ae, ye) : Gv, tt = bA(Ve - L.angle);
          L.angle += tt * St, Math.abs(tt) > 0.01 && (jn = !0), L.length = pt + Math.min(pt * 4, Fe * 1.6);
        }
        if (le) continue;
        const Ce = Ye ? lr(
          (Math.hypot(L.x - L.targetX, L.y - L.targetY) - mA) / hA,
          0,
          1
        ) : L.tone, Oe = Math.round(Ce * (Bi - 1)), Te = Math.round((at + (1 - at) * J) * (no - 1));
        ut[Te * Bi + Oe].push(L);
      }
      ve && Un && (ve = !1), me && !yn && (me = !1), H.setTransform(1, 0, 0, 1, 0, 0), H.globalAlpha = 1, H.clearRect(0, 0, G.width, G.height), H.setTransform(ce, 0, 0, ce, 0, 0);
      const E = Math.max(1, En * 0.65);
      if (Ie && (H.lineWidth = E, H.lineCap = "round"), de.glow) {
        te.setTransform(1, 0, 0, 1, 0, 0), te.clearRect(0, 0, U.width, U.height), te.setTransform(ce, 0, 0, ce, 0, 0), te.fillStyle = ht, te.strokeStyle = ht, te.lineWidth = E, te.lineCap = "round";
        let L = !1;
        for (let Z = 0; Z < no; Z++)
          for (let D = 1; D < Bi; D++) {
            const J = ut[Z * Bi + D];
            J.length && (te.globalAlpha = D / (Bi - 1) * Yv(Z), un(te, J, En, de.shape), L = !0);
          }
        te.globalAlpha = 1, L && (H.shadowColor = ht, H.shadowBlur = (3 + En * 1.5) * ce, H.drawImage(U, 0, 0, _e, We), H.shadowBlur = 0, H.shadowColor = "transparent");
      }
      for (let L = 0; L < no; L++) {
        H.globalAlpha = Yv(L);
        for (let Z = 0; Z < Bi; Z++) {
          const D = ut[L * Bi + Z];
          D.length && (Ie ? H.strokeStyle = ot[Z] : H.fillStyle = ot[Z], un(H, D, En, de.shape));
        }
      }
      H.globalAlpha = 1;
      const A = hn(pe, de);
      return ve || jn || He || Ne || me || A;
    }, ge = (pe) => {
      if (Pe = 0, !xt) return;
      const de = he.current;
      if (de) {
        const dt = wt(de);
        dt !== ee && (Tt(de.text !== k), ee = dt, k = de.text);
      }
      Jt(pe) && Mt && xt && (Pe = requestAnimationFrame(ge));
    };
    function Xe() {
      Pe || !Mt || !xt || (_t = 0, Pe = requestAnimationFrame(ge));
    }
    Se.current = Xe;
    const Je = async () => {
      const pe = he.current;
      if (!pe) return;
      const de = ++ze, rt = K.getBoundingClientRect(), dt = Math.floor(rt.width), Ft = Math.floor(rt.height);
      if (Me = yt(), ee = wt(pe), k = pe.text, dt <= 0 || Ft <= 0) return;
      const Ue = Math.min(window.devicePixelRatio || 1, 2), St = gt(pe);
      let He = xA(pe.fontSize, K, pe.fontWeight, St), Ne = `${pe.fontWeight} ${He}px ${St}`;
      if (await Vv(Ne), de !== ze || !xt) return;
      const Ye = document.createElement("canvas"), Ie = Ye.getContext("2d", { willReadFrequently: !0 });
      if (!Ie) return;
      const at = String(pe.text || " "), Tn = dt * 0.92;
      Ie.font = Ne;
      let En = Ie.measureText(at);
      const pt = Math.max(1, En.width);
      if (pt > Tn) {
        if (He = Math.max(18, He * (Tn / pt)), Ne = `${pe.fontWeight} ${He}px ${St}`, await Vv(Ne), de !== ze || !xt) return;
        Ie.font = Ne, En = Ie.measureText(at);
      }
      const Un = Math.ceil(En.actualBoundingBoxLeft || 0), jn = Math.ceil(En.actualBoundingBoxRight || En.width), yn = Math.ceil(En.actualBoundingBoxAscent || He * 0.78), E = Math.ceil(En.actualBoundingBoxDescent || He * 0.22), A = Math.max(12, Math.ceil(He * 0.08)), L = Math.max(1, Un + jn), Z = Math.max(1, yn + E);
      Ye.width = L + A * 2, Ye.height = Z + A * 2, Ie.clearRect(0, 0, Ye.width, Ye.height), Ie.font = Ne, Ie.textAlign = "left", Ie.textBaseline = "alphabetic", Ie.fillStyle = "#ffffff", Ie.fillText(at, A - Un, A + yn);
      const D = Ie.getImageData(0, 0, Ye.width, Ye.height), J = [], le = Math.max(2, Math.floor(pe.density));
      for (let Te = 0; Te < Ye.height; Te += le)
        for (let Fe = 0; Fe < Ye.width; Fe += le) {
          const Ve = D.data[(Te * Ye.width + Fe) * 4 + 3];
          Ve > 40 && J.push({
            x: dt / 2 - Ye.width / 2 + Fe,
            y: Ft / 2 - Ye.height / 2 + Te,
            alpha: Ve / 255
          });
        }
      const ye = Math.max(900, Math.min(5200, Math.floor(dt * Ft / 90))), Ae = Math.max(1, Math.ceil(J.length / ye)), Ce = J.filter((Te, Fe) => Fe % Ae === 0), Oe = z && !ie;
      z = !1, _e = dt, We = Ft, ce = Ue, G.width = Math.max(1, Math.floor(_e * ce)), G.height = Math.max(1, Math.floor(We * ce)), U.width = G.width, U.height = G.height, De.left = 1 / 0, De.right = -1 / 0, De.top = 1 / 0, De.bottom = -1 / 0;
      for (const Te of Ce)
        De.left = Math.min(De.left, Te.x), De.right = Math.max(De.right, Te.x), De.top = Math.min(De.top, Te.y), De.bottom = Math.max(De.bottom, Te.y);
      Ce.length || (De.left = De.right = _e / 2, De.top = De.bottom = We / 2), oe = Ce.map((Te, Fe) => {
        const Ve = (Fe * 9301 + 49297) % 233280 / 233280, tt = 0.45 + (Fe * 233 + 97) % 1e3 / 1e3 * 0.9;
        return {
          x: Te.x,
          y: Te.y,
          startX: Te.x,
          startY: Te.y,
          targetX: Te.x,
          targetY: Te.y,
          weight: Te.alpha,
          tone: lr(Te.x / Math.max(1, _e) + (Ve - 0.5) * 0.35, 0, 1),
          seed: Ve,
          depth: tt,
          delay: 0,
          ox: 0,
          oy: 0,
          vx: 0,
          vy: 0,
          angle: Gv,
          length: 0,
          radius: 0,
          heading: 0,
          startRadius: 0,
          swirl: 0
        };
      }), me = !1, je.active || (je.x = _e / 2, je.y = We / 2, je.smoothX = je.x, je.smoothY = je.y), Oe ? Zt(!0) : ve = !1, Jt(performance.now()), Xe();
    };
    function Tt(pe) {
      pe && (z = !0), I && cancelAnimationFrame(I), I = requestAnimationFrame(() => {
        I = 0, Je();
      });
    }
    const Lt = (pe) => {
      const de = G.getBoundingClientRect();
      je.x = pe.clientX - de.left, je.y = pe.clientY - de.top;
    }, ct = (pe) => {
      Lt(pe), je.active || (je.smoothX = je.x, je.smoothY = je.y), je.active = !0, Xe();
    }, et = () => {
      je.active = !1, Xe();
    }, ue = (pe) => {
      var de;
      ct(pe), ((de = he.current) == null ? void 0 : de.trigger) === "hover" && Zt(!1);
    }, we = (pe) => {
      const de = he.current;
      if (!de || de.trigger === "click" || !de.clickBurst || ie) return;
      const rt = G.getBoundingClientRect();
      Vt(pe.clientX - rt.left, pe.clientY - rt.top);
    }, nt = () => {
      var pe;
      ((pe = he.current) == null ? void 0 : pe.trigger) === "click" && Zt(!1);
    }, Et = (pe) => {
      ie = pe.matches, ie && (ve = !1, me = !1, oe.forEach((de) => {
        de.x = de.targetX, de.y = de.targetY, de.ox = 0, de.oy = 0, de.vx = 0, de.vy = 0;
      })), Xe();
    };
    ($t = q == null ? void 0 : q.addEventListener) == null || $t.call(q, "change", Et), G.addEventListener("pointerenter", ue), G.addEventListener("pointermove", ct), G.addEventListener("pointerleave", et), G.addEventListener("pointerdown", we), G.addEventListener("click", nt);
    const At = new ResizeObserver(() => {
      yt() !== Me && Tt(!1);
    });
    At.observe(K);
    const Ut = new IntersectionObserver(([pe]) => {
      Mt = pe.isIntersecting, Xe();
    });
    Ut.observe(K);
    const Ge = new MutationObserver(Xe);
    for (const pe of [document.documentElement, document.body])
      pe && Ge.observe(pe, { attributes: !0, attributeFilter: ["class", "style", "data-theme"] });
    const Bt = (Ot = window.matchMedia) == null ? void 0 : Ot.call(window, "(prefers-color-scheme: dark)");
    return (en = Bt == null ? void 0 : Bt.addEventListener) == null || en.call(Bt, "change", Xe), Je(), () => {
      var pe, de;
      xt = !1, ze += 1, Se.current = () => {
      }, At.disconnect(), Ut.disconnect(), Ge.disconnect(), (pe = Bt == null ? void 0 : Bt.removeEventListener) == null || pe.call(Bt, "change", Xe), (de = q == null ? void 0 : q.removeEventListener) == null || de.call(q, "change", Et), G.removeEventListener("pointerenter", ue), G.removeEventListener("pointermove", ct), G.removeEventListener("pointerleave", et), G.removeEventListener("pointerdown", we), G.removeEventListener("click", nt), Pe && cancelAnimationFrame(Pe), I && cancelAnimationFrame(I);
    };
  }, []), /* @__PURE__ */ re.jsxs("div", { ref: Q, className: `particle-text ${B}`.trim(), style: Y, children: [
    /* @__PURE__ */ re.jsx("canvas", { ref: X, className: "particle-text__canvas", "aria-hidden": "true" }),
    /* @__PURE__ */ re.jsx("span", { className: "particle-text__sr", children: a })
  ] });
};
function vb(a) {
  var n, l, s = "";
  if (typeof a == "string" || typeof a == "number") s += a;
  else if (typeof a == "object") if (Array.isArray(a)) {
    var o = a.length;
    for (n = 0; n < o; n++) a[n] && (l = vb(a[n])) && (s && (s += " "), s += l);
  } else for (l in a) a[l] && (s && (s += " "), s += l);
  return s;
}
function EA() {
  for (var a, n, l = 0, s = "", o = arguments.length; l < o; l++) (a = arguments[l]) && (n = vb(a)) && (s && (s += " "), s += n);
  return s;
}
const SA = (a, n) => {
  const l = new Array(a.length + n.length);
  for (let s = 0; s < a.length; s++)
    l[s] = a[s];
  for (let s = 0; s < n.length; s++)
    l[a.length + s] = n[s];
  return l;
}, MA = (a, n) => ({
  classGroupId: a,
  validator: n
}), yb = (a = /* @__PURE__ */ new Map(), n = null, l) => ({
  nextPart: a,
  validators: n,
  classGroupId: l
}), fc = "-", Pv = [], TA = "arbitrary..", AA = (a) => {
  const n = CA(a), {
    conflictingClassGroups: l,
    conflictingClassGroupModifiers: s
  } = a;
  return {
    getClassGroupId: (d) => {
      if (d.startsWith("[") && d.endsWith("]"))
        return RA(d);
      const h = d.split(fc), m = h[0] === "" && h.length > 1 ? 1 : 0;
      return bb(h, m, n);
    },
    getConflictingClassGroupIds: (d, h) => {
      if (h) {
        const m = s[d], g = l[d];
        return m ? g ? SA(g, m) : m : g || Pv;
      }
      return l[d] || Pv;
    }
  };
}, bb = (a, n, l) => {
  if (a.length - n === 0)
    return l.classGroupId;
  const o = a[n], f = l.nextPart.get(o);
  if (f) {
    const g = bb(a, n + 1, f);
    if (g) return g;
  }
  const d = l.validators;
  if (d === null)
    return;
  const h = n === 0 ? a.join(fc) : a.slice(n).join(fc), m = d.length;
  for (let g = 0; g < m; g++) {
    const y = d[g];
    if (y.validator(h))
      return y.classGroupId;
  }
}, RA = (a) => a.slice(1, -1).indexOf(":") === -1 ? void 0 : (() => {
  const n = a.slice(1, -1), l = n.indexOf(":"), s = n.slice(0, l);
  return s ? TA + s : void 0;
})(), CA = (a) => {
  const {
    theme: n,
    classGroups: l
  } = a;
  return _A(l, n);
}, _A = (a, n) => {
  const l = yb();
  for (const s in a) {
    const o = a[s];
    i0(o, l, s, n);
  }
  return l;
}, i0 = (a, n, l, s) => {
  const o = a.length;
  for (let f = 0; f < o; f++) {
    const d = a[f];
    zA(d, n, l, s);
  }
}, zA = (a, n, l, s) => {
  if (typeof a == "string") {
    OA(a, n, l);
    return;
  }
  if (typeof a == "function") {
    DA(a, n, l, s);
    return;
  }
  NA(a, n, l, s);
}, OA = (a, n, l) => {
  const s = a === "" ? n : xb(n, a);
  s.classGroupId = l;
}, DA = (a, n, l, s) => {
  if (BA(a)) {
    i0(a(s), n, l, s);
    return;
  }
  n.validators === null && (n.validators = []), n.validators.push(MA(l, a));
}, NA = (a, n, l, s) => {
  const o = Object.entries(a), f = o.length;
  for (let d = 0; d < f; d++) {
    const [h, m] = o[d];
    i0(m, xb(n, h), l, s);
  }
}, xb = (a, n) => {
  let l = a;
  const s = n.split(fc), o = s.length;
  for (let f = 0; f < o; f++) {
    const d = s[f];
    let h = l.nextPart.get(d);
    h || (h = yb(), l.nextPart.set(d, h)), l = h;
  }
  return l;
}, BA = (a) => "isThemeGetter" in a && a.isThemeGetter === !0, kA = (a) => {
  if (a < 1)
    return {
      get: () => {
      },
      set: () => {
      }
    };
  let n = 0, l = /* @__PURE__ */ Object.create(null), s = /* @__PURE__ */ Object.create(null);
  const o = (f, d) => {
    l[f] = d, n++, n > a && (n = 0, s = l, l = /* @__PURE__ */ Object.create(null));
  };
  return {
    get(f) {
      let d = l[f];
      if (d !== void 0)
        return d;
      if ((d = s[f]) !== void 0)
        return o(f, d), d;
    },
    set(f, d) {
      f in l ? l[f] = d : o(f, d);
    }
  };
}, ao = "!", Iv = ":", LA = [], Zv = (a, n, l, s, o) => ({
  modifiers: a,
  hasImportantModifier: n,
  baseClassName: l,
  maybePostfixModifierPosition: s,
  isExternal: o
}), UA = (a) => {
  const {
    prefix: n,
    experimentalParseClassName: l
  } = a;
  let s = (o) => {
    const f = [];
    let d = 0, h = 0, m = 0, g;
    const y = o.length;
    for (let w = 0; w < y; w++) {
      const R = o[w];
      if (d === 0 && h === 0) {
        if (R === Iv) {
          f.push(o.slice(m, w)), m = w + 1;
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
          const C = o[w];
          if (C === "\\") w++;
          else if (C === R) break;
        }
    }
    const p = f.length === 0 ? o : o.slice(m);
    let b = p, S = !1;
    p.endsWith(ao) ? (b = p.slice(0, -1), S = !0) : (
      /**
       * In Tailwind CSS v3 the important modifier was at the start of the base class name. This is still supported for legacy reasons.
       * @see https://github.com/dcastil/tailwind-merge/issues/513#issuecomment-2614029864
       */
      p.startsWith(ao) && (b = p.slice(1), S = !0)
    );
    const M = S && p.startsWith(ao) ? ao.length : 0, T = g && g > m ? g - m - M : void 0;
    return Zv(f, S, b, T);
  };
  if (n) {
    const o = n + Iv, f = s;
    s = (d) => d.startsWith(o) ? f(d.slice(o.length)) : Zv(LA, !1, d, void 0, !0);
  }
  if (l) {
    const o = s;
    s = (f) => l({
      className: f,
      parseClassName: o
    });
  }
  return s;
}, FA = (a) => {
  const n = /* @__PURE__ */ new Map();
  return a.orderSensitiveModifiers.forEach((l, s) => {
    n.set(l, 1e6 + s);
  }), (l) => {
    const s = [];
    let o = [];
    for (let f = 0; f < l.length; f++) {
      const d = l[f], h = d[0] === "[", m = n.has(d);
      h || m ? (o.length > 0 && (o.sort(), s.push(...o), o = []), s.push(d)) : o.push(d);
    }
    return o.length > 0 && (o.sort(), s.push(...o)), s;
  };
}, HA = (a) => ({
  cache: kA(a.cacheSize),
  parseClassName: UA(a),
  sortModifiers: FA(a),
  postfixLookupClassGroupIds: qA(a),
  ...AA(a)
}), qA = (a) => {
  const n = /* @__PURE__ */ Object.create(null), l = a.postfixLookupClassGroups;
  if (l)
    for (let s = 0; s < l.length; s++)
      n[l[s]] = !0;
  return n;
}, GA = /\s+/, jA = (a, n) => {
  const {
    parseClassName: l,
    getClassGroupId: s,
    getConflictingClassGroupIds: o,
    sortModifiers: f,
    postfixLookupClassGroupIds: d
  } = n, h = [], m = a.trim().split(GA);
  let g = "";
  for (let y = m.length - 1; y >= 0; y -= 1) {
    const p = m[y], {
      isExternal: b,
      modifiers: S,
      hasImportantModifier: M,
      baseClassName: T,
      maybePostfixModifierPosition: w
    } = l(p);
    if (b) {
      g = p + (g.length > 0 ? " " + g : g);
      continue;
    }
    let R = !!w, C;
    if (R) {
      const Q = T.substring(0, w);
      C = s(Q);
      const X = C && d[C] ? s(T) : void 0;
      X && X !== C && (C = X, R = !1);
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
    const O = S.length === 0 ? "" : S.length === 1 ? S[0] : f(S).join(":"), _ = M ? O + ao : O, B = _ + C;
    if (h.indexOf(B) > -1)
      continue;
    h.push(B);
    const Y = o(C, R);
    for (let Q = 0; Q < Y.length; ++Q) {
      const X = Y[Q];
      h.push(_ + X);
    }
    g = p + (g.length > 0 ? " " + g : g);
  }
  return g;
}, XA = (...a) => {
  let n = 0, l, s, o = "";
  for (; n < a.length; )
    (l = a[n++]) && (s = wb(l)) && (o && (o += " "), o += s);
  return o;
}, wb = (a) => {
  if (typeof a == "string")
    return a;
  let n, l = "";
  for (let s = 0; s < a.length; s++)
    a[s] && (n = wb(a[s])) && (l && (l += " "), l += n);
  return l;
}, YA = (a, ...n) => {
  let l, s, o, f;
  const d = (m) => {
    const g = n.reduce((y, p) => p(y), a());
    return l = HA(g), s = l.cache.get, o = l.cache.set, f = h, h(m);
  }, h = (m) => {
    const g = s(m);
    if (g)
      return g;
    const y = jA(m, l);
    return o(m, y), y;
  };
  return f = d, (...m) => f(XA(...m));
}, VA = [], fa = (a) => {
  const n = (l) => l[a] || VA;
  return n.isThemeGetter = !0, n.themeKey = a, n;
}, Eb = /^\[(?:(\w[\w-]*):)?(.+)\]$/i, Sb = /^\((?:(\w[\w-]*):)?(.+)\)$/i, PA = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, IA = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, ZA = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|Q|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^--spacing\(.+\)|^0$/, QA = /^[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:r?ic|r(?:cap|ch|ex))$/, Mb = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix|color|light-dark|contrast-color|device-cmyk|--alpha)\(.+\)$/i, KA = /^(?:_*[+-]?(?:\d|\.\d)|[\w-]+\(|_*(?:inherit|initial|revert(?:-layer)?|unset)_*$)/i, $A = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, WA = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/, Tl = (a) => PA.test(a), It = (a) => !!a && !Number.isNaN(Number(a)), ki = (a) => !!a && Number.isInteger(Number(a)), hh = (a) => a.endsWith("%") && It(a.slice(0, -1)), Wi = (a) => IA.test(a), Tb = () => !0, JA = (a) => (
  // `colorFunctionRegex` check is necessary because color functions can have percentages in them which which would be incorrectly classified as lengths.
  // For example, `hsl(0 0% 0%)` would be classified as a length without this check.
  // I could also use lookbehind assertion in `lengthUnitRegex` but that isn't supported widely enough.
  (ZA.test(a) || QA.test(a)) && !Mb.test(a)
), e4 = (a) => (
  // Mask stops default to positions for variables and non-color CSS functions, including angles, so color functions need to be excluded explicitly.
  KA.test(a) && !Mb.test(a)
), l0 = () => !1, t4 = (a) => $A.test(a), n4 = (a) => WA.test(a), a4 = (a) => !it(a) && !lt(a), i4 = (a) => a.startsWith("@container") && (a[10] === "/" && a[11] !== void 0 || a[11] === "s" && a[16] !== void 0 && a.startsWith("-size/", 10) || a[11] === "n" && a[18] !== void 0 && a.startsWith("-normal/", 10)), l4 = (a) => el(a, Cb, l0), it = (a) => Eb.test(a), rr = (a) => el(a, _b, JA), r4 = (a) => el(a, zb, e4), s4 = (a) => el(a, v4, It), o4 = (a) => el(a, Db, Tb), u4 = (a) => el(a, Ob, l0), c4 = (a) => el(a, Ab, l0), f4 = (a) => el(a, Rb, n4), Iu = (a) => el(a, Nb, t4), lt = (a) => Sb.test(a), Jr = (a) => Bl(a, _b), d4 = (a) => Bl(a, zb, !0), h4 = (a) => Bl(a, Ob), Qv = (a) => Bl(a, Ab), m4 = (a) => Bl(a, Cb), g4 = (a) => Bl(a, Rb), Zu = (a) => Bl(a, Nb, !0), p4 = (a) => Bl(a, Db, !0), el = (a, n, l) => {
  const s = Eb.exec(a);
  return s ? s[1] ? n(s[1]) : l(s[2]) : !1;
}, Bl = (a, n, l = !1) => {
  const s = Sb.exec(a);
  return s ? s[1] ? n(s[1]) : l : !1;
}, Ab = (a) => a === "position" || a === "percentage", Rb = (a) => a === "image" || a === "url", Cb = (a) => a === "length" || a === "size" || a === "bg-size", _b = (a) => a === "length", zb = (a) => a !== "color", v4 = (a) => a === "number", Ob = (a) => a === "family-name", Db = (a) => a === "number" || a === "weight", Nb = (a) => a === "shadow", y4 = () => {
  const a = fa("color"), n = fa("font"), l = fa("text"), s = fa("font-weight"), o = fa("tracking"), f = fa("leading"), d = fa("breakpoint"), h = fa("container"), m = fa("spacing"), g = fa("radius"), y = fa("shadow"), p = fa("inset-shadow"), b = fa("text-shadow"), S = fa("drop-shadow"), M = fa("blur"), T = fa("perspective"), w = fa("aspect"), R = fa("ease"), C = fa("animate"), O = () => ["auto", "avoid", "all", "avoid-page", "page", "left", "right", "column"], _ = () => [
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
  ], B = () => [..._(), lt, it], Y = () => ["auto", "hidden", "clip", "visible", "scroll"], Q = () => ["auto", "contain", "none"], X = () => [lt, it, m], he = () => [Tl, "full", "auto", ...X()], Se = () => [ki, "none", "subgrid", lt, it], K = () => ["auto", {
    span: ["full", ki, lt, it]
  }, ki, lt, it], G = () => [ki, "auto", lt, it], H = () => ["auto", "min", "max", "fr", It, lt, it], U = () => ["start", "end", "center", "between", "around", "evenly", "stretch", "baseline", "center-safe", "end-safe"], te = () => ["start", "end", "center", "stretch", "center-safe", "end-safe"], F = () => ["auto", ...X()], V = () => [Tl, "auto", "full", "dvw", "dvh", "lvw", "lvh", "svw", "svh", "min", "max", "fit", ...X()], q = () => [h, Tl, "screen", "full", "dvw", "lvw", "svw", "min", "max", "fit", ...X()], ie = () => [Tl, "screen", "full", "lh", "dvh", "lvh", "svh", "min", "max", "fit", ...X()], oe = () => [a, lt, it], Pe = () => [..._(), Qv, c4, {
    position: [lt, it]
  }], I = () => ["no-repeat", {
    repeat: ["", "x", "y", "space", "round"]
  }], ze = () => ["auto", "cover", "contain", m4, l4, {
    size: [lt, it]
  }], z = () => [hh, Jr, rr], ee = () => [
    // Deprecated since Tailwind CSS v4.0.0
    "",
    "none",
    "full",
    g,
    lt,
    it
  ], k = () => ["", It, Jr, rr], Me = () => ["solid", "dashed", "dotted", "double"], ve = () => ["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity"], Be = () => [It, hh, d4, r4], ke = () => [
    // Deprecated since Tailwind CSS v4.0.0
    "",
    "none",
    M,
    lt,
    it
  ], me = () => ["none", It, lt, it], _e = () => ["none", It, lt, it], We = () => [It, lt, it], ce = () => [Tl, "full", ...X()];
  return {
    cacheSize: 500,
    theme: {
      animate: ["spin", "ping", "pulse", "bounce"],
      aspect: ["video"],
      blur: [Wi],
      breakpoint: [Wi],
      color: [Tb],
      container: [Wi],
      "drop-shadow": [Wi],
      ease: ["in", "out", "in-out"],
      font: [a4],
      "font-weight": ["thin", "extralight", "light", "normal", "medium", "semibold", "bold", "extrabold", "black"],
      "inset-shadow": [Wi],
      leading: ["none", "tight", "snug", "normal", "relaxed", "loose"],
      perspective: ["dramatic", "near", "normal", "midrange", "distant", "none"],
      radius: [Wi],
      shadow: [Wi],
      spacing: ["px", It],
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
        aspect: ["auto", "square", Tl, it, lt, w]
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
        "@container": ["", "normal", "size", lt, it]
      }],
      /**
       * Container Name
       * @see https://tailwindcss.com/docs/responsive-design#named-containers
       */
      "container-named": [i4],
      /**
       * Columns
       * @see https://tailwindcss.com/docs/columns
       */
      columns: [{
        columns: [It, "auto", it, lt, h]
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
        contain: ["none", "content", "strict", lt, it]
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
        overflow: Y()
      }],
      /**
       * Overflow X
       * @see https://tailwindcss.com/docs/overflow
       */
      "overflow-x": [{
        "overflow-x": Y()
      }],
      /**
       * Overflow Y
       * @see https://tailwindcss.com/docs/overflow
       */
      "overflow-y": [{
        "overflow-y": Y()
      }],
      /**
       * Overscroll Behavior
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      overscroll: [{
        overscroll: Q()
      }],
      /**
       * Overscroll Behavior X
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      "overscroll-x": [{
        "overscroll-x": Q()
      }],
      /**
       * Overscroll Behavior Y
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      "overscroll-y": [{
        "overscroll-y": Q()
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
        inset: he()
      }],
      /**
       * Inset Inline
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-x": [{
        "inset-x": he()
      }],
      /**
       * Inset Block
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-y": [{
        "inset-y": he()
      }],
      /**
       * Inset Inline Start
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       * @todo class group will be renamed to `inset-s` in next major release
       */
      start: [{
        "inset-s": he(),
        /**
         * @deprecated since Tailwind CSS v4.2.0 in favor of `inset-s-*` utilities.
         * @see https://github.com/tailwindlabs/tailwindcss/pull/19613
         */
        start: he()
      }],
      /**
       * Inset Inline End
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       * @todo class group will be renamed to `inset-e` in next major release
       */
      end: [{
        "inset-e": he(),
        /**
         * @deprecated since Tailwind CSS v4.2.0 in favor of `inset-e-*` utilities.
         * @see https://github.com/tailwindlabs/tailwindcss/pull/19613
         */
        end: he()
      }],
      /**
       * Inset Block Start
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-bs": [{
        "inset-bs": he()
      }],
      /**
       * Inset Block End
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-be": [{
        "inset-be": he()
      }],
      /**
       * Top
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      top: [{
        top: he()
      }],
      /**
       * Right
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      right: [{
        right: he()
      }],
      /**
       * Bottom
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      bottom: [{
        bottom: he()
      }],
      /**
       * Left
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      left: [{
        left: he()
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
        z: [ki, "auto", lt, it]
      }],
      // ------------------------
      // --- Flexbox and Grid ---
      // ------------------------
      /**
       * Flex Basis
       * @see https://tailwindcss.com/docs/flex-basis
       */
      basis: [{
        basis: [Tl, "full", "auto", h, ...X()]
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
        flex: [It, Tl, "auto", "initial", "none", lt, it]
      }],
      /**
       * Flex Grow
       * @see https://tailwindcss.com/docs/flex-grow
       */
      grow: [{
        grow: ["", It, lt, it]
      }],
      /**
       * Flex Shrink
       * @see https://tailwindcss.com/docs/flex-shrink
       */
      shrink: [{
        shrink: ["", It, lt, it]
      }],
      /**
       * Order
       * @see https://tailwindcss.com/docs/order
       */
      order: [{
        order: [ki, "first", "last", "none", lt, it]
      }],
      /**
       * Grid Template Columns
       * @see https://tailwindcss.com/docs/grid-template-columns
       */
      "grid-cols": [{
        "grid-cols": Se()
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
        "col-start": G()
      }],
      /**
       * Grid Column End
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-end": [{
        "col-end": G()
      }],
      /**
       * Grid Template Rows
       * @see https://tailwindcss.com/docs/grid-template-rows
       */
      "grid-rows": [{
        "grid-rows": Se()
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
        "row-start": G()
      }],
      /**
       * Grid Row End
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-end": [{
        "row-end": G()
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
        "auto-cols": H()
      }],
      /**
       * Grid Auto Rows
       * @see https://tailwindcss.com/docs/grid-auto-rows
       */
      "auto-rows": [{
        "auto-rows": H()
      }],
      /**
       * Gap
       * @see https://tailwindcss.com/docs/gap
       */
      gap: [{
        gap: X()
      }],
      /**
       * Gap X
       * @see https://tailwindcss.com/docs/gap
       */
      "gap-x": [{
        "gap-x": X()
      }],
      /**
       * Gap Y
       * @see https://tailwindcss.com/docs/gap
       */
      "gap-y": [{
        "gap-y": X()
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
        "justify-items": [...te(), "normal"]
      }],
      /**
       * Justify Self
       * @see https://tailwindcss.com/docs/justify-self
       */
      "justify-self": [{
        "justify-self": ["auto", ...te()]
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
        items: [...te(), {
          baseline: ["", "last"]
        }]
      }],
      /**
       * Align Self
       * @see https://tailwindcss.com/docs/align-self
       */
      "align-self": [{
        self: ["auto", ...te(), {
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
        "place-items": [...te(), "baseline"]
      }],
      /**
       * Place Self
       * @see https://tailwindcss.com/docs/place-self
       */
      "place-self": [{
        "place-self": ["auto", ...te()]
      }],
      // Spacing
      /**
       * Padding
       * @see https://tailwindcss.com/docs/padding
       */
      p: [{
        p: X()
      }],
      /**
       * Padding Inline
       * @see https://tailwindcss.com/docs/padding
       */
      px: [{
        px: X()
      }],
      /**
       * Padding Block
       * @see https://tailwindcss.com/docs/padding
       */
      py: [{
        py: X()
      }],
      /**
       * Padding Inline Start
       * @see https://tailwindcss.com/docs/padding
       */
      ps: [{
        ps: X()
      }],
      /**
       * Padding Inline End
       * @see https://tailwindcss.com/docs/padding
       */
      pe: [{
        pe: X()
      }],
      /**
       * Padding Block Start
       * @see https://tailwindcss.com/docs/padding
       */
      pbs: [{
        pbs: X()
      }],
      /**
       * Padding Block End
       * @see https://tailwindcss.com/docs/padding
       */
      pbe: [{
        pbe: X()
      }],
      /**
       * Padding Top
       * @see https://tailwindcss.com/docs/padding
       */
      pt: [{
        pt: X()
      }],
      /**
       * Padding Right
       * @see https://tailwindcss.com/docs/padding
       */
      pr: [{
        pr: X()
      }],
      /**
       * Padding Bottom
       * @see https://tailwindcss.com/docs/padding
       */
      pb: [{
        pb: X()
      }],
      /**
       * Padding Left
       * @see https://tailwindcss.com/docs/padding
       */
      pl: [{
        pl: X()
      }],
      /**
       * Margin
       * @see https://tailwindcss.com/docs/margin
       */
      m: [{
        m: F()
      }],
      /**
       * Margin Inline
       * @see https://tailwindcss.com/docs/margin
       */
      mx: [{
        mx: F()
      }],
      /**
       * Margin Block
       * @see https://tailwindcss.com/docs/margin
       */
      my: [{
        my: F()
      }],
      /**
       * Margin Inline Start
       * @see https://tailwindcss.com/docs/margin
       */
      ms: [{
        ms: F()
      }],
      /**
       * Margin Inline End
       * @see https://tailwindcss.com/docs/margin
       */
      me: [{
        me: F()
      }],
      /**
       * Margin Block Start
       * @see https://tailwindcss.com/docs/margin
       */
      mbs: [{
        mbs: F()
      }],
      /**
       * Margin Block End
       * @see https://tailwindcss.com/docs/margin
       */
      mbe: [{
        mbe: F()
      }],
      /**
       * Margin Top
       * @see https://tailwindcss.com/docs/margin
       */
      mt: [{
        mt: F()
      }],
      /**
       * Margin Right
       * @see https://tailwindcss.com/docs/margin
       */
      mr: [{
        mr: F()
      }],
      /**
       * Margin Bottom
       * @see https://tailwindcss.com/docs/margin
       */
      mb: [{
        mb: F()
      }],
      /**
       * Margin Left
       * @see https://tailwindcss.com/docs/margin
       */
      ml: [{
        ml: F()
      }],
      /**
       * Space Between X
       * @see https://tailwindcss.com/docs/margin#adding-space-between-children
       */
      "space-x": [{
        "space-x": X()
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
        "space-y": X()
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
        size: V()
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
        block: ["auto", ...ie()]
      }],
      /**
       * Min-Block Size
       * @see https://tailwindcss.com/docs/min-block-size
       */
      "min-block-size": [{
        "min-block": ["auto", ...ie()]
      }],
      /**
       * Max-Block Size
       * @see https://tailwindcss.com/docs/max-block-size
       */
      "max-block-size": [{
        "max-block": ["none", ...ie()]
      }],
      /**
       * Width
       * @see https://tailwindcss.com/docs/width
       */
      w: [{
        w: [h, "screen", ...V()]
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
          ...V()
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
          ...V()
        ]
      }],
      /**
       * Height
       * @see https://tailwindcss.com/docs/height
       */
      h: [{
        h: ["screen", "lh", ...V()]
      }],
      /**
       * Min-Height
       * @see https://tailwindcss.com/docs/min-height
       */
      "min-h": [{
        "min-h": ["screen", "lh", "none", ...V()]
      }],
      /**
       * Max-Height
       * @see https://tailwindcss.com/docs/max-height
       */
      "max-h": [{
        "max-h": ["screen", "lh", "none", ...V()]
      }],
      // ------------------
      // --- Typography ---
      // ------------------
      /**
       * Font Size
       * @see https://tailwindcss.com/docs/font-size
       */
      "font-size": [{
        text: ["base", l, Jr, rr]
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
        font: [s, p4, o4]
      }],
      /**
       * Font Stretch
       * @see https://tailwindcss.com/docs/font-stretch
       */
      "font-stretch": [{
        "font-stretch": ["ultra-condensed", "extra-condensed", "condensed", "semi-condensed", "normal", "semi-expanded", "expanded", "extra-expanded", "ultra-expanded", hh, lt, it]
      }],
      /**
       * Font Family
       * @see https://tailwindcss.com/docs/font-family
       */
      "font-family": [{
        font: [h4, u4, n]
      }],
      /**
       * Font Feature Settings
       * @see https://tailwindcss.com/docs/font-feature-settings
       */
      "font-features": [{
        "font-features": [lt, it]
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
        tracking: [o, lt, it]
      }],
      /**
       * Line Clamp
       * @see https://tailwindcss.com/docs/line-clamp
       */
      "line-clamp": [{
        "line-clamp": [It, "none", lt, it]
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
          ...X()
        ]
      }],
      /**
       * List Style Image
       * @see https://tailwindcss.com/docs/list-style-image
       */
      "list-image": [{
        "list-image": ["none", lt, it]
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
        list: ["disc", "decimal", "none", lt, it]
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
        placeholder: oe()
      }],
      /**
       * Text Color
       * @see https://tailwindcss.com/docs/text-color
       */
      "text-color": [{
        text: oe()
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
        decoration: [...Me(), "wavy"]
      }],
      /**
       * Text Decoration Thickness
       * @see https://tailwindcss.com/docs/text-decoration-thickness
       */
      "text-decoration-thickness": [{
        decoration: [It, "from-font", "auto", Jr, Qv, rr]
      }],
      /**
       * Text Decoration Color
       * @see https://tailwindcss.com/docs/text-decoration-color
       */
      "text-decoration-color": [{
        decoration: oe()
      }],
      /**
       * Text Underline Offset
       * @see https://tailwindcss.com/docs/text-underline-offset
       */
      "underline-offset": [{
        "underline-offset": [It, "auto", lt, it]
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
        indent: X()
      }],
      /**
       * Tab Size
       * @see https://tailwindcss.com/docs/tab-size
       */
      "tab-size": [{
        tab: [ki, lt, it]
      }],
      /**
       * Vertical Alignment
       * @see https://tailwindcss.com/docs/vertical-align
       */
      "vertical-align": [{
        align: ["baseline", "top", "middle", "bottom", "text-top", "text-bottom", "sub", "super", lt, it]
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
        content: ["none", lt, it]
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
        bg: Pe()
      }],
      /**
       * Background Repeat
       * @see https://tailwindcss.com/docs/background-repeat
       */
      "bg-repeat": [{
        bg: I()
      }],
      /**
       * Background Size
       * @see https://tailwindcss.com/docs/background-size
       */
      "bg-size": [{
        bg: ze()
      }],
      /**
       * Background Image
       * @see https://tailwindcss.com/docs/background-image
       */
      "bg-image": [{
        bg: ["none", {
          linear: [{
            to: ["t", "tr", "r", "br", "b", "bl", "l", "tl"]
          }, ki, lt, it],
          radial: ["", lt, it],
          conic: ["", ki, lt, it]
        }, g4, f4]
      }],
      /**
       * Background Color
       * @see https://tailwindcss.com/docs/background-color
       */
      "bg-color": [{
        bg: oe()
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
        from: oe()
      }],
      /**
       * Gradient Color Stops Via
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-via": [{
        via: oe()
      }],
      /**
       * Gradient Color Stops To
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-to": [{
        to: oe()
      }],
      // ---------------
      // --- Borders ---
      // ---------------
      /**
       * Border Radius
       * @see https://tailwindcss.com/docs/border-radius
       */
      rounded: [{
        rounded: ee()
      }],
      /**
       * Border Radius Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-s": [{
        "rounded-s": ee()
      }],
      /**
       * Border Radius End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-e": [{
        "rounded-e": ee()
      }],
      /**
       * Border Radius Top
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-t": [{
        "rounded-t": ee()
      }],
      /**
       * Border Radius Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-r": [{
        "rounded-r": ee()
      }],
      /**
       * Border Radius Bottom
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-b": [{
        "rounded-b": ee()
      }],
      /**
       * Border Radius Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-l": [{
        "rounded-l": ee()
      }],
      /**
       * Border Radius Start Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-ss": [{
        "rounded-ss": ee()
      }],
      /**
       * Border Radius Start End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-se": [{
        "rounded-se": ee()
      }],
      /**
       * Border Radius End End
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-ee": [{
        "rounded-ee": ee()
      }],
      /**
       * Border Radius End Start
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-es": [{
        "rounded-es": ee()
      }],
      /**
       * Border Radius Top Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-tl": [{
        "rounded-tl": ee()
      }],
      /**
       * Border Radius Top Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-tr": [{
        "rounded-tr": ee()
      }],
      /**
       * Border Radius Bottom Right
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-br": [{
        "rounded-br": ee()
      }],
      /**
       * Border Radius Bottom Left
       * @see https://tailwindcss.com/docs/border-radius
       */
      "rounded-bl": [{
        "rounded-bl": ee()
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
        border: [...Me(), "hidden", "none"]
      }],
      /**
       * Divide Style
       * @see https://tailwindcss.com/docs/border-style#setting-the-divider-style
       */
      "divide-style": [{
        divide: [...Me(), "hidden", "none"]
      }],
      /**
       * Border Color
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color": [{
        border: oe()
      }],
      /**
       * Border Color Inline
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-x": [{
        "border-x": oe()
      }],
      /**
       * Border Color Block
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-y": [{
        "border-y": oe()
      }],
      /**
       * Border Color Inline Start
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-s": [{
        "border-s": oe()
      }],
      /**
       * Border Color Inline End
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-e": [{
        "border-e": oe()
      }],
      /**
       * Border Color Block Start
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-bs": [{
        "border-bs": oe()
      }],
      /**
       * Border Color Block End
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-be": [{
        "border-be": oe()
      }],
      /**
       * Border Color Top
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-t": [{
        "border-t": oe()
      }],
      /**
       * Border Color Right
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-r": [{
        "border-r": oe()
      }],
      /**
       * Border Color Bottom
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-b": [{
        "border-b": oe()
      }],
      /**
       * Border Color Left
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-l": [{
        "border-l": oe()
      }],
      /**
       * Divide Color
       * @see https://tailwindcss.com/docs/divide-color
       */
      "divide-color": [{
        divide: oe()
      }],
      /**
       * Outline Style
       * @see https://tailwindcss.com/docs/outline-style
       */
      "outline-style": [{
        outline: [...Me(), "none", "hidden"]
      }],
      /**
       * Outline Offset
       * @see https://tailwindcss.com/docs/outline-offset
       */
      "outline-offset": [{
        "outline-offset": [It, lt, it]
      }],
      /**
       * Outline Width
       * @see https://tailwindcss.com/docs/outline-width
       */
      "outline-w": [{
        outline: ["", It, Jr, rr]
      }],
      /**
       * Outline Color
       * @see https://tailwindcss.com/docs/outline-color
       */
      "outline-color": [{
        outline: oe()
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
          Zu,
          Iu
        ]
      }],
      /**
       * Box Shadow Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-shadow-color
       */
      "shadow-color": [{
        shadow: oe()
      }],
      /**
       * Inset Box Shadow
       * @see https://tailwindcss.com/docs/box-shadow#adding-an-inset-shadow
       */
      "inset-shadow": [{
        "inset-shadow": ["none", p, Zu, Iu]
      }],
      /**
       * Inset Box Shadow Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-inset-shadow-color
       */
      "inset-shadow-color": [{
        "inset-shadow": oe()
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
        ring: oe()
      }],
      /**
       * Ring Offset Width
       * @see https://v3.tailwindcss.com/docs/ring-offset-width
       * @deprecated since Tailwind CSS v4.0.0
       * @see https://github.com/tailwindlabs/tailwindcss/blob/v4.0.0/packages/tailwindcss/src/utilities.ts#L4158
       */
      "ring-offset-w": [{
        "ring-offset": [It, rr]
      }],
      /**
       * Ring Offset Color
       * @see https://v3.tailwindcss.com/docs/ring-offset-color
       * @deprecated since Tailwind CSS v4.0.0
       * @see https://github.com/tailwindlabs/tailwindcss/blob/v4.0.0/packages/tailwindcss/src/utilities.ts#L4158
       */
      "ring-offset-color": [{
        "ring-offset": oe()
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
        "inset-ring": oe()
      }],
      /**
       * Text Shadow
       * @see https://tailwindcss.com/docs/text-shadow
       */
      "text-shadow": [{
        "text-shadow": ["none", b, Zu, Iu]
      }],
      /**
       * Text Shadow Color
       * @see https://tailwindcss.com/docs/text-shadow#setting-the-shadow-color
       */
      "text-shadow-color": [{
        "text-shadow": oe()
      }],
      /**
       * Opacity
       * @see https://tailwindcss.com/docs/opacity
       */
      opacity: [{
        opacity: [It, lt, it]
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
        "mask-linear": [It, lt, it]
      }],
      "mask-image-linear-from-pos": [{
        "mask-linear-from": Be()
      }],
      "mask-image-linear-to-pos": [{
        "mask-linear-to": Be()
      }],
      "mask-image-linear-from-color": [{
        "mask-linear-from": oe()
      }],
      "mask-image-linear-to-color": [{
        "mask-linear-to": oe()
      }],
      "mask-image-t-from-pos": [{
        "mask-t-from": Be()
      }],
      "mask-image-t-to-pos": [{
        "mask-t-to": Be()
      }],
      "mask-image-t-from-color": [{
        "mask-t-from": oe()
      }],
      "mask-image-t-to-color": [{
        "mask-t-to": oe()
      }],
      "mask-image-r-from-pos": [{
        "mask-r-from": Be()
      }],
      "mask-image-r-to-pos": [{
        "mask-r-to": Be()
      }],
      "mask-image-r-from-color": [{
        "mask-r-from": oe()
      }],
      "mask-image-r-to-color": [{
        "mask-r-to": oe()
      }],
      "mask-image-b-from-pos": [{
        "mask-b-from": Be()
      }],
      "mask-image-b-to-pos": [{
        "mask-b-to": Be()
      }],
      "mask-image-b-from-color": [{
        "mask-b-from": oe()
      }],
      "mask-image-b-to-color": [{
        "mask-b-to": oe()
      }],
      "mask-image-l-from-pos": [{
        "mask-l-from": Be()
      }],
      "mask-image-l-to-pos": [{
        "mask-l-to": Be()
      }],
      "mask-image-l-from-color": [{
        "mask-l-from": oe()
      }],
      "mask-image-l-to-color": [{
        "mask-l-to": oe()
      }],
      "mask-image-x-from-pos": [{
        "mask-x-from": Be()
      }],
      "mask-image-x-to-pos": [{
        "mask-x-to": Be()
      }],
      "mask-image-x-from-color": [{
        "mask-x-from": oe()
      }],
      "mask-image-x-to-color": [{
        "mask-x-to": oe()
      }],
      "mask-image-y-from-pos": [{
        "mask-y-from": Be()
      }],
      "mask-image-y-to-pos": [{
        "mask-y-to": Be()
      }],
      "mask-image-y-from-color": [{
        "mask-y-from": oe()
      }],
      "mask-image-y-to-color": [{
        "mask-y-to": oe()
      }],
      "mask-image-radial": [{
        "mask-radial": [lt, it]
      }],
      "mask-image-radial-from-pos": [{
        "mask-radial-from": Be()
      }],
      "mask-image-radial-to-pos": [{
        "mask-radial-to": Be()
      }],
      "mask-image-radial-from-color": [{
        "mask-radial-from": oe()
      }],
      "mask-image-radial-to-color": [{
        "mask-radial-to": oe()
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
        "mask-conic": [It, lt, it]
      }],
      "mask-image-conic-from-pos": [{
        "mask-conic-from": Be()
      }],
      "mask-image-conic-to-pos": [{
        "mask-conic-to": Be()
      }],
      "mask-image-conic-from-color": [{
        "mask-conic-from": oe()
      }],
      "mask-image-conic-to-color": [{
        "mask-conic-to": oe()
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
        mask: Pe()
      }],
      /**
       * Mask Repeat
       * @see https://tailwindcss.com/docs/mask-repeat
       */
      "mask-repeat": [{
        mask: I()
      }],
      /**
       * Mask Size
       * @see https://tailwindcss.com/docs/mask-size
       */
      "mask-size": [{
        mask: ze()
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
        mask: ["none", lt, it]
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
          lt,
          it
        ]
      }],
      /**
       * Blur
       * @see https://tailwindcss.com/docs/blur
       */
      blur: [{
        blur: ke()
      }],
      /**
       * Brightness
       * @see https://tailwindcss.com/docs/brightness
       */
      brightness: [{
        brightness: [It, lt, it]
      }],
      /**
       * Contrast
       * @see https://tailwindcss.com/docs/contrast
       */
      contrast: [{
        contrast: [It, lt, it]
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
          S,
          Zu,
          Iu
        ]
      }],
      /**
       * Drop Shadow Color
       * @see https://tailwindcss.com/docs/filter-drop-shadow#setting-the-shadow-color
       */
      "drop-shadow-color": [{
        "drop-shadow": oe()
      }],
      /**
       * Grayscale
       * @see https://tailwindcss.com/docs/grayscale
       */
      grayscale: [{
        grayscale: ["", It, lt, it]
      }],
      /**
       * Hue Rotate
       * @see https://tailwindcss.com/docs/hue-rotate
       */
      "hue-rotate": [{
        "hue-rotate": [It, lt, it]
      }],
      /**
       * Invert
       * @see https://tailwindcss.com/docs/invert
       */
      invert: [{
        invert: ["", It, lt, it]
      }],
      /**
       * Saturate
       * @see https://tailwindcss.com/docs/saturate
       */
      saturate: [{
        saturate: [It, lt, it]
      }],
      /**
       * Sepia
       * @see https://tailwindcss.com/docs/sepia
       */
      sepia: [{
        sepia: ["", It, lt, it]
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
          lt,
          it
        ]
      }],
      /**
       * Backdrop Blur
       * @see https://tailwindcss.com/docs/backdrop-blur
       */
      "backdrop-blur": [{
        "backdrop-blur": ke()
      }],
      /**
       * Backdrop Brightness
       * @see https://tailwindcss.com/docs/backdrop-brightness
       */
      "backdrop-brightness": [{
        "backdrop-brightness": [It, lt, it]
      }],
      /**
       * Backdrop Contrast
       * @see https://tailwindcss.com/docs/backdrop-contrast
       */
      "backdrop-contrast": [{
        "backdrop-contrast": [It, lt, it]
      }],
      /**
       * Backdrop Grayscale
       * @see https://tailwindcss.com/docs/backdrop-grayscale
       */
      "backdrop-grayscale": [{
        "backdrop-grayscale": ["", It, lt, it]
      }],
      /**
       * Backdrop Hue Rotate
       * @see https://tailwindcss.com/docs/backdrop-hue-rotate
       */
      "backdrop-hue-rotate": [{
        "backdrop-hue-rotate": [It, lt, it]
      }],
      /**
       * Backdrop Invert
       * @see https://tailwindcss.com/docs/backdrop-invert
       */
      "backdrop-invert": [{
        "backdrop-invert": ["", It, lt, it]
      }],
      /**
       * Backdrop Opacity
       * @see https://tailwindcss.com/docs/backdrop-opacity
       */
      "backdrop-opacity": [{
        "backdrop-opacity": [It, lt, it]
      }],
      /**
       * Backdrop Saturate
       * @see https://tailwindcss.com/docs/backdrop-saturate
       */
      "backdrop-saturate": [{
        "backdrop-saturate": [It, lt, it]
      }],
      /**
       * Backdrop Sepia
       * @see https://tailwindcss.com/docs/backdrop-sepia
       */
      "backdrop-sepia": [{
        "backdrop-sepia": ["", It, lt, it]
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
        "border-spacing": X()
      }],
      /**
       * Border Spacing X
       * @see https://tailwindcss.com/docs/border-spacing
       */
      "border-spacing-x": [{
        "border-spacing-x": X()
      }],
      /**
       * Border Spacing Y
       * @see https://tailwindcss.com/docs/border-spacing
       */
      "border-spacing-y": [{
        "border-spacing-y": X()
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
        transition: ["", "all", "colors", "opacity", "shadow", "transform", "none", lt, it]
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
        duration: [It, "initial", lt, it]
      }],
      /**
       * Transition Timing Function
       * @see https://tailwindcss.com/docs/transition-timing-function
       */
      ease: [{
        ease: ["linear", "initial", R, lt, it]
      }],
      /**
       * Transition Delay
       * @see https://tailwindcss.com/docs/transition-delay
       */
      delay: [{
        delay: [It, lt, it]
      }],
      /**
       * Animation
       * @see https://tailwindcss.com/docs/animation
       */
      animate: [{
        animate: ["none", C, lt, it]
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
        perspective: [T, lt, it]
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
        rotate: me()
      }],
      /**
       * Rotate X
       * @see https://tailwindcss.com/docs/rotate
       */
      "rotate-x": [{
        "rotate-x": me()
      }],
      /**
       * Rotate Y
       * @see https://tailwindcss.com/docs/rotate
       */
      "rotate-y": [{
        "rotate-y": me()
      }],
      /**
       * Rotate Z
       * @see https://tailwindcss.com/docs/rotate
       */
      "rotate-z": [{
        "rotate-z": me()
      }],
      /**
       * Scale
       * @see https://tailwindcss.com/docs/scale
       */
      scale: [{
        scale: _e()
      }],
      /**
       * Scale X
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-x": [{
        "scale-x": _e()
      }],
      /**
       * Scale Y
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-y": [{
        "scale-y": _e()
      }],
      /**
       * Scale Z
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-z": [{
        "scale-z": _e()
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
        skew: We()
      }],
      /**
       * Skew X
       * @see https://tailwindcss.com/docs/skew
       */
      "skew-x": [{
        "skew-x": We()
      }],
      /**
       * Skew Y
       * @see https://tailwindcss.com/docs/skew
       */
      "skew-y": [{
        "skew-y": We()
      }],
      /**
       * Transform
       * @see https://tailwindcss.com/docs/transform
       */
      transform: [{
        transform: [lt, it, "", "none", "gpu", "cpu"]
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
        zoom: [ki, lt, it]
      }],
      // ---------------------
      // --- Interactivity ---
      // ---------------------
      /**
       * Accent Color
       * @see https://tailwindcss.com/docs/accent-color
       */
      accent: [{
        accent: oe()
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
        caret: oe()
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
        cursor: ["auto", "default", "pointer", "wait", "text", "move", "help", "not-allowed", "none", "context-menu", "progress", "cell", "crosshair", "vertical-text", "alias", "copy", "no-drop", "grab", "grabbing", "all-scroll", "col-resize", "row-resize", "n-resize", "e-resize", "s-resize", "w-resize", "ne-resize", "nw-resize", "se-resize", "sw-resize", "ew-resize", "ns-resize", "nesw-resize", "nwse-resize", "zoom-in", "zoom-out", lt, it]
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
        "scrollbar-thumb": oe()
      }],
      /**
       * Scrollbar Track Color
       * @see https://tailwindcss.com/docs/scrollbar-color
       */
      "scrollbar-track-color": [{
        "scrollbar-track": oe()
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
        "scroll-m": X()
      }],
      /**
       * Scroll Margin Inline
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mx": [{
        "scroll-mx": X()
      }],
      /**
       * Scroll Margin Block
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-my": [{
        "scroll-my": X()
      }],
      /**
       * Scroll Margin Inline Start
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-ms": [{
        "scroll-ms": X()
      }],
      /**
       * Scroll Margin Inline End
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-me": [{
        "scroll-me": X()
      }],
      /**
       * Scroll Margin Block Start
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mbs": [{
        "scroll-mbs": X()
      }],
      /**
       * Scroll Margin Block End
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mbe": [{
        "scroll-mbe": X()
      }],
      /**
       * Scroll Margin Top
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mt": [{
        "scroll-mt": X()
      }],
      /**
       * Scroll Margin Right
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mr": [{
        "scroll-mr": X()
      }],
      /**
       * Scroll Margin Bottom
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mb": [{
        "scroll-mb": X()
      }],
      /**
       * Scroll Margin Left
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-ml": [{
        "scroll-ml": X()
      }],
      /**
       * Scroll Padding
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-p": [{
        "scroll-p": X()
      }],
      /**
       * Scroll Padding Inline
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-px": [{
        "scroll-px": X()
      }],
      /**
       * Scroll Padding Block
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-py": [{
        "scroll-py": X()
      }],
      /**
       * Scroll Padding Inline Start
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-ps": [{
        "scroll-ps": X()
      }],
      /**
       * Scroll Padding Inline End
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pe": [{
        "scroll-pe": X()
      }],
      /**
       * Scroll Padding Block Start
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pbs": [{
        "scroll-pbs": X()
      }],
      /**
       * Scroll Padding Block End
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pbe": [{
        "scroll-pbe": X()
      }],
      /**
       * Scroll Padding Top
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pt": [{
        "scroll-pt": X()
      }],
      /**
       * Scroll Padding Right
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pr": [{
        "scroll-pr": X()
      }],
      /**
       * Scroll Padding Bottom
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pb": [{
        "scroll-pb": X()
      }],
      /**
       * Scroll Padding Left
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pl": [{
        "scroll-pl": X()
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
        "will-change": ["auto", "scroll", "contents", "transform", lt, it]
      }],
      // -----------
      // --- SVG ---
      // -----------
      /**
       * Fill
       * @see https://tailwindcss.com/docs/fill
       */
      fill: [{
        fill: ["none", ...oe()]
      }],
      /**
       * Stroke Width
       * @see https://tailwindcss.com/docs/stroke-width
       */
      "stroke-w": [{
        stroke: [It, Jr, rr, s4]
      }],
      /**
       * Stroke
       * @see https://tailwindcss.com/docs/stroke
       */
      stroke: [{
        stroke: ["none", ...oe()]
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
}, b4 = /* @__PURE__ */ YA(y4);
function x4(...a) {
  return b4(EA(a));
}
function Bb({
  children: a,
  className: n,
  contentClassName: l,
  radius: s = 999,
  bevelDepth: o = 14,
  scale: f = 48,
  aberration: d = 4,
  frost: h = 0.4,
  tint: m = 0.12,
  style: g,
  ...y
}) {
  const p = be.useId().replace(/:/g, ""), b = be.useRef(null), S = be.useRef(null), [M, T] = be.useState({ w: 0, h: 0 }), [w, R] = be.useState(
    null
  ), [C, O] = be.useState("pending");
  be.useEffect(() => {
    E4() ? O("opaque") : (S4() || !w4()) && O("simple");
  }, []), be.useEffect(() => {
    const B = b.current;
    if (!B || C !== "pending") return;
    const Y = new ResizeObserver(([Q]) => {
      var K;
      if (!Q) return;
      const X = (K = Q.borderBoxSize) == null ? void 0 : K[0], he = (X == null ? void 0 : X.inlineSize) ?? Q.contentRect.width, Se = (X == null ? void 0 : X.blockSize) ?? Q.contentRect.height;
      T({
        w: Math.max(1, Math.round(he)),
        h: Math.max(1, Math.round(Se))
      });
    });
    return Y.observe(B), () => Y.disconnect();
  }, [C]), be.useEffect(() => {
    if (C !== "pending" || M.w <= 1 || M.h <= 1) return;
    let B = !1;
    return (async () => {
      const Y = await C4({
        width: M.w,
        height: M.h,
        radius: Math.min(s, M.w / 2, M.h / 2),
        bevelDepth: Math.min(o, Math.min(M.w, M.h) / 2),
        dpr: Math.min(window.devicePixelRatio || 1, 2)
      });
      if (await new Promise((X) => {
        const he = new Image();
        he.onload = he.onerror = () => X(), he.src = Y;
      }), B) {
        URL.revokeObjectURL(Y);
        return;
      }
      S.current && URL.revokeObjectURL(S.current), S.current = Y;
      const Q = `lg-${p}-${M.w}x${M.h}-${Date.now().toString(36)}`;
      R({
        id: Q,
        svg: _4({
          id: Q,
          mapUrl: Y,
          width: M.w,
          height: M.h,
          scale: f,
          aberration: d,
          frost: h
        })
      });
    })(), () => {
      B = !0;
    };
  }, [C, M.w, M.h, s, o, f, d, h, p]), be.useEffect(
    () => () => {
      S.current && URL.revokeObjectURL(S.current);
    },
    []
  );
  const _ = C === "opaque" ? "none" : C === "simple" ? "blur(20px) saturate(1.4)" : w ? `url(#${w.id}) blur(0.5px) saturate(1.85) brightness(1.02)` : "blur(10px) saturate(1.6) brightness(1.04)";
  return /* @__PURE__ */ re.jsxs(
    "div",
    {
      ref: b,
      "data-refract": C === "pending" && w ? "true" : "false",
      className: x4(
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
function w4() {
  return typeof CSS > "u" || !CSS.supports ? !1 : CSS.supports("backdrop-filter", "url(#x)") || CSS.supports("-webkit-backdrop-filter", "url(#x)");
}
function E4() {
  return typeof window > "u" || !window.matchMedia ? !1 : window.matchMedia("(prefers-reduced-transparency: reduce)").matches;
}
function S4() {
  if (typeof navigator > "u") return !1;
  const a = navigator.userAgent;
  return /Safari/.test(a) && !/Chrome|Chromium|Edg|OPR/.test(a);
}
function es(a, n, l, s, o) {
  const f = Math.abs(a) - l + o, d = Math.abs(n) - s + o, h = Math.hypot(Math.max(f, 0), Math.max(d, 0));
  return Math.min(Math.max(f, d), 0) + h - o;
}
function M4(a) {
  const n = 1 - Math.min(1, Math.max(0, a)), l = (1 - n ** 4) ** 0.75;
  if (l < 1e-6) return 0;
  const s = Math.atan(Math.min(n ** 3 / l, 8)), o = Math.sin(s) / 1.5;
  return o >= 1 ? Math.sin(s) : Math.sin(s - Math.asin(o));
}
function T4(a) {
  const n = Math.max(1, Math.ceil(a)), l = new Float32Array(n + 1);
  for (let s = 1; s <= n; s++) l[s] = l[s - 1] + M4(s / n);
  return l;
}
function A4(a, n) {
  const l = a.length - 1;
  if (n <= 0) return a[0];
  if (n >= l) return a[l];
  const s = Math.floor(n), o = n - s;
  return a[s] * (1 - o) + a[s + 1] * o;
}
function R4(a) {
  const n = a.dpr ?? 1, l = a.gain ?? 1.35, s = a.light ?? { x: -0.55, y: -0.85 }, o = Math.hypot(s.x, s.y) || 1, f = s.x / o, d = s.y / o, h = Math.max(1, Math.round(a.width * n)), m = Math.max(1, Math.round(a.height * n)), g = h / 2, y = m / 2, p = Math.min(a.radius * n, g, y), b = Math.max(1, a.bevelDepth * n), S = T4(b), M = new Float32Array(h * m);
  for (let w = 0; w < m; w++) {
    const R = w - y + 0.5;
    for (let C = 0; C < h; C++) {
      const O = es(C - g + 0.5, R, g, y, p);
      M[w * h + C] = O > 0 ? 0 : A4(S, Math.min(b, -O));
    }
  }
  const T = new Uint8ClampedArray(h * m * 4);
  for (let w = 0; w < m; w++) {
    const R = w - y + 0.5;
    for (let C = 0; C < h; C++) {
      const O = C - g + 0.5, _ = w * h + C << 2, B = es(O, R, g, y, p);
      if (B > 0) {
        T[_] = T[_ + 1] = T[_ + 2] = 128, T[_ + 3] = 0;
        continue;
      }
      const Y = Math.max(0, C - 1), Q = Math.min(h - 1, C + 1), X = Math.max(0, w - 1), he = Math.min(m - 1, w + 1), Se = (M[w * h + Q] - M[w * h + Y]) / (Q - Y || 1), K = (M[he * h + C] - M[X * h + C]) / (he - X || 1), G = Math.max(-1, Math.min(1, Se * l)), H = Math.max(-1, Math.min(1, K * l));
      let U = 0;
      if (B >= -b) {
        const te = es(O + 1, R, g, y, p) - es(O - 1, R, g, y, p), F = es(O, R + 1, g, y, p) - es(O, R - 1, g, y, p), V = Math.hypot(te, F) || 1, q = te / V * f + F / V * d, ie = 1 - Math.min(1, -B / b);
        U = (Math.max(0, q) + Math.max(0, -q) * 0.35) * ie;
      }
      T[_] = 128 + G * 127, T[_ + 1] = 128 + H * 127, T[_ + 2] = Math.round(U * 255), T[_ + 3] = 255;
    }
  }
  return { data: T, width: h, height: m };
}
async function C4(a) {
  const { data: n, width: l, height: s } = R4(a), o = document.createElement("canvas");
  o.width = l, o.height = s;
  const f = o.getContext("2d");
  if (!f) throw new Error("2d context unavailable");
  f.putImageData(new ImageData(n, l, s), 0, 0);
  const d = await new Promise(
    (h) => o.toBlob(h, "image/png")
  );
  if (!d) throw new Error("Failed to encode displacement map");
  return URL.createObjectURL(d);
}
function _4({
  id: a,
  mapUrl: n,
  width: l,
  height: s,
  scale: o,
  aberration: f,
  frost: d
}) {
  const h = Math.ceil(o + f + 4), m = h / Math.max(1, l) * 100, g = h / Math.max(1, s) * 100, y = `x="-${m.toFixed(3)}%" y="-${g.toFixed(3)}%" width="${(100 + 2 * m).toFixed(3)}%" height="${(100 + 2 * g).toFixed(3)}%"`, p = `<feImage href="${n}" xlink:href="${n}" x="0" y="0" width="${l}" height="${s}" result="map" preserveAspectRatio="none"/>`, b = (M, T) => `<feDisplacementMap in="SourceGraphic" in2="map" scale="${M}" xChannelSelector="R" yChannelSelector="G" result="${T}"/>`, S = f <= 0 ? `${b(o, "rgb")}` : `${b(o + f, "dispR")}
  <feColorMatrix in="dispR" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red"/>
  ${b(o, "dispG")}
  <feColorMatrix in="dispG" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="green"/>
  ${b(Math.max(0, o - f), "dispB")}
  <feColorMatrix in="dispB" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue"/>
  <feBlend in="red" in2="green" mode="screen" result="rg"/>
  <feBlend in="rg" in2="blue" mode="screen" result="rgb"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="0" height="0" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden"><filter id="${a}" color-interpolation-filters="sRGB" ${y}>
  ${p}
  ${S}
  <feGaussianBlur in="rgb" stdDeviation="${d}"/>
</filter></svg>`;
}
const kb = "bg-[#0A2454] text-white border border-white/22 hover:bg-[#0E2E69] transition-colors", r0 = "bg-[#071120]/82 text-white border border-[#B7C7E6]/24 hover:bg-[#0C1D38]/90 transition-colors", z4 = "bg-[#071120]/75 text-[#B7C7E6] border border-[#B7C7E6]/18 hover:text-white hover:bg-[#0C1D38]/85 transition-colors", Lb = {
  backgroundColor: "rgba(3, 9, 20, 0.58)",
  border: "1px solid rgba(183, 199, 230, 0.22)",
  boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 14px 36px rgba(0, 0, 0, 0.42)"
};
function vo(a) {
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
async function O4(a) {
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
function D4({
  nodes: a,
  className: n,
  radius: l,
  bevelDepth: s,
  scale: o,
  aberration: f,
  frost: d,
  style: h,
  ariaLabel: m,
  ariaLive: g
}) {
  const y = be.useRef(null);
  return be.useLayoutEffect(() => {
    const p = y.current;
    p && a.forEach((b) => p.appendChild(b));
  }, [a]), /* @__PURE__ */ re.jsx(
    Bb,
    {
      radius: l,
      bevelDepth: s,
      scale: o,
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
function N4({ payload: a, label: n }) {
  const l = be.useCallback(async () => {
    await O4(a);
  }, [a]);
  return /* @__PURE__ */ re.jsx(
    I3,
    {
      size: "sm",
      material: "tinted",
      className: r0,
      icon: vo("copy"),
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
function B4() {
  const [a, n] = be.useState("ble"), l = be.useCallback((s) => {
    n(s), window.dispatchEvent(
      new CustomEvent("bitchat:transport-change", { detail: { transport: s } })
    );
  }, []);
  return /* @__PURE__ */ re.jsx(
    m5,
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
function k4({ options: a }) {
  var o;
  const [n, l] = be.useState(((o = a[0]) == null ? void 0 : o.value) ?? "all"), s = be.useCallback((f) => {
    l(f), window.dispatchEvent(
      new CustomEvent("bitchat:filter-change", { detail: { filter: f } })
    );
  }, []);
  return /* @__PURE__ */ re.jsx("div", { className: "bitchat-filter-glass-row", role: "group", "aria-label": "Filter packages by platform", children: a.map((f) => {
    const d = n === f.value;
    return /* @__PURE__ */ re.jsx(
      pc,
      {
        size: "sm",
        material: "tinted",
        "aria-pressed": d,
        className: d ? kb : z4,
        onClick: () => s(f.value),
        children: f.label
      },
      f.value
    );
  }) });
}
function L4({ placeholder: a }) {
  const [n, l] = be.useState(""), s = be.useCallback((o) => {
    l(o), window.dispatchEvent(
      new CustomEvent("bitchat:search-change", { detail: { query: o } })
    );
  }, []);
  return /* @__PURE__ */ re.jsx(
    UM,
    {
      size: "md",
      material: "tinted",
      value: n,
      onValueChange: s,
      placeholder: a,
      "aria-label": "Filter packages by filename, format, or SHA-256",
      clearLabel: "Clear package filter",
      start: vo("search"),
      className: "w-full sm:w-80 bg-[#050D1B]/90 text-white border border-[#B7C7E6]/22",
      inputClassName: "text-white placeholder:text-[#7D93BA]"
    }
  );
}
function U4() {
  const [a, n] = be.useState(!1), l = be.useCallback((s) => {
    const o = document.querySelector(".mobile-nav");
    o && o.classList.toggle("open", s), n(s);
  }, []);
  return be.useEffect(() => {
    const s = document.querySelector(".mobile-nav"), o = () => l(!1), f = (h) => {
      h.key === "Escape" && l(!1);
    }, d = s ? Array.from(s.querySelectorAll("a")) : [];
    return d.forEach((h) => h.addEventListener("click", o)), document.addEventListener("keydown", f), () => {
      d.forEach((h) => h.removeEventListener("click", o)), document.removeEventListener("keydown", f);
    };
  }, [l]), /* @__PURE__ */ re.jsx(
    pc,
    {
      size: "sm",
      material: "tinted",
      className: `${r0} !px-2.5`,
      "aria-label": a ? "Close navigation menu" : "Open navigation menu",
      "aria-expanded": a,
      icon: vo(a ? "close" : "menu"),
      onClick: () => l(!a)
    }
  );
}
function F4() {
  const [a, n] = be.useState(!1);
  be.useEffect(() => {
    const s = () => n(window.scrollY > 360);
    return s(), window.addEventListener("scroll", s, { passive: !0 }), () => window.removeEventListener("scroll", s);
  }, []);
  const l = be.useCallback(() => {
    const s = typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: s ? "auto" : "smooth" });
  }, []);
  return a ? /* @__PURE__ */ re.jsx(
    Bb,
    {
      radius: 999,
      bevelDepth: 10,
      scale: 24,
      aberration: 0,
      frost: 0.6,
      tint: 0.04,
      style: Lb,
      className: "inline-flex",
      children: /* @__PURE__ */ re.jsx(
        pc,
        {
          size: "md",
          material: "tinted",
          pull: !1,
          className: "bg-transparent text-white !px-3",
          "aria-label": "Back to top",
          icon: vo("chevron-up"),
          onClick: l
        }
      )
    }
  ) : null;
}
function H4() {
  const a = document.querySelector(".site-header .nav-inner");
  if (!a || a.dataset.glassMounted === "true") return;
  a.dataset.glassMounted = "true";
  const n = Array.from(a.childNodes), l = document.createElement("div");
  l.className = "nav-glass-wrapper", a.replaceWith(l), Wv.flushSync(() => {
    yi.createRoot(l).render(
      /* @__PURE__ */ re.jsx(
        D4,
        {
          nodes: n,
          className: "nav-inner nav-glass-bar",
          radius: 999,
          bevelDepth: 12,
          scale: 32,
          aberration: 0,
          frost: 0.8,
          style: Lb
        }
      )
    );
  });
}
function q4() {
  Array.from(document.querySelectorAll("a[data-glass-btn]")).forEach((n) => {
    if (n.dataset.glassMounted === "true") return;
    n.dataset.glassMounted = "true";
    const l = n.getAttribute("href") || "#", s = n.getAttribute("target") || void 0, o = n.getAttribute("rel") || void 0, f = (n.textContent || "").trim(), d = n.dataset.glassVariant || "secondary", h = n.dataset.glassSize || "md", m = n.dataset.glassIcon || void 0, g = m === "arrow-right" || m === "arrow-down" || m === "arrow-up-right" ? "end" : "start", y = n.dataset.glassIconPos || g, p = n.getAttribute("aria-label") || void 0, b = n.dataset.glassFull === "true" ? "w-full" : "", S = d === "primary", M = document.createElement("span");
    M.className = b ? "bitchat-glass-slot bitchat-glass-slot--full" : "bitchat-glass-slot", n.replaceWith(M), yi.createRoot(M).render(
      /* @__PURE__ */ re.jsx(be.StrictMode, { children: /* @__PURE__ */ re.jsx(
        pc,
        {
          asChild: !0,
          size: h,
          material: "tinted",
          pull: h === "lg",
          className: `${S ? kb : r0} ${b}`.trim(),
          icon: vo(m),
          iconPosition: y,
          children: /* @__PURE__ */ re.jsx("a", { href: l, target: s, rel: o, "aria-label": p, children: f })
        }
      ) })
    );
  });
}
function G4() {
  Array.from(document.querySelectorAll("button[data-glass-copy]")).forEach((n) => {
    if (n.dataset.glassMounted === "true") return;
    n.dataset.glassMounted = "true";
    const l = n.dataset.glassCopy || "", s = (n.textContent || "Copy").trim(), o = document.createElement("span");
    o.className = "bitchat-glass-slot", n.replaceWith(o), yi.createRoot(o).render(
      /* @__PURE__ */ re.jsx(be.StrictMode, { children: /* @__PURE__ */ re.jsx(N4, { payload: l, label: s }) })
    );
  });
}
function j4() {
  const a = document.getElementById("bitchat-transport-tabs-root");
  !a || a.dataset.glassMounted === "true" || (a.dataset.glassMounted = "true", yi.createRoot(a).render(
    /* @__PURE__ */ re.jsx(be.StrictMode, { children: /* @__PURE__ */ re.jsx(B4, {}) })
  ));
}
function X4() {
  Array.from(document.querySelectorAll("[data-glass-filter-group]")).forEach((n) => {
    if (n.dataset.glassMounted === "true") return;
    n.dataset.glassMounted = "true";
    const l = Array.from(
      n.querySelectorAll("button[data-filter]")
    ).map((s) => ({
      value: s.dataset.filter || "all",
      label: (s.textContent || "").trim()
    }));
    l.length !== 0 && yi.createRoot(n).render(
      /* @__PURE__ */ re.jsx(be.StrictMode, { children: /* @__PURE__ */ re.jsx(k4, { options: l }) })
    );
  });
}
function Y4() {
  const a = document.getElementById("pkg-search");
  if (!a || a.dataset.glassMounted === "true") return;
  a.dataset.glassMounted = "true";
  const n = a.placeholder || "Filter filename, format, or SHA-256…", l = document.createElement("div");
  l.className = "bitchat-glass-search-slot", a.replaceWith(l), yi.createRoot(l).render(
    /* @__PURE__ */ re.jsx(be.StrictMode, { children: /* @__PURE__ */ re.jsx(L4, { placeholder: n }) })
  );
}
function V4() {
  const a = document.querySelector("[data-glass-menu-toggle]");
  !a || a.dataset.glassMounted === "true" || (a.dataset.glassMounted = "true", yi.createRoot(a).render(
    /* @__PURE__ */ re.jsx(be.StrictMode, { children: /* @__PURE__ */ re.jsx(U4, {}) })
  ));
}
function P4() {
  const a = document.querySelector("[data-glass-back-top]");
  !a || a.dataset.glassMounted === "true" || (a.dataset.glassMounted = "true", yi.createRoot(a).render(
    /* @__PURE__ */ re.jsx(be.StrictMode, { children: /* @__PURE__ */ re.jsx(F4, {}) })
  ));
}
function I4() {
  if (document.getElementById("bitchat-antigravity-bg")) return;
  const a = document.createElement("div");
  a.id = "bitchat-antigravity-bg", a.setAttribute("aria-hidden", "true"), document.body.prepend(a), yi.createRoot(a).render(
    /* @__PURE__ */ re.jsx(be.StrictMode, { children: /* @__PURE__ */ re.jsx(
      T5,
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
function Z4() {
  const a = document.querySelector(".hero-schematic");
  if (!a) return;
  const n = document.createElement("div");
  n.className = "hero-ball", n.setAttribute("aria-label", "Decorative interactive crystal sphere"), a.replaceWith(n), yi.createRoot(n).render(
    /* @__PURE__ */ re.jsx(be.StrictMode, { children: /* @__PURE__ */ re.jsx(
      fA,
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
function Q4() {
  const a = document.getElementById("bitchat-particle-text");
  !a || a.dataset.glassMounted === "true" || (a.dataset.glassMounted = "true", yi.createRoot(a).render(
    /* @__PURE__ */ re.jsx(be.StrictMode, { children: /* @__PURE__ */ re.jsx(
      wA,
      {
        text: "BitChat RustPy",
        particleSize: 2,
        density: 2,
        color: "#00e1ff",
        highlightColor: "#ffffff",
        highlightMode: "motion",
        shape: "circle",
        intro: "spiral",
        scatter: 240,
        gatherDuration: 2400,
        stagger: 690,
        clickBurst: !0,
        burstStrength: 1.7,
        pointerRepel: 40,
        repelRadius: 150,
        idleDrift: 1.3,
        trigger: "hover",
        fontSize: "clamp(3.5rem, 11vw, 8.5rem)",
        fontWeight: 800,
        fontFamily: "inherit",
        glow: !0
      }
    ) })
  ));
}
function Kv() {
  I4(), Z4(), Q4(), H4(), q4(), G4(), j4(), X4(), Y4(), V4(), P4();
}
document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", Kv) : Kv();
