var V2 = Object.defineProperty;
var Q2 = (a, i, s) => i in a ? V2(a, i, { enumerable: !0, configurable: !0, writable: !0, value: s }) : a[i] = s;
var Un = (a, i, s) => Q2(a, typeof i != "symbol" ? i + "" : i, s);
var gd = { exports: {} }, Ur = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Sp;
function Z2() {
  if (Sp) return Ur;
  Sp = 1;
  var a = Symbol.for("react.transitional.element"), i = Symbol.for("react.fragment");
  function s(u, c, f) {
    var d = null;
    if (f !== void 0 && (d = "" + f), c.key !== void 0 && (d = "" + c.key), "key" in c) {
      f = {};
      for (var m in c)
        m !== "key" && (f[m] = c[m]);
    } else f = c;
    return c = f.ref, {
      $$typeof: a,
      type: u,
      key: d,
      ref: c !== void 0 ? c : null,
      props: f
    };
  }
  return Ur.Fragment = i, Ur.jsx = s, Ur.jsxs = s, Ur;
}
var Ep;
function K2() {
  return Ep || (Ep = 1, gd.exports = Z2()), gd.exports;
}
var le = K2(), pd = { exports: {} }, lt = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Mp;
function W2() {
  if (Mp) return lt;
  Mp = 1;
  var a = Symbol.for("react.transitional.element"), i = Symbol.for("react.portal"), s = Symbol.for("react.fragment"), u = Symbol.for("react.strict_mode"), c = Symbol.for("react.profiler"), f = Symbol.for("react.consumer"), d = Symbol.for("react.context"), m = Symbol.for("react.forward_ref"), g = Symbol.for("react.suspense"), p = Symbol.for("react.memo"), b = Symbol.for("react.lazy"), v = Symbol.for("react.activity"), w = Symbol.for("react.view_transition"), z = Symbol.iterator;
  function R(T) {
    return T === null || typeof T != "object" ? null : (T = z && T[z] || T["@@iterator"], typeof T == "function" ? T : null);
  }
  var C = {
    isMounted: function() {
      return !1;
    },
    enqueueForceUpdate: function() {
    },
    enqueueReplaceState: function() {
    },
    enqueueSetState: function() {
    }
  }, E = Object.assign, _ = {};
  function M(T, W, N) {
    this.props = T, this.context = W, this.refs = _, this.updater = N || C;
  }
  M.prototype.isReactComponent = {}, M.prototype.setState = function(T, W) {
    if (typeof T != "object" && typeof T != "function" && T != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, T, W, "setState");
  }, M.prototype.forceUpdate = function(T) {
    this.updater.enqueueForceUpdate(this, T, "forceUpdate");
  };
  function B() {
  }
  B.prototype = M.prototype;
  function D(T, W, N) {
    this.props = T, this.context = W, this.refs = _, this.updater = N || C;
  }
  var U = D.prototype = new B();
  U.constructor = D, E(U, M.prototype), U.isPureReactComponent = !0;
  var te = Array.isArray;
  function J() {
  }
  var G = { H: null, A: null, T: null, S: null }, pe = Object.prototype.hasOwnProperty;
  function Ee(T, W, N) {
    var me = N.ref;
    return {
      $$typeof: a,
      type: T,
      key: W,
      ref: me !== void 0 ? me : null,
      props: N
    };
  }
  function ee(T, W) {
    return Ee(T.type, W, T.props);
  }
  function F(T) {
    return typeof T == "object" && T !== null && T.$$typeof === a;
  }
  function P(T) {
    var W = { "=": "=0", ":": "=2" };
    return "$" + T.replace(/[=:]/g, function(N) {
      return W[N];
    });
  }
  var V = /\/+/g;
  function ne(T, W) {
    return typeof T == "object" && T !== null && T.key != null ? P("" + T.key) : W.toString(36);
  }
  function L(T) {
    switch (T.status) {
      case "fulfilled":
        return T.value;
      case "rejected":
        throw T.reason;
      default:
        switch (typeof T.status == "string" ? T.then(J, J) : (T.status = "pending", T.then(
          function(W) {
            T.status === "pending" && (T.status = "fulfilled", T.value = W);
          },
          function(W) {
            T.status === "pending" && (T.status = "rejected", T.reason = W);
          }
        )), T.status) {
          case "fulfilled":
            return T.value;
          case "rejected":
            throw T.reason;
        }
    }
    throw T;
  }
  function Y(T, W, N, me, Me) {
    var Te = typeof T;
    (Te === "undefined" || Te === "boolean") && (T = null);
    var Ne = !1;
    if (T === null) Ne = !0;
    else
      switch (Te) {
        case "bigint":
        case "string":
        case "number":
          Ne = !0;
          break;
        case "object":
          switch (T.$$typeof) {
            case a:
            case i:
              Ne = !0;
              break;
            case b:
              return Ne = T._init, Y(
                Ne(T._payload),
                W,
                N,
                me,
                Me
              );
          }
      }
    if (Ne)
      return Me = Me(T), Ne = me === "" ? "." + ne(T, 0) : me, te(Me) ? (N = "", Ne != null && (N = Ne.replace(V, "$&/") + "/"), Y(Me, W, N, "", function(At) {
        return At;
      })) : Me != null && (F(Me) && (Me = ee(
        Me,
        N + (Me.key == null || T && T.key === Me.key ? "" : ("" + Me.key).replace(
          V,
          "$&/"
        ) + "/") + Ne
      )), W.push(Me)), 1;
    Ne = 0;
    var he = me === "" ? "." : me + ":";
    if (te(T))
      for (var Re = 0; Re < T.length; Re++)
        me = T[Re], Te = he + ne(me, Re), Ne += Y(
          me,
          W,
          N,
          Te,
          Me
        );
    else if (Re = R(T), typeof Re == "function")
      for (T = Re.call(T), Re = 0; !(me = T.next()).done; )
        me = me.value, Te = he + ne(me, Re++), Ne += Y(
          me,
          W,
          N,
          Te,
          Me
        );
    else if (Te === "object") {
      if (typeof T.then == "function")
        return Y(
          L(T),
          W,
          N,
          me,
          Me
        );
      throw W = String(T), Error(
        "Objects are not valid as a React child (found: " + (W === "[object Object]" ? "object with keys {" + Object.keys(T).join(", ") + "}" : W) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return Ne;
  }
  function ae(T, W, N) {
    if (T == null) return T;
    var me = [], Me = 0;
    return Y(T, me, "", "", function(Te) {
      return W.call(N, Te, Me++);
    }), me;
  }
  function oe(T) {
    if (T._status === -1) {
      var W = T._result, N = W();
      N.then(
        function(me) {
          (T._status === 0 || T._status === -1) && (T._status = 1, T._result = me, N.status === void 0 && (N.status = "fulfilled", N.value = me));
        },
        function(me) {
          (T._status === 0 || T._status === -1) && (T._status = 2, T._result = me, N.status === void 0 && (N.status = "rejected", N.reason = me));
        }
      ), T._status === -1 && (T._status = 0, T._result = N);
    }
    if (T._status === 1) return T._result.default;
    throw T._result;
  }
  var re = typeof reportError == "function" ? reportError : function(T) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var W = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof T == "object" && T !== null && typeof T.message == "string" ? String(T.message) : String(T),
        error: T
      });
      if (!window.dispatchEvent(W)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", T);
      return;
    }
    console.error(T);
  };
  function Qe(T) {
    var W = G.T, N = {};
    N.types = W !== null ? W.types : null, G.T = N;
    try {
      var me = T(), Me = G.S;
      Me !== null && Me(N, me), typeof me == "object" && me !== null && typeof me.then == "function" && me.then(J, re);
    } catch (Te) {
      re(Te);
    } finally {
      W !== null && N.types !== null && (W.types = N.types), G.T = W;
    }
  }
  function Ze(T) {
    var W = G.T;
    if (W !== null) {
      var N = W.types;
      N === null ? W.types = [T] : N.indexOf(T) === -1 && N.push(T);
    } else Qe(Ze.bind(null, T));
  }
  var Se = {
    map: ae,
    forEach: function(T, W, N) {
      ae(
        T,
        function() {
          W.apply(this, arguments);
        },
        N
      );
    },
    count: function(T) {
      var W = 0;
      return ae(T, function() {
        W++;
      }), W;
    },
    toArray: function(T) {
      return ae(T, function(W) {
        return W;
      }) || [];
    },
    only: function(T) {
      if (!F(T))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return T;
    }
  };
  return lt.Activity = v, lt.Children = Se, lt.Component = M, lt.Fragment = s, lt.Profiler = c, lt.PureComponent = D, lt.StrictMode = u, lt.Suspense = g, lt.ViewTransition = w, lt.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = G, lt.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(T) {
      return G.H.useMemoCache(T);
    }
  }, lt.addTransitionType = Ze, lt.cache = function(T) {
    return function() {
      return T.apply(null, arguments);
    };
  }, lt.cacheSignal = function() {
    return null;
  }, lt.cloneElement = function(T, W, N) {
    if (T == null)
      throw Error(
        "The argument must be a React element, but you passed " + T + "."
      );
    var me = E({}, T.props), Me = T.key;
    if (W != null)
      for (Te in W.key !== void 0 && (Me = "" + W.key), W)
        !pe.call(W, Te) || Te === "key" || Te === "__self" || Te === "__source" || Te === "ref" && W.ref === void 0 || (me[Te] = W[Te]);
    var Te = arguments.length - 2;
    if (Te === 1) me.children = N;
    else if (1 < Te) {
      for (var Ne = Array(Te), he = 0; he < Te; he++)
        Ne[he] = arguments[he + 2];
      me.children = Ne;
    }
    return Ee(T.type, Me, me);
  }, lt.createContext = function(T) {
    return T = {
      $$typeof: d,
      _currentValue: T,
      _currentValue2: T,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, T.Provider = T, T.Consumer = {
      $$typeof: f,
      _context: T
    }, T;
  }, lt.createElement = function(T, W, N) {
    var me, Me = {}, Te = null;
    if (W != null)
      for (me in W.key !== void 0 && (Te = "" + W.key), W)
        pe.call(W, me) && me !== "key" && me !== "__self" && me !== "__source" && (Me[me] = W[me]);
    var Ne = arguments.length - 2;
    if (Ne === 1) Me.children = N;
    else if (1 < Ne) {
      for (var he = Array(Ne), Re = 0; Re < Ne; Re++)
        he[Re] = arguments[Re + 2];
      Me.children = he;
    }
    if (T && T.defaultProps)
      for (me in Ne = T.defaultProps, Ne)
        Me[me] === void 0 && (Me[me] = Ne[me]);
    return Ee(T, Te, Me);
  }, lt.createRef = function() {
    return { current: null };
  }, lt.forwardRef = function(T) {
    return { $$typeof: m, render: T };
  }, lt.isValidElement = F, lt.lazy = function(T) {
    return {
      $$typeof: b,
      _payload: { _status: -1, _result: T },
      _init: oe
    };
  }, lt.memo = function(T, W) {
    return {
      $$typeof: p,
      type: T,
      compare: W === void 0 ? null : W
    };
  }, lt.startTransition = Qe, lt.unstable_useCacheRefresh = function() {
    return G.H.useCacheRefresh();
  }, lt.use = function(T) {
    return G.H.use(T);
  }, lt.useActionState = function(T, W, N) {
    return G.H.useActionState(T, W, N);
  }, lt.useCallback = function(T, W) {
    return G.H.useCallback(T, W);
  }, lt.useContext = function(T) {
    return G.H.useContext(T);
  }, lt.useDebugValue = function() {
  }, lt.useDeferredValue = function(T, W) {
    return G.H.useDeferredValue(T, W);
  }, lt.useEffect = function(T, W) {
    return G.H.useEffect(T, W);
  }, lt.useEffectEvent = function(T) {
    return G.H.useEffectEvent(T);
  }, lt.useId = function() {
    return G.H.useId();
  }, lt.useImperativeHandle = function(T, W, N) {
    return G.H.useImperativeHandle(T, W, N);
  }, lt.useInsertionEffect = function(T, W) {
    return G.H.useInsertionEffect(T, W);
  }, lt.useLayoutEffect = function(T, W) {
    return G.H.useLayoutEffect(T, W);
  }, lt.useMemo = function(T, W) {
    return G.H.useMemo(T, W);
  }, lt.useOptimistic = function(T, W) {
    return G.H.useOptimistic(T, W);
  }, lt.useReducer = function(T, W, N) {
    return G.H.useReducer(T, W, N);
  }, lt.useRef = function(T) {
    return G.H.useRef(T);
  }, lt.useState = function(T) {
    return G.H.useState(T);
  }, lt.useSyncExternalStore = function(T, W, N) {
    return G.H.useSyncExternalStore(
      T,
      W,
      N
    );
  }, lt.useTransition = function() {
    return G.H.useTransition();
  }, lt.version = "19.3.1", lt;
}
var Tp;
function lh() {
  return Tp || (Tp = 1, pd.exports = W2()), pd.exports;
}
var ge = lh(), vd = { exports: {} }, ca = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Ap;
function J2() {
  if (Ap) return ca;
  Ap = 1;
  var a = lh();
  function i(b) {
    var v = "https://react.dev/errors/" + b;
    if (1 < arguments.length) {
      v += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var w = 2; w < arguments.length; w++)
        v += "&args[]=" + encodeURIComponent(arguments[w]);
    }
    return "Minified React error #" + b + "; visit " + v + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function s() {
  }
  var u = {
    d: {
      f: s,
      r: function() {
        throw Error(i(522));
      },
      D: s,
      C: s,
      L: s,
      m: s,
      X: s,
      S: s,
      M: s
    },
    p: 0,
    findDOMNode: null
  }, c = Symbol.for("react.portal"), f = Symbol.for("react.recoverable"), d = Symbol.for("react.optimistic_key");
  function m(b, v, w) {
    var z = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: c,
      key: z == null ? null : z === d ? d : "" + z,
      children: b,
      containerInfo: v,
      implementation: w
    };
  }
  var g = a.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function p(b, v) {
    if (b === "font") return "";
    if (typeof v == "string")
      return v === "use-credentials" ? v : "";
  }
  return ca.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = u, ca.browser = function(b) {
    return { $$typeof: f, _reason: b };
  }, ca.createPortal = function(b, v) {
    var w = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!v || v.nodeType !== 1 && v.nodeType !== 9 && v.nodeType !== 11)
      throw Error(i(299));
    return m(b, v, null, w);
  }, ca.flushSync = function(b) {
    var v = g.T, w = u.p;
    try {
      if (g.T = null, u.p = 2, b) return b();
    } finally {
      g.T = v, u.p = w, u.d.f();
    }
  }, ca.preconnect = function(b, v) {
    typeof b == "string" && (v ? (v = v.crossOrigin, v = typeof v == "string" ? v === "use-credentials" ? v : "" : void 0) : v = null, u.d.C(b, v));
  }, ca.prefetchDNS = function(b) {
    typeof b == "string" && u.d.D(b);
  }, ca.preinit = function(b, v) {
    if (typeof b == "string" && v && typeof v.as == "string") {
      var w = v.as, z = p(w, v.crossOrigin), R = typeof v.integrity == "string" ? v.integrity : void 0, C = typeof v.fetchPriority == "string" ? v.fetchPriority : void 0;
      w === "style" ? u.d.S(
        b,
        typeof v.precedence == "string" ? v.precedence : void 0,
        {
          crossOrigin: z,
          integrity: R,
          fetchPriority: C
        }
      ) : w === "script" && u.d.X(b, {
        crossOrigin: z,
        integrity: R,
        fetchPriority: C,
        nonce: typeof v.nonce == "string" ? v.nonce : void 0
      });
    }
  }, ca.preinitModule = function(b, v) {
    if (typeof b == "string")
      if (typeof v == "object" && v !== null) {
        if (v.as == null || v.as === "script") {
          var w = p(
            v.as,
            v.crossOrigin
          );
          u.d.M(b, {
            crossOrigin: w,
            integrity: typeof v.integrity == "string" ? v.integrity : void 0,
            nonce: typeof v.nonce == "string" ? v.nonce : void 0,
            fetchPriority: typeof v.fetchPriority == "string" ? v.fetchPriority : void 0
          });
        }
      } else v == null && u.d.M(b);
  }, ca.preload = function(b, v) {
    if (typeof b == "string" && typeof v == "object" && v !== null && typeof v.as == "string") {
      var w = v.as, z = p(w, v.crossOrigin);
      u.d.L(b, w, {
        crossOrigin: z,
        integrity: typeof v.integrity == "string" ? v.integrity : void 0,
        nonce: typeof v.nonce == "string" ? v.nonce : void 0,
        type: typeof v.type == "string" ? v.type : void 0,
        fetchPriority: typeof v.fetchPriority == "string" ? v.fetchPriority : void 0,
        referrerPolicy: typeof v.referrerPolicy == "string" ? v.referrerPolicy : void 0,
        imageSrcSet: typeof v.imageSrcSet == "string" ? v.imageSrcSet : void 0,
        imageSizes: typeof v.imageSizes == "string" ? v.imageSizes : void 0,
        media: typeof v.media == "string" ? v.media : void 0
      });
    }
  }, ca.preloadModule = function(b, v) {
    if (typeof b == "string")
      if (v) {
        var w = p(v.as, v.crossOrigin);
        u.d.m(b, {
          as: typeof v.as == "string" && v.as !== "script" ? v.as : void 0,
          crossOrigin: w,
          integrity: typeof v.integrity == "string" ? v.integrity : void 0,
          nonce: typeof v.nonce == "string" ? v.nonce : void 0,
          fetchPriority: typeof v.fetchPriority == "string" ? v.fetchPriority : void 0
        });
      } else u.d.m(b);
  }, ca.requestFormReset = function(b) {
    u.d.r(b);
  }, ca.unstable_batchedUpdates = function(b, v) {
    return b(v);
  }, ca.useFormState = function(b, v, w) {
    return g.H.useFormState(b, v, w);
  }, ca.useFormStatus = function() {
    return g.H.useHostTransitionStatus();
  }, ca.version = "19.3.1", ca;
}
var Rp;
function jv() {
  if (Rp) return vd.exports;
  Rp = 1;
  function a() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (i) {
        console.error(i);
      }
  }
  return a(), vd.exports = J2(), vd.exports;
}
var qv = jv(), bd = { exports: {} }, Hr = {}, yd = { exports: {} }, xd = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Cp;
function $2() {
  return Cp || (Cp = 1, (function(a) {
    function i(L, Y) {
      var ae = L.length;
      L.push(Y);
      e: for (; 0 < ae; ) {
        var oe = ae - 1 >>> 1, re = L[oe];
        if (0 < c(re, Y))
          L[oe] = Y, L[ae] = re, ae = oe;
        else break e;
      }
    }
    function s(L) {
      return L.length === 0 ? null : L[0];
    }
    function u(L) {
      if (L.length === 0) return null;
      var Y = L[0], ae = L.pop();
      if (ae !== Y) {
        L[0] = ae;
        e: for (var oe = 0, re = L.length, Qe = re >>> 1; oe < Qe; ) {
          var Ze = 2 * (oe + 1) - 1, Se = L[Ze], T = Ze + 1, W = L[T];
          if (0 > c(Se, ae))
            T < re && 0 > c(W, Se) ? (L[oe] = W, L[T] = ae, oe = T) : (L[oe] = Se, L[Ze] = ae, oe = Ze);
          else if (T < re && 0 > c(W, ae))
            L[oe] = W, L[T] = ae, oe = T;
          else break e;
        }
      }
      return Y;
    }
    function c(L, Y) {
      var ae = L.sortIndex - Y.sortIndex;
      return ae !== 0 ? ae : L.id - Y.id;
    }
    if (a.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
      var f = performance;
      a.unstable_now = function() {
        return f.now();
      };
    } else {
      var d = Date, m = d.now();
      a.unstable_now = function() {
        return d.now() - m;
      };
    }
    var g = [], p = [], b = 1, v = null, w = 3, z = !1, R = !1, C = !1, E = !1, _ = typeof setTimeout == "function" ? setTimeout : null, M = typeof clearTimeout == "function" ? clearTimeout : null, B = typeof setImmediate < "u" ? setImmediate : null;
    function D(L) {
      for (var Y = s(p); Y !== null; ) {
        if (Y.callback === null) u(p);
        else if (Y.startTime <= L)
          u(p), Y.sortIndex = Y.expirationTime, i(g, Y);
        else break;
        Y = s(p);
      }
    }
    function U(L) {
      if (C = !1, D(L), !R)
        if (s(g) !== null)
          R = !0, te || (te = !0, F());
        else {
          var Y = s(p);
          Y !== null && ne(U, Y.startTime - L);
        }
    }
    var te = !1, J = -1, G = 5, pe = -1;
    function Ee() {
      return E ? !0 : !(a.unstable_now() - pe < G);
    }
    function ee() {
      if (E = !1, te) {
        var L = a.unstable_now();
        pe = L;
        var Y = !0;
        try {
          e: {
            R = !1, C && (C = !1, M(J), J = -1), z = !0;
            var ae = w;
            try {
              t: {
                for (D(L), v = s(g); v !== null && !(v.expirationTime > L && Ee()); ) {
                  var oe = v.callback;
                  if (typeof oe == "function") {
                    v.callback = null, w = v.priorityLevel;
                    var re = oe(
                      v.expirationTime <= L
                    );
                    if (L = a.unstable_now(), typeof re == "function") {
                      v.callback = re, D(L), Y = !0;
                      break t;
                    }
                    v === s(g) && u(g), D(L);
                  } else u(g);
                  v = s(g);
                }
                if (v !== null) Y = !0;
                else {
                  var Qe = s(p);
                  Qe !== null && ne(
                    U,
                    Qe.startTime - L
                  ), Y = !1;
                }
              }
              break e;
            } finally {
              v = null, w = ae, z = !1;
            }
            Y = void 0;
          }
        } finally {
          Y ? F() : te = !1;
        }
      }
    }
    var F;
    if (typeof B == "function")
      F = function() {
        B(ee);
      };
    else if (typeof MessageChannel < "u") {
      var P = new MessageChannel(), V = P.port2;
      P.port1.onmessage = ee, F = function() {
        V.postMessage(null);
      };
    } else
      F = function() {
        _(ee, 0);
      };
    function ne(L, Y) {
      J = _(function() {
        L(a.unstable_now());
      }, Y);
    }
    a.unstable_IdlePriority = 5, a.unstable_ImmediatePriority = 1, a.unstable_LowPriority = 4, a.unstable_NormalPriority = 3, a.unstable_Profiling = null, a.unstable_UserBlockingPriority = 2, a.unstable_cancelCallback = function(L) {
      L.callback = null;
    }, a.unstable_forceFrameRate = function(L) {
      0 > L || 125 < L ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : G = 0 < L ? Math.floor(1e3 / L) : 5;
    }, a.unstable_getCurrentPriorityLevel = function() {
      return w;
    }, a.unstable_next = function(L) {
      switch (w) {
        case 1:
        case 2:
        case 3:
          var Y = 3;
          break;
        default:
          Y = w;
      }
      var ae = w;
      w = Y;
      try {
        return L();
      } finally {
        w = ae;
      }
    }, a.unstable_requestPaint = function() {
      E = !0;
    }, a.unstable_runWithPriority = function(L, Y) {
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
      var ae = w;
      w = L;
      try {
        return Y();
      } finally {
        w = ae;
      }
    }, a.unstable_scheduleCallback = function(L, Y, ae) {
      var oe = a.unstable_now();
      switch (typeof ae == "object" && ae !== null ? (ae = ae.delay, ae = typeof ae == "number" && 0 < ae ? oe + ae : oe) : ae = oe, L) {
        case 1:
          var re = -1;
          break;
        case 2:
          re = 250;
          break;
        case 5:
          re = 1073741823;
          break;
        case 4:
          re = 1e4;
          break;
        default:
          re = 5e3;
      }
      return re = ae + re, L = {
        id: b++,
        callback: Y,
        priorityLevel: L,
        startTime: ae,
        expirationTime: re,
        sortIndex: -1
      }, ae > oe ? (L.sortIndex = ae, i(p, L), s(g) === null && L === s(p) && (C ? (M(J), J = -1) : C = !0, ne(U, ae - oe))) : (L.sortIndex = re, i(g, L), R || z || (R = !0, te || (te = !0, F()))), L;
    }, a.unstable_shouldYield = Ee, a.unstable_wrapCallback = function(L) {
      var Y = w;
      return function() {
        var ae = w;
        w = Y;
        try {
          return L.apply(this, arguments);
        } finally {
          w = ae;
        }
      };
    };
  })(xd)), xd;
}
var zp;
function I2() {
  return zp || (zp = 1, yd.exports = $2()), yd.exports;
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
var Op;
function P2() {
  if (Op) return Hr;
  Op = 1;
  var a = I2(), i = lh(), s = jv();
  function u(e) {
    var t = "https://react.dev/errors/" + e;
    if (1 < arguments.length) {
      t += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var n = 2; n < arguments.length; n++)
        t += "&args[]=" + encodeURIComponent(arguments[n]);
    }
    return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function c(e) {
    return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
  }
  function f(e) {
    for (var t = e, n = t; n && !n.alternate; )
      t = n, (t.flags & 4098) !== 0 && (e = t.return), n = t.return;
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
  function m(e) {
    if (e.tag === 31) {
      var t = e.memoizedState;
      if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function g(e) {
    if (f(e) !== e)
      throw Error(u(188));
  }
  function p(e) {
    var t = e.alternate;
    if (!t) {
      if (t = f(e), t === null) throw Error(u(188));
      return t !== e ? null : e;
    }
    for (var n = e, l = t; ; ) {
      var o = n.return;
      if (o === null) break;
      var r = o.alternate;
      if (r === null) {
        if (l = o.return, l !== null) {
          n = l;
          continue;
        }
        break;
      }
      if (o.child === r.child) {
        for (r = o.child; r; ) {
          if (r === n) return g(o), e;
          if (r === l) return g(o), t;
          r = r.sibling;
        }
        throw Error(u(188));
      }
      if (n.return !== l.return) n = o, l = r;
      else {
        for (var h = !1, y = o.child; y; ) {
          if (y === n) {
            h = !0, n = o, l = r;
            break;
          }
          if (y === l) {
            h = !0, l = o, n = r;
            break;
          }
          y = y.sibling;
        }
        if (!h) {
          for (y = r.child; y; ) {
            if (y === n) {
              h = !0, n = r, l = o;
              break;
            }
            if (y === l) {
              h = !0, l = r, n = o;
              break;
            }
            y = y.sibling;
          }
          if (!h) throw Error(u(189));
        }
      }
      if (n.alternate !== l) throw Error(u(190));
    }
    if (n.tag !== 3) throw Error(u(188));
    return n.stateNode.current === n ? e : t;
  }
  function b(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e;
    for (e = e.child; e !== null; ) {
      if (t = b(e), t !== null) return t;
      e = e.sibling;
    }
    return null;
  }
  function v(e, t, n, l, o, r) {
    for (; e !== null; ) {
      if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && n(e, l, o, r) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && v(
        e.child,
        t,
        n,
        l,
        o,
        r
      ))
        return !0;
      e = e.sibling;
    }
    return !1;
  }
  function w(e) {
    for (e = e.return; e !== null; ) {
      if (e.tag === 3 || e.tag === 5 || e.tag === 27) return e;
      e = e.return;
    }
    return null;
  }
  function z(e) {
    var t = !1;
    for (e = e.return; e !== null && (e.tag === 4 && (t = !0), !(e.tag === 3 || e.tag === 5 || e.tag === 27)); )
      e = e.return;
    return t;
  }
  function R(e) {
    var t = [null, null], n = w(e);
    return n === null || C(
      t,
      e,
      n.child,
      { foundSelf: !1 }
    ), t;
  }
  function C(e, t, n, l) {
    for (; n !== null; ) {
      if (n === t) l.foundSelf = !0;
      else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
        if (l.foundSelf) return e[1] = n, !0;
        e[0] = n;
      } else if ((n.tag !== 22 || n.memoizedState === null) && C(
        e,
        t,
        n.child,
        l
      ))
        return !0;
      n = n.sibling;
    }
    return !1;
  }
  function E(e) {
    switch (e.tag) {
      case 5:
      case 27:
      case 6:
        return e.stateNode;
      case 3:
        return e.stateNode.containerInfo;
      default:
        throw Error(u(559));
    }
  }
  var _ = null, M = null;
  function B(e, t, n) {
    return e === n ? !0 : e === t ? (_ = e, !0) : !1;
  }
  function D(e, t, n) {
    return e === n ? (M = e, !1) : e === t ? (M !== null && (_ = e), !0) : !1;
  }
  function U(e) {
    if (e === null) return null;
    do
      e = e === null ? null : e.return;
    while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
    return e || null;
  }
  function te(e, t, n) {
    for (var l = 0, o = e; o; o = n(o)) l++;
    o = 0;
    for (var r = t; r; r = n(r)) o++;
    for (; 0 < l - o; ) e = n(e), l--;
    for (; 0 < o - l; ) t = n(t), o--;
    for (; l--; ) {
      if (e === t || t !== null && e === t.alternate)
        return e;
      e = n(e), t = n(t);
    }
    return null;
  }
  var J = Object.assign, G = Symbol.for("react.element"), pe = Symbol.for("react.transitional.element"), Ee = Symbol.for("react.portal"), ee = Symbol.for("react.fragment"), F = Symbol.for("react.strict_mode"), P = Symbol.for("react.profiler"), V = Symbol.for("react.consumer"), ne = Symbol.for("react.context"), L = Symbol.for("react.forward_ref"), Y = Symbol.for("react.suspense"), ae = Symbol.for("react.suspense_list"), oe = Symbol.for("react.memo"), re = Symbol.for("react.lazy"), Qe = Symbol.for("react.activity"), Ze = Symbol.for("react.legacy_hidden"), Se = Symbol.for("react.memo_cache_sentinel"), T = Symbol.for("react.view_transition"), W = Symbol.for("react.recoverable"), N = Symbol.iterator;
  function me(e) {
    return e === null || typeof e != "object" ? null : (e = N && e[N] || e["@@iterator"], typeof e == "function" ? e : null);
  }
  var Me = Symbol.for("react.client.reference");
  function Te(e) {
    if (e == null) return null;
    if (typeof e == "function")
      return e.$$typeof === Me ? null : e.displayName || e.name || null;
    if (typeof e == "string") return e;
    switch (e) {
      case ee:
        return "Fragment";
      case P:
        return "Profiler";
      case F:
        return "StrictMode";
      case Y:
        return "Suspense";
      case ae:
        return "SuspenseList";
      case Qe:
        return "Activity";
      case T:
        return "ViewTransition";
    }
    if (typeof e == "object")
      switch (e.$$typeof) {
        case Ee:
          return "Portal";
        case ne:
          return e.displayName || "Context";
        case V:
          return (e._context.displayName || "Context") + ".Consumer";
        case L:
          var t = e.render;
          return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
        case oe:
          return t = e.displayName || null, t !== null ? t : Te(e.type) || "Memo";
        case re:
          t = e._payload, e = e._init;
          try {
            return Te(e(t));
          } catch {
          }
      }
    return null;
  }
  var Ne = Array.isArray, he = i.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, Re = s.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, At = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, fe = [], Jt = -1;
  function Rt(e) {
    return { current: e };
  }
  function St(e) {
    0 > Jt || (e.current = fe[Jt], fe[Jt] = null, Jt--);
  }
  function He(e, t) {
    Jt++, fe[Jt] = e.current, e.current = t;
  }
  var Pe = Rt(null), it = Rt(null), be = Rt(null), je = Rt(null);
  function Be(e, t) {
    switch (He(be, t), He(it, e), He(Pe, null), t.nodeType) {
      case 9:
      case 11:
        e = (e = t.documentElement) && (e = e.namespaceURI) ? _g(e) : 0;
        break;
      default:
        if (e = t.tagName, t = t.namespaceURI)
          t = _g(t), e = Ng(t, e);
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
    St(Pe), He(Pe, e);
  }
  function Le() {
    St(Pe), St(it), St(be);
  }
  function tt(e) {
    var t = e.memoizedState;
    t !== null && (Uo._currentValue = t.memoizedState, He(je, e)), t = Pe.current;
    var n = Ng(t, e.type);
    t !== n && (He(it, e), He(Pe, n));
  }
  function st(e) {
    it.current === e && (St(Pe), St(it)), je.current === e && (St(je), Uo._currentValue = At);
  }
  var ut, Et;
  function ot(e) {
    if (ut === void 0)
      try {
        throw Error();
      } catch (n) {
        var t = n.stack.trim().match(/\n( *(at )?)/);
        ut = t && t[1] || "", Et = -1 < n.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < n.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + ut + e + Et;
  }
  var Ot = !1;
  function Bt(e, t) {
    if (!e || Ot) return "";
    Ot = !0;
    var n = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var l = {
        DetermineComponentFrameRoot: function() {
          try {
            if (t) {
              var ue = function() {
                throw Error();
              };
              if (Object.defineProperty(ue.prototype, "props", {
                set: function() {
                  throw Error();
                }
              }), typeof Reflect == "object" && Reflect.construct) {
                try {
                  Reflect.construct(ue, []);
                } catch (ze) {
                  var H = ze;
                }
                Reflect.construct(e, [], ue);
              } else {
                try {
                  ue.call();
                } catch (ze) {
                  H = ze;
                }
                ue = !1;
                try {
                  var Q = Object.getOwnPropertyDescriptor(
                    e.prototype,
                    "props"
                  );
                  Object.defineProperty(e.prototype, "props", {
                    configurable: !0,
                    set: function() {
                      throw Error();
                    }
                  }), ue = !0, new e();
                } finally {
                  ue && (Q !== void 0 ? Object.defineProperty(e.prototype, "props", Q) : delete e.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (ze) {
                H = ze;
              }
              (ue = e()) && typeof ue.catch == "function" && ue.catch(function() {
              });
            }
          } catch (ze) {
            if (ze && H && typeof ze.stack == "string")
              return [ze.stack, H.stack];
          }
          return [null, null];
        }
      };
      l.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var o = Object.getOwnPropertyDescriptor(
        l.DetermineComponentFrameRoot,
        "name"
      );
      o && o.configurable && Object.defineProperty(
        l.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
      var r = l.DetermineComponentFrameRoot(), h = r[0], y = r[1];
      if (h && y) {
        var A = h.split(`
`), q = y.split(`
`);
        for (o = l = 0; l < A.length && !A[l].includes("DetermineComponentFrameRoot"); )
          l++;
        for (; o < q.length && !q[o].includes(
          "DetermineComponentFrameRoot"
        ); )
          o++;
        if (l === A.length || o === q.length)
          for (l = A.length - 1, o = q.length - 1; 1 <= l && 0 <= o && A[l] !== q[o]; )
            o--;
        for (; 1 <= l && 0 <= o; l--, o--)
          if (A[l] !== q[o]) {
            if (l !== 1 || o !== 1)
              do
                if (l--, o--, 0 > o || A[l] !== q[o]) {
                  var $ = `
` + A[l].replace(" at new ", " at ");
                  return e.displayName && $.includes("<anonymous>") && ($ = $.replace("<anonymous>", e.displayName)), $;
                }
              while (1 <= l && 0 <= o);
            break;
          }
      }
    } finally {
      Ot = !1, Error.prepareStackTrace = n;
    }
    return (n = e ? e.displayName || e.name : "") ? ot(n) : "";
  }
  function sn(e, t) {
    switch (e.tag) {
      case 26:
      case 27:
      case 5:
        return ot(e.type);
      case 16:
        return ot("Lazy");
      case 13:
        return e.child !== t && t !== null ? ot("Suspense Fallback") : ot("Suspense");
      case 19:
        return ot("SuspenseList");
      case 0:
      case 15:
        return Bt(e.type, !1);
      case 11:
        return Bt(e.type.render, !1);
      case 1:
        return Bt(e.type, !0);
      case 31:
        return ot("Activity");
      case 30:
        return ot("ViewTransition");
      default:
        return "";
    }
  }
  function tn(e) {
    try {
      var t = "", n = null;
      do
        t += sn(e, n), n = e, e = e.return;
      while (e);
      return t;
    } catch (l) {
      return `
Error generating stack: ` + l.message + `
` + l.stack;
    }
  }
  var kn = Object.prototype.hasOwnProperty, Mn = a.unstable_scheduleCallback, yn = a.unstable_cancelCallback, Hn = a.unstable_shouldYield, ce = a.unstable_requestPaint, qe = a.unstable_now, Ye = a.unstable_getCurrentPriorityLevel, ht = a.unstable_ImmediatePriority, jt = a.unstable_UserBlockingPriority, yt = a.unstable_NormalPriority, rt = a.unstable_LowPriority, We = a.unstable_IdlePriority, Je = a.log, $t = a.unstable_setDisableYieldValue, fn = null, dn = null;
  function Zn(e) {
    if (typeof Je == "function" && $t(e), dn && typeof dn.setStrictMode == "function")
      try {
        dn.setStrictMode(fn, e);
      } catch {
      }
  }
  var Ie = Math.clz32 ? Math.clz32 : mn, jn = Math.log, hn = Math.LN2;
  function mn(e) {
    return e >>>= 0, e === 0 ? 32 : 31 - (jn(e) / hn | 0) | 0;
  }
  var gn = 256, qn = 262144, In = 4194304;
  function Kn(e) {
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
  function ma(e, t, n) {
    var l = e.pendingLanes;
    if (l === 0) return 0;
    var o = 0, r = e.suspendedLanes, h = e.pingedLanes;
    e = e.warmLanes;
    var y = l & 134217727;
    return y !== 0 ? (l = y & ~r, l !== 0 ? o = Kn(l) : (h &= y, h !== 0 ? o = Kn(h) : n || (n = y & ~e, n !== 0 && (o = Kn(n))))) : (y = l & ~r, y !== 0 ? o = Kn(y) : h !== 0 ? o = Kn(h) : n || (n = l & ~e, n !== 0 && (o = Kn(n)))), o === 0 ? 0 : t !== 0 && t !== o && (t & r) === 0 && (r = o & -o, n = t & -t, r >= n || r === 32 && (n & 4194048) !== 0) ? t : o;
  }
  function Bn(e, t) {
    return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
  }
  function Ha(e, t) {
    (t & 8) !== 0 && (t |= t & 32);
    var n = e.entangledLanes;
    if (n !== 0)
      for (e = e.entanglements, n &= t; 0 < n; ) {
        var l = 31 - Ie(n), o = 1 << l;
        t |= e[l], n &= ~o;
      }
    return t;
  }
  function ga(e, t) {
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
  function sl() {
    var e = In;
    return In <<= 1, (In & 62914560) === 0 && (In = 4194304), e;
  }
  function Gn(e) {
    for (var t = [], n = 0; 31 > n; n++) t.push(e);
    return t;
  }
  function Tn(e, t) {
    e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
  }
  function Al(e, t, n, l, o, r) {
    var h = e.pendingLanes;
    e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
    var y = e.entanglements, A = e.expirationTimes, q = e.hiddenUpdates;
    for (n = h & ~n; 0 < n; ) {
      var $ = 31 - Ie(n), ue = 1 << $;
      y[$] = 0, A[$] = -1;
      var H = q[$];
      if (H !== null)
        for (q[$] = null, $ = 0; $ < H.length; $++) {
          var Q = H[$];
          Q !== null && (Q.lane &= -536870913);
        }
      n &= ~ue;
    }
    l !== 0 && xt(e, l, 0), r !== 0 && o === 0 && e.tag !== 0 && (e.suspendedLanes |= r & ~(h & ~t));
  }
  function xt(e, t, n) {
    e.pendingLanes |= t, e.suspendedLanes &= ~t;
    var l = 31 - Ie(t);
    e.entangledLanes |= t, e.entanglements[l] = e.entanglements[l] | 1073741824 | n & 261930;
  }
  function mt(e, t) {
    var n = e.entangledLanes |= t;
    for (e = e.entanglements; n; ) {
      var l = 31 - Ie(n), o = 1 << l;
      o & t | e[l] & t && (e[l] |= t), n &= ~o;
    }
  }
  function Ql(e, t) {
    var n = t & -t;
    return n = (n & 42) !== 0 ? 1 : ul(n), (n & (e.suspendedLanes | t)) !== 0 ? 0 : n;
  }
  function ul(e) {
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
  function Zl(e) {
    return e &= -e, 2 < e ? 8 < e ? (e & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function Rl() {
    var e = Re.p;
    return e !== 0 ? e : (e = window.event, e === void 0 ? 32 : gp(e.type));
  }
  function Cl(e, t) {
    var n = Re.p;
    try {
      return Re.p = e, t();
    } finally {
      Re.p = n;
    }
  }
  var la = Math.random().toString(36).slice(2), x = "__reactFiber$" + la, S = "__reactProps$" + la, Z = "__reactContainer$" + la, K = "__reactEvents$" + la, O = "__reactListeners$" + la, I = "__reactHandles$" + la, ie = "__reactResources$" + la, de = "__reactMarker$" + la, ve = "__reactLoad$" + la;
  function ye(e) {
    delete e[x], delete e[S], delete e[O], delete e[I];
  }
  function we(e) {
    var t;
    if (t = e[x]) return t;
    for (var n = e.parentNode; n; ) {
      if (t = n[Z] || n[x]) {
        if (n = t.alternate, t.child !== null || n !== null && n.child !== null)
          for (e = Wg(e); e !== null; ) {
            if (n = e[x]) return n;
            e = Wg(e);
          }
        return t;
      }
      e = n, n = e.parentNode;
    }
    return null;
  }
  function Ae(e) {
    if (e = e[x] || e[Z]) {
      var t = e.tag;
      if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3)
        return e;
    }
    return null;
  }
  function _e(e) {
    var t = e.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
    throw Error(u(33));
  }
  function Xe(e) {
    var t = e[ie];
    return t || (t = e[ie] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
  }
  function $e(e) {
    e[de] = !0;
  }
  function nn(e) {
    e[ve] = void 0;
  }
  var xe = /* @__PURE__ */ new Set(), pn = {};
  function Xt(e, t) {
    An(e, t), An(e + "Capture", t);
  }
  function An(e, t) {
    for (pn[e] = t, e = 0; e < t.length; e++)
      xe.add(t[e]);
  }
  var ln = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), Xn = {}, za = {};
  function ct(e) {
    return kn.call(za, e) ? !0 : kn.call(Xn, e) ? !1 : ln.test(e) ? za[e] = !0 : (Xn[e] = !0, !1);
  }
  var at = !1;
  function _t() {
    var e = at;
    return at = !1, e;
  }
  function Yt(e, t, n) {
    if (ct(t))
      if (n === null) e.removeAttribute(t);
      else {
        switch (typeof n) {
          case "undefined":
          case "function":
          case "symbol":
            e.removeAttribute(t);
            return;
          case "boolean":
            var l = t.toLowerCase().slice(0, 5);
            if (l !== "data-" && l !== "aria-") {
              e.removeAttribute(t);
              return;
            }
        }
        e.setAttribute(t, n);
      }
  }
  function Vt(e, t, n) {
    if (n === null) e.removeAttribute(t);
    else {
      switch (typeof n) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(t);
          return;
      }
      e.setAttribute(t, n);
    }
  }
  function un(e, t, n, l) {
    if (l === null) e.removeAttribute(n);
    else {
      switch (typeof l) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          e.removeAttribute(n);
          return;
      }
      e.setAttributeNS(t, n, l);
    }
  }
  function Dt(e) {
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
  function xn(e) {
    var t = e.type;
    return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function wt(e, t, n) {
    var l = Object.getOwnPropertyDescriptor(
      e.constructor.prototype,
      t
    );
    if (!e.hasOwnProperty(t) && typeof l < "u" && typeof l.get == "function" && typeof l.set == "function") {
      var o = l.get, r = l.set;
      return Object.defineProperty(e, t, {
        configurable: !0,
        get: function() {
          return o.call(this);
        },
        set: function(h) {
          n = "" + h, r.call(this, h);
        }
      }), Object.defineProperty(e, t, {
        enumerable: l.enumerable
      }), {
        getValue: function() {
          return n;
        },
        setValue: function(h) {
          n = "" + h;
        },
        stopTracking: function() {
          e._valueTracker = null, delete e[t];
        }
      };
    }
  }
  function Ke(e) {
    if (!e._valueTracker) {
      var t = xn(e) ? "checked" : "value";
      e._valueTracker = wt(
        e,
        t,
        "" + e[t]
      );
    }
  }
  function Fe(e) {
    if (!e) return !1;
    var t = e._valueTracker;
    if (!t) return !0;
    var n = t.getValue(), l = "";
    return e && (l = xn(e) ? e.checked ? "true" : "false" : e.value), e = l, e !== n ? (t.setValue(e), !0) : !1;
  }
  var nt = /[\n"\\]/g;
  function gt(e) {
    return e.replace(
      nt,
      function(t) {
        return "\\" + t.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function qt(e, t, n, l, o, r, h, y) {
    e.name = "", h != null && typeof h != "function" && typeof h != "symbol" && typeof h != "boolean" ? e.type = h : e.removeAttribute("type"), t != null ? h === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + Dt(t)) : e.value !== "" + Dt(t) && (e.value = "" + Dt(t)) : h !== "submit" && h !== "reset" || e.removeAttribute("value"), t != null ? h === "number" && e.value == t ? It(e, Dt(e.value)) : It(e, Dt(t)) : n != null ? It(e, Dt(n)) : l != null && e.removeAttribute("value"), o == null && r != null && (e.defaultChecked = !!r), o != null && (e.checked = o && typeof o != "function" && typeof o != "symbol"), y != null && typeof y != "function" && typeof y != "symbol" && typeof y != "boolean" ? e.name = "" + Dt(y) : e.removeAttribute("name");
  }
  function Rn(e, t, n, l, o, r, h, y) {
    if (r != null && typeof r != "function" && typeof r != "symbol" && typeof r != "boolean" && (e.type = r), t != null || n != null) {
      if (!(r !== "submit" && r !== "reset" || t != null)) {
        Ke(e);
        return;
      }
      n = n != null ? "" + Dt(n) : "", t = t != null ? "" + Dt(t) : n, y || t === e.value || (e.value = t), e.defaultValue = t;
    }
    l = l ?? o, l = typeof l != "function" && typeof l != "symbol" && !!l, e.checked = y ? e.checked : !!l, e.defaultChecked = !!l, h != null && typeof h != "function" && typeof h != "symbol" && typeof h != "boolean" && (e.name = h), Ke(e);
  }
  function It(e, t) {
    e.defaultValue !== "" + t && (e.defaultValue = "" + t);
  }
  function Qt(e, t, n, l) {
    if (e = e.options, t) {
      t = {};
      for (var o = 0; o < n.length; o++)
        t["$" + n[o]] = !0;
      for (n = 0; n < e.length; n++)
        o = t.hasOwnProperty("$" + e[n].value), e[n].selected !== o && (e[n].selected = o), o && l && (e[n].defaultSelected = !0);
    } else {
      for (n = "" + Dt(n), t = null, o = 0; o < e.length; o++) {
        if (e[o].value === n) {
          e[o].selected = !0, l && (e[o].defaultSelected = !0);
          return;
        }
        t !== null || e[o].disabled || (t = e[o]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function Cn(e, t, n) {
    if (t != null && (t = "" + Dt(t), t !== e.value && (e.value = t), n == null)) {
      e.defaultValue !== t && (e.defaultValue = t);
      return;
    }
    e.defaultValue = n != null ? "" + Dt(n) : "";
  }
  function cn(e, t, n, l) {
    if (t == null) {
      if (l != null) {
        if (n != null) throw Error(u(92));
        if (Ne(l)) {
          if (1 < l.length) throw Error(u(93));
          l = l[0];
        }
        n = l;
      }
      n == null && (n = ""), t = n;
    }
    n = Dt(t), e.defaultValue = n, l = e.textContent, l === n && l !== "" && l !== null && (e.value = l), Ke(e);
  }
  function ja(e, t) {
    if (t) {
      var n = e.firstChild;
      if (n && n === e.lastChild && n.nodeType === 3) {
        n.nodeValue = t;
        return;
      }
    }
    e.textContent = t;
  }
  var kt = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function Lt(e, t, n) {
    var l = t.indexOf("--") === 0;
    n == null || typeof n == "boolean" || n === "" ? l ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : l ? e.setProperty(t, n) : typeof n != "number" || n === 0 || kt.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
  }
  function pa(e, t, n) {
    if (t != null && typeof t != "object")
      throw Error(u(62));
    if (e = e.style, n != null) {
      for (var l in n)
        !n.hasOwnProperty(l) || t != null && t.hasOwnProperty(l) || (l.indexOf("--") === 0 ? e.setProperty(l, "") : l === "float" ? e.cssFloat = "" : e[l] = "", at = !0);
      for (var o in t)
        l = t[o], t.hasOwnProperty(o) && n[o] !== l && (Lt(e, o, l), at = !0);
    } else
      for (var r in t)
        t.hasOwnProperty(r) && Lt(e, r, t[r]);
  }
  function qa(e) {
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
  var va = /* @__PURE__ */ new Map([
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
  ]), Ia = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function cl(e) {
    return Ia.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
  }
  function wn() {
  }
  var zl = null;
  function Ol(e) {
    return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
  }
  var vt = null, zn = null;
  function fl(e) {
    var t = Ae(e);
    if (t && (e = t.stateNode)) {
      var n = e[S] || null;
      e: switch (e = t.stateNode, t.type) {
        case "input":
          if (qt(
            e,
            n.value,
            n.defaultValue,
            n.defaultValue,
            n.checked,
            n.defaultChecked,
            n.type,
            n.name
          ), t = n.name, n.type === "radio" && t != null) {
            for (n = e; n.parentNode; ) n = n.parentNode;
            for (n = n.querySelectorAll(
              'input[name="' + gt(
                "" + t
              ) + '"][type="radio"]'
            ), t = 0; t < n.length; t++) {
              var l = n[t];
              if (l !== e && l.form === e.form) {
                var o = l[S] || null;
                if (!o) throw Error(u(90));
                qt(
                  l,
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
            for (t = 0; t < n.length; t++)
              l = n[t], l.form === e.form && Fe(l);
          }
          break e;
        case "textarea":
          Cn(e, n.value, n.defaultValue);
          break e;
        case "select":
          t = n.value, t != null && Qt(e, !!n.multiple, t, !1);
      }
    }
  }
  var Pa = !1;
  function Ci(e, t, n) {
    if (Pa) return e(t, n);
    Pa = !0;
    try {
      var l = e(t);
      return l;
    } finally {
      if (Pa = !1, (vt !== null || zn !== null) && (Ps(), vt && (t = vt, e = zn, zn = vt = null, fl(t), e)))
        for (t = 0; t < e.length; t++) fl(e[t]);
    }
  }
  function Oa(e, t) {
    var n = e.stateNode;
    if (n === null) return null;
    var l = n[S] || null;
    if (l === null) return null;
    n = l[t];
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
        (l = !l.disabled) || (e = e.type, l = !(e === "button" || e === "input" || e === "select" || e === "textarea")), e = !l;
        break e;
      default:
        e = !1;
    }
    if (e) return null;
    if (n && typeof n != "function")
      throw Error(
        u(231, t, typeof n)
      );
    return n;
  }
  var Pn = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), wa = !1;
  if (Pn)
    try {
      var On = {};
      Object.defineProperty(On, "passive", {
        get: function() {
          wa = !0;
        }
      }), window.addEventListener("test", On, On), window.removeEventListener("test", On, On);
    } catch {
      wa = !1;
    }
  var el = null, no = null, zi = null;
  function $o() {
    if (zi) return zi;
    var e, t = no, n = t.length, l, o = "value" in el ? el.value : el.textContent, r = o.length;
    for (e = 0; e < n && t[e] === o[e]; e++) ;
    var h = n - e;
    for (l = 1; l <= h && t[n - l] === o[r - l]; l++) ;
    return zi = o.slice(e, 1 < l ? 1 - l : void 0);
  }
  function Oi(e) {
    var t = e.keyCode;
    return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
  }
  function Oe() {
    return !0;
  }
  function Wn() {
    return !1;
  }
  function Ut(e) {
    function t(n, l, o, r, h) {
      this._reactName = n, this._targetInst = o, this.type = l, this.nativeEvent = r, this.target = h, this.currentTarget = null;
      for (var y in e)
        e.hasOwnProperty(y) && (n = e[y], this[y] = n ? n(r) : r[y]);
      return this.isDefaultPrevented = (r.defaultPrevented != null ? r.defaultPrevented : r.returnValue === !1) ? Oe : Wn, this.isPropagationStopped = Wn, this;
    }
    return J(t.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var n = this.nativeEvent;
        n && (n.preventDefault ? n.preventDefault() : typeof n.returnValue != "unknown" && (n.returnValue = !1), this.isDefaultPrevented = Oe);
      },
      stopPropagation: function() {
        var n = this.nativeEvent;
        n && (n.stopPropagation ? n.stopPropagation() : typeof n.cancelBubble != "unknown" && (n.cancelBubble = !0), this.isPropagationStopped = Oe);
      },
      persist: function() {
      },
      isPersistent: Oe
    }), t;
  }
  var Sn = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(e) {
      return e.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, Sa = Ut(Sn), _n = J({}, Sn, { view: 0, detail: 0 }), ao = Ut(_n), Pu, ec, Io, ls = J({}, _n, {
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
    getModifierState: nc,
    button: 0,
    buttons: 0,
    relatedTarget: function(e) {
      return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
    },
    movementX: function(e) {
      return "movementX" in e ? e.movementX : (e !== Io && (Io && e.type === "mousemove" ? (Pu = e.screenX - Io.screenX, ec = e.screenY - Io.screenY) : ec = Pu = 0, Io = e), Pu);
    },
    movementY: function(e) {
      return "movementY" in e ? e.movementY : ec;
    }
  }), zh = Ut(ls), vb = J({}, ls, { dataTransfer: 0 }), bb = Ut(vb), yb = J({}, _n, { relatedTarget: 0 }), tc = Ut(yb), xb = J({}, Sn, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), wb = Ut(xb), Sb = J({}, Sn, {
    clipboardData: function(e) {
      return "clipboardData" in e ? e.clipboardData : window.clipboardData;
    }
  }), Eb = Ut(Sb), Mb = J({}, Sn, { data: 0 }), Oh = Ut(Mb), Tb = {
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
  }, Ab = {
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
  }, Rb = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function Cb(e) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(e) : (e = Rb[e]) ? !!t[e] : !1;
  }
  function nc() {
    return Cb;
  }
  var zb = J({}, _n, {
    key: function(e) {
      if (e.key) {
        var t = Tb[e.key] || e.key;
        if (t !== "Unidentified") return t;
      }
      return e.type === "keypress" ? (e = Oi(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? Ab[e.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: nc,
    charCode: function(e) {
      return e.type === "keypress" ? Oi(e) : 0;
    },
    keyCode: function(e) {
      return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    },
    which: function(e) {
      return e.type === "keypress" ? Oi(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
    }
  }), Ob = Ut(zb), _b = J({}, ls, {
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
  }), _h = Ut(_b), Nb = J({}, Sn, { submitter: 0 }), Db = Ut(Nb), kb = J({}, _n, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: nc
  }), Bb = Ut(kb), Lb = J({}, Sn, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), Ub = Ut(Lb), Hb = J({}, ls, {
    deltaX: function(e) {
      return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
    },
    deltaY: function(e) {
      return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), jb = Ut(Hb), qb = J({}, Sn, {
    newState: 0,
    oldState: 0,
    source: 0
  }), Gb = Ut(qb), Xb = [9, 13, 27, 32], ac = Pn && "CompositionEvent" in window, Po = null;
  Pn && "documentMode" in document && (Po = document.documentMode);
  var Yb = Pn && "TextEvent" in window && !Po, Nh = Pn && (!ac || Po && 8 < Po && 11 >= Po), Dh = " ", kh = !1;
  function Bh(e, t) {
    switch (e) {
      case "keyup":
        return Xb.indexOf(t.keyCode) !== -1;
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
  function Lh(e) {
    return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
  }
  var lo = !1;
  function Fb(e, t) {
    switch (e) {
      case "compositionend":
        return Lh(t);
      case "keypress":
        return t.which !== 32 ? null : (kh = !0, Dh);
      case "textInput":
        return e = t.data, e === Dh && kh ? null : e;
      default:
        return null;
    }
  }
  function Vb(e, t) {
    if (lo)
      return e === "compositionend" || !ac && Bh(e, t) ? (e = $o(), zi = no = el = null, lo = !1, e) : null;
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
        return Nh && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var Qb = {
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
  function Uh(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t === "input" ? !!Qb[e.type] : t === "textarea";
  }
  function Hh(e, t, n, l) {
    vt ? zn ? zn.push(l) : zn = [l] : vt = l, t = iu(t, "onChange"), 0 < t.length && (n = new Sa(
      "onChange",
      "change",
      null,
      n,
      l
    ), e.push({ event: n, listeners: t }));
  }
  var er = null, tr = null;
  function Zb(e) {
    Tg(e, 0);
  }
  function is(e) {
    var t = _e(e);
    if (Fe(t)) return e;
  }
  function jh(e, t) {
    if (e === "change") return t;
  }
  var qh = !1;
  if (Pn) {
    var lc;
    if (Pn) {
      var ic = "oninput" in document;
      if (!ic) {
        var Gh = document.createElement("div");
        Gh.setAttribute("oninput", "return;"), ic = typeof Gh.oninput == "function";
      }
      lc = ic;
    } else lc = !1;
    qh = lc && (!document.documentMode || 9 < document.documentMode);
  }
  function Xh() {
    er && (er.detachEvent("onpropertychange", Yh), tr = er = null);
  }
  function Yh(e) {
    if (e.propertyName === "value" && is(tr)) {
      var t = [];
      Hh(
        t,
        tr,
        e,
        Ol(e)
      ), Ci(Zb, t);
    }
  }
  function Kb(e, t, n) {
    e === "focusin" ? (Xh(), er = t, tr = n, er.attachEvent("onpropertychange", Yh)) : e === "focusout" && Xh();
  }
  function Wb(e) {
    if (e === "selectionchange" || e === "keyup" || e === "keydown")
      return is(tr);
  }
  function Jb(e, t) {
    if (e === "click") return is(t);
  }
  function $b(e, t) {
    if (e === "input" || e === "change")
      return is(t);
  }
  function Ib(e, t) {
    return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
  }
  var _a = typeof Object.is == "function" ? Object.is : Ib;
  function nr(e, t) {
    if (_a(e, t)) return !0;
    if (typeof e != "object" || e === null || typeof t != "object" || t === null)
      return !1;
    var n = Object.keys(e), l = Object.keys(t);
    if (n.length !== l.length) return !1;
    for (l = 0; l < n.length; l++) {
      var o = n[l];
      if (!kn.call(t, o) || !_a(e[o], t[o]))
        return !1;
    }
    return !0;
  }
  function oc(e) {
    if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
    try {
      return e.activeElement || e.body;
    } catch {
      return e.body;
    }
  }
  function Fh(e) {
    for (; e && e.firstChild; ) e = e.firstChild;
    return e;
  }
  function Vh(e, t) {
    var n = Fh(e);
    e = 0;
    for (var l; n; ) {
      if (n.nodeType === 3) {
        if (l = e + n.textContent.length, e <= t && l >= t)
          return { node: n, offset: t - e };
        e = l;
      }
      e: {
        for (; n; ) {
          if (n.nextSibling) {
            n = n.nextSibling;
            break e;
          }
          n = n.parentNode;
        }
        n = void 0;
      }
      n = Fh(n);
    }
  }
  function Qh(e, t) {
    return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Qh(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
  }
  function Zh(e) {
    e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
    for (var t = oc(e.document); t instanceof e.HTMLIFrameElement; ) {
      try {
        var n = typeof t.contentWindow.location.href == "string";
      } catch {
        n = !1;
      }
      if (n) e = t.contentWindow;
      else break;
      t = oc(e.document);
    }
    return t;
  }
  function rc(e) {
    var t = e && e.nodeName && e.nodeName.toLowerCase();
    return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
  }
  var Pb = Pn && "documentMode" in document && 11 >= document.documentMode, io = null, sc = null, ar = null, uc = !1;
  function Kh(e, t, n) {
    var l = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
    uc || io == null || io !== oc(l) || (l = io, "selectionStart" in l && rc(l) ? l = { start: l.selectionStart, end: l.selectionEnd } : (l = (l.ownerDocument && l.ownerDocument.defaultView || window).getSelection(), l = {
      anchorNode: l.anchorNode,
      anchorOffset: l.anchorOffset,
      focusNode: l.focusNode,
      focusOffset: l.focusOffset
    }), ar && nr(ar, l) || (ar = l, l = iu(sc, "onSelect"), 0 < l.length && (t = new Sa(
      "onSelect",
      "select",
      null,
      t,
      n
    ), e.push({ event: t, listeners: l }), t.target = io)));
  }
  function _i(e, t) {
    var n = {};
    return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
  }
  var oo = {
    animationend: _i("Animation", "AnimationEnd"),
    animationiteration: _i("Animation", "AnimationIteration"),
    animationstart: _i("Animation", "AnimationStart"),
    transitionrun: _i("Transition", "TransitionRun"),
    transitionstart: _i("Transition", "TransitionStart"),
    transitioncancel: _i("Transition", "TransitionCancel"),
    transitionend: _i("Transition", "TransitionEnd")
  }, cc = {}, Wh = {};
  Pn && (Wh = document.createElement("div").style, "AnimationEvent" in window || (delete oo.animationend.animation, delete oo.animationiteration.animation, delete oo.animationstart.animation), "TransitionEvent" in window || delete oo.transitionend.transition);
  function Ni(e) {
    if (cc[e]) return cc[e];
    if (!oo[e]) return e;
    var t = oo[e], n;
    for (n in t)
      if (t.hasOwnProperty(n) && n in Wh)
        return cc[e] = t[n];
    return e;
  }
  var Jh = Ni("animationend"), $h = Ni("animationiteration"), Ih = Ni("animationstart"), ey = Ni("transitionrun"), ty = Ni("transitionstart"), ny = Ni("transitioncancel"), Ph = Ni("transitionend"), e0 = /* @__PURE__ */ new Map(), fc = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  fc.push("scrollEnd");
  function tl(e, t) {
    e0.set(e, t), Xt(t, [e]);
  }
  var ay = 0;
  function _l(e, t) {
    if (e.name != null && e.name !== "auto") return e.name;
    if (t.autoName !== null) return t.autoName;
    e = il.identifierPrefix;
    var n = ay++;
    return e = "_" + e + "t_" + n.toString(32) + "_", t.autoName = e;
  }
  function t0(e) {
    if (e == null || typeof e == "string")
      return e;
    var t = null, n = Ro;
    if (n !== null)
      for (var l = 0; l < n.length; l++) {
        var o = e[n[l]];
        if (o != null) {
          if (o === "none") return "none";
          t = t == null ? o : t + (" " + o);
        }
      }
    return t ?? e.default;
  }
  function Nl(e, t) {
    return e = t0(e), t = t0(t), t == null ? e === "auto" ? null : e : t === "auto" ? null : t;
  }
  var os = typeof reportError == "function" ? reportError : function(e) {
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
  }, Ga = [], ro = 0, dc = 0;
  function rs() {
    for (var e = ro, t = dc = ro = 0; t < e; ) {
      var n = Ga[t];
      Ga[t++] = null;
      var l = Ga[t];
      Ga[t++] = null;
      var o = Ga[t];
      Ga[t++] = null;
      var r = Ga[t];
      if (Ga[t++] = null, l !== null && o !== null) {
        var h = l.pending;
        h === null ? o.next = o : (o.next = h.next, h.next = o), l.pending = o;
      }
      r !== 0 && n0(n, o, r);
    }
  }
  function ss(e, t, n, l) {
    Ga[ro++] = e, Ga[ro++] = t, Ga[ro++] = n, Ga[ro++] = l, dc |= l, e.lanes |= l, e = e.alternate, e !== null && (e.lanes |= l);
  }
  function hc(e, t, n, l) {
    return ss(e, t, n, l), us(e);
  }
  function Di(e, t) {
    return ss(e, null, null, t), us(e);
  }
  function n0(e, t, n) {
    e.lanes |= n;
    var l = e.alternate;
    l !== null && (l.lanes |= n);
    for (var o = !1, r = e.return; r !== null; )
      r.childLanes |= n, l = r.alternate, l !== null && (l.childLanes |= n), r.tag === 22 && (e = r.stateNode, e === null || e._visibility & 1 || (o = !0)), e = r, r = r.return;
    return e.tag === 3 ? (r = e.stateNode, o && t !== null && (o = 31 - Ie(n), e = r.hiddenUpdates, l = e[o], l === null ? e[o] = [t] : l.push(t), t.lane = n | 536870912), r) : null;
  }
  function us(e) {
    if (50 < Tr)
      throw Tr = 0, Is = null, Error(u(185));
    for (var t = e.return; t !== null; )
      e = t, t = e.return;
    return e.tag === 3 ? e.stateNode : null;
  }
  var so = {};
  function ly(e, t, n, l) {
    this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = l, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function Ea(e, t, n, l) {
    return new ly(e, t, n, l);
  }
  function mc(e) {
    return e = e.prototype, !(!e || !e.isReactComponent);
  }
  function Dl(e, t) {
    var n = e.alternate;
    return n === null ? (n = Ea(
      e.tag,
      t,
      e.key,
      e.mode
    ), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 1206910976, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
  }
  function a0(e, t) {
    e.flags &= 1206910978;
    var n = e.alternate;
    return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
      lanes: t.lanes,
      firstContext: t.firstContext
    }), e;
  }
  function cs(e, t, n, l, o, r) {
    var h = 0;
    if (l = e, typeof l == "function") mc(l) && (h = 1);
    else if (typeof l == "string")
      h = N2(
        e,
        n,
        Pe.current
      ) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
    else
      e: switch (l) {
        case Qe:
          return e = Ea(31, n, t, o), e.elementType = Qe, e.lanes = r, e;
        case ee:
          return ki(n.children, o, r, t);
        case F:
          h = 8, o |= 24;
          break;
        case P:
          return e = Ea(12, n, t, o | 2), e.elementType = P, e.lanes = r, e;
        case Y:
          return e = Ea(13, n, t, o), e.elementType = Y, e.lanes = r, e;
        case ae:
          return e = Ea(19, n, t, o), e.elementType = ae, e.lanes = r, e;
        case Ze:
        case T:
          return e = o | 32, e = Ea(30, n, t, e), e.elementType = T, e.lanes = r, e.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }, e;
        default:
          if (typeof l == "object" && l !== null)
            switch (l.$$typeof) {
              case ne:
                h = 10;
                break e;
              case V:
                h = 9;
                break e;
              case L:
                h = 11;
                break e;
              case oe:
                h = 14;
                break e;
              case re:
                h = 16, l = null;
                break e;
            }
          h = 29, n = Error(
            u(130, e === null ? "null" : typeof e, "")
          ), l = null;
      }
    return t = Ea(h, n, t, o), t.elementType = e, t.type = l, t.lanes = r, t;
  }
  function ki(e, t, n, l) {
    return e = Ea(7, e, l, t), e.lanes = n, e;
  }
  function gc(e, t, n) {
    return e = Ea(6, e, null, t), e.lanes = n, e;
  }
  function l0(e) {
    var t = Ea(18, null, null, 0);
    return t.stateNode = e, t;
  }
  function pc(e, t, n) {
    return t = Ea(
      4,
      e.children !== null ? e.children : [],
      e.key,
      t
    ), t.lanes = n, t.stateNode = {
      containerInfo: e.containerInfo,
      pendingChildren: null,
      implementation: e.implementation
    }, t;
  }
  var i0 = /* @__PURE__ */ new WeakMap();
  function Xa(e, t) {
    if (typeof e == "object" && e !== null) {
      var n = i0.get(e);
      return n !== void 0 ? n : (t = {
        value: e,
        source: t,
        stack: tn(t)
      }, i0.set(e, t), t);
    }
    return {
      value: e,
      source: t,
      stack: tn(t)
    };
  }
  var uo = [], co = 0, fs = null, lr = 0, Ya = [], Fa = 0, Kl = null, dl = 1, hl = "";
  function kl(e, t) {
    uo[co++] = lr, uo[co++] = fs, fs = e, lr = t;
  }
  function o0(e, t, n) {
    Ya[Fa++] = dl, Ya[Fa++] = hl, Ya[Fa++] = Kl, Kl = e;
    var l = dl;
    e = hl;
    var o = 32 - Ie(l) - 1;
    l &= ~(1 << o), n += 1;
    var r = 32 - Ie(t) + o;
    if (30 < r) {
      var h = o - o % 5;
      r = (l & (1 << h) - 1).toString(32), l >>= h, o -= h, dl = 1 << 32 - Ie(t) + o | n << o | l, hl = r + e;
    } else
      dl = 1 << r | n << o | l, hl = e;
  }
  function ds(e) {
    e.return !== null && (kl(e, 1), o0(e, 1, 0));
  }
  function vc(e) {
    for (; e === fs; )
      fs = uo[--co], uo[co] = null, lr = uo[--co], uo[co] = null;
    for (; e === Kl; )
      Kl = Ya[--Fa], Ya[Fa] = null, hl = Ya[--Fa], Ya[Fa] = null, dl = Ya[--Fa], Ya[Fa] = null;
  }
  function r0(e, t) {
    Ya[Fa++] = dl, Ya[Fa++] = hl, Ya[Fa++] = Kl, dl = t.id, hl = t.overflow, Kl = e;
  }
  var ea = null, on = null, bt = !1, Wl = null, Va = !1, bc = Error(u(519));
  function Jl(e) {
    var t = Error(
      u(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw ir(Xa(t, e)), bc;
  }
  function s0(e) {
    var t = e.stateNode, n = e.type, l = e.memoizedProps;
    switch (t[x] = e, t[S] = l, n) {
      case "dialog":
        Tt("cancel", t), Tt("close", t);
        break;
      case "iframe":
      case "object":
      case "embed":
        Tt("load", t);
        break;
      case "video":
      case "audio":
        for (n = 0; n < Rr.length; n++)
          Tt(Rr[n], t);
        break;
      case "source":
        Tt("error", t);
        break;
      case "img":
      case "image":
      case "link":
        Tt("error", t), Tt("load", t);
        break;
      case "details":
        Tt("toggle", t);
        break;
      case "input":
        Tt("invalid", t), Rn(
          t,
          l.value,
          l.defaultValue,
          l.checked,
          l.defaultChecked,
          l.type,
          l.name,
          !0
        );
        break;
      case "select":
        Tt("invalid", t);
        break;
      case "textarea":
        Tt("invalid", t), cn(t, l.value, l.defaultValue, l.children);
    }
    n = l.children, typeof n != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || l.suppressHydrationWarning === !0 || zg(t.textContent, n) ? (l.popover != null && (Tt("beforetoggle", t), Tt("toggle", t)), l.onScroll != null && Tt("scroll", t), l.onScrollEnd != null && Tt("scrollend", t), l.onClick != null && (t.onclick = wn), t = !0) : t = !1, t || Jl(e, !0);
  }
  function hs(e) {
    for (ea = e.return; ea; )
      switch (ea.tag) {
        case 5:
        case 31:
        case 13:
          Va = !1;
          return;
        case 27:
        case 3:
          Va = !0;
          return;
        default:
          ea = ea.return;
      }
  }
  function fo(e) {
    if (e !== ea) return !1;
    if (!bt) return hs(e), bt = !0, !1;
    var t = e.tag, n;
    if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = !(n !== "form" && n !== "button") || Wf(e.type, e.memoizedProps)), n = !n), n && on && Jl(e), hs(e), t === 13) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(u(317));
      on = Kg(e);
    } else if (t === 31) {
      if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(u(317));
      on = Kg(e);
    } else
      t === 27 ? (t = on, di(e.type) ? (e = ld, ld = null, on = e) : on = t) : on = ea ? Za(e.stateNode.nextSibling) : null;
    return !0;
  }
  function Bi() {
    on = ea = null, bt = !1;
  }
  function yc() {
    var e = Wl;
    return e !== null && (Aa === null ? Aa = e : Aa.push.apply(
      Aa,
      e
    ), Wl = null), e;
  }
  function ir(e) {
    Wl === null ? Wl = [e] : Wl.push(e);
  }
  var xc = Rt(null), Li = null, Bl = null;
  function $l(e, t, n) {
    He(xc, t._currentValue), t._currentValue = n;
  }
  function Ll(e) {
    e._currentValue = xc.current, St(xc);
  }
  function ms(e, t, n) {
    for (; e !== null; ) {
      var l = e.alternate;
      if ((e.childLanes & t) !== t ? (e.childLanes |= t, l !== null && (l.childLanes |= t)) : l !== null && (l.childLanes & t) !== t && (l.childLanes |= t), e === n) break;
      e = e.return;
    }
  }
  function wc(e, t, n, l) {
    var o = e.child;
    for (o !== null && (o.return = e); o !== null; ) {
      var r = o.dependencies;
      if (r !== null) {
        var h = o.child;
        r = r.firstContext;
        e: for (; r !== null; ) {
          var y = r;
          r = o;
          for (var A = 0; A < t.length; A++)
            if (y.context === t[A]) {
              r.lanes |= n, y = r.alternate, y !== null && (y.lanes |= n), ms(
                r.return,
                n,
                e
              ), l || (h = null);
              break e;
            }
          r = y.next;
        }
      } else if (o.tag === 18) {
        if (h = o.return, h === null) throw Error(u(341));
        h.lanes |= n, r = h.alternate, r !== null && (r.lanes |= n), ms(h, n, e), h = null;
      } else
        o.tag === 13 && o.memoizedState !== null && o.memoizedState.dehydrated === null ? (o.lanes |= n, h = o.alternate, h !== null && (h.lanes |= n), ms(
          o.return,
          n,
          e
        ), h = o.child, h = h !== null ? h.sibling : null) : h = o.child;
      if (h !== null) h.return = o;
      else
        for (h = o; h !== null; ) {
          if (h === e) {
            h = null;
            break;
          }
          if (o = h.sibling, o !== null) {
            o.return = h.return, h = o;
            break;
          }
          h = h.return;
        }
      o = h;
    }
  }
  function Ui(e, t, n, l) {
    e = null;
    for (var o = t, r = !1; o !== null; ) {
      if (!r) {
        if ((o.flags & 524288) !== 0) r = !0;
        else if ((o.flags & 262144) !== 0) break;
      }
      if (o.tag === 10) {
        var h = o.alternate;
        if (h === null) throw Error(u(387));
        if (h = h.memoizedProps, h !== null) {
          var y = o.type;
          _a(o.pendingProps.value, h.value) || (e !== null ? e.push(y) : e = [y]);
        }
      } else if (o === je.current) {
        if (h = o.alternate, h === null) throw Error(u(387));
        h.memoizedState.memoizedState !== o.memoizedState.memoizedState && (e !== null ? e.push(Uo) : e = [Uo]);
      }
      o = o.return;
    }
    return e !== null && wc(
      t,
      e,
      n,
      l
    ), t.flags |= 262144, e !== null;
  }
  function gs(e) {
    for (e = e.firstContext; e !== null; ) {
      if (!_a(
        e.context._currentValue,
        e.memoizedValue
      ))
        return !0;
      e = e.next;
    }
    return !1;
  }
  function Hi(e) {
    Li = e, Bl = null, e = e.dependencies, e !== null && (e.firstContext = null);
  }
  function ia(e) {
    return u0(Li, e);
  }
  function ps(e, t) {
    return Li === null && Hi(e), u0(e, t);
  }
  function u0(e, t) {
    var n = t._currentValue;
    if (t = { context: t, memoizedValue: n, next: null }, Bl === null) {
      if (e === null) throw Error(u(308));
      Bl = t, e.dependencies = { lanes: 0, firstContext: t }, e.flags |= 524288;
    } else Bl = Bl.next = t;
    return n;
  }
  var iy = typeof AbortController < "u" ? AbortController : function() {
    var e = [], t = this.signal = {
      aborted: !1,
      addEventListener: function(n, l) {
        e.push(l);
      }
    };
    this.abort = function() {
      t.aborted = !0, e.forEach(function(n) {
        return n();
      });
    };
  }, oy = a.unstable_scheduleCallback, ry = a.unstable_NormalPriority, Yn = {
    $$typeof: ne,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function Sc() {
    return {
      controller: new iy(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function or(e) {
    e.refCount--, e.refCount === 0 && oy(ry, function() {
      e.controller.abort();
    });
  }
  function c0(e, t) {
    if ((e.pendingLanes & 4194048) !== 0) {
      var n = e.transitionTypes;
      for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
        var l = t[e];
        n.indexOf(l) === -1 && n.push(l);
      }
    }
  }
  var rr = null;
  function sy(e) {
    var t = e.transitionTypes;
    return e.transitionTypes = null, t;
  }
  var sr = null, Ec = 0, ji = 0, ho = null;
  function uy(e, t) {
    if (sr === null) {
      var n = sr = [];
      Ec = 0, ji = qf(), ho = {
        status: "pending",
        value: void 0,
        then: function(l) {
          n.push(l);
        }
      };
    }
    return Ec++, t.then(f0, f0), t;
  }
  function f0() {
    if (--Ec === 0 && (rr = null, sr !== null)) {
      ho !== null && (ho.status = "fulfilled");
      var e = sr;
      sr = null, ji = 0, ho = null;
      for (var t = 0; t < e.length; t++) (0, e[t])();
    }
  }
  function cy(e, t) {
    var n = [], l = {
      status: "pending",
      value: null,
      reason: null,
      then: function(o) {
        n.push(o);
      }
    };
    return e.then(
      function() {
        l.status = "fulfilled", l.value = t;
        for (var o = 0; o < n.length; o++) (0, n[o])(t);
      },
      function(o) {
        for (l.status = "rejected", l.reason = o, o = 0; o < n.length; o++)
          (0, n[o])(void 0);
      }
    ), l;
  }
  var d0 = he.S;
  he.S = function(e, t) {
    if (lg = qe(), typeof t == "object" && t !== null && typeof t.then == "function" && uy(e, t), rr !== null)
      for (var n = _o; n !== null; )
        c0(n, rr), n = n.next;
    if (n = e.types, n !== null) {
      for (var l = _o; l !== null; )
        c0(l, n), l = l.next;
      if (ji !== 0) {
        l = rr, l === null && (l = rr = []);
        for (var o = 0; o < n.length; o++) {
          var r = n[o];
          l.indexOf(r) === -1 && l.push(r);
        }
      }
    }
    d0 !== null && d0(e, t);
  };
  var qi = Rt(null);
  function Mc() {
    var e = qi.current;
    return e !== null ? e : an.pooledCache;
  }
  function vs(e, t) {
    t === null ? He(qi, qi.current) : He(qi, t.pool);
  }
  function h0() {
    var e = Mc();
    return e === null ? null : { parent: Yn._currentValue, pool: e };
  }
  var mo = Error(u(460)), Tc = Error(u(474)), bs = Error(u(542)), ys = { then: function() {
  } };
  function m0(e) {
    return e = e.status, e === "fulfilled" || e === "rejected";
  }
  function g0(e, t, n) {
    switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(wn, wn), t = n), t.status) {
      case "fulfilled":
        return t.value;
      case "rejected":
        throw e = t.reason, v0(e), e === void 0 && !("reason" in t) ? Error(u(600)) : e;
      default:
        if (typeof t.status == "string") t.then(wn, wn);
        else {
          if (e = an, e !== null && 100 < e.shellSuspendCounter)
            throw Error(u(482));
          e = t, e.status = "pending", e.then(
            function(l) {
              if (t.status === "pending") {
                var o = t;
                o.status = "fulfilled", o.value = l;
              }
            },
            function(l) {
              if (t.status === "pending") {
                var o = t;
                o.status = "rejected", o.reason = l;
              }
            }
          );
        }
        switch (t.status) {
          case "fulfilled":
            return t.value;
          case "rejected":
            throw e = t.reason, v0(e), e;
        }
        throw Xi = t, mo;
    }
  }
  function Gi(e) {
    try {
      var t = e._init;
      return t(e._payload);
    } catch (n) {
      throw n !== null && typeof n == "object" && typeof n.then == "function" ? (Xi = n, mo) : n;
    }
  }
  var Xi = null;
  function p0() {
    if (Xi === null) throw Error(u(459));
    var e = Xi;
    return Xi = null, e;
  }
  function v0(e) {
    if (e === mo || e === bs)
      throw Error(u(483));
  }
  var go = null, ur = 0;
  function xs(e) {
    var t = ur;
    return ur += 1, go === null && (go = []), g0(go, e, t);
  }
  function Il(e, t) {
    t = t.props.ref, e.ref = t !== void 0 ? t : null;
  }
  function ws(e, t) {
    throw t.$$typeof === G ? Error(u(525)) : (e = Object.prototype.toString.call(t), Error(
      u(
        31,
        e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e
      )
    ));
  }
  function b0(e) {
    function t(j, k) {
      if (e) {
        var X = j.deletions;
        X === null ? (j.deletions = [k], j.flags |= 16) : X.push(k);
      }
    }
    function n(j, k) {
      if (!e) return null;
      for (; k !== null; )
        t(j, k), k = k.sibling;
      return null;
    }
    function l(j) {
      for (var k = /* @__PURE__ */ new Map(); j !== null; )
        j.key === null ? k.set(j.index, j) : k.set(j.key, j), j = j.sibling;
      return k;
    }
    function o(j, k) {
      return j = Dl(j, k), j.index = 0, j.sibling = null, j;
    }
    function r(j, k, X) {
      return j.index = X, e ? (X = j.alternate, X !== null ? (X = X.index, X < k ? (j.flags |= 2, k) : X) : (j.flags |= 134217730, k)) : (j.flags |= 1048576, k);
    }
    function h(j) {
      return e && j.alternate === null && (j.flags |= 134217730), j;
    }
    function y(j, k, X, se) {
      return k === null || k.tag !== 6 ? (k = gc(X, j.mode, se), k.return = j, k) : (k = o(k, X), k.return = j, k);
    }
    function A(j, k, X, se) {
      var Ue = X.type;
      return Ue === ee ? (j = $(
        j,
        k,
        X.props.children,
        se,
        X.key
      ), Il(j, X), j) : k !== null && (k.elementType === Ue || typeof Ue == "object" && Ue !== null && Ue.$$typeof === re && Gi(Ue) === k.type) ? (k = o(k, X.props), Il(k, X), k.return = j, k) : (k = cs(
        X.type,
        X.key,
        X.props,
        null,
        j.mode,
        se
      ), Il(k, X), k.return = j, k);
    }
    function q(j, k, X, se) {
      return k === null || k.tag !== 4 || k.stateNode.containerInfo !== X.containerInfo || k.stateNode.implementation !== X.implementation ? (k = pc(X, j.mode, se), k.return = j, k) : (k = o(k, X.children || []), k.return = j, k);
    }
    function $(j, k, X, se, Ue) {
      return k === null || k.tag !== 7 ? (k = ki(
        X,
        j.mode,
        se,
        Ue
      ), k.return = j, k) : (k = o(k, X), k.return = j, k);
    }
    function ue(j, k, X) {
      if (typeof k == "string" && k !== "" || typeof k == "number" || typeof k == "bigint")
        return k = gc(
          "" + k,
          j.mode,
          X
        ), k.return = j, k;
      if (typeof k == "object" && k !== null) {
        switch (k.$$typeof) {
          case pe:
            return X = cs(
              k.type,
              k.key,
              k.props,
              null,
              j.mode,
              X
            ), Il(X, k), X.return = j, X;
          case Ee:
            return k = pc(
              k,
              j.mode,
              X
            ), k.return = j, k;
          case re:
            return k = Gi(k), ue(j, k, X);
        }
        if (Ne(k) || me(k))
          return k = ki(
            k,
            j.mode,
            X,
            null
          ), k.return = j, k;
        if (typeof k.then == "function")
          return ue(j, xs(k), X);
        if (k.$$typeof === ne)
          return ue(
            j,
            ps(j, k),
            X
          );
        ws(j, k);
      }
      return null;
    }
    function H(j, k, X, se) {
      var Ue = k !== null ? k.key : null;
      if (typeof X == "string" && X !== "" || typeof X == "number" || typeof X == "bigint")
        return Ue !== null ? null : y(j, k, "" + X, se);
      if (typeof X == "object" && X !== null) {
        switch (X.$$typeof) {
          case pe:
            return X.key === Ue ? A(j, k, X, se) : null;
          case Ee:
            return X.key === Ue ? q(j, k, X, se) : null;
          case re:
            return X = Gi(X), H(j, k, X, se);
        }
        if (Ne(X) || me(X))
          return Ue !== null ? null : $(j, k, X, se, null);
        if (typeof X.then == "function")
          return H(
            j,
            k,
            xs(X),
            se
          );
        if (X.$$typeof === ne)
          return H(
            j,
            k,
            ps(j, X),
            se
          );
        ws(j, X);
      }
      return null;
    }
    function Q(j, k, X, se, Ue) {
      if (typeof se == "string" && se !== "" || typeof se == "number" || typeof se == "bigint")
        return j = j.get(X) || null, y(k, j, "" + se, Ue);
      if (typeof se == "object" && se !== null) {
        switch (se.$$typeof) {
          case pe:
            return j = j.get(
              se.key === null ? X : se.key
            ) || null, A(k, j, se, Ue);
          case Ee:
            return j = j.get(
              se.key === null ? X : se.key
            ) || null, q(k, j, se, Ue);
          case re:
            return se = Gi(se), Q(
              j,
              k,
              X,
              se,
              Ue
            );
        }
        if (Ne(se) || me(se))
          return j = j.get(X) || null, $(k, j, se, Ue, null);
        if (typeof se.then == "function")
          return Q(
            j,
            k,
            X,
            xs(se),
            Ue
          );
        if (se.$$typeof === ne)
          return Q(
            j,
            k,
            X,
            ps(k, se),
            Ue
          );
        ws(k, se);
      }
      return null;
    }
    function ze(j, k, X, se) {
      for (var Ue = null, zt = null, Ve = k, et = k = 0, Qn = null; Ve !== null && et < X.length; et++) {
        Ve.index > et ? (Qn = Ve, Ve = null) : Qn = Ve.sibling;
        var Nt = H(
          j,
          Ve,
          X[et],
          se
        );
        if (Nt === null) {
          Ve === null && (Ve = Qn);
          break;
        }
        e && Ve && Nt.alternate === null && t(j, Ve), k = r(Nt, k, et), zt === null ? Ue = Nt : zt.sibling = Nt, zt = Nt, Ve = Qn;
      }
      if (et === X.length)
        return n(j, Ve), bt && kl(j, et), Ue;
      if (Ve === null) {
        for (; et < X.length; et++)
          Ve = ue(j, X[et], se), Ve !== null && (k = r(
            Ve,
            k,
            et
          ), zt === null ? Ue = Ve : zt.sibling = Ve, zt = Ve);
        return bt && kl(j, et), Ue;
      }
      for (Ve = l(Ve); et < X.length; et++)
        Qn = Q(
          Ve,
          j,
          et,
          X[et],
          se
        ), Qn !== null && (e && (Nt = Qn.alternate, Nt !== null && Ve.delete(Nt.key === null ? et : Nt.key)), k = r(
          Qn,
          k,
          et
        ), zt === null ? Ue = Qn : zt.sibling = Qn, zt = Qn);
      return e && Ve.forEach(function(vi) {
        return t(j, vi);
      }), bt && kl(j, et), Ue;
    }
    function Ge(j, k, X, se) {
      if (X == null) throw Error(u(151));
      for (var Ue = null, zt = null, Ve = k, et = k = 0, Qn = null, Nt = X.next(); Ve !== null && !Nt.done; et++, Nt = X.next()) {
        Ve.index > et ? (Qn = Ve, Ve = null) : Qn = Ve.sibling;
        var vi = H(j, Ve, Nt.value, se);
        if (vi === null) {
          Ve === null && (Ve = Qn);
          break;
        }
        e && Ve && vi.alternate === null && t(j, Ve), k = r(vi, k, et), zt === null ? Ue = vi : zt.sibling = vi, zt = vi, Ve = Qn;
      }
      if (Nt.done)
        return n(j, Ve), bt && kl(j, et), Ue;
      if (Ve === null) {
        for (; !Nt.done; et++, Nt = X.next())
          Nt = ue(j, Nt.value, se), Nt !== null && (k = r(Nt, k, et), zt === null ? Ue = Nt : zt.sibling = Nt, zt = Nt);
        return bt && kl(j, et), Ue;
      }
      for (Ve = l(Ve); !Nt.done; et++, Nt = X.next())
        Nt = Q(Ve, j, et, Nt.value, se), Nt !== null && (e && (Qn = Nt.alternate, Qn !== null && Ve.delete(
          Qn.key === null ? et : Qn.key
        )), k = r(Nt, k, et), zt === null ? Ue = Nt : zt.sibling = Nt, zt = Nt);
      return e && Ve.forEach(function(F2) {
        return t(j, F2);
      }), bt && kl(j, et), Ue;
    }
    function dt(j, k, X, se) {
      if (typeof X == "object" && X !== null && X.type === ee && X.key === null && X.props.ref === void 0 && (X = X.props.children), typeof X == "object" && X !== null) {
        switch (X.$$typeof) {
          case pe:
            e: {
              for (var Ue = X.key; k !== null; ) {
                if (k.key === Ue) {
                  if (Ue = X.type, Ue === ee) {
                    if (k.tag === 7) {
                      n(
                        j,
                        k.sibling
                      ), se = o(
                        k,
                        X.props.children
                      ), Il(se, X), se.return = j, j = se;
                      break e;
                    }
                  } else if (k.elementType === Ue || typeof Ue == "object" && Ue !== null && Ue.$$typeof === re && Gi(Ue) === k.type) {
                    n(
                      j,
                      k.sibling
                    ), se = o(k, X.props), Il(se, X), se.return = j, j = se;
                    break e;
                  }
                  n(j, k);
                  break;
                } else t(j, k);
                k = k.sibling;
              }
              X.type === ee ? (se = ki(
                X.props.children,
                j.mode,
                se,
                X.key
              ), Il(se, X), se.return = j, j = se) : (se = cs(
                X.type,
                X.key,
                X.props,
                null,
                j.mode,
                se
              ), Il(se, X), se.return = j, j = se);
            }
            return h(j);
          case Ee:
            e: {
              for (Ue = X.key; k !== null; ) {
                if (k.key === Ue)
                  if (k.tag === 4 && k.stateNode.containerInfo === X.containerInfo && k.stateNode.implementation === X.implementation) {
                    n(
                      j,
                      k.sibling
                    ), se = o(k, X.children || []), se.return = j, j = se;
                    break e;
                  } else {
                    n(j, k);
                    break;
                  }
                else t(j, k);
                k = k.sibling;
              }
              se = pc(X, j.mode, se), se.return = j, j = se;
            }
            return h(j);
          case re:
            return X = Gi(X), dt(
              j,
              k,
              X,
              se
            );
        }
        if (Ne(X))
          return ze(
            j,
            k,
            X,
            se
          );
        if (me(X)) {
          if (Ue = me(X), typeof Ue != "function") throw Error(u(150));
          return X = Ue.call(X), Ge(
            j,
            k,
            X,
            se
          );
        }
        if (typeof X.then == "function")
          return dt(
            j,
            k,
            xs(X),
            se
          );
        if (X.$$typeof === ne)
          return dt(
            j,
            k,
            ps(j, X),
            se
          );
        ws(j, X);
      }
      return typeof X == "string" && X !== "" || typeof X == "number" || typeof X == "bigint" ? (X = "" + X, k !== null && k.tag === 6 ? (n(j, k.sibling), se = o(k, X), se.return = j, j = se) : (n(j, k), se = gc(X, j.mode, se), se.return = j, j = se), h(j)) : n(j, k);
    }
    return function(j, k, X, se) {
      try {
        ur = 0;
        var Ue = dt(
          j,
          k,
          X,
          se
        );
        return go = null, Ue;
      } catch (Ve) {
        if (Ve === mo || Ve === bs) throw Ve;
        var zt = Ea(29, Ve, null, j.mode);
        return zt.lanes = se, zt.return = j, zt;
      } finally {
      }
    };
  }
  var Yi = b0(!0), y0 = b0(!1), Pl = !1;
  function Ac(e) {
    e.updateQueue = {
      baseState: e.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function Rc(e, t) {
    e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
      baseState: e.baseState,
      firstBaseUpdate: e.firstBaseUpdate,
      lastBaseUpdate: e.lastBaseUpdate,
      shared: e.shared,
      callbacks: null
    });
  }
  function ei(e) {
    return { lane: e, tag: 0, payload: null, callback: null, next: null };
  }
  function ti(e, t, n) {
    var l = e.updateQueue;
    if (l === null) return null;
    if (l = l.shared, (Gt & 2) !== 0) {
      var o = l.pending;
      return o === null ? t.next = t : (t.next = o.next, o.next = t), l.pending = t, t = us(e), n0(e, null, n), t;
    }
    return ss(e, l, t, n), us(e);
  }
  function cr(e, t, n) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (n & 4194048) !== 0)) {
      var l = t.lanes;
      l &= e.pendingLanes, n |= l, t.lanes = n, mt(e, n);
    }
  }
  function Cc(e, t) {
    var n = e.updateQueue, l = e.alternate;
    if (l !== null && (l = l.updateQueue, n === l)) {
      var o = null, r = null;
      if (n = n.firstBaseUpdate, n !== null) {
        do {
          var h = {
            lane: n.lane,
            tag: n.tag,
            payload: n.payload,
            callback: null,
            next: null
          };
          r === null ? o = r = h : r = r.next = h, n = n.next;
        } while (n !== null);
        r === null ? o = r = t : r = r.next = t;
      } else o = r = t;
      n = {
        baseState: l.baseState,
        firstBaseUpdate: o,
        lastBaseUpdate: r,
        shared: l.shared,
        callbacks: l.callbacks
      }, e.updateQueue = n;
      return;
    }
    e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
  }
  var zc = !1;
  function fr() {
    if (zc) {
      var e = ho;
      if (e !== null) throw e;
    }
  }
  function dr(e, t, n, l) {
    zc = !1;
    var o = e.updateQueue;
    Pl = !1;
    var r = o.firstBaseUpdate, h = o.lastBaseUpdate, y = o.shared.pending;
    if (y !== null) {
      o.shared.pending = null;
      var A = y, q = A.next;
      A.next = null, h === null ? r = q : h.next = q, h = A;
      var $ = e.alternate;
      $ !== null && ($ = $.updateQueue, y = $.lastBaseUpdate, y !== h && (y === null ? $.firstBaseUpdate = q : y.next = q, $.lastBaseUpdate = A));
    }
    if (r !== null) {
      var ue = o.baseState;
      h = 0, $ = q = A = null, y = r;
      do {
        var H = y.lane & -536870913, Q = H !== y.lane;
        if (Q ? (Ct & H) === H : (l & H) === H) {
          H !== 0 && H === ji && (zc = !0), $ !== null && ($ = $.next = {
            lane: 0,
            tag: y.tag,
            payload: y.payload,
            callback: null,
            next: null
          });
          e: {
            var ze = e, Ge = y;
            H = t;
            var dt = n;
            switch (Ge.tag) {
              case 1:
                if (ze = Ge.payload, typeof ze == "function") {
                  ue = ze.call(dt, ue, H);
                  break e;
                }
                ue = ze;
                break e;
              case 3:
                ze.flags = ze.flags & -65537 | 128;
              case 0:
                if (ze = Ge.payload, H = typeof ze == "function" ? ze.call(dt, ue, H) : ze, H == null) break e;
                ue = J({}, ue, H);
                break e;
              case 2:
                Pl = !0;
            }
          }
          H = y.callback, H !== null && (e.flags |= 64, Q && (e.flags |= 8192), Q = o.callbacks, Q === null ? o.callbacks = [H] : Q.push(H));
        } else
          Q = {
            lane: H,
            tag: y.tag,
            payload: y.payload,
            callback: y.callback,
            next: null
          }, $ === null ? (q = $ = Q, A = ue) : $ = $.next = Q, h |= H;
        if (y = y.next, y === null) {
          if (y = o.shared.pending, y === null)
            break;
          Q = y, y = Q.next, Q.next = null, o.lastBaseUpdate = Q, o.shared.pending = null;
        }
      } while (!0);
      $ === null && (A = ue), o.baseState = A, o.firstBaseUpdate = q, o.lastBaseUpdate = $, r === null && (o.shared.lanes = 0), si |= h, e.lanes = h, e.memoizedState = ue;
    }
  }
  function x0(e, t) {
    if (typeof e != "function")
      throw Error(u(191, e));
    e.call(t);
  }
  function w0(e, t) {
    var n = e.callbacks;
    if (n !== null)
      for (e.callbacks = null, e = 0; e < n.length; e++)
        x0(n[e], t);
  }
  var ni = Rt(null), Ss = Rt(0);
  function S0(e, t) {
    e = Gl, He(Ss, e), He(ni, t), Gl = e | t.baseLanes;
  }
  function Oc() {
    He(Ss, Gl), He(ni, ni.current);
  }
  function _c() {
    Gl = Ss.current, St(ni), St(Ss);
  }
  var oa = Rt(null), fa = null;
  function ai(e) {
    var t = e.alternate;
    He(ra, ra.current & 1), He(oa, e), fa === null && (t === null || ni.current !== null || t.memoizedState !== null) && (fa = e);
  }
  function Nc(e) {
    He(ra, ra.current), He(oa, e), fa === null && (fa = e);
  }
  function E0(e) {
    e.tag === 22 ? (He(ra, ra.current), He(oa, e), fa === null && (fa = e)) : li();
  }
  function li() {
    He(ra, ra.current), He(oa, oa.current);
  }
  function Na(e) {
    St(oa), fa === e && (fa = null), St(ra);
  }
  var ra = Rt(0);
  function hr(e, t) {
    He(oa, oa.current), He(ra, t);
  }
  function Dc(e) {
    St(ra), St(oa), fa === e && (fa = null);
  }
  function Es(e) {
    for (var t = e; t !== null; ) {
      if (t.tag === 13) {
        var n = t.memoizedState;
        if (n !== null && (n = n.dehydrated, n === null || nd(n) || ad(n)))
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
  var Ul = 0, ft = null, Pt = null, Fn = null, Ms = !1, po = !1, Fi = !1, Ts = 0, mr = 0, vo = null, fy = 0;
  function Nn() {
    throw Error(u(321));
  }
  function kc(e, t) {
    if (t === null) return !1;
    for (var n = 0; n < t.length && n < e.length; n++)
      if (!_a(e[n], t[n])) return !1;
    return !0;
  }
  function Bc(e, t, n, l, o, r) {
    return Ul = r, ft = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, he.H = e === null || e.memoizedState === null ? om : rm, Fi = !1, r = n(l, o), Fi = !1, po && (r = T0(
      t,
      n,
      l,
      o
    )), M0(e), r;
  }
  function M0(e) {
    he.H = Ns;
    var t = Pt !== null && Pt.next !== null;
    if (Ul = 0, Fn = Pt = ft = null, Ms = !1, mr = 0, vo = null, t) throw Error(u(300));
    e === null || Vn || (e = e.dependencies, e !== null && gs(e) && (Vn = !0));
  }
  function T0(e, t, n, l) {
    ft = e;
    var o = 0;
    do {
      if (po && (vo = null), mr = 0, po = !1, 25 <= o) throw Error(u(301));
      if (o += 1, Fn = Pt = null, e.updateQueue != null) {
        var r = e.updateQueue;
        r.lastEffect = null, r.events = null, r.stores = null, r.memoCache != null && (r.memoCache.index = 0);
      }
      he.H = yy, r = t(n, l);
    } while (po);
    return r;
  }
  function dy() {
    var e = he.H, t = e.useState()[0];
    return t = typeof t.then == "function" ? gr(t) : t, e = e.useState()[0], (Pt !== null ? Pt.memoizedState : null) !== e && (ft.flags |= 1024), t;
  }
  function Lc() {
    var e = Ts !== 0;
    return Ts = 0, e;
  }
  function Uc(e, t, n) {
    t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
  }
  function Hc(e) {
    if (Ms) {
      for (e = e.memoizedState; e !== null; ) {
        var t = e.queue;
        t !== null && (t.pending = null), e = e.next;
      }
      Ms = !1;
    }
    Ul = 0, Fn = Pt = ft = null, po = !1, mr = Ts = 0, vo = null;
  }
  function ba() {
    var e = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return Fn === null ? ft.memoizedState = Fn = e : Fn = Fn.next = e, Fn;
  }
  function Ln() {
    if (Pt === null) {
      var e = ft.alternate;
      e = e !== null ? e.memoizedState : null;
    } else e = Pt.next;
    var t = Fn === null ? ft.memoizedState : Fn.next;
    if (t !== null)
      Fn = t, Pt = e;
    else {
      if (e === null)
        throw ft.alternate === null ? Error(u(467)) : Error(u(310));
      Pt = e, e = {
        memoizedState: Pt.memoizedState,
        baseState: Pt.baseState,
        baseQueue: Pt.baseQueue,
        queue: Pt.queue,
        next: null
      }, Fn === null ? ft.memoizedState = Fn = e : Fn = Fn.next = e;
    }
    return Fn;
  }
  function As() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function gr(e) {
    var t = mr;
    return mr += 1, vo === null && (vo = []), e = g0(vo, e, t), t = ft, (Fn === null ? t.memoizedState : Fn.next) === null && (t = t.alternate, he.H = t === null || t.memoizedState === null ? om : rm), e;
  }
  function Rs(e) {
    if (e !== null && typeof e == "object") {
      if (typeof e.then == "function") return gr(e);
      if (e.$$typeof === W) return;
      if (e.$$typeof === ne) return ia(e);
    }
    throw Error(u(438, String(e)));
  }
  function jc(e) {
    var t = null, n = ft.updateQueue;
    if (n !== null && (t = n.memoCache), t == null) {
      var l = ft.alternate;
      l !== null && (l = l.updateQueue, l !== null && (l = l.memoCache, l != null && (t = {
        data: l.data.map(function(o) {
          return o.slice();
        }),
        index: 0
      })));
    }
    if (t == null && (t = { data: [], index: 0 }), n === null && (n = As(), ft.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0)
      for (n = t.data[t.index] = Array(e), l = 0; l < e; l++)
        n[l] = Se;
    return t.index++, n;
  }
  function Hl(e, t) {
    return typeof t == "function" ? t(e) : t;
  }
  function Cs(e) {
    var t = Ln();
    return qc(t, Pt, e);
  }
  function qc(e, t, n) {
    var l = e.queue;
    if (l === null) throw Error(u(311));
    l.lastRenderedReducer = n;
    var o = e.baseQueue, r = l.pending;
    if (r !== null) {
      if (o !== null) {
        var h = o.next;
        o.next = r.next, r.next = h;
      }
      t.baseQueue = o = r, l.pending = null;
    }
    if (r = e.baseState, o === null) e.memoizedState = r;
    else {
      t = o.next;
      var y = h = null, A = null, q = t, $ = !1;
      do {
        var ue = q.lane & -536870913;
        if (ue !== q.lane ? (Ct & ue) === ue : (Ul & ue) === ue) {
          var H = q.revertLane;
          if (H === 0)
            A !== null && (A = A.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: q.action,
              hasEagerState: q.hasEagerState,
              eagerState: q.eagerState,
              next: null
            }), ue === ji && ($ = !0);
          else if ((Ul & H) === H) {
            q = q.next, H === ji && ($ = !0);
            continue;
          } else
            ue = {
              lane: 0,
              revertLane: q.revertLane,
              gesture: null,
              action: q.action,
              hasEagerState: q.hasEagerState,
              eagerState: q.eagerState,
              next: null
            }, A === null ? (y = A = ue, h = r) : A = A.next = ue, ft.lanes |= H, si |= H;
          ue = q.action, Fi && n(r, ue), r = q.hasEagerState ? q.eagerState : n(r, ue);
        } else
          H = {
            lane: ue,
            revertLane: q.revertLane,
            gesture: q.gesture,
            action: q.action,
            hasEagerState: q.hasEagerState,
            eagerState: q.eagerState,
            next: null
          }, A === null ? (y = A = H, h = r) : A = A.next = H, ft.lanes |= ue, si |= ue;
        q = q.next;
      } while (q !== null && q !== t);
      if (A === null ? h = r : A.next = y, !_a(r, e.memoizedState) && (Vn = !0, $ && (n = ho, n !== null)))
        throw n;
      e.memoizedState = r, e.baseState = h, e.baseQueue = A, l.lastRenderedState = r;
    }
    return o === null && (l.lanes = 0), [e.memoizedState, l.dispatch];
  }
  function Gc(e) {
    var t = Ln(), n = t.queue;
    if (n === null) throw Error(u(311));
    n.lastRenderedReducer = e;
    var l = n.dispatch, o = n.pending, r = t.memoizedState;
    if (o !== null) {
      n.pending = null;
      var h = o = o.next;
      do
        r = e(r, h.action), h = h.next;
      while (h !== o);
      _a(r, t.memoizedState) || (Vn = !0), t.memoizedState = r, t.baseQueue === null && (t.baseState = r), n.lastRenderedState = r;
    }
    return [r, l];
  }
  function A0(e, t, n) {
    var l = ft, o = Ln(), r = bt;
    if (r) {
      if (n === void 0) throw Error(u(407));
      n = n();
    } else n = t();
    var h = !_a(
      (Pt || o).memoizedState,
      n
    );
    if (h && (o.memoizedState = n, Vn = !0), o = o.queue, Fc(z0.bind(null, l, o, e), [
      e
    ]), e = o.getSnapshot !== t || h || Fn !== null && (Fn.memoizedState.tag & 1) !== 0, bo(
      e ? 9 : 8,
      { destroy: void 0 },
      C0.bind(null, l, o, n, t),
      null
    ), e) {
      if (l.flags |= 2048, an === null) throw Error(u(349));
      r || (Ul & 127) !== 0 || R0(l, t, n);
    }
    return n;
  }
  function R0(e, t, n) {
    e.flags |= 16384, e = { getSnapshot: t, value: n }, t = ft.updateQueue, t === null ? (t = As(), ft.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
  }
  function C0(e, t, n, l) {
    t.value = n, t.getSnapshot = l, O0(t) && _0(e);
  }
  function z0(e, t, n) {
    return n(function() {
      O0(t) && _0(e);
    });
  }
  function O0(e) {
    var t = e.getSnapshot;
    e = e.value;
    try {
      var n = t();
      return !_a(e, n);
    } catch {
      return !0;
    }
  }
  function _0(e) {
    var t = Di(e, 2);
    t !== null && Ra(t, e, 2);
  }
  function Xc(e) {
    var t = ba();
    if (typeof e == "function") {
      var n = e;
      if (e = n(), Fi) {
        Zn(!0);
        try {
          n();
        } finally {
          Zn(!1);
        }
      }
    }
    return t.memoizedState = t.baseState = e, t.queue = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Hl,
      lastRenderedState: e
    }, t;
  }
  function N0(e, t, n, l) {
    return e.baseState = n, qc(
      e,
      Pt,
      typeof l == "function" ? l : Hl
    );
  }
  function hy(e, t, n, l, o) {
    if (_s(e)) throw Error(u(485));
    if (e = t.action, e !== null) {
      var r = {
        payload: o,
        action: e,
        next: null,
        isTransition: !0,
        status: "pending",
        value: null,
        reason: null,
        listeners: [],
        then: function(h) {
          r.listeners.push(h);
        }
      };
      he.T !== null ? n(!0) : r.isTransition = !1, l(r), n = t.pending, n === null ? (r.next = t.pending = r, D0(t, r)) : (r.next = n.next, t.pending = n.next = r);
    }
  }
  function D0(e, t) {
    var n = t.action, l = t.payload, o = e.state;
    if (t.isTransition) {
      var r = he.T, h = {};
      h.types = r !== null ? r.types : null, he.T = h;
      try {
        var y = n(o, l), A = he.S;
        A !== null && A(h, y), k0(e, t, y);
      } catch (q) {
        Yc(e, t, q);
      } finally {
        r !== null && h.types !== null && (r.types = h.types), he.T = r;
      }
    } else
      try {
        r = n(o, l), k0(e, t, r);
      } catch (q) {
        Yc(e, t, q);
      }
  }
  function k0(e, t, n) {
    n !== null && typeof n == "object" && typeof n.then == "function" ? n.then(
      function(l) {
        B0(e, t, l);
      },
      function(l) {
        return Yc(e, t, l);
      }
    ) : B0(e, t, n);
  }
  function B0(e, t, n) {
    t.status = "fulfilled", t.value = n, L0(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, D0(e, n)));
  }
  function Yc(e, t, n) {
    var l = e.pending;
    if (e.pending = null, l !== null) {
      l = l.next;
      do
        t.status = "rejected", t.reason = n, L0(t), t = t.next;
      while (t !== l);
    }
    e.action = null;
  }
  function L0(e) {
    e = e.listeners;
    for (var t = 0; t < e.length; t++) (0, e[t])();
  }
  function U0(e, t) {
    return t;
  }
  function H0(e, t) {
    if (bt) {
      var n = an.formState;
      if (n !== null) {
        e: {
          var l = ft;
          if (bt) {
            if (on) {
              t: {
                for (var o = on, r = Va; o.nodeType !== 8; ) {
                  if (!r) {
                    o = null;
                    break t;
                  }
                  if (o = Za(
                    o.nextSibling
                  ), o === null) {
                    o = null;
                    break t;
                  }
                }
                r = o.data, o = r === "F!" || r === "F" ? o : null;
              }
              if (o) {
                on = Za(
                  o.nextSibling
                ), l = o.data === "F!";
                break e;
              }
            }
            Jl(l);
          }
          l = !1;
        }
        l && (t = n[0]);
      }
    }
    return n = ba(), n.memoizedState = n.baseState = t, l = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: U0,
      lastRenderedState: t
    }, n.queue = l, n = am.bind(
      null,
      ft,
      l
    ), l.dispatch = n, l = Xc(!1), r = Wc.bind(
      null,
      ft,
      !1,
      l.queue
    ), l = ba(), o = {
      state: t,
      dispatch: null,
      action: e,
      pending: null
    }, l.queue = o, n = hy.bind(
      null,
      ft,
      o,
      r,
      n
    ), o.dispatch = n, l.memoizedState = e, [t, n, !1];
  }
  function j0(e) {
    var t = Ln();
    return q0(t, Pt, e);
  }
  function q0(e, t, n) {
    if (t = qc(
      e,
      t,
      U0
    )[0], e = Cs(Hl)[0], typeof t == "object" && t !== null && typeof t.then == "function")
      try {
        var l = gr(t);
      } catch (h) {
        throw h === mo ? bs : h;
      }
    else l = t;
    t = Ln();
    var o = t.queue, r = o.dispatch;
    return n !== t.memoizedState && (ft.flags |= 2048, bo(
      9,
      { destroy: void 0 },
      my.bind(null, o, n),
      null
    )), [l, r, e];
  }
  function my(e, t) {
    e.action = t;
  }
  function G0(e) {
    var t = Ln(), n = Pt;
    if (n !== null)
      return q0(t, n, e);
    Ln(), t = t.memoizedState, n = Ln();
    var l = n.queue.dispatch;
    return n.memoizedState = e, [t, l, !1];
  }
  function bo(e, t, n, l) {
    return e = { tag: e, create: n, deps: l, inst: t, next: null }, t = ft.updateQueue, t === null && (t = As(), ft.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (l = n.next, n.next = e, e.next = l, t.lastEffect = e), e;
  }
  function X0() {
    return Ln().memoizedState;
  }
  function zs(e, t, n, l) {
    var o = ba();
    ft.flags |= e, o.memoizedState = bo(
      1 | t,
      { destroy: void 0 },
      n,
      l === void 0 ? null : l
    );
  }
  function Os(e, t, n, l) {
    var o = Ln();
    l = l === void 0 ? null : l;
    var r = o.memoizedState.inst;
    Pt !== null && l !== null && kc(l, Pt.memoizedState.deps) ? o.memoizedState = bo(t, r, n, l) : (ft.flags |= e, o.memoizedState = bo(
      1 | t,
      r,
      n,
      l
    ));
  }
  function Y0(e, t) {
    zs(8390656, 8, e, t);
  }
  function Fc(e, t) {
    Os(2048, 8, e, t);
  }
  function gy(e) {
    ft.flags |= 4;
    var t = ft.updateQueue;
    if (t === null)
      t = As(), ft.updateQueue = t, t.events = [e];
    else {
      var n = t.events;
      n === null ? t.events = [e] : n.push(e);
    }
  }
  function F0(e) {
    var t = Ln().memoizedState;
    return gy({ ref: t, nextImpl: e }), function() {
      if ((Gt & 2) !== 0) throw Error(u(440));
      return t.impl.apply(void 0, arguments);
    };
  }
  function V0(e, t) {
    return Os(4, 2, e, t);
  }
  function Q0(e, t) {
    return Os(4, 4, e, t);
  }
  function Z0(e, t) {
    if (typeof t == "function") {
      e = e();
      var n = t(e);
      return function() {
        typeof n == "function" ? n() : t(null);
      };
    }
    if (t != null)
      return e = e(), t.current = e, function() {
        t.current = null;
      };
  }
  function K0(e, t, n) {
    n = n != null ? n.concat([e]) : null, Os(4, 4, Z0.bind(null, t, e), n);
  }
  function Vc() {
  }
  function W0(e, t) {
    var n = Ln();
    t = t === void 0 ? null : t;
    var l = n.memoizedState;
    return t !== null && kc(t, l[1]) ? l[0] : (n.memoizedState = [e, t], e);
  }
  function J0(e, t) {
    var n = Ln();
    t = t === void 0 ? null : t;
    var l = n.memoizedState;
    if (t !== null && kc(t, l[1]))
      return l[0];
    if (l = e(), Fi) {
      Zn(!0);
      try {
        e();
      } finally {
        Zn(!1);
      }
    }
    return n.memoizedState = [l, t], l;
  }
  function Qc(e, t, n) {
    return n === void 0 || (Ul & 1073741824) !== 0 && (Ct & 261930) === 0 ? e.memoizedState = t : (e.memoizedState = n, e = og(), ft.lanes |= e, si |= e, n);
  }
  function $0(e, t, n, l) {
    return _a(n, t) ? n : ni.current !== null ? (e = Qc(e, n, l), _a(e, t) || (Vn = !0), e) : (Ul & 106) === 0 || (Ul & 1073741824) !== 0 && (Ct & 261930) === 0 ? (Vn = !0, e.memoizedState = n) : (e = og(), ft.lanes |= e, si |= e, t);
  }
  function I0(e, t, n, l, o) {
    var r = Re.p;
    Re.p = r !== 0 && 8 > r ? r : 8;
    var h = he.T, y = {};
    y.types = h !== null ? h.types : null, he.T = y, Wc(e, !1, t, n);
    try {
      var A = o(), q = he.S;
      if (q !== null && q(y, A), A !== null && typeof A == "object" && typeof A.then == "function") {
        var $ = cy(
          A,
          l
        );
        pr(
          e,
          t,
          $,
          La(e)
        );
      } else
        pr(
          e,
          t,
          l,
          La(e)
        );
    } catch (ue) {
      pr(
        e,
        t,
        { then: function() {
        }, status: "rejected", reason: ue },
        La()
      );
    } finally {
      Re.p = r, h !== null && y.types !== null && (h.types = y.types), he.T = h;
    }
  }
  function py() {
  }
  function Zc(e, t, n, l) {
    if (e.tag !== 5) throw Error(u(476));
    var o = P0(e).queue;
    I0(
      e,
      o,
      t,
      At,
      n === null ? py : function() {
        return em(e), n(l);
      }
    );
  }
  function P0(e) {
    var t = e.memoizedState;
    if (t !== null) return t;
    t = {
      memoizedState: At,
      baseState: At,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Hl,
        lastRenderedState: At
      },
      next: null
    };
    var n = {};
    return t.next = {
      memoizedState: n,
      baseState: n,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Hl,
        lastRenderedState: n
      },
      next: null
    }, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t;
  }
  function em(e) {
    var t = P0(e);
    t.next === null && (t = e.alternate.memoizedState), pr(
      e,
      t.next.queue,
      {},
      La()
    );
  }
  function Kc() {
    return ia(Uo);
  }
  function tm() {
    return Ln().memoizedState;
  }
  function nm() {
    return Ln().memoizedState;
  }
  function vy(e) {
    for (var t = e.return; t !== null; ) {
      switch (t.tag) {
        case 24:
        case 3:
          var n = La();
          e = ei(n);
          var l = ti(t, e, n);
          l !== null && (Ra(l, t, n), cr(l, t, n)), t = { cache: Sc() }, e.payload = t;
          return;
      }
      t = t.return;
    }
  }
  function by(e, t, n) {
    var l = La();
    n = {
      lane: l,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, _s(e) ? lm(t, n) : (n = hc(e, t, n, l), n !== null && (Ra(n, e, l), im(n, t, l)));
  }
  function am(e, t, n) {
    var l = La();
    pr(e, t, n, l);
  }
  function pr(e, t, n, l) {
    var o = {
      lane: l,
      revertLane: 0,
      gesture: null,
      action: n,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (_s(e)) lm(t, o);
    else {
      var r = e.alternate;
      if (e.lanes === 0 && (r === null || r.lanes === 0) && (r = t.lastRenderedReducer, r !== null))
        try {
          var h = t.lastRenderedState, y = r(h, n);
          if (o.hasEagerState = !0, o.eagerState = y, _a(y, h))
            return ss(e, t, o, 0), an === null && rs(), !1;
        } catch {
        } finally {
        }
      if (n = hc(e, t, o, l), n !== null)
        return Ra(n, e, l), im(n, t, l), !0;
    }
    return !1;
  }
  function Wc(e, t, n, l) {
    if (l = {
      lane: 2,
      revertLane: qf(),
      gesture: null,
      action: l,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, _s(e)) {
      if (t) throw Error(u(479));
    } else
      t = hc(
        e,
        n,
        l,
        2
      ), t !== null && Ra(t, e, 2);
  }
  function _s(e) {
    var t = e.alternate;
    return e === ft || t !== null && t === ft;
  }
  function lm(e, t) {
    po = Ms = !0;
    var n = e.pending;
    n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
  }
  function im(e, t, n) {
    if ((n & 4194048) !== 0) {
      var l = t.lanes;
      l &= e.pendingLanes, n |= l, t.lanes = n, mt(e, n);
    }
  }
  var Ns = {
    readContext: ia,
    use: Rs,
    useCallback: Nn,
    useContext: Nn,
    useEffect: Nn,
    useImperativeHandle: Nn,
    useLayoutEffect: Nn,
    useInsertionEffect: Nn,
    useMemo: Nn,
    useReducer: Nn,
    useRef: Nn,
    useState: Nn,
    useDebugValue: Nn,
    useDeferredValue: Nn,
    useTransition: Nn,
    useSyncExternalStore: Nn,
    useId: Nn,
    useHostTransitionStatus: Nn,
    useFormState: Nn,
    useActionState: Nn,
    useOptimistic: Nn,
    useMemoCache: Nn,
    useCacheRefresh: Nn,
    useEffectEvent: Nn
  }, om = {
    readContext: ia,
    use: Rs,
    useCallback: function(e, t) {
      return ba().memoizedState = [
        e,
        t === void 0 ? null : t
      ], e;
    },
    useContext: ia,
    useEffect: Y0,
    useImperativeHandle: function(e, t, n) {
      n = n != null ? n.concat([e]) : null, zs(
        4194308,
        4,
        Z0.bind(null, t, e),
        n
      );
    },
    useLayoutEffect: function(e, t) {
      return zs(4194308, 4, e, t);
    },
    useInsertionEffect: function(e, t) {
      zs(4, 2, e, t);
    },
    useMemo: function(e, t) {
      var n = ba();
      t = t === void 0 ? null : t;
      var l = e();
      if (Fi) {
        Zn(!0);
        try {
          e();
        } finally {
          Zn(!1);
        }
      }
      return n.memoizedState = [l, t], l;
    },
    useReducer: function(e, t, n) {
      var l = ba();
      if (n !== void 0) {
        var o = n(t);
        if (Fi) {
          Zn(!0);
          try {
            n(t);
          } finally {
            Zn(!1);
          }
        }
      } else o = t;
      return l.memoizedState = l.baseState = o, e = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: e,
        lastRenderedState: o
      }, l.queue = e, e = e.dispatch = by.bind(
        null,
        ft,
        e
      ), [l.memoizedState, e];
    },
    useRef: function(e) {
      var t = ba();
      return e = { current: e }, t.memoizedState = e;
    },
    useState: function(e) {
      e = Xc(e);
      var t = e.queue, n = am.bind(null, ft, t);
      return t.dispatch = n, [e.memoizedState, n];
    },
    useDebugValue: Vc,
    useDeferredValue: function(e, t) {
      var n = ba();
      return Qc(n, e, t);
    },
    useTransition: function() {
      var e = Xc(!1);
      return e = I0.bind(
        null,
        ft,
        e.queue,
        !0,
        !1
      ), ba().memoizedState = e, [!1, e];
    },
    useSyncExternalStore: function(e, t, n) {
      var l = ft, o = ba();
      if (bt) {
        if (n === void 0)
          throw Error(u(407));
        n = n();
      } else {
        if (n = t(), an === null)
          throw Error(u(349));
        (Ct & 127) !== 0 || R0(l, t, n);
      }
      o.memoizedState = n;
      var r = { value: n, getSnapshot: t };
      return o.queue = r, Y0(z0.bind(null, l, r, e), [
        e
      ]), l.flags |= 2048, bo(
        9,
        { destroy: void 0 },
        C0.bind(
          null,
          l,
          r,
          n,
          t
        ),
        null
      ), n;
    },
    useId: function() {
      var e = ba(), t = an.identifierPrefix;
      if (bt) {
        var n = hl, l = dl;
        n = (l & ~(1 << 32 - Ie(l) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = Ts++, 0 < n && (t += "H" + n.toString(32)), t += "_";
      } else
        n = fy++, t = "_" + t + "r_" + n.toString(32) + "_";
      return e.memoizedState = t;
    },
    useHostTransitionStatus: Kc,
    useFormState: H0,
    useActionState: H0,
    useOptimistic: function(e) {
      var t = ba();
      t.memoizedState = t.baseState = e;
      var n = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return t.queue = n, t = Wc.bind(
        null,
        ft,
        !0,
        n
      ), n.dispatch = t, [e, t];
    },
    useMemoCache: jc,
    useCacheRefresh: function() {
      return ba().memoizedState = vy.bind(
        null,
        ft
      );
    },
    useEffectEvent: function(e) {
      var t = ba(), n = { impl: e };
      return t.memoizedState = n, function() {
        if ((Gt & 2) !== 0)
          throw Error(u(440));
        return n.impl.apply(void 0, arguments);
      };
    }
  }, rm = {
    readContext: ia,
    use: Rs,
    useCallback: W0,
    useContext: ia,
    useEffect: Fc,
    useImperativeHandle: K0,
    useInsertionEffect: V0,
    useLayoutEffect: Q0,
    useMemo: J0,
    useReducer: Cs,
    useRef: X0,
    useState: function() {
      return Cs(Hl);
    },
    useDebugValue: Vc,
    useDeferredValue: function(e, t) {
      var n = Ln();
      return $0(
        n,
        Pt.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = Cs(Hl)[0], t = Ln().memoizedState;
      return [
        typeof e == "boolean" ? e : gr(e),
        t
      ];
    },
    useSyncExternalStore: A0,
    useId: tm,
    useHostTransitionStatus: Kc,
    useFormState: j0,
    useActionState: j0,
    useOptimistic: function(e, t) {
      var n = Ln();
      return N0(n, Pt, e, t);
    },
    useMemoCache: jc,
    useCacheRefresh: nm,
    useEffectEvent: F0
  }, yy = {
    readContext: ia,
    use: Rs,
    useCallback: W0,
    useContext: ia,
    useEffect: Fc,
    useImperativeHandle: K0,
    useInsertionEffect: V0,
    useLayoutEffect: Q0,
    useMemo: J0,
    useReducer: Gc,
    useRef: X0,
    useState: function() {
      return Gc(Hl);
    },
    useDebugValue: Vc,
    useDeferredValue: function(e, t) {
      var n = Ln();
      return Pt === null ? Qc(n, e, t) : $0(
        n,
        Pt.memoizedState,
        e,
        t
      );
    },
    useTransition: function() {
      var e = Gc(Hl)[0], t = Ln().memoizedState;
      return [
        typeof e == "boolean" ? e : gr(e),
        t
      ];
    },
    useSyncExternalStore: A0,
    useId: tm,
    useHostTransitionStatus: Kc,
    useFormState: G0,
    useActionState: G0,
    useOptimistic: function(e, t) {
      var n = Ln();
      return Pt !== null ? N0(n, Pt, e, t) : (n.baseState = e, [e, n.queue.dispatch]);
    },
    useMemoCache: jc,
    useCacheRefresh: nm,
    useEffectEvent: F0
  };
  function Jc(e, t, n, l) {
    t = e.memoizedState, n = n(l, t), n = n == null ? t : J({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
  }
  var $c = {
    enqueueSetState: function(e, t, n) {
      e = e._reactInternals;
      var l = La(), o = ei(l);
      o.payload = t, n != null && (o.callback = n), t = ti(e, o, l), t !== null && (Ra(t, e, l), cr(t, e, l));
    },
    enqueueReplaceState: function(e, t, n) {
      e = e._reactInternals;
      var l = La(), o = ei(l);
      o.tag = 1, o.payload = t, n != null && (o.callback = n), t = ti(e, o, l), t !== null && (Ra(t, e, l), cr(t, e, l));
    },
    enqueueForceUpdate: function(e, t) {
      e = e._reactInternals;
      var n = La(), l = ei(n);
      l.tag = 2, t != null && (l.callback = t), t = ti(e, l, n), t !== null && (Ra(t, e, n), cr(t, e, n));
    }
  };
  function sm(e, t, n, l, o, r, h) {
    return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(l, r, h) : t.prototype && t.prototype.isPureReactComponent ? !nr(n, l) || !nr(o, r) : !0;
  }
  function um(e, t, n, l) {
    e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, l), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, l), t.state !== e && $c.enqueueReplaceState(t, t.state, null);
  }
  function Vi(e, t) {
    var n = t;
    if ("ref" in t) {
      n = {};
      for (var l in t)
        l !== "ref" && (n[l] = t[l]);
    }
    if (e = e.defaultProps) {
      n === t && (n = J({}, n));
      for (var o in e)
        n[o] === void 0 && (n[o] = e[o]);
    }
    return n;
  }
  function cm(e) {
    os(e);
  }
  function fm(e) {
    console.error(e);
  }
  function dm(e) {
    os(e);
  }
  function Ds(e, t) {
    try {
      var n = e.onUncaughtError;
      n(t.value, { componentStack: t.stack });
    } catch (l) {
      setTimeout(function() {
        throw l;
      });
    }
  }
  function hm(e, t, n) {
    try {
      var l = e.onCaughtError;
      l(n.value, {
        componentStack: n.stack,
        errorBoundary: t.tag === 1 ? t.stateNode : null
      });
    } catch (o) {
      setTimeout(function() {
        throw o;
      });
    }
  }
  function Ic(e, t, n) {
    return n = ei(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
      Ds(e, t);
    }, n;
  }
  function mm(e) {
    return e = ei(e), e.tag = 3, e;
  }
  function gm(e, t, n, l) {
    var o = n.type.getDerivedStateFromError;
    if (typeof o == "function") {
      var r = l.value;
      e.payload = function() {
        return o(r);
      }, e.callback = function() {
        hm(t, n, l);
      };
    }
    var h = n.stateNode;
    h !== null && typeof h.componentDidCatch == "function" && (e.callback = function() {
      hm(t, n, l), typeof o != "function" && (ui === null ? ui = /* @__PURE__ */ new Set([this]) : ui.add(this));
      var y = l.stack;
      this.componentDidCatch(l.value, {
        componentStack: y !== null ? y : ""
      });
    });
  }
  function xy(e, t, n, l, o) {
    if (n.flags |= 32768, l !== null && typeof l == "object" && typeof l.then == "function") {
      if (t = n.alternate, t !== null && Ui(
        t,
        n,
        o,
        !0
      ), n = oa.current, n !== null) {
        switch (n.tag) {
          case 31:
          case 13:
          case 19:
            return fa === null ? eu() : n.alternate === null && Dn === 0 && (Dn = 3), n.flags &= -257, n.flags |= 65536, n.lanes = o, l === ys ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = /* @__PURE__ */ new Set([l]) : t.add(l), Uf(e, l, o)), !1;
          case 22:
            return n.flags |= 65536, l === ys ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([l])
            }, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = /* @__PURE__ */ new Set([l]) : n.add(l)), Uf(e, l, o)), !1;
        }
        throw Error(u(435, n.tag));
      }
      return Uf(e, l, o), eu(), !1;
    }
    if (bt)
      return t = oa.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = o, l !== bc && (e = Error(u(422), { cause: l }), ir(Xa(e, n)))) : (l !== bc && (t = Error(u(423), {
        cause: l
      }), ir(
        Xa(t, n)
      )), e = e.current.alternate, e.flags |= 65536, o &= -o, e.lanes |= o, l = Xa(l, n), o = Ic(
        e.stateNode,
        l,
        o
      ), Cc(e, o), Dn !== 4 && (Dn = 2)), !1;
    var r = Error(u(520), { cause: l });
    if (r = Xa(r, n), Mr === null ? Mr = [r] : Mr.push(r), Dn !== 4 && (Dn = 2), t === null) return !0;
    l = Xa(l, n), n = t;
    do {
      switch (n.tag) {
        case 3:
          return n.flags |= 65536, e = o & -o, n.lanes |= e, e = Ic(n.stateNode, l, e), Cc(n, e), !1;
        case 1:
          if (t = n.type, r = n.stateNode, (n.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || r !== null && typeof r.componentDidCatch == "function" && (ui === null || !ui.has(r))))
            return n.flags |= 65536, o &= -o, n.lanes |= o, o = mm(o), gm(
              o,
              e,
              n,
              l
            ), Cc(n, o), !1;
          break;
        case 22:
          if (n.memoizedState !== null)
            return n.flags |= 65536, !1;
      }
      n = n.return;
    } while (n !== null);
    return !1;
  }
  var Pc = Error(u(461)), Vn = !1;
  function Jn(e, t, n, l) {
    t.child = e === null ? y0(t, null, n, l) : Yi(
      t,
      e.child,
      n,
      l
    );
  }
  function pm(e, t, n, l, o) {
    n = n.render;
    var r = t.ref;
    if ("ref" in l) {
      var h = {};
      for (var y in l)
        y !== "ref" && (h[y] = l[y]);
    } else h = l;
    return Hi(t), l = Bc(
      e,
      t,
      n,
      h,
      r,
      o
    ), y = Lc(), e !== null && !Vn ? (Uc(e, t, o), jl(e, t, o)) : (bt && y && ds(t), t.flags |= 1, Jn(e, t, l, o), t.child);
  }
  function vm(e, t, n, l, o) {
    if (e === null) {
      var r = n.type;
      return typeof r == "function" && !mc(r) && r.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = r, bm(
        e,
        t,
        r,
        l,
        o
      )) : (e = cs(
        n.type,
        null,
        l,
        t,
        t.mode,
        o
      ), e.ref = t.ref, e.return = t, t.child = e);
    }
    if (r = e.child, !sf(e, o)) {
      var h = r.memoizedProps;
      if (n = n.compare, n = n !== null ? n : nr, n(h, l) && e.ref === t.ref)
        return jl(e, t, o);
    }
    return t.flags |= 1, e = Dl(r, l), e.ref = t.ref, e.return = t, t.child = e;
  }
  function bm(e, t, n, l, o) {
    if (e !== null) {
      var r = e.memoizedProps;
      if (nr(r, l) && e.ref === t.ref)
        if (Vn = !1, t.pendingProps = l = r, sf(e, o))
          (e.flags & 131072) !== 0 && (Vn = !0);
        else
          return t.lanes = e.lanes, jl(e, t, o);
    }
    return ef(
      e,
      t,
      n,
      l,
      o
    );
  }
  function ym(e, t, n, l) {
    var o = l.children, r = e !== null ? e.memoizedState : null;
    if (e === null && t.stateNode === null && (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), l.mode === "hidden") {
      if ((t.flags & 128) !== 0) {
        if (r = r !== null ? r.baseLanes | n : n, e !== null) {
          for (l = t.child = e.child, o = 0; l !== null; )
            o = o | l.lanes | l.childLanes, l = l.sibling;
          l = o & ~r;
        } else l = 0, t.child = null;
        return xm(
          e,
          t,
          r,
          n,
          l
        );
      }
      if ((n & 536870912) !== 0)
        t.memoizedState = { baseLanes: 0, cachePool: null }, e !== null && vs(
          t,
          r !== null ? r.cachePool : null
        ), r !== null ? S0(t, r) : Oc(), E0(t);
      else
        return l = t.lanes = 536870912, xm(
          e,
          t,
          r !== null ? r.baseLanes | n : n,
          n,
          l
        );
    } else
      r !== null ? (vs(t, r.cachePool), S0(t, r), li(), t.memoizedState = null) : (e !== null && vs(t, null), Oc(), li());
    return Jn(e, t, o, n), t.child;
  }
  function vr(e, t) {
    return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), t.sibling;
  }
  function xm(e, t, n, l, o) {
    var r = Mc();
    return r = r === null ? null : { parent: Yn._currentValue, pool: r }, t.memoizedState = {
      baseLanes: n,
      cachePool: r
    }, e !== null && vs(t, null), Oc(), E0(t), e !== null && Ui(e, t, l, !0), t.childLanes = o, null;
  }
  function ks(e, t) {
    return t = Bs(
      { mode: t.mode, children: t.children },
      e.mode
    ), t.ref = e.ref, e.child = t, t.return = e, t;
  }
  function wm(e, t, n) {
    return Yi(t, e.child, null, n), e = ks(t, t.pendingProps), e.flags |= 2, Na(t), t.memoizedState = null, e;
  }
  function wy(e, t, n) {
    var l = t.pendingProps, o = (t.flags & 128) !== 0;
    if (t.flags &= -129, e === null) {
      if (bt) {
        if (l.mode === "hidden")
          return e = ks(t, l), t.lanes = 536870912, e.memoizedState = { baseLanes: 0, cachePool: null }, vr(null, e);
        if (Nc(t), (e = on) ? (e = Zg(
          e,
          Va
        ), e = e !== null && e.data === "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: Kl !== null ? { id: dl, overflow: hl } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, n = l0(e), n.return = t, t.child = n, ea = t, on = null)) : e = null, e === null) throw Jl(t);
        return t.lanes = 536870912, null;
      }
      return ks(t, l);
    }
    var r = e.memoizedState;
    if (r !== null) {
      var h = r.dehydrated;
      if (Nc(t), o)
        if (t.flags & 256)
          t.flags &= -257, t = wm(
            e,
            t,
            n
          );
        else if (t.memoizedState !== null)
          t.child = e.child, t.flags |= 128, t = null;
        else throw Error(u(558));
      else if (Vn || Ui(e, t, n, !1), o = (n & e.childLanes) !== 0, Vn || o) {
        if (ni.current === null) {
          if (l = an, l !== null && (h = Ql(l, n), h !== 0 && h !== r.retryLane))
            throw r.retryLane = h, Di(e, h), Ra(l, e, h), Pc;
          eu();
        }
        t = wm(
          e,
          t,
          n
        );
      } else
        e = r.treeContext, on = Za(h.nextSibling), ea = t, bt = !0, Wl = null, Va = !1, e !== null && r0(t, e), t = ks(t, l), t.flags |= 134221824;
      return t;
    }
    return e = Dl(e.child, {
      mode: l.mode,
      children: l.children
    }), e.ref = t.ref, t.child = e, e.return = t, e;
  }
  function yo(e, t) {
    var n = t.ref;
    if (n === null)
      e !== null && e.ref !== null && (t.flags |= 4194816);
    else {
      if (typeof n != "function" && typeof n != "object")
        throw Error(u(284));
      (e === null || e.ref !== n) && (t.flags |= 4194816);
    }
  }
  function ef(e, t, n, l, o) {
    return Hi(t), n = Bc(
      e,
      t,
      n,
      l,
      void 0,
      o
    ), l = Lc(), e !== null && !Vn ? (Uc(e, t, o), jl(e, t, o)) : (bt && l && ds(t), t.flags |= 1, Jn(e, t, n, o), t.child);
  }
  function Sm(e, t, n, l, o, r) {
    return Hi(t), t.updateQueue = null, n = T0(
      t,
      l,
      n,
      o
    ), M0(e), l = Lc(), e !== null && !Vn ? (Uc(e, t, r), jl(e, t, r)) : (bt && l && ds(t), t.flags |= 1, Jn(e, t, n, r), t.child);
  }
  function Em(e, t, n, l, o) {
    if (Hi(t), t.stateNode === null) {
      var r = so, h = n.contextType;
      typeof h == "object" && h !== null && (r = ia(h)), r = new n(l, r), t.memoizedState = r.state !== null && r.state !== void 0 ? r.state : null, r.updater = $c, t.stateNode = r, r._reactInternals = t, r = t.stateNode, r.props = l, r.state = t.memoizedState, r.refs = {}, Ac(t), h = n.contextType, r.context = typeof h == "object" && h !== null ? ia(h) : so, r.state = t.memoizedState, h = n.getDerivedStateFromProps, typeof h == "function" && (Jc(
        t,
        n,
        h,
        l
      ), r.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof r.getSnapshotBeforeUpdate == "function" || typeof r.UNSAFE_componentWillMount != "function" && typeof r.componentWillMount != "function" || (h = r.state, typeof r.componentWillMount == "function" && r.componentWillMount(), typeof r.UNSAFE_componentWillMount == "function" && r.UNSAFE_componentWillMount(), h !== r.state && $c.enqueueReplaceState(r, r.state, null), dr(t, l, r, o), fr(), r.state = t.memoizedState), typeof r.componentDidMount == "function" && (t.flags |= 4194308), l = !0;
    } else if (e === null) {
      r = t.stateNode;
      var y = t.memoizedProps, A = Vi(n, y);
      r.props = A;
      var q = r.context, $ = n.contextType;
      h = so, typeof $ == "object" && $ !== null && (h = ia($));
      var ue = n.getDerivedStateFromProps;
      $ = typeof ue == "function" || typeof r.getSnapshotBeforeUpdate == "function", y = t.pendingProps !== y, $ || typeof r.UNSAFE_componentWillReceiveProps != "function" && typeof r.componentWillReceiveProps != "function" || (y || q !== h) && um(
        t,
        r,
        l,
        h
      ), Pl = !1;
      var H = t.memoizedState;
      r.state = H, dr(t, l, r, o), fr(), q = t.memoizedState, y || H !== q || Pl ? (typeof ue == "function" && (Jc(
        t,
        n,
        ue,
        l
      ), q = t.memoizedState), (A = Pl || sm(
        t,
        n,
        A,
        l,
        H,
        q,
        h
      )) ? ($ || typeof r.UNSAFE_componentWillMount != "function" && typeof r.componentWillMount != "function" || (typeof r.componentWillMount == "function" && r.componentWillMount(), typeof r.UNSAFE_componentWillMount == "function" && r.UNSAFE_componentWillMount()), typeof r.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof r.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = l, t.memoizedState = q), r.props = l, r.state = q, r.context = h, l = A) : (typeof r.componentDidMount == "function" && (t.flags |= 4194308), l = !1);
    } else {
      r = t.stateNode, Rc(e, t), h = t.memoizedProps, $ = Vi(n, h), r.props = $, ue = t.pendingProps, H = r.context, q = n.contextType, A = so, typeof q == "object" && q !== null && (A = ia(q)), y = n.getDerivedStateFromProps, (q = typeof y == "function" || typeof r.getSnapshotBeforeUpdate == "function") || typeof r.UNSAFE_componentWillReceiveProps != "function" && typeof r.componentWillReceiveProps != "function" || (h !== ue || H !== A) && um(
        t,
        r,
        l,
        A
      ), Pl = !1, H = t.memoizedState, r.state = H, dr(t, l, r, o), fr();
      var Q = t.memoizedState;
      h !== ue || H !== Q || Pl || e !== null && e.dependencies !== null && gs(e.dependencies) ? (typeof y == "function" && (Jc(
        t,
        n,
        y,
        l
      ), Q = t.memoizedState), ($ = Pl || sm(
        t,
        n,
        $,
        l,
        H,
        Q,
        A
      ) || e !== null && e.dependencies !== null && gs(e.dependencies)) ? (q || typeof r.UNSAFE_componentWillUpdate != "function" && typeof r.componentWillUpdate != "function" || (typeof r.componentWillUpdate == "function" && r.componentWillUpdate(l, Q, A), typeof r.UNSAFE_componentWillUpdate == "function" && r.UNSAFE_componentWillUpdate(
        l,
        Q,
        A
      )), typeof r.componentDidUpdate == "function" && (t.flags |= 4), typeof r.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof r.componentDidUpdate != "function" || h === e.memoizedProps && H === e.memoizedState || (t.flags |= 4), typeof r.getSnapshotBeforeUpdate != "function" || h === e.memoizedProps && H === e.memoizedState || (t.flags |= 1024), t.memoizedProps = l, t.memoizedState = Q), r.props = l, r.state = Q, r.context = A, l = $) : (typeof r.componentDidUpdate != "function" || h === e.memoizedProps && H === e.memoizedState || (t.flags |= 4), typeof r.getSnapshotBeforeUpdate != "function" || h === e.memoizedProps && H === e.memoizedState || (t.flags |= 1024), l = !1);
    }
    return r = l, yo(e, t), l = (t.flags & 128) !== 0, r || l ? (r = t.stateNode, n = l && typeof n.getDerivedStateFromError != "function" ? null : r.render(), t.flags |= 1, e !== null && l ? (t.child = Yi(
      t,
      e.child,
      null,
      o
    ), t.child = Yi(
      t,
      null,
      n,
      o
    )) : Jn(e, t, n, o), t.memoizedState = r.state, e = t.child) : e = jl(
      e,
      t,
      o
    ), e;
  }
  function Mm(e, t, n, l) {
    return Bi(), t.flags |= 256, Jn(e, t, n, l), t.child;
  }
  var tf = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function nf(e) {
    return { baseLanes: e, cachePool: h0() };
  }
  function af(e, t, n) {
    return e = e !== null ? e.childLanes & ~n : 0, t && (e |= Ba), e;
  }
  function Tm(e, t, n) {
    var l = t.pendingProps, o = !1, r = (t.flags & 128) !== 0, h;
    if ((h = r) || (h = e !== null && e.memoizedState === null ? !1 : (ra.current & 2) !== 0), h && (o = !0, t.flags &= -129), h = (t.flags & 32) !== 0, t.flags &= -33, e === null) {
      if (bt) {
        if (o ? ai(t) : li(), (e = on) ? (e = Zg(
          e,
          Va
        ), e = e !== null && e.data !== "&" ? e : null, e !== null && (t.memoizedState = {
          dehydrated: e,
          treeContext: Kl !== null ? { id: dl, overflow: hl } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, n = l0(e), n.return = t, t.child = n, ea = t, on = null)) : e = null, e === null) throw Jl(t);
        return ad(e) ? t.lanes = 32 : t.lanes = 536870912, null;
      }
      return r = l.children, l = l.fallback, o ? (li(), o = t.mode, r = Bs(
        { mode: "hidden", children: r },
        o
      ), l = ki(
        l,
        o,
        n,
        null
      ), r.return = t, l.return = t, r.sibling = l, t.child = r, l = t.child, l.memoizedState = nf(n), l.childLanes = af(
        e,
        h,
        n
      ), t.memoizedState = tf, vr(null, l)) : (ai(t), lf(t, r));
    }
    var y = e.memoizedState;
    if (y !== null) {
      var A = y.dehydrated;
      if (A !== null)
        return Sy(
          e,
          t,
          r,
          h,
          l,
          A,
          y,
          n
        );
    }
    return o ? (li(), o = l.fallback, r = t.mode, y = e.child, A = y.sibling, l = Dl(y, {
      mode: "hidden",
      children: l.children
    }), l.subtreeFlags = y.subtreeFlags & 1206910976, A !== null ? o = Dl(A, o) : (o = ki(
      o,
      r,
      n,
      null
    ), o.flags |= 2), o.return = t, l.return = t, l.sibling = o, t.child = l, vr(null, l), l = t.child, o = e.child.memoizedState, o === null ? o = nf(n) : (r = o.cachePool, r !== null ? (y = Yn._currentValue, r = r.parent !== y ? { parent: y, pool: y } : r) : r = h0(), o = {
      baseLanes: o.baseLanes | n,
      cachePool: r
    }), l.memoizedState = o, l.childLanes = af(
      e,
      h,
      n
    ), t.memoizedState = tf, vr(e.child, l)) : (ai(t), n = e.child, e = n.sibling, n = Dl(n, {
      mode: "visible",
      children: l.children
    }), n.return = t, n.sibling = null, e !== null && (h = t.deletions, h === null ? (t.deletions = [e], t.flags |= 16) : h.push(e)), t.child = n, t.memoizedState = null, n);
  }
  function lf(e, t) {
    return t = Bs(
      { mode: "visible", children: t },
      e.mode
    ), t.return = e, e.child = t;
  }
  function Bs(e, t) {
    return e = Ea(22, e, null, t), e.lanes = 0, e;
  }
  function Ls(e, t, n) {
    return Yi(t, e.child, null, n), e = lf(
      t,
      t.pendingProps.children
    ), e.flags |= 2, t.memoizedState = null, e;
  }
  function Sy(e, t, n, l, o, r, h, y) {
    if (n)
      return t.flags & 256 ? (ai(t), t.flags &= -257, Ls(
        e,
        t,
        y
      )) : t.memoizedState !== null ? (li(), t.child = e.child, t.flags |= 128, null) : (li(), r = o.fallback, h = t.mode, o = Bs(
        { mode: "visible", children: o.children },
        h
      ), r = ki(
        r,
        h,
        y,
        null
      ), r.flags |= 2, o.return = t, r.return = t, o.sibling = r, t.child = o, Yi(t, e.child, null, y), o = t.child, o.memoizedState = nf(y), o.childLanes = af(
        e,
        l,
        y
      ), t.memoizedState = tf, vr(null, o));
    if (ai(t), ad(r)) {
      if (l = r.nextSibling && r.nextSibling.dataset, l) var A = l.dgst;
      return l = A, l !== "" && (o = Error(u(419)), o.stack = "", o.digest = l, ir({ value: o, source: null, stack: null })), Ls(
        e,
        t,
        y
      );
    }
    if (Vn || Ui(e, t, y, !1), l = (y & e.childLanes) !== 0, Vn || l) {
      if (ni.current !== null)
        return Ls(
          e,
          t,
          y
        );
      if (l = an, l !== null && (o = Ql(
        l,
        y
      ), o !== 0 && o !== h.retryLane))
        throw h.retryLane = o, Di(e, o), Ra(l, e, o), Pc;
      return nd(r) || eu(), Ls(
        e,
        t,
        y
      );
    }
    return nd(r) ? (t.flags |= 192, t.child = e.child, null) : (e = h.treeContext, on = Za(r.nextSibling), ea = t, bt = !0, Wl = null, Va = !1, e !== null && r0(t, e), t = lf(
      t,
      o.children
    ), t.flags |= 134221824, t);
  }
  function Am(e, t, n) {
    e.lanes |= t;
    var l = e.alternate;
    l !== null && (l.lanes |= t), ms(e.return, t, n);
  }
  function Rm(e) {
    for (var t = null; e !== null; ) {
      var n = e.alternate;
      n !== null && Es(n) === null && (t = e), e = e.sibling;
    }
    return t;
  }
  function Us(e, t, n, l, o, r) {
    var h = e.memoizedState;
    h === null ? e.memoizedState = {
      isBackwards: t,
      rendering: null,
      renderingStartTime: 0,
      last: l,
      tail: n,
      tailMode: o,
      treeForkCount: r
    } : (h.isBackwards = t, h.rendering = null, h.renderingStartTime = 0, h.last = l, h.tail = n, h.tailMode = o, h.treeForkCount = r);
  }
  function of(e) {
    var t = e.child;
    for (e.child = null; t !== null; ) {
      var n = t.sibling;
      t.sibling = e.child, e.child = t, t = n;
    }
  }
  function rf(e, t, n) {
    var l = t.pendingProps, o = l.revealOrder, r = l.tail;
    l = l.children;
    var h = ra.current;
    if (t.flags & 128)
      return hr(t, h), null;
    var y = (h & 2) !== 0;
    if (y ? (h = h & 1 | 2, t.flags |= 128) : h &= 1, hr(t, h), o === "backwards" && e !== null ? (of(e), Jn(e, t, l, n), of(e)) : Jn(e, t, l, n), l = bt ? lr : 0, !y && e !== null && (e.flags & 128) !== 0)
      e: for (e = t.child; e !== null; ) {
        if (e.tag === 13)
          e.memoizedState !== null && Am(e, n, t);
        else if (e.tag === 19)
          Am(e, n, t);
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
        n = Rm(t.child), n === null ? (o = t.child, t.child = null) : (o = n.sibling, n.sibling = null, of(t)), Us(
          t,
          !0,
          o,
          null,
          r,
          l
        );
        break;
      case "unstable_legacy-backwards":
        for (n = null, o = t.child, t.child = null; o !== null; ) {
          if (e = o.alternate, e !== null && Es(e) === null) {
            t.child = o;
            break;
          }
          e = o.sibling, o.sibling = n, n = o, o = e;
        }
        Us(
          t,
          !0,
          n,
          null,
          r,
          l
        );
        break;
      case "together":
        Us(
          t,
          !1,
          null,
          null,
          void 0,
          l
        );
        break;
      case "independent":
        t.memoizedState = null;
        break;
      default:
        n = Rm(t.child), n === null ? (o = t.child, t.child = null) : (o = n.sibling, n.sibling = null), Us(
          t,
          !1,
          o,
          n,
          r,
          l
        );
    }
    return t.child;
  }
  function Cm(e, t, n) {
    var l = t.pendingProps;
    return $l(t, t.type, l.value), Jn(e, t, l.children, n), t.child;
  }
  function jl(e, t, n) {
    if (e !== null && (t.dependencies = e.dependencies), si |= t.lanes, (n & t.childLanes) === 0)
      if (e !== null) {
        if (Ui(
          e,
          t,
          n,
          !1
        ), (n & t.childLanes) === 0)
          return null;
      } else return null;
    if (e !== null && t.child !== e.child)
      throw Error(u(153));
    if (t.child !== null) {
      for (e = t.child, n = Dl(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null; )
        e = e.sibling, n = n.sibling = Dl(e, e.pendingProps), n.return = t;
      n.sibling = null;
    }
    return t.child;
  }
  function sf(e, t) {
    return (e.lanes & t) !== 0 ? !0 : (e = e.dependencies, !!(e !== null && gs(e)));
  }
  function Ey(e, t, n) {
    switch (t.tag) {
      case 3:
        Be(t, t.stateNode.containerInfo), $l(t, Yn, e.memoizedState.cache), Bi();
        break;
      case 27:
      case 5:
        tt(t);
        break;
      case 4:
        Be(t, t.stateNode.containerInfo);
        break;
      case 10:
        $l(
          t,
          t.type,
          t.memoizedProps.value
        );
        break;
      case 31:
        if (t.memoizedState !== null)
          return t.flags |= 128, Nc(t), null;
        break;
      case 13:
        var l = t.memoizedState;
        if (l !== null) {
          if (l.dehydrated !== null)
            return ai(t), t.flags |= 128, null;
          l = Ui(
            e,
            t,
            n,
            !1
          );
          var o = t.child.childLanes;
          return l || (n & o) !== 0 ? Tm(e, t, n) : (ai(t), e = jl(
            e,
            t,
            n
          ), e !== null ? e.sibling : null);
        }
        ai(t);
        break;
      case 19:
        if (t.flags & 128)
          return rf(
            e,
            t,
            n
          );
        if (o = (e.flags & 128) !== 0, l = (n & t.childLanes) !== 0, l || (Ui(
          e,
          t,
          n,
          !1
        ), l = (n & t.childLanes) !== 0), o) {
          if (l)
            return rf(
              e,
              t,
              n
            );
          t.flags |= 128;
        }
        if (o = t.memoizedState, o !== null && (o.rendering = null, o.tail = null, o.lastEffect = null), hr(t, ra.current), l) break;
        return null;
      case 22:
        return t.lanes = 0, ym(
          e,
          t,
          n,
          t.pendingProps
        );
      case 24:
        $l(t, Yn, e.memoizedState.cache);
    }
    return jl(e, t, n);
  }
  function zm(e, t, n) {
    if (e !== null)
      if (e.memoizedProps !== t.pendingProps)
        Vn = !0;
      else {
        if (!sf(e, n) && (t.flags & 128) === 0)
          return Vn = !1, Ey(
            e,
            t,
            n
          );
        Vn = (e.flags & 131072) !== 0;
      }
    else
      Vn = !1, bt && (t.flags & 1048576) !== 0 && o0(t, lr, t.index);
    switch (t.lanes = 0, t.tag) {
      case 16:
        e: {
          var l = t.pendingProps;
          if (e = Gi(t.elementType), t.type = e, typeof e == "function")
            mc(e) ? (l = Vi(e, l), t.tag = 1, t = Em(
              null,
              t,
              e,
              l,
              n
            )) : (t.tag = 0, t = ef(
              null,
              t,
              e,
              l,
              n
            ));
          else {
            if (e != null) {
              var o = e.$$typeof;
              if (o === L) {
                t.tag = 11, t = pm(
                  null,
                  t,
                  e,
                  l,
                  n
                );
                break e;
              } else if (o === oe) {
                t.tag = 14, t = vm(
                  null,
                  t,
                  e,
                  l,
                  n
                );
                break e;
              } else if (o === ne) {
                t.tag = 10, t.type = e, t = Cm(
                  null,
                  t,
                  n
                );
                break e;
              }
            }
            throw t = Te(e) || e, Error(u(306, t, ""));
          }
        }
        return t;
      case 0:
        return ef(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 1:
        return l = t.type, o = Vi(
          l,
          t.pendingProps
        ), Em(
          e,
          t,
          l,
          o,
          n
        );
      case 3:
        e: {
          if (Be(
            t,
            t.stateNode.containerInfo
          ), e === null) throw Error(u(387));
          l = t.pendingProps;
          var r = t.memoizedState;
          o = r.element, Rc(e, t), dr(t, l, null, n);
          var h = t.memoizedState;
          if (l = h.cache, $l(t, Yn, l), l !== r.cache && wc(
            t,
            [Yn],
            n,
            !0
          ), fr(), l = h.element, r.isDehydrated)
            if (r = {
              element: l,
              isDehydrated: !1,
              cache: h.cache
            }, t.updateQueue.baseState = r, t.memoizedState = r, t.flags & 256) {
              t = Mm(
                e,
                t,
                l,
                n
              );
              break e;
            } else if (l !== o) {
              o = Xa(
                Error(u(424)),
                t
              ), ir(o), t = Mm(
                e,
                t,
                l,
                n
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
              for (on = Za(e.firstChild), ea = t, bt = !0, Wl = null, Va = !0, n = y0(
                t,
                null,
                l,
                n
              ), t.child = n; n; )
                n.flags = n.flags & -3 | 134221824, n = n.sibling;
            }
          else {
            if (Bi(), l === o) {
              t = jl(
                e,
                t,
                n
              );
              break e;
            }
            Jn(e, t, l, n);
          }
          t = t.child;
        }
        return t;
      case 26:
        return yo(e, t), e === null ? (n = ep(
          t.type,
          null,
          t.pendingProps,
          null
        )) ? t.memoizedState = n : bt || (t.stateNode = Dg(
          t.type,
          t.pendingProps,
          be.current,
          t
        )) : t.memoizedState = ep(
          t.type,
          e.memoizedProps,
          t.pendingProps,
          e.memoizedState
        ), null;
      case 27:
        return tt(t), e === null && bt && (l = t.stateNode = Jg(
          t.type,
          t.pendingProps,
          be.current
        ), ea = t, Va = !0, o = on, di(t.type) ? (ld = o, on = Za(l.firstChild)) : on = o), Jn(
          e,
          t,
          t.pendingProps.children,
          n
        ), yo(e, t), e === null && (t.flags |= 4194304), t.child;
      case 5:
        return e === null && bt && ((o = l = on) && (l = v2(
          l,
          t.type,
          t.pendingProps,
          Va
        ), l !== null ? (t.stateNode = l, ea = t, on = Za(l.firstChild), Va = !1, o = !0) : o = !1), o || Jl(t)), tt(t), o = t.type, r = t.pendingProps, h = e !== null ? e.memoizedProps : null, l = r.children, Wf(o, r) ? l = null : h !== null && Wf(o, h) && (t.flags |= 32), t.memoizedState !== null && (o = Bc(
          e,
          t,
          dy,
          null,
          null,
          n
        ), Uo._currentValue = o), yo(e, t), Jn(e, t, l, n), t.child;
      case 6:
        return e === null && bt && ((e = n = on) && (n = b2(
          n,
          t.pendingProps,
          Va
        ), n !== null ? (t.stateNode = n, ea = t, on = null, e = !0) : e = !1), e || Jl(t)), null;
      case 13:
        return Tm(e, t, n);
      case 4:
        return Be(
          t,
          t.stateNode.containerInfo
        ), l = t.pendingProps, e === null ? t.child = Yi(
          t,
          null,
          l,
          n
        ) : Jn(e, t, l, n), t.child;
      case 11:
        return pm(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 7:
        return l = t.pendingProps, yo(e, t), Jn(e, t, l, n), t.child;
      case 8:
        return Jn(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 12:
        return Jn(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 10:
        return Cm(e, t, n);
      case 9:
        return o = t.type._context, l = t.pendingProps.children, Hi(t), o = ia(o), l = l(o), t.flags |= 1, Jn(e, t, l, n), t.child;
      case 14:
        return vm(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 15:
        return bm(
          e,
          t,
          t.type,
          t.pendingProps,
          n
        );
      case 19:
        return rf(e, t, n);
      case 31:
        return wy(e, t, n);
      case 22:
        return ym(
          e,
          t,
          n,
          t.pendingProps
        );
      case 24:
        return Hi(t), l = ia(Yn), e === null ? (o = Mc(), o === null && (o = an, r = Sc(), o.pooledCache = r, r.refCount++, r !== null && (o.pooledCacheLanes |= n), o = r), t.memoizedState = { parent: l, cache: o }, Ac(t), $l(t, Yn, o)) : ((e.lanes & n) !== 0 && (Rc(e, t), dr(t, null, null, n), fr()), o = e.memoizedState, r = t.memoizedState, o.parent !== l ? (o = { parent: l, cache: l }, t.memoizedState = o, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = o), $l(t, Yn, l)) : (l = r.cache, $l(t, Yn, l), l !== o.cache && wc(
          t,
          [Yn],
          n,
          !0
        ))), Jn(
          e,
          t,
          t.pendingProps.children,
          n
        ), t.child;
      case 30:
        return t.stateNode === null && (t.stateNode = {
          autoName: null,
          paired: null,
          clones: null,
          ref: null
        }), l = t.pendingProps, l.name != null && l.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : bt && ds(t), e !== null && e.memoizedProps.name !== l.name ? t.flags |= 4194816 : yo(e, t), Jn(e, t, l.children, n), t.child;
      case 29:
        throw t.pendingProps;
    }
    throw Error(u(156, t.tag));
  }
  function ql(e) {
    e.flags |= 4;
  }
  function uf(e, t, n, l, o) {
    var r;
    if ((r = (e.mode & 32) !== 0) && (r = n === null ? lp(t, l) : lp(t, l) && (l.src !== n.src || l.srcSet !== n.srcSet)), r) {
      if (e.flags |= 16777216, (o & 335544128) === o)
        if (e.stateNode.complete) e.flags |= 8192;
        else if (cg()) e.flags |= 8192;
        else
          throw Xi = ys, Tc;
    } else e.flags &= -16777217;
  }
  function Om(e, t) {
    if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0)
      e.flags &= -16777217;
    else if (e.flags |= 16777216, !ip(t))
      if (cg()) e.flags |= 8192;
      else
        throw Xi = ys, Tc;
  }
  function Hs(e, t) {
    t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag !== 22 ? sl() : 536870912, e.lanes |= t, Mo |= t);
  }
  function br(e, t) {
    if (!bt)
      switch (e.tailMode) {
        case "visible":
          break;
        case "collapsed":
          for (var n = e.tail, l = null; n !== null; )
            n.alternate !== null && (l = n), n = n.sibling;
          l === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : l.sibling = null;
          break;
        default:
          for (t = e.tail, n = null; t !== null; )
            t.alternate !== null && (n = t), t = t.sibling;
          n === null ? e.tail = null : n.sibling = null;
      }
  }
  function rn(e) {
    var t = e.alternate !== null && e.alternate.child === e.child, n = 0, l = 0;
    if (t)
      for (var o = e.child; o !== null; )
        n |= o.lanes | o.childLanes, l |= o.subtreeFlags & 1206910976, l |= o.flags & 1206910976, o.return = e, o = o.sibling;
    else
      for (o = e.child; o !== null; )
        n |= o.lanes | o.childLanes, l |= o.subtreeFlags, l |= o.flags, o.return = e, o = o.sibling;
    return e.subtreeFlags |= l, e.childLanes = n, t;
  }
  function My(e, t, n) {
    var l = t.pendingProps;
    switch (vc(t), t.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return rn(t), null;
      case 1:
        return rn(t), null;
      case 3:
        return n = t.stateNode, l = null, e !== null && (l = e.memoizedState.cache), t.memoizedState.cache !== l && (t.flags |= 2048), Ll(Yn), Le(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (fo(t) ? ql(t) : e === null || e.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, yc())), rn(t), null;
      case 26:
        var o = t.type, r = t.memoizedState;
        return e === null ? (ql(t), r !== null ? (rn(t), Om(t, r)) : (rn(t), uf(
          t,
          o,
          null,
          l,
          n
        ))) : r ? r !== e.memoizedState ? (ql(t), rn(t), Om(t, r)) : (rn(t), t.flags &= -16777217) : (e = e.memoizedProps, e !== l && ql(t), rn(t), uf(
          t,
          o,
          e,
          l,
          n
        )), null;
      case 27:
        if (st(t), n = be.current, o = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== l && ql(t);
        else {
          if (!l) {
            if (t.stateNode === null)
              throw Error(u(166));
            return rn(t), t.subtreeFlags &= -33554433, null;
          }
          e = Pe.current, fo(t) ? s0(t) : (e = Jg(o, l, n), t.stateNode = e, ql(t));
        }
        return rn(t), t.subtreeFlags &= -33554433, null;
      case 5:
        if (st(t), o = t.type, e !== null && t.stateNode != null)
          e.memoizedProps !== l && ql(t);
        else {
          if (!l) {
            if (t.stateNode === null)
              throw Error(u(166));
            return rn(t), t.subtreeFlags &= -33554433, null;
          }
          if (r = Pe.current, fo(t))
            s0(t);
          else {
            var h = zr(
              be.current
            );
            switch (r) {
              case 1:
                r = h.createElementNS(
                  "http://www.w3.org/2000/svg",
                  o
                );
                break;
              case 2:
                r = h.createElementNS(
                  "http://www.w3.org/1998/Math/MathML",
                  o
                );
                break;
              default:
                switch (o) {
                  case "svg":
                    r = h.createElementNS(
                      "http://www.w3.org/2000/svg",
                      o
                    );
                    break;
                  case "math":
                    r = h.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      o
                    );
                    break;
                  case "script":
                    r = h.createElement("div"), r.innerHTML = "<script><\/script>", r = r.removeChild(
                      r.firstChild
                    );
                    break;
                  case "select":
                    r = typeof l.is == "string" ? h.createElement("select", {
                      is: l.is
                    }) : h.createElement("select"), l.multiple ? r.multiple = !0 : l.size && (r.size = l.size);
                    break;
                  default:
                    r = typeof l.is == "string" ? h.createElement(o, { is: l.is }) : h.createElement(o);
                }
            }
            r[x] = t, r[S] = l;
            e: for (h = t.child; h !== null; ) {
              if (h.tag === 5 || h.tag === 6)
                r.appendChild(h.stateNode);
              else if (h.tag !== 4 && h.tag !== 27 && h.child !== null) {
                h.child.return = h, h = h.child;
                continue;
              }
              if (h === t) break e;
              for (; h.sibling === null; ) {
                if (h.return === null || h.return === t)
                  break e;
                h = h.return;
              }
              h.sibling.return = h.return, h = h.sibling;
            }
            t.stateNode = r;
            e: switch (ua(r, o, l), o) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                l = !!l.autoFocus;
                break e;
              case "img":
                l = !0;
                break e;
              default:
                l = !1;
            }
            l && ql(t);
          }
        }
        return rn(t), t.subtreeFlags &= -33554433, uf(
          t,
          t.type,
          e === null ? null : e.memoizedProps,
          t.pendingProps,
          n
        ), null;
      case 6:
        if (e && t.stateNode != null)
          e.memoizedProps !== l && ql(t);
        else {
          if (typeof l != "string" && t.stateNode === null)
            throw Error(u(166));
          if (e = be.current, fo(t)) {
            if (e = t.stateNode, n = t.memoizedProps, l = null, o = ea, o !== null)
              switch (o.tag) {
                case 27:
                case 5:
                  l = o.memoizedProps;
              }
            e[x] = t, e = !!(e.nodeValue === n || l !== null && l.suppressHydrationWarning === !0 || zg(e.nodeValue, n)), e || Jl(t, !0);
          } else
            e = zr(e).createTextNode(
              l
            ), e[x] = t, t.stateNode = e;
        }
        return rn(t), null;
      case 31:
        if (n = t.memoizedState, e === null || e.memoizedState !== null) {
          if (l = fo(t), n !== null) {
            if (e === null) {
              if (!l) throw Error(u(318));
              if (e = t.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(u(557));
              e[x] = t;
            } else
              Bi(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            rn(t), e = !1;
          } else
            n = yc(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
          if (!e)
            return t.flags & 256 ? (Na(t), t) : (Na(t), null);
          if ((t.flags & 128) !== 0)
            throw Error(u(558));
        }
        return rn(t), null;
      case 13:
        if (l = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
          if (o = fo(t), l !== null && l.dehydrated !== null) {
            if (e === null) {
              if (!o) throw Error(u(318));
              if (o = t.memoizedState, o = o !== null ? o.dehydrated : null, !o) throw Error(u(317));
              o[x] = t;
            } else
              Bi(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            rn(t), o = !1;
          } else
            o = yc(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = o), o = !0;
          if (!o)
            return t.flags & 256 ? (Na(t), t) : (Na(t), null);
        }
        return Na(t), (t.flags & 128) !== 0 ? (t.lanes = n, t) : (n = l !== null, e = e !== null && e.memoizedState !== null, n && (l = t.child, o = null, l.alternate !== null && l.alternate.memoizedState !== null && l.alternate.memoizedState.cachePool !== null && (o = l.alternate.memoizedState.cachePool.pool), r = null, l.memoizedState !== null && l.memoizedState.cachePool !== null && (r = l.memoizedState.cachePool.pool), r !== o && (l.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), Hs(t, t.updateQueue), rn(t), null);
      case 4:
        return Le(), e === null && Ff(t.stateNode.containerInfo), t.flags |= 67108864, rn(t), null;
      case 10:
        return Ll(t.type), rn(t), null;
      case 19:
        if (Dc(t), l = t.memoizedState, l === null) return rn(t), null;
        if (o = (t.flags & 128) !== 0, r = l.rendering, r === null)
          if (o) br(l, !1);
          else {
            if (Dn !== 0 || e !== null && (e.flags & 128) !== 0)
              for (e = t.child; e !== null; ) {
                if (r = Es(e), r !== null) {
                  for (t.flags |= 128, br(l, !1), e = r.updateQueue, t.updateQueue = e, Hs(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null; )
                    a0(n, e), n = n.sibling;
                  return hr(
                    t,
                    ra.current & 1 | 2
                  ), bt && kl(t, l.treeForkCount), t.child;
                }
                e = e.sibling;
              }
            l.tail !== null && qe() > Js && (t.flags |= 128, o = !0, br(l, !1), t.lanes = 4194304);
          }
        else {
          if (!o)
            if (e = Es(r), e !== null) {
              if (t.flags |= 128, o = !0, e = e.updateQueue, t.updateQueue = e, Hs(t, e), br(l, !0), l.tail === null && l.tailMode !== "collapsed" && l.tailMode !== "visible" && !r.alternate && !bt)
                return rn(t), null;
            } else
              2 * qe() - l.renderingStartTime > Js && n !== 536870912 && (t.flags |= 128, o = !0, br(l, !1), t.lanes = 4194304);
          l.isBackwards ? (r.sibling = t.child, t.child = r) : (e = l.last, e !== null ? e.sibling = r : t.child = r, l.last = r);
        }
        if (l.tail !== null) {
          e = l.tail;
          e: {
            for (n = e; n !== null; ) {
              if (n.alternate !== null) {
                n = !1;
                break e;
              }
              n = n.sibling;
            }
            n = !0;
          }
          return l.rendering = e, l.tail = e.sibling, l.renderingStartTime = qe(), e.sibling = null, r = ra.current, r = o ? r & 1 | 2 : r & 1, l.tailMode === "visible" || l.tailMode === "collapsed" || !n || bt ? hr(t, r) : (n = r, He(oa, t), He(ra, n), fa === null && (fa = t)), bt && kl(t, l.treeForkCount), e;
        }
        return rn(t), null;
      case 22:
      case 23:
        return Na(t), _c(), l = t.memoizedState !== null, e !== null ? e.memoizedState !== null !== l && (t.flags |= 8192) : l && (t.flags |= 8192), l ? (n & 536870912) !== 0 && (t.flags & 128) === 0 && (rn(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : rn(t), n = t.updateQueue, n !== null && Hs(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), l = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (l = t.memoizedState.cachePool.pool), l !== n && (t.flags |= 2048), e !== null && St(qi), null;
      case 24:
        return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), Ll(Yn), rn(t), null;
      case 25:
        return null;
      case 30:
        return t.flags |= 33554432, rn(t), null;
    }
    throw Error(u(156, t.tag));
  }
  function Ty(e, t) {
    switch (vc(t), t.tag) {
      case 1:
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 3:
        return Ll(Yn), Le(), e = t.flags, (e & 65536) !== 0 && (e & 128) === 0 ? (t.flags = e & -65537 | 128, t) : null;
      case 26:
      case 27:
      case 5:
        return st(t), null;
      case 31:
        if (t.memoizedState !== null) {
          if (Na(t), t.alternate === null)
            throw Error(u(340));
          Bi();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 13:
        if (Na(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
          if (t.alternate === null)
            throw Error(u(340));
          Bi();
        }
        return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 19:
        return Dc(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
      case 4:
        return Le(), null;
      case 10:
        return Ll(t.type), null;
      case 22:
      case 23:
        return Na(t), _c(), e !== null && St(qi), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
      case 24:
        return Ll(Yn), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function _m(e, t) {
    switch (vc(t), t.tag) {
      case 3:
        Ll(Yn), Le();
        break;
      case 26:
      case 27:
      case 5:
        st(t);
        break;
      case 4:
        Le();
        break;
      case 31:
        t.memoizedState !== null && Na(t);
        break;
      case 13:
        Na(t);
        break;
      case 19:
        Dc(t);
        break;
      case 10:
        Ll(t.type);
        break;
      case 22:
      case 23:
        Na(t), _c(), e !== null && St(qi);
        break;
      case 24:
        Ll(Yn);
    }
  }
  function yr(e, t) {
    try {
      var n = t.updateQueue, l = n !== null ? n.lastEffect : null;
      if (l !== null) {
        var o = l.next;
        n = o;
        do {
          if ((n.tag & e) === e) {
            l = void 0;
            var r = n.create, h = n.inst;
            l = r(), h.destroy = l;
          }
          n = n.next;
        } while (n !== o);
      }
    } catch (y) {
      Kt(t, t.return, y);
    }
  }
  function ii(e, t, n) {
    try {
      var l = t.updateQueue, o = l !== null ? l.lastEffect : null;
      if (o !== null) {
        var r = o.next;
        l = r;
        do {
          if ((l.tag & e) === e) {
            var h = l.inst, y = h.destroy;
            if (y !== void 0) {
              h.destroy = void 0, o = t;
              var A = n, q = y;
              try {
                q();
              } catch ($) {
                Kt(
                  o,
                  A,
                  $
                );
              }
            }
          }
          l = l.next;
        } while (l !== r);
      }
    } catch ($) {
      Kt(t, t.return, $);
    }
  }
  function Nm(e) {
    var t = e.updateQueue;
    if (t !== null) {
      var n = e.stateNode;
      try {
        w0(t, n);
      } catch (l) {
        Kt(e, e.return, l);
      }
    }
  }
  function Dm(e, t, n) {
    n.props = Vi(
      e.type,
      e.memoizedProps
    ), n.state = e.memoizedState;
    try {
      n.componentWillUnmount();
    } catch (l) {
      Kt(e, t, l);
    }
  }
  function ml(e, t) {
    try {
      var n = e.ref;
      if (n !== null) {
        switch (e.tag) {
          case 26:
          case 27:
          case 5:
            var l = e.stateNode;
            break;
          case 30:
            var o = e.stateNode, r = _l(e.memoizedProps, o);
            (o.ref === null || o.ref.name !== r) && (o.ref = qg(r)), l = o.ref;
            break;
          case 7:
            if (e.stateNode === null) {
              var h = new Ua(e);
              v(
                e.child,
                !1,
                g2,
                h,
                void 0,
                void 0
              ), e.stateNode = h;
            }
            l = e.stateNode;
            break;
          default:
            l = e.stateNode;
        }
        typeof n == "function" ? e.refCleanup = n(l) : n.current = l;
      }
    } catch (y) {
      Kt(e, t, y);
    }
  }
  function sa(e, t) {
    var n = e.ref, l = e.refCleanup;
    if (n !== null)
      if (typeof l == "function")
        try {
          l();
        } catch (o) {
          Kt(e, t, o);
        } finally {
          e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null);
        }
      else if (typeof n == "function")
        try {
          n(null);
        } catch (o) {
          Kt(e, t, o);
        }
      else n.current = null;
  }
  function js(e, t) {
    if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null)
      for (var n = 0; n < t.length; n++)
        Qg(
          e.stateNode,
          t[n]
        );
  }
  function km(e) {
    for (var t = e.return; t !== null && (ff(t) && Qg(e.stateNode, t.stateNode), !cf(t)); )
      t = t.return;
  }
  function xr(e) {
    for (var t = e.return; t !== null && (ff(t) && p2(e.stateNode, t.stateNode), !cf(t)); )
      t = t.return;
  }
  function cf(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 27;
  }
  function ff(e) {
    return e && e.tag === 7 && e.stateNode !== null;
  }
  function df(e) {
    var t = e.type, n = e.memoizedProps, l = e.stateNode;
    try {
      e: switch (t) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          n.autoFocus && l.focus();
          break e;
        case "img":
          n.src ? l.src = n.src : n.srcSet && (l.srcset = n.srcSet);
      }
    } catch (o) {
      Kt(e, e.return, o);
    }
  }
  function hf(e, t, n) {
    try {
      var l = e.stateNode;
      $y(l, e.type, n, t), l[S] = t;
    } catch (o) {
      Kt(e, e.return, o);
    }
  }
  function Bm(e) {
    return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && di(e.type) || e.tag === 4;
  }
  function mf(e) {
    e: for (; ; ) {
      for (; e.sibling === null; ) {
        if (e.return === null || Bm(e.return)) return null;
        e = e.return;
      }
      for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
        if (e.tag === 27 && di(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
        e.child.return = e, e = e.child;
      }
      if (!(e.flags & 2)) return e.stateNode;
    }
  }
  function gf(e, t, n, l) {
    var o = e.tag;
    if (o === 5 || o === 6)
      o = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(o, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, t.appendChild(o), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = wn)), js(e, l), at = !0;
    else if (o !== 4 && (o === 27 && (js(e, l), l = null, di(e.type) && (n = e.stateNode, t = null)), e = e.child, e !== null))
      for (gf(
        e,
        t,
        n,
        l
      ), e = e.sibling; e !== null; )
        gf(
          e,
          t,
          n,
          l
        ), e = e.sibling;
  }
  function qs(e, t, n, l) {
    var o = e.tag;
    if (o === 5 || o === 6)
      o = e.stateNode, t ? n.insertBefore(o, t) : n.appendChild(o), js(e, l), at = !0;
    else if (o !== 4 && (o === 27 && (js(e, l), l = null, di(e.type) && (n = e.stateNode)), e = e.child, e !== null))
      for (qs(
        e,
        t,
        n,
        l
      ), e = e.sibling; e !== null; )
        qs(
          e,
          t,
          n,
          l
        ), e = e.sibling;
  }
  function Lm(e) {
    var t = e.stateNode, n = e.memoizedProps;
    try {
      for (var l = e.type, o = t.attributes; o.length; )
        t.removeAttributeNode(o[0]);
      ua(t, l, n), t[x] = e, t[S] = n;
    } catch (r) {
      Kt(e, e.return, r);
    }
  }
  var Gs = !1, Da = null;
  function Um(e) {
    (e.tag === 30 || (e.subtreeFlags & 33554432) !== 0) && (Gs = !0);
  }
  var gl = null;
  function Hm() {
    var e = gl;
    return gl = null, e;
  }
  var Ma = 0;
  function xo(e, t, n, l, o) {
    return Ma = 0, jm(
      e.child,
      t,
      n,
      l,
      o
    );
  }
  function jm(e, t, n, l, o) {
    for (var r = !1; e !== null; ) {
      if (e.tag === 5) {
        var h = e.stateNode;
        if (l !== null) {
          var y = If(h);
          l.push(y), y.view && (r = !0);
        } else
          r || If(h).view && (r = !0);
        Gs = !0, Hg(
          h,
          Ma === 0 ? t : t + "_" + Ma,
          n
        ), Ma++;
      } else (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && o || jm(
        e.child,
        t,
        n,
        l,
        o
      ) && (r = !0));
      e = e.sibling;
    }
    return r;
  }
  function pl(e, t) {
    for (; e !== null; )
      e.tag === 5 ? jg(e.stateNode, e.memoizedProps) : (e.tag !== 22 || e.memoizedState === null) && (e.tag === 30 && t || pl(
        e.child,
        t
      )), e = e.sibling;
  }
  function Xs(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if ((e.tag !== 22 || e.memoizedState === null) && (Xs(e), e.tag === 30 && (e.flags & 18874368) !== 0 && e.stateNode.paired)) {
          var t = e.memoizedProps;
          if (t.name == null || t.name === "auto")
            throw Error(u(544));
          var n = t.name;
          t = Nl(t.default, t.share), t !== "none" && (xo(
            e,
            n,
            t,
            null,
            !1
          ) || pl(e.child, !1));
        }
        e = e.sibling;
      }
  }
  function pf(e, t) {
    if (e.tag === 30) {
      var n = e.stateNode, l = e.memoizedProps, o = _l(l, n), r = Nl(
        l.default,
        n.paired ? l.share : l.enter
      );
      r !== "none" ? xo(e, o, r, null, !1) ? (Xs(e), n.paired || t || Co(e, l.onEnter)) : pl(e.child, !1) : Xs(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        pf(e, t), e = e.sibling;
    else Xs(e);
  }
  function vf(e) {
    if (Da !== null && Da.size !== 0) {
      var t = Da;
      if ((e.subtreeFlags & 18874368) !== 0)
        for (e = e.child; e !== null; ) {
          if (e.tag !== 22 || e.memoizedState === null) {
            if (e.tag === 30 && (e.flags & 18874368) !== 0) {
              var n = e.memoizedProps, l = n.name;
              if (l != null && l !== "auto") {
                var o = t.get(l);
                if (o !== void 0) {
                  var r = Nl(
                    n.default,
                    n.share
                  );
                  if (r !== "none" && (xo(
                    e,
                    l,
                    r,
                    null,
                    !1
                  ) ? (r = e.stateNode, o.paired = r, r.paired = o, Co(e, n.onShare)) : pl(e.child, !1)), t.delete(l), t.size === 0) break;
                }
              }
            }
            vf(e);
          }
          e = e.sibling;
        }
    }
  }
  function bf(e) {
    if (e.tag === 30) {
      var t = e.memoizedProps, n = _l(t, e.stateNode), l = Da !== null ? Da.get(n) : void 0, o = Nl(
        t.default,
        l !== void 0 ? t.share : t.exit
      );
      o !== "none" && (xo(e, n, o, null, !1) ? l !== void 0 ? (o = e.stateNode, l.paired = o, o.paired = l, Da.delete(n), Co(e, t.onShare)) : Co(e, t.onExit) : pl(e.child, !1)), Da !== null && vf(e);
    } else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        bf(e), e = e.sibling;
    else
      Da !== null && vf(e);
  }
  function qm(e) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var t = e.memoizedProps, n = _l(t, e.stateNode);
        t = Nl(t.default, t.update), e.flags &= -5, t !== "none" && xo(
          e,
          n,
          t,
          e.memoizedState = [],
          !1
        );
      } else
        (e.subtreeFlags & 33554432) !== 0 && qm(e);
      e = e.sibling;
    }
  }
  function yf(e) {
    if ((e.subtreeFlags & 18874368) !== 0)
      for (e = e.child; e !== null; ) {
        if (e.tag !== 22 || e.memoizedState === null) {
          if (e.tag === 30 && (e.flags & 18874368) !== 0) {
            var t = e.stateNode;
            t.paired !== null && (t.paired = null, pl(e.child, !1));
          }
          yf(e);
        }
        e = e.sibling;
      }
  }
  function Ys(e) {
    if (e.tag === 30)
      e.stateNode.paired = null, pl(e.child, !1), yf(e);
    else if ((e.subtreeFlags & 33554432) !== 0)
      for (e = e.child; e !== null; )
        Ys(e), e = e.sibling;
    else yf(e);
  }
  function Gm(e) {
    for (e = e.child; e !== null; )
      e.tag === 30 ? pl(e.child, !1) : (e.subtreeFlags & 33554432) !== 0 && Gm(e), e = e.sibling;
  }
  function xf(e, t, n, l, o, r, h) {
    for (var y = !1; t !== null; ) {
      if (t.tag === 5) {
        var A = t.stateNode;
        if (r !== null && Ma < r.length) {
          var q = r[Ma], $ = If(A);
          (q.view || $.view) && (y = !0);
          var ue;
          if (ue = (e.flags & 4) === 0)
            if ($.clip) ue = !0;
            else {
              ue = q.rect;
              var H = $.rect;
              ue = ue.y !== H.y || ue.x !== H.x || ue.height !== H.height || ue.width !== H.width;
            }
          ue && (e.flags |= 4), $.abs ? $ = !q.abs : (q = q.rect, $ = $.rect, $ = q.height !== $.height || q.width !== $.width), $ && (e.flags |= 32);
        } else e.flags |= 32;
        (e.flags & 4) !== 0 && Hg(
          A,
          Ma === 0 ? n : n + "_" + Ma,
          o
        ), y && (e.flags & 4) !== 0 || (gl === null && (gl = []), gl.push(
          A,
          Ma === 0 ? l : l + "_" + Ma,
          t.memoizedProps
        )), Ma++;
      } else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && h ? e.flags |= t.flags & 32 : xf(
        e,
        t.child,
        n,
        l,
        o,
        r,
        h
      ) && (y = !0));
      t = t.sibling;
    }
    return y;
  }
  function Xm(e, t) {
    for (e = e.child; e !== null; ) {
      if (e.tag === 30) {
        var n = e.memoizedProps, l = e.stateNode, o = _l(n, l), r = Nl(n.default, n.update), h;
        h = e.memoizedState, e.memoizedState = null, l = e;
        var y = e.child;
        Ma = 0, o = xf(
          l,
          y,
          o,
          o,
          r,
          h,
          !1
        ), (e.flags & 4) !== 0 && o && Co(e, n.onUpdate);
      } else
        (e.subtreeFlags & 33554432) !== 0 && Xm(e);
      e = e.sibling;
    }
  }
  var ta = !1, Ft = !1, vl = !1, wf = !1, Ym = typeof WeakSet == "function" ? WeakSet : Set, na = null, bl = !1, wr = !1, Fs = !1, Sf = !1;
  function Ay(e, t, n) {
    if (e = e.containerInfo, Zf = Ho, e = Zh(e), rc(e)) {
      if ("selectionStart" in e)
        var l = {
          start: e.selectionStart,
          end: e.selectionEnd
        };
      else
        e: {
          l = (l = e.ownerDocument) && l.defaultView || window;
          var o = l.getSelection && l.getSelection();
          if (o && o.rangeCount !== 0) {
            l = o.anchorNode;
            var r = o.anchorOffset, h = o.focusNode;
            o = o.focusOffset;
            try {
              l.nodeType, h.nodeType;
            } catch {
              l = null;
              break e;
            }
            var y = 0, A = -1, q = -1, $ = 0, ue = 0, H = e, Q = null;
            t: for (; ; ) {
              for (var ze; H !== l || r !== 0 && H.nodeType !== 3 || (A = y + r), H !== h || o !== 0 && H.nodeType !== 3 || (q = y + o), H.nodeType === 3 && (y += H.nodeValue.length), (ze = H.firstChild) !== null; )
                Q = H, H = ze;
              for (; ; ) {
                if (H === e) break t;
                if (Q === l && ++$ === r && (A = y), Q === h && ++ue === o && (q = y), (ze = H.nextSibling) !== null) break;
                H = Q, Q = H.parentNode;
              }
              H = ze;
            }
            l = A === -1 || q === -1 ? null : { start: A, end: q };
          } else l = null;
        }
      l = l || { start: 0, end: 0 };
    } else l = null;
    for (Kf = { focusedElem: e, selectionRange: l }, Ho = !1, n = (n & 335544064) === n, na = t, t = n ? 9270 : 1024; na !== null; ) {
      if (e = na, n && (l = e.deletions, l !== null))
        for (r = 0; r < l.length; r++)
          n && bf(l[r]);
      if (e.alternate === null && (e.flags & 2) !== 0)
        n && Um(e), Vs(n);
      else {
        if (e.tag === 22) {
          if (l = e.alternate, e.memoizedState !== null) {
            l !== null && l.memoizedState === null && n && bf(l), Vs(n);
            continue;
          } else if (l !== null && l.memoizedState !== null) {
            n && Um(e), Vs(n);
            continue;
          }
        }
        l = e.child, (e.subtreeFlags & t) !== 0 && l !== null ? (l.return = e, na = l) : (n && qm(e), Vs(n));
      }
    }
    Da = null;
  }
  function Vs(e) {
    for (; na !== null; ) {
      var t = na, n = e, l = t.alternate, o = t.flags;
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((o & 1024) !== 0 && l !== null) {
            n = void 0, o = l.memoizedProps, l = l.memoizedState;
            var r = t.stateNode;
            try {
              var h = Vi(
                t.type,
                o
              );
              n = r.getSnapshotBeforeUpdate(
                h,
                l
              ), r.__reactInternalSnapshotBeforeUpdate = n;
            } catch (y) {
              Kt(t, t.return, y);
            }
          }
          break;
        case 3:
          if ((o & 1024) !== 0) {
            if (l = t.stateNode.containerInfo, n = l.nodeType, n === 9)
              td(l);
            else if (n === 1)
              switch (l.nodeName) {
                case "HEAD":
                case "HTML":
                case "BODY":
                  td(l);
                  break;
                default:
                  l.textContent = "";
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
          n && l !== null && (n = _l(
            l.memoizedProps,
            l.stateNode
          ), o = t.memoizedProps, o = Nl(o.default, o.update), o !== "none" && xo(
            l,
            n,
            o,
            l.memoizedState = [],
            !0
          ));
          break;
        default:
          if ((o & 1024) !== 0) throw Error(u(163));
      }
      if (l = t.sibling, l !== null) {
        l.return = t.return, na = l;
        break;
      }
      na = t.return;
    }
  }
  function Fm(e, t, n) {
    var l = n.flags;
    switch (n.tag) {
      case 0:
      case 11:
      case 15:
        yl(e, n), l & 4 && yr(5, n);
        break;
      case 1:
        if (yl(e, n), l & 4)
          if (e = n.stateNode, t === null)
            try {
              e.componentDidMount();
            } catch (h) {
              Kt(n, n.return, h);
            }
          else {
            var o = Vi(
              n.type,
              t.memoizedProps
            );
            t = t.memoizedState;
            try {
              e.componentDidUpdate(
                o,
                t,
                e.__reactInternalSnapshotBeforeUpdate
              );
            } catch (h) {
              Kt(
                n,
                n.return,
                h
              );
            }
          }
        l & 64 && Nm(n), l & 512 && ml(n, n.return);
        break;
      case 3:
        if (yl(e, n), l & 64 && (e = n.updateQueue, e !== null)) {
          if (t = null, n.child !== null)
            switch (n.child.tag) {
              case 27:
              case 5:
                t = n.child.stateNode;
                break;
              case 1:
                t = n.child.stateNode;
            }
          try {
            w0(e, t);
          } catch (h) {
            Kt(n, n.return, h);
          }
        }
        break;
      case 27:
        t === null && l & 4 && Lm(n);
      case 26:
      case 5:
        yl(e, n), t === null && l & 4 && df(n), l & 512 && ml(n, n.return);
        break;
      case 12:
        yl(e, n);
        break;
      case 31:
        yl(e, n), l & 4 && Km(e, n);
        break;
      case 13:
        yl(e, n), l & 4 && Wm(e, n), l & 64 && (e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null && (n = Hy.bind(
          null,
          n
        ), y2(e, n))));
        break;
      case 22:
        if (l = n.memoizedState !== null || ta, !l) {
          var r = t !== null && t.memoizedState !== null || Ft;
          t = ta, o = Ft, ta = l, (Ft = r) && !o ? (l = 2, (n.subtreeFlags & 8772) !== 0 && (l |= 1), ll(
            e,
            n,
            l
          )) : yl(e, n), ta = t, Ft = o;
        }
        break;
      case 30:
        yl(e, n), l & 512 && ml(n, n.return);
        break;
      case 7:
        l & 512 && ml(n, n.return);
      default:
        yl(e, n);
    }
  }
  function Ef(e, t) {
    for (e = e.child; e !== null; )
      Vm(e, t), e = e.sibling;
  }
  function Vm(e, t) {
    switch (e.tag) {
      case 5:
      case 26:
        try {
          var n = e.stateNode;
          if (t) {
            var l = n.style;
            typeof l.setProperty == "function" ? l.setProperty("display", "none", "important") : l.display = "none";
          } else {
            var o = e.stateNode, r = e.memoizedProps.style, h = r != null && r.hasOwnProperty("display") ? r.display : null;
            o.style.display = h == null || typeof h == "boolean" ? "" : ("" + h).trim();
          }
        } catch (A) {
          Kt(e, e.return, A);
        }
        Mf(e, t);
        break;
      case 6:
        try {
          e.stateNode.nodeValue = t ? "" : e.memoizedProps, at = !0;
        } catch (A) {
          Kt(e, e.return, A);
        }
        break;
      case 18:
        try {
          var y = e.stateNode;
          t ? Ug(y, !0) : Ug(e.stateNode, !1);
        } catch (A) {
          Kt(e, e.return, A);
        }
        break;
      case 22:
      case 23:
        e.memoizedState === null && Ef(e, t);
        break;
      default:
        Ef(e, t);
    }
  }
  function Mf(e, t) {
    if (e.subtreeFlags & 67108864)
      for (e = e.child; e !== null; ) {
        e: {
          var n = e, l = t;
          switch (n.tag) {
            case 4:
              Vm(n, l);
              break e;
            case 22:
              n.memoizedState === null && Mf(n, l);
              break e;
            default:
              Mf(n, l);
          }
        }
        e = e.sibling;
      }
  }
  function Qm(e) {
    var t = e.alternate;
    t !== null && (e.alternate = null, Qm(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && ye(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
  }
  var vn = null, Ta = !1;
  function nl(e, t, n) {
    for (n = n.child; n !== null; )
      Zm(e, t, n), n = n.sibling;
  }
  function Zm(e, t, n) {
    if (dn && typeof dn.onCommitFiberUnmount == "function")
      try {
        dn.onCommitFiberUnmount(fn, n);
      } catch {
      }
    switch (n.tag) {
      case 26:
        Ft || sa(n, t), nl(
          e,
          t,
          n
        ), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !Ft && (n = n.stateNode, n.parentNode.removeChild(n));
        break;
      case 27:
        Ft || sa(n, t), xr(n);
        var l = vn, o = Ta;
        di(n.type) && (vn = n.stateNode, Ta = !1), nl(
          e,
          t,
          n
        ), $g(
          n.stateNode,
          n.type,
          n.memoizedProps
        ), vn = l, Ta = o;
        break;
      case 5:
        Ft || sa(n, t), xr(n);
      case 6:
        if (n.tag === 6 && xr(n), l = vn, o = Ta, vn = null, nl(
          e,
          t,
          n
        ), vn = l, Ta = o, vn !== null)
          if (Ta)
            try {
              (vn.nodeType === 9 ? vn.body : vn.nodeName === "HTML" ? vn.ownerDocument.body : vn).removeChild(n.stateNode), at = !0;
            } catch (r) {
              Kt(
                n,
                t,
                r
              );
            }
          else
            try {
              vn.removeChild(n.stateNode), at = !0;
            } catch (r) {
              Kt(
                n,
                t,
                r
              );
            }
        break;
      case 18:
        vn !== null && (Ta ? (e = vn, Lg(
          e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e,
          n.stateNode
        ), jo(e)) : Lg(vn, n.stateNode));
        break;
      case 4:
        l = vn, o = Ta, vn = n.stateNode.containerInfo, Ta = !0, nl(
          e,
          t,
          n
        ), vn = l, Ta = o;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        ii(2, n, t), Ft || ii(4, n, t), nl(
          e,
          t,
          n
        );
        break;
      case 1:
        Ft || (sa(n, t), l = n.stateNode, typeof l.componentWillUnmount == "function" && Dm(
          n,
          t,
          l
        )), nl(
          e,
          t,
          n
        );
        break;
      case 21:
        nl(
          e,
          t,
          n
        );
        break;
      case 22:
        Ft = (l = Ft) || n.memoizedState !== null, nl(
          e,
          t,
          n
        ), Ft = l;
        break;
      case 30:
        sa(n, t), nl(
          e,
          t,
          n
        );
        break;
      case 7:
        Ft || sa(n, t), nl(
          e,
          t,
          n
        );
        break;
      default:
        nl(
          e,
          t,
          n
        );
    }
  }
  function Km(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
      e = e.dehydrated;
      try {
        jo(e);
      } catch (n) {
        Kt(t, t.return, n);
      }
    }
  }
  function Wm(e, t) {
    if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null))))
      try {
        jo(e);
      } catch (n) {
        Kt(t, t.return, n);
      }
  }
  function Ry(e) {
    switch (e.tag) {
      case 31:
      case 13:
      case 19:
        var t = e.stateNode;
        return t === null && (t = e.stateNode = new Ym()), t;
      case 22:
        return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new Ym()), t;
      default:
        throw Error(u(435, e.tag));
    }
  }
  function Qs(e, t) {
    var n = Ry(e);
    t.forEach(function(l) {
      if (!n.has(l)) {
        n.add(l);
        var o = jy.bind(null, e, l);
        l.then(o, o);
      }
    });
  }
  function ya(e, t, n) {
    var l = t.deletions;
    if (l !== null)
      for (var o = 0; o < l.length; o++) {
        var r = l[o], h = e, y = t, A = y;
        e: for (; A !== null; ) {
          switch (A.tag) {
            case 27:
              if (di(A.type)) {
                vn = A.stateNode, Ta = !1;
                break e;
              }
              break;
            case 5:
              vn = A.stateNode, Ta = !1;
              break e;
            case 3:
            case 4:
              vn = A.stateNode.containerInfo, Ta = !0;
              break e;
          }
          A = A.return;
        }
        if (vn === null) throw Error(u(160));
        Zm(h, y, r), vn = null, Ta = !1, h = r.alternate, h !== null && (h.return = null), r.return = null;
      }
    if (t.subtreeFlags & 13886)
      for (t = t.child; t !== null; )
        Jm(t, e, n), t = t.sibling;
  }
  var al = null;
  function Jm(e, t, n) {
    var l = e.alternate, o = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (o & 4 && (l = e.updateQueue, l = l !== null ? l.events : null, l !== null))
          for (var r = 0; r < l.length; r++) {
            var h = l[r];
            h.ref.impl = h.nextImpl;
          }
        ya(t, e, n), xa(e), o & 4 && (ii(3, e, e.return), yr(3, e), ii(5, e, e.return));
        break;
      case 1:
        ya(t, e, n), xa(e), o & 512 && (Ft || l === null || sa(l, l.return)), o & 64 && ta && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t))));
        break;
      case 26:
        if (r = al, ya(t, e, n), xa(e), o & 512 && (Ft || l === null || sa(l, l.return)), o & 4)
          if (o = l !== null ? l.memoizedState : null, n = e.memoizedState, l === null)
            if (n === null)
              if (e.stateNode === null)
                if (ta)
                  e.stateNode = Dg(
                    e.type,
                    e.memoizedProps,
                    t.containerInfo,
                    e
                  );
                else {
                  e: {
                    t = e.type, n = e.memoizedProps, o = r.ownerDocument || r;
                    t: switch (t) {
                      case "title":
                        l = o.getElementsByTagName("title")[0], (!l || l[de] || l[x] || l.namespaceURI === "http://www.w3.org/2000/svg" || l.hasAttribute("itemprop")) && (l = o.createElement(t), o.head.insertBefore(
                          l,
                          o.querySelector("head > title")
                        )), ua(l, t, n), l[x] = e, $e(l), t = l;
                        break e;
                      case "link":
                        if (r = ap(
                          "link",
                          "href",
                          o
                        ).get(t + (n.href || ""))) {
                          for (h = 0; h < r.length; h++)
                            if (l = r[h], l.getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && l.getAttribute("rel") === (n.rel == null ? null : n.rel) && l.getAttribute("title") === (n.title == null ? null : n.title) && l.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
                              r.splice(h, 1);
                              break t;
                            }
                        }
                        l = o.createElement(t), ua(l, t, n), o.head.appendChild(l);
                        break;
                      case "meta":
                        if (r = ap(
                          "meta",
                          "content",
                          o
                        ).get(t + (n.content || ""))) {
                          for (h = 0; h < r.length; h++)
                            if (l = r[h], l.getAttribute("content") === (n.content == null ? null : "" + n.content) && l.getAttribute("name") === (n.name == null ? null : n.name) && l.getAttribute("property") === (n.property == null ? null : n.property) && l.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && l.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
                              r.splice(h, 1);
                              break t;
                            }
                        }
                        l = o.createElement(t), ua(l, t, n), o.head.appendChild(l);
                        break;
                      default:
                        throw Error(u(468, t));
                    }
                    l[x] = e, $e(l), t = l;
                  }
                  e.stateNode = t;
                }
              else
                ta || sd(r, e.type, e.stateNode);
            else
              e.stateNode = np(
                r,
                n,
                e.memoizedProps
              );
          else
            o !== n ? (o === null ? (t = l.stateNode, t === null || Ft || t.parentNode.removeChild(t)) : o.count--, n === null ? ta || sd(r, e.type, e.stateNode) : np(r, n, e.memoizedProps)) : n === null && e.stateNode !== null && hf(
              e,
              e.memoizedProps,
              l.memoizedProps
            );
        break;
      case 27:
        ya(t, e, n), xa(e), o & 512 && (Ft || l === null || sa(l, l.return)), l !== null && o & 4 && hf(
          e,
          e.memoizedProps,
          l.memoizedProps
        );
        break;
      case 5:
        if (r = vl, vl = !1, ya(t, e, n), vl = r, xa(e), o & 512 && (Ft || l === null || sa(l, l.return)), e.flags & 32) {
          t = e.stateNode;
          try {
            ja(t, ""), at = !0;
          } catch ($) {
            Kt(e, e.return, $);
          }
        }
        o & 4 && e.stateNode != null && (t = e.memoizedProps, hf(
          e,
          t,
          l !== null ? l.memoizedProps : t
        )), o & 1024 && (wf = !0);
        break;
      case 6:
        if (ya(t, e, n), xa(e), o & 4) {
          if (e.stateNode === null)
            throw Error(u(162));
          t = e.memoizedProps, n = e.stateNode;
          try {
            n.nodeValue = t, at = !0;
          } catch ($) {
            Kt(e, e.return, $);
          }
        }
        break;
      case 3:
        if (at = !1, ru = null, r = al, al = Or(t.containerInfo), ya(t, e, n), al = r, xa(e), o & 4 && l !== null && l.memoizedState.isDehydrated)
          try {
            jo(t.containerInfo);
          } catch ($) {
            Kt(e, e.return, $);
          }
        wf && (wf = !1, $m(e)), at = !1;
        break;
      case 4:
        o = vl, vl = ta, l = _t(), r = al, al = Or(
          e.stateNode.containerInfo
        ), ya(t, e, n), xa(e), al = r, at && wr && (Fs = !0), at = l, vl = o;
        break;
      case 12:
        ya(t, e, n), xa(e);
        break;
      case 31:
        ya(t, e, n), xa(e), o & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Qs(e, t)));
        break;
      case 13:
        ya(t, e, n), xa(e), e.child.flags & 8192 && e.memoizedState !== null != (l !== null && l.memoizedState !== null) && (Ws = qe()), o & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Qs(e, t)));
        break;
      case 22:
        r = e.memoizedState !== null, h = l !== null && l.memoizedState !== null;
        var y = ta, A = Ft, q = vl;
        ta = y || r, vl = q || r, Ft = A || h, ya(t, e, n), Ft = A, vl = q, ta = y, xa(e), o & 8192 && (t = e.stateNode, t._visibility = r ? t._visibility & -2 : t._visibility | 1, !r || l === null || h || ta || Ft || (t = h || Ft, n = ta, l = Ft, ta = r || ta, Ft = t, oi(e, 2), ta = n, Ft = l), !r && vl || Ef(e, r)), o & 4 && (t = e.updateQueue, t !== null && (n = t.retryQueue, n !== null && (t.retryQueue = null, Qs(e, n))));
        break;
      case 19:
        ya(t, e, n), xa(e), o & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, Qs(e, t)));
        break;
      case 30:
        o & 512 && (Ft || l === null || sa(l, l.return)), o = _t(), r = wr, h = (n & 335544064) === n, y = e.memoizedProps, wr = h && Nl(
          y.default,
          y.update
        ) !== "none", ya(t, e, n), xa(e), h && l !== null && at && (e.flags |= 4), wr = r, at = o;
        break;
      case 21:
        break;
      case 7:
        o & 512 && (Ft || l === null || sa(l, l.return)), l && l.stateNode !== null && (l.stateNode._fragmentFiber = e);
      default:
        ya(t, e, n), xa(e);
    }
  }
  function xa(e) {
    var t = e.flags;
    if (t & 2) {
      try {
        for (var n, l = e.return; l !== null; ) {
          if (Bm(l)) {
            n = l;
            break;
          }
          l = l.return;
        }
        l = null;
        for (var o = e.return; o !== null; ) {
          if (ff(o)) {
            var r = o.stateNode;
            l === null ? l = [r] : l.push(r);
          }
          if (cf(o)) break;
          o = o.return;
        }
        var h = l;
        if (n == null) throw Error(u(160));
        switch (n.tag) {
          case 27:
            var y = n.stateNode, A = mf(e);
            qs(
              e,
              A,
              y,
              h
            );
            break;
          case 5:
            var q = n.stateNode;
            n.flags & 32 && (ja(q, ""), n.flags &= -33);
            var $ = mf(e);
            qs(
              e,
              $,
              q,
              h
            );
            break;
          case 3:
          case 4:
            var ue = n.stateNode.containerInfo, H = mf(e);
            gf(
              e,
              H,
              ue,
              h
            );
            break;
          default:
            throw Error(u(161));
        }
      } catch (Q) {
        Kt(e, e.return, Q);
      }
      e.flags &= -3;
    }
    t & 4096 && (e.flags &= -4097);
  }
  function $m(e) {
    if (e.subtreeFlags & 1024)
      for (e = e.child; e !== null; ) {
        var t = e;
        $m(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, Ho = !0, t.reset(), Ho = !1), e = e.sibling;
      }
  }
  function wo(e, t) {
    if (t.subtreeFlags & 9270)
      for (t = t.child; t !== null; )
        Im(t, e), t = t.sibling;
    else Xm(t);
  }
  function Im(e, t) {
    var n = e.alternate;
    if (n === null) pf(e, !1);
    else
      switch (e.tag) {
        case 3:
          if (Sf = bl = !1, Hm(), wo(t, e), !bl && !Fs) {
            if (e = gl, e !== null)
              for (var l = 0; l < e.length; l += 3) {
                n = e[l];
                var o = e[l + 1];
                jg(n, e[l + 2]), n = n.ownerDocument.documentElement, n !== null && n.animate(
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
            )), Sf = !0;
          }
          gl = null;
          break;
        case 5:
          wo(t, e);
          break;
        case 4:
          l = bl, bl = !1, wo(t, e), bl && (Fs = !0), bl = l;
          break;
        case 22:
          e.memoizedState === null && (n.memoizedState !== null ? pf(e, !1) : wo(t, e));
          break;
        case 30:
          l = bl, o = Hm(), bl = !1, wo(t, e), bl && (e.flags |= 4);
          var r = e.memoizedProps, h = e.stateNode;
          t = _l(r, h), h = _l(n.memoizedProps, h);
          var y = Nl(r.default, r.update);
          y === "none" ? t = !1 : (r = n.memoizedState, n.memoizedState = null, n = e.child, Ma = 0, t = xf(
            e,
            n,
            t,
            h,
            y,
            r,
            !0
          ), Ma !== (r === null ? 0 : r.length) && (e.flags |= 32)), (e.flags & 4) !== 0 && t ? (Co(
            e,
            e.memoizedProps.onUpdate
          ), gl = o) : o !== null && (o.push.apply(o, gl), gl = o), bl = (e.flags & 32) !== 0 ? !0 : l;
          break;
        default:
          wo(t, e);
      }
  }
  function yl(e, t) {
    if (t.subtreeFlags & 8772)
      for (t = t.child; t !== null; )
        Fm(e, t.alternate, t), t = t.sibling;
  }
  function oi(e, t) {
    for (e = e.child; e !== null; ) {
      var n = e, l = t;
      switch (n.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          ii(4, n, n.return), oi(
            n,
            l
          );
          break;
        case 1:
          sa(n, n.return);
          var o = n.stateNode;
          typeof o.componentWillUnmount == "function" && Dm(
            n,
            n.return,
            o
          ), oi(
            n,
            l
          );
          break;
        case 27:
          (l & 2) !== 0 && $g(
            n.stateNode,
            n.type,
            n.memoizedProps
          );
        case 5:
          sa(n, n.return), n.tag !== 5 && n.tag !== 27 || xr(n), oi(
            n,
            l
          );
          break;
        case 6:
          xr(n);
          break;
        case 26:
          sa(n, n.return), o = n.stateNode, n.memoizedState !== null || o === null || Ft || o.parentNode.removeChild(o), oi(
            n,
            l
          );
          break;
        case 22:
          n.memoizedState === null && oi(
            n,
            l
          );
          break;
        case 30:
          sa(n, n.return), oi(
            n,
            l
          );
          break;
        case 7:
          sa(n, n.return);
        default:
          oi(
            n,
            l
          );
      }
      e = e.sibling;
    }
  }
  function ll(e, t, n) {
    for (n = (t.subtreeFlags & 8772) !== 0 ? n : n & -2, t = t.child; t !== null; ) {
      var l = t.alternate, o = e, r = t, h = r.flags, y = (n & 1) !== 0;
      switch (r.tag) {
        case 0:
        case 11:
        case 15:
          ll(
            o,
            r,
            n
          ), yr(4, r);
          break;
        case 1:
          if (ll(
            o,
            r,
            n
          ), l = r, o = l.stateNode, typeof o.componentDidMount == "function")
            try {
              o.componentDidMount();
            } catch ($) {
              Kt(l, l.return, $);
            }
          if (l = r, o = l.updateQueue, o !== null) {
            var A = l.stateNode;
            try {
              var q = o.shared.hiddenCallbacks;
              if (q !== null)
                for (o.shared.hiddenCallbacks = null, o = 0; o < q.length; o++)
                  x0(q[o], A);
            } catch ($) {
              Kt(l, l.return, $);
            }
          }
          y && h & 64 && Nm(r), ml(r, r.return);
          break;
        case 27:
          (n & 2) !== 0 && Lm(r);
        case 5:
          r.tag !== 5 && r.tag !== 27 || km(r), ll(
            o,
            r,
            n
          ), y && l === null && h & 4 && df(r), ml(r, r.return);
          break;
        case 6:
          km(r);
          break;
        case 26:
          A = r.stateNode, r.memoizedState !== null || A === null || ta || sd(
            Or(A.ownerDocument),
            r.type,
            A
          ), ll(
            o,
            r,
            n
          ), y && l === null && h & 4 && df(r), ml(r, r.return);
          break;
        case 12:
          ll(
            o,
            r,
            n
          );
          break;
        case 31:
          ll(
            o,
            r,
            n
          ), y && h & 4 && Km(o, r);
          break;
        case 13:
          ll(
            o,
            r,
            n
          ), y && h & 4 && Wm(o, r);
          break;
        case 22:
          r.memoizedState === null && ll(
            o,
            r,
            n
          ), ml(r, r.return);
          break;
        case 30:
          ll(
            o,
            r,
            n
          ), ml(r, r.return);
          break;
        case 7:
          ml(r, r.return);
        default:
          ll(
            o,
            r,
            n
          );
      }
      t = t.sibling;
    }
  }
  function Tf(e, t) {
    var n = null;
    e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && or(n));
  }
  function Af(e, t) {
    e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && or(e));
  }
  function Qa(e, t, n, l) {
    var o = (n & 335544064) === n;
    if (t.subtreeFlags & (o ? 10262 : 10256))
      for (t = t.child; t !== null; )
        Pm(
          e,
          t,
          n,
          l
        ), t = t.sibling;
    else o && Gm(t);
  }
  function Pm(e, t, n, l) {
    var o = (n & 335544064) === n;
    o && t.alternate === null && t.return !== null && t.return.alternate !== null && Ys(t);
    var r = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        Qa(
          e,
          t,
          n,
          l
        ), r & 2048 && yr(9, t);
        break;
      case 1:
        Qa(
          e,
          t,
          n,
          l
        );
        break;
      case 3:
        Qa(
          e,
          t,
          n,
          l
        ), o && Sf && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, e.style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), r & 2048 && (r = null, t.alternate !== null && (r = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== r && (t.refCount++, r != null && or(r)));
        break;
      case 12:
        if (r & 2048) {
          Qa(
            e,
            t,
            n,
            l
          ), r = t.stateNode;
          try {
            var h = t.memoizedProps, y = h.id, A = h.onPostCommit;
            typeof A == "function" && A(
              y,
              t.alternate === null ? "mount" : "update",
              r.passiveEffectDuration,
              -0
            );
          } catch (q) {
            Kt(t, t.return, q);
          }
        } else
          Qa(
            e,
            t,
            n,
            l
          );
        break;
      case 31:
        Qa(
          e,
          t,
          n,
          l
        );
        break;
      case 13:
        Qa(
          e,
          t,
          n,
          l
        );
        break;
      case 23:
        break;
      case 22:
        h = t.stateNode, y = t.alternate, t.memoizedState !== null ? (o && y !== null && y.memoizedState === null && Ys(y), h._visibility & 2 ? Qa(
          e,
          t,
          n,
          l
        ) : Sr(
          e,
          t
        )) : (o && y !== null && y.memoizedState !== null && Ys(t), h._visibility & 2 ? Qa(
          e,
          t,
          n,
          l
        ) : (h._visibility |= 2, So(
          e,
          t,
          n,
          l,
          (t.subtreeFlags & 10256) !== 0 || !1
        ))), r & 2048 && Tf(y, t);
        break;
      case 24:
        Qa(
          e,
          t,
          n,
          l
        ), r & 2048 && Af(t.alternate, t);
        break;
      case 30:
        o && (r = t.alternate, r !== null && (pl(r.child, !0), pl(t.child, !0))), Qa(
          e,
          t,
          n,
          l
        );
        break;
      default:
        Qa(
          e,
          t,
          n,
          l
        );
    }
  }
  function So(e, t, n, l, o) {
    for (o = o && ((t.subtreeFlags & 10256) !== 0 || !1), t = t.child; t !== null; ) {
      var r = e, h = t, y = n, A = l, q = h.flags;
      switch (h.tag) {
        case 0:
        case 11:
        case 15:
          So(
            r,
            h,
            y,
            A,
            o
          ), yr(8, h);
          break;
        case 23:
          break;
        case 22:
          var $ = h.stateNode;
          h.memoizedState !== null ? $._visibility & 2 ? So(
            r,
            h,
            y,
            A,
            o
          ) : Sr(
            r,
            h
          ) : ($._visibility |= 2, So(
            r,
            h,
            y,
            A,
            o
          )), o && q & 2048 && Tf(
            h.alternate,
            h
          );
          break;
        case 24:
          So(
            r,
            h,
            y,
            A,
            o
          ), o && q & 2048 && Af(h.alternate, h);
          break;
        default:
          So(
            r,
            h,
            y,
            A,
            o
          );
      }
      t = t.sibling;
    }
  }
  function Sr(e, t) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; ) {
        var n = e, l = t, o = l.flags;
        switch (l.tag) {
          case 22:
            Sr(n, l), o & 2048 && Tf(
              l.alternate,
              l
            );
            break;
          case 24:
            Sr(n, l), o & 2048 && Af(l.alternate, l);
            break;
          default:
            Sr(n, l);
        }
        t = t.sibling;
      }
  }
  var Qi = 8192;
  function Zi(e, t, n) {
    if (e.subtreeFlags & Qi)
      for (e = e.child; e !== null; )
        eg(
          e,
          t,
          n
        ), e = e.sibling;
  }
  function eg(e, t, n) {
    switch (e.tag) {
      case 26:
        Zi(
          e,
          t,
          n
        ), e.flags & Qi && (e.memoizedState !== null ? D2(
          n,
          al,
          e.memoizedState,
          e.memoizedProps
        ) : (e = e.stateNode, (t & 335544128) === t && rp(n, e)));
        break;
      case 5:
        Zi(
          e,
          t,
          n
        ), e.flags & Qi && (e = e.stateNode, (t & 335544128) === t && rp(n, e));
        break;
      case 3:
      case 4:
        var l = al;
        al = Or(e.stateNode.containerInfo), Zi(
          e,
          t,
          n
        ), al = l;
        break;
      case 22:
        e.memoizedState === null && (l = e.alternate, l !== null && l.memoizedState !== null ? (l = Qi, Qi = 16777216, Zi(
          e,
          t,
          n
        ), Qi = l) : Zi(
          e,
          t,
          n
        ));
        break;
      case 30:
        if ((e.flags & Qi) !== 0 && (l = e.memoizedProps.name, l != null && l !== "auto")) {
          var o = e.stateNode;
          o.paired = null, Da === null && (Da = /* @__PURE__ */ new Map()), Da.set(l, o);
        }
        Zi(
          e,
          t,
          n
        );
        break;
      default:
        Zi(
          e,
          t,
          n
        );
    }
  }
  function tg(e) {
    var t = e.alternate;
    if (t !== null && (e = t.child, e !== null)) {
      t.child = null;
      do
        t = e.sibling, e.sibling = null, e = t;
      while (e !== null);
    }
  }
  function Er(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var n = 0; n < t.length; n++) {
          var l = t[n];
          na = l, ag(
            l,
            e
          );
        }
      tg(e);
    }
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null; )
        ng(e), e = e.sibling;
  }
  function ng(e) {
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        Er(e), e.flags & 2048 && ii(9, e, e.return);
        break;
      case 3:
        Er(e);
        break;
      case 12:
        Er(e);
        break;
      case 22:
        var t = e.stateNode;
        e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, Zs(e)) : Er(e);
        break;
      default:
        Er(e);
    }
  }
  function Zs(e) {
    var t = e.deletions;
    if ((e.flags & 16) !== 0) {
      if (t !== null)
        for (var n = 0; n < t.length; n++) {
          var l = t[n];
          na = l, ag(
            l,
            e
          );
        }
      tg(e);
    }
    for (e = e.child; e !== null; ) {
      switch (t = e, t.tag) {
        case 0:
        case 11:
        case 15:
          ii(8, t, t.return), Zs(t);
          break;
        case 22:
          n = t.stateNode, n._visibility & 2 && (n._visibility &= -3, Zs(t));
          break;
        default:
          Zs(t);
      }
      e = e.sibling;
    }
  }
  function ag(e, t) {
    for (; na !== null; ) {
      var n = na;
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          ii(8, n, t);
          break;
        case 23:
        case 22:
          if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
            var l = n.memoizedState.cachePool.pool;
            l != null && l.refCount++;
          }
          break;
        case 24:
          or(n.memoizedState.cache);
      }
      if (l = n.child, l !== null) l.return = n, na = l;
      else
        e: for (n = e; na !== null; ) {
          l = na;
          var o = l.sibling, r = l.return;
          if (Qm(l), l === n) {
            na = null;
            break e;
          }
          if (o !== null) {
            o.return = r, na = o;
            break e;
          }
          na = r;
        }
    }
  }
  var Cy = {
    getCacheForType: function(e) {
      var t = ia(Yn), n = t.data.get(e);
      return n === void 0 && (n = e(), t.data.set(e, n)), n;
    },
    cacheSignal: function() {
      return ia(Yn).controller.signal;
    }
  }, zy = typeof WeakMap == "function" ? WeakMap : Map, Gt = 0, an = null, Mt = null, Ct = 0, Zt = 0, ka = null, ri = !1, Eo = !1, Rf = !1, Gl = 0, Dn = 0, si = 0, Ki = 0, Ks = 0, Ba = 0, Mo = 0, Mr = null, Aa = null, Cf = !1, Ws = 0, lg = 0, Js = 1 / 0, $s = null, ui = null, En = 0, il = null, Wi = null, xl = 0, zf = 0, Of = null, ig = null, To = null, Ao = null, Ro = null, Tr = 0, Is = null;
  function La() {
    return (Gt & 2) !== 0 && Ct !== 0 ? Ct & -Ct : he.T !== null ? qf() : Rl();
  }
  function og() {
    if (Ba === 0)
      if ((Ct & 536870912) === 0 || bt) {
        var e = qn;
        qn <<= 1, (qn & 3932160) === 0 && (qn = 262144), Ba = e;
      } else Ba = 536870912;
    return e = oa.current, e !== null && (e.flags |= 32), Ba;
  }
  function Co(e, t) {
    if (t != null) {
      var n = e.stateNode, l = n.ref;
      l === null && (l = n.ref = qg(
        _l(e.memoizedProps, n)
      )), Ao === null && (Ao = []), Ao.push(t.bind(null, l));
    }
  }
  function Ra(e, t, n) {
    (e === an && (Zt === 2 || Zt === 9) || e.cancelPendingCommit !== null) && (zo(e, 0), ci(
      e,
      Ct,
      Ba,
      !1
    )), Tn(e, n), ((Gt & 2) === 0 || e !== an) && (e === an && ((Gt & 2) === 0 && (Ki |= n), Dn === 4 && ci(
      e,
      Ct,
      Ba,
      !1
    )), wl(e));
  }
  function rg(e, t, n) {
    if ((Gt & 6) !== 0) throw Error(u(327));
    var l = !n && (t & 127) === 0 && (t & e.expiredLanes) === 0 || Bn(e, t), o = l ? Ny(e, t) : Nf(e, t, !0), r = l;
    do {
      if (o === 0) {
        Eo && !l && ci(e, t, 0, !1);
        break;
      } else {
        if (n = e.current.alternate, r && !Oy(n)) {
          o = Nf(e, t, !1), r = !1;
          continue;
        }
        if (o === 2) {
          if (r = t, e.errorRecoveryDisabledLanes & r)
            var h = 0;
          else
            h = e.pendingLanes & -536870913, h = h !== 0 ? h : h & 536870912 ? 536870912 : 0;
          if (h !== 0) {
            t = h;
            e: {
              var y = e;
              o = Mr;
              var A = y.current.memoizedState.isDehydrated;
              if (A && (zo(y, h).flags |= 256), h = Nf(
                y,
                h,
                !1
              ), h !== 2 && h !== 6) {
                if (Rf && !A) {
                  y.errorRecoveryDisabledLanes |= r, Ki |= r, o = 4;
                  break e;
                }
                r = Aa, Aa = o, r !== null && (Aa === null ? Aa = r : Aa.push.apply(
                  Aa,
                  r
                ));
              }
              o = h;
            }
            if (r = !1, o !== 2) continue;
          }
        }
        if (o === 1) {
          zo(e, 0), ci(e, t, 0, !0);
          break;
        }
        e: {
          switch (l = e, r = o, r) {
            case 0:
            case 1:
              throw Error(u(345));
            case 4:
              if ((t & 4194048) !== t && (t & 62914560) !== t)
                break;
            case 6:
              ci(
                l,
                t,
                Ba,
                !ri
              );
              break e;
            case 2:
              Aa = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(u(329));
          }
          if ((t & 62914560) === t && (o = Ws + 300 - qe(), 10 < o)) {
            if (ci(
              l,
              t,
              Ba,
              !ri
            ), ma(l, 0, !0) !== 0) break e;
            xl = t, l.timeoutHandle = $f(
              sg.bind(
                null,
                l,
                n,
                Aa,
                $s,
                Cf,
                t,
                Ba,
                Ki,
                Mo,
                ri,
                r,
                "Throttled",
                -0,
                0
              ),
              o
            );
            break e;
          }
          sg(
            l,
            n,
            Aa,
            $s,
            Cf,
            t,
            Ba,
            Ki,
            Mo,
            ri,
            r,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (!0);
    wl(e);
  }
  function sg(e, t, n, l, o, r, h, y, A, q, $, ue, H, Q) {
    e.timeoutHandle = -1;
    var ze = t.subtreeFlags, Ge = (r & 335544064) === r;
    if (ue = null, (Ge || ze & 8192 || (ze & 16785408) === 16785408) && (ue = {
      stylesheets: null,
      count: 0,
      imgCount: 0,
      imgBytes: 0,
      suspenseyImages: [],
      waitingForImages: !0,
      waitingForViewTransition: !1,
      unsuspend: wn
    }, Da = null, eg(
      t,
      r,
      ue
    ), Ge && (ze = ue, Ge = e.containerInfo, Ge = (Ge.nodeType === 9 ? Ge : Ge.ownerDocument).__reactViewTransition, Ge != null && (ze.count++, ze.waitingForViewTransition = !0, ze = Dr.bind(ze), Ge.finished.then(ze, ze))), ze = (r & 62914560) === r ? Ws - qe() : (r & 4194048) === r ? lg - qe() : 0, ze = k2(
      ue,
      ze
    ), ze !== null)) {
      xl = r, e.cancelPendingCommit = ze(
        pg.bind(
          null,
          e,
          t,
          r,
          n,
          l,
          o,
          h,
          y,
          A,
          q,
          $,
          ue,
          null,
          H,
          Q
        )
      ), ci(e, r, h, !q);
      return;
    }
    pg(
      e,
      t,
      r,
      n,
      l,
      o,
      h,
      y,
      A,
      q,
      $,
      ue
    );
  }
  function Oy(e) {
    for (var t = e; ; ) {
      var n = t.tag;
      if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue, n !== null && (n = n.stores, n !== null)))
        for (var l = 0; l < n.length; l++) {
          var o = n[l], r = o.getSnapshot;
          o = o.value;
          try {
            if (!_a(r(), o)) return !1;
          } catch {
            return !1;
          }
        }
      if (n = t.child, t.subtreeFlags & 16384 && n !== null)
        n.return = t, t = n;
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
  function ci(e, t, n, l) {
    t = Ha(e, t), t &= ~Ks, t &= ~Ki, e.suspendedLanes |= t, e.pingedLanes &= ~t, l && (e.warmLanes |= t), l = e.expirationTimes;
    for (var o = t; 0 < o; ) {
      var r = 31 - Ie(o), h = 1 << r;
      l[r] = -1, o &= ~h;
    }
    n !== 0 && xt(e, n, t);
  }
  function Ps() {
    return (Gt & 6) === 0 ? (Ar(0), !1) : !0;
  }
  function _f() {
    if (Mt !== null) {
      if (Zt === 0)
        var e = Mt.return;
      else
        e = Mt, Bl = Li = null, Hc(e), go = null, ur = 0, e = Mt;
      for (; e !== null; )
        _m(e.alternate, e), e = e.return;
      Mt = null;
    }
  }
  function zo(e, t) {
    var n = e.timeoutHandle;
    return n !== -1 && (e.timeoutHandle = -1, e2(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), xl = 0, _f(), an = e, Mt = n = Dl(e.current, null), Ct = t, Zt = 0, ka = null, ri = !1, Eo = Bn(e, t), Rf = !1, Mo = Ba = Ks = Ki = si = Dn = 0, Aa = Mr = null, Cf = !1, Gl = Ha(e, t), rs(), n;
  }
  function ug(e, t) {
    ft = null, he.H = Ns, t === mo || t === bs ? (t = p0(), Zt = 3) : t === Tc ? (t = p0(), Zt = 4) : Zt = t === Pc ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, ka = t, Mt === null && (Dn = 1, Ds(
      e,
      Xa(t, e.current)
    ));
  }
  function cg() {
    var e = oa.current;
    return e === null ? !0 : (Ct & 4194048) === Ct ? fa === null : (Ct & 62914560) === Ct || (Ct & 536870912) !== 0 ? e === fa : !1;
  }
  function fg() {
    var e = he.H;
    return he.H = Ns, e === null ? Ns : e;
  }
  function dg() {
    var e = he.A;
    return he.A = Cy, e;
  }
  function eu() {
    Dn = 4, ri || (Ct & 4194048) !== Ct && oa.current !== null || (Eo = !0), (si & 134217727) === 0 && (Ki & 134217727) === 0 || an === null || ci(
      an,
      Ct,
      Ba,
      !1
    );
  }
  function Nf(e, t, n) {
    var l = Gt;
    Gt |= 2;
    var o = fg(), r = dg();
    (an !== e || Ct !== t) && ($s = null, zo(e, t)), t = !1;
    var h = Dn;
    e: do
      try {
        if (Zt !== 0 && Mt !== null) {
          var y = Mt, A = ka;
          switch (Zt) {
            case 8:
              _f(), h = 6;
              break e;
            case 3:
            case 2:
            case 9:
            case 6:
              oa.current === null && (t = !0);
              var q = Zt;
              if (Zt = 0, ka = null, Oo(e, y, A, q), n && Eo) {
                h = 0;
                break e;
              }
              break;
            default:
              q = Zt, Zt = 0, ka = null, Oo(e, y, A, q);
          }
        }
        _y(), h = Dn;
        break;
      } catch ($) {
        ug(e, $);
      }
    while (!0);
    return t && e.shellSuspendCounter++, Bl = Li = null, Gt = l, he.H = o, he.A = r, Mt === null && (an = null, Ct = 0, rs()), h;
  }
  function _y() {
    for (; Mt !== null; ) hg(Mt);
  }
  function Ny(e, t) {
    var n = Gt;
    Gt |= 2;
    var l = fg(), o = dg();
    an !== e || Ct !== t ? ($s = null, Js = qe() + 500, zo(e, t)) : Eo = Bn(
      e,
      t
    );
    e: do
      try {
        if (Zt !== 0 && Mt !== null) {
          t = Mt;
          var r = ka;
          t: switch (Zt) {
            case 1:
              Zt = 0, ka = null, Oo(e, t, r, 1);
              break;
            case 2:
            case 9:
              if (m0(r)) {
                Zt = 0, ka = null, mg(t);
                break;
              }
              t = function() {
                Zt !== 2 && Zt !== 9 || an !== e || (Zt = 7), wl(e);
              }, r.then(t, t);
              break e;
            case 3:
              Zt = 7;
              break e;
            case 4:
              Zt = 5;
              break e;
            case 7:
              m0(r) ? (Zt = 0, ka = null, mg(t)) : (Zt = 0, ka = null, Oo(e, t, r, 7));
              break;
            case 5:
              var h = null;
              switch (Mt.tag) {
                case 26:
                  h = Mt.memoizedState;
                case 5:
                case 27:
                  var y = Mt;
                  if (h ? ip(h) : y.stateNode.complete) {
                    Zt = 0, ka = null;
                    var A = y.sibling;
                    if (A !== null) Mt = A;
                    else {
                      var q = y.return;
                      q !== null ? (Mt = q, tu(q)) : Mt = null;
                    }
                    break t;
                  }
              }
              Zt = 0, ka = null, Oo(e, t, r, 5);
              break;
            case 6:
              Zt = 0, ka = null, Oo(e, t, r, 6);
              break;
            case 8:
              _f(), Dn = 6;
              break e;
            default:
              throw Error(u(462));
          }
        }
        Dy();
        break;
      } catch ($) {
        ug(e, $);
      }
    while (!0);
    return Bl = Li = null, he.H = l, he.A = o, Gt = n, Mt !== null ? 0 : (an = null, Ct = 0, rs(), Dn);
  }
  function Dy() {
    for (; Mt !== null && !Hn(); )
      hg(Mt);
  }
  function hg(e) {
    var t = zm(e.alternate, e, Gl);
    e.memoizedProps = e.pendingProps, t === null ? tu(e) : Mt = t;
  }
  function mg(e) {
    var t = e, n = t.alternate;
    switch (t.tag) {
      case 15:
      case 0:
        t = Sm(
          n,
          t,
          t.pendingProps,
          t.type,
          void 0,
          Ct
        );
        break;
      case 11:
        t = Sm(
          n,
          t,
          t.pendingProps,
          t.type.render,
          t.ref,
          Ct
        );
        break;
      case 5:
        Hc(t);
        var l = t;
        l === ea && (bt ? (hs(l), l.tag === 5 && l.stateNode != null && (on = l.stateNode)) : (hs(l), bt = !0));
      default:
        _m(n, t), t = Mt = a0(t, Gl), t = zm(n, t, Gl);
    }
    e.memoizedProps = e.pendingProps, t === null ? tu(e) : Mt = t;
  }
  function Oo(e, t, n, l) {
    Bl = Li = null, Hc(t), go = null, ur = 0;
    var o = t.return;
    try {
      if (xy(
        e,
        o,
        t,
        n,
        Ct
      )) {
        Dn = 1, Ds(
          e,
          Xa(n, e.current)
        ), Mt = null;
        return;
      }
    } catch (r) {
      if (o !== null) throw Mt = o, r;
      Dn = 1, Ds(
        e,
        Xa(n, e.current)
      ), Mt = null;
      return;
    }
    t.flags & 32768 ? (bt || l === 1 ? e = !0 : Eo || (Ct & 536870912) !== 0 ? e = !1 : (ri = e = !0, (l === 2 || l === 9 || l === 3 || l === 6) && (l = oa.current, l !== null && l.tag === 13 && (l.flags |= 16384))), gg(t, e)) : tu(t);
  }
  function tu(e) {
    var t = e;
    do {
      if ((t.flags & 32768) !== 0) {
        gg(
          t,
          ri
        );
        return;
      }
      e = t.return;
      var n = My(
        t.alternate,
        t,
        Gl
      );
      if (n !== null) {
        Mt = n;
        return;
      }
      if (t = t.sibling, t !== null) {
        Mt = t;
        return;
      }
      Mt = t = e;
    } while (t !== null);
    Dn === 0 && (Dn = 5);
  }
  function gg(e, t) {
    do {
      var n = Ty(e.alternate, e);
      if (n !== null) {
        n.flags &= 32767, Mt = n;
        return;
      }
      if (n = e.return, n !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling, e !== null)) {
        Mt = e;
        return;
      }
      Mt = e = n;
    } while (e !== null);
    Dn = 6, Mt = null;
  }
  function pg(e, t, n, l, o, r, h, y, A, q, $, ue) {
    e.cancelPendingCommit = null;
    do
      nu();
    while (En !== 0);
    if ((Gt & 6) !== 0) throw Error(u(327));
    if (t !== null) {
      if (t === e.current) throw Error(u(177));
      e === an && (Mt = an = null, Ct = 0), Wi = t, il = e, xl = n, Of = o, ig = l, ky(
        e,
        t,
        n,
        h,
        y,
        A,
        ue
      );
    }
  }
  function ky(e, t, n, l, o, r, h) {
    var y = t.lanes | t.childLanes;
    if (zf = y, y |= dc, Al(
      e,
      n,
      y,
      l,
      o,
      r
    ), Ao = null, (n & 335544064) === n ? (Ro = sy(e), l = 10262) : (Ro = null, l = 10256), (t.subtreeFlags & l) !== 0 || (t.flags & l) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, qy(yt, function() {
      return Lf(), null;
    })) : (e.callbackNode = null, e.callbackPriority = 0), Gs = !1, l = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || l) {
      l = he.T, he.T = null, o = Re.p, Re.p = 2, r = Gt, Gt |= 4;
      try {
        Ay(e, t, n);
      } finally {
        Gt = r, Re.p = o, he.T = l;
      }
    }
    En = 1, Gs ? To = o2(
      h,
      e.containerInfo,
      Ro,
      Df,
      kf,
      Ly,
      Bf,
      Lf,
      By
    ) : (Df(), kf(), Bf());
  }
  function By(e) {
    if (En !== 0) {
      var t = il.onRecoverableError;
      t(e, { componentStack: null });
    }
  }
  function Ly() {
    En === 3 && (En = 0, Im(Wi, il), En = 4);
  }
  function Df() {
    if (En === 1) {
      En = 0;
      var e = il, t = Wi, n = xl, l = (t.flags & 13878) !== 0;
      if ((t.subtreeFlags & 13878) !== 0 || l) {
        l = he.T, he.T = null;
        var o = Re.p;
        Re.p = 2;
        var r = Gt;
        Gt |= 4;
        try {
          wr = Fs = !1, Jm(t, e, n), n = Kf;
          var h = Zh(e.containerInfo), y = n.focusedElem, A = n.selectionRange;
          if (h !== y && y && y.ownerDocument && Qh(
            y.ownerDocument.documentElement,
            y
          )) {
            if (A !== null && rc(y)) {
              var q = A.start, $ = A.end;
              if ($ === void 0 && ($ = q), "selectionStart" in y)
                y.selectionStart = q, y.selectionEnd = Math.min(
                  $,
                  y.value.length
                );
              else {
                var ue = y.ownerDocument || document, H = ue && ue.defaultView || window;
                if (H.getSelection) {
                  var Q = H.getSelection(), ze = y.textContent.length, Ge = Math.min(A.start, ze), dt = A.end === void 0 ? Ge : Math.min(A.end, ze);
                  !Q.extend && Ge > dt && (h = dt, dt = Ge, Ge = h);
                  var j = Vh(
                    y,
                    Ge
                  ), k = Vh(
                    y,
                    dt
                  );
                  if (j && k && (Q.rangeCount !== 1 || Q.anchorNode !== j.node || Q.anchorOffset !== j.offset || Q.focusNode !== k.node || Q.focusOffset !== k.offset)) {
                    var X = ue.createRange();
                    X.setStart(j.node, j.offset), Q.removeAllRanges(), Ge > dt ? (Q.addRange(X), Q.extend(k.node, k.offset)) : (X.setEnd(k.node, k.offset), Q.addRange(X));
                  }
                }
              }
            }
            for (ue = [], Q = y; Q = Q.parentNode; )
              Q.nodeType === 1 && ue.push({
                element: Q,
                left: Q.scrollLeft,
                top: Q.scrollTop
              });
            for (typeof y.focus == "function" && y.focus(), y = 0; y < ue.length; y++) {
              var se = ue[y];
              se.element.scrollLeft = se.left, se.element.scrollTop = se.top;
            }
          }
          Ho = !!Zf, Kf = Zf = null;
        } finally {
          Gt = r, Re.p = o, he.T = l;
        }
      }
      e.current = t, En = 2;
    }
  }
  function kf() {
    if (En === 2) {
      En = 0;
      var e = il, t = Wi, n = (t.flags & 8772) !== 0;
      if ((t.subtreeFlags & 8772) !== 0 || n) {
        n = he.T, he.T = null;
        var l = Re.p;
        Re.p = 2;
        var o = Gt;
        Gt |= 4;
        try {
          Fm(e, t.alternate, t);
        } finally {
          Gt = o, Re.p = l, he.T = n;
        }
      }
      En = 3;
    }
  }
  function Bf() {
    if (En === 4 || En === 3) {
      En = 0;
      var e = To;
      To = null, ce();
      var t = il, n = Wi, l = xl, o = ig, r = (l & 335544064) === l ? 10262 : 10256;
      if ((n.subtreeFlags & r) !== 0 || (n.flags & r) !== 0 ? En = 5 : (En = 0, Wi = il = null, vg(t, t.pendingLanes)), r = t.pendingLanes, r === 0 && (ui = null), Zl(l), n = n.stateNode, dn && typeof dn.onCommitFiberRoot == "function")
        try {
          dn.onCommitFiberRoot(
            fn,
            n,
            void 0,
            (n.current.flags & 128) === 128
          );
        } catch {
        }
      if (o !== null) {
        n = he.T, r = Re.p, Re.p = 2, he.T = null;
        try {
          for (var h = t.onRecoverableError, y = 0; y < o.length; y++) {
            var A = o[y];
            h(A.value, {
              componentStack: A.stack
            });
          }
        } finally {
          he.T = n, Re.p = r;
        }
      }
      if (o = Ao, h = Ro, Ro = null, o !== null && (Ao = null, h === null && (h = []), e !== null))
        for (A = 0; A < o.length; A++)
          n = (0, o[A])(
            h
          ), n !== void 0 && e.finished.finally(n);
      (xl & 3) !== 0 && nu(), wl(t), r = t.pendingLanes, (l & 261930) !== 0 && (r & 42) !== 0 ? t === Is ? Tr++ : (Tr = 0, Is = t) : (Tr = 0, Is = null), Ar(0);
    }
  }
  function vg(e, t) {
    (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, or(t)));
  }
  function nu() {
    return To !== null && (To.skipTransition(), To = null), Df(), kf(), Bf(), Lf();
  }
  function Lf() {
    if (En !== 5) return !1;
    var e = il, t = zf;
    zf = 0;
    var n = Zl(xl), l = he.T, o = Re.p;
    try {
      Re.p = 32 > n ? 32 : n, he.T = null, n = Of, Of = null;
      var r = il, h = xl;
      if (En = 0, Wi = il = null, xl = 0, (Gt & 6) !== 0) throw Error(u(331));
      var y = Gt;
      if (Gt |= 4, ng(r.current), Pm(
        r,
        r.current,
        h,
        n
      ), Gt = y, Ar(0, !1), dn && typeof dn.onPostCommitFiberRoot == "function")
        try {
          dn.onPostCommitFiberRoot(fn, r);
        } catch {
        }
      return !0;
    } finally {
      Re.p = o, he.T = l, vg(e, t);
    }
  }
  function bg(e, t, n) {
    t = Xa(n, t), t = Ic(e.stateNode, t, 2), e = ti(e, t, 2), e !== null && (Tn(e, 2), wl(e));
  }
  function Kt(e, t, n) {
    if (e.tag === 3)
      bg(e, e, n);
    else
      for (; t !== null; ) {
        if (t.tag === 3) {
          bg(
            t,
            e,
            n
          );
          break;
        } else if (t.tag === 1) {
          var l = t.stateNode;
          if (typeof t.type.getDerivedStateFromError == "function" || typeof l.componentDidCatch == "function" && (ui === null || !ui.has(l))) {
            e = Xa(n, e), n = mm(2), l = ti(t, n, 2), l !== null && (gm(
              n,
              l,
              t,
              e
            ), Tn(l, 2), wl(l));
            break;
          }
        }
        t = t.return;
      }
  }
  function Uf(e, t, n) {
    var l = e.pingCache;
    if (l === null) {
      l = e.pingCache = new zy();
      var o = /* @__PURE__ */ new Set();
      l.set(t, o);
    } else
      o = l.get(t), o === void 0 && (o = /* @__PURE__ */ new Set(), l.set(t, o));
    o.has(n) || (Rf = !0, o.add(n), e = Uy.bind(null, e, t, n), t.then(e, e));
  }
  function Uy(e, t, n) {
    var l = e.pingCache;
    l !== null && l.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, an === e && (Ct & n) === n && ((Dn === 4 || Dn === 3 && (Ct & 62914560) === Ct && 300 > qe() - Ws) && (Gt & 2) === 0 ? zo(e, 0) : Ks |= n, Mo === Ct && (Mo = 0)), wl(e);
  }
  function yg(e, t) {
    t === 0 && (t = sl()), e = Di(e, t), e !== null && (Tn(e, t), wl(e));
  }
  function Hy(e) {
    var t = e.memoizedState, n = 0;
    t !== null && (n = t.retryLane), yg(e, n);
  }
  function jy(e, t) {
    var n = 0;
    switch (e.tag) {
      case 31:
      case 13:
        var l = e.stateNode, o = e.memoizedState;
        o !== null && (n = o.retryLane);
        break;
      case 19:
        l = e.stateNode;
        break;
      case 22:
        l = e.stateNode._retryCache;
        break;
      default:
        throw Error(u(314));
    }
    l !== null && l.delete(t), yg(e, n);
  }
  function qy(e, t) {
    return Mn(e, t);
  }
  var _o = null, No = null, Hf = !1, au = !1, jf = !1, fi = 0;
  function wl(e) {
    e !== No && e.next === null && (No === null ? _o = No = e : No = No.next = e), au = !0, Hf || (Hf = !0, Xy());
  }
  function Ar(e, t) {
    if (!jf && au) {
      jf = !0;
      do
        for (var n = !1, l = _o; l !== null; ) {
          if (e !== 0) {
            var o = l.pendingLanes;
            if (o === 0) var r = 0;
            else {
              var h = l.suspendedLanes, y = l.pingedLanes;
              r = (1 << 31 - Ie(42 | e) + 1) - 1, r &= o & ~(h & ~y), r = r & 201326741 ? r & 201326741 | 1 : r ? r | 2 : 0;
            }
            r !== 0 && (n = !0, Eg(l, r));
          } else
            r = Ct, r = ma(
              l,
              l === an ? r : 0,
              l.cancelPendingCommit !== null || l.timeoutHandle !== -1
            ), (r & 3) === 0 || Bn(l, r) || (n = !0, Eg(l, r));
          l = l.next;
        }
      while (n);
      jf = !1;
    }
  }
  function Gy() {
    xg();
  }
  function xg() {
    au = Hf = !1;
    var e = 0;
    fi !== 0 && Py() && (e = fi);
    for (var t = qe(), n = null, l = _o; l !== null; ) {
      var o = l.next, r = wg(l, t);
      r === 0 ? (l.next = null, n === null ? _o = o : n.next = o, o === null && (No = n)) : (n = l, (e !== 0 || (r & 3) !== 0) && (au = !0)), l = o;
    }
    En !== 0 && En !== 5 || Ar(e), fi !== 0 && (fi = 0);
  }
  function wg(e, t) {
    for (var n = e.suspendedLanes, l = e.pingedLanes, o = e.expirationTimes, r = e.pendingLanes & -62914561; 0 < r; ) {
      var h = 31 - Ie(r), y = 1 << h, A = o[h];
      A === -1 ? ((y & n) === 0 || (y & l) !== 0) && (o[h] = ga(y, t)) : A <= t && (e.expiredLanes |= y), r &= ~y;
    }
    if (t = an, n = Ct, n = ma(
      e,
      e === t ? n : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), l = e.callbackNode, n === 0 || e === t && (Zt === 2 || Zt === 9) || e.cancelPendingCommit !== null)
      return l !== null && l !== null && yn(l), e.callbackNode = null, e.callbackPriority = 0;
    if ((n & 3) === 0 || Bn(e, n)) {
      if (t = n & -n, t === e.callbackPriority) return t;
      switch (l !== null && yn(l), Zl(n)) {
        case 2:
        case 8:
          n = jt;
          break;
        case 32:
          n = yt;
          break;
        case 268435456:
          n = We;
          break;
        default:
          n = yt;
      }
      return l = Sg.bind(null, e), n = Mn(n, l), e.callbackPriority = t, e.callbackNode = n, t;
    }
    return l !== null && l !== null && yn(l), e.callbackPriority = 2, e.callbackNode = null, 2;
  }
  function Sg(e, t) {
    if (En !== 0 && En !== 5)
      return e.callbackNode = null, e.callbackPriority = 0, null;
    var n = e.callbackNode;
    if (nu() && e.callbackNode !== n)
      return null;
    var l = Ct;
    return l = ma(
      e,
      e === an ? l : 0,
      e.cancelPendingCommit !== null || e.timeoutHandle !== -1
    ), l === 0 ? null : (rg(e, l, t), wg(e, qe()), e.callbackNode != null && e.callbackNode === n ? Sg.bind(null, e) : null);
  }
  function Eg(e, t) {
    if (nu()) return null;
    rg(e, t, !0);
  }
  function Xy() {
    t2(function() {
      (Gt & 6) !== 0 ? Mn(
        ht,
        Gy
      ) : xg();
    });
  }
  function qf() {
    if (fi === 0) {
      var e = ji;
      e === 0 && (e = gn, gn <<= 1, (gn & 261888) === 0 && (gn = 256)), fi = e;
    }
    return fi;
  }
  function Mg(e) {
    return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : cl(e);
  }
  function Yy(e, t, n, l, o) {
    if (t === "submit" && n && n.stateNode === o) {
      var r = Mg(
        (o[S] || null).action
      ), h = l.submitter;
      h && (t = (t = h[S] || null) ? Mg(t.formAction) : h.getAttribute("formAction"), t !== null && (r = t, h = null));
      var y = new Sa(
        "action",
        "action",
        null,
        l,
        o
      );
      e.push({
        event: y,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (l.defaultPrevented) {
                if (fi !== 0) {
                  var A = new FormData(o, h);
                  Zc(
                    n,
                    {
                      pending: !0,
                      data: A,
                      method: o.method,
                      action: r
                    },
                    null,
                    A
                  );
                }
              } else
                typeof r == "function" && (y.preventDefault(), A = new FormData(o, h), Zc(
                  n,
                  {
                    pending: !0,
                    data: A,
                    method: o.method,
                    action: r
                  },
                  r,
                  A
                ));
            },
            currentTarget: o
          }
        ]
      });
    }
  }
  for (var Gf = 0; Gf < fc.length; Gf++) {
    var Xf = fc[Gf], Fy = Xf.toLowerCase(), Vy = Xf[0].toUpperCase() + Xf.slice(1);
    tl(
      Fy,
      "on" + Vy
    );
  }
  tl(Jh, "onAnimationEnd"), tl($h, "onAnimationIteration"), tl(Ih, "onAnimationStart"), tl("dblclick", "onDoubleClick"), tl("focusin", "onFocus"), tl("focusout", "onBlur"), tl(ey, "onTransitionRun"), tl(ty, "onTransitionStart"), tl(ny, "onTransitionCancel"), tl(Ph, "onTransitionEnd"), An("onMouseEnter", ["mouseout", "mouseover"]), An("onMouseLeave", ["mouseout", "mouseover"]), An("onPointerEnter", ["pointerout", "pointerover"]), An("onPointerLeave", ["pointerout", "pointerover"]), Xt(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  ), Xt(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  ), Xt("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]), Xt(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  ), Xt(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  ), Xt(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var Rr = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), Qy = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(Rr)
  );
  function Tg(e, t) {
    t = (t & 4) !== 0;
    for (var n = 0; n < e.length; n++) {
      var l = e[n], o = l.event;
      l = l.listeners;
      e: {
        var r = void 0;
        if (t)
          for (var h = l.length - 1; 0 <= h; h--) {
            var y = l[h], A = y.instance, q = y.currentTarget;
            if (y = y.listener, A !== r && o.isPropagationStopped())
              break e;
            r = y, o.currentTarget = q;
            try {
              r(o);
            } catch ($) {
              os($);
            }
            o.currentTarget = null, r = A;
          }
        else
          for (h = 0; h < l.length; h++) {
            if (y = l[h], A = y.instance, q = y.currentTarget, y = y.listener, A !== r && o.isPropagationStopped())
              break e;
            r = y, o.currentTarget = q;
            try {
              r(o);
            } catch ($) {
              os($);
            }
            o.currentTarget = null, r = A;
          }
      }
    }
  }
  function Tt(e, t) {
    var n = t[K];
    n === void 0 && (n = t[K] = /* @__PURE__ */ new Set());
    var l = e + "__bubble";
    n.has(l) || (Ag(t, e, 2, !1), n.add(l));
  }
  function Yf(e, t, n) {
    var l = 0;
    t && (l |= 4), Ag(
      n,
      e,
      l,
      t
    );
  }
  var lu = "_reactListening" + Math.random().toString(36).slice(2);
  function Ff(e) {
    if (!e[lu]) {
      e[lu] = !0, xe.forEach(function(n) {
        n !== "selectionchange" && (Qy.has(n) || Yf(n, !1, e), Yf(n, !0, e));
      });
      var t = e.nodeType === 9 ? e : e.ownerDocument;
      t === null || t[lu] || (t[lu] = !0, Yf("selectionchange", !1, t));
    }
  }
  function Ag(e, t, n, l) {
    switch (gp(t)) {
      case 2:
        var o = H2;
        break;
      case 8:
        o = j2;
        break;
      default:
        o = cd;
    }
    n = o.bind(
      null,
      t,
      n,
      e
    ), o = void 0, !wa || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (o = !0), l ? o !== void 0 ? e.addEventListener(t, n, {
      capture: !0,
      passive: o
    }) : e.addEventListener(t, n, !0) : o !== void 0 ? e.addEventListener(t, n, {
      passive: o
    }) : e.addEventListener(t, n, !1);
  }
  function Vf(e, t, n, l, o) {
    var r = l;
    if ((t & 1) === 0 && (t & 2) === 0 && l !== null)
      e: for (; ; ) {
        if (l === null) return;
        var h = l.tag;
        if (h === 3 || h === 4) {
          var y = l.stateNode.containerInfo;
          if (y === o) break;
          if (h === 4)
            for (h = l.return; h !== null; ) {
              var A = h.tag;
              if ((A === 3 || A === 4) && h.stateNode.containerInfo === o)
                return;
              h = h.return;
            }
          for (; y !== null; ) {
            if (h = we(y), h === null) return;
            if (A = h.tag, A === 5 || A === 6 || A === 26 || A === 27) {
              l = r = h;
              continue e;
            }
            y = y.parentNode;
          }
        }
        l = l.return;
      }
    Ci(function() {
      var q = r, $ = Ol(n), ue = [];
      e: {
        var H = e0.get(e);
        if (H !== void 0) {
          var Q = Sa, ze = e;
          switch (e) {
            case "keypress":
              if (Oi(n) === 0) break e;
            case "keydown":
            case "keyup":
              Q = Ob;
              break;
            case "focusin":
              ze = "focus", Q = tc;
              break;
            case "focusout":
              ze = "blur", Q = tc;
              break;
            case "beforeblur":
            case "afterblur":
              Q = tc;
              break;
            case "click":
              if (n.button === 2) break e;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              Q = zh;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              Q = bb;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              Q = Bb;
              break;
            case Jh:
            case $h:
            case Ih:
              Q = wb;
              break;
            case Ph:
              Q = Ub;
              break;
            case "scroll":
            case "scrollend":
              Q = ao;
              break;
            case "wheel":
              Q = jb;
              break;
            case "copy":
            case "cut":
            case "paste":
              Q = Eb;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              Q = _h;
              break;
            case "submit":
              Q = Db;
              break;
            case "toggle":
            case "beforetoggle":
              Q = Gb;
          }
          var Ge = (t & 4) !== 0, dt = !Ge && (e === "scroll" || e === "scrollend"), j = Ge ? H !== null ? H + "Capture" : null : H;
          Ge = [];
          for (var k = q, X; k !== null; ) {
            var se = k;
            if (X = se.stateNode, se = se.tag, se !== 5 && se !== 26 && se !== 27 || X === null || j === null || (se = Oa(k, j), se != null && Ge.push(
              Cr(k, se, X)
            )), dt) break;
            k = k.return;
          }
          0 < Ge.length && (H = new Q(
            H,
            ze,
            null,
            n,
            $
          ), ue.push({ event: H, listeners: Ge }));
        }
      }
      if ((t & 7) === 0) {
        e: {
          if (Q = e === "mouseover" || e === "pointerover", H = e === "mouseout" || e === "pointerout", Q && n !== zl && (ze = n.relatedTarget || n.fromElement) && (we(ze) || ze[Z]))
            break e;
          (H || Q) && (ze = $.window === $ ? $ : (Q = $.ownerDocument) ? Q.defaultView || Q.parentWindow : window, H ? (Q = n.relatedTarget || n.toElement, H = q, Q = Q ? we(Q) : null, Q !== null && (dt = f(Q), Ge = Q.tag, Q !== dt || Ge !== 5 && Ge !== 27 && Ge !== 6) && (Q = null)) : (H = null, Q = q), H !== Q && (Ge = zh, se = "onMouseLeave", j = "onMouseEnter", k = "mouse", (e === "pointerout" || e === "pointerover") && (Ge = _h, se = "onPointerLeave", j = "onPointerEnter", k = "pointer"), dt = H == null ? ze : _e(H), X = Q == null ? ze : _e(Q), ze = new Ge(
            se,
            k + "leave",
            H,
            n,
            $
          ), ze.target = dt, ze.relatedTarget = X, se = null, we($) === q && (Ge = new Ge(
            j,
            k + "enter",
            Q,
            n,
            $
          ), Ge.target = X, Ge.relatedTarget = dt, se = Ge), dt = se, Ge = H && Q ? te(
            H,
            Q,
            Zy
          ) : null, H !== null && Rg(
            ue,
            ze,
            H,
            Ge,
            !1
          ), Q !== null && dt !== null && Rg(
            ue,
            dt,
            Q,
            Ge,
            !0
          )));
        }
        e: {
          if (H = q ? _e(q) : window, Q = H.nodeName && H.nodeName.toLowerCase(), Q === "select" || Q === "input" && H.type === "file")
            var Ue = jh;
          else if (Uh(H))
            if (qh)
              Ue = $b;
            else {
              Ue = Wb;
              var zt = Kb;
            }
          else
            Q = H.nodeName, !Q || Q.toLowerCase() !== "input" || H.type !== "checkbox" && H.type !== "radio" ? q && qa(q.elementType) && (Ue = jh) : Ue = Jb;
          if (Ue && (Ue = Ue(e, q))) {
            Hh(
              ue,
              Ue,
              n,
              $
            );
            break e;
          }
          zt && zt(e, H, q);
        }
        switch (zt = q ? _e(q) : window, e) {
          case "focusin":
            (Uh(zt) || zt.contentEditable === "true") && (io = zt, sc = q, ar = null);
            break;
          case "focusout":
            ar = sc = io = null;
            break;
          case "mousedown":
            uc = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            uc = !1, Kh(ue, n, $);
            break;
          case "selectionchange":
            if (Pb) break;
          case "keydown":
          case "keyup":
            Kh(ue, n, $);
        }
        var Ve;
        if (ac)
          e: {
            switch (e) {
              case "compositionstart":
                var et = "onCompositionStart";
                break e;
              case "compositionend":
                et = "onCompositionEnd";
                break e;
              case "compositionupdate":
                et = "onCompositionUpdate";
                break e;
            }
            et = void 0;
          }
        else
          lo ? Bh(e, n) && (et = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (et = "onCompositionStart");
        et && (Nh && n.locale !== "ko" && (lo || et !== "onCompositionStart" ? et === "onCompositionEnd" && lo && (Ve = $o()) : (el = $, no = "value" in el ? el.value : el.textContent, lo = !0)), zt = iu(q, et), 0 < zt.length && (et = new Oh(
          et,
          e,
          null,
          n,
          $
        ), ue.push({ event: et, listeners: zt }), Ve ? et.data = Ve : (Ve = Lh(n), Ve !== null && (et.data = Ve)))), (Ve = Yb ? Fb(e, n) : Vb(e, n)) && (et = iu(q, "onBeforeInput"), 0 < et.length && (zt = new Oh(
          "onBeforeInput",
          "beforeinput",
          null,
          n,
          $
        ), ue.push({
          event: zt,
          listeners: et
        }), zt.data = Ve)), Yy(
          ue,
          e,
          q,
          n,
          $
        );
      }
      Tg(ue, t);
    });
  }
  function Cr(e, t, n) {
    return {
      instance: e,
      listener: t,
      currentTarget: n
    };
  }
  function iu(e, t) {
    for (var n = t + "Capture", l = []; e !== null; ) {
      var o = e, r = o.stateNode;
      if (o = o.tag, o !== 5 && o !== 26 && o !== 27 || r === null || (o = Oa(e, n), o != null && l.unshift(
        Cr(e, o, r)
      ), o = Oa(e, t), o != null && l.push(
        Cr(e, o, r)
      )), e.tag === 3) return l;
      e = e.return;
    }
    return [];
  }
  function Zy(e) {
    if (e === null) return null;
    do
      e = e.return;
    while (e && e.tag !== 5 && e.tag !== 27);
    return e || null;
  }
  function Rg(e, t, n, l, o) {
    for (var r = t._reactName, h = []; n !== null && n !== l; ) {
      var y = n, A = y.alternate, q = y.stateNode;
      if (y = y.tag, A !== null && A === l) break;
      y !== 5 && y !== 26 && y !== 27 || q === null || (A = q, o ? (q = Oa(n, r), q != null && h.unshift(
        Cr(n, q, A)
      )) : o || (q = Oa(n, r), q != null && h.push(
        Cr(n, q, A)
      ))), n = n.return;
    }
    h.length !== 0 && e.push({ event: t, listeners: h });
  }
  var Ky = /\r\n?/g, Wy = /\u0000|\uFFFD/g;
  function Cg(e) {
    return (typeof e == "string" ? e : "" + e).replace(Ky, `
`).replace(Wy, "");
  }
  function zg(e, t) {
    return t = Cg(t), Cg(e) === t;
  }
  function Wt(e, t, n, l, o, r) {
    switch (n) {
      case "children":
        if (typeof l == "string")
          t === "body" || t === "textarea" && l === "" || ja(e, l);
        else if (typeof l == "number" || typeof l == "bigint")
          t !== "body" && ja(e, "" + l);
        else return;
        break;
      case "className":
        Vt(e, "class", l);
        break;
      case "tabIndex":
        Vt(e, "tabindex", l);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        Vt(e, n, l);
        break;
      case "style":
        pa(e, l, r);
        return;
      case "data":
        if (t !== "object") {
          Vt(e, "data", l);
          break;
        }
      case "src":
      case "href":
        if (l === "" && (t !== "a" || n !== "href")) {
          e.removeAttribute(n);
          break;
        }
        if (l == null || typeof l == "function" || typeof l == "symbol" || typeof l == "boolean") {
          e.removeAttribute(n);
          break;
        }
        l = cl(l), e.setAttribute(n, l);
        break;
      case "action":
      case "formAction":
        if (typeof l == "function") {
          e.setAttribute(
            n,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
          );
          break;
        } else
          typeof r == "function" && (n === "formAction" ? (t !== "input" && Wt(e, t, "name", o.name, o, null), Wt(
            e,
            t,
            "formEncType",
            o.formEncType,
            o,
            null
          ), Wt(
            e,
            t,
            "formMethod",
            o.formMethod,
            o,
            null
          ), Wt(
            e,
            t,
            "formTarget",
            o.formTarget,
            o,
            null
          )) : (Wt(e, t, "encType", o.encType, o, null), Wt(e, t, "method", o.method, o, null), Wt(e, t, "target", o.target, o, null)));
        if (l == null || typeof l == "symbol" || typeof l == "boolean") {
          e.removeAttribute(n);
          break;
        }
        l = cl(l), e.setAttribute(n, l);
        break;
      case "onClick":
        l != null && (e.onclick = wn);
        return;
      case "onScroll":
        l != null && Tt("scroll", e);
        return;
      case "onScrollEnd":
        l != null && Tt("scrollend", e);
        return;
      case "dangerouslySetInnerHTML":
        if (l != null) {
          if (typeof l != "object" || !("__html" in l))
            throw Error(u(61));
          if (n = l.__html, n != null) {
            if (o.children != null) throw Error(u(60));
            (r != null ? r.__html : void 0) !== n && (e.innerHTML = n);
          }
        }
        break;
      case "multiple":
        e.multiple = l && typeof l != "function" && typeof l != "symbol";
        break;
      case "muted":
        e.muted = l && typeof l != "function" && typeof l != "symbol";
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
        if (l == null || typeof l == "function" || typeof l == "boolean" || typeof l == "symbol") {
          e.removeAttribute("xlink:href");
          break;
        }
        n = cl(l), e.setAttributeNS(
          "http://www.w3.org/1999/xlink",
          "xlink:href",
          n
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
        l != null && typeof l != "function" && typeof l != "symbol" ? e.setAttribute(n, l) : e.removeAttribute(n);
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
        l && typeof l != "function" && typeof l != "symbol" ? e.setAttribute(n, "") : e.removeAttribute(n);
        break;
      case "capture":
      case "download":
        l === !0 ? e.setAttribute(n, "") : l !== !1 && l != null && typeof l != "function" && typeof l != "symbol" ? e.setAttribute(n, l) : e.removeAttribute(n);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        l != null && typeof l != "function" && typeof l != "symbol" && !isNaN(l) && 1 <= l ? e.setAttribute(n, l) : e.removeAttribute(n);
        break;
      case "rowSpan":
      case "start":
        l == null || typeof l == "function" || typeof l == "symbol" || isNaN(l) ? e.removeAttribute(n) : e.setAttribute(n, l);
        break;
      case "popover":
        Tt("beforetoggle", e), Tt("toggle", e), Yt(e, "popover", l);
        break;
      case "xlinkActuate":
        un(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          l
        );
        break;
      case "xlinkArcrole":
        un(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          l
        );
        break;
      case "xlinkRole":
        un(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          l
        );
        break;
      case "xlinkShow":
        un(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          l
        );
        break;
      case "xlinkTitle":
        un(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          l
        );
        break;
      case "xlinkType":
        un(
          e,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          l
        );
        break;
      case "xmlBase":
        un(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          l
        );
        break;
      case "xmlLang":
        un(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          l
        );
        break;
      case "xmlSpace":
        un(
          e,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          l
        );
        break;
      case "is":
        Yt(e, "is", l);
        break;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N")
          n = va.get(n) || n, Yt(e, n, l);
        else return;
    }
    at = !0;
  }
  function Qf(e, t, n, l, o, r) {
    switch (n) {
      case "style":
        pa(e, l, r);
        return;
      case "dangerouslySetInnerHTML":
        if (l != null) {
          if (typeof l != "object" || !("__html" in l))
            throw Error(u(61));
          if (n = l.__html, n != null) {
            if (o.children != null) throw Error(u(60));
            (r != null ? r.__html : void 0) !== n && (e.innerHTML = n);
          }
        }
        break;
      case "children":
        if (typeof l == "string") ja(e, l);
        else if (typeof l == "number" || typeof l == "bigint")
          ja(e, "" + l);
        else return;
        break;
      case "onScroll":
        l != null && Tt("scroll", e);
        return;
      case "onScrollEnd":
        l != null && Tt("scrollend", e);
        return;
      case "onClick":
        l != null && (e.onclick = wn);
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
        if (!pn.hasOwnProperty(n))
          e: {
            if (n[0] === "o" && n[1] === "n" && (o = n.endsWith("Capture"), r = n.slice(2, o ? n.length - 7 : void 0), t = e[S] || null, t = t != null ? t[n] : null, typeof t == "function" && e.removeEventListener(r, t, o), typeof l == "function")) {
              typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(r, l, o);
              break e;
            }
            at = !0, n in e ? e[n] = l : l === !0 ? e.setAttribute(n, "") : Yt(e, n, l);
          }
        return;
    }
    at = !0;
  }
  function ua(e, t, n) {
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
        Tt("error", e), Tt("load", e);
        var l = !1, o = !1, r;
        for (r in n)
          if (n.hasOwnProperty(r)) {
            var h = n[r];
            if (h != null)
              switch (r) {
                case "src":
                  l = !0;
                  break;
                case "srcSet":
                  o = !0;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(u(137, t));
                default:
                  Wt(e, t, r, h, n, null);
              }
          }
        o && Wt(e, t, "srcSet", n.srcSet, n, null), l && Wt(e, t, "src", n.src, n, null);
        return;
      case "input":
        Tt("invalid", e);
        var y = r = h = o = null, A = null, q = null;
        for (l in n)
          if (n.hasOwnProperty(l)) {
            var $ = n[l];
            if ($ != null)
              switch (l) {
                case "name":
                  o = $;
                  break;
                case "type":
                  h = $;
                  break;
                case "checked":
                  A = $;
                  break;
                case "defaultChecked":
                  q = $;
                  break;
                case "value":
                  r = $;
                  break;
                case "defaultValue":
                  y = $;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if ($ != null)
                    throw Error(u(137, t));
                  break;
                default:
                  Wt(e, t, l, $, n, null);
              }
          }
        Rn(
          e,
          r,
          y,
          A,
          q,
          h,
          o,
          !1
        );
        return;
      case "select":
        Tt("invalid", e), l = h = r = null;
        for (o in n)
          if (n.hasOwnProperty(o) && (y = n[o], y != null))
            switch (o) {
              case "value":
                r = y;
                break;
              case "defaultValue":
                h = y;
                break;
              case "multiple":
                l = y;
              default:
                Wt(e, t, o, y, n, null);
            }
        t = r, n = h, e.multiple = !!l, t != null ? Qt(e, !!l, t, !1) : n != null && Qt(e, !!l, n, !0);
        return;
      case "textarea":
        Tt("invalid", e), r = o = l = null;
        for (h in n)
          if (n.hasOwnProperty(h) && (y = n[h], y != null))
            switch (h) {
              case "value":
                l = y;
                break;
              case "defaultValue":
                o = y;
                break;
              case "children":
                r = y;
                break;
              case "dangerouslySetInnerHTML":
                if (y != null) throw Error(u(91));
                break;
              default:
                Wt(e, t, h, y, n, null);
            }
        cn(e, l, o, r);
        return;
      case "option":
        for (A in n)
          if (n.hasOwnProperty(A) && (l = n[A], l != null))
            switch (A) {
              case "selected":
                e.selected = l && typeof l != "function" && typeof l != "symbol";
                break;
              default:
                Wt(e, t, A, l, n, null);
            }
        return;
      case "dialog":
        Tt("beforetoggle", e), Tt("toggle", e), Tt("cancel", e), Tt("close", e);
        break;
      case "iframe":
      case "object":
        Tt("load", e);
        break;
      case "video":
      case "audio":
        for (l = 0; l < Rr.length; l++)
          Tt(Rr[l], e);
        break;
      case "image":
        Tt("error", e), Tt("load", e);
        break;
      case "details":
        Tt("toggle", e);
        break;
      case "embed":
      case "source":
      case "link":
        Tt("error", e), Tt("load", e);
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
        for (q in n)
          if (n.hasOwnProperty(q) && (l = n[q], l != null))
            switch (q) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(u(137, t));
              default:
                Wt(e, t, q, l, n, null);
            }
        return;
      default:
        if (qa(t)) {
          for ($ in n)
            n.hasOwnProperty($) && (l = n[$], l !== void 0 && Qf(
              e,
              t,
              $,
              l,
              n,
              void 0
            ));
          return;
        }
    }
    for (y in n)
      n.hasOwnProperty(y) && (l = n[y], l != null && Wt(e, t, y, l, n, null));
  }
  var Jy = {};
  function $y(e, t, n, l) {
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
        var o = null, r = null, h = null, y = null, A = null, q = null, $ = null;
        for (Q in n) {
          var ue = n[Q];
          if (n.hasOwnProperty(Q) && ue != null)
            switch (Q) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                A = ue;
              default:
                l.hasOwnProperty(Q) || Wt(e, t, Q, null, l, ue);
            }
        }
        for (var H in l) {
          var Q = l[H];
          if (ue = n[H], l.hasOwnProperty(H) && (Q != null || ue != null))
            switch (H) {
              case "type":
                Q !== ue && (at = !0), r = Q;
                break;
              case "name":
                Q !== ue && (at = !0), o = Q;
                break;
              case "checked":
                Q !== ue && (at = !0), q = Q;
                break;
              case "defaultChecked":
                Q !== ue && (at = !0), $ = Q;
                break;
              case "value":
                Q !== ue && (at = !0), h = Q;
                break;
              case "defaultValue":
                Q !== ue && (at = !0), y = Q;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (Q != null)
                  throw Error(u(137, t));
                break;
              default:
                Q !== ue && Wt(
                  e,
                  t,
                  H,
                  Q,
                  l,
                  ue
                );
            }
        }
        qt(
          e,
          h,
          y,
          A,
          q,
          $,
          r,
          o
        );
        return;
      case "select":
        Q = h = y = H = null;
        for (r in n)
          if (A = n[r], n.hasOwnProperty(r) && A != null)
            switch (r) {
              case "value":
                break;
              case "multiple":
                Q = A;
              default:
                l.hasOwnProperty(r) || Wt(
                  e,
                  t,
                  r,
                  null,
                  l,
                  A
                );
            }
        for (o in l)
          if (r = l[o], A = n[o], l.hasOwnProperty(o) && (r != null || A != null))
            switch (o) {
              case "value":
                r !== A && (at = !0), H = r;
                break;
              case "defaultValue":
                r !== A && (at = !0), y = r;
                break;
              case "multiple":
                r !== A && (at = !0), h = r;
              default:
                r !== A && Wt(
                  e,
                  t,
                  o,
                  r,
                  l,
                  A
                );
            }
        t = y, n = h, l = Q, H != null ? Qt(e, !!n, H, !1) : !!l != !!n && (t != null ? Qt(e, !!n, t, !0) : Qt(e, !!n, n ? [] : "", !1));
        return;
      case "textarea":
        Q = H = null;
        for (y in n)
          if (o = n[y], n.hasOwnProperty(y) && o != null && !l.hasOwnProperty(y))
            switch (y) {
              case "value":
                break;
              case "children":
                break;
              default:
                Wt(e, t, y, null, l, o);
            }
        for (h in l)
          if (o = l[h], r = n[h], l.hasOwnProperty(h) && (o != null || r != null))
            switch (h) {
              case "value":
                o !== r && (at = !0), H = o;
                break;
              case "defaultValue":
                o !== r && (at = !0), Q = o;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (o != null) throw Error(u(91));
                break;
              default:
                o !== r && Wt(e, t, h, o, l, r);
            }
        Cn(e, H, Q);
        return;
      case "option":
        for (var ze in n)
          if (H = n[ze], n.hasOwnProperty(ze) && H != null && !l.hasOwnProperty(ze))
            switch (ze) {
              case "selected":
                e.selected = !1;
                break;
              default:
                Wt(
                  e,
                  t,
                  ze,
                  null,
                  l,
                  H
                );
            }
        for (A in l)
          if (H = l[A], Q = n[A], l.hasOwnProperty(A) && H !== Q && (H != null || Q != null))
            switch (A) {
              case "selected":
                H !== Q && (at = !0), e.selected = H && typeof H != "function" && typeof H != "symbol";
                break;
              default:
                Wt(
                  e,
                  t,
                  A,
                  H,
                  l,
                  Q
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
        for (var Ge in n)
          H = n[Ge], n.hasOwnProperty(Ge) && H != null && !l.hasOwnProperty(Ge) && Wt(e, t, Ge, null, l, H);
        for (q in l)
          if (H = l[q], Q = n[q], l.hasOwnProperty(q) && H !== Q && (H != null || Q != null))
            switch (q) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (H != null)
                  throw Error(u(137, t));
                break;
              default:
                Wt(
                  e,
                  t,
                  q,
                  H,
                  l,
                  Q
                );
            }
        return;
      default:
        if (qa(t)) {
          for (var dt in n)
            H = n[dt], n.hasOwnProperty(dt) && H !== void 0 && !l.hasOwnProperty(dt) && Qf(
              e,
              t,
              dt,
              void 0,
              l,
              H
            );
          for ($ in l)
            H = l[$], Q = n[$], !l.hasOwnProperty($) || H === Q || H === void 0 && Q === void 0 || Qf(
              e,
              t,
              $,
              H,
              l,
              Q
            );
          return;
        }
    }
    for (var j in n)
      H = n[j], n.hasOwnProperty(j) && H != null && !l.hasOwnProperty(j) && Wt(e, t, j, null, l, H);
    for (ue in l)
      H = l[ue], Q = n[ue], !l.hasOwnProperty(ue) || H === Q || H == null && Q == null || Wt(e, t, ue, H, l, Q);
  }
  function Og(e) {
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
  function Iy() {
    if (typeof performance.getEntriesByType == "function") {
      for (var e = 0, t = 0, n = performance.getEntriesByType("resource"), l = 0; l < n.length; l++) {
        var o = n[l], r = o.transferSize, h = o.initiatorType, y = o.duration;
        if (r && y && Og(h)) {
          for (h = 0, y = o.responseEnd, l += 1; l < n.length; l++) {
            var A = n[l], q = A.startTime;
            if (q > y) break;
            var $ = A.transferSize, ue = A.initiatorType;
            $ && Og(ue) && (A = A.responseEnd, h += $ * (A < y ? 1 : (y - q) / (A - q)));
          }
          if (--l, t += 8 * (r + h) / (o.duration / 1e3), e++, 10 < e) break;
        }
      }
      if (0 < e) return t / e / 1e6;
    }
    return navigator.connection && (e = navigator.connection.downlink, typeof e == "number") ? e : 5;
  }
  var Zf = null, Kf = null;
  function zr(e) {
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  function _g(e) {
    switch (e) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function Ng(e, t) {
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
  function Dg(e, t, n, l) {
    return n = zr(
      n
    ).createElement(e), n[x] = l, n[S] = t, ua(n, e, t), $e(n), n;
  }
  function Wf(e, t) {
    return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var Jf = null;
  function Py() {
    var e = window.event;
    return e && e.type === "popstate" ? e === Jf ? !1 : (Jf = e, !0) : (Jf = null, !1);
  }
  var $f = typeof setTimeout == "function" ? setTimeout : void 0, e2 = typeof clearTimeout == "function" ? clearTimeout : void 0, kg = typeof Promise == "function" ? Promise : void 0, Bg = typeof requestAnimationFrame == "function" ? requestAnimationFrame : $f, t2 = typeof queueMicrotask == "function" ? queueMicrotask : typeof kg < "u" ? function(e) {
    return kg.resolve(null).then(e).catch(n2);
  } : $f;
  function n2(e) {
    setTimeout(function() {
      throw e;
    });
  }
  function di(e) {
    return e === "head";
  }
  function Lg(e, t) {
    var n = t, l = 0;
    do {
      var o = n.nextSibling;
      if (e.removeChild(n), o && o.nodeType === 8)
        if (n = o.data, n === "/$" || n === "/&") {
          if (l === 0) {
            e.removeChild(o), jo(t);
            return;
          }
          l--;
        } else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&")
          l++;
        else if (n === "html")
          id(
            e.ownerDocument.documentElement
          );
        else if (n === "head") {
          n = e.ownerDocument.head, id(n);
          for (var r = n.firstChild; r; ) {
            var h = r.nextSibling, y = r.nodeName;
            r[de] || y === "SCRIPT" || y === "STYLE" || y === "LINK" && r.rel.toLowerCase() === "stylesheet" || n.removeChild(r), r = h;
          }
        } else
          n === "body" && id(e.ownerDocument.body);
      n = o;
    } while (n);
    jo(t);
  }
  function Ug(e, t) {
    var n = e;
    e = 0;
    do {
      var l = n.nextSibling;
      if (n.nodeType === 1 ? t ? (n._stashedDisplay = n.style.display, n.style.display = "none") : (n.style.display = n._stashedDisplay || "", n.getAttribute("style") === "" && n.removeAttribute("style")) : n.nodeType === 3 && (t ? (n._stashedText = n.nodeValue, n.nodeValue = "") : n.nodeValue = n._stashedText || ""), l && l.nodeType === 8)
        if (n = l.data, n === "/$") {
          if (e === 0) break;
          e--;
        } else
          n !== "$" && n !== "$?" && n !== "$~" && n !== "$!" || e++;
      n = l;
    } while (n);
  }
  function Hg(e, t, n) {
    if (t = CSS.escape(t) !== t ? "r-" + btoa(t).replace(/=/g, "") : t, e.style.viewTransitionName = t, n != null && (e.style.viewTransitionClass = n), n = getComputedStyle(e), n.display === "inline") {
      if (t = e.getClientRects(), t.length === 1) var l = 1;
      else
        for (var o = l = 0; o < t.length; o++) {
          var r = t[o];
          0 < r.width && 0 < r.height && l++;
        }
      l === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + n.paddingTop, e.marginBottom = "-" + n.paddingBottom);
    }
  }
  function jg(e, t) {
    e = e.style, t = t.style;
    var n = t != null ? t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null : null;
    e.viewTransitionName = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), n = t != null ? t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null : null, e.viewTransitionClass = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (n = t.display, e.display = n == null || typeof n == "boolean" ? "" : n, n = t.margin, n != null ? e.margin = n : (n = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = n == null || typeof n == "boolean" ? "" : n, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t)));
  }
  function a2(e, t, n) {
    return n = n.ownerDocument.defaultView, {
      rect: e,
      abs: t.position === "absolute" || t.position === "fixed",
      clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
      view: 0 <= e.bottom && 0 <= e.right && e.top <= n.innerHeight && e.left <= n.innerWidth
    };
  }
  function If(e) {
    var t = e.getBoundingClientRect(), n = getComputedStyle(e);
    return a2(t, n, e);
  }
  function l2(e) {
    return e.documentElement.clientHeight;
  }
  function i2(e) {
    this.addEventListener("load", e), this.addEventListener("error", e);
  }
  function o2(e, t, n, l, o, r, h, y, A) {
    var q = t.nodeType === 9 ? t : t.ownerDocument;
    try {
      var $ = q.startViewTransition({
        update: function() {
          var H = q.defaultView, Q = H.navigation && H.navigation.transition, ze = q.fonts.status;
          l();
          var Ge = [];
          if (ze === "loaded" && (l2(q), q.fonts.status === "loading" && Ge.push(q.fonts.ready)), ze = Ge.length, e !== null)
            for (var dt = e.suspenseyImages, j = 0, k = 0; k < dt.length; k++) {
              var X = dt[k];
              if (!X.complete) {
                var se = X.getBoundingClientRect();
                if (0 < se.bottom && 0 < se.right && se.top < H.innerHeight && se.left < H.innerWidth) {
                  if (j += op(X), j > su) {
                    Ge.length = ze;
                    break;
                  }
                  X = new Promise(
                    i2.bind(X)
                  ), Ge.push(X);
                }
              }
            }
          if (0 < Ge.length)
            return H = Promise.race([
              Promise.all(Ge),
              new Promise(function(Ue) {
                return setTimeout(Ue, 500);
              })
            ]).then(o, o), (Q ? Promise.allSettled([Q.finished, H]) : H).then(r, r);
          if (o(), Q)
            return Q.finished.then(
              r,
              r
            );
          r();
        },
        types: n
      });
      q.__reactViewTransition = $;
      var ue = [];
      return $.ready.then(
        function() {
          for (var H = q.documentElement.getAnimations({
            subtree: !0
          }), Q = 0; Q < H.length; Q++) {
            var ze = H[Q], Ge = ze.effect, dt = Ge.pseudoElement;
            if (dt != null && dt.startsWith("::view-transition")) {
              ue.push(ze), ze = Ge.getKeyframes();
              for (var j = dt = void 0, k = !0, X = 0; X < ze.length; X++) {
                var se = ze[X], Ue = se.width;
                if (dt === void 0) dt = Ue;
                else if (dt !== Ue) {
                  k = !1;
                  break;
                }
                if (Ue = se.height, j === void 0) j = Ue;
                else if (j !== Ue) {
                  k = !1;
                  break;
                }
                delete se.width, delete se.height, se.transform === "none" && delete se.transform;
              }
              k && dt !== void 0 && j !== void 0 && (Ge.setKeyframes(ze), k = getComputedStyle(
                Ge.target,
                Ge.pseudoElement
              ), k.width !== dt || k.height !== j) && (k = ze[0], k.width = dt, k.height = j, k = ze[ze.length - 1], k.width = dt, k.height = j, Ge.setKeyframes(ze));
            }
          }
          h();
        },
        function(H) {
          q.__reactViewTransition === $ && (q.__reactViewTransition = null);
          try {
            if (typeof H == "object" && H !== null)
              switch (H.name) {
                case "InvalidStateError":
                  (H.message === "View transition was skipped because document visibility state is hidden." || H.message === "Skipping view transition because document visibility state has become hidden." || H.message === "Skipping view transition because viewport size changed." || H.message === "Transition was aborted because of invalid state") && (H = null);
              }
            H !== null && A(H);
          } finally {
            l(), o(), h();
          }
        }
      ), $.finished.finally(function() {
        for (var H = 0; H < ue.length; H++)
          ue[H].cancel();
        q.__reactViewTransition === $ && (q.__reactViewTransition = null), y();
      }), $;
    } catch {
      return l(), o(), h(), null;
    }
  }
  function Ji(e, t) {
    this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
  }
  Ji.prototype.animate = function(e, t) {
    return t = typeof t == "number" ? { duration: t } : J({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
  }, Ji.prototype.getAnimations = function() {
    for (var e = this._scope, t = this._selector, n = e.getAnimations({ subtree: !0 }), l = [], o = 0; o < n.length; o++) {
      var r = n[o].effect;
      r !== null && r.target === e && r.pseudoElement === t && l.push(n[o]);
    }
    return l;
  }, Ji.prototype.getComputedStyle = function() {
    return getComputedStyle(this._scope, this._selector);
  };
  function qg(e) {
    return {
      name: e,
      group: new Ji("group", e),
      imagePair: new Ji("image-pair", e),
      old: new Ji("old", e),
      new: new Ji("new", e)
    };
  }
  function Ua(e) {
    this._fragmentFiber = e, this._observers = this._eventListeners = null;
  }
  Ua.prototype.addEventListener = function(e, t, n) {
    var l = null, o = null;
    if (!(n != null && typeof n != "boolean" && (l = n.signal || null, l !== null && l.aborted))) {
      this._eventListeners === null && (this._eventListeners = []);
      var r = this._eventListeners;
      if (Xg(r, e, t, n) === -1) {
        var h = this, y = t;
        n != null && typeof n != "boolean" && n.once === !0 && (y = function(A) {
          h.removeEventListener(
            e,
            t,
            n
          ), typeof t == "function" ? t.call(this, A) : t.handleEvent(A);
        }), l !== null && (o = h.removeEventListener.bind(
          h,
          e,
          t,
          n
        ), l.addEventListener("abort", o, { once: !0 }), o = l.removeEventListener.bind(l, "abort", o)), l = Do(n), r.push({
          type: e,
          listener: t,
          optionsOrUseCapture: n,
          attachedListener: y,
          cleanup: o
        }), v(
          this._fragmentFiber.child,
          !1,
          r2,
          e,
          y,
          l
        );
      }
      this._eventListeners = r;
    }
  };
  function r2(e, t, n, l) {
    return E(e).addEventListener(
      t,
      n,
      l
    ), !1;
  }
  Ua.prototype.removeEventListener = function(e, t, n) {
    var l = this._eventListeners;
    if (l !== null && (t = Xg(
      l,
      e,
      t,
      n
    ), t !== -1)) {
      var o = l[t];
      n = o.attachedListener;
      var r = o.cleanup;
      o = Do(o.optionsOrUseCapture), v(
        this._fragmentFiber.child,
        !1,
        s2,
        e,
        n,
        o
      ), l.splice(t, 1), r !== null && r();
    }
  };
  function s2(e, t, n, l) {
    return E(e).removeEventListener(
      t,
      n,
      l
    ), !1;
  }
  function Do(e) {
    return e != null && typeof e != "boolean" && (e.once === !0 || e.signal instanceof AbortSignal) ? { capture: e.capture, passive: e.passive } : e;
  }
  function Gg(e) {
    return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
  }
  function Xg(e, t, n, l) {
    if (e.length === 0) return -1;
    l = Gg(l);
    for (var o = 0; o < e.length; o++) {
      var r = e[o];
      if (r.type === t && r.listener === n && Gg(r.optionsOrUseCapture) === l)
        return o;
    }
    return -1;
  }
  Ua.prototype.dispatchEvent = function(e) {
    var t = w(
      this._fragmentFiber
    );
    if (t === null) return !0;
    t = E(t);
    var n = this._eventListeners;
    if (n !== null && 0 < n.length || !e.bubbles) {
      var l = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
      if (n)
        for (var o = 0; o < n.length; o++) {
          var r = n[o];
          l.addEventListener(
            r.type,
            r.attachedListener,
            Do(r.optionsOrUseCapture)
          );
        }
      if (t.appendChild(l), e = l.dispatchEvent(e), n)
        for (o = 0; o < n.length; o++)
          r = n[o], l.removeEventListener(
            r.type,
            r.attachedListener,
            Do(r.optionsOrUseCapture)
          );
      return t.removeChild(l), e;
    }
    return t.dispatchEvent(e);
  }, Ua.prototype.focus = function(e) {
    v(
      this._fragmentFiber.child,
      !0,
      Yg,
      e,
      void 0,
      void 0
    );
  };
  function Yg(e, t) {
    return e.tag === 6 ? !1 : (e = E(e), x2(e, t));
  }
  Ua.prototype.focusLast = function(e) {
    var t = [];
    v(
      this._fragmentFiber.child,
      !0,
      Pf,
      t,
      void 0,
      void 0
    );
    for (var n = t.length - 1; 0 <= n && !Yg(t[n], e); n--) ;
  };
  function Pf(e, t) {
    return t.push(e), !1;
  }
  Ua.prototype.blur = function() {
    var e = w(
      this._fragmentFiber
    );
    e !== null && (e = E(e), e = zr(e).activeElement, e !== null && v(
      this._fragmentFiber.child,
      !1,
      u2,
      e,
      void 0,
      void 0
    ));
  };
  function u2(e, t) {
    return e.tag === 6 ? !1 : (e = E(e), e === t || e.contains(t) ? (t.blur(), !0) : !1);
  }
  Ua.prototype.observeUsing = function(e) {
    this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), v(
      this._fragmentFiber.child,
      !1,
      c2,
      e,
      void 0,
      void 0
    );
  };
  function c2(e, t) {
    return e.tag === 6 || (e = E(e), t.observe(e)), !1;
  }
  Ua.prototype.unobserveUsing = function(e) {
    var t = this._observers;
    if (t !== null && t.has(e)) {
      t.delete(e), v(
        this._fragmentFiber.child,
        !1,
        f2,
        e,
        void 0,
        void 0
      );
      for (var n = t = 0; n < ol.length; n++) {
        var l = ol[n];
        l.fragmentInstance === this && l.observer === e ? e.unobserve(l.instance) : ol[t++] = l;
      }
      ol.length = t;
    }
  };
  function f2(e, t) {
    return e.tag === 6 || (e = E(e), t.unobserve(e)), !1;
  }
  var ol = [], ed = !1;
  function d2(e, t, n) {
    ol.push({
      fragmentInstance: e,
      observer: t,
      instance: n
    }), ed || (ed = !0, w2(function() {
      ed = !1;
      var l = ol;
      ol = [];
      for (var o = 0; o < l.length; o++) {
        var r = l[o];
        r.observer.unobserve(r.instance);
      }
    }));
  }
  Ua.prototype.getClientRects = function() {
    var e = [];
    return v(
      this._fragmentFiber.child,
      !1,
      h2,
      e,
      void 0,
      void 0
    ), e;
  };
  function h2(e, t) {
    if (e.tag === 6) {
      e = e.stateNode;
      var n = e.ownerDocument.createRange();
      n.selectNodeContents(e), t.push.apply(t, n.getClientRects());
    } else
      e = E(e), t.push.apply(t, e.getClientRects());
    return !1;
  }
  Ua.prototype.getRootNode = function(e) {
    var t = w(
      this._fragmentFiber
    );
    return t === null ? this : E(t).getRootNode(e);
  }, Ua.prototype.compareDocumentPosition = function(e) {
    var t = w(
      this._fragmentFiber
    );
    if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
    var n = [];
    v(
      this._fragmentFiber.child,
      !1,
      Pf,
      n,
      void 0,
      void 0
    );
    var l = E(t);
    if (n.length === 0) {
      if (n = l, z(this._fragmentFiber)) {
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
        t != null && (n = t);
      }
      t = this._fragmentFiber;
      var o = l = n.compareDocumentPosition(e);
      return n === e ? o = Node.DOCUMENT_POSITION_CONTAINS : l & Node.DOCUMENT_POSITION_CONTAINED_BY && (n = R(t)[1], n === null ? o = Node.DOCUMENT_POSITION_PRECEDING : (e = E(n).compareDocumentPosition(
        e
      ), o = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), o |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    }
    t = E(n[0]), o = E(n[n.length - 1]);
    var r = z(this._fragmentFiber) ? t.parentElement : l;
    if (r == null)
      return Node.DOCUMENT_POSITION_DISCONNECTED;
    l = r.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, r = r.compareDocumentPosition(o) & Node.DOCUMENT_POSITION_CONTAINED_BY;
    var h = t.compareDocumentPosition(e), y = o.compareDocumentPosition(e), A = h & Node.DOCUMENT_POSITION_CONTAINED_BY || y & Node.DOCUMENT_POSITION_CONTAINED_BY;
    return y = l && r && h & Node.DOCUMENT_POSITION_FOLLOWING && y & Node.DOCUMENT_POSITION_PRECEDING, t = l && t === e || r && o === e || A || y ? Node.DOCUMENT_POSITION_CONTAINED_BY : !l && t === e || !r && o === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : h, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || m2(
      t,
      this._fragmentFiber,
      n[0],
      n[n.length - 1],
      e
    ) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
  };
  function m2(e, t, n, l, o) {
    var r = we(o);
    if (e & Node.DOCUMENT_POSITION_CONTAINED_BY) {
      if (n = !!r)
        e: {
          for (; r !== null; ) {
            if (r.tag === 7 && (r === t || r.alternate === t)) {
              n = !0;
              break e;
            }
            r = r.return;
          }
          n = !1;
        }
      return n;
    }
    if (e & Node.DOCUMENT_POSITION_CONTAINS) {
      if (r === null)
        return r = o.ownerDocument, o === r || o === r.documentElement || o === r.body;
      e: {
        for (r = t, t = w(t); r !== null; ) {
          if (!(r.tag !== 5 && r.tag !== 3 && r.tag !== 27 || r !== t && r.alternate !== t)) {
            r = !0;
            break e;
          }
          r = r.return;
        }
        r = !1;
      }
      return r;
    }
    return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!r) && !(t = r === n) && (t = te(
      n,
      r,
      U
    ), t === null ? t = !1 : (v(
      t,
      !0,
      B,
      r,
      n
    ), r = _, _ = null, t = r !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!r) && !(t = r === l) && (t = te(
      l,
      r,
      U
    ), t === null ? t = !1 : (v(
      t,
      !0,
      D,
      r,
      l
    ), r = _, M = _ = null, t = r !== null)), t) : !1;
  }
  function Fg(e, t) {
    var n = e.ownerDocument.createRange();
    n.selectNodeContents(e), e = n.getBoundingClientRect(), window.scrollTo(
      window.scrollX + e.left,
      t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight
    );
  }
  Ua.prototype.scrollIntoView = function(e) {
    if (typeof e == "object") throw Error(u(566));
    var t = [];
    v(
      this._fragmentFiber.child,
      !1,
      Pf,
      t,
      void 0,
      void 0
    );
    var n = e !== !1;
    if (t.length === 0) {
      var l = R(
        this._fragmentFiber
      );
      if (l = n ? l[1] || l[0] || w(this._fragmentFiber) : l[0] || l[1], l === null) return;
      if (l.tag === 6) {
        e = E(l), Fg(e, n);
        return;
      }
      if (l = E(l), l.nodeType !== 9) {
        if (l.nodeType === 11) {
          n = "host" in l ? l.host : null, n !== null && n.scrollIntoView(e);
          return;
        }
        l.scrollIntoView(e);
      }
    }
    for (l = n ? t.length - 1 : 0; l !== (n ? -1 : t.length); ) {
      var o = t[l];
      o.tag === 6 ? (o = E(o), Fg(o, n)) : E(o).scrollIntoView(e), l += n ? -1 : 1;
    }
  };
  function g2(e, t) {
    return e = E(e), Vg(e, t), !1;
  }
  function Vg(e, t) {
    e.reactFragments == null && (e.reactFragments = /* @__PURE__ */ new Set()), e.reactFragments.add(t);
  }
  function Qg(e, t) {
    var n = t._eventListeners;
    if (n !== null)
      for (var l = 0; l < n.length; l++) {
        var o = n[l];
        e.addEventListener(
          o.type,
          o.attachedListener,
          Do(o.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(r) {
      for (var h = 0, y = 0; y < ol.length; y++) {
        var A = ol[y];
        (A.fragmentInstance !== t || A.observer !== r || A.instance !== e) && (ol[h++] = A);
      }
      ol.length = h, r.observe(e);
    }), Vg(e, t));
  }
  function p2(e, t) {
    var n = t._eventListeners;
    if (n !== null)
      for (var l = 0; l < n.length; l++) {
        var o = n[l];
        e.removeEventListener(
          o.type,
          o.attachedListener,
          Do(o.optionsOrUseCapture)
        );
      }
    e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(r) {
      typeof r.rootMargin == "string" ? d2(
        t,
        r,
        e
      ) : r.unobserve(e);
    }), e.reactFragments != null && e.reactFragments.delete(t));
  }
  function td(e) {
    var t = e.firstChild;
    for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
      var n = t;
      switch (t = t.nextSibling, n.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          td(n), ye(n);
          continue;
        case "SCRIPT":
        case "STYLE":
          continue;
        case "LINK":
          if (n.rel.toLowerCase() === "stylesheet") continue;
      }
      e.removeChild(n);
    }
  }
  function v2(e, t, n, l) {
    for (; e.nodeType === 1; ) {
      var o = n;
      if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
        if (!l && (e.nodeName !== "INPUT" || e.type !== "hidden"))
          break;
      } else if (l) {
        if (!e[de])
          switch (t) {
            case "meta":
              if (!e.hasAttribute("itemprop")) break;
              return e;
            case "link":
              if (r = e.getAttribute("rel"), r === "stylesheet" && e.hasAttribute("data-precedence"))
                break;
              if (r !== o.rel || e.getAttribute("href") !== (o.href == null || o.href === "" ? null : o.href) || e.getAttribute("crossorigin") !== (o.crossOrigin == null ? null : o.crossOrigin) || e.getAttribute("title") !== (o.title == null ? null : o.title))
                break;
              return e;
            case "style":
              if (e.hasAttribute("data-precedence")) break;
              return e;
            case "script":
              if (r = e.getAttribute("src"), (r !== (o.src == null ? null : o.src) || e.getAttribute("type") !== (o.type == null ? null : o.type) || e.getAttribute("crossorigin") !== (o.crossOrigin == null ? null : o.crossOrigin)) && r && e.hasAttribute("async") && !e.hasAttribute("itemprop"))
                break;
              return e;
            default:
              return e;
          }
      } else if (t === "input" && e.type === "hidden") {
        var r = o.name == null ? null : "" + o.name;
        if (o.type === "hidden" && e.getAttribute("name") === r)
          return e;
      } else return e;
      if (e = Za(e.nextSibling), e === null) break;
    }
    return null;
  }
  function b2(e, t, n) {
    if (t === "") return null;
    for (; e.nodeType !== 3; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = Za(e.nextSibling), e === null)) return null;
    return e;
  }
  function Zg(e, t) {
    for (; e.nodeType !== 8; )
      if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = Za(e.nextSibling), e === null)) return null;
    return e;
  }
  function nd(e) {
    return e.data === "$?" || e.data === "$~";
  }
  function ad(e) {
    return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
  }
  function y2(e, t) {
    var n = e.ownerDocument;
    if (e.data === "$~") e._reactRetry = t;
    else if (e.data !== "$?" || n.readyState !== "loading")
      t();
    else {
      var l = function() {
        t(), n.removeEventListener("DOMContentLoaded", l);
      };
      n.addEventListener("DOMContentLoaded", l), e._reactRetry = l;
    }
  }
  function Za(e) {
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
  var ld = null;
  function Kg(e) {
    e = e.nextSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var n = e.data;
        if (n === "/$" || n === "/&") {
          if (t === 0)
            return Za(e.nextSibling);
          t--;
        } else
          n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || t++;
      }
      e = e.nextSibling;
    }
    return null;
  }
  function Wg(e) {
    e = e.previousSibling;
    for (var t = 0; e; ) {
      if (e.nodeType === 8) {
        var n = e.data;
        if (n === "$" || n === "$!" || n === "$?" || n === "$~" || n === "&") {
          if (t === 0) return e;
          t--;
        } else n !== "/$" && n !== "/&" || t++;
      }
      e = e.previousSibling;
    }
    return null;
  }
  function x2(e, t) {
    function n() {
      l = !0;
    }
    if (e.ownerDocument.activeElement === e) return !0;
    var l = !1;
    try {
      e.ownerDocument.addEventListener("focus", n, !0), (e.focus || HTMLElement.prototype.focus).call(e, t);
    } finally {
      e.ownerDocument.removeEventListener("focus", n, !0);
    }
    return l;
  }
  function w2(e) {
    Bg(function() {
      Bg(function(t) {
        return e(t);
      });
    });
  }
  function Jg(e, t, n) {
    switch (t = zr(n), e) {
      case "html":
        if (e = t.documentElement, !e) throw Error(u(452));
        return e;
      case "head":
        if (e = t.head, !e) throw Error(u(453));
        return e;
      case "body":
        if (e = t.body, !e) throw Error(u(454));
        return e;
      default:
        throw Error(u(451));
    }
  }
  function $g(e, t, n) {
    for (var l in n) {
      var o = n[l];
      n.hasOwnProperty(l) && o != null && Wt(e, t, l, null, Jy, o);
    }
    n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === wn && (e.onclick = null), ye(e);
  }
  function id(e) {
    for (var t = e.attributes; t.length; )
      e.removeAttributeNode(t[0]);
    ye(e);
  }
  var Ka = /* @__PURE__ */ new Map(), Ig = /* @__PURE__ */ new Set();
  function Or(e) {
    if (typeof e.getRootNode == "function") {
      var t = e.getRootNode();
      if (t.nodeType === 9 || t.nodeType === 11) return t;
    }
    return e.nodeType === 9 ? e : e.ownerDocument;
  }
  var Xl = Re.d;
  Re.d = {
    f: S2,
    r: E2,
    D: M2,
    C: T2,
    L: A2,
    m: R2,
    X: z2,
    S: C2,
    M: O2
  };
  function S2() {
    var e = Xl.f(), t = Ps();
    return e || t;
  }
  function E2(e) {
    var t = Ae(e);
    t !== null && t.tag === 5 && t.type === "form" ? em(t) : Xl.r(e);
  }
  var ko = typeof document > "u" ? null : document;
  function Pg(e, t, n) {
    var l = ko;
    if (l && typeof t == "string" && t) {
      var o = gt(t);
      o = 'link[rel="' + e + '"][href="' + o + '"]', typeof n == "string" && (o += '[crossorigin="' + n + '"]'), Ig.has(o) || (Ig.add(o), e = { rel: e, crossOrigin: n, href: t }, l.querySelector(o) === null && (t = l.createElement("link"), ua(t, "link", e), $e(t), l.head.appendChild(t)));
    }
  }
  function M2(e) {
    Xl.D(e), Pg("dns-prefetch", e, null);
  }
  function T2(e, t) {
    Xl.C(e, t), Pg("preconnect", e, t);
  }
  function A2(e, t, n) {
    Xl.L(e, t, n);
    var l = ko;
    if (l && e && t) {
      var o = 'link[rel="preload"][as="' + gt(t) + '"]';
      t === "image" && n && n.imageSrcSet ? (o += '[imagesrcset="' + gt(
        n.imageSrcSet
      ) + '"]', typeof n.imageSizes == "string" && (o += '[imagesizes="' + gt(
        n.imageSizes
      ) + '"]')) : o += '[href="' + gt(e) + '"]';
      var r = o;
      switch (t) {
        case "style":
          r = Bo(e);
          break;
        case "script":
          r = Lo(e);
      }
      if (!(Ka.has(r) || (e = J(
        {
          rel: "preload",
          href: t === "image" && n && n.imageSrcSet ? void 0 : e,
          as: t
        },
        n
      ), Ka.set(r, e), l.querySelector(o) !== null || t === "style" && l.querySelector(_r(r)) || t === "script" && l.querySelector(Nr(r))))) {
        var h = l.createElement("link");
        ua(h, "link", e), t === "style" && (h[ve] = !0, h.onload = h.onerror = function() {
          nn(h);
        }), $e(h), l.head.appendChild(h);
      }
    }
  }
  function R2(e, t) {
    Xl.m(e, t);
    var n = ko;
    if (n && e) {
      var l = t && typeof t.as == "string" ? t.as : "script", o = 'link[rel="modulepreload"][as="' + gt(l) + '"][href="' + gt(e) + '"]', r = o;
      switch (l) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          r = Lo(e);
      }
      if (!Ka.has(r) && (e = J({ rel: "modulepreload", href: e }, t), Ka.set(r, e), n.querySelector(o) === null)) {
        switch (l) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (n.querySelector(Nr(r)))
              return;
        }
        l = n.createElement("link"), ua(l, "link", e), $e(l), n.head.appendChild(l);
      }
    }
  }
  function C2(e, t, n) {
    Xl.S(e, t, n);
    var l = ko;
    if (l && e) {
      var o = Xe(l).hoistableStyles, r = Bo(e);
      t = t || "default";
      var h = o.get(r);
      if (!h) {
        var y = { loading: 0, preload: null };
        if (h = l.querySelector(
          _r(r)
        ))
          y.loading = 5;
        else {
          e = J(
            { rel: "stylesheet", href: e, "data-precedence": t },
            n
          ), (n = Ka.get(r)) && od(e, n);
          var A = h = l.createElement("link");
          $e(A), ua(A, "link", e), A._p = new Promise(function(q, $) {
            A.onload = q, A.onerror = $;
          }), A.addEventListener("load", function() {
            y.loading |= 1;
          }), A.addEventListener("error", function() {
            y.loading |= 2;
          }), y.loading |= 4, ou(h, t, l);
        }
        h = {
          type: "stylesheet",
          instance: h,
          count: 1,
          state: y
        }, o.set(r, h);
      }
    }
  }
  function z2(e, t) {
    Xl.X(e, t);
    var n = ko;
    if (n && e) {
      var l = Xe(n).hoistableScripts, o = Lo(e), r = l.get(o);
      r || (r = n.querySelector(Nr(o)), r || (e = J({ src: e, async: !0 }, t), (t = Ka.get(o)) && rd(e, t), r = n.createElement("script"), $e(r), ua(r, "link", e), n.head.appendChild(r)), r = {
        type: "script",
        instance: r,
        count: 1,
        state: null
      }, l.set(o, r));
    }
  }
  function O2(e, t) {
    Xl.M(e, t);
    var n = ko;
    if (n && e) {
      var l = Xe(n).hoistableScripts, o = Lo(e), r = l.get(o);
      r || (r = n.querySelector(Nr(o)), r || (e = J({ src: e, async: !0, type: "module" }, t), (t = Ka.get(o)) && rd(e, t), r = n.createElement("script"), $e(r), ua(r, "link", e), n.head.appendChild(r)), r = {
        type: "script",
        instance: r,
        count: 1,
        state: null
      }, l.set(o, r));
    }
  }
  function ep(e, t, n, l) {
    var o = (o = be.current) ? Or(o) : null;
    if (!o) throw Error(u(446));
    switch (e) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof n.precedence == "string" && typeof n.href == "string" ? (n = Bo(n.href), t = Xe(
          o
        ).hoistableStyles, l = t.get(n), l || (l = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, t.set(n, l)), l) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (n.rel === "stylesheet" && typeof n.href == "string" && typeof n.precedence == "string") {
          e = Bo(n.href);
          var r = Xe(
            o
          ).hoistableStyles, h = r.get(e);
          if (h || (o = o.ownerDocument || o, h = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, r.set(e, h), (r = o.querySelector(
            _r(e)
          )) ? r._p || (h.instance = r, h.state.loading = 5) : (r = Ka.get(e), r || (r = {
            rel: "preload",
            as: "style",
            href: n.href,
            crossOrigin: n.crossOrigin,
            integrity: n.integrity,
            media: n.media,
            hrefLang: n.hrefLang,
            referrerPolicy: n.referrerPolicy
          }, Ka.set(e, r)), _2(
            o,
            e,
            r,
            h.state
          ))), t && l === null)
            throw Error(u(528, ""));
          return h;
        }
        if (t && l !== null)
          throw Error(u(529, ""));
        return null;
      case "script":
        return t = n.async, n = n.src, typeof n == "string" && t && typeof t != "function" && typeof t != "symbol" ? (n = Lo(n), t = Xe(
          o
        ).hoistableScripts, l = t.get(n), l || (l = {
          type: "script",
          instance: null,
          count: 0,
          state: null
        }, t.set(n, l)), l) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(u(444, e));
    }
  }
  function Bo(e) {
    return 'href="' + gt(e) + '"';
  }
  function _r(e) {
    return 'link[rel="stylesheet"][' + e + "]";
  }
  function tp(e) {
    return J({}, e, {
      "data-precedence": e.precedence,
      precedence: null
    });
  }
  function _2(e, t, n, l) {
    if (t = e.querySelector(
      'link[rel="preload"][as="style"][' + t + "]"
    )) {
      if (t[ve] !== !0) {
        l.loading = 1;
        return;
      }
    } else
      t = e.createElement("link"), t[ve] = !0, t.onload = t.onerror = nn.bind(null, t), ua(t, "link", n), $e(t), e.head.appendChild(t);
    l.preload = t, t.addEventListener("load", function() {
      return l.loading |= 1;
    }), t.addEventListener("error", function() {
      return l.loading |= 2;
    });
  }
  function Lo(e) {
    return '[src="' + gt(e) + '"]';
  }
  function Nr(e) {
    return "script[async]" + e;
  }
  function np(e, t, n) {
    if (t.count++, t.instance === null)
      switch (t.type) {
        case "style":
          var l = e.querySelector(
            'style[data-href~="' + gt(n.href) + '"]'
          );
          if (l)
            return t.instance = l, $e(l), l;
          var o = J({}, n, {
            "data-href": n.href,
            "data-precedence": n.precedence,
            href: null,
            precedence: null
          });
          return l = (e.ownerDocument || e).createElement(
            "style"
          ), $e(l), ua(l, "style", o), ou(l, n.precedence, e), t.instance = l;
        case "stylesheet":
          o = Bo(n.href);
          var r = e.querySelector(
            _r(o)
          );
          if (r)
            return t.state.loading |= 4, t.instance = r, $e(r), r;
          l = tp(n), (o = Ka.get(o)) && od(l, o), r = (e.ownerDocument || e).createElement("link"), $e(r);
          var h = r;
          return h._p = new Promise(function(y, A) {
            h.onload = y, h.onerror = A;
          }), ua(r, "link", l), t.state.loading |= 4, ou(r, n.precedence, e), t.instance = r;
        case "script":
          return r = Lo(n.src), (o = e.querySelector(
            Nr(r)
          )) ? (t.instance = o, $e(o), o) : (l = n, (o = Ka.get(r)) && (l = J({}, n), rd(l, o)), e = e.ownerDocument || e, o = e.createElement("script"), $e(o), ua(o, "link", l), e.head.appendChild(o), t.instance = o);
        case "void":
          return null;
        default:
          throw Error(u(443, t.type));
      }
    else
      t.type === "stylesheet" && (t.state.loading & 4) === 0 && (l = t.instance, t.state.loading |= 4, ou(l, n.precedence, e));
    return t.instance;
  }
  function ou(e, t, n) {
    for (var l = n.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), o = l.length ? l[l.length - 1] : null, r = o, h = 0; h < l.length; h++) {
      var y = l[h];
      if (y.dataset.precedence === t) r = y;
      else if (r !== o) break;
    }
    r ? r.parentNode.insertBefore(e, r.nextSibling) : (t = n.nodeType === 9 ? n.head : n, t.insertBefore(e, t.firstChild));
  }
  function od(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.title == null && (e.title = t.title);
  }
  function rd(e, t) {
    e.crossOrigin == null && (e.crossOrigin = t.crossOrigin), e.referrerPolicy == null && (e.referrerPolicy = t.referrerPolicy), e.integrity == null && (e.integrity = t.integrity);
  }
  var ru = null;
  function ap(e, t, n) {
    if (ru === null) {
      var l = /* @__PURE__ */ new Map(), o = ru = /* @__PURE__ */ new Map();
      o.set(n, l);
    } else
      o = ru, l = o.get(n), l || (l = /* @__PURE__ */ new Map(), o.set(n, l));
    if (l.has(e)) return l;
    for (l.set(e, null), n = n.getElementsByTagName(e), o = 0; o < n.length; o++) {
      var r = n[o];
      if (!(r[de] || r[x] || e === "link" && r.getAttribute("rel") === "stylesheet") && r.namespaceURI !== "http://www.w3.org/2000/svg") {
        var h = r.getAttribute(t) || "";
        h = e + h;
        var y = l.get(h);
        y ? y.push(r) : l.set(h, [r]);
      }
    }
    return l;
  }
  function sd(e, t, n) {
    e = e.ownerDocument || e, e.head.insertBefore(
      n,
      t === "title" ? e.querySelector("head > title") : null
    );
  }
  function N2(e, t, n) {
    if (n === 1 || t.itemProp != null) return !1;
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
  function lp(e, t) {
    return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
  }
  function ip(e) {
    return !(e.type === "stylesheet" && (e.state.loading & 3) === 0);
  }
  function op(e) {
    return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
  }
  function rp(e, t) {
    typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += op(t), e.suspenseyImages.push(t)), e = B2.bind(e), t.decode().then(e, e));
  }
  function D2(e, t, n, l) {
    if (n.type === "stylesheet" && (typeof l.media != "string" || matchMedia(l.media).matches !== !1) && (n.state.loading & 4) === 0) {
      if (n.instance === null) {
        var o = Bo(l.href), r = t.querySelector(
          _r(o)
        );
        if (r) {
          t = r._p, t !== null && typeof t == "object" && typeof t.then == "function" && (e.count++, e = Dr.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = r, $e(r);
          return;
        }
        r = t.ownerDocument || t, l = tp(l), (o = Ka.get(o)) && od(l, o), r = r.createElement("link"), $e(r);
        var h = r;
        h._p = new Promise(function(y, A) {
          h.onload = y, h.onerror = A;
        }), ua(r, "link", l), n.instance = r;
      }
      e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(n, t), (t = n.state.preload) && (n.state.loading & 3) === 0 && (e.count++, n = Dr.bind(e), t.addEventListener("load", n), t.addEventListener("error", n));
    }
  }
  var su = 0;
  function k2(e, t) {
    return e.stylesheets && e.count === 0 && cu(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(n) {
      var l = setTimeout(function() {
        if (e.stylesheets && cu(e, e.stylesheets), e.unsuspend) {
          var r = e.unsuspend;
          e.unsuspend = null, r();
        }
      }, 6e4 + t);
      0 < e.imgBytes && su === 0 && (su = 62500 * Iy());
      var o = setTimeout(
        function() {
          if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && cu(e, e.stylesheets), e.unsuspend)) {
            var r = e.unsuspend;
            e.unsuspend = null, r();
          }
        },
        (e.imgBytes > su ? 50 : 800) + t
      );
      return e.unsuspend = n, function() {
        e.unsuspend = null, clearTimeout(l), clearTimeout(o);
      };
    } : null;
  }
  function sp(e) {
    if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
      if (e.stylesheets) cu(e, e.stylesheets);
      else if (e.unsuspend) {
        var t = e.unsuspend;
        e.unsuspend = null, t();
      }
    }
  }
  function Dr() {
    this.count--, sp(this);
  }
  function B2() {
    this.imgCount--, sp(this);
  }
  var uu = null;
  function cu(e, t) {
    e.stylesheets = null, e.unsuspend !== null && (e.count++, uu = /* @__PURE__ */ new Map(), t.forEach(L2, e), uu = null, Dr.call(e));
  }
  function L2(e, t) {
    if (!(t.state.loading & 4)) {
      var n = uu.get(e);
      if (n) var l = n.get(null);
      else {
        n = /* @__PURE__ */ new Map(), uu.set(e, n);
        for (var o = e.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), r = 0; r < o.length; r++) {
          var h = o[r];
          (h.nodeName === "LINK" || h.getAttribute("media") !== "not all") && (n.set(h.dataset.precedence, h), l = h);
        }
        l && n.set(null, l);
      }
      o = t.instance, h = o.getAttribute("data-precedence"), r = n.get(h) || l, r === l && n.set(null, o), n.set(h, o), this.count++, l = Dr.bind(this), o.addEventListener("load", l), o.addEventListener("error", l), r ? r.parentNode.insertBefore(o, r.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(o, e.firstChild)), t.state.loading |= 4;
    }
  }
  var Uo = {
    $$typeof: ne,
    Provider: null,
    Consumer: null,
    _currentValue: At,
    _currentValue2: At,
    _threadCount: 0
  };
  function U2(e, t, n, l, o, r, h, y, A) {
    this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = Gn(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = Gn(0), this.hiddenUpdates = Gn(null), this.identifierPrefix = l, this.onUncaughtError = o, this.onCaughtError = r, this.onRecoverableError = h, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = A, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function up(e, t, n, l, o, r, h, y, A, q, $, ue) {
    return e = new U2(
      e,
      t,
      n,
      h,
      A,
      q,
      $,
      ue,
      y
    ), t = 1, r === !0 && (t |= 24), r = Ea(3, null, null, t), e.current = r, r.stateNode = e, t = Sc(), t.refCount++, e.pooledCache = t, t.refCount++, r.memoizedState = {
      element: l,
      isDehydrated: n,
      cache: t
    }, Ac(r), e;
  }
  function cp(e) {
    return e ? (e = so, e) : so;
  }
  function fp(e, t, n, l, o, r) {
    o = cp(o), l.context === null ? l.context = o : l.pendingContext = o, l = ei(t), l.payload = { element: n }, r = r === void 0 ? null : r, r !== null && (l.callback = r), n = ti(e, l, t), n !== null && (Ra(n, e, t), cr(n, e, t));
  }
  function dp(e, t) {
    if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
      var n = e.retryLane;
      e.retryLane = n !== 0 && n < t ? n : t;
    }
  }
  function ud(e, t) {
    dp(e, t), (e = e.alternate) && dp(e, t);
  }
  function hp(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = Di(e, 67108864);
      t !== null && Ra(t, e, 67108864), ud(e, 67108864);
    }
  }
  function mp(e) {
    if (e.tag === 13 || e.tag === 31) {
      var t = La();
      t = ul(t);
      var n = Di(e, t);
      n !== null && Ra(n, e, t), ud(e, t);
    }
  }
  var Ho = !0;
  function H2(e, t, n, l) {
    var o = he.T;
    he.T = null;
    var r = Re.p;
    try {
      Re.p = 2, cd(e, t, n, l);
    } finally {
      Re.p = r, he.T = o;
    }
  }
  function j2(e, t, n, l) {
    var o = he.T;
    he.T = null;
    var r = Re.p;
    try {
      Re.p = 8, cd(e, t, n, l);
    } finally {
      Re.p = r, he.T = o;
    }
  }
  function cd(e, t, n, l) {
    if (Ho) {
      var o = fd(l);
      if (o === null)
        Vf(
          e,
          t,
          l,
          fu,
          n
        ), pp(e, l);
      else if (G2(
        o,
        e,
        t,
        n,
        l
      ))
        l.stopPropagation();
      else if (pp(e, l), t & 4 && -1 < q2.indexOf(e)) {
        for (; o !== null; ) {
          var r = Ae(o);
          if (r !== null)
            switch (r.tag) {
              case 3:
                if (r = r.stateNode, r.current.memoizedState.isDehydrated) {
                  var h = Kn(r.pendingLanes);
                  if (h !== 0) {
                    var y = r;
                    for (y.pendingLanes |= 2, y.entangledLanes |= 2; h; ) {
                      var A = 1 << 31 - Ie(h);
                      y.entanglements[1] |= A, h &= ~A;
                    }
                    wl(r), (Gt & 6) === 0 && (Js = qe() + 500, Ar(0));
                  }
                }
                break;
              case 31:
              case 13:
                y = Di(r, 2), y !== null && Ra(y, r, 2), Ps(), ud(r, 2);
            }
          if (r = fd(l), r === null && Vf(
            e,
            t,
            l,
            fu,
            n
          ), r === o) break;
          o = r;
        }
        o !== null && l.stopPropagation();
      } else
        Vf(
          e,
          t,
          l,
          null,
          n
        );
    }
  }
  function fd(e) {
    return e = Ol(e), dd(e);
  }
  var fu = null;
  function dd(e) {
    if (fu = null, e = we(e), e !== null) {
      var t = f(e);
      if (t === null) e = null;
      else {
        var n = t.tag;
        if (n === 13) {
          if (e = d(t), e !== null) return e;
          e = null;
        } else if (n === 31) {
          if (e = m(t), e !== null) return e;
          e = null;
        } else if (n === 3) {
          if (t.stateNode.current.memoizedState.isDehydrated)
            return t.tag === 3 ? t.stateNode.containerInfo : null;
          e = null;
        } else t !== e && (e = null);
      }
    }
    return fu = e, null;
  }
  function gp(e) {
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
          case ht:
            return 2;
          case jt:
            return 8;
          case yt:
          case rt:
            return 32;
          case We:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var hd = !1, hi = null, mi = null, gi = null, kr = /* @__PURE__ */ new Map(), Br = /* @__PURE__ */ new Map(), pi = [], q2 = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function pp(e, t) {
    switch (e) {
      case "focusin":
      case "focusout":
        hi = null;
        break;
      case "dragenter":
      case "dragleave":
        mi = null;
        break;
      case "mouseover":
      case "mouseout":
        gi = null;
        break;
      case "pointerover":
      case "pointerout":
        kr.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        Br.delete(t.pointerId);
    }
  }
  function Lr(e, t, n, l, o, r) {
    return e === null || e.nativeEvent !== r ? (e = {
      blockedOn: t,
      domEventName: n,
      eventSystemFlags: l,
      nativeEvent: r,
      targetContainers: [o]
    }, t !== null && (t = Ae(t), t !== null && hp(t)), e) : (e.eventSystemFlags |= l, t = e.targetContainers, o !== null && t.indexOf(o) === -1 && t.push(o), e);
  }
  function G2(e, t, n, l, o) {
    switch (t) {
      case "focusin":
        return hi = Lr(
          hi,
          e,
          t,
          n,
          l,
          o
        ), !0;
      case "dragenter":
        return mi = Lr(
          mi,
          e,
          t,
          n,
          l,
          o
        ), !0;
      case "mouseover":
        return gi = Lr(
          gi,
          e,
          t,
          n,
          l,
          o
        ), !0;
      case "pointerover":
        var r = o.pointerId;
        return kr.set(
          r,
          Lr(
            kr.get(r) || null,
            e,
            t,
            n,
            l,
            o
          )
        ), !0;
      case "gotpointercapture":
        return r = o.pointerId, Br.set(
          r,
          Lr(
            Br.get(r) || null,
            e,
            t,
            n,
            l,
            o
          )
        ), !0;
    }
    return !1;
  }
  function vp(e) {
    var t = we(e.target);
    if (t !== null) {
      var n = f(t);
      if (n !== null) {
        if (t = n.tag, t === 13) {
          if (t = d(n), t !== null) {
            e.blockedOn = t, Cl(e.priority, function() {
              mp(n);
            });
            return;
          }
        } else if (t === 31) {
          if (t = m(n), t !== null) {
            e.blockedOn = t, Cl(e.priority, function() {
              mp(n);
            });
            return;
          }
        } else if (t === 3 && n.stateNode.current.memoizedState.isDehydrated) {
          e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
          return;
        }
      }
    }
    e.blockedOn = null;
  }
  function du(e) {
    if (e.blockedOn !== null) return !1;
    for (var t = e.targetContainers; 0 < t.length; ) {
      var n = fd(e.nativeEvent);
      if (n === null) {
        n = e.nativeEvent;
        var l = new n.constructor(
          n.type,
          n
        );
        zl = l, n.target.dispatchEvent(l), zl = null;
      } else
        return t = Ae(n), t !== null && hp(t), e.blockedOn = n, !1;
      t.shift();
    }
    return !0;
  }
  function bp(e, t, n) {
    du(e) && n.delete(t);
  }
  function X2() {
    hd = !1, hi !== null && du(hi) && (hi = null), mi !== null && du(mi) && (mi = null), gi !== null && du(gi) && (gi = null), kr.forEach(bp), Br.forEach(bp);
  }
  function hu(e, t) {
    e.blockedOn === t && (e.blockedOn = null, hd || (hd = !0, a.unstable_scheduleCallback(
      a.unstable_NormalPriority,
      X2
    )));
  }
  var mu = null;
  function yp(e) {
    mu !== e && (mu = e, a.unstable_scheduleCallback(
      a.unstable_NormalPriority,
      function() {
        mu === e && (mu = null);
        for (var t = 0; t < e.length; t += 3) {
          var n = e[t], l = e[t + 1], o = e[t + 2];
          if (typeof l != "function") {
            if (dd(l || n) === null)
              continue;
            break;
          }
          var r = Ae(n);
          r !== null && (e.splice(t, 3), t -= 3, Zc(
            r,
            {
              pending: !0,
              data: o,
              method: n.method,
              action: l
            },
            l,
            o
          ));
        }
      }
    ));
  }
  function jo(e) {
    function t(A) {
      return hu(A, e);
    }
    hi !== null && hu(hi, e), mi !== null && hu(mi, e), gi !== null && hu(gi, e), kr.forEach(t), Br.forEach(t);
    for (var n = 0; n < pi.length; n++) {
      var l = pi[n];
      l.blockedOn === e && (l.blockedOn = null);
    }
    for (; 0 < pi.length && (n = pi[0], n.blockedOn === null); )
      vp(n), n.blockedOn === null && pi.shift();
    if (n = (e.ownerDocument || e).$$reactFormReplay, n != null)
      for (l = 0; l < n.length; l += 3) {
        var o = n[l], r = n[l + 1], h = o[S] || null;
        if (typeof r == "function")
          h || yp(n);
        else if (h) {
          var y = null;
          if (r && r.hasAttribute("formAction")) {
            if (o = r, h = r[S] || null)
              y = h.formAction;
            else if (dd(o) !== null) continue;
          } else y = h.action;
          typeof y == "function" ? n[l + 1] = y : (n.splice(l, 3), l -= 3), yp(n);
        }
      }
  }
  function xp() {
    function e(r) {
      r.canIntercept && r.info === "react-transition" && r.intercept({
        handler: function() {
          return new Promise(function(h) {
            return o = h;
          });
        },
        focusReset: "manual",
        scroll: "manual"
      });
    }
    function t() {
      o !== null && (o(), o = null), l || setTimeout(n, 20);
    }
    function n() {
      if (!l && !navigation.transition) {
        var r = navigation.currentEntry;
        r && r.url != null && navigation.navigate(r.url, {
          state: r.getState(),
          info: "react-transition",
          history: "replace"
        });
      }
    }
    if (typeof navigation == "object") {
      var l = !1, o = null;
      return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(n, 100), function() {
        l = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), o !== null && (o(), o = null);
      };
    }
  }
  function md(e) {
    this._internalRoot = e;
  }
  gu.prototype.render = md.prototype.render = function(e) {
    var t = this._internalRoot;
    if (t === null) throw Error(u(409));
    var n = t.current, l = La();
    fp(n, l, e, t, null, null);
  }, gu.prototype.unmount = md.prototype.unmount = function() {
    var e = this._internalRoot;
    if (e !== null) {
      this._internalRoot = null;
      var t = e.containerInfo;
      fp(e.current, 2, null, e, null, null), Ps(), t[Z] = null;
    }
  };
  function gu(e) {
    this._internalRoot = e;
  }
  gu.prototype.unstable_scheduleHydration = function(e) {
    if (e) {
      var t = Rl();
      e = { blockedOn: null, target: e, priority: t };
      for (var n = 0; n < pi.length && t !== 0 && t < pi[n].priority; n++) ;
      pi.splice(n, 0, e), n === 0 && vp(e);
    }
  };
  var wp = i.version;
  if (wp !== "19.3.1")
    throw Error(
      u(
        527,
        wp,
        "19.3.1"
      )
    );
  Re.findDOMNode = function(e) {
    var t = e._reactInternals;
    if (t === void 0)
      throw typeof e.render == "function" ? Error(u(188)) : (e = Object.keys(e).join(","), Error(u(268, e)));
    return e = p(t), e = e !== null ? b(e) : null, e = e === null ? null : e.stateNode, e;
  };
  var Y2 = {
    bundleType: 0,
    version: "19.3.1",
    rendererPackageName: "react-dom",
    currentDispatcherRef: he,
    reconcilerVersion: "19.3.1"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var pu = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!pu.isDisabled && pu.supportsFiber)
      try {
        fn = pu.inject(
          Y2
        ), dn = pu;
      } catch {
      }
  }
  return Hr.createRoot = function(e, t) {
    if (!c(e)) throw Error(u(299));
    var n = !1, l = "", o = cm, r = fm, h = dm;
    return t != null && (t.unstable_strictMode === !0 && (n = !0), t.identifierPrefix !== void 0 && (l = t.identifierPrefix), t.onUncaughtError !== void 0 && (o = t.onUncaughtError), t.onCaughtError !== void 0 && (r = t.onCaughtError), t.onRecoverableError !== void 0 && (h = t.onRecoverableError)), t = up(
      e,
      1,
      !1,
      null,
      null,
      n,
      l,
      null,
      o,
      r,
      h,
      xp
    ), e[Z] = t.current, Ff(e), new md(t);
  }, Hr.hydrateRoot = function(e, t, n) {
    if (!c(e)) throw Error(u(299));
    var l = !1, o = "", r = cm, h = fm, y = dm, A = null;
    return n != null && (n.unstable_strictMode === !0 && (l = !0), n.identifierPrefix !== void 0 && (o = n.identifierPrefix), n.onUncaughtError !== void 0 && (r = n.onUncaughtError), n.onCaughtError !== void 0 && (h = n.onCaughtError), n.onRecoverableError !== void 0 && (y = n.onRecoverableError), n.formState !== void 0 && (A = n.formState)), t = up(
      e,
      1,
      !0,
      t,
      n ?? null,
      l,
      o,
      A,
      r,
      h,
      y,
      xp
    ), t.context = cp(null), n = t.current, l = La(), l = ul(l), o = ei(l), o.callback = null, ti(n, o, l), n = l, t.current.lanes = n, Tn(t, n), wl(t), e[Z] = t.current, Ff(e), new gu(t);
  }, Hr.version = "19.3.1", Hr;
}
var _p;
function ex() {
  if (_p) return bd.exports;
  _p = 1;
  function a() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(a);
      } catch (i) {
        console.error(i);
      }
  }
  return a(), bd.exports = P2(), bd.exports;
}
var Ai = ex();
const Zr = (a) => !!a && a !== "transparent" && !/rgba\(.*,\s*0\)$/.test(a) && !/\/\s*0\)$/.test(a);
function wi(a, i) {
  const s = [];
  let u = 0, c = 0;
  for (let f = 0; f < a.length; f++) {
    const d = a[f];
    d === "(" ? u++ : d === ")" ? u-- : d === i && u === 0 && (s.push(a.slice(c, f)), c = f + 1);
  }
  return s.push(a.slice(c)), s.map((f) => f.trim()).filter(Boolean);
}
const Wr = (a, i) => a.endsWith("%") ? i * parseFloat(a) / 100 : parseFloat(a) || 0;
function qo(a, i) {
  if (!a) return i / 2;
  const s = /^calc\(([-\d.]+)% ([+-]) ([\d.]+)px\)$/.exec(a);
  return s ? i * Number(s[1]) / 100 + (s[2] === "-" ? -1 : 1) * Number(s[3]) : /^-?[\d.]/.test(a) ? Wr(a, i) : a === "left" || a === "top" ? 0 : a === "right" || a === "bottom" ? i : i / 2;
}
function ih(a, i, s) {
  let [u, c, f, d] = wi(a, " ");
  return d ? [u === "right" ? i - qo(c, i) : qo(c, i), f === "bottom" ? s - qo(d, s) : qo(d, s)] : ((u === "top" || u === "bottom" || c === "left" || c === "right") && ([u, c] = [c, u]), [qo(u, i), qo(c, s)]);
}
const Np = /* @__PURE__ */ new WeakMap();
function Zo(a, i = "") {
  const s = Np.get(a);
  if (s && s.key === i) return s.ok;
  let u = !1;
  try {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    const f = c.getContext("2d", { willReadFrequently: !0 });
    f && (f.drawImage(a, 0, 0, 1, 1), f.getImageData(0, 0, 1, 1), u = !0);
  } catch {
  }
  return Np.set(a, { key: i, ok: u }), u;
}
const wd = /* @__PURE__ */ new WeakMap();
function oh(a, i) {
  if (a.complete) return a.naturalWidth > 0;
  if (!i) return !1;
  let s = wd.get(a);
  if (!s) {
    const u = s = /* @__PURE__ */ new Set();
    wd.set(a, u), a.addEventListener(
      "load",
      () => {
        wd.delete(a), u.forEach((c) => c());
      },
      { once: !0 }
    );
  }
  return s.add(i), !1;
}
const tx = (a) => {
  try {
    const i = new URL(a, location.href);
    return i.protocol === "data:" || i.protocol === "blob:" || i.origin === location.origin;
  } catch {
    return !1;
  }
}, vu = /* @__PURE__ */ new Map();
function Gv(a) {
  let i = vu.get(a);
  return i || (vu.size > 200 && vu.clear(), i = new Image(), tx(a) || (i.crossOrigin = "anonymous"), i.decoding = "async", i.src = a, vu.set(a, i)), i;
}
function Dp(a, i, s, u, c, f, d) {
  const m = d.objectFit;
  let g = c.w, p = c.h;
  if (m !== "fill") {
    const z = Math.min(c.w / s, c.h / u), R = m === "cover" ? Math.max(c.w / s, c.h / u) : m === "none" ? 1 : m === "scale-down" ? Math.min(1, z) : z;
    g = s * R, p = u * R;
  }
  const [b, v] = ih(d.objectPosition, c.w - g, c.h - p), w = f > 0 || g > c.w + 0.5 || p > c.h + 0.5;
  w && (a.save(), a.beginPath(), a.roundRect(c.x, c.y, c.w, c.h, f), a.clip()), a.drawImage(i, c.x + b, c.y + v, g, p), w && a.restore();
}
const kp = /* @__PURE__ */ new WeakMap();
let Bp = !1;
function nx(a, i, s, u, c, f) {
  if (Bp) return;
  const d = `${s}|${f}|${Math.round(u.w)}x${Math.round(u.h)}`;
  let m = kp.get(i);
  if (!m || m.key !== d) {
    const g = i.cloneNode(!0), p = [i, ...i.querySelectorAll("*")], b = [g, ...g.querySelectorAll("*")];
    p.forEach((w, z) => {
      const R = getComputedStyle(w), C = b[z];
      C.removeAttribute("class"), C.style.fill = R.fill, C.style.stroke = R.stroke, C.style.animation = "none";
    }), g.setAttribute("xmlns", "http://www.w3.org/2000/svg"), g.setAttribute("width", String(u.w)), g.setAttribute("height", String(u.h)), g.style.color = s;
    const v = new Image();
    v.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(g))}`, m = { key: d, image: v }, kp.set(i, m);
  }
  oh(m.image, c) && (Zo(m.image) ? a.drawImage(m.image, u.x, u.y, u.w, u.h) : Bp = !0);
}
function Lp(a, i) {
  const s = [];
  for (const u of a) {
    const c = wi(u, " "), f = [];
    for (; c.length && /^-?[\d.]+(%|px)$/.test(c[c.length - 1]); ) f.unshift(c.pop());
    if (!c.length) continue;
    const d = c.join(" ").replace(/currentcolor/gi, i);
    f.length || s.push({ color: d, at: null, px: !1 });
    for (const m of f) s.push({ color: d, at: parseFloat(m), px: m.endsWith("px") });
  }
  return s.length > 1 ? s : null;
}
function ax(a, i) {
  var R;
  const s = /^url\((['"]?)(.*)\1\)$/.exec(a);
  if (s) return { kind: "url", src: s[2] };
  const u = /^(repeating-)?(linear|radial)-gradient\(([\s\S]*)\)$/.exec(a);
  if (!u) return null;
  const c = !!u[1], f = wi(u[3], ","), d = f[0] ?? "", m = d.replace(/\bin\s+[\w-]+(\s+\w+\s+hue)?/i, "").trim(), g = m === "" && d !== "";
  if (u[2] === "linear") {
    let C = Math.PI, E = "", _ = g;
    if (/^to\s/.test(m)) {
      const B = /top/.test(m) ? "t" : /bottom/.test(m) ? "b" : "", D = /left/.test(m) ? "l" : /right/.test(m) ? "r" : "";
      B && D ? E = B + D : C = { t: 0, r: Math.PI / 2, b: Math.PI, l: Math.PI * 1.5 }[B || D] ?? Math.PI, _ = !0;
    } else if (/^-?[\d.]+(deg|grad|rad|turn)$/.test(m)) {
      const B = parseFloat(m);
      C = m.endsWith("turn") ? B * Math.PI * 2 : m.endsWith("grad") ? B * Math.PI / 200 : m.endsWith("rad") ? B : B * Math.PI / 180, _ = !0;
    }
    const M = Lp(_ ? f.slice(1) : f, i);
    return M && { kind: "linear", repeating: c, stops: M, angle: C, corner: E };
  }
  const p = g || /^(circle|ellipse|closest-|farthest-|at\s|-?[\d.]+(px|%))/.test(m), [b = "", v = "center"] = p ? m.split(/\s*\bat\s+/) : [], w = b.match(/-?[\d.]+(px|%)/g) ?? [], z = Lp(p ? f.slice(1) : f, i);
  return z && {
    kind: "radial",
    repeating: c,
    stops: z,
    circle: /circle/.test(b) || w.length === 1,
    extent: ((R = /(closest|farthest)-(side|corner)/.exec(b)) == null ? void 0 : R[0]) ?? "farthest-corner",
    size: w,
    at: v
  };
}
const bu = /* @__PURE__ */ new Map();
function lx(a) {
  const i = a.backgroundImage, s = /currentcolor/i.test(i) ? `${i}|${a.color}` : i;
  let u = bu.get(s);
  return u || (bu.size > 300 && bu.clear(), u = wi(i, ",").map((c) => ax(c, a.color)), bu.set(s, u)), u;
}
function Up(a) {
  const i = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(a);
  if (i) return `rgba(${i[1]}, ${i[2]}, ${i[3]}, 0)`;
  const s = /^([a-z-]+\([^/)]+?)\s*(\/[^)]*)?\)$/.exec(a);
  return s ? `${s[1]} / 0)` : a;
}
function Hp(a, i, s, u = 1) {
  const c = a.map((b) => b.at === null ? null : b.px ? b.at / Math.max(i, 1e-6) : b.at / 100);
  c[0] === null && (c[0] = 0), c[c.length - 1] === null && (c[c.length - 1] = 1);
  for (let b = 1; b < c.length; b++) {
    if (c[b] === null) {
      let v = b;
      for (; c[v] === null; ) v++;
      const w = c[b - 1], z = Math.max(c[v], w);
      for (let R = b; R < v; R++) c[R] = w + (z - w) * (R - b + 1) / (v - b + 1);
    }
    c[b] = Math.max(c[b], c[b - 1]);
  }
  let f = [];
  a.forEach((b, v) => {
    const w = c[v], z = a[v - 1], R = a[v + 1], C = !Zr(b.color), E = C && !!z && Zr(z.color), _ = C && !!R && Zr(R.color);
    E && f.push([w, Up(z.color)]), _ && f.push([w, Up(R.color)]), !E && !_ && f.push([w, b.color]);
  });
  let d = f[0][0], m = f[f.length - 1][0];
  const g = m - d;
  if (s && g > 1e-4) {
    const b = Math.floor(-d / g), v = Math.ceil((u - d) / g) - b;
    if (v > 200) return null;
    const w = f;
    f = [];
    for (let z = b; z < b + v; z++) for (const [R, C] of w) f.push([R + z * g, C]);
    d += b * g, m = d + v * g;
  }
  const p = Math.max(m - d, 0.02 / Math.max(i, 1e-6));
  return { from: d, to: d + p, stops: f.map(([b, v]) => [Math.min(1, Math.max(0, (b - d) / p)), v]) };
}
function ix(a, i, s, u) {
  if (i.kind === "linear") {
    let R = i.angle;
    if (i.corner) {
      const te = Math.atan2(u, s);
      R = { tr: te, br: Math.PI - te, bl: Math.PI + te, tl: -te }[i.corner] ?? te;
    }
    const C = Math.sin(R), E = Math.cos(R), _ = Math.abs(s * C) + Math.abs(u * E), M = Hp(i.stops, _, i.repeating);
    if (!M) return;
    const B = (te) => s / 2 + C * _ * (te - 0.5), D = (te) => u / 2 - E * _ * (te - 0.5), U = a.createLinearGradient(B(M.from), D(M.from), B(M.to), D(M.to));
    for (const [te, J] of M.stops) U.addColorStop(te, J);
    a.fillStyle = U, a.fillRect(0, 0, s, u);
    return;
  }
  const [c, f] = ih(i.at, s, u), d = [Math.abs(c), Math.abs(s - c)], m = [Math.abs(f), Math.abs(u - f)], g = i.extent.startsWith("closest") ? Math.min : Math.max;
  let p = g(...d), b = g(...m);
  if (i.size.length ? (p = Wr(i.size[0], s), b = i.size[1] ? Wr(i.size[1], u) : p) : i.circle ? p = b = i.extent.endsWith("corner") ? Math.hypot(p, b) : g(p, b) : i.extent.endsWith("corner") && (p *= Math.SQRT2, b *= Math.SQRT2), p < 0.01 || b < 0.01) return;
  const v = Hp(i.stops, p, i.repeating, Math.hypot(Math.max(...d) / p, Math.max(...m) / b));
  if (!v) return;
  const w = Math.max(0, p * v.from), z = a.createRadialGradient(0, 0, w, 0, 0, Math.max(p * v.to, w + 1e-3));
  for (const [R, C] of v.stops) z.addColorStop(R, C);
  a.save(), a.translate(c, f), a.scale(1, b / p), a.fillStyle = z, a.fillRect(-c, -f * p / b, s, u * p / b), a.restore();
}
function ox(a, i, s, u, c) {
  const f = lx(i), d = wi(i.backgroundSize, ","), m = wi(i.backgroundPosition, ","), g = wi(i.backgroundRepeat, ",");
  for (let p = f.length - 1; p >= 0; p--) {
    const b = f[p];
    if (!b) continue;
    let v = null, w = s.w, z = s.h;
    if (b.kind === "url") {
      if (v = Gv(b.src), !oh(v, c) || !Zo(v)) continue;
      w = v.naturalWidth, z = v.naturalHeight;
    }
    const R = d[p % d.length] ?? "auto";
    if (R === "cover" || R === "contain") {
      const F = (R === "cover" ? Math.max : Math.min)(s.w / w, s.h / z);
      w *= F, z *= F;
    } else {
      const [F = "auto", P = "auto"] = wi(R, " "), V = w / z;
      F !== "auto" && (w = Wr(F, s.w)), P !== "auto" && (z = Wr(P, s.h)), v && F !== "auto" && P === "auto" && (z = w / V), v && F === "auto" && P !== "auto" && (w = z * V);
    }
    if (!(w >= 0.5 && z >= 0.5)) continue;
    const [C, E] = ih(m[p % m.length] ?? "0% 0%", s.w - w, s.h - z), _ = g[p % g.length] ?? "repeat", [M, B = M] = _.split(" "), D = _ !== "repeat-y" && M !== "no-repeat", U = _ !== "repeat-x" && B !== "no-repeat", te = s.x + C, J = s.y + E, G = D ? Math.floor((u.x - te) / w) : 0, pe = D ? Math.floor((u.x + u.w - te - 0.01) / w) : 0, Ee = U ? Math.floor((u.y - J) / z) : 0, ee = U ? Math.floor((u.y + u.h - J - 0.01) / z) : 0;
    if (!((pe - G + 1) * (ee - Ee + 1) > 400))
      try {
        for (let F = Ee; F <= ee; F++)
          for (let P = G; P <= pe; P++)
            a.save(), a.translate(te + P * w, J + F * z), v ? a.drawImage(v, 0, 0, w, z) : ix(a, b, w, z), a.restore();
      } catch {
        a.restore();
      }
  }
}
function rx(a, i, s, u, c, f, d, m) {
  const g = i.textContent ?? "";
  let p = g.replace(/\s+/g, " ").trim();
  if (!p) return;
  m.selectNodeContents(i);
  const b = [...m.getClientRects()].filter((B) => B.width > 0.5);
  if (!b.some(d)) return;
  const v = s.textTransform;
  v === "uppercase" ? p = p.toLocaleUpperCase(f) : v === "lowercase" ? p = p.toLocaleLowerCase(f) : v === "capitalize" && (p = p.replace(/(^|\s)(\S)/g, (B, D, U) => D + U.toUpperCase()));
  const w = s.direction === "rtl";
  a.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`, "letterSpacing" in a && (a.letterSpacing = s.letterSpacing === "normal" ? "0px" : s.letterSpacing), a.direction = w ? "rtl" : "ltr", a.textAlign = "left", a.fillStyle = s.color, a.textBaseline = "alphabetic";
  const z = a.measureText("Hgİş"), R = z.fontBoundingBoxAscent, C = z.fontBoundingBoxDescent, E = a.measureText(" ").width, _ = p.split(" ");
  let M = 0;
  b.forEach((B, D) => {
    let U = "";
    if (D === b.length - 1) U = _.slice(M).join(" ");
    else
      for (; M < _.length; ) {
        const G = U ? `${U} ${_[M]}` : _[M];
        if (U && a.measureText(G).width > B.width + 1) break;
        U = G, M++;
      }
    if (!U || !d(B)) return;
    const te = D === 0 && !w && /^\s/.test(g) && B.width - a.measureText(U).width > E * 0.5 ? E : 0, J = B.top - c + (B.height - (R + C)) / 2 + R;
    a.fillText(U, B.left - u + te, J);
  });
}
let Yl;
function sx(a, i, s, u) {
  const c = a.getTransform(), f = c.a, d = c.d, m = Math.max(0, Math.floor(i.x * f + c.e)), g = Math.max(0, Math.floor(i.y * d + c.f)), p = Math.min(a.canvas.width, Math.ceil((i.x + i.w) * f + c.e)) - m, b = Math.min(a.canvas.height, Math.ceil((i.y + i.h) * d + c.f)) - g;
  if (p < 1 || b < 1) return;
  const v = Math.ceil(u * f * 3);
  Yl ?? (Yl = document.createElement("canvas")), Yl.width = p + 2 * v, Yl.height = b + 2 * v;
  const w = Yl.getContext("2d");
  w && (w.imageSmoothingEnabled = !1, w.drawImage(a.canvas, m, g, p, b, v, v, p, b), w.drawImage(Yl, v, v, 1, b, 0, v, v, b), w.drawImage(Yl, v + p - 1, v, 1, b, v + p, v, v, b), w.drawImage(Yl, 0, v, p + 2 * v, 1, 0, 0, p + 2 * v, v), w.drawImage(Yl, 0, v + b - 1, p + 2 * v, 1, 0, v + b, p + 2 * v, v), a.save(), a.beginPath(), a.roundRect(i.x, i.y, i.w, i.h, s), a.clip(), a.setTransform(1, 0, 0, 1, 0, 0), a.globalAlpha = 1, a.clearRect(m, g, p, b), a.filter = `blur(${u * f}px)`, a.drawImage(Yl, m - v, g - v), a.restore());
}
function ux(a, i) {
  const s = a.position !== "static", u = (s || i) && a.zIndex !== "auto" && parseInt(a.zIndex, 10) || 0;
  return u ? [u < 0 ? 0 : 3, u] : [s || a.opacity !== "1" || a.transform !== "none" || a.filter !== "none" || a.isolation === "isolate" || (a.backdropFilter || "none") !== "none" ? 2 : 1, 0];
}
function cx(a, i) {
  if (!a || a === "none") return null;
  const s = /^path\((?:[a-z-]+\s*,\s*)?["'](.*)["']\)$/s.exec(a);
  if (s) {
    const C = new Path2D();
    return C.addPath(new Path2D(s[1]), new DOMMatrix().translate(i.x, i.y)), C;
  }
  const u = /^inset\((.*)\)$/s.exec(a);
  if (!u) return null;
  const [c, f = ""] = u[1].split(/\s+round\s+/), d = (C, E) => C.endsWith("%") ? parseFloat(C) / 100 * E : parseFloat(C) || 0, m = c.trim().split(/\s+/), g = d(m[0], i.h), p = d(m[1] ?? m[0], i.w), b = d(m[2] ?? m[0], i.h), v = d(m[3] ?? m[1] ?? m[0], i.w), w = Math.max(0, i.w - v - p), z = Math.max(0, i.h - g - b), R = new Path2D();
  return R.roundRect(i.x + v, i.y + g, w, z, Math.min(f ? d(f.trim().split(/\s+/)[0], Math.min(w, z)) : 0, w / 2, z / 2)), R;
}
const jp = (a) => a.width <= 0 || a.height <= 0 || a.width <= 1 && a.height <= 1;
let jr;
function fx(a) {
  if ((jr == null ? void 0 : jr.of) === a) return jr.is;
  let i;
  try {
    i = Intl.getCanonicalLocales(a)[0];
  } catch {
  }
  return jr = { of: a, is: i }, i;
}
function Zu(a, i, s) {
  const { origin: u, region: c, pinnedIn: f, skip: d, onStale: m, cacheKey: g = document.documentElement.className, found: p } = s, b = u.left, v = u.top, w = [], z = (M) => !c || M.right > c.left && M.left < c.right && M.bottom > c.top && M.top < c.bottom, R = fx(document.documentElement.lang), C = document.createRange(), E = (M, B, D = !1, U = getComputedStyle(M), te) => {
    if (d != null && d(M) || U.display === "none" || U.visibility === "hidden") return;
    const J = B * Number(U.opacity);
    if (J < 0.01) return;
    if (!D && M !== i && (U.position === "fixed" || U.position === "sticky")) {
      w.push({ element: M, opacity: B }), p == null || p.pinned.push(M);
      return;
    }
    const G = () => {
      const F = /flex|grid/.test(U.display), P = [];
      for (const V of M.childNodes) {
        if (!(V instanceof Element)) {
          P.push({ node: V, childStyle: null, layer: 1, z: 0 });
          continue;
        }
        const ne = getComputedStyle(V);
        let L;
        if (ne.position !== "fixed" && ne.position !== "sticky" && ne.display !== "contents" && (L = V.getBoundingClientRect(), jp(L) || !z(L)))
          continue;
        const [Y, ae] = ux(ne, F);
        P.push({ node: V, childStyle: ne, layer: Y, z: ae, rect: L });
      }
      P.sort((V, ne) => V.layer - ne.layer || V.z - ne.z);
      for (const { node: V, childStyle: ne, rect: L } of P)
        ne ? E(V, J, !1, ne, L) : V.nodeType === Node.TEXT_NODE && (a.globalAlpha = J, rx(a, V, U, b, v, R, z, C));
    };
    if (U.display === "contents") {
      G();
      return;
    }
    const pe = te ?? M.getBoundingClientRect();
    if (jp(pe) || !z(pe)) return;
    if (p) {
      if (D) p.touched = !0;
      else if (!p.loose) {
        const F = M.style;
        p.loose = U.animationName !== "none" || U.backgroundImage !== "none" && U.backgroundAttachment.includes("fixed") || !!F && !!(F.transform || F.translate || F.rotate || F.scale);
      }
    }
    const Ee = { x: pe.left - b, y: pe.top - v, w: pe.width, h: pe.height }, ee = cx(U.clipPath, Ee);
    ee && (a.save(), a.clip(ee));
    try {
      _(M, U, pe, Ee, J, G);
    } finally {
      ee && a.restore();
    }
  }, _ = (M, B, D, U, te, J) => {
    const G = Math.min(parseFloat(B.borderTopLeftRadius) || 0, D.width / 2, D.height / 2), pe = /blur\(([\d.]+)px\)/.exec(B.backdropFilter);
    pe && sx(a, U, G, Number(pe[1])), a.globalAlpha = te;
    const Ee = B.backgroundClip !== "text";
    if (Ee && Zr(B.backgroundColor) && (a.beginPath(), a.roundRect(U.x, U.y, U.w, U.h, G), a.fillStyle = B.backgroundColor, a.fill()), Ee && B.backgroundImage !== "none") {
      const P = { ...U };
      c && (P.x = Math.max(U.x, c.left - b), P.y = Math.max(U.y, c.top - v), P.w = Math.min(U.x + U.w, c.right - b) - P.x, P.h = Math.min(U.y + U.h, c.bottom - v) - P.y);
      const V = B.backgroundAttachment.includes("fixed") ? { x: -b, y: -v, w: innerWidth, h: innerHeight } : U;
      a.save(), a.beginPath(), a.roundRect(U.x, U.y, U.w, U.h, G), a.clip(), ox(a, B, V, P, m), a.restore();
    }
    const ee = parseFloat(B.borderTopWidth) || 0;
    if (ee > 0 && B.borderTopStyle !== "none" && Zr(B.borderTopColor) && (a.beginPath(), a.roundRect(U.x + ee / 2, U.y + ee / 2, U.w - ee, U.h - ee, Math.max(0, G - ee / 2)), a.lineWidth = ee, a.strokeStyle = B.borderTopColor, a.setLineDash(B.borderTopStyle === "dashed" ? [4, 3] : []), a.stroke(), a.setLineDash([])), M instanceof SVGSVGElement) {
      nx(a, M, B.color, U, m, g);
      return;
    }
    if (M instanceof HTMLCanvasElement) {
      M.width && M.height && Zo(M) && a.drawImage(M, U.x, U.y, U.w, U.h);
      return;
    }
    if (M instanceof HTMLImageElement) {
      const P = M.currentSrc || M.src;
      if (!P) return;
      const V = M.complete && M.naturalWidth && Zo(M, P) ? M : Gv(P);
      oh(V, m) && Zo(V, P) && Dp(a, V, V.naturalWidth, V.naturalHeight, U, G, B);
      return;
    }
    if (M instanceof HTMLVideoElement) {
      M.readyState >= 2 && M.videoWidth && Zo(M, M.currentSrc) && Dp(a, M, M.videoWidth, M.videoHeight, U, G, B);
      return;
    }
    const F = M !== i && B.overflow !== "visible" && M !== document.body && M !== document.documentElement;
    F && (a.save(), a.beginPath(), a.roundRect(U.x, U.y, U.w, U.h, G), a.clip()), J(), F && a.restore();
  };
  E(i, 1);
  for (let M = 0; M < w.length; M++) {
    if (f) {
      const B = w[M].element.getBoundingClientRect();
      if (!(B.right > f.left && B.left < f.right && B.bottom > f.top && B.top < f.bottom)) continue;
    }
    E(w[M].element, w[M].opacity, !0);
  }
  a.globalAlpha = 1;
}
function Xv(a, i, s, u, c) {
  Zu(a, i, {
    ...c,
    origin: s,
    region: { left: s.left - u, top: s.top - u, right: s.left + s.width + u, bottom: s.top + s.height + u }
  });
}
function aa(a, i, { omega: s, zeta: u }, c) {
  const f = a.x - i;
  if (u > 0.9995) {
    const g = a.v + s * f, p = Math.exp(-s * c);
    a.x = i + (f + g * c) * p, a.v = (a.v - s * g * c) * p;
  } else {
    const g = s * Math.sqrt(1 - u * u), p = (a.v + u * s * f) / g, b = Math.exp(-u * s * c), v = Math.cos(g * c), w = Math.sin(g * c), z = (f * v + p * w) * b;
    a.x = i + z, a.v = b * g * (p * v - f * w) - u * s * z;
  }
  const d = Math.max(1, Math.abs(i)), m = Math.abs(a.x - i) < 5e-4 * d && Math.abs(a.v) < 5e-3 * d;
  return m && (a.x = i, a.v = 0), !m;
}
const Kr = {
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
}, Ht = {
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
}, Gd = { ...Kr, reach: 0.7, spread: 0.7, riseSpeed: 24, coverUntil: 0.5 }, dx = { hold: 0.05, riseSpeed: 90, fadeSpeed: 11, spreadSpeed: 10 };
({ ...Kr });
({ ...Gd });
const Sl = {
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
}, Ca = {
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
}, bn = {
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
}, Si = {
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
function Yv(a) {
  return Math.min(Math.max(Si.reach * a, Si.reachMin), Math.max(Si.reachMin, Si.reachMax));
}
const El = {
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
}, Sd = /* @__PURE__ */ new WeakSet(), hx = `[data-glass-tempo=quick]{--glass-swap-time:.25s;--glass-swap-ease:cubic-bezier(0.23,1,0.32,1);--glass-letter-time:.25s;--glass-letter-ease:cubic-bezier(0.23,1,0.32,1)}
[data-glass-tempo=default]{--glass-swap-time:.38s;--glass-swap-ease:cubic-bezier(.2,.8,.2,1);--glass-letter-time:.4s;--glass-letter-ease:ease-out}`;
function qp(a, i, s = 0.55) {
  return i > 0 ? Math.sign(a) * i * (1 - 1 / (Math.abs(a) * s / i + 1)) : 0;
}
const en = (a, i, s) => a + (i - a) * s, Ce = (a, i = 0, s = 1) => Math.max(i, Math.min(s, a)), Tl = (a, i, s) => {
  const u = Ce((s - a) / (i - a));
  return u * u * (3 - 2 * u);
}, Go = (a, i, s) => [en(a[0], i[0], s), en(a[1], i[1], s), en(a[2], i[2], s)], mx = (a) => `rgb(${Math.round(a[0] * 255)} ${Math.round(a[1] * 255)} ${Math.round(a[2] * 255)})`, gx = (a) => !!a && a !== "transparent" && !/rgba\(.*,\s*0\)$/.test(a) && !/\/\s*0\)$/.test(a);
function Ku(a) {
  for (let i = a; i; i = i.parentElement) {
    const s = getComputedStyle(i).backgroundColor;
    if (gx(s)) return s;
  }
  return getComputedStyle(document.documentElement).colorScheme.includes("dark") ? "black" : "white";
}
const Fr = 120, Gp = ["uDrops[0]", "uDrops[1]", "uDrops[2]", "uDrops[3]"], px = `#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`, vx = `#version 300 es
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
function bx() {
  const a = document.createElement("canvas"), i = a.getContext("webgl2", { alpha: !0, premultipliedAlpha: !0, antialias: !1 });
  if (!i) return null;
  const s = (x, S) => {
    const Z = i.createShader(x);
    return Z ? (i.shaderSource(Z, S), i.compileShader(Z), Z) : null;
  }, u = s(i.VERTEX_SHADER, px), c = s(i.FRAGMENT_SHADER, vx), f = i.createProgram();
  if (!u || !c || !f) return null;
  if (i.attachShader(f, u), i.attachShader(f, c), i.linkProgram(f), !i.getProgramParameter(f, i.LINK_STATUS)) {
    for (const x of [u, c]) i.getShaderParameter(x, i.COMPILE_STATUS) || console.warn("[liquid-glass] shader failed to compile", i.getShaderInfoLog(x));
    return null;
  }
  i.useProgram(f), i.bindBuffer(i.ARRAY_BUFFER, i.createBuffer()), i.bufferData(i.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), i.STATIC_DRAW);
  const d = i.getAttribLocation(f, "a");
  i.enableVertexAttribArray(d), i.vertexAttribPointer(d, 2, i.FLOAT, !1, 0, 0);
  const m = () => {
    const x = document.createElement("canvas");
    return { canvas: x, ctx: x.getContext("2d") };
  }, g = (x) => {
    i.texParameteri(i.TEXTURE_2D, i.TEXTURE_WRAP_S, i.CLAMP_TO_EDGE), i.texParameteri(i.TEXTURE_2D, i.TEXTURE_WRAP_T, i.CLAMP_TO_EDGE), i.texParameteri(i.TEXTURE_2D, i.TEXTURE_MAG_FILTER, i.LINEAR), i.texParameteri(i.TEXTURE_2D, i.TEXTURE_MIN_FILTER, x ? i.LINEAR_MIPMAP_LINEAR : i.LINEAR);
  }, p = (x) => {
    const S = i.createTexture();
    return i.bindTexture(i.TEXTURE_2D, S), i.texImage2D(i.TEXTURE_2D, 0, i.RGBA, 1, 1, 0, i.RGBA, i.UNSIGNED_BYTE, new Uint8Array(4)), g(x), x && i.generateMipmap(i.TEXTURE_2D), S;
  }, b = m(), v = (x, S, Z, K) => {
    const O = S.width, I = S.height;
    if (!x.tex || x.w !== O || x.h !== I ? (x.tex && i.deleteTexture(x.tex), x.tex = i.createTexture(), i.bindTexture(i.TEXTURE_2D, x.tex), g(Z), i.texStorage2D(i.TEXTURE_2D, Z ? Math.floor(Math.log2(Math.max(O, I))) + 1 : 1, i.RGBA8, O, I), x.w = O, x.h = I, K = null) : i.bindTexture(i.TEXTURE_2D, x.tex), K && b.ctx) {
      const ie = Math.min(O, Math.max(b.canvas.width, K.w)), de = Math.min(I, Math.max(b.canvas.height, K.h));
      (b.canvas.width !== ie || b.canvas.height !== de) && (b.canvas.width = ie, b.canvas.height = de), K = { x: Math.min(K.x, O - ie), y: Math.min(K.y, I - de), w: ie, h: de };
      const ve = b.ctx;
      ve.globalCompositeOperation = "copy", ve.imageSmoothingEnabled = !1, ve.drawImage(S, K.x, K.y, K.w, K.h, 0, 0, K.w, K.h), i.texSubImage2D(i.TEXTURE_2D, 0, K.x, I - K.y - K.h, i.RGBA, i.UNSIGNED_BYTE, b.canvas);
    } else
      K = null, i.texSubImage2D(i.TEXTURE_2D, 0, 0, 0, i.RGBA, i.UNSIGNED_BYTE, S);
    return Z && i.generateMipmap(i.TEXTURE_2D), K ?? null;
  }, w = m(), z = m();
  if (!w.ctx || !z.ctx) return null;
  const R = 12, C = /* @__PURE__ */ new Map();
  let E = 0;
  const _ = (x, S) => {
    const Z = m();
    return Z.canvas.width = x, Z.canvas.height = S, Z;
  }, M = (x, S, Z, K) => {
    const O = `${x}x${S}|${Z}x${K}`;
    let I = C.get(O);
    if (!I) {
      if (C.size >= R) {
        let ie = "", de = 1 / 0;
        for (const [ye, we] of C) we.used < de && ([ie, de] = [ye, we.used]);
        const ve = C.get(ie);
        for (const ye of ve ? [ve.back, ve.front] : []) ye && (ye.canvas.width = ye.canvas.height = 0);
        C.delete(ie);
      }
      C.set(O, I = { back: _(x, S), front: null, used: 0 });
    }
    return Z && !I.front && (I.front = _(Z, K)), I.used = ++E, I;
  }, B = { most: 2 }, D = (x, S) => {
    var O, I;
    const Z = x.refraction;
    if (!Z || (O = x.blob) != null && O.material || Ce(Z.blurMix ?? 1) < 1) return 0;
    const K = Math.max(0, Z.blur ?? 0) * Math.min(1, Math.max(0.05, ((I = x.tune) == null ? void 0 : I.frostEdge) ?? 1)) * S;
    return K > 0 ? Ce(Math.floor(Math.log2(K * 0.8) - 0.5), 0, B.most) : 0;
  }, U = /* @__PURE__ */ new Map(), te = m();
  if (!te.ctx) return null;
  const J = [], G = /* @__PURE__ */ new Map(), pe = 0.5, Ee = 400, ee = 2e3;
  let F = !1, P = !1;
  const V = { back: p(!0), front: p(!1) };
  i.activeTexture(i.TEXTURE3), i.bindTexture(i.TEXTURE_2D, V.front), i.activeTexture(i.TEXTURE0);
  const ne = 120;
  i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL, !0), i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !0), i.uniform1i(i.getUniformLocation(f, "uBack"), 0), i.uniform1i(i.getUniformLocation(f, "uFront"), 1), i.uniform1i(i.getUniformLocation(f, "uAround"), 2);
  const L = { area: 15e4, sigma: 5, texel: 2.5, most: 3 };
  i.uniform1i(i.getUniformLocation(f, "uFrostPic"), 3);
  const Y = i.getUniformLocation(f, "uFrostPass");
  let ae = 0;
  const oe = { tex: null, fbo: null, w: 0, h: 0, broken: !1 }, re = (x, S) => {
    if (oe.broken) return !1;
    if (oe.tex && oe.w >= x && oe.h >= S) return !0;
    const Z = Math.max(oe.w, x), K = Math.max(oe.h, S);
    return oe.tex && i.deleteTexture(oe.tex), oe.tex = i.createTexture(), i.activeTexture(i.TEXTURE3), i.bindTexture(i.TEXTURE_2D, oe.tex), g(!1), i.texStorage2D(i.TEXTURE_2D, 1, i.RGBA8, Z, K), oe.fbo ?? (oe.fbo = i.createFramebuffer()), i.bindFramebuffer(i.FRAMEBUFFER, oe.fbo), i.framebufferTexture2D(i.FRAMEBUFFER, i.COLOR_ATTACHMENT0, i.TEXTURE_2D, oe.tex, 0), oe.broken = i.checkFramebufferStatus(i.FRAMEBUFFER) !== i.FRAMEBUFFER_COMPLETE, i.bindFramebuffer(i.FRAMEBUFFER, null), oe.w = Z, oe.h = K, !oe.broken;
  }, Qe = /* @__PURE__ */ new Map(), Ze = (x) => (Qe.has(x) || Qe.set(x, i.getUniformLocation(f, x)), Qe.get(x) ?? null), Se = [], T = [], W = [], N = (x, S, Z, K, O) => {
    T.push(x), W.push(Z === void 0 ? 1 : K === void 0 ? 2 : O === void 0 ? 3 : 4), Se.push(S, Z ?? 0, K ?? 0, O ?? 0);
  }, me = /* @__PURE__ */ new Map(), Me = () => {
    for (let x = 0; x < T.length; x++) {
      const S = x * 4, Z = Se[S], K = Se[S + 1], O = Se[S + 2], I = Se[S + 3];
      let ie = me.get(T[x]);
      if (ie && ie[0] === Z && ie[1] === K && ie[2] === O && ie[3] === I) continue;
      ie ? [ie[0], ie[1], ie[2], ie[3]] = [Z, K, O, I] : me.set(T[x], ie = [Z, K, O, I]);
      const de = Ze(T[x]);
      W[x] === 1 ? i.uniform1f(de, Z) : W[x] === 2 ? i.uniform2f(de, Z, K) : W[x] === 3 ? i.uniform3f(de, Z, K, O) : i.uniform4f(de, Z, K, O, I);
    }
  }, Te = /* @__PURE__ */ new WeakMap(), Ne = /* @__PURE__ */ new Set(), he = window.matchMedia("(prefers-reduced-motion: reduce)");
  let Re = !1;
  const At = document.createElement("canvas");
  At.width = At.height = 1;
  const fe = At.getContext("2d", { willReadFrequently: !0 }), Jt = /^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|black|white|transparent)$/i, Rt = /* @__PURE__ */ new Map(), St = (x) => {
    if (!fe) return [1, 1, 1, 1];
    const S = Jt.test(x) && !/currentcolor/i.test(x), Z = S ? Rt.get(x) : void 0;
    if (Z) return [Z[0], Z[1], Z[2], Z[3]];
    const K = document.createElement("span");
    K.style.color = x, document.body.appendChild(K);
    const O = getComputedStyle(K).color;
    K.remove(), fe.clearRect(0, 0, 1, 1), fe.fillStyle = O, fe.fillRect(0, 0, 1, 1);
    const [I, ie, de, ve] = fe.getImageData(0, 0, 1, 1).data;
    return S && (Rt.size > 400 && Rt.clear(), Rt.set(x, [I / 255, ie / 255, de / 255, ve / 255])), [I / 255, ie / 255, de / 255, ve / 255];
  }, He = { x: 0, y: 0, active: !1, moved: !1, mix: 0 }, Pe = { x: 0, y: 0, over: null, id: -1 }, it = /* @__PURE__ */ new Map();
  let be = !1;
  const je = (x) => x.canvas.parentElement, Be = (x) => !!x.blob && Math.abs(Pe.x - (x.sx - x.bodyX + x.blob.x)) <= x.blob.hx && Math.abs(Pe.y - (x.sy + x.blob.y)) <= x.blob.hy, Le = (x, S) => {
    if ((Math.abs(Pe.x - S.sx) > S.hx || Math.abs(Pe.y - S.sy) > S.hy) && !Be(S)) return !1;
    if (S.free) return !0;
    const Z = je(x);
    return !!Z && Pe.over instanceof Node && Z.contains(Pe.over) && !Z.matches(':disabled, [data-disabled], [aria-disabled="true"]');
  }, tt = (x) => {
    const S = je(x);
    for (const [Z, K] of it) {
      const O = je(Z);
      if (Z !== x && !K.free && Z.visible && S && O && O !== S && S.contains(O) && Le(Z, K)) return !1;
    }
    return !0;
  }, st = (x, S, Z) => {
    const K = it.get(x);
    if (!K) return !1;
    const O = K.press || K.key, I = O ? Sl.press : 0;
    if (Z) {
      const ie = K.glow.x !== I;
      return K.glow.x = I, K.glow.v = 0, ie;
    }
    return aa(K.glow, I, O ? { omega: 2 * Math.PI / Math.max(Sl.rise, 0.01), zeta: Ce(1 - Sl.riseBounce, 0.05, 1) } : { omega: 2 * Math.PI / Math.max(Sl.fade, 0.01), zeta: 1 }, S);
  }, ut = ":is([role=option],[role=menuitem],[data-glass-item],[data-glass-pick])", Et = /* @__PURE__ */ new Map(), ot = (x, S = !1) => {
    if (S) return { ...ot(x), ...dx };
    if (x <= 0) return Kr;
    if (x >= 1) return Gd;
    const Z = { ...Kr };
    for (const K of Object.keys(Z)) Z[K] = en(Kr[K], Gd[K], x);
    return Z;
  }, Ot = (x, S, Z, K, O, I = !1, ie = !1) => {
    const de = je(x);
    if (!de) return null;
    let ve = Et.get(x);
    ve || Et.set(x, ve = { glow: { x: 0, v: 0 }, spread: { x: 0, v: 0 }, x: 0, y: 0, hold: 0, level: 0, small: 0, height: 0, by: -1, key: !1, choice: !1, halo: !1, brief: !1 });
    const ye = de.getBoundingClientRect();
    ve.glow.x < 0.08 && (ve.spread.x = ve.spread.v = 0), ve.x = S === void 0 ? 0 : Ce(S - (ye.left + ye.width / 2), -ye.width / 2, ye.width / 2), ve.y = Z === void 0 ? 0 : Ce(Z - (ye.top + ye.height / 2), -ye.height / 2, ye.height / 2), ve.choice = !!K, ve.halo = I, ve.brief = ie, ve.height = (K ?? O ?? de).offsetHeight, ve.small = K ? 0 : 1 - Tl(2, 2.4, (O ?? de).offsetWidth / Math.max(ve.height, 1));
    const we = ot(ve.small, ve.brief);
    return ve.level = Math.min(Math.max(ve.glow.x, 0) + (K ? we.select : 1), we.stack), ve.hold = we.hold, xt(), ve;
  }, Bt = (x, S, Z) => {
    const K = Et.get(x);
    if (!K) return !1;
    if (Z) {
      const ye = K.glow.x !== 0;
      return K.glow.x = K.glow.v = K.spread.x = K.spread.v = K.hold = 0, ye;
    }
    const O = K.by !== -1 || K.key || K.hold > 0, I = K.hold > 0;
    K.hold = Math.max(0, K.hold - S);
    const ie = ot(K.small, K.brief), de = aa(K.glow, O ? K.level : 0, { omega: O ? ie.riseSpeed : ie.fadeSpeed, zeta: 1 }, S), ve = aa(K.spread, O || K.glow.x > 4e-3 ? 1 : 0, { omega: ie.spreadSpeed, zeta: 1 }, S);
    return I || de || ve && K.glow.x > 4e-3;
  }, sn = (x) => {
    const S = Et.get(x);
    if (!S || S.glow.x <= 4e-3) return;
    const Z = ot(S.small, S.brief), K = Math.max(0.5, x.grow ?? 1), O = Ce(S.spread.x), I = S.choice ? Z.selectReach + Z.selectSpread * O : Z.reach + Z.spread * O;
    return { x: S.x / K, y: S.y / K, r: S.height * I, amount: Math.max(0, S.glow.x) * Z.amount, blob: 1, halo: S.halo ? { around: "body", amount: Z.halo } : void 0 };
  }, tn = /* @__PURE__ */ new Map(), kn = (x) => {
    let S = tn.get(x);
    return S || tn.set(x, S = { x: { x: 0, v: 0 }, y: { x: 0, v: 0 }, by: null, driftX: 0, driftY: 0, own: null, moved: "", scaled: "" }), S;
  }, Mn = (x, S) => {
    const Z = x.getBoundingClientRect();
    return { x: Z.left + Z.width / 2 - S.x.x, y: Z.top + Z.height / 2 - S.y.x };
  }, yn = (x, S) => {
    S.by = null, x.held = !1;
  }, Hn = (x, S, Z) => {
    const K = tn.get(x);
    if (!K && x.grow === void 0) return !1;
    const O = je(x);
    if (!O) return !1;
    const I = K ?? kn(x);
    I.by && x.pull !== !0 && yn(x, I);
    let ie = 1, de = 1, ve = !1;
    if (Z)
      I.x.x = I.x.v = I.y.x = I.y.v = I.driftX = I.driftY = 0;
    else if (I.by || I.x.x !== 0 || I.y.x !== 0 || I.x.v !== 0 || I.y.v !== 0 || I.driftX !== 0 || I.driftY !== 0) {
      const pn = Math.max(O.offsetWidth, 1), Xt = Math.max(O.offsetHeight, 1), An = Math.max(pn, Xt), ln = An <= bn.smallUntil;
      let Xn = 0, za = 0;
      const ct = I.by;
      if (ct) {
        const wt = Mn(O, I), Ke = ln ? ct.nowX - ct.x - (wt.x - ct.cx) : ct.nowX - Ce(ct.nowX, wt.x - pn / 2, wt.x + pn / 2), Fe = ln ? ct.nowY - ct.y - (wt.y - ct.cy) : ct.nowY - Ce(ct.nowY, wt.y - Xt / 2, wt.y + Xt / 2), nt = ln ? bn.smallReach + bn.smallReachPerPx * An : Math.min(bn.reachMax, bn.reach + bn.reachPerPx * An);
        Xn = qp(Ke, nt, bn.resistance), za = qp(Fe, nt, bn.resistance), S > 0 && (I.driftX += ((wt.x - ct.lastX) / S - I.driftX) * Math.min(1, S * bn.driftIn), I.driftY += ((wt.y - ct.lastY) / S - I.driftY) * Math.min(1, S * bn.driftIn)), ct.lastX = wt.x, ct.lastY = wt.y;
      } else
        I.driftX = Math.abs(I.driftX) < 1 ? 0 : I.driftX * Math.exp(-S * bn.driftOut), I.driftY = Math.abs(I.driftY) < 1 ? 0 : I.driftY * Math.exp(-S * bn.driftOut);
      const at = ct ? { omega: 2 * Math.PI / (bn.follow + bn.followPerPx * ct.size), zeta: 1 } : { omega: 2 * Math.PI / bn.release, zeta: 1 - bn.releaseBounce }, _t = aa(I.x, Xn, at, S), Yt = aa(I.y, za, at, S), Vt = ln ? bn.smallStretchMax : bn.stretchMax, un = (wt, Ke, Fe) => Math.min(Vt, bn.stretch * Math.abs(wt.x) / Ke + bn.stretchPerSpeed * Math.abs(wt.v) + bn.stretchPerDrift * Math.abs(Fe)), Dt = un(I.x, pn, I.driftX), xn = un(I.y, Xt, I.driftY);
      ie = (1 + Dt) / Math.sqrt(1 + xn), de = (1 + xn) / Math.sqrt(1 + Dt), ve = !!ct || _t || Yt || I.driftX !== 0 || I.driftY !== 0;
    }
    const ye = Math.abs(I.x.x) > 0.01 || Math.abs(I.y.x) > 0.01, we = `${I.x.x.toFixed(3)}px`, Ae = `${I.y.x.toFixed(3)}px`, _e = ye ? I.own ? `calc(${I.own[0]} + ${we}) calc(${I.own[1] ?? "0px"} + ${Ae})` : `${we} ${Ae}` : "", Xe = x.grow ?? 1, $e = Math.abs(ie - 1) < 1e-4 && Math.abs(de - 1) < 1e-4, nn = $e ? Xe === 1 ? "" : Xe.toFixed(4) : `${(Xe * ie).toFixed(5)} ${(Xe * de).toFixed(5)}`;
    (_e !== I.moved || nn !== I.scaled) && (ve = !0), _e !== I.moved && (O.style.translate = I.moved = _e), nn !== I.scaled && (O.style.scale = I.scaled = nn);
    const xe = x.pulled ?? (x.pulled = { x: 0, y: 0, sx: 1, sy: 1 });
    return xe.x = ye ? I.x.x : 0, xe.y = ye ? I.y.x : 0, xe.sx = $e ? 1 : ie, xe.sy = $e ? 1 : de, ve;
  }, ce = (x) => {
    const S = He.x - x.screenX, Z = He.y - x.screenY, K = Math.hypot(S, Z), O = x.cursorLight ? He.mix : 0;
    return { aim: O > 0 && K > 0.5 ? Math.round(Math.atan2(Z, S) * (360 / Math.PI)) * Math.PI / 360 : -Math.PI / 2, mix: O };
  }, qe = (x, S) => {
    const Z = S.pointerLight !== !1 ? Ce(x.glow.x) : 0;
    if (Z <= 0) return null;
    const K = 0.2126 * S.surface[0] + 0.7152 * S.surface[1] + 0.0722 * S.surface[2], O = x.onBlob && x.blob ? Math.max(x.blob.hx, x.blob.hy) : Math.max(S.hx, S.hy), I = Ce(Sl.size * 2 * O, Sl.sizeMin, Math.max(Sl.sizeMin, Sl.sizeMax));
    return [x.x, x.y, I, Z * Ce(en(Sl.strengthDark, Sl.strength, Tl(0.25, 0.6, K)))];
  }, Ye = 4, ht = Array.from(
    { length: Ye },
    (x, S) => ["uNear", "uNearShape", "uNearTint", "uNearLine", "uNearLook", "uNearShade", "uNearMirror", "uNearGlow", "uNearLight"].map((Z) => `${Z}[${S}]`)
  ), jt = Array.from({ length: Ye }, (x, S) => `uNearPair[${S}]`), yt = ht[0].length * 4 + 2, rt = (x) => {
    var S;
    return x.refraction ? x.strength * Math.max(0, ((S = x.tune) == null ? void 0 : S.mirror) ?? 1) * Ce((1 - x.refraction.frost) / 0.4) : 0;
  }, We = (x) => {
    const S = x.reflection ? Ce(x.reflection.height * Ht.reach, Ht.reachMin, Math.max(Ht.reachMin, Ht.reachMax)) : 0;
    return { deep: Math.max(0.01, Ht.depth) * Math.max(1, Math.min(x.hx, x.hy, S || 1 / 0)), reach: rt(x) > 0 && x.reflection ? S : 0, soft: Math.max(0, Ht.soft) * S };
  }, Je = /* @__PURE__ */ new Map();
  let $t = /* @__PURE__ */ new Set(), fn = !1;
  const dn = (x, S) => {
    const Z = je(x);
    if (!Z || !S || S.width < 2 || S.height < 2) return null;
    const K = S.scale && S.scale > 0 ? S.scale : 1, O = Math.max(0, Math.min(S.radius, S.hx - 0.5, S.hy - 0.5)), I = S.refraction ? (S.band ?? 0) * S.unit : 0;
    return {
      v: x,
      m: S,
      host: Z,
      g: K,
      sx: S.screenX,
      sy: S.screenY,
      x: S.screenX + S.bodyX * K,
      y: S.screenY,
      hx: Math.max(S.hx, 0.5 * S.unit) * K,
      hy: Math.max(S.hy, 0.5 * S.unit) * K,
      r: O * K,
      fr: Math.min(Math.max(O, I), Math.max(0, Math.min(S.hx, S.hy) - 0.5)) * K,
      rest: Fr * S.unit * K,
      du: S.unit * K
    };
  }, Zn = (x, S, Z, K, O) => {
    const I = 1 / x.du, ie = S.m, de = ie.refraction, ve = ie.border ? Math.max(0, ie.borderWidth ?? 1) : 0, ye = ie.border ?? ie.color;
    O.push((S.x - x.sx) * I, (S.y - x.sy) * I, S.hx * I, S.hy * I), O.push(S.r * I, S.fr * I, Math.max(Z * I, 1e-3), Math.max(ie.bevel, 2) * S.du * I), O.push(ie.color[0], ie.color[1], ie.color[2], de ? Ce(de.frost) : 0), O.push(ye[0], ye[1], ye[2], ve > 0 ? Ce(ie.borderAlpha ?? 1) : 0), O.push(((de == null ? void 0 : de.refract) ?? 0) * S.du * I, de ? 1 : 0, ve * S.g * I, ce(ie).aim), O.push(ie.shadow * ie.strength, ie.shadowSoftness * S.du * I, ie.shadowOffset * S.du * I, S.du * I);
    const we = We(ie), Ae = rt(x.m);
    O.push(we.deep * S.g * I, we.reach * S.g * I, we.soft * S.g * I, Ae > 0 ? rt(ie) / Ae : 0);
    const _e = ie.glow ?? sn(S.v);
    _e ? O.push((S.sx + _e.x * S.g - x.sx) * I, (S.sy + _e.y * S.g - x.sy) * I, _e.r * S.g * I, Math.max(0, _e.amount)) : O.push(0, 0, 1, 0);
    const Xe = it.get(S.v), $e = Xe ? qe(Xe, ie) : null;
    $e ? O.push((S.sx + $e[0] * S.g - x.sx) * I, (S.sy + $e[1] * S.g - x.sy) * I, $e[2] * S.g * I, $e[3]) : O.push(0, 0, 1, 0), O.push(x.host.compareDocumentPosition(S.host) & Node.DOCUMENT_POSITION_FOLLOWING ? 1 : 0, K);
  }, Ie = (x) => {
    const S = [], Z = /* @__PURE__ */ new Set();
    for (const ie of Ne) {
      if (ie.button !== !0 || !ie.visible) continue;
      Z.add(ie);
      let de = x.get(ie);
      de === void 0 && x.set(ie, de = ie.lens(!1));
      const ve = dn(ie, de);
      ve && S.push(ve);
    }
    $t = Z;
    const K = /* @__PURE__ */ new Set(), O = /* @__PURE__ */ new Set(), I = /* @__PURE__ */ new Set();
    for (const ie of S) {
      const de = [];
      for (const _e of S) {
        if (_e === ie || ie.host.contains(_e.host) || _e.host.contains(ie.host)) continue;
        const Xe = Yv(Math.min(ie.rest, _e.rest));
        if (Xe <= 0) continue;
        const $e = Math.max(Math.abs(_e.x - ie.x) - ie.hx - _e.hx, Math.abs(_e.y - ie.y) - ie.hy - _e.hy), nn = Xe * (1 - Tl(0.5, 1, $e / Xe));
        nn > 0.05 && de.push({ b: _e, gap: $e, k: nn, join: (1 - Tl(Xe / 4, Xe / 2, $e)) * Ce(Si.light) });
      }
      de.sort((_e, Xe) => _e.gap - Xe.gap);
      const ve = [], ye = [];
      for (const { b: _e, k: Xe, join: $e } of de.slice(0, Ye))
        Zn(ie, _e, Xe, $e, ve), ye.push(_e.host);
      const we = Je.get(ie.v);
      (((we == null ? void 0 : we.length) ?? 0) !== ve.length || ve.some((_e, Xe) => _e !== we[Xe])) && K.add(ie.v), ve.length ? (Je.set(ie.v, ve), I.add(ie.v)) : Je.delete(ie.v);
      const Ae = ie.v.near ?? [];
      (Ae.length !== ye.length || ye.some((_e) => !Ae.includes(_e))) && (ie.v.near = ye.length ? ye : void 0, O.add(ie.v));
    }
    for (const ie of [...Je.keys()])
      I.has(ie) || (Je.delete(ie), K.add(ie));
    return { changed: K, regrouped: O };
  }, jn = { grain: 32, most: 0.85 }, hn = (x, S, Z, K, O, I) => {
    var An, ln;
    const ie = S.refraction;
    if (!(ie != null && ie.part) || I || (ie.blur ?? 0) > 0 || (ie.radial ?? 0) > 0 || ie.bezel && ie.bezel.depth > 0 || ie.magnify <= -1 || S.blob || S.droplet && S.droplet.r > 0 || (An = S.droplets) != null && An.length || x.button === !0 && Si.on && ((ln = Je.get(x)) != null && ln.length)) return null;
    const de = S.unit, ve = ie.magnify >= 0 ? 1 : 1 / (1 + ie.magnify), ye = Math.max(S.hx, de / 2) + 2, we = Math.max(S.hy, de / 2) + 2, Ae = Math.abs(ie.refract) * (1 + 0.35 * Math.abs(ie.dispersion)) * de, _e = Math.max(ie.blurCenter, ie.blurEdge) + Math.log2(Math.max(de * Z / 2.27, 1e-3)), Xe = 2 ** (Math.ceil(Math.max(_e, 0)) + 2) + 4, $e = (Xn, za, ct) => {
      const at = Math.max(0, Math.floor(Ce(Xn * Z, 0, ct) - Xe)), _t = Math.min(ct, Math.ceil(Ce(za * Z, 0, ct) + Xe)), Yt = Math.min(ct, Math.ceil((_t - at) / jn.grain) * jn.grain);
      return [Math.max(0, Math.min(at, ct - Yt)), Yt];
    }, [nn, xe] = $e(S.cx + Math.min(0, ve * (S.bodyX - ye)) - Ae, S.cx + Math.max(0, ve * (S.bodyX + ye)) + Ae, K), [pn, Xt] = $e(S.cy - ve * we - Ae, S.cy + ve * we + Ae, O);
    return xe * Xt < jn.most * K * O ? { x: nn, y: pn, w: xe, h: Xt } : null;
  }, mn = (x, S) => !x || !!S && x.x <= S.x && x.y <= S.y && x.x + x.w >= S.x + S.w && x.y + x.h >= S.y + S.h, gn = { pad: 3, most: 0.85 }, qn = (x, S, Z, K, O, I) => {
    var An;
    if (O || I || x.blob || x.droplet && x.droplet.r > 0 || (An = x.droplets) != null && An.length) return null;
    const ie = x.unit, de = Math.max(x.hx / ie, 0.5), ve = Math.max(x.hy / ie, 0.5);
    let ye = de, we = ve, Ae = ve;
    if (x.shadow * x.strength > 0) {
      const ln = x.shadowSoftness, Xn = x.shadowOffset;
      if (!(ln > 0) || !Number.isFinite(Xn)) return null;
      ye = de + 1.5 * ln, we = ve + Math.max(0, ln - Xn, 1.5 * ln - 1.6 * Xn), Ae = ve + Math.max(0, ln + Xn, 1.5 * ln + 1.6 * Xn);
    }
    const _e = ie * S, Xe = (x.cx + x.bodyX) / ie, $e = x.cy / ie, nn = Math.max(0, Math.floor((Xe - ye) * _e) - gn.pad), xe = Math.min(Z, Math.ceil((Xe + ye) * _e) + gn.pad), pn = Math.max(0, Math.floor(($e - we) * _e) - gn.pad), Xt = Math.min(K, Math.ceil(($e + Ae) * _e) + gn.pad);
    return xe > nn && Xt > pn && (xe - nn) * (Xt - pn) < gn.most * Z * K ? { x: nn, y: pn, w: xe - nn, h: Xt - pn } : null;
  }, In = (x, S, Z, K) => {
    var zn, fl, Pa, Ci, Oa, Pn, wa, On, el, no, zi, $o, Oi;
    const O = K !== void 0 ? K : x.lens(S);
    let I = Te.get(x);
    if (I || Te.set(x, I = { sent: [], box: "" }), !O || O.width < 2 || O.height < 2) {
      x.ctx.clearRect(0, 0, x.canvas.width, x.canvas.height), I.sent.length = 0;
      return;
    }
    const ie = `${O.left}|${O.top}|${O.width}|${O.height}`;
    if (ie !== I.box) {
      I.box = ie;
      const Oe = x.canvas.style;
      Oe.left = `${O.left}px`, Oe.top = `${O.top}px`, Oe.width = `${O.width}px`, Oe.height = `${O.height}px`;
    }
    const de = Math.min(window.devicePixelRatio || 1, 2), ve = Math.max(2, Math.round(O.width * de)), ye = Math.max(2, Math.round(O.height * de));
    (x.canvas.width !== ve || x.canvas.height !== ye) && (x.canvas.width = ve, x.canvas.height = ye, I.sent.length = 0);
    const we = O.unit, Ae = O.refraction;
    let _e = !0, Xe, $e;
    const nn = !!Ae && Ae.paint.length > 1, xe = D(O, de), pn = Ae != null && Ae.part ? hn(x, O, de, ve, ye, xe) : null;
    if (Ae) {
      Xe = U.get(x), Xe || U.set(x, Xe = { back: { tex: null, w: 0, h: 0 }, front: { tex: null, w: 0, h: 0 }, w: 0, h: 0, skip: 0, at: 0, held: null });
      const Oe = performance.now(), Wn = Xe.w === ve && Xe.h === ye && Xe.skip === xe, Ut = mn(Xe.held, pn);
      if (_e = !Z && Wn && Ut && Oe - Xe.at < ne, !_e) {
        const Sn = xe ? Math.max(2, Math.ceil(ve / 2 ** xe)) : ve, Sa = xe ? Math.max(2, Math.ceil(ye / 2 ** xe)) : ye, _n = M(Sn, Sa, nn ? ve : 0, nn ? ye : 0);
        _n.back.ctx.setTransform(1, 0, 0, 1, 0, 0), _n.back.ctx.clearRect(0, 0, Sn, Sa), xe ? _n.back.ctx.setTransform(Sn / O.width, 0, 0, Sa / O.height, 0, 0) : _n.back.ctx.setTransform(de, 0, 0, de, 0, 0), nn && _n.front && (_n.front.ctx.setTransform(1, 0, 0, 1, 0, 0), _n.front.ctx.clearRect(0, 0, ve, ye), _n.front.ctx.setTransform(de, 0, 0, de, 0, 0)), _e = Ae.paint(_n.back.ctx, (_n.front ?? z).ctx) === !1 && Wn && Ut, _e || ($e = _n, Xe.w = ve, Xe.h = ye, Xe.skip = xe, Xe.at = Oe);
      }
    }
    Se.length = T.length = W.length = 0;
    const Xt = Ae ? Ce((1 - Ae.frost) / 0.4) : 0, An = O.strength * Math.max(0, ((zn = O.tune) == null ? void 0 : zn.mirror) ?? 1) * Xt, ln = An > 1e-3 ? O.reflection : void 0;
    if (S && O.reflection && !ln) {
      const Oe = G.get(x);
      Oe && (Oe.due = !0);
    }
    let Xn;
    if (ln) {
      let Oe = G.get(x);
      Oe || G.set(x, Oe = { pic: { tex: null, w: 0, h: 0 }, w: 0, h: 0, at: 0, left: 0, top: 0, reach: 0, due: !0, timer: 0, busy: !1 });
      const Wn = Oe, Ut = Ce(ln.height * Ht.reach, Ht.reachMin, Math.max(Ht.reachMin, Ht.reachMax)), Sn = Math.max(2, Math.ceil((O.width + 2 * Ut) * pe)), Sa = Math.max(2, Math.ceil((O.height + 2 * Ut) * pe)), _n = performance.now();
      if ((S || ln.live && Z || Oe.w !== Sn || Oe.h !== Sa || Oe.reach !== Ut) && (Oe.due = !0), Oe.due && Oe.w && F && !ln.live && _n - Oe.at < ee)
        Oe.busy = !0;
      else if (Oe.due && Oe.w && _n - Oe.at < Ee)
        Oe.timer || (Oe.timer = window.setTimeout(
          () => {
            Wn.timer = 0, G.get(x) === Wn && (x.repaint = !0, xt());
          },
          Ee - (_n - Oe.at)
        ));
      else if (Oe.due) {
        Oe.due = !1, (te.canvas.width !== Sn || te.canvas.height !== Sa) && (te.canvas.width = Sn, te.canvas.height = Sa);
        const ao = te.ctx;
        ao.setTransform(1, 0, 0, 1, 0, 0), ao.clearRect(0, 0, Sn, Sa), ao.setTransform(pe, 0, 0, pe, Ut * pe, Ut * pe), ln.paint(ao, Ut), Xn = Oe, Oe.w = Sn, Oe.h = Sa, Oe.at = _n, Oe.left = O.left, Oe.top = O.top, Oe.reach = Ut, J.push(Oe), _e = !1;
      }
      N("uAroundBox", (Oe.left - O.left - Oe.reach) / we, (Oe.top - O.top - Oe.reach) / we, Oe.w / pe / we, Oe.h / pe / we), N("uAroundScale", pe * we), N("uReach", Ut / we);
    } else
      N("uAroundBox", 0, 0, 1, 1), N("uAroundScale", 1), N("uReach", 0);
    N("uTextured", Ae ? 1 : 0), N("uRefract", (Ae == null ? void 0 : Ae.refract) ?? 0), N("uMag", (Ae == null ? void 0 : Ae.magnify) ?? 0), N("uDisp", (Ae == null ? void 0 : Ae.dispersion) ?? 0), N("uBlurCenter", (Ae == null ? void 0 : Ae.blurCenter) ?? 0), N("uBlurEdge", (Ae == null ? void 0 : Ae.blurEdge) ?? 0), N("uBlurShift", Math.log2(Math.max(we * de / 2.27, 1e-3))), N("uFrost", (Ae == null ? void 0 : Ae.frost) ?? 0), N("uBackSkip", xe), N("uFrostBlur", Math.max(0, (Ae == null ? void 0 : Ae.blur) ?? 0) / we), N("uFrostMix", Ce((Ae == null ? void 0 : Ae.blurMix) ?? 1));
    const za = Math.max(0, (Ae == null ? void 0 : Ae.radial) ?? 0);
    N("uRadial", za * window.innerWidth / we, za * window.innerHeight / we);
    const ct = Ae != null && Ae.bezel && Ae.bezel.depth > 0 ? Ae.bezel : void 0;
    N("uBezel", ct ? ct.depth / we : 0, ct ? ct.bend / we : 0, ct ? Ce(ct.zoom ?? 1, 0.25, 8) : 1, ct ? Math.max(0, ct.split ?? 0) : 0), N("uBezelShine", ct ? Ce(ct.shine ?? 0) : 0), N("uCssPx", 1 / we), N("uSize", ve, ye), N("uUnit", we * de), N("uDevicePx", 1 / (we * de)), N("uCenter", O.cx / we, O.cy / we), N("uHalf", Math.max(O.hx / we, 0.5), Math.max(O.hy / we, 0.5));
    const at = Math.max(0, Math.min(O.radius, O.hx - 0.5, O.hy - 0.5) / we);
    N("uRadius", at);
    const _t = Ae ? ct ? ct.depth / we : O.band ?? 0 : 0;
    N("uBand", _t);
    const Yt = (Oe) => Math.min(Math.max(Oe, _t), Math.max(0, (Math.min(O.hx, O.hy) - 0.5) / we));
    N("uFieldRadius", Yt(at));
    const [Vt, un, Dt, xn] = O.corners ? O.corners.map((Oe) => Math.max(0, Math.min(Oe, O.hx - 0.5, O.hy - 0.5) / we)) : [at, at, at, at];
    N("uCorners", Vt, un, Dt, xn), N("uFieldCorners", Yt(Vt), Yt(un), Yt(Dt), Yt(xn)), N("uBodyX", O.bodyX / we), N("uDrop", (((fl = O.droplet) == null ? void 0 : fl.x) ?? 0) / we, (((Pa = O.droplet) == null ? void 0 : Pa.r) ?? 0) / we, (((Ci = O.droplet) == null ? void 0 : Ci.k) ?? 0) / we);
    const wt = O.droplets, Ke = wt ? Math.min(Gp.length, wt.length) : 0;
    N("uDropCount", Ke);
    for (let Oe = 0; Oe < Ke; Oe++) N(Gp[Oe], wt[Oe].x / we, wt[Oe].y / we, wt[Oe].r / we, wt[Oe].k / we);
    const Fe = O.blob;
    N("uBlob", ((Fe == null ? void 0 : Fe.x) ?? 0) / we, ((Fe == null ? void 0 : Fe.y) ?? 0) / we, ((Fe == null ? void 0 : Fe.hx) ?? 0) / we, ((Fe == null ? void 0 : Fe.hy) ?? 0) / we), N("uBlobShape", ((Fe == null ? void 0 : Fe.r) ?? 0) / we, ((Fe == null ? void 0 : Fe.k) ?? 0) / we), N("uBlobNeck", (((Oa = Fe == null ? void 0 : Fe.neck) == null ? void 0 : Oa.x) ?? 0) / we, (((Pn = Fe == null ? void 0 : Fe.neck) == null ? void 0 : Pn.w) ?? 0) / we), N("uBlobFade", ((wa = Fe == null ? void 0 : Fe.fade) == null ? void 0 : wa.amount) ?? 0, ((On = Fe == null ? void 0 : Fe.fade) == null ? void 0 : On.reach) ?? 0.5);
    const nt = Fe == null ? void 0 : Fe.material;
    N("uBlobMat", Ce((nt == null ? void 0 : nt.frost) ?? 0), Math.max(0, (nt == null ? void 0 : nt.blur) ?? 0) / we, Math.max(0.05, (nt == null ? void 0 : nt.bendCurve) ?? 1.6), 0.35 * Math.max(0.05, (nt == null ? void 0 : nt.bendDepth) ?? 1)), N("uBlobLine", Math.max(0, (nt == null ? void 0 : nt.borderWidth) ?? 0) / we, Ce((nt == null ? void 0 : nt.borderAlpha) ?? 0), nt ? 1 : 0, Ce((nt == null ? void 0 : nt.borderShade) ?? 1));
    const gt = (nt == null ? void 0 : nt.color) ?? O.color;
    N("uBlobLook", gt[0], gt[1], gt[2], Math.max(0, (nt == null ? void 0 : nt.saturation) ?? ((el = O.tune) == null ? void 0 : el.saturation) ?? 1)), N("uBevel", Math.max(O.bevel, 2));
    const qt = O.tune ?? {};
    N("uRim", 0.55 * O.strength * (qt.rim ?? 1)), N("uCaustic", 0.08 * O.strength * (qt.caustic ?? 1)), N("uInner", 0.1 * O.strength * (qt.inner ?? 1)), N("uTopRefl", 0.3 * O.strength * (qt.reflection ?? 1)), N("uTopBase", 0.02 * O.strength * (qt.reflection ?? 1)), N("uRimWidth", Math.max(0.05, qt.rimWidth ?? 1)), N("uFresnel", 0.02 * (qt.fresnel ?? 1));
    const Rn = O.reflection ? Ce(O.reflection.height * Ht.reach, Ht.reachMin, Math.max(Ht.reachMin, Ht.reachMax)) : 0, It = Math.max(0.01, Ht.depth) * Math.max(1, Math.min(O.hx, O.hy, Rn || 1 / 0)) / we;
    N("uMirror", Ce(Ht.line) * An, Ht.band * An, It, Ce(Ht.dim)), N("uSoft", Math.max(0, Ht.soft) * Rn / we);
    const Qt = Math.max(Ht.near + Ht.mid + Ht.far, 1e-3);
    N("uSeen", Ht.near / Qt, Ht.mid / Qt, Ht.far / Qt, Math.max(0, Ht.gain)), N("uBounce", Math.max(0, Ht.bounce), Ce(Ht.tint) * Xt), N("uFall", Math.max(0.05, Ht.fall)), N("uUnder", Math.max(0, Ht.under), Math.max(Ht.under + 1e-3, Ht.underFull)), N("uBendCurve", Math.max(0.05, qt.bendCurve ?? 1.6)), N("uEdgeBand", 0.35 * Math.max(0.05, qt.bendDepth ?? 1)), N("uSaturation", Math.max(0, qt.saturation ?? 1)), N("uFrostEdge", Math.max(0.05, qt.frostEdge ?? 1)), N("uShadow", O.shadow * O.strength), N("uShadowSoft", O.shadowSoftness), N("uShadowOffset", O.shadowOffset), N("uShadowFlush", O.shadowFlush ? 1 : 0), N("uSurface", ...O.surface), N("uColor", ...O.color), N("uEdgeClear", O.edgeClear), N("uBorder", ...O.border ?? O.color);
    const Cn = O.outline && O.outline.alpha > 0 ? Math.max(0, O.outline.width) : 0;
    N("uBorderWidth", O.border ? (Math.max(0, O.borderWidth ?? 1) + Cn) / we : 0), N("uOutline", ...((no = O.outline) == null ? void 0 : no.color) ?? O.color, Cn ? Ce(O.outline.alpha) : 0), N("uOutlineWidth", Cn / we), N("uBorderAlpha", Ce(O.borderAlpha ?? 1));
    const { aim: cn, mix: ja } = ce(O);
    N("uLightDir", Math.cos(cn), Math.sin(cn)), N("uLightMix", ja);
    const kt = O.glow ?? sn(x);
    N("uGlow", ((kt == null ? void 0 : kt.x) ?? 0) / we, ((kt == null ? void 0 : kt.y) ?? 0) / we, ((kt == null ? void 0 : kt.r) ?? 0) / we, Math.max(0, (kt == null ? void 0 : kt.amount) ?? 0)), N("uGlowHalo", kt != null && kt.halo ? kt.halo.around === "blob" && Fe ? 2 : 1 : 0, Ce(((zi = kt == null ? void 0 : kt.halo) == null ? void 0 : zi.amount) ?? 0)), N("uGlowBlob", Ce((kt == null ? void 0 : kt.blob) ?? 1));
    let Lt = it.get(x);
    const pa = O.lightOf && O.lightOf !== x ? it.get(O.lightOf) : void 0;
    if (pa)
      Lt = { ...pa, x: pa.x + pa.sx - pa.bodyX - O.screenX, y: pa.y + pa.sy - O.screenY };
    else if (O.pointerLight !== !1) {
      if (!Lt) {
        const Wn = je(x);
        Lt = { glow: { x: 0, v: 0 }, x: 0, y: 0, press: !1, key: !1, free: !!Wn && getComputedStyle(Wn).pointerEvents === "none", sx: 0, sy: 0, hx: 0, hy: 0, bodyX: 0, blob: null, onBlob: !1 }, it.set(x, Lt);
      }
      Lt.sx = O.screenX + O.bodyX, Lt.sy = O.screenY, Lt.hx = O.hx, Lt.hy = O.hy, Lt.bodyX = O.bodyX, Lt.blob = Fe ? { x: Fe.x, y: Fe.y, hx: Fe.hx, hy: Fe.hy } : null;
      const Oe = Lt.press || Pe.id !== -1 && Le(x, Lt) && tt(x);
      Oe !== Lt.press && (be = !0, Oe && (Lt.x = Pe.x - O.screenX, Lt.y = Pe.y - O.screenY, Lt.onBlob = Be(Lt) && (Math.abs(Pe.x - Lt.sx) > Lt.hx || Math.abs(Pe.y - Lt.sy) > Lt.hy))), Lt.press = Oe;
    }
    const qa = Lt ? qe(Lt, O) : null;
    qa ? N("uLight", qa[0] / we, qa[1] / we, qa[2] / we, qa[3]) : N("uLight", 0, 0, 1, 0);
    const va = x.button === !0 && Si.on ? Je.get(x) : void 0, Ia = va ? Math.min(Ye, va.length / yt) : 0;
    N("uNearCount", Ia), Ia && N("uNearFade", Math.max(0.01, Si.lightFade));
    for (let Oe = 0; Oe < Ia; Oe++) {
      const Wn = ht[Oe];
      for (let Ut = 0; Ut < Wn.length; Ut++) {
        const Sn = Oe * yt + Ut * 4;
        N(Wn[Ut], va[Sn], va[Sn + 1], va[Sn + 2], va[Sn + 3]);
      }
      N(jt[Oe], va[Oe * yt + yt - 2], va[Oe * yt + yt - 1]);
    }
    if (_e && I.sent.length === Se.length && Se.every((Oe, Wn) => Oe === I.sent[Wn])) return;
    I.sent = Se.slice(), (a.width < ve || a.height < ye) && (a.width = Math.max(a.width, ve), a.height = Math.max(a.height, ye)), i.viewport(0, 0, ve, ye), i.activeTexture(i.TEXTURE0), Xe && $e ? Xe.held = v(Xe.back, $e.back.canvas, !0, pn) : i.bindTexture(i.TEXTURE_2D, (Xe == null ? void 0 : Xe.back.tex) ?? V.back), i.activeTexture(i.TEXTURE1), Xe && ($e != null && $e.front) && nn ? v(Xe.front, $e.front.canvas, !1) : i.bindTexture(i.TEXTURE_2D, nn && (Xe == null ? void 0 : Xe.front.tex) || V.front), i.activeTexture(i.TEXTURE2), Xn ? v(Xn.pic, te.canvas, !0) : i.bindTexture(i.TEXTURE_2D, ln && (($o = G.get(x)) == null ? void 0 : $o.pic.tex) || V.back), Me();
    const cl = Ae && !(Fe != null && Fe.material) ? Math.max(0, Ae.blur ?? 0) * Math.min(1, Math.max(0.05, qt.frostEdge ?? 1)) * de : 0, wn = cl >= L.sigma && 4 * O.hx * O.hy * de * de >= L.area ? Math.min(L.most, Math.floor(cl / L.texel)) : 0, zl = wn >= 2 ? Math.ceil(ve / wn) + 1 : 0, Ol = wn >= 2 ? Math.ceil(ye / wn) + 1 : 0;
    if (wn >= 2 && re(zl, Ol)) {
      const Oe = 1 / (wn * oe.w), Wn = 1 / (wn * oe.h);
      i.activeTexture(i.TEXTURE3), i.bindTexture(i.TEXTURE_2D, V.front), i.bindFramebuffer(i.FRAMEBUFFER, oe.fbo), i.invalidateFramebuffer(i.FRAMEBUFFER, [i.COLOR_ATTACHMENT0]), i.viewport(0, 0, zl, Ol), i.uniform4f(Y, 1, wn, Oe, Wn), i.drawArrays(i.TRIANGLES, 0, 3), i.bindFramebuffer(i.FRAMEBUFFER, null), i.viewport(0, 0, ve, ye), i.bindTexture(i.TEXTURE_2D, oe.tex), i.uniform4f(Y, 2, wn, Oe, Wn), ae = 2;
    } else ae && (i.uniform4f(Y, 0, 1, 0, 0), ae = 0);
    const vt = qn(O, de, ve, ye, Ia, !!(kt != null && kt.halo));
    vt && (i.enable(i.SCISSOR_TEST), i.scissor(vt.x, ye - vt.y - vt.h, vt.w, vt.h)), i.drawArrays(i.TRIANGLES, 0, 3), x.ctx.clearRect(0, 0, ve, ye), vt ? (i.disable(i.SCISSOR_TEST), x.ctx.drawImage(a, vt.x, a.height - ye + vt.y, vt.w, vt.h, vt.x, vt.y, vt.w, vt.h)) : x.ctx.drawImage(a, 0, a.height - ye, ve, ye, 0, 0, ve, ye), (Oi = x.drawn) == null || Oi.call(x);
  }, Kn = /* @__PURE__ */ new Set(), ma = (x) => {
    let S = !1;
    for (const Z of [...Kn])
      Z(x) ? S = !0 : Kn.delete(Z);
    return S;
  };
  let Bn = !1, Ha = 0;
  const ga = (x) => {
    const S = Ha ? Math.min((x - Ha) / 1e3, 0.03333333333333333) : 0.016666666666666666;
    Ha = x, Bn = ma(S), Bn ? requestAnimationFrame(ga) : Ha = 0;
  }, sl = () => {
    Bn || !Kn.size || (Bn = !0, requestAnimationFrame(ga));
  };
  let Gn = 0, Tn = 0;
  const Al = (x) => {
    if (Gn = 0, Re) return;
    const S = Tn ? Math.min((x - Tn) / 1e3, 1 / 30) : 1 / 60;
    Tn = x;
    const Z = he.matches, K = He.active && !Z ? 1 : 0, O = He.mix;
    He.mix += (K - He.mix) * Math.min(1, S * 6), Math.abs(He.mix - K) < 2e-3 && (He.mix = K);
    const I = He.moved || He.mix !== O;
    He.moved = !1;
    let ie = He.mix !== K;
    F = P || ie, ma(S) && (ie = F = !0);
    const de = [];
    let ve = fn;
    fn = !1;
    for (const ye of Ne) {
      const we = ye.step(S, Z), Ae = Hn(ye, S, Z), _e = we || Ae, Xe = st(ye, S, Z), $e = Bt(ye, S, Z), nn = Xe || $e;
      (_e || nn) && (ie = F = !0);
      const xe = ye.button === !0;
      if (xe && ye.visible !== $t.has(ye) && (ve = !0), !ye.visible) continue;
      const pn = ye.repaint === !0;
      if (_e || nn || ye.dirty || pn || I) {
        const Xt = ye.dirty;
        ye.dirty = !1, ye.repaint = !1, xe ? de.push({ v: ye, refresh: Xt, repaint: _e || Xt || pn }) : In(ye, Xt, _e || Xt || pn);
      }
    }
    if (de.length || ve) {
      const ye = /* @__PURE__ */ new Map();
      for (const _e of de) ye.set(_e.v, _e.v.lens(_e.refresh));
      const { changed: we, regrouped: Ae } = Ie(ye);
      for (const _e of de) In(_e.v, _e.refresh, _e.repaint || Ae.has(_e.v), ye.get(_e.v));
      for (const _e of we) _e.visible && !de.some((Xe) => Xe.v === _e) && In(_e, !1, Ae.has(_e), ye.get(_e));
    }
    if (be && (ie = !0), be = !1, ie) for (const ye of J) ye.busy = !0;
    if (J.length = 0, P = ie, ie) xt();
    else {
      Gn || (Tn = 0);
      let ye = !1;
      for (const [we, Ae] of G)
        Ae.busy && (Ae.busy = !1, Ae.due = !0, Ae.at = 0, we.repaint = !0, ye = !0);
      ye && xt();
    }
  }, xt = () => {
    !Gn && !Re && (Gn = requestAnimationFrame(Al));
  }, mt = () => {
    for (const x of Ne) x.dirty = !0;
    xt();
  };
  window.addEventListener(
    "pointermove",
    (x) => {
      x.pointerType === "mouse" && (He.x = x.clientX, He.y = x.clientY, He.active = !0, He.moved = !0, xt());
    },
    { passive: !0 }
  ), document.documentElement.addEventListener("pointerleave", () => {
    He.active = !1, He.moved = !0, xt();
  }), window.addEventListener(
    "pointerdown",
    (x) => {
      var I;
      if (x.button !== 0 || he.matches || !(x.target instanceof Node) || Sd.has(x)) return;
      let S = null, Z = null;
      for (const ie of Ne) {
        const de = je(ie);
        if (!(ie.pull !== !0 || !de || !de.contains(x.target) || de.matches(':disabled, [data-disabled], [aria-disabled="true"]'))) {
          if ((I = tn.get(ie)) != null && I.by) return;
          (!Z || Z.contains(de)) && (S = ie, Z = de);
        }
      }
      if (!S || !Z) return;
      const K = kn(S);
      if (!K.moved) {
        const ie = getComputedStyle(Z).translate;
        K.own = !ie || ie === "none" ? null : ie.split(" ");
      }
      const O = Mn(Z, K);
      K.by = { id: x.pointerId, x: x.clientX, y: x.clientY, nowX: x.clientX, nowY: x.clientY, cx: O.x, cy: O.y, lastX: O.x, lastY: O.y, size: Math.max(Z.offsetWidth, Z.offsetHeight) }, K.driftX = K.driftY = 0, S.held = !0, xt();
    },
    { passive: !0, capture: !0 }
  ), window.addEventListener(
    "pointermove",
    (x) => {
      var S;
      for (const Z of tn.values())
        ((S = Z.by) == null ? void 0 : S.id) === x.pointerId && (Z.by.nowX = x.clientX, Z.by.nowY = x.clientY, xt());
    },
    { passive: !0, capture: !0 }
  );
  const Ql = (x) => {
    var S;
    for (const [Z, K] of tn)
      ((S = K.by) == null ? void 0 : S.id) === x.pointerId && (yn(Z, K), xt());
  };
  window.addEventListener("pointerup", Ql, { passive: !0, capture: !0 }), window.addEventListener("pointercancel", Ql, { passive: !0, capture: !0 });
  const ul = () => {
    He.moved = !0, xt();
  };
  window.addEventListener(
    "pointermove",
    (x) => {
      x.pointerId === Pe.id && (Pe.x = x.clientX, Pe.y = x.clientY, Pe.over = x.target, ul());
    },
    { passive: !0, capture: !0 }
  ), window.addEventListener(
    "pointerdown",
    (x) => {
      x.button !== 0 || Sd.has(x) || (Pe.x = x.clientX, Pe.y = x.clientY, Pe.over = x.target, Pe.id = x.pointerId, ul());
    },
    { passive: !0, capture: !0 }
  );
  const Zl = (x) => {
    if (x.pointerId === Pe.id) {
      Pe.id = -1;
      for (const S of it.values()) S.press = !1;
      ul();
    }
  };
  window.addEventListener("pointerup", Zl, { passive: !0, capture: !0 }), window.addEventListener("pointercancel", Zl, { passive: !0, capture: !0 }), window.addEventListener(
    "pointerdown",
    (x) => {
      if (x.button !== 0 || Sd.has(x) || !(x.target instanceof Node)) return;
      const S = x.target instanceof Element ? x.target.closest(ut) : null, Z = S && !S.matches('[data-disabled], [aria-disabled="true"]') ? S : null;
      let K = null, O = null;
      for (const ie of Ne) {
        const de = je(ie);
        !de || de.matches(':disabled, [data-disabled], [aria-disabled="true"]') || (ie.button === !0 ? !(ie.pressArea ?? de).contains(x.target) : !Z || ie.choices === !1 || !ie.visible || !de.contains(Z)) || (!O || O.contains(de)) && (K = ie, O = de);
      }
      const I = K && Ot(K, x.clientX, x.clientY, K.button === !0 ? void 0 : Z ?? void 0);
      I && (I.by = x.pointerId);
    },
    { passive: !0, capture: !0 }
  );
  const Rl = (x) => {
    for (const S of Et.values())
      S.by === x.pointerId && (S.by = -1, xt());
  };
  window.addEventListener("pointerup", Rl, { passive: !0, capture: !0 }), window.addEventListener("pointercancel", Rl, { passive: !0, capture: !0 });
  const Cl = (x) => {
    if (x.key !== " " && x.key !== "Enter") return;
    const S = x.type === "keydown";
    if (S && x.repeat) return;
    if (!S) {
      for (const de of Et.values()) de.key = !1;
      return xt();
    }
    const Z = document.activeElement;
    if (!Z) return;
    const K = Z.closest(ut), O = K && !K.matches('[data-disabled], [aria-disabled="true"]') ? K : null;
    let I = null, ie = null;
    for (const de of Ne) {
      const ve = je(de);
      if (!(!ve || ve.matches(':disabled, [data-disabled], [aria-disabled="true"]')))
        if (de.button === !0) {
          if (!Z.contains(de.canvas)) continue;
          const ye = Ot(de);
          ye && (ye.key = !0);
        } else O && de.choices !== !1 && de.visible && ve.contains(O) && (!ie || ie.contains(ve)) && (I = de, ie = ve);
    }
    if (I && O) {
      const de = O.getBoundingClientRect(), ve = Ot(I, de.left + de.width / 2, de.top + de.height / 2, O);
      ve && (ve.key = !0);
    }
    xt();
  };
  window.addEventListener("keydown", Cl, !0), window.addEventListener("keyup", Cl, !0), window.addEventListener(
    "focusout",
    () => {
      for (const x of Et.values()) x.key = !1;
      xt();
    },
    !0
  );
  const la = (x) => {
    if (x.key !== " " && x.key !== "Enter") return;
    const S = x.type === "keydown";
    if (S && x.repeat) return;
    const Z = document.activeElement;
    for (const [K, O] of it) {
      const I = S && !O.free && !!Z && Z.contains(K.canvas);
      I && !O.key && !O.press && (O.x = O.bodyX, O.y = 0), O.key = I;
    }
    xt();
  };
  return window.addEventListener("keydown", la, !0), window.addEventListener("keyup", la, !0), window.addEventListener(
    "focusout",
    () => {
      for (const x of it.values()) x.key = !1;
      xt();
    },
    !0
  ), new MutationObserver(mt).observe(document.documentElement, {
    attributes: !0,
    attributeFilter: ["class", "data-theme", "style"]
  }), new MutationObserver(mt).observe(document.body, { attributes: !0, attributeFilter: ["data-theme"], subtree: !0 }), window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", mt), window.addEventListener("resize", mt, { passive: !0 }), a.addEventListener("webglcontextlost", () => {
    Re = !0;
    for (const x of Ne)
      x.lost(), x.ctx.clearRect(0, 0, x.canvas.width, x.canvas.height);
    for (const [x, S] of tn) {
      const Z = je(x);
      x.held = !1, Z && S.moved && (Z.style.translate = ""), Z && S.scaled && (Z.style.scale = "");
    }
    tn.clear(), sl(), Nu = void 0;
  }), {
    add: (x) => {
      Ne.add(x), fn = !0, xt();
    },
    remove: (x) => {
      Ne.delete(x), it.delete(x), Et.delete(x), x.button === !0 && (fn = !0, xt()), Je.delete(x), $t.delete(x), x.near = void 0;
      const S = tn.get(x);
      if (S) {
        tn.delete(x), x.held = !1;
        const O = je(x);
        O && S.moved && (O.style.translate = ""), O && S.scaled && (O.style.scale = "");
      }
      const Z = G.get(x);
      Z && (G.delete(x), clearTimeout(Z.timer), i.deleteTexture(Z.pic.tex));
      const K = U.get(x);
      K && (U.delete(x), i.deleteTexture(K.back.tex), i.deleteTexture(K.front.tex));
    },
    wake: xt,
    light: (x, S) => {
      x.button === !0 || S != null && S.press ? Ot(x, void 0, void 0, void 0, S == null ? void 0 : S.on, (S == null ? void 0 : S.press) === !0 && x.button !== !0, S == null ? void 0 : S.brief) : Ot(x, void 0, void 0, (S == null ? void 0 : S.on) ?? je(x) ?? void 0, void 0, !1, S == null ? void 0 : S.brief);
    },
    lit: (x) => {
      var S, Z;
      return (((S = Et.get(x)) == null ? void 0 : S.glow.x) ?? 0) > 4e-3 || (((Z = it.get(x)) == null ? void 0 : Z.glow.x) ?? 0) > 4e-3;
    },
    drive: (x) => (Kn.add(x), Re ? sl() : xt(), () => void Kn.delete(x)),
    resolveColor: St
  };
}
let Nu;
function es() {
  return typeof window > "u" ? null : (Nu === void 0 && (Nu = bx()), Nu);
}
const Xp = 1.08, yx = 1.04, Yp = 0.08, xx = 6, wx = 0.25, Fp = /* @__PURE__ */ new WeakMap(), Vp = 0.16, Qp = 0.15, yu = { x: 24, y: 20 }, qr = { amount: 0.5, in: 30, out: 5, even: 4, back: 12 }, Du = { after: 120, apart: 50 };
let Zp = 0, Fv = 0;
function Sx(a, i) {
  const s = () => {
    const u = Math.max(Zp, Fv + Du.after) - performance.now();
    if (u > 0) return a(window.setTimeout(s, u));
    Zp = performance.now() + Du.apart, a(0), i();
  };
  a(window.setTimeout(s, Du.after));
}
const Ed = 24, Md = 128, Ex = `
${hx}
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
function Xd(a, i) {
  if (Object.is(a, i)) return !0;
  if (Array.isArray(a) && Array.isArray(i)) return a.length === i.length && a.every((c, f) => Xd(c, i[f]));
  if (!ge.isValidElement(a) || !ge.isValidElement(i) || a.type !== i.type || a.key !== i.key) return !1;
  const s = a.props, u = i.props;
  for (const c of /* @__PURE__ */ new Set([...Object.keys(s), ...Object.keys(u)])) {
    const f = s[c], d = u[c];
    if (c === "children") {
      if (!Xd(f, d)) return !1;
    } else if ((c === "icon" || (f === null || typeof f != "object") && typeof f != "function" || (d === null || typeof d != "object") && typeof d != "function") && !Object.is(f, d) && !(typeof f == "function" && typeof d == "function"))
      return !1;
  }
  return !0;
}
function ku({ children: a }) {
  const [i, s] = ge.useState({ look: a, turn: 0 }), u = Array.isArray(a);
  if (!u && !Xd(i.look, a) && s({ look: a, turn: i.turn + 1 }), u) return /* @__PURE__ */ le.jsx(le.Fragment, { children: a.map((c, f) => /* @__PURE__ */ le.jsx(ku, { children: c }, f)) });
  if (i.turn === 0 || a === null || a === void 0 || typeof a == "boolean") return /* @__PURE__ */ le.jsx(le.Fragment, { children: a });
  if (typeof a == "string" || typeof a == "number") {
    const c = String(a);
    return /* @__PURE__ */ le.jsxs(le.Fragment, { children: [
      /* @__PURE__ */ le.jsx("span", { "aria-hidden": !0, children: Array.from(c, (f, d) => /* @__PURE__ */ le.jsx("span", { "data-glass-letter": "", style: { "--glass-c": d }, children: f }, d)) }, i.turn),
      /* @__PURE__ */ le.jsx("span", { className: "sr-only", children: c })
    ] });
  }
  return /* @__PURE__ */ le.jsx("span", { "data-glass-in": "", style: { display: "inline-flex" }, children: a }, i.turn);
}
function Vv() {
  return /* @__PURE__ */ le.jsx("style", { href: "liquid-glass", precedence: "default", children: Ex });
}
function rh({
  material: a = "clear",
  droplet: i = "none",
  tint: s = 0.6,
  blur: u = 0,
  backdrop: c,
  live: f = !1,
  slack: d = 0,
  except: m,
  trigger: g,
  disabled: p = !1,
  swell: b = !0,
  pulse: v,
  pulseHold: w,
  pull: z = !0,
  restHeight: R,
  optics: C
}) {
  const E = ge.useRef(null), _ = ge.useRef(i);
  _.current = i;
  const M = Math.max(0, typeof d == "number" ? d : d.x ?? 0), B = Math.max(0, typeof d == "number" ? d : d.y ?? 0), D = typeof d == "object" && !!d.fixedWidth, U = ge.useRef({ tint: s, blur: u, optics: C, restHeight: R });
  U.current = { tint: s, blur: u, optics: C, restHeight: R };
  const te = ge.useRef(null);
  ge.useEffect(() => {
    var F;
    return (F = te.current) == null ? void 0 : F.call(te);
  }, [i, s, u, C, R]);
  const J = ge.useRef(null), G = ge.useRef(w);
  G.current = w;
  const pe = ge.useRef(null), Ee = ge.useRef(i);
  ge.useEffect(() => {
    var P;
    const F = Ee.current;
    Ee.current = i, F !== i && F !== "none" && i !== "none" && ((P = pe.current) == null || P.call(pe));
  }, [i]);
  const ee = ge.useRef(v);
  return ge.useEffect(() => {
    var F;
    Object.is(ee.current, v) || (ee.current = v, (F = J.current) == null || F.call(J));
  }, [v]), ge.useEffect(() => {
    const F = E.current, P = F == null ? void 0 : F.parentElement, V = F == null ? void 0 : F.getContext("2d"), ne = p ? null : es();
    if (!F || !P || !V || !ne) return;
    const L = a === "clear";
    let Y = 0, ae = 0, oe = !1, re = null, Qe = null, Ze = [1, 1, 1], Se = [
      [1, 1, 1],
      [1, 1, 1]
    ], T = null, W = 1, N = null, me = !1, Me = 1, Te = !1, Ne = !1, he = !1, Re = !1, At = !1;
    const fe = {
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
    }, Jt = { x: 0, v: 0 }, Rt = { x: 0, v: 0 }, St = { x: 0, v: 0 }, He = { x: 1, v: 0 }, Pe = { x: 0, v: 0 };
    let it = [];
    const be = [], je = (Ie, jn, hn, mn) => {
      const gn = `${jn.toFixed(1)}|${hn.toFixed(3)}|${mn.toFixed(3)}`;
      if (be[Ie] === gn) return;
      be[Ie] = gn;
      const qn = it[Ie].el.style;
      qn.setProperty("--glass-drop-x", `${jn.toFixed(1)}px`), qn.setProperty("--glass-drop-size", hn.toFixed(3)), qn.setProperty("--glass-drop-out", mn.toFixed(3));
    };
    let Be = 0, Le = 0;
    const tt = [];
    let st = 0, ut = 0, Et = 0, ot = !1;
    const Ot = () => {
      ot = !1, Re ? (Rt.v += yu.x, St.v += yu.y) : Et = Vp;
    };
    let Bt = 0, sn = 0, tn = "", kn = "", Mn = "";
    const yn = (Ie) => {
      tn !== Ie && (tn = Ie, Ie ? P.style.setProperty("--glass-bend", Ie) : P.style.removeProperty("--glass-bend"));
    }, Hn = () => 1 + 2 * xx / Math.max(Y, 1), ce = {
      canvas: F,
      ctx: V,
      dirty: !0,
      visible: !1,
      // What this glass is, for the light of a press (see GLOW in engine.ts): one that swells is a
      // button and takes the flash of a press; one that holds still (a card) is a surface.
      button: b,
      // A button is pulled after the pointer that holds it (PULL); glass that holds still (a card) is not.
      pull: z && b,
      grow: 1,
      step: (Ie, jn) => {
        if (jn) {
          Jt.x = Rt.x = St.x = Jt.v = Rt.v = St.v = 0, Pe.x = oe && _.current === "apart" ? 1 : 0, Pe.v = 0;
          for (const xt of tt)
            xt.x = Pe.x, xt.v = 0;
          return st = Pe.x ? 0 : 1, sn = Re ? 1 : 0, ut = Et = Bt = 0, ot = !1, yn(""), He.x = 1, ce.grow = 1, Me !== 1 && (ce.dirty = !0), Me = 1, !1;
        }
        const hn = ut > 0;
        ut = Math.max(0, ut - Ie);
        const mn = Et > 0;
        Et = Math.max(0, Et - Ie);
        const gn = Re || hn || mn ? 1 : 0, qn = he || b && ce.held === !0 || hn, In = qn ? Math.min(Xp, Hn()) : gn ? Math.min(yx, Hn()) : 1, Kn = aa(Jt, qn ? 1 : 0, Ca.press, Ie), ma = aa(Rt, gn, Ca.hoverX, Ie), Bn = aa(St, gn, Ca.hoverY, Ie), Ha = aa(He, In, Ca.press, Ie), ga = _.current === "apart" && ce.visible && !he, sl = it.length > 0;
        let Gn = oe ? aa(Pe, ga ? 1 : 0, sl ? ga ? Ca.budBody : Ca.budIn : ga ? Ca.dropletOut : Ca.dropletIn, Ie) : !1;
        Le = sl && ga ? Le + Ie : 0;
        for (let xt = 0; xt < it.length; xt++) {
          const mt = ga && Le >= El.wait + (xt ? El.lead + (xt - 1) * El.stagger : 0);
          (aa(tt[xt] ?? (tt[xt] = { x: 0, v: 0 }), mt ? 1 : 0, mt ? Ca.budOut : Ca.budIn, Ie) || ga && !mt) && (Gn = !0);
        }
        st = Ce(st + (ga ? -1 : 1) * Ie * 12), ot && (ga || Pe.x < Qp) && Ot(), Bt = Ce(Bt + ((hn ? 1 : 0) - Bt) * Math.min(1, Ie * (hn ? qr.in : qr.out))), !hn && Bt < 4e-3 && (Bt = 0), sn = Ce(sn + (gn - sn) * Math.min(1, Ie * (gn > sn ? qr.even : qr.back)));
        const Tn = Bt * qr.amount * 2 * Yp;
        yn(Bt ? `${(1 + Tn * (Rt.x - sn) * ae / Math.max(Y, 1)).toFixed(4)} ${(1 + Tn * (St.x - sn)).toFixed(4)}` : ""), ce.grow = He.x;
        const Al = 1 - Me > 4e-3;
        return Me = Al ? Me + (1 - Me) * Math.min(1, Ie * 14) : 1, Kn || ma || Bn || Ha || Gn || hn || mn || ot || Bt > 0 || Al || L && f && ce.visible;
      },
      lens: (Ie) => {
        var Xn, za, ct, at;
        if (Ie) {
          Y = P.offsetWidth, ae = P.offsetHeight;
          const _t = getComputedStyle(P), Yt = (Ke) => Ke.endsWith("%") ? Math.min(Y, ae) * parseFloat(Ke) / 100 : parseFloat(Ke) || 0, Vt = Yt(_t.borderTopLeftRadius);
          re = Vt >= Math.min(Y, ae) / 2 - 0.5 ? null : Vt;
          const un = [Vt, Yt(_t.borderTopRightRadius), Yt(_t.borderBottomRightRadius), Yt(_t.borderBottomLeftRadius)];
          Qe = re !== null && un.some((Ke) => Math.abs(Ke - Vt) > 0.01) ? un : null;
          const Dt = oe, xn = _.current === "none" ? [] : [...P.children].filter((Ke) => Ke.hasAttribute("data-glass-drop"));
          oe = xn.length > 0, it = xn.length > 1 ? xn.map((Ke) => ({ x: Ke.offsetLeft + P.clientLeft + Ke.offsetWidth / 2 - Y / 2, y: Ke.offsetTop + P.clientTop + Ke.offsetHeight / 2 - ae / 2, r: Ke.offsetWidth / 2, el: Ke })).sort((Ke, Fe) => Ke.x - Fe.x).slice(0, 4) : [], be.length = 0, Be = it.length ? Math.max(0, Y / 2 - (it[0].x - it[0].r - Math.max(0, it[1].x - it[1].r - it[0].x - it[0].r))) : 0, oe !== Dt && ne.wake();
          const wt = ne.resolveColor(Ku(P.parentElement));
          if (Ze = [wt[0], wt[1], wt[2]], L) {
            const Ke = U.current.optics, Fe = 0.2126 * Ze[0] + 0.7152 * Ze[1] + 0.0722 * Ze[2], nt = (Ke == null ? void 0 : Ke.tintColor) || getComputedStyle(P).getPropertyValue("--glass-tint").trim() || (Fe > 0.5 ? "" : ((Xn = Ke == null ? void 0 : Ke.dark) == null ? void 0 : Xn.tintColor) ?? ""), gt = nt ? ne.resolveColor(nt) : null, qt = gt ? [gt[0], gt[1], gt[2]] : Fe > 0.5 ? [1, 1, 1] : [0, 0, 0], Rn = 0.2126 * qt[0] + 0.7152 * qt[1] + 0.0722 * qt[2] > 0.5 ? "light" : "dark";
            P.dataset.glassTone !== Rn && (P.dataset.glassTone = Rn), me = Rn === "dark", Se = [qt, qt];
            const It = me ? { ...Ke, ...Ke == null ? void 0 : Ke.dark } : Ke, Qt = It != null && It.borderColor && (It.borderAlpha ?? 0) > 0 ? ne.resolveColor(It.borderColor) : null;
            T = Qt ? [[Qt[0], Qt[1], Qt[2]], [Qt[0], Qt[1], Qt[2]]] : null, W = Qt ? Ce(((It == null ? void 0 : It.borderAlpha) ?? 0) * Qt[3]) : 1;
            const Cn = ((It == null ? void 0 : It.outlineAlpha) ?? 0) > 0 ? ne.resolveColor((It == null ? void 0 : It.outlineColor) || "#000000") : null;
            N = Cn ? { color: [Cn[0], Cn[1], Cn[2]], alpha: Ce(((It == null ? void 0 : It.outlineAlpha) ?? 0) * Cn[3]) } : null, Me = 1, Ne = !0;
          } else {
            const Ke = "glassReady" in P.dataset, Fe = P.style.transition;
            P.style.transition = "none", Ke && delete P.dataset.glassReady;
            const nt = getComputedStyle(P), gt = ne.resolveColor(nt.backgroundColor), qt = nt.borderTopStyle === "solid" && parseFloat(nt.borderTopWidth) || 0, Rn = ne.resolveColor(nt.borderTopColor), It = nt.backgroundImage !== "none" || nt.borderTopStyle !== "solid" && nt.borderTopStyle !== "none";
            Ke && (P.dataset.glassReady = "", getComputedStyle(P).backgroundColor), P.style.transition = Fe;
            const Qt = Go(Ze, [gt[0], gt[1], gt[2]], gt[3]), Cn = qt > 0 && Rn[3] > 0.02 ? Go(Qt, [Rn[0], Rn[1], Rn[2]], Rn[3]) : null;
            Te = It || gt[3] < 0.02 && !Cn;
            const cn = Ne ? Go(Se[0], Se[1], Me) : Qt, ja = Ne && T ? Go(T[0], T[1], Me) : Cn ?? Qt, kt = Ne && (cn.some((Lt, pa) => Math.abs(Lt - Qt[pa]) > 4e-3) || !!T != !!Cn);
            Se = [cn, Qt], T = Cn ? [ja, Cn] : null, Me = kt ? 0 : 1, Ne = !0, kt && ne.wake();
          }
        }
        if (Y < 2 || ae < 2) return null;
        if (Te)
          return At && (At = !1, delete P.dataset.glassReady), null;
        const jn = Ce(Jt.x, -0.12, 1.15), hn = Math.max(0.5, He.x), mn = en(1, Math.min(Xp, Hn()), jn) / hn, gn = ae * Yp / hn, qn = it.length > 0, In = oe ? Ce(Pe.x, 0, qn ? 1.2 : 1.06) : 0, Kn = qn ? Be * In : ae * (1 + wx) * In, ma = Math.max(1, U.current.restHeight ?? ae), Bn = ae / 2 * mn + gn * St.x, Ha = (Y / 2 - ae / 2) * mn + gn * en(Rt.x - St.x, Rt.x * 0.5, Tl(0, 0.15, In)), ga = qn ? Math.ceil((it[it.length - 1].x - (Y / 2 - Be)) * El.overshoot) + 2 : 0, sl = Math.max(Y / 2 * mn + gn * Rt.x, !qn && In > 1e-3 ? Ha + Bn : 0), Gn = ((za = ce.pulled) == null ? void 0 : za.sx) ?? 1, Tn = ((ct = ce.pulled) == null ? void 0 : ct.sy) ?? 1, Al = Gn === 1 && Tn === 1 ? 0 : Math.max(Y, ae) <= bn.smallUntil ? bn.smallStretchMax : bn.stretchMax, xt = b ? Math.ceil(Yv(ae) / 4) + 3 : 0, mt = U.current.optics, Ql = ((mt == null ? void 0 : mt.shadow) ?? 1) > 0, ul = (b ? 34 : 34 * 0.6) * Math.max(0.05, (mt == null ? void 0 : mt.shadowSoftness) ?? 1) * 1.5, Zl = ((b ? 22 : 22 * 0.5) * Math.max(0, (mt == null ? void 0 : mt.shadowOffset) ?? 1) * 1.6 + ul) / Fr, Rl = Ql && ((mt == null ? void 0 : mt.shadowSoftness) ?? 1) > 1 ? Math.ceil(ma * ul / Fr) + 8 : 0, Cl = (mt == null ? void 0 : mt.bendMode) !== "bezel" ? 0 : mt.bendDepth === void 0 ? Math.min(0.3 * Math.min(Y, ae), 36) : Ce(mt.bendDepth) * Math.min(Y, ae) / 2, la = Cl > 0 ? { depth: Cl, bend: ((mt == null ? void 0 : mt.refraction) ?? 2) * 0.5 * Cl, zoom: mt == null ? void 0 : mt.zoom, split: 0.2 * Math.max(0, (mt == null ? void 0 : mt.dispersion) ?? 0.6), shine: mt == null ? void 0 : mt.rimShine } : void 0, x = la && la.bend < 0 ? Math.ceil(-la.bend) + 2 : 0, S = Math.max(8, Math.ceil(sl * (1 + Al) - Y / 2 + 2), xt, ga, Rl, x), Z = Math.max(10, Math.ceil(Bn * (1 + Al) - ae / 2 + 2), xt, Math.ceil(Rl / 3), x), K = Math.max(Ql ? Math.round(ma * Math.max(0.8, Zl + 0.08) + 4) + (Rl ? 8 : 0) : Z, x), O = Z + (M > 0 || B > 0 ? (Ed - (Math.ceil(ae) + Z + K) % Ed) % Ed : 0), I = M > 0 && !D ? (Md - (Math.ceil(Y) + 2 * S) % Md) % Md : 0, ie = `${S + Y / 2}px ${O + ae / 2}px`, de = Gn === 1 && Tn === 1 ? "" : `${(1 / Gn).toFixed(6)} ${(1 / Tn).toFixed(6)}`;
        (de !== kn || de && ie !== Mn) && (F.style.transformOrigin = Mn = ie, F.style.scale = kn = de);
        const ve = P.getBoundingClientRect(), ye = Ce(Jt.x), we = ma / Fr, Ae = en(Fr * 0.42, 62, ye), _e = re === null ? 999 : re * (Bn / (ae / 2)), Xe = Qe ? Qe.map((_t) => _t * (Bn / (ae / 2))) : void 0, { tint: $e, blur: nn, optics: xe } = U.current, pn = Math.max(Ce((xe == null ? void 0 : xe.light) ?? 1, 0, 3), 1e-4), Xt = ae * 0.34 * Tn * Tl(0, 0.15, In) * (1 - Tl(0.8, 1, In)), An = Math.hypot(Bn * Tn, Kn * mn * Gn / 2) - Bn * Tn, ln = qn ? it.flatMap((_t, Yt) => {
          var wt;
          const Vt = Math.min(((wt = tt[Yt]) == null ? void 0 : wt.x) ?? 0, 1 + El.overshoot), un = en(El.seed, 1, Tl(0, Math.min(1, El.grown + Yt * El.grownStep), Vt)), Dt = en(en(it[0].x, _t.x, Ce(El.from)), _t.x, Vt);
          if (je(Yt, Dt - _t.x, un, Ce(Vt)), Vt <= 1e-3) return [];
          const xn = ma * El.softness * Tl(0, 0.15, Vt) * (1 - Tl(0.8, 1, Vt));
          return [{ x: Dt, y: _t.y, r: _t.r * un, k: xn * (1 - 0.6 * st) }];
        }) : void 0;
        return {
          // The canvas is placed against the padding box; the glass is measured on the border box.
          left: -S - P.clientLeft,
          top: -O - P.clientTop,
          width: Y + 2 * S + I,
          height: ae + O + K,
          unit: we,
          cx: S + Y / 2,
          cy: O + ae / 2,
          hx: ((Y / 2 - Kn / 2) * mn + gn * Rt.x) * Gn,
          hy: Bn * Tn,
          radius: _e,
          corners: Xe,
          bodyX: -Kn / 2 * mn * Gn,
          droplets: ln,
          droplet: !qn && In > 1e-3 ? {
            x: Ha * Gn,
            r: Bn * Tn,
            k: en(Xt, Math.min(Xt, 4 * An), st)
          } : void 0,
          // Shading bands deeper than a square corner would meet in diagonal seams: the bevel
          // stays within the corner, and the bend keeps the depth it has on a pill.
          bevel: (re === null ? Ae : Math.min(Ae, _e / we * 1.2)) * Math.max(0.05, (xe == null ? void 0 : xe.bevel) ?? 1),
          band: re === null || oe ? void 0 : Ae * 0.35 * Math.max(0.05, (xe == null ? void 0 : xe.bendDepth) ?? 1),
          shadow: 0.12 * en(0.55, 1, ye) * Math.max(0, (xe == null ? void 0 : xe.shadow) ?? 1) / pn,
          shadowSoftness: 34 * en(0.6, 1, ye) * Math.max(0.05, (xe == null ? void 0 : xe.shadowSoftness) ?? 1),
          shadowOffset: 22 * en(0.5, 1, ye) * Math.max(0, (xe == null ? void 0 : xe.shadowOffset) ?? 1),
          shadowFlush: xe == null ? void 0 : xe.shadowFlush,
          strength: pn,
          tune: xe && {
            rim: xe.rim,
            rimWidth: xe.rimWidth,
            fresnel: xe.fresnel,
            inner: xe.inner,
            reflection: xe.reflection,
            caustic: xe.caustic,
            mirror: xe.mirror,
            bendCurve: xe.bendCurve,
            bendDepth: xe.bendDepth,
            saturation: xe.saturation,
            frostEdge: xe.frostEdge
          },
          color: Go(Se[0], Se[1], Me),
          border: T ? Go(T[0], T[1], Me) : void 0,
          borderAlpha: L ? W : void 0,
          borderWidth: L ? xe == null ? void 0 : xe.borderWidth : void 0,
          outline: L && N ? { ...N, width: Math.max(0, (xe == null ? void 0 : xe.outlineWidth) ?? 1) } : void 0,
          surface: Ze,
          edgeClear: 0.2,
          cursorLight: (xe == null ? void 0 : xe.cursorLight) ?? !0,
          pointerLight: !0,
          // What the rim of clear glass mirrors: the page around it. Tinted glass mirrors nothing.
          reflection: L ? {
            height: ma,
            live: f,
            paint: (_t, Yt) => {
              const Vt = P.getBoundingClientRect(), un = { left: Vt.left + (Vt.width - Y) / 2 - S, top: Vt.top + (Vt.height - ae) / 2 - O, width: Y + 2 * S + I, height: ae + O + K };
              Xv(_t, (c ? P.closest(c) : null) ?? document.body, un, Yt, {
                skip: (Dt) => Dt === P || Dt.hasAttribute("data-glass-skip") || !!m && Dt.matches(m),
                onStale: Ye
              });
            }
          } : void 0,
          refraction: L ? {
            paint: (_t) => {
              _t.translate(S, O);
              const Yt = mx(Ze), Vt = Yt !== fe.fill;
              fe.fill = Yt, _t.fillStyle = Yt, _t.fillRect(-S, -O, Y + 2 * S + I, ae + O + K);
              const un = (c ? P.closest(c) : null) ?? document.body, Dt = P.getBoundingClientRect(), xn = Dt.left + (Dt.width - Y) / 2, wt = Dt.top + (Dt.height - ae) / 2, Ke = _t.canvas, Fe = `${Ke.width}:${Ke.height}:${Math.round(xn * 2)}:${Math.round(wt * 2)}:${Math.round(scrollX)}:${Math.round(scrollY)}`, nt = performance.now();
              fe.ctx || (fe.ctx = fe.canvas.getContext("2d"));
              const gt = { left: xn - S, top: wt - O, right: xn + Y + S, bottom: wt + ae + K }, qt = xn - fe.lx + scrollX - fe.sx, Rn = wt - fe.ly + scrollY - fe.sy, It = fe.pinned.filter((vt) => {
                const zn = vt.getBoundingClientRect();
                return zn.width > 0 && zn.height > 0 && zn.right > gt.left && zn.left < gt.right && zn.bottom > gt.top && zn.top < gt.bottom;
              }), Qt = scrollX === fe.sx && scrollY === fe.sy ? It.every((vt) => fe.painted.includes(vt)) : fe.rigid && !It.length && !fe.pins.some((vt) => vt.right > qt - S && vt.left < qt + Y + S && vt.bottom > Rn - O && vt.top < Rn + ae + K), Cn = !f && Qt && fe.size === `${Ke.width}:${Ke.height}` && Math.abs(qt) < 0.05 && Math.abs(Rn) < 0.05, cn = _t.getTransform(), ja = Fe !== fe.key, kt = !f && fe.ex + fe.ey > 0 && Qt && cn.a === fe.a && cn.d === fe.d && qt - S > fe.box.left - 0.05 && Rn - O > fe.box.top - 0.05 && qt + Y + S < fe.box.right + 0.05 && Rn + ae + K < fe.box.bottom + 0.05, Lt = fe.scrolled;
              fe.scrolled = !1, fe.near !== ce.near && (fe.near = ce.near, fe.stale = !0);
              const pa = nt - fe.at > (f ? 12 : 120), qa = Cn && Lt, va = !!fe.ctx && (fe.stale || (kt ? Vt : ja && !Cn || pa && !qa));
              if (clearTimeout(fe.timer), fe.timer = 0, fe.ctx && va) {
                fe.stale = !1, fe.key = Fe, fe.at = nt, fe.size = `${Ke.width}:${Ke.height}`, fe.lx = xn, fe.ly = wt, fe.sx = scrollX, fe.sy = scrollY;
                const vt = f ? 0 : M, zn = f ? 0 : B, fl = Math.round(vt * cn.a), Pa = Math.round(zn * cn.d);
                fe.ex = fl, fe.ey = Pa, fe.a = cn.a, fe.d = cn.d, fe.e = cn.e, fe.f = cn.f, fe.box = { left: -S - vt, top: -O - zn, right: Y + S + vt, bottom: ae + K + zn };
                const Ci = { left: gt.left - vt, top: gt.top - zn, right: gt.right + vt, bottom: gt.bottom + zn };
                (fe.canvas.width !== Ke.width + 2 * fl || fe.canvas.height !== Ke.height + 2 * Pa) && (fe.canvas.width = Ke.width + 2 * fl, fe.canvas.height = Ke.height + 2 * Pa);
                const Oa = fe.ctx;
                Oa.setTransform(1, 0, 0, 1, 0, 0), Oa.clearRect(0, 0, fe.canvas.width, fe.canvas.height), Oa.setTransform(cn.a, cn.b, cn.c, cn.d, cn.e + fl, cn.f + Pa);
                const Pn = { pinned: [], touched: !1, loose: !1 };
                Zu(Oa, un, {
                  origin: { left: xn, top: wt },
                  region: Ci,
                  // (What is pinned to the viewport is pictured where the glass itself is, not in the room around it.)
                  pinnedIn: gt,
                  skip: (wa) => {
                    var On;
                    return wa === P || wa.hasAttribute("data-glass-skip") || !!((On = ce.near) != null && On.includes(wa)) || !!m && wa.matches(m);
                  },
                  onStale: () => {
                    fe.stale = !0, ce.dirty = !0, ne.wake();
                  },
                  found: Pn
                }), fe.pinned = Pn.pinned, fe.rigid = !Pn.loose, fe.painted = [], fe.pins = [];
                for (const wa of Pn.touched ? Pn.pinned : []) {
                  const On = wa.getBoundingClientRect();
                  On.width > 0 && On.height > 0 && On.right > gt.left && On.left < gt.right && On.bottom > gt.top && On.top < gt.bottom && (fe.painted.push(wa), fe.pins.push({ left: On.left - xn, top: On.top - wt, right: On.right - xn, bottom: On.bottom - wt }));
                }
              }
              _t.save(), _t.setTransform(1, 0, 0, 1, 0, 0);
              const Ia = kt && !va, cl = Ia ? -Math.round(fe.ex + fe.a * qt + fe.e - cn.e) : -fe.ex, wn = Ia ? -Math.round(fe.ey + fe.d * Rn + fe.f - cn.f) : -fe.ey;
              _t.drawImage(fe.canvas, cl, wn), _t.restore(), (Ia ? !Cn || !Lt && nt - fe.at > Du.after : qa && pa && !va) && Sx(
                (vt) => fe.timer = vt,
                () => {
                  fe.stale = !0, ce.repaint = !0, ne.wake();
                }
              );
              const zl = `${Ke.width}:${Ke.height}:${cl}:${wn}`, Ol = zl !== fe.read;
              return fe.read = zl, Ia && Ol && (Fv = nt), va || Vt || Ol;
            },
            refract: en(44, 37, ye) * Math.max(0, (xe == null ? void 0 : xe.refraction) ?? 1),
            magnify: Math.max(0, (xe == null ? void 0 : xe.magnify) ?? 0),
            dispersion: Math.max(0, (xe == null ? void 0 : xe.dispersion) ?? 0.12),
            blurCenter: Math.max(0, (xe == null ? void 0 : xe.clearBlur) ?? 0.35),
            blurEdge: Math.max(0, (xe == null ? void 0 : xe.clearBlurEdge) ?? 2.2),
            frost: Ce(me ? ((at = xe == null ? void 0 : xe.dark) == null ? void 0 : at.tint) ?? $e : $e),
            blur: nn,
            blurMix: xe == null ? void 0 : xe.frostMix,
            radial: (xe == null ? void 0 : xe.bendMode) === "radial" ? 0.065 * Math.max(0, (xe == null ? void 0 : xe.refraction) ?? 1) : void 0,
            bezel: la
          } : void 0,
          screenX: ve.left + ve.width / 2,
          screenY: ve.top + ve.height / 2,
          // The host's scale on screen (its own and its ancestors'), without a pull's stretch, which the canvas undoes.
          scale: ve.width / Math.max(Y * Gn, 1e-3)
        };
      },
      drawn: () => {
        At || (At = !0, P.dataset.glassReady = "");
      },
      lost: () => {
        delete P.dataset.glassReady, ce.grow = 1;
      }
    }, qe = () => P.matches(":disabled, [aria-disabled='true']"), Ye = () => {
      ce.dirty = !0, ne.wake();
    };
    te.current = Ye, pe.current = () => {
      !b || P.matches(":disabled") || (oe && _.current === "merged" && Pe.x >= Qp ? ot = !0 : Ot(), Ye());
    }, J.current = () => {
      !b || P.matches(":disabled") || (Re && (Rt.v += yu.x, St.v += yu.y), ut = Math.max(0, G.current ?? Vp), ne.light(ce), Ye());
    }, Fp.set(P, () => {
      ne.light(ce), Ye();
    });
    const ht = () => Fp.delete(P), jt = () => {
      !b || qe() || (he = !0, ne.wake());
    }, yt = () => {
      he = !1, ne.wake();
    }, rt = (Ie) => {
      !b || Ie.pointerType !== "mouse" || qe() || (Re = !0, Ye());
    }, We = () => {
      he = !1, Re = !1, Ye();
    }, Je = (g ? P.closest(g) : null) ?? P;
    Je !== P && (ce.pressArea = Je), Je.addEventListener("pointerdown", jt), Je.addEventListener("pointerup", yt), Je.addEventListener("pointercancel", yt), Je.addEventListener("pointerenter", rt), Je.addEventListener("pointerleave", We);
    const $t = new IntersectionObserver(([Ie]) => {
      ce.visible = Ie.isIntersecting, Ye();
    });
    $t.observe(P);
    const fn = new ResizeObserver(Ye);
    fn.observe(P), P.addEventListener("glass-measure", Ye);
    const dn = new MutationObserver(Ye);
    dn.observe(P, {
      childList: !0,
      attributes: !0,
      attributeFilter: ["class", "disabled", "aria-pressed", "aria-checked", "aria-selected", "aria-expanded", "data-state"]
    });
    const Zn = (Ie) => {
      const jn = Ie.target instanceof Element ? Ie.target : null;
      if (!jn) fe.scrolled = !0;
      else if (jn.contains(P)) fe.stale = !0;
      else {
        const hn = jn.getBoundingClientRect(), mn = F.getBoundingClientRect();
        if (!(hn.right > mn.left && hn.left < mn.right && hn.bottom > mn.top && hn.top < mn.bottom)) return;
      }
      ce.repaint = !0, ne.wake();
    };
    return L && addEventListener("scroll", Zn, { passive: !0, capture: !0 }), ne.add(ce), () => {
      ne.remove(ce), clearTimeout(fe.timer), V.clearRect(0, 0, F.width, F.height), $t.disconnect(), fn.disconnect(), P.removeEventListener("glass-measure", Ye), dn.disconnect(), removeEventListener("scroll", Zn, { capture: !0 }), Je.removeEventListener("pointerdown", jt), Je.removeEventListener("pointerup", yt), Je.removeEventListener("pointercancel", yt), Je.removeEventListener("pointerenter", rt), Je.removeEventListener("pointerleave", We), delete P.dataset.glassReady, delete P.dataset.glassTone, P.style.removeProperty("--glass-bend");
      for (const Ie of it) for (const jn of ["--glass-drop-x", "--glass-drop-size", "--glass-drop-out"]) Ie.el.style.removeProperty(jn);
      F.style.scale = "", te.current = null, J.current = null, pe.current = null, ht();
    };
  }, [a, c, f, M, B, D, m, g, p, b, z]), /* @__PURE__ */ le.jsxs(le.Fragment, { children: [
    /* @__PURE__ */ le.jsx(Vv, {}),
    /* @__PURE__ */ le.jsx(
      "canvas",
      {
        ref: E,
        "aria-hidden": !0,
        style: { position: "absolute", zIndex: -1, maxWidth: "none", pointerEvents: "none", width: 0, height: 0 }
      }
    )
  ] });
}
const da = {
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
}, Mx = 120, Tx = `#version 300 es
in vec2 aPos;
out vec2 vUV;
void main() {
  vUV = aPos * 0.5 + 0.5;
  vUV.y = 1.0 - vUV.y;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`, Ax = `#version 300 es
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
}`, xu = 0.19;
function Rx(a, i, s, u) {
  const c = (m) => m * a * Math.exp(-m / s) + i * Math.exp(-2 * m / s);
  if (a * s / Math.E + i * Math.exp(-96 / s) < xu) return 0;
  if (c(u) >= xu) return u;
  let f = Math.min(s, u);
  if (c(f) < xu) return f;
  let d = u;
  for (let m = 0; m < 24; m++) {
    const g = (f + d) / 2;
    c(g) >= xu ? f = g : d = g;
  }
  return d;
}
let Xo;
function Qv() {
  if (Xo !== void 0) return Xo;
  Xo = null;
  const a = document.createElement("canvas"), i = a.getContext("webgl2", { alpha: !0, premultipliedAlpha: !0, antialias: !1 }), s = document.createElement("canvas"), u = s.getContext("2d");
  if (!i || !u) return null;
  const c = (b, v) => {
    const w = i.createShader(b);
    return w ? (i.shaderSource(w, v), i.compileShader(w), w) : null;
  }, f = c(i.VERTEX_SHADER, Tx), d = c(i.FRAGMENT_SHADER, Ax), m = i.createProgram();
  if (!f || !d || !m) return null;
  if (i.attachShader(m, f), i.attachShader(m, d), i.linkProgram(m), !i.getProgramParameter(m, i.LINK_STATUS)) {
    for (const b of [f, d]) i.getShaderParameter(b, i.COMPILE_STATUS) || console.warn("[liquid-glass] gather shader failed to compile", i.getShaderInfoLog(b));
    return null;
  }
  i.useProgram(m), i.bindBuffer(i.ARRAY_BUFFER, i.createBuffer()), i.bufferData(i.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), i.STATIC_DRAW);
  const g = i.getAttribLocation(m, "aPos");
  i.enableVertexAttribArray(g), i.vertexAttribPointer(g, 2, i.FLOAT, !1, 0, 0), i.uniform1i(i.getUniformLocation(m, "uPage"), 0);
  const p = {};
  for (const b of ["uRes", "uDpr", "uO", "uSpan", "uReach", "uScale", "uGather", "uHaze", "uFront", "uWidth", "uRing", "uLean", "uWave", "uSplit", "uKeep", "uKeepR"]) p[b] = i.getUniformLocation(m, b);
  return a.setAttribute("aria-hidden", "true"), a.setAttribute("data-glass-skip", ""), a.setAttribute("data-glass-gather", ""), a.style.cssText = "position:fixed;z-index:2147482999;pointer-events:none;margin:0", a.addEventListener("webglcontextlost", () => {
    Wa == null || Wa.end(), Xo = null;
  }), Xo = { canvas: a, gl: i, at: p, tex: null, tw: 0, th: 0, picture: s, ctx: u }, Xo;
}
let Wa = null;
function Cx(a, i, s, u) {
  if (!zx()) return null;
  const c = es(), f = Qv();
  if (!c || !f) return null;
  const { canvas: d, gl: m, at: g, picture: p, ctx: b } = f, v = Math.max(120, i.span ?? da.span), w = v * da.reach, z = Math.max(0, Math.floor(a.x - w)), R = Math.max(0, Math.ceil(i.above ?? 0), Math.floor(a.y - w)), C = Math.min(innerWidth, Math.ceil(a.x + w)), E = Math.min(innerHeight, Math.ceil(a.y + w)), _ = C - z, M = E - R;
  if (_ < 8 || M < 8) return null;
  const B = Math.min(2, devicePixelRatio || 1), D = (Wa == null ? void 0 : Wa.gather) ?? 0;
  Wa == null || Wa.end();
  const U = (N) => {
    var me;
    return N.hasAttribute("data-glass-skip") || !!((me = i.skip) != null && me.call(i, N));
  };
  let te = !1;
  const J = () => {
    te = !1, b.setTransform(B, 0, 0, B, 0, 0), b.fillStyle = Ku(document.body), b.fillRect(0, 0, _, M), Zu(b, document.body, { origin: { left: z, top: R }, region: { left: z, top: R, right: C, bottom: E }, skip: U, onStale: () => void (te = !0) }), m.texSubImage2D(m.TEXTURE_2D, 0, 0, 0, m.RGBA, m.UNSIGNED_BYTE, p), m.generateMipmap(m.TEXTURE_2D);
  }, G = () => document.getAnimations().some((N) => {
    var Te;
    if (N.playState !== "running") return !1;
    const me = (Te = N.effect) == null ? void 0 : Te.target;
    if (!me) return !1;
    for (let Ne = me; Ne; Ne = Ne.parentElement) if (U(Ne)) return !1;
    const Me = me.getBoundingClientRect();
    return Me.width > 0 && Me.height > 0 && Me.right > z && Me.left < C && Me.bottom > R && Me.top < E;
  });
  p.width = Math.round(_ * B), p.height = Math.round(M * B), d.width = p.width, d.height = p.height, d.style.left = `${z}px`, d.style.top = `${R}px`, d.style.width = `${_}px`, d.style.height = `${M}px`, m.viewport(0, 0, d.width, d.height), m.activeTexture(m.TEXTURE0), !f.tex || f.tw !== p.width || f.th !== p.height ? (f.tex && m.deleteTexture(f.tex), f.tex = m.createTexture(), m.bindTexture(m.TEXTURE_2D, f.tex), m.texParameteri(m.TEXTURE_2D, m.TEXTURE_WRAP_S, m.CLAMP_TO_EDGE), m.texParameteri(m.TEXTURE_2D, m.TEXTURE_WRAP_T, m.CLAMP_TO_EDGE), m.texParameteri(m.TEXTURE_2D, m.TEXTURE_MAG_FILTER, m.LINEAR), m.texParameteri(m.TEXTURE_2D, m.TEXTURE_MIN_FILTER, m.LINEAR_MIPMAP_LINEAR), m.texStorage2D(m.TEXTURE_2D, Math.floor(Math.log2(Math.max(p.width, p.height))) + 1, m.RGBA8, p.width, p.height), f.tw = p.width, f.th = p.height) : m.bindTexture(m.TEXTURE_2D, f.tex), J();
  let pe = performance.now();
  const Ee = Ce(v / 600, 0.25, 1), ee = 0.5 * w / Math.sqrt(da.tight);
  m.uniform2f(g.uRes, _, M), m.uniform1f(g.uDpr, B), m.uniform2f(g.uO, a.x - z, a.y - R), m.uniform1f(g.uSpan, v), m.uniform1f(g.uReach, w), m.uniform1f(g.uScale, Ee), m.uniform1f(g.uWidth, ee);
  const F = da.pull, P = da.falloff * v, V = (i.haze ?? da.haze) * Ee;
  m.uniform2f(g.uLean, F, da.falloff), m.uniform4f(g.uWave, i.haze ?? da.haze, da.crest, da.trough, da.wake), m.uniform1f(g.uSplit, da.split);
  const ne = i.keep && parseFloat(getComputedStyle(i.keep).borderTopLeftRadius) || 0;
  let L = "";
  const Y = () => {
    var Me;
    const N = (Me = i.keep) == null ? void 0 : Me.getBoundingClientRect(), me = N ? `${N.left},${N.top},${N.width},${N.height}` : "";
    !N || me === L || (L = me, m.uniform4f(g.uKeep, N.left + N.width / 2 - z, N.top + N.height / 2 - R, N.width / 2, N.height / 2), m.uniform1f(g.uKeepR, Math.min(N.width / 2, N.height / 2, ne)));
  };
  m.uniform4f(g.uKeep, 0, 0, 0, 0), m.uniform1f(g.uKeepR, 0), Y();
  const ae = performance.now();
  let oe = !1, re = () => {
  };
  const Qe = () => {
    oe || (oe = !0, re(), removeEventListener("scroll", Ze, { capture: !0 }), removeEventListener("resize", Qe), d.remove(), Wa === Se && (Wa = null));
  }, Ze = () => {
    u != null && u() || Qe();
  }, Se = { end: Qe, gather: D };
  Wa = Se;
  let T = !0;
  const W = () => {
    var fe;
    if (oe) return !1;
    const N = performance.now();
    u != null && u() || (te ? J() : N - pe >= Mx && (pe = N, G() && J())), (fe = i.keep) != null && fe.isConnected && !(u != null && u()) && Y();
    const me = s(N - ae, D, w);
    if (!me)
      return Qe(), !1;
    Se.gather = me.gather;
    const Me = me.ring > 0 ? w : Rx(Math.abs(me.gather) * F, Math.abs(me.haze) * V, P, w);
    if (Me <= 0)
      return T || (T = !0, m.clearColor(0, 0, 0, 0), m.clear(m.COLOR_BUFFER_BIT)), !0;
    T = !1, m.uniform1f(g.uGather, me.gather), m.uniform1f(g.uHaze, me.haze), m.uniform1f(g.uFront, me.front), m.uniform1f(g.uRing, me.ring), m.clearColor(0, 0, 0, 0), m.clear(m.COLOR_BUFFER_BIT);
    const Te = Math.max(0, Math.floor((a.x - z - Me - 1) * B)), Ne = Math.min(d.width, Math.ceil((a.x - z + Me + 1) * B)), he = Math.max(0, Math.floor((a.y - R - Me - 1) * B)), Re = Math.min(d.height, Math.ceil((a.y - R + Me + 1) * B)), At = Ne - Te < d.width || Re - he < d.height;
    return At && (m.enable(m.SCISSOR_TEST), m.scissor(Te, d.height - Re, Math.max(0, Ne - Te), Math.max(0, Re - he))), m.drawArrays(m.TRIANGLES, 0, 3), At && m.disable(m.SCISSOR_TEST), !0;
  };
  return addEventListener("scroll", Ze, { capture: !0, passive: !0 }), addEventListener("resize", Qe), m.clearColor(0, 0, 0, 0), m.clear(m.COLOR_BUFFER_BIT), document.body.appendChild(d), re = c.drive(W), { end: Qe, canvas: d };
}
function zx() {
  return typeof window > "u" || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches ? !1 : !!es() && !!Qv();
}
const Kp = 2;
function Ox(a, i = {}) {
  let s = 0, u = 0, c = 0, f = 0, d = !1;
  const m = Cx(
    a,
    i,
    (g, p, b) => ({ gather: s, haze: u, front: c * b, ring: f }),
    () => d
  );
  return m && {
    lean: (g, p = g) => {
      s = Ce(g, 0, Kp), u = Ce(p);
    },
    ripple: (g, p) => {
      c = Ce(g), f = Ce(p, 0, Kp);
    },
    still: () => void (d = !0),
    end: m.end,
    canvas: m.canvas
  };
}
const Wp = {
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
function _x(a) {
  const i = {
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
    palette: Wp.colorful
  };
  return a !== "center" ? i : {
    ...i,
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
    palette: Wp.green,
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
function Zv(a) {
  return a.anticipation + Math.max(a.travel * 0.6, a.linger + a.rimFade, a.linger + a.hairlineLinger + a.hairlineFade, a.particleLife);
}
function sh(a, i, s, u) {
  const c = (f, d, m) => {
    const g = 1 - f;
    return 3 * g * g * f * d + 3 * g * f * f * m + f * f * f;
  };
  return (f) => {
    if (f <= 0) return 0;
    if (f >= 1) return 1;
    let d = 0, m = 1;
    for (let g = 0; g < 24; g++) {
      const p = (d + m) / 2;
      c(p, a, s) < f ? d = p : m = p;
    }
    return c((d + m) / 2, i, u);
  };
}
const Kv = sh(0.22, 1, 0.36, 1);
let Gr = [0.22, 1, 0.36, 1], Jp = Kv;
function Nx(a) {
  const i = a.easeX1 ?? 0.22, s = a.easeY1 ?? 1, u = a.easeX2 ?? 0.36, c = a.easeY2 ?? 1;
  return i === 0.22 && s === 1 && u === 0.36 && c === 1 ? Kv : ((i !== Gr[0] || s !== Gr[1] || u !== Gr[2] || c !== Gr[3]) && (Gr = [i, s, u, c], Jp = sh(Math.min(Math.max(i, 0), 1), s, Math.min(Math.max(u, 0), 1), c)), Jp);
}
const $p = sh(0.42, 0, 0.58, 1), ha = (a, i, s) => {
  const u = Math.min(Math.max((s - a) / (i - a), 0), 1);
  return u * u * (3 - 2 * u);
};
function Wv() {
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
const qu = 60, Dx = 1.4, kx = 0.22, Bx = 0.5, Lx = 100, Ux = 0.45, Hx = 0.2, jx = 0.55;
function qx(a, i, s, u, c, f, d) {
  const m = Zv(c), g = Math.min(Math.max(a, 0), 1) * m, p = g - c.anticipation, b = ha(0, Math.max(c.anticipation, 1e-3), g), v = Math.min(Math.max(p / c.travel, 0), 1), w = Nx(c)(v), z = c.type === "center", R = c.type === "horizontal", C = z ? 1 : Dx, E = i.x + i.w / 2, _ = i.y + i.h / 2, M = Math.min(i.w, i.h) / 2, B = R ? i.h : i.w, D = z ? 0 : Math.max(0, B / 2 - M), U = R ? Math.PI / 2 : 0, te = Math.cos(U), J = Math.sin(U);
  let G = 0;
  const pe = G * B / 2 * c.orientation, Ee = G * c.orientation * Ux, ee = U + Ee, F = ha(0, 0.45, w), P = Math.cos(ee), V = Math.sin(ee);
  let ne = 0;
  for (let W = 0; W < 4; W++) {
    const N = (W & 1 ? s : 0) - E - pe * te, me = (W & 2 ? u : 0) - _ - pe * J;
    ne = Math.max(ne, Math.hypot((P * N + V * me) * C, -V * N + P * me));
  }
  const L = ne + (c.swell + qu) * C, Y = 1 - ha(Hx, jx, v), ae = M + Math.max(c.launchGap, 0), oe = p < 0 ? ae + c.inhale * (1 - b) : ae + (L + Lx - ae) * w, re = Math.min(Bx * Math.max(c.gatherGlow, 0), 1), Qe = M - c.rimSoftness, Ze = ne + (c.rimSoftness + c.swell) * C, Se = d ?? Wv(), T = ha(0, 0.1, w);
  return Se.ox = E + pe * T * te, Se.oy = _ + pe * T * J, Se.tilt = U + Ee * T, Se.spine = D * (1 - F), Se.radius = oe, Se.moved = w, Se.squash = 1 + (C - 1) * ha(0, 0.5, w), Se.time = g, Se.energy = ha(0, 0.05, v) * Y, Se.swell = c.swell * ha(0, 0.3, w), Se.width = s, Se.height = u, Se.gravity = c.pull * b * (1 - ha(0, kx, p)), Se.glow = p < 0 ? re * b : (re + (1 - re) * ha(0, 0.07, v)) * Y, Se.clearRadius = Qe + (Ze - Qe) * $p((p - c.linger) / Math.max(c.rimFade, 0.01)), Se.hairClearRadius = Qe + (Ze - Qe) * $p((p - c.linger - c.hairlineLinger) / Math.max(c.hairlineFade, 0.01)), Se.rim = c.rimStrength * ha(0, 0.1, v) * (1 - ha(0.9, 1, g / m)), Se.sparkle = ha(0, Math.max(c.anticipation, 1e-3) * 0.35, g), Se.flying = Math.max(p, 0), Se.launched = p > 0, Se.hasCleared = oe > L, Se.ring = z, Se.sideways = R, Se.hold = z ? M : 0, Se;
}
const Ko = 7, Gx = new Float32Array(Ko * 3), Td = (a, i, s) => {
  const u = Math.sin(a * i + s) * 43758.5453;
  return u - Math.floor(u);
};
function Xx(a, i, s, u, c) {
  const f = Math.max(i / 2 - u, 0), d = Math.max(s / 2 - u, 0), m = 4 * (f + d + 0.5 * Math.PI * u), g = Gx;
  for (let p = 0; p < Ko; p++) {
    const b = Td(p, 12.9898, 1.3), v = Td(p, 78.233, 4.1), w = Td(p, 39.425, 2.7), z = m * (p + 0.35 * b) / Ko + a * (-22 + 44 * v) * (1 + 2 * c), R = m / Ko * (0.2 + 0.25 * w), C = (0.25 + 0.3 * c) * Math.sin(a * (1.1 + 1.2 * b) * (1 + c) + p * 2.4);
    g[p * 3] = z, g[p * 3 + 1] = R, g[p * 3 + 2] = (0.2 + 2.6 * v) * (1 + C);
  }
  return g;
}
const Yx = 0.22, Fx = 0.3, wu = (a, i, s) => {
  const u = Math.sin(a * 12.9898 + i * 78.233 + s * 37.719) * 43758.5453;
  return u - Math.floor(u);
};
function Vx(a) {
  const i = [];
  for (let s = 0; s < Math.round(a.particleCount); s++) {
    const u = s + 1, c = (d) => u * d % 1, f = c(0.5497004779);
    i.push({
      index: u,
      column: (c(0.7548776662) * 2 - 1) * 0.92,
      heading: c(0.7548776662) * 2 * Math.PI,
      pace: 0.35 + 0.72 * Math.sqrt(c(0.8191725134)),
      drift: 15 + 50 * c(0.6710436067),
      sway: 3 + 11 * c(0.4142135624),
      swayRate: 2.5 + 3.5 * c(0.7320508076),
      twinkleRate: 8 + 12 * c(0.2360679775),
      phase: c(0.6180339887) * 2 * Math.PI,
      life: a.particleLife * (0.4 + 0.6 * c(0.6457513111)),
      size: a.particleSize * (0.55 + 0.45 * f * f),
      brightness: 0.3 + 0.7 * c(0.6055512755),
      hop: 0.16 + 0.14 * c(0.1231056256),
      hopOffset: c(0.472135955)
    });
  }
  return i;
}
function Qx(a, i, s, u, c = { x: 0, y: 0, a: 0 }) {
  const f = 0.5 + 0.5 * Math.sin(i.time * a.twinkleRate + a.phase), d = a.brightness * (0.7 + 0.3 * f), m = Math.min(Math.max(u.particleSpread, 0), 1), g = s.x + s.w / 2, p = s.y + s.h / 2;
  if (!i.launched) {
    const B = i.time / a.hop + a.hopOffset, D = Math.floor(B), U = B - D, te = ha(0, 0.25, U) * (1 - ha(0.55, 1, U)), J = 1 - ha(u.anticipation * 0.75, u.anticipation, i.time), G = i.sparkle * te * J * d * u.gatherDots;
    if (i.ring) {
      const Se = wu(a.index, D, 1) * 2 * Math.PI, T = Math.min(s.w, s.h) / 2 + u.particleGap + u.particleFlight, N = T + Math.max(u.particleReach - T, 0) * wu(a.index, D, 2) - u.particleFlight * U * U;
      return c.x = g + Math.cos(Se) * N, c.y = p + Math.sin(Se) * N, c.a = G, c;
    }
    const pe = (i.sideways ? s.h : s.w) / 2, Ee = (i.sideways ? s.w : s.h) / 2, ee = (wu(a.index, D, 1) * 2 - 1) * (pe + 24), F = u.particleGap + u.particleFlight, P = F + Math.max(u.particleReach - F, 0) * wu(a.index, D, 2), V = Math.min(s.w, s.h) / 2, ne = Ee + P, L = Math.min(Math.max(ee, -pe + V), pe - V), Y = i.sideways ? g + ne : g + ee, ae = i.sideways ? p + ee : p - ne, oe = (i.sideways ? g + Ee : g + L) - Y, re = (i.sideways ? p + L : p - Ee) - ae, Qe = Math.max(Math.hypot(oe, re), 1), Ze = u.particleFlight * U * U;
    return c.x = Y + oe / Qe * Ze, c.y = ae + re / Qe * Ze, c.a = G, c;
  }
  const v = (1 - ha(a.life * 0.55, a.life, i.flying)) * d, w = a.sway * Math.sin(a.swayRate * i.flying + a.phase) * Math.min(i.flying / 0.25, 1);
  if (i.ring) {
    const B = Math.min(s.w, s.h) / 2, D = B + ((i.radius - B) * a.pace + a.drift * i.flying) * m, U = Math.cos(a.heading), te = Math.sin(a.heading);
    return c.x = i.ox + U * D - te * w, c.y = i.oy + te * D + U * w, c.a = v, c;
  }
  const z = Math.min(s.w, s.h) / 2, R = 1 + Yx * i.moved * a.pace * m, C = a.column * (i.sideways ? s.h : s.w) / 2 * R + w, E = (z + (i.radius - z) * a.pace * m) * (1 - Fx * a.column * a.column) + a.drift * i.flying * m, _ = Math.cos(i.tilt), M = Math.sin(i.tilt);
  return c.x = i.ox + _ * C + M * E, c.y = i.oy + M * C - _ * E, c.a = v, c;
}
function Ad(a) {
  const i = (g) => {
    const p = g / 255;
    return p <= 0.04045 ? p / 12.92 : Math.pow((p + 0.055) / 1.055, 2.4);
  }, [s, u, c] = [i(a[0]), i(a[1]), i(a[2])], f = Math.cbrt(0.4122214708 * s + 0.5363325363 * u + 0.0514459929 * c), d = Math.cbrt(0.2119034982 * s + 0.6806995451 * u + 0.1073969566 * c), m = Math.cbrt(0.0883024619 * s + 0.2817188376 * u + 0.6299787005 * c);
  return [0.2104542553 * f + 0.793617785 * d - 0.0040720468 * m, 1.9779984951 * f - 2.428592205 * d + 0.4505937099 * m, 0.0259040371 * f + 0.7827717662 * d - 0.808675766 * m];
}
const Rd = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`, Zx = `#version 300 es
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
}`, Kx = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform float uLod;
out vec4 outColor;
void main() { outColor = textureLod(uTex, vUv, uLod); }`, Wx = `#version 300 es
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
uniform vec3 uLumps[${Ko}];
out vec4 outColor;

const float coverZone = ${qu.toFixed(1)};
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
  for (int i = 0; i < ${Ko}; i++) {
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
}`, Jx = `#version 300 es
in vec3 aDot;
uniform vec2 uSize;
uniform float uPoint;
out float vA;
void main() {
  vec2 clip = vec2(aDot.x / uSize.x * 2.0 - 1.0, 1.0 - aDot.y / uSize.y * 2.0);
  gl_Position = vec4(clip, 0.0, 1.0);
  gl_PointSize = uPoint;
  vA = aDot.z;
}`, $x = `#version 300 es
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
function Ip(a, i, s) {
  const u = a.createShader(i);
  if (a.shaderSource(u, s), a.compileShader(u), !a.getShaderParameter(u, a.COMPILE_STATUS))
    throw new Error(`${i === a.VERTEX_SHADER ? "vertex" : "fragment"} shader: ${a.isContextLost() ? "context lost" : a.getShaderInfoLog(u)}`);
  return u;
}
function Su(a, i, s) {
  const u = a.createProgram();
  if (a.attachShader(u, Ip(a, a.VERTEX_SHADER, i)), a.attachShader(u, Ip(a, a.FRAGMENT_SHADER, s)), a.bindAttribLocation(u, 0, "aPos"), a.bindAttribLocation(u, 0, "aDot"), a.linkProgram(u), !a.getProgramParameter(u, a.LINK_STATUS)) throw new Error(a.getProgramInfoLog(u) || "link");
  const c = /* @__PURE__ */ new Map();
  return { p: u, loc: (d) => (c.has(d) || c.set(d, a.getUniformLocation(u, d)), c.get(d)) };
}
const Ix = ["uC0", "uC1", "uC2", "uR0", "uR1", "uR2"], $i = 7;
function Pp(a) {
  const i = a;
  return {
    w: i.naturalWidth || i.videoWidth || i.displayWidth || i.width || 1,
    h: i.naturalHeight || i.videoHeight || i.displayHeight || i.height || 1
  };
}
class Px {
  constructor(i, s = {}) {
    Un(this, "gl");
    Un(this, "quad");
    Un(this, "dots");
    Un(this, "main");
    Un(this, "blur");
    Un(this, "copy");
    Un(this, "dot");
    Un(this, "screens", { content: null, revealed: null });
    Un(this, "blank", null);
    Un(this, "sizePt", { w: 1, h: 1 });
    Un(this, "farBlur", -1);
    /* Reused every frame, so a wave allocates nothing as it plays. */
    Un(this, "field", new Float32Array(19));
    Un(this, "dotsSize", 0);
    Un(this, "pal", new Float32Array(27));
    Un(this, "palKey", null);
    Un(this, "ahead", new Float32Array(3));
    Un(this, "behind", new Float32Array(3));
    Un(this, "alpha");
    Un(this, "ok");
    /** A scratch target per size, kept for the next blur. */
    Un(this, "scratches", /* @__PURE__ */ new Map());
    this.canvas = i, this.alpha = !!s.alpha;
    const u = i.getContext("webgl2", {
      antialias: !1,
      premultipliedAlpha: !0,
      alpha: this.alpha,
      depth: !1,
      stencil: !1,
      preserveDrawingBuffer: !1
    });
    if (this.ok = !!u, this.gl = u, !u) {
      this.quad = this.dots = null, this.main = this.blur = this.copy = this.dot = null;
      return;
    }
    this.main = Su(u, Rd, Wx), this.blur = Su(u, Rd, Zx), this.copy = Su(u, Rd, Kx), this.dot = Su(u, Jx, $x), this.quad = u.createBuffer(), u.bindBuffer(u.ARRAY_BUFFER, this.quad), u.bufferData(u.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), u.STATIC_DRAW), this.dots = u.createBuffer();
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
  has(i) {
    return !!this.screens[i];
  }
  texture(i, s, u, c = !1) {
    const f = this.gl, d = f.createTexture();
    return f.bindTexture(f.TEXTURE_2D, d), f.pixelStorei(f.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), u ? f.texImage2D(f.TEXTURE_2D, 0, f.RGBA, f.RGBA, f.UNSIGNED_BYTE, u) : f.texImage2D(f.TEXTURE_2D, 0, f.RGBA, i, s, 0, f.RGBA, f.UNSIGNED_BYTE, null), f.texParameteri(f.TEXTURE_2D, f.TEXTURE_MIN_FILTER, c ? f.LINEAR_MIPMAP_LINEAR : f.LINEAR), f.texParameteri(f.TEXTURE_2D, f.TEXTURE_MAG_FILTER, f.LINEAR), f.texParameteri(f.TEXTURE_2D, f.TEXTURE_WRAP_S, f.CLAMP_TO_EDGE), f.texParameteri(f.TEXTURE_2D, f.TEXTURE_WRAP_T, f.CLAMP_TO_EDGE), c && f.generateMipmap(f.TEXTURE_2D), d;
  }
  target(i, s) {
    const u = this.gl, c = this.texture(i, s), f = u.createFramebuffer();
    return u.bindFramebuffer(u.FRAMEBUFFER, f), u.framebufferTexture2D(u.FRAMEBUFFER, u.COLOR_ATTACHMENT0, u.TEXTURE_2D, c, 0), { tex: c, fb: f, w: i, h: s };
  }
  drop(i) {
    i && (this.gl.deleteTexture(i.tex), this.gl.deleteFramebuffer(i.fb));
  }
  quadDraw(i) {
    const s = this.gl;
    s.useProgram(i.p), s.bindBuffer(s.ARRAY_BUFFER, this.quad), s.enableVertexAttribArray(0), s.vertexAttribPointer(0, 2, s.FLOAT, !1, 0, 0), s.drawArrays(s.TRIANGLE_STRIP, 0, 4);
  }
  /** A blurred copy of `sharp` into `into` (made, or remade at a new size):
      downsampled so the kernel stays short, then blurred along x and y.
      `sigmaPt` is the blur radius in points. */
  blurred(i, s, u, c, f) {
    const d = this.gl, m = s / this.sizePt.w, g = c * m, p = Math.max(1, Math.round(g / 5)), b = Math.max(1, Math.round(s / p)), v = Math.max(1, Math.round(u / p));
    let w = f;
    (!w || w.w !== b || w.h !== v) && (this.drop(w), w = this.target(b, v));
    const z = this.scratch(b, v);
    d.viewport(0, 0, b, v), d.bindFramebuffer(d.FRAMEBUFFER, w.fb), d.activeTexture(d.TEXTURE0), d.bindTexture(d.TEXTURE_2D, i), d.useProgram(this.copy.p), d.uniform1i(this.copy.loc("uTex"), 0), d.uniform1f(this.copy.loc("uLod"), Math.log2(p)), this.quadDraw(this.copy);
    const R = g / p;
    return d.useProgram(this.blur.p), d.uniform1i(this.blur.loc("uTex"), 0), d.uniform1f(this.blur.loc("uSigma"), Math.max(R, 0.01)), d.bindFramebuffer(d.FRAMEBUFFER, z.fb), d.bindTexture(d.TEXTURE_2D, w.tex), d.uniform2f(this.blur.loc("uStep"), 1 / b, 0), this.quadDraw(this.blur), d.bindFramebuffer(d.FRAMEBUFFER, w.fb), d.bindTexture(d.TEXTURE_2D, z.tex), d.uniform2f(this.blur.loc("uStep"), 0, 1 / v), this.quadDraw(this.blur), d.bindFramebuffer(d.FRAMEBUFFER, null), w;
  }
  scratch(i, s) {
    const u = `${i}x${s}`;
    let c = this.scratches.get(u);
    return c || (c = this.target(i, s), this.scratches.set(u, c)), c;
  }
  /** A screen — any picture WebGL can read, drawn at the backing resolution —
        with its blurred copies. `widthPt` × `heightPt` is the wave's area.
  
        With only the content given, both sides of the wave show it, as both
        sides of the app's wave show the same morphing view; give the revealed
        screen too and the wave carries one into the other. Called again while
        a screen changes: the textures are refilled in place. */
  setScreen(i, s, u, c, f = "content") {
    if (!this.ok) return;
    const d = this.gl, { w: m, h: g } = Pp(i);
    this.sizePt.w = s, this.sizePt.h = u;
    let p = this.screens[f];
    p && (p.w !== m || p.h !== g) && (this.dropScreen(p), p = null), p ? (d.bindTexture(d.TEXTURE_2D, p.sharp), d.pixelStorei(d.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), d.texImage2D(d.TEXTURE_2D, 0, d.RGBA, d.RGBA, d.UNSIGNED_BYTE, i), d.generateMipmap(d.TEXTURE_2D)) : p = { sharp: this.texture(m, g, i, !0), near: null, far: null, w: m, h: g }, p.near = this.blurred(p.sharp, p.w, p.h, $i, p.near), p.far = this.blurred(p.sharp, p.w, p.h, Math.max(c, $i), p.far), this.screens[f] = p, this.farBlur = c;
  }
  /** The wave's area in points, where no screen has said it: a renderer
      over a page can draw the colour alone. */
  setSize(i, s) {
    this.sizePt.w = Math.max(i, 1), this.sizePt.h = Math.max(s, 1);
  }
  /** Lets a screen go: the revealed one, to go back to one screen on both
      sides, or the content, to draw the colour alone. */
  clearScreen(i) {
    this.ok && (this.dropScreen(this.screens[i]), this.screens[i] = null);
  }
  dropScreen(i) {
    i && (this.gl.deleteTexture(i.sharp), this.drop(i.near), this.drop(i.far));
  }
  /** Writes `source` over part of a screen, its top left corner at pixel
      (x, y): a part of the element that changes while the wave is out, such
      as a canvas animating under it. Call `reblur` once the frame's patches
      are in, so the blurred copies carry them too. */
  patchScreen(i, s, u, c) {
    if (!this.ok) return;
    const f = this.screens[i];
    if (!f) return;
    const { w: d, h: m } = Pp(s);
    if (u < 0 || c < 0 || u + d > f.w || c + m > f.h) return;
    const g = this.gl;
    g.bindTexture(g.TEXTURE_2D, f.sharp), g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), g.texSubImage2D(g.TEXTURE_2D, 0, u, c, g.RGBA, g.UNSIGNED_BYTE, s), g.generateMipmap(g.TEXTURE_2D);
  }
  /** Remakes a screen's blurred copies from its sharp one, after patches. */
  reblur(i) {
    if (!this.ok) return;
    const s = this.screens[i];
    s && (s.near = this.blurred(s.sharp, s.w, s.h, $i, s.near), s.far = this.blurred(s.sharp, s.w, s.h, Math.max(this.farBlur, $i), s.far));
  }
  /** Remake the far copies when the style's blur radius moves. */
  setBlur(i) {
    if (!(!this.ok || i === this.farBlur)) {
      this.farBlur = i;
      for (const s of [this.screens.content, this.screens.revealed])
        s && (s.far = this.blurred(s.sharp, s.w, s.h, Math.max(i, $i), s.far));
    }
  }
  /** Empties the canvas: over a page, the page alone shows. */
  clear() {
    if (!this.ok) return;
    const i = this.gl;
    i.bindFramebuffer(i.FRAMEBUFFER, null), i.viewport(0, 0, this.canvas.width, this.canvas.height), i.clearColor(0, 0, 0, 0), i.clear(i.COLOR_BUFFER_BIT);
  }
  /** A single clear texel, bound where a screen is missing. */
  blankTexture() {
    if (!this.blank) {
      const i = this.gl;
      this.blank = i.createTexture(), i.bindTexture(i.TEXTURE_2D, this.blank), i.texImage2D(i.TEXTURE_2D, 0, i.RGBA, 1, 1, 0, i.RGBA, i.UNSIGNED_BYTE, new Uint8Array(4)), i.texParameteri(i.TEXTURE_2D, i.TEXTURE_MIN_FILTER, i.NEAREST), i.texParameteri(i.TEXTURE_2D, i.TEXTURE_MAG_FILTER, i.NEAREST);
    }
    return this.blank;
  }
  /** One frame. `front` null draws the content at rest — or, over a page,
        nothing: the page is the picture.
  
        Without a content screen an opaque renderer has nothing to draw; one
        over a page draws the colour, the rim and the dots alone. */
  render(i, s, u, c, f = {}) {
    if (!this.ok) return;
    const d = this.screens.content;
    if (!d && !this.alpha) return;
    if (!i && this.alpha) {
      this.clear();
      return;
    }
    const m = f.same ? d : this.screens.revealed ?? d, g = this.gl, p = this.canvas.width, b = this.canvas.height;
    g.bindFramebuffer(g.FRAMEBUFFER, null), g.viewport(0, 0, p, b), g.disable(g.BLEND);
    const v = this.main;
    g.useProgram(v.p);
    const w = d ? null : this.blankTexture();
    for (let D = 0; D < 6; D++) {
      const U = D < 3 ? d : m, te = U ? D % 3 === 0 ? U.sharp : D % 3 === 1 ? U.near.tex : U.far.tex : w;
      g.activeTexture(g.TEXTURE0 + D), g.bindTexture(g.TEXTURE_2D, te), g.uniform1i(v.loc(Ix[D]), D);
    }
    g.uniform2f(v.loc("uSize"), this.sizePt.w, this.sizePt.h), g.uniform2f(v.loc("uPx"), p, b);
    const z = !!i;
    if (g.uniform1i(v.loc("uLive"), z ? 1 : 0), !i) {
      g.uniform1i(v.loc("uRevealed"), 0), this.quadDraw(v);
      return;
    }
    const R = d ? Math.min(Math.max(f.gain ?? 1, 0), 1) : 0, C = i.energy * R, E = i.gravity * R, _ = this.field;
    _[0] = i.ox, _[1] = i.oy, _[2] = i.spine, _[3] = i.radius, _[4] = i.squash, _[5] = i.time, _[6] = C, _[7] = i.swell, _[8] = i.width, _[9] = i.height, _[10] = E, _[11] = i.glow, _[12] = i.clearRadius, _[13] = i.rim, _[14] = i.tilt, _[15] = i.ring ? 1 : 0, _[16] = i.hold, _[17] = i.launched ? 1 : 0, _[18] = i.hairClearRadius, g.uniform1fv(v.loc("uF"), _);
    const M = C > 0;
    g.uniform1i(v.loc("uContent"), i.hasCleared ? 0 : 1), g.uniform1i(v.loc("uRevealed"), i.launched ? 1 : 0), g.uniform1i(v.loc("uLens"), M || E > 0 ? 1 : 0), g.uniform1i(v.loc("uSame"), f.same || m === d ? 1 : 0), g.uniform1i(v.loc("uRound"), f.round ? 1 : 0), g.uniform1f(v.loc("uFloor"), Math.min(Math.max(f.floor ?? (this.alpha ? 0 : 1), 0), 1)), g.uniform1f(v.loc("uRelease"), Math.max(f.release ?? 0, 0)), g.uniform1f(v.loc("uAmplitude"), s.amplitude), g.uniform1f(v.loc("uLensWidth"), s.lensWidth), g.uniform1f(v.loc("uAberration"), s.aberration), g.uniform1f(v.loc("uBlur"), M ? Math.max(s.blur, $i) : 0), g.uniform1f(v.loc("uBlurAhead"), s.blurAhead), g.uniform1f(v.loc("uBlurBehind"), s.blurBehind), g.uniform1f(v.loc("uNear"), $i);
    const B = Math.min(s.palette.colors.length, 9);
    if (this.palKey !== s.palette) {
      this.palKey = s.palette;
      for (let D = 0; D < B; D++) this.pal.set(Ad(s.palette.colors[D]), D * 3);
      this.ahead.set(Ad(s.palette.ahead)), this.behind.set(Ad(s.palette.behind));
    }
    if (g.uniform3fv(v.loc("uPal"), this.pal), g.uniform1i(v.loc("uPalCount"), Math.max(B, 1)), g.uniform3fv(v.loc("uAhead"), this.ahead), g.uniform3fv(v.loc("uBehind"), this.behind), g.uniform1f(v.loc("uLead"), s.lead), g.uniform1f(v.loc("uTail"), s.tail), g.uniform1f(v.loc("uStrength"), s.strength), g.uniform1f(v.loc("uRimWidth"), s.rimWidth), g.uniform1f(v.loc("uRimSoftness"), s.rimSoftness), g.uniform1f(v.loc("uCorner"), s.cornerRadius), g.uniform1f(v.loc("uUneven"), s.rimUnevenness), g.uniform1f(v.loc("uPulse"), s.rimPulse), g.uniform1f(v.loc("uHairW"), s.hairlineWidth), g.uniform1f(v.loc("uHairO"), s.hairlineOpacity), g.uniform1f(v.loc("uHairWhite"), s.hairlineWhite), g.uniform3fv(v.loc("uLumps"), u), this.quadDraw(v), c && c.count > 0) {
      const D = this.dot;
      g.enable(g.BLEND), g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA), g.useProgram(D.p), g.uniform2f(D.loc("uSize"), this.sizePt.w, this.sizePt.h);
      const U = p / this.sizePt.w;
      g.uniform1f(D.loc("uScale"), U), g.uniform1f(D.loc("uPoint"), Math.ceil((s.particleSize + 1) * U) + 2), g.bindBuffer(g.ARRAY_BUFFER, this.dots), this.dotsSize < c.data.length && (g.bufferData(g.ARRAY_BUFFER, c.data.byteLength, g.DYNAMIC_DRAW), this.dotsSize = c.data.length), g.bufferSubData(g.ARRAY_BUFFER, 0, c.data, 0, c.count * 3), g.enableVertexAttribArray(0), g.vertexAttribPointer(0, 3, g.FLOAT, !1, 0, 0), g.drawArrays(g.POINTS, 0, c.count), g.disable(g.BLEND);
    }
  }
  /** Draws a frame nobody sees. A driver puts off the last of the work on a
      program until it first draws with it, and that would otherwise land in
      the first frame of the first wave. Call it with the screens in, at
      rest: the canvas is left clear. */
  prime(i, s, u, c, f = {}) {
    if (!this.ok) return;
    const d = this.gl;
    d.enable(d.SCISSOR_TEST), d.scissor(0, 0, 1, 1), this.render(i, s, u, c, f), d.disable(d.SCISSOR_TEST), this.clear();
  }
  /* Frees the textures and programs, but keeps the context: React's strict
     mode mounts the same canvas again straight after, and a lost context
     would not come back. The canvas going away frees it. */
  dispose() {
    if (!this.ok) return;
    const i = this.gl;
    this.dropScreen(this.screens.content), this.dropScreen(this.screens.revealed), this.screens = { content: null, revealed: null }, this.blank && i.deleteTexture(this.blank), this.blank = null;
    for (const s of this.scratches.values()) this.drop(s);
    this.scratches.clear();
    for (const s of [this.main, this.blur, this.copy, this.dot]) i.deleteProgram(s.p);
    i.deleteBuffer(this.quad), i.deleteBuffer(this.dots);
  }
}
const ew = ["top", "bottom", "left", "right", "center"], Jv = {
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
}, tw = `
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
`, $v = 200, Gu = ["pointerdown", "wheel", "keydown"], nw = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`, aw = `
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
let Yo;
function lw() {
  if (Yo !== void 0) return Yo;
  Yo = null;
  const a = document.createElement("canvas"), i = a.getContext("webgl", { alpha: !0, antialias: !1, premultipliedAlpha: !0 });
  if (!i) return null;
  const s = (g, p) => {
    const b = i.createShader(g);
    return b ? (i.shaderSource(b, p), i.compileShader(b), b) : null;
  }, u = s(i.VERTEX_SHADER, nw), c = s(i.FRAGMENT_SHADER, aw), f = i.createProgram();
  if (!u || !c || !f) return null;
  if (i.attachShader(f, u), i.attachShader(f, c), i.linkProgram(f), !i.getProgramParameter(f, i.LINK_STATUS))
    return console.warn("[sweep] the band shader failed to compile", i.getShaderInfoLog(c)), null;
  i.useProgram(f), i.bindBuffer(i.ARRAY_BUFFER, i.createBuffer()), i.bufferData(i.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), i.STATIC_DRAW);
  const d = i.getAttribLocation(f, "a");
  i.enableVertexAttribArray(d), i.vertexAttribPointer(d, 2, i.FLOAT, !1, 0, 0);
  const m = {};
  for (const g of ["uRes", "uTime", "uProgress", "uAlpha", "uTight", "uTravel", "uHue", "uBrightness", "uSwell", "uCurve", "uCenter", "uFrom", "uOrigin", "uEdge", "uWake", "uLine", "uDots", "uDpr", "uLinger", "uUnder", "uUnderR", "uUnderA", "uDusk", "uTones", "uStops", "uC0", "uC1", "uC2", "uC3", "uPalA", "uPalB", "uPalC", "uPalD"]) m[g] = i.getUniformLocation(f, g);
  return a.setAttribute("aria-hidden", "true"), a.setAttribute("data-glass-skip", ""), a.setAttribute("data-sweep-band", ""), a.style.cssText = "position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;margin:0", a.addEventListener("webglcontextlost", () => {
    a.remove(), Yo = void 0;
  }), Iv(), Yo = { canvas: a, gl: i, at: m, hue: Math.random() * 0.4, born: performance.now() }, Yo;
}
function Iv() {
  if (document.querySelector("style[data-sweep-css]")) return;
  const a = document.createElement("style");
  a.setAttribute("data-sweep-css", ""), a.textContent = tw, document.head.appendChild(a);
}
function Xu(a) {
  const i = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_ELEMENT);
  let s = i.nextNode();
  for (; s; ) {
    let u = !0;
    if (!a.has(s) && !s.hasAttribute("data-glass-gather") && !s.hasAttribute("data-sweep-band")) {
      const c = getComputedStyle(s), f = c.getPropertyValue("view-transition-name");
      f && f !== "none" && (s.setAttribute("data-sweep-unnamed", ""), a.add(s)), u = c.display !== "none";
    }
    s = u ? i.nextNode() : iw(i);
  }
}
function iw(a) {
  do
    if (a.nextSibling()) return a.currentNode;
  while (a.parentNode());
  return null;
}
function Pv(a) {
  for (const i of a) i.removeAttribute("data-sweep-unnamed");
  a.clear();
}
let Xr;
const ow = 393 * 852, rw = 9e6, sw = { anticipation: 0, pull: 0, inhale: 0, gatherGlow: 0, gatherDots: 0 };
function uw() {
  if (Xr !== void 0) return Xr;
  Xr = null;
  const a = document.createElement("canvas"), i = new Px(a, { alpha: !0 });
  if (!i.ok) return null;
  a.setAttribute("aria-hidden", "true"), a.setAttribute("data-glass-skip", ""), a.setAttribute("data-sweep-band", ""), a.style.cssText = "position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;margin:0";
  const s = () => {
    const c = document.createElement("canvas");
    return c.setAttribute("aria-hidden", "true"), c.setAttribute("data-glass-skip", ""), c.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none", c;
  }, u = { canvas: a, renderer: i, pictures: [s(), s()], cut: null };
  a.addEventListener("webglcontextlost", () => {
    a.remove();
    for (const c of u.pictures) c.remove();
    Xr = void 0;
  }), Iv();
  try {
    const c = document.createElement("style");
    c.setAttribute("data-sweep-cut", ""), document.head.appendChild(c);
    const f = c.sheet;
    f && (f.insertRule("html[data-sweep]::view-transition-old(root) {}", 0), f.insertRule("html[data-sweep]::view-transition-new(sweep-lean) {}", 1), u.cut = [f.cssRules[0], f.cssRules[1]]);
  } catch {
  }
  return Xr = u, u;
}
const cw = (a) => {
  const [i, s, u] = t1(a);
  return [i * 255, s * 255, u * 255];
}, Eu = (a, i, s) => [a[0] + (i[0] - a[0]) * s, a[1] + (i[1] - a[1]) * s, a[2] + (i[2] - a[2]) * s];
function fw(a, i) {
  if (a) {
    const [u, c, f, d] = [0, 1, 2, 3].map((m) => cw(a[m % a.length]));
    return { colors: [c, f, u, d, c, Eu(f, d, 0.5), Eu(c, u, 0.5)], ahead: d, behind: u };
  }
  const s = (u) => [0, 1, 2].map((c) => Ce(i.a[c] + i.b[c] * Math.cos(2 * Math.PI * (i.c[c] * u + i.d[c]))) * 255);
  return { colors: [0, 1, 2, 3, 4, 5, 6].map((u) => s(u / 7)), ahead: Eu(s(0.2), [255, 255, 255], 0.45), behind: Eu(s(0.7), [0, 0, 0], 0.3) };
}
function dw({ point: a, keep: i, under: s, span: u, above: c, work: f, change: d, S: m, from: g, colors: p, taken: b, engine: v, w }) {
  Pi = !0;
  const z = i instanceof HTMLElement ? i : null, R = z != null && z.contains(document.activeElement) ? document.activeElement : null;
  z && (z.inert = !0);
  const C = () => {
    !z || !z.inert || (z.inert = !1, R != null && R.isConnected && document.activeElement === document.body && R.focus({ preventScroll: !0 }));
  }, { canvas: E, renderer: _, pictures: M } = w, B = document.documentElement, D = innerWidth, U = innerHeight, te = b != null && b.lean.canvas.isConnected ? b : null;
  let J = te ? te.lean : a1(a, u, i, c);
  const G = (te == null ? void 0 : te.gather) ?? 0, pe = (te == null ? void 0 : te.haze) ?? 0, Ee = l1(i, a, m.sink, G), ee = () => m.beat > 0 ? Wo(m.beat) : void 0, F = g === "center", P = F ? "center" : g === "left" || g === "right" ? "horizontal" : "vertical", V = g === "right", ne = g === "top", L = Ce(Math.sqrt(D * U / ow), 0.6, 2.2), Y = D / L, ae = U / L, oe = _x(P), re = oe;
  for (const [ce, qe] of Object.entries({ ...sw, ...m.wave })) typeof qe == "number" && Number.isFinite(qe) && (re[ce] = qe);
  oe.palette = fw(p, m.palette), oe.cornerRadius = 0, oe.hairlineWidth /= Math.sqrt(L), oe.particleSize /= Math.sqrt(L);
  const Qe = Zv(oe), Ze = Vx(oe), Se = { data: new Float32Array(Ze.length * 3), count: 0 }, T = Wv(), W = { x: 0, y: 0, a: 0 }, N = F && (s != null && s.isConnected) ? s.getBoundingClientRect() : null, me = V ? D - a.x : a.x, Me = ne ? U - a.y : a.y;
  let Te;
  if (F) Te = N && N.width > 0 ? { x: N.left, y: N.top, w: N.width, h: N.height } : { x: me - 29 * L, y: Me - 29 * L, w: 58 * L, h: 58 * L };
  else if (P === "horizontal") {
    const ce = Math.min(U * 0.5, 240 * L);
    Te = { x: -20 * L, y: Me - ce / 2, w: 40 * L, h: ce };
  } else {
    const ce = Math.min(D - 48 * L, 345 * L);
    Te = { x: me - ce / 2, y: U - 20 * L, w: ce, h: 40 * L };
  }
  const Ne = { x: Te.x / L, y: Te.y / L, w: Te.w / L, h: Te.h / L }, he = Math.min(2, devicePixelRatio || 1, Math.sqrt(rw / (D * U))), Re = Math.max(1, Math.round(D * he)), At = Math.max(1, Math.round(U * he)), fe = (ce) => ce.hasAttribute("data-glass-skip") || ce === i, Jt = (ce, qe) => {
    const Ye = M[ce];
    Ye.isConnected || document.body.appendChild(Ye), (Ye.width !== Re || Ye.height !== At) && (Ye.width = Re, Ye.height = At);
    const ht = Ye.getContext("2d");
    return ht ? (ht.setTransform(V ? -he : he, 0, 0, ne ? -he : he, V ? Re : 0, ne ? At : 0), ht.globalAlpha = 1, ht.fillStyle = Ku(document.body), ht.fillRect(0, 0, D, U), Zu(ht, document.body, { origin: { left: 0, top: 0 }, region: { left: 0, top: 0, right: D, bottom: U }, skip: fe }), _.setScreen(Ye, Y, ae, oe.blur, qe), !0) : !1;
  };
  E.width = Re, E.height = At, E.style.width = `${D}px`, E.style.height = `${U}px`, E.style.transform = V || ne ? `scale(${V ? -1 : 1}, ${ne ? -1 : 1})` : "", _.clear();
  const Rt = (ce = 0, qe = 0) => {
    const Ye = T.radius - qu;
    if (Ye <= 0) return "none";
    const ht = [], jt = (We, Je) => ht.push(`${(We - ce).toFixed(1)}px ${(Je - qe).toFixed(1)}px`);
    for (const [We, Je] of [[-0.02, -0.02], [1.02, -0.02], [1.02, 1.02], [-0.02, 1.02], [-0.02, -0.02]]) jt(We * D, Je * U);
    const yt = Math.cos(T.tilt), rt = Math.sin(T.tilt);
    for (let We = 0; We <= 56; We++) {
      const Je = We / 56 * Math.PI * 2, $t = ((Math.cos(Je) >= 0 ? T.spine : -T.spine) + Ye * Math.cos(Je)) / T.squash, fn = Ye * Math.sin(Je), dn = (T.ox + yt * $t - rt * fn) * L, Zn = (T.oy + rt * $t + yt * fn) * L;
      jt(V ? D - dn : dn, ne ? U - Zn : Zn);
    }
    return `polygon(evenodd, ${ht.join(", ")})`;
  }, St = qu + oe.swell + 12;
  let He = "waiting";
  const Pe = performance.now();
  let it = 0, be = 0, je = 0, Be = 1, Le = { gather: G, haze: pe }, tt = !1, st = null, ut = null;
  const Et = /* @__PURE__ */ new Set(), ot = () => {
    for (const ce of w.cut ?? []) ce.style.clipPath = "";
  }, Ot = () => {
    const ce = !!st && !T.hasCleared;
    st == null || st.skipTransition(), J == null || J.end(), J = null, C(), ce && tt && (tt = !1, Jt(1, "content"));
  }, Bt = (ce) => {
    Ot(), ce instanceof PointerEvent && ce.isPrimary && ce.button === 0 && n1(ce);
  }, sn = () => {
    st = null, ut == null || ut.cancel(), ut = null, ot();
    for (const ce of Gu) removeEventListener(ce, Bt, !0);
    B.removeAttribute("data-sweep"), Pv(Et), i == null || i.removeAttribute("data-sweep-kept"), He === "run" && Ot();
  }, tn = () => {
    je = performance.now(), Be = Le.gather, He = "run";
  }, kn = (ce) => ce.catch(() => {
  }).then(() => {
    Ot(), tt = !1, Jt(0, "content"), requestAnimationFrame(tn);
  }), Mn = () => {
    He = "turn", J == null || J.still(), Jt(0, "content"), document.body.appendChild(E), Xu(Et), B.setAttribute("data-sweep", ""), N && (i == null || i.setAttribute("data-sweep-kept", ""));
    let ce = Promise.resolve(), qe = !1;
    const Ye = document.startViewTransition(async () => {
      ce = Promise.resolve().then(d), qe = !await Promise.race([ce.then(() => !0, () => !0), Wo($v).then(() => !1)]), qe || (tt = Jt(1, "revealed"), Xu(Et));
    });
    st = Ye, Ye.finished.catch(() => {
    }).then(sn), Ye.ready.then(
      () => {
        if (qe) {
          Ye.skipTransition(), kn(ce);
          return;
        }
        if (N)
          try {
            ut = B.animate({ opacity: [1, 0] }, { duration: 1e3, fill: "both", easing: "linear", pseudoElement: "::view-transition-old(sweep-keep)" }), ut.pause();
          } catch {
          }
        for (const ht of Gu) addEventListener(ht, Bt, { capture: !0, passive: !0 });
        tn();
      },
      () => void kn(ce)
    );
  }, yn = () => {
    J == null || J.end(), J = null, Ee.end(), st == null || st.skipTransition(), ot(), _.lost || _.clear(), E.remove(), Pi = !1, C();
  };
  Promise.all([f, Wo(m.gather)]).then(ee).then(
    () => {
      it = performance.now(), be = Le.gather, He = "snap";
    },
    // The work failed: the page is let go and nothing turns.
    yn
  );
  const Hn = N ? Math.max(...[N.left, N.right].flatMap((ce) => [N.top, N.bottom].map((qe) => Math.hypot(ce - (N.left + N.width / 2), qe - (N.top + N.height / 2))))) : 0;
  return v.drive(() => {
    if (!Pi) return !1;
    const ce = performance.now();
    let { gather: qe, haze: Ye } = Le;
    if (He === "waiting" || He === "snap") {
      const ht = Ce((ce - Pe) / (m.gather + m.beat));
      if (qe = G + Math.max(0, m.hold - G) * Ja(ht) * ht, Ye = pe, He === "snap") {
        const jt = Math.max(m.strike, be), yt = jt > 0 ? m.snap * (1 - be / jt) : 0, rt = yt > 0 ? Ce((ce - it) / yt) : 1;
        if (qe = be + (jt - be) * e1(rt), Ye = pe + (1 - pe) * Ja(rt), rt >= 1)
          return Le = { gather: qe, haze: Ye }, J == null || J.lean(qe, Ye), Ee.to(qe), Mn(), !0;
      }
    } else if (He === "run") {
      if (_.lost)
        return yn(), !1;
      const ht = ce - je, jt = Ce(ht / (Qe * 1e3)), yt = Math.max(0, 1 - ht / Math.max(1, m.letGo)) ** 2;
      if (qe = Be * yt, Ye = Math.min(1, Be) * yt, jt >= 1)
        return yn(), !1;
      if (qx(jt, Ne, Y, ae, oe, null, T), st) {
        if (T.hasCleared) Ot();
        else if (w.cut) {
          w.cut[0].style.clipPath = Rt();
          const We = J == null ? void 0 : J.canvas.getBoundingClientRect();
          w.cut[1].style.clipPath = We ? Rt(We.left, We.top) : "";
        }
        ut && (ut.currentTime = Ja(Ce((T.radius * L - Hn - 24) / (0.3 * U))) * 1e3);
      }
      let rt = 0;
      for (const We of Ze)
        Qx(We, T, Ne, oe, W), !(W.a <= 2e-3) && (Se.data[rt * 3] = W.x, Se.data[rt * 3 + 1] = W.y, Se.data[rt * 3 + 2] = Math.floor(We.size * 10) + Math.min(W.a, 0.999), rt++);
      Se.count = rt, _.setSize(Y, ae), _.setBlur(oe.blur), _.render(T, oe, Xx(jt * Qe, Y, ae, 0, oe.rimPulse), Se, { floor: 0, gain: 1, round: !0, same: !tt, release: tt ? St : 0 });
    }
    return Le = { gather: qe, haze: Ye }, J == null || J.lean(qe, Ye), Ee.to(qe), !0;
  }), !0;
}
const Ja = (a) => a * a * (3 - 2 * a), e1 = (a) => 1 - (1 - a) ** 3, t1 = (a) => {
  const i = a.replace("#", ""), s = parseInt(i.length === 3 ? i.replace(/./g, "$&$&") : i, 16) || 0;
  return [(s >> 16) / 255, (s >> 8 & 255) / 255, (s & 255) / 255];
}, Wo = (a) => new Promise((i) => setTimeout(i, a));
function n1(a) {
  const i = (c) => {
    var d;
    if (u(), c.target !== document.documentElement) return;
    const f = document.elementFromPoint(a.clientX, a.clientY);
    !(f instanceof HTMLElement) || f === document.documentElement || (c.stopImmediatePropagation(), (d = f.closest("a[href], button, input, select, textarea, summary, [tabindex]")) == null || d.focus({ preventScroll: !0 }), f.click());
  }, s = setTimeout(() => u(), 1500), u = () => {
    clearTimeout(s), removeEventListener("click", i, !0);
  };
  addEventListener("click", i, !0);
}
function hw({ zone: a, along: i, lag: s, center: u, sideways: c, far: f }) {
  var E;
  const g = s + a, p = Math.ceil((g + a + 1.5 * i) / 4), b = p * 4, v = document.createElement("canvas");
  v.width = c ? p : 96, v.height = c ? 96 : p;
  const w = v.getContext("2d");
  if (!w) return null;
  const z = w.createImageData(v.width, v.height);
  for (let _ = 0; _ < 96; _++) {
    const M = Ce(((_ + 0.5) / 96 - u) / 0.5, -1, 1), B = g - s * M * M;
    for (let D = 0; D < p; D++) {
      const U = Ce(((D + 0.5) * 4 - B + a) / (2 * a)), te = f ? p - 1 - D : D;
      z.data[(c ? _ * v.width + te : te * v.width + _) * 4 + 3] = Math.round(255 * U * U * (3 - 2 * U));
    }
  }
  w.putImageData(z, 0, 0);
  const R = v.toDataURL("image/png"), C = new Image();
  return C.src = R, (E = C.decode) == null || E.call(C).catch(() => {
  }), { url: R, length: b, crest: g, read: C };
}
let Pi = !1;
const mw = () => typeof document < "u" && !document.hidden && typeof document.startViewTransition == "function" && !matchMedia("(prefers-reduced-motion: reduce)").matches, a1 = (a, i, s, u) => Ox(a, { span: i ?? Math.min(innerWidth, innerHeight), keep: s, above: u, skip: s && ((c) => c === s) });
function l1(a, i, s, u) {
  const c = s > 0 && a instanceof HTMLElement ? a : null;
  if (!c) return { to: (m) => {
  }, end: () => {
  } };
  const f = c.getBoundingClientRect(), d = { origin: c.style.transformOrigin, transform: c.style.transform };
  return c.style.transformOrigin = `${i.x - f.left}px ${i.y - f.top}px`, {
    to: (m) => void (c.style.transform = `scale(${(1 / (1 + s * da.pull * Math.max(0, m - u))).toFixed(4)})`),
    end: () => {
      c.style.transformOrigin = d.origin, c.style.transform = d.transform;
    }
  };
}
let ev = null;
function gw({ at: a, keep: i, under: s = i, span: u, above: c, tune: f, work: d, change: m, ...g }) {
  const p = { ...Jv, ...f }, b = g.from ?? p.from, v = g.colors !== void 0 ? g.colors : p.colors, w = ev;
  ev = null;
  const z = mw() && !Pi ? es() : null, R = z && p.look === "wave" ? uw() : null;
  if (z && R) return dw({ point: a, keep: i, under: s, span: u, above: c, work: d, change: m, S: p, from: b, colors: v != null && v.length ? v : null, taken: w, engine: z, w: R });
  const C = z && lw();
  if (!z || !C)
    return w == null || w.lean.end(), !1;
  Pi = !0;
  const E = i instanceof HTMLElement ? i : null, _ = E != null && E.contains(document.activeElement) ? document.activeElement : null;
  E && (E.inert = !0);
  const { canvas: M, gl: B, at: D } = C, U = document.documentElement, te = innerWidth, J = innerHeight, G = Math.min(2, devicePixelRatio || 1), pe = w != null && w.lean.canvas.isConnected ? w : null;
  let Ee = pe ? pe.lean : a1(a, u, i, c);
  const ee = (pe == null ? void 0 : pe.gather) ?? 0, F = (pe == null ? void 0 : pe.haze) ?? 0, P = l1(i, a, p.sink, ee), V = () => p.beat > 0 ? Wo(p.beat) : void 0, ne = v != null && v.length ? v : null, L = b === "center", Y = b === "left" || b === "right", ae = b === "bottom" || b === "right", oe = p.wake > 0 && !!ne, re = Math.max(0.2, p.linger), Qe = oe ? re : Math.max(0.2, Math.sqrt(4.6 / p.tight)), Ze = Math.hypot(Math.max(a.x, te - a.x), Math.max(a.y, J - a.y)) / J, Se = L ? { start: 0, end: Ze + Qe } : { start: -0.2, end: 1 + Qe + p.curve }, T = Ce(Y ? a.y / J : a.x / te), W = (ce, qe) => {
    const Ye = ae ? 1 - qe : qe;
    return Y ? [Ye * te, ce * J] : [ce * te, Ye * J];
  }, N = (ce, qe = 0, Ye = 0) => {
    const ht = Se.start + (Se.end - Se.start) * ce, jt = [], yt = (rt, We) => jt.push(`${(rt - qe).toFixed(1)}px ${(We - Ye).toFixed(1)}px`);
    if (L) {
      const rt = [[-0.02, -0.02], [1.02, -0.02], [1.02, 1.02], [-0.02, 1.02], [-0.02, -0.02]];
      for (const [We, Je] of rt) yt(We * te, Je * J);
      for (let We = 0; We <= 48; We++) {
        const Je = We / 48 * Math.PI * 2;
        yt(a.x + Math.cos(Je) * ht * J, a.y + Math.sin(Je) * ht * J);
      }
      return `polygon(evenodd, ${jt.join(", ")})`;
    }
    for (let rt = 0; rt <= 32; rt++) {
      const We = -0.02 + 1.04 * rt / 32, Je = Ce((We - T) / 0.5, -1, 1);
      yt(...W(We, ht - p.curve * Je * Je));
    }
    return yt(...W(1.02, ht + 3)), yt(...W(-0.02, ht + 3)), `polygon(${jt.join(", ")})`;
  }, me = Y ? te : J, Me = L ? 0 : Math.max(0, p.soft) * 0.5 * me / Math.sqrt(p.tight), Te = Me > 0 ? hw({ zone: Me, along: me, lag: p.curve * me, center: T, sideways: Y, far: ae }) : null, Ne = ((L ? Ze : 1 + p.curve + Me / me) - Se.start) / (Se.end - Se.start);
  M.width = Math.round(te * G), M.height = Math.round(J * G), M.style.width = `${te}px`, M.style.height = `${J}px`, B.viewport(0, 0, M.width, M.height), B.uniform2f(D.uRes, M.width, M.height), B.uniform1f(D.uTight, p.tight), B.uniform2f(D.uTravel, Se.start, Se.end), B.uniform1f(D.uHue, C.hue), B.uniform1f(D.uBrightness, U.getAttribute("data-theme") === "dark" ? p.dim : p.brightness), B.uniform1f(D.uSwell, p.swell), B.uniform1f(D.uCurve, p.curve), B.uniform1f(D.uCenter, T), B.uniform1f(D.uFrom, ew.indexOf(b)), B.uniform2f(D.uOrigin, a.x * G, a.y * G), B.uniform1f(D.uEdge, p.edge * G), B.uniform1f(D.uTones, p.tones), B.uniform1f(D.uWake, p.wake * G), B.uniform1f(D.uLine, Math.max(0.5, p.line) * G), B.uniform1f(D.uDots, p.dots), B.uniform1f(D.uDpr, G), B.uniform1f(D.uLinger, re);
  const he = L && s ? s.getBoundingClientRect() : null, Re = () => {
    const ce = s != null && s.isConnected ? s.getBoundingClientRect() : null;
    if (!s || !ce || ce.width <= 0) return;
    const qe = Math.min(ce.width / 2, ce.height / 2, parseFloat(getComputedStyle(s).borderTopLeftRadius) || 0);
    B.uniform4f(D.uUnder, (ce.left + ce.width / 2) * G, (ce.top + ce.height / 2) * G, ce.width / 2 * G, ce.height / 2 * G), B.uniform1f(D.uUnderR, qe * G);
  };
  B.uniform4f(D.uUnder, 0, 0, 0, 0), he && Re();
  const At = he ? Math.max(Math.hypot(he.left - a.x, he.top - a.y), Math.hypot(he.right - a.x, he.top - a.y), Math.hypot(he.left - a.x, he.bottom - a.y), Math.hypot(he.right - a.x, he.bottom - a.y)) : 0, fe = [(At + 24) / (Se.end * J), (At + 24) / (Se.end * J) + 0.3 / Se.end].map((ce) => Ce(ce, 0, 0.98)), Jt = (ce) => 1 - Ja(Ce((ce - fe[0]) / Math.max(1e-3, fe[1] - fe[0])));
  if (B.uniform1f(D.uStops, ne ? 1 : 0), ne) for (let ce = 0; ce < 4; ce++) B.uniform3f(D[`uC${ce}`], ...t1(ne[ce % ne.length]));
  const { a: Rt, b: St, c: He, d: Pe } = p.palette;
  B.uniform3f(D.uPalA, Rt[0], Rt[1], Rt[2]), B.uniform3f(D.uPalB, St[0], St[1], St[2]), B.uniform3f(D.uPalC, He[0], He[1], He[2]), B.uniform3f(D.uPalD, Pe[0], Pe[1], Pe[2]), B.clearColor(0, 0, 0, 0), B.clear(B.COLOR_BUFFER_BIT), document.body.appendChild(M);
  const it = p.hold >= p.strike;
  let be = "waiting";
  const je = performance.now();
  let Be = 0, Le = 0, tt = 0, st = 1, ut = 1, Et = { gather: ee, haze: F, progress: 0, strength: 0 }, ot = null, Ot = [];
  const Bt = /* @__PURE__ */ new Set(), sn = () => {
    ot == null || ot.skipTransition(), Ee == null || Ee.end(), Ee = null;
  }, tn = (ce) => {
    sn(), ce instanceof PointerEvent && ce.isPrimary && ce.button === 0 && n1(ce);
  }, kn = () => {
    ot = null;
    for (const ce of Ot) ce.cancel();
    Ot = [];
    for (const ce of Gu) removeEventListener(ce, tn, !0);
    U.removeAttribute("data-sweep"), Pv(Bt), i == null || i.removeAttribute("data-sweep-kept"), be === "run" && sn();
  }, Mn = () => {
    tt = performance.now(), st = Et.strength, ut = Et.gather, be = "run";
  }, yn = () => {
    be = "turn", Ee == null || Ee.still(), Xu(Bt), U.setAttribute("data-sweep", ""), he && (i == null || i.setAttribute("data-sweep-kept", ""));
    let ce = Promise.resolve(), qe = !1;
    const Ye = document.startViewTransition(async () => {
      ce = Promise.resolve().then(m), qe = !await Promise.race([ce.then(() => !0, () => !0), Wo($v).then(() => !1)]), qe || Xu(Bt);
    });
    ot = Ye, Ye.finished.catch(() => {
    }).then(kn), Ye.ready.then(
      () => {
        if (qe) {
          Ye.skipTransition(), ce.catch(() => {
          }).then(() => {
            sn(), requestAnimationFrame(Mn);
          });
          return;
        }
        const ht = (We, Je = 0, $t = 0) => {
          try {
            const fn = U.animate({ clipPath: [N(0, Je, $t), N(1, Je, $t)] }, { duration: 1e3, fill: "both", easing: "linear", pseudoElement: We });
            fn.pause(), Ot.push(fn);
          } catch {
          }
        }, jt = (We, Je = 0, $t = 0) => {
          if (!Te) return !1;
          try {
            const fn = (jn) => {
              const hn = (Se.start + (Se.end - Se.start) * jn) * me - Te.crest, mn = ae ? me - hn - Te.length : hn;
              return Y ? `${(mn - Je).toFixed(1)}px ${-$t}px` : `${-Je}px ${(mn - $t).toFixed(1)}px`;
            }, dn = Y ? `${Te.length}px ${J}px` : `${te}px ${Te.length}px`, Zn = `url("${Te.url}")`, Ie = U.animate(
              { maskImage: [Zn, Zn], maskSize: [dn, dn], maskRepeat: ["no-repeat", "no-repeat"], maskPosition: [fn(0), fn(1)] },
              { duration: 1e3, fill: "both", easing: "linear", pseudoElement: We }
            );
            return Ie.pause(), Ot.push(Ie), !0;
          } catch {
            return !1;
          }
        }, yt = (We, Je = 0, $t = 0) => void (jt(We, Je, $t) || ht(We, Je, $t));
        yt("::view-transition-old(root)");
        const rt = Ee == null ? void 0 : Ee.canvas.getBoundingClientRect();
        if (rt && yt("::view-transition-new(sweep-lean)", rt.left, rt.top), he)
          try {
            const We = U.animate({ opacity: [1, 1, 0, 0], offset: [0, fe[0], fe[1], 1] }, { duration: 1e3, fill: "both", easing: "linear", pseudoElement: "::view-transition-old(sweep-keep)" });
            We.pause(), Ot.push(We);
          } catch {
          }
        for (const We of Gu) addEventListener(We, tn, { capture: !0, passive: !0 });
        Mn();
      },
      // No transition after all (the browser skipped it): the band still runs, over the new page.
      () => ce.catch(() => {
      }).then(() => {
        sn(), Mn();
      })
    );
  }, Hn = () => {
    Ee == null || Ee.end(), Ee = null, P.end(), ot == null || ot.skipTransition(), M.remove(), Pi = !1, E && (E.inert = !1, _ != null && _.isConnected && document.activeElement === document.body && _.focus({ preventScroll: !0 }));
  };
  return Promise.all([d, Wo(p.gather)]).then(V).then(
    () => {
      Be = performance.now(), Le = Et.gather, be = "snap";
    },
    // The work failed: the page is let go and nothing turns.
    Hn
  ), z.drive(() => {
    if (!Pi) return !1;
    const ce = performance.now();
    let { gather: qe, haze: Ye, progress: ht, strength: jt } = Et, yt = { along: 0, ring: 0 };
    if (be === "waiting" || be === "snap") {
      const rt = Ce((ce - je) / (p.gather + p.beat));
      if (qe = ee + Math.max(0, p.hold - ee) * Ja(rt) * rt, Ye = it ? Math.max(F, Math.min(1, qe)) : F, jt = (it ? 1 : 0.55) * Ja(rt), ht = p.peek * Ja(rt), be === "snap") {
        const We = Math.max(p.strike, Le), Je = We > 0 ? p.snap * (1 - Le / We) : 0, $t = Je > 0 ? Ce((ce - Be) / Je) : 1;
        qe = Le + (We - Le) * e1($t), Ye = F + (1 - F) * Ja($t), jt = Math.max(jt, Ja($t)), $t >= 1 && yn();
      }
    } else if (be === "run") {
      const rt = ce - tt, We = Ce(rt / p.run), Je = Math.max(0, 1 - rt / p.release) ** 2;
      qe = ut * Je, Ye = Math.min(1, ut) * Je;
      const $t = p.rippleRun > 0 ? Ce(rt / p.rippleRun) : 1;
      yt = { along: da.peek + (1 - da.peek) * (1 - (1 - $t) ** 2.4), ring: p.ripple * (1 - $t) ** 1.2 * Ja(Ce(rt / p.ramp)) }, ht = p.peek + (1 - p.peek) * (1 - (1 - We) ** 2.4), jt = (oe ? 1 - Ja(Ce((We - 0.7) / 0.3)) : (1 - We) ** 1.2) * (st + (1 - st) * Ja(Ce(rt / p.ramp)));
      for (const fn of Ot) fn.currentTime = Ce(ht) * 1e3;
      if (ot && ht >= Ne && sn(), We >= 1)
        return Hn(), !1;
    }
    return Et = { gather: qe, haze: Ye, progress: ht, strength: jt }, Ee == null || Ee.lean(qe, Ye), P.to(qe), Ee == null || Ee.ripple(yt.along, yt.ring), B.uniform1f(D.uTime, (ce - C.born) / 1e3), B.uniform1f(D.uProgress, ht), B.uniform1f(D.uAlpha, Ce(jt * p.alpha, 0, 1.5)), B.uniform1f(D.uUnderA, be === "run" ? Jt(ht) : 1), B.uniform1f(D.uDusk, Ce(p.dusk) * Ce(qe)), he && Re(), B.clear(B.COLOR_BUFFER_BIT), B.drawArrays(B.TRIANGLE_STRIP, 0, 4), !0;
  }), !0;
}
function pw(a, i = Jv.from) {
  const s = a.getBoundingClientRect(), u = i === "center" && a.matches('[role="slider"]'), c = { x: u ? s.right - s.height / 2 : s.left + s.width / 2, y: s.top + s.height / 2 };
  let f = 0;
  for (const b of document.querySelectorAll("[data-sweep-above]")) f = Math.max(f, b.getBoundingClientRect().bottom);
  const d = f < c.y ? f : 0, m = i === "top" ? { x: c.x, y: d } : i === "bottom" ? { x: c.x, y: innerHeight } : i === "left" ? { x: 0, y: c.y } : i === "right" ? { x: innerWidth, y: c.y } : c, g = i === "center" && f < c.y ? (c.y - f) / da.reach : 1 / 0, p = u && a.querySelector('[data-glass-slide="disc"]') || a;
  return { at: m, keep: a.closest("[data-sweep-keep]") ?? a, under: p, span: Math.min(innerWidth, innerHeight, g), above: d, from: i };
}
const vw = {
  sm: { host: "h-8 pl-4 text-[13px]", drop: "size-8 [&_svg]:size-3.5", apart: 52, merged: 30, cap: 32 },
  md: { host: "h-10 pl-5 text-sm", drop: "size-10 [&_svg]:size-4", apart: 65, merged: 36, cap: 40 },
  lg: { host: "h-12 pl-6 text-[15px]", drop: "size-12 [&_svg]:size-[18px]", apart: 78, merged: 42, cap: 48 }
}, bw = {
  // Text follows the glass's own tone once it draws, so it reads on any backdrop.
  clear: "border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900",
  tinted: ""
}, tv = { duration: 0.25, gap: 0.01 }, yw = 0.25, xw = 0.54, ww = 0.6, Sw = `
@keyframes glass-letter{from{opacity:0;filter:blur(10px) brightness(0)}}
[data-glass-letter]{animation:glass-letter var(--glass-letter-time,.4s) var(--glass-letter-ease,ease-out) both;animation-delay:calc(var(--glass-c,0) * .01s)}
@keyframes glass-fade{from{opacity:0}}
@media (prefers-reduced-motion:reduce){[data-glass-letter]{animation:glass-fade .15s ease-out both}}
`, Mu = (a) => `linear-gradient(${a},transparent,#000 8px,#000 calc(100% - 8px),transparent)`, Ew = {
  maskImage: `${Mu("to right")},${Mu("to bottom")}`,
  maskComposite: "intersect",
  WebkitMaskImage: `${Mu("to right")},${Mu("to bottom")}`,
  WebkitMaskComposite: "source-in"
}, nv = { scale: "var(--glass-bend, 1)" }, Cd = "duration-300 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none", uh = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": !0 }, Mw = () => /* @__PURE__ */ le.jsxs("svg", { ...uh, strokeWidth: "2", children: [
  /* @__PURE__ */ le.jsx("path", { d: "M4 12h14" }),
  /* @__PURE__ */ le.jsx("path", { d: "m11 5 7 7-7 7" })
] }), Tw = () => /* @__PURE__ */ le.jsx("svg", { ...uh, strokeWidth: "2.5", "data-glass-spin": "", children: /* @__PURE__ */ le.jsx("path", { d: "M21 12a9 9 0 1 1-6.22-8.56" }) }), Aw = () => /* @__PURE__ */ le.jsx("svg", { ...uh, strokeWidth: "2.5", children: /* @__PURE__ */ le.jsx("path", { "data-glass-draw": "", d: "M4.5 12.75l6 6 9-13.5" }) });
function Rw({
  children: a,
  onAction: i,
  onActionError: s,
  pendingLabel: u,
  successLabel: c,
  errorLabel: f,
  resetAfter: d = 0,
  resetKey: m,
  icon: g,
  sweep: p = !1,
  material: b = "clear",
  size: v = "md",
  tint: w,
  disabled: z = !1,
  className: R = "",
  type: C = "button",
  ...E
}) {
  const _ = vw[v], [M, B] = ge.useState("idle"), [D, U] = ge.useState(!1), [te, J] = ge.useState(!1), [G, pe] = ge.useState(), [Ee, ee] = ge.useState(0), F = ge.useRef(null), P = ge.useRef(!0), V = M === "pending" ? u ?? a : M === "success" ? c ?? a : D ? f ?? a : a;
  ge.useEffect(() => {
    const Ze = F.current;
    if (!Ze) return;
    const Se = new ResizeObserver(() => pe(Ze.offsetWidth));
    return Se.observe(Ze), () => Se.disconnect();
  }, []), ge.useEffect(() => (P.current = !0, () => {
    P.current = !1;
  }), []), ge.useEffect(() => {
    if (M !== "success" || !d) return;
    const Ze = setTimeout(() => B("idle"), d);
    return () => clearTimeout(Ze);
  }, [M, d]);
  const ne = ge.useRef(0), L = ge.useRef(m);
  ge.useEffect(() => {
    Object.is(L.current, m) || (L.current = m, ne.current++, B("idle"), U(!1));
  }, [m]);
  const Y = (Ze) => {
    if (M !== "idle" || z) return;
    const Se = ++ne.current, T = () => P.current && Se === ne.current;
    J(!0), U(!1), B("pending");
    const W = new Promise((he) => he(i())), N = () => {
      T() && (B("success"), ee((he) => he + 1));
    }, me = (he) => {
      T() && (B("idle"), U(!0)), s == null || s(he);
    }, Me = p === !0 ? {} : p || null;
    if (!Me) return void W.then(N, me);
    const Te = () => {
      let he;
      return qv.flushSync(() => {
        var Re;
        N(), he = (Re = Me.change) == null ? void 0 : Re.call(Me);
      }), he;
    }, Ne = pw(Ze, Me.from);
    b === "clear" && (Ne.under = null), gw({ ...Ne, colors: Me.colors, tune: Me.tune, work: W, change: Te }) ? W.catch(me) : W.then(Te, me);
  }, ae = te ? { "data-glass-in": "" } : {}, oe = typeof V == "string", re = te ? oe ? tv.duration + tv.gap * Math.max(0, Array.from(V).length - 1) : yw : 0, Qe = Math.max(re, te ? xw : 0) + ww;
  return /* @__PURE__ */ le.jsxs(
    "button",
    {
      type: C,
      "data-glass-host": "",
      "data-glass-tempo": "quick",
      "data-state": M,
      "aria-busy": M === "pending",
      "aria-disabled": M !== "idle" || void 0,
      disabled: z,
      onClick: (Ze) => Y(Ze.currentTarget),
      style: { paddingRight: _.merged },
      className: `inline-flex shrink-0 cursor-pointer items-center rounded-full font-semibold whitespace-nowrap outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:cursor-default ${_.host} ${bw[b]} ${R}`,
      ...E,
      children: [
        /* @__PURE__ */ le.jsx(rh, { material: b, tint: w, droplet: M === "idle" ? "apart" : "merged", pulse: Ee, pulseHold: Qe }),
        /* @__PURE__ */ le.jsx("style", { href: "liquid-glass-letters", precedence: "default", children: Sw }),
        /* @__PURE__ */ le.jsxs("span", { "aria-hidden": !0, className: `relative -m-4 box-content inline-flex overflow-hidden p-4 transition-[width] ${Cd}`, style: { width: G, ...Ew, ...nv }, children: [
          /* @__PURE__ */ le.jsx("span", { ref: F, className: "invisible absolute", children: V }),
          oe ? /* @__PURE__ */ le.jsx("span", { children: Array.from(V, (Ze, Se) => /* @__PURE__ */ le.jsx("span", { ...te ? { "data-glass-letter": "" } : {}, style: { "--glass-c": Se }, children: Ze }, Se)) }, M) : /* @__PURE__ */ le.jsx("span", { ...ae, children: V }, M)
        ] }),
        /* @__PURE__ */ le.jsx("span", { "aria-hidden": !0, className: `shrink-0 transition-[width] ${Cd}`, style: { width: M === "idle" ? _.apart - _.merged : 0 } }),
        M === "idle" && /* @__PURE__ */ le.jsx("span", { "aria-hidden": !0, "data-glass-fallback": "", className: "pointer-events-none absolute inset-y-2 w-px bg-current opacity-20", style: { right: _.cap } }),
        /* @__PURE__ */ le.jsx("span", { "aria-hidden": !0, "data-glass-drop": "", className: `pointer-events-none absolute top-0 right-0 flex items-center justify-center transition-[translate] [&_svg]:shrink-0 ${Cd} ${_.drop}`, style: { ...nv, translate: M === "idle" ? void 0 : "-3px" }, children: /* @__PURE__ */ le.jsx("span", { className: "flex", ...ae, children: M === "pending" ? /* @__PURE__ */ le.jsx(Tw, {}) : M === "success" ? /* @__PURE__ */ le.jsx(Aw, {}) : g ?? /* @__PURE__ */ le.jsx(Mw, {}) }, M) }),
        /* @__PURE__ */ le.jsx("span", { className: "sr-only", children: a }),
        /* @__PURE__ */ le.jsx("span", { role: "status", className: "sr-only", children: M === "pending" ? u ?? "" : M === "success" ? c ?? "" : D ? f ?? "" : "" })
      ]
    }
  );
}
var Cw = 4, i1 = (a, i) => !!(a.compareDocumentPosition(i) & Cw), o1 = (a, i) => i1(a, i) ? -1 : 1, zw = 16, Ow = 32;
function r1(a) {
  let i = a.length < zw ? null : a[0].el.parentNode;
  for (; i && !a.every(({ el: s }) => i.contains(s)); )
    i = i.parentNode;
  if (i) {
    const s = new Map(
      a.map((d) => [d.el, d])
    ), u = [], c = a[0].el.ownerDocument.createTreeWalker(i, 1);
    let f = a.length * Ow;
    for (let d = i; d && f--; d = c.nextNode()) {
      const m = s.get(d);
      if (m && u.push(m) === a.length)
        return u;
    }
  }
  return a.sort((s, u) => o1(s.el, u.el));
}
function _w() {
  const a = /* @__PURE__ */ new Map();
  let i, s = [], u = !1, c;
  const f = /* @__PURE__ */ new Set(), d = (b) => a.get(b.key) === b;
  function m(b, v) {
    var z;
    c ?? (c = new MutationObserver(() => i = void 0));
    const w = (z = v[v.length - 1]) == null ? void 0 : z.el;
    for (const { el: R } of b)
      for (let C = R.parentNode; C && !f.has(C) && (f.add(C), c.observe(C, { childList: !0 }), !C.contains(w)); C = C.parentNode)
        ;
  }
  function g() {
    const b = [...a.values()], v = r1(b.filter((w) => w.el.isConnected));
    return v.length < b.length ? v : (typeof MutationObserver < "u" && (c == null || c.disconnect(), f.clear(), m(v, v)), i = v);
  }
  function p(b) {
    const v = s.filter(d);
    if (v.some((z) => !z.el.isConnected))
      return;
    const w = b.filter(d);
    if (!(v.length * Math.log2(w.length + 2) > w.length)) {
      for (const z of v) {
        let R = 0, C = w.length;
        for (; R < C; ) {
          const E = R + C >> 1;
          i1(w[E].el, z.el) ? R = E + 1 : C = E;
        }
        w.splice(R, 0, z);
      }
      return c && m(v, w), w;
    }
  }
  return {
    /** The entries in the page, in document order. Shared until one is added, removed or moved. */
    list() {
      return c != null && c.takeRecords().length && (i = void 0), i && (s.length || u) && (i = p(i)), s = [], u = !1, i ?? g();
    },
    /** Adds an entry, or replaces the one with its key. Returns its removal. */
    add(b) {
      return i && a.has(b.key) && (u = !0), a.set(b.key, b), i && s.push(b), () => {
        d(b) && (a.delete(b.key), u = !0, a.size || (c == null || c.disconnect(), f.clear(), i = void 0));
      };
    },
    get: (b) => a.get(b),
    size: () => a.size
  };
}
var s1 = (a) => a.isTrusted, Bu = /* @__PURE__ */ new WeakMap();
function u1(a) {
  return Object.getOwnPropertyDescriptor(Object.getPrototypeOf(a), "value");
}
function ch(a, i) {
  setTimeout(() => {
    a.defaultPrevented || i();
  });
}
var Nw = /* @__PURE__ */ new Set();
function c1(a) {
  for (let i = a; i; i = i.parentElement)
    if (Nw.has(i))
      return !0;
  return !1;
}
function Yd(a, i, s) {
  s != null && s.asUser && !c1(a) ? (u1(a).set.call(a, i), a.dispatchEvent(new Event("input", { bubbles: !0, composed: !0 }))) : a.value !== i && (a.value = i);
}
function zd(a, i) {
  var s;
  (s = Bu.get(a)) == null || s.forEach((u) => u(i));
}
function f1(a, i) {
  let s = Bu.get(a);
  return s || (s = /* @__PURE__ */ new Set(), Bu.set(a, s), Dw(a)), s.add(i), () => {
    s.delete(i), !s.size && (Bu.delete(a), kw(a));
  };
}
var Fd = /* @__PURE__ */ new WeakMap(), Od = /* @__PURE__ */ new WeakMap();
function Dw(a) {
  let i = Od.get(a);
  if (!i || !Object.getOwnPropertyDescriptor(a, "value")) {
    const d = Object.getOwnPropertyDescriptor(a, "value"), m = d ?? u1(a), g = {
      configurable: !0,
      enumerable: m.enumerable,
      get() {
        return m.get.call(a);
      },
      set(p) {
        m.set.call(a, p), zd(a, "write");
      }
    };
    Object.defineProperty(a, "value", g), i = {
      wrapper: g,
      unwrap: () => {
        d ? Object.defineProperty(a, "value", d) : delete a.value;
      }
    }, Od.set(a, i);
  }
  const { wrapper: s, unwrap: u } = i, c = () => zd(a, "input"), f = (d) => {
    d.target === a.form && ch(d, () => zd(a, "reset"));
  };
  a.addEventListener("input", c), a.ownerDocument.addEventListener("reset", f, !0), Fd.set(a, () => {
    var d;
    a.removeEventListener("input", c), a.ownerDocument.removeEventListener("reset", f, !0), ((d = Object.getOwnPropertyDescriptor(a, "value")) == null ? void 0 : d.set) === s.set && (u(), Od.delete(a));
  });
}
function kw(a) {
  var i;
  (i = Fd.get(a)) == null || i(), Fd.delete(a);
}
function Bw(a, i) {
  return a !== void 0 && i === void 0;
}
var fh = /* @__PURE__ */ new WeakMap();
function Vd(a) {
  var i;
  return a ? (i = fh.get(a)) == null ? void 0 : i.internals : void 0;
}
var _d = /* @__PURE__ */ new Map();
function Lw(a) {
  if (typeof document > "u")
    return "";
  if (!_d.has(a)) {
    const i = Object.assign(document.createElement("input"), { type: a });
    i.name = "message", i.required = !0, _d.set(a, i.validationMessage);
  }
  return _d.get(a);
}
var Uw = /* @__PURE__ */ new Set([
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
]), Hw = /* @__PURE__ */ new WeakSet(), jw = (a) => Array.from(
  a.getRootNode().querySelectorAll("button, input[type=submit], input[type=image]")
).find(
  (i) => i.form === a && (i.type === "submit" || i.type === "image")
), qw = (a) => a.filter(
  (i) => i instanceof HTMLInputElement && Uw.has(i.type)
);
function Gw(a) {
  if (!a)
    return;
  const i = jw(a);
  if (i) {
    i.disabled || i.click();
    return;
  }
  qw(Array.from(a.elements)).filter((s) => !Hw.has(s)).length <= 1 && a.requestSubmit();
}
function Xw(a, i = ["input", "change"]) {
  !a || c1(a) || queueMicrotask(() => {
    a.isConnected && (i.includes("input") && a.dispatchEvent(new Event("input", { bubbles: !0, composed: !0 })), i.includes("change") && a.dispatchEvent(new Event("change", { bubbles: !0 })));
  });
}
function Yw(a) {
  for (let i = a.parentElement; i; i = i.parentElement) {
    if (!(i instanceof HTMLFieldSetElement) || !i.disabled)
      continue;
    const s = i.querySelector(":scope > legend");
    if (!(s != null && s.contains(a)))
      return !0;
  }
  return !1;
}
var Fw = "position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;opacity:0;pointer-events:none";
function Vw(a, i) {
  const s = [], u = (f) => {
    f.target === a.form && ch(f, () => {
      i.reset(), i.write();
    });
  };
  a.ownerDocument.addEventListener("reset", u, !0), s.push(
    () => a.ownerDocument.removeEventListener("reset", u, !0)
  );
  const c = () => i.focus();
  return a.addEventListener("focus", c), s.push(() => a.removeEventListener("focus", c)), s.push(dh(a, i.disabled)), () => s.forEach((f) => f());
}
var av = /* @__PURE__ */ new WeakMap();
function dh(a, i) {
  let s, u, c = !0;
  const f = () => {
    if (u) {
      u.disconnect();
      for (let g = a.parentElement; g != null && g.closest("fieldset"); g = g.parentElement)
        u.observe(g, {
          childList: !0,
          attributeFilter: ["disabled"]
        });
    }
    const m = Yw(a);
    m !== s && i(s = m);
  }, d = () => {
    c && (typeof MutationObserver < "u" && (u = new MutationObserver(f)), f(), av.set(a, f));
  };
  return a.isConnected ? d() : queueMicrotask(d), () => {
    c = !1, u == null || u.disconnect(), av.delete(a);
  };
}
var $a = (a) => a.disabled || a.formDisabled, Qw = (a, i) => dh(a, (s) => i.set({ formDisabled: s }));
function Zw(a, i) {
  const s = () => {
    var m;
    const f = i.checked();
    a.checked !== f && (a.checked = f);
    const d = ((m = i.indeterminate) == null ? void 0 : m.call(i)) ?? !1;
    a.indeterminate !== d && (a.indeterminate = d);
  };
  s();
  const u = [
    i.subscribe(s),
    Vw(a, { ...i, write: s })
  ], c = (f) => {
    var m, g;
    const d = (m = i.control) == null ? void 0 : m.call(i);
    !d || lv(d) || (f.preventDefault(), i.focus(), (g = i.activate) == null || g.call(i, f));
  };
  return a.addEventListener("click", c), u.push(() => a.removeEventListener("click", c)), queueMicrotask(() => {
    var d;
    const f = (d = i.control) == null ? void 0 : d.call(i);
    f && !lv(f) && u.push(h1(f, () => d1(a)));
  }), () => u.forEach((f) => f());
}
function Kw(a, i) {
  const s = fh.get(a);
  return s ? s.bind(a, s.internals, i) : () => {
  };
}
var Ww = 0;
function lv(a) {
  return a instanceof HTMLButtonElement || a instanceof HTMLInputElement || a instanceof HTMLSelectElement || a instanceof HTMLTextAreaElement || a instanceof HTMLMeterElement || a instanceof HTMLOutputElement || a instanceof HTMLProgressElement || fh.has(a);
}
function Jw(a, i = a) {
  return Vd(a) ? h1(i, () => d1(a), a) : () => {
  };
}
function d1(a) {
  const i = [], s = a.closest("label");
  return (s == null ? void 0 : s.control) === a && i.push(s), a.id && a.getRootNode().querySelectorAll(`label[for="${CSS.escape(a.id)}"]`).forEach((c) => {
    c !== s && c.control === a && i.push(c);
  }), i.sort(o1);
}
function h1(a, i, s = a) {
  let u;
  const c = () => {
    const f = a.getAttribute("aria-labelledby");
    if (a.hasAttribute("aria-label") || f !== null && f !== u)
      return;
    const d = i();
    for (const g of d)
      g.id || (g.id = `ui-sdk-label-${++Ww}`);
    const m = d.map((g) => g.id).join(" ");
    if (!m) {
      u !== void 0 && a.removeAttribute("aria-labelledby"), u = void 0;
      return;
    }
    u = m, f !== m && a.setAttribute("aria-labelledby", m);
  };
  return queueMicrotask(c), s.addEventListener("focusin", c), () => s.removeEventListener("focusin", c);
}
var iv = !1;
var $w = /* @__PURE__ */ new Set([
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
]), yi;
function m1(a, i) {
  if (yi === "agent")
    return yi;
  if ($w.has(a))
    return "programmatic";
  if (i) {
    const s = i();
    return s === "programmatic" && yi ? yi : s;
  }
  return yi ?? "programmatic";
}
function Wu(a, i) {
  const s = yi;
  yi = a;
  try {
    return i();
  } finally {
    yi = s;
  }
}
function Iw(a, i, s = !0) {
  if (!s)
    return { ...a, source: i };
  let u = !1;
  return {
    ...a,
    source: i,
    cancel: () => {
      u = !0;
    },
    get canceled() {
      return u;
    }
  };
}
var Pw = "Loading", eS = 1e3, tS = /* @__PURE__ */ new WeakSet(), nS = (a) => !!a && typeof a.then == "function" && !tS.has(a), aS = /* @__PURE__ */ Symbol("canceled action");
function lS(a, i, s) {
  const u = (d) => {
    s.failed(d);
  }, c = () => Wu(i, s.done);
  let f;
  try {
    f = a({ source: i });
  } catch (d) {
    return u(d);
  }
  if (f !== aS) {
    if (!nS(f))
      return c();
    s.pending(!0), f.then(
      () => {
        s.pending(!1), c();
      },
      (d) => {
        s.pending(!1), u(d);
      }
    );
  }
}
function iS(a, i) {
  const s = () => {
    const d = a.options().pendingAnnouncement ?? Pw;
    import("./announce-BOtyNZvg.js").then(
      ({ announce: m }) => c && m(d),
      () => {
      }
    );
  };
  let u, c = !1;
  const f = a.store.subscribe(() => {
    const d = i();
    d !== c && (c = d, clearTimeout(u), d && (u = setTimeout(s, eS)));
  });
  a.onDestroy(() => {
    c = !1, clearTimeout(u), f();
  });
}
function hh(a) {
  return a.tagName === "BUTTON" ? "button" : a.matches("a[href]") ? "link" : "other";
}
function oS(a) {
  return {
    role: (i, s) => a(i, s) === "other" ? "button" : void 0,
    roles: ["button"]
  };
}
function rS(a, i) {
  const s = a === "button", u = a === "unknown", c = s || u, f = i.disabled && !i.focusable, m = f && !c ? "-1" : a === "other" ? "0" : void 0;
  return {
    type: c ? i.type : void 0,
    disabled: c && f ? "" : void 0,
    "aria-disabled": i.disabled && (u || !(s && f)) ? "true" : void 0,
    tabindex: i.tabindex ?? m
  };
}
function g1(a, i) {
  s1(a) ? Wu("keyboard", () => i.click()) : i.click();
}
function sS(a, i) {
  a.target !== i || hh(i) !== "other" || (a.key === "Enter" ? (a.preventDefault(), a.repeat || g1(a, i)) : a.key === " " && a.preventDefault());
}
function uS(a, i) {
  a.target === i && a.key === " " && hh(i) === "other" && g1(a, i);
}
var ts = /* @__PURE__ */ new WeakMap(), Ei, Lu = !1;
function cS(a) {
  try {
    a();
  } finally {
  }
}
function fS(a) {
  const i = Ei, s = { starts: [] };
  Ei = s;
  let u;
  try {
    u = a();
  } finally {
    Ei = i;
  }
  return ts.set(u, s), i ? i.starts.push(() => (Qd(u), () => mh(u))) : !Lu && typeof document < "u" && Qd(u), u;
}
function dS(a) {
  const i = Lu;
  Lu = !0;
  try {
    return a();
  } finally {
    Lu = i;
  }
}
function p1(a) {
  Ei && Ei.starts.push(a);
}
function hS(a, i) {
  const s = Ei, u = { starts: [] };
  Ei = u;
  try {
    i();
  } finally {
    Ei = s;
  }
  const c = ts.get(a);
  if (c) {
    c.starts.push(...u.starts);
    for (const f of c.stops ? u.starts : []) {
      const d = f();
      d && c.stops.push(d);
    }
  }
}
function Qd(a) {
  const i = ts.get(a);
  if (!i || i.stops)
    return;
  const s = i.stops = [];
  for (const u of i.starts) {
    const c = u();
    c && s.push(c);
  }
}
function mh(a) {
  const i = ts.get(a), s = i == null ? void 0 : i.stops;
  s && (i.stops = void 0, s.forEach((u) => u()));
}
function mS(a) {
  mh(a), ts.delete(a);
}
var v1 = /* @__PURE__ */ Symbol.for("ui-sdk.controller.attach"), b1 = /* @__PURE__ */ Symbol.for("ui-sdk.controller.detach"), gS = /* @__PURE__ */ Symbol.for("ui-sdk.controller.attached");
function ov(a, i) {
  var s;
  (s = a == null ? void 0 : a[v1]) == null || s.call(a, i);
}
function rv(a, i) {
  var s;
  (s = a == null ? void 0 : a[b1]) == null || s.call(a, i);
}
var pS = (a) => typeof a == "string" && /^[a-z]/.test(a) && !/^(internal|then|toJSON)$/.test(a) && !(a in {});
function vS() {
  let a;
  const i = /* @__PURE__ */ new Map(), s = (d) => d === "internal" || a == null ? void 0 : a[d], u = (d) => {
    let m = i.get(d);
    return m || (m = (...g) => {
      const p = s(d);
      if (typeof p == "function")
        return p.apply(a, g);
    }, i.set(d, m), m);
  }, c = (d) => {
    if (!a)
      return pS(d) ? u(d) : void 0;
    const m = s(d);
    return typeof m == "function" ? u(d) : m;
  }, f = (d) => d !== "internal" && !!a && Object.hasOwn(a, d);
  return new Proxy(/* @__PURE__ */ Object.create(null), {
    get(d, m) {
      return m === v1 ? (g) => {
        a = g;
      } : m === gS ? a !== void 0 : m === b1 ? (g) => {
        a === g && (a = void 0);
      } : c(m);
    },
    has: (d, m) => f(m),
    ownKeys: () => a ? Reflect.ownKeys(a).filter(f) : [],
    getOwnPropertyDescriptor: (d, m) => f(m) ? { value: c(m), enumerable: !0, configurable: !0 } : void 0
  });
}
function bS(a, i) {
  let s = a.options().controller, u = !1;
  p1(() => (u = !0, ov(s, i), () => {
    u = !1, rv(s, i);
  })), a.onOptions(({ controller: c }) => {
    c !== s && (rv(s, i), s = c, u && ov(c, i));
  });
}
var Zd = /* @__PURE__ */ new WeakMap();
function yS(a, i) {
  let s = Zd.get(a);
  s || Zd.set(a, s = []), s.push(i);
}
function xS(a, i, s) {
  yS(a.store, {
    from: "options",
    keys: i,
    derive: s
  });
}
function wS(a, i, s, u) {
  const c = Zd.get(a);
  if (!c)
    return s;
  let f = s ?? {};
  for (const d of c) {
    if (!s && d.from === "state")
      continue;
    const m = { ...u, ...f }, g = d.from === "state" ? a.view(m, () => d.derive(m)) : d.derive(f, u, i);
    f = { ...f };
    for (const p of d.keys)
      g && p in g ? f[p] = g[p] : d.from === "state" && (f[p] = m[p]);
  }
  return s || Object.keys(f).length ? f : void 0;
}
var Yu = /* @__PURE__ */ new Set();
function y1(a) {
  Yu.add(a), queueMicrotask(() => {
    Yu.delete(a) && a();
  });
}
function SS() {
  for (const a of Yu)
    Yu.delete(a), a();
}
var sv = () => {
  var a;
  return globalThis[a = /* @__PURE__ */ Symbol.for("ui-sdk.styles@1")] ?? (globalThis[a] = /* @__PURE__ */ new WeakMap());
}, Nd = /* @__PURE__ */ new WeakMap();
function x1(a) {
  var u, c, f;
  if (Nd.has(a))
    return Nd.get(a);
  let i;
  for (let d = a; d && !i; d = (c = (u = d.defaultView) == null ? void 0 : u.frameElement) == null ? void 0 : c.ownerDocument)
    i = (f = d.head) == null ? void 0 : f.querySelector('meta[property="csp-nonce"]');
  const s = i ? i.nonce || i.getAttribute("nonce") || "" : null;
  return Nd.set(a, s), s;
}
function ES(a, i, s) {
  if (!a.head)
    return;
  const u = a.defaultView;
  x1(a) === "" && u && "adoptedStyleSheets" in a ? TS(a, u, i, s) : MS(a, i, s);
}
var Dd = /* @__PURE__ */ new WeakMap();
function MS(a, i, s) {
  const u = a.getElementById(i);
  if (u) {
    if (Dd.get(u) === s)
      return;
    u.textContent !== s && (u.textContent = s), Dd.set(u, s);
    return;
  }
  const c = a.createElement("style");
  c.id = i;
  const f = x1(a);
  f && (c.nonce = f), c.textContent = s, Dd.set(c, s);
  const d = a.head.querySelectorAll(':scope > style[id^="ui-sdk-"]');
  d.length ? d[d.length - 1].after(c) : a.head.prepend(c);
}
function TS(a, i, s, u) {
  let c = sv().get(a);
  c || sv().set(a, c = /* @__PURE__ */ new Map());
  let f = c.get(s);
  f || c.set(s, f = { sheet: new i.CSSStyleSheet(), css: "" }), f.css !== u && (f.sheet.replaceSync(u), f.css = u), a.adoptedStyleSheets.includes(f.sheet) || (a.adoptedStyleSheets = [...a.adoptedStyleSheets, f.sheet]);
}
function AS(a) {
  ES(
    a,
    "ui-sdk-hidden",
    '@layer ui-sdk { :where([data-slot][hidden]:not([hidden="until-found"])) { display: none !important } }'
  );
}
function Uu(a, i, s, u) {
  return a.addEventListener(i, s, u), () => a.removeEventListener(i, s, u);
}
function RS(a) {
  const i = "nativeEvent" in a ? a.nativeEvent : a;
  return i.isComposing === !0 || i.keyCode === 229;
}
var Fu = /* @__PURE__ */ new WeakSet();
function Mi(a, i) {
  return Object.is(a, i) ? !0 : !Array.isArray(a) || !Array.isArray(i) || a.length !== i.length || Fu.has(a) || Fu.has(i) ? !1 : a.every((s, u) => Object.is(s, i[u]));
}
var uv = (a) => {
  if (typeof a != "object" || a === null)
    return !1;
  const i = Object.getPrototypeOf(a);
  return i === Object.prototype || i === null;
};
function CS(a, i) {
  return Kd(a, i, void 0);
}
function Kd(a, i, s) {
  if (Object.is(a, i))
    return !0;
  const u = Array.isArray(a) && Array.isArray(i);
  if (!u && !(uv(a) && uv(i)))
    return !1;
  if (s) {
    for (let f = 0; f < s.length; f += 2)
      if (s[f] === a && s[f + 1] === i)
        return !0;
  }
  const c = s ?? [];
  c.push(a, i);
  try {
    if (u) {
      const g = a, p = i;
      if (g.length !== p.length || Fu.has(g) || Fu.has(p))
        return !1;
      for (let b = 0; b < g.length; b++)
        if (!Kd(g[b], p[b], c))
          return !1;
      return !0;
    }
    const f = a, d = i, m = Object.keys(f);
    if (m.length !== Object.keys(d).length)
      return !1;
    for (const g of m)
      if (!(g in d) || !Kd(f[g], d[g], c))
        return !1;
    return !0;
  } finally {
    c.length -= 2;
  }
}
function zS(a, i) {
  let s = a, u = 0, c = 0, f, d, m = !1, g;
  const p = /* @__PURE__ */ new Set(), b = /* @__PURE__ */ new Map();
  let v;
  const w = {
    get() {
      return g ?? z();
    },
    // `delivered` marks keys `follow` already delivers, which parts that read
    // them through the framework skip.
    set(C, E = !1) {
      if (f && !E && !m) {
        const D = z();
        if (D !== s) {
          const U = { ...D };
          for (const te in C)
            delete U[te];
          w.set(U, !0);
        }
      }
      const _ = [];
      for (const D in C)
        Mi(s[D], C[D]) || _.push(D);
      if (!_.length)
        return;
      const M = s;
      s = { ...s, ...C };
      const B = _.every((D) => i.includes(D));
      R(_, M, B, E);
    },
    subscribe(C) {
      return p.add(C), () => {
        p.delete(C);
      };
    },
    // The listeners of parts that select values, which `kernel/selects.ts` installs once.
    setFanout(C) {
      v = C;
    },
    // Keys `get()` reads from `read` from now on, ahead of `set`, like a
    // framework's props it hands over from an effect. `read` gets the state
    // the store holds.
    follow(C) {
      f = C;
    },
    // Runs `read` with `get()` returning `next`, for state derived from state
    // the store doesn't hold yet, like what the framework is rendering.
    view(C, E) {
      const _ = g;
      g = C;
      try {
        return E();
      } finally {
        g = _;
      }
    }
  };
  function z() {
    if (!f || m)
      return s;
    m = !0;
    let C;
    try {
      C = f(s);
    } finally {
      m = !1;
    }
    if (!C)
      return s;
    if ((d == null ? void 0 : d.state) === s && d.over === C)
      return d.result;
    let E = s;
    for (const _ in C)
      if (!Mi(s[_], C[_])) {
        E = { ...s, ...C };
        break;
      }
    return d = { state: s, over: C, result: E }, E;
  }
  function R(C, E, _, M) {
    _ || u++, M || c++;
    const B = (D) => D(_, M, C);
    p.forEach(B);
    for (const [D, U] of b)
      (!C.length || C.some((te) => !Object.hasOwn(D, te))) && U.forEach(B);
    v == null || v(C, E, B);
  }
  return eo.set(w, {
    state: () => s,
    renders: () => u,
    writes: () => c,
    touch: () => R([], s, !1, !1),
    skipping: b
  }), w;
}
var eo = /* @__PURE__ */ new WeakMap();
function w1(a, i, s) {
  return gh(eo.get(a).skipping, i, s);
}
function gh(a, i, s) {
  let u = a.get(i);
  return u || a.set(i, u = /* @__PURE__ */ new Set()), u.add(s), () => {
    u.delete(s), !u.size && a.get(i) === u && a.delete(i);
  };
}
var Tu = (a) => eo.get(a).state(), S1 = (a) => eo.get(a).renders(), OS = (a, i) => {
  eo.set(a, eo.get(i));
}, _S = (a) => eo.get(a).touch(), Au = (a) => typeof a == "object" && a !== null && !Array.isArray(a), cv = /* @__PURE__ */ new WeakMap();
function E1(a) {
  const i = cv.get(a);
  if (i)
    return i;
  const s = {
    selectors: /* @__PURE__ */ new Map(),
    selecting: /* @__PURE__ */ new Map()
  };
  return cv.set(a, s), a.setFanout((u, c, f) => {
    const d = a.get();
    for (const m of u) {
      const g = s.selecting.get(m);
      if (!g)
        continue;
      const p = (v) => {
        var w;
        return (w = s.selectors.get(`${String(m)}:${v}`)) == null ? void 0 : w.forEach(f);
      }, b = c[m];
      for (const [v, w] of g)
        v(b, d[m], p) === !0 && w.forEach(f);
    }
  }), s;
}
function NS(a) {
  const i = Object.entries(a).filter(
    ([, c]) => Au(c) || typeof c == "function" || c.length > 0
  ), s = (c, f) => Au(c) ? c.values(f) : typeof c == "function" ? c(f) : c, u = (c, f) => {
    const d = to(c, f);
    return i.map(
      ([m, g]) => [m, s(g, d)]
    );
  };
  return {
    /**
     * The values a part reads each key it lists by, an empty list for a key it
     * never reads. A key it doesn't list, it reads whole.
     */
    reading(c, f) {
      const d = to(c, f);
      return new Map(
        Object.entries(a).flatMap(
          ([m, g]) => Au(g) ? [] : [[m, s(g, d)]]
        )
      );
    },
    /** The values a part selects on, which it subscribes again for when they change. */
    selection(c, f) {
      const d = u(c, f);
      return d.length ? JSON.stringify(d) : "";
    },
    /**
     * Runs `listener` when a change can affect the part: a key it selects on
     * took or left one of its values, or any other key changed. Every part of
     * the slot skips the listed keys as one group.
     */
    subscribe(c, f, d) {
      const m = [w1(c.store, a, f)];
      for (const [g, p] of u(c, d)) {
        const b = a[g], v = Au(b) ? b.moved : Wd;
        m.push(
          ...p.map(
            (w) => DS(c.store, g, w, f, v)
          )
        ), v !== Wd && m.push(M1(c.store, g, v, f));
      }
      return () => m.forEach((g) => g());
    }
  };
}
function DS(a, i, s, u, c = Wd) {
  const f = M1(a, i, c, () => {
  }), d = gh(
    E1(a).selectors,
    `${String(i)}:${s}`,
    u
  );
  return () => {
    d(), f();
  };
}
function M1(a, i, s, u) {
  const { selecting: c } = E1(a);
  let f = c.get(i);
  f || c.set(i, f = /* @__PURE__ */ new Map());
  const d = gh(f, s, u);
  return () => {
    d(), !f.size && c.get(i) === f && c.delete(i);
  };
}
function Wd(a, i, s) {
  if (a == null ? a = fv(i, a) : i == null && (i = fv(a, i)), Jd(a) && Jd(i)) {
    for (const f in a)
      (!Object.hasOwn(i, f) || !Object.is(a[f], i[f])) && s(f);
    for (const f in i)
      Object.hasOwn(a, f) || s(f);
    return;
  }
  if (!Array.isArray(a) || !Array.isArray(i))
    return [a, i].forEach(s);
  let u = 0, c = 0;
  for (; u < a.length && a[u] === i[u]; )
    u++;
  for (; c < a.length - u && c < i.length - u && a[a.length - 1 - c] === i[i.length - 1 - c]; )
    c++;
  for (const f of [a, i])
    for (let d = u; d < f.length - c; d++)
      s(f[d]);
}
var Jd = (a) => !!a && Object.getPrototypeOf(a) === Object.prototype, kS = [], BS = {}, fv = (a, i) => Array.isArray(a) ? kS : Jd(a) ? BS : i, Jr = (a) => a.owner, rl = (a) => Jr(a).slots[a.slot], to = (a, i) => ({
  id: a.id,
  key: a.key,
  props: i,
  api: a.api
}), dv = (a, i = a.props) => ({
  el: a.el,
  id: a.id,
  key: a.key,
  props: i,
  store: a.store,
  api: a.api
});
function T1(a) {
  const { parts: i } = a.owner, s = `${a.slot}:${a.key}`;
  i.has(s) || i.set(s, a), a.leases++;
  let u = !0;
  return () => {
    if (!u || (u = !1, --a.leases))
      return;
    const { owner: c } = a;
    c.released.length || queueMicrotask(() => A1(c)), c.released.push(a);
  };
}
function LS(a) {
  const { owner: i } = a;
  i.released.length || queueMicrotask(() => A1(i)), i.released.push(a);
}
function A1(a) {
  for (const i of a.released) {
    const s = `${i.slot}:${i.key}`;
    !i.leases && a.parts.get(s) === i && a.parts.delete(s);
  }
  a.released = [];
}
function $d(a, i = a.props, s = a.store.get()) {
  var b;
  const u = rl(a), c = to(a, i), f = (b = u.attrs) == null ? void 0 : b.call(u, s, c), d = u.role, m = typeof d == "function" ? d(s, c) : d, { name: g } = Jr(a), p = {
    "data-slot": a.slot === "root" ? g : `${g}-${a.slot}`,
    ...d === void 0 ? void 0 : { role: m },
    ...f
  };
  return d !== void 0 && (p.role = m), KS(a, p);
}
var US = /* @__PURE__ */ new Set([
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
function HS(a, i) {
  let s;
  for (const u in a)
    a[u] !== void 0 && US.has(u) && i(u) && ((s ?? (s = { ...a }))[u] = void 0);
  return s ?? a;
}
var jS = (a) => typeof a == "string" && a.split(/\s+/).every((i) => i.startsWith("ui-sdk-"));
function hv(a, i = a.props, s = a.store.get()) {
  var u, c;
  return ((c = (u = rl(a)).state) == null ? void 0 : c.call(u, s, to(a, i))) ?? {};
}
function Id(a, i = a.props, s = a.store.get()) {
  var u, c;
  return ((c = (u = rl(a)).present) == null ? void 0 : c.call(u, s, to(a, i))) ?? !0;
}
var qS = (a) => {
  var i;
  return (i = rl(a).direct) == null ? void 0 : i.names;
}, GS = (a, i = a.props) => {
  var s;
  return ((s = rl(a).selects) == null ? void 0 : s.selection(a, i)) ?? "";
}, XS = {};
function YS(a, i, s = a.props) {
  const u = rl(a).selects, c = [
    T1(a),
    u ? u.subscribe(a, i, s) : w1(a.store, XS, i)
  ];
  return () => c.forEach((f) => f());
}
function R1(a) {
  const { on: i, press: s } = rl(a), u = {};
  for (const c in i) {
    const f = i[c];
    u[c] = (d) => {
      var m;
      d.defaultPrevented || eE(d) || ((m = Jr(a).sleeping) == null || m.wake(), f(d, dv(a)));
    };
  }
  return typeof s == "function" && !u.click && (u.click = (c) => {
    var f;
    c.defaultPrevented || ((f = Jr(a).sleeping) == null || f.wake(), s(dv(a), c));
  }), u;
}
function FS(a, i) {
  a.props !== i && (a.props = i, C1(a));
}
function C1(a) {
  var i;
  (i = a.propsListeners) == null || i.forEach((s) => s());
}
function VS(a, i) {
  const s = a.propsListeners ?? (a.propsListeners = /* @__PURE__ */ new Set());
  return s.add(i), () => {
    s.delete(i);
  };
}
var mv = /* @__PURE__ */ new WeakMap();
function QS(a) {
  const i = rl(a);
  let s = mv.get(i);
  return s === void 0 && (s = !!i.attrs && "hidden" in i.attrs(a.store.get(), to(a, a.props)), mv.set(i, s)), s;
}
function ZS(a, i, s = { by: "core" }) {
  var w;
  const u = a, { parts: c } = u.owner, f = `${a.slot}:${a.key}`;
  !a.el && (c.get(f) ?? u) === u && (c.delete(f), c.set(f, u));
  const d = {};
  a.el = i, u.binding = d;
  const m = [T1(u)];
  QS(a) && AS(i.ownerDocument);
  for (const [z, R] of Object.entries(R1(a)))
    (s.by === "core" || s.attaches !== "all" && !s.attaches.includes(z)) && m.push(Uu(i, z, R));
  const g = rl(a);
  g.live && m.push(g.live.attach(a, i)), s.by === "framework" && g.direct && m.push(g.direct.attach(a, i));
  const p = (w = g.asleep) == null ? void 0 : w.call(g, i, a);
  p && m.push(p);
  const b = () => {
    var R;
    const z = (R = g.bind) == null ? void 0 : R.call(g, i, a);
    z && m.push(z);
  }, { sleeping: v } = u.owner;
  return v && g.bind ? (v.binds.add(b), m.push(() => v.binds.delete(b))) : b(), g.attrs && typeof MutationObserver < "u" && m.push(JS(u, i)), () => {
    m.forEach((z) => z()), u.binding === d && (a.el = u.binding = void 0, u.own !== void 0 && Pd(u));
  };
}
function z1(a, i) {
  const s = a;
  if (s.ref)
    return s.ref;
  let u = null, c = () => {
  };
  return s.ref = (f) => {
    f !== u && (c(), u = f, c = f ? ZS(a, f, i) : () => {
    });
  };
}
var gv = [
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
], O1 = (a) => {
  var i, s;
  return (s = (i = rl(a)).attrs) == null ? void 0 : s.call(
    i,
    a.store.get(),
    to(a, { ...a.props, id: void 0 })
  ).id;
};
function KS(a, i) {
  var f;
  const { owner: s } = a;
  if (!((f = s.named) != null && f.size) || !gv.some((d) => i[d]))
    return i;
  const u = WS(s, a.store);
  if (!u.size)
    return i;
  const c = { ...i };
  for (const d of gv) {
    const m = c[d];
    m && (c[d] = m.split(" ").map((g) => u.get(g) ?? g).join(" "));
  }
  return c;
}
function WS(a, i) {
  var c;
  const s = S1(i);
  if (((c = a.aliases) == null ? void 0 : c.version) === s)
    return a.aliases.map;
  const u = /* @__PURE__ */ new Map();
  for (const f of a.named) {
    const d = O1(f);
    d !== void 0 && d !== f.own && u.set(d, f.own);
  }
  return a.aliases = { version: s, map: u }, u;
}
function JS(a, i) {
  (i.hasAttribute("id") || a.own !== void 0) && Pd(a);
  const s = new MutationObserver(() => Pd(a));
  return s.observe(i, { attributeFilter: ["id"] }), () => s.disconnect();
}
function Pd(a) {
  const { owner: i } = a;
  i.unread || (i.unread = /* @__PURE__ */ new Set(), y1(() => $S(i, a.store))), i.unread.add(a);
}
function $S(a, i) {
  const s = a.unread;
  a.unread = void 0;
  let u = a.renamed === !0;
  a.renamed = void 0;
  for (const c of s)
    u = _1(c, c.el && IS(c.el)) || u;
  u && _S(i);
}
var IS = (a) => a.localName === "form" ? a.getAttribute("id") : a.id;
function PS(a, i) {
  a.el || typeof i != "string" || !rl(a).attrs || _1(a, i) && (Jr(a).renamed = !0);
}
function _1(a, i) {
  const s = O1(a), u = i && i !== s ? i : void 0;
  if (u === a.own)
    return !1;
  const { owner: c } = a;
  return a.own = u, c.named ?? (c.named = /* @__PURE__ */ new Set()), u === void 0 ? c.named.delete(a) : c.named.add(a), c.aliases = void 0, s !== void 0;
}
function eE(a) {
  return (a.type === "keydown" || a.type === "keyup") && RS(a);
}
var xi = {}, Yr = /* @__PURE__ */ new Set(), tE = /* @__PURE__ */ new WeakMap();
function nE(a, i, s) {
  let u, c;
  const f = () => {
    u == null || u(), u = void 0, c && Yr.delete(c), c = void 0;
  };
  p1(() => {
    if (xi.add)
      u = xi.add(a, i, s);
    else if (typeof document < "u" && (Yr.add(c = new WeakRef(a)), tE.set(
      a,
      () => {
        var d;
        return u = (d = xi.add) == null ? void 0 : d.call(xi, a, i, s);
      }
    ), Yr.size % 1e3 === 0))
      for (const d of Yr)
        d.deref() || Yr.delete(d);
    return f;
  });
}
function Ju(a) {
  const i = a.slots((d) => d), s = a.name, u = a.label ?? s, c = (d) => {
    var F, P;
    let m = d;
    const g = d.id, p = zS(
      { ...a.state(m), ...(F = a.sync) == null ? void 0 : F.call(a, m) },
      a.live ?? []
    ), b = [], v = [], w = Object.create(
      i
    ), z = /* @__PURE__ */ new Set();
    function R(V) {
      var ne;
      z.has(V) || (z.add(V), Object.assign(w, V.slots), G(), (ne = V.extend) == null || ne.call(V, te));
    }
    const C = {
      name: s,
      label: u,
      slots: w,
      parts: /* @__PURE__ */ new Map(),
      released: []
    }, { parts: E } = C;
    function _(V = {}) {
      return V.id ?? (V.value == null ? "" : String(V.value));
    }
    let M;
    function B(V, ne = {}, L = !1) {
      const Y = _(ne), ae = `${V}:${Y}`;
      let oe = E.get(ae);
      if (!oe)
        E.set(
          ae,
          oe = {
            slot: V,
            key: Y,
            id: g,
            // Read when used, since an asleep instance builds its api later.
            get api() {
              return te;
            },
            store: p,
            props: ne,
            el: void 0,
            owner: C,
            leases: 0
          }
        ), L && LS(oe);
      else if (L)
        return oe;
      return oe.props = ne, C1(oe), oe;
    }
    function D(V, ne) {
      var Y, ae;
      if (ne === void 0) {
        for (const oe of E.values())
          if (oe.slot === V && ((Y = oe.el) != null && Y.isConnected))
            return oe.el;
        return;
      }
      const L = (ae = E.get(`${V}:${ne}`)) == null ? void 0 : ae.el;
      return L != null && L.isConnected ? L : void 0;
    }
    const U = {
      id: g,
      label: u,
      store: p,
      options: () => m,
      onOptions: (V) => v.push(V),
      onDestroy: (V) => b.push(V),
      parts: () => E.values(),
      element: D,
      props: (V, ne = "") => {
        var Y;
        const L = M == null ? void 0 : M[V];
        return L && _(L) === ne ? L : (Y = E.get(`${V}:${ne}`)) == null ? void 0 : Y.props;
      }
    };
    let te;
    function J() {
      te = a.api(U), bS(U, te);
    }
    function G() {
      const { sleeping: V } = C;
      if (V) {
        C.sleeping = void 0, hS(ee, J);
        for (const ne of [...V.binds])
          ne();
      }
    }
    (P = a.asleep) != null && P.call(a, m) ? C.sleeping = { wake: G, binds: /* @__PURE__ */ new Set() } : J();
    let pe = !1;
    const Ee = (V, ne) => {
      var L;
      return wS(p, V, (L = a.sync) == null ? void 0 : L.call(a, V), ne);
    }, ee = {
      // Type-only. Lets adapters read slot props, state and api types.
      types: void 0,
      name: s,
      id: g,
      get: p.get,
      subscribe: p.subscribe,
      get api() {
        return G(), te;
      },
      part: B,
      use: R,
      // The state `next` would make, or undefined when it makes none new, so
      // a framework can render a controlled value before it commits it.
      preview(V) {
        const ne = Ee({ ...V, id: g }, p.get()), L = p.get();
        for (const Y in ne)
          if (!Mi(L[Y], ne[Y]))
            return { ...L, ...ne };
      },
      // Runs `read` with `get()` returning `state`, and the api reading the
      // parts in `around` with the props given there, so a framework that
      // renders a preview reads the api, like a list's items or a radio
      // group's value, from it too.
      view(V, ne, L) {
        const Y = M;
        M = L;
        try {
          return p.view(V, ne);
        } finally {
          M = Y;
        }
      },
      setOptions(V) {
        const ne = Tu(p);
        m = V.id === g ? V : { ...V, id: g }, C.sleeping && !a.asleep(m) && G();
        const Y = Ee(m, ne);
        let ae;
        try {
          for (const re of v)
            ae = re(m, Y) ?? ae;
          const oe = Tu(p) === ne ? Y : Ee(m, Tu(p));
          oe && Wu(ae, () => p.set(oe, !0));
        } finally {
        }
      },
      // The state a new instance with `next` would start at. The web adapter
      // reads a form reset's defaults from it when properties set before
      // connecting started an element elsewhere.
      startState: (V) => a.state({ ...V, id: g }),
      // Reads the keys `sync` makes from `current`, a framework's props, from
      // now on: state has them the moment the props change, before
      // `setOptions` hands them over from an effect, and parts the framework
      // renders read them through it rather than hear the store. Pass the same
      // object while the props stay the same. Returns a read of what `sync`
      // makes of them. Given the options an earlier read had as `before`, it
      // reads what those make of the same state, so a framework tells what
      // the props changed from what state did.
      follow(V) {
        let ne, L;
        const Y = (ae = Tu(p), oe) => {
          if (oe)
            return Ee({ ...oe, id: g }, ae);
          if (pe)
            return L;
          const re = V();
          return ((ne == null ? void 0 : ne.options) !== re || ne.state !== ae) && (ne = { options: re, state: ae }, L = Ee({ ...re, id: g }, ae)), L;
        };
        return p.follow(Y), Y;
      },
      // The instance left the page. Stops what it started outside itself for
      // good, then runs its `onDestroy` callbacks, which settle what waits on
      // it, like a popup's pending `open()`. Adapters call it once the
      // component unmounts, and a second call does nothing.
      destroy() {
        pe || (pe = !0, mS(ee), cS(() => b.forEach((V) => V())));
      }
    };
    return OS(ee, p), nE(ee, E, a), ee;
  }, f = (d) => fS(() => c(d));
  return Object.defineProperty(f, "name", { value: s }), Object.assign(f, {
    options: a.options,
    slots: i
  });
}
var pv = /* @__PURE__ */ new WeakMap();
function N1(a) {
  let i = pv.get(a);
  if (!i) {
    const { options: s, slots: u = {} } = a;
    i = {
      options: { debug: "boolean", ...s },
      slots: Object.fromEntries(
        Object.entries(u).map(([c, f]) => [
          c,
          f.props ?? {}
        ])
      )
    }, pv.set(a, i);
  }
  return i;
}
var Hu = (a) => S1(a), aE = (a) => `${a[0].toUpperCase()}${a.slice(1)}`, lE = (a, i) => `on${aE(a)}${i}`;
function iE(a, i) {
  const { store: s, options: u } = a, c = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map();
  return a.onOptions((m, g) => {
    if (!g)
      return;
    let p;
    for (const [b, v] of c)
      b in g && (Mi(g[b], v.value) && (p = v.source), c.delete(b));
    return p;
  }), (m, g, p) => {
    var B;
    if (d.has(m) && Mi(d.get(m), g))
      return !1;
    const b = (f.get(m) ?? 0) + 1;
    f.set(m, b);
    const v = s.get()[m];
    if (Mi(v, g))
      return !1;
    const { reason: w, event: z } = p, R = Iw(
      p,
      p.source ?? i(w, z)
    );
    R.source;
    const C = u(), E = C[m] !== void 0, _ = d.has(m), M = d.get(m);
    d.set(m, g);
    try {
      Wu(R.source, () => {
        const D = lE(m, "Change"), U = C[D];
        if (typeof U == "function") {
          const J = iv && !!(z != null && z.defaultPrevented);
          U(g, R);
        }
        const te = f.get(m) !== b;
        !R.canceled && !E && !te && s.set({ [m]: g });
      });
    } finally {
      _ ? d.set(m, M) : d.delete(m);
    }
    return R.canceled ? !1 : ((B = xi.change) == null || B.call(xi, a.id, m, g, R, v), E && c.set(m, { value: g, source: R.source }), !0);
  };
}
function oE(a, i, s, u) {
  u.source ?? m1(u.reason);
}
var ph = "pointer", eh = !1, vv = !1, $r = "mouse", th = !1, rE = () => th = !1, Vu = null, sE = () => Vu = null;
function D1(a) {
  a.key !== "Enter" && a.key !== " " || (Vu = a.target, setTimeout(sE));
}
function uE(a) {
  D1(a);
  const i = a.metaKey || a.ctrlKey || a.altKey || /^(Meta|Control|Alt|Shift)$/.test(a.key);
  (a.key === "Tab" || !i) && (ph = "keyboard");
}
function bv(a) {
  if (ph = "pointer", !("pointerType" in a)) {
    th || ($r = "touch");
    return;
  }
  th = !0, setTimeout(rE);
  const i = a.pointerType;
  $r = B1(a) ? "virtual" : i === "touch" || i === "pen" ? i : "mouse";
}
function k1() {
  eh || typeof document > "u" || (eh = !0, document.addEventListener("keydown", uE, !0), document.addEventListener("keyup", D1, !0), document.addEventListener("pointerdown", bv, !0), document.addEventListener("touchstart", bv, {
    capture: !0,
    passive: !0
  }), window.addEventListener("blur", (a) => {
    a.target;
  }));
}
function cE() {
  eh || vv || (vv = !0, queueMicrotask(k1));
}
function B1(a) {
  return a.type === "pointermove" ? !1 : a.width === 0 && a.height === 0 && a.pressure === 0 ? !0 : a.pointerType === "mouse" && a.width === 1 && a.height === 1 && a.pressure === 0 && a.detail === 0;
}
function fE(a) {
  return a.detail > 0 ? $r : !!Vu && Vu.contains(a.target) ? "keyboard" : "virtual";
}
var yv = () => ph === "keyboard" ? "keyboard" : $r;
function dE(a) {
  if (k1(), !a)
    return yv();
  if (!s1(a))
    return "programmatic";
  if (a.type.startsWith("key"))
    return "keyboard";
  if (a.type.startsWith("touch"))
    return "touch";
  if (a.type === "click")
    return fE(a);
  const i = a.pointerType;
  return i === "mouse" || i === "touch" || i === "pen" ? B1(a) ? "virtual" : i : "button" in a ? $r : yv();
}
var hE = (a, i) => m1(a, i && (() => dE(i)));
function vh() {
  return cE(), hE;
}
function L1(a, i = vh()) {
  return iE(a, i);
}
function mE(a) {
  const { store: i, options: s } = a, u = vh(), c = (f, d, m) => {
    Mi(i.get()[f], d) || (i.set({ [f]: d }), oE(a, f, d, { reason: "action", source: m }));
  };
  return iS(a, () => i.get().pending), {
    internal: {
      // A press runs the action, unless the button is disabled or still pending,
      // when the press is refused: preventing the click stops a second submit
      // and a disabled link from navigating. A returned Promise makes the
      // button pending until it settles. Adapters whose framework hands the
      // handler its own event, like React, pass `action` themselves.
      press(f, d = (m) => {
        var g, p;
        return (p = (g = s()).action) == null ? void 0 : p.call(g, f, m);
      }) {
        const m = i.get();
        if ($a(m) || m.pending)
          return f == null ? void 0 : f.preventDefault();
        const g = u("action", f);
        c("error", void 0, g), lS(d, g, {
          pending: (p) => c("pending", p, g),
          done: () => {
          },
          failed: (p) => c("error", p, g)
        });
      }
    }
  };
}
var gE = mE, pE = /* @__PURE__ */ Ju({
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
  api: (a) => gE(a),
  slots: (a) => ({
    root: a({
      ...oS((i) => i.element),
      focus: "tab-stop",
      state: (i) => ({
        disabled: $a(i),
        pending: i.pending,
        error: i.error
      }),
      attrs: (i) => ({
        ...rS(i.element, {
          type: i.type,
          disabled: $a(i),
          focusable: i.focusableWhenDisabled
        }),
        // Presses do nothing while it's pending, so screen readers hear it's
        // unavailable. Not the native attribute, which would drop focus.
        ...i.pending && !$a(i) && { "aria-disabled": "true" },
        "aria-busy": i.pending ? "true" : void 0,
        "data-disabled": $a(i) ? "" : void 0,
        "data-pending": i.pending ? "" : void 0
      }),
      press: ({ api: i }, s) => i.internal.press(s),
      on: {
        keydown: (i, { el: s }) => sS(i, s),
        keyup: (i, { el: s }) => uS(i, s)
      },
      bind(i, { store: s }) {
        return s.set({ element: hh(i) }), Qw(i, s);
      }
    })
  })
}), vE = pE, bE = typeof window < "u" && typeof document < "u";
function yE(a) {
  return !!a && bE && getComputedStyle(a).direction === "rtl";
}
var xE = (a, i) => a === "horizontal" || a === "vertical" ? a : i;
function wE(a, i, s) {
  if (i === "both")
    return U1(a, s) ?? (a === "Home" ? "first" : a === "End" ? "last" : void 0);
  const u = i === "vertical" ? "ArrowDown" : s ? "ArrowLeft" : "ArrowRight", c = i === "vertical" ? "ArrowUp" : s ? "ArrowRight" : "ArrowLeft";
  if (a === u)
    return 1;
  if (a === c)
    return -1;
  if (a === "Home")
    return "first";
  if (a === "End")
    return "last";
}
function U1(a, i) {
  if (a === "ArrowDown" || a === (i ? "ArrowLeft" : "ArrowRight"))
    return 1;
  if (a === "ArrowUp" || a === (i ? "ArrowRight" : "ArrowLeft"))
    return -1;
}
function SE(a, i = null) {
  var c;
  const s = a.filter((f) => f.focusable);
  if (i !== null && s.some((f) => f.key === i))
    return i;
  const u = s.filter((f) => !f.disabled);
  return ((c = u.find((f) => f.preferred) ?? u[0] ?? s[0]) == null ? void 0 : c.key) ?? null;
}
function H1(a, i, s, u) {
  if (i === "first")
    return 0;
  if (i === "last")
    return s - 1;
  const c = a + i;
  return u ? (c % s + s) % s : Math.max(0, Math.min(s - 1, c));
}
function xv(a, i) {
  const s = [...a.parts()].filter(
    (u) => {
      var c;
      return u.slot === i && !!((c = u.el) != null && c.isConnected);
    }
  );
  return r1(s).map(({ el: u, key: c, props: f }) => ({
    el: u,
    key: c,
    props: f
  }));
}
function EE(a) {
  var s;
  const i = a;
  return !!(((s = i == null ? void 0 : i.isDefaultPrevented) == null ? void 0 : s.call(i)) ?? (i == null ? void 0 : i.defaultPrevented));
}
function j1(...a) {
  const i = {};
  for (const s of a)
    for (const u in s) {
      const c = s[u];
      if (c === void 0)
        continue;
      const f = i[u];
      f === void 0 ? i[u] = c : u === "className" && f ? i.className = `${f} ${c}` : u === "style" && f ? i.style = ME(f, c) : u === "ref" && f ? i.ref = TE(f, c) : /^on[A-Z]/.test(u) && typeof f == "function" && typeof c == "function" ? i[u] = (...d) => {
        c(...d), EE(d[0]) || f(...d);
      } : i[u] = c;
    }
  return i;
}
function ME(a, i) {
  if (typeof a != "function" && typeof i != "function")
    return { ...a, ...i };
  const s = (u, c) => typeof u == "function" ? u(c) : u;
  return (u) => ({
    ...s(a, u),
    ...s(i, u)
  });
}
var wv = /* @__PURE__ */ new WeakMap();
function kd(a, i) {
  if (typeof a == "function")
    return a(i);
  a && (a.current = i);
}
function TE(a, i) {
  if (!a || !i)
    return a ?? i;
  let s = wv.get(a);
  s || wv.set(a, s = /* @__PURE__ */ new WeakMap());
  let u = s.get(i);
  return u || (u = (c) => {
    const f = [kd(a, c), kd(i, c)];
    return () => f.forEach(
      (d, m) => typeof d == "function" ? d() : kd(m ? i : a, null)
    );
  }, s.set(i, u)), u;
}
function bh(a) {
  let i = a, s = i;
  for (; (s == null ? void 0 : s.$$typeof) === /* @__PURE__ */ Symbol.for("react.lazy"); )
    i = s._init(s._payload), s = i;
  return i;
}
function yh(a, i, s, u = {}) {
  if (typeof i.className == "function" && (i = { ...i, className: i.className(u) }), typeof i.style == "function" && (i = { ...i, style: i.style(u) }), typeof i.children == "function" && (i = { ...i, children: i.children(u) }), typeof s == "function")
    return s(i, u);
  const c = bh(s);
  return c ? ge.cloneElement(
    c,
    j1(i, c.props)
  ) : ge.createElement(a, i);
}
var q1 = (a, i = "") => Object.fromEntries(
  a.split(" ").map((s) => [s.toLowerCase(), i + s])
), G1 = {
  class: "className",
  for: "htmlFor",
  checked: "defaultChecked",
  .../* @__PURE__ */ q1(
    "tabIndex readOnly inputMode enterKeyHint autoComplete autoCapitalize autoCorrect spellCheck contentEditable maxLength minLength"
  )
}, AE = /* @__PURE__ */ new Set([
  "hidden",
  "disabled",
  "readonly",
  "required",
  "inert",
  "checked",
  "multiple"
]), Ru = /* @__PURE__ */ new Map();
function RE(a) {
  let i = Ru.get(a);
  if (i)
    return i;
  i = {};
  for (const s of a.split(";")) {
    const u = s.indexOf(":");
    if (u === -1)
      continue;
    const c = s.slice(0, u).trim();
    i[c.startsWith("--") ? c : c.replace(/-(\w)/g, (f, d) => d.toUpperCase())] = s.slice(u + 1).trim();
  }
  return Ru.size >= 500 && Ru.clear(), Ru.set(a, i), i;
}
var X1 = /* @__PURE__ */ Object.assign(
  /* @__PURE__ */ q1(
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
), Y1 = {
  by: "framework",
  attaches: /* @__PURE__ */ Object.keys(X1)
};
function CE(a) {
  const i = {};
  for (const s in a) {
    const u = a[s];
    u !== void 0 && (i[G1[s] ?? s] = AE.has(s) ? !0 : s === "style" ? RE(u) : u);
  }
  return i;
}
function ns(a, i) {
  const s = `ui-sdk-${ge.useId()}`, u = (R = {}) => dS(
    () => a({
      ...i,
      ...R,
      controller: void 0,
      id: s
    })
  ), [c, f] = ge.useState(() => u());
  ge.useLayoutEffect(() => Qd(c), [c]);
  const d = { ...i, id: s }, m = _E(i), g = c.get(), p = xh(m, () => c.preview(d)), b = p && {
    options: d,
    outers: m,
    base: g,
    state: p,
    handed: !1,
    pending: /* @__PURE__ */ new Set()
  };
  ge.useLayoutEffect(() => {
    zE(c, d, b, m);
  });
  const v = ge.useRef({ mounted: 0, destroyed: !1 });
  ge.useEffect(() => {
    const R = v.current;
    return R.mounted++, Vr.delete(c), Fo == null || Fo.unregister(R), R.destroyed && (R.destroyed = !1, f(u(BE(a, c, i)))), () => {
      R.mounted--, queueMicrotask(() => {
        if (R.mounted || R.destroyed)
          return;
        mh(c);
        const C = () => {
          R.destroyed = !0, c.destroy();
        };
        Sh.has(c) ? Eh(c) ? kE(c, C) : C() : Fo == null || Fo.register(R, c, R);
      });
    };
  }, [c]), ge.useEffect(() => SS());
  const w = ge.useMemo(() => ({
    primitive: a,
    instance: c,
    get state() {
      return wh(this);
    },
    // Read when used, since reading it wakes an asleep instance.
    get api() {
      return c.api;
    }
  }), [c]);
  if (!b)
    return w;
  const z = NE(w, {});
  return Ir.set(z, b), z;
}
var Ir = /* @__PURE__ */ new WeakMap(), Jo;
function zE(a, i, s, u) {
  s && (s.handed = !0);
  const c = Jo;
  Jo = s;
  try {
    xh(u, () => a.setOptions(i));
  } finally {
    Jo = c;
  }
}
var OE = /* @__PURE__ */ new WeakMap();
function _E(a) {
  let i;
  for (const s in a) {
    const u = OE.get(a[s]);
    u && (i ?? (i = [])).push(u);
  }
  return i;
}
function xh(a, i) {
  if (!a)
    return i();
  let s = i;
  for (const u of a) {
    const c = s;
    s = () => Pr(u, c);
  }
  return s();
}
function NE(a, i) {
  const s = Object.defineProperties({}, {
    ...Object.getOwnPropertyDescriptors(a),
    ...Object.getOwnPropertyDescriptors(i),
    state: { get: () => wh(s), enumerable: !0 }
  }), u = Ir.get(a);
  return u && Ir.set(s, u), s;
}
function DE(a, i, s, u = {}) {
  const c = a.instance.part(i, s);
  return Pr(
    a,
    (f) => F1(c, c.props, u, f)
  );
}
function wh(a) {
  const { instance: i } = a, s = i.get(), u = Ir.get(a);
  return !u || u.handed ? s : (u.base !== s && (u.base = s, u.state = xh(
    u.outers,
    () => i.preview(u.options)
  )), u.state ?? s);
}
function Pr(a, i, s) {
  const u = wh(a);
  return u === a.instance.get() && !s ? i(u) : a.instance.view(u, () => i(u), s);
}
var Sh = /* @__PURE__ */ new WeakMap(), Eh = (a) => {
  var i;
  return !!((i = Sh.get(a)) != null && i.isConnected);
}, Fo = typeof FinalizationRegistry > "u" ? void 0 : new FinalizationRegistry(
  (a) => a.destroy()
), Vr = /* @__PURE__ */ new Map(), Bd;
function kE(a, i) {
  Vr.set(a, i), Bd ?? (Bd = setInterval(() => {
    for (const [s, u] of Vr)
      Eh(s) || (Vr.delete(s), u());
    Vr.size || (clearInterval(Bd), Bd = void 0);
  }, 1e3));
}
function BE(a, i, s) {
  const u = N1(a).options, c = i.get(), f = {};
  for (const d in c) {
    const m = `default${d[0].toUpperCase()}${d.slice(1)}`;
    m in u && s[d] === void 0 && (f[m] = c[d]);
  }
  return f;
}
var Sv = /* @__PURE__ */ new WeakMap();
function LE(a) {
  let i = Sv.get(a);
  if (i)
    return i;
  const s = z1(a, Y1);
  let u = !1;
  return i = (c) => {
    if (u = !c, c)
      return s(c);
    queueMicrotask(() => {
      u && s(null);
    });
  }, Sv.set(a, i), i;
}
function F1(a, i, s, u) {
  PS(a, s.id);
  const c = {};
  for (const [d, m] of Object.entries(R1(a))) {
    const g = X1[d];
    g && (c[g] = (p) => {
      m(p.nativeEvent), p.nativeEvent.defaultPrevented && !p.isDefaultPrevented() && p.preventDefault();
    });
  }
  const f = HS(
    $d(a, i, u),
    (d) => s[G1[d] ?? d] != null
  );
  return j1(c, s, CE(f), {
    id: s.id,
    ref: LE(a)
  });
}
function UE(a, i, s = []) {
  const u = Object.keys(a);
  return u.length === Object.keys(i).length && u.every((c) => a[c] === i[c] || s.includes(c));
}
var Ld = /* @__PURE__ */ new WeakMap();
function HE(a, i) {
  for (const s in { ...a, ...i })
    if (!(typeof a[s] == "function" && typeof i[s] == "function") && !Mi(a[s], i[s]))
      return !0;
  return !1;
}
function jE(a, i, s, u) {
  const { instance: c } = a, [, f] = ge.useReducer((z) => z + 1, 0), d = c.part(i, s, !0), m = Pr(
    a,
    (z) => ({
      handle: a,
      around: u,
      props: s,
      snapshot: hv(d, s, z),
      // The keys this render read, filled in as it reads them.
      read: /* @__PURE__ */ new Set(),
      attrs: $d(d, s, z),
      present: Id(d, s, z),
      version: Hu(c)
    }),
    u
  ), g = new Proxy(m.snapshot, {
    get(z, R) {
      return typeof R == "string" && m.read.add(R), z[R];
    }
  }), p = ge.useRef(m), b = Ir.get(a);
  b && !b.handed && b.pending.add(p);
  const v = ge.useCallback(
    (z, R = !1) => {
      const C = p.current;
      Pr(
        C.handle,
        (_) => {
          if (C.read.size) {
            const B = hv(
              d,
              C.props,
              _
            );
            for (const D of C.read)
              if (!CS(B[D], C.snapshot[D]))
                return C.snapshot = B, !0;
          }
          const M = Id(d, C.props, _);
          return M !== C.present ? !0 : Hu(c) === C.version && !R ? !1 : (C.version = Hu(c), M && !UE(
            $d(d, C.props, _),
            C.attrs,
            z ? void 0 : qS(d)
          ));
        },
        C.around
      ) && f();
    },
    [c, d]
  );
  ge.useLayoutEffect(() => {
    var R;
    const z = d.props !== s && HE(d.props, s);
    FS(d, s), b == null || b.pending.delete(p), d.el && !Eh(c) && Sh.set(c, d.el), p.current = m, v(!0), z && ((R = Ld.get(c)) == null || R.forEach((C) => C()));
  });
  const w = GS(d, s);
  return ge.useLayoutEffect(() => {
    const z = () => v(!0, !0);
    let R = Ld.get(c);
    R || Ld.set(c, R = /* @__PURE__ */ new Set()), R.add(z);
    const C = YS(
      d,
      () => {
        Jo != null && Jo.pending.has(p) || v(!1);
      },
      p.current.props
    );
    return () => {
      R.delete(z), C();
    };
  }, [d, w, v]), g;
}
var Ud = (a) => typeof a == "object" ? a.kind : a, Ev = (a, i) => {
  if (typeof a != "object")
    return;
  const [s, u = i] = a.from.split(".");
  return { slot: s, prop: u };
}, Cu = (a) => a.replace(/(^|-)(\w)/g, (i, s, u) => u.toUpperCase());
function Hd(a, i) {
  const s = {}, u = {};
  for (const c in a)
    (c in i ? s : u)[c] = a[c];
  return [s, u];
}
var Mv = /* @__PURE__ */ new WeakMap();
function Mh(a) {
  let i = Mv.get(a);
  return i || Mv.set(
    a,
    i = {
      context: ge.createContext(null),
      provides: /* @__PURE__ */ new Set(),
      keyed: /* @__PURE__ */ new Set()
    }
  ), i;
}
function qE({
  handle: a,
  children: i
}) {
  const { context: s } = Mh(a.primitive), u = ge.useMemo(() => ({ handle: a, around: {} }), [a]);
  return /* @__PURE__ */ le.jsx(s.Provider, { value: u, children: i });
}
function Ti(a, i, s, u = {}, c = "div") {
  const f = typeof a == "function" ? a : a.primitive, { context: d, provides: m, keyed: g } = Mh(f), p = ge.useContext(d), b = typeof a == "function" ? p == null ? void 0 : p.handle : a;
  if (!b)
    throw new Error(
      `The ${f.name} ${i} part must be used inside its root.`
    );
  const { render: v, ...w } = u, z = ge.useMemo(
    () => ({ handle: b, around: {} }),
    [b]
  ), R = (p == null ? void 0 : p.handle) === b ? p : z, C = g.has(i) ? { ...s, value: s.id } : s, E = m.has(i) ? {
    handle: b,
    around: { ...R.around, [i]: C },
    shown: { ...R.shown, [i]: s }
  } : R, _ = jE(
    b,
    i,
    s,
    E.shown
  ), M = b.instance.part(i, s, !0);
  ge.useLayoutEffect(() => () => z1(M, Y1)(null), [M]);
  const B = Pr(
    b,
    (U) => {
      if (!Id(M, s, U))
        return;
      const te = bh(v), J = ge.isValidElement(te) ? te.props.id : void 0, G = J === void 0 ? w : { ...w, id: J };
      return F1(M, s, G, U);
    },
    E.shown
  ), D = B ? yh(c, B, v, _) : null;
  return E === p ? D : /* @__PURE__ */ le.jsx(d.Provider, { value: E, children: D });
}
function V1(a, i) {
  const s = N1(a), { context: u, provides: c, keyed: f } = Mh(a);
  for (const [p, b] of Object.entries(s.slots))
    for (const v in b) {
      const w = Ev(b[v], v);
      w && c.add(w.slot), Ud(b[v]) === "key" && f.add(p);
    }
  const d = Cu(a.name ?? ""), m = {};
  function g(p) {
    const [b, v] = Hd(p, s.options), w = ns(
      a,
      b
    );
    return i.root ? Ti(
      w,
      "root",
      ...Hd(v, s.slots.root ?? {}),
      i.root
    ) : /* @__PURE__ */ le.jsx(qE, { handle: w, children: p.children });
  }
  g.displayName = d, m.Root = g;
  for (const [p, b] of Object.entries(i)) {
    if (p === "root")
      continue;
    const v = s.slots[p] ?? {}, w = Object.keys(v).filter((C) => Ud(v[C]) === "id"), z = Object.keys(v).find((C) => Ud(v[C]) === "key"), R = (C) => {
      var B;
      const [E, _] = Hd(C, v);
      C.id !== void 0 && (_.id = C.id);
      for (const D of w) {
        const U = ge.useId();
        E[D] ?? (E[D] = U);
      }
      const M = ge.useContext(u);
      z && (E.id ?? (E.id = (B = M == null ? void 0 : M.handle.api) == null ? void 0 : B.internal.keyOf(E[z])));
      for (const D in v) {
        const U = v[D], te = Ev(U, D);
        if (!te || E[D] !== void 0)
          continue;
        const J = M == null ? void 0 : M.around[te.slot];
        if (!J && U.required)
          throw new Error(
            `<${R.displayName}> must be used inside <${d}${Cu(te.slot)}>.`
          );
        E[D] = J == null ? void 0 : J[te.prop];
      }
      return Ti(
        a,
        p,
        E,
        _,
        b
      );
    };
    R.displayName = d + Cu(p), m[Cu(p)] = R;
  }
  return m;
}
function GE({
  disabled: a,
  focusableWhenDisabled: i,
  type: s,
  pendingAnnouncement: u,
  debug: c,
  onClick: f,
  render: d,
  ...m
}) {
  const g = ns(vE, {
    disabled: a,
    focusableWhenDisabled: i,
    type: s,
    pendingAnnouncement: u,
    debug: c
  }), p = (b) => {
    g.api.internal.press(
      b.nativeEvent,
      (v) => f == null ? void 0 : f(b, v)
    ), b.nativeEvent.defaultPrevented && !b.isDefaultPrevented() && b.preventDefault();
  };
  return Ti(
    g,
    "root",
    {},
    {
      ...m,
      render: (b, v) => yh("button", { ...b, onClick: p }, d, v)
    },
    "button"
  );
}
const XE = {
  sm: "h-8 gap-1.5 px-4 text-[13px] [&_svg]:size-3.5",
  md: "h-10 gap-2 px-5 text-sm [&_svg]:size-4",
  lg: "h-12 gap-2 px-6 text-[15px] [&_svg]:size-[18px]",
  xl: "h-16 gap-2.5 px-8 text-lg [&_svg]:size-5"
}, YE = {
  // Text follows the glass's own tone once it draws, so it reads on any backdrop.
  clear: "border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900",
  tinted: ""
};
function $u({
  children: a,
  material: i = "clear",
  size: s = "md",
  icon: u,
  iconPosition: c = "end",
  tint: f,
  pull: d = !0,
  asChild: m = !1,
  tempo: g,
  className: p = "",
  type: b = "button",
  ...v
}) {
  const w = m ? `${ge.Children.only(a).props.className ?? ""} ${p}` : p, R = `inline-flex shrink-0 cursor-pointer items-center justify-center ${/(^|\s)!?rounded-/.test(w) ? "" : "rounded-full"} font-semibold whitespace-nowrap select-none outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:opacity-40 [&_svg]:shrink-0 ${XE[s]} ${YE[i]}`, C = (E) => /* @__PURE__ */ le.jsxs(le.Fragment, { children: [
    /* @__PURE__ */ le.jsx(rh, { material: i, tint: f, pull: d }),
    u && c === "start" && /* @__PURE__ */ le.jsx(ku, { children: u }),
    /* @__PURE__ */ le.jsx(ku, { children: E }),
    u && c === "end" && /* @__PURE__ */ le.jsx(ku, { children: u })
  ] });
  if (m) {
    const E = ge.Children.only(a);
    return ge.cloneElement(
      E,
      { ...v, "data-glass-host": "", "data-glass-tempo": g, className: `${R} ${E.props.className ?? ""} ${p}` },
      C(E.props.children)
    );
  }
  return /* @__PURE__ */ le.jsx(GE, { "data-glass-host": "", "data-glass-tempo": g, type: b, className: `${R} ${p}`, ...v, children: C(a) });
}
var Q1 = ge.createContext(null), FE = () => () => {
}, VE = () => 0;
function QE(a) {
  return Z1(ge.useContext(Q1));
}
function Z1(a, i) {
  const s = a ? () => Hu(a.instance) : VE;
  return ge.useSyncExternalStore(
    a ? a.instance.subscribe : FE,
    s,
    s
  ), a ? {
    name: a.name,
    disabled: a.disabled,
    // Merges the field's attributes for its control into the control's props,
    // keeping the control's own description ahead of the field's. The field
    // decides the id.
    props: (u) => {
      const c = u["aria-labelledby"], f = DE(
        a,
        "control",
        { id: u.id, describedBy: u["aria-describedby"] },
        {
          ...u,
          id: void 0,
          "aria-labelledby": jS(c) ? void 0 : c
        }
      );
      return {
        ...f,
        "aria-labelledby": f["aria-labelledby"] ?? c,
        "data-slot": u["data-slot"]
      };
    }
  } : null;
}
function ZE(a, i) {
  const s = bh(i), u = ge.isValidElement(s) ? s.props["aria-describedby"] : void 0;
  if (u === void 0 || !ge.isValidElement(s))
    return [a, s];
  const c = ge.cloneElement(s, {
    "aria-describedby": void 0
  });
  return [{ ...a, "aria-describedby": u }, c];
}
function Th(a, i, s, u) {
  return !a && !u ? s : (c, f) => {
    const [d, m] = a ? ZE(c, s) : [c, s];
    return ge.createElement(
      ge.Fragment,
      null,
      yh(i, a ? a.props(d) : d, m, f),
      u
    );
  };
}
var nh = /* @__PURE__ */ new WeakMap(), KE = (a) => {
  const i = a.value ?? a.defaultValue ?? "";
  return { value: i, filled: i !== "" };
}, WE = (a) => a.value === void 0 ? {} : { value: a.value, filled: a.value !== "" };
function JE({
  store: a,
  options: i,
  element: s
}, u, c) {
  const f = () => s(c), d = () => i().value !== void 0;
  let m = !1;
  const g = (w) => a.set({ value: w, filled: w !== "" });
  function p(w, z, R) {
    if (!u("value", w, { reason: z, event: R }))
      return !1;
    d() || g(w);
    const C = f();
    return !C || C.value === w || (m = !0, Yd(C, w, { asUser: !0 }), m = !1), !0;
  }
  function b(w, z) {
    var M;
    if (m)
      return;
    const R = a.get().value, C = w.value;
    if (C === R)
      return;
    if (u("value", C, { reason: "input-change", event: z })) {
      d() || g(C);
      return;
    }
    if (z.isComposing)
      return;
    const E = C.length - R.length, _ = Math.max(0, (w.selectionStart ?? C.length) - E);
    w.value = R, (M = w.setSelectionRange) == null || M.call(w, _, _);
  }
  const v = {
    getValue: () => a.get().value,
    setValue: (w, {
      reason: z = "imperative",
      event: R
    } = {}) => p(w, z, R),
    clear: ({
      reason: w = "imperative",
      event: z
    } = {}) => p("", w, z),
    focus: () => {
      var w;
      return (w = f()) == null ? void 0 : w.focus();
    },
    internal: {
      clearPress: (w) => p("", "clear-press", w),
      bind(w) {
        nh.set(w, v), d() || (w.value === "" && w.defaultValue === "" && Yd(w, a.get().value), g(w.value));
        const z = [
          // Typing goes through `change` below, and resets through the reset listener.
          f1(w, (R) => {
            R === "write" && !d() && g(w.value);
          }),
          // Bound on the element, so it runs before frameworks hear the event at their root.
          Uu(w, "input", (R) => b(w, R)),
          // Browsers differ on whether an `input` follows the end of a composition.
          Uu(w, "compositionend", (R) => b(w, R)),
          // A reset puts the default back, unless the change is canceled. The
          // browser restores the element's own default, which React moves with
          // a controlled input's value, so `defaultValue` wins when it's set.
          Uu(
            w.ownerDocument,
            "reset",
            (R) => {
              R.target === w.form && ch(R, () => {
                const C = i().defaultValue ?? w.value, E = (_) => {
                  w.value !== _ && (w.value = _);
                };
                if (C === a.get().value) {
                  E(C);
                  return;
                }
                u("value", C, { reason: "reset" }) ? d() || (E(C), g(C)) : E(a.get().value);
              });
            },
            { capture: !0 }
          )
        ];
        return () => {
          nh.delete(w), z.forEach((R) => R());
        };
      }
    }
  };
  return v;
}
function $E(a, i, s) {
  const u = a == null ? void 0 : a.target;
  if (!(u instanceof Element) || !i || !s)
    return;
  const c = u.closest(
    "button, a[href], input, textarea, select, label, [tabindex]"
  );
  c && i.contains(c) || s.focus();
}
function IE() {
  return vS();
}
function PE(a, i) {
  return {
    filled: a.filled,
    disabled: !!i.disabled,
    readOnly: !!i.readOnly,
    required: !!i.required
  };
}
function eM(a, i) {
  return {
    "data-filled": a.filled ? "" : void 0,
    "data-disabled": i.disabled ? "" : void 0,
    "data-readonly": i.readOnly ? "" : void 0,
    "data-required": i.required ? "" : void 0
  };
}
var tM = /* @__PURE__ */ Ju({
  name: "input",
  options: {
    value: "string",
    defaultValue: "string",
    onValueChange: "callback",
    controller: "value"
  },
  state: (a) => KE(a),
  live: ["value"],
  sync: WE,
  api: (a) => JE(a, L1(a), "root"),
  slots: (a) => ({
    root: a({
      props: { disabled: "boolean", readOnly: "boolean", required: "boolean" },
      state: (i, { props: s }) => PE(i, s),
      attrs: (i, { props: s }) => eM(i, s),
      bind: (i, { api: s }) => s.internal.bind(i)
    })
  }),
  agent: { actions: ["setValue", "clear"] }
}), nM = tM, aM = 'input:not([type="hidden"]), textarea';
function Tv(a) {
  return {
    "data-filled": a.filled ? "" : void 0,
    "data-disabled": a.disabled ? "" : void 0,
    "data-readonly": a.readOnly ? "" : void 0
  };
}
var lM = /* @__PURE__ */ Ju({
  // Its parts are `input-group` and `input-clear`.
  name: "input",
  state: (a) => ({
    filled: !1,
    disabled: !1,
    readOnly: !1
  }),
  api: ({ store: a, element: i }) => {
    vh();
    const s = () => {
      var u;
      return ((u = i("group")) == null ? void 0 : u.querySelector(aM)) ?? void 0;
    };
    return {
      control: s,
      // Empties the field the way typing would, then returns focus to it.
      clear(u) {
        const c = s();
        if (!c || a.get().disabled || a.get().readOnly)
          return;
        const f = nh.get(c);
        f ? f.internal.clearPress(u) : Yd(c, "", { asUser: !0 }), c.focus();
      },
      internal: {
        // Sets the state the group shows, like the docs' attribute tables do without a field.
        update: (u) => a.set(u)
      }
    };
  },
  slots: (a) => ({
    group: a({
      state: (i) => i,
      attrs: (i) => Tv(i),
      // Presses on the group's own text and icons focus the field, like a label would.
      press: ({ api: i, el: s }, u) => $E(u, s, i.control()),
      bind: (i, { store: s, api: u }) => {
        let c, f = !1, d = [], m = !0;
        const g = () => {
          c && s.set({
            filled: c.value !== "",
            disabled: c.disabled || f,
            readOnly: c.readOnly
          });
        }, p = () => {
          if (!m)
            return;
          const v = u.control();
          if (v === c || (d.forEach((z) => z()), d = [], c = v, !c))
            return;
          const w = new MutationObserver(g);
          w.observe(c, { attributeFilter: ["disabled", "readonly"] }), d = [
            f1(c, g),
            dh(c, (z) => {
              f = z, g();
            }),
            () => w.disconnect()
          ], g();
        };
        queueMicrotask(p);
        const b = new MutationObserver(p);
        return b.observe(i, { childList: !0, subtree: !0 }), () => {
          m = !1, b.disconnect(), d.forEach((v) => v());
        };
      }
    }),
    // Shown while the field has text it can clear.
    clear: a({
      present: (i) => i.filled && !i.disabled && !i.readOnly,
      state: (i) => i,
      attrs: (i) => ({ type: "button", ...Tv(i) }),
      press: ({ api: i }, s) => i.clear(s)
    })
  }),
  // The Input inside is the component an agent reads and clears.
  agent: { shown: () => !1 }
}), K1 = lM, iM = () => {
};
function oM(a, i) {
  return {
    disabled: a.disabled || (i == null ? void 0 : i.disabled),
    readOnly: a.readOnly,
    required: a.required
  };
}
function rM(a, i, s, u) {
  return {
    name: i == null ? void 0 : i.name,
    ...a,
    value: s,
    defaultValue: u,
    onChange: a.onChange ?? (s === void 0 ? void 0 : iM)
  };
}
function sM({
  value: a,
  defaultValue: i,
  onValueChange: s,
  controller: u,
  debug: c,
  render: f,
  ...d
}) {
  const m = QE(), g = ns(nM, {
    value: a,
    defaultValue: i,
    onValueChange: s,
    controller: u,
    debug: c
  }), p = {
    ...rM(d, m, a, i),
    render: Th(m, "input", f)
  };
  return Ti(g, "root", oM(d, m), p, "input");
}
var uM = V1(K1, { clear: "button" });
function cM({
  debug: a,
  ...i
}) {
  return Ti(ns(K1, { debug: a }), "group", {}, i, "div");
}
uM.Clear;
const fM = {
  sm: { h: 32, pad: 12, text: "text-[16px] sm:text-[13px]", icon: "[&_svg]:size-3.5" },
  md: { h: 40, pad: 16, text: "text-[16px] sm:text-sm", icon: "[&_svg]:size-4" },
  lg: { h: 48, pad: 18, text: "text-[16px]", icon: "[&_svg]:size-[18px]" }
}, dM = 1.25, Av = {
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
}, hM = {
  // Text follows the glass's own tone once it draws, so it reads on any backdrop.
  clear: "border border-black/10 bg-white/70 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-neutral-900/70 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900",
  tinted: ""
}, Rv = "ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none", jd = { x: [0, -2, 2, -2, 2, 0], ms: 200, ease: "cubic-bezier(.42,0,1,1)" }, mM = () => typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
function gM(a) {
  const i = document.timeline.currentTime;
  return i !== null && (a.startTime = i), a;
}
const pM = () => /* @__PURE__ */ le.jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.25, strokeLinecap: "round", "aria-hidden": !0, children: /* @__PURE__ */ le.jsx("path", { d: "M7 7l10 10M17 7 7 17" }) });
function vM({
  size: a = "md",
  start: i,
  end: s,
  clearable: u = !0,
  clearLabel: c = "Clear",
  shake: f = !0,
  material: d = "clear",
  tint: m = 0.74,
  blur: g = 3.5,
  optics: p,
  className: b = "",
  inputClassName: v = "",
  controller: w,
  value: z,
  defaultValue: R,
  onValueChange: C,
  disabled: E,
  readOnly: _,
  ...M
}) {
  const B = fM[a], D = ge.useMemo(() => ({ ...Av, ...p, dark: { ...Av.dark, ...p == null ? void 0 : p.dark } }), [p]), [U] = ge.useState(IE), te = w ?? U, [J, G] = ge.useState(() => (R ?? "") !== ""), Ee = u && (z !== void 0 ? z !== "" : J) && !E && !_, ee = (V) => {
    te.clear({ reason: "clear-press", event: V.nativeEvent }), te.focus();
  }, F = ge.useRef(null);
  ge.useEffect(() => {
    const V = F.current, ne = V == null ? void 0 : V.querySelector("input"), L = (V == null ? void 0 : V.closest('[data-slot="field"]')) ?? V;
    if (!L || !ne || !f) return;
    let Y;
    const ae = () => {
      mM() || (Y == null ? void 0 : Y.playState) === "running" && Number(Y.currentTime ?? 0) < 60 || (Y == null || Y.cancel(), Y = gM(
        L.animate(
          jd.x.map((Qe) => ({ transform: `translateX(${Qe}px)`, easing: jd.ease })),
          { duration: jd.ms }
        )
      ));
    };
    let oe = ne.getAttribute("aria-invalid") === "true";
    const re = new MutationObserver(() => {
      const Qe = ne.getAttribute("aria-invalid") === "true";
      Qe && !oe && ae(), oe = Qe;
    });
    return re.observe(ne, { attributes: !0, attributeFilter: ["aria-invalid"] }), ne.addEventListener("invalid", ae), () => {
      re.disconnect(), ne.removeEventListener("invalid", ae), Y == null || Y.cancel();
    };
  }, [f]);
  const P = /(^|\s)!?(w-|max-w-full)/.test(b) ? "" : "w-72 max-w-full";
  return /* @__PURE__ */ le.jsxs(
    cM,
    {
      ref: F,
      "data-glass-host": "",
      style: { height: B.h, paddingLeft: B.pad, paddingRight: B.pad },
      className: `group/glass relative inline-flex shrink-0 cursor-text items-center gap-2 rounded-full has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-40 ${B.text} ${B.icon} ${P} ${hM[d]} ${b}`,
      children: [
        /* @__PURE__ */ le.jsx(rh, { material: d, tint: m, blur: g, swell: !1, droplet: u ? Ee ? "apart" : "merged" : "none", optics: D }),
        i && /* @__PURE__ */ le.jsx("span", { className: "flex shrink-0 items-center whitespace-nowrap opacity-60 select-none", children: i }),
        /* @__PURE__ */ le.jsx(
          sM,
          {
            controller: te,
            value: z,
            defaultValue: R,
            disabled: E,
            readOnly: _,
            onValueChange: (V, ne) => {
              C == null || C(V, ne), queueMicrotask(() => G(te.getValue() !== ""));
            },
            className: `h-full min-w-0 flex-1 bg-transparent font-medium outline-none placeholder:font-normal placeholder:text-current/50 disabled:cursor-not-allowed ${v}`,
            ...M
          }
        ),
        s && /* @__PURE__ */ le.jsx("span", { className: "flex shrink-0 items-center whitespace-nowrap opacity-60 select-none", children: s }),
        u && /* @__PURE__ */ le.jsxs(le.Fragment, { children: [
          /* @__PURE__ */ le.jsx("span", { "aria-hidden": !0, className: `-ml-2 shrink-0 transition-[width] duration-300 ${Rv}`, style: { width: Ee ? B.h * dM - B.pad / 2 : 0 } }),
          /* @__PURE__ */ le.jsx(
            "button",
            {
              type: "button",
              "data-glass-drop": "",
              "aria-label": c,
              "aria-hidden": !Ee || void 0,
              tabIndex: Ee ? 0 : -1,
              onClick: ee,
              style: { width: B.h, height: B.h },
              className: `absolute top-1/2 -translate-y-1/2 ${d === "clear" ? "-right-px" : "right-0"} grid cursor-pointer place-items-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] ${Ee ? "" : "pointer-events-none"}`,
              children: /* @__PURE__ */ le.jsx(
                "span",
                {
                  "aria-hidden": !0,
                  className: `grid place-items-center transition-[opacity,scale,filter] ${Rv} ${Ee ? "scale-100 opacity-70 blur-none delay-150 duration-300" : "scale-[.4] opacity-0 blur-[6px] duration-150 motion-reduce:scale-100 motion-reduce:blur-none"}`,
                  children: /* @__PURE__ */ le.jsx(pM, {})
                }
              )
            }
          )
        ] })
      ]
    }
  );
}
var bM = (a) => a.transform !== "none" || a.translate !== "none" || a.scale !== "none" || a.rotate !== "none";
function yM(a, i) {
  for (let s = a; s && s !== i; ) {
    if (s !== a && (s.scrollLeft || s.scrollTop) || bM(getComputedStyle(s)))
      return !0;
    s = s.parentElement;
  }
  return !1;
}
function xM(a, i) {
  const s = {
    x: a.offsetLeft + i.clientLeft,
    y: a.offsetTop + i.clientTop
  };
  if (i === a.ownerDocument.body || yM(a, i))
    return s;
  const u = a.getBoundingClientRect(), c = i.getBoundingClientRect(), f = W1(i), d = (u.left - c.left) * f.width / c.width + i.scrollLeft, m = (u.top - c.top) * f.height / c.height + i.scrollTop;
  return {
    x: Math.abs(d - s.x) < 1 ? d : s.x,
    y: Math.abs(m - s.y) < 1 ? m : s.y
  };
}
function Cv(a) {
  let i = 0, s = 0;
  for (let u = a; u; u = u.offsetParent) {
    const c = u.offsetParent;
    if (!c) {
      i += u.offsetLeft, s += u.offsetTop;
      continue;
    }
    const f = xM(u, c);
    i += f.x, s += f.y;
  }
  return { x: i, y: s };
}
function W1(a) {
  const i = getComputedStyle(a), s = (...d) => d.reduce(
    (m, g) => m + (parseFloat(i.getPropertyValue(g)) || 0),
    0
  ), u = i.boxSizing !== "border-box", c = parseFloat(i.width) + (u ? s(
    "padding-left",
    "padding-right",
    "border-left-width",
    "border-right-width"
  ) : 0), f = parseFloat(i.height) + (u ? s(
    "padding-top",
    "padding-bottom",
    "border-top-width",
    "border-bottom-width"
  ) : 0);
  return {
    width: Number.isFinite(c) ? c : a.offsetWidth,
    height: Number.isFinite(f) ? f : a.offsetHeight
  };
}
function wM(a, i) {
  const s = Cv(a), u = Cv(i), c = s.x - u.x - i.clientLeft, f = s.y - u.y - i.clientTop, { width: d, height: m } = W1(a), g = { width: i.scrollWidth, height: i.scrollHeight };
  return {
    left: c,
    top: f,
    width: d,
    height: m,
    right: g.width - (c + d),
    bottom: g.height - (f + m)
  };
}
function SM(a) {
  const i = () => {
    const d = a.list(), m = a.active();
    a.write(m && d ? wM(m, d) : void 0);
  }, s = typeof ResizeObserver > "u" ? void 0 : new ResizeObserver(i), u = /* @__PURE__ */ new Set(), c = () => {
    const d = a.list(), m = new Set(
      d ? [d, ...d.querySelectorAll(a.itemSelector)] : []
    );
    for (const g of u)
      m.has(g) || (u.delete(g), s == null || s.unobserve(g));
    for (const g of m)
      u.has(g) || (u.add(g), s == null || s.observe(g));
    i();
  }, f = a.subscribe(c);
  return queueMicrotask(c), () => {
    f(), s == null || s.disconnect();
  };
}
function EM(a, i, s) {
  if (!a || !i)
    return "none";
  const [u, c] = s === "vertical" ? [a.top, i.top] : [a.left, i.left];
  return c === u ? "none" : s === "vertical" ? c > u ? "down" : "up" : c > u ? "right" : "left";
}
function MM() {
  let a;
  return (i, s) => (a === void 0 && s && (a = i), a === i);
}
function TM(a, i) {
  const { store: s } = a, u = i.key, c = i.remember ?? !0, f = _w(), d = MM();
  let m = null, g = !1;
  const p = (ee) => {
    g = !0, s.set({ [u]: ee }), g = !1;
  };
  let b = null, v = null;
  const w = () => {
    var ee;
    return ((ee = i.orientation) == null ? void 0 : ee.call(i)) ?? "vertical";
  }, z = (ee) => {
    var F;
    return ((F = i.disabled) == null ? void 0 : F.call(i, ee)) ?? !1;
  }, R = (ee) => {
    var F;
    return ((F = i.focusable) == null ? void 0 : F.call(i, ee)) ?? !0;
  }, C = (ee) => {
    var F;
    return ((F = i.preferred) == null ? void 0 : F.call(i, ee)) ?? !1;
  };
  function E(ee = C) {
    const F = f.list();
    if (!F.length || b && !F.some(({ part: V }) => V.key === b.key && R(V)))
      return;
    const P = F.map(({ part: V }) => ({
      key: V.key,
      disabled: z(V),
      focusable: R(V),
      preferred: ee(V)
    }));
    return SE(P, m);
  }
  function _() {
    const ee = E();
    ee !== void 0 && p(ee);
  }
  let M = !1, B = !1;
  function D(ee) {
    B || (B = ee), !M && (M = !0, y1(() => {
      var F;
      M = !1, _(), J(), B && ((F = i.onItemsChange) == null || F.call(i)), B = !1;
    }));
  }
  function U(ee, F) {
    const P = b = { key: ee, from: F }, V = m;
    c && (m = ee), p(ee), setTimeout(() => {
      J(), b === P && (b = null, m === ee && (m = V), D(!1));
    });
  }
  const te = (ee) => (ee.focus(), ee.ownerDocument.activeElement === ee);
  function J() {
    if (!b)
      return;
    const ee = f.list().find(({ part: V }) => V.key === b.key);
    if (!ee || !R(ee.part))
      return;
    const F = ee.el.ownerDocument.activeElement;
    (!(F === b.from || F === null || F === ee.el.ownerDocument.body) || te(ee.el)) && (b = null);
  }
  let G = s.get()[u];
  a.onDestroy(
    s.subscribe(() => {
      const ee = G;
      G = s.get()[u], G === null && ee !== null && !g && (m = null), G === ee && f.size() && D(!1);
    })
  );
  function pe() {
    return f.list().filter(({ part: ee }) => R(ee)).map(({ part: ee, el: F }) => ({ key: ee.key, props: ee.props, el: F }));
  }
  const Ee = {
    /** Joins a bound part to the group. Call it from the item slot's `bind` and return its cleanup. */
    bind(ee, F) {
      const P = f.add({ key: F.key, el: ee, part: F });
      if (b != null && b.left && b.from === ee) {
        const oe = b.key;
        b.key = F.key, m === oe && (m = F.key), s.get()[u] === oe && p(F.key), ee.ownerDocument.activeElement === ee && (v = ee);
      }
      const V = () => {
        v = ee, c && Ee.remember(F.key);
      }, ne = () => {
        v === ee && (v = null);
      };
      ee.addEventListener("focus", V), ee.addEventListener("blur", ne);
      let L = z(F), Y = C(F);
      const ae = VS(F, () => {
        z(F) === L && C(F) === Y || (L = z(F), Y = C(F), D(!1));
      });
      return D(!0), () => {
        ae(), ee.removeEventListener("focus", V), ee.removeEventListener("blur", ne);
        const oe = ee.ownerDocument, re = !!oe && (oe.activeElement === ee || v === ee && oe.activeElement === oe.body);
        if (v === ee && (v = null), P(), re && !b && s.get()[u] === F.key) {
          const Qe = b = { key: F.key, from: ee, left: !0 };
          setTimeout(() => {
            b === Qe && (b = null, D(!1));
          });
        }
        D(!0);
      };
    },
    /** The item's `tabindex`: `"0"` for the item with the stop, `"-1"` for the rest. Pure, so `attrs` can call it. */
    tabIndex(ee, F) {
      const P = ee[u] ?? null;
      if (P !== null)
        return P === F.key ? "0" : "-1";
      const V = i.claims ? i.claims(ee, F) : !z(F) && R(F);
      return d(F.key, V) ? "0" : "-1";
    },
    /**
     * Moves focus for a key pressed on an item's element. Returns the key it
     * moved to, the key it moved from and whether Shift was held, so the
     * caller can extend a selection, or `undefined` when the key isn't the
     * group's. At either end without `loop`, `key` is `from`.
     */
    keydown(ee, F) {
      var ae, oe;
      if (ee.defaultPrevented || ee.altKey)
        return;
      const P = pe(), V = P.find((re) => re.el === F);
      if (!V)
        return;
      const ne = yE(F);
      let L;
      if (i.move)
        L = i.move(ee, { from: V, items: P, rtl: ne });
      else if (!ee.ctrlKey && !ee.metaKey) {
        const re = wE(ee.key, w(), ne);
        re !== void 0 && (L = (oe = P[H1(
          P.indexOf(V),
          re,
          P.length,
          ((ae = i.loop) == null ? void 0 : ae.call(i)) ?? !1
        )]) == null ? void 0 : oe.key);
      }
      if (L === void 0)
        return;
      ee.preventDefault();
      const Y = P.find((re) => re.key === L);
      return (!Y || Y !== V && !te(Y.el)) && U(L, F), { key: L, from: V.key, shift: ee.shiftKey };
    },
    /** The items that can take focus now, in document order, with their elements. */
    items: pe,
    /**
     * Focuses an item, or the one with the stop, or the first. An item that
     * isn't rendered or focusable yet takes the stop now and focus once it can.
     */
    focus(ee) {
      var P;
      if (ee !== void 0) {
        const V = f.list().find(({ part: ne }) => ne.key === ee);
        if (V && R(V.part) && te(V.el))
          return;
        U(
          ee,
          typeof document > "u" ? null : document.activeElement
        );
        return;
      }
      const F = f.list();
      (P = F.find((V) => V.key === G) ?? F[0]) == null || P.el.focus();
    },
    /**
     * Moves the stop to an item as if focus had landed on it, for an item
     * whose focus went elsewhere, like a menubar trigger whose menu took it.
     * A group that doesn't `remember` ignores it, since its stop follows the
     * preferred item.
     */
    remember(ee) {
      c && (m = ee, p(ee));
    },
    /** Moves the stop to where the group's rules put it now. It also runs on its own after items join or leave and after state changes. */
    check: _,
    /**
     * Where the group's rules would put the stop if `preferred` said which
     * items are preferred, like the tab a value from options selects, without
     * moving it. Undefined while the bound items can't decide it, like when
     * none is preferred yet: the item may be about to bind, as when its value
     * changed, and the group decides once it has.
     */
    stopFor: (ee) => f.list().some(({ part: F }) => ee(F)) ? E(ee) : void 0
  };
  return Ee;
}
function AM(a, i = {}) {
  const s = a.value !== void 0 ? a.value : a.defaultValue ?? null;
  return {
    value: s,
    initial: s,
    disabled: !!a.disabled,
    readOnly: !!a.readOnly,
    required: !!a.required,
    name: a.name,
    form: a.form,
    formDisabled: !1,
    stop: null,
    exiting: [],
    ...i
  };
}
function RM(a) {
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
var J1 = (a) => a instanceof HTMLButtonElement;
function CM(a, i = { group: "group", item: "root" }) {
  const { id: s, store: u, options: c, element: f, props: d } = a, m = L1(a);
  let g = !1;
  const p = (E) => {
    var _;
    return !((_ = E.props) != null && _.disabled) && !$a(u.get());
  }, b = TM(a, {
    slot: i.item,
    key: "stop",
    remember: !1,
    disabled: (E) => !p(E),
    focusable: p,
    preferred: (E) => u.get().value === E.key,
    claims: (E, _) => (E.value ?? _.key) === _.key,
    move(E, { from: _, items: M, rtl: B }) {
      if (E.shiftKey)
        return;
      const D = U1(E.key, B);
      if (D !== void 0)
        return M[H1(
          M.indexOf(_),
          D,
          M.length,
          c().loop ?? !0
        )].key;
    }
  }), v = (E, _, M) => [
    ...M.filter((B) => B !== _),
    ...E !== null && z(E) && !M.includes(E) ? [E] : []
  ];
  xS(a, ["exiting", "stop"], (E, _) => {
    if (!("value" in E) || E.value === _.value)
      return;
    const M = E.value ?? null, B = b.stopFor((D) => D.key === M);
    return {
      exiting: v(_.value, M, _.exiting),
      ...B !== void 0 && { stop: B }
    };
  });
  let w = u.get().value;
  u.subscribe(() => {
    const { value: E, exiting: _ } = u.get();
    if (E === w)
      return;
    const M = w;
    w = E, g = !0, u.set({ exiting: v(M, E, _) }), b.check();
  });
  const z = (E) => {
    var _;
    return !!((_ = f("indicator", E)) != null && _.isConnected);
  }, R = () => {
    const E = f(i.group);
    if (Vd(E))
      return E;
    const { value: _ } = u.get();
    return _ === null ? void 0 : f("input", _);
  }, C = {
    id: s,
    getValue: () => u.get().value,
    isChanged: () => g,
    // Checks a radio, as a user would. Disabled radios and read-only groups ignore it.
    setValue(E, { reason: _ = "imperative", event: M } = {}) {
      var te;
      const B = { reason: _, event: M }, D = u.get();
      if ($a(D) || D.readOnly || E !== null && ((te = d(i.item, E)) != null && te.disabled))
        return !1;
      const U = m("value", E, B);
      return U && _ !== "restore" && Xw(R()), U;
    },
    // Moves focus to the item that holds the tab stop, the checked one if it is enabled.
    focus: () => b.focus(),
    form: () => {
      var E, _, M;
      return ((E = Vd(f(i.group))) == null ? void 0 : E.form) ?? ((M = (_ = xv(a, "input")[0]) == null ? void 0 : _.el) == null ? void 0 : M.form) ?? null;
    },
    internal: {
      // Checks the radio a press landed on. Rating unchecks a checked one.
      check: (E, _) => C.setValue(E, _),
      reset() {
        Bw(c().value, c().defaultValue) || m("value", u.get().initial, { reason: "reset" });
      },
      // The browser restores a disabled or read-only group too, as a native one.
      restore(E) {
        m("value", E || null, { reason: "restore" });
      },
      setFormDisabled(E) {
        u.set({ formDisabled: E });
      },
      finishExit(E) {
        u.set({
          exiting: u.get().exiting.filter((_) => _ !== E)
        });
      },
      roving: b,
      group: () => f(i.group),
      radio: (E) => f(i.item, E),
      // The props its item rendered with, for parts inside an item.
      itemProps: (E) => d(i.item, E) ?? {},
      anchor: () => {
        var E;
        return (E = b.items()[0] ?? xv(a, i.item)[0]) == null ? void 0 : E.el;
      },
      onKeyDown(E, _) {
        if (E.altKey || E.ctrlKey || E.metaKey)
          return;
        if (E.key === "Enter") {
          E.preventDefault(), E.repeat || Gw(C.form());
          return;
        }
        if (E.key === " ") {
          J1(_) || E.preventDefault();
          return;
        }
        const M = b.keydown(E, _);
        M && M.key !== M.from && !u.get().readOnly && C.setValue(M.key, { reason: "list-navigation", event: E });
      }
    }
  };
  return C;
}
var zM = CM;
function ju(a, i, s) {
  return {
    checked: a.value === i,
    disabled: !!s.disabled || $a(a),
    readOnly: a.readOnly,
    required: a.required
  };
}
function OM(a, i, s) {
  const { checked: u, disabled: c } = ju(a, i, s);
  return {
    "data-checked": u ? "" : void 0,
    "data-unchecked": u ? void 0 : "",
    "data-disabled": c ? "" : void 0,
    "data-readonly": a.readOnly ? "" : void 0,
    "data-required": a.required ? "" : void 0
  };
}
function _M(a, i, s) {
  const u = Kw(a, {
    value: () => s.get().value,
    state: () => s.get().value ?? "",
    restore: i.internal.restore,
    valueMissing: () => s.get().required && s.get().value === null,
    message: () => Lw("radio"),
    anchor: i.internal.anchor,
    focus: i.focus,
    reset: i.internal.reset,
    disabled: i.internal.setFormDisabled,
    subscribe: s.subscribe
  }), c = (p) => {
    p.target === a && i.focus();
  };
  let f = null;
  const d = (p) => {
    var b, v;
    f = $a(s.get()) ? ((v = (b = p.target) == null ? void 0 : b.closest) == null ? void 0 : v.call(b, "label")) ?? null : null;
  }, m = (p) => {
    const b = f;
    f = null;
    const v = p.target;
    (b == null ? void 0 : b.control) === v && v !== a && v.blur();
  }, g = a.ownerDocument;
  return a.addEventListener("click", c), a.addEventListener("focusin", m), g.addEventListener("pointerdown", d, !0), () => {
    u(), a.removeEventListener("click", c), a.removeEventListener("focusin", m), g.removeEventListener("pointerdown", d, !0);
  };
}
var NM = (a) => ({
  "aria-orientation": a.orientation,
  "data-orientation": a.orientation,
  "aria-required": a.required ? "true" : void 0,
  "aria-readonly": a.readOnly ? "true" : void 0,
  "aria-disabled": $a(a) ? "true" : void 0,
  "data-disabled": $a(a) ? "" : void 0,
  "data-readonly": a.readOnly ? "" : void 0,
  "data-required": a.required ? "" : void 0
});
function DM(a, i, s = () => ({})) {
  return {
    group: a({
      role: "radiogroup",
      keys: { none: "Focus stays on a radio, whose keydown handles them." },
      state: i,
      attrs: NM,
      bind: (u, { api: c, store: f }) => _M(u, c, f)
    }),
    item: a({
      role: "radio",
      focus: "roving",
      keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter", " "],
      props: { value: "string", disabled: "boolean" },
      // Until there's a stop, the checked item holds it, or with nothing
      // checked, the first enabled one claims it: those hear a change to null.
      // Radios never read which indicators are exiting.
      selects: NS({
        value: ({ key: u }) => [u, null],
        stop: ({ key: u }) => [u, null],
        exiting: []
      }),
      state: (u, { key: c, props: f }) => ju(u, c, f),
      attrs: (u, { key: c, props: f, api: d }) => {
        const { checked: m, disabled: g } = ju(u, c, f);
        return {
          type: "button",
          "aria-checked": String(m),
          // Disabled items are skipped, like native radios.
          disabled: f.disabled ? "" : void 0,
          "aria-disabled": g ? "true" : void 0,
          tabindex: g ? f.disabled ? void 0 : "-1" : d.internal.roving.tabIndex(u, { key: c, props: f }),
          ...OM(u, c, f),
          ...s(u, c, d)
        };
      },
      press({ api: u, key: c, props: f }, d) {
        d == null || d.preventDefault(), !f.disabled && u.internal.check(c, { reason: "item-press", event: d });
      },
      on: {
        // A group's disabled leaves the item focusable to scripts, so a press
        // mustn't focus it either, like a disabled native radio.
        mousedown: (u, { store: c, key: f, props: d }) => {
          ju(c.get(), f, d).disabled && u.preventDefault();
        },
        keydown: (u, { api: c, el: f }) => c.internal.onKeyDown(u, f),
        keyup: (u, { api: c, el: f, key: d, props: m }) => {
          u.key === " " && !J1(f) && !m.disabled && c.internal.check(d, { reason: "item-press", event: u });
        }
      },
      bind(u, c) {
        const f = c.api.internal.roving.bind(u, c), d = Jw(u);
        return () => {
          d(), f();
        };
      }
    }),
    // React and Vue: a native radio per item, so the form submits, resets and validates them.
    input: a({
      props: { value: "string", disabled: "boolean" },
      attrs: (u, { id: c, key: f, props: d }) => ({
        type: "radio",
        // Required radios need a group to validate as one.
        name: u.name ?? (u.required ? c : void 0),
        value: f,
        form: u.form,
        checked: u.initial === f ? "" : void 0,
        required: u.required ? "" : void 0,
        disabled: u.disabled || d.disabled ? "" : void 0,
        "aria-hidden": "true",
        tabindex: "-1",
        style: Fw
      }),
      bind: (u, { api: c, store: f, key: d }) => Zw(u, {
        checked: () => f.get().value === d,
        subscribe: f.subscribe,
        // The browser focuses an invalid radio on submit. Focus goes to the group's tab stop.
        focus: c.focus,
        control: () => c.internal.radio(d),
        activate: (m) => {
          c.internal.itemProps(d).disabled || c.internal.check(d, { reason: "item-press", event: m });
        },
        reset: c.internal.reset,
        disabled: c.internal.setFormDisabled
      })
    })
  };
}
var kM = { group: "root", item: "item" }, BM = [
  "left",
  "right",
  "top",
  "bottom",
  "width",
  "height"
], zv = (a) => xE(a.orientation, "horizontal"), LM = /* @__PURE__ */ Ju({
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
  state: (a) => AM(a, {
    orientation: zv(a),
    direction: "none"
  }),
  sync: (a) => ({
    ...RM(a),
    orientation: zv(a)
  }),
  api: (a) => zM(a, kM),
  slots: (a) => {
    const { group: i, item: s, input: u } = DM(a, (c) => ({
      value: c.value,
      disabled: $a(c),
      readOnly: c.readOnly,
      required: c.required,
      orientation: c.orientation ?? "horizontal"
    }));
    return {
      root: i,
      item: s,
      input: u,
      indicator: a({
        role: "presentation",
        state: (c) => ({
          value: c.value,
          orientation: c.orientation ?? "horizontal",
          direction: c.direction ?? "none"
        }),
        attrs: (c) => ({
          "data-orientation": c.orientation,
          "data-activation-direction": c.direction ?? "none"
        }),
        bind(c, { api: f, store: d }) {
          let m = d.get().value;
          const g = (p) => {
            var b;
            return p === null || (b = f.internal.radio(p)) == null ? void 0 : b.getBoundingClientRect();
          };
          return SM({
            list: () => f.internal.group() ?? c.parentElement,
            active: () => {
              const { value: p } = d.get();
              return p === null ? void 0 : f.internal.radio(p);
            },
            itemSelector: '[role="radio"]',
            subscribe: (p) => d.subscribe(() => {
              if (d.get().value === m)
                return;
              const b = EM(
                g(m),
                g(d.get().value),
                d.get().orientation ?? "horizontal"
              );
              m = d.get().value, c.setAttribute("data-activation-direction", b), d.set({ direction: b }), p();
            }),
            write(p) {
              for (const b of BM)
                p ? c.style.setProperty(
                  `--segmented-control-indicator-${b}`,
                  `${p[b]}px`
                ) : c.style.removeProperty(
                  `--segmented-control-indicator-${b}`
                );
            }
          });
        }
      })
    };
  },
  agent: { actions: ["setValue"], closed: !0 }
}), Iu = LM, UM = V1(Iu, { indicator: "span" });
function HM({
  value: a,
  defaultValue: i,
  onValueChange: s,
  disabled: u,
  readOnly: c,
  required: f,
  name: d,
  form: m,
  loop: g,
  orientation: p,
  controller: b,
  debug: v,
  render: w,
  ...z
}) {
  const R = Z1(ge.useContext(Q1)), C = ns(Iu, {
    value: a,
    defaultValue: i,
    onValueChange: s,
    disabled: u || (R == null ? void 0 : R.disabled),
    readOnly: c,
    required: f,
    name: d ?? (R == null ? void 0 : R.name),
    form: m,
    loop: g,
    orientation: p,
    controller: b,
    debug: v
  });
  return Ti(
    C,
    "root",
    {},
    { ...z, render: Th(R, "div", w) }
  );
}
function jM(a) {
  return Ti(Iu, "input", a, {}, "input");
}
function qM({
  value: a,
  disabled: i,
  render: s,
  ...u
}) {
  return Ti(
    Iu,
    "item",
    { value: a, disabled: i },
    { ...u, render: Th(null, "button", s, /* @__PURE__ */ le.jsx(jM, { value: a, disabled: i })) },
    "button"
  );
}
UM.Indicator;
const ah = 80, zu = ah * 1.35 / 120, GM = 0.12, XM = 0.35, YM = 100, FM = 80;
function Ov(a, i, s) {
  const u = getComputedStyle(a).borderTopLeftRadius;
  return u.endsWith("%") ? Math.min(i, s) * parseFloat(u) / 100 : parseFloat(u) || 0;
}
const _v = /* @__PURE__ */ new WeakMap();
function Nv(a, i, s, u, c, f, d, m) {
  let g = _v.get(i);
  g || _v.set(i, g = /* @__PURE__ */ new Map());
  let p = g.get(s);
  if (!p) {
    const b = i.cloneNode(!0);
    b.removeAttribute("class"), b.setAttribute("xmlns", "http://www.w3.org/2000/svg"), b.setAttribute("width", String(f)), b.setAttribute("height", String(d)), b.style.color = s, p = new Image(), p.onload = m, p.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(b))}`, g.set(s, p);
  }
  p.complete && p.naturalWidth && a.drawImage(p, u, c, f, d);
}
const Dv = (a) => !!a && a !== "transparent" && !/rgba\(.*,\s*0\)$/.test(a) && !/\/\s*0\)$/.test(a);
function VM(a, i, s, u, c, f) {
  const d = s.getBoundingClientRect();
  let m;
  try {
    m = Intl.getCanonicalLocales(document.documentElement.lang)[0];
  } catch {
  }
  const g = (p) => {
    var R;
    if (p instanceof HTMLCanvasElement || p.hasAttribute("data-glass-highlight")) return;
    const b = getComputedStyle(p);
    if (b.display === "none" || b.visibility === "hidden") return;
    const v = p.getBoundingClientRect(), w = v.left - d.left, z = v.top - d.top;
    if (p instanceof SVGSVGElement) {
      if (v.width < 1 || v.height < 1) return;
      Nv(a, p, c(b.color), w, z, v.width, v.height, f), Nv(i, p, u, w, z, v.width, v.height, f);
      return;
    }
    if (b.display !== "contents" && v.width > 1 && v.height > 1) {
      const C = Math.min(parseFloat(b.borderTopLeftRadius) || 0, v.width / 2, v.height / 2);
      Dv(b.backgroundColor) && (a.beginPath(), a.roundRect(w, z, v.width, v.height, C), a.fillStyle = b.backgroundColor, a.fill());
      const E = parseFloat(b.borderTopWidth) || 0;
      E > 0 && b.borderTopStyle !== "none" && Dv(b.borderTopColor) && (a.beginPath(), a.roundRect(w + E / 2, z + E / 2, v.width - E, v.height - E, Math.max(0, C - E / 2)), a.lineWidth = E, a.strokeStyle = b.borderTopColor, a.stroke());
    }
    for (const C of p.childNodes)
      if (C instanceof Element) g(C);
      else if (C.nodeType === Node.TEXT_NODE && ((R = C.textContent) != null && R.trim())) {
        const E = document.createRange();
        E.selectNodeContents(C);
        const _ = E.getBoundingClientRect();
        if (_.width < 1) continue;
        const M = C.textContent.trim(), B = b.textTransform === "uppercase" ? M.toLocaleUpperCase(m) : b.textTransform === "lowercase" ? M.toLocaleLowerCase(m) : M;
        for (const [D, U] of [
          [a, c(b.color)],
          [i, u]
        ]) {
          D.font = `${b.fontStyle} ${b.fontWeight} ${b.fontSize} ${b.fontFamily}`, D.letterSpacing = b.letterSpacing === "normal" ? "0px" : b.letterSpacing, D.textAlign = "left", D.textBaseline = "alphabetic";
          const te = D.measureText(B);
          D.fillStyle = U, D.fillText(B, _.left - d.left, _.top - d.top + (_.height - te.fontBoundingBoxAscent - te.fontBoundingBoxDescent) / 2 + te.fontBoundingBoxAscent);
        }
      }
  };
  g(s);
}
function QM({ value: a, disabled: i = !1 }) {
  const s = ge.useRef(null), u = ge.useRef(null);
  return ge.useEffect(() => {
    const c = s.current, f = c == null ? void 0 : c.parentElement, d = c == null ? void 0 : c.getContext("2d"), m = i ? null : es();
    if (!c || !f || !d || !m) return;
    const g = window.matchMedia("(prefers-reduced-motion: reduce)");
    let p = null, b = !1, v = !1, w = -1, z = !1, R = null, C = null, E = !1, _ = !1, M = 0, B = 0, D = null, U = [0, 0, 0], te = [1, 1, 1], J = "white", G = [1, 1, 1];
    const pe = (be) => {
      const [je, Be, Le] = be.map((tt) => tt <= 0.04045 ? tt / 12.92 : ((tt + 0.055) / 1.055) ** 2.4);
      return 0.2126 * je + 0.7152 * Be + 0.0722 * Le;
    }, Ee = (be) => {
      const je = m.resolveColor(be), Be = pe([0, 1, 2].map((tt) => en(G[tt], je[tt], je[3]))), Le = pe(G);
      return (Math.max(Be, Le) + 0.05) / (Math.min(Be, Le) + 0.05);
    }, ee = (be) => Ee(J) >= Ee(be) ? J : be, F = { x: 0, v: 0 }, P = { x: 0, v: 0 }, V = { x: 0, v: 0 }, ne = { x: 0, v: 0 }, L = { x: 0, v: 0 }, Y = { x: 0, v: 0 }, ae = { x: 1, v: 0 }, oe = (be) => {
      F.x = be.x, P.x = be.y, V.x = be.w, ne.x = be.h, L.x = be.r ?? Math.min(be.w, be.h) / 2, F.v = P.v = V.v = ne.v = L.v = 0;
    }, re = () => [...f.querySelectorAll('[role="radio"], [role="tab"]')].map((be) => {
      const je = f.getBoundingClientRect(), Be = be.getBoundingClientRect();
      return { el: be, x: Be.left - je.left + Be.width / 2, y: Be.top - je.top + Be.height / 2, w: Be.width, h: Be.height };
    }), Qe = (be, je) => {
      let Be = null, Le = 1 / 0;
      for (const tt of re()) {
        const st = Math.abs(tt.x - be) + Math.abs(tt.y - je) * 4;
        st < Le && (Le = st, Be = tt);
      }
      return Be;
    }, Ze = () => {
      b = !1, Y.x = Y.v = 0, E = _ = !1, ae.x = 1, ae.v = 0, D == null || D.cancel(), D = null, p && oe(p), delete f.dataset.glassMoving, delete f.dataset.glassTraveling, W.dirty = !0, setTimeout(() => {
        var je;
        const be = (je = f.querySelector("[data-glass-highlight]")) == null ? void 0 : je.parentElement;
        !b && be && (J = getComputedStyle(be).color);
      }, 400);
    };
    let Se = !1;
    const T = () => {
      b || !p || (oe(p), b = !0);
    }, W = {
      canvas: c,
      ctx: d,
      dirty: !1,
      visible: !1,
      step: (be, je) => {
        if (!b || !p) return !1;
        if (je)
          return Ze(), !1;
        let Be = p;
        if (R !== null) {
          const Mn = re(), yn = Qe(R, C ?? P.x);
          if (yn && Mn.length) {
            const Hn = Mn.map((ce) => ce.x);
            Be = { x: Ce(R, Math.min(...Hn), Math.max(...Hn)), y: yn.y, w: yn.w, h: yn.h, r: p.r };
          }
        } else E && (Be = { x: F.x, y: P.x, w: V.x, h: ne.x, r: p.r });
        const Le = R !== null ? Ca.drag : Ca.slide, tt = aa(F, Be.x, Le, be), st = aa(P, Be.y, Le, be), ut = aa(V, Be.w, Le, be), Et = aa(ne, Be.h, Le, be), ot = Be.r !== null && aa(L, Be.r, Le, be), Ot = R === null && Math.hypot(F.x - Be.x, P.x - Be.y) > p.w * 0.06;
        Se && !Ot && !v && !E && !_ && m.light(W, { brief: !0 }), Se = Ot;
        const Bt = v || Ot || E;
        !Bt || _ ? delete f.dataset.glassTraveling : "glassMoving" in f.dataset && (f.dataset.glassTraveling = "");
        const sn = aa(Y, Bt ? 1 : 0, Ca.press, be), tn = aa(ae, _ ? 0 : 1, Ca.press, be);
        if (_ && ae.x < 0.02)
          return Ze(), !1;
        const kn = tt || st || ut || Et || sn || ot || tn;
        return !kn && !v && !E && !m.lit(W) && Ze(), kn;
      },
      lens: () => {
        if (!b || !p) return null;
        const be = Ce(ae.x, 0, 1.15);
        if (be < 0.02) return null;
        const je = Ce(Y.x, -0.12, 1.15), Be = Ce(Y.x), Le = 1 - Be, tt = 16, st = Math.max(p.h, ne.x), ut = Math.round(st * 0.3 + 6), Et = Math.round(st * 1.1 + 8), ot = f.getBoundingClientRect(), Ot = ne.x / ah * be, Bt = 1 + XM * je, sn = V.x / 2 * (1 + GM * je) * be, tn = ne.x / 2 * Bt * be, kn = en(ah * 0.42, 62 * zu, Be), Mn = p.r === null, yn = Mn ? 999 : Math.min(L.x * Bt * be, sn, tn);
        return {
          left: -tt,
          top: -ut,
          width: f.offsetWidth + 2 * tt,
          height: f.offsetHeight + ut + Et,
          unit: Ot,
          cx: tt + F.x,
          cy: ut + P.x,
          hx: sn,
          hy: tn,
          radius: yn,
          bodyX: 0,
          // Shading deeper than a square corner would meet in diagonal seams: the bevel stays
          // within the corner, and the bend keeps the depth it has on a pill.
          bevel: Mn ? kn : Math.min(kn, yn / Ot * 1.2),
          band: Mn ? void 0 : kn * 0.35,
          shadow: 0.12 * en(0.55, 1, Be),
          shadowSoftness: 34 * zu * en(0.6, 1, Be),
          shadowOffset: 22 * zu * en(0.5, 1, Be),
          strength: Be,
          color: U,
          surface: te,
          edgeClear: 0,
          refraction: {
            paint: (Hn, ce) => {
              Hn.translate(tt, ut), ce.translate(tt, ut), VM(Hn, ce, f, J, ee, () => {
                W.dirty = !0, m.wake();
              });
            },
            refract: en(6, 37, Be) * zu * en(0.06, 1, Be),
            magnify: 0.12 * Be,
            dispersion: 0.12 * Be,
            blurCenter: en(0.35, 4, Le),
            blurEdge: en(2.2, 4, Le),
            frost: Le
          },
          cursorLight: !0,
          pointerLight: !0,
          // What the lens's rim mirrors while it travels (clear): the page around the options.
          reflection: {
            height: st,
            paint: (Hn, ce) => {
              Xv(Hn, document.body, { left: ot.left - tt, top: ot.top - ut, width: f.offsetWidth + 2 * tt, height: f.offsetHeight + ut + Et }, ce, {
                skip: (qe) => qe === c || qe.hasAttribute("data-glass-skip"),
                onStale: () => {
                  W.dirty = !0, m.wake();
                }
              });
            }
          },
          screenX: ot.left + F.x,
          screenY: ot.top + P.x
        };
      },
      // The flat highlight hides only once the lens has drawn its first frame.
      drawn: () => {
        !b || "glassMoving" in f.dataset || (f.dataset.glassMoving = "", f.dataset.glassTraveling = "");
      },
      lost: () => {
        clearTimeout(M), clearTimeout(B), v = !1, w = -1, R = C = null, Ze();
      }
    }, N = () => {
      const be = f.querySelector("[data-glass-highlight]"), je = be == null ? void 0 : be.parentElement;
      if (!be || !je) return null;
      const Be = f.getBoundingClientRect(), Le = je.getBoundingClientRect();
      if (Le.width < 2 || Le.height < 2) return null;
      const tt = m.resolveColor(getComputedStyle(be).backgroundColor);
      U = [tt[0], tt[1], tt[2]];
      const st = m.resolveColor(Ku(f.parentElement));
      te = [st[0], st[1], st[2]];
      const ut = m.resolveColor(getComputedStyle(f).backgroundColor);
      G = [en(st[0], ut[0], ut[3]), en(st[1], ut[1], ut[3]), en(st[2], ut[2], ut[3])];
      const Et = getComputedStyle(je);
      b || (J = Et.color);
      let ot = Ov(be, Le.width, Le.height);
      (Et.overflowX !== "visible" || Et.overflowY !== "visible") && (ot = Math.max(ot, Ov(je, Le.width, Le.height)));
      const Ot = Le.width, Bt = Le.height;
      return { x: Le.left - Be.left + Ot / 2, y: Le.top - Be.top + Bt / 2, w: Ot, h: Bt, r: ot >= Math.min(Ot, Bt) / 2 - 0.5 ? null : ot };
    }, me = (be) => {
      const je = J, Be = p, Le = N();
      if (!(Le && Be && Math.abs(Le.x - Be.x) < 0.5 && Math.abs(Le.y - Be.y) < 0.5 && Math.abs(Le.w - Be.w) < 0.5 && Math.abs(Le.h - Be.h) < 0.5 && Le.r === Be.r)) {
        if (E && (E = _ = !1, clearTimeout(B), D == null || D.cancel(), D = null), !be || z || !Le || !Be || !W.visible || g.matches) {
          p = Le, b && !v && Ze();
          return;
        }
        J = je, T(), p = Le, m.wake();
      }
    };
    u.current = me, me(!1);
    let Me = 0, Te = 0, Ne = !1;
    const he = (be) => be.clientX - f.getBoundingClientRect().left, Re = () => {
      if (M = 0, !v || b || !p || !W.visible) return;
      const be = R ?? Me, je = Qe(be, Te);
      if (!je) return;
      const Be = re().map((tt) => tt.x);
      oe({ x: Ce(be, Math.min(...Be), Math.max(...Be)), y: je.y, w: je.w, h: je.h, r: p.r }), ae.x = ae.v = 0, Y.x = 1, Y.v = 0, E = b = !0, R = be, C = Te;
      const Le = f.querySelector("[data-glass-highlight]");
      D = (Le == null ? void 0 : Le.animate([{ opacity: getComputedStyle(Le).opacity }, { opacity: 0 }], { duration: 140, easing: "ease-out", fill: "both" })) ?? null, m.wake();
    }, At = () => {
      B = 0, !(!E || v) && (_ = !0, D == null || D.reverse(), m.wake());
    }, fe = (be) => {
      if (be.pointerId !== w) return;
      const je = he(be);
      !Ne && Math.abs(je - Me) < 4 || (Ne = !0, R = je, M && (clearTimeout(M), Re()), m.wake());
    }, Jt = (be) => {
      if (be.pointerId === w) {
        if (w = -1, removeEventListener("pointermove", fe), removeEventListener("pointerup", Jt), removeEventListener("pointercancel", Jt), clearTimeout(M), M = 0, v = !1, Ne && R !== null && be.type === "pointerup") {
          const je = Qe(R, C ?? P.x);
          je && !je.el.querySelector("[data-glass-highlight]") ? (je.el.dispatchEvent(new MouseEvent("mousedown", { bubbles: !0, cancelable: !0, button: 0 })), je.el.click()) : E = !1;
        }
        E && (be.type === "pointercancel" ? At() : B = window.setTimeout(At, FM)), R = C = null, m.wake();
      }
    }, Rt = (be) => {
      if (z = !1, be.button !== 0 || w !== -1 || g.matches || !p || !W.visible) return;
      const je = be.target instanceof Element ? be.target.closest('[role="radio"], [role="tab"]') : null;
      if (!je) return;
      clearTimeout(M), clearTimeout(B), _ && Ze(), v = !0, w = be.pointerId, Ne = !1, Me = he(be), Te = be.clientY - f.getBoundingClientRect().top, !b && !je.querySelector("[data-glass-highlight]") && !je.matches(':disabled, [aria-disabled="true"], [data-disabled]') ? M = window.setTimeout(Re, YM) : T(), addEventListener("pointermove", fe), addEventListener("pointerup", Jt), addEventListener("pointercancel", Jt), m.wake();
    }, St = () => {
      z = !0;
    };
    f.addEventListener("pointerdown", Rt), f.addEventListener("keydown", St, { capture: !0 });
    const He = f.style.touchAction;
    f.style.touchAction = "pan-y";
    const Pe = new IntersectionObserver(([be]) => {
      W.visible = be.isIntersecting;
    });
    Pe.observe(f);
    const it = new ResizeObserver(() => {
      b || me(!1);
    });
    return it.observe(f), m.add(W), () => {
      m.remove(W), d.clearRect(0, 0, c.width, c.height), Pe.disconnect(), it.disconnect(), f.removeEventListener("pointerdown", Rt), f.removeEventListener("keydown", St, { capture: !0 }), removeEventListener("pointermove", fe), removeEventListener("pointerup", Jt), removeEventListener("pointercancel", Jt), clearTimeout(M), clearTimeout(B), D == null || D.cancel(), f.style.touchAction = He, u.current = null, delete f.dataset.glassMoving, delete f.dataset.glassTraveling;
    };
  }, [i]), ge.useEffect(() => {
    var c;
    (c = u.current) == null || c.call(u, !0);
  }, [a]), /* @__PURE__ */ le.jsxs(le.Fragment, { children: [
    /* @__PURE__ */ le.jsx(Vv, {}),
    /* @__PURE__ */ le.jsx(
      "canvas",
      {
        ref: s,
        "aria-hidden": !0,
        style: { position: "absolute", zIndex: 30, maxWidth: "none", pointerEvents: "none", width: 0, height: 0 }
      }
    )
  ] });
}
const ZM = {
  sm: "h-7 px-3 text-xs gap-1.5 [&_svg]:size-3.5",
  md: "h-8 px-3.5 text-[13px] gap-1.5 [&_svg]:size-4",
  lg: "h-10 px-4 text-sm gap-2 [&_svg]:size-4"
};
function KM({
  options: a,
  value: i,
  onValueChange: s,
  name: u,
  size: c = "md",
  highlightClassName: f = "bg-white dark:bg-neutral-700",
  className: d = "",
  ...m
}) {
  return /* @__PURE__ */ le.jsxs(
    HM,
    {
      "aria-label": m["aria-label"],
      value: i,
      onValueChange: (g) => {
        g !== null && s(g);
      },
      name: u,
      "data-glass-host": "",
      className: `relative isolate inline-flex items-center gap-1 rounded-full bg-black/[0.05] p-1 dark:bg-white/[0.08] ${d}`,
      children: [
        /* @__PURE__ */ le.jsx(QM, { value: i }),
        a.map((g) => {
          const p = g.value === i;
          return /* @__PURE__ */ le.jsxs(
            qM,
            {
              value: g.value,
              "aria-label": g["aria-label"],
              className: `relative inline-flex cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap transition-colors duration-200 outline-none [[data-glass-moving]_&]:transition-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] [&_svg]:shrink-0 ${ZM[c]} ${p ? "text-neutral-900 dark:text-white [[data-glass-traveling]_&]:text-neutral-500 dark:[[data-glass-traveling]_&]:text-neutral-400" : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"}`,
              children: [
                p && /* @__PURE__ */ le.jsx(
                  "span",
                  {
                    "aria-hidden": !0,
                    "data-glass-highlight": "",
                    className: `absolute inset-0 rounded-full [[data-glass-moving]_&]:opacity-0 ${f}`
                  }
                ),
                g.icon && /* @__PURE__ */ le.jsx("span", { className: "relative z-20 flex", children: g.icon }),
                g.label !== void 0 && g.label !== null && g.label !== "" && /* @__PURE__ */ le.jsx("span", { className: "relative z-20", children: g.label })
              ]
            },
            g.value
          );
        })
      ]
    }
  );
}
function $1(a) {
  var i, s, u = "";
  if (typeof a == "string" || typeof a == "number") u += a;
  else if (typeof a == "object") if (Array.isArray(a)) {
    var c = a.length;
    for (i = 0; i < c; i++) a[i] && (s = $1(a[i])) && (u && (u += " "), u += s);
  } else for (s in a) a[s] && (u && (u += " "), u += s);
  return u;
}
function WM() {
  for (var a, i, s = 0, u = "", c = arguments.length; s < c; s++) (a = arguments[s]) && (i = $1(a)) && (u && (u += " "), u += i);
  return u;
}
const JM = (a, i) => {
  const s = new Array(a.length + i.length);
  for (let u = 0; u < a.length; u++)
    s[u] = a[u];
  for (let u = 0; u < i.length; u++)
    s[a.length + u] = i[u];
  return s;
}, $M = (a, i) => ({
  classGroupId: a,
  validator: i
}), I1 = (a = /* @__PURE__ */ new Map(), i = null, s) => ({
  nextPart: a,
  validators: i,
  classGroupId: s
}), Qu = "-", kv = [], IM = "arbitrary..", PM = (a) => {
  const i = t3(a), {
    conflictingClassGroups: s,
    conflictingClassGroupModifiers: u
  } = a;
  return {
    getClassGroupId: (d) => {
      if (d.startsWith("[") && d.endsWith("]"))
        return e3(d);
      const m = d.split(Qu), g = m[0] === "" && m.length > 1 ? 1 : 0;
      return P1(m, g, i);
    },
    getConflictingClassGroupIds: (d, m) => {
      if (m) {
        const g = u[d], p = s[d];
        return g ? p ? JM(p, g) : g : p || kv;
      }
      return s[d] || kv;
    }
  };
}, P1 = (a, i, s) => {
  if (a.length - i === 0)
    return s.classGroupId;
  const c = a[i], f = s.nextPart.get(c);
  if (f) {
    const p = P1(a, i + 1, f);
    if (p) return p;
  }
  const d = s.validators;
  if (d === null)
    return;
  const m = i === 0 ? a.join(Qu) : a.slice(i).join(Qu), g = d.length;
  for (let p = 0; p < g; p++) {
    const b = d[p];
    if (b.validator(m))
      return b.classGroupId;
  }
}, e3 = (a) => a.slice(1, -1).indexOf(":") === -1 ? void 0 : (() => {
  const i = a.slice(1, -1), s = i.indexOf(":"), u = i.slice(0, s);
  return u ? IM + u : void 0;
})(), t3 = (a) => {
  const {
    theme: i,
    classGroups: s
  } = a;
  return n3(s, i);
}, n3 = (a, i) => {
  const s = I1();
  for (const u in a) {
    const c = a[u];
    Ah(c, s, u, i);
  }
  return s;
}, Ah = (a, i, s, u) => {
  const c = a.length;
  for (let f = 0; f < c; f++) {
    const d = a[f];
    a3(d, i, s, u);
  }
}, a3 = (a, i, s, u) => {
  if (typeof a == "string") {
    l3(a, i, s);
    return;
  }
  if (typeof a == "function") {
    i3(a, i, s, u);
    return;
  }
  o3(a, i, s, u);
}, l3 = (a, i, s) => {
  const u = a === "" ? i : eb(i, a);
  u.classGroupId = s;
}, i3 = (a, i, s, u) => {
  if (r3(a)) {
    Ah(a(u), i, s, u);
    return;
  }
  i.validators === null && (i.validators = []), i.validators.push($M(s, a));
}, o3 = (a, i, s, u) => {
  const c = Object.entries(a), f = c.length;
  for (let d = 0; d < f; d++) {
    const [m, g] = c[d];
    Ah(g, eb(i, m), s, u);
  }
}, eb = (a, i) => {
  let s = a;
  const u = i.split(Qu), c = u.length;
  for (let f = 0; f < c; f++) {
    const d = u[f];
    let m = s.nextPart.get(d);
    m || (m = I1(), s.nextPart.set(d, m)), s = m;
  }
  return s;
}, r3 = (a) => "isThemeGetter" in a && a.isThemeGetter === !0, s3 = (a) => {
  if (a < 1)
    return {
      get: () => {
      },
      set: () => {
      }
    };
  let i = 0, s = /* @__PURE__ */ Object.create(null), u = /* @__PURE__ */ Object.create(null);
  const c = (f, d) => {
    s[f] = d, i++, i > a && (i = 0, u = s, s = /* @__PURE__ */ Object.create(null));
  };
  return {
    get(f) {
      let d = s[f];
      if (d !== void 0)
        return d;
      if ((d = u[f]) !== void 0)
        return c(f, d), d;
    },
    set(f, d) {
      f in s ? s[f] = d : c(f, d);
    }
  };
}, Qr = "!", Bv = ":", u3 = [], Lv = (a, i, s, u, c) => ({
  modifiers: a,
  hasImportantModifier: i,
  baseClassName: s,
  maybePostfixModifierPosition: u,
  isExternal: c
}), c3 = (a) => {
  const {
    prefix: i,
    experimentalParseClassName: s
  } = a;
  let u = (c) => {
    const f = [];
    let d = 0, m = 0, g = 0, p;
    const b = c.length;
    for (let E = 0; E < b; E++) {
      const _ = c[E];
      if (d === 0 && m === 0) {
        if (_ === Bv) {
          f.push(c.slice(g, E)), g = E + 1;
          continue;
        }
        if (_ === "/") {
          p = E;
          continue;
        }
      }
      if (_ === "[") d++;
      else if (_ === "]") d--;
      else if (_ === "(") m++;
      else if (_ === ")") m--;
      else if (_ === "\\") E++;
      else if (_ === '"' || _ === "'")
        for (; ++E < b; ) {
          const M = c[E];
          if (M === "\\") E++;
          else if (M === _) break;
        }
    }
    const v = f.length === 0 ? c : c.slice(g);
    let w = v, z = !1;
    v.endsWith(Qr) ? (w = v.slice(0, -1), z = !0) : (
      /**
       * In Tailwind CSS v3 the important modifier was at the start of the base class name. This is still supported for legacy reasons.
       * @see https://github.com/dcastil/tailwind-merge/issues/513#issuecomment-2614029864
       */
      v.startsWith(Qr) && (w = v.slice(1), z = !0)
    );
    const R = z && v.startsWith(Qr) ? Qr.length : 0, C = p && p > g ? p - g - R : void 0;
    return Lv(f, z, w, C);
  };
  if (i) {
    const c = i + Bv, f = u;
    u = (d) => d.startsWith(c) ? f(d.slice(c.length)) : Lv(u3, !1, d, void 0, !0);
  }
  if (s) {
    const c = u;
    u = (f) => s({
      className: f,
      parseClassName: c
    });
  }
  return u;
}, f3 = (a) => {
  const i = /* @__PURE__ */ new Map();
  return a.orderSensitiveModifiers.forEach((s, u) => {
    i.set(s, 1e6 + u);
  }), (s) => {
    const u = [];
    let c = [];
    for (let f = 0; f < s.length; f++) {
      const d = s[f], m = d[0] === "[", g = i.has(d);
      m || g ? (c.length > 0 && (c.sort(), u.push(...c), c = []), u.push(d)) : c.push(d);
    }
    return c.length > 0 && (c.sort(), u.push(...c)), u;
  };
}, d3 = (a) => ({
  cache: s3(a.cacheSize),
  parseClassName: c3(a),
  sortModifiers: f3(a),
  postfixLookupClassGroupIds: h3(a),
  ...PM(a)
}), h3 = (a) => {
  const i = /* @__PURE__ */ Object.create(null), s = a.postfixLookupClassGroups;
  if (s)
    for (let u = 0; u < s.length; u++)
      i[s[u]] = !0;
  return i;
}, m3 = /\s+/, g3 = (a, i) => {
  const {
    parseClassName: s,
    getClassGroupId: u,
    getConflictingClassGroupIds: c,
    sortModifiers: f,
    postfixLookupClassGroupIds: d
  } = i, m = [], g = a.trim().split(m3);
  let p = "";
  for (let b = g.length - 1; b >= 0; b -= 1) {
    const v = g[b], {
      isExternal: w,
      modifiers: z,
      hasImportantModifier: R,
      baseClassName: C,
      maybePostfixModifierPosition: E
    } = s(v);
    if (w) {
      p = v + (p.length > 0 ? " " + p : p);
      continue;
    }
    let _ = !!E, M;
    if (_) {
      const J = C.substring(0, E);
      M = u(J);
      const G = M && d[M] ? u(C) : void 0;
      G && G !== M && (M = G, _ = !1);
    } else
      M = u(C);
    if (!M) {
      if (!_) {
        p = v + (p.length > 0 ? " " + p : p);
        continue;
      }
      if (M = u(C), !M) {
        p = v + (p.length > 0 ? " " + p : p);
        continue;
      }
      _ = !1;
    }
    const B = z.length === 0 ? "" : z.length === 1 ? z[0] : f(z).join(":"), D = R ? B + Qr : B, U = D + M;
    if (m.indexOf(U) > -1)
      continue;
    m.push(U);
    const te = c(M, _);
    for (let J = 0; J < te.length; ++J) {
      const G = te[J];
      m.push(D + G);
    }
    p = v + (p.length > 0 ? " " + p : p);
  }
  return p;
}, p3 = (...a) => {
  let i = 0, s, u, c = "";
  for (; i < a.length; )
    (s = a[i++]) && (u = tb(s)) && (c && (c += " "), c += u);
  return c;
}, tb = (a) => {
  if (typeof a == "string")
    return a;
  let i, s = "";
  for (let u = 0; u < a.length; u++)
    a[u] && (i = tb(a[u])) && (s && (s += " "), s += i);
  return s;
}, v3 = (a, ...i) => {
  let s, u, c, f;
  const d = (g) => {
    const p = i.reduce((b, v) => v(b), a());
    return s = d3(p), u = s.cache.get, c = s.cache.set, f = m, m(g);
  }, m = (g) => {
    const p = u(g);
    if (p)
      return p;
    const b = g3(g, s);
    return c(g, b), b;
  };
  return f = d, (...g) => f(p3(...g));
}, b3 = [], $n = (a) => {
  const i = (s) => s[a] || b3;
  return i.isThemeGetter = !0, i.themeKey = a, i;
}, nb = /^\[(?:(\w[\w-]*):)?(.+)\]$/i, ab = /^\((?:(\w[\w-]*):)?(.+)\)$/i, y3 = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, x3 = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, w3 = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|Q|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^--spacing\(.+\)|^0$/, S3 = /^[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:r?ic|r(?:cap|ch|ex))$/, lb = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix|color|light-dark|contrast-color|device-cmyk|--alpha)\(.+\)$/i, E3 = /^(?:_*[+-]?(?:\d|\.\d)|[\w-]+\(|_*(?:inherit|initial|revert(?:-layer)?|unset)_*$)/i, M3 = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, T3 = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/, bi = (a) => y3.test(a), pt = (a) => !!a && !Number.isNaN(Number(a)), Ml = (a) => !!a && Number.isInteger(Number(a)), qd = (a) => a.endsWith("%") && pt(a.slice(0, -1)), Fl = (a) => x3.test(a), ib = () => !0, A3 = (a) => (
  // `colorFunctionRegex` check is necessary because color functions can have percentages in them which which would be incorrectly classified as lengths.
  // For example, `hsl(0 0% 0%)` would be classified as a length without this check.
  // I could also use lookbehind assertion in `lengthUnitRegex` but that isn't supported widely enough.
  (w3.test(a) || S3.test(a)) && !lb.test(a)
), R3 = (a) => (
  // Mask stops default to positions for variables and non-color CSS functions, including angles, so color functions need to be excluded explicitly.
  E3.test(a) && !lb.test(a)
), Rh = () => !1, C3 = (a) => M3.test(a), z3 = (a) => T3.test(a), O3 = (a) => !De(a) && !ke(a), _3 = (a) => a.startsWith("@container") && (a[10] === "/" && a[11] !== void 0 || a[11] === "s" && a[16] !== void 0 && a.startsWith("-size/", 10) || a[11] === "n" && a[18] !== void 0 && a.startsWith("-normal/", 10)), N3 = (a) => Vl(a, sb, Rh), De = (a) => nb.test(a), Ii = (a) => Vl(a, ub, A3), D3 = (a) => Vl(a, cb, R3), k3 = (a) => Vl(a, F3, pt), B3 = (a) => Vl(a, db, ib), L3 = (a) => Vl(a, fb, Rh), U3 = (a) => Vl(a, ob, Rh), H3 = (a) => Vl(a, rb, z3), Ou = (a) => Vl(a, hb, C3), ke = (a) => ab.test(a), Vo = (a) => Ri(a, ub), j3 = (a) => Ri(a, cb, !0), q3 = (a) => Ri(a, fb), Uv = (a) => Ri(a, ob), G3 = (a) => Ri(a, sb), X3 = (a) => Ri(a, rb), _u = (a) => Ri(a, hb, !0), Y3 = (a) => Ri(a, db, !0), Vl = (a, i, s) => {
  const u = nb.exec(a);
  return u ? u[1] ? i(u[1]) : s(u[2]) : !1;
}, Ri = (a, i, s = !1) => {
  const u = ab.exec(a);
  return u ? u[1] ? i(u[1]) : s : !1;
}, ob = (a) => a === "position" || a === "percentage", rb = (a) => a === "image" || a === "url", sb = (a) => a === "length" || a === "size" || a === "bg-size", ub = (a) => a === "length", cb = (a) => a !== "color", F3 = (a) => a === "number", fb = (a) => a === "family-name", db = (a) => a === "number" || a === "weight", hb = (a) => a === "shadow", V3 = () => {
  const a = $n("color"), i = $n("font"), s = $n("text"), u = $n("font-weight"), c = $n("tracking"), f = $n("leading"), d = $n("breakpoint"), m = $n("container"), g = $n("spacing"), p = $n("radius"), b = $n("shadow"), v = $n("inset-shadow"), w = $n("text-shadow"), z = $n("drop-shadow"), R = $n("blur"), C = $n("perspective"), E = $n("aspect"), _ = $n("ease"), M = $n("animate"), B = () => ["auto", "avoid", "all", "avoid-page", "page", "left", "right", "column"], D = () => [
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
  ], U = () => [...D(), ke, De], te = () => ["auto", "hidden", "clip", "visible", "scroll"], J = () => ["auto", "contain", "none"], G = () => [ke, De, g], pe = () => [bi, "full", "auto", ...G()], Ee = () => [Ml, "none", "subgrid", ke, De], ee = () => ["auto", {
    span: ["full", Ml, ke, De]
  }, Ml, ke, De], F = () => [Ml, "auto", ke, De], P = () => ["auto", "min", "max", "fr", pt, ke, De], V = () => ["start", "end", "center", "between", "around", "evenly", "stretch", "baseline", "center-safe", "end-safe"], ne = () => ["start", "end", "center", "stretch", "center-safe", "end-safe"], L = () => ["auto", ...G()], Y = () => [bi, "auto", "full", "dvw", "dvh", "lvw", "lvh", "svw", "svh", "min", "max", "fit", ...G()], ae = () => [m, bi, "screen", "full", "dvw", "lvw", "svw", "min", "max", "fit", ...G()], oe = () => [bi, "screen", "full", "lh", "dvh", "lvh", "svh", "min", "max", "fit", ...G()], re = () => [a, ke, De], Qe = () => [...D(), Uv, U3, {
    position: [ke, De]
  }], Ze = () => ["no-repeat", {
    repeat: ["", "x", "y", "space", "round"]
  }], Se = () => ["auto", "cover", "contain", G3, N3, {
    size: [ke, De]
  }], T = () => [qd, Vo, Ii], W = () => [
    // Deprecated since Tailwind CSS v4.0.0
    "",
    "none",
    "full",
    p,
    ke,
    De
  ], N = () => ["", pt, Vo, Ii], me = () => ["solid", "dashed", "dotted", "double"], Me = () => ["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity"], Te = () => [pt, qd, j3, D3], Ne = () => [
    // Deprecated since Tailwind CSS v4.0.0
    "",
    "none",
    R,
    ke,
    De
  ], he = () => ["none", pt, ke, De], Re = () => ["none", pt, ke, De], At = () => [pt, ke, De], fe = () => [bi, "full", ...G()];
  return {
    cacheSize: 500,
    theme: {
      animate: ["spin", "ping", "pulse", "bounce"],
      aspect: ["video"],
      blur: [Fl],
      breakpoint: [Fl],
      color: [ib],
      container: [Fl],
      "drop-shadow": [Fl],
      ease: ["in", "out", "in-out"],
      font: [O3],
      "font-weight": ["thin", "extralight", "light", "normal", "medium", "semibold", "bold", "extrabold", "black"],
      "inset-shadow": [Fl],
      leading: ["none", "tight", "snug", "normal", "relaxed", "loose"],
      perspective: ["dramatic", "near", "normal", "midrange", "distant", "none"],
      radius: [Fl],
      shadow: [Fl],
      spacing: ["px", pt],
      text: [Fl],
      "text-shadow": [Fl],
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
        aspect: ["auto", "square", bi, De, ke, E]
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
        "@container": ["", "normal", "size", ke, De]
      }],
      /**
       * Container Name
       * @see https://tailwindcss.com/docs/responsive-design#named-containers
       */
      "container-named": [_3],
      /**
       * Columns
       * @see https://tailwindcss.com/docs/columns
       */
      columns: [{
        columns: [pt, "auto", De, ke, m]
      }],
      /**
       * Break After
       * @see https://tailwindcss.com/docs/break-after
       */
      "break-after": [{
        "break-after": B()
      }],
      /**
       * Break Before
       * @see https://tailwindcss.com/docs/break-before
       */
      "break-before": [{
        "break-before": B()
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
        contain: ["none", "content", "strict", ke, De]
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
        object: U()
      }],
      /**
       * Overflow
       * @see https://tailwindcss.com/docs/overflow
       */
      overflow: [{
        overflow: te()
      }],
      /**
       * Overflow X
       * @see https://tailwindcss.com/docs/overflow
       */
      "overflow-x": [{
        "overflow-x": te()
      }],
      /**
       * Overflow Y
       * @see https://tailwindcss.com/docs/overflow
       */
      "overflow-y": [{
        "overflow-y": te()
      }],
      /**
       * Overscroll Behavior
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      overscroll: [{
        overscroll: J()
      }],
      /**
       * Overscroll Behavior X
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      "overscroll-x": [{
        "overscroll-x": J()
      }],
      /**
       * Overscroll Behavior Y
       * @see https://tailwindcss.com/docs/overscroll-behavior
       */
      "overscroll-y": [{
        "overscroll-y": J()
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
        inset: pe()
      }],
      /**
       * Inset Inline
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-x": [{
        "inset-x": pe()
      }],
      /**
       * Inset Block
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-y": [{
        "inset-y": pe()
      }],
      /**
       * Inset Inline Start
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       * @todo class group will be renamed to `inset-s` in next major release
       */
      start: [{
        "inset-s": pe(),
        /**
         * @deprecated since Tailwind CSS v4.2.0 in favor of `inset-s-*` utilities.
         * @see https://github.com/tailwindlabs/tailwindcss/pull/19613
         */
        start: pe()
      }],
      /**
       * Inset Inline End
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       * @todo class group will be renamed to `inset-e` in next major release
       */
      end: [{
        "inset-e": pe(),
        /**
         * @deprecated since Tailwind CSS v4.2.0 in favor of `inset-e-*` utilities.
         * @see https://github.com/tailwindlabs/tailwindcss/pull/19613
         */
        end: pe()
      }],
      /**
       * Inset Block Start
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-bs": [{
        "inset-bs": pe()
      }],
      /**
       * Inset Block End
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      "inset-be": [{
        "inset-be": pe()
      }],
      /**
       * Top
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      top: [{
        top: pe()
      }],
      /**
       * Right
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      right: [{
        right: pe()
      }],
      /**
       * Bottom
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      bottom: [{
        bottom: pe()
      }],
      /**
       * Left
       * @see https://tailwindcss.com/docs/top-right-bottom-left
       */
      left: [{
        left: pe()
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
        z: [Ml, "auto", ke, De]
      }],
      // ------------------------
      // --- Flexbox and Grid ---
      // ------------------------
      /**
       * Flex Basis
       * @see https://tailwindcss.com/docs/flex-basis
       */
      basis: [{
        basis: [bi, "full", "auto", m, ...G()]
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
        flex: [pt, bi, "auto", "initial", "none", ke, De]
      }],
      /**
       * Flex Grow
       * @see https://tailwindcss.com/docs/flex-grow
       */
      grow: [{
        grow: ["", pt, ke, De]
      }],
      /**
       * Flex Shrink
       * @see https://tailwindcss.com/docs/flex-shrink
       */
      shrink: [{
        shrink: ["", pt, ke, De]
      }],
      /**
       * Order
       * @see https://tailwindcss.com/docs/order
       */
      order: [{
        order: [Ml, "first", "last", "none", ke, De]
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
        col: ee()
      }],
      /**
       * Grid Column Start
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-start": [{
        "col-start": F()
      }],
      /**
       * Grid Column End
       * @see https://tailwindcss.com/docs/grid-column
       */
      "col-end": [{
        "col-end": F()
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
        row: ee()
      }],
      /**
       * Grid Row Start
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-start": [{
        "row-start": F()
      }],
      /**
       * Grid Row End
       * @see https://tailwindcss.com/docs/grid-row
       */
      "row-end": [{
        "row-end": F()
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
        "auto-cols": P()
      }],
      /**
       * Grid Auto Rows
       * @see https://tailwindcss.com/docs/grid-auto-rows
       */
      "auto-rows": [{
        "auto-rows": P()
      }],
      /**
       * Gap
       * @see https://tailwindcss.com/docs/gap
       */
      gap: [{
        gap: G()
      }],
      /**
       * Gap X
       * @see https://tailwindcss.com/docs/gap
       */
      "gap-x": [{
        "gap-x": G()
      }],
      /**
       * Gap Y
       * @see https://tailwindcss.com/docs/gap
       */
      "gap-y": [{
        "gap-y": G()
      }],
      /**
       * Justify Content
       * @see https://tailwindcss.com/docs/justify-content
       */
      "justify-content": [{
        justify: [...V(), "normal"]
      }],
      /**
       * Justify Items
       * @see https://tailwindcss.com/docs/justify-items
       */
      "justify-items": [{
        "justify-items": [...ne(), "normal"]
      }],
      /**
       * Justify Self
       * @see https://tailwindcss.com/docs/justify-self
       */
      "justify-self": [{
        "justify-self": ["auto", ...ne()]
      }],
      /**
       * Align Content
       * @see https://tailwindcss.com/docs/align-content
       */
      "align-content": [{
        content: ["normal", ...V()]
      }],
      /**
       * Align Items
       * @see https://tailwindcss.com/docs/align-items
       */
      "align-items": [{
        items: [...ne(), {
          baseline: ["", "last"]
        }]
      }],
      /**
       * Align Self
       * @see https://tailwindcss.com/docs/align-self
       */
      "align-self": [{
        self: ["auto", ...ne(), {
          baseline: ["", "last"]
        }]
      }],
      /**
       * Place Content
       * @see https://tailwindcss.com/docs/place-content
       */
      "place-content": [{
        "place-content": V()
      }],
      /**
       * Place Items
       * @see https://tailwindcss.com/docs/place-items
       */
      "place-items": [{
        "place-items": [...ne(), "baseline"]
      }],
      /**
       * Place Self
       * @see https://tailwindcss.com/docs/place-self
       */
      "place-self": [{
        "place-self": ["auto", ...ne()]
      }],
      // Spacing
      /**
       * Padding
       * @see https://tailwindcss.com/docs/padding
       */
      p: [{
        p: G()
      }],
      /**
       * Padding Inline
       * @see https://tailwindcss.com/docs/padding
       */
      px: [{
        px: G()
      }],
      /**
       * Padding Block
       * @see https://tailwindcss.com/docs/padding
       */
      py: [{
        py: G()
      }],
      /**
       * Padding Inline Start
       * @see https://tailwindcss.com/docs/padding
       */
      ps: [{
        ps: G()
      }],
      /**
       * Padding Inline End
       * @see https://tailwindcss.com/docs/padding
       */
      pe: [{
        pe: G()
      }],
      /**
       * Padding Block Start
       * @see https://tailwindcss.com/docs/padding
       */
      pbs: [{
        pbs: G()
      }],
      /**
       * Padding Block End
       * @see https://tailwindcss.com/docs/padding
       */
      pbe: [{
        pbe: G()
      }],
      /**
       * Padding Top
       * @see https://tailwindcss.com/docs/padding
       */
      pt: [{
        pt: G()
      }],
      /**
       * Padding Right
       * @see https://tailwindcss.com/docs/padding
       */
      pr: [{
        pr: G()
      }],
      /**
       * Padding Bottom
       * @see https://tailwindcss.com/docs/padding
       */
      pb: [{
        pb: G()
      }],
      /**
       * Padding Left
       * @see https://tailwindcss.com/docs/padding
       */
      pl: [{
        pl: G()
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
        "space-x": G()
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
        "space-y": G()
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
        size: Y()
      }],
      /**
       * Inline Size
       * @see https://tailwindcss.com/docs/inline-size
       */
      "inline-size": [{
        inline: ["auto", ...ae()]
      }],
      /**
       * Min-Inline Size
       * @see https://tailwindcss.com/docs/min-inline-size
       */
      "min-inline-size": [{
        "min-inline": ["auto", ...ae()]
      }],
      /**
       * Max-Inline Size
       * @see https://tailwindcss.com/docs/max-inline-size
       */
      "max-inline-size": [{
        "max-inline": ["none", ...ae()]
      }],
      /**
       * Block Size
       * @see https://tailwindcss.com/docs/block-size
       */
      "block-size": [{
        block: ["auto", ...oe()]
      }],
      /**
       * Min-Block Size
       * @see https://tailwindcss.com/docs/min-block-size
       */
      "min-block-size": [{
        "min-block": ["auto", ...oe()]
      }],
      /**
       * Max-Block Size
       * @see https://tailwindcss.com/docs/max-block-size
       */
      "max-block-size": [{
        "max-block": ["none", ...oe()]
      }],
      /**
       * Width
       * @see https://tailwindcss.com/docs/width
       */
      w: [{
        w: [m, "screen", ...Y()]
      }],
      /**
       * Min-Width
       * @see https://tailwindcss.com/docs/min-width
       */
      "min-w": [{
        "min-w": [
          m,
          "screen",
          /** Deprecated. @see https://github.com/tailwindlabs/tailwindcss.com/issues/2027#issuecomment-2620152757 */
          "none",
          ...Y()
        ]
      }],
      /**
       * Max-Width
       * @see https://tailwindcss.com/docs/max-width
       */
      "max-w": [{
        "max-w": [
          m,
          "screen",
          "none",
          /** Deprecated since Tailwind CSS v4.0.0. @see https://github.com/tailwindlabs/tailwindcss.com/issues/2027#issuecomment-2620152757 */
          "prose",
          /** Deprecated since Tailwind CSS v4.0.0. @see https://github.com/tailwindlabs/tailwindcss.com/issues/2027#issuecomment-2620152757 */
          {
            screen: [d]
          },
          ...Y()
        ]
      }],
      /**
       * Height
       * @see https://tailwindcss.com/docs/height
       */
      h: [{
        h: ["screen", "lh", ...Y()]
      }],
      /**
       * Min-Height
       * @see https://tailwindcss.com/docs/min-height
       */
      "min-h": [{
        "min-h": ["screen", "lh", "none", ...Y()]
      }],
      /**
       * Max-Height
       * @see https://tailwindcss.com/docs/max-height
       */
      "max-h": [{
        "max-h": ["screen", "lh", "none", ...Y()]
      }],
      // ------------------
      // --- Typography ---
      // ------------------
      /**
       * Font Size
       * @see https://tailwindcss.com/docs/font-size
       */
      "font-size": [{
        text: ["base", s, Vo, Ii]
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
        font: [u, Y3, B3]
      }],
      /**
       * Font Stretch
       * @see https://tailwindcss.com/docs/font-stretch
       */
      "font-stretch": [{
        "font-stretch": ["ultra-condensed", "extra-condensed", "condensed", "semi-condensed", "normal", "semi-expanded", "expanded", "extra-expanded", "ultra-expanded", qd, ke, De]
      }],
      /**
       * Font Family
       * @see https://tailwindcss.com/docs/font-family
       */
      "font-family": [{
        font: [q3, L3, i]
      }],
      /**
       * Font Feature Settings
       * @see https://tailwindcss.com/docs/font-feature-settings
       */
      "font-features": [{
        "font-features": [ke, De]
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
        tracking: [c, ke, De]
      }],
      /**
       * Line Clamp
       * @see https://tailwindcss.com/docs/line-clamp
       */
      "line-clamp": [{
        "line-clamp": [pt, "none", ke, De]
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
          ...G()
        ]
      }],
      /**
       * List Style Image
       * @see https://tailwindcss.com/docs/list-style-image
       */
      "list-image": [{
        "list-image": ["none", ke, De]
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
        list: ["disc", "decimal", "none", ke, De]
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
        placeholder: re()
      }],
      /**
       * Text Color
       * @see https://tailwindcss.com/docs/text-color
       */
      "text-color": [{
        text: re()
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
        decoration: [...me(), "wavy"]
      }],
      /**
       * Text Decoration Thickness
       * @see https://tailwindcss.com/docs/text-decoration-thickness
       */
      "text-decoration-thickness": [{
        decoration: [pt, "from-font", "auto", Vo, Uv, Ii]
      }],
      /**
       * Text Decoration Color
       * @see https://tailwindcss.com/docs/text-decoration-color
       */
      "text-decoration-color": [{
        decoration: re()
      }],
      /**
       * Text Underline Offset
       * @see https://tailwindcss.com/docs/text-underline-offset
       */
      "underline-offset": [{
        "underline-offset": [pt, "auto", ke, De]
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
        indent: G()
      }],
      /**
       * Tab Size
       * @see https://tailwindcss.com/docs/tab-size
       */
      "tab-size": [{
        tab: [Ml, ke, De]
      }],
      /**
       * Vertical Alignment
       * @see https://tailwindcss.com/docs/vertical-align
       */
      "vertical-align": [{
        align: ["baseline", "top", "middle", "bottom", "text-top", "text-bottom", "sub", "super", ke, De]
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
        content: ["none", ke, De]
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
        bg: Qe()
      }],
      /**
       * Background Repeat
       * @see https://tailwindcss.com/docs/background-repeat
       */
      "bg-repeat": [{
        bg: Ze()
      }],
      /**
       * Background Size
       * @see https://tailwindcss.com/docs/background-size
       */
      "bg-size": [{
        bg: Se()
      }],
      /**
       * Background Image
       * @see https://tailwindcss.com/docs/background-image
       */
      "bg-image": [{
        bg: ["none", {
          linear: [{
            to: ["t", "tr", "r", "br", "b", "bl", "l", "tl"]
          }, Ml, ke, De],
          radial: ["", ke, De],
          conic: ["", Ml, ke, De]
        }, X3, H3]
      }],
      /**
       * Background Color
       * @see https://tailwindcss.com/docs/background-color
       */
      "bg-color": [{
        bg: re()
      }],
      /**
       * Gradient Color Stops From Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-from-pos": [{
        from: T()
      }],
      /**
       * Gradient Color Stops Via Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-via-pos": [{
        via: T()
      }],
      /**
       * Gradient Color Stops To Position
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-to-pos": [{
        to: T()
      }],
      /**
       * Gradient Color Stops From
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-from": [{
        from: re()
      }],
      /**
       * Gradient Color Stops Via
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-via": [{
        via: re()
      }],
      /**
       * Gradient Color Stops To
       * @see https://tailwindcss.com/docs/gradient-color-stops
       */
      "gradient-to": [{
        to: re()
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
        border: N()
      }],
      /**
       * Border Width Inline
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-x": [{
        "border-x": N()
      }],
      /**
       * Border Width Block
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-y": [{
        "border-y": N()
      }],
      /**
       * Border Width Inline Start
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-s": [{
        "border-s": N()
      }],
      /**
       * Border Width Inline End
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-e": [{
        "border-e": N()
      }],
      /**
       * Border Width Block Start
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-bs": [{
        "border-bs": N()
      }],
      /**
       * Border Width Block End
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-be": [{
        "border-be": N()
      }],
      /**
       * Border Width Top
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-t": [{
        "border-t": N()
      }],
      /**
       * Border Width Right
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-r": [{
        "border-r": N()
      }],
      /**
       * Border Width Bottom
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-b": [{
        "border-b": N()
      }],
      /**
       * Border Width Left
       * @see https://tailwindcss.com/docs/border-width
       */
      "border-w-l": [{
        "border-l": N()
      }],
      /**
       * Divide Width X
       * @see https://tailwindcss.com/docs/border-width#between-children
       */
      "divide-x": [{
        "divide-x": N()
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
        "divide-y": N()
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
        border: [...me(), "hidden", "none"]
      }],
      /**
       * Divide Style
       * @see https://tailwindcss.com/docs/border-style#setting-the-divider-style
       */
      "divide-style": [{
        divide: [...me(), "hidden", "none"]
      }],
      /**
       * Border Color
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color": [{
        border: re()
      }],
      /**
       * Border Color Inline
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-x": [{
        "border-x": re()
      }],
      /**
       * Border Color Block
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-y": [{
        "border-y": re()
      }],
      /**
       * Border Color Inline Start
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-s": [{
        "border-s": re()
      }],
      /**
       * Border Color Inline End
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-e": [{
        "border-e": re()
      }],
      /**
       * Border Color Block Start
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-bs": [{
        "border-bs": re()
      }],
      /**
       * Border Color Block End
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-be": [{
        "border-be": re()
      }],
      /**
       * Border Color Top
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-t": [{
        "border-t": re()
      }],
      /**
       * Border Color Right
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-r": [{
        "border-r": re()
      }],
      /**
       * Border Color Bottom
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-b": [{
        "border-b": re()
      }],
      /**
       * Border Color Left
       * @see https://tailwindcss.com/docs/border-color
       */
      "border-color-l": [{
        "border-l": re()
      }],
      /**
       * Divide Color
       * @see https://tailwindcss.com/docs/divide-color
       */
      "divide-color": [{
        divide: re()
      }],
      /**
       * Outline Style
       * @see https://tailwindcss.com/docs/outline-style
       */
      "outline-style": [{
        outline: [...me(), "none", "hidden"]
      }],
      /**
       * Outline Offset
       * @see https://tailwindcss.com/docs/outline-offset
       */
      "outline-offset": [{
        "outline-offset": [pt, ke, De]
      }],
      /**
       * Outline Width
       * @see https://tailwindcss.com/docs/outline-width
       */
      "outline-w": [{
        outline: ["", pt, Vo, Ii]
      }],
      /**
       * Outline Color
       * @see https://tailwindcss.com/docs/outline-color
       */
      "outline-color": [{
        outline: re()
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
          b,
          _u,
          Ou
        ]
      }],
      /**
       * Box Shadow Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-shadow-color
       */
      "shadow-color": [{
        shadow: re()
      }],
      /**
       * Inset Box Shadow
       * @see https://tailwindcss.com/docs/box-shadow#adding-an-inset-shadow
       */
      "inset-shadow": [{
        "inset-shadow": ["none", v, _u, Ou]
      }],
      /**
       * Inset Box Shadow Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-inset-shadow-color
       */
      "inset-shadow-color": [{
        "inset-shadow": re()
      }],
      /**
       * Ring Width
       * @see https://tailwindcss.com/docs/box-shadow#adding-a-ring
       */
      "ring-w": [{
        ring: N()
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
        ring: re()
      }],
      /**
       * Ring Offset Width
       * @see https://v3.tailwindcss.com/docs/ring-offset-width
       * @deprecated since Tailwind CSS v4.0.0
       * @see https://github.com/tailwindlabs/tailwindcss/blob/v4.0.0/packages/tailwindcss/src/utilities.ts#L4158
       */
      "ring-offset-w": [{
        "ring-offset": [pt, Ii]
      }],
      /**
       * Ring Offset Color
       * @see https://v3.tailwindcss.com/docs/ring-offset-color
       * @deprecated since Tailwind CSS v4.0.0
       * @see https://github.com/tailwindlabs/tailwindcss/blob/v4.0.0/packages/tailwindcss/src/utilities.ts#L4158
       */
      "ring-offset-color": [{
        "ring-offset": re()
      }],
      /**
       * Inset Ring Width
       * @see https://tailwindcss.com/docs/box-shadow#adding-an-inset-ring
       */
      "inset-ring-w": [{
        "inset-ring": N()
      }],
      /**
       * Inset Ring Color
       * @see https://tailwindcss.com/docs/box-shadow#setting-the-inset-ring-color
       */
      "inset-ring-color": [{
        "inset-ring": re()
      }],
      /**
       * Text Shadow
       * @see https://tailwindcss.com/docs/text-shadow
       */
      "text-shadow": [{
        "text-shadow": ["none", w, _u, Ou]
      }],
      /**
       * Text Shadow Color
       * @see https://tailwindcss.com/docs/text-shadow#setting-the-shadow-color
       */
      "text-shadow-color": [{
        "text-shadow": re()
      }],
      /**
       * Opacity
       * @see https://tailwindcss.com/docs/opacity
       */
      opacity: [{
        opacity: [pt, ke, De]
      }],
      /**
       * Mix Blend Mode
       * @see https://tailwindcss.com/docs/mix-blend-mode
       */
      "mix-blend": [{
        "mix-blend": [...Me(), "plus-darker", "plus-lighter"]
      }],
      /**
       * Background Blend Mode
       * @see https://tailwindcss.com/docs/background-blend-mode
       */
      "bg-blend": [{
        "bg-blend": Me()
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
        "mask-linear": [pt, ke, De]
      }],
      "mask-image-linear-from-pos": [{
        "mask-linear-from": Te()
      }],
      "mask-image-linear-to-pos": [{
        "mask-linear-to": Te()
      }],
      "mask-image-linear-from-color": [{
        "mask-linear-from": re()
      }],
      "mask-image-linear-to-color": [{
        "mask-linear-to": re()
      }],
      "mask-image-t-from-pos": [{
        "mask-t-from": Te()
      }],
      "mask-image-t-to-pos": [{
        "mask-t-to": Te()
      }],
      "mask-image-t-from-color": [{
        "mask-t-from": re()
      }],
      "mask-image-t-to-color": [{
        "mask-t-to": re()
      }],
      "mask-image-r-from-pos": [{
        "mask-r-from": Te()
      }],
      "mask-image-r-to-pos": [{
        "mask-r-to": Te()
      }],
      "mask-image-r-from-color": [{
        "mask-r-from": re()
      }],
      "mask-image-r-to-color": [{
        "mask-r-to": re()
      }],
      "mask-image-b-from-pos": [{
        "mask-b-from": Te()
      }],
      "mask-image-b-to-pos": [{
        "mask-b-to": Te()
      }],
      "mask-image-b-from-color": [{
        "mask-b-from": re()
      }],
      "mask-image-b-to-color": [{
        "mask-b-to": re()
      }],
      "mask-image-l-from-pos": [{
        "mask-l-from": Te()
      }],
      "mask-image-l-to-pos": [{
        "mask-l-to": Te()
      }],
      "mask-image-l-from-color": [{
        "mask-l-from": re()
      }],
      "mask-image-l-to-color": [{
        "mask-l-to": re()
      }],
      "mask-image-x-from-pos": [{
        "mask-x-from": Te()
      }],
      "mask-image-x-to-pos": [{
        "mask-x-to": Te()
      }],
      "mask-image-x-from-color": [{
        "mask-x-from": re()
      }],
      "mask-image-x-to-color": [{
        "mask-x-to": re()
      }],
      "mask-image-y-from-pos": [{
        "mask-y-from": Te()
      }],
      "mask-image-y-to-pos": [{
        "mask-y-to": Te()
      }],
      "mask-image-y-from-color": [{
        "mask-y-from": re()
      }],
      "mask-image-y-to-color": [{
        "mask-y-to": re()
      }],
      "mask-image-radial": [{
        "mask-radial": [ke, De]
      }],
      "mask-image-radial-from-pos": [{
        "mask-radial-from": Te()
      }],
      "mask-image-radial-to-pos": [{
        "mask-radial-to": Te()
      }],
      "mask-image-radial-from-color": [{
        "mask-radial-from": re()
      }],
      "mask-image-radial-to-color": [{
        "mask-radial-to": re()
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
        "mask-radial-at": U()
      }],
      "mask-image-conic-pos": [{
        "mask-conic": [pt, ke, De]
      }],
      "mask-image-conic-from-pos": [{
        "mask-conic-from": Te()
      }],
      "mask-image-conic-to-pos": [{
        "mask-conic-to": Te()
      }],
      "mask-image-conic-from-color": [{
        "mask-conic-from": re()
      }],
      "mask-image-conic-to-color": [{
        "mask-conic-to": re()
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
        mask: Qe()
      }],
      /**
       * Mask Repeat
       * @see https://tailwindcss.com/docs/mask-repeat
       */
      "mask-repeat": [{
        mask: Ze()
      }],
      /**
       * Mask Size
       * @see https://tailwindcss.com/docs/mask-size
       */
      "mask-size": [{
        mask: Se()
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
        mask: ["none", ke, De]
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
          ke,
          De
        ]
      }],
      /**
       * Blur
       * @see https://tailwindcss.com/docs/blur
       */
      blur: [{
        blur: Ne()
      }],
      /**
       * Brightness
       * @see https://tailwindcss.com/docs/brightness
       */
      brightness: [{
        brightness: [pt, ke, De]
      }],
      /**
       * Contrast
       * @see https://tailwindcss.com/docs/contrast
       */
      contrast: [{
        contrast: [pt, ke, De]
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
          z,
          _u,
          Ou
        ]
      }],
      /**
       * Drop Shadow Color
       * @see https://tailwindcss.com/docs/filter-drop-shadow#setting-the-shadow-color
       */
      "drop-shadow-color": [{
        "drop-shadow": re()
      }],
      /**
       * Grayscale
       * @see https://tailwindcss.com/docs/grayscale
       */
      grayscale: [{
        grayscale: ["", pt, ke, De]
      }],
      /**
       * Hue Rotate
       * @see https://tailwindcss.com/docs/hue-rotate
       */
      "hue-rotate": [{
        "hue-rotate": [pt, ke, De]
      }],
      /**
       * Invert
       * @see https://tailwindcss.com/docs/invert
       */
      invert: [{
        invert: ["", pt, ke, De]
      }],
      /**
       * Saturate
       * @see https://tailwindcss.com/docs/saturate
       */
      saturate: [{
        saturate: [pt, ke, De]
      }],
      /**
       * Sepia
       * @see https://tailwindcss.com/docs/sepia
       */
      sepia: [{
        sepia: ["", pt, ke, De]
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
          ke,
          De
        ]
      }],
      /**
       * Backdrop Blur
       * @see https://tailwindcss.com/docs/backdrop-blur
       */
      "backdrop-blur": [{
        "backdrop-blur": Ne()
      }],
      /**
       * Backdrop Brightness
       * @see https://tailwindcss.com/docs/backdrop-brightness
       */
      "backdrop-brightness": [{
        "backdrop-brightness": [pt, ke, De]
      }],
      /**
       * Backdrop Contrast
       * @see https://tailwindcss.com/docs/backdrop-contrast
       */
      "backdrop-contrast": [{
        "backdrop-contrast": [pt, ke, De]
      }],
      /**
       * Backdrop Grayscale
       * @see https://tailwindcss.com/docs/backdrop-grayscale
       */
      "backdrop-grayscale": [{
        "backdrop-grayscale": ["", pt, ke, De]
      }],
      /**
       * Backdrop Hue Rotate
       * @see https://tailwindcss.com/docs/backdrop-hue-rotate
       */
      "backdrop-hue-rotate": [{
        "backdrop-hue-rotate": [pt, ke, De]
      }],
      /**
       * Backdrop Invert
       * @see https://tailwindcss.com/docs/backdrop-invert
       */
      "backdrop-invert": [{
        "backdrop-invert": ["", pt, ke, De]
      }],
      /**
       * Backdrop Opacity
       * @see https://tailwindcss.com/docs/backdrop-opacity
       */
      "backdrop-opacity": [{
        "backdrop-opacity": [pt, ke, De]
      }],
      /**
       * Backdrop Saturate
       * @see https://tailwindcss.com/docs/backdrop-saturate
       */
      "backdrop-saturate": [{
        "backdrop-saturate": [pt, ke, De]
      }],
      /**
       * Backdrop Sepia
       * @see https://tailwindcss.com/docs/backdrop-sepia
       */
      "backdrop-sepia": [{
        "backdrop-sepia": ["", pt, ke, De]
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
        "border-spacing": G()
      }],
      /**
       * Border Spacing X
       * @see https://tailwindcss.com/docs/border-spacing
       */
      "border-spacing-x": [{
        "border-spacing-x": G()
      }],
      /**
       * Border Spacing Y
       * @see https://tailwindcss.com/docs/border-spacing
       */
      "border-spacing-y": [{
        "border-spacing-y": G()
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
        transition: ["", "all", "colors", "opacity", "shadow", "transform", "none", ke, De]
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
        duration: [pt, "initial", ke, De]
      }],
      /**
       * Transition Timing Function
       * @see https://tailwindcss.com/docs/transition-timing-function
       */
      ease: [{
        ease: ["linear", "initial", _, ke, De]
      }],
      /**
       * Transition Delay
       * @see https://tailwindcss.com/docs/transition-delay
       */
      delay: [{
        delay: [pt, ke, De]
      }],
      /**
       * Animation
       * @see https://tailwindcss.com/docs/animation
       */
      animate: [{
        animate: ["none", M, ke, De]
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
        perspective: [C, ke, De]
      }],
      /**
       * Perspective Origin
       * @see https://tailwindcss.com/docs/perspective-origin
       */
      "perspective-origin": [{
        "perspective-origin": U()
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
        scale: Re()
      }],
      /**
       * Scale X
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-x": [{
        "scale-x": Re()
      }],
      /**
       * Scale Y
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-y": [{
        "scale-y": Re()
      }],
      /**
       * Scale Z
       * @see https://tailwindcss.com/docs/scale
       */
      "scale-z": [{
        "scale-z": Re()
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
        skew: At()
      }],
      /**
       * Skew X
       * @see https://tailwindcss.com/docs/skew
       */
      "skew-x": [{
        "skew-x": At()
      }],
      /**
       * Skew Y
       * @see https://tailwindcss.com/docs/skew
       */
      "skew-y": [{
        "skew-y": At()
      }],
      /**
       * Transform
       * @see https://tailwindcss.com/docs/transform
       */
      transform: [{
        transform: [ke, De, "", "none", "gpu", "cpu"]
      }],
      /**
       * Transform Origin
       * @see https://tailwindcss.com/docs/transform-origin
       */
      "transform-origin": [{
        origin: U()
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
        translate: fe()
      }],
      /**
       * Translate X
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-x": [{
        "translate-x": fe()
      }],
      /**
       * Translate Y
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-y": [{
        "translate-y": fe()
      }],
      /**
       * Translate Z
       * @see https://tailwindcss.com/docs/translate
       */
      "translate-z": [{
        "translate-z": fe()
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
        zoom: [Ml, ke, De]
      }],
      // ---------------------
      // --- Interactivity ---
      // ---------------------
      /**
       * Accent Color
       * @see https://tailwindcss.com/docs/accent-color
       */
      accent: [{
        accent: re()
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
        caret: re()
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
        cursor: ["auto", "default", "pointer", "wait", "text", "move", "help", "not-allowed", "none", "context-menu", "progress", "cell", "crosshair", "vertical-text", "alias", "copy", "no-drop", "grab", "grabbing", "all-scroll", "col-resize", "row-resize", "n-resize", "e-resize", "s-resize", "w-resize", "ne-resize", "nw-resize", "se-resize", "sw-resize", "ew-resize", "ns-resize", "nesw-resize", "nwse-resize", "zoom-in", "zoom-out", ke, De]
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
        "scrollbar-thumb": re()
      }],
      /**
       * Scrollbar Track Color
       * @see https://tailwindcss.com/docs/scrollbar-color
       */
      "scrollbar-track-color": [{
        "scrollbar-track": re()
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
        "scroll-m": G()
      }],
      /**
       * Scroll Margin Inline
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mx": [{
        "scroll-mx": G()
      }],
      /**
       * Scroll Margin Block
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-my": [{
        "scroll-my": G()
      }],
      /**
       * Scroll Margin Inline Start
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-ms": [{
        "scroll-ms": G()
      }],
      /**
       * Scroll Margin Inline End
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-me": [{
        "scroll-me": G()
      }],
      /**
       * Scroll Margin Block Start
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mbs": [{
        "scroll-mbs": G()
      }],
      /**
       * Scroll Margin Block End
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mbe": [{
        "scroll-mbe": G()
      }],
      /**
       * Scroll Margin Top
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mt": [{
        "scroll-mt": G()
      }],
      /**
       * Scroll Margin Right
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mr": [{
        "scroll-mr": G()
      }],
      /**
       * Scroll Margin Bottom
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-mb": [{
        "scroll-mb": G()
      }],
      /**
       * Scroll Margin Left
       * @see https://tailwindcss.com/docs/scroll-margin
       */
      "scroll-ml": [{
        "scroll-ml": G()
      }],
      /**
       * Scroll Padding
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-p": [{
        "scroll-p": G()
      }],
      /**
       * Scroll Padding Inline
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-px": [{
        "scroll-px": G()
      }],
      /**
       * Scroll Padding Block
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-py": [{
        "scroll-py": G()
      }],
      /**
       * Scroll Padding Inline Start
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-ps": [{
        "scroll-ps": G()
      }],
      /**
       * Scroll Padding Inline End
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pe": [{
        "scroll-pe": G()
      }],
      /**
       * Scroll Padding Block Start
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pbs": [{
        "scroll-pbs": G()
      }],
      /**
       * Scroll Padding Block End
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pbe": [{
        "scroll-pbe": G()
      }],
      /**
       * Scroll Padding Top
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pt": [{
        "scroll-pt": G()
      }],
      /**
       * Scroll Padding Right
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pr": [{
        "scroll-pr": G()
      }],
      /**
       * Scroll Padding Bottom
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pb": [{
        "scroll-pb": G()
      }],
      /**
       * Scroll Padding Left
       * @see https://tailwindcss.com/docs/scroll-padding
       */
      "scroll-pl": [{
        "scroll-pl": G()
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
        "will-change": ["auto", "scroll", "contents", "transform", ke, De]
      }],
      // -----------
      // --- SVG ---
      // -----------
      /**
       * Fill
       * @see https://tailwindcss.com/docs/fill
       */
      fill: [{
        fill: ["none", ...re()]
      }],
      /**
       * Stroke Width
       * @see https://tailwindcss.com/docs/stroke-width
       */
      "stroke-w": [{
        stroke: [pt, Vo, Ii, k3]
      }],
      /**
       * Stroke
       * @see https://tailwindcss.com/docs/stroke
       */
      stroke: [{
        stroke: ["none", ...re()]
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
}, Q3 = /* @__PURE__ */ v3(V3);
function Z3(...a) {
  return Q3(WM(a));
}
function mb({
  children: a,
  className: i,
  contentClassName: s,
  radius: u = 999,
  bevelDepth: c = 14,
  scale: f = 48,
  aberration: d = 4,
  frost: m = 0.4,
  tint: g = 0.12,
  style: p,
  ...b
}) {
  const v = ge.useId().replace(/:/g, ""), w = ge.useRef(null), z = ge.useRef(null), [R, C] = ge.useState({ w: 0, h: 0 }), [E, _] = ge.useState(
    null
  ), [M, B] = ge.useState("pending");
  ge.useEffect(() => {
    W3() ? B("opaque") : (J3() || !K3()) && B("simple");
  }, []), ge.useEffect(() => {
    const U = w.current;
    if (!U || M !== "pending") return;
    const te = new ResizeObserver(([J]) => {
      var ee;
      if (!J) return;
      const G = (ee = J.borderBoxSize) == null ? void 0 : ee[0], pe = (G == null ? void 0 : G.inlineSize) ?? J.contentRect.width, Ee = (G == null ? void 0 : G.blockSize) ?? J.contentRect.height;
      C({
        w: Math.max(1, Math.round(pe)),
        h: Math.max(1, Math.round(Ee))
      });
    });
    return te.observe(U), () => te.disconnect();
  }, [M]), ge.useEffect(() => {
    if (M !== "pending" || R.w <= 1 || R.h <= 1) return;
    let U = !1;
    return (async () => {
      const te = await tT({
        width: R.w,
        height: R.h,
        radius: Math.min(u, R.w / 2, R.h / 2),
        bevelDepth: Math.min(c, Math.min(R.w, R.h) / 2),
        dpr: Math.min(window.devicePixelRatio || 1, 2)
      });
      if (await new Promise((G) => {
        const pe = new Image();
        pe.onload = pe.onerror = () => G(), pe.src = te;
      }), U) {
        URL.revokeObjectURL(te);
        return;
      }
      z.current && URL.revokeObjectURL(z.current), z.current = te;
      const J = `lg-${v}-${R.w}x${R.h}-${Date.now().toString(36)}`;
      _({
        id: J,
        svg: nT({
          id: J,
          mapUrl: te,
          width: R.w,
          height: R.h,
          scale: f,
          aberration: d,
          frost: m
        })
      });
    })(), () => {
      U = !0;
    };
  }, [M, R.w, R.h, u, c, f, d, m, v]), ge.useEffect(
    () => () => {
      z.current && URL.revokeObjectURL(z.current);
    },
    []
  );
  const D = M === "opaque" ? "none" : M === "simple" ? "blur(20px) saturate(1.4)" : E ? `url(#${E.id}) blur(0.5px) saturate(1.85) brightness(1.02)` : "blur(10px) saturate(1.6) brightness(1.04)";
  return /* @__PURE__ */ le.jsxs(
    "div",
    {
      ref: w,
      "data-refract": M === "pending" && E ? "true" : "false",
      className: Z3(
        "relative overflow-hidden",
        M === "simple" && "bg-white/70 dark:bg-neutral-900/60",
        M === "opaque" && "bg-white dark:bg-neutral-900",
        i
      ),
      style: {
        borderRadius: u,
        backgroundColor: M === "pending" ? `rgb(255 255 255 / ${g})` : void 0,
        backdropFilter: D,
        WebkitBackdropFilter: D,
        ...p
      },
      ...b,
      children: [
        E ? /* @__PURE__ */ le.jsx(
          "span",
          {
            "aria-hidden": !0,
            className: "pointer-events-none absolute size-0 overflow-hidden",
            dangerouslySetInnerHTML: { __html: E.svg }
          },
          E.id
        ) : null,
        s ? /* @__PURE__ */ le.jsx("div", { className: s, children: a }) : a
      ]
    }
  );
}
function K3() {
  return typeof CSS > "u" || !CSS.supports ? !1 : CSS.supports("backdrop-filter", "url(#x)") || CSS.supports("-webkit-backdrop-filter", "url(#x)");
}
function W3() {
  return typeof window > "u" || !window.matchMedia ? !1 : window.matchMedia("(prefers-reduced-transparency: reduce)").matches;
}
function J3() {
  if (typeof navigator > "u") return !1;
  const a = navigator.userAgent;
  return /Safari/.test(a) && !/Chrome|Chromium|Edg|OPR/.test(a);
}
function Qo(a, i, s, u, c) {
  const f = Math.abs(a) - s + c, d = Math.abs(i) - u + c, m = Math.hypot(Math.max(f, 0), Math.max(d, 0));
  return Math.min(Math.max(f, d), 0) + m - c;
}
function $3(a) {
  const i = 1 - Math.min(1, Math.max(0, a)), s = (1 - i ** 4) ** 0.75;
  if (s < 1e-6) return 0;
  const u = Math.atan(Math.min(i ** 3 / s, 8)), c = Math.sin(u) / 1.5;
  return c >= 1 ? Math.sin(u) : Math.sin(u - Math.asin(c));
}
function I3(a) {
  const i = Math.max(1, Math.ceil(a)), s = new Float32Array(i + 1);
  for (let u = 1; u <= i; u++) s[u] = s[u - 1] + $3(u / i);
  return s;
}
function P3(a, i) {
  const s = a.length - 1;
  if (i <= 0) return a[0];
  if (i >= s) return a[s];
  const u = Math.floor(i), c = i - u;
  return a[u] * (1 - c) + a[u + 1] * c;
}
function eT(a) {
  const i = a.dpr ?? 1, s = a.gain ?? 1.35, u = a.light ?? { x: -0.55, y: -0.85 }, c = Math.hypot(u.x, u.y) || 1, f = u.x / c, d = u.y / c, m = Math.max(1, Math.round(a.width * i)), g = Math.max(1, Math.round(a.height * i)), p = m / 2, b = g / 2, v = Math.min(a.radius * i, p, b), w = Math.max(1, a.bevelDepth * i), z = I3(w), R = new Float32Array(m * g);
  for (let E = 0; E < g; E++) {
    const _ = E - b + 0.5;
    for (let M = 0; M < m; M++) {
      const B = Qo(M - p + 0.5, _, p, b, v);
      R[E * m + M] = B > 0 ? 0 : P3(z, Math.min(w, -B));
    }
  }
  const C = new Uint8ClampedArray(m * g * 4);
  for (let E = 0; E < g; E++) {
    const _ = E - b + 0.5;
    for (let M = 0; M < m; M++) {
      const B = M - p + 0.5, D = E * m + M << 2, U = Qo(B, _, p, b, v);
      if (U > 0) {
        C[D] = C[D + 1] = C[D + 2] = 128, C[D + 3] = 0;
        continue;
      }
      const te = Math.max(0, M - 1), J = Math.min(m - 1, M + 1), G = Math.max(0, E - 1), pe = Math.min(g - 1, E + 1), Ee = (R[E * m + J] - R[E * m + te]) / (J - te || 1), ee = (R[pe * m + M] - R[G * m + M]) / (pe - G || 1), F = Math.max(-1, Math.min(1, Ee * s)), P = Math.max(-1, Math.min(1, ee * s));
      let V = 0;
      if (U >= -w) {
        const ne = Qo(B + 1, _, p, b, v) - Qo(B - 1, _, p, b, v), L = Qo(B, _ + 1, p, b, v) - Qo(B, _ - 1, p, b, v), Y = Math.hypot(ne, L) || 1, ae = ne / Y * f + L / Y * d, oe = 1 - Math.min(1, -U / w);
        V = (Math.max(0, ae) + Math.max(0, -ae) * 0.35) * oe;
      }
      C[D] = 128 + F * 127, C[D + 1] = 128 + P * 127, C[D + 2] = Math.round(V * 255), C[D + 3] = 255;
    }
  }
  return { data: C, width: m, height: g };
}
async function tT(a) {
  const { data: i, width: s, height: u } = eT(a), c = document.createElement("canvas");
  c.width = s, c.height = u;
  const f = c.getContext("2d");
  if (!f) throw new Error("2d context unavailable");
  f.putImageData(new ImageData(i, s, u), 0, 0);
  const d = await new Promise(
    (m) => c.toBlob(m, "image/png")
  );
  if (!d) throw new Error("Failed to encode displacement map");
  return URL.createObjectURL(d);
}
function nT({
  id: a,
  mapUrl: i,
  width: s,
  height: u,
  scale: c,
  aberration: f,
  frost: d
}) {
  const m = Math.ceil(c + f + 4), g = m / Math.max(1, s) * 100, p = m / Math.max(1, u) * 100, b = `x="-${g.toFixed(3)}%" y="-${p.toFixed(3)}%" width="${(100 + 2 * g).toFixed(3)}%" height="${(100 + 2 * p).toFixed(3)}%"`, v = `<feImage href="${i}" xlink:href="${i}" x="0" y="0" width="${s}" height="${u}" result="map" preserveAspectRatio="none"/>`, w = (R, C) => `<feDisplacementMap in="SourceGraphic" in2="map" scale="${R}" xChannelSelector="R" yChannelSelector="G" result="${C}"/>`, z = f <= 0 ? `${w(c, "rgb")}` : `${w(c + f, "dispR")}
  <feColorMatrix in="dispR" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red"/>
  ${w(c, "dispG")}
  <feColorMatrix in="dispG" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="green"/>
  ${w(Math.max(0, c - f), "dispB")}
  <feColorMatrix in="dispB" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue"/>
  <feBlend in="red" in2="green" mode="screen" result="rg"/>
  <feBlend in="rg" in2="blue" mode="screen" result="rgb"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="0" height="0" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden"><filter id="${a}" color-interpolation-filters="sRGB" ${b}>
  ${v}
  ${z}
  <feGaussianBlur in="rgb" stdDeviation="${d}"/>
</filter></svg>`;
}
const gb = "bg-[#0A2454] text-white border border-white/22 hover:bg-[#0E2E69] transition-colors", Ch = "bg-[#071120]/82 text-white border border-[#B7C7E6]/24 hover:bg-[#0C1D38]/90 transition-colors", aT = "bg-[#071120]/75 text-[#B7C7E6] border border-[#B7C7E6]/18 hover:text-white hover:bg-[#0C1D38]/85 transition-colors", pb = {
  backgroundColor: "rgba(3, 9, 20, 0.58)",
  border: "1px solid rgba(183, 199, 230, 0.22)",
  boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 14px 36px rgba(0, 0, 0, 0.42)"
};
function as(a) {
  switch (a) {
    case "github":
      return /* @__PURE__ */ le.jsx("svg", { viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": "true", children: /* @__PURE__ */ le.jsx("path", { d: "M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" }) });
    case "download":
      return /* @__PURE__ */ le.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
        /* @__PURE__ */ le.jsx("path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }),
        /* @__PURE__ */ le.jsx("polyline", { points: "7 10 12 15 17 10" }),
        /* @__PURE__ */ le.jsx("line", { x1: "12", y1: "15", x2: "12", y2: "3" })
      ] });
    case "arrow-down":
      return /* @__PURE__ */ le.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
        /* @__PURE__ */ le.jsx("line", { x1: "12", y1: "5", x2: "12", y2: "19" }),
        /* @__PURE__ */ le.jsx("polyline", { points: "19 12 12 19 5 12" })
      ] });
    case "arrow-right":
      return /* @__PURE__ */ le.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
        /* @__PURE__ */ le.jsx("line", { x1: "5", y1: "12", x2: "19", y2: "12" }),
        /* @__PURE__ */ le.jsx("polyline", { points: "12 5 19 12 12 19" })
      ] });
    case "arrow-up-right":
      return /* @__PURE__ */ le.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
        /* @__PURE__ */ le.jsx("line", { x1: "7", y1: "17", x2: "17", y2: "7" }),
        /* @__PURE__ */ le.jsx("polyline", { points: "7 7 17 7 17 17" })
      ] });
    case "book":
      return /* @__PURE__ */ le.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
        /* @__PURE__ */ le.jsx("path", { d: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20" }),
        /* @__PURE__ */ le.jsx("path", { d: "M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" })
      ] });
    case "shield":
      return /* @__PURE__ */ le.jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ le.jsx("path", { d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" }) });
    case "home":
      return /* @__PURE__ */ le.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
        /* @__PURE__ */ le.jsx("path", { d: "m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }),
        /* @__PURE__ */ le.jsx("polyline", { points: "9 22 9 12 15 12 15 22" })
      ] });
    case "file-check":
      return /* @__PURE__ */ le.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
        /* @__PURE__ */ le.jsx("path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" }),
        /* @__PURE__ */ le.jsx("polyline", { points: "14 2 14 8 20 8" }),
        /* @__PURE__ */ le.jsx("path", { d: "m9 15 2 2 4-4" })
      ] });
    case "copy":
      return /* @__PURE__ */ le.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
        /* @__PURE__ */ le.jsx("rect", { x: "9", y: "9", width: "13", height: "13", rx: "2", ry: "2" }),
        /* @__PURE__ */ le.jsx("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" })
      ] });
    case "search":
      return /* @__PURE__ */ le.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
        /* @__PURE__ */ le.jsx("circle", { cx: "11", cy: "11", r: "8" }),
        /* @__PURE__ */ le.jsx("line", { x1: "21", y1: "21", x2: "16.65", y2: "16.65" })
      ] });
    case "chevron-up":
      return /* @__PURE__ */ le.jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ le.jsx("polyline", { points: "18 15 12 9 6 15" }) });
    case "menu":
      return /* @__PURE__ */ le.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
        /* @__PURE__ */ le.jsx("line", { x1: "3", y1: "6", x2: "21", y2: "6" }),
        /* @__PURE__ */ le.jsx("line", { x1: "3", y1: "12", x2: "21", y2: "12" }),
        /* @__PURE__ */ le.jsx("line", { x1: "3", y1: "18", x2: "21", y2: "18" })
      ] });
    case "close":
      return /* @__PURE__ */ le.jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
        /* @__PURE__ */ le.jsx("line", { x1: "18", y1: "6", x2: "6", y2: "18" }),
        /* @__PURE__ */ le.jsx("line", { x1: "6", y1: "6", x2: "18", y2: "18" })
      ] });
    default:
      return;
  }
}
async function lT(a) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText == "function")
    try {
      await navigator.clipboard.writeText(a);
      return;
    } catch {
    }
  const i = document.createElement("textarea");
  i.value = a, i.setAttribute("readonly", ""), i.style.position = "fixed", i.style.opacity = "0", document.body.appendChild(i), i.select();
  const s = document.execCommand("copy");
  if (document.body.removeChild(i), !s)
    throw new Error("Clipboard copy failed");
}
function iT({
  nodes: a,
  className: i,
  radius: s,
  bevelDepth: u,
  scale: c,
  aberration: f,
  frost: d,
  style: m,
  ariaLabel: g,
  ariaLive: p
}) {
  const b = ge.useRef(null);
  return ge.useLayoutEffect(() => {
    const v = b.current;
    v && a.forEach((w) => v.appendChild(w));
  }, [a]), /* @__PURE__ */ le.jsx(
    mb,
    {
      radius: s,
      bevelDepth: u,
      scale: c,
      aberration: f,
      frost: d,
      tint: 0.04,
      className: i,
      style: m,
      "aria-label": g,
      "aria-live": p,
      children: /* @__PURE__ */ le.jsx("div", { ref: b, style: { display: "contents" } })
    }
  );
}
function oT({ payload: a, label: i }) {
  const s = ge.useCallback(async () => {
    await lT(a);
  }, [a]);
  return /* @__PURE__ */ le.jsx(
    Rw,
    {
      size: "sm",
      material: "tinted",
      className: Ch,
      icon: as("copy"),
      pendingLabel: "Copying",
      successLabel: "Copied",
      errorLabel: "Retry",
      resetAfter: 1800,
      onAction: s,
      "aria-label": `Copy command: ${a}`,
      children: i
    }
  );
}
function rT() {
  const [a, i] = ge.useState("ble"), s = ge.useCallback((u) => {
    i(u), window.dispatchEvent(
      new CustomEvent("bitchat:transport-change", { detail: { transport: u } })
    );
  }, []);
  return /* @__PURE__ */ le.jsx(
    KM,
    {
      "aria-label": "Select transport path to inspect",
      size: "md",
      value: a,
      onValueChange: s,
      highlightClassName: "bg-[#0A2454]",
      className: "border border-[#B7C7E6]/22 bg-[#040A14]/90",
      options: [
        { value: "ble", label: "Bluetooth LE" },
        { value: "lan", label: "LAN / Wi-Fi" }
      ]
    }
  );
}
function sT({ options: a }) {
  var c;
  const [i, s] = ge.useState(((c = a[0]) == null ? void 0 : c.value) ?? "all"), u = ge.useCallback((f) => {
    s(f), window.dispatchEvent(
      new CustomEvent("bitchat:filter-change", { detail: { filter: f } })
    );
  }, []);
  return /* @__PURE__ */ le.jsx("div", { className: "bitchat-filter-glass-row", role: "group", "aria-label": "Filter packages by platform", children: a.map((f) => {
    const d = i === f.value;
    return /* @__PURE__ */ le.jsx(
      $u,
      {
        size: "sm",
        material: "tinted",
        "aria-pressed": d,
        className: d ? gb : aT,
        onClick: () => u(f.value),
        children: f.label
      },
      f.value
    );
  }) });
}
function uT({ placeholder: a }) {
  const [i, s] = ge.useState(""), u = ge.useCallback((c) => {
    s(c), window.dispatchEvent(
      new CustomEvent("bitchat:search-change", { detail: { query: c } })
    );
  }, []);
  return /* @__PURE__ */ le.jsx(
    vM,
    {
      size: "md",
      material: "tinted",
      value: i,
      onValueChange: u,
      placeholder: a,
      "aria-label": "Filter packages by filename, format, or SHA-256",
      clearLabel: "Clear package filter",
      start: as("search"),
      className: "w-full sm:w-80 bg-[#050D1B]/90 text-white border border-[#B7C7E6]/22",
      inputClassName: "text-white placeholder:text-[#7D93BA]"
    }
  );
}
function cT() {
  const [a, i] = ge.useState(!1), s = ge.useCallback((u) => {
    const c = document.querySelector(".mobile-nav");
    c && c.classList.toggle("open", u), i(u);
  }, []);
  return ge.useEffect(() => {
    const u = document.querySelector(".mobile-nav"), c = () => s(!1), f = (m) => {
      m.key === "Escape" && s(!1);
    }, d = u ? Array.from(u.querySelectorAll("a")) : [];
    return d.forEach((m) => m.addEventListener("click", c)), document.addEventListener("keydown", f), () => {
      d.forEach((m) => m.removeEventListener("click", c)), document.removeEventListener("keydown", f);
    };
  }, [s]), /* @__PURE__ */ le.jsx(
    $u,
    {
      size: "sm",
      material: "tinted",
      className: `${Ch} !px-2.5`,
      "aria-label": a ? "Close navigation menu" : "Open navigation menu",
      "aria-expanded": a,
      icon: as(a ? "close" : "menu"),
      onClick: () => s(!a)
    }
  );
}
function fT() {
  const [a, i] = ge.useState(!1);
  ge.useEffect(() => {
    const u = () => i(window.scrollY > 360);
    return u(), window.addEventListener("scroll", u, { passive: !0 }), () => window.removeEventListener("scroll", u);
  }, []);
  const s = ge.useCallback(() => {
    const u = typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: u ? "auto" : "smooth" });
  }, []);
  return a ? /* @__PURE__ */ le.jsx(
    mb,
    {
      radius: 999,
      bevelDepth: 10,
      scale: 24,
      aberration: 0,
      frost: 0.6,
      tint: 0.04,
      style: pb,
      className: "inline-flex",
      children: /* @__PURE__ */ le.jsx(
        $u,
        {
          size: "md",
          material: "tinted",
          pull: !1,
          className: "bg-transparent text-white !px-3",
          "aria-label": "Back to top",
          icon: as("chevron-up"),
          onClick: s
        }
      )
    }
  ) : null;
}
function dT() {
  const a = document.querySelector(".site-header .nav-inner");
  if (!a || a.dataset.glassMounted === "true") return;
  a.dataset.glassMounted = "true";
  const i = Array.from(a.childNodes), s = document.createElement("div");
  s.className = "nav-glass-wrapper", a.replaceWith(s), qv.flushSync(() => {
    Ai.createRoot(s).render(
      /* @__PURE__ */ le.jsx(
        iT,
        {
          nodes: i,
          className: "nav-inner nav-glass-bar",
          radius: 999,
          bevelDepth: 12,
          scale: 32,
          aberration: 0,
          frost: 0.8,
          style: pb
        }
      )
    );
  });
}
function hT() {
  Array.from(document.querySelectorAll("a[data-glass-btn]")).forEach((i) => {
    if (i.dataset.glassMounted === "true") return;
    i.dataset.glassMounted = "true";
    const s = i.getAttribute("href") || "#", u = i.getAttribute("target") || void 0, c = i.getAttribute("rel") || void 0, f = (i.textContent || "").trim(), d = i.dataset.glassVariant || "secondary", m = i.dataset.glassSize || "md", g = i.dataset.glassIcon || void 0, p = g === "arrow-right" || g === "arrow-down" || g === "arrow-up-right" ? "end" : "start", b = i.dataset.glassIconPos || p, v = i.getAttribute("aria-label") || void 0, w = i.dataset.glassFull === "true" ? "w-full" : "", z = d === "primary", R = document.createElement("span");
    R.className = w ? "bitchat-glass-slot bitchat-glass-slot--full" : "bitchat-glass-slot", i.replaceWith(R), Ai.createRoot(R).render(
      /* @__PURE__ */ le.jsx(ge.StrictMode, { children: /* @__PURE__ */ le.jsx(
        $u,
        {
          asChild: !0,
          size: m,
          material: "tinted",
          pull: m === "lg",
          className: `${z ? gb : Ch} ${w}`.trim(),
          icon: as(g),
          iconPosition: b,
          children: /* @__PURE__ */ le.jsx("a", { href: s, target: u, rel: c, "aria-label": v, children: f })
        }
      ) })
    );
  });
}
function mT() {
  Array.from(document.querySelectorAll("button[data-glass-copy]")).forEach((i) => {
    if (i.dataset.glassMounted === "true") return;
    i.dataset.glassMounted = "true";
    const s = i.dataset.glassCopy || "", u = (i.textContent || "Copy").trim(), c = document.createElement("span");
    c.className = "bitchat-glass-slot", i.replaceWith(c), Ai.createRoot(c).render(
      /* @__PURE__ */ le.jsx(ge.StrictMode, { children: /* @__PURE__ */ le.jsx(oT, { payload: s, label: u }) })
    );
  });
}
function gT() {
  const a = document.getElementById("bitchat-transport-tabs-root");
  !a || a.dataset.glassMounted === "true" || (a.dataset.glassMounted = "true", Ai.createRoot(a).render(
    /* @__PURE__ */ le.jsx(ge.StrictMode, { children: /* @__PURE__ */ le.jsx(rT, {}) })
  ));
}
function pT() {
  Array.from(document.querySelectorAll("[data-glass-filter-group]")).forEach((i) => {
    if (i.dataset.glassMounted === "true") return;
    i.dataset.glassMounted = "true";
    const s = Array.from(
      i.querySelectorAll("button[data-filter]")
    ).map((u) => ({
      value: u.dataset.filter || "all",
      label: (u.textContent || "").trim()
    }));
    s.length !== 0 && Ai.createRoot(i).render(
      /* @__PURE__ */ le.jsx(ge.StrictMode, { children: /* @__PURE__ */ le.jsx(sT, { options: s }) })
    );
  });
}
function vT() {
  const a = document.getElementById("pkg-search");
  if (!a || a.dataset.glassMounted === "true") return;
  a.dataset.glassMounted = "true";
  const i = a.placeholder || "Filter filename, format, or SHA-256…", s = document.createElement("div");
  s.className = "bitchat-glass-search-slot", a.replaceWith(s), Ai.createRoot(s).render(
    /* @__PURE__ */ le.jsx(ge.StrictMode, { children: /* @__PURE__ */ le.jsx(uT, { placeholder: i }) })
  );
}
function bT() {
  const a = document.querySelector("[data-glass-menu-toggle]");
  !a || a.dataset.glassMounted === "true" || (a.dataset.glassMounted = "true", Ai.createRoot(a).render(
    /* @__PURE__ */ le.jsx(ge.StrictMode, { children: /* @__PURE__ */ le.jsx(cT, {}) })
  ));
}
function yT() {
  const a = document.querySelector("[data-glass-back-top]");
  !a || a.dataset.glassMounted === "true" || (a.dataset.glassMounted = "true", Ai.createRoot(a).render(
    /* @__PURE__ */ le.jsx(ge.StrictMode, { children: /* @__PURE__ */ le.jsx(fT, {}) })
  ));
}
function Hv() {
  dT(), hT(), mT(), gT(), pT(), vT(), bT(), yT();
}
document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", Hv) : Hv();
