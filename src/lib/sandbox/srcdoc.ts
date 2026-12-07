/**
 * Builds the document that runs inside the sandboxed preview iframe.
 *
 * Security model: the iframe uses `sandbox="allow-scripts"` WITHOUT `allow-same-origin`, so learner code
 * runs in an opaque origin. It cannot read our cookies/storage or touch the parent page, and it never
 * runs on our server. It can only talk back via postMessage, and the parent only trusts messages that
 * come from that iframe window and carry the per-run token.
 */
export type TestSpec = { id: string; description: string; code: string; feedback?: string };

export type SandboxMessage =
  | { __cw: string; type: "log"; data: { k: "log" | "info" | "warn" | "error"; t: string } }
  | { __cw: string; type: "ready" }
  | { __cw: string; type: "tests"; data: { results: { id: string; pass: boolean; msg?: string }[] } };

const escScript = (s: string) => s.replace(/<\/(script)/gi, "<\\/$1");
const json = (v: unknown) =>
  JSON.stringify(v)
    .replace(/</g, "\\u003c")
    .split(String.fromCharCode(0x2028))
    .join("\\u2028")
    .split(String.fromCharCode(0x2029))
    .join("\\u2029");

export function buildSrcdoc(o: {
  html: string;
  css: string;
  js: string;
  tests: TestSpec[] | null;
  token: string;
}) {
  const bridge = `(function(){
var T=${json(o.token)};
function post(type,data){parent.postMessage({__cw:T,type:type,data:data},"*")}
function fmt(a){try{if(typeof a==="string")return a;if(a instanceof Error)return a.message;return JSON.stringify(a)}catch(e){return String(a)}}
window.__cwLogs=[];
["log","info","warn","error"].forEach(function(k){var orig=console[k];console[k]=function(){var t=[].map.call(arguments,fmt).join(" ");window.__cwLogs.push(t);post("log",{k:k,t:t});try{orig.apply(console,arguments)}catch(e){}}});
window.addEventListener("error",function(e){post("log",{k:"error",t:e.message})});
window.addEventListener("unhandledrejection",function(e){post("log",{k:"error",t:"Unhandled promise rejection: "+fmt(e.reason)})});
window.__cwPost=post;
})();`;

  const runner = `(function(){
var TESTS=${json(o.tests ?? [])};var RUN=${o.tests ? "true" : "false"};
var SRC=${json({ html: o.html, css: o.css, js: o.js })};
window.addEventListener("load",function(){setTimeout(function(){
window.__cwPost("ready");
if(!RUN)return;
var ctx={doc:document,win:window,html:SRC.html,css:SRC.css,js:SRC.js,logs:window.__cwLogs.slice()};
var results=TESTS.map(function(t){try{var r=(new Function("ctx",t.code))(ctx);return{id:t.id,pass:r===true,msg:typeof r==="string"?r:undefined}}catch(e){return{id:t.id,pass:false,msg:"Your code caused an error: "+e.message}}});
window.__cwPost("tests",{results:results});
},30)});
})();`;

  // Learner HTML first (so a full document keeps its own doctype), then our scripts appended after it.
  return (
    o.html +
    `\n<script>${escScript(bridge)}</script>` +
    (o.css.trim() ? `\n<style>${o.css.replace(/<\/style/gi, "<\\/style")}</style>` : "") +
    (o.js.trim() ? `\n<script>${escScript(o.js)}</script>` : "") +
    `\n<script>${escScript(runner)}</script>`
  );
}
