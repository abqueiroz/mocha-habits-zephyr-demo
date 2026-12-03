import { i as __toESM, t as __commonJSMin } from "./chunks/rolldown-runtime-BuRBZLzk.js";
import { A as Put, B as isObject, C as Body, D as Get, E as Delete, G as CONTROLLER_WATERMARK, H as isString$1, I as Inject, J as PATH_METADATA, K as HOST_METADATA, M as Global, N as Optional, O as Patch, P as Injectable, T as Query, U as isUndefined, X as VERSION_METADATA, Y as SCOPE_OPTIONS_METADATA, _ as NotFoundException, d as Logger, j as Module, k as Post, o as require_cjs, q as HTTP_CODE_METADATA, s as ParseUUIDPipe, t as NestFactory, w as Param, y as BadRequestException } from "./chunks/core-_zqI5RaK.js";
import { resolve } from "path";
import * as fs from "fs";
import { randomUUID } from "crypto";
import { A as number, D as number$1, F as flattenError, M as preprocess, N as string, O as ZodISODate, P as _isoDate, a as asc, c as gte, d as lt, f as lte, i as envSchema, j as object, k as _enum, l as inArray, n as Pool, o as and, p as or, s as eq, t as drizzle, u as isNull, x as sql } from "./chunks/driver-C7DGKH2k.js";
import { a as dayOfWeek, c as goalProgress, d as streakFreezes, f as users, i as dateIn, l as goals, n as computeObjective, o as periodBounds, p as generatePublicId, r as addDays, s as checkIns, t as seedDemoData, u as schema_exports } from "./chunks/seed-demo-BDkDSGks.js";
import { t as runMigrations } from "./chunks/run-migrations--24wndvN.js";
import { createRequire as __createRequire } from "node:module";
function __require() {
	const require = __createRequire(import.meta.url);
	__require = () => require;
	return require;
}
// ../node_modules/.pnpm/@nestjs+common@12.6.3_reflect-metadata@0.2.2_rxjs@7.8.2_supports-color@7.2.0/node_modules/@nestjs/common/decorators/core/controller.decorator.js
/**
* Decorator that marks a class as a Nest controller that can receive inbound
* requests and produce responses.
*
* An HTTP Controller responds to inbound HTTP Requests and produces HTTP Responses.
* It defines a class that provides the context for one or more related route
* handlers that correspond to HTTP request methods and associated routes
* for example `GET /api/profile`, `POST /users/resume`
*
* A Microservice Controller responds to requests as well as events, running over
* a variety of transports [(read more here)](https://docs.nestjs.com/microservices/basics).
* It defines a class that provides a context for one or more message or event
* handlers.
*
* @param prefixOrOptions a `route path prefix` or a `ControllerOptions` object.
* A `route path prefix` is pre-pended to the path specified in any request decorator
* in the class. `ControllerOptions` is an options configuration object specifying:
* - `scope` - symbol that determines the lifetime of a Controller instance.
* [See Scope](https://docs.nestjs.com/fundamentals/injection-scopes#usage) for
* more details.
* - `prefix` - string that defines a `route path prefix`.  The prefix
* is pre-pended to the path specified in any request decorator in the class.
* - `version` - string, array of strings, or Symbol that defines the version
* of all routes in the class. [See Versioning](https://docs.nestjs.com/techniques/versioning)
* for more details.
*
* @see [Routing](https://docs.nestjs.com/controllers#routing)
* @see [Controllers](https://docs.nestjs.com/controllers)
* @see [Microservices](https://docs.nestjs.com/microservices/basics#request-response)
* @see [Scope](https://docs.nestjs.com/fundamentals/injection-scopes#usage)
* @see [Versioning](https://docs.nestjs.com/techniques/versioning)
*
* @publicApi
*/
function Controller(prefixOrOptions) {
	const defaultPath = "/";
	const [path, host, scopeOptions, versionOptions] = isUndefined(prefixOrOptions) ? [
		defaultPath,
		void 0,
		void 0,
		void 0
	] : isString$1(prefixOrOptions) || Array.isArray(prefixOrOptions) ? [
		prefixOrOptions,
		void 0,
		void 0,
		void 0
	] : [
		prefixOrOptions.path || defaultPath,
		prefixOrOptions.host,
		{
			scope: prefixOrOptions.scope,
			durable: prefixOrOptions.durable
		},
		Array.isArray(prefixOrOptions.version) ? Array.from(new Set(prefixOrOptions.version)) : prefixOrOptions.version
	];
	return (target) => {
		Reflect.defineMetadata(CONTROLLER_WATERMARK, true, target);
		Reflect.defineMetadata(PATH_METADATA, path, target);
		Reflect.defineMetadata(HOST_METADATA, host, target);
		Reflect.defineMetadata(SCOPE_OPTIONS_METADATA, scopeOptions, target);
		Reflect.defineMetadata(VERSION_METADATA, versionOptions, target);
	};
}
// ../node_modules/.pnpm/@nestjs+common@12.6.3_reflect-metadata@0.2.2_rxjs@7.8.2_supports-color@7.2.0/node_modules/@nestjs/common/decorators/http/http-code.decorator.js
/**
* Request method Decorator.  Defines the HTTP response status code.  Overrides
* default status code for the decorated request method.
*
* @param statusCode HTTP response code to be returned by route handler.
*
* @see [Http Status Codes](https://docs.nestjs.com/controllers#status-code)
*
* @publicApi
*/
function HttpCode(statusCode) {
	return (target, key, descriptor) => {
		Reflect.defineMetadata(HTTP_CODE_METADATA, statusCode, descriptor.value);
		return descriptor;
	};
}
// ../node_modules/.pnpm/@nestjs+config@12.1.1_@nestjs+common@12.6.3_reflect-metadata@0.2.2_rxjs@7.8.2_supports-color@7.2.0__rxjs@7.8.2/node_modules/@nestjs/config/dist/config.constants.js
var import_main = (/* @__PURE__ */ __commonJSMin(((exports, module) => {
	function _resolveEscapeSequences(value) {
		return value.replace(/\\\$/g, "$");
	}
	function expandValue(value, processEnv, runningParsed) {
		const env = {
			...runningParsed,
			...processEnv
		};
		const regex = /(?<!\\)\${([^{}]+)}|(?<!\\)\$([A-Za-z_][A-Za-z0-9_]*)/g;
		let result = value;
		let match;
		const seen = /* @__PURE__ */ new Set();
		while ((match = regex.exec(result)) !== null) {
			seen.add(result);
			const [template, bracedExpression, unbracedExpression] = match;
			const expression = bracedExpression || unbracedExpression;
			const opMatch = expression.match(/(:\+|\+|:-|-)/);
			const splitter = opMatch ? opMatch[0] : null;
			const r = expression.split(splitter);
			let defaultValue;
			let value;
			const key = r.shift();
			if ([":+", "+"].includes(splitter)) {
				defaultValue = env[key] ? r.join(splitter) : "";
				value = null;
			} else {
				defaultValue = r.join(splitter);
				value = env[key];
			}
			if (value) {
				if (seen.has(value)) result = result.replace(template, defaultValue);
				else result = result.replace(template, value);
			} else result = result.replace(template, defaultValue);
			if (result === runningParsed[key]) break;
			regex.lastIndex = 0;
		}
		return result;
	}
	function expand(options) {
		const runningParsed = {};
		let processEnv = process.env;
		if (options && options.processEnv != null) processEnv = options.processEnv;
		for (const key in options.parsed) {
			let value = options.parsed[key];
			if (processEnv[key] && processEnv[key] !== value) value = processEnv[key];
			else value = expandValue(value, processEnv, runningParsed);
			options.parsed[key] = _resolveEscapeSequences(value);
			runningParsed[key] = _resolveEscapeSequences(value);
		}
		for (const processKey in options.parsed) processEnv[processKey] = options.parsed[processKey];
		return options;
	}
	module.exports.expand = expand;
})))();
/**
* Injection tokens
*/
const CONFIGURATION_SERVICE_TOKEN = Symbol("CONFIG_SERVICE");
const CONFIGURATION_TOKEN = "CONFIGURATION_TOKEN";
const CONFIGURATION_LOADER = "CONFIGURATION_LOADER";
const VALIDATED_ENV_LOADER = "VALIDATED_ENV_LOADER";
const CONFIGURATION_LOADED = Symbol("CONFIGURATION_LOADED");
const PARTIAL_CONFIGURATION_KEY = "PARTIAL_CONFIGURATION_KEY";
const VALIDATED_ENV_PROPNAME = Symbol("PROCESS_ENV_VALIDATED");
// ../node_modules/.pnpm/@nestjs+config@12.1.1_@nestjs+common@12.6.3_reflect-metadata@0.2.2_rxjs@7.8.2_supports-color@7.2.0__rxjs@7.8.2/node_modules/@nestjs/config/dist/config-loaded.module.js
var __decorate$20 = function(decorators, target, key, desc) {
	var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
	if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
	else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
	return c > 3 && r && Object.defineProperty(target, key, r), r;
};
/**
* Imported by `ConfigModule.forRoot()` only, so that a `ConfigModule` import
* without any `forRoot()` call doesn't wait for a signal that never comes.
*/
let ConfigLoadedModule = class ConfigLoadedModule {};
ConfigLoadedModule = __decorate$20([Global(), Module({
	providers: [{
		provide: CONFIGURATION_LOADED,
		useFactory: () => {
			let resolve;
			return {
				promise: new Promise((res) => resolve = res),
				resolve
			};
		}
	}],
	exports: [CONFIGURATION_LOADED]
})], ConfigLoadedModule);
// ../node_modules/.pnpm/@nestjs+config@12.1.1_@nestjs+common@12.6.3_reflect-metadata@0.2.2_rxjs@7.8.2_supports-color@7.2.0__rxjs@7.8.2/node_modules/@nestjs/config/dist/utils/get-config-token.util.js
var import_cjs = require_cjs();
/**
* @publicApi
*/
function getConfigToken(token) {
	return `CONFIGURATION(${token.toString()})`;
}
// ../node_modules/.pnpm/@nestjs+config@12.1.1_@nestjs+common@12.6.3_reflect-metadata@0.2.2_rxjs@7.8.2_supports-color@7.2.0__rxjs@7.8.2/node_modules/@nestjs/config/dist/utils/get-default-parser.util.js
var import_dist = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports, module) => {
	var I = (e, o) => () => {
		try {
			return o || e((o = { exports: {} }).exports, o), o.exports;
		} catch (t) {
			throw o = 0, t;
		}
	};
	var S = I((xe, U) => {
		function G(e) {
			return typeof e == "string" ? ![
				"false",
				"0",
				"no",
				"off",
				""
			].includes(e.toLowerCase()) : !!e;
		}
		function X(e = process.env) {
			let o = {};
			for (let t of [
				"ENCODING",
				"PATH",
				"QUIET",
				"DEBUG",
				"OVERRIDE",
				"FAST"
			]) {
				let n = e[`DOTENV_${t}`] != null ? e[`DOTENV_${t}`] : e[`DOTENV_CONFIG_${t}`];
				n != null && (o[t.toLowerCase()] = t === "ENCODING" || t === "PATH" ? n : G(n));
			}
			return o;
		}
		U.exports = {
			parseBoolean: G,
			optionsFromEnv: X
		};
	});
	var N = I((ye, x) => {
		var Y = (/* @__PURE__ */ __require())("fs"), j = (/* @__PURE__ */ __require())("path"), z = (/* @__PURE__ */ __require())("os"), { URL: Z, fileURLToPath: ee } = (/* @__PURE__ */ __require())("url"), { parseBoolean: k, optionsFromEnv: B } = S(), te = /(?:^|^)\s*(?:export\s+)?([\w.-]+)(?:\s*=\s*?|:\s+?)(\s*'(?:\\'|[^'])*'|\s*"(?:\\"|[^"])*"|\s*`(?:\\`|[^`])*`|[^#\r\n]+)?\s*(?:#.*)?(?:$|$)/gm, b = /* @__PURE__ */ new Uint8Array(256);
		for (let e = 48; e <= 57; e++) b[e] = 1;
		for (let e = 65; e <= 90; e++) b[e] = 1;
		for (let e = 97; e <= 122; e++) b[e] = 1;
		b[45] = 1;
		b[46] = 1;
		b[95] = 1;
		function re(e) {
			let o = {}, t = e.toString();
			t = t.replace(/\r\n?/gm, `
`);
			let n;
			for (; (n = te.exec(t)) != null;) {
				let r = n[1], s = n[2] || "";
				s = s.trim();
				let i = s[0];
				s = s.replace(/^(['"`])([\s\S]*)\1$/gm, "$2"), i === "\"" && (s = s.replace(/\\n/g, `
`), s = s.replace(/\\r/g, "\r")), o[r] = s;
			}
			return o;
		}
		function w(e) {
			return e <= 32 ? e === 32 || e >= 9 && e <= 13 : e >= 160 && (e === 160 || e === 5760 || e >= 8192 && e <= 8202 || e === 8232 || e === 8233 || e === 8239 || e === 8287 || e === 12288 || e === 65279);
		}
		function O(e) {
			return e === 10 || e === 8232 || e === 8233;
		}
		function oe(e) {
			let o = {}, t = typeof e == "string" ? e : e.toString();
			t.indexOf("\r") !== -1 && (t = t.replace(/\r\n?/g, `
`));
			let n = t.length, r = 0;
			for (; r < n;) {
				let s = t.charCodeAt(r);
				for (; r < n && w(s);) r++, s = t.charCodeAt(r);
				if (r >= n) break;
				if (s === 35) {
					for (; r < n && !O(t.charCodeAt(r));) r++;
					continue;
				}
				let i = -1;
				if (s === 101 && r + 6 < n && t.charCodeAt(r + 1) === 120 && t.charCodeAt(r + 2) === 112 && t.charCodeAt(r + 3) === 111 && t.charCodeAt(r + 4) === 114 && t.charCodeAt(r + 5) === 116) {
					if (w(t.charCodeAt(r + 6))) {
						let d = r + 7;
						for (; d < n && w(t.charCodeAt(d));) d++;
						b[t.charCodeAt(d)] && (i = r + 6, r = d);
					} else s = t.charCodeAt(r);
				}
				let l = r, u = 0;
				for (; r < n && (u = t.charCodeAt(r), b[u]);) r++;
				if (r === l) {
					for (; r < n && !O(t.charCodeAt(r));) r++;
					continue;
				}
				let p = t.slice(l, r), f = r;
				if (r >= n && (u = 0), w(u)) do
					r++, u = r < n ? t.charCodeAt(r) : 0;
				while (w(u));
				if (u === 61) r++;
				else if (u === 58 && r === f && r + 1 < n && w(t.charCodeAt(r + 1))) r += 2;
				else {
					for (r = i === -1 ? f : i; r < n && !O(t.charCodeAt(r));) r++;
					continue;
				}
				let c = r, a = r;
				for (; a < n && w(t.charCodeAt(a));) a++;
				let g = t.charCodeAt(a), h, y = !1;
				if (g === 39 || g === 34 || g === 96) {
					let C = t[a], d = t.indexOf(C, a + 1), m = -1, v = -1;
					for (; d !== -1;) {
						let q = t.charCodeAt(d - 1) === 92, A = d + 1;
						for (; A < n && !O(t.charCodeAt(A)) && w(t.charCodeAt(A));) A++;
						if ((A === n || O(t.charCodeAt(A)) || t.charCodeAt(A) === 35) && (m = d, v = A), !q) break;
						d = t.indexOf(C, d + 1);
					}
					if (m !== -1) {
						if (h = t.slice(a + 1, m), r = v, t.charCodeAt(r) === 35) for (; r < n && !O(t.charCodeAt(r));) r++;
						y = !0;
					}
				}
				if (!y) {
					let C = t.indexOf(`
`, c);
					C === -1 && (C = n);
					let d = t.indexOf("#", c);
					(d === -1 || d > C) && (d = C);
					let m = c, v = d;
					for (; m < v && w(t.charCodeAt(m));) m++;
					for (; v > m && w(t.charCodeAt(v - 1));) v--;
					let q = t.charCodeAt(m);
					if (v - m >= 2 && (q === 39 || q === 34 || q === 96) && t.charCodeAt(v - 1) === q ? h = t.slice(m + 1, v - 1) : h = t.slice(m, v), r = d, d < C) for (; r < n && !O(t.charCodeAt(r));) r++;
				}
				g === 34 && (y || a < r) && h.indexOf("\\") !== -1 && (h = h.replace(/\\n/g, `
`).replace(/\\r/g, "\r")), o[p] = h;
			}
			return o;
		}
		function ne(e, o) {
			return o && k(o.fast) ? oe(e) : re(e);
		}
		function T(e) {
			console.log(`\u2506 ${e}`);
		}
		function se(e) {
			console.error(`\u25C7 ${e}`);
		}
		function V(e) {
			return e[0] === "~" ? j.join(z.homedir(), e.slice(1)) : e;
		}
		function ie(e = {}) {
			return {
				...B(),
				...e
			};
		}
		function ce(e) {
			e = ie(e);
			let o = j.resolve(process.cwd(), ".env"), t = "utf8", n = process.env;
			e && e.processEnv != null && (n = e.processEnv);
			let r = k(e && e.debug);
			e && e.encoding ? t = e.encoding : r && T("no encoding is specified (UTF-8 is used by default)");
			let s = [o];
			if (e && e.path) if (!Array.isArray(e.path)) s = [V(e.path)];
			else {
				s = [];
				for (let c of e.path) s.push(V(c));
			}
			let i, l = {}, u = { fast: e.fast };
			for (let c of s) try {
				let a = E.parse(Y.readFileSync(c, { encoding: t }), u);
				E.populate(l, a, e);
			} catch (a) {
				r && T(`failed to load ${c} ${a.message}`), i = a;
			}
			let p = E.populate(n, l, e), f = k(Object.prototype.hasOwnProperty.call(e, "quiet") ? e.quiet : B(n).quiet);
			if (r || !f) {
				let c = Object.keys(p).length, a = [];
				for (let g of s) try {
					let h = j.relative(process.cwd(), g instanceof Z ? ee(g) : g);
					a.push(h);
				} catch (h) {
					r && T(`failed to load ${g} ${h.message}`), i = h;
				}
				se(`injected env (${c}) from ${a.join(",")}`);
			}
			return i ? {
				parsed: l,
				error: i
			} : { parsed: l };
		}
		function ae(e) {
			return E.configDotenv(e);
		}
		function le(e, o, t = {}) {
			let n = !!(t && t.debug), r = !!(t && t.override), s = {};
			if (e === null || typeof e != "object" || o === null || typeof o != "object") {
				let i = /* @__PURE__ */ new Error("OBJECT_REQUIRED: Please check the processEnv argument being passed to populate");
				throw i.code = "OBJECT_REQUIRED", i;
			}
			for (let i of Object.keys(o)) Object.prototype.hasOwnProperty.call(e, i) ? (r === !0 && (e[i] = o[i], s[i] = o[i]), n && T(r === !0 ? `"${i}" is already defined and WAS overwritten` : `"${i}" is already defined and was NOT overwritten`)) : (e[i] = o[i], s[i] = o[i]);
			return s;
		}
		var E = {
			configDotenv: ce,
			config: ae,
			parse: ne,
			populate: le
		};
		x.exports.configDotenv = E.configDotenv;
		x.exports.config = E.config;
		x.exports.parse = E.parse;
		x.exports.populate = E.populate;
		x.exports = E;
	});
	var M = I((Te, W) => {
		var _ = (/* @__PURE__ */ __require())("child_process"), fe = (/* @__PURE__ */ __require())("fs"), L = (/* @__PURE__ */ __require())("path");
		function ue(e) {
			let o = ["\""], t = 0;
			for (let n of e) {
				if (n === "\\") {
					t++;
					continue;
				}
				n === "\"" ? o.push("\\".repeat(t * 2 + 1), "\"") : o.push("\\".repeat(t), n), t = 0;
			}
			return o.push("\\".repeat(t * 2), "\""), o.join("");
		}
		function H(e, o = 1) {
			for (let t = 0; t < o; t++) {
				let n = [];
				for (let r of e) {
					let s = r.charCodeAt(0), i = s >= 48 && s <= 57 || s >= 65 && s <= 90 || s >= 97 && s <= 122, l = "\\/:._-".includes(r);
					!i && !l && s < 128 && n.push("^"), n.push(r);
				}
				e = n.join("");
			}
			return e;
		}
		function P(e, o) {
			let t = Object.keys(e).reverse().find((n) => n.toUpperCase() === o);
			return t === void 0 ? void 0 : e[t];
		}
		function de(e, o, t) {
			let n = (P(o, "PATHEXT") || ".COM;.EXE;.BAT;.CMD").split(";").filter(Boolean), s = n.some((l) => e.toLowerCase().endsWith(l.toLowerCase())) ? ["", ...n] : [...n, ""], i = /[\\/]/.test(e) ? [t] : [t, ...(P(o, "PATH") || "").split(";")];
			for (let l of i) for (let u of s) {
				let p = L.resolve(t, l.replace(/^"|"$/g, ""), e + u);
				try {
					if (fe.statSync(p).isFile()) return p;
				} catch {}
			}
		}
		function pe(e, o, t) {
			if (process.platform !== "win32") return _.spawn(e, o, t);
			let n = t.env || process.env, r = de(e, n, t.cwd || process.cwd());
			if (r && /\.(?:exe|com)$/i.test(r)) return _.spawn(r, o, t);
			let s = /\.(?:bat|cmd)$/i.test(r || e), i = [H(L.normalize(r || e))];
			for (let u of o) i.push(H(ue(u), s ? 2 : 1));
			let l = i.join(" ");
			return _.spawn(P(n, "COMSPEC") || "cmd.exe", [
				"/d",
				"/v:off",
				"/s",
				"/c",
				`"${l}"`
			], {
				...t,
				windowsVerbatimArguments: !0
			});
		}
		W.exports = pe;
	});
	var K = I(($e, F) => {
		var he = (/* @__PURE__ */ __require())("fs"), ge = (/* @__PURE__ */ __require())("os"), Q = (/* @__PURE__ */ __require())("path"), me = (/* @__PURE__ */ __require())("child_process"), ve = M(), R = N(), { optionsFromEnv: Ce } = S();
		function $() {
			console.log([
				"Usage: dotenv run [--help] [-q|--quiet] [--debug] [--override] [--fast] [-f|--file <paths>] [--] <command> [args...]",
				"",
				"Run a command with environment variables from a .env file.",
				"Place dotenv options before the command; all following arguments go to the command.",
				"",
				"Options:",
				"  -f, --file <paths>  .env paths, comma-separated or repeated (default: .env)",
				"  -q, --quiet suppress the injected env message",
				"  --debug     enable debug logging",
				"  --override  override existing environment variables",
				"  --fast      use the faster character-scanner parser",
				"",
				"Environment variables (DOTENV_CONFIG_* names remain as fallbacks):",
				"  DOTENV_PATH, DOTENV_ENCODING, DOTENV_QUIET,",
				"  DOTENV_DEBUG, DOTENV_OVERRIDE,",
				"  DOTENV_FAST"
			].join(`
`));
		}
		function we(e) {
			let o = [], t = !1, n, r, s, i, l = -1;
			for (let p = 0; p < e.length; p++) {
				let f = e[p];
				if (f === "--") {
					l = p + 1;
					break;
				}
				if (f === "--help" || f === "-h") return { help: !0 };
				if (f === "--quiet" || f === "-q") {
					n = !0;
					continue;
				}
				if (f === "--debug") {
					r = !0;
					continue;
				}
				if (f === "--override") {
					s = !0;
					continue;
				}
				if (f === "--fast") {
					i = !0;
					continue;
				}
				if (f === "-f" || f === "--file" || f.startsWith("-f=") || f.startsWith("--file=")) {
					let c = f.indexOf("="), a = c === -1 ? f : f.slice(0, c), g = c === -1 ? e[++p] : f.slice(c + 1);
					if (!g || g === "--") return { error: `${a} requires a path` };
					let h = g.split(",").map((y) => y.trim()).filter(Boolean);
					if (h.length === 0) return { error: `${a} requires a path` };
					o.push(...h), t = !0;
					continue;
				}
				if (f.startsWith("-")) return { error: `unknown option: ${f}` };
				l = p;
				break;
			}
			let u = l === -1 ? [] : e.slice(l);
			return {
				paths: o,
				pathSet: t,
				quiet: n,
				debug: r,
				override: s,
				fast: i,
				command: u
			};
		}
		function Ee(e) {
			return e[0] === "~" ? Q.join(ge.homedir(), e.slice(1)) : e;
		}
		function Ae(e) {
			let o = Ce(), t = {
				encoding: o.encoding || "utf8",
				quiet: o.quiet === !0,
				debug: o.debug === !0,
				override: o.override === !0,
				fast: o.fast === !0,
				paths: [".env"],
				defaultPath: !0
			};
			return o.path != null && (t.paths = [o.path], t.defaultPath = !1), e.pathSet && (t.paths = e.paths, t.defaultPath = !1), e.quiet != null && (t.quiet = e.quiet), e.debug != null && (t.debug = e.debug), e.override != null && (t.override = e.override), e.fast != null && (t.fast = e.fast), t;
		}
		function be(e) {
			let o = {}, t = [], n = {
				override: e.override,
				debug: e.debug
			};
			for (let s of e.paths) {
				let i = Q.resolve(process.cwd(), Ee(s));
				try {
					let l = R.parse(he.readFileSync(i, { encoding: e.encoding }), { fast: e.fast });
					R.populate(o, l, n), t.push(s);
				} catch (l) {
					if (e.debug && console.log(`\u2506 failed to load ${s} ${l.message}`), !(e.defaultPath && l.code === "ENOENT")) throw l;
				}
			}
			return {
				injected: R.populate(process.env, o, n),
				loadedPaths: t
			};
		}
		function J(e) {
			let o = e[0];
			if (o === "--help" || o === "-h") {
				$();
				return;
			}
			if (o !== "run") {
				$(), process.exitCode = 1;
				return;
			}
			let t = we(e.slice(1));
			if (t.help) {
				$();
				return;
			}
			if (t.error) {
				console.error(`dotenv: ${t.error}`), $(), process.exitCode = 1;
				return;
			}
			if (t.command.length === 0) {
				$(), process.exitCode = 1;
				return;
			}
			let n = Ae(t);
			try {
				let c = be(n);
				if (!n.quiet) {
					let a = `\u25C7 injected env (${Object.keys(c.injected).length})`;
					c.loadedPaths.length > 0 && (a += ` from ${c.loadedPaths.join(", ")}`), console.error(a);
				}
			} catch (c) {
				console.error(`dotenv: ${c.message}`), process.exitCode = 1;
				return;
			}
			let r = !!process.stdin.isTTY, s = process.platform !== "win32" && !r, i = ve(t.command[0], t.command.slice(1), {
				stdio: "inherit",
				detached: s
			}), l = /* @__PURE__ */ new Map(), u = 0;
			function p(c) {
				if (!(!i.pid || i.exitCode !== null || i.signalCode !== null)) {
					if (process.platform === "win32") {
						me.spawnSync("taskkill", [
							"/pid",
							String(i.pid),
							"/T",
							"/F"
						], { stdio: "ignore" });
						return;
					}
					try {
						process.kill(s ? -i.pid : i.pid, c);
					} catch (a) {
						if (a.code !== "ESRCH") throw a;
					}
				}
			}
			function f() {
				for (let [c, a] of l) process.removeListener(c, a);
			}
			for (let c of [
				"SIGINT",
				"SIGTERM",
				"SIGHUP",
				"SIGQUIT"
			]) {
				let a = () => {
					if (c === "SIGINT") {
						if (u++, r && process.platform !== "win32" && u === 1) return;
						if (u > 1) {
							p(u === 2 ? "SIGTERM" : "SIGKILL");
							return;
						}
					}
					p(c);
				};
				l.set(c, a), process.on(c, a);
			}
			i.on("error", function(c) {
				f(), console.error(`dotenv: ${c.message}`), process.exitCode = 1;
			}), i.on("exit", function(c, a) {
				f(), typeof c == "number" ? process.exit(c) : (setInterval(() => {}, 1e3), process.kill(process.pid, a));
			});
		}
		F.exports = J;
		(/* @__PURE__ */ __require()).main === F && J(process.argv.slice(2));
	});
	var D = N();
	var Oe = K();
	module.exports = D;
	module.exports.config = D.config;
	module.exports.configDotenv = D.configDotenv;
	module.exports.parse = D.parse;
	module.exports.populate = D.populate;
	(/* @__PURE__ */ __require()).main === module && Oe(process.argv.slice(2));
})))(), 1);
const getDefaultParser = () => import_dist.parse;
// ../node_modules/.pnpm/es-toolkit@1.53.1/node_modules/es-toolkit/dist/compat/_internal/toKey.mjs
/**
* Converts `value` to a string key if it's not a string or symbol.
*
* @private
* @param {unknown} value The value to inspect.
* @returns {string|symbol} Returns the key.
*/
function toKey(value) {
	var _value$valueOf;
	if (typeof value === "string" || typeof value === "symbol") return value;
	if (Object.is(value === null || value === void 0 || (_value$valueOf = value.valueOf) === null || _value$valueOf === void 0 ? void 0 : _value$valueOf.call(value), -0)) return "-0";
	return String(value);
}
// ../node_modules/.pnpm/es-toolkit@1.53.1/node_modules/es-toolkit/dist/compat/predicate/isSymbol.mjs
/**
* Check whether a value is a symbol.
*
* This function can also serve as a type predicate in TypeScript, narrowing the type of the argument to `symbol`.
*
* @param value The value to check.
* @returns Returns `true` if `value` is a symbol, else `false`.
* @example
* isSymbol(Symbol.iterator);
* // => true
*
* isSymbol('abc');
* // => false
*/
function isSymbol(value) {
	return typeof value === "symbol" || value instanceof Symbol;
}
// ../node_modules/.pnpm/es-toolkit@1.53.1/node_modules/es-toolkit/dist/compat/_internal/baseToString.mjs
/**
* Converts `value` to a string like Lodash's `baseToString`.
*
* Unlike `toString`, `null` and `undefined` are not special-cased, so `null` becomes `'null'`.
*
* @param value - The value to convert.
* @returns The converted string.
*/
function baseToString(value) {
	if (typeof value === "string") return value;
	if (Array.isArray(value)) {
		let result = "";
		for (let i = 0; i < value.length; i++) {
			if (i > 0) result += ",";
			result += baseToString(value[i]);
		}
		return result;
	}
	if (isSymbol(value)) return value.toString();
	const result = value + "";
	if (result === "0" && Object.is(Number(value), -0)) return "-0";
	return result;
}
// ../node_modules/.pnpm/es-toolkit@1.53.1/node_modules/es-toolkit/dist/compat/util/toString.mjs
/**
* Converts `value` to a string.
*
* An empty string is returned for `null` and `undefined` values.
* The sign of `-0` is preserved.
*
* @param value - The value to convert.
* @returns Returns the converted string.
*
* @example
* toString(null) // returns ''
* toString(undefined) // returns ''
* toString(-0) // returns '-0'
* toString([1, 2, -0]) // returns '1,2,-0'
* toString([Symbol('a'), Symbol('b')]) // returns 'Symbol(a),Symbol(b)'
*/
function toString(value) {
	if (value == null) return "";
	return baseToString(value);
}
// ../node_modules/.pnpm/es-toolkit@1.53.1/node_modules/es-toolkit/dist/compat/util/toPath.mjs
/**
* Converts a deep key string into an array of path segments.
*
* This function takes a string representing a deep key (e.g., 'a.b.c' or 'a[b][c]') and breaks it down into an array of strings, each representing a segment of the path.
*
* @param deepKey - The deep key string to convert.
* @returns An array of strings, each representing a segment of the path.
*
* Examples:
*
* toPath('a.b.c') // Returns ['a', 'b', 'c']
* toPath('a[b][c]') // Returns ['a', 'b', 'c']
* toPath('.a.b.c') // Returns ['', 'a', 'b', 'c']
* toPath('a["b.c"].d') // Returns ['a', 'b.c', 'd']
* toPath('') // Returns []
* toPath('.a[b].c.d[e]["f.g"].h') // Returns ['', 'a', 'b', 'c', 'd', 'e', 'f.g', 'h']
*/
function toPath(deepKey) {
	if (Array.isArray(deepKey)) return deepKey.map(toKey);
	if (typeof deepKey === "symbol") return [deepKey];
	deepKey = toString(deepKey);
	const result = [];
	const length = deepKey.length;
	if (length === 0) return result;
	let index = 0;
	let key = "";
	let quoteChar = "";
	let bracket = false;
	let bracketHadQuote = false;
	const bracketNumberRegex = /^-?\d+(?:\.\d+)?$/;
	if (deepKey.charCodeAt(0) === 46) result.push("");
	while (index < length) {
		const char = deepKey[index];
		if (quoteChar) {
			if (char === "\\" && index + 1 < length) {
				index++;
				key += deepKey[index];
			} else if (char === quoteChar) quoteChar = "";
			else key += char;
		} else if (bracket) {
			if (char === "\"" || char === "'") {
				quoteChar = char;
				bracketHadQuote = true;
			} else if (char === "]") {
				bracket = false;
				if (!bracketHadQuote && key.includes(".") && !bracketNumberRegex.test(key)) {
					const segments = key.split(".");
					for (let i = 0; i < segments.length; i++) if (segments[i] !== "") result.push(segments[i]);
				} else result.push(key);
				key = "";
			} else key += char;
		} else if (char === "[") {
			bracket = true;
			bracketHadQuote = false;
			if (key) {
				result.push(key);
				key = "";
			}
		} else if (char === ".") {
			if (key) {
				result.push(key);
				key = "";
			}
			const next = deepKey[index + 1];
			if (next === void 0 || next === ".") result.push("");
		} else key += char;
		index++;
	}
	if (key) result.push(key);
	return result;
}
// ../node_modules/.pnpm/@nestjs+config@12.1.1_@nestjs+common@12.6.3_reflect-metadata@0.2.2_rxjs@7.8.2_supports-color@7.2.0__rxjs@7.8.2/node_modules/@nestjs/config/dist/utils/property-path.util.js
/**
* Prototypes shared by every value of their type in the process. A property
* path never resolves to a member inherited from one of them (e.g.
* "flags.hasOwnProperty" or "constructor.prototype"), so that a path built
* from user input can neither read nor write a built-in
*/
const SHARED_PROTOTYPES = /* @__PURE__ */ new Set([
	...[
		Object,
		Function,
		Array,
		String,
		Number,
		Boolean,
		Symbol,
		BigInt,
		Date,
		RegExp,
		Error,
		Map,
		Set,
		WeakMap,
		WeakSet,
		Promise,
		ArrayBuffer,
		SharedArrayBuffer,
		DataView,
		Int8Array,
		Uint8Array,
		Uint8ClampedArray,
		Int16Array,
		Uint16Array,
		Int32Array,
		Uint32Array,
		Float32Array,
		Float64Array,
		BigInt64Array,
		BigUint64Array,
		Buffer
	].map((constructor) => constructor.prototype),
	Object.getPrototypeOf(Uint8Array.prototype),
	Object.getPrototypeOf(Object.getPrototypeOf([][Symbol.iterator]()))
]);
const UNSAFE_KEYS = /* @__PURE__ */ new Set([
	"__proto__",
	"constructor",
	"prototype"
]);
const hasOwn = Function.prototype.call.bind(Object.prototype.hasOwnProperty);
/**
* Returns whether "key" can be read from "target" as part of a property path:
* an own property, or one inherited from a prototype that is not a built-in
* (e.g. a getter of a class instance returned by a "load" factory).
*/
function isReachable(target, key) {
	if (hasOwn(target, key)) return true;
	if (UNSAFE_KEYS.has(key)) return false;
	let owner = Object.getPrototypeOf(target);
	while (owner && !hasOwn(owner, key)) owner = Object.getPrototypeOf(owner);
	return !!owner && !SHARED_PROTOTYPES.has(owner);
}
/**
* Returns the first key of a property path (e.g. "database" for
* "database.host"), or the path itself if "object" has it as a key.
*/
function getRootKey(object, path) {
	return object === null || object === void 0 ? path : toSegments(Object(object), path)[0];
}
function toSegments(object, path) {
	if (typeof path !== "string" || isReachable(object, path)) return [path];
	const segments = toPath(path);
	return segments.length > 1 ? segments : [path];
}
function isIndex(key) {
	return typeof key === "string" && /^(?:0|[1-9]\d*)$/.test(key);
}
/**
* Resolves a property path (e.g. "database.host") against "object".
* Members inherited from built-in prototypes resolve to `undefined`.
*/
function getProperty(object, path) {
	return resolveProperty(object, path).value;
}
/**
* Resolves a property path (e.g. "database.host") against "object". "found"
* tells a path whose value is `undefined` from one that doesn't exist.
*/
function resolveProperty(object, path) {
	if (object === null || object === void 0) return {
		found: false,
		value: void 0
	};
	let current = object;
	for (const key of toSegments(Object(object), path)) {
		if (current === null || current === void 0) return {
			found: false,
			value: void 0
		};
		const target = Object(current);
		if (!isReachable(target, key)) return {
			found: false,
			value: void 0
		};
		current = target[key];
	}
	return {
		found: true,
		value: current
	};
}
/**
* Sets the value at a property path (e.g. "database.host") of "object",
* creating the missing objects on the way. Only own properties are descended
* into, so the write can't land on a built-in shared by the whole process.
* Paths through "__proto__", "constructor" or "prototype" are ignored.
*/
function setProperty(object, path, value) {
	const segments = toSegments(object, path);
	if (segments.some((key) => UNSAFE_KEYS.has(key))) return;
	let current = object;
	for (let i = 0; i < segments.length - 1; i++) {
		const key = segments[i];
		let next = hasOwn(current, key) ? current[key] : void 0;
		if (typeof next !== "object" || next === null) {
			next = isIndex(segments[i + 1]) ? [] : {};
			current[key] = next;
		}
		current = next;
	}
	current[segments[segments.length - 1]] = value;
}
// ../node_modules/.pnpm/@nestjs+config@12.1.1_@nestjs+common@12.6.3_reflect-metadata@0.2.2_rxjs@7.8.2_supports-color@7.2.0__rxjs@7.8.2/node_modules/@nestjs/config/dist/utils/read-env-files.util.js
/**
* Reads and parses env files. A variable defined in more than one file gets
* its value from the first file that defines it. The variables of the first
* file come first, so that chains of references are expanded in file order.
*/
function readEnvFiles(envFilePaths, parser) {
	const config = {};
	for (const envFilePath of envFilePaths) {
		if (!fs.existsSync(envFilePath)) continue;
		const parsed = parser(fs.readFileSync(envFilePath));
		for (const [key, value] of Object.entries(parsed)) {
			if (key === "__proto__" || hasOwn(config, key)) continue;
			if (typeof value === "string" && value.includes("\0")) throw new Error(`Environment variable "${key}" in "${envFilePath}" contains a NUL character`);
			config[key] = value;
		}
	}
	return config;
}
// ../node_modules/.pnpm/@nestjs+config@12.1.1_@nestjs+common@12.6.3_reflect-metadata@0.2.2_rxjs@7.8.2_supports-color@7.2.0__rxjs@7.8.2/node_modules/@nestjs/config/dist/config.service.js
var __decorate$19 = function(decorators, target, key, desc) {
	var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
	if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
	else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
	return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata$10 = function(k, v) {
	if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param$10 = function(paramIndex, decorator) {
	return function(target, key) {
		decorator(target, key, paramIndex);
	};
};
const ENV_REFERENCE_REGEX = /\\\$|\$\{([^{}:+-]+)(?:(:?[-+])([^{}]*))?\}|\$([A-Za-z_]\w*)/g;
const MAX_EXPANDED_LENGTH = 131072;
/**
* @publicApi
*/
let ConfigService = class ConfigService {
	set isCacheEnabled(value) {
		this._isCacheEnabled = value;
	}
	get isCacheEnabled() {
		return this._isCacheEnabled;
	}
	set skipProcessEnv(value) {
		this._skipProcessEnv = value;
	}
	get skipProcessEnv() {
		return this._skipProcessEnv;
	}
	constructor(internalConfig = {}) {
		this.internalConfig = internalConfig;
		this.cache = /* @__PURE__ */ new Map();
		this._changes$ = new import_cjs.Subject();
		this._skipProcessEnv = false;
		this._isCacheEnabled = false;
		this.envFilePaths = [];
		this.envFileConfig = {};
		this.predefinedEnv = /* @__PURE__ */ new Map();
		this.explicitlySetKeys = /* @__PURE__ */ new Set();
		this.parser = getDefaultParser();
	}
	/**
	* Returns a stream of configuration changes.
	* Each event contains the attribute path, the old value and the new value.
	*/
	get changes$() {
		return this._changes$.asObservable();
	}
	/**
	* Get a configuration value (either custom configuration or process environment variable)
	* based on property path (you can use dot notation to traverse nested object, e.g. "database.host").
	* It returns a default value if the key does not exist.
	* @param propertyPath
	* @param defaultValueOrOptions
	*/
	get(propertyPath, defaultValueOrOptions, options) {
		const internalValue = this.getFromInternalConfig(propertyPath);
		if (!isUndefined(internalValue)) return internalValue;
		const defaultValue = this.isGetOptionsObject(defaultValueOrOptions) && !options ? void 0 : defaultValueOrOptions;
		const validatedEnvValue = this.validatedEnv?.resolve(propertyPath);
		if (validatedEnvValue?.found) return isUndefined(validatedEnvValue.value) ? defaultValue : validatedEnvValue.value;
		if (!this._skipProcessEnv) {
			const processEnvValue = this.getFromProcessEnv(propertyPath, defaultValue);
			if (!isUndefined(processEnvValue)) return processEnvValue;
		}
		return defaultValue;
	}
	/**
	* Get a configuration value (either custom configuration or process environment variable)
	* based on property path (you can use dot notation to traverse nested object, e.g. "database.host").
	* It returns a default value if the key does not exist.
	* If the default value is undefined an exception will be thrown.
	* @param propertyPath
	* @param defaultValueOrOptions
	*/
	getOrThrow(propertyPath, defaultValueOrOptions, options) {
		const value = this.get(propertyPath, defaultValueOrOptions, options);
		if (isUndefined(value)) throw new TypeError(`Configuration key "${propertyPath.toString()}" does not exist`);
		return value;
	}
	/**
	* Sets a configuration value based on property path.
	* @param propertyPath
	* @param value
	*/
	set(propertyPath, value) {
		const oldValue = this.get(propertyPath);
		const interpolatedEnv = typeof propertyPath === "string" ? this.getInterpolatedEnv(propertyPath, String(value)) : /* @__PURE__ */ new Map();
		setProperty(this.internalConfig, propertyPath, value);
		if (typeof propertyPath === "string") {
			this.explicitlySetKeys.add(propertyPath);
			this.setEnv(propertyPath, String(value));
			this.loadedEnv?.set(propertyPath, String(value));
			interpolatedEnv.forEach((updated, key) => this.setInterpolatedEnv(key, updated));
		}
		if (this.isCacheEnabled) this.setInCacheIfDefined(propertyPath, value);
		this._changes$.next({
			path: propertyPath,
			oldValue,
			newValue: value
		});
	}
	/**
	* Sets env file paths from `config.module.ts` to parse.
	* The files are read once, when this method is called.
	* @param paths
	* @deprecated `ConfigModule.forRoot()` passes the variables it loaded instead.
	*/
	setEnvFilePaths(paths) {
		this.envFilePaths = paths;
		this.envFileConfig = readEnvFiles(paths, this.parser);
	}
	/**
	* Sets parser from `config.module.ts`.
	* @param parser
	* @deprecated `ConfigModule.forRoot()` passes the variables it loaded instead.
	*/
	setParser(parser) {
		this.parser = parser;
		this.envFileConfig = readEnvFiles(this.envFilePaths, parser);
	}
	setEnvFileConfig(envFileConfig) {
		this.envFileConfig = envFileConfig;
	}
	setExpansionEnv(expansionEnv) {
		this.expansionEnv = expansionEnv;
	}
	getFromCache(propertyPath, defaultValue) {
		const cachedValue = this.cache.get(propertyPath);
		return isUndefined(cachedValue) ? defaultValue : cachedValue;
	}
	get validatedEnv() {
		return this.internalConfig[VALIDATED_ENV_PROPNAME];
	}
	getFromProcessEnv(propertyPath, defaultValue) {
		if (this.isCacheEnabled && this.cache.has(propertyPath)) {
			const cachedValue = this.getFromCache(propertyPath, defaultValue);
			return !isUndefined(cachedValue) ? cachedValue : defaultValue;
		}
		const processValue = getProperty(process.env, propertyPath);
		if (this.isCacheEnabled) this.setInCacheIfDefined(propertyPath, processValue);
		return processValue;
	}
	getFromInternalConfig(propertyPath) {
		return getProperty(this.internalConfig, propertyPath);
	}
	setInCacheIfDefined(propertyPath, value) {
		if (typeof value === "undefined") return;
		this.cache.set(propertyPath, value);
	}
	isGetOptionsObject(options) {
		return options && options?.infer && Object.keys(options).length === 1;
	}
	setPredefinedEnv(predefinedEnv, loadedEnv) {
		this.predefinedEnv = predefinedEnv;
		this.loadedEnv = loadedEnv;
	}
	setEnv(key, value) {
		process.env[key] = value;
		if (this.expansionEnv) this.expansionEnv[key] = value;
	}
	expandReferences(key, value, lookup) {
		return value.replace(ENV_REFERENCE_REGEX, (match, bracedKey, operator = "", alternative = "", plainKey) => {
			if (match === "\\$") return "$";
			const name = bracedKey ?? plainKey;
			const current = name === key ? void 0 : lookup(name);
			if (operator.endsWith("+")) return current ? alternative : "";
			return current || alternative;
		});
	}
	/**
	* Returns the env file variables whose expanded value changes when
	* "propertyPath" is set to "value", with their new value
	*/
	getInterpolatedEnv(propertyPath, value) {
		const env = this.expansionEnv ?? process.env;
		const updates = /* @__PURE__ */ new Map([[propertyPath, value]]);
		const lookup = (name) => updates.has(name) ? updates.get(name) : env[name];
		for (const [k, v] of Object.entries(this.envFileConfig)) {
			const predefined = this.predefinedEnv.get(k);
			if (typeof v !== "string" || k === propertyPath || this.explicitlySetKeys.has(k) || predefined && predefined !== v) continue;
			if (![...v.matchAll(ENV_REFERENCE_REGEX)].map(([, key, , , plainKey]) => key ?? plainKey).some((ref) => updates.has(ref))) continue;
			const updated = this.expandReferences(k, v, lookup);
			if (updated === process.env[k]) continue;
			if (updated.length > MAX_EXPANDED_LENGTH) throw new Error(`Environment variable "${k}" is too long after variable expansion`);
			updates.set(k, updated);
		}
		updates.delete(propertyPath);
		return updates;
	}
	setInterpolatedEnv(key, value) {
		this.setEnv(key, value);
		this.loadedEnv?.set(key, value);
		if (this.isCacheEnabled) this.setInCacheIfDefined(key, value);
		this.validatedEnv?.update(key, value);
	}
};
ConfigService = __decorate$19([
	Injectable(),
	__param$10(0, Optional()),
	__param$10(0, Inject(CONFIGURATION_TOKEN)),
	__metadata$10("design:paramtypes", [Object])
], ConfigService);
// ../node_modules/.pnpm/@nestjs+config@12.1.1_@nestjs+common@12.6.3_reflect-metadata@0.2.2_rxjs@7.8.2_supports-color@7.2.0__rxjs@7.8.2/node_modules/@nestjs/config/dist/config-host.module.js
var __decorate$18 = function(decorators, target, key, desc) {
	var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
	if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
	else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
	return c > 3 && r && Object.defineProperty(target, key, r), r;
};
/**
* @publicApi
*/
let ConfigHostModule = class ConfigHostModule {};
ConfigHostModule = __decorate$18([Global(), Module({
	providers: [{
		provide: CONFIGURATION_TOKEN,
		useFactory: () => ({})
	}, {
		provide: CONFIGURATION_SERVICE_TOKEN,
		useClass: ConfigService
	}],
	exports: [CONFIGURATION_TOKEN, CONFIGURATION_SERVICE_TOKEN]
})], ConfigHostModule);
// ../node_modules/.pnpm/@nestjs+config@12.1.1_@nestjs+common@12.6.3_reflect-metadata@0.2.2_rxjs@7.8.2_supports-color@7.2.0__rxjs@7.8.2/node_modules/@nestjs/config/dist/utils/create-config-factory.util.js
/**
* @publicApi
*/
function createConfigProvider(factory) {
	return {
		provide: factory.KEY || getConfigToken(randomUUID()),
		useFactory: factory,
		inject: []
	};
}
// ../node_modules/.pnpm/@nestjs+config@12.1.1_@nestjs+common@12.6.3_reflect-metadata@0.2.2_rxjs@7.8.2_supports-color@7.2.0__rxjs@7.8.2/node_modules/@nestjs/config/dist/utils/get-registration-token.util.js
/**
* @publicApi
*/
function getRegistrationToken(config) {
	return config[PARTIAL_CONFIGURATION_KEY];
}
// ../node_modules/.pnpm/@nestjs+config@12.1.1_@nestjs+common@12.6.3_reflect-metadata@0.2.2_rxjs@7.8.2_supports-color@7.2.0__rxjs@7.8.2/node_modules/@nestjs/config/dist/utils/merge-configs.util.js
/**
* @publicApi
*/
function mergeConfigObject(host, partial, token) {
	if (token) {
		setProperty(host, token, partial);
		return partial;
	}
	Object.assign(host, partial);
}
// ../node_modules/.pnpm/@nestjs+config@12.1.1_@nestjs+common@12.6.3_reflect-metadata@0.2.2_rxjs@7.8.2_supports-color@7.2.0__rxjs@7.8.2/node_modules/@nestjs/config/dist/utils/validate-with-schema.util.js
/**
* Joi defaults to `allowUnknown: false` and `abortEarly: true`, which would
* reject the unrelated variables that are always present in `process.env` and
* report only the first failure. Previous versions of this package overrode
* both, so they remain the defaults for Joi schemas unless the user opts out.
*
* Joi's `pattern()` messages also quote the rejected value (`with value
* {:[.]}`), after any conversion the schema applied to it. The default
* templates below leave it out, so that a secret that fails its format rule
* doesn't end up in the bootstrap error (and the logs).
*/
const JOI_DEFAULT_LIBRARY_OPTIONS = {
	abortEarly: false,
	allowUnknown: true
};
const JOI_DEFAULT_MESSAGES = {
	"string.pattern.base": "{{#label}} fails to match the required pattern: {{#regex}}",
	"string.pattern.name": "{{#label}} fails to match the {{#name}} pattern",
	"string.pattern.invert.base": "{{#label}} matches the inverted pattern: {{#regex}}",
	"string.pattern.invert.name": "{{#label}} matches the inverted {{#name}} pattern"
};
const REDACTED = "[redacted]";
/**
* Validates config using a Standard Schema (e.g. Zod, Arktype).
* @see https://standardschema.dev/
*/
async function validateWithStandardSchema(schema, config, options) {
	const result = await schema["~standard"].validate(config, getLibraryOptions(schema, options));
	if (result.issues) return {
		error: new Error(formatIssues(result.issues, config)),
		value: config
	};
	return { value: result.value };
}
/**
* Returns the names of the variables an object schema declares, or
* `undefined` if they can't be told from the schema (e.g. a Zod object
* wrapped in a "transform").
*/
function getDeclaredKeys(schema) {
	const untypedSchema = schema;
	try {
		const keys = schema["~standard"].vendor === "joi" ? untypedSchema.describe?.().keys : untypedSchema.shape ?? untypedSchema.entries;
		return keys && typeof keys === "object" ? new Set(Object.keys(keys)) : void 0;
	} catch {
		return;
	}
}
function getLibraryOptions(schema, options) {
	if (schema["~standard"].vendor !== "joi") return options;
	const libraryOptions = options?.libraryOptions;
	return {
		...options,
		libraryOptions: {
			...JOI_DEFAULT_LIBRARY_OPTIONS,
			...libraryOptions,
			messages: {
				...JOI_DEFAULT_MESSAGES,
				...libraryOptions?.messages
			}
		}
	};
}
function formatIssues(issues, config) {
	return issues.map((issue) => {
		const message = redactValue(issue.message, getIssueValue(issue, config));
		const path = formatIssuePath(issue.path);
		return path ? `${path}: ${message}` : message;
	}).join("\n");
}
function getIssueValue(issue, config) {
	let value = config;
	for (const segment of issue.path ?? []) value = getProperty(value, typeof segment === "object" && segment !== null ? segment.key : segment);
	return issue.path?.length ? value : void 0;
}
/**
* Takes the rejected value out of the message (some schema libraries quote
* it), as it may be a secret that only has a typo
*/
function redactValue(message, value) {
	if (typeof value !== "string" || value === "") return message;
	return [
		JSON.stringify(value),
		`"${value}"`,
		`'${value}'`
	].reduce((result, quoted) => result.split(quoted).join(REDACTED), message);
}
function formatIssuePath(path) {
	return (path ?? []).map((segment) => typeof segment === "object" && segment !== null ? String(segment.key) : String(segment)).join(".");
}
// ../node_modules/.pnpm/@nestjs+config@12.1.1_@nestjs+common@12.6.3_reflect-metadata@0.2.2_rxjs@7.8.2_supports-color@7.2.0__rxjs@7.8.2/node_modules/@nestjs/config/dist/utils/validated-env.util.js
const NOT_FOUND = {
	found: false,
	value: void 0
};
/**
* Validated environment variables served by `ConfigService#get`, one layer
* per `ConfigModule.forRoot()` call. A layer holds the validator's output as
* is, so that the members of a class instance it returns keep working.
*/
var ValidatedEnv = class {
	constructor() {
		this.layers = [];
	}
	add(values, hiddenKeys, convertedKeys) {
		this.layers.push({
			values,
			hiddenKeys,
			convertedKeys
		});
	}
	/**
	* Resolves a property path. "found" with an `undefined` value means that
	* the validator removed the variable.
	*/
	resolve(path) {
		for (const layer of this.getLayers(path)) {
			const result = resolveProperty(layer.values, path);
			if (result.found) return result;
		}
		return NOT_FOUND;
	}
	/**
	* Replaces the value of a variable that is a string (a value converted by
	* validation, e.g. to a number, is not replaced, it isn't validated again).
	* The variable name is used as is, never as a path.
	*/
	update(key, value) {
		const layer = this.getLayers(key).find(({ values }) => hasOwn(values, key));
		if (layer && !Object.isFrozen(layer.values) && typeof layer.values[key] === "string") layer.values[key] = value;
	}
	/**
	* Returns the layers that may serve a path, in the order they are tried:
	* the ones that converted it (the last first), then all of them in the
	* order they were added. So a value a validator only passed through (e.g.
	* the raw form of a variable another validator converted) doesn't replace a
	* converted one.
	*/
	getLayers(path) {
		const visibleLayers = this.layers.filter(({ values, hiddenKeys }) => !hiddenKeys.has(getRootKey(values, path)));
		return [...visibleLayers.filter(({ values, convertedKeys }) => convertedKeys.has(getRootKey(values, path))).reverse(), ...visibleLayers];
	}
};
// ../node_modules/.pnpm/@nestjs+config@12.1.1_@nestjs+common@12.6.3_reflect-metadata@0.2.2_rxjs@7.8.2_supports-color@7.2.0__rxjs@7.8.2/node_modules/@nestjs/config/dist/config.module.js
var __decorate$17 = function(decorators, target, key, desc) {
	var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
	if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
	else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
	return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var ConfigModule_1;
const PREVIOUS_VALUE_PREFIX = "NESTJS_CONFIG_PREVIOUS_VALUE_OF_";
/**
* @publicApi
*/
let ConfigModule = ConfigModule_1 = class ConfigModule {
	/**
	* This promise resolves when parser completes loading environment variables.
	* When "ignoreEnvFile" is set to true, then it will resolve immediately after the
	* "ConfigModule#forRoot" method is called.
	* If "forRoot" is called more than once, it resolves once every call that is
	* in progress has loaded its environment variables.
	*/
	static get envVariablesLoaded() {
		return this._envVariablesLoaded.then(() => this.waitForPendingEnvLoads());
	}
	/**
	* Loads environment variables based on the "ignoreEnvFile" flag and "envFilePath" value.
	* Additionally, registers custom configurations globally.
	* @param options
	*/
	static async forRoot(options = {}) {
		const loadingEnv = this.loadEnv(options);
		this.pendingEnvLoads.add(loadingEnv);
		let loadedEnv;
		try {
			loadedEnv = await loadingEnv;
		} finally {
			this.pendingEnvLoads.delete(loadingEnv);
		}
		this.environmentVariablesLoadedSignal();
		return this.createDynamicModule(options, loadedEnv);
	}
	/**
	* Registers configuration object (partial registration).
	* @param config
	*/
	static forFeature(config) {
		const configProvider = createConfigProvider(config);
		return {
			module: ConfigModule_1,
			providers: [
				configProvider,
				{
					provide: ConfigService,
					useFactory: async (configService, _loader, configLoaded) => {
						await configLoaded?.promise;
						return configService;
					},
					inject: [
						CONFIGURATION_SERVICE_TOKEN,
						CONFIGURATION_LOADER,
						{
							token: CONFIGURATION_LOADED,
							optional: true
						}
					]
				},
				{
					provide: CONFIGURATION_LOADER,
					useFactory: (host, partialConfig) => {
						this.mergePartial(host, partialConfig, configProvider);
					},
					inject: [CONFIGURATION_TOKEN, configProvider.provide]
				}
			],
			exports: [ConfigService, configProvider.provide]
		};
	}
	static async loadEnv(options) {
		const envFilePaths = Array.isArray(options.envFilePath) ? options.envFilePath : [options.envFilePath || resolve(process.cwd(), ".env")];
		const parser = options.parser ?? getDefaultParser();
		const predefinedEnv = new Map(options.override ? [] : Object.entries(process.env).filter(([key, value]) => this.loadedEnv.get(key) !== value));
		const expandOptions = typeof options.expandVariables === "object" ? options.expandVariables : {};
		const envFileConfig = options.ignoreEnvFile ? {} : readEnvFiles(envFilePaths, parser);
		let config = { ...envFileConfig };
		let replaceableKeys = /* @__PURE__ */ new Set();
		if (options.expandVariables) {
			config = this.expandVariables(config, expandOptions, options.override);
			replaceableKeys = new Set(options.override ? [] : Object.keys(config).filter((key) => process.env[key] === ""));
		}
		const fileKeys = new Set(Object.keys(config));
		const env = { ...process.env };
		replaceableKeys.forEach((key) => delete env[key]);
		const validatePredefined = !options.ignoreEnvVars && options.validatePredefined !== false;
		if (validatePredefined) config = options.override ? {
			...env,
			...config
		} : {
			...config,
			...env
		};
		const input = { ...config };
		const envOnlyKeys = new Set(validatePredefined ? Object.keys(env).filter((key) => !fileKeys.has(key)) : []);
		let validatedEnvConfig = void 0;
		if (options.validate) validatedEnvConfig = await options.validate(config);
		else if (options.validationSchema) {
			const { error, value: validatedConfig } = await validateWithStandardSchema(options.validationSchema, config, options.validationOptions);
			if (error) throw new Error(`Config validation error: ${error.message}`);
			validatedEnvConfig = this.mergeUndeclaredVariables(input, validatedConfig, getDeclaredKeys(options.validationSchema), options.skipProcessEnv ? envOnlyKeys : /* @__PURE__ */ new Set());
		}
		let validatedEnv;
		if (isObject(validatedEnvConfig)) {
			const hiddenKeys = /* @__PURE__ */ new Set();
			for (const key of Object.keys(validatedEnvConfig)) if (validatedEnvConfig[key] === void 0 && input[key] === void 0) hiddenKeys.add(key);
			if (!validatePredefined && !options.override && !options.skipProcessEnv) {
				for (const [key, value] of predefinedEnv) if (!replaceableKeys.has(key) && value !== input[key]) hiddenKeys.add(key);
			}
			validatedEnv = {
				values: validatedEnvConfig,
				hiddenKeys,
				convertedKeys: this.getConvertedKeys(validatedEnvConfig, input)
			};
			this.assignVariablesToProcess(validatedEnvConfig, options.override, replaceableKeys);
		} else this.assignVariablesToProcess(config, options.override, replaceableKeys);
		return {
			envFileConfig,
			predefinedEnv,
			expandOptions,
			validatedEnv
		};
	}
	static async createDynamicModule(options, { envFileConfig, predefinedEnv, expandOptions, validatedEnv }) {
		const isConfigToLoad = options.load && options.load.length;
		const configProviders = (await Promise.all(options.load || [])).map((factory) => createConfigProvider(factory)).filter((item) => item);
		const configProviderTokens = configProviders.map((item) => item.provide);
		const providers = [...configProviders];
		if (isConfigToLoad) providers.push({
			provide: CONFIGURATION_LOADER,
			useFactory: (host, ...configurations) => {
				configurations.forEach((item, index) => this.mergePartial(host, item, configProviders[index]));
			},
			inject: [CONFIGURATION_TOKEN, ...configProviderTokens]
		});
		if (validatedEnv) providers.push({
			provide: VALIDATED_ENV_LOADER,
			useFactory: (host) => {
				(host[VALIDATED_ENV_PROPNAME] ??= new ValidatedEnv()).add(validatedEnv.values, validatedEnv.hiddenKeys, validatedEnv.convertedKeys);
			},
			inject: [CONFIGURATION_TOKEN]
		});
		providers.push({
			provide: ConfigService,
			useFactory: (configService, configLoaded) => {
				const untypedConfigService = configService;
				if (options.cache) untypedConfigService.isCacheEnabled = true;
				if (options.skipProcessEnv) untypedConfigService.skipProcessEnv = true;
				untypedConfigService.setEnvFileConfig(options.expandVariables ? envFileConfig : {});
				untypedConfigService.setExpansionEnv(expandOptions.processEnv);
				untypedConfigService.setPredefinedEnv(predefinedEnv, this.loadedEnv);
				configLoaded.resolve();
				return configService;
			},
			inject: [
				CONFIGURATION_SERVICE_TOKEN,
				CONFIGURATION_LOADED,
				...isConfigToLoad ? [CONFIGURATION_LOADER] : [],
				...validatedEnv ? [VALIDATED_ENV_LOADER] : []
			]
		});
		return {
			module: ConfigModule_1,
			global: options.isGlobal,
			imports: [ConfigLoadedModule],
			providers,
			exports: [ConfigService, ...configProviderTokens]
		};
	}
	static async waitForPendingEnvLoads() {
		while (this.pendingEnvLoads.size > 0) await Promise.allSettled(this.pendingEnvLoads);
	}
	static expandVariables(config, expandOptions, override) {
		const target = expandOptions.processEnv;
		const processEnv = { ...target ?? process.env };
		if (override) for (const key of Object.keys(config)) {
			const previousValue = processEnv[key];
			delete processEnv[key];
			if (typeof config[key] !== "string" || previousValue === void 0) continue;
			const alias = `${PREVIOUS_VALUE_PREFIX}${key}`;
			const value = this.renameSelfReferences(config[key], key, alias);
			if (value !== config[key]) {
				config[key] = value;
				processEnv[alias] = previousValue;
			}
		}
		const expanded = (0, import_main.expand)({
			...expandOptions,
			parsed: config,
			processEnv
		}).parsed || config;
		if (target) Object.assign(target, expanded);
		return expanded;
	}
	/**
	* Object schemas strip the properties they don't declare (e.g. Zod), so the
	* undeclared variables are merged back in to keep them available through
	* process.env and ConfigService. Variables the schema declares are taken
	* from its output only, so a variable it removed (e.g. Joi's `strip()`)
	* stays removed.
	*/
	static mergeUndeclaredVariables(input, output, declaredKeys, excludedKeys) {
		const isDeclared = (key) => declaredKeys ? declaredKeys.has(key) : hasOwn(output, key);
		const merged = {};
		for (const [key, value] of Object.entries(input)) if (!isDeclared(key) && !excludedKeys.has(key)) merged[key] = value;
		for (const [key, value] of Object.entries(output)) if (isDeclared(key) || !excludedKeys.has(key)) merged[key] = value;
		return merged;
	}
	/**
	* Returns the variables the validator converted (or added), as opposed to
	* the ones it passed through as they were
	*/
	static getConvertedKeys(validatedEnv, input) {
		return new Set(Object.keys(validatedEnv).filter((key) => !hasOwn(input, key) || validatedEnv[key] !== input[key]));
	}
	/**
	* Replaces the references a value makes to its own variable ("key") with
	* references to "alias", in the syntax of dotenv-expand
	*/
	static renameSelfReferences(value, key, alias) {
		if (/[:+-]/.test(key)) return value;
		const name = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		let renamed = value.replace(new RegExp(`(?<!\\\\)\\$\\{${name}(?=[:+}-])`, "g"), () => `\${${alias}`);
		if (/^[A-Za-z_]\w*$/.test(key)) renamed = renamed.replace(new RegExp(`(?<!\\\\)\\$${name}(?!\\w)`, "g"), () => `\${${alias}}`);
		return renamed;
	}
	static assignVariablesToProcess(config, override, replaceableKeys = /* @__PURE__ */ new Set()) {
		if (!isObject(config)) return;
		(override ? Object.keys(config) : Object.keys(config).filter((key) => !(key in process.env) || replaceableKeys.has(key))).forEach((key) => {
			const value = config[key];
			if (typeof value === "string") process.env[key] = value;
			else if (typeof value === "boolean" || typeof value === "number") process.env[key] = `${value}`;
			else return;
			this.loadedEnv.set(key, process.env[key]);
		});
	}
	static mergePartial(host, item, provider) {
		mergeConfigObject(host, item, getRegistrationToken(provider.useFactory));
	}
};
ConfigModule._envVariablesLoaded = new Promise((resolve) => ConfigModule_1.environmentVariablesLoadedSignal = resolve);
ConfigModule.pendingEnvLoads = /* @__PURE__ */ new Set();
ConfigModule.loadedEnv = /* @__PURE__ */ new Map();
ConfigModule = ConfigModule_1 = __decorate$17([Module({
	imports: [ConfigHostModule],
	providers: [{
		provide: ConfigService,
		useFactory: async (configService, configLoaded) => {
			await configLoaded?.promise;
			return configService;
		},
		inject: [CONFIGURATION_SERVICE_TOKEN, {
			token: CONFIGURATION_LOADED,
			optional: true
		}]
	}],
	exports: [ConfigHostModule, ConfigService]
})], ConfigModule);
// ../frontend/shared/api-types/dist/messages.js
/** A message key, with its parameters as a query string: `shield.limitReached?max=3`. */
function msg(key, params) {
	if (!params) return key;
	return `${key}?${Object.entries(params).map(([name, value]) => `${encodeURIComponent(name)}=${encodeURIComponent(String(value))}`).join("&")}`;
}
// ../node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/iso.js
function date(params) {
	return _isoDate(ZodISODate, params);
}
// ../frontend/shared/api-types/dist/schemas.js
const periodSchema = _enum([
	"daily",
	"weekly",
	"monthly"
]);
const visibilitySchema = _enum(["public", "private"]);
/** A goal is checked at most once a day, which caps the target per period. */
const MAX_TARGET = {
	daily: 1,
	weekly: 7,
	monthly: 31
};
const objectiveInputSchema = object({
	total: number().int().min(1, msg("validation.objectiveTotalMin")).max(1e6),
	pace: number().int().min(1, msg("validation.paceMin")).max(1e6),
	unit: string().trim().max(30).default("")
}).refine(({ pace, total }) => pace <= total, {
	path: ["pace"],
	message: msg("validation.paceAboveTotal")
});
const goalInputSchema = object({
	title: string().trim().min(1, msg("validation.goalTitleRequired")).max(80, msg("validation.goalTitleTooLong")),
	description: string().trim().max(500, msg("validation.descriptionTooLong")).default(""),
	period: periodSchema,
	target: number().int().min(1, msg("validation.targetMin")),
	visibility: visibilitySchema,
	endDate: date({ error: msg("validation.invalidDate") }).nullable().default(null),
	objective: objectiveInputSchema.nullable().default(null)
}).superRefine(({ period, target }, context) => {
	if (target > MAX_TARGET[period]) context.addIssue({
		code: "custom",
		path: ["target"],
		message: msg("validation.maxTarget", { max: MAX_TARGET[period] })
	});
});
/** A check-in may come with no body at all. */
const checkInInputSchema = preprocess((value) => value ?? {}, object({
	amount: number().int().min(1, msg("validation.amountMin")).max(1e6).optional(),
	note: string().trim().max(280, msg("validation.noteTooLong")).optional(),
	date: date().optional()
}));
const goalsListQuerySchema = object({ includeArchived: _enum(["true", "false"]).optional() });
const undoCheckInQuerySchema = object({ date: date().optional() });
function isTimezone(value) {
	try {
		new Intl.DateTimeFormat("en-CA", { timeZone: value });
		return true;
	} catch {
		return false;
	}
}
/**
* What the person edits about their account: their name (Settings) and the
* device timezone the app keeps in sync. Both optional, so each sends only
* its field.
*/
const accountUpdateSchema = object({
	name: string().trim().min(1, msg("validation.nameRequired")).max(60, msg("validation.nameTooLong")).optional(),
	timezone: string().refine(isTimezone, msg("validation.invalidTimezone")).optional()
});
const profileQuerySchema = object({
	/** A calendar year; absent means the last 12 months up to today. */
	year: number$1().int().min(2e3).max(2100).optional(),
	/** `home`: just what the Home page reads. */
	view: _enum(["full", "home"]).default("full")
});
const useShieldInputSchema = preprocess((value) => value ?? {}, object({ date: date().optional() }));
const selectBadgeInputSchema = object({ badgeId: string().trim().min(1).max(64).nullable() });
// dist/common/zod-validation.pipe.js
/**
* Validates a body or query with a schema from @mocha-demo/api-types, the same
* one the frontend forms use: `@Body(new ZodValidationPipe(schema))`.
* Field errors come back as message keys under `errors.fieldErrors`.
*/
var ZodValidationPipe = class {
	schema;
	constructor(schema) {
		this.schema = schema;
	}
	transform(value) {
		const result = this.schema.safeParse(value);
		if (!result.success) throw new BadRequestException({
			message: msg("validation.failed"),
			errors: flattenError(result.error)
		});
		return result.data;
	}
};
// ../node_modules/.pnpm/drizzle-orm@0.45.4_@types+pg@8.23.1_pg@8.23.1/node_modules/drizzle-orm/sql/functions/aggregate.js
function count(expression) {
	return sql`count(${expression || sql.raw("*")})`.mapWith(Number);
}
// dist/database/database.constants.js
const PG_POOL = Symbol("PG_POOL");
const DATABASE = Symbol("DATABASE");
// dist/users/users.service.js
var __decorate$16 = function(decorators, target, key, desc) {
	var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
	if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
	else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
	return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata$9 = function(k, v) {
	if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param$9 = function(paramIndex, decorator) {
	return function(target, key) {
		decorator(target, key, paramIndex);
	};
};
/**
* The demo has no sign-in: every request acts as one user, DEMO_USER_ID.
* Rows still carry `user_id` everywhere, so adding authentication later only
* changes where the id comes from (this service), not the queries.
*/
let UsersService = class UsersService {
	db;
	logger = new Logger("Users");
	demoUserId;
	constructor(db, config) {
		this.db = db;
		this.demoUserId = config.get("DEMO_USER_ID", { infer: true });
	}
	/** The API works without the seed: the user exists from the first boot. */
	async onModuleInit() {
		if ((await this.db.insert(users).values({
			id: this.demoUserId,
			publicId: generatePublicId(),
			name: "Guest",
			email: "guest@mocha.demo"
		}).onConflictDoNothing().returning({ id: users.id })).length) this.logger.log(`Created demo user ${this.demoUserId}`);
	}
	async current() {
		const [user] = await this.db.select().from(users).where(eq(users.id, this.demoUserId));
		if (!user) throw new Error(`Demo user ${this.demoUserId} is missing`);
		return user;
	}
	/** Mocha's `updateAccount`: the name from Settings, the timezone the app syncs. */
	async updateAccount(user, { name, timezone }) {
		const changes = {};
		if (name !== void 0 && name !== user.name) changes.name = name;
		if (timezone !== void 0 && timezone !== user.timezone) changes.timezone = timezone;
		if (Object.keys(changes).length === 0) return user;
		const [updated] = await this.db.update(users).set(changes).where(eq(users.id, user.id)).returning();
		if (changes.name) this.logger.log(`User ${user.publicId} changed their name`);
		if (changes.timezone) this.logger.log(`User ${user.publicId} moved to timezone ${changes.timezone}`);
		return updated;
	}
};
UsersService = __decorate$16([
	Injectable(),
	__param$9(0, Inject(DATABASE)),
	__metadata$9("design:paramtypes", [Object, ConfigService])
], UsersService);
/** The more goals completed in a single day, the larger the day's bonus. */
const BONUS_TIERS = [
	{
		checkIns: 2,
		bonus: 5
	},
	{
		checkIns: 3,
		bonus: 15
	},
	{
		checkIns: 5,
		bonus: 40
	},
	{
		checkIns: 8,
		bonus: 80
	}
];
function dayBonus(checkIns) {
	return BONUS_TIERS.reduce((bonus, tier) => checkIns >= tier.checkIns ? tier.bonus : bonus, 0);
}
function dayPoints(checkIns) {
	return checkIns * 10 + dayBonus(checkIns);
}
function nextBonusTier(checkIns) {
	return BONUS_TIERS.find((tier) => tier.checkIns > checkIns) ?? null;
}
/**
* A streak counts consecutive days with a check-in. It stays alive until the
* end of today, so it only breaks after a full day without one.
* Frozen dates (Streak Shields) bridge missed days without breaking the run.
*/
function computeStreaks(dates, today, frozenDates = []) {
	const days = new Set(dates);
	const frozen = new Set(frozenDates.filter((d) => !days.has(d)));
	const allDates = [.../* @__PURE__ */ new Set([...days, ...frozen])].sort();
	let longest = 0;
	let run = 0;
	let previous;
	for (const date of allDates) {
		const isConsecutive = Boolean(previous && addDays(previous, 1) === date);
		if (days.has(date)) {
			run = isConsecutive ? run + 1 : 1;
			longest = Math.max(longest, run);
			previous = date;
		} else if (frozen.has(date) && run > 0 && isConsecutive) previous = date;
		else {
			run = 0;
			previous = void 0;
		}
	}
	let current = 0;
	let cursor = days.has(today) || frozen.has(today) ? today : addDays(today, -1);
	while (days.has(cursor) || frozen.has(cursor)) {
		if (days.has(cursor)) current += 1;
		cursor = addDays(cursor, -1);
	}
	return {
		current,
		longest
	};
}
// dist/badges/badge-catalog.js
const tiers = (category, metric, prefix, thresholds) => thresholds.map((threshold, index) => ({
	id: `${prefix}-${threshold}`,
	category,
	tier: index + 1,
	metric,
	threshold
}));
const BADGE_CATALOG = [
	...tiers("streak", "longestStreak", "streak", [
		7,
		30,
		100,
		365
	]),
	...tiers("checkins", "checkIns", "checkins", [
		50,
		250,
		1e3
	]),
	...tiers("goals", "goalsCreated", "goals", [
		5,
		15,
		40
	])
];
const BADGES_BY_ID = new Map(BADGE_CATALOG.map((badge) => [badge.id, badge]));
function findBadge(id) {
	return BADGES_BY_ID.get(id);
}
function evaluateBadges(metrics) {
	return BADGE_CATALOG.map((badge) => {
		const progress = metrics[badge.metric];
		return {
			...badge,
			progress,
			unlocked: progress >= badge.threshold
		};
	});
}
function isBadgeUnlocked(id, metrics) {
	const badge = findBadge(id);
	return Boolean(badge && metrics[badge.metric] >= badge.threshold);
}
/**
* The stored selection, only while it still names a known badge the user has:
* a badge removed from the catalog, or one lost (e.g. goals deleted), is
* no longer shown.
*/
function resolveSelectedBadge(selectedBadgeId, metrics) {
	if (!selectedBadgeId || !isBadgeUnlocked(selectedBadgeId, metrics)) return null;
	return findBadge(selectedBadgeId) ?? null;
}
// dist/badges/badges.service.js
var __decorate$15 = function(decorators, target, key, desc) {
	var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
	if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
	else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
	return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata$8 = function(k, v) {
	if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param$8 = function(paramIndex, decorator) {
	return function(target, key) {
		decorator(target, key, paramIndex);
	};
};
let BadgesService = class BadgesService {
	db;
	constructor(db) {
		this.db = db;
	}
	async list(user) {
		const [selectedBadgeId, metrics] = await Promise.all([this.findSelectedBadgeId(user.id), this.computeMetrics(user.id, user.timezone)]);
		return this.buildResponse(selectedBadgeId, metrics);
	}
	/** `null` clears the selection; anything else must be a badge the user has. */
	async select(user, badgeId) {
		const metrics = await this.computeMetrics(user.id, user.timezone);
		if (badgeId !== null) {
			if (!findBadge(badgeId)) throw new BadRequestException(msg("badge.unknown"));
			if (!isBadgeUnlocked(badgeId, metrics)) throw new BadRequestException(msg("badge.locked"));
		}
		const [updated] = await this.db.update(users).set({ selectedBadgeId: badgeId }).where(eq(users.id, user.id)).returning({ id: users.id });
		if (!updated) throw new NotFoundException(msg("person.notFound"));
		return this.buildResponse(badgeId, metrics);
	}
	/**
	* The badge a profile shows: the owner's choice, while it is still a known
	* badge they have. Metrics are only computed when there is a choice.
	*/
	async findDisplayedBadge(userId, timezone, selectedBadgeId) {
		const badge = selectedBadgeId ? findBadge(selectedBadgeId) : void 0;
		if (!badge) return null;
		return await this.metricQueries[badge.metric](userId, dateIn(timezone)) >= badge.threshold ? {
			id: badge.id,
			category: badge.category,
			tier: badge.tier
		} : null;
	}
	/**
	* Badges count everything the user did, private goals included: a badge
	* only says a threshold was reached, never what was done.
	*/
	async computeMetrics(userId, timezone) {
		const today = dateIn(timezone);
		const [longestStreak, checkInCount, goalsCreated] = await Promise.all([
			this.metricQueries.longestStreak(userId, today),
			this.metricQueries.checkIns(userId, today),
			this.metricQueries.goalsCreated(userId, today)
		]);
		return {
			longestStreak,
			checkIns: checkInCount,
			goalsCreated
		};
	}
	metricQueries = {
		longestStreak: async (userId, today) => {
			const [dayRows, freezeRows] = await Promise.all([this.db.selectDistinct({ date: checkIns.date }).from(checkIns).where(eq(checkIns.userId, userId)), this.db.select({ date: streakFreezes.date }).from(streakFreezes).where(eq(streakFreezes.userId, userId))]);
			return computeStreaks(dayRows.map(({ date }) => date), today, freezeRows.map(({ date }) => date)).longest;
		},
		checkIns: async (userId) => {
			const [row] = await this.db.select({ value: count() }).from(checkIns).where(eq(checkIns.userId, userId));
			return row?.value ?? 0;
		},
		goalsCreated: async (userId) => {
			const [row] = await this.db.select({ value: count() }).from(goals).where(eq(goals.userId, userId));
			return row?.value ?? 0;
		}
	};
	async findSelectedBadgeId(userId) {
		const [row] = await this.db.select({ selectedBadgeId: users.selectedBadgeId }).from(users).where(eq(users.id, userId));
		if (!row) throw new NotFoundException(msg("person.notFound"));
		return row.selectedBadgeId;
	}
	buildResponse(selectedBadgeId, metrics) {
		return {
			selectedBadgeId: resolveSelectedBadge(selectedBadgeId, metrics)?.id ?? null,
			badges: evaluateBadges(metrics)
		};
	}
};
BadgesService = __decorate$15([
	Injectable(),
	__param$8(0, Inject(DATABASE)),
	__metadata$8("design:paramtypes", [Object])
], BadgesService);
// dist/badges/badges.controller.js
var __decorate$14 = function(decorators, target, key, desc) {
	var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
	if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
	else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
	return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata$7 = function(k, v) {
	if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param$7 = function(paramIndex, decorator) {
	return function(target, key) {
		decorator(target, key, paramIndex);
	};
};
let BadgesController = class BadgesController {
	badges;
	users;
	constructor(badges, users) {
		this.badges = badges;
		this.users = users;
	}
	async list() {
		return this.badges.list(await this.users.current());
	}
	async select(body) {
		return this.badges.select(await this.users.current(), body.badgeId);
	}
};
__decorate$14([
	Get(),
	__metadata$7("design:type", Function),
	__metadata$7("design:paramtypes", []),
	__metadata$7("design:returntype", Promise)
], BadgesController.prototype, "list", null);
__decorate$14([
	Put("selected"),
	__param$7(0, Body(new ZodValidationPipe(selectBadgeInputSchema))),
	__metadata$7("design:type", Function),
	__metadata$7("design:paramtypes", [Object]),
	__metadata$7("design:returntype", Promise)
], BadgesController.prototype, "select", null);
BadgesController = __decorate$14([Controller("badges"), __metadata$7("design:paramtypes", [BadgesService, UsersService])], BadgesController);
// dist/badges/badges.module.js
var __decorate$13 = function(decorators, target, key, desc) {
	var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
	if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
	else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
	return c > 3 && r && Object.defineProperty(target, key, r), r;
};
let BadgesModule = class BadgesModule {};
BadgesModule = __decorate$13([Module({
	controllers: [BadgesController],
	providers: [BadgesService],
	exports: [BadgesService]
})], BadgesModule);
// dist/database/database.module.js
var __decorate$12 = function(decorators, target, key, desc) {
	var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
	if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
	else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
	return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata$6 = function(k, v) {
	if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param$6 = function(paramIndex, decorator) {
	return function(target, key) {
		decorator(target, key, paramIndex);
	};
};
let DatabaseModule = class DatabaseModule {
	pool;
	logger = new Logger("Database");
	constructor(pool) {
		this.pool = pool;
		this.pool.on("error", (error) => this.logger.error(`Idle client failed: ${error.message}`));
	}
	async onApplicationShutdown() {
		await this.pool.end();
	}
};
DatabaseModule = __decorate$12([
	Global(),
	Module({
		providers: [{
			provide: PG_POOL,
			inject: [ConfigService],
			useFactory: (config) => new Pool({
				connectionString: config.get("DATABASE_URL", { infer: true }),
				max: 5,
				connectionTimeoutMillis: 1e4
			})
		}, {
			provide: DATABASE,
			inject: [PG_POOL],
			useFactory: (pool) => drizzle({
				client: pool,
				schema: schema_exports
			})
		}],
		exports: [DATABASE]
	}),
	__param$6(0, Inject(PG_POOL)),
	__metadata$6("design:paramtypes", [Pool])
], DatabaseModule);
// dist/goals/goals.service.js
var __decorate$11 = function(decorators, target, key, desc) {
	var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
	if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
	else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
	return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata$5 = function(k, v) {
	if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param$5 = function(paramIndex, decorator) {
	return function(target, key) {
		decorator(target, key, paramIndex);
	};
};
var GoalsService_1;
let GoalsService = GoalsService_1 = class GoalsService {
	db;
	logger = new Logger(GoalsService_1.name);
	constructor(db) {
		this.db = db;
	}
	/** Lists a user's goals with their progress in the current period. */
	async list(owner, { publicOnly = false, includeArchived = false } = {}) {
		const rows = await this.db.select().from(goals).where(and(eq(goals.userId, owner.id), includeArchived ? void 0 : isNull(goals.archivedAt), publicOnly ? eq(goals.visibility, "public") : void 0)).orderBy(asc(goals.createdAt));
		if (rows.length === 0) return [];
		const goalIds = rows.map((goal) => goal.id);
		const today = dateIn(owner.timezone);
		const yesterday = addDays(today, -1);
		const periods = rows.map((goal) => periodBounds(today, goal.period));
		const since = [yesterday, ...periods.map(({ start }) => start)].sort()[0];
		const [recent, progressRows] = await Promise.all([this.db.select({
			goalId: checkIns.goalId,
			date: checkIns.date,
			note: checkIns.note
		}).from(checkIns).where(and(inArray(checkIns.goalId, goalIds), gte(checkIns.date, since))), this.db.select({
			goalId: goalProgress.goalId,
			date: goalProgress.date,
			amount: goalProgress.amount,
			note: goalProgress.note
		}).from(goalProgress).where(inArray(goalProgress.goalId, goalIds)).orderBy(asc(goalProgress.date))]);
		return rows.map((goal, index) => {
			const { start, end } = periods[index];
			const goalCheckIns = recent.filter(({ goalId }) => goalId === goal.id);
			const dates = goalCheckIns.filter(({ date }) => date >= start && date <= end).map(({ date }) => date);
			const goalProgressList = progressRows.filter(({ goalId }) => goalId === goal.id);
			const todayCheckIn = goalCheckIns.find(({ date }) => date === today);
			const todayNote = goalProgressList.find(({ date }) => date === today)?.note || todayCheckIn?.note || "";
			const doneYesterday = goalCheckIns.some(({ date }) => date === yesterday);
			const isArchived = Boolean(goal.archivedAt);
			const objectiveState = goal.objectiveTotal !== null && goal.objectivePace !== null ? computeObjective({
				total: goal.objectiveTotal,
				pace: goal.objectivePace,
				unit: goal.objectiveUnit
			}, goalProgressList, today) : null;
			return {
				id: goal.id,
				title: goal.title,
				description: goal.description,
				period: goal.period,
				target: goal.target,
				visibility: goal.visibility,
				startDate: goal.startDate,
				endDate: goal.endDate,
				archivedAt: goal.archivedAt ? goal.archivedAt.toISOString() : null,
				objective: objectiveState ? {
					total: objectiveState.total,
					unit: objectiveState.unit,
					pace: objectiveState.pace,
					currentPace: objectiveState.currentPace,
					todayTarget: objectiveState.todayTarget,
					todayDone: objectiveState.todayDone,
					completed: objectiveState.completed,
					remaining: objectiveState.remaining,
					remainingCheckIns: objectiveState.remainingCheckIns
				} : null,
				progress: {
					count: dates.length,
					target: goal.target,
					completed: dates.length >= goal.target
				},
				doneToday: dates.includes(today),
				doneYesterday,
				todayNote,
				canCheckIn: !isArchived && this.isOpen(goal, today),
				canCheckInYesterday: !isArchived && !doneYesterday && this.isOpen(goal, yesterday)
			};
		});
	}
	async create(user, input) {
		const startDate = dateIn(user.timezone);
		this.assertEndDate(input.endDate, startDate);
		const { objective, ...fields } = input;
		const [goal] = await this.db.insert(goals).values({
			...fields,
			objectiveTotal: objective?.total ?? null,
			objectivePace: objective?.pace ?? null,
			objectiveUnit: objective?.unit ?? "",
			userId: user.id,
			startDate
		}).returning({ id: goals.id });
		this.logger.log(`User ${user.publicId} created goal ${goal.id}`);
		return this.present(user, goal.id);
	}
	async update(user, id, input) {
		const goal = await this.findOwned(user, id);
		const { objective, ...fields } = input;
		this.assertEndDate(input.endDate, goal.startDate);
		await this.db.update(goals).set({
			...fields,
			objectiveTotal: objective?.total ?? null,
			objectivePace: objective?.pace ?? null,
			objectiveUnit: objective?.unit ?? "",
			updatedAt: /* @__PURE__ */ new Date()
		}).where(eq(goals.id, id));
		this.logger.log(`User ${user.publicId} updated goal ${id}`);
		return this.present(user, id);
	}
	async remove(user, id) {
		await this.findOwned(user, id);
		await this.db.delete(goals).where(eq(goals.id, id));
		this.logger.log(`User ${user.publicId} deleted goal ${id}`);
	}
	async archive(user, id) {
		await this.findOwned(user, id, { includeArchived: true });
		await this.db.update(goals).set({
			archivedAt: /* @__PURE__ */ new Date(),
			updatedAt: /* @__PURE__ */ new Date()
		}).where(eq(goals.id, id));
		this.logger.log(`User ${user.publicId} archived goal ${id}`);
		return this.present(user, id, { includeArchived: true });
	}
	async unarchive(user, id) {
		await this.findOwned(user, id, { includeArchived: true });
		await this.db.update(goals).set({
			archivedAt: null,
			updatedAt: /* @__PURE__ */ new Date()
		}).where(eq(goals.id, id));
		this.logger.log(`User ${user.publicId} unarchived goal ${id}`);
		return this.present(user, id, { includeArchived: true });
	}
	async checkIn(user, id, input = {}) {
		const goal = await this.findOwned(user, id);
		const today = dateIn(user.timezone);
		const yesterday = addDays(today, -1);
		const targetDate = input.date ?? today;
		const cleanNote = input.note?.trim() ?? "";
		if (targetDate !== today && targetDate !== yesterday) throw new BadRequestException(msg("goal.checkInWindow"));
		if (!this.isOpen(goal, targetDate)) throw new BadRequestException(msg("goal.notActiveOnDate"));
		const before = await this.countCheckIns(user.id, targetDate);
		let completedGoalOnDate = false;
		if (goal.objectiveTotal !== null && goal.objectivePace !== null) {
			const entries = await this.db.select({
				date: goalProgress.date,
				amount: goalProgress.amount,
				note: goalProgress.note
			}).from(goalProgress).where(eq(goalProgress.goalId, id)).orderBy(asc(goalProgress.date));
			const config = {
				total: goal.objectiveTotal,
				pace: goal.objectivePace,
				unit: goal.objectiveUnit
			};
			const stateBefore = computeObjective(config, entries, targetDate);
			const added = input.amount ?? Math.max(1, stateBefore.todayTarget - stateBefore.todayDone);
			const nextAmount = stateBefore.todayDone + added;
			const existingProgress = entries.find(({ date }) => date === targetDate);
			const nextNote = cleanNote || existingProgress?.note || "";
			await this.db.insert(goalProgress).values({
				goalId: id,
				userId: user.id,
				date: targetDate,
				amount: nextAmount,
				note: nextNote
			}).onConflictDoUpdate({
				target: [goalProgress.goalId, goalProgress.date],
				set: {
					amount: nextAmount,
					note: nextNote,
					updatedAt: /* @__PURE__ */ new Date()
				}
			});
			const nextEntries = [...entries.filter(({ date }) => date !== targetDate), {
				date: targetDate,
				amount: nextAmount
			}];
			if (computeObjective(config, nextEntries, targetDate).doneToday) {
				await this.db.insert(checkIns).values({
					goalId: id,
					userId: user.id,
					date: targetDate,
					note: nextNote
				}).onConflictDoUpdate({
					target: [checkIns.goalId, checkIns.date],
					set: { note: nextNote }
				});
				completedGoalOnDate = true;
			}
		} else {
			await this.db.insert(checkIns).values({
				goalId: id,
				userId: user.id,
				date: targetDate,
				note: cleanNote
			}).onConflictDoUpdate({
				target: [checkIns.goalId, checkIns.date],
				set: cleanNote ? { note: cleanNote } : { date: targetDate }
			});
			completedGoalOnDate = true;
		}
		const after = await this.countCheckIns(user.id, targetDate);
		const todayTotal = targetDate === today ? after : await this.countCheckIns(user.id, today);
		this.logger.log(`User ${user.publicId} checked in goal ${id} on ${targetDate} (${completedGoalOnDate ? "completed" : "partial progress"})`);
		return {
			goal: await this.present(user, id),
			today: this.summarizeDay(todayTotal),
			bonusEarned: dayBonus(after) - dayBonus(before)
		};
	}
	async undoCheckIn(user, id, date) {
		await this.findOwned(user, id);
		const today = dateIn(user.timezone);
		const yesterday = addDays(today, -1);
		const targetDate = date ?? today;
		if (targetDate !== today && targetDate !== yesterday) throw new BadRequestException(msg("goal.undoWindow"));
		await Promise.all([this.db.delete(checkIns).where(and(eq(checkIns.goalId, id), eq(checkIns.date, targetDate))), this.db.delete(goalProgress).where(and(eq(goalProgress.goalId, id), eq(goalProgress.date, targetDate)))]);
		this.logger.log(`User ${user.publicId} undid check-in of goal ${id} on ${targetDate}`);
		return {
			goal: await this.present(user, id),
			today: this.summarizeDay(await this.countCheckIns(user.id, today))
		};
	}
	summarizeDay(checkInCount) {
		return {
			checkIns: checkInCount,
			bonus: dayBonus(checkInCount),
			points: dayPoints(checkInCount),
			nextTier: nextBonusTier(checkInCount)
		};
	}
	async countCheckIns(userId, date) {
		const [result] = await this.db.select({ value: count() }).from(checkIns).where(and(eq(checkIns.userId, userId), eq(checkIns.date, date)));
		return result.value;
	}
	async present(user, id, { includeArchived = false } = {}) {
		return (await this.list(user, { includeArchived })).find((goal) => goal.id === id);
	}
	async findOwned(user, id, { includeArchived = false } = {}) {
		const [goal] = await this.db.select().from(goals).where(and(eq(goals.id, id), eq(goals.userId, user.id), includeArchived ? void 0 : isNull(goals.archivedAt)));
		if (!goal) throw new NotFoundException(msg("goal.notFound"));
		return goal;
	}
	isOpen(goal, today) {
		return today >= goal.startDate && (goal.endDate === null || today <= goal.endDate);
	}
	assertEndDate(endDate, startDate) {
		if (endDate && endDate < startDate) throw new BadRequestException(msg("goal.endBeforeStart"));
	}
};
GoalsService = GoalsService_1 = __decorate$11([
	Injectable(),
	__param$5(0, Inject(DATABASE)),
	__metadata$5("design:paramtypes", [Object])
], GoalsService);
// dist/goals/goals.controller.js
var __decorate$10 = function(decorators, target, key, desc) {
	var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
	if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
	else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
	return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata$4 = function(k, v) {
	if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param$4 = function(paramIndex, decorator) {
	return function(target, key) {
		decorator(target, key, paramIndex);
	};
};
/** A malformed id gets the same 404 as an unknown one. */
const goalId = () => new ParseUUIDPipe({ exceptionFactory: () => new NotFoundException(msg("goal.notFound")) });
let GoalsController = class GoalsController {
	goals;
	users;
	constructor(goals, users) {
		this.goals = goals;
		this.users = users;
	}
	async list(query) {
		return this.goals.list(await this.users.current(), { includeArchived: query.includeArchived === "true" });
	}
	async create(body) {
		return this.goals.create(await this.users.current(), body);
	}
	async update(id, body) {
		return this.goals.update(await this.users.current(), id, body);
	}
	async archive(id) {
		return this.goals.archive(await this.users.current(), id);
	}
	async unarchive(id) {
		return this.goals.unarchive(await this.users.current(), id);
	}
	async remove(id) {
		await this.goals.remove(await this.users.current(), id);
	}
	async checkIn(id, body) {
		return this.goals.checkIn(await this.users.current(), id, body);
	}
	async undoCheckIn(id, query) {
		return this.goals.undoCheckIn(await this.users.current(), id, query.date);
	}
};
__decorate$10([
	Get(),
	__param$4(0, Query(new ZodValidationPipe(goalsListQuerySchema))),
	__metadata$4("design:type", Function),
	__metadata$4("design:paramtypes", [Object]),
	__metadata$4("design:returntype", Promise)
], GoalsController.prototype, "list", null);
__decorate$10([
	Post(),
	__param$4(0, Body(new ZodValidationPipe(goalInputSchema))),
	__metadata$4("design:type", Function),
	__metadata$4("design:paramtypes", [Object]),
	__metadata$4("design:returntype", Promise)
], GoalsController.prototype, "create", null);
__decorate$10([
	Put(":id"),
	__param$4(0, Param("id", goalId())),
	__param$4(1, Body(new ZodValidationPipe(goalInputSchema))),
	__metadata$4("design:type", Function),
	__metadata$4("design:paramtypes", [String, Object]),
	__metadata$4("design:returntype", Promise)
], GoalsController.prototype, "update", null);
__decorate$10([
	HttpCode(200),
	Post(":id/archive"),
	__param$4(0, Param("id", goalId())),
	__metadata$4("design:type", Function),
	__metadata$4("design:paramtypes", [String]),
	__metadata$4("design:returntype", Promise)
], GoalsController.prototype, "archive", null);
__decorate$10([
	HttpCode(200),
	Post(":id/unarchive"),
	__param$4(0, Param("id", goalId())),
	__metadata$4("design:type", Function),
	__metadata$4("design:paramtypes", [String]),
	__metadata$4("design:returntype", Promise)
], GoalsController.prototype, "unarchive", null);
__decorate$10([
	HttpCode(204),
	Delete(":id"),
	__param$4(0, Param("id", goalId())),
	__metadata$4("design:type", Function),
	__metadata$4("design:paramtypes", [String]),
	__metadata$4("design:returntype", Promise)
], GoalsController.prototype, "remove", null);
__decorate$10([
	HttpCode(200),
	Post(":id/check-in"),
	__param$4(0, Param("id", goalId())),
	__param$4(1, Body(new ZodValidationPipe(checkInInputSchema))),
	__metadata$4("design:type", Function),
	__metadata$4("design:paramtypes", [String, Object]),
	__metadata$4("design:returntype", Promise)
], GoalsController.prototype, "checkIn", null);
__decorate$10([
	Delete(":id/check-in"),
	__param$4(0, Param("id", goalId())),
	__param$4(1, Query(new ZodValidationPipe(undoCheckInQuerySchema))),
	__metadata$4("design:type", Function),
	__metadata$4("design:paramtypes", [String, Object]),
	__metadata$4("design:returntype", Promise)
], GoalsController.prototype, "undoCheckIn", null);
GoalsController = __decorate$10([Controller("goals"), __metadata$4("design:paramtypes", [GoalsService, UsersService])], GoalsController);
// dist/goals/goals.module.js
var __decorate$9 = function(decorators, target, key, desc) {
	var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
	if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
	else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
	return c > 3 && r && Object.defineProperty(target, key, r), r;
};
let GoalsModule = class GoalsModule {};
GoalsModule = __decorate$9([Module({
	controllers: [GoalsController],
	providers: [GoalsService],
	exports: [GoalsService]
})], GoalsModule);
// dist/health/health.controller.js
var __decorate$8 = function(decorators, target, key, desc) {
	var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
	if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
	else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
	return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata$3 = function(k, v) {
	if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param$3 = function(paramIndex, decorator) {
	return function(target, key) {
		decorator(target, key, paramIndex);
	};
};
let HealthController = class HealthController {
	db;
	constructor(db) {
		this.db = db;
	}
	/** For a container healthcheck: the process is up, without touching the database. */
	live() {
		return { status: "ok" };
	}
	/** The API reaches the database. */
	async ready() {
		await this.db.execute(sql`select 1`);
		return {
			status: "ok",
			database: "ok"
		};
	}
};
__decorate$8([
	Get("live"),
	__metadata$3("design:type", Function),
	__metadata$3("design:paramtypes", []),
	__metadata$3("design:returntype", void 0)
], HealthController.prototype, "live", null);
__decorate$8([
	Get(),
	__metadata$3("design:type", Function),
	__metadata$3("design:paramtypes", []),
	__metadata$3("design:returntype", Promise)
], HealthController.prototype, "ready", null);
HealthController = __decorate$8([
	Controller("health"),
	__param$3(0, Inject(DATABASE)),
	__metadata$3("design:paramtypes", [Object])
], HealthController);
// dist/health/health.module.js
var __decorate$7 = function(decorators, target, key, desc) {
	var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
	if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
	else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
	return c > 3 && r && Object.defineProperty(target, key, r), r;
};
let HealthModule = class HealthModule {};
HealthModule = __decorate$7([Module({ controllers: [HealthController] })], HealthModule);
// dist/me/me.controller.js
var __decorate$6 = function(decorators, target, key, desc) {
	var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
	if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
	else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
	return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata$2 = function(k, v) {
	if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param$2 = function(paramIndex, decorator) {
	return function(target, key) {
		decorator(target, key, paramIndex);
	};
};
/** Mocha's `GET /me` and `PATCH /me` (auth.controller.ts), for the demo user. */
const present = ({ publicId, name, email, timezone }) => ({
	publicId,
	name,
	email,
	timezone
});
let MeController = class MeController {
	users;
	constructor(users) {
		this.users = users;
	}
	async get() {
		return present(await this.users.current());
	}
	/** The name from the settings form, and the device timezone the app syncs. */
	async update(body) {
		return present(await this.users.updateAccount(await this.users.current(), body));
	}
};
__decorate$6([
	Get(),
	__metadata$2("design:type", Function),
	__metadata$2("design:paramtypes", []),
	__metadata$2("design:returntype", Promise)
], MeController.prototype, "get", null);
__decorate$6([
	Patch(),
	__param$2(0, Body(new ZodValidationPipe(accountUpdateSchema))),
	__metadata$2("design:type", Function),
	__metadata$2("design:paramtypes", [Object]),
	__metadata$2("design:returntype", Promise)
], MeController.prototype, "update", null);
MeController = __decorate$6([Controller("me"), __metadata$2("design:paramtypes", [UsersService])], MeController);
// dist/me/me.module.js
var __decorate$5 = function(decorators, target, key, desc) {
	var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
	if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
	else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
	return c > 3 && r && Object.defineProperty(target, key, r), r;
};
let MeModule = class MeModule {};
MeModule = __decorate$5([Module({ controllers: [MeController] })], MeModule);
// dist/profiles/profiles.service.js
var __decorate$4 = function(decorators, target, key, desc) {
	var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
	if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
	else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
	return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata$1 = function(k, v) {
	if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param$1 = function(paramIndex, decorator) {
	return function(target, key) {
		decorator(target, key, paramIndex);
	};
};
let ProfilesService = class ProfilesService {
	db;
	goals;
	badges;
	constructor(db, goals, badges) {
		this.db = db;
		this.goals = goals;
		this.badges = badges;
	}
	/**
	* Everything here is computed from `visibleGoals`: a visitor's numbers come
	* from public goals alone, so totals never reveal private activity.
	*/
	async get(viewer, publicId, year, view = "full") {
		const full = view === "full";
		const [owner] = await this.db.select({
			id: users.id,
			publicId: users.publicId,
			name: users.name,
			timezone: users.timezone,
			streakShields: users.streakShields,
			spentPoints: users.spentPoints,
			loginPoints: users.loginPoints,
			selectedBadgeId: users.selectedBadgeId,
			createdAt: users.createdAt
		}).from(users).where(eq(users.publicId, publicId.toUpperCase()));
		if (!owner) throw new NotFoundException(msg("person.notFound"));
		const isOwner = owner.id === viewer.id;
		const visibleGoals = and(eq(goals.userId, owner.id), isOwner ? void 0 : eq(goals.visibility, "public"));
		const today = dateIn(owner.timezone);
		const yesterday = addDays(today, -1);
		const range = this.resolveRange(today, year);
		const [days, freezeRows, ownerGoals, contributionGoals, badge, activity] = await Promise.all([
			this.db.select({
				date: checkIns.date,
				count: count()
			}).from(checkIns).innerJoin(goals, eq(goals.id, checkIns.goalId)).where(visibleGoals).groupBy(checkIns.date).orderBy(asc(checkIns.date)),
			this.db.select({ date: streakFreezes.date }).from(streakFreezes).where(eq(streakFreezes.userId, owner.id)).orderBy(asc(streakFreezes.date)),
			this.goals.list(owner, { publicOnly: !isOwner }),
			full ? this.db.select({
				date: checkIns.date,
				id: goals.id,
				title: goals.title,
				visibility: goals.visibility,
				amount: goalProgress.amount,
				unit: goals.objectiveUnit,
				checkInNote: checkIns.note,
				progressNote: goalProgress.note
			}).from(checkIns).innerJoin(goals, eq(goals.id, checkIns.goalId)).leftJoin(goalProgress, and(eq(goalProgress.goalId, checkIns.goalId), eq(goalProgress.date, checkIns.date))).where(and(visibleGoals, gte(checkIns.date, range.from), lte(checkIns.date, range.to))).orderBy(asc(goals.title)) : Promise.resolve([]),
			full ? this.badges.findDisplayedBadge(owner.id, owner.timezone, owner.selectedBadgeId) : Promise.resolve(null),
			full ? this.buildActivity(visibleGoals, owner.timezone, range) : Promise.resolve([])
		]);
		const frozenDates = freezeRows.map(({ date }) => date);
		let currentShields = owner.streakShields;
		if (isOwner && currentShields > 0) {
			const activeSet = new Set(days.map(({ date }) => date));
			const frozenSet = new Set(frozenDates);
			const twoDaysAgo = addDays(today, -2);
			if (!activeSet.has(yesterday) && !frozenSet.has(yesterday) && activeSet.has(twoDaysAgo)) {
				if (await this.db.transaction(async (tx) => {
					const [inserted] = await tx.insert(streakFreezes).values({
						userId: owner.id,
						date: yesterday
					}).onConflictDoNothing().returning({ id: streakFreezes.id });
					if (!inserted) return false;
					await tx.update(users).set({ streakShields: sql`GREATEST(0, ${users.streakShields} - 1)` }).where(eq(users.id, owner.id));
					return true;
				})) {
					frozenDates.push(yesterday);
					frozenDates.sort();
					currentShields = Math.max(0, currentShields - 1);
				}
			}
		}
		const streaks = computeStreaks(days.map(({ date }) => date), today, frozenDates);
		const todayCount = days.find(({ date }) => date === today)?.count ?? 0;
		const loginPoints = isOwner ? owner.loginPoints : 0;
		const totalPoints = days.reduce((sum, day) => sum + dayPoints(day.count), 0) + loginPoints;
		const availablePoints = Math.max(0, totalPoints - owner.spentPoints);
		const summary = {
			user: {
				publicId: owner.publicId,
				name: owner.name,
				joinedAt: owner.createdAt
			},
			isOwner,
			streakShields: {
				available: currentShields,
				max: 3,
				cost: 500,
				spentPoints: owner.spentPoints,
				availablePoints,
				frozenDates: frozenDates.filter((date) => date >= range.from && date <= range.to)
			},
			today: {
				date: today,
				...this.goals.summarizeDay(todayCount)
			},
			stats: {
				points: totalPoints,
				bonusPoints: days.reduce((sum, day) => sum + dayBonus(day.count), 0),
				loginPoints,
				checkIns: days.reduce((sum, day) => sum + day.count, 0),
				currentStreak: streaks.current,
				longestStreak: streaks.longest
			},
			bonusTiers: BONUS_TIERS,
			goals: ownerGoals
		};
		if (!full) return summary;
		const goalList = [];
		const goalIndex = /* @__PURE__ */ new Map();
		const indexOf = ({ id, title, visibility, unit }) => {
			let index = goalIndex.get(id);
			if (index === void 0) {
				index = goalList.push({
					id,
					title,
					visibility,
					unit
				}) - 1;
				goalIndex.set(id, index);
			}
			return index;
		};
		const goalsByDate = Map.groupBy(contributionGoals, ({ date }) => date);
		const contributions = days.filter(({ date }) => date >= range.from && date <= range.to).map(({ date, count: checkInCount }) => ({
			date,
			count: checkInCount,
			bonus: dayBonus(checkInCount),
			points: dayPoints(checkInCount),
			goals: (goalsByDate.get(date) ?? []).map((row) => ({
				goal: indexOf(row),
				amount: row.amount ?? void 0,
				note: row.progressNote || row.checkInNote || void 0
			}))
		}));
		return {
			...summary,
			badge,
			year: year ?? null,
			range,
			years: this.listYears(dateIn(owner.timezone, owner.createdAt), today),
			contributions,
			contributionGoals: goalList,
			activity
		};
	}
	async buyStreakShield(user) {
		const [owner] = await this.db.select({
			id: users.id,
			streakShields: users.streakShields,
			spentPoints: users.spentPoints,
			loginPoints: users.loginPoints
		}).from(users).where(eq(users.id, user.id));
		if (!owner) throw new NotFoundException(msg("person.notFound"));
		if (owner.streakShields >= 3) throw new BadRequestException(msg("shield.limitReached", { max: 3 }));
		const totalPoints = (await this.db.select({
			date: checkIns.date,
			count: count()
		}).from(checkIns).where(eq(checkIns.userId, user.id)).groupBy(checkIns.date)).reduce((sum, day) => sum + dayPoints(day.count), 0) + owner.loginPoints;
		const availablePoints = Math.max(0, totalPoints - owner.spentPoints);
		if (availablePoints < 500) throw new BadRequestException(msg("shield.insufficientPoints", {
			cost: 500,
			balance: availablePoints
		}));
		await this.db.update(users).set({
			streakShields: sql`${users.streakShields} + 1`,
			spentPoints: sql`${users.spentPoints} + ${500}`
		}).where(eq(users.id, user.id));
		return this.get(user, user.publicId);
	}
	/**
	* Grants the daily login bonus the first time the user opens the app on a
	* given day (in their timezone). Repeated calls on the same day are no-ops.
	*/
	async claimDailyLogin(user) {
		const today = dateIn(user.timezone);
		const [updated] = await this.db.update(users).set({
			loginPoints: sql`${users.loginPoints} + ${5}`,
			lastLoginBonusDate: today
		}).where(and(eq(users.id, user.id), or(isNull(users.lastLoginBonusDate), lt(users.lastLoginBonusDate, today)))).returning({ id: users.id });
		return {
			date: today,
			awarded: Boolean(updated),
			points: updated ? 5 : 0
		};
	}
	async useStreakShield(user, date) {
		const today = dateIn(user.timezone);
		const yesterday = addDays(today, -1);
		const targetDate = date ?? today;
		if (targetDate !== today && targetDate !== yesterday) throw new BadRequestException(msg("shield.window"));
		const [owner] = await this.db.select({ streakShields: users.streakShields }).from(users).where(eq(users.id, user.id));
		if (!owner || owner.streakShields <= 0) throw new BadRequestException(msg("shield.none"));
		await this.db.transaction(async (tx) => {
			const [inserted] = await tx.insert(streakFreezes).values({
				userId: user.id,
				date: targetDate
			}).onConflictDoNothing().returning({ id: streakFreezes.id });
			if (!inserted) throw new BadRequestException(msg("shield.dateAlreadyProtected"));
			await tx.update(users).set({ streakShields: sql`GREATEST(0, ${users.streakShields} - 1)` }).where(eq(users.id, user.id));
		});
		return this.get(user, user.publicId);
	}
	resolveRange(today, year) {
		if (year) return {
			from: `${year}-01-01`,
			to: `${year}-12-31`
		};
		return {
			from: addDays(today, -(364 + dayOfWeek(today))),
			to: today
		};
	}
	listYears(firstDay, today) {
		const first = Number(firstDay.slice(0, 4));
		const last = Number(today.slice(0, 4));
		return Array.from({ length: last - first + 1 }, (_, i) => last - i);
	}
	async buildActivity(visibleGoals, timezone, { from, to }) {
		const month = sql`to_char(${checkIns.date}, 'YYYY-MM')`;
		const [checkInRows, createdRows] = await Promise.all([this.db.select({
			month,
			id: goals.id,
			title: goals.title,
			visibility: goals.visibility,
			count: count()
		}).from(checkIns).innerJoin(goals, eq(goals.id, checkIns.goalId)).where(and(visibleGoals, gte(checkIns.date, from), lte(checkIns.date, to))).groupBy(month, goals.id, goals.title, goals.visibility).orderBy(sql`count(*) desc`), this.db.select({
			id: goals.id,
			title: goals.title,
			visibility: goals.visibility,
			createdAt: goals.createdAt
		}).from(goals).where(visibleGoals).orderBy(asc(goals.createdAt))]);
		const months = /* @__PURE__ */ new Map();
		const monthEntry = (key) => {
			const entry = months.get(key) ?? {
				month: key,
				checkIns: {
					total: 0,
					goals: []
				},
				created: []
			};
			months.set(key, entry);
			return entry;
		};
		for (const { month: key, ...goal } of checkInRows) {
			const entry = monthEntry(key);
			entry.checkIns.total += goal.count;
			entry.checkIns.goals.push(goal);
		}
		for (const { createdAt, ...goal } of createdRows) {
			const date = dateIn(timezone, createdAt);
			if (date >= from && date <= to) monthEntry(date.slice(0, 7)).created.push({
				...goal,
				date
			});
		}
		return [...months.values()].sort((a, b) => b.month.localeCompare(a.month));
	}
};
ProfilesService = __decorate$4([
	Injectable(),
	__param$1(0, Inject(DATABASE)),
	__metadata$1("design:paramtypes", [
		Object,
		GoalsService,
		BadgesService
	])
], ProfilesService);
// dist/profiles/profiles.controller.js
var __decorate$3 = function(decorators, target, key, desc) {
	var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
	if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
	else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
	return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = function(k, v) {
	if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = function(paramIndex, decorator) {
	return function(target, key) {
		decorator(target, key, paramIndex);
	};
};
let ProfilesController = class ProfilesController {
	profiles;
	users;
	constructor(profiles, users) {
		this.profiles = profiles;
		this.users = users;
	}
	async claimDailyLogin() {
		return this.profiles.claimDailyLogin(await this.users.current());
	}
	async buyStreakShield() {
		return this.profiles.buyStreakShield(await this.users.current());
	}
	async useStreakShield(body) {
		return this.profiles.useStreakShield(await this.users.current(), body.date);
	}
	async get(publicId, query) {
		return this.profiles.get(await this.users.current(), publicId, query.year, query.view);
	}
};
__decorate$3([
	HttpCode(200),
	Post("daily-login"),
	__metadata("design:type", Function),
	__metadata("design:paramtypes", []),
	__metadata("design:returntype", Promise)
], ProfilesController.prototype, "claimDailyLogin", null);
__decorate$3([
	HttpCode(200),
	Post("streak-shields/buy"),
	__metadata("design:type", Function),
	__metadata("design:paramtypes", []),
	__metadata("design:returntype", Promise)
], ProfilesController.prototype, "buyStreakShield", null);
__decorate$3([
	HttpCode(200),
	Post("streak-shields/use"),
	__param(0, Body(new ZodValidationPipe(useShieldInputSchema))),
	__metadata("design:type", Function),
	__metadata("design:paramtypes", [Object]),
	__metadata("design:returntype", Promise)
], ProfilesController.prototype, "useStreakShield", null);
__decorate$3([
	Get(":publicId"),
	__param(0, Param("publicId")),
	__param(1, Query(new ZodValidationPipe(profileQuerySchema))),
	__metadata("design:type", Function),
	__metadata("design:paramtypes", [String, Object]),
	__metadata("design:returntype", Promise)
], ProfilesController.prototype, "get", null);
ProfilesController = __decorate$3([Controller("profiles"), __metadata("design:paramtypes", [ProfilesService, UsersService])], ProfilesController);
// dist/profiles/profiles.module.js
var __decorate$2 = function(decorators, target, key, desc) {
	var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
	if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
	else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
	return c > 3 && r && Object.defineProperty(target, key, r), r;
};
let ProfilesModule = class ProfilesModule {};
ProfilesModule = __decorate$2([Module({
	imports: [GoalsModule, BadgesModule],
	controllers: [ProfilesController],
	providers: [ProfilesService]
})], ProfilesModule);
// dist/users/users.module.js
var __decorate$1 = function(decorators, target, key, desc) {
	var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
	if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
	else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
	return c > 3 && r && Object.defineProperty(target, key, r), r;
};
let UsersModule = class UsersModule {};
UsersModule = __decorate$1([Global(), Module({
	providers: [UsersService],
	exports: [UsersService]
})], UsersModule);
// dist/app.module.js
var __decorate = function(decorators, target, key, desc) {
	var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
	if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
	else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
	return c > 3 && r && Object.defineProperty(target, key, r), r;
};
let AppModule = class AppModule {};
AppModule = __decorate([Module({ imports: [
	ConfigModule.forRoot({
		isGlobal: true,
		validate: (config) => envSchema.parse(config)
	}),
	DatabaseModule,
	UsersModule,
	MeModule,
	GoalsModule,
	ProfilesModule,
	BadgesModule,
	HealthModule
] })], AppModule);
// ../node_modules/.pnpm/helmet@8.3.0/node_modules/helmet/index.mjs
const dashify = (str) => str.replace(/[A-Z]/g, (capitalLetter) => "-" + capitalLetter.toLowerCase());
const errify = (err) => err instanceof Error ? err : new Error(String(err));
const isString = (value) => typeof value === "string";
const throwErrorIfExists = (err) => {
	if (err) throw err;
};
const dangerouslyDisableDefaultSrc = Symbol("dangerouslyDisableDefaultSrc");
const SHOULD_BE_QUOTED = /* @__PURE__ */ new Set([
	"none",
	"self",
	"strict-dynamic",
	"report-sample",
	"inline-speculation-rules",
	"unsafe-inline",
	"unsafe-eval",
	"unsafe-hashes",
	"wasm-unsafe-eval"
]);
const getDefaultDirectives = () => ({
	"default-src": ["'self'"],
	"base-uri": ["'self'"],
	"font-src": [
		"'self'",
		"https:",
		"data:"
	],
	"form-action": ["'self'"],
	"frame-ancestors": ["'self'"],
	"img-src": ["'self'", "data:"],
	"object-src": ["'none'"],
	"script-src": ["'self'"],
	"script-src-attr": ["'none'"],
	"style-src": [
		"'self'",
		"https:",
		"'unsafe-inline'"
	],
	"upgrade-insecure-requests": []
});
const parseDirectiveName = (rawDirectiveName) => {
	if (rawDirectiveName.length === 0 || !/^[a-z](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/.test(rawDirectiveName)) throw new Error(`Content-Security-Policy received an invalid directive name ${JSON.stringify(rawDirectiveName)}`);
	return dashify(rawDirectiveName);
};
const getDirectiveValueValidationError = (directiveName, directiveValue) => /;|,/.test(directiveValue) ? /* @__PURE__ */ new Error(`Content-Security-Policy received an invalid directive value for ${JSON.stringify(directiveName)}`) : null;
const getDirectiveValueEntryValidationError = (directiveName, directiveValueEntry) => SHOULD_BE_QUOTED.has(directiveValueEntry) || directiveValueEntry.startsWith("nonce-") || directiveValueEntry.startsWith("sha256-") || directiveValueEntry.startsWith("sha384-") || directiveValueEntry.startsWith("sha512-") ? /* @__PURE__ */ new Error(`Content-Security-Policy received an invalid directive value for ${JSON.stringify(directiveName)}. ${JSON.stringify(directiveValueEntry)} should be quoted`) : null;
const stringifyDirectiveValue = (directiveValue) => {
	if (Array.isArray(directiveValue)) return directiveValue.every(isString) ? directiveValue.join(" ") : null;
	if (directiveValue instanceof Set) return stringifyDirectiveValue(Array.from(directiveValue));
	return null;
};
const parseDirectives = ({ useDefaults = true, directives: rawDirectives = {} }) => {
	const result = new Map(useDefaults ? Object.entries(getDefaultDirectives()) : []);
	let hasDisabledDefaultSrc = false;
	const directiveNamesSeen = /* @__PURE__ */ new Set();
	for (const rawDirectiveName in rawDirectives) {
		if (!Object.hasOwn(rawDirectives, rawDirectiveName)) continue;
		const directiveName = parseDirectiveName(rawDirectiveName);
		if (directiveNamesSeen.has(directiveName)) throw new Error(`Content-Security-Policy received a duplicate directive ${JSON.stringify(directiveName)}`);
		directiveNamesSeen.add(directiveName);
		const rawDirectiveValue = rawDirectives[rawDirectiveName];
		let directiveValue;
		if (rawDirectiveValue === null) {
			if (directiveName === "default-src") throw new Error("Content-Security-Policy needs a default-src but it was set to `null`. If you really want to disable it, set it to `contentSecurityPolicy.dangerouslyDisableDefaultSrc`.");
			result.delete(directiveName);
			continue;
		} else if (typeof rawDirectiveValue === "string") directiveValue = [rawDirectiveValue];
		else if (rawDirectiveValue === dangerouslyDisableDefaultSrc) {
			if (directiveName === "default-src") {
				hasDisabledDefaultSrc = true;
				result.delete(directiveName);
				continue;
			} else throw new Error(`Content-Security-Policy: tried to disable ${JSON.stringify(directiveName)} as if it were default-src; simply omit the key`);
		} else if (rawDirectiveValue) directiveValue = rawDirectiveValue;
		else throw new Error(`Content-Security-Policy received an invalid directive value for ${JSON.stringify(directiveName)}`);
		for (const element of directiveValue) {
			if (typeof element !== "string") continue;
			throwErrorIfExists(getDirectiveValueValidationError(directiveName, element) ?? getDirectiveValueEntryValidationError(directiveName, element));
		}
		result.set(directiveName, directiveValue);
	}
	if (!result.size) throw new Error("Content-Security-Policy has no directives. Either set some or disable the header");
	if (!result.has("default-src") && !hasDisabledDefaultSrc) throw new Error("Content-Security-Policy needs a default-src but none was provided. If you really want to disable it, set it to `contentSecurityPolicy.dangerouslyDisableDefaultSrc`.");
	let stringResult = "";
	let shouldUseStringResult = true;
	for (const [directiveName, directiveValue] of result) {
		const directiveValueString = stringifyDirectiveValue(directiveValue);
		if (directiveValueString === null) {
			shouldUseStringResult = false;
			break;
		} else {
			if (stringResult) stringResult += ";";
			stringResult += directiveValueString ? `${directiveName} ${directiveValueString}` : directiveName;
		}
	}
	return shouldUseStringResult ? stringResult : result;
};
function getHeaderValue(req, res, normalizedDirectives) {
	const result = [];
	for (const [directiveName, rawDirectiveValue] of normalizedDirectives) {
		let directiveValue = "";
		for (const element of rawDirectiveValue) if (typeof element === "function") {
			let newElement;
			try {
				newElement = element(req, res);
			} catch (err) {
				return errify(err);
			}
			const err = getDirectiveValueEntryValidationError(directiveName, newElement);
			if (err) return err;
			directiveValue += " " + newElement;
		} else directiveValue += " " + element;
		if (directiveValue) {
			const err = getDirectiveValueValidationError(directiveName, directiveValue);
			if (err) return err;
			result.push(`${directiveName}${directiveValue}`);
		} else result.push(directiveName);
	}
	return result.join(";");
}
const contentSecurityPolicy = function contentSecurityPolicy(options = {}) {
	const headerName = options.reportOnly ? "Content-Security-Policy-Report-Only" : "Content-Security-Policy";
	const parsedDirectives = parseDirectives(options);
	if (typeof parsedDirectives === "string") return function contentSecurityPolicyMiddleware(_req, res, next) {
		res.setHeader(headerName, parsedDirectives);
		next();
	};
	return function contentSecurityPolicyMiddleware(req, res, next) {
		const result = getHeaderValue(req, res, parsedDirectives);
		if (result instanceof Error) next(result);
		else {
			res.setHeader(headerName, result);
			next();
		}
	};
};
contentSecurityPolicy.getDefaultDirectives = getDefaultDirectives;
contentSecurityPolicy.dangerouslyDisableDefaultSrc = dangerouslyDisableDefaultSrc;
const ALLOWED_POLICIES$2 = /* @__PURE__ */ new Set([
	"require-corp",
	"credentialless",
	"unsafe-none"
]);
function getHeaderValueFromOptions$6({ policy = "require-corp" }) {
	if (ALLOWED_POLICIES$2.has(policy)) return policy;
	else throw new Error(`Cross-Origin-Embedder-Policy does not support the ${JSON.stringify(policy)} policy`);
}
function crossOriginEmbedderPolicy(options = {}) {
	const headerValue = getHeaderValueFromOptions$6(options);
	return function crossOriginEmbedderPolicyMiddleware(_req, res, next) {
		res.setHeader("Cross-Origin-Embedder-Policy", headerValue);
		next();
	};
}
const ALLOWED_POLICIES$1 = /* @__PURE__ */ new Set([
	"same-origin",
	"same-origin-allow-popups",
	"noopener-allow-popups",
	"unsafe-none"
]);
function getHeaderValueFromOptions$5({ policy = "same-origin" }) {
	if (ALLOWED_POLICIES$1.has(policy)) return policy;
	else throw new Error(`Cross-Origin-Opener-Policy does not support the ${JSON.stringify(policy)} policy`);
}
function crossOriginOpenerPolicy(options = {}) {
	const headerValue = getHeaderValueFromOptions$5(options);
	return function crossOriginOpenerPolicyMiddleware(_req, res, next) {
		res.setHeader("Cross-Origin-Opener-Policy", headerValue);
		next();
	};
}
const ALLOWED_POLICIES = /* @__PURE__ */ new Set([
	"same-origin",
	"same-site",
	"cross-origin"
]);
function getHeaderValueFromOptions$4({ policy = "same-origin" }) {
	if (ALLOWED_POLICIES.has(policy)) return policy;
	else throw new Error(`Cross-Origin-Resource-Policy does not support the ${JSON.stringify(policy)} policy`);
}
function crossOriginResourcePolicy(options = {}) {
	const headerValue = getHeaderValueFromOptions$4(options);
	return function crossOriginResourcePolicyMiddleware(_req, res, next) {
		res.setHeader("Cross-Origin-Resource-Policy", headerValue);
		next();
	};
}
function originAgentCluster() {
	return function originAgentClusterMiddleware(_req, res, next) {
		res.setHeader("Origin-Agent-Cluster", "?1");
		next();
	};
}
const ALLOWED_TOKENS = /* @__PURE__ */ new Set([
	"no-referrer",
	"no-referrer-when-downgrade",
	"same-origin",
	"origin",
	"strict-origin",
	"origin-when-cross-origin",
	"strict-origin-when-cross-origin",
	"unsafe-url",
	""
]);
function getHeaderValueFromOptions$3({ policy = ["no-referrer"] }) {
	const tokens = typeof policy === "string" ? [policy] : policy;
	if (tokens.length === 0) throw new Error("Referrer-Policy received no policy tokens");
	const tokensSeen = /* @__PURE__ */ new Set();
	tokens.forEach((token) => {
		if (!ALLOWED_TOKENS.has(token)) throw new Error(`Referrer-Policy received an unexpected policy token ${JSON.stringify(token)}`);
		else if (tokensSeen.has(token)) throw new Error(`Referrer-Policy received a duplicate policy token ${JSON.stringify(token)}`);
		tokensSeen.add(token);
	});
	return tokens.join(",");
}
function referrerPolicy(options = {}) {
	const headerValue = getHeaderValueFromOptions$3(options);
	return function referrerPolicyMiddleware(_req, res, next) {
		res.setHeader("Referrer-Policy", headerValue);
		next();
	};
}
const DEFAULT_MAX_AGE = 31536e3;
function parseMaxAge(value = DEFAULT_MAX_AGE) {
	if (value >= 0 && Number.isFinite(value)) return Math.floor(value);
	else throw new Error(`Strict-Transport-Security: ${JSON.stringify(value)} is not a valid value for maxAge. Please choose a positive integer.`);
}
function getHeaderValueFromOptions$2(options) {
	if ("maxage" in options) throw new Error("Strict-Transport-Security received an unsupported property, `maxage`. Did you mean to pass `maxAge`?");
	if ("includeSubdomains" in options) throw new Error("Strict-Transport-Security middleware should use `includeSubDomains` instead of `includeSubdomains`. (The correct one has an uppercase \"D\".)");
	const directives = [`max-age=${parseMaxAge(options.maxAge)}`];
	if (options.includeSubDomains === void 0 || options.includeSubDomains) directives.push("includeSubDomains");
	if (options.preload) directives.push("preload");
	return directives.join("; ");
}
function strictTransportSecurity(options = {}) {
	const headerValue = getHeaderValueFromOptions$2(options);
	return function strictTransportSecurityMiddleware(_req, res, next) {
		res.setHeader("Strict-Transport-Security", headerValue);
		next();
	};
}
function xContentTypeOptions() {
	return function xContentTypeOptionsMiddleware(_req, res, next) {
		res.setHeader("X-Content-Type-Options", "nosniff");
		next();
	};
}
function xDnsPrefetchControl(options = {}) {
	const headerValue = options.allow ? "on" : "off";
	return function xDnsPrefetchControlMiddleware(_req, res, next) {
		res.setHeader("X-DNS-Prefetch-Control", headerValue);
		next();
	};
}
function xDownloadOptions() {
	return function xDownloadOptionsMiddleware(_req, res, next) {
		res.setHeader("X-Download-Options", "noopen");
		next();
	};
}
function getHeaderValueFromOptions$1({ action = "sameorigin" }) {
	const normalizedAction = typeof action === "string" ? action.toUpperCase() : action;
	switch (normalizedAction) {
		case "SAME-ORIGIN": return "SAMEORIGIN";
		case "DENY":
		case "SAMEORIGIN": return normalizedAction;
		default: throw new Error(`X-Frame-Options received an invalid action ${JSON.stringify(action)}`);
	}
}
function xFrameOptions(options = {}) {
	const headerValue = getHeaderValueFromOptions$1(options);
	return function xFrameOptionsMiddleware(_req, res, next) {
		res.setHeader("X-Frame-Options", headerValue);
		next();
	};
}
const ALLOWED_PERMITTED_POLICIES = /* @__PURE__ */ new Set([
	"none",
	"master-only",
	"by-content-type",
	"all"
]);
function getHeaderValueFromOptions({ permittedPolicies = "none" }) {
	if (ALLOWED_PERMITTED_POLICIES.has(permittedPolicies)) return permittedPolicies;
	else throw new Error(`X-Permitted-Cross-Domain-Policies does not support ${JSON.stringify(permittedPolicies)}`);
}
function xPermittedCrossDomainPolicies(options = {}) {
	const headerValue = getHeaderValueFromOptions(options);
	return function xPermittedCrossDomainPoliciesMiddleware(_req, res, next) {
		res.setHeader("X-Permitted-Cross-Domain-Policies", headerValue);
		next();
	};
}
function xPoweredBy() {
	return function xPoweredByMiddleware(_req, res, next) {
		res.removeHeader("X-Powered-By");
		next();
	};
}
function xXssProtection() {
	return function xXssProtectionMiddleware(_req, res, next) {
		res.setHeader("X-XSS-Protection", "0");
		next();
	};
}
function getMiddlewareFunctionsFromOptions(options) {
	const result = [];
	switch (options.contentSecurityPolicy) {
		case void 0:
		case true:
			result.push(contentSecurityPolicy());
			break;
		case false: break;
		default: result.push(contentSecurityPolicy(options.contentSecurityPolicy));
	}
	switch (options.crossOriginEmbedderPolicy) {
		case void 0:
		case false: break;
		case true:
			result.push(crossOriginEmbedderPolicy());
			break;
		default: result.push(crossOriginEmbedderPolicy(options.crossOriginEmbedderPolicy));
	}
	switch (options.crossOriginOpenerPolicy) {
		case void 0:
		case true:
			result.push(crossOriginOpenerPolicy());
			break;
		case false: break;
		default: result.push(crossOriginOpenerPolicy(options.crossOriginOpenerPolicy));
	}
	switch (options.crossOriginResourcePolicy) {
		case void 0:
		case true:
			result.push(crossOriginResourcePolicy());
			break;
		case false: break;
		default: result.push(crossOriginResourcePolicy(options.crossOriginResourcePolicy));
	}
	switch (options.originAgentCluster) {
		case void 0:
		case true:
			result.push(originAgentCluster());
			break;
		case false: break;
		default:
			console.warn("Origin-Agent-Cluster does not take options. Remove the property to silence this warning.");
			result.push(originAgentCluster());
	}
	switch (options.referrerPolicy) {
		case void 0:
		case true:
			result.push(referrerPolicy());
			break;
		case false: break;
		default: result.push(referrerPolicy(options.referrerPolicy));
	}
	if ("strictTransportSecurity" in options && "hsts" in options) throw new Error("Strict-Transport-Security option was specified twice. Remove the `hsts` option to fix this error.");
	const strictTransportSecurityOption = options.strictTransportSecurity ?? options.hsts;
	switch (strictTransportSecurityOption) {
		case void 0:
		case true:
			result.push(strictTransportSecurity());
			break;
		case false: break;
		default: result.push(strictTransportSecurity(strictTransportSecurityOption));
	}
	if ("xContentTypeOptions" in options && "noSniff" in options) throw new Error("X-Content-Type-Options option was specified twice. Remove the `noSniff` option to fix this error.");
	switch (options.xContentTypeOptions ?? options.noSniff) {
		case void 0:
		case true:
			result.push(xContentTypeOptions());
			break;
		case false: break;
		default:
			console.warn("X-Content-Type-Options does not take options. Remove the property to silence this warning.");
			result.push(xContentTypeOptions());
	}
	if ("xDnsPrefetchControl" in options && "dnsPrefetchControl" in options) throw new Error("X-DNS-Prefetch-Control option was specified twice. Remove the `dnsPrefetchControl` option to fix this error.");
	const xDnsPrefetchControlOption = options.xDnsPrefetchControl ?? options.dnsPrefetchControl;
	switch (xDnsPrefetchControlOption) {
		case void 0:
		case true:
			result.push(xDnsPrefetchControl());
			break;
		case false: break;
		default: result.push(xDnsPrefetchControl(xDnsPrefetchControlOption));
	}
	if ("xDownloadOptions" in options && "ieNoOpen" in options) throw new Error("X-Download-Options option was specified twice. Remove the `ieNoOpen` option to fix this error.");
	switch (options.xDownloadOptions ?? options.ieNoOpen) {
		case void 0:
		case true:
			result.push(xDownloadOptions());
			break;
		case false: break;
		default:
			console.warn("X-Download-Options does not take options. Remove the property to silence this warning.");
			result.push(xDownloadOptions());
	}
	if ("xFrameOptions" in options && "frameguard" in options) throw new Error("X-Frame-Options option was specified twice. Remove the `frameguard` option to fix this error.");
	const xFrameOptionsOption = options.xFrameOptions ?? options.frameguard;
	switch (xFrameOptionsOption) {
		case void 0:
		case true:
			result.push(xFrameOptions());
			break;
		case false: break;
		default: result.push(xFrameOptions(xFrameOptionsOption));
	}
	if ("xPermittedCrossDomainPolicies" in options && "permittedCrossDomainPolicies" in options) throw new Error("X-Permitted-Cross-Domain-Policies option was specified twice. Remove the `permittedCrossDomainPolicies` option to fix this error.");
	const xPermittedCrossDomainPoliciesOption = options.xPermittedCrossDomainPolicies ?? options.permittedCrossDomainPolicies;
	switch (xPermittedCrossDomainPoliciesOption) {
		case void 0:
		case true:
			result.push(xPermittedCrossDomainPolicies());
			break;
		case false: break;
		default: result.push(xPermittedCrossDomainPolicies(xPermittedCrossDomainPoliciesOption));
	}
	if ("xPoweredBy" in options && "hidePoweredBy" in options) throw new Error("X-Powered-By option was specified twice. Remove the `hidePoweredBy` option to fix this error.");
	switch (options.xPoweredBy ?? options.hidePoweredBy) {
		case void 0:
		case true:
			result.push(xPoweredBy());
			break;
		case false: break;
		default:
			console.warn("X-Powered-By does not take options. Remove the property to silence this warning.");
			result.push(xPoweredBy());
	}
	if ("xXssProtection" in options && "xssFilter" in options) throw new Error("X-XSS-Protection option was specified twice. Remove the `xssFilter` option to fix this error.");
	switch (options.xXssProtection ?? options.xssFilter) {
		case void 0:
		case true:
			result.push(xXssProtection());
			break;
		case false: break;
		default:
			console.warn("X-XSS-Protection does not take options. Remove the property to silence this warning.");
			result.push(xXssProtection());
	}
	return result;
}
const helmet = Object.assign(function helmet(options = {}) {
	if (options.constructor?.name === "IncomingMessage") throw new Error("It appears you have done something like `app.use(helmet)`, but it should be `app.use(helmet())`.");
	const middlewareFunctions = getMiddlewareFunctionsFromOptions(options);
	return function helmetMiddleware(req, res, next) {
		let middlewareIndex = 0;
		(function internalNext(err) {
			if (err) {
				next(err);
				return;
			}
			const middlewareFunction = middlewareFunctions[middlewareIndex];
			if (middlewareFunction) {
				middlewareIndex++;
				middlewareFunction(req, res, internalNext);
			} else next();
		})();
	};
}, {
	contentSecurityPolicy,
	crossOriginEmbedderPolicy,
	crossOriginOpenerPolicy,
	crossOriginResourcePolicy,
	originAgentCluster,
	referrerPolicy,
	strictTransportSecurity,
	xContentTypeOptions,
	xDnsPrefetchControl,
	xDownloadOptions,
	xFrameOptions,
	xPermittedCrossDomainPolicies,
	xPoweredBy,
	xXssProtection,
	dnsPrefetchControl: xDnsPrefetchControl,
	xssFilter: xXssProtection,
	permittedCrossDomainPolicies: xPermittedCrossDomainPolicies,
	ieNoOpen: xDownloadOptions,
	noSniff: xContentTypeOptions,
	frameguard: xFrameOptions,
	hidePoweredBy: xPoweredBy,
	hsts: strictTransportSecurity
});
// dist/app.setup.js
/** Everything main.ts and the e2e tests configure the same way. */
function configureApp(app) {
	const config = app.get(ConfigService);
	app.use(helmet());
	app.enableCors({ origin: config.get("CORS_ORIGINS", { infer: true }) });
	app.setGlobalPrefix("api");
	app.enableShutdownHooks();
}
// dist/main.js
const logger = new Logger("Bootstrap");
/**
* Before any module starts: with RUN_MIGRATIONS=true the schema is brought up
* to date, and with RUN_SEED=true the demo user gets its sample data.
*/
async function prepareDatabase() {
	const env = envSchema.pick({
		DATABASE_URL: true,
		DEMO_USER_ID: true,
		RUN_MIGRATIONS: true,
		RUN_SEED: true
	}).parse(process.env);
	const log = (message) => logger.log(message);
	if (env.RUN_MIGRATIONS) await runMigrations(env.DATABASE_URL, log);
	if (env.RUN_SEED) await seedDemoData({
		databaseUrl: env.DATABASE_URL,
		userId: env.DEMO_USER_ID,
		log
	});
}
async function bootstrap() {
	await prepareDatabase();
	const app = await NestFactory.create(AppModule);
	configureApp(app);
	const port = app.get(ConfigService).get("PORT", { infer: true });
	await app.listen(port);
	logger.log(`API listening on port ${port}`);
}
await bootstrap();
export {};

//# sourceMappingURL=main.js.map