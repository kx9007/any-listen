const require_rolldown_runtime = require("./rolldown-runtime.js");
const require_preload_helper = require("./preload-helper.js");
const require_worker = require("./worker.js");
const require_Event = require("./Event.js");
const require_nodejs = require("./nodejs.js");
const require_webdav_client = require("./webdav-client.js");
let node_fs = require("node:fs");
let node_path = require("node:path");
const require_message2call = require("./message2call.js");
let node_fs_promises = require("node:fs/promises");
const require_download = require("./download.js");
let crypto = require("crypto");
let node_vm = require("node:vm");
let node_zlib = require("node:zlib");
let node_crypto = require("node:crypto");
const require_lib$1 = require("./lib.js");
const require_char = require("./char.js");
node_fs = require_rolldown_runtime.__toESM(node_fs, 1);
node_path = require_rolldown_runtime.__toESM(node_path, 1);
node_fs_promises = require_rolldown_runtime.__toESM(node_fs_promises, 1);
crypto = require_rolldown_runtime.__toESM(crypto);
node_vm = require_rolldown_runtime.__toESM(node_vm, 1);
node_crypto = require_rolldown_runtime.__toESM(node_crypto, 1);
// ../nodejs/mirrorReuqest.ts
var rawHosts = [{
	host: "https://raw.githubusercontent.com",
	parseInfo(url) {
		const match = /https:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/([^/]+)(.*)/.exec(url);
		if (!match) return null;
		return {
			user: match[1],
			repo: match[2],
			version: match[3],
			path: match[4]
		};
	},
	getUrl(user, repo, version, path) {
		return `${this.host}/${user}/${repo}/${version}${path}`;
	}
}, ...{
	hosts: [
		"https://cdn.jsdelivr.net",
		"https://fastly.jsdelivr.net",
		"https://gcore.jsdelivr.net"
	],
	build() {
		return this.hosts.map((host) => {
			return {
				host,
				parseInfo(url) {
					url = url.replace(this.host, "");
					const match = /^\/gh\/([^/]+)\/([^/]+)@([^/]+)(.*)/.exec(url);
					if (!match) return null;
					return {
						user: match[1],
						repo: match[2],
						version: match[3],
						path: match[4]
					};
				},
				getUrl(user, repo, version, path) {
					return `${this.host}/gh/${user}/${repo}@${version}${path}`;
				}
			};
		});
	}
}.build()];
var releaseHost = [{
	host: "https://github.com",
	parseInfo(url) {
		const match = /https:\/\/github\.com\/([^/]+)\/([^/]+)\/releases\/download\/([^/]+)\/(.*)/.exec(url);
		if (!match) return null;
		return {
			user: match[1],
			repo: match[2],
			version: match[3],
			name: match[4]
		};
	},
	getUrl(user, repo, version, name) {
		return `${this.host}/${user}/${repo}/releases/download/${version}/${name}`;
	}
}];
var ghProxy = {
	hosts: [],
	allowHosts: ["https://raw.githubusercontent.com", "https://github.com"],
	getUrl(url) {
		if (![...this.allowHosts, ...this.hosts].some((host) => url.startsWith(`${host}/`))) return null;
		let idx = this.hosts.findIndex((host) => url.startsWith(`${host}/`));
		const host = this.hosts[idx + 1];
		if (!host) return null;
		let oldHost = this.hosts[idx] ?? "";
		return `${host}/${url.replace(oldHost, "")}`;
	}
};
var setGHMirrorHosts = (hosts) => {
	ghProxy.hosts = hosts.split("\n");
};
var getMirrorUrl = (url) => {
	let idx = rawHosts.findIndex((host) => url.startsWith(`${host.host}/`));
	if (idx > -1) {
		var _rawHosts;
		const info = rawHosts[idx].parseInfo(url);
		if (!info) return null;
		return (_rawHosts = rawHosts[idx + 1]) === null || _rawHosts === void 0 ? void 0 : _rawHosts.getUrl(info.user, info.repo, info.version, info.path);
	}
	idx = releaseHost.findIndex((host) => url.startsWith(`${host.host}/`));
	if (idx > -1) {
		var _releaseHost;
		const info = releaseHost[idx].parseInfo(url);
		if (!info) return null;
		return (_releaseHost = releaseHost[idx + 1]) === null || _releaseHost === void 0 ? void 0 : _releaseHost.getUrl(info.user, info.repo, info.version, info.name);
	}
	return null;
};
var getGhProxyUrl = (url) => {
	return ghProxy.getUrl(url);
};
var eachMirror = async (type, rawUrl, url, request) => {
	return request(url).catch(async (err) => {
		if (type === null || type === "ghProxy") {
			let newUrl = getGhProxyUrl(url);
			if (newUrl) return eachMirror("ghProxy", rawUrl, newUrl, request);
			url = rawUrl;
		}
		let newUrl = getMirrorUrl(url);
		if (newUrl) return eachMirror("mirror", rawUrl, newUrl, request);
		throw err;
	});
};
var mirrorRequest = async (url, options) => {
	return eachMirror(null, url, url, async (url) => {
		return require_preload_helper.request(url, options);
	});
};
// ../app/modules/worker/extensionService/event.ts
var Event = class extends require_Event.Event {
	emitEvent(eventName, ...args) {
		this.emit(eventName, ...args);
	}
	localeChanged(locale) {
		this.emit("localeChanged", locale);
	}
	extensionEvent(action) {
		this.emit("extensionEvent", action);
	}
	crash(message) {
		this.emitEvent("crash", message);
		this.extensionEvent({
			action: "crash",
			data: message
		});
	}
	error(message) {
		this.emitEvent("error", message);
		this.extensionEvent({
			action: "error",
			data: message
		});
	}
	loadListStart() {
		this.emitEvent("loadListStart");
		this.extensionEvent({ action: "loadListStart" });
	}
	loadListEnd() {
		this.emitEvent("loadListEnd");
		this.extensionEvent({ action: "loadListEnd" });
	}
	starting() {
		this.emitEvent("starting");
		this.extensionEvent({ action: "starting" });
	}
	started() {
		this.emitEvent("started");
		this.extensionEvent({ action: "started" });
	}
	loading(id) {
		this.emitEvent("loading", id);
		this.extensionEvent({
			action: "loading",
			data: id
		});
	}
	loadError(id, message) {
		this.emitEvent("loadError", id, message);
		this.extensionEvent({
			action: "loadError",
			data: {
				id,
				message
			}
		});
	}
	enabled(id, enabled) {
		this.emitEvent("enabled", id);
		this.extensionEvent({
			action: "enabled",
			data: {
				id,
				enabled
			}
		});
	}
	loaded(id, loadTimestamp) {
		this.emitEvent("loaded", id, loadTimestamp);
		this.extensionEvent({
			action: "loaded",
			data: {
				id,
				loadTimestamp
			}
		});
	}
	stoping(id) {
		this.emitEvent("stoping", id);
		this.extensionEvent({
			action: "stoping",
			data: id
		});
	}
	stopped(id) {
		this.emitEvent("stopped", id);
		this.extensionEvent({
			action: "stopped",
			data: id
		});
	}
	listChanged() {
		this.emitEvent("listChanged");
	}
	listAdd(extension) {
		this.emitEvent("listAdd", extension);
		this.extensionEvent({
			action: "listAdd",
			data: extension
		});
		this.listChanged();
	}
	listRemove(id) {
		this.emitEvent("listRemove", id);
		this.extensionEvent({
			action: "listRemove",
			data: id
		});
		this.listChanged();
	}
	listUpdate(extension) {
		this.emitEvent("listUpdate", extension);
		this.extensionEvent({
			action: "listUpdate",
			data: extension
		});
		this.listChanged();
	}
	listSet(extensions) {
		this.emitEvent("listSet", extensions);
		this.extensionEvent({
			action: "listSet",
			data: extensions
		});
		this.listChanged();
	}
	logOutput(info) {
		this.emitEvent("logOutput", info);
		this.extensionEvent({
			action: "logOutput",
			data: info
		});
	}
	resourceUpdated(list) {
		this.emitEvent("resourceUpdated", list);
		this.extensionEvent({
			action: "resourceUpdated",
			data: list
		});
	}
	extenstionSettingUpdated(extId, keys, setting) {
		this.emitEvent("extenstionSettingUpdated", extId, keys, setting);
		this.extensionEvent({
			action: "extenstionSettingUpdated",
			data: {
				id: extId,
				keys,
				setting
			}
		});
	}
	musicListAction(action) {
		this.emitEvent("musicListAction", action);
	}
	playerEvent(event) {
		this.emitEvent("playerEvent", event);
	}
	playListAction(action) {
		this.emitEvent("playListAction", action);
	}
	playHistoryListAction(action) {
		this.emitEvent("playHistoryListAction", action);
	}
	newVersionInfoUpdated(info) {
		this.emitEvent("newVersionInfoUpdated", info);
		this.extensionEvent({
			action: "newVersionInfoUpdated",
			data: info
		});
	}
};
var extensionEvent = new Event();
// ../app/modules/worker/extensionService/errorHandler.ts
var registerErrorHandler = () => {
	let prevError;
	process.on("uncaughtException", (err) => {
		if (err === prevError) return;
		prevError = err;
		console.error("An uncaught error occurred!");
		console.error(err);
		extensionEvent.error(err.stack ?? err.message);
	});
	process.on("unhandledRejection", (reason, p) => {
		throw reason instanceof Error ? reason : new Error(String(reason));
	});
};
// ../app/modules/worker/extensionService/internalExtension/state.ts
var internalExtensionContextState = { contexts: /* @__PURE__ */ new Map() };
// ../app/modules/worker/extensionService/state.ts
var empty = {};
var extensionState = {
	version: require_nodejs.EXTENSION_ENGINE,
	clientType: "",
	locale: require_nodejs.DEFAULT_LANG,
	onlineExtensionHost: "",
	extensionI18nMessage: empty,
	proxy: {
		host: "",
		port: ""
	},
	enableDebug: false,
	configFilePath: "",
	extensionDir: "",
	dataDir: "",
	tempDir: "",
	extensions: [],
	preloadScript: "",
	resourceList: {
		commands: [],
		resources: {},
		listProvider: []
	},
	extensionSettings: null,
	remoteFuncs: empty,
	newExtensionVersions: empty
};
// ../app/modules/worker/extensionService/vm/hostContext/state.ts
var contextState = { vmContexts: /* @__PURE__ */ new Map() };
// ../app/modules/worker/extensionService/vm/hostContext/preloadFuncs.ts
var callPreload = (extId, action, data) => {
	const targetContext = contextState.vmContexts.get(extId);
	if (!targetContext) {
		console.warn(`context not found: ${extId}`);
		return;
	}
	targetContext.vmContext.__ext_preload__(targetContext.key, action, JSON.stringify(data));
};
var triggerTimeout = (extId, id) => {
	callPreload(extId, "trigger_timeout", id);
};
var updateLocale = (locale) => {
	for (const context of contextState.vmContexts.values()) context.preloadFuncs.updateLocale(locale);
};
var updateI18nMessage = () => {
	for (const context of contextState.vmContexts.values()) context.preloadFuncs.updateI18nMessage(context.extension.i18nMessages);
};
var resourceAction = async (action, params) => {
	const vmContext = contextState.vmContexts.get(params.extensionId);
	if (!vmContext) throw new Error("extension not found");
	return vmContext.preloadFuncs.resourceAction(action, params);
};
var listProviderAction = async (action, params) => {
	const vmContext = contextState.vmContexts.get(params.extensionId);
	if (!vmContext) throw new Error("extension not found");
	return vmContext.preloadFuncs.listProviderAction(action, params);
};
var sendConfigUpdatedEvent = (extId, keys, config) => {
	const targetContext = contextState.vmContexts.get(extId);
	if (!targetContext) throw new Error(`context not found: ${extId}`);
	targetContext.preloadFuncs.configurationChanged(keys, config);
};
var sendIsolateContextMessage = (extId, contextId, message) => {
	const targetContext = contextState.vmContexts.get(extId);
	if (!targetContext) throw new Error(`context not found: ${extId}`);
	targetContext.preloadFuncs.isolateContextMessage(contextId, message);
};
var executeCommand$1 = async (extId, commandName, args) => {
	const targetContext = contextState.vmContexts.get(extId);
	if (!targetContext) throw new Error(`context not found: ${extId}`);
	return targetContext.preloadFuncs.executeCommand(commandName, args);
};
// ../app/modules/worker/extensionService/extensionApis/command.ts
var executeCommand = async (fullCommand, args) => {
	const targetCommand = extensionState.resourceList.commands.find((c) => c.fullCommand == fullCommand);
	if (!targetCommand) throw new Error(`Command ${fullCommand} not found`);
	const context = internalExtensionContextState.contexts.get(targetCommand.extensionId);
	if (context) return context.context.executeCommand(targetCommand.command, args);
	return executeCommand$1(targetCommand.extensionId, targetCommand.command, args);
};
var createCommand = (extension) => {
	return {
		executeCommand: async (command, args) => {
			if (extensionState.enableDebug) extensionState.remoteFuncs.logger.debug(`[Command] ${extension.id} - ${command}`, args);
			return executeCommand(command, args);
		},
		async getCommands(filterInternal = false) {
			return extensionState.resourceList.commands.map((c) => c.fullCommand);
		}
	};
};
// ../app/modules/worker/extensionService/i18n.ts
var i18n = {
	locale: require_nodejs.DEFAULT_LANG,
	fallbackLocale: require_nodejs.DEFAULT_LANG,
	availableLocales: Object.keys(require_webdav_client.messages),
	messages: require_webdav_client.messages,
	message: require_webdav_client.messages[require_nodejs.DEFAULT_LANG],
	setLanguage(locale) {
		this.message = locale && locale in require_webdav_client.messages ? require_webdav_client.messages[locale] : require_webdav_client.messages[this.fallbackLocale];
	},
	getMessage(key, val) {
		let targetMessage = this.message[key] ?? this.messages[this.fallbackLocale][key] ?? key;
		return val ? require_webdav_client.fillMessage(targetMessage, val) : targetMessage;
	},
	t(key, val) {
		return this.getMessage(key, val);
	}
};
var initI18n = () => {
	extensionEvent.on("localeChanged", (locale) => {
		i18n.setLanguage(locale);
	});
	i18n.setLanguage(extensionState.locale);
};
// ../app/modules/worker/extensionService/extensionApis/common.ts
var createCommon = (extension) => {
	let openDirs;
	let saveDirs;
	return {
		async showMessageBox(key, options) {
			const data = await extensionState.remoteFuncs.showMessageBox(key, extension.id, require_nodejs.cloneData(options));
			return require_nodejs.cloneData(data);
		},
		async showInputBox(key, { validateInput, ...opts }) {
			const validateInputCallback = validateInput ? require_message2call.createProxyCallback(validateInput) : void 0;
			const data = await extensionState.remoteFuncs.showInputBox(key, extension.id, require_nodejs.cloneData(opts), validateInputCallback).finally(() => {
				validateInputCallback === null || validateInputCallback === void 0 || validateInputCallback.releaseProxy();
			});
			return require_nodejs.cloneData(data);
		},
		async showOpenBox(key, options) {
			const data = await extensionState.remoteFuncs.showOpenBox(key, extension.id, require_nodejs.cloneData(options));
			if (!data.length) return [];
			openDirs ||= require_preload_helper.createCache({ ttl: 18e5 });
			const paths = [];
			for (const path of data) {
				const vpath = `content://${require_nodejs.basename(path)}`;
				paths.push(vpath);
				openDirs.set(vpath, path);
			}
			return paths;
		},
		async showSaveBox(key, options) {
			const dir = await extensionState.remoteFuncs.showSaveBox(key, extension.id, require_nodejs.cloneData(options));
			if (!dir) return dir;
			saveDirs ||= require_preload_helper.createCache({ ttl: 18e5 });
			const vdir = `content://${require_nodejs.toMD5(dir)}`;
			saveDirs.set(vdir, dir);
			return vdir;
		},
		async closeMessageBox(key) {
			return extensionState.remoteFuncs.closeMessageBox(key);
		},
		async readOpenBoxFile(path, format) {
			const rawPath = openDirs === null || openDirs === void 0 ? void 0 : openDirs.get(path);
			if (!rawPath) throw new Error("Not Allowed to access this file");
			switch (format) {
				case "binary":
				case "utf-8": break;
				default: throw new Error("Invalid format");
			}
			const data = await require_nodejs.readFile(rawPath);
			return format === "utf-8" ? data.toString() : data;
		},
		async writeSaveBoxFile(dir, name, content) {
			let rawPath = saveDirs === null || saveDirs === void 0 ? void 0 : saveDirs.get(dir);
			if (!rawPath) throw new Error("Not Allowed to access this file");
			let path;
			if (name) {
				if (!rawPath.endsWith(require_nodejs.sep)) rawPath += require_nodejs.sep;
				path = require_nodejs.normalizePath(`${rawPath}${name}`);
				let dirPath = require_nodejs.dirname(path);
				if (!dirPath.endsWith(require_nodejs.sep)) dirPath += require_nodejs.sep;
				if (rawPath !== dirPath) throw new Error("Not Allowed to access this file");
			} else path = rawPath;
			await require_nodejs.writeFile(path, content);
			return path;
		}
	};
};
// ../app/modules/worker/extensionService/extensionApis/musicUtils.ts
var createMusicUtils = (extension) => {
	return {
		async createProxyUrl(url, options, cacheEnabled) {
			return extensionState.remoteFuncs.createProxyUrl(url, options, cacheEnabled);
		},
		async writeProxyCache(url, data) {
			return extensionState.remoteFuncs.writeProxyCache(url, data);
		}
	};
};
// ../app/modules/worker/extensionService/extensionApis/storage.ts
var createStore = (path) => {
	const rootPath = require_nodejs.joinPath(path, require_nodejs.EXTENSION.storageDirName) + node_path.sep;
	const buildPath = (names) => {
		const fullPath = require_nodejs.normalizePath(require_nodejs.joinPath(rootPath, names));
		if (!fullPath.startsWith(rootPath)) throw new Error("Invalid path");
		return fullPath;
	};
	node_fs_promises.default.mkdir(rootPath, { recursive: true }).catch(() => {});
	return {
		async writeFile(path, content) {
			if (typeof path != "string") throw new Error("path required a string");
			if (typeof content != "string" && !(content instanceof Uint8Array)) throw new Error("content required a string or Uint8Array");
			const fullPath = buildPath(path);
			await node_fs_promises.default.mkdir(require_nodejs.dirname(fullPath), { recursive: true });
			await node_fs_promises.default.writeFile(fullPath, content);
		},
		async readFile(path, encoding) {
			if (typeof path != "string") throw new Error("path required a string");
			return node_fs_promises.default.readFile(buildPath(path)).then((data) => encoding === "utf-8" ? data.toString() : new Uint8Array(data));
		},
		async removeFile(path) {
			if (typeof path != "string") throw new Error("path required a string");
			await node_fs_promises.default.rm(buildPath(path), { recursive: true });
		},
		async fileExists(path) {
			if (typeof path != "string") throw new Error("path required a string");
			try {
				await node_fs_promises.default.access(buildPath(path), node_fs_promises.default.constants.F_OK);
				return true;
			} catch {
				return false;
			}
		},
		async listFiles(path = "") {
			if (typeof path != "string") throw new Error("path required a string");
			const fullPath = buildPath(path);
			return node_fs_promises.default.readdir(fullPath);
		},
		async statFile(path) {
			if (typeof path != "string") throw new Error("path required a string");
			const stats = await node_fs_promises.default.stat(buildPath(path));
			return {
				isFile: stats.isFile(),
				size: stats.size,
				createTime: stats.birthtimeMs,
				updateTime: stats.mtimeMs
			};
		}
	};
};
// ../nodejs/sign.ts
var verifySignature = (data, publicKey, signature) => {
	const verify = crypto.default.createVerify("SHA256");
	verify.update(data);
	verify.end();
	return verify.verify(publicKey, signature, "hex");
};
// ../app/modules/worker/extensionService/shared/configStore.ts
var stores = /* @__PURE__ */ new Map();
var getStore = (extension) => {
	let store = stores.get(extension.id);
	if (store) return store;
	try {
		store = new require_webdav_client.Store(require_nodejs.joinPath(extension.dataDirectory, "configuration.json"), false, true);
	} catch (err) {
		extensionEvent.error(`init config store error: ${err.stack ?? err.message}`);
		store = new require_webdav_client.Store(require_nodejs.joinPath(extension.dataDirectory, "configuration.json"), true, true);
	}
	stores.set(extension.id, store);
	return store;
};
var getConfig = async (extension) => {
	return getStore(extension).getAll();
};
var saveConfig = async (extension, config) => {
	getStore(extension).override(config);
};
var unloadConfig = async (extension) => {
	stores.delete(extension.id);
};
// ../app/modules/worker/extensionService/extensionApis/configuration.ts
var createConfigurationStore = (extension) => {
	return {
		async getConfigs(keys) {
			const store = await getConfig(extension);
			return require_nodejs.cloneData(keys.map((k) => store[k]));
		},
		async setConfigs(datas) {
			await updateExtensionSettings(extension.id, require_nodejs.cloneData(datas));
		}
	};
};
// ../app/modules/worker/extensionService/extensionApis/musicList.ts
var createMusicList = (extension) => {
	const musicList = {
		async getAllUserLists() {
			const data = await extensionState.remoteFuncs.getAllUserLists();
			return require_nodejs.cloneData(data);
		},
		async getListMusics(id) {
			const data = await extensionState.remoteFuncs.getListMusics(id);
			return require_nodejs.cloneData(data);
		},
		async listAction(action) {
			await extensionState.remoteFuncs.musicListAction(require_nodejs.cloneData(action));
		}
	};
	if (extension.grant.includes("music_list")) return musicList;
	return {};
};
// ../app/modules/worker/extensionService/extensionApis/player.ts
var createPlayer = (extension) => {
	const player = {
		async getPlayInfo() {
			const data = await extensionState.remoteFuncs.getPlayInfo();
			return require_nodejs.cloneData(data);
		},
		async playListAction(action) {
			await extensionState.remoteFuncs.playListAction(require_nodejs.cloneData(action));
		},
		async playHistoryListAction(action) {
			await extensionState.remoteFuncs.playHistoryListAction(require_nodejs.cloneData(action));
		},
		async playerAction(action) {
			await extensionState.remoteFuncs.playerAction(require_nodejs.cloneData(action));
		}
	};
	if (extension.grant.includes("player")) return player;
	return {};
};
// ../app/modules/worker/extensionService/extensionApis/request.ts
var requestSignalMap = /* @__PURE__ */ new Map();
var request = async (url, options = {}) => {
	options = require_nodejs.cloneData(options);
	let signal;
	if (options.requestKey) {
		const controller = new AbortController();
		requestSignalMap.set(options.requestKey, controller);
		signal = controller.signal;
	}
	return require_preload_helper.request(url, {
		signal,
		method: options.method,
		headers: options.headers,
		query: options.query,
		json: options.json,
		form: options.form,
		binary: options.binary,
		formdata: options.formdata,
		needRaw: options.needRaw,
		text: options.text,
		xml: options.xml,
		timeout: options.timeout,
		maxRedirect: options.maxRedirect
	}).then((resp) => {
		return {
			body: resp.body,
			headers: resp.headers,
			raw: resp.raw,
			statusCode: resp.statusCode,
			history: resp.history
		};
	}).finally(() => {
		if (options.requestKey) requestSignalMap.delete(options.requestKey);
	});
};
var cancelRequest = (requestKey) => {
	const controller = requestSignalMap.get(requestKey);
	if (!controller) return;
	controller.abort();
	requestSignalMap.delete(requestKey);
};
var createRequest = (extension) => {
	const req = {
		request,
		cancelRequest
	};
	if (extension.grant.includes("internet")) return req;
	return {};
};
// ../app/modules/worker/extensionService/extensionApis/utils.ts
var FLUSH_OPTIONS = ["Z_FINISH", "Z_SYNC_FLUSH"];
var FINISH_FLUSH_MAP = {
	Z_FINISH: node_zlib.constants.Z_FINISH,
	Z_SYNC_FLUSH: node_zlib.constants.Z_SYNC_FLUSH
};
var deflateData = async (data, options) => new Promise((resolve, reject) => {
	(0, node_zlib.deflate)(data, { finishFlush: options.finishFlush ? FINISH_FLUSH_MAP[options.finishFlush] : void 0 }, (err, buf) => {
		if (err) {
			reject(err);
			return;
		}
		resolve(buf);
	});
});
var inflateData = async (data, options) => new Promise((resolve, reject) => {
	(0, node_zlib.inflate)(data, { finishFlush: options.finishFlush ? FINISH_FLUSH_MAP[options.finishFlush] : void 0 }, (err, buf) => {
		if (err) {
			reject(err);
			return;
		}
		resolve(buf);
	});
});
var gzipData = async (data, options) => new Promise((resolve, reject) => {
	(0, node_zlib.gzip)(data, { finishFlush: options.finishFlush ? FINISH_FLUSH_MAP[options.finishFlush] : void 0 }, (err, buf) => {
		if (err) {
			reject(err);
			return;
		}
		resolve(buf);
	});
});
var gunzipData = async (data, options) => new Promise((resolve, reject) => {
	(0, node_zlib.gunzip)(data, { finishFlush: options.finishFlush ? FINISH_FLUSH_MAP[options.finishFlush] : void 0 }, (err, buf) => {
		if (err) {
			reject(err);
			return;
		}
		resolve(buf);
	});
});
var createUtils = (extension) => {
	return {
		async deflate(data, encoding = "binary", options = {}) {
			switch (encoding) {
				case "binary":
				case "base64": break;
				default: throw new Error("Invalid format");
			}
			if (options.finishFlush && !FLUSH_OPTIONS.includes(options.finishFlush)) throw new Error("Invalid finishFlush option");
			const result = await deflateData(typeof data === "string" ? Buffer.from(data) : data, options);
			return encoding === "base64" ? result.toString("base64") : new Uint8Array(result);
		},
		async inflate(data, encoding = "binary", options = {}) {
			switch (encoding) {
				case "binary":
				case "utf-8": break;
				default: throw new Error("Invalid format");
			}
			if (options.finishFlush && !FLUSH_OPTIONS.includes(options.finishFlush)) throw new Error("Invalid finishFlush option");
			const result = await inflateData(typeof data === "string" ? Buffer.from(data, "base64") : data, options);
			return encoding === "utf-8" ? result.toString("utf-8") : new Uint8Array(result);
		},
		async gzip(data, encoding = "binary", options = {}) {
			switch (encoding) {
				case "binary":
				case "base64": break;
				default: throw new Error("Invalid format");
			}
			if (options.finishFlush && !FLUSH_OPTIONS.includes(options.finishFlush)) throw new Error("Invalid finishFlush option");
			const result = await gzipData(typeof data === "string" ? Buffer.from(data) : data, options);
			return encoding === "base64" ? result.toString("base64") : new Uint8Array(result);
		},
		async gunzip(data, encoding = "binary", options = {}) {
			switch (encoding) {
				case "binary":
				case "utf-8": break;
				default: throw new Error("Invalid format");
			}
			if (options.finishFlush && !FLUSH_OPTIONS.includes(options.finishFlush)) throw new Error("Invalid finishFlush option");
			const result = await gunzipData(typeof data === "string" ? Buffer.from(data, "base64") : data, options);
			return encoding === "utf-8" ? result.toString("utf-8") : new Uint8Array(result);
		}
	};
};
// ../app/modules/worker/extensionService/vm/hostContext/hostFuncs.ts
var import_lib = /* @__PURE__ */ require_rolldown_runtime.__toESM(require_lib$1.require_lib(), 1);
var timeouts = /* @__PURE__ */ new Map();
var set_timeout = (extId, id, ms) => {
	timeouts.set(id, [
		extId,
		0,
		setTimeout(() => {
			triggerTimeout(extId, id);
			timeouts.delete(id);
		}, ms)
	]);
};
var clear_timeout = (extId, id) => {
	const tiemout = timeouts.get(id);
	if ((tiemout === null || tiemout === void 0 ? void 0 : tiemout[0]) != extId) return;
	clearTimeout(tiemout[2]);
	timeouts.delete(id);
};
var set_interval = (extId, id, ms) => {
	timeouts.set(id, [
		extId,
		1,
		setInterval(triggerTimeout, ms, extId, id)
	]);
	return id;
};
var clear_interval = (extId, id) => {
	const tiemout = timeouts.get(id);
	if ((tiemout === null || tiemout === void 0 ? void 0 : tiemout[0]) != extId) return;
	clearInterval(tiemout[2]);
	timeouts.delete(id);
};
var clearExtensionTimeout = (targetExtId) => {
	for (const [tid, [extId, type, tiemout]] of timeouts.entries()) {
		if (extId != targetExtId) continue;
		if (type == 0) clearTimeout(tiemout);
		else clearInterval(tiemout);
		timeouts.delete(tid);
	}
};
var utils_str2b64 = (data) => {
	if (typeof data != "string") return "";
	try {
		return Buffer.from(data, "utf-8").toString("base64");
	} catch {
		return "";
	}
};
var utils_b642buf = (data) => {
	if (typeof data != "string") return /* @__PURE__ */ new Uint8Array();
	try {
		return new Uint8Array(Buffer.from(data, "base64"));
	} catch {
		return /* @__PURE__ */ new Uint8Array();
	}
};
var utils_buf2str = (data) => {
	try {
		return Buffer.from(new Uint8Array(data)).toString("utf-8");
	} catch {
		return "";
	}
};
var utils_str2buf = (data) => {
	if (typeof data != "string") return /* @__PURE__ */ new Uint8Array();
	try {
		return new Uint8Array(Buffer.from(data, "utf-8"));
	} catch {
		return /* @__PURE__ */ new Uint8Array();
	}
};
var utils_str2md5 = (data) => {
	if (typeof data != "string") return "";
	try {
		return require_nodejs.toMD5(data);
	} catch {
		return "";
	}
};
var AES_MODE = {
	CBC_128_PKCS7Padding: "aes-128-cbc",
	ECB_128_NoPadding: "aes-128-ecb"
};
var utils_aes_encrypt = (mode, data, key, iv) => {
	if (!AES_MODE[mode]) return "";
	try {
		let dataBuf = Buffer.from(typeof data == "string" ? data : new Uint8Array(data));
		let keyBuf = Buffer.from(typeof key == "string" ? key : new Uint8Array(key));
		let ivBuf = Buffer.from(typeof iv == "string" ? iv : new Uint8Array(iv));
		const cipher = node_crypto.default.createCipheriv(AES_MODE[mode], keyBuf, ivBuf);
		return Buffer.concat([cipher.update(dataBuf), cipher.final()]).toString("base64");
	} catch (err) {
		return "";
	}
};
var utils_aes_decrypt = (mode, data, key, iv, encoding = "binary") => {
	if (!AES_MODE[mode]) return "";
	try {
		let dataBuf = Buffer.from(typeof data == "string" ? data : new Uint8Array(data));
		let keyBuf = Buffer.from(typeof key == "string" ? key : new Uint8Array(key));
		let ivBuf = Buffer.from(typeof iv == "string" ? iv : new Uint8Array(iv));
		const cipher = node_crypto.default.createDecipheriv(AES_MODE[mode], keyBuf, ivBuf);
		return Buffer.concat([cipher.update(dataBuf), cipher.final()]).toString(encoding);
	} catch (err) {
		return "";
	}
};
var RSA_PADDING = {
	RSA_PKCS1_OAEP_PADDING: "RSA_PKCS1_OAEP_PADDING",
	RSA_NO_PADDING: "RSA_NO_PADDING"
};
var utils_rsa_encrypt = (mode, data, key) => {
	if (!RSA_PADDING[mode]) return "";
	try {
		let dataBuf = Buffer.from(typeof data == "string" ? data : new Uint8Array(data));
		let keyBuf = Buffer.from(typeof key == "string" ? key : new Uint8Array(key));
		dataBuf = Buffer.concat([Buffer.alloc(128 - dataBuf.length), dataBuf]);
		return node_crypto.default.publicEncrypt({
			key: keyBuf,
			padding: node_crypto.default.constants[RSA_PADDING[mode]]
		}, dataBuf).toString("base64");
	} catch {
		return "";
	}
};
var utils_rsa_decrypt = (mode, data, key, encoding = "binary") => {
	if (!RSA_PADDING[mode]) return "";
	try {
		let dataBuf = Buffer.from(typeof data == "string" ? data : new Uint8Array(data));
		let keyBuf = Buffer.from(typeof key == "string" ? key : new Uint8Array(key));
		dataBuf = Buffer.concat([Buffer.alloc(128 - dataBuf.length), dataBuf]);
		return node_crypto.default.privateDecrypt({
			key: keyBuf,
			padding: node_crypto.default.constants[RSA_PADDING[mode]]
		}, dataBuf).toString(encoding);
	} catch {
		return "";
	}
};
var utils_iconv_decode = (data, encoding) => {
	return import_lib.default.decode(Buffer.from(data), encoding);
};
var utils_iconv_encode = (data, encoding) => {
	if (typeof data != "string") return /* @__PURE__ */ new Uint8Array();
	return new Uint8Array(import_lib.default.encode(data, encoding));
};
var handlePreloadCall = (action, data, logcat) => {
	switch (action) {
		case "logcat": {
			const info = data;
			if (info.message.length > 5e4) info.message = `${info.message.substring(0, 5e4)}...`;
			logcat(require_nodejs.logFormat(info));
			extensionEvent.logOutput(info);
			break;
		}
	}
};
// ../app/modules/worker/extensionService/vm/hostContext/apis/crypto.ts
var availableEncoding = [
	"base64",
	"binary",
	"utf-8"
];
var createCrypto = (extension) => {
	return {
		async aesEncrypt(mode, data, key, iv) {
			return utils_aes_encrypt(mode, data, key, iv);
		},
		async aesDecrypt(mode, data, key, iv, encoding) {
			if (encoding && !availableEncoding.includes(encoding)) throw new Error(`Unsupported encoding format: ${encoding}`);
			return utils_aes_decrypt(mode, data, key, iv, encoding);
		},
		async rsaEncrypt(mode, data, key) {
			return utils_rsa_encrypt(mode, data, key);
		},
		async rsaDecrypt(mode, data, key, encoding) {
			if (encoding && !availableEncoding.includes(encoding)) throw new Error(`Unsupported encoding format: ${encoding}`);
			return utils_rsa_decrypt(mode, data, key, encoding);
		},
		async md5(data) {
			if (typeof data != "string") data = new Uint8Array(data);
			return require_nodejs.toMD5(data);
		},
		async sha1(data) {
			if (typeof data != "string") data = new Uint8Array(data);
			return require_nodejs.toSha1(data);
		},
		async sha256(data) {
			if (typeof data != "string") data = new Uint8Array(data);
			return require_nodejs.toSha256(data);
		},
		async sha512(data) {
			if (typeof data != "string") data = new Uint8Array(data);
			return require_nodejs.toSha512(data);
		},
		async randomBytes(size) {
			return new Uint8Array(require_nodejs.randomBytes(size));
		}
	};
};
// ../app/modules/worker/extensionService/vm/hostContext/apis/dataConverter.ts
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
var createDataConverter = (extension) => {
	return {
		dataConverterBinary: async (input, toEncoding) => {
			if (!availableBinaryToFormats.includes(toEncoding)) throw new Error(`Unsupported output format: ${toEncoding}`);
			return Buffer.from(new Uint8Array(input)).toString(toEncoding);
		},
		dataConverterString: async (input, fromEncoding, toEncoding) => {
			if (!availableFromFormats.includes(fromEncoding)) throw new Error(`Unsupported input format: ${fromEncoding}`);
			if (!availableToFormats.includes(toEncoding)) throw new Error(`Unsupported output format: ${toEncoding}`);
			if (toEncoding === "binary") return new Uint8Array(Buffer.from(input, fromEncoding));
			return Buffer.from(input, fromEncoding).toString(toEncoding);
		}
	};
};
// ../app/modules/worker/extensionService/vm/hostContext/apis/iconv.ts
var createIconv = (extension) => {
	return {
		async iconvDecode(data, encoding) {
			return utils_iconv_decode(data, encoding);
		},
		async iconvEncode(data, encoding) {
			return utils_iconv_encode(data, encoding);
		}
	};
};
// ../app/modules/worker/extensionService/vm/hostContext/apis/isolateContext.ts
var handleCreateIsolateFuncs = (extension) => {
	const MAX_ISOLATE_CONTEXTS = 5;
	const timeouts = /* @__PURE__ */ new Map();
	const DIR_PREFIXES = [require_nodejs.EXTENSION.storageDirPrefix, require_nodejs.EXTENSION.extensionDirPrefix];
	const isolateContexts = /* @__PURE__ */ new Map();
	const getIsolateContextInfo = (contextId) => {
		const contextInfo = isolateContexts.get(contextId);
		if (!contextInfo) throw new Error(`Isolate context with id ${contextId} not found for extension ${extension.id}`);
		return contextInfo;
	};
	let isListeningDestroyedEvent = false;
	const clearContextTimeouts = (contextId) => {
		const contextTimeouts = timeouts.get(contextId);
		if (!contextTimeouts) return;
		contextTimeouts.forEach((timeout) => {
			switch (timeout[0]) {
				case "timeout":
					clearTimeout(timeout[1]);
					break;
				case "interval": clearInterval(timeout[1]);
			}
		});
		contextTimeouts.clear();
	};
	const onExtensionDestroyed = () => {
		isolateContexts.clear();
		if (timeouts.size) {
			for (const id of timeouts.keys()) clearContextTimeouts(id);
			timeouts.clear();
		}
	};
	const listenDestroyedEvent = () => {
		if (isListeningDestroyedEvent) return;
		isListeningDestroyedEvent = true;
		const vmState = contextState.vmContexts.get(extension.id);
		if (!vmState) return;
		vmState.unsubscribeEvents.push(onExtensionDestroyed);
	};
	return {
		async createIsolateContext() {
			if (isolateContexts.size >= MAX_ISOLATE_CONTEXTS) throw new Error(`Maximum number of isolate contexts (${MAX_ISOLATE_CONTEXTS}) reached for extension ${extension.id}`);
			listenDestroyedEvent();
			const id = require_nodejs.generateId();
			const context = node_vm.default.createContext({ hostObj: {
				onmessage(message) {
					if (typeof message !== "string") throw new Error("Illegal message type");
					sendIsolateContextMessage(extension.id, id, message);
				},
				runTimeout(timerId, type, delay) {
					if (delay < 0) delay = 0;
					if (delay > 0x7fffffff) delay = 0x7fffffff;
					let contextTimeouts = timeouts.get(id);
					if (!contextTimeouts) {
						contextTimeouts = /* @__PURE__ */ new Map();
						timeouts.set(id, contextTimeouts);
					}
					if (contextTimeouts.size >= 1e3) throw new Error("Maximum number of timeouts (1000) reached");
					let timeout;
					switch (type) {
						case "timeout":
							timeout = setTimeout(() => {
								contextTimeouts.delete(timerId);
								const contextInfo = isolateContexts.get(id);
								if (!contextInfo) return;
								contextInfo.contextObj.tiggerTimeout(timerId, "timeout");
							}, delay);
							contextTimeouts.set(timerId, ["timeout", timeout]);
							break;
						case "interval":
							timeout = setInterval(() => {
								const contextInfo = isolateContexts.get(id);
								if (!contextInfo) return;
								contextInfo.contextObj.tiggerTimeout(timerId, "interval");
							}, delay);
							contextTimeouts.set(timerId, ["interval", timeout]);
					}
				},
				clearTimeout(timerId) {
					const contextTimeouts = timeouts.get(id);
					if (!contextTimeouts) return;
					const timeout = contextTimeouts.get(timerId);
					if (!timeout) return;
					switch (timeout[0]) {
						case "timeout":
							clearTimeout(timeout[1]);
							break;
						case "interval": clearInterval(timeout[1]);
					}
					contextTimeouts.delete(timerId);
				}
			} }, {
				codeGeneration: {
					strings: false,
					wasm: false
				},
				name: `isolate-${extension.id}.${id}.js`
			});
			node_vm.default.runInContext(`(() => {
          const hostObj = globalThis.hostObj
          delete globalThis.hostObj
          globalThis.postMessage = (message) => {
            hostObj.onmessage(JSON.stringify(message))
          }

          const listeners = []
          const MAX_LISTENERS = 20

          const timeouts = new Map()
          const contextObj = {
            onmessage: (message) => {
              message = JSON.parse(message)
              listeners.forEach((listener) => listener(message))
            },
            tiggerTimeout: (id, type) => {
              const timeout = timeouts.get(id)
              if (timeout) {
                if (type == 'timeout') timeouts.delete(id)
                timeout()
              }
            },
          }
          globalThis.contextObj = contextObj
          globalThis.onmessage = (listener) => {
            if (typeof listener !== 'function') {
              throw new TypeError('onmessage listener must be a function')
            }
            if (listeners.length >= MAX_LISTENERS) {
              throw new Error('Maximum number of onmessage listeners (' + MAX_LISTENERS + ') reached')
            }
            listeners.push(listener)
            return () => {
              const index = listeners.indexOf(listener)
              if (index !== -1) {
                listeners.splice(index, 1)
              }
            }
          }

          globalThis.setTimeout = (func, delay = 0) => {
            if (typeof func !== 'function') {
              throw new TypeError('setTimeout callback must be a function')
            }
            if (typeof delay !== 'number') {
              throw new TypeError('setTimeout delay must be a number')
            }
            const id = Math.random().toString(36).slice(2)
            timeouts.set(id, func)
            hostObj.runTimeout(id, 'timeout', delay)
            return id
          }
          globalThis.setInterval = (func, delay = 0) => {
            if (typeof func !== 'function') {
              throw new TypeError('setInterval callback must be a function')
            }
            if (typeof delay !== 'number') {
              throw new TypeError('setInterval delay must be a number')
            }
            const id = Math.random().toString(36).slice(2)
            timeouts.set(id, func)
            hostObj.runTimeout(id, 'interval', delay)
            return id
          }
          globalThis.clearTimeout = (id) => {
            if (typeof id !== 'string' || !timeouts.has(id)) return
            timeouts.delete(id)
            hostObj.clearTimeout(id)
          }
          globalThis.clearInterval = globalThis.clearTimeout
        })()`, context);
			isolateContexts.set(id, {
				context,
				contextObj: context.contextObj
			});
			node_vm.default.runInContext("delete globalThis.contextObj", context);
			return id;
		},
		async sendMessageToIsolateContext(contextId, message) {
			if (typeof message !== "string") throw new Error("Illegal message type");
			getIsolateContextInfo(contextId).contextObj.onmessage(message);
		},
		async runInIsolateContext(contextId, code) {
			const contextInfo = getIsolateContextInfo(contextId);
			node_vm.default.runInContext(code, contextInfo.context);
		},
		async runFileInIsolateContext(contextId, filePath) {
			const contextInfo = getIsolateContextInfo(contextId);
			const pathMap = {
				[require_nodejs.EXTENSION.storageDirPrefix]: require_nodejs.joinPath(extension.dataDirectory, require_nodejs.EXTENSION.storageDirName),
				[require_nodejs.EXTENSION.extensionDirPrefix]: extension.directory
			};
			filePath = node_path.default.normalize(filePath);
			let baseDir = "";
			for (const prefix of DIR_PREFIXES) if (filePath.startsWith(prefix + node_path.default.sep)) {
				baseDir = pathMap[prefix];
				filePath = require_nodejs.joinPath(baseDir, filePath.slice(prefix.length + 1));
				break;
			}
			if (!baseDir) {
				baseDir = pathMap[require_nodejs.EXTENSION.storageDirPrefix];
				filePath = require_nodejs.joinPath(baseDir, filePath);
			}
			const fullPath = require_nodejs.normalizePath(filePath);
			if (!fullPath.startsWith(baseDir + node_path.default.sep)) throw new Error("Invalid path");
			node_vm.default.runInContext(await node_fs_promises.default.readFile(fullPath, "utf-8"), contextInfo.context);
		},
		async destroyIsolateContext(contextId) {
			if (!isolateContexts.get(contextId)) throw new Error(`Isolate context with id ${contextId} not found for extension ${extension.id}`);
			isolateContexts.delete(contextId);
			clearContextTimeouts(contextId);
		}
	};
};
var createIsolateFuncs = (extension) => {
	if (!extension.grant.includes("isolate_context")) return {};
	return handleCreateIsolateFuncs(extension);
};
// ../app/modules/worker/extensionService/vm/hostContext/apis/exposeFuncs.ts
var createExposeObject = (extension) => {
	return {
		...createCommon(extension),
		...createRequest(extension),
		...createStore(extension.dataDirectory),
		...createConfigurationStore(extension),
		...createMusicList(extension),
		...createPlayer(extension),
		...createMusicUtils(extension),
		...createIsolateFuncs(extension),
		...createCommand(extension),
		...createUtils(extension),
		...createCrypto(extension),
		...createDataConverter(extension),
		...createIconv(extension)
	};
};
// ../app/modules/worker/extensionService/vm/hostContext/index.ts
var createContext = async (extension) => {
	const key = require_nodejs.randomUUID();
	const id = extension.id;
	const msg2call = require_message2call.createMessage2Call({
		exposeObj: createExposeObject(extension),
		isSendErrorStack: true,
		timeout: 0,
		sendMessage(data) {
			vmContext.__ext_preload__(key, "message", data);
		}
	});
	const context = {
		__ext_host_call__set_timeout(...args) {
			set_timeout(id, ...args);
		},
		__ext_host_call__clear_timeout(...args) {
			clear_timeout(id, ...args);
		},
		__ext_host_call__set_interval(...args) {
			set_interval(id, ...args);
		},
		__ext_host_call__clear_interval(...args) {
			clear_interval(id, ...args);
		},
		__ext_host_call__utils_str2b64: utils_str2b64,
		__ext_host_call__utils_b642buf: utils_b642buf,
		__ext_host_call__utils_str2md5: utils_str2md5,
		__ext_host_call__utils_buf2str: utils_buf2str,
		__ext_host_call__utils_str2buf: utils_str2buf,
		__ext_host_call__utils_aes_encrypt: utils_aes_encrypt,
		__ext_host_call__utils_rsa_encrypt: utils_rsa_encrypt,
		__ext_host_call__utils_iconv_decode: utils_iconv_decode,
		__ext_host_call__utils_iconv_encode: utils_iconv_encode
	};
	for (const name of require_nodejs.EXTENSION_VM_IPC_FUNC_NAMES) {
		const rawFn = context[name];
		context[name] = (_key, ...args) => {
			if (_key != key || !contextState.vmContexts.has(extension.id)) throw new Error("host call illegal");
			return rawFn(...args);
		};
	}
	const logcat = await require_Event.createSimpleLogcat(extension.dataDirectory, require_nodejs.EXTENSION.logFileName);
	const vmContext = node_vm.default.createContext({
		...context,
		__ext_host_call__(_key, action, data) {
			if (key != _key || !contextState.vmContexts.has(extension.id)) throw new Error("host call illegal");
			if (action == "message") {
				msg2call.message(data);
				return;
			}
			if (data) handlePreloadCall(action, JSON.parse(data), logcat);
		}
	}, { codeGeneration: {
		strings: false,
		wasm: false
	} });
	const vmContextInfo = {
		extension,
		key,
		vmContext,
		preloadFuncs: msg2call.remote,
		unsubscribeEvents: [() => {
			msg2call.destroy();
		}],
		logcat
	};
	contextState.vmContexts.set(id, vmContextInfo);
	return vmContextInfo;
};
var destroyContext = async (id) => {
	clearExtensionTimeout(id);
	const vmState = contextState.vmContexts.get(id);
	if (!vmState) return;
	for (const unsub of vmState.unsubscribeEvents) unsub();
	contextState.vmContexts.delete(id);
};
// ../app/modules/worker/extensionService/vm/index.ts
var createVmConetxt = async (extension, preloadScript) => {
	const vmState = await createContext(extension);
	node_vm.default.runInContext(preloadScript, vmState.vmContext, { filename: "preload.js" });
	return vmState;
};
var setupVmContext = async (vmState) => {
	node_vm.default.runInContext(`globalThis.env_setup('${vmState.key}', ${JSON.stringify({
		id: vmState.extension.id,
		name: vmState.extension.name,
		description: vmState.extension.description,
		version: vmState.extension.version,
		author: vmState.extension.author,
		homepage: vmState.extension.homepage,
		grant: vmState.extension.grant,
		publicKey: vmState.extension.publicKey
	})}, ${JSON.stringify({
		clientType: extensionState.clientType,
		platform: process.platform,
		arch: process.arch,
		locale: extensionState.locale,
		version: extensionState.version,
		i18nMessages: vmState.extension.i18nMessages
	})})`, vmState.vmContext, { filename: "env-setup.js" });
	for (const grant of vmState.extension.grant) switch (grant) {
		case "music_list":
			vmState.unsubscribeEvents.push(extensionEvent.on("musicListAction", (action) => {
				vmState.preloadFuncs.musicListAction(require_nodejs.cloneData(action));
			}));
			break;
		case "player":
			vmState.unsubscribeEvents.push(extensionEvent.on("playerEvent", (event) => {
				vmState.preloadFuncs.playerEvent(require_nodejs.cloneData(event));
			}));
			vmState.unsubscribeEvents.push(extensionEvent.on("playListAction", (action) => {
				vmState.preloadFuncs.playListAction(require_nodejs.cloneData(action));
			}));
			vmState.unsubscribeEvents.push(extensionEvent.on("playHistoryListAction", (action) => {
				vmState.preloadFuncs.playHistoryListAction(require_nodejs.cloneData(action));
			}));
	}
};
var runExtension = async (vmContext, extension) => {
	const code = (await node_fs.default.promises.readFile(extension.enter, "utf-8")).toString();
	const runStartTime = performance.now();
	node_vm.default.runInContext(code, vmContext, {
		breakOnSigint: true,
		filename: extension.enter,
		timeout: 5e3
	});
	return Math.round(performance.now() - runStartTime);
};
// ../app/modules/worker/extensionService/shared/manifest.ts
var GRANTS = [
	"music_list",
	"player",
	"internet",
	"isolate_context"
];
var RESOURCE = [
	"tipSearch",
	"hotSearch",
	"musicSearch",
	"musicPic",
	"musicLyric",
	"musicUrl",
	"musicPicSearch",
	"musicComment",
	"songlistSearch",
	"songlist",
	"topSongs",
	"albumSearch",
	"album",
	"singerSearch",
	"singer",
	"lyricSearch",
	"lyricDetail"
];
var availableIcons = [
	".png",
	".jpg",
	".jpeg",
	".webp",
	".svg"
];
var MANIFEST_STRING_LIMIT = {
	id: 64,
	name: 128,
	description: 1024,
	readme: 10240,
	icon: 260,
	main: 260,
	version: 32,
	target_engine: 64,
	author: 128,
	homepage: 512,
	license: 64,
	publicKey: 8192,
	categoriesItem: 64,
	tagsItem: 64,
	resourceId: 64,
	resourceName: 128,
	command: 128,
	commandName: 128,
	commandDescription: 512,
	listProviderId: 64,
	listProviderName: 128,
	listProviderDescription: 1024,
	formField: 64,
	formName: 128,
	formDescription: 1024,
	formDefault: 1024,
	formEnumItem: 128,
	formEnumNameItem: 128,
	formEnumConfigFiled: 64,
	formEnumFiled: 64,
	formEnumNameFiled: 64,
	formEnumDescriptionFiled: 256,
	formActionCommand: 128,
	formActionCommandName: 128
};
var trimStringLength = (value, maxLength) => {
	if (value.length > maxLength) throw new Error(`String exceeds max length of ${maxLength}: ${value}`);
	return value.length > maxLength ? value.slice(0, maxLength) : value;
};
var trimOptionalString = (value, maxLength) => {
	if (value == null) return value;
	return trimStringLength(value, maxLength);
};
var trimFormStringFields = (form) => {
	switch (form.type) {
		case "input":
			form.field = trimStringLength(form.field, MANIFEST_STRING_LIMIT.formField);
			form.name = trimStringLength(form.name, MANIFEST_STRING_LIMIT.formName);
			form.description = trimStringLength(form.description, MANIFEST_STRING_LIMIT.formDescription);
			form.default = trimOptionalString(form.default, MANIFEST_STRING_LIMIT.formDefault);
			break;
		case "boolean":
			form.field = trimStringLength(form.field, MANIFEST_STRING_LIMIT.formField);
			form.name = trimStringLength(form.name, MANIFEST_STRING_LIMIT.formName);
			form.description = trimStringLength(form.description, MANIFEST_STRING_LIMIT.formDescription);
			break;
		case "selection":
			form.field = trimStringLength(form.field, MANIFEST_STRING_LIMIT.formField);
			form.name = trimStringLength(form.name, MANIFEST_STRING_LIMIT.formName);
			form.description = trimStringLength(form.description, MANIFEST_STRING_LIMIT.formDescription);
			form.default = trimOptionalString(form.default, MANIFEST_STRING_LIMIT.formDefault);
			form.enum = form.enum.map((item) => trimStringLength(item, MANIFEST_STRING_LIMIT.formEnumItem));
			form.enumName = form.enumName.map((item) => trimStringLength(item, MANIFEST_STRING_LIMIT.formEnumNameItem));
			break;
		case "configCheckbox":
			form.field = trimStringLength(form.field, MANIFEST_STRING_LIMIT.formField);
			form.name = trimStringLength(form.name, MANIFEST_STRING_LIMIT.formName);
			form.description = trimStringLength(form.description, MANIFEST_STRING_LIMIT.formDescription);
			form.default = trimOptionalString(form.default, MANIFEST_STRING_LIMIT.formDefault);
			form.enumConfigFiled = trimStringLength(form.enumConfigFiled, MANIFEST_STRING_LIMIT.formEnumConfigFiled);
			form.enumFiled = trimStringLength(form.enumFiled, MANIFEST_STRING_LIMIT.formEnumFiled);
			form.enumNameFiled = trimStringLength(form.enumNameFiled, MANIFEST_STRING_LIMIT.formEnumNameFiled);
			form.enumDescriptionFiled = trimOptionalString(form.enumDescriptionFiled, MANIFEST_STRING_LIMIT.formEnumDescriptionFiled);
			if (Array.isArray(form.actionCommands)) form.actionCommands = form.actionCommands.map((item) => trimStringLength(item, MANIFEST_STRING_LIMIT.formActionCommand));
			if (Array.isArray(form.actionCommandNames)) form.actionCommandNames = form.actionCommandNames.map((item) => trimStringLength(item, MANIFEST_STRING_LIMIT.formActionCommandName));
			break;
		case "configCheckboxMultiple":
			var _form$default;
			form.field = trimStringLength(form.field, MANIFEST_STRING_LIMIT.formField);
			form.name = trimStringLength(form.name, MANIFEST_STRING_LIMIT.formName);
			form.description = trimStringLength(form.description, MANIFEST_STRING_LIMIT.formDescription);
			form.default = (_form$default = form.default) === null || _form$default === void 0 ? void 0 : _form$default.map((item) => trimStringLength(item, MANIFEST_STRING_LIMIT.formDefault));
			form.enumConfigFiled = trimStringLength(form.enumConfigFiled, MANIFEST_STRING_LIMIT.formEnumConfigFiled);
			form.enumFiled = trimStringLength(form.enumFiled, MANIFEST_STRING_LIMIT.formEnumFiled);
			form.enumNameFiled = trimStringLength(form.enumNameFiled, MANIFEST_STRING_LIMIT.formEnumNameFiled);
			form.enumDescriptionFiled = trimOptionalString(form.enumDescriptionFiled, MANIFEST_STRING_LIMIT.formEnumDescriptionFiled);
			if (Array.isArray(form.actionCommands)) form.actionCommands = form.actionCommands.map((item) => trimStringLength(item, MANIFEST_STRING_LIMIT.formActionCommand));
			if (Array.isArray(form.actionCommandNames)) form.actionCommandNames = form.actionCommandNames.map((item) => trimStringLength(item, MANIFEST_STRING_LIMIT.formActionCommandName));
	}
};
var trimManifestStringFields = (manifest) => {
	manifest.id = trimStringLength(manifest.id, MANIFEST_STRING_LIMIT.id);
	manifest.name = trimStringLength(manifest.name, MANIFEST_STRING_LIMIT.name);
	manifest.description = trimOptionalString(manifest.description, MANIFEST_STRING_LIMIT.description);
	manifest.readme = trimOptionalString(manifest.readme, MANIFEST_STRING_LIMIT.readme);
	manifest.icon = trimOptionalString(manifest.icon, MANIFEST_STRING_LIMIT.icon);
	manifest.main = trimStringLength(manifest.main, MANIFEST_STRING_LIMIT.main);
	manifest.version = trimStringLength(manifest.version, MANIFEST_STRING_LIMIT.version);
	manifest.target_engine = trimOptionalString(manifest.target_engine, MANIFEST_STRING_LIMIT.target_engine);
	manifest.author = trimOptionalString(manifest.author, MANIFEST_STRING_LIMIT.author);
	manifest.homepage = trimOptionalString(manifest.homepage, MANIFEST_STRING_LIMIT.homepage);
	manifest.license = trimOptionalString(manifest.license, MANIFEST_STRING_LIMIT.license);
	manifest.categories = (manifest.categories ?? []).map((item) => trimStringLength(item, MANIFEST_STRING_LIMIT.categoriesItem));
	manifest.tags = (manifest.tags ?? []).map((item) => trimStringLength(item, MANIFEST_STRING_LIMIT.tagsItem));
	const contributes = manifest.contributes;
	if (!contributes) return;
	if (contributes.resource) contributes.resource.forEach((item) => {
		item.id = trimStringLength(item.id, MANIFEST_STRING_LIMIT.resourceId);
		item.name = trimStringLength(item.name, MANIFEST_STRING_LIMIT.resourceName);
	});
	if (contributes.commands) contributes.commands.forEach((item) => {
		item.command = trimStringLength(item.command, MANIFEST_STRING_LIMIT.command);
		item.name = trimStringLength(item.name, MANIFEST_STRING_LIMIT.commandName);
		item.description = trimOptionalString(item.description, MANIFEST_STRING_LIMIT.commandDescription);
	});
	if (contributes.settings) contributes.settings.forEach((item) => {
		trimFormStringFields(item);
	});
	if (contributes.listProviders) contributes.listProviders.forEach((item) => {
		item.id = trimStringLength(item.id, MANIFEST_STRING_LIMIT.listProviderId);
		item.name = trimStringLength(item.name, MANIFEST_STRING_LIMIT.listProviderName);
		item.description = trimStringLength(item.description, MANIFEST_STRING_LIMIT.listProviderDescription);
		item.form.forEach((form) => {
			trimFormStringFields(form);
		});
	});
};
var buildPath = async (extensionPath, _path) => {
	if (require_nodejs.isAbsolute(_path)) throw new Error(`path not a relative path: ${_path}`);
	const enterFilePath = require_nodejs.joinPath(extensionPath, _path);
	if (!enterFilePath.startsWith(extensionPath + node_path.default.sep)) throw new Error("main path illegal");
	if (!await require_nodejs.checkFile(enterFilePath)) return "";
	return enterFilePath;
};
var parseResource = (resource) => {
	return resource.map((resource) => {
		return {
			id: String(resource.id),
			name: String(resource.name),
			resource: resource.resource.filter((r) => RESOURCE.includes(r))
		};
	});
};
var parseSettings = (settings) => {
	return settings.map((s) => {
		switch (s.type) {
			case "input": return {
				type: s.type,
				field: String(s.field),
				name: String(s.name),
				description: String(s.description),
				textarea: Boolean(s.textarea),
				default: s.default == null ? void 0 : String(s.default)
			};
			case "boolean": return {
				type: s.type,
				field: String(s.field),
				name: String(s.name),
				description: String(s.description),
				default: s.default == null ? void 0 : Boolean(s.default)
			};
			case "selection": return {
				type: s.type,
				field: String(s.field),
				name: String(s.name),
				description: String(s.description),
				default: s.default == null ? void 0 : String(s.default),
				enum: s.enum.map((e) => String(e)),
				enumName: s.enumName.map((e) => String(e))
			};
			case "configCheckbox": return {
				type: s.type,
				field: String(s.field),
				name: String(s.name),
				description: String(s.description),
				default: s.default == null ? void 0 : String(s.default),
				enumConfigFiled: String(s.enumConfigFiled),
				enumFiled: String(s.enumFiled),
				enumNameFiled: String(s.enumNameFiled),
				enumDescriptionFiled: s.enumDescriptionFiled ? String(s.enumDescriptionFiled) : void 0,
				removeable: s.removeable ? Boolean(s.removeable) : void 0,
				actionCommands: Array.isArray(s.actionCommands) ? s.actionCommands.map((c) => String(c)) : void 0,
				actionCommandNames: Array.isArray(s.actionCommandNames) ? s.actionCommandNames.map((c) => String(c)) : void 0
			};
			case "configCheckboxMultiple": return {
				type: s.type,
				field: String(s.field),
				name: String(s.name),
				description: String(s.description),
				default: s.default == null ? void 0 : s.default.map((d) => String(d)),
				max: typeof s.max === "number" ? Math.max(s.max, 0) : void 0,
				enumConfigFiled: String(s.enumConfigFiled),
				enumFiled: String(s.enumFiled),
				enumNameFiled: String(s.enumNameFiled),
				enumDescriptionFiled: s.enumDescriptionFiled ? String(s.enumDescriptionFiled) : void 0,
				removeable: s.removeable ? Boolean(s.removeable) : void 0,
				actionCommands: s.actionCommands == null ? void 0 : s.actionCommands.map((c) => String(c)),
				actionCommandNames: s.actionCommandNames == null ? void 0 : s.actionCommandNames.map((c) => String(c))
			};
			default:
				console.log(`Unknown setting type: ${s.type}`);
				return null;
		}
	}).filter((s) => s != null);
};
var parseListProviders = (listProviders) => {
	return listProviders.map((p) => {
		p.id = String(p.id);
		p.name = String(p.name);
		p.description = String(p.description);
		if (p.fileSortable != null) p.fileSortable = Boolean(p.fileSortable);
		p.form = p.form.map((s) => {
			switch (s.type) {
				case "input": return {
					type: s.type,
					field: String(s.field),
					name: String(s.name),
					description: String(s.description),
					textarea: Boolean(s.textarea),
					default: s.default == null ? void 0 : String(s.default)
				};
				case "boolean": return {
					type: s.type,
					field: String(s.field),
					name: String(s.name),
					description: String(s.description),
					default: s.default == null ? void 0 : Boolean(s.default)
				};
				case "selection": return {
					type: s.type,
					field: String(s.field),
					name: String(s.name),
					description: String(s.description),
					default: s.default == null ? void 0 : String(s.default),
					enum: s.enum.map((e) => String(e)),
					enumName: s.enumName.map((e) => String(e))
				};
				case "configCheckbox": return {
					type: s.type,
					field: String(s.field),
					name: String(s.name),
					description: String(s.description),
					default: s.default == null ? void 0 : String(s.default),
					enumConfigFiled: String(s.enumConfigFiled),
					enumFiled: String(s.enumFiled),
					enumNameFiled: String(s.enumNameFiled),
					enumDescriptionFiled: s.enumDescriptionFiled ? String(s.enumDescriptionFiled) : void 0,
					removeable: s.removeable ? Boolean(s.removeable) : void 0,
					actionCommands: Array.isArray(s.actionCommands) ? s.actionCommands.map((c) => String(c)) : void 0,
					actionCommandNames: Array.isArray(s.actionCommandNames) ? s.actionCommandNames.map((c) => String(c)) : void 0
				};
				case "configCheckboxMultiple": return {
					type: s.type,
					field: String(s.field),
					name: String(s.name),
					description: String(s.description),
					default: s.default == null ? void 0 : s.default.map((d) => String(d)),
					max: typeof s.max === "number" ? Math.max(s.max, 0) : void 0,
					enumConfigFiled: String(s.enumConfigFiled),
					enumFiled: String(s.enumFiled),
					enumNameFiled: String(s.enumNameFiled),
					enumDescriptionFiled: s.enumDescriptionFiled ? String(s.enumDescriptionFiled) : void 0,
					removeable: s.removeable ? Boolean(s.removeable) : void 0,
					actionCommands: Array.isArray(s.actionCommands) ? s.actionCommands.map((c) => String(c)) : void 0,
					actionCommandNames: Array.isArray(s.actionCommandNames) ? s.actionCommandNames.map((c) => String(c)) : void 0
				};
				case "lazzyParseMeta": return {
					type: s.type,
					default: s.default == null ? void 0 : Boolean(s.default)
				};
				default:
					console.log(`Unknown setting type: ${s.type}`);
					return null;
			}
		}).filter((s) => s != null);
		return {
			id: p.id,
			name: p.name,
			description: p.description,
			fileSortable: p.fileSortable,
			form: p.form
		};
	});
};
var parseCommands = (commands) => {
	return commands.map((c) => {
		return {
			command: String(c.command),
			name: String(c.name),
			description: String(c.description),
			hidden: c.hidden ? Boolean(c.hidden) : false
		};
	});
};
var parseContributes = (rawContributes) => {
	if (typeof rawContributes != "object") return {};
	const contributes = {};
	if (Array.isArray(rawContributes.resource)) contributes.resource = parseResource(rawContributes.resource);
	if (Array.isArray(rawContributes.settings)) contributes.settings = parseSettings(rawContributes.settings);
	if (Array.isArray(rawContributes.listProviders)) contributes.listProviders = parseListProviders(rawContributes.listProviders);
	if (Array.isArray(rawContributes.commands)) contributes.commands = parseCommands(rawContributes.commands);
	return contributes;
};
var formatManifest = (manifest) => {
	if (manifest.id != null) manifest.id = String(manifest.id);
	if (!manifest.id) throw new Error("Manifest id not defined");
	if (/[^\w-_.]/.test(manifest.id)) throw new Error("Manifest ID Invalid");
	if (manifest.name != null) manifest.name = String(manifest.name);
	if (!manifest.name) throw new Error("Manifest name not defined");
	if (manifest.description != null) manifest.description = String(manifest.description);
	if (manifest.readme != null) manifest.readme = String(manifest.readme);
	if (manifest.icon != null) manifest.icon = String(manifest.icon);
	if (manifest.main != null) manifest.main = String(manifest.main);
	if (manifest.version != null) manifest.version = String(manifest.version);
	if (manifest.target_engine != null) manifest.target_engine = String(manifest.target_engine);
	if (manifest.author != null) manifest.author = String(manifest.author);
	if (manifest.homepage != null) manifest.homepage = String(manifest.homepage);
	if (manifest.license != null) manifest.license = String(manifest.license);
	if (Array.isArray(manifest.categories)) manifest.categories = manifest.categories.map((categorie) => String(categorie));
	else manifest.categories = [];
	if (Array.isArray(manifest.tags)) manifest.tags = manifest.tags.map((tag) => String(tag));
	else manifest.tags = [];
	if (Array.isArray(manifest.grant)) manifest.grant = manifest.grant.filter((grant) => GRANTS.includes(grant));
	else manifest.grant = [];
	manifest.contributes = parseContributes(manifest.contributes);
};
var verifyManifest = async (extensionPath, manifest) => {
	formatManifest(manifest);
	trimManifestStringFields(manifest);
	manifest.icon = manifest.icon ? await buildPath(extensionPath, manifest.icon).catch(() => "") : "";
	if (manifest.icon) {
		if (availableIcons.includes(require_nodejs.extname(manifest.icon))) manifest.icon = await extensionState.remoteFuncs.createExtensionIconPublicPath(extensionPath, manifest.icon);
		else manifest.icon = "";
	}
	manifest.main = await buildPath(extensionPath, manifest.main);
	if (!manifest.main) throw new Error("Main enter not defined");
	return manifest;
};
// ../app/modules/worker/extensionService/shared/index.ts
var FILE_EXT_NAME = `.${require_nodejs.EXTENSION.pkgExtName}`;
var FILE_EXT_NAME_EXP = new RegExp(`\\.${require_nodejs.EXTENSION.pkgExtName}$`, "i");
var parseExtension$1 = async (extensionPath) => {
	const manifest = await node_fs.default.promises.readFile(require_nodejs.joinPath(extensionPath, require_nodejs.EXTENSION.mainifestName)).then(async (buf) => {
		return verifyManifest(extensionPath, JSON.parse(buf.toString("utf-8")));
	}).catch((err) => {
		console.log(err);
		return null;
	});
	if (!manifest) return null;
	return {
		id: manifest.id,
		name: manifest.name,
		description: manifest.description,
		readme: manifest.readme,
		icon: manifest.icon,
		version: manifest.version,
		target_engine: manifest.target_engine,
		author: manifest.author,
		homepage: manifest.homepage,
		license: manifest.license,
		categories: manifest.categories,
		tags: manifest.tags,
		grant: manifest.grant,
		contributes: manifest.contributes,
		directory: extensionPath,
		i18nMessages: await buildExtensionI18nMessage$1(extensionPath),
		dataDirectory: require_nodejs.joinPath(extensionState.dataDir, manifest.id),
		enter: manifest.main,
		enabled: true,
		installedTimestamp: Date.now(),
		updatedTimestamp: Date.now(),
		loaded: false,
		loadTimestamp: 0,
		removed: false,
		publicKey: manifest.publicKey ?? "",
		internal: false
	};
};
var getCompareVersion = (target) => {
	if (require_nodejs.compareVersions("1.4.0", target) < 0) return -1;
	const targetParts = parseInt(target.split(".")[0]);
	const currentParts = parseInt(require_nodejs.EXTENSION_ENGINE.split(".")[0]);
	if (Number.isNaN(targetParts) || Number.isNaN(currentParts)) return 0;
	return currentParts > targetParts ? 1 : 0;
};
var getCompareVersionMessage = (target) => {
	switch (getCompareVersion(target)) {
		case 1: return i18n.t("extension.incompatible_new_engine");
		case -1: return i18n.t("extension.incompatible_old_engine");
		default: return "";
	}
};
var saveExtensionsSetting = async (extensions) => {
	return node_fs.default.promises.writeFile(extensionState.configFilePath, JSON.stringify(extensions.map((ext) => ({
		id: ext.id,
		name: ext.name,
		enabled: ext.enabled,
		installedTimestamp: ext.installedTimestamp,
		updatedTimestamp: ext.updatedTimestamp,
		removed: ext.removed
	}))));
};
var removeExtensions = async (extensions) => {
	while (extensions.length) {
		const ext = extensions.shift();
		await unloadConfig(ext);
		await Promise.all([require_nodejs.removePath(ext.directory).catch(() => {}), require_nodejs.removePath(ext.dataDirectory).catch(() => {})]);
	}
};
var loadingExtensions = /* @__PURE__ */ new Map();
var loadExtension$1 = async (extension) => {
	const loading = loadingExtensions.get(extension.id);
	if (loading) return loading;
	const task = loadExtensionInner(extension);
	loadingExtensions.set(extension.id, task);
	try {
		await task;
	} finally {
		loadingExtensions.delete(extension.id);
	}
};
var loadExtensionInner = async (extension) => {
	extensionEvent.loading(extension.id);
	extension.errorMessage = "";
	extension.loaded = false;
	let runTotalTime;
	try {
		if (extension.internal) runTotalTime = await loadExtension(extension);
		else {
			if (extension.target_engine) {
				const msg = getCompareVersionMessage(extension.target_engine);
				if (msg) throw new Error(msg);
			}
			const vmState = await createVmConetxt(extension, extensionState.preloadScript);
			await setupVmContext(vmState);
			try {
				runTotalTime = await runExtension(vmState.vmContext, vmState.extension);
			} catch (err) {
				handlePreloadCall("logcat", {
					id: extension.id,
					type: "error",
					timestamp: Date.now(),
					message: `${err.message}\n${err.stack ?? ""}`,
					name: extension.name
				}, vmState.logcat);
				throw err;
			}
		}
	} catch (err) {
		console.error("load extension error: ", err);
		extension.errorMessage = err.message;
		extensionEvent.loadError(extension.id, err.message);
		return;
	}
	extension.loadTimestamp = runTotalTime;
	extension.loaded = true;
	extensionEvent.loaded(extension.id, runTotalTime);
};
var stopRunExtension = async (extension) => {
	if (extension.internal) throw new Error("Internal extensions cannot be stopped");
	extensionEvent.stoping(extension.id);
	await destroyContext(extension.id);
	extension.loaded = false;
	extensionEvent.stopped(extension.id);
	return false;
};
var downloadExtensionFile = async (url, bundlePath) => {
	return eachMirror(null, url, url, async (url) => {
		await require_download.simpleDownload(url, bundlePath, { proxy: extensionState.proxy.host ? {
			host: extensionState.proxy.host,
			port: extensionState.proxy.port ? Number(extensionState.proxy.port) : extensionState.proxy.host.startsWith("https") ? 443 : 80
		} : void 0 }).catch(async (err) => {
			await require_nodejs.removePath(bundlePath);
			throw err;
		});
	});
};
var downloadExtension = async (url, manifest) => {
	if (!require_nodejs.isUrl(url)) {
		const stats = await require_nodejs.getFileStats(url);
		if (!stats) throw new Error(`Invalid extension path: ${url}`);
		if (stats.isFile()) {
			if (await require_nodejs.checkFile(url)) {
				if (extensionState.tempDir == require_nodejs.dirname(url)) return url;
				const tempPath = require_nodejs.joinPath(extensionState.tempDir, require_nodejs.basename(url));
				await require_nodejs.copyFile(url, tempPath);
				return tempPath;
			}
		} else if (await require_nodejs.checkPath(url)) {
			if (extensionState.tempDir == require_nodejs.dirname(url)) return url;
			const tempPath = require_nodejs.joinPath(extensionState.tempDir, require_nodejs.basename(url));
			await require_nodejs.copyFile(url, tempPath);
			return tempPath;
		}
		throw new Error(`Unable to read the path: ${url}`);
	}
	const bundlePath = require_nodejs.joinPath(extensionState.tempDir, `${require_nodejs.toSha256((manifest === null || manifest === void 0 ? void 0 : manifest.id) ?? require_nodejs.generateId())}${FILE_EXT_NAME}`);
	await downloadExtensionFile(url, bundlePath);
	if (manifest === null || manifest === void 0 ? void 0 : manifest.sha256) {
		if (await require_nodejs.fileSha256(bundlePath) !== manifest.sha256) {
			await require_nodejs.removePath(bundlePath);
			throw new Error("Downloaded file hash does not match the manifest");
		}
	}
	return bundlePath;
};
var verifyExtension = async (unpackDir) => {
	const sigFilePath = require_nodejs.joinPath(unpackDir, require_nodejs.EXTENSION.signFileName);
	let extBundleFilePath = require_nodejs.joinPath(unpackDir, require_nodejs.EXTENSION.extBundleFileName);
	const pubKey = await Promise.all([node_fs.default.promises.readFile(sigFilePath).then(async (buf) => {
		const [sign, pubKey] = buf.toString("utf-8").split("\n");
		return [sign, pubKey];
	}).catch((err) => {
		console.log(err);
		return null;
	}), node_fs.default.promises.readFile(extBundleFilePath).catch((err) => {
		console.log(err);
		extBundleFilePath = "";
		return null;
	})]).then(async ([signInfo, extData]) => {
		if (signInfo && extData) {
			if (!verifySignature(extData, `${require_nodejs.EXTENSION.publicKeyHeader}${signInfo[1]}${require_nodejs.EXTENSION.publicKeyFooter}`, signInfo[0])) throw new Error("Verification failed");
			return signInfo[1];
		}
		return "";
	});
	let extDir;
	if (extBundleFilePath) {
		extDir = extBundleFilePath.replace(new RegExp(`${require_nodejs.extnameRaw(require_nodejs.EXTENSION.extBundleFileName).replaceAll(".", "\\.")}$`), "");
		await require_nodejs.createDir(extDir);
		const { unpack } = await require_preload_helper.__vitePreload(async () => {
			const { unpack } = await Promise.resolve().then(() => require("./tar.js"));
			return { unpack };
		}, void 0, {}.url);
		await unpack(extBundleFilePath, extDir).catch(async (err) => {
			await require_nodejs.removePath(extDir);
			throw err;
		});
	} else extDir = unpackDir;
	if (!await parseExtension$1(extDir)) throw new Error("Invalid Extension");
	const mainifestPath = require_nodejs.joinPath(extDir, require_nodejs.EXTENSION.mainifestName);
	const manifest = JSON.parse((await node_fs.default.promises.readFile(mainifestPath)).toString("utf-8"));
	manifest.publicKey = pubKey;
	await node_fs.default.promises.writeFile(mainifestPath, JSON.stringify(manifest));
	return extDir;
};
var unpackExtension = async (bundlePath) => {
	if (require_nodejs.extname(bundlePath) != FILE_EXT_NAME) {
		var _await$getFileStats;
		if ((_await$getFileStats = await require_nodejs.getFileStats(bundlePath)) === null || _await$getFileStats === void 0 ? void 0 : _await$getFileStats.isDirectory()) return verifyExtension(bundlePath);
		throw new Error(`Unknown file type: ${bundlePath}`);
	}
	const targetDir = bundlePath.replace(FILE_EXT_NAME_EXP, "");
	if (await require_nodejs.checkFile(targetDir)) await require_nodejs.removePath(targetDir);
	await require_nodejs.createDir(targetDir);
	const { unpack } = await require_preload_helper.__vitePreload(async () => {
		const { unpack } = await Promise.resolve().then(() => require("./tar.js"));
		return { unpack };
	}, void 0, {}.url);
	await unpack(bundlePath, targetDir).catch(async (err) => {
		await require_nodejs.removePath(targetDir);
		throw err;
	});
	return verifyExtension(targetDir);
};
var backupExtension = async (extensionDir) => {
	const newPath = require_nodejs.joinPath(extensionState.tempDir, `${require_nodejs.basename(extensionDir)}.bak`);
	await require_nodejs.removePath(newPath).catch(() => {});
	if (!await require_nodejs.renamePath(extensionDir, newPath)) throw new Error(`Could not rename extension: ${extensionDir}`);
	return newPath;
};
var restoreExtension = async (extensionDir) => {
	const newPath = require_nodejs.joinPath(extensionState.extensionDir, require_nodejs.basename(extensionDir.replace(/\.bak$/, "")));
	await require_nodejs.removePath(newPath).catch(() => {});
	if (!await require_nodejs.renamePath(extensionDir, newPath)) throw new Error(`Could not rename extension: ${extensionDir}`);
	return newPath;
};
var mvExtension = async (tempExtension) => {
	if (require_nodejs.dirname(tempExtension.directory) == extensionState.extensionDir) return tempExtension.directory;
	const newPath = require_nodejs.joinPath(extensionState.extensionDir, `${tempExtension.id}_${tempExtension.version}`);
	if (!await require_nodejs.renamePath(tempExtension.directory, newPath)) throw new Error(`Could not rename extension: ${tempExtension.directory}`);
	return newPath;
};
var readMessageFile = async (filePath) => {
	return node_fs.default.promises.readFile(filePath).then((data) => {
		const messages = JSON.parse(data.toString("utf-8"));
		for (const [key, val] of Object.entries(messages)) if (typeof val != "string") delete messages[key];
		return messages;
	}).catch(() => ({}));
};
var buildExtensionI18nMessage$1 = async (extensionDir) => {
	let fallbackPath = require_nodejs.joinPath(extensionDir, "i18n/en-us.json");
	let targetPath = require_nodejs.joinPath(extensionDir, `i18n/${extensionState.locale}.json`);
	const [fallbackMessage, targetMessage] = await Promise.all([readMessageFile(fallbackPath), readMessageFile(targetPath)]);
	return {
		...fallbackMessage,
		...targetMessage
	};
};
var updateResourceList = () => {
	const resourceList = {
		resources: {},
		listProvider: [],
		commands: []
	};
	for (const ext of extensionState.extensions) {
		if (!ext.loaded) continue;
		if (ext.contributes.resource) for (const res of ext.contributes.resource) for (const action of res.resource) {
			let list = resourceList.resources[action];
			if (!list) {
				list = [];
				resourceList.resources[action] = list;
			}
			list.push({
				extensionId: ext.id,
				id: res.id,
				name: res.name
			});
		}
		if (ext.contributes.listProviders) for (const provider of ext.contributes.listProviders) resourceList.listProvider.push({
			extensionId: ext.id,
			id: provider.id,
			name: provider.name,
			description: provider.description,
			form: provider.form,
			fileSortable: provider.fileSortable
		});
		if (ext.contributes.commands) for (const command of ext.contributes.commands) resourceList.commands.push({
			extensionId: ext.id,
			extensionName: ext.name,
			fullCommand: `${ext.id}:${command.command}`,
			command: command.command,
			name: command.name,
			description: command.description,
			hidden: command.hidden
		});
	}
	extensionState.resourceList = resourceList;
	extensionEvent.resourceUpdated(resourceList);
};
var updateResourceListThrottle = require_nodejs.throttle(updateResourceList, 500);
var buildExtensionSettings = async () => {
	if (extensionState.extensionSettings) return extensionState.extensionSettings;
	const list = [];
	for (const ext of extensionState.extensions) {
		if (!ext.contributes.settings) continue;
		const extSetting = {
			id: ext.id,
			name: ext.name,
			internal: ext.internal,
			settingItems: []
		};
		const configs = await getConfig(ext);
		for (const item of ext.contributes.settings) {
			const s = {
				...item,
				value: configs[item.field] ?? item.default
			};
			switch (item.type) {
				case "configCheckbox":
				case "configCheckboxMultiple": {
					const enumConfig = configs[item.enumConfigFiled] ?? [];
					s.enum = Array.isArray(enumConfig) ? enumConfig.map((v) => {
						return {
							name: v[item.enumNameFiled],
							value: v[item.enumFiled],
							description: item.enumDescriptionFiled ? v[item.enumDescriptionFiled] : void 0,
							raw: v
						};
					}) : [];
					break;
				}
			}
			extSetting.settingItems.push(s);
		}
		list.push(extSetting);
	}
	extensionState.extensionSettings = list;
	return list;
};
var getExtensionConfigValues = async (id, fields) => {
	const targetExt = extensionState.extensions.find((ext) => ext.id == id);
	if (!targetExt) throw new Error("extension not found");
	const configs = await getConfig(targetExt);
	const result = {};
	for (const field of fields) result[field] = configs[field];
	return result;
};
var updateExtensionSettings = async (id, config) => {
	var _extensionState$exten;
	const targetExt = extensionState.extensions.find((ext) => ext.id == id);
	if (!targetExt) throw new Error("extension not found");
	const newConfig = {
		...await getConfig(targetExt),
		...config
	};
	await saveConfig(targetExt, newConfig);
	extensionEvent.extenstionSettingUpdated(id, Object.keys(config), config);
	if (targetExt.loaded && !targetExt.internal) sendConfigUpdatedEvent(id, Object.keys(config), config);
	const targetSetting = (_extensionState$exten = extensionState.extensionSettings) === null || _extensionState$exten === void 0 ? void 0 : _extensionState$exten.find((s) => s.id == targetExt.id);
	if (targetSetting) {
		const keys = Object.keys(config);
		for (const item of targetSetting.settingItems) {
			if (keys.includes(item.field)) item.value = config[item.field];
			if (item.type == "configCheckbox" || item.type == "configCheckboxMultiple") {
				if (keys.includes(item.enumConfigFiled)) {
					const enumConfig = newConfig[item.enumConfigFiled] ?? [];
					item.enum = Array.isArray(enumConfig) ? enumConfig.map((v) => {
						return {
							...item,
							name: v[item.enumNameFiled],
							value: v[item.enumFiled],
							description: item.enumDescriptionFiled ? v[item.enumDescriptionFiled] : void 0,
							raw: v
						};
					}) : [];
					if (item.type == "configCheckbox") {
						if (item.value !== void 0 && !item.enum.some((v) => v.value === item.value)) item.value = item.default;
					} else if (item.type == "configCheckboxMultiple") {
						if (item.value !== void 0) {
							const enumValues = item.enum.map((e) => e.value);
							item.value = item.value.filter((v) => enumValues.includes(v));
						}
					}
				}
			}
		}
	}
};
var getExtensionLastLogs = async (extId) => {
	if (extId == null) return (await Promise.all(extensionState.extensions.filter((ext) => ext.enabled).map(async (ext) => {
		return {
			logs: await require_Event.readLastLines(require_nodejs.joinPath(ext.dataDirectory, require_nodejs.EXTENSION.logFileName), 100),
			id: ext.id,
			name: ext.name
		};
	}))).filter((log) => log.logs);
	const ext = extensionState.extensions.find((ext) => ext.id == extId);
	if (!ext) throw new Error("extension not found");
	return [{
		logs: await require_Event.readLastLines(require_nodejs.joinPath(ext.dataDirectory, require_nodejs.EXTENSION.logFileName), 100),
		id: ext.id,
		name: ext.name
	}];
};
var clearExtensionLogs = async (extId) => {
	if (extId == null) {
		await Promise.all(extensionState.extensions.filter((ext) => ext.enabled).map(async (ext) => {
			const logPath = require_nodejs.joinPath(ext.dataDirectory, require_nodejs.EXTENSION.logFileName);
			if (await require_nodejs.checkFile(logPath)) await node_fs.default.promises.writeFile(logPath, "");
		}));
		return;
	}
	const ext = extensionState.extensions.find((ext) => ext.id == extId);
	if (!ext) throw new Error("extension not found");
	const logPath = require_nodejs.joinPath(ext.dataDirectory, require_nodejs.EXTENSION.logFileName);
	if (await require_nodejs.checkFile(logPath)) await node_fs.default.promises.writeFile(logPath, "");
};
// ../app/modules/worker/extensionService/internalExtension/extensions/webdav/shared.ts
var logcat = {};
var hostContext = {};
var initHostContext = (_hostContext) => {
	Object.assign(logcat, _hostContext.logcat);
	Object.assign(hostContext, _hostContext);
};
// ../app/modules/worker/extensionService/internalExtension/extensions/webdav/utils.ts
var getServers = async () => {
	let config = (await hostContext.getConfigs(["servers"]))[0] || "";
	const randomStr = require_nodejs.generateId();
	return config.trim().split("\n").filter((line) => line.trim().length > 0).map((line) => {
		line = line.trim();
		line = line.replaceAll("\\,", randomStr);
		let [_url = "", _username = "", _password = ""] = line.split(",").map((part) => part.replaceAll(randomStr, ",").trim());
		if (_url.endsWith("/")) _url = _url.slice(0, -1);
		return {
			url: _url,
			username: _username,
			password: _password
		};
	});
};
var saveServers = async (servers) => {
	const config = servers.map((server) => {
		const url = server.url.replaceAll(",", "\\,");
		const username = server.username.replaceAll(",", "\\,");
		const password = server.password.replaceAll(",", "\\,");
		return `${url}, ${username}${password ? `, ${password}` : ""}`;
	}).join("\n");
	await hostContext.setConfigs({ servers: config });
};
var getPassword = async (url, username) => {
	var _servers$find;
	return ((_servers$find = (await getServers()).find((server) => server.url === url && server.username === username)) === null || _servers$find === void 0 ? void 0 : _servers$find.password) || "";
};
var getEnabledCache = async () => {
	return (await hostContext.getConfigs(["enabledCache"]))[0] == true;
};
var getEnabledDebugLog = async () => {
	return (await hostContext.getConfigs(["enabledDebugLog"]))[0] == true;
};
var savePassword = async (url, username, password) => {
	const servers = await getServers();
	const server = servers.find((server) => server.url === url && server.username === username);
	if (server) server.password = password;
	else servers.push({
		url,
		username,
		password
	});
	await saveServers(servers);
	hostContext.showMessage(hostContext.i18n.t("exts.webdav.form.message.save_password_success"));
};
var verifyForm = async (listInfo) => {
	if (typeof listInfo.url !== "string" || !require_nodejs.isUrl(listInfo.url)) throw new Error(hostContext.i18n.t("exts.webdav.form.error.invalid_url"));
	if (listInfo.url.endsWith("/")) listInfo.url = listInfo.url.slice(0, -1);
	return {
		url: listInfo.url,
		username: listInfo.username || "",
		password: listInfo.password || "",
		path: ""
	};
};
var getWebDAVOptionsByListInfo = async (listInfo) => {
	const options = await verifyForm(listInfo);
	options.password = await getPassword(options.url, options.username);
	options.path = encodeURI(listInfo.directory || "/");
	return options;
};
var getWebDAVOptionsByMusicInfo = async (musicInfo) => {
	const options = await verifyForm(musicInfo.meta);
	if (!musicInfo.meta.path || typeof musicInfo.meta.path !== "string") throw new Error("no path in musicInfo.meta");
	options.password = await getPassword(options.url, options.username);
	options.path = musicInfo.meta.path;
	return options;
};
var debugLog = async (logMessage) => {
	try {
		if (!await getEnabledDebugLog()) return;
		logcat.debug("WebDAVClient", logMessage);
	} catch {}
};
// ../app/modules/worker/extensionService/internalExtension/extensions/webdav/webdav.ts
var cache = require_preload_helper.createCache({
	max: 80,
	ttl: 6e4,
	updateAgeOnGet: true
});
var createWebDAVClient = (options) => {
	return new require_webdav_client.WebDAVClient({
		baseUrl: options.url,
		username: options.username,
		password: options.password,
		onError(err) {
			logcat.error("WebDAVClient", err);
		},
		async onDebugLog(logMessage) {
			debugLog(logMessage);
		}
	});
};
var buildWebDAVError = (options, err) => {
	if (err.message.startsWith("401")) {
		if (!options.password) return Error(hostContext.i18n.t("exts.webdav.form.error.no_password"));
		return Error(hostContext.i18n.t("exts.webdav.form.error.invalid_password"));
	}
	return err;
};
var setPassword = async (options) => {
	const password = await hostContext.showInputBox({
		placeholder: hostContext.i18n.t("exts.webdav.form.input.password_placeholder"),
		title: hostContext.i18n.t("exts.webdav.form.input.password_title"),
		prompt: options.password ? hostContext.i18n.t("exts.webdav.form.error.invalid_password_prompt") : hostContext.i18n.t("exts.webdav.form.error.no_password_prompt"),
		async validateInput(value) {
			return createWebDAVClient({
				...options,
				password: value
			}).ls(options.path).then(() => {
				return null;
			}).catch(async (err) => {
				if (err.message.startsWith("401")) {
					if (!value) return hostContext.i18n.t("exts.webdav.form.error.no_password_prompt");
					return hostContext.i18n.t("exts.webdav.form.error.invalid_password_prompt");
				}
				return null;
			});
		}
	});
	await savePassword(options.url, options.username, password).catch((err) => {
		logcat.error("setPassword error", err);
		throw err;
	});
	options.password = password;
};
var testDir = async (options) => {
	await createWebDAVClient(options).ls(options.path).catch(async (err) => {
		if (err.message.startsWith("401")) {
			if (await setPassword(options).catch(() => 1) !== 1) {
				await require_nodejs.sleep(500);
				return testDir(options);
			}
			if (!options.password) throw Error(hostContext.i18n.t("exts.webdav.form.error.test_no_password"));
			throw Error(hostContext.i18n.t("exts.webdav.form.error.test_invalid_password"));
		}
		throw buildWebDAVError(options, err);
	});
};
var nextLenMap = {
	0: 8192,
	[8192]: 16384,
	[16384]: 32768,
	[32768]: 65536,
	[65536]: 98304,
	[98304]: 131072,
	[131072]: 196608,
	[196608]: 262144
};
var MAX_META_LENGTH = 131072;
var MAX_TAG_SIZE = nextLenMap[196608] * 3;
var requestParseMetadata = async ({ webDAVClient, path, mimeType, isMetaOnly = false, needCache = false, data = Buffer.alloc(0), preLength = 0, tagSize, emptyMeta = false, ext = require_nodejs.extname(path).replace(/^\./, "") }) => {
	if (cache.has(path)) return cache.get(path);
	let nextLength = nextLenMap[preLength];
	if (tagSize) nextLength = tagSize;
	else if (!nextLength || isMetaOnly && emptyMeta && nextLength > MAX_META_LENGTH) return null;
	debugLog(`try length: ${nextLength}`);
	data = Buffer.concat([data, await webDAVClient.getPartial(path, preLength, nextLength - 1)]);
	const metaHead = await require_char.parseBufferMetadata(data, mimeType, ext).catch((err) => {
		debugLog(`parseBufferMetadata error: ${err.message}`);
		if (err.message.includes("exceeds remaining file")) {
			if (tagSize) tagSize = 0;
			else {
				var _exec;
				const _tagSize = parseInt(((_exec = /tag size (\d+)/.exec(err.message)) === null || _exec === void 0 ? void 0 : _exec[1]) || "0", 10);
				if (_tagSize > 0 && _tagSize < MAX_TAG_SIZE) tagSize = _tagSize + nextLength;
			}
		}
		return null;
	});
	if (metaHead) {
		if (metaHead.name || metaHead.singer || metaHead.albumName) {
			if (needCache) cache.set(path, metaHead);
			return metaHead;
		}
		emptyMeta = true;
	}
	return requestParseMetadata({
		webDAVClient,
		path,
		mimeType,
		isMetaOnly,
		needCache,
		data,
		preLength: nextLength,
		tagSize,
		emptyMeta,
		ext
	});
};
var requestParseMetadataPromises = /* @__PURE__ */ new Map();
var handleParseMetadata = async (opts) => {
	if (cache.has(opts.path)) return cache.get(opts.path);
	if (requestParseMetadataPromises.has(opts.path)) return requestParseMetadataPromises.get(opts.path);
	const promise = requestParseMetadata(opts).finally(() => {
		requestParseMetadataPromises.delete(opts.path);
	});
	requestParseMetadataPromises.set(opts.path, promise);
	return promise;
};
var buildMetaLog = (meta) => {
	if (!meta) return "meta is null";
	const { pic, ...rest } = meta;
	return `${JSON.stringify(rest)}, pic: ${pic ? `format: ${pic.format}, size: ${pic.data.byteLength}` : "null"}`;
};
var parseMusicMetadata = async (options, path, fileSize, ext = require_nodejs.extname(path).replace(/^\./, "")) => {
	const webDAVClient = createWebDAVClient(options);
	const mimeType = require_preload_helper.getMimeType(require_nodejs.basename(path));
	const metaHead = await handleParseMetadata({
		webDAVClient,
		path,
		mimeType,
		isMetaOnly: true,
		needCache: true
	});
	debugLog(`metaHead: ${buildMetaLog(metaHead)}`);
	if ((metaHead === null || metaHead === void 0 ? void 0 : metaHead.name) || (metaHead === null || metaHead === void 0 ? void 0 : metaHead.singer) || (metaHead === null || metaHead === void 0 ? void 0 : metaHead.albumName)) return metaHead;
	if (!fileSize) {
		const headers = await webDAVClient.getHead(path);
		fileSize = parseInt(headers["content-length"] || "0", 10);
		if (isNaN(fileSize) || !fileSize) {
			logcat.error("Get file size error", path, headers);
			return null;
		}
	}
	const data = await webDAVClient.getPartial(path, fileSize - 32768);
	const metaTail = await require_char.parseBufferMetadata(data, mimeType, ext).catch((err) => {
		debugLog(`parseBufferMetadata error: ${err.message}`);
		return null;
	});
	debugLog(`metaTail: ${buildMetaLog(metaTail)}`);
	if ((metaTail === null || metaTail === void 0 ? void 0 : metaTail.name) || (metaTail === null || metaTail === void 0 ? void 0 : metaTail.singer) || (metaTail === null || metaTail === void 0 ? void 0 : metaTail.albumName)) return metaTail;
	return null;
};
var getMusicUrl = async (options, path) => {
	if (!path || typeof path !== "string") throw new Error("invalid path");
	const [url, reqOpts] = createWebDAVClient(options).getRequestOptions(path);
	return hostContext.createProxyUrl(url, reqOpts, await getEnabledCache()).catch((err) => {
		logcat.error("create proxy url error", err);
		throw err;
	});
};
var tryPicExt = [
	".jpg",
	".jpeg",
	".png"
];
var getDirCoverPic = async (webDAVClient, path) => {
	const filePath = new RegExp(`\\${require_nodejs.extnameRaw(path)}$`);
	for await (const ext of tryPicExt) {
		const picPath = path.replace(filePath, ext);
		const [url, reqOpts] = webDAVClient.getRequestOptions(picPath);
		if (await hostContext.createProxyUrl(url, reqOpts, await getEnabledCache()).catch(() => null)) return picPath;
	}
	return null;
};
var getDirNamePic = async (webDAVClient, path) => {
	const filePath = new RegExp(`\\${require_nodejs.extnameRaw(path)}$`);
	for await (const ext of tryPicExt) {
		const picPath = path.replace(filePath, ext);
		const [url, reqOpts] = webDAVClient.getRequestOptions(picPath);
		if (await hostContext.createProxyUrl(url, reqOpts, await getEnabledCache()).catch(() => null)) return picPath;
	}
	return null;
};
var getMusicPic = async (options, path) => {
	const webDAVClient = createWebDAVClient(options);
	let pic = await getDirNamePic(webDAVClient, path);
	if (pic) return pic;
	const metaHead = await handleParseMetadata({
		webDAVClient,
		path,
		mimeType: require_preload_helper.getMimeType(require_nodejs.basename(path)),
		isMetaOnly: false,
		needCache: true
	});
	if (metaHead === null || metaHead === void 0 ? void 0 : metaHead.pic) {
		const filePath = new RegExp(`\\${require_nodejs.extnameRaw(path)}$`);
		const [type, ext] = metaHead.pic.format.split("/");
		if (type == "image") {
			const [url] = webDAVClient.getRequestOptions(path.replace(filePath, `.${ext}`));
			return hostContext.writeProxyCache(url, metaHead.pic.data);
		}
	}
	pic = await getDirCoverPic(webDAVClient, path);
	if (pic) return pic;
	throw new Error("get pic failed");
};
var getMusicLyric = async (options, path) => {
	const webDAVClient = createWebDAVClient(options);
	const lrcPath = path.replace(new RegExp(`\\${require_nodejs.extnameRaw(path)}$`), ".lrc");
	const data = await webDAVClient.get(lrcPath).catch(() => null);
	if (data) {
		const lrc = await require_char.decodeString(data);
		if (lrc && !require_nodejs.isLikelyGarbage(lrc)) return lrc;
	}
	const metaHead = await handleParseMetadata({
		webDAVClient,
		path,
		mimeType: require_preload_helper.getMimeType(require_nodejs.basename(path)),
		isMetaOnly: false,
		needCache: true
	});
	return (metaHead === null || metaHead === void 0 ? void 0 : metaHead.lyric) || null;
};
// ../app/modules/worker/extensionService/internalExtension/extensions/webdav/listProviderAction.ts
var listCache = require_preload_helper.createCache({ ttl: 6e5 });
var musicCache = {
	cache: /* @__PURE__ */ new Map(),
	ttl: 12e4,
	runClean() {
		const now = performance.now();
		for (const [key, [time]] of this.cache) {
			if (now - time < this.ttl) continue;
			this.cache.delete(key);
		}
	},
	runCleanThrottled: require_nodejs.debounce(() => {
		musicCache.runClean();
	}, 121e3),
	set(key, value) {
		this.cache.set(key, [performance.now(), value]);
		this.runCleanThrottled();
	},
	get(key) {
		var _this$cache$get;
		return (_this$cache$get = this.cache.get(key)) === null || _this$cache$get === void 0 ? void 0 : _this$cache$get[1];
	},
	has(key) {
		return this.cache.has(key);
	}
};
var MAX_DEEP = 5;
var generateId = (extId, source, options, item) => {
	return `${extId}_${source}_${options.username}_${options.url}_${item.path}`;
};
var getDirFiles = async (opts, deep = 0) => {
	debugLog(`getDirFiles: [${opts.path}] deep: ${deep}`);
	const buildMusicIds = async (list) => {
		const dirs = [];
		let items = [];
		for (const item of list) if (item.isDir) {
			if (opts.isIncludeDir && deep < MAX_DEEP) dirs.push(item.path);
		} else if (item.size > 0 && require_char.isMusicFile(item.name)) {
			const path = generateId(opts.extId, opts.source, opts.webDAVClientOptions, item);
			musicCache.set(path, item);
			items.push({
				...item,
				id: path
			});
		}
		if (dirs.length) for (const dir of dirs) {
			const subItems = await getDirFiles({
				...opts,
				path: dir
			}, deep + 1);
			items = items.concat(subItems);
		}
		return items;
	};
	return buildMusicIds(opts.useCache && listCache.has(opts.path) ? listCache.get(opts.path) : await opts.webDAVClient.ls(opts.path).then((list) => {
		listCache.set(opts.path, list);
		return list;
	}).catch((err) => {
		logcat.error("WebDAV list error", err);
		throw buildWebDAVError(opts.webDAVClientOptions, err);
	}));
};
var getListMusicIds = async (webDAVClientOptions, extId, source, path, isIncludeDir, useCache = false) => {
	return (await getDirFiles({
		webDAVClient: createWebDAVClient(webDAVClientOptions),
		webDAVClientOptions,
		extId,
		source,
		path,
		isIncludeDir,
		useCache
	})).map((item) => item.id);
};
var sortMusics = (musics, files, type) => {
	const idMap = /* @__PURE__ */ new Set();
	for (const music of musics) idMap.add(music.id);
	let sortedFiles = [...files];
	const ids = [];
	switch (type) {
		case "ctime_asc":
			sortedFiles.sort((a, b) => {
				return a.creationDate - b.creationDate;
			});
			break;
		case "ctime_desc":
			sortedFiles.sort((a, b) => {
				return b.creationDate - a.creationDate;
			});
			break;
		case "mtime_asc":
			sortedFiles.sort((a, b) => {
				return a.lastModified - b.lastModified;
			});
			break;
		case "mtime_desc":
			sortedFiles.sort((a, b) => {
				return b.lastModified - a.lastModified;
			});
			break;
		case "size_asc":
			sortedFiles.sort((a, b) => {
				return a.size - b.size;
			});
			break;
		case "size_desc": sortedFiles.sort((a, b) => {
			return b.size - a.size;
		});
	}
	for (const { id } of sortedFiles) if (idMap.has(id)) ids.push(id);
	return ids;
};
var listProviderActions = {
	async createList(params) {
		debugLog(`createList: ${JSON.stringify(params)}`);
		await testDir(await getWebDAVOptionsByListInfo(params.data.meta));
	},
	async deleteList(params) {
		debugLog(`deleteList: ${JSON.stringify(params)}`);
	},
	async updateList(params) {
		debugLog(`updateList: ${JSON.stringify(params)}`);
		await testDir(await getWebDAVOptionsByListInfo(params.data.meta));
	},
	async sortListMusics({ data }) {
		debugLog("sortListMusics");
		const webDAVClientOptions = await getWebDAVOptionsByListInfo(data.list.meta);
		const items = await getDirFiles({
			webDAVClient: createWebDAVClient(webDAVClientOptions),
			webDAVClientOptions,
			extId: data.list.meta.extensionId,
			source: data.list.meta.source,
			path: webDAVClientOptions.path,
			isIncludeDir: data.list.meta.includeSubDir || false,
			useCache: false
		});
		return sortMusics(data.musics, items, data.type);
	},
	async removeListMusics(params) {
		debugLog(`removeListMusics: ${JSON.stringify(params)}`);
		if (params.data.musics.length > 1) {
			if (await hostContext.showMessage(hostContext.i18n.t("exts.webdav.list_provider.local_list_remove_music_files_confirm", {
				name: params.data.list.name,
				count: params.data.musics.length
			}), {
				type: "warning",
				modal: true,
				title: hostContext.i18n.t("exts.webdav.list_provider.local_list_remove_music_files_confirm_title"),
				buttons: [{ text: hostContext.i18n.t("cancel_button_text_2") }, { text: hostContext.i18n.t("confirm_button_text") }]
			}) != 1) throw new Error(hostContext.i18n.t("exts.webdav.list_provider.local_list_remove_music_files_cancelled"));
		}
		const options = await getWebDAVOptionsByListInfo(params.data.list.meta);
		const webDAVClient = createWebDAVClient(options);
		for (const musicInfo of params.data.musics) {
			if (!musicInfo.meta.path || typeof musicInfo.meta.path !== "string") continue;
			await webDAVClient.rm(musicInfo.meta.path).catch((err) => {
				logcat.error("WebDAV remove file error", err);
				throw buildWebDAVError(options, err);
			});
		}
	},
	async getListMusicIds({ extensionId, data }) {
		const options = await getWebDAVOptionsByListInfo(data.meta);
		return await getListMusicIds(options, data.meta.extensionId, data.meta.source, options.path, data.meta.includeSubDir || false, false);
	},
	async getMusicInfoByIds({ data }) {
		debugLog(`getMusicInfoByIds: ${JSON.stringify(data)}`);
		const options = await getWebDAVOptionsByListInfo(data.list.meta);
		await getListMusicIds(options, data.list.meta.extensionId, data.list.meta.source, options.path, data.list.meta.includeSubDir || false, true);
		return {
			musics: data.ids.map((id) => {
				const item = musicCache.get(id);
				if (!item) return null;
				const lastDotIndex = item.name.lastIndexOf(".");
				return {
					id,
					name: item.name.substring(0, lastDotIndex) || item.name,
					singer: "",
					isLocal: false,
					interval: null,
					meta: {
						ext: item.name.substring(lastDotIndex + 1).toLowerCase(),
						unparsed: true,
						createTime: 0,
						musicId: id,
						albumName: "",
						posTime: 0,
						source: "webdav",
						fileName: item.name,
						size: item.size,
						sizeStr: require_nodejs.sizeFormate(item.size),
						updateTime: 0,
						url: options.url,
						username: options.username,
						path: item.path
					}
				};
			}).filter((m) => m != null),
			waitingParseMetadata: true
		};
	},
	async parseMusicInfoMetadata({ data: musicInfo }) {
		const url = musicInfo.meta.url;
		if (!url || typeof url !== "string" || !musicInfo.meta.path || typeof musicInfo.meta.path !== "string") return musicInfo;
		const options = await getWebDAVOptionsByMusicInfo(musicInfo);
		const meta = await parseMusicMetadata(options, options.path, musicInfo.meta.size || 0);
		if (!meta) return {
			...musicInfo,
			meta: {
				...musicInfo.meta,
				unparsed: false
			}
		};
		return {
			...musicInfo,
			name: meta.name || musicInfo.name,
			singer: meta.singer || musicInfo.singer,
			interval: meta.interval || musicInfo.interval,
			meta: {
				...musicInfo.meta,
				unparsed: false,
				albumName: meta.albumName || musicInfo.meta.albumName || "",
				year: meta.year || musicInfo.meta.year || 0,
				trackNo: meta.trackNo || musicInfo.meta.trackNo || null,
				discNo: meta.discNo || musicInfo.meta.discNo || null,
				bitrateLabel: meta.bitrateLabel || musicInfo.meta.bitrateLabel || ""
			}
		};
	}
};
// ../app/modules/worker/extensionService/internalExtension/extensions/webdav/resourceAction.ts
var resourceActions = {
	async musicUrl({ musicInfo }) {
		const options = await getWebDAVOptionsByMusicInfo(musicInfo);
		const url = await getMusicUrl(options, options.path);
		return {
			quality: musicInfo.meta.bitrateLabel || "",
			url
		};
	},
	async musicLyric({ musicInfo }) {
		const options = await getWebDAVOptionsByMusicInfo(musicInfo);
		const lyric = await getMusicLyric(options, options.path);
		if (!lyric) throw new Error("no lyric");
		return {
			name: musicInfo.name,
			singer: musicInfo.singer,
			interval: musicInfo.interval,
			...require_char.parseLyrics(lyric)
		};
	},
	async musicPic({ musicInfo }) {
		const options = await getWebDAVOptionsByMusicInfo(musicInfo);
		const pic = await getMusicPic(options, options.path);
		if (!pic) throw new Error("no pic");
		return pic;
	}
};
// ../app/modules/worker/extensionService/internalExtension/extensions/webdav/index.ts
var webdav_exports = /* @__PURE__ */ require_rolldown_runtime.__exportAll({
	pkg: () => pkg,
	setup: () => setup
});
var pkg = {
	id: "internal.webdav",
	name: "WebDAV",
	version: "0.0.1",
	contributes: {
		settings: [
			{
				field: "enabledCache",
				name: "t(exts.webdav.cache.name)",
				description: "t(exts.webdav.cache.description)",
				type: "boolean",
				default: false
			},
			{
				field: "enabledDebugLog",
				name: "t(exts.webdav.debugLog.name)",
				description: "t(exts.webdav.debugLog.description)",
				type: "boolean",
				default: false
			},
			{
				field: "servers",
				name: "t(exts.webdav.servers.name)",
				description: "t(exts.webdav.servers.description)",
				textarea: true,
				type: "input",
				default: ""
			}
		],
		listProviders: [{
			id: "webdav",
			name: "t(exts.webdav.name)",
			description: "t(exts.webdav.description)",
			fileSortable: true,
			form: [
				{
					field: "url",
					name: "t(exts.webdav.form.url.name)",
					description: "t(exts.webdav.form.url.description)",
					type: "input",
					default: ""
				},
				{
					field: "username",
					name: "t(exts.webdav.form.username.name)",
					description: "t(exts.webdav.form.username.description)",
					type: "input",
					default: ""
				},
				{
					field: "directory",
					name: "t(exts.webdav.form.directory.name)",
					description: "t(exts.webdav.form.directory.description)",
					type: "input",
					default: ""
				},
				{
					field: "includeSubDir",
					name: "t(exts.webdav.form.include_sub_dir.name)",
					description: "t(exts.webdav.form.include_sub_dir.description)",
					type: "boolean",
					default: false
				},
				{
					field: "enabledRemove",
					name: "t(exts.webdav.form.enabled_remove.name)",
					description: "t(exts.webdav.form.enabled_remove.description)",
					type: "boolean",
					default: false
				},
				{
					type: "lazzyParseMeta",
					default: false
				}
			]
		}],
		resource: [{
			id: "webdav",
			name: "t(exts.webdav.name)",
			resource: [
				"musicUrl",
				"musicPic",
				"musicLyric"
			]
		}]
	},
	main: "",
	publicKey: ""
};
var setup = async (extension, hostContext) => {
	initHostContext(hostContext);
	return {
		resourceAction: async (action, params) => {
			if (!(action in resourceActions)) throw new Error(`action ${String(action)} not found`);
			return resourceActions[action](params);
		},
		listProviderAction: async (action, params) => {
			if (!(action in listProviderActions)) throw new Error(`action ${String(action)} not found`);
			return listProviderActions[action](params);
		}
	};
};
// ../app/modules/worker/extensionService/internalExtension/extensions/index.ts
var extensions = [webdav_exports];
var filterExtI18nMessages = (extId, messages) => {
	return Object.fromEntries(Object.entries(messages).filter(([key]) => key.startsWith(`exts.${extId.split(".")[1]}`)));
};
var buildExtensionI18nMessage = (extId) => {
	const fallbackMessages = require_webdav_client.messages[require_nodejs.DEFAULT_LANG];
	let targetPath = require_webdav_client.messages[extensionState.locale] ?? {};
	return filterExtI18nMessages(extId, {
		...fallbackMessages,
		...targetPath
	});
};
var parseExtension = (ext) => {
	const manifest = ext.pkg;
	formatManifest(manifest);
	return {
		id: manifest.id,
		name: manifest.name,
		description: manifest.description,
		icon: manifest.icon,
		version: manifest.version,
		target_engine: manifest.target_engine,
		author: manifest.author,
		homepage: manifest.homepage,
		license: manifest.license,
		categories: manifest.categories,
		tags: manifest.tags,
		grant: manifest.grant,
		contributes: manifest.contributes,
		directory: "",
		i18nMessages: buildExtensionI18nMessage(manifest.id),
		dataDirectory: require_nodejs.joinPath(extensionState.dataDir, manifest.id),
		enter: "",
		enabled: true,
		installedTimestamp: 0,
		updatedTimestamp: 0,
		loaded: false,
		loadTimestamp: 0,
		removed: false,
		publicKey: "",
		internal: true
	};
};
var getExtensionList = async () => {
	return extensions.map(parseExtension);
};
// ../app/modules/worker/extensionService/internalExtension/shared.ts
var createLogTools = async (extension) => {
	const log = await require_Event.createSimpleLogcat(extension.dataDirectory, require_nodejs.EXTENSION.logFileName);
	const sendLog = (type, messages) => {
		const info = {
			type,
			timestamp: Date.now(),
			id: extension.id,
			name: extension.name,
			message: messages.map((m) => typeof m == "string" ? m : m instanceof Error ? m.stack ?? m.message : JSON.stringify(m)).join(" ")
		};
		log(require_nodejs.logFormat(info));
		extensionEvent.logOutput(info);
	};
	return {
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
};
var createBoxs = (common) => {
	const keys = /* @__PURE__ */ new Set();
	const buildKey = async (run, signal) => {
		const key = require_nodejs.generateId();
		keys.add(key);
		if (signal) signal.addEventListener("abort", () => {
			if (!keys.has(key)) return;
			common.closeMessageBox(key);
		});
		return run(key).finally(() => {
			keys.delete(key);
		});
	};
	return {
		...common,
		async showMessage(message, { signal, ...options } = {}) {
			return buildKey(async (key) => {
				return common.showMessageBox(key, {
					...options,
					detail: message
				});
			}, signal);
		},
		async showInputBox({ signal, ...options }) {
			return buildKey(async (key) => {
				return common.showInputBox(key, options);
			}, signal);
		},
		async showOpenDialog({ signal, ...options }) {
			return buildKey(async (key) => {
				return common.showOpenBox(key, options);
			}, signal);
		},
		async showSaveDialog({ signal, ...options }) {
			return buildKey(async (key) => {
				return common.showSaveBox(key, options);
			}, signal);
		}
	};
};
// ../app/modules/worker/extensionService/internalExtension/index.ts
var loadExtension = async (extension) => {
	var _extensions$find;
	const setup = (_extensions$find = extensions.find((e) => e.pkg.id === extension.id)) === null || _extensions$find === void 0 ? void 0 : _extensions$find.setup;
	if (!setup) throw new Error(`Invalid Internal Extension: ${extension.id}`);
	const runStartTime = performance.now();
	const logcat = await createLogTools(extension);
	const extContext = await setup(extension, {
		logcat,
		i18n,
		...createBoxs(createCommon(extension)),
		...createStore(extension.dataDirectory),
		...createConfigurationStore(extension),
		...createMusicUtils(extension),
		...createCommand(extension)
	});
	internalExtensionContextState.contexts.set(extension.id, {
		extension,
		context: extContext,
		logcat
	});
	return Math.round(performance.now() - runStartTime);
};
// ../app/modules/worker/extensionService/manage.ts
/**
* 加载已安装扩展
*/
var loadLocalExtensions = async () => {
	extensionEvent.loadListStart();
	await require_nodejs.checkAndCreateDir(extensionState.extensionDir);
	const [settings, extensions] = await Promise.all([node_fs.default.promises.readFile(extensionState.configFilePath).then((str) => JSON.parse(str.toString("utf-8"))).catch((e) => {
		if (e.code != "ENOENT") console.warn("load extension setting failed: ", e);
		return [];
	}), node_fs.default.promises.readdir(extensionState.extensionDir).then(async (fileNames) => {
		const tasks = [];
		for (const name of fileNames) {
			if (name.startsWith(".")) continue;
			tasks.push(parseExtension$1(node_path.default.join(extensionState.extensionDir, name)));
		}
		return Promise.all(tasks).then((exts) => exts.filter(Boolean));
	})]);
	const settingMap = new Map(settings.map((ext) => [ext.id, ext]));
	extensionState.extensions = [...await getExtensionList()];
	const tempList = [];
	const removedExtension = [];
	for (const ext of extensions) {
		const setting = settingMap.get(ext.id);
		const extension = setting ? {
			...ext,
			enabled: setting.enabled,
			installedTimestamp: setting.installedTimestamp,
			updatedTimestamp: setting.updatedTimestamp,
			removed: setting.removed
		} : ext;
		if (extension.removed) removedExtension.push(extension);
		else tempList.push(extension);
	}
	for (const s of settings) {
		const idx = tempList.findIndex((ext) => ext.id == s.id);
		if (idx < 0) continue;
		extensionState.extensions.push(tempList[idx]);
		tempList.splice(idx, 1);
	}
	if (tempList.length) require_nodejs.arrUnshift(extensionState.extensions, tempList);
	extensionEvent.listSet(extensionState.extensions);
	saveExtensionsSetting(extensionState.extensions);
	removeExtensions(removedExtension);
	extensionEvent.loadListEnd();
};
var startExtensions = async () => {
	extensionEvent.starting();
	for (const ext of extensionState.extensions) if (ext.enabled) await loadExtension$1(ext);
	extensionEvent.started();
};
var startExtension = async (id) => {
	const targetExtension = extensionState.extensions.find((ext) => ext.id == id);
	if (!targetExtension) throw new Error(`extension not found: ${id}`);
	if (targetExtension.loaded) throw new Error(`extension is running: ${id}`);
	await loadExtension$1(targetExtension);
};
var enableExtension = async (id) => {
	const targetExtension = extensionState.extensions.find((ext) => ext.id == id);
	if (!targetExtension) throw new Error(`extension not found: ${id}`);
	targetExtension.enabled = true;
	saveExtensionsSetting(extensionState.extensions);
	extensionEvent.enabled(id, true);
	if (targetExtension.loaded) return;
	await startExtension(targetExtension.id);
};
var disableExtension = async (id) => {
	const targetExtension = extensionState.extensions.find((ext) => ext.id == id);
	if (!targetExtension) throw new Error(`extension not found: ${id}`);
	if (targetExtension.internal) throw new Error(`Internal extensions cannot be disabled: ${id}`);
	targetExtension.enabled = false;
	targetExtension.loadTimestamp = 0;
	if (targetExtension.errorMessage) delete targetExtension.errorMessage;
	saveExtensionsSetting(extensionState.extensions);
	extensionEvent.enabled(id, false);
	if (!targetExtension.loaded) return;
	await stopRunExtension(targetExtension);
};
var restartExtension = async (id) => {
	const targetExtension = extensionState.extensions.find((ext) => ext.id == id);
	if (!targetExtension) throw new Error(`extension not found: ${id}`);
	if (targetExtension.internal) throw new Error(`Internal extensions cannot be restarted: ${id}`);
	if (targetExtension.loaded) {
		extensionEvent.stoping(id);
		await stopRunExtension(targetExtension);
		extensionEvent.stopped(id);
	}
	await startExtension(id);
};
var downloadAndParseExtension = async (url, manifest) => {
	const bundlePath = await downloadExtension(url, manifest);
	const extensionPath = await unpackExtension(bundlePath).catch((err) => {
		require_nodejs.removePath(bundlePath);
		throw err;
	});
	const extension = await parseExtension$1(extensionPath).catch((err) => {
		require_nodejs.removePath(bundlePath);
		require_nodejs.removePath(extensionPath);
		throw err;
	});
	if (!extension) throw new Error("Invalid Extension");
	require_nodejs.removePath(bundlePath);
	if (manifest && manifest.id != extension.id) {
		require_nodejs.removePath(extensionPath);
		throw new Error("Extension ID not Match");
	}
	return extension;
};
var updateExtension = async (tempExtension) => {
	const targetExtensionIndex = extensionState.extensions.findIndex((ext) => ext.id == tempExtension.id);
	if (targetExtensionIndex < 0) {
		require_nodejs.removePath(tempExtension.directory);
		throw new Error(`Will update extension does not exist: ${tempExtension.id}`);
	}
	if (tempExtension.target_engine) {
		const message = getCompareVersionMessage(tempExtension.target_engine);
		if (message) {
			require_nodejs.removePath(tempExtension.directory);
			throw new Error(message);
		}
	}
	const targetExtension = extensionState.extensions[targetExtensionIndex];
	if (targetExtension.internal) throw new Error(`Will update extension does not exist: ${tempExtension.id}`);
	if (targetExtension.publicKey != tempExtension.publicKey) throw new Error("Signature does not match");
	if (targetExtension.loaded) await stopRunExtension(targetExtension);
	const backupPath = await backupExtension(targetExtension.directory);
	try {
		const extensionPath = await mvExtension(tempExtension);
		const extension = await parseExtension$1(extensionPath);
		if (!extension) {
			require_nodejs.removePath(extensionPath);
			console.error("Extension perse failed: ", extensionPath);
			throw new Error("Extension perse failed");
		}
		extension.enabled = targetExtension.enabled;
		extension.installedTimestamp = targetExtension.installedTimestamp;
		extension.updatedTimestamp = Date.now();
		extensionState.extensions.splice(targetExtensionIndex, 1, extension);
		extensionEvent.listUpdate(extension);
		await saveExtensionsSetting(extensionState.extensions);
		if (extension.enabled) await loadExtension$1(extension);
		return extension;
	} catch (err) {
		await restoreExtension(backupPath);
		throw err;
	}
};
var installExtension = async (tempExtension) => {
	if (extensionState.extensions.some((ext) => ext.id == tempExtension.id)) {
		require_nodejs.removePath(tempExtension.directory);
		throw new Error(`Repeated expansion: ${tempExtension.id}`);
	}
	if (tempExtension.target_engine) {
		const message = getCompareVersionMessage(tempExtension.target_engine);
		if (message) {
			require_nodejs.removePath(tempExtension.directory);
			throw new Error(message);
		}
	}
	const extensionPath = await mvExtension(tempExtension);
	if (tempExtension.icon) extensionState.remoteFuncs.removeExtensionIconPublicPath(tempExtension.icon);
	const extension = await parseExtension$1(extensionPath);
	if (!extension) {
		require_nodejs.removePath(extensionPath);
		console.error("Extension perse failed: ", extensionPath);
		throw new Error("Extension perse failed");
	}
	extension.installedTimestamp = Date.now();
	extension.updatedTimestamp = extension.installedTimestamp;
	extensionState.extensions.unshift(extension);
	extensionEvent.listAdd(extension);
	await saveExtensionsSetting(extensionState.extensions);
	if (extension.enabled) await loadExtension$1(extension);
	return extension;
};
var uninstallExtension = async (id) => {
	const targetExtensionIndex = extensionState.extensions.findIndex((ext) => ext.id == id);
	if (targetExtensionIndex < 0) throw new Error(`extension not found: ${id}`);
	const targetExtension = extensionState.extensions[targetExtensionIndex];
	if (targetExtension.internal) throw new Error(`Internal extensions cannot be uninstalled: ${id}`);
	targetExtension.requiredReload = await stopRunExtension(targetExtension);
	if (!targetExtension.requiredReload) {
		await removeExtensions([targetExtension]);
		extensionState.extensions.splice(targetExtensionIndex, 1);
		await saveExtensionsSetting(extensionState.extensions);
		if (targetExtension.icon) await extensionState.remoteFuncs.removeExtensionIconPublicPath(targetExtension.icon);
		extensionEvent.listRemove(id);
	}
};
var updateExtensionI18nMessages = async () => {
	for (const ext of extensionState.extensions) if (ext.internal) ext.i18nMessages = buildExtensionI18nMessage(ext.id);
	else ext.i18nMessages = await buildExtensionI18nMessage$1(ext.directory);
	extensionEvent.listSet(extensionState.extensions);
};
// ../app/modules/worker/extensionService/onlineExtension/i18n.ts
var extI18n = {
	message: {},
	cache: /* @__PURE__ */ new Map(),
	locale: "",
	setMessage(locale, messages) {
		if (locale == this.locale) return;
		this.message = messages;
		this.cache.clear();
	},
	getExtMessage(extenstionId, transKey) {
		const cacheKey = `${extenstionId}_${transKey}`;
		let str = this.cache.get(cacheKey);
		if (str != null) return str;
		str = transKey.replace(/{([\w-.]+)}/g, (_, k) => {
			const key = `${extenstionId}.${k}`;
			return this.message[key] ?? k;
		});
		this.cache.set(cacheKey, str);
		return str;
	},
	getMessage(transKey, extenstionId) {
		if (extenstionId) return this.getExtMessage(extenstionId, transKey);
		const cacheKey = transKey;
		let str = this.cache.get(cacheKey);
		if (str != null) return str;
		str = transKey.replace(/{([\w-.]+)}/g, (_, k) => {
			return this.message[k] ?? k;
		});
		this.cache.set(cacheKey, str);
		return str;
	}
};
var setMessages = (locale, messages) => {
	extI18n.setMessage(locale, messages);
};
var resetI18n = () => {
	extI18n.setMessage("", {});
};
var t = extI18n.getMessage.bind(extI18n);
// ../app/modules/worker/extensionService/onlineExtension/onlineList.ts
var API_URL = "https://raw.githubusercontent.com/any-listen/any-listen-extension-store/main/datas";
var datas = {
	tags: null,
	categories: null,
	list: null,
	i18nMessages: {},
	i18nLocale: "",
	i18nPromise: null
};
var getRemoteI18nMessages = async (lang) => {
	if (!datas.i18nMessages[lang]) {
		let { body, statusCode } = await mirrorRequest(`${API_URL}/i18n/${lang}.json`);
		if (statusCode == 404) body = {};
		else if (statusCode == 200) {
			if (!body || typeof body !== "object" || Object.values(body).some((val) => typeof val !== "string")) body = {};
		} else throw new Error(`Failed to fetch i18n data for ${lang}: ${statusCode}`);
		datas.i18nMessages[lang] = body;
	}
	return datas.i18nMessages[lang];
};
var initI18nMessages = async (skipCache = false) => {
	if (!datas.i18nPromise || datas.i18nLocale != extensionState.locale || skipCache) {
		const currentLocale = extensionState.locale;
		datas.i18nLocale = currentLocale;
		datas.i18nPromise = Promise.all([getRemoteI18nMessages(require_nodejs.DEFAULT_LANG), getRemoteI18nMessages(extensionState.locale)]).then(([fallback, target]) => {
			if (datas.i18nLocale != currentLocale) throw new Error("Locale changed during fetching i18n messages");
			setMessages(currentLocale, {
				...fallback,
				...target
			});
		}).catch((err) => {
			datas.i18nPromise = null;
			throw err;
		});
	}
	return datas.i18nPromise;
};
var getRemoteOnlineTags = async () => {
	if (!datas.tags) {
		const { body } = await mirrorRequest(`${API_URL}/tags.json`);
		if (!body || !Array.isArray(body)) throw new Error("Invalid tags data");
		if (body.length) {
			var _body$, _body$2;
			if (typeof ((_body$ = body[0]) === null || _body$ === void 0 ? void 0 : _body$.id) != "string" || typeof ((_body$2 = body[0]) === null || _body$2 === void 0 ? void 0 : _body$2.name) != "string") throw new Error("Invalid tags data");
		}
		datas.tags = body;
	}
	return datas.tags;
};
var getOnlineTags = async () => {
	const [datas] = await Promise.all([getRemoteOnlineTags(), initI18nMessages()]);
	return datas.map((item) => {
		return {
			...item,
			name: t(item.name, item.id)
		};
	});
};
var getRemoteOnlineCategories = async () => {
	if (!datas.categories) {
		const { body } = await mirrorRequest(`${API_URL}/categories.json`);
		if (!body || !Array.isArray(body)) throw new Error("Invalid categories data");
		if (body.length) {
			var _body$3, _body$4;
			if (typeof ((_body$3 = body[0]) === null || _body$3 === void 0 ? void 0 : _body$3.id) != "string" || typeof ((_body$4 = body[0]) === null || _body$4 === void 0 ? void 0 : _body$4.name) != "string") throw new Error("Invalid categories data");
		}
		datas.categories = body;
	}
	return datas.categories;
};
var getOnlineCategories = async () => {
	const [datas] = await Promise.all([getRemoteOnlineCategories(), initI18nMessages()]);
	return datas.map((item) => {
		return {
			...item,
			name: t(item.name, item.id)
		};
	});
};
var buildNewVersionInfo = () => {
	const extMap = /* @__PURE__ */ new Map();
	for (const ext of extensionState.extensions) extMap.set(ext.id, ext);
	const newVersionInfo = {};
	for (const item of datas.list ?? []) {
		const target = extMap.get(item.id);
		if (target && require_nodejs.compareVersions(target.version, item.version) < 0) newVersionInfo[item.id] = item.version;
	}
	extensionState.newExtensionVersions = newVersionInfo;
	extensionEvent.newVersionInfoUpdated(newVersionInfo);
};
var getList = async (skipCache = false) => {
	if (!datas.list || skipCache) {
		const { body } = await mirrorRequest(`${API_URL}/list.json`);
		if (!body || !Array.isArray(body.all)) throw new Error("Invalid list data");
		if (body.all.length) {
			var _body$all$, _body$all$2;
			if (typeof ((_body$all$ = body.all[0]) === null || _body$all$ === void 0 ? void 0 : _body$all$.id) != "string" || typeof ((_body$all$2 = body.all[0]) === null || _body$all$2 === void 0 ? void 0 : _body$all$2.name) != "string") throw new Error("Invalid list data");
		}
		datas.list = body.all;
		buildNewVersionInfo();
	}
	return datas.list;
};
var getOnlineExtensionList = async (options) => {
	const [list] = await Promise.all([getList(options.skipCache), initI18nMessages(options.skipCache)]);
	const extMap = /* @__PURE__ */ new Map();
	for (const ext of extensionState.extensions) extMap.set(ext.id, ext);
	return {
		total: list.length,
		page: options.page,
		limit: options.limit,
		list: list.slice((options.page - 1) * options.limit, options.page * options.limit).map((item) => {
			if (item.description) return {
				...item,
				description: t(item.description, item.id)
			};
			return item;
		})
	};
};
var buildContributorInfo = (extId, contributes) => {
	if (!contributes) return contributes;
	const result = {};
	if (contributes.commands) result.commands = contributes.commands.map((cmd) => {
		return {
			...cmd,
			name: t(cmd.name, extId)
		};
	});
	if (contributes.settings) result.settings = contributes.settings.map((setting) => {
		return {
			...setting,
			name: t(setting.name, extId),
			description: setting.description ? t(setting.description, extId) : ""
		};
	});
	if (contributes.resource) result.resource = contributes.resource.map((res) => {
		return {
			...res,
			name: t(res.name, extId)
		};
	});
	if (contributes.listProviders) result.listProviders = contributes.listProviders.map((provider) => {
		return {
			...provider,
			name: t(provider.name, extId),
			description: provider.description ? t(provider.description, extId) : ""
		};
	});
	return result;
};
var getOnlineExtensionDetail = async (id) => {
	const resp = await mirrorRequest(`${API_URL}/registry/${id}.json`);
	if (resp.statusCode == 404) return null;
	if (resp.statusCode !== 200) throw new Error(`Failed to fetch extension detail for ${id}: ${resp.statusMessage}`);
	return {
		...resp.body,
		description: resp.body.description ? t(resp.body.description, resp.body.id) : "",
		contributes: buildContributorInfo(resp.body.id, resp.body.contributes)
	};
};
var initOnlineList = async () => {
	try {
		await getList();
	} catch {}
	extensionEvent.on("listChanged", buildNewVersionInfo);
};
// ../app/modules/worker/extensionService/index.ts
registerErrorHandler();
require_worker.exposeWorker({
	downloadAndParseExtension,
	installExtension,
	loadLocalExtensions,
	startExtension,
	startExtensions,
	enableExtension,
	disableExtension,
	restartExtension,
	uninstallExtension,
	updateExtension,
	setExtensionState(state) {
		extensionState.locale = state.locale;
		extensionState.proxy.host = state["proxy.host"];
		extensionState.proxy.port = state["proxy.port"];
		extensionState.clientType = state.clientType;
		extensionState.configFilePath = state.configFilePath;
		extensionState.extensionDir = state.extensionDir;
		extensionState.dataDir = state.dataDir;
		extensionState.tempDir = state.tempDir;
		extensionState.preloadScript = state.preloadScript;
		extensionState.onlineExtensionHost = state.onlineExtensionHost;
		extensionState.enableDebug = state.enableDebug;
		require_preload_helper.setProxyByHost(state["proxy.host"], state["proxy.port"]);
		setGHMirrorHosts(state.gHMirrorHosts);
		initI18n();
	},
	async updateLocale(locale) {
		extensionState.locale = locale;
		extensionState.extensionSettings = null;
		await updateExtensionI18nMessages();
		updateI18nMessage();
		updateLocale(locale);
		resetI18n();
		extensionEvent.localeChanged(locale);
	},
	updateProxy(host, port) {
		extensionState.proxy.host = host;
		extensionState.proxy.port = port;
		require_preload_helper.setProxyByHost(host, port);
	},
	updateOnlineExtensionListHost(host) {
		extensionState.onlineExtensionHost = host;
	},
	updateGHMirrorHosts(host) {
		setGHMirrorHosts(host);
	},
	updateEnableDebug(enable) {
		extensionState.enableDebug = enable;
	},
	async getOnlineExtensionList(filter) {
		return getOnlineExtensionList(filter);
	},
	async getOnlineCategories() {
		return getOnlineCategories();
	},
	async getOnlineTags() {
		return getOnlineTags();
	},
	async getOnlineExtensionDetail(id) {
		return getOnlineExtensionDetail(id);
	},
	getLocalExtensionList() {
		return extensionState.extensions;
	},
	musicListAction(action) {
		extensionEvent.musicListAction(action);
	},
	playerEvent(event) {
		extensionEvent.playerEvent(event);
	},
	playListAction(action) {
		extensionEvent.playListAction(action);
	},
	playHistoryListAction(action) {
		extensionEvent.playHistoryListAction(action);
	},
	getResourceList() {
		return extensionState.resourceList;
	},
	getNewVersionInfo() {
		return extensionState.newExtensionVersions;
	},
	async getExtensionLastLogs(extId) {
		return getExtensionLastLogs(extId);
	},
	async clearExtensionLogs(extId) {
		await clearExtensionLogs(extId);
	},
	async getAllExtensionSettings() {
		return buildExtensionSettings();
	},
	async getExtensionConfigValues(extId, fields) {
		return getExtensionConfigValues(extId, fields);
	},
	async updateExtensionSettings(extId, config) {
		await updateExtensionSettings(extId, config);
	},
	async resourceAction(action, params) {
		const context = internalExtensionContextState.contexts.get(params.extensionId);
		if (context) return context.context.resourceAction(action, params);
		return resourceAction(action, params);
	},
	async listProviderAction(action, params) {
		const context = internalExtensionContextState.contexts.get(params.extensionId);
		if (context) return context.context.listProviderAction(action, params);
		return listProviderAction(action, params);
	},
	async executeCommand(commandName, args) {
		return executeCommand(commandName, args);
	}
}).then(({ remote }) => {
	extensionState.remoteFuncs = remote;
	extensionEvent.on("extensionEvent", (action) => {
		remote.onExtensionEvent(action);
	});
	extensionEvent.on("loaded", () => {
		updateResourceListThrottle();
	});
	extensionEvent.on("stopped", () => {
		updateResourceListThrottle();
	});
	extensionEvent.on("listAdd", () => {
		extensionState.extensionSettings = null;
	});
	extensionEvent.on("listRemove", () => {
		extensionState.extensionSettings = null;
	});
	extensionEvent.on("listSet", () => {
		extensionState.extensionSettings = null;
	});
	extensionEvent.on("listUpdate", () => {
		extensionState.extensionSettings = null;
	});
	remote.inited();
	initOnlineList();
});
