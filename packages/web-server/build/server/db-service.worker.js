const require_rolldown_runtime = require("./rolldown-runtime.js");
const require_worker = require("./worker.js");
let node_path = require("node:path");
const require_tools = require("./tools.js");
const require_nodejs = require("./nodejs.js");
let node_crypto = require("node:crypto");
let node_fs = require("node:fs");
let node_fs_promises = require("node:fs/promises");
node_path = require_rolldown_runtime.__toESM(node_path, 1);
// ../app/modules/worker/dbService/event.ts
var requestBackupEvent = new require_tools.SingleEvent();
// ../../../node_modules/.pnpm/better-sqlite3@13.2.0/node_modules/better-sqlite3/lib/util.js
var require_util = /* @__PURE__ */ require_rolldown_runtime.__commonJSMin(((exports) => {
	exports.getBooleanOption = (options, key) => {
		let value = false;
		if (key in options && typeof (value = options[key]) !== "boolean") throw new TypeError(`Expected the "${key}" option to be a boolean`);
		return value;
	};
	exports.cppdb = Symbol();
	exports.inspect = Symbol.for("nodejs.util.inspect.custom");
}));
// ../../../node_modules/.pnpm/better-sqlite3@13.2.0/node_modules/better-sqlite3/lib/sqlite-error.js
var require_sqlite_error = /* @__PURE__ */ require_rolldown_runtime.__commonJSMin(((exports, module) => {
	var SqliteError = class SqliteError extends Error {
		constructor(message, code) {
			if (typeof code !== "string") throw new TypeError("Expected second argument to be a string");
			super("" + message);
			this.code = code;
			if (typeof Error.captureStackTrace === "function") Error.captureStackTrace(this, SqliteError);
		}
	};
	Object.defineProperty(SqliteError.prototype, "name", {
		value: "SqliteError",
		writable: true,
		enumerable: false,
		configurable: true
	});
	module.exports = SqliteError;
}));
// ../../../node_modules/.pnpm/better-sqlite3@13.2.0/node_modules/better-sqlite3/lib/methods/wrappers.js
var require_wrappers = /* @__PURE__ */ require_rolldown_runtime.__commonJSMin(((exports) => {
	var { cppdb } = require_util();
	exports.prepare = function prepare(sql) {
		return this[cppdb].prepare(sql, this, false, false);
	};
	exports.exec = function exec(sql) {
		this[cppdb].exec(sql);
		return this;
	};
	exports.close = function close() {
		this[cppdb].close();
		return this;
	};
	exports.loadExtension = function loadExtension(...args) {
		this[cppdb].loadExtension(...args);
		return this;
	};
	exports.defaultSafeIntegers = function defaultSafeIntegers(...args) {
		this[cppdb].defaultSafeIntegers(...args);
		return this;
	};
	exports.unsafeMode = function unsafeMode(...args) {
		this[cppdb].unsafeMode(...args);
		return this;
	};
	exports.getters = {
		name: {
			get: function name() {
				return this[cppdb].name;
			},
			enumerable: true
		},
		open: {
			get: function open() {
				return this[cppdb].open;
			},
			enumerable: true
		},
		inTransaction: {
			get: function inTransaction() {
				return this[cppdb].inTransaction;
			},
			enumerable: true
		},
		readonly: {
			get: function readonly() {
				return this[cppdb].readonly;
			},
			enumerable: true
		},
		memory: {
			get: function memory() {
				return this[cppdb].memory;
			},
			enumerable: true
		}
	};
}));
// ../../../node_modules/.pnpm/better-sqlite3@13.2.0/node_modules/better-sqlite3/lib/methods/transaction.js
var require_transaction = /* @__PURE__ */ require_rolldown_runtime.__commonJSMin(((exports, module) => {
	var { cppdb } = require_util();
	var controllers = /* @__PURE__ */ new WeakMap();
	module.exports = function transaction(fn) {
		if (typeof fn !== "function") throw new TypeError("Expected first argument to be a function");
		const db = this[cppdb];
		const controller = getController(db, this);
		const { apply } = Function.prototype;
		const properties = {
			default: { value: wrapTransaction(apply, fn, db, controller.default) },
			deferred: { value: wrapTransaction(apply, fn, db, controller.deferred) },
			immediate: { value: wrapTransaction(apply, fn, db, controller.immediate) },
			exclusive: { value: wrapTransaction(apply, fn, db, controller.exclusive) },
			database: {
				value: this,
				enumerable: true
			}
		};
		Object.defineProperties(properties.default.value, properties);
		Object.defineProperties(properties.deferred.value, properties);
		Object.defineProperties(properties.immediate.value, properties);
		Object.defineProperties(properties.exclusive.value, properties);
		return properties.default.value;
	};
	var getController = (db, self) => {
		let controller = controllers.get(db);
		if (!controller) {
			const shared = {
				commit: db.prepare("COMMIT", self, false, false),
				rollback: db.prepare("ROLLBACK", self, false, false),
				savepoint: db.prepare("SAVEPOINT `	_bs3.	`", self, false, false),
				release: db.prepare("RELEASE `	_bs3.	`", self, false, false),
				rollbackTo: db.prepare("ROLLBACK TO `	_bs3.	`", self, false, false)
			};
			controllers.set(db, controller = {
				default: Object.assign({ begin: db.prepare("BEGIN", self, false, false) }, shared),
				deferred: Object.assign({ begin: db.prepare("BEGIN DEFERRED", self, false, false) }, shared),
				immediate: Object.assign({ begin: db.prepare("BEGIN IMMEDIATE", self, false, false) }, shared),
				exclusive: Object.assign({ begin: db.prepare("BEGIN EXCLUSIVE", self, false, false) }, shared)
			});
		}
		return controller;
	};
	var wrapTransaction = (apply, fn, db, { begin, commit, rollback, savepoint, release, rollbackTo }) => function sqliteTransaction() {
		let before, after, undo;
		if (db.inTransaction) {
			before = savepoint;
			after = release;
			undo = rollbackTo;
		} else {
			before = begin;
			after = commit;
			undo = rollback;
		}
		before.run();
		try {
			const result = apply.call(fn, this, arguments);
			if (result && typeof result.then === "function") throw new TypeError("Transaction function cannot return a promise");
			after.run();
			return result;
		} catch (ex) {
			if (db.inTransaction) {
				undo.run();
				if (undo !== rollback) after.run();
			}
			throw ex;
		}
	};
}));
// ../../../node_modules/.pnpm/better-sqlite3@13.2.0/node_modules/better-sqlite3/lib/methods/pragma.js
var require_pragma = /* @__PURE__ */ require_rolldown_runtime.__commonJSMin(((exports, module) => {
	var { getBooleanOption, cppdb } = require_util();
	module.exports = function pragma(source, options) {
		if (options == null) options = {};
		if (typeof source !== "string") throw new TypeError("Expected first argument to be a string");
		if (typeof options !== "object") throw new TypeError("Expected second argument to be an options object");
		const simple = getBooleanOption(options, "simple");
		const stmt = this[cppdb].prepare(`PRAGMA ${source}`, this, true, false);
		return simple ? stmt.pluck().get() : stmt.all();
	};
}));
// ../../../node_modules/.pnpm/better-sqlite3@13.2.0/node_modules/better-sqlite3/lib/methods/explain.js
var require_explain = /* @__PURE__ */ require_rolldown_runtime.__commonJSMin(((exports, module) => {
	var { cppdb } = require_util();
	module.exports = function explain(source) {
		if (typeof source !== "string") throw new TypeError("Expected first argument to be a string");
		return this[cppdb].prepare(`EXPLAIN ${source}`, this, false, true).all();
	};
}));
// ../../../node_modules/.pnpm/better-sqlite3@13.2.0/node_modules/better-sqlite3/lib/methods/backup.js
var require_backup = /* @__PURE__ */ require_rolldown_runtime.__commonJSMin(((exports, module) => {
	var fs = require("fs");
	var path = require("path");
	var { promisify } = require("util");
	var { cppdb } = require_util();
	var fsAccess = promisify(fs.access);
	module.exports = async function backup(filename, options) {
		if (options == null) options = {};
		if (typeof filename !== "string") throw new TypeError("Expected first argument to be a string");
		if (typeof options !== "object") throw new TypeError("Expected second argument to be an options object");
		filename = filename.trim();
		const attachedName = "attached" in options ? options.attached : "main";
		const handler = "progress" in options ? options.progress : null;
		if (!filename) throw new TypeError("Backup filename cannot be an empty string");
		if (filename === ":memory:") throw new TypeError("Invalid backup filename \":memory:\"");
		if (typeof attachedName !== "string") throw new TypeError("Expected the \"attached\" option to be a string");
		if (!attachedName) throw new TypeError("The \"attached\" option cannot be an empty string");
		if (handler != null && typeof handler !== "function") throw new TypeError("Expected the \"progress\" option to be a function");
		await fsAccess(path.dirname(filename)).catch(() => {
			throw new TypeError("Cannot save backup because the directory does not exist");
		});
		const isNewFile = await fsAccess(filename).then(() => false, () => true);
		return runBackup(this[cppdb].backup(this, attachedName, filename, isNewFile), handler || null);
	};
	var runBackup = (backup, handler) => {
		let rate = 0;
		let useDefault = true;
		return new Promise((resolve, reject) => {
			setImmediate(function step() {
				try {
					const progress = backup.transfer(rate);
					if (!progress.remainingPages) {
						backup.close();
						resolve(progress);
						return;
					}
					if (useDefault) {
						useDefault = false;
						rate = 100;
					}
					if (handler) {
						const ret = handler(progress);
						if (ret !== void 0) {
							if (typeof ret === "number" && ret === ret) rate = Math.max(0, Math.min(0x7fffffff, Math.round(ret)));
							else throw new TypeError("Expected progress callback to return a number or undefined");
						}
					}
					setImmediate(step);
				} catch (err) {
					backup.close();
					reject(err);
				}
			});
		});
	};
}));
// ../../../node_modules/.pnpm/better-sqlite3@13.2.0/node_modules/better-sqlite3/lib/methods/serialize.js
var require_serialize = /* @__PURE__ */ require_rolldown_runtime.__commonJSMin(((exports, module) => {
	var { cppdb } = require_util();
	module.exports = function serialize(options) {
		if (options == null) options = {};
		if (typeof options !== "object") throw new TypeError("Expected first argument to be an options object");
		const attachedName = "attached" in options ? options.attached : "main";
		if (typeof attachedName !== "string") throw new TypeError("Expected the \"attached\" option to be a string");
		if (!attachedName) throw new TypeError("The \"attached\" option cannot be an empty string");
		return this[cppdb].serialize(attachedName);
	};
}));
// ../../../node_modules/.pnpm/better-sqlite3@13.2.0/node_modules/better-sqlite3/lib/methods/function.js
var require_function = /* @__PURE__ */ require_rolldown_runtime.__commonJSMin(((exports, module) => {
	var { getBooleanOption, cppdb } = require_util();
	module.exports = function defineFunction(name, options, fn) {
		if (options == null) options = {};
		if (typeof options === "function") {
			fn = options;
			options = {};
		}
		if (typeof name !== "string") throw new TypeError("Expected first argument to be a string");
		if (typeof fn !== "function") throw new TypeError("Expected last argument to be a function");
		if (typeof options !== "object") throw new TypeError("Expected second argument to be an options object");
		if (!name) throw new TypeError("User-defined function name cannot be an empty string");
		const safeIntegers = "safeIntegers" in options ? +getBooleanOption(options, "safeIntegers") : 2;
		const deterministic = getBooleanOption(options, "deterministic");
		const directOnly = getBooleanOption(options, "directOnly");
		const varargs = getBooleanOption(options, "varargs");
		let argCount = -1;
		if (!varargs) {
			argCount = fn.length;
			if (!Number.isInteger(argCount) || argCount < 0) throw new TypeError("Expected function.length to be a positive integer");
			if (argCount > 100) throw new RangeError("User-defined functions cannot have more than 100 arguments");
		}
		this[cppdb].function(fn, name, argCount, safeIntegers, deterministic, directOnly);
		return this;
	};
}));
// ../../../node_modules/.pnpm/better-sqlite3@13.2.0/node_modules/better-sqlite3/lib/methods/aggregate.js
var require_aggregate = /* @__PURE__ */ require_rolldown_runtime.__commonJSMin(((exports, module) => {
	var { getBooleanOption, cppdb } = require_util();
	module.exports = function defineAggregate(name, options) {
		if (typeof name !== "string") throw new TypeError("Expected first argument to be a string");
		if (typeof options !== "object" || options === null) throw new TypeError("Expected second argument to be an options object");
		if (!name) throw new TypeError("User-defined function name cannot be an empty string");
		const start = "start" in options ? options.start : null;
		const step = getFunctionOption(options, "step", true);
		const inverse = getFunctionOption(options, "inverse", false);
		const result = getFunctionOption(options, "result", false);
		const safeIntegers = "safeIntegers" in options ? +getBooleanOption(options, "safeIntegers") : 2;
		const deterministic = getBooleanOption(options, "deterministic");
		const directOnly = getBooleanOption(options, "directOnly");
		const varargs = getBooleanOption(options, "varargs");
		let argCount = -1;
		if (!varargs) {
			argCount = Math.max(getLength(step), inverse ? getLength(inverse) : 0);
			if (argCount > 0) argCount -= 1;
			if (argCount > 100) throw new RangeError("User-defined functions cannot have more than 100 arguments");
		}
		this[cppdb].aggregate(start, step, inverse, result, name, argCount, safeIntegers, deterministic, directOnly);
		return this;
	};
	var getFunctionOption = (options, key, required) => {
		const value = key in options ? options[key] : null;
		if (typeof value === "function") return value;
		if (value != null) throw new TypeError(`Expected the "${key}" option to be a function`);
		if (required) throw new TypeError(`Missing required option "${key}"`);
		return null;
	};
	var getLength = ({ length }) => {
		if (Number.isInteger(length) && length >= 0) return length;
		throw new TypeError("Expected function.length to be a positive integer");
	};
}));
// ../../../node_modules/.pnpm/better-sqlite3@13.2.0/node_modules/better-sqlite3/lib/methods/table.js
var require_table = /* @__PURE__ */ require_rolldown_runtime.__commonJSMin(((exports, module) => {
	var { cppdb } = require_util();
	module.exports = function defineTable(name, factory) {
		if (typeof name !== "string") throw new TypeError("Expected first argument to be a string");
		if (!name) throw new TypeError("Virtual table module name cannot be an empty string");
		let eponymous = false;
		if (typeof factory === "object" && factory !== null) {
			eponymous = true;
			factory = defer(parseTableDefinition(factory, "used", name));
		} else {
			if (typeof factory !== "function") throw new TypeError("Expected second argument to be a function or a table definition object");
			factory = wrapFactory(factory);
		}
		this[cppdb].table(factory, name, eponymous);
		return this;
	};
	function wrapFactory(factory) {
		return function virtualTableFactory(moduleName, databaseName, tableName, ...args) {
			const thisObject = {
				module: moduleName,
				database: databaseName,
				table: tableName
			};
			const def = apply.call(factory, thisObject, args);
			if (typeof def !== "object" || def === null) throw new TypeError(`Virtual table module "${moduleName}" did not return a table definition object`);
			return parseTableDefinition(def, "returned", moduleName);
		};
	}
	function parseTableDefinition(def, verb, moduleName) {
		if (!hasOwnProperty.call(def, "rows")) throw new TypeError(`Virtual table module "${moduleName}" ${verb} a table definition without a "rows" property`);
		if (!hasOwnProperty.call(def, "columns")) throw new TypeError(`Virtual table module "${moduleName}" ${verb} a table definition without a "columns" property`);
		const rows = def.rows;
		if (typeof rows !== "function" || Object.getPrototypeOf(rows) !== GeneratorFunctionPrototype) throw new TypeError(`Virtual table module "${moduleName}" ${verb} a table definition with an invalid "rows" property (should be a generator function)`);
		let columns = def.columns;
		if (!Array.isArray(columns) || !isStringArray(columns = [...columns])) throw new TypeError(`Virtual table module "${moduleName}" ${verb} a table definition with an invalid "columns" property (should be an array of strings)`);
		if (columns.length !== new Set(columns).size) throw new TypeError(`Virtual table module "${moduleName}" ${verb} a table definition with duplicate column names`);
		if (!columns.length) throw new RangeError(`Virtual table module "${moduleName}" ${verb} a table definition with zero columns`);
		let parameters;
		if (hasOwnProperty.call(def, "parameters")) {
			parameters = def.parameters;
			if (!Array.isArray(parameters) || !isStringArray(parameters = [...parameters])) throw new TypeError(`Virtual table module "${moduleName}" ${verb} a table definition with an invalid "parameters" property (should be an array of strings)`);
		} else parameters = inferParameters(rows);
		if (parameters.length !== new Set(parameters).size) throw new TypeError(`Virtual table module "${moduleName}" ${verb} a table definition with duplicate parameter names`);
		if (parameters.length > 32) throw new RangeError(`Virtual table module "${moduleName}" ${verb} a table definition with more than the maximum number of 32 parameters`);
		for (const parameter of parameters) if (columns.includes(parameter)) throw new TypeError(`Virtual table module "${moduleName}" ${verb} a table definition with column "${parameter}" which was ambiguously defined as both a column and parameter`);
		let safeIntegers = 2;
		if (hasOwnProperty.call(def, "safeIntegers")) {
			const bool = def.safeIntegers;
			if (typeof bool !== "boolean") throw new TypeError(`Virtual table module "${moduleName}" ${verb} a table definition with an invalid "safeIntegers" property (should be a boolean)`);
			safeIntegers = +bool;
		}
		let directOnly = false;
		if (hasOwnProperty.call(def, "directOnly")) {
			directOnly = def.directOnly;
			if (typeof directOnly !== "boolean") throw new TypeError(`Virtual table module "${moduleName}" ${verb} a table definition with an invalid "directOnly" property (should be a boolean)`);
		}
		return [
			`CREATE TABLE x(${[...parameters.map(identifier).map((str) => `${str} HIDDEN`), ...columns.map(identifier)].join(", ")});`,
			wrapGenerator(rows, new Map(columns.map((x, i) => [x, parameters.length + i])), moduleName),
			parameters,
			safeIntegers,
			directOnly
		];
	}
	function wrapGenerator(generator, columnMap, moduleName) {
		return function* virtualTable(...args) {
			const output = args.map((x) => Buffer.isBuffer(x) ? Buffer.from(x) : x);
			for (let i = 0; i < columnMap.size; ++i) output.push(null);
			for (const row of generator(...args)) if (Array.isArray(row)) {
				extractRowArray(row, output, columnMap.size, moduleName);
				yield output;
			} else if (typeof row === "object" && row !== null) {
				extractRowObject(row, output, columnMap, moduleName);
				yield output;
			} else throw new TypeError(`Virtual table module "${moduleName}" yielded something that isn't a valid row object`);
		};
	}
	function extractRowArray(row, output, columnCount, moduleName) {
		if (row.length !== columnCount) throw new TypeError(`Virtual table module "${moduleName}" yielded a row with an incorrect number of columns`);
		const offset = output.length - columnCount;
		for (let i = 0; i < columnCount; ++i) output[i + offset] = row[i];
	}
	function extractRowObject(row, output, columnMap, moduleName) {
		let count = 0;
		for (const key of Object.keys(row)) {
			const index = columnMap.get(key);
			if (index === void 0) throw new TypeError(`Virtual table module "${moduleName}" yielded a row with an undeclared column "${key}"`);
			output[index] = row[key];
			count += 1;
		}
		if (count !== columnMap.size) throw new TypeError(`Virtual table module "${moduleName}" yielded a row with missing columns`);
	}
	function inferParameters({ length }) {
		if (!Number.isInteger(length) || length < 0) throw new TypeError("Expected function.length to be a positive integer");
		const params = [];
		for (let i = 0; i < length; ++i) params.push(`$${i + 1}`);
		return params;
	}
	var { hasOwnProperty } = Object.prototype;
	var { apply } = Function.prototype;
	var GeneratorFunctionPrototype = Object.getPrototypeOf(function* () {});
	var identifier = (str) => `"${str.replace(/"/g, "\"\"")}"`;
	var defer = (x) => () => x;
	var isStringArray = (arr) => {
		for (let i = 0; i < arr.length; ++i) if (typeof arr[i] !== "string") return false;
		return true;
	};
}));
// ../../../node_modules/.pnpm/better-sqlite3@13.2.0/node_modules/better-sqlite3/lib/methods/inspect.js
var require_inspect = /* @__PURE__ */ require_rolldown_runtime.__commonJSMin(((exports, module) => {
	var DatabaseInspection = function Database() {};
	module.exports = function inspect(depth, opts) {
		return Object.assign(new DatabaseInspection(), this);
	};
}));
// ../../../node_modules/.pnpm/better-sqlite3@13.2.0/node_modules/better-sqlite3/lib/database.js
var require_database = /* @__PURE__ */ require_rolldown_runtime.__commonJSMin(((exports, module) => {
	var fs = require("fs");
	var path = require("path");
	var util = require_util();
	var SqliteError = require_sqlite_error();
	module.exports = function createDatabase(getAddon, allowNativeBinding) {
		function Database(filenameGiven, options) {
			if (new.target == null) return new Database(filenameGiven, options);
			let buffer;
			let fd;
			if (Buffer.isBuffer(filenameGiven)) {
				buffer = filenameGiven;
				filenameGiven = ":memory:";
			} else if (typeof filenameGiven === "number") {
				if (!Number.isInteger(filenameGiven) || filenameGiven < 0 || filenameGiven > 0x7fffffff) throw new TypeError("Expected the file descriptor to be a non-negative 32-bit integer");
				fd = filenameGiven;
				filenameGiven = `fd:${fd}`;
			}
			if (filenameGiven == null) filenameGiven = "";
			if (options == null) options = {};
			if (typeof filenameGiven !== "string") throw new TypeError("Expected first argument to be a string");
			if (typeof options !== "object") throw new TypeError("Expected second argument to be an options object");
			if ("readOnly" in options) throw new TypeError("Misspelled option \"readOnly\" should be \"readonly\"");
			if ("memory" in options) throw new TypeError("Option \"memory\" was removed in v7.0.0 (use \":memory:\" filename instead)");
			const filename = filenameGiven.trim();
			const anonymous = filename === "" || filename === ":memory:";
			const readonly = util.getBooleanOption(options, "readonly");
			const fileMustExist = util.getBooleanOption(options, "fileMustExist");
			const timeout = "timeout" in options ? options.timeout : 5e3;
			const verbose = "verbose" in options ? options.verbose : null;
			const nativeBinding = "nativeBinding" in options ? options.nativeBinding : null;
			const journalFd = "journalFd" in options ? options.journalFd : void 0;
			if (readonly && anonymous && !buffer) throw new TypeError("In-memory/temporary databases cannot be readonly");
			if (!Number.isInteger(timeout) || timeout < 0) throw new TypeError("Expected the \"timeout\" option to be a positive integer");
			if (timeout > 0x7fffffff) throw new RangeError("Option \"timeout\" cannot be greater than 2147483647");
			if (verbose != null && typeof verbose !== "function") throw new TypeError("Expected the \"verbose\" option to be a function");
			if (fd !== void 0 && journalFd === void 0) throw new TypeError("The \"journalFd\" option is required when opening a database from a file descriptor");
			if (fd === void 0 && journalFd !== void 0) throw new TypeError("The \"journalFd\" option can only be used when opening a database from a file descriptor");
			if (journalFd !== void 0 && !(Number.isInteger(journalFd) && journalFd >= 0 && journalFd <= 0x7fffffff)) throw new TypeError("Expected the \"journalFd\" option to be a non-negative 32-bit integer");
			if (!allowNativeBinding && "nativeBinding" in options) throw new TypeError("The \"nativeBinding\" option is only supported by the default better-sqlite3 entrypoint");
			if (allowNativeBinding && nativeBinding != null && typeof nativeBinding !== "string" && typeof nativeBinding !== "object") throw new TypeError("Expected the \"nativeBinding\" option to be a string or addon object");
			const addon = getAddon(nativeBinding);
			if (!addon.isInitialized) {
				addon.initialize(SqliteError, arrayFactory, arrayAppender, rowFactory, recordFactory);
				addon.isInitialized = true;
			}
			if (fd === void 0 && !anonymous && !filename.startsWith("file:") && !fs.existsSync(path.dirname(filename))) throw new TypeError("Cannot open database because the directory does not exist");
			Object.defineProperties(this, {
				[util.cppdb]: { value: new addon.Database(filename, filenameGiven, anonymous, readonly, fileMustExist, timeout, verbose || null, buffer || null, fd ?? null, journalFd ?? null) },
				...wrappers.getters
			});
		}
		const wrappers = require_wrappers();
		Database.prototype.prepare = wrappers.prepare;
		Database.prototype.transaction = require_transaction();
		Database.prototype.pragma = require_pragma();
		Database.prototype.explain = require_explain();
		Database.prototype.backup = require_backup();
		Database.prototype.serialize = require_serialize();
		Database.prototype.function = require_function();
		Database.prototype.aggregate = require_aggregate();
		Database.prototype.table = require_table();
		Database.prototype.loadExtension = wrappers.loadExtension;
		Database.prototype.exec = wrappers.exec;
		Database.prototype.close = wrappers.close;
		Database.prototype.defaultSafeIntegers = wrappers.defaultSafeIntegers;
		Database.prototype.unsafeMode = wrappers.unsafeMode;
		Database.prototype[util.inspect] = require_inspect();
		return Database;
	};
	function arrayFactory(...values) {
		return values;
	}
	function arrayAppender(array, ...values) {
		const offset = array.length;
		for (let i = 0; i < values.length; ++i) array[offset + i] = values[i];
	}
	function rowFactory(...keys) {
		if (!keys.includes("__proto__")) {
			const parameters = keys.map((_, index) => `v${index}`).join(",");
			const properties = keys.map((key, index) => `${JSON.stringify(key)}:v${index}`).join(",");
			return Function(`return (${parameters}) => ({${properties}})`)();
		}
		return (...values) => {
			const row = {};
			for (let i = 0; i < keys.length; ++i) row[keys[i]] = values[i];
			return row;
		};
	}
	function recordFactory(value) {
		return {
			value,
			done: false
		};
	}
}));
// ../../../node_modules/.pnpm/better-sqlite3@13.2.0/node_modules/better-sqlite3/lib/binding.js
var require_binding = /* @__PURE__ */ require_rolldown_runtime.__commonJSMin(((exports, module) => {
	var fs = require("fs");
	var path = require("path");
	var PREBUILD_PLATFORMS = [
		"linux",
		"darwin",
		"win32"
	];
	var PREBUILD_ARCHS = ["x64", "arm64"];
	var DEFAULT_ADDON;
	function getBinding(nativeBinding) {
		if (typeof nativeBinding === "string") return (typeof __non_webpack_require__ === "function" ? __non_webpack_require__ : require)(path.resolve(nativeBinding).replace(/(\.node)?$/, ".node"));
		if (typeof nativeBinding === "object" && nativeBinding !== null) return nativeBinding;
		if (DEFAULT_ADDON) return DEFAULT_ADDON;
		let filename = path.join(__dirname, "..", "build", "Debug", "better_sqlite3.node");
		if (!fs.existsSync(filename)) filename = path.join(__dirname, "..", "build", "Release", "better_sqlite3.node");
		if (fs.existsSync(filename)) return DEFAULT_ADDON = require(filename);
		return DEFAULT_ADDON = require(getPrebuildPath() || filename);
	}
	function getPrebuildPath() {
		if (PREBUILD_PLATFORMS.includes(process.platform) && PREBUILD_ARCHS.includes(process.arch)) {
			const target = `${isLinuxMusl() ? "linuxmusl" : process.platform}-${process.arch}`;
			const filename = path.join(__dirname, "..", "prebuilds", `${target}.node`);
			if (fs.existsSync(filename)) return filename;
		}
		return null;
	}
	function isLinuxMusl() {
		if (process.platform !== "linux") return false;
		try {
			const maps = fs.readFileSync("/proc/self/maps", "latin1");
			if (/\/ld-musl-[^/\s]*\.so/.test(maps)) return true;
			if (/\/(?:ld-linux[^/\s]*|libc)\.so\.\d/.test(maps)) return false;
		} catch {}
		const { report } = process;
		const previousExcludeNetwork = report.excludeNetwork;
		report.excludeNetwork = true;
		try {
			return !report.getReport().header.glibcVersionRuntime;
		} finally {
			report.excludeNetwork = previousExcludeNetwork;
		}
	}
	exports.getBinding = getBinding;
	exports.getPrebuildPath = getPrebuildPath;
	if (require.main === module) process.stdout.write(getPrebuildPath() ? "1" : "0");
}));
// ../../../node_modules/.pnpm/better-sqlite3@13.2.0/node_modules/better-sqlite3/lib/index.js
var require_lib = /* @__PURE__ */ require_rolldown_runtime.__commonJSMin(((exports, module) => {
	module.exports = require_database()(require_binding().getBinding, true);
	module.exports.SqliteError = require_sqlite_error();
}));
// ../app/modules/worker/dbService/modules/music_library/statements.ts
var import_lib = /* @__PURE__ */ require_rolldown_runtime.__toESM(require_lib(), 1);
/**
* 创建所有默认列表查询语句
* @returns 查询语句
*/
var createDefaultListQueryStatement = () => {
	return dbPrepare(`
    SELECT
      sl.id,
      sl.parent_id,
      sl.name,
      sl.type,
      sl.meta,
      COUNT(s.id) AS song_count
    FROM main.my_list sl
    LEFT JOIN main.my_list_music_info s
      ON s.list_id = sl.id
    WHERE sl.type = '${require_nodejs.LIST_IDS.DEFAULT}'
    GROUP BY
      sl.id,
      sl.parent_id,
      sl.name,
      sl.type,
      sl.meta;
    `);
};
/**
* 创建所有用户列表查询语句
* @returns 查询语句
*/
var createAllUserListQueryStatement = () => {
	return dbPrepare(`
    SELECT
      sl.id,
      sl.parent_id,
      sl.name,
      sl.type,
      sl.meta,
      sl.position,
      COUNT(s.id) AS song_count
    FROM main.my_list sl
    LEFT JOIN main.my_list_music_info s
      ON s.list_id = sl.id
    WHERE sl.type <> '${require_nodejs.LIST_IDS.DEFAULT}'
    GROUP BY
      sl.id,
      sl.parent_id,
      sl.name,
      sl.type,
      sl.meta,
      sl.position
    ORDER BY sl.position ASC;
    `);
};
/**
* 创建单个列表查询语句
* @returns 查询语句
*/
/**
* 创建子列表查询语句
* @returns 查询语句
*/
/**
* 创建列表插入语句
* @returns 插入语句
*/
var createListInsertStatement = () => {
	return dbPrepare(`
    INSERT INTO "main"."my_list" ("id", "parent_id", "name", "type", "meta", "position")
    VALUES (@id, @parent_id, @name, @type, @meta, @position)`);
};
/**
* 创建列表清空语句
* @returns 清空语句
*/
var createListClearStatement = () => {
	return dbPrepare(`
    DELETE FROM "main"."my_list"
    WHERE "parent_id"=? AND "type"<>'${require_nodejs.LIST_IDS.DEFAULT}'
  `);
};
/**
* 创建列表清空语句
* @returns 清空语句
*/
var createListClearNullStatement = () => {
	return dbPrepare(`
    DELETE FROM "main"."my_list"
    WHERE "parent_id" IS NULL AND "type"<>'${require_nodejs.LIST_IDS.DEFAULT}'
  `);
};
/**
* 创建全部列表清空语句
* @returns 清空语句
*/
var createListClearAllStatement = () => {
	return dbPrepare(`DELETE FROM "main"."my_list" WHERE "type"<>'${require_nodejs.LIST_IDS.DEFAULT}'`);
};
/**
* 创建列表删除语句
* @returns 删除语句
*/
var createListDeleteStatement = () => {
	return dbPrepare(`DELETE FROM "main"."my_list" WHERE "id"=? AND "type"<>'${require_nodejs.LIST_IDS.DEFAULT}'`);
};
/**
* 创建列表更新语句
* @returns 更新语句
*/
var createListUpdateStatement = () => {
	return dbPrepare(`
    UPDATE "main"."my_list"
    SET "name"=@name, "meta"=@meta
    WHERE "id"=@id`);
};
/**
* 创建音乐信息查询语句
* @returns 查询语句
*/
var createMusicInfoQueryStatement$1 = () => {
	return dbPrepare(`
    SELECT mInfo."id", mInfo."list_id", mInfo."name", mInfo."singer", mInfo."is_local", mInfo."interval", mInfo."meta", O."order"
    FROM my_list_music_info mInfo
    LEFT JOIN my_list_music_info_order O
    ON mInfo.id=O.music_id AND O.list_id=@list_id
    WHERE mInfo.list_id=@list_id
    ORDER BY O."order" ASC
    `);
};
/**
* 创建音乐信息插入语句
* @returns 插入语句
*/
var createMusicInfoInsertStatement$1 = () => {
	return dbPrepare(`
    INSERT INTO "main"."my_list_music_info" ("id", "list_id", "name", "singer", "is_local", "interval", "meta")
    VALUES (@id, @list_id, @name, @singer, @is_local, @interval, @meta)`);
};
/**
* 创建音乐信息更新语句
* @returns 更新语句
*/
var createMusicInfoUpdateStatement = () => {
	return dbPrepare(`
    UPDATE "main"."my_list_music_info"
    SET "name"=@name, "singer"=@singer, "is_local"=@is_local, "interval"=@interval, "meta"=@meta
    WHERE "id"=@id AND "list_id"=@list_id`);
};
/**
* 创建清空音乐信息语句
* @returns 删除语句
*/
var createMusicInfoClearStatement$1 = () => {
	return dbPrepare("DELETE FROM \"main\".\"my_list_music_info\"");
};
/**
* 创建根据列表id批量删除音乐信息语句
* @returns 删除语句
*/
var createMusicInfoDeleteByListIdStatement = () => {
	return dbPrepare("DELETE FROM \"main\".\"my_list_music_info\" WHERE \"list_id\"=?");
};
/**
* 创建根据列表Id与音乐id批量删除音乐信息语句
* @returns 删除语句
*/
var createMusicInfoDeleteStatement$1 = () => {
	return dbPrepare("DELETE FROM \"main\".\"my_list_music_info\" WHERE \"id\"=@id AND \"list_id\"=@list_id");
};
/**
* 创建根据列表Id与音乐id查询音乐信息语句
* @returns 删除语句
*/
var createMusicInfoByListAndMusicInfoIdQueryStatement = () => {
	return dbPrepare(`SELECT "id", "name", "singer", "is_local", "interval", "meta"
    FROM "main"."my_list_music_info"
    WHERE "id"=@music_id
    AND "list_id"=@list_id`);
};
/**
* 创建根据音乐id查询音乐信息语句
* @returns 删除语句
*/
var createMusicInfoByMusicInfoIdQueryStatement = () => {
	return dbPrepare(`SELECT "id", "name", "singer", "is_local", "interval", "meta", "list_id"
    FROM "main"."my_list_music_info"
    WHERE "id"=?`);
};
/**
* 创建根据列表Id与音乐id查询音乐排序语句
* @returns 查询语句
*/
var createMusicInfoOrderStatement = () => {
	return dbPrepare(`SELECT "list_id", "music_id", "order"
    FROM "main"."my_list_music_info_order"
    WHERE "list_id"=@list_id AND "music_id"=@music_id`);
};
/**
* 创建音乐信息排序插入语句
* @returns 插入语句
*/
var createMusicInfoOrderInsertStatement = () => {
	return dbPrepare(`
    INSERT INTO "main"."my_list_music_info_order" ("list_id", "music_id", "order")
    VALUES (@list_id, @music_id, @order)`);
};
/**
* 创建清空音乐排序语句
* @returns 删除语句
*/
var createMusicInfoOrderClearStatement = () => {
	return dbPrepare("DELETE FROM \"main\".\"my_list_music_info_order\"");
};
/**
* 创建根据列表id删除音乐排序语句
* @returns 删除语句
*/
var createMusicInfoOrderDeleteByListIdStatement = () => {
	return dbPrepare("DELETE FROM \"main\".\"my_list_music_info_order\" WHERE \"list_id\"=?");
};
/**
* 创建根据列表Id与音乐id删除音乐排序语句
* @returns 删除语句
*/
var createMusicInfoOrderDeleteStatement = () => {
	return dbPrepare("DELETE FROM \"main\".\"my_list_music_info_order\" WHERE \"music_id\"=@id AND \"list_id\"=@list_id");
};
var createLocalMusicInfoQueryStatement = () => {
	return dbPrepare(`
    SELECT mInfo."id", mInfo."list_id", mInfo."meta"
    FROM my_list_music_info mInfo
    WHERE mInfo.is_local=1
  `);
};
var createLocalMusicInfoUpdateStatement$1 = () => {
	return dbPrepare(`
    UPDATE my_list_music_info
    SET "meta"=@meta
    WHERE "id"=@id AND "list_id"=@list_id AND is_local=1
  `);
};
// ../app/modules/worker/dbService/modules/music_library/dbHelper.ts
/**
* 获取所有默认用户列表信息
* @returns
*/
var queryDefaultList = () => {
	return createDefaultListQueryStatement().all();
};
/**
* 获取所有用户列表信息
* @returns
*/
var queryAllUserList = () => {
	return createAllUserListQueryStatement().all();
};
/**
* 获取单个用户列表信息
* @returns
*/
/**
* 获取用户列表
* @returns
*/
/**
* 批量插入用户列表
* @param parentId 父列表id
* @param lists 列表
* @param isClear 是否清空列表
*/
var inertUserLists = (parentId, lists, isClear = false) => {
	const db = getDB();
	const listClearStatement = (parentId == null ? createListClearNullStatement : createListClearStatement)();
	const listInsertStatement = createListInsertStatement();
	db.transaction((parentId, lists, isClear) => {
		if (isClear) {
			if (parentId == null) listClearStatement.run();
			else listClearStatement.run(parentId);
		}
		for (const list of lists) listInsertStatement.run({
			id: list.id,
			parent_id: list.parent_id,
			name: list.name,
			type: list.type,
			meta: list.meta,
			position: list.position
		});
	})(parentId, lists, isClear);
};
/**
* 批量删除用户列表及列表内歌曲
* @param listIds 列表id
*/
var deleteUserLists = (listIds) => {
	const db = getDB();
	const listDeleteStatement = createListDeleteStatement();
	const musicInfoDeleteByListIdStatement = createMusicInfoDeleteByListIdStatement();
	const musicInfoOrderDeleteByListIdStatement = createMusicInfoOrderDeleteByListIdStatement();
	db.transaction((listIds) => {
		for (const id of listIds) {
			listDeleteStatement.run(id);
			musicInfoDeleteByListIdStatement.run(id);
			musicInfoOrderDeleteByListIdStatement.run(id);
		}
	})(listIds);
};
/**
* 批量更新用户列表
* @param lists 列表
*/
var updateUserLists$1 = (lists) => {
	const db = getDB();
	const listUpdateStatement = createListUpdateStatement();
	db.transaction((lists) => {
		for (const list of lists) listUpdateStatement.run(list);
	})(lists);
};
/**
* 批量添加歌曲
* @param list
*/
var insertMusicInfoList = (list) => {
	const musicInfoInsertStatement = createMusicInfoInsertStatement$1();
	const musicInfoOrderInsertStatement = createMusicInfoOrderInsertStatement();
	getDB().transaction((musics) => {
		for (const music of musics) {
			musicInfoInsertStatement.run(music);
			musicInfoOrderInsertStatement.run({
				list_id: music.list_id,
				music_id: music.id,
				order: music.order
			});
		}
	})(list);
};
/**
* 批量添加歌曲并刷新排序
* @param list 新增歌曲
* @param listId 列表Id
* @param listAll 原始列表歌曲，列表去重后
*/
var insertMusicInfoListAndRefreshOrder = (list, listId, listAll) => {
	const musicInfoInsertStatement = createMusicInfoInsertStatement$1();
	const musicInfoOrderInsertStatement = createMusicInfoOrderInsertStatement();
	const musicInfoOrderDeleteByListIdStatement = createMusicInfoOrderDeleteByListIdStatement();
	getDB().transaction((list, listId, listAll) => {
		musicInfoOrderDeleteByListIdStatement.run(listId);
		for (const music of list) {
			musicInfoInsertStatement.run(music);
			musicInfoOrderInsertStatement.run({
				list_id: music.list_id,
				music_id: music.id,
				order: music.order
			});
		}
		for (const music of listAll) musicInfoOrderInsertStatement.run({
			list_id: music.list_id,
			music_id: music.id,
			order: music.order
		});
	})(list, listId, listAll);
};
/**
* 批量更新歌曲
* @param list
*/
var updateMusicInfos = (list) => {
	const musicInfoUpdateStatement = createMusicInfoUpdateStatement();
	getDB().transaction((musics) => {
		for (const music of musics) musicInfoUpdateStatement.run(music);
	})(list);
};
/**
* 获取列表内的歌曲
* @param listId 列表Id
* @returns 列表歌曲
*/
var queryMusicInfoByListId = (listId) => {
	return createMusicInfoQueryStatement$1().all({ list_id: listId });
};
/**
* 批量移动歌曲
* @param fromId 源列表Id
* @param ids 要移动的歌曲
* @param musicInfos 音乐信息
*/
var moveMusicInfo = (fromId, ids, musicInfos) => {
	const musicInfoInsertStatement = createMusicInfoInsertStatement$1();
	const musicInfoOrderInsertStatement = createMusicInfoOrderInsertStatement();
	const musicInfoDeleteStatement = createMusicInfoDeleteStatement$1();
	const musicInfoOrderDeleteStatement = createMusicInfoOrderDeleteStatement();
	getDB().transaction((fromId, ids, musicInfos) => {
		for (const id of ids) {
			musicInfoDeleteStatement.run({
				list_id: fromId,
				id
			});
			musicInfoOrderDeleteStatement.run({
				list_id: fromId,
				id
			});
		}
		for (const music of musicInfos) {
			musicInfoInsertStatement.run(music);
			musicInfoOrderInsertStatement.run({
				list_id: music.list_id,
				music_id: music.id,
				order: music.order
			});
		}
	})(fromId, ids, musicInfos);
};
/**
* 批量移动歌曲并刷新排序
* @param fromId 源列表Id
* @param ids 要移动的歌曲id，原始选择的歌曲
* @param musicInfos 要移动的歌曲，目标列表去重后
* @param toListAll 目标列表歌曲
*/
var moveMusicInfoAndRefreshOrder = (fromId, ids, toId, musicInfos, toListAll) => {
	const musicInfoInsertStatement = createMusicInfoInsertStatement$1();
	const musicInfoDeleteStatement = createMusicInfoDeleteStatement$1();
	const musicInfoOrderDeleteStatement = createMusicInfoOrderDeleteStatement();
	const musicInfoOrderInsertStatement = createMusicInfoOrderInsertStatement();
	const musicInfoOrderDeleteByListIdStatement = createMusicInfoOrderDeleteByListIdStatement();
	getDB().transaction((fromId, ids, musicInfos, toListAll) => {
		for (const id of ids) {
			musicInfoDeleteStatement.run({
				list_id: fromId,
				id
			});
			musicInfoOrderDeleteStatement.run({
				list_id: fromId,
				id
			});
		}
		musicInfoOrderDeleteByListIdStatement.run(toId);
		for (const music of musicInfos) {
			musicInfoInsertStatement.run(music);
			musicInfoOrderInsertStatement.run({
				list_id: music.list_id,
				music_id: music.id,
				order: music.order
			});
		}
		for (const music of toListAll) musicInfoOrderInsertStatement.run({
			list_id: music.list_id,
			music_id: music.id,
			order: music.order
		});
	})(fromId, ids, musicInfos, toListAll);
};
/**
* 批量移除列表内音乐
* @param listId 列表id
* @param ids 音乐id
*/
var removeMusicInfos = (listId, ids) => {
	const musicInfoDeleteStatement = createMusicInfoDeleteStatement$1();
	const musicInfoOrderDeleteStatement = createMusicInfoOrderDeleteStatement();
	getDB().transaction((listId, ids) => {
		for (const id of ids) {
			musicInfoDeleteStatement.run({
				list_id: listId,
				id
			});
			musicInfoOrderDeleteStatement.run({
				list_id: listId,
				id
			});
		}
	})(listId, ids);
};
/**
* 清空列表内歌曲
* @param list_id 列表id
*/
var removeMusicInfoByListId = (ids) => {
	const db = getDB();
	const musicInfoDeleteByListIdStatement = createMusicInfoDeleteByListIdStatement();
	const musicInfoOrderDeleteByListIdStatement = createMusicInfoOrderDeleteByListIdStatement();
	db.transaction((ids) => {
		for (const id of ids) {
			musicInfoDeleteByListIdStatement.run(id);
			musicInfoOrderDeleteByListIdStatement.run(id);
		}
	})(ids);
};
/**
* 创建根据列表Id与音乐id查询音乐信息
* @param listId 列表id
* @param musicId 音乐id
* @returns
*/
var queryMusicInfoByListIdAndMusicInfoId = (listId, musicId) => {
	return createMusicInfoByListAndMusicInfoIdQueryStatement().get({
		list_id: listId,
		music_id: musicId
	});
};
/**
* 创建根据音乐id查询所有列表的音乐信息
* @param id 音乐id
* @returns
*/
var queryMusicInfoByMusicInfoId = (id) => {
	return createMusicInfoByMusicInfoIdQueryStatement().all(id);
};
/**
* 批量更新歌曲位置
* @param listId 列表id
* @param musicInfoOrders 音乐顺序
*/
var updateMusicInfoOrder = (listId, musicInfoOrders) => {
	const db = getDB();
	const musicInfoOrderInsertStatement = createMusicInfoOrderInsertStatement();
	const musicInfoOrderDeleteByListIdStatement = createMusicInfoOrderDeleteByListIdStatement();
	db.transaction((listId, musicInfoOrders) => {
		musicInfoOrderDeleteByListIdStatement.run(listId);
		for (const orderInfo of musicInfoOrders) musicInfoOrderInsertStatement.run(orderInfo);
	})(listId, musicInfoOrders);
};
/**
* 覆盖列表内的歌曲
* @param listId 列表id
* @param musicInfos 歌曲列表
*/
var overwriteMusicInfo = (listId, musicInfos) => {
	const db = getDB();
	const musicInfoDeleteByListIdStatement = createMusicInfoDeleteByListIdStatement();
	const musicInfoOrderDeleteByListIdStatement = createMusicInfoOrderDeleteByListIdStatement();
	const musicInfoInsertStatement = createMusicInfoInsertStatement$1();
	const musicInfoOrderInsertStatement = createMusicInfoOrderInsertStatement();
	db.transaction((listId, musicInfos) => {
		musicInfoDeleteByListIdStatement.run(listId);
		musicInfoOrderDeleteByListIdStatement.run(listId);
		for (const musicInfo of musicInfos) {
			musicInfoInsertStatement.run(musicInfo);
			musicInfoOrderInsertStatement.run({
				list_id: musicInfo.list_id,
				music_id: musicInfo.id,
				order: musicInfo.order
			});
		}
	})(listId, musicInfos);
};
/**
* 覆盖整个列表
* @param lists 列表
* @param musicInfos 歌曲列表
*/
var overwriteListData = (lists, musicInfos) => {
	const db = getDB();
	const listClearAllStatement = createListClearAllStatement();
	const listInsertStatement = createListInsertStatement();
	const musicInfoClearStatement = createMusicInfoClearStatement$1();
	const musicInfoInsertStatement = createMusicInfoInsertStatement$1();
	const musicInfoOrderClearStatement = createMusicInfoOrderClearStatement();
	const musicInfoOrderInsertStatement = createMusicInfoOrderInsertStatement();
	db.transaction((lists, musicInfos) => {
		listClearAllStatement.run();
		for (const list of lists) listInsertStatement.run({
			id: list.id,
			parent_id: list.parent_id,
			name: list.name,
			type: list.type,
			meta: list.meta,
			position: list.position
		});
		musicInfoClearStatement.run();
		musicInfoOrderClearStatement.run();
		for (const musicInfo of musicInfos) {
			musicInfoInsertStatement.run(musicInfo);
			musicInfoOrderInsertStatement.run({
				list_id: musicInfo.list_id,
				music_id: musicInfo.id,
				order: musicInfo.order
			});
		}
	})(lists, musicInfos);
};
/**
* 获取列表内音乐的排序
* @param listId 列表id
* @param musicId 音乐id
* @returns 音乐排序信息
*/
var getMusicInfoOrder = (listId, musicId) => {
	return createMusicInfoOrderStatement().get({
		list_id: listId,
		music_id: musicId
	});
};
var queryLocalMusicInfo$1 = () => {
	return createLocalMusicInfoQueryStatement().all();
};
var updateLocalMusicInfo$1 = (params) => {
	const db = getDB();
	const localMusicInfoUpdateStatement = createLocalMusicInfoUpdateStatement$1();
	db.transaction((params) => {
		for (const item of params) localMusicInfoUpdateStatement.run(item);
	})(params);
};
// ../app/modules/worker/dbService/modules/play_list/statements.ts
/**
* 查询语句
* @returns 查询语句
*/
var createQueryStatement$4 = () => {
	return dbPrepare(`
    SELECT "item_id", "position", "played", "play_later", "id", "list_id", "name", "singer", "interval", "is_local", "source", "meta"
    FROM "main"."play_list_music_info"
    ORDER BY position ASC
    `);
};
/**
* 插入语句
* @returns 插入语句
*/
var createInsertStatement$4 = () => {
	return dbPrepare(`
    INSERT INTO "main"."play_list_music_info" ("item_id", "position", "played", "play_later", "id", "list_id", "name", "singer", "is_local", "source", "interval", "meta")
    VALUES (@item_id, @position, @played, @play_later, @id, @list_id, @name, @singer, @is_local, @source, @interval, @meta)`);
};
/**
* 清空语句
* @returns 清空语句
*/
var createClearStatement$4 = () => {
	return dbPrepare(`
    DELETE FROM "main"."play_list_music_info"
  `);
};
/**
* 删除语句
* @returns 删除语句
*/
var createDeleteStatement$2 = () => {
	return dbPrepare(`
    DELETE FROM "main"."play_list_music_info"
    WHERE "item_id"=?
  `);
};
/**
* 更新语句
* @returns 更新语句
*/
var createUpdateStatement$1 = () => {
	return dbPrepare(`
    UPDATE "main"."play_list_music_info"
    SET "name"=@name, "singer"=@singer, "is_local"=@is_local, "interval"=@interval, "meta"=@meta
    WHERE "id"=@id AND "list_id"=@list_id`);
};
/**
* 更新语句
* @returns 更新语句
*/
var createUpdatePlayedStatement = () => {
	return dbPrepare(`
    UPDATE "main"."play_list_music_info"
    SET "played"=@played
    WHERE "item_id"=@item_id`);
};
/**
* 更新位置语句
* @returns 更新位置语句
*/
var createUpdatePositionStatement$1 = () => {
	return dbPrepare(`
    UPDATE "main"."play_list_music_info"
    SET "position"=@position
    WHERE "item_id"=@item_id`);
};
var createQueryListMusicInfoStatement = () => {
	return dbPrepare(`
    SELECT "item_id", "meta"
    FROM "main"."play_list_music_info"
    WHERE is_local=1
  `);
};
var createLocalMusicInfoUpdateStatement = () => {
	return dbPrepare(`
    UPDATE "main"."play_list_music_info"
    SET "meta"=@meta
    WHERE "item_id"=@item_id`);
};
// ../app/modules/worker/dbService/modules/play_list/dbHelper.ts
/**
* 查询
*/
var queryList = () => {
	return createQueryStatement$4().all();
};
/**
* 覆盖插入
* @param list 列表
*/
var overrideList = (list) => {
	const db = getDB();
	const insertStatement = createInsertStatement$4();
	const clearStatement = createClearStatement$4();
	db.transaction((list) => {
		clearStatement.run();
		for (const info of list) insertStatement.run(info);
	})(list);
};
/**
* 批量插入
* @param list 列表
*/
var inertInfo = (list) => {
	const db = getDB();
	const insertStatement = createInsertStatement$4();
	db.transaction((list) => {
		for (const info of list) insertStatement.run(info);
	})(list);
};
/**
* 批量删除
* @param ids 列表
*/
var deleteInfo = (ids) => {
	const db = getDB();
	const deleteStatement = createDeleteStatement$2();
	db.transaction((ids) => {
		for (const id of ids) deleteStatement.run(id);
	})(ids);
};
/**
* 批量更新
* @param list 列表
*/
var updateInfo = (list) => {
	const db = getDB();
	const updateStatement = createUpdateStatement$1();
	db.transaction((list) => {
		for (const info of list) updateStatement.run(info);
	})(list);
};
/**
* 批量播放状态更新
* @param list 列表
*/
var updatePlayedInfo = (list) => {
	const db = getDB();
	const updateStatement = createUpdatePlayedStatement();
	db.transaction((list) => {
		for (const info of list) updateStatement.run(info);
	})(list);
};
/**
* 批量位置更新
* @param list 列表
*/
var updatePositionInfo = (list) => {
	const db = getDB();
	const updateStatement = createUpdatePositionStatement$1();
	db.transaction((list) => {
		for (const info of list) updateStatement.run(info);
	})(list);
};
/**
* 清空
*/
var clearList = () => {
	createClearStatement$4().run();
};
var queryLocalMusicInfo = () => {
	return createQueryListMusicInfoStatement().all();
};
var updateLocalMusicInfo = (params) => {
	const db = getDB();
	const updateStatement = createLocalMusicInfoUpdateStatement();
	db.transaction((params) => {
		for (const info of params) updateStatement.run(info);
	})(params);
};
// ../app/modules/worker/dbService/tables.ts
var tables = /* @__PURE__ */ new Map();
tables.set("metadata", `
  CREATE TABLE "metadata" (
    "field_name" TEXT NOT NULL,
    "field_value" TEXT,
    UNIQUE("field_name") ON CONFLICT REPLACE
  );
`);
tables.set("my_list", `
  CREATE TABLE "my_list" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "parent_id" TEXT,
    "meta" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    PRIMARY KEY("id")
  );
`);
tables.set("my_list_music_info", `
  CREATE TABLE "my_list_music_info" (
    "id" TEXT NOT NULL,
    "list_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "singer" TEXT NOT NULL,
    "interval" TEXT,
    "is_local" INTEGER NOT NULL,
    "meta" TEXT NOT NULL,
    UNIQUE("id","list_id") ON CONFLICT REPLACE
  );
`);
tables.set("index_my_list_music_info", `
  CREATE INDEX "index_my_list_music_info" ON "my_list_music_info" (
    "id",
    "list_id"
  );
`);
tables.set("my_list_music_info_order", `
  CREATE TABLE "my_list_music_info_order" (
    "list_id" TEXT NOT NULL,
    "music_id" TEXT NOT NULL,
    "order" INTEGER NOT NULL
  );
`);
tables.set("index_my_list_music_info_order", `
  CREATE INDEX "index_my_list_music_info_order" ON "my_list_music_info_order" (
    "list_id",
    "music_id"
  );
`);
tables.set("music_info_other_source", `
  CREATE TABLE "music_info_other_source" (
    "source_id" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "singer" TEXT NOT NULL,
    "interval" TEXT,
    "meta" TEXT NOT NULL,
    "time" INTEGER NOT NULL,
    "order" INTEGER NOT NULL,
    UNIQUE("source_id","id") ON CONFLICT REPLACE
  );
`);
tables.set("index_music_info_other_source", `
  CREATE INDEX "index_music_info_other_source" ON "music_info_other_source" (
    "source_id",
    "id"
  );
`);
tables.set("play_list_music_info", `
  CREATE TABLE "play_list_music_info" (
    "item_id" string NOT NULL,
    "position" INTEGER NOT NULL,
    "played" INTEGER NOT NULL,
    "play_later" INTEGER NOT NULL,
    "source" INTEGER NOT NULL,
    "id" TEXT NOT NULL,
    "list_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "singer" TEXT NOT NULL,
    "interval" TEXT,
    "is_local" INTEGER NOT NULL,
    "meta" TEXT NOT NULL,
    UNIQUE("item_id")
  );
`);
tables.set("lyric", `
  -- TODO  "meta" TEXT NOT NULL,
  CREATE TABLE "lyric" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "singer" TEXT,
    "interval" TEXT,
    "lyric" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    UNIQUE("id","type") ON CONFLICT REPLACE
  );
`);
tables.set("music_url", `
  CREATE TABLE "music_url" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    UNIQUE("id") ON CONFLICT REPLACE
  );
`);
tables.set("download_list", `
  CREATE TABLE "download_list" (
    "id" TEXT NOT NULL,
    "is_complate" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "status_text" TEXT NOT NULL,
    "progress_downloaded" INTEGER NOT NULL,
    "progress_total" INTEGER NOT NULL,
    "url" TEXT,
    "quality" TEXT NOT NULL,
    "ext" TEXT NOT NULL,
    "file_name" TEXT NOT NULL,
    "file_path" TEXT NOT NULL,
    "music_info" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    PRIMARY KEY("id")
  );
`);
tables.set("dislike_list", `
  CREATE TABLE "dislike_list" (
    "type" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "meta" TEXT
  );
`);
tables.set("play_count", `
  CREATE TABLE "play_count" (
    "name" TEXT NOT NULL,
    "singer" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "time" INTEGER NOT NULL,
    "meta" TEXT,
    UNIQUE("name","singer") ON CONFLICT REPLACE
  );
`);
tables.set("log", `
  -- type: music_play list_play
  CREATE TABLE "log" (
    "time" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "content" TEXT NOT NULL
  );
`);
// ../app/modules/worker/dbService/migrate.ts
var updateDBVersion = (db) => {
	db.prepare("UPDATE \"main\".\"metadata\" SET \"field_value\"=@value WHERE \"field_name\"=@name").run({
		name: "db_version",
		value: "3"
	});
};
var migrateV1 = (db) => {
	const sql = `
    BEGIN TRANSACTION;
    -- 1. rename old table
    ALTER TABLE play_list_music_info RENAME TO play_list_music_info_old;

    -- 2. create new table
    ${tables.get("play_list_music_info")}

    -- 3. data migration
    INSERT INTO play_list_music_info (item_id, position, played, play_later, id, list_id, name, singer, interval, is_local, meta, source)
    SELECT item_id, position, played, play_later, id, list_id, name, singer, interval, is_local, meta, 0 AS source
    FROM play_list_music_info_old;

    -- 4. drop old table
    DROP TABLE play_list_music_info_old;
    COMMIT;
  `;
	db.exec(sql);
	updateDBVersion(db);
};
var migrateV2 = (machineId) => {
	const list = queryLocalMusicInfo$1();
	for (const item of list) {
		const meta = JSON.parse(item.meta);
		meta.deviceId ||= machineId;
		item.meta = JSON.stringify(meta);
	}
	updateLocalMusicInfo$1(list);
	const plist = queryLocalMusicInfo();
	for (const item of plist) {
		const meta = JSON.parse(item.meta);
		meta.deviceId ||= machineId;
		item.meta = JSON.stringify(meta);
	}
	updateLocalMusicInfo(plist);
};
var migrate_default = (db, machineId) => {
	switch (db.prepare("SELECT \"field_value\" FROM \"main\".\"metadata\" WHERE \"field_name\" = ?").get("db_version").field_value) {
		case "1": migrateV1(db);
		case "2":
			migrateV2(machineId);
			updateDBVersion(db);
	}
};
// ../app/modules/worker/dbService/verifyDB.ts
var rxp = /\n|\s|;|--.+/g;
var verifyDB_default = (db) => {
	const result = db.prepare("SELECT type,name,tbl_name,sql FROM \"main\".sqlite_master WHERE sql NOT NULL;").all();
	const dbTableMap = /* @__PURE__ */ new Map();
	for (const info of result) dbTableMap.set(info.name, info.sql.replace(rxp, ""));
	return Array.from(tables.entries()).every(([name, sql]) => {
		const dbSql = dbTableMap.get(name);
		return dbSql && dbSql == sql.replace(rxp, "");
	});
};
// ../app/modules/worker/dbService/db.ts
var db;
var initTables = (db) => {
	let defaultMetadata = `{"playCount":0,"playTime":0,"createTime":${Date.now()},"updateTime":0,"posTime":0}`;
	db.exec(`
    ${Array.from(tables.values()).join("\n")}
    INSERT INTO "main"."metadata" ("field_name", "field_value") VALUES
      ('db_version', '3'),
      ('play_count', '0'),
      ('play_time', '0');
    INSERT INTO "main"."my_list" ("id", "name", "type", "parent_id", "meta", "position") VALUES
      ('${require_nodejs.LIST_IDS.DEFAULT}', 'default', '${require_nodejs.LIST_IDS.DEFAULT}', null, '${defaultMetadata}', 0),
      ('${require_nodejs.LIST_IDS.LOVE}', 'love', '${require_nodejs.LIST_IDS.DEFAULT}', null, '${defaultMetadata}', 0),
      ('${require_nodejs.LIST_IDS.LAST_PLAYED}', 'last_played', '${require_nodejs.LIST_IDS.DEFAULT}', null, '${defaultMetadata}', 0);
  `);
};
var backupDB = async (dataPath, nativeBindingPath, backupPath) => {
	const databasePath = node_path.default.join(dataPath, require_nodejs.DB_NAME);
	const nativeBinding = node_path.default.join(__dirname, nativeBindingPath);
	const db = new import_lib.default(databasePath, { nativeBinding });
	await db.backup(backupPath);
	db.close();
	await require_tools.removeDB(dataPath);
};
var init$1 = async (dataPath, nativeBindingPath, machineId, backupPath) => {
	const databasePath = node_path.default.join(dataPath, require_nodejs.DB_NAME);
	const nativeBinding = node_path.default.join(__dirname, nativeBindingPath);
	let dbFileExists = true;
	try {
		db = new import_lib.default(databasePath, {
			fileMustExist: true,
			nativeBinding
		});
	} catch (error) {
		console.log(error);
		db = new import_lib.default(databasePath, { nativeBinding });
		initTables(db);
		dbFileExists = false;
	}
	db.pragma("journal_mode = WAL");
	if (dbFileExists) migrate_default(db, machineId);
	if (dbFileExists) db.exec("PRAGMA optimize;");
	if (!verifyDB_default(db)) {
		db.close();
		return null;
	}
	initBackupPath(require_tools.getDefaultAutoBackupPath(dataPath), backupPath || "");
	await initBackupTask(db);
	process.on("exit", () => db.close());
	return dbFileExists;
};
var getDB = () => db;
var dbPrepare = (sql) => {
	return db.prepare(sql);
};
// ../app/modules/worker/dbService/modules/metadata/backupTime.ts
var LAST_BACKUP_TIME_FIELD = "last_backup_time";
var queryMetadataLastBackupTime = () => {
	const result = dbPrepare(`
    SELECT "field_value"
    FROM "main"."metadata"
    WHERE "field_name"=?
  `).get(LAST_BACKUP_TIME_FIELD);
	if (!result) return 0;
	const time = parseInt(result.field_value, 10);
	return Number.isNaN(time) ? 0 : time;
};
var saveMetadataLastBackupTime = (time) => {
	dbPrepare(`
    INSERT INTO "main"."metadata" ("field_name", "field_value")
    VALUES (?, ?)
  `).run(LAST_BACKUP_TIME_FIELD, String(time));
};
// ../app/modules/worker/dbService/backupTask/constants.ts
var ONE_DAY_MS = 864e5;
var EVENT_BACKUP_THROTTLE_MS = 3e3;
var BACKUP_DIR_NAME = "db_backups";
var DAILY_BACKUP_DIR_NAME = "daily";
var EVENT_BACKUP_DIR_NAME = "event";
// ../app/modules/worker/dbService/backupTask/naming.ts
var defaultBackupPath = "";
var backupPath = "";
var resolveBackupType = (trigger) => {
	return trigger == "event" ? "event" : "daily";
};
var resolveBackupPathInfo = async (db, type) => {
	const dbPath = db.name;
	if (!dbPath || dbPath == ":memory:") return null;
	const parsed = node_path.default.parse(dbPath);
	if (backupPath) try {
		await require_nodejs.checkAndCreateDir(backupPath);
	} catch (err) {
		console.error("Failed to create backup path:", err);
		backupPath = parsed.dir;
	}
	else backupPath = parsed.dir;
	const subDir = type == "daily" ? DAILY_BACKUP_DIR_NAME : EVENT_BACKUP_DIR_NAME;
	const backupDir = node_path.default.join(backupPath, BACKUP_DIR_NAME, subDir);
	const prefix = `${parsed.name}.db.`;
	return {
		dir: backupDir,
		prefix,
		filePath: (suffix) => node_path.default.join(backupDir, `${prefix}${suffix}.bak`)
	};
};
var initBackupPath = (defaultPath, path) => {
	defaultBackupPath = defaultPath;
	backupPath = path || defaultPath;
};
var setBackupPath = async (path) => {
	path ||= defaultBackupPath;
	if (backupPath === path) return;
	const oldPath = backupPath;
	backupPath = path;
	try {
		await require_nodejs.copyFile(oldPath, path);
		await require_nodejs.removePath(oldPath);
	} catch (err) {
		console.error("Failed to move backup path:", err);
		backupPath = oldPath;
		throw err;
	}
};
var formatBackupTimestamp = (time) => {
	const d = new Date(time);
	return `${String(d.getFullYear())}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}-${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}${String(d.getSeconds()).padStart(2, "0")}${String(d.getMilliseconds()).padStart(3, "0")}`;
};
var createTempBackupPath = (filePath) => {
	return filePath(`tmp-${Date.now()}-${Math.random().toString(16).slice(2)}`);
};
var parseBackupTimestampFromFileName = (name, prefix) => {
	if (!name.startsWith(prefix) || !name.endsWith(".bak")) return null;
	const suffix = name.slice(prefix.length, -4);
	const matched = /^(\d{8})-(\d{9})(?:-\d+)?$/.exec(suffix);
	if (!matched) return null;
	const datePart = matched[1];
	const timePart = matched[2];
	const year = parseInt(datePart.slice(0, 4), 10);
	const month = parseInt(datePart.slice(4, 6), 10);
	const day = parseInt(datePart.slice(6, 8), 10);
	const hour = parseInt(timePart.slice(0, 2), 10);
	const minute = parseInt(timePart.slice(2, 4), 10);
	const second = parseInt(timePart.slice(4, 6), 10);
	const millisecond = parseInt(timePart.slice(6, 9), 10);
	const parsedTime = new Date(year, month - 1, day, hour, minute, second, millisecond).getTime();
	return Number.isNaN(parsedTime) ? null : parsedTime;
};
// ../app/modules/worker/dbService/backupTask/scheduler.ts
var getNextBackupDelay = () => {
	const now = /* @__PURE__ */ new Date();
	const next = new Date(now);
	next.setHours(5, 0, 0, 0);
	if (next.getTime() <= now.getTime()) next.setDate(next.getDate() + 1);
	return next.getTime() - now.getTime();
};
var scheduleDailyBackup = (run) => {
	const delay = getNextBackupDelay();
	setTimeout(() => {
		run().finally(() => {
			scheduleDailyBackup(run);
		});
	}, delay);
};
var isSameDay = (timeA, timeB) => {
	if (!Number.isFinite(timeA) || !Number.isFinite(timeB)) return false;
	const a = new Date(timeA);
	const b = new Date(timeB);
	return a.getFullYear() == b.getFullYear() && a.getMonth() == b.getMonth() && a.getDate() == b.getDate();
};
// ../app/modules/worker/dbService/backupTask/storage.ts
var ensureDir = async (dir) => {
	await node_fs.promises.mkdir(dir, { recursive: true });
};
var removeFileIfExists = async (filePath) => {
	await node_fs.promises.unlink(filePath).catch(() => {});
};
var moveFile = async (fromPath, toPath) => {
	await (0, node_fs_promises.rename)(fromPath, toPath);
};
var listBackupFiles = async (dir, prefix) => {
	return (await node_fs.promises.readdir(dir).catch((error) => {
		if (error.code == "ENOENT") return [];
		throw error;
	})).filter((name) => name.startsWith(prefix) && name.endsWith(".bak")).sort((a, b) => b.localeCompare(a));
};
var hashFileSha256 = async (filePath) => {
	return new Promise((resolve, reject) => {
		const hash = (0, node_crypto.createHash)("sha256");
		const stream = (0, node_fs.createReadStream)(filePath);
		stream.on("error", reject);
		stream.on("data", (chunk) => {
			hash.update(chunk);
		});
		stream.on("end", () => {
			resolve(hash.digest("hex"));
		});
	});
};
var ensureUniqueBackupPath = async (filePath, baseSuffix) => {
	let candidate = filePath(baseSuffix);
	let count = 0;
	while (true) try {
		await node_fs.promises.access(candidate);
		count += 1;
		candidate = filePath(`${baseSuffix}-${count}`);
	} catch {
		return candidate;
	}
};
var pruneEventBackups = async (dir, prefix) => {
	const files = await listBackupFiles(dir, prefix);
	if (files.length <= 30) return;
	const removeFiles = files.slice(30);
	for (const name of removeFiles) await node_fs.promises.unlink(node_path.default.join(dir, name));
};
var pruneDailyBackups = async (dir, prefix) => {
	const files = await listBackupFiles(dir, prefix);
	if (!files.length) return;
	const expireBefore = Date.now() - 15 * ONE_DAY_MS;
	for (const name of files) {
		const backupTime = parseBackupTimestampFromFileName(name, prefix);
		if (backupTime == null) continue;
		if (backupTime < expireBefore) await node_fs.promises.unlink(node_path.default.join(dir, name));
	}
};
// ../app/modules/worker/dbService/backupTask/index.ts
var currentBackupTask = null;
var isInited = false;
var backup = async (db, trigger) => {
	if (currentBackupTask) return false;
	const backupType = resolveBackupType(trigger);
	const isDailyBackup = backupType == "daily";
	const task = (async () => {
		const info = await resolveBackupPathInfo(db, backupType);
		if (!info) return false;
		const tempPath = createTempBackupPath(info.filePath);
		try {
			await ensureDir(info.dir);
			const files = await listBackupFiles(info.dir, info.prefix);
			const latestFile = files[0] ? node_path.default.join(info.dir, files[0]) : null;
			await db.backup(tempPath);
			if (latestFile) {
				const [latestHash, tempHash] = await Promise.all([hashFileSha256(latestFile), hashFileSha256(tempPath)]);
				if (latestHash == tempHash) {
					await removeFileIfExists(tempPath);
					if (isDailyBackup) saveMetadataLastBackupTime(Date.now());
					return false;
				}
			}
			await moveFile(tempPath, await ensureUniqueBackupPath(info.filePath, formatBackupTimestamp(Date.now())));
			if (isDailyBackup) {
				await pruneDailyBackups(info.dir, info.prefix);
				saveMetadataLastBackupTime(Date.now());
			} else await pruneEventBackups(info.dir, info.prefix);
			return true;
		} catch (error) {
			console.error("[dbService] backup failed", trigger, error);
			return false;
		} finally {
			await removeFileIfExists(tempPath);
			currentBackupTask = null;
		}
	})();
	currentBackupTask = task;
	return task;
};
var breakChangeBackup = async (db) => {
	if (currentBackupTask) await currentBackupTask;
	await backup(db, "event");
};
var runBackupTask = async (db) => {
	if (!isSameDay(queryMetadataLastBackupTime(), Date.now())) await backup(db, "init");
	scheduleDailyBackup(async () => {
		await backup(db, "interval");
	});
};
var setupEventBackupTrigger = (db) => {
	let timer = null;
	let lastRunTime = 0;
	const runBackup = () => {
		if (timer) clearTimeout(timer);
		if (currentBackupTask) return;
		const now = performance.now();
		const restTime = EVENT_BACKUP_THROTTLE_MS - (now - lastRunTime);
		if (restTime > 0) {
			timer = setTimeout(() => {
				timer = null;
				lastRunTime = performance.now();
				backup(db, "event");
			}, restTime);
			return;
		}
		lastRunTime = now;
		backup(db, "event");
	};
	requestBackupEvent.on(runBackup);
};
var initBackupTask = async (db) => {
	if (isInited) return;
	isInited = true;
	setupEventBackupTrigger(db);
	await runBackupTask(db);
};
// ../app/modules/worker/dbService/modules/metadata/playCount.ts
/**
* 获取播放统计
* @returns 播放统计
*/
var queryMetadataPlayCount = () => {
	const result = dbPrepare(`
    SELECT "field_name", "field_value"
    FROM "main"."metadata"
    WHERE "field_name"='play_count' OR "field_name"='play_time'
  `).all();
	const info = {
		count: 0,
		time: 0
	};
	for (const { field_name, field_value } of result) if (field_name == "play_count") info.count = parseInt(field_value);
	else if (field_name == "play_time") info.time = parseInt(field_value);
	return info;
};
/**
* 更新播放次数
*/
var updateMetadataPlayCount = (count) => {
	const result = dbPrepare(`
      SELECT "field_value"
      FROM "main"."metadata"
      WHERE "field_name"='play_count'
    `).get() ?? { field_value: "0" };
	count ??= parseInt(result.field_value) + 1;
	dbPrepare(`
    UPDATE "main"."metadata"
    SET "field_value"=?
    WHERE "field_name"='play_count'
  `).run(String(count));
};
/**
* 更新播放时长
*/
var updateMetadataPlayTime = (time, isAdd = true) => {
	if (isAdd) {
		const result = dbPrepare(`
      SELECT "field_value"
      FROM "main"."metadata"
      WHERE "field_name"='play_time'
    `).get() ?? { field_value: "0" };
		time = parseInt(result.field_value) + time;
	}
	dbPrepare(`
    UPDATE "main"."metadata"
    SET "field_value"=?
    WHERE "field_name"='play_time'
  `).run(String(time));
};
// ../app/modules/worker/dbService/modules/metadata/playHistoryList.ts
var playHistoryList;
var initPlayHistoryList = () => {
	if (playHistoryList) return;
	const result = dbPrepare(`
    SELECT "field_value"
    FROM "main"."metadata"
    WHERE "field_name"='play_history_list'
  `).get();
	if (!result) {
		dbPrepare(`
      INSERT INTO "main"."metadata" ("field_name", "field_value")
      VALUES ('play_history_list', '[]')
    `).run();
		playHistoryList = [];
		return;
	}
	try {
		playHistoryList = JSON.parse(result.field_value) ?? [];
	} catch (e) {
		playHistoryList = [];
	}
};
var savePlayHistoryList = () => {
	dbPrepare(`
    UPDATE "main"."metadata"
    SET "field_value"=?
    WHERE "field_name"='play_history_list'
  `).run(JSON.stringify(playHistoryList));
};
/**
* 获取播放历史列表
*/
var queryMetadataPlayHistoryList = () => {
	initPlayHistoryList();
	return playHistoryList;
};
/**
* 覆盖播放历史列表
*/
var setMetadataPlayHistoryList = (ids) => {
	initPlayHistoryList();
	if (!playHistoryList.length && !ids.length) return;
	playHistoryList = ids;
	savePlayHistoryList();
};
/**
* 添加播放历史列表
*/
var addMetadataPlayHistoryList = (ids) => {
	initPlayHistoryList();
	require_nodejs.arrPush(playHistoryList, ids);
	savePlayHistoryList();
};
/**
* 添加播放历史列表
*/
var removeMetadataPlayHistoryList = (idxs) => {
	initPlayHistoryList();
	idxs.sort((a, b) => b - a);
	for (const idx of idxs) playHistoryList.splice(idx, 1);
	savePlayHistoryList();
};
// ../app/modules/worker/dbService/modules/metadata/playInfo.ts
var playInfo;
var init = () => {
	if (playInfo !== void 0) return;
	const result = dbPrepare(`
    SELECT "field_value"
    FROM "main"."metadata"
    WHERE "field_name"='play_info'
  `).get();
	const data = result === null || result === void 0 ? void 0 : result.field_value;
	if (data) try {
		playInfo = JSON.parse(data);
		return;
	} catch {}
	playInfo = {
		index: -1,
		time: 0,
		maxTime: 0,
		historyIndex: -1,
		lastTrackId: null,
		isLinkedList: true
	};
};
/**
* 获取播放信息
*/
var queryMetadataPlayInfo = () => {
	init();
	return playInfo;
};
/**
* 保存播放信息
* @param info
*/
var saveMetadataPlayInfo = (info) => {
	playInfo = info;
	dbPrepare(`
    INSERT INTO "main"."metadata" ("field_name", "field_value")
    VALUES ('play_info', ?)
  `).run(JSON.stringify(playInfo));
};
// ../app/modules/worker/dbService/modules/metadata/playListInfo.ts
var playListInfo;
var initPlayListInfo = () => {
	if (playListInfo !== void 0) return;
	const result = dbPrepare(`
    SELECT "field_value"
    FROM "main"."metadata"
    WHERE "field_name"='play_list_id'
  `).get();
	const data = result === null || result === void 0 ? void 0 : result.field_value;
	if (data) try {
		const result = JSON.parse(data);
		if (typeof result != "object") throw new Error("not object");
		if (result.isOnline) {
			result.source = result.isOnline ? "songlist" : "local";
			delete result.isOnline;
		}
		playListInfo = result;
		return;
	} catch {}
	playListInfo = {
		listId: null,
		source: "local"
	};
};
/**
* 获取播放列表id
*/
var queryMetadataPlayListInfo = () => {
	initPlayListInfo();
	return playListInfo;
};
/**
* 保存播放列表id
* @param id
*/
var saveMetadataPlayListInfo = (id, source) => {
	if (playListInfo.listId == id) return;
	playListInfo.listId = id;
	playListInfo.source = source;
	dbPrepare(`
    INSERT INTO "main"."metadata" ("field_name", "field_value")
    VALUES ('play_list_id', ?)
  `).run(JSON.stringify(playListInfo));
};
// ../app/modules/worker/dbService/modules/metadata/index.ts
var metadata_exports = /* @__PURE__ */ require_rolldown_runtime.__exportAll({
	addMetadataPlayHistoryList: () => addMetadataPlayHistoryList,
	queryMetadataPlayCount: () => queryMetadataPlayCount,
	queryMetadataPlayHistoryList: () => queryMetadataPlayHistoryList,
	queryMetadataPlayInfo: () => queryMetadataPlayInfo,
	queryMetadataPlayListInfo: () => queryMetadataPlayListInfo,
	removeMetadataPlayHistoryList: () => removeMetadataPlayHistoryList,
	saveMetadataPlayInfo: () => saveMetadataPlayInfo,
	saveMetadataPlayListInfo: () => saveMetadataPlayListInfo,
	setMetadataPlayHistoryList: () => setMetadataPlayHistoryList,
	updateMetadataPlayCount: () => updateMetadataPlayCount,
	updateMetadataPlayTime: () => updateMetadataPlayTime
});
// ../app/modules/worker/dbService/modules/play_list/index.ts
var play_list_exports = /* @__PURE__ */ require_rolldown_runtime.__exportAll({
	getPlayList: () => getPlayList,
	playListAdd: () => playListAdd,
	playListClear: () => playListClear,
	playListOverride: () => playListOverride,
	playListRemove: () => playListRemove,
	playListUpdate: () => playListUpdate,
	playListUpdatePlayed: () => playListUpdatePlayed,
	playListUpdatePlayedAll: () => playListUpdatePlayedAll,
	playListUpdatePosition: () => playListUpdatePosition
});
var playList = null;
var rawPoss$1 = /* @__PURE__ */ new Map();
var sourceMap = {
	0: "local",
	1: "songlist",
	2: "topSongs",
	3: "search",
	4: "album"
};
var sourceMapReverse = Object.fromEntries(Object.entries(sourceMap).map(([k, v]) => [v, Number(k)]));
var toDBList = (list, offset = 0) => {
	return list.map((info, index) => {
		return {
			...info.musicInfo,
			is_local: Number(info.musicInfo.isLocal),
			meta: JSON.stringify(info.musicInfo.meta),
			item_id: info.itemId,
			list_id: info.listId,
			played: Number(info.played),
			play_later: Number(info.playLater),
			position: offset + index,
			source: sourceMapReverse[info.source] ?? 0
		};
	});
};
var rebuildPosInfo = (list) => {
	rawPoss$1.clear();
	for (const info of list) rawPoss$1.set(info.item_id, info.position);
};
var initListInfo$1 = (force = false) => {
	if (playList && !force) return;
	let list = queryList().sort((a, b) => a.position - b.position);
	playList = [];
	rawPoss$1.clear();
	for (const info of list) {
		const { item_id, position, list_id, source, play_later, played, is_local, meta, ...mInfo } = info;
		rawPoss$1.set(item_id, position);
		playList.push({
			musicInfo: {
				...mInfo,
				isLocal: is_local == 1,
				meta: JSON.parse(meta)
			},
			itemId: item_id,
			listId: list_id,
			source: sourceMap[source] ?? "local",
			played: played == 1,
			playLater: play_later == 1
		});
	}
};
/**
* 获取播放列表
* @param id 歌曲id
* @returns 播放列表
*/
var getPlayList = () => {
	initListInfo$1();
	return playList;
};
/**
* 覆盖播放列表
*/
var playListOverride = (newList) => {
	let list = toDBList(newList);
	overrideList(list);
	playList = newList;
	rebuildPosInfo(list);
};
/**
* 批量添加歌曲
* @param position 位置
* @param list 信息
*/
var playListAdd = (position, list) => {
	initListInfo$1();
	if (position < 0 || position >= playList.length) {
		const newLists = toDBList(list, playList.length ? (rawPoss$1.get(playList.at(-1).itemId) ?? playList.length) + 1 : 0);
		inertInfo(newLists);
		playList = require_nodejs.arrPush(playList, list);
		for (const info of newLists) rawPoss$1.set(info.item_id, info.position);
	} else {
		const newUserLists = toDBList([...playList]);
		require_nodejs.arrPushByPosition(newUserLists, toDBList(list, 0), position);
		newUserLists.forEach((list, index) => {
			list.position = index;
		});
		overrideList(newUserLists);
		require_nodejs.arrPushByPosition(playList, list, position);
		rebuildPosInfo(newUserLists);
	}
};
/**
* 批量删除
* @param ids ids
*/
var playListRemove = (ids) => {
	initListInfo$1();
	deleteInfo(ids);
	playList = playList.filter((l) => !ids.includes(l.itemId));
	for (const id of ids) rawPoss$1.delete(id);
};
/**
* 批量更新歌曲信息
* @param list 信息
*/
var playListUpdate = (info) => {
	initListInfo$1();
	const musicMap = /* @__PURE__ */ new Map();
	for (const music of info) musicMap.set(music.itemId, music);
	const updateInfos = [];
	const infos = playList.filter((i) => {
		const update = musicMap.has(i.itemId);
		if (update) updateInfos.push(i);
		return update;
	});
	if (!infos.length) return;
	updateInfo(toDBList(updateInfos, 0));
	for (const oInfo of infos) {
		const info = musicMap.get(oInfo.itemId);
		oInfo.musicInfo.name = info.musicInfo.name;
		oInfo.musicInfo.singer = info.musicInfo.singer;
		oInfo.musicInfo.isLocal = info.musicInfo.isLocal;
		oInfo.musicInfo.interval = info.musicInfo.interval;
		oInfo.musicInfo.meta = info.musicInfo.meta;
	}
};
/**
* 批量更新播放状态
* @param position 位置
* @param ids ids
*/
var playListUpdatePlayed = (played, ids) => {
	initListInfo$1();
	const dbPlayed = Number(played);
	updatePlayedInfo(ids.map((id) => ({
		item_id: id,
		played: dbPlayed
	})));
	for (const info of playList) if (ids.includes(info.itemId)) info.played = played;
};
/**
* 批量更新播放状态
* @param position 位置
* @param ids ids
*/
var playListUpdatePlayedAll = (played) => {
	initListInfo$1();
	const dbPlayed = Number(played);
	let update = false;
	let dbList = [];
	for (const info of playList) {
		if (info.played == played) continue;
		update ||= true;
		dbList.push({
			item_id: info.itemId,
			played: dbPlayed
		});
	}
	if (!update) return;
	updatePlayedInfo(dbList);
	for (const info of playList) info.played = played;
};
/**
* 批量更新位置
* @param position 位置
* @param ids ids
*/
var playListUpdatePosition = (position, ids) => {
	initListInfo$1();
	const newList = [...playList];
	const updateInfos = [];
	for (let i = newList.length - 1; i >= 0; i--) if (ids.includes(newList[i].itemId)) {
		const list = newList.splice(i, 1)[0];
		updateInfos.push(list);
	}
	position = Math.min(newList.length, position);
	require_nodejs.arrPushByPosition(newList, updateInfos, position);
	const posList = newList.map((l, i) => ({
		item_id: l.itemId,
		position: i
	}));
	updatePositionInfo(posList);
	playList = newList;
	rebuildPosInfo(posList);
};
/**
* 清空播放列表
*/
var playListClear = () => {
	if (!(playList === null || playList === void 0 ? void 0 : playList.length)) return;
	clearList();
	playList = [];
	rawPoss$1.clear();
};
// ../app/modules/worker/dbService/modules/music_library/index.ts
var music_library_exports = /* @__PURE__ */ require_rolldown_runtime.__exportAll({
	checkListExistMusic: () => checkListExistMusic,
	createUserLists: () => createUserLists,
	getAllListData: () => getAllListData,
	getAllListDataMD5: () => getAllListDataMD5,
	getAllUserLists: () => getAllUserLists,
	getListInfos: () => getListInfos,
	getListMusics: () => getListMusics,
	getListMusicsByIds: () => getListMusicsByIds,
	getListsFirstMusics: () => getListsFirstMusics,
	getMusicExistListIds: () => getMusicExistListIds,
	getUserListById: () => getUserListById,
	getUserLists: () => getUserLists,
	listDataOverwrite: () => listDataOverwrite,
	moveUserList: () => moveUserList,
	musicBaseInfosUpdate: () => musicBaseInfosUpdate,
	musicOverwrite: () => musicOverwrite,
	musicPicUpdate: () => musicPicUpdate,
	musicsAdd: () => musicsAdd,
	musicsClear: () => musicsClear,
	musicsMove: () => musicsMove,
	musicsPositionUpdate: () => musicsPositionUpdate,
	musicsRemove: () => musicsRemove,
	musicsUpdate: () => musicsUpdate,
	musicsUpdateLastPlayedList: () => musicsUpdateLastPlayedList,
	removeUserLists: () => removeUserLists,
	updateUserLists: () => updateUserLists,
	updateUserListsPosition: () => updateUserListsPosition
});
var defaultList;
var loveList;
var lastPlayList;
var userLists = [];
var musicLists = /* @__PURE__ */ new Map();
var toDBListInfo = (listInfos, offset = 0) => {
	return listInfos.map((info, index) => {
		return {
			id: info.id,
			name: info.name,
			type: info.type,
			parent_id: info.parentId,
			meta: JSON.stringify(info.meta),
			position: offset + index
		};
	});
};
var toDBMusicInfo$1 = (musicInfos, listId, offset = 0) => {
	return musicInfos.map((info, index) => {
		return {
			id: info.id,
			interval: info.interval,
			is_local: info.isLocal ? 1 : 0,
			list_id: listId,
			name: info.name,
			singer: info.singer,
			meta: JSON.stringify(info.meta),
			order: offset + index
		};
	});
};
var rawPoss = /* @__PURE__ */ new Map();
var parseList = (list) => {
	const { position, parent_id, song_count, ...newList } = list;
	rawPoss.set(list.id, position);
	const listInfo = {
		...newList,
		parentId: parent_id,
		meta: JSON.parse(newList.meta)
	};
	listInfo.meta.songCount = song_count;
	return listInfo;
};
/**
* 初始化列表信息
* @param parentId 列表id
* @param force 是否忽略缓存
* @returns
*/
var initListInfo = (force = false) => {
	if (defaultList && !force) return;
	const defaultLists = queryDefaultList();
	for (const list of defaultLists) {
		const listInfo = parseList(list);
		switch (list.id) {
			case require_nodejs.LIST_IDS.DEFAULT:
				defaultList = listInfo;
				break;
			case require_nodejs.LIST_IDS.LOVE:
				loveList = listInfo;
				break;
			case require_nodejs.LIST_IDS.LAST_PLAYED:
				lastPlayList = listInfo;
				break;
			default: console.warn(`unknown list: ${list.name} id: ${list.id}`);
		}
	}
	rawPoss.clear();
	userLists = queryAllUserList().map(parseList);
};
var initUserList = (force = false) => {
	if (!force && userLists.length) return;
	rawPoss.clear();
	userLists = queryAllUserList().map(parseList);
};
var filterUserLists = (parentId) => {
	return userLists.filter((l) => l.parentId === parentId);
};
var overwriteUserList = (parentId, lists) => {
	userLists = [...userLists.filter((l) => l.parentId !== parentId), ...lists];
};
var getAllListInfo = () => {
	initListInfo();
	return [
		defaultList,
		loveList,
		lastPlayList,
		...userLists
	];
};
/**
* 获取所有用户列表
* @returns
*/
var getAllUserLists = () => {
	initListInfo();
	return {
		defaultList,
		loveList,
		lastPlayList,
		userList: userLists
	};
};
var getUserListById = (id) => {
	initListInfo();
	return userLists.find((l) => l.id === id);
};
/**
* 获取用户列表
* @returns
*/
var getUserLists = (parentId) => {
	initListInfo();
	return filterUserLists(parentId);
};
/**
* 批量创建列表
* @param position 列表位置
* @param lists 列表信息
*/
var createUserLists = (position, lists) => {
	if (!lists.length) return;
	initListInfo();
	const parentId = lists[0].parentId;
	const userLists = filterUserLists(parentId);
	if (position < 0 || position >= userLists.length) inertUserLists(parentId, toDBListInfo(lists, userLists.length ? (rawPoss.get(userLists.at(-1).id) ?? userLists.length) + 1 : 0));
	else {
		const newUserLists = toDBListInfo(userLists);
		require_nodejs.arrPushByPosition(newUserLists, toDBListInfo(lists), position);
		newUserLists.forEach((list, index) => {
			list.position = index;
		});
		inertUserLists(parentId, newUserLists, true);
	}
	initUserList(true);
};
var getAllSubListIds = (id) => {
	const queue = filterUserLists(id).map((l) => l.id);
	const ids = [...queue];
	while (queue.length) filterUserLists(queue.shift()).forEach((l) => {
		const id = l.id;
		ids.push(id);
		queue.push(id);
	});
	return ids;
};
/**
* 批量删除列表
* @param ids 列表ids
*/
var removeUserLists = (ids) => {
	initListInfo();
	const subIds = ids.map((id) => getAllSubListIds(id)).flat();
	const allIds = [...ids, ...subIds];
	deleteUserLists(allIds);
	for (const id of allIds) if (musicLists.has(id)) musicLists.delete(id);
	initUserList(true);
};
/**
* 批量更新列表信息
* @param lists 列表信息
*/
var updateUserLists = (lists) => {
	updateUserLists$1(toDBListInfo(lists, 0));
	initListInfo(true);
};
/**
* 批量移动列表
* @param id 新列表id
* @param position 位置
* @param ids 列表ids
*/
var moveUserList = (toId, position, ids) => {
	initListInfo();
	if (!userLists.find((l) => l.id == toId)) throw new Error("to id not found");
	const targetList = filterUserLists(toId);
	const updateLists = [];
	const now = Date.now();
	let count = 0;
	let step = 1 / userLists.length;
	for (const info of userLists) {
		const idx = ids.indexOf(info.id);
		if (idx < 0) continue;
		ids.splice(idx, 1);
		info.parentId = toId;
		info.meta.posTime = now + count++ * step;
		updateLists.push(info);
	}
	position = Math.min(targetList.length, position);
	require_nodejs.arrPushByPosition(targetList, updateLists, position);
	inertUserLists(toId, toDBListInfo(targetList), true);
	initListInfo(true);
};
/**
* 批量更新列表位置
* @param position 列表位置
* @param ids 列表ids
*/
var updateUserListsPosition = (position, ids) => {
	if (!ids.length) return;
	initListInfo();
	const id = ids[0];
	const targetInfo = userLists.find((l) => l.id == id);
	if (!targetInfo) throw new Error(`${id} not found`);
	let targetLists = filterUserLists(targetInfo.parentId);
	const map = /* @__PURE__ */ new Map();
	for (const item of targetLists) map.set(item.id, item);
	const updateLists = [];
	const now = Date.now();
	let i = 0;
	let step = 1 / ids.length;
	for (const id of ids) {
		const target = map.get(id);
		if (!target) continue;
		target.meta.posTime = now + i++ * step;
		updateLists.push(target);
		map.delete(id);
	}
	targetLists = targetLists.filter((l) => map.has(l.id));
	position = Math.min(targetLists.length, position);
	require_nodejs.arrPushByPosition(targetLists, updateLists, position);
	inertUserLists(targetInfo.parentId, toDBListInfo(targetLists), true);
	overwriteUserList(targetInfo.parentId, targetLists);
};
/**
* 根据列表ID获取列表内歌曲
* @param listId 列表ID
* @returns 列表内歌曲
*/
var getListMusics = (listId) => {
	let targetList = musicLists.get(listId);
	if (targetList == null) {
		targetList = queryMusicInfoByListId(listId).map((info) => {
			return {
				id: info.id,
				name: info.name,
				singer: info.singer,
				isLocal: info.is_local == 1,
				interval: info.interval,
				meta: JSON.parse(info.meta)
			};
		});
		musicLists.set(listId, targetList);
	}
	return targetList;
};
var updateSongCount = (listId, count) => {
	initUserList();
	const targetListInfo = getAllListInfo().find((l) => l.id == listId);
	if (targetListInfo) targetListInfo.meta.songCount = count;
};
var getListMusicsByIds = (listId, ids) => {
	const list = musicLists.get(listId);
	if (!list) return [];
	const idSet = new Set(ids);
	return list.filter((m) => idSet.has(m.id));
};
/**
* 覆盖列表内的歌曲
* @param listId 列表id
* @param musicInfos 歌曲列表
*/
var musicOverwrite = (listId, musicInfos) => {
	let targetList = getListMusics(listId);
	overwriteMusicInfo(listId, toDBMusicInfo$1(musicInfos, listId));
	if (targetList) {
		targetList.splice(0, targetList.length);
		require_nodejs.arrPush(targetList, musicInfos);
		updateSongCount(listId, musicInfos.length);
	}
};
/**
* 批量添加歌曲
* @param listId 列表id
* @param musicInfos 添加的歌曲信息
* @param addMusicLocationType 添加在到列表的位置
*/
var musicsAdd = (listId, musicInfos, addMusicLocationType) => {
	initUserList();
	if (![
		require_nodejs.LIST_IDS.DEFAULT,
		require_nodejs.LIST_IDS.LOVE,
		require_nodejs.LIST_IDS.LAST_PLAYED,
		...userLists.map((l) => l.id)
	].includes(listId)) throw new Error(`listId ${listId} not found`);
	let targetList = getListMusics(listId);
	const set = /* @__PURE__ */ new Set();
	for (const item of targetList) set.add(item.id);
	musicInfos = musicInfos.filter((item) => {
		if (set.has(item.id)) return false;
		set.add(item.id);
		return true;
	});
	switch (addMusicLocationType) {
		case "top":
			insertMusicInfoListAndRefreshOrder(toDBMusicInfo$1(musicInfos, listId), listId, toDBMusicInfo$1(targetList, listId, musicInfos.length));
			require_nodejs.arrUnshift(targetList, musicInfos);
			break;
		default: {
			var _getMusicInfoOrder;
			const order = targetList.length ? (((_getMusicInfoOrder = getMusicInfoOrder(listId, targetList.at(-1).id)) === null || _getMusicInfoOrder === void 0 ? void 0 : _getMusicInfoOrder.order) ?? targetList.length) + 1 : 0;
			insertMusicInfoList(toDBMusicInfo$1(musicInfos, listId, order));
			require_nodejs.arrPush(targetList, musicInfos);
			break;
		}
	}
	updateSongCount(listId, targetList.length);
};
/**
* 批量删除歌曲
* @param listId 列表Id
* @param ids 要删除歌曲的id
*/
var musicsRemove = (listId, ids) => {
	let targetList = getListMusics(listId);
	if (!targetList.length) return;
	removeMusicInfos(listId, ids);
	const idsSet = new Set(ids);
	const newList = targetList.filter((mInfo) => !idsSet.has(mInfo.id));
	musicLists.set(listId, newList);
	updateSongCount(listId, newList.length);
};
/**
* 批量移动歌曲
* @param fromId 源列表id
* @param toId 目标列表id
* @param musicInfos 添加的歌曲信息
* @param addMusicLocationType 添加在到列表的位置
*/
var musicsMove = (fromId, toId, musicInfos, addMusicLocationType) => {
	if (fromId == toId) return;
	let fromList = getListMusics(fromId);
	let toList = getListMusics(toId);
	const ids = musicInfos.map((musicInfo) => musicInfo.id);
	let listSet = /* @__PURE__ */ new Set();
	for (const item of toList) listSet.add(item.id);
	musicInfos = musicInfos.filter((item) => {
		if (listSet.has(item.id)) return false;
		listSet.add(item.id);
		return true;
	});
	switch (addMusicLocationType) {
		case "top":
			moveMusicInfoAndRefreshOrder(fromId, ids, toId, toDBMusicInfo$1(musicInfos, toId), toDBMusicInfo$1(toList, toId, musicInfos.length));
			require_nodejs.arrUnshift(toList, musicInfos);
			break;
		default: {
			var _getMusicInfoOrder2;
			const order = toList.length ? (((_getMusicInfoOrder2 = getMusicInfoOrder(toId, toList.at(-1).id)) === null || _getMusicInfoOrder2 === void 0 ? void 0 : _getMusicInfoOrder2.order) ?? toList.length) + 1 : 0;
			moveMusicInfo(fromId, ids, toDBMusicInfo$1(musicInfos, toId, order));
			require_nodejs.arrPush(toList, musicInfos);
			break;
		}
	}
	listSet = new Set(ids);
	const newFromList = fromList.filter((mInfo) => !listSet.has(mInfo.id));
	musicLists.set(fromId, newFromList);
	updateSongCount(fromId, newFromList.length);
	updateSongCount(toId, toList.length);
};
/**
* 批量更新歌曲信息
* @param musicInfos 歌曲&列表信息
*/
var musicsUpdate = (musicInfos) => {
	updateMusicInfos(musicInfos.map(({ id, musicInfo }) => {
		return {
			id: musicInfo.id,
			interval: musicInfo.interval,
			is_local: musicInfo.isLocal ? 1 : 0,
			list_id: id,
			name: musicInfo.name,
			singer: musicInfo.singer,
			meta: JSON.stringify(musicInfo.meta),
			order: 0
		};
	}));
	for (const { id, musicInfo } of musicInfos) {
		const targetList = musicLists.get(id);
		if (targetList == null) continue;
		const targetMusic = targetList.find((item) => item.id == musicInfo.id);
		if (!targetMusic) continue;
		targetMusic.name = musicInfo.name;
		targetMusic.singer = musicInfo.singer;
		targetMusic.isLocal = musicInfo.isLocal;
		targetMusic.interval = musicInfo.interval;
		targetMusic.meta = musicInfo.meta;
	}
};
var musicsUpdateLastPlayedList = (musicInfos) => {
	const notLastPlayedListInfos = [];
	const lastPlayedListMusicIds = /* @__PURE__ */ new Map();
	const list = getListMusics(require_nodejs.LIST_IDS.LAST_PLAYED);
	for (const musicInfo of list) lastPlayedListMusicIds.set(musicInfo.id, musicInfo.meta.unparsed);
	for (const info of musicInfos) if (info.id !== require_nodejs.LIST_IDS.LAST_PLAYED && lastPlayedListMusicIds.has(info.musicInfo.id) && lastPlayedListMusicIds.get(info.musicInfo.id)) notLastPlayedListInfos.push({
		musicInfo: info.musicInfo,
		id: require_nodejs.LIST_IDS.LAST_PLAYED
	});
	if (notLastPlayedListInfos.length) musicsUpdate(notLastPlayedListInfos);
	return notLastPlayedListInfos;
};
/**
* 更新歌曲图片
* @param listId 列表Id
* @param musicId 歌曲Id
* @param picUrl 图片Url
*/
var musicPicUpdate = (listId, musicId, picUrl) => {
	let targetList = musicLists.get(listId);
	if (!targetList) {
		targetList = getListMusics(listId);
		musicLists.set(listId, targetList);
	}
	const musicInfo = targetList.find((item) => item.id == musicId);
	if (!musicInfo) return;
	musicInfo.meta.picUrl = picUrl;
	musicsUpdate([{
		id: listId,
		musicInfo
	}]);
	return musicInfo;
};
/**
* 更新歌曲基本信息
* @param musicInfos 歌曲&列表信息
*/
var musicBaseInfosUpdate = (listId, musicInfos) => {
	let targetList = musicLists.get(listId);
	if (!targetList) {
		targetList = getListMusics(listId);
		musicLists.set(listId, targetList);
	}
	const infosMap = /* @__PURE__ */ new Map();
	for (const item of musicInfos) infosMap.set(item.id, item);
	let updatedInfos = [];
	for (const targetInfo of targetList) {
		const musicInfo = infosMap.get(targetInfo.id);
		if (musicInfo) {
			musicInfo.meta.picUrl ||= targetInfo.meta.picUrl;
			updatedInfos.push(musicInfo);
		}
	}
	musicsUpdate(updatedInfos.map((musicInfo) => ({
		id: listId,
		musicInfo
	})));
	return updatedInfos;
};
/**
* 清空列表内的歌曲
* @param listId 列表Id
*/
var musicsClear = (ids) => {
	removeMusicInfoByListId(ids);
	for (const id of ids) {
		const targetList = musicLists.get(id);
		if (!targetList) continue;
		targetList.splice(0, targetList.length);
		updateSongCount(id, 0);
	}
};
/**
* 批量更新歌曲位置
* @param listId 列表id
* @param position 新位置
* @param ids 要更新位置的歌曲id
*/
var musicsPositionUpdate = (listId, position, ids) => {
	let targetList = getListMusics(listId);
	if (!targetList.length) return;
	let newTargetList = [...targetList];
	const infos = [];
	const map = /* @__PURE__ */ new Map();
	for (const item of newTargetList) map.set(item.id, item);
	const now = Date.now();
	let i = 0;
	let step = 1 / ids.length;
	for (const id of ids) {
		const target = map.get(id);
		if (!target) continue;
		target.meta.posTime = now + i++ * step;
		infos.push(target);
		map.delete(id);
	}
	newTargetList = newTargetList.filter((mInfo) => map.has(mInfo.id));
	require_nodejs.arrPushByPosition(newTargetList, infos, Math.min(position, newTargetList.length));
	updateMusicInfoOrder(listId, newTargetList.map((info, index) => {
		return {
			list_id: listId,
			music_id: info.id,
			order: index
		};
	}));
	updateMusicInfos(toDBMusicInfo$1(infos, listId));
	musicLists.set(listId, newTargetList);
};
/**
* 覆盖所有列表数据
* @param myListData 完整列表数据
*/
var listDataOverwrite = (myListData) => {
	initListInfo();
	const dbLists = [];
	const listData = { ...myListData };
	const dbMusicInfos = [
		...toDBMusicInfo$1(listData.defaultList.list, require_nodejs.LIST_IDS.DEFAULT),
		...toDBMusicInfo$1(listData.loveList.list, require_nodejs.LIST_IDS.LOVE),
		...queryMusicInfoByListId(require_nodejs.LIST_IDS.LAST_PLAYED)
	];
	const idxMap = /* @__PURE__ */ new Map();
	for (const { list, ...listInfo } of listData.userList) {
		let idx = idxMap.get(listInfo.parentId) ?? -1;
		idx++;
		idxMap.set(listInfo.parentId, idx);
		dbLists.push({
			id: listInfo.id,
			name: listInfo.name,
			parent_id: listInfo.parentId,
			type: listInfo.type,
			position: idx,
			meta: JSON.stringify(listInfo.meta)
		});
		require_nodejs.arrPush(dbMusicInfos, toDBMusicInfo$1(list, listInfo.id));
	}
	overwriteListData(dbLists, dbMusicInfos);
	updateUserLists$1(toDBListInfo([listData.defaultList, listData.loveList].map(({ list, ...listInfo }) => {
		return listInfo;
	})));
	musicLists.clear();
	musicLists.set(require_nodejs.LIST_IDS.DEFAULT, listData.defaultList.list);
	musicLists.set(require_nodejs.LIST_IDS.LOVE, listData.loveList.list);
	for (const list of listData.userList) musicLists.set(list.id, list.list);
	initListInfo(true);
};
/**
* 检查音乐是否存在列表中
* @param listId 列表id
* @param musicInfoId 音乐id
* @returns
*/
var checkListExistMusic = (listId, musicInfoId) => {
	return queryMusicInfoByListIdAndMusicInfoId(listId, musicInfoId) != null;
};
/**
* 获取所有存在该音乐的列表id
* @param musicInfoId 音乐id
* @returns
*/
var getMusicExistListIds = (musicInfoId) => {
	return queryMusicInfoByMusicInfoId(musicInfoId).map((m) => m.list_id);
};
var getListInfos = (ids) => {
	return ids.map((id) => getAllListInfo().find((l) => l.id == id));
};
var getListsFirstMusics = (ids) => {
	return ids.map((id) => {
		return getListMusics(id).slice(0, 4);
	});
};
var getAllListData = () => {
	initListInfo();
	initUserList();
	const lists = {
		defaultList: {
			...defaultList,
			list: getListMusics(require_nodejs.LIST_IDS.DEFAULT)
		},
		loveList: {
			...loveList,
			list: getListMusics(require_nodejs.LIST_IDS.LOVE)
		},
		userList: []
	};
	for (const list of userLists) lists.userList.push({
		...list,
		list: getListMusics(list.id)
	});
	return require_nodejs.buildListDataFull(lists);
};
var getAllListDataMD5 = () => {
	return require_tools.getListDataMD5(getAllListData());
};
// ../app/modules/worker/dbService/modules/lyric/statements.ts
var RAW_LYRIC = "raw";
var EDITED_LYRIC = "edited";
/**
* 创建歌词查询语句
* @returns 查询语句
*/
var createLyricQueryStatement = () => {
	return dbPrepare(`
    SELECT "name", "singer", "interval", "lyric", "type"
    FROM "main"."lyric"
    WHERE "id"=?
    `);
};
/**
* 创建原始歌词查询语句
* @returns 查询语句
*/
var createRawLyricQueryStatement = () => {
	return dbPrepare(`
    SELECT "name", "singer", "interval", "lyric"
    FROM "main"."lyric"
    WHERE "id"=? AND "type"='${RAW_LYRIC}'
    `);
};
/**
* 创建原始歌词插入语句
* @returns 插入语句
*/
var createRawLyricInsertStatement = () => {
	return dbPrepare(`
    INSERT INTO "main"."lyric" ("id", "name", "singer", "interval", "lyric", "type")
    VALUES (@id, @name, @singer, @interval, @lyric, '${RAW_LYRIC}')`);
};
/**
* 创建原始歌词清空语句
* @returns 清空语句
*/
var createRawLyricClearStatement = () => {
	return dbPrepare(`
    DELETE FROM "main"."lyric"
    WHERE "type"='${RAW_LYRIC}'
  `);
};
/**
* 创建原始歌词删除语句
* @returns 删除语句
*/
var createRawLyricDeleteStatement = () => {
	return dbPrepare(`
    DELETE FROM "main"."lyric"
    WHERE "id"=? AND "type"='${RAW_LYRIC}'
  `);
};
/**
* 创建原始歌词数量统计语句
* @returns 统计语句
*/
var createRawLyricCountStatement = () => {
	return dbPrepare(`SELECT COUNT(*) as count FROM "main"."lyric" WHERE "type"='${RAW_LYRIC}'`);
};
/**
* 创建已编辑歌词查询语句
* @returns 查询语句
*/
var createEditedLyricQueryStatement = () => {
	return dbPrepare(`
    SELECT "name", "singer", "interval", "lyric"
    FROM "main"."lyric"
    WHERE "id"=? AND "type"='${EDITED_LYRIC}'
    `);
};
/**
* 创建已编辑歌词插入语句
* @returns 插入语句
*/
var createEditedLyricInsertStatement = () => {
	return dbPrepare(`
    INSERT INTO "main"."lyric" ("id", "name", "singer", "interval", "lyric", "type")
    VALUES (@id, @name, @singer, @interval, @lyric, '${EDITED_LYRIC}')`);
};
/**
* 创建已编辑歌词清空语句
* @returns 清空语句
*/
var createEditedLyricClearStatement = () => {
	return dbPrepare(`
    DELETE FROM "main"."lyric"
    WHERE "type"='${EDITED_LYRIC}'
  `);
};
/**
* 创建已编辑歌词删除语句
* @returns 删除语句
*/
var createEditedLyricDeleteStatement = () => {
	return dbPrepare(`
    DELETE FROM "main"."lyric"
    WHERE "id"=? AND "type"='${EDITED_LYRIC}'
  `);
};
/**
* 创建已编辑歌词更新语句
* @returns 更新语句
*/
var createEditedLyricUpdateStatement = () => {
	return dbPrepare(`
    UPDATE "main"."lyric"
    SET "text"=@text, "name"=@name, "singer"=@singer, "interval"=@interval
    WHERE "id"=@id AND "type"='${EDITED_LYRIC}'`);
};
/**
* 创建已编辑歌词数量统计语句
* @returns 统计语句
*/
var createEditedLyricCountStatement = () => {
	return dbPrepare(`SELECT COUNT(*) as count FROM "main"."lyric" WHERE "type"='${EDITED_LYRIC}'`);
};
// ../app/modules/worker/dbService/modules/lyric/dbHelper.ts
/**
* 查询原始歌词
* @param id 歌曲id
* @returns 歌词信息
*/
var queryLyric = (id) => {
	return createLyricQueryStatement().all(id);
};
/**
* 查询原始歌词
* @param id 歌曲id
* @returns 歌词信息
*/
var queryRawLyric = (id) => {
	return createRawLyricQueryStatement().get(id);
};
/**
* 插入原始歌词
* @param lyric 列表
*/
var inertRawLyric = (lyric) => {
	const db = getDB();
	const rawLyricInsertStatement = createRawLyricInsertStatement();
	const rawLyricDeleteStatement = createRawLyricDeleteStatement();
	db.transaction((lyric) => {
		rawLyricDeleteStatement.run(lyric.id);
		rawLyricInsertStatement.run(lyric);
	})(lyric);
};
/**
* 批量删除原始歌词
* @param ids 列表
*/
var deleteRawLyric = (ids) => {
	const db = getDB();
	const rawLyricDeleteStatement = createRawLyricDeleteStatement();
	db.transaction((ids) => {
		for (const id of ids) rawLyricDeleteStatement.run(id);
	})(ids);
};
/**
* 清空原始歌词
*/
var clearRawLyric = () => {
	createRawLyricClearStatement().run();
};
/**
* 统计已编辑歌词数量
*/
var countRawLyric = () => {
	return createRawLyricCountStatement().get().count;
};
/**
* 查询已编辑歌词
* @param id 歌曲id
* @returns 歌词信息
*/
var queryEditedLyric = (id) => {
	return createEditedLyricQueryStatement().get(id);
};
/**
* 批量插入已编辑歌词
* @param lyric 列表
*/
var inertEditedLyric = (lyric) => {
	const db = getDB();
	const rawLyricInsertStatement = createEditedLyricInsertStatement();
	const rawLyricDeleteStatement = createEditedLyricDeleteStatement();
	db.transaction((lyric) => {
		rawLyricDeleteStatement.run(lyric.id);
		rawLyricInsertStatement.run(lyric);
	})(lyric);
};
/**
* 批量删除已编辑歌词
* @param ids 列表
*/
var deleteEditedLyric = (ids) => {
	const db = getDB();
	const rawLyricDeleteStatement = createEditedLyricDeleteStatement();
	db.transaction((ids) => {
		for (const id of ids) rawLyricDeleteStatement.run(id);
	})(ids);
};
/**
* 批量更新已编辑歌词
* @param lyric 列表
*/
var updateEditedLyric = (lyric) => {
	const db = getDB();
	const rawLyricUpdateStatement = createEditedLyricUpdateStatement();
	db.transaction((lyric) => {
		rawLyricUpdateStatement.run(lyric);
	})(lyric);
};
/**
* 清空已编辑歌词
*/
var clearEditedLyric = () => {
	createEditedLyricClearStatement().run();
};
/**
* 统计已编辑歌词数量
*/
var countEditedLyric = () => {
	return createEditedLyricCountStatement().get().count;
};
// ../app/modules/worker/dbService/modules/lyric/index.ts
var lyric_exports = /* @__PURE__ */ require_rolldown_runtime.__exportAll({
	editedLyricClear: () => editedLyricClear,
	editedLyricCount: () => editedLyricCount,
	editedLyricRemove: () => editedLyricRemove,
	editedLyricSave: () => editedLyricSave,
	editedLyricUpdate: () => editedLyricUpdate,
	editedLyricUpdateAddAndUpdate: () => editedLyricUpdateAddAndUpdate,
	getEditedLyric: () => getEditedLyric,
	getPlayerLyric: () => getPlayerLyric,
	getRawLyric: () => getRawLyric,
	rawLyricClear: () => rawLyricClear,
	rawLyricCount: () => rawLyricCount,
	rawLyricRemove: () => rawLyricRemove,
	rawLyricSave: () => rawLyricSave
});
var toDBLyric = (id, type, lyricInfo) => {
	const lyrics = [JSON.stringify(lyricInfo.lyric)];
	if (lyricInfo.tlyric) lyrics.push(`tlyric${require_nodejs.SPLIT_CHAR.LYRIC_TYPE}${JSON.stringify(lyricInfo.tlyric)}`);
	if (lyricInfo.rlyric) lyrics.push(`rlyric${require_nodejs.SPLIT_CHAR.LYRIC_TYPE}${JSON.stringify(lyricInfo.rlyric)}`);
	if (lyricInfo.awlyric) lyrics.push(`awlyric${require_nodejs.SPLIT_CHAR.LYRIC_TYPE}${JSON.stringify(lyricInfo.awlyric)}`);
	return {
		id,
		type,
		name: lyricInfo.name,
		singer: lyricInfo.singer,
		interval: lyricInfo.interval,
		lyric: lyrics.join("\n")
	};
};
var toLyricInfo = (id, type, info) => {
	if (!info) return {
		name: "",
		singer: "",
		interval: "",
		lyric: ""
	};
	let lyricInfo = {
		name: info.name,
		singer: info.singer,
		interval: info.interval,
		lyric: ""
	};
	const lyrics = info.lyric.split("\n");
	lyricInfo.lyric = JSON.parse(lyrics.shift());
	for (const lrc of lyrics) {
		const idx = lrc.indexOf(require_nodejs.SPLIT_CHAR.LYRIC_TYPE);
		const type = lrc.substring(0, idx);
		if (!type) continue;
		lyricInfo[type] = JSON.parse(lrc.substring(idx + 1));
	}
	return lyricInfo;
};
/**
* 获取歌词
* @param id 歌曲id
* @returns 歌词信息
*/
var getPlayerLyric = (id) => {
	const lyrics = queryLyric(id);
	let lyricInfo = {
		name: "",
		singer: "",
		interval: "",
		lyric: ""
	};
	let rawLyricInfo = {
		name: "",
		singer: "",
		interval: "",
		lyric: ""
	};
	for (const lyric of lyrics) switch (lyric.type) {
		case "edited":
			lyricInfo = toLyricInfo(id, "edited", lyric);
			break;
		default: rawLyricInfo = toLyricInfo(id, "raw", lyric);
	}
	return lyricInfo.lyric ? {
		...lyricInfo,
		rawlrcInfo: {
			lyric: rawLyricInfo.lyric,
			tlyric: rawLyricInfo.tlyric,
			rlyric: rawLyricInfo.rlyric,
			awlyric: rawLyricInfo.awlyric
		}
	} : rawLyricInfo;
};
/**
* 获取原始歌词
* @param id 歌曲id
* @returns 歌词信息
*/
var getRawLyric = (id) => {
	return toLyricInfo(id, "raw", queryRawLyric(id));
};
/**
* 保存原始歌词信息
* @param id 歌曲id
* @param lyricInfo 歌词信息
*/
var rawLyricSave = (id, lyricInfo) => {
	inertRawLyric(toDBLyric(id, "raw", lyricInfo));
};
/**
* 删除原始歌词信息
* @param ids 歌曲id
*/
var rawLyricRemove = (ids) => {
	deleteRawLyric(ids);
};
/**
* 更新原始歌词信息
* @param id 歌曲id
* @param lyricInfo 歌词信息
*/
/**
* 清空原始歌词信息
*/
var rawLyricClear = () => {
	clearRawLyric();
};
/**
* 统计原始歌词数量
*/
var rawLyricCount = () => {
	return countRawLyric();
};
/**
* 获取已编辑歌词
* @param id 歌曲id
* @returns 歌词信息
*/
var getEditedLyric = (id) => {
	return toLyricInfo(id, "edited", queryEditedLyric(id));
};
/**
* 保存已编辑歌词信息
* @param id 歌曲id
* @param lyricInfo 歌词信息
*/
var editedLyricSave = (id, lyricInfo) => {
	inertEditedLyric(toDBLyric(id, "edited", lyricInfo));
};
/**
* 删除已编辑歌词信息
* @param ids 歌曲id
*/
var editedLyricRemove = (ids) => {
	deleteEditedLyric(ids);
};
/**
* 更新已编辑歌词信息
* @param id 歌曲id
* @param lyricInfo 歌词信息
*/
var editedLyricUpdate = (id, lyricInfo) => {
	updateEditedLyric(toDBLyric(id, "edited", lyricInfo));
};
/**
* 清空已编辑歌词信息
*/
var editedLyricClear = () => {
	clearEditedLyric();
};
/**
* 新增或更新已编辑歌词信息
* @param id 歌曲id
* @param lyricInfo 歌词信息
*/
var editedLyricUpdateAddAndUpdate = (id, lyricInfo) => {
	if (queryEditedLyric(id)) updateEditedLyric(toDBLyric(id, "edited", lyricInfo));
	else inertEditedLyric(toDBLyric(id, "edited", lyricInfo));
};
/**
* 统计已编辑歌词数量
*/
var editedLyricCount = () => {
	return countEditedLyric();
};
// ../app/modules/worker/dbService/modules/music_url/statements.ts
/**
* 创建歌曲url查询语句
* @returns 查询语句
*/
var createQueryStatement$3 = () => {
	return dbPrepare(`
    SELECT "url"
    FROM "main"."music_url"
    WHERE "id"=?
    `);
};
/**
* 创建歌曲url插入语句
* @returns 插入语句
*/
var createInsertStatement$3 = () => {
	return dbPrepare(`
    INSERT INTO "main"."music_url" ("id", "url")
    VALUES (@id, @url)`);
};
/**
* 创建歌曲url清空语句
* @returns 清空语句
*/
var createClearStatement$3 = () => {
	return dbPrepare(`
    DELETE FROM "main"."music_url"
  `);
};
/**
* 创建歌曲url删除语句
* @returns 删除语句
*/
var createDeleteStatement$1 = () => {
	return dbPrepare(`
    DELETE FROM "main"."music_url"
    WHERE "id"=?
  `);
};
/**
* 创建数量统计语句
* @returns 统计语句
*/
var createCountStatement$2 = () => {
	return dbPrepare("SELECT COUNT(*) as count FROM \"main\".\"music_url\"");
};
// ../app/modules/worker/dbService/modules/music_url/dbHelper.ts
/**
* 查询歌曲url
* @param id 歌曲id
* @returns url
*/
var queryMusicUrl = (id) => {
	var _queryStatement$get;
	return ((_queryStatement$get = createQueryStatement$3().get(id)) === null || _queryStatement$get === void 0 ? void 0 : _queryStatement$get.url) ?? null;
};
/**
* 批量插入歌曲url
* @param urlInfo 列表
*/
var inertMusicUrl = (urlInfo) => {
	const db = getDB();
	const insertStatement = createInsertStatement$3();
	db.transaction((urlInfo) => {
		for (const info of urlInfo) insertStatement.run(info);
	})(urlInfo);
};
/**
* 批量删除歌曲url
* @param ids 列表
*/
var deleteMusicUrl = (ids) => {
	const db = getDB();
	const deleteStatement = createDeleteStatement$1();
	db.transaction((ids) => {
		for (const id of ids) deleteStatement.run(id);
	})(ids);
};
/**
* 批量更新歌曲url
* @param urlInfo 列表
*/
/**
* 清空歌曲url
*/
var clearMusicUrl = () => {
	createClearStatement$3().run();
};
/**
* 统计歌曲信息数量
*/
var countMusicUrl = () => {
	return createCountStatement$2().get().count;
};
// ../app/modules/worker/dbService/modules/music_url/index.ts
var music_url_exports = /* @__PURE__ */ require_rolldown_runtime.__exportAll({
	getMusicUrl: () => getMusicUrl,
	musicUrlClear: () => musicUrlClear,
	musicUrlCount: () => musicUrlCount,
	musicUrlRemove: () => musicUrlRemove,
	musicUrlSave: () => musicUrlSave
});
/**
* 获取歌曲url
* @param id 歌曲id
* @returns 歌曲url
*/
var getMusicUrl = (id) => {
	return queryMusicUrl(id);
};
/**
* 保存歌曲url
* @param urlInfos url信息
*/
var musicUrlSave = (urlInfos) => {
	inertMusicUrl(urlInfos);
};
/**
* 删除歌曲url
* @param ids 歌曲id
*/
var musicUrlRemove = (ids) => {
	deleteMusicUrl(ids);
};
/**
* 清空歌曲url
*/
var musicUrlClear = () => {
	clearMusicUrl();
};
/**
* 统计歌曲url数量
*/
var musicUrlCount = () => {
	return countMusicUrl();
};
// ../app/modules/worker/dbService/modules/music_other_source/statements.ts
/**
* 创建歌曲信息查询语句
* @returns 查询语句
*/
var createMusicInfoQueryStatement = () => {
	return dbPrepare(`
    SELECT "id", "name", "singer", "interval", "source", "meta", "time"
    FROM "main"."music_info_other_source"
    WHERE source_id=?
    ORDER BY "order" ASC
  `);
};
/**
* 创建歌曲信息插入语句
* @returns 插入语句
*/
var createMusicInfoInsertStatement = () => {
	return dbPrepare(`
    INSERT INTO "main"."music_info_other_source" ("id", "name", "singer", "interval", "source", "meta", "source_id", "time", "order")
    VALUES (@id, @name, @singer, @interval, @source, @meta, @source_id, @time, @order)
  `);
};
/**
* 创建歌曲信息清空语句
* @returns 清空语句
*/
var createMusicInfoClearStatement = () => {
	return dbPrepare(`
    DELETE FROM "main"."music_info_other_source"
  `);
};
/**
* 创建歌曲信息删除语句
* @returns 删除语句
*/
var createMusicInfoDeleteStatement = () => {
	return dbPrepare(`
    DELETE FROM "main"."music_info_other_source"
    WHERE "source_id"=?
  `);
};
/**
* 创建数量统计语句
* @returns 统计语句
*/
var createCountStatement$1 = () => {
	return dbPrepare("SELECT COUNT(*) as count FROM \"main\".\"music_info_other_source\"");
};
// ../app/modules/worker/dbService/modules/music_other_source/dbHelper.ts
/**
* 查询歌曲信息
* @param id 歌曲id
* @returns 歌曲信息
*/
var queryMusicInfo = (id) => {
	return createMusicInfoQueryStatement().all(id);
};
/**
* 批量插入歌曲信息
* @param musicInfos 列表
*/
var inertMusicInfo = (musicInfos) => {
	const db = getDB();
	const musicInfoInsertStatement = createMusicInfoInsertStatement();
	db.transaction((musicInfos) => {
		for (const info of musicInfos) musicInfoInsertStatement.run(info);
	})(musicInfos);
};
/**
* 批量删除歌曲信息
* @param ids 列表
*/
var deleteMusicInfo = (ids) => {
	const db = getDB();
	const musicInfoDeleteStatement = createMusicInfoDeleteStatement();
	db.transaction((ids) => {
		for (const id of ids) musicInfoDeleteStatement.run(id);
	})(ids);
};
/**
* 清空歌曲信息
*/
var clearMusicInfo = () => {
	createMusicInfoClearStatement().run();
};
/**
* 统计歌曲信息数量
*/
var countMusicInfo = () => {
	return createCountStatement$1().get().count;
};
// ../app/modules/worker/dbService/modules/music_other_source/index.ts
var music_other_source_exports = /* @__PURE__ */ require_rolldown_runtime.__exportAll({
	getMusicInfoOtherSource: () => getMusicInfoOtherSource,
	musicInfoOtherSourceAdd: () => musicInfoOtherSourceAdd,
	musicInfoOtherSourceClear: () => musicInfoOtherSourceClear,
	musicInfoOtherSourceCount: () => musicInfoOtherSourceCount,
	musicInfoOtherSourceRemove: () => musicInfoOtherSourceRemove
});
var toDBMusicInfo = (id, musicInfos) => {
	let now = Date.now();
	return musicInfos.map((info, index) => {
		return {
			id: info.id,
			interval: info.interval,
			name: info.name,
			singer: info.singer,
			meta: JSON.stringify(info.meta),
			source_id: id,
			time: now,
			order: index
		};
	});
};
/**
* 获取歌曲信息
* @param id 歌曲id
* @returns 歌词信息
*/
var getMusicInfoOtherSource = (id) => {
	return queryMusicInfo(id).sort((a, b) => a.order - b.order).map((info) => {
		return {
			id: info.id,
			name: info.name,
			singer: info.singer,
			isLocal: false,
			interval: info.interval,
			meta: JSON.parse(info.meta)
		};
	});
};
/**
* 保存歌曲信息信息
* @param id 歌曲id
* @param musicInfos 歌词信息
*/
var musicInfoOtherSourceAdd = (id, musicInfos) => {
	inertMusicInfo(toDBMusicInfo(id, musicInfos));
};
/**
* 删除歌曲信息信息
* @param ids 歌曲id
*/
var musicInfoOtherSourceRemove = (ids) => {
	deleteMusicInfo(ids);
};
/**
* 清空歌曲信息信息
*/
var musicInfoOtherSourceClear = () => {
	clearMusicInfo();
};
/**
* 统计歌曲信息信息数量
*/
var musicInfoOtherSourceCount = () => {
	return countMusicInfo();
};
// ../app/modules/worker/dbService/modules/download/statements.ts
/**
* 创建下载列表查询语句
* @returns 查询语句
*/
var createQueryStatement$2 = () => {
	return getDB().prepare(`
    SELECT "id", "isComplate", "status", "statusText", "progress_downloaded", "progress_total", "url", "quality", "ext", "fileName", "filePath", "musicInfo", "position"
    FROM download_list
    ORDER BY "position" ASC
  `);
};
/**
* 创建下载记录插入语句
* @returns 插入语句
*/
var createInsertStatement$2 = () => {
	return getDB().prepare(`
    INSERT INTO "main"."download_list" ("id", "isComplate", "status", "statusText", "progress_downloaded", "progress_total", "url", "quality", "ext", "fileName", "filePath", "musicInfo", "position")
    VALUES (@id, @isComplate, @status, @statusText, @progress_downloaded, @progress_total, @url, @quality, @ext, @fileName, @filePath, @musicInfo, @position)`);
};
/**
* 创建下载记录清空语句
* @returns 清空语句
*/
var createClearStatement$2 = () => {
	return getDB().prepare(`
    DELETE FROM "main"."download_list"
  `);
};
/**
* 创建下载记录删除语句
* @returns 删除语句
*/
var createDeleteStatement = () => {
	return getDB().prepare(`
    DELETE FROM "main"."download_list"
    WHERE "id"=?
  `);
};
/**
* 创建下载记录更新语句
* @returns 更新语句
*/
var createUpdateStatement = () => {
	return getDB().prepare(`
    UPDATE "main"."download_list"
    SET "isComplate"=@isComplate, "status"=@status, "statusText"=@statusText, "progress_downloaded"=@progress_downloaded, "progress_total"=@progress_total, "url"=@url, "filePath"=@filePath
    WHERE "id"=@id`);
};
/**
* 创建下载记录顺序更新语句
* @returns 更新语句
*/
var createUpdatePositionStatement = () => {
	return getDB().prepare(`
    UPDATE "main"."download_list"
    SET "position"=@position
    WHERE "id"=@id`);
};
// ../app/modules/worker/dbService/modules/download/dbHelper.ts
/**
* 查询下载歌曲列表
*/
var queryDownloadList = () => {
	return createQueryStatement$2().all();
};
/**
* 批量插入下载歌曲并刷新顺序
* @param mInfos 列表
*/
var inertDownloadList = (mInfos, listPositions) => {
	const db = getDB();
	const insertStatement = createInsertStatement$2();
	const updatePositionStatement = createUpdatePositionStatement();
	db.transaction((mInfos) => {
		for (const info of mInfos) insertStatement.run(info);
		for (const info of listPositions) updatePositionStatement.run(info);
	})(mInfos);
};
/**
* 批量删除下载歌曲
* @param ids 列表
*/
var deleteDownloadList = (ids) => {
	const db = getDB();
	const deleteStatement = createDeleteStatement();
	db.transaction((ids) => {
		for (const id of ids) deleteStatement.run(id);
	})(ids);
};
/**
* 批量更新下载歌曲
* @param urlInfo 列表
*/
var updateDownloadList = (urlInfo) => {
	const db = getDB();
	const updateStatement = createUpdateStatement();
	db.transaction((urlInfo) => {
		for (const info of urlInfo) updateStatement.run(info);
	})(urlInfo);
};
/**
* 清空下载歌曲列表
*/
var clearDownloadList = () => {
	createClearStatement$2().run();
};
// ../app/modules/worker/dbService/modules/download/index.ts
var download_exports = /* @__PURE__ */ require_rolldown_runtime.__exportAll({
	downloadInfoClear: () => downloadInfoClear,
	downloadInfoRemove: () => downloadInfoRemove,
	downloadInfoSave: () => downloadInfoSave,
	downloadInfoUpdate: () => downloadInfoUpdate,
	getDownloadList: () => getDownloadList
});
var list;
var toDBDownloadInfo = (musicInfos, offset = 0) => {
	return musicInfos.map((info, index) => {
		return {
			id: info.id,
			isComplate: info.isComplate ? 1 : 0,
			status: info.status,
			statusText: info.statusText,
			progress_downloaded: info.downloaded,
			progress_total: info.total,
			url: info.metadata.url,
			quality: info.metadata.quality,
			ext: info.metadata.ext,
			fileName: info.metadata.fileName,
			filePath: info.metadata.filePath,
			musicInfo: JSON.stringify(info.metadata.musicInfo),
			position: offset + index
		};
	});
};
var initDownloadList = () => {
	list = queryDownloadList().map((item) => {
		const musicInfo = JSON.parse(item.musicInfo);
		return {
			id: item.id,
			isComplate: item.isComplate == 1,
			status: item.status,
			statusText: item.statusText,
			downloaded: item.progress_downloaded,
			total: item.progress_total,
			progress: item.progress_total ? parseInt((item.progress_downloaded / item.progress_total).toFixed(2)) * 100 : 0,
			speed: "",
			writeQueue: 0,
			metadata: {
				musicInfo,
				url: item.url,
				quality: item.quality,
				ext: item.ext,
				fileName: item.fileName,
				filePath: item.filePath
			}
		};
	});
};
/**
* 获取下载列表
* @returns 下载列表
*/
var getDownloadList = () => {
	if (!list) initDownloadList();
	return list;
};
/**
* 添加下载歌曲信息
* @param downloadInfos url信息
*/
var downloadInfoSave = (downloadInfos, addMusicLocationType) => {
	if (!list) initDownloadList();
	if (addMusicLocationType == "top") {
		let newList = [...list];
		require_nodejs.arrUnshift(newList, downloadInfos);
		inertDownloadList(toDBDownloadInfo(downloadInfos), newList.slice(downloadInfos.length).map((info, index) => {
			return {
				id: info.id,
				position: downloadInfos.length + index
			};
		}));
		list = newList;
	} else {
		inertDownloadList(toDBDownloadInfo(downloadInfos, list.length), []);
		require_nodejs.arrPush(list, downloadInfos);
	}
};
/**
* 批量更新列表信息
* @param lists 列表信息
*/
var downloadInfoUpdate = (lists) => {
	updateDownloadList(toDBDownloadInfo(lists));
	if (list) for (const item of lists) {
		const index = list.findIndex((info) => info.id === item.id);
		if (index < 0) continue;
		list.splice(index, 1, item);
	}
};
/**
* 删除下载列表
* @param ids 歌曲id
*/
var downloadInfoRemove = (ids) => {
	deleteDownloadList(ids);
	if (list) {
		const idSet = new Set(ids);
		list = list.filter((task) => !idSet.has(task.id));
	}
};
/**
* 清空下载列表
*/
var downloadInfoClear = () => {
	clearDownloadList();
};
// ../app/modules/worker/dbService/modules/dislike_list/statements.ts
/**
* 创建不喜欢列表查询语句
* @returns 查询语句
*/
var createQueryStatement$1 = () => {
	return dbPrepare(`
    SELECT "content"
    FROM dislike_list
    WHERE "type"='music'
  `);
};
/**
* 创建不喜欢记录插入语句
* @returns 插入语句
*/
var createInsertStatement$1 = () => {
	return dbPrepare(`
    INSERT INTO "main"."dislike_list" ("type", "content")
    VALUES ('music', @content)`);
};
/**
* 创建不喜欢记录清空语句
* @returns 清空语句
*/
var createClearStatement$1 = () => {
	return dbPrepare(`
    DELETE FROM "main"."dislike_list"
  `);
};
// ../app/modules/worker/dbService/modules/dislike_list/dbHelper.ts
/**
* 查询不喜欢歌曲列表
*/
var queryDislikeList = () => {
	return createQueryStatement$1().all();
};
/**
* 批量插入不喜欢歌曲并刷新顺序
* @param infos 列表
*/
var inertDislikeList = async (infos) => {
	const db = getDB();
	const insertStatement = createInsertStatement$1();
	db.transaction((infos) => {
		for (const info of infos) insertStatement.run(info);
	})(infos);
};
/**
* 覆盖并批量插入不喜欢歌曲并刷新顺序
* @param infos 列表
*/
var overwirteDislikeList = async (infos) => {
	const db = getDB();
	const clearStatement = createClearStatement$1();
	const insertStatement = createInsertStatement$1();
	db.transaction((infos) => {
		clearStatement.run();
		for (const info of infos) insertStatement.run(info);
	})(infos);
};
// ../app/modules/worker/dbService/modules/dislike_list/index.ts
var dislike_list_exports = /* @__PURE__ */ require_rolldown_runtime.__exportAll({
	dislikeInfoAdd: () => dislikeInfoAdd,
	dislikeInfoOverwrite: () => dislikeInfoOverwrite,
	getDislikeListInfo: () => getDislikeListInfo,
	getDislikeRules: () => getDislikeRules,
	getDislikeRulesMD5: () => getDislikeRulesMD5
});
var toDBDislikeInfo = (musicInfos) => {
	const list = [];
	for (const item of musicInfos) {
		if (!item.trim()) continue;
		list.push({ content: item });
	}
	return list;
};
var initDislikeList = () => {
	const dislikeInfo = {
		names: /* @__PURE__ */ new Set(),
		singerNames: /* @__PURE__ */ new Set(),
		musicNames: /* @__PURE__ */ new Set(),
		rules: ""
	};
	const list = [];
	for (const item of queryDislikeList()) {
		if (!item) continue;
		let [name, singer] = item.content.split(require_nodejs.SPLIT_CHAR.DISLIKE_NAME);
		if (name) {
			name = name.replaceAll(require_nodejs.SPLIT_CHAR.DISLIKE_NAME, require_nodejs.SPLIT_CHAR.DISLIKE_NAME_ALIAS).toLocaleLowerCase().trim();
			if (singer) {
				singer = singer.replaceAll(require_nodejs.SPLIT_CHAR.DISLIKE_NAME, require_nodejs.SPLIT_CHAR.DISLIKE_NAME_ALIAS).toLocaleLowerCase().trim();
				const rule = `${name}${require_nodejs.SPLIT_CHAR.DISLIKE_NAME}${singer}`;
				dislikeInfo.names.add(rule);
				list.push(rule);
			} else {
				dislikeInfo.musicNames.add(name);
				list.push(name);
			}
		} else if (singer) {
			singer = singer.replaceAll(require_nodejs.SPLIT_CHAR.DISLIKE_NAME, require_nodejs.SPLIT_CHAR.DISLIKE_NAME_ALIAS).toLocaleLowerCase().trim();
			dislikeInfo.singerNames.add(singer);
			list.push(`${require_nodejs.SPLIT_CHAR.DISLIKE_NAME}${singer}`);
		}
	}
	dislikeInfo.rules = Array.from(new Set(list)).join("\n");
	return {
		names: Array.from(dislikeInfo.names),
		singerNames: Array.from(dislikeInfo.singerNames),
		musicNames: Array.from(dislikeInfo.musicNames),
		rules: dislikeInfo.rules
	};
};
/**
* 获取不喜欢列表信息
* @returns 不喜欢列表信息
*/
var getDislikeListInfo = () => {
	return initDislikeList();
};
/**
* 获取不喜欢列表规则
* @returns 不喜欢列表规则
*/
var getDislikeRules = () => {
	return getDislikeListInfo().rules;
};
/**
* 获取不喜欢列表规则的MD5值
* @returns 不喜欢列表规则的MD5值
*/
var getDislikeRulesMD5 = () => {
	return require_nodejs.toMD5(getDislikeListInfo().rules);
};
/**
* 添加信息
* @param lists 列表信息
*/
var dislikeInfoAdd = async (lists) => {
	await inertDislikeList(lists.map((info) => ({ content: `${info.name}${require_nodejs.SPLIT_CHAR.DISLIKE_NAME}${info.singer}` })));
};
/**
* 覆盖列表信息
* @param rules 规则信息
*/
var dislikeInfoOverwrite = async (rules) => {
	await overwirteDislikeList(toDBDislikeInfo(rules.split("\n")));
};
// ../app/modules/worker/dbService/modules/play_count/statements.ts
/**
* 创建播放统计查询语句
* @returns 查询语句
*/
var createQueryStatement = () => {
	return dbPrepare(`
    SELECT "count", "time"
    FROM "main"."play_count"
    WHERE "name"=@name AND "singer"=@singer
    `);
};
/**
* 创建播放统计插入语句
* @returns 插入语句
*/
var createInsertStatement = () => {
	return dbPrepare(`
    INSERT INTO "main"."play_count" ("name", "singer", "count", "time")
    VALUES (@name, @singer, @count, @time)`);
};
/**
* 创建播放统计清空语句
* @returns 清空语句
*/
var createClearStatement = () => {
	return dbPrepare(`
    DELETE FROM "main"."play_count"
  `);
};
/**
* 创建播放次数更新语句
* @returns 更新语句
*/
var createCountUpdateStatement = () => {
	return dbPrepare(`
    UPDATE "main"."play_count"
    SET "count"=@count
    WHERE "name"=@name AND "singer"=@singer`);
};
/**
* 创建播放时间更新语句
* @returns 更新语句
*/
var createTimeUpdateStatement = () => {
	return dbPrepare(`
    UPDATE "main"."play_count"
    SET "time"=@time
    WHERE "name"=@name AND "singer"=@singer`);
};
/**
* 创建数量统计语句
* @returns 统计语句
*/
var createCountStatement = () => {
	return dbPrepare("SELECT COUNT(*) as count FROM \"main\".\"play_count\"");
};
// ../app/modules/worker/dbService/modules/play_count/dbHelper.ts
/**
* 查询播放统计
* @returns url
*/
var queryPlayCount = (key) => {
	return createQueryStatement().get(key);
};
/**
* 批量插入播放统计
*/
var insertPlayCount = (list) => {
	const db = getDB();
	const insertStatement = createInsertStatement();
	db.transaction((list) => {
		for (const info of list) insertStatement.run(info);
	})(list);
};
/**
* 批量更新播放次数
*/
var updatePlayCount = (info) => {
	createCountUpdateStatement().run(info);
};
/**
* 批量更新播放时间
*/
var updatePlayTime = (info) => {
	createTimeUpdateStatement().run(info);
};
/**
* 清空播放统计
*/
var clearPlayCount = () => {
	createClearStatement().run();
};
/**
* 统计歌曲信息数量
*/
var countPlayCount = () => {
	return createCountStatement().get().count;
};
// ../app/modules/worker/dbService/modules/play_count/index.ts
var play_count_exports = /* @__PURE__ */ require_rolldown_runtime.__exportAll({
	getPlayCount: () => getPlayCount,
	playCountAdd: () => playCountAdd,
	playCountClear: () => playCountClear,
	playCountCount: () => playCountCount,
	playCountOverwrite: () => playCountOverwrite,
	playTimeAdd: () => playTimeAdd,
	playTimeOverwrite: () => playTimeOverwrite
});
/**
* 获取播放统计
* @param id 歌曲id
* @returns 播放统计
*/
var getPlayCount = (info) => {
	return queryPlayCount(info) ?? {
		count: 0,
		time: 0
	};
};
/**
* 保存播放次数统计
* @param info url信息
*/
var playCountAdd = (info) => {
	let count = queryPlayCount(info);
	if (count) updatePlayCount({
		...info,
		count: count.count + 1
	});
	else insertPlayCount([{
		...info,
		count: 1,
		time: 0
	}]);
};
/**
* 保存播放次数统计
* @param info url信息
*/
var playCountOverwrite = (info) => {
	if (queryPlayCount(info)) updatePlayCount(info);
	else insertPlayCount([{
		...info,
		time: 0
	}]);
};
/**
* 保存播放时长统计
* @param info url信息
*/
var playTimeAdd = (info) => {
	let count = queryPlayCount(info);
	if (count) updatePlayTime({
		...info,
		time: count.time + info.time
	});
	else insertPlayCount([{
		...info,
		count: 1
	}]);
};
/**
* 保存播放时长统计
* @param info url信息
*/
var playTimeOverwrite = (info) => {
	if (queryPlayCount(info)) updatePlayTime(info);
	else insertPlayCount([{
		...info,
		count: 1
	}]);
};
/**
* 清空播放统计
*/
var playCountClear = () => {
	clearPlayCount();
};
/**
* 统计播放统计数量
*/
var playCountCount = () => {
	return countPlayCount();
};
// ../app/modules/worker/dbService/index.ts
require_worker.exposeWorker({
	init: init$1,
	backupDB,
	breakChangeBackup: async () => {
		await breakChangeBackup(getDB());
	},
	setBackupPath: async (backupPath) => {
		await setBackupPath(backupPath);
	},
	...metadata_exports,
	...play_list_exports,
	...music_library_exports,
	...lyric_exports,
	...music_url_exports,
	...music_other_source_exports,
	...download_exports,
	...dislike_list_exports,
	...play_count_exports
}).then(({ remote }) => {
	remote.inited();
});
