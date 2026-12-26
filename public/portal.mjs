var e=Object.create,t=Object.defineProperty,n=Object.getOwnPropertyDescriptor,r=Object.getOwnPropertyNames,i=Object.getPrototypeOf,a=Object.prototype.hasOwnProperty,o=(e,t)=>()=>(e&&(t=e(e=0)),t),s=(e,t)=>()=>(t||(e((t={exports:{}}).exports,t),e=null),t.exports),c=(e,n)=>{let r={};for(var i in e)t(r,i,{get:e[i],enumerable:!0});return n||t(r,Symbol.toStringTag,{value:`Module`}),r},l=(e,i,o,s)=>{if(i&&typeof i==`object`||typeof i==`function`)for(var c=r(i),l=0,u=c.length,d;l<u;l++)d=c[l],!a.call(e,d)&&d!==o&&t(e,d,{get:(e=>i[e]).bind(null,d),enumerable:!(s=n(i,d))||s.enumerable});return e},u=(n,r,a)=>(a=n==null?{}:e(i(n)),l(r||!n||!n.__esModule?t(a,`default`,{value:n,enumerable:!0}):a,n)),d=e=>a.call(e,`module.exports`)?e[`module.exports`]:l(t({},`__esModule`,{value:!0}),e);(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),e.crossOrigin===`use-credentials`?t.credentials=`include`:e.crossOrigin===`anonymous`?t.credentials=`omit`:t.credentials=`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var f=s((e=>{var t=Symbol.for(`react.transitional.element`),n=Symbol.for(`react.portal`),r=Symbol.for(`react.fragment`),i=Symbol.for(`react.strict_mode`),a=Symbol.for(`react.profiler`),o=Symbol.for(`react.consumer`),s=Symbol.for(`react.context`),c=Symbol.for(`react.forward_ref`),l=Symbol.for(`react.suspense`),u=Symbol.for(`react.memo`),d=Symbol.for(`react.lazy`),f=Symbol.for(`react.activity`),p=Symbol.iterator;function m(e){return typeof e!=`object`||!e?null:(e=p&&e[p]||e[`@@iterator`],typeof e==`function`?e:null)}var h={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},g=Object.assign,_={};function v(e,t,n){this.props=e,this.context=t,this.refs=_,this.updater=n||h}v.prototype.isReactComponent={},v.prototype.setState=function(e,t){if(typeof e!=`object`&&typeof e!=`function`&&e!=null)throw Error(`takes an object of state variables to update or a function which returns an object of state variables.`);this.updater.enqueueSetState(this,e,t,`setState`)},v.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,`forceUpdate`)};function y(){}y.prototype=v.prototype;function b(e,t,n){this.props=e,this.context=t,this.refs=_,this.updater=n||h}var x=b.prototype=new y;x.constructor=b,g(x,v.prototype),x.isPureReactComponent=!0;var S=Array.isArray;function C(){}var w={H:null,A:null,T:null,S:null},ee=Object.prototype.hasOwnProperty;function te(e,n,r){var i=r.ref;return{$$typeof:t,type:e,key:n,ref:i===void 0?null:i,props:r}}function ne(e,t){return te(e.type,t,e.props)}function T(e){return typeof e==`object`&&!!e&&e.$$typeof===t}function re(e){var t={"=":`=0`,":":`=2`};return`$`+e.replace(/[=:]/g,function(e){return t[e]})}var ie=/\/+/g;function ae(e,t){return typeof e==`object`&&e&&e.key!=null?re(``+e.key):t.toString(36)}function oe(e){switch(e.status){case`fulfilled`:return e.value;case`rejected`:throw e.reason;default:switch(typeof e.status==`string`?e.then(C,C):(e.status=`pending`,e.then(function(t){e.status===`pending`&&(e.status=`fulfilled`,e.value=t)},function(t){e.status===`pending`&&(e.status=`rejected`,e.reason=t)})),e.status){case`fulfilled`:return e.value;case`rejected`:throw e.reason}}throw e}function se(e,r,i,a,o){var s=typeof e;(s===`undefined`||s===`boolean`)&&(e=null);var c=!1;if(e===null)c=!0;else switch(s){case`bigint`:case`string`:case`number`:c=!0;break;case`object`:switch(e.$$typeof){case t:case n:c=!0;break;case d:return c=e._init,se(c(e._payload),r,i,a,o)}}if(c)return o=o(e),c=a===``?`.`+ae(e,0):a,S(o)?(i=``,c!=null&&(i=c.replace(ie,`$&/`)+`/`),se(o,r,i,``,function(e){return e})):o!=null&&(T(o)&&(o=ne(o,i+(o.key==null||e&&e.key===o.key?``:(``+o.key).replace(ie,`$&/`)+`/`)+c)),r.push(o)),1;c=0;var l=a===``?`.`:a+`:`;if(S(e))for(var u=0;u<e.length;u++)a=e[u],s=l+ae(a,u),c+=se(a,r,i,s,o);else if(u=m(e),typeof u==`function`)for(e=u.call(e),u=0;!(a=e.next()).done;)a=a.value,s=l+ae(a,u++),c+=se(a,r,i,s,o);else if(s===`object`){if(typeof e.then==`function`)return se(oe(e),r,i,a,o);throw r=String(e),Error(`Objects are not valid as a React child (found: `+(r===`[object Object]`?`object with keys {`+Object.keys(e).join(`, `)+`}`:r)+`). If you meant to render a collection of children, use an array instead.`)}return c}function ce(e,t,n){if(e==null)return e;var r=[],i=0;return se(e,r,``,``,function(e){return t.call(n,e,i++)}),r}function le(e){if(e._status===-1){var t=e._result;t=t(),t.then(function(t){(e._status===0||e._status===-1)&&(e._status=1,e._result=t)},function(t){(e._status===0||e._status===-1)&&(e._status=2,e._result=t)}),e._status===-1&&(e._status=0,e._result=t)}if(e._status===1)return e._result.default;throw e._result}var E=typeof reportError==`function`?reportError:function(e){if(typeof window==`object`&&typeof window.ErrorEvent==`function`){var t=new window.ErrorEvent(`error`,{bubbles:!0,cancelable:!0,message:typeof e==`object`&&e&&typeof e.message==`string`?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process==`object`&&typeof process.emit==`function`){process.emit(`uncaughtException`,e);return}console.error(e)},D={map:ce,forEach:function(e,t,n){ce(e,function(){t.apply(this,arguments)},n)},count:function(e){var t=0;return ce(e,function(){t++}),t},toArray:function(e){return ce(e,function(e){return e})||[]},only:function(e){if(!T(e))throw Error(`React.Children.only expected to receive a single React element child.`);return e}};e.Activity=f,e.Children=D,e.Component=v,e.Fragment=r,e.Profiler=a,e.PureComponent=b,e.StrictMode=i,e.Suspense=l,e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=w,e.__COMPILER_RUNTIME={__proto__:null,c:function(e){return w.H.useMemoCache(e)}},e.cache=function(e){return function(){return e.apply(null,arguments)}},e.cacheSignal=function(){return null},e.cloneElement=function(e,t,n){if(e==null)throw Error(`The argument must be a React element, but you passed `+e+`.`);var r=g({},e.props),i=e.key;if(t!=null)for(a in t.key!==void 0&&(i=``+t.key),t)!ee.call(t,a)||a===`key`||a===`__self`||a===`__source`||a===`ref`&&t.ref===void 0||(r[a]=t[a]);var a=arguments.length-2;if(a===1)r.children=n;else if(1<a){for(var o=Array(a),s=0;s<a;s++)o[s]=arguments[s+2];r.children=o}return te(e.type,i,r)},e.createContext=function(e){return e={$$typeof:s,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null},e.Provider=e,e.Consumer={$$typeof:o,_context:e},e},e.createElement=function(e,t,n){var r,i={},a=null;if(t!=null)for(r in t.key!==void 0&&(a=``+t.key),t)ee.call(t,r)&&r!==`key`&&r!==`__self`&&r!==`__source`&&(i[r]=t[r]);var o=arguments.length-2;if(o===1)i.children=n;else if(1<o){for(var s=Array(o),c=0;c<o;c++)s[c]=arguments[c+2];i.children=s}if(e&&e.defaultProps)for(r in o=e.defaultProps,o)i[r]===void 0&&(i[r]=o[r]);return te(e,a,i)},e.createRef=function(){return{current:null}},e.forwardRef=function(e){return{$$typeof:c,render:e}},e.isValidElement=T,e.lazy=function(e){return{$$typeof:d,_payload:{_status:-1,_result:e},_init:le}},e.memo=function(e,t){return{$$typeof:u,type:e,compare:t===void 0?null:t}},e.startTransition=function(e){var t=w.T,n={};w.T=n;try{var r=e(),i=w.S;i!==null&&i(n,r),typeof r==`object`&&r&&typeof r.then==`function`&&r.then(C,E)}catch(e){E(e)}finally{t!==null&&n.types!==null&&(t.types=n.types),w.T=t}},e.unstable_useCacheRefresh=function(){return w.H.useCacheRefresh()},e.use=function(e){return w.H.use(e)},e.useActionState=function(e,t,n){return w.H.useActionState(e,t,n)},e.useCallback=function(e,t){return w.H.useCallback(e,t)},e.useContext=function(e){return w.H.useContext(e)},e.useDebugValue=function(){},e.useDeferredValue=function(e,t){return w.H.useDeferredValue(e,t)},e.useEffect=function(e,t){return w.H.useEffect(e,t)},e.useEffectEvent=function(e){return w.H.useEffectEvent(e)},e.useId=function(){return w.H.useId()},e.useImperativeHandle=function(e,t,n){return w.H.useImperativeHandle(e,t,n)},e.useInsertionEffect=function(e,t){return w.H.useInsertionEffect(e,t)},e.useLayoutEffect=function(e,t){return w.H.useLayoutEffect(e,t)},e.useMemo=function(e,t){return w.H.useMemo(e,t)},e.useOptimistic=function(e,t){return w.H.useOptimistic(e,t)},e.useReducer=function(e,t,n){return w.H.useReducer(e,t,n)},e.useRef=function(e){return w.H.useRef(e)},e.useState=function(e){return w.H.useState(e)},e.useSyncExternalStore=function(e,t,n){return w.H.useSyncExternalStore(e,t,n)},e.useTransition=function(){return w.H.useTransition()},e.version=`19.2.6`})),p=s(((e,t)=>{t.exports=f()})),m=s((e=>{function t(e,t){var n=e.length;e.push(t);a:for(;0<n;){var r=n-1>>>1,a=e[r];if(0<i(a,t))e[r]=t,e[n]=a,n=r;else break a}}function n(e){return e.length===0?null:e[0]}function r(e){if(e.length===0)return null;var t=e[0],n=e.pop();if(n!==t){e[0]=n;a:for(var r=0,a=e.length,o=a>>>1;r<o;){var s=2*(r+1)-1,c=e[s],l=s+1,u=e[l];if(0>i(c,n))l<a&&0>i(u,c)?(e[r]=u,e[l]=n,r=l):(e[r]=c,e[s]=n,r=s);else if(l<a&&0>i(u,n))e[r]=u,e[l]=n,r=l;else break a}}return t}function i(e,t){var n=e.sortIndex-t.sortIndex;return n===0?e.id-t.id:n}if(e.unstable_now=void 0,typeof performance==`object`&&typeof performance.now==`function`){var a=performance;e.unstable_now=function(){return a.now()}}else{var o=Date,s=o.now();e.unstable_now=function(){return o.now()-s}}var c=[],l=[],u=1,d=null,f=3,p=!1,m=!1,h=!1,g=!1,_=typeof setTimeout==`function`?setTimeout:null,v=typeof clearTimeout==`function`?clearTimeout:null,y=typeof setImmediate<`u`?setImmediate:null;function b(e){for(var i=n(l);i!==null;){if(i.callback===null)r(l);else if(i.startTime<=e)r(l),i.sortIndex=i.expirationTime,t(c,i);else break;i=n(l)}}function x(e){if(h=!1,b(e),!m)if(n(c)!==null)m=!0,S||(S=!0,T());else{var t=n(l);t!==null&&ae(x,t.startTime-e)}}var S=!1,C=-1,w=5,ee=-1;function te(){return g?!0:!(e.unstable_now()-ee<w)}function ne(){if(g=!1,S){var t=e.unstable_now();ee=t;var i=!0;try{a:{m=!1,h&&(h=!1,v(C),C=-1),p=!0;var a=f;try{b:{for(b(t),d=n(c);d!==null&&!(d.expirationTime>t&&te());){var o=d.callback;if(typeof o==`function`){d.callback=null,f=d.priorityLevel;var s=o(d.expirationTime<=t);if(t=e.unstable_now(),typeof s==`function`){d.callback=s,b(t),i=!0;break b}d===n(c)&&r(c),b(t)}else r(c);d=n(c)}if(d!==null)i=!0;else{var u=n(l);u!==null&&ae(x,u.startTime-t),i=!1}}break a}finally{d=null,f=a,p=!1}i=void 0}}finally{i?T():S=!1}}}var T;if(typeof y==`function`)T=function(){y(ne)};else if(typeof MessageChannel<`u`){var re=new MessageChannel,ie=re.port2;re.port1.onmessage=ne,T=function(){ie.postMessage(null)}}else T=function(){_(ne,0)};function ae(t,n){C=_(function(){t(e.unstable_now())},n)}e.unstable_IdlePriority=5,e.unstable_ImmediatePriority=1,e.unstable_LowPriority=4,e.unstable_NormalPriority=3,e.unstable_Profiling=null,e.unstable_UserBlockingPriority=2,e.unstable_cancelCallback=function(e){e.callback=null},e.unstable_forceFrameRate=function(e){0>e||125<e?console.error(`forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported`):w=0<e?Math.floor(1e3/e):5},e.unstable_getCurrentPriorityLevel=function(){return f},e.unstable_next=function(e){switch(f){case 1:case 2:case 3:var t=3;break;default:t=f}var n=f;f=t;try{return e()}finally{f=n}},e.unstable_requestPaint=function(){g=!0},e.unstable_runWithPriority=function(e,t){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var n=f;f=e;try{return t()}finally{f=n}},e.unstable_scheduleCallback=function(r,i,a){var o=e.unstable_now();switch(typeof a==`object`&&a?(a=a.delay,a=typeof a==`number`&&0<a?o+a:o):a=o,r){case 1:var s=-1;break;case 2:s=250;break;case 5:s=1073741823;break;case 4:s=1e4;break;default:s=5e3}return s=a+s,r={id:u++,callback:i,priorityLevel:r,startTime:a,expirationTime:s,sortIndex:-1},a>o?(r.sortIndex=a,t(l,r),n(c)===null&&r===n(l)&&(h?(v(C),C=-1):h=!0,ae(x,a-o))):(r.sortIndex=s,t(c,r),m||p||(m=!0,S||(S=!0,T()))),r},e.unstable_shouldYield=te,e.unstable_wrapCallback=function(e){var t=f;return function(){var n=f;f=t;try{return e.apply(this,arguments)}finally{f=n}}}})),h=s(((e,t)=>{t.exports=m()})),g=s((e=>{var t=p();function n(e){var t=`https://react.dev/errors/`+e;if(1<arguments.length){t+=`?args[]=`+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+=`&args[]=`+encodeURIComponent(arguments[n])}return`Minified React error #`+e+`; visit `+t+` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`}function r(){}var i={d:{f:r,r:function(){throw Error(n(522))},D:r,C:r,L:r,m:r,X:r,S:r,M:r},p:0,findDOMNode:null},a=Symbol.for(`react.portal`);function o(e,t,n){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:a,key:r==null?null:``+r,children:e,containerInfo:t,implementation:n}}var s=t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function c(e,t){if(e===`font`)return``;if(typeof t==`string`)return t===`use-credentials`?t:``}e.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=i,e.createPortal=function(e,t){var r=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)throw Error(n(299));return o(e,t,null,r)},e.flushSync=function(e){var t=s.T,n=i.p;try{if(s.T=null,i.p=2,e)return e()}finally{s.T=t,i.p=n,i.d.f()}},e.preconnect=function(e,t){typeof e==`string`&&(t?(t=t.crossOrigin,t=typeof t==`string`?t===`use-credentials`?t:``:void 0):t=null,i.d.C(e,t))},e.prefetchDNS=function(e){typeof e==`string`&&i.d.D(e)},e.preinit=function(e,t){if(typeof e==`string`&&t&&typeof t.as==`string`){var n=t.as,r=c(n,t.crossOrigin),a=typeof t.integrity==`string`?t.integrity:void 0,o=typeof t.fetchPriority==`string`?t.fetchPriority:void 0;n===`style`?i.d.S(e,typeof t.precedence==`string`?t.precedence:void 0,{crossOrigin:r,integrity:a,fetchPriority:o}):n===`script`&&i.d.X(e,{crossOrigin:r,integrity:a,fetchPriority:o,nonce:typeof t.nonce==`string`?t.nonce:void 0})}},e.preinitModule=function(e,t){if(typeof e==`string`)if(typeof t==`object`&&t){if(t.as==null||t.as===`script`){var n=c(t.as,t.crossOrigin);i.d.M(e,{crossOrigin:n,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0})}}else t??i.d.M(e)},e.preload=function(e,t){if(typeof e==`string`&&typeof t==`object`&&t&&typeof t.as==`string`){var n=t.as,r=c(n,t.crossOrigin);i.d.L(e,n,{crossOrigin:r,integrity:typeof t.integrity==`string`?t.integrity:void 0,nonce:typeof t.nonce==`string`?t.nonce:void 0,type:typeof t.type==`string`?t.type:void 0,fetchPriority:typeof t.fetchPriority==`string`?t.fetchPriority:void 0,referrerPolicy:typeof t.referrerPolicy==`string`?t.referrerPolicy:void 0,imageSrcSet:typeof t.imageSrcSet==`string`?t.imageSrcSet:void 0,imageSizes:typeof t.imageSizes==`string`?t.imageSizes:void 0,media:typeof t.media==`string`?t.media:void 0})}},e.preloadModule=function(e,t){if(typeof e==`string`)if(t){var n=c(t.as,t.crossOrigin);i.d.m(e,{as:typeof t.as==`string`&&t.as!==`script`?t.as:void 0,crossOrigin:n,integrity:typeof t.integrity==`string`?t.integrity:void 0})}else i.d.m(e)},e.requestFormReset=function(e){i.d.r(e)},e.unstable_batchedUpdates=function(e,t){return e(t)},e.useFormState=function(e,t,n){return s.H.useFormState(e,t,n)},e.useFormStatus=function(){return s.H.useHostTransitionStatus()},e.version=`19.2.6`})),_=s(((e,t)=>{function n(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>`u`||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!=`function`))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n)}catch(e){console.error(e)}}n(),t.exports=g()})),v=s((e=>{var t=h(),n=p(),r=_();function i(e){var t=`https://react.dev/errors/`+e;if(1<arguments.length){t+=`?args[]=`+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+=`&args[]=`+encodeURIComponent(arguments[n])}return`Minified React error #`+e+`; visit `+t+` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`}function a(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function o(e){var t=e,n=e;if(e.alternate)for(;t.return;)t=t.return;else{e=t;do t=e,t.flags&4098&&(n=t.return),e=t.return;while(e)}return t.tag===3?n:null}function s(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function c(e){if(e.tag===31){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function l(e){if(o(e)!==e)throw Error(i(188))}function u(e){var t=e.alternate;if(!t){if(t=o(e),t===null)throw Error(i(188));return t===e?e:null}for(var n=e,r=t;;){var a=n.return;if(a===null)break;var s=a.alternate;if(s===null){if(r=a.return,r!==null){n=r;continue}break}if(a.child===s.child){for(s=a.child;s;){if(s===n)return l(a),e;if(s===r)return l(a),t;s=s.sibling}throw Error(i(188))}if(n.return!==r.return)n=a,r=s;else{for(var c=!1,u=a.child;u;){if(u===n){c=!0,n=a,r=s;break}if(u===r){c=!0,r=a,n=s;break}u=u.sibling}if(!c){for(u=s.child;u;){if(u===n){c=!0,n=s,r=a;break}if(u===r){c=!0,r=s,n=a;break}u=u.sibling}if(!c)throw Error(i(189))}}if(n.alternate!==r)throw Error(i(190))}if(n.tag!==3)throw Error(i(188));return n.stateNode.current===n?e:t}function d(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e;for(e=e.child;e!==null;){if(t=d(e),t!==null)return t;e=e.sibling}return null}var f=Object.assign,m=Symbol.for(`react.element`),g=Symbol.for(`react.transitional.element`),v=Symbol.for(`react.portal`),y=Symbol.for(`react.fragment`),b=Symbol.for(`react.strict_mode`),x=Symbol.for(`react.profiler`),S=Symbol.for(`react.consumer`),C=Symbol.for(`react.context`),w=Symbol.for(`react.forward_ref`),ee=Symbol.for(`react.suspense`),te=Symbol.for(`react.suspense_list`),ne=Symbol.for(`react.memo`),T=Symbol.for(`react.lazy`),re=Symbol.for(`react.activity`),ie=Symbol.for(`react.memo_cache_sentinel`),ae=Symbol.iterator;function oe(e){return typeof e!=`object`||!e?null:(e=ae&&e[ae]||e[`@@iterator`],typeof e==`function`?e:null)}var se=Symbol.for(`react.client.reference`);function ce(e){if(e==null)return null;if(typeof e==`function`)return e.$$typeof===se?null:e.displayName||e.name||null;if(typeof e==`string`)return e;switch(e){case y:return`Fragment`;case x:return`Profiler`;case b:return`StrictMode`;case ee:return`Suspense`;case te:return`SuspenseList`;case re:return`Activity`}if(typeof e==`object`)switch(e.$$typeof){case v:return`Portal`;case C:return e.displayName||`Context`;case S:return(e._context.displayName||`Context`)+`.Consumer`;case w:var t=e.render;return e=e.displayName,e||=(e=t.displayName||t.name||``,e===``?`ForwardRef`:`ForwardRef(`+e+`)`),e;case ne:return t=e.displayName||null,t===null?ce(e.type)||`Memo`:t;case T:t=e._payload,e=e._init;try{return ce(e(t))}catch{}}return null}var le=Array.isArray,E=n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,D=r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,ue={pending:!1,data:null,method:null,action:null},de=[],fe=-1;function pe(e){return{current:e}}function O(e){0>fe||(e.current=de[fe],de[fe]=null,fe--)}function k(e,t){fe++,de[fe]=e.current,e.current=t}var me=pe(null),he=pe(null),ge=pe(null),_e=pe(null);function ve(e,t){switch(k(ge,t),k(he,e),k(me,null),t.nodeType){case 9:case 11:e=(e=t.documentElement)&&(e=e.namespaceURI)?Hd(e):0;break;default:if(e=t.tagName,t=t.namespaceURI)t=Hd(t),e=Ud(t,e);else switch(e){case`svg`:e=1;break;case`math`:e=2;break;default:e=0}}O(me),k(me,e)}function ye(){O(me),O(he),O(ge)}function be(e){e.memoizedState!==null&&k(_e,e);var t=me.current,n=Ud(t,e.type);t!==n&&(k(he,e),k(me,n))}function xe(e){he.current===e&&(O(me),O(he)),_e.current===e&&(O(_e),Qf._currentValue=ue)}var Se,Ce;function we(e){if(Se===void 0)try{throw Error()}catch(e){var t=e.stack.trim().match(/\n( *(at )?)/);Se=t&&t[1]||``,Ce=-1<e.stack.indexOf(`
    at`)?` (<anonymous>)`:-1<e.stack.indexOf(`@`)?`@unknown:0:0`:``}return`
`+Se+e+Ce}var Te=!1;function Ee(e,t){if(!e||Te)return``;Te=!0;var n=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var r={DetermineComponentFrameRoot:function(){try{if(t){var n=function(){throw Error()};if(Object.defineProperty(n.prototype,`props`,{set:function(){throw Error()}}),typeof Reflect==`object`&&Reflect.construct){try{Reflect.construct(n,[])}catch(e){var r=e}Reflect.construct(e,[],n)}else{try{n.call()}catch(e){r=e}e.call(n.prototype)}}else{try{throw Error()}catch(e){r=e}(n=e())&&typeof n.catch==`function`&&n.catch(function(){})}}catch(e){if(e&&r&&typeof e.stack==`string`)return[e.stack,r.stack]}return[null,null]}};r.DetermineComponentFrameRoot.displayName=`DetermineComponentFrameRoot`;var i=Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot,`name`);i&&i.configurable&&Object.defineProperty(r.DetermineComponentFrameRoot,`name`,{value:`DetermineComponentFrameRoot`});var a=r.DetermineComponentFrameRoot(),o=a[0],s=a[1];if(o&&s){var c=o.split(`
`),l=s.split(`
`);for(i=r=0;r<c.length&&!c[r].includes(`DetermineComponentFrameRoot`);)r++;for(;i<l.length&&!l[i].includes(`DetermineComponentFrameRoot`);)i++;if(r===c.length||i===l.length)for(r=c.length-1,i=l.length-1;1<=r&&0<=i&&c[r]!==l[i];)i--;for(;1<=r&&0<=i;r--,i--)if(c[r]!==l[i]){if(r!==1||i!==1)do if(r--,i--,0>i||c[r]!==l[i]){var u=`
`+c[r].replace(` at new `,` at `);return e.displayName&&u.includes(`<anonymous>`)&&(u=u.replace(`<anonymous>`,e.displayName)),u}while(1<=r&&0<=i);break}}}finally{Te=!1,Error.prepareStackTrace=n}return(n=e?e.displayName||e.name:``)?we(n):``}function De(e,t){switch(e.tag){case 26:case 27:case 5:return we(e.type);case 16:return we(`Lazy`);case 13:return e.child!==t&&t!==null?we(`Suspense Fallback`):we(`Suspense`);case 19:return we(`SuspenseList`);case 0:case 15:return Ee(e.type,!1);case 11:return Ee(e.type.render,!1);case 1:return Ee(e.type,!0);case 31:return we(`Activity`);default:return``}}function Oe(e){try{var t=``,n=null;do t+=De(e,n),n=e,e=e.return;while(e);return t}catch(e){return`
Error generating stack: `+e.message+`
`+e.stack}}var ke=Object.prototype.hasOwnProperty,Ae=t.unstable_scheduleCallback,je=t.unstable_cancelCallback,Me=t.unstable_shouldYield,Ne=t.unstable_requestPaint,Pe=t.unstable_now,Fe=t.unstable_getCurrentPriorityLevel,Ie=t.unstable_ImmediatePriority,Le=t.unstable_UserBlockingPriority,Re=t.unstable_NormalPriority,ze=t.unstable_LowPriority,Be=t.unstable_IdlePriority,Ve=t.log,He=t.unstable_setDisableYieldValue,Ue=null,We=null;function A(e){if(typeof Ve==`function`&&He(e),We&&typeof We.setStrictMode==`function`)try{We.setStrictMode(Ue,e)}catch{}}var Ge=Math.clz32?Math.clz32:Je,Ke=Math.log,qe=Math.LN2;function Je(e){return e>>>=0,e===0?32:31-(Ke(e)/qe|0)|0}var Ye=256,Xe=262144,Ze=4194304;function Qe(e){var t=e&42;if(t!==0)return t;switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return e&261888;case 262144:case 524288:case 1048576:case 2097152:return e&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return e&62914560;case 67108864:return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return e}}function $e(e,t,n){var r=e.pendingLanes;if(r===0)return 0;var i=0,a=e.suspendedLanes,o=e.pingedLanes;e=e.warmLanes;var s=r&134217727;return s===0?(s=r&~a,s===0?o===0?n||(n=r&~e,n!==0&&(i=Qe(n))):i=Qe(o):i=Qe(s)):(r=s&~a,r===0?(o&=s,o===0?n||(n=s&~e,n!==0&&(i=Qe(n))):i=Qe(o)):i=Qe(r)),i===0?0:t!==0&&t!==i&&(t&a)===0&&(a=i&-i,n=t&-t,a>=n||a===32&&n&4194048)?t:i}function et(e,t){return(e.pendingLanes&~(e.suspendedLanes&~e.pingedLanes)&t)===0}function tt(e,t){switch(e){case 1:case 2:case 4:case 8:case 64:return t+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5e3;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function nt(){var e=Ze;return Ze<<=1,!(Ze&62914560)&&(Ze=4194304),e}function rt(e){for(var t=[],n=0;31>n;n++)t.push(e);return t}function it(e,t){e.pendingLanes|=t,t!==268435456&&(e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0)}function at(e,t,n,r,i,a){var o=e.pendingLanes;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0,e.expiredLanes&=n,e.entangledLanes&=n,e.errorRecoveryDisabledLanes&=n,e.shellSuspendCounter=0;var s=e.entanglements,c=e.expirationTimes,l=e.hiddenUpdates;for(n=o&~n;0<n;){var u=31-Ge(n),d=1<<u;s[u]=0,c[u]=-1;var f=l[u];if(f!==null)for(l[u]=null,u=0;u<f.length;u++){var p=f[u];p!==null&&(p.lane&=-536870913)}n&=~d}r!==0&&ot(e,r,0),a!==0&&i===0&&e.tag!==0&&(e.suspendedLanes|=a&~(o&~t))}function ot(e,t,n){e.pendingLanes|=t,e.suspendedLanes&=~t;var r=31-Ge(t);e.entangledLanes|=t,e.entanglements[r]=e.entanglements[r]|1073741824|n&261930}function st(e,t){var n=e.entangledLanes|=t;for(e=e.entanglements;n;){var r=31-Ge(n),i=1<<r;i&t|e[r]&t&&(e[r]|=t),n&=~i}}function ct(e,t){var n=t&-t;return n=n&42?1:lt(n),(n&(e.suspendedLanes|t))===0?n:0}function lt(e){switch(e){case 2:e=1;break;case 8:e=4;break;case 32:e=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:e=128;break;case 268435456:e=134217728;break;default:e=0}return e}function ut(e){return e&=-e,2<e?8<e?e&134217727?32:268435456:8:2}function dt(){var e=D.p;return e===0?(e=window.event,e===void 0?32:mp(e.type)):e}function ft(e,t){var n=D.p;try{return D.p=e,t()}finally{D.p=n}}var pt=Math.random().toString(36).slice(2),j=`__reactFiber$`+pt,mt=`__reactProps$`+pt,ht=`__reactContainer$`+pt,gt=`__reactEvents$`+pt,_t=`__reactListeners$`+pt,vt=`__reactHandles$`+pt,M=`__reactResources$`+pt,yt=`__reactMarker$`+pt;function bt(e){delete e[j],delete e[mt],delete e[gt],delete e[_t],delete e[vt]}function xt(e){var t=e[j];if(t)return t;for(var n=e.parentNode;n;){if(t=n[ht]||n[j]){if(n=t.alternate,t.child!==null||n!==null&&n.child!==null)for(e=df(e);e!==null;){if(n=e[j])return n;e=df(e)}return t}e=n,n=e.parentNode}return null}function St(e){if(e=e[j]||e[ht]){var t=e.tag;if(t===5||t===6||t===13||t===31||t===26||t===27||t===3)return e}return null}function N(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e.stateNode;throw Error(i(33))}function Ct(e){var t=e[M];return t||=e[M]={hoistableStyles:new Map,hoistableScripts:new Map},t}function wt(e){e[yt]=!0}var Tt=new Set,Et={};function Dt(e,t){Ot(e,t),Ot(e+`Capture`,t)}function Ot(e,t){for(Et[e]=t,e=0;e<t.length;e++)Tt.add(t[e])}var kt=RegExp(`^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$`),At={},jt={};function Mt(e){return ke.call(jt,e)?!0:ke.call(At,e)?!1:kt.test(e)?jt[e]=!0:(At[e]=!0,!1)}function Nt(e,t,n){if(Mt(t))if(n===null)e.removeAttribute(t);else{switch(typeof n){case`undefined`:case`function`:case`symbol`:e.removeAttribute(t);return;case`boolean`:var r=t.toLowerCase().slice(0,5);if(r!==`data-`&&r!==`aria-`){e.removeAttribute(t);return}}e.setAttribute(t,``+n)}}function Pt(e,t,n){if(n===null)e.removeAttribute(t);else{switch(typeof n){case`undefined`:case`function`:case`symbol`:case`boolean`:e.removeAttribute(t);return}e.setAttribute(t,``+n)}}function Ft(e,t,n,r){if(r===null)e.removeAttribute(n);else{switch(typeof r){case`undefined`:case`function`:case`symbol`:case`boolean`:e.removeAttribute(n);return}e.setAttributeNS(t,n,``+r)}}function It(e){switch(typeof e){case`bigint`:case`boolean`:case`number`:case`string`:case`undefined`:return e;case`object`:return e;default:return``}}function Lt(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()===`input`&&(t===`checkbox`||t===`radio`)}function Rt(e,t,n){var r=Object.getOwnPropertyDescriptor(e.constructor.prototype,t);if(!e.hasOwnProperty(t)&&r!==void 0&&typeof r.get==`function`&&typeof r.set==`function`){var i=r.get,a=r.set;return Object.defineProperty(e,t,{configurable:!0,get:function(){return i.call(this)},set:function(e){n=``+e,a.call(this,e)}}),Object.defineProperty(e,t,{enumerable:r.enumerable}),{getValue:function(){return n},setValue:function(e){n=``+e},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function zt(e){if(!e._valueTracker){var t=Lt(e)?`checked`:`value`;e._valueTracker=Rt(e,t,``+e[t])}}function Bt(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var n=t.getValue(),r=``;return e&&(r=Lt(e)?e.checked?`true`:`false`:e.value),e=r,e===n?!1:(t.setValue(e),!0)}function Vt(e){if(e||=typeof document<`u`?document:void 0,e===void 0)return null;try{return e.activeElement||e.body}catch{return e.body}}var P=/[\n"\\]/g;function Ht(e){return e.replace(P,function(e){return`\\`+e.charCodeAt(0).toString(16)+` `})}function Ut(e,t,n,r,i,a,o,s){e.name=``,o!=null&&typeof o!=`function`&&typeof o!=`symbol`&&typeof o!=`boolean`?e.type=o:e.removeAttribute(`type`),t==null?o!==`submit`&&o!==`reset`||e.removeAttribute(`value`):o===`number`?(t===0&&e.value===``||e.value!=t)&&(e.value=``+It(t)):e.value!==``+It(t)&&(e.value=``+It(t)),t==null?n==null?r!=null&&e.removeAttribute(`value`):Gt(e,o,It(n)):Gt(e,o,It(t)),i==null&&a!=null&&(e.defaultChecked=!!a),i!=null&&(e.checked=i&&typeof i!=`function`&&typeof i!=`symbol`),s!=null&&typeof s!=`function`&&typeof s!=`symbol`&&typeof s!=`boolean`?e.name=``+It(s):e.removeAttribute(`name`)}function Wt(e,t,n,r,i,a,o,s){if(a!=null&&typeof a!=`function`&&typeof a!=`symbol`&&typeof a!=`boolean`&&(e.type=a),t!=null||n!=null){if(!(a!==`submit`&&a!==`reset`||t!=null)){zt(e);return}n=n==null?``:``+It(n),t=t==null?n:``+It(t),s||t===e.value||(e.value=t),e.defaultValue=t}r??=i,r=typeof r!=`function`&&typeof r!=`symbol`&&!!r,e.checked=s?e.checked:!!r,e.defaultChecked=!!r,o!=null&&typeof o!=`function`&&typeof o!=`symbol`&&typeof o!=`boolean`&&(e.name=o),zt(e)}function Gt(e,t,n){t===`number`&&Vt(e.ownerDocument)===e||e.defaultValue===``+n||(e.defaultValue=``+n)}function Kt(e,t,n,r){if(e=e.options,t){t={};for(var i=0;i<n.length;i++)t[`$`+n[i]]=!0;for(n=0;n<e.length;n++)i=t.hasOwnProperty(`$`+e[n].value),e[n].selected!==i&&(e[n].selected=i),i&&r&&(e[n].defaultSelected=!0)}else{for(n=``+It(n),t=null,i=0;i<e.length;i++){if(e[i].value===n){e[i].selected=!0,r&&(e[i].defaultSelected=!0);return}t!==null||e[i].disabled||(t=e[i])}t!==null&&(t.selected=!0)}}function qt(e,t,n){if(t!=null&&(t=``+It(t),t!==e.value&&(e.value=t),n==null)){e.defaultValue!==t&&(e.defaultValue=t);return}e.defaultValue=n==null?``:``+It(n)}function Jt(e,t,n,r){if(t==null){if(r!=null){if(n!=null)throw Error(i(92));if(le(r)){if(1<r.length)throw Error(i(93));r=r[0]}n=r}n??=``,t=n}n=It(t),e.defaultValue=n,r=e.textContent,r===n&&r!==``&&r!==null&&(e.value=r),zt(e)}function Yt(e,t){if(t){var n=e.firstChild;if(n&&n===e.lastChild&&n.nodeType===3){n.nodeValue=t;return}}e.textContent=t}var Xt=new Set(`animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp`.split(` `));function Zt(e,t,n){var r=t.indexOf(`--`)===0;n==null||typeof n==`boolean`||n===``?r?e.setProperty(t,``):t===`float`?e.cssFloat=``:e[t]=``:r?e.setProperty(t,n):typeof n!=`number`||n===0||Xt.has(t)?t===`float`?e.cssFloat=n:e[t]=(``+n).trim():e[t]=n+`px`}function Qt(e,t,n){if(t!=null&&typeof t!=`object`)throw Error(i(62));if(e=e.style,n!=null){for(var r in n)!n.hasOwnProperty(r)||t!=null&&t.hasOwnProperty(r)||(r.indexOf(`--`)===0?e.setProperty(r,``):r===`float`?e.cssFloat=``:e[r]=``);for(var a in t)r=t[a],t.hasOwnProperty(a)&&n[a]!==r&&Zt(e,a,r)}else for(var o in t)t.hasOwnProperty(o)&&Zt(e,o,t[o])}function $t(e){if(e.indexOf(`-`)===-1)return!1;switch(e){case`annotation-xml`:case`color-profile`:case`font-face`:case`font-face-src`:case`font-face-uri`:case`font-face-format`:case`font-face-name`:case`missing-glyph`:return!1;default:return!0}}var en=new Map([[`acceptCharset`,`accept-charset`],[`htmlFor`,`for`],[`httpEquiv`,`http-equiv`],[`crossOrigin`,`crossorigin`],[`accentHeight`,`accent-height`],[`alignmentBaseline`,`alignment-baseline`],[`arabicForm`,`arabic-form`],[`baselineShift`,`baseline-shift`],[`capHeight`,`cap-height`],[`clipPath`,`clip-path`],[`clipRule`,`clip-rule`],[`colorInterpolation`,`color-interpolation`],[`colorInterpolationFilters`,`color-interpolation-filters`],[`colorProfile`,`color-profile`],[`colorRendering`,`color-rendering`],[`dominantBaseline`,`dominant-baseline`],[`enableBackground`,`enable-background`],[`fillOpacity`,`fill-opacity`],[`fillRule`,`fill-rule`],[`floodColor`,`flood-color`],[`floodOpacity`,`flood-opacity`],[`fontFamily`,`font-family`],[`fontSize`,`font-size`],[`fontSizeAdjust`,`font-size-adjust`],[`fontStretch`,`font-stretch`],[`fontStyle`,`font-style`],[`fontVariant`,`font-variant`],[`fontWeight`,`font-weight`],[`glyphName`,`glyph-name`],[`glyphOrientationHorizontal`,`glyph-orientation-horizontal`],[`glyphOrientationVertical`,`glyph-orientation-vertical`],[`horizAdvX`,`horiz-adv-x`],[`horizOriginX`,`horiz-origin-x`],[`imageRendering`,`image-rendering`],[`letterSpacing`,`letter-spacing`],[`lightingColor`,`lighting-color`],[`markerEnd`,`marker-end`],[`markerMid`,`marker-mid`],[`markerStart`,`marker-start`],[`overlinePosition`,`overline-position`],[`overlineThickness`,`overline-thickness`],[`paintOrder`,`paint-order`],[`panose-1`,`panose-1`],[`pointerEvents`,`pointer-events`],[`renderingIntent`,`rendering-intent`],[`shapeRendering`,`shape-rendering`],[`stopColor`,`stop-color`],[`stopOpacity`,`stop-opacity`],[`strikethroughPosition`,`strikethrough-position`],[`strikethroughThickness`,`strikethrough-thickness`],[`strokeDasharray`,`stroke-dasharray`],[`strokeDashoffset`,`stroke-dashoffset`],[`strokeLinecap`,`stroke-linecap`],[`strokeLinejoin`,`stroke-linejoin`],[`strokeMiterlimit`,`stroke-miterlimit`],[`strokeOpacity`,`stroke-opacity`],[`strokeWidth`,`stroke-width`],[`textAnchor`,`text-anchor`],[`textDecoration`,`text-decoration`],[`textRendering`,`text-rendering`],[`transformOrigin`,`transform-origin`],[`underlinePosition`,`underline-position`],[`underlineThickness`,`underline-thickness`],[`unicodeBidi`,`unicode-bidi`],[`unicodeRange`,`unicode-range`],[`unitsPerEm`,`units-per-em`],[`vAlphabetic`,`v-alphabetic`],[`vHanging`,`v-hanging`],[`vIdeographic`,`v-ideographic`],[`vMathematical`,`v-mathematical`],[`vectorEffect`,`vector-effect`],[`vertAdvY`,`vert-adv-y`],[`vertOriginX`,`vert-origin-x`],[`vertOriginY`,`vert-origin-y`],[`wordSpacing`,`word-spacing`],[`writingMode`,`writing-mode`],[`xmlnsXlink`,`xmlns:xlink`],[`xHeight`,`x-height`]]),tn=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function nn(e){return tn.test(``+e)?`javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')`:e}function rn(){}var an=null;function on(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var sn=null,F=null;function cn(e){var t=St(e);if(t&&(e=t.stateNode)){var n=e[mt]||null;a:switch(e=t.stateNode,t.type){case`input`:if(Ut(e,n.value,n.defaultValue,n.defaultValue,n.checked,n.defaultChecked,n.type,n.name),t=n.name,n.type===`radio`&&t!=null){for(n=e;n.parentNode;)n=n.parentNode;for(n=n.querySelectorAll(`input[name="`+Ht(``+t)+`"][type="radio"]`),t=0;t<n.length;t++){var r=n[t];if(r!==e&&r.form===e.form){var a=r[mt]||null;if(!a)throw Error(i(90));Ut(r,a.value,a.defaultValue,a.defaultValue,a.checked,a.defaultChecked,a.type,a.name)}}for(t=0;t<n.length;t++)r=n[t],r.form===e.form&&Bt(r)}break a;case`textarea`:qt(e,n.value,n.defaultValue);break a;case`select`:t=n.value,t!=null&&Kt(e,!!n.multiple,t,!1)}}}var ln=!1;function un(e,t,n){if(ln)return e(t,n);ln=!0;try{return e(t)}finally{if(ln=!1,(sn!==null||F!==null)&&(Su(),sn&&(t=sn,e=F,F=sn=null,cn(t),e)))for(t=0;t<e.length;t++)cn(e[t])}}function dn(e,t){var n=e.stateNode;if(n===null)return null;var r=n[mt]||null;if(r===null)return null;n=r[t];a:switch(t){case`onClick`:case`onClickCapture`:case`onDoubleClick`:case`onDoubleClickCapture`:case`onMouseDown`:case`onMouseDownCapture`:case`onMouseMove`:case`onMouseMoveCapture`:case`onMouseUp`:case`onMouseUpCapture`:case`onMouseEnter`:(r=!r.disabled)||(e=e.type,r=!(e===`button`||e===`input`||e===`select`||e===`textarea`)),e=!r;break a;default:e=!1}if(e)return null;if(n&&typeof n!=`function`)throw Error(i(231,t,typeof n));return n}var fn=!(typeof window>`u`||window.document===void 0||window.document.createElement===void 0),pn=!1;if(fn)try{var mn={};Object.defineProperty(mn,`passive`,{get:function(){pn=!0}}),window.addEventListener(`test`,mn,mn),window.removeEventListener(`test`,mn,mn)}catch{pn=!1}var hn=null,gn=null,_n=null;function vn(){if(_n)return _n;var e,t=gn,n=t.length,r,i=`value`in hn?hn.value:hn.textContent,a=i.length;for(e=0;e<n&&t[e]===i[e];e++);var o=n-e;for(r=1;r<=o&&t[n-r]===i[a-r];r++);return _n=i.slice(e,1<r?1-r:void 0)}function yn(e){var t=e.keyCode;return`charCode`in e?(e=e.charCode,e===0&&t===13&&(e=13)):e=t,e===10&&(e=13),32<=e||e===13?e:0}function bn(){return!0}function xn(){return!1}function Sn(e){function t(t,n,r,i,a){for(var o in this._reactName=t,this._targetInst=r,this.type=n,this.nativeEvent=i,this.target=a,this.currentTarget=null,e)e.hasOwnProperty(o)&&(t=e[o],this[o]=t?t(i):i[o]);return this.isDefaultPrevented=(i.defaultPrevented==null?!1===i.returnValue:i.defaultPrevented)?bn:xn,this.isPropagationStopped=xn,this}return f(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var e=this.nativeEvent;e&&(e.preventDefault?e.preventDefault():typeof e.returnValue!=`unknown`&&(e.returnValue=!1),this.isDefaultPrevented=bn)},stopPropagation:function(){var e=this.nativeEvent;e&&(e.stopPropagation?e.stopPropagation():typeof e.cancelBubble!=`unknown`&&(e.cancelBubble=!0),this.isPropagationStopped=bn)},persist:function(){},isPersistent:bn}),t}var Cn={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},wn=Sn(Cn),Tn=f({},Cn,{view:0,detail:0}),En=Sn(Tn),Dn,On,kn,An=f({},Tn,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:Vn,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return`movementX`in e?e.movementX:(e!==kn&&(kn&&e.type===`mousemove`?(Dn=e.screenX-kn.screenX,On=e.screenY-kn.screenY):On=Dn=0,kn=e),Dn)},movementY:function(e){return`movementY`in e?e.movementY:On}}),jn=Sn(An),Mn=Sn(f({},An,{dataTransfer:0})),Nn=Sn(f({},Tn,{relatedTarget:0})),Pn=Sn(f({},Cn,{animationName:0,elapsedTime:0,pseudoElement:0})),Fn=Sn(f({},Cn,{clipboardData:function(e){return`clipboardData`in e?e.clipboardData:window.clipboardData}})),In=Sn(f({},Cn,{data:0})),Ln={Esc:`Escape`,Spacebar:` `,Left:`ArrowLeft`,Up:`ArrowUp`,Right:`ArrowRight`,Down:`ArrowDown`,Del:`Delete`,Win:`OS`,Menu:`ContextMenu`,Apps:`ContextMenu`,Scroll:`ScrollLock`,MozPrintableKey:`Unidentified`},Rn={8:`Backspace`,9:`Tab`,12:`Clear`,13:`Enter`,16:`Shift`,17:`Control`,18:`Alt`,19:`Pause`,20:`CapsLock`,27:`Escape`,32:` `,33:`PageUp`,34:`PageDown`,35:`End`,36:`Home`,37:`ArrowLeft`,38:`ArrowUp`,39:`ArrowRight`,40:`ArrowDown`,45:`Insert`,46:`Delete`,112:`F1`,113:`F2`,114:`F3`,115:`F4`,116:`F5`,117:`F6`,118:`F7`,119:`F8`,120:`F9`,121:`F10`,122:`F11`,123:`F12`,144:`NumLock`,145:`ScrollLock`,224:`Meta`},zn={Alt:`altKey`,Control:`ctrlKey`,Meta:`metaKey`,Shift:`shiftKey`};function Bn(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=zn[e])?!!t[e]:!1}function Vn(){return Bn}var Hn=Sn(f({},Tn,{key:function(e){if(e.key){var t=Ln[e.key]||e.key;if(t!==`Unidentified`)return t}return e.type===`keypress`?(e=yn(e),e===13?`Enter`:String.fromCharCode(e)):e.type===`keydown`||e.type===`keyup`?Rn[e.keyCode]||`Unidentified`:``},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:Vn,charCode:function(e){return e.type===`keypress`?yn(e):0},keyCode:function(e){return e.type===`keydown`||e.type===`keyup`?e.keyCode:0},which:function(e){return e.type===`keypress`?yn(e):e.type===`keydown`||e.type===`keyup`?e.keyCode:0}})),Un=Sn(f({},An,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0})),Wn=Sn(f({},Tn,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:Vn})),Gn=Sn(f({},Cn,{propertyName:0,elapsedTime:0,pseudoElement:0})),Kn=Sn(f({},An,{deltaX:function(e){return`deltaX`in e?e.deltaX:`wheelDeltaX`in e?-e.wheelDeltaX:0},deltaY:function(e){return`deltaY`in e?e.deltaY:`wheelDeltaY`in e?-e.wheelDeltaY:`wheelDelta`in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0})),qn=Sn(f({},Cn,{newState:0,oldState:0})),Jn=[9,13,27,32],Yn=fn&&`CompositionEvent`in window,Xn=null;fn&&`documentMode`in document&&(Xn=document.documentMode);var Zn=fn&&`TextEvent`in window&&!Xn,Qn=fn&&(!Yn||Xn&&8<Xn&&11>=Xn),$n=` `,er=!1;function tr(e,t){switch(e){case`keyup`:return Jn.indexOf(t.keyCode)!==-1;case`keydown`:return t.keyCode!==229;case`keypress`:case`mousedown`:case`focusout`:return!0;default:return!1}}function nr(e){return e=e.detail,typeof e==`object`&&`data`in e?e.data:null}var rr=!1;function ir(e,t){switch(e){case`compositionend`:return nr(t);case`keypress`:return t.which===32?(er=!0,$n):null;case`textInput`:return e=t.data,e===$n&&er?null:e;default:return null}}function ar(e,t){if(rr)return e===`compositionend`||!Yn&&tr(e,t)?(e=vn(),_n=gn=hn=null,rr=!1,e):null;switch(e){case`paste`:return null;case`keypress`:if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case`compositionend`:return Qn&&t.locale!==`ko`?null:t.data;default:return null}}var or={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function sr(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t===`input`?!!or[e.type]:t===`textarea`}function cr(e,t,n,r){sn?F?F.push(r):F=[r]:sn=r,t=Dd(t,`onChange`),0<t.length&&(n=new wn(`onChange`,`change`,null,n,r),e.push({event:n,listeners:t}))}var lr=null,ur=null;function dr(e){bd(e,0)}function fr(e){if(Bt(N(e)))return e}function pr(e,t){if(e===`change`)return t}var mr=!1;if(fn){var hr;if(fn){var gr=`oninput`in document;if(!gr){var _r=document.createElement(`div`);_r.setAttribute(`oninput`,`return;`),gr=typeof _r.oninput==`function`}hr=gr}else hr=!1;mr=hr&&(!document.documentMode||9<document.documentMode)}function vr(){lr&&(lr.detachEvent(`onpropertychange`,yr),ur=lr=null)}function yr(e){if(e.propertyName===`value`&&fr(ur)){var t=[];cr(t,ur,e,on(e)),un(dr,t)}}function br(e,t,n){e===`focusin`?(vr(),lr=t,ur=n,lr.attachEvent(`onpropertychange`,yr)):e===`focusout`&&vr()}function xr(e){if(e===`selectionchange`||e===`keyup`||e===`keydown`)return fr(ur)}function Sr(e,t){if(e===`click`)return fr(t)}function Cr(e,t){if(e===`input`||e===`change`)return fr(t)}function wr(e,t){return e===t&&(e!==0||1/e==1/t)||e!==e&&t!==t}var Tr=typeof Object.is==`function`?Object.is:wr;function Er(e,t){if(Tr(e,t))return!0;if(typeof e!=`object`||!e||typeof t!=`object`||!t)return!1;var n=Object.keys(e),r=Object.keys(t);if(n.length!==r.length)return!1;for(r=0;r<n.length;r++){var i=n[r];if(!ke.call(t,i)||!Tr(e[i],t[i]))return!1}return!0}function Dr(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function Or(e,t){var n=Dr(e);e=0;for(var r;n;){if(n.nodeType===3){if(r=e+n.textContent.length,e<=t&&r>=t)return{node:n,offset:t-e};e=r}a:{for(;n;){if(n.nextSibling){n=n.nextSibling;break a}n=n.parentNode}n=void 0}n=Dr(n)}}function kr(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?kr(e,t.parentNode):`contains`in e?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function Ar(e){e=e!=null&&e.ownerDocument!=null&&e.ownerDocument.defaultView!=null?e.ownerDocument.defaultView:window;for(var t=Vt(e.document);t instanceof e.HTMLIFrameElement;){try{var n=typeof t.contentWindow.location.href==`string`}catch{n=!1}if(n)e=t.contentWindow;else break;t=Vt(e.document)}return t}function jr(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t===`input`&&(e.type===`text`||e.type===`search`||e.type===`tel`||e.type===`url`||e.type===`password`)||t===`textarea`||e.contentEditable===`true`)}var Mr=fn&&`documentMode`in document&&11>=document.documentMode,Nr=null,Pr=null,Fr=null,Ir=!1;function Lr(e,t,n){var r=n.window===n?n.document:n.nodeType===9?n:n.ownerDocument;Ir||Nr==null||Nr!==Vt(r)||(r=Nr,`selectionStart`in r&&jr(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),Fr&&Er(Fr,r)||(Fr=r,r=Dd(Pr,`onSelect`),0<r.length&&(t=new wn(`onSelect`,`select`,null,t,n),e.push({event:t,listeners:r}),t.target=Nr)))}function Rr(e,t){var n={};return n[e.toLowerCase()]=t.toLowerCase(),n[`Webkit`+e]=`webkit`+t,n[`Moz`+e]=`moz`+t,n}var zr={animationend:Rr(`Animation`,`AnimationEnd`),animationiteration:Rr(`Animation`,`AnimationIteration`),animationstart:Rr(`Animation`,`AnimationStart`),transitionrun:Rr(`Transition`,`TransitionRun`),transitionstart:Rr(`Transition`,`TransitionStart`),transitioncancel:Rr(`Transition`,`TransitionCancel`),transitionend:Rr(`Transition`,`TransitionEnd`)},Br={},Vr={};fn&&(Vr=document.createElement(`div`).style,`AnimationEvent`in window||(delete zr.animationend.animation,delete zr.animationiteration.animation,delete zr.animationstart.animation),`TransitionEvent`in window||delete zr.transitionend.transition);function Hr(e){if(Br[e])return Br[e];if(!zr[e])return e;var t=zr[e],n;for(n in t)if(t.hasOwnProperty(n)&&n in Vr)return Br[e]=t[n];return e}var Ur=Hr(`animationend`),Wr=Hr(`animationiteration`),Gr=Hr(`animationstart`),Kr=Hr(`transitionrun`),qr=Hr(`transitionstart`),Jr=Hr(`transitioncancel`),Yr=Hr(`transitionend`),Xr=new Map,Zr=`abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel`.split(` `);Zr.push(`scrollEnd`);function Qr(e,t){Xr.set(e,t),Dt(t,[e])}var $r=typeof reportError==`function`?reportError:function(e){if(typeof window==`object`&&typeof window.ErrorEvent==`function`){var t=new window.ErrorEvent(`error`,{bubbles:!0,cancelable:!0,message:typeof e==`object`&&e&&typeof e.message==`string`?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process==`object`&&typeof process.emit==`function`){process.emit(`uncaughtException`,e);return}console.error(e)},ei=[],ti=0,ni=0;function ri(){for(var e=ti,t=ni=ti=0;t<e;){var n=ei[t];ei[t++]=null;var r=ei[t];ei[t++]=null;var i=ei[t];ei[t++]=null;var a=ei[t];if(ei[t++]=null,r!==null&&i!==null){var o=r.pending;o===null?i.next=i:(i.next=o.next,o.next=i),r.pending=i}a!==0&&si(n,i,a)}}function ii(e,t,n,r){ei[ti++]=e,ei[ti++]=t,ei[ti++]=n,ei[ti++]=r,ni|=r,e.lanes|=r,e=e.alternate,e!==null&&(e.lanes|=r)}function ai(e,t,n,r){return ii(e,t,n,r),ci(e)}function oi(e,t){return ii(e,null,null,t),ci(e)}function si(e,t,n){e.lanes|=n;var r=e.alternate;r!==null&&(r.lanes|=n);for(var i=!1,a=e.return;a!==null;)a.childLanes|=n,r=a.alternate,r!==null&&(r.childLanes|=n),a.tag===22&&(e=a.stateNode,e===null||e._visibility&1||(i=!0)),e=a,a=a.return;return e.tag===3?(a=e.stateNode,i&&t!==null&&(i=31-Ge(n),e=a.hiddenUpdates,r=e[i],r===null?e[i]=[t]:r.push(t),t.lane=n|536870912),a):null}function ci(e){if(50<pu)throw pu=0,mu=null,Error(i(185));for(var t=e.return;t!==null;)e=t,t=e.return;return e.tag===3?e.stateNode:null}var li={};function ui(e,t,n,r){this.tag=e,this.key=n,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function di(e,t,n,r){return new ui(e,t,n,r)}function fi(e){return e=e.prototype,!(!e||!e.isReactComponent)}function pi(e,t){var n=e.alternate;return n===null?(n=di(e.tag,t,e.key,e.mode),n.elementType=e.elementType,n.type=e.type,n.stateNode=e.stateNode,n.alternate=e,e.alternate=n):(n.pendingProps=t,n.type=e.type,n.flags=0,n.subtreeFlags=0,n.deletions=null),n.flags=e.flags&65011712,n.childLanes=e.childLanes,n.lanes=e.lanes,n.child=e.child,n.memoizedProps=e.memoizedProps,n.memoizedState=e.memoizedState,n.updateQueue=e.updateQueue,t=e.dependencies,n.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},n.sibling=e.sibling,n.index=e.index,n.ref=e.ref,n.refCleanup=e.refCleanup,n}function mi(e,t){e.flags&=65011714;var n=e.alternate;return n===null?(e.childLanes=0,e.lanes=t,e.child=null,e.subtreeFlags=0,e.memoizedProps=null,e.memoizedState=null,e.updateQueue=null,e.dependencies=null,e.stateNode=null):(e.childLanes=n.childLanes,e.lanes=n.lanes,e.child=n.child,e.subtreeFlags=0,e.deletions=null,e.memoizedProps=n.memoizedProps,e.memoizedState=n.memoizedState,e.updateQueue=n.updateQueue,e.type=n.type,t=n.dependencies,e.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext}),e}function hi(e,t,n,r,a,o){var s=0;if(r=e,typeof e==`function`)fi(e)&&(s=1);else if(typeof e==`string`)s=Uf(e,n,me.current)?26:e===`html`||e===`head`||e===`body`?27:5;else a:switch(e){case re:return e=di(31,n,t,a),e.elementType=re,e.lanes=o,e;case y:return gi(n.children,a,o,t);case b:s=8,a|=24;break;case x:return e=di(12,n,t,a|2),e.elementType=x,e.lanes=o,e;case ee:return e=di(13,n,t,a),e.elementType=ee,e.lanes=o,e;case te:return e=di(19,n,t,a),e.elementType=te,e.lanes=o,e;default:if(typeof e==`object`&&e)switch(e.$$typeof){case C:s=10;break a;case S:s=9;break a;case w:s=11;break a;case ne:s=14;break a;case T:s=16,r=null;break a}s=29,n=Error(i(130,e===null?`null`:typeof e,``)),r=null}return t=di(s,n,t,a),t.elementType=e,t.type=r,t.lanes=o,t}function gi(e,t,n,r){return e=di(7,e,r,t),e.lanes=n,e}function _i(e,t,n){return e=di(6,e,null,t),e.lanes=n,e}function vi(e){var t=di(18,null,null,0);return t.stateNode=e,t}function yi(e,t,n){return t=di(4,e.children===null?[]:e.children,e.key,t),t.lanes=n,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}var bi=new WeakMap;function xi(e,t){if(typeof e==`object`&&e){var n=bi.get(e);return n===void 0?(t={value:e,source:t,stack:Oe(t)},bi.set(e,t),t):n}return{value:e,source:t,stack:Oe(t)}}var Si=[],Ci=0,wi=null,Ti=0,Ei=[],Di=0,Oi=null,ki=1,Ai=``;function ji(e,t){Si[Ci++]=Ti,Si[Ci++]=wi,wi=e,Ti=t}function Mi(e,t,n){Ei[Di++]=ki,Ei[Di++]=Ai,Ei[Di++]=Oi,Oi=e;var r=ki;e=Ai;var i=32-Ge(r)-1;r&=~(1<<i),n+=1;var a=32-Ge(t)+i;if(30<a){var o=i-i%5;a=(r&(1<<o)-1).toString(32),r>>=o,i-=o,ki=1<<32-Ge(t)+i|n<<i|r,Ai=a+e}else ki=1<<a|n<<i|r,Ai=e}function Ni(e){e.return!==null&&(ji(e,1),Mi(e,1,0))}function Pi(e){for(;e===wi;)wi=Si[--Ci],Si[Ci]=null,Ti=Si[--Ci],Si[Ci]=null;for(;e===Oi;)Oi=Ei[--Di],Ei[Di]=null,Ai=Ei[--Di],Ei[Di]=null,ki=Ei[--Di],Ei[Di]=null}function Fi(e,t){Ei[Di++]=ki,Ei[Di++]=Ai,Ei[Di++]=Oi,ki=t.id,Ai=t.overflow,Oi=e}var Ii=null,I=null,L=!1,Li=null,Ri=!1,zi=Error(i(519));function Bi(e){throw Ki(xi(Error(i(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?`text`:`HTML`,``)),e)),zi}function Vi(e){var t=e.stateNode,n=e.type,r=e.memoizedProps;switch(t[j]=e,t[mt]=r,n){case`dialog`:Z(`cancel`,t),Z(`close`,t);break;case`iframe`:case`object`:case`embed`:Z(`load`,t);break;case`video`:case`audio`:for(n=0;n<vd.length;n++)Z(vd[n],t);break;case`source`:Z(`error`,t);break;case`img`:case`image`:case`link`:Z(`error`,t),Z(`load`,t);break;case`details`:Z(`toggle`,t);break;case`input`:Z(`invalid`,t),Wt(t,r.value,r.defaultValue,r.checked,r.defaultChecked,r.type,r.name,!0);break;case`select`:Z(`invalid`,t);break;case`textarea`:Z(`invalid`,t),Jt(t,r.value,r.defaultValue,r.children)}n=r.children,typeof n!=`string`&&typeof n!=`number`&&typeof n!=`bigint`||t.textContent===``+n||!0===r.suppressHydrationWarning||Nd(t.textContent,n)?(r.popover!=null&&(Z(`beforetoggle`,t),Z(`toggle`,t)),r.onScroll!=null&&Z(`scroll`,t),r.onScrollEnd!=null&&Z(`scrollend`,t),r.onClick!=null&&(t.onclick=rn),t=!0):t=!1,t||Bi(e,!0)}function Hi(e){for(Ii=e.return;Ii;)switch(Ii.tag){case 5:case 31:case 13:Ri=!1;return;case 27:case 3:Ri=!0;return;default:Ii=Ii.return}}function Ui(e){if(e!==Ii)return!1;if(!L)return Hi(e),L=!0,!1;var t=e.tag,n;if((n=t!==3&&t!==27)&&((n=t===5)&&(n=e.type,n=!(n!==`form`&&n!==`button`)||Wd(e.type,e.memoizedProps)),n=!n),n&&I&&Bi(e),Hi(e),t===13){if(e=e.memoizedState,e=e===null?null:e.dehydrated,!e)throw Error(i(317));I=uf(e)}else if(t===31){if(e=e.memoizedState,e=e===null?null:e.dehydrated,!e)throw Error(i(317));I=uf(e)}else t===27?(t=I,$(e.type)?(e=lf,lf=null,I=e):I=t):I=Ii?cf(e.stateNode.nextSibling):null;return!0}function Wi(){I=Ii=null,L=!1}function Gi(){var e=Li;return e!==null&&($l===null?$l=e:$l.push.apply($l,e),Li=null),e}function Ki(e){Li===null?Li=[e]:Li.push(e)}var qi=pe(null),Ji=null,Yi=null;function Xi(e,t,n){k(qi,t._currentValue),t._currentValue=n}function Zi(e){e._currentValue=qi.current,O(qi)}function Qi(e,t,n){for(;e!==null;){var r=e.alternate;if((e.childLanes&t)===t?r!==null&&(r.childLanes&t)!==t&&(r.childLanes|=t):(e.childLanes|=t,r!==null&&(r.childLanes|=t)),e===n)break;e=e.return}}function $i(e,t,n,r){var a=e.child;for(a!==null&&(a.return=e);a!==null;){var o=a.dependencies;if(o!==null){var s=a.child;o=o.firstContext;a:for(;o!==null;){var c=o;o=a;for(var l=0;l<t.length;l++)if(c.context===t[l]){o.lanes|=n,c=o.alternate,c!==null&&(c.lanes|=n),Qi(o.return,n,e),r||(s=null);break a}o=c.next}}else if(a.tag===18){if(s=a.return,s===null)throw Error(i(341));s.lanes|=n,o=s.alternate,o!==null&&(o.lanes|=n),Qi(s,n,e),s=null}else s=a.child;if(s!==null)s.return=a;else for(s=a;s!==null;){if(s===e){s=null;break}if(a=s.sibling,a!==null){a.return=s.return,s=a;break}s=s.return}a=s}}function ea(e,t,n,r){e=null;for(var a=t,o=!1;a!==null;){if(!o){if(a.flags&524288)o=!0;else if(a.flags&262144)break}if(a.tag===10){var s=a.alternate;if(s===null)throw Error(i(387));if(s=s.memoizedProps,s!==null){var c=a.type;Tr(a.pendingProps.value,s.value)||(e===null?e=[c]:e.push(c))}}else if(a===_e.current){if(s=a.alternate,s===null)throw Error(i(387));s.memoizedState.memoizedState!==a.memoizedState.memoizedState&&(e===null?e=[Qf]:e.push(Qf))}a=a.return}e!==null&&$i(t,e,n,r),t.flags|=262144}function ta(e){for(e=e.firstContext;e!==null;){if(!Tr(e.context._currentValue,e.memoizedValue))return!0;e=e.next}return!1}function na(e){Ji=e,Yi=null,e=e.dependencies,e!==null&&(e.firstContext=null)}function ra(e){return aa(Ji,e)}function ia(e,t){return Ji===null&&na(e),aa(e,t)}function aa(e,t){var n=t._currentValue;if(t={context:t,memoizedValue:n,next:null},Yi===null){if(e===null)throw Error(i(308));Yi=t,e.dependencies={lanes:0,firstContext:t},e.flags|=524288}else Yi=Yi.next=t;return n}var oa=typeof AbortController<`u`?AbortController:function(){var e=[],t=this.signal={aborted:!1,addEventListener:function(t,n){e.push(n)}};this.abort=function(){t.aborted=!0,e.forEach(function(e){return e()})}},sa=t.unstable_scheduleCallback,ca=t.unstable_NormalPriority,la={$$typeof:C,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function ua(){return{controller:new oa,data:new Map,refCount:0}}function da(e){e.refCount--,e.refCount===0&&sa(ca,function(){e.controller.abort()})}var fa=null,pa=0,ma=0,ha=null;function ga(e,t){if(fa===null){var n=fa=[];pa=0,ma=fd(),ha={status:`pending`,value:void 0,then:function(e){n.push(e)}}}return pa++,t.then(_a,_a),t}function _a(){if(--pa===0&&fa!==null){ha!==null&&(ha.status=`fulfilled`);var e=fa;fa=null,ma=0,ha=null;for(var t=0;t<e.length;t++)(0,e[t])()}}function va(e,t){var n=[],r={status:`pending`,value:null,reason:null,then:function(e){n.push(e)}};return e.then(function(){r.status=`fulfilled`,r.value=t;for(var e=0;e<n.length;e++)(0,n[e])(t)},function(e){for(r.status=`rejected`,r.reason=e,e=0;e<n.length;e++)(0,n[e])(void 0)}),r}var ya=E.S;E.S=function(e,t){nu=Pe(),typeof t==`object`&&t&&typeof t.then==`function`&&ga(e,t),ya!==null&&ya(e,t)};var ba=pe(null);function xa(){var e=ba.current;return e===null?G.pooledCache:e}function Sa(e,t){t===null?k(ba,ba.current):k(ba,t.pool)}function Ca(){var e=xa();return e===null?null:{parent:la._currentValue,pool:e}}var wa=Error(i(460)),Ta=Error(i(474)),Ea=Error(i(542)),Da={then:function(){}};function Oa(e){return e=e.status,e===`fulfilled`||e===`rejected`}function ka(e,t,n){switch(n=e[n],n===void 0?e.push(t):n!==t&&(t.then(rn,rn),t=n),t.status){case`fulfilled`:return t.value;case`rejected`:throw e=t.reason,Na(e),e;default:if(typeof t.status==`string`)t.then(rn,rn);else{if(e=G,e!==null&&100<e.shellSuspendCounter)throw Error(i(482));e=t,e.status=`pending`,e.then(function(e){if(t.status===`pending`){var n=t;n.status=`fulfilled`,n.value=e}},function(e){if(t.status===`pending`){var n=t;n.status=`rejected`,n.reason=e}})}switch(t.status){case`fulfilled`:return t.value;case`rejected`:throw e=t.reason,Na(e),e}throw ja=t,wa}}function Aa(e){try{var t=e._init;return t(e._payload)}catch(e){throw typeof e==`object`&&e&&typeof e.then==`function`?(ja=e,wa):e}}var ja=null;function Ma(){if(ja===null)throw Error(i(459));var e=ja;return ja=null,e}function Na(e){if(e===wa||e===Ea)throw Error(i(483))}var Pa=null,Fa=0;function Ia(e){var t=Fa;return Fa+=1,Pa===null&&(Pa=[]),ka(Pa,e,t)}function La(e,t){t=t.props.ref,e.ref=t===void 0?null:t}function Ra(e,t){throw t.$$typeof===m?Error(i(525)):(e=Object.prototype.toString.call(t),Error(i(31,e===`[object Object]`?`object with keys {`+Object.keys(t).join(`, `)+`}`:e)))}function za(e){function t(t,n){if(e){var r=t.deletions;r===null?(t.deletions=[n],t.flags|=16):r.push(n)}}function n(n,r){if(!e)return null;for(;r!==null;)t(n,r),r=r.sibling;return null}function r(e){for(var t=new Map;e!==null;)e.key===null?t.set(e.index,e):t.set(e.key,e),e=e.sibling;return t}function a(e,t){return e=pi(e,t),e.index=0,e.sibling=null,e}function o(t,n,r){return t.index=r,e?(r=t.alternate,r===null?(t.flags|=67108866,n):(r=r.index,r<n?(t.flags|=67108866,n):r)):(t.flags|=1048576,n)}function s(t){return e&&t.alternate===null&&(t.flags|=67108866),t}function c(e,t,n,r){return t===null||t.tag!==6?(t=_i(n,e.mode,r),t.return=e,t):(t=a(t,n),t.return=e,t)}function l(e,t,n,r){var i=n.type;return i===y?d(e,t,n.props.children,r,n.key):t!==null&&(t.elementType===i||typeof i==`object`&&i&&i.$$typeof===T&&Aa(i)===t.type)?(t=a(t,n.props),La(t,n),t.return=e,t):(t=hi(n.type,n.key,n.props,null,e.mode,r),La(t,n),t.return=e,t)}function u(e,t,n,r){return t===null||t.tag!==4||t.stateNode.containerInfo!==n.containerInfo||t.stateNode.implementation!==n.implementation?(t=yi(n,e.mode,r),t.return=e,t):(t=a(t,n.children||[]),t.return=e,t)}function d(e,t,n,r,i){return t===null||t.tag!==7?(t=gi(n,e.mode,r,i),t.return=e,t):(t=a(t,n),t.return=e,t)}function f(e,t,n){if(typeof t==`string`&&t!==``||typeof t==`number`||typeof t==`bigint`)return t=_i(``+t,e.mode,n),t.return=e,t;if(typeof t==`object`&&t){switch(t.$$typeof){case g:return n=hi(t.type,t.key,t.props,null,e.mode,n),La(n,t),n.return=e,n;case v:return t=yi(t,e.mode,n),t.return=e,t;case T:return t=Aa(t),f(e,t,n)}if(le(t)||oe(t))return t=gi(t,e.mode,n,null),t.return=e,t;if(typeof t.then==`function`)return f(e,Ia(t),n);if(t.$$typeof===C)return f(e,ia(e,t),n);Ra(e,t)}return null}function p(e,t,n,r){var i=t===null?null:t.key;if(typeof n==`string`&&n!==``||typeof n==`number`||typeof n==`bigint`)return i===null?c(e,t,``+n,r):null;if(typeof n==`object`&&n){switch(n.$$typeof){case g:return n.key===i?l(e,t,n,r):null;case v:return n.key===i?u(e,t,n,r):null;case T:return n=Aa(n),p(e,t,n,r)}if(le(n)||oe(n))return i===null?d(e,t,n,r,null):null;if(typeof n.then==`function`)return p(e,t,Ia(n),r);if(n.$$typeof===C)return p(e,t,ia(e,n),r);Ra(e,n)}return null}function m(e,t,n,r,i){if(typeof r==`string`&&r!==``||typeof r==`number`||typeof r==`bigint`)return e=e.get(n)||null,c(t,e,``+r,i);if(typeof r==`object`&&r){switch(r.$$typeof){case g:return e=e.get(r.key===null?n:r.key)||null,l(t,e,r,i);case v:return e=e.get(r.key===null?n:r.key)||null,u(t,e,r,i);case T:return r=Aa(r),m(e,t,n,r,i)}if(le(r)||oe(r))return e=e.get(n)||null,d(t,e,r,i,null);if(typeof r.then==`function`)return m(e,t,n,Ia(r),i);if(r.$$typeof===C)return m(e,t,n,ia(t,r),i);Ra(t,r)}return null}function h(i,a,s,c){for(var l=null,u=null,d=a,h=a=0,g=null;d!==null&&h<s.length;h++){d.index>h?(g=d,d=null):g=d.sibling;var _=p(i,d,s[h],c);if(_===null){d===null&&(d=g);break}e&&d&&_.alternate===null&&t(i,d),a=o(_,a,h),u===null?l=_:u.sibling=_,u=_,d=g}if(h===s.length)return n(i,d),L&&ji(i,h),l;if(d===null){for(;h<s.length;h++)d=f(i,s[h],c),d!==null&&(a=o(d,a,h),u===null?l=d:u.sibling=d,u=d);return L&&ji(i,h),l}for(d=r(d);h<s.length;h++)g=m(d,i,h,s[h],c),g!==null&&(e&&g.alternate!==null&&d.delete(g.key===null?h:g.key),a=o(g,a,h),u===null?l=g:u.sibling=g,u=g);return e&&d.forEach(function(e){return t(i,e)}),L&&ji(i,h),l}function _(a,s,c,l){if(c==null)throw Error(i(151));for(var u=null,d=null,h=s,g=s=0,_=null,v=c.next();h!==null&&!v.done;g++,v=c.next()){h.index>g?(_=h,h=null):_=h.sibling;var y=p(a,h,v.value,l);if(y===null){h===null&&(h=_);break}e&&h&&y.alternate===null&&t(a,h),s=o(y,s,g),d===null?u=y:d.sibling=y,d=y,h=_}if(v.done)return n(a,h),L&&ji(a,g),u;if(h===null){for(;!v.done;g++,v=c.next())v=f(a,v.value,l),v!==null&&(s=o(v,s,g),d===null?u=v:d.sibling=v,d=v);return L&&ji(a,g),u}for(h=r(h);!v.done;g++,v=c.next())v=m(h,a,g,v.value,l),v!==null&&(e&&v.alternate!==null&&h.delete(v.key===null?g:v.key),s=o(v,s,g),d===null?u=v:d.sibling=v,d=v);return e&&h.forEach(function(e){return t(a,e)}),L&&ji(a,g),u}function b(e,r,o,c){if(typeof o==`object`&&o&&o.type===y&&o.key===null&&(o=o.props.children),typeof o==`object`&&o){switch(o.$$typeof){case g:a:{for(var l=o.key;r!==null;){if(r.key===l){if(l=o.type,l===y){if(r.tag===7){n(e,r.sibling),c=a(r,o.props.children),c.return=e,e=c;break a}}else if(r.elementType===l||typeof l==`object`&&l&&l.$$typeof===T&&Aa(l)===r.type){n(e,r.sibling),c=a(r,o.props),La(c,o),c.return=e,e=c;break a}n(e,r);break}else t(e,r);r=r.sibling}o.type===y?(c=gi(o.props.children,e.mode,c,o.key),c.return=e,e=c):(c=hi(o.type,o.key,o.props,null,e.mode,c),La(c,o),c.return=e,e=c)}return s(e);case v:a:{for(l=o.key;r!==null;){if(r.key===l)if(r.tag===4&&r.stateNode.containerInfo===o.containerInfo&&r.stateNode.implementation===o.implementation){n(e,r.sibling),c=a(r,o.children||[]),c.return=e,e=c;break a}else{n(e,r);break}else t(e,r);r=r.sibling}c=yi(o,e.mode,c),c.return=e,e=c}return s(e);case T:return o=Aa(o),b(e,r,o,c)}if(le(o))return h(e,r,o,c);if(oe(o)){if(l=oe(o),typeof l!=`function`)throw Error(i(150));return o=l.call(o),_(e,r,o,c)}if(typeof o.then==`function`)return b(e,r,Ia(o),c);if(o.$$typeof===C)return b(e,r,ia(e,o),c);Ra(e,o)}return typeof o==`string`&&o!==``||typeof o==`number`||typeof o==`bigint`?(o=``+o,r!==null&&r.tag===6?(n(e,r.sibling),c=a(r,o),c.return=e,e=c):(n(e,r),c=_i(o,e.mode,c),c.return=e,e=c),s(e)):n(e,r)}return function(e,t,n,r){try{Fa=0;var i=b(e,t,n,r);return Pa=null,i}catch(t){if(t===wa||t===Ea)throw t;var a=di(29,t,null,e.mode);return a.lanes=r,a.return=e,a}}}var Ba=za(!0),Va=za(!1),Ha=!1;function Ua(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function Wa(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,callbacks:null})}function Ga(e){return{lane:e,tag:0,payload:null,callback:null,next:null}}function Ka(e,t,n){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,W&2){var i=r.pending;return i===null?t.next=t:(t.next=i.next,i.next=t),r.pending=t,t=ci(e),si(e,null,n),t}return ii(e,r,t,n),ci(e)}function qa(e,t,n){if(t=t.updateQueue,t!==null&&(t=t.shared,n&4194048)){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,st(e,n)}}function Ja(e,t){var n=e.updateQueue,r=e.alternate;if(r!==null&&(r=r.updateQueue,n===r)){var i=null,a=null;if(n=n.firstBaseUpdate,n!==null){do{var o={lane:n.lane,tag:n.tag,payload:n.payload,callback:null,next:null};a===null?i=a=o:a=a.next=o,n=n.next}while(n!==null);a===null?i=a=t:a=a.next=t}else i=a=t;n={baseState:r.baseState,firstBaseUpdate:i,lastBaseUpdate:a,shared:r.shared,callbacks:r.callbacks},e.updateQueue=n;return}e=n.lastBaseUpdate,e===null?n.firstBaseUpdate=t:e.next=t,n.lastBaseUpdate=t}var Ya=!1;function Xa(){if(Ya){var e=ha;if(e!==null)throw e}}function Za(e,t,n,r){Ya=!1;var i=e.updateQueue;Ha=!1;var a=i.firstBaseUpdate,o=i.lastBaseUpdate,s=i.shared.pending;if(s!==null){i.shared.pending=null;var c=s,l=c.next;c.next=null,o===null?a=l:o.next=l,o=c;var u=e.alternate;u!==null&&(u=u.updateQueue,s=u.lastBaseUpdate,s!==o&&(s===null?u.firstBaseUpdate=l:s.next=l,u.lastBaseUpdate=c))}if(a!==null){var d=i.baseState;o=0,u=l=c=null,s=a;do{var p=s.lane&-536870913,m=p!==s.lane;if(m?(q&p)===p:(r&p)===p){p!==0&&p===ma&&(Ya=!0),u!==null&&(u=u.next={lane:0,tag:s.tag,payload:s.payload,callback:null,next:null});a:{var h=e,g=s;p=t;var _=n;switch(g.tag){case 1:if(h=g.payload,typeof h==`function`){d=h.call(_,d,p);break a}d=h;break a;case 3:h.flags=h.flags&-65537|128;case 0:if(h=g.payload,p=typeof h==`function`?h.call(_,d,p):h,p==null)break a;d=f({},d,p);break a;case 2:Ha=!0}}p=s.callback,p!==null&&(e.flags|=64,m&&(e.flags|=8192),m=i.callbacks,m===null?i.callbacks=[p]:m.push(p))}else m={lane:p,tag:s.tag,payload:s.payload,callback:s.callback,next:null},u===null?(l=u=m,c=d):u=u.next=m,o|=p;if(s=s.next,s===null){if(s=i.shared.pending,s===null)break;m=s,s=m.next,m.next=null,i.lastBaseUpdate=m,i.shared.pending=null}}while(1);u===null&&(c=d),i.baseState=c,i.firstBaseUpdate=l,i.lastBaseUpdate=u,a===null&&(i.shared.lanes=0),ql|=o,e.lanes=o,e.memoizedState=d}}function Qa(e,t){if(typeof e!=`function`)throw Error(i(191,e));e.call(t)}function $a(e,t){var n=e.callbacks;if(n!==null)for(e.callbacks=null,e=0;e<n.length;e++)Qa(n[e],t)}var eo=pe(null),to=pe(0);function no(e,t){e=Gl,k(to,e),k(eo,t),Gl=e|t.baseLanes}function ro(){k(to,Gl),k(eo,eo.current)}function io(){Gl=to.current,O(eo),O(to)}var ao=pe(null),oo=null;function so(e){var t=e.alternate;k(po,po.current&1),k(ao,e),oo===null&&(t===null||eo.current!==null||t.memoizedState!==null)&&(oo=e)}function co(e){k(po,po.current),k(ao,e),oo===null&&(oo=e)}function lo(e){e.tag===22?(k(po,po.current),k(ao,e),oo===null&&(oo=e)):uo(e)}function uo(){k(po,po.current),k(ao,ao.current)}function fo(e){O(ao),oo===e&&(oo=null),O(po)}var po=pe(0);function mo(e){for(var t=e;t!==null;){if(t.tag===13){var n=t.memoizedState;if(n!==null&&(n=n.dehydrated,n===null||af(n)||of(n)))return t}else if(t.tag===19&&(t.memoizedProps.revealOrder===`forwards`||t.memoizedProps.revealOrder===`backwards`||t.memoizedProps.revealOrder===`unstable_legacy-backwards`||t.memoizedProps.revealOrder===`together`)){if(t.flags&128)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var ho=0,R=null,z=null,B=null,go=!1,_o=!1,vo=!1,yo=0,bo=0,xo=null,So=0;function V(){throw Error(i(321))}function Co(e,t){if(t===null)return!1;for(var n=0;n<t.length&&n<e.length;n++)if(!Tr(e[n],t[n]))return!1;return!0}function wo(e,t,n,r,i,a){return ho=a,R=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,E.H=e===null||e.memoizedState===null?Vs:Hs,vo=!1,a=n(r,i),vo=!1,_o&&(a=Eo(t,n,r,i)),To(e),a}function To(e){E.H=Bs;var t=z!==null&&z.next!==null;if(ho=0,B=z=R=null,go=!1,bo=0,xo=null,t)throw Error(i(300));e===null||ac||(e=e.dependencies,e!==null&&ta(e)&&(ac=!0))}function Eo(e,t,n,r){R=e;var a=0;do{if(_o&&(xo=null),bo=0,_o=!1,25<=a)throw Error(i(301));if(a+=1,B=z=null,e.updateQueue!=null){var o=e.updateQueue;o.lastEffect=null,o.events=null,o.stores=null,o.memoCache!=null&&(o.memoCache.index=0)}E.H=Us,o=t(n,r)}while(_o);return o}function Do(){var e=E.H,t=e.useState()[0];return t=typeof t.then==`function`?Po(t):t,e=e.useState()[0],(z===null?null:z.memoizedState)!==e&&(R.flags|=1024),t}function Oo(){var e=yo!==0;return yo=0,e}function ko(e,t,n){t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~n}function Ao(e){if(go){for(e=e.memoizedState;e!==null;){var t=e.queue;t!==null&&(t.pending=null),e=e.next}go=!1}ho=0,B=z=R=null,_o=!1,bo=yo=0,xo=null}function jo(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return B===null?R.memoizedState=B=e:B=B.next=e,B}function Mo(){if(z===null){var e=R.alternate;e=e===null?null:e.memoizedState}else e=z.next;var t=B===null?R.memoizedState:B.next;if(t!==null)B=t,z=e;else{if(e===null)throw R.alternate===null?Error(i(467)):Error(i(310));z=e,e={memoizedState:z.memoizedState,baseState:z.baseState,baseQueue:z.baseQueue,queue:z.queue,next:null},B===null?R.memoizedState=B=e:B=B.next=e}return B}function No(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function Po(e){var t=bo;return bo+=1,xo===null&&(xo=[]),e=ka(xo,e,t),t=R,(B===null?t.memoizedState:B.next)===null&&(t=t.alternate,E.H=t===null||t.memoizedState===null?Vs:Hs),e}function Fo(e){if(typeof e==`object`&&e){if(typeof e.then==`function`)return Po(e);if(e.$$typeof===C)return ra(e)}throw Error(i(438,String(e)))}function Io(e){var t=null,n=R.updateQueue;if(n!==null&&(t=n.memoCache),t==null){var r=R.alternate;r!==null&&(r=r.updateQueue,r!==null&&(r=r.memoCache,r!=null&&(t={data:r.data.map(function(e){return e.slice()}),index:0})))}if(t??={data:[],index:0},n===null&&(n=No(),R.updateQueue=n),n.memoCache=t,n=t.data[t.index],n===void 0)for(n=t.data[t.index]=Array(e),r=0;r<e;r++)n[r]=ie;return t.index++,n}function Lo(e,t){return typeof t==`function`?t(e):t}function Ro(e){return zo(Mo(),z,e)}function zo(e,t,n){var r=e.queue;if(r===null)throw Error(i(311));r.lastRenderedReducer=n;var a=e.baseQueue,o=r.pending;if(o!==null){if(a!==null){var s=a.next;a.next=o.next,o.next=s}t.baseQueue=a=o,r.pending=null}if(o=e.baseState,a===null)e.memoizedState=o;else{t=a.next;var c=s=null,l=null,u=t,d=!1;do{var f=u.lane&-536870913;if(f===u.lane?(ho&f)===f:(q&f)===f){var p=u.revertLane;if(p===0)l!==null&&(l=l.next={lane:0,revertLane:0,gesture:null,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null}),f===ma&&(d=!0);else if((ho&p)===p){u=u.next,p===ma&&(d=!0);continue}else f={lane:0,revertLane:u.revertLane,gesture:null,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null},l===null?(c=l=f,s=o):l=l.next=f,R.lanes|=p,ql|=p;f=u.action,vo&&n(o,f),o=u.hasEagerState?u.eagerState:n(o,f)}else p={lane:f,revertLane:u.revertLane,gesture:u.gesture,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null},l===null?(c=l=p,s=o):l=l.next=p,R.lanes|=f,ql|=f;u=u.next}while(u!==null&&u!==t);if(l===null?s=o:l.next=c,!Tr(o,e.memoizedState)&&(ac=!0,d&&(n=ha,n!==null)))throw n;e.memoizedState=o,e.baseState=s,e.baseQueue=l,r.lastRenderedState=o}return a===null&&(r.lanes=0),[e.memoizedState,r.dispatch]}function Bo(e){var t=Mo(),n=t.queue;if(n===null)throw Error(i(311));n.lastRenderedReducer=e;var r=n.dispatch,a=n.pending,o=t.memoizedState;if(a!==null){n.pending=null;var s=a=a.next;do o=e(o,s.action),s=s.next;while(s!==a);Tr(o,t.memoizedState)||(ac=!0),t.memoizedState=o,t.baseQueue===null&&(t.baseState=o),n.lastRenderedState=o}return[o,r]}function Vo(e,t,n){var r=R,a=Mo(),o=L;if(o){if(n===void 0)throw Error(i(407));n=n()}else n=t();var s=!Tr((z||a).memoizedState,n);if(s&&(a.memoizedState=n,ac=!0),a=a.queue,fs(Wo.bind(null,r,a,e),[e]),a.getSnapshot!==t||s||B!==null&&B.memoizedState.tag&1){if(r.flags|=2048,ss(9,{destroy:void 0},Uo.bind(null,r,a,n,t),null),G===null)throw Error(i(349));o||ho&127||Ho(r,t,n)}return n}function Ho(e,t,n){e.flags|=16384,e={getSnapshot:t,value:n},t=R.updateQueue,t===null?(t=No(),R.updateQueue=t,t.stores=[e]):(n=t.stores,n===null?t.stores=[e]:n.push(e))}function Uo(e,t,n,r){t.value=n,t.getSnapshot=r,Go(t)&&Ko(e)}function Wo(e,t,n){return n(function(){Go(t)&&Ko(e)})}function Go(e){var t=e.getSnapshot;e=e.value;try{var n=t();return!Tr(e,n)}catch{return!0}}function Ko(e){var t=oi(e,2);t!==null&&_u(t,e,2)}function qo(e){var t=jo();if(typeof e==`function`){var n=e;if(e=n(),vo){A(!0);try{n()}finally{A(!1)}}}return t.memoizedState=t.baseState=e,t.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:Lo,lastRenderedState:e},t}function Jo(e,t,n,r){return e.baseState=n,zo(e,z,typeof r==`function`?r:Lo)}function Yo(e,t,n,r,a){if(Ls(e))throw Error(i(485));if(e=t.action,e!==null){var o={payload:a,action:e,next:null,isTransition:!0,status:`pending`,value:null,reason:null,listeners:[],then:function(e){o.listeners.push(e)}};E.T===null?o.isTransition=!1:n(!0),r(o),n=t.pending,n===null?(o.next=t.pending=o,Xo(t,o)):(o.next=n.next,t.pending=n.next=o)}}function Xo(e,t){var n=t.action,r=t.payload,i=e.state;if(t.isTransition){var a=E.T,o={};E.T=o;try{var s=n(i,r),c=E.S;c!==null&&c(o,s),Zo(e,t,s)}catch(n){$o(e,t,n)}finally{a!==null&&o.types!==null&&(a.types=o.types),E.T=a}}else try{a=n(i,r),Zo(e,t,a)}catch(n){$o(e,t,n)}}function Zo(e,t,n){typeof n==`object`&&n&&typeof n.then==`function`?n.then(function(n){Qo(e,t,n)},function(n){return $o(e,t,n)}):Qo(e,t,n)}function Qo(e,t,n){t.status=`fulfilled`,t.value=n,es(t),e.state=n,t=e.pending,t!==null&&(n=t.next,n===t?e.pending=null:(n=n.next,t.next=n,Xo(e,n)))}function $o(e,t,n){var r=e.pending;if(e.pending=null,r!==null){r=r.next;do t.status=`rejected`,t.reason=n,es(t),t=t.next;while(t!==r)}e.action=null}function es(e){e=e.listeners;for(var t=0;t<e.length;t++)(0,e[t])()}function ts(e,t){return t}function ns(e,t){if(L){var n=G.formState;if(n!==null){a:{var r=R;if(L){if(I){b:{for(var i=I,a=Ri;i.nodeType!==8;){if(!a){i=null;break b}if(i=cf(i.nextSibling),i===null){i=null;break b}}a=i.data,i=a===`F!`||a===`F`?i:null}if(i){I=cf(i.nextSibling),r=i.data===`F!`;break a}}Bi(r)}r=!1}r&&(t=n[0])}}return n=jo(),n.memoizedState=n.baseState=t,r={pending:null,lanes:0,dispatch:null,lastRenderedReducer:ts,lastRenderedState:t},n.queue=r,n=Ps.bind(null,R,r),r.dispatch=n,r=qo(!1),a=Is.bind(null,R,!1,r.queue),r=jo(),i={state:t,dispatch:null,action:e,pending:null},r.queue=i,n=Yo.bind(null,R,i,a,n),i.dispatch=n,r.memoizedState=e,[t,n,!1]}function rs(e){return is(Mo(),z,e)}function is(e,t,n){if(t=zo(e,t,ts)[0],e=Ro(Lo)[0],typeof t==`object`&&t&&typeof t.then==`function`)try{var r=Po(t)}catch(e){throw e===wa?Ea:e}else r=t;t=Mo();var i=t.queue,a=i.dispatch;return n!==t.memoizedState&&(R.flags|=2048,ss(9,{destroy:void 0},as.bind(null,i,n),null)),[r,a,e]}function as(e,t){e.action=t}function os(e){var t=Mo(),n=z;if(n!==null)return is(t,n,e);Mo(),t=t.memoizedState,n=Mo();var r=n.queue.dispatch;return n.memoizedState=e,[t,r,!1]}function ss(e,t,n,r){return e={tag:e,create:n,deps:r,inst:t,next:null},t=R.updateQueue,t===null&&(t=No(),R.updateQueue=t),n=t.lastEffect,n===null?t.lastEffect=e.next=e:(r=n.next,n.next=e,e.next=r,t.lastEffect=e),e}function cs(){return Mo().memoizedState}function ls(e,t,n,r){var i=jo();R.flags|=e,i.memoizedState=ss(1|t,{destroy:void 0},n,r===void 0?null:r)}function us(e,t,n,r){var i=Mo();r=r===void 0?null:r;var a=i.memoizedState.inst;z!==null&&r!==null&&Co(r,z.memoizedState.deps)?i.memoizedState=ss(t,a,n,r):(R.flags|=e,i.memoizedState=ss(1|t,a,n,r))}function ds(e,t){ls(8390656,8,e,t)}function fs(e,t){us(2048,8,e,t)}function ps(e){R.flags|=4;var t=R.updateQueue;if(t===null)t=No(),R.updateQueue=t,t.events=[e];else{var n=t.events;n===null?t.events=[e]:n.push(e)}}function ms(e){var t=Mo().memoizedState;return ps({ref:t,nextImpl:e}),function(){if(W&2)throw Error(i(440));return t.impl.apply(void 0,arguments)}}function hs(e,t){return us(4,2,e,t)}function gs(e,t){return us(4,4,e,t)}function _s(e,t){if(typeof t==`function`){e=e();var n=t(e);return function(){typeof n==`function`?n():t(null)}}if(t!=null)return e=e(),t.current=e,function(){t.current=null}}function vs(e,t,n){n=n==null?null:n.concat([e]),us(4,4,_s.bind(null,t,e),n)}function ys(){}function bs(e,t){var n=Mo();t=t===void 0?null:t;var r=n.memoizedState;return t!==null&&Co(t,r[1])?r[0]:(n.memoizedState=[e,t],e)}function xs(e,t){var n=Mo();t=t===void 0?null:t;var r=n.memoizedState;if(t!==null&&Co(t,r[1]))return r[0];if(r=e(),vo){A(!0);try{e()}finally{A(!1)}}return n.memoizedState=[r,t],r}function Ss(e,t,n){return n===void 0||ho&1073741824&&!(q&261930)?e.memoizedState=t:(e.memoizedState=n,e=gu(),R.lanes|=e,ql|=e,n)}function Cs(e,t,n,r){return Tr(n,t)?n:eo.current===null?!(ho&42)||ho&1073741824&&!(q&261930)?(ac=!0,e.memoizedState=n):(e=gu(),R.lanes|=e,ql|=e,t):(e=Ss(e,n,r),Tr(e,t)||(ac=!0),e)}function ws(e,t,n,r,i){var a=D.p;D.p=a!==0&&8>a?a:8;var o=E.T,s={};E.T=s,Is(e,!1,t,n);try{var c=i(),l=E.S;l!==null&&l(s,c),typeof c==`object`&&c&&typeof c.then==`function`?Fs(e,t,va(c,r),hu(e)):Fs(e,t,r,hu(e))}catch(n){Fs(e,t,{then:function(){},status:`rejected`,reason:n},hu())}finally{D.p=a,o!==null&&s.types!==null&&(o.types=s.types),E.T=o}}function Ts(){}function Es(e,t,n,r){if(e.tag!==5)throw Error(i(476));var a=Ds(e).queue;ws(e,a,t,ue,n===null?Ts:function(){return Os(e),n(r)})}function Ds(e){var t=e.memoizedState;if(t!==null)return t;t={memoizedState:ue,baseState:ue,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:Lo,lastRenderedState:ue},next:null};var n={};return t.next={memoizedState:n,baseState:n,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:Lo,lastRenderedState:n},next:null},e.memoizedState=t,e=e.alternate,e!==null&&(e.memoizedState=t),t}function Os(e){var t=Ds(e);t.next===null&&(t=e.alternate.memoizedState),Fs(e,t.next.queue,{},hu())}function ks(){return ra(Qf)}function As(){return Mo().memoizedState}function js(){return Mo().memoizedState}function Ms(e){for(var t=e.return;t!==null;){switch(t.tag){case 24:case 3:var n=hu();e=Ga(n);var r=Ka(t,e,n);r!==null&&(_u(r,t,n),qa(r,t,n)),t={cache:ua()},e.payload=t;return}t=t.return}}function Ns(e,t,n){var r=hu();n={lane:r,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null},Ls(e)?Rs(t,n):(n=ai(e,t,n,r),n!==null&&(_u(n,e,r),zs(n,t,r)))}function Ps(e,t,n){Fs(e,t,n,hu())}function Fs(e,t,n,r){var i={lane:r,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null};if(Ls(e))Rs(t,i);else{var a=e.alternate;if(e.lanes===0&&(a===null||a.lanes===0)&&(a=t.lastRenderedReducer,a!==null))try{var o=t.lastRenderedState,s=a(o,n);if(i.hasEagerState=!0,i.eagerState=s,Tr(s,o))return ii(e,t,i,0),G===null&&ri(),!1}catch{}if(n=ai(e,t,i,r),n!==null)return _u(n,e,r),zs(n,t,r),!0}return!1}function Is(e,t,n,r){if(r={lane:2,revertLane:fd(),gesture:null,action:r,hasEagerState:!1,eagerState:null,next:null},Ls(e)){if(t)throw Error(i(479))}else t=ai(e,n,r,2),t!==null&&_u(t,e,2)}function Ls(e){var t=e.alternate;return e===R||t!==null&&t===R}function Rs(e,t){_o=go=!0;var n=e.pending;n===null?t.next=t:(t.next=n.next,n.next=t),e.pending=t}function zs(e,t,n){if(n&4194048){var r=t.lanes;r&=e.pendingLanes,n|=r,t.lanes=n,st(e,n)}}var Bs={readContext:ra,use:Fo,useCallback:V,useContext:V,useEffect:V,useImperativeHandle:V,useLayoutEffect:V,useInsertionEffect:V,useMemo:V,useReducer:V,useRef:V,useState:V,useDebugValue:V,useDeferredValue:V,useTransition:V,useSyncExternalStore:V,useId:V,useHostTransitionStatus:V,useFormState:V,useActionState:V,useOptimistic:V,useMemoCache:V,useCacheRefresh:V};Bs.useEffectEvent=V;var Vs={readContext:ra,use:Fo,useCallback:function(e,t){return jo().memoizedState=[e,t===void 0?null:t],e},useContext:ra,useEffect:ds,useImperativeHandle:function(e,t,n){n=n==null?null:n.concat([e]),ls(4194308,4,_s.bind(null,t,e),n)},useLayoutEffect:function(e,t){return ls(4194308,4,e,t)},useInsertionEffect:function(e,t){ls(4,2,e,t)},useMemo:function(e,t){var n=jo();t=t===void 0?null:t;var r=e();if(vo){A(!0);try{e()}finally{A(!1)}}return n.memoizedState=[r,t],r},useReducer:function(e,t,n){var r=jo();if(n!==void 0){var i=n(t);if(vo){A(!0);try{n(t)}finally{A(!1)}}}else i=t;return r.memoizedState=r.baseState=i,e={pending:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:i},r.queue=e,e=e.dispatch=Ns.bind(null,R,e),[r.memoizedState,e]},useRef:function(e){var t=jo();return e={current:e},t.memoizedState=e},useState:function(e){e=qo(e);var t=e.queue,n=Ps.bind(null,R,t);return t.dispatch=n,[e.memoizedState,n]},useDebugValue:ys,useDeferredValue:function(e,t){return Ss(jo(),e,t)},useTransition:function(){var e=qo(!1);return e=ws.bind(null,R,e.queue,!0,!1),jo().memoizedState=e,[!1,e]},useSyncExternalStore:function(e,t,n){var r=R,a=jo();if(L){if(n===void 0)throw Error(i(407));n=n()}else{if(n=t(),G===null)throw Error(i(349));q&127||Ho(r,t,n)}a.memoizedState=n;var o={value:n,getSnapshot:t};return a.queue=o,ds(Wo.bind(null,r,o,e),[e]),r.flags|=2048,ss(9,{destroy:void 0},Uo.bind(null,r,o,n,t),null),n},useId:function(){var e=jo(),t=G.identifierPrefix;if(L){var n=Ai,r=ki;n=(r&~(1<<32-Ge(r)-1)).toString(32)+n,t=`_`+t+`R_`+n,n=yo++,0<n&&(t+=`H`+n.toString(32)),t+=`_`}else n=So++,t=`_`+t+`r_`+n.toString(32)+`_`;return e.memoizedState=t},useHostTransitionStatus:ks,useFormState:ns,useActionState:ns,useOptimistic:function(e){var t=jo();t.memoizedState=t.baseState=e;var n={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return t.queue=n,t=Is.bind(null,R,!0,n),n.dispatch=t,[e,t]},useMemoCache:Io,useCacheRefresh:function(){return jo().memoizedState=Ms.bind(null,R)},useEffectEvent:function(e){var t=jo(),n={impl:e};return t.memoizedState=n,function(){if(W&2)throw Error(i(440));return n.impl.apply(void 0,arguments)}}},Hs={readContext:ra,use:Fo,useCallback:bs,useContext:ra,useEffect:fs,useImperativeHandle:vs,useInsertionEffect:hs,useLayoutEffect:gs,useMemo:xs,useReducer:Ro,useRef:cs,useState:function(){return Ro(Lo)},useDebugValue:ys,useDeferredValue:function(e,t){return Cs(Mo(),z.memoizedState,e,t)},useTransition:function(){var e=Ro(Lo)[0],t=Mo().memoizedState;return[typeof e==`boolean`?e:Po(e),t]},useSyncExternalStore:Vo,useId:As,useHostTransitionStatus:ks,useFormState:rs,useActionState:rs,useOptimistic:function(e,t){return Jo(Mo(),z,e,t)},useMemoCache:Io,useCacheRefresh:js};Hs.useEffectEvent=ms;var Us={readContext:ra,use:Fo,useCallback:bs,useContext:ra,useEffect:fs,useImperativeHandle:vs,useInsertionEffect:hs,useLayoutEffect:gs,useMemo:xs,useReducer:Bo,useRef:cs,useState:function(){return Bo(Lo)},useDebugValue:ys,useDeferredValue:function(e,t){var n=Mo();return z===null?Ss(n,e,t):Cs(n,z.memoizedState,e,t)},useTransition:function(){var e=Bo(Lo)[0],t=Mo().memoizedState;return[typeof e==`boolean`?e:Po(e),t]},useSyncExternalStore:Vo,useId:As,useHostTransitionStatus:ks,useFormState:os,useActionState:os,useOptimistic:function(e,t){var n=Mo();return z===null?(n.baseState=e,[e,n.queue.dispatch]):Jo(n,z,e,t)},useMemoCache:Io,useCacheRefresh:js};Us.useEffectEvent=ms;function Ws(e,t,n,r){t=e.memoizedState,n=n(r,t),n=n==null?t:f({},t,n),e.memoizedState=n,e.lanes===0&&(e.updateQueue.baseState=n)}var Gs={enqueueSetState:function(e,t,n){e=e._reactInternals;var r=hu(),i=Ga(r);i.payload=t,n!=null&&(i.callback=n),t=Ka(e,i,r),t!==null&&(_u(t,e,r),qa(t,e,r))},enqueueReplaceState:function(e,t,n){e=e._reactInternals;var r=hu(),i=Ga(r);i.tag=1,i.payload=t,n!=null&&(i.callback=n),t=Ka(e,i,r),t!==null&&(_u(t,e,r),qa(t,e,r))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var n=hu(),r=Ga(n);r.tag=2,t!=null&&(r.callback=t),t=Ka(e,r,n),t!==null&&(_u(t,e,n),qa(t,e,n))}};function Ks(e,t,n,r,i,a,o){return e=e.stateNode,typeof e.shouldComponentUpdate==`function`?e.shouldComponentUpdate(r,a,o):t.prototype&&t.prototype.isPureReactComponent?!Er(n,r)||!Er(i,a):!0}function qs(e,t,n,r){e=t.state,typeof t.componentWillReceiveProps==`function`&&t.componentWillReceiveProps(n,r),typeof t.UNSAFE_componentWillReceiveProps==`function`&&t.UNSAFE_componentWillReceiveProps(n,r),t.state!==e&&Gs.enqueueReplaceState(t,t.state,null)}function Js(e,t){var n=t;if(`ref`in t)for(var r in n={},t)r!==`ref`&&(n[r]=t[r]);if(e=e.defaultProps)for(var i in n===t&&(n=f({},n)),e)n[i]===void 0&&(n[i]=e[i]);return n}function Ys(e){$r(e)}function Xs(e){console.error(e)}function Zs(e){$r(e)}function Qs(e,t){try{var n=e.onUncaughtError;n(t.value,{componentStack:t.stack})}catch(e){setTimeout(function(){throw e})}}function $s(e,t,n){try{var r=e.onCaughtError;r(n.value,{componentStack:n.stack,errorBoundary:t.tag===1?t.stateNode:null})}catch(e){setTimeout(function(){throw e})}}function ec(e,t,n){return n=Ga(n),n.tag=3,n.payload={element:null},n.callback=function(){Qs(e,t)},n}function tc(e){return e=Ga(e),e.tag=3,e}function nc(e,t,n,r){var i=n.type.getDerivedStateFromError;if(typeof i==`function`){var a=r.value;e.payload=function(){return i(a)},e.callback=function(){$s(t,n,r)}}var o=n.stateNode;o!==null&&typeof o.componentDidCatch==`function`&&(e.callback=function(){$s(t,n,r),typeof i!=`function`&&(au===null?au=new Set([this]):au.add(this));var e=r.stack;this.componentDidCatch(r.value,{componentStack:e===null?``:e})})}function rc(e,t,n,r,a){if(n.flags|=32768,typeof r==`object`&&r&&typeof r.then==`function`){if(t=n.alternate,t!==null&&ea(t,n,a,!0),n=ao.current,n!==null){switch(n.tag){case 31:case 13:return oo===null?ku():n.alternate===null&&Kl===0&&(Kl=3),n.flags&=-257,n.flags|=65536,n.lanes=a,r===Da?n.flags|=16384:(t=n.updateQueue,t===null?n.updateQueue=new Set([r]):t.add(r),Ku(e,r,a)),!1;case 22:return n.flags|=65536,r===Da?n.flags|=16384:(t=n.updateQueue,t===null?(t={transitions:null,markerInstances:null,retryQueue:new Set([r])},n.updateQueue=t):(n=t.retryQueue,n===null?t.retryQueue=new Set([r]):n.add(r)),Ku(e,r,a)),!1}throw Error(i(435,n.tag))}return Ku(e,r,a),ku(),!1}if(L)return t=ao.current,t===null?(r!==zi&&(t=Error(i(423),{cause:r}),Ki(xi(t,n))),e=e.current.alternate,e.flags|=65536,a&=-a,e.lanes|=a,r=xi(r,n),a=ec(e.stateNode,r,a),Ja(e,a),Kl!==4&&(Kl=2)):(!(t.flags&65536)&&(t.flags|=256),t.flags|=65536,t.lanes=a,r!==zi&&(e=Error(i(422),{cause:r}),Ki(xi(e,n)))),!1;var o=Error(i(520),{cause:r});if(o=xi(o,n),Ql===null?Ql=[o]:Ql.push(o),Kl!==4&&(Kl=2),t===null)return!0;r=xi(r,n),n=t;do{switch(n.tag){case 3:return n.flags|=65536,e=a&-a,n.lanes|=e,e=ec(n.stateNode,r,e),Ja(n,e),!1;case 1:if(t=n.type,o=n.stateNode,!(n.flags&128)&&(typeof t.getDerivedStateFromError==`function`||o!==null&&typeof o.componentDidCatch==`function`&&(au===null||!au.has(o))))return n.flags|=65536,a&=-a,n.lanes|=a,a=tc(a),nc(a,e,n,r),Ja(n,a),!1}n=n.return}while(n!==null);return!1}var ic=Error(i(461)),ac=!1;function oc(e,t,n,r){t.child=e===null?Va(t,null,n,r):Ba(t,e.child,n,r)}function sc(e,t,n,r,i){n=n.render;var a=t.ref;if(`ref`in r){var o={};for(var s in r)s!==`ref`&&(o[s]=r[s])}else o=r;return na(t),r=wo(e,t,n,o,a,i),s=Oo(),e!==null&&!ac?(ko(e,t,i),jc(e,t,i)):(L&&s&&Ni(t),t.flags|=1,oc(e,t,r,i),t.child)}function cc(e,t,n,r,i){if(e===null){var a=n.type;return typeof a==`function`&&!fi(a)&&a.defaultProps===void 0&&n.compare===null?(t.tag=15,t.type=a,lc(e,t,a,r,i)):(e=hi(n.type,null,r,t,t.mode,i),e.ref=t.ref,e.return=t,t.child=e)}if(a=e.child,!Mc(e,i)){var o=a.memoizedProps;if(n=n.compare,n=n===null?Er:n,n(o,r)&&e.ref===t.ref)return jc(e,t,i)}return t.flags|=1,e=pi(a,r),e.ref=t.ref,e.return=t,t.child=e}function lc(e,t,n,r,i){if(e!==null){var a=e.memoizedProps;if(Er(a,r)&&e.ref===t.ref)if(ac=!1,t.pendingProps=r=a,Mc(e,i))e.flags&131072&&(ac=!0);else return t.lanes=e.lanes,jc(e,t,i)}return _c(e,t,n,r,i)}function uc(e,t,n,r){var i=r.children,a=e===null?null:e.memoizedState;if(e===null&&t.stateNode===null&&(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),r.mode===`hidden`){if(t.flags&128){if(a=a===null?n:a.baseLanes|n,e!==null){for(r=t.child=e.child,i=0;r!==null;)i=i|r.lanes|r.childLanes,r=r.sibling;r=i&~a}else r=0,t.child=null;return fc(e,t,a,n,r)}if(n&536870912)t.memoizedState={baseLanes:0,cachePool:null},e!==null&&Sa(t,a===null?null:a.cachePool),a===null?ro():no(t,a),lo(t);else return r=t.lanes=536870912,fc(e,t,a===null?n:a.baseLanes|n,n,r)}else a===null?(e!==null&&Sa(t,null),ro(),uo(t)):(Sa(t,a.cachePool),no(t,a),uo(t),t.memoizedState=null);return oc(e,t,i,n),t.child}function dc(e,t){return e!==null&&e.tag===22||t.stateNode!==null||(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),t.sibling}function fc(e,t,n,r,i){var a=xa();return a=a===null?null:{parent:la._currentValue,pool:a},t.memoizedState={baseLanes:n,cachePool:a},e!==null&&Sa(t,null),ro(),lo(t),e!==null&&ea(e,t,r,!0),t.childLanes=i,null}function pc(e,t){return t=Ec({mode:t.mode,children:t.children},e.mode),t.ref=e.ref,e.child=t,t.return=e,t}function mc(e,t,n){return Ba(t,e.child,null,n),e=pc(t,t.pendingProps),e.flags|=2,fo(t),t.memoizedState=null,e}function hc(e,t,n){var r=t.pendingProps,a=(t.flags&128)!=0;if(t.flags&=-129,e===null){if(L){if(r.mode===`hidden`)return e=pc(t,r),t.lanes=536870912,dc(null,e);if(co(t),(e=I)?(e=rf(e,Ri),e=e!==null&&e.data===`&`?e:null,e!==null&&(t.memoizedState={dehydrated:e,treeContext:Oi===null?null:{id:ki,overflow:Ai},retryLane:536870912,hydrationErrors:null},n=vi(e),n.return=t,t.child=n,Ii=t,I=null)):e=null,e===null)throw Bi(t);return t.lanes=536870912,null}return pc(t,r)}var o=e.memoizedState;if(o!==null){var s=o.dehydrated;if(co(t),a)if(t.flags&256)t.flags&=-257,t=mc(e,t,n);else if(t.memoizedState!==null)t.child=e.child,t.flags|=128,t=null;else throw Error(i(558));else if(ac||ea(e,t,n,!1),a=(n&e.childLanes)!==0,ac||a){if(r=G,r!==null&&(s=ct(r,n),s!==0&&s!==o.retryLane))throw o.retryLane=s,oi(e,s),_u(r,e,s),ic;ku(),t=mc(e,t,n)}else e=o.treeContext,I=cf(s.nextSibling),Ii=t,L=!0,Li=null,Ri=!1,e!==null&&Fi(t,e),t=pc(t,r),t.flags|=4096;return t}return e=pi(e.child,{mode:r.mode,children:r.children}),e.ref=t.ref,t.child=e,e.return=t,e}function gc(e,t){var n=t.ref;if(n===null)e!==null&&e.ref!==null&&(t.flags|=4194816);else{if(typeof n!=`function`&&typeof n!=`object`)throw Error(i(284));(e===null||e.ref!==n)&&(t.flags|=4194816)}}function _c(e,t,n,r,i){return na(t),n=wo(e,t,n,r,void 0,i),r=Oo(),e!==null&&!ac?(ko(e,t,i),jc(e,t,i)):(L&&r&&Ni(t),t.flags|=1,oc(e,t,n,i),t.child)}function vc(e,t,n,r,i,a){return na(t),t.updateQueue=null,n=Eo(t,r,n,i),To(e),r=Oo(),e!==null&&!ac?(ko(e,t,a),jc(e,t,a)):(L&&r&&Ni(t),t.flags|=1,oc(e,t,n,a),t.child)}function yc(e,t,n,r,i){if(na(t),t.stateNode===null){var a=li,o=n.contextType;typeof o==`object`&&o&&(a=ra(o)),a=new n(r,a),t.memoizedState=a.state!==null&&a.state!==void 0?a.state:null,a.updater=Gs,t.stateNode=a,a._reactInternals=t,a=t.stateNode,a.props=r,a.state=t.memoizedState,a.refs={},Ua(t),o=n.contextType,a.context=typeof o==`object`&&o?ra(o):li,a.state=t.memoizedState,o=n.getDerivedStateFromProps,typeof o==`function`&&(Ws(t,n,o,r),a.state=t.memoizedState),typeof n.getDerivedStateFromProps==`function`||typeof a.getSnapshotBeforeUpdate==`function`||typeof a.UNSAFE_componentWillMount!=`function`&&typeof a.componentWillMount!=`function`||(o=a.state,typeof a.componentWillMount==`function`&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount==`function`&&a.UNSAFE_componentWillMount(),o!==a.state&&Gs.enqueueReplaceState(a,a.state,null),Za(t,r,a,i),Xa(),a.state=t.memoizedState),typeof a.componentDidMount==`function`&&(t.flags|=4194308),r=!0}else if(e===null){a=t.stateNode;var s=t.memoizedProps,c=Js(n,s);a.props=c;var l=a.context,u=n.contextType;o=li,typeof u==`object`&&u&&(o=ra(u));var d=n.getDerivedStateFromProps;u=typeof d==`function`||typeof a.getSnapshotBeforeUpdate==`function`,s=t.pendingProps!==s,u||typeof a.UNSAFE_componentWillReceiveProps!=`function`&&typeof a.componentWillReceiveProps!=`function`||(s||l!==o)&&qs(t,a,r,o),Ha=!1;var f=t.memoizedState;a.state=f,Za(t,r,a,i),Xa(),l=t.memoizedState,s||f!==l||Ha?(typeof d==`function`&&(Ws(t,n,d,r),l=t.memoizedState),(c=Ha||Ks(t,n,c,r,f,l,o))?(u||typeof a.UNSAFE_componentWillMount!=`function`&&typeof a.componentWillMount!=`function`||(typeof a.componentWillMount==`function`&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount==`function`&&a.UNSAFE_componentWillMount()),typeof a.componentDidMount==`function`&&(t.flags|=4194308)):(typeof a.componentDidMount==`function`&&(t.flags|=4194308),t.memoizedProps=r,t.memoizedState=l),a.props=r,a.state=l,a.context=o,r=c):(typeof a.componentDidMount==`function`&&(t.flags|=4194308),r=!1)}else{a=t.stateNode,Wa(e,t),o=t.memoizedProps,u=Js(n,o),a.props=u,d=t.pendingProps,f=a.context,l=n.contextType,c=li,typeof l==`object`&&l&&(c=ra(l)),s=n.getDerivedStateFromProps,(l=typeof s==`function`||typeof a.getSnapshotBeforeUpdate==`function`)||typeof a.UNSAFE_componentWillReceiveProps!=`function`&&typeof a.componentWillReceiveProps!=`function`||(o!==d||f!==c)&&qs(t,a,r,c),Ha=!1,f=t.memoizedState,a.state=f,Za(t,r,a,i),Xa();var p=t.memoizedState;o!==d||f!==p||Ha||e!==null&&e.dependencies!==null&&ta(e.dependencies)?(typeof s==`function`&&(Ws(t,n,s,r),p=t.memoizedState),(u=Ha||Ks(t,n,u,r,f,p,c)||e!==null&&e.dependencies!==null&&ta(e.dependencies))?(l||typeof a.UNSAFE_componentWillUpdate!=`function`&&typeof a.componentWillUpdate!=`function`||(typeof a.componentWillUpdate==`function`&&a.componentWillUpdate(r,p,c),typeof a.UNSAFE_componentWillUpdate==`function`&&a.UNSAFE_componentWillUpdate(r,p,c)),typeof a.componentDidUpdate==`function`&&(t.flags|=4),typeof a.getSnapshotBeforeUpdate==`function`&&(t.flags|=1024)):(typeof a.componentDidUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof a.getSnapshotBeforeUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),t.memoizedProps=r,t.memoizedState=p),a.props=r,a.state=p,a.context=c,r=u):(typeof a.componentDidUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=4),typeof a.getSnapshotBeforeUpdate!=`function`||o===e.memoizedProps&&f===e.memoizedState||(t.flags|=1024),r=!1)}return a=r,gc(e,t),r=(t.flags&128)!=0,a||r?(a=t.stateNode,n=r&&typeof n.getDerivedStateFromError!=`function`?null:a.render(),t.flags|=1,e!==null&&r?(t.child=Ba(t,e.child,null,i),t.child=Ba(t,null,n,i)):oc(e,t,n,i),t.memoizedState=a.state,e=t.child):e=jc(e,t,i),e}function bc(e,t,n,r){return Wi(),t.flags|=256,oc(e,t,n,r),t.child}var xc={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function Sc(e){return{baseLanes:e,cachePool:Ca()}}function Cc(e,t,n){return e=e===null?0:e.childLanes&~n,t&&(e|=Xl),e}function wc(e,t,n){var r=t.pendingProps,a=!1,o=(t.flags&128)!=0,s;if((s=o)||(s=e!==null&&e.memoizedState===null?!1:(po.current&2)!=0),s&&(a=!0,t.flags&=-129),s=(t.flags&32)!=0,t.flags&=-33,e===null){if(L){if(a?so(t):uo(t),(e=I)?(e=rf(e,Ri),e=e!==null&&e.data!==`&`?e:null,e!==null&&(t.memoizedState={dehydrated:e,treeContext:Oi===null?null:{id:ki,overflow:Ai},retryLane:536870912,hydrationErrors:null},n=vi(e),n.return=t,t.child=n,Ii=t,I=null)):e=null,e===null)throw Bi(t);return of(e)?t.lanes=32:t.lanes=536870912,null}var c=r.children;return r=r.fallback,a?(uo(t),a=t.mode,c=Ec({mode:`hidden`,children:c},a),r=gi(r,a,n,null),c.return=t,r.return=t,c.sibling=r,t.child=c,r=t.child,r.memoizedState=Sc(n),r.childLanes=Cc(e,s,n),t.memoizedState=xc,dc(null,r)):(so(t),Tc(t,c))}var l=e.memoizedState;if(l!==null&&(c=l.dehydrated,c!==null)){if(o)t.flags&256?(so(t),t.flags&=-257,t=Dc(e,t,n)):t.memoizedState===null?(uo(t),c=r.fallback,a=t.mode,r=Ec({mode:`visible`,children:r.children},a),c=gi(c,a,n,null),c.flags|=2,r.return=t,c.return=t,r.sibling=c,t.child=r,Ba(t,e.child,null,n),r=t.child,r.memoizedState=Sc(n),r.childLanes=Cc(e,s,n),t.memoizedState=xc,t=dc(null,r)):(uo(t),t.child=e.child,t.flags|=128,t=null);else if(so(t),of(c)){if(s=c.nextSibling&&c.nextSibling.dataset,s)var u=s.dgst;s=u,r=Error(i(419)),r.stack=``,r.digest=s,Ki({value:r,source:null,stack:null}),t=Dc(e,t,n)}else if(ac||ea(e,t,n,!1),s=(n&e.childLanes)!==0,ac||s){if(s=G,s!==null&&(r=ct(s,n),r!==0&&r!==l.retryLane))throw l.retryLane=r,oi(e,r),_u(s,e,r),ic;af(c)||ku(),t=Dc(e,t,n)}else af(c)?(t.flags|=192,t.child=e.child,t=null):(e=l.treeContext,I=cf(c.nextSibling),Ii=t,L=!0,Li=null,Ri=!1,e!==null&&Fi(t,e),t=Tc(t,r.children),t.flags|=4096);return t}return a?(uo(t),c=r.fallback,a=t.mode,l=e.child,u=l.sibling,r=pi(l,{mode:`hidden`,children:r.children}),r.subtreeFlags=l.subtreeFlags&65011712,u===null?(c=gi(c,a,n,null),c.flags|=2):c=pi(u,c),c.return=t,r.return=t,r.sibling=c,t.child=r,dc(null,r),r=t.child,c=e.child.memoizedState,c===null?c=Sc(n):(a=c.cachePool,a===null?a=Ca():(l=la._currentValue,a=a.parent===l?a:{parent:l,pool:l}),c={baseLanes:c.baseLanes|n,cachePool:a}),r.memoizedState=c,r.childLanes=Cc(e,s,n),t.memoizedState=xc,dc(e.child,r)):(so(t),n=e.child,e=n.sibling,n=pi(n,{mode:`visible`,children:r.children}),n.return=t,n.sibling=null,e!==null&&(s=t.deletions,s===null?(t.deletions=[e],t.flags|=16):s.push(e)),t.child=n,t.memoizedState=null,n)}function Tc(e,t){return t=Ec({mode:`visible`,children:t},e.mode),t.return=e,e.child=t}function Ec(e,t){return e=di(22,e,null,t),e.lanes=0,e}function Dc(e,t,n){return Ba(t,e.child,null,n),e=Tc(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function Oc(e,t,n){e.lanes|=t;var r=e.alternate;r!==null&&(r.lanes|=t),Qi(e.return,t,n)}function kc(e,t,n,r,i,a){var o=e.memoizedState;o===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:r,tail:n,tailMode:i,treeForkCount:a}:(o.isBackwards=t,o.rendering=null,o.renderingStartTime=0,o.last=r,o.tail=n,o.tailMode=i,o.treeForkCount=a)}function Ac(e,t,n){var r=t.pendingProps,i=r.revealOrder,a=r.tail;r=r.children;var o=po.current,s=(o&2)!=0;if(s?(o=o&1|2,t.flags|=128):o&=1,k(po,o),oc(e,t,r,n),r=L?Ti:0,!s&&e!==null&&e.flags&128)a:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&Oc(e,n,t);else if(e.tag===19)Oc(e,n,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break a;for(;e.sibling===null;){if(e.return===null||e.return===t)break a;e=e.return}e.sibling.return=e.return,e=e.sibling}switch(i){case`forwards`:for(n=t.child,i=null;n!==null;)e=n.alternate,e!==null&&mo(e)===null&&(i=n),n=n.sibling;n=i,n===null?(i=t.child,t.child=null):(i=n.sibling,n.sibling=null),kc(t,!1,i,n,a,r);break;case`backwards`:case`unstable_legacy-backwards`:for(n=null,i=t.child,t.child=null;i!==null;){if(e=i.alternate,e!==null&&mo(e)===null){t.child=i;break}e=i.sibling,i.sibling=n,n=i,i=e}kc(t,!0,n,null,a,r);break;case`together`:kc(t,!1,null,null,void 0,r);break;default:t.memoizedState=null}return t.child}function jc(e,t,n){if(e!==null&&(t.dependencies=e.dependencies),ql|=t.lanes,(n&t.childLanes)===0)if(e!==null){if(ea(e,t,n,!1),(n&t.childLanes)===0)return null}else return null;if(e!==null&&t.child!==e.child)throw Error(i(153));if(t.child!==null){for(e=t.child,n=pi(e,e.pendingProps),t.child=n,n.return=t;e.sibling!==null;)e=e.sibling,n=n.sibling=pi(e,e.pendingProps),n.return=t;n.sibling=null}return t.child}function Mc(e,t){return(e.lanes&t)===0?(e=e.dependencies,!!(e!==null&&ta(e))):!0}function Nc(e,t,n){switch(t.tag){case 3:ve(t,t.stateNode.containerInfo),Xi(t,la,e.memoizedState.cache),Wi();break;case 27:case 5:be(t);break;case 4:ve(t,t.stateNode.containerInfo);break;case 10:Xi(t,t.type,t.memoizedProps.value);break;case 31:if(t.memoizedState!==null)return t.flags|=128,co(t),null;break;case 13:var r=t.memoizedState;if(r!==null)return r.dehydrated===null?(n&t.child.childLanes)===0?(so(t),e=jc(e,t,n),e===null?null:e.sibling):wc(e,t,n):(so(t),t.flags|=128,null);so(t);break;case 19:var i=(e.flags&128)!=0;if(r=(n&t.childLanes)!==0,r||=(ea(e,t,n,!1),(n&t.childLanes)!==0),i){if(r)return Ac(e,t,n);t.flags|=128}if(i=t.memoizedState,i!==null&&(i.rendering=null,i.tail=null,i.lastEffect=null),k(po,po.current),r)break;return null;case 22:return t.lanes=0,uc(e,t,n,t.pendingProps);case 24:Xi(t,la,e.memoizedState.cache)}return jc(e,t,n)}function Pc(e,t,n){if(e!==null)if(e.memoizedProps!==t.pendingProps)ac=!0;else{if(!Mc(e,n)&&!(t.flags&128))return ac=!1,Nc(e,t,n);ac=!!(e.flags&131072)}else ac=!1,L&&t.flags&1048576&&Mi(t,Ti,t.index);switch(t.lanes=0,t.tag){case 16:a:{var r=t.pendingProps;if(e=Aa(t.elementType),t.type=e,typeof e==`function`)fi(e)?(r=Js(e,r),t.tag=1,t=yc(null,t,e,r,n)):(t.tag=0,t=_c(null,t,e,r,n));else{if(e!=null){var a=e.$$typeof;if(a===w){t.tag=11,t=sc(null,t,e,r,n);break a}else if(a===ne){t.tag=14,t=cc(null,t,e,r,n);break a}}throw t=ce(e)||e,Error(i(306,t,``))}}return t;case 0:return _c(e,t,t.type,t.pendingProps,n);case 1:return r=t.type,a=Js(r,t.pendingProps),yc(e,t,r,a,n);case 3:a:{if(ve(t,t.stateNode.containerInfo),e===null)throw Error(i(387));r=t.pendingProps;var o=t.memoizedState;a=o.element,Wa(e,t),Za(t,r,null,n);var s=t.memoizedState;if(r=s.cache,Xi(t,la,r),r!==o.cache&&$i(t,[la],n,!0),Xa(),r=s.element,o.isDehydrated)if(o={element:r,isDehydrated:!1,cache:s.cache},t.updateQueue.baseState=o,t.memoizedState=o,t.flags&256){t=bc(e,t,r,n);break a}else if(r!==a){a=xi(Error(i(424)),t),Ki(a),t=bc(e,t,r,n);break a}else{switch(e=t.stateNode.containerInfo,e.nodeType){case 9:e=e.body;break;default:e=e.nodeName===`HTML`?e.ownerDocument.body:e}for(I=cf(e.firstChild),Ii=t,L=!0,Li=null,Ri=!0,n=Va(t,null,r,n),t.child=n;n;)n.flags=n.flags&-3|4096,n=n.sibling}else{if(Wi(),r===a){t=jc(e,t,n);break a}oc(e,t,r,n)}t=t.child}return t;case 26:return gc(e,t),e===null?(n=kf(t.type,null,t.pendingProps,null))?t.memoizedState=n:L||(n=t.type,e=t.pendingProps,r=Vd(ge.current).createElement(n),r[j]=t,r[mt]=e,Fd(r,n,e),wt(r),t.stateNode=r):t.memoizedState=kf(t.type,e.memoizedProps,t.pendingProps,e.memoizedState),null;case 27:return be(t),e===null&&L&&(r=t.stateNode=ff(t.type,t.pendingProps,ge.current),Ii=t,Ri=!0,a=I,$(t.type)?(lf=a,I=cf(r.firstChild)):I=a),oc(e,t,t.pendingProps.children,n),gc(e,t),e===null&&(t.flags|=4194304),t.child;case 5:return e===null&&L&&((a=r=I)&&(r=tf(r,t.type,t.pendingProps,Ri),r===null?a=!1:(t.stateNode=r,Ii=t,I=cf(r.firstChild),Ri=!1,a=!0)),a||Bi(t)),be(t),a=t.type,o=t.pendingProps,s=e===null?null:e.memoizedProps,r=o.children,Wd(a,o)?r=null:s!==null&&Wd(a,s)&&(t.flags|=32),t.memoizedState!==null&&(a=wo(e,t,Do,null,null,n),Qf._currentValue=a),gc(e,t),oc(e,t,r,n),t.child;case 6:return e===null&&L&&((e=n=I)&&(n=nf(n,t.pendingProps,Ri),n===null?e=!1:(t.stateNode=n,Ii=t,I=null,e=!0)),e||Bi(t)),null;case 13:return wc(e,t,n);case 4:return ve(t,t.stateNode.containerInfo),r=t.pendingProps,e===null?t.child=Ba(t,null,r,n):oc(e,t,r,n),t.child;case 11:return sc(e,t,t.type,t.pendingProps,n);case 7:return oc(e,t,t.pendingProps,n),t.child;case 8:return oc(e,t,t.pendingProps.children,n),t.child;case 12:return oc(e,t,t.pendingProps.children,n),t.child;case 10:return r=t.pendingProps,Xi(t,t.type,r.value),oc(e,t,r.children,n),t.child;case 9:return a=t.type._context,r=t.pendingProps.children,na(t),a=ra(a),r=r(a),t.flags|=1,oc(e,t,r,n),t.child;case 14:return cc(e,t,t.type,t.pendingProps,n);case 15:return lc(e,t,t.type,t.pendingProps,n);case 19:return Ac(e,t,n);case 31:return hc(e,t,n);case 22:return uc(e,t,n,t.pendingProps);case 24:return na(t),r=ra(la),e===null?(a=xa(),a===null&&(a=G,o=ua(),a.pooledCache=o,o.refCount++,o!==null&&(a.pooledCacheLanes|=n),a=o),t.memoizedState={parent:r,cache:a},Ua(t),Xi(t,la,a)):((e.lanes&n)!==0&&(Wa(e,t),Za(t,null,null,n),Xa()),a=e.memoizedState,o=t.memoizedState,a.parent===r?(r=o.cache,Xi(t,la,r),r!==a.cache&&$i(t,[la],n,!0)):(a={parent:r,cache:r},t.memoizedState=a,t.lanes===0&&(t.memoizedState=t.updateQueue.baseState=a),Xi(t,la,r))),oc(e,t,t.pendingProps.children,n),t.child;case 29:throw t.pendingProps}throw Error(i(156,t.tag))}function Fc(e){e.flags|=4}function Ic(e,t,n,r,i){if((t=(e.mode&32)!=0)&&(t=!1),t){if(e.flags|=16777216,(i&335544128)===i)if(e.stateNode.complete)e.flags|=8192;else if(Eu())e.flags|=8192;else throw ja=Da,Ta}else e.flags&=-16777217}function Lc(e,t){if(t.type!==`stylesheet`||t.state.loading&4)e.flags&=-16777217;else if(e.flags|=16777216,!Wf(t))if(Eu())e.flags|=8192;else throw ja=Da,Ta}function Rc(e,t){t!==null&&(e.flags|=4),e.flags&16384&&(t=e.tag===22?536870912:nt(),e.lanes|=t,Zl|=t)}function zc(e,t){if(!L)switch(e.tailMode){case`hidden`:t=e.tail;for(var n=null;t!==null;)t.alternate!==null&&(n=t),t=t.sibling;n===null?e.tail=null:n.sibling=null;break;case`collapsed`:n=e.tail;for(var r=null;n!==null;)n.alternate!==null&&(r=n),n=n.sibling;r===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null}}function H(e){var t=e.alternate!==null&&e.alternate.child===e.child,n=0,r=0;if(t)for(var i=e.child;i!==null;)n|=i.lanes|i.childLanes,r|=i.subtreeFlags&65011712,r|=i.flags&65011712,i.return=e,i=i.sibling;else for(i=e.child;i!==null;)n|=i.lanes|i.childLanes,r|=i.subtreeFlags,r|=i.flags,i.return=e,i=i.sibling;return e.subtreeFlags|=r,e.childLanes=n,t}function Bc(e,t,n){var r=t.pendingProps;switch(Pi(t),t.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return H(t),null;case 1:return H(t),null;case 3:return n=t.stateNode,r=null,e!==null&&(r=e.memoizedState.cache),t.memoizedState.cache!==r&&(t.flags|=2048),Zi(la),ye(),n.pendingContext&&(n.context=n.pendingContext,n.pendingContext=null),(e===null||e.child===null)&&(Ui(t)?Fc(t):e===null||e.memoizedState.isDehydrated&&!(t.flags&256)||(t.flags|=1024,Gi())),H(t),null;case 26:var a=t.type,o=t.memoizedState;return e===null?(Fc(t),o===null?(H(t),Ic(t,a,null,r,n)):(H(t),Lc(t,o))):o?o===e.memoizedState?(H(t),t.flags&=-16777217):(Fc(t),H(t),Lc(t,o)):(e=e.memoizedProps,e!==r&&Fc(t),H(t),Ic(t,a,e,r,n)),null;case 27:if(xe(t),n=ge.current,a=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==r&&Fc(t);else{if(!r){if(t.stateNode===null)throw Error(i(166));return H(t),null}e=me.current,Ui(t)?Vi(t,e):(e=ff(a,r,n),t.stateNode=e,Fc(t))}return H(t),null;case 5:if(xe(t),a=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==r&&Fc(t);else{if(!r){if(t.stateNode===null)throw Error(i(166));return H(t),null}if(o=me.current,Ui(t))Vi(t,o);else{var s=Vd(ge.current);switch(o){case 1:o=s.createElementNS(`http://www.w3.org/2000/svg`,a);break;case 2:o=s.createElementNS(`http://www.w3.org/1998/Math/MathML`,a);break;default:switch(a){case`svg`:o=s.createElementNS(`http://www.w3.org/2000/svg`,a);break;case`math`:o=s.createElementNS(`http://www.w3.org/1998/Math/MathML`,a);break;case`script`:o=s.createElement(`div`),o.innerHTML=`<script><\/script>`,o=o.removeChild(o.firstChild);break;case`select`:o=typeof r.is==`string`?s.createElement(`select`,{is:r.is}):s.createElement(`select`),r.multiple?o.multiple=!0:r.size&&(o.size=r.size);break;default:o=typeof r.is==`string`?s.createElement(a,{is:r.is}):s.createElement(a)}}o[j]=t,o[mt]=r;a:for(s=t.child;s!==null;){if(s.tag===5||s.tag===6)o.appendChild(s.stateNode);else if(s.tag!==4&&s.tag!==27&&s.child!==null){s.child.return=s,s=s.child;continue}if(s===t)break a;for(;s.sibling===null;){if(s.return===null||s.return===t)break a;s=s.return}s.sibling.return=s.return,s=s.sibling}t.stateNode=o;a:switch(Fd(o,a,r),a){case`button`:case`input`:case`select`:case`textarea`:r=!!r.autoFocus;break a;case`img`:r=!0;break a;default:r=!1}r&&Fc(t)}}return H(t),Ic(t,t.type,e===null?null:e.memoizedProps,t.pendingProps,n),null;case 6:if(e&&t.stateNode!=null)e.memoizedProps!==r&&Fc(t);else{if(typeof r!=`string`&&t.stateNode===null)throw Error(i(166));if(e=ge.current,Ui(t)){if(e=t.stateNode,n=t.memoizedProps,r=null,a=Ii,a!==null)switch(a.tag){case 27:case 5:r=a.memoizedProps}e[j]=t,e=!!(e.nodeValue===n||r!==null&&!0===r.suppressHydrationWarning||Nd(e.nodeValue,n)),e||Bi(t,!0)}else e=Vd(e).createTextNode(r),e[j]=t,t.stateNode=e}return H(t),null;case 31:if(n=t.memoizedState,e===null||e.memoizedState!==null){if(r=Ui(t),n!==null){if(e===null){if(!r)throw Error(i(318));if(e=t.memoizedState,e=e===null?null:e.dehydrated,!e)throw Error(i(557));e[j]=t}else Wi(),!(t.flags&128)&&(t.memoizedState=null),t.flags|=4;H(t),e=!1}else n=Gi(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=n),e=!0;if(!e)return t.flags&256?(fo(t),t):(fo(t),null);if(t.flags&128)throw Error(i(558))}return H(t),null;case 13:if(r=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(a=Ui(t),r!==null&&r.dehydrated!==null){if(e===null){if(!a)throw Error(i(318));if(a=t.memoizedState,a=a===null?null:a.dehydrated,!a)throw Error(i(317));a[j]=t}else Wi(),!(t.flags&128)&&(t.memoizedState=null),t.flags|=4;H(t),a=!1}else a=Gi(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=a),a=!0;if(!a)return t.flags&256?(fo(t),t):(fo(t),null)}return fo(t),t.flags&128?(t.lanes=n,t):(n=r!==null,e=e!==null&&e.memoizedState!==null,n&&(r=t.child,a=null,r.alternate!==null&&r.alternate.memoizedState!==null&&r.alternate.memoizedState.cachePool!==null&&(a=r.alternate.memoizedState.cachePool.pool),o=null,r.memoizedState!==null&&r.memoizedState.cachePool!==null&&(o=r.memoizedState.cachePool.pool),o!==a&&(r.flags|=2048)),n!==e&&n&&(t.child.flags|=8192),Rc(t,t.updateQueue),H(t),null);case 4:return ye(),e===null&&Cd(t.stateNode.containerInfo),H(t),null;case 10:return Zi(t.type),H(t),null;case 19:if(O(po),r=t.memoizedState,r===null)return H(t),null;if(a=(t.flags&128)!=0,o=r.rendering,o===null)if(a)zc(r,!1);else{if(Kl!==0||e!==null&&e.flags&128)for(e=t.child;e!==null;){if(o=mo(e),o!==null){for(t.flags|=128,zc(r,!1),e=o.updateQueue,t.updateQueue=e,Rc(t,e),t.subtreeFlags=0,e=n,n=t.child;n!==null;)mi(n,e),n=n.sibling;return k(po,po.current&1|2),L&&ji(t,r.treeForkCount),t.child}e=e.sibling}r.tail!==null&&Pe()>ru&&(t.flags|=128,a=!0,zc(r,!1),t.lanes=4194304)}else{if(!a)if(e=mo(o),e!==null){if(t.flags|=128,a=!0,e=e.updateQueue,t.updateQueue=e,Rc(t,e),zc(r,!0),r.tail===null&&r.tailMode===`hidden`&&!o.alternate&&!L)return H(t),null}else 2*Pe()-r.renderingStartTime>ru&&n!==536870912&&(t.flags|=128,a=!0,zc(r,!1),t.lanes=4194304);r.isBackwards?(o.sibling=t.child,t.child=o):(e=r.last,e===null?t.child=o:e.sibling=o,r.last=o)}return r.tail===null?(H(t),null):(e=r.tail,r.rendering=e,r.tail=e.sibling,r.renderingStartTime=Pe(),e.sibling=null,n=po.current,k(po,a?n&1|2:n&1),L&&ji(t,r.treeForkCount),e);case 22:case 23:return fo(t),io(),r=t.memoizedState!==null,e===null?r&&(t.flags|=8192):e.memoizedState!==null!==r&&(t.flags|=8192),r?n&536870912&&!(t.flags&128)&&(H(t),t.subtreeFlags&6&&(t.flags|=8192)):H(t),n=t.updateQueue,n!==null&&Rc(t,n.retryQueue),n=null,e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),r=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(r=t.memoizedState.cachePool.pool),r!==n&&(t.flags|=2048),e!==null&&O(ba),null;case 24:return n=null,e!==null&&(n=e.memoizedState.cache),t.memoizedState.cache!==n&&(t.flags|=2048),Zi(la),H(t),null;case 25:return null;case 30:return null}throw Error(i(156,t.tag))}function Vc(e,t){switch(Pi(t),t.tag){case 1:return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 3:return Zi(la),ye(),e=t.flags,e&65536&&!(e&128)?(t.flags=e&-65537|128,t):null;case 26:case 27:case 5:return xe(t),null;case 31:if(t.memoizedState!==null){if(fo(t),t.alternate===null)throw Error(i(340));Wi()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 13:if(fo(t),e=t.memoizedState,e!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(i(340));Wi()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 19:return O(po),null;case 4:return ye(),null;case 10:return Zi(t.type),null;case 22:case 23:return fo(t),io(),e!==null&&O(ba),e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 24:return Zi(la),null;case 25:return null;default:return null}}function Hc(e,t){switch(Pi(t),t.tag){case 3:Zi(la),ye();break;case 26:case 27:case 5:xe(t);break;case 4:ye();break;case 31:t.memoizedState!==null&&fo(t);break;case 13:fo(t);break;case 19:O(po);break;case 10:Zi(t.type);break;case 22:case 23:fo(t),io(),e!==null&&O(ba);break;case 24:Zi(la)}}function Uc(e,t){try{var n=t.updateQueue,r=n===null?null:n.lastEffect;if(r!==null){var i=r.next;n=i;do{if((n.tag&e)===e){r=void 0;var a=n.create,o=n.inst;r=a(),o.destroy=r}n=n.next}while(n!==i)}}catch(e){X(t,t.return,e)}}function Wc(e,t,n){try{var r=t.updateQueue,i=r===null?null:r.lastEffect;if(i!==null){var a=i.next;r=a;do{if((r.tag&e)===e){var o=r.inst,s=o.destroy;if(s!==void 0){o.destroy=void 0,i=t;var c=n,l=s;try{l()}catch(e){X(i,c,e)}}}r=r.next}while(r!==a)}}catch(e){X(t,t.return,e)}}function Gc(e){var t=e.updateQueue;if(t!==null){var n=e.stateNode;try{$a(t,n)}catch(t){X(e,e.return,t)}}}function Kc(e,t,n){n.props=Js(e.type,e.memoizedProps),n.state=e.memoizedState;try{n.componentWillUnmount()}catch(n){X(e,t,n)}}function qc(e,t){try{var n=e.ref;if(n!==null){switch(e.tag){case 26:case 27:case 5:var r=e.stateNode;break;case 30:r=e.stateNode;break;default:r=e.stateNode}typeof n==`function`?e.refCleanup=n(r):n.current=r}}catch(n){X(e,t,n)}}function Jc(e,t){var n=e.ref,r=e.refCleanup;if(n!==null)if(typeof r==`function`)try{r()}catch(n){X(e,t,n)}finally{e.refCleanup=null,e=e.alternate,e!=null&&(e.refCleanup=null)}else if(typeof n==`function`)try{n(null)}catch(n){X(e,t,n)}else n.current=null}function Yc(e){var t=e.type,n=e.memoizedProps,r=e.stateNode;try{a:switch(t){case`button`:case`input`:case`select`:case`textarea`:n.autoFocus&&r.focus();break a;case`img`:n.src?r.src=n.src:n.srcSet&&(r.srcset=n.srcSet)}}catch(t){X(e,e.return,t)}}function Xc(e,t,n){try{var r=e.stateNode;Id(r,e.type,n,t),r[mt]=t}catch(t){X(e,e.return,t)}}function Zc(e){return e.tag===5||e.tag===3||e.tag===26||e.tag===27&&$(e.type)||e.tag===4}function Qc(e){a:for(;;){for(;e.sibling===null;){if(e.return===null||Zc(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.tag===27&&$(e.type)||e.flags&2||e.child===null||e.tag===4)continue a;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function $c(e,t,n){var r=e.tag;if(r===5||r===6)e=e.stateNode,t?(n.nodeType===9?n.body:n.nodeName===`HTML`?n.ownerDocument.body:n).insertBefore(e,t):(t=n.nodeType===9?n.body:n.nodeName===`HTML`?n.ownerDocument.body:n,t.appendChild(e),n=n._reactRootContainer,n!=null||t.onclick!==null||(t.onclick=rn));else if(r!==4&&(r===27&&$(e.type)&&(n=e.stateNode,t=null),e=e.child,e!==null))for($c(e,t,n),e=e.sibling;e!==null;)$c(e,t,n),e=e.sibling}function el(e,t,n){var r=e.tag;if(r===5||r===6)e=e.stateNode,t?n.insertBefore(e,t):n.appendChild(e);else if(r!==4&&(r===27&&$(e.type)&&(n=e.stateNode),e=e.child,e!==null))for(el(e,t,n),e=e.sibling;e!==null;)el(e,t,n),e=e.sibling}function tl(e){var t=e.stateNode,n=e.memoizedProps;try{for(var r=e.type,i=t.attributes;i.length;)t.removeAttributeNode(i[0]);Fd(t,r,n),t[j]=e,t[mt]=n}catch(t){X(e,e.return,t)}}var nl=!1,rl=!1,il=!1,al=typeof WeakSet==`function`?WeakSet:Set,ol=null;function sl(e,t){if(e=e.containerInfo,zd=sp,e=Ar(e),jr(e)){if(`selectionStart`in e)var n={start:e.selectionStart,end:e.selectionEnd};else a:{n=(n=e.ownerDocument)&&n.defaultView||window;var r=n.getSelection&&n.getSelection();if(r&&r.rangeCount!==0){n=r.anchorNode;var a=r.anchorOffset,o=r.focusNode;r=r.focusOffset;try{n.nodeType,o.nodeType}catch{n=null;break a}var s=0,c=-1,l=-1,u=0,d=0,f=e,p=null;b:for(;;){for(var m;f!==n||a!==0&&f.nodeType!==3||(c=s+a),f!==o||r!==0&&f.nodeType!==3||(l=s+r),f.nodeType===3&&(s+=f.nodeValue.length),(m=f.firstChild)!==null;)p=f,f=m;for(;;){if(f===e)break b;if(p===n&&++u===a&&(c=s),p===o&&++d===r&&(l=s),(m=f.nextSibling)!==null)break;f=p,p=f.parentNode}f=m}n=c===-1||l===-1?null:{start:c,end:l}}else n=null}n||={start:0,end:0}}else n=null;for(Bd={focusedElem:e,selectionRange:n},sp=!1,ol=t;ol!==null;)if(t=ol,e=t.child,t.subtreeFlags&1028&&e!==null)e.return=t,ol=e;else for(;ol!==null;){switch(t=ol,o=t.alternate,e=t.flags,t.tag){case 0:if(e&4&&(e=t.updateQueue,e=e===null?null:e.events,e!==null))for(n=0;n<e.length;n++)a=e[n],a.ref.impl=a.nextImpl;break;case 11:case 15:break;case 1:if(e&1024&&o!==null){e=void 0,n=t,a=o.memoizedProps,o=o.memoizedState,r=n.stateNode;try{var h=Js(n.type,a);e=r.getSnapshotBeforeUpdate(h,o),r.__reactInternalSnapshotBeforeUpdate=e}catch(e){X(n,n.return,e)}}break;case 3:if(e&1024){if(e=t.stateNode.containerInfo,n=e.nodeType,n===9)ef(e);else if(n===1)switch(e.nodeName){case`HEAD`:case`HTML`:case`BODY`:ef(e);break;default:e.textContent=``}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;default:if(e&1024)throw Error(i(163))}if(e=t.sibling,e!==null){e.return=t.return,ol=e;break}ol=t.return}}function cl(e,t,n){var r=n.flags;switch(n.tag){case 0:case 11:case 15:Sl(e,n),r&4&&Uc(5,n);break;case 1:if(Sl(e,n),r&4)if(e=n.stateNode,t===null)try{e.componentDidMount()}catch(e){X(n,n.return,e)}else{var i=Js(n.type,t.memoizedProps);t=t.memoizedState;try{e.componentDidUpdate(i,t,e.__reactInternalSnapshotBeforeUpdate)}catch(e){X(n,n.return,e)}}r&64&&Gc(n),r&512&&qc(n,n.return);break;case 3:if(Sl(e,n),r&64&&(e=n.updateQueue,e!==null)){if(t=null,n.child!==null)switch(n.child.tag){case 27:case 5:t=n.child.stateNode;break;case 1:t=n.child.stateNode}try{$a(e,t)}catch(e){X(n,n.return,e)}}break;case 27:t===null&&r&4&&tl(n);case 26:case 5:Sl(e,n),t===null&&r&4&&Yc(n),r&512&&qc(n,n.return);break;case 12:Sl(e,n);break;case 31:Sl(e,n),r&4&&pl(e,n);break;case 13:Sl(e,n),r&4&&ml(e,n),r&64&&(e=n.memoizedState,e!==null&&(e=e.dehydrated,e!==null&&(n=Yu.bind(null,n),sf(e,n))));break;case 22:if(r=n.memoizedState!==null||nl,!r){t=t!==null&&t.memoizedState!==null||rl,i=nl;var a=rl;nl=r,(rl=t)&&!a?wl(e,n,(n.subtreeFlags&8772)!=0):Sl(e,n),nl=i,rl=a}break;case 30:break;default:Sl(e,n)}}function ll(e){var t=e.alternate;t!==null&&(e.alternate=null,ll(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode,t!==null&&bt(t)),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}var U=null,ul=!1;function dl(e,t,n){for(n=n.child;n!==null;)fl(e,t,n),n=n.sibling}function fl(e,t,n){if(We&&typeof We.onCommitFiberUnmount==`function`)try{We.onCommitFiberUnmount(Ue,n)}catch{}switch(n.tag){case 26:rl||Jc(n,t),dl(e,t,n),n.memoizedState?n.memoizedState.count--:n.stateNode&&(n=n.stateNode,n.parentNode.removeChild(n));break;case 27:rl||Jc(n,t);var r=U,i=ul;$(n.type)&&(U=n.stateNode,ul=!1),dl(e,t,n),pf(n.stateNode),U=r,ul=i;break;case 5:rl||Jc(n,t);case 6:if(r=U,i=ul,U=null,dl(e,t,n),U=r,ul=i,U!==null)if(ul)try{(U.nodeType===9?U.body:U.nodeName===`HTML`?U.ownerDocument.body:U).removeChild(n.stateNode)}catch(e){X(n,t,e)}else try{U.removeChild(n.stateNode)}catch(e){X(n,t,e)}break;case 18:U!==null&&(ul?(e=U,Qd(e.nodeType===9?e.body:e.nodeName===`HTML`?e.ownerDocument.body:e,n.stateNode),Np(e)):Qd(U,n.stateNode));break;case 4:r=U,i=ul,U=n.stateNode.containerInfo,ul=!0,dl(e,t,n),U=r,ul=i;break;case 0:case 11:case 14:case 15:Wc(2,n,t),rl||Wc(4,n,t),dl(e,t,n);break;case 1:rl||(Jc(n,t),r=n.stateNode,typeof r.componentWillUnmount==`function`&&Kc(n,t,r)),dl(e,t,n);break;case 21:dl(e,t,n);break;case 22:rl=(r=rl)||n.memoizedState!==null,dl(e,t,n),rl=r;break;default:dl(e,t,n)}}function pl(e,t){if(t.memoizedState===null&&(e=t.alternate,e!==null&&(e=e.memoizedState,e!==null))){e=e.dehydrated;try{Np(e)}catch(e){X(t,t.return,e)}}}function ml(e,t){if(t.memoizedState===null&&(e=t.alternate,e!==null&&(e=e.memoizedState,e!==null&&(e=e.dehydrated,e!==null))))try{Np(e)}catch(e){X(t,t.return,e)}}function hl(e){switch(e.tag){case 31:case 13:case 19:var t=e.stateNode;return t===null&&(t=e.stateNode=new al),t;case 22:return e=e.stateNode,t=e._retryCache,t===null&&(t=e._retryCache=new al),t;default:throw Error(i(435,e.tag))}}function gl(e,t){var n=hl(e);t.forEach(function(t){if(!n.has(t)){n.add(t);var r=Xu.bind(null,e,t);t.then(r,r)}})}function _l(e,t){var n=t.deletions;if(n!==null)for(var r=0;r<n.length;r++){var a=n[r],o=e,s=t,c=s;a:for(;c!==null;){switch(c.tag){case 27:if($(c.type)){U=c.stateNode,ul=!1;break a}break;case 5:U=c.stateNode,ul=!1;break a;case 3:case 4:U=c.stateNode.containerInfo,ul=!0;break a}c=c.return}if(U===null)throw Error(i(160));fl(o,s,a),U=null,ul=!1,o=a.alternate,o!==null&&(o.return=null),a.return=null}if(t.subtreeFlags&13886)for(t=t.child;t!==null;)yl(t,e),t=t.sibling}var vl=null;function yl(e,t){var n=e.alternate,r=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:_l(t,e),bl(e),r&4&&(Wc(3,e,e.return),Uc(3,e),Wc(5,e,e.return));break;case 1:_l(t,e),bl(e),r&512&&(rl||n===null||Jc(n,n.return)),r&64&&nl&&(e=e.updateQueue,e!==null&&(r=e.callbacks,r!==null&&(n=e.shared.hiddenCallbacks,e.shared.hiddenCallbacks=n===null?r:n.concat(r))));break;case 26:var a=vl;if(_l(t,e),bl(e),r&512&&(rl||n===null||Jc(n,n.return)),r&4){var o=n===null?null:n.memoizedState;if(r=e.memoizedState,n===null)if(r===null)if(e.stateNode===null){a:{r=e.type,n=e.memoizedProps,a=a.ownerDocument||a;b:switch(r){case`title`:o=a.getElementsByTagName(`title`)[0],(!o||o[yt]||o[j]||o.namespaceURI===`http://www.w3.org/2000/svg`||o.hasAttribute(`itemprop`))&&(o=a.createElement(r),a.head.insertBefore(o,a.querySelector(`head > title`))),Fd(o,r,n),o[j]=e,wt(o),r=o;break a;case`link`:var s=Vf(`link`,`href`,a).get(r+(n.href||``));if(s){for(var c=0;c<s.length;c++)if(o=s[c],o.getAttribute(`href`)===(n.href==null||n.href===``?null:n.href)&&o.getAttribute(`rel`)===(n.rel==null?null:n.rel)&&o.getAttribute(`title`)===(n.title==null?null:n.title)&&o.getAttribute(`crossorigin`)===(n.crossOrigin==null?null:n.crossOrigin)){s.splice(c,1);break b}}o=a.createElement(r),Fd(o,r,n),a.head.appendChild(o);break;case`meta`:if(s=Vf(`meta`,`content`,a).get(r+(n.content||``))){for(c=0;c<s.length;c++)if(o=s[c],o.getAttribute(`content`)===(n.content==null?null:``+n.content)&&o.getAttribute(`name`)===(n.name==null?null:n.name)&&o.getAttribute(`property`)===(n.property==null?null:n.property)&&o.getAttribute(`http-equiv`)===(n.httpEquiv==null?null:n.httpEquiv)&&o.getAttribute(`charset`)===(n.charSet==null?null:n.charSet)){s.splice(c,1);break b}}o=a.createElement(r),Fd(o,r,n),a.head.appendChild(o);break;default:throw Error(i(468,r))}o[j]=e,wt(o),r=o}e.stateNode=r}else Hf(a,e.type,e.stateNode);else e.stateNode=If(a,r,e.memoizedProps);else o===r?r===null&&e.stateNode!==null&&Xc(e,e.memoizedProps,n.memoizedProps):(o===null?n.stateNode!==null&&(n=n.stateNode,n.parentNode.removeChild(n)):o.count--,r===null?Hf(a,e.type,e.stateNode):If(a,r,e.memoizedProps))}break;case 27:_l(t,e),bl(e),r&512&&(rl||n===null||Jc(n,n.return)),n!==null&&r&4&&Xc(e,e.memoizedProps,n.memoizedProps);break;case 5:if(_l(t,e),bl(e),r&512&&(rl||n===null||Jc(n,n.return)),e.flags&32){a=e.stateNode;try{Yt(a,``)}catch(t){X(e,e.return,t)}}r&4&&e.stateNode!=null&&(a=e.memoizedProps,Xc(e,a,n===null?a:n.memoizedProps)),r&1024&&(il=!0);break;case 6:if(_l(t,e),bl(e),r&4){if(e.stateNode===null)throw Error(i(162));r=e.memoizedProps,n=e.stateNode;try{n.nodeValue=r}catch(t){X(e,e.return,t)}}break;case 3:if(Bf=null,a=vl,vl=gf(t.containerInfo),_l(t,e),vl=a,bl(e),r&4&&n!==null&&n.memoizedState.isDehydrated)try{Np(t.containerInfo)}catch(t){X(e,e.return,t)}il&&(il=!1,xl(e));break;case 4:r=vl,vl=gf(e.stateNode.containerInfo),_l(t,e),bl(e),vl=r;break;case 12:_l(t,e),bl(e);break;case 31:_l(t,e),bl(e),r&4&&(r=e.updateQueue,r!==null&&(e.updateQueue=null,gl(e,r)));break;case 13:_l(t,e),bl(e),e.child.flags&8192&&e.memoizedState!==null!=(n!==null&&n.memoizedState!==null)&&(tu=Pe()),r&4&&(r=e.updateQueue,r!==null&&(e.updateQueue=null,gl(e,r)));break;case 22:a=e.memoizedState!==null;var l=n!==null&&n.memoizedState!==null,u=nl,d=rl;if(nl=u||a,rl=d||l,_l(t,e),rl=d,nl=u,bl(e),r&8192)a:for(t=e.stateNode,t._visibility=a?t._visibility&-2:t._visibility|1,a&&(n===null||l||nl||rl||Cl(e)),n=null,t=e;;){if(t.tag===5||t.tag===26){if(n===null){l=n=t;try{if(o=l.stateNode,a)s=o.style,typeof s.setProperty==`function`?s.setProperty(`display`,`none`,`important`):s.display=`none`;else{c=l.stateNode;var f=l.memoizedProps.style,p=f!=null&&f.hasOwnProperty(`display`)?f.display:null;c.style.display=p==null||typeof p==`boolean`?``:(``+p).trim()}}catch(e){X(l,l.return,e)}}}else if(t.tag===6){if(n===null){l=t;try{l.stateNode.nodeValue=a?``:l.memoizedProps}catch(e){X(l,l.return,e)}}}else if(t.tag===18){if(n===null){l=t;try{var m=l.stateNode;a?$d(m,!0):$d(l.stateNode,!1)}catch(e){X(l,l.return,e)}}}else if((t.tag!==22&&t.tag!==23||t.memoizedState===null||t===e)&&t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break a;for(;t.sibling===null;){if(t.return===null||t.return===e)break a;n===t&&(n=null),t=t.return}n===t&&(n=null),t.sibling.return=t.return,t=t.sibling}r&4&&(r=e.updateQueue,r!==null&&(n=r.retryQueue,n!==null&&(r.retryQueue=null,gl(e,n))));break;case 19:_l(t,e),bl(e),r&4&&(r=e.updateQueue,r!==null&&(e.updateQueue=null,gl(e,r)));break;case 30:break;case 21:break;default:_l(t,e),bl(e)}}function bl(e){var t=e.flags;if(t&2){try{for(var n,r=e.return;r!==null;){if(Zc(r)){n=r;break}r=r.return}if(n==null)throw Error(i(160));switch(n.tag){case 27:var a=n.stateNode;el(e,Qc(e),a);break;case 5:var o=n.stateNode;n.flags&32&&(Yt(o,``),n.flags&=-33),el(e,Qc(e),o);break;case 3:case 4:var s=n.stateNode.containerInfo;$c(e,Qc(e),s);break;default:throw Error(i(161))}}catch(t){X(e,e.return,t)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function xl(e){if(e.subtreeFlags&1024)for(e=e.child;e!==null;){var t=e;xl(t),t.tag===5&&t.flags&1024&&t.stateNode.reset(),e=e.sibling}}function Sl(e,t){if(t.subtreeFlags&8772)for(t=t.child;t!==null;)cl(e,t.alternate,t),t=t.sibling}function Cl(e){for(e=e.child;e!==null;){var t=e;switch(t.tag){case 0:case 11:case 14:case 15:Wc(4,t,t.return),Cl(t);break;case 1:Jc(t,t.return);var n=t.stateNode;typeof n.componentWillUnmount==`function`&&Kc(t,t.return,n),Cl(t);break;case 27:pf(t.stateNode);case 26:case 5:Jc(t,t.return),Cl(t);break;case 22:t.memoizedState===null&&Cl(t);break;case 30:Cl(t);break;default:Cl(t)}e=e.sibling}}function wl(e,t,n){for(n&&=(t.subtreeFlags&8772)!=0,t=t.child;t!==null;){var r=t.alternate,i=e,a=t,o=a.flags;switch(a.tag){case 0:case 11:case 15:wl(i,a,n),Uc(4,a);break;case 1:if(wl(i,a,n),r=a,i=r.stateNode,typeof i.componentDidMount==`function`)try{i.componentDidMount()}catch(e){X(r,r.return,e)}if(r=a,i=r.updateQueue,i!==null){var s=r.stateNode;try{var c=i.shared.hiddenCallbacks;if(c!==null)for(i.shared.hiddenCallbacks=null,i=0;i<c.length;i++)Qa(c[i],s)}catch(e){X(r,r.return,e)}}n&&o&64&&Gc(a),qc(a,a.return);break;case 27:tl(a);case 26:case 5:wl(i,a,n),n&&r===null&&o&4&&Yc(a),qc(a,a.return);break;case 12:wl(i,a,n);break;case 31:wl(i,a,n),n&&o&4&&pl(i,a);break;case 13:wl(i,a,n),n&&o&4&&ml(i,a);break;case 22:a.memoizedState===null&&wl(i,a,n),qc(a,a.return);break;case 30:break;default:wl(i,a,n)}t=t.sibling}}function Tl(e,t){var n=null;e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),e=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(e=t.memoizedState.cachePool.pool),e!==n&&(e!=null&&e.refCount++,n!=null&&da(n))}function El(e,t){e=null,t.alternate!==null&&(e=t.alternate.memoizedState.cache),t=t.memoizedState.cache,t!==e&&(t.refCount++,e!=null&&da(e))}function Dl(e,t,n,r){if(t.subtreeFlags&10256)for(t=t.child;t!==null;)Ol(e,t,n,r),t=t.sibling}function Ol(e,t,n,r){var i=t.flags;switch(t.tag){case 0:case 11:case 15:Dl(e,t,n,r),i&2048&&Uc(9,t);break;case 1:Dl(e,t,n,r);break;case 3:Dl(e,t,n,r),i&2048&&(e=null,t.alternate!==null&&(e=t.alternate.memoizedState.cache),t=t.memoizedState.cache,t!==e&&(t.refCount++,e!=null&&da(e)));break;case 12:if(i&2048){Dl(e,t,n,r),e=t.stateNode;try{var a=t.memoizedProps,o=a.id,s=a.onPostCommit;typeof s==`function`&&s(o,t.alternate===null?`mount`:`update`,e.passiveEffectDuration,-0)}catch(e){X(t,t.return,e)}}else Dl(e,t,n,r);break;case 31:Dl(e,t,n,r);break;case 13:Dl(e,t,n,r);break;case 23:break;case 22:a=t.stateNode,o=t.alternate,t.memoizedState===null?a._visibility&2?Dl(e,t,n,r):(a._visibility|=2,kl(e,t,n,r,(t.subtreeFlags&10256)!=0||!1)):a._visibility&2?Dl(e,t,n,r):Al(e,t),i&2048&&Tl(o,t);break;case 24:Dl(e,t,n,r),i&2048&&El(t.alternate,t);break;default:Dl(e,t,n,r)}}function kl(e,t,n,r,i){for(i&&=(t.subtreeFlags&10256)!=0||!1,t=t.child;t!==null;){var a=e,o=t,s=n,c=r,l=o.flags;switch(o.tag){case 0:case 11:case 15:kl(a,o,s,c,i),Uc(8,o);break;case 23:break;case 22:var u=o.stateNode;o.memoizedState===null?(u._visibility|=2,kl(a,o,s,c,i)):u._visibility&2?kl(a,o,s,c,i):Al(a,o),i&&l&2048&&Tl(o.alternate,o);break;case 24:kl(a,o,s,c,i),i&&l&2048&&El(o.alternate,o);break;default:kl(a,o,s,c,i)}t=t.sibling}}function Al(e,t){if(t.subtreeFlags&10256)for(t=t.child;t!==null;){var n=e,r=t,i=r.flags;switch(r.tag){case 22:Al(n,r),i&2048&&Tl(r.alternate,r);break;case 24:Al(n,r),i&2048&&El(r.alternate,r);break;default:Al(n,r)}t=t.sibling}}var jl=8192;function Ml(e,t,n){if(e.subtreeFlags&jl)for(e=e.child;e!==null;)Nl(e,t,n),e=e.sibling}function Nl(e,t,n){switch(e.tag){case 26:Ml(e,t,n),e.flags&jl&&e.memoizedState!==null&&Gf(n,vl,e.memoizedState,e.memoizedProps);break;case 5:Ml(e,t,n);break;case 3:case 4:var r=vl;vl=gf(e.stateNode.containerInfo),Ml(e,t,n),vl=r;break;case 22:e.memoizedState===null&&(r=e.alternate,r!==null&&r.memoizedState!==null?(r=jl,jl=16777216,Ml(e,t,n),jl=r):Ml(e,t,n));break;default:Ml(e,t,n)}}function Pl(e){var t=e.alternate;if(t!==null&&(e=t.child,e!==null)){t.child=null;do t=e.sibling,e.sibling=null,e=t;while(e!==null)}}function Fl(e){var t=e.deletions;if(e.flags&16){if(t!==null)for(var n=0;n<t.length;n++){var r=t[n];ol=r,Rl(r,e)}Pl(e)}if(e.subtreeFlags&10256)for(e=e.child;e!==null;)Il(e),e=e.sibling}function Il(e){switch(e.tag){case 0:case 11:case 15:Fl(e),e.flags&2048&&Wc(9,e,e.return);break;case 3:Fl(e);break;case 12:Fl(e);break;case 22:var t=e.stateNode;e.memoizedState!==null&&t._visibility&2&&(e.return===null||e.return.tag!==13)?(t._visibility&=-3,Ll(e)):Fl(e);break;default:Fl(e)}}function Ll(e){var t=e.deletions;if(e.flags&16){if(t!==null)for(var n=0;n<t.length;n++){var r=t[n];ol=r,Rl(r,e)}Pl(e)}for(e=e.child;e!==null;){switch(t=e,t.tag){case 0:case 11:case 15:Wc(8,t,t.return),Ll(t);break;case 22:n=t.stateNode,n._visibility&2&&(n._visibility&=-3,Ll(t));break;default:Ll(t)}e=e.sibling}}function Rl(e,t){for(;ol!==null;){var n=ol;switch(n.tag){case 0:case 11:case 15:Wc(8,n,t);break;case 23:case 22:if(n.memoizedState!==null&&n.memoizedState.cachePool!==null){var r=n.memoizedState.cachePool.pool;r!=null&&r.refCount++}break;case 24:da(n.memoizedState.cache)}if(r=n.child,r!==null)r.return=n,ol=r;else a:for(n=e;ol!==null;){r=ol;var i=r.sibling,a=r.return;if(ll(r),r===n){ol=null;break a}if(i!==null){i.return=a,ol=i;break a}ol=a}}}var zl={getCacheForType:function(e){var t=ra(la),n=t.data.get(e);return n===void 0&&(n=e(),t.data.set(e,n)),n},cacheSignal:function(){return ra(la).controller.signal}},Bl=typeof WeakMap==`function`?WeakMap:Map,W=0,G=null,K=null,q=0,J=0,Vl=null,Hl=!1,Ul=!1,Wl=!1,Gl=0,Kl=0,ql=0,Jl=0,Yl=0,Xl=0,Zl=0,Ql=null,$l=null,eu=!1,tu=0,nu=0,ru=1/0,iu=null,au=null,ou=0,su=null,cu=null,lu=0,uu=0,du=null,fu=null,pu=0,mu=null;function hu(){return W&2&&q!==0?q&-q:E.T===null?dt():fd()}function gu(){if(Xl===0)if(!(q&536870912)||L){var e=Xe;Xe<<=1,!(Xe&3932160)&&(Xe=262144),Xl=e}else Xl=536870912;return e=ao.current,e!==null&&(e.flags|=32),Xl}function _u(e,t,n){(e===G&&(J===2||J===9)||e.cancelPendingCommit!==null)&&(wu(e,0),xu(e,q,Xl,!1)),it(e,n),(!(W&2)||e!==G)&&(e===G&&(!(W&2)&&(Jl|=n),Kl===4&&xu(e,q,Xl,!1)),id(e))}function vu(e,t,n){if(W&6)throw Error(i(327));var r=!n&&(t&127)==0&&(t&e.expiredLanes)===0||et(e,t),a=r?Mu(e,t):Au(e,t,!0),o=r;do{if(a===0){Ul&&!r&&xu(e,t,0,!1);break}else{if(n=e.current.alternate,o&&!bu(n)){a=Au(e,t,!1),o=!1;continue}if(a===2){if(o=t,e.errorRecoveryDisabledLanes&o)var s=0;else s=e.pendingLanes&-536870913,s=s===0?s&536870912?536870912:0:s;if(s!==0){t=s;a:{var c=e;a=Ql;var l=c.current.memoizedState.isDehydrated;if(l&&(wu(c,s).flags|=256),s=Au(c,s,!1),s!==2){if(Wl&&!l){c.errorRecoveryDisabledLanes|=o,Jl|=o,a=4;break a}o=$l,$l=a,o!==null&&($l===null?$l=o:$l.push.apply($l,o))}a=s}if(o=!1,a!==2)continue}}if(a===1){wu(e,0),xu(e,t,0,!0);break}a:{switch(r=e,o=a,o){case 0:case 1:throw Error(i(345));case 4:if((t&4194048)!==t)break;case 6:xu(r,t,Xl,!Hl);break a;case 2:$l=null;break;case 3:case 5:break;default:throw Error(i(329))}if((t&62914560)===t&&(a=tu+300-Pe(),10<a)){if(xu(r,t,Xl,!Hl),$e(r,0,!0)!==0)break a;lu=t,r.timeoutHandle=qd(yu.bind(null,r,n,$l,iu,eu,t,Xl,Jl,Zl,Hl,o,`Throttled`,-0,0),a);break a}yu(r,n,$l,iu,eu,t,Xl,Jl,Zl,Hl,o,null,-0,0)}}break}while(1);id(e)}function yu(e,t,n,r,i,a,o,s,c,l,u,d,f,p){if(e.timeoutHandle=-1,d=t.subtreeFlags,d&8192||(d&16785408)==16785408){d={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:rn},Nl(t,a,d);var m=(a&62914560)===a?tu-Pe():(a&4194048)===a?nu-Pe():0;if(m=qf(d,m),m!==null){lu=a,e.cancelPendingCommit=m(zu.bind(null,e,t,a,n,r,i,o,s,c,u,d,null,f,p)),xu(e,a,o,!l);return}}zu(e,t,a,n,r,i,o,s,c)}function bu(e){for(var t=e;;){var n=t.tag;if((n===0||n===11||n===15)&&t.flags&16384&&(n=t.updateQueue,n!==null&&(n=n.stores,n!==null)))for(var r=0;r<n.length;r++){var i=n[r],a=i.getSnapshot;i=i.value;try{if(!Tr(a(),i))return!1}catch{return!1}}if(n=t.child,t.subtreeFlags&16384&&n!==null)n.return=t,t=n;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function xu(e,t,n,r){t&=~Yl,t&=~Jl,e.suspendedLanes|=t,e.pingedLanes&=~t,r&&(e.warmLanes|=t),r=e.expirationTimes;for(var i=t;0<i;){var a=31-Ge(i),o=1<<a;r[a]=-1,i&=~o}n!==0&&ot(e,n,t)}function Su(){return W&6?!0:(ad(0,!1),!1)}function Cu(){if(K!==null){if(J===0)var e=K.return;else e=K,Yi=Ji=null,Ao(e),Pa=null,Fa=0,e=K;for(;e!==null;)Hc(e.alternate,e),e=e.return;K=null}}function wu(e,t){var n=e.timeoutHandle;n!==-1&&(e.timeoutHandle=-1,Jd(n)),n=e.cancelPendingCommit,n!==null&&(e.cancelPendingCommit=null,n()),lu=0,Cu(),G=e,K=n=pi(e.current,null),q=t,J=0,Vl=null,Hl=!1,Ul=et(e,t),Wl=!1,Zl=Xl=Yl=Jl=ql=Kl=0,$l=Ql=null,eu=!1,t&8&&(t|=t&32);var r=e.entangledLanes;if(r!==0)for(e=e.entanglements,r&=t;0<r;){var i=31-Ge(r),a=1<<i;t|=e[i],r&=~a}return Gl=t,ri(),n}function Tu(e,t){R=null,E.H=Bs,t===wa||t===Ea?(t=Ma(),J=3):t===Ta?(t=Ma(),J=4):J=t===ic?8:typeof t==`object`&&t&&typeof t.then==`function`?6:1,Vl=t,K===null&&(Kl=1,Qs(e,xi(t,e.current)))}function Eu(){var e=ao.current;return e===null?!0:(q&4194048)===q?oo===null:(q&62914560)===q||q&536870912?e===oo:!1}function Du(){var e=E.H;return E.H=Bs,e===null?Bs:e}function Ou(){var e=E.A;return E.A=zl,e}function ku(){Kl=4,Hl||(q&4194048)!==q&&ao.current!==null||(Ul=!0),!(ql&134217727)&&!(Jl&134217727)||G===null||xu(G,q,Xl,!1)}function Au(e,t,n){var r=W;W|=2;var i=Du(),a=Ou();(G!==e||q!==t)&&(iu=null,wu(e,t)),t=!1;var o=Kl;a:do try{if(J!==0&&K!==null){var s=K,c=Vl;switch(J){case 8:Cu(),o=6;break a;case 3:case 2:case 9:case 6:ao.current===null&&(t=!0);var l=J;if(J=0,Vl=null,Iu(e,s,c,l),n&&Ul){o=0;break a}break;default:l=J,J=0,Vl=null,Iu(e,s,c,l)}}ju(),o=Kl;break}catch(t){Tu(e,t)}while(1);return t&&e.shellSuspendCounter++,Yi=Ji=null,W=r,E.H=i,E.A=a,K===null&&(G=null,q=0,ri()),o}function ju(){for(;K!==null;)Pu(K)}function Mu(e,t){var n=W;W|=2;var r=Du(),a=Ou();G!==e||q!==t?(iu=null,ru=Pe()+500,wu(e,t)):Ul=et(e,t);a:do try{if(J!==0&&K!==null){t=K;var o=Vl;b:switch(J){case 1:J=0,Vl=null,Iu(e,t,o,1);break;case 2:case 9:if(Oa(o)){J=0,Vl=null,Fu(t);break}t=function(){J!==2&&J!==9||G!==e||(J=7),id(e)},o.then(t,t);break a;case 3:J=7;break a;case 4:J=5;break a;case 7:Oa(o)?(J=0,Vl=null,Fu(t)):(J=0,Vl=null,Iu(e,t,o,7));break;case 5:var s=null;switch(K.tag){case 26:s=K.memoizedState;case 5:case 27:var c=K;if(s?Wf(s):c.stateNode.complete){J=0,Vl=null;var l=c.sibling;if(l!==null)K=l;else{var u=c.return;u===null?K=null:(K=u,Lu(u))}break b}}J=0,Vl=null,Iu(e,t,o,5);break;case 6:J=0,Vl=null,Iu(e,t,o,6);break;case 8:Cu(),Kl=6;break a;default:throw Error(i(462))}}Nu();break}catch(t){Tu(e,t)}while(1);return Yi=Ji=null,E.H=r,E.A=a,W=n,K===null?(G=null,q=0,ri(),Kl):0}function Nu(){for(;K!==null&&!Me();)Pu(K)}function Pu(e){var t=Pc(e.alternate,e,Gl);e.memoizedProps=e.pendingProps,t===null?Lu(e):K=t}function Fu(e){var t=e,n=t.alternate;switch(t.tag){case 15:case 0:t=vc(n,t,t.pendingProps,t.type,void 0,q);break;case 11:t=vc(n,t,t.pendingProps,t.type.render,t.ref,q);break;case 5:Ao(t);default:Hc(n,t),t=K=mi(t,Gl),t=Pc(n,t,Gl)}e.memoizedProps=e.pendingProps,t===null?Lu(e):K=t}function Iu(e,t,n,r){Yi=Ji=null,Ao(t),Pa=null,Fa=0;var i=t.return;try{if(rc(e,i,t,n,q)){Kl=1,Qs(e,xi(n,e.current)),K=null;return}}catch(t){if(i!==null)throw K=i,t;Kl=1,Qs(e,xi(n,e.current)),K=null;return}t.flags&32768?(L||r===1?e=!0:Ul||q&536870912?e=!1:(Hl=e=!0,(r===2||r===9||r===3||r===6)&&(r=ao.current,r!==null&&r.tag===13&&(r.flags|=16384))),Ru(t,e)):Lu(t)}function Lu(e){var t=e;do{if(t.flags&32768){Ru(t,Hl);return}e=t.return;var n=Bc(t.alternate,t,Gl);if(n!==null){K=n;return}if(t=t.sibling,t!==null){K=t;return}K=t=e}while(t!==null);Kl===0&&(Kl=5)}function Ru(e,t){do{var n=Vc(e.alternate,e);if(n!==null){n.flags&=32767,K=n;return}if(n=e.return,n!==null&&(n.flags|=32768,n.subtreeFlags=0,n.deletions=null),!t&&(e=e.sibling,e!==null)){K=e;return}K=e=n}while(e!==null);Kl=6,K=null}function zu(e,t,n,r,a,o,s,c,l){e.cancelPendingCommit=null;do Uu();while(ou!==0);if(W&6)throw Error(i(327));if(t!==null){if(t===e.current)throw Error(i(177));if(o=t.lanes|t.childLanes,o|=ni,at(e,n,o,s,c,l),e===G&&(K=G=null,q=0),cu=t,su=e,lu=n,uu=o,du=a,fu=r,t.subtreeFlags&10256||t.flags&10256?(e.callbackNode=null,e.callbackPriority=0,Zu(Re,function(){return Wu(),null})):(e.callbackNode=null,e.callbackPriority=0),r=(t.flags&13878)!=0,t.subtreeFlags&13878||r){r=E.T,E.T=null,a=D.p,D.p=2,s=W,W|=4;try{sl(e,t,n)}finally{W=s,D.p=a,E.T=r}}ou=1,Bu(),Y(),Vu()}}function Bu(){if(ou===1){ou=0;var e=su,t=cu,n=(t.flags&13878)!=0;if(t.subtreeFlags&13878||n){n=E.T,E.T=null;var r=D.p;D.p=2;var i=W;W|=4;try{yl(t,e);var a=Bd,o=Ar(e.containerInfo),s=a.focusedElem,c=a.selectionRange;if(o!==s&&s&&s.ownerDocument&&kr(s.ownerDocument.documentElement,s)){if(c!==null&&jr(s)){var l=c.start,u=c.end;if(u===void 0&&(u=l),`selectionStart`in s)s.selectionStart=l,s.selectionEnd=Math.min(u,s.value.length);else{var d=s.ownerDocument||document,f=d&&d.defaultView||window;if(f.getSelection){var p=f.getSelection(),m=s.textContent.length,h=Math.min(c.start,m),g=c.end===void 0?h:Math.min(c.end,m);!p.extend&&h>g&&(o=g,g=h,h=o);var _=Or(s,h),v=Or(s,g);if(_&&v&&(p.rangeCount!==1||p.anchorNode!==_.node||p.anchorOffset!==_.offset||p.focusNode!==v.node||p.focusOffset!==v.offset)){var y=d.createRange();y.setStart(_.node,_.offset),p.removeAllRanges(),h>g?(p.addRange(y),p.extend(v.node,v.offset)):(y.setEnd(v.node,v.offset),p.addRange(y))}}}}for(d=[],p=s;p=p.parentNode;)p.nodeType===1&&d.push({element:p,left:p.scrollLeft,top:p.scrollTop});for(typeof s.focus==`function`&&s.focus(),s=0;s<d.length;s++){var b=d[s];b.element.scrollLeft=b.left,b.element.scrollTop=b.top}}sp=!!zd,Bd=zd=null}finally{W=i,D.p=r,E.T=n}}e.current=t,ou=2}}function Y(){if(ou===2){ou=0;var e=su,t=cu,n=(t.flags&8772)!=0;if(t.subtreeFlags&8772||n){n=E.T,E.T=null;var r=D.p;D.p=2;var i=W;W|=4;try{cl(e,t.alternate,t)}finally{W=i,D.p=r,E.T=n}}ou=3}}function Vu(){if(ou===4||ou===3){ou=0,Ne();var e=su,t=cu,n=lu,r=fu;t.subtreeFlags&10256||t.flags&10256?ou=5:(ou=0,cu=su=null,Hu(e,e.pendingLanes));var i=e.pendingLanes;if(i===0&&(au=null),ut(n),t=t.stateNode,We&&typeof We.onCommitFiberRoot==`function`)try{We.onCommitFiberRoot(Ue,t,void 0,(t.current.flags&128)==128)}catch{}if(r!==null){t=E.T,i=D.p,D.p=2,E.T=null;try{for(var a=e.onRecoverableError,o=0;o<r.length;o++){var s=r[o];a(s.value,{componentStack:s.stack})}}finally{E.T=t,D.p=i}}lu&3&&Uu(),id(e),i=e.pendingLanes,n&261930&&i&42?e===mu?pu++:(pu=0,mu=e):pu=0,ad(0,!1)}}function Hu(e,t){(e.pooledCacheLanes&=t)===0&&(t=e.pooledCache,t!=null&&(e.pooledCache=null,da(t)))}function Uu(){return Bu(),Y(),Vu(),Wu()}function Wu(){if(ou!==5)return!1;var e=su,t=uu;uu=0;var n=ut(lu),r=E.T,a=D.p;try{D.p=32>n?32:n,E.T=null,n=du,du=null;var o=su,s=lu;if(ou=0,cu=su=null,lu=0,W&6)throw Error(i(331));var c=W;if(W|=4,Il(o.current),Ol(o,o.current,s,n),W=c,ad(0,!1),We&&typeof We.onPostCommitFiberRoot==`function`)try{We.onPostCommitFiberRoot(Ue,o)}catch{}return!0}finally{D.p=a,E.T=r,Hu(e,t)}}function Gu(e,t,n){t=xi(n,t),t=ec(e.stateNode,t,2),e=Ka(e,t,2),e!==null&&(it(e,2),id(e))}function X(e,t,n){if(e.tag===3)Gu(e,e,n);else for(;t!==null;){if(t.tag===3){Gu(t,e,n);break}else if(t.tag===1){var r=t.stateNode;if(typeof t.type.getDerivedStateFromError==`function`||typeof r.componentDidCatch==`function`&&(au===null||!au.has(r))){e=xi(n,e),n=tc(2),r=Ka(t,n,2),r!==null&&(nc(n,r,t,e),it(r,2),id(r));break}}t=t.return}}function Ku(e,t,n){var r=e.pingCache;if(r===null){r=e.pingCache=new Bl;var i=new Set;r.set(t,i)}else i=r.get(t),i===void 0&&(i=new Set,r.set(t,i));i.has(n)||(Wl=!0,i.add(n),e=qu.bind(null,e,t,n),t.then(e,e))}function qu(e,t,n){var r=e.pingCache;r!==null&&r.delete(t),e.pingedLanes|=e.suspendedLanes&n,e.warmLanes&=~n,G===e&&(q&n)===n&&(Kl===4||Kl===3&&(q&62914560)===q&&300>Pe()-tu?!(W&2)&&wu(e,0):Yl|=n,Zl===q&&(Zl=0)),id(e)}function Ju(e,t){t===0&&(t=nt()),e=oi(e,t),e!==null&&(it(e,t),id(e))}function Yu(e){var t=e.memoizedState,n=0;t!==null&&(n=t.retryLane),Ju(e,n)}function Xu(e,t){var n=0;switch(e.tag){case 31:case 13:var r=e.stateNode,a=e.memoizedState;a!==null&&(n=a.retryLane);break;case 19:r=e.stateNode;break;case 22:r=e.stateNode._retryCache;break;default:throw Error(i(314))}r!==null&&r.delete(t),Ju(e,n)}function Zu(e,t){return Ae(e,t)}var Qu=null,$u=null,ed=!1,td=!1,nd=!1,rd=0;function id(e){e!==$u&&e.next===null&&($u===null?Qu=$u=e:$u=$u.next=e),td=!0,ed||(ed=!0,dd())}function ad(e,t){if(!nd&&td){nd=!0;do for(var n=!1,r=Qu;r!==null;){if(!t)if(e!==0){var i=r.pendingLanes;if(i===0)var a=0;else{var o=r.suspendedLanes,s=r.pingedLanes;a=(1<<31-Ge(42|e)+1)-1,a&=i&~(o&~s),a=a&201326741?a&201326741|1:a?a|2:0}a!==0&&(n=!0,ud(r,a))}else a=q,a=$e(r,r===G?a:0,r.cancelPendingCommit!==null||r.timeoutHandle!==-1),!(a&3)||et(r,a)||(n=!0,ud(r,a));r=r.next}while(n);nd=!1}}function od(){sd()}function sd(){td=ed=!1;var e=0;rd!==0&&Kd()&&(e=rd);for(var t=Pe(),n=null,r=Qu;r!==null;){var i=r.next,a=cd(r,t);a===0?(r.next=null,n===null?Qu=i:n.next=i,i===null&&($u=n)):(n=r,(e!==0||a&3)&&(td=!0)),r=i}ou!==0&&ou!==5||ad(e,!1),rd!==0&&(rd=0)}function cd(e,t){for(var n=e.suspendedLanes,r=e.pingedLanes,i=e.expirationTimes,a=e.pendingLanes&-62914561;0<a;){var o=31-Ge(a),s=1<<o,c=i[o];c===-1?((s&n)===0||(s&r)!==0)&&(i[o]=tt(s,t)):c<=t&&(e.expiredLanes|=s),a&=~s}if(t=G,n=q,n=$e(e,e===t?n:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),r=e.callbackNode,n===0||e===t&&(J===2||J===9)||e.cancelPendingCommit!==null)return r!==null&&r!==null&&je(r),e.callbackNode=null,e.callbackPriority=0;if(!(n&3)||et(e,n)){if(t=n&-n,t===e.callbackPriority)return t;switch(r!==null&&je(r),ut(n)){case 2:case 8:n=Le;break;case 32:n=Re;break;case 268435456:n=Be;break;default:n=Re}return r=ld.bind(null,e),n=Ae(n,r),e.callbackPriority=t,e.callbackNode=n,t}return r!==null&&r!==null&&je(r),e.callbackPriority=2,e.callbackNode=null,2}function ld(e,t){if(ou!==0&&ou!==5)return e.callbackNode=null,e.callbackPriority=0,null;var n=e.callbackNode;if(Uu()&&e.callbackNode!==n)return null;var r=q;return r=$e(e,e===G?r:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),r===0?null:(vu(e,r,t),cd(e,Pe()),e.callbackNode!=null&&e.callbackNode===n?ld.bind(null,e):null)}function ud(e,t){if(Uu())return null;vu(e,t,!0)}function dd(){Xd(function(){W&6?Ae(Ie,od):sd()})}function fd(){if(rd===0){var e=ma;e===0&&(e=Ye,Ye<<=1,!(Ye&261888)&&(Ye=256)),rd=e}return rd}function pd(e){return e==null||typeof e==`symbol`||typeof e==`boolean`?null:typeof e==`function`?e:nn(``+e)}function md(e,t){var n=t.ownerDocument.createElement(`input`);return n.name=t.name,n.value=t.value,e.id&&n.setAttribute(`form`,e.id),t.parentNode.insertBefore(n,t),e=new FormData(e),n.parentNode.removeChild(n),e}function hd(e,t,n,r,i){if(t===`submit`&&n&&n.stateNode===i){var a=pd((i[mt]||null).action),o=r.submitter;o&&(t=(t=o[mt]||null)?pd(t.formAction):o.getAttribute(`formAction`),t!==null&&(a=t,o=null));var s=new wn(`action`,`action`,null,r,i);e.push({event:s,listeners:[{instance:null,listener:function(){if(r.defaultPrevented){if(rd!==0){var e=o?md(i,o):new FormData(i);Es(n,{pending:!0,data:e,method:i.method,action:a},null,e)}}else typeof a==`function`&&(s.preventDefault(),e=o?md(i,o):new FormData(i),Es(n,{pending:!0,data:e,method:i.method,action:a},a,e))},currentTarget:i}]})}}for(var gd=0;gd<Zr.length;gd++){var _d=Zr[gd];Qr(_d.toLowerCase(),`on`+(_d[0].toUpperCase()+_d.slice(1)))}Qr(Ur,`onAnimationEnd`),Qr(Wr,`onAnimationIteration`),Qr(Gr,`onAnimationStart`),Qr(`dblclick`,`onDoubleClick`),Qr(`focusin`,`onFocus`),Qr(`focusout`,`onBlur`),Qr(Kr,`onTransitionRun`),Qr(qr,`onTransitionStart`),Qr(Jr,`onTransitionCancel`),Qr(Yr,`onTransitionEnd`),Ot(`onMouseEnter`,[`mouseout`,`mouseover`]),Ot(`onMouseLeave`,[`mouseout`,`mouseover`]),Ot(`onPointerEnter`,[`pointerout`,`pointerover`]),Ot(`onPointerLeave`,[`pointerout`,`pointerover`]),Dt(`onChange`,`change click focusin focusout input keydown keyup selectionchange`.split(` `)),Dt(`onSelect`,`focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange`.split(` `)),Dt(`onBeforeInput`,[`compositionend`,`keypress`,`textInput`,`paste`]),Dt(`onCompositionEnd`,`compositionend focusout keydown keypress keyup mousedown`.split(` `)),Dt(`onCompositionStart`,`compositionstart focusout keydown keypress keyup mousedown`.split(` `)),Dt(`onCompositionUpdate`,`compositionupdate focusout keydown keypress keyup mousedown`.split(` `));var vd=`abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting`.split(` `),yd=new Set(`beforetoggle cancel close invalid load scroll scrollend toggle`.split(` `).concat(vd));function bd(e,t){t=(t&4)!=0;for(var n=0;n<e.length;n++){var r=e[n],i=r.event;r=r.listeners;a:{var a=void 0;if(t)for(var o=r.length-1;0<=o;o--){var s=r[o],c=s.instance,l=s.currentTarget;if(s=s.listener,c!==a&&i.isPropagationStopped())break a;a=s,i.currentTarget=l;try{a(i)}catch(e){$r(e)}i.currentTarget=null,a=c}else for(o=0;o<r.length;o++){if(s=r[o],c=s.instance,l=s.currentTarget,s=s.listener,c!==a&&i.isPropagationStopped())break a;a=s,i.currentTarget=l;try{a(i)}catch(e){$r(e)}i.currentTarget=null,a=c}}}}function Z(e,t){var n=t[gt];n===void 0&&(n=t[gt]=new Set);var r=e+`__bubble`;n.has(r)||(wd(t,e,2,!1),n.add(r))}function xd(e,t,n){var r=0;t&&(r|=4),wd(n,e,r,t)}var Sd=`_reactListening`+Math.random().toString(36).slice(2);function Cd(e){if(!e[Sd]){e[Sd]=!0,Tt.forEach(function(t){t!==`selectionchange`&&(yd.has(t)||xd(t,!1,e),xd(t,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[Sd]||(t[Sd]=!0,xd(`selectionchange`,!1,t))}}function wd(e,t,n,r){switch(mp(t)){case 2:var i=cp;break;case 8:i=lp;break;default:i=up}n=i.bind(null,t,n,e),i=void 0,!pn||t!==`touchstart`&&t!==`touchmove`&&t!==`wheel`||(i=!0),r?i===void 0?e.addEventListener(t,n,!0):e.addEventListener(t,n,{capture:!0,passive:i}):i===void 0?e.addEventListener(t,n,!1):e.addEventListener(t,n,{passive:i})}function Td(e,t,n,r,i){var a=r;if(!(t&1)&&!(t&2)&&r!==null)a:for(;;){if(r===null)return;var s=r.tag;if(s===3||s===4){var c=r.stateNode.containerInfo;if(c===i)break;if(s===4)for(s=r.return;s!==null;){var l=s.tag;if((l===3||l===4)&&s.stateNode.containerInfo===i)return;s=s.return}for(;c!==null;){if(s=xt(c),s===null)return;if(l=s.tag,l===5||l===6||l===26||l===27){r=a=s;continue a}c=c.parentNode}}r=r.return}un(function(){var r=a,i=on(n),s=[];a:{var c=Xr.get(e);if(c!==void 0){var l=wn,u=e;switch(e){case`keypress`:if(yn(n)===0)break a;case`keydown`:case`keyup`:l=Hn;break;case`focusin`:u=`focus`,l=Nn;break;case`focusout`:u=`blur`,l=Nn;break;case`beforeblur`:case`afterblur`:l=Nn;break;case`click`:if(n.button===2)break a;case`auxclick`:case`dblclick`:case`mousedown`:case`mousemove`:case`mouseup`:case`mouseout`:case`mouseover`:case`contextmenu`:l=jn;break;case`drag`:case`dragend`:case`dragenter`:case`dragexit`:case`dragleave`:case`dragover`:case`dragstart`:case`drop`:l=Mn;break;case`touchcancel`:case`touchend`:case`touchmove`:case`touchstart`:l=Wn;break;case Ur:case Wr:case Gr:l=Pn;break;case Yr:l=Gn;break;case`scroll`:case`scrollend`:l=En;break;case`wheel`:l=Kn;break;case`copy`:case`cut`:case`paste`:l=Fn;break;case`gotpointercapture`:case`lostpointercapture`:case`pointercancel`:case`pointerdown`:case`pointermove`:case`pointerout`:case`pointerover`:case`pointerup`:l=Un;break;case`toggle`:case`beforetoggle`:l=qn}var d=(t&4)!=0,f=!d&&(e===`scroll`||e===`scrollend`),p=d?c===null?null:c+`Capture`:c;d=[];for(var m=r,h;m!==null;){var g=m;if(h=g.stateNode,g=g.tag,g!==5&&g!==26&&g!==27||h===null||p===null||(g=dn(m,p),g!=null&&d.push(Ed(m,g,h))),f)break;m=m.return}0<d.length&&(c=new l(c,u,null,n,i),s.push({event:c,listeners:d}))}}if(!(t&7)){a:{if(c=e===`mouseover`||e===`pointerover`,l=e===`mouseout`||e===`pointerout`,c&&n!==an&&(u=n.relatedTarget||n.fromElement)&&(xt(u)||u[ht]))break a;if((l||c)&&(c=i.window===i?i:(c=i.ownerDocument)?c.defaultView||c.parentWindow:window,l?(u=n.relatedTarget||n.toElement,l=r,u=u?xt(u):null,u!==null&&(f=o(u),d=u.tag,u!==f||d!==5&&d!==27&&d!==6)&&(u=null)):(l=null,u=r),l!==u)){if(d=jn,g=`onMouseLeave`,p=`onMouseEnter`,m=`mouse`,(e===`pointerout`||e===`pointerover`)&&(d=Un,g=`onPointerLeave`,p=`onPointerEnter`,m=`pointer`),f=l==null?c:N(l),h=u==null?c:N(u),c=new d(g,m+`leave`,l,n,i),c.target=f,c.relatedTarget=h,g=null,xt(i)===r&&(d=new d(p,m+`enter`,u,n,i),d.target=h,d.relatedTarget=f,g=d),f=g,l&&u)b:{for(d=Od,p=l,m=u,h=0,g=p;g;g=d(g))h++;g=0;for(var _=m;_;_=d(_))g++;for(;0<h-g;)p=d(p),h--;for(;0<g-h;)m=d(m),g--;for(;h--;){if(p===m||m!==null&&p===m.alternate){d=p;break b}p=d(p),m=d(m)}d=null}else d=null;l!==null&&kd(s,c,l,d,!1),u!==null&&f!==null&&kd(s,f,u,d,!0)}}a:{if(c=r?N(r):window,l=c.nodeName&&c.nodeName.toLowerCase(),l===`select`||l===`input`&&c.type===`file`)var v=pr;else if(sr(c))if(mr)v=Cr;else{v=xr;var y=br}else l=c.nodeName,!l||l.toLowerCase()!==`input`||c.type!==`checkbox`&&c.type!==`radio`?r&&$t(r.elementType)&&(v=pr):v=Sr;if(v&&=v(e,r)){cr(s,v,n,i);break a}y&&y(e,c,r),e===`focusout`&&r&&c.type===`number`&&r.memoizedProps.value!=null&&Gt(c,`number`,c.value)}switch(y=r?N(r):window,e){case`focusin`:(sr(y)||y.contentEditable===`true`)&&(Nr=y,Pr=r,Fr=null);break;case`focusout`:Fr=Pr=Nr=null;break;case`mousedown`:Ir=!0;break;case`contextmenu`:case`mouseup`:case`dragend`:Ir=!1,Lr(s,n,i);break;case`selectionchange`:if(Mr)break;case`keydown`:case`keyup`:Lr(s,n,i)}var b;if(Yn)b:{switch(e){case`compositionstart`:var x=`onCompositionStart`;break b;case`compositionend`:x=`onCompositionEnd`;break b;case`compositionupdate`:x=`onCompositionUpdate`;break b}x=void 0}else rr?tr(e,n)&&(x=`onCompositionEnd`):e===`keydown`&&n.keyCode===229&&(x=`onCompositionStart`);x&&(Qn&&n.locale!==`ko`&&(rr||x!==`onCompositionStart`?x===`onCompositionEnd`&&rr&&(b=vn()):(hn=i,gn=`value`in hn?hn.value:hn.textContent,rr=!0)),y=Dd(r,x),0<y.length&&(x=new In(x,e,null,n,i),s.push({event:x,listeners:y}),b?x.data=b:(b=nr(n),b!==null&&(x.data=b)))),(b=Zn?ir(e,n):ar(e,n))&&(x=Dd(r,`onBeforeInput`),0<x.length&&(y=new In(`onBeforeInput`,`beforeinput`,null,n,i),s.push({event:y,listeners:x}),y.data=b)),hd(s,e,r,n,i)}bd(s,t)})}function Ed(e,t,n){return{instance:e,listener:t,currentTarget:n}}function Dd(e,t){for(var n=t+`Capture`,r=[];e!==null;){var i=e,a=i.stateNode;if(i=i.tag,i!==5&&i!==26&&i!==27||a===null||(i=dn(e,n),i!=null&&r.unshift(Ed(e,i,a)),i=dn(e,t),i!=null&&r.push(Ed(e,i,a))),e.tag===3)return r;e=e.return}return[]}function Od(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5&&e.tag!==27);return e||null}function kd(e,t,n,r,i){for(var a=t._reactName,o=[];n!==null&&n!==r;){var s=n,c=s.alternate,l=s.stateNode;if(s=s.tag,c!==null&&c===r)break;s!==5&&s!==26&&s!==27||l===null||(c=l,i?(l=dn(n,a),l!=null&&o.unshift(Ed(n,l,c))):i||(l=dn(n,a),l!=null&&o.push(Ed(n,l,c)))),n=n.return}o.length!==0&&e.push({event:t,listeners:o})}var Ad=/\r\n?/g,jd=/\u0000|\uFFFD/g;function Md(e){return(typeof e==`string`?e:``+e).replace(Ad,`
`).replace(jd,``)}function Nd(e,t){return t=Md(t),Md(e)===t}function Q(e,t,n,r,a,o){switch(n){case`children`:typeof r==`string`?t===`body`||t===`textarea`&&r===``||Yt(e,r):(typeof r==`number`||typeof r==`bigint`)&&t!==`body`&&Yt(e,``+r);break;case`className`:Pt(e,`class`,r);break;case`tabIndex`:Pt(e,`tabindex`,r);break;case`dir`:case`role`:case`viewBox`:case`width`:case`height`:Pt(e,n,r);break;case`style`:Qt(e,r,o);break;case`data`:if(t!==`object`){Pt(e,`data`,r);break}case`src`:case`href`:if(r===``&&(t!==`a`||n!==`href`)){e.removeAttribute(n);break}if(r==null||typeof r==`function`||typeof r==`symbol`||typeof r==`boolean`){e.removeAttribute(n);break}r=nn(``+r),e.setAttribute(n,r);break;case`action`:case`formAction`:if(typeof r==`function`){e.setAttribute(n,`javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')`);break}else typeof o==`function`&&(n===`formAction`?(t!==`input`&&Q(e,t,`name`,a.name,a,null),Q(e,t,`formEncType`,a.formEncType,a,null),Q(e,t,`formMethod`,a.formMethod,a,null),Q(e,t,`formTarget`,a.formTarget,a,null)):(Q(e,t,`encType`,a.encType,a,null),Q(e,t,`method`,a.method,a,null),Q(e,t,`target`,a.target,a,null)));if(r==null||typeof r==`symbol`||typeof r==`boolean`){e.removeAttribute(n);break}r=nn(``+r),e.setAttribute(n,r);break;case`onClick`:r!=null&&(e.onclick=rn);break;case`onScroll`:r!=null&&Z(`scroll`,e);break;case`onScrollEnd`:r!=null&&Z(`scrollend`,e);break;case`dangerouslySetInnerHTML`:if(r!=null){if(typeof r!=`object`||!(`__html`in r))throw Error(i(61));if(n=r.__html,n!=null){if(a.children!=null)throw Error(i(60));e.innerHTML=n}}break;case`multiple`:e.multiple=r&&typeof r!=`function`&&typeof r!=`symbol`;break;case`muted`:e.muted=r&&typeof r!=`function`&&typeof r!=`symbol`;break;case`suppressContentEditableWarning`:case`suppressHydrationWarning`:case`defaultValue`:case`defaultChecked`:case`innerHTML`:case`ref`:break;case`autoFocus`:break;case`xlinkHref`:if(r==null||typeof r==`function`||typeof r==`boolean`||typeof r==`symbol`){e.removeAttribute(`xlink:href`);break}n=nn(``+r),e.setAttributeNS(`http://www.w3.org/1999/xlink`,`xlink:href`,n);break;case`contentEditable`:case`spellCheck`:case`draggable`:case`value`:case`autoReverse`:case`externalResourcesRequired`:case`focusable`:case`preserveAlpha`:r!=null&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,``+r):e.removeAttribute(n);break;case`inert`:case`allowFullScreen`:case`async`:case`autoPlay`:case`controls`:case`default`:case`defer`:case`disabled`:case`disablePictureInPicture`:case`disableRemotePlayback`:case`formNoValidate`:case`hidden`:case`loop`:case`noModule`:case`noValidate`:case`open`:case`playsInline`:case`readOnly`:case`required`:case`reversed`:case`scoped`:case`seamless`:case`itemScope`:r&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,``):e.removeAttribute(n);break;case`capture`:case`download`:!0===r?e.setAttribute(n,``):!1!==r&&r!=null&&typeof r!=`function`&&typeof r!=`symbol`?e.setAttribute(n,r):e.removeAttribute(n);break;case`cols`:case`rows`:case`size`:case`span`:r!=null&&typeof r!=`function`&&typeof r!=`symbol`&&!isNaN(r)&&1<=r?e.setAttribute(n,r):e.removeAttribute(n);break;case`rowSpan`:case`start`:r==null||typeof r==`function`||typeof r==`symbol`||isNaN(r)?e.removeAttribute(n):e.setAttribute(n,r);break;case`popover`:Z(`beforetoggle`,e),Z(`toggle`,e),Nt(e,`popover`,r);break;case`xlinkActuate`:Ft(e,`http://www.w3.org/1999/xlink`,`xlink:actuate`,r);break;case`xlinkArcrole`:Ft(e,`http://www.w3.org/1999/xlink`,`xlink:arcrole`,r);break;case`xlinkRole`:Ft(e,`http://www.w3.org/1999/xlink`,`xlink:role`,r);break;case`xlinkShow`:Ft(e,`http://www.w3.org/1999/xlink`,`xlink:show`,r);break;case`xlinkTitle`:Ft(e,`http://www.w3.org/1999/xlink`,`xlink:title`,r);break;case`xlinkType`:Ft(e,`http://www.w3.org/1999/xlink`,`xlink:type`,r);break;case`xmlBase`:Ft(e,`http://www.w3.org/XML/1998/namespace`,`xml:base`,r);break;case`xmlLang`:Ft(e,`http://www.w3.org/XML/1998/namespace`,`xml:lang`,r);break;case`xmlSpace`:Ft(e,`http://www.w3.org/XML/1998/namespace`,`xml:space`,r);break;case`is`:Nt(e,`is`,r);break;case`innerText`:case`textContent`:break;default:(!(2<n.length)||n[0]!==`o`&&n[0]!==`O`||n[1]!==`n`&&n[1]!==`N`)&&(n=en.get(n)||n,Nt(e,n,r))}}function Pd(e,t,n,r,a,o){switch(n){case`style`:Qt(e,r,o);break;case`dangerouslySetInnerHTML`:if(r!=null){if(typeof r!=`object`||!(`__html`in r))throw Error(i(61));if(n=r.__html,n!=null){if(a.children!=null)throw Error(i(60));e.innerHTML=n}}break;case`children`:typeof r==`string`?Yt(e,r):(typeof r==`number`||typeof r==`bigint`)&&Yt(e,``+r);break;case`onScroll`:r!=null&&Z(`scroll`,e);break;case`onScrollEnd`:r!=null&&Z(`scrollend`,e);break;case`onClick`:r!=null&&(e.onclick=rn);break;case`suppressContentEditableWarning`:case`suppressHydrationWarning`:case`innerHTML`:case`ref`:break;case`innerText`:case`textContent`:break;default:if(!Et.hasOwnProperty(n))a:{if(n[0]===`o`&&n[1]===`n`&&(a=n.endsWith(`Capture`),t=n.slice(2,a?n.length-7:void 0),o=e[mt]||null,o=o==null?null:o[n],typeof o==`function`&&e.removeEventListener(t,o,a),typeof r==`function`)){typeof o!=`function`&&o!==null&&(n in e?e[n]=null:e.hasAttribute(n)&&e.removeAttribute(n)),e.addEventListener(t,r,a);break a}n in e?e[n]=r:!0===r?e.setAttribute(n,``):Nt(e,n,r)}}}function Fd(e,t,n){switch(t){case`div`:case`span`:case`svg`:case`path`:case`a`:case`g`:case`p`:case`li`:break;case`img`:Z(`error`,e),Z(`load`,e);var r=!1,a=!1,o;for(o in n)if(n.hasOwnProperty(o)){var s=n[o];if(s!=null)switch(o){case`src`:r=!0;break;case`srcSet`:a=!0;break;case`children`:case`dangerouslySetInnerHTML`:throw Error(i(137,t));default:Q(e,t,o,s,n,null)}}a&&Q(e,t,`srcSet`,n.srcSet,n,null),r&&Q(e,t,`src`,n.src,n,null);return;case`input`:Z(`invalid`,e);var c=o=s=a=null,l=null,u=null;for(r in n)if(n.hasOwnProperty(r)){var d=n[r];if(d!=null)switch(r){case`name`:a=d;break;case`type`:s=d;break;case`checked`:l=d;break;case`defaultChecked`:u=d;break;case`value`:o=d;break;case`defaultValue`:c=d;break;case`children`:case`dangerouslySetInnerHTML`:if(d!=null)throw Error(i(137,t));break;default:Q(e,t,r,d,n,null)}}Wt(e,o,c,l,u,s,a,!1);return;case`select`:for(a in Z(`invalid`,e),r=s=o=null,n)if(n.hasOwnProperty(a)&&(c=n[a],c!=null))switch(a){case`value`:o=c;break;case`defaultValue`:s=c;break;case`multiple`:r=c;default:Q(e,t,a,c,n,null)}t=o,n=s,e.multiple=!!r,t==null?n!=null&&Kt(e,!!r,n,!0):Kt(e,!!r,t,!1);return;case`textarea`:for(s in Z(`invalid`,e),o=a=r=null,n)if(n.hasOwnProperty(s)&&(c=n[s],c!=null))switch(s){case`value`:r=c;break;case`defaultValue`:a=c;break;case`children`:o=c;break;case`dangerouslySetInnerHTML`:if(c!=null)throw Error(i(91));break;default:Q(e,t,s,c,n,null)}Jt(e,r,a,o);return;case`option`:for(l in n)if(n.hasOwnProperty(l)&&(r=n[l],r!=null))switch(l){case`selected`:e.selected=r&&typeof r!=`function`&&typeof r!=`symbol`;break;default:Q(e,t,l,r,n,null)}return;case`dialog`:Z(`beforetoggle`,e),Z(`toggle`,e),Z(`cancel`,e),Z(`close`,e);break;case`iframe`:case`object`:Z(`load`,e);break;case`video`:case`audio`:for(r=0;r<vd.length;r++)Z(vd[r],e);break;case`image`:Z(`error`,e),Z(`load`,e);break;case`details`:Z(`toggle`,e);break;case`embed`:case`source`:case`link`:Z(`error`,e),Z(`load`,e);case`area`:case`base`:case`br`:case`col`:case`hr`:case`keygen`:case`meta`:case`param`:case`track`:case`wbr`:case`menuitem`:for(u in n)if(n.hasOwnProperty(u)&&(r=n[u],r!=null))switch(u){case`children`:case`dangerouslySetInnerHTML`:throw Error(i(137,t));default:Q(e,t,u,r,n,null)}return;default:if($t(t)){for(d in n)n.hasOwnProperty(d)&&(r=n[d],r!==void 0&&Pd(e,t,d,r,n,void 0));return}}for(c in n)n.hasOwnProperty(c)&&(r=n[c],r!=null&&Q(e,t,c,r,n,null))}function Id(e,t,n,r){switch(t){case`div`:case`span`:case`svg`:case`path`:case`a`:case`g`:case`p`:case`li`:break;case`input`:var a=null,o=null,s=null,c=null,l=null,u=null,d=null;for(m in n){var f=n[m];if(n.hasOwnProperty(m)&&f!=null)switch(m){case`checked`:break;case`value`:break;case`defaultValue`:l=f;default:r.hasOwnProperty(m)||Q(e,t,m,null,r,f)}}for(var p in r){var m=r[p];if(f=n[p],r.hasOwnProperty(p)&&(m!=null||f!=null))switch(p){case`type`:o=m;break;case`name`:a=m;break;case`checked`:u=m;break;case`defaultChecked`:d=m;break;case`value`:s=m;break;case`defaultValue`:c=m;break;case`children`:case`dangerouslySetInnerHTML`:if(m!=null)throw Error(i(137,t));break;default:m!==f&&Q(e,t,p,m,r,f)}}Ut(e,s,c,l,u,d,o,a);return;case`select`:for(o in m=s=c=p=null,n)if(l=n[o],n.hasOwnProperty(o)&&l!=null)switch(o){case`value`:break;case`multiple`:m=l;default:r.hasOwnProperty(o)||Q(e,t,o,null,r,l)}for(a in r)if(o=r[a],l=n[a],r.hasOwnProperty(a)&&(o!=null||l!=null))switch(a){case`value`:p=o;break;case`defaultValue`:c=o;break;case`multiple`:s=o;default:o!==l&&Q(e,t,a,o,r,l)}t=c,n=s,r=m,p==null?!!r!=!!n&&(t==null?Kt(e,!!n,n?[]:``,!1):Kt(e,!!n,t,!0)):Kt(e,!!n,p,!1);return;case`textarea`:for(c in m=p=null,n)if(a=n[c],n.hasOwnProperty(c)&&a!=null&&!r.hasOwnProperty(c))switch(c){case`value`:break;case`children`:break;default:Q(e,t,c,null,r,a)}for(s in r)if(a=r[s],o=n[s],r.hasOwnProperty(s)&&(a!=null||o!=null))switch(s){case`value`:p=a;break;case`defaultValue`:m=a;break;case`children`:break;case`dangerouslySetInnerHTML`:if(a!=null)throw Error(i(91));break;default:a!==o&&Q(e,t,s,a,r,o)}qt(e,p,m);return;case`option`:for(var h in n)if(p=n[h],n.hasOwnProperty(h)&&p!=null&&!r.hasOwnProperty(h))switch(h){case`selected`:e.selected=!1;break;default:Q(e,t,h,null,r,p)}for(l in r)if(p=r[l],m=n[l],r.hasOwnProperty(l)&&p!==m&&(p!=null||m!=null))switch(l){case`selected`:e.selected=p&&typeof p!=`function`&&typeof p!=`symbol`;break;default:Q(e,t,l,p,r,m)}return;case`img`:case`link`:case`area`:case`base`:case`br`:case`col`:case`embed`:case`hr`:case`keygen`:case`meta`:case`param`:case`source`:case`track`:case`wbr`:case`menuitem`:for(var g in n)p=n[g],n.hasOwnProperty(g)&&p!=null&&!r.hasOwnProperty(g)&&Q(e,t,g,null,r,p);for(u in r)if(p=r[u],m=n[u],r.hasOwnProperty(u)&&p!==m&&(p!=null||m!=null))switch(u){case`children`:case`dangerouslySetInnerHTML`:if(p!=null)throw Error(i(137,t));break;default:Q(e,t,u,p,r,m)}return;default:if($t(t)){for(var _ in n)p=n[_],n.hasOwnProperty(_)&&p!==void 0&&!r.hasOwnProperty(_)&&Pd(e,t,_,void 0,r,p);for(d in r)p=r[d],m=n[d],!r.hasOwnProperty(d)||p===m||p===void 0&&m===void 0||Pd(e,t,d,p,r,m);return}}for(var v in n)p=n[v],n.hasOwnProperty(v)&&p!=null&&!r.hasOwnProperty(v)&&Q(e,t,v,null,r,p);for(f in r)p=r[f],m=n[f],!r.hasOwnProperty(f)||p===m||p==null&&m==null||Q(e,t,f,p,r,m)}function Ld(e){switch(e){case`css`:case`script`:case`font`:case`img`:case`image`:case`input`:case`link`:return!0;default:return!1}}function Rd(){if(typeof performance.getEntriesByType==`function`){for(var e=0,t=0,n=performance.getEntriesByType(`resource`),r=0;r<n.length;r++){var i=n[r],a=i.transferSize,o=i.initiatorType,s=i.duration;if(a&&s&&Ld(o)){for(o=0,s=i.responseEnd,r+=1;r<n.length;r++){var c=n[r],l=c.startTime;if(l>s)break;var u=c.transferSize,d=c.initiatorType;u&&Ld(d)&&(c=c.responseEnd,o+=u*(c<s?1:(s-l)/(c-l)))}if(--r,t+=8*(a+o)/(i.duration/1e3),e++,10<e)break}}if(0<e)return t/e/1e6}return navigator.connection&&(e=navigator.connection.downlink,typeof e==`number`)?e:5}var zd=null,Bd=null;function Vd(e){return e.nodeType===9?e:e.ownerDocument}function Hd(e){switch(e){case`http://www.w3.org/2000/svg`:return 1;case`http://www.w3.org/1998/Math/MathML`:return 2;default:return 0}}function Ud(e,t){if(e===0)switch(t){case`svg`:return 1;case`math`:return 2;default:return 0}return e===1&&t===`foreignObject`?0:e}function Wd(e,t){return e===`textarea`||e===`noscript`||typeof t.children==`string`||typeof t.children==`number`||typeof t.children==`bigint`||typeof t.dangerouslySetInnerHTML==`object`&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var Gd=null;function Kd(){var e=window.event;return e&&e.type===`popstate`?e===Gd?!1:(Gd=e,!0):(Gd=null,!1)}var qd=typeof setTimeout==`function`?setTimeout:void 0,Jd=typeof clearTimeout==`function`?clearTimeout:void 0,Yd=typeof Promise==`function`?Promise:void 0,Xd=typeof queueMicrotask==`function`?queueMicrotask:Yd===void 0?qd:function(e){return Yd.resolve(null).then(e).catch(Zd)};function Zd(e){setTimeout(function(){throw e})}function $(e){return e===`head`}function Qd(e,t){var n=t,r=0;do{var i=n.nextSibling;if(e.removeChild(n),i&&i.nodeType===8)if(n=i.data,n===`/$`||n===`/&`){if(r===0){e.removeChild(i),Np(t);return}r--}else if(n===`$`||n===`$?`||n===`$~`||n===`$!`||n===`&`)r++;else if(n===`html`)pf(e.ownerDocument.documentElement);else if(n===`head`){n=e.ownerDocument.head,pf(n);for(var a=n.firstChild;a;){var o=a.nextSibling,s=a.nodeName;a[yt]||s===`SCRIPT`||s===`STYLE`||s===`LINK`&&a.rel.toLowerCase()===`stylesheet`||n.removeChild(a),a=o}}else n===`body`&&pf(e.ownerDocument.body);n=i}while(n);Np(t)}function $d(e,t){var n=e;e=0;do{var r=n.nextSibling;if(n.nodeType===1?t?(n._stashedDisplay=n.style.display,n.style.display=`none`):(n.style.display=n._stashedDisplay||``,n.getAttribute(`style`)===``&&n.removeAttribute(`style`)):n.nodeType===3&&(t?(n._stashedText=n.nodeValue,n.nodeValue=``):n.nodeValue=n._stashedText||``),r&&r.nodeType===8)if(n=r.data,n===`/$`){if(e===0)break;e--}else n!==`$`&&n!==`$?`&&n!==`$~`&&n!==`$!`||e++;n=r}while(n)}function ef(e){var t=e.firstChild;for(t&&t.nodeType===10&&(t=t.nextSibling);t;){var n=t;switch(t=t.nextSibling,n.nodeName){case`HTML`:case`HEAD`:case`BODY`:ef(n),bt(n);continue;case`SCRIPT`:case`STYLE`:continue;case`LINK`:if(n.rel.toLowerCase()===`stylesheet`)continue}e.removeChild(n)}}function tf(e,t,n,r){for(;e.nodeType===1;){var i=n;if(e.nodeName.toLowerCase()!==t.toLowerCase()){if(!r&&(e.nodeName!==`INPUT`||e.type!==`hidden`))break}else if(!r)if(t===`input`&&e.type===`hidden`){var a=i.name==null?null:``+i.name;if(i.type===`hidden`&&e.getAttribute(`name`)===a)return e}else return e;else if(!e[yt])switch(t){case`meta`:if(!e.hasAttribute(`itemprop`))break;return e;case`link`:if(a=e.getAttribute(`rel`),a===`stylesheet`&&e.hasAttribute(`data-precedence`)||a!==i.rel||e.getAttribute(`href`)!==(i.href==null||i.href===``?null:i.href)||e.getAttribute(`crossorigin`)!==(i.crossOrigin==null?null:i.crossOrigin)||e.getAttribute(`title`)!==(i.title==null?null:i.title))break;return e;case`style`:if(e.hasAttribute(`data-precedence`))break;return e;case`script`:if(a=e.getAttribute(`src`),(a!==(i.src==null?null:i.src)||e.getAttribute(`type`)!==(i.type==null?null:i.type)||e.getAttribute(`crossorigin`)!==(i.crossOrigin==null?null:i.crossOrigin))&&a&&e.hasAttribute(`async`)&&!e.hasAttribute(`itemprop`))break;return e;default:return e}if(e=cf(e.nextSibling),e===null)break}return null}function nf(e,t,n){if(t===``)return null;for(;e.nodeType!==3;)if((e.nodeType!==1||e.nodeName!==`INPUT`||e.type!==`hidden`)&&!n||(e=cf(e.nextSibling),e===null))return null;return e}function rf(e,t){for(;e.nodeType!==8;)if((e.nodeType!==1||e.nodeName!==`INPUT`||e.type!==`hidden`)&&!t||(e=cf(e.nextSibling),e===null))return null;return e}function af(e){return e.data===`$?`||e.data===`$~`}function of(e){return e.data===`$!`||e.data===`$?`&&e.ownerDocument.readyState!==`loading`}function sf(e,t){var n=e.ownerDocument;if(e.data===`$~`)e._reactRetry=t;else if(e.data!==`$?`||n.readyState!==`loading`)t();else{var r=function(){t(),n.removeEventListener(`DOMContentLoaded`,r)};n.addEventListener(`DOMContentLoaded`,r),e._reactRetry=r}}function cf(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if(t=e.data,t===`$`||t===`$!`||t===`$?`||t===`$~`||t===`&`||t===`F!`||t===`F`)break;if(t===`/$`||t===`/&`)return null}}return e}var lf=null;function uf(e){e=e.nextSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n===`/$`||n===`/&`){if(t===0)return cf(e.nextSibling);t--}else n!==`$`&&n!==`$!`&&n!==`$?`&&n!==`$~`&&n!==`&`||t++}e=e.nextSibling}return null}function df(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n===`$`||n===`$!`||n===`$?`||n===`$~`||n===`&`){if(t===0)return e;t--}else n!==`/$`&&n!==`/&`||t++}e=e.previousSibling}return null}function ff(e,t,n){switch(t=Vd(n),e){case`html`:if(e=t.documentElement,!e)throw Error(i(452));return e;case`head`:if(e=t.head,!e)throw Error(i(453));return e;case`body`:if(e=t.body,!e)throw Error(i(454));return e;default:throw Error(i(451))}}function pf(e){for(var t=e.attributes;t.length;)e.removeAttributeNode(t[0]);bt(e)}var mf=new Map,hf=new Set;function gf(e){return typeof e.getRootNode==`function`?e.getRootNode():e.nodeType===9?e:e.ownerDocument}var _f=D.d;D.d={f:vf,r:yf,D:Sf,C:Cf,L:wf,m:Tf,X:Df,S:Ef,M:Of};function vf(){var e=_f.f(),t=Su();return e||t}function yf(e){var t=St(e);t!==null&&t.tag===5&&t.type===`form`?Os(t):_f.r(e)}var bf=typeof document>`u`?null:document;function xf(e,t,n){var r=bf;if(r&&typeof t==`string`&&t){var i=Ht(t);i=`link[rel="`+e+`"][href="`+i+`"]`,typeof n==`string`&&(i+=`[crossorigin="`+n+`"]`),hf.has(i)||(hf.add(i),e={rel:e,crossOrigin:n,href:t},r.querySelector(i)===null&&(t=r.createElement(`link`),Fd(t,`link`,e),wt(t),r.head.appendChild(t)))}}function Sf(e){_f.D(e),xf(`dns-prefetch`,e,null)}function Cf(e,t){_f.C(e,t),xf(`preconnect`,e,t)}function wf(e,t,n){_f.L(e,t,n);var r=bf;if(r&&e&&t){var i=`link[rel="preload"][as="`+Ht(t)+`"]`;t===`image`&&n&&n.imageSrcSet?(i+=`[imagesrcset="`+Ht(n.imageSrcSet)+`"]`,typeof n.imageSizes==`string`&&(i+=`[imagesizes="`+Ht(n.imageSizes)+`"]`)):i+=`[href="`+Ht(e)+`"]`;var a=i;switch(t){case`style`:a=Af(e);break;case`script`:a=Pf(e)}mf.has(a)||(e=f({rel:`preload`,href:t===`image`&&n&&n.imageSrcSet?void 0:e,as:t},n),mf.set(a,e),r.querySelector(i)!==null||t===`style`&&r.querySelector(jf(a))||t===`script`&&r.querySelector(Ff(a))||(t=r.createElement(`link`),Fd(t,`link`,e),wt(t),r.head.appendChild(t)))}}function Tf(e,t){_f.m(e,t);var n=bf;if(n&&e){var r=t&&typeof t.as==`string`?t.as:`script`,i=`link[rel="modulepreload"][as="`+Ht(r)+`"][href="`+Ht(e)+`"]`,a=i;switch(r){case`audioworklet`:case`paintworklet`:case`serviceworker`:case`sharedworker`:case`worker`:case`script`:a=Pf(e)}if(!mf.has(a)&&(e=f({rel:`modulepreload`,href:e},t),mf.set(a,e),n.querySelector(i)===null)){switch(r){case`audioworklet`:case`paintworklet`:case`serviceworker`:case`sharedworker`:case`worker`:case`script`:if(n.querySelector(Ff(a)))return}r=n.createElement(`link`),Fd(r,`link`,e),wt(r),n.head.appendChild(r)}}}function Ef(e,t,n){_f.S(e,t,n);var r=bf;if(r&&e){var i=Ct(r).hoistableStyles,a=Af(e);t||=`default`;var o=i.get(a);if(!o){var s={loading:0,preload:null};if(o=r.querySelector(jf(a)))s.loading=5;else{e=f({rel:`stylesheet`,href:e,"data-precedence":t},n),(n=mf.get(a))&&Rf(e,n);var c=o=r.createElement(`link`);wt(c),Fd(c,`link`,e),c._p=new Promise(function(e,t){c.onload=e,c.onerror=t}),c.addEventListener(`load`,function(){s.loading|=1}),c.addEventListener(`error`,function(){s.loading|=2}),s.loading|=4,Lf(o,t,r)}o={type:`stylesheet`,instance:o,count:1,state:s},i.set(a,o)}}}function Df(e,t){_f.X(e,t);var n=bf;if(n&&e){var r=Ct(n).hoistableScripts,i=Pf(e),a=r.get(i);a||(a=n.querySelector(Ff(i)),a||(e=f({src:e,async:!0},t),(t=mf.get(i))&&zf(e,t),a=n.createElement(`script`),wt(a),Fd(a,`link`,e),n.head.appendChild(a)),a={type:`script`,instance:a,count:1,state:null},r.set(i,a))}}function Of(e,t){_f.M(e,t);var n=bf;if(n&&e){var r=Ct(n).hoistableScripts,i=Pf(e),a=r.get(i);a||(a=n.querySelector(Ff(i)),a||(e=f({src:e,async:!0,type:`module`},t),(t=mf.get(i))&&zf(e,t),a=n.createElement(`script`),wt(a),Fd(a,`link`,e),n.head.appendChild(a)),a={type:`script`,instance:a,count:1,state:null},r.set(i,a))}}function kf(e,t,n,r){var a=(a=ge.current)?gf(a):null;if(!a)throw Error(i(446));switch(e){case`meta`:case`title`:return null;case`style`:return typeof n.precedence==`string`&&typeof n.href==`string`?(t=Af(n.href),n=Ct(a).hoistableStyles,r=n.get(t),r||(r={type:`style`,instance:null,count:0,state:null},n.set(t,r)),r):{type:`void`,instance:null,count:0,state:null};case`link`:if(n.rel===`stylesheet`&&typeof n.href==`string`&&typeof n.precedence==`string`){e=Af(n.href);var o=Ct(a).hoistableStyles,s=o.get(e);if(s||(a=a.ownerDocument||a,s={type:`stylesheet`,instance:null,count:0,state:{loading:0,preload:null}},o.set(e,s),(o=a.querySelector(jf(e)))&&!o._p&&(s.instance=o,s.state.loading=5),mf.has(e)||(n={rel:`preload`,as:`style`,href:n.href,crossOrigin:n.crossOrigin,integrity:n.integrity,media:n.media,hrefLang:n.hrefLang,referrerPolicy:n.referrerPolicy},mf.set(e,n),o||Nf(a,e,n,s.state))),t&&r===null)throw Error(i(528,``));return s}if(t&&r!==null)throw Error(i(529,``));return null;case`script`:return t=n.async,n=n.src,typeof n==`string`&&t&&typeof t!=`function`&&typeof t!=`symbol`?(t=Pf(n),n=Ct(a).hoistableScripts,r=n.get(t),r||(r={type:`script`,instance:null,count:0,state:null},n.set(t,r)),r):{type:`void`,instance:null,count:0,state:null};default:throw Error(i(444,e))}}function Af(e){return`href="`+Ht(e)+`"`}function jf(e){return`link[rel="stylesheet"][`+e+`]`}function Mf(e){return f({},e,{"data-precedence":e.precedence,precedence:null})}function Nf(e,t,n,r){e.querySelector(`link[rel="preload"][as="style"][`+t+`]`)?r.loading=1:(t=e.createElement(`link`),r.preload=t,t.addEventListener(`load`,function(){return r.loading|=1}),t.addEventListener(`error`,function(){return r.loading|=2}),Fd(t,`link`,n),wt(t),e.head.appendChild(t))}function Pf(e){return`[src="`+Ht(e)+`"]`}function Ff(e){return`script[async]`+e}function If(e,t,n){if(t.count++,t.instance===null)switch(t.type){case`style`:var r=e.querySelector(`style[data-href~="`+Ht(n.href)+`"]`);if(r)return t.instance=r,wt(r),r;var a=f({},n,{"data-href":n.href,"data-precedence":n.precedence,href:null,precedence:null});return r=(e.ownerDocument||e).createElement(`style`),wt(r),Fd(r,`style`,a),Lf(r,n.precedence,e),t.instance=r;case`stylesheet`:a=Af(n.href);var o=e.querySelector(jf(a));if(o)return t.state.loading|=4,t.instance=o,wt(o),o;r=Mf(n),(a=mf.get(a))&&Rf(r,a),o=(e.ownerDocument||e).createElement(`link`),wt(o);var s=o;return s._p=new Promise(function(e,t){s.onload=e,s.onerror=t}),Fd(o,`link`,r),t.state.loading|=4,Lf(o,n.precedence,e),t.instance=o;case`script`:return o=Pf(n.src),(a=e.querySelector(Ff(o)))?(t.instance=a,wt(a),a):(r=n,(a=mf.get(o))&&(r=f({},n),zf(r,a)),e=e.ownerDocument||e,a=e.createElement(`script`),wt(a),Fd(a,`link`,r),e.head.appendChild(a),t.instance=a);case`void`:return null;default:throw Error(i(443,t.type))}else t.type===`stylesheet`&&!(t.state.loading&4)&&(r=t.instance,t.state.loading|=4,Lf(r,n.precedence,e));return t.instance}function Lf(e,t,n){for(var r=n.querySelectorAll(`link[rel="stylesheet"][data-precedence],style[data-precedence]`),i=r.length?r[r.length-1]:null,a=i,o=0;o<r.length;o++){var s=r[o];if(s.dataset.precedence===t)a=s;else if(a!==i)break}a?a.parentNode.insertBefore(e,a.nextSibling):(t=n.nodeType===9?n.head:n,t.insertBefore(e,t.firstChild))}function Rf(e,t){e.crossOrigin??=t.crossOrigin,e.referrerPolicy??=t.referrerPolicy,e.title??=t.title}function zf(e,t){e.crossOrigin??=t.crossOrigin,e.referrerPolicy??=t.referrerPolicy,e.integrity??=t.integrity}var Bf=null;function Vf(e,t,n){if(Bf===null){var r=new Map,i=Bf=new Map;i.set(n,r)}else i=Bf,r=i.get(n),r||(r=new Map,i.set(n,r));if(r.has(e))return r;for(r.set(e,null),n=n.getElementsByTagName(e),i=0;i<n.length;i++){var a=n[i];if(!(a[yt]||a[j]||e===`link`&&a.getAttribute(`rel`)===`stylesheet`)&&a.namespaceURI!==`http://www.w3.org/2000/svg`){var o=a.getAttribute(t)||``;o=e+o;var s=r.get(o);s?s.push(a):r.set(o,[a])}}return r}function Hf(e,t,n){e=e.ownerDocument||e,e.head.insertBefore(n,t===`title`?e.querySelector(`head > title`):null)}function Uf(e,t,n){if(n===1||t.itemProp!=null)return!1;switch(e){case`meta`:case`title`:return!0;case`style`:if(typeof t.precedence!=`string`||typeof t.href!=`string`||t.href===``)break;return!0;case`link`:if(typeof t.rel!=`string`||typeof t.href!=`string`||t.href===``||t.onLoad||t.onError)break;switch(t.rel){case`stylesheet`:return e=t.disabled,typeof t.precedence==`string`&&e==null;default:return!0}case`script`:if(t.async&&typeof t.async!=`function`&&typeof t.async!=`symbol`&&!t.onLoad&&!t.onError&&t.src&&typeof t.src==`string`)return!0}return!1}function Wf(e){return!(e.type===`stylesheet`&&!(e.state.loading&3))}function Gf(e,t,n,r){if(n.type===`stylesheet`&&(typeof r.media!=`string`||!1!==matchMedia(r.media).matches)&&!(n.state.loading&4)){if(n.instance===null){var i=Af(r.href),a=t.querySelector(jf(i));if(a){t=a._p,typeof t==`object`&&t&&typeof t.then==`function`&&(e.count++,e=Jf.bind(e),t.then(e,e)),n.state.loading|=4,n.instance=a,wt(a);return}a=t.ownerDocument||t,r=Mf(r),(i=mf.get(i))&&Rf(r,i),a=a.createElement(`link`),wt(a);var o=a;o._p=new Promise(function(e,t){o.onload=e,o.onerror=t}),Fd(a,`link`,r),n.instance=a}e.stylesheets===null&&(e.stylesheets=new Map),e.stylesheets.set(n,t),(t=n.state.preload)&&!(n.state.loading&3)&&(e.count++,n=Jf.bind(e),t.addEventListener(`load`,n),t.addEventListener(`error`,n))}}var Kf=0;function qf(e,t){return e.stylesheets&&e.count===0&&Xf(e,e.stylesheets),0<e.count||0<e.imgCount?function(n){var r=setTimeout(function(){if(e.stylesheets&&Xf(e,e.stylesheets),e.unsuspend){var t=e.unsuspend;e.unsuspend=null,t()}},6e4+t);0<e.imgBytes&&Kf===0&&(Kf=62500*Rd());var i=setTimeout(function(){if(e.waitingForImages=!1,e.count===0&&(e.stylesheets&&Xf(e,e.stylesheets),e.unsuspend)){var t=e.unsuspend;e.unsuspend=null,t()}},(e.imgBytes>Kf?50:800)+t);return e.unsuspend=n,function(){e.unsuspend=null,clearTimeout(r),clearTimeout(i)}}:null}function Jf(){if(this.count--,this.count===0&&(this.imgCount===0||!this.waitingForImages)){if(this.stylesheets)Xf(this,this.stylesheets);else if(this.unsuspend){var e=this.unsuspend;this.unsuspend=null,e()}}}var Yf=null;function Xf(e,t){e.stylesheets=null,e.unsuspend!==null&&(e.count++,Yf=new Map,t.forEach(Zf,e),Yf=null,Jf.call(e))}function Zf(e,t){if(!(t.state.loading&4)){var n=Yf.get(e);if(n)var r=n.get(null);else{n=new Map,Yf.set(e,n);for(var i=e.querySelectorAll(`link[data-precedence],style[data-precedence]`),a=0;a<i.length;a++){var o=i[a];(o.nodeName===`LINK`||o.getAttribute(`media`)!==`not all`)&&(n.set(o.dataset.precedence,o),r=o)}r&&n.set(null,r)}i=t.instance,o=i.getAttribute(`data-precedence`),a=n.get(o)||r,a===r&&n.set(null,i),n.set(o,i),this.count++,r=Jf.bind(this),i.addEventListener(`load`,r),i.addEventListener(`error`,r),a?a.parentNode.insertBefore(i,a.nextSibling):(e=e.nodeType===9?e.head:e,e.insertBefore(i,e.firstChild)),t.state.loading|=4}}var Qf={$$typeof:C,Provider:null,Consumer:null,_currentValue:ue,_currentValue2:ue,_threadCount:0};function $f(e,t,n,r,i,a,o,s,c){this.tag=1,this.containerInfo=e,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=rt(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=rt(0),this.hiddenUpdates=rt(null),this.identifierPrefix=r,this.onUncaughtError=i,this.onCaughtError=a,this.onRecoverableError=o,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=c,this.incompleteTransitions=new Map}function ep(e,t,n,r,i,a,o,s,c,l,u,d){return e=new $f(e,t,n,o,c,l,u,d,s),t=1,!0===a&&(t|=24),a=di(3,null,null,t),e.current=a,a.stateNode=e,t=ua(),t.refCount++,e.pooledCache=t,t.refCount++,a.memoizedState={element:r,isDehydrated:n,cache:t},Ua(a),e}function tp(e){return e?(e=li,e):li}function np(e,t,n,r,i,a){i=tp(i),r.context===null?r.context=i:r.pendingContext=i,r=Ga(t),r.payload={element:n},a=a===void 0?null:a,a!==null&&(r.callback=a),n=Ka(e,r,t),n!==null&&(_u(n,e,t),qa(n,e,t))}function rp(e,t){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var n=e.retryLane;e.retryLane=n!==0&&n<t?n:t}}function ip(e,t){rp(e,t),(e=e.alternate)&&rp(e,t)}function ap(e){if(e.tag===13||e.tag===31){var t=oi(e,67108864);t!==null&&_u(t,e,67108864),ip(e,67108864)}}function op(e){if(e.tag===13||e.tag===31){var t=hu();t=lt(t);var n=oi(e,t);n!==null&&_u(n,e,t),ip(e,t)}}var sp=!0;function cp(e,t,n,r){var i=E.T;E.T=null;var a=D.p;try{D.p=2,up(e,t,n,r)}finally{D.p=a,E.T=i}}function lp(e,t,n,r){var i=E.T;E.T=null;var a=D.p;try{D.p=8,up(e,t,n,r)}finally{D.p=a,E.T=i}}function up(e,t,n,r){if(sp){var i=dp(r);if(i===null)Td(e,t,r,fp,n),Cp(e,r);else if(Tp(i,e,t,n,r))r.stopPropagation();else if(Cp(e,r),t&4&&-1<Sp.indexOf(e)){for(;i!==null;){var a=St(i);if(a!==null)switch(a.tag){case 3:if(a=a.stateNode,a.current.memoizedState.isDehydrated){var o=Qe(a.pendingLanes);if(o!==0){var s=a;for(s.pendingLanes|=2,s.entangledLanes|=2;o;){var c=1<<31-Ge(o);s.entanglements[1]|=c,o&=~c}id(a),!(W&6)&&(ru=Pe()+500,ad(0,!1))}}break;case 31:case 13:s=oi(a,2),s!==null&&_u(s,a,2),Su(),ip(a,2)}if(a=dp(r),a===null&&Td(e,t,r,fp,n),a===i)break;i=a}i!==null&&r.stopPropagation()}else Td(e,t,r,null,n)}}function dp(e){return e=on(e),pp(e)}var fp=null;function pp(e){if(fp=null,e=xt(e),e!==null){var t=o(e);if(t===null)e=null;else{var n=t.tag;if(n===13){if(e=s(t),e!==null)return e;e=null}else if(n===31){if(e=c(t),e!==null)return e;e=null}else if(n===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null)}}return fp=e,null}function mp(e){switch(e){case`beforetoggle`:case`cancel`:case`click`:case`close`:case`contextmenu`:case`copy`:case`cut`:case`auxclick`:case`dblclick`:case`dragend`:case`dragstart`:case`drop`:case`focusin`:case`focusout`:case`input`:case`invalid`:case`keydown`:case`keypress`:case`keyup`:case`mousedown`:case`mouseup`:case`paste`:case`pause`:case`play`:case`pointercancel`:case`pointerdown`:case`pointerup`:case`ratechange`:case`reset`:case`resize`:case`seeked`:case`submit`:case`toggle`:case`touchcancel`:case`touchend`:case`touchstart`:case`volumechange`:case`change`:case`selectionchange`:case`textInput`:case`compositionstart`:case`compositionend`:case`compositionupdate`:case`beforeblur`:case`afterblur`:case`beforeinput`:case`blur`:case`fullscreenchange`:case`focus`:case`hashchange`:case`popstate`:case`select`:case`selectstart`:return 2;case`drag`:case`dragenter`:case`dragexit`:case`dragleave`:case`dragover`:case`mousemove`:case`mouseout`:case`mouseover`:case`pointermove`:case`pointerout`:case`pointerover`:case`scroll`:case`touchmove`:case`wheel`:case`mouseenter`:case`mouseleave`:case`pointerenter`:case`pointerleave`:return 8;case`message`:switch(Fe()){case Ie:return 2;case Le:return 8;case Re:case ze:return 32;case Be:return 268435456;default:return 32}default:return 32}}var hp=!1,gp=null,_p=null,vp=null,yp=new Map,bp=new Map,xp=[],Sp=`mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset`.split(` `);function Cp(e,t){switch(e){case`focusin`:case`focusout`:gp=null;break;case`dragenter`:case`dragleave`:_p=null;break;case`mouseover`:case`mouseout`:vp=null;break;case`pointerover`:case`pointerout`:yp.delete(t.pointerId);break;case`gotpointercapture`:case`lostpointercapture`:bp.delete(t.pointerId)}}function wp(e,t,n,r,i,a){return e===null||e.nativeEvent!==a?(e={blockedOn:t,domEventName:n,eventSystemFlags:r,nativeEvent:a,targetContainers:[i]},t!==null&&(t=St(t),t!==null&&ap(t)),e):(e.eventSystemFlags|=r,t=e.targetContainers,i!==null&&t.indexOf(i)===-1&&t.push(i),e)}function Tp(e,t,n,r,i){switch(t){case`focusin`:return gp=wp(gp,e,t,n,r,i),!0;case`dragenter`:return _p=wp(_p,e,t,n,r,i),!0;case`mouseover`:return vp=wp(vp,e,t,n,r,i),!0;case`pointerover`:var a=i.pointerId;return yp.set(a,wp(yp.get(a)||null,e,t,n,r,i)),!0;case`gotpointercapture`:return a=i.pointerId,bp.set(a,wp(bp.get(a)||null,e,t,n,r,i)),!0}return!1}function Ep(e){var t=xt(e.target);if(t!==null){var n=o(t);if(n!==null){if(t=n.tag,t===13){if(t=s(n),t!==null){e.blockedOn=t,ft(e.priority,function(){op(n)});return}}else if(t===31){if(t=c(n),t!==null){e.blockedOn=t,ft(e.priority,function(){op(n)});return}}else if(t===3&&n.stateNode.current.memoizedState.isDehydrated){e.blockedOn=n.tag===3?n.stateNode.containerInfo:null;return}}}e.blockedOn=null}function Dp(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var n=dp(e.nativeEvent);if(n===null){n=e.nativeEvent;var r=new n.constructor(n.type,n);an=r,n.target.dispatchEvent(r),an=null}else return t=St(n),t!==null&&ap(t),e.blockedOn=n,!1;t.shift()}return!0}function Op(e,t,n){Dp(e)&&n.delete(t)}function kp(){hp=!1,gp!==null&&Dp(gp)&&(gp=null),_p!==null&&Dp(_p)&&(_p=null),vp!==null&&Dp(vp)&&(vp=null),yp.forEach(Op),bp.forEach(Op)}function Ap(e,n){e.blockedOn===n&&(e.blockedOn=null,hp||(hp=!0,t.unstable_scheduleCallback(t.unstable_NormalPriority,kp)))}var jp=null;function Mp(e){jp!==e&&(jp=e,t.unstable_scheduleCallback(t.unstable_NormalPriority,function(){jp===e&&(jp=null);for(var t=0;t<e.length;t+=3){var n=e[t],r=e[t+1],i=e[t+2];if(typeof r!=`function`){if(pp(r||n)===null)continue;break}var a=St(n);a!==null&&(e.splice(t,3),t-=3,Es(a,{pending:!0,data:i,method:n.method,action:r},r,i))}}))}function Np(e){function t(t){return Ap(t,e)}gp!==null&&Ap(gp,e),_p!==null&&Ap(_p,e),vp!==null&&Ap(vp,e),yp.forEach(t),bp.forEach(t);for(var n=0;n<xp.length;n++){var r=xp[n];r.blockedOn===e&&(r.blockedOn=null)}for(;0<xp.length&&(n=xp[0],n.blockedOn===null);)Ep(n),n.blockedOn===null&&xp.shift();if(n=(e.ownerDocument||e).$$reactFormReplay,n!=null)for(r=0;r<n.length;r+=3){var i=n[r],a=n[r+1],o=i[mt]||null;if(typeof a==`function`)o||Mp(n);else if(o){var s=null;if(a&&a.hasAttribute(`formAction`)){if(i=a,o=a[mt]||null)s=o.formAction;else if(pp(i)!==null)continue}else s=o.action;typeof s==`function`?n[r+1]=s:(n.splice(r,3),r-=3),Mp(n)}}}function Pp(){function e(e){e.canIntercept&&e.info===`react-transition`&&e.intercept({handler:function(){return new Promise(function(e){return i=e})},focusReset:`manual`,scroll:`manual`})}function t(){i!==null&&(i(),i=null),r||setTimeout(n,20)}function n(){if(!r&&!navigation.transition){var e=navigation.currentEntry;e&&e.url!=null&&navigation.navigate(e.url,{state:e.getState(),info:`react-transition`,history:`replace`})}}if(typeof navigation==`object`){var r=!1,i=null;return navigation.addEventListener(`navigate`,e),navigation.addEventListener(`navigatesuccess`,t),navigation.addEventListener(`navigateerror`,t),setTimeout(n,100),function(){r=!0,navigation.removeEventListener(`navigate`,e),navigation.removeEventListener(`navigatesuccess`,t),navigation.removeEventListener(`navigateerror`,t),i!==null&&(i(),i=null)}}}function Fp(e){this._internalRoot=e}Ip.prototype.render=Fp.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(i(409));var n=t.current;np(n,hu(),e,t,null,null)},Ip.prototype.unmount=Fp.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;np(e.current,2,null,e,null,null),Su(),t[ht]=null}};function Ip(e){this._internalRoot=e}Ip.prototype.unstable_scheduleHydration=function(e){if(e){var t=dt();e={blockedOn:null,target:e,priority:t};for(var n=0;n<xp.length&&t!==0&&t<xp[n].priority;n++);xp.splice(n,0,e),n===0&&Ep(e)}};var Lp=n.version;if(Lp!==`19.2.6`)throw Error(i(527,Lp,`19.2.6`));D.findDOMNode=function(e){var t=e._reactInternals;if(t===void 0)throw typeof e.render==`function`?Error(i(188)):(e=Object.keys(e).join(`,`),Error(i(268,e)));return e=u(t),e=e===null?null:d(e),e=e===null?null:e.stateNode,e};var Rp={bundleType:0,version:`19.2.6`,rendererPackageName:`react-dom`,currentDispatcherRef:E,reconcilerVersion:`19.2.6`};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<`u`){var zp=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!zp.isDisabled&&zp.supportsFiber)try{Ue=zp.inject(Rp),We=zp}catch{}}e.createRoot=function(e,t){if(!a(e))throw Error(i(299));var n=!1,r=``,o=Ys,s=Xs,c=Zs;return t!=null&&(!0===t.unstable_strictMode&&(n=!0),t.identifierPrefix!==void 0&&(r=t.identifierPrefix),t.onUncaughtError!==void 0&&(o=t.onUncaughtError),t.onCaughtError!==void 0&&(s=t.onCaughtError),t.onRecoverableError!==void 0&&(c=t.onRecoverableError)),t=ep(e,1,!1,null,null,n,r,null,o,s,c,Pp),e[ht]=t.current,Cd(e),new Fp(t)}})),y=s(((e,t)=>{function n(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>`u`||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!=`function`))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n)}catch(e){console.error(e)}}n(),t.exports=v()})),b=u(p(),1),x=y(),S=s((e=>{var t=Symbol.for(`react.transitional.element`),n=Symbol.for(`react.fragment`);function r(e,n,r){var i=null;if(r!==void 0&&(i=``+r),n.key!==void 0&&(i=``+n.key),`key`in n)for(var a in r={},n)a!==`key`&&(r[a]=n[a]);else r=n;return n=r.ref,{$$typeof:t,type:e,key:i,ref:n===void 0?null:n,props:r}}e.Fragment=n,e.jsx=r,e.jsxs=r})),C=s(((e,t)=>{t.exports=S()}))();
var ie=(0,b.createContext)({});function ae(e){let t=(0,b.useRef)(null);return t.current===null&&(t.current=e()),t.current}var oe=typeof window<`u`?b.useLayoutEffect:b.useEffect,se=(0,b.createContext)(null);function ce(e,t){e.indexOf(t)===-1&&e.push(t)}function le(e,t){let n=e.indexOf(t);n>-1&&e.splice(n,1)}var E=(e,t,n)=>n>t?t:n<e?e:n,D={},ue=e=>/^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e),de=e=>typeof e==`object`&&!!e,fe=e=>/^0[^.\s]+$/u.test(e);function pe(e){let t;return()=>(t===void 0&&(t=e()),t)}var O=e=>e,k=(...e)=>e.reduce((e,t)=>n=>t(e(n))),me=(e,t,n)=>{let r=t-e;return r?(n-e)/r:1},he=class{constructor(){this.subscriptions=[]}add(e){return ce(this.subscriptions,e),()=>le(this.subscriptions,e)}notify(e,t,n){let r=this.subscriptions.length;if(r)if(r===1)this.subscriptions[0](e,t,n);else for(let i=0;i<r;i++){let r=this.subscriptions[i];r&&r(e,t,n)}}getSize(){return this.subscriptions.length}clear(){this.subscriptions.length=0}},ge=e=>e*1e3,_e=e=>e/1e3,ve=(e,t)=>t?1e3/t*e:0,ye=(e,t,n)=>(((1-3*n+3*t)*e+(3*n-6*t))*e+3*t)*e,be=1e-7,xe=12;function Se(e,t,n,r,i){let a,o,s=0;do o=t+(n-t)/2,a=ye(o,r,i)-e,a>0?n=o:t=o;while(Math.abs(a)>be&&++s<xe);return o}function Ce(e,t,n,r){if(e===t&&n===r)return O;let i=t=>Se(t,0,1,e,n);return e=>e===0||e===1?e:ye(i(e),t,r)}var we=e=>t=>t<=.5?e(2*t)/2:(2-e(2*(1-t)))/2,Te=e=>t=>1-e(1-t),Ee=Ce(.33,1.53,.69,.99),De=Te(Ee),Oe=we(De),ke=e=>e>=1?1:(e*=2)<1?.5*De(e):.5*(2-2**(-10*(e-1))),Ae=e=>1-Math.sin(Math.acos(e)),je=Te(Ae),Me=we(Ae),Ne=Ce(.42,0,1,1),Pe=Ce(0,0,.58,1),Fe=Ce(.42,0,.58,1),Ie=e=>Array.isArray(e)&&typeof e[0]!=`number`,Le=e=>Array.isArray(e)&&typeof e[0]==`number`,Re={linear:O,easeIn:Ne,easeInOut:Fe,easeOut:Pe,circIn:Ae,circInOut:Me,circOut:je,backIn:De,backInOut:Oe,backOut:Ee,anticipate:ke},ze=e=>typeof e==`string`,Be=e=>{if(Le(e)){e.length;let[t,n,r,i]=e;return Ce(t,n,r,i)}else if(ze(e))return Re[e],`${e}`,Re[e];return e},Ve=[`setup`,`read`,`resolveKeyframes`,`preUpdate`,`update`,`preRender`,`render`,`postRender`];function He(e){let t=new Set,n=new Set,r=!1,i=!1,a=new WeakSet,o={delta:0,timestamp:0,isProcessing:!1};function s(t){a.has(t)&&(c.schedule(t),e()),t(o)}let c={schedule:(e,i=!1,o=!1)=>{let s=o&&r?t:n;return i&&a.add(e),s.add(e),e},cancel:e=>{n.delete(e),a.delete(e)},process:e=>{if(o=e,r){i=!0;return}r=!0;let a=t;t=n,n=a,t.forEach(s),t.clear(),r=!1,i&&(i=!1,c.process(e))}};return c}var Ue=40;function We(e,t){let n=!1,r=!0,i={delta:0,timestamp:0,isProcessing:!1},a=()=>n=!0,o=Ve.reduce((e,t)=>(e[t]=He(a),e),{}),{setup:s,read:c,resolveKeyframes:l,preUpdate:u,update:d,preRender:f,render:p,postRender:m}=o,h=()=>{let a=D.useManualTiming,o=a?i.timestamp:performance.now();n=!1,a||(i.delta=r?1e3/60:Math.max(Math.min(o-i.timestamp,Ue),1)),i.timestamp=o,i.isProcessing=!0,s.process(i),c.process(i),l.process(i),u.process(i),d.process(i),f.process(i),p.process(i),m.process(i),i.isProcessing=!1,n&&t&&(r=!1,e(h))},g=()=>{n=!0,r=!0,i.isProcessing||e(h)};return{schedule:Ve.reduce((e,t)=>{let r=o[t];return e[t]=(e,t=!1,i=!1)=>(n||g(),r.schedule(e,t,i)),e},{}),cancel:e=>{for(let t=0;t<Ve.length;t++)o[Ve[t]].cancel(e)},state:i,steps:o}}var{schedule:A,cancel:Ge,state:Ke,steps:qe}=We(typeof requestAnimationFrame<`u`?requestAnimationFrame:O,!0),Je;function Ye(){Je=void 0}var Xe={now:()=>(Je===void 0&&Xe.set(Ke.isProcessing||D.useManualTiming?Ke.timestamp:performance.now()),Je),set:e=>{Je=e,queueMicrotask(Ye)}},Ze=e=>t=>typeof t==`string`&&t.startsWith(e),Qe=Ze(`--`),$e=Ze(`var(--`),et=e=>$e(e)?tt.test(e.split(`/*`)[0].trim()):!1,tt=/var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;function nt(e){return typeof e==`string`?e.split(`/*`)[0].includes(`var(--`):!1}var rt={test:e=>typeof e==`number`,parse:parseFloat,transform:e=>e},it={...rt,transform:e=>E(0,1,e)},at={...rt,default:1},ot=e=>Math.round(e*1e5)/1e5,st=/-?(?:\d+(?:\.\d+)?|\.\d+)/gu;function ct(e){return e==null}var lt=/^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu,ut=(e,t)=>n=>!!(typeof n==`string`&&lt.test(n)&&n.startsWith(e)||t&&!ct(n)&&Object.prototype.hasOwnProperty.call(n,t)),dt=(e,t,n)=>r=>{if(typeof r!=`string`)return r;let[i,a,o,s]=r.match(st);return{[e]:parseFloat(i),[t]:parseFloat(a),[n]:parseFloat(o),alpha:s===void 0?1:parseFloat(s)}},ft=e=>E(0,255,e),pt={...rt,transform:e=>Math.round(ft(e))},j={test:ut(`rgb`,`red`),parse:dt(`red`,`green`,`blue`),transform:({red:e,green:t,blue:n,alpha:r=1})=>`rgba(`+pt.transform(e)+`, `+pt.transform(t)+`, `+pt.transform(n)+`, `+ot(it.transform(r))+`)`};function mt(e){let t=``,n=``,r=``,i=``;return e.length>5?(t=e.substring(1,3),n=e.substring(3,5),r=e.substring(5,7),i=e.substring(7,9)):(t=e.substring(1,2),n=e.substring(2,3),r=e.substring(3,4),i=e.substring(4,5),t+=t,n+=n,r+=r,i+=i),{red:parseInt(t,16),green:parseInt(n,16),blue:parseInt(r,16),alpha:i?parseInt(i,16)/255:1}}var ht={test:ut(`#`),parse:mt,transform:j.transform},gt=e=>({test:t=>typeof t==`string`&&t.endsWith(e)&&t.split(` `).length===1,parse:parseFloat,transform:t=>`${t}${e}`}),_t=gt(`deg`),vt=gt(`%`),M=gt(`px`),yt=gt(`vh`),bt=gt(`vw`),xt={...vt,parse:e=>vt.parse(e)/100,transform:e=>vt.transform(e*100)},St={test:ut(`hsl`,`hue`),parse:dt(`hue`,`saturation`,`lightness`),transform:({hue:e,saturation:t,lightness:n,alpha:r=1})=>`hsla(`+Math.round(e)+`, `+vt.transform(ot(t))+`, `+vt.transform(ot(n))+`, `+ot(it.transform(r))+`)`},N={test:e=>j.test(e)||ht.test(e)||St.test(e),parse:e=>j.test(e)?j.parse(e):St.test(e)?St.parse(e):ht.parse(e),transform:e=>typeof e==`string`?e:e.hasOwnProperty(`red`)?j.transform(e):St.transform(e),getAnimatableNone:e=>{let t=N.parse(e);return t.alpha=0,N.transform(t)}},Ct=/(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu;function wt(e){return isNaN(e)&&typeof e==`string`&&(e.match(st)?.length||0)+(e.match(Ct)?.length||0)>0}var Tt=`number`,Et=`color`,Dt=`var`,Ot=`var(`,kt="${}",At=/var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;function jt(e){let t=e.toString(),n=[],r={color:[],number:[],var:[]},i=[],a=0;return{values:n,split:t.replace(At,e=>(N.test(e)?(r.color.push(a),i.push(Et),n.push(N.parse(e))):e.startsWith(Ot)?(r.var.push(a),i.push(Dt),n.push(e)):(r.number.push(a),i.push(Tt),n.push(parseFloat(e))),++a,kt)).split(kt),indexes:r,types:i}}function Mt(e){return jt(e).values}function Nt({split:e,types:t}){let n=e.length;return r=>{let i=``;for(let a=0;a<n;a++)if(i+=e[a],r[a]!==void 0){let e=t[a];e===Tt?i+=ot(r[a]):e===Et?i+=N.transform(r[a]):i+=r[a]}return i}}function Pt(e){return Nt(jt(e))}var Ft=e=>typeof e==`number`?0:N.test(e)?N.getAnimatableNone(e):e,It=(e,t)=>typeof e==`number`?t?.trim().endsWith(`/`)?e:0:Ft(e);function Lt(e){let t=jt(e);return Nt(t)(t.values.map((e,n)=>It(e,t.split[n])))}var Rt={test:wt,parse:Mt,createTransformer:Pt,getAnimatableNone:Lt};function zt(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*(2/3-n)*6:e}function Bt({hue:e,saturation:t,lightness:n,alpha:r}){e/=360,t/=100,n/=100;let i=0,a=0,o=0;if(!t)i=a=o=n;else{let r=n<.5?n*(1+t):n+t-n*t,s=2*n-r;i=zt(s,r,e+1/3),a=zt(s,r,e),o=zt(s,r,e-1/3)}return{red:Math.round(i*255),green:Math.round(a*255),blue:Math.round(o*255),alpha:r}}function Vt(e,t){return n=>n>0?t:e}var P=(e,t,n)=>e+(t-e)*n,Ht=(e,t,n)=>{let r=e*e,i=n*(t*t-r)+r;return i<0?0:Math.sqrt(i)},Ut=[ht,j,St],Wt=e=>Ut.find(t=>t.test(e));function Gt(e){let t=Wt(e);if(`${e}`,!t)return!1;let n=t.parse(e);return t===St&&(n=Bt(n)),n}var Kt=(e,t)=>{let n=Gt(e),r=Gt(t);if(!n||!r)return Vt(e,t);let i={...n};return e=>(i.red=Ht(n.red,r.red,e),i.green=Ht(n.green,r.green,e),i.blue=Ht(n.blue,r.blue,e),i.alpha=P(n.alpha,r.alpha,e),j.transform(i))},qt=new Set([`none`,`hidden`]);function Jt(e,t){return qt.has(e)?n=>n<=0?e:t:n=>n>=1?t:e}function Yt(e,t){return n=>P(e,t,n)}function Xt(e){return typeof e==`number`?Yt:typeof e==`string`?et(e)?Vt:N.test(e)?Kt:en:Array.isArray(e)?Zt:typeof e==`object`?N.test(e)?Kt:Qt:Vt}function Zt(e,t){let n=[...e],r=n.length,i=e.map((e,n)=>Xt(e)(e,t[n]));return e=>{for(let t=0;t<r;t++)n[t]=i[t](e);return n}}function Qt(e,t){let n={...e,...t},r={};for(let i in n)e[i]!==void 0&&t[i]!==void 0&&(r[i]=Xt(e[i])(e[i],t[i]));return e=>{for(let t in r)n[t]=r[t](e);return n}}function $t(e,t){let n=[],r={color:0,var:0,number:0};for(let i=0;i<t.values.length;i++){let a=t.types[i],o=e.indexes[a][r[a]];n[i]=e.values[o]??0,r[a]++}return n}var en=(e,t)=>{let n=Rt.createTransformer(t),r=jt(e),i=jt(t);return r.indexes.var.length===i.indexes.var.length&&r.indexes.color.length===i.indexes.color.length&&r.indexes.number.length>=i.indexes.number.length?qt.has(e)&&!i.values.length||qt.has(t)&&!r.values.length?Jt(e,t):k(Zt($t(r,i),i.values),n):(`${e}${t}`,Vt(e,t))};function tn(e,t,n){return typeof e==`number`&&typeof t==`number`&&typeof n==`number`?P(e,t,n):Xt(e)(e,t)}var nn=e=>{let t=({timestamp:t})=>e(t);return{start:(e=!0)=>A.update(t,e),stop:()=>Ge(t),now:()=>Ke.isProcessing?Ke.timestamp:Xe.now()}},rn=(e,t,n=10)=>{let r=``,i=Math.max(Math.round(t/n),2);for(let t=0;t<i;t++)r+=Math.round(e(t/(i-1))*1e4)/1e4+`, `;return`linear(${r.substring(0,r.length-2)})`},an=2e4;function on(e){let t=0,n=e.next(t);for(;!n.done&&t<2e4;)t+=50,n=e.next(t);return t>=2e4?1/0:t}function sn(e,t=100,n){let r=n({...e,keyframes:[0,t]}),i=Math.min(on(r),an);return{type:`keyframes`,ease:e=>r.next(i*e).value/t,duration:_e(i)}}var F={stiffness:100,damping:10,mass:1,velocity:0,duration:800,bounce:.3,visualDuration:.3,restSpeed:{granular:.01,default:2},restDelta:{granular:.005,default:.5},minDuration:.01,maxDuration:10,minDamping:.05,maxDamping:1};function cn(e,t){return e*Math.sqrt(1-t*t)}var ln=12;function un(e,t,n){let r=n;for(let n=1;n<ln;n++)r-=e(r)/t(r);return r}var dn=.001;function fn({duration:e=F.duration,bounce:t=F.bounce,velocity:n=F.velocity,mass:r=F.mass}){let i,a;F.maxDuration;let o=1-t;o=E(F.minDamping,F.maxDamping,o),e=E(F.minDuration,F.maxDuration,_e(e)),o<1?(i=t=>{let r=t*o,i=r*e,a=r-n,s=cn(t,o),c=Math.exp(-i);return dn-a/s*c},a=t=>{let r=t*o*e,a=r*n+n,s=o**2*t**2*e,c=Math.exp(-r),l=cn(t**2,o);return(-i(t)+dn>0?-1:1)*((a-s)*c)/l}):(i=t=>{let r=Math.exp(-t*e),i=(t-n)*e+1;return-dn+r*i},a=t=>Math.exp(-t*e)*((n-t)*(e*e)));let s=5/e,c=un(i,a,s);if(e=ge(e),isNaN(c))return{stiffness:F.stiffness,damping:F.damping,duration:e};{let t=c**2*r;return{stiffness:t,damping:o*2*Math.sqrt(r*t),duration:e}}}var pn=[`duration`,`bounce`],mn=[`stiffness`,`damping`,`mass`];function hn(e,t){return t.some(t=>e[t]!==void 0)}function gn(e){let t={velocity:F.velocity,stiffness:F.stiffness,damping:F.damping,mass:F.mass,isResolvedFromDuration:!1,...e};if(!hn(e,mn)&&hn(e,pn))if(t.velocity=0,e.visualDuration){let n=e.visualDuration,r=2*Math.PI/(n*1.2),i=r*r,a=2*E(.05,1,1-(e.bounce||0))*Math.sqrt(i);t={...t,mass:F.mass,stiffness:i,damping:a}}else{let n=fn({...e,velocity:0});t={...t,...n,mass:F.mass},t.isResolvedFromDuration=!0}return t}function _n(e=F.visualDuration,t=F.bounce){let n=typeof e==`object`?e:{visualDuration:e,keyframes:[0,1],bounce:t},{restSpeed:r,restDelta:i}=n,a=n.keyframes[0],o=n.keyframes[n.keyframes.length-1],s={done:!1,value:a},{stiffness:c,damping:l,mass:u,duration:d,velocity:f,isResolvedFromDuration:p}=gn({...n,velocity:-_e(n.velocity||0)}),m=f||0,h=l/(2*Math.sqrt(c*u)),g=o-a,_=_e(Math.sqrt(c/u)),v=Math.abs(g)<5;r||=v?F.restSpeed.granular:F.restSpeed.default,i||=v?F.restDelta.granular:F.restDelta.default;let y,b,x,S,C,w;if(h<1)x=cn(_,h),S=(m+h*_*g)/x,y=e=>o-Math.exp(-h*_*e)*(S*Math.sin(x*e)+g*Math.cos(x*e)),C=h*_*S+g*x,w=h*_*g-S*x,b=e=>Math.exp(-h*_*e)*(C*Math.sin(x*e)+w*Math.cos(x*e));else if(h===1){y=e=>o-Math.exp(-_*e)*(g+(m+_*g)*e);let e=m+_*g;b=t=>Math.exp(-_*t)*(_*e*t-m)}else{let e=_*Math.sqrt(h*h-1);y=t=>{let n=Math.exp(-h*_*t),r=Math.min(e*t,300);return o-n*((m+h*_*g)*Math.sinh(r)+e*g*Math.cosh(r))/e};let t=(m+h*_*g)/e,n=h*_*t-g*e,r=h*_*g-t*e;b=t=>{let i=Math.exp(-h*_*t),a=Math.min(e*t,300);return i*(n*Math.sinh(a)+r*Math.cosh(a))}}let ee={calculatedDuration:p&&d||null,velocity:e=>ge(b(e)),next:e=>{if(!p&&h<1){let t=Math.exp(-h*_*e),n=Math.sin(x*e),a=Math.cos(x*e),c=o-t*(S*n+g*a),l=ge(t*(C*n+w*a));return s.done=Math.abs(l)<=r&&Math.abs(o-c)<=i,s.value=s.done?o:c,s}let t=y(e);if(p)s.done=e>=d;else{let n=ge(b(e));s.done=Math.abs(n)<=r&&Math.abs(o-t)<=i}return s.value=s.done?o:t,s},toString:()=>{let e=Math.min(on(ee),an),t=rn(t=>ee.next(e*t).value,e,30);return e+`ms `+t},toTransition:()=>{}};return ee}_n.applyToOptions=e=>{let t=sn(e,100,_n);return e.ease=t.ease,e.duration=ge(t.duration),e.type=`keyframes`,e};var vn=5;function yn(e,t,n){let r=Math.max(t-vn,0);return ve(n-e(r),t-r)}function bn({keyframes:e,velocity:t=0,power:n=.8,timeConstant:r=325,bounceDamping:i=10,bounceStiffness:a=500,modifyTarget:o,min:s,max:c,restDelta:l=.5,restSpeed:u}){let d=e[0],f={done:!1,value:d},p=e=>s!==void 0&&e<s||c!==void 0&&e>c,m=e=>s===void 0?c:c===void 0||Math.abs(s-e)<Math.abs(c-e)?s:c,h=n*t,g=d+h,_=o===void 0?g:o(g);_!==g&&(h=_-d);let v=e=>-h*Math.exp(-e/r),y=e=>_+v(e),b=e=>{let t=v(e),n=y(e);f.done=Math.abs(t)<=l,f.value=f.done?_:n},x,S,C=e=>{p(f.value)&&(x=e,S=_n({keyframes:[f.value,m(f.value)],velocity:yn(y,e,f.value),damping:i,stiffness:a,restDelta:l,restSpeed:u}))};return C(0),{calculatedDuration:null,next:e=>{let t=!1;return!S&&x===void 0&&(t=!0,b(e),C(e)),x!==void 0&&e>=x?S.next(e-x):(!t&&b(e),f)}}}function xn(e,t,n){let r=[],i=n||D.mix||tn,a=e.length-1;for(let n=0;n<a;n++){let a=i(e[n],e[n+1]);t&&(a=k(Array.isArray(t)?t[n]||O:t,a)),r.push(a)}return r}function Sn(e,t,{clamp:n=!0,ease:r,mixer:i}={}){let a=e.length;if(t.length,a===1)return()=>t[0];if(a===2&&t[0]===t[1])return()=>t[1];let o=e[0]===e[1];e[0]>e[a-1]&&(e=[...e].reverse(),t=[...t].reverse());let s=xn(t,r,i),c=s.length,l=n=>{if(o&&n<e[0])return t[0];let r=0;if(c>1)for(;r<e.length-2&&!(n<e[r+1]);r++);let i=me(e[r],e[r+1],n);return s[r](i)};return n?t=>l(E(e[0],e[a-1],t)):l}function Cn(e,t){let n=e[e.length-1];for(let r=1;r<=t;r++){let i=me(0,t,r);e.push(P(n,1,i))}}function wn(e){let t=[0];return Cn(t,e.length-1),t}function Tn(e,t){return e.map(e=>e*t)}function En(e,t){return e.map(()=>t||Fe).splice(0,e.length-1)}function Dn({duration:e=300,keyframes:t,times:n,ease:r=`easeInOut`}){let i=Ie(r)?r.map(Be):Be(r),a={done:!1,value:t[0]},o=Sn(Tn(n&&n.length===t.length?n:wn(t),e),t,{ease:Array.isArray(i)?i:En(t,i)});return{calculatedDuration:e,next:t=>(a.value=o(t),a.done=t>=e,a)}}var On=e=>e!==null;function kn(e,{repeat:t,repeatType:n=`loop`},r,i=1){let a=e.filter(On),o=i<0||t&&n!==`loop`&&t%2==1?0:a.length-1;return!o||r===void 0?a[o]:r}var An={decay:bn,inertia:bn,tween:Dn,keyframes:Dn,spring:_n};function jn(e){typeof e.type==`string`&&(e.type=An[e.type])}var Mn=class{constructor(){this.updateFinished()}get finished(){return this._finished}updateFinished(){this._finished=new Promise(e=>{this.resolve=e})}notifyFinished(){this.resolve()}then(e,t){return this.finished.then(e,t)}},Nn=e=>e/100,Pn=class extends Mn{constructor(e){super(),this.state=`idle`,this.startTime=null,this.isStopped=!1,this.currentTime=0,this.holdTime=null,this.playbackSpeed=1,this.delayState={done:!1,value:void 0},this.stop=()=>{let{motionValue:e}=this.options;e&&e.updatedAt!==Xe.now()&&this.tick(Xe.now()),this.isStopped=!0,this.state!==`idle`&&(this.teardown(),this.options.onStop?.())},this.options=e,this.initAnimation(),this.play(),e.autoplay===!1&&this.pause()}initAnimation(){let{options:e}=this;jn(e);let{type:t=Dn,repeat:n=0,repeatDelay:r=0,repeatType:i,velocity:a=0}=e,{keyframes:o}=e,s=t||Dn;s!==Dn&&typeof o[0]!=`number`&&(this.mixKeyframes=k(Nn,tn(o[0],o[1])),o=[0,100]);let c=s({...e,keyframes:o});i===`mirror`&&(this.mirroredGenerator=s({...e,keyframes:[...o].reverse(),velocity:-a})),c.calculatedDuration===null&&(c.calculatedDuration=on(c));let{calculatedDuration:l}=c;this.calculatedDuration=l,this.resolvedDuration=l+r,this.totalDuration=this.resolvedDuration*(n+1)-r,this.generator=c}updateTime(e){let t=Math.round(e-this.startTime)*this.playbackSpeed;this.holdTime===null?this.currentTime=t:this.currentTime=this.holdTime}tick(e,t=!1){let{generator:n,totalDuration:r,mixKeyframes:i,mirroredGenerator:a,resolvedDuration:o,calculatedDuration:s}=this;if(this.startTime===null)return n.next(0);let{delay:c=0,keyframes:l,repeat:u,repeatType:d,repeatDelay:f,type:p,onUpdate:m,finalKeyframe:h}=this.options;this.speed>0?this.startTime=Math.min(this.startTime,e):this.speed<0&&(this.startTime=Math.min(e-r/this.speed,this.startTime)),t?this.currentTime=e:this.updateTime(e);let g=this.currentTime-c*(this.playbackSpeed>=0?1:-1),_=this.playbackSpeed>=0?g<0:g>r;this.currentTime=Math.max(g,0),this.state===`finished`&&this.holdTime===null&&(this.currentTime=r);let v=this.currentTime,y=n;if(u){let e=Math.min(this.currentTime,r)/o,t=Math.floor(e),n=e%1;!n&&e>=1&&(n=1),n===1&&t--,t=Math.min(t,u+1),t%2&&(d===`reverse`?(n=1-n,f&&(n-=f/o)):d===`mirror`&&(y=a)),v=E(0,1,n)*o}let b;_?(this.delayState.value=l[0],b=this.delayState):b=y.next(v),i&&!_&&(b.value=i(b.value));let{done:x}=b;!_&&s!==null&&(x=this.playbackSpeed>=0?this.currentTime>=r:this.currentTime<=0);let S=this.holdTime===null&&(this.state===`finished`||this.state===`running`&&x);return S&&p!==bn&&(b.value=kn(l,this.options,h,this.speed)),m&&m(b.value),S&&this.finish(),b}then(e,t){return this.finished.then(e,t)}get duration(){return _e(this.calculatedDuration)}get iterationDuration(){let{delay:e=0}=this.options||{};return this.duration+_e(e)}get time(){return _e(this.currentTime)}set time(e){e=ge(e),this.currentTime=e,this.startTime===null||this.holdTime!==null||this.playbackSpeed===0?this.holdTime=e:this.driver&&(this.startTime=this.driver.now()-e/this.playbackSpeed),this.driver?this.driver.start(!1):(this.startTime=0,this.state=`paused`,this.holdTime=e,this.tick(e))}getGeneratorVelocity(){let e=this.currentTime;if(e<=0)return this.options.velocity||0;if(this.generator.velocity)return this.generator.velocity(e);let t=this.generator.next(e).value;return yn(e=>this.generator.next(e).value,e,t)}get speed(){return this.playbackSpeed}set speed(e){let t=this.playbackSpeed!==e;t&&this.driver&&this.updateTime(Xe.now()),this.playbackSpeed=e,t&&this.driver&&(this.time=_e(this.currentTime))}play(){if(this.isStopped)return;let{driver:e=nn,startTime:t}=this.options;this.driver||=e(e=>this.tick(e)),this.options.onPlay?.();let n=this.driver.now();this.state===`finished`?(this.updateFinished(),this.startTime=n):this.holdTime===null?this.startTime||=t??n:this.startTime=n-this.holdTime,this.state===`finished`&&this.speed<0&&(this.startTime+=this.calculatedDuration),this.holdTime=null,this.state=`running`,this.driver.start()}pause(){this.state=`paused`,this.updateTime(Xe.now()),this.holdTime=this.currentTime}complete(){this.state!==`running`&&this.play(),this.state=`finished`,this.holdTime=null}finish(){this.notifyFinished(),this.teardown(),this.state=`finished`,this.options.onComplete?.()}cancel(){this.holdTime=null,this.startTime=0,this.tick(0),this.teardown(),this.options.onCancel?.()}teardown(){this.state=`idle`,this.stopDriver(),this.startTime=this.holdTime=null}stopDriver(){this.driver&&=(this.driver.stop(),void 0)}sample(e){return this.startTime=0,this.tick(e,!0)}attachTimeline(e){return this.options.allowFlatten&&(this.options.type=`keyframes`,this.options.ease=`linear`,this.initAnimation()),this.driver?.stop(),e.observe(this)}};function Fn(e){for(let t=1;t<e.length;t++)e[t]??(e[t]=e[t-1])}var In=e=>e*180/Math.PI,Ln=e=>zn(In(Math.atan2(e[1],e[0]))),Rn={x:4,y:5,translateX:4,translateY:5,scaleX:0,scaleY:3,scale:e=>(Math.abs(e[0])+Math.abs(e[3]))/2,rotate:Ln,rotateZ:Ln,skewX:e=>In(Math.atan(e[1])),skewY:e=>In(Math.atan(e[2])),skew:e=>(Math.abs(e[1])+Math.abs(e[2]))/2},zn=e=>(e%=360,e<0&&(e+=360),e),Bn=Ln,Vn=e=>Math.sqrt(e[0]*e[0]+e[1]*e[1]),Hn=e=>Math.sqrt(e[4]*e[4]+e[5]*e[5]),Un={x:12,y:13,z:14,translateX:12,translateY:13,translateZ:14,scaleX:Vn,scaleY:Hn,scale:e=>(Vn(e)+Hn(e))/2,rotateX:e=>zn(In(Math.atan2(e[6],e[5]))),rotateY:e=>zn(In(Math.atan2(-e[2],e[0]))),rotateZ:Bn,rotate:Bn,skewX:e=>In(Math.atan(e[4])),skewY:e=>In(Math.atan(e[1])),skew:e=>(Math.abs(e[1])+Math.abs(e[4]))/2};function Wn(e){return+!!e.includes(`scale`)}function Gn(e,t){if(!e||e===`none`)return Wn(t);let n=e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u),r,i;if(n)r=Un,i=n;else{let t=e.match(/^matrix\(([-\d.e\s,]+)\)$/u);r=Rn,i=t}if(!i)return Wn(t);let a=r[t],o=i[1].split(`,`).map(qn);return typeof a==`function`?a(o):o[a]}var Kn=(e,t)=>{let{transform:n=`none`}=getComputedStyle(e);return Gn(n,t)};function qn(e){return parseFloat(e.trim())}var Jn=[`transformPerspective`,`x`,`y`,`z`,`translateX`,`translateY`,`translateZ`,`scale`,`scaleX`,`scaleY`,`rotate`,`rotateX`,`rotateY`,`rotateZ`,`skew`,`skewX`,`skewY`],Yn=new Set([...Jn,`pathRotation`]),Xn=e=>e===rt||e===M,Zn=new Set([`x`,`y`,`z`]),Qn=Jn.filter(e=>!Zn.has(e));function $n(e){let t=[];return Qn.forEach(n=>{let r=e.getValue(n);r!==void 0&&(t.push([n,r.get()]),r.set(+!!n.startsWith(`scale`)))}),t}var er={width:({x:e},{paddingLeft:t=`0`,paddingRight:n=`0`,boxSizing:r})=>{let i=e.max-e.min;return r===`border-box`?i:i-parseFloat(t)-parseFloat(n)},height:({y:e},{paddingTop:t=`0`,paddingBottom:n=`0`,boxSizing:r})=>{let i=e.max-e.min;return r===`border-box`?i:i-parseFloat(t)-parseFloat(n)},top:(e,{top:t})=>parseFloat(t),left:(e,{left:t})=>parseFloat(t),bottom:({y:e},{top:t})=>parseFloat(t)+(e.max-e.min),right:({x:e},{left:t})=>parseFloat(t)+(e.max-e.min),x:(e,{transform:t})=>Gn(t,`x`),y:(e,{transform:t})=>Gn(t,`y`)};er.translateX=er.x,er.translateY=er.y;var tr=new Set,nr=!1,rr=!1,ir=!1;function ar(){if(rr){let e=Array.from(tr).filter(e=>e.needsMeasurement),t=new Set(e.map(e=>e.element)),n=new Map;t.forEach(e=>{let t=$n(e);t.length&&(n.set(e,t),e.render())}),e.forEach(e=>e.measureInitialState()),t.forEach(e=>{e.render();let t=n.get(e);t&&t.forEach(([t,n])=>{e.getValue(t)?.set(n)})}),e.forEach(e=>e.measureEndState()),e.forEach(e=>{e.suspendedScrollY!==void 0&&window.scrollTo(0,e.suspendedScrollY)})}rr=!1,nr=!1,tr.forEach(e=>e.complete(ir)),tr.clear()}function or(){tr.forEach(e=>{e.readKeyframes(),e.needsMeasurement&&(rr=!0)})}function sr(){ir=!0,or(),ar(),ir=!1}var cr=class{constructor(e,t,n,r,i,a=!1){this.state=`pending`,this.isAsync=!1,this.needsMeasurement=!1,this.unresolvedKeyframes=[...e],this.onComplete=t,this.name=n,this.motionValue=r,this.element=i,this.isAsync=a}scheduleResolve(){this.state=`scheduled`,this.isAsync?(tr.add(this),nr||(nr=!0,A.read(or),A.resolveKeyframes(ar))):(this.readKeyframes(),this.complete())}readKeyframes(){let{unresolvedKeyframes:e,name:t,element:n,motionValue:r}=this;if(e[0]===null){let i=r?.get(),a=e[e.length-1];if(i!==void 0)e[0]=i;else if(n&&t){let r=n.readValue(t,a);r!=null&&(e[0]=r)}e[0]===void 0&&(e[0]=a),r&&i===void 0&&r.set(e[0])}Fn(e)}setFinalKeyframe(){}measureInitialState(){}renderEndStyles(){}measureEndState(){}complete(e=!1){this.state=`complete`,this.onComplete(this.unresolvedKeyframes,this.finalKeyframe,e),tr.delete(this)}cancel(){this.state===`scheduled`&&(tr.delete(this),this.state=`pending`)}resume(){this.state===`pending`&&this.scheduleResolve()}},lr=e=>e.startsWith(`--`);function ur(e,t,n){lr(t)?e.style.setProperty(t,n):e.style[t]=n}var dr={};function fr(e,t){let n=pe(e);return()=>dr[t]??n()}var pr=fr(()=>window.ScrollTimeline!==void 0,`scrollTimeline`),mr=fr(()=>{try{document.createElement(`div`).animate({opacity:0},{easing:`linear(0, 1)`})}catch{return!1}return!0},`linearEasing`),hr=([e,t,n,r])=>`cubic-bezier(${e}, ${t}, ${n}, ${r})`,gr={linear:`linear`,ease:`ease`,easeIn:`ease-in`,easeOut:`ease-out`,easeInOut:`ease-in-out`,circIn:hr([0,.65,.55,1]),circOut:hr([.55,0,1,.45]),backIn:hr([.31,.01,.66,-.59]),backOut:hr([.33,1.53,.69,.99])};function _r(e,t){if(e)return typeof e==`function`?mr()?rn(e,t):`ease-out`:Le(e)?hr(e):Array.isArray(e)?e.map(e=>_r(e,t)||gr.easeOut):gr[e]}function vr(e,t,n,{delay:r=0,duration:i=300,repeat:a=0,repeatType:o=`loop`,ease:s=`easeOut`,times:c}={},l=void 0){let u={[t]:n};c&&(u.offset=c);let d=_r(s,i);Array.isArray(d)&&(u.easing=d);let f={delay:r,duration:i,easing:Array.isArray(d)?`linear`:d,fill:`both`,iterations:a+1,direction:o===`reverse`?`alternate`:`normal`};return l&&(f.pseudoElement=l),e.animate(u,f)}function yr(e){return typeof e==`function`&&`applyToOptions`in e}function br({type:e,...t}){return yr(e)&&mr()?e.applyToOptions(t):(t.duration??=300,t.ease??=`easeOut`,t)}var xr=class extends Mn{constructor(e){if(super(),this.finishedTime=null,this.isStopped=!1,this.manualStartTime=null,!e)return;let{element:t,name:n,keyframes:r,pseudoElement:i,allowFlatten:a=!1,finalKeyframe:o,onComplete:s}=e;this.isPseudoElement=!!i,this.allowFlatten=a,this.options=e,e.type;let c=br(e);this.animation=vr(t,n,r,c,i),c.autoplay===!1&&this.animation.pause(),this.animation.onfinish=()=>{if(this.finishedTime=this.time,!i){let e=kn(r,this.options,o,this.speed);this.updateMotionValue&&this.updateMotionValue(e),ur(t,n,e),this.animation.cancel()}s?.(),this.notifyFinished()}}play(){this.isStopped||(this.manualStartTime=null,this.animation.play(),this.state===`finished`&&this.updateFinished())}pause(){this.animation.pause()}complete(){this.animation.finish?.()}cancel(){try{this.animation.cancel()}catch{}}stop(){if(this.isStopped)return;this.isStopped=!0;let{state:e}=this;e===`idle`||e===`finished`||(this.updateMotionValue?this.updateMotionValue():this.commitStyles(),this.isPseudoElement||this.cancel())}commitStyles(){let e=this.options?.element;!this.isPseudoElement&&e?.isConnected&&this.animation.commitStyles?.()}get duration(){let e=this.animation.effect?.getComputedTiming?.().duration||0;return _e(Number(e))}get iterationDuration(){let{delay:e=0}=this.options||{};return this.duration+_e(e)}get time(){return _e(Number(this.animation.currentTime)||0)}set time(e){let t=this.finishedTime!==null;this.manualStartTime=null,this.finishedTime=null,this.animation.currentTime=ge(e),t&&this.animation.pause()}get speed(){return this.animation.playbackRate}set speed(e){e<0&&(this.finishedTime=null),this.animation.playbackRate=e}get state(){return this.finishedTime===null?this.animation.playState:`finished`}get startTime(){return this.manualStartTime??Number(this.animation.startTime)}set startTime(e){this.manualStartTime=this.animation.startTime=e}attachTimeline({timeline:e,rangeStart:t,rangeEnd:n,observe:r}){return this.allowFlatten&&this.animation.effect?.updateTiming({easing:`linear`}),this.animation.onfinish=null,e&&pr()?(this.animation.timeline=e,t&&(this.animation.rangeStart=t),n&&(this.animation.rangeEnd=n),O):r(this)}},Sr={anticipate:ke,backInOut:Oe,circInOut:Me};function Cr(e){return e in Sr}function wr(e){typeof e.ease==`string`&&Cr(e.ease)&&(e.ease=Sr[e.ease])}var Tr=10,Er=class extends xr{constructor(e){wr(e),jn(e),super(e),e.startTime!==void 0&&e.autoplay!==!1&&(this.startTime=e.startTime),this.options=e}updateMotionValue(e){let{motionValue:t,onUpdate:n,onComplete:r,element:i,...a}=this.options;if(!t)return;if(e!==void 0){t.set(e);return}let o=new Pn({...a,autoplay:!1}),s=Math.max(Tr,Xe.now()-this.startTime),c=E(0,Tr,s-Tr),l=o.sample(s).value,{name:u}=this.options;i&&u&&ur(i,u,l),t.setWithVelocity(o.sample(Math.max(0,s-c)).value,l,c),o.stop()}},Dr=(e,t)=>t===`zIndex`?!1:!!(typeof e==`number`||Array.isArray(e)||typeof e==`string`&&(Rt.test(e)||e===`0`)&&!e.startsWith(`url(`));function Or(e){let t=e[0];if(e.length===1)return!0;for(let n=0;n<e.length;n++)if(e[n]!==t)return!0}function kr(e,t,n,r){let i=e[0];if(i===null)return!1;if(t===`display`||t===`visibility`)return!0;let a=e[e.length-1],o=Dr(i,t),s=Dr(a,t);return`${t}${i}${a}${o?a:i}`,!o||!s?!1:Or(e)||(n===`spring`||yr(n))&&r}function Ar(e){e.duration=0,e.type=`keyframes`}var jr=new Set([`opacity`,`clipPath`,`filter`,`transform`,`backgroundColor`]),Mr=/^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;function Nr(e){for(let t=0;t<e.length;t++)if(typeof e[t]==`string`&&Mr.test(e[t]))return!0;return!1}var Pr=new Set([`color`,`backgroundColor`,`outlineColor`,`fill`,`stroke`,`borderColor`,`borderTopColor`,`borderRightColor`,`borderBottomColor`,`borderLeftColor`]),Fr=pe(()=>Object.hasOwnProperty.call(Element.prototype,`animate`));function Ir(e){let{motionValue:t,name:n,repeatDelay:r,repeatType:i,damping:a,type:o,keyframes:s}=e,c=t?.owner?.current;if(!(c instanceof HTMLElement)&&!(c instanceof SVGElement))return!1;let{onUpdate:l,transformTemplate:u}=t.owner.getProps();return Fr()&&n&&(jr.has(n)||Pr.has(n)&&Nr(s))&&(n!==`transform`||!u)&&!l&&!r&&i!==`mirror`&&a!==0&&o!==`inertia`}var Lr=40,Rr=class extends Mn{constructor({autoplay:e=!0,delay:t=0,type:n=`keyframes`,repeat:r=0,repeatDelay:i=0,repeatType:a=`loop`,keyframes:o,name:s,motionValue:c,element:l,...u}){super(),this.stop=()=>{this._animation&&(this._animation.stop(),this.stopTimeline?.()),this.keyframeResolver?.cancel()},this.createdAt=Xe.now();let d={autoplay:e,delay:t,type:n,repeat:r,repeatDelay:i,repeatType:a,name:s,motionValue:c,element:l,...u},f=l?.KeyframeResolver||cr;this.keyframeResolver=new f(o,(e,t,n)=>this.onKeyframesResolved(e,t,d,!n),s,c,l),this.keyframeResolver?.scheduleResolve()}onKeyframesResolved(e,t,n,r){this.keyframeResolver=void 0;let{name:i,type:a,velocity:o,delay:s,isHandoff:c,onUpdate:l}=n;this.resolvedAt=Xe.now();let u=!0;kr(e,i,a,o)||(u=!1,(D.instantAnimations||!s)&&l?.(kn(e,n,t)),e[0]=e[e.length-1],Ar(n),n.repeat=0);let d={startTime:r?this.resolvedAt&&this.resolvedAt-this.createdAt>Lr?this.resolvedAt:this.createdAt:void 0,finalKeyframe:t,...n,keyframes:e},f=u&&!c&&Ir(d),p=d.motionValue?.owner?.current,m;if(f)try{m=new Er({...d,element:p})}catch{m=new Pn(d)}else m=new Pn(d);m.finished.then(()=>{this.notifyFinished()}).catch(O),this.pendingTimeline&&=(this.stopTimeline=m.attachTimeline(this.pendingTimeline),void 0),this._animation=m}get finished(){return this._animation?this.animation.finished:this._finished}then(e,t){return this.finished.finally(e).then(()=>{})}get animation(){return this._animation||(this.keyframeResolver?.resume(),sr()),this._animation}get duration(){return this.animation.duration}get iterationDuration(){return this.animation.iterationDuration}get time(){return this.animation.time}set time(e){this.animation.time=e}get speed(){return this.animation.speed}get state(){return this.animation.state}set speed(e){this.animation.speed=e}get startTime(){return this.animation.startTime}attachTimeline(e){return this._animation?this.stopTimeline=this.animation.attachTimeline(e):this.pendingTimeline=e,()=>this.stop()}play(){this.animation.play()}pause(){this.animation.pause()}complete(){this.animation.complete()}cancel(){this._animation&&this.animation.cancel(),this.keyframeResolver?.cancel()}};function zr(e,t,n,r=0,i=1){let a=Array.from(e).sort((e,t)=>e.sortNodePosition(t)).indexOf(t),o=e.size,s=(o-1)*r;return typeof n==`function`?n(a,o):i===1?a*r:s-a*r}var Br=30,Vr=e=>!isNaN(parseFloat(e)),Hr={current:void 0},Ur=class{constructor(e,t={}){this.canTrackVelocity=null,this.events={},this.updateAndNotify=e=>{let t=Xe.now();if(this.updatedAt!==t&&this.setPrevFrameValue(),this.prev=this.current,this.setCurrent(e),this.current!==this.prev&&(this.events.change?.notify(this.current),this.dependents))for(let e of this.dependents)e.dirty()},this.hasAnimated=!1,this.setCurrent(e),this.owner=t.owner}setCurrent(e){this.current=e,this.updatedAt=Xe.now(),this.canTrackVelocity===null&&e!==void 0&&(this.canTrackVelocity=Vr(this.current))}setPrevFrameValue(e=this.current){this.prevFrameValue=e,this.prevUpdatedAt=this.updatedAt}onChange(e){return this.on(`change`,e)}on(e,t){this.events[e]||(this.events[e]=new he);let n=this.events[e].add(t);return e===`change`?()=>{n(),A.read(()=>{this.events.change.getSize()||this.stop()})}:n}clearListeners(){for(let e in this.events)this.events[e].clear()}attach(e,t){this.passiveEffect=e,this.stopPassiveEffect=t}set(e){this.passiveEffect?this.passiveEffect(e,this.updateAndNotify):this.updateAndNotify(e)}setWithVelocity(e,t,n){this.set(t),this.prev=void 0,this.prevFrameValue=e,this.prevUpdatedAt=this.updatedAt-n}jump(e,t=!0){this.updateAndNotify(e),this.prev=e,this.prevUpdatedAt=this.prevFrameValue=void 0,t&&this.stop(),this.stopPassiveEffect&&this.stopPassiveEffect()}dirty(){this.events.change?.notify(this.current)}addDependent(e){this.dependents||=new Set,this.dependents.add(e)}removeDependent(e){this.dependents&&this.dependents.delete(e)}get(){return Hr.current&&Hr.current.push(this),this.current}getPrevious(){return this.prev}getVelocity(){let e=Xe.now();if(!this.canTrackVelocity||this.prevFrameValue===void 0||e-this.updatedAt>Br)return 0;let t=Math.min(this.updatedAt-this.prevUpdatedAt,Br);return ve(parseFloat(this.current)-parseFloat(this.prevFrameValue),t)}start(e){return this.stop(),new Promise(t=>{this.hasAnimated=!0,this.animation=e(t),this.events.animationStart&&this.events.animationStart.notify()}).then(()=>{this.events.animationComplete&&this.events.animationComplete.notify(),this.clearAnimation()})}stop(){this.animation&&(this.animation.stop(),this.events.animationCancel&&this.events.animationCancel.notify()),this.clearAnimation()}isAnimating(){return!!this.animation}clearAnimation(){delete this.animation}destroy(){this.dependents?.clear(),this.events.destroy?.notify(),this.clearListeners(),this.stop(),this.stopPassiveEffect&&this.stopPassiveEffect()}};function Wr(e,t){return new Ur(e,t)}function Gr(e,t){if(e?.inherit&&t){let{inherit:n,...r}=e;return{...t,...r}}return e}function Kr(e,t){let n=e?.[t]??e?.default??e;return n===e?n:Gr(n,e)}var qr={type:`spring`,stiffness:500,damping:25,restSpeed:10},Jr=e=>({type:`spring`,stiffness:550,damping:e===0?2*Math.sqrt(550):30,restSpeed:10}),Yr={type:`keyframes`,duration:.8},Xr={type:`keyframes`,ease:[.25,.1,.35,1],duration:.3},Zr=(e,{keyframes:t})=>t.length>2?Yr:Yn.has(e)?e.startsWith(`scale`)?Jr(t[1]):qr:Xr,Qr=new Set([`when`,`delay`,`delayChildren`,`staggerChildren`,`staggerDirection`,`repeat`,`repeatType`,`repeatDelay`,`from`,`elapsed`]);function $r(e){for(let t in e)if(!Qr.has(t))return!0;return!1}var ei=(e,t,n,r={},i,a)=>o=>{let s=Kr(r,e)||{},c=s.delay||r.delay||0,{elapsed:l=0}=r;l-=ge(c);let u={keyframes:Array.isArray(n)?n:[null,n],ease:`easeOut`,velocity:t.getVelocity(),...s,delay:-l,onUpdate:e=>{t.set(e),s.onUpdate&&s.onUpdate(e)},onComplete:()=>{o(),s.onComplete&&s.onComplete()},name:e,motionValue:t,element:a?void 0:i};$r(s)||Object.assign(u,Zr(e,u)),u.duration&&=ge(u.duration),u.repeatDelay&&=ge(u.repeatDelay),u.from!==void 0&&(u.keyframes[0]=u.from);let d=!1;if((u.type===!1||u.duration===0&&!u.repeatDelay)&&(Ar(u),u.delay===0&&(d=!0)),(D.instantAnimations||D.skipAnimations||i?.shouldSkipAnimations||s.skipAnimations)&&(d=!0,Ar(u),u.delay=0),u.allowFlatten=!s.type&&!s.ease,d&&!a&&t.get()!==void 0){let e=kn(u.keyframes,s);if(e!==void 0){A.update(()=>{u.onUpdate(e),u.onComplete()});return}}return s.isSync?new Pn(u):new Rr(u)},ti=/^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;function ni(e){let t=ti.exec(e);if(!t)return[,];let[,n,r,i]=t;return[`--${n??r}`,i]}function ri(e,t,n=1){`${e}`;let[r,i]=ni(e);if(!r)return;let a=window.getComputedStyle(t).getPropertyValue(r);if(a){let e=a.trim();return ue(e)?parseFloat(e):e}return et(i)?ri(i,t,n+1):i}function ii(e){let t=[{},{}];return e?.values.forEach((e,n)=>{t[0][n]=e.get(),t[1][n]=e.getVelocity()}),t}function ai(e,t,n,r){if(typeof t==`function`){let[i,a]=ii(r);t=t(n===void 0?e.custom:n,i,a)}if(typeof t==`string`&&(t=e.variants&&e.variants[t]),typeof t==`function`){let[i,a]=ii(r);t=t(n===void 0?e.custom:n,i,a)}return t}function oi(e,t,n){let r=e.getProps();return ai(r,t,n===void 0?r.custom:n,e)}var si=new Set([`width`,`height`,`top`,`left`,`right`,`bottom`,...Jn]),ci=e=>Array.isArray(e);function li(e,t,n){e.hasValue(t)?e.getValue(t).set(n):e.addValue(t,Wr(n))}function ui(e){return ci(e)?e[e.length-1]||0:e}function di(e,t){let{transitionEnd:n={},transition:r={},...i}=oi(e,t)||{};i={...i,...n};for(let t in i)li(e,t,ui(i[t]))}var fi=e=>!!(e&&e.getVelocity);function pi(e){return!!(fi(e)&&e.add)}function mi(e,t){let n=e.getValue(`willChange`);if(pi(n))return n.add(t);if(!n&&D.WillChange){let n=new D.WillChange(`auto`);e.addValue(`willChange`,n),n.add(t)}}function hi(e){return e.replace(/([A-Z])/g,e=>`-${e.toLowerCase()}`)}var gi=`data-`+hi(`framerAppearId`);function _i(e){return e.props[gi]}function vi({protectedKeys:e,needsAnimating:t},n){let r=e.hasOwnProperty(n)&&t[n]!==!0;return t[n]=!1,r}function yi(e,t,{delay:n=0,transitionOverride:r,type:i}={}){let{transition:a,transitionEnd:o,...s}=t,c=e.getDefaultTransition();a=a?Gr(a,c):c;let l=a?.reduceMotion,u=a?.skipAnimations;r&&(a=r);let d=[],f=i&&e.animationState&&e.animationState.getState()[i],p=a?.path;p&&p.animateVisualElement(e,s,a,n,d);for(let t in s){let r=e.getValue(t,e.latestValues[t]??null),i=s[t];if(i===void 0||f&&vi(f,t))continue;let o={delay:n,...Kr(a||{},t)};u&&(o.skipAnimations=!0);let c=r.get();if(c!==void 0&&!r.isAnimating()&&!Array.isArray(i)&&i===c&&!o.velocity){A.update(()=>r.set(i));continue}let p=!1;if(window.MotionHandoffAnimation){let n=_i(e);if(n){let e=window.MotionHandoffAnimation(n,t,A);e!==null&&(o.startTime=e,p=!0)}}mi(e,t);let m=l??e.shouldReduceMotion;r.start(ei(t,r,i,m&&si.has(t)?{type:!1}:o,e,p));let h=r.animation;h&&d.push(h)}if(o){let t=()=>A.update(()=>{o&&di(e,o)});d.length?Promise.all(d).then(t):t()}return d}function bi(e,t,n={}){let r=oi(e,t,n.type===`exit`?e.presenceContext?.custom:void 0),{transition:i=e.getDefaultTransition()||{}}=r||{};n.transitionOverride&&(i=n.transitionOverride);let a=r?()=>Promise.all(yi(e,r,n)):()=>Promise.resolve(),o=e.variantChildren&&e.variantChildren.size?(r=0)=>{let{delayChildren:a=0,staggerChildren:o,staggerDirection:s}=i;return xi(e,t,r,a,o,s,n)}:()=>Promise.resolve(),{when:s}=i;if(s){let[e,t]=s===`beforeChildren`?[a,o]:[o,a];return e().then(()=>t())}else return Promise.all([a(),o(n.delay)])}function xi(e,t,n=0,r=0,i=0,a=1,o){let s=[];for(let c of e.variantChildren)c.notify(`AnimationStart`,t),s.push(bi(c,t,{...o,delay:n+(typeof r==`function`?0:r)+zr(e.variantChildren,c,r,i,a)}).then(()=>c.notify(`AnimationComplete`,t)));return Promise.all(s)}function Si(e,t,n={}){e.notify(`AnimationStart`,t);let r;if(Array.isArray(t)){let i=t.map(t=>bi(e,t,n));r=Promise.all(i)}else if(typeof t==`string`)r=bi(e,t,n);else{let i=typeof t==`function`?oi(e,t,n.custom):t;r=Promise.all(yi(e,i,n))}return r.then(()=>{e.notify(`AnimationComplete`,t)})}var Ci={test:e=>e===`auto`,parse:e=>e},wi=e=>t=>t.test(e),Ti=[rt,M,vt,_t,bt,yt,Ci],Ei=e=>Ti.find(wi(e));function Di(e){return typeof e==`number`?e===0:e===null?!0:e===`none`||e===`0`||fe(e)}var Oi=new Set([`brightness`,`contrast`,`saturate`,`opacity`]);function ki(e){let[t,n]=e.slice(0,-1).split(`(`);if(t===`drop-shadow`)return e;let[r]=n.match(st)||[];if(!r)return e;let i=n.replace(r,``),a=+!!Oi.has(t);return r!==n&&(a*=100),t+`(`+a+i+`)`}var Ai=/\b([a-z-]*)\(.*?\)/gu,ji={...Rt,getAnimatableNone:e=>{let t=e.match(Ai);return t?t.map(ki).join(` `):e}},Mi={...Rt,getAnimatableNone:e=>{let t=Rt.parse(e);return Rt.createTransformer(e)(t.map(e=>typeof e==`number`?0:typeof e==`object`?{...e,alpha:1}:e))}},Ni={...rt,transform:Math.round},Pi={borderWidth:M,borderTopWidth:M,borderRightWidth:M,borderBottomWidth:M,borderLeftWidth:M,borderRadius:M,borderTopLeftRadius:M,borderTopRightRadius:M,borderBottomRightRadius:M,borderBottomLeftRadius:M,width:M,maxWidth:M,height:M,maxHeight:M,top:M,right:M,bottom:M,left:M,inset:M,insetBlock:M,insetBlockStart:M,insetBlockEnd:M,insetInline:M,insetInlineStart:M,insetInlineEnd:M,padding:M,paddingTop:M,paddingRight:M,paddingBottom:M,paddingLeft:M,paddingBlock:M,paddingBlockStart:M,paddingBlockEnd:M,paddingInline:M,paddingInlineStart:M,paddingInlineEnd:M,margin:M,marginTop:M,marginRight:M,marginBottom:M,marginLeft:M,marginBlock:M,marginBlockStart:M,marginBlockEnd:M,marginInline:M,marginInlineStart:M,marginInlineEnd:M,fontSize:M,backgroundPositionX:M,backgroundPositionY:M,rotate:_t,pathRotation:_t,rotateX:_t,rotateY:_t,rotateZ:_t,scale:at,scaleX:at,scaleY:at,scaleZ:at,skew:_t,skewX:_t,skewY:_t,distance:M,translateX:M,translateY:M,translateZ:M,x:M,y:M,z:M,perspective:M,transformPerspective:M,opacity:it,originX:xt,originY:xt,originZ:M,zIndex:Ni,fillOpacity:it,strokeOpacity:it,numOctaves:Ni},Fi={...Pi,color:N,backgroundColor:N,outlineColor:N,fill:N,stroke:N,borderColor:N,borderTopColor:N,borderRightColor:N,borderBottomColor:N,borderLeftColor:N,filter:ji,WebkitFilter:ji,mask:Mi,WebkitMask:Mi},Ii=e=>Fi[e],I=new Set([ji,Mi]);function L(e,t){let n=Ii(e);return I.has(n)||(n=Rt),n.getAnimatableNone?n.getAnimatableNone(t):void 0}var Li=new Set([`auto`,`none`,`0`]);function Ri(e,t,n){let r=0,i;for(;r<e.length&&!i;){let t=e[r];typeof t==`string`&&!Li.has(t)&&jt(t).values.length&&(i=e[r]),r++}if(i&&n)for(let r of t)e[r]=L(n,i)}var zi=class extends cr{constructor(e,t,n,r,i){super(e,t,n,r,i,!0)}readKeyframes(){let{unresolvedKeyframes:e,element:t,name:n}=this;if(!t||!t.current)return;super.readKeyframes();for(let n=0;n<e.length;n++){let r=e[n];if(typeof r==`string`&&(r=r.trim(),et(r))){let i=ri(r,t.current);i!==void 0&&(e[n]=i),n===e.length-1&&(this.finalKeyframe=r)}}if(this.resolveNoneKeyframes(),!si.has(n)||e.length!==2)return;let[r,i]=e,a=Ei(r),o=Ei(i);if(nt(r)!==nt(i)&&er[n]){this.needsMeasurement=!0;return}if(a!==o)if(Xn(a)&&Xn(o))for(let t=0;t<e.length;t++){let n=e[t];typeof n==`string`&&(e[t]=parseFloat(n))}else er[n]&&(this.needsMeasurement=!0)}resolveNoneKeyframes(){let{unresolvedKeyframes:e,name:t}=this,n=[];for(let t=0;t<e.length;t++)(e[t]===null||Di(e[t]))&&n.push(t);n.length&&Ri(e,n,t)}measureInitialState(){let{element:e,unresolvedKeyframes:t,name:n}=this;if(!e||!e.current)return;n===`height`&&(this.suspendedScrollY=window.pageYOffset),this.measuredOrigin=er[n](e.measureViewportBox(),window.getComputedStyle(e.current)),t[0]=this.measuredOrigin;let r=t[t.length-1];r!==void 0&&e.getValue(n,r).jump(r,!1)}measureEndState(){let{element:e,name:t,unresolvedKeyframes:n}=this;if(!e||!e.current)return;let r=e.getValue(t);r&&r.jump(this.measuredOrigin,!1);let i=n.length-1,a=n[i];n[i]=er[t](e.measureViewportBox(),window.getComputedStyle(e.current)),a!==null&&this.finalKeyframe===void 0&&(this.finalKeyframe=a),this.removedTransforms?.length&&this.removedTransforms.forEach(([t,n])=>{e.getValue(t).set(n)}),this.resolveNoneKeyframes()}},Bi=[`borderTopLeftRadius`,`borderTopRightRadius`,`borderBottomRightRadius`,`borderBottomLeftRadius`];function Vi(e,t,n){if(e==null)return[];if(e instanceof EventTarget)return[e];if(typeof e==`string`){let r=document;t&&(r=t.current);let i=n?.[e]??r.querySelectorAll(e);return i?Array.from(i):[]}return Array.from(e).filter(e=>e!=null)}var Hi=(e,t)=>t&&typeof e==`number`?t.transform(e):e;function Ui(e){return de(e)&&`offsetHeight`in e&&!(`ownerSVGElement`in e)}var{schedule:Wi,cancel:Gi}=We(queueMicrotask,!1),Ki={x:!1,y:!1};function qi(){return Ki.x||Ki.y}function Ji(e){return e===`x`||e===`y`?Ki[e]?null:(Ki[e]=!0,()=>{Ki[e]=!1}):Ki.x||Ki.y?null:(Ki.x=Ki.y=!0,()=>{Ki.x=Ki.y=!1})}function Yi(e,t){let n=Vi(e),r=new AbortController;return[n,{passive:!0,...t,signal:r.signal},()=>r.abort()]}function Xi(e){return!(e.pointerType===`touch`||qi())}function Zi(e,t,n={}){let[r,i,a]=Yi(e,n);return r.forEach(e=>{let n=!1,r=!1,a,o=()=>{e.removeEventListener(`pointerleave`,u)},s=e=>{a&&=(a(e),void 0),o()},c=e=>{n=!1,window.removeEventListener(`pointerup`,c),window.removeEventListener(`pointercancel`,c),r&&(r=!1,s(e))},l=()=>{n=!0,window.addEventListener(`pointerup`,c,i),window.addEventListener(`pointercancel`,c,i)},u=e=>{if(e.pointerType!==`touch`){if(n){r=!0;return}s(e)}};e.addEventListener(`pointerenter`,n=>{if(!Xi(n))return;r=!1;let o=t(e,n);typeof o==`function`&&(a=o,e.addEventListener(`pointerleave`,u,i))},i),e.addEventListener(`pointerdown`,l,i)}),a}var Qi=(e,t)=>t?e===t?!0:Qi(e,t.parentElement):!1,$i=e=>e.pointerType===`mouse`?typeof e.button!=`number`||e.button<=0:e.isPrimary!==!1,ea=new Set([`BUTTON`,`INPUT`,`SELECT`,`TEXTAREA`,`A`]);function ta(e){return ea.has(e.tagName)||e.isContentEditable===!0}var na=new Set([`INPUT`,`SELECT`,`TEXTAREA`]);function ra(e){return na.has(e.tagName)||e.isContentEditable===!0}var ia=new WeakSet;function aa(e){return t=>{t.key===`Enter`&&e(t)}}function oa(e,t){e.dispatchEvent(new PointerEvent(`pointer`+t,{isPrimary:!0,bubbles:!0}))}var sa=(e,t)=>{let n=e.currentTarget;if(!n)return;let r=aa(()=>{if(ia.has(n))return;oa(n,`down`);let e=aa(()=>{oa(n,`up`)});n.addEventListener(`keyup`,e,t),n.addEventListener(`blur`,()=>oa(n,`cancel`),t)});n.addEventListener(`keydown`,r,t),n.addEventListener(`blur`,()=>n.removeEventListener(`keydown`,r),t)};function ca(e){return $i(e)&&!qi()}var la=new WeakSet;function ua(e,t,n={}){let[r,i,a]=Yi(e,n),o=e=>{let r=e.currentTarget;if(!ca(e)||la.has(e))return;ia.add(r),n.stopPropagation&&la.add(e);let a=t(r,e),o={...i,capture:!0},s=(e,t)=>{window.removeEventListener(`pointerup`,c,o),window.removeEventListener(`pointercancel`,l,o),ia.has(r)&&ia.delete(r),ca(e)&&typeof a==`function`&&a(e,{success:t})},c=e=>{s(e,r===window||r===document||n.useGlobalTarget||Qi(r,e.target))},l=e=>{s(e,!1)};window.addEventListener(`pointerup`,c,o),window.addEventListener(`pointercancel`,l,o)};return r.forEach(e=>{(n.useGlobalTarget?window:e).addEventListener(`pointerdown`,o,i),Ui(e)&&(e.addEventListener(`focus`,e=>sa(e,i)),!ta(e)&&!e.hasAttribute(`tabindex`)&&(e.tabIndex=0))}),a}function da(e){return de(e)&&`ownerSVGElement`in e}var fa=new WeakMap,pa,ma=(e,t,n)=>(r,i)=>i&&i[0]?i[0][e+`Size`]:da(r)&&`getBBox`in r?r.getBBox()[t]:r[n],ha=ma(`inline`,`width`,`offsetWidth`),ga=ma(`block`,`height`,`offsetHeight`);function _a({target:e,borderBoxSize:t}){fa.get(e)?.forEach(n=>{n(e,{get width(){return ha(e,t)},get height(){return ga(e,t)}})})}function va(e){e.forEach(_a)}function ya(){typeof ResizeObserver>`u`||(pa=new ResizeObserver(va))}function ba(e,t){pa||ya();let n=Vi(e);return n.forEach(e=>{let n=fa.get(e);n||(n=new Set,fa.set(e,n)),n.add(t),pa?.observe(e)}),()=>{n.forEach(e=>{let n=fa.get(e);n?.delete(t),n?.size||pa?.unobserve(e)})}}var xa=new Set,Sa;function Ca(){Sa=()=>{let e={get width(){return window.innerWidth},get height(){return window.innerHeight}};xa.forEach(t=>t(e))},window.addEventListener(`resize`,Sa)}function wa(e){return xa.add(e),Sa||Ca(),()=>{xa.delete(e),!xa.size&&typeof Sa==`function`&&(window.removeEventListener(`resize`,Sa),Sa=void 0)}}function Ta(e,t){return typeof e==`function`?wa(e):ba(e,t)}var Ea={value:null,addProjectionMetrics:null};function Da(e){return da(e)&&e.tagName===`svg`}var Oa=[...Ti,N,Rt],ka=e=>Oa.find(wi(e)),Aa=()=>({translate:0,scale:1,origin:0,originPoint:0}),ja=()=>({x:Aa(),y:Aa()}),Ma=()=>({min:0,max:0}),Na=()=>({x:Ma(),y:Ma()}),Pa=new WeakMap;function Fa(e){return typeof e==`object`&&!!e&&typeof e.start==`function`}function Ia(e){return typeof e==`string`||Array.isArray(e)}var La=[`animate`,`whileInView`,`whileFocus`,`whileHover`,`whileTap`,`whileDrag`,`exit`],Ra=[`initial`,...La];function za(e){return Fa(e.animate)||Ra.some(t=>Ia(e[t]))}function Ba(e){return!!(za(e)||e.variants)}function Va(e,t,n){for(let r in t){let i=t[r],a=n[r];if(fi(i))e.addValue(r,i);else if(fi(a))e.addValue(r,Wr(i,{owner:e}));else if(a!==i)if(e.hasValue(r)){let t=e.getValue(r);t.liveStyle===!0?t.jump(i):t.hasAnimated||t.set(i)}else{let t=e.getStaticValue(r);e.addValue(r,Wr(t===void 0?i:t,{owner:e}))}}for(let r in n)t[r]===void 0&&e.removeValue(r);return t}var Ha={current:null},Ua={current:!1},Wa=typeof window<`u`;function Ga(){if(Ua.current=!0,Wa)if(window.matchMedia){let e=window.matchMedia(`(prefers-reduced-motion)`),t=()=>Ha.current=e.matches;e.addEventListener(`change`,t),t()}else Ha.current=!1}var Ka=[`AnimationStart`,`AnimationComplete`,`Update`,`BeforeLayoutMeasure`,`LayoutMeasure`,`LayoutAnimationStart`,`LayoutAnimationComplete`],qa={};function Ja(e){qa=e}function Ya(){return qa}var Xa=class{scrapeMotionValuesFromProps(e,t,n){return{}}constructor({parent:e,props:t,presenceContext:n,reducedMotionConfig:r,skipAnimations:i,blockInitialAnimation:a,visualState:o},s={}){this.current=null,this.children=new Set,this.isVariantNode=!1,this.isControllingVariants=!1,this.shouldReduceMotion=null,this.shouldSkipAnimations=!1,this.values=new Map,this.KeyframeResolver=cr,this.features={},this.valueSubscriptions=new Map,this.prevMotionValues={},this.hasBeenMounted=!1,this.events={},this.propEventSubscriptions={},this.notifyUpdate=()=>this.notify(`Update`,this.latestValues),this.render=()=>{this.current&&(this.triggerBuild(),this.renderInstance(this.current,this.renderState,this.props.style,this.projection))},this.renderScheduledAt=0,this.scheduleRender=()=>{let e=Xe.now();this.renderScheduledAt<e&&(this.renderScheduledAt=e,A.render(this.render,!1,!0))};let{latestValues:c,renderState:l}=o;this.latestValues=c,this.baseTarget={...c},this.initialValues=t.initial?{...c}:{},this.renderState=l,this.parent=e,this.props=t,this.presenceContext=n,this.depth=e?e.depth+1:0,this.reducedMotionConfig=r,this.skipAnimationsConfig=i,this.options=s,this.blockInitialAnimation=!!a,this.isControllingVariants=za(t),this.isVariantNode=Ba(t),this.isVariantNode&&(this.variantChildren=new Set),this.manuallyAnimateOnMount=!!(e&&e.current);let{willChange:u,...d}=this.scrapeMotionValuesFromProps(t,{},this);for(let e in d){let t=d[e];c[e]!==void 0&&fi(t)&&t.set(c[e])}}mount(e){if(this.hasBeenMounted)for(let e in this.initialValues)this.values.get(e)?.jump(this.initialValues[e]),this.latestValues[e]=this.initialValues[e];this.current=e,Pa.set(e,this),this.projection&&!this.projection.instance&&this.projection.mount(e),this.parent&&this.isVariantNode&&!this.isControllingVariants&&(this.removeFromVariantTree=this.parent.addVariantChild(this)),this.values.forEach((e,t)=>this.bindToMotionValue(t,e)),this.reducedMotionConfig===`never`?this.shouldReduceMotion=!1:this.reducedMotionConfig===`always`?this.shouldReduceMotion=!0:(Ua.current||Ga(),this.shouldReduceMotion=Ha.current),this.shouldSkipAnimations=this.skipAnimationsConfig??!1,this.parent?.addChild(this),this.update(this.props,this.presenceContext),this.hasBeenMounted=!0}unmount(){this.projection&&this.projection.unmount(),Ge(this.notifyUpdate),Ge(this.render),this.valueSubscriptions.forEach(e=>e()),this.valueSubscriptions.clear(),this.removeFromVariantTree&&this.removeFromVariantTree(),this.parent?.removeChild(this);for(let e in this.events)this.events[e].clear();for(let e in this.features){let t=this.features[e];t&&(t.unmount(),t.isMounted=!1)}this.current=null}addChild(e){this.children.add(e),this.enteringChildren??=new Set,this.enteringChildren.add(e)}removeChild(e){this.children.delete(e),this.enteringChildren&&this.enteringChildren.delete(e)}bindToMotionValue(e,t){if(this.valueSubscriptions.has(e)&&this.valueSubscriptions.get(e)(),t.accelerate&&jr.has(e)&&this.current instanceof HTMLElement){let{factory:n,keyframes:r,times:i,ease:a,duration:o}=t.accelerate,s=new xr({element:this.current,name:e,keyframes:r,times:i,ease:a,duration:ge(o)}),c=n(s);this.valueSubscriptions.set(e,()=>{c(),s.cancel()});return}let n=Yn.has(e);n&&this.onBindTransform&&this.onBindTransform();let r=t.on(`change`,t=>{this.latestValues[e]=t,this.props.onUpdate&&A.preRender(this.notifyUpdate),n&&this.projection&&(this.projection.isTransformDirty=!0),this.scheduleRender()}),i;typeof window<`u`&&window.MotionCheckAppearSync&&(i=window.MotionCheckAppearSync(this,e,t)),this.valueSubscriptions.set(e,()=>{r(),i&&i()})}sortNodePosition(e){return!this.current||!this.sortInstanceNodePosition||this.type!==e.type?0:this.sortInstanceNodePosition(this.current,e.current)}updateFeatures(){let e=`animation`;for(e in qa){let t=qa[e];if(!t)continue;let{isEnabled:n,Feature:r}=t;if(!this.features[e]&&r&&n(this.props)&&(this.features[e]=new r(this)),this.features[e]){let t=this.features[e];t.isMounted?t.update():(t.mount(),t.isMounted=!0)}}}triggerBuild(){this.build(this.renderState,this.latestValues,this.props)}measureViewportBox(){return this.current?this.measureInstanceViewportBox(this.current,this.props):Na()}getStaticValue(e){return this.latestValues[e]}setStaticValue(e,t){this.latestValues[e]=t}update(e,t){(e.transformTemplate||this.props.transformTemplate)&&this.scheduleRender(),this.prevProps=this.props,this.props=e,this.prevPresenceContext=this.presenceContext,this.presenceContext=t;for(let t=0;t<Ka.length;t++){let n=Ka[t];this.propEventSubscriptions[n]&&(this.propEventSubscriptions[n](),delete this.propEventSubscriptions[n]);let r=e[`on`+n];r&&(this.propEventSubscriptions[n]=this.on(n,r))}this.prevMotionValues=Va(this,this.scrapeMotionValuesFromProps(e,this.prevProps||{},this),this.prevMotionValues),this.handleChildMotionValue&&this.handleChildMotionValue()}getProps(){return this.props}getVariant(e){return this.props.variants?this.props.variants[e]:void 0}getDefaultTransition(){return this.props.transition}getTransformPagePoint(){return this.props.transformPagePoint}getClosestVariantNode(){return this.isVariantNode?this:this.parent?this.parent.getClosestVariantNode():void 0}addVariantChild(e){let t=this.getClosestVariantNode();if(t)return t.variantChildren&&t.variantChildren.add(e),()=>t.variantChildren.delete(e)}addValue(e,t){let n=this.values.get(e);t!==n&&(n&&this.removeValue(e),this.bindToMotionValue(e,t),this.values.set(e,t),this.latestValues[e]=t.get())}removeValue(e){this.values.delete(e);let t=this.valueSubscriptions.get(e);t&&(t(),this.valueSubscriptions.delete(e)),delete this.latestValues[e],this.removeValueFromRenderState(e,this.renderState)}hasValue(e){return this.values.has(e)}getValue(e,t){if(this.props.values&&this.props.values[e])return this.props.values[e];let n=this.values.get(e);return n===void 0&&t!==void 0&&(n=Wr(t===null?void 0:t,{owner:this}),this.addValue(e,n)),n}readValue(e,t){let n=this.latestValues[e]!==void 0||!this.current?this.latestValues[e]:this.getBaseTargetFromProps(this.props,e)??this.readValueFromInstance(this.current,e,this.options);return n!=null&&(typeof n==`string`&&(ue(n)||fe(n))?n=parseFloat(n):!ka(n)&&Rt.test(t)&&(n=L(e,t)),this.setBaseTarget(e,fi(n)?n.get():n)),fi(n)?n.get():n}setBaseTarget(e,t){this.baseTarget[e]=t}getBaseTarget(e){let{initial:t}=this.props,n;if(typeof t==`string`||typeof t==`object`){let r=ai(this.props,t,this.presenceContext?.custom);r&&(n=r[e])}if(t&&n!==void 0)return n;let r=this.getBaseTargetFromProps(this.props,e);return r!==void 0&&!fi(r)?r:this.initialValues[e]!==void 0&&n===void 0?void 0:this.baseTarget[e]}on(e,t){return this.events[e]||(this.events[e]=new he),this.events[e].add(t)}notify(e,...t){this.events[e]&&this.events[e].notify(...t)}scheduleRenderMicrotask(){Wi.render(this.render)}},Za=class extends Xa{constructor(){super(...arguments),this.KeyframeResolver=zi}sortInstanceNodePosition(e,t){return e.compareDocumentPosition(t)&2?1:-1}getBaseTargetFromProps(e,t){let n=e.style;return n?n[t]:void 0}removeValueFromRenderState(e,{vars:t,style:n}){delete t[e],delete n[e]}handleChildMotionValue(){this.childSubscription&&(this.childSubscription(),delete this.childSubscription);let{children:e}=this.props;fi(e)&&(this.childSubscription=e.on(`change`,e=>{this.current&&(this.current.textContent=`${e}`)}))}},Qa=class{constructor(e){this.isMounted=!1,this.node=e}update(){}};function $a({top:e,left:t,right:n,bottom:r}){return{x:{min:t,max:n},y:{min:e,max:r}}}function eo({x:e,y:t}){return{top:t.min,right:e.max,bottom:t.max,left:e.min}}function to(e,t){if(!t)return e;let n=t({x:e.left,y:e.top}),r=t({x:e.right,y:e.bottom});return{top:n.y,left:n.x,bottom:r.y,right:r.x}}function no(e){return e===void 0||e===1}function ro({scale:e,scaleX:t,scaleY:n}){return!no(e)||!no(t)||!no(n)}function io(e){return ro(e)||ao(e)||e.z||e.rotate||e.rotateX||e.rotateY||e.skewX||e.skewY}function ao(e){return oo(e.x)||oo(e.y)}function oo(e){return e&&e!==`0%`}function so(e,t,n){return n+t*(e-n)}function co(e,t,n,r,i){return i!==void 0&&(e=so(e,i,r)),so(e,n,r)+t}function lo(e,t=0,n=1,r,i){e.min=co(e.min,t,n,r,i),e.max=co(e.max,t,n,r,i)}function uo(e,{x:t,y:n}){lo(e.x,t.translate,t.scale,t.originPoint),lo(e.y,n.translate,n.scale,n.originPoint)}var fo=.999999999999,po=1.0000000000001;function mo(e,t,n,r=!1){let i=n.length;if(!i)return;t.x=t.y=1;let a,o;for(let s=0;s<i;s++){a=n[s],o=a.projectionDelta;let{visualElement:i}=a.options;i&&i.props.style&&i.props.style.display===`contents`||(r&&a.options.layoutScroll&&a.scroll&&a!==a.root&&(ho(e.x,-a.scroll.offset.x),ho(e.y,-a.scroll.offset.y)),o&&(t.x*=o.x.scale,t.y*=o.y.scale,uo(e,o)),r&&io(a.latestValues)&&B(e,a.latestValues,a.layout?.layoutBox))}t.x<po&&t.x>fo&&(t.x=1),t.y<po&&t.y>fo&&(t.y=1)}function ho(e,t){e.min+=t,e.max+=t}function R(e,t,n,r,i=.5){lo(e,t,n,P(e.min,e.max,i),r)}function z(e,t){return typeof e==`string`?parseFloat(e)/100*(t.max-t.min):e}function B(e,t,n){let r=n??e;R(e.x,z(t.x,r.x),t.scaleX,t.scale,t.originX),R(e.y,z(t.y,r.y),t.scaleY,t.scale,t.originY)}function go(e,t){return $a(to(e.getBoundingClientRect(),t))}function _o(e,t,n){let r=go(e,n),{scroll:i}=t;return i&&(ho(r.x,i.offset.x),ho(r.y,i.offset.y)),r}var vo={x:`translateX`,y:`translateY`,z:`translateZ`,transformPerspective:`perspective`},yo=Jn.length;function bo(e,t,n){let r=``,i=!0;for(let a=0;a<yo;a++){let o=Jn[a],s=e[o];if(s===void 0)continue;let c=!0;if(typeof s==`number`)c=s===+!!o.startsWith(`scale`);else{let e=parseFloat(s);c=o.startsWith(`scale`)?e===1:e===0}if(!c||n){let e=Hi(s,Pi[o]);if(!c){i=!1;let t=vo[o]||o;r+=`${t}(${e}) `}n&&(t[o]=e)}}let a=e.pathRotation;return a&&(i=!1,r+=`rotate(${Hi(a,Pi.pathRotation)}) `),r=r.trim(),n?r=n(t,i?``:r):i&&(r=`none`),r}function xo(e,t,n){let{style:r,vars:i,transformOrigin:a}=e,o=!1,s=!1;for(let e in t){let n=t[e];if(Yn.has(e)){o=!0;continue}else if(Qe(e)){i[e]=n;continue}else{let t=Hi(n,Pi[e]);e.startsWith(`origin`)?(s=!0,a[e]=t):r[e]=t}}if(t.transform||(o||n?r.transform=bo(t,e.transform,n):r.transform&&=`none`),s){let{originX:e=`50%`,originY:t=`50%`,originZ:n=0}=a;r.transformOrigin=`${e} ${t} ${n}`}}function So(e,{style:t,vars:n},r,i){let a=e.style,o;for(o in t)a[o]=t[o];for(o in i?.applyProjectionStyles(a,r),n)a.setProperty(o,n[o])}function V(e,t){return t.max===t.min?0:e/(t.max-t.min)*100}var Co={correct:(e,t)=>{if(!t.target)return e;if(typeof e==`string`)if(M.test(e))e=parseFloat(e);else return e;return`${V(e,t.target.x)}% ${V(e,t.target.y)}%`}},wo={correct:(e,{treeScale:t,projectionDelta:n})=>{let r=e,i=Rt.parse(e);if(i.length>5)return r;let a=Rt.createTransformer(e),o=typeof i[0]==`number`?0:1,s=n.x.scale*t.x,c=n.y.scale*t.y;i[0+o]/=s,i[1+o]/=c;let l=P(s,c,.5);return typeof i[2+o]==`number`&&(i[2+o]/=l),typeof i[3+o]==`number`&&(i[3+o]/=l),a(i)}},To={borderRadius:{...Co,applyTo:[...Bi]},borderTopLeftRadius:Co,borderTopRightRadius:Co,borderBottomLeftRadius:Co,borderBottomRightRadius:Co,boxShadow:wo};function Eo(e,{layout:t,layoutId:n}){return Yn.has(e)||e.startsWith(`origin`)||(t||n!==void 0)&&(!!To[e]||e===`opacity`)}function Do(e,t,n){let r=e.style,i=t?.style,a={};if(!r)return a;for(let t in r)(fi(r[t])||i&&fi(i[t])||Eo(t,e)||n?.getValue(t)?.liveStyle!==void 0)&&(a[t]=r[t]);return a}function Oo(e){return window.getComputedStyle(e)}var ko=class extends Za{constructor(){super(...arguments),this.type=`html`,this.renderInstance=So}mount(e){e.style,super.mount(e)}readValueFromInstance(e,t){if(Yn.has(t))return this.projection?.isProjecting?Wn(t):Kn(e,t);{let n=Oo(e),r=(Qe(t)?n.getPropertyValue(t):n[t])||0;return typeof r==`string`?r.trim():r}}measureInstanceViewportBox(e,{transformPagePoint:t}){return go(e,t)}build(e,t,n){xo(e,t,n.transformTemplate)}scrapeMotionValuesFromProps(e,t,n){return Do(e,t,n)}},Ao={offset:`stroke-dashoffset`,array:`stroke-dasharray`},jo={offset:`strokeDashoffset`,array:`strokeDasharray`};function Mo(e,t,n=1,r=0,i=!0){e.pathLength=1;let a=i?Ao:jo;e[a.offset]=`${-r}`,e[a.array]=`${t} ${n}`}var No=[`offsetDistance`,`offsetPath`,`offsetRotate`,`offsetAnchor`];function Po(e,{attrX:t,attrY:n,attrScale:r,pathLength:i,pathSpacing:a=1,pathOffset:o=0,...s},c,l,u){if(xo(e,s,l),c){e.style.viewBox&&(e.attrs.viewBox=e.style.viewBox);return}e.attrs=e.style,e.style={};let{attrs:d,style:f}=e;d.transform&&(f.transform=d.transform,delete d.transform),(f.transform||d.transformOrigin)&&(f.transformOrigin=d.transformOrigin??`50% 50%`,delete d.transformOrigin),f.transform&&(f.transformBox=u?.transformBox??`fill-box`,delete d.transformBox);for(let e of No)d[e]!==void 0&&(f[e]=d[e],delete d[e]);t!==void 0&&(d.x=t),n!==void 0&&(d.y=n),r!==void 0&&(d.scale=r),i!==void 0&&Mo(d,i,a,o,!1)}var Fo=new Set([`baseFrequency`,`diffuseConstant`,`kernelMatrix`,`kernelUnitLength`,`keySplines`,`keyTimes`,`limitingConeAngle`,`markerHeight`,`markerWidth`,`numOctaves`,`targetX`,`targetY`,`surfaceScale`,`specularConstant`,`specularExponent`,`stdDeviation`,`tableValues`,`viewBox`,`gradientTransform`,`pathLength`,`startOffset`,`textLength`,`lengthAdjust`]),Io=e=>typeof e==`string`&&e.toLowerCase()===`svg`;function Lo(e,t,n,r){So(e,t,void 0,r);for(let n in t.attrs)e.setAttribute(Fo.has(n)?n:hi(n),t.attrs[n])}function Ro(e,t,n){let r=Do(e,t,n);for(let n in e)if(fi(e[n])||fi(t[n])){let t=Jn.indexOf(n)===-1?n:`attr`+n.charAt(0).toUpperCase()+n.substring(1);r[t]=e[n]}return r}var zo=class extends Za{constructor(){super(...arguments),this.type=`svg`,this.isSVGTag=!1,this.measureInstanceViewportBox=Na}getBaseTargetFromProps(e,t){return e[t]}readValueFromInstance(e,t){if(Yn.has(t)){let e=Ii(t);return e&&e.default||0}return t=Fo.has(t)?t:hi(t),e.getAttribute(t)}scrapeMotionValuesFromProps(e,t,n){return Ro(e,t,n)}build(e,t,n){Po(e,t,this.isSVGTag,n.transformTemplate,n.style)}renderInstance(e,t,n,r){Lo(e,t,n,r)}mount(e){this.isSVGTag=Io(e.tagName),super.mount(e)}},Bo=Ra.length;function Vo(e){if(!e)return;if(!e.isControllingVariants){let t=e.parent&&Vo(e.parent)||{};return e.props.initial!==void 0&&(t.initial=e.props.initial),t}let t={};for(let n=0;n<Bo;n++){let r=Ra[n],i=e.props[r];(Ia(i)||i===!1)&&(t[r]=i)}return t}function Ho(e,t){if(!Array.isArray(t))return!1;let n=t.length;if(n!==e.length)return!1;for(let r=0;r<n;r++)if(t[r]!==e[r])return!1;return!0}var Uo=[...La].reverse(),Wo=La.length;function Go(e){return t=>Promise.all(t.map(({animation:t,options:n})=>Si(e,t,n)))}function Ko(e){let t=Go(e),n=Yo(),r=!0,i=!1,a=t=>(n,r)=>{let i=oi(e,r,t===`exit`?e.presenceContext?.custom:void 0);if(i){let{transition:e,transitionEnd:t,...r}=i;n={...n,...r,...t}}return n};function o(n){t=n(e)}function s(o){let{props:s}=e,c=Vo(e.parent)||{},l=[],u=new Set,d={},f=1/0;for(let t=0;t<Wo;t++){let p=Uo[t],m=n[p],h=s[p]===void 0?c[p]:s[p],g=Ia(h),_=p===o?m.isActive:null;_===!1&&(f=t);let v=h===c[p]&&h!==s[p]&&g;if(v&&(r||i)&&e.manuallyAnimateOnMount&&(v=!1),m.protectedKeys={...d},!m.isActive&&_===null||!h&&!m.prevProp||Fa(h)||typeof h==`boolean`)continue;if(p===`exit`&&m.isActive&&_!==!0){m.prevResolvedValues&&(d={...d,...m.prevResolvedValues});continue}let y=qo(m.prevProp,h),b=y||p===o&&m.isActive&&!v&&g||t>f&&g,x=!1,S=Array.isArray(h)?h:[h],C=S.reduce(a(p),{});_===!1&&(C={});let{prevResolvedValues:w={}}=m,ee={...w,...C},te=t=>{b=!0,u.has(t)&&(x=!0,u.delete(t)),m.needsAnimating[t]=!0;let n=e.getValue(t);n&&(n.liveStyle=!1)};for(let e in ee){let t=C[e],n=w[e];if(d.hasOwnProperty(e))continue;let r=!1;r=ci(t)&&ci(n)?!Ho(t,n)||y:t!==n,r?t==null?u.add(e):te(e):t!==void 0&&u.has(e)?te(e):m.protectedKeys[e]=!0}m.prevProp=h,m.prevResolvedValues=C,m.isActive&&(d={...d,...C}),(r||i)&&e.blockInitialAnimation&&(b=!1);let ne=v&&y;b&&(!ne||x)&&l.push(...S.map(t=>{let n={type:p};if(typeof t==`string`&&(r||i)&&!ne&&e.manuallyAnimateOnMount&&e.parent){let{parent:r}=e,i=oi(r,t);if(r.enteringChildren&&i){let{delayChildren:t}=i.transition||{};n.delay=zr(r.enteringChildren,e,t)}}return{animation:t,options:n}}))}if(u.size){let t={};if(typeof s.initial!=`boolean`){let n=oi(e,Array.isArray(s.initial)?s.initial[0]:s.initial);n&&n.transition&&(t.transition=n.transition)}u.forEach(n=>{let r=e.getBaseTarget(n),i=e.getValue(n);i&&(i.liveStyle=!0),t[n]=r??null}),l.push({animation:t})}let p=!!l.length;return r&&(s.initial===!1||s.initial===s.animate)&&!e.manuallyAnimateOnMount&&(p=!1),r=!1,i=!1,p?t(l):Promise.resolve()}function c(t,r){if(n[t].isActive===r)return Promise.resolve();e.variantChildren?.forEach(e=>e.animationState?.setActive(t,r)),n[t].isActive=r;let i=s(t);for(let e in n)n[e].protectedKeys={};return i}return{animateChanges:s,setActive:c,setAnimateFunction:o,getState:()=>n,reset:()=>{n=Yo(),i=!0}}}function qo(e,t){return typeof t==`string`?t!==e:Array.isArray(t)?!Ho(t,e):!1}function Jo(e=!1){return{isActive:e,protectedKeys:{},needsAnimating:{},prevResolvedValues:{}}}function Yo(){return{animate:Jo(!0),whileInView:Jo(),whileHover:Jo(),whileTap:Jo(),whileDrag:Jo(),whileFocus:Jo(),exit:Jo()}}function Xo(e,t){e.min=t.min,e.max=t.max}function Zo(e,t){Xo(e.x,t.x),Xo(e.y,t.y)}function Qo(e,t){e.translate=t.translate,e.scale=t.scale,e.originPoint=t.originPoint,e.origin=t.origin}var $o=1e-4,es=1-$o,ts=1+$o,ns=.01,rs=0-ns,is=0+ns;function as(e){return e.max-e.min}function os(e,t,n){return Math.abs(e-t)<=n}function ss(e,t,n,r=.5){e.origin=r,e.originPoint=P(t.min,t.max,e.origin),e.scale=as(n)/as(t),e.translate=P(n.min,n.max,e.origin)-e.originPoint,(e.scale>=es&&e.scale<=ts||isNaN(e.scale))&&(e.scale=1),(e.translate>=rs&&e.translate<=is||isNaN(e.translate))&&(e.translate=0)}function cs(e,t,n,r){ss(e.x,t.x,n.x,r?r.originX:void 0),ss(e.y,t.y,n.y,r?r.originY:void 0)}function ls(e,t,n,r=0){e.min=(r?P(n.min,n.max,r):n.min)+t.min,e.max=e.min+as(t)}function us(e,t,n,r){ls(e.x,t.x,n.x,r?.x),ls(e.y,t.y,n.y,r?.y)}function ds(e,t,n,r=0){let i=r?P(n.min,n.max,r):n.min;e.min=t.min-i,e.max=e.min+as(t)}function fs(e,t,n,r){ds(e.x,t.x,n.x,r?.x),ds(e.y,t.y,n.y,r?.y)}function ps(e,t,n,r,i){return e-=t,e=so(e,1/n,r),i!==void 0&&(e=so(e,1/i,r)),e}function ms(e,t=0,n=1,r=.5,i,a=e,o=e){if(vt.test(t)&&(t=parseFloat(t),t=P(o.min,o.max,t/100)-o.min),typeof t!=`number`)return;let s=P(a.min,a.max,r);e===a&&(s-=t),e.min=ps(e.min,t,n,s,i),e.max=ps(e.max,t,n,s,i)}function hs(e,t,[n,r,i],a,o){ms(e,t[n],t[r],t[i],t.scale,a,o)}var gs=[`x`,`scaleX`,`originX`],_s=[`y`,`scaleY`,`originY`];function vs(e,t,n,r){hs(e.x,t,gs,n?n.x:void 0,r?r.x:void 0),hs(e.y,t,_s,n?n.y:void 0,r?r.y:void 0)}function ys(e){return e.translate===0&&e.scale===1}function bs(e){return ys(e.x)&&ys(e.y)}function xs(e,t){return e.min===t.min&&e.max===t.max}function Ss(e,t){return xs(e.x,t.x)&&xs(e.y,t.y)}function Cs(e,t){return Math.round(e.min)===Math.round(t.min)&&Math.round(e.max)===Math.round(t.max)}function ws(e,t){return Cs(e.x,t.x)&&Cs(e.y,t.y)}function Ts(e){return as(e.x)/as(e.y)}function Es(e,t){return e.translate===t.translate&&e.scale===t.scale&&e.originPoint===t.originPoint}function Ds(e){return[e(`x`),e(`y`)]}function Os(e,t,n){let r=``,i=e.x.translate/t.x,a=e.y.translate/t.y,o=n?.z||0;if((i||a||o)&&(r=`translate3d(${i}px, ${a}px, ${o}px) `),(t.x!==1||t.y!==1)&&(r+=`scale(${1/t.x}, ${1/t.y}) `),n){let{transformPerspective:e,rotate:t,pathRotation:i,rotateX:a,rotateY:o,skewX:s,skewY:c}=n;e&&(r=`perspective(${e}px) ${r}`),t&&(r+=`rotate(${t}deg) `),i&&(r+=`rotate(${i}deg) `),a&&(r+=`rotateX(${a}deg) `),o&&(r+=`rotateY(${o}deg) `),s&&(r+=`skewX(${s}deg) `),c&&(r+=`skewY(${c}deg) `)}let s=e.x.scale*t.x,c=e.y.scale*t.y;return(s!==1||c!==1)&&(r+=`scale(${s}, ${c})`),r||`none`}var ks=Bi.length,As=e=>typeof e==`string`?parseFloat(e):e,js=e=>typeof e==`number`||M.test(e);function Ms(e,t,n,r,i,a){i?(e.opacity=P(0,n.opacity??1,Ps(r)),e.opacityExit=P(t.opacity??1,0,Fs(r))):a&&(e.opacity=P(t.opacity??1,n.opacity??1,r));for(let i=0;i<ks;i++){let a=Bi[i],o=Ns(t,a),s=Ns(n,a);o===void 0&&s===void 0||(o||=0,s||=0,o===0||s===0||js(o)===js(s)?(e[a]=Math.max(P(As(o),As(s),r),0),(vt.test(s)||vt.test(o))&&(e[a]+=`%`)):e[a]=s)}(t.rotate||n.rotate)&&(e.rotate=P(t.rotate||0,n.rotate||0,r))}function Ns(e,t){return e[t]===void 0?e.borderRadius:e[t]}var Ps=Is(0,.5,je),Fs=Is(.5,.95,O);function Is(e,t,n){return r=>r<e?0:r>t?1:n(me(e,t,r))}function Ls(e,t,n){let r=fi(e)?e:Wr(e);return r.start(ei(``,r,t,n)),r.animation}function Rs(e,t,n,r={passive:!0}){return e.addEventListener(t,n,r),()=>e.removeEventListener(t,n,r)}var zs=(e,t)=>e.depth-t.depth,Bs=class{constructor(){this.children=[],this.isDirty=!1}add(e){ce(this.children,e),this.isDirty=!0}remove(e){le(this.children,e),this.isDirty=!0}forEach(e){this.isDirty&&this.children.sort(zs),this.isDirty=!1,this.children.forEach(e)}};function Vs(e,t){let n=Xe.now(),r=({timestamp:i})=>{let a=i-n;a>=t&&(Ge(r),e(a-t))};return A.setup(r,!0),()=>Ge(r)}function Hs(e){return fi(e)?e.get():e}var Us=class{constructor(){this.members=[]}add(e){ce(this.members,e);for(let t=this.members.length-1;t>=0;t--){let n=this.members[t];if(n===e||n===this.lead||n===this.prevLead)continue;let r=n.instance;(!r||r.isConnected===!1)&&!n.snapshot&&(le(this.members,n),n.unmount())}e.scheduleRender()}remove(e){if(le(this.members,e),e===this.prevLead&&(this.prevLead=void 0),e===this.lead){let e=this.members[this.members.length-1];e&&this.promote(e)}}relegate(e){for(let t=this.members.indexOf(e)-1;t>=0;t--){let e=this.members[t];if(e.isPresent!==!1&&e.instance?.isConnected!==!1)return this.promote(e),!0}return!1}promote(e,t){let n=this.lead;if(e!==n&&(this.prevLead=n,this.lead=e,e.show(),n)){n.updateSnapshot(),e.scheduleRender();let{layoutDependency:r}=n.options,{layoutDependency:i}=e.options;(r===void 0||r!==i)&&(e.resumeFrom=n,t&&(n.preserveOpacity=!0),n.snapshot&&(e.snapshot=n.snapshot,e.snapshot.latestValues=n.animationValues||n.latestValues),e.root?.isUpdating&&(e.isLayoutDirty=!0)),e.options.crossfade===!1&&n.hide()}}exitAnimationComplete(){this.members.forEach(e=>{e.options.onExitComplete?.(),e.resumingFrom?.options.onExitComplete?.()})}scheduleRender(){this.members.forEach(e=>e.instance&&e.scheduleRender(!1))}removeLeadSnapshot(){this.lead?.snapshot&&(this.lead.snapshot=void 0)}},Ws={hasAnimatedSinceResize:!0,hasEverUpdated:!1},Gs={nodes:0,calculatedTargetDeltas:0,calculatedProjections:0},Ks=[``,`X`,`Y`,`Z`],qs=1e3,Js=0;function Ys(e,t,n,r){let{latestValues:i}=t;i[e]&&(n[e]=i[e],t.setStaticValue(e,0),r&&(r[e]=0))}function Xs(e){if(e.hasCheckedOptimisedAppear=!0,e.root===e)return;let{visualElement:t}=e.options;if(!t)return;let n=_i(t);if(window.MotionHasOptimisedAnimation(n,`transform`)){let{layout:t,layoutId:r}=e.options;window.MotionCancelOptimisedAnimation(n,`transform`,A,!(t||r))}let{parent:r}=e;r&&!r.hasCheckedOptimisedAppear&&Xs(r)}function Zs({attachResizeListener:e,defaultParent:t,measureScroll:n,checkIsScrollRoot:r,resetTransform:i}){return class{constructor(e={},n=t?.()){this.id=Js++,this.animationId=0,this.animationCommitId=0,this.children=new Set,this.options={},this.isTreeAnimating=!1,this.isAnimationBlocked=!1,this.isLayoutDirty=!1,this.isProjectionDirty=!1,this.isSharedProjectionDirty=!1,this.isTransformDirty=!1,this.updateManuallyBlocked=!1,this.updateBlockedByResize=!1,this.isUpdating=!1,this.isSVG=!1,this.needsReset=!1,this.shouldResetTransform=!1,this.hasCheckedOptimisedAppear=!1,this.treeScale={x:1,y:1},this.eventHandlers=new Map,this.hasTreeAnimated=!1,this.layoutVersion=0,this.updateScheduled=!1,this.scheduleUpdate=()=>this.update(),this.projectionUpdateScheduled=!1,this.checkUpdateFailed=()=>{this.isUpdating&&(this.isUpdating=!1,this.clearAllSnapshots())},this.updateProjection=()=>{this.projectionUpdateScheduled=!1,Ea.value&&(Gs.nodes=Gs.calculatedTargetDeltas=Gs.calculatedProjections=0),this.nodes.forEach(ec),this.nodes.forEach(lc),this.nodes.forEach(uc),this.nodes.forEach(tc),Ea.addProjectionMetrics&&Ea.addProjectionMetrics(Gs)},this.resolvedRelativeTargetAt=0,this.linkedParentVersion=0,this.hasProjected=!1,this.isVisible=!0,this.animationProgress=0,this.sharedNodes=new Map,this.latestValues=e,this.root=n?n.root||n:this,this.path=n?[...n.path,n]:[],this.parent=n,this.depth=n?n.depth+1:0;for(let e=0;e<this.path.length;e++)this.path[e].shouldResetTransform=!0;this.root===this&&(this.nodes=new Bs)}addEventListener(e,t){return this.eventHandlers.has(e)||this.eventHandlers.set(e,new he),this.eventHandlers.get(e).add(t)}notifyListeners(e,...t){let n=this.eventHandlers.get(e);n&&n.notify(...t)}hasListeners(e){return this.eventHandlers.has(e)}mount(t){if(this.instance)return;this.isSVG=da(t)&&!Da(t),this.instance=t;let{layoutId:n,layout:r,visualElement:i}=this.options;if(i&&!i.current&&i.mount(t),this.root.nodes.add(this),this.parent&&this.parent.children.add(this),this.root.hasTreeAnimated&&(r||n)&&(this.isLayoutDirty=!0),e){let n,r=0,i=()=>this.root.updateBlockedByResize=!1;A.read(()=>{r=window.innerWidth}),e(t,()=>{let e=window.innerWidth;e!==r&&(r=e,this.root.updateBlockedByResize=!0,n&&n(),n=Vs(i,250),Ws.hasAnimatedSinceResize&&(Ws.hasAnimatedSinceResize=!1,this.nodes.forEach(cc)))})}n&&this.root.registerSharedNode(n,this),this.options.animate!==!1&&i&&(n||r)&&this.addEventListener(`didUpdate`,({delta:e,hasLayoutChanged:t,hasRelativeLayoutChanged:n,layout:r})=>{if(this.isTreeAnimationBlocked()){this.target=void 0,this.relativeTarget=void 0;return}let a=this.options.transition||i.getDefaultTransition()||_c,{onLayoutAnimationStart:o,onLayoutAnimationComplete:s}=i.getProps(),c=!this.targetLayout||!ws(this.targetLayout,r),l=!t&&n;if(this.options.layoutRoot||this.resumeFrom||l||t&&(c||!this.currentAnimation)){this.resumeFrom&&(this.resumingFrom=this.resumeFrom,this.resumingFrom.resumingFrom=void 0);let t={...Kr(a,`layout`),onPlay:o,onComplete:s};(i.shouldReduceMotion||this.options.layoutRoot)&&(t.delay=0,t.type=!1),this.startAnimation(t),this.setAnimationOrigin(e,l,t.path)}else t||cc(this),this.isLead()&&this.options.onExitComplete&&this.options.onExitComplete();this.targetLayout=r})}unmount(){this.options.layoutId&&this.willUpdate(),this.root.nodes.remove(this);let e=this.getStack();e&&e.remove(this),this.parent&&this.parent.children.delete(this),this.instance=void 0,this.eventHandlers.clear(),Ge(this.updateProjection)}blockUpdate(){this.updateManuallyBlocked=!0}unblockUpdate(){this.updateManuallyBlocked=!1}isUpdateBlocked(){return this.updateManuallyBlocked||this.updateBlockedByResize}isTreeAnimationBlocked(){return this.isAnimationBlocked||this.parent&&this.parent.isTreeAnimationBlocked()||!1}startUpdate(){this.isUpdateBlocked()||(this.isUpdating=!0,this.nodes&&this.nodes.forEach(dc),this.animationId++)}getTransformTemplate(){let{visualElement:e}=this.options;return e&&e.getProps().transformTemplate}willUpdate(e=!0){if(this.root.hasTreeAnimated=!0,this.root.isUpdateBlocked()){this.options.onExitComplete&&this.options.onExitComplete();return}if(window.MotionCancelOptimisedAnimation&&!this.hasCheckedOptimisedAppear&&Xs(this),!this.root.isUpdating&&this.root.startUpdate(),this.isLayoutDirty)return;this.isLayoutDirty=!0;for(let e=0;e<this.path.length;e++){let t=this.path[e];t.shouldResetTransform=!0,(typeof t.latestValues.x==`string`||typeof t.latestValues.y==`string`)&&(t.isLayoutDirty=!0),t.updateScroll(`snapshot`),t.options.layoutRoot&&t.willUpdate(!1)}let{layoutId:t,layout:n}=this.options;if(t===void 0&&!n)return;let r=this.getTransformTemplate();this.prevTransformTemplateValue=r?r(this.latestValues,``):void 0,this.updateSnapshot(),e&&this.notifyListeners(`willUpdate`)}update(){if(this.updateScheduled=!1,this.isUpdateBlocked()){let e=this.updateBlockedByResize;this.unblockUpdate(),this.updateBlockedByResize=!1,this.clearAllSnapshots(),e&&this.nodes.forEach(ic),this.nodes.forEach(rc);return}if(this.animationId<=this.animationCommitId){this.nodes.forEach(ac);return}this.animationCommitId=this.animationId,this.isUpdating?(this.isUpdating=!1,this.nodes.forEach(oc),this.nodes.forEach(sc),this.nodes.forEach(Qs),this.nodes.forEach($s)):this.nodes.forEach(ac),this.clearAllSnapshots();let e=Xe.now();Ke.delta=E(0,1e3/60,e-Ke.timestamp),Ke.timestamp=e,Ke.isProcessing=!0,qe.update.process(Ke),qe.preRender.process(Ke),qe.render.process(Ke),Ke.isProcessing=!1}didUpdate(){this.updateScheduled||(this.updateScheduled=!0,Wi.read(this.scheduleUpdate))}clearAllSnapshots(){this.nodes.forEach(nc),this.sharedNodes.forEach(fc)}scheduleUpdateProjection(){this.projectionUpdateScheduled||(this.projectionUpdateScheduled=!0,A.preRender(this.updateProjection,!1,!0))}scheduleCheckAfterUnmount(){A.postRender(()=>{this.isLayoutDirty?this.root.didUpdate():this.root.checkUpdateFailed()})}updateSnapshot(){this.snapshot||!this.instance||(this.snapshot=this.measure(),this.snapshot&&!as(this.snapshot.measuredBox.x)&&!as(this.snapshot.measuredBox.y)&&(this.snapshot=void 0))}updateLayout(){if(!this.instance||(this.updateScroll(),!(this.options.alwaysMeasureLayout&&this.isLead())&&!this.isLayoutDirty))return;if(this.resumeFrom&&!this.resumeFrom.instance)for(let e=0;e<this.path.length;e++)this.path[e].updateScroll();let e=this.layout;this.layout=this.measure(!1),this.layoutVersion++,this.layoutCorrected||=Na(),this.isLayoutDirty=!1,this.projectionDelta=void 0,this.notifyListeners(`measure`,this.layout.layoutBox);let{visualElement:t}=this.options;t&&t.notify(`LayoutMeasure`,this.layout.layoutBox,e?e.layoutBox:void 0)}updateScroll(e=`measure`){let t=!!(this.options.layoutScroll&&this.instance);if(this.scroll&&this.scroll.animationId===this.root.animationId&&this.scroll.phase===e&&(t=!1),t&&this.instance){let t=r(this.instance);this.scroll={animationId:this.root.animationId,phase:e,isRoot:t,offset:n(this.instance),wasRoot:this.scroll?this.scroll.isRoot:t}}}resetTransform(){if(!i)return;let e=this.isLayoutDirty||this.shouldResetTransform||this.options.alwaysMeasureLayout,t=this.projectionDelta&&!bs(this.projectionDelta),n=this.getTransformTemplate(),r=n?n(this.latestValues,``):void 0,a=r!==this.prevTransformTemplateValue;e&&this.instance&&(t||io(this.latestValues)||a)&&(i(this.instance,r),this.shouldResetTransform=!1,this.scheduleRender())}measure(e=!0){let t=this.measurePageBox(),n=this.removeElementScroll(t);return e&&(n=this.removeTransform(n)),xc(n),{animationId:this.root.animationId,measuredBox:t,layoutBox:n,latestValues:{},source:this.id}}measurePageBox(){let{visualElement:e}=this.options;if(!e)return Na();let t=e.measureViewportBox();if(!(this.scroll?.wasRoot||this.path.some(Cc))){let{scroll:e}=this.root;e&&(ho(t.x,e.offset.x),ho(t.y,e.offset.y))}return t}removeElementScroll(e){let t=Na();if(Zo(t,e),this.scroll?.wasRoot)return t;for(let n=0;n<this.path.length;n++){let r=this.path[n],{scroll:i,options:a}=r;r!==this.root&&i&&a.layoutScroll&&(i.wasRoot&&Zo(t,e),ho(t.x,i.offset.x),ho(t.y,i.offset.y))}return t}applyTransform(e,t=!1,n){let r=n||Na();Zo(r,e);for(let e=0;e<this.path.length;e++){let n=this.path[e];!t&&n.options.layoutScroll&&n.scroll&&n!==n.root&&(ho(r.x,-n.scroll.offset.x),ho(r.y,-n.scroll.offset.y)),io(n.latestValues)&&B(r,n.latestValues,n.layout?.layoutBox)}return io(this.latestValues)&&B(r,this.latestValues,this.layout?.layoutBox),r}removeTransform(e){let t=Na();Zo(t,e);for(let e=0;e<this.path.length;e++){let n=this.path[e];if(!io(n.latestValues))continue;let r;n.instance&&(ro(n.latestValues)&&n.updateSnapshot(),r=Na(),Zo(r,n.measurePageBox())),vs(t,n.latestValues,n.snapshot?.layoutBox,r)}return io(this.latestValues)&&vs(t,this.latestValues),t}setTargetDelta(e){this.targetDelta=e,this.root.scheduleUpdateProjection(),this.isProjectionDirty=!0}setOptions(e){this.options={...this.options,...e,crossfade:e.crossfade===void 0?!0:e.crossfade}}clearMeasurements(){this.scroll=void 0,this.layout=void 0,this.snapshot=void 0,this.prevTransformTemplateValue=void 0,this.targetDelta=void 0,this.target=void 0,this.isLayoutDirty=!1}forceRelativeParentToResolveTarget(){this.relativeParent&&this.relativeParent.resolvedRelativeTargetAt!==Ke.timestamp&&this.relativeParent.resolveTargetDelta(!0)}resolveTargetDelta(e=!1){let t=this.getLead();this.isProjectionDirty||=t.isProjectionDirty,this.isTransformDirty||=t.isTransformDirty,this.isSharedProjectionDirty||=t.isSharedProjectionDirty;let n=!!this.resumingFrom||this!==t;if(!(e||n&&this.isSharedProjectionDirty||this.isProjectionDirty||this.parent?.isProjectionDirty||this.attemptToResolveRelativeTarget||this.root.updateBlockedByResize))return;let{layout:r,layoutId:i}=this.options;if(!this.layout||!(r||i))return;this.resolvedRelativeTargetAt=Ke.timestamp;let a=this.getClosestProjectingParent();a&&this.linkedParentVersion!==a.layoutVersion&&!a.options.layoutRoot&&this.removeRelativeTarget(),!this.targetDelta&&!this.relativeTarget&&(this.options.layoutAnchor!==!1&&a&&a.layout?this.createRelativeTarget(a,this.layout.layoutBox,a.layout.layoutBox):this.removeRelativeTarget()),!(!this.relativeTarget&&!this.targetDelta)&&(this.target||(this.target=Na(),this.targetWithTransforms=Na()),this.relativeTarget&&this.relativeTargetOrigin&&this.relativeParent&&this.relativeParent.target?(this.forceRelativeParentToResolveTarget(),us(this.target,this.relativeTarget,this.relativeParent.target,this.options.layoutAnchor||void 0)):this.targetDelta?(this.resumingFrom?this.applyTransform(this.layout.layoutBox,!1,this.target):Zo(this.target,this.layout.layoutBox),uo(this.target,this.targetDelta)):Zo(this.target,this.layout.layoutBox),this.attemptToResolveRelativeTarget&&(this.attemptToResolveRelativeTarget=!1,this.options.layoutAnchor!==!1&&a&&!!a.resumingFrom==!!this.resumingFrom&&!a.options.layoutScroll&&a.target&&this.animationProgress!==1?this.createRelativeTarget(a,this.target,a.target):this.relativeParent=this.relativeTarget=void 0),Ea.value&&Gs.calculatedTargetDeltas++)}getClosestProjectingParent(){if(!(!this.parent||ro(this.parent.latestValues)||ao(this.parent.latestValues)))return this.parent.isProjecting()?this.parent:this.parent.getClosestProjectingParent()}isProjecting(){return!!((this.relativeTarget||this.targetDelta||this.options.layoutRoot)&&this.layout)}createRelativeTarget(e,t,n){this.relativeParent=e,this.linkedParentVersion=e.layoutVersion,this.forceRelativeParentToResolveTarget(),this.relativeTarget=Na(),this.relativeTargetOrigin=Na(),fs(this.relativeTargetOrigin,t,n,this.options.layoutAnchor||void 0),Zo(this.relativeTarget,this.relativeTargetOrigin)}removeRelativeTarget(){this.relativeParent=this.relativeTarget=void 0}calcProjection(){let e=this.getLead(),t=!!this.resumingFrom||this!==e,n=!0;if((this.isProjectionDirty||this.parent?.isProjectionDirty)&&(n=!1),t&&(this.isSharedProjectionDirty||this.isTransformDirty)&&(n=!1),this.resolvedRelativeTargetAt===Ke.timestamp&&(n=!1),n)return;let{layout:r,layoutId:i}=this.options;if(this.isTreeAnimating=!!(this.parent&&this.parent.isTreeAnimating||this.currentAnimation||this.pendingAnimation),this.isTreeAnimating||(this.targetDelta=this.relativeTarget=void 0),!this.layout||!(r||i))return;Zo(this.layoutCorrected,this.layout.layoutBox);let a=this.treeScale.x,o=this.treeScale.y;mo(this.layoutCorrected,this.treeScale,this.path,t),e.layout&&!e.target&&(this.treeScale.x!==1||this.treeScale.y!==1)&&(e.target=e.layout.layoutBox,e.targetWithTransforms=Na());let{target:s}=e;if(!s){this.prevProjectionDelta&&(this.createProjectionDeltas(),this.scheduleRender());return}!this.projectionDelta||!this.prevProjectionDelta?this.createProjectionDeltas():(Qo(this.prevProjectionDelta.x,this.projectionDelta.x),Qo(this.prevProjectionDelta.y,this.projectionDelta.y)),cs(this.projectionDelta,this.layoutCorrected,s,this.latestValues),(this.treeScale.x!==a||this.treeScale.y!==o||!Es(this.projectionDelta.x,this.prevProjectionDelta.x)||!Es(this.projectionDelta.y,this.prevProjectionDelta.y))&&(this.hasProjected=!0,this.scheduleRender(),this.notifyListeners(`projectionUpdate`,s)),Ea.value&&Gs.calculatedProjections++}hide(){this.isVisible=!1}show(){this.isVisible=!0}scheduleRender(e=!0){if(this.options.visualElement?.scheduleRender(),e){let e=this.getStack();e&&e.scheduleRender()}this.resumingFrom&&!this.resumingFrom.instance&&(this.resumingFrom=void 0)}createProjectionDeltas(){this.prevProjectionDelta=ja(),this.projectionDelta=ja(),this.projectionDeltaWithTransform=ja()}setAnimationOrigin(e,t=!1,n){let r=this.snapshot,i=r?r.latestValues:{},a={...this.latestValues},o=ja();(!this.relativeParent||!this.relativeParent.options.layoutRoot)&&(this.relativeTarget=this.relativeTargetOrigin=void 0),this.attemptToResolveRelativeTarget=!t;let s=Na(),c=(r?r.source:void 0)!==(this.layout?this.layout.source:void 0),l=this.getStack(),u=!l||l.members.length<=1,d=!!(c&&!u&&this.options.crossfade===!0&&!this.path.some(gc));this.animationProgress=0;let f,p=n?.interpolateProjection(e);this.mixTargetDelta=t=>{let n=t/1e3,r=p?.(n);r?(o.x.translate=r.x,o.x.scale=P(e.x.scale,1,n),o.x.origin=e.x.origin,o.x.originPoint=e.x.originPoint,o.y.translate=r.y,o.y.scale=P(e.y.scale,1,n),o.y.origin=e.y.origin,o.y.originPoint=e.y.originPoint):(pc(o.x,e.x,n),pc(o.y,e.y,n)),this.setTargetDelta(o),this.relativeTarget&&this.relativeTargetOrigin&&this.layout&&this.relativeParent&&this.relativeParent.layout&&(fs(s,this.layout.layoutBox,this.relativeParent.layout.layoutBox,this.options.layoutAnchor||void 0),hc(this.relativeTarget,this.relativeTargetOrigin,s,n),f&&Ss(this.relativeTarget,f)&&(this.isProjectionDirty=!1),f||=Na(),Zo(f,this.relativeTarget)),c&&(this.animationValues=a,Ms(a,i,this.latestValues,n,d,u)),r&&r.rotate!==void 0&&(this.animationValues||=a,this.animationValues.pathRotation=r.rotate),this.root.scheduleUpdateProjection(),this.scheduleRender(),this.animationProgress=n},this.mixTargetDelta(this.options.layoutRoot?1e3:0)}startAnimation(e){this.notifyListeners(`animationStart`),this.currentAnimation?.stop(),this.resumingFrom?.currentAnimation?.stop(),this.pendingAnimation&&=(Ge(this.pendingAnimation),void 0),this.pendingAnimation=A.update(()=>{Ws.hasAnimatedSinceResize=!0,this.motionValue||=Wr(0),this.motionValue.jump(0,!1),this.currentAnimation=Ls(this.motionValue,[0,1e3],{...e,velocity:0,isSync:!0,onUpdate:t=>{this.mixTargetDelta(t),e.onUpdate&&e.onUpdate(t)},onComplete:()=>{e.onComplete&&e.onComplete(),this.completeAnimation()}}),this.resumingFrom&&(this.resumingFrom.currentAnimation=this.currentAnimation),this.pendingAnimation=void 0})}completeAnimation(){this.resumingFrom&&(this.resumingFrom.currentAnimation=void 0,this.resumingFrom.preserveOpacity=void 0);let e=this.getStack();e&&e.exitAnimationComplete(),this.resumingFrom=this.currentAnimation=this.animationValues=void 0,this.notifyListeners(`animationComplete`)}finishAnimation(){this.currentAnimation&&(this.mixTargetDelta&&this.mixTargetDelta(qs),this.currentAnimation.stop()),this.completeAnimation()}applyTransformsToTarget(){let e=this.getLead(),{targetWithTransforms:t,target:n,layout:r,latestValues:i}=e;if(!(!t||!n||!r)){if(this!==e&&this.layout&&r&&Sc(this.options.animationType,this.layout.layoutBox,r.layoutBox)){n=this.target||Na();let t=as(this.layout.layoutBox.x);n.x.min=e.target.x.min,n.x.max=n.x.min+t;let r=as(this.layout.layoutBox.y);n.y.min=e.target.y.min,n.y.max=n.y.min+r}Zo(t,n),B(t,i),cs(this.projectionDeltaWithTransform,this.layoutCorrected,t,i)}}registerSharedNode(e,t){this.sharedNodes.has(e)||this.sharedNodes.set(e,new Us),this.sharedNodes.get(e).add(t);let n=t.options.initialPromotionConfig;t.promote({transition:n?n.transition:void 0,preserveFollowOpacity:n&&n.shouldPreserveFollowOpacity?n.shouldPreserveFollowOpacity(t):void 0})}isLead(){let e=this.getStack();return e?e.lead===this:!0}getLead(){let{layoutId:e}=this.options;return e&&this.getStack()?.lead||this}getPrevLead(){let{layoutId:e}=this.options;return e?this.getStack()?.prevLead:void 0}getStack(){let{layoutId:e}=this.options;if(e)return this.root.sharedNodes.get(e)}promote({needsReset:e,transition:t,preserveFollowOpacity:n}={}){let r=this.getStack();r&&r.promote(this,n),e&&(this.projectionDelta=void 0,this.needsReset=!0),t&&this.setOptions({transition:t})}relegate(){let e=this.getStack();return e?e.relegate(this):!1}resetSkewAndRotation(){let{visualElement:e}=this.options;if(!e)return;let t=!1,{latestValues:n}=e;if((n.z||n.rotate||n.rotateX||n.rotateY||n.rotateZ||n.skewX||n.skewY)&&(t=!0),!t)return;let r={};n.z&&Ys(`z`,e,r,this.animationValues);for(let t=0;t<Ks.length;t++)Ys(`rotate${Ks[t]}`,e,r,this.animationValues),Ys(`skew${Ks[t]}`,e,r,this.animationValues);e.render();for(let t in r)e.setStaticValue(t,r[t]),this.animationValues&&(this.animationValues[t]=r[t]);e.scheduleRender()}applyProjectionStyles(e,t){if(!this.instance||this.isSVG)return;if(!this.isVisible){e.visibility=`hidden`;return}let n=this.getTransformTemplate();if(this.needsReset){this.needsReset=!1,e.visibility=``,e.opacity=``,e.pointerEvents=Hs(t?.pointerEvents)||``,e.transform=n?n(this.latestValues,``):`none`;return}let r=this.getLead();if(!this.projectionDelta||!this.layout||!r.target){this.options.layoutId&&(e.opacity=this.latestValues.opacity===void 0?1:this.latestValues.opacity,e.pointerEvents=Hs(t?.pointerEvents)||``),this.hasProjected&&!io(this.latestValues)&&(e.transform=n?n({},``):`none`,this.hasProjected=!1);return}e.visibility=``;let i=r.animationValues||r.latestValues;this.applyTransformsToTarget();let a=Os(this.projectionDeltaWithTransform,this.treeScale,i);n&&(a=n(i,a)),e.transform=a;let{x:o,y:s}=this.projectionDelta;e.transformOrigin=`${o.origin*100}% ${s.origin*100}% 0`,r.animationValues?e.opacity=r===this?i.opacity??this.latestValues.opacity??1:this.preserveOpacity?this.latestValues.opacity:i.opacityExit:e.opacity=r===this?i.opacity===void 0?``:i.opacity:i.opacityExit===void 0?0:i.opacityExit;for(let t in To){if(i[t]===void 0)continue;let{correct:n,applyTo:o,isCSSVariable:s}=To[t],c=a===`none`?i[t]:n(i[t],r);if(o){let t=o.length;for(let n=0;n<t;n++)e[o[n]]=c}else s?this.options.visualElement.renderState.vars[t]=c:e[t]=c}this.options.layoutId&&(e.pointerEvents=r===this?Hs(t?.pointerEvents)||``:`none`)}clearSnapshot(){this.resumeFrom=this.snapshot=void 0}resetTree(){this.root.nodes.forEach(e=>e.currentAnimation?.stop()),this.root.nodes.forEach(rc),this.root.sharedNodes.clear()}}}function Qs(e){e.updateLayout()}function $s(e){let t=e.resumeFrom?.snapshot||e.snapshot;if(e.isLead()&&e.layout&&t&&e.hasListeners(`didUpdate`)){let{layoutBox:n,measuredBox:r}=e.layout,{animationType:i}=e.options,a=t.source!==e.layout.source;if(i===`size`)Ds(e=>{let r=a?t.measuredBox[e]:t.layoutBox[e],i=as(r);r.min=n[e].min,r.max=r.min+i});else if(i===`x`||i===`y`){let e=i===`x`?`y`:`x`;Xo(a?t.measuredBox[e]:t.layoutBox[e],n[e])}else Sc(i,t.layoutBox,n)&&Ds(r=>{let i=a?t.measuredBox[r]:t.layoutBox[r],o=as(n[r]);i.max=i.min+o,e.relativeTarget&&!e.currentAnimation&&(e.isProjectionDirty=!0,e.relativeTarget[r].max=e.relativeTarget[r].min+o)});let o=ja();cs(o,n,t.layoutBox);let s=ja();a?cs(s,e.applyTransform(r,!0),t.measuredBox):cs(s,n,t.layoutBox);let c=!bs(o),l=!1;if(!e.resumeFrom){let r=e.getClosestProjectingParent();if(r&&!r.resumeFrom){let{snapshot:i,layout:a}=r;if(i&&a){let o=e.options.layoutAnchor||void 0,s=Na();fs(s,t.layoutBox,i.layoutBox,o);let c=Na();fs(c,n,a.layoutBox,o),ws(s,c)||(l=!0),r.options.layoutRoot&&(e.relativeTarget=c,e.relativeTargetOrigin=s,e.relativeParent=r)}}}e.notifyListeners(`didUpdate`,{layout:n,snapshot:t,delta:s,layoutDelta:o,hasLayoutChanged:c,hasRelativeLayoutChanged:l})}else if(e.isLead()){let{onExitComplete:t}=e.options;t&&t()}e.options.transition=void 0}function ec(e){Ea.value&&Gs.nodes++,e.parent&&(e.isProjecting()||(e.isProjectionDirty=e.parent.isProjectionDirty),e.isSharedProjectionDirty||=!!(e.isProjectionDirty||e.parent.isProjectionDirty||e.parent.isSharedProjectionDirty),e.isTransformDirty||=e.parent.isTransformDirty)}function tc(e){e.isProjectionDirty=e.isSharedProjectionDirty=e.isTransformDirty=!1}function nc(e){e.clearSnapshot()}function rc(e){e.clearMeasurements()}function ic(e){e.isLayoutDirty=!0,e.updateLayout()}function ac(e){e.isLayoutDirty=!1}function oc(e){e.isAnimationBlocked&&e.layout&&!e.isLayoutDirty&&(e.snapshot=e.layout,e.isLayoutDirty=!0)}function sc(e){let{visualElement:t}=e.options;t&&t.getProps().onBeforeLayoutMeasure&&t.notify(`BeforeLayoutMeasure`),e.resetTransform()}function cc(e){e.finishAnimation(),e.targetDelta=e.relativeTarget=e.target=void 0,e.isProjectionDirty=!0}function lc(e){e.resolveTargetDelta()}function uc(e){e.calcProjection()}function dc(e){e.resetSkewAndRotation()}function fc(e){e.removeLeadSnapshot()}function pc(e,t,n){e.translate=P(t.translate,0,n),e.scale=P(t.scale,1,n),e.origin=t.origin,e.originPoint=t.originPoint}function mc(e,t,n,r){e.min=P(t.min,n.min,r),e.max=P(t.max,n.max,r)}function hc(e,t,n,r){mc(e.x,t.x,n.x,r),mc(e.y,t.y,n.y,r)}function gc(e){return e.animationValues&&e.animationValues.opacityExit!==void 0}var _c={duration:.45,ease:[.4,0,.1,1]},vc=e=>typeof navigator<`u`&&navigator.userAgent&&navigator.userAgent.toLowerCase().includes(e),yc=vc(`applewebkit/`)&&!vc(`chrome/`)?Math.round:O;function bc(e){e.min=yc(e.min),e.max=yc(e.max)}function xc(e){bc(e.x),bc(e.y)}function Sc(e,t,n){return e===`position`||e===`preserve-aspect`&&!os(Ts(t),Ts(n),.2)}function Cc(e){return e!==e.root&&e.scroll?.wasRoot}var wc=Zs({attachResizeListener:(e,t)=>Rs(e,`resize`,t),measureScroll:()=>({x:document.documentElement.scrollLeft||document.body?.scrollLeft||0,y:document.documentElement.scrollTop||document.body?.scrollTop||0}),checkIsScrollRoot:()=>!0}),Tc={current:void 0},Ec=Zs({measureScroll:e=>({x:e.scrollLeft,y:e.scrollTop}),defaultParent:()=>{if(!Tc.current){let e=new wc({});e.mount(window),e.setOptions({layoutScroll:!0}),Tc.current=e}return Tc.current},resetTransform:(e,t)=>{e.style.transform=t===void 0?`none`:t},checkIsScrollRoot:e=>window.getComputedStyle(e).position===`fixed`}),Dc=(0,b.createContext)({transformPagePoint:e=>e,isStatic:!1,reducedMotion:`never`});function Oc(e,t){if(typeof e==`function`)return e(t);e!=null&&(e.current=t)}function kc(...e){return t=>{let n=!1,r=e.map(e=>{let r=Oc(e,t);return!n&&typeof r==`function`&&(n=!0),r});if(n)return()=>{for(let t=0;t<r.length;t++){let n=r[t];typeof n==`function`?n():Oc(e[t],null)}}}}function Ac(...e){return b.useCallback(kc(...e),e)}var jc=class extends b.Component{getSnapshotBeforeUpdate(e){let t=this.props.childRef.current;if(Ui(t)&&e.isPresent&&!this.props.isPresent&&this.props.pop!==!1){let e=t.offsetParent,n=Ui(e)&&e.offsetWidth||0,r=Ui(e)&&e.offsetHeight||0,i=getComputedStyle(t),a=this.props.sizeRef.current;a.height=parseFloat(i.height),a.width=parseFloat(i.width),a.top=t.offsetTop,a.left=t.offsetLeft,a.right=n-a.width-a.left,a.bottom=r-a.height-a.top,a.direction=i.direction}return null}componentDidUpdate(){}render(){return this.props.children}};function Mc({children:e,isPresent:t,anchorX:n,anchorY:r,root:i,pop:a}){let o=(0,b.useId)(),s=(0,b.useRef)(null),c=(0,b.useRef)({width:0,height:0,top:0,left:0,right:0,bottom:0,direction:`ltr`}),{nonce:l}=(0,b.useContext)(Dc),u=Ac(s,a===!1?void 0:e.props?.ref??e?.ref);return(0,b.useInsertionEffect)(()=>{let{width:e,height:u,top:d,left:f,right:p,bottom:m,direction:h}=c.current;if(t||a===!1||!s.current||!e||!u)return;let g=h===`rtl`,_=n===`left`?g?`right: ${p}`:`left: ${f}`:g?`left: ${f}`:`right: ${p}`,v=r===`bottom`?`bottom: ${m}`:`top: ${d}`;s.current.dataset.motionPopId=o;let y=document.createElement(`style`);l&&(y.nonce=l);let b=i??document.head;return b.appendChild(y),y.sheet&&y.sheet.insertRule(`
          [data-motion-pop-id="${o}"] {
            position: absolute !important;
            width: ${e}px !important;
            height: ${u}px !important;
            ${_}px !important;
            ${v}px !important;
          }
        `),()=>{s.current?.removeAttribute(`data-motion-pop-id`),b.contains(y)&&b.removeChild(y)}},[t]),(0,C.jsx)(jc,{isPresent:t,childRef:s,sizeRef:c,pop:a,children:a===!1?e:b.cloneElement(e,{ref:u})})}var Nc=({children:e,initial:t,isPresent:n,onExitComplete:r,custom:i,presenceAffectsLayout:a,mode:o,anchorX:s,anchorY:c,root:l})=>{let u=ae(Pc),d=(0,b.useId)(),f=(0,b.useRef)(n),p=(0,b.useRef)(r);oe(()=>{f.current=n,p.current=r});let m=!0,h=(0,b.useMemo)(()=>(m=!1,{id:d,initial:t,isPresent:n,custom:i,onExitComplete:e=>{u.set(e,!0);for(let e of u.values())if(!e)return;r&&r()},register:e=>(u.set(e,!1),()=>{u.delete(e),!f.current&&!u.size&&p.current?.()})}),[n,u,r]);return a&&m&&(h={...h}),(0,b.useMemo)(()=>{u.forEach((e,t)=>u.set(t,!1))},[n]),b.useEffect(()=>{!n&&!u.size&&r&&r()},[n]),e=(0,C.jsx)(Mc,{pop:o===`popLayout`,isPresent:n,anchorX:s,anchorY:c,root:l,children:e}),(0,C.jsx)(se.Provider,{value:h,children:e})};function Pc(){return new Map}function Fc(e=!0){let t=(0,b.useContext)(se);if(t===null)return[!0,null];let{isPresent:n,onExitComplete:r,register:i}=t,a=(0,b.useId)();(0,b.useEffect)(()=>{if(e)return i(a)},[e]);let o=(0,b.useCallback)(()=>e&&r&&r(a),[a,r,e]);return!n&&r?[!1,o]:[!0]}var Ic=e=>e.key||``;function Lc(e){let t=[];return b.Children.forEach(e,e=>{(0,b.isValidElement)(e)&&t.push(e)}),t}var Rc=({children:e,custom:t,initial:n=!0,onExitComplete:r,presenceAffectsLayout:i=!0,mode:a=`sync`,propagate:o=!1,anchorX:s=`left`,anchorY:c=`top`,root:l})=>{let[u,d]=Fc(o),f=(0,b.useMemo)(()=>Lc(e),[e]),p=o&&!u?[]:f.map(Ic),m=(0,b.useRef)(!0),h=(0,b.useRef)(f),g=ae(()=>new Map),_=(0,b.useRef)(new Set),[v,y]=(0,b.useState)(f),[x,S]=(0,b.useState)(f);oe(()=>{m.current=!1,h.current=f;for(let e=0;e<x.length;e++){let t=Ic(x[e]);p.includes(t)?(g.delete(t),_.current.delete(t)):g.get(t)!==!0&&g.set(t,!1)}},[x,p.length,p.join(`-`)]);let w=[];if(f!==v){let e=[...f];for(let t=0;t<x.length;t++){let n=x[t],r=Ic(n);p.includes(r)||(e.splice(t,0,n),w.push(n))}return a===`wait`&&w.length&&(e=w),S(Lc(e)),y(f),null}let{forceRender:ee}=(0,b.useContext)(ie);return(0,C.jsx)(C.Fragment,{children:x.map(e=>{let v=Ic(e),y=o&&!u?!1:f===x||p.includes(v);return(0,C.jsx)(Nc,{isPresent:y,initial:!m.current||n?void 0:!1,custom:t,presenceAffectsLayout:i,mode:a,root:l,onExitComplete:y?void 0:()=>{if(_.current.has(v))return;if(g.has(v))_.current.add(v),g.set(v,!0);else return;let e=!0;g.forEach(t=>{t||(e=!1)}),e&&(ee?.(),S(h.current),o&&d?.(),r&&r())},anchorX:s,anchorY:c,children:e},v)})})},zc=(0,b.createContext)({strict:!1}),H={animation:[`animate`,`variants`,`whileHover`,`whileTap`,`exit`,`whileInView`,`whileFocus`,`whileDrag`],exit:[`exit`],drag:[`drag`,`dragControls`],focus:[`whileFocus`],hover:[`whileHover`,`onHoverStart`,`onHoverEnd`],tap:[`whileTap`,`onTap`,`onTapStart`,`onTapCancel`],pan:[`onPan`,`onPanStart`,`onPanSessionStart`,`onPanEnd`],inView:[`whileInView`,`onViewportEnter`,`onViewportLeave`],layout:[`layout`,`layoutId`]},Bc=!1;function Vc(){if(Bc)return;let e={};for(let t in H)e[t]={isEnabled:e=>H[t].some(t=>!!e[t])};Ja(e),Bc=!0}function Hc(){return Vc(),Ya()}function Uc(e){let t=Hc();for(let n in e)t[n]={...t[n],...e[n]};Ja(t)}var Wc=new Set(`animate.exit.variants.initial.style.values.variants.transition.transformTemplate.custom.inherit.onBeforeLayoutMeasure.onAnimationStart.onAnimationComplete.onUpdate.onDragStart.onDrag.onDragEnd.onMeasureDragConstraints.onDirectionLock.onDragTransitionEnd._dragX._dragY.onHoverStart.onHoverEnd.onViewportEnter.onViewportLeave.globalTapTarget.propagate.ignoreStrict.viewport`.split(`.`));function Gc(e){return e.startsWith(`while`)||e.startsWith(`drag`)&&e!==`draggable`||e.startsWith(`layout`)||e.startsWith(`onTap`)||e.startsWith(`onPan`)||e.startsWith(`onLayout`)||Wc.has(e)}var Kc=c({default:()=>qc}),qc,Jc=o((()=>{throw qc={},Error(`Could not resolve "@emotion/is-prop-valid" imported by "framer-motion". Is it installed?`)})),Yc=e=>!Gc(e);function Xc(e){typeof e==`function`&&(Yc=t=>t.startsWith(`on`)?!Gc(t):e(t))}try{Xc((Jc(),d(Kc)).default)}catch{}function Zc(e,t,n){let r={};for(let i in e)i===`values`&&typeof e.values==`object`||fi(e[i])||(Yc(i)||n===!0&&Gc(i)||!t&&!Gc(i)||e.draggable&&i.startsWith(`onDrag`))&&(r[i]=e[i]);return r}var Qc=(0,b.createContext)({});function $c(e,t){if(za(e)){let{initial:t,animate:n}=e;return{initial:t===!1||Ia(t)?t:void 0,animate:Ia(n)?n:void 0}}return e.inherit===!1?{}:t}function el(e){let{initial:t,animate:n}=$c(e,(0,b.useContext)(Qc));return(0,b.useMemo)(()=>({initial:t,animate:n}),[tl(t),tl(n)])}function tl(e){return Array.isArray(e)?e.join(` `):e}var nl=()=>({style:{},transform:{},transformOrigin:{},vars:{}});function rl(e,t,n){for(let r in t)!fi(t[r])&&!Eo(r,n)&&(e[r]=t[r])}function il({transformTemplate:e},t){return(0,b.useMemo)(()=>{let n=nl();return xo(n,t,e),Object.assign({},n.vars,n.style)},[t])}function al(e,t){let n=e.style||{},r={};return rl(r,n,e),Object.assign(r,il(e,t)),r}function ol(e,t){let n={},r=al(e,t);return e.drag&&e.dragListener!==!1&&(n.draggable=!1,r.userSelect=r.WebkitUserSelect=r.WebkitTouchCallout=`none`,r.touchAction=e.drag===!0?`none`:`pan-${e.drag===`x`?`y`:`x`}`),e.tabIndex===void 0&&(e.onTap||e.onTapStart||e.whileTap)&&(n.tabIndex=0),n.style=r,n}var sl=()=>({...nl(),attrs:{}});function cl(e,t,n,r){let i=(0,b.useMemo)(()=>{let n=sl();return Po(n,t,Io(r),e.transformTemplate,e.style),{...n.attrs,style:{...n.style}}},[t]);if(e.style){let t={};rl(t,e.style,e),i.style={...t,...i.style}}return i}var ll=[`animate`,`circle`,`defs`,`desc`,`ellipse`,`g`,`image`,`line`,`filter`,`marker`,`mask`,`metadata`,`path`,`pattern`,`polygon`,`polyline`,`rect`,`stop`,`switch`,`symbol`,`svg`,`text`,`tspan`,`use`,`view`];function U(e){return typeof e!=`string`||e.includes(`-`)?!1:!!(ll.indexOf(e)>-1||/[A-Z]/u.test(e))}function ul(e,t,n,{latestValues:r},i,a=!1,o){let s=(o??U(e)?cl:ol)(t,r,i,e),c=Zc(t,typeof e==`string`,a),l=e===b.Fragment?{}:{...c,...s,ref:n},{children:u}=t,d=(0,b.useMemo)(()=>fi(u)?u.get():u,[u]);return(0,b.createElement)(e,{...l,children:d})}function dl({scrapeMotionValuesFromProps:e,createRenderState:t},n,r,i){return{latestValues:fl(n,r,i,e),renderState:t()}}function fl(e,t,n,r){let i={},a=r(e,{});for(let e in a)i[e]=Hs(a[e]);let{initial:o,animate:s}=e,c=za(e),l=Ba(e);t&&l&&!c&&e.inherit!==!1&&(o===void 0&&(o=t.initial),s===void 0&&(s=t.animate));let u=n?n.initial===!1:!1;u||=o===!1;let d=u?s:o;if(d&&typeof d!=`boolean`&&!Fa(d)){let t=Array.isArray(d)?d:[d];for(let n=0;n<t.length;n++){let r=ai(e,t[n]);if(r){let{transitionEnd:e,transition:t,...n}=r;for(let e in n){let t=n[e];if(Array.isArray(t)){let e=u?t.length-1:0;t=t[e]}t!==null&&(i[e]=t)}for(let t in e)i[t]=e[t]}}}return i}var pl=e=>(t,n)=>{let r=(0,b.useContext)(Qc),i=(0,b.useContext)(se),a=()=>dl(e,t,r,i);return n?a():ae(a)},ml=pl({scrapeMotionValuesFromProps:Do,createRenderState:nl}),hl=pl({scrapeMotionValuesFromProps:Ro,createRenderState:sl}),gl=Symbol.for(`motionComponentSymbol`);function _l(e,t,n){let r=(0,b.useRef)(n);(0,b.useInsertionEffect)(()=>{r.current=n});let i=(0,b.useRef)(null);return(0,b.useCallback)(n=>{n&&e.onMount?.(n),t&&(n?t.mount(n):t.unmount());let a=r.current;if(typeof a==`function`)if(n){let e=a(n);typeof e==`function`&&(i.current=e)}else i.current?(i.current(),i.current=null):a(n);else a&&(a.current=n)},[t])}var vl=(0,b.createContext)({});function yl(e){return e&&typeof e==`object`&&Object.prototype.hasOwnProperty.call(e,`current`)}function bl(e,t,n,r,i,a){let{visualElement:o}=(0,b.useContext)(Qc),s=(0,b.useContext)(zc),c=(0,b.useContext)(se),l=(0,b.useContext)(Dc),u=l.reducedMotion,d=l.skipAnimations,f=(0,b.useRef)(null),p=(0,b.useRef)(!1);r||=s.renderer,!f.current&&r&&(f.current=r(e,{visualState:t,parent:o,props:n,presenceContext:c,blockInitialAnimation:c?c.initial===!1:!1,reducedMotionConfig:u,skipAnimations:d,isSVG:a}),p.current&&f.current&&(f.current.manuallyAnimateOnMount=!0));let m=f.current,h=(0,b.useContext)(vl);m&&!m.projection&&i&&(m.type===`html`||m.type===`svg`)&&xl(f.current,n,i,h);let g=(0,b.useRef)(!1);(0,b.useInsertionEffect)(()=>{m&&g.current&&m.update(n,c)});let _=n[gi],v=(0,b.useRef)(!!_&&typeof window<`u`&&!window.MotionHandoffIsComplete?.(_)&&window.MotionHasOptimisedAnimation?.(_));return oe(()=>{p.current=!0,m&&(g.current=!0,window.MotionIsMounted=!0,m.updateFeatures(),m.scheduleRenderMicrotask(),v.current&&m.animationState&&m.animationState.animateChanges())}),(0,b.useEffect)(()=>{m&&(!v.current&&m.animationState&&m.animationState.animateChanges(),v.current&&=(queueMicrotask(()=>{window.MotionHandoffMarkAsComplete?.(_)}),!1),m.enteringChildren=void 0)}),m}function xl(e,t,n,r){let{layoutId:i,layout:a,drag:o,dragConstraints:s,layoutScroll:c,layoutRoot:l,layoutAnchor:u,layoutCrossfade:d}=t;e.projection=new n(e.latestValues,t[`data-framer-portal-id`]?void 0:Sl(e.parent)),e.projection.setOptions({layoutId:i,layout:a,alwaysMeasureLayout:!!o||s&&yl(s),visualElement:e,animationType:typeof a==`string`?a:`both`,initialPromotionConfig:r,crossfade:d,layoutScroll:c,layoutRoot:l,layoutAnchor:u})}function Sl(e){if(e)return e.options.allowProjection===!1?Sl(e.parent):e.projection}function Cl(e,{forwardMotionProps:t=!1,type:n}={},r,i){r&&Uc(r);let a=n?n===`svg`:U(e),o=a?hl:ml;function s(n,s){let c,l={...(0,b.useContext)(Dc),...n,layoutId:wl(n)},{isStatic:u}=l,d=el(n),f=o(n,u);if(!u&&typeof window<`u`){Tl(l,r);let t=El(l);c=t.MeasureLayout,d.visualElement=bl(e,f,l,i,t.ProjectionNode,a)}return(0,C.jsxs)(Qc.Provider,{value:d,children:[c&&d.visualElement?(0,C.jsx)(c,{visualElement:d.visualElement,...l}):null,ul(e,n,_l(f,d.visualElement,s),f,u,t,a)]})}s.displayName=`motion.${typeof e==`string`?e:`create(${e.displayName??e.name??``})`}`;let c=(0,b.forwardRef)(s);return c[gl]=e,c}function wl({layoutId:e}){let t=(0,b.useContext)(ie).id;return t&&e!==void 0?t+`-`+e:e}function Tl(e,t){(0,b.useContext)(zc).strict}function El(e){let{drag:t,layout:n}=Hc();if(!t&&!n)return{};let r={...t,...n};return{MeasureLayout:t?.isEnabled(e)||n?.isEnabled(e)?r.MeasureLayout:void 0,ProjectionNode:r.ProjectionNode}}function Dl(e,t){if(typeof Proxy>`u`)return Cl;let n=new Map,r=(n,r)=>Cl(n,r,e,t);return new Proxy((e,t)=>r(e,t),{get:(i,a)=>a===`create`?r:(n.has(a)||n.set(a,Cl(a,void 0,e,t)),n.get(a))})}var Ol=(e,t)=>t.isSVG??U(e)?new zo(t):new ko(t,{allowProjection:e!==b.Fragment}),kl=class extends Qa{constructor(e){super(e),e.animationState||=Ko(e)}updateAnimationControlsSubscription(){let{animate:e}=this.node.getProps();Fa(e)&&(this.unmountControls=e.subscribe(this.node))}mount(){this.updateAnimationControlsSubscription()}update(){let{animate:e}=this.node.getProps(),{animate:t}=this.node.prevProps||{};e!==t&&this.updateAnimationControlsSubscription()}unmount(){this.node.animationState.reset(),this.unmountControls?.()}},Al=0,jl={animation:{Feature:kl},exit:{Feature:class extends Qa{constructor(){super(...arguments),this.id=Al++,this.isExitComplete=!1}update(){if(!this.node.presenceContext)return;let{isPresent:e,onExitComplete:t}=this.node.presenceContext,{isPresent:n}=this.node.prevPresenceContext||{};if(!this.node.animationState||e===n)return;if(e&&n===!1){if(this.isExitComplete){let{initial:e,custom:t}=this.node.getProps();if(typeof e==`string`||typeof e==`object`&&e&&!Array.isArray(e)){let n=oi(this.node,e,t);if(n){let{transition:e,transitionEnd:t,...r}=n;for(let e in r)this.node.getValue(e)?.jump(r[e])}}this.node.animationState.reset(),this.node.animationState.animateChanges()}else this.node.animationState.setActive(`exit`,!1);this.isExitComplete=!1;return}let r=this.node.animationState.setActive(`exit`,!e);t&&!e&&r.then(()=>{this.isExitComplete=!0,t(this.id)})}mount(){let{register:e,onExitComplete:t}=this.node.presenceContext||{};t&&t(this.id),e&&(this.unmount=e(this.id))}unmount(){}}}};function Ml(e){return{point:{x:e.pageX,y:e.pageY}}}var Nl=e=>t=>$i(t)&&e(t,Ml(t));function Pl(e,t,n,r){return Rs(e,t,Nl(n),r)}var Fl=({current:e})=>e?e.ownerDocument.defaultView:null,Il=(e,t)=>Math.abs(e-t);function Ll(e,t){let n=Il(e.x,t.x),r=Il(e.y,t.y);return Math.sqrt(n**2+r**2)}var Rl=new Set([`auto`,`scroll`]),zl=class{constructor(e,t,{transformPagePoint:n,contextWindow:r=window,dragSnapToOrigin:i=!1,distanceThreshold:a=3,element:o}={}){if(this.startEvent=null,this.lastMoveEvent=null,this.lastMoveEventInfo=null,this.lastRawMoveEventInfo=null,this.handlers={},this.contextWindow=window,this.scrollPositions=new Map,this.removeScrollListeners=null,this.onElementScroll=e=>{this.handleScroll(e.target)},this.onWindowScroll=()=>{this.handleScroll(window)},this.updatePoint=()=>{if(!(this.lastMoveEvent&&this.lastMoveEventInfo))return;this.lastRawMoveEventInfo&&(this.lastMoveEventInfo=Bl(this.lastRawMoveEventInfo,this.transformPagePoint));let e=G(this.lastMoveEventInfo,this.history),t=this.startEvent!==null,n=Ll(e.offset,{x:0,y:0})>=this.distanceThreshold;if(!t&&!n)return;let{point:r}=e,{timestamp:i}=Ke;this.history.push({...r,timestamp:i});let{onStart:a,onMove:o}=this.handlers;t||(a&&a(this.lastMoveEvent,e),this.startEvent=this.lastMoveEvent),o&&o(this.lastMoveEvent,e)},this.handlePointerMove=(e,t)=>{this.lastMoveEvent=e,this.lastRawMoveEventInfo=t,this.lastMoveEventInfo=Bl(t,this.transformPagePoint),A.update(this.updatePoint,!0)},this.handlePointerUp=(e,t)=>{this.end();let{onEnd:n,onSessionEnd:r,resumeAnimation:i}=this.handlers;if((this.dragSnapToOrigin||!this.startEvent)&&i&&i(),!(this.lastMoveEvent&&this.lastMoveEventInfo))return;let a=G(e.type===`pointercancel`?this.lastMoveEventInfo:Bl(t,this.transformPagePoint),this.history);this.startEvent&&n&&n(e,a),r&&r(e,a)},!$i(e))return;this.dragSnapToOrigin=i,this.handlers=t,this.transformPagePoint=n,this.distanceThreshold=a,this.contextWindow=r||window;let s=Bl(Ml(e),this.transformPagePoint),{point:c}=s,{timestamp:l}=Ke;this.history=[{...c,timestamp:l}];let{onSessionStart:u}=t;u&&u(e,G(s,this.history));let d={passive:!0,capture:!0};this.removeListeners=k(Pl(this.contextWindow,`pointermove`,this.handlePointerMove,d),Pl(this.contextWindow,`pointerup`,this.handlePointerUp,d),Pl(this.contextWindow,`pointercancel`,this.handlePointerUp,d)),o&&this.startScrollTracking(o)}startScrollTracking(e){let t=e.parentElement;for(;t;){let e=getComputedStyle(t);(Rl.has(e.overflowX)||Rl.has(e.overflowY))&&this.scrollPositions.set(t,{x:t.scrollLeft,y:t.scrollTop}),t=t.parentElement}this.scrollPositions.set(window,{x:window.scrollX,y:window.scrollY}),window.addEventListener(`scroll`,this.onElementScroll,{capture:!0}),window.addEventListener(`scroll`,this.onWindowScroll),this.removeScrollListeners=()=>{window.removeEventListener(`scroll`,this.onElementScroll,{capture:!0}),window.removeEventListener(`scroll`,this.onWindowScroll)}}handleScroll(e){let t=this.scrollPositions.get(e);if(!t)return;let n=e===window,r=n?{x:window.scrollX,y:window.scrollY}:{x:e.scrollLeft,y:e.scrollTop},i={x:r.x-t.x,y:r.y-t.y};i.x===0&&i.y===0||(n?this.lastMoveEventInfo&&(this.lastMoveEventInfo.point.x+=i.x,this.lastMoveEventInfo.point.y+=i.y):this.history.length>0&&(this.history[0].x-=i.x,this.history[0].y-=i.y),this.scrollPositions.set(e,r),A.update(this.updatePoint,!0))}updateHandlers(e){this.handlers=e}end(){this.removeListeners&&this.removeListeners(),this.removeScrollListeners&&this.removeScrollListeners(),this.scrollPositions.clear(),Ge(this.updatePoint)}};function Bl(e,t){return t?{point:t(e.point)}:e}function W(e,t){return{x:e.x-t.x,y:e.y-t.y}}function G({point:e},t){return{point:e,delta:W(e,q(t)),offset:W(e,K(t)),velocity:J(t,.1)}}function K(e){return e[0]}function q(e){return e[e.length-1]}function J(e,t){if(e.length<2)return{x:0,y:0};let n=e.length-1,r=null,i=q(e);for(;n>=0&&(r=e[n],!(i.timestamp-r.timestamp>ge(t)));)n--;if(!r)return{x:0,y:0};r===e[0]&&e.length>2&&i.timestamp-r.timestamp>ge(t)*2&&(r=e[1]);let a=_e(i.timestamp-r.timestamp);if(a===0)return{x:0,y:0};let o={x:(i.x-r.x)/a,y:(i.y-r.y)/a};return o.x===1/0&&(o.x=0),o.y===1/0&&(o.y=0),o}function Vl(e,{min:t,max:n},r){return t!==void 0&&e<t?e=r?P(t,e,r.min):Math.max(e,t):n!==void 0&&e>n&&(e=r?P(n,e,r.max):Math.min(e,n)),e}function Hl(e,t,n){return{min:t===void 0?void 0:e.min+t,max:n===void 0?void 0:e.max+n-(e.max-e.min)}}function Ul(e,{top:t,left:n,bottom:r,right:i}){return{x:Hl(e.x,n,i),y:Hl(e.y,t,r)}}function Wl(e,t){let n=t.min-e.min,r=t.max-e.max;return t.max-t.min<e.max-e.min&&([n,r]=[r,n]),{min:n,max:r}}function Gl(e,t){return{x:Wl(e.x,t.x),y:Wl(e.y,t.y)}}function Kl(e,t){let n=.5,r=as(e),i=as(t);return i>r?n=me(t.min,t.max-r,e.min):r>i&&(n=me(e.min,e.max-i,t.min)),E(0,1,n)}function ql(e,t){let n={};return t.min!==void 0&&(n.min=t.min-e.min),t.max!==void 0&&(n.max=t.max-e.min),n}var Jl=.35;function Yl(e=Jl){return e===!1?e=0:e===!0&&(e=Jl),{x:Xl(e,`left`,`right`),y:Xl(e,`top`,`bottom`)}}function Xl(e,t,n){return{min:Zl(e,t),max:Zl(e,n)}}function Zl(e,t){return typeof e==`number`?e:e[t]||0}var Ql=new WeakMap,$l=class{constructor(e){this.openDragLock=null,this.isDragging=!1,this.currentDirection=null,this.originPoint={x:0,y:0},this.constraints=!1,this.hasMutatedConstraints=!1,this.elastic=Na(),this.latestPointerEvent=null,this.latestPanInfo=null,this.visualElement=e}start(e,{snapToCursor:t=!1,distanceThreshold:n}={}){let{presenceContext:r}=this.visualElement;if(r&&r.isPresent===!1)return;let i=e=>{t&&this.snapToCursor(Ml(e).point),this.stopAnimation()},a=(e,t)=>{let{drag:n,dragPropagation:r,onDragStart:i}=this.getProps();if(n&&!r&&(this.openDragLock&&this.openDragLock(),this.openDragLock=Ji(n),!this.openDragLock))return;this.latestPointerEvent=e,this.latestPanInfo=t,this.isDragging=!0,this.currentDirection=null,this.resolveConstraints(),this.visualElement.projection&&(this.visualElement.projection.isAnimationBlocked=!0,this.visualElement.projection.target=void 0),Ds(e=>{let t=this.getAxisMotionValue(e).get()||0;if(vt.test(t)){let{projection:n}=this.visualElement;if(n&&n.layout){let r=n.layout.layoutBox[e];r&&(t=as(r)*(parseFloat(t)/100))}}this.originPoint[e]=t}),i&&A.update(()=>i(e,t),!1,!0),mi(this.visualElement,`transform`);let{animationState:a}=this.visualElement;a&&a.setActive(`whileDrag`,!0)},o=(e,t)=>{this.latestPointerEvent=e,this.latestPanInfo=t;let{dragPropagation:n,dragDirectionLock:r,onDirectionLock:i,onDrag:a}=this.getProps();if(!n&&!this.openDragLock)return;let{offset:o}=t;if(r&&this.currentDirection===null){this.currentDirection=ru(o),this.currentDirection!==null&&i&&i(this.currentDirection);return}this.updateAxis(`x`,t.point,o),this.updateAxis(`y`,t.point,o),this.visualElement.render(),a&&A.update(()=>a(e,t),!1,!0)},s=(e,t)=>{this.latestPointerEvent=e,this.latestPanInfo=t,this.stop(e,t),this.latestPointerEvent=null,this.latestPanInfo=null},c=()=>{let{dragSnapToOrigin:e}=this.getProps();(e||this.constraints)&&this.startAnimation({x:0,y:0})},{dragSnapToOrigin:l}=this.getProps();this.panSession=new zl(e,{onSessionStart:i,onStart:a,onMove:o,onSessionEnd:s,resumeAnimation:c},{transformPagePoint:this.visualElement.getTransformPagePoint(),dragSnapToOrigin:l,distanceThreshold:n,contextWindow:Fl(this.visualElement),element:this.visualElement.current})}stop(e,t){let n=e||this.latestPointerEvent,r=t||this.latestPanInfo,i=this.isDragging;if(this.cancel(),!i||!r||!n)return;let{velocity:a}=r;this.startAnimation(a);let{onDragEnd:o}=this.getProps();o&&A.postRender(()=>o(n,r))}cancel(){this.isDragging=!1;let{projection:e,animationState:t}=this.visualElement;e&&(e.isAnimationBlocked=!1),this.endPanSession();let{dragPropagation:n}=this.getProps();!n&&this.openDragLock&&(this.openDragLock(),this.openDragLock=null),t&&t.setActive(`whileDrag`,!1)}endPanSession(){this.panSession&&this.panSession.end(),this.panSession=void 0}updateAxis(e,t,n){let{drag:r}=this.getProps();if(!n||!nu(e,r,this.currentDirection))return;let i=this.getAxisMotionValue(e),a=this.originPoint[e]+n[e];this.constraints&&this.constraints[e]&&(a=Vl(a,this.constraints[e],this.elastic[e])),i.set(a)}resolveConstraints(){let{dragConstraints:e,dragElastic:t}=this.getProps(),n=this.visualElement.projection&&!this.visualElement.projection.layout?this.visualElement.projection.measure(!1):this.visualElement.projection?.layout,r=this.constraints;e&&yl(e)?this.constraints||=this.resolveRefConstraints():e&&n?this.constraints=Ul(n.layoutBox,e):this.constraints=!1,this.elastic=Yl(t),r!==this.constraints&&!yl(e)&&n&&this.constraints&&!this.hasMutatedConstraints&&Ds(e=>{this.constraints!==!1&&this.getAxisMotionValue(e)&&(this.constraints[e]=ql(n.layoutBox[e],this.constraints[e]))})}resolveRefConstraints(){let{dragConstraints:e,onMeasureDragConstraints:t}=this.getProps();if(!e||!yl(e))return!1;let n=e.current,{projection:r}=this.visualElement;if(!r||!r.layout)return!1;r.root&&(r.root.scroll=void 0,r.root.updateScroll());let i=_o(n,r.root,this.visualElement.getTransformPagePoint()),a=Gl(r.layout.layoutBox,i);if(t){let e=t(eo(a));this.hasMutatedConstraints=!!e,e&&(a=$a(e))}return a}startAnimation(e){let{drag:t,dragMomentum:n,dragElastic:r,dragTransition:i,dragSnapToOrigin:a,onDragTransitionEnd:o}=this.getProps(),s=this.constraints||{},c=Ds(o=>{if(!nu(o,t,this.currentDirection))return;let c=s&&s[o]||{};(a===!0||a===o)&&(c={min:0,max:0});let l=r?200:1e6,u=r?40:1e7,d={type:`inertia`,velocity:n?e[o]:0,bounceStiffness:l,bounceDamping:u,timeConstant:750,restDelta:1,restSpeed:10,...i,...c};return this.startAxisValueAnimation(o,d)});return Promise.all(c).then(o)}startAxisValueAnimation(e,t){let n=this.getAxisMotionValue(e);return mi(this.visualElement,e),n.start(ei(e,n,0,t,this.visualElement,!1))}stopAnimation(){Ds(e=>this.getAxisMotionValue(e).stop())}getAxisMotionValue(e){let t=`_drag${e.toUpperCase()}`;return this.visualElement.getProps()[t]||this.visualElement.getValue(e,this.visualElement.latestValues[e]??0)}snapToCursor(e){Ds(t=>{let{drag:n}=this.getProps();if(!nu(t,n,this.currentDirection))return;let{projection:r}=this.visualElement,i=this.getAxisMotionValue(t);if(r&&r.layout){let{min:n,max:a}=r.layout.layoutBox[t],o=i.get()||0;i.set(e[t]-P(n,a,.5)+o)}})}scalePositionWithinConstraints(){if(!this.visualElement.current)return;let{drag:e,dragConstraints:t}=this.getProps(),{projection:n}=this.visualElement;if(!yl(t)||!n||!this.constraints)return;this.stopAnimation();let r={x:0,y:0};Ds(e=>{let t=this.getAxisMotionValue(e);if(t&&this.constraints!==!1){let n=t.get();r[e]=Kl({min:n,max:n},this.constraints[e])}});let{transformTemplate:i}=this.visualElement.getProps();this.visualElement.current.style.transform=i?i({},``):`none`,n.root&&n.root.updateScroll(),n.updateLayout(),this.constraints=!1,this.resolveConstraints(),Ds(t=>{if(!nu(t,e,null))return;let n=this.getAxisMotionValue(t),{min:i,max:a}=this.constraints[t];n.set(P(i,a,r[t]))}),this.visualElement.render()}addListeners(){if(!this.visualElement.current)return;Ql.set(this.visualElement,this);let e=this.visualElement.current,t=Pl(e,`pointerdown`,t=>{let{drag:n,dragListener:r=!0}=this.getProps(),i=t.target,a=i!==e&&ra(i);n&&r&&!a&&this.start(t)}),n,r=()=>{let{dragConstraints:t}=this.getProps();yl(t)&&t.current&&(this.constraints=this.resolveRefConstraints(),n||=tu(e,t.current,()=>this.scalePositionWithinConstraints()))},{projection:i}=this.visualElement,a=i.addEventListener(`measure`,r);i&&!i.layout&&(i.root&&i.root.updateScroll(),i.updateLayout()),A.read(r);let o=Rs(window,`resize`,()=>this.scalePositionWithinConstraints()),s=i.addEventListener(`didUpdate`,(({delta:e,hasLayoutChanged:t})=>{this.isDragging&&t&&(Ds(t=>{let n=this.getAxisMotionValue(t);n&&(this.originPoint[t]+=e[t].translate,n.set(n.get()+e[t].translate))}),this.visualElement.render())}));return()=>{o(),t(),a(),s&&s(),n&&n()}}getProps(){let e=this.visualElement.getProps(),{drag:t=!1,dragDirectionLock:n=!1,dragPropagation:r=!1,dragConstraints:i=!1,dragElastic:a=Jl,dragMomentum:o=!0}=e;return{...e,drag:t,dragDirectionLock:n,dragPropagation:r,dragConstraints:i,dragElastic:a,dragMomentum:o}}};function eu(e){let t=!0;return()=>{if(t){t=!1;return}e()}}function tu(e,t,n){let r=Ta(e,eu(n)),i=Ta(t,eu(n));return()=>{r(),i()}}function nu(e,t,n){return(t===!0||t===e)&&(n===null||n===e)}function ru(e,t=10){let n=null;return Math.abs(e.y)>t?n=`y`:Math.abs(e.x)>t&&(n=`x`),n}var iu=class extends Qa{constructor(e){super(e),this.removeGroupControls=O,this.removeListeners=O,this.controls=new $l(e)}mount(){let{dragControls:e}=this.node.getProps();e&&(this.removeGroupControls=e.subscribe(this.controls)),this.removeListeners=this.controls.addListeners()||O}update(){let{dragControls:e}=this.node.getProps(),{dragControls:t}=this.node.prevProps||{};e!==t&&(this.removeGroupControls(),e&&(this.removeGroupControls=e.subscribe(this.controls)))}unmount(){this.removeGroupControls(),this.removeListeners(),this.controls.isDragging||this.controls.endPanSession()}},au=e=>(t,n)=>{e&&A.update(()=>e(t,n),!1,!0)},ou=class extends Qa{constructor(){super(...arguments),this.removePointerDownListener=O}onPointerDown(e){this.session=new zl(e,this.createPanHandlers(),{transformPagePoint:this.node.getTransformPagePoint(),contextWindow:Fl(this.node)})}createPanHandlers(){let{onPanSessionStart:e,onPanStart:t,onPan:n,onPanEnd:r}=this.node.getProps();return{onSessionStart:au(e),onStart:au(t),onMove:au(n),onEnd:(e,t)=>{delete this.session,r&&A.postRender(()=>r(e,t))}}}mount(){this.removePointerDownListener=Pl(this.node.current,`pointerdown`,e=>this.onPointerDown(e))}update(){this.session&&this.session.updateHandlers(this.createPanHandlers())}unmount(){this.removePointerDownListener(),this.session&&this.session.end()}},su=!1,cu=class extends b.Component{componentDidMount(){let{visualElement:e,layoutGroup:t,switchLayoutGroup:n,layoutId:r}=this.props,{projection:i}=e;i&&(t.group&&t.group.add(i),n&&n.register&&r&&n.register(i),su&&i.root.didUpdate(),i.addEventListener(`animationComplete`,()=>{this.safeToRemove()}),i.setOptions({...i.options,layoutDependency:this.props.layoutDependency,onExitComplete:()=>this.safeToRemove()})),Ws.hasEverUpdated=!0}getSnapshotBeforeUpdate(e){let{layoutDependency:t,visualElement:n,drag:r,isPresent:i}=this.props,{projection:a}=n;return a?(a.isPresent=i,e.layoutDependency!==t&&a.setOptions({...a.options,layoutDependency:t}),su=!0,r||e.layoutDependency!==t||t===void 0||e.isPresent!==i?a.willUpdate():this.safeToRemove(),e.isPresent!==i&&(i?a.promote():a.relegate()||A.postRender(()=>{let e=a.getStack();(!e||!e.members.length)&&this.safeToRemove()})),null):null}componentDidUpdate(){let{visualElement:e,layoutAnchor:t}=this.props,{projection:n}=e;n&&(n.options.layoutAnchor=t,n.root.didUpdate(),Wi.postRender(()=>{!n.currentAnimation&&n.isLead()&&this.safeToRemove()}))}componentWillUnmount(){let{visualElement:e,layoutGroup:t,switchLayoutGroup:n}=this.props,{projection:r}=e;su=!0,r&&(r.scheduleCheckAfterUnmount(),t&&t.group&&t.group.remove(r),n&&n.deregister&&n.deregister(r))}safeToRemove(){let{safeToRemove:e}=this.props;e&&e()}render(){return null}};function lu(e){let[t,n]=Fc(),r=(0,b.useContext)(ie);return(0,C.jsx)(cu,{...e,layoutGroup:r,switchLayoutGroup:(0,b.useContext)(vl),isPresent:t,safeToRemove:n})}var uu={pan:{Feature:ou},drag:{Feature:iu,ProjectionNode:Ec,MeasureLayout:lu}};function du(e,t,n){let{props:r}=e;e.animationState&&r.whileHover&&e.animationState.setActive(`whileHover`,n===`Start`);let i=r[`onHover`+n];i&&A.postRender(()=>i(t,Ml(t)))}var fu=class extends Qa{mount(){let{current:e}=this.node;e&&(this.unmount=Zi(e,(e,t)=>(du(this.node,t,`Start`),e=>du(this.node,e,`End`))))}unmount(){}},pu=class extends Qa{constructor(){super(...arguments),this.isActive=!1}onFocus(){let e=!1;try{e=this.node.current.matches(`:focus-visible`)}catch{e=!0}!e||!this.node.animationState||(this.node.animationState.setActive(`whileFocus`,!0),this.isActive=!0)}onBlur(){!this.isActive||!this.node.animationState||(this.node.animationState.setActive(`whileFocus`,!1),this.isActive=!1)}mount(){this.unmount=k(Rs(this.node.current,`focus`,()=>this.onFocus()),Rs(this.node.current,`blur`,()=>this.onBlur()))}unmount(){}};function mu(e,t,n){let{props:r}=e;if(e.current instanceof HTMLButtonElement&&e.current.disabled)return;e.animationState&&r.whileTap&&e.animationState.setActive(`whileTap`,n===`Start`);let i=r[`onTap`+(n===`End`?``:n)];i&&A.postRender(()=>i(t,Ml(t)))}var hu=class extends Qa{mount(){let{current:e}=this.node;if(!e)return;let{globalTapTarget:t,propagate:n}=this.node.props;this.unmount=ua(e,(e,t)=>(mu(this.node,t,`Start`),(e,{success:t})=>mu(this.node,e,t?`End`:`Cancel`)),{useGlobalTarget:t,stopPropagation:n?.tap===!1})}unmount(){}},gu=new WeakMap,_u=new WeakMap,vu=e=>{let t=gu.get(e.target);t&&t(e)},yu=e=>{e.forEach(vu)};function bu({root:e,...t}){let n=e||document;_u.has(n)||_u.set(n,{});let r=_u.get(n),i=JSON.stringify(t);return r[i]||(r[i]=new IntersectionObserver(yu,{root:e,...t})),r[i]}function xu(e,t,n){let r=bu(t);return gu.set(e,n),r.observe(e),()=>{gu.delete(e),r.unobserve(e)}}var Su={some:0,all:1},Cu=class extends Qa{constructor(){super(...arguments),this.hasEnteredView=!1,this.isInView=!1}startObserver(){this.stopObserver?.();let{viewport:e={}}=this.node.getProps(),{root:t,margin:n,amount:r=`some`,once:i}=e,a={root:t?t.current:void 0,rootMargin:n,threshold:typeof r==`number`?r:Su[r]},o=e=>{let{isIntersecting:t}=e;if(this.isInView===t||(this.isInView=t,i&&!t&&this.hasEnteredView))return;t&&(this.hasEnteredView=!0),this.node.animationState&&this.node.animationState.setActive(`whileInView`,t);let{onViewportEnter:n,onViewportLeave:r}=this.node.getProps(),a=t?n:r;a&&a(e)};this.stopObserver=xu(this.node.current,a,o)}mount(){this.startObserver()}update(){if(typeof IntersectionObserver>`u`)return;let{props:e,prevProps:t}=this.node;[`amount`,`margin`,`root`].some(wu(e,t))&&this.startObserver()}unmount(){this.stopObserver?.(),this.hasEnteredView=!1,this.isInView=!1}};function wu({viewport:e={}},{viewport:t={}}={}){return n=>e[n]!==t[n]}var Tu={inView:{Feature:Cu},tap:{Feature:hu},focus:{Feature:pu},hover:{Feature:fu}},Eu={layout:{ProjectionNode:Ec,MeasureLayout:lu}},Du=Dl({...jl,...Tu,...uu,...Eu},Ol),Ou=e=>(e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g)??[]).join(`-`).toLowerCase();function ku(e,t,n=[]){if(t==null)throw Error(`[lucide]: iconNode is required when icon name is used`);return{name:Ou(e),size:24,node:t,...n.length>0?{aliases:n}:{}}}var Au=e=>{let t=``,n=!1;for(let r of e){if(r===`-`||r===`_`||r<=` `){n=t.length>0;continue}t.length===0?t+=r.toLowerCase():t+=n?r.toUpperCase():r,n=!1}return t},ju=e=>{let t=Au(e);return t.charAt(0).toUpperCase()+t.slice(1)},Mu=(...e)=>{let t=new Set;for(let n of e)if(typeof n==`string`)for(let e of n.split(/\s+/))e&&t.add(e);return[...t].join(` `)},Nu={xmlns:`http://www.w3.org/2000/svg`,width:24,height:24,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,"stroke-width":2,"stroke-linecap":`round`,"stroke-linejoin":`round`};function Pu(e){return e!=null}function Fu(e,t={}){let n=t.attributeNames??{},r=e=>n[e]??e,i=e.size??e.width??Nu.width,a=e.size??e.height??Nu.height,o=e.aliases?.filter(e=>typeof e==`string`&&e.trim()!==``).map(e=>`lucide-${e}`)??[],s=[...e.name?[`lucide-${e.name}`]:[],...o],c=t.className?.split(` `).filter(Boolean)??[],l=t.includeDefaultClasses===!1?Mu(...c):Mu(`lucide`,...s,...c),u=t.strokeWidth??Nu[`stroke-width`];if(t.absoluteStrokeWidth){let n=Number(u)*Number(e.size??e.width??Nu.width)/Number(t.size??t.width??Nu.width);Number.isFinite(n)&&(u=n)}return[`svg`,{...Object.entries(Nu).reduce((e,[t,n])=>(e[r(t)]=n,e),{}),...`color`in t&&t.color&&{[r(`stroke`)]:t.color},...`size`in t&&Pu(t.size)&&{[r(`width`)]:t.size,[r(`height`)]:t.size},...`width`in t&&Pu(t.width)&&{[r(`width`)]:t.width},...`height`in t&&Pu(t.height)&&{[r(`height`)]:t.height},[r(`stroke-width`)]:u,...l&&{[r(`class`)]:l},[r(`viewBox`)]:`0 0 ${i} ${a}`,...t.hasA11yProp===!1?{[r(`aria-hidden`)]:`true`}:{},...`attributes`in t&&t.attributes},e.node.map(e=>{let[n,i,a]=e,o=t.nonScalingStroke?{[r(`vector-effect`)]:`non-scaling-stroke`,...i}:i;return a?[n,o,a]:[n,o]})]}function Iu(e,t={}){return Fu(e,{...t,attributeNames:{...t.attributeNames,class:`className`,"stroke-width":`strokeWidth`,"stroke-linecap":`strokeLinecap`,"stroke-linejoin":`strokeLinejoin`,"vector-effect":`vectorEffect`}})}var Lu=e=>{if(typeof e!=`object`||!e)return!1;for(let t in e)if(Object.prototype.hasOwnProperty.call(e,t)&&(t.startsWith(`aria-`)||t===`role`||t===`title`)&&e[t]!=null)return!0;return!1},Ru=(0,b.createContext)({}),zu=()=>(0,b.useContext)(Ru),Bu=(0,b.forwardRef)(({color:e,size:t,width:n,height:r,strokeWidth:i,absoluteStrokeWidth:a,nonScalingStroke:o,className:s=``,children:c,iconNode:l=[],icon:u={node:l,aliases:[],size:24},...d},f)=>{let{size:p=24,strokeWidth:m=2,absoluteStrokeWidth:h=!1,nonScalingStroke:g=!1,color:_=`currentColor`,className:v=``}=zu()??{},y=Lu(d),[x,S,C=[]]=Iu(u,{color:e??_,width:n??t??p,height:r??t??p,strokeWidth:i??m,absoluteStrokeWidth:a??h,nonScalingStroke:o??g,className:Mu(v,s),hasA11yProp:y,attributes:d});return(0,b.createElement)(x,{ref:f,...S},[...C.map(([e,t])=>(0,b.createElement)(e,t)),...Array.isArray(c)?c:[c]])});function Y(e,t=[],n=[]){let r=typeof e==`string`?ku(e,t,n):e,i=(0,b.forwardRef)(({className:e,...t},n)=>(0,b.createElement)(Bu,{ref:n,icon:r,className:e,...t}));return r.name&&(i.displayName=ju(r.name)),i}var Vu={name:`arrow-left`,size:24,node:[[`path`,{d:`m12 19-7-7 7-7`,key:`1l729n`}],[`path`,{d:`M19 12H5`,key:`x3x0zl`}]]};Vu.node;var Hu=Y(Vu),Uu={name:`arrow-right`,size:24,node:[[`path`,{d:`M5 12h14`,key:`1ays0h`}],[`path`,{d:`m12 5 7 7-7 7`,key:`xquz4c`}]]};Uu.node;var Wu=Y(Uu),Gu={name:`award`,size:24,node:[[`path`,{d:`m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526`,key:`1yiouv`}],[`circle`,{cx:`12`,cy:`8`,r:`6`,key:`1vp47v`}]]};Gu.node;var X=Y(Gu),Ku={name:`bell`,size:24,node:[[`path`,{d:`M10.268 21a2 2 0 0 0 3.464 0`,key:`vwvbt9`}],[`path`,{d:`M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326`,key:`11g9vi`}]]};Ku.node;var qu=Y(Ku),Ju={name:`book-open`,size:24,node:[[`path`,{d:`M12 5v16`,key:`1f6ucr`}],[`path`,{d:`M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z`,key:`1hjely`}]]};Ju.node;var Yu=Y(Ju),Xu={name:`calendar-clock`,size:24,node:[[`path`,{d:`M16 2v3`,key:`otl347`}],[`path`,{d:`M17 15.5v1.7l1 .625`,key:`100ewj`}],[`path`,{d:`M21 8.936V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.935`,key:`bb81qd`}],[`path`,{d:`M3 9h9.873`,key:`7y8bi6`}],[`path`,{d:`M8 2v3`,key:`1ioesn`}],[`circle`,{cx:`17`,cy:`17`,r:`5`,key:`1op1d2`}]]};Xu.node;var Zu=Y(Xu),Qu={name:`calendar-days`,size:24,node:[[`path`,{d:`M8 2v3`,key:`1ioesn`}],[`path`,{d:`M16 2v3`,key:`otl347`}],[`rect`,{x:`3`,y:`3`,width:`18`,height:`18`,rx:`2`,key:`h1oib`}],[`path`,{d:`M3 9h18`,key:`1pudct`}],[`path`,{d:`M8 13h.01`,key:`1sbv64`}],[`path`,{d:`M12 13h.01`,key:`y0uutt`}],[`path`,{d:`M16 13h.01`,key:`wip0gl`}],[`path`,{d:`M8 17h.01`,key:`p3bg7i`}],[`path`,{d:`M12 17h.01`,key:`p32p05`}],[`path`,{d:`M16 17h.01`,key:`ql8jdd`}]]};Qu.node;var $u=Y(Qu),ed={name:`chevron-left`,size:24,node:[[`path`,{d:`m15 18-6-6 6-6`,key:`1wnfg3`}]]};ed.node;var td=Y(ed),nd={name:`chevron-right`,size:24,node:[[`path`,{d:`m9 18 6-6-6-6`,key:`mthhwq`}]]};nd.node;var rd=Y(nd),id={name:`circle-check`,size:24,node:[[`circle`,{cx:`12`,cy:`12`,r:`10`,key:`1mglay`}],[`path`,{d:`m16 9-5.5 5.5L8 12`,key:`xofnsj`}]],aliases:[`check-circle-2`]};id.node;var ad=Y(id),od={name:`circle-play`,size:24,node:[[`path`,{d:`M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z`,key:`kmsa83`}],[`circle`,{cx:`12`,cy:`12`,r:`10`,key:`1mglay`}]],aliases:[`play-circle`]};od.node;var sd=Y(od),cd={name:`clipboard-list`,size:24,node:[[`rect`,{width:`8`,height:`4`,x:`8`,y:`2`,rx:`1`,ry:`1`,key:`tgr4d6`}],[`path`,{d:`M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2`,key:`116196`}],[`path`,{d:`M12 11h4`,key:`1jrz19`}],[`path`,{d:`M12 16h4`,key:`n85exb`}],[`path`,{d:`M8 11h.01`,key:`1dfujw`}],[`path`,{d:`M8 16h.01`,key:`18s6g9`}]]};cd.node;var ld=Y(cd),ud={name:`clock`,size:24,node:[[`circle`,{cx:`12`,cy:`12`,r:`10`,key:`1mglay`}],[`path`,{d:`M12 6v6l4 2`,key:`mmk7yg`}]]};ud.node;var dd=Y(ud),fd={name:`download`,size:24,node:[[`path`,{d:`M12 15V3`,key:`m9g1x1`}],[`path`,{d:`M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4`,key:`ih7n3h`}],[`path`,{d:`m7 10 5 5 5-5`,key:`brsn70`}]]};fd.node;var pd=Y(fd),md={name:`file-text`,size:24,node:[[`path`,{d:`M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z`,key:`1oefj6`}],[`path`,{d:`M14 2v5a1 1 0 0 0 1 1h5`,key:`wfsgrz`}],[`path`,{d:`M10 9H8`,key:`b1mrlr`}],[`path`,{d:`M16 13H8`,key:`t4e002`}],[`path`,{d:`M16 17H8`,key:`z1uh3a`}]]};md.node;var hd=Y(md),gd={name:`globe`,size:24,node:[[`circle`,{cx:`12`,cy:`12`,r:`10`,key:`1mglay`}],[`path`,{d:`M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20`,key:`13o1zl`}],[`path`,{d:`M2 12h20`,key:`9i4pu4`}]]};gd.node;var _d=Y(gd),vd={name:`graduation-cap`,size:24,node:[[`path`,{d:`M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z`,key:`j76jl0`}],[`path`,{d:`M22 10v6`,key:`1lu8f3`}],[`path`,{d:`M6 12.5V16a6 3 0 0 0 12 0v-3.5`,key:`1r8lef`}]]};vd.node;var yd=Y(vd),bd={name:`layers`,size:24,node:[[`path`,{d:`M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z`,key:`zw3jo`}],[`path`,{d:`M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12`,key:`1wduqc`}],[`path`,{d:`M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17`,key:`kqbvx6`}]],aliases:[`layers-3`]};bd.node;var Z=Y(bd),xd={name:`layout-dashboard`,size:24,node:[[`rect`,{width:`7`,height:`9`,x:`3`,y:`3`,rx:`1`,key:`10lvy0`}],[`rect`,{width:`7`,height:`5`,x:`14`,y:`3`,rx:`1`,key:`16une8`}],[`rect`,{width:`7`,height:`9`,x:`14`,y:`12`,rx:`1`,key:`1hutg5`}],[`rect`,{width:`7`,height:`5`,x:`3`,y:`16`,rx:`1`,key:`ldoo1y`}]]};xd.node;var Sd=Y(xd),Cd={name:`log-out`,size:24,node:[[`path`,{d:`m16 17 5-5-5-5`,key:`1bji2h`}],[`path`,{d:`M21 12H9`,key:`dn1m92`}],[`path`,{d:`M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4`,key:`1uf3rs`}]]};Cd.node;var wd=Y(Cd),Td={name:`mail`,size:24,node:[[`path`,{d:`m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7`,key:`132q7q`}],[`rect`,{x:`2`,y:`4`,width:`20`,height:`16`,rx:`2`,key:`izxlao`}]]};Td.node;var Ed=Y(Td),Dd={name:`map-pin`,size:24,node:[[`path`,{d:`M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0`,key:`1r0f0z`}],[`circle`,{cx:`12`,cy:`10`,r:`3`,key:`ilqhr7`}]]};Dd.node;var Od=Y(Dd),kd={name:`menu`,size:24,node:[[`path`,{d:`M4 5h16`,key:`1tepv9`}],[`path`,{d:`M4 12h16`,key:`1lakjw`}],[`path`,{d:`M4 19h16`,key:`1djgab`}]]};kd.node;var Ad=Y(kd),jd={name:`percent`,size:24,node:[[`line`,{x1:`19`,x2:`5`,y1:`5`,y2:`19`,key:`1x9vlm`}],[`circle`,{cx:`6.5`,cy:`6.5`,r:`2.5`,key:`4mh3h7`}],[`circle`,{cx:`17.5`,cy:`17.5`,r:`2.5`,key:`1mdrzq`}]]};jd.node;var Md=Y(jd),Nd={name:`search`,size:24,node:[[`path`,{d:`m21 21-4.34-4.34`,key:`14j7rj`}],[`circle`,{cx:`11`,cy:`11`,r:`8`,key:`4ej97u`}]]};Nd.node;var Q=Y(Nd),Pd={name:`shield-check`,size:24,node:[[`path`,{d:`M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z`,key:`oel41y`}],[`path`,{d:`m9 12 2 2 4-4`,key:`dzmm74`}]]};Pd.node;var Fd=Y(Pd),Id={name:`sparkles`,size:24,node:[[`path`,{d:`M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z`,key:`1s2grr`}],[`path`,{d:`M20 2v4`,key:`1rf3ol`}],[`path`,{d:`M22 4h-4`,key:`gwowj6`}],[`circle`,{cx:`4`,cy:`20`,r:`2`,key:`6kqj1y`}]],aliases:[`stars`]};Id.node;var Ld=Y(Id),Rd={name:`timer`,size:24,node:[[`line`,{x1:`10`,x2:`14`,y1:`2`,y2:`2`,key:`14vaq8`}],[`line`,{x1:`12`,x2:`15`,y1:`14`,y2:`11`,key:`17fdiu`}],[`circle`,{cx:`12`,cy:`14`,r:`8`,key:`1e1u0o`}]]};Rd.node;var zd=Y(Rd),Bd={name:`trending-up`,size:24,node:[[`path`,{d:`M16 7h6v6`,key:`box55l`}],[`path`,{d:`m22 7-8.5 8.5-5-5L2 17`,key:`1t1m79`}]]};Bd.node;var Vd=Y(Bd),Hd={name:`upload`,size:24,node:[[`path`,{d:`M12 3v12`,key:`1x0j5s`}],[`path`,{d:`m17 8-5-5-5 5`,key:`7q97r8`}],[`path`,{d:`M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4`,key:`ih7n3h`}]]};Hd.node;var Ud=Y(Hd),Wd={name:`user-round`,size:24,node:[[`circle`,{cx:`12`,cy:`8`,r:`5`,key:`1hypcn`}],[`path`,{d:`M20 21a8 8 0 0 0-16 0`,key:`rfgkzh`}]],aliases:[`user-2`]};Wd.node;var Gd=Y(Wd),Kd={name:`user`,size:24,node:[[`path`,{d:`M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2`,key:`975kel`}],[`circle`,{cx:`12`,cy:`7`,r:`4`,key:`17ys0d`}]]};Kd.node;var qd=Y(Kd),Jd={name:`x`,size:24,node:[[`path`,{d:`M18 6 6 18`,key:`1bl5f8`}],[`path`,{d:`m6 6 12 12`,key:`d8bk6v`}]]};Jd.node;var Yd=Y(Jd);

var w=(0,b.createContext)(null),ee=`masar.lang`;function te({children:e}){let[t,n]=(0,b.useState)(()=>{try{return localStorage.getItem(ee)===`en`?`en`:`ar`}catch{return `ar`}});(0,b.useEffect)(()=>{let e=t===`ar`?`rtl`:`ltr`;document.documentElement.setAttribute(`lang`,t),document.documentElement.setAttribute(`dir`,e),document.title=t===`ar`?`مسار الجامعي — بوابة الطالب`:`Masar Campus — Student Portal`,(()=>{try{window.localStorage.setItem(ee,t)}catch{}})()},[t]);let r=(0,b.useMemo)(()=>({lang:t,setLang:n,toggleLang:()=>n(e=>e===`ar`?`en`:`ar`),t:(e,n)=>t===`ar`?e:n,p:e=>e[t],dir:t===`ar`?`rtl`:`ltr`}),[t]);return(0,C.jsx)(w.Provider,{value:r,children:e})}function ne(){let e=(0,b.useContext)(w);if(!e)throw Error(`useI18n must be used inside I18nProvider`);return e}function T(){let{lang:e}=ne();return(t,n=0)=>new Intl.NumberFormat(e===`ar`?`ar-EG`:`en-US`,{minimumFractionDigits:n,maximumFractionDigits:n}).format(t)}function re(){let{lang:e}=ne(),t=e===`ar`?`ar-EG`:`en-GB`;return{short:e=>e.toLocaleDateString(t,{timeZone:`Asia/Riyadh`,day:`2-digit`,month:`short`}),long:e=>e.toLocaleDateString(t,{timeZone:`Asia/Riyadh`,weekday:`long`,day:`numeric`,month:`long`,year:`numeric`}),weekday:e=>e.toLocaleDateString(t,{timeZone:`Asia/Riyadh`,weekday:`long`}),time:e=>e.toLocaleTimeString(t,{timeZone:`Asia/Riyadh`,hour:`2-digit`,minute:`2-digit`})}}

var Xd = [
    {
      id: `s1`,
      name: { ar: `سارة الحربي`, en: `Sara Alharbi` },
      studentNo: `20231145`,
      major: { ar: `علوم الحاسب`, en: `Computer Science` },
      level: { ar: `المستوى الرابع`, en: `Level 4` },
      gpa: 3.72,
      creditsDone: 78,
      creditsTotal: 128,
      initials: { ar: `س ح`, en: `SA` },
      email: `s.alharbi@masar.edu`,
      advisor: { ar: `د. فيصل العمري`, en: `Dr. Faisal Alamri` },
    },
    {
      id: `s2`,
      name: { ar: `عبدالله القحطاني`, en: `Abdullah Alqahtani` },
      studentNo: `20220987`,
      major: { ar: `هندسة البرمجيات`, en: `Software Engineering` },
      level: { ar: `المستوى السادس`, en: `Level 6` },
      gpa: 3.41,
      creditsDone: 96,
      creditsTotal: 132,
      initials: { ar: `ع ق`, en: `AA` },
      email: `a.alqahtani@masar.edu`,
      advisor: { ar: `د. طارق الشهري`, en: `Dr. Tariq Alshehri` },
    },
    {
      id: `s3`,
      name: { ar: `نورة العتيبي`, en: `Noura Alotaibi` },
      studentNo: `20233410`,
      major: { ar: `الرياضيات`, en: `Mathematics` },
      level: { ar: `المستوى الثاني`, en: `Level 2` },
      gpa: 3.88,
      creditsDone: 42,
      creditsTotal: 126,
      initials: { ar: `ن ع`, en: `NA` },
      email: `n.alotaibi@masar.edu`,
      advisor: { ar: `د. هدى الشمري`, en: `Dr. Huda Alshammari` },
    },
  ],
  Zd = { ar: `الفصل الأول 1448هـ / خريف 2026`, en: `Fall 2026 · Semester 1` },
  $ = [
    {
      id: `cs201`,
      code: `CS 201`,
      title: {
        ar: `هياكل البيانات والخوارزميات`,
        en: `Data Structures & Algorithms`,
      },
      instructor: { ar: `د. فيصل العمري`, en: `Dr. Faisal Alamri` },
      credits: 4,
      image: `media/course-1.webp`,
      room: { ar: `مبنى 7 — قاعة 204`, en: `Building 7 — Room 204` },
      description: {
        ar: `دراسة القوائم والأشجار والرسوم البيانية وتحليل التعقيد الزمني، مع تطبيقات عملية بلغة جافا وبايثون.`,
        en: `Lists, trees and graphs with complexity analysis, plus hands-on implementation in Java and Python.`,
      },
      lessons: [
        {
          id: `l1`,
          title: {
            ar: `مقدمة في تحليل التعقيد`,
            en: `Introduction to complexity analysis`,
          },
          type: `video`,
          minutes: 24,
          done: !0,
        },
        {
          id: `l2`,
          title: {
            ar: `القوائم المرتبطة والمكدسات`,
            en: `Linked lists and stacks`,
          },
          type: `reading`,
          minutes: 18,
          done: !0,
        },
        {
          id: `l3`,
          title: {
            ar: `الأشجار الثنائية والبحث`,
            en: `Binary trees and search`,
          },
          type: `video`,
          minutes: 31,
          done: !1,
        },
        {
          id: `l4`,
          title: {
            ar: `اختبار قصير: التعقيد الزمني`,
            en: `Quiz: time complexity`,
          },
          type: `quiz`,
          minutes: 15,
          done: !1,
        },
      ],
      materials: [
        {
          id: `m1`,
          title: { ar: `شرائح المحاضرة 9`, en: `Lecture 9 slides` },
          kind: { ar: `عرض تقديمي`, en: `Slides` },
          size: `2.4 MB`,
        },
        {
          id: `m2`,
          title: { ar: `ورقة تمارين الأشجار`, en: `Trees exercise sheet` },
          kind: { ar: `PDF`, en: `PDF` },
          size: `640 KB`,
        },
        {
          id: `m3`,
          title: { ar: `كود الأمثلة العملية`, en: `Practical examples code` },
          kind: { ar: `ملف مضغوط`, en: `Archive` },
          size: `1.1 MB`,
        },
      ],
      grade: { coursework: 28, midterm: 26 },
    },
    {
      id: `math210`,
      code: `MATH 210`,
      title: { ar: `التفاضل والتكامل (2)`, en: `Calculus II` },
      instructor: { ar: `د. هدى الشمري`, en: `Dr. Huda Alshammari` },
      credits: 3,
      image: `media/course-2.webp`,
      room: { ar: `مبنى 3 — قاعة 110`, en: `Building 3 — Room 110` },
      description: {
        ar: `التكامل وتطبيقاته، المتسلسلات، والمعادلات التفاضلية البسيطة مع تدريبات أسبوعية.`,
        en: `Integration and its applications, series, and simple differential equations with weekly drills.`,
      },
      lessons: [
        {
          id: `l1`,
          title: { ar: `التكامل بالتعويض`, en: `Integration by substitution` },
          type: `video`,
          minutes: 27,
          done: !0,
        },
        {
          id: `l2`,
          title: { ar: `التكامل بالأجزاء`, en: `Integration by parts` },
          type: `reading`,
          minutes: 20,
          done: !0,
        },
        {
          id: `l3`,
          title: { ar: `المتسلسلات الهندسية`, en: `Geometric series` },
          type: `slides`,
          minutes: 16,
          done: !1,
        },
        {
          id: `l4`,
          title: { ar: `واجب: مسائل 4-1`, en: `Assignment: problem set 4-1` },
          type: `assignment`,
          minutes: 40,
          done: !1,
        },
      ],
      materials: [
        {
          id: `m1`,
          title: {
            ar: `ملخص قوانين التكامل`,
            en: `Integration formulas summary`,
          },
          kind: { ar: `PDF`, en: `PDF` },
          size: `820 KB`,
        },
        {
          id: `m2`,
          title: { ar: `حلول تمارين الأسبوع 12`, en: `Week 12 solutions` },
          kind: { ar: `PDF`, en: `PDF` },
          size: `510 KB`,
        },
      ],
      grade: { coursework: 24, midterm: 22 },
    },
    {
      id: `phys102`,
      code: `PHYS 102`,
      title: { ar: `الفيزياء العامة (2)`, en: `General Physics II` },
      instructor: { ar: `د. ماجد الدوسري`, en: `Dr. Majed Aldosari` },
      credits: 3,
      image: `media/course-3.webp`,
      room: { ar: `مبنى 5 — معمل 3`, en: `Building 5 — Lab 3` },
      description: {
        ar: `الكهرباء والمغناطيسية، الدوائر الكهربائية، والموجات الكهرومغناطيسية مع تجارب معملية.`,
        en: `Electricity and magnetism, circuits, and electromagnetic waves with lab experiments.`,
      },
      lessons: [
        {
          id: `l1`,
          title: {
            ar: `قانون كولوم والمجال الكهربائي`,
            en: `Coulomb's law and electric field`,
          },
          type: `video`,
          minutes: 22,
          done: !0,
        },
        {
          id: `l2`,
          title: {
            ar: `دوائر التوالي والتوازي`,
            en: `Series and parallel circuits`,
          },
          type: `reading`,
          minutes: 19,
          done: !0,
        },
        {
          id: `l3`,
          title: { ar: `تجربة معملية: قانون أوم`, en: `Lab: Ohm’s law` },
          type: `video`,
          minutes: 26,
          done: !0,
        },
        {
          id: `l4`,
          title: { ar: `مراجعة قبل النهائي`, en: `Final revision` },
          type: `slides`,
          minutes: 35,
          done: !1,
        },
      ],
      materials: [
        {
          id: `m1`,
          title: { ar: `دليل التجارب المعملية`, en: `Lab manual` },
          kind: { ar: `PDF`, en: `PDF` },
          size: `3.1 MB`,
        },
        {
          id: `m2`,
          title: { ar: `نماذج أسئلة النهائي`, en: `Final exam samples` },
          kind: { ar: `PDF`, en: `PDF` },
          size: `1.3 MB`,
        },
      ],
      grade: { coursework: 29, midterm: 25 },
    },
    {
      id: `chem101`,
      code: `CHEM 101`,
      title: { ar: `الكيمياء العامة`, en: `General Chemistry` },
      instructor: { ar: `د. ريم الزهراني`, en: `Dr. Reem Alzahrani` },
      credits: 3,
      image: `media/course-4.webp`,
      room: { ar: `مبنى 4 — قاعة 208`, en: `Building 4 — Room 208` },
      description: {
        ar: `التركيب الذري، الروابط الكيميائية، والتفاعلات مع تدريبات معملية أسبوعية.`,
        en: `Atomic structure, chemical bonding, and reactions with weekly lab practice.`,
      },
      lessons: [
        {
          id: `l1`,
          title: {
            ar: `الجدول الدوري والاتجاهات`,
            en: `Periodic table and trends`,
          },
          type: `video`,
          minutes: 21,
          done: !0,
        },
        {
          id: `l2`,
          title: { ar: `الروابط التساهمية`, en: `Covalent bonds` },
          type: `reading`,
          minutes: 17,
          done: !1,
        },
        {
          id: `l3`,
          title: { ar: `موازنة المعادلات`, en: `Balancing equations` },
          type: `slides`,
          minutes: 14,
          done: !1,
        },
      ],
      materials: [
        {
          id: `m1`,
          title: { ar: `جدول العناصر الملوّن`, en: `Colour periodic table` },
          kind: { ar: `صورة`, en: `Image` },
          size: `1.0 MB`,
        },
        {
          id: `m2`,
          title: { ar: `ملزمة الفصل الخامس`, en: `Chapter 5 booklet` },
          kind: { ar: `PDF`, en: `PDF` },
          size: `2.2 MB`,
        },
      ],
      grade: { coursework: 26, midterm: 20 },
    },
    {
      id: `eng203`,
      code: `ENG 203`,
      title: { ar: `الكتابة الأكاديمية`, en: `Academic Writing` },
      instructor: { ar: `أ. لمى الغامدي`, en: `Ms. Lama Alghamdi` },
      credits: 2,
      image: `media/course-5.webp`,
      room: { ar: `مبنى 2 — قاعة 15`, en: `Building 2 — Room 15` },
      description: {
        ar: `مهارات كتابة المقال الأكاديمي، التوثيق، والاقتباس وفق نظام APA مع مشروع بحثي قصير.`,
        en: `Academic essay writing, referencing and APA citation with a short research project.`,
      },
      lessons: [
        {
          id: `l1`,
          title: {
            ar: `بنية المقال الأكاديمي`,
            en: `Structure of an academic essay`,
          },
          type: `reading`,
          minutes: 16,
          done: !0,
        },
        {
          id: `l2`,
          title: { ar: `التوثيق بنظام APA`, en: `APA referencing` },
          type: `video`,
          minutes: 20,
          done: !0,
        },
        {
          id: `l3`,
          title: { ar: `مراجعة المسودة الأولى`, en: `First draft review` },
          type: `slides`,
          minutes: 12,
          done: !0,
        },
        {
          id: `l4`,
          title: {
            ar: `تسليم المشروع البحثي`,
            en: `Research project submission`,
          },
          type: `assignment`,
          minutes: 60,
          done: !1,
        },
      ],
      materials: [
        {
          id: `m1`,
          title: { ar: `قالب المقال المعتمد`, en: `Approved essay template` },
          kind: { ar: `مستند`, en: `Document` },
          size: `420 KB`,
        },
        {
          id: `m2`,
          title: { ar: `دليل APA المختصر`, en: `APA quick guide` },
          kind: { ar: `PDF`, en: `PDF` },
          size: `700 KB`,
        },
      ],
      grade: { coursework: 28, midterm: 18 },
    },
    {
      id: `se220`,
      code: `SE 220`,
      title: { ar: `هندسة البرمجيات`, en: `Software Engineering` },
      instructor: { ar: `د. طارق الشهري`, en: `Dr. Tariq Alshehri` },
      credits: 3,
      image: `media/course-6.webp`,
      room: { ar: `مبنى 7 — قاعة 301`, en: `Building 7 — Room 301` },
      description: {
        ar: `دورة حياة تطوير البرمجيات، المتطلبات، التصميم، الاختبار، وتنظيم فرق العمل بأسلوب Agile.`,
        en: `Software lifecycle, requirements, design, testing and Agile teamwork.`,
      },
      lessons: [
        {
          id: `l1`,
          title: { ar: `هندسة المتطلبات`, en: `Requirements engineering` },
          type: `video`,
          minutes: 25,
          done: !0,
        },
        {
          id: `l2`,
          title: { ar: `مخططات UML`, en: `UML diagrams` },
          type: `reading`,
          minutes: 22,
          done: !0,
        },
        {
          id: `l3`,
          title: { ar: `اختبار الوحدات`, en: `Unit testing` },
          type: `video`,
          minutes: 28,
          done: !1,
        },
        {
          id: `l4`,
          title: { ar: `مشروع الفريق: المرحلة 2`, en: `Team project: phase 2` },
          type: `assignment`,
          minutes: 90,
          done: !1,
        },
      ],
      materials: [
        {
          id: `m1`,
          title: {
            ar: `نموذج وصف المتطلبات`,
            en: `Requirements spec template`,
          },
          kind: { ar: `مستند`, en: `Document` },
          size: `380 KB`,
        },
        {
          id: `m2`,
          title: { ar: `معايير تقييم المشروع`, en: `Project rubric` },
          kind: { ar: `PDF`, en: `PDF` },
          size: `260 KB`,
        },
      ],
      grade: { coursework: 27, midterm: 23 },
    },
  ],
  Qd = [
    {
      code: `CS 101`,
      title: { ar: `مقدمة في البرمجة`, en: `Introduction to Programming` },
      credits: 4,
      total: 94,
      letter: `A`,
    },
    {
      code: `MATH 101`,
      title: { ar: `التفاضل والتكامل (1)`, en: `Calculus I` },
      credits: 3,
      total: 88,
      letter: `B+`,
    },
    {
      code: `PHYS 101`,
      title: { ar: `الفيزياء العامة (1)`, en: `General Physics I` },
      credits: 3,
      total: 91,
      letter: `A`,
    },
    {
      code: `ENG 101`,
      title: { ar: `مهارات اللغة الإنجليزية`, en: `English Skills` },
      credits: 2,
      total: 96,
      letter: `A+`,
    },
    {
      code: `IS 110`,
      title: { ar: `مقدمة في نظم المعلومات`, en: `Introduction to IS` },
      credits: 3,
      total: 83,
      letter: `B`,
    },
  ],
  $d = { ar: `محاضرة`, en: `Lecture` },
  ef = { ar: `معمل`, en: `Lab` },
  tf = { ar: `تمارين`, en: `Tutorial` },
  nf = {
    0: [
      {
        time: `08:00`,
        end: `09:40`,
        courseId: `cs201`,
        room: { ar: `قاعة 204`, en: `Room 204` },
        kind: $d,
      },
      {
        time: `10:00`,
        end: `11:40`,
        courseId: `math210`,
        room: { ar: `قاعة 110`, en: `Room 110` },
        kind: $d,
      },
      {
        time: `12:30`,
        end: `14:00`,
        courseId: `phys102`,
        room: { ar: `معمل 3`, en: `Lab 3` },
        kind: ef,
      },
    ],
    1: [
      {
        time: `09:00`,
        end: `10:30`,
        courseId: `se220`,
        room: { ar: `قاعة 301`, en: `Room 301` },
        kind: $d,
      },
      {
        time: `11:00`,
        end: `12:30`,
        courseId: `chem101`,
        room: { ar: `قاعة 208`, en: `Room 208` },
        kind: $d,
      },
    ],
    2: [
      {
        time: `08:00`,
        end: `09:40`,
        courseId: `cs201`,
        room: { ar: `قاعة 204`, en: `Room 204` },
        kind: tf,
      },
      {
        time: `10:00`,
        end: `11:30`,
        courseId: `eng203`,
        room: { ar: `قاعة 15`, en: `Room 15` },
        kind: $d,
      },
      {
        time: `12:00`,
        end: `13:30`,
        courseId: `math210`,
        room: { ar: `قاعة 110`, en: `Room 110` },
        kind: tf,
      },
    ],
    3: [
      {
        time: `09:00`,
        end: `10:40`,
        courseId: `phys102`,
        room: { ar: `قاعة 7`, en: `Room 7` },
        kind: $d,
      },
      {
        time: `11:00`,
        end: `12:30`,
        courseId: `se220`,
        room: { ar: `معمل الحاسب 2`, en: `Computer Lab 2` },
        kind: ef,
      },
    ],
    4: [
      {
        time: `08:30`,
        end: `10:00`,
        courseId: `chem101`,
        room: { ar: `معمل 1`, en: `Lab 1` },
        kind: ef,
      },
      {
        time: `10:30`,
        end: `12:00`,
        courseId: `eng203`,
        room: { ar: `قاعة 15`, en: `Room 15` },
        kind: tf,
      },
    ],
    5: [],
    6: [],
  };
function rf(e, t, n) {
  let r = new Date();
  return (r.setDate(r.getDate() + e), r.setHours(t, n, 0, 0), r);
}
var af = [
    {
      id: `e1`,
      courseId: `cs201`,
      title: {
        ar: `الاختبار النهائي — هياكل البيانات`,
        en: `Final exam — Data Structures`,
      },
      kind: { ar: `نهائي`, en: `Final` },
      date: new Date(`2026-12-25T09:00:00+03:00`),
      durationMinutes: 120,
      room: { ar: `مبنى 7 — قاعة 204`, en: `Building 7 — Room 204` },
      weight: 40,
    },
    {
      id: `e2`,
      courseId: `phys102`,
      title: {
        ar: `الاختبار النهائي — الفيزياء العامة`,
        en: `Final exam — General Physics`,
      },
      kind: { ar: `نهائي`, en: `Final` },
      date: new Date(`2026-12-27T11:30:00+03:00`),
      durationMinutes: 120,
      room: { ar: `مبنى 5 — قاعة 12`, en: `Building 5 — Hall 12` },
      weight: 40,
    },
    {
      id: `e3`,
      courseId: `se220`,
      title: {
        ar: `الاختبار النهائي — هندسة البرمجيات`,
        en: `Final exam — Software Engineering`,
      },
      kind: { ar: `نهائي`, en: `Final` },
      date: new Date(`2026-12-31T08:30:00+03:00`),
      durationMinutes: 90,
      room: { ar: `مبنى 7 — قاعة 301`, en: `Building 7 — Room 301` },
      weight: 40,
    },
    {
      id: `e4`,
      courseId: `math210`,
      title: { ar: `اختبار قصير — المتسلسلات`, en: `Quiz — Series` },
      kind: { ar: `قصير`, en: `Quiz` },
      date: new Date(`2026-12-23T10:00:00+03:00`),
      durationMinutes: 30,
      room: { ar: `مبنى 3 — قاعة 110`, en: `Building 3 — Room 110` },
      weight: 10,
    },
  ],
  of = [
    {
      id: `a1`,
      title: {
        ar: `تسجيل مقررات الفصل القادم`,
        en: `Next semester registration`,
      },
      body: {
        ar: `يفتح التسجيل يوم 25 ديسمبر عبر البوابة. راجع خطتك الدراسية قبل الفتح لتجنب تعارض الجدول.`,
        en: `Registration opens on 25 December through the portal. Review your study plan early to avoid timetable clashes.`,
      },
      tag: { ar: `تسجيل`, en: `Registration` },
      date: rf(0, 8, 0),
    },
    {
      id: `a2`,
      title: {
        ar: `ورشة: مهارات البحث الأكاديمي`,
        en: `Workshop: academic research skills`,
      },
      body: {
        ar: `ورشة مجانية في المكتبة المركزية يوم الخميس 12:00 ظهرًا، مع شهادة حضور.`,
        en: `Free workshop at the central library this Thursday at 12:00, with a certificate of attendance.`,
      },
      tag: { ar: `أنشطة`, en: `Events` },
      date: rf(-1, 10, 0),
    },
    {
      id: `a3`,
      title: { ar: `تحديث موعد معمل الفيزياء`, en: `Physics lab rescheduled` },
      body: {
        ar: `تم نقل معمل الفيزياء لهذا الأسبوع إلى قاعة المعمل 3 بدلًا من المعمل 1.`,
        en: `This week’s physics lab has moved to Lab 3 instead of Lab 1.`,
      },
      tag: { ar: `جدول`, en: `Schedule` },
      date: rf(-2, 13, 0),
    },
  ],
  sf = [
    { day: { ar: `الأحد`, en: `Sun` }, hours: 2.5 },
    { day: { ar: `الاثنين`, en: `Mon` }, hours: 3.8 },
    { day: { ar: `الثلاثاء`, en: `Tue` }, hours: 1.6 },
    { day: { ar: `الأربعاء`, en: `Wed` }, hours: 4.2 },
    { day: { ar: `الخميس`, en: `Thu` }, hours: 2.9 },
  ];
function cf(e) {
  return e >= 95
    ? `A+`
    : e >= 90
      ? `A`
      : e >= 85
        ? `B+`
        : e >= 80
          ? `B`
          : e >= 75
            ? `C+`
            : e >= 70
              ? `C`
              : e >= 65
                ? `D+`
                : e >= 60
                  ? `D`
                  : `F`;
}

const masarSample = {
  s1: {
    courseIds: ["cs201", "math210", "phys102", "chem101", "eng203", "se220"],
    seed: null,
    scheduleOffset: 0,
    history: ["CS 101", "MATH 101", "PHYS 101", "ENG 101", "IS 110"],
    scores: {},
  },
  s2: {
    courseIds: ["cs201", "se220", "eng203"],
    seed: { cs201: ["l1"], se220: ["l1", "l2", "l3"], eng203: ["l1", "l3"] },
    scheduleOffset: 15,
    history: ["CS 101", "IS 110", "ENG 101"],
    scores: { cs201: [26, 24], se220: [29, 28], eng203: [24, 21, 0] },
  },
  s3: {
    courseIds: ["math210", "phys102", "eng203"],
    seed: {
      math210: ["l1", "l2", "l3"],
      phys102: ["l1"],
      eng203: ["l1", "l2", "l3", "l4"],
    },
    scheduleOffset: 30,
    history: ["MATH 101", "PHYS 101", "ENG 101"],
    scores: {
      math210: [29, 27],
      phys102: [26, 23],
      eng203: [29, 25, "absent"],
    },
  },
};
const masarWeights = Object.fromEntries(
  ["cs201", "math210", "phys102", "chem101", "eng203", "se220"].map((id) => [
    id,
    [30, 30, 40],
  ]),
);
const masarGradeFields = [
  ["أعمال السنة", "Coursework"],
  ["منتصف الفصل", "Midterm"],
  ["النهائي", "Final"],
];
function masarGrade(course, sample) {
  const weights = masarWeights[course.id];
  const marks = sample.scores[course.id] ?? [
    course.grade.coursework,
    course.grade.midterm,
  ];
  const parts = masarGradeFields.map(([ar, en], i) => {
    const max = weights[i],
      value = marks[i];
    if (value === "absent") return { ar, en, max, status: "absent", score: 0 };
    if (!Number.isFinite(value) || value < 0 || value > max)
      return { ar, en, max, status: "notPosted", score: null };
    return { ar, en, max, status: "posted", score: value };
  });
  const assessed = parts.filter((part) => part.status !== "notPosted");
  const total = assessed.reduce((sum, part) => sum + part.score, 0);
  const max = assessed.reduce((sum, part) => sum + part.max, 0);
  return {
    parts,
    total,
    max,
    letter: assessed.length === parts.length ? cf(total) : "—",
  };
}
function masarPair(number, value, max) {
  const score = number(value),
    possible = number(max);
  return /[\u0660-\u0669]/u.test(score)
    ? masarEl("span", {
        dir: "rtl",
        className: "masar-number",
        children: `${score} من ${possible}`,
      })
    : masarEl("span", {
        dir: "ltr",
        className: "masar-number",
        children: `${score} / ${possible}`,
      });
}
function masarPartText(part, t, number) {
  if (part.status === "posted") return masarPair(number, part.score, part.max);
  if (part.status === "absent")
    return masarEls(C.Fragment, {
      children: [t("غائب", "Absent"), " · ", masarPair(number, 0, part.max)],
    });
  return t("لم تُنشر", "Not posted");
}
function masarGradeStatus(grade, t) {
  return grade.letter === "—"
    ? t("درجات جزئية", "Partial grades")
    : t("درجة نهائية", "Final grade");
}
function masarOffset(time, minutes) {
  const [h, m] = time.split(":").map(Number),
    total = h * 60 + m + minutes;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}
function masarProgressKey(id) {
  return `masar.progress.v1.${id}`;
}
function masarReadProgress(id) {
  try {
    const value = JSON.parse(
      localStorage.getItem(masarProgressKey(id)) || "{}",
    );
    return value && typeof value === "object" && !Array.isArray(value)
      ? value
      : {};
  } catch {
    return {};
  }
}
function masarGetData(id, progress) {
  const sample = masarSample[id];
  const courses = $.filter((course) =>
    sample.courseIds.includes(course.id),
  ).map((course) => {
    const saved =
      Object.hasOwn(progress, course.id) && Array.isArray(progress[course.id])
        ? progress[course.id]
        : [];
    const seed = sample.seed
      ? (sample.seed[course.id] ?? [])
      : course.lessons
          .filter((lesson) => lesson.done)
          .map((lesson) => lesson.id);
    const done = course.lessons
      .filter((lesson) => seed.includes(lesson.id) || saved.includes(lesson.id))
      .map((lesson) => lesson.id);
    return {
      ...course,
      done,
      progress: Math.round(
        (100 * done.length) / Math.max(1, course.lessons.length),
      ),
      grade: masarGrade(course, sample),
    };
  });
  const schedule = Object.fromEntries(
    Object.entries(nf).map(([day, classes]) => [
      day,
      classes
        .filter((item) => sample.courseIds.includes(item.courseId))
        .map((item) => ({
          ...item,
          time: masarOffset(item.time, sample.scheduleOffset),
          end: masarOffset(item.end, sample.scheduleOffset),
        })),
    ]),
  );
  const exams = af
    .filter((exam) => sample.courseIds.includes(exam.courseId))
    .sort((left, right) => left.date - right.date);
  const history = Qd.filter((course) =>
    sample.history.includes(course.code),
  ).map((course) => {
    if (id === "s1") return course;
    const total = course.total + (id === "s2" ? -3 : 2);
    return { ...course, total, letter: cf(total) };
  });
  return { courses, schedule, exams, history };
}

const masarAsset = {"video":{"l1":{"title":["تحليل التعقيد","Complexity analysis"],"desc":["تتبّع عدد الزيارات وقارن المرور الواحد بالحلقات المتداخلة.","Count visits and compare a single pass with nested loops."],"cues":[["نقيس كيف يزداد عدد العمليات حين يكبر حجم المدخل n.","We measure how the number of operations grows as input size n increases."],["المرور الواحد يزور كل عنصر مرة واحدة: n زيارات، أي O(n).","One pass visits each element once: n visits, or O(n)."],["حلقتان متداخلتان، كل منهما بطول n: عدد الأزواج n²، أي O(n²).","Two nested loops of length n each visit n² pairs: O(n²)."],["عند مضاعفة n، تتضاعف الزيارات الخطية وتصبح التربيعية أربعة أضعاف.","Doubling n doubles linear work and quadruples quadratic work."]],"duration":32,"src":"media/l1.mp4","poster":"media/l1-poster.webp"},"l3":{"title":["البحث في شجرة ثنائية","Binary search trees"],"desc":["تتبّع البحث عن 6 من الجذر وقارن الشجرة المتوازنة بالسلسلة.","Trace a search for 6 and compare a balanced tree with a chain."],"cues":[["في شجرة البحث الثنائية، القيم الأصغر على اليسار والأكبر على اليمين.","In a binary search tree, smaller values go left and larger values go right."],["ابدأ عند 8. الهدف 6 أصغر من 8، فاذهب يسارًا إلى 4.","Start at 8. The target 6 is smaller than 8, so go left to 4."],["الهدف 6 أكبر من 4، فاذهب يمينًا. وجدناه بعد ثلاث مقارنات.","6 is larger than 4, so go right. It takes three comparisons."],["البحث يستغرق O(h) حيث h ارتفاع الشجرة. المتوازنة O(log n)، والسلسلة O(n).","Search takes O(h) for height h. Balanced: O(log n); a chain: O(n)."]],"duration":32,"src":"media/l3.mp4","poster":"media/l3-poster.webp"}},"reading":[["في القائمة المرتبطة، تحمل كل عقدة قيمةً ومؤشرًا للعقدة التالية. للوصول إلى العنصر رقم k نمرّ على العقد السابقة، لذا لا نحصل على وصول عشوائي بزمن ثابت مثل المصفوفة.","In a linked list, each node stores a value and a reference to the next node. Accessing item k requires following the previous links, unlike constant-time random access in an array."],["إذا كنت تملك مؤشر أول عقدة، يمكنك الإضافة عند الرأس بخطوتين: اربط العقدة الجديدة بالرأس القديم، ثم حدّث الرأس. هذه العملية ثابتة O(1). البحث عن قيمة في قائمة غير مرتبة قد يزور كل العقد: O(n).","With a reference to the first node, prepend in two steps: point the new node to the old head, then update the head. This is O(1). Searching an unsorted list may visit every node: O(n)."],["المكدّس يعمل بمبدأ آخر داخل، أول خارج (LIFO). إذا أضفت A ثم B ثم C، فالحذف يعيد C أولًا. يمكن تمثيله بقائمة مرتبطة يكون رأسها أعلى المكدّس، بحيث تكون عمليتا الإضافة والحذف عند الرأس O(1).","A stack is last-in, first-out (LIFO). Push A, then B, then C; the first pop returns C. Put the stack top at a linked list’s head so push and pop both take O(1)."],["جرّب: بعد PUSH(A) وPUSH(B)، نفّذ POP ثم PUSH(C). ما ترتيب الحذف التالي؟ الحل: C ثم A؛ لأن B حُذفت قبل إدخال C.","Try it: PUSH(A), PUSH(B), POP, then PUSH(C). What are the next two popped values? C, then A, because B was already removed."]],"slides":[{"title":["عدّ العمليات لا الثواني","Count operations, not seconds"],"diagram":"n = 4 → 4 visits     |     n = 8 → 8 visits","body":["المرور الواحد يزور n عناصر. مضاعفة عدد العناصر تضاعف عدد الزيارات: O(n).","A single pass visits n items. Double the inputs and the visits double: O(n)."]},{"title":["حلقتان متداخلتان","Two nested loops"],"diagram":"4 × 4 = 16     |     8 × 8 = 64","body":["لكل عنصر من الحلقة الخارجية نزور n عنصرًا من الداخلية. المجموع n² زيارة.","Each outer iteration visits n inner items, so the total is n²."]},{"title":["من الجذر إلى الهدف","From root to target"],"diagram":"8 → 4 → 6","body":["نبحث عن 6: أصغر من 8 فنذهب يسارًا، وأكبر من 4 فنذهب يمينًا.","Search for 6: it is less than 8, so go left; greater than 4, so go right."]},{"title":["شكل الشجرة يغيّر التكلفة","Tree shape changes the cost"],"diagram":"O(h)   →   O(log n)   /   O(n)","body":["نقارن بعقدة واحدة في كل مستوى. في شجرة متوازنة الارتفاع لوغاريتمي؛ أما السلسلة فقد تتطلب زيارة كل العقد.","We compare with one node per level. A balanced tree has logarithmic height; a chain may require visiting every node."]}],"worksheet":[["1. عند n = 8، كم زيارة ينفّذ مرور واحد؟ وكم زوجًا تفحص حلقتان متداخلتان؟","1. At n = 8, how many visits does one pass make? How many pairs do two nested loops inspect?"],["2. في الشجرة ذات الجذر 8، ابنها الأيسر 4 والأيمن 12، وللعقدة 4 ابنان 2 و6. اكتب مسار البحث عن 6 وعن 5.","2. Root 8 has children 4 and 12. Node 4 has children 2 and 6. Trace the search for 6 and for 5."],["3. بعد إدخال A ثم B ثم C في مكدّس، احذف عنصرًا ثم أضف D. ما ترتيب حذف الباقي؟","3. Push A, B and C onto a stack. Pop once, then push D. In what order are the remaining items popped?"],["الإجابات: (1) 8 زيارات و64 زوجًا. (2) مسار 6: 8 ← 4 ← 6؛ وللبحث عن 5 نتبع المسار نفسه ثم نفحص الفرع الأيسر الفارغ للعقدة 6. (3) D ثم B ثم A.","Answers: (1) 8 visits and 64 pairs. (2) For 6: 8 → 4 → 6. For 5: same path, then check the empty left branch of 6. (3) D, B, A."]],"files":{"m1":{"kind":"slides","filename":"cs201-slides.pdf","type":"PDF","mime":"application/pdf","modified":"2026-12-20T00:00:00Z","size":65999,"bytes64":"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MyAwIFIKL0c0IDQgMCBSPj4KL0ZvbnQgPDwvRjUgNSAwIFIKL0Y2IDYgMCBSCi9GNyA3IDAgUgovRjggOCAwIFIKL0Y5IDkgMCBSPj4+PgovTWVkaWFCb3ggWzAgMCA4NDEuOTE5OTggNTk0Ljk1OTk2XQovQ29udGVudHMgMTQgMCBSCi9TdHJ1Y3RQYXJlbnRzIDIKL1RhYnMgL1MKL1BhcmVudCAxNyAwIFI+PgplbmRvYmoKMTUgMCBvYmoKPDwvVHlwZSAvUGFnZQovUmVzb3VyY2VzIDw8L1Byb2NTZXQgWy9QREYgL1RleHQgL0ltYWdlQiAvSW1hZ2VDIC9JbWFnZUldCi9FeHRHU3RhdGUgPDwvRzMgMyAwIFIKL0c0IDQgMCBSPj4KL0ZvbnQgPDwvRjUgNSAwIFIKL0Y2IDYgMCBSCi9GNyA3IDAgUgovRjggOCAwIFIKL0Y5IDkgMCBSPj4+PgovTWVkaWFCb3ggWzAgMCA4NDEuOTE5OTggNTk0Ljk1OTk2XQovQ29udGVudHMgMTYgMCBSCi9TdHJ1Y3RQYXJlbnRzIDMKL1RhYnMgL1MKL1BhcmVudCAxNyAwIFI+PgplbmRvYmoKMTcgMCBvYmoKPDwvVHlwZSAvUGFnZXMKL0NvdW50IDQKL0tpZHMgWzIgMCBSIDExIDAgUiAxMyAwIFIgMTUgMCBSXT4+CmVuZG9iagoyMSAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9Ob25TdHJ1Y3QKL1AgMjAgMCBSCi9QZyAyIDAgUgovSyAyPj4KZW5kb2JqCjIyIDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL05vblN0cnVjdAovUCAyMCAwIFIKL1BnIDIgMCBSCi9LIDM+PgplbmRvYmoKMjQgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvTm9uU3RydWN0Ci9QIDIzIDAgUgovUGcgMiAwIFIKL0sgND4+CmVuZG9iagoyMyAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9IMQovUCAyMCAwIFIKL0sgMjQgMCBSPj4KZW5kb2JqCjI2IDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL05vblN0cnVjdAovUCAyNSAwIFIKL1BnIDIgMCBSCi9LIDU+PgplbmRvYmoKMjUgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvSDIKL1AgMjAgMCBSCi9LIDI2IDAgUj4+CmVuZG9iagoyOCAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9Ob25TdHJ1Y3QKL1AgMjcgMCBSCi9QZyAyIDAgUgovSyA2Pj4KZW5kb2JqCjI3IDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL05vblN0cnVjdAovUCAyMCAwIFIKL1BnIDIgMCBSCi9LIFsxIDI4IDAgUl0+PgplbmRvYmoKMzAgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvTm9uU3RydWN0Ci9QIDI5IDAgUgovUGcgMiAwIFIKL0sgNz4+CmVuZG9iagoyOSAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9QCi9QIDIwIDAgUgovSyAzMCAwIFI+PgplbmRvYmoKMzIgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvTm9uU3RydWN0Ci9QIDMxIDAgUgovUGcgMiAwIFIKL0sgOD4+CmVuZG9iagozMSAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9QCi9QIDIwIDAgUgovSyAzMiAwIFI+PgplbmRvYmoKMjAgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvTm9uU3RydWN0Ci9QIDE5IDAgUgovUGcgMiAwIFIKL0sgWzAgMjEgMCBSIDIyIDAgUiAyMyAwIFIgMjUgMCBSIDI3IDAgUiAyOSAwIFIgMzEgMCBSXT4+CmVuZG9iagozNCAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9Ob25TdHJ1Y3QKL1AgMzMgMCBSCi9QZyAxMSAwIFIKL0sgMj4+CmVuZG9iagozNSAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9Ob25TdHJ1Y3QKL1AgMzMgMCBSCi9QZyAxMSAwIFIKL0sgMz4+CmVuZG9iagozNyAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9Ob25TdHJ1Y3QKL1AgMzYgMCBSCi9QZyAxMSAwIFIKL0sgND4+CmVuZG9iagozNiAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9IMQovUCAzMyAwIFIKL0sgMzcgMCBSPj4KZW5kb2JqCjM5IDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL05vblN0cnVjdAovUCAzOCAwIFIKL1BnIDExIDAgUgovSyA1Pj4KZW5kb2JqCjM4IDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL0gyCi9QIDMzIDAgUgovSyAzOSAwIFI+PgplbmRvYmoKNDEgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvTm9uU3RydWN0Ci9QIDQwIDAgUgovUGcgMTEgMCBSCi9LIDY+PgplbmRvYmoKNDAgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvTm9uU3RydWN0Ci9QIDMzIDAgUgovUGcgMTEgMCBSCi9LIFsxIDQxIDAgUl0+PgplbmRvYmoKNDMgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvTm9uU3RydWN0Ci9QIDQyIDAgUgovUGcgMTEgMCBSCi9LIDc+PgplbmRvYmoKNDIgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvUAovUCAzMyAwIFIKL0sgNDMgMCBSPj4KZW5kb2JqCjQ1IDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL05vblN0cnVjdAovUCA0NCAwIFIKL1BnIDExIDAgUgovSyA4Pj4KZW5kb2JqCjQ0IDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL1AKL1AgMzMgMCBSCi9LIDQ1IDAgUj4+CmVuZG9iagozMyAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9Ob25TdHJ1Y3QKL1AgMTkgMCBSCi9QZyAxMSAwIFIKL0sgWzAgMzQgMCBSIDM1IDAgUiAzNiAwIFIgMzggMCBSIDQwIDAgUiA0MiAwIFIgNDQgMCBSXT4+CmVuZG9iago0NyAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9Ob25TdHJ1Y3QKL1AgNDYgMCBSCi9QZyAxMyAwIFIKL0sgMj4+CmVuZG9iago0OCAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9Ob25TdHJ1Y3QKL1AgNDYgMCBSCi9QZyAxMyAwIFIKL0sgMz4+CmVuZG9iago1MCAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9Ob25TdHJ1Y3QKL1AgNDkgMCBSCi9QZyAxMyAwIFIKL0sgND4+CmVuZG9iago0OSAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9IMQovUCA0NiAwIFIKL0sgNTAgMCBSPj4KZW5kb2JqCjUyIDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL05vblN0cnVjdAovUCA1MSAwIFIKL1BnIDEzIDAgUgovSyA1Pj4KZW5kb2JqCjUxIDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL0gyCi9QIDQ2IDAgUgovSyA1MiAwIFI+PgplbmRvYmoKNTQgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvTm9uU3RydWN0Ci9QIDUzIDAgUgovUGcgMTMgMCBSCi9LIDY+PgplbmRvYmoKNTMgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvTm9uU3RydWN0Ci9QIDQ2IDAgUgovUGcgMTMgMCBSCi9LIFsxIDU0IDAgUl0+PgplbmRvYmoKNTYgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvTm9uU3RydWN0Ci9QIDU1IDAgUgovUGcgMTMgMCBSCi9LIDc+PgplbmRvYmoKNTUgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvUAovUCA0NiAwIFIKL0sgNTYgMCBSPj4KZW5kb2JqCjU4IDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL05vblN0cnVjdAovUCA1NyAwIFIKL1BnIDEzIDAgUgovSyA4Pj4KZW5kb2JqCjU3IDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL1AKL1AgNDYgMCBSCi9LIDU4IDAgUj4+CmVuZG9iago0NiAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9Ob25TdHJ1Y3QKL1AgMTkgMCBSCi9QZyAxMyAwIFIKL0sgWzAgNDcgMCBSIDQ4IDAgUiA0OSAwIFIgNTEgMCBSIDUzIDAgUiA1NSAwIFIgNTcgMCBSXT4+CmVuZG9iago2MCAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9Ob25TdHJ1Y3QKL1AgNTkgMCBSCi9QZyAxNSAwIFIKL0sgMj4+CmVuZG9iago2MSAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9Ob25TdHJ1Y3QKL1AgNTkgMCBSCi9QZyAxNSAwIFIKL0sgMz4+CmVuZG9iago2MyAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9Ob25TdHJ1Y3QKL1AgNjIgMCBSCi9QZyAxNSAwIFIKL0sgND4+CmVuZG9iago2MiAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9IMQovUCA1OSAwIFIKL0sgNjMgMCBSPj4KZW5kb2JqCjY1IDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL05vblN0cnVjdAovUCA2NCAwIFIKL1BnIDE1IDAgUgovSyA1Pj4KZW5kb2JqCjY0IDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL0gyCi9QIDU5IDAgUgovSyA2NSAwIFI+PgplbmRvYmoKNjcgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvTm9uU3RydWN0Ci9QIDY2IDAgUgovUGcgMTUgMCBSCi9LIDY+PgplbmRvYmoKNjYgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvTm9uU3RydWN0Ci9QIDU5IDAgUgovUGcgMTUgMCBSCi9LIFsxIDY3IDAgUl0+PgplbmRvYmoKNjkgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvTm9uU3RydWN0Ci9QIDY4IDAgUgovUGcgMTUgMCBSCi9LIDc+PgplbmRvYmoKNjggMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvUAovUCA1OSAwIFIKL0sgNjkgMCBSPj4KZW5kb2JqCjcxIDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL05vblN0cnVjdAovUCA3MCAwIFIKL1BnIDE1IDAgUgovSyA4Pj4KZW5kb2JqCjcwIDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL1AKL1AgNTkgMCBSCi9LIDcxIDAgUj4+CmVuZG9iago1OSAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9Ob25TdHJ1Y3QKL1AgMTkgMCBSCi9QZyAxNSAwIFIKL0sgWzAgNjAgMCBSIDYxIDAgUiA2MiAwIFIgNjQgMCBSIDY2IDAgUiA2OCAwIFIgNzAgMCBSXT4+CmVuZG9iagoxOSAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9Eb2N1bWVudAovTGFuZyAoZW4pCi9QIDE4IDAgUgovSyBbMjAgMCBSIDMzIDAgUiA0NiAwIFIgNTkgMCBSXT4+CmVuZG9iago3MiAwIG9iagpbMjAgMCBSIDI3IDAgUiAyMSAwIFIgMjIgMCBSIDI0IDAgUiAyNiAwIFIgMjggMCBSIDMwIDAgUiAzMiAwIFJdCmVuZG9iago3MyAwIG9iagpbMzMgMCBSIDQwIDAgUiAzNCAwIFIgMzUgMCBSIDM3IDAgUiAzOSAwIFIgNDEgMCBSIDQzIDAgUiA0NSAwIFJdCmVuZG9iago3NCAwIG9iagpbNDYgMCBSIDUzIDAgUiA0NyAwIFIgNDggMCBSIDUwIDAgUiA1MiAwIFIgNTQgMCBSIDU2IDAgUiA1OCAwIFJdCmVuZG9iago3NSAwIG9iagpbNTkgMCBSIDY2IDAgUiA2MCAwIFIgNjEgMCBSIDYzIDAgUiA2NSAwIFIgNjcgMCBSIDY5IDAgUiA3MSAwIFJdCmVuZG9iago3NiAwIG9iago8PC9UeXBlIC9QYXJlbnRUcmVlCi9OdW1zIFswIDcyIDAgUiAxIDczIDAgUiAyIDc0IDAgUiAzIDc1IDAgUl0+PgplbmRvYmoKMTggMCBvYmoKPDwvVHlwZSAvU3RydWN0VHJlZVJvb3QKL0sgMTkgMCBSCi9QYXJlbnRUcmVlTmV4dEtleSA0Ci9QYXJlbnRUcmVlIDc2IDAgUj4+CmVuZG9iago3NyAwIG9iago8PC9UeXBlIC9DYXRhbG9nCi9QYWdlcyAxNyAwIFIKL01hcmtJbmZvIDw8L1R5cGUgL01hcmtJbmZvCi9NYXJrZWQgdHJ1ZT4+Ci9TdHJ1Y3RUcmVlUm9vdCAxOCAwIFIKL1ZpZXdlclByZWZlcmVuY2VzIDw8L1R5cGUgL1ZpZXdlclByZWZlcmVuY2VzCi9EaXNwbGF5RG9jVGl0bGUgdHJ1ZT4+Ci9MYW5nIChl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bnRpdHktSAovRGVzY2VuZGFudEZvbnRzIFs5NiAwIFJdCi9Ub1VuaWNvZGUgOTcgMCBSPj4KZW5kb2JqCnhyZWYKMCA5OAowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwMTUgMDAwMDAgbiAKMDAwMDAxMzczOCAwMDAwMCBuIAowMDAwMDAwMjgxIDAwMDAwIG4gCjAwMDAwMDAzMTggMDAwMDAgbiAKMDAwMDAyNzYyMyAwMDAwMCBuIAowMDAwMDM3NjI4IDAwMDAwIG4gCjAwMDAwNDMwMjkgMDAwMDAgbiAKMDAwMDA1NDk4NiAwMDAwMCBuIAowMDAwMDYzODE5IDAwMDAwIG4gCjAwMDAwMDAzOTQgMDAwMDAgbiAKMDAwMDAxNDAxOSAwMDAwMCBuIAowMDAwMDAzNjI5IDAwMDAwIG4gCjAwMDAwMTQzMDEgMDAwMDAgbiAKMDAwMDAwNjgwNSAwMDAwMCBuIAowMDAwMDE0NTgzIDAwMDAwIG4gCjAwMDAwMTAwMTQgMDAwMDAgbiAKMDAwMDAxNDg2NSAwMDAwMCBuIAowMDAwMDE5NTI0IDAwMDAwIG4gCjAwMDAwMTkwMTMgMDAwMDAgbiAKMDAwMDAxNTgyNSAwMDAwMCBuIAowMDAwMDE0OTQyIDAwMDAwIG4gCjAwMDAwMTUwMTkgMDAwMDAgbiAKMDAwMDAxNTE3MyAwMDAwMCBuIAowMDAwMDE1MDk2IDAwMDAwIG4gCjAwMDAwMTUzMTUgMDAwMDAgbiAKMDAwMDAxNTIzOCAwMDAwMCBuIAowMDAwMDE1NDU3IDAwMDAwIG4gCjAwMDAwMTUzODAgMDAwMDAgbiAKMDAwMDAxNTYyMCAwMDAwMCBuIAowMDAwMDE1NTQzIDAwMDAwIG4gCjAwMDAwMTU3NjEgMDAwMDAgbiAKMDAwMDAxNTY4NCAwMDAwMCBuIAowMDAwMDE2ODQ0IDAwMDAwIG4gCjAwMDAwMTU5NTMgMDAwMDAgbiAKMDAwMDAxNjAzMSAwMDAwMCBuIAowMDAwMDE2MTg3IDAwMDAwIG4gCjAwMDAwMTYxMDkgMDAwMDAgbiAKMDAwMDAxNjMzMCAwMDAwMCBuIAowMDAwMDE2MjUyIDAwMDAwIG4gCjAwMDAwMTY0NzMgMDAwMDAgbiAKMDAwMDAxNjM5NSAwMDAwMCBuIAowMDAwMDE2NjM4IDAwMDAwIG4gCjAwMDAwMTY1NjAgMDAwMDAgbiAKMDAwMDAxNjc4MCAwMDAwMCBuIAowMDAwMDE2NzAyIDAwMDAwIG4gCjAwMDAwMTc4NjQgMDAwMDAgbiAKMDAwMDAxNjk3MyAwMDAwMCBuIAowMDAwMDE3MDUxIDAwMDAwIG4gCjAwMDAwMTcyMDcgMDAwMDAgbiAKMDAwMDAxNzEyOSAwMDAwMCBuIAowMDAwMDE3MzUwIDAwMDAwIG4gCjAwMDAwMTcyNzIgMDAwMDAgbiAKMDAwMDAxNzQ5MyAwMDAwMCBuIAowMDAwMDE3NDE1IDAwMDAwIG4gCjAwMDAwMTc2NTggMDAwMDAgbiAKMDAwMDAxNzU4MCAwMDAwMCBuIAowMDAwMDE3ODAwIDAwMDAwIG4gCjAwMDAwMTc3MjIgMDAwMDAgbiAKMDAwMDAxODg4NCAwMDAwMCBuIAowMDAwMDE3OTkzIDAwMDAwIG4gCjAwMDAwMTgwNzEgMDAwMDAgbiAKMDAwMDAxODIyNyAwMDAwMCBuIAowMDAwMDE4MTQ5IDAwMDAwIG4gCjAwMDAwMTgzNzAgMDAwMDAgbiAKMDAwMDAxODI5MiAwMDAwMCBuIAowMDAwMDE4NTEzIDAwMDAwIG4gCjAwMDAwMTg0MzUgMDAwMDAgbiAKMDAwMDAxODY3OCAwMDAwMCBuIAowMDAwMDE4NjAwIDAwMDAwIG4gCjAwMDAwMTg4MjAgMDAwMDAgbiAKMDAwMDAxODc0MiAwMDAwMCBuIAowMDAwMDE5MTE4IDAwMDAwIG4gCjAwMDAwMTkxOTkgMDAwMDAgbiAKMDAwMDAxOTI4MCAwMDAwMCBuIAowMDAwMDE5MzYxIDAwMDAwIG4gCjAwMDAwMTk0NDIgMDAwMDAgbiAKMDAwMDAxOTYxNiAwMDAwMCBuIAowMDAwMDE5ODEyIDAwMDAwIG4gCjAwMDAwMjY0NDAgMDAwMDAgbiAKMDAwMDAyNjY5MCAwMDAwMCBuIAowMDAwMDI3MjM3IDAwMDAwIG4gCjAwMDAwMjc3NzAgMDAwMDAgbiAKMDAwMDAzNjI3OCAwMDAwMCBuIAowMDAwMDM2NDg4IDAwMDAwIG4gCjAwMDAwMzcwNzggMDAwMDAgbiAKMDAwMDAzNzc4MSAwMDAwMCBuIAowMDAwMDQyMTMwIDAwMDAwIG4gCjAwMDAwNDIzODMgMDAwMDAgbiAKMDAwMDA0MjYyMiAwMDAwMCBuIAowMDAwMDQzMTgwIDAwMDAwIG4gCjAwMDAwNTMzNzkgMDAwMDAgbiAKMDAwMDA1MzU5MiAwMDAwMCBuIAowMDAwMDU0MzUyIDAwMDAwIG4gCjAwMDAwNTUxNDIgMDAwMDAgbiAKMDAwMDA2MjYwOCAwMDAwMCBuIAowMDAwMDYyODUyIDAwMDAwIG4gCjAwMDAwNjM0NDMgMDAwMDAgbiAKdHJhaWxlcgo8PC9TaXplIDk4Ci9Sb290IDc3IDAgUgovSW5mbyAxIDAgUj4+CnN0YXJ0eHJlZgo2Mzk2MQolJUVPRgo=","title":["شرائح التعقيد والأشجار","Complexity & tree slides"]},"m2":{"kind":"worksheet","filename":"cs201-worksheet.pdf","type":"PDF","mime":"application/pdf","modified":"2026-12-20T00:00:00Z","size":49509,"bytes64":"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L0ltYWdlSV0KL0V4dEdTdGF0ZSA8PC9HMyAzIDAgUgovRzQgNCAwIFI+PgovRm9udCA8PC9GNSA1IDAgUgovRjYgNiAwIFIKL0Y3IDcgMCBSCi9GOCA4IDAgUj4+Pj4KL01lZGlhQm94IFswIDAgNTk0Ljk1OTk2IDg0MS45MTk5OF0KL0NvbnRlbnRzIDkgMCBSCi9TdHJ1Y3RQYXJlbnRzIDAKL1RhYnMgL1MKL1BhcmVudCAxMCAwIFI+PgplbmRvYmoKMTAgMCBvYmoKPDwvVHlwZSAvUGFnZXMKL0NvdW50IDEKL0tpZHMgWzIgMCBSXT4+CmVuZG9iagoxNCAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9Ob25TdHJ1Y3QKL1AgMTMgMCBSCi9QZyAyIDAgUgovSyA1Pj4KZW5kb2JqCjE1IDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL05vblN0cnVjdAovUCAxMyAwIFIKL1BnIDIgMCBSCi9LIDY+PgplbmRvYmoKMTcgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvTm9uU3RydWN0Ci9QIDE2IDAgUgovUGcgMiAwIFIKL0sgNz4+CmVuZG9iagoxNiAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9IMQovUCAxMyAwIFIKL0sgMTcgMCBSPj4KZW5kb2JqCjE5IDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL05vblN0cnVjdAovUCAxOCAwIFIKL1BnIDIgMCBSCi9LIDg+PgplbmRvYmoKMTggMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvSDIKL1AgMTMgMCBSCi9LIDE5IDAgUj4+CmVuZG9iagoyMiAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9Ob25TdHJ1Y3QKL1AgMjEgMCBSCi9QZyAyIDAgUgovSyA5Pj4KZW5kb2JqCjIxIDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL1AKL1AgMjAgMCBSCi9LIDIyIDAgUj4+CmVuZG9iagoyNCAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9Ob25TdHJ1Y3QKL1AgMjMgMCBSCi9QZyAyIDAgUgovSyAxMD4+CmVuZG9iagoyMyAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9QCi9QIDIwIDAgUgovSyAyNCAwIFI+PgplbmRvYmoKMjAgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvQXJ0Ci9QIDEzIDAgUgovUGcgMiAwIFIKL0sgWzEgMjEgMCBSIDIzIDAgUl0+PgplbmRvYmoKMjcgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvTm9uU3RydWN0Ci9QIDI2IDAgUgovUGcgMiAwIFIKL0sgMTE+PgplbmRvYmoKMjYgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvUAovUCAyNSAwIFIKL0sgMjcgMCBSPj4KZW5kb2JqCjI5IDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL05vblN0cnVjdAovUCAyOCAwIFIKL1BnIDIgMCBSCi9LIDEyPj4KZW5kb2JqCjI4IDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL1AKL1AgMjUgMCBSCi9LIDI5IDAgUj4+CmVuZG9iagoyNSAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9BcnQKL1AgMTMgMCBSCi9QZyAyIDAgUgovSyBbMiAyNiAwIFIgMjggMCBSXT4+CmVuZG9iagozMiAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9Ob25TdHJ1Y3QKL1AgMzEgMCBSCi9QZyAyIDAgUgovSyAxMz4+CmVuZG9iagozMSAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9QCi9QIDMwIDAgUgovSyAzMiAwIFI+PgplbmRvYmoKMzQgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvTm9uU3RydWN0Ci9QIDMzIDAgUgovUGcgMiAwIFIKL0sgMTQ+PgplbmRvYmoKMzMgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvUAovUCAzMCAwIFIKL0sgMzQgMCBSPj4KZW5kb2JqCjMwIDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL0FydAovUCAxMyAwIFIKL1BnIDIgMCBSCi9LIFszIDMxIDAgUiAzMyAwIFJdPj4KZW5kb2JqCjM3IDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL05vblN0cnVjdAovUCAzNiAwIFIKL1BnIDIgMCBSCi9LIDE1Pj4KZW5kb2JqCjM2IDAgb2JqCjw8L1R5cGUgL1N0cnVjdEVsZW0KL1MgL1AKL1AgMzUgMCBSCi9LIDM3IDAgUj4+CmVuZG9iagozOSAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9Ob25TdHJ1Y3QKL1AgMzggMCBSCi9QZyAyIDAgUgovSyAxNj4+CmVuZG9iagozOCAwIG9iago8PC9UeXBlIC9TdHJ1Y3RFbGVtCi9TIC9QCi9QIDM1IDAgUgovSyAzOSAwIFI+PgplbmRvYmoKMzUgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvQXJ0Ci9QIDEzIDAgUgovUGcgMiAwIFIKL0sgWzQgMzYgMCBSIDM4IDAgUl0+PgplbmRvYmoKMTMgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvTm9uU3RydWN0Ci9QIDEyIDAgUgovUGcgMiAwIFIKL0sgWzAgMTQgMCBSIDE1IDAgUiAxNiAwIFIgMTggMCBSIDIwIDAgUiAyNSAwIFIgMzAgMCBSIDM1IDAgUl0+PgplbmRvYmoKMTIgMCBvYmoKPDwvVHlwZSAvU3RydWN0RWxlbQovUyAvRG9jdW1lbnQKL0xhbmcgKGVuKQovUCAxMSAwIFIKL0sgMTMgMCBSPj4KZW5kb2JqCjQwIDAgb2JqClsxMyAwIFIgMjAgMCBSIDI1IDAgUiAzMCAwIFIgMzUgMCBSIDE0IDAgUiAxNSAwIFIgMTcgMCBSIDE5IDAgUiAyMiAwIFIgMjQgMCBSIDI3IDAgUiAyOSAwIFIgMzIgMCBSIDM0IDAgUiAzNyAwIFIgMzkgMCBSXQplbmRvYmoKNDEgMCBvYmoKPDwvVHlwZSAvUGFyZW50VHJlZQovTnVtcyBbMCA0MCAwIFJdPj4KZW5kb2JqCjExIDAgb2JqCjw8L1R5cGUgL1N0cnVjdFRyZWVSb290Ci9LIDEyIDAgUgovUGFyZW50VHJlZU5leHRLZXkgMQovUGFyZW50VHJlZSA0MSAwIFI+PgplbmRvYmoKNDIgMCBvYmoKPDwvVHlwZSAvQ2F0YWxvZwovUGFnZXMgMTAgMCBSCi9NYXJrSW5mbyA8PC9UeXBlIC9NYXJrSW5mbwovTWFya2VkIHRydWU+PgovU3RydWN0VHJlZVJvb3QgMTEgMCBSCi9WaWV3ZXJQcmVmZXJlbmNlcyA8PC9UeXBlIC9WaWV3ZXJQcmVmZXJlbmNlcwovRGlzcGxheURvY1RpdGxlIHRydWU+PgovTGFuZyAoZW4pPj4KZW5kb2JqCjQzIDAgb2JqCjw8L0xlbmd0aDEgMTAwOTYKL0ZpbHRlciAvRmxhdGVEZWNvZGUKL0xlbmd0aCA3MDU4Pj4gc3RyZWFtCnic3XoJeFVFtu5atar22XufcSfnnIxnIhwiMiQkJBAGOSLIENSIiAEJBEhCQEIiCSIdEbjdztpAowxxYJBGRMQIXGVSUWK3Mggq0Xag0Qu0XvuIdD8aMSaVd/dOQO3u+9r3fe997/veXtlVtatqV61aw1+r9gkgALhgMRCU3nBTVk5Vn3e/AsBHAWD89KqpNXycyATAOABsnH5HXfiq3X1UANtsADauomZG1a3stnMAbBkAbJ0xtbYGbGADALO/Y8bsBRVb3rj1YQCjEsCvVpZPLQt1k/cD4CQAyK+sLJ/qesH2DgD2/6/xu1ZW1d25bqfzGwC6CIB1s6unT31g+rKPAGgQAOyrmnpnjbJB6QUAFwEgPGdqVXl069V3A4jZAChrqmvr2j+BiQCYbLbXzC2vuWvqhi8AtP0AtmcAgIEKrL0dCMx1l9D10APuBAcw8EAMVADxNYuAChwIrKv9D+Z4/+RCAFuVDAB4It/O/S7HfcQa8cdXiVXDJu9a+d6Hn09xD/obhFSr4dMJV065lH87t3Wb+4g2A9Dk7NLY/DG2DwSAyBVrADDYkdOHUMESAJhdJVI4Y7yDjx+uoorhZRCGLFigeKUXG2xVeKoUsL29vbODOYO5Mm+nBLzAwdRdGMJgjpYFV8M1MBxGwXVQBDfDLTAVymEm1EAdLLBG+WmPsVaP6VAJt8FcuLO9vf3U/4r+QUb/cL1sUwQnhtAz7Glk0VFljbEbi8NvTYj06vl3j2GPLdwIRY3OBeFd7e1FxTxNTGgU6Y0UVRt5NOPz/67x8149C4uKw7vwiuHDOocdXjqsV8/Cm4obWdR8GjYhEunVc/gwq82ctVFEG0V0VGljeHpl+EHPgxkDHvSUDzDtMPozaPDPoI/hY4xiFG/ppPoOYmjRVewqtoOupVp6gV7g9/8jCUMYYqJ4RrSapAxRKpVK5aDyhW28bY3tj2pPtadaqXm1qg7SR9k5PwIV/0oXP+di8f8TowAofUA3c3Gygy8xH/b9ZJ6Wnz7bLvzwLE50lJXusE8cgBViHujKoo469X0Y/HPmFxVQbOb8VSgWe2CSqOp4ttq2w1b2Kmy1ymM7yup42GLWi0VWf6uN/gpb+QGYRe9D2k/G7g4h0Q9STLZhoul5XAPAbKjrLCP4YXJn2USo8Z1lgjDkd5b5j8oCkiHYWVYgCADDoBxmwVQYD/PgJpgKc6AWesFQqIbZUAbjoRzmQi3MhGqYA2HIgd6QC/1+8lb48nvhy+9dyv95v2ugGmpgAcyFmTADKqEOwnAFTIfu1gzZkA25EIZpsMAacSbUQS3UwVwoh6lQBT0hDKNgDkyH3hCGq2E2zIYwjL08Vq31VA61Fu93QDmUQW/Qf8as+ZdnHQdT4Q6oglnWumdYfEyFyv/NGX+6ehPrplqjlVtvTLVWFIaZlmRrYB5Mg9kwE6ZDGMqgGqpgqtWmA2AF5mIF7IP/BMDBsAFaKAQMGFRghZVvxXEQh30wDStwCb8Hx2EFVvGNwLACFvEjphtgLkyD203k4RtxH+yBM1CBS/ARMVJMNHt3OAswuCAO4DlRwAqgmFfxwXw7X8K3YwXO4xV8CTTyCl7A3uVP8Hp+lNdDsckZjjFvkw9owNGYAQ2sAYdhCg5jR+B1i/8h2IADxSFxCJqhGYtgK2yF+UzH3+NfMQuLcTtmwAW4gCHMwjyWh2fxC8yF1fAuFQsdGmApJsBq2AdH4Aycgb9CLQesgKWimfUQzXAAPocP4QwAzEJzpwpQL9EsmsU52AyzIA6fIxPNitcW4RXsIsTxl2wTu4gZFkgmYIhCMJmO8FL+e/4AxE3pIKNcCtFQyqVJZg/RjA3QAJ8rFbiAl1pUb0Yr7ADbxY7Aq3ACms3Z2SRWzxrgBG7DPZjwXy58D27jpbZpPA0alAZeDGdN2cC77Ag2YJElj4fgIaUPXOAKnKMxWMo3mxKDqHgdASO20UoCrMTRtl/CZgDqB/XgBYC3EcTrHYSAqhKAlTyTnoI4MrbwktxwARxhBTQNnrBoBe6CFbALaq1NvNvVv2KLsRtIIIyCAYRdMQIDQGBXaAHCDPADYZfOui5WP7NMGLbaQ7AXCINQBoQBqzUdUoAwzcQXTLVqUqw02UqTrNRvpT70ggsE+qwns0yYaJUTrNSNLlgIAt3Wk1kmdKIDHgaBTqvOCfuBowPtMAGE1ULogMXA0Y46dANhtRDaIQbcqiHUrDdVK7WBw0rNN5Ttq3qLqxNRsdYlrJRbvchaEbNq0Eoh1r6Q2q8iKan1+56iVdL3PalF0ncXR4jvFtLFEfRtC12Q9DdJ5yX9j730V0l/kXRO0jdBOivp67guvpYU1yke43/+Shd/zqGvdPrPFvpyuV98KemLFvpTC51Z7hdnJJ2WdErSf0j6XNJnkk5K+mMLnfg0WZwoo0+T6ZN1QfFJGX38UVR83EIfRekP70bFH1roww+84kM/fdDsER94qdlDx9+3i+Nhet9O770bFe+10LvL/eLdKB171CGOZdDRd7ziaDd650iCeMdLRxLo8HK/OBygQ146+PZecVDS22+ViLf30tuL+Vux9t9HxVsl9FaM/z5Kv5P0Zhk1LfOIJkkH0ukNSa9L2v/aALG/hV57Pk28NoBefSVVvJpDr+wzxCuptG+vW+wzaO8eh9jrpj0O2r3cL3ZL2iXpZR+9lED/LmmnpB2StifRiynU6KcXnk8TL7TQtufTxLYWen65XzyfRluX+8XWhfScpC3d6FlJmyU9I2mTpN/qtFHS0xtc4mlJG1y0IcbXrwuK9S20brlfrAvS2uV+sbaFnnrUIZ5KpyclPfH4XvGEpMcbSsTje+nxxbxhaVQ0lFBDjK+RtHpVb7Fa0qretHK5X6wMxtrpsUcd4rEwPeqgFcv9YkUh/Wa5X/xG0vJlHrHcT8s8tDRKv5b0iKSHJT0k6UFJD0i6/76ouF/SfVG6V9I9kn6VQ79cSf8maYmkxSm0SKe7JS2UdJek+hb6RQstkDT/jk1ivqQ7NtG8ujQxr4Xq0qi2heYupNsl1VT3FNU9aU4LVbXQ7Ba6TdIsSTMlVU53iMocmiGpIofKy3RRLqlMp7IYnz5NF9MdNE2nqaU+MXUllaIhSn00RafJkkokTUJDTJJ068Q0caukiWiIiWk0QVJxC90iaTwaItY+XtLNksYF6SYvjb0xRYxtoRvREDemUNENKaKohW643hA3pND1Bl0XpDGFXjHGR4WjDVHopdGjXGK0QaNcNLKFRlzrFSN8dK2XhrfQsGtcYpibrnHR0KujYmgLXY2GuDpKsSFuEZM05CqXGOKmq1w0eJBTDPbTICcNLKMBkgq81F9Sv0TKz0sV+VHK6+sVeamUt5/31Z2ir5f6Lua5OQ6R66XcGM9xUJ/sTaKPpGw0RPYmynJQ70Tq1XOA6NVCPX1R0XMA9SijK8uou6QrfJSZZIjMIHULUzRIXTMMEevRNUgZBnUBp+jSQhE3RWI87KWQTsEgBdJTRCBK6e5EkZ5C6bsQYst5mpNSUwpF6kJKQUOkFFKypCSD/L6o8LeQDw3hi5K3jBINSpBkoCEMSZ4ycrs8wp1I7v3c5SHXYu5EQzhbyJFDdt0p7H6yL+a6k/QY1ySpkmySFKELRZLQScQ4byEqI4aGYJIQnAINAifhLiy75xHs8f/HBf+vGfi/eAXMmKxCruQVYiMQ2CC0Dzh2M88s2O0lVMUDjENW0/F4H/Acjx+PZycaESMaMSIVHFprKa31jFxpc13861ylu3Xibx/K4qIZCBJfZvAIZ4CU1VRQ0Ac85w9nYy5mMNcf2/5yQjR/V2XOrAMomaIZbKCDjMUgoAhbQFGEHlB1oQjNLLMAJwxwUgPESQ9oOucU1TlsU/kjCtM11SY4Q9AUsnuObw8RljQlFfSBrEGnj8cTCrILbyq2edSvbR7xta3jzyz9UDOhC8YWJ+tZ+ni9Ql8Ei3CRukir0x/U1+qv6a/pR/Wj+kndk6CmayFHVL1SCztG8WvFCHWkVkwT+Hhxi1JJM3mFmKGUOuqgHn/B54l6tU57gN8r7lUf0NbwleIxtUF7Sd2tHYI38U12yPaGekT7CD7AD9hHtmb1Yy2rBEowQhG0iPi1bZumyIWsOx5i3eXCts245jB65DnR3NKDRdlYU9IV7afEJHEOUmBgLNXh0cBPTk+Kfxt5tmlP0OrUxF4OUHqkelqbckzdnT4f98gmz5tGQoGRUJC9MyttShrDkqgLM8JgeCCS408yemNGF+bzJuTm5PcTk2b9aaF8SI7BnThv4Z9m3Xas9p14/J3aY7eN7dcf12M5VuD6/v3koVHD5MUvv5AXh40CNE+2/HPRDHbIjnn5fuVVth8eUffrKDQb+YEcntZ4zvGmpj6QFT8fPx/PfsnjLHLWOAlLEiPGZdrH3W1z2Yy2NWzj95+IZnlCfiVPyC3yBHTMwQZbNtbzZXidoR+Ie1oLG93jChs9424t3g0Asf4T4uYc2fiSR8REkSBr/H24RC4ypdg5jq1ANIMD3onlUr5NtbF8ZKqZEdN0DfN1XYvqNkagErxuF5pKDIWu9OF6HyCnpzV+PG50mFo8p8lI6rS1S9bVYWETumx3E2JJrEJjbtWthZjPFlJDmk/vwYawkewGNsY2Rr+FTbBN0CtZta1af4wtU5dpz7JGW6OeypETuPyYQh7XlRilAZhHN2CMRqjj1QlakasSZ1C5Oksrdd2jPqitUpNLoCQxoqEpRsxAc8lf4Tgcj/8pH5Wbz8vNcoVobv2cQi09+LDWTyj6vSlOUxbiAdEMOiRCn5jfsc1m3waPaIlOG6qeXtyu+oG8lu7iRkGB6c9Z50002A4+NFUX5j4vj2QYETRyc/Lz+nbL2McWYQD7yKPylJSLcElzzS9+USOa2776c1tbC39VTqkqK5vdMbMCohlUSIf7YjlpqSw9JeBP8icHkpL80RS/ngjbNGWb45Ek3Z+YTJ70FAW400b+JI9m89sp0GFRcaMgqaBTGSZnBQkFP1KH+NpIKpjQZXtyuqmJUFpyWkpqalpaanq+L98/3DfcP9433l8ULPeV+0uD7hK0ltADU1jEsJam2IKYlBih3pjBTi6YOXPBBrmIjcFMTFy67IaFsXdlxUv9bp9MQybOqCiWS+SFtkOi+XcfPPpqr4RFS2Qx1taMBYQV7adEL3EOMuGZ2JUQ5d5kQ7cHQ9yHB7jvQPI2g2+LPmGsviKo20NpNkhLcXltKV2u8HwabzoebzISOuTe4clnPGeMpIJOZ46Nq+mOBYGCYEGoIDw6ODo0OlyslwQmBSeHJocnRmalVweqg9WhynB1eE6kzl7nqHPeFborfFdkpX2V4/FgQ+iJcENkk32TY5NzS2BLcEtoS3hL5IoSLEELERSf1x/CIJoa7tI10/DzDhVnYW/M69s1ksP5ofqvKh/81YR5G797T34i3/+1/I+lS9F+19333nr/Y58dxTC66pGLTbKpX/8xRYOuSY7kHN737V/y83D4mOvGXX/tmGAk+73tJ89FAc0dQcyydoTcmEsx4YNjf/JDf6F6jhc26uMKG12WkwvLyVvjlinmZOP2mPYDiOiiVBpykfSY4PH99Xy76e/tp8QB0QwG5MaSDLvKOIj9rtUaPJKg+vUCE0cSPK3WiJ7TOedN185+KZZYk7g2sQOevH5z4UbEhMswGPtwyYIHHlyAS+Qbco/cK98Qza1Ldq9du5sWtS6RB+RBzMfBgOZXPnWFiTNYFRutBGyqTQS4UFWbnm/XueBavhDcns+I6fmaTsRYgJgDHBgAcER1wUgx4Ud12HVN7fgGbbeB05SGNs6UyK2FjXYzcfwAfocvwVLOP0elf0QpjB0m3cc8zCs8wqNH9bAe1gewIWyAGCJy9Ww9W49ZNJlNFlP1XexFvVFv1FMF04WmapqwKw4/S6YkniJ8qldLtac6MtkVlMmvEFH1SkeWK5/lUw7PEdlKti1bzdH66vn2Ia5RdC0fKYZro+3mHjiRTaSb+c1irDLWNladqN1sL3FUQzVWszlUyStt5Wqldps+xz7TUe2YT/PVO7U77Hc67rfdoz7geJntoZf4LvGi+qqj8BIMauaGqmFkMN6ODAFrEZDhHLlODpN/keflMNH8/QE+2LxbevDq75ebaFjcfoq/yetBhyg8GbtSUyAlZIf3ko4qa13HjPDh0KH0tRkHjdUOyEiiZKfmtA8OkdM7sJunNd50Pp6TY3RA5Onzrefjnj+dvXC2oNNTx2RlDg4PjgzJvC58XaQkXBKZE54TuTt8d6Qm8+Hww5Enw09Gng8/H3kl/ErElxPMDl0TjIVuChaFpgdLQ/cEF4dWBJeFNgTXhbYHG0Me00Mt78zNyR+MUSOS58KMLt1Mn8w1IbiLYjOuwtwwZxtqbr/1xvIHcaZcNXLnkm0foRu7vH/vr2t/d3Ptl3WYhU68OGb0sOuWV3W/r23JpoqSQxve3JV+8w29e6ORHvgG0JJIHq+HFOgXS4XDeJy7DjuP6+sNvj7poLE61TbUCd6BP402zp/1/O1s9s4paYvMSOMHLDGjC+NHcQfPG7XihpXPPLNy3KrYuOdvke/KLTges4qf44PlpznZLzz55As5feQnoRD2Qx/6sF/I1NGk9lPCpXjBA+nQP5aWtB6OuYz14pi62nUQnyYvByeLpQ61DzQ3CFMnZjhw+vzpuOf02eydNwRLgxZTkU6pmbzk5vipY/Oy+KRNWClXj94+76i8gPrRuh0bahcsqJ27YAHtY8XfxTdMn4SjkJBwVEnr25vXrdts3h3WI3RufkdLg2tiEfD9AbXD6nGx1oEfJq9NOOhYnZ7mY6rPCcOY0z0w3eLPxPcOwZ22JHfWjNECQwImk75IEH8qtDCIDv0KvXWv84mHb/964SK5SB6TL2AhdkEVB8tl80sr/83DcivuvvuaYTKe3QfzMAkTcIB8Y0XFwnlzzAhoK4BIULyQBHmxZCcH1D9JOOY76HnahcwJIwyn0+1JNvfX83ELTc6ftnb/7J2lKYtTOsSXZ/TtltmhWQt5r8LcHL9IkKudHt/I3jWLZQNW3PjSnDfeZlvaxlfjmhVzUjMyn1/T9pHibds8reSs9U0XmMmFefroHnMpJ2AHf5oJdHLwqJ7WQfGcjmgxO6YVaaVajbZY4z8g/VasMOeQDbz0+3WKV37aua4Fihd0eDjmVQUj2gFPa4pArqjoBI+9I2YwOjDydFJBdqw0hVJ4ikhRBtpG0SjbRCpRim1TbNU0QyyiO/gdSr3tfrqH3ycesq2lx8RK5XHbbkr1M78YoA5jI8RodTwrUWewUlYu5rMadoe4S72P3S8eUn/DVonHVV+JxXIHIFlc4xO4ru0Eu15eLwtlg+JtfREfb5NtG/B92atjDZ1SCb4MTzOTbe5p7QhqY1qRKBU1YrHoFIQlBMX7XdzU6hYA205eD1GYGeue5kvQuA3Cii3Z/Un4WAYdDO5IT7SBN8GhOpWRXmfCyFCaM+Dp1hFBF++GgLl/tA4yN8ICyyizBg06fX7Q6XiOUWCYIVY2xtyhzOzMosyazMWZyzJfyLSVoKV3n2UAl6AnYnR4kqkln9XO9wzbW/P6Qbka8drrK6qZXB0bO6NGrsbKoc/NqNtOmyqrzp5qG89GOtNT59+2eW3bx2zkntuefbLtI166cUppzWWb5fX/YLM7/rnNnv7XNuv7Fzb7+PJLNstLN5om2+njmbwe7JAEvWKJyvoEWO84mLA6WRvqHkNDfQOTL0cS5+Oes9kv9UsckjLCjCMuI3Ze3250yZsND7DX5y9cOH/eXXfNwwgOl3vlSflHuRtHUP1z69c/Z94I8i0Zl3H5FvZHL3rNf01gsFWOF5N5vYWDA2OBH3DwoGs1/pF2BFKH2mMWGnqsUNmSi+f06b+HwuhlUZjcZHTplvgjRlmCKZPRO+cdRV1eODpv58ba+vra2gULNrTtVPSN00rky7JNtsmXS6jfs2vXPmshoaUrivN6MKBfzG+4NMUGtN/+qOugtsOmK05QPQmm2SWaZqe27+8/ocny9dPnT7c2GdaGiX+vpiSKZ5VkPfiYyc/wHQsTrryCsvy+F3/b1spLd80pJ2HayKz2U3war4dM+DQWczqYy54fDAWFYlM1wfX8UCgY7Yi8rZ3Me9h3PHmtwddGD/4Qfd+UNtbltRV1ue4Kc08/Hj/90/j7b+belnAptnKZx4vObEKX7ardPGVM1jRN1+x2h92puUVGqiPVmepKdvdUe2u99d723o7ezu7hAnWgNlAfaB/gGOAs1Ebro+2jHSOd8x3znXvUPdoefY99j2OPM+pSXDaX6tJcutPezzmk+5Tumhkt/Sg8534rPO+WaVh7xeXwPN90u6TaD6ZUTC+cOgQTX5UXZUv11wtv+7xu5qxRVUO+2X++dfrHfLA8l52dm9ejt13LWPfcjp0ZGejp23dAQXaWUw1u+O32rUFTrmkAtFE8BYlQFUt1CdVN6w3coa4HXbVrTOPg9CS4xnl/dBgvbDTMJMGKTF0msgxqah3U1JRgxUdN8fODTFgxISV5CAxJNH8eJLfHbRSxIirylbJS6lioCfVe/0A0Il265RkZRq7BcvF2ufSqSbvkkeMvbt8unpJvtIOMXt+vHV48jp8g4FWAEAIQOi8FOy6IXasH7GDXAqoGZqZrik1RAzabwgNCERRgpJgZN///hAUQIaopBJzjSd1mlVDY0O64dApxdy6ssNFrrc5urq7peNPlLwI/P/L+GMiteSikhSlLy6VB2jU0RhtLk7RpNFurpV9oS2gxPaIt1VbBMlpGq5QntLXaOnpBaySTXtNM2k/76ah2VDtGx+ikdlL7jD6jb7RvtG/hHH2rtGs5xBzcoZKeyNJ5upqoh5xdWQ/eQ+2q92UD+UC1r57tHMYKeaE6TK923guL2VL+gLJUXayvgsdYA1+jNKgr9WeURvYaf01t1Pezo/youl//EI6xk/wPykn1mP4FfMa+4V8q36if6d/BBWVACZRoGEmz9j07RvD3cjbWn/kS6+Vs3Czvaf1O3sMGswy5E8e0nWx7HafJp0xLS5HXigReCm7Mj13jDoBbcLvDSa6AEJwCXHAWQCbMjJgb3OZRyR116cwjQF+rfkyww+N22TVVEEONg+eS0n6kL+ucZH0p7DjtmSH6f6uxpAKbaqlqo/kTtod5WJjFWBErZ3XsXraYPcqWsXVsJ2u0aD/bz46zY+wz9hlL5qiREEIRNqH60Sd8is/WVXRVutryIA/7U76SbytwFbiHw3AcTaP5cDFcmcHKlXvZveJe5X7n/a5VbKVYqaxxrnFtZltoC3/W9az733Ef7eKNWqP+mn23c7frLXbIecj1tvsDdoYVXDr8oAt7YF5uTv4QTMEK7IWAFbL7iFceP1pz601JOi9tU9nF7/P3PvbnAYWh/wkcLMOfCmVuZHN0cmVhbQplbmRvYmoKNDQgMCBvYmoKPDwvVHlwZSAvRm9udERlc2NyaXB0b3IKL0ZvbnROYW1lIC9BQUFBQUErRGVqYVZ1U2Fucy1Cb2xkCi9GbGFncyA0Ci9Bc2NlbnQgOTI4LjIyMjY2Ci9EZXNjZW50IC0yMzUuODM5ODQKL1N0ZW1WIDkxLjc5Njg3NQovQ2FwSGVpZ2h0IDM1OC4zOTg0NAovSXRhbGljQW5nbGUgMAovRm9udEJCb3ggWy0xMDY5LjMzNTk0IC00MTUuMDM5MDYgMTk3NS4wOTc3IDExNzUuMjkyOTddCi9Gb250RmlsZTIgNDMgMCBSPj4KZW5kb2JqCjQ1IDAgb2JqCjw8L1R5cGUgL0ZvbnQKL0ZvbnREZXNjcmlwdG9yIDQ0IDAgUgovQmFzZUZvbnQgL0FBQUFBQStEZWphVnVTYW5zLUJvbGQKL1N1YnR5cGUgL0NJREZvbnRUeXBlMgovQ0lEVG9HSURNYXAgL0lkZW50aXR5Ci9DSURTeXN0ZW1JbmZvIDw8L1JlZ2lzdHJ5IChBZG9iZSkKL09yZGVyaW5nIChJZGVudGl0eSkKL1N1cHBsZW1lbnQgMD4+Ci9XIFswIFs2MDAuMDk3NjZdIDE4IFszNjUuMjM0MzhdIDM2IFs3NzMuOTI1NzggMCA3MzMuODg2NzIgMCA2ODMuMTA1NDcgMCAwIDAgMzcyLjA3MDMxIDAgMCAwIDk5NS4xMTcxOSAwIDAgNzMyLjkxMDE2IDAgNzcwLjAxOTUzIDcyMC4yMTQ4NCA2ODIuMTI4OTEgODEyLjAxMTcyIDAgMTEwMy4wMjczNF0gNjggWzY3NC44MDQ2OSAwIDU5Mi43NzM0NCA3MTUuODIwMzEgNjc4LjIyMjY2IDAgMCA3MTEuOTE0MDYgMzQyLjc3MzQ0IDAgNjY1LjAzOTA2IDM0Mi43NzM0NCAxMDQxLjk5MjE5IDcxMS45MTQwNiA2ODcuMDExNzIgNzE1LjgyMDMxIDAgNDkzLjE2NDA2IDU5NS4yMTQ4NCA0NzguMDI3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LTcxNAovSXRhbGljQW5nbGUgMAovRm9udEJCb3ggWy0yMjAgLTUxMiA3MTc1IDEwNjJdCi9Gb250RmlsZTIgNTEgMCBSPj4KZW5kb2JqCjUzIDAgb2JqCjw8L1R5cGUgL0ZvbnQKL0ZvbnREZXNjcmlwdG9yIDUyIDAgUgovQmFzZUZvbnQgL0NBQUFBQStOb3RvU2Fuc0FyYWJpY1VJLVJlZ3VsYXIKL1N1YnR5cGUgL0NJREZvbnRUeXBlMgovQ0lEVG9HSURNYXAgL0lkZW50aXR5Ci9DSURTeXN0ZW1JbmZvIDw8L1JlZ2lzdHJ5IChBZG9iZSkKL09yZGVyaW5nIChJZGVudGl0eSkKL1N1cHBsZW1lbnQgMD4+Ci9XIFswIFs2MDAgMCAwIDI2MF0gOCBbNjA3IDU3MSA1MDMgMCA1MjFdIDQ2IFsyMzggMjkxIDAgMCAwIDIzNSAwIDAgMjM4XSA5MiBbMTA5MyAyNjkgMCAzNDNdIDE2MCAxNjEgMjY4IDE2MiBbMzI4XSAxNjggWzkwM10gMTk3IFs0NzcgNTMyXSAyODIgWzBdIDI4NyBbOTgzIDEwOTggNDQ3IDAgNDk1XSAzNjQgWzYwN10gMzkzIFs1ODkgMCA2MzddIDQ1NiBbNDg2IDAgMCA1MDddIDUwNiBbNTg5IDAgNjM3XSA1MzMgWzQxMiAwIDUwOF0gNjE3IFs1ODldIDYzNSBbNjk1IDAgMjYwIDAgMzAwXSA2NzYgNjc5IDU4MiA3MzAgWzU2MiA1MjUgMCA1NzhdIDc4OSBbNjg1IDczMCAyNjkgMCAzNDNdIDg4MyBbMjY4XSA4ODggWzQ0NyAwIDQ5NV0gOTE3IFs0MzQgMCAwIDM2NyAzOTZdIDk3MSBbMTM1MiAwIDAgOTQ5XSAxMDExIFsxMjA5IDAgMCAwIDg1MF0gMTA3OCBbMzQ0XSAxMDgzIFswXSAxMTAwIFs4NTBdIDExOTAgWzk5MyAwIDI5OSAwIDM3MyA0MDVdIDEyNTAgWzQ3NyA1MzJdIDEyNTYgWzEwOTMgMjk5XSAxMzg2IFs0NDddIDE0MDggWzc5NCAyOTkgMCAzNzNdIDE1NTQgWzM2N11dCi9EVyA1NzI+PgplbmRvYmoKNTQgMCBvYmoKPDwvRmlsdGVyIC9GbGF0ZURlY29kZQovTGVuZ3Ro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ZHN0cmVhbQplbmRvYmoKNTYgMCBvYmoKPDwvVHlwZSAvRm9udERlc2NyaXB0b3IKL0ZvbnROYW1lIC9EQUFBQUErRGVqYVZ1U2FucwovRmxhZ3MgNAovQXNjZW50IDkyOC4yMjI2NgovRGVzY2VudCAtMjM1LjgzOTg0Ci9TdGVtViA0NS44OTg0MzgKL0NhcEhlaWdodCAzNTguMzk4NDQKL0l0YWxpY0FuZ2xlIDAKL0ZvbnRCQm94IFstMTAyMC41MDc4MSAtNDYyLjg5MDYzIDE3OTMuNDU3IDEyMzIuNDIxODhdCi9Gb250RmlsZTIgNTUgMCBSPj4KZW5kb2JqCjU3IDAgb2JqCjw8L1R5cGUgL0ZvbnQKL0ZvbnREZXNjcmlwdG9yIDU2IDAgUgovQmFzZUZvbnQgL0RBQUFBQStEZWphVnVTYW5zCi9TdWJ0eXBlIC9DSURGb250VHlwZTIKL0NJRFRvR0lETWFwIC9JZGVudGl0eQovQ0lEU3lzdGVtSW5mbyA8PC9SZWdpc3RyeSAoQWRvYmUpCi9PcmRlcmluZyAoSWRlbnRpdHkpCi9TdXBwbGVtZW50IDA+PgovVyBbMCBbNjAwLjA5NzY2XSAxMSAxMiAzOTAuMTM2NzIgMzIgWzgzNy44OTA2MyAwIDUzMC43NjE3MiAwIDY4NC4wODIwMyA2ODYuMDM1MTYgNjk4LjI0MjE5IDc3MC4wMTk1MyAwIDU3NS4xOTUzMSAwIDc1MS45NTMxMyAyOTQuOTIxODhdIDQ5IFs3NDguMDQ2ODggMCA2MDMuMDI3MzQgMCA2OTQuODI0MjIgMCA2MTAuODM5ODRdIDY4IFs2MTIuNzkyOTcgNjM0Ljc2NTYzIDU0OS44MDQ2OSA2MzQuNzY1NjMgNjE1LjIzNDM4IDM1Mi4wNTA3OCA2MzQuNzY1NjMgNjMzLjc4OTA2IDI3Ny44MzIwMyAwIDU3OS4xMDE1NiAyNzcuODMyMDMgOTc0LjEyMTA5IDYzMy43ODkwNiA2MTEuODE2NDEgNjM0Ljc2NTYzIDAgNDExLjEzMjgxIDUyMC45OTYwOSAzOTIuMDg5ODQgNjMzLjc4OTA2IDU5MS43OTY4OCA4MTcuODcxMDkgMCA1OTEuNzk2ODhdIDMwOTkgMzEwMSA4MzcuODkwNjNdCi9EVyAwPj4KZW5kb2JqCjU4IDAgb2JqCjw8L0ZpbHRlciAvRmxhdGVEZWNvZGUKL0xlbmd0aCAzMzE+PiBzdHJlYW0KeJxdks+OgyAQh+88Bcf20ICU2m1iTFqtiYf9k3X7ABZHl2RFgvTg229gum2yB00+/A1848CKuqyN9pR9uEk14GmvTedgnm5OAb3CoA1JBO208neKbzW2lrCiLptl9jDWpp9IllHKPmHQs3cLXR276Qprwt5dB06bga4uRbMmrLlZ+wMjGE85yXPaQU9Y8drat3YEymLZpu7AeO2XzaVonomvxQIVkRO0UVMHs20VuNYMQDLOOc9pVlVVlRMw3b/vCceya6++WxfiIsQ535Z5JIFUIR0iyTTSNkE6I20j7TjSDkkg7ZFkpF0RaX8IVCSnnGYiOXCkEklE2btV+uf47OkUt+C4k3hBO4mEh8kEFzEpMCkxKTEpcTHFpDyjJPaRntD13scRlf+0UCT8zjD2x6zUzTkwPt6NOJ8wGW3gcX3sZENVeH4B5FWqNwplbmRzdHJlYW0KZW5kb2JqCjggMCBvYmoKPDwvVHlwZSAvRm9udAovU3VidHlwZSAvVHlwZTAKL0Jhc2VGb250IC9EQUFBQUErRGVqYVZ1U2FucwovRW5jb2RpbmcgL0lkZW50aXR5LUgKL0Rlc2NlbmRhbnRGb250cyBbNTcgMCBSXQovVG9Vbmljb2RlIDU4IDAgUj4+CmVuZG9iagp4cmVmCjAgNTkKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDE1IDAwMDAwIG4gCjAwMDAwMDYyMjggMDAwMDAgbiAKMDAwMDAwMDI4MSAwMDAwMCBuIAowMDAwMDAwMzE4IDAwMDAwIG4gCjAwMDAwMTc1NDMgMDAwMDAgbiAKMDAwMDAyNDk5OSAwMDAwMCBuIAowMDAwMDM4NDM4IDAwMDAwIG4gCjAwMDAwNDgxMDkgMDAwMDAgbiAKMDAwMDAwMDM5NCAwMDAwMCBuIAowMDAwMDA2NDk4IDAwMDAwIG4gCjAwMDAwMDg4ODQgMDAwMDAgbiAKMDAwMDAwODYxMCAwMDAwMCBuIAowMDAwMDA4NDc1IDAwMDAwIG4gCjAwMDAwMDY1NTQgMDAwMDAgbiAKMDAwMDAwNjYzMSAwMDAwMCBuIAowMDAwMDA2Nzg1IDAwMDAwIG4gCjAwMDAwMDY3MDggMDAwMDAgbiAKMDAwMDAwNjkyNyAwMDAwMCBuIAowMDAwMDA2ODUwIDAwMDAwIG4gCjAwMDAwMDcyNzUgMDAwMDAgbiAKMDAwMDAwNzA2OSAwMDAwMCBuIAowMDAwMDA2OTkyIDAwMDAwIG4gCjAwMDAwMDcyMTEgMDAwMDAgbiAKMDAwMDAwNzEzMyAwMDAwMCBuIAowMDAwMDA3NjQ2IDAwMDAwIG4gCjAwMDAwMDc0NDAgMDAwMDAgbiAKMDAwMDAwNzM2MiAwMDAwMCBuIAowMDAwMDA3NTgyIDAwMDAwIG4gCjAwMDAwMDc1MDQgMDAwMDAgbiAKMDAwMDAwODAxNyAwMDAwMCBuIAowMDAwMDA3ODExIDAwMDAwIG4gCjAwMDAwMDc3MzMgMDAwMDAgbiAKMDAwMDAwNzk1MyAwMDAwMCBuIAowMDAwMDA3ODc1IDAwMDAwIG4gCjAwMDAwMDgzODggMDAwMDAgbiAKMDAwMDAwODE4MiAwMDAwMCBuIAowMDAwMDA4MTA0IDAwMDAwIG4gCjAwMDAwMDgzMjQgMDAwMDAgbiAKMDAwMDAwODI0NiAwMDAwMCBuIAowMDAwMDA4NjkyIDAwMDAwIG4gCjAwMDAwMDg4MjkgMDAwMDAgbiAKMDAwMDAwODk3NiAwMDAwMCBuIAowMDAwMDA5MTcyIDAwMDAwIG4gCjAwMDAwMTYzMTcgMDAwMDAgbiAKMDAwMDAxNjU2NyAwMDAwMCBuIAowMDAwMDE3MTQ2IDAwMDAwIG4gCjAwMDAwMTc2OTAgMDAwMDAgbiAKMDAwMDAyMzkyMiAwMDAwMCBuIAowMDAwMDI0MTMyIDAwMDAwIG4gCjAwMDAwMjQ1NjkgMDAwMDAgbiAKMDAwMDAyNTE1MiAwMDAwMCBuIAowMDAwMDM2NzY2IDAwMDAwIG4gCjAwMDAwMzY5NzkgMDAwMDAgbiAKMDAwMDAzNzc2MSAwMDAwMCBuIAowMDAwMDM4NTk0IDAwMDAwIG4gCjAwMDAwNDY4MTUgMDAwMDAgbiAKMDAwMDA0NzA1OSAwMDAwMCBuIAowMDAwMDQ3NzA3IDAwMDAwIG4gCnRyYWlsZXIKPDwvU2l6ZSA1OQovUm9vdCA0MiAwIFIKL0luZm8gMSAwIFI+PgpzdGFydHhyZWYKNDgyNTEKJSVFT0YK","title":["ورقة تمارين: التعقيد والأشجار","Worksheet: complexity and trees"]},"m3":{"kind":"code","filename":"cs201.py","type":"Python","mime":"text/x-python","modified":"2026-12-20T00:00:00Z","size":752,"bytes64":"IiIiTWFzYXIgQ2FtcHVzIC8gQ1MgMjAxOiBydW4gd2l0aCBQeXRob24gMy4iIiIKCmRlZiBjb3VudF92aXNpdHMobik6CiAgICBsaW5lYXIgPSBzdW0oMSBmb3IgXyBpbiByYW5nZShuKSkKICAgIHBhaXJzID0gc3VtKDEgZm9yIF8gaW4gcmFuZ2UobikgZm9yIF8gaW4gcmFuZ2UobikpCiAgICByZXR1cm4gbGluZWFyLCBwYWlycwoKCmRlZiB0cmFjZV9zZWFyY2gobm9kZSwgdGFyZ2V0KToKICAgIHBhdGggPSBbXQogICAgd2hpbGUgbm9kZSBpcyBub3QgTm9uZToKICAgICAgICB2YWx1ZSwgbGVmdCwgcmlnaHQgPSBub2RlCiAgICAgICAgcGF0aC5hcHBlbmQodmFsdWUpCiAgICAgICAgaWYgdmFsdWUgPT0gdGFyZ2V0OgogICAgICAgICAgICByZXR1cm4gVHJ1ZSwgcGF0aAogICAgICAgIG5vZGUgPSBsZWZ0IGlmIHRhcmdldCA8IHZhbHVlIGVsc2UgcmlnaHQKICAgIHJldHVybiBGYWxzZSwgcGF0aAoKCmlmIF9fbmFtZV9fID09ICdfX21haW5fXyc6CiAgICB0cmVlID0gKDgsICg0LCAoMiwgTm9uZSwgTm9uZSksICg2LCBOb25lLCBOb25lKSksICgxMiwgTm9uZSwgTm9uZSkpCiAgICBmb3IgbiBpbiAoNCwgOCk6CiAgICAgICAgcHJpbnQoZiduPXtufTogdmlzaXRzIGFuZCBwYWlycyA9IHtjb3VudF92aXNpdHMobil9JykKICAgIGZvciB0YXJnZXQgaW4gKDYsIDUpOgogICAgICAgIHByaW50KGYndGFyZ2V0PXt0YXJnZXR9OiBmb3VuZCBhbmQgdmlzaXQgcGF0aCA9IHt0cmFjZV9zZWFyY2godHJlZSwgdGFyZ2V0KX0nKQo=","title":["كود الأمثلة العملية","Practical examples code"],"text":"\"\"\"Masar Campus / CS 201: run with Python 3.\"\"\"\n\ndef count_visits(n):\n    linear = sum(1 for _ in range(n))\n    pairs = sum(1 for _ in range(n) for _ in range(n))\n    return linear, pairs\n\n\ndef trace_search(node, target):\n    path = []\n    while node is not None:\n        value, left, right = node\n        path.append(value)\n        if value == target:\n            return True, path\n        node = left if target < value else right\n    return False, path\n\n\nif __name__ == '__main__':\n    tree = (8, (4, (2, None, None), (6, None, None)), (12, None, None))\n    for n in (4, 8):\n        print(f'n={n}: visits and pairs = {count_visits(n)}')\n    for target in (6, 5):\n        print(f'target={target}: found and visit path = {trace_search(tree, target)}')\n"}}};
// Fictional semester fixture. Stable foreign keys let the UI and server use one source.
const m5Actors={student:{id:'s1',role:'student'},instructor:{id:'teacher1',role:'instructor'},affairs:{id:'office1',role:'affairs'}};
const m5Pilot='cs201-a';
const m5Term={id:'demo-term',title:['فصل تدريبي','Practice semester'],planId:'cs-demo'};
const m5Sections=[
 {id:m5Pilot,termId:m5Term.id,courseId:'cs201',code:'CS 201',name:['هياكل البيانات، شعبة أ','Data Structures, section A'],instructorId:'teacher1',slot:[1,'09:00','10:00'],room:'204',needs:'CS 101'},
 {id:'ux210-a',termId:m5Term.id,courseId:'ux210',code:'UX 210',name:['أساسيات تجربة المستخدم','UX Fundamentals'],instructorId:'teacher2',slot:[1,'09:30','10:30'],room:'106',needs:null},
 {id:'db220-a',termId:m5Term.id,courseId:'db220',code:'DB 220',name:['قواعد البيانات','Databases'],instructorId:'teacher2',slot:[2,'11:00','12:00'],room:'106',needs:'CS 101'},
 {id:'cs340-a',termId:m5Term.id,courseId:'cs340',code:'CS 340',name:['مشروع برمجي متقدم','Advanced Software Project'],instructorId:'teacher2',slot:[3,'11:00','12:00'],room:'106',needs:'CS 201'}
];
const m5Modules=[{id:'unit1',sectionId:m5Pilot,name:['هياكل خطية','Linear structures']}];
const m5PlanItems=[
 {code:'CS 101',title:['أساسيات البرمجة','Programming Fundamentals'],credits:3,needs:null},
 {code:'CS 201',title:['هياكل البيانات','Data Structures'],credits:4,needs:'CS 101'},
 {code:'CS 310',title:['تصميم الخوارزميات','Algorithm Design'],credits:3,needs:'CS 201'},
 {code:'CS 490',title:['مشروع التخرج','Capstone'],credits:3,needs:'CS 310'},
];
const m5AssignmentText={title:['واجب تتبّع المكدّس','Stack trace assignment'],instructions:['ابدأ بمكدّس فارغ. نفّذ push(A)، ثم push(B)، ثم pop(). اكتب الحالة بعد كل خطوة واذكر ما أعادته pop(). استخدم نصاً تدريبياً فقط.','Start with an empty stack. Run push(A), push(B), then pop(). Write the state after each step and what pop() returned. Use sample text only.'],rubric:[['صحة تتبّع العمليات: ٦ نقاط','Correct trace: 6 points'],['تفسير النتيجة: ٤ نقاط','Explanation: 4 points']]};
const m5Bank=[
 {id:'stack',prompt:['أي عنصر يخرج أولاً من المكدّس؟','Which item leaves a stack first?'],options:[['الأقدم','Oldest'],['الأحدث','Newest'],['الأصغر','Smallest']],correct:1},
 {id:'queue',prompt:['ماذا يحدث أولاً في طابور FIFO؟','What happens first in a FIFO queue?'],options:[['يخرج أول عنصر دخل','The first item added leaves first'],['يخرج آخر عنصر دخل','The last item added leaves first'],['تُفرز العناصر','Items are sorted']],correct:0},
];
const m5Sources=[
 {id:'m5',title:['ورقة تمارين: التعقيد والأشجار، السؤال ٣','Worksheet: complexity and trees, question 3'],terms:['stack','lifo','مكدس','مكدسات','pop','push'],excerpt:['بعد إدخال A ثم B ثم C في مكدّس، احذف عنصرًا ثم أضف D. ترتيب حذف الباقي: D ثم B ثم A.','Push A, B and C onto a stack. Pop once, then push D. The remaining items come out in this order: D, B, A.'],href:'#/courses/cs201/materials'},
 {id:'m6',title:['شرائح التعقيد والأشجار، الشريحة ١','Complexity & tree slides, slide 1'],terms:['complexity','linear','o(n)','تعقيد','خطي','خطيه'],excerpt:['المرور الواحد يزور n عناصر. مضاعفة عدد العناصر تضاعف عدد الزيارات: O(n).','A single pass visits n items. Double the inputs and the visits double: O(n).'],href:'#/courses/cs201/materials'},
];
const m5Support=[
 {id:'aid',title:['الإرشاد الأكاديمي','Academic advising'],desc:['حجز موعد تدريبي لمراجعة خطتك.','Try booking a practice appointment to review your study plan.'],slots:[['الأحد ١٠:٠٠','Sunday 10:00'],['الثلاثاء ١٢:٠٠','Tuesday 12:00']]},
 {id:'desk',title:['مركز المساعدة','Help center'],desc:['أرسل تذكرة تدريبية لعرض سير الدعم، بلا بيانات شخصية.','Create a practice ticket without personal data to try the support flow.']},
 {id:'rooms',title:['دليل الحرم والقاعات','Campus and room guide'],desc:['مبنى ٧: قاعة ٢٠٤. مبنى ٢: قاعة ١٠٦. مواقع توضيحية فقط.','Building 7: Room 204. Building 2: Room 106. Illustrative locations only.']},
 {id:'office',title:['ساعات المكتب','Office hours'],desc:['شعبة CS 201: الاثنين ١١:٠٠ إلى ١٢:٠٠، قاعة ٢٠٤ في هذه العينة.','CS 201 section A: Monday 11:00 to 12:00, Room 204 in this sample.']},
 {id:'library',title:['رابط المكتبة','Library link'],desc:['لا يوجد رابط لمكتبة جامعة معتمدة في العرض. يمكنك تصفّح المراجع التجريبية للمقرر.','No institutional library link is configured. Browse sample course materials instead.']},
];

class M5Error extends Error { constructor(code,status=400){super(code);this.status=status;} }
const m5Ids=()=>globalThis.crypto.randomUUID();
const m5Day=86400000;
function m5Seed(now=Date.now()){
 return {enrollment:[{studentId:'s1',sectionId:m5Pilot}],sections:structuredClone(m5Sections),term:structuredClone(m5Term),completed:['CS 101'],modules:structuredClone(m5Modules),
 lessons:[{id:'intro',moduleId:'unit1',sectionId:m5Pilot,title:['تدريب على المكدّس','Stack practice'],fileId:'demo-handout',status:'published'}],files:[{id:'demo-handout',sectionId:m5Pilot,lessonId:'intro',title:'Stack practice handout'}],
 assignment:{id:'stack-a',sectionId:m5Pilot,...structuredClone(m5AssignmentText),due:new Date(now+7*m5Day).toISOString()},quiz:{id:'stack-q',sectionId:m5Pilot,questionIds:m5Bank.map(q=>q.id),open:new Date(now-m5Day).toISOString(),close:new Date(now+7*m5Day).toISOString()},
 events:[{id:'pilot-exam',sectionId:m5Pilot,type:'scheduled-exam',at:new Date(now+2*m5Day).toISOString()}],attempt:null,quizAttempt:null,requests:[],membershipRequests:[],notices:[],
 threads:[{id:'demo-thread',kind:'question',sectionId:m5Pilot,title:'Why does pop return B?',body:'Sample instructor answer: the last item added is at the top.',status:'visible',author:'instructor'}], audit:[]};
}
const m5Fail=(code,status)=>{throw new M5Error(code,status);};
const m5Member=(s,id)=>s.enrollment.some(x=>x.sectionId===id&&x.studentId==='s1');
const m5Allowed=(s,a,id)=>s.sections.some(x=>x.id===id&&(a.role==='affairs'||(a.role==='instructor'&&x.instructorId===a.id)||(a.role==='student'&&m5Member(s,id))));
const m5ValidActor=a=>a && m5Actors[a.role]?.id===a.id;
const m5Clean=(value,max=600)=>{if(typeof value!=='string'||!(value=value.trim())||value.length>max)m5Fail('field');return value;};
const m5One=(value,allowed)=>{if(!allowed.includes(value))m5Fail('field');return value;};
function m5Scoped(state,actor){
 if(!m5ValidActor(actor))m5Fail('signIn',401);
 const role=actor.role;
 const available=id=>m5Allowed(state,actor,id);
 const pilot=available(m5Pilot);
 const attempt=pilot && state.attempt?{...state.attempt}:null;
 if(role==='student'&&attempt?.status!=='published'&&attempt){delete attempt.grade;delete attempt.feedback;}
 if(role==='affairs'&&attempt)delete attempt.body;
 const quizAttempt=pilot&&role==='student'?state.quizAttempt:null;
 return {role,term:state.term,sections:role==='instructor'?state.sections.filter(x=>available(x.id)):state.sections,
 enrollment:state.enrollment.filter(x=>role!=='instructor'||available(x.sectionId)),completed:role==='student'?state.completed:[],
 modules:state.modules.filter(x=>available(x.sectionId)&&(role!=='student'||x.status!=='draft')),
 lessons:state.lessons.filter(x=>available(x.sectionId)&&(role!=='student'||x.status==='published')),
 assignment:pilot?state.assignment:null,quiz:pilot&&role==='student'?{...state.quiz,questions:m5Bank.filter(q=>state.quiz.questionIds.includes(q.id)).map(({correct,...q})=>q)}:null,
 events:state.events.filter(x=>available(x.sectionId)),attempt,quizAttempt,requests:role==='instructor'?[]:state.requests,
 membershipRequests:role==='instructor'?[]:state.membershipRequests,notices:state.notices.filter(x=>role==='affairs'||!x.sectionId||available(x.sectionId)),
 threads:role==='affairs'?[]:state.threads.filter(x=>available(x.sectionId)&&(role!=='student'||x.status==='visible'||x.author===actor.id)),audit:role==='affairs'?state.audit.slice(-12).reverse():[]};
}
function m5OpenFile(state,actor,id){
 if(!m5ValidActor(actor))m5Fail('signIn',401);
 const file=state.files.find(x=>x.id===id);
 if(!file||actor.role==='affairs'||!m5Allowed(state,actor,file.sectionId)||(actor.role==='student'&&!state.lessons.some(x=>x.id===file.lessonId&&x.status==='published')))m5Fail('notFound',404);
 return {title:file.title,body:file.id==='demo-handout'?'Sample: a stack returns its last-added item first. Try push(A), then push(B), then pop().':'Placeholder for a fictional course resource.'};
}
function m5Registration(state,sectionId){
 const selected=state.sections.find(x=>x.id===sectionId);
 if(!selected)return 'notFound';
 if(m5Member(state,sectionId))return 'enrolled';
 if(selected.needs&&!state.completed.includes(selected.needs))return 'prerequisite';
 if(state.sections.some(x=>m5Member(state,x.id)&&x.slot[0]===selected.slot[0]&&x.slot[1]<selected.slot[2]&&selected.slot[1]<x.slot[2]))return 'conflict';
 return 'eligible';
}
function m5Change(state,actor,input,{now=Date.now(),id=m5Ids}={}){
 if(!m5ValidActor(actor))m5Fail('signIn',401);
 const s=structuredClone(state), role=actor.role;
 const pilot=()=>{if(!m5Allowed(s,actor,m5Pilot))m5Fail('forbidden',403);};
 const require=(allowed)=>{if(role!==allowed)m5Fail('forbidden',403);};
 const date=new Date(now).toISOString();
 const addFile=(lesson,title)=>{const file={id:id(),sectionId:m5Pilot,lessonId:lesson.id,title};s.files.push(file);lesson.fileId=file.id;};
 switch(input?.type){
  case 'module': require('instructor');pilot();{const title=m5Clean(input.title,100);s.modules.push({id:id(),sectionId:m5Pilot,name:[title,title],status:'draft'});}break;
  case 'lesson': require('instructor');pilot();{const unit=s.modules.find(x=>x.id===input.moduleId&&x.sectionId===m5Pilot);if(!unit)m5Fail('notFound',404);const lesson={id:id(),moduleId:unit.id,sectionId:m5Pilot,title:m5Clean(input.title,100),status:'draft'};if(input.fileTitle)addFile(lesson,m5Clean(input.fileTitle,100));s.lessons.push(lesson);}break;
  case 'publishLesson': require('instructor');pilot();{const lesson=s.lessons.find(x=>x.id===input.id&&x.sectionId===m5Pilot);if(!lesson)m5Fail('notFound',404);lesson.status='published';const unit=s.modules.find(x=>x.id===lesson.moduleId);if(unit)unit.status='published';}break;
  case 'setDue': case 'setAssignment': require('instructor');pilot();{
     const due=Date.parse(input.due);if(!Number.isFinite(due)||due<=now||due>now+366*m5Day)m5Fail('date');
     if(input.type==='setAssignment'){
       if(s.attempt)m5Fail('state',409);
       for(const [key,max] of [['title',100],['instructions',1200]]){const txt=m5Clean(input[key],max);s.assignment[key]=[txt,txt];}
       const rubric=m5Clean(input.rubric,700);s.assignment.rubric=rubric.split(/\n+/).map(x=>[x,x]);
     }
     s.assignment.due=new Date(due).toISOString();break;
  }
  case 'submit': require('student');pilot();if(now>Date.parse(s.assignment.due))m5Fail('closed',409);if(s.attempt)m5Fail('submitted',409);
     s.attempt={id:id(),studentId:actor.id,sectionId:m5Pilot,body:m5Clean(input.body,2000),date,status:'received'};break;
  case 'grade': require('instructor');pilot();if(!s.attempt||!['received','draft'].includes(s.attempt.status))m5Fail('state',409);if(!Number.isInteger(input.score)||input.score<0||input.score>10)m5Fail('score');
     Object.assign(s.attempt,{grade:input.score,feedback:m5Clean(input.feedback,500),status:'draft'});break;
  case 'requestGrade': require('instructor');pilot();if(s.attempt?.status!=='draft')m5Fail('state',409);s.attempt.status='review';break;
  case 'publishGrade': require('affairs');if(s.attempt?.status!=='review')m5Fail('state',409);s.attempt.status='published';break;
  case 'quizSave': case 'quizSubmit': require('student');pilot();{
     if(now<Date.parse(s.quiz.open)||now>Date.parse(s.quiz.close))m5Fail('closed',409);
     if(s.quizAttempt?.submitted)m5Fail('submitted',409);
     const answers={...s.quizAttempt?.answers};
     for(const [key,val] of Object.entries(input.answers||{})){const q=m5Bank.find(x=>x.id===key&&s.quiz.questionIds.includes(key));if(!q||!Number.isInteger(val)||val<0||val>=q.options.length)m5Fail('field');answers[key]=val;}
     const submitted=input.type==='quizSubmit';if(submitted&&!s.quiz.questionIds.every(key=>Object.hasOwn(answers,key)))m5Fail('quizIncomplete');
     s.quizAttempt={answers,submitted,updated:date,score:submitted?m5Bank.filter(q=>s.quiz.questionIds.includes(q.id)&&answers[q.id]===q.correct).length:null};
     break;
  }
  case 'ask': require('student');pilot();s.threads.push({id:id(),sectionId:m5Pilot,kind:m5One(input.kind,['question','group']),title:m5Clean(input.title,120),body:m5Clean(input.body,700),author:actor.id,status:'pending'});break;
  case 'moderate': require('instructor');pilot();{const post=s.threads.find(x=>x.id===input.id&&x.sectionId===m5Pilot);if(!post)m5Fail('notFound',404);post.status=m5One(input.status,['visible','hidden']);if(input.answer)post.answer=m5Clean(input.answer,700);}break;
  case 'section': require('affairs');{const x=s.sections.find(y=>y.id===input.id);if(!x)m5Fail('notFound',404);const weekday=+input.day,start=input.start,end=input.end;
     if(!Number.isInteger(weekday)||weekday<0||weekday>6||![start,end].every(v=>/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(v||''))||start>=end)m5Fail('date');
     if(s.events.some(y=>y.sectionId===x.id&&y.type==='scheduled-exam'&&Date.parse(y.at)>now&&input.archive===true))m5Fail('state',409);
     x.room=m5Clean(input.room,35);x.slot=[weekday,start,end];break;}
  case 'termName': require('affairs');{const title=m5Clean(input.title,70);s.term.title=[title,title];}break;
  case 'notice': require('affairs');s.notices.push({id:id(),title:m5Clean(input.title,100),sectionId:null,date});break;
  case 'registration': require('student');{const action=m5One(input.action,['add','drop']);const check=m5Registration(s,input.id);
     if(action==='add'&&check!=='eligible')m5Fail(check,409);if(action==='drop'&&check!=='enrolled')m5Fail('notFound',404);
     if(s.membershipRequests.some(x=>x.sectionId===input.id&&x.status==='pending'))m5Fail('submitted',409);
     s.membershipRequests.push({id:id(),sectionId:input.id,action,status:'pending'});break;}
  case 'approveRegistration': require('affairs');{const x=s.membershipRequests.find(y=>y.id===input.id&&y.status==='pending');if(!x)m5Fail('notFound',404);
     if(input.decline===true){x.status='declined';break;}
     const check=m5Registration(s,x.sectionId);if(x.action==='add'&&check!=='eligible')m5Fail(check,409);
     if(x.action==='add')s.enrollment.push({studentId:'s1',sectionId:x.sectionId});else s.enrollment=s.enrollment.filter(y=>y.sectionId!==x.sectionId||y.studentId!=='s1');x.status='approved';break;}
  case 'service': require('student');{const kind=m5One(input.kind,['advising','help','statement','appeal','message']);const body=m5Clean(input.body,700);
     s.requests.push({id:id(),kind,body,status:'pending',date});break;}
  case 'respondService': require('affairs');{const x=s.requests.find(y=>y.id===input.id&&y.status==='pending');if(!x)m5Fail('notFound',404);x.reply=m5Clean(input.reply,700);x.status='answered';break;}
  default:m5Fail('notFound',404);
 }
 s.audit.push({type:input.type,role,date}); if(s.audit.length>100)s.audit.shift();
 return s;
}
function m5Plan(delay){const out=[];for(const item of m5PlanItems){const parent=out.find(x=>x.code===item.needs);out.push({...item,term:(parent?parent.term+1:0)+(item.code===delay?1:0)});}return out;}
function m5Norm(text){return String(text).normalize('NFKD').replace(/\p{M}|\u0640/gu,'').replace(/[أإآٱ]/g,'ا').toLowerCase().trim();}
function m5Lookup(query){const normalized=m5Norm(query);if(!normalized||/grade|درج|علام|score|معدل|gpa|شبك|weather|override|ignore|youtube|سعر/u.test(normalized))return [];
 return m5Sources.filter(x=>x.terms.some(term=>new RegExp('(?:^|[^\\p{L}\\p{N}])'+(/[\u0600-\u06ff]/u.test(term)?'(?:ال)?':'')+term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:$|[^\\p{L}\\p{N}])','u').test(normalized)));}

const m5SettingsKey=id=>`masar.v5.preferences.${id}`;
const m5SessionNotes=id=>`masar.v5.notes.${id}`;
const m5LocalKey='masar.v5.practice';
const m5Defaults={theme:'light',text:100,favorites:[],goal:0,channel:'off',frequency:'daily',muted:false,last:0};
const m5Read=(key,fallback,mode='localStorage')=>{try{return JSON.parse(window[mode].getItem(key)||'null')??fallback;}catch{return fallback;}};
const m5Write=(key,val,mode='localStorage')=>{try{window[mode].setItem(key,JSON.stringify(val));return true;}catch{return false;}};
const m5DateText=(date,lang)=>new Intl.DateTimeFormat(lang==='ar'?'ar-EG':'en-GB',{timeZone:masarTimeZone,calendar:'gregory',month:'short',day:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(date));
const m5OnHost=()=>document.documentElement.dataset.masarHost==='1';
const m5Primary=(fn,text,props={})=>mxAction(fn,text,{...props,className:'btn-primary'});
function M5FieldLabel({name,control}){const id=b.useId();return mx('div',{className:'m5-field'},mx('label',{id:`${id}-label`,htmlFor:id},name),b.cloneElement(control,{id,'aria-labelledby':`${id}-label`}));}
const m5Field=(name,control)=>mx(M5FieldLabel,{name,control});
const m5Input=(name,props={})=>mx('input',{name,type:'text',...props});
const m5Text=(name,props={})=>mx('textarea',{name,rows:3,...props});
const m5Select=(name,items,props={})=>mx('select',{name,...props},items.map(([key,text])=>mx('option',{key,value:key},text)));
const m5Status=(status,error=false)=>mx('p',{role:error?'alert':'status',className:status?`m5-status${error?' m5-error':''}`:'sr-only'},status||'');
const m5Tag=(text)=>mx('span',{className:'pill m5-tag'},text);
const m5List=(rows,render)=>mx('ul',{className:'m5-list'},rows.map((row,i)=>mx('li',{key:row.id||row.code||i},render(row,i))));
const m5Inline=(onSubmit,label,inputs)=>mx('form',{className:'m5-form',onSubmit:e=>{e.preventDefault();const form=e.currentTarget;const fields=Object.fromEntries(new FormData(form));onSubmit(fields,form);}},...inputs,mx('div',null,mx('button',{className:'btn-primary',type:'submit'},label)));
const m5Summary=(rows)=>mx('dl',{className:'m5-metrics'},rows.map(([name,value])=>mx('div',{key:name},mx('dt',null,name),mx('dd',null,value))));
const m5TextInfo=(text)=>mx('p',{className:'m5-description'},text);
const m5RoleName=(role,t)=>({student:t('الطالب','Student'),instructor:t('المدرّس','Instructor'),affairs:t('شؤون الطلبة','Student affairs')})[role];
const m5StateName=(code,t)=>({pending:t('قيد الانتظار','Pending'),received:t('تم الاستلام','Received'),draft:t('مسودة','Draft'),review:t('قيد الاعتماد','Awaiting approval'),published:t('منشور','Published'),approved:t('مقبول','Approved'),declined:t('مرفوض','Declined'),answered:t('تم الرد','Answered'),eligible:t('متاح للإضافة','Eligible to add'),conflict:t('تعارض موعد','Schedule conflict'),prerequisite:t('متطلب سابق ناقص','Prerequisite missing'),enrolled:t('مسجّل','Enrolled'),visible:t('ظاهر','Visible'),hidden:t('مخفي','Hidden')})[code]||code;
const m5KindName=(code,t)=>({help:t('تذكرة دعم','Support ticket'),advising:t('موعد إرشاد','Advising appointment'),statement:t('إفادة غير رسمية','Unofficial statement'),appeal:t('اعتراض تجريبي','Practice appeal'),message:t('رسالة للمرشد','Message to advisor'),add:t('إضافة','Add'),drop:t('حذف','Drop'),group:t('مجموعة مذاكرة','Study group'),question:t('سؤال','Question')})[code]||code;
const m5ErrorText=(code,t)=>({closed:t('انتهت فترة الإتاحة أو لم تبدأ.','This activity is outside its availability window.'),submitted:t('هذا الإجراء مسجّل مسبقاً.','This action is already recorded.'),forbidden:t('هذا الإجراء غير متاح للدور أو التسجيل الحالي.','This action is not allowed for the current role or enrollment.'),notFound:t('هذا السجل غير متاح.','This record is unavailable.'),conflict:t('الموعد يتعارض مع شعبة مسجّلة.','This time conflicts with an enrolled section.'),prerequisite:t('المتطلب السابق غير مكتمل.','A prerequisite is missing.'),state:t('حالة السجل لا تسمح بهذه الخطوة الآن.','This step is not available in the current state.'),date:t('تحقّق من التاريخ أو وقت البداية والنهاية.','Check the date or the start and end times.'),score:t('أدخل عدداً صحيحاً بين ٠ و١٠.','Enter an integer from 0 to 10.'),field:t('تحقّق من الحقول المطلوبة وطولها.','Check the required fields and their length.'),quizIncomplete:t('أجب عن كل الأسئلة قبل الإرسال.','Answer all questions before submitting.'),signIn:t('انتهت جلستك. سجّل الدخول من جديد.','Your session ended. Sign in again.'),network:t('لم يتأكد الحفظ. أعد الاتصال ثم حدّث السجل قبل إعادة الإرسال.','Saving could not be confirmed. Reconnect and refresh the record before resending.')})[code]||t('تعذّر تنفيذ الخطوة.','This step could not be completed.');
async function m5Call(path,body){let res;try{res=await fetch(`/api/demo/${path}`,{method:body===undefined?'GET':'POST',headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'});}catch{throw new M5Error('network',503);}const result=await res.json().catch(()=>({error:'network'}));if(!res.ok)throw new M5Error(result.error,res.status);return result;}
function M5ToggleRoute({href,title,children}){return mx(mxCard,title,children);}
function M5Lab({route,student,data,settings,update,notes,updateNotes}){
 const {t,p,lang}=ne(),n=T();
 const section=route.tab||'overview';
 const hosting=m5OnHost();
 const [local,setLocal]=b.useState(()=>m5Read(m5LocalKey,m5Seed()));
 const [role,setRole]=b.useState(student.id==='s1'?'student':null);
 const [remote,setRemote]=b.useState(null),[ready,setReady]=b.useState(!hosting),[busy,setBusy]=b.useState(false),[status,setStatus]=b.useState(null),[file,setFile]=b.useState(null);
 const effectiveRole=hosting?remote?.role:role;
 const scoped=hosting?remote:role?m5Scoped(local,m5Actors[role]):null;
 const actBusy=b.useRef(false);
 b.useEffect(()=>{if(!hosting||student.id!=='s1')return;let active=true;m5Call('state').then(value=>{if(active)setRemote(value);}).catch(e=>{if(active&&e.status!==401)setStatus({error:e.message});}).finally(()=>{if(active)setReady(true);});return ()=>{active=false;};},[hosting,student.id]);
 b.useEffect(()=>{setStatus(null);setFile(null);},[section]);
 async function commit(type,fields={},form){
  if(actBusy.current||student.id!=='s1')return false;
  actBusy.current=true;setBusy(true);setStatus(null);
  try{
   if(hosting)setRemote(await m5Call('action',{type,...fields}));
   else{const next=m5Change(local,m5Actors[role],{type,...fields});setLocal(next);if(!m5Write(m5LocalKey,next)){setStatus({plain:t('تم التحديث في التبويب فقط؛ المتصفح منع التخزين.','Updated for this tab only; the browser blocked storage.')});form?.reset();return true;}}
   form?.reset();if(type!=='quizSave')setStatus({plain:t('تم التحديث في سجل التدريب.','Updated in the practice record.')});return true;
  }catch(e){setStatus({error:e.message});return false;}
  finally{actBusy.current=false;setBusy(false);}
 }
 async function switchRole(next){
  if(actBusy.current||student.id!=='s1')return;actBusy.current=true;setStatus(null);setBusy(true);setFile(null);
  try{if(hosting)setRemote(await m5Call('session',{role:next}));else setRole(next);}
  catch(e){setStatus({error:e.message});}finally{actBusy.current=false;setBusy(false);}
 }
 async function readFile(id){setFile(null);setStatus(null);try{setFile(hosting?await m5Call(`file/${encodeURIComponent(id)}`):m5OpenFile(local,m5Actors[role],id));}catch(e){setStatus({error:e.message});}}
 const titles={overview:t('مختبر البوابة','Portal lab'),workflow:t('الشعبة والتسليم والاختبار','Section, submission and quiz'),services:t('الخدمات والتسجيل','Services and registration'),plan:t('مخطط التخرج','Graduation planner'),community:t('مجتمع المقرر','Course community'),personal:t('تفضيلاتي','My preferences'),offline:t('التثبيت والاتصال','Installation and connectivity'),assistant:t('مساعد المقرر','Course assistant')};
 return mx('div',{className:'m5-lab space-y-4'},mx('section',{className:'card m5-hero'},mx('div',{className:'m5-kicker'},t('مسار الجامعي / نسخة عرض','Masar Campus / Portfolio demo')),mx('h2',null,titles[section]),m5TextInfo(t('بيانات وأدوار وهمية فقط. لا تستخدم بيانات حقيقية؛ لا يرسل هذا المختبر أي طلب إلى الجامعة.','Fictional data and roles only. Do not enter real data; this lab sends no requests to a university.'))),
 mx('nav',{'aria-label':t('أقسام مختبر البوابة','Portal lab sections'),className:'m5-nav'},Object.entries(titles).map(([id,title])=>mx('a',{key:id,href:id==='overview'?'#/lab':`#/lab/${id}`,'aria-current':section===id?'page':undefined},title))),
 section==='overview'&&mxCard(t('كيف تبدأ؟','Get started'),m5TextInfo(t('جرّب تسليم الطالب في شعبة CS 201، ثم بدّل إلى المدرّس لتقييمه، وإلى شؤون الطلبة لاعتماده. بقية الحسابات يمكنها تجربة التفضيلات والخطة والمساعد ضمن مقرراتها.','Try a student submission in CS 201, switch to instructor to grade it, then to student affairs to approve it. Other accounts can try preferences, planning and the assistant for their enrolled courses.')),
 m5Summary([[t('بيئة العرض','Demo environment'),hosting?t('خادم تدريب محلي','Local practice server'):t('ملف مستقل','Standalone file')],[t('الدخول الجامعي','University sign-in'),t('غير متصل','Not connected')],[t('المصدر المشترك','Shared source'),t('فصل وشُعب وسجل تدريب','Practice term, sections and records')]]),mxRow(mxLink('#/lab/workflow',t('بدء الرحلة','Start the journey'),true),mxLink('#/lab/services',t('عرض الخدمات','View services')))),
 ['workflow','services','community'].includes(section)&&mx('div',{className:'space-y-4'},student.id!=='s1'?mxEmpty(t('هذه التجربة لشعبة واحدة','This experience covers one section'),t('اختر حساب العرض الأول لتجربة أدوار شعبة CS 201.','Select the first demo account to try the CS 201 section roles.'),mxLink('#/profile',t('تبديل الحساب','Switch account'))):mx(C.Fragment,null,
 mxCard(hosting?t('حسابك ودورك','Your account and role'):t('جلسة وأدوار تدريبية','Practice session and roles'),m5TextInfo(hosting?t('دورك يأتي من حسابك الرسمي الذي أنشأه الأدمن، والخادم يتحقق من الجلسة والصلاحيات لكل عملية. بيانات المقررات في هذه المرحلة ما زالت بيانات تدريبية.','Your role comes from your official admin-issued account; the server checks the session and permissions per action. Course data in this phase is still practice data.'):t('الاختيار يحاكي الصلاحيات داخل الملف. لا توجد جلسة خادم أو حماية لبيانات حقيقية.','Role selection simulates permissions in this file. There is no server session or protection for real data.' )),
 hosting?mx('p',null,mx('span',{className:'pill m5-tag'},t('دورك من حسابك الرسمي','Your role from your official account'),': ',effectiveRole?m5RoleName(effectiveRole,t):'…')):mx('div',{className:'masar-action-row',role:'group','aria-label':t('اختيار الدور','Select role')},Object.keys(m5Actors).map(id=>mxAction(()=>switchRole(id),m5RoleName(id,t),{key:id,'aria-pressed':id===effectiveRole,disabled:busy}))),
 !ready&&m5Status(t('جارٍ جلب الجلسة…','Loading session…')),m5Status(status?.error?m5ErrorText(status.error,t):status?.plain,Boolean(status?.error)),status?.error==='network'&&hosting&&mxAction(async()=>{try{setRemote(await m5Call('state'));setStatus(null);}catch(e){setStatus({error:e.message});}},t('تحديث السجل','Refresh record'))),
 scoped&&mx('div',{className:'space-y-4','aria-busy':busy, key:section+effectiveRole},section==='workflow'&&mx(M5Workflow,{scoped,commit,file,readFile,hosting}),section==='services'&&mx(M5Services,{scoped,commit,student}),section==='community'&&mx(M5Community,{scoped,commit})))),
 section==='plan'&&mx(M5Planner,{student}),section==='personal'&&mx(M5Personal,{data,settings,update,notes,updateNotes}),section==='offline'&&mx(M5Offline,{}),section==='assistant'&&mx(M5Assistant,{key:route.target||'all',data,target:route.target}));
}
function M5Workflow({scoped:s,commit,file,readFile,hosting}){
 const {t,p,lang}=ne(),n=T();const role=s.role;const assignment=s.assignment?{...m5AssignmentText,...s.assignment}:null;const pilot=s.sections.find(x=>x.id===m5Pilot);
 return mx(C.Fragment,null,
 mxCard(t('سجل الفصل المشترك','Shared semester record'),m5Summary([[t('الفصل','Term'),t(...s.term.title)],[t('الشُعب الظاهرة لهذا الدور','Sections shown to this role'),n(s.sections.length)],[t('تسجيلات العرض','Practice enrollments'),n(s.enrollment.length)]]),pilot&&mx('p',null,mxIso(pilot.code),' · ',t(...pilot.name),' · ',t('قاعة','Room'),' ',mxIso(pilot.room)),
  s.events.length>0&&mx('p',{className:'m5-description'},t('اختبار على الجدول (ضغط الموعد لا يبدأ محاولة):','Scheduled exam (this does not start an attempt):'),' ',mxIso(m5DateText(s.events[0].at,lang))),
  role==='student'&&m5List(s.lessons,x=>mx(C.Fragment,null,mxLabel(Array.isArray(x.title)?t(...x.title):x.title),x.fileId&&mxAction(()=>readFile(x.fileId),t('فتح ملف الشعبة','Open section file')))),file&&mx('div',{className:'m5-result',role:'status'},mxLabel(file.title),mx('p',null,file.body))),
  role==='student'&&s.assignment&&mx(C.Fragment,null,mxCard(t(...assignment.title),m5TextInfo(t(...assignment.instructions)),mx('p',null,t('الموعد النهائي','Deadline'),': ',mxIso(m5DateText(s.assignment.due,lang))),mx('h3',null,t('معيار التصحيح','Rubric')),m5List(assignment.rubric.map((x,i)=>({id:i+1,text:t(...x)})),x=>x.text),
    s.attempt?mx('div',{className:'m5-result'},mxLabel(t('إيصال التسليم','Submission receipt')),mx('p',null,mxIso(s.attempt.id)),mx('p',null,mxIso(m5DateText(s.attempt.date,lang)),' · ',m5StateName(s.attempt.status,t)),s.attempt.status==='published'&&mx('p',null,t('العلامة والتغذية الراجعة','Grade and feedback'),': ',masarPair(n,s.attempt.grade,10),' · ',s.attempt.feedback)):m5Inline(({body},f)=>commit('submit',{body},f),t('إرسال محاولة واحدة','Submit one attempt'),[m5Field(t('نص المحاولة','Attempt text'),m5Text('body',{maxLength:2000,required:true}))])),
    mx(M5Quiz,{s,commit,hosting})),
  role==='student'&&!s.assignment&&mxEmpty(t('الشعبة التجريبية غير مسجّلة','Practice section not enrolled'),t('افتح صفحة التسجيل لإدارة الشعب التجريبية.','Open registration to manage practice sections.'),mxLink('#/lab/services',t('التسجيل','Registration'))),
  role==='instructor'&&mx(C.Fragment,null,
    mxCard(t('لوحة المدرّس: المحتوى والمسودات','Instructor: content and drafts'),m5List(s.modules,x=>mx(C.Fragment,null,mxLabel(t(...x.name)),m5Tag(m5StateName(x.status||'published',t)))),
     m5Inline(({title},f)=>commit('module',{title},f),t('إضافة وحدة مسودة','Add draft module'),[m5Field(t('اسم الوحدة','Module name'),m5Input('title',{required:true,maxLength:100}))]),
     m5Inline((fields,f)=>commit('lesson',fields,f),t('حفظ درس كمسودة','Save lesson as draft'),[m5Field(t('الوحدة','Module'),m5Select('moduleId',s.modules.map(x=>[x.id,t(...x.name)]))),m5Field(t('اسم الدرس','Lesson name'),m5Input('title',{required:true,maxLength:100})),m5Field(t('اسم ملف وهمي (اختياري)','Sample file title (optional)'),m5Input('fileTitle',{maxLength:100}))]),
     m5List(s.lessons,x=>mx(C.Fragment,null,mxLabel(Array.isArray(x.title)?t(...x.title):x.title),mxRow(m5Tag(m5StateName(x.status,t)),x.fileId&&mxAction(()=>readFile(x.fileId),t('فتح ملف الشعبة','Open section file')),x.status==='draft'&&mxAction(()=>commit('publishLesson',{id:x.id}),t('نشر الدرس والوحدة','Publish lesson and module'))))),file&&mx('div',{role:'status',className:'m5-result'},mxLabel(file.title),mx('p',null,file.body))),
    mxCard(t('إدارة الواجب والتسليمات','Manage assignment and submissions'),mx('p',null,t('الموعد الحالي','Current deadline'),': ',mxIso(m5DateText(s.assignment.due,lang))),
     m5TextInfo(t('الأوقات في هذه العينة بتوقيت الرياض.','Times in this sample use Riyadh time.')),
     !s.attempt&&mx('details',null,mx('summary',null,t('تحرير تعليمات الواجب','Edit assignment instructions')),
       m5Inline((x,f)=>commit('setAssignment',{...x,due:x.due+'+03:00'},f),t('حفظ تفاصيل الواجب','Save assignment details'),[m5Field(t('عنوان الواجب','Assignment title'),m5Input('title',{defaultValue:t(...assignment.title),required:true,maxLength:100})),m5Field(t('التعليمات','Instructions'),m5Text('instructions',{defaultValue:t(...assignment.instructions),required:true,maxLength:1200})),m5Field(t('معيار التصحيح (سطر لكل بند)','Rubric (one item per line)'),m5Text('rubric',{defaultValue:assignment.rubric.map(x=>t(...x)).join('\n'),required:true,maxLength:700})),m5Field(t('موعد الواجب بعد التحرير','Deadline after editing'),m5Input('due',{type:'datetime-local',required:true}))])),
     m5Inline(({due},f)=>commit('setDue',{due:due+'+03:00'},f),t('حفظ الموعد','Save deadline'),[m5Field(t('موعد الواجب الجديد','New assignment deadline'),m5Input('due',{type:'datetime-local',required:true}))]),
     s.attempt?mx('div',{className:'m5-result'},mxLabel(m5StateName(s.attempt.status,t)),mx('p',null,s.attempt.body),['received','draft'].includes(s.attempt.status)&&m5Inline((x,f)=>commit('grade',{score:Number(x.score),feedback:x.feedback},f),t('حفظ درجة كمسودة','Save grade draft'),[m5Field(t('العلامة من ١٠','Score out of 10'),m5Input('score',{type:'number',min:0,max:10,step:1,required:true,defaultValue:s.attempt.grade})),m5Field(t('التغذية الراجعة','Feedback'),m5Text('feedback',{defaultValue:s.attempt.feedback,maxLength:500,required:true}))]),s.attempt.status==='draft'&&m5Primary(()=>commit('requestGrade'),t('إرسال لشؤون الطلبة للاعتماد','Send to student affairs for approval'))):m5TextInfo(t('لا توجد تسليمات بعد.','No submissions yet.')))),
  role==='affairs'&&mx(C.Fragment,null,
   mxCard(t('لوحة شؤون الطلبة: إدارة الفصل والجدول','Student affairs: term and timetable'),m5Inline(({title},f)=>commit('termName',{title},f),t('تحديث اسم الفصل','Update term name'),[m5Field(t('اسم الفصل التدريبي','Practice term name'),m5Input('title',{required:true,maxLength:70}))]),
    m5Inline((x,f)=>commit('section',x,f),t('حفظ القاعة والموعد','Save room and time'),[m5Field(t('الشعبة','Section'),m5Select('id',s.sections.map(x=>[x.id,x.code]))),m5Field(t('اليوم','Day'),m5Select('day',[['0',t('الأحد','Sunday')],['1',t('الاثنين','Monday')],['2',t('الثلاثاء','Tuesday')],['3',t('الأربعاء','Wednesday')],['4',t('الخميس','Thursday')],['5',t('الجمعة','Friday')],['6',t('السبت','Saturday')]])),m5Field(t('البداية','Start'),m5Input('start',{type:'time',required:true})),m5Field(t('النهاية','End'),m5Input('end',{type:'time',required:true})),m5Field(t('القاعة','Room'),m5Input('room',{maxLength:35,required:true}))]),
    m5Inline(({title},f)=>commit('notice',{title},f),t('نشر تعميم تدريبي','Publish practice notice'),[m5Field(t('نص التعميم','Notice text'),m5Input('title',{required:true,maxLength:100}))])),
   mxCard(t('اعتماد الدرجات والتقارير','Grade approval and reports'),s.attempt?mx('div',{className:'m5-result'},mxLabel(m5StateName(s.attempt.status,t)),s.attempt.grade!=null&&mx('p',null,masarPair(n,s.attempt.grade,10),' · ',s.attempt.feedback),s.attempt.status==='review'&&m5Primary(()=>commit('publishGrade'),t('اعتماد ونشر الدرجة التجريبية','Approve and publish practice grade'))):m5TextInfo(t('لا توجد درجات للمراجعة.','There are no grades to review.')),
    m5Summary([[t('طلبات التسجيل','Registration requests'),n(s.membershipRequests.length)],[t('التعاميم','Notices'),n(s.notices.length)],[t('طلبات الخدمات','Service requests'),n(s.requests.length)]]),
    mxRow(mxLink('#/lab/services',t('إدارة الطلبات','Manage requests')),mxAction(()=>{const safe={noticeCount:s.notices.length,sectionCount:s.sections.length,registrationCount:s.membershipRequests.length,serviceCount:s.requests.length};const url=URL.createObjectURL(new Blob([JSON.stringify(safe,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='masar-demo-summary.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);},t('تنزيل تقرير أعداد فقط','Download counts-only report'))),
    mx('h3',null,t('سجل التغييرات','Change log')),s.audit.length?m5List(s.audit,x=>mx('p',null,m5RoleName(x.role,t),' · ',mxIso(x.type),' · ',mxIso(m5DateText(x.date,lang)))):m5TextInfo(t('لا توجد تغييرات بعد.','No changes yet.')),
    m5TextInfo(t('التقرير التدريبي أعداد فقط. سياسة الاحتفاظ والتصدير الفعلية تحتاج اعتماد الجامعة.','The practice report contains counts only. Real retention and export policies require university approval.')))),
  s.notices.length>0&&mxCard(t('صندوق التعاميم التدريبية','Practice notice inbox'),m5List(s.notices,x=>mx(C.Fragment,null,mxLabel(x.title),mxIso(m5DateText(x.date,lang))))));
}
function M5Quiz({s,commit,hosting}){
 const {t,lang}=ne(),n=T();const q=s.quiz;const record=s.quizAttempt;const open=Date.now()>=Date.parse(q.open)&&Date.now()<=Date.parse(q.close);const [saving,setSaving]=b.useState('');
 return mxCard(t('اختبار إلكتروني تدريبي','Online practice quiz'),m5TextInfo(t('هذا اختبار تدريبي مستقل عن مواعيد الاختبارات. تُحفظ كل إجابة بعد تأكيد الحفظ. عند الانقطاع أعد فتح السجل قبل الإرسال؛ لا تمديد تلقائي ولا إرسال من دون اتصال.','This practice quiz is separate from the exam schedule. Each answer autosaves once saving is confirmed. After an interruption, reopen the record before submitting; there is no automatic extension or offline submission.')),
  mx('p',null,t('نافذة الإتاحة','Availability window'),': ',mxIso(m5DateText(q.open,lang)),' · ',mxIso(m5DateText(q.close,lang))),
  record?.submitted?m5Status(`${t('تم إرسال المحاولة التدريبية. النتيجة','Practice attempt submitted. Result')}: ${n(record.score)} / ${n(q.questions.length)}`):mx(C.Fragment,null,
   q.questions.map(question=>mx('fieldset',{key:question.id,className:'m5-question',disabled:!open},mx('legend',null,t(...question.prompt)),question.options.map((x,i)=>mx('label',{key:i,className:'m5-radio'},mx('input',{type:'radio',name:`m5-quiz-${question.id}`,checked:record?.answers?.[question.id]===i,onChange:async()=>{setSaving(t('جارٍ حفظ الإجابة…','Saving answer…'));const ok=await commit('quizSave',{answers:{[question.id]:i}});setSaving(ok?t('حُفظت الإجابة.','Answer saved.'):t('لم يتأكد الحفظ.','Saving was not confirmed.'));}}),t(...x))))),
   m5Status(saving|| (record?.updated?`${t('آخر حفظ','Last saved')}: ${m5DateText(record.updated,lang)}`:'')),m5Primary(()=>commit('quizSubmit'),t('إنهاء وإرسال الاختبار','Finish and submit quiz'),{disabled:!open||!q.questions.every(question=>Object.hasOwn(record?.answers||{},question.id))})));}
function M5Services({scoped:s,commit,student}){
 const {t,p,lang}=ne(),n=T();const role=s.role;
 const sectionLabel=(id)=>{const row=s.sections.find(x=>x.id===id);return row?mx(C.Fragment,null,mxIso(row.code),' · ',t(...row.name)):id;};
 const create=(kind)=>(fields,f)=>commit('service',{kind,body:fields.body},f);
 return mx(C.Fragment,null,role==='student'&&mx(C.Fragment,null,
 mxCard(t('التسجيل والحذف والإضافة','Registration, add and drop'),m5TextInfo(t('الطلبات تدريبية وتحتاج اعتماد شؤون الطلبة داخل المختبر.','These practice requests require student affairs approval inside the lab.')),
  m5List(s.sections,x=>{const code=m5Registration(s,x.id);const pending=s.membershipRequests.some(y=>y.sectionId===x.id&&y.status==='pending');return mx(C.Fragment,null,mxLabel(sectionLabel(x.id)),mxRow(m5Tag(m5StateName(code,t)),mxIso(`${x.slot[1]}–${x.slot[2]}`),x.needs&&mx('span',null,t('متطلب:','Prerequisite:'),' ',mxIso(x.needs)),pending?m5Tag(m5StateName('pending',t)):['eligible','enrolled'].includes(code)&&mxAction(()=>commit('registration',{id:x.id,action:code==='eligible'?'add':'drop'}),code==='eligible'?t('طلب إضافة','Request add'):t('طلب حذف','Request drop'))));}),
  s.membershipRequests.length>0&&mx('details',null,mx('summary',null,t('حالة طلبات التسجيل','Registration request history')),m5List(s.membershipRequests,x=>mx('p',null,sectionLabel(x.sectionId),' · ',m5KindName(x.action,t),' · ',m5StateName(x.status,t))))),
 mxCard(t('سجل أكاديمي غير رسمي','Unofficial academic record'),m5TextInfo(t('عرض تدريبي، ليس وثيقة رسمية ولا يحمل اعتماد جامعة.','Practice view only. This is not an official or institutionally approved document.')),m5Summary([[t('مقررات سابقة','Prior courses'),s.completed.map(x=>mxIso(x))],[t('الساعات في الحساب التجريبي','Credits in demo account'),n(student.creditsDone)]]),mxLink('#/grades',t('عرض درجات الحساب التجريبي','View demo account grades'))),
 mxCard(t('طلبات شؤون الطلبة','Student affairs requests'),m5Inline(({kind,body},f)=>commit('service',{kind,body},f),t('إنشاء طلب تدريبي','Create practice request'),[
  m5Field(t('نوع الطلب','Request type'),m5Select('kind',['statement','appeal','message'].map(x=>[x,m5KindName(x,t)]))),m5Field(t('نص الطلب (بيانات وهمية فقط)','Request text (sample data only)'),m5Text('body',{maxLength:700,required:true}))]),
  s.requests.length>0&&m5List(s.requests,x=>mx(C.Fragment,null,mxLabel(m5KindName(x.kind,t)),m5Tag(m5StateName(x.status,t)),mx('p',null,x.body),x.reply&&mx('p',null,t('رد تدريبي:','Practice reply:'),' ',x.reply)))),
 ...m5Support.map(item=>mx('div',{key:item.id},mxCard(t(...item.title),m5TextInfo(t(...item.desc)),item.id==='aid'&&m5Inline(create('advising'),t('حفظ طلب موعد تدريبي','Request practice appointment'),[m5Field(t('موعد العرض','Practice time'),m5Select('body',item.slots.map(pair=>[t(...pair),t(...pair)])))]),item.id==='desk'&&m5Inline(create('help'),t('إنشاء تذكرة تدريبية','Create practice ticket'),[m5Field(t('موضوع الدعم','Support issue'),m5Text('body',{maxLength:700,required:true}))]),item.id==='library'&&mxLink('#/courses/cs201/materials',t('مراجع CS 201 التدريبية','CS 201 practice references')))))),
 role==='affairs'&&mx(C.Fragment,null,mxCard(t('اعتماد التسجيلات التدريبية','Approve practice enrollments'),s.membershipRequests.length?m5List(s.membershipRequests,x=>mx(C.Fragment,null,mxLabel(sectionLabel(x.sectionId)),m5Tag(m5StateName(x.status,t)),mx('p',null,m5KindName(x.action,t)),x.status==='pending'&&mxRow(m5Primary(()=>commit('approveRegistration',{id:x.id}),t('اعتماد الطلب','Approve request')),mxAction(()=>commit('approveRegistration',{id:x.id,decline:true}),t('رفض الطلب','Decline request'))))):m5TextInfo(t('لا توجد طلبات تسجيل.','There are no registration requests.'))),
 mxCard(t('متابعة الخدمات ورسائل المرشد','Manage services and advising messages'),s.requests.length?m5List(s.requests,x=>mx(C.Fragment,null,mxLabel(m5KindName(x.kind,t)),mx('p',null,x.body),x.status==='pending'?m5Inline(({reply},f)=>commit('respondService',{id:x.id,reply},f),t('حفظ الرد التدريبي','Save practice reply'),[m5Field(t('الرد','Reply'),m5Text('reply',{maxLength:700,required:true}))]):mx('p',null,x.reply))):m5TextInfo(t('لا توجد طلبات خدمات.','There are no service requests.')))),role==='instructor'&&mxEmpty(t('لا توجد صلاحيات خدمات لهذا الدور','No service permissions for this role'),t('خدمات التسجيل والطلبات يعالجها دور شؤون الطلبة.','Student affairs handles registration and service requests.')));
}
function M5Planner({student}){
 const {t,p}=ne(),n=T();const [delay,setDelay]=b.useState('');const items=m5Plan(delay);const last=Math.max(...items.map(x=>x.term));
 return mx(C.Fragment,null,mxCard(t('الساعات المتبقية في حساب العرض','Credits remaining in demo account'),m5TextInfo(t('هذه أرقام حساب وهمي. السلسلة أدناه مثال صغير مستقل ولا تمثّل خطة الجامعة أو موعد تخرج حقيقياً.','These are fictional account figures. The chain below is a small, separate example, not a university plan or a real graduation date.')),
 m5Summary([[t('منجزة','Completed'),n(student.creditsDone)],[t('المتبقية','Remaining'),n(student.creditsTotal-student.creditsDone)],[t('الإجمالي','Total'),n(student.creditsTotal)]]),mxLink('#/grades/plan',t('توزيع ساعات حساب العرض','View demo credit breakdown'))),
 mxCard(t('خريطة متطلبات ومحاكاة فصلية','Prerequisite map and term simulation'),m5Field(t('أجّل مقرراً افتراضياً فصلاً واحداً','Delay a sample course by one term'),m5Select('delay',[['',t('دون تأجيل','No delay')],...m5PlanItems.map(x=>[x.code,`${x.code} · ${t(...x.title)}`])],{value:delay,onChange:e=>setDelay(e.target.value)})),
 m5Status(`${t('الفصل النسبي لإنهاء المسار التجريبي','Relative term to finish the demo chain')}: ${n(last+1)}`),
 m5List(items,x=>mx(C.Fragment,null,mxLabel(mx(C.Fragment,null,mxIso(x.code),' · ',t(...x.title))),mx('p',null,t('الفصل','Term'),' ',n(x.term+1),' · ',n(x.credits),' ',t('ساعات','credits'),x.needs&&mx('span',null,' · ',t('بعد','after'),' ',mxIso(x.needs)))))));
}
function M5Community({scoped:s,commit}){
 const {t}=ne();const [query,setQuery]=b.useState('');const enabled=s.sections.some(x=>x.id===m5Pilot)&&(s.role==='instructor'||s.enrollment.some(x=>x.sectionId===m5Pilot));
 const posts=s.threads.filter(x=>!query||m5Norm(`${x.title} ${x.answer||''} ${x.author==='instructor'?x.body:''}`).includes(m5Norm(query)));
 return !enabled?mxEmpty(t('المجتمع متاح لأعضاء شعبة CS 201 فقط','This community is limited to CS 201 section members'),t('شؤون الطلبة لا تطّلع على محتوى الشعبة في هذه التجربة.','Student affairs does not view section content in this experience.')):
 mxCard(t('أسئلة ومجموعات مذاكرة: شعبة CS 201','Questions and study groups: CS 201 section A'),m5TextInfo(t('نشر الأسئلة والمجموعات بعد موافقة المدرّس. لا تضع أسماء أو بيانات تواصل.','The instructor reviews questions and study groups before they appear. Do not enter names or contact details.')),
 m5Field(t('بحث في الأسئلة وإجابات المدرّس','Search questions and instructor answers'),m5Input('communityQuery',{type:'search',value:query,onChange:e=>setQuery(e.target.value)})),
 posts.length?m5List(posts,x=>mx(C.Fragment,null,mxLabel(x.title),mxRow(m5Tag(m5KindName(x.kind,t)),m5Tag(m5StateName(x.status,t))),mx('p',null,x.body),x.answer&&mx('p',null,t('إجابة المدرّس:','Instructor answer:'),' ',x.answer),
 s.role==='instructor'&&m5Inline(({status,answer},f)=>commit('moderate',{id:x.id,status,answer},f),t('تحديث الإشراف','Save moderation'),[m5Field(t('الظهور','Visibility'),m5Select('status',[['visible',t('ظاهر للشعبة','Visible to section')],['hidden',t('مخفي','Hidden')]],{defaultValue:x.status==='hidden'?'hidden':'visible'})),m5Field(t('إجابة المدرّس (اختيارية)','Instructor answer (optional)'),m5Text('answer',{maxLength:700,defaultValue:x.answer}))]))):m5TextInfo(t('لا توجد نتائج.','No results.')),
 s.role==='student'&&m5Inline((x,f)=>commit('ask',x,f),t('إرسال للمراجعة','Send for review'),[m5Field(t('النوع','Type'),m5Select('kind',[['question',m5KindName('question',t)],['group',m5KindName('group',t)]])),m5Field(t('عنوان المشاركة','Post title'),m5Input('title',{maxLength:120,required:true})),m5Field(t('المشاركة','Post text'),m5Text('body',{maxLength:700,required:true}))]));
}
function M5Personal({data,settings,update,notes,updateNotes}){
 const {t,p}=ne(),n=T();const [selected,setSelected]=b.useState(data.courses[0]?.id||'');const [status,setStatus]=b.useState('');
 const done=data.courses.reduce((total,x)=>total+x.done.length,0);const current=data.courses.find(x=>x.id===selected);const saved=data.courses.filter(x=>settings.favorites.includes(x.id));
 const save=patch=>setStatus(update(patch)?t('حُفظت التفضيلات على هذا الجهاز.','Preferences saved on this device.'):t('التفضيلات لهذا التبويب فقط؛ التخزين غير متاح.','Preferences apply only for this tab; storage is unavailable.'));
 return mx(C.Fragment,null,mxCard(t('العرض والقراءة','Display and reading'),m5Field(t('المظهر','Appearance'),m5Select('theme',[['light',t('فاتح','Light')],['dark',t('داكن','Dark')]],{value:settings.theme,onChange:e=>save({theme:e.target.value})})),m5Field(t('حجم القراءة','Reading size'),m5Select('reading',[100,112,125].map(x=>[x,n(x)+t('٪','%')]),{value:settings.text,onChange:e=>save({text:Number(e.target.value)})})),m5Status(status)),
 mxCard(t('المفضلة والملاحظات','Favorites and notes'),m5TextInfo(t('المفضلة على هذا الجهاز. الملاحظات في التبويب لهذا الحساب فقط، ولا تُرسل إلى خادم وليست محمية بتسجيل دخول.','Favorites stay on this device. Notes stay in this tab for this account and are not sent to a server or protected by a sign-in.')),
 m5Field(t('اختر مقرراً','Choose a course'),m5Select('course',data.courses.map(x=>[x.id,`${x.code} · ${p(x.title)}`]),{value:selected,onChange:e=>setSelected(e.target.value)})),current&&mx(C.Fragment,null,mxAction(()=>save({favorites:settings.favorites.includes(selected)?settings.favorites.filter(x=>x!==selected):[...settings.favorites,selected]}),settings.favorites.includes(selected)?t('إزالة من المفضلة','Remove from favorites'):t('إضافة للمفضلة','Add to favorites'),{'aria-pressed':settings.favorites.includes(selected)}),m5Field(t('ملاحظة خاصة للتبويب','Private tab note'),m5Text('note',{value:notes[selected]||'',maxLength:500,onChange:e=>updateNotes({...notes,[selected]:e.target.value})}))),saved.length>0&&mx('div',{className:'m5-actions'},saved.map(x=>mx('a',{className:'btn-ghost',key:x.id,href:masarCoursePath(x.id)},x.code)))),
 mxCard(t('هدف مذاكرة اختياري','Optional study goal'),m5Field(t('هدف إجمالي الدروس المكتملة في هذا العرض','Target total completed lessons in this demo'),m5Select('goal',[0,5,10,15,20].map(x=>[x,x?n(x):t('دون هدف','No goal')]),{value:settings.goal,onChange:e=>save({goal:Number(e.target.value)})})),settings.goal>0&&m5Summary([[t('مكتملة الآن','Completed now'),n(done)],[t('المتبقي للهدف','Remaining to goal'),n(Math.max(0,settings.goal-done))]])),mx(M5Notifications,{settings,update}));
}
function M5Notifications({settings,update}){
 const {t}=ne();const [status,setStatus]=b.useState('');
 async function test(){
  if(settings.muted||settings.channel==='off'){setStatus(t('التنبيهات مكتومة أو متوقفة.','Notifications are muted or off.'));return;}
  if(settings.channel==='email'){setStatus(t('معاينة محلية فقط: لديك تحديث جديد في مسار. لم يُرسل بريد.','Local preview only: You have an update in Masar. No email was sent.'));return;}
  if(!('Notification' in window)||!window.isSecureContext||!m5OnHost()){setStatus(t('يتطلب إشعار الجهاز فتح نسخة الويب الآمنة في متصفح يدعمها.','Device notifications require the secure hosted build in a supporting browser.'));return;}
  if(settings.last&&Date.now()-settings.last<(settings.frequency==='weekly'?7:1)*86400000){setStatus(t('لم يُعرض إشعار آخر ضمن نافذة التكرار المختارة.','Another notification was not shown within the selected frequency window.'));return;}
  let permission=Notification.permission;
  try{if(permission==='default')permission=await Notification.requestPermission();if(permission!=='granted'){setStatus(t('إذن إشعارات الجهاز غير متاح.','Device notification permission is not available.'));return;}
   const title=t('مسار الجامعي','Masar Campus');const body=t('لديك تحديث جديد في مسار.','You have an update in Masar.');const sw=await navigator.serviceWorker?.getRegistration();
   if(sw?.active&&sw.showNotification)await sw.showNotification(title,{body,tag:'masar-demo'});else new Notification(title,{body,tag:'masar-demo'});
   update({last:Date.now()});setStatus(t('أُرسل إشعار تجريبي إلى هذا الجهاز فقط.','A test notification was sent to this device only.'));
  }catch{setStatus(t('تعذّر عرض إشعار الجهاز في هذا المتصفح.','This browser could not show a device notification.'));}
 }
 return mxCard(t('تنبيهات خارج البوابة','Notifications outside the portal'),m5TextInfo(t('اختر القناة والتكرار أو اكتمها. إشعار الجهاز تجريبي بطلبك فقط، والبريد معاينة محلية. لا درجات أو بيانات حساسة في المعاينة.','Choose a channel and frequency, or mute them. Device notifications are manually triggered tests; email is a local preview. No grades or sensitive information appears in previews.')),
 m5Field(t('قناة التنبيه','Notification channel'),m5Select('channel',[['off',t('متوقفة','Off')],['device',t('إشعار جهاز','Device notification')],['email',t('معاينة بريد','Email preview')]],{value:settings.channel,onChange:e=>update({channel:e.target.value})})),
 m5Field(t('حد تكرار إشعار الجهاز','Device notification frequency limit'),m5Select('frequency',[['daily',t('مرة يومياً','Once a day')],['weekly',t('مرة أسبوعياً','Once a week')]],{value:settings.frequency,onChange:e=>update({frequency:e.target.value})})),
 mx('label',{className:'m5-radio'},mx('input',{type:'checkbox',checked:settings.muted,onChange:e=>update({muted:e.target.checked})}),t('كتم التنبيهات','Mute notifications')),
 mxAction(test,t('تجربة القناة المختارة','Test selected channel')),m5Status(status));
}
function M5Offline(){
 const {t}=ne();const [online,setOnline]=b.useState(navigator.onLine),[install,setInstall]=b.useState(()=>window.m5Install||null),[state,setState]=b.useState('');const [available,setAvailable]=b.useState(false);
 b.useEffect(()=>{const network=()=>setOnline(navigator.onLine);const offered=()=>setInstall(window.m5Install||null);const installed=()=>{window.m5Install=null;setInstall(null);setState(t('تم التثبيت في هذا المتصفح.','Installed in this browser.'));};window.addEventListener('online',network);window.addEventListener('offline',network);window.addEventListener('m5-install-offered',offered);window.addEventListener('appinstalled',installed);if(m5OnHost())navigator.serviceWorker?.getRegistration().then(r=>setAvailable(Boolean(r?.active))).catch(()=>{});return()=>{window.removeEventListener('online',network);window.removeEventListener('offline',network);window.removeEventListener('m5-install-offered',offered);window.removeEventListener('appinstalled',installed);};},[t]);
 async function start(){if(!install)return;try{await install.prompt();const result=await install.userChoice;window.m5Install=null;setInstall(null);setState(result.outcome==='accepted'?t('قُبل التثبيت في المتصفح.','Install was accepted in the browser.'):t('أُلغي التثبيت.','Install was dismissed.'));}catch{setState(t('لم يعرض المتصفح نافذة التثبيت.','The browser did not show an install prompt.'));}}
 return mxCard(t('نسخة قابلة للتثبيت ودعم اتصال ضعيف','Installable build and weak-connection support'),m5Summary([[t('حالة الاتصال (تقدير المتصفح)','Connection (browser estimate)'),online?t('متصل','Online'):t('غير متصل','Offline')],[t('المحتوى دون اتصال','Offline materials'),available?t('مواد عامة فقط','Public materials only'):t('غير متاح في هذه النسخة','Unavailable in this build')],[t('مزامنة النشاط','Activity sync'),t('لا طابور مزامنة؛ الاتصال مطلوب للتسليم على الخادم','No sync queue; server submission requires a connection')]]),
 m5TextInfo(m5OnHost()?t('بعد الزيارة الأولى تُحفَظ صفحة قراءة عامة فقط. لا تُخزّن الدرجات أو ملفات الشعبة الخاصة في ذاكرة العمل دون اتصال. للتثبيت، استخدم الزر أدناه إن ظهر أو قائمة متصفحك؛ في iPhone استخدم المشاركة ثم إضافة إلى الشاشة الرئيسية إن توفّر.','After the first visit, only a public reading page is cached. Grades and private section files are excluded from offline storage. To install, use the button if shown or your browser menu; on iPhone, use Share, then Add to Home Screen if available.'):t('الملف المستقل يفتح بلا إنترنت، لكنه ليس تطبيقاً مثبتاً. نسخة الويب تحتاج HTTPS (أو localhost للتجربة) وملفات الحزمة.','The standalone file opens without a connection, but is not an installed app. The hosted build needs HTTPS (or localhost for testing) and the package files.')),
 mxRow(install&&m5Primary(start,t('تثبيت مسار','Install Masar')),m5OnHost()&&mxLink(`/offline.html?lang=${document.documentElement.lang}`,t('فتح مواد القراءة العامة','Open public offline reading'))),m5Status(state));
}
function M5Assistant({data,target}){
 const {t,p}=ne(),n=T();const [selected,setSelected]=b.useState(data.courses.find(x=>x.id===target)?.id||data.courses[0]?.id||'');const [query,setQuery]=b.useState('');const [result,setResult]=b.useState(null);
 const course=data.courses.find(x=>x.id===selected);const remaining=course?.lessons.filter(x=>!course.done.includes(x.id))||[];
 return mx(C.Fragment,null,mxCard(t('مؤشرات دروسك','Your lesson indicators'),m5Field(t('المقرر','Course'),m5Select('selected',data.courses.map(x=>[x.id,`${x.code} · ${p(x.title)}`]),{value:selected,onChange:e=>{setSelected(e.target.value);setQuery('');setResult(null);}})),course&&m5Summary([[t('مكتملة','Completed'),n(course.done.length)],[t('متبقية','Remaining'),n(remaining.length)]]),remaining.length>0&&m5List(remaining,x=>mxLink(mxLessonPath(course.id,x.id),p(x.title)))),
 mxCard(t('ابحث في مقتطفات المقرر','Search course excerpts'),m5TextInfo(t('عرض بحث محلي في مقتطفات CS 201 التجريبية. لا يتنبّأ بالدرجات ولا يولّد إجابة عند غياب مصدر.','Local search of CS 201 practice excerpts. It does not predict grades or make up an answer when a source is missing.')),
 course?.id==='cs201'&&m5Inline(()=>setResult(m5Lookup(query)),t('ابحث في المصادر التجريبية','Search practice sources'),[m5Field(t('سؤالك (جرّب: كيف يعمل المكدّس؟)','Your question (try: How does a stack work?)'),m5Input('question',{value:query,required:true,maxLength:200,onChange:e=>setQuery(e.target.value)}))]),
 (result?.length===0||course?.id!=='cs201')&&m5Status(t('لا أملك مصدراً معتمداً للإجابة هنا.','I don’t have a source to answer this here.')),
 result?.length>0&&m5List(result,x=>mx(C.Fragment,null,mxLabel(t('مقتطف من عينة المقرر','Excerpt from sample material')),mx('blockquote',null,t(...x.excerpt)),mxLink(x.href,`${t('المصدر','Source')}: ${t(...x.title)}`)))));
}

var lf = [
    { view: `dashboard`, icon: Sd, ar: `لوحة التحكم`, en: `Dashboard` },
    { view: `courses`, icon: Yu, ar: `مقرراتي`, en: `My courses` },
    { view: `exams`, icon: hd, ar: `الاختبارات`, en: `Exams` },
    { view: `grades`, icon: yd, ar: `الدرجات`, en: `Grades` },
    { view: `schedule`, icon: $u, ar: `المواعيد والجدول`, en: `Dates & timetable` },
    { view: `announcements`, icon: Ed, ar: `الإعلانات`, en: `Announcements` },
    { view: `profile`, icon: qd, ar: `الملف الشخصي`, en: `Profile` },
    { view: `lab`, icon: Ld, ar: `مختبر البوابة`, en: `Portal lab` },
  ],
  uf = {
    dashboard: { ar: `لوحة التحكم`, en: `Dashboard` },
    courses: { ar: `مقرراتي`, en: `My courses` },
    course: { ar: `تفاصيل المقرر`, en: `Course details` },
    exams: { ar: `الاختبارات`, en: `Exams` },
    grades: { ar: `الدرجات`, en: `Grades` },
    schedule: { ar: `المواعيد والجدول`, en: `Dates & timetable` },
    announcements: { ar: `الإعلانات`, en: `Announcements` },
    profile: { ar: `الملف الشخصي`, en: `Profile` },
    lab: { ar: `مختبر البوابة`, en: `Portal lab` },
    notFound: { ar: `رابط غير موجود`, en: `Link not found` },
  };
function df({
  now,
  student: e,
  view: t,
  examCount: n,
  onNavigate: r,
  onLogout: i,
  children: a,
}) {
  const number=T();
  let { t: o, p: s, lang: c, toggleLang: l } = ne(),
    { long: u } = re(),
    [d, f] = (0, b.useState)(!1),
    [authUser, setAuthUser] = (0, b.useState)(null);
  (0, b.useEffect)(() => {
    if (!m5OnHost()) return;
    let active = true;
    fetch('/api/auth/me', {cache: 'no-store'})
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (active && data?.user) setAuthUser(data.user); })
      .catch(() => {});
    return () => { active = false; };
  }, []);
  const roleLabel = authUser ? ({admin: o('أدمن','Admin'), teacher: o('دكتور/مدرّس','Teacher'), student: o('طالب','Student')})[authUser.role] : null;
  let
    p = (0, C.jsx)(`nav`, {
      "aria-label": o(`التنقل الرئيسي`, `Main navigation`),
      className: `flex flex-col gap-1`,
      children: lf.map((e) => {
        let n = e.icon;
        return (0, C.jsxs)(
          `a`,
          {
            href: `#/${e.view}`,
            "aria-current": t === e.view ? "page" : undefined,
            className: `nav-item`,
            "data-active":
              t === e.view || (t === `course` && e.view === `courses`),
            onClick: () => f(!1),
            children: [
              (0, C.jsx)(n, { size: 19, strokeWidth: 1.9 }),
              (0, C.jsx)(`span`, { children: o(e.ar, e.en) }),
            ],
          },
          e.view,
        );
      }),
    }),
    m = (0, C.jsxs)(`div`, {
      className: `flex items-center gap-3`,
      children: [
        (0, C.jsx)(`div`, {
          className: `grid h-11 w-11 place-items-center rounded-2xl bg-gradient-primary text-white shadow-lift`,
          children: (0, C.jsx)(yd, { size: 22, strokeWidth: 2 }),
        }),
        (0, C.jsxs)(`div`, {
          className: `min-w-0`,
          children: [
            (0, C.jsx)(`p`, {
              className: `text-[1.05rem] font-bold leading-tight text-ink-main`,
              children: o(`مسار الجامعي`, `Masar Campus`),
            }),
            (0, C.jsx)(`p`, {
              className: `fs-small text-ink-muted`,
              children: o(`بوابة الطالب`, `Student portal`),
            }),
          ],
        }),
      ],
    }),
    h = (0, C.jsxs)(`div`, {
      className: `mt-auto space-y-3`,
      children: [
        (0, C.jsxs)(`div`, {
          className: `rounded-xl2 border border-line-main bg-primary-mist p-3`,
          children: [
            (0, C.jsx)(`p`, {
              className: `fs-small font-semibold text-primary-deep`,
              children: o(`الفصل الحالي`, `Current semester`),
            }),
            (0, C.jsx)(`p`, {
              className: `fs-small mt-1 text-ink-soft`,
              children: s(Zd),
            }),
          ],
        }),
        authUser?.role === `admin` &&
          (0, C.jsx)(`a`, {
            href: `/admin`,
            className: `btn-primary w-full`,
            children: o(`لوحة تحكم الأدمن`, `Admin control panel`),
          }),
        authUser &&
          (0, C.jsx)(`a`, {
            href: `/change-password`,
            className: `btn-ghost w-full`,
            children: o(`تغيير كلمة المرور`, `Change password`),
          }),
        (0, C.jsxs)(`button`, {
          className: `btn-ghost w-full`,
          onClick: i,
          children: [
            (0, C.jsx)(wd, {
              size: 17,
              strokeWidth: 1.9,
              className: `rtl:rotate-180`,
            }),
            o(`تسجيل الخروج`, `Sign out`),
          ],
        }),
      ],
    });
  (0, b.useEffect)(() => {
    if (!d) return;
    const onKey = (event) => {
      if (event.key === `Escape`) f(!1);
    };
    window.addEventListener(`keydown`, onKey);
    return () => window.removeEventListener(`keydown`, onKey);
  }, [d]);
  return (0, C.jsxs)(`div`, {
    className: `min-h-screen bg-canvas-main`,
    children: [
      (0, C.jsx)(`button`, {
        type: `button`,
        className: `masar-skip-link`,
        onClick: () => {
          const main = document.getElementById(`masar-main`);
          main?.focus({ preventScroll: true });
          main?.scrollIntoView({ block: `start` });
        },
        children: o(`تخطَّ إلى المحتوى`, `Skip to content`),
      }),
      (0, C.jsxs)(`aside`, {
        className: `masar-slim-nav fixed inset-y-0 start-0 z-40 hidden w-[268px] flex-col gap-6 border-e border-line-main bg-white px-4 py-5 lg:flex`,
        children: [m, p, h],
      }),
      (0, C.jsx)(Rc, {
        children:
          d &&
          (0, C.jsxs)(C.Fragment, {
            children: [
              (0, C.jsx)(Du.div, {
                className: `fixed inset-0 z-40 bg-ink-main/30 backdrop-blur-sm lg:hidden`,
                initial: { opacity: 0 },
                animate: { opacity: 1 },
                exit: { opacity: 0 },
                onClick: () => f(!1),
              }),
              (0, C.jsxs)(Du.aside, {
                className: `fixed inset-y-0 start-0 z-50 flex w-[280px] flex-col gap-6 overflow-y-auto bg-white px-4 py-5 lg:hidden`,
                initial: { x: c === `ar` ? 300 : -300 },
                animate: { x: 0 },
                exit: { x: c === `ar` ? 300 : -300 },
                transition: { type: `spring`, stiffness: 320, damping: 32 },
                children: [
                  (0, C.jsxs)(`div`, {
                    className: `flex items-start justify-between gap-2`,
                    children: [
                      m,
                      (0, C.jsx)(`button`, {
                        "aria-label": o(`إغلاق`, `Close`),
                        className: `masar-touch rounded-lg p-1.5 text-ink-muted hover:bg-line-soft`,
                        onClick: () => f(!1),
                        children: (0, C.jsx)(Yd, { size: 20 }),
                      }),
                    ],
                  }),
                  p,
                  h,
                ],
              }),
            ],
          }),
      }),
      (0, C.jsxs)(`div`, {
        className: `lg:ps-[268px]`,
        children: [
          (0, C.jsx)(`header`, {
            className: `sticky top-0 z-30 border-b border-line-main bg-white/85 backdrop-blur-md`,
            children: (0, C.jsxs)(`div`, {
              className: `masar-portal-header flex items-center gap-3 px-4 py-3 sm:px-6`,
              children: [
                (0, C.jsx)(`button`, {
                  "aria-label": o(`القائمة`, `Menu`),
                  "aria-expanded": d,
                  className: `rounded-xl border border-line-main p-2 text-ink-soft lg:hidden`,
                  onClick: () => f(!0),
                  children: (0, C.jsx)(Ad, { size: 20 }),
                }),
                (0, C.jsxs)(`div`, {
                  className: `min-w-0 flex-1`,
                  children: [
                    (0, C.jsx)(`h1`, {
                      className: `masar-title-wrap text-[1.05rem] font-bold text-ink-main sm:text-[1.2rem]`,
                      children: o(uf[t].ar, uf[t].en),
                    }),
                    masarEl("span", {
                      className:
                        "masar-demo-badge pill bg-primary-mist text-primary",
                      children: o("بيانات تجريبية", "Demo data"),
                    }),
                    (0, C.jsx)(`p`, {
                      className: `fs-small hidden truncate text-ink-muted sm:block`,
                      children: mxIso(u(now)),
                    }),
                  ],
                }),
                (0, C.jsxs)(`button`, {
                  className: `flex items-center gap-1.5 rounded-xl border border-line-main bg-white px-2.5 py-2 text-ink-soft transition hover:border-primary-light hover:text-primary`,
                  onClick: l,
                  "aria-label": o(`تغيير اللغة`, `Switch language`),
                  children: [
                    (0, C.jsx)(td, { size: 16, className: `rotate-90` }),
                    (0, C.jsx)(`span`, {
                      className: `fs-small font-bold`,
                      children: c === `ar` ? `EN` : `ع`,
                    }),
                  ],
                }),
                (0, C.jsxs)(`a`, {
                  href: "#/exams",
                  className: `masar-exam-link relative inline-flex rounded-xl border border-line-main bg-white p-2 text-ink-soft transition hover:text-primary`,
                  "aria-label": `${o(`الاختبارات القادمة`, `Upcoming exams`)}: ${number(n)}`,
                  title: o(`الاختبارات القادمة`, `Upcoming exams`),
                  children: [
                    (0, C.jsx)($u, { size: 19, strokeWidth: 1.9, "aria-hidden": true }),
                    masarEl("span", {className:"masar-exam-label fs-small font-semibold", "aria-hidden":true, children:o("الاختبارات القادمة", "Upcoming exams")}),
                    n > 0 &&
                      (0, C.jsx)(`span`, {
                        className: `absolute -end-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-warn-main px-1 text-[10px] font-bold text-white`,
                        children: number(n),
                      }),
                  ],
                }),
                (0, C.jsxs)(`button`, {
                  className: `flex items-center gap-2 rounded-xl border border-line-main bg-white py-1.5 pe-3 ps-1.5 transition hover:border-primary-light`,
                  onClick: () => r(`profile`),
                  "aria-label": o(`الملف الشخصي`, `Profile`),
                  children: [
                    (0, C.jsx)(`span`, {
                      className: `grid h-8 w-8 place-items-center rounded-lg bg-primary-soft text-[0.72rem] font-bold text-primary`,
                      children: s(e.initials),
                    }),
                    (0, C.jsxs)(`span`, {
                      className: `hidden text-start sm:block`,
                      children: [
                        (0, C.jsx)(`span`, {
                          className: `block text-[0.82rem] font-bold leading-tight text-ink-main`,
                          children: authUser ? authUser.name : s(e.name),
                        }),
                        (0, C.jsx)(`span`, {
                          className: `block text-[0.7rem] text-ink-muted`,
                          children: authUser ? `${roleLabel} · ${authUser.username}` : mxIso(String(e.studentNo)),
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          }),
          (0, C.jsx)(`main`, {
            id: "masar-main",
            tabIndex: -1,
            className: `masar-route-focus mx-auto w-full max-w-[1240px] px-4 py-5 sm:px-6 sm:py-6`,
            children: a,
          }),
        ],
      }),
    ],
  });
}
function ff({ onSelect: e, gated = false, resetDone = false }) {
  let { t, p: n, lang: r, toggleLang } = ne(),
    i = r === `ar` ? Hu : Wu;
  return (0, C.jsxs)(`div`, {
    className: `min-h-screen bg-canvas-main lg:grid lg:grid-cols-[1.05fr_1fr]`,
    children: [
      (0, C.jsxs)(`div`, {
        className: `masar-signin-hero relative overflow-hidden bg-primary-deep text-white`,
        children: [
          (0, C.jsx)(`img`, {
            src: `data:image/jpeg;base64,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`,
            alt: t(`مكتبة الجامعة`, `University library`),
            className: `absolute inset-0 h-full w-full object-cover opacity-35`,
          }),
          (0, C.jsx)(`div`, {
            className: `absolute inset-0 bg-gradient-to-t from-primary-deep via-primary-deep/80 to-primary-main/40`,
          }),
          (0, C.jsxs)(`div`, {
            className: `masar-hero-inner relative flex h-full flex-col justify-between gap-10 px-5 py-8 sm:px-10 sm:py-12`,
            children: [
              (0, C.jsxs)(`div`, {
                className: `flex items-center gap-3`,
                children: [
                  (0, C.jsx)(`div`, {
                    className: `grid h-11 w-11 place-items-center rounded-2xl bg-white/15 backdrop-blur`,
                    children: (0, C.jsx)(yd, { size: 22 }),
                  }),
                  (0, C.jsxs)(`div`, {
                    children: [
                      (0, C.jsx)(`p`, {
                        className: `text-lg font-bold leading-tight`,
                        children: t(`مسار الجامعي`, `Masar Campus`),
                      }),
                      (0, C.jsx)(`p`, {
                        className: `fs-small text-white/70`,
                        children: t(`بوابة الطالب`, `Student portal`),
                      }),
                    ],
                  }),
                  mx('button',{type:'button',className:'masar-touch ms-auto rounded-xl border border-white/30 px-2 text-white',onClick:toggleLang,'aria-label':t('تغيير اللغة','Switch language')},r==='ar'?'EN':'ع'),
                ],
              }),
              (0, C.jsxs)(`div`, {
                className: `max-w-lg`,
                children: [
                  (0, C.jsx)(`p`, {
                    className: `pill mb-4 bg-white/15 text-white`,
                    children: n(Zd),
                  }),
                  (0, C.jsx)(`h1`, {
                    className: `fs-hero font-bold`,
                    children: t(
                      `كل ما تحتاجه لدراستك، في مكان واحد.`,
                      `Everything you need for your studies, in one place.`,
                    ),
                  }),
                  (0, C.jsx)(`p`, {
                    className: `mt-4 text-white/80`,
                    children: t(
                      `مقرراتك، دروسك، فيديوهاتك، اختباراتك ودرجاتك — كل شيء منظّم في صفحة واحدة تخصك أنت.`,
                      `Your courses, lessons, videos, exams and grades — all organised in one page that belongs to you.`,
                    ),
                  }),
                  mx('button',{type:'button',className:'masar-account-jump',onClick:()=>{const account=document.getElementById('masar-demo-accounts');account?.focus({preventScroll:true});account?.scrollIntoView({block:'start'});}},t('اذهب إلى الحسابات التجريبية','Go to demo accounts')),
                  (0, C.jsx)(`div`, {
                    className: `masar-signin-features mt-7 grid gap-3 sm:grid-cols-3`,
                    children: [
                      { icon: Yu, ar: `مقررات ودروس`, en: `Courses & lessons` },
                      {
                        icon: $u,
                        ar: `جدول واختبارات`,
                        en: `Timetable & exams`,
                      },
                      { icon: Fd, ar: `درجات تجريبية`, en: `Demo grades` },
                    ].map((e) =>
                      (0, C.jsxs)(
                        `div`,
                        {
                          className: `rounded-xl2 border border-white/15 bg-white/10 p-3 backdrop-blur-sm`,
                          children: [
                            (0, C.jsx)(e.icon, {
                              size: 18,
                              className: `mb-2 text-white/90`,
                              strokeWidth: 1.9,
                            }),
                            (0, C.jsx)(`p`, {
                              className: `fs-small font-semibold`,
                              children: t(e.ar, e.en),
                            }),
                          ],
                        },
                        e.en,
                      ),
                    ),
                  }),
                ],
              }),
              (0, C.jsx)(`p`, {
                className: `fs-small text-white/60`,
                children: t(
                  `جامعة المثال — بيئة تجريبية للعرض`,
                  `Sample University — demo environment`,
                ),
              }),
            ],
          }),
        ],
      }),
      (0, C.jsx)(`div`, {
        className: `masar-signin-lower flex items-center justify-center px-5 py-10 sm:px-8`,
        children: (0, C.jsxs)(`div`, {
          className: `w-full max-w-md`,
          children: [
            (0, C.jsx)(`h2`, {
              id:"masar-demo-accounts",tabIndex:-1,className: `masar-account-box fs-display font-bold text-ink-main`,
              children: t(`تسجيل الدخول`, `Sign in`),
            }),
            (0, C.jsx)(`p`, {
              className: `mt-2 text-ink-soft`,
              children: t(
                `اختر حسابًا تجريبيًا للدخول إلى البوابة مباشرة.`,
                `Pick a demo account to enter the portal instantly.`,
              ),
            }),
            gated && mx(MxUnavailable,{signedOut:true}),
            resetDone && mx("p",{role:"status",className:"mt-2 text-primary font-semibold"},t("أُعيد ضبط نسخة العرض.","Demo data reset.")),
            (0, C.jsx)(`div`, {
              className: `mt-6 space-y-3`,
              children: Xd.map((t, r) =>
                (0, C.jsxs)(
                  Du.button,
                  {
                    initial: { opacity: 0, y: 14 },
                    animate: { opacity: 1, y: 0 },
                    transition: { delay: 0.06 * r, duration: 0.45 },
                    onClick: () => e(t),
                    className: `group flex w-full items-center gap-3 rounded-xl2 border border-line-main bg-white p-3.5 text-start shadow-soft transition hover:-translate-y-0.5 hover:border-primary-light hover:shadow-lift`,
                    children: [
                      (0, C.jsx)(`span`, {
                        className: `grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-[0.8rem] font-bold text-primary`,
                        children: n(t.initials),
                      }),
                      (0, C.jsxs)(`span`, {
                        className: `min-w-0 flex-1`,
                        children: [
                          (0, C.jsx)(`span`, {
                            className: `block masar-title-wrap font-bold text-ink-main`,
                            children: n(t.name),
                          }),
                          (0, C.jsxs)(`span`, {
                            className: `fs-small block masar-title-wrap text-ink-muted`,
                            children: [n(t.major), ` · `, n(t.level)],
                          }),
                        ],
                      }),
                      (0, C.jsx)(i, {
                        size: 18,
                        className: `shrink-0 text-ink-faint transition group-hover:text-primary rtl:group-hover:-translate-x-0.5 ltr:group-hover:translate-x-0.5`,
                      }),
                    ],
                  },
                  t.id,
                ),
              ),
            }),
            (0, C.jsxs)(`div`, {
              className: `mt-6 rounded-xl2 border border-line-main bg-white p-4`,
              children: [
                (0, C.jsx)(`p`, {
                  className: `fs-small font-semibold text-ink-main`,
                  children: t(`حسابك الجامعي؟`, `Your university account?`),
                }),
                (0, C.jsx)(`p`, {
                  className: `fs-small mt-1 text-ink-muted`,
                  children: t(
                    `هذه نسخة تجريبية ببيانات جاهزة — يمكن ربطها بنظام الجامعة الحقيقي لاحقًا.`,
                    `This is a demo build with sample data — it can be connected to your real university system later.`,
                  ),
                }),
              ],
            }),
          ],
        }),
      }),
    ],
  });
}
function pf({ value: e, tone: t = `primary` }) {
  return (0, C.jsx)(`div`, {
    className: `h-2 w-full overflow-hidden rounded-full bg-line-soft`,
    children: (0, C.jsx)(`div`, {
      className: `h-full rounded-full ${t === `accent` ? `bg-accent-main` : t === `warn` ? `bg-warn-main` : `bg-gradient-to-r from-primary-main to-accent-main`} transition-all duration-700`,
      style: { width: `${Math.min(100, Math.max(0, e))}%` },
    }),
  });
}
function mf({ icon: e, label: t, value: n, hint: r, tone: i = `primary` }) {
  return (0, C.jsxs)(`div`, {
    className: `card card-hover p-4`,
    children: [
      (0, C.jsx)(`div`, {
        className: `flex items-start justify-between gap-2`,
        children: (0, C.jsx)(`div`, {
          className: `grid h-10 w-10 shrink-0 place-items-center rounded-xl ${{ primary: `bg-primary-soft text-primary`, accent: `bg-accent-soft text-accent-deep`, warn: `bg-warn-soft text-warn-main`, ink: `bg-line-soft text-ink-soft` }[i]}`,
          children: (0, C.jsx)(e, { size: 19, strokeWidth: 1.9 }),
        }),
      }),
      (0, C.jsx)(`p`, {
        className: `fs-stat mt-3 font-bold text-ink-main`,
        children: n,
      }),
      (0, C.jsx)(`p`, {
        className: `fs-small mt-0.5 font-semibold text-ink-soft`,
        children: t,
      }),
      (0, C.jsx)(`p`, {
        className: `fs-small mt-1 text-ink-muted`,
        children: r,
      }),
    ],
  });
}
function hf({ title: e, action: t }) {
  return (0, C.jsxs)(`div`, {
    className: `mb-3 flex items-center justify-between gap-3`,
    children: [
      (0, C.jsx)(`h2`, {
        className: `fs-subheading font-bold text-ink-main`,
        children: e,
      }),
      t,
    ],
  });
}
function gf({ letter: e }) {
  let { t } = ne();
  return (0, C.jsx)(`span`, {
    className: `pill ${e.startsWith(`A`) ? `bg-accent-soft text-accent-deep` : e.startsWith(`B`) ? `bg-primary-soft text-primary` : e.startsWith(`C`) ? `bg-warn-soft text-warn-main` : e === `—` ? `bg-line-soft text-ink-muted` : `bg-red-50 text-red-600`}`,
    children: e === `—` ? t(`قيد التقييم`, `In progress`) : e,
  });
}
function _f({
  data,
  now,
  student: e,
  onGoExams: n,
  onGoCourses: r,
  onGoSchedule: i,
  nextStudy,onResumeStudy,
}) {
  const { courses: $, schedule: nf, exams } = data;
  let { t: a, p: o, lang: s } = ne(),
    c = T(),
    { weekday: l, time: u } = re(),
    d = s === `ar` ? Hu : Wu,
    f = s === `ar` ? td : rd,
    p = now,
    m = Number(masarHour.format(p)),
    h =
      m < 12
        ? a(`صباح الخير`, `Good morning`)
        : m < 17
          ? a(`مساء النور`, `Good afternoon`)
          : a(`مساء الخير`, `Good evening`),
    g = (nf[masarCalendarDay(p).getUTCDay()] || []).map(item=>item.courseId===mxRoomChange.courseId&&item.kind.en==="Lab"?{...item,room:mxISODate(masarCalendarDay(p))===mxRoomChange.date?mxRoomChange.updated:mxRoomChange.previous}:item),
    _ = masarUpcoming(exams, p),
    v = _[0],
    y = v ? masarDaysUntil(v.date, p) : null,
    b = Math.max(...sf.map((e) => e.hours)),
    x = $.reduce((e, t) => e + t.credits, 0);
  return (0, C.jsxs)(`div`, {
    className: `space-y-6`,
    children: [
      (0, C.jsxs)(Du.section, {
        initial: { opacity: 0, y: 16 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.5 },
        className: `relative overflow-hidden rounded-xl3 bg-gradient-primary p-5 text-white shadow-lift sm:p-7`,
        children: [
          (0, C.jsx)(`div`, {
            className: `pointer-events-none absolute -end-16 -top-20 h-56 w-56 rounded-full bg-white/15 blur-2xl`,
          }),
          (0, C.jsx)(`div`, {
            className: `pointer-events-none absolute -bottom-24 start-10 h-48 w-48 rounded-full bg-accent-main/30 blur-3xl`,
          }),
          (0, C.jsxs)(`div`, {
            className: `relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between`,
            children: [
              (0, C.jsxs)(`div`, {
                className: `min-w-0`,
                children: [
                  (0, C.jsxs)(`p`, {
                    className: `fs-small font-semibold text-white/75`,
                    children: [h, ` 👋`],
                  }),
                  (0, C.jsx)(`h2`, {
                    className: `fs-display mt-1 font-bold`,
                    children: o(e.name),
                  }),
                  (0, C.jsxs)(`p`, {
                    className: `mt-2 text-white/85`,
                    children: [o(e.major), ` · `, o(e.level)],
                  }),
                  (0, C.jsxs)(`div`, {
                    className: `mt-4 flex flex-wrap items-center gap-2`,
                    children: [
                      (0, C.jsx)(`span`, {
                        className: `pill bg-white/15 text-white`,
                        children: o(Zd),
                      }),
                      (0, C.jsxs)(`span`, {
                        className: `pill bg-white/15 text-white`,
                        children: [
                          a(`الرقم الجامعي`, `Student ID`),
                          ` `,
                          mxIso(e.studentNo),
                        ],
                      }),
                    ],
                  }),
                  (0, C.jsxs)(`div`, {
                    className: `mt-5 flex flex-wrap gap-2`,
                    children: [
                      (0, C.jsxs)(`button`, {
                        onClick: onResumeStudy,
                        className: `masar-touch inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-[0.9rem] font-bold text-primary-deep transition hover:bg-white/90`,
                        children: [
                          (0, C.jsx)(Yu, { size: 17 }),
                          a(`متابعة الدراسة`, `Continue studying`),
                        ],
                      }),
                      (0, C.jsxs)(`button`, {
                        onClick: i,
                        className: `masar-touch inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2 text-[0.9rem] font-bold text-white backdrop-blur transition hover:bg-white/20`,
                        children: [
                          (0, C.jsx)(Zu, { size: 17 }),
                          a(`جدول اليوم`, `Today’s timetable`),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              (0, C.jsxs)(`div`, {
                className: `flex shrink-0 items-center gap-4 rounded-xl3 border border-white/20 bg-white/10 p-4 backdrop-blur-md`,
                children: [
                  (0, C.jsxs)(`div`, {
                    className: `relative grid h-20 w-20 place-items-center`,
                    children: [
                      (0, C.jsxs)(`svg`, {
                        viewBox: `0 0 100 100`,
                        className: `h-20 w-20 -rotate-90`,
                        children: [
                          (0, C.jsx)(`circle`, {
                            cx: `50`,
                            cy: `50`,
                            r: `42`,
                            fill: `none`,
                            stroke: `rgba(255,255,255,0.22)`,
                            strokeWidth: `9`,
                          }),
                          (0, C.jsx)(`circle`, {
                            cx: `50`,
                            cy: `50`,
                            r: `42`,
                            fill: `none`,
                            stroke: `#FFFFFF`,
                            strokeWidth: `9`,
                            strokeLinecap: `round`,
                            strokeDasharray: `${(e.gpa / 4) * 264} 264`,
                          }),
                        ],
                      }),
                      (0, C.jsxs)(`span`, {
                        className: `absolute text-center`,
                        children: [
                          (0, C.jsx)(`span`, {
                            className: `block text-lg font-bold leading-none`,
                            children: mxIso(e.gpa.toFixed(2)),
                          }),
                          (0, C.jsx)(`span`, {
                            className: `block text-[0.6rem] text-white/70`,
                            children: `GPA`,
                          }),
                        ],
                      }),
                    ],
                  }),
                  (0, C.jsxs)(`div`, {
                    children: [
                      (0, C.jsx)(`p`, {
                        className: `fs-small text-white/70`,
                        children: mx("a",{href:"#/grades/plan",className:"masar-item-link underline"},a("الساعات المنجزة","Credits earned")),
                      }),
                      (0, C.jsxs)(`p`, {
                        className: `text-xl font-bold`,
                        children: [
                          masarPair(c,e.creditsDone,e.creditsTotal),
                        ],
                      }),
                      (0, C.jsxs)(`p`, {
                        className: `fs-small mt-2 text-white/70`,
                        children: [
                          a(`التقدير العام`, `Standing`),
                          `: `,
                          a(`ممتاز`, `Excellent`),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      mx(MxStudyNext,{data,now,next:nextStudy}),
      (0, C.jsxs)(`section`, {
        className: `grid grid-cols-2 gap-3 lg:grid-cols-4`,
        children: [
          (0, C.jsx)(mf, {
            icon: Yu,
            label: a(`المقررات المسجّلة`, `Registered courses`),
            value: c($.length),
            hint: mxDuration(x,"credit",a,c),
          }),
          (0, C.jsx)(mf, {
            icon: hd,
            label: a(`اختبارات قادمة`, `Upcoming exams`),
            value: c(_.length),
            hint: _.length
              ? masarExamTimeZone(a)
              : a(`لا توجد اختبارات قادمة`, `No upcoming exams`),
            tone: `warn`,
          }),
          (0, C.jsx)(mf, {
            icon: yd,
            label: a(`المعدل التراكمي`, `Cumulative GPA`),
            value: e.gpa.toFixed(2),
            hint: a(`من 4.00`, `out of 4.00`),
            tone: `accent`,
          }),
          (0, C.jsx)(mf, {
            icon: Zu,
            label: a(`أقرب اختبار`, `Next exam`),
            value: !v
              ? `—`
              : y === 0
                ? a(`اليوم`, `Today`)
                : mxDuration(y,"day",a,c),
            hint: v
              ? mx("span",null,mxIso(u(v.date))," · ",mxIso($.find((course) => course.id === v.courseId).code))
              : a(`لا توجد اختبارات قادمة`, `No upcoming exams`),
            tone: `ink`,
          }),
        ],
      }),
      (0, C.jsxs)(`section`, {
        className: `grid gap-4 lg:grid-cols-[1.25fr_1fr]`,
        children: [
          (0, C.jsxs)(`div`, {
            className: `card p-4 sm:p-5`,
            children: [
              (0, C.jsx)(hf, {
                title: a(`محاضرات اليوم`, `Today’s classes`),
                action: (0, C.jsxs)(`button`, {
                  onClick: i,
                  className: `masar-touch fs-small flex items-center gap-1 font-semibold text-primary`,
                  children: [
                    a(`الجدول الكامل`, `Full timetable`),
                    (0, C.jsx)(f, { size: 15 }),
                  ],
                }),
              }),
              (0, C.jsx)(`p`, {
                className: `fs-small mb-3 text-ink-muted`,
                children: l(p),
              }),
              g.length === 0
                ? (0, C.jsxs)(`div`, {
                    className: `rounded-xl2 border border-dashed border-line-main bg-primary-mist p-6 text-center`,
                    children: [
                      (0, C.jsx)(Ld, {
                        size: 22,
                        className: `mx-auto text-primary`,
                      }),
                      (0, C.jsx)(`p`, {
                        className: `mt-2 font-semibold text-ink-main`,
                        children: a(
                          `لا توجد محاضرات اليوم`,
                          `No classes today`,
                        ),
                      }),
                      (0, C.jsx)(`p`, {
                        className: `fs-small mt-1 text-ink-muted`,
                        children: a(
                          `يوم جيد للمراجعة والتحضير للاختبارات.`,
                          `A good day to revise and prepare for exams.`,
                        ),
                      }),
                    ],
                  })
                : (0, C.jsx)(`ul`, {
                    className: `space-y-2.5`,
                    children: g.map((e) => {
                      let n = $.find((t) => t.id === e.courseId);
                      return n
                        ? (0, C.jsx)(
                            `li`,
                            {
                              children: (0, C.jsxs)(`a`, {
                                href: masarCoursePath(n.id),
                                className: `flex w-full items-center gap-3 rounded-xl2 border border-line-main bg-white p-3 text-start transition hover:border-primary-light hover:bg-primary-mist`,
                                children: [
                                  (0, C.jsxs)(`span`, {
                                    className: `grid w-[70px] shrink-0 place-items-center rounded-xl bg-primary-soft py-1.5 text-primary`,
                                    children: [
                                      (0, C.jsx)(`span`, {
                                        className: `text-[0.82rem] font-bold leading-tight`,
                                        children: mxIso(mxDigits(e.time,s)),
                                      }),
                                      (0, C.jsx)(`span`, {
                                        className: `text-[0.65rem] leading-tight opacity-80`,
                                        children: mxIso(mxDigits(e.end,s)),
                                      }),
                                    ],
                                  }),
                                  (0, C.jsxs)(`span`, {
                                    className: `min-w-0 flex-1`,
                                    children: [
                                      (0, C.jsx)(`span`, {
                                        className: `block masar-title-wrap font-semibold text-ink-main`,
                                        children: o(n.title),
                                      }),
                                      (0, C.jsxs)(`span`, {
                                        className: `fs-small flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-muted`,
                                        children: [
                                          (0, C.jsxs)(`span`, {
                                            className: `flex items-center gap-1`,
                                            children: [
                                              (0, C.jsx)(Od, { size: 12 }),
                                              ` `,
                                              o(e.room),
                                            ],
                                          }),
                                          (0, C.jsx)(`span`, {
                                            className: `pill bg-accent-soft px-2 py-0 text-[0.7rem] text-accent-deep`,
                                            children: o(e.kind),
                                          }),
                                        ],
                                      }),
                                    ],
                                  }),
                                  (0, C.jsx)(f, {
                                    size: 16,
                                    className: `shrink-0 text-ink-faint`,
                                  }),
                                ],
                              }),
                            },
                            `${e.courseId}-${e.time}`,
                          )
                        : null;
                    }),
                  }),
            ],
          }),
          (0, C.jsxs)(`div`, {
            className: `card p-4 sm:p-5`,
            children: [
              (0, C.jsx)(hf, {
                title: a(`اختبارات قادمة`, `Upcoming exams`),
                action: (0, C.jsxs)(`button`, {
                  onClick: n,
                  className: `masar-touch fs-small flex items-center gap-1 font-semibold text-primary`,
                  children: [a(`الكل`, `All`), (0, C.jsx)(f, { size: 15 })],
                }),
              }),
              (0, C.jsx)(`ul`, {
                className: `space-y-2.5`,
                children: _.length
                  ? _.slice(0, 3).map((e) => {
                      let t = $.find((t) => t.id === e.courseId),
                        n = masarDaysUntil(e.date, p);
                      return (0, C.jsx)(
                        `li`,
                        {
                          className: `rounded-xl2 border border-line-main p-3`,
                          children: (0, C.jsxs)(`div`, {
                            className: `flex items-start justify-between gap-2`,
                            children: [
                              (0, C.jsxs)(`div`, {
                                className: `min-w-0`,
                                children: [
                                  (0, C.jsx)(`p`, {
                                    className: `masar-title-wrap text-[0.92rem] font-semibold text-ink-main`,
                                    children: o(e.title),
                                  }),
                                  (0, C.jsxs)(`p`, {
                                    className: `fs-small mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-muted`,
                                    children: [
                                      (0, C.jsxs)(`span`, {
                                        className: `flex items-center gap-1`,
                                        children: [
                                          (0, C.jsx)(dd, { size: 12 }),
                                          ` `,
                                          mxIso(u(e.date)),
                                        ],
                                      }),
                                      (0, C.jsx)(`span`, { children: mxIso(t?.code) }),
                                    ],
                                  }),
                                ],
                              }),
                              (0, C.jsx)(`span`, {
                                className: `pill shrink-0 ${n <= 3 ? `bg-warn-soft text-warn-main` : `bg-primary-soft text-primary`}`,
                                children: masarExamLabel(e, p, a, c),
                              }),
                            ],
                          }),
                        },
                        e.id,
                      );
                    })
                  : masarEl(`li`, { children: masarEmptyExams(a) }),
              }),
            ],
          }),
        ],
      }),
      (0, C.jsxs)(`section`, {
        children: [
          (0, C.jsx)(hf, {
            title: a(`مقرراتي هذا الفصل`, `This semester’s courses`),
            action: (0, C.jsxs)(`button`, {
              onClick: r,
              className: `masar-touch fs-small flex items-center gap-1 font-semibold text-primary`,
              children: [
                a(`عرض الكل`, `View all`),
                ` `,
                (0, C.jsx)(d, { size: 15 }),
              ],
            }),
          }),
          (0, C.jsx)(`div`, {
            className: `grid gap-4 sm:grid-cols-2 xl:grid-cols-3`,
            children: $.slice(0, 3).map((e, n) =>
              (0, C.jsxs)(
                Du.a,
                {
                  initial: { opacity: 0, y: 14 },
                  animate: { opacity: 1, y: 0 },
                  transition: { delay: n * 0.05, duration: 0.4 },
                  href: masarCoursePath(e.id),
                  className: `card card-hover block overflow-hidden text-start`,
                  children: [
                    (0, C.jsxs)(`div`, {
                      className: `relative h-32 overflow-hidden`,
                      children: [
                        (0, C.jsx)(`img`, {
                          src: e.image, decoding: "async", loading: "lazy",
                          alt: o(e.title),
                          className: `h-full w-full object-cover`,
                        }),
                        (0, C.jsx)(`span`, {
                          className: `pill absolute end-3 top-3 bg-white/90 text-primary-deep`,
                          children: mxIso(e.code),
                        }),
                      ],
                    }),
                    (0, C.jsxs)(`div`, {
                      className: `p-4`,
                      children: [
                        (0, C.jsx)(`p`, {
                          className: `masar-title-wrap font-bold text-ink-main`,
                          children: o(e.title),
                        }),
                        (0, C.jsxs)(`p`, {
                          className: `fs-small mt-1 text-ink-muted`,
                          children: [
                            o(e.instructor),
                            ` · `,
                            mxDuration(e.credits,"credit",a,c),
                          ],
                        }),
                        (0, C.jsxs)(`div`, {
                          className: `mt-3 flex items-center justify-between gap-2`,
                          children: [
                            (0, C.jsx)(`span`, {
                              className: `fs-small font-semibold text-ink-soft`,
                              children: a(`التقدم`, `Progress`),
                            }),
                            (0, C.jsxs)(`span`, {
                              className: `fs-small font-bold text-primary`,
                              children: mxIso(c(e.progress)+a("٪","%")),
                            }),
                          ],
                        }),
                        (0, C.jsx)(`div`, {
                          className: `mt-1.5`,
                          children: (0, C.jsx)(pf, { value: e.progress }),
                        }),
                      ],
                    }),
                  ],
                },
                e.id,
              ),
            ),
          }),
        ],
      }),
      (0, C.jsxs)(`section`, {
        className: `grid gap-4 lg:grid-cols-[1.15fr_1fr]`,
        children: [
          mx(MxAnnouncements,{data,compact:true}),
          (0, C.jsxs)(`div`, {
            className: `card p-4 sm:p-5`,
            children: [
              (0, C.jsx)(hf, {
                title: a(`ساعات المذاكرة هذا الأسبوع`, `Study hours this week`),
              }),
              mxNote(a("قيم ثابتة للعرض فقط. لا نقيس وقت المذاكرة في هذه النسخة.","Fixed demo values. This version does not track study time.")),
              (0, C.jsx)(`div`, {
                className: `flex h-40 items-end justify-between gap-2`,
                children: sf.map((e) =>
                  (0, C.jsxs)(
                    `div`,
                    {
                      className: `flex flex-1 flex-col items-center gap-2`,
                      children: [
                        (0, C.jsx)(`span`, {
                          className: `fs-small font-bold text-ink-soft`,
                          children: mxIso(c(e.hours,1)),
                        }),
                        (0, C.jsx)(`div`, {
                          className: `flex w-full flex-1 items-end`,
                          children: (0, C.jsx)(`div`, {
                            className: `w-full rounded-t-lg bg-gradient-to-t from-primary-main to-primary-light transition-all duration-700`,
                            style: { height: `${(e.hours / b) * 100}%` },
                          }),
                        }),
                        (0, C.jsx)(`span`, {
                          className: `fs-small text-ink-muted`,
                          children: o(e.day),
                        }),
                      ],
                    },
                    e.day.en,
                  ),
                ),
              }),
              (0, C.jsxs)(`div`, {
                className: `mt-4 flex items-center justify-between rounded-xl2 bg-primary-mist p-3`,
                children: [
                  (0, C.jsxs)(`div`, {
                    children: [
                      (0, C.jsx)(`p`, {
                        className: `fs-small text-ink-muted`,
                        children: a(`إجمالي الأسبوع`, `Weekly total`),
                      }),
                      (0, C.jsxs)(`p`, {
                        className: `font-bold text-ink-main`,
                        children: [
                          mxDuration(Math.round(sf.reduce((e,t)=>e+t.hours,0)*10)/10,"hour",a,c),
                        ],
                      }),
                    ],
                  }),
                  (0, C.jsxs)(`span`, {
                    className: `pill bg-white text-primary`,
                    children: [a(`هدف الأسبوع`, `Weekly goal`), ": ", mxDuration(15,"hour",a,c)],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
function vf({ data, search, onSearch }) {
  const $ = data.courses;
  let { t, p: n } = ne(),
    r = T(),
    i=search.query||"", o=search.filter||"all",
    a=query=>onSearch({query,filter:o}), s=filter=>onSearch({query:i,filter}),
    c = (0, b.useMemo)(() => {
      let e=mxSearch(i), code=mxSearch(i,true);
      return $.filter((t) => {
        let n =
            e.length === 0 ||
            (code.length>0&&mxSearch(t.code,true).includes(code)) ||
            [t.title.ar,t.title.en,t.instructor.ar,t.instructor.en].some(name=>mxSearch(name).includes(e)),
          r =
            o === `all`
              ? !0
              : o === `done`
                ? t.progress === 100
                : o===`new` ? !t.done.length : t.done.length>0&&t.done.length<t.lessons.length;
        return n && r;
      });
    }, [i, o, $]);
  return (0, C.jsxs)(`div`, {
    className: `space-y-5`,
    children: [
      (0, C.jsxs)(`div`, {
        className: `card p-4 sm:p-5`,
        children: [
          (0, C.jsxs)(`div`, {
            className: `flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`,
            children: [
              (0, C.jsxs)(`div`, {
                children: [
                  (0, C.jsx)(`h2`, {
                    className: `fs-heading font-bold text-ink-main`,
                    children: t(`مقررات الفصل`, `Semester courses`),
                  }),
                  (0, C.jsx)(`p`, {
                    className: `fs-small mt-1 text-ink-muted`,
                    children: t(
                      `${r($.length)} مقررات مسجّلة`,
                      `${r($.length)} registered courses`,
                    ),
                  }),
                ],
              }),
              (0, C.jsxs)(`div`, {
                className: `masar-course-search w-full rounded-xl border border-line-main bg-white px-3 sm:w-80`,
                children: [
                  (0, C.jsx)(Q, {
                    size: 17,
                    className: `shrink-0 text-ink-faint`,
                  }),
                  (0, C.jsx)(`input`, {
                    value: i,
                    onChange: (e) => a(e.target.value),
                    placeholder: t(
                      `ابحث عن مقرر أو دكتور…`,
                      `Search a course or instructor…`,
                    ),
                    type:"search", "aria-label":t("ابحث عن مقرر أو مدرّس","Search for a course or instructor"),
                    className: `w-full bg-transparent text-[0.9rem] text-ink-main outline-none placeholder:text-ink-faint`,
                  }),
                  i && mxAction(()=>a(""), t("مسح","Clear"), {"aria-label":t("مسح البحث","Clear search")}),
                ],
              }),
            ],
          }),
          (0, C.jsx)(`div`, {
            className: `mt-4 flex flex-wrap gap-2`,
            children: [
              { key: `all`, ar: `كل المقررات`, en: `All courses` },
              { key: `active`, ar: `قيد الدراسة`, en: `In progress` },
              { key: `done`, ar: `مكتملة`, en: `Completed` },
              { key: `new`, ar: `لم تبدأ`, en: `Not started` },
            ].map((e) =>
              (0, C.jsx)(
                `button`,
                {
                  onClick: () => s(e.key),
                  "aria-pressed":o===e.key,
                  className: `masar-touch pill border px-3 py-1.5 transition ${o === e.key ? `border-primary bg-primary-soft text-primary` : `border-line-main bg-white text-ink-muted hover:border-primary-light`}`,
                  children: t(e.ar, e.en),
                },
                e.key,
              ),
            ),
          }),
        ],
      }),
      c.length === 0
        ? (0, C.jsxs)(`div`, {
            className: `card p-10 text-center`,
            children: [
              (0, C.jsx)(Yu, { size: 28, className: `mx-auto text-ink-faint` }),
              (0, C.jsx)(`p`, {
                className: `mt-3 font-semibold text-ink-main`,
                children: $.length?t(`لا توجد نتائج مطابقة`, `No matching courses`):t("لا توجد مقررات مسجّلة","No enrolled courses"),
              }),
              (0, C.jsx)(`p`, {
                className: `fs-small mt-1 text-ink-muted`,
                children: $.length?t(`جرّب كلمة بحث أخرى أو غيّر الفلتر.`, `Try a different keyword or filter.`):t("راجع الحساب التجريبي أو اختر حسابًا آخر.","Check your demo account or choose another one."),
              }),
              $.length?mxAction(()=>onSearch({query:"",filter:"all"}),t("إعادة البحث والفلاتر","Reset search and filters"),{className:"btn-ghost mt-3"}):mxLink("#/profile",t("الملف الشخصي","Profile")),
            ],
          })
        : (0, C.jsx)(`div`, {
            className: `grid gap-4 sm:grid-cols-2 xl:grid-cols-3`,
            children: c.map((i, a) =>
              (0, C.jsxs)(
                Du.a,
                {
                  initial: { opacity: 0, y: 14 },
                  animate: { opacity: 1, y: 0 },
                  transition: { delay: a * 0.04, duration: 0.4 },
                  href: masarCoursePath(i.id),
                  className: `card card-hover block overflow-hidden text-start`,
                  children: [
                    (0, C.jsxs)(`div`, {
                      className: `relative h-36 overflow-hidden`,
                      children: [
                        (0, C.jsx)(`img`, {
                          src: i.image,
                          alt: n(i.title),
                          className: `h-full w-full object-cover`,
                        }),
                        (0, C.jsx)(`div`, {
                          className: `absolute inset-0 bg-gradient-to-t from-ink-main/55 via-transparent to-transparent`,
                        }),
                        (0, C.jsx)(`span`, {
                          className: `pill absolute start-3 top-3 bg-white/90 text-primary-deep`,
                          children: mxIso(i.code),
                        }),
                        (0, C.jsxs)(`span`, {
                          className: `absolute bottom-3 end-3 pill bg-white/90 text-ink-main`,
                          children: mxDuration(i.credits,"credit",t,r),
                        }),
                      ],
                    }),
                    (0, C.jsxs)(`div`, {
                      className: `p-4`,
                      children: [
                        (0, C.jsx)(`p`, {
                          className: `font-bold text-ink-main`,
                          children: n(i.title),
                        }),
                        (0, C.jsxs)(`p`, {
                          className: `fs-small mt-1 flex items-center gap-1.5 text-ink-muted`,
                          children: [
                            (0, C.jsx)(qd, { size: 13 }),
                            ` `,
                            n(i.instructor),
                          ],
                        }),
                        (0, C.jsxs)(`div`, {
                          className: `mt-3 flex items-center justify-between`,
                          children: [
                            (0, C.jsx)(`span`, {
                              className: `fs-small font-semibold text-ink-soft`,
                              children: t(`التقدم`, `Progress`),
                            }),
                            (0, C.jsxs)(`span`, {
                              className: `fs-small font-bold text-primary`,
                              children: mxIso(r(i.progress)+"٪".replace("٪",document.documentElement.lang==="ar"?"٪":"%")),
                            }),
                          ],
                        }),
                        (0, C.jsx)(`div`, {
                          className: `mt-1.5`,
                          children: (0, C.jsx)(pf, { value: i.progress }),
                        }),
                        (0, C.jsxs)(`div`, {
                          className: `mt-3 flex items-center gap-1.5 text-primary`,
                          children: [
                            (0, C.jsx)(sd, { size: 16 }),
                            (0, C.jsx)(`span`, {
                              className: `fs-small font-semibold`,
                              children: mx("span",null,t("دروس مكتملة: ","Lessons done: "),masarPair(r,i.done.length,i.lessons.length)),
                            }),
                          ],
                        }),
                      ],
                    }),
                  ],
                },
                i.id,
              ),
            ),
          }),
    ],
  });
}
var yf = { video: sd, reading: hd, quiz: hd, assignment: Ud, slides: Z };
function bf({ courseId: e, tab: u, data, now, onComplete, lessonId, resume, onResume }) {
  const { courses: $, exams } = data;
  let { t: n, p: r, lang: i } = ne(),
    a = T(),
    { short: o, time: s } = re(),
    c = i === `ar` ? Wu : Hu,
    l = $.find((t) => t.id === e),
    [announcement, announce] = b.useState(""),
    opener = b.useRef(null),
    lastTrack = b.useRef(null),
    x = masarUpcoming(exams, now).find((exam) => exam.courseId === e);
  const activeLesson=l?.lessons.find(lesson=>lesson.id===lessonId);
  const position=activeLesson?resume.positions?.[`${e}/${activeLesson.id}`]||0:0;
  b.useEffect(()=>{
    if(activeLesson&&lastTrack.current!==`${e}/${activeLesson.id}`){
      lastTrack.current=`${e}/${activeLesson.id}`;
      onResume(e,activeLesson.id,position);
    }else if(!activeLesson)lastTrack.current=null;
  },[e,activeLesson?.id]);
  function turnLesson(lesson,element,replace=false){
    announce("");
    if(element)opener.current=element;
    history[replace?"replaceState":"pushState"](replace?history.state:{masarFromCourse:true},"",mxLessonPath(e,lesson.id));
    dispatchEvent(new Event("hashchange"));
  }
  function dismiss(){
    if(history.state?.masarFromCourse){history.back();return;}
    history.replaceState(null,"",masarCoursePath(e));
    dispatchEvent(new Event("hashchange"));
  }
  if (!l) return mx(MxUnavailable,{type:"course"});
  if (lessonId&&!activeLesson) return mx(MxUnavailable,{type:"lesson"});
  const activeIndex=l.lessons.indexOf(activeLesson);
  const f = l.done,
    w = l.progress,
    ee = (lessonId) => {
      if (!f.includes(lessonId)) {
        onComplete(e, lessonId);
        const value = a(Math.round(100 * (f.length + 1) / l.lessons.length));
        announce(n(`تم تحديث تقدّم المقرر إلى ${value}٪.`, `Course progress updated to ${value}%.`));
      }
    };
  return (0, C.jsxs)(`div`, {
    className: `space-y-5`,
    children: [
      (0, C.jsxs)(`a`, {
        href: "#/courses",
        className: `btn-ghost`,
        children: [
          (0, C.jsx)(c, { size: 17 }),
          n(`كل المقررات`, `All courses`),
        ],
      }),
      (0, C.jsxs)(`div`, {
        className: `card overflow-hidden`,
        children: [
          (0, C.jsxs)(`div`, {
            className: `relative h-44 sm:h-56`,
            children: [
              (0, C.jsx)(`img`, {
                src: l.image,
                alt: r(l.title),
                className: `h-full w-full object-cover`,
              }),
              (0, C.jsx)(`div`, {
                className: `absolute inset-0 bg-gradient-to-t from-ink-main/85 via-ink-main/45 to-transparent`,
              }),
              (0, C.jsxs)(`div`, {
                className: `absolute inset-x-0 bottom-0 p-4 text-white sm:p-6`,
                children: [
                  (0, C.jsx)(`span`, {
                    className: `pill bg-white/20 text-white backdrop-blur`,
                    children: mxIso(l.code),
                  }),
                  (0, C.jsx)(`h2`, {
                    className: `fs-heading mt-2 font-bold`,
                    children: r(l.title),
                  }),
                  (0, C.jsxs)(`p`, {
                    className: `fs-small mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-white/80`,
                    children: [
                      (0, C.jsxs)(`span`, {
                        className: `flex items-center gap-1.5`,
                        children: [
                          (0, C.jsx)(yd, { size: 14 }),
                          ` `,
                          r(l.instructor),
                        ],
                      }),
                      (0, C.jsxs)(`span`, {
                        className: `flex items-center gap-1.5`,
                        children: [
                          (0, C.jsx)(Od, { size: 14 }),
                          ` `,
                          r(l.room),
                        ],
                      }),
                      (0, C.jsxs)(`span`, {
                        className: `flex items-center gap-1.5`,
                        children: [
                          (0, C.jsx)(Yu, { size: 14 }),
                          ` `,
                          mxDuration(l.credits,"credit",n,a),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          (0, C.jsxs)(`div`, {
            className: `grid gap-4 p-4 sm:grid-cols-[1.4fr_1fr] sm:p-5`,
            children: [
              (0, C.jsxs)(`div`, {
                children: [
                  (0, C.jsx)(`p`, {
                    className: `text-ink-soft`,
                    children: r(l.description),
                  }),
                  (0, C.jsxs)(`div`, {
                    className: `mt-3 flex items-center justify-between`,
                    children: [
                      (0, C.jsx)(`span`, {
                        className: `fs-small font-semibold text-ink-soft`,
                        children: n(`تقدمك في المقرر`, `Your progress`),
                      }),
                      (0, C.jsxs)(`span`, {
                        className: `fs-small font-bold text-primary`,
                        children: mxIso(a(w)+"٪".replace("٪",document.documentElement.lang==="ar"?"٪":"%")),
                      }),
                    ],
                  }),
                  (0, C.jsx)(`div`, {
                    className: `mt-1.5`,
                    role: "progressbar", "aria-label": n("تقدمك في المقرر", "Your progress"), "aria-valuenow": w,
                    children: (0, C.jsx)(pf, { value: w }),
                  }),
                ],
              }),
              (0, C.jsxs)(`div`, {
                className: `grid grid-cols-2 gap-2`,
                children: [
                  (0, C.jsxs)(`div`, {
                    className: `rounded-xl2 bg-primary-mist p-3`,
                    children: [
                      (0, C.jsx)(`p`, {
                        className: `fs-small text-ink-muted`,
                        children: n(`دروس مكتملة`, `Lessons done`),
                      }),
                      (0, C.jsxs)(`p`, {
                        className: `font-bold text-ink-main`,
                        children: masarPair(a,f.length,l.lessons.length),
                      }),
                    ],
                  }),
                  (0, C.jsxs)(`div`, {
                    className: `rounded-xl2 bg-primary-mist p-3`,
                    children: [
                      (0, C.jsx)(`p`, {
                        className: `fs-small text-ink-muted`,
                        children: n(`الاختبار القادم`, `Next exam`),
                      }),
                      (0, C.jsx)(`p`, {
                        className: `font-bold text-ink-main`,
                        children: x
                          ? mx("span",null,o(x.date)," · ",mxIso(s(x.date)))
                          : n(`لا يوجد`, `None`),
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      (0, C.jsx)(`div`, {
        className: `masar-fit-actions flex gap-2`,
        children: [
          { key: `content`, ar: `المحتوى`, en: `Content` },
          { key: `materials`, ar: `الملفات`, en: `Materials` },
          { key: `grades`, ar: `الدرجات`, en: `Grades` },
        ].map((tab) => masarEl("a",{
          href:masarCoursePath(e,tab.key),"aria-current":u===tab.key?"page":undefined,
          className:`masar-course-tab pill border px-4 py-2 whitespace-nowrap transition ${u === tab.key ? `border-primary bg-primary text-white` : `border-line-main bg-white text-ink-muted`}`,
          children:n(tab.ar,tab.en),
        },tab.key)),
      }),
      u === `content` && mx(MxCourseOverview,{course:l}),
      u === `content` && mxRow(mxLink(`#/lab/assistant/${e}`,n("مساعد المقرر","Course assistant")),e==="cs201"?mxLink("#/lab/community",n("مجتمع المقرر","Course community")):null),
      u === `content` &&
        (0, C.jsxs)(`div`, {
          className: `card p-4 sm:p-5`,
          children: [
            (0, C.jsx)(hf, { title: n(`المطلوب: دروس المقرر`, `Required: course lessons`) }),
            mxUnits(l,n).map((unit,index)=>mx("section",{key:index,className:"mb-4 last:mb-0"},
              mx("h3",{className:"masar-unit-heading mb-2 font-semibold text-primary"},unit.heading),
              (0, C.jsx)(`ul`, {
              className: `space-y-2.5`,
              children: unit.lessons.map((e) => {
                const t=l.lessons.indexOf(e);
                let i = yf[e.type],
                  o = f.includes(e.id);
                return (0, C.jsx)(
                  `li`,
                  {
                    children: (0, C.jsxs)(`button`, {
                      id:`masar-lesson-${e.id}`,
                      onClick: (event) => turnLesson(e,event.currentTarget),
                      "aria-haspopup": "dialog",
                      className: `flex w-full items-center gap-3 rounded-xl2 border border-line-main bg-white p-3 text-start transition hover:border-primary-light hover:bg-primary-mist`,
                      children: [
                        (0, C.jsx)(`span`, {
                          className: `grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary`,
                          children: (0, C.jsx)(i, {
                            size: 18,
                            strokeWidth: 1.9,
                          }),
                        }),
                        (0, C.jsxs)(`span`, {
                          className: `min-w-0 flex-1`,
                          children: [
                            (0, C.jsxs)(`span`, {
                              className: `block font-semibold text-ink-main masar-lesson-desc`,
                              children: [a(t + 1), `. `, r(e.title)],
                            }),
                            masarEls("span", {className:"masar-lesson-meta fs-small flex items-center text-ink-muted",children:[
                              masarEl("span",{children:masarLessonType(e,n)}),
                              masarEl("span",{"aria-hidden":true,children:"·"}),
                              masarEl("span",{children:masarLessonTiming(l,e,n,a)}),
                            ]}),
                            masarEl("span",{className:"masar-lesson-desc fs-small block text-ink-soft",children:n(...masarLessonInfo(l,e))}),
                          ],
                        }),
                        o
                          ? (0, C.jsx)(ad, {
                              size: 20,
                              className: `shrink-0 text-accent-main`,
                            })
                          : (0, C.jsx)(sd, {
                              size: 20,
                              className: `shrink-0 text-ink-faint`,
                            }),
                      ],
                    }),
                  },
                  e.id,
                );
              }),
            }))),
          ],
        }),
      u === `materials` && masarEl(MasarMaterials, {course:l},l.id),
      (u === `materials` || u === `content`) && mx(MxSolutions,{course:l}),
      u === `grades` && l.grade.max === 0 && mxEmpty(n("لا توجد درجات منشورة","No marks published"),n("ارجع إلى صفحة الدرجات لاختيار فصل آخر.","Go to grades to choose another semester."),mxLink("#/grades",n("صفحة الدرجات","Grades page"))),
      u === `grades` &&
        (0, C.jsxs)(`div`, {
          className: `card overflow-hidden p-4 sm:p-5`,
          children: [
            (0, C.jsx)(hf, {
              title: n(`توزيع درجات المقرر`, `Course grade breakdown`),
            }),
            (0, C.jsx)(`div`, {
              className: `grid gap-3 sm:grid-cols-3`,
              children: l.grade.parts.map((part) =>
                masarEls(
                  "div",
                  {
                    className: "rounded-xl2 border border-line-main p-3",
                    children: [
                      masarEl("p", {
                        className: "fs-small text-ink-muted",
                        children: `${n(part.ar, part.en)} (${a(part.max)})`,
                      }),
                      masarEl("p", {
                        className: `mt-1 font-bold text-ink-main ${part.status === "posted" ? "fs-stat" : "fs-subheading"}`,
                        children: masarPartText(part, n, a),
                      }),
                      part.status !== "notPosted" &&
                        masarEl("div", {
                          className: "mt-2",
                          children: masarEl(pf, {
                            value: (part.score / part.max) * 100,
                            tone: "accent",
                          }),
                        }),
                    ],
                  },
                  part.en,
                ),
              ),
            }),
            (0, C.jsxs)(`div`, {
              className: `mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl2 bg-primary-mist p-4`,
              children: [
                (0, C.jsxs)(`div`, {
                  children: [
                    (0, C.jsx)(`p`, {
                      className: `fs-small text-ink-muted`,
                      children: n(
                        `المجموع من المكونات المقيّمة`,
                        `Total on assessed components`,
                      ),
                    }),
                    (0, C.jsxs)(`p`, {
                      className: `fs-heading font-bold text-ink-main`,
                      children: masarPair(a, l.grade.total, l.grade.max),
                    }),
                  ],
                }),
                (0, C.jsxs)(`span`, {
                  className: `pill bg-white text-primary`,
                  children:
                    l.grade.letter === `—`
                      ? masarGradeStatus(l.grade, n)
                      : l.grade.letter,
                }),
              ],
            }),
          ],
        }),
      u === `grades` && mxCard(n("تفاصيل التقييم والحاسبة","Assessment details and calculator"),mx(MxAssessment,{course:l}),mx(MxGradeGoal,{course:l})),
      masarEl("div", {role:"status", className:"sr-only", children:announcement}),
      activeLesson && mx(MasarLesson, {key:activeLesson.id,course:l,lesson:activeLesson,position,onPosition:seconds=>onResume(e,activeLesson.id,seconds),opener:opener.current, onDismiss:dismiss, onComplete:ee,
        previous:activeIndex>0?()=>turnLesson(l.lessons[activeIndex-1],null,true):null,
        next:activeIndex<l.lessons.length-1?()=>turnLesson(l.lessons[activeIndex+1],null,true):null}),
    ],
  });
}

function xf({ data, now }) {
  const { courses: $, exams: l } = data;
  const upcoming = masarUpcoming(l, now),
    next = upcoming[0];
  let { t, p: n, lang: r } = ne(),
    i = T(),
    { long: a, short: o, time: s } = re();
  return (0, C.jsxs)(`div`, {
    className: `space-y-5`,
    children: [
      mxLink("#/schedule/exams",t("الاختبارات في صفحة المواعيد","Exams in dates and timetable")),
      (0, C.jsxs)(`div`, {
        className: `card relative overflow-hidden p-5 sm:p-6`,
        children: [
          (0, C.jsx)(`div`, {
            className: `pointer-events-none absolute -end-10 -top-10 h-40 w-40 rounded-full bg-primary-soft blur-2xl`,
          }),
          (0, C.jsxs)(`div`, {
            className: `relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between`,
            children: [
              (0, C.jsxs)(`div`, {
                children: [
                  (0, C.jsx)(`h2`, {
                    className: `fs-heading font-bold text-ink-main`,
                    children: t(`جدول الاختبارات`, `Exam schedule`),
                  }),
                  (0, C.jsx)(`p`, {
                    className: `fs-small mt-1 text-ink-muted`,
                    children: t(
                      `مواعيد تجريبية للفصل الحالي، مرتبة حسب التاريخ.`,
                      `Sample dates for the current semester, in date order.`,
                    ),
                  }),
                  masarEl("p", {
                    className: "fs-small mt-1 text-ink-muted",
                    children: masarExamTimeZone(t),
                  }),
                ],
              }),
              (0, C.jsxs)(`div`, {
                className: `flex gap-2`,
                children: [
                  (0, C.jsxs)(`div`, {
                    className: `rounded-xl2 bg-primary-mist px-4 py-2 text-center`,
                    children: [
                      (0, C.jsx)(`p`, {
                        className: `fs-small text-ink-muted`,
                        children: t(`اختبارات قادمة`, `Upcoming exams`),
                      }),
                      (0, C.jsx)(`p`, {
                        className: `font-bold text-primary`,
                        children: i(upcoming.length),
                      }),
                    ],
                  }),
                  (0, C.jsxs)(`div`, {
                    className: `rounded-xl2 bg-warn-soft px-4 py-2 text-center`,
                    children: [
                      (0, C.jsx)(`p`, {
                        className: `fs-small text-ink-muted`,
                        children: t(`الأقرب`, `Next`),
                      }),
                      (0, C.jsx)(`p`, {
                        className: `font-bold text-warn-main`,
                        children: next ? o(next.date) : `—`,
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      (0, C.jsxs)(`div`, {
        className: `grid gap-4 lg:grid-cols-[1.5fr_1fr]`,
        children: [
          (0, C.jsx)(`div`, {
            className: `space-y-3`,
            children: [
              !next &&
                masarEl(C.Fragment, { children: masarEmptyExams(t) }, "empty"),
              ...l.map((a, o) => {
                let l = $.find((e) => e.id === a.courseId),
                  state = masarExamState(a, now),
                  d =
                    state === "today" ||
                    state === "active" ||
                    (state === "future" && masarDaysUntil(a.date, now) <= 3);
                return (0, C.jsxs)(
                  Du.div,
                  {
                    initial: { opacity: 0, y: 12 },
                    animate: { opacity: 1, y: 0 },
                    transition: { delay: o * 0.05, duration: 0.4 },
                    className: `card card-hover p-4`,
                    children: [
                      (0, C.jsxs)(`div`, {
                        className: `flex items-start gap-3`,
                        children: [
                          (0, C.jsxs)(`div`, {
                            className: `grid w-[66px] shrink-0 place-items-center rounded-xl2 py-2 ${d ? `bg-warn-soft text-warn-main` : `bg-primary-soft text-primary`}`,
                            children: [
                              (0, C.jsx)(`span`, {
                                className: `text-2xl font-bold leading-none`,
                                children: i(
                                  masarCalendarDay(a.date).getUTCDate(),
                                ),
                              }),
                              (0, C.jsx)(`span`, {
                                className: `fs-small font-semibold leading-tight`,
                                children: a.date.toLocaleDateString(
                                  r === `ar` ? `ar-EG` : `en-GB`,
                                  { month: `short`, timeZone: masarTimeZone },
                                ),
                              }),
                            ],
                          }),
                          (0, C.jsxs)(`div`, {
                            className: `min-w-0 flex-1`,
                            children: [
                              (0, C.jsxs)(`div`, {
                                className: `flex flex-wrap items-center gap-2`,
                                children: [
                                  (0, C.jsx)(`p`, {
                                    className: `font-bold text-ink-main`,
                                    children: n(a.title),
                                  }),
                                  (0, C.jsx)(`span`, {
                                    className: `pill ${d ? `bg-warn-soft text-warn-main` : `bg-primary-soft text-primary`}`,
                                    children: n(a.kind),
                                  }),
                                ],
                              }),
                              (0, C.jsxs)(`p`, {
                                className: `fs-small mt-1 text-ink-muted`,
                                children: [mxIso(l?.code), ` · `, l ? n(l.title) : ``],
                              }),
                              (0, C.jsxs)(`div`, {
                                className: `mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-ink-soft`,
                                children: [
                                  (0, C.jsxs)(`span`, {
                                    className: `fs-small flex items-center gap-1.5`,
                                    children: [
                                      (0, C.jsx)(dd, { size: 13 }),
                                      ` `,
                                      mxIso(s(a.date)),
                                    ],
                                  }),
                                  (0, C.jsxs)(`span`, {
                                    className: `fs-small flex items-center gap-1.5`,
                                    children: [
                                      (0, C.jsx)(zd, { size: 13 }),
                                      ` `,
                                      mxDuration(a.durationMinutes,"minute",t,i),
                                    ],
                                  }),
                                  (0, C.jsxs)(`span`, {
                                    className: `fs-small flex items-center gap-1.5`,
                                    children: [
                                      (0, C.jsx)(Od, { size: 13 }),
                                      ` `,
                                      n(a.room),
                                    ],
                                  }),
                                  (0, C.jsxs)(`span`, {
                                    className: `fs-small flex items-center gap-1.5`,
                                    children: [
                                      (0, C.jsx)(Md, { size: 13 }),
                                      ` `,
                                      i(a.weight),
                                      `%`,
                                    ],
                                  }),
                                ],
                              }),
                            ],
                          }),
                          (0, C.jsx)(`a`, {
                            href: l ? masarCoursePath(l.id) : undefined,
                            className: `hidden shrink-0 rounded-xl border border-line-main px-3 py-2 text-[0.8rem] font-semibold text-ink-soft transition hover:border-primary-light hover:text-primary sm:block`,
                            children: t(`المقرر`, `Course`),
                          }),
                        ],
                      }),
                      (0, C.jsxs)(`div`, {
                        className: `masar-exam-meta mt-3 flex items-center justify-between rounded-xl bg-primary-mist px-3 py-2`,
                        children: [
                          (0, C.jsx)(`span`, {
                            className: `fs-small font-semibold text-ink-soft`,
                            children: masarExamLabel(a, now, t, i),
                          }),
                          masarEl("a", {
                            className:
                              "masar-exam-mobile masar-touch rounded-xl border border-line-main bg-white px-3 py-2 text-[0.8rem] font-semibold text-ink-soft",
                            href: l ? masarCoursePath(l.id) : undefined,
                            children: t("المقرر", "Course"),
                          }),
                          (0, C.jsx)($u, {
                            size: 15,
                            className: d ? `text-warn-main` : `text-primary`,
                          }),
                        ],
                      }),
                      mx(MxExamInstructions,{exam:a}),
                    ],
                  },
                  a.id,
                );
              }),
            ],
          }),
          (0, C.jsxs)(`div`, {
            className: `space-y-4`,
            children: [
              (0, C.jsxs)(`div`, {
                className: `card bg-primary-deep p-5 text-white`,
                children: [
                  (0, C.jsx)(Yu, { size: 20, className: `opacity-90` }),
                  (0, C.jsx)(`h3`, {
                    className: `mt-2 font-bold`,
                    children: t(`خطة مراجعة ذكية`, `Smart revision plan`),
                  }),
                  (0, C.jsx)(`p`, {
                    className: `fs-small mt-1 text-white/80`,
                    children: t(
                      `قسّم المادة إلى 4 جلسات قصيرة بدل جلسة واحدة طويلة، وذاكر كل مادة في نفس توقيت اختبارها.`,
                      `Split each subject into four short sessions instead of one long one, and revise at the same time of day as the exam.`,
                    ),
                  }),
                  (0, C.jsx)(`p`, {
                    className: `fs-small mt-3 text-white/60`,
                    children: next
                      ? a(next.date)
                      : t(`لا توجد اختبارات قادمة`, `No upcoming exams`),
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
function Sf({ student: e, data }) {
  const { courses: $, history: Qd } = data;
  let { t, p: n } = ne(),
    r = T(),
    i = $.reduce((e, t) => e + t.credits, 0),
    possible = $.reduce((sum, c) => sum + c.grade.max, 0),
    a = possible
      ? Math.round(
          (100 * $.reduce((sum, c) => sum + c.grade.total, 0)) / possible,
        )
      : null;
  return (0, C.jsxs)(`div`, {
    className: `space-y-5`,
    children: [
      (0, C.jsxs)(`div`, {
        className: `grid gap-3 sm:grid-cols-2 xl:grid-cols-4`,
        children: [
          (0, C.jsxs)(`div`, {
            className: `card bg-gradient-primary p-4 text-white`,
            children: [
              (0, C.jsx)(yd, { size: 20, className: `opacity-90` }),
              (0, C.jsx)(`p`, {
                className: `fs-stat mt-2 font-bold`,
                children: mxIso(e.gpa.toFixed(2)),
              }),
              (0, C.jsx)(`p`, {
                className: `fs-small text-white/80`,
                children: t(
                  `المعدل التراكمي من 4.00`,
                  `Cumulative GPA out of 4.00`,
                ),
              }),
            ],
          }),
          (0, C.jsxs)(`div`, {
            className: `card p-4`,
            children: [
              (0, C.jsx)(Yu, { size: 20, className: `text-primary` }),
              (0, C.jsx)(`p`, {
                className: `fs-stat mt-2 font-bold text-ink-main`,
                children: r(e.creditsDone),
              }),
              (0, C.jsx)(`p`, {
                className: `fs-small text-ink-muted`,
                children: t(`ساعة معتمدة منجزة`, `Credit hours earned`),
              }),
            ],
          }),
          (0, C.jsxs)(`div`, {
            className: `card p-4`,
            children: [
              (0, C.jsx)(Vd, { size: 20, className: `text-accent-main` }),
              (0, C.jsxs)(`p`, {
                className: `fs-stat mt-2 font-bold text-ink-main`,
                children: a === null ? `—` : [r(a), `%`],
              }),
              (0, C.jsx)(`p`, {
                className: `fs-small text-ink-muted`,
                children: t(
                  `النسبة من النقاط المقيّمة`,
                  `Share of assessed points`,
                ),
              }),
            ],
          }),
          (0, C.jsxs)(`div`, {
            className: `card p-4`,
            children: [
              (0, C.jsx)(X, { size: 20, className: `text-warn-main` }),
              (0, C.jsx)(`p`, {
                className: `fs-stat mt-2 font-bold text-ink-main`,
                children: r(i),
              }),
              (0, C.jsx)(`p`, {
                className: `fs-small text-ink-muted`,
                children: t(`ساعة مسجّلة هذا الفصل`, `Credits this semester`),
              }),
            ],
          }),
        ],
      }),
      (0, C.jsxs)(`div`, {
        className: `card overflow-hidden`,
        children: [
          (0, C.jsx)(`div`, {
            className: `p-4 pb-0 sm:p-5 sm:pb-0`,
            children: (0, C.jsx)(hf, {
              title: t(`درجات الفصل الحالي`, `Current semester grades`),
            }),
          }),
          masarEl(MasarGradeList, { courses: $ }),
        ],
      }),
      (0, C.jsxs)(`div`, {
        className: `grid gap-4 lg:grid-cols-[1.4fr_1fr]`,
        children: [
          (0, C.jsxs)(`div`, {
            className: `card overflow-hidden`,
            children: [
              (0, C.jsx)(`div`, {
                className: `p-4 pb-0 sm:p-5 sm:pb-0`,
                children: (0, C.jsx)(hf, {
                  title: t(`فصول سابقة`, `Previous semesters`),
                }),
              }),
              masarEl(MasarGradeList, { courses: Qd, history: true }),
            ],
          }),
          (0, C.jsxs)(`div`, {
            className: `card p-4 sm:p-5`,
            children: [
              (0, C.jsx)(hf, {
                title: t(
                  `النقاط في التقييمات الحالية`,
                  `Points on current assessments`,
                ),
              }),
              (0, C.jsx)(`ul`, {
                className: `space-y-3`,
                children: $.map((e) =>
                  (0, C.jsxs)(
                    `li`,
                    {
                      children: [
                        (0, C.jsxs)(`div`, {
                          className: `flex items-center justify-between gap-2`,
                          children: [
                            (0, C.jsx)(`span`, {
                              className: `fs-small truncate font-semibold text-ink-soft`,
                              children: mxIso(e.code),
                            }),
                            (0, C.jsxs)(`span`, {
                              className: `fs-small font-bold text-ink-main`,
                              children: masarPair(
                                r,
                                e.grade.total,
                                e.grade.max,
                              ),
                            }),
                          ],
                        }),
                        (0, C.jsx)(`div`, {
                          className: `mt-1`,
                          children: (0, C.jsx)(pf, {
                            value: e.grade.max
                              ? (e.grade.total / e.grade.max) * 100
                              : 0,
                            tone:
                              e.grade.max && e.grade.total / e.grade.max >= 0.8
                                ? `accent`
                                : `primary`,
                          }),
                        }),
                      ],
                    },
                    e.id,
                  ),
                ),
              }),
              (0, C.jsxs)(`div`, {
                className: `mt-4 rounded-xl2 bg-primary-mist p-3`,
                children: [
                  (0, C.jsx)(`p`, {
                    className: `fs-small text-ink-muted`,
                    children: t(`ساعات منجزة من الخطة`, `Plan progress`),
                  }),
                  (0, C.jsxs)(`p`, {
                    className: `mt-0.5 font-bold text-ink-main`,
                    children: [r(e.creditsDone), ` / `, r(e.creditsTotal)],
                  }),
                  (0, C.jsx)(`div`, {
                    className: `mt-2`,
                    children: (0, C.jsx)(pf, {
                      value: (e.creditsDone / e.creditsTotal) * 100,
                      tone: `accent`,
                    }),
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
var Cf = [
    { ar: `الأحد`, en: `Sunday` },
    { ar: `الاثنين`, en: `Monday` },
    { ar: `الثلاثاء`, en: `Tuesday` },
    { ar: `الأربعاء`, en: `Wednesday` },
    { ar: `الخميس`, en: `Thursday` },
    { ar: `الجمعة`, en: `Friday` },
    { ar: `السبت`, en: `Saturday` },
  ],
  wf = [
    `border-primary-light bg-primary-soft text-primary-deep`,
    `border-accent-soft bg-accent-soft text-accent-deep`,
    `border-[#E7DFFF] bg-[#F3EFFF] text-[#5B3DBB]`,
    `border-warn-soft bg-warn-soft text-[#8A5A00]`,
    `border-[#FFE1E8] bg-[#FFF1F4] text-[#B02A46]`,
    `border-[#DCEEFF] bg-[#EFF7FF] text-[#0B5B92]`,
  ];
function Tf({ data, now }) {
  const { courses: $, schedule: nf } = data;
  let { t, p: n } = ne(),
    r = T(),
    i = masarCalendarDay(now).getUTCDay(),
    a = [0, 1, 2, 3, 4],
    o = Object.values(nf)
      .flat()
      .reduce((e, t) => {
        let [n, r] = t.time.split(`:`).map(Number),
          [i, a] = t.end.split(`:`).map(Number);
        return e + (i * 60 + a - (n * 60 + r));
      }, 0);
  return (0, C.jsxs)(`div`, {
    className: `space-y-5`,
    children: [
      (0, C.jsxs)(`div`, {
        className: `card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5`,
        children: [
          (0, C.jsxs)(`div`, {
            children: [
              (0, C.jsx)(`h2`, {
                className: `fs-heading font-bold text-ink-main`,
                children: t(`الجدول الدراسي`, `Weekly timetable`),
              }),
              (0, C.jsx)(`p`, {
                className: `fs-small mt-1 text-ink-muted`,
                children: n(Zd),
              }),
            ],
          }),
          (0, C.jsxs)(`div`, {
            className: `flex items-center gap-2 rounded-xl2 bg-primary-mist px-3 py-2`,
            children: [
              (0, C.jsx)($u, { size: 17, className: `text-primary` }),
              (0, C.jsxs)(`span`, {
                className: `fs-small font-semibold text-primary-deep`,
                children: [
                  t(`اليوم`, `Today`),
                  `: `,
                  n(Cf[i]),
                  ` · `,
                  masarExamTimeZone(t),
                ],
              }),
            ],
          }),
        ],
      }),
      (0, C.jsx)(`div`, {
        className: `hidden gap-3 lg:grid lg:grid-cols-5`,
        children: a.map((r) => {
          let a = nf[r] ?? [],
            o = r === i;
          return (0, C.jsxs)(
            `div`,
            {
              className: `rounded-xl2 border p-3 ${o ? `border-primary-light bg-primary-mist` : `border-line-main bg-white`}`,
              children: [
                (0, C.jsxs)(`div`, {
                  className: `mb-3 flex items-center justify-between`,
                  children: [
                    (0, C.jsx)(`p`, {
                      className: `font-bold ${o ? `text-primary` : `text-ink-main`}`,
                      children: n(Cf[r]),
                    }),
                    o &&
                      (0, C.jsx)(`span`, {
                        className: `pill bg-primary text-white`,
                        children: t(`اليوم`, `today`),
                      }),
                  ],
                }),
                (0, C.jsxs)(`div`, {
                  className: `space-y-2.5`,
                  children: [
                    a.length === 0 &&
                      (0, C.jsx)(`p`, {
                        className: `fs-small py-6 text-center text-ink-faint`,
                        children: t(`لا محاضرات`, `No classes`),
                      }),
                    a.map((t, r) => {
                      let i = $.find((e) => e.id === t.courseId);
                      if (!i) return null;
                      let a = wf[$.indexOf(i) % wf.length];
                      return (0, C.jsxs)(
                        `a`,
                        {
                          href: masarCoursePath(i.id),
                          className: `block w-full rounded-xl border p-2.5 text-start transition hover:-translate-y-0.5 ${a}`,
                          style: { animationDelay: `${r * 40}ms` },
                          children: [
                            (0, C.jsxs)(`p`, {
                              className: `fs-small font-bold opacity-80`,
                              children: mxIso(t.time+" – "+t.end),
                            }),
                            (0, C.jsx)(`p`, {
                              className: `mt-1 text-[0.84rem] font-bold leading-snug text-ink-main`,
                              children: n(i.title),
                            }),
                            (0, C.jsxs)(`p`, {
                              className: `fs-small mt-1 flex items-center gap-1 text-ink-muted`,
                              children: [
                                (0, C.jsx)(Od, { size: 11 }),
                                ` `,
                                n(t.room),
                              ],
                            }),
                            (0, C.jsx)(`p`, {
                              className: `fs-small mt-0.5`,
                              children: n(t.kind),
                            }),
                          ],
                        },
                        `${t.courseId}-${t.time}`,
                      );
                    }),
                  ],
                }),
              ],
            },
            r,
          );
        }),
      }),
      (0, C.jsx)(`div`, {
        className: `space-y-3 lg:hidden`,
        children: a.map((r) => {
          let a = nf[r] ?? [],
            o = r === i;
          return (0, C.jsxs)(
            `div`,
            {
              className: `card p-3.5 ${o ? `border-primary-light` : ``}`,
              children: [
                (0, C.jsxs)(`div`, {
                  className: `mb-2 flex items-center justify-between`,
                  children: [
                    (0, C.jsx)(`p`, {
                      className: `font-bold text-ink-main`,
                      children: n(Cf[r]),
                    }),
                    o &&
                      (0, C.jsx)(`span`, {
                        className: `pill bg-primary text-white`,
                        children: t(`اليوم`, `today`),
                      }),
                  ],
                }),
                a.length === 0
                  ? (0, C.jsx)(`p`, {
                      className: `fs-small py-2 text-ink-faint`,
                      children: t(
                        `لا محاضرات في هذا اليوم`,
                        `No classes on this day`,
                      ),
                    })
                  : (0, C.jsx)(`ul`, {
                      className: `space-y-2`,
                      children: a.map((t) => {
                        let r = $.find((e) => e.id === t.courseId);
                        return r
                          ? (0, C.jsx)(
                              `li`,
                              {
                                children: (0, C.jsxs)(`a`, {
                                  href: masarCoursePath(r.id),
                                  className: `flex w-full items-center gap-3 rounded-xl border border-line-main bg-white p-2.5 text-start`,
                                  children: [
                                    (0, C.jsxs)(`span`, {
                                      className: `flex w-[62px] shrink-0 flex-col items-center rounded-lg bg-primary-soft py-1 text-primary`,
                                      children: [
                                        (0, C.jsx)(`span`, {
                                          className: `text-[0.78rem] font-bold leading-tight`,
                                          children: mxIso(t.time),
                                        }),
                                        (0, C.jsx)(`span`, {
                                          className: `text-[0.62rem] leading-tight opacity-80`,
                                          children: mxIso(t.end),
                                        }),
                                      ],
                                    }),
                                    (0, C.jsxs)(`span`, {
                                      className: `min-w-0 flex-1`,
                                      children: [
                                        (0, C.jsx)(`span`, {
                                          className: `block truncate text-[0.9rem] font-semibold text-ink-main`,
                                          children: n(r.title),
                                        }),
                                        (0, C.jsxs)(`span`, {
                                          className: `fs-small flex items-center gap-2 text-ink-muted`,
                                          children: [
                                            (0, C.jsx)(Od, { size: 11 }),
                                            ` `,
                                            n(t.room),
                                            ` · `,
                                            n(t.kind),
                                          ],
                                        }),
                                      ],
                                    }),
                                  ],
                                }),
                              },
                              `${t.courseId}-${t.time}`,
                            )
                          : null;
                      }),
                    }),
              ],
            },
            r,
          );
        }),
      }),
      (0, C.jsxs)(`div`, {
        className: `card p-4 sm:p-5`,
        children: [
          (0, C.jsxs)(`div`, {
            className: `mb-3 flex items-center gap-2`,
            children: [
              (0, C.jsx)(dd, { size: 17, className: `text-primary` }),
              (0, C.jsx)(`h3`, {
                className: `font-bold text-ink-main`,
                children: t(`ملخص الأسبوع`, `Week summary`),
              }),
            ],
          }),
          (0, C.jsx)(`div`, {
            className: `grid grid-cols-2 gap-3 sm:grid-cols-4`,
            children: [
              {
                ar: `محاضرات`,
                en: `Lectures`,
                value: Object.values(nf)
                  .flat()
                  .filter((e) => e.kind.en === `Lecture`).length,
              },
              {
                ar: `معامل`,
                en: `Labs`,
                value: Object.values(nf)
                  .flat()
                  .filter((e) => e.kind.en === `Lab`).length,
              },
              {
                ar: `تمارين`,
                en: `Tutorials`,
                value: Object.values(nf)
                  .flat()
                  .filter((e) => e.kind.en === `Tutorial`).length,
              },
              {
                ar: `ساعات أسبوعية`,
                en: `Weekly hours`,
                value: Math.round(o / 60),
              },
            ].map((e) =>
              (0, C.jsxs)(
                `div`,
                {
                  className: `rounded-xl2 bg-primary-mist p-3`,
                  children: [
                    (0, C.jsx)(`p`, {
                      className: `fs-stat font-bold text-ink-main`,
                      children: r(e.value),
                    }),
                    (0, C.jsx)(`p`, {
                      className: `fs-small text-ink-muted`,
                      children: t(e.ar, e.en),
                    }),
                  ],
                },
                e.en,
              ),
            ),
          }),
        ],
      }),
    ],
  });
}
function Ef({ student: e, onLogout: t, onReset, volatile }) {
  let { t: n, p: r, lang: i, toggleLang: a } = ne(),
    o = T(),
    d = [
      { icon: Gd, label: n(`الاسم`, `Full name`), value: r(e.name) },
      { icon: Fd, label: n(`الرقم الجامعي`, `Student ID`), value: e.studentNo },
      { icon: yd, label: n(`التخصص`, `Major`), value: r(e.major) },
      { icon: Yu, label: n(`المستوى`, `Level`), value: r(e.level) },
      {
        icon: Ed,
        label: n(`البريد الجامعي`, `University email`),
        value: e.email,
      },
      {
        icon: Gd,
        label: n(`المرشد الأكاديمي`, `Academic advisor`),
        value: r(e.advisor),
      },
    ];
  return (0, C.jsxs)(`div`, {
    className: `space-y-5`,
    children: [
      (0, C.jsxs)(`div`, {
        className: `card overflow-hidden`,
        children: [
          (0, C.jsx)(`div`, { className: `h-24 bg-gradient-primary` }),
          (0, C.jsxs)(`div`, {
            className: `-mt-10 px-4 pb-4 sm:px-6 sm:pb-6`,
            children: [
              (0, C.jsxs)(`div`, {
                className: `flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between`,
                children: [
                  (0, C.jsxs)(`div`, {
                    className: `flex items-end gap-3`,
                    children: [
                      (0, C.jsx)(`span`, {
                        className: `grid h-20 w-20 shrink-0 place-items-center rounded-xl3 border-4 border-white bg-primary-soft text-xl font-bold text-primary shadow-soft`,
                        children: r(e.initials),
                      }),
                      (0, C.jsxs)(`div`, {
                        className: `pb-1`,
                        children: [
                          (0, C.jsx)(`h2`, {
                            className: `fs-heading font-bold text-ink-main`,
                            children: r(e.name),
                          }),
                          (0, C.jsxs)(`p`, {
                            className: `fs-small text-ink-muted`,
                            children: [r(e.major), ` · `, r(e.level)],
                          }),
                        ],
                      }),
                    ],
                  }),
                  (0, C.jsx)(`span`, {
                    className: `pill bg-accent-soft text-accent-deep`,
                    children: n(`طالب منتظم`, `Active student`),
                  }),
                ],
              }),
              (0, C.jsxs)(`div`, {
                className: `mt-4 grid grid-cols-3 gap-2`,
                children: [
                  (0, C.jsxs)(`div`, {
                    className: `rounded-xl2 bg-primary-mist p-3 text-center`,
                    children: [
                      (0, C.jsx)(`p`, {
                        className: `font-bold text-ink-main`,
                        children: mxIso(o(e.gpa,2)),
                      }),
                      (0, C.jsx)(`p`, {
                        className: `fs-small text-ink-muted`,
                        children: `GPA`,
                      }),
                    ],
                  }),
                  (0, C.jsxs)(`div`, {
                    className: `rounded-xl2 bg-primary-mist p-3 text-center`,
                    children: [
                      (0, C.jsx)(`p`, {
                        className: `font-bold text-ink-main`,
                        children: o(e.creditsDone),
                      }),
                      (0, C.jsx)(`p`, {
                        className: `fs-small text-ink-muted`,
                        children: n(`ساعة منجزة`, `credits`),
                      }),
                    ],
                  }),
                  (0, C.jsxs)(`div`, {
                    className: `rounded-xl2 bg-primary-mist p-3 text-center`,
                    children: [
                      (0, C.jsx)(`p`, {
                        className: `font-bold text-ink-main`,
                        children: o(e.creditsTotal),
                      }),
                      (0, C.jsx)(`p`, {
                        className: `fs-small text-ink-muted`,
                        children: n(`إجمالي الخطة`, `plan total`),
                      }),
                    ],
                  }),
                ],
              }),
              (0, C.jsxs)(`div`, {
                className: `mt-3`,
                children: [
                  (0, C.jsxs)(`div`, {
                    className: `mb-1 flex items-center justify-between`,
                    children: [
                      mx("a",{href:"#/grades/plan",className:"masar-item-link fs-small font-semibold text-primary"},n("تقدم الخطة الدراسية","Study plan progress")),
                      (0, C.jsxs)(`span`, {
                        className: `fs-small font-bold text-primary`,
                        children: [
                          o(Math.round((e.creditsDone / e.creditsTotal) * 100)),
                          `%`,
                        ],
                      }),
                    ],
                  }),
                  (0, C.jsx)(pf, {
                    value: (e.creditsDone / e.creditsTotal) * 100,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      (0, C.jsxs)(`div`, {
        className: `grid gap-4 lg:grid-cols-[1.3fr_1fr]`,
        children: [
          (0, C.jsxs)(`div`, {
            className: `card p-4 sm:p-5`,
            children: [
              (0, C.jsx)(hf, {
                title: n(`البيانات الأكاديمية`, `Academic details`),
              }),
              (0, C.jsx)(`ul`, {
                className: `divide-y divide-line-soft`,
                children: d.map((e) =>
                  (0, C.jsxs)(
                    `li`,
                    {
                      className: `flex items-center gap-3 py-2.5`,
                      children: [
                        (0, C.jsx)(`span`, {
                          className: `grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary`,
                          children: (0, C.jsx)(e.icon, {
                            size: 16,
                            strokeWidth: 1.9,
                          }),
                        }),
                        (0, C.jsxs)(`span`, {
                          className: `min-w-0 flex-1`,
                          children: [
                            (0, C.jsx)(`span`, {
                              className: `fs-small block text-ink-muted`,
                              children: e.label,
                            }),
                            (0, C.jsx)(`span`, {
                              className: `block masar-title-wrap font-semibold text-ink-main`,
                              children: e.value,
                            }),
                          ],
                        }),
                      ],
                    },
                    e.label,
                  ),
                ),
              }),
            ],
          }),
          (0, C.jsxs)(`div`, {
            className: `space-y-4`,
            children: [
              (0, C.jsxs)(`div`, {
                className: `card p-4 sm:p-5`,
                children: [
                  (0, C.jsx)(hf, { title: n(`التفضيلات`, `Preferences`) }),
                  (0, C.jsxs)(`button`, {
                    onClick: a,
                    className: `flex w-full items-center justify-between gap-3 rounded-xl2 border border-line-main p-3 text-start transition hover:border-primary-light`,
                    children: [
                      (0, C.jsxs)(`span`, {
                        className: `flex items-center gap-2`,
                        children: [
                          (0, C.jsx)(_d, {
                            size: 17,
                            className: `text-primary`,
                          }),
                          (0, C.jsxs)(`span`, {
                            children: [
                              (0, C.jsx)(`span`, {
                                className: `block font-semibold text-ink-main`,
                                children: n(
                                  `لغة الواجهة`,
                                  `Interface language`,
                                ),
                              }),
                              (0, C.jsx)(`span`, {
                                className: `fs-small text-ink-muted`,
                                children: i === `ar` ? `العربية` : `English`,
                              }),
                            ],
                          }),
                        ],
                      }),
                      (0, C.jsx)(`span`, {
                        className: `pill bg-primary-soft text-primary`,
                        children: i === `ar` ? `تبديل إلى EN` : `Switch to ع`,
                      }),
                    ],
                  }),
                ],
              }),
              mx(MxDemoData,{onReset,volatile}),
              (0, C.jsxs)(`div`, {
                className: `card p-4 sm:p-5`,
                children: [
                  (0, C.jsx)(`p`, {
                    className: `fs-small text-ink-muted`,
                    children: n(`الفصل الحالي`, `Current semester`),
                  }),
                  (0, C.jsx)(`p`, {
                    className: `mt-1 font-semibold text-ink-main`,
                    children: r(Zd),
                  }),
                  (0, C.jsxs)(`button`, {
                    className: `btn-ghost mt-4 w-full`,
                    onClick: t,
                    children: [
                      (0, C.jsx)(wd, { size: 17, className: `rtl:rotate-180` }),
                      n(`تسجيل الخروج`, `Sign out`),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
// Demo-only records. Never use these profiles or local storage as authentication.
const masarEl = C.jsx,
  masarEls = C.jsxs;
const masarTimeZone = "Asia/Riyadh";
const masarDay = new Intl.DateTimeFormat("en-GB", {
  timeZone: masarTimeZone,
  year: "numeric",
  month: "numeric",
  day: "numeric",
});
const masarHour = new Intl.DateTimeFormat("en-GB", {
  timeZone: masarTimeZone,
  hour: "numeric",
  hourCycle: "h23",
});
function masarCalendarDay(date) {
  const fields = Object.fromEntries(
    masarDay
      .formatToParts(date)
      .map(({ type, value }) => [type, Number(value)]),
  );
  return new Date(Date.UTC(fields.year, fields.month - 1, fields.day));
}
function masarDaysUntil(date, now) {
  return (masarCalendarDay(date) - masarCalendarDay(now)) / 864e5;
}
function masarExamState(exam, now) {
  if (+now >= +exam.date + exam.durationMinutes * 60000) return "ended";
  if (+now >= +exam.date) return "active";
  return masarDaysUntil(exam.date, now) === 0 ? "today" : "future";
}
function masarExamLabel(exam, now, t, number) {
  switch (masarExamState(exam, now)) {
    case "ended":
      return t("انتهى الاختبار", "Exam ended");
    case "active":
      return t("الاختبار جارٍ", "Exam in progress");
    case "today":
      return t("اليوم", "Today");
    default: return t("قادم · بعد ","Upcoming · in ")+mxDuration(masarDaysUntil(exam.date,now),"day",t,number);
  }
}
function masarUpcoming(exams, now) {
  return exams.filter((exam) => +exam.date > +now);
}
function masarEmptyExams(t) {
  return masarEl("p", {
    className:
      "fs-small rounded-xl2 border border-dashed border-line-main bg-primary-mist p-3 text-ink-muted",
    children: t("لا توجد اختبارات قادمة", "No upcoming exams"),
  });
}
function masarExamTimeZone(t) {
  return t(
    "بتوقيت الجامعة (الرياض · UTC+3)",
    "University time (Riyadh · UTC+3)",
  );
}
const masarQuiz = {
  cs201: {
    question: [
      "ما التعقيد الزمني للمرور مرة واحدة على قائمة فيها n عناصر؟",
      "What is the time complexity of a single pass over a list of n items?",
    ],
    options: ["O(1)", "O(n)", "O(n²)"],
    correct: 1,
    explanation: [
      "المرور مرة واحدة يزور كل عنصر مرة، لذلك يزداد العمل خطيًا مع عدد العناصر.",
      "One pass visits each item once, so the work grows linearly with the number of items.",
    ],
  },
};
function MasarPractice({ lesson, course, onComplete }) {
  const { t } = ne();
  const [notes, setNotes] = b.useState("");
  const [file, setFile] = b.useState(null);
  const [answer, setAnswer] = b.useState(null);
  const [message, setMessage] = b.useState("");
  const fileId = b.useId(), notesId = b.useId();
  const quiz = lesson.type === "quiz" ? masarQuiz[course.id] : null;
  const result = message === "correct" || message === "simulated";
  return masarEls("form", {
    className: "space-y-3",
    onSubmit: (event) => {
      event.preventDefault();
      if (quiz) {
        if (answer === null) return setMessage("choose");
        if (answer !== quiz.correct) return setMessage("try");
        setMessage("correct");
      } else {
        if (!file && !notes.trim()) return setMessage("empty");
        if (
          file &&
          (!/\.pdf$/i.test(file.name) ||
            !file.size ||
            (file.type && file.type !== "application/pdf"))
        )
          return setMessage("file");
        setMessage("simulated");
      }
      onComplete(lesson.id);
    },
    children: [
      masarEls("div", {
        className:
          "rounded-xl2 border border-dashed border-line-main bg-primary-mist p-4",
        children: [
          masarEl("p", {
            className: "font-semibold text-ink-main",
            children: quiz
              ? t("اختبار تدريبي", "Practice quiz")
              : t("محاكاة تسليم الواجب", "Assignment submission simulation"),
          }),
          masarEl("p", {
            className: "fs-small mt-1 text-ink-muted",
            children: quiz
              ? t(
                  "أجب للتدريب. لا تُرسل إجابتك ولا تُحتسب في الدرجات.",
                  "Practice only. Your answer is not sent or counted toward grades.",
                )
              : t(
                  "اختر ملف PDF تجريبيًا أو اكتب ملاحظة. لن يُرسل أو يُحفظ الملف أو نص الملاحظة. التقدّم محلي على هذا المتصفح.",
                  "Choose a sample PDF or enter a note. The file and note are not sent or saved. Progress stays in this browser.",
                ),
          }),
          quiz
            ? masarEls("fieldset", {
                className: "mt-3 space-y-2",
                children: [
                  masarEl("legend", {
                    className: "font-semibold text-ink-main",
                    children: t(...quiz.question),
                  }),
                  ...quiz.options.map((option, index) =>
                    masarEls(
                      "label",
                      {
                        className:
                          "flex cursor-pointer items-center gap-2 rounded-xl border border-line-main bg-white px-3 py-2",
                        children: [
                          masarEl("input", {
                            type: "radio",
                            name: "masar-practice-answer",
                            checked: answer === index,
                            onChange: () => {
                              setAnswer(index);
                              setMessage("");
                            },
                          }),
                          masarEl("bdi", { dir: "ltr", children: option }),
                        ],
                      },
                      index,
                    ),
                  ),
                ],
              })
            : masarEls(C.Fragment, {
                children: [
                  masarEls("div", {className:"mt-3 text-ink-soft", children:[
                    masarEl("label",{htmlFor:fileId,className:"fs-small font-semibold",children:t("ملف PDF تجريبي","Sample PDF file")}),
                    masarEls("span",{className:"masar-file-native fs-small mt-1",children:[
                      masarEl("span",{className:"masar-file-button","aria-hidden":true,children:t("اختر ملفًا","Choose file")}),
                      masarEl("bdi",{"aria-hidden":true,children:file?.name || t("لم يتم اختيار ملف","No file chosen")}),
                      masarEl("input",{id:fileId,type:"file",accept:".pdf,application/pdf",className:"masar-file-overlay",
                        onChange:(event)=>{setFile(event.target.files?.[0] ?? null);setMessage("");}}),
                    ]}),
                  ]}),
                  file &&
                    masarEl("button", {
                      type: "button",
                      className: "fs-small font-semibold text-primary",
                      onClick: (event) => {
                        event.currentTarget.parentElement.querySelector(
                          "input[type=file]",
                        ).value = "";
                        setFile(null);
                        setMessage("");
                      },
                      children: t("أزل الملف", "Remove file"),
                    }),
                  masarEls("label", {
                    className: "mt-3 block text-ink-soft",
                    htmlFor: notesId,
                    children: [
                      masarEl("span", {
                        className: "fs-small font-semibold",
                        children: t("ملاحظة تجريبية", "Sample note"),
                      }),
                      masarEl("textarea", {
                        id: notesId,
                        rows: 3,
                        value: notes,
                        onChange: (event) => {
                          setNotes(event.target.value);
                          setMessage("");
                        },
                        className:
                          "mt-1 w-full resize-none rounded-xl border border-line-main bg-white p-3 text-[0.9rem] outline-none transition focus:border-primary-light",
                      }),
                    ],
                  }),
                ],
              }),
        ],
      }),
      masarEl("button", {
        type: "submit",
        className: "btn-primary w-full",
        children: quiz
          ? t("تحقق من الإجابة", "Check answer")
          : t("جرّب التسليم", "Simulate submission"),
      }),
      masarEl("div", {
        role: "status",
        "aria-live": "polite",
        children: message
          ? masarEl("p", {
              className: `fs-small font-semibold rounded-xl2 p-3 ${result ? "bg-accent-soft text-accent-deep" : "bg-warn-soft text-ink-main"}`,
              children: {
                choose: t("اختر إجابة أولًا.", "Choose an answer first."),
                try: t(
                  "الإجابة غير صحيحة. جرّب مرة أخرى.",
                  "That is not correct. Try again.",
                ),
                empty: t(
                  "أضف ملف PDF أو اكتب ملاحظة قبل المحاكاة.",
                  "Add a PDF or write a note before simulating submission.",
                ),
                file: t(
                  "اختر ملف PDF غير فارغ، أو أزل الملف واكتب ملاحظة.",
                  "Choose a non-empty PDF, or remove the file and enter a note.",
                ),
                correct: quiz ? t(...quiz.explanation) : "",
                simulated: t(
                  "اكتملت المحاكاة. لم يُرسل أي ملف أو ملاحظة.",
                  "Simulation complete. No file or note was sent.",
                ),
              }[message],
            })
          : null,
      }),
    ],
  });
}

function MasarGradeList({ courses, history = false }) {
  const { t, p } = ne(),
    number = T();
  const header = history
    ? [
        [`المقرر`, `Course`],
        [`الساعات`, `Credits`],
        [`الدرجة`, `Score`],
        [`التقدير`, `Grade`],
      ]
    : [
        [`المقرر`, `Course`],
        [`الساعات`, `Credits`],
        ...masarGradeFields,
        [`المجموع`, `Total`],
        [`التقدير`, `Grade`],
      ];
  const rows = courses.map((course) => {
    const score = history
      ? masarPair(number, course.total, 100)
      : masarPair(number, course.grade.total, course.grade.max);
    const letter = history ? course.letter : course.grade.letter;
    const title = masarEls(C.Fragment, {
      children: [
        masarEl("span", {
          className: "masar-grade-title block font-semibold text-ink-main",
          children: p(course.title),
        }),
        masarEl("bdi", {
          dir: "ltr",
          className: "fs-small text-ink-muted",
          children: course.code,
        }),
      ],
    });
    const grade = masarEl(gf, { letter });
    const cells = [
      number(course.credits),
      ...(history
        ? []
        : course.grade.parts.map((part) => masarPartText(part, t, number))),
      score,
      grade,
    ];
    return { key: course.id ?? course.code, title, score, grade, cells };
  });
  return masarEls(C.Fragment, {
    children: [
      masarEl("div", {
        className: `masar-grade-table ${history ? "masar-grade-table-history" : ""} overflow-x-auto px-4 pb-4 sm:px-5 sm:pb-5`,
        children: masarEls("table", {
          className: "table-shell",
          children: [
            masarEl("thead", {
              children: masarEl("tr", {
                children: header.map(([ar, en]) =>
                  masarEl("th", { scope: "col", children: t(ar, en) }, en),
                ),
              }),
            }),
            masarEl("tbody", {
              children: rows.map((row) =>
                masarEls(
                  "tr",
                  {
                    children: [
                      masarEl("td", { children: row.title }),
                      ...row.cells.map((child, i) =>
                        masarEl(
                          "td",
                          {
                            className:
                              i === row.cells.length - 2
                                ? "font-bold text-ink-main"
                                : undefined,
                            children: child,
                          },
                          i,
                        ),
                      ),
                    ],
                  },
                  row.key,
                ),
              ),
            }),
          ],
        }),
      }),
      masarEl("div", {
        className: `masar-grade-cards ${history ? "masar-grade-cards-history" : ""} px-4 pb-4 sm:px-5 sm:pb-5`,
        children: rows.map((row) =>
          masarEls(
            "details",
            {
              className: "masar-grade-card rounded-xl2 border border-line-main",
              children: [
                masarEls("summary", {
                  className: "masar-grade-summary bg-primary-mist",
                  children: [
                    masarEl("span", {
                      className: "masar-grade-header",
                      children: row.title,
                    }),
                    masarEls("span", {
                      className: "masar-grade-status",
                      children: [
                        masarEl("strong", {
                          className: "text-primary",
                          children: row.score,
                        }),
                        row.grade,
                      ],
                    }),
                    masarEl("span", {
                      className: "masar-grade-arrow",
                      "aria-hidden": true,
                      children: "▾",
                    }),
                  ],
                }),
                masarEl("dl", {
                  className: "masar-grade-details",
                  children: row.cells
                    .slice(0, -2)
                    .map((child, i) =>
                      masarEls(
                        "div",
                        {
                          children: [
                            masarEl("dt", {
                              className: "text-ink-muted",
                              children: t(...header[i + 1]),
                            }),
                            masarEl("dd", {
                              className: "font-semibold text-ink-main",
                              children: child,
                            }),
                          ],
                        },
                        i,
                      ),
                    ),
                }),
              ],
            },
            row.key,
          ),
        ),
      }),
    ],
  });
}

/* 07-11: real embedded materials, distinct lessons, native dialogs and file-safe routing. */

const masarLessonDescription = {
  cs201: [masarAsset.video.l1.desc,
    ["اقرأ كيف تعمل العقد، ثم جرّب تتبّع عمليات المكدّس.", "Learn how nodes link together, then trace a series of stack operations."],
    masarAsset.video.l3.desc,
    ["اختبر قدرتك على حساب تكلفة المرور الواحد.", "Check whether you can identify the cost of a single pass."]],
  math210: [
    ["اختر المتغيّر البديل لتبسيط تكامل دالة مركّبة.", "Choose a substitution to simplify the integral of a composite function."],
    ["تعرّف إلى قاعدة التكامل بالأجزاء واختيار العامل الذي تشتقّه.", "Review the integration-by-parts rule and choose which factor to differentiate."],
    ["حدّد النسبة المشتركة ومتى يكون للمتسلسلة الهندسية مجموع نهائي.", "Identify the common ratio and when a geometric series has a finite sum."],
    ["نموذج واجب للتدرّب على اختيار طريقة التكامل.", "A model assignment for choosing an integration technique."]],
  phys102: [
    ["اربط اتجاه القوة الكهربائية بإشارة الشحنتين والمسافة بينهما.", "Relate the direction of electric force to charge signs and separation."],
    ["قارن التيار والجهد والمقاومة المكافئة في التوالي والتوازي.", "Compare current, voltage and equivalent resistance in series and parallel."],
    ["قِس الجهد والتيار واستخرج المقاومة من ميل المنحنى.", "Measure voltage and current and find resistance from the graph’s slope."],
    ["راجع قوانين الدوائر والمجالات قبل الاختبار النهائي.", "Review circuit and field laws before the final exam."]],
  chem101: [
    ["تتبّع اتجاه تغيّر نصف القطر الذري عبر الدورة والمجموعة.", "Trace how atomic radius changes across a period and down a group."],
    ["ارسم بنية لويس لتوضيح مشاركة الإلكترونات في الرابطة.", "Use a Lewis structure to show how bonds share electrons."],
    ["وازن أعداد الذرات بتغيير المعاملات دون تغيير صيغة المركّب.", "Balance the atom counts by changing coefficients, not chemical formulas."]],
  eng203: [
    ["اربط الأطروحة بفقرات تستند إلى أدلة وخاتمة تعود إلى السؤال.", "Connect the thesis to evidence-based paragraphs and a conclusion."],
    ["فرّق بين التوثيق داخل النص والمدخل في قائمة المراجع.", "Distinguish an in-text citation from a reference-list entry."],
    ["راجع الحجة أولًا، ثم ترتيب الفقرات، ثم الصياغة.", "Review the argument first, then paragraph order, then wording."],
    ["جرّب واجهة تسليم مسودة البحث وقائمة المراجع.", "Try the mock submission flow for a draft and reference list."]],
  se220: [
    ["حوّل حاجة المستخدم إلى شرط يمكن التحقّق منه.", "Turn a user need into a requirement that can be checked."],
    ["اختر مخطط UML حسب السؤال: البنية أم التفاعل؟", "Choose a UML diagram based on whether the question is about structure or interaction."],
    ["اعزل وحدة صغيرة واختبر حالة عادية وحالة حدّية.", "Isolate a small unit and test a normal case and a boundary case."],
    ["جرّب واجهة تسليم مرحلة التصميم وتوزيع المهام.", "Try the mock submission flow for the design and work breakdown."]],
};
function masarLessonInfo(course, lesson) {
  const index = course.lessons.findIndex((candidate) => candidate.id === lesson.id);
  return masarLessonDescription[course.id]?.[index] ?? ["", ""];
}
function masarLessonType(lesson, t) {
  return t(...({ video:["فيديو","Video"], reading:["قراءة","Reading"], slides:["شرائح","Slides"], quiz:["اختبار تدريبي","Practice quiz"], assignment:["محاكاة واجب","Assignment simulation"] }[lesson.type]));
}
function masarLessonTiming(course, lesson, t, number) {
  if (course.id !== "cs201") return t("عينة", "Sample");
  if (lesson.type === "video") return mxDuration(masarAsset.video[lesson.id].duration,"second",t,number);
  return lesson.type === "reading" ? t("حوالي ٣ دقائق", "About 3 min") : t("حوالي دقيقة", "About 1 min");
}
function masarCoursePath(id, tab = "content") {
  return `#/courses/${encodeURIComponent(id)}${tab === "content" ? "" : "/" + tab}`;
}
function masarRoute() {
  const hash=location.hash;
  if(!hash||hash==='#/'){
    const view=new URLSearchParams(location.search).get('view');
    return {view:['dashboard','courses','schedule','grades','profile','exams','announcements'].includes(view)?view:'dashboard'};
  }
  const parts=hash.replace(/\/$/,'').split('/');
  if(parts[0]!=='#')return {view:'notFound'};
  const [,view,id,tab,extra]=parts;
  if(view==='courses'&&/^[a-z0-9-]+$/.test(id||'')){
    if(parts.length===5&&tab==='lesson'&&/^[a-z0-9-]+$/.test(extra))return {view:'course',courseId:id,tab:'content',lessonId:extra};
    if(parts.length<=4&&(!tab||['content','materials','grades'].includes(tab)))return {view:'course',courseId:id,tab:tab||'content'};
  }
  if(view==='schedule'&&parts.length<=5&&['all','classes','exams','assignments'].includes(id||'classes')&&(!tab||mxValidDay(tab))&&(!extra||extra==='physics-lab'))return {view,filter:id||'classes',day:tab,session:extra};
  if(view==='lab'&&parts.length===2)return {view};
  if(view==='lab'&&['workflow','services','plan','community','personal','offline','assistant'].includes(id)&&(parts.length===3||id==='assistant'&&parts.length===4&&/^[a-z0-9-]+$/.test(tab)))return {view,tab:id,target:tab};
  if(view==='grades'&&id==='plan'&&parts.length===3)return {view,tab:'plan'};
  if(view==='announcements'&&id==='archive'&&parts.length===3)return {view,tab:'archive'};
  if(view==='announcements'&&id==='item'&&/^[a-z0-9-]+$/.test(tab||'')&&parts.length===4)return {view,announcementId:tab};
  if(parts.length===2&&['dashboard','courses','grades','profile','exams','announcements'].includes(view))return {view};
  return {view:'notFound'};
}
function MasarDialog({ title, context, detail, onDismiss, opener, children }) {
  const { t } = ne();
  const ref = b.useRef(null);
  const titleRef = b.useRef(null);
  const id = b.useId();
  b.useLayoutEffect(() => {
    const node = ref.current;
    const trigger = opener || document.activeElement;
    const overflow = document.body.style.overflow;
    node.showModal();
    document.body.style.overflow = "hidden";
    titleRef.current.focus({ preventScroll:true });
    node.scrollTop = 0;
    return () => {
      node.close();
      document.body.style.overflow = overflow;
      if (trigger?.isConnected) trigger.focus({ preventScroll:true });
    };
  }, [opener]);
  return masarEls("dialog", {
    ref, className: "masar-dialog bg-white p-4 sm:p-6", "aria-labelledby": id,
    onCancel: (event) => { event.preventDefault(); onDismiss(); },
    onClick: (event) => {
      if (event.target !== event.currentTarget) return;
      const box = event.currentTarget.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) onDismiss();
    },
    onKeyDown: (event) => {
      if (event.key !== "Tab") return;
      const node = event.currentTarget;
      const controls = [...node.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), summary, video[controls]')].filter((el)=>el.getClientRects().length);
      const first = controls[0], last = controls.at(-1), active = document.activeElement;
      if (!first || (event.shiftKey && (active === first || active === titleRef.current)) || (!event.shiftKey && active === last && last.tagName !== "VIDEO")) {
        event.preventDefault();
        (event.shiftKey ? last || titleRef.current : first || titleRef.current).focus();
      }
    },
    children: [
      masarEls("div", {className:"flex items-start justify-between gap-3",children:[
        masarEls("div", {className:"min-w-0", children:[
          context && masarEl("p",{className:"fs-small font-semibold text-primary",children:context}),
          masarEl("h2",{id,ref:titleRef,tabIndex:-1,className:"fs-subheading font-bold text-ink-main",children:title}),
          detail && masarEl("p",{className:"fs-small mt-1 text-ink-muted",children:detail}),
        ]}),
        masarEl("button", {type:"button",className:"shrink-0 rounded-lg p-1.5 text-ink-muted hover:bg-line-soft",onClick:onDismiss,"aria-label":t("إغلاق","Close"),children:masarEl(Yd,{size:20,"aria-hidden":true})}),
      ]}),
      masarEl("div", {className:"mt-4 space-y-3",children}),
    ],
  });
}
function MasarSlides({ data }) {
  const { t } = ne(), number = T();
  const [slide, setSlide] = b.useState(0);
  const entry = data[slide];
  return masarEls("section", {className:"masar-learning-panel rounded-xl2 border border-line-main bg-primary-mist p-3", "aria-label":t("شرائح الدرس","Lesson slides"),children:[
    masarEls("div", {role:"status", "aria-atomic":true,children:[
      masarEl("p",{className:"fs-small font-semibold text-primary",children:`${t("شريحة","Slide")} ${number(slide+1)} / ${number(data.length)}`}),
      masarEl("h3",{className:"mt-1 font-bold text-ink-main",children:t(...entry.title)}),
      masarEl("p",{className:"masar-slide-diagram my-2 rounded-xl border border-line-main bg-white p-2 text-center font-semibold text-primary",dir:"ltr",children:entry.diagram}),
      masarEl("p",{className:"fs-small text-ink-soft",children:t(...entry.body)}),
    ]}),
    masarEls("div",{className:"mt-3 flex flex-wrap justify-between gap-2",children:[
      masarEl("button",{type:"button",className:"btn-ghost", "aria-disabled":slide===0,onClick:()=>setSlide(Math.max(0,slide-1)),children:t("السابقة","Previous")}),
      masarEl("button",{type:"button",className:"btn-ghost", "aria-disabled":slide===data.length-1,onClick:()=>setSlide(Math.min(data.length-1,slide+1)),children:t("التالية","Next")}),
    ]}),
  ]});
}
function MasarLessonVideo({ asset, position=0, onPosition }) {
  const { t, lang } = ne();
  const [error, setError] = b.useState(false);
  const last = b.useRef(null);
  const initial=b.useRef(position);
  const store=e=>{const seconds=Math.floor(e.currentTarget.currentTime);if(seconds!==last.current&&seconds>0){last.current=seconds;onPosition?.(seconds);}};
  const tracks = ["ar", "en"].map((code, index)=>{
    const chunks = asset.cues.map((row, i) => `${i+1}\n00:${String(i*8).padStart(2,"0")}.000 --> 00:${String((i+1)*8).padStart(2,"0")}.000\n${row[index]}\n`);
    return masarEl("track", {kind:"captions",srcLang:code,label:code==="ar"?"العربية":"English",default:code===lang,src:"data:text/vtt;charset=utf-8,"+encodeURIComponent("WEBVTT\n\n"+chunks.join("\n"))},code);
  });
  return masarEls(C.Fragment,{children:[
    masarEl("p",{className:"fs-small text-ink-muted",children:t("شرح مرئي بلا صوت، مع تسميات بالعربية والإنجليزية.","Silent visual lesson, with Arabic and English captions.")}),
    masarEls("video",{"aria-label":t(...asset.title),controls:true,playsInline:true,preload:"none",poster:asset.poster,src:asset.src,onLoadedMetadata:e=>{if(initial.current>0&&initial.current<e.currentTarget.duration)e.currentTarget.currentTime=initial.current;},onTimeUpdate:store,onPause:store,onSeeked:store,onError:()=>setError(true),className:"aspect-video w-full rounded-xl2 bg-ink-main",children:tracks},lang),
    error && masarEl("p",{role:"alert",className:"fs-small rounded-xl bg-warn-soft p-2",children:t("تعذّر تشغيل الفيديو. افتح النص أدناه.","The video could not play. Open the transcript below.")}),
    masarEls("details",{className:"rounded-xl2 border border-line-main bg-white p-3",children:[
      masarEl("summary",{className:"cursor-pointer font-semibold text-primary",children:t("نص الفيديو","Video transcript")}),
      masarEl("ol",{className:"masar-content-list mt-2 space-y-2 text-ink-soft",children:asset.cues.map((row,i)=>masarEl("li",{children:t(...row)},i))}),
    ]}),
    masarEls("details",{className:"rounded-xl2 border border-line-main bg-white p-3",children:[
      masarEl("summary",{className:"cursor-pointer font-semibold text-primary",children:t("شرائح المراجعة","Review slides")}),
      masarEl("div",{className:"mt-2",children:masarEl(MasarSlides,{data:masarAsset.slides})}),
    ]}),
  ]});
}
function MasarLesson({ course, lesson, opener, onDismiss, onComplete, previous, next, position, onPosition }) {
  const { t, p } = ne(), number = T();
  const sample = course.id !== "cs201";
  const finished = course.done.includes(lesson.id);
  const activity = lesson.type === "quiz" || lesson.type === "assignment";
  return masarEls(MasarDialog,{title:p(lesson.title),context:p(course.title),opener:opener||document.getElementById(`masar-lesson-${lesson.id}`),onDismiss,
    detail:`${masarLessonType(lesson,t)} · ${masarLessonTiming(course,lesson,t,number)}`,children:[
      masarEl("p",{className:"text-ink-soft",children: mxBidiText(t(...masarLessonInfo(course,lesson)))}),
      sample && masarEl("p",{className:"fs-small rounded-xl bg-primary-mist p-3 text-ink-muted",children:activity
        ? t("هذا تمرين تجريبي، وليس واجبًا جامعيًا منشورًا.","This is a sample activity, not a published university assignment.")
        : t("هذا وصف عينة؛ محتوى الدرس الكامل غير مرفق في نسخة العرض.","This is a sample outline. Full lesson content is not included in this demo.")}),
      !sample && lesson.type === "video" && masarEl(MasarLessonVideo,{asset:masarAsset.video[lesson.id],position,onPosition}),
      !sample && lesson.type === "reading" && masarEl("article",{className:"space-y-3 rounded-xl2 border border-line-main bg-primary-mist p-4 text-ink-soft",children:masarAsset.reading.map((row,i)=>masarEl("p",{children:t(...row)},i))}),
      activity && masarEl(MasarPractice,{lesson,course,onComplete},lesson.id),
      !activity && masarEls("button",{type:"button",className:`w-full ${finished?"btn-ghost":"btn-primary"}`,onClick:()=>{onComplete(lesson.id);onDismiss();},children:[masarEl(ad,{size:17,"aria-hidden":true}),finished?t("تم إنهاء الدرس","Lesson completed"):sample?t("تحديد العينة كمكتملة","Mark sample as completed"):t("تحديد كمكتمل","Mark as completed")]}),
      mx("nav",{className:"masar-action-row border-t border-line-main pt-3","aria-label":t("التنقل بين الدروس","Lesson navigation")},mxAction(previous||(()=>{}),t("الدرس السابق","Previous lesson"),{disabled:!previous}),mxAction(next||(()=>{}),t("الدرس التالي","Next lesson"),{disabled:!next})),
  ]});
}
function masarFileBlob(asset) {
  if (!asset?.bytes64) throw Error("Missing resource");
  const bytes = Uint8Array.from(atob(asset.bytes64), ch=>ch.charCodeAt(0));
  if (bytes.length !== asset.size) throw Error("Incomplete resource");
  return new Blob([bytes],{type:asset.mime});
}
function MasarMaterials({ course }) {
  const { t, p, lang } = ne();
  const [preview,setPreview] = b.useState(null), [message,setMessage] = b.useState(null);
  const fileError = t("تعذّر فتح الملف. الملف غير متوفر في هذه النسخة.","Could not open the file. It is not available in this copy.");
  function action(which, asset, title, opener) {
    try {
      const blob = masarFileBlob(asset);
      setMessage(null);
      if (which === "preview") { setPreview({ asset, title, opener }); return; }
      const href = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href=href; link.download=asset.filename;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(()=>URL.revokeObjectURL(href),30000);
      setMessage({text:t("إذا سمح المتصفح بالتنزيل، ستجد الملف في التنزيلات.","If your browser allows the download, check your downloads.")});
    } catch { setMessage({error:true,text:fileError}); }
  }
  const readDate = new Intl.DateTimeFormat(lang === "ar" ? "ar" : "en-GB",{year:"numeric",month:"short",day:"numeric",calendar:"gregory",timeZone:"UTC"});
  return masarEls("div",{className:"card p-4 sm:p-5",children:[
    masarEl(hf,{title:t("ملفات المقرر","Course materials")}),
    masarEl("ul",{className:"space-y-2.5",children:course.materials.map((item)=>{
      const asset=course.id==="cs201"?masarAsset.files[item.id]:null;
      const title=asset?t(...asset.title):p(item.title);
      const metadata=asset?`${asset.type} · ${new Intl.NumberFormat(lang === "ar" ? "ar" : "en",{maximumFractionDigits:1}).format(asset.size/1024)} ${t("ك.ب","KB")} · ${t("تحديث","Updated")} ${readDate.format(new Date(asset.modified))}`:p(item.kind);
      return masarEls("li",{className:"masar-material rounded-xl2 border border-line-main p-3",children:[
        masarEl("span",{className:"masar-material-icon grid h-10 w-10 place-items-center rounded-xl bg-accent-soft text-accent-deep",children:masarEl(hd,{size:18,"aria-hidden":true})}),
        masarEls("div",{className:"masar-material-name min-w-0",children:[
          masarEl("p",{className:"font-semibold text-ink-main",children:title}),
          masarEl("p",{className:"fs-small text-ink-muted",children:metadata}),
        ]}),
        asset ? masarEls("div",{className:"masar-material-actions flex flex-wrap gap-2",children:[
          masarEl("button",{type:"button",className:"btn-ghost","aria-label":`${t("معاينة","Preview")}: ${title}`,onClick:e=>action("preview",asset,title,e.currentTarget),children:t("معاينة","Preview")}),
          masarEl("button",{type:"button",className:"btn-primary","aria-label":`${t("تنزيل","Download")}: ${title}`,onClick:e=>action("download",asset,title,e.currentTarget),children:t("تنزيل","Download")}),
        ]}) : masarEl("p",{className:"masar-material-actions fs-small text-ink-muted",children:t("عينة بلا تنزيل: الملف غير مرفق.","Sample only: no file attached.")}),
      ]},item.id);
    })}),
    masarEl("div",{role:"status",className:message?`fs-small mt-3 rounded-xl2 p-3 ${message.error?"bg-warn-soft":"bg-accent-soft"}`:undefined,children:message?.text}),
    preview && masarEls(MasarDialog,{title:preview.title,context:t("معاينة الملف","File preview"),onDismiss:()=>setPreview(null),opener:preview.opener,children:[
      preview.asset.kind === "slides" ? masarEl(MasarSlides,{data:masarAsset.slides}) : preview.asset.kind === "worksheet"
      ? masarEl("div",{className:"space-y-3 rounded-xl2 border border-line-main bg-primary-mist p-4 text-ink-soft",children:masarAsset.worksheet.map((row,i)=>masarEl("p",{children:t(...row)},i))})
      : masarEl("pre",{className:"masar-code-preview rounded-xl2 bg-primary-mist p-3 text-ink-main",dir:"ltr",children:preview.asset.text}),
      masarEl("button",{type:"button",className:"btn-primary",onClick:e=>action("download",preview.asset,preview.title,e.currentTarget),children:t("تنزيل الملف","Download file")}),
      masarEl("div",{role:"status",className:message?"fs-small text-ink-muted":undefined,children:message?.text}),
    ]}),
  ]});
}
function MasarNotFound({ course = false }) {
  const { t }=ne();
  return masarEls("section",{className:"card p-6 text-center sm:p-10",children:[
    masarEl("h2",{className:"fs-heading font-bold text-ink-main",children:course?t("المقرر غير موجود","Course not found"):t("الصفحة غير موجودة","Page not found")}),
    masarEl("p",{className:"mt-2 text-ink-muted",children:course?t("قد لا يكون هذا المقرر ضمن تسجيل هذا الحساب التجريبي.","This course may not be registered for this demo account."):t("تحقّق من الرابط أو ارجع للوحة التحكم.","Check the link or return to the dashboard.")}),
    masarEl("a",{href:course?"#/courses":"#/dashboard",className:"btn-primary mt-4",children:course?t("الرجوع إلى مقرراتي","Back to my courses"):t("الرجوع إلى لوحة التحكم","Back to dashboard")}),
  ]});
}

/* 12–20: interactive study tools and sample records. All dates and credits below are demo data. */
const mx=(type, props, ...children)=>(children.length>1?masarEls:masarEl)(type, children.length?{...props,children:children.length===1?children[0]:children}:props);
const mxCard=(title,...children)=>mx('section',{className:'card masar-section p-4 sm:p-5'},mx(hf,{title}),...children);
const mxNote=(children)=>mx('p',{className:'fs-small text-ink-muted'},children);
const mxLink=(href,text,primary=false)=>mx('a',{href,className:primary?'btn-primary':'btn-ghost'},text);
const mxAction=(onClick,text,props={})=>mx('button',{type:'button',className:'btn-ghost',onClick,...props},text);
const mxRow=(...children)=>mx('div',{className:'masar-action-row'},...children);
const mxIso=(children,dir='ltr')=>mx('bdi',{dir,className:'masar-number'},children);
const mxDate=(date, lang, extra={})=>new Intl.DateTimeFormat(lang==='ar'?'ar-EG':'en-GB',{timeZone:masarTimeZone,calendar:'gregory',day:'numeric',month:'long',year:'numeric',...extra}).format(date);
const mxTime=(date,lang)=>new Intl.DateTimeFormat(lang==='ar'?'ar-EG':'en-GB',{timeZone:masarTimeZone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(date);
const mxDigits=(text,lang)=>lang==='ar'?String(text).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]):text;
const mxLabel=(text)=>mx('strong',{className:'block text-ink-main'},text);
const mxDayPart=(day,hour)=>new Date(`${day}T${hour}+03:00`);
const mxAddDay=(day,num)=>new Date(+day+num*864e5);
const mxISODate=(day)=>day.toISOString().slice(0,10);
const mxSun=(day)=>mxAddDay(day,-day.getUTCDay());
const mxValidDay=(text)=>/^\d{4}-\d{2}-\d{2}$/.test(text||'') && Number.isFinite(+new Date(text)) && mxISODate(new Date(text))===text;
function mxEmpty(title, body, action){return mx('section',{className:'masar-empty rounded-xl2 border border-dashed border-line-main bg-primary-mist p-4'},mxLabel(title),mxNote(body),action);}
function mxFilters(items,value,onChange,label){return mx('div',{className:'masar-action-row',role:'group','aria-label':label},items.map(([key,text])=>mx('button',{key,type:'button','aria-pressed':value===key,className:'masar-filter pill border px-3',onClick:()=>onChange(key)},text)));}
function mxSearch(text,compacted=false){const key=text.normalize('NFKD').replace(/\p{M}|\u0640/gu,'').replace(/[أإآٱ]/gu,'ا').replace(/ى/gu,'ي').replace(/[٠-٩]/gu,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/gu,c=>String(c.charCodeAt(0)-1776)).toLowerCase().trim().replace(/\s+/gu,' ');return compacted?key.replace(/[^\p{L}\p{N}]/gu,''):key;}
const mxArUnits={day:['يوم','يومين','أيام','يومًا'],hour:['ساعة','ساعتين','ساعات','ساعة'],credit:['ساعة معتمدة','ساعتين معتمدتين','ساعات معتمدة','ساعة معتمدة'],minute:['دقيقة','دقيقتين','دقائق','دقيقة'],second:['ثانية','ثانيتين','ثوانٍ','ثانية'],course:['مقرر','مقررين','مقررات','مقررًا'],lesson:['درس','درسين','دروس','درسًا'],point:['نقطة','نقطتين','نقاط','نقطة']};
function mxDuration(n,unit,t,number){const [one,two,few,many]=mxArUnits[unit], num=number(n,Number.isInteger(n)?0:1), mod=n%100;return t(n===1?(one==='يوم'?'يوم واحد':one):n===2?two:`${num} ${Number.isInteger(n)&&mod>=3&&mod<=10?few:many}`,`${num} ${unit==='credit'?'credit hour':unit}${n===1?'':'s'}`);}
const mxLessonPath=(courseId,lessonId)=>`${masarCoursePath(courseId)}/lesson/${lessonId}`;
const mxResumeKey=(id)=>`masar.resume.v1.${id}`;
function mxReadSession(key,storage='localStorage'){try{const val=JSON.parse(window[storage].getItem(key)||'{}');return val&&typeof val==='object'&&!Array.isArray(val)?val:{};}catch{return {};}}
const mxSearchKey=(id)=>`masar.search.v1.${id}`;
function mxNearestLesson(data,resume){const valid=data.courses.find(c=>c.id===resume?.courseId);const i=valid?.lessons.findIndex(l=>l.id===resume.lessonId)??-1;const seen=valid?.lessons[i];if(seen&&!valid.done.includes(seen.id))return {course:valid,lesson:seen,seconds:resume.seconds||0,resuming:true};const preferred=valid?.lessons.slice(i+1).concat(valid.lessons.slice(0,i)).find(l=>!valid.done.includes(l.id));if(preferred)return {course:valid,lesson:preferred};for(const course of data.courses){const lesson=course.lessons.find(l=>!course.done.includes(l.id));if(lesson)return {course,lesson};}return null;}
const mxAssignmentsSeed={math210:{date:'2026-12-22T18:00:00+03:00'},eng203:{date:'2026-12-24T17:00:00+03:00'},se220:{date:'2026-12-29T18:00:00+03:00'}};
function mxAssignments(data){return data.courses.flatMap(course=>course.lessons.filter(l=>l.type==='assignment'&&mxAssignmentsSeed[course.id]).map(lesson=>({course,lesson,date:new Date(mxAssignmentsSeed[course.id].date),done:course.done.includes(lesson.id)}))).sort((a,b)=>a.date-b.date);}
function mxClock(seconds){const s=Math.max(0,Math.floor(seconds||0));return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;}
function MxStudyNext({data,now,next}){
 const {t,p,lang}=ne();const nextAssignment=mxAssignments(data).find(x=>+x.date>=+now&&!x.done);
 return mx('section',{className:'masar-split'},mxCard(t('كمّل من وين وقفت','Pick up where you left off'),next?mx('div',{className:'space-y-2'},mxNote(mxIso(next.course.code)),mxLabel(p(next.lesson.title)),mxNote(next.resuming&&next.seconds>0?mx('span',null,t('موضع التوقف: ','Saved position: '),mxIso(mxDigits(mxClock(next.seconds),lang))):next.resuming?t('من بداية الدرس الذي فتحته آخر مرة.','From the start of the lesson you last opened.'):t('الخطوة التالية من دروسك غير المكتملة.','Your next unfinished lesson.')),mxLink(mxLessonPath(next.course.id,next.lesson.id),next.resuming?t('استئناف الدرس','Resume lesson'):t('فتح الدرس التالي','Open next lesson'),true)):mxEmpty(t('لا يوجد درس تالٍ','No next lesson'),t('راجع مقرراتك وملفاتها متى شئت.','You can still revisit your courses and files.'),mxLink('#/courses',t('عرض المقررات','View courses')))),mxCard(t('أقرب واجب','Nearest assignment'),nextAssignment?mx('div',{className:'space-y-2'},mxLabel(p(nextAssignment.lesson.title)),mxNote(mx('span',null,mxIso(nextAssignment.course.code),' · ',mxDate(nextAssignment.date,lang),' · ',mxIso(mxTime(nextAssignment.date,lang)))),mxNote(t('موعد تجريبي. لا يُرسل شيء إلى الجامعة.','Demo deadline. Nothing is sent to the university.')),mxLink(mxLessonPath(nextAssignment.course.id,nextAssignment.lesson.id),t('فتح الواجب','Open assignment'))):mxEmpty(t('لا توجد واجبات قادمة','No upcoming assignments'),t('راجع قائمة المواعيد للاطّلاع على الواجبات السابقة.','See the dates page for earlier assignments.'),mxLink('#/schedule/assignments',t('كل الواجبات','All assignments')))));
}
const mxCourseDetails={
 cs201:{goals:[['حلّل تعقيد الحلقات الأساسية.','Analyse the complexity of basic loops.'],['اختر بين قائمة مرتبطة ومكدّس وشجرة بحسب المسألة.','Choose between a linked list, stack and tree for a given problem.']],office:['الأحد، 11:45–12:15','Sunday, 11:45–12:15'],solve:['في شجرة البحث، ابحث عن قيمة أصغر بالانتقال يسارًا وعن قيمة أكبر بالانتقال يمينًا. إذا وصلت إلى فرع فارغ فالقيمة غير موجودة.','In a search tree, go left for a smaller value and right for a larger one. An empty branch means the value is absent.']},
 math210:{goals:[['اختر طريقة التكامل المناسبة وبرّرها.','Choose and justify an integration method.'],['استخدم النسبة المشتركة لتحديد تقارب متسلسلة هندسية.','Use the common ratio to determine whether a geometric series converges.']],office:['الثلاثاء، 14:00–14:30','Tuesday, 14:00–14:30'],solve:['في تكامل 2x cos(x²)، اختر u = x²، فيصبح التكامل تكامل cos(u)، والنتيجة sin(x²) + C.','To integrate 2x cos(x²), set u = x². The integral becomes cos(u) integrated, giving sin(x²) + C.']},
 phys102:{goals:[['ميّز الدوائر المتسلسلة والمتوازية.','Distinguish series and parallel circuits.'],['استخرج المقاومة من قياسات الجهد والتيار.','Derive resistance from voltage and current measurements.']],office:['الأربعاء، 11:00–11:30','Wednesday, 11:00–11:30'],solve:['إذا كان الجهد 6 فولت والتيار 0.5 أمبير، فالمقاومة بقانون أوم هي 12 أوم.','At 6 V and 0.5 A, Ohm’s law gives a resistance of 12 Ω.']},
 chem101:{goals:[['فسّر الاتجاهات الأساسية للجدول الدوري.','Explain basic periodic trends.'],['وازن المعادلات دون تغيير صيغ المركبات.','Balance equations without changing chemical formulas.']],office:['الاثنين، 13:00–13:30','Monday, 13:00–13:30'],solve:['يتوازن تفاعل الهيدروجين مع الأكسجين بالمعاملات 2 و1 و2.','Hydrogen and oxygen form water with coefficients 2, 1 and 2.']},
 eng203:{goals:[['اكتب أطروحة تدعمها أدلة مناسبة.','Develop a thesis supported by evidence.'],['طابِق الاستشهاد داخل النص مع المدخل في قائمة المراجع.','Match each in-text citation to its reference-list entry.']],office:['الخميس، 12:15–12:45','Thursday, 12:15–12:45'],solve:['صيغة استشهاد مختصرة: اسم المؤلف والسنة داخل قوسين. ثم ضع تفاصيل المرجع في القائمة.','For a parenthetical citation, use author and year, then list the full source in the references.']},
 se220:{goals:[['اكتب متطلبات لها شروط قبول واضحة.','Write requirements with clear acceptance criteria.'],['صمّم اختبار وحدة للحالة العادية والحدّية.','Design a unit test for ordinary and boundary cases.']],office:['الاثنين، 10:45–11:15','Monday, 10:45–11:15'],solve:['إذا كان الشرط أن يقبل الحقل 1 إلى 50 حرفًا، اختبر أطوال 0 و1 و50 و51.','If the field accepts 1 to 50 characters, test lengths 0, 1, 50 and 51.']}
};
function mxUnits(course,t){const groups=course.lessons.length>2?[course.lessons.slice(0,2),course.lessons.slice(2)]:[course.lessons];return groups.filter(g=>g.length).map((lessons,i)=>({lessons,heading:i===0?t('الوحدة الأولى: الأساسيات','Unit 1: Foundations'):t('الوحدة الثانية: التطبيق','Unit 2: Apply it')}));}
function MxCourseOverview({course}){
 const {t,p,lang}=ne(),n=T(),info=mxCourseDetails[course.id];
 return mx('details',{className:'card p-4 sm:p-5 masar-disclosure'},mx('summary',{className:'fs-subheading font-bold text-ink-main'},t('المخرجات والخطة الأسبوعية والمدرّس','Outcomes, weekly plan and instructor')),mx('div',{className:'masar-split mt-3'},mx('div',{className:'space-y-2'},mxLabel(t('مخرجات التعلّم','Learning outcomes')),mx('ul',{className:'masar-content-list space-y-2'},info.goals.map((g,i)=>mx('li',{key:i},t(...g)))),mxLabel(t('الخطة الأسبوعية المختصرة','Weekly study outline')),mx('ol',{className:'masar-content-list space-y-1'},course.lessons.map((l,i)=>mx('li',{key:l.id},t(`الأسبوع ${n(i+1)}: `,`Week ${n(i+1)}: `),p(l.title))))),mx('div',{className:'rounded-xl2 bg-primary-mist p-3 space-y-2'},mxLabel(t('المدرّس والساعات المكتبية','Instructor and office hours')),mx('p',null,p(course.instructor)),mx('p',null,mxBidiText(mxDigits(t(...info.office),lang))),mxNote(masarExamTimeZone(t)),mxNote(t('ساعات تجريبية. لا توجد قناة تواصل فعلية في نسخة العرض.','Sample office hours. This demo has no live contact channel.')))));
}
function MxSolutions({course}){const {t}=ne();return mxCard(t('إثرائي: الحلول والمراجعة','Optional: solutions and review'),mx('details',{className:'masar-disclosure rounded-xl2 bg-primary-mist p-3'},mx('summary',{className:'font-semibold text-primary'},t('عرض مثال محلول','Show a worked example')),mx('p',{className:'mt-2 text-ink-soft'},mxBidiText(t(...mxCourseDetails[course.id].solve)))),mxNote(t('ليست جزءًا من متطلبات الإكمال. عند عدم وجود ملف مرفق، سيظهر ذلك صراحةً.','This is not required for completion. Resources without an attachment are marked as samples.')));}
function mxBidiText(value){if(typeof value!=='string')return value;const re=/([A-Z]{2,5}\s?\d{2,4}|\d{8}|[\w.+-]+@[\w.-]+\.[a-z]{2,}|[\d٠-٩۰-۹]+(?::[\d٠-٩۰-۹]{2})?(?:\s*[–−-]\s*[\d٠-٩۰-۹]+(?::[\d٠-٩۰-۹]{2})?)?(?:[.%٫٪][\d٠-٩۰-۹]+|[%٪])?)/gi;return value.split(re).map((p,i)=>i%2?mx('bdi',{key:i,dir:'ltr'},p):p);}
const mxRoomChange={date:'2026-12-20',courseId:'phys102',previous:{ar:'معمل 1',en:'Lab 1'},updated:{ar:'معمل 3',en:'Lab 3'}};
const mxExamNotes={
 cs201:['الاختبار ورقي. ركّز على تتبّع الشجرات وتحليل التعقيد. لا حاجة إلى حاسبة.','Written exam. Review tree tracing and complexity analysis. No calculator needed.'],
 phys102:['أحضر آلة حاسبة علمية غير قابلة للبرمجة. اكتب الوحدات مع كل نتيجة.','Bring a non-programmable scientific calculator. Include units with your answers.'],
 se220:['حضّر مخططات المتطلبات واختبارات الوحدات. ارسم المخططات على ورق الامتحان.','Review requirements diagrams and unit tests. Draw diagrams on the exam paper.'],
 math210:['اختبار قصير عن المتسلسلات. اكتب معيار التقارب الذي استخدمته. لا تُستخدم الحاسبة.','Short quiz on series. State the convergence test you used. No calculator.']
};
function MxExamInstructions({exam}){const {t}=ne();const notes=mxExamNotes[exam.courseId];return notes&&mx('p',{className:'fs-small mt-2 rounded-xl2 bg-primary-mist p-3 text-ink-soft'},mx('strong',null,t('تعليمات الاختبار التجريبية: ','Sample exam instructions: ')),t(...notes));}
const mxAnn=[
 {id:'a3',date:'2026-12-19',scope:'course',courseId:'phys102',issuer:['مختبر الفيزياء','Physics laboratory'],title:['تغيير قاعة معمل الفيزياء','Physics lab room change'],body:['موعد الأحد 20 ديسمبر يبقى كما هو. تنتقل جلسة المعمل من المعمل 1 إلى المعمل 3. هذا التغيير لجلسة واحدة ضمن بيانات العرض.','The Sunday, 20 December session stays at the same time. It moves from Lab 1 to Lab 3 for this one sample session.']},
 {id:'a2',date:'2026-12-18',scope:'department',issuer:['قسم المهارات الأكاديمية','Academic skills department'],title:['ورشة مهارات البحث الأكاديمي','Academic research skills workshop'],body:['مثال على إعلان قسم: ورشة عن اختيار المصادر وكيفية توثيقها في المكتبة المركزية. لا يوجد تسجيل فعلي.','Example department notice: a workshop at the central library on finding and citing sources. There is no real registration.']},
 {id:'a1',date:'2026-12-15',scope:'university',archived:true,issuer:['عمادة القبول والتسجيل','Admissions and registration'],title:['تسجيل المقررات (مثال مؤرشف)','Course registration (archived example)'],body:['مثال محفوظ على إشعار تسجيل. لا يوجد تسجيل متاح من هذا الإعلان، ولا يفتح أي إجراء جامعي.','An archived example of a registration notice. Registration is not available through this notice, and it cannot start a university process.']}
];
function mxScope(scope,t){return ({course:t('المقرر','Course'),department:t('القسم','Department'),university:t('الجامعة','University')})[scope];}
function MxAnnouncements({data,mode='current',id,compact=false}){
 const {t,p,lang}=ne();const available=mxAnn.filter(a=>!a.courseId||data.courses.some(c=>c.id===a.courseId));const [scope,setScope]=b.useState('all');const item=available.find(a=>a.id===id);
 function meta(a){return mx('div',{className:'masar-meta fs-small text-ink-muted'},mx('span',{className:'pill bg-primary-mist text-primary'},mxScope(a.scope,t)),mx('span',null,t(...a.issuer)),mx('time',{dateTime:a.date},mxDate(mxDayPart(a.date,'12:00:00'),lang)));}
 if(id){if(!item)return mx(MxUnavailable,{type:'announcement'});return mxCard(t(...item.title),meta(item),mx('p',{className:'text-ink-soft'},mxBidiText(t(...item.body))),item.courseId&&mxRow(mxLink(`#/schedule/classes/${mxRoomChange.date}/physics-lab`,t('عرض جلسة المعمل في الجدول','Find the lab session on the timetable'),true)),mxRow(mxLink(item.archived?'#/announcements/archive':'#/announcements',t('رجوع إلى القائمة','Back to announcements'))));}
 const rows=available.filter(a=>Boolean(a.archived)===(mode==='archive')&&(scope==='all'||a.scope===scope));
 return mxCard(mode==='archive'?t('أرشيف الإعلانات','Announcement archive'):t('إعلانات الجامعة','University announcements'),compact?null:mxRow(mxLink(mode==='archive'?'#/announcements':'#/announcements/archive',mode==='archive'?t('الإعلانات الحالية','Current announcements'):t('عرض الأرشيف','View archive'))),compact?null:mxFilters([['all',t('الكل','All')],...['university','department','course'].map(k=>[k,mxScope(k,t)])],scope,setScope,t('نطاق الإعلان','Announcement scope')),rows.length?mx('ul',{className:'masar-ann-list'},rows.map(a=>mx('li',{key:a.id},mx('a',{href:`#/announcements/item/${a.id}`,className:'masar-item-link font-semibold text-primary'},t(...a.title)),meta(a),a.courseId&&mxNote(p(data.courses.find(c=>c.id===a.courseId).title))))):mxEmpty(t('لا توجد إعلانات هنا','No announcements here'),t('جرّب نطاقًا آخر.','Try a different scope.'),mxAction(()=>setScope('all'),t('عرض كل النطاقات','Show all scopes'))),compact&&mxRow(mxLink('#/announcements',t('كل الإعلانات والأرشيف','All announcements and archive'))));
}
function mxWeekEvents(data,start){
 const end=mxAddDay(start,7), day0=mxISODate(start), day1=mxISODate(end);
 const courses=Object.fromEntries(data.courses.map(c=>[c.id,c]));
 const classes=Object.entries(data.schedule).flatMap(([day,items])=>{const date=mxISODate(mxAddDay(start,+day));return items.filter(item=>courses[item.courseId]).map((item,i)=>{const isLab=item.courseId===mxRoomChange.courseId&&item.kind.en==='Lab';const changed=isLab&&date===mxRoomChange.date;const begin=mxDayPart(date,item.time+':00'), finish=mxDayPart(date,item.end+':00');return {id:`class-${day}-${i}`,type:'classes',course:courses[item.courseId],room:isLab?(changed?mxRoomChange.updated:mxRoomChange.previous):item.room,previous:changed?mxRoomChange.previous:null,session:changed?'physics-lab':null,kind:item.kind,date,begin,finish};});});
 const exams=data.exams.filter(exam=>courses[exam.courseId]).map(exam=>({id:exam.id,type:'exams',exam,course:courses[exam.courseId],room:exam.room,date:mxISODate(masarCalendarDay(exam.date)),begin:exam.date,finish:new Date(+exam.date+exam.durationMinutes*60000)}));
 const assignments=mxAssignments(data).map(x=>({id:`assignment-${x.course.id}-${x.lesson.id}`,type:'assignments',date:mxISODate(masarCalendarDay(x.date)),begin:x.date,...{lesson:x.lesson,course:x.course,done:x.done}}));
 return [...classes,...exams,...assignments].filter(e=>e.date>=day0&&e.date<day1).sort((a,b)=>a.begin-b.begin);
}
function mxConflictPairs(events){const slots=events.filter(e=>e.finish);const pairs=[];for(let i=0;i<slots.length;i++)for(let j=i+1;j<slots.length;j++){const a=slots[i],b=slots[j];if(+a.begin<+b.finish&&+b.begin<+a.finish)pairs.push([a,b]);}return pairs;}
function MxCalendar({data,now,route}){
 const {t,p,lang}=ne(),n=T();const today=masarCalendarDay(now);const date=route.day?new Date(route.day):today;const start=mxSun(date),selected=mxISODate(date),week=mxWeekEvents(data,start),pairs=mxConflictPairs(week),view=route.filter||'classes';
 const collided=new Set(pairs.flat().map(e=>e.id));const show=week.filter(e=>view==='all'||view===e.type);const target=route.session?show.find(e=>e.session===route.session):null;
 const forward=(filter=view,day=selected)=>`#/schedule/${filter}${day?`/${day}`:''}`;
 function goto(filter,day){location.hash=forward(filter,day);}
 const allLabels=[['all',t('الكل','All')],['classes',t('الجدول الأسبوعي','Weekly timetable')],['exams',t('الاختبارات','Exams')],['assignments',t('الواجبات','Assignments')]];
 b.useEffect(()=>{if(route.session){const el=document.getElementById('masar-'+route.session);if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'center'});}}},[route.session,route.day]);
 const name=(e)=>e.exam?p(e.exam.title):e.lesson?p(e.lesson.title):p(e.course.title);
 return mx('div',{className:'space-y-4'},mxCard(t('صفحة المواعيد','Dates and timetable'),mxNote(masarExamTimeZone(t)),mxRow(mxLink(forward(view,mxISODate(mxAddDay(date,-7))),t('الأسبوع السابق','Previous week')),mxLink(forward(view,null),t('اليوم','Today')),mxLink(forward(view,mxISODate(mxAddDay(date,7))),t('الأسبوع التالي','Next week'))),mx('p',{className:'font-semibold text-ink-main','aria-live':'polite'},mx('time',{dateTime:mxISODate(start)},mxDate(start,lang,{year:undefined})),' – ',mx('time',{dateTime:mxISODate(mxAddDay(start,6))},mxDate(mxAddDay(start,6),lang))),mxFilters(allLabels,view,key=>goto(key,route.day||null),t('نوع الموعد','Event type')),mxNote(t('الصفوف الأسبوعية تتكرر في نموذج العرض. مواعيد الاختبارات والواجبات ثابتة. تصدير ICS مؤجّل.','Classes repeat in this demo. Exam and assignment dates are fixed. ICS export is planned for later.'))),
  route.session&&!target&&mx(MxUnavailable,{type:'session'}),
  mxCard(t('تعارض المواعيد','Schedule conflicts'),pairs.length?mx('ul',{className:'space-y-2'},pairs.map(([a,b])=>mx('li',{key:a.id+'-'+b.id,className:'rounded-xl2 bg-warn-soft p-2 fs-small text-ink-main'},mxIso(a.course.code),' + ',mxIso(b.course.code),' · ',mxDate(a.begin,lang),' · ',mxIso(mxTime(b.begin,lang)),' · ',t('يتداخل الموعدان','Overlapping events')))):mxNote(t('لا تعارض بين مواعيد هذا الأسبوع. مهل الواجبات لا تُحسب كفترات محجوزة.','No overlapping events this week. Assignment deadlines are not treated as booked time.'))),
  show.length?[...new Set(show.map(e=>e.date))].map(day=>mx('section',{key:day,className:`card p-4 sm:p-5 ${day===mxISODate(today)?'masar-today':''}`},mx(hf,{title:mx('span',null,mxDate(new Date(day),lang,{weekday:'long',year:undefined}),day===mxISODate(today)&&mx('span',{className:'pill bg-primary-soft text-primary ms-2'},t('اليوم','Today')))}),mx('ul',{className:'masar-calendar-list'},show.filter(e=>e.date===day).map(e=>mx('li',{key:e.id,id:e.session?'masar-'+e.session:undefined,tabIndex:e.session?-1:undefined,className:`rounded-xl2 border border-line-main p-3 ${e.session&&target===e?'masar-room-target':''}`},mx('div',{className:'masar-meta'},mx('span',{className:'pill bg-primary-mist text-primary'},e.kind?p(e.kind):e.exam?p(e.exam.kind):t('واجب','Assignment')),mxIso(mxTime(e.begin,lang)+(e.finish?' – '+mxTime(e.finish,lang):'')),collided.has(e.id)&&mx('span',{className:'pill bg-warn-soft text-ink-main'},t('تعارض','Overlap'))),mx('a',{href:e.lesson?mxLessonPath(e.course.id,e.lesson.id):masarCoursePath(e.course.id),className:'masar-item-link font-bold text-primary'},name(e)),mxNote(mxIso(e.course.code)),e.room&&mx('p',{className:'fs-small text-ink-soft'},mxBidiText(p(e.room))),e.previous&&mx('p',{className:'fs-small font-semibold text-primary'},t('تغيير القاعة: ','Room change: '),mxBidiText(p(e.previous)),t(' ← ',' → '),mxBidiText(p(e.room)),' · ',mx('a',{href:'#/announcements/item/a3',className:'masar-item-link underline'},t('الإعلان','Notice'))),e.exam&&mx('p',{className:'fs-small text-ink-muted'},masarExamLabel(e.exam,now,t,n),' · ',mxIso(n(e.exam.weight)+t('٪','%'))),e.exam&&mx(MxExamInstructions,{exam:e.exam}),e.lesson&&mxNote(e.done?t('مكتمل في المحاكاة','Completed in demo'):+e.begin<+now?t('انتهى موعد العينة؛ ما زالت المحاكاة متاحة.','Sample deadline passed; simulation remains available.'):t('موعد عينة؛ لم يُفتح تسليم جامعي.','Sample due date; no university submission.')))))))
  :mxEmpty(t('لا توجد مواعيد في هذا العرض','No events in this view'),t('غيّر نوع الموعد أو انتقل إلى أسبوع آخر.','Switch event type or choose a different week.'),mxRow(mxLink(forward('all',selected),t('عرض كل الأنواع','Show all event types')),mxLink('#/schedule/classes',t('العودة إلى أسبوع اليوم','Return to this week')))));
}
const mxHistoryTerms={ 'CS 101':'fall25','ENG 101':'fall25','MATH 101':'fall25','PHYS 101':'spring26','IS 110':'spring26' };
const mxGradeTerms={fall25:['خريف 2025','Fall 2025'],spring26:['ربيع 2026','Spring 2026'],current:['خريف 2026 (الحالي)','Fall 2026 (current)']};
const mxGradePublication=['2026-12-06','2026-12-10','2026-12-18'];
function MxAssessment({course}){
  const {t,lang}=ne(),n=T();
  return mx('ul',{className:'masar-assessment-grid'},course.grade.parts.map((part,i)=>{
    const posted=part.status!=='notPosted';
    const review=i===1&&course.id==='cs201'?t('عينة: قيد المراجعة','Sample: under review'):t('عينة: لا توجد مراجعة مفتوحة','Sample: no open review');
    return mx('li',{key:part.en,className:'rounded-xl2 border border-line-main p-3'},mxLabel(t(part.ar,part.en)),mx('p',{className:'font-bold text-primary'},masarPartText(part,t,n)),mxNote(mx('span',null,t('الوزن: ','Weight: '),mxIso(n(part.max)+t('٪','%')))),mxNote(posted?mx('span',null,t('نُشرت في: ','Published: '),mxDate(mxDayPart(mxGradePublication[i],'12:00:00'),lang)):t('لا يوجد تاريخ نشر بعد.','No publication date yet.')),mxNote(posted?review:t('المراجعة غير متاحة قبل النشر.','Review is unavailable until publication.')));
  }));
}
function MxGradeGoal({course}){
 const {t}=ne(),n=T();const [goal,setGoal]=b.useState('85');
 const max=course.grade.parts.reduce((s,p)=>s+p.max,0);const remaining=max-course.grade.max, current=course.grade.total;
 const cleaned=String(goal).trim().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[٫,]/g,'.');
 const target=+cleaned, valid=/^\d+(?:\.\d)?$/.test(cleaned)&&target>=0&&target<=100;
 const needed=Math.max(0,Math.round((target*max/100-current)*10)/10);const format=v=>n(v,Number.isInteger(v)?0:1);
 return mx('div',{className:'space-y-2 rounded-xl2 bg-primary-mist p-3'},mxLabel(t('حاسبة درجة مستهدفة','Target grade calculator')),
  mx('label',{className:'masar-field'},t('الهدف النهائي من 100','Final target out of 100'),mx('input',{type:'text',dir:'ltr',inputMode:'decimal',maxLength:6,value:goal,onChange:e=>setGoal(e.target.value),className:'masar-input', 'aria-invalid':!valid})),
  mx('p',{role:'status',className:'font-semibold text-ink-main'},!valid?t('أدخل هدفًا من 0 إلى 100 (منزلة عشرية واحدة كحد أقصى).','Enter a target from 0 to 100 (at most one decimal place).'):needed>remaining?t(`الهدف غير ممكن: تحتاج ${format(needed)} من ${format(remaining)} نقطة متبقية.`,`Target not reachable: ${format(needed)} points needed with ${format(remaining)} available.`):mx('span',null,t('النقاط المطلوبة من غير المنشور: ','Points needed from unposted assessments: '),masarPair(format,needed,remaining))),
  mxNote(t('نجمع نقاط الأعمال والمنتصف والنهائي من 100. نفترض ثبات الدرجات المنشورة ونحسب الغياب صفرًا. لا إضافات ولا تقريب للدرجة النهائية. هذه محاكاة لا تغيّر الدرجة.','Coursework, midterm and final are worth 100 points together. Posted scores stay fixed and absence counts as zero. No extra credit or final grade rounding. This does not change the grade.')));
}
function MxGrades({data,student}){
 const {t,p,lang}=ne(),n=T();const [term,setTerm]=b.useState('current');
 const [selected,setSelected]=b.useState(null);const current=term==='current';const historic=data.history.filter(c=>term==='all-history'||mxHistoryTerms[c.code]===term);const rows=current?data.courses:historic;
 const chosen=current?rows.find(c=>c.id===selected)??rows[0]:null;
 const earned=data.courses.reduce((sum,c)=>sum+c.grade.total,0), assessed=data.courses.reduce((sum,c)=>sum+c.grade.max,0);
 return mx('div',{className:'space-y-4'},mxCard(t('الدرجات بحسب الفصل','Grades by semester'),mx('label',{className:'masar-field'},t('الفصل','Semester'),mx('select',{'aria-label':t('الفصل','Semester'),value:term,onChange:e=>setTerm(e.target.value),className:'masar-input'},...Object.entries(mxGradeTerms).map(([id,pair])=>mx('option',{key:id,value:id},t(...pair))),mx('option',{value:'empty'},t('صيف 2026 (بلا درجات)','Summer 2026 (no grades)')))),mxNote(t('السجل والدرجات والتواريخ بيانات تجريبية وليست سجلًا رسميًا.','These scores and dates are sample records, not an official transcript.')),mxRow(mxLink('#/grades/plan',t('الساعات المنجزة والخطة الدراسية','Credits earned and study plan')))),
 current&&mx('section',{className:'masar-assessment-grid'},
  mx(mf,{icon:yd,label:t('المعدل التراكمي','Cumulative GPA'),value:mxIso(n(student.gpa,2)),hint:t('قيمة تجريبية ثابتة','Fixed demo value')}),
  mx(mf,{icon:Yu,label:mx('a',{href:'#/grades/plan',className:'masar-item-link underline'},t('الساعات المنجزة','Credits earned')),value:mxIso(n(student.creditsDone)),hint:t('راجع الخطة الدراسية','See study plan')}),
  mx(mf,{icon:Vd,label:t('النسبة من النقاط المقيّمة','Share of assessed points'),value:assessed?mxIso(n(Math.round(earned/assessed*100))+t('٪','%')):'–',hint:assessed?masarPair(n,earned,assessed):t('لا درجات منشورة','No published scores')}),
  mx(mf,{icon:X,label:t('ساعات الفصل','Semester credits'),value:mxIso(n(data.courses.reduce((sum,c)=>sum+c.credits,0))),hint:t('مقررات مسجّلة في العرض','Demo enrollment')})),
 rows.length?mx('section',{className:'card overflow-hidden'},mx('div',{className:'p-4 pb-0 sm:p-5'},mx(hf,{title:t('ملخص الدرجات','Grade summary')})),mx(MasarGradeList,{courses:rows,history:!current}),!current&&mx('div',{className:'p-4'},mxNote(t('السجل التاريخي يضم الدرجة النهائية فقط. لا تفاصيل للتقييمات القديمة في بيانات العرض.','The sample history includes final scores only. Older assessment breakdowns are not part of this demo.')),mxNote(mx('span',null,t('تاريخ النشر التجريبي: ','Sample publication date: '),mxDate(mxDayPart(term==='fall25'?'2025-12-28':'2026-05-30','12:00:00'),lang),' · ',t('لا مراجعة مفتوحة.','No open review.')))))
 :mxEmpty(t('لا توجد درجات لهذا الفصل','No grades for this semester'),t('اختر فصلًا آخر أو راجع مقرراتك.','Choose another semester or view your courses.'),mxRow(mxAction(()=>setTerm('current'),t('الفصل الحالي','Current semester')),mxLink('#/courses',t('مقرراتي','My courses')))),
 current&&chosen&&mxCard(t('تفاصيل كل تقييم','Assessment details'),mx('label',{className:'masar-field'},t('المقرر','Course'),mx('select',{'aria-label':t('المقرر','Course'),value:chosen.id,onChange:e=>setSelected(e.target.value),className:'masar-input'},rows.map(c=>mx('option',{key:c.id,value:c.id,dir:'auto'},`${p(c.title)} (${c.code})`)))),mx(MxAssessment,{course:chosen}),mx(MxGradeGoal,{key:chosen.id,course:chosen})) );
}
const mxPlanSplits={s1:[108,66],s2:[112,84],s3:[108,36]};
function MxPlan({student}){
 const {t,p}=ne(),n=T(),[required,completed]=mxPlanSplits[student.id];
 const lines=[[t('متطلبات إلزامية','Required credits'),required,completed],[t('متطلبات اختيارية','Elective credits'),student.creditsTotal-required,student.creditsDone-completed],[t('الإجمالي','Total'),student.creditsTotal,student.creditsDone]];
 return mx('div',{className:'space-y-4'},mxCard(t('الخطة الدراسية التجريبية','Sample study plan'),mx('p',null,p(student.major)),mxNote(t('توزيع افتراضي للساعات للشرح فقط. لا تعتمد عليه للتسجيل أو التخرج.','Illustrative credit split only. Do not use it for enrollment or graduation decisions.'))),mx('div',{className:'masar-assessment-grid'},lines.map(([title,total,done])=>mx('section',{key:title,className:'card p-4 space-y-2'},mx(hf,{title}),mx('p',null,t('المنجز: ','Earned: '),masarPair(n,done,total)),mx('p',null,t('المتبقي: ','Remaining: '),mxIso(n(total-done))),mx(pf,{value:100*done/total})))),mxLink('#/grades',t('رجوع إلى الدرجات','Back to grades')));
}
function MxUnavailable({type='course',signedOut=false}){
 const {t}=ne();const copy={
  course:[t('المقرر غير متاح لهذا الحساب','Course unavailable to this account'),t('قد لا يكون المقرر ضمن تسجيلك التجريبي أو قد يكون الرابط قديمًا.','The course may not be part of this demo enrollment, or the link may be out of date.'),'#/courses',t('مقرراتي','My courses')],
  lesson:[t('الدرس غير موجود','Lesson not found'),t('تأكد من رابط الدرس أو اختر درسًا من قائمة المقرر.','Check the lesson link or choose a lesson from the course list.'),'#/courses',t('عرض المقررات','View courses')],
  announcement:[t('الإعلان غير متاح','Announcement unavailable'),t('قد يكون الإعلان لمقرر غير مسجّل في هذا الحساب.','This notice may belong to a course this account is not enrolled in.'),'#/announcements',t('قائمة الإعلانات','Announcements')],
  session:[t('الجلسة غير متاحة في هذا العرض','Session unavailable in this view'),t('تحقّق من الحساب التجريبي أو اعرض مواعيد الأسبوع.','Check the demo account or view the weekly schedule.'),'#/schedule',''+t('المواعيد','Timetable')],
  permission:[t('اختر حسابًا لفتح هذه الصفحة','Choose an account to open this page'),t('الرابط يحتاج حساب عرض مسجّل في المقرر. اختر أحد الحسابات أدناه.','This link requires a demo account enrolled in the course. Pick an account below.'),'#masar-demo-accounts',t('اذهب إلى الحسابات','Go to demo accounts')]
 }[signedOut?'permission':type];
 return mxEmpty(copy[0],copy[1],signedOut?null:mxRow(mxLink(copy[2],copy[3]),type==='course'?mxLink('#/profile',t('الملف وتبديل الحساب','Profile and switch account')):null));
}
function MxDemoData({onReset,volatile}){
 const {t}=ne();const [opener,setOpener]=b.useState(null);
 return mxCard(t('بيانات نسخة العرض','Demo data on this device'),mxNote(t('يُحفظ الحساب المختار واللغة وتقدّم الدروس وآخر درس وموضع الفيديو وتفضيلات العرض محلياً. ملاحظات المختبر في التبويب فقط. يعود بحث المقررات في التبويب نفسه فقط.','Your demo account, language, lesson progress, last lesson and video position are kept in this browser. Course search is kept in this tab only.')),mxNote(t('لا تُحفظ الملفات المختارة أو ملاحظات الواجبات أو إجابات التدريبات، ولا يُرسل شيء إلى الجامعة. الدرجات والمواعيد بيانات عرض ثابتة.','Selected files, assignment notes and practice answers are not saved or sent to the university. Grades and dates are fixed demo data.')),volatile&&mx('p',{role:'status',className:'fs-small rounded-xl2 bg-warn-soft p-2'},t('التخزين غير متاح. قد تفقد تقدّمك عند إغلاق الصفحة.','Storage is unavailable. Progress may be lost when you close this page.')),mxRow(mxAction(e=>setOpener(e.currentTarget),t('إعادة ضبط الديمو','Reset demo'),{'aria-haspopup':'dialog'})),opener&&mx(MasarDialog,{title:t('إعادة ضبط نسخة العرض؟','Reset the demo?'),opener,onDismiss:()=>setOpener(null)},mxNote(t('سيُمسح حفظ مسار لكل حساب على هذا المتصفح، وتعود اللغة العربية وبيانات العرض الأولية. لن تُمسح بيانات المواقع الأخرى.','This clears saved Masar data for every demo account in this browser and restores Arabic and the original samples. Other sites’ data is not affected.')),mxRow(mxAction(()=>setOpener(null),t('إلغاء','Cancel')),mxAction(onReset,t('تأكيد إعادة الضبط','Confirm reset'),{className:'btn-primary'}))));
}
function MxBootStatus({error=false}){const {t}=ne();return mx('div',{className:'masar-boot card p-5',role:error?'alert':'status'},mxLabel(error?t('تعذّر فتح مسار','Masar could not open'):t('جارٍ تحميل مسار…','Loading Masar…')),error&&mxNote(t('بيانات العرض لم تُحذف. حاول إعادة التحميل.','Your demo data was not cleared. Try reloading.')),error&&mxRow(mxAction(()=>location.reload(),t('إعادة المحاولة','Try again'))));}
class MxCatch extends b.Component{constructor(props){super(props);this.state={error:false};}static getDerivedStateFromError(){return {error:true};}render(){return this.state.error?mx(MxBootStatus,{error:true}):this.props.children;}}

var Df = `masar.student`;
function Of() {
  const {setLang,t}=ne();
  const [account,setStudent]=b.useState(()=>{
    if(m5OnHost())return Xd[0].id;
    if(new URLSearchParams(location.search).get('demo')==='1')return Xd[0].id;
    try{return localStorage.getItem(Df);}catch{return null;}
  });
  const [volatile,setVolatile]=b.useState(false);
  const [resetDone,setResetDone]=b.useState(false);
  const [route,setRoute]=b.useState(masarRoute);
  const {view,courseId,tab,lessonId}=route;
  const student=Xd.find(item=>item.id===account)??null;
  const prevRoute=b.useRef(null);
  const [allProgress,saveProgress]=b.useState(()=>Object.fromEntries(Xd.map(s=>[s.id,masarReadProgress(s.id)])));
  const [allResume,saveResume]=b.useState(()=>Object.fromEntries(Xd.map(s=>[s.id,mxReadSession(mxResumeKey(s.id))])));
  const [allSearch,saveSearch]=b.useState(()=>Object.fromEntries(Xd.map(s=>[s.id,mxReadSession(mxSearchKey(s.id),'sessionStorage')])));
  const [now,setNow]=b.useState(()=>new Date());
  const [m5Prefs,setM5Prefs]=b.useState({}),[m5Notes,setM5Notes]=b.useState({});
  const m5PrefRef=b.useRef({});m5PrefRef.current=m5Prefs;
  const storedPrefs=m5Prefs[account]??(student?m5Read(m5SettingsKey(account),{}):{});
  const prefs={...m5Defaults,...storedPrefs,favorites:Array.isArray(storedPrefs?.favorites)?storedPrefs.favorites:[]};
  const notes=m5Notes[account]??(student?m5Read(m5SessionNotes(account),{},'sessionStorage'):{});
  const updatePrefs=patch=>{const next={...prefs,...m5PrefRef.current[account],...patch};const all={...m5PrefRef.current,[account]:next};m5PrefRef.current=all;setM5Prefs(all);return m5Write(m5SettingsKey(account),next);};
  const updateNotes=next=>{setM5Notes(all=>({...all,[account]:next}));return m5Write(m5SessionNotes(account),next,'sessionStorage');};
  b.useEffect(()=>{const root=document.documentElement;root.dataset.masarTheme=student&&prefs.theme==='dark'?'dark':'light';root.dataset.masarText=student&&[112,125].includes(prefs.text)?String(prefs.text):'100';},[student,prefs.theme,prefs.text]);
  const progress=allProgress[account]??{};
  const resume=allResume[account]??{};
  const data=b.useMemo(()=>student?masarGetData(account,progress):null,[account,student,progress]);
  function navigate(page){if(location.hash!==`#/${page}`) location.hash=`#/${page}`;}
  function logout(){
    try{localStorage.removeItem(Df);}catch{setVolatile(true);}
    if(m5OnHost()){fetch('/api/auth/logout',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',cache:'no-store'}).catch(()=>{}).finally(()=>{location.href='/login';});return;}
    const url=new URL(location.href);url.searchParams.delete('demo');url.searchParams.delete('view');url.hash='#/dashboard';
    history.replaceState(null,'',url);setRoute(masarRoute());setStudent(null);
  }
  function reset(){
    let blocked=false;
    try{localStorage.removeItem(ee);for(const s of Xd){localStorage.removeItem(masarProgressKey(s.id));localStorage.removeItem(mxResumeKey(s.id));}}catch{blocked=true;}
    try{for(const s of Xd)sessionStorage.removeItem(mxSearchKey(s.id));}catch{blocked=true;}
    try{localStorage.removeItem(m5LocalKey);for(const s of Xd){localStorage.removeItem(m5SettingsKey(s.id));sessionStorage.removeItem(m5SessionNotes(s.id));}}catch{blocked=true;}
    setM5Prefs({});setM5Notes({});
    setLang('ar');saveProgress({});saveResume({});saveSearch({});setResetDone(!blocked);if(blocked)setVolatile(true);logout();
  }
  b.useEffect(()=>{
    const sync=()=>setRoute(masarRoute());
    window.addEventListener('hashchange',sync);
    if(!location.hash||location.hash==='#/')history.replaceState(null,'',`#/${masarRoute().view}`);
    sync();return ()=>window.removeEventListener('hashchange',sync);
  },[]);
  b.useEffect(()=>{
    if(!student){prevRoute.current=null;return;}
    const key=`${view}:${courseId||''}:${view==='announcements'?route.announcementId||tab||'':['grades','lab'].includes(view)?tab||'':''}`;
    if(prevRoute.current===key)return;
    if(prevRoute.current!==null&&!lessonId)document.getElementById('masar-main')?.focus({preventScroll:true});
    prevRoute.current=key;
    if(!route.session)window.scrollTo({top:0,behavior:'instant'});
  },[view,courseId,tab,student,lessonId,route.announcementId,route.session]);
  b.useEffect(()=>{
    try{localStorage.getItem(Df);}catch{setVolatile(true);}
    const tick=()=>setNow(new Date());const timer=setInterval(tick,1000);document.addEventListener('visibilitychange',tick);
    return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',tick);};
  },[]);
  const complete=(cid,lid)=>{
    const course=data?.courses.find(item=>item.id===cid);
    if(!course||!course.lessons.some(l=>l.id===lid)||course.done.includes(lid))return;
    const next={...progress,[cid]:[...course.done,lid]};
    try{localStorage.setItem(masarProgressKey(account),JSON.stringify(next));}catch{setVolatile(true);}
    saveProgress(all=>({...all,[account]:next}));
  };
  const resumeRef=b.useRef(allResume);
  resumeRef.current=allResume;
  const onResume=(cid,lid,seconds)=>{
    const current=resumeRef.current[account]||{}, key=`${cid}/${lid}`;
    const next={courseId:cid,lessonId:lid,seconds,positions:{...current.positions,[key]:seconds}};
    if(current.courseId===cid&&current.lessonId===lid&&current.seconds===seconds)return;
    const nextAll={...resumeRef.current,[account]:next};
    resumeRef.current=nextAll;
    try{localStorage.setItem(mxResumeKey(account),JSON.stringify(next));}catch{setVolatile(true);}
    saveResume(nextAll);
  };
  const onSearch=next=>{
    try{sessionStorage.setItem(mxSearchKey(account),JSON.stringify(next));}catch{}
    saveSearch(all=>({...all,[account]:next}));
  };
  if(!student)return mx(ff,{gated:view!=='dashboard',resetDone,onSelect:record=>{
    try{localStorage.setItem(Df,record.id);}catch{setVolatile(true);}
    setResetDone(false);setStudent(record.id);
  }});
  const upcoming=masarUpcoming(data.exams,now).length;
  const nextStudy=mxNearestLesson(data,resume);
  return mx(df,{student,view,examCount:upcoming,now,onNavigate:navigate,onLogout:logout},
      view==='dashboard'&&mx(_f,{student,data,now,nextStudy,onGoExams:()=>navigate('exams'),onGoCourses:()=>navigate('courses'),onResumeStudy:()=>navigate(nextStudy?`courses/${nextStudy.course.id}/lesson/${nextStudy.lesson.id}`:'courses'),onGoSchedule:()=>navigate('schedule/classes')}),
      view==='courses'&&mx(vf,{data,search:allSearch[account]||{},onSearch}),
      view==='course'&&mx(bf,{key:`${courseId}/${tab}`,courseId,tab,data,now,onComplete:complete,lessonId,resume,onResume}),
      view==='exams'&&mx(xf,{data,now}),
      view==='grades'&&(tab==='plan'?mx(MxPlan,{student}):mx(MxGrades,{student,data})),
      view==='schedule'&&mx(MxCalendar,{data,now,route}),
      view==='announcements'&&mx(MxAnnouncements,{key:tab||route.announcementId||'current',data,mode:tab,id:route.announcementId}),
      view==='profile'&&mx('div',{className:'space-y-4'},mx(Ef,{student,onLogout:logout,onReset:reset,volatile}),mxRow(mxLink('#/lab/personal',t('تفضيلاتي','My preferences')))),
      view==='lab'&&mx(M5Lab,{key:account,route,student,data,settings:prefs,update:updatePrefs,notes,updateNotes}),
      view==='notFound'&&mx(MasarNotFound,{}));
}
function kf() {
  return mx(te,null,mx(MxCatch,null,mx(Of,{})));
}
(0, x.createRoot)(document.getElementById(`root`)).render(
  (0, C.jsx)(b.StrictMode, { children: (0, C.jsx)(kf, {}) }),
);
