(function() {
	// ../common/constants.ts
	var DEFAULT_LANG = "en-us";
	var QUALITYS = [
		"128k",
		"192k",
		"320k",
		"wav",
		"flac",
		"flac24bit",
		"dolby",
		"master"
	];
	var EXTENSION_VM_IPC_FUNC_NAMES = [
		"__ext_host_call__set_timeout",
		"__ext_host_call__clear_timeout",
		"__ext_host_call__set_interval",
		"__ext_host_call__clear_interval",
		"__ext_host_call__utils_buf2str",
		"__ext_host_call__utils_str2buf",
		"__ext_host_call__utils_str2b64",
		"__ext_host_call__utils_b642buf",
		"__ext_host_call__utils_str2md5",
		"__ext_host_call__utils_aes_encrypt",
		"__ext_host_call__utils_rsa_encrypt",
		"__ext_host_call__utils_iconv_decode",
		"__ext_host_call__utils_iconv_encode"
	];
	var EXTENSION = {
		pkgExtName: "alix",
		extDirName: "ext",
		tempDirName: "temp",
		dataDirName: "datas",
		storageDirName: "storage",
		resourceDirName: "resources",
		storageDirPrefix: "@storage",
		extensionDirPrefix: "@root",
		configFileName: "extensions.json",
		mainifestName: "manifest.json",
		logFileName: "output.log",
		signFileName: "sig",
		extBundleFileName: "ext.tgz",
		publicKeyHeader: "-----BEGIN PUBLIC KEY-----\n",
		publicKeyFooter: "\n-----END PUBLIC KEY-----"
	};
	// ../extension-preload/src/constants.ts
	var MAX_NATIVE_CALL_DATA_SIZE = 0xa00000;
	// ../extension-preload/src/i18n.ts
	var fillMessage = (message, vals) => {
		for (const [key, val] of Object.entries(vals)) message = message.replaceAll(`{${key}}`, String(val));
		return message;
	};
	var i18n = {
		locale: DEFAULT_LANG,
		message: {},
		setMessage(message) {
			this.message = message;
		},
		getMessage(key, val) {
			let targetMessage = this.message[key] ?? key;
			return val ? fillMessage(targetMessage, val) : targetMessage;
		}
	};
	var setMessage = (message) => {
		i18n.setMessage(message);
	};
	var translate = (key, val) => {
		return i18n.getMessage(key, val);
	};
	// ../extension-preload/src/shared.ts
	var checkLength = (str, length = 1048576) => {
		if (typeof str == "string" && str.length > length) throw new Error("Input too long");
		return str;
	};
	// ../extension-preload/src/host/state.ts
	var hostContext = {};
	var initState = (key, env, extension, hostFuncs) => {
		hostContext.hostCall = globalThis.__ext_host_call__;
		delete globalThis.__ext_host_call__;
		hostContext.key = key;
		hostContext.extension = extension;
		hostContext.hostFuncs = hostFuncs;
		hostContext.arch = env.arch;
		hostContext.locale = env.locale;
		hostContext.clientType = env.clientType;
		hostContext.platform = env.platform;
		hostContext.version = env.version;
		setMessage(env.i18nMessages);
		for (const name of EXTENSION_VM_IPC_FUNC_NAMES) {
			const nativeFunc = globalThis[name];
			delete globalThis[name];
			hostContext[name.replace("__ext_host_call__", "")] = (...args) => {
				for (const arg of args) checkLength(arg, MAX_NATIVE_CALL_DATA_SIZE);
				return nativeFunc(key, ...args);
			};
		}
	};
	// ../extension-preload/src/utils.ts
	var generateId$1 = () => {
		return Math.random().toString(36).slice(3) + Math.random().toString(36).slice(2);
	};
	// ../extension-preload/src/apis/app.ts
	var keys = /* @__PURE__ */ new Set();
	var buildKey = async (run, signal) => {
		const key = generateId$1();
		keys.add(key);
		if (signal) signal.on("abort", () => {
			if (!keys.has(key)) return;
			hostContext.hostFuncs.closeMessageBox(key);
		});
		return run(key).finally(() => {
			keys.delete(key);
		});
	};
	var app = {
		async showMessage(message, { signal, ...options } = {}) {
			return buildKey(async (key) => {
				return hostContext.hostFuncs.showMessageBox(key, {
					...options,
					detail: message
				});
			}, signal);
		},
		async showInputDialog({ signal, validateInput, ...options }) {
			return buildKey(async (key) => {
				return hostContext.hostFuncs.showInputBox(key, {
					...options,
					validateInput: validateInput ? async (value) => {
						let val = await validateInput(value);
						if (typeof val === "string" && val.length > 1024) val = `${val.substring(0, 1021)}...`;
						return val;
					} : void 0
				});
			}, signal);
		},
		async showOpenDialog(options) {
			return buildKey(async (key) => hostContext.hostFuncs.showOpenBox(key, options));
		},
		async showSaveDialog(options) {
			return buildKey(async (key) => hostContext.hostFuncs.showSaveBox(key, options));
		},
		async readOpenDialogFile(path, format) {
			return hostContext.hostFuncs.readOpenBoxFile(path, format);
		},
		async writeSaveDialogFile(dir, name, content) {
			return hostContext.hostFuncs.writeSaveBoxFile(dir, name, content);
		}
	};
	// ../extension-preload/src/apis/command.ts
	var commandHandlers = /* @__PURE__ */ new Map();
	var command = {
		async registerCommand(commandName, handler) {
			if (commandHandlers.has(commandName)) throw new Error(`Command ${commandName} is already registered`);
			commandHandlers.set(commandName, handler);
			return async () => {
				commandHandlers.delete(commandName);
			};
		},
		async executeCommand(commandName, ...args) {
			if (commandHandlers.has(commandName)) return commandHandlers.get(commandName)(...args);
			return hostContext.hostFuncs.executeCommand(commandName, args);
		},
		async getCommands(filterInternal) {
			return hostContext.hostFuncs.getCommands(filterInternal);
		}
	};
	var executeCommand = async (commandName, args) => {
		if (!commandHandlers.has(commandName)) throw new Error(`Command ${commandName} not found`);
		return commandHandlers.get(commandName)(...args);
	};
	// ../extension-preload/src/event/SimpleSingleEvent.ts
	var SingleEvent = class {
		listeners;
		constructor() {
			this.listeners = [];
		}
		on(listener) {
			this.listeners.push(listener);
			return () => {
				this.off(listener);
			};
		}
		off(listener) {
			const index = this.listeners.indexOf(listener);
			if (index < 0) return;
			this.listeners.splice(index, 1);
		}
		emit(...args) {
			Promise.resolve().then(() => {
				for (const listener of Array.from(this.listeners)) listener(...args);
			});
		}
		offAll() {
			this.listeners.length = 0;
		}
	};
	// ../extension-preload/src/event/index.ts
	var localeEvent = new SingleEvent();
	var configurationEvent = new SingleEvent();
	var musicListActionEvent = new SingleEvent();
	var playerEvent = new SingleEvent();
	var playListActionEvent = new SingleEvent();
	var playHistoryListActionEvent = new SingleEvent();
	// ../extension-preload/src/apis/configuration.ts
	var configuration = {
		async getConfigs(keys) {
			return hostContext.hostFuncs.getConfigs(keys);
		},
		async setConfigs(datas) {
			return hostContext.hostFuncs.setConfigs(datas);
		},
		onConfigChanged: configurationEvent.on.bind(configurationEvent)
	};
	// ../extension-preload/src/apis/constants.ts
	var constants = {
		storageDir: EXTENSION.storageDirPrefix,
		extensionDir: EXTENSION.extensionDirPrefix
	};
	// ../extension-preload/src/apis/crypto.ts
	var crypto = {
		async aesEncrypt(mode, data, key, iv) {
			if (typeof data != "string") data = new Uint8Array(data);
			if (typeof key != "string") key = new Uint8Array(key);
			if (typeof iv != "string") iv = new Uint8Array(iv);
			return hostContext.hostFuncs.aesEncrypt(mode, data, key, iv);
		},
		async aesDecrypt(mode, data, key, iv, encoding) {
			if (typeof data != "string") data = new Uint8Array(data);
			if (typeof key != "string") key = new Uint8Array(key);
			if (typeof iv != "string") iv = new Uint8Array(iv);
			return hostContext.hostFuncs.aesDecrypt(mode, data, key, iv, encoding);
		},
		async rsaEncrypt(mode, data, key) {
			if (typeof data != "string") data = new Uint8Array(data);
			if (typeof key != "string") key = new Uint8Array(key);
			return hostContext.hostFuncs.rsaEncrypt(mode, data, key);
		},
		async rsaDecrypt(mode, data, key, encoding) {
			if (typeof data != "string") data = new Uint8Array(data);
			if (typeof key != "string") key = new Uint8Array(key);
			return hostContext.hostFuncs.rsaDecrypt(mode, data, key, encoding);
		},
		async randomBytes(size) {
			return hostContext.hostFuncs.randomBytes(size);
		},
		async md5(data) {
			if (typeof data != "string") data = new Uint8Array(data);
			return hostContext.hostFuncs.md5(data);
		},
		async sha1(data) {
			if (typeof data != "string") data = new Uint8Array(data);
			return hostContext.hostFuncs.sha1(data);
		},
		async sha256(data) {
			if (typeof data != "string") data = new Uint8Array(data);
			return hostContext.hostFuncs.sha256(data);
		},
		async sha512(data) {
			if (typeof data != "string") data = new Uint8Array(data);
			return hostContext.hostFuncs.sha512(data);
		}
	};
	// ../extension-preload/src/apis/dataConverter.ts
	var availableFromFormats = [
		"base64",
		"hex",
		"utf-8"
	];
	var availableToFormats = [
		"binary",
		"base64",
		"hex",
		"utf-8"
	];
	var availableBinaryToFormats = [
		"base64",
		"hex",
		"utf-8"
	];
	var dataConverter = (async (input, format = "utf-8", toFormat = "binary") => {
		if (typeof input == "string") {
			if (!availableFromFormats.includes(format)) throw new Error(`Unsupported input format: ${format}`);
			if (!availableToFormats.includes(toFormat)) throw new Error(`Unsupported output format: ${toFormat}`);
			return hostContext.hostFuncs.dataConverterString(input, format, toFormat || "binary");
		}
		input = new Uint8Array(input);
		if (!availableBinaryToFormats.includes(format)) throw new Error(`Unsupported output format: ${toFormat}`);
		return hostContext.hostFuncs.dataConverterBinary(input, format);
	});
	// ../extension-preload/src/apis/env.ts
	var env = {
		/** 客户端类型 */
		get clientType() {
			return hostContext.clientType;
		},
		/** 扩展系统版本号 */
		get version() {
			return hostContext.version;
		},
		/** 运行平台 */
		get platform() {
			return hostContext.platform;
		},
		/** 架构 */
		get arch() {
			return hostContext.arch;
		},
		/** 语言 */
		get locale() {
			return hostContext.locale;
		},
		get publicKey() {
			return hostContext.extension.publicKey;
		},
		get extensionVersion() {
			return hostContext.extension.version;
		},
		onLocaleChanged: localeEvent.on.bind(localeEvent)
	};
	// ../extension-preload/src/apis/iconv.ts
	var iconv = {
		async decode(data, encoding) {
			return hostContext.hostFuncs.iconvDecode(data, encoding);
		},
		async encode(data, encoding) {
			return hostContext.hostFuncs.iconvEncode(data, encoding);
		}
	};
	// ../extension-preload/src/apis/isolateContext.ts
	var contexts = /* @__PURE__ */ new Map();
	var createIsolateContext = async (onMessage) => {
		const id = await hostContext.hostFuncs.createIsolateContext();
		contexts.set(id, onMessage);
		return {
			sendMessage: async (message) => {
				if (!contexts.has(id)) throw new Error("Isolate context is destroyed");
				await hostContext.hostFuncs.sendMessageToIsolateContext(id, JSON.stringify(message));
			},
			run: async (code) => {
				if (!contexts.has(id)) throw new Error("Isolate context is destroyed");
				await hostContext.hostFuncs.runInIsolateContext(id, code);
			},
			runFile: async (filePath) => {
				if (!contexts.has(id)) throw new Error("Isolate context is destroyed");
				await hostContext.hostFuncs.runFileInIsolateContext(id, filePath);
			},
			destroy: async () => {
				if (!contexts.has(id)) throw new Error("Isolate context is destroyed");
				contexts.delete(id);
				await hostContext.hostFuncs.destroyIsolateContext(id);
			}
		};
	};
	var onIsolateContextMessage = (contextId, message) => {
		const onMessage = contexts.get(contextId);
		if (!onMessage) return;
		onMessage(JSON.parse(message));
	};
	RegExp(/[\\^$.*+?()[\]{}|]/g.source);
	[...QUALITYS].reverse();
	var VIRTUAL_PROTOCOL = "al-ps-host:";
	// ../extension-preload/src/host/hostActions.ts
	var hostCallActions = (action, data) => {
		const dataStr = JSON.stringify(data);
		checkLength(dataStr, MAX_NATIVE_CALL_DATA_SIZE);
		hostContext.hostCall(hostContext.key, action, dataStr);
	};
	// ../extension-preload/src/apis/logcat.ts
	var sendLog = (type, messages) => {
		hostCallActions("logcat", {
			type,
			timestamp: Date.now(),
			id: hostContext.extension.id,
			name: hostContext.extension.name,
			message: messages.map((m) => typeof m == "string" ? m : m instanceof Error ? m.stack ?? m.message : JSON.stringify(m)).join(" ")
		});
	};
	var logcat = {
		debug(...args) {
			sendLog("debug", args);
		},
		info(...args) {
			sendLog("info", args);
		},
		warn(...args) {
			sendLog("warn", args);
		},
		error(...args) {
			sendLog("error", args);
		}
	};
	// ../extension-preload/src/apis/global.ts
	var timeouts = /* @__PURE__ */ new Map();
	var timeoutId = 0;
	var createTimeout = (type, callback, ms, args) => {
		if (typeof callback !== "function") throw new Error("callback required a function");
		if (typeof ms !== "number") throw new Error("timeout required a number");
		if (timeoutId > 9e10) throw new Error("max timeout");
		const id = timeoutId++;
		timeouts.set(id, {
			callback(...args) {
				callback(...args);
			},
			args,
			type
		});
		return id;
	};
	var set_timeout = (callback, ms = 0, ...args) => {
		ms = Math.max(ms, 0);
		const id = createTimeout(0, callback, ms, args);
		hostContext.set_timeout(id, ms);
		return id;
	};
	var clear_timeout = (id) => {
		if (!timeouts.get(id)) return;
		timeouts.delete(id);
		hostContext.clear_timeout(id);
	};
	var set_interval = (callback, ms = 0, ...args) => {
		ms = Math.max(ms, 0);
		const id = createTimeout(1, callback, ms, args);
		hostContext.set_interval(id, ms);
		return id;
	};
	var clear_interval = (id) => {
		if (!timeouts.get(id)) return;
		timeouts.delete(id);
		hostContext.clear_interval(id);
	};
	var triggerTimeout = (id) => {
		const tagret = timeouts.get(id);
		if (!tagret) return;
		tagret.callback(...tagret.args);
		if (tagret.type == 0) timeouts.delete(id);
	};
	var console$1 = {
		log(...args) {
			logcat.info(...args);
		},
		debug(...args) {
			logcat.debug(...args);
		},
		info(...args) {
			logcat.info(...args);
		},
		warn(...args) {
			logcat.warn(...args);
		},
		error(...args) {
			logcat.error(...args);
		}
	};
	// ../extension-preload/src/apis/resource.ts
	var actions$1;
	var registerResourceAction = (_actions) => {
		actions$1 = _actions;
	};
	var qualityFilter = (qualitys) => {
		return Object.fromEntries(Object.entries(qualitys ?? {}).filter(([quality]) => QUALITYS.includes(quality)).map(([key, data]) => {
			const dataArr = Object.entries(data);
			if (dataArr.length > 20) throw new Error(withErrorReason("quality type data too much", data, `key=${key}; length=${dataArr.length}`));
			for (const [key, value] of dataArr) {
				if (typeof key != "string" || key.length > 64) throw new Error(withErrorReason("quality type key no match", key, `length=${key.length}`));
				if (typeof value == "string") {
					if (value.length > 2048) throw new Error(withErrorReason("quality type value no match", value, `length=${value.length}`));
				} else if (value != null) throw new Error(withErrorReason("quality type value no match", value));
			}
			return [key, data];
		}));
	};
	var substrLength = (str, length = 256) => {
		return str.length > length ? str.substring(0, length) : str;
	};
	/**
	* 获取值的可读类型描述。
	*
	* @param value 需要描述类型的任意值。
	* @returns 统一后的类型字符串，例如 `string`、`number`、`null`、`array`、`object`。
	*/
	var getValueType = (value) => {
		if (value === null) return "null";
		if (Array.isArray(value)) return "array";
		return typeof value;
	};
	/**
	* 将任意值格式化为适合拼接到错误信息中的字符串。
	*
	* @param value 需要输出到错误信息中的值。
	* @param length 输出的最大长度，超出会被截断，默认 256。
	* @returns 适合日志/报错展示的字符串值。
	*
	* 用法：
	* 用于错误信息里输出实际值，例如 `value=xxx`。
	*/
	var formatErrorValue = (value, length = 256) => {
		if (typeof value == "string") return substrLength(value, length);
		if (typeof value == "number" || typeof value == "boolean" || typeof value == "bigint") return String(value);
		if (typeof value == "undefined") return "undefined";
		if (typeof value == "symbol") return String(value);
		if (typeof value == "function") return `[function ${value.name || "anonymous"}]`;
		try {
			return substrLength(JSON.stringify(value), length);
		} catch {
			return Object.prototype.toString.call(value);
		}
	};
	/**
	* 生成统一格式的错误消息，自动追加值的类型、内容以及额外上下文。
	*
	* @param message 错误主信息，描述“为什么错”。
	* @param value 触发错误的原始值，会自动补充 type 和 value。
	* @param extra 可选的附加上下文，例如 index、length、expected 等。
	* @returns 可直接传给 Error 的完整错误文本。
	*
	* 用法：
	* ```
	* throw new Error(withErrorReason('music url is not a valid url', url))
	* throw new Error(withErrorReason('song item is null', item, `index=${index}`))
	* ```
	*/
	var withErrorReason = (message, value, extra) => {
		const reason = `type=${getValueType(value)} value=${formatErrorValue(value)}`;
		return extra ? `${message}: ${extra}; ${reason}` : `${message}: ${reason}`;
	};
	var toSafeString = (value, name, length = 256) => {
		switch (typeof value) {
			case "string": return substrLength(value, length);
			case "number":
			case "boolean":
			case "bigint": return substrLength(String(value), length);
			default: throw new Error(withErrorReason(`${name} is not a string`, value));
		}
	};
	var getRequiredString = (value, name, length = 256) => {
		if (value == null) throw new Error(withErrorReason(`${name} is null`, value));
		const str = toSafeString(value, name, length);
		if (!str.trim()) throw new Error(withErrorReason(`${name} is empty`, value));
		return str;
	};
	var getOptionalString = (value, length = 256) => {
		if (value == null) return void 0;
		return toSafeString(value, "value", length);
	};
	var getOptionalStringOrNull = (value, length = 256) => {
		if (value === null) return null;
		if (value == null) return void 0;
		return toSafeString(value, "value", length);
	};
	var getOptionalInt = (value, min = 0) => {
		if (value == null) return void 0;
		if (typeof value != "number" || !Number.isFinite(value) || value < min) return void 0;
		return Math.trunc(value);
	};
	var verifyArray = (list, name, verifyItem) => {
		if (!Array.isArray(list)) throw new Error(withErrorReason(`${name} result is not an array`, list));
		for (let i = list.length - 1; i >= 0; i--) try {
			verifyItem(list[i], i);
		} catch (e) {
			console$1.warn(`verify ${name} array item error`, e.message);
			list.splice(i, 1);
		}
		return list;
	};
	var verifyStringArray = (arr, name) => {
		if (!Array.isArray(arr)) throw new Error(withErrorReason(`${name} result is not an array`, arr));
		return arr.filter((s) => {
			if (typeof s !== "string") throw new Error(withErrorReason(`${name} result is not a string`, s));
			return !!s.trim();
		}).map((s) => substrLength(String(s)));
	};
	var verifyOnlineMusicArray = (list, name, source) => {
		if (!Array.isArray(list)) throw new Error(withErrorReason(`${name} result is not an array`, list));
		for (let i = list.length - 1; i >= 0; i--) {
			const musicInfo = list[i];
			try {
				if (!musicInfo) throw new Error(withErrorReason(`${name} result contains null item`, musicInfo, `index=${i}`));
				const id = getRequiredString(musicInfo.id, `${name} result.id`);
				const _name = getRequiredString(musicInfo.name, `${name} result.name`);
				const singer = getOptionalString(musicInfo.singer) ?? "";
				let interval;
				if (musicInfo.interval && typeof musicInfo.interval == "string" && musicInfo.interval.includes(":")) interval = substrLength(musicInfo.interval);
				else interval = null;
				if (!musicInfo.meta) throw new Error(withErrorReason(`${name} result.meta is null`, musicInfo.meta, `index=${i}`));
				const meta = { ...musicInfo.meta };
				meta.albumName = getOptionalString(meta.albumName) ?? "";
				meta.createTime = 0;
				meta.posTime = 0;
				meta.updateTime = 0;
				meta.musicId = getOptionalString(meta.musicId) ?? "";
				meta.picUrl = getOptionalStringOrNull(meta.picUrl, 2048);
				if (typeof meta.year != "number" || meta.year > 1e7 || meta.year < 1) delete meta.year;
				else meta.year = Math.trunc(meta.year);
				if (!meta.qualitys) throw new Error(withErrorReason(`${name} result.meta.qualitys is null`, meta.qualitys, `index=${i}`));
				meta.qualitys = qualityFilter(meta.qualitys);
				if (meta.filePath != null) meta.filePath = substrLength(String(meta.filePath), 2048);
				if (meta.bitrateLabel != null) meta.bitrateLabel = substrLength(String(meta.bitrateLabel), 50);
				if (meta.sizeStr != null) meta.sizeStr = substrLength(String(meta.sizeStr), 50);
				if (meta.ext != null) meta.ext = substrLength(String(meta.ext), 50);
				meta.source = source;
				list[i] = {
					id,
					name: _name,
					singer,
					interval,
					isLocal: false,
					meta
				};
			} catch (e) {
				console$1.warn(`verify ${name} array item error`, e.message);
				list.splice(i, 1);
			}
		}
		return list;
	};
	var verifyListCommonResult = (result, name) => {
		if (!result) throw new Error(withErrorReason(`${name} result is null`, result));
		if (!Array.isArray(result.list)) throw new Error(withErrorReason(`${name} result.list is not an array`, result.list));
		if (typeof result.total != "number") throw new Error(withErrorReason(`${name} result.total is not a number`, result.total));
		if (typeof result.page != "number") throw new Error(withErrorReason(`${name} result.page is not a number`, result.page));
		if (typeof result.limit != "number") throw new Error(withErrorReason(`${name} result.limit is not a number`, result.limit));
		return result;
	};
	var urlRxp = /^(?:(?:https?|file):\/\/\S+|(?:\.{0,2})\/(?!\/)\S*)$/;
	var proxyUrlRxp = new RegExp(`^${VIRTUAL_PROTOCOL}`);
	var verifyUrl = (url, name) => {
		if (typeof url != "string") throw new Error(withErrorReason(`${name} url result is not a string`, url));
		if (url.length > 2048) throw new Error(withErrorReason(`${name} url is too long`, url, `length=${url.length}`));
		if (!urlRxp.test(url) && !proxyUrlRxp.test(url)) throw new Error(withErrorReason(`${name} url is not a valid url`, url));
	};
	var verifyQuality = (quality) => {
		if (typeof quality != "string") throw new Error(withErrorReason("quality is not a string", quality));
		if (!QUALITYS.includes(quality)) throw new Error(withErrorReason("quality is not a valid quality", quality, `expected one of ${QUALITYS.join(", ")}`));
	};
	var verifyTipSearchAction = (result) => {
		return verifyStringArray(result, "tip search");
	};
	var verifyHotSearchAction = (result) => {
		if (!Array.isArray(result)) throw new Error(withErrorReason("hot search result is not an array", result));
		return result.filter((s) => s != null).map((s) => String(s));
	};
	var verifyMusicSearchAction = (result, source) => {
		verifyListCommonResult(result, "music search");
		verifyOnlineMusicArray(result.list, "music search", source);
		return result;
	};
	var verifyMusicPicAction = (result) => {
		if (Array.isArray(result)) for (const url of result) verifyUrl(url, "music pic");
		else verifyUrl(result, "music pic");
		return result;
	};
	var verifyMusicUrlAction = (result) => {
		verifyUrl(result.url, "music");
		verifyQuality(result.quality);
		return result;
	};
	var verifyLyricInfo = (result, name) => {
		if (!result) throw new Error(withErrorReason(`${name} result is null`, result));
		const lyric = getRequiredString(result.lyric, `${name} lyric`, 1048576);
		const lyricName = getOptionalString(result.name) ?? "";
		const singer = getOptionalString(result.singer) ?? "";
		let interval;
		if (!result.interval || typeof result.interval != "string" || !result.interval.includes(":")) interval = null;
		else interval = substrLength(result.interval, 32);
		const tlyric = getOptionalStringOrNull(result.tlyric, 1048576);
		const rlyric = getOptionalStringOrNull(result.rlyric, 1048576);
		const awlyric = getOptionalStringOrNull(result.awlyric, 1048576);
		let rawlrcInfo;
		if (result.rawlrcInfo != null) {
			if (typeof result.rawlrcInfo == "object") {
				const rawLyric = getOptionalString(result.rawlrcInfo.lyric, 1048576);
				if (rawLyric) rawlrcInfo = {
					lyric: rawLyric,
					tlyric: getOptionalStringOrNull(result.rawlrcInfo.tlyric, 1048576),
					rlyric: getOptionalStringOrNull(result.rawlrcInfo.rlyric, 1048576),
					awlyric: getOptionalStringOrNull(result.rawlrcInfo.awlyric, 1048576)
				};
			}
		}
		return {
			lyric,
			tlyric,
			rlyric,
			awlyric,
			name: lyricName,
			singer,
			interval,
			rawlrcInfo
		};
	};
	var verifyLyricSearchAction = (result) => {
		verifyArray(result, "lyric search", (item, index) => {
			if (!item) throw new Error(withErrorReason("lyric search item is null", item, `index=${index}`));
			const id = getRequiredString(item.id, "lyric search item id");
			const name = getRequiredString(item.name, "lyric search item name");
			const artist = getOptionalString(item.artist);
			let interval;
			if (item.interval != null) {
				if (typeof item.interval == "number" && Number.isFinite(item.interval) && item.interval >= 0) interval = Math.trunc(item.interval);
			}
			let lyric;
			if (item.lyric) try {
				lyric = verifyLyricInfo(item.lyric, "lyric search item lyric");
			} catch (e) {
				console$1.warn("verify lyric search item lyric error", e.message);
				lyric = void 0;
			}
			result[index] = {
				id,
				name,
				artist,
				interval,
				lyric
			};
		});
		return result;
	};
	var verifyLyricAction = (result) => {
		return verifyLyricInfo(result, "lyric");
	};
	var verifySonglistItemArray = (list, name) => {
		return verifyArray(list, name, (item, index) => {
			if (!item) throw new Error(withErrorReason(`${name} item is null`, item, `index=${index}`));
			list[index] = {
				id: getRequiredString(item.id, `${name} item id`),
				name: getRequiredString(item.name, `${name} item name`),
				author: getOptionalString(item.author),
				img: getOptionalString(item.img, 2048),
				play_count: getOptionalString(item.play_count, 64),
				time: getOptionalString(item.time, 64),
				total: getOptionalInt(item.total),
				desc: getOptionalStringOrNull(item.desc, 4096) ?? null
			};
		});
	};
	var verifyTagItemArray = (list, name) => {
		return verifyArray(list, name, (item, index) => {
			if (!item) throw new Error(withErrorReason(`${name} item is null`, item, `index=${index}`));
			list[index] = {
				id: getRequiredString(item.id, `${name} item id`),
				name: getRequiredString(item.name, `${name} item name`)
			};
		});
	};
	var verifyTagGroupItemArray = (list, name) => {
		return verifyArray(list, name, (item, index) => {
			if (!item) throw new Error(withErrorReason(`${name} item is null`, item, `index=${index}`));
			list[index] = {
				name: getRequiredString(item.name, `${name} item name`),
				list: verifyTagItemArray(item.list, `${name} item list`)
			};
		});
	};
	var verifyTopSongsItemArray = (list, name) => {
		return verifyArray(list, name, (item, index) => {
			if (!item) throw new Error(withErrorReason(`${name} item is null`, item, `index=${index}`));
			list[index] = {
				id: getRequiredString(item.id, `${name} item id`),
				name: getRequiredString(item.name, `${name} item name`),
				pic: getOptionalString(item.pic, 2048)
			};
		});
	};
	var verifySonglistSearchAction = (result) => {
		verifyListCommonResult(result, "songlist search");
		verifySonglistItemArray(result.list, "songlist search");
		return result;
	};
	var verifySonglistSortsAction = (result) => {
		verifyTagItemArray(result, "songlist sorts");
		return result;
	};
	var verifySonglistTagsAction = (result) => {
		if (!result) throw new Error(withErrorReason("songlist tags result is null", result));
		return {
			tags: verifyTagGroupItemArray(Array.isArray(result.tags) ? result.tags : [], "songlist tags"),
			hotTags: verifyTagItemArray(Array.isArray(result.hotTags) ? result.hotTags : [], "songlist hot tags")
		};
	};
	var verifySonglistAction = (result) => {
		verifyListCommonResult(result, "songlist");
		verifySonglistItemArray(result.list, "songlist");
		return result;
	};
	var verifySonglistDetailInfo = (info, name) => {
		if (!info) throw new Error(withErrorReason(`${name} is null`, info));
		return {
			name: getRequiredString(info.name, `${name} name`),
			img: getOptionalString(info.img, 2048),
			desc: getOptionalString(info.desc, 4096),
			author: getOptionalString(info.author),
			play_count: getOptionalString(info.play_count, 64),
			date: getOptionalString(info.date, 64)
		};
	};
	var verifySonglistDetailAction = (result, source) => {
		verifyListCommonResult(result, "songlist detail");
		const list = verifyOnlineMusicArray(result.list, "songlist detail", source);
		const info = verifySonglistDetailInfo(result.info, "songlist detail info");
		return {
			total: result.total,
			page: result.page,
			limit: result.limit,
			list,
			info
		};
	};
	var verifyTopSongsAction = (result) => {
		return verifyTopSongsItemArray(result, "topSongs");
	};
	var verifyTopSongsDateAction = (result, source) => {
		verifyTagItemArray(result, "topSongs date");
		return result;
	};
	var verifyTopSongsDetailInfo = (info, name) => {
		if (!info) throw new Error(withErrorReason(`${name} is null`, info));
		return {
			name: getRequiredString(info.name, `${name} name`),
			pic: getOptionalString(info.pic, 2048),
			desc: getOptionalString(info.desc, 4096),
			date: getOptionalString(info.date, 64)
		};
	};
	var verifyTopSongsDetailAction = (result, source) => {
		verifyListCommonResult(result, "topSongs detail");
		const list = verifyOnlineMusicArray(result.list, "topSongs detail", source);
		const info = verifyTopSongsDetailInfo(result.info, "topSongs detail info");
		return {
			total: result.total,
			page: result.page,
			limit: result.limit,
			list,
			info
		};
	};
	var verifyMusicCommentArray = (list, name, depth = 0) => {
		return verifyArray(list, name, (item, index) => {
			if (!item) throw new Error(withErrorReason(`${name} item is null`, item, `index=${index}`));
			const id = getRequiredString(item.id, `${name} item id`);
			const userId = getOptionalString(item.userId);
			const userName = getOptionalString(item.userName) || "";
			const text = getRequiredString(item.text, `${name} item text`, 10240);
			const location = getOptionalString(item.location, 512);
			const time = getOptionalInt(item.time, 0);
			let avatar;
			if (item.avatar != null) {
				const avatarValue = getOptionalString(item.avatar, 2048);
				if (avatarValue) try {
					verifyUrl(avatarValue, `${name} item avatar`);
					avatar = avatarValue;
				} catch (e) {
					console$1.warn("verify avatar url error", e.message);
				}
			}
			let images;
			if (item.images != null && Array.isArray(item.images)) {
				const imageList = item.images.map((img) => getOptionalString(img, 2048)).filter((img) => {
					if (!img) return false;
					try {
						verifyUrl(img, `${name} item image`);
						return true;
					} catch (e) {
						console$1.warn("verify image url error", e.message);
						return false;
					}
				});
				if (imageList.length) images = imageList;
			}
			const likedCount = getOptionalInt(item.likedCount);
			const replyTotal = getOptionalInt(item.replyTotal);
			let skipPage;
			if (item.skipPage != null && typeof item.skipPage == "boolean") skipPage = item.skipPage;
			let replySkipPage;
			if (item.replySkipPage != null && typeof item.replySkipPage == "boolean") replySkipPage = item.replySkipPage;
			let reply;
			if (item.reply != null && Array.isArray(item.reply) && depth < 5) {
				const replyList = verifyMusicCommentArray(item.reply, `${name} item reply`, depth + 1);
				if (replyList.length) reply = replyList;
			}
			list[index] = {
				id,
				userId,
				userName,
				text,
				time,
				images,
				location,
				avatar,
				likedCount,
				skipPage,
				replyTotal,
				reply,
				replySkipPage
			};
		});
	};
	var verifyMusicCommentAction = (result) => {
		verifyListCommonResult(result, "music comment");
		verifyMusicCommentArray(result.list, "music comment");
		return result;
	};
	var actionHandles$1 = {
		async tipSearch(params) {
			return verifyTipSearchAction(await actions$1.tipSearch(params));
		},
		async hotSearch(params) {
			return verifyHotSearchAction(await actions$1.hotSearch(params));
		},
		async musicSearch(params) {
			return verifyMusicSearchAction(await actions$1.musicSearch(params), params.source);
		},
		async musicPic(params) {
			return verifyMusicPicAction(await actions$1.musicPic(params));
		},
		async musicUrl(params) {
			return verifyMusicUrlAction(await actions$1.musicUrl(params));
		},
		async musicLyric(params) {
			return verifyLyricAction(await actions$1.musicLyric(params));
		},
		async musicPicSearch(params) {
			return verifyMusicPicAction(await actions$1.musicPicSearch(params));
		},
		async lyricSearch(params) {
			return verifyLyricSearchAction(await actions$1.lyricSearch(params));
		},
		async lyricDetail(params) {
			return verifyLyricAction(await actions$1.lyricDetail(params));
		},
		async songlistSearch(params) {
			return verifySonglistSearchAction(await actions$1.songlistSearch(params));
		},
		async songlistSorts(params) {
			return verifySonglistSortsAction(await actions$1.songlistSorts(params));
		},
		async songlistTags(params) {
			return verifySonglistTagsAction(await actions$1.songlistTags(params));
		},
		async songlist(params) {
			return verifySonglistAction(await actions$1.songlist(params));
		},
		async songlistDetail(params) {
			return verifySonglistDetailAction(await actions$1.songlistDetail(params), params.source);
		},
		async topSongs(params) {
			return verifyTopSongsAction(await actions$1.topSongs(params));
		},
		async topSongsDate(params) {
			return verifyTopSongsDateAction(await actions$1.topSongsDate(params), params.source);
		},
		async topSongsDetail(params) {
			return verifyTopSongsDetailAction(await actions$1.topSongsDetail(params), params.source);
		},
		async musicComment(params) {
			return verifyMusicCommentAction(await actions$1.musicComment(params));
		}
	};
	var onResourceAction = async (action, params) => {
		if (!actions$1) throw new Error(withErrorReason("resource action not registered", actions$1, `action: ${action}`));
		if (!actions$1[action]) throw new Error(withErrorReason(`resource action ${String(action)} not registered`, actions$1[action]));
		return actionHandles$1[action](params);
	};
	// ../extension-preload/src/apis/listProvider.ts
	var actions;
	var registerListProviderAction = (_actions) => {
		actions = _actions;
	};
	var verifyMusicIdArray = (ids) => {
		if (!Array.isArray(ids)) throw new Error("ids is not an array");
		for (const id of ids) {
			if (typeof id !== "string") throw new Error("id is not a string");
			if (!id) throw new Error("id is empty");
			if (id.length > 128) throw new Error("id is too long");
		}
		return ids;
	};
	var actionHandles = {
		createList: async (params) => {
			await actions.createList(params);
		},
		deleteList: async (params) => {
			await actions.deleteList(params);
		},
		updateList: async (params) => {
			await actions.updateList(params);
		},
		sortListMusics: async (params) => {
			return verifyMusicIdArray(await actions.sortListMusics(params));
		},
		removeListMusics: async (params) => {
			return actions.removeListMusics(params);
		},
		getListMusicIds: async (params) => {
			return verifyMusicIdArray(await actions.getListMusicIds(params));
		},
		getMusicInfoByIds: async (params) => {
			const source = params.source;
			const result = await actions.getMusicInfoByIds(params);
			return {
				musics: verifyOnlineMusicArray(result.musics, "music info", source),
				waitingParseMetadata: result.waitingParseMetadata === true
			};
		},
		parseMusicInfoMetadata: async (params) => {
			return verifyOnlineMusicArray([params.data], "parse music metadata", params.source)[0] || null;
		}
	};
	var onListProviderAction = async (action, params) => {
		if (!actions) throw new Error("list provider action not registered");
		if (!actions[action]) throw new Error(`list provider action ${action} not registered`);
		return actionHandles[action](params);
	};
	// ../extension-preload/src/apis/musicUtils.ts
	var musicUtils = {
		async createProxyUrl(url, options, enabledCache) {
			return hostContext.hostFuncs.createProxyUrl(url, options, enabledCache);
		},
		async writeProxyCache(fileName, data) {
			return hostContext.hostFuncs.writeProxyCache(fileName, data);
		}
	};
	// ../extension-preload/src/apis/request.ts
	var requestQueue = /* @__PURE__ */ new Map();
	var request = async (url, { signal, ...options } = {}) => {
		if ("requestKey" in options) delete options.requestKey;
		if (signal) {
			const requestKey = generateId$1();
			return new Promise((resolve, reject) => {
				requestQueue.set(requestKey, reject);
				signal.once("abort", () => {
					if (!requestQueue.get(requestKey)) return;
					requestQueue.delete(requestKey);
					hostContext.hostFuncs.cancelRequest(requestKey);
				});
				hostContext.hostFuncs.request(url, {
					...options,
					requestKey
				}).then(resolve).catch(reject).finally(() => {
					requestQueue.delete(requestKey);
				});
			});
		}
		return hostContext.hostFuncs.request(url, options);
	};
	// ../extension-preload/src/apis/storage.ts
	var storage = {
		async writeFile(path, content) {
			if (typeof path != "string") throw new Error("path required a string");
			if (typeof content != "string" && !(content instanceof Uint8Array)) throw new Error("content required a string or Uint8Array");
			await hostContext.hostFuncs.writeFile(path, content);
		},
		async readFile(path, encoding) {
			if (typeof path != "string") throw new Error("path required a string");
			return hostContext.hostFuncs.readFile(path, encoding);
		},
		async removeFile(path) {
			if (typeof path != "string") throw new Error("path required a string");
			await hostContext.hostFuncs.removeFile(path);
		},
		async fileExists(path) {
			if (typeof path != "string") throw new Error("path required a string");
			return hostContext.hostFuncs.fileExists(path);
		},
		async listFiles(path = "") {
			if (typeof path != "string") throw new Error("path required a string");
			return hostContext.hostFuncs.listFiles(path);
		},
		async statFile(path) {
			if (typeof path != "string") throw new Error("path required a string");
			return hostContext.hostFuncs.statFile(path);
		}
	};
	// ../extension-preload/src/apis/zlib.ts
	var zlib = {
		async deflate(data, encoding, options) {
			return hostContext.hostFuncs.deflate(data, encoding, options);
		},
		async inflate(data, encoding, options) {
			return hostContext.hostFuncs.inflate(data, encoding, options);
		},
		async gzip(data, encoding, options) {
			return hostContext.hostFuncs.gzip(data, encoding, options);
		},
		async gunzip(data, encoding, options) {
			return hostContext.hostFuncs.gunzip(data, encoding, options);
		}
	};
	// ../extension-preload/src/apis/exposeAPI.ts
	var getAPI = () => {
		const extensionAPI = {
			/** 环境相关 */
			env,
			/** 应用相关 */
			app,
			logcat,
			storage,
			configuration,
			musicUtils,
			registerResourceAction,
			registerListProviderAction,
			command,
			constants,
			utils: {
				dataConverter,
				crypto,
				iconv,
				zlib
			},
			t(key, data) {
				return translate(key, data);
			}
		};
		for (const grant of hostContext.extension.grant) switch (grant) {
			case "internet":
				extensionAPI.request = request;
				break;
			case "player": break;
			case "music_list": break;
			case "isolate_context": extensionAPI.utils.createIsolateContext = createIsolateContext;
		}
		return extensionAPI;
	};
	// ../extension-preload/src/event/Event.ts
	var Event = class {
		listeners;
		constructor() {
			this.listeners = /* @__PURE__ */ new Map();
		}
		on(eventName, listener) {
			let targetListeners = this.listeners.get(eventName);
			if (!targetListeners) this.listeners.set(eventName, targetListeners = []);
			targetListeners.push(listener);
			return () => {
				this.off(eventName, listener);
			};
		}
		once(eventName, listener) {
			const onceListener = (...args) => {
				this.off(eventName, onceListener);
				listener(...args);
			};
			this.on(eventName, onceListener);
			return () => {
				this.off(eventName, onceListener);
			};
		}
		off(eventName, listener) {
			const targetListeners = this.listeners.get(eventName);
			if (!targetListeners) return;
			const index = targetListeners.indexOf(listener);
			if (index < 0) return;
			targetListeners.splice(index, 1);
		}
		emit(eventName, ...args) {
			Promise.resolve().then(() => {
				const targetListeners = this.listeners.get(eventName);
				if (!targetListeners) return;
				for (const listener of Array.from(targetListeners)) listener(...args);
			});
		}
		offAll(eventName) {
			if (!this.listeners.get(eventName)) return;
			this.listeners.delete(eventName);
		}
		z_(p) {}
	};
	// ../extension-preload/src/event/AbortController.ts
	var SECRET = Symbol("AbortControllerSecret");
	var AbortSignal = class extends Event {
		_aborted;
		_onabort;
		constructor(secret) {
			if (secret !== SECRET) throw new TypeError("Illegal constructor.");
			super();
			this._aborted = false;
		}
		get onabort() {
			return this._onabort;
		}
		set onabort(callback) {
			const existing = this._onabort;
			if (existing) this.off("abort", existing);
			if (callback) {
				this._onabort = callback;
				this.on("abort", callback);
			}
		}
		get aborted() {
			return this._aborted;
		}
	};
	var AbortController = class {
		_signal;
		constructor() {
			this._signal = new AbortSignal(SECRET);
		}
		get signal() {
			return this._signal;
		}
		abort() {
			const signal = this.signal;
			if (!signal.aborted) {
				signal._aborted = true;
				signal.emit("abort");
			}
		}
	};
	// ../extension-preload/src/freezeEnv.js
	var freezeEnv = (extensionAPI) => {
		const freezeObject = (obj) => {
			if (typeof obj != "object") return;
			Object.freeze(obj);
			for (const subObj of Object.values(obj)) freezeObject(subObj);
		};
		freezeObject(extensionAPI);
		const _toString = Function.prototype.toString;
		Function.prototype.toString = function() {
			const desc = Object.getOwnPropertyDescriptor(this, "name");
			if (!desc || desc.configurable) return _toString.call(this);
			return `function ${this.name || ""}() { [native code] }`;
		};
		globalThis.eval = function() {
			throw new Error("eval is not available");
		};
		globalThis.Function = function() {
			throw new Error("Function is not available");
		};
		const excludes = [
			Function.prototype.toString,
			Function.prototype.toLocaleString,
			Object.prototype.toString
		];
		const freezeObjectProperty = (obj, freezedObj = /* @__PURE__ */ new Set()) => {
			if (obj == null) return;
			switch (typeof obj) {
				case "object":
				case "function":
					if (freezedObj.has(obj)) return;
					freezedObj.add(obj);
					for (const [name, { ...config }] of Object.entries(Object.getOwnPropertyDescriptors(obj))) {
						if (!excludes.includes(config.value)) {
							config.writable &&= false;
							config.configurable &&= false;
							Object.defineProperty(obj, name, config);
						}
						freezeObjectProperty(config.value, freezedObj);
					}
			}
		};
		freezeObjectProperty(globalThis);
	};
	// ../extension-preload/src/host/index.ts
	var initHost = (key, env, extension, hostFuncs) => {
		initState(key, env, extension, hostFuncs);
	};
	// ../../../node_modules/.pnpm/message2call@2.0.3/node_modules/message2call/dist/message2call.js
	var CALL_TYPES;
	(function(CALL_TYPES) {
		CALL_TYPES[CALL_TYPES["REQUEST"] = 0] = "REQUEST";
		CALL_TYPES[CALL_TYPES["RESPONSE"] = 1] = "RESPONSE";
		CALL_TYPES[CALL_TYPES["CALLBACK_REQUEST"] = 2] = "CALLBACK_REQUEST";
		CALL_TYPES[CALL_TYPES["CALLBACK_RESPONSE"] = 3] = "CALLBACK_RESPONSE";
	})(CALL_TYPES || (CALL_TYPES = {}));
	var nextTick = typeof setImmediate == "function" ? setImmediate : typeof queueMicrotask == "function" ? queueMicrotask : (callback) => {
		Promise.resolve().then(callback);
	};
	var generateId = () => Math.random().toString(36).slice(2);
	var proxyCallbacks = /* @__PURE__ */ new Map();
	var Callback = class {
		sendResponse;
		isSendErrorStack;
		constructor(options, sendResponse) {
			this.sendResponse = sendResponse;
			this.isSendErrorStack = options.isSendErrorStack ?? false;
		}
		async handleCallbackRequest(callbackName, args) {
			const handler = proxyCallbacks.get(callbackName);
			if (!handler) {
				this.sendResponse([
					CALL_TYPES.CALLBACK_RESPONSE,
					callbackName,
					{ message: `${callbackName} is released` }
				]);
				return;
			}
			let result;
			try {
				result = await handler(...args);
			} catch (err) {
				this.sendResponse([
					CALL_TYPES.CALLBACK_RESPONSE,
					callbackName,
					{
						message: err.message,
						stack: this.isSendErrorStack ? err.stack : void 0
					}
				]);
				return;
			}
			this.sendResponse([
				CALL_TYPES.CALLBACK_RESPONSE,
				callbackName,
				null,
				result
			]);
		}
	};
	var Local = class {
		events;
		exposeObj;
		sendResponse;
		timeout;
		onCallBeforeParams;
		isSendErrorStack;
		constructor({ exposeObj, events, timeout, onCallBeforeParams, isSendErrorStack }, sendResponse) {
			this.exposeObj = exposeObj;
			this.events = events;
			this.timeout = timeout;
			this.onCallBeforeParams = onCallBeforeParams;
			this.isSendErrorStack = isSendErrorStack;
			this.sendResponse = sendResponse;
		}
		async handleCallbackData(callbackName, timeout, args) {
			return new Promise((resolve, reject) => {
				const handler = ((err, data) => {
					if (handler.timeout) clearTimeout(handler.timeout);
					this.events.delete(callbackName);
					if (err == null) resolve(data);
					else {
						const error = new Error(err.message);
						error.stack = err.stack;
						reject(error);
					}
				});
				this.events.set(callbackName, handler);
				if (timeout) handler.timeout = setTimeout(() => {
					handler.timeout = null;
					handler({ message: "call remote timeout" });
				}, timeout);
				this.sendResponse([
					CALL_TYPES.CALLBACK_REQUEST,
					callbackName,
					args
				]);
			});
		}
		async handleRequest(eventName, path, args, callbacks) {
			let obj = this.exposeObj;
			const name = path.pop();
			for (const _name of path) {
				obj = obj[_name];
				if (obj === void 0) {
					this.sendResponse([
						CALL_TYPES.RESPONSE,
						eventName,
						{ message: `${_name} is not defined` }
					]);
					return;
				}
			}
			if (typeof obj[name] == "function") {
				let result;
				if (callbacks.length) for (const index of callbacks) {
					const context = this;
					const name = args[index];
					args.splice(index, 1, async function(...args) {
						return context.handleCallbackData(name, context.timeout, args);
					});
				}
				try {
					if (this.onCallBeforeParams) args = this.onCallBeforeParams(args);
					result = await obj[name].apply(obj, args);
				} catch (err) {
					this.sendResponse([
						CALL_TYPES.RESPONSE,
						eventName,
						{
							message: err.message,
							stack: this.isSendErrorStack ? err.stack : void 0
						}
					]);
					return;
				}
				this.sendResponse([
					CALL_TYPES.RESPONSE,
					eventName,
					null,
					result
				]);
			} else if (obj[name] === void 0) this.sendResponse([
				CALL_TYPES.RESPONSE,
				eventName,
				{ message: `${name} is not defined` }
			]);
			else this.sendResponse([
				CALL_TYPES.RESPONSE,
				eventName,
				null,
				obj[name]
			]);
		}
	};
	var Remote = class {
		events;
		remoteGroups;
		sendRequest;
		onError;
		timeout;
		constructor(options, sendRequest) {
			this.remoteGroups = /* @__PURE__ */ new Map();
			this.events = options.events;
			this.timeout = options.timeout;
			this.onError = options.onError;
			this.sendRequest = sendRequest;
		}
		handleGroupNextTask(groupName, error) {
			nextTick(() => {
				const group = this.remoteGroups.get(groupName);
				group.handling = false;
				if (group.queue.length) {
					if (error == null) group.queue.shift()[0]();
					else group.queue.shift()[1](error);
				}
			});
		}
		async waitQueue(group, groupName, pathname) {
			if (group.handling) await new Promise((resolve, reject) => {
				group.queue.push([resolve, (error) => {
					reject(error);
					this.onError?.(error, pathname, groupName);
					this.handleGroupNextTask(groupName, error);
				}]);
			});
			group.handling = true;
		}
		async handleData(groupName, pathname, timeout, args) {
			const eventName = `${pathname.join(".")}_${generateId()}`;
			return new Promise((resolve, reject) => {
				const handler = ((err, data) => {
					if (handler.timeout) clearTimeout(handler.timeout);
					this.events.delete(eventName);
					if (err == null) resolve(data);
					else {
						const error = new Error(err.message);
						error.stack = err.stack;
						this.onError?.(error, pathname, groupName);
						reject(error);
					}
				});
				const callbacks = [];
				args = args.map((arg, index) => {
					if (typeof arg === "function") {
						if (!arg.__msg2call_cbname__) throw new Error("callback is not a proxy callback");
						callbacks.push(index);
						return arg.__msg2call_cbname__;
					}
					return arg;
				});
				this.events.set(eventName, handler);
				if (timeout) handler.timeout = setTimeout(() => {
					handler.timeout = null;
					handler({ message: "call remote timeout" });
				}, timeout);
				this.sendRequest([
					CALL_TYPES.REQUEST,
					eventName,
					pathname,
					args,
					callbacks
				]);
			});
		}
		async getData(groupName, pathname, args) {
			let { timeout } = this;
			let isQueue = false;
			if (groupName != null) {
				let group = this.remoteGroups.get(groupName);
				if (group.options.timeout != null) timeout = group.options.timeout;
				if (group.options.queue) {
					isQueue = true;
					await this.waitQueue(group, groupName, pathname);
				}
			}
			let promise = this.handleData(groupName, pathname, timeout, args);
			if (isQueue) promise = promise.then((data) => {
				this.handleGroupNextTask(groupName);
				return data;
			}).catch((error) => {
				this.handleGroupNextTask(groupName, error);
				throw error;
			});
			return promise;
		}
		createProxy(context, groupName, path = []) {
			return new Proxy(function() {}, {
				get: (_target, prop, receiver) => {
					let propName = prop.toString();
					if (prop == "then" && path.length) {
						const r = context.getData(groupName, path, []);
						return r.then.bind(r);
					}
					return context.createProxy(context, groupName, [...path, propName]);
				},
				apply: async (target, thisArg, argumentsList) => context.getData(groupName, path, argumentsList)
			});
		}
		/**
		* create remote proxy object of group calls
		*/
		createRemoteGroup(groupName, options = {}) {
			this.remoteGroups.set(groupName, {
				handling: false,
				queue: [],
				options
			});
			return this.createProxy(this, groupName);
		}
	};
	var createMessage2Call = (options) => {
		const events = /* @__PURE__ */ new Map();
		const timeout = options.timeout ?? 12e4;
		const isSendErrorStack = options.isSendErrorStack ?? false;
		const remote = new Remote({
			events,
			timeout,
			onError: options.onError
		}, (message) => {
			options.sendMessage(message);
		});
		const callback = new Callback(options, (message) => {
			options.sendMessage(message);
		});
		const local = new Local({
			events,
			timeout,
			isSendErrorStack,
			onCallBeforeParams: options.onCallBeforeParams,
			exposeObj: options.exposeObj
		}, (message) => {
			options.sendMessage(message);
		});
		const handleResponse = async (name, err, data) => {
			const handler = events.get(name);
			if (typeof handler == "function") handler(err, data);
		};
		const message = (message) => {
			if (!Array.isArray(message)) throw new Error("message is not array");
			const _message = message;
			switch (_message[0]) {
				case CALL_TYPES.REQUEST:
					local.handleRequest(_message[1], _message[2], _message[3], _message[4]);
					break;
				case CALL_TYPES.CALLBACK_REQUEST:
					callback.handleCallbackRequest(_message[1], _message[2]);
					break;
				case CALL_TYPES.RESPONSE:
				case CALL_TYPES.CALLBACK_RESPONSE: handleResponse(_message[1], _message[2], _message[3]);
			}
		};
		const destroy = () => {
			for (const handler of events.values()) handler({ message: "destroy" });
		};
		return {
			/**
			* remote proxy object
			*/
			remote: remote.createProxy(remote, null),
			/**
			* create remote proxy object of group calls
			*/
			createRemoteGroup: remote.createRemoteGroup.bind(remote),
			/**
			* on message function
			*/
			message,
			/**
			* destroy
			*/
			destroy
		};
	};
	var msg2call = createMessage2Call({
		exposeObj: {
			updateLocale(locale) {
				hostContext.locale = locale;
				localeEvent.emit(locale);
			},
			updateI18nMessage(message) {
				setMessage(message);
			},
			musicListAction(action) {
				musicListActionEvent.emit(action);
			},
			playerEvent(event) {
				playerEvent.emit(event);
			},
			playListAction(action) {
				playListActionEvent.emit(action);
			},
			playHistoryListAction(action) {
				playHistoryListActionEvent.emit(action);
			},
			configurationChanged(keys, config) {
				configurationEvent.emit(keys, config);
			},
			async resourceAction(action, params) {
				return onResourceAction(action, params);
			},
			async listProviderAction(action, params) {
				return onListProviderAction(action, params);
			},
			isolateContextMessage(id, message) {
				onIsolateContextMessage(id, message);
			},
			async executeCommand(commandName, args) {
				return executeCommand(commandName, args);
			}
		},
		isSendErrorStack: true,
		timeout: 0,
		sendMessage(data) {
			hostContext.hostCall(hostContext.key, "message", data);
		}
	});
	var handleHostCall = (key, action, data) => {
		if (key != hostContext.key) throw new Error("preload call illegal");
		if (action == "message") {
			msg2call.message(data);
			return;
		}
		data == null ? handleHostCallActions(action) : handleHostCallActions(action, JSON.parse(data));
	};
	var handleHostCallActions = (action, data) => {
		switch (action) {
			case "trigger_timeout": triggerTimeout(data);
		}
	};
	// ../extension-preload/src/index.ts
	globalThis.env_setup = (key, extension, env) => {
		delete globalThis.env_setup;
		initHost(key, env, extension, msg2call.remote);
		const extensionAPI = getAPI();
		globalThis.require = (moduleName) => {
			if (typeof moduleName !== "string") throw new Error("Module name requires a string");
			if (moduleName != "any-listen") throw new Error(`Can't find the module: ${moduleName}`);
			return extensionAPI;
		};
		globalThis.setTimeout = set_timeout;
		globalThis.clearTimeout = clear_timeout;
		globalThis.setInterval = set_interval;
		globalThis.clearInterval = clear_interval;
		globalThis.AbortController = AbortController;
		delete globalThis.console;
		Object.defineProperty(globalThis, "__ext_preload__", {
			enumerable: false,
			configurable: false,
			writable: false,
			value: handleHostCall
		});
		freezeEnv(extensionAPI);
	};
})();
