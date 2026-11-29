const require_rolldown_runtime = require("./rolldown-runtime.js");
const require_index = require("./index.js");
const require_nodejs = require("./nodejs.js");
let node_crypto = require("node:crypto");
let node_fs_promises = require("node:fs/promises");
const require_preload_helper = require("./preload-helper.js");
const require_webdav_client = require("./webdav-client.js");
const require_tools = require("./tools.js");
let node_path = require("node:path");
let node_worker_threads = require("node:worker_threads");
const require_message2call = require("./message2call.js");
const require_Event = require("./Event.js");
let node_fs = require("node:fs");
let node_zlib = require("node:zlib");
let node_fs_promises$1 = require_rolldown_runtime.__toESM(node_fs_promises, 1);
node_fs_promises = require_rolldown_runtime.__toESM(node_fs_promises);
let node_path$1 = require_rolldown_runtime.__toESM(node_path, 1);
node_path = require_rolldown_runtime.__toESM(node_path);
node_fs = require_rolldown_runtime.__toESM(node_fs);
node_zlib = require_rolldown_runtime.__toESM(node_zlib, 1);
// ../../web-server/src/app/shared/error.ts
process.on("uncaughtException", (error) => {
	errorHandler.handleError(error);
});
process.on("unhandledRejection", (reason, p) => {
	throw reason instanceof Error ? reason : new Error(String(reason));
});
var AppError = class extends Error {
	isOperational;
	constructor(description, isOperational) {
		super(description);
		Object.setPrototypeOf(this, new.target.prototype);
		this.isOperational = isOperational;
		Error.captureStackTrace(this);
	}
};
var errorHandler = {
	async handleError(err) {
		require_index.appLog.error(err);
	},
	isTrustedError(error) {
		if (error instanceof AppError) return error.isOperational;
		return false;
	}
};
// ../app/common/index.ts
var platformEnv;
var initCommon = (options) => {
	platformEnv = options;
};
var getSettings = () => {
	return platformEnv.getSettings();
};
var showMessageBox = async (options) => {
	return platformEnv.showMessageBox(require_nodejs.generateId(), options);
};
var t = (key, val) => {
	return platformEnv.translate(key, val);
};
// ../app/common/deviceId.ts
var deviceId = "";
var initDeviceId = async (dataPath) => {
	const filePath = `${dataPath}/${require_nodejs.DEVICE_ID_NAME}`;
	try {
		deviceId = (await node_fs_promises$1.default.readFile(filePath, "utf-8")).toString().trim();
		if (deviceId) return deviceId;
	} catch {}
	deviceId = (0, node_crypto.randomUUID)();
	try {
		await node_fs_promises$1.default.writeFile(filePath, deviceId, "utf-8");
	} catch {}
	return deviceId;
};
var getDeviceId = () => {
	if (!deviceId) throw new Error("Device ID not initialized");
	return deviceId;
};
// ../nodejs/env.ts
var parseEnvParams = () => {
	const cmdParams = {};
	let deeplink = null;
	const rx = /^-\w+/;
	for (let param of process.argv) {
		if (require_nodejs.URL_SCHEME_RXP.test(param)) deeplink = param;
		if (!rx.test(param)) continue;
		param = param.substring(1);
		let index = param.indexOf("=");
		if (index < 0) cmdParams[param] = true;
		else cmdParams[param.substring(0, index)] = param.substring(index + 1);
	}
	return {
		cmdParams,
		deeplink
	};
};
// ../../web-server/src/app/shared/update.ts
var UpdateEvent = class {
	listeners;
	constructor() {
		this.listeners = /* @__PURE__ */ new Map();
	}
	off(eventName, listener) {
		let targetListeners = this.listeners.get(eventName);
		if (!targetListeners) return;
		const index = targetListeners.indexOf(listener);
		if (index < 0) return;
		targetListeners.splice(index, 1);
	}
	on(eventName, listener) {
		let targetListeners = this.listeners.get(eventName);
		if (!targetListeners) this.listeners.set(eventName, targetListeners = []);
		targetListeners.push(listener);
		return () => {
			this.off(eventName, listener);
		};
	}
	emit(eventName, ...[event]) {
		setImmediate(() => {
			let targetListeners = this.listeners.get(eventName);
			if (!targetListeners) return;
			for (const listener of Array.from(targetListeners)) listener(event);
		});
	}
};
var name = Buffer.from("YW55LWxpc3Rlbg==", "base64").toString();
var pkgName = `${name}-web-server`;
var address = [
	[`https://raw.githubusercontent.com/${name}/${name}/main/packages/web-server/publish/version.json`, "direct"],
	[`https://registry.npmjs.org/@${name}/${pkgName}/latest`, "npm"],
	[`https://cdn.jsdelivr.net/gh/${name}/${name}/packages/web-server/publish/version.json`, "direct"],
	[`https://fastly.jsdelivr.net/gh/${name}/${name}/packages/web-server/publish/version.json`, "direct"],
	[`https://gcore.jsdelivr.net/gh/${name}/${name}/packages/web-server/publish/version.json`, "direct"],
	[`https://registry.npmmirror.com/@${name}/${pkgName}/latest`, "npm"],
	["http://cdn.stsky.cn/any-listen/web-server/version.json", "direct"]
];
var getDirectInfo = async (url) => {
	return require_preload_helper.request(url).then(({ body }) => {
		if (body.version == null) throw new Error("failed");
		return body;
	});
};
var getNpmPkgInfo = async (url) => {
	return require_preload_helper.request(url).then(({ body }) => {
		if (!body.versionInfo) throw new Error("failed");
		const info = JSON.parse(body.versionInfo);
		if (info.version == null) throw new Error("failed");
		return info;
	});
};
var getUpdateInfo = async (index = 0) => {
	const [url, source] = address[index];
	let promise;
	switch (source) {
		case "direct":
			promise = getDirectInfo(url);
			break;
		case "npm": promise = getNpmPkgInfo(url);
	}
	return promise.catch(async (err) => {
		index++;
		if (index >= address.length) throw err;
		return getUpdateInfo(index);
	});
};
var Update = class extends UpdateEvent {
	info = null;
	async checkUpdateStatus(isAutoUpdate) {
		if (!this.info) return false;
		const latest = require_nodejs.getLatestVersion(this.info, appState.appSetting["common.allowPreRelease"]);
		if (require_nodejs.compareVersions(appState.version.version, latest.version) < 0) {
			this.emit("update_available", this.info);
			if (isAutoUpdate) this.downloadUpdate();
			return true;
		}
		this.emit("update_not_available", this.info);
		return false;
	}
	async checkForUpdates(isAutoUpdate) {
		this.emit("checking_for_update");
		try {
			this.info = await getUpdateInfo();
		} catch (err) {
			this.emit("error", err);
			return false;
		}
		return this.checkUpdateStatus(isAutoUpdate);
	}
	async downloadUpdate() {
		this.emit("error", /* @__PURE__ */ new Error("todo download"));
	}
	async isUpdateAvailable() {
		return this.checkForUpdates(false);
	}
	async quitAndInstall() {
		throw new Error("todo install");
	}
};
var update = new Update();
var startCheckUpdateTimeout = async () => {
	await update.checkForUpdates(appState.appSetting["common.tryAutoUpdate"]).catch(() => {});
	await require_nodejs.sleep(864e5);
	return startCheckUpdateTimeout();
};
// ../../web-server/src/app/i18n.ts
var languageChangeEvent = new require_tools.SingleEvent();
var i18n = {
	locale: require_nodejs.DEFAULT_LANG,
	fallbackLocale: require_nodejs.DEFAULT_LANG,
	availableLocales: Object.keys(require_webdav_client.messages),
	messages: require_webdav_client.messages,
	message: require_webdav_client.messages[require_nodejs.DEFAULT_LANG],
	setLanguage(locale) {
		if (!locale || !(locale in require_webdav_client.messages)) locale = this.fallbackLocale;
		this.message = require_webdav_client.messages[locale];
		languageChangeEvent.emit(locale);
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
	appEvent.on("locale_change", (locale) => {
		i18n.setLanguage(locale);
	});
	i18n.setLanguage(appState.appSetting["common.langId"]);
};
// ../app/modules/worker/utils/index.ts
var createDBServiceWorker = (onInited) => {
	const worker = new node_worker_threads.Worker(node_path$1.default.join(__dirname, "./db-service.worker"));
	const subChannel = new MessageChannel();
	const msg2call = require_message2call.createMessage2Call({
		exposeObj: { inited() {
			onInited();
		} },
		isSendErrorStack: true,
		timeout: 0,
		sendMessage(message) {
			subChannel.port2.postMessage(message);
		}
	});
	subChannel.port2.on("message", (message) => {
		msg2call.message(message);
	});
	worker.postMessage(subChannel.port1, [subChannel.port1]);
	worker.on("exit", () => {
		msg2call.destroy();
	});
	return msg2call.remote;
};
var createUtilServiceWorker = (onInited, exposedFuncs) => {
	const worker = new node_worker_threads.Worker(node_path$1.default.join(__dirname, "./util-service.worker"));
	const subChannel = new MessageChannel();
	const msg2call = require_message2call.createMessage2Call({
		exposeObj: {
			inited() {
				onInited();
			},
			...exposedFuncs
		},
		isSendErrorStack: true,
		timeout: 0,
		sendMessage(message) {
			subChannel.port2.postMessage(message);
		}
	});
	subChannel.port2.on("message", (message) => {
		msg2call.message(message);
	});
	worker.postMessage(subChannel.port1, [subChannel.port1]);
	worker.on("exit", () => {
		msg2call.destroy();
	});
	return msg2call.remote;
};
var createExtensionServiceWorker = (onInited, exposedFuncs) => {
	const worker = new node_worker_threads.Worker(node_path$1.default.join(__dirname, "./extension-service.worker"));
	const subChannel = new MessageChannel();
	const msg2call = require_message2call.createMessage2Call({
		exposeObj: {
			inited() {
				onInited();
			},
			...exposedFuncs
		},
		isSendErrorStack: true,
		timeout: 0,
		sendMessage(message) {
			subChannel.port2.postMessage(message);
		}
	});
	subChannel.port2.on("message", (message) => {
		msg2call.message(message);
	});
	worker.postMessage(subChannel.port1, [subChannel.port1]);
	worker.on("exit", () => {
		msg2call.destroy();
	});
	return {
		worker,
		service: msg2call.remote
	};
};
// ../app/modules/worker/worker.ts
var dbService$5;
var utilService;
var extensionService;
var workers = {
	get dbService() {
		return dbService$5;
	},
	get utilService() {
		return utilService;
	},
	get extensionService() {
		if (extensionService == null) throw new Error("Extension host not available");
		return extensionService.service;
	},
	get extensionServiceWorker() {
		if (extensionService == null) throw new Error("Extension host not available");
		return extensionService.worker;
	}
};
var startDBServiceWorker$1 = async (onWorkerInited) => {
	dbService$5 = createDBServiceWorker(onWorkerInited);
};
var startUtilServiceWorker$1 = async (onWorkerInited, exposedFuncs) => {
	utilService = createUtilServiceWorker(onWorkerInited, exposedFuncs);
};
var startExtensionServiceWorker$2 = async (onWorkerInited, exposedFuncs) => {
	let oldService = extensionService;
	extensionService = createExtensionServiceWorker(onWorkerInited, exposedFuncs);
	extensionService.worker.on("exit", () => {
		extensionService === null || extensionService === void 0 || extensionService.worker.removeAllListeners();
		extensionService = null;
	});
	if (oldService) {
		oldService.worker.removeAllListeners();
		await oldService.worker.terminate().catch((err) => {
			console.error(err);
		});
	}
};
// ../app/modules/extension/state.ts
var extensionState = {
	extensionDir: "",
	crashMessage: null,
	resources: {
		resources: {},
		listProvider: [],
		commands: []
	}
};
// ../app/modules/extension/event.ts
var Event$8 = class extends require_Event.Event {
	emitEvent(eventName, ...args) {
		this.emit(eventName, ...args);
	}
	setup(service) {
		this.emitEvent("setup", service);
	}
	extensionEvent(event) {
		switch (event.action) {
			case "crash":
				extensionState.crashMessage = event.data;
				break;
			case "loadListStart": extensionState.crashMessage &&= null;
		}
		this.emitEvent("extensionEvent", event);
	}
};
var extensionEvent = new Event$8();
// ../web/SimpleSingleEvent.ts
var nextTick = typeof queueMicrotask === "function" ? queueMicrotask : setTimeout;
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
	once(listener) {
		const onceListener = (...args) => {
			this.off(onceListener);
			listener(...args);
		};
		this.on(onceListener);
		return () => {
			this.off(onceListener);
		};
	}
	off(listener) {
		const index = this.listeners.indexOf(listener);
		if (index < 0) return;
		this.listeners.splice(index, 1);
	}
	emit(...args) {
		nextTick(() => {
			for (const listener of Array.from(this.listeners)) listener(...args);
		});
	}
	offAll() {
		this.listeners.length = 0;
	}
};
// ../app/common/event.ts
var winMainReadyEvent = new SingleEvent();
new SingleEvent();
// ../app/modules/extension/remoteListProvider.ts
var verifyListCreate = async (info) => {
	await workers.extensionService.listProviderAction("createList", {
		data: info,
		extensionId: info.meta.extensionId,
		source: info.meta.source
	});
};
var verifyListUpdate = async (info) => {
	await workers.extensionService.listProviderAction("updateList", {
		data: info,
		extensionId: info.meta.extensionId,
		source: info.meta.source
	});
};
var verifyListDelete = async (info) => {
	await workers.extensionService.listProviderAction("deleteList", {
		data: info,
		extensionId: info.meta.extensionId,
		source: info.meta.source
	});
};
var verifyMusicRemove = async (listInfo, musics) => {
	if (!listInfo.meta.enabledRemove) return;
	await workers.extensionService.listProviderAction("removeListMusics", {
		data: {
			list: listInfo,
			musics
		},
		extensionId: listInfo.meta.extensionId,
		source: listInfo.meta.source
	});
};
var sortUserList = async (info, musics, type) => {
	return workers.extensionService.listProviderAction("sortListMusics", {
		data: {
			list: info,
			musics,
			type
		},
		extensionId: info.meta.extensionId,
		source: info.meta.source
	});
};
var parseMusicInfoMetadata = async (musicInfo) => {
	for (const p of extensionState.resources.listProvider) if (p.id === musicInfo.meta.source) try {
		return await workers.extensionService.listProviderAction("parseMusicInfoMetadata", {
			extensionId: p.extensionId,
			source: p.id,
			data: musicInfo
		});
	} catch {}
	return null;
};
var handleMusicsParse$1 = async (extId, source, list) => {
	return (await Promise.all(list.map(async (m) => workers.extensionService.listProviderAction("parseMusicInfoMetadata", {
		extensionId: extId,
		source,
		data: m
	}).catch(() => {
		return null;
	})))).filter((m) => m != null);
};
var handleMusicsParseBatch = async (extId, source, listId, list, index = -1) => {
	let musicInfos = await handleMusicsParse$1(extId, source, list.slice(index + 1, index + 11));
	if (musicInfos.length) await updateMusicBaseInfo(listId, musicInfos);
	index += 10;
	if (list.length - 1 > index) musicInfos = [...musicInfos, ...await handleMusicsParseBatch(extId, source, listId, list, index)];
	return musicInfos;
};
var state$3 = {
	initing: false,
	loadedExtensions: [],
	syncing: false,
	waitingSyncLists: []
};
var syncList$2 = async (list) => {
	try {
		const [musics, ids] = await Promise.all([workers.dbService.getListMusics(list.id), workers.extensionService.listProviderAction("getListMusicIds", {
			data: list,
			extensionId: list.meta.extensionId,
			source: list.meta.source
		})]);
		const remoteIds = new Set(ids);
		const newMusicIds = /* @__PURE__ */ new Set();
		const removedMusicIds = /* @__PURE__ */ new Set();
		const localIds = /* @__PURE__ */ new Set();
		for (const music of musics) {
			if (!remoteIds.has(music.id)) {
				removedMusicIds.add(music.id);
				continue;
			}
			localIds.add(music.id);
		}
		for (const id of remoteIds) if (!localIds.has(id)) newMusicIds.add(id);
		const { musics: newMusics, waitingParseMetadata } = newMusicIds.size ? await workers.extensionService.listProviderAction("getMusicInfoByIds", {
			extensionId: list.meta.extensionId,
			source: list.meta.source,
			data: {
				list,
				ids: Array.from(newMusicIds)
			}
		}) : {
			musics: [],
			waitingParseMetadata: false
		};
		let updated = false;
		if (removedMusicIds.size) {
			await sendMusicListAction({
				action: "list_music_remove",
				data: {
					listId: list.id,
					ids: Array.from(removedMusicIds),
					sync: true
				}
			});
			updated ||= true;
		}
		if (newMusics.length) {
			await sendMusicListAction({
				action: "list_music_add",
				data: {
					addMusicLocationType: getSettings()["list.addMusicLocationType"],
					id: list.id,
					musicInfos: newMusics
				}
			});
			if (waitingParseMetadata && list.meta.lazzyParseMeta !== true) await handleMusicsParseBatch(list.meta.extensionId, list.meta.source, list.id, newMusics);
			updated ||= true;
		}
		if (list.meta.lazzyParseMeta !== true) {
			const unparsedMusics = musics.filter((m) => m.meta.unparsed);
			if (unparsedMusics.length) {
				await handleMusicsParseBatch(list.meta.extensionId, list.meta.source, list.id, unparsedMusics);
				updated ||= true;
			}
		}
		await sendMusicListAction({
			action: "list_update",
			data: {
				lists: [{
					...list,
					meta: {
						...list.meta,
						syncTime: Date.now()
					}
				}],
				sync: true
			}
		});
	} catch (err) {
		require_index.logs.App.logcat.error(`[Remote List]Sync error: ${list.name} (${list.id})`, err);
		throw err;
	}
};
var handleSyncList$2 = async () => {
	if (state$3.syncing || !state$3.waitingSyncLists.length) return;
	state$3.syncing = true;
	while (state$3.waitingSyncLists.length) await syncList$2(state$3.waitingSyncLists.shift()).catch(() => {});
	state$3.syncing = false;
};
var syncAllList$1 = require_nodejs.throttle(async () => {
	const extensionList = await workers.extensionService.getLocalExtensionList();
	const userLists = (await workers.dbService.getAllUserLists()).userList;
	const filteredExts = /* @__PURE__ */ new Map();
	for (const ext of extensionList) {
		var _ext$contributes$list;
		if (!ext.loaded || !((_ext$contributes$list = ext.contributes.listProviders) === null || _ext$contributes$list === void 0 ? void 0 : _ext$contributes$list.length)) continue;
		let filteredExt = filteredExts.get(ext.id);
		if (!filteredExt) filteredExts.set(ext.id, filteredExt = /* @__PURE__ */ new Set());
		for (const lp of ext.contributes.listProviders) if (lp.id) filteredExt.add(lp.id);
	}
	if (!filteredExts.size) return;
	state$3.waitingSyncLists = Array.from(/* @__PURE__ */ new Set([...state$3.waitingSyncLists, ...userLists.filter((l) => {
		if (l.type !== "remote") return false;
		const ids = filteredExts.get(l.meta.extensionId);
		if (!ids) return false;
		if (ids.has(l.meta.source)) return true;
		return false;
	})]));
	handleSyncList$2();
}, 500);
var runSyncLoadedExtensionList$1 = require_nodejs.throttle(async () => {
	if (!state$3.loadedExtensions.length) return;
	const extensionList = await workers.extensionService.getLocalExtensionList();
	const userLists = (await workers.dbService.getAllUserLists()).userList;
	const filteredExts = /* @__PURE__ */ new Map();
	const exts = new Map(extensionList.map((e) => [e.id, e]));
	while (state$3.loadedExtensions.length) {
		var _ext$contributes$list2;
		const extId = state$3.loadedExtensions.shift();
		const ext = exts.get(extId);
		if (!ext || !ext.loaded || !((_ext$contributes$list2 = ext.contributes.listProviders) === null || _ext$contributes$list2 === void 0 ? void 0 : _ext$contributes$list2.length)) continue;
		let filteredExt = filteredExts.get(ext.id);
		if (!filteredExt) filteredExts.set(ext.id, filteredExt = /* @__PURE__ */ new Set());
		for (const lp of ext.contributes.listProviders) if (lp.id) filteredExt.add(lp.id);
	}
	if (!filteredExts.size) return;
	state$3.waitingSyncLists = Array.from(/* @__PURE__ */ new Set([...state$3.waitingSyncLists, ...userLists.filter((l) => {
		if (l.type !== "remote") return false;
		const ids = filteredExts.get(l.meta.extensionId);
		if (!ids) return false;
		if (ids.has(l.meta.source)) return true;
		return false;
	})]));
	handleSyncList$2();
}, 500);
var initListProvider$1 = async () => {
	let initCount = 0;
	const handleRunSyncList = () => {
		initCount++;
		if (initCount < 2) runSyncLoadedExtensionList$1();
	};
	winMainReadyEvent.on(handleRunSyncList);
	extensionEvent.on("extensionEvent", (event) => {
		switch (event.action) {
			case "starting":
				state$3.initing = true;
				break;
			case "started":
				state$3.initing = false;
				handleRunSyncList();
				break;
			case "loaded":
				state$3.loadedExtensions.push(event.data.id);
				if (!state$3.initing) runSyncLoadedExtensionList$1();
		}
	});
	musicListEvent.on("list_create", async (pos, lists) => {
		for (const list of lists) {
			if (list.type !== "remote") continue;
			state$3.waitingSyncLists.push(list);
		}
		if (!state$3.initing) handleSyncList$2();
	});
	musicListEvent.on("list_update", async (lists, isSync, isRemote) => {
		if (isSync || isRemote) return;
		for (const list of lists) {
			if (list.type !== "remote") continue;
			state$3.waitingSyncLists.push(list);
		}
		if (!state$3.initing) handleSyncList$2();
	});
};
// ../app/modules/musicList/localListProvider.ts
var verifyLocalListCreate = async (info) => {
	await require_nodejs.checkPathWithError(info.meta.path, true);
};
var verifyLocalListUpdate = async (info) => {
	if (info.meta.deviceId !== getDeviceId()) return;
	await require_nodejs.checkPathWithError(info.meta.path, true);
};
var verifyLocalListMusicRemove = async (listInfo, musics) => {
	if (!listInfo.meta.enabledRemove || listInfo.meta.deviceId !== getDeviceId()) return;
	if (musics.length > 1) {
		if (await showMessageBox({
			type: "warning",
			modal: true,
			title: t("extension.list_provider.local_list_remove_music_files_confirm_title"),
			detail: t("extension.list_provider.local_list_remove_music_files_confirm", {
				name: listInfo.name,
				count: musics.length
			}),
			buttons: [{ text: t("cancel_button_text_2") }, { text: t("confirm_button_text") }]
		}) != 1) throw new Error(t("extension.list_provider.local_list_remove_music_files_cancelled"));
	}
	workers.utilService.removeMusicFiles(musics.map((m) => m.meta.filePath));
};
var watcherMap = /* @__PURE__ */ new Map();
var removeWatcher = async (listId) => {
	const unwatch = watcherMap.get(listId);
	if (!unwatch) return;
	await unwatch[1]();
	watcherMap.delete(listId);
};
var verifyLocalListDelete = async (info) => {
	await removeWatcher(info.id);
};
var state$2 = {
	syncing: false,
	waitingSyncLists: []
};
var handleMusicsParse = async (listId, list, index = -1) => {
	const musics = list.slice(index + 1, index + 101);
	let musicInfos = await workers.utilService.parseLocalMusicInfosMetadata(musics);
	if (musicInfos.length) await sendMusicListAction({
		action: "list_music_update",
		data: musicInfos.map((music) => {
			return {
				id: listId,
				musicInfo: music
			};
		})
	});
	index += 100;
	if (list.length - 1 > index) musicInfos = [...musicInfos, ...await handleMusicsParse(listId, list, index)];
	return musicInfos;
};
var handleCreateAndAddMusics = async (listId, filePaths, index = -1) => {
	const paths = filePaths.slice(index + 1, index + 101);
	let musicInfos = await workers.utilService.createLocalMusicInfos(paths, getDeviceId(), false);
	if (musicInfos.length) await sendMusicListAction({
		action: "list_music_add",
		data: {
			addMusicLocationType: index > -1 ? "bottom" : getSettings()["list.addMusicLocationType"],
			id: listId,
			musicInfos
		}
	});
	index += 100;
	if (filePaths.length - 1 > index) musicInfos = [...musicInfos, ...await handleCreateAndAddMusics(listId, filePaths, index)];
	return musicInfos;
};
var handleAddMusics = async (listId, filePaths, parseMetadata) => {
	const musics = await handleCreateAndAddMusics(listId, filePaths);
	if (parseMetadata) {
		const parsedMusicInfos = await handleMusicsParse(listId, musics);
		if (musics.length !== parsedMusicInfos.length) {
			const failedIds = new Set(musics.map((m) => m.id));
			for (const m of parsedMusicInfos) failedIds.delete(m.id);
			await sendMusicListAction({
				action: "list_music_remove",
				data: {
					listId,
					ids: Array.from(failedIds),
					sync: true
				}
			});
		}
		return parsedMusicInfos.length;
	}
	return musics.length;
};
var handleChangeMusics = async (listId, filePaths, index = -1) => {
	const paths = filePaths.slice(index + 1, index + 101);
	const musicInfos = await workers.utilService.createLocalMusicInfos(paths, getDeviceId(), true);
	let failedCount = paths.length - musicInfos.length;
	if (musicInfos.length) await sendMusicListAction({
		action: "list_music_update",
		data: musicInfos.map((music) => {
			return {
				id: listId,
				musicInfo: music
			};
		})
	});
	index += 100;
	if (filePaths.length - 1 > index) failedCount += await handleChangeMusics(listId, filePaths, index);
	return failedCount;
};
var handleReadyWatcher = async (listId, files, parseMetadata) => {
	const musics = await workers.dbService.getListMusics(listId);
	const remoteIds = new Set(files);
	const newMusicIds = /* @__PURE__ */ new Set();
	const removedMusicIds = /* @__PURE__ */ new Set();
	const localIds = /* @__PURE__ */ new Set();
	const deviceId = getDeviceId();
	for (const music of musics) {
		if (!remoteIds.has(music.id) || music.meta.deviceId !== deviceId) {
			removedMusicIds.add(music.id);
			continue;
		}
		localIds.add(music.id);
	}
	for (const id of remoteIds) if (!localIds.has(id)) newMusicIds.add(id);
	if (removedMusicIds.size) await sendMusicListAction({
		action: "list_music_remove",
		data: {
			listId,
			ids: Array.from(removedMusicIds),
			sync: true
		}
	});
	if (newMusicIds.size) await handleAddMusics(listId, Array.from(newMusicIds), parseMetadata);
	if (parseMetadata) {
		const unparsedMusics = musics.filter((m) => m.meta.unparsed);
		if (!unparsedMusics.length) return;
		await handleMusicsParse(listId, unparsedMusics);
	}
};
var handleMusicAdd = async (listId, paths, parseMetadata) => {
	const musics = await workers.dbService.getListMusics(listId);
	const musicIds = new Set(musics.map((m) => m.id));
	const newIds = paths.filter((p) => !musicIds.has(p));
	if (!newIds.length) return;
	await handleAddMusics(listId, newIds, parseMetadata);
};
var handleMusicRemove = async (listId, paths) => {
	const musics = await workers.dbService.getListMusics(listId);
	const removedIds = [];
	for (const music of musics) {
		if (!paths.includes(music.id)) continue;
		removedIds.push(music.id);
	}
	if (!removedIds.length) return;
	await sendMusicListAction({
		action: "list_music_remove",
		data: {
			listId,
			ids: removedIds,
			sync: true
		}
	});
};
var handleMusicChanged = async (listId, paths) => {
	const musics = await workers.dbService.getListMusics(listId);
	const changedIds = [];
	for (const music of musics) {
		if (!paths.includes(music.id)) continue;
		changedIds.push(music.id);
	}
	if (!changedIds.length) return;
	await handleChangeMusics(listId, changedIds);
};
var syncList$1 = async (list) => {
	const targetWatch = watcherMap.get(list.id);
	if (targetWatch) {
		if (targetWatch[0] === list.meta.path) return;
		await removeWatcher(list.id);
	}
	await require_nodejs.checkPathWithError(list.meta.path, true);
	let promiseFuncs;
	const promise = new Promise((resolve, reject) => {
		promiseFuncs = [resolve, reject];
	});
	let ready = false;
	let addFiles = [];
	let removedFiles = [];
	let changedFiles = [];
	const flushChangedFiles = () => {
		let _addFiles = addFiles;
		addFiles = [];
		let _removedFiles = removedFiles;
		removedFiles = [];
		let _changedFiles = changedFiles;
		changedFiles = [];
		return [
			_addFiles,
			_removedFiles,
			_changedFiles
		];
	};
	const throttledChange = require_nodejs.throttle(async () => {
		const [addFiles, removedFiles, changedFiles] = flushChangedFiles();
		for (const id of removedFiles) {
			const idx = addFiles.indexOf(id);
			if (idx !== -1) addFiles.splice(idx, 1);
			const idx2 = changedFiles.indexOf(id);
			if (idx2 !== -1) changedFiles.splice(idx2, 1);
		}
		for (const id of addFiles) {
			const idx = changedFiles.indexOf(id);
			if (idx !== -1) changedFiles.splice(idx, 1);
		}
		let updated = false;
		if (removedFiles.length) {
			await handleMusicRemove(list.id, removedFiles);
			updated ||= true;
		}
		if (addFiles.length) {
			await handleMusicAdd(list.id, addFiles, list.meta.lazzyParseMeta !== true);
			updated ||= true;
		}
		if (changedFiles.length) {
			await handleMusicChanged(list.id, changedFiles);
			updated ||= true;
		}
		if (updated) sendMusicListAction({
			action: "list_update",
			data: {
				lists: [{
					...list,
					meta: {
						...list.meta,
						syncTime: Date.now()
					}
				}],
				sync: true
			}
		});
	}, 1e3);
	const onFileProxy = require_message2call.createProxyCallback((action, path, ctimeMs, mtimeMs, size) => {
		switch (action) {
			case "add":
				addFiles.push(path);
				if (ready) throttledChange();
				break;
			case "unlink":
				removedFiles.push(path);
				if (ready) throttledChange();
				break;
			case "change":
				changedFiles.push(path);
				if (ready) throttledChange();
		}
	});
	const onReadyProxy = require_message2call.createProxyCallback(async () => {
		const [addFiles, removedFiles] = flushChangedFiles();
		require_index.logs.App.logcat.debug(`[Local list]Watcher ready: ${list.name} (${list.id}), add: ${addFiles.length}, remove: ${removedFiles.length}`);
		for (const id of removedFiles) {
			const idx = addFiles.indexOf(id);
			if (idx !== -1) addFiles.splice(idx, 1);
		}
		await handleReadyWatcher(list.id, addFiles, list.meta.lazzyParseMeta !== true);
		sendMusicListAction({
			action: "list_update",
			data: {
				lists: [{
					...list,
					meta: {
						...list.meta,
						syncTime: Date.now()
					}
				}],
				sync: true
			}
		});
		ready = true;
		promiseFuncs[0]();
	});
	const onErrorProxy = require_message2call.createProxyCallback(async (message) => {
		const err = new Error(t("extension.list_provider.local_list_watcher_error", {
			name: list.name,
			message
		}));
		promiseFuncs[1](err);
	});
	const id = await workers.utilService.createMusicDirWatcher(list.meta.path, onFileProxy, onReadyProxy, onErrorProxy, {
		recursive: list.meta.includeSubDir,
		usePolling: list.meta.usePolling,
		ignorePermissionErrors: list.meta.ignorePermissionErrors
	});
	watcherMap.set(list.id, [list.meta.path, async () => {
		await workers.utilService.removeMusicDirWatcher(id);
		onFileProxy.releaseProxy();
		onReadyProxy.releaseProxy();
		onErrorProxy.releaseProxy();
	}]);
	return promise;
};
var handleSyncList$1 = async () => {
	if (state$2.syncing || !state$2.waitingSyncLists.length) return;
	state$2.syncing = true;
	while (state$2.waitingSyncLists.length) {
		const list = state$2.waitingSyncLists.shift();
		await syncList$1(list).catch((err) => {
			console.error("Sync list error:", err);
			showMessageBox({ detail: t("extension.list_provider.get_list_music_ids_error", {
				name: list.name,
				err: err.message
			}) });
		});
	}
	state$2.syncing = false;
};
var runSyncList$1 = async () => {
	const userLists = (await workers.dbService.getAllUserLists()).userList;
	const deviceId = getDeviceId();
	state$2.waitingSyncLists = Array.from(/* @__PURE__ */ new Set([...state$2.waitingSyncLists, ...userLists.filter((l) => l.type === "local" && l.meta.deviceId === deviceId)]));
	handleSyncList$1();
};
var initLocalListProvider = async () => {
	winMainReadyEvent.on(runSyncList$1);
	musicListEvent.on("list_create", async (pos, lists) => {
		for (const list of lists) {
			if (list.type !== "local") continue;
			state$2.waitingSyncLists.push(list);
		}
		handleSyncList$1();
	});
	musicListEvent.on("list_update", async (lists, isSync, isRemote) => {
		if (isSync || isRemote) return;
		for (const list of lists) {
			if (list.type !== "local" || list.meta.deviceId !== getDeviceId()) continue;
			await removeWatcher(list.id);
			state$2.waitingSyncLists.push(list);
		}
		handleSyncList$1();
	});
};
var syncLocalList = async (list) => {
	await removeWatcher(list.id);
	await syncList$1(list);
};
var sortWatcherMap = /* @__PURE__ */ new Map();
var sortMusics = (musics, files, type) => {
	const idMap = /* @__PURE__ */ new Map();
	for (const music of musics) idMap.set(music.meta.filePath, music.id);
	let sortedFiles = Array.from(files.entries());
	const ids = [];
	switch (type) {
		case "ctime_asc":
			sortedFiles.sort((a, b) => {
				return a[1].ctimeMs - b[1].ctimeMs;
			});
			break;
		case "ctime_desc":
			sortedFiles.sort((a, b) => {
				return b[1].ctimeMs - a[1].ctimeMs;
			});
			break;
		case "mtime_asc":
			sortedFiles.sort((a, b) => {
				return a[1].mtimeMs - b[1].mtimeMs;
			});
			break;
		case "mtime_desc":
			sortedFiles.sort((a, b) => {
				return b[1].mtimeMs - a[1].mtimeMs;
			});
			break;
		case "size_asc":
			sortedFiles.sort((a, b) => {
				return a[1].size - b[1].size;
			});
			break;
		case "size_desc": sortedFiles.sort((a, b) => {
			return b[1].size - a[1].size;
		});
	}
	for (const [path] of sortedFiles) {
		const id = idMap.get(path);
		if (id) ids.push(id);
	}
	return ids;
};
var removeSortWatcher = async (listId) => {
	const unwatch = sortWatcherMap.get(listId);
	if (!unwatch) return;
	await unwatch[1]();
	sortWatcherMap.delete(listId);
};
var sortLocalListMusics = async (info, musics, type) => {
	await removeSortWatcher(info.id).catch(() => {});
	return new Promise((resolve, reject) => {
		let files = /* @__PURE__ */ new Map();
		const onFileProxy = require_message2call.createProxyCallback((action, path, ctimeMs, mtimeMs, size) => {
			switch (action) {
				case "add":
				case "change":
					files.set(path, {
						ctimeMs: ctimeMs || 0,
						mtimeMs: mtimeMs || 0,
						size: size || 0
					});
					break;
				case "unlink": files.delete(path);
			}
		});
		const onReadyProxy = require_message2call.createProxyCallback(async () => {
			removeSortWatcher(info.id).catch(() => {});
			resolve(sortMusics(musics, files, type));
		});
		const onErrorProxy = require_message2call.createProxyCallback(async (message) => {
			removeSortWatcher(info.id).catch(() => {});
			reject(new Error(t("extension.list_provider.local_list_watcher_error", {
				name: info.name,
				message
			})));
		});
		workers.utilService.createMusicDirWatcher(info.meta.path, onFileProxy, onReadyProxy, onErrorProxy, {
			recursive: info.meta.includeSubDir,
			persistent: false,
			usePolling: info.meta.usePolling,
			ignorePermissionErrors: info.meta.ignorePermissionErrors
		}).then((id) => {
			sortWatcherMap.set(info.id, [info.meta.path, async () => {
				await workers.utilService.removeMusicDirWatcher(id);
				onFileProxy.releaseProxy();
				onReadyProxy.releaseProxy();
				onErrorProxy.releaseProxy();
			}]);
		}).catch((err) => {
			reject(err);
		});
	});
};
var parseLocalMusicInfoMetadata = async (musicInfo) => {
	const info = await workers.utilService.parseLocalMusicInfoMetadata(musicInfo.meta.filePath);
	if (!info) return null;
	const { meta, ...base } = info;
	return {
		...musicInfo,
		...base,
		meta: {
			...musicInfo.meta,
			...meta
		}
	};
};
// ../app/modules/musicList/event.ts
var dbService$4;
var Event$7 = class extends require_Event.Event {
	emitEvent(eventName, ...args) {
		this.emit(eventName, ...args);
	}
	list_changed() {
		this.emitEvent("list_changed");
	}
	list_music_changed(ids) {
		this.emitEvent("list_music_changed", ids);
	}
	/**
	* 覆盖整个列表数据
	* @param listData 列表数据
	* @param isRemote 是否属于远程操作
	*/
	async list_data_overwrite(listData, isRemote = false) {
		await dbService$4.breakChangeBackup();
		await dbService$4.listDataOverwrite(listData);
		this.emitEvent("list_data_overwrite", listData, isRemote);
		this.list_changed();
	}
	/**
	* 批量创建列表
	* @param position 列表位置
	* @param lists 列表信息
	* @param isRemote 是否属于远程操作
	*/
	async list_create(position, lists, isRemote = false) {
		for (const list of lists) switch (list.type) {
			case "local":
				await verifyLocalListCreate(list);
				break;
			case "remote": await verifyListCreate(list);
		}
		await dbService$4.createUserLists(position, lists);
		this.emitEvent("list_create", position, lists, isRemote);
		this.list_changed();
	}
	/**
	* 批量删除列表及列表内歌曲
	* @param ids 列表ids
	* @param isRemote 是否属于远程操作
	*/
	async list_remove(ids, isRemote = false) {
		const userList = (await dbService$4.getAllUserLists()).userList;
		for (const id of ids) {
			const targetList = userList.find((l) => l.id === id);
			if (targetList) switch (targetList.type) {
				case "local":
					await verifyLocalListDelete(targetList);
					break;
				case "remote": await verifyListDelete(targetList);
			}
		}
		await dbService$4.removeUserLists(ids);
		this.emitEvent("list_remove", ids, isRemote);
		this.list_changed();
	}
	/**
	* 批量更新列表信息
	* @param lists 列表信息
	* @param isSync 是否为同步操作
	* @param isRemote 是否属于远程操作
	*/
	async list_update(lists, isSync = false, isRemote = false) {
		if (!isSync && !isRemote) {
			for (const list of lists) switch (list.type) {
				case "local":
					await verifyLocalListUpdate(list);
					break;
				case "remote": await verifyListUpdate(list);
			}
			await dbService$4.updateUserLists(lists);
		}
		this.emitEvent("list_update", lists, isSync, isRemote);
		this.list_changed();
	}
	/**
	* 批量移动列表
	* @param id 目标列表id
	* @param position 列表位置
	* @param lists 列表信息
	* @param isRemote 是否属于远程操作
	*/
	async list_move(id, position, ids, isRemote = false) {
		await dbService$4.moveUserList(id, position, ids);
		this.emitEvent("list_update", id, position, ids, isRemote);
		this.list_changed();
	}
	/**
	* 批量更新列表位置
	* @param position 列表位置
	* @param ids 列表ids
	* @param isRemote 是否属于远程操作
	*/
	async list_update_position(position, ids, isRemote = false) {
		await dbService$4.updateUserListsPosition(position, ids);
		this.emitEvent("list_update_position", position, ids, isRemote);
		this.list_changed();
	}
	/**
	* 覆盖列表内歌曲
	* @param listId 列表id
	* @param musicInfos 音乐信息
	* @param isRemote 是否属于远程操作
	*/
	async list_music_overwrite(listId, musicInfos, isRemote = false) {
		await dbService$4.musicOverwrite(listId, musicInfos);
		this.emitEvent("list_music_overwrite", listId, musicInfos, isRemote);
		this.list_music_changed([listId]);
		this.list_changed();
	}
	/**
	* 批量添加歌曲到列表
	* @param listId 列表id
	* @param musicInfos 添加的歌曲信息
	* @param addMusicLocationType 添加在到列表的位置
	* @param isRemote 是否属于远程操作
	*/
	async list_music_add(listId, musicInfos, addMusicLocationType, isRemote = false) {
		await dbService$4.musicsAdd(listId, musicInfos, addMusicLocationType);
		this.emitEvent("list_music_add", listId, musicInfos, addMusicLocationType, isRemote);
		this.list_music_changed([listId]);
		this.list_changed();
	}
	/**
	* 批量移动歌曲
	* @param fromId 源列表id
	* @param toId 目标列表id
	* @param musicInfos 移动的歌曲信息
	* @param addMusicLocationType 添加在到列表的位置
	* @param isRemote 是否属于远程操作
	*/
	async list_music_move(fromId, toId, musicInfos, addMusicLocationType, isRemote = false) {
		await dbService$4.musicsMove(fromId, toId, musicInfos, addMusicLocationType);
		this.emitEvent("list_music_move", fromId, toId, musicInfos, addMusicLocationType, isRemote);
		this.list_music_changed([fromId, toId]);
		this.list_changed();
	}
	/**
	* 批量移除歌曲
	* @param listId
	* @param listId 列表Id
	* @param ids 要删除歌曲的id
	* @param isSync 是否为同步操作
	* @param isRemote 是否属于远程操作
	*/
	async list_music_remove(listId, ids, isSync = false, isRemote = false) {
		if (!isSync && !isRemote) switch (listId) {
			case require_nodejs.LIST_IDS.DEFAULT:
			case require_nodejs.LIST_IDS.LOVE:
			case require_nodejs.LIST_IDS.LAST_PLAYED: break;
			default: {
				const listInfo = await dbService$4.getUserListById(listId);
				if (!listInfo) throw new Error("list not found");
				switch (listInfo.type) {
					case "local":
						await verifyLocalListMusicRemove(listInfo, await dbService$4.getListMusicsByIds(listId, ids));
						break;
					case "remote": await verifyMusicRemove(listInfo, await dbService$4.getListMusicsByIds(listId, ids));
				}
			}
		}
		await dbService$4.musicsRemove(listId, ids);
		this.emitEvent("list_music_remove", listId, ids, isSync, isRemote);
		this.list_music_changed([listId]);
		this.list_changed();
	}
	/**
	* 批量更新歌曲信息
	* @param musicInfos 歌曲&列表信息
	* @param isRemote 是否属于远程操作
	*/
	async list_music_update(musicInfos, isRemote = false) {
		await dbService$4.musicsUpdate(musicInfos);
		this.emitEvent("list_music_update", musicInfos, isRemote);
		this.list_changed();
	}
	/**
	* 本地更新歌曲图片
	* @param listId
	* @param musicId
	* @param pic
	*/
	async list_music_update_pic(listId, musicInfo) {
		const info = [{
			id: listId,
			musicInfo: await dbService$4.musicPicUpdate(listId, musicInfo.id, musicInfo.meta.picUrl || "") || musicInfo
		}];
		this.emitEvent("list_music_update_pic", info, false);
		this.list_changed();
		this.emitEvent("listAction", {
			action: "list_music_update",
			data: info
		});
	}
	/**
	* 本地更新歌曲基础信息
	* @param listId
	* @param musicInfo
	*/
	async list_music_base_info_update(listId, musicInfos) {
		const info = (await dbService$4.musicBaseInfosUpdate(listId, musicInfos)).map((musicInfo) => ({
			id: listId,
			musicInfo
		}));
		this.emitEvent("list_music_update", info, false);
		this.list_changed();
		this.emitEvent("listAction", {
			action: "list_music_update",
			data: info
		});
	}
	/**
	* 清空列表内的歌曲
	* @param ids 列表Id
	* @param isRemote 是否属于远程操作
	*/
	async list_music_clear(ids, isRemote = false) {
		await dbService$4.musicsClear(ids);
		this.emitEvent("list_music_clear", ids, isRemote);
		this.list_music_changed(ids);
		this.list_changed();
	}
	/**
	* 批量更新歌曲位置
	* @param listId 列表ID
	* @param position 新位置
	* @param ids 歌曲id
	* @param isRemote 是否属于远程操作
	*/
	async list_music_update_position(listId, position, ids, isRemote = false) {
		await dbService$4.musicsPositionUpdate(listId, position, ids);
		this.emitEvent("list_music_update_position", listId, position, ids, isRemote);
		this.list_changed();
	}
	/**
	* 列表操作
	* @param action
	*/
	async listAction(action) {
		switch (action.action) {
			case "list_data_overwrite":
				await this.list_data_overwrite(action.data);
				break;
			case "list_create":
				await this.list_create(action.data.position, action.data.listInfos);
				break;
			case "list_remove":
				await this.list_remove(action.data);
				break;
			case "list_move":
				await this.list_move(action.data.id, action.data.position, action.data.ids);
				break;
			case "list_update":
				await this.list_update(action.data.lists, action.data.sync);
				break;
			case "list_update_position":
				await this.list_update_position(action.data.position, action.data.ids);
				break;
			case "list_music_add":
				await this.list_music_add(action.data.id, action.data.musicInfos, action.data.addMusicLocationType);
				break;
			case "list_music_move":
				await this.list_music_move(action.data.fromId, action.data.toId, action.data.musicInfos, action.data.addMusicLocationType);
				break;
			case "list_music_remove":
				await this.list_music_remove(action.data.listId, action.data.ids, action.data.sync);
				break;
			case "list_music_update":
				await this.list_music_update(action.data);
				break;
			case "list_music_update_position":
				await this.list_music_update_position(action.data.listId, action.data.position, action.data.ids);
				break;
			case "list_music_overwrite":
				await this.list_music_overwrite(action.data.listId, action.data.musicInfos);
				break;
			case "list_music_clear": await this.list_music_clear(action.data);
		}
		this.emitEvent("listAction", action);
	}
};
var musicListEvent = new Event$7();
var initMusicListEvent = (_dbService) => {
	dbService$4 = _dbService;
};
// ../app/modules/musicList/index.ts
var dbService$3;
var scrollInfo;
var getScrollInfo;
var saveScrollInfo;
var initMusicList$1 = async (_dbService, _getScrollInfo, _saveScrollInfo) => {
	dbService$3 = _dbService;
	initMusicListEvent(_dbService);
	getScrollInfo = _getScrollInfo;
	saveScrollInfo = _saveScrollInfo;
	await initLocalListProvider();
};
var getAllUserLists = async () => {
	return dbService$3.getAllUserLists();
};
var getListMusics = async (listId) => {
	return dbService$3.getListMusics(listId);
};
var cacheListCovers = /* @__PURE__ */ new Map();
var getListsCover$1 = async (ids, getMusicPic) => {
	const emptyCoverListIds = [];
	const covers = {};
	for (const id of ids) {
		if (cacheListCovers.has(id)) {
			covers[id] = cacheListCovers.get(id);
			continue;
		}
		emptyCoverListIds.push(id);
	}
	if (emptyCoverListIds.length) {
		const coverPromises = (await workers.dbService.getListsFirstMusics(emptyCoverListIds)).map(async (musics, index) => {
			const listId = emptyCoverListIds[index];
			if (!musics.length) return [listId, null];
			return getMusicPic({
				musicInfo: musics[0],
				listId
			}).then((picInfo) => {
				return [listId, picInfo.url];
			}).catch(() => {
				return [listId, null];
			});
		});
		const coversResult = await Promise.all(coverPromises);
		for (const [listId, pic] of coversResult) {
			covers[listId] = pic;
			cacheListCovers.set(listId, pic);
		}
	}
	return covers;
};
var clearListCoverCache = (id) => {
	if (id) cacheListCovers.delete(id);
	else cacheListCovers.clear();
};
var getMusicExistListIds = async (musicId) => {
	return dbService$3.getMusicExistListIds(musicId);
};
var checkListExistMusic = async (listId, musicId) => {
	return dbService$3.checkListExistMusic(listId, musicId);
};
var initScrollInfo = async () => {
	scrollInfo ??= new Map(Object.entries(await getScrollInfo()));
};
var saveListScrollInfoThrottle = require_nodejs.throttle(() => {
	saveScrollInfo(Object.fromEntries(scrollInfo));
}, 500);
var getListScrollInfo = async () => {
	await initScrollInfo();
	return Object.fromEntries(scrollInfo);
};
var saveListScrollPosition = async (id, position) => {
	await initScrollInfo();
	scrollInfo.set(id, position);
	saveListScrollInfoThrottle();
};
var removeListScrollInfo = async (ids) => {
	await initScrollInfo();
	for (const id of ids) scrollInfo.delete(id);
	saveListScrollInfoThrottle();
};
var overrideListScrollInfo = async (ids) => {
	await initScrollInfo();
	for (const id of scrollInfo.keys()) {
		if (ids.includes(id)) continue;
		scrollInfo.delete(id);
	}
	saveListScrollInfoThrottle();
};
var waitUpdateListIds = /* @__PURE__ */ new Set();
var updateSongCountThrottle = require_nodejs.throttle(async () => {
	let updatedLists = [];
	const listIds = Array.from(waitUpdateListIds);
	waitUpdateListIds.clear();
	const targetLists = await dbService$3.getListInfos(listIds);
	for (const targetList of targetLists) if (targetList) updatedLists.push(targetList);
	if (updatedLists.length) musicListEvent.listAction({
		action: "list_update",
		data: {
			lists: updatedLists,
			sync: true
		}
	});
}, 500);
var updateSongCount = async (listIds) => {
	for (const id of listIds) waitUpdateListIds.add(id);
	updateSongCountThrottle();
};
var sendMusicListAction = async (action) => {
	await musicListEvent.listAction(action);
	switch (action.action) {
		case "list_music_overwrite":
			updateSongCount([action.data.listId]);
			break;
		case "list_music_add":
			updateSongCount([action.data.id]);
			break;
		case "list_music_move":
			updateSongCount([action.data.toId, action.data.fromId]);
			break;
		case "list_music_remove":
			updateSongCount([action.data.listId]);
			break;
		case "list_music_clear":
			updateSongCount(action.data);
			break;
		case "list_data_overwrite": {
			const ids = [
				require_nodejs.LIST_IDS.DEFAULT,
				require_nodejs.LIST_IDS.LOVE,
				...action.data.userList.map((l) => l.id)
			];
			updateSongCount(ids);
			overrideListScrollInfo(ids);
			break;
		}
		case "list_remove": removeListScrollInfo(action.data);
	}
};
var updateMusicBaseInfo = async (listId, musicInfos) => {
	await musicListEvent.list_music_base_info_update(listId, musicInfos);
};
var onMusicListAction = (listAction) => {
	musicListEvent.on("listAction", listAction);
	return () => {
		musicListEvent.off("listAction", listAction);
	};
};
var updateMusicPosition = async (listId, ids) => {
	const musicInfos = await workers.dbService.getListMusics(listId);
	const musicIds = new Set(musicInfos.map((m) => m.id));
	ids = ids.filter((id) => musicIds.has(id));
	await sendMusicListAction({
		action: "list_music_update_position",
		data: {
			ids,
			listId,
			position: getSettings()["list.addMusicLocationType"] === "top" ? 0 : musicInfos.length - 1
		}
	});
};
var addFolderMusicTasks = /* @__PURE__ */ new Map();
var addFolderMusics = async (listId, filePaths, onEnd) => {
	let parsePromise = Promise.resolve(0);
	let files = [];
	const onFilesProxy = require_message2call.createProxyCallback(async (paths) => {
		require_nodejs.arrPush(files, paths);
		parsePromise = handleAddMusics(listId, paths, true);
		await parsePromise;
	});
	const onEndProxy = require_message2call.createProxyCallback((canceled) => {
		addFolderMusicTasks.delete(listId);
		parsePromise.finally(() => {
			updateMusicPosition(listId, files);
			if (canceled) onEnd(null);
			else onEnd();
			onFilesProxy.releaseProxy();
			onEndProxy.releaseProxy();
		});
	});
	const id = await workers.utilService.scanFolderMusics(filePaths, onFilesProxy, onEndProxy);
	addFolderMusicTasks.set(listId, () => {
		workers.utilService.stopFolderMusicsScan(id);
		onFilesProxy.releaseProxy();
		onEndProxy.releaseProxy();
	});
	return listId;
};
var cancelAddFolderMusics = async (taskId) => {
	const cancel = addFolderMusicTasks.get(taskId);
	if (!cancel) return;
	cancel();
};
var syncUserList = async (id) => {
	const targetList = (await workers.dbService.getAllUserLists()).userList.find((l) => l.id === id);
	if (!targetList) throw new Error("list not found");
	switch (targetList.type) {
		case "local":
			if (targetList.meta.deviceId !== getDeviceId()) throw new Error("can not sync local list of other device");
			return syncLocalList(targetList);
		case "remote": return syncList$2(targetList);
		case "online": return syncList(targetList);
		default:
			console.log("not sync list", targetList);
			throw new Error("not supported list type");
	}
};
var runSyncUserListTask = () => {
	const now = /* @__PURE__ */ new Date();
	const next = new Date(now);
	next.setHours(require_nodejs.getRandom(11, 12), require_nodejs.getRandom(0, 59), require_nodejs.getRandom(0, 59), require_nodejs.getRandom(0, 999));
	if (next.getTime() - now.getTime() <= 18e5) next.setDate(next.getDate() + 1);
	const nextDelay = next.getTime() - now.getTime();
	setTimeout(() => {
		syncAllList$1();
		syncAllList();
		runSyncUserListTask();
	}, nextDelay);
};
var parseMusicMetadata = async (listId, musicInfo) => {
	const targetList = (await workers.dbService.getAllUserLists()).userList.find((l) => l.id === listId);
	if (musicInfo.isLocal) {
		if ((targetList === null || targetList === void 0 ? void 0 : targetList.type) === "local" && targetList.meta.deviceId !== getDeviceId()) return null;
		return parseLocalMusicInfoMetadata(musicInfo);
	}
	return parseMusicInfoMetadata(musicInfo);
};
var sortListMusics = async (id, list, type) => {
	const targetList = (await workers.dbService.getAllUserLists()).userList.find((l) => l.id === id);
	if (!targetList) throw new Error("list not found");
	switch (targetList.type) {
		case "local":
			if (targetList.meta.deviceId !== getDeviceId()) throw new Error("can not sync local list of other device");
			return sortLocalListMusics(targetList, list, type);
		case "remote": return sortUserList(targetList, list, type);
		default:
			console.log("not sync list", targetList);
			throw new Error("not supported list type");
	}
};
// ../app/modules/resources/shared.ts
var extensionSerive;
var initService = async (_extensionSerive) => {
	extensionSerive = _extensionSerive;
	resourceState.resources = (await extensionSerive.getResourceList()).resources;
	extensionEvent.on("extensionEvent", (event) => {
		if (event.action != "resourceUpdated") return;
		resourceState.resources = event.data.resources;
	});
};
var services = { get extensionSerive() {
	return extensionSerive;
} };
var resourceState = { resources: {} };
// ../app/modules/resources/searchMeta.ts
var tipSearch = async ({ extensionId, source, keyword }) => {
	return services.extensionSerive.resourceAction("tipSearch", {
		extensionId,
		source,
		keyword
	}).then((result) => {
		return result ?? [];
	});
};
var hotSearch = async ({ extensionId, source }) => {
	return services.extensionSerive.resourceAction("hotSearch", {
		extensionId,
		source
	}).then((result) => {
		return result ?? [];
	});
};
// ../app/modules/resources/search/versionChars.ts
var versionChars = [
	"instrumental",
	"inst",
	"karaoke",
	"backing track",
	"minus one",
	"minus vocal",
	"no vocal",
	"off vocal",
	"vocal removed",
	"伴奏",
	"伴唱",
	"卡拉ok",
	"纯音乐",
	"无人声",
	"去人声",
	"消音",
	"オフボーカル",
	"インスト",
	"반주",
	"노래방",
	"live",
	"concert",
	"tour",
	"festival",
	"stage",
	"session",
	"现场",
	"演唱会",
	"巡演",
	"音乐会",
	"ライブ",
	"공연",
	"라이브",
	"cover",
	"tribute",
	"rendition",
	"remake",
	"翻唱",
	"致敬",
	"改编",
	"カバー",
	"커버",
	"remix",
	"mix",
	"club",
	"dance",
	"extended",
	"house",
	"edm",
	"dj",
	"dub",
	"trap",
	"混音",
	"重混",
	"电音",
	"リミックス",
	"리믹스",
	"acoustic",
	"unplugged",
	"stripped",
	"原声",
	"不插电",
	"アコースティック",
	"어쿠스틱",
	"demo",
	"小样",
	"试听",
	"デモ",
	"데모",
	"slowed",
	"slowed reverb",
	"sped up",
	"speed up",
	"nightcore",
	"慢速",
	"加速",
	"变速",
	"ナイトコア",
	"piano",
	"guitar",
	"orchestra",
	"symphony",
	"violin",
	"钢琴",
	"吉他",
	"管弦乐",
	"小提琴",
	"ピアノ",
	"ギター",
	"피아노",
	"기타"
];
// ../app/modules/resources/search/music.ts
var musicSearch$1 = async (extensionId, source, name, artist, page, limit) => {
	if (!name.trim().length) return {
		list: [],
		total: 0,
		limit: limit ?? 10,
		page
	};
	return services.extensionSerive.resourceAction("musicSearch", {
		extensionId,
		source,
		name,
		artist,
		limit,
		page
	}).then((result) => {
		return {
			list: result.list ?? [],
			total: result.total,
			limit: result.limit ?? 10,
			page: result.page ?? 1
		};
	});
};
var findMusic$2 = async ({ extensionId, name, singer, albumName, interval, source: s }) => {
	const list = await musicSearch$1(extensionId, s, name, singer, 1, 20).catch((err) => {
		console.error(err);
		return null;
	});
	if (!list) return null;
	const sortSingle = (singer) => require_nodejs.SINGERS_RXP.test(singer) ? singer.split(require_nodejs.SINGERS_RXP).map((s) => s.trim()).filter((s) => s).sort((a, b) => a.localeCompare(b)).join("、") : singer || "";
	const sortMusic = (arr, callback) => {
		const tempResult = [];
		for (let i = arr.length - 1; i > -1; i--) {
			const item = arr[i];
			if (callback(item)) {
				delete item.fSinger;
				delete item.fMusicName;
				delete item.fAlbumName;
				delete item.fInterval;
				tempResult.push(item);
				arr.splice(i, 1);
			}
		}
		tempResult.reverse();
		return tempResult;
	};
	const getIntv = (interval) => {
		if (!interval) return 0;
		const intvArr = interval.split(":");
		let intv = 0;
		let unit = 1;
		while (intvArr.length) {
			intv += parseInt(intvArr.pop()) * unit;
			unit *= 60;
		}
		return intv;
	};
	const trimStr = (str) => typeof str == "string" ? str.trim() : str || "";
	const filterStr = (str) => typeof str == "string" ? str.replace(/\s|'|\.|,|，|&|"|、|\(|\)|（|）|`|~|-|<|>|\||\/|\]|\[|!|！/g, "") : String(str || "");
	const fMusicName = filterStr(name).toLowerCase();
	const fSinger = filterStr(sortSingle(singer)).toLowerCase();
	const fAlbumName = filterStr(albumName).toLowerCase();
	const fInterval = getIntv(interval);
	const isEqualsInterval = (intv) => Math.abs((fInterval || intv) - (intv || fInterval)) <= 5;
	const isEqualsVersionMusicNameChar = (name) => {
		for (const char of versionChars) if (name.includes(char) != fMusicName.includes(char)) return false;
		return true;
	};
	const isIncludesName = (name) => (fMusicName.includes(name) || name.includes(fMusicName)) && isEqualsVersionMusicNameChar(name);
	const isIncludesSinger = (singer) => fSinger ? fSinger.includes(singer) || singer.includes(fSinger) : true;
	const isEqualsAlbum = (album) => fAlbumName ? fAlbumName == album : true;
	const handleSource = (source) => {
		for (const _item of source.list) {
			const item = _item;
			item.name = trimStr(item.name);
			item.singer = trimStr(item.singer);
			item.fSinger = filterStr(sortSingle(item.singer).toLowerCase());
			item.fMusicName = filterStr(String(item.name ?? "").toLowerCase());
			item.fAlbumName = filterStr(String(item.meta.albumName ?? "").toLowerCase());
			item.fInterval = getIntv(item.interval);
			if (!isEqualsInterval(item.fInterval)) {
				item.name = null;
				continue;
			}
			if (item.fMusicName == fMusicName && isIncludesSinger(item.fSinger)) return item;
		}
		for (const item of source.list) {
			if (item.name == null) continue;
			if (item.fSinger == fSinger && isIncludesName(item.fMusicName)) return item;
		}
		for (const item of source.list) {
			if (item.name == null) continue;
			if (isEqualsAlbum(item.fAlbumName) && isIncludesSinger(item.fSinger) && isIncludesName(item.fMusicName)) return item;
		}
		return null;
	};
	const result = [handleSource(list)].filter((s) => s != null);
	const newResult = [];
	if (result.length) {
		newResult.push(...sortMusic(result, (item) => item.fSinger == fSinger && item.fMusicName == fMusicName && item.interval == interval));
		newResult.push(...sortMusic(result, (item) => item.fMusicName == fMusicName && item.fSinger == fSinger && item.fAlbumName == fAlbumName));
		newResult.push(...sortMusic(result, (item) => item.fSinger == fSinger && item.fMusicName == fMusicName));
		newResult.push(...sortMusic(result, (item) => item.fMusicName == fMusicName && item.interval == interval));
		newResult.push(...sortMusic(result, (item) => item.fSinger == fSinger && item.interval == interval));
		newResult.push(...sortMusic(result, (item) => item.interval == interval));
		newResult.push(...sortMusic(result, (item) => item.fMusicName == fMusicName));
		newResult.push(...sortMusic(result, (item) => item.fSinger == fSinger));
		newResult.push(...sortMusic(result, (item) => item.fAlbumName == fAlbumName));
		for (const item of result) {
			delete item.fSinger;
			delete item.fMusicName;
			delete item.fAlbumName;
			delete item.fInterval;
		}
		newResult.push(...result);
	}
	return newResult[0] ?? null;
};
// ../app/modules/resources/utils.ts
var buildExtSourceId = (source, extensionId) => `${extensionId}__${source}`;
var getSourceAllExtSourceIds = (action, source) => {
	return (resourceState.resources[action] ?? []).filter((r) => r.id == source).map((r) => buildExtSourceId(r.extensionId, r.id));
};
/**
* @description 获取资源来源的扩展信息
* @param action 资源行为，如 musicSearch、lyricSearch 等
* @param exclude 排除的来源，格式为 extensionId__source
* @param source 指定来源 source 字段
* @returns 来源信息，包含 extensionId、source、name 等字段
* @example
* getExtSource('musicSearch', [], 'netease') // 获取 source 字段为 netease 的音乐搜索资源来源信息
* getExtSource('lyricSearch', ['ext1__source1']) // 获取 lyricSearch 资源来源信息，排除 ext1__source1
* getExtSource('musicSearch') // 获取任意一个 musicSearch 资源来源信息
*/
var getExtSource = (action, exclude = [], source) => {
	return (resourceState.resources[action] ?? []).find((r) => (!source || r.id == source) && !exclude.includes(buildExtSourceId(r.extensionId, r.id)));
};
var httpRxpWebServer = /^(?:https?:\/\/\S+|(?:\.{0,2})\/(?!\/)\S*)$/;
var proxyUrlRxp = new RegExp(`^${require_nodejs.VIRTUAL_PROTOCOL}`);
var allowedUrl = (url) => {
	return httpRxpWebServer.test(url) || proxyUrlRxp.test(url);
};
// ../app/modules/resources/tools.ts
var findSourceMusic = async (info, handler, excludeList = []) => {
	const source = getExtSource("musicSearch", excludeList);
	if (!source) throw new Error("Get url failed, no source");
	const music = await findMusic$2({
		extensionId: source.extensionId,
		source: source.id,
		...info
	});
	if (music) try {
		return await handler(music);
	} catch (e) {
		console.error(e);
	}
	excludeList.push(buildExtSourceId(source.extensionId, source.id));
	return findSourceMusic(info, handler, excludeList);
};
var handleFindMusic = async (musicInfo, handler) => {
	const excludeList = musicInfo.source ? getSourceAllExtSourceIds("musicSearch", musicInfo.source) : [];
	try {
		return await findSourceMusic({
			name: musicInfo.name,
			singer: musicInfo.singer,
			albumName: musicInfo.albumName,
			interval: musicInfo.interval
		}, handler, [...excludeList]);
	} catch {}
	if (musicInfo.name.includes("-")) {
		const [name, singer] = musicInfo.name.split("-").map((val) => val.trim());
		try {
			return await findSourceMusic({
				name,
				singer,
				albumName: musicInfo.albumName,
				interval: musicInfo.interval
			}, handler, [...excludeList]);
		} catch {}
		try {
			return await findSourceMusic({
				name: singer,
				singer: name,
				albumName: musicInfo.albumName,
				interval: musicInfo.interval
			}, handler, [...excludeList]);
		} catch {}
	}
	let fileName = musicInfo.rawName;
	if (fileName) {
		fileName = fileName.substring(0, fileName.lastIndexOf("."));
		if (fileName != musicInfo.name) {
			if (fileName.includes("-")) {
				const [name, singer] = fileName.split("-").map((val) => val.trim());
				try {
					return await findSourceMusic({
						name,
						singer,
						albumName: musicInfo.albumName,
						interval: musicInfo.interval
					}, handler, [...excludeList]);
				} catch {}
				try {
					return await findSourceMusic({
						name: singer,
						singer: name,
						albumName: musicInfo.albumName,
						interval: musicInfo.interval
					}, handler, [...excludeList]);
				} catch {}
			} else try {
				return await findSourceMusic({
					name: fileName,
					singer: "",
					albumName: musicInfo.albumName,
					interval: musicInfo.interval
				}, handler, [...excludeList]);
			} catch {}
		}
	}
	throw new Error("source not found");
};
var findMusicByLocal = async (musicInfo, handler) => {
	return handleFindMusic({
		name: musicInfo.name,
		singer: musicInfo.singer,
		albumName: musicInfo.meta.albumName,
		interval: musicInfo.interval,
		rawName: musicInfo.meta.filePath.split(/\/|\\/).at(-1)
	}, handler);
};
var findMusicByOnline = async (musicInfo, handler) => {
	return handleFindMusic({
		name: musicInfo.name,
		singer: musicInfo.singer,
		albumName: musicInfo.meta.albumName,
		interval: musicInfo.interval,
		rawName: musicInfo.meta.fileName,
		source: musicInfo.meta.source
	}, handler);
};
var findMusic$1 = async (musicInfo, handler) => {
	if (musicInfo.isLocal) return findMusicByLocal(musicInfo, async (info) => {
		return handler(info);
	});
	try {
		return await handler(musicInfo);
	} catch {}
	return findMusicByOnline(musicInfo, handler);
};
// ../app/modules/resources/lyric.ts
var lyricSearch = async ({ extensionId, source, name, artist, interval }) => {
	if (!name.trim().length) return [];
	return services.extensionSerive.resourceAction("lyricSearch", {
		extensionId,
		source,
		name,
		artist,
		interval
	}).then((result) => {
		return result;
	});
};
var getLyric = async ({ extensionId, source, id }) => {
	return services.extensionSerive.resourceAction("lyricDetail", {
		extensionId,
		source,
		id
	}).then((result) => {
		return result;
	});
};
var getMusicLyricByExtensionSource = async ({ extensionId, source, musicInfo }) => {
	return services.extensionSerive.resourceAction("musicLyric", {
		extensionId,
		source,
		musicInfo
	}).then((result) => {
		if (!require_nodejs.isValidLyric(result.lyric)) throw new Error("Get music lyric failed");
		return result;
	});
};
var handleGetMusicLyric = async ({ musicInfo }, excludeList = []) => {
	const source = getExtSource("musicLyric", excludeList, musicInfo.meta.source);
	if (!source) throw new Error("Get url failed, no, source");
	return getMusicLyricByExtensionSource({
		extensionId: source.extensionId,
		source: source.id,
		musicInfo
	}).catch(async (e) => {
		console.error(e);
		excludeList.push(buildExtSourceId(source.extensionId, source.id));
		return handleGetMusicLyric({ musicInfo }, excludeList);
	});
};
var getMusicLyric = async (data) => {
	return findMusic$1(data.musicInfo, async (musicInfo) => {
		return handleGetMusicLyric({ musicInfo });
	});
};
// ../app/modules/resources/musicPic.ts
var musicPicSearch = async ({ extensionId, source, name, artist }) => {
	return services.extensionSerive.resourceAction("musicPicSearch", {
		extensionId,
		source,
		name,
		artist
	}).then((result) => {
		return result;
	});
};
var getMusicPicByExtensionSource = async ({ extensionId, source, musicInfo }) => {
	return services.extensionSerive.resourceAction("musicPic", {
		extensionId,
		source,
		musicInfo
	}).then((result) => {
		if (!result) throw new Error("Get music pic failed");
		if (!allowedUrl(result)) throw new Error("Get music pic failed, url not allowed");
		return result;
	});
};
var handleGetMusicPic = async ({ musicInfo }, excludeList = []) => {
	const source = getExtSource("musicPic", excludeList, musicInfo.meta.source);
	if (!source) throw new Error("Get url failed, no source");
	return getMusicPicByExtensionSource({
		extensionId: source.extensionId,
		source: source.id,
		musicInfo
	}).catch(async (e) => {
		console.error(e);
		excludeList.push(buildExtSourceId(source.extensionId, source.id));
		return handleGetMusicPic({ musicInfo }, excludeList);
	});
};
var getMusicPic$1 = async (data) => {
	return findMusic$1(data.musicInfo, async (musicInfo) => {
		return handleGetMusicPic({ musicInfo });
	});
};
// ../app/modules/resources/musicUrl.ts
var getMusicUrlByExtensionSource = async ({ extensionId, source, musicInfo, quality, type }) => {
	return services.extensionSerive.resourceAction("musicUrl", {
		extensionId,
		source,
		musicInfo,
		quality,
		type
	}).then((result) => {
		if (!result.url) throw new Error("Get music url failed");
		if (!allowedUrl(result.url)) throw new Error("Get music url failed, url not allowed");
		return result;
	});
};
var handleGetMusicUrl = async ({ musicInfo, quality, type }, excludeList = []) => {
	const source = getExtSource("musicUrl", excludeList, musicInfo.meta.source);
	if (!source) throw new Error("Get url failed, no source");
	return getMusicUrlByExtensionSource({
		extensionId: source.extensionId,
		source: source.id,
		musicInfo,
		quality,
		type
	}).catch(async (e) => {
		console.error(e);
		excludeList.push(buildExtSourceId(source.extensionId, source.id));
		return handleGetMusicUrl({
			musicInfo,
			quality,
			type
		}, excludeList);
	});
};
var getMusicUrl$3 = async (data) => {
	return findMusic$1(data.musicInfo, async (musicInfo) => {
		return handleGetMusicUrl({
			musicInfo,
			quality: data.quality,
			type: data.type
		});
	});
};
// ../app/modules/resources/musicSearch.ts
var musicSearch = async ({ extensionId, source, name, artist, page, limit }) => {
	if (!name.trim().length) return {
		list: [],
		total: 0,
		limit: limit ?? 30,
		page: page ?? 1
	};
	return services.extensionSerive.resourceAction("musicSearch", {
		extensionId,
		source,
		name,
		artist,
		limit,
		page
	}).then((result) => {
		return {
			list: result.list ?? [],
			total: result.total,
			limit: result.limit ?? 30,
			page: result.page ?? 1
		};
	});
};
var findMusic = async ({ extensionId, name, singer, albumName, interval, source: s, strict = true }) => {
	const list = await musicSearch({
		extensionId,
		source: s,
		name,
		artist: singer,
		page: 1,
		limit: 20
	}).catch((err) => {
		console.error(err);
		return null;
	});
	if (!list) return null;
	const sortSingle = (singer) => typeof singer == "string" && require_nodejs.SINGERS_RXP.test(singer) ? singer.split(require_nodejs.SINGERS_RXP).map((s) => s.trim()).filter((s) => s).sort((a, b) => a.localeCompare(b)).join("、") : singer || "";
	const sortMusic = (arr, callback) => {
		const tempResult = [];
		for (let i = arr.length - 1; i > -1; i--) {
			const item = arr[i];
			if (callback(item)) {
				delete item.fSinger;
				delete item.fMusicName;
				delete item.fAlbumName;
				delete item.fInterval;
				tempResult.push(item);
				arr.splice(i, 1);
			}
		}
		tempResult.reverse();
		return tempResult;
	};
	const getIntv = (interval) => {
		if (!interval) return 0;
		if (typeof interval === "number") return interval;
		const intvArr = interval.split(":");
		let intv = 0;
		let unit = 1;
		while (intvArr.length) {
			intv += parseInt(intvArr.pop()) * unit;
			unit *= 60;
		}
		return intv;
	};
	const trimStr = (str) => typeof str == "string" ? str.trim() : str || "";
	const filterStr = (str) => typeof str == "string" ? str.replace(/\s|'|\.|,|，|&|"|、|\(|\)|（|）|`|~|-|<|>|\||\/|\]|\[|!|！/g, "") : String(str || "");
	const fMusicName = filterStr(name).toLowerCase();
	const fSinger = filterStr(sortSingle(singer)).toLowerCase();
	const fAlbumName = filterStr(albumName).toLowerCase();
	const fInterval = getIntv(interval);
	const isEqualsInterval = (intv) => Math.abs((fInterval || intv) - (intv || fInterval)) < (strict ? 5 : 30);
	const isIncludesName = (name) => fMusicName.includes(name) || name.includes(fMusicName);
	const isIncludesSinger = (singer) => fSinger ? fSinger.includes(singer) || singer.includes(fSinger) : true;
	const isEqualsAlbum = (album) => fAlbumName ? fAlbumName == album : true;
	const handleSource = (source) => {
		for (const _item of source.list) {
			const item = _item;
			item.name = trimStr(item.name);
			item.singer = trimStr(item.singer);
			item.fSinger = filterStr(sortSingle(item.singer).toLowerCase());
			item.fMusicName = filterStr(String(item.name ?? "").toLowerCase());
			item.fAlbumName = filterStr(String(item.meta.albumName ?? "").toLowerCase());
			item.fInterval = getIntv(item.interval);
			if (!isEqualsInterval(item.fInterval)) {
				item.name = null;
				continue;
			}
			if (item.fMusicName == fMusicName && isIncludesSinger(item.fSinger)) return item;
		}
		for (const item of source.list) {
			if (item.name == null) continue;
			if (item.fSinger == fSinger && isIncludesName(item.fMusicName)) return item;
		}
		for (const item of source.list) {
			if (item.name == null) continue;
			if (isEqualsAlbum(item.fAlbumName) && isIncludesSinger(item.fSinger) && isIncludesName(item.fMusicName)) return item;
		}
		return null;
	};
	const result = [handleSource(list)].filter((s) => s != null);
	const newResult = [];
	if (result.length) {
		newResult.push(...sortMusic(result, (item) => item.fSinger == fSinger && item.fMusicName == fMusicName && item.interval == interval));
		newResult.push(...sortMusic(result, (item) => item.fMusicName == fMusicName && item.fSinger == fSinger && item.fAlbumName == fAlbumName));
		newResult.push(...sortMusic(result, (item) => item.fSinger == fSinger && item.fMusicName == fMusicName));
		newResult.push(...sortMusic(result, (item) => item.fMusicName == fMusicName && item.interval == interval));
		newResult.push(...sortMusic(result, (item) => item.fSinger == fSinger && item.interval == interval));
		newResult.push(...sortMusic(result, (item) => item.interval == interval));
		newResult.push(...sortMusic(result, (item) => item.fMusicName == fMusicName));
		newResult.push(...sortMusic(result, (item) => item.fSinger == fSinger));
		newResult.push(...sortMusic(result, (item) => item.fAlbumName == fAlbumName));
		for (const item of result) {
			delete item.fSinger;
			delete item.fMusicName;
			delete item.fAlbumName;
			delete item.fInterval;
		}
		newResult.push(...result);
	}
	return newResult[0] ?? null;
};
// ../app/modules/resources/songlist.ts
var songlistSorts = async ({ extensionId, source }) => {
	return services.extensionSerive.resourceAction("songlistSorts", {
		extensionId,
		source
	}).then((result) => {
		return result ?? [];
	});
};
var songlistTags = async ({ extensionId, source }) => {
	return services.extensionSerive.resourceAction("songlistTags", {
		extensionId,
		source
	}).then((result) => {
		return {
			tags: result.tags ?? [],
			hotTags: result.hotTags ?? []
		};
	});
};
var songlist = async ({ extensionId, source, sort, tag, page, limit }) => {
	return services.extensionSerive.resourceAction("songlist", {
		extensionId,
		source,
		limit,
		page,
		sort,
		tag
	}).then((result) => {
		return {
			list: result.list ?? [],
			total: result.total,
			limit: result.limit ?? 30,
			page: result.page ?? 1
		};
	});
};
var songlistSearch = async ({ extensionId, source, keyword, page, limit }) => {
	if (!keyword.trim().length) return {
		list: [],
		total: 0,
		limit: limit ?? 30,
		page: page ?? 1
	};
	return services.extensionSerive.resourceAction("songlistSearch", {
		extensionId,
		source,
		keyword,
		limit,
		page
	}).then((result) => {
		return {
			list: result.list ?? [],
			total: result.total,
			limit: result.limit ?? 30,
			page: result.page ?? 1
		};
	});
};
var songlistDetail = async ({ extensionId, source, id, page, limit }) => {
	return services.extensionSerive.resourceAction("songlistDetail", {
		extensionId,
		source,
		id,
		limit,
		page
	}).then((result) => {
		return {
			list: result.list ?? [],
			total: result.total,
			info: result.info,
			limit: result.limit ?? 30,
			page: result.page ?? 1
		};
	});
};
var songlistDetailAll = async (extensionId, source, id) => {
	let limit = 1e4;
	const loadData = async (page) => {
		return songlistDetail({
			extensionId,
			source,
			id,
			limit,
			page
		});
	};
	return loadData(1).then(async (result) => {
		if (result.total <= result.limit) return result.list;
		limit = result.limit;
		const list = [...result.list];
		const maxPage = Math.ceil(result.total / limit);
		let page = 1;
		while (++page <= maxPage) {
			const res = await loadData(page);
			list.push(...res.list);
		}
		return list;
	}).then((list) => require_nodejs.deduplicationList(list));
};
// ../app/modules/resources/topSongs.ts
var topSongsDate = async ({ extensionId, source, id }) => {
	return services.extensionSerive.resourceAction("topSongsDate", {
		extensionId,
		source,
		id
	}).then((result) => {
		return result ?? [];
	});
};
var topSongs = async ({ extensionId, source }) => {
	return services.extensionSerive.resourceAction("topSongs", {
		extensionId,
		source
	}).then((result) => {
		return result ?? [];
	});
};
var topSongsDetail = async ({ extensionId, source, id, date, page, limit }) => {
	return services.extensionSerive.resourceAction("topSongsDetail", {
		extensionId,
		source,
		id,
		date,
		limit,
		page
	}).then((result) => {
		return {
			list: result.list ?? [],
			total: result.total,
			limit: result.limit ?? 30,
			page: result.page ?? 1,
			info: result.info
		};
	});
};
var topSongsDetailAll = async (extensionId, source, id, date) => {
	let limit = 1e4;
	const loadData = async (page) => {
		return topSongsDetail({
			extensionId,
			source,
			id,
			date,
			limit,
			page
		});
	};
	return loadData(1).then(async (result) => {
		if (result.total <= result.limit) return result.list;
		limit = result.limit;
		const list = [...result.list];
		const maxPage = Math.ceil(result.total / limit);
		let page = 1;
		while (++page <= maxPage) {
			const res = await loadData(page);
			list.push(...res.list);
		}
		return list;
	}).then((list) => require_nodejs.deduplicationList(list));
};
// ../app/modules/resources/comment.ts
var musicComment = async ({ extensionId, source, musicInfo, type, id, page, limit }) => {
	return services.extensionSerive.resourceAction("musicComment", {
		extensionId,
		source,
		musicInfo,
		type,
		limit,
		page,
		id
	}).then((result) => {
		return {
			list: result.list ?? [],
			total: result.total,
			limit: result.limit ?? 30,
			page: result.page ?? 1
		};
	});
};
// ../app/modules/resources/index.ts
var initResources$1 = (_extensionSerive) => {
	initService(_extensionSerive);
};
// ../app/modules/extension/onlineListProvider.ts
var state$1 = {
	initing: false,
	loadedExtensions: [],
	syncing: false,
	waitingSyncLists: []
};
var detailAll = async (list) => {
	switch (list.meta.sourceType) {
		case "songlist": return songlistDetailAll(list.meta.extensionId, list.meta.source, list.meta.syncId);
		case "topSongs": return topSongsDetailAll(list.meta.extensionId, list.meta.source, list.meta.syncId, list.meta.date || "");
		default: throw new Error(`Unsupported list source type: ${list.meta.sourceType}`);
	}
};
var syncList = async (list) => {
	try {
		const [localMusics, onlineMusics] = await Promise.all([workers.dbService.getListMusics(list.id), detailAll(list)]);
		const localMusicMap = /* @__PURE__ */ new Map();
		for (const m of localMusics) localMusicMap.set(m.id, m);
		let isUpdated = false;
		const newList = onlineMusics.map((m, i) => {
			var _localMusics$i;
			const local = localMusicMap.get(m.id);
			if (((_localMusics$i = localMusics[i]) === null || _localMusics$i === void 0 ? void 0 : _localMusics$i.id) !== m.id) isUpdated ||= true;
			if (local) return local;
			return m;
		});
		if (!isUpdated) return;
		await sendMusicListAction({
			action: "list_music_overwrite",
			data: {
				listId: list.id,
				musicInfos: newList
			}
		});
		await sendMusicListAction({
			action: "list_update",
			data: {
				lists: [{
					...list,
					meta: {
						...list.meta,
						syncTime: Date.now()
					}
				}],
				sync: true
			}
		});
	} catch (err) {
		require_index.logs.App.logcat.error(`[Online List]Sync error: ${list.name} (${list.id})`, err);
		throw err;
	}
};
var handleSyncList = async () => {
	if (state$1.syncing || !state$1.waitingSyncLists.length) return;
	state$1.syncing = true;
	while (state$1.waitingSyncLists.length) await syncList(state$1.waitingSyncLists.shift()).catch(() => {});
	state$1.syncing = false;
};
var syncAllList = require_nodejs.throttle(async () => {
	const extensionList = await workers.extensionService.getLocalExtensionList();
	const userLists = (await workers.dbService.getAllUserLists()).userList;
	const filteredExts = /* @__PURE__ */ new Map();
	for (const ext of extensionList) {
		var _ext$contributes$reso;
		if (!ext.loaded || !((_ext$contributes$reso = ext.contributes.resource) === null || _ext$contributes$reso === void 0 ? void 0 : _ext$contributes$reso.length)) continue;
		let filteredExt = filteredExts.get(ext.id);
		if (!filteredExt) filteredExts.set(ext.id, filteredExt = /* @__PURE__ */ new Set());
		for (const lp of ext.contributes.resource) if (lp.id && lp.resource.length) filteredExt.add(lp.id);
	}
	if (!filteredExts.size) return;
	state$1.waitingSyncLists = Array.from(/* @__PURE__ */ new Set([...state$1.waitingSyncLists, ...userLists.filter((l) => {
		if (l.type !== "online" || !l.meta.autoSync) return false;
		const ids = filteredExts.get(l.meta.extensionId);
		if (!ids) return false;
		if (ids.has(l.meta.source)) return true;
		return false;
	})]));
	handleSyncList();
}, 500);
var runSyncLoadedExtensionList = require_nodejs.throttle(async () => {
	if (!state$1.loadedExtensions.length) return;
	const extensionList = await workers.extensionService.getLocalExtensionList();
	const userLists = (await workers.dbService.getAllUserLists()).userList;
	const filteredExts = /* @__PURE__ */ new Map();
	const exts = new Map(extensionList.map((e) => [e.id, e]));
	while (state$1.loadedExtensions.length) {
		var _ext$contributes$reso2;
		const extId = state$1.loadedExtensions.shift();
		const ext = exts.get(extId);
		if (!(ext === null || ext === void 0 ? void 0 : ext.loaded) || !((_ext$contributes$reso2 = ext.contributes.resource) === null || _ext$contributes$reso2 === void 0 ? void 0 : _ext$contributes$reso2.length)) continue;
		let filteredExt = filteredExts.get(ext.id);
		if (!filteredExt) filteredExts.set(ext.id, filteredExt = /* @__PURE__ */ new Set());
		for (const lp of ext.contributes.resource) if (lp.id && lp.resource.length) filteredExt.add(lp.id);
	}
	if (!filteredExts.size) return;
	state$1.waitingSyncLists = Array.from(/* @__PURE__ */ new Set([...state$1.waitingSyncLists, ...userLists.filter((l) => {
		if (l.type !== "online") return false;
		const ids = filteredExts.get(l.meta.extensionId);
		if (!ids) return false;
		if (ids.has(l.meta.source)) return true;
		return false;
	})]));
	handleSyncList();
}, 500);
var initListProvider = async () => {
	let initCount = 0;
	const handleRunSyncList = () => {
		initCount++;
		if (initCount < 2) runSyncLoadedExtensionList();
	};
	winMainReadyEvent.on(handleRunSyncList);
	extensionEvent.on("extensionEvent", (event) => {
		switch (event.action) {
			case "starting":
				state$1.initing = true;
				break;
			case "started":
				state$1.initing = false;
				handleRunSyncList();
				break;
			case "loaded":
				state$1.loadedExtensions.push(event.data.id);
				if (!state$1.initing) runSyncLoadedExtensionList();
		}
	});
	musicListEvent.on("list_create", async (pos, lists) => {
		for (const list of lists) {
			if (list.type !== "online") continue;
			state$1.waitingSyncLists.push(list);
		}
		if (!state$1.initing) handleSyncList();
	});
	musicListEvent.on("list_update", async (lists, isSync, isRemote) => {
		if (isSync || isRemote) return;
		for (const list of lists) {
			if (list.type !== "online" || !list.meta.autoSync) continue;
			state$1.waitingSyncLists.push(list);
		}
		if (!state$1.initing) handleSyncList();
	});
};
// ../app/modules/extension/index.ts
var initState$1 = async () => {
	extensionState.resources = await workers.extensionService.getResourceList();
};
var inited$1 = false;
var initExtensionModule = async () => {
	if (!inited$1) {
		inited$1 = true;
		await initListProvider$1();
		await initListProvider();
		extensionEvent.on("extensionEvent", (event) => {
			if (event.action != "resourceUpdated") return;
			extensionState.resources = event.data;
		});
	}
	await initState$1();
};
// ../app/cache.ts
var getCacheSize = async () => {
	return await require_index.getCacheSize();
};
var clearCache = async () => {
	await require_index.clearCache();
};
// ../app/modules/sync/shared/list/merge.ts
var mergeMusicList$1 = (sourceList, targetList, addMusicLocationType) => {
	const map = /* @__PURE__ */ new Map();
	const ids = [];
	const deviceId = getDeviceId();
	for (const item of sourceList) {
		ids.push(item.id);
		map.set(item.id, item);
	}
	switch (addMusicLocationType) {
		case "top":
			for (let i = targetList.length - 1; i > -1; i--) {
				const item = targetList[i];
				const targetItem = map.get(item.id);
				if (targetItem) {
					if (item.meta.updateTime >= targetItem.meta.updateTime) map.set(item.id, item);
					else if (item.isLocal) {
						if (targetItem.meta.deviceId != item.meta.deviceId && targetItem.meta.deviceId != deviceId) map.set(item.id, item);
					}
				} else {
					ids.unshift(item.id);
					map.set(item.id, item);
				}
			}
			break;
		default: for (const item of targetList) {
			const targetItem = map.get(item.id);
			if (targetItem) {
				if (item.meta.updateTime >= targetItem.meta.updateTime) map.set(item.id, item);
				else if (item.isLocal) {
					if (targetItem.meta.deviceId != item.meta.deviceId && targetItem.meta.deviceId != deviceId) map.set(item.id, item);
				}
			} else {
				ids.push(item.id);
				map.set(item.id, item);
			}
		}
	}
	return ids.map((id) => map.get(id));
};
var mergeUserList$1 = (sourceListData, targetListData, addMusicLocationType) => {
	let list;
	if (sourceListData.type === "default" || sourceListData.type === "general") list = mergeMusicList$1(sourceListData.list, targetListData.list, addMusicLocationType);
	else {
		const sourceListDataTime = sourceListData.meta.syncTime || 0;
		const targetListDataTime = "syncTime" in targetListData.meta ? targetListData.meta.syncTime : 0;
		const targetListDataTimeMax = Math.max(sourceListDataTime, targetListDataTime);
		list = (targetListDataTimeMax === sourceListDataTime ? sourceListData : targetListDataTimeMax === targetListDataTime ? targetListData : sourceListData).list;
	}
	const selectedList = sourceListData.meta.updateTime > targetListData.meta.updateTime ? sourceListData : targetListData;
	const newInfo = {
		...selectedList,
		meta: {
			...selectedList.meta,
			playCount: sourceListData.meta.playCount + targetListData.meta.playCount
		},
		list
	};
	newInfo.meta.songCount = list.length;
	return newInfo;
};
var createUserListDataObj$1 = (listData) => {
	const userListDataObj = /* @__PURE__ */ new Map();
	if (listData) for (const list of listData.userList) userListDataObj.set(list.id, list);
	return userListDataObj;
};
var mergeList$1 = (sourceListData, targetListData, addMusicLocationType) => {
	const newListData = {
		defaultList: mergeUserList$1(sourceListData.defaultList, targetListData.defaultList, addMusicLocationType),
		loveList: mergeUserList$1(sourceListData.loveList, targetListData.loveList, addMusicLocationType),
		userList: []
	};
	const sourceListDataObj = createUserListDataObj$1(sourceListData);
	const targetListDataObj = createUserListDataObj$1(targetListData);
	let newUserList = [];
	for (const list of sourceListData.userList) {
		const targetList = targetListDataObj.get(list.id);
		newUserList.push(targetList ? mergeUserList$1(list, targetList, addMusicLocationType) : { ...list });
	}
	targetListData.userList.forEach((list, index) => {
		const targetListUpdateTime = list.meta.posTime || 0;
		if (sourceListDataObj.has(list.id)) {
			if ((sourceListDataObj.get(list.id).meta.posTime || 0) >= targetListUpdateTime) return;
			const [newList] = newUserList.splice(newUserList.findIndex((l) => l.id == list.id), 1);
			newList.meta.posTime = targetListUpdateTime;
			newUserList.splice(index, 0, newList);
		} else if (targetListUpdateTime) newUserList.splice(index, 0, { ...list });
		else newUserList.push({ ...list });
	});
	newListData.userList = newUserList;
	return newListData;
};
var overwriteList = (sourceListData, targetListData) => {
	const newListData = {
		defaultList: sourceListData.defaultList,
		loveList: sourceListData.loveList,
		userList: []
	};
	const sourceListDataObj = createUserListDataObj$1(sourceListData);
	newListData.userList = [...sourceListData.userList];
	targetListData.userList.forEach((list, index) => {
		if (sourceListDataObj.has(list.id)) return;
		if (list.meta.posTime) newListData.userList.splice(index, 0, list);
		else newListData.userList.push(list);
	});
	return newListData;
};
var handleMergeListData$1 = async (remoteListData, addMusicLocationType, getListMergeMode, getLocalListData) => {
	const mode = await new Promise((resolve, reject) => {
		getListMergeMode().then(resolve).catch(reject).finally(() => {
			clearTimeout(timeout);
		});
		let timeout = setTimeout(() => reject(/* @__PURE__ */ new Error("getListMergeMode timeout")), 12e4);
	});
	if (mode == "cancel") throw new Error(require_nodejs.CANCELED_ERROR_MSG);
	console.log("handleMergeListData", "remoteListData, localListData");
	let listData;
	let requiredUpdateLocalListData = true;
	let requiredUpdateRemoteListData = true;
	switch (mode) {
		case "merge_local_remote":
			listData = mergeList$1(await getLocalListData(), remoteListData, addMusicLocationType);
			break;
		case "merge_remote_local":
			listData = mergeList$1(remoteListData, await getLocalListData(), addMusicLocationType);
			break;
		case "overwrite_local_remote":
			listData = overwriteList(await getLocalListData(), remoteListData);
			break;
		case "overwrite_remote_local":
			listData = overwriteList(remoteListData, await getLocalListData());
			break;
		case "overwrite_local_remote_full":
			listData = await getLocalListData();
			requiredUpdateLocalListData = false;
			break;
		case "overwrite_remote_local_full":
			listData = remoteListData;
			requiredUpdateRemoteListData = false;
			break;
		default: throw new Error(require_nodejs.CANCELED_ERROR_MSG);
	}
	return [
		listData,
		requiredUpdateLocalListData,
		requiredUpdateRemoteListData
	];
};
var checkListDataEmpty$1 = (listData) => {
	return !listData.defaultList.list.length && !listData.loveList.list.length && !listData.userList.length;
};
var mergeFullData$1 = async (localListData, remoteListData, addMusicLocationType, getListMergeMode, getLocalListData) => {
	if (checkListDataEmpty$1(localListData)) {
		if (checkListDataEmpty$1(remoteListData)) return [
			localListData,
			false,
			false
		];
		return [
			remoteListData,
			true,
			false
		];
	}
	if (checkListDataEmpty$1(remoteListData)) return [
		localListData,
		false,
		true
	];
	return handleMergeListData$1(remoteListData, addMusicLocationType, getListMergeMode, getLocalListData);
};
// ../app/modules/backup/exportData.ts
var buildListData = (datas) => {
	const lists = [];
	lists.push(datas.loveList);
	lists.push(datas.defaultList);
	for (const l of datas.userList) lists.push(l);
	return lists;
};
/**
* 导出列表到txt文件
* @param savePath 保存路径
* @param datas 列表数据
* @param isMerge 是否合并
*/
var exportPlayListToText = async (savePath, datas, isMerge) => {
	const iconv = await require_preload_helper.__vitePreload(() => Promise.resolve().then(() => require("./lib.js")).then((n) => /* @__PURE__ */ require_rolldown_runtime.__toESM(n.require_lib(), 1)), void 0, {}.url);
	const lists = buildListData(datas);
	if (isMerge) await require_nodejs.saveStrToFile(savePath, iconv.encode(lists.map((l) => l.list.map((m) => `${m.name}  ${m.singer}  ${m.meta.albumName || ""}`).join("\n")).join("\n\n"), "utf8", { addBOM: true }));
	else for await (const list of lists) await require_nodejs.saveStrToFile(require_nodejs.joinPath(savePath, `any-listen_list_${require_nodejs.filterFileName(list.name)}.txt`), iconv.encode(list.list.map((m) => `${m.name}  ${m.singer}  ${m.meta.albumName || ""}`).join("\n"), "utf8", { addBOM: true }));
};
/**
* 导出列表到csv文件
* @param savePath 保存路径
* @param datas 列表数据
* @param isMerge 是否合并
* @param header 表头名称
*/
var exportPlayListToCSV = async (savePath, datas, isMerge, header) => {
	const iconv = await require_preload_helper.__vitePreload(() => Promise.resolve().then(() => require("./lib.js")).then((n) => /* @__PURE__ */ require_rolldown_runtime.__toESM(n.require_lib(), 1)), void 0, {}.url);
	const lists = buildListData(datas);
	const filterStr = (str) => {
		if (!str) return "";
		str = str.replace(/"/g, "\"\"");
		if (str.includes(",")) str = `"${str}"`;
		return str;
	};
	if (isMerge) await require_nodejs.saveStrToFile(savePath, iconv.encode(header + lists.map((l) => l.list.map((m) => `${filterStr(m.name)},${filterStr(m.singer)},${filterStr(m.meta.albumName || "")}`).join("\n")).join("\n"), "utf8", { addBOM: true }));
	else for await (const list of lists) await require_nodejs.saveStrToFile(require_nodejs.joinPath(savePath, `any-listen_list_${require_nodejs.filterFileName(list.name)}.csv`), iconv.encode(header + list.list.map((m) => `${filterStr(m.name)},${filterStr(m.singer)},${filterStr(m.meta.albumName || "")}`).join("\n"), "utf8", { addBOM: true }));
};
// ../app/modules/backup/index.ts
var exportData = async (path, types) => {
	const backupData = {};
	for (const type of types) switch (type) {
		case "songlist":
			backupData.songlist = {
				version: 1,
				data: await workers.dbService.getAllListData()
			};
			break;
		case "txt":
			await exportPlayListToText(path, await workers.dbService.getAllListData(), false);
			return;
		case "txt_all":
			await exportPlayListToText(path, await workers.dbService.getAllListData(), true);
			return;
		case "csv":
			await exportPlayListToCSV(path, await workers.dbService.getAllListData(), false, `${t("music_name")},${t("music_singer")},${t("music_album")}\n`);
			return;
		case "csv_all":
			await exportPlayListToCSV(path, await workers.dbService.getAllListData(), true, `${t("music_name")},${t("music_singer")},${t("music_album")}\n`);
			return;
	}
	const dir = require_nodejs.dirname(path);
	await require_nodejs.checkAndCreateDir(dir);
	await require_nodejs.saveAnyListenConfigFile(path, backupData);
};
var importData = async (path, selectData, getListMergeMode) => {
	var _data$songlist;
	const data = await require_nodejs.readAnyListenConfigFile(path);
	const types = [];
	if ((_data$songlist = data.songlist) === null || _data$songlist === void 0 ? void 0 : _data$songlist.data) types.push("songlist");
	if (data.settings) types.push("settings");
	const dataTypes = await selectData(types);
	for (const type of dataTypes) switch (type) {
		case "songlist": {
			const localListData = await workers.dbService.getAllListData();
			const [listData, requiredUpdateLocalListData] = await mergeFullData$1(localListData, {
				...localListData,
				...data.songlist.data
			}, getSettings()["list.addMusicLocationType"], getListMergeMode, async () => {
				return workers.dbService.getAllListData();
			});
			if (requiredUpdateLocalListData) await sendMusicListAction({
				action: "list_data_overwrite",
				data: listData
			});
			break;
		}
	}
};
// ../common/ExecEvent.ts
var ExecEvent = class {
	listeners;
	constructor() {
		this.listeners = /* @__PURE__ */ new Map();
	}
	register(eventName, listener) {
		if (this.listeners.has(eventName)) throw new Error(`Listener for event "${eventName}" already exists.`);
		this.listeners.set(eventName, listener);
		return () => {
			this.unregister(eventName);
		};
	}
	unregister(eventName) {
		this.listeners.delete(eventName);
	}
	async execute(eventName, ...args) {
		const targetListener = this.listeners.get(eventName);
		if (!targetListener) throw new Error(`No listener for event "${eventName}"`);
		return targetListener(...args);
	}
	offAll() {
		this.listeners.clear();
	}
	z_(p) {}
};
// ../app/modules/command/event.ts
var MainEvent = class extends ExecEvent {
	async executeEvent(eventName, ...args) {
		return this.execute(eventName, ...args);
	}
	async viewMainCommand(command, ...args) {
		return this.execute("viewMainCommand", command, ...args);
	}
	async extensionCommand(command, ...args) {
		return this.execute("extensionCommand", command, ...args);
	}
	async mainCommand(command, ...args) {
		return this.executeEvent(command, ...args);
	}
	async minimize() {
		return this.executeEvent("minimize");
	}
	async fullscreenToggle(fullscreen) {
		return this.executeEvent("fullscreenToggle", fullscreen);
	}
	async close(isForce) {
		return this.executeEvent("close", isForce);
	}
	async exit() {
		return this.executeEvent("exit");
	}
	async hide() {
		return this.executeEvent("hide");
	}
	async show() {
		return this.executeEvent("show");
	}
	async hideToggle() {
		return this.executeEvent("hideToggle");
	}
	async "desktopLyric.showToggle"() {
		return this.executeEvent("desktopLyric.showToggle");
	}
	async "desktopLyric.alwaysOnTopToggle"() {
		return this.executeEvent("desktopLyric.alwaysOnTopToggle");
	}
	async "desktopLyric.lockToggle"() {
		return this.executeEvent("desktopLyric.lockToggle");
	}
};
var commandEvent = new MainEvent();
// ../common/command.ts
var VIEW_MAIN_WEB_COMMANDS = ["logout", "maximizeToggle"];
var VIEW_MAIN_COMMON_COMMANDS = [
	"play",
	"pause",
	"playToggle",
	"next",
	"previous",
	"favorite",
	"unfavorite",
	"dislike",
	"muteToggle",
	"volumeUp",
	"volumeDown",
	"seekForward",
	"seekBackward",
	"showMusicComment",
	"focusSearchInput",
	"run"
];
var MAIN_WEB_COMMANDS = [];
var VIEW_MAIN_HIDDEN_COMMANDS = [];
var MAIN_HIDDEN_COMMANDS = ["hide", "show"];
var VIEW_MAIN_COMMANDS = [...VIEW_MAIN_WEB_COMMANDS, ...VIEW_MAIN_COMMON_COMMANDS];
var MAIN_COMMANDS = [...MAIN_WEB_COMMANDS];
var VIEW_MAIN_ALL_COMMANDS = [...VIEW_MAIN_COMMANDS, ...VIEW_MAIN_HIDDEN_COMMANDS];
var MAIN_ALL_COMMANDS = [...MAIN_COMMANDS, ...MAIN_HIDDEN_COMMANDS];
// ../app/modules/hotkey/event.ts
var Event$6 = class extends require_Event.Event {
	emitEvent(eventName, ...args) {
		this.emit(eventName, ...args);
	}
	hot_key_down(key) {
		this.emitEvent("hot_key_down", key);
	}
	config_updated(config) {
		this.emitEvent("config_updated", config);
	}
	enable_chenged(config) {
		this.emitEvent("enable_chenged", config);
	}
};
var hotKeyEvent = new Event$6();
// ../app/modules/hotkey/state.ts
var hotKeyState = {
	config: {
		local: {
			enable: false,
			keys: {}
		},
		global: {
			enable: false,
			keys: {}
		}
	},
	state: /* @__PURE__ */ new Map()
};
// ../app/modules/hotkey/index.ts
var getHotKeyConfig$1 = () => {
	return {
		local: hotKeyState.config.local,
		global: hotKeyState.config.global
	};
};
// ../../web-server/src/app/shared/store.ts
var stores = /* @__PURE__ */ new Map();
/**
* 获取 Store 对象
* @param name store 名
* @param isIgnoredError 是否忽略错误
* @param isShowErrorAlert=true 是否显示错误弹窗
* @returns Store
*/
var getStore = (name, isIgnoredError = true, isShowErrorAlert = true) => {
	if (stores.has(name)) return stores.get(name);
	let store;
	const storePath = node_path.default.join(appState.dataPath, `${name}.json`);
	try {
		stores.set(name, store = new require_webdav_client.Store(storePath, false));
	} catch (err) {
		const error = err;
		require_index.appLog.error(error);
		if (!isIgnoredError) throw error;
		const backupPath = `${storePath}.bak`;
		node_fs.default.renameSync(storePath, backupPath);
		if (isShowErrorAlert) {
			require_index.appLog.warn(`${name} data load error`);
			require_index.appLog.warn(`We have helped you back up the old ${name} file to: ${backupPath}\nYou can try to repair and restore it manually\n\nError detail: ${error.message}`);
		}
		stores.set(name, store = new require_webdav_client.Store(storePath, true));
	}
	return store;
};
var defaultHotKey_default = {
	local: {
		enable: true,
		keys: {
			"mod+f5": "playToggle",
			"mod+arrowleft": "previous",
			"mod+arrowright": "next",
			f1: "focusSearchInput"
		}
	},
	global: {
		enable: false,
		keys: {}
	}
};
// ../../web-server/src/app/modules/hotKey/data.ts
/**
* 获取快捷键设置
*/
var getHotKeyConfig = async () => {
	const storeHotKey = getStore(require_nodejs.STORE_NAMES.HOTKEY);
	const version = storeHotKey.get("version");
	let localConfig = storeHotKey.get("local");
	let globalConfig = storeHotKey.get("global");
	if (!globalConfig || version == null) {
		localConfig = require_nodejs.cloneData(defaultHotKey_default.local);
		globalConfig = require_nodejs.cloneData(defaultHotKey_default.global);
		storeHotKey.set("version", 1);
		storeHotKey.set("local", localConfig);
		storeHotKey.set("global", globalConfig);
	}
	return {
		local: localConfig,
		global: globalConfig
	};
};
var saveHotKeyConfigThrottle = require_nodejs.throttle((config) => {
	for (const key of Object.keys(config)) getStore(require_nodejs.STORE_NAMES.HOTKEY).set(key, config[key]);
});
var saveHotKeyConfig = (config) => {
	saveHotKeyConfigThrottle(config);
};
// ../../web-server/src/app/modules/hotKey/index.ts
var initHotKeyState = async () => {
	const config = await getHotKeyConfig();
	hotKeyState.config.local = config.local;
	hotKeyState.config.global = config.global;
};
var initHotKey = async () => {
	await initHotKeyState();
};
var keyTypes = ["local", "global"];
var handleHotkeyConfigAction = async (action) => {
	switch (action.action) {
		case "config":
			if (!keyTypes.includes(action.data.type)) return;
			hotKeyState.config[action.data.type].keys = action.data.config;
			saveHotKeyConfig(hotKeyState.config);
			hotKeyEvent.config_updated(action.data);
			break;
		case "enable":
			if (!keyTypes.includes(action.data.type)) return;
			hotKeyState.config[action.data.type].enable = action.data.enable;
			saveHotKeyConfig(hotKeyState.config);
			hotKeyEvent.enable_chenged(action.data);
	}
};
// ../../web-server/src/app/modules/command.ts
var executeCommand = async (command, ...args) => {
	if (MAIN_ALL_COMMANDS.includes(command)) return commandEvent.mainCommand(command, ...args);
	if (VIEW_MAIN_ALL_COMMANDS.includes(command)) return commandEvent.viewMainCommand(command, ...args);
	return commandEvent.extensionCommand(command, args);
};
var initCommand = async () => {
	hotKeyEvent.on("hot_key_down", (key) => {
		const command = hotKeyState.config.global.keys[key];
		if (!command) return;
		executeCommand(command);
	});
};
// ../../web-server/src/app/shared/defaultSetting.ts
require_index.defaultSetting["common.windowSizeId"] = 2;
var defaultSetting_default = require_index.defaultSetting;
// ../../web-server/src/app/app/state.ts
var appState = {
	machineId: "",
	envParams: { cmdParams: {} },
	proxy: {
		host: "",
		port: ""
	},
	staticPath: "",
	dataPath: "",
	version: {
		version: "",
		commit: "",
		commitDate: 0,
		newVersion: null,
		isUnknown: false,
		isLatest: false,
		reCheck: false,
		status: "idle",
		ignoreVersion: null,
		progress: null
	},
	cacheDataPath: "",
	tempDataPath: "",
	appSetting: defaultSetting_default,
	shouldUseDarkColors: false
};
// ../../web-server/src/app/modules/fileSystem/index.ts
var checkAllowPath = (filePath, allowedDirs = global.anylisten.config.allowPublicDir) => {
	if (!filePath.length || filePath.length > 1024) return false;
	filePath = require_nodejs.normalizePath(filePath);
	if (!filePath.endsWith(node_path.default.sep)) filePath += node_path.default.sep;
	return allowedDirs.some((p) => filePath.startsWith(p));
};
var checkAllowPathError = (filePath) => {
	if (checkAllowPath(filePath)) return;
	throw new Error(`Not allow path: ${filePath}`);
};
var createExtensionIconPublicPath = async (extDir, filePath) => {
	if (!checkAllowPath(filePath, [extDir])) throw new Error(`Not allow path: ${filePath}`);
	const extName = require_nodejs.extname(filePath).substring(1);
	if (!require_nodejs.PIC_FILE_TYPES.includes(extName.toLowerCase())) throw new Error(`Not allow file type: ${extName}`);
	const fileName = `${await require_nodejs.fileSha256(filePath)}.${extName}`;
	global.anylisten.publicStaticPaths.set(fileName, filePath);
	return require_nodejs.buildVirtualPublicPath(require_index.PUBLIC_RESOURCE_PATH, fileName);
};
var removeExtensionIconPublicPath = async (filePath) => {
	const extName = require_nodejs.extname(filePath).substring(1);
	const fileName = `${await require_nodejs.fileSha256(filePath)}.${extName}`;
	global.anylisten.publicStaticPaths.delete(fileName);
};
var createMediaPublicPath = async (filePath) => {
	const extName = require_nodejs.extname(filePath).substring(1);
	if (require_nodejs.MEDIA_FILE_TYPES.includes(extName)) {
		checkAllowPathError(filePath);
		const fileName = `${await require_nodejs.fileSha256(filePath)}.${extName}`;
		global.anylisten.publicStaticPaths.set(fileName, filePath);
		return require_nodejs.buildVirtualPublicPath(require_index.PUBLIC_RESOURCE_PATH, fileName);
	}
};
var createPicPublicPath = async (filePath) => {
	checkAllowPathError(filePath);
	const format = require_nodejs.extname(filePath).substring(1);
	if (require_nodejs.PIC_FILE_TYPES.includes(format)) {
		const fileName = `${await require_nodejs.fileSha256(filePath)}.${format}`;
		global.anylisten.publicStaticPaths.set(fileName, filePath);
		return require_nodejs.buildVirtualPublicPath(require_index.PUBLIC_RESOURCE_PATH, fileName);
	}
	return null;
};
var readRootDir = async () => {
	return global.anylisten.config.allowPublicDir.map((p) => ({
		name: p.length == 1 ? p : p.substring(0, p.length - 1),
		isFile: false
	}));
};
var readDir = async (filePath, isDirOnly = false, fileFilter = []) => {
	checkAllowPathError(filePath);
	return node_fs_promises.default.readdir(filePath, { withFileTypes: true }).then((files) => {
		let result = files.map((file) => {
			return {
				name: file.name,
				isFile: file.isFile()
			};
		});
		if (isDirOnly) result = result.filter((file) => !file.isFile);
		else if (fileFilter.length) {
			fileFilter = fileFilter.filter((n) => n.trim());
			result = result.filter((file) => !file.isFile || fileFilter.includes(require_nodejs.extname(file.name).substring(1)));
		}
		return result;
	});
};
var rename = async (filePath, newPath) => {
	checkAllowPathError(filePath);
	checkAllowPathError(newPath);
	await node_fs_promises.default.rename(filePath, newPath);
};
var createDir = async (filePath, name) => {
	name = require_nodejs.filterFileName(name);
	if (!name) throw new Error("Invalid folder name");
	const newPath = require_nodejs.joinPath(filePath, name);
	checkAllowPathError(newPath);
	await node_fs_promises.default.mkdir(newPath);
	return newPath;
};
var fileSystemAction = async (action) => {
	switch (action.action) {
		case "read_root_dir": return readRootDir();
		case "read_dir": return readDir(action.data.path, action.data.isDirOnly, action.data.fileFilter);
		case "rename":
			await rename(action.data.path, action.data.newPath);
			break;
		case "create_dir":
			checkAllowPathError(action.data.path);
			return createDir(action.data.path, action.data.name);
	}
};
// ../../web-server/src/app/renderer/winMain/autoUpdate.ts
var initUpdate = () => {
	update.on("checking_for_update", () => {
		rendererIPC.updateInfo({ type: "checking" });
	});
	update.on("update_available", (info) => {
		rendererIPC.updateInfo({
			type: "available",
			info: {
				version: info.version,
				isAutoUpdate: appState.appSetting["common.tryAutoUpdate"],
				ignoreVersion: appState.version.ignoreVersion,
				desc: info.desc,
				time: info.time,
				beta: info.beta,
				history: info.history
			}
		});
	});
	update.on("update_not_available", (info) => {
		rendererIPC.updateInfo({
			type: "not_available",
			info
		});
	});
	update.on("error", (err) => {
		rendererIPC.updateInfo({
			type: "error",
			message: err.message
		});
	});
	update.on("download_progress", (progressObj) => {
		rendererIPC.updateInfo({
			type: "download_progress",
			info: progressObj
		});
	});
	update.on("update_downloaded", (info) => {
		rendererIPC.updateInfo({ type: "downloaded" });
	});
	appEvent.on("inited", () => {
		updateIgnoreVersion(getStore(require_nodejs.STORE_NAMES.DATA).get(require_nodejs.DATA_KEYS.ignoreVersion));
	});
	appEvent.on("updated_config", (keys, settings) => {
		if (keys.includes("common.allowPreRelease")) update.checkUpdateStatus(appState.appSetting["common.tryAutoUpdate"]);
	});
};
var updateIgnoreVersion = (version) => {
	update.emit("ignore_version", version);
};
var checkUpdate = async () => {
	return update.checkForUpdates(appState.appSetting["common.tryAutoUpdate"]);
};
var downloadUpdate = async () => {
	if (!await update.isUpdateAvailable()) return;
	update.downloadUpdate();
};
var restartUpdate = async () => {
	await update.quitAndInstall();
};
// ../../web-server/src/app/renderer/winMain/rendererEvent/app.ts
var IGINORE_KEYS = [
	"network.proxy.enable",
	"network.proxy.host",
	"network.proxy.port",
	"extension.ghMirrorHosts"
];
var createExposeApp = () => {
	return {
		async inited(event) {
			event.isInited = true;
			require_index.socketEvent.new_socket_inited(event);
		},
		async setSystemThemeMode(event, isDark) {
			setSystemMode(isDark);
		},
		async getAppInfo(event) {
			return {
				machineId: appState.machineId,
				proxyServerHost: require_index.proxyServerState.proxyHost
			};
		},
		async getSetting(event) {
			return appState.appSetting;
		},
		async setSetting(event, setting) {
			for (const key of Object.keys(setting)) if (IGINORE_KEYS.includes(key)) delete setting[key];
			updateSetting(setting);
		},
		async fileSystemAction(event, action) {
			return fileSystemAction(action);
		},
		async getLoginDevices(event) {
			return {
				list: require_index.getClientInfos(),
				currentId: event.keyInfo.clientId
			};
		},
		async removeLoginDevice(event, id) {
			require_index.socketEvent.remove_session(id);
		},
		async getCurrentVersionInfo() {
			return appState.version;
		},
		async checkUpdate(event) {
			return checkUpdate();
		},
		async downloadUpdate(event) {
			downloadUpdate();
		},
		async restartUpdate(event) {
			await restartUpdate();
		},
		async getCacheSize(event) {
			return getCacheSize();
		},
		async clearCache(event) {
			await clearCache();
		},
		async exportData(event, path, types) {
			checkAllowPathError(path);
			await exportData(path, types);
		},
		async importData(event, path, selectData, getListMergeMode) {
			checkAllowPathError(path);
			await importData(path, selectData, getListMergeMode);
		},
		async getAppLogs(event, type) {
			return require_index.logs[type].getLogs();
		},
		async clearAppLog(event, type) {
			return require_index.logs[type].clearLog();
		},
		async executeCommand(event, commandName, args) {
			return executeCommand(commandName, args);
		}
	};
};
var createServerApp = () => {
	return {
		async settingChanged(keys, setting) {
			require_index.broadcast((socket) => {
				if (socket.winType != "main" || !socket.isInited) return;
				socket.remote.settingChanged(keys, setting);
			});
		},
		async deeplink(deeplink) {
			require_index.broadcast((socket) => {
				if (socket.winType != "main" || !socket.isInited) return;
				socket.remote.deeplink(deeplink);
			});
		},
		async closeMessageBox(key) {
			require_index.broadcast((socket) => {
				if (socket.winType != "main" || !socket.isInited) return;
				socket.remote.closeMessageBox(key);
			});
		},
		async updateInfo(info) {
			require_index.broadcast((socket) => {
				if (socket.winType != "main" || !socket.isInited) return;
				socket.remote.updateInfo(info);
			});
		},
		async appLog(type, log) {
			require_index.broadcast((socket) => {
				if (socket.winType != "main" || !socket.isInited) return;
				socket.remote.appLog(type, log);
			});
		},
		async executeCommand(commandName, args) {
			require_index.broadcast((socket) => {
				if (socket.winType != "main" || !socket.isInited) return;
				socket.remote.executeCommand(commandName, args);
			});
		}
	};
};
// ../../web-server/src/app/renderer/winMain/rendererEvent/data.ts
var createExposeData = () => {
	return {
		async getLastStartInfo(event) {
			return getStore(require_nodejs.STORE_NAMES.DATA).get(require_nodejs.DATA_KEYS.lastStartInfo);
		},
		async saveLastStartInfo(event) {
			getStore(require_nodejs.STORE_NAMES.DATA).set(require_nodejs.DATA_KEYS.lastStartInfo, {
				version: appState.version.version,
				time: Date.now()
			});
		},
		async getListPrevSelectId(event) {
			return getStore(require_nodejs.STORE_NAMES.DATA).get(require_nodejs.DATA_KEYS.listPrevSelectId);
		},
		async saveListPrevSelectId(event, id) {
			getStore(require_nodejs.STORE_NAMES.DATA).set(require_nodejs.DATA_KEYS.listPrevSelectId, id);
		},
		async getSearchHistoryList(event) {
			return getStore(require_nodejs.STORE_NAMES.DATA).get(require_nodejs.DATA_KEYS.searchHistoryList);
		},
		async saveSearchHistoryList(event, list) {
			getStore(require_nodejs.STORE_NAMES.DATA).set(require_nodejs.DATA_KEYS.searchHistoryList, list);
		},
		async saveIgnoreVersion(event, ver) {
			getStore(require_nodejs.STORE_NAMES.DATA).set(require_nodejs.DATA_KEYS.ignoreVersion, ver);
			updateIgnoreVersion(ver);
		}
	};
};
// ../app/modules/dislikeList/event.ts
var dbService$2;
var Event$5 = class extends require_Event.Event {
	emitEvent(eventName, ...args) {
		this.emit(eventName, ...args);
	}
	dislike_changed() {
		this.emit("dislike_changed");
	}
	/**
	* 覆盖整个列表数据
	* @param dislikeData 列表数据
	* @param isRemote 是否属于远程操作
	*/
	async dislike_data_overwrite(dislikeData, isRemote = false) {
		await dbService$2.dislikeInfoOverwrite(dislikeData);
		this.emit("dislike_data_overwrite", dislikeData, isRemote);
		this.dislike_changed();
	}
	/**
	* 批量添加歌曲到列表
	* @param dislikeId 列表id
	* @param musicInfos 添加的歌曲信息
	* @param addMusicLocationType 添加在到列表的位置
	* @param isRemote 是否属于远程操作
	*/
	async dislike_music_add(musicInfo, isRemote = false) {
		await dbService$2.dislikeInfoAdd(musicInfo);
		this.emit("dislike_music_add", musicInfo, isRemote);
		this.dislike_changed();
	}
	/**
	* 清空列表内的歌曲
	* @param ids 列表Id
	* @param isRemote 是否属于远程操作
	*/
	async dislike_music_clear(isRemote = false) {
		await dbService$2.dislikeInfoOverwrite("");
		this.emit("dislike_music_clear", isRemote);
		this.dislike_changed();
	}
};
var dislikeListEvent = new Event$5();
var initDislikeListEvent = (_dbService) => {
	dbService$2 = _dbService;
};
// ../app/modules/dislikeList/index.ts
var dbService$1;
var initDislikeList = async (_dbService) => {
	dbService$1 = _dbService;
	initDislikeListEvent(_dbService);
};
var getDislikeListInfo = async () => {
	return dbService$1.getDislikeListInfo();
};
var sendDislikeAction = async (action) => {
	switch (action.action) {
		case "dislike_data_overwrite":
			await dislikeListEvent.dislike_data_overwrite(action.data);
			break;
		case "dislike_music_add":
			await dislikeListEvent.dislike_music_add(action.data);
			break;
		case "dislike_music_clear": await dislikeListEvent.dislike_music_clear();
	}
};
var onDislikeAction = (dislikeAction) => {
	const dislike_music_add = async (listData) => {
		return dislikeAction({
			action: "dislike_music_add",
			data: listData
		});
	};
	const dislike_data_overwrite = async (rules) => {
		return dislikeAction({
			action: "dislike_data_overwrite",
			data: rules
		});
	};
	const dislike_music_clear = async () => {
		return dislikeAction({ action: "dislike_music_clear" });
	};
	dislikeListEvent.on("dislike_music_add", dislike_music_add);
	dislikeListEvent.on("dislike_data_overwrite", dislike_data_overwrite);
	dislikeListEvent.on("dislike_music_clear", dislike_music_clear);
	return () => {
		dislikeListEvent.off("dislike_music_add", dislike_music_add);
		dislikeListEvent.off("dislike_data_overwrite", dislike_data_overwrite);
		dislikeListEvent.off("dislike_music_clear", dislike_music_clear);
	};
};
// ../../web-server/src/app/renderer/winMain/rendererEvent/dislike.ts
var createExposeDislike = () => {
	return {
		async getDislikeInfo() {
			return getDislikeListInfo();
		},
		async dislikeAction(event, action) {
			return sendDislikeAction(action);
		}
	};
};
var createServerDislike = () => {
	const actions = { async dislikeAction(action) {
		require_index.broadcast((socket) => {
			if (socket.winType != "main" || !socket.isInited) return;
			socket.remoteQueueDislike.dislikeAction(action);
		});
	} };
	onDislikeAction(actions.dislikeAction);
	return actions;
};
// ../app/modules/player/event.ts
var dbService;
var Event$4 = class extends require_Event.Event {
	emitEvent(eventName, ...args) {
		this.emit(eventName, ...args);
	}
	playerAction(action) {
		this.emitEvent("playerAction", action);
	}
	async playListAction(action) {
		switch (action.action) {
			case "set":
				await Promise.all([dbService.playListOverride(action.data.list), dbService.saveMetadataPlayListInfo(action.data.listId, action.data.source)]);
				break;
			case "add":
				await dbService.playListAdd(action.data.pos, action.data.musics);
				break;
			case "update":
				await dbService.playListUpdate(action.data);
				break;
			case "remove":
				await dbService.playListRemove(action.data);
				break;
			case "played":
				await dbService.playListUpdatePlayed(true, action.data);
				break;
			case "unplayed":
				await dbService.playListUpdatePlayed(false, action.data);
				break;
			case "unplayedAll":
				await dbService.playListUpdatePlayedAll(false);
				break;
			case "posUpdate": await dbService.playListUpdatePosition(action.data.pos, action.data.musics);
		}
		this.emitEvent("playListAction", action);
	}
	async playHistoryListAction(action) {
		switch (action.action) {
			case "setList":
				await dbService.setMetadataPlayHistoryList(action.data);
				break;
			case "addList":
				await dbService.addMetadataPlayHistoryList(action.data);
				break;
			case "removeIdx": await dbService.removeMetadataPlayHistoryList(action.data);
		}
		this.emitEvent("playHistoryListAction", action);
	}
	playerEvent(event) {
		this.emitEvent("playerEvent", event);
	}
	musicChanged(index, historyIndex, lastTrackId) {
		this.emitEvent("musicChanged", index, historyIndex, lastTrackId);
	}
	musicInfoUpdated(info) {
		this.emitEvent("musicInfoUpdated", info);
	}
	playInfoUpdated(info) {
		this.emitEvent("playInfoUpdated", info);
	}
	progress(progress) {
		this.emitEvent("progress", progress);
	}
	playbackRate(playbackRate) {
		this.emitEvent("playbackRate", playbackRate);
	}
	status(status) {
		this.emitEvent("status", status);
	}
	statusText(status) {
		this.emitEvent("statusText", status);
	}
	lyricText(text) {
		this.emitEvent("lyricText", text);
	}
	collectStatus(status) {
		this.emitEvent("collectStatus", status);
	}
	picUpdated(url) {
		this.emitEvent("picUpdated", url);
	}
	lyricUpdated(info) {
		this.emitEvent("lyricUpdated", info);
	}
	lyricOffsetUpdated(offset) {
		this.emitEvent("lyricOffsetUpdated", offset);
	}
};
var playerEvent = new Event$4();
var initPlayerEvent = (_dbService) => {
	dbService = _dbService;
};
// ../nodejs/AsyncFS.ts
var Store = class Store {
	filePath;
	dirPath;
	batch;
	safeWrite;
	data = null;
	immediate = null;
	running = false;
	static getFormatData(data) {
		if (data) {
			if (typeof data === "object") return JSON.stringify(data, null, "	");
			return data;
		}
		return "";
	}
	async handleWriteFile(data) {
		if (this.safeWrite) {
			const tempPath = `${this.filePath}.${Math.random().toString().substring(2, 10)}.temp`;
			try {
				await node_fs_promises.default.writeFile(tempPath, Store.getFormatData(data), "utf8");
			} catch (err) {
				if (err.code === "ENOENT") {
					await node_fs_promises.default.mkdir(this.dirPath, { recursive: true });
					await node_fs_promises.default.writeFile(tempPath, Store.getFormatData(data), "utf8");
				} else throw err;
			}
			await node_fs_promises.default.rename(tempPath, this.filePath).catch(async (err) => {
				console.error("Failed to rename temp file to target file:", err);
				node_fs_promises.default.unlink(tempPath);
			});
		} else await node_fs_promises.default.writeFile(this.filePath, Store.getFormatData(data), "utf8");
	}
	constructor(filePath, options = {}) {
		this.filePath = filePath;
		this.batch = options.batch ?? false;
		this.safeWrite = options.safeWrite ?? true;
		this.dirPath = node_path.default.dirname(this.filePath);
	}
	async readFile() {
		if (await node_fs_promises.default.access(this.filePath, node_fs_promises.default.constants.F_OK).then(() => true).catch(() => false)) return node_fs_promises.default.readFile(this.filePath);
		return null;
	}
	flush() {
		if (this.data === null || this.running) return;
		this.running = true;
		const d = this.data;
		this.data = null;
		this.handleWriteFile(d).finally(() => {
			this.running = false;
			if (this.data !== null) this.flush();
		});
	}
	writeFile(data) {
		this.data = data;
		if (this.batch) this.immediate ??= setImmediate(() => {
			this.immediate = null;
			this.flush();
		});
		else this.flush();
	}
};
// ../app/modules/player/playTimeStore.ts
var time = 0;
var asyncFS;
var inited = false;
var initPromise = null;
var dataPath;
var initPlayTimeStore = (_dataPath) => {
	dataPath = _dataPath;
};
var handleInit = async () => {
	if (!dataPath) throw new Error("Data path is not set");
	asyncFS = new Store(node_path$1.default.join(dataPath, require_nodejs.STORE_NAMES.PLAY_TIME), { safeWrite: false });
	const data = await asyncFS.readFile();
	if (data) {
		time = parseInt(data.toString());
		if (Number.isNaN(time)) time = 0;
	}
};
var init$2 = async () => {
	if (inited) return;
	if (initPromise) return initPromise;
	initPromise = handleInit().then(() => {
		inited = true;
	}).finally(() => {
		initPromise = null;
	});
	return initPromise;
};
var getPlayTime = async () => {
	await init$2();
	return time;
};
var savePlayTime = async (_time) => {
	await init$2();
	time = _time;
	asyncFS.writeFile(time.toString());
};
// ../app/modules/player/playInfo.ts
var playInfo;
var initPlayInfo = async () => {
	if (playInfo !== void 0) return;
	const [info, time] = await Promise.all([workers.dbService.queryMetadataPlayInfo(), getPlayTime()]);
	playInfo = info;
	if (playInfo.index > -1) playInfo.time = time;
};
var savePlayInfoThrottle = require_nodejs.throttle(() => {
	workers.dbService.saveMetadataPlayInfo(playInfo);
}, 500);
var savePlayTimeThrottle = require_nodejs.throttle(() => {
	savePlayTime(playInfo.time);
}, 500);
var setPlayTime = async (time) => {
	await initPlayInfo();
	if (playInfo.time === time) return;
	playInfo.time = time;
	savePlayTimeThrottle();
};
var setPlayMusic = async (index, historyIndex, lastTrackId) => {
	await initPlayInfo();
	if (lastTrackId === void 0) lastTrackId = playInfo.lastTrackId;
	if (playInfo.index === index && playInfo.historyIndex === historyIndex) return;
	playInfo = {
		index,
		time: 0,
		maxTime: 0,
		historyIndex,
		lastTrackId,
		isLinkedList: playInfo.isLinkedList
	};
	savePlayInfoThrottle();
	savePlayTimeThrottle();
};
var setPlayInfo = async (duration, index, lastTrackId, isLinkedList) => {
	await initPlayInfo();
	let updated = false;
	if (duration != null) {
		duration = Math.round(duration);
		if (playInfo.maxTime !== duration) {
			playInfo.maxTime = duration;
			updated ||= true;
		}
	}
	if (index != null && playInfo.index !== index) {
		playInfo.index = index;
		updated ||= true;
	}
	if (lastTrackId !== void 0 && playInfo.lastTrackId !== lastTrackId) {
		playInfo.lastTrackId = lastTrackId;
		updated ||= true;
	}
	if (isLinkedList !== void 0 && playInfo.isLinkedList !== isLinkedList) {
		playInfo.isLinkedList = isLinkedList;
		updated ||= true;
	}
	if (!updated) return;
	savePlayInfoThrottle();
};
var getPlayInfo$1 = async () => {
	await initPlayInfo();
	return playInfo;
};
// ../app/modules/player/state.ts
var playMusicInfo = null;
var getPlayMusicInfo = () => {
	return playMusicInfo;
};
var setPlayMusicInfo = (info) => {
	playMusicInfo = info;
};
// ../app/modules/player/index.ts
var initPlayer$1 = (_dbService, dataPath) => {
	initPlayerEvent(_dbService);
	initPlayTimeStore(dataPath);
};
var onPlayListAction = (listAction) => {
	playerEvent.on("playListAction", listAction);
	return () => {
		playerEvent.off("playListAction", listAction);
	};
};
var onPlayHistoryListAction = (listAction) => {
	playerEvent.on("playHistoryListAction", listAction);
	return () => {
		playerEvent.off("playHistoryListAction", listAction);
	};
};
// ../../web-server/src/app/modules/extension/exposeFuncs.ts
/**
* 暴露给扩展进程调用的方法
*/
var exposedFuncs = {
	async onExtensionEvent(action) {
		extensionEvent.extensionEvent(action);
	},
	async createProxyUrl(url, options, enabledCache) {
		return require_index.createProxy(url, options, enabledCache);
	},
	async checkProxyCache(url) {
		return require_index.checkProxyCache(url);
	},
	async writeProxyCache(fileName, data) {
		return require_index.writeProxyCache(fileName, data);
	},
	async getPlayInfo() {
		return getPlayInfo();
	},
	async playerAction(action) {
		playerEvent.playerAction(action);
	},
	async playListAction(action) {
		await playerEvent.playListAction(action);
	},
	async playHistoryListAction(action) {
		await playerEvent.playHistoryListAction(action);
	},
	async getAllUserLists() {
		return getAllUserLists();
	},
	async getListMusics(listId) {
		return getListMusics(listId);
	},
	async musicListAction(action) {
		await sendMusicListAction(action);
	},
	async createExtensionIconPublicPath(extDir, filePath) {
		return createExtensionIconPublicPath(extDir, filePath);
	},
	async removeExtensionIconPublicPath(filePath) {
		removeExtensionIconPublicPath(filePath);
	},
	async showMessageBox(key, extId, options) {
		return boxTools.showBox(key, extId, options.modal === true, async (socket) => {
			return socket.remote.showMessageBox(key, extId, options);
		});
	},
	async showInputBox(key, extId, options, _validateInput) {
		const validateInput = _validateInput ? require_message2call.createProxyCallback(_validateInput) : void 0;
		return boxTools.showBox(key, extId, true, async (socket) => {
			return socket.remote.showInputBox(key, extId, options, validateInput);
		}).finally(() => {
			validateInput === null || validateInput === void 0 || validateInput.releaseProxy();
		});
	},
	async showOpenBox(key, extId, options) {
		return boxTools.showBox(key, extId, true, async (socket) => {
			return socket.remote.showOpenBox(key, extId, options);
		});
	},
	async showSaveBox(key, extId, options) {
		return boxTools.showBox(key, extId, true, async (socket) => {
			return socket.remote.showSaveBox(key, extId, options);
		});
	},
	async closeMessageBox(key) {
		boxTools.closeBox(key);
	},
	logger: require_index.logs.ExtensionService.logcat
};
// ../../web-server/src/app/worker/dbService.ts
var initServices = async (dataPath) => {
	let nativeBindingPath = `../native/${require_nodejs.getNativeName()}/better_sqlite3.node`;
	if (await workers.dbService.init(dataPath, nativeBindingPath, appState.machineId) === null) {
		const backupPath = node_path.default.join(dataPath, `${require_nodejs.DB_NAME}.${Date.now()}.bak`);
		require_index.appLog.warn(i18n.t("database_verify_failed"));
		require_index.appLog.warn(i18n.t("database_verify_failed_detail", { backupPath }));
		await workers.dbService.backupDB(dataPath, nativeBindingPath, backupPath);
		await workers.dbService.init(dataPath, nativeBindingPath, appState.machineId);
	}
};
var startDBServiceWorker = async (dataPath) => {
	return new Promise((resolve, reject) => {
		startDBServiceWorker$1(() => {
			initServices(dataPath).then(resolve).catch(reject);
		}).catch(reject);
	});
};
// ../../web-server/src/app/worker/extenstion.ts
var registerExtensionServiceEvent = () => {
	workers.extensionServiceWorker.on("messageerror", (err) => {
		console.error("extensionServiceWorker messageerror: ", err);
	});
	workers.extensionServiceWorker.on("error", (err) => {
		console.error("extensionServiceWorker error: ", err);
		extensionEvent.extensionEvent({
			action: "crash",
			data: err.stack ?? err.message
		});
	});
	workers.extensionServiceWorker.on("exit", (exitCode) => {
		console.error("extensionServiceWorker exit code: ", exitCode);
	});
};
var startExtensionServiceWorker$1 = async (exposedFuncs) => new Promise((resolve, reject) => {
	extensionState.crashMessage = null;
	startExtensionServiceWorker$2(resolve, exposedFuncs).then(registerExtensionServiceEvent).catch(reject);
});
// ../../web-server/src/app/worker/utilService.ts
var startUtilServiceWorker = async () => {
	return new Promise((resolve, reject) => {
		startUtilServiceWorker$1(resolve, {
			logger: require_index.logs.App.logcat,
			getSettings: async (key) => {
				return appState.appSetting[key];
			}
		}).catch(reject);
	});
};
// ../../web-server/src/app/worker/index.ts
var startCommonWorkers = async (dataPath) => {
	return Promise.all([startDBServiceWorker(dataPath), startUtilServiceWorker()]);
};
var startExtensionServiceWorker = async () => {
	await startExtensionServiceWorker$1(exposedFuncs);
};
// ../../web-server/src/app/modules/player/index.ts
var registerProgressSave = () => {
	const handler = async (progress) => {
		setPlayTime(progress.nowPlayTime);
	};
	playerEvent.on("progress", handler);
	return () => {
		playerEvent.off("progress", handler);
	};
};
var updateLatestPlayList = async (info) => {
	if (info.listId == require_nodejs.LIST_IDS.LAST_PLAYED) return;
	const list = await workers.dbService.getListMusics(require_nodejs.LIST_IDS.LAST_PLAYED);
	const mId = info.musicInfo.id;
	const addType = appState.appSetting["list.addMusicLocationType"];
	if (list.some((m) => m.id == mId)) {
		if (list[addType == "top" ? 0 : list.length - 1].id != mId) await sendMusicListAction({
			action: "list_music_update_position",
			data: {
				listId: require_nodejs.LIST_IDS.LAST_PLAYED,
				position: addType == "top" ? 0 : list.length - 1,
				ids: [mId]
			}
		});
	} else {
		const newInfo = {
			...info.musicInfo,
			meta: {
				...info.musicInfo.meta,
				createTime: Date.now()
			}
		};
		await sendMusicListAction({
			action: "list_music_add",
			data: {
				id: require_nodejs.LIST_IDS.LAST_PLAYED,
				addMusicLocationType: addType,
				musicInfos: [newInfo]
			}
		});
		if (list.length + 1 > 1e3) await sendMusicListAction({
			action: "list_music_remove",
			data: {
				listId: require_nodejs.LIST_IDS.LAST_PLAYED,
				ids: [list[addType == "top" ? list.length - 1 : 0].id]
			}
		});
	}
};
var checkCollect = async (minfo) => {
	return minfo.listId == require_nodejs.LIST_IDS.LOVE ? true : workers.dbService.checkListExistMusic(require_nodejs.LIST_IDS.LOVE, minfo.musicInfo.id);
};
var initPlayer = async () => {
	initPlayer$1(workers.dbService, appState.dataPath);
	let prevCollectStatus = false;
	playerEvent.on("musicChanged", async (index, historyIndex, lastTrackId) => {
		setPlayMusic(index, historyIndex, lastTrackId);
		const prevMusic = getPlayMusicInfo();
		const targetMusic = await getPlayerMusic();
		setPlayMusicInfo(targetMusic);
		if (targetMusic) {
			updateLatestPlayList(targetMusic);
			checkCollect(targetMusic).then((isCollect) => {
				prevCollectStatus = isCollect;
				playerEvent.collectStatus(isCollect);
			});
		}
		if (prevMusic && prevMusic.itemId != (targetMusic === null || targetMusic === void 0 ? void 0 : targetMusic.itemId) && prevMusic.playLater) playerEvent.playListAction({
			action: "remove",
			data: [prevMusic.itemId]
		});
	});
	playerEvent.on("playInfoUpdated", (info) => {
		setPlayInfo(info.duration, info.index, info.lastTrackId, info.isLinkedList);
	});
	let unregistered = null;
	if (appState.appSetting["player.isSavePlayTime"]) unregistered = registerProgressSave();
	appEvent.on("updated_config", (config, setting) => {
		if (config.includes("player.isSavePlayTime")) {
			if (setting["player.isSavePlayTime"]) {
				if (unregistered) return;
				unregistered = registerProgressSave();
			} else {
				if (!unregistered) return;
				unregistered();
				unregistered = null;
			}
		}
		if (config.includes("player.togglePlayMethod")) {
			workers.dbService.getPlayList().then((playList) => {
				if (playList.some((m) => m.played)) playerEvent.playListAction({ action: "unplayedAll" });
			});
			workers.dbService.queryMetadataPlayHistoryList().then((historyList) => {
				if (!historyList.length) return;
				playerEvent.playHistoryListAction({
					action: "setList",
					data: []
				});
			});
		}
	});
	playerEvent.on("playListAction", async (action) => {
		if (action.action == "set") {
			if (!action.data.isSync) {
				if (!(await workers.dbService.queryMetadataPlayHistoryList()).length) return;
				playerEvent.playHistoryListAction({
					action: "setList",
					data: []
				});
			}
		} else if (action.action == "remove") {
			const ids = action.data;
			const historyList = await workers.dbService.queryMetadataPlayHistoryList();
			if (!historyList.length) return;
			const idxs = [];
			historyList.forEach((item, idx) => {
				if (ids.includes(item.id)) idxs.push(idx);
			});
			if (idxs.length) playerEvent.playHistoryListAction({
				action: "removeIdx",
				data: idxs
			});
		} else if (action.action == "update") {
			const data = action.data;
			const playerMusic = getPlayMusicInfo();
			if (playerMusic) {
				const targetMusic = data.find((m) => m.listId == playerMusic.listId && m.musicInfo.id == playerMusic.musicInfo.id);
				if (targetMusic) setPlayMusicInfo({
					...playerMusic,
					musicInfo: targetMusic.musicInfo
				});
			}
			const updatedInfo = await workers.dbService.musicsUpdateLastPlayedList(data.map((m) => ({
				id: m.listId,
				musicInfo: m.musicInfo
			})));
			if (!updatedInfo.length) return;
			sendMusicListAction({
				action: "list_music_update",
				data: updatedInfo
			});
		}
	});
	musicListEvent.on("list_music_changed", async (ids) => {
		if (!ids.includes(require_nodejs.LIST_IDS.LOVE)) return;
		getPlayerMusic().then(async (music) => {
			if (!music) return;
			const isCollect = await checkCollect(music);
			if (isCollect == prevCollectStatus) return;
			prevCollectStatus = isCollect;
			playerEvent.collectStatus(isCollect);
		});
	});
	appEvent.on("inited", () => {
		getPlayerMusic().then((music) => {
			if (music) checkCollect(music).then((isCollect) => {
				playerEvent.collectStatus(isCollect);
			});
		});
	});
};
var getPlayInfo = async () => {
	const playInfo = await getPlayInfo$1();
	const [[list, isCollect], { listId, source }, historyList] = await Promise.all([
		workers.dbService.getPlayList().then(async (list) => {
			const minfo = list[playInfo.index];
			if (!minfo) return [list, false];
			return [list, await checkCollect(minfo)];
		}),
		workers.dbService.queryMetadataPlayListInfo(),
		workers.dbService.queryMetadataPlayHistoryList()
	]);
	return {
		info: playInfo,
		list,
		listId,
		source,
		historyList,
		isCollect
	};
};
var getPlayerMusic = async () => {
	const playInfo = await getPlayInfo$1();
	return (await workers.dbService.getPlayList())[playInfo.index] ?? null;
};
// ../../web-server/src/app/modules/extension/index.ts
var handleExtensionLog = (info) => {
	switch (info.type) {
		case "info":
			require_index.extensionLog.info(`[${info.id}] ${info.message}`);
			break;
		case "warn":
			require_index.extensionLog.warn(`[${info.id}] ${info.message}`);
			break;
		case "error":
			require_index.extensionLog.error(`[${info.id}] ${info.message}`);
			break;
		case "debug": require_index.extensionLog.debug(`[${info.id}] ${info.message}`);
	}
};
var setupExtension = async () => {
	await workers.extensionService.setExtensionState({
		locale: appState.appSetting["common.langId"] ?? "en-us",
		"proxy.host": appState.proxy.host,
		"proxy.port": appState.proxy.port,
		clientType: "web",
		configFilePath: require_nodejs.joinPath(extensionState.extensionDir, require_nodejs.EXTENSION.configFileName),
		extensionDir: require_nodejs.joinPath(extensionState.extensionDir, require_nodejs.EXTENSION.extDirName),
		tempDir: require_nodejs.joinPath(extensionState.extensionDir, require_nodejs.EXTENSION.tempDirName),
		dataDir: require_nodejs.joinPath(extensionState.extensionDir, require_nodejs.EXTENSION.dataDirName),
		preloadScript: (await require_nodejs.readFile(require_nodejs.joinPath(__dirname, "extension-preload.js"))).toString(),
		onlineExtensionHost: appState.appSetting["extension.onlineExtensionHost"],
		gHMirrorHosts: global.anylisten.config["extension.ghMirrorHosts"].join("\n"),
		enableDebug: appState.appSetting["common.enableDebug"]
	});
	await initExtensionModule();
	await workers.extensionService.loadLocalExtensions();
	await workers.extensionService.startExtensions();
	extensionEvent.setup(workers.extensionService);
};
var initExtension = async () => {
	extensionState.extensionDir = require_nodejs.joinPath(appState.dataPath, require_nodejs.STORE_NAMES.EXTENSION);
	await require_nodejs.checkAndCreateDir(extensionState.extensionDir);
	await setupExtension();
	extensionEvent.on("extensionEvent", (event) => {
		switch (event.action) {
			case "logOutput": handleExtensionLog(event.data);
		}
	});
	appEvent.on("updated_config", (keys, setting) => {
		if (keys.includes("extension.onlineExtensionHost")) try {
			workers.extensionService.updateOnlineExtensionListHost(setting["extension.onlineExtensionHost"]);
		} catch {}
		if (keys.includes("common.enableDebug")) try {
			workers.extensionService.updateEnableDebug(setting["common.enableDebug"]);
		} catch {}
	});
	appEvent.on("locale_change", (locale) => {
		try {
			workers.extensionService.updateLocale(locale);
		} catch {}
	});
	appEvent.on("proxy_changed", (host, port) => {
		try {
			workers.extensionService.updateProxy(host, port);
		} catch {}
	});
	playerEvent.on("playerEvent", (event) => {
		try {
			workers.extensionService.playerEvent(event);
		} catch {}
	});
	playerEvent.on("playListAction", async (action) => {
		try {
			workers.extensionService.playListAction(action);
		} catch {}
	});
	playerEvent.on("playHistoryListAction", async (action) => {
		try {
			workers.extensionService.playHistoryListAction(action);
		} catch {}
	});
	musicListEvent.on("listAction", async (action) => {
		try {
			workers.extensionService.musicListAction(action);
		} catch {}
	});
	commandEvent.register("extensionCommand", async (command, ...args) => {
		return workers.extensionService.executeCommand(command, args);
	});
};
var downloadAndParseExtension = async (url, manifest) => {
	return workers.extensionService.downloadAndParseExtension(url, manifest);
};
var installExtension = async (tempExtension) => {
	return workers.extensionService.installExtension(tempExtension);
};
var updateExtension = async (extension) => {
	return workers.extensionService.updateExtension(extension);
};
var startExtension = async (id) => {
	return workers.extensionService.startExtension(id);
};
var enableExtension = async (id) => {
	return workers.extensionService.enableExtension(id);
};
var disableExtension = async (id) => {
	return workers.extensionService.disableExtension(id);
};
var restartExtension = async (id) => {
	return workers.extensionService.restartExtension(id);
};
var uninstallExtension = async (id) => {
	return workers.extensionService.uninstallExtension(id);
};
var getOnlineExtensionList = async (filter) => {
	return workers.extensionService.getOnlineExtensionList(filter);
};
var getOnlineExtensionDetail = async (id) => {
	return workers.extensionService.getOnlineExtensionDetail(id);
};
var getOnlineCategories = async () => {
	return workers.extensionService.getOnlineCategories();
};
var getOnlineTags = async () => {
	return workers.extensionService.getOnlineTags();
};
var getLocalExtensionList = async () => {
	return workers.extensionService.getLocalExtensionList();
};
var restartExtensionHost = async () => {
	await startExtensionServiceWorker();
	await setupExtension();
};
var getExtensionErrorMessage = async () => {
	return extensionState.crashMessage;
};
var getResourceList = async () => {
	return workers.extensionService.getResourceList();
};
var getNewVersionInfo = async () => {
	return workers.extensionService.getNewVersionInfo();
};
var getExtensionLastLogs = async (id) => {
	return workers.extensionService.getExtensionLastLogs(id);
};
var clearExtensionLogs = async (id) => {
	return workers.extensionService.clearExtensionLogs(id);
};
var getAllExtensionSettings = async () => {
	return workers.extensionService.getAllExtensionSettings();
};
var getExtensionConfigValues = async (extId, fields) => {
	return workers.extensionService.getExtensionConfigValues(extId, fields);
};
var updateExtensionSettings = async (extId, config) => {
	return workers.extensionService.updateExtensionSettings(extId, config);
};
var listProviderAction = async (action, params) => {
	return workers.extensionService.listProviderAction(action, params);
};
// ../../web-server/src/app/renderer/winMain/rendererEvent/extension.ts
var createExposeExtension = () => {
	return {
		async getExtensionErrorMessage() {
			return getExtensionErrorMessage();
		},
		async getExtensionList() {
			return getLocalExtensionList();
		},
		async getOnlineExtensionList(event, filter) {
			return getOnlineExtensionList(filter);
		},
		async getOnlineExtensionDetail(event, id) {
			return getOnlineExtensionDetail(id);
		},
		async getOnlineCategories(event) {
			return getOnlineCategories();
		},
		async getOnlineTags(event) {
			return getOnlineTags();
		},
		async downloadAndParseExtension(event, url, manifest) {
			return downloadAndParseExtension(url, manifest);
		},
		async installExtension(event, tempExtension) {
			return installExtension(tempExtension);
		},
		async updateExtension(event, tempExtension) {
			return updateExtension(tempExtension);
		},
		async startExtension(event, extension) {
			return startExtension(extension);
		},
		async enableExtension(event, id) {
			return enableExtension(id);
		},
		async disableExtension(event, id) {
			return disableExtension(id);
		},
		async restartExtension(event, id) {
			return restartExtension(id);
		},
		async uninstallExtension(event, id) {
			return uninstallExtension(id);
		},
		async restartExtensionHost(event) {
			return restartExtensionHost();
		},
		async getResourceList() {
			return getResourceList();
		},
		async getNewVersionInfo() {
			return getNewVersionInfo();
		},
		async getExtensionLastLogs(event, extId) {
			return getExtensionLastLogs(extId);
		},
		async clearExtensionLogs(event, extId) {
			return clearExtensionLogs(extId);
		},
		async getAllExtensionSettings() {
			return getAllExtensionSettings();
		},
		async getExtensionConfigValues(event, extId, fields) {
			return getExtensionConfigValues(extId, fields);
		},
		async updateExtensionSettings(event, extId, config) {
			return updateExtensionSettings(extId, config);
		},
		async listProviderAction(event, action, params) {
			return listProviderAction(action, params);
		}
	};
};
var createServerExtension = () => {
	return { async extensionEvent(event) {
		require_index.broadcast((socket) => {
			if (socket.winType != "main" || !socket.isInited) return;
			socket.remoteQueueExtension.extensionEvent(event);
		});
	} };
};
// ../../web-server/src/app/renderer/winMain/rendererEvent/hotkey.ts
var createExposeHotkey = () => {
	return {
		async getHotKey(event) {
			return getHotKeyConfig$1();
		},
		async hotkeyConfigAction(event, action) {
			return handleHotkeyConfigAction(action);
		}
	};
};
var createServerHotkey = () => {
	return {
		async hotKeyConfigUpdated(config) {
			require_index.broadcast((socket) => {
				if (socket.winType != "main" || !socket.isInited) return;
				socket.remote.hotKeyConfigUpdated(config);
			});
		},
		async hotKeyEnabled(config) {
			require_index.broadcast((socket) => {
				if (socket.winType != "main" || !socket.isInited) return;
				socket.remote.hotKeyEnabled(config);
			});
		}
	};
};
// ../app/modules/music/utils.ts
var existTimeExp = /\[\d{1,2}:.*\d{1,4}\]/;
var getLocalFilePath = async (musicInfo) => {
	return await require_nodejs.checkFile(musicInfo.meta.filePath) ? musicInfo.meta.filePath : null;
};
// ../../web-server/src/app/modules/music/shared.ts
var getCachedLyricInfo = async (musicInfo) => {
	let lrcInfo = await workers.dbService.getPlayerLyric(musicInfo.id);
	if (existTimeExp.test(lrcInfo.lyric)) return lrcInfo;
	return null;
};
var saveLyricInfo = async (musicInfo, info) => {
	await workers.dbService.rawLyricSave(musicInfo.id, info);
};
var buildLyricInfo = async (lyricInfo) => {
	if (appState.appSetting["player.isS2t"]) return workers.utilService.lyricS2T(lyricInfo);
	return lyricInfo;
};
// ../../web-server/src/app/modules/music/local.ts
var canServeLocalFile = (filePath) => checkAllowPath(filePath);
var getMusicUrl$2 = async ({ musicInfo, quality, isRefresh = false }) => {
	if (musicInfo.meta.deviceId !== appState.machineId) return null;
	if (!isRefresh) {
		let filePath = await getLocalFilePath(musicInfo);
		if (filePath && canServeLocalFile(filePath)) {
			if (filePath.endsWith(".strm")) {
				const strmUrl = await workers.utilService.getStrmFileUrl(filePath);
				if (!strmUrl) return null;
				return {
					url: strmUrl,
					quality: "128k",
					isFromCache: false
				};
			}
			const url = await createMediaPublicPath(filePath);
			if (url) return {
				url,
				quality: "128k",
				isFromCache: false
			};
		}
	}
	return null;
};
var getMusicPicUrl$1 = async ({ musicInfo, isRefresh = false }) => {
	if (musicInfo.meta.deviceId !== appState.machineId || !canServeLocalFile(musicInfo.meta.filePath)) return null;
	if (isRefresh && (!musicInfo.meta.picUrl || !await require_preload_helper.verifyResourceBoolean(musicInfo.meta.picUrl))) isRefresh = false;
	if (!isRefresh) {
		const pic = await workers.utilService.getMusicFilePic(musicInfo.meta.filePath);
		if (pic) {
			if (typeof pic == "string") {
				if (require_nodejs.isUrl(pic)) return {
					url: pic,
					isFromCache: true
				};
				let url = await createPicPublicPath(pic);
				if (url) return {
					url,
					isFromCache: false
				};
			} else return {
				url: await require_index.writeProxyCache(`${musicInfo.meta.filePath}.${pic.format}`, pic.data),
				isFromCache: false
			};
		}
		if (musicInfo.meta.picUrl) return {
			url: musicInfo.meta.picUrl,
			isFromCache: true
		};
	}
	return null;
};
var getLyricInfo$2 = async ({ musicInfo, isRefresh = false }) => {
	if (musicInfo.meta.deviceId !== appState.machineId || !canServeLocalFile(musicInfo.meta.filePath)) return null;
	if (!isRefresh) {
		const [lyricInfo, fileLyricInfo] = await Promise.all([getCachedLyricInfo(musicInfo), appState.appSetting["player.ignoreLocalLyrics"] ? Promise.resolve(null) : workers.utilService.getMusicFileLyric(musicInfo.meta.filePath)]);
		if ((lyricInfo === null || lyricInfo === void 0 ? void 0 : lyricInfo.lyric) && lyricInfo.rawlrcInfo) return {
			info: await {
				...lyricInfo,
				rawlrcInfo: fileLyricInfo ?? lyricInfo.rawlrcInfo
			},
			isFromCache: true
		};
		if (fileLyricInfo) return {
			info: {
				...fileLyricInfo,
				name: musicInfo.name,
				singer: musicInfo.singer,
				interval: musicInfo.interval
			},
			isFromCache: true
		};
		if (lyricInfo === null || lyricInfo === void 0 ? void 0 : lyricInfo.lyric) return {
			info: lyricInfo,
			isFromCache: true
		};
	}
	return null;
};
// ../../web-server/src/app/modules/music/online.ts
var getMusicUrl$1 = async ({ musicInfo, quality, isRefresh = false }) => {
	const targetQuality = quality ?? appState.appSetting["player.playQuality"];
	const id = require_nodejs.buildMusicCacheId(musicInfo, targetQuality);
	const cachedUrl = await workers.dbService.getMusicUrl(id);
	if (cachedUrl && !isRefresh) return {
		isFromCache: true,
		quality: targetQuality,
		url: cachedUrl
	};
	const info = await getMusicUrl$3({
		musicInfo,
		quality: targetQuality,
		type: require_nodejs.getFileType(targetQuality)
	});
	workers.dbService.musicUrlSave([{
		id,
		url: info.url
	}]);
	return {
		quality: info.quality,
		url: info.url,
		isFromCache: false
	};
};
var getMusicPicUrl = async ({ musicInfo, isRefresh = false }) => {
	if (musicInfo.meta.picUrl && !isRefresh) return {
		isFromCache: true,
		url: musicInfo.meta.picUrl
	};
	return {
		url: await getMusicPic$1({ musicInfo }),
		isFromCache: false
	};
};
var getLyricInfo$1 = async ({ musicInfo, isRefresh = false }) => {
	const [remote, local] = await Promise.all([getMusicLyric({ musicInfo }).catch(() => null), getCachedLyricInfo(musicInfo)]);
	if (remote) {
		let isSave = true;
		if (local) {
			var _local$rawlrcInfo;
			if (remote.lyric === ((_local$rawlrcInfo = local.rawlrcInfo) === null || _local$rawlrcInfo === void 0 ? void 0 : _local$rawlrcInfo.lyric)) {
				if (!isRefresh) return {
					info: local,
					isFromCache: true
				};
				isSave = false;
			} else if (remote.lyric == local.lyric) isSave = false;
		}
		if (isSave) saveLyricInfo(musicInfo, remote);
		return {
			info: remote,
			isFromCache: false
		};
	}
	if (!isRefresh && local) return {
		info: local,
		isFromCache: true
	};
	throw new Error("get lyric info failed");
};
// ../../web-server/src/app/modules/music/index.ts
var getMusicUrl = async ({ musicInfo, quality, isRefresh = false }) => {
	if (musicInfo.isLocal) {
		const info = await getMusicUrl$2({
			musicInfo,
			isRefresh,
			quality
		});
		if (info) return info;
	}
	return getMusicUrl$1({
		musicInfo,
		isRefresh,
		quality
	});
};
var getMusicPic = async ({ musicInfo, isRefresh = false }) => {
	if (musicInfo.isLocal) {
		const info = await getMusicPicUrl$1({
			musicInfo,
			isRefresh
		});
		if (info) return info;
	}
	return await getMusicPicUrl({
		musicInfo,
		isRefresh
	});
};
var getLyricInfo = async ({ musicInfo, isRefresh = false }) => {
	if (musicInfo.isLocal) {
		const info = await getLyricInfo$2({
			musicInfo,
			isRefresh
		});
		if (info) return {
			...info,
			info: await buildLyricInfo(info.info)
		};
	}
	const info = await getLyricInfo$1({
		musicInfo,
		isRefresh
	});
	return {
		...info,
		info: await buildLyricInfo(info.info)
	};
};
// ../../web-server/src/app/modules/musicList/index.ts
var getListsCover = async (ids) => {
	return getListsCover$1(ids, getMusicPic);
};
var initMusicList = async () => {
	await initMusicList$1(workers.dbService, async () => {
		return getStore(require_nodejs.STORE_NAMES.LIST_SCROLL_POSITION).getAll();
	}, async (info) => {
		getStore(require_nodejs.STORE_NAMES.LIST_SCROLL_POSITION).override(info);
	});
	musicListEvent.on("list_data_overwrite", async () => {
		clearListCoverCache();
	});
	musicListEvent.on("listAction", async (action) => {
		switch (action.action) {
			case "list_data_overwrite":
				clearListCoverCache();
				break;
			case "list_music_overwrite":
				clearListCoverCache(action.data.listId);
				break;
			case "list_music_add":
				clearListCoverCache(action.data.id);
				break;
			case "list_music_remove":
				clearListCoverCache(action.data.listId);
				break;
			case "list_music_move":
				clearListCoverCache(action.data.fromId);
				clearListCoverCache(action.data.toId);
				break;
			case "list_music_update_position":
				clearListCoverCache(action.data.listId);
				break;
			case "list_music_clear": for (const id of action.data) clearListCoverCache(id);
		}
	});
	appEvent.on("inited", () => {
		runSyncUserListTask();
	});
};
// ../../web-server/src/app/renderer/winMain/rendererEvent/list.ts
var createExposeList = () => {
	return {
		async getAllUserLists(event) {
			return getAllUserLists();
		},
		async getListMusics(event, listId) {
			return getListMusics(listId);
		},
		async getListCover(event, listId) {
			return (await getListsCover([listId]))[listId];
		},
		async getMusicExistListIds(event, musicId) {
			return getMusicExistListIds(musicId);
		},
		async checkListExistMusic(event, listId, musicId) {
			return checkListExistMusic(listId, musicId);
		},
		async listAction(event, action) {
			return sendMusicListAction(action);
		},
		async getListScrollPosition(event) {
			return getListScrollInfo();
		},
		async saveListScrollPosition(event, id, position) {
			return saveListScrollPosition(id, position);
		},
		async addFolderMusics(event, listId, filePaths, onEnd) {
			return addFolderMusics(listId, filePaths, onEnd);
		},
		async cancelAddFolderMusics(event, taskId) {
			return cancelAddFolderMusics(taskId);
		},
		async syncUserList(event, id) {
			return syncUserList(id);
		},
		async parseMusicMetadata(event, listId, musicInfo) {
			return parseMusicMetadata(listId, musicInfo);
		},
		async sortListMusics(event, id, list, type) {
			return sortListMusics(id, list, type);
		}
	};
};
var createServerList = () => {
	const actions = { async listAction(action) {
		require_index.broadcast((socket) => {
			if (socket.winType != "main" || !socket.isInited) return;
			socket.remoteQueueList.listAction(action);
		});
	} };
	onMusicListAction(actions.listAction);
	return actions;
};
// ../../web-server/src/app/renderer/winMain/rendererEvent/music.ts
var createExposeMusic = () => {
	return {
		async getMusicUrl(event, info) {
			return getMusicUrl(info);
		},
		async getMusicUrlCount(event) {
			return workers.dbService.musicUrlCount();
		},
		async clearMusicUrl(event) {
			return workers.dbService.musicUrlClear();
		},
		async getMusicPic(event, info) {
			return getMusicPic(info);
		},
		async getMusicLyric(event, info) {
			return getLyricInfo(info);
		},
		async setMusicLyric(event, id, info) {
			return workers.dbService.editedLyricSave(id, info);
		},
		async removeMusicLyric(event, id) {
			return workers.dbService.editedLyricRemove([id]);
		},
		async getMusicLyricCount(event) {
			return workers.dbService.rawLyricCount();
		},
		async clearMusicLyric(event) {
			return workers.dbService.rawLyricClear();
		},
		async createLocalMusicInfos(event, paths) {
			if (paths.some((p) => !checkAllowPath(p))) throw new Error("One or more paths are not allowed");
			return workers.utilService.createLocalMusicInfos(paths, appState.machineId, true);
		}
	};
};
// ../../web-server/src/app/renderer/winMain/rendererEvent/player.ts
var createExposePlayer = () => {
	return {
		async getPlayInfo(event) {
			return getPlayInfo();
		},
		async playerEvent(event, pEvent) {
			switch (pEvent.action) {
				case "musicChanged":
					playerEvent.musicChanged(pEvent.data.index, pEvent.data.historyIndex, pEvent.data.lastTrackId);
					break;
				case "musicInfoUpdated":
					playerEvent.musicInfoUpdated(pEvent.data);
					break;
				case "progress":
					playerEvent.progress(pEvent.data);
					break;
				case "playbackRate":
					playerEvent.playbackRate(pEvent.data);
					break;
				case "status":
					playerEvent.status(pEvent.data);
					break;
				case "statusText":
					playerEvent.statusText(pEvent.data);
					break;
				case "lyricText":
					playerEvent.lyricText(pEvent.data);
					break;
				case "picUpdated":
					playerEvent.picUpdated(pEvent.data);
					break;
				case "lyricUpdated":
					playerEvent.lyricUpdated(pEvent.data);
					break;
				case "lyricOffsetUpdated":
					playerEvent.lyricOffsetUpdated(pEvent.data);
					break;
				case "playInfoUpdated": playerEvent.playInfoUpdated(pEvent.data);
			}
			playerEvent.playerEvent(pEvent);
		},
		async playListAction(event, action) {
			return playerEvent.playListAction(action);
		},
		async playHistoryListAction(event, action) {
			return playerEvent.playHistoryListAction(action);
		}
	};
};
var createServerPlayer = () => {
	const actions = {
		async playerAction(action) {
			require_index.broadcast((socket) => {
				if (socket.winType != "main" || !socket.isInited) return;
				socket.remoteQueuePlayer.playerAction(action);
			});
		},
		async playListAction(action) {
			require_index.broadcast((socket) => {
				if (socket.winType != "main" || !socket.isInited) return;
				socket.remoteQueuePlayer.playListAction(action);
			});
		},
		async playHistoryListAction(action) {
			require_index.broadcast((socket) => {
				if (socket.winType != "main" || !socket.isInited) return;
				socket.remoteQueuePlayer.playHistoryListAction(action);
			});
		}
	};
	onPlayListAction(actions.playListAction);
	onPlayHistoryListAction(actions.playHistoryListAction);
	return actions;
};
// ../../web-server/src/app/renderer/winMain/rendererEvent/resource.ts
var createExposeResource = () => {
	return {
		async tipSearch(event, info) {
			return tipSearch(info);
		},
		async hotSearch(event, info) {
			return hotSearch(info);
		},
		async musicSearch(event, info) {
			return musicSearch(info);
		},
		async musicPicSearch(event, info) {
			return musicPicSearch(info);
		},
		async lyricSearch(event, info) {
			return lyricSearch(info);
		},
		async lyricDetail(event, info) {
			return getLyric(info);
		},
		async songlistSearch(event, info) {
			return songlistSearch(info);
		},
		async songlistSorts(event, info) {
			return songlistSorts(info);
		},
		async songlistTags(event, info) {
			return songlistTags(info);
		},
		async songlist(event, info) {
			return songlist(info);
		},
		async songlistDetail(event, info) {
			return songlistDetail(info);
		},
		async topSongs(event, info) {
			return topSongs(info);
		},
		async topSongsDate(event, info) {
			return topSongsDate(info);
		},
		async topSongsDetail(event, info) {
			return topSongsDetail(info);
		},
		async findMusic(event, info) {
			return findMusic(info);
		},
		async musicComment(event, info) {
			return musicComment(info);
		}
	};
};
// ../../web-server/src/app/renderer/winMain/rendererEvent/soundEffect.ts
var createExposeSoundEffect = () => {
	return {
		async getUserSoundEffectEQPresetList(event) {
			return getStore(require_nodejs.STORE_NAMES.SOUND_EFFECT).get("eqPreset") ?? [];
		},
		async saveUserSoundEffectEQPresetList(event, list) {
			getStore(require_nodejs.STORE_NAMES.SOUND_EFFECT).set("eqPreset", list);
		},
		async getUserSoundEffectConvolutionPresetList(event) {
			return getStore(require_nodejs.STORE_NAMES.SOUND_EFFECT).get("convolutionPreset") ?? [];
		},
		async saveUserSoundEffectConvolutionPresetList(event, list) {
			getStore(require_nodejs.STORE_NAMES.SOUND_EFFECT).set("convolutionPreset", list);
		}
	};
};
// ../app/modules/sync/shared/dislike/shared.ts
var filterRules = (rules) => {
	const list = [];
	for (const item of rules.split("\n")) {
		if (!item) continue;
		let [name, singer] = item.split(require_nodejs.SPLIT_CHAR.DISLIKE_NAME);
		if (name) {
			name = name.replaceAll(require_nodejs.SPLIT_CHAR.DISLIKE_NAME, require_nodejs.SPLIT_CHAR.DISLIKE_NAME_ALIAS).toLocaleLowerCase().trim();
			if (singer) {
				singer = singer.replaceAll(require_nodejs.SPLIT_CHAR.DISLIKE_NAME, require_nodejs.SPLIT_CHAR.DISLIKE_NAME_ALIAS).toLocaleLowerCase().trim();
				list.push(`${name}${require_nodejs.SPLIT_CHAR.DISLIKE_NAME}${singer}`);
			} else list.push(name);
		} else if (singer) {
			singer = singer.replaceAll(require_nodejs.SPLIT_CHAR.DISLIKE_NAME, require_nodejs.SPLIT_CHAR.DISLIKE_NAME_ALIAS).toLocaleLowerCase().trim();
			list.push(`${require_nodejs.SPLIT_CHAR.DISLIKE_NAME}${singer}`);
		}
	}
	return new Set(list);
};
// ../app/modules/sync/shared/dislike/merge.ts
var mergeList = (sourceListData, targetListData) => {
	return Array.from(filterRules(`${sourceListData}\n${targetListData}`)).join("\n");
};
var handleMergeListData = async (remoteListData, getListMergeMode, getLocalListData) => {
	const mode = await new Promise((resolve, reject) => {
		getListMergeMode().then(resolve).catch(reject).finally(() => {
			clearTimeout(timeout);
		});
		let timeout = setTimeout(() => reject(/* @__PURE__ */ new Error("getListMergeMode timeout")), 12e4);
	});
	if (mode == "cancel") throw new Error(require_nodejs.CANCELED_ERROR_MSG);
	let listData;
	let requiredUpdateLocalListData = true;
	let requiredUpdateRemoteListData = true;
	switch (mode) {
		case "merge_local_remote":
			listData = mergeList(await getLocalListData(), remoteListData);
			break;
		case "merge_remote_local":
			listData = mergeList(remoteListData, await getLocalListData());
			break;
		case "overwrite_local_remote":
			listData = await getLocalListData();
			requiredUpdateLocalListData = false;
			break;
		case "overwrite_remote_local":
			listData = remoteListData;
			requiredUpdateRemoteListData = false;
			break;
		default: throw new Error(require_nodejs.CANCELED_ERROR_MSG);
	}
	return [
		listData,
		requiredUpdateLocalListData,
		requiredUpdateRemoteListData
	];
};
var checkListDataEmpty = (listData) => {
	return !listData.length;
};
var mergeFullData = async (localListData, remoteListData, getListMergeMode, getLocalListData) => {
	if (checkListDataEmpty(localListData)) {
		if (checkListDataEmpty(remoteListData)) return [
			localListData,
			false,
			false
		];
		return [
			remoteListData,
			true,
			false
		];
	}
	if (checkListDataEmpty(remoteListData)) return [
		localListData,
		false,
		true
	];
	return handleMergeListData(remoteListData, getListMergeMode, getLocalListData);
};
// ../app/modules/sync/shared/dislike/mergeFromSnapshot.ts
var mergeFullDataFromSnapshot$1 = (localListData, latestListData, snapshotListData) => {
	const removedRules = /* @__PURE__ */ new Set();
	const localRules = filterRules(localListData);
	const latestRules = filterRules(latestListData);
	if (snapshotListData) {
		const snapshotRules = filterRules(snapshotListData);
		for (const m of snapshotRules.values()) if (!localRules.has(m) || !latestRules.has(m)) removedRules.add(m);
	}
	return Array.from(new Set(Array.from([...localRules, ...latestRules]).filter((rule) => {
		return !removedRules.has(rule);
	}))).join("\n");
};
// ../app/modules/sync/shared/dislike/snapshotDataManage.ts
var SnapshotDataManage$1 = class SnapshotDataManage$1 {
	options;
	snapshotInfo = {
		version: 1,
		latest: "",
		clients: {}
	};
	snapshotList = [];
	static MAX_SNAPSHOT_NUM = 30;
	inited = false;
	constructor(options) {
		this.options = options;
	}
	init = async (snapshotInfo) => {
		if (this.inited) return;
		const [_snapshotInfo, snapshotList] = await Promise.all([snapshotInfo ? Promise.resolve(snapshotInfo) : this.options.getSnapshotInfo(), this.options.getSnapshotList()]);
		if (_snapshotInfo) this.snapshotInfo = _snapshotInfo;
		if (snapshotList) this.snapshotList = snapshotList;
		this.inited = true;
	};
	clearOldSnapshot = async () => {
		await this.init();
		if (this.snapshotList.length <= SnapshotDataManage$1.MAX_SNAPSHOT_NUM) return false;
		const excludedSet = /* @__PURE__ */ new Set();
		for (const client of Object.values(this.snapshotInfo.clients)) excludedSet.add(client.snapshotKey);
		const removedKeys = [];
		for (let i = this.snapshotList.length - 1; i > SnapshotDataManage$1.MAX_SNAPSHOT_NUM - 1; i--) {
			const key = this.snapshotList[i];
			if (!excludedSet.has(key)) {
				removedKeys.push(key);
				this.snapshotList.splice(i, 1);
			}
		}
		if (!removedKeys.length) return false;
		await this.options.saveSnapshotList(this.snapshotList);
		for (const key of removedKeys) await this.options.removeSnapshot(key);
		return true;
	};
	saveSnapshotData = async (deviceId, snapshotData) => {
		await this.init();
		const md5 = require_nodejs.toMD5(snapshotData);
		this.snapshotInfo.latest = md5;
		this.snapshotInfo.clients[deviceId] = {
			snapshotKey: md5,
			lastSyncTime: Date.now()
		};
		const idx = this.snapshotList.indexOf(md5);
		if (idx == -1) await this.options.saveSnapshotData(md5, snapshotData);
		else this.snapshotList.splice(idx, 1);
		await this.options.saveSnapshotInfo(this.snapshotInfo);
		this.snapshotList.unshift(md5);
		if (!await this.clearOldSnapshot()) await this.options.saveSnapshotList(this.snapshotList);
	};
};
// ../app/modules/sync/shared/dislike/index.ts
var runSync$2 = async (options, getListMergeMode) => {
	const snapshotInfo = await options.getSnapshotInfo();
	if (snapshotInfo === null || snapshotInfo === void 0 ? void 0 : snapshotInfo.latest) {
		const deviceId = getDeviceId();
		const client = snapshotInfo.clients[deviceId];
		if (client === null || client === void 0 ? void 0 : client.snapshotKey) {
			const localKey = await workers.dbService.getDislikeRulesMD5();
			console.log("dkeys", localKey, snapshotInfo.latest, client.snapshotKey);
			if (localKey === snapshotInfo.latest) {
				if (localKey === client.snapshotKey) return;
				client.snapshotKey = localKey;
				client.lastSyncTime = Date.now();
				await options.saveSnapshotInfo(snapshotInfo);
				const snapshotDataManage = new SnapshotDataManage$1(options);
				await snapshotDataManage.init(snapshotInfo);
				await snapshotDataManage.clearOldSnapshot();
				return;
			}
			if (localKey === client.snapshotKey) {
				const latestSnapshotData = await options.getSnapshotData(snapshotInfo.latest);
				if (latestSnapshotData == null) throw new Error("Latest snapshot data not found");
				await options.overwriteLocalList(latestSnapshotData);
				const snapshotDataManage = new SnapshotDataManage$1(options);
				await snapshotDataManage.init(snapshotInfo);
				await snapshotDataManage.saveSnapshotData(deviceId, latestSnapshotData);
				return;
			}
			const [latestData, snapshotData, localListData] = snapshotInfo.latest == client.snapshotKey ? await Promise.all([options.getSnapshotData(snapshotInfo.latest), workers.dbService.getDislikeRules()]).then(([latestData, localListData]) => [
				latestData,
				latestData,
				localListData
			]) : await Promise.all([
				options.getSnapshotData(snapshotInfo.latest),
				options.getSnapshotData(client.snapshotKey),
				workers.dbService.getDislikeRules()
			]);
			if (latestData == null || snapshotData == null) throw new Error("Snapshot data not found");
			const newData = mergeFullDataFromSnapshot$1(localListData, latestData, snapshotData);
			await options.overwriteLocalList(newData);
			const snapshotDataManage = new SnapshotDataManage$1(options);
			await snapshotDataManage.init(snapshotInfo);
			await snapshotDataManage.saveSnapshotData(deviceId, newData);
			return;
		}
		if (getListMergeMode) {
			const [latestData, localListData] = await Promise.all([options.getSnapshotData(snapshotInfo.latest), workers.dbService.getDislikeRules()]);
			if (latestData == null) throw new Error("Snapshot data not found");
			let [mergedList, requiredUpdateLocalListData] = await mergeFullData(localListData, latestData, getListMergeMode, async () => workers.dbService.getDislikeRules());
			if (requiredUpdateLocalListData) await options.overwriteLocalList(mergedList);
			const snapshotDataManage = new SnapshotDataManage$1(options);
			await snapshotDataManage.init(snapshotInfo);
			await snapshotDataManage.saveSnapshotData(deviceId, mergedList);
			return;
		}
		throw new Error("Local list data is different from the latest snapshot data, but no merge mode is provided");
	}
	const localListData = await workers.dbService.getDislikeRules();
	const snapshotDataManage = new SnapshotDataManage$1(options);
	await snapshotDataManage.init(snapshotInfo);
	await snapshotDataManage.saveSnapshotData(getDeviceId(), localListData);
};
// ../app/modules/sync/webdav/event.ts
var Event$3 = class extends require_Event.Event {
	emitEvent(eventName, ...args) {
		this.emit(eventName, ...args);
	}
	statusChanged(state) {
		this.emit("statusChanged", state);
	}
};
var syncWebDAVEvent = new Event$3();
// ../app/modules/sync/webdav/state.ts
var state = {
	cancelTask: void 0,
	status: "idle",
	error: void 0,
	nextSyncTime: 0
};
// ../app/modules/sync/webdav/shared.ts
var CONSTANTS = {
	listDirectoryName: "list",
	dislikeDirectoryName: "dislike",
	snapshotDirectoryName: "snapshots",
	snapshotListFileName: "snapshot-list",
	snapshotInfoFileName: "snapshot-info",
	lockFilePrefix: "lock-"
};
var sendSyncWebDAVStatus = () => {
	var _state$error;
	syncWebDAVEvent.statusChanged({
		status: state.status,
		error: (_state$error = state.error) === null || _state$error === void 0 ? void 0 : _state$error.message,
		nextSyncTime: state.nextSyncTime
	});
};
// ../app/modules/sync/webdav/webdav.ts
var WebDAV = class {
	webDAVClient;
	lockFileName = null;
	path;
	constructor(options) {
		this.path = options.path;
		this.webDAVClient = new require_webdav_client.WebDAVClient({
			baseUrl: options.url,
			username: options.username,
			password: options.password,
			onError(err) {
				require_index.logs.WebdavSync.logcat.error(err);
			},
			async onDebugLog(logMessage) {
				if (getSettings()["sync.webdav.debugEnable"]) require_index.logs.WebdavSync.logcat.debug(logMessage);
			}
		});
	}
	getWebDAVClient() {
		return this.webDAVClient;
	}
	async checkConnection() {
		try {
			await this.webDAVClient.ls();
			return null;
		} catch (err) {
			require_index.logs.WebdavSync.logcat.error(err);
			return err;
		}
	}
	async checkCurrentLock() {
		return !!(await this.ls()).find((f) => f.name === this.lockFileName);
	}
	async checkLocked() {
		let file = (await this.ls()).find((f) => f.name.startsWith(CONSTANTS.lockFilePrefix));
		if (!file) return false;
		const time = parseInt(file.name.replace(CONSTANTS.lockFilePrefix, ""));
		if (isNaN(time)) return false;
		if (Date.now() - time > 12e4) {
			this.rm(file.name);
			return false;
		}
		return true;
	}
	async handleLock() {
		const now = Date.now();
		const lockFileName = `${CONSTANTS.lockFilePrefix}${now}-${require_nodejs.generateId()}`;
		await this.put(lockFileName, "");
		const files = await this.ls();
		for (const file of files) if (file.name.startsWith(CONSTANTS.lockFilePrefix) && file.name !== lockFileName) {
			const time = parseInt(file.name.replace(CONSTANTS.lockFilePrefix, ""));
			if (isNaN(time)) continue;
			if (now > time) {
				await this.rm(lockFileName);
				return false;
			}
		}
		this.lockFileName = lockFileName;
		return true;
	}
	lock(onEnd) {
		let cancelled = false;
		let timer = null;
		const lock = async () => {
			try {
				const locked = await this.checkLocked();
				if (cancelled) {
					onEnd(false);
					return;
				}
				if (!locked) {
					const ownLocked = await this.handleLock();
					if (cancelled) {
						if (ownLocked) await this.unlock().catch(() => {});
						onEnd(false);
						return;
					}
					if (ownLocked) {
						onEnd(true);
						return;
					}
				}
			} catch (err) {
				if (cancelled) {
					onEnd(false);
					return;
				}
				require_index.logs.WebdavSync.logcat.error(err);
				onEnd(false, err);
				return;
			}
			require_index.logs.WebdavSync.logcat.info("Other locks detected, retrying in 2 seconds...");
			timer = setTimeout(() => {
				timer = null;
				lock();
			}, 2e3);
		};
		lock();
		return () => {
			cancelled = true;
			if (timer) {
				clearTimeout(timer);
				onEnd(false);
			}
		};
	}
	async unlock() {
		let files = await this.ls();
		files = files.filter((f) => f.name.startsWith(CONSTANTS.lockFilePrefix));
		if (files.length) {
			for (const file of files) if (file.name === this.lockFileName) {
				await this.rm(file.name);
				break;
			}
		}
	}
	async put(path, data) {
		return this.webDAVClient.putData(`${this.path}/${path}`, data);
	}
	async rm(path) {
		return this.webDAVClient.rm(`${this.path}/${path}`);
	}
	async get(path) {
		return this.webDAVClient.get(`${this.path}/${path}`);
	}
	async ls(path) {
		return this.webDAVClient.ls(path ? `${this.path}/${path}` : this.path);
	}
	async mkdir(path) {
		return this.webDAVClient.mkdir(`${this.path}/${path}`);
	}
};
// ../app/modules/sync/webdav/modules/shared.ts
var COMPRESS_THRESHOLD = 1024;
var gzip = async (data) => {
	return new Promise((resolve, reject) => {
		node_zlib.default.gzip(data, (err, buf) => {
			if (err) {
				reject(new Error(err.message, { cause: err }));
				return;
			}
			resolve(buf);
		});
	});
};
var unGzip = async (data) => {
	return new Promise((resolve, reject) => {
		node_zlib.default.gunzip(Buffer.from(data, "base64"), (err, buf) => {
			if (err) {
				reject(new Error(err.message, { cause: err }));
				return;
			}
			resolve(buf.toString());
		});
	});
};
var encodeData = async (data) => {
	const originalSize = Buffer.byteLength(data, "utf8");
	if (originalSize <= COMPRESS_THRESHOLD) return data;
	const compressed = await gzip(data);
	if (compressed.length >= originalSize) return data;
	return `cg_${compressed.toString("base64")}`;
};
var decodeData = async (data) => {
	return data.startsWith("cg_") ? unGzip(data.replace("cg_", "")) : data;
};
// ../app/modules/sync/webdav/modules/dislike.ts
var parseFile$1 = async (data) => {
	if (!data) return null;
	return JSON.parse(await decodeData(data));
};
var buildFile$1 = async (data) => {
	return encodeData(JSON.stringify(data));
};
var checkDirectoryExists$1 = async (webDAV) => {
	const checkDirs = [CONSTANTS.dislikeDirectoryName, `${CONSTANTS.dislikeDirectoryName}/${CONSTANTS.snapshotDirectoryName}`];
	for (const dir of checkDirs) try {
		await webDAV.ls(dir);
	} catch (error) {
		if (!require_webdav_client.is404Error(error)) throw error;
		await webDAV.mkdir(dir);
	}
};
var runSyncDislike = async (webDAV, onListMergeMode) => {
	await runSync$2({
		async getSnapshotInfo() {
			let snapshotInfoFile;
			try {
				snapshotInfoFile = (await webDAV.get(`${CONSTANTS.dislikeDirectoryName}/${CONSTANTS.snapshotInfoFileName}`)).toString();
			} catch (error) {
				if (!require_webdav_client.is404Error(error)) throw error;
				await checkDirectoryExists$1(webDAV);
			}
			return parseFile$1(snapshotInfoFile);
		},
		async saveSnapshotInfo(snapshotInfo) {
			const snapshotInfoFile = await buildFile$1(snapshotInfo);
			await webDAV.put(`${CONSTANTS.dislikeDirectoryName}/${CONSTANTS.snapshotInfoFileName}`, snapshotInfoFile);
		},
		async getSnapshotList() {
			let file;
			try {
				file = (await webDAV.get(`${CONSTANTS.dislikeDirectoryName}/${CONSTANTS.snapshotListFileName}`)).toString();
			} catch (error) {
				if (!require_webdav_client.is404Error(error)) throw error;
			}
			return await parseFile$1(file) ?? [];
		},
		async saveSnapshotList(snapshotList) {
			const snapshotListFile = await buildFile$1(snapshotList);
			await webDAV.put(`${CONSTANTS.dislikeDirectoryName}/${CONSTANTS.snapshotListFileName}`, snapshotListFile);
		},
		async getSnapshotData(key) {
			let file;
			try {
				file = (await webDAV.get(`${CONSTANTS.dislikeDirectoryName}/${CONSTANTS.snapshotDirectoryName}/${key}`)).toString();
			} catch (error) {
				if (!require_webdav_client.is404Error(error)) throw error;
			}
			return file == null ? null : decodeData(file);
		},
		async removeSnapshot(key) {
			await webDAV.rm(`${CONSTANTS.dislikeDirectoryName}/${CONSTANTS.snapshotDirectoryName}/${key}`).catch((error) => {
				if (!require_webdav_client.is404Error(error)) throw error;
			});
		},
		async saveSnapshotData(key, data) {
			const snapshotDataFile = await encodeData(data);
			await webDAV.put(`${CONSTANTS.dislikeDirectoryName}/${CONSTANTS.snapshotDirectoryName}/${key}`, snapshotDataFile);
		},
		async overwriteLocalList(data) {
			await sendDislikeAction({
				action: "dislike_data_overwrite",
				data
			});
		}
	}, onListMergeMode);
};
// ../app/modules/sync/shared/list/mergeFromSnapshot.ts
var mergeMusicList = (localList, latestList, snapshotList, addMusicLocationType) => {
	const removedListIds = /* @__PURE__ */ new Set();
	const localListItemIds = /* @__PURE__ */ new Set();
	const latestListItemIds = /* @__PURE__ */ new Set();
	for (const m of localList) localListItemIds.add(m.id);
	for (const m of latestList) latestListItemIds.add(m.id);
	if (snapshotList) {
		for (const m of snapshotList) if (!localListItemIds.has(m.id) || !latestListItemIds.has(m.id)) removedListIds.add(m.id);
	}
	const map = /* @__PURE__ */ new Map();
	const ids = [];
	const deviceId = getDeviceId();
	for (const item of localList) {
		if (removedListIds.has(item.id)) continue;
		ids.push(item.id);
		map.set(item.id, item);
	}
	switch (addMusicLocationType) {
		case "top":
			for (let i = latestList.length - 1; i > -1; i--) {
				const item = latestList[i];
				if (removedListIds.has(item.id)) continue;
				const targetItem = map.get(item.id);
				if (targetItem) {
					if (item.meta.updateTime >= targetItem.meta.updateTime) map.set(item.id, item);
					else if (item.isLocal) {
						if (targetItem.meta.deviceId != item.meta.deviceId && targetItem.meta.deviceId != deviceId) map.set(item.id, item);
					}
				} else {
					ids.unshift(item.id);
					map.set(item.id, item);
				}
			}
			break;
		default: for (const item of latestList) {
			if (removedListIds.has(item.id)) continue;
			const targetItem = map.get(item.id);
			if (targetItem) {
				if (item.meta.updateTime >= targetItem.meta.updateTime) map.set(item.id, item);
				else if (item.isLocal) {
					if (targetItem.meta.deviceId != item.meta.deviceId && targetItem.meta.deviceId != deviceId) map.set(item.id, item);
				}
			} else {
				ids.push(item.id);
				map.set(item.id, item);
			}
		}
	}
	return ids.map((id) => map.get(id));
};
var mergeUserList = (localList, latestList, snapshotList, addMusicLocationType) => {
	let list;
	if (localList.type === "default" || localList.type === "general") list = mergeMusicList(localList.list, latestList.list, (snapshotList === null || snapshotList === void 0 ? void 0 : snapshotList.list) ?? null, addMusicLocationType);
	else {
		const localListTime = localList.meta.syncTime || 0;
		const latestListTime = "syncTime" in latestList.meta ? latestList.meta.syncTime : 0;
		const snapshotListTime = snapshotList && "syncTime" in snapshotList.meta ? snapshotList.meta.syncTime : 0;
		const latestListTimeMax = Math.max(localListTime, latestListTime, snapshotListTime);
		localList.meta.syncTime = latestListTimeMax;
		if ("syncTime" in latestList.meta) latestList.meta.syncTime = latestListTimeMax;
		list = (latestListTimeMax === localListTime ? localList : latestListTimeMax === latestListTime ? latestList : snapshotList ?? localList).list;
	}
	const selectedList = localList.meta.updateTime > latestList.meta.updateTime ? localList : latestList;
	const snapshotPlayCount = (snapshotList === null || snapshotList === void 0 ? void 0 : snapshotList.meta.playCount) || 0;
	let playCount;
	if (snapshotPlayCount) {
		playCount = localList.meta.playCount - snapshotPlayCount;
		if (playCount < 0) playCount = latestList.meta.playCount - snapshotPlayCount + localList.meta.playCount;
		else playCount += latestList.meta.playCount;
	} else playCount = localList.meta.playCount + latestList.meta.playCount;
	const newInfo = {
		...selectedList,
		meta: {
			...selectedList.meta,
			playCount
		},
		list
	};
	newInfo.meta.songCount = list.length;
	return newInfo;
};
var createUserListDataObj = (listData) => {
	const userListDataObj = /* @__PURE__ */ new Map();
	if (listData) for (const list of listData.userList) userListDataObj.set(list.id, list);
	return userListDataObj;
};
var mergeFullDataFromSnapshot = (localListData, latestListData, snapshotListData, addMusicLocationType) => {
	const newListData = {
		defaultList: mergeUserList(localListData.defaultList, latestListData.defaultList, (snapshotListData === null || snapshotListData === void 0 ? void 0 : snapshotListData.defaultList) ?? null, addMusicLocationType),
		loveList: mergeUserList(localListData.loveList, latestListData.loveList, (snapshotListData === null || snapshotListData === void 0 ? void 0 : snapshotListData.loveList) ?? null, addMusicLocationType),
		userList: []
	};
	const localUserListData = createUserListDataObj(localListData);
	const latestUserListData = createUserListDataObj(latestListData);
	const snapshotUserListData = createUserListDataObj(snapshotListData);
	const removedListIds = /* @__PURE__ */ new Set();
	const localUserListIds = /* @__PURE__ */ new Set();
	const remoteUserListIds = /* @__PURE__ */ new Set();
	for (const l of localListData.userList) localUserListIds.add(l.id);
	for (const l of latestListData.userList) remoteUserListIds.add(l.id);
	if (snapshotListData) {
		for (const l of snapshotListData.userList) if (!localUserListIds.has(l.id) || !remoteUserListIds.has(l.id)) removedListIds.add(l.id);
	}
	let newUserList = [];
	for (const list of latestListData.userList) {
		if (removedListIds.has(list.id)) continue;
		const localList = localUserListData.get(list.id);
		newUserList.push(localList ? mergeUserList(localList, list, snapshotUserListData.get(list.id), addMusicLocationType) : { ...list });
	}
	localListData.userList.forEach((list, index) => {
		if (removedListIds.has(list.id)) return;
		const localListUpdateTime = list.meta.posTime || 0;
		if (latestUserListData.has(list.id)) {
			if ((latestUserListData.get(list.id).meta.posTime || 0) >= localListUpdateTime) return;
			const [newList] = newUserList.splice(newUserList.findIndex((l) => l.id == list.id), 1);
			newList.meta.posTime = localListUpdateTime;
			newUserList.splice(index, 0, newList);
		} else if (localListUpdateTime) newUserList.splice(index, 0, { ...list });
		else newUserList.push({ ...list });
	});
	newListData.userList = newUserList;
	return newListData;
};
// ../app/modules/sync/shared/list/snapshotDataManage.ts
var SnapshotDataManage = class SnapshotDataManage {
	options;
	snapshotInfo = {
		version: 1,
		latest: "",
		clients: {}
	};
	snapshotList = [];
	static MAX_SNAPSHOT_NUM = 30;
	inited = false;
	constructor(options) {
		this.options = options;
	}
	init = async (snapshotInfo) => {
		if (this.inited) return;
		const [_snapshotInfo, snapshotList] = await Promise.all([snapshotInfo ? Promise.resolve(snapshotInfo) : this.options.getSnapshotInfo(), this.options.getSnapshotList()]);
		if (_snapshotInfo) this.snapshotInfo = _snapshotInfo;
		if (snapshotList) this.snapshotList = snapshotList;
		this.inited = true;
	};
	clearOldSnapshot = async () => {
		await this.init();
		if (this.snapshotList.length <= SnapshotDataManage.MAX_SNAPSHOT_NUM) return false;
		const excludedSet = /* @__PURE__ */ new Set();
		for (const client of Object.values(this.snapshotInfo.clients)) excludedSet.add(client.snapshotKey);
		const removedKeys = [];
		for (let i = this.snapshotList.length - 1; i > SnapshotDataManage.MAX_SNAPSHOT_NUM - 1; i--) {
			const key = this.snapshotList[i];
			if (!excludedSet.has(key)) {
				removedKeys.push(key);
				this.snapshotList.splice(i, 1);
			}
		}
		if (!removedKeys.length) return false;
		await this.options.saveSnapshotList(this.snapshotList);
		for (const key of removedKeys) await this.options.removeSnapshot(key);
		return true;
	};
	saveSnapshotData = async (deviceId, snapshotData) => {
		await this.init();
		const md5 = require_tools.getListDataMD5(snapshotData);
		this.snapshotInfo.latest = md5;
		this.snapshotInfo.clients[deviceId] = {
			snapshotKey: md5,
			lastSyncTime: Date.now()
		};
		const idx = this.snapshotList.indexOf(md5);
		if (idx == -1) await this.options.saveSnapshotData(md5, snapshotData);
		else this.snapshotList.splice(idx, 1);
		await this.options.saveSnapshotInfo(this.snapshotInfo);
		this.snapshotList.unshift(md5);
		if (!await this.clearOldSnapshot()) await this.options.saveSnapshotList(this.snapshotList);
	};
};
// ../app/modules/sync/shared/list/index.ts
var runSync$1 = async (options, getListMergeMode) => {
	const snapshotInfo = await options.getSnapshotInfo();
	if (snapshotInfo === null || snapshotInfo === void 0 ? void 0 : snapshotInfo.latest) {
		const deviceId = getDeviceId();
		const client = snapshotInfo.clients[deviceId];
		if (client === null || client === void 0 ? void 0 : client.snapshotKey) {
			const localKey = await workers.dbService.getAllListDataMD5();
			console.log("keys", localKey, snapshotInfo.latest, client.snapshotKey);
			if (localKey === snapshotInfo.latest) {
				if (localKey === client.snapshotKey) return;
				client.snapshotKey = localKey;
				client.lastSyncTime = Date.now();
				await options.saveSnapshotInfo(snapshotInfo);
				const snapshotDataManage = new SnapshotDataManage(options);
				await snapshotDataManage.init(snapshotInfo);
				await snapshotDataManage.clearOldSnapshot();
				return;
			}
			if (localKey === client.snapshotKey) {
				const latestSnapshotData = await options.getSnapshotData(snapshotInfo.latest);
				if (!latestSnapshotData) throw new Error("Latest snapshot data not found");
				await options.overwriteLocalList(latestSnapshotData);
				const snapshotDataManage = new SnapshotDataManage(options);
				await snapshotDataManage.init(snapshotInfo);
				await snapshotDataManage.saveSnapshotData(deviceId, latestSnapshotData);
				return;
			}
			const [latestData, snapshotData, localListData] = snapshotInfo.latest == client.snapshotKey ? await Promise.all([options.getSnapshotData(snapshotInfo.latest), workers.dbService.getAllListData()]).then(([latestData, localListData]) => [
				latestData,
				latestData,
				localListData
			]) : await Promise.all([
				options.getSnapshotData(snapshotInfo.latest),
				options.getSnapshotData(client.snapshotKey),
				workers.dbService.getAllListData()
			]);
			if (!latestData || !snapshotData) throw new Error("Snapshot data not found");
			const newData = mergeFullDataFromSnapshot(localListData, latestData, snapshotData, getSettings()["list.addMusicLocationType"]);
			await options.overwriteLocalList(newData);
			const localKey2 = await workers.dbService.getAllListDataMD5();
			const md5 = require_tools.getListDataMD5(snapshotData);
			console.log(localKey, localKey2, md5);
			const snapshotDataManage = new SnapshotDataManage(options);
			await snapshotDataManage.init(snapshotInfo);
			await snapshotDataManage.saveSnapshotData(deviceId, newData);
			return;
		}
		if (getListMergeMode) {
			const [latestData, localListData] = await Promise.all([options.getSnapshotData(snapshotInfo.latest), workers.dbService.getAllListData()]);
			if (!latestData) throw new Error("Snapshot data not found");
			let [mergedList, requiredUpdateLocalListData] = await mergeFullData$1(localListData, latestData, getSettings()["list.addMusicLocationType"], getListMergeMode, async () => workers.dbService.getAllListData());
			mergedList = require_nodejs.buildListDataFull(mergedList);
			if (requiredUpdateLocalListData) await options.overwriteLocalList(mergedList);
			const snapshotDataManage = new SnapshotDataManage(options);
			await snapshotDataManage.init(snapshotInfo);
			await snapshotDataManage.saveSnapshotData(deviceId, mergedList);
			return;
		}
		throw new Error("Local list data is different from the latest snapshot data, but no merge mode is provided");
	}
	const localListData = await workers.dbService.getAllListData();
	const snapshotDataManage = new SnapshotDataManage(options);
	await snapshotDataManage.init(snapshotInfo);
	await snapshotDataManage.saveSnapshotData(getDeviceId(), localListData);
};
// ../app/modules/sync/webdav/modules/list.ts
var parseFile = async (data) => {
	if (!data) return null;
	return JSON.parse(await decodeData(data));
};
var buildFile = async (data) => {
	return encodeData(JSON.stringify(data));
};
var checkDirectoryExists = async (webDAV) => {
	const checkDirs = [CONSTANTS.listDirectoryName, `${CONSTANTS.listDirectoryName}/${CONSTANTS.snapshotDirectoryName}`];
	for (const dir of checkDirs) try {
		await webDAV.ls(dir);
	} catch (error) {
		if (!require_webdav_client.is404Error(error)) throw error;
		await webDAV.mkdir(dir);
	}
};
var runSyncList = async (webDAV, getListMergeMode) => {
	await runSync$1({
		async getSnapshotInfo() {
			let snapshotInfoFile;
			try {
				snapshotInfoFile = (await webDAV.get(`${CONSTANTS.listDirectoryName}/${CONSTANTS.snapshotInfoFileName}`)).toString();
			} catch (error) {
				if (!require_webdav_client.is404Error(error)) throw error;
				await checkDirectoryExists(webDAV);
			}
			return parseFile(snapshotInfoFile);
		},
		async saveSnapshotInfo(snapshotInfo) {
			const snapshotInfoFile = await buildFile(snapshotInfo);
			await webDAV.put(`${CONSTANTS.listDirectoryName}/${CONSTANTS.snapshotInfoFileName}`, snapshotInfoFile);
		},
		async getSnapshotList() {
			let file;
			try {
				file = (await webDAV.get(`${CONSTANTS.listDirectoryName}/${CONSTANTS.snapshotListFileName}`)).toString();
			} catch (error) {
				if (!require_webdav_client.is404Error(error)) throw error;
			}
			return await parseFile(file) ?? [];
		},
		async saveSnapshotList(snapshotList) {
			const snapshotListFile = await buildFile(snapshotList);
			await webDAV.put(`${CONSTANTS.listDirectoryName}/${CONSTANTS.snapshotListFileName}`, snapshotListFile);
		},
		async getSnapshotData(key) {
			let file;
			try {
				file = (await webDAV.get(`${CONSTANTS.listDirectoryName}/${CONSTANTS.snapshotDirectoryName}/${key}`)).toString();
			} catch (error) {
				if (!require_webdav_client.is404Error(error)) throw error;
			}
			return file == null ? null : parseFile(file);
		},
		async removeSnapshot(key) {
			await webDAV.rm(`${CONSTANTS.listDirectoryName}/${CONSTANTS.snapshotDirectoryName}/${key}`).catch((error) => {
				if (!require_webdav_client.is404Error(error)) throw error;
			});
		},
		async saveSnapshotData(key, data) {
			const snapshotDataFile = await buildFile(data);
			await webDAV.put(`${CONSTANTS.listDirectoryName}/${CONSTANTS.snapshotDirectoryName}/${key}`, snapshotDataFile);
		},
		async overwriteLocalList(data) {
			await sendMusicListAction({
				action: "list_data_overwrite",
				data
			});
		}
	}, getListMergeMode);
};
// ../app/modules/sync/webdav/modules/index.ts
var wrapMergeMode = (fn, webDAV) => {
	if (!fn) return void 0;
	return (async () => {
		const mode = await fn();
		if (mode !== "cancel") {
			if (!await webDAV.checkCurrentLock()) throw new Error("Lock file is missing, sync cancelled");
		}
		return mode;
	});
};
var runSync = (webDAV, options) => {
	const settings = getSettings();
	const syncTasks = [];
	if (settings["sync.webdav.syncEnable.list"]) syncTasks.push(async () => runSyncList(webDAV, wrapMergeMode(options.getListMergeMode, webDAV)));
	if (settings["sync.webdav.syncEnable.dislike"]) syncTasks.push(async () => runSyncDislike(webDAV, wrapMergeMode(options.getDislikeMergeMode, webDAV)));
	if (!syncTasks.length) {
		options.onEnd();
		return;
	}
	let cancelled = false;
	const cancel = () => {
		cancelled = true;
	};
	const runNextTask = async (index) => {
		if (index >= syncTasks.length || cancelled) {
			options.onEnd(cancelled ? /* @__PURE__ */ new Error("cancel") : void 0);
			return;
		}
		try {
			await syncTasks[index](webDAV);
			runNextTask(index + 1);
		} catch (error) {
			require_index.logs.WebdavSync.logcat.error("Sync task error:", error);
			options.onEnd(error);
		}
	};
	runNextTask(0);
	return cancel;
};
// ../app/modules/sync/webdav/sync.ts
var runSyncWebDAV$1 = async (options, syncOptions) => {
	if (state.status !== "idle" && state.status !== "error") {
		require_index.logs.WebdavSync.logcat.warn("WebDAV sync is already running");
		throw new Error("WebDAV sync is already running");
	}
	state.status = "waiting";
	state.error = void 0;
	sendSyncWebDAVStatus();
	const webDAV = new WebDAV(options);
	const error = await webDAV.checkConnection();
	if (error) {
		state.status = "error";
		state.error = error;
		sendSyncWebDAVStatus();
		return;
	}
	if (state.status !== "waiting") {
		require_index.logs.WebdavSync.logcat.warn("WebDAV sync was cancelled before starting");
		return;
	}
	state.cancelTask = webDAV.lock((locked, error) => {
		state.cancelTask = void 0;
		if (error) {
			state.status = "error";
			state.error = error;
			sendSyncWebDAVStatus();
			return;
		}
		if (!locked) {
			state.status = "idle";
			sendSyncWebDAVStatus();
			return;
		}
		state.status = "syncing";
		sendSyncWebDAVStatus();
		state.cancelTask = runSync(webDAV, {
			onEnd: (error) => {
				state.cancelTask = void 0;
				state.status = error ? "error" : "idle";
				state.error = error;
				sendSyncWebDAVStatus();
				webDAV.unlock();
				require_index.logs.WebdavSync.logcat.info("Sync ended,", error ? `with error: ${error.message}` : "successfully");
			},
			getListMergeMode: syncOptions === null || syncOptions === void 0 ? void 0 : syncOptions.getListMergeMode,
			getDislikeMergeMode: syncOptions === null || syncOptions === void 0 ? void 0 : syncOptions.getDislikeMergeMode
		});
	});
};
var cancelSyncWebDAV = () => {
	if (state.cancelTask) {
		state.cancelTask();
		return;
	}
	if (state.status !== "idle" && state.status !== "error") {
		state.status = "idle";
		state.error = void 0;
		sendSyncWebDAVStatus();
	}
};
var getSyncWebDAVState = () => {
	return {
		status: state.status,
		error: state.error,
		nextSyncTime: state.nextSyncTime
	};
};
// ../app/modules/sync/webdav/task.ts
var handleSync = async () => {
	const state = getSyncWebDAVState();
	if (state.status !== "idle" && state.status !== "error") return;
	if (getSettings()["sync.webdav.enable"] && !!getSettings()["sync.webdav.url"] && !!getSettings()["sync.webdav.username"] && !!getSettings()["sync.webdav.path"] && (getSettings()["sync.webdav.syncEnable.dislike"] || getSettings()["sync.webdav.syncEnable.list"])) await runSyncWebDAV$1({
		url: getSettings()["sync.webdav.url"],
		username: getSettings()["sync.webdav.username"],
		password: getSettings()["sync.webdav.password"],
		path: getSettings()["sync.webdav.path"]
	});
};
var webdavSyncTaskTimeout;
var runWebDAVSyncTask = (immediately) => {
	if (webdavSyncTaskTimeout) {
		clearTimeout(webdavSyncTaskTimeout);
		webdavSyncTaskTimeout = void 0;
	}
	if (immediately) handleSync();
	webdavSyncTaskTimeout = setTimeout(() => {
		webdavSyncTaskTimeout = void 0;
		handleSync().finally(() => {
			runWebDAVSyncTask();
		});
	}, 18e4);
	state.nextSyncTime = Date.now() + 18e4;
	sendSyncWebDAVStatus();
};
var cancelWebDAVSyncTask = () => {
	if (webdavSyncTaskTimeout) {
		clearTimeout(webdavSyncTaskTimeout);
		webdavSyncTaskTimeout = void 0;
	}
	cancelSyncWebDAV();
};
// ../../web-server/src/app/modules/sync/index.ts
var init$1 = (immediately) => {
	if (appState.appSetting["sync.webdav.enable"]) runWebDAVSyncTask(immediately);
	else cancelWebDAVSyncTask();
};
var initSync = async () => {
	appEvent.on("updated_config", (keys, settings) => {
		if (keys.includes("sync.webdav.enable")) init$1();
	});
	appEvent.on("inited", () => {
		init$1(true);
	});
};
var runSyncWebDAV = async (getListMergeMode, getDislikeMergeMode) => {
	return runSyncWebDAV$1({
		url: appState.appSetting["sync.webdav.url"],
		username: appState.appSetting["sync.webdav.username"],
		password: appState.appSetting["sync.webdav.password"],
		path: appState.appSetting["sync.webdav.path"]
	}, {
		getListMergeMode,
		getDislikeMergeMode
	});
};
var onWebDAVSyncStatusChanged = (callback) => {
	syncWebDAVEvent.on("statusChanged", callback);
};
// ../../web-server/src/app/renderer/winMain/rendererEvent/sync.ts
var createExposeSync = () => {
	return {
		async getSyncState() {
			var _webdavState$error;
			const webdavState = getSyncWebDAVState();
			return { webdav: {
				status: webdavState.status,
				error: (_webdavState$error = webdavState.error) === null || _webdavState$error === void 0 ? void 0 : _webdavState$error.message,
				nextSyncTime: webdavState.nextSyncTime
			} };
		},
		async runSyncWebDAV(event, getListMergeMode, getDislikeMergeMode) {
			return runSyncWebDAV(getListMergeMode, getDislikeMergeMode);
		}
	};
};
var createServerSync = () => {
	const actions = { async webdavSyncStatus(state) {
		require_index.broadcast((socket) => {
			if (socket.winType != "main" || !socket.isInited) return;
			socket.remoteQueueSync.webdavSyncStatus(state);
		});
	} };
	onWebDAVSyncStatusChanged((state) => {
		actions.webdavSyncStatus(state);
	});
	return actions;
};
// ../app/modules/theme/event.ts
var Event$2 = class extends require_Event.Event {
	emitEvent(eventName, ...args) {
		this.emit(eventName, ...args);
	}
	theme_change(theme) {
		this.emitEvent("theme_change", theme);
	}
	theme_list_change(theme) {
		this.emitEvent("theme_list_change", theme);
	}
};
var themeEvent = new Event$2();
// ../app/modules/theme/state.ts
var themeState = {
	id: "",
	name: "",
	isDark: false,
	colors: {}
};
// ../theme/index.json
var theme_default = /*#__PURE__*/ JSON.parse("[{\"id\":\"green\",\"name\":\"绿意盎然\",\"isDark\":false,\"isCustom\":false,\"config\":{\"themeColors\":{\"--color-primary\":\"rgb(77, 175, 124)\",\"--color-primary-dark-100\":\"rgb(69,158,112)\",\"--color-primary-dark-100-alpha-100\":\"rgba(69, 158, 112, 0.90)\",\"--color-primary-alpha-100\":\"rgba(77, 175, 124, 0.90)\",\"--color-primary-dark-100-alpha-200\":\"rgba(69, 158, 112, 0.80)\",\"--color-primary-alpha-200\":\"rgba(77, 175, 124, 0.80)\",\"--color-primary-dark-100-alpha-300\":\"rgba(69, 158, 112, 0.70)\",\"--color-primary-alpha-300\":\"rgba(77, 175, 124, 0.70)\",\"--color-primary-dark-100-alpha-400\":\"rgba(69, 158, 112, 0.60)\",\"--color-primary-alpha-400\":\"rgba(77, 175, 124, 0.60)\",\"--color-primary-dark-100-alpha-500\":\"rgba(69, 158, 112, 0.50)\",\"--color-primary-alpha-500\":\"rgba(77, 175, 124, 0.50)\",\"--color-primary-dark-100-alpha-600\":\"rgba(69, 158, 112, 0.40)\",\"--color-primary-alpha-600\":\"rgba(77, 175, 124, 0.40)\",\"--color-primary-dark-100-alpha-700\":\"rgba(69, 158, 112, 0.30)\",\"--color-primary-alpha-700\":\"rgba(77, 175, 124, 0.30)\",\"--color-primary-dark-100-alpha-800\":\"rgba(69, 158, 112, 0.20)\",\"--color-primary-alpha-800\":\"rgba(77, 175, 124, 0.20)\",\"--color-primary-dark-100-alpha-900\":\"rgba(69, 158, 112, 0.10)\",\"--color-primary-alpha-900\":\"rgba(77, 175, 124, 0.10)\",\"--color-primary-dark-200\":\"rgb(62,142,101)\",\"--color-primary-dark-200-alpha-100\":\"rgba(62, 142, 101, 0.90)\",\"--color-primary-dark-200-alpha-200\":\"rgba(62, 142, 101, 0.80)\",\"--color-primary-dark-200-alpha-300\":\"rgba(62, 142, 101, 0.70)\",\"--color-primary-dark-200-alpha-400\":\"rgba(62, 142, 101, 0.60)\",\"--color-primary-dark-200-alpha-500\":\"rgba(62, 142, 101, 0.50)\",\"--color-primary-dark-200-alpha-600\":\"rgba(62, 142, 101, 0.40)\",\"--color-primary-dark-200-alpha-700\":\"rgba(62, 142, 101, 0.30)\",\"--color-primary-dark-200-alpha-800\":\"rgba(62, 142, 101, 0.20)\",\"--color-primary-dark-200-alpha-900\":\"rgba(62, 142, 101, 0.10)\",\"--color-primary-dark-300\":\"rgb(56,128,91)\",\"--color-primary-dark-300-alpha-100\":\"rgba(56, 128, 91, 0.90)\",\"--color-primary-dark-300-alpha-200\":\"rgba(56, 128, 91, 0.80)\",\"--color-primary-dark-300-alpha-300\":\"rgba(56, 128, 91, 0.70)\",\"--color-primary-dark-300-alpha-400\":\"rgba(56, 128, 91, 0.60)\",\"--color-primary-dark-300-alpha-500\":\"rgba(56, 128, 91, 0.50)\",\"--color-primary-dark-300-alpha-600\":\"rgba(56, 128, 91, 0.40)\",\"--color-primary-dark-300-alpha-700\":\"rgba(56, 128, 91, 0.30)\",\"--color-primary-dark-300-alpha-800\":\"rgba(56, 128, 91, 0.20)\",\"--color-primary-dark-300-alpha-900\":\"rgba(56, 128, 91, 0.10)\",\"--color-primary-dark-400\":\"rgb(50,115,82)\",\"--color-primary-dark-400-alpha-100\":\"rgba(50, 115, 82, 0.90)\",\"--color-primary-dark-400-alpha-200\":\"rgba(50, 115, 82, 0.80)\",\"--color-primary-dark-400-alpha-300\":\"rgba(50, 115, 82, 0.70)\",\"--color-primary-dark-400-alpha-400\":\"rgba(50, 115, 82, 0.60)\",\"--color-primary-dark-400-alpha-500\":\"rgba(50, 115, 82, 0.50)\",\"--color-primary-dark-400-alpha-600\":\"rgba(50, 115, 82, 0.40)\",\"--color-primary-dark-400-alpha-700\":\"rgba(50, 115, 82, 0.30)\",\"--color-primary-dark-400-alpha-800\":\"rgba(50, 115, 82, 0.20)\",\"--color-primary-dark-400-alpha-900\":\"rgba(50, 115, 82, 0.10)\",\"--color-primary-dark-500\":\"rgb(45,104,74)\",\"--color-primary-dark-500-alpha-100\":\"rgba(45, 104, 74, 0.90)\",\"--color-primary-dark-500-alpha-200\":\"rgba(45, 104, 74, 0.80)\",\"--color-primary-dark-500-alpha-300\":\"rgba(45, 104, 74, 0.70)\",\"--color-primary-dark-500-alpha-400\":\"rgba(45, 104, 74, 0.60)\",\"--color-primary-dark-500-alpha-500\":\"rgba(45, 104, 74, 0.50)\",\"--color-primary-dark-500-alpha-600\":\"rgba(45, 104, 74, 0.40)\",\"--color-primary-dark-500-alpha-700\":\"rgba(45, 104, 74, 0.30)\",\"--color-primary-dark-500-alpha-800\":\"rgba(45, 104, 74, 0.20)\",\"--color-primary-dark-500-alpha-900\":\"rgba(45, 104, 74, 0.10)\",\"--color-primary-dark-600\":\"rgb(41,94,67)\",\"--color-primary-dark-600-alpha-100\":\"rgba(41, 94, 67, 0.90)\",\"--color-primary-dark-600-alpha-200\":\"rgba(41, 94, 67, 0.80)\",\"--color-primary-dark-600-alpha-300\":\"rgba(41, 94, 67, 0.70)\",\"--color-primary-dark-600-alpha-400\":\"rgba(41, 94, 67, 0.60)\",\"--color-primary-dark-600-alpha-500\":\"rgba(41, 94, 67, 0.50)\",\"--color-primary-dark-600-alpha-600\":\"rgba(41, 94, 67, 0.40)\",\"--color-primary-dark-600-alpha-700\":\"rgba(41, 94, 67, 0.30)\",\"--color-primary-dark-600-alpha-800\":\"rgba(41, 94, 67, 0.20)\",\"--color-primary-dark-600-alpha-900\":\"rgba(41, 94, 67, 0.10)\",\"--color-primary-dark-700\":\"rgb(37,85,60)\",\"--color-primary-dark-700-alpha-100\":\"rgba(37, 85, 60, 0.90)\",\"--color-primary-dark-700-alpha-200\":\"rgba(37, 85, 60, 0.80)\",\"--color-primary-dark-700-alpha-300\":\"rgba(37, 85, 60, 0.70)\",\"--color-primary-dark-700-alpha-400\":\"rgba(37, 85, 60, 0.60)\",\"--color-primary-dark-700-alpha-500\":\"rgba(37, 85, 60, 0.50)\",\"--color-primary-dark-700-alpha-600\":\"rgba(37, 85, 60, 0.40)\",\"--color-primary-dark-700-alpha-700\":\"rgba(37, 85, 60, 0.30)\",\"--color-primary-dark-700-alpha-800\":\"rgba(37, 85, 60, 0.20)\",\"--color-primary-dark-700-alpha-900\":\"rgba(37, 85, 60, 0.10)\",\"--color-primary-dark-800\":\"rgb(33,77,54)\",\"--color-primary-dark-800-alpha-100\":\"rgba(33, 77, 54, 0.90)\",\"--color-primary-dark-800-alpha-200\":\"rgba(33, 77, 54, 0.80)\",\"--color-primary-dark-800-alpha-300\":\"rgba(33, 77, 54, 0.70)\",\"--color-primary-dark-800-alpha-400\":\"rgba(33, 77, 54, 0.60)\",\"--color-primary-dark-800-alpha-500\":\"rgba(33, 77, 54, 0.50)\",\"--color-primary-dark-800-alpha-600\":\"rgba(33, 77, 54, 0.40)\",\"--color-primary-dark-800-alpha-700\":\"rgba(33, 77, 54, 0.30)\",\"--color-primary-dark-800-alpha-800\":\"rgba(33, 77, 54, 0.20)\",\"--color-primary-dark-800-alpha-900\":\"rgba(33, 77, 54, 0.10)\",\"--color-primary-dark-900\":\"rgb(30,69,49)\",\"--color-primary-dark-900-alpha-100\":\"rgba(30, 69, 49, 0.90)\",\"--color-primary-dark-900-alpha-200\":\"rgba(30, 69, 49, 0.80)\",\"--color-primary-dark-900-alpha-300\":\"rgba(30, 69, 49, 0.70)\",\"--color-primary-dark-900-alpha-400\":\"rgba(30, 69, 49, 0.60)\",\"--color-primary-dark-900-alpha-500\":\"rgba(30, 69, 49, 0.50)\",\"--color-primary-dark-900-alpha-600\":\"rgba(30, 69, 49, 0.40)\",\"--color-primary-dark-900-alpha-700\":\"rgba(30, 69, 49, 0.30)\",\"--color-primary-dark-900-alpha-800\":\"rgba(30, 69, 49, 0.20)\",\"--color-primary-dark-900-alpha-900\":\"rgba(30, 69, 49, 0.10)\",\"--color-primary-dark-1000\":\"rgb(27,62,44)\",\"--color-primary-dark-1000-alpha-100\":\"rgba(27, 62, 44, 0.90)\",\"--color-primary-dark-1000-alpha-200\":\"rgba(27, 62, 44, 0.80)\",\"--color-primary-dark-1000-alpha-300\":\"rgba(27, 62, 44, 0.70)\",\"--color-primary-dark-1000-alpha-400\":\"rgba(27, 62, 44, 0.60)\",\"--color-primary-dark-1000-alpha-500\":\"rgba(27, 62, 44, 0.50)\",\"--color-primary-dark-1000-alpha-600\":\"rgba(27, 62, 44, 0.40)\",\"--color-primary-dark-1000-alpha-700\":\"rgba(27, 62, 44, 0.30)\",\"--color-primary-dark-1000-alpha-800\":\"rgba(27, 62, 44, 0.20)\",\"--color-primary-dark-1000-alpha-900\":\"rgba(27, 62, 44, 0.10)\",\"--color-primary-light-100\":\"rgb(113,191,150)\",\"--color-primary-light-100-alpha-100\":\"rgba(113, 191, 150, 0.90)\",\"--color-primary-light-100-alpha-200\":\"rgba(113, 191, 150, 0.80)\",\"--color-primary-light-100-alpha-300\":\"rgba(113, 191, 150, 0.70)\",\"--color-primary-light-100-alpha-400\":\"rgba(113, 191, 150, 0.60)\",\"--color-primary-light-100-alpha-500\":\"rgba(113, 191, 150, 0.50)\",\"--color-primary-light-100-alpha-600\":\"rgba(113, 191, 150, 0.40)\",\"--color-primary-light-100-alpha-700\":\"rgba(113, 191, 150, 0.30)\",\"--color-primary-light-100-alpha-800\":\"rgba(113, 191, 150, 0.20)\",\"--color-primary-light-100-alpha-900\":\"rgba(113, 191, 150, 0.10)\",\"--color-primary-light-200\":\"rgb(141,204,171)\",\"--color-primary-light-200-alpha-100\":\"rgba(141, 204, 171, 0.90)\",\"--color-primary-light-200-alpha-200\":\"rgba(141, 204, 171, 0.80)\",\"--color-primary-light-200-alpha-300\":\"rgba(141, 204, 171, 0.70)\",\"--color-primary-light-200-alpha-400\":\"rgba(141, 204, 171, 0.60)\",\"--color-primary-light-200-alpha-500\":\"rgba(141, 204, 171, 0.50)\",\"--color-primary-light-200-alpha-600\":\"rgba(141, 204, 171, 0.40)\",\"--color-primary-light-200-alpha-700\":\"rgba(141, 204, 171, 0.30)\",\"--color-primary-light-200-alpha-800\":\"rgba(141, 204, 171, 0.20)\",\"--color-primary-light-200-alpha-900\":\"rgba(141, 204, 171, 0.10)\",\"--color-primary-light-300\":\"rgb(164,214,188)\",\"--color-primary-light-300-alpha-100\":\"rgba(164, 214, 188, 0.90)\",\"--color-primary-light-300-alpha-200\":\"rgba(164, 214, 188, 0.80)\",\"--color-primary-light-300-alpha-300\":\"rgba(164, 214, 188, 0.70)\",\"--color-primary-light-300-alpha-400\":\"rgba(164, 214, 188, 0.60)\",\"--color-primary-light-300-alpha-500\":\"rgba(164, 214, 188, 0.50)\",\"--color-primary-light-300-alpha-600\":\"rgba(164, 214, 188, 0.40)\",\"--color-primary-light-300-alpha-700\":\"rgba(164, 214, 188, 0.30)\",\"--color-primary-light-300-alpha-800\":\"rgba(164, 214, 188, 0.20)\",\"--color-primary-light-300-alpha-900\":\"rgba(164, 214, 188, 0.10)\",\"--color-primary-light-400\":\"rgb(182,222,201)\",\"--color-primary-light-400-alpha-100\":\"rgba(182, 222, 201, 0.90)\",\"--color-primary-light-400-alpha-200\":\"rgba(182, 222, 201, 0.80)\",\"--color-primary-light-400-alpha-300\":\"rgba(182, 222, 201, 0.70)\",\"--color-primary-light-400-alpha-400\":\"rgba(182, 222, 201, 0.60)\",\"--color-primary-light-400-alpha-500\":\"rgba(182, 222, 201, 0.50)\",\"--color-primary-light-400-alpha-600\":\"rgba(182, 222, 201, 0.40)\",\"--color-primary-light-400-alpha-700\":\"rgba(182, 222, 201, 0.30)\",\"--color-primary-light-400-alpha-800\":\"rgba(182, 222, 201, 0.20)\",\"--color-primary-light-400-alpha-900\":\"rgba(182, 222, 201, 0.10)\",\"--color-primary-light-500\":\"rgb(197,229,212)\",\"--color-primary-light-500-alpha-100\":\"rgba(197, 229, 212, 0.90)\",\"--color-primary-light-500-alpha-200\":\"rgba(197, 229, 212, 0.80)\",\"--color-primary-light-500-alpha-300\":\"rgba(197, 229, 212, 0.70)\",\"--color-primary-light-500-alpha-400\":\"rgba(197, 229, 212, 0.60)\",\"--color-primary-light-500-alpha-500\":\"rgba(197, 229, 212, 0.50)\",\"--color-primary-light-500-alpha-600\":\"rgba(197, 229, 212, 0.40)\",\"--color-primary-light-500-alpha-700\":\"rgba(197, 229, 212, 0.30)\",\"--color-primary-light-500-alpha-800\":\"rgba(197, 229, 212, 0.20)\",\"--color-primary-light-500-alpha-900\":\"rgba(197, 229, 212, 0.10)\",\"--color-primary-light-600\":\"rgb(209,234,221)\",\"--color-primary-light-600-alpha-100\":\"rgba(209, 234, 221, 0.90)\",\"--color-primary-light-600-alpha-200\":\"rgba(209, 234, 221, 0.80)\",\"--color-primary-light-600-alpha-300\":\"rgba(209, 234, 221, 0.70)\",\"--color-primary-light-600-alpha-400\":\"rgba(209, 234, 221, 0.60)\",\"--color-primary-light-600-alpha-500\":\"rgba(209, 234, 221, 0.50)\",\"--color-primary-light-600-alpha-600\":\"rgba(209, 234, 221, 0.40)\",\"--color-primary-light-600-alpha-700\":\"rgba(209, 234, 221, 0.30)\",\"--color-primary-light-600-alpha-800\":\"rgba(209, 234, 221, 0.20)\",\"--color-primary-light-600-alpha-900\":\"rgba(209, 234, 221, 0.10)\",\"--color-primary-light-700\":\"rgb(218,238,228)\",\"--color-primary-light-700-alpha-100\":\"rgba(218, 238, 228, 0.90)\",\"--color-primary-light-700-alpha-200\":\"rgba(218, 238, 228, 0.80)\",\"--color-primary-light-700-alpha-300\":\"rgba(218, 238, 228, 0.70)\",\"--color-primary-light-700-alpha-400\":\"rgba(218, 238, 228, 0.60)\",\"--color-primary-light-700-alpha-500\":\"rgba(218, 238, 228, 0.50)\",\"--color-primary-light-700-alpha-600\":\"rgba(218, 238, 228, 0.40)\",\"--color-primary-light-700-alpha-700\":\"rgba(218, 238, 228, 0.30)\",\"--color-primary-light-700-alpha-800\":\"rgba(218, 238, 228, 0.20)\",\"--color-primary-light-700-alpha-900\":\"rgba(218, 238, 228, 0.10)\",\"--color-primary-light-800\":\"rgb(225,241,233)\",\"--color-primary-light-800-alpha-100\":\"rgba(225, 241, 233, 0.90)\",\"--color-primary-light-800-alpha-200\":\"rgba(225, 241, 233, 0.80)\",\"--color-primary-light-800-alpha-300\":\"rgba(225, 241, 233, 0.70)\",\"--color-primary-light-800-alpha-400\":\"rgba(225, 241, 233, 0.60)\",\"--color-primary-light-800-alpha-500\":\"rgba(225, 241, 233, 0.50)\",\"--color-primary-light-800-alpha-600\":\"rgba(225, 241, 233, 0.40)\",\"--color-primary-light-800-alpha-700\":\"rgba(225, 241, 233, 0.30)\",\"--color-primary-light-800-alpha-800\":\"rgba(225, 241, 233, 0.20)\",\"--color-primary-light-800-alpha-900\":\"rgba(225, 241, 233, 0.10)\",\"--color-primary-light-900\":\"rgb(231,244,237)\",\"--color-primary-light-900-alpha-100\":\"rgba(231, 244, 237, 0.90)\",\"--color-primary-light-900-alpha-200\":\"rgba(231, 244, 237, 0.80)\",\"--color-primary-light-900-alpha-300\":\"rgba(231, 244, 237, 0.70)\",\"--color-primary-light-900-alpha-400\":\"rgba(231, 244, 237, 0.60)\",\"--color-primary-light-900-alpha-500\":\"rgba(231, 244, 237, 0.50)\",\"--color-primary-light-900-alpha-600\":\"rgba(231, 244, 237, 0.40)\",\"--color-primary-light-900-alpha-700\":\"rgba(231, 244, 237, 0.30)\",\"--color-primary-light-900-alpha-800\":\"rgba(231, 244, 237, 0.20)\",\"--color-primary-light-900-alpha-900\":\"rgba(231, 244, 237, 0.10)\",\"--color-primary-light-1000\":\"rgb(255,255,255)\",\"--color-primary-light-1000-alpha-100\":\"rgba(255, 255, 255, 0.90)\",\"--color-primary-light-1000-alpha-200\":\"rgba(255, 255, 255, 0.80)\",\"--color-primary-light-1000-alpha-300\":\"rgba(255, 255, 255, 0.70)\",\"--color-primary-light-1000-alpha-400\":\"rgba(255, 255, 255, 0.60)\",\"--color-primary-light-1000-alpha-500\":\"rgba(255, 255, 255, 0.50)\",\"--color-primary-light-1000-alpha-600\":\"rgba(255, 255, 255, 0.40)\",\"--color-primary-light-1000-alpha-700\":\"rgba(255, 255, 255, 0.30)\",\"--color-primary-light-1000-alpha-800\":\"rgba(255, 255, 255, 0.20)\",\"--color-primary-light-1000-alpha-900\":\"rgba(255, 255, 255, 0.10)\",\"--color-theme\":\"rgb(77, 175, 124)\",\"--color-1000\":\"rgb(33, 33, 33)\",\"--color-950\":\"rgb(44,44,44)\",\"--color-900\":\"rgb(55,55,55)\",\"--color-850\":\"rgb(66,66,66)\",\"--color-800\":\"rgb(77,77,77)\",\"--color-750\":\"rgb(89,89,89)\",\"--color-700\":\"rgb(100,100,100)\",\"--color-650\":\"rgb(111,111,111)\",\"--color-600\":\"rgb(122,122,122)\",\"--color-550\":\"rgb(133,133,133)\",\"--color-500\":\"rgb(144,144,144)\",\"--color-450\":\"rgb(155,155,155)\",\"--color-400\":\"rgb(166,166,166)\",\"--color-350\":\"rgb(177,177,177)\",\"--color-300\":\"rgb(188,188,188)\",\"--color-250\":\"rgb(200,200,200)\",\"--color-200\":\"rgb(211,211,211)\",\"--color-150\":\"rgb(222,222,222)\",\"--color-100\":\"rgb(233,233,233)\",\"--color-050\":\"rgb(244,244,244)\",\"--color-000\":\"rgb(255,255,255)\"},\"extInfo\":{\"--color-app-background\":\"var(--color-primary-light-900-alpha-900)\",\"--color-main-background\":\"rgba(255, 255, 255, 1)\",\"--background-image\":\"none\",\"--background-image-position\":\"center\",\"--background-image-size\":\"cover\",\"--background-blur\":\"0\",\"--color-btn-hide\":\"#3bc2b2\",\"--color-btn-min\":\"#85c43b\",\"--color-btn-close\":\"#fab4a0\",\"--color-badge-primary\":\"var(--color-primary)\",\"--color-badge-secondary\":\"#4baed5\",\"--color-badge-tertiary\":\"#e7aa36\"}}},{\"id\":\"blue\",\"name\":\"蓝田生玉\",\"isDark\":false,\"isCustom\":false,\"config\":{\"themeColors\":{\"--color-primary\":\"rgb(52, 152, 219)\",\"--color-primary-dark-100\":\"rgb(47,137,197)\",\"--color-primary-dark-100-alpha-100\":\"rgba(47, 137, 197, 0.90)\",\"--color-primary-alpha-100\":\"rgba(52, 152, 219, 0.90)\",\"--color-primary-dark-100-alpha-200\":\"rgba(47, 137, 197, 0.80)\",\"--color-primary-alpha-200\":\"rgba(52, 152, 219, 0.80)\",\"--color-primary-dark-100-alpha-300\":\"rgba(47, 137, 197, 0.70)\",\"--color-primary-alpha-300\":\"rgba(52, 152, 219, 0.70)\",\"--color-primary-dark-100-alpha-400\":\"rgba(47, 137, 197, 0.60)\",\"--color-primary-alpha-400\":\"rgba(52, 152, 219, 0.60)\",\"--color-primary-dark-100-alpha-500\":\"rgba(47, 137, 197, 0.50)\",\"--color-primary-alpha-500\":\"rgba(52, 152, 219, 0.50)\",\"--color-primary-dark-100-alpha-600\":\"rgba(47, 137, 197, 0.40)\",\"--color-primary-alpha-600\":\"rgba(52, 152, 219, 0.40)\",\"--color-primary-dark-100-alpha-700\":\"rgba(47, 137, 197, 0.30)\",\"--color-primary-alpha-700\":\"rgba(52, 152, 219, 0.30)\",\"--color-primary-dark-100-alpha-800\":\"rgba(47, 137, 197, 0.20)\",\"--color-primary-alpha-800\":\"rgba(52, 152, 219, 0.20)\",\"--color-primary-dark-100-alpha-900\":\"rgba(47, 137, 197, 0.10)\",\"--color-primary-alpha-900\":\"rgba(52, 152, 219, 0.10)\",\"--color-primary-dark-200\":\"rgb(42,123,177)\",\"--color-primary-dark-200-alpha-100\":\"rgba(42, 123, 177, 0.90)\",\"--color-primary-dark-200-alpha-200\":\"rgba(42, 123, 177, 0.80)\",\"--color-primary-dark-200-alpha-300\":\"rgba(42, 123, 177, 0.70)\",\"--color-primary-dark-200-alpha-400\":\"rgba(42, 123, 177, 0.60)\",\"--color-primary-dark-200-alpha-500\":\"rgba(42, 123, 177, 0.50)\",\"--color-primary-dark-200-alpha-600\":\"rgba(42, 123, 177, 0.40)\",\"--color-primary-dark-200-alpha-700\":\"rgba(42, 123, 177, 0.30)\",\"--color-primary-dark-200-alpha-800\":\"rgba(42, 123, 177, 0.20)\",\"--color-primary-dark-200-alpha-900\":\"rgba(42, 123, 177, 0.10)\",\"--color-primary-dark-300\":\"rgb(38,111,159)\",\"--color-primary-dark-300-alpha-100\":\"rgba(38, 111, 159, 0.90)\",\"--color-primary-dark-300-alpha-200\":\"rgba(38, 111, 159, 0.80)\",\"--color-primary-dark-300-alpha-300\":\"rgba(38, 111, 159, 0.70)\",\"--color-primary-dark-300-alpha-400\":\"rgba(38, 111, 159, 0.60)\",\"--color-primary-dark-300-alpha-500\":\"rgba(38, 111, 159, 0.50)\",\"--color-primary-dark-300-alpha-600\":\"rgba(38, 111, 159, 0.40)\",\"--color-primary-dark-300-alpha-700\":\"rgba(38, 111, 159, 0.30)\",\"--color-primary-dark-300-alpha-800\":\"rgba(38, 111, 159, 0.20)\",\"--color-primary-dark-300-alpha-900\":\"rgba(38, 111, 159, 0.10)\",\"--color-primary-dark-400\":\"rgb(34,100,143)\",\"--color-primary-dark-400-alpha-100\":\"rgba(34, 100, 143, 0.90)\",\"--color-primary-dark-400-alpha-200\":\"rgba(34, 100, 143, 0.80)\",\"--color-primary-dark-400-alpha-300\":\"rgba(34, 100, 143, 0.70)\",\"--color-primary-dark-400-alpha-400\":\"rgba(34, 100, 143, 0.60)\",\"--color-primary-dark-400-alpha-500\":\"rgba(34, 100, 143, 0.50)\",\"--color-primary-dark-400-alpha-600\":\"rgba(34, 100, 143, 0.40)\",\"--color-primary-dark-400-alpha-700\":\"rgba(34, 100, 143, 0.30)\",\"--color-primary-dark-400-alpha-800\":\"rgba(34, 100, 143, 0.20)\",\"--color-primary-dark-400-alpha-900\":\"rgba(34, 100, 143, 0.10)\",\"--color-primary-dark-500\":\"rgb(31,90,129)\",\"--color-primary-dark-500-alpha-100\":\"rgba(31, 90, 129, 0.90)\",\"--color-primary-dark-500-alpha-200\":\"rgba(31, 90, 129, 0.80)\",\"--color-primary-dark-500-alpha-300\":\"rgba(31, 90, 129, 0.70)\",\"--color-primary-dark-500-alpha-400\":\"rgba(31, 90, 129, 0.60)\",\"--color-primary-dark-500-alpha-500\":\"rgba(31, 90, 129, 0.50)\",\"--color-primary-dark-500-alpha-600\":\"rgba(31, 90, 129, 0.40)\",\"--color-primary-dark-500-alpha-700\":\"rgba(31, 90, 129, 0.30)\",\"--color-primary-dark-500-alpha-800\":\"rgba(31, 90, 129, 0.20)\",\"--color-primary-dark-500-alpha-900\":\"rgba(31, 90, 129, 0.10)\",\"--color-primary-dark-600\":\"rgb(28,81,116)\",\"--color-primary-dark-600-alpha-100\":\"rgba(28, 81, 116, 0.90)\",\"--color-primary-dark-600-alpha-200\":\"rgba(28, 81, 116, 0.80)\",\"--color-primary-dark-600-alpha-300\":\"rgba(28, 81, 116, 0.70)\",\"--color-primary-dark-600-alpha-400\":\"rgba(28, 81, 116, 0.60)\",\"--color-primary-dark-600-alpha-500\":\"rgba(28, 81, 116, 0.50)\",\"--color-primary-dark-600-alpha-600\":\"rgba(28, 81, 116, 0.40)\",\"--color-primary-dark-600-alpha-700\":\"rgba(28, 81, 116, 0.30)\",\"--color-primary-dark-600-alpha-800\":\"rgba(28, 81, 116, 0.20)\",\"--color-primary-dark-600-alpha-900\":\"rgba(28, 81, 116, 0.10)\",\"--color-primary-dark-700\":\"rgb(25,73,104)\",\"--color-primary-dark-700-alpha-100\":\"rgba(25, 73, 104, 0.90)\",\"--color-primary-dark-700-alpha-200\":\"rgba(25, 73, 104, 0.80)\",\"--color-primary-dark-700-alpha-300\":\"rgba(25, 73, 104, 0.70)\",\"--color-primary-dark-700-alpha-400\":\"rgba(25, 73, 104, 0.60)\",\"--color-primary-dark-700-alpha-500\":\"rgba(25, 73, 104, 0.50)\",\"--color-primary-dark-700-alpha-600\":\"rgba(25, 73, 104, 0.40)\",\"--color-primary-dark-700-alpha-700\":\"rgba(25, 73, 104, 0.30)\",\"--color-primary-dark-700-alpha-800\":\"rgba(25, 73, 104, 0.20)\",\"--color-primary-dark-700-alpha-900\":\"rgba(25, 73, 104, 0.10)\",\"--color-primary-dark-800\":\"rgb(23,66,94)\",\"--color-primary-dark-800-alpha-100\":\"rgba(23, 66, 94, 0.90)\",\"--color-primary-dark-800-alpha-200\":\"rgba(23, 66, 94, 0.80)\",\"--color-primary-dark-800-alpha-300\":\"rgba(23, 66, 94, 0.70)\",\"--color-primary-dark-800-alpha-400\":\"rgba(23, 66, 94, 0.60)\",\"--color-primary-dark-800-alpha-500\":\"rgba(23, 66, 94, 0.50)\",\"--color-primary-dark-800-alpha-600\":\"rgba(23, 66, 94, 0.40)\",\"--color-primary-dark-800-alpha-700\":\"rgba(23, 66, 94, 0.30)\",\"--color-primary-dark-800-alpha-800\":\"rgba(23, 66, 94, 0.20)\",\"--color-primary-dark-800-alpha-900\":\"rgba(23, 66, 94, 0.10)\",\"--color-primary-dark-900\":\"rgb(21,59,85)\",\"--color-primary-dark-900-alpha-100\":\"rgba(21, 59, 85, 0.90)\",\"--color-primary-dark-900-alpha-200\":\"rgba(21, 59, 85, 0.80)\",\"--color-primary-dark-900-alpha-300\":\"rgba(21, 59, 85, 0.70)\",\"--color-primary-dark-900-alpha-400\":\"rgba(21, 59, 85, 0.60)\",\"--color-primary-dark-900-alpha-500\":\"rgba(21, 59, 85, 0.50)\",\"--color-primary-dark-900-alpha-600\":\"rgba(21, 59, 85, 0.40)\",\"--color-primary-dark-900-alpha-700\":\"rgba(21, 59, 85, 0.30)\",\"--color-primary-dark-900-alpha-800\":\"rgba(21, 59, 85, 0.20)\",\"--color-primary-dark-900-alpha-900\":\"rgba(21, 59, 85, 0.10)\",\"--color-primary-dark-1000\":\"rgb(19,53,77)\",\"--color-primary-dark-1000-alpha-100\":\"rgba(19, 53, 77, 0.90)\",\"--color-primary-dark-1000-alpha-200\":\"rgba(19, 53, 77, 0.80)\",\"--color-primary-dark-1000-alpha-300\":\"rgba(19, 53, 77, 0.70)\",\"--color-primary-dark-1000-alpha-400\":\"rgba(19, 53, 77, 0.60)\",\"--color-primary-dark-1000-alpha-500\":\"rgba(19, 53, 77, 0.50)\",\"--color-primary-dark-1000-alpha-600\":\"rgba(19, 53, 77, 0.40)\",\"--color-primary-dark-1000-alpha-700\":\"rgba(19, 53, 77, 0.30)\",\"--color-primary-dark-1000-alpha-800\":\"rgba(19, 53, 77, 0.20)\",\"--color-primary-dark-1000-alpha-900\":\"rgba(19, 53, 77, 0.10)\",\"--color-primary-light-100\":\"rgb(93,173,226)\",\"--color-primary-light-100-alpha-100\":\"rgba(93, 173, 226, 0.90)\",\"--color-primary-light-100-alpha-200\":\"rgba(93, 173, 226, 0.80)\",\"--color-primary-light-100-alpha-300\":\"rgba(93, 173, 226, 0.70)\",\"--color-primary-light-100-alpha-400\":\"rgba(93, 173, 226, 0.60)\",\"--color-primary-light-100-alpha-500\":\"rgba(93, 173, 226, 0.50)\",\"--color-primary-light-100-alpha-600\":\"rgba(93, 173, 226, 0.40)\",\"--color-primary-light-100-alpha-700\":\"rgba(93, 173, 226, 0.30)\",\"--color-primary-light-100-alpha-800\":\"rgba(93, 173, 226, 0.20)\",\"--color-primary-light-100-alpha-900\":\"rgba(93, 173, 226, 0.10)\",\"--color-primary-light-200\":\"rgb(125,189,232)\",\"--color-primary-light-200-alpha-100\":\"rgba(125, 189, 232, 0.90)\",\"--color-primary-light-200-alpha-200\":\"rgba(125, 189, 232, 0.80)\",\"--color-primary-light-200-alpha-300\":\"rgba(125, 189, 232, 0.70)\",\"--color-primary-light-200-alpha-400\":\"rgba(125, 189, 232, 0.60)\",\"--color-primary-light-200-alpha-500\":\"rgba(125, 189, 232, 0.50)\",\"--color-primary-light-200-alpha-600\":\"rgba(125, 189, 232, 0.40)\",\"--color-primary-light-200-alpha-700\":\"rgba(125, 189, 232, 0.30)\",\"--color-primary-light-200-alpha-800\":\"rgba(125, 189, 232, 0.20)\",\"--color-primary-light-200-alpha-900\":\"rgba(125, 189, 232, 0.10)\",\"--color-primary-light-300\":\"rgb(151,202,237)\",\"--color-primary-light-300-alpha-100\":\"rgba(151, 202, 237, 0.90)\",\"--color-primary-light-300-alpha-200\":\"rgba(151, 202, 237, 0.80)\",\"--color-primary-light-300-alpha-300\":\"rgba(151, 202, 237, 0.70)\",\"--color-primary-light-300-alpha-400\":\"rgba(151, 202, 237, 0.60)\",\"--color-primary-light-300-alpha-500\":\"rgba(151, 202, 237, 0.50)\",\"--color-primary-light-300-alpha-600\":\"rgba(151, 202, 237, 0.40)\",\"--color-primary-light-300-alpha-700\":\"rgba(151, 202, 237, 0.30)\",\"--color-primary-light-300-alpha-800\":\"rgba(151, 202, 237, 0.20)\",\"--color-primary-light-300-alpha-900\":\"rgba(151, 202, 237, 0.10)\",\"--color-primary-light-400\":\"rgb(172,213,241)\",\"--color-primary-light-400-alpha-100\":\"rgba(172, 213, 241, 0.90)\",\"--color-primary-light-400-alpha-200\":\"rgba(172, 213, 241, 0.80)\",\"--color-primary-light-400-alpha-300\":\"rgba(172, 213, 241, 0.70)\",\"--color-primary-light-400-alpha-400\":\"rgba(172, 213, 241, 0.60)\",\"--color-primary-light-400-alpha-500\":\"rgba(172, 213, 241, 0.50)\",\"--color-primary-light-400-alpha-600\":\"rgba(172, 213, 241, 0.40)\",\"--color-primary-light-400-alpha-700\":\"rgba(172, 213, 241, 0.30)\",\"--color-primary-light-400-alpha-800\":\"rgba(172, 213, 241, 0.20)\",\"--color-primary-light-400-alpha-900\":\"rgba(172, 213, 241, 0.10)\",\"--color-primary-light-500\":\"rgb(189,221,244)\",\"--color-primary-light-500-alpha-100\":\"rgba(189, 221, 244, 0.90)\",\"--color-primary-light-500-alpha-200\":\"rgba(189, 221, 244, 0.80)\",\"--color-primary-light-500-alpha-300\":\"rgba(189, 221, 244, 0.70)\",\"--color-primary-light-500-alpha-400\":\"rgba(189, 221, 244, 0.60)\",\"--color-primary-light-500-alpha-500\":\"rgba(189, 221, 244, 0.50)\",\"--color-primary-light-500-alpha-600\":\"rgba(189, 221, 244, 0.40)\",\"--color-primary-light-500-alpha-700\":\"rgba(189, 221, 244, 0.30)\",\"--color-primary-light-500-alpha-800\":\"rgba(189, 221, 244, 0.20)\",\"--color-primary-light-500-alpha-900\":\"rgba(189, 221, 244, 0.10)\",\"--color-primary-light-600\":\"rgb(202,228,246)\",\"--color-primary-light-600-alpha-100\":\"rgba(202, 228, 246, 0.90)\",\"--color-primary-light-600-alpha-200\":\"rgba(202, 228, 246, 0.80)\",\"--color-primary-light-600-alpha-300\":\"rgba(202, 228, 246, 0.70)\",\"--color-primary-light-600-alpha-400\":\"rgba(202, 228, 246, 0.60)\",\"--color-primary-light-600-alpha-500\":\"rgba(202, 228, 246, 0.50)\",\"--color-primary-light-600-alpha-600\":\"rgba(202, 228, 246, 0.40)\",\"--color-primary-light-600-alpha-700\":\"rgba(202, 228, 246, 0.30)\",\"--color-primary-light-600-alpha-800\":\"rgba(202, 228, 246, 0.20)\",\"--color-primary-light-600-alpha-900\":\"rgba(202, 228, 246, 0.10)\",\"--color-primary-light-700\":\"rgb(213,233,248)\",\"--color-primary-light-700-alpha-100\":\"rgba(213, 233, 248, 0.90)\",\"--color-primary-light-700-alpha-200\":\"rgba(213, 233, 248, 0.80)\",\"--color-primary-light-700-alpha-300\":\"rgba(213, 233, 248, 0.70)\",\"--color-primary-light-700-alpha-400\":\"rgba(213, 233, 248, 0.60)\",\"--color-primary-light-700-alpha-500\":\"rgba(213, 233, 248, 0.50)\",\"--color-primary-light-700-alpha-600\":\"rgba(213, 233, 248, 0.40)\",\"--color-primary-light-700-alpha-700\":\"rgba(213, 233, 248, 0.30)\",\"--color-primary-light-700-alpha-800\":\"rgba(213, 233, 248, 0.20)\",\"--color-primary-light-700-alpha-900\":\"rgba(213, 233, 248, 0.10)\",\"--color-primary-light-800\":\"rgb(221,237,249)\",\"--color-primary-light-800-alpha-100\":\"rgba(221, 237, 249, 0.90)\",\"--color-primary-light-800-alpha-200\":\"rgba(221, 237, 249, 0.80)\",\"--color-primary-light-800-alpha-300\":\"rgba(221, 237, 249, 0.70)\",\"--color-primary-light-800-alpha-400\":\"rgba(221, 237, 249, 0.60)\",\"--color-primary-light-800-alpha-500\":\"rgba(221, 237, 249, 0.50)\",\"--color-primary-light-800-alpha-600\":\"rgba(221, 237, 249, 0.40)\",\"--color-primary-light-800-alpha-700\":\"rgba(221, 237, 249, 0.30)\",\"--color-primary-light-800-alpha-800\":\"rgba(221, 237, 249, 0.20)\",\"--color-primary-light-800-alpha-900\":\"rgba(221, 237, 249, 0.10)\",\"--color-primary-light-900\":\"rgb(228,241,250)\",\"--color-primary-light-900-alpha-100\":\"rgba(228, 241, 250, 0.90)\",\"--color-primary-light-900-alpha-200\":\"rgba(228, 241, 250, 0.80)\",\"--color-primary-light-900-alpha-300\":\"rgba(228, 241, 250, 0.70)\",\"--color-primary-light-900-alpha-400\":\"rgba(228, 241, 250, 0.60)\",\"--color-primary-light-900-alpha-500\":\"rgba(228, 241, 250, 0.50)\",\"--color-primary-light-900-alpha-600\":\"rgba(228, 241, 250, 0.40)\",\"--color-primary-light-900-alpha-700\":\"rgba(228, 241, 250, 0.30)\",\"--color-primary-light-900-alpha-800\":\"rgba(228, 241, 250, 0.20)\",\"--color-primary-light-900-alpha-900\":\"rgba(228, 241, 250, 0.10)\",\"--color-primary-light-1000\":\"rgb(255,255,255)\",\"--color-primary-light-1000-alpha-100\":\"rgba(255, 255, 255, 0.90)\",\"--color-primary-light-1000-alpha-200\":\"rgba(255, 255, 255, 0.80)\",\"--color-primary-light-1000-alpha-300\":\"rgba(255, 255, 255, 0.70)\",\"--color-primary-light-1000-alpha-400\":\"rgba(255, 255, 255, 0.60)\",\"--color-primary-light-1000-alpha-500\":\"rgba(255, 255, 255, 0.50)\",\"--color-primary-light-1000-alpha-600\":\"rgba(255, 255, 255, 0.40)\",\"--color-primary-light-1000-alpha-700\":\"rgba(255, 255, 255, 0.30)\",\"--color-primary-light-1000-alpha-800\":\"rgba(255, 255, 255, 0.20)\",\"--color-primary-light-1000-alpha-900\":\"rgba(255, 255, 255, 0.10)\",\"--color-theme\":\"rgb(52, 152, 219)\",\"--color-1000\":\"rgb(33, 33, 33)\",\"--color-950\":\"rgb(44,44,44)\",\"--color-900\":\"rgb(55,55,55)\",\"--color-850\":\"rgb(66,66,66)\",\"--color-800\":\"rgb(77,77,77)\",\"--color-750\":\"rgb(89,89,89)\",\"--color-700\":\"rgb(100,100,100)\",\"--color-650\":\"rgb(111,111,111)\",\"--color-600\":\"rgb(122,122,122)\",\"--color-550\":\"rgb(133,133,133)\",\"--color-500\":\"rgb(144,144,144)\",\"--color-450\":\"rgb(155,155,155)\",\"--color-400\":\"rgb(166,166,166)\",\"--color-350\":\"rgb(177,177,177)\",\"--color-300\":\"rgb(188,188,188)\",\"--color-250\":\"rgb(200,200,200)\",\"--color-200\":\"rgb(211,211,211)\",\"--color-150\":\"rgb(222,222,222)\",\"--color-100\":\"rgb(233,233,233)\",\"--color-050\":\"rgb(244,244,244)\",\"--color-000\":\"rgb(255,255,255)\"},\"extInfo\":{\"--color-app-background\":\"var(--color-primary-light-900-alpha-900)\",\"--color-main-background\":\"rgba(255, 255, 255, 1)\",\"--background-image\":\"none\",\"--background-image-position\":\"center\",\"--background-image-size\":\"cover\",\"--background-blur\":\"0\",\"--color-btn-hide\":\"#3bc2b2\",\"--color-btn-min\":\"#85c43b\",\"--color-btn-close\":\"#fab4a0\",\"--color-badge-primary\":\"var(--color-primary)\",\"--color-badge-secondary\":\"#5cbf9b\",\"--color-badge-tertiary\":\"#5cbf9b\"}}},{\"id\":\"blue_plus\",\"name\":\"蛋雅深蓝\",\"isDark\":false,\"isCustom\":false,\"config\":{\"themeColors\":{\"--color-primary\":\"rgb(77, 131, 175)\",\"--color-primary-dark-100\":\"rgb(69,118,158)\",\"--color-primary-dark-100-alpha-100\":\"rgba(69, 118, 158, 0.90)\",\"--color-primary-alpha-100\":\"rgba(77, 131, 175, 0.90)\",\"--color-primary-dark-100-alpha-200\":\"rgba(69, 118, 158, 0.80)\",\"--color-primary-alpha-200\":\"rgba(77, 131, 175, 0.80)\",\"--color-primary-dark-100-alpha-300\":\"rgba(69, 118, 158, 0.70)\",\"--color-primary-alpha-300\":\"rgba(77, 131, 175, 0.70)\",\"--color-primary-dark-100-alpha-400\":\"rgba(69, 118, 158, 0.60)\",\"--color-primary-alpha-400\":\"rgba(77, 131, 175, 0.60)\",\"--color-primary-dark-100-alpha-500\":\"rgba(69, 118, 158, 0.50)\",\"--color-primary-alpha-500\":\"rgba(77, 131, 175, 0.50)\",\"--color-primary-dark-100-alpha-600\":\"rgba(69, 118, 158, 0.40)\",\"--color-primary-alpha-600\":\"rgba(77, 131, 175, 0.40)\",\"--color-primary-dark-100-alpha-700\":\"rgba(69, 118, 158, 0.30)\",\"--color-primary-alpha-700\":\"rgba(77, 131, 175, 0.30)\",\"--color-primary-dark-100-alpha-800\":\"rgba(69, 118, 158, 0.20)\",\"--color-primary-alpha-800\":\"rgba(77, 131, 175, 0.20)\",\"--color-primary-dark-100-alpha-900\":\"rgba(69, 118, 158, 0.10)\",\"--color-primary-alpha-900\":\"rgba(77, 131, 175, 0.10)\",\"--color-primary-dark-200\":\"rgb(62,106,142)\",\"--color-primary-dark-200-alpha-100\":\"rgba(62, 106, 142, 0.90)\",\"--color-primary-dark-200-alpha-200\":\"rgba(62, 106, 142, 0.80)\",\"--color-primary-dark-200-alpha-300\":\"rgba(62, 106, 142, 0.70)\",\"--color-primary-dark-200-alpha-400\":\"rgba(62, 106, 142, 0.60)\",\"--color-primary-dark-200-alpha-500\":\"rgba(62, 106, 142, 0.50)\",\"--color-primary-dark-200-alpha-600\":\"rgba(62, 106, 142, 0.40)\",\"--color-primary-dark-200-alpha-700\":\"rgba(62, 106, 142, 0.30)\",\"--color-primary-dark-200-alpha-800\":\"rgba(62, 106, 142, 0.20)\",\"--color-primary-dark-200-alpha-900\":\"rgba(62, 106, 142, 0.10)\",\"--color-primary-dark-300\":\"rgb(56,95,128)\",\"--color-primary-dark-300-alpha-100\":\"rgba(56, 95, 128, 0.90)\",\"--color-primary-dark-300-alpha-200\":\"rgba(56, 95, 128, 0.80)\",\"--color-primary-dark-300-alpha-300\":\"rgba(56, 95, 128, 0.70)\",\"--color-primary-dark-300-alpha-400\":\"rgba(56, 95, 128, 0.60)\",\"--color-primary-dark-300-alpha-500\":\"rgba(56, 95, 128, 0.50)\",\"--color-primary-dark-300-alpha-600\":\"rgba(56, 95, 128, 0.40)\",\"--color-primary-dark-300-alpha-700\":\"rgba(56, 95, 128, 0.30)\",\"--color-primary-dark-300-alpha-800\":\"rgba(56, 95, 128, 0.20)\",\"--color-primary-dark-300-alpha-900\":\"rgba(56, 95, 128, 0.10)\",\"--color-primary-dark-400\":\"rgb(50,86,115)\",\"--color-primary-dark-400-alpha-100\":\"rgba(50, 86, 115, 0.90)\",\"--color-primary-dark-400-alpha-200\":\"rgba(50, 86, 115, 0.80)\",\"--color-primary-dark-400-alpha-300\":\"rgba(50, 86, 115, 0.70)\",\"--color-primary-dark-400-alpha-400\":\"rgba(50, 86, 115, 0.60)\",\"--color-primary-dark-400-alpha-500\":\"rgba(50, 86, 115, 0.50)\",\"--color-primary-dark-400-alpha-600\":\"rgba(50, 86, 115, 0.40)\",\"--color-primary-dark-400-alpha-700\":\"rgba(50, 86, 115, 0.30)\",\"--color-primary-dark-400-alpha-800\":\"rgba(50, 86, 115, 0.20)\",\"--color-primary-dark-400-alpha-900\":\"rgba(50, 86, 115, 0.10)\",\"--color-primary-dark-500\":\"rgb(45,77,104)\",\"--color-primary-dark-500-alpha-100\":\"rgba(45, 77, 104, 0.90)\",\"--color-primary-dark-500-alpha-200\":\"rgba(45, 77, 104, 0.80)\",\"--color-primary-dark-500-alpha-300\":\"rgba(45, 77, 104, 0.70)\",\"--color-primary-dark-500-alpha-400\":\"rgba(45, 77, 104, 0.60)\",\"--color-primary-dark-500-alpha-500\":\"rgba(45, 77, 104, 0.50)\",\"--color-primary-dark-500-alpha-600\":\"rgba(45, 77, 104, 0.40)\",\"--color-primary-dark-500-alpha-700\":\"rgba(45, 77, 104, 0.30)\",\"--color-primary-dark-500-alpha-800\":\"rgba(45, 77, 104, 0.20)\",\"--color-primary-dark-500-alpha-900\":\"rgba(45, 77, 104, 0.10)\",\"--color-primary-dark-600\":\"rgb(41,69,94)\",\"--color-primary-dark-600-alpha-100\":\"rgba(41, 69, 94, 0.90)\",\"--color-primary-dark-600-alpha-200\":\"rgba(41, 69, 94, 0.80)\",\"--color-primary-dark-600-alpha-300\":\"rgba(41, 69, 94, 0.70)\",\"--color-primary-dark-600-alpha-400\":\"rgba(41, 69, 94, 0.60)\",\"--color-primary-dark-600-alpha-500\":\"rgba(41, 69, 94, 0.50)\",\"--color-primary-dark-600-alpha-600\":\"rgba(41, 69, 94, 0.40)\",\"--color-primary-dark-600-alpha-700\":\"rgba(41, 69, 94, 0.30)\",\"--color-primary-dark-600-alpha-800\":\"rgba(41, 69, 94, 0.20)\",\"--color-primary-dark-600-alpha-900\":\"rgba(41, 69, 94, 0.10)\",\"--color-primary-dark-700\":\"rgb(37,62,85)\",\"--color-primary-dark-700-alpha-100\":\"rgba(37, 62, 85, 0.90)\",\"--color-primary-dark-700-alpha-200\":\"rgba(37, 62, 85, 0.80)\",\"--color-primary-dark-700-alpha-300\":\"rgba(37, 62, 85, 0.70)\",\"--color-primary-dark-700-alpha-400\":\"rgba(37, 62, 85, 0.60)\",\"--color-primary-dark-700-alpha-500\":\"rgba(37, 62, 85, 0.50)\",\"--color-primary-dark-700-alpha-600\":\"rgba(37, 62, 85, 0.40)\",\"--color-primary-dark-700-alpha-700\":\"rgba(37, 62, 85, 0.30)\",\"--color-primary-dark-700-alpha-800\":\"rgba(37, 62, 85, 0.20)\",\"--color-primary-dark-700-alpha-900\":\"rgba(37, 62, 85, 0.10)\",\"--color-primary-dark-800\":\"rgb(33,56,77)\",\"--color-primary-dark-800-alpha-100\":\"rgba(33, 56, 77, 0.90)\",\"--color-primary-dark-800-alpha-200\":\"rgba(33, 56, 77, 0.80)\",\"--color-primary-dark-800-alpha-300\":\"rgba(33, 56, 77, 0.70)\",\"--color-primary-dark-800-alpha-400\":\"rgba(33, 56, 77, 0.60)\",\"--color-primary-dark-800-alpha-500\":\"rgba(33, 56, 77, 0.50)\",\"--color-primary-dark-800-alpha-600\":\"rgba(33, 56, 77, 0.40)\",\"--color-primary-dark-800-alpha-700\":\"rgba(33, 56, 77, 0.30)\",\"--color-primary-dark-800-alpha-800\":\"rgba(33, 56, 77, 0.20)\",\"--color-primary-dark-800-alpha-900\":\"rgba(33, 56, 77, 0.10)\",\"--color-primary-dark-900\":\"rgb(30,50,69)\",\"--color-primary-dark-900-alpha-100\":\"rgba(30, 50, 69, 0.90)\",\"--color-primary-dark-900-alpha-200\":\"rgba(30, 50, 69, 0.80)\",\"--color-primary-dark-900-alpha-300\":\"rgba(30, 50, 69, 0.70)\",\"--color-primary-dark-900-alpha-400\":\"rgba(30, 50, 69, 0.60)\",\"--color-primary-dark-900-alpha-500\":\"rgba(30, 50, 69, 0.50)\",\"--color-primary-dark-900-alpha-600\":\"rgba(30, 50, 69, 0.40)\",\"--color-primary-dark-900-alpha-700\":\"rgba(30, 50, 69, 0.30)\",\"--color-primary-dark-900-alpha-800\":\"rgba(30, 50, 69, 0.20)\",\"--color-primary-dark-900-alpha-900\":\"rgba(30, 50, 69, 0.10)\",\"--color-primary-dark-1000\":\"rgb(27,45,62)\",\"--color-primary-dark-1000-alpha-100\":\"rgba(27, 45, 62, 0.90)\",\"--color-primary-dark-1000-alpha-200\":\"rgba(27, 45, 62, 0.80)\",\"--color-primary-dark-1000-alpha-300\":\"rgba(27, 45, 62, 0.70)\",\"--color-primary-dark-1000-alpha-400\":\"rgba(27, 45, 62, 0.60)\",\"--color-primary-dark-1000-alpha-500\":\"rgba(27, 45, 62, 0.50)\",\"--color-primary-dark-1000-alpha-600\":\"rgba(27, 45, 62, 0.40)\",\"--color-primary-dark-1000-alpha-700\":\"rgba(27, 45, 62, 0.30)\",\"--color-primary-dark-1000-alpha-800\":\"rgba(27, 45, 62, 0.20)\",\"--color-primary-dark-1000-alpha-900\":\"rgba(27, 45, 62, 0.10)\",\"--color-primary-light-100\":\"rgb(113,156,191)\",\"--color-primary-light-100-alpha-100\":\"rgba(113, 156, 191, 0.90)\",\"--color-primary-light-100-alpha-200\":\"rgba(113, 156, 191, 0.80)\",\"--color-primary-light-100-alpha-300\":\"rgba(113, 156, 191, 0.70)\",\"--color-primary-light-100-alpha-400\":\"rgba(113, 156, 191, 0.60)\",\"--color-primary-light-100-alpha-500\":\"rgba(113, 156, 191, 0.50)\",\"--color-primary-light-100-alpha-600\":\"rgba(113, 156, 191, 0.40)\",\"--color-primary-light-100-alpha-700\":\"rgba(113, 156, 191, 0.30)\",\"--color-primary-light-100-alpha-800\":\"rgba(113, 156, 191, 0.20)\",\"--color-primary-light-100-alpha-900\":\"rgba(113, 156, 191, 0.10)\",\"--color-primary-light-200\":\"rgb(141,176,204)\",\"--color-primary-light-200-alpha-100\":\"rgba(141, 176, 204, 0.90)\",\"--color-primary-light-200-alpha-200\":\"rgba(141, 176, 204, 0.80)\",\"--color-primary-light-200-alpha-300\":\"rgba(141, 176, 204, 0.70)\",\"--color-primary-light-200-alpha-400\":\"rgba(141, 176, 204, 0.60)\",\"--color-primary-light-200-alpha-500\":\"rgba(141, 176, 204, 0.50)\",\"--color-primary-light-200-alpha-600\":\"rgba(141, 176, 204, 0.40)\",\"--color-primary-light-200-alpha-700\":\"rgba(141, 176, 204, 0.30)\",\"--color-primary-light-200-alpha-800\":\"rgba(141, 176, 204, 0.20)\",\"--color-primary-light-200-alpha-900\":\"rgba(141, 176, 204, 0.10)\",\"--color-primary-light-300\":\"rgb(164,192,214)\",\"--color-primary-light-300-alpha-100\":\"rgba(164, 192, 214, 0.90)\",\"--color-primary-light-300-alpha-200\":\"rgba(164, 192, 214, 0.80)\",\"--color-primary-light-300-alpha-300\":\"rgba(164, 192, 214, 0.70)\",\"--color-primary-light-300-alpha-400\":\"rgba(164, 192, 214, 0.60)\",\"--color-primary-light-300-alpha-500\":\"rgba(164, 192, 214, 0.50)\",\"--color-primary-light-300-alpha-600\":\"rgba(164, 192, 214, 0.40)\",\"--color-primary-light-300-alpha-700\":\"rgba(164, 192, 214, 0.30)\",\"--color-primary-light-300-alpha-800\":\"rgba(164, 192, 214, 0.20)\",\"--color-primary-light-300-alpha-900\":\"rgba(164, 192, 214, 0.10)\",\"--color-primary-light-400\":\"rgb(182,205,222)\",\"--color-primary-light-400-alpha-100\":\"rgba(182, 205, 222, 0.90)\",\"--color-primary-light-400-alpha-200\":\"rgba(182, 205, 222, 0.80)\",\"--color-primary-light-400-alpha-300\":\"rgba(182, 205, 222, 0.70)\",\"--color-primary-light-400-alpha-400\":\"rgba(182, 205, 222, 0.60)\",\"--color-primary-light-400-alpha-500\":\"rgba(182, 205, 222, 0.50)\",\"--color-primary-light-400-alpha-600\":\"rgba(182, 205, 222, 0.40)\",\"--color-primary-light-400-alpha-700\":\"rgba(182, 205, 222, 0.30)\",\"--color-primary-light-400-alpha-800\":\"rgba(182, 205, 222, 0.20)\",\"--color-primary-light-400-alpha-900\":\"rgba(182, 205, 222, 0.10)\",\"--color-primary-light-500\":\"rgb(197,215,229)\",\"--color-primary-light-500-alpha-100\":\"rgba(197, 215, 229, 0.90)\",\"--color-primary-light-500-alpha-200\":\"rgba(197, 215, 229, 0.80)\",\"--color-primary-light-500-alpha-300\":\"rgba(197, 215, 229, 0.70)\",\"--color-primary-light-500-alpha-400\":\"rgba(197, 215, 229, 0.60)\",\"--color-primary-light-500-alpha-500\":\"rgba(197, 215, 229, 0.50)\",\"--color-primary-light-500-alpha-600\":\"rgba(197, 215, 229, 0.40)\",\"--color-primary-light-500-alpha-700\":\"rgba(197, 215, 229, 0.30)\",\"--color-primary-light-500-alpha-800\":\"rgba(197, 215, 229, 0.20)\",\"--color-primary-light-500-alpha-900\":\"rgba(197, 215, 229, 0.10)\",\"--color-primary-light-600\":\"rgb(209,223,234)\",\"--color-primary-light-600-alpha-100\":\"rgba(209, 223, 234, 0.90)\",\"--color-primary-light-600-alpha-200\":\"rgba(209, 223, 234, 0.80)\",\"--color-primary-light-600-alpha-300\":\"rgba(209, 223, 234, 0.70)\",\"--color-primary-light-600-alpha-400\":\"rgba(209, 223, 234, 0.60)\",\"--color-primary-light-600-alpha-500\":\"rgba(209, 223, 234, 0.50)\",\"--color-primary-light-600-alpha-600\":\"rgba(209, 223, 234, 0.40)\",\"--color-primary-light-600-alpha-700\":\"rgba(209, 223, 234, 0.30)\",\"--color-primary-light-600-alpha-800\":\"rgba(209, 223, 234, 0.20)\",\"--color-primary-light-600-alpha-900\":\"rgba(209, 223, 234, 0.10)\",\"--color-primary-light-700\":\"rgb(218,229,238)\",\"--color-primary-light-700-alpha-100\":\"rgba(218, 229, 238, 0.90)\",\"--color-primary-light-700-alpha-200\":\"rgba(218, 229, 238, 0.80)\",\"--color-primary-light-700-alpha-300\":\"rgba(218, 229, 238, 0.70)\",\"--color-primary-light-700-alpha-400\":\"rgba(218, 229, 238, 0.60)\",\"--color-primary-light-700-alpha-500\":\"rgba(218, 229, 238, 0.50)\",\"--color-primary-light-700-alpha-600\":\"rgba(218, 229, 238, 0.40)\",\"--color-primary-light-700-alpha-700\":\"rgba(218, 229, 238, 0.30)\",\"--color-primary-light-700-alpha-800\":\"rgba(218, 229, 238, 0.20)\",\"--color-primary-light-700-alpha-900\":\"rgba(218, 229, 238, 0.10)\",\"--color-primary-light-800\":\"rgb(225,234,241)\",\"--color-primary-light-800-alpha-100\":\"rgba(225, 234, 241, 0.90)\",\"--color-primary-light-800-alpha-200\":\"rgba(225, 234, 241, 0.80)\",\"--color-primary-light-800-alpha-300\":\"rgba(225, 234, 241, 0.70)\",\"--color-primary-light-800-alpha-400\":\"rgba(225, 234, 241, 0.60)\",\"--color-primary-light-800-alpha-500\":\"rgba(225, 234, 241, 0.50)\",\"--color-primary-light-800-alpha-600\":\"rgba(225, 234, 241, 0.40)\",\"--color-primary-light-800-alpha-700\":\"rgba(225, 234, 241, 0.30)\",\"--color-primary-light-800-alpha-800\":\"rgba(225, 234, 241, 0.20)\",\"--color-primary-light-800-alpha-900\":\"rgba(225, 234, 241, 0.10)\",\"--color-primary-light-900\":\"rgb(231,238,244)\",\"--color-primary-light-900-alpha-100\":\"rgba(231, 238, 244, 0.90)\",\"--color-primary-light-900-alpha-200\":\"rgba(231, 238, 244, 0.80)\",\"--color-primary-light-900-alpha-300\":\"rgba(231, 238, 244, 0.70)\",\"--color-primary-light-900-alpha-400\":\"rgba(231, 238, 244, 0.60)\",\"--color-primary-light-900-alpha-500\":\"rgba(231, 238, 244, 0.50)\",\"--color-primary-light-900-alpha-600\":\"rgba(231, 238, 244, 0.40)\",\"--color-primary-light-900-alpha-700\":\"rgba(231, 238, 244, 0.30)\",\"--color-primary-light-900-alpha-800\":\"rgba(231, 238, 244, 0.20)\",\"--color-primary-light-900-alpha-900\":\"rgba(231, 238, 244, 0.10)\",\"--color-primary-light-1000\":\"rgb(255,255,255)\",\"--color-primary-light-1000-alpha-100\":\"rgba(255, 255, 255, 0.90)\",\"--color-primary-light-1000-alpha-200\":\"rgba(255, 255, 255, 0.80)\",\"--color-primary-light-1000-alpha-300\":\"rgba(255, 255, 255, 0.70)\",\"--color-primary-light-1000-alpha-400\":\"rgba(255, 255, 255, 0.60)\",\"--color-primary-light-1000-alpha-500\":\"rgba(255, 255, 255, 0.50)\",\"--color-primary-light-1000-alpha-600\":\"rgba(255, 255, 255, 0.40)\",\"--color-primary-light-1000-alpha-700\":\"rgba(255, 255, 255, 0.30)\",\"--color-primary-light-1000-alpha-800\":\"rgba(255, 255, 255, 0.20)\",\"--color-primary-light-1000-alpha-900\":\"rgba(255, 255, 255, 0.10)\",\"--color-theme\":\"rgb(77, 131, 175)\",\"--color-1000\":\"rgb(33, 33, 33)\",\"--color-950\":\"rgb(44,44,44)\",\"--color-900\":\"rgb(55,55,55)\",\"--color-850\":\"rgb(66,66,66)\",\"--color-800\":\"rgb(77,77,77)\",\"--color-750\":\"rgb(89,89,89)\",\"--color-700\":\"rgb(100,100,100)\",\"--color-650\":\"rgb(111,111,111)\",\"--color-600\":\"rgb(122,122,122)\",\"--color-550\":\"rgb(133,133,133)\",\"--color-500\":\"rgb(144,144,144)\",\"--color-450\":\"rgb(155,155,155)\",\"--color-400\":\"rgb(166,166,166)\",\"--color-350\":\"rgb(177,177,177)\",\"--color-300\":\"rgb(188,188,188)\",\"--color-250\":\"rgb(200,200,200)\",\"--color-200\":\"rgb(211,211,211)\",\"--color-150\":\"rgb(222,222,222)\",\"--color-100\":\"rgb(233,233,233)\",\"--color-050\":\"rgb(244,244,244)\",\"--color-000\":\"rgb(255,255,255)\"},\"extInfo\":{\"--color-app-background\":\"var(--color-primary-light-900-alpha-900)\",\"--color-main-background\":\"rgba(255, 255, 255, 1)\",\"--background-image\":\"none\",\"--background-image-position\":\"center\",\"--background-image-size\":\"cover\",\"--background-blur\":\"0\",\"--color-btn-hide\":\"#3bc2b2\",\"--color-btn-min\":\"#85c43b\",\"--color-btn-close\":\"#fab4a0\",\"--color-badge-primary\":\"var(--color-primary)\",\"--color-badge-secondary\":\"rgba(66.6, 150.7, 171, 1)\",\"--color-badge-tertiary\":\"rgba(54, 156, 231, 1)\"}}},{\"id\":\"orange\",\"name\":\"橙黄橘绿\",\"isDark\":false,\"isCustom\":false,\"config\":{\"themeColors\":{\"--color-primary\":\"rgb(245, 171, 53)\",\"--color-primary-dark-100\":\"rgb(221,154,48)\",\"--color-primary-dark-100-alpha-100\":\"rgba(221, 154, 48, 0.90)\",\"--color-primary-alpha-100\":\"rgba(245, 171, 53, 0.90)\",\"--color-primary-dark-100-alpha-200\":\"rgba(221, 154, 48, 0.80)\",\"--color-primary-alpha-200\":\"rgba(245, 171, 53, 0.80)\",\"--color-primary-dark-100-alpha-300\":\"rgba(221, 154, 48, 0.70)\",\"--color-primary-alpha-300\":\"rgba(245, 171, 53, 0.70)\",\"--color-primary-dark-100-alpha-400\":\"rgba(221, 154, 48, 0.60)\",\"--color-primary-alpha-400\":\"rgba(245, 171, 53, 0.60)\",\"--color-primary-dark-100-alpha-500\":\"rgba(221, 154, 48, 0.50)\",\"--color-primary-alpha-500\":\"rgba(245, 171, 53, 0.50)\",\"--color-primary-dark-100-alpha-600\":\"rgba(221, 154, 48, 0.40)\",\"--color-primary-alpha-600\":\"rgba(245, 171, 53, 0.40)\",\"--color-primary-dark-100-alpha-700\":\"rgba(221, 154, 48, 0.30)\",\"--color-primary-alpha-700\":\"rgba(245, 171, 53, 0.30)\",\"--color-primary-dark-100-alpha-800\":\"rgba(221, 154, 48, 0.20)\",\"--color-primary-alpha-800\":\"rgba(245, 171, 53, 0.20)\",\"--color-primary-dark-100-alpha-900\":\"rgba(221, 154, 48, 0.10)\",\"--color-primary-alpha-900\":\"rgba(245, 171, 53, 0.10)\",\"--color-primary-dark-200\":\"rgb(199,139,43)\",\"--color-primary-dark-200-alpha-100\":\"rgba(199, 139, 43, 0.90)\",\"--color-primary-dark-200-alpha-200\":\"rgba(199, 139, 43, 0.80)\",\"--color-primary-dark-200-alpha-300\":\"rgba(199, 139, 43, 0.70)\",\"--color-primary-dark-200-alpha-400\":\"rgba(199, 139, 43, 0.60)\",\"--color-primary-dark-200-alpha-500\":\"rgba(199, 139, 43, 0.50)\",\"--color-primary-dark-200-alpha-600\":\"rgba(199, 139, 43, 0.40)\",\"--color-primary-dark-200-alpha-700\":\"rgba(199, 139, 43, 0.30)\",\"--color-primary-dark-200-alpha-800\":\"rgba(199, 139, 43, 0.20)\",\"--color-primary-dark-200-alpha-900\":\"rgba(199, 139, 43, 0.10)\",\"--color-primary-dark-300\":\"rgb(179,125,39)\",\"--color-primary-dark-300-alpha-100\":\"rgba(179, 125, 39, 0.90)\",\"--color-primary-dark-300-alpha-200\":\"rgba(179, 125, 39, 0.80)\",\"--color-primary-dark-300-alpha-300\":\"rgba(179, 125, 39, 0.70)\",\"--color-primary-dark-300-alpha-400\":\"rgba(179, 125, 39, 0.60)\",\"--color-primary-dark-300-alpha-500\":\"rgba(179, 125, 39, 0.50)\",\"--color-primary-dark-300-alpha-600\":\"rgba(179, 125, 39, 0.40)\",\"--color-primary-dark-300-alpha-700\":\"rgba(179, 125, 39, 0.30)\",\"--color-primary-dark-300-alpha-800\":\"rgba(179, 125, 39, 0.20)\",\"--color-primary-dark-300-alpha-900\":\"rgba(179, 125, 39, 0.10)\",\"--color-primary-dark-400\":\"rgb(161,113,35)\",\"--color-primary-dark-400-alpha-100\":\"rgba(161, 113, 35, 0.90)\",\"--color-primary-dark-400-alpha-200\":\"rgba(161, 113, 35, 0.80)\",\"--color-primary-dark-400-alpha-300\":\"rgba(161, 113, 35, 0.70)\",\"--color-primary-dark-400-alpha-400\":\"rgba(161, 113, 35, 0.60)\",\"--color-primary-dark-400-alpha-500\":\"rgba(161, 113, 35, 0.50)\",\"--color-primary-dark-400-alpha-600\":\"rgba(161, 113, 35, 0.40)\",\"--color-primary-dark-400-alpha-700\":\"rgba(161, 113, 35, 0.30)\",\"--color-primary-dark-400-alpha-800\":\"rgba(161, 113, 35, 0.20)\",\"--color-primary-dark-400-alpha-900\":\"rgba(161, 113, 35, 0.10)\",\"--color-primary-dark-500\":\"rgb(145,102,32)\",\"--color-primary-dark-500-alpha-100\":\"rgba(145, 102, 32, 0.90)\",\"--color-primary-dark-500-alpha-200\":\"rgba(145, 102, 32, 0.80)\",\"--color-primary-dark-500-alpha-300\":\"rgba(145, 102, 32, 0.70)\",\"--color-primary-dark-500-alpha-400\":\"rgba(145, 102, 32, 0.60)\",\"--color-primary-dark-500-alpha-500\":\"rgba(145, 102, 32, 0.50)\",\"--color-primary-dark-500-alpha-600\":\"rgba(145, 102, 32, 0.40)\",\"--color-primary-dark-500-alpha-700\":\"rgba(145, 102, 32, 0.30)\",\"--color-primary-dark-500-alpha-800\":\"rgba(145, 102, 32, 0.20)\",\"--color-primary-dark-500-alpha-900\":\"rgba(145, 102, 32, 0.10)\",\"--color-primary-dark-600\":\"rgb(131,92,29)\",\"--color-primary-dark-600-alpha-100\":\"rgba(131, 92, 29, 0.90)\",\"--color-primary-dark-600-alpha-200\":\"rgba(131, 92, 29, 0.80)\",\"--color-primary-dark-600-alpha-300\":\"rgba(131, 92, 29, 0.70)\",\"--color-primary-dark-600-alpha-400\":\"rgba(131, 92, 29, 0.60)\",\"--color-primary-dark-600-alpha-500\":\"rgba(131, 92, 29, 0.50)\",\"--color-primary-dark-600-alpha-600\":\"rgba(131, 92, 29, 0.40)\",\"--color-primary-dark-600-alpha-700\":\"rgba(131, 92, 29, 0.30)\",\"--color-primary-dark-600-alpha-800\":\"rgba(131, 92, 29, 0.20)\",\"--color-primary-dark-600-alpha-900\":\"rgba(131, 92, 29, 0.10)\",\"--color-primary-dark-700\":\"rgb(118,83,26)\",\"--color-primary-dark-700-alpha-100\":\"rgba(118, 83, 26, 0.90)\",\"--color-primary-dark-700-alpha-200\":\"rgba(118, 83, 26, 0.80)\",\"--color-primary-dark-700-alpha-300\":\"rgba(118, 83, 26, 0.70)\",\"--color-primary-dark-700-alpha-400\":\"rgba(118, 83, 26, 0.60)\",\"--color-primary-dark-700-alpha-500\":\"rgba(118, 83, 26, 0.50)\",\"--color-primary-dark-700-alpha-600\":\"rgba(118, 83, 26, 0.40)\",\"--color-primary-dark-700-alpha-700\":\"rgba(118, 83, 26, 0.30)\",\"--color-primary-dark-700-alpha-800\":\"rgba(118, 83, 26, 0.20)\",\"--color-primary-dark-700-alpha-900\":\"rgba(118, 83, 26, 0.10)\",\"--color-primary-dark-800\":\"rgb(106,75,23)\",\"--color-primary-dark-800-alpha-100\":\"rgba(106, 75, 23, 0.90)\",\"--color-primary-dark-800-alpha-200\":\"rgba(106, 75, 23, 0.80)\",\"--color-primary-dark-800-alpha-300\":\"rgba(106, 75, 23, 0.70)\",\"--color-primary-dark-800-alpha-400\":\"rgba(106, 75, 23, 0.60)\",\"--color-primary-dark-800-alpha-500\":\"rgba(106, 75, 23, 0.50)\",\"--color-primary-dark-800-alpha-600\":\"rgba(106, 75, 23, 0.40)\",\"--color-primary-dark-800-alpha-700\":\"rgba(106, 75, 23, 0.30)\",\"--color-primary-dark-800-alpha-800\":\"rgba(106, 75, 23, 0.20)\",\"--color-primary-dark-800-alpha-900\":\"rgba(106, 75, 23, 0.10)\",\"--color-primary-dark-900\":\"rgb(95,68,21)\",\"--color-primary-dark-900-alpha-100\":\"rgba(95, 68, 21, 0.90)\",\"--color-primary-dark-900-alpha-200\":\"rgba(95, 68, 21, 0.80)\",\"--color-primary-dark-900-alpha-300\":\"rgba(95, 68, 21, 0.70)\",\"--color-primary-dark-900-alpha-400\":\"rgba(95, 68, 21, 0.60)\",\"--color-primary-dark-900-alpha-500\":\"rgba(95, 68, 21, 0.50)\",\"--color-primary-dark-900-alpha-600\":\"rgba(95, 68, 21, 0.40)\",\"--color-primary-dark-900-alpha-700\":\"rgba(95, 68, 21, 0.30)\",\"--color-primary-dark-900-alpha-800\":\"rgba(95, 68, 21, 0.20)\",\"--color-primary-dark-900-alpha-900\":\"rgba(95, 68, 21, 0.10)\",\"--color-primary-dark-1000\":\"rgb(86,61,19)\",\"--color-primary-dark-1000-alpha-100\":\"rgba(86, 61, 19, 0.90)\",\"--color-primary-dark-1000-alpha-200\":\"rgba(86, 61, 19, 0.80)\",\"--color-primary-dark-1000-alpha-300\":\"rgba(86, 61, 19, 0.70)\",\"--color-primary-dark-1000-alpha-400\":\"rgba(86, 61, 19, 0.60)\",\"--color-primary-dark-1000-alpha-500\":\"rgba(86, 61, 19, 0.50)\",\"--color-primary-dark-1000-alpha-600\":\"rgba(86, 61, 19, 0.40)\",\"--color-primary-dark-1000-alpha-700\":\"rgba(86, 61, 19, 0.30)\",\"--color-primary-dark-1000-alpha-800\":\"rgba(86, 61, 19, 0.20)\",\"--color-primary-dark-1000-alpha-900\":\"rgba(86, 61, 19, 0.10)\",\"--color-primary-light-100\":\"rgb(247,188,93)\",\"--color-primary-light-100-alpha-100\":\"rgba(247, 188, 93, 0.90)\",\"--color-primary-light-100-alpha-200\":\"rgba(247, 188, 93, 0.80)\",\"--color-primary-light-100-alpha-300\":\"rgba(247, 188, 93, 0.70)\",\"--color-primary-light-100-alpha-400\":\"rgba(247, 188, 93, 0.60)\",\"--color-primary-light-100-alpha-500\":\"rgba(247, 188, 93, 0.50)\",\"--color-primary-light-100-alpha-600\":\"rgba(247, 188, 93, 0.40)\",\"--color-primary-light-100-alpha-700\":\"rgba(247, 188, 93, 0.30)\",\"--color-primary-light-100-alpha-800\":\"rgba(247, 188, 93, 0.20)\",\"--color-primary-light-100-alpha-900\":\"rgba(247, 188, 93, 0.10)\",\"--color-primary-light-200\":\"rgb(249,201,125)\",\"--color-primary-light-200-alpha-100\":\"rgba(249, 201, 125, 0.90)\",\"--color-primary-light-200-alpha-200\":\"rgba(249, 201, 125, 0.80)\",\"--color-primary-light-200-alpha-300\":\"rgba(249, 201, 125, 0.70)\",\"--color-primary-light-200-alpha-400\":\"rgba(249, 201, 125, 0.60)\",\"--color-primary-light-200-alpha-500\":\"rgba(249, 201, 125, 0.50)\",\"--color-primary-light-200-alpha-600\":\"rgba(249, 201, 125, 0.40)\",\"--color-primary-light-200-alpha-700\":\"rgba(249, 201, 125, 0.30)\",\"--color-primary-light-200-alpha-800\":\"rgba(249, 201, 125, 0.20)\",\"--color-primary-light-200-alpha-900\":\"rgba(249, 201, 125, 0.10)\",\"--color-primary-light-300\":\"rgb(250,212,151)\",\"--color-primary-light-300-alpha-100\":\"rgba(250, 212, 151, 0.90)\",\"--color-primary-light-300-alpha-200\":\"rgba(250, 212, 151, 0.80)\",\"--color-primary-light-300-alpha-300\":\"rgba(250, 212, 151, 0.70)\",\"--color-primary-light-300-alpha-400\":\"rgba(250, 212, 151, 0.60)\",\"--color-primary-light-300-alpha-500\":\"rgba(250, 212, 151, 0.50)\",\"--color-primary-light-300-alpha-600\":\"rgba(250, 212, 151, 0.40)\",\"--color-primary-light-300-alpha-700\":\"rgba(250, 212, 151, 0.30)\",\"--color-primary-light-300-alpha-800\":\"rgba(250, 212, 151, 0.20)\",\"--color-primary-light-300-alpha-900\":\"rgba(250, 212, 151, 0.10)\",\"--color-primary-light-400\":\"rgb(251,221,172)\",\"--color-primary-light-400-alpha-100\":\"rgba(251, 221, 172, 0.90)\",\"--color-primary-light-400-alpha-200\":\"rgba(251, 221, 172, 0.80)\",\"--color-primary-light-400-alpha-300\":\"rgba(251, 221, 172, 0.70)\",\"--color-primary-light-400-alpha-400\":\"rgba(251, 221, 172, 0.60)\",\"--color-primary-light-400-alpha-500\":\"rgba(251, 221, 172, 0.50)\",\"--color-primary-light-400-alpha-600\":\"rgba(251, 221, 172, 0.40)\",\"--color-primary-light-400-alpha-700\":\"rgba(251, 221, 172, 0.30)\",\"--color-primary-light-400-alpha-800\":\"rgba(251, 221, 172, 0.20)\",\"--color-primary-light-400-alpha-900\":\"rgba(251, 221, 172, 0.10)\",\"--color-primary-light-500\":\"rgb(252,228,189)\",\"--color-primary-light-500-alpha-100\":\"rgba(252, 228, 189, 0.90)\",\"--color-primary-light-500-alpha-200\":\"rgba(252, 228, 189, 0.80)\",\"--color-primary-light-500-alpha-300\":\"rgba(252, 228, 189, 0.70)\",\"--color-primary-light-500-alpha-400\":\"rgba(252, 228, 189, 0.60)\",\"--color-primary-light-500-alpha-500\":\"rgba(252, 228, 189, 0.50)\",\"--color-primary-light-500-alpha-600\":\"rgba(252, 228, 189, 0.40)\",\"--color-primary-light-500-alpha-700\":\"rgba(252, 228, 189, 0.30)\",\"--color-primary-light-500-alpha-800\":\"rgba(252, 228, 189, 0.20)\",\"--color-primary-light-500-alpha-900\":\"rgba(252, 228, 189, 0.10)\",\"--color-primary-light-600\":\"rgb(253,233,202)\",\"--color-primary-light-600-alpha-100\":\"rgba(253, 233, 202, 0.90)\",\"--color-primary-light-600-alpha-200\":\"rgba(253, 233, 202, 0.80)\",\"--color-primary-light-600-alpha-300\":\"rgba(253, 233, 202, 0.70)\",\"--color-primary-light-600-alpha-400\":\"rgba(253, 233, 202, 0.60)\",\"--color-primary-light-600-alpha-500\":\"rgba(253, 233, 202, 0.50)\",\"--color-primary-light-600-alpha-600\":\"rgba(253, 233, 202, 0.40)\",\"--color-primary-light-600-alpha-700\":\"rgba(253, 233, 202, 0.30)\",\"--color-primary-light-600-alpha-800\":\"rgba(253, 233, 202, 0.20)\",\"--color-primary-light-600-alpha-900\":\"rgba(253, 233, 202, 0.10)\",\"--color-primary-light-700\":\"rgb(253,237,213)\",\"--color-primary-light-700-alpha-100\":\"rgba(253, 237, 213, 0.90)\",\"--color-primary-light-700-alpha-200\":\"rgba(253, 237, 213, 0.80)\",\"--color-primary-light-700-alpha-300\":\"rgba(253, 237, 213, 0.70)\",\"--color-primary-light-700-alpha-400\":\"rgba(253, 237, 213, 0.60)\",\"--color-primary-light-700-alpha-500\":\"rgba(253, 237, 213, 0.50)\",\"--color-primary-light-700-alpha-600\":\"rgba(253, 237, 213, 0.40)\",\"--color-primary-light-700-alpha-700\":\"rgba(253, 237, 213, 0.30)\",\"--color-primary-light-700-alpha-800\":\"rgba(253, 237, 213, 0.20)\",\"--color-primary-light-700-alpha-900\":\"rgba(253, 237, 213, 0.10)\",\"--color-primary-light-800\":\"rgb(253,241,221)\",\"--color-primary-light-800-alpha-100\":\"rgba(253, 241, 221, 0.90)\",\"--color-primary-light-800-alpha-200\":\"rgba(253, 241, 221, 0.80)\",\"--color-primary-light-800-alpha-300\":\"rgba(253, 241, 221, 0.70)\",\"--color-primary-light-800-alpha-400\":\"rgba(253, 241, 221, 0.60)\",\"--color-primary-light-800-alpha-500\":\"rgba(253, 241, 221, 0.50)\",\"--color-primary-light-800-alpha-600\":\"rgba(253, 241, 221, 0.40)\",\"--color-primary-light-800-alpha-700\":\"rgba(253, 241, 221, 0.30)\",\"--color-primary-light-800-alpha-800\":\"rgba(253, 241, 221, 0.20)\",\"--color-primary-light-800-alpha-900\":\"rgba(253, 241, 221, 0.10)\",\"--color-primary-light-900\":\"rgb(253,244,228)\",\"--color-primary-light-900-alpha-100\":\"rgba(253, 244, 228, 0.90)\",\"--color-primary-light-900-alpha-200\":\"rgba(253, 244, 228, 0.80)\",\"--color-primary-light-900-alpha-300\":\"rgba(253, 244, 228, 0.70)\",\"--color-primary-light-900-alpha-400\":\"rgba(253, 244, 228, 0.60)\",\"--color-primary-light-900-alpha-500\":\"rgba(253, 244, 228, 0.50)\",\"--color-primary-light-900-alpha-600\":\"rgba(253, 244, 228, 0.40)\",\"--color-primary-light-900-alpha-700\":\"rgba(253, 244, 228, 0.30)\",\"--color-primary-light-900-alpha-800\":\"rgba(253, 244, 228, 0.20)\",\"--color-primary-light-900-alpha-900\":\"rgba(253, 244, 228, 0.10)\",\"--color-primary-light-1000\":\"rgb(255,255,255)\",\"--color-primary-light-1000-alpha-100\":\"rgba(255, 255, 255, 0.90)\",\"--color-primary-light-1000-alpha-200\":\"rgba(255, 255, 255, 0.80)\",\"--color-primary-light-1000-alpha-300\":\"rgba(255, 255, 255, 0.70)\",\"--color-primary-light-1000-alpha-400\":\"rgba(255, 255, 255, 0.60)\",\"--color-primary-light-1000-alpha-500\":\"rgba(255, 255, 255, 0.50)\",\"--color-primary-light-1000-alpha-600\":\"rgba(255, 255, 255, 0.40)\",\"--color-primary-light-1000-alpha-700\":\"rgba(255, 255, 255, 0.30)\",\"--color-primary-light-1000-alpha-800\":\"rgba(255, 255, 255, 0.20)\",\"--color-primary-light-1000-alpha-900\":\"rgba(255, 255, 255, 0.10)\",\"--color-theme\":\"rgb(245, 171, 53)\",\"--color-1000\":\"rgb(33, 33, 33)\",\"--color-950\":\"rgb(44,44,44)\",\"--color-900\":\"rgb(55,55,55)\",\"--color-850\":\"rgb(66,66,66)\",\"--color-800\":\"rgb(77,77,77)\",\"--color-750\":\"rgb(89,89,89)\",\"--color-700\":\"rgb(100,100,100)\",\"--color-650\":\"rgb(111,111,111)\",\"--color-600\":\"rgb(122,122,122)\",\"--color-550\":\"rgb(133,133,133)\",\"--color-500\":\"rgb(144,144,144)\",\"--color-450\":\"rgb(155,155,155)\",\"--color-400\":\"rgb(166,166,166)\",\"--color-350\":\"rgb(177,177,177)\",\"--color-300\":\"rgb(188,188,188)\",\"--color-250\":\"rgb(200,200,200)\",\"--color-200\":\"rgb(211,211,211)\",\"--color-150\":\"rgb(222,222,222)\",\"--color-100\":\"rgb(233,233,233)\",\"--color-050\":\"rgb(244,244,244)\",\"--color-000\":\"rgb(255,255,255)\"},\"extInfo\":{\"--color-app-background\":\"var(--color-primary-light-900-alpha-900)\",\"--color-main-background\":\"rgba(255, 255, 255, 1)\",\"--background-image\":\"none\",\"--background-image-position\":\"center\",\"--background-image-size\":\"cover\",\"--background-blur\":\"0\",\"--color-btn-hide\":\"#3bc2b2\",\"--color-btn-min\":\"#85c43b\",\"--color-btn-close\":\"#fab4a0\",\"--color-badge-primary\":\"var(--color-primary)\",\"--color-badge-secondary\":\"#9ed458\",\"--color-badge-tertiary\":\"#9ed458\"}}},{\"id\":\"red\",\"name\":\"热情似火\",\"isDark\":false,\"isCustom\":false,\"config\":{\"themeColors\":{\"--color-primary\":\"rgb(214, 69, 65)\",\"--color-primary-dark-100\":\"rgb(193,62,59)\",\"--color-primary-dark-100-alpha-100\":\"rgba(193, 62, 59, 0.90)\",\"--color-primary-alpha-100\":\"rgba(214, 69, 65, 0.90)\",\"--color-primary-dark-100-alpha-200\":\"rgba(193, 62, 59, 0.80)\",\"--color-primary-alpha-200\":\"rgba(214, 69, 65, 0.80)\",\"--color-primary-dark-100-alpha-300\":\"rgba(193, 62, 59, 0.70)\",\"--color-primary-alpha-300\":\"rgba(214, 69, 65, 0.70)\",\"--color-primary-dark-100-alpha-400\":\"rgba(193, 62, 59, 0.60)\",\"--color-primary-alpha-400\":\"rgba(214, 69, 65, 0.60)\",\"--color-primary-dark-100-alpha-500\":\"rgba(193, 62, 59, 0.50)\",\"--color-primary-alpha-500\":\"rgba(214, 69, 65, 0.50)\",\"--color-primary-dark-100-alpha-600\":\"rgba(193, 62, 59, 0.40)\",\"--color-primary-alpha-600\":\"rgba(214, 69, 65, 0.40)\",\"--color-primary-dark-100-alpha-700\":\"rgba(193, 62, 59, 0.30)\",\"--color-primary-alpha-700\":\"rgba(214, 69, 65, 0.30)\",\"--color-primary-dark-100-alpha-800\":\"rgba(193, 62, 59, 0.20)\",\"--color-primary-alpha-800\":\"rgba(214, 69, 65, 0.20)\",\"--color-primary-dark-100-alpha-900\":\"rgba(193, 62, 59, 0.10)\",\"--color-primary-alpha-900\":\"rgba(214, 69, 65, 0.10)\",\"--color-primary-dark-200\":\"rgb(174,56,53)\",\"--color-primary-dark-200-alpha-100\":\"rgba(174, 56, 53, 0.90)\",\"--color-primary-dark-200-alpha-200\":\"rgba(174, 56, 53, 0.80)\",\"--color-primary-dark-200-alpha-300\":\"rgba(174, 56, 53, 0.70)\",\"--color-primary-dark-200-alpha-400\":\"rgba(174, 56, 53, 0.60)\",\"--color-primary-dark-200-alpha-500\":\"rgba(174, 56, 53, 0.50)\",\"--color-primary-dark-200-alpha-600\":\"rgba(174, 56, 53, 0.40)\",\"--color-primary-dark-200-alpha-700\":\"rgba(174, 56, 53, 0.30)\",\"--color-primary-dark-200-alpha-800\":\"rgba(174, 56, 53, 0.20)\",\"--color-primary-dark-200-alpha-900\":\"rgba(174, 56, 53, 0.10)\",\"--color-primary-dark-300\":\"rgb(157,50,48)\",\"--color-primary-dark-300-alpha-100\":\"rgba(157, 50, 48, 0.90)\",\"--color-primary-dark-300-alpha-200\":\"rgba(157, 50, 48, 0.80)\",\"--color-primary-dark-300-alpha-300\":\"rgba(157, 50, 48, 0.70)\",\"--color-primary-dark-300-alpha-400\":\"rgba(157, 50, 48, 0.60)\",\"--color-primary-dark-300-alpha-500\":\"rgba(157, 50, 48, 0.50)\",\"--color-primary-dark-300-alpha-600\":\"rgba(157, 50, 48, 0.40)\",\"--color-primary-dark-300-alpha-700\":\"rgba(157, 50, 48, 0.30)\",\"--color-primary-dark-300-alpha-800\":\"rgba(157, 50, 48, 0.20)\",\"--color-primary-dark-300-alpha-900\":\"rgba(157, 50, 48, 0.10)\",\"--color-primary-dark-400\":\"rgb(141,45,43)\",\"--color-primary-dark-400-alpha-100\":\"rgba(141, 45, 43, 0.90)\",\"--color-primary-dark-400-alpha-200\":\"rgba(141, 45, 43, 0.80)\",\"--color-primary-dark-400-alpha-300\":\"rgba(141, 45, 43, 0.70)\",\"--color-primary-dark-400-alpha-400\":\"rgba(141, 45, 43, 0.60)\",\"--color-primary-dark-400-alpha-500\":\"rgba(141, 45, 43, 0.50)\",\"--color-primary-dark-400-alpha-600\":\"rgba(141, 45, 43, 0.40)\",\"--color-primary-dark-400-alpha-700\":\"rgba(141, 45, 43, 0.30)\",\"--color-primary-dark-400-alpha-800\":\"rgba(141, 45, 43, 0.20)\",\"--color-primary-dark-400-alpha-900\":\"rgba(141, 45, 43, 0.10)\",\"--color-primary-dark-500\":\"rgb(127,41,39)\",\"--color-primary-dark-500-alpha-100\":\"rgba(127, 41, 39, 0.90)\",\"--color-primary-dark-500-alpha-200\":\"rgba(127, 41, 39, 0.80)\",\"--color-primary-dark-500-alpha-300\":\"rgba(127, 41, 39, 0.70)\",\"--color-primary-dark-500-alpha-400\":\"rgba(127, 41, 39, 0.60)\",\"--color-primary-dark-500-alpha-500\":\"rgba(127, 41, 39, 0.50)\",\"--color-primary-dark-500-alpha-600\":\"rgba(127, 41, 39, 0.40)\",\"--color-primary-dark-500-alpha-700\":\"rgba(127, 41, 39, 0.30)\",\"--color-primary-dark-500-alpha-800\":\"rgba(127, 41, 39, 0.20)\",\"--color-primary-dark-500-alpha-900\":\"rgba(127, 41, 39, 0.10)\",\"--color-primary-dark-600\":\"rgb(114,37,35)\",\"--color-primary-dark-600-alpha-100\":\"rgba(114, 37, 35, 0.90)\",\"--color-primary-dark-600-alpha-200\":\"rgba(114, 37, 35, 0.80)\",\"--color-primary-dark-600-alpha-300\":\"rgba(114, 37, 35, 0.70)\",\"--color-primary-dark-600-alpha-400\":\"rgba(114, 37, 35, 0.60)\",\"--color-primary-dark-600-alpha-500\":\"rgba(114, 37, 35, 0.50)\",\"--color-primary-dark-600-alpha-600\":\"rgba(114, 37, 35, 0.40)\",\"--color-primary-dark-600-alpha-700\":\"rgba(114, 37, 35, 0.30)\",\"--color-primary-dark-600-alpha-800\":\"rgba(114, 37, 35, 0.20)\",\"--color-primary-dark-600-alpha-900\":\"rgba(114, 37, 35, 0.10)\",\"--color-primary-dark-700\":\"rgb(103,33,32)\",\"--color-primary-dark-700-alpha-100\":\"rgba(103, 33, 32, 0.90)\",\"--color-primary-dark-700-alpha-200\":\"rgba(103, 33, 32, 0.80)\",\"--color-primary-dark-700-alpha-300\":\"rgba(103, 33, 32, 0.70)\",\"--color-primary-dark-700-alpha-400\":\"rgba(103, 33, 32, 0.60)\",\"--color-primary-dark-700-alpha-500\":\"rgba(103, 33, 32, 0.50)\",\"--color-primary-dark-700-alpha-600\":\"rgba(103, 33, 32, 0.40)\",\"--color-primary-dark-700-alpha-700\":\"rgba(103, 33, 32, 0.30)\",\"--color-primary-dark-700-alpha-800\":\"rgba(103, 33, 32, 0.20)\",\"--color-primary-dark-700-alpha-900\":\"rgba(103, 33, 32, 0.10)\",\"--color-primary-dark-800\":\"rgb(93,30,29)\",\"--color-primary-dark-800-alpha-100\":\"rgba(93, 30, 29, 0.90)\",\"--color-primary-dark-800-alpha-200\":\"rgba(93, 30, 29, 0.80)\",\"--color-primary-dark-800-alpha-300\":\"rgba(93, 30, 29, 0.70)\",\"--color-primary-dark-800-alpha-400\":\"rgba(93, 30, 29, 0.60)\",\"--color-primary-dark-800-alpha-500\":\"rgba(93, 30, 29, 0.50)\",\"--color-primary-dark-800-alpha-600\":\"rgba(93, 30, 29, 0.40)\",\"--color-primary-dark-800-alpha-700\":\"rgba(93, 30, 29, 0.30)\",\"--color-primary-dark-800-alpha-800\":\"rgba(93, 30, 29, 0.20)\",\"--color-primary-dark-800-alpha-900\":\"rgba(93, 30, 29, 0.10)\",\"--color-primary-dark-900\":\"rgb(84,27,26)\",\"--color-primary-dark-900-alpha-100\":\"rgba(84, 27, 26, 0.90)\",\"--color-primary-dark-900-alpha-200\":\"rgba(84, 27, 26, 0.80)\",\"--color-primary-dark-900-alpha-300\":\"rgba(84, 27, 26, 0.70)\",\"--color-primary-dark-900-alpha-400\":\"rgba(84, 27, 26, 0.60)\",\"--color-primary-dark-900-alpha-500\":\"rgba(84, 27, 26, 0.50)\",\"--color-primary-dark-900-alpha-600\":\"rgba(84, 27, 26, 0.40)\",\"--color-primary-dark-900-alpha-700\":\"rgba(84, 27, 26, 0.30)\",\"--color-primary-dark-900-alpha-800\":\"rgba(84, 27, 26, 0.20)\",\"--color-primary-dark-900-alpha-900\":\"rgba(84, 27, 26, 0.10)\",\"--color-primary-dark-1000\":\"rgb(76,24,23)\",\"--color-primary-dark-1000-alpha-100\":\"rgba(76, 24, 23, 0.90)\",\"--color-primary-dark-1000-alpha-200\":\"rgba(76, 24, 23, 0.80)\",\"--color-primary-dark-1000-alpha-300\":\"rgba(76, 24, 23, 0.70)\",\"--color-primary-dark-1000-alpha-400\":\"rgba(76, 24, 23, 0.60)\",\"--color-primary-dark-1000-alpha-500\":\"rgba(76, 24, 23, 0.50)\",\"--color-primary-dark-1000-alpha-600\":\"rgba(76, 24, 23, 0.40)\",\"--color-primary-dark-1000-alpha-700\":\"rgba(76, 24, 23, 0.30)\",\"--color-primary-dark-1000-alpha-800\":\"rgba(76, 24, 23, 0.20)\",\"--color-primary-dark-1000-alpha-900\":\"rgba(76, 24, 23, 0.10)\",\"--color-primary-light-100\":\"rgb(222,106,103)\",\"--color-primary-light-100-alpha-100\":\"rgba(222, 106, 103, 0.90)\",\"--color-primary-light-100-alpha-200\":\"rgba(222, 106, 103, 0.80)\",\"--color-primary-light-100-alpha-300\":\"rgba(222, 106, 103, 0.70)\",\"--color-primary-light-100-alpha-400\":\"rgba(222, 106, 103, 0.60)\",\"--color-primary-light-100-alpha-500\":\"rgba(222, 106, 103, 0.50)\",\"--color-primary-light-100-alpha-600\":\"rgba(222, 106, 103, 0.40)\",\"--color-primary-light-100-alpha-700\":\"rgba(222, 106, 103, 0.30)\",\"--color-primary-light-100-alpha-800\":\"rgba(222, 106, 103, 0.20)\",\"--color-primary-light-100-alpha-900\":\"rgba(222, 106, 103, 0.10)\",\"--color-primary-light-200\":\"rgb(229,136,133)\",\"--color-primary-light-200-alpha-100\":\"rgba(229, 136, 133, 0.90)\",\"--color-primary-light-200-alpha-200\":\"rgba(229, 136, 133, 0.80)\",\"--color-primary-light-200-alpha-300\":\"rgba(229, 136, 133, 0.70)\",\"--color-primary-light-200-alpha-400\":\"rgba(229, 136, 133, 0.60)\",\"--color-primary-light-200-alpha-500\":\"rgba(229, 136, 133, 0.50)\",\"--color-primary-light-200-alpha-600\":\"rgba(229, 136, 133, 0.40)\",\"--color-primary-light-200-alpha-700\":\"rgba(229, 136, 133, 0.30)\",\"--color-primary-light-200-alpha-800\":\"rgba(229, 136, 133, 0.20)\",\"--color-primary-light-200-alpha-900\":\"rgba(229, 136, 133, 0.10)\",\"--color-primary-light-300\":\"rgb(234,160,157)\",\"--color-primary-light-300-alpha-100\":\"rgba(234, 160, 157, 0.90)\",\"--color-primary-light-300-alpha-200\":\"rgba(234, 160, 157, 0.80)\",\"--color-primary-light-300-alpha-300\":\"rgba(234, 160, 157, 0.70)\",\"--color-primary-light-300-alpha-400\":\"rgba(234, 160, 157, 0.60)\",\"--color-primary-light-300-alpha-500\":\"rgba(234, 160, 157, 0.50)\",\"--color-primary-light-300-alpha-600\":\"rgba(234, 160, 157, 0.40)\",\"--color-primary-light-300-alpha-700\":\"rgba(234, 160, 157, 0.30)\",\"--color-primary-light-300-alpha-800\":\"rgba(234, 160, 157, 0.20)\",\"--color-primary-light-300-alpha-900\":\"rgba(234, 160, 157, 0.10)\",\"--color-primary-light-400\":\"rgb(238,179,177)\",\"--color-primary-light-400-alpha-100\":\"rgba(238, 179, 177, 0.90)\",\"--color-primary-light-400-alpha-200\":\"rgba(238, 179, 177, 0.80)\",\"--color-primary-light-400-alpha-300\":\"rgba(238, 179, 177, 0.70)\",\"--color-primary-light-400-alpha-400\":\"rgba(238, 179, 177, 0.60)\",\"--color-primary-light-400-alpha-500\":\"rgba(238, 179, 177, 0.50)\",\"--color-primary-light-400-alpha-600\":\"rgba(238, 179, 177, 0.40)\",\"--color-primary-light-400-alpha-700\":\"rgba(238, 179, 177, 0.30)\",\"--color-primary-light-400-alpha-800\":\"rgba(238, 179, 177, 0.20)\",\"--color-primary-light-400-alpha-900\":\"rgba(238, 179, 177, 0.10)\",\"--color-primary-light-500\":\"rgb(241,194,193)\",\"--color-primary-light-500-alpha-100\":\"rgba(241, 194, 193, 0.90)\",\"--color-primary-light-500-alpha-200\":\"rgba(241, 194, 193, 0.80)\",\"--color-primary-light-500-alpha-300\":\"rgba(241, 194, 193, 0.70)\",\"--color-primary-light-500-alpha-400\":\"rgba(241, 194, 193, 0.60)\",\"--color-primary-light-500-alpha-500\":\"rgba(241, 194, 193, 0.50)\",\"--color-primary-light-500-alpha-600\":\"rgba(241, 194, 193, 0.40)\",\"--color-primary-light-500-alpha-700\":\"rgba(241, 194, 193, 0.30)\",\"--color-primary-light-500-alpha-800\":\"rgba(241, 194, 193, 0.20)\",\"--color-primary-light-500-alpha-900\":\"rgba(241, 194, 193, 0.10)\",\"--color-primary-light-600\":\"rgb(244,206,205)\",\"--color-primary-light-600-alpha-100\":\"rgba(244, 206, 205, 0.90)\",\"--color-primary-light-600-alpha-200\":\"rgba(244, 206, 205, 0.80)\",\"--color-primary-light-600-alpha-300\":\"rgba(244, 206, 205, 0.70)\",\"--color-primary-light-600-alpha-400\":\"rgba(244, 206, 205, 0.60)\",\"--color-primary-light-600-alpha-500\":\"rgba(244, 206, 205, 0.50)\",\"--color-primary-light-600-alpha-600\":\"rgba(244, 206, 205, 0.40)\",\"--color-primary-light-600-alpha-700\":\"rgba(244, 206, 205, 0.30)\",\"--color-primary-light-600-alpha-800\":\"rgba(244, 206, 205, 0.20)\",\"--color-primary-light-600-alpha-900\":\"rgba(244, 206, 205, 0.10)\",\"--color-primary-light-700\":\"rgb(246,216,215)\",\"--color-primary-light-700-alpha-100\":\"rgba(246, 216, 215, 0.90)\",\"--color-primary-light-700-alpha-200\":\"rgba(246, 216, 215, 0.80)\",\"--color-primary-light-700-alpha-300\":\"rgba(246, 216, 215, 0.70)\",\"--color-primary-light-700-alpha-400\":\"rgba(246, 216, 215, 0.60)\",\"--color-primary-light-700-alpha-500\":\"rgba(246, 216, 215, 0.50)\",\"--color-primary-light-700-alpha-600\":\"rgba(246, 216, 215, 0.40)\",\"--color-primary-light-700-alpha-700\":\"rgba(246, 216, 215, 0.30)\",\"--color-primary-light-700-alpha-800\":\"rgba(246, 216, 215, 0.20)\",\"--color-primary-light-700-alpha-900\":\"rgba(246, 216, 215, 0.10)\",\"--color-primary-light-800\":\"rgb(248,224,223)\",\"--color-primary-light-800-alpha-100\":\"rgba(248, 224, 223, 0.90)\",\"--color-primary-light-800-alpha-200\":\"rgba(248, 224, 223, 0.80)\",\"--color-primary-light-800-alpha-300\":\"rgba(248, 224, 223, 0.70)\",\"--color-primary-light-800-alpha-400\":\"rgba(248, 224, 223, 0.60)\",\"--color-primary-light-800-alpha-500\":\"rgba(248, 224, 223, 0.50)\",\"--color-primary-light-800-alpha-600\":\"rgba(248, 224, 223, 0.40)\",\"--color-primary-light-800-alpha-700\":\"rgba(248, 224, 223, 0.30)\",\"--color-primary-light-800-alpha-800\":\"rgba(248, 224, 223, 0.20)\",\"--color-primary-light-800-alpha-900\":\"rgba(248, 224, 223, 0.10)\",\"--color-primary-light-900\":\"rgb(249,230,229)\",\"--color-primary-light-900-alpha-100\":\"rgba(249, 230, 229, 0.90)\",\"--color-primary-light-900-alpha-200\":\"rgba(249, 230, 229, 0.80)\",\"--color-primary-light-900-alpha-300\":\"rgba(249, 230, 229, 0.70)\",\"--color-primary-light-900-alpha-400\":\"rgba(249, 230, 229, 0.60)\",\"--color-primary-light-900-alpha-500\":\"rgba(249, 230, 229, 0.50)\",\"--color-primary-light-900-alpha-600\":\"rgba(249, 230, 229, 0.40)\",\"--color-primary-light-900-alpha-700\":\"rgba(249, 230, 229, 0.30)\",\"--color-primary-light-900-alpha-800\":\"rgba(249, 230, 229, 0.20)\",\"--color-primary-light-900-alpha-900\":\"rgba(249, 230, 229, 0.10)\",\"--color-primary-light-1000\":\"rgb(255,255,255)\",\"--color-primary-light-1000-alpha-100\":\"rgba(255, 255, 255, 0.90)\",\"--color-primary-light-1000-alpha-200\":\"rgba(255, 255, 255, 0.80)\",\"--color-primary-light-1000-alpha-300\":\"rgba(255, 255, 255, 0.70)\",\"--color-primary-light-1000-alpha-400\":\"rgba(255, 255, 255, 0.60)\",\"--color-primary-light-1000-alpha-500\":\"rgba(255, 255, 255, 0.50)\",\"--color-primary-light-1000-alpha-600\":\"rgba(255, 255, 255, 0.40)\",\"--color-primary-light-1000-alpha-700\":\"rgba(255, 255, 255, 0.30)\",\"--color-primary-light-1000-alpha-800\":\"rgba(255, 255, 255, 0.20)\",\"--color-primary-light-1000-alpha-900\":\"rgba(255, 255, 255, 0.10)\",\"--color-theme\":\"rgb(214, 69, 65)\",\"--color-1000\":\"rgb(33, 33, 33)\",\"--color-950\":\"rgb(44,44,44)\",\"--color-900\":\"rgb(55,55,55)\",\"--color-850\":\"rgb(66,66,66)\",\"--color-800\":\"rgb(77,77,77)\",\"--color-750\":\"rgb(89,89,89)\",\"--color-700\":\"rgb(100,100,100)\",\"--color-650\":\"rgb(111,111,111)\",\"--color-600\":\"rgb(122,122,122)\",\"--color-550\":\"rgb(133,133,133)\",\"--color-500\":\"rgb(144,144,144)\",\"--color-450\":\"rgb(155,155,155)\",\"--color-400\":\"rgb(166,166,166)\",\"--color-350\":\"rgb(177,177,177)\",\"--color-300\":\"rgb(188,188,188)\",\"--color-250\":\"rgb(200,200,200)\",\"--color-200\":\"rgb(211,211,211)\",\"--color-150\":\"rgb(222,222,222)\",\"--color-100\":\"rgb(233,233,233)\",\"--color-050\":\"rgb(244,244,244)\",\"--color-000\":\"rgb(255,255,255)\"},\"extInfo\":{\"--color-app-background\":\"var(--color-primary-light-900-alpha-900)\",\"--color-main-background\":\"rgba(255, 255, 255, 1)\",\"--background-image\":\"none\",\"--background-image-position\":\"center\",\"--background-image-size\":\"cover\",\"--background-blur\":\"0\",\"--color-btn-hide\":\"#3bc2b2\",\"--color-btn-min\":\"#85c43b\",\"--color-btn-close\":\"#fab4a0\",\"--color-badge-primary\":\"var(--color-primary)\",\"--color-badge-secondary\":\"#dfbb6b\",\"--color-badge-tertiary\":\"#dfbb6b\"}}},{\"id\":\"pink\",\"name\":\"粉装玉琢\",\"isDark\":false,\"isCustom\":false,\"config\":{\"themeColors\":{\"--color-primary\":\"rgb(241, 130, 141)\",\"--color-primary-dark-100\":\"rgb(217,117,127)\",\"--color-primary-dark-100-alpha-100\":\"rgba(217, 117, 127, 0.90)\",\"--color-primary-alpha-100\":\"rgba(241, 130, 141, 0.90)\",\"--color-primary-dark-100-alpha-200\":\"rgba(217, 117, 127, 0.80)\",\"--color-primary-alpha-200\":\"rgba(241, 130, 141, 0.80)\",\"--color-primary-dark-100-alpha-300\":\"rgba(217, 117, 127, 0.70)\",\"--color-primary-alpha-300\":\"rgba(241, 130, 141, 0.70)\",\"--color-primary-dark-100-alpha-400\":\"rgba(217, 117, 127, 0.60)\",\"--color-primary-alpha-400\":\"rgba(241, 130, 141, 0.60)\",\"--color-primary-dark-100-alpha-500\":\"rgba(217, 117, 127, 0.50)\",\"--color-primary-alpha-500\":\"rgba(241, 130, 141, 0.50)\",\"--color-primary-dark-100-alpha-600\":\"rgba(217, 117, 127, 0.40)\",\"--color-primary-alpha-600\":\"rgba(241, 130, 141, 0.40)\",\"--color-primary-dark-100-alpha-700\":\"rgba(217, 117, 127, 0.30)\",\"--color-primary-alpha-700\":\"rgba(241, 130, 141, 0.30)\",\"--color-primary-dark-100-alpha-800\":\"rgba(217, 117, 127, 0.20)\",\"--color-primary-alpha-800\":\"rgba(241, 130, 141, 0.20)\",\"--color-primary-dark-100-alpha-900\":\"rgba(217, 117, 127, 0.10)\",\"--color-primary-alpha-900\":\"rgba(241, 130, 141, 0.10)\",\"--color-primary-dark-200\":\"rgb(195,105,114)\",\"--color-primary-dark-200-alpha-100\":\"rgba(195, 105, 114, 0.90)\",\"--color-primary-dark-200-alpha-200\":\"rgba(195, 105, 114, 0.80)\",\"--color-primary-dark-200-alpha-300\":\"rgba(195, 105, 114, 0.70)\",\"--color-primary-dark-200-alpha-400\":\"rgba(195, 105, 114, 0.60)\",\"--color-primary-dark-200-alpha-500\":\"rgba(195, 105, 114, 0.50)\",\"--color-primary-dark-200-alpha-600\":\"rgba(195, 105, 114, 0.40)\",\"--color-primary-dark-200-alpha-700\":\"rgba(195, 105, 114, 0.30)\",\"--color-primary-dark-200-alpha-800\":\"rgba(195, 105, 114, 0.20)\",\"--color-primary-dark-200-alpha-900\":\"rgba(195, 105, 114, 0.10)\",\"--color-primary-dark-300\":\"rgb(176,95,103)\",\"--color-primary-dark-300-alpha-100\":\"rgba(176, 95, 103, 0.90)\",\"--color-primary-dark-300-alpha-200\":\"rgba(176, 95, 103, 0.80)\",\"--color-primary-dark-300-alpha-300\":\"rgba(176, 95, 103, 0.70)\",\"--color-primary-dark-300-alpha-400\":\"rgba(176, 95, 103, 0.60)\",\"--color-primary-dark-300-alpha-500\":\"rgba(176, 95, 103, 0.50)\",\"--color-primary-dark-300-alpha-600\":\"rgba(176, 95, 103, 0.40)\",\"--color-primary-dark-300-alpha-700\":\"rgba(176, 95, 103, 0.30)\",\"--color-primary-dark-300-alpha-800\":\"rgba(176, 95, 103, 0.20)\",\"--color-primary-dark-300-alpha-900\":\"rgba(176, 95, 103, 0.10)\",\"--color-primary-dark-400\":\"rgb(158,86,93)\",\"--color-primary-dark-400-alpha-100\":\"rgba(158, 86, 93, 0.90)\",\"--color-primary-dark-400-alpha-200\":\"rgba(158, 86, 93, 0.80)\",\"--color-primary-dark-400-alpha-300\":\"rgba(158, 86, 93, 0.70)\",\"--color-primary-dark-400-alpha-400\":\"rgba(158, 86, 93, 0.60)\",\"--color-primary-dark-400-alpha-500\":\"rgba(158, 86, 93, 0.50)\",\"--color-primary-dark-400-alpha-600\":\"rgba(158, 86, 93, 0.40)\",\"--color-primary-dark-400-alpha-700\":\"rgba(158, 86, 93, 0.30)\",\"--color-primary-dark-400-alpha-800\":\"rgba(158, 86, 93, 0.20)\",\"--color-primary-dark-400-alpha-900\":\"rgba(158, 86, 93, 0.10)\",\"--color-primary-dark-500\":\"rgb(142,77,84)\",\"--color-primary-dark-500-alpha-100\":\"rgba(142, 77, 84, 0.90)\",\"--color-primary-dark-500-alpha-200\":\"rgba(142, 77, 84, 0.80)\",\"--color-primary-dark-500-alpha-300\":\"rgba(142, 77, 84, 0.70)\",\"--color-primary-dark-500-alpha-400\":\"rgba(142, 77, 84, 0.60)\",\"--color-primary-dark-500-alpha-500\":\"rgba(142, 77, 84, 0.50)\",\"--color-primary-dark-500-alpha-600\":\"rgba(142, 77, 84, 0.40)\",\"--color-primary-dark-500-alpha-700\":\"rgba(142, 77, 84, 0.30)\",\"--color-primary-dark-500-alpha-800\":\"rgba(142, 77, 84, 0.20)\",\"--color-primary-dark-500-alpha-900\":\"rgba(142, 77, 84, 0.10)\",\"--color-primary-dark-600\":\"rgb(128,69,76)\",\"--color-primary-dark-600-alpha-100\":\"rgba(128, 69, 76, 0.90)\",\"--color-primary-dark-600-alpha-200\":\"rgba(128, 69, 76, 0.80)\",\"--color-primary-dark-600-alpha-300\":\"rgba(128, 69, 76, 0.70)\",\"--color-primary-dark-600-alpha-400\":\"rgba(128, 69, 76, 0.60)\",\"--color-primary-dark-600-alpha-500\":\"rgba(128, 69, 76, 0.50)\",\"--color-primary-dark-600-alpha-600\":\"rgba(128, 69, 76, 0.40)\",\"--color-primary-dark-600-alpha-700\":\"rgba(128, 69, 76, 0.30)\",\"--color-primary-dark-600-alpha-800\":\"rgba(128, 69, 76, 0.20)\",\"--color-primary-dark-600-alpha-900\":\"rgba(128, 69, 76, 0.10)\",\"--color-primary-dark-700\":\"rgb(115,62,68)\",\"--color-primary-dark-700-alpha-100\":\"rgba(115, 62, 68, 0.90)\",\"--color-primary-dark-700-alpha-200\":\"rgba(115, 62, 68, 0.80)\",\"--color-primary-dark-700-alpha-300\":\"rgba(115, 62, 68, 0.70)\",\"--color-primary-dark-700-alpha-400\":\"rgba(115, 62, 68, 0.60)\",\"--color-primary-dark-700-alpha-500\":\"rgba(115, 62, 68, 0.50)\",\"--color-primary-dark-700-alpha-600\":\"rgba(115, 62, 68, 0.40)\",\"--color-primary-dark-700-alpha-700\":\"rgba(115, 62, 68, 0.30)\",\"--color-primary-dark-700-alpha-800\":\"rgba(115, 62, 68, 0.20)\",\"--color-primary-dark-700-alpha-900\":\"rgba(115, 62, 68, 0.10)\",\"--color-primary-dark-800\":\"rgb(104,56,61)\",\"--color-primary-dark-800-alpha-100\":\"rgba(104, 56, 61, 0.90)\",\"--color-primary-dark-800-alpha-200\":\"rgba(104, 56, 61, 0.80)\",\"--color-primary-dark-800-alpha-300\":\"rgba(104, 56, 61, 0.70)\",\"--color-primary-dark-800-alpha-400\":\"rgba(104, 56, 61, 0.60)\",\"--color-primary-dark-800-alpha-500\":\"rgba(104, 56, 61, 0.50)\",\"--color-primary-dark-800-alpha-600\":\"rgba(104, 56, 61, 0.40)\",\"--color-primary-dark-800-alpha-700\":\"rgba(104, 56, 61, 0.30)\",\"--color-primary-dark-800-alpha-800\":\"rgba(104, 56, 61, 0.20)\",\"--color-primary-dark-800-alpha-900\":\"rgba(104, 56, 61, 0.10)\",\"--color-primary-dark-900\":\"rgb(94,50,55)\",\"--color-primary-dark-900-alpha-100\":\"rgba(94, 50, 55, 0.90)\",\"--color-primary-dark-900-alpha-200\":\"rgba(94, 50, 55, 0.80)\",\"--color-primary-dark-900-alpha-300\":\"rgba(94, 50, 55, 0.70)\",\"--color-primary-dark-900-alpha-400\":\"rgba(94, 50, 55, 0.60)\",\"--color-primary-dark-900-alpha-500\":\"rgba(94, 50, 55, 0.50)\",\"--color-primary-dark-900-alpha-600\":\"rgba(94, 50, 55, 0.40)\",\"--color-primary-dark-900-alpha-700\":\"rgba(94, 50, 55, 0.30)\",\"--color-primary-dark-900-alpha-800\":\"rgba(94, 50, 55, 0.20)\",\"--color-primary-dark-900-alpha-900\":\"rgba(94, 50, 55, 0.10)\",\"--color-primary-dark-1000\":\"rgb(85,45,50)\",\"--color-primary-dark-1000-alpha-100\":\"rgba(85, 45, 50, 0.90)\",\"--color-primary-dark-1000-alpha-200\":\"rgba(85, 45, 50, 0.80)\",\"--color-primary-dark-1000-alpha-300\":\"rgba(85, 45, 50, 0.70)\",\"--color-primary-dark-1000-alpha-400\":\"rgba(85, 45, 50, 0.60)\",\"--color-primary-dark-1000-alpha-500\":\"rgba(85, 45, 50, 0.50)\",\"--color-primary-dark-1000-alpha-600\":\"rgba(85, 45, 50, 0.40)\",\"--color-primary-dark-1000-alpha-700\":\"rgba(85, 45, 50, 0.30)\",\"--color-primary-dark-1000-alpha-800\":\"rgba(85, 45, 50, 0.20)\",\"--color-primary-dark-1000-alpha-900\":\"rgba(85, 45, 50, 0.10)\",\"--color-primary-light-100\":\"rgb(244,155,164)\",\"--color-primary-light-100-alpha-100\":\"rgba(244, 155, 164, 0.90)\",\"--color-primary-light-100-alpha-200\":\"rgba(244, 155, 164, 0.80)\",\"--color-primary-light-100-alpha-300\":\"rgba(244, 155, 164, 0.70)\",\"--color-primary-light-100-alpha-400\":\"rgba(244, 155, 164, 0.60)\",\"--color-primary-light-100-alpha-500\":\"rgba(244, 155, 164, 0.50)\",\"--color-primary-light-100-alpha-600\":\"rgba(244, 155, 164, 0.40)\",\"--color-primary-light-100-alpha-700\":\"rgba(244, 155, 164, 0.30)\",\"--color-primary-light-100-alpha-800\":\"rgba(244, 155, 164, 0.20)\",\"--color-primary-light-100-alpha-900\":\"rgba(244, 155, 164, 0.10)\",\"--color-primary-light-200\":\"rgb(246,175,182)\",\"--color-primary-light-200-alpha-100\":\"rgba(246, 175, 182, 0.90)\",\"--color-primary-light-200-alpha-200\":\"rgba(246, 175, 182, 0.80)\",\"--color-primary-light-200-alpha-300\":\"rgba(246, 175, 182, 0.70)\",\"--color-primary-light-200-alpha-400\":\"rgba(246, 175, 182, 0.60)\",\"--color-primary-light-200-alpha-500\":\"rgba(246, 175, 182, 0.50)\",\"--color-primary-light-200-alpha-600\":\"rgba(246, 175, 182, 0.40)\",\"--color-primary-light-200-alpha-700\":\"rgba(246, 175, 182, 0.30)\",\"--color-primary-light-200-alpha-800\":\"rgba(246, 175, 182, 0.20)\",\"--color-primary-light-200-alpha-900\":\"rgba(246, 175, 182, 0.10)\",\"--color-primary-light-300\":\"rgb(248,191,197)\",\"--color-primary-light-300-alpha-100\":\"rgba(248, 191, 197, 0.90)\",\"--color-primary-light-300-alpha-200\":\"rgba(248, 191, 197, 0.80)\",\"--color-primary-light-300-alpha-300\":\"rgba(248, 191, 197, 0.70)\",\"--color-primary-light-300-alpha-400\":\"rgba(248, 191, 197, 0.60)\",\"--color-primary-light-300-alpha-500\":\"rgba(248, 191, 197, 0.50)\",\"--color-primary-light-300-alpha-600\":\"rgba(248, 191, 197, 0.40)\",\"--color-primary-light-300-alpha-700\":\"rgba(248, 191, 197, 0.30)\",\"--color-primary-light-300-alpha-800\":\"rgba(248, 191, 197, 0.20)\",\"--color-primary-light-300-alpha-900\":\"rgba(248, 191, 197, 0.10)\",\"--color-primary-light-400\":\"rgb(249,204,209)\",\"--color-primary-light-400-alpha-100\":\"rgba(249, 204, 209, 0.90)\",\"--color-primary-light-400-alpha-200\":\"rgba(249, 204, 209, 0.80)\",\"--color-primary-light-400-alpha-300\":\"rgba(249, 204, 209, 0.70)\",\"--color-primary-light-400-alpha-400\":\"rgba(249, 204, 209, 0.60)\",\"--color-primary-light-400-alpha-500\":\"rgba(249, 204, 209, 0.50)\",\"--color-primary-light-400-alpha-600\":\"rgba(249, 204, 209, 0.40)\",\"--color-primary-light-400-alpha-700\":\"rgba(249, 204, 209, 0.30)\",\"--color-primary-light-400-alpha-800\":\"rgba(249, 204, 209, 0.20)\",\"--color-primary-light-400-alpha-900\":\"rgba(249, 204, 209, 0.10)\",\"--color-primary-light-500\":\"rgb(250,214,218)\",\"--color-primary-light-500-alpha-100\":\"rgba(250, 214, 218, 0.90)\",\"--color-primary-light-500-alpha-200\":\"rgba(250, 214, 218, 0.80)\",\"--color-primary-light-500-alpha-300\":\"rgba(250, 214, 218, 0.70)\",\"--color-primary-light-500-alpha-400\":\"rgba(250, 214, 218, 0.60)\",\"--color-primary-light-500-alpha-500\":\"rgba(250, 214, 218, 0.50)\",\"--color-primary-light-500-alpha-600\":\"rgba(250, 214, 218, 0.40)\",\"--color-primary-light-500-alpha-700\":\"rgba(250, 214, 218, 0.30)\",\"--color-primary-light-500-alpha-800\":\"rgba(250, 214, 218, 0.20)\",\"--color-primary-light-500-alpha-900\":\"rgba(250, 214, 218, 0.10)\",\"--color-primary-light-600\":\"rgb(251,222,225)\",\"--color-primary-light-600-alpha-100\":\"rgba(251, 222, 225, 0.90)\",\"--color-primary-light-600-alpha-200\":\"rgba(251, 222, 225, 0.80)\",\"--color-primary-light-600-alpha-300\":\"rgba(251, 222, 225, 0.70)\",\"--color-primary-light-600-alpha-400\":\"rgba(251, 222, 225, 0.60)\",\"--color-primary-light-600-alpha-500\":\"rgba(251, 222, 225, 0.50)\",\"--color-primary-light-600-alpha-600\":\"rgba(251, 222, 225, 0.40)\",\"--color-primary-light-600-alpha-700\":\"rgba(251, 222, 225, 0.30)\",\"--color-primary-light-600-alpha-800\":\"rgba(251, 222, 225, 0.20)\",\"--color-primary-light-600-alpha-900\":\"rgba(251, 222, 225, 0.10)\",\"--color-primary-light-700\":\"rgb(252,229,231)\",\"--color-primary-light-700-alpha-100\":\"rgba(252, 229, 231, 0.90)\",\"--color-primary-light-700-alpha-200\":\"rgba(252, 229, 231, 0.80)\",\"--color-primary-light-700-alpha-300\":\"rgba(252, 229, 231, 0.70)\",\"--color-primary-light-700-alpha-400\":\"rgba(252, 229, 231, 0.60)\",\"--color-primary-light-700-alpha-500\":\"rgba(252, 229, 231, 0.50)\",\"--color-primary-light-700-alpha-600\":\"rgba(252, 229, 231, 0.40)\",\"--color-primary-light-700-alpha-700\":\"rgba(252, 229, 231, 0.30)\",\"--color-primary-light-700-alpha-800\":\"rgba(252, 229, 231, 0.20)\",\"--color-primary-light-700-alpha-900\":\"rgba(252, 229, 231, 0.10)\",\"--color-primary-light-800\":\"rgb(253,234,236)\",\"--color-primary-light-800-alpha-100\":\"rgba(253, 234, 236, 0.90)\",\"--color-primary-light-800-alpha-200\":\"rgba(253, 234, 236, 0.80)\",\"--color-primary-light-800-alpha-300\":\"rgba(253, 234, 236, 0.70)\",\"--color-primary-light-800-alpha-400\":\"rgba(253, 234, 236, 0.60)\",\"--color-primary-light-800-alpha-500\":\"rgba(253, 234, 236, 0.50)\",\"--color-primary-light-800-alpha-600\":\"rgba(253, 234, 236, 0.40)\",\"--color-primary-light-800-alpha-700\":\"rgba(253, 234, 236, 0.30)\",\"--color-primary-light-800-alpha-800\":\"rgba(253, 234, 236, 0.20)\",\"--color-primary-light-800-alpha-900\":\"rgba(253, 234, 236, 0.10)\",\"--color-primary-light-900\":\"rgb(253,238,240)\",\"--color-primary-light-900-alpha-100\":\"rgba(253, 238, 240, 0.90)\",\"--color-primary-light-900-alpha-200\":\"rgba(253, 238, 240, 0.80)\",\"--color-primary-light-900-alpha-300\":\"rgba(253, 238, 240, 0.70)\",\"--color-primary-light-900-alpha-400\":\"rgba(253, 238, 240, 0.60)\",\"--color-primary-light-900-alpha-500\":\"rgba(253, 238, 240, 0.50)\",\"--color-primary-light-900-alpha-600\":\"rgba(253, 238, 240, 0.40)\",\"--color-primary-light-900-alpha-700\":\"rgba(253, 238, 240, 0.30)\",\"--color-primary-light-900-alpha-800\":\"rgba(253, 238, 240, 0.20)\",\"--color-primary-light-900-alpha-900\":\"rgba(253, 238, 240, 0.10)\",\"--color-primary-light-1000\":\"rgb(255,255,255)\",\"--color-primary-light-1000-alpha-100\":\"rgba(255, 255, 255, 0.90)\",\"--color-primary-light-1000-alpha-200\":\"rgba(255, 255, 255, 0.80)\",\"--color-primary-light-1000-alpha-300\":\"rgba(255, 255, 255, 0.70)\",\"--color-primary-light-1000-alpha-400\":\"rgba(255, 255, 255, 0.60)\",\"--color-primary-light-1000-alpha-500\":\"rgba(255, 255, 255, 0.50)\",\"--color-primary-light-1000-alpha-600\":\"rgba(255, 255, 255, 0.40)\",\"--color-primary-light-1000-alpha-700\":\"rgba(255, 255, 255, 0.30)\",\"--color-primary-light-1000-alpha-800\":\"rgba(255, 255, 255, 0.20)\",\"--color-primary-light-1000-alpha-900\":\"rgba(255, 255, 255, 0.10)\",\"--color-theme\":\"rgb(241, 130, 141)\",\"--color-1000\":\"rgb(33, 33, 33)\",\"--color-950\":\"rgb(44,44,44)\",\"--color-900\":\"rgb(55,55,55)\",\"--color-850\":\"rgb(66,66,66)\",\"--color-800\":\"rgb(77,77,77)\",\"--color-750\":\"rgb(89,89,89)\",\"--color-700\":\"rgb(100,100,100)\",\"--color-650\":\"rgb(111,111,111)\",\"--color-600\":\"rgb(122,122,122)\",\"--color-550\":\"rgb(133,133,133)\",\"--color-500\":\"rgb(144,144,144)\",\"--color-450\":\"rgb(155,155,155)\",\"--color-400\":\"rgb(166,166,166)\",\"--color-350\":\"rgb(177,177,177)\",\"--color-300\":\"rgb(188,188,188)\",\"--color-250\":\"rgb(200,200,200)\",\"--color-200\":\"rgb(211,211,211)\",\"--color-150\":\"rgb(222,222,222)\",\"--color-100\":\"rgb(233,233,233)\",\"--color-050\":\"rgb(244,244,244)\",\"--color-000\":\"rgb(255,255,255)\"},\"extInfo\":{\"--color-app-background\":\"var(--color-primary-light-900-alpha-900)\",\"--color-main-background\":\"rgba(255, 255, 255, 1)\",\"--background-image\":\"none\",\"--background-image-position\":\"center\",\"--background-image-size\":\"cover\",\"--background-blur\":\"0\",\"--color-btn-hide\":\"#3bc2b2\",\"--color-btn-min\":\"#85c43b\",\"--color-btn-close\":\"#fab4a0\",\"--color-badge-primary\":\"var(--color-primary)\",\"--color-badge-secondary\":\"#f5b684\",\"--color-badge-tertiary\":\"#f5b684\"}}},{\"id\":\"purple\",\"name\":\"重斤球紫\",\"isDark\":false,\"isCustom\":false,\"config\":{\"themeColors\":{\"--color-primary\":\"rgb(121, 72, 187)\",\"--color-primary-dark-100\":\"rgb(109,65,168)\",\"--color-primary-dark-100-alpha-100\":\"rgba(109, 65, 168, 0.90)\",\"--color-primary-alpha-100\":\"rgba(121, 72, 187, 0.90)\",\"--color-primary-dark-100-alpha-200\":\"rgba(109, 65, 168, 0.80)\",\"--color-primary-alpha-200\":\"rgba(121, 72, 187, 0.80)\",\"--color-primary-dark-100-alpha-300\":\"rgba(109, 65, 168, 0.70)\",\"--color-primary-alpha-300\":\"rgba(121, 72, 187, 0.70)\",\"--color-primary-dark-100-alpha-400\":\"rgba(109, 65, 168, 0.60)\",\"--color-primary-alpha-400\":\"rgba(121, 72, 187, 0.60)\",\"--color-primary-dark-100-alpha-500\":\"rgba(109, 65, 168, 0.50)\",\"--color-primary-alpha-500\":\"rgba(121, 72, 187, 0.50)\",\"--color-primary-dark-100-alpha-600\":\"rgba(109, 65, 168, 0.40)\",\"--color-primary-alpha-600\":\"rgba(121, 72, 187, 0.40)\",\"--color-primary-dark-100-alpha-700\":\"rgba(109, 65, 168, 0.30)\",\"--color-primary-alpha-700\":\"rgba(121, 72, 187, 0.30)\",\"--color-primary-dark-100-alpha-800\":\"rgba(109, 65, 168, 0.20)\",\"--color-primary-alpha-800\":\"rgba(121, 72, 187, 0.20)\",\"--color-primary-dark-100-alpha-900\":\"rgba(109, 65, 168, 0.10)\",\"--color-primary-alpha-900\":\"rgba(121, 72, 187, 0.10)\",\"--color-primary-dark-200\":\"rgb(98,59,151)\",\"--color-primary-dark-200-alpha-100\":\"rgba(98, 59, 151, 0.90)\",\"--color-primary-dark-200-alpha-200\":\"rgba(98, 59, 151, 0.80)\",\"--color-primary-dark-200-alpha-300\":\"rgba(98, 59, 151, 0.70)\",\"--color-primary-dark-200-alpha-400\":\"rgba(98, 59, 151, 0.60)\",\"--color-primary-dark-200-alpha-500\":\"rgba(98, 59, 151, 0.50)\",\"--color-primary-dark-200-alpha-600\":\"rgba(98, 59, 151, 0.40)\",\"--color-primary-dark-200-alpha-700\":\"rgba(98, 59, 151, 0.30)\",\"--color-primary-dark-200-alpha-800\":\"rgba(98, 59, 151, 0.20)\",\"--color-primary-dark-200-alpha-900\":\"rgba(98, 59, 151, 0.10)\",\"--color-primary-dark-300\":\"rgb(88,53,136)\",\"--color-primary-dark-300-alpha-100\":\"rgba(88, 53, 136, 0.90)\",\"--color-primary-dark-300-alpha-200\":\"rgba(88, 53, 136, 0.80)\",\"--color-primary-dark-300-alpha-300\":\"rgba(88, 53, 136, 0.70)\",\"--color-primary-dark-300-alpha-400\":\"rgba(88, 53, 136, 0.60)\",\"--color-primary-dark-300-alpha-500\":\"rgba(88, 53, 136, 0.50)\",\"--color-primary-dark-300-alpha-600\":\"rgba(88, 53, 136, 0.40)\",\"--color-primary-dark-300-alpha-700\":\"rgba(88, 53, 136, 0.30)\",\"--color-primary-dark-300-alpha-800\":\"rgba(88, 53, 136, 0.20)\",\"--color-primary-dark-300-alpha-900\":\"rgba(88, 53, 136, 0.10)\",\"--color-primary-dark-400\":\"rgb(79,48,122)\",\"--color-primary-dark-400-alpha-100\":\"rgba(79, 48, 122, 0.90)\",\"--color-primary-dark-400-alpha-200\":\"rgba(79, 48, 122, 0.80)\",\"--color-primary-dark-400-alpha-300\":\"rgba(79, 48, 122, 0.70)\",\"--color-primary-dark-400-alpha-400\":\"rgba(79, 48, 122, 0.60)\",\"--color-primary-dark-400-alpha-500\":\"rgba(79, 48, 122, 0.50)\",\"--color-primary-dark-400-alpha-600\":\"rgba(79, 48, 122, 0.40)\",\"--color-primary-dark-400-alpha-700\":\"rgba(79, 48, 122, 0.30)\",\"--color-primary-dark-400-alpha-800\":\"rgba(79, 48, 122, 0.20)\",\"--color-primary-dark-400-alpha-900\":\"rgba(79, 48, 122, 0.10)\",\"--color-primary-dark-500\":\"rgb(71,43,110)\",\"--color-primary-dark-500-alpha-100\":\"rgba(71, 43, 110, 0.90)\",\"--color-primary-dark-500-alpha-200\":\"rgba(71, 43, 110, 0.80)\",\"--color-primary-dark-500-alpha-300\":\"rgba(71, 43, 110, 0.70)\",\"--color-primary-dark-500-alpha-400\":\"rgba(71, 43, 110, 0.60)\",\"--color-primary-dark-500-alpha-500\":\"rgba(71, 43, 110, 0.50)\",\"--color-primary-dark-500-alpha-600\":\"rgba(71, 43, 110, 0.40)\",\"--color-primary-dark-500-alpha-700\":\"rgba(71, 43, 110, 0.30)\",\"--color-primary-dark-500-alpha-800\":\"rgba(71, 43, 110, 0.20)\",\"--color-primary-dark-500-alpha-900\":\"rgba(71, 43, 110, 0.10)\",\"--color-primary-dark-600\":\"rgb(64,39,99)\",\"--color-primary-dark-600-alpha-100\":\"rgba(64, 39, 99, 0.90)\",\"--color-primary-dark-600-alpha-200\":\"rgba(64, 39, 99, 0.80)\",\"--color-primary-dark-600-alpha-300\":\"rgba(64, 39, 99, 0.70)\",\"--color-primary-dark-600-alpha-400\":\"rgba(64, 39, 99, 0.60)\",\"--color-primary-dark-600-alpha-500\":\"rgba(64, 39, 99, 0.50)\",\"--color-primary-dark-600-alpha-600\":\"rgba(64, 39, 99, 0.40)\",\"--color-primary-dark-600-alpha-700\":\"rgba(64, 39, 99, 0.30)\",\"--color-primary-dark-600-alpha-800\":\"rgba(64, 39, 99, 0.20)\",\"--color-primary-dark-600-alpha-900\":\"rgba(64, 39, 99, 0.10)\",\"--color-primary-dark-700\":\"rgb(58,35,89)\",\"--color-primary-dark-700-alpha-100\":\"rgba(58, 35, 89, 0.90)\",\"--color-primary-dark-700-alpha-200\":\"rgba(58, 35, 89, 0.80)\",\"--color-primary-dark-700-alpha-300\":\"rgba(58, 35, 89, 0.70)\",\"--color-primary-dark-700-alpha-400\":\"rgba(58, 35, 89, 0.60)\",\"--color-primary-dark-700-alpha-500\":\"rgba(58, 35, 89, 0.50)\",\"--color-primary-dark-700-alpha-600\":\"rgba(58, 35, 89, 0.40)\",\"--color-primary-dark-700-alpha-700\":\"rgba(58, 35, 89, 0.30)\",\"--color-primary-dark-700-alpha-800\":\"rgba(58, 35, 89, 0.20)\",\"--color-primary-dark-700-alpha-900\":\"rgba(58, 35, 89, 0.10)\",\"--color-primary-dark-800\":\"rgb(52,32,80)\",\"--color-primary-dark-800-alpha-100\":\"rgba(52, 32, 80, 0.90)\",\"--color-primary-dark-800-alpha-200\":\"rgba(52, 32, 80, 0.80)\",\"--color-primary-dark-800-alpha-300\":\"rgba(52, 32, 80, 0.70)\",\"--color-primary-dark-800-alpha-400\":\"rgba(52, 32, 80, 0.60)\",\"--color-primary-dark-800-alpha-500\":\"rgba(52, 32, 80, 0.50)\",\"--color-primary-dark-800-alpha-600\":\"rgba(52, 32, 80, 0.40)\",\"--color-primary-dark-800-alpha-700\":\"rgba(52, 32, 80, 0.30)\",\"--color-primary-dark-800-alpha-800\":\"rgba(52, 32, 80, 0.20)\",\"--color-primary-dark-800-alpha-900\":\"rgba(52, 32, 80, 0.10)\",\"--color-primary-dark-900\":\"rgb(47,29,72)\",\"--color-primary-dark-900-alpha-100\":\"rgba(47, 29, 72, 0.90)\",\"--color-primary-dark-900-alpha-200\":\"rgba(47, 29, 72, 0.80)\",\"--color-primary-dark-900-alpha-300\":\"rgba(47, 29, 72, 0.70)\",\"--color-primary-dark-900-alpha-400\":\"rgba(47, 29, 72, 0.60)\",\"--color-primary-dark-900-alpha-500\":\"rgba(47, 29, 72, 0.50)\",\"--color-primary-dark-900-alpha-600\":\"rgba(47, 29, 72, 0.40)\",\"--color-primary-dark-900-alpha-700\":\"rgba(47, 29, 72, 0.30)\",\"--color-primary-dark-900-alpha-800\":\"rgba(47, 29, 72, 0.20)\",\"--color-primary-dark-900-alpha-900\":\"rgba(47, 29, 72, 0.10)\",\"--color-primary-dark-1000\":\"rgb(42,26,65)\",\"--color-primary-dark-1000-alpha-100\":\"rgba(42, 26, 65, 0.90)\",\"--color-primary-dark-1000-alpha-200\":\"rgba(42, 26, 65, 0.80)\",\"--color-primary-dark-1000-alpha-300\":\"rgba(42, 26, 65, 0.70)\",\"--color-primary-dark-1000-alpha-400\":\"rgba(42, 26, 65, 0.60)\",\"--color-primary-dark-1000-alpha-500\":\"rgba(42, 26, 65, 0.50)\",\"--color-primary-dark-1000-alpha-600\":\"rgba(42, 26, 65, 0.40)\",\"--color-primary-dark-1000-alpha-700\":\"rgba(42, 26, 65, 0.30)\",\"--color-primary-dark-1000-alpha-800\":\"rgba(42, 26, 65, 0.20)\",\"--color-primary-dark-1000-alpha-900\":\"rgba(42, 26, 65, 0.10)\",\"--color-primary-light-100\":\"rgb(148,109,201)\",\"--color-primary-light-100-alpha-100\":\"rgba(148, 109, 201, 0.90)\",\"--color-primary-light-100-alpha-200\":\"rgba(148, 109, 201, 0.80)\",\"--color-primary-light-100-alpha-300\":\"rgba(148, 109, 201, 0.70)\",\"--color-primary-light-100-alpha-400\":\"rgba(148, 109, 201, 0.60)\",\"--color-primary-light-100-alpha-500\":\"rgba(148, 109, 201, 0.50)\",\"--color-primary-light-100-alpha-600\":\"rgba(148, 109, 201, 0.40)\",\"--color-primary-light-100-alpha-700\":\"rgba(148, 109, 201, 0.30)\",\"--color-primary-light-100-alpha-800\":\"rgba(148, 109, 201, 0.20)\",\"--color-primary-light-100-alpha-900\":\"rgba(148, 109, 201, 0.10)\",\"--color-primary-light-200\":\"rgb(169,138,212)\",\"--color-primary-light-200-alpha-100\":\"rgba(169, 138, 212, 0.90)\",\"--color-primary-light-200-alpha-200\":\"rgba(169, 138, 212, 0.80)\",\"--color-primary-light-200-alpha-300\":\"rgba(169, 138, 212, 0.70)\",\"--color-primary-light-200-alpha-400\":\"rgba(169, 138, 212, 0.60)\",\"--color-primary-light-200-alpha-500\":\"rgba(169, 138, 212, 0.50)\",\"--color-primary-light-200-alpha-600\":\"rgba(169, 138, 212, 0.40)\",\"--color-primary-light-200-alpha-700\":\"rgba(169, 138, 212, 0.30)\",\"--color-primary-light-200-alpha-800\":\"rgba(169, 138, 212, 0.20)\",\"--color-primary-light-200-alpha-900\":\"rgba(169, 138, 212, 0.10)\",\"--color-primary-light-300\":\"rgb(186,161,221)\",\"--color-primary-light-300-alpha-100\":\"rgba(186, 161, 221, 0.90)\",\"--color-primary-light-300-alpha-200\":\"rgba(186, 161, 221, 0.80)\",\"--color-primary-light-300-alpha-300\":\"rgba(186, 161, 221, 0.70)\",\"--color-primary-light-300-alpha-400\":\"rgba(186, 161, 221, 0.60)\",\"--color-primary-light-300-alpha-500\":\"rgba(186, 161, 221, 0.50)\",\"--color-primary-light-300-alpha-600\":\"rgba(186, 161, 221, 0.40)\",\"--color-primary-light-300-alpha-700\":\"rgba(186, 161, 221, 0.30)\",\"--color-primary-light-300-alpha-800\":\"rgba(186, 161, 221, 0.20)\",\"--color-primary-light-300-alpha-900\":\"rgba(186, 161, 221, 0.10)\",\"--color-primary-light-400\":\"rgb(200,180,228)\",\"--color-primary-light-400-alpha-100\":\"rgba(200, 180, 228, 0.90)\",\"--color-primary-light-400-alpha-200\":\"rgba(200, 180, 228, 0.80)\",\"--color-primary-light-400-alpha-300\":\"rgba(200, 180, 228, 0.70)\",\"--color-primary-light-400-alpha-400\":\"rgba(200, 180, 228, 0.60)\",\"--color-primary-light-400-alpha-500\":\"rgba(200, 180, 228, 0.50)\",\"--color-primary-light-400-alpha-600\":\"rgba(200, 180, 228, 0.40)\",\"--color-primary-light-400-alpha-700\":\"rgba(200, 180, 228, 0.30)\",\"--color-primary-light-400-alpha-800\":\"rgba(200, 180, 228, 0.20)\",\"--color-primary-light-400-alpha-900\":\"rgba(200, 180, 228, 0.10)\",\"--color-primary-light-500\":\"rgb(211,195,233)\",\"--color-primary-light-500-alpha-100\":\"rgba(211, 195, 233, 0.90)\",\"--color-primary-light-500-alpha-200\":\"rgba(211, 195, 233, 0.80)\",\"--color-primary-light-500-alpha-300\":\"rgba(211, 195, 233, 0.70)\",\"--color-primary-light-500-alpha-400\":\"rgba(211, 195, 233, 0.60)\",\"--color-primary-light-500-alpha-500\":\"rgba(211, 195, 233, 0.50)\",\"--color-primary-light-500-alpha-600\":\"rgba(211, 195, 233, 0.40)\",\"--color-primary-light-500-alpha-700\":\"rgba(211, 195, 233, 0.30)\",\"--color-primary-light-500-alpha-800\":\"rgba(211, 195, 233, 0.20)\",\"--color-primary-light-500-alpha-900\":\"rgba(211, 195, 233, 0.10)\",\"--color-primary-light-600\":\"rgb(220,207,237)\",\"--color-primary-light-600-alpha-100\":\"rgba(220, 207, 237, 0.90)\",\"--color-primary-light-600-alpha-200\":\"rgba(220, 207, 237, 0.80)\",\"--color-primary-light-600-alpha-300\":\"rgba(220, 207, 237, 0.70)\",\"--color-primary-light-600-alpha-400\":\"rgba(220, 207, 237, 0.60)\",\"--color-primary-light-600-alpha-500\":\"rgba(220, 207, 237, 0.50)\",\"--color-primary-light-600-alpha-600\":\"rgba(220, 207, 237, 0.40)\",\"--color-primary-light-600-alpha-700\":\"rgba(220, 207, 237, 0.30)\",\"--color-primary-light-600-alpha-800\":\"rgba(220, 207, 237, 0.20)\",\"--color-primary-light-600-alpha-900\":\"rgba(220, 207, 237, 0.10)\",\"--color-primary-light-700\":\"rgb(227,217,241)\",\"--color-primary-light-700-alpha-100\":\"rgba(227, 217, 241, 0.90)\",\"--color-primary-light-700-alpha-200\":\"rgba(227, 217, 241, 0.80)\",\"--color-primary-light-700-alpha-300\":\"rgba(227, 217, 241, 0.70)\",\"--color-primary-light-700-alpha-400\":\"rgba(227, 217, 241, 0.60)\",\"--color-primary-light-700-alpha-500\":\"rgba(227, 217, 241, 0.50)\",\"--color-primary-light-700-alpha-600\":\"rgba(227, 217, 241, 0.40)\",\"--color-primary-light-700-alpha-700\":\"rgba(227, 217, 241, 0.30)\",\"--color-primary-light-700-alpha-800\":\"rgba(227, 217, 241, 0.20)\",\"--color-primary-light-700-alpha-900\":\"rgba(227, 217, 241, 0.10)\",\"--color-primary-light-800\":\"rgb(233,225,244)\",\"--color-primary-light-800-alpha-100\":\"rgba(233, 225, 244, 0.90)\",\"--color-primary-light-800-alpha-200\":\"rgba(233, 225, 244, 0.80)\",\"--color-primary-light-800-alpha-300\":\"rgba(233, 225, 244, 0.70)\",\"--color-primary-light-800-alpha-400\":\"rgba(233, 225, 244, 0.60)\",\"--color-primary-light-800-alpha-500\":\"rgba(233, 225, 244, 0.50)\",\"--color-primary-light-800-alpha-600\":\"rgba(233, 225, 244, 0.40)\",\"--color-primary-light-800-alpha-700\":\"rgba(233, 225, 244, 0.30)\",\"--color-primary-light-800-alpha-800\":\"rgba(233, 225, 244, 0.20)\",\"--color-primary-light-800-alpha-900\":\"rgba(233, 225, 244, 0.10)\",\"--color-primary-light-900\":\"rgb(237,231,246)\",\"--color-primary-light-900-alpha-100\":\"rgba(237, 231, 246, 0.90)\",\"--color-primary-light-900-alpha-200\":\"rgba(237, 231, 246, 0.80)\",\"--color-primary-light-900-alpha-300\":\"rgba(237, 231, 246, 0.70)\",\"--color-primary-light-900-alpha-400\":\"rgba(237, 231, 246, 0.60)\",\"--color-primary-light-900-alpha-500\":\"rgba(237, 231, 246, 0.50)\",\"--color-primary-light-900-alpha-600\":\"rgba(237, 231, 246, 0.40)\",\"--color-primary-light-900-alpha-700\":\"rgba(237, 231, 246, 0.30)\",\"--color-primary-light-900-alpha-800\":\"rgba(237, 231, 246, 0.20)\",\"--color-primary-light-900-alpha-900\":\"rgba(237, 231, 246, 0.10)\",\"--color-primary-light-1000\":\"rgb(255,255,255)\",\"--color-primary-light-1000-alpha-100\":\"rgba(255, 255, 255, 0.90)\",\"--color-primary-light-1000-alpha-200\":\"rgba(255, 255, 255, 0.80)\",\"--color-primary-light-1000-alpha-300\":\"rgba(255, 255, 255, 0.70)\",\"--color-primary-light-1000-alpha-400\":\"rgba(255, 255, 255, 0.60)\",\"--color-primary-light-1000-alpha-500\":\"rgba(255, 255, 255, 0.50)\",\"--color-primary-light-1000-alpha-600\":\"rgba(255, 255, 255, 0.40)\",\"--color-primary-light-1000-alpha-700\":\"rgba(255, 255, 255, 0.30)\",\"--color-primary-light-1000-alpha-800\":\"rgba(255, 255, 255, 0.20)\",\"--color-primary-light-1000-alpha-900\":\"rgba(255, 255, 255, 0.10)\",\"--color-theme\":\"rgb(121, 72, 187)\",\"--color-1000\":\"rgb(33, 33, 33)\",\"--color-950\":\"rgb(44,44,44)\",\"--color-900\":\"rgb(55,55,55)\",\"--color-850\":\"rgb(66,66,66)\",\"--color-800\":\"rgb(77,77,77)\",\"--color-750\":\"rgb(89,89,89)\",\"--color-700\":\"rgb(100,100,100)\",\"--color-650\":\"rgb(111,111,111)\",\"--color-600\":\"rgb(122,122,122)\",\"--color-550\":\"rgb(133,133,133)\",\"--color-500\":\"rgb(144,144,144)\",\"--color-450\":\"rgb(155,155,155)\",\"--color-400\":\"rgb(166,166,166)\",\"--color-350\":\"rgb(177,177,177)\",\"--color-300\":\"rgb(188,188,188)\",\"--color-250\":\"rgb(200,200,200)\",\"--color-200\":\"rgb(211,211,211)\",\"--color-150\":\"rgb(222,222,222)\",\"--color-100\":\"rgb(233,233,233)\",\"--color-050\":\"rgb(244,244,244)\",\"--color-000\":\"rgb(255,255,255)\"},\"extInfo\":{\"--color-app-background\":\"var(--color-primary-light-900-alpha-900)\",\"--color-main-background\":\"rgba(255, 255, 255, 1)\",\"--background-image\":\"none\",\"--background-image-position\":\"center\",\"--background-image-size\":\"cover\",\"--background-blur\":\"0\",\"--color-btn-hide\":\"#3bc2b2\",\"--color-btn-min\":\"#85c43b\",\"--color-btn-close\":\"#fab4a0\",\"--color-badge-primary\":\"var(--color-primary)\",\"--color-badge-secondary\":\"#e5a39f\",\"--color-badge-tertiary\":\"#e5a39f\"}}},{\"id\":\"grey\",\"name\":\"灰常美丽\",\"isDark\":false,\"isCustom\":false,\"config\":{\"themeColors\":{\"--color-primary\":\"rgb(108, 122, 137)\",\"--color-primary-dark-100\":\"rgb(97,110,123)\",\"--color-primary-dark-100-alpha-100\":\"rgba(97, 110, 123, 0.90)\",\"--color-primary-alpha-100\":\"rgba(108, 122, 137, 0.90)\",\"--color-primary-dark-100-alpha-200\":\"rgba(97, 110, 123, 0.80)\",\"--color-primary-alpha-200\":\"rgba(108, 122, 137, 0.80)\",\"--color-primary-dark-100-alpha-300\":\"rgba(97, 110, 123, 0.70)\",\"--color-primary-alpha-300\":\"rgba(108, 122, 137, 0.70)\",\"--color-primary-dark-100-alpha-400\":\"rgba(97, 110, 123, 0.60)\",\"--color-primary-alpha-400\":\"rgba(108, 122, 137, 0.60)\",\"--color-primary-dark-100-alpha-500\":\"rgba(97, 110, 123, 0.50)\",\"--color-primary-alpha-500\":\"rgba(108, 122, 137, 0.50)\",\"--color-primary-dark-100-alpha-600\":\"rgba(97, 110, 123, 0.40)\",\"--color-primary-alpha-600\":\"rgba(108, 122, 137, 0.40)\",\"--color-primary-dark-100-alpha-700\":\"rgba(97, 110, 123, 0.30)\",\"--color-primary-alpha-700\":\"rgba(108, 122, 137, 0.30)\",\"--color-primary-dark-100-alpha-800\":\"rgba(97, 110, 123, 0.20)\",\"--color-primary-alpha-800\":\"rgba(108, 122, 137, 0.20)\",\"--color-primary-dark-100-alpha-900\":\"rgba(97, 110, 123, 0.10)\",\"--color-primary-alpha-900\":\"rgba(108, 122, 137, 0.10)\",\"--color-primary-dark-200\":\"rgb(87,99,111)\",\"--color-primary-dark-200-alpha-100\":\"rgba(87, 99, 111, 0.90)\",\"--color-primary-dark-200-alpha-200\":\"rgba(87, 99, 111, 0.80)\",\"--color-primary-dark-200-alpha-300\":\"rgba(87, 99, 111, 0.70)\",\"--color-primary-dark-200-alpha-400\":\"rgba(87, 99, 111, 0.60)\",\"--color-primary-dark-200-alpha-500\":\"rgba(87, 99, 111, 0.50)\",\"--color-primary-dark-200-alpha-600\":\"rgba(87, 99, 111, 0.40)\",\"--color-primary-dark-200-alpha-700\":\"rgba(87, 99, 111, 0.30)\",\"--color-primary-dark-200-alpha-800\":\"rgba(87, 99, 111, 0.20)\",\"--color-primary-dark-200-alpha-900\":\"rgba(87, 99, 111, 0.10)\",\"--color-primary-dark-300\":\"rgb(78,89,100)\",\"--color-primary-dark-300-alpha-100\":\"rgba(78, 89, 100, 0.90)\",\"--color-primary-dark-300-alpha-200\":\"rgba(78, 89, 100, 0.80)\",\"--color-primary-dark-300-alpha-300\":\"rgba(78, 89, 100, 0.70)\",\"--color-primary-dark-300-alpha-400\":\"rgba(78, 89, 100, 0.60)\",\"--color-primary-dark-300-alpha-500\":\"rgba(78, 89, 100, 0.50)\",\"--color-primary-dark-300-alpha-600\":\"rgba(78, 89, 100, 0.40)\",\"--color-primary-dark-300-alpha-700\":\"rgba(78, 89, 100, 0.30)\",\"--color-primary-dark-300-alpha-800\":\"rgba(78, 89, 100, 0.20)\",\"--color-primary-dark-300-alpha-900\":\"rgba(78, 89, 100, 0.10)\",\"--color-primary-dark-400\":\"rgb(70,80,90)\",\"--color-primary-dark-400-alpha-100\":\"rgba(70, 80, 90, 0.90)\",\"--color-primary-dark-400-alpha-200\":\"rgba(70, 80, 90, 0.80)\",\"--color-primary-dark-400-alpha-300\":\"rgba(70, 80, 90, 0.70)\",\"--color-primary-dark-400-alpha-400\":\"rgba(70, 80, 90, 0.60)\",\"--color-primary-dark-400-alpha-500\":\"rgba(70, 80, 90, 0.50)\",\"--color-primary-dark-400-alpha-600\":\"rgba(70, 80, 90, 0.40)\",\"--color-primary-dark-400-alpha-700\":\"rgba(70, 80, 90, 0.30)\",\"--color-primary-dark-400-alpha-800\":\"rgba(70, 80, 90, 0.20)\",\"--color-primary-dark-400-alpha-900\":\"rgba(70, 80, 90, 0.10)\",\"--color-primary-dark-500\":\"rgb(63,72,81)\",\"--color-primary-dark-500-alpha-100\":\"rgba(63, 72, 81, 0.90)\",\"--color-primary-dark-500-alpha-200\":\"rgba(63, 72, 81, 0.80)\",\"--color-primary-dark-500-alpha-300\":\"rgba(63, 72, 81, 0.70)\",\"--color-primary-dark-500-alpha-400\":\"rgba(63, 72, 81, 0.60)\",\"--color-primary-dark-500-alpha-500\":\"rgba(63, 72, 81, 0.50)\",\"--color-primary-dark-500-alpha-600\":\"rgba(63, 72, 81, 0.40)\",\"--color-primary-dark-500-alpha-700\":\"rgba(63, 72, 81, 0.30)\",\"--color-primary-dark-500-alpha-800\":\"rgba(63, 72, 81, 0.20)\",\"--color-primary-dark-500-alpha-900\":\"rgba(63, 72, 81, 0.10)\",\"--color-primary-dark-600\":\"rgb(57,65,73)\",\"--color-primary-dark-600-alpha-100\":\"rgba(57, 65, 73, 0.90)\",\"--color-primary-dark-600-alpha-200\":\"rgba(57, 65, 73, 0.80)\",\"--color-primary-dark-600-alpha-300\":\"rgba(57, 65, 73, 0.70)\",\"--color-primary-dark-600-alpha-400\":\"rgba(57, 65, 73, 0.60)\",\"--color-primary-dark-600-alpha-500\":\"rgba(57, 65, 73, 0.50)\",\"--color-primary-dark-600-alpha-600\":\"rgba(57, 65, 73, 0.40)\",\"--color-primary-dark-600-alpha-700\":\"rgba(57, 65, 73, 0.30)\",\"--color-primary-dark-600-alpha-800\":\"rgba(57, 65, 73, 0.20)\",\"--color-primary-dark-600-alpha-900\":\"rgba(57, 65, 73, 0.10)\",\"--color-primary-dark-700\":\"rgb(51,59,66)\",\"--color-primary-dark-700-alpha-100\":\"rgba(51, 59, 66, 0.90)\",\"--color-primary-dark-700-alpha-200\":\"rgba(51, 59, 66, 0.80)\",\"--color-primary-dark-700-alpha-300\":\"rgba(51, 59, 66, 0.70)\",\"--color-primary-dark-700-alpha-400\":\"rgba(51, 59, 66, 0.60)\",\"--color-primary-dark-700-alpha-500\":\"rgba(51, 59, 66, 0.50)\",\"--color-primary-dark-700-alpha-600\":\"rgba(51, 59, 66, 0.40)\",\"--color-primary-dark-700-alpha-700\":\"rgba(51, 59, 66, 0.30)\",\"--color-primary-dark-700-alpha-800\":\"rgba(51, 59, 66, 0.20)\",\"--color-primary-dark-700-alpha-900\":\"rgba(51, 59, 66, 0.10)\",\"--color-primary-dark-800\":\"rgb(46,53,59)\",\"--color-primary-dark-800-alpha-100\":\"rgba(46, 53, 59, 0.90)\",\"--color-primary-dark-800-alpha-200\":\"rgba(46, 53, 59, 0.80)\",\"--color-primary-dark-800-alpha-300\":\"rgba(46, 53, 59, 0.70)\",\"--color-primary-dark-800-alpha-400\":\"rgba(46, 53, 59, 0.60)\",\"--color-primary-dark-800-alpha-500\":\"rgba(46, 53, 59, 0.50)\",\"--color-primary-dark-800-alpha-600\":\"rgba(46, 53, 59, 0.40)\",\"--color-primary-dark-800-alpha-700\":\"rgba(46, 53, 59, 0.30)\",\"--color-primary-dark-800-alpha-800\":\"rgba(46, 53, 59, 0.20)\",\"--color-primary-dark-800-alpha-900\":\"rgba(46, 53, 59, 0.10)\",\"--color-primary-dark-900\":\"rgb(41,48,53)\",\"--color-primary-dark-900-alpha-100\":\"rgba(41, 48, 53, 0.90)\",\"--color-primary-dark-900-alpha-200\":\"rgba(41, 48, 53, 0.80)\",\"--color-primary-dark-900-alpha-300\":\"rgba(41, 48, 53, 0.70)\",\"--color-primary-dark-900-alpha-400\":\"rgba(41, 48, 53, 0.60)\",\"--color-primary-dark-900-alpha-500\":\"rgba(41, 48, 53, 0.50)\",\"--color-primary-dark-900-alpha-600\":\"rgba(41, 48, 53, 0.40)\",\"--color-primary-dark-900-alpha-700\":\"rgba(41, 48, 53, 0.30)\",\"--color-primary-dark-900-alpha-800\":\"rgba(41, 48, 53, 0.20)\",\"--color-primary-dark-900-alpha-900\":\"rgba(41, 48, 53, 0.10)\",\"--color-primary-dark-1000\":\"rgb(37,43,48)\",\"--color-primary-dark-1000-alpha-100\":\"rgba(37, 43, 48, 0.90)\",\"--color-primary-dark-1000-alpha-200\":\"rgba(37, 43, 48, 0.80)\",\"--color-primary-dark-1000-alpha-300\":\"rgba(37, 43, 48, 0.70)\",\"--color-primary-dark-1000-alpha-400\":\"rgba(37, 43, 48, 0.60)\",\"--color-primary-dark-1000-alpha-500\":\"rgba(37, 43, 48, 0.50)\",\"--color-primary-dark-1000-alpha-600\":\"rgba(37, 43, 48, 0.40)\",\"--color-primary-dark-1000-alpha-700\":\"rgba(37, 43, 48, 0.30)\",\"--color-primary-dark-1000-alpha-800\":\"rgba(37, 43, 48, 0.20)\",\"--color-primary-dark-1000-alpha-900\":\"rgba(37, 43, 48, 0.10)\",\"--color-primary-light-100\":\"rgb(137,149,161)\",\"--color-primary-light-100-alpha-100\":\"rgba(137, 149, 161, 0.90)\",\"--color-primary-light-100-alpha-200\":\"rgba(137, 149, 161, 0.80)\",\"--color-primary-light-100-alpha-300\":\"rgba(137, 149, 161, 0.70)\",\"--color-primary-light-100-alpha-400\":\"rgba(137, 149, 161, 0.60)\",\"--color-primary-light-100-alpha-500\":\"rgba(137, 149, 161, 0.50)\",\"--color-primary-light-100-alpha-600\":\"rgba(137, 149, 161, 0.40)\",\"--color-primary-light-100-alpha-700\":\"rgba(137, 149, 161, 0.30)\",\"--color-primary-light-100-alpha-800\":\"rgba(137, 149, 161, 0.20)\",\"--color-primary-light-100-alpha-900\":\"rgba(137, 149, 161, 0.10)\",\"--color-primary-light-200\":\"rgb(161,170,180)\",\"--color-primary-light-200-alpha-100\":\"rgba(161, 170, 180, 0.90)\",\"--color-primary-light-200-alpha-200\":\"rgba(161, 170, 180, 0.80)\",\"--color-primary-light-200-alpha-300\":\"rgba(161, 170, 180, 0.70)\",\"--color-primary-light-200-alpha-400\":\"rgba(161, 170, 180, 0.60)\",\"--color-primary-light-200-alpha-500\":\"rgba(161, 170, 180, 0.50)\",\"--color-primary-light-200-alpha-600\":\"rgba(161, 170, 180, 0.40)\",\"--color-primary-light-200-alpha-700\":\"rgba(161, 170, 180, 0.30)\",\"--color-primary-light-200-alpha-800\":\"rgba(161, 170, 180, 0.20)\",\"--color-primary-light-200-alpha-900\":\"rgba(161, 170, 180, 0.10)\",\"--color-primary-light-300\":\"rgb(180,187,195)\",\"--color-primary-light-300-alpha-100\":\"rgba(180, 187, 195, 0.90)\",\"--color-primary-light-300-alpha-200\":\"rgba(180, 187, 195, 0.80)\",\"--color-primary-light-300-alpha-300\":\"rgba(180, 187, 195, 0.70)\",\"--color-primary-light-300-alpha-400\":\"rgba(180, 187, 195, 0.60)\",\"--color-primary-light-300-alpha-500\":\"rgba(180, 187, 195, 0.50)\",\"--color-primary-light-300-alpha-600\":\"rgba(180, 187, 195, 0.40)\",\"--color-primary-light-300-alpha-700\":\"rgba(180, 187, 195, 0.30)\",\"--color-primary-light-300-alpha-800\":\"rgba(180, 187, 195, 0.20)\",\"--color-primary-light-300-alpha-900\":\"rgba(180, 187, 195, 0.10)\",\"--color-primary-light-400\":\"rgb(195,201,207)\",\"--color-primary-light-400-alpha-100\":\"rgba(195, 201, 207, 0.90)\",\"--color-primary-light-400-alpha-200\":\"rgba(195, 201, 207, 0.80)\",\"--color-primary-light-400-alpha-300\":\"rgba(195, 201, 207, 0.70)\",\"--color-primary-light-400-alpha-400\":\"rgba(195, 201, 207, 0.60)\",\"--color-primary-light-400-alpha-500\":\"rgba(195, 201, 207, 0.50)\",\"--color-primary-light-400-alpha-600\":\"rgba(195, 201, 207, 0.40)\",\"--color-primary-light-400-alpha-700\":\"rgba(195, 201, 207, 0.30)\",\"--color-primary-light-400-alpha-800\":\"rgba(195, 201, 207, 0.20)\",\"--color-primary-light-400-alpha-900\":\"rgba(195, 201, 207, 0.10)\",\"--color-primary-light-500\":\"rgb(207,212,217)\",\"--color-primary-light-500-alpha-100\":\"rgba(207, 212, 217, 0.90)\",\"--color-primary-light-500-alpha-200\":\"rgba(207, 212, 217, 0.80)\",\"--color-primary-light-500-alpha-300\":\"rgba(207, 212, 217, 0.70)\",\"--color-primary-light-500-alpha-400\":\"rgba(207, 212, 217, 0.60)\",\"--color-primary-light-500-alpha-500\":\"rgba(207, 212, 217, 0.50)\",\"--color-primary-light-500-alpha-600\":\"rgba(207, 212, 217, 0.40)\",\"--color-primary-light-500-alpha-700\":\"rgba(207, 212, 217, 0.30)\",\"--color-primary-light-500-alpha-800\":\"rgba(207, 212, 217, 0.20)\",\"--color-primary-light-500-alpha-900\":\"rgba(207, 212, 217, 0.10)\",\"--color-primary-light-600\":\"rgb(217,221,225)\",\"--color-primary-light-600-alpha-100\":\"rgba(217, 221, 225, 0.90)\",\"--color-primary-light-600-alpha-200\":\"rgba(217, 221, 225, 0.80)\",\"--color-primary-light-600-alpha-300\":\"rgba(217, 221, 225, 0.70)\",\"--color-primary-light-600-alpha-400\":\"rgba(217, 221, 225, 0.60)\",\"--color-primary-light-600-alpha-500\":\"rgba(217, 221, 225, 0.50)\",\"--color-primary-light-600-alpha-600\":\"rgba(217, 221, 225, 0.40)\",\"--color-primary-light-600-alpha-700\":\"rgba(217, 221, 225, 0.30)\",\"--color-primary-light-600-alpha-800\":\"rgba(217, 221, 225, 0.20)\",\"--color-primary-light-600-alpha-900\":\"rgba(217, 221, 225, 0.10)\",\"--color-primary-light-700\":\"rgb(225,228,231)\",\"--color-primary-light-700-alpha-100\":\"rgba(225, 228, 231, 0.90)\",\"--color-primary-light-700-alpha-200\":\"rgba(225, 228, 231, 0.80)\",\"--color-primary-light-700-alpha-300\":\"rgba(225, 228, 231, 0.70)\",\"--color-primary-light-700-alpha-400\":\"rgba(225, 228, 231, 0.60)\",\"--color-primary-light-700-alpha-500\":\"rgba(225, 228, 231, 0.50)\",\"--color-primary-light-700-alpha-600\":\"rgba(225, 228, 231, 0.40)\",\"--color-primary-light-700-alpha-700\":\"rgba(225, 228, 231, 0.30)\",\"--color-primary-light-700-alpha-800\":\"rgba(225, 228, 231, 0.20)\",\"--color-primary-light-700-alpha-900\":\"rgba(225, 228, 231, 0.10)\",\"--color-primary-light-800\":\"rgb(231,233,236)\",\"--color-primary-light-800-alpha-100\":\"rgba(231, 233, 236, 0.90)\",\"--color-primary-light-800-alpha-200\":\"rgba(231, 233, 236, 0.80)\",\"--color-primary-light-800-alpha-300\":\"rgba(231, 233, 236, 0.70)\",\"--color-primary-light-800-alpha-400\":\"rgba(231, 233, 236, 0.60)\",\"--color-primary-light-800-alpha-500\":\"rgba(231, 233, 236, 0.50)\",\"--color-primary-light-800-alpha-600\":\"rgba(231, 233, 236, 0.40)\",\"--color-primary-light-800-alpha-700\":\"rgba(231, 233, 236, 0.30)\",\"--color-primary-light-800-alpha-800\":\"rgba(231, 233, 236, 0.20)\",\"--color-primary-light-800-alpha-900\":\"rgba(231, 233, 236, 0.10)\",\"--color-primary-light-900\":\"rgb(236,237,240)\",\"--color-primary-light-900-alpha-100\":\"rgba(236, 237, 240, 0.90)\",\"--color-primary-light-900-alpha-200\":\"rgba(236, 237, 240, 0.80)\",\"--color-primary-light-900-alpha-300\":\"rgba(236, 237, 240, 0.70)\",\"--color-primary-light-900-alpha-400\":\"rgba(236, 237, 240, 0.60)\",\"--color-primary-light-900-alpha-500\":\"rgba(236, 237, 240, 0.50)\",\"--color-primary-light-900-alpha-600\":\"rgba(236, 237, 240, 0.40)\",\"--color-primary-light-900-alpha-700\":\"rgba(236, 237, 240, 0.30)\",\"--color-primary-light-900-alpha-800\":\"rgba(236, 237, 240, 0.20)\",\"--color-primary-light-900-alpha-900\":\"rgba(236, 237, 240, 0.10)\",\"--color-primary-light-1000\":\"rgb(255,255,255)\",\"--color-primary-light-1000-alpha-100\":\"rgba(255, 255, 255, 0.90)\",\"--color-primary-light-1000-alpha-200\":\"rgba(255, 255, 255, 0.80)\",\"--color-primary-light-1000-alpha-300\":\"rgba(255, 255, 255, 0.70)\",\"--color-primary-light-1000-alpha-400\":\"rgba(255, 255, 255, 0.60)\",\"--color-primary-light-1000-alpha-500\":\"rgba(255, 255, 255, 0.50)\",\"--color-primary-light-1000-alpha-600\":\"rgba(255, 255, 255, 0.40)\",\"--color-primary-light-1000-alpha-700\":\"rgba(255, 255, 255, 0.30)\",\"--color-primary-light-1000-alpha-800\":\"rgba(255, 255, 255, 0.20)\",\"--color-primary-light-1000-alpha-900\":\"rgba(255, 255, 255, 0.10)\",\"--color-theme\":\"rgb(108, 122, 137)\",\"--color-1000\":\"rgb(33, 33, 33)\",\"--color-950\":\"rgb(44,44,44)\",\"--color-900\":\"rgb(55,55,55)\",\"--color-850\":\"rgb(66,66,66)\",\"--color-800\":\"rgb(77,77,77)\",\"--color-750\":\"rgb(89,89,89)\",\"--color-700\":\"rgb(100,100,100)\",\"--color-650\":\"rgb(111,111,111)\",\"--color-600\":\"rgb(122,122,122)\",\"--color-550\":\"rgb(133,133,133)\",\"--color-500\":\"rgb(144,144,144)\",\"--color-450\":\"rgb(155,155,155)\",\"--color-400\":\"rgb(166,166,166)\",\"--color-350\":\"rgb(177,177,177)\",\"--color-300\":\"rgb(188,188,188)\",\"--color-250\":\"rgb(200,200,200)\",\"--color-200\":\"rgb(211,211,211)\",\"--color-150\":\"rgb(222,222,222)\",\"--color-100\":\"rgb(233,233,233)\",\"--color-050\":\"rgb(244,244,244)\",\"--color-000\":\"rgb(255,255,255)\"},\"extInfo\":{\"--color-app-background\":\"var(--color-primary-light-900-alpha-900)\",\"--color-main-background\":\"rgba(255, 255, 255, 1)\",\"--background-image\":\"none\",\"--background-image-position\":\"center\",\"--background-image-size\":\"cover\",\"--background-blur\":\"0\",\"--color-btn-hide\":\"#3bc2b2\",\"--color-btn-min\":\"#85c43b\",\"--color-btn-close\":\"#fab4a0\",\"--color-badge-primary\":\"var(--color-primary)\",\"--color-badge-secondary\":\"#b19b9f\",\"--color-badge-tertiary\":\"#b19b9f\"}}},{\"id\":\"ming\",\"name\":\"青出于黑\",\"isDark\":false,\"isCustom\":false,\"config\":{\"themeColors\":{\"--color-primary\":\"rgb(51, 110, 123)\",\"--color-primary-dark-100\":\"rgb(46,99,111)\",\"--color-primary-dark-100-alpha-100\":\"rgba(46, 99, 111, 0.90)\",\"--color-primary-alpha-100\":\"rgba(51, 110, 123, 0.90)\",\"--color-primary-dark-100-alpha-200\":\"rgba(46, 99, 111, 0.80)\",\"--color-primary-alpha-200\":\"rgba(51, 110, 123, 0.80)\",\"--color-primary-dark-100-alpha-300\":\"rgba(46, 99, 111, 0.70)\",\"--color-primary-alpha-300\":\"rgba(51, 110, 123, 0.70)\",\"--color-primary-dark-100-alpha-400\":\"rgba(46, 99, 111, 0.60)\",\"--color-primary-alpha-400\":\"rgba(51, 110, 123, 0.60)\",\"--color-primary-dark-100-alpha-500\":\"rgba(46, 99, 111, 0.50)\",\"--color-primary-alpha-500\":\"rgba(51, 110, 123, 0.50)\",\"--color-primary-dark-100-alpha-600\":\"rgba(46, 99, 111, 0.40)\",\"--color-primary-alpha-600\":\"rgba(51, 110, 123, 0.40)\",\"--color-primary-dark-100-alpha-700\":\"rgba(46, 99, 111, 0.30)\",\"--color-primary-alpha-700\":\"rgba(51, 110, 123, 0.30)\",\"--color-primary-dark-100-alpha-800\":\"rgba(46, 99, 111, 0.20)\",\"--color-primary-alpha-800\":\"rgba(51, 110, 123, 0.20)\",\"--color-primary-dark-100-alpha-900\":\"rgba(46, 99, 111, 0.10)\",\"--color-primary-alpha-900\":\"rgba(51, 110, 123, 0.10)\",\"--color-primary-dark-200\":\"rgb(41,89,100)\",\"--color-primary-dark-200-alpha-100\":\"rgba(41, 89, 100, 0.90)\",\"--color-primary-dark-200-alpha-200\":\"rgba(41, 89, 100, 0.80)\",\"--color-primary-dark-200-alpha-300\":\"rgba(41, 89, 100, 0.70)\",\"--color-primary-dark-200-alpha-400\":\"rgba(41, 89, 100, 0.60)\",\"--color-primary-dark-200-alpha-500\":\"rgba(41, 89, 100, 0.50)\",\"--color-primary-dark-200-alpha-600\":\"rgba(41, 89, 100, 0.40)\",\"--color-primary-dark-200-alpha-700\":\"rgba(41, 89, 100, 0.30)\",\"--color-primary-dark-200-alpha-800\":\"rgba(41, 89, 100, 0.20)\",\"--color-primary-dark-200-alpha-900\":\"rgba(41, 89, 100, 0.10)\",\"--color-primary-dark-300\":\"rgb(37,80,90)\",\"--color-primary-dark-300-alpha-100\":\"rgba(37, 80, 90, 0.90)\",\"--color-primary-dark-300-alpha-200\":\"rgba(37, 80, 90, 0.80)\",\"--color-primary-dark-300-alpha-300\":\"rgba(37, 80, 90, 0.70)\",\"--color-primary-dark-300-alpha-400\":\"rgba(37, 80, 90, 0.60)\",\"--color-primary-dark-300-alpha-500\":\"rgba(37, 80, 90, 0.50)\",\"--color-primary-dark-300-alpha-600\":\"rgba(37, 80, 90, 0.40)\",\"--color-primary-dark-300-alpha-700\":\"rgba(37, 80, 90, 0.30)\",\"--color-primary-dark-300-alpha-800\":\"rgba(37, 80, 90, 0.20)\",\"--color-primary-dark-300-alpha-900\":\"rgba(37, 80, 90, 0.10)\",\"--color-primary-dark-400\":\"rgb(33,72,81)\",\"--color-primary-dark-400-alpha-100\":\"rgba(33, 72, 81, 0.90)\",\"--color-primary-dark-400-alpha-200\":\"rgba(33, 72, 81, 0.80)\",\"--color-primary-dark-400-alpha-300\":\"rgba(33, 72, 81, 0.70)\",\"--color-primary-dark-400-alpha-400\":\"rgba(33, 72, 81, 0.60)\",\"--color-primary-dark-400-alpha-500\":\"rgba(33, 72, 81, 0.50)\",\"--color-primary-dark-400-alpha-600\":\"rgba(33, 72, 81, 0.40)\",\"--color-primary-dark-400-alpha-700\":\"rgba(33, 72, 81, 0.30)\",\"--color-primary-dark-400-alpha-800\":\"rgba(33, 72, 81, 0.20)\",\"--color-primary-dark-400-alpha-900\":\"rgba(33, 72, 81, 0.10)\",\"--color-primary-dark-500\":\"rgb(30,65,73)\",\"--color-primary-dark-500-alpha-100\":\"rgba(30, 65, 73, 0.90)\",\"--color-primary-dark-500-alpha-200\":\"rgba(30, 65, 73, 0.80)\",\"--color-primary-dark-500-alpha-300\":\"rgba(30, 65, 73, 0.70)\",\"--color-primary-dark-500-alpha-400\":\"rgba(30, 65, 73, 0.60)\",\"--color-primary-dark-500-alpha-500\":\"rgba(30, 65, 73, 0.50)\",\"--color-primary-dark-500-alpha-600\":\"rgba(30, 65, 73, 0.40)\",\"--color-primary-dark-500-alpha-700\":\"rgba(30, 65, 73, 0.30)\",\"--color-primary-dark-500-alpha-800\":\"rgba(30, 65, 73, 0.20)\",\"--color-primary-dark-500-alpha-900\":\"rgba(30, 65, 73, 0.10)\",\"--color-primary-dark-600\":\"rgb(27,59,66)\",\"--color-primary-dark-600-alpha-100\":\"rgba(27, 59, 66, 0.90)\",\"--color-primary-dark-600-alpha-200\":\"rgba(27, 59, 66, 0.80)\",\"--color-primary-dark-600-alpha-300\":\"rgba(27, 59, 66, 0.70)\",\"--color-primary-dark-600-alpha-400\":\"rgba(27, 59, 66, 0.60)\",\"--color-primary-dark-600-alpha-500\":\"rgba(27, 59, 66, 0.50)\",\"--color-primary-dark-600-alpha-600\":\"rgba(27, 59, 66, 0.40)\",\"--color-primary-dark-600-alpha-700\":\"rgba(27, 59, 66, 0.30)\",\"--color-primary-dark-600-alpha-800\":\"rgba(27, 59, 66, 0.20)\",\"--color-primary-dark-600-alpha-900\":\"rgba(27, 59, 66, 0.10)\",\"--color-primary-dark-700\":\"rgb(24,53,59)\",\"--color-primary-dark-700-alpha-100\":\"rgba(24, 53, 59, 0.90)\",\"--color-primary-dark-700-alpha-200\":\"rgba(24, 53, 59, 0.80)\",\"--color-primary-dark-700-alpha-300\":\"rgba(24, 53, 59, 0.70)\",\"--color-primary-dark-700-alpha-400\":\"rgba(24, 53, 59, 0.60)\",\"--color-primary-dark-700-alpha-500\":\"rgba(24, 53, 59, 0.50)\",\"--color-primary-dark-700-alpha-600\":\"rgba(24, 53, 59, 0.40)\",\"--color-primary-dark-700-alpha-700\":\"rgba(24, 53, 59, 0.30)\",\"--color-primary-dark-700-alpha-800\":\"rgba(24, 53, 59, 0.20)\",\"--color-primary-dark-700-alpha-900\":\"rgba(24, 53, 59, 0.10)\",\"--color-primary-dark-800\":\"rgb(22,48,53)\",\"--color-primary-dark-800-alpha-100\":\"rgba(22, 48, 53, 0.90)\",\"--color-primary-dark-800-alpha-200\":\"rgba(22, 48, 53, 0.80)\",\"--color-primary-dark-800-alpha-300\":\"rgba(22, 48, 53, 0.70)\",\"--color-primary-dark-800-alpha-400\":\"rgba(22, 48, 53, 0.60)\",\"--color-primary-dark-800-alpha-500\":\"rgba(22, 48, 53, 0.50)\",\"--color-primary-dark-800-alpha-600\":\"rgba(22, 48, 53, 0.40)\",\"--color-primary-dark-800-alpha-700\":\"rgba(22, 48, 53, 0.30)\",\"--color-primary-dark-800-alpha-800\":\"rgba(22, 48, 53, 0.20)\",\"--color-primary-dark-800-alpha-900\":\"rgba(22, 48, 53, 0.10)\",\"--color-primary-dark-900\":\"rgb(20,43,48)\",\"--color-primary-dark-900-alpha-100\":\"rgba(20, 43, 48, 0.90)\",\"--color-primary-dark-900-alpha-200\":\"rgba(20, 43, 48, 0.80)\",\"--color-primary-dark-900-alpha-300\":\"rgba(20, 43, 48, 0.70)\",\"--color-primary-dark-900-alpha-400\":\"rgba(20, 43, 48, 0.60)\",\"--color-primary-dark-900-alpha-500\":\"rgba(20, 43, 48, 0.50)\",\"--color-primary-dark-900-alpha-600\":\"rgba(20, 43, 48, 0.40)\",\"--color-primary-dark-900-alpha-700\":\"rgba(20, 43, 48, 0.30)\",\"--color-primary-dark-900-alpha-800\":\"rgba(20, 43, 48, 0.20)\",\"--color-primary-dark-900-alpha-900\":\"rgba(20, 43, 48, 0.10)\",\"--color-primary-dark-1000\":\"rgb(18,39,43)\",\"--color-primary-dark-1000-alpha-100\":\"rgba(18, 39, 43, 0.90)\",\"--color-primary-dark-1000-alpha-200\":\"rgba(18, 39, 43, 0.80)\",\"--color-primary-dark-1000-alpha-300\":\"rgba(18, 39, 43, 0.70)\",\"--color-primary-dark-1000-alpha-400\":\"rgba(18, 39, 43, 0.60)\",\"--color-primary-dark-1000-alpha-500\":\"rgba(18, 39, 43, 0.50)\",\"--color-primary-dark-1000-alpha-600\":\"rgba(18, 39, 43, 0.40)\",\"--color-primary-dark-1000-alpha-700\":\"rgba(18, 39, 43, 0.30)\",\"--color-primary-dark-1000-alpha-800\":\"rgba(18, 39, 43, 0.20)\",\"--color-primary-dark-1000-alpha-900\":\"rgba(18, 39, 43, 0.10)\",\"--color-primary-light-100\":\"rgb(92,139,149)\",\"--color-primary-light-100-alpha-100\":\"rgba(92, 139, 149, 0.90)\",\"--color-primary-light-100-alpha-200\":\"rgba(92, 139, 149, 0.80)\",\"--color-primary-light-100-alpha-300\":\"rgba(92, 139, 149, 0.70)\",\"--color-primary-light-100-alpha-400\":\"rgba(92, 139, 149, 0.60)\",\"--color-primary-light-100-alpha-500\":\"rgba(92, 139, 149, 0.50)\",\"--color-primary-light-100-alpha-600\":\"rgba(92, 139, 149, 0.40)\",\"--color-primary-light-100-alpha-700\":\"rgba(92, 139, 149, 0.30)\",\"--color-primary-light-100-alpha-800\":\"rgba(92, 139, 149, 0.20)\",\"--color-primary-light-100-alpha-900\":\"rgba(92, 139, 149, 0.10)\",\"--color-primary-light-200\":\"rgb(125,162,170)\",\"--color-primary-light-200-alpha-100\":\"rgba(125, 162, 170, 0.90)\",\"--color-primary-light-200-alpha-200\":\"rgba(125, 162, 170, 0.80)\",\"--color-primary-light-200-alpha-300\":\"rgba(125, 162, 170, 0.70)\",\"--color-primary-light-200-alpha-400\":\"rgba(125, 162, 170, 0.60)\",\"--color-primary-light-200-alpha-500\":\"rgba(125, 162, 170, 0.50)\",\"--color-primary-light-200-alpha-600\":\"rgba(125, 162, 170, 0.40)\",\"--color-primary-light-200-alpha-700\":\"rgba(125, 162, 170, 0.30)\",\"--color-primary-light-200-alpha-800\":\"rgba(125, 162, 170, 0.20)\",\"--color-primary-light-200-alpha-900\":\"rgba(125, 162, 170, 0.10)\",\"--color-primary-light-300\":\"rgb(151,181,187)\",\"--color-primary-light-300-alpha-100\":\"rgba(151, 181, 187, 0.90)\",\"--color-primary-light-300-alpha-200\":\"rgba(151, 181, 187, 0.80)\",\"--color-primary-light-300-alpha-300\":\"rgba(151, 181, 187, 0.70)\",\"--color-primary-light-300-alpha-400\":\"rgba(151, 181, 187, 0.60)\",\"--color-primary-light-300-alpha-500\":\"rgba(151, 181, 187, 0.50)\",\"--color-primary-light-300-alpha-600\":\"rgba(151, 181, 187, 0.40)\",\"--color-primary-light-300-alpha-700\":\"rgba(151, 181, 187, 0.30)\",\"--color-primary-light-300-alpha-800\":\"rgba(151, 181, 187, 0.20)\",\"--color-primary-light-300-alpha-900\":\"rgba(151, 181, 187, 0.10)\",\"--color-primary-light-400\":\"rgb(172,196,201)\",\"--color-primary-light-400-alpha-100\":\"rgba(172, 196, 201, 0.90)\",\"--color-primary-light-400-alpha-200\":\"rgba(172, 196, 201, 0.80)\",\"--color-primary-light-400-alpha-300\":\"rgba(172, 196, 201, 0.70)\",\"--color-primary-light-400-alpha-400\":\"rgba(172, 196, 201, 0.60)\",\"--color-primary-light-400-alpha-500\":\"rgba(172, 196, 201, 0.50)\",\"--color-primary-light-400-alpha-600\":\"rgba(172, 196, 201, 0.40)\",\"--color-primary-light-400-alpha-700\":\"rgba(172, 196, 201, 0.30)\",\"--color-primary-light-400-alpha-800\":\"rgba(172, 196, 201, 0.20)\",\"--color-primary-light-400-alpha-900\":\"rgba(172, 196, 201, 0.10)\",\"--color-primary-light-500\":\"rgb(189,208,212)\",\"--color-primary-light-500-alpha-100\":\"rgba(189, 208, 212, 0.90)\",\"--color-primary-light-500-alpha-200\":\"rgba(189, 208, 212, 0.80)\",\"--color-primary-light-500-alpha-300\":\"rgba(189, 208, 212, 0.70)\",\"--color-primary-light-500-alpha-400\":\"rgba(189, 208, 212, 0.60)\",\"--color-primary-light-500-alpha-500\":\"rgba(189, 208, 212, 0.50)\",\"--color-primary-light-500-alpha-600\":\"rgba(189, 208, 212, 0.40)\",\"--color-primary-light-500-alpha-700\":\"rgba(189, 208, 212, 0.30)\",\"--color-primary-light-500-alpha-800\":\"rgba(189, 208, 212, 0.20)\",\"--color-primary-light-500-alpha-900\":\"rgba(189, 208, 212, 0.10)\",\"--color-primary-light-600\":\"rgb(202,217,221)\",\"--color-primary-light-600-alpha-100\":\"rgba(202, 217, 221, 0.90)\",\"--color-primary-light-600-alpha-200\":\"rgba(202, 217, 221, 0.80)\",\"--color-primary-light-600-alpha-300\":\"rgba(202, 217, 221, 0.70)\",\"--color-primary-light-600-alpha-400\":\"rgba(202, 217, 221, 0.60)\",\"--color-primary-light-600-alpha-500\":\"rgba(202, 217, 221, 0.50)\",\"--color-primary-light-600-alpha-600\":\"rgba(202, 217, 221, 0.40)\",\"--color-primary-light-600-alpha-700\":\"rgba(202, 217, 221, 0.30)\",\"--color-primary-light-600-alpha-800\":\"rgba(202, 217, 221, 0.20)\",\"--color-primary-light-600-alpha-900\":\"rgba(202, 217, 221, 0.10)\",\"--color-primary-light-700\":\"rgb(213,225,228)\",\"--color-primary-light-700-alpha-100\":\"rgba(213, 225, 228, 0.90)\",\"--color-primary-light-700-alpha-200\":\"rgba(213, 225, 228, 0.80)\",\"--color-primary-light-700-alpha-300\":\"rgba(213, 225, 228, 0.70)\",\"--color-primary-light-700-alpha-400\":\"rgba(213, 225, 228, 0.60)\",\"--color-primary-light-700-alpha-500\":\"rgba(213, 225, 228, 0.50)\",\"--color-primary-light-700-alpha-600\":\"rgba(213, 225, 228, 0.40)\",\"--color-primary-light-700-alpha-700\":\"rgba(213, 225, 228, 0.30)\",\"--color-primary-light-700-alpha-800\":\"rgba(213, 225, 228, 0.20)\",\"--color-primary-light-700-alpha-900\":\"rgba(213, 225, 228, 0.10)\",\"--color-primary-light-800\":\"rgb(221,231,233)\",\"--color-primary-light-800-alpha-100\":\"rgba(221, 231, 233, 0.90)\",\"--color-primary-light-800-alpha-200\":\"rgba(221, 231, 233, 0.80)\",\"--color-primary-light-800-alpha-300\":\"rgba(221, 231, 233, 0.70)\",\"--color-primary-light-800-alpha-400\":\"rgba(221, 231, 233, 0.60)\",\"--color-primary-light-800-alpha-500\":\"rgba(221, 231, 233, 0.50)\",\"--color-primary-light-800-alpha-600\":\"rgba(221, 231, 233, 0.40)\",\"--color-primary-light-800-alpha-700\":\"rgba(221, 231, 233, 0.30)\",\"--color-primary-light-800-alpha-800\":\"rgba(221, 231, 233, 0.20)\",\"--color-primary-light-800-alpha-900\":\"rgba(221, 231, 233, 0.10)\",\"--color-primary-light-900\":\"rgb(228,236,237)\",\"--color-primary-light-900-alpha-100\":\"rgba(228, 236, 237, 0.90)\",\"--color-primary-light-900-alpha-200\":\"rgba(228, 236, 237, 0.80)\",\"--color-primary-light-900-alpha-300\":\"rgba(228, 236, 237, 0.70)\",\"--color-primary-light-900-alpha-400\":\"rgba(228, 236, 237, 0.60)\",\"--color-primary-light-900-alpha-500\":\"rgba(228, 236, 237, 0.50)\",\"--color-primary-light-900-alpha-600\":\"rgba(228, 236, 237, 0.40)\",\"--color-primary-light-900-alpha-700\":\"rgba(228, 236, 237, 0.30)\",\"--color-primary-light-900-alpha-800\":\"rgba(228, 236, 237, 0.20)\",\"--color-primary-light-900-alpha-900\":\"rgba(228, 236, 237, 0.10)\",\"--color-primary-light-1000\":\"rgb(255,255,255)\",\"--color-primary-light-1000-alpha-100\":\"rgba(255, 255, 255, 0.90)\",\"--color-primary-light-1000-alpha-200\":\"rgba(255, 255, 255, 0.80)\",\"--color-primary-light-1000-alpha-300\":\"rgba(255, 255, 255, 0.70)\",\"--color-primary-light-1000-alpha-400\":\"rgba(255, 255, 255, 0.60)\",\"--color-primary-light-1000-alpha-500\":\"rgba(255, 255, 255, 0.50)\",\"--color-primary-light-1000-alpha-600\":\"rgba(255, 255, 255, 0.40)\",\"--color-primary-light-1000-alpha-700\":\"rgba(255, 255, 255, 0.30)\",\"--color-primary-light-1000-alpha-800\":\"rgba(255, 255, 255, 0.20)\",\"--color-primary-light-1000-alpha-900\":\"rgba(255, 255, 255, 0.10)\",\"--color-theme\":\"rgb(51, 110, 123)\",\"--color-1000\":\"rgb(33, 33, 33)\",\"--color-950\":\"rgb(44,44,44)\",\"--color-900\":\"rgb(55,55,55)\",\"--color-850\":\"rgb(66,66,66)\",\"--color-800\":\"rgb(77,77,77)\",\"--color-750\":\"rgb(89,89,89)\",\"--color-700\":\"rgb(100,100,100)\",\"--color-650\":\"rgb(111,111,111)\",\"--color-600\":\"rgb(122,122,122)\",\"--color-550\":\"rgb(133,133,133)\",\"--color-500\":\"rgb(144,144,144)\",\"--color-450\":\"rgb(155,155,155)\",\"--color-400\":\"rgb(166,166,166)\",\"--color-350\":\"rgb(177,177,177)\",\"--color-300\":\"rgb(188,188,188)\",\"--color-250\":\"rgb(200,200,200)\",\"--color-200\":\"rgb(211,211,211)\",\"--color-150\":\"rgb(222,222,222)\",\"--color-100\":\"rgb(233,233,233)\",\"--color-050\":\"rgb(244,244,244)\",\"--color-000\":\"rgb(255,255,255)\"},\"extInfo\":{\"--color-app-background\":\"var(--color-primary-light-900-alpha-900)\",\"--color-main-background\":\"rgba(255, 255, 255, 1)\",\"--background-image\":\"none\",\"--background-image-position\":\"center\",\"--background-image-size\":\"cover\",\"--background-blur\":\"0\",\"--color-btn-hide\":\"#3bc2b2\",\"--color-btn-min\":\"#85c43b\",\"--color-btn-close\":\"#fab4a0\",\"--color-badge-primary\":\"var(--color-primary)\",\"--color-badge-secondary\":\"#6376a2\",\"--color-badge-tertiary\":\"#6376a2\"}}},{\"id\":\"blue2\",\"name\":\"清热板蓝\",\"isDark\":false,\"isCustom\":false,\"config\":{\"themeColors\":{\"--color-primary\":\"rgb(79, 98, 208)\",\"--color-primary-dark-100\":\"rgb(71,88,187)\",\"--color-primary-dark-100-alpha-100\":\"rgba(71, 88, 187, 0.90)\",\"--color-primary-alpha-100\":\"rgba(79, 98, 208, 0.90)\",\"--color-primary-dark-100-alpha-200\":\"rgba(71, 88, 187, 0.80)\",\"--color-primary-alpha-200\":\"rgba(79, 98, 208, 0.80)\",\"--color-primary-dark-100-alpha-300\":\"rgba(71, 88, 187, 0.70)\",\"--color-primary-alpha-300\":\"rgba(79, 98, 208, 0.70)\",\"--color-primary-dark-100-alpha-400\":\"rgba(71, 88, 187, 0.60)\",\"--color-primary-alpha-400\":\"rgba(79, 98, 208, 0.60)\",\"--color-primary-dark-100-alpha-500\":\"rgba(71, 88, 187, 0.50)\",\"--color-primary-alpha-500\":\"rgba(79, 98, 208, 0.50)\",\"--color-primary-dark-100-alpha-600\":\"rgba(71, 88, 187, 0.40)\",\"--color-primary-alpha-600\":\"rgba(79, 98, 208, 0.40)\",\"--color-primary-dark-100-alpha-700\":\"rgba(71, 88, 187, 0.30)\",\"--color-primary-alpha-700\":\"rgba(79, 98, 208, 0.30)\",\"--color-primary-dark-100-alpha-800\":\"rgba(71, 88, 187, 0.20)\",\"--color-primary-alpha-800\":\"rgba(79, 98, 208, 0.20)\",\"--color-primary-dark-100-alpha-900\":\"rgba(71, 88, 187, 0.10)\",\"--color-primary-alpha-900\":\"rgba(79, 98, 208, 0.10)\",\"--color-primary-dark-200\":\"rgb(64,79,168)\",\"--color-primary-dark-200-alpha-100\":\"rgba(64, 79, 168, 0.90)\",\"--color-primary-dark-200-alpha-200\":\"rgba(64, 79, 168, 0.80)\",\"--color-primary-dark-200-alpha-300\":\"rgba(64, 79, 168, 0.70)\",\"--color-primary-dark-200-alpha-400\":\"rgba(64, 79, 168, 0.60)\",\"--color-primary-dark-200-alpha-500\":\"rgba(64, 79, 168, 0.50)\",\"--color-primary-dark-200-alpha-600\":\"rgba(64, 79, 168, 0.40)\",\"--color-primary-dark-200-alpha-700\":\"rgba(64, 79, 168, 0.30)\",\"--color-primary-dark-200-alpha-800\":\"rgba(64, 79, 168, 0.20)\",\"--color-primary-dark-200-alpha-900\":\"rgba(64, 79, 168, 0.10)\",\"--color-primary-dark-300\":\"rgb(58,71,151)\",\"--color-primary-dark-300-alpha-100\":\"rgba(58, 71, 151, 0.90)\",\"--color-primary-dark-300-alpha-200\":\"rgba(58, 71, 151, 0.80)\",\"--color-primary-dark-300-alpha-300\":\"rgba(58, 71, 151, 0.70)\",\"--color-primary-dark-300-alpha-400\":\"rgba(58, 71, 151, 0.60)\",\"--color-primary-dark-300-alpha-500\":\"rgba(58, 71, 151, 0.50)\",\"--color-primary-dark-300-alpha-600\":\"rgba(58, 71, 151, 0.40)\",\"--color-primary-dark-300-alpha-700\":\"rgba(58, 71, 151, 0.30)\",\"--color-primary-dark-300-alpha-800\":\"rgba(58, 71, 151, 0.20)\",\"--color-primary-dark-300-alpha-900\":\"rgba(58, 71, 151, 0.10)\",\"--color-primary-dark-400\":\"rgb(52,64,136)\",\"--color-primary-dark-400-alpha-100\":\"rgba(52, 64, 136, 0.90)\",\"--color-primary-dark-400-alpha-200\":\"rgba(52, 64, 136, 0.80)\",\"--color-primary-dark-400-alpha-300\":\"rgba(52, 64, 136, 0.70)\",\"--color-primary-dark-400-alpha-400\":\"rgba(52, 64, 136, 0.60)\",\"--color-primary-dark-400-alpha-500\":\"rgba(52, 64, 136, 0.50)\",\"--color-primary-dark-400-alpha-600\":\"rgba(52, 64, 136, 0.40)\",\"--color-primary-dark-400-alpha-700\":\"rgba(52, 64, 136, 0.30)\",\"--color-primary-dark-400-alpha-800\":\"rgba(52, 64, 136, 0.20)\",\"--color-primary-dark-400-alpha-900\":\"rgba(52, 64, 136, 0.10)\",\"--color-primary-dark-500\":\"rgb(47,58,122)\",\"--color-primary-dark-500-alpha-100\":\"rgba(47, 58, 122, 0.90)\",\"--color-primary-dark-500-alpha-200\":\"rgba(47, 58, 122, 0.80)\",\"--color-primary-dark-500-alpha-300\":\"rgba(47, 58, 122, 0.70)\",\"--color-primary-dark-500-alpha-400\":\"rgba(47, 58, 122, 0.60)\",\"--color-primary-dark-500-alpha-500\":\"rgba(47, 58, 122, 0.50)\",\"--color-primary-dark-500-alpha-600\":\"rgba(47, 58, 122, 0.40)\",\"--color-primary-dark-500-alpha-700\":\"rgba(47, 58, 122, 0.30)\",\"--color-primary-dark-500-alpha-800\":\"rgba(47, 58, 122, 0.20)\",\"--color-primary-dark-500-alpha-900\":\"rgba(47, 58, 122, 0.10)\",\"--color-primary-dark-600\":\"rgb(42,52,110)\",\"--color-primary-dark-600-alpha-100\":\"rgba(42, 52, 110, 0.90)\",\"--color-primary-dark-600-alpha-200\":\"rgba(42, 52, 110, 0.80)\",\"--color-primary-dark-600-alpha-300\":\"rgba(42, 52, 110, 0.70)\",\"--color-primary-dark-600-alpha-400\":\"rgba(42, 52, 110, 0.60)\",\"--color-primary-dark-600-alpha-500\":\"rgba(42, 52, 110, 0.50)\",\"--color-primary-dark-600-alpha-600\":\"rgba(42, 52, 110, 0.40)\",\"--color-primary-dark-600-alpha-700\":\"rgba(42, 52, 110, 0.30)\",\"--color-primary-dark-600-alpha-800\":\"rgba(42, 52, 110, 0.20)\",\"--color-primary-dark-600-alpha-900\":\"rgba(42, 52, 110, 0.10)\",\"--color-primary-dark-700\":\"rgb(38,47,99)\",\"--color-primary-dark-700-alpha-100\":\"rgba(38, 47, 99, 0.90)\",\"--color-primary-dark-700-alpha-200\":\"rgba(38, 47, 99, 0.80)\",\"--color-primary-dark-700-alpha-300\":\"rgba(38, 47, 99, 0.70)\",\"--color-primary-dark-700-alpha-400\":\"rgba(38, 47, 99, 0.60)\",\"--color-primary-dark-700-alpha-500\":\"rgba(38, 47, 99, 0.50)\",\"--color-primary-dark-700-alpha-600\":\"rgba(38, 47, 99, 0.40)\",\"--color-primary-dark-700-alpha-700\":\"rgba(38, 47, 99, 0.30)\",\"--color-primary-dark-700-alpha-800\":\"rgba(38, 47, 99, 0.20)\",\"--color-primary-dark-700-alpha-900\":\"rgba(38, 47, 99, 0.10)\",\"--color-primary-dark-800\":\"rgb(34,42,89)\",\"--color-primary-dark-800-alpha-100\":\"rgba(34, 42, 89, 0.90)\",\"--color-primary-dark-800-alpha-200\":\"rgba(34, 42, 89, 0.80)\",\"--color-primary-dark-800-alpha-300\":\"rgba(34, 42, 89, 0.70)\",\"--color-primary-dark-800-alpha-400\":\"rgba(34, 42, 89, 0.60)\",\"--color-primary-dark-800-alpha-500\":\"rgba(34, 42, 89, 0.50)\",\"--color-primary-dark-800-alpha-600\":\"rgba(34, 42, 89, 0.40)\",\"--color-primary-dark-800-alpha-700\":\"rgba(34, 42, 89, 0.30)\",\"--color-primary-dark-800-alpha-800\":\"rgba(34, 42, 89, 0.20)\",\"--color-primary-dark-800-alpha-900\":\"rgba(34, 42, 89, 0.10)\",\"--color-primary-dark-900\":\"rgb(31,38,80)\",\"--color-primary-dark-900-alpha-100\":\"rgba(31, 38, 80, 0.90)\",\"--color-primary-dark-900-alpha-200\":\"rgba(31, 38, 80, 0.80)\",\"--color-primary-dark-900-alpha-300\":\"rgba(31, 38, 80, 0.70)\",\"--color-primary-dark-900-alpha-400\":\"rgba(31, 38, 80, 0.60)\",\"--color-primary-dark-900-alpha-500\":\"rgba(31, 38, 80, 0.50)\",\"--color-primary-dark-900-alpha-600\":\"rgba(31, 38, 80, 0.40)\",\"--color-primary-dark-900-alpha-700\":\"rgba(31, 38, 80, 0.30)\",\"--color-primary-dark-900-alpha-800\":\"rgba(31, 38, 80, 0.20)\",\"--color-primary-dark-900-alpha-900\":\"rgba(31, 38, 80, 0.10)\",\"--color-primary-dark-1000\":\"rgb(28,34,72)\",\"--color-primary-dark-1000-alpha-100\":\"rgba(28, 34, 72, 0.90)\",\"--color-primary-dark-1000-alpha-200\":\"rgba(28, 34, 72, 0.80)\",\"--color-primary-dark-1000-alpha-300\":\"rgba(28, 34, 72, 0.70)\",\"--color-primary-dark-1000-alpha-400\":\"rgba(28, 34, 72, 0.60)\",\"--color-primary-dark-1000-alpha-500\":\"rgba(28, 34, 72, 0.50)\",\"--color-primary-dark-1000-alpha-600\":\"rgba(28, 34, 72, 0.40)\",\"--color-primary-dark-1000-alpha-700\":\"rgba(28, 34, 72, 0.30)\",\"--color-primary-dark-1000-alpha-800\":\"rgba(28, 34, 72, 0.20)\",\"--color-primary-dark-1000-alpha-900\":\"rgba(28, 34, 72, 0.10)\",\"--color-primary-light-100\":\"rgb(114,129,217)\",\"--color-primary-light-100-alpha-100\":\"rgba(114, 129, 217, 0.90)\",\"--color-primary-light-100-alpha-200\":\"rgba(114, 129, 217, 0.80)\",\"--color-primary-light-100-alpha-300\":\"rgba(114, 129, 217, 0.70)\",\"--color-primary-light-100-alpha-400\":\"rgba(114, 129, 217, 0.60)\",\"--color-primary-light-100-alpha-500\":\"rgba(114, 129, 217, 0.50)\",\"--color-primary-light-100-alpha-600\":\"rgba(114, 129, 217, 0.40)\",\"--color-primary-light-100-alpha-700\":\"rgba(114, 129, 217, 0.30)\",\"--color-primary-light-100-alpha-800\":\"rgba(114, 129, 217, 0.20)\",\"--color-primary-light-100-alpha-900\":\"rgba(114, 129, 217, 0.10)\",\"--color-primary-light-200\":\"rgb(142,154,225)\",\"--color-primary-light-200-alpha-100\":\"rgba(142, 154, 225, 0.90)\",\"--color-primary-light-200-alpha-200\":\"rgba(142, 154, 225, 0.80)\",\"--color-primary-light-200-alpha-300\":\"rgba(142, 154, 225, 0.70)\",\"--color-primary-light-200-alpha-400\":\"rgba(142, 154, 225, 0.60)\",\"--color-primary-light-200-alpha-500\":\"rgba(142, 154, 225, 0.50)\",\"--color-primary-light-200-alpha-600\":\"rgba(142, 154, 225, 0.40)\",\"--color-primary-light-200-alpha-700\":\"rgba(142, 154, 225, 0.30)\",\"--color-primary-light-200-alpha-800\":\"rgba(142, 154, 225, 0.20)\",\"--color-primary-light-200-alpha-900\":\"rgba(142, 154, 225, 0.10)\",\"--color-primary-light-300\":\"rgb(165,174,231)\",\"--color-primary-light-300-alpha-100\":\"rgba(165, 174, 231, 0.90)\",\"--color-primary-light-300-alpha-200\":\"rgba(165, 174, 231, 0.80)\",\"--color-primary-light-300-alpha-300\":\"rgba(165, 174, 231, 0.70)\",\"--color-primary-light-300-alpha-400\":\"rgba(165, 174, 231, 0.60)\",\"--color-primary-light-300-alpha-500\":\"rgba(165, 174, 231, 0.50)\",\"--color-primary-light-300-alpha-600\":\"rgba(165, 174, 231, 0.40)\",\"--color-primary-light-300-alpha-700\":\"rgba(165, 174, 231, 0.30)\",\"--color-primary-light-300-alpha-800\":\"rgba(165, 174, 231, 0.20)\",\"--color-primary-light-300-alpha-900\":\"rgba(165, 174, 231, 0.10)\",\"--color-primary-light-400\":\"rgb(183,190,236)\",\"--color-primary-light-400-alpha-100\":\"rgba(183, 190, 236, 0.90)\",\"--color-primary-light-400-alpha-200\":\"rgba(183, 190, 236, 0.80)\",\"--color-primary-light-400-alpha-300\":\"rgba(183, 190, 236, 0.70)\",\"--color-primary-light-400-alpha-400\":\"rgba(183, 190, 236, 0.60)\",\"--color-primary-light-400-alpha-500\":\"rgba(183, 190, 236, 0.50)\",\"--color-primary-light-400-alpha-600\":\"rgba(183, 190, 236, 0.40)\",\"--color-primary-light-400-alpha-700\":\"rgba(183, 190, 236, 0.30)\",\"--color-primary-light-400-alpha-800\":\"rgba(183, 190, 236, 0.20)\",\"--color-primary-light-400-alpha-900\":\"rgba(183, 190, 236, 0.10)\",\"--color-primary-light-500\":\"rgb(197,203,240)\",\"--color-primary-light-500-alpha-100\":\"rgba(197, 203, 240, 0.90)\",\"--color-primary-light-500-alpha-200\":\"rgba(197, 203, 240, 0.80)\",\"--color-primary-light-500-alpha-300\":\"rgba(197, 203, 240, 0.70)\",\"--color-primary-light-500-alpha-400\":\"rgba(197, 203, 240, 0.60)\",\"--color-primary-light-500-alpha-500\":\"rgba(197, 203, 240, 0.50)\",\"--color-primary-light-500-alpha-600\":\"rgba(197, 203, 240, 0.40)\",\"--color-primary-light-500-alpha-700\":\"rgba(197, 203, 240, 0.30)\",\"--color-primary-light-500-alpha-800\":\"rgba(197, 203, 240, 0.20)\",\"--color-primary-light-500-alpha-900\":\"rgba(197, 203, 240, 0.10)\",\"--color-primary-light-600\":\"rgb(209,213,243)\",\"--color-primary-light-600-alpha-100\":\"rgba(209, 213, 243, 0.90)\",\"--color-primary-light-600-alpha-200\":\"rgba(209, 213, 243, 0.80)\",\"--color-primary-light-600-alpha-300\":\"rgba(209, 213, 243, 0.70)\",\"--color-primary-light-600-alpha-400\":\"rgba(209, 213, 243, 0.60)\",\"--color-primary-light-600-alpha-500\":\"rgba(209, 213, 243, 0.50)\",\"--color-primary-light-600-alpha-600\":\"rgba(209, 213, 243, 0.40)\",\"--color-primary-light-600-alpha-700\":\"rgba(209, 213, 243, 0.30)\",\"--color-primary-light-600-alpha-800\":\"rgba(209, 213, 243, 0.20)\",\"--color-primary-light-600-alpha-900\":\"rgba(209, 213, 243, 0.10)\",\"--color-primary-light-700\":\"rgb(218,221,245)\",\"--color-primary-light-700-alpha-100\":\"rgba(218, 221, 245, 0.90)\",\"--color-primary-light-700-alpha-200\":\"rgba(218, 221, 245, 0.80)\",\"--color-primary-light-700-alpha-300\":\"rgba(218, 221, 245, 0.70)\",\"--color-primary-light-700-alpha-400\":\"rgba(218, 221, 245, 0.60)\",\"--color-primary-light-700-alpha-500\":\"rgba(218, 221, 245, 0.50)\",\"--color-primary-light-700-alpha-600\":\"rgba(218, 221, 245, 0.40)\",\"--color-primary-light-700-alpha-700\":\"rgba(218, 221, 245, 0.30)\",\"--color-primary-light-700-alpha-800\":\"rgba(218, 221, 245, 0.20)\",\"--color-primary-light-700-alpha-900\":\"rgba(218, 221, 245, 0.10)\",\"--color-primary-light-800\":\"rgb(225,228,247)\",\"--color-primary-light-800-alpha-100\":\"rgba(225, 228, 247, 0.90)\",\"--color-primary-light-800-alpha-200\":\"rgba(225, 228, 247, 0.80)\",\"--color-primary-light-800-alpha-300\":\"rgba(225, 228, 247, 0.70)\",\"--color-primary-light-800-alpha-400\":\"rgba(225, 228, 247, 0.60)\",\"--color-primary-light-800-alpha-500\":\"rgba(225, 228, 247, 0.50)\",\"--color-primary-light-800-alpha-600\":\"rgba(225, 228, 247, 0.40)\",\"--color-primary-light-800-alpha-700\":\"rgba(225, 228, 247, 0.30)\",\"--color-primary-light-800-alpha-800\":\"rgba(225, 228, 247, 0.20)\",\"--color-primary-light-800-alpha-900\":\"rgba(225, 228, 247, 0.10)\",\"--color-primary-light-900\":\"rgb(231,233,249)\",\"--color-primary-light-900-alpha-100\":\"rgba(231, 233, 249, 0.90)\",\"--color-primary-light-900-alpha-200\":\"rgba(231, 233, 249, 0.80)\",\"--color-primary-light-900-alpha-300\":\"rgba(231, 233, 249, 0.70)\",\"--color-primary-light-900-alpha-400\":\"rgba(231, 233, 249, 0.60)\",\"--color-primary-light-900-alpha-500\":\"rgba(231, 233, 249, 0.50)\",\"--color-primary-light-900-alpha-600\":\"rgba(231, 233, 249, 0.40)\",\"--color-primary-light-900-alpha-700\":\"rgba(231, 233, 249, 0.30)\",\"--color-primary-light-900-alpha-800\":\"rgba(231, 233, 249, 0.20)\",\"--color-primary-light-900-alpha-900\":\"rgba(231, 233, 249, 0.10)\",\"--color-primary-light-1000\":\"rgb(255,255,255)\",\"--color-primary-light-1000-alpha-100\":\"rgba(255, 255, 255, 0.90)\",\"--color-primary-light-1000-alpha-200\":\"rgba(255, 255, 255, 0.80)\",\"--color-primary-light-1000-alpha-300\":\"rgba(255, 255, 255, 0.70)\",\"--color-primary-light-1000-alpha-400\":\"rgba(255, 255, 255, 0.60)\",\"--color-primary-light-1000-alpha-500\":\"rgba(255, 255, 255, 0.50)\",\"--color-primary-light-1000-alpha-600\":\"rgba(255, 255, 255, 0.40)\",\"--color-primary-light-1000-alpha-700\":\"rgba(255, 255, 255, 0.30)\",\"--color-primary-light-1000-alpha-800\":\"rgba(255, 255, 255, 0.20)\",\"--color-primary-light-1000-alpha-900\":\"rgba(255, 255, 255, 0.10)\",\"--color-theme\":\"rgb(79, 98, 208)\",\"--color-1000\":\"rgb(33, 33, 33)\",\"--color-950\":\"rgb(44,44,44)\",\"--color-900\":\"rgb(55,55,55)\",\"--color-850\":\"rgb(66,66,66)\",\"--color-800\":\"rgb(77,77,77)\",\"--color-750\":\"rgb(89,89,89)\",\"--color-700\":\"rgb(100,100,100)\",\"--color-650\":\"rgb(111,111,111)\",\"--color-600\":\"rgb(122,122,122)\",\"--color-550\":\"rgb(133,133,133)\",\"--color-500\":\"rgb(144,144,144)\",\"--color-450\":\"rgb(155,155,155)\",\"--color-400\":\"rgb(166,166,166)\",\"--color-350\":\"rgb(177,177,177)\",\"--color-300\":\"rgb(188,188,188)\",\"--color-250\":\"rgb(200,200,200)\",\"--color-200\":\"rgb(211,211,211)\",\"--color-150\":\"rgb(222,222,222)\",\"--color-100\":\"rgb(233,233,233)\",\"--color-050\":\"rgb(244,244,244)\",\"--color-000\":\"rgb(255,255,255)\"},\"extInfo\":{\"--color-app-background\":\"var(--color-primary-light-900-alpha-900)\",\"--color-main-background\":\"rgba(255, 255, 255, 1)\",\"--background-image\":\"none\",\"--background-image-position\":\"center\",\"--background-image-size\":\"cover\",\"--background-blur\":\"0\",\"--color-btn-hide\":\"#3bc2b2\",\"--color-btn-min\":\"#85c43b\",\"--color-btn-close\":\"#fab4a0\",\"--color-badge-primary\":\"var(--color-primary)\",\"--color-badge-secondary\":\"#b080db\",\"--color-badge-tertiary\":\"#db80c4\"}}},{\"id\":\"black\",\"name\":\"黑灯瞎火\",\"isDark\":true,\"isCustom\":false,\"config\":{\"themeColors\":{\"--color-primary\":\"rgb(150, 150, 150)\",\"--color-primary-dark-100\":\"rgb(171,171,171)\",\"--color-primary-dark-100-alpha-100\":\"rgba(171, 171, 171, 0.90)\",\"--color-primary-alpha-100\":\"rgba(150, 150, 150, 0.90)\",\"--color-primary-dark-100-alpha-200\":\"rgba(171, 171, 171, 0.80)\",\"--color-primary-alpha-200\":\"rgba(150, 150, 150, 0.80)\",\"--color-primary-dark-100-alpha-300\":\"rgba(171, 171, 171, 0.70)\",\"--color-primary-alpha-300\":\"rgba(150, 150, 150, 0.70)\",\"--color-primary-dark-100-alpha-400\":\"rgba(171, 171, 171, 0.60)\",\"--color-primary-alpha-400\":\"rgba(150, 150, 150, 0.60)\",\"--color-primary-dark-100-alpha-500\":\"rgba(171, 171, 171, 0.50)\",\"--color-primary-alpha-500\":\"rgba(150, 150, 150, 0.50)\",\"--color-primary-dark-100-alpha-600\":\"rgba(171, 171, 171, 0.40)\",\"--color-primary-alpha-600\":\"rgba(150, 150, 150, 0.40)\",\"--color-primary-dark-100-alpha-700\":\"rgba(171, 171, 171, 0.30)\",\"--color-primary-alpha-700\":\"rgba(150, 150, 150, 0.30)\",\"--color-primary-dark-100-alpha-800\":\"rgba(171, 171, 171, 0.20)\",\"--color-primary-alpha-800\":\"rgba(150, 150, 150, 0.20)\",\"--color-primary-dark-100-alpha-900\":\"rgba(171, 171, 171, 0.10)\",\"--color-primary-alpha-900\":\"rgba(150, 150, 150, 0.10)\",\"--color-primary-dark-200\":\"rgb(188,188,188)\",\"--color-primary-dark-200-alpha-100\":\"rgba(188, 188, 188, 0.90)\",\"--color-primary-dark-200-alpha-200\":\"rgba(188, 188, 188, 0.80)\",\"--color-primary-dark-200-alpha-300\":\"rgba(188, 188, 188, 0.70)\",\"--color-primary-dark-200-alpha-400\":\"rgba(188, 188, 188, 0.60)\",\"--color-primary-dark-200-alpha-500\":\"rgba(188, 188, 188, 0.50)\",\"--color-primary-dark-200-alpha-600\":\"rgba(188, 188, 188, 0.40)\",\"--color-primary-dark-200-alpha-700\":\"rgba(188, 188, 188, 0.30)\",\"--color-primary-dark-200-alpha-800\":\"rgba(188, 188, 188, 0.20)\",\"--color-primary-dark-200-alpha-900\":\"rgba(188, 188, 188, 0.10)\",\"--color-primary-dark-300\":\"rgb(201,201,201)\",\"--color-primary-dark-300-alpha-100\":\"rgba(201, 201, 201, 0.90)\",\"--color-primary-dark-300-alpha-200\":\"rgba(201, 201, 201, 0.80)\",\"--color-primary-dark-300-alpha-300\":\"rgba(201, 201, 201, 0.70)\",\"--color-primary-dark-300-alpha-400\":\"rgba(201, 201, 201, 0.60)\",\"--color-primary-dark-300-alpha-500\":\"rgba(201, 201, 201, 0.50)\",\"--color-primary-dark-300-alpha-600\":\"rgba(201, 201, 201, 0.40)\",\"--color-primary-dark-300-alpha-700\":\"rgba(201, 201, 201, 0.30)\",\"--color-primary-dark-300-alpha-800\":\"rgba(201, 201, 201, 0.20)\",\"--color-primary-dark-300-alpha-900\":\"rgba(201, 201, 201, 0.10)\",\"--color-primary-dark-400\":\"rgb(212,212,212)\",\"--color-primary-dark-400-alpha-100\":\"rgba(212, 212, 212, 0.90)\",\"--color-primary-dark-400-alpha-200\":\"rgba(212, 212, 212, 0.80)\",\"--color-primary-dark-400-alpha-300\":\"rgba(212, 212, 212, 0.70)\",\"--color-primary-dark-400-alpha-400\":\"rgba(212, 212, 212, 0.60)\",\"--color-primary-dark-400-alpha-500\":\"rgba(212, 212, 212, 0.50)\",\"--color-primary-dark-400-alpha-600\":\"rgba(212, 212, 212, 0.40)\",\"--color-primary-dark-400-alpha-700\":\"rgba(212, 212, 212, 0.30)\",\"--color-primary-dark-400-alpha-800\":\"rgba(212, 212, 212, 0.20)\",\"--color-primary-dark-400-alpha-900\":\"rgba(212, 212, 212, 0.10)\",\"--color-primary-dark-500\":\"rgb(221,221,221)\",\"--color-primary-dark-500-alpha-100\":\"rgba(221, 221, 221, 0.90)\",\"--color-primary-dark-500-alpha-200\":\"rgba(221, 221, 221, 0.80)\",\"--color-primary-dark-500-alpha-300\":\"rgba(221, 221, 221, 0.70)\",\"--color-primary-dark-500-alpha-400\":\"rgba(221, 221, 221, 0.60)\",\"--color-primary-dark-500-alpha-500\":\"rgba(221, 221, 221, 0.50)\",\"--color-primary-dark-500-alpha-600\":\"rgba(221, 221, 221, 0.40)\",\"--color-primary-dark-500-alpha-700\":\"rgba(221, 221, 221, 0.30)\",\"--color-primary-dark-500-alpha-800\":\"rgba(221, 221, 221, 0.20)\",\"--color-primary-dark-500-alpha-900\":\"rgba(221, 221, 221, 0.10)\",\"--color-primary-dark-600\":\"rgb(228,228,228)\",\"--color-primary-dark-600-alpha-100\":\"rgba(228, 228, 228, 0.90)\",\"--color-primary-dark-600-alpha-200\":\"rgba(228, 228, 228, 0.80)\",\"--color-primary-dark-600-alpha-300\":\"rgba(228, 228, 228, 0.70)\",\"--color-primary-dark-600-alpha-400\":\"rgba(228, 228, 228, 0.60)\",\"--color-primary-dark-600-alpha-500\":\"rgba(228, 228, 228, 0.50)\",\"--color-primary-dark-600-alpha-600\":\"rgba(228, 228, 228, 0.40)\",\"--color-primary-dark-600-alpha-700\":\"rgba(228, 228, 228, 0.30)\",\"--color-primary-dark-600-alpha-800\":\"rgba(228, 228, 228, 0.20)\",\"--color-primary-dark-600-alpha-900\":\"rgba(228, 228, 228, 0.10)\",\"--color-primary-dark-700\":\"rgb(233,233,233)\",\"--color-primary-dark-700-alpha-100\":\"rgba(233, 233, 233, 0.90)\",\"--color-primary-dark-700-alpha-200\":\"rgba(233, 233, 233, 0.80)\",\"--color-primary-dark-700-alpha-300\":\"rgba(233, 233, 233, 0.70)\",\"--color-primary-dark-700-alpha-400\":\"rgba(233, 233, 233, 0.60)\",\"--color-primary-dark-700-alpha-500\":\"rgba(233, 233, 233, 0.50)\",\"--color-primary-dark-700-alpha-600\":\"rgba(233, 233, 233, 0.40)\",\"--color-primary-dark-700-alpha-700\":\"rgba(233, 233, 233, 0.30)\",\"--color-primary-dark-700-alpha-800\":\"rgba(233, 233, 233, 0.20)\",\"--color-primary-dark-700-alpha-900\":\"rgba(233, 233, 233, 0.10)\",\"--color-primary-dark-800\":\"rgb(237,237,237)\",\"--color-primary-dark-800-alpha-100\":\"rgba(237, 237, 237, 0.90)\",\"--color-primary-dark-800-alpha-200\":\"rgba(237, 237, 237, 0.80)\",\"--color-primary-dark-800-alpha-300\":\"rgba(237, 237, 237, 0.70)\",\"--color-primary-dark-800-alpha-400\":\"rgba(237, 237, 237, 0.60)\",\"--color-primary-dark-800-alpha-500\":\"rgba(237, 237, 237, 0.50)\",\"--color-primary-dark-800-alpha-600\":\"rgba(237, 237, 237, 0.40)\",\"--color-primary-dark-800-alpha-700\":\"rgba(237, 237, 237, 0.30)\",\"--color-primary-dark-800-alpha-800\":\"rgba(237, 237, 237, 0.20)\",\"--color-primary-dark-800-alpha-900\":\"rgba(237, 237, 237, 0.10)\",\"--color-primary-dark-900\":\"rgb(241,241,241)\",\"--color-primary-dark-900-alpha-100\":\"rgba(241, 241, 241, 0.90)\",\"--color-primary-dark-900-alpha-200\":\"rgba(241, 241, 241, 0.80)\",\"--color-primary-dark-900-alpha-300\":\"rgba(241, 241, 241, 0.70)\",\"--color-primary-dark-900-alpha-400\":\"rgba(241, 241, 241, 0.60)\",\"--color-primary-dark-900-alpha-500\":\"rgba(241, 241, 241, 0.50)\",\"--color-primary-dark-900-alpha-600\":\"rgba(241, 241, 241, 0.40)\",\"--color-primary-dark-900-alpha-700\":\"rgba(241, 241, 241, 0.30)\",\"--color-primary-dark-900-alpha-800\":\"rgba(241, 241, 241, 0.20)\",\"--color-primary-dark-900-alpha-900\":\"rgba(241, 241, 241, 0.10)\",\"--color-primary-dark-1000\":\"rgb(244,244,244)\",\"--color-primary-dark-1000-alpha-100\":\"rgba(244, 244, 244, 0.90)\",\"--color-primary-dark-1000-alpha-200\":\"rgba(244, 244, 244, 0.80)\",\"--color-primary-dark-1000-alpha-300\":\"rgba(244, 244, 244, 0.70)\",\"--color-primary-dark-1000-alpha-400\":\"rgba(244, 244, 244, 0.60)\",\"--color-primary-dark-1000-alpha-500\":\"rgba(244, 244, 244, 0.50)\",\"--color-primary-dark-1000-alpha-600\":\"rgba(244, 244, 244, 0.40)\",\"--color-primary-dark-1000-alpha-700\":\"rgba(244, 244, 244, 0.30)\",\"--color-primary-dark-1000-alpha-800\":\"rgba(244, 244, 244, 0.20)\",\"--color-primary-dark-1000-alpha-900\":\"rgba(244, 244, 244, 0.10)\",\"--color-primary-light-100\":\"rgb(135,135,135)\",\"--color-primary-light-100-alpha-100\":\"rgba(135, 135, 135, 0.90)\",\"--color-primary-light-100-alpha-200\":\"rgba(135, 135, 135, 0.80)\",\"--color-primary-light-100-alpha-300\":\"rgba(135, 135, 135, 0.70)\",\"--color-primary-light-100-alpha-400\":\"rgba(135, 135, 135, 0.60)\",\"--color-primary-light-100-alpha-500\":\"rgba(135, 135, 135, 0.50)\",\"--color-primary-light-100-alpha-600\":\"rgba(135, 135, 135, 0.40)\",\"--color-primary-light-100-alpha-700\":\"rgba(135, 135, 135, 0.30)\",\"--color-primary-light-100-alpha-800\":\"rgba(135, 135, 135, 0.20)\",\"--color-primary-light-100-alpha-900\":\"rgba(135, 135, 135, 0.10)\",\"--color-primary-light-200\":\"rgb(122,122,122)\",\"--color-primary-light-200-alpha-100\":\"rgba(122, 122, 122, 0.90)\",\"--color-primary-light-200-alpha-200\":\"rgba(122, 122, 122, 0.80)\",\"--color-primary-light-200-alpha-300\":\"rgba(122, 122, 122, 0.70)\",\"--color-primary-light-200-alpha-400\":\"rgba(122, 122, 122, 0.60)\",\"--color-primary-light-200-alpha-500\":\"rgba(122, 122, 122, 0.50)\",\"--color-primary-light-200-alpha-600\":\"rgba(122, 122, 122, 0.40)\",\"--color-primary-light-200-alpha-700\":\"rgba(122, 122, 122, 0.30)\",\"--color-primary-light-200-alpha-800\":\"rgba(122, 122, 122, 0.20)\",\"--color-primary-light-200-alpha-900\":\"rgba(122, 122, 122, 0.10)\",\"--color-primary-light-300\":\"rgb(110,110,110)\",\"--color-primary-light-300-alpha-100\":\"rgba(110, 110, 110, 0.90)\",\"--color-primary-light-300-alpha-200\":\"rgba(110, 110, 110, 0.80)\",\"--color-primary-light-300-alpha-300\":\"rgba(110, 110, 110, 0.70)\",\"--color-primary-light-300-alpha-400\":\"rgba(110, 110, 110, 0.60)\",\"--color-primary-light-300-alpha-500\":\"rgba(110, 110, 110, 0.50)\",\"--color-primary-light-300-alpha-600\":\"rgba(110, 110, 110, 0.40)\",\"--color-primary-light-300-alpha-700\":\"rgba(110, 110, 110, 0.30)\",\"--color-primary-light-300-alpha-800\":\"rgba(110, 110, 110, 0.20)\",\"--color-primary-light-300-alpha-900\":\"rgba(110, 110, 110, 0.10)\",\"--color-primary-light-400\":\"rgb(99,99,99)\",\"--color-primary-light-400-alpha-100\":\"rgba(99, 99, 99, 0.90)\",\"--color-primary-light-400-alpha-200\":\"rgba(99, 99, 99, 0.80)\",\"--color-primary-light-400-alpha-300\":\"rgba(99, 99, 99, 0.70)\",\"--color-primary-light-400-alpha-400\":\"rgba(99, 99, 99, 0.60)\",\"--color-primary-light-400-alpha-500\":\"rgba(99, 99, 99, 0.50)\",\"--color-primary-light-400-alpha-600\":\"rgba(99, 99, 99, 0.40)\",\"--color-primary-light-400-alpha-700\":\"rgba(99, 99, 99, 0.30)\",\"--color-primary-light-400-alpha-800\":\"rgba(99, 99, 99, 0.20)\",\"--color-primary-light-400-alpha-900\":\"rgba(99, 99, 99, 0.10)\",\"--color-primary-light-500\":\"rgb(89,89,89)\",\"--color-primary-light-500-alpha-100\":\"rgba(89, 89, 89, 0.90)\",\"--color-primary-light-500-alpha-200\":\"rgba(89, 89, 89, 0.80)\",\"--color-primary-light-500-alpha-300\":\"rgba(89, 89, 89, 0.70)\",\"--color-primary-light-500-alpha-400\":\"rgba(89, 89, 89, 0.60)\",\"--color-primary-light-500-alpha-500\":\"rgba(89, 89, 89, 0.50)\",\"--color-primary-light-500-alpha-600\":\"rgba(89, 89, 89, 0.40)\",\"--color-primary-light-500-alpha-700\":\"rgba(89, 89, 89, 0.30)\",\"--color-primary-light-500-alpha-800\":\"rgba(89, 89, 89, 0.20)\",\"--color-primary-light-500-alpha-900\":\"rgba(89, 89, 89, 0.10)\",\"--color-primary-light-600\":\"rgb(80,80,80)\",\"--color-primary-light-600-alpha-100\":\"rgba(80, 80, 80, 0.90)\",\"--color-primary-light-600-alpha-200\":\"rgba(80, 80, 80, 0.80)\",\"--color-primary-light-600-alpha-300\":\"rgba(80, 80, 80, 0.70)\",\"--color-primary-light-600-alpha-400\":\"rgba(80, 80, 80, 0.60)\",\"--color-primary-light-600-alpha-500\":\"rgba(80, 80, 80, 0.50)\",\"--color-primary-light-600-alpha-600\":\"rgba(80, 80, 80, 0.40)\",\"--color-primary-light-600-alpha-700\":\"rgba(80, 80, 80, 0.30)\",\"--color-primary-light-600-alpha-800\":\"rgba(80, 80, 80, 0.20)\",\"--color-primary-light-600-alpha-900\":\"rgba(80, 80, 80, 0.10)\",\"--color-primary-light-700\":\"rgb(72,72,72)\",\"--color-primary-light-700-alpha-100\":\"rgba(72, 72, 72, 0.90)\",\"--color-primary-light-700-alpha-200\":\"rgba(72, 72, 72, 0.80)\",\"--color-primary-light-700-alpha-300\":\"rgba(72, 72, 72, 0.70)\",\"--color-primary-light-700-alpha-400\":\"rgba(72, 72, 72, 0.60)\",\"--color-primary-light-700-alpha-500\":\"rgba(72, 72, 72, 0.50)\",\"--color-primary-light-700-alpha-600\":\"rgba(72, 72, 72, 0.40)\",\"--color-primary-light-700-alpha-700\":\"rgba(72, 72, 72, 0.30)\",\"--color-primary-light-700-alpha-800\":\"rgba(72, 72, 72, 0.20)\",\"--color-primary-light-700-alpha-900\":\"rgba(72, 72, 72, 0.10)\",\"--color-primary-light-800\":\"rgb(65,65,65)\",\"--color-primary-light-800-alpha-100\":\"rgba(65, 65, 65, 0.90)\",\"--color-primary-light-800-alpha-200\":\"rgba(65, 65, 65, 0.80)\",\"--color-primary-light-800-alpha-300\":\"rgba(65, 65, 65, 0.70)\",\"--color-primary-light-800-alpha-400\":\"rgba(65, 65, 65, 0.60)\",\"--color-primary-light-800-alpha-500\":\"rgba(65, 65, 65, 0.50)\",\"--color-primary-light-800-alpha-600\":\"rgba(65, 65, 65, 0.40)\",\"--color-primary-light-800-alpha-700\":\"rgba(65, 65, 65, 0.30)\",\"--color-primary-light-800-alpha-800\":\"rgba(65, 65, 65, 0.20)\",\"--color-primary-light-800-alpha-900\":\"rgba(65, 65, 65, 0.10)\",\"--color-primary-light-900\":\"rgb(59,59,59)\",\"--color-primary-light-900-alpha-100\":\"rgba(59, 59, 59, 0.90)\",\"--color-primary-light-900-alpha-200\":\"rgba(59, 59, 59, 0.80)\",\"--color-primary-light-900-alpha-300\":\"rgba(59, 59, 59, 0.70)\",\"--color-primary-light-900-alpha-400\":\"rgba(59, 59, 59, 0.60)\",\"--color-primary-light-900-alpha-500\":\"rgba(59, 59, 59, 0.50)\",\"--color-primary-light-900-alpha-600\":\"rgba(59, 59, 59, 0.40)\",\"--color-primary-light-900-alpha-700\":\"rgba(59, 59, 59, 0.30)\",\"--color-primary-light-900-alpha-800\":\"rgba(59, 59, 59, 0.20)\",\"--color-primary-light-900-alpha-900\":\"rgba(59, 59, 59, 0.10)\",\"--color-primary-light-1000\":\"rgb(47,47,47)\",\"--color-primary-light-1000-alpha-100\":\"rgba(47, 47, 47, 0.90)\",\"--color-primary-light-1000-alpha-200\":\"rgba(47, 47, 47, 0.80)\",\"--color-primary-light-1000-alpha-300\":\"rgba(47, 47, 47, 0.70)\",\"--color-primary-light-1000-alpha-400\":\"rgba(47, 47, 47, 0.60)\",\"--color-primary-light-1000-alpha-500\":\"rgba(47, 47, 47, 0.50)\",\"--color-primary-light-1000-alpha-600\":\"rgba(47, 47, 47, 0.40)\",\"--color-primary-light-1000-alpha-700\":\"rgba(47, 47, 47, 0.30)\",\"--color-primary-light-1000-alpha-800\":\"rgba(47, 47, 47, 0.20)\",\"--color-primary-light-1000-alpha-900\":\"rgba(47, 47, 47, 0.10)\",\"--color-theme\":\"rgb(59,59,59)\",\"--color-1000\":\"rgb(229, 229, 229)\",\"--color-950\":\"rgb(218,218,218)\",\"--color-900\":\"rgb(207,207,207)\",\"--color-850\":\"rgb(197,197,197)\",\"--color-800\":\"rgb(187,187,187)\",\"--color-750\":\"rgb(178,178,178)\",\"--color-700\":\"rgb(169,169,169)\",\"--color-650\":\"rgb(161,161,161)\",\"--color-600\":\"rgb(153,153,153)\",\"--color-550\":\"rgb(145,145,145)\",\"--color-500\":\"rgb(138,138,138)\",\"--color-450\":\"rgb(131,131,131)\",\"--color-400\":\"rgb(124,124,124)\",\"--color-350\":\"rgb(118,118,118)\",\"--color-300\":\"rgb(112,112,112)\",\"--color-250\":\"rgb(106,106,106)\",\"--color-200\":\"rgb(101,101,101)\",\"--color-150\":\"rgb(96,96,96)\",\"--color-100\":\"rgb(91,91,91)\",\"--color-050\":\"rgb(86,86,86)\",\"--color-000\":\"rgb(82,82,82)\"},\"extInfo\":{\"--color-app-background\":\"var(--color-primary-light-900-alpha-900)\",\"--color-main-background\":\"rgba(0, 0, 0, 0.6)\",\"--background-image\":\"url(./theme_images/landingMoon.png)\",\"--background-image-position\":\"center\",\"--background-image-size\":\"cover\",\"--background-blur\":\"12px\",\"--color-btn-hide\":\"#3bc2b2\",\"--color-btn-min\":\"#85c43b\",\"--color-btn-close\":\"#fab4a0\",\"--color-badge-primary\":\"var(--color-primary-dark-200)\",\"--color-badge-secondary\":\"var(--color-primary)\",\"--color-badge-tertiary\":\"var(--color-primary-dark-300)\"}}},{\"id\":\"mid_autumn\",\"name\":\"月里嫦娥\",\"isDark\":false,\"isCustom\":false,\"config\":{\"themeColors\":{\"--color-primary\":\"rgb(74, 55, 82)\",\"--color-primary-dark-100\":\"rgb(67,50,74)\",\"--color-primary-dark-100-alpha-100\":\"rgba(67, 50, 74, 0.90)\",\"--color-primary-alpha-100\":\"rgba(74, 55, 82, 0.90)\",\"--color-primary-dark-100-alpha-200\":\"rgba(67, 50, 74, 0.80)\",\"--color-primary-alpha-200\":\"rgba(74, 55, 82, 0.80)\",\"--color-primary-dark-100-alpha-300\":\"rgba(67, 50, 74, 0.70)\",\"--color-primary-alpha-300\":\"rgba(74, 55, 82, 0.70)\",\"--color-primary-dark-100-alpha-400\":\"rgba(67, 50, 74, 0.60)\",\"--color-primary-alpha-400\":\"rgba(74, 55, 82, 0.60)\",\"--color-primary-dark-100-alpha-500\":\"rgba(67, 50, 74, 0.50)\",\"--color-primary-alpha-500\":\"rgba(74, 55, 82, 0.50)\",\"--color-primary-dark-100-alpha-600\":\"rgba(67, 50, 74, 0.40)\",\"--color-primary-alpha-600\":\"rgba(74, 55, 82, 0.40)\",\"--color-primary-dark-100-alpha-700\":\"rgba(67, 50, 74, 0.30)\",\"--color-primary-alpha-700\":\"rgba(74, 55, 82, 0.30)\",\"--color-primary-dark-100-alpha-800\":\"rgba(67, 50, 74, 0.20)\",\"--color-primary-alpha-800\":\"rgba(74, 55, 82, 0.20)\",\"--color-primary-dark-100-alpha-900\":\"rgba(67, 50, 74, 0.10)\",\"--color-primary-alpha-900\":\"rgba(74, 55, 82, 0.10)\",\"--color-primary-dark-200\":\"rgb(60,45,67)\",\"--color-primary-dark-200-alpha-100\":\"rgba(60, 45, 67, 0.90)\",\"--color-primary-dark-200-alpha-200\":\"rgba(60, 45, 67, 0.80)\",\"--color-primary-dark-200-alpha-300\":\"rgba(60, 45, 67, 0.70)\",\"--color-primary-dark-200-alpha-400\":\"rgba(60, 45, 67, 0.60)\",\"--color-primary-dark-200-alpha-500\":\"rgba(60, 45, 67, 0.50)\",\"--color-primary-dark-200-alpha-600\":\"rgba(60, 45, 67, 0.40)\",\"--color-primary-dark-200-alpha-700\":\"rgba(60, 45, 67, 0.30)\",\"--color-primary-dark-200-alpha-800\":\"rgba(60, 45, 67, 0.20)\",\"--color-primary-dark-200-alpha-900\":\"rgba(60, 45, 67, 0.10)\",\"--color-primary-dark-300\":\"rgb(54,41,60)\",\"--color-primary-dark-300-alpha-100\":\"rgba(54, 41, 60, 0.90)\",\"--color-primary-dark-300-alpha-200\":\"rgba(54, 41, 60, 0.80)\",\"--color-primary-dark-300-alpha-300\":\"rgba(54, 41, 60, 0.70)\",\"--color-primary-dark-300-alpha-400\":\"rgba(54, 41, 60, 0.60)\",\"--color-primary-dark-300-alpha-500\":\"rgba(54, 41, 60, 0.50)\",\"--color-primary-dark-300-alpha-600\":\"rgba(54, 41, 60, 0.40)\",\"--color-primary-dark-300-alpha-700\":\"rgba(54, 41, 60, 0.30)\",\"--color-primary-dark-300-alpha-800\":\"rgba(54, 41, 60, 0.20)\",\"--color-primary-dark-300-alpha-900\":\"rgba(54, 41, 60, 0.10)\",\"--color-primary-dark-400\":\"rgb(49,37,54)\",\"--color-primary-dark-400-alpha-100\":\"rgba(49, 37, 54, 0.90)\",\"--color-primary-dark-400-alpha-200\":\"rgba(49, 37, 54, 0.80)\",\"--color-primary-dark-400-alpha-300\":\"rgba(49, 37, 54, 0.70)\",\"--color-primary-dark-400-alpha-400\":\"rgba(49, 37, 54, 0.60)\",\"--color-primary-dark-400-alpha-500\":\"rgba(49, 37, 54, 0.50)\",\"--color-primary-dark-400-alpha-600\":\"rgba(49, 37, 54, 0.40)\",\"--color-primary-dark-400-alpha-700\":\"rgba(49, 37, 54, 0.30)\",\"--color-primary-dark-400-alpha-800\":\"rgba(49, 37, 54, 0.20)\",\"--color-primary-dark-400-alpha-900\":\"rgba(49, 37, 54, 0.10)\",\"--color-primary-dark-500\":\"rgb(44,33,49)\",\"--color-primary-dark-500-alpha-100\":\"rgba(44, 33, 49, 0.90)\",\"--color-primary-dark-500-alpha-200\":\"rgba(44, 33, 49, 0.80)\",\"--color-primary-dark-500-alpha-300\":\"rgba(44, 33, 49, 0.70)\",\"--color-primary-dark-500-alpha-400\":\"rgba(44, 33, 49, 0.60)\",\"--color-primary-dark-500-alpha-500\":\"rgba(44, 33, 49, 0.50)\",\"--color-primary-dark-500-alpha-600\":\"rgba(44, 33, 49, 0.40)\",\"--color-primary-dark-500-alpha-700\":\"rgba(44, 33, 49, 0.30)\",\"--color-primary-dark-500-alpha-800\":\"rgba(44, 33, 49, 0.20)\",\"--color-primary-dark-500-alpha-900\":\"rgba(44, 33, 49, 0.10)\",\"--color-primary-dark-600\":\"rgb(40,30,44)\",\"--color-primary-dark-600-alpha-100\":\"rgba(40, 30, 44, 0.90)\",\"--color-primary-dark-600-alpha-200\":\"rgba(40, 30, 44, 0.80)\",\"--color-primary-dark-600-alpha-300\":\"rgba(40, 30, 44, 0.70)\",\"--color-primary-dark-600-alpha-400\":\"rgba(40, 30, 44, 0.60)\",\"--color-primary-dark-600-alpha-500\":\"rgba(40, 30, 44, 0.50)\",\"--color-primary-dark-600-alpha-600\":\"rgba(40, 30, 44, 0.40)\",\"--color-primary-dark-600-alpha-700\":\"rgba(40, 30, 44, 0.30)\",\"--color-primary-dark-600-alpha-800\":\"rgba(40, 30, 44, 0.20)\",\"--color-primary-dark-600-alpha-900\":\"rgba(40, 30, 44, 0.10)\",\"--color-primary-dark-700\":\"rgb(36,27,40)\",\"--color-primary-dark-700-alpha-100\":\"rgba(36, 27, 40, 0.90)\",\"--color-primary-dark-700-alpha-200\":\"rgba(36, 27, 40, 0.80)\",\"--color-primary-dark-700-alpha-300\":\"rgba(36, 27, 40, 0.70)\",\"--color-primary-dark-700-alpha-400\":\"rgba(36, 27, 40, 0.60)\",\"--color-primary-dark-700-alpha-500\":\"rgba(36, 27, 40, 0.50)\",\"--color-primary-dark-700-alpha-600\":\"rgba(36, 27, 40, 0.40)\",\"--color-primary-dark-700-alpha-700\":\"rgba(36, 27, 40, 0.30)\",\"--color-primary-dark-700-alpha-800\":\"rgba(36, 27, 40, 0.20)\",\"--color-primary-dark-700-alpha-900\":\"rgba(36, 27, 40, 0.10)\",\"--color-primary-dark-800\":\"rgb(32,24,36)\",\"--color-primary-dark-800-alpha-100\":\"rgba(32, 24, 36, 0.90)\",\"--color-primary-dark-800-alpha-200\":\"rgba(32, 24, 36, 0.80)\",\"--color-primary-dark-800-alpha-300\":\"rgba(32, 24, 36, 0.70)\",\"--color-primary-dark-800-alpha-400\":\"rgba(32, 24, 36, 0.60)\",\"--color-primary-dark-800-alpha-500\":\"rgba(32, 24, 36, 0.50)\",\"--color-primary-dark-800-alpha-600\":\"rgba(32, 24, 36, 0.40)\",\"--color-primary-dark-800-alpha-700\":\"rgba(32, 24, 36, 0.30)\",\"--color-primary-dark-800-alpha-800\":\"rgba(32, 24, 36, 0.20)\",\"--color-primary-dark-800-alpha-900\":\"rgba(32, 24, 36, 0.10)\",\"--color-primary-dark-900\":\"rgb(29,22,32)\",\"--color-primary-dark-900-alpha-100\":\"rgba(29, 22, 32, 0.90)\",\"--color-primary-dark-900-alpha-200\":\"rgba(29, 22, 32, 0.80)\",\"--color-primary-dark-900-alpha-300\":\"rgba(29, 22, 32, 0.70)\",\"--color-primary-dark-900-alpha-400\":\"rgba(29, 22, 32, 0.60)\",\"--color-primary-dark-900-alpha-500\":\"rgba(29, 22, 32, 0.50)\",\"--color-primary-dark-900-alpha-600\":\"rgba(29, 22, 32, 0.40)\",\"--color-primary-dark-900-alpha-700\":\"rgba(29, 22, 32, 0.30)\",\"--color-primary-dark-900-alpha-800\":\"rgba(29, 22, 32, 0.20)\",\"--color-primary-dark-900-alpha-900\":\"rgba(29, 22, 32, 0.10)\",\"--color-primary-dark-1000\":\"rgb(26,20,29)\",\"--color-primary-dark-1000-alpha-100\":\"rgba(26, 20, 29, 0.90)\",\"--color-primary-dark-1000-alpha-200\":\"rgba(26, 20, 29, 0.80)\",\"--color-primary-dark-1000-alpha-300\":\"rgba(26, 20, 29, 0.70)\",\"--color-primary-dark-1000-alpha-400\":\"rgba(26, 20, 29, 0.60)\",\"--color-primary-dark-1000-alpha-500\":\"rgba(26, 20, 29, 0.50)\",\"--color-primary-dark-1000-alpha-600\":\"rgba(26, 20, 29, 0.40)\",\"--color-primary-dark-1000-alpha-700\":\"rgba(26, 20, 29, 0.30)\",\"--color-primary-dark-1000-alpha-800\":\"rgba(26, 20, 29, 0.20)\",\"--color-primary-dark-1000-alpha-900\":\"rgba(26, 20, 29, 0.10)\",\"--color-primary-light-100\":\"rgb(110,95,117)\",\"--color-primary-light-100-alpha-100\":\"rgba(110, 95, 117, 0.90)\",\"--color-primary-light-100-alpha-200\":\"rgba(110, 95, 117, 0.80)\",\"--color-primary-light-100-alpha-300\":\"rgba(110, 95, 117, 0.70)\",\"--color-primary-light-100-alpha-400\":\"rgba(110, 95, 117, 0.60)\",\"--color-primary-light-100-alpha-500\":\"rgba(110, 95, 117, 0.50)\",\"--color-primary-light-100-alpha-600\":\"rgba(110, 95, 117, 0.40)\",\"--color-primary-light-100-alpha-700\":\"rgba(110, 95, 117, 0.30)\",\"--color-primary-light-100-alpha-800\":\"rgba(110, 95, 117, 0.20)\",\"--color-primary-light-100-alpha-900\":\"rgba(110, 95, 117, 0.10)\",\"--color-primary-light-200\":\"rgb(139,127,145)\",\"--color-primary-light-200-alpha-100\":\"rgba(139, 127, 145, 0.90)\",\"--color-primary-light-200-alpha-200\":\"rgba(139, 127, 145, 0.80)\",\"--color-primary-light-200-alpha-300\":\"rgba(139, 127, 145, 0.70)\",\"--color-primary-light-200-alpha-400\":\"rgba(139, 127, 145, 0.60)\",\"--color-primary-light-200-alpha-500\":\"rgba(139, 127, 145, 0.50)\",\"--color-primary-light-200-alpha-600\":\"rgba(139, 127, 145, 0.40)\",\"--color-primary-light-200-alpha-700\":\"rgba(139, 127, 145, 0.30)\",\"--color-primary-light-200-alpha-800\":\"rgba(139, 127, 145, 0.20)\",\"--color-primary-light-200-alpha-900\":\"rgba(139, 127, 145, 0.10)\",\"--color-primary-light-300\":\"rgb(162,153,167)\",\"--color-primary-light-300-alpha-100\":\"rgba(162, 153, 167, 0.90)\",\"--color-primary-light-300-alpha-200\":\"rgba(162, 153, 167, 0.80)\",\"--color-primary-light-300-alpha-300\":\"rgba(162, 153, 167, 0.70)\",\"--color-primary-light-300-alpha-400\":\"rgba(162, 153, 167, 0.60)\",\"--color-primary-light-300-alpha-500\":\"rgba(162, 153, 167, 0.50)\",\"--color-primary-light-300-alpha-600\":\"rgba(162, 153, 167, 0.40)\",\"--color-primary-light-300-alpha-700\":\"rgba(162, 153, 167, 0.30)\",\"--color-primary-light-300-alpha-800\":\"rgba(162, 153, 167, 0.20)\",\"--color-primary-light-300-alpha-900\":\"rgba(162, 153, 167, 0.10)\",\"--color-primary-light-400\":\"rgb(181,173,185)\",\"--color-primary-light-400-alpha-100\":\"rgba(181, 173, 185, 0.90)\",\"--color-primary-light-400-alpha-200\":\"rgba(181, 173, 185, 0.80)\",\"--color-primary-light-400-alpha-300\":\"rgba(181, 173, 185, 0.70)\",\"--color-primary-light-400-alpha-400\":\"rgba(181, 173, 185, 0.60)\",\"--color-primary-light-400-alpha-500\":\"rgba(181, 173, 185, 0.50)\",\"--color-primary-light-400-alpha-600\":\"rgba(181, 173, 185, 0.40)\",\"--color-primary-light-400-alpha-700\":\"rgba(181, 173, 185, 0.30)\",\"--color-primary-light-400-alpha-800\":\"rgba(181, 173, 185, 0.20)\",\"--color-primary-light-400-alpha-900\":\"rgba(181, 173, 185, 0.10)\",\"--color-primary-light-500\":\"rgb(196,189,199)\",\"--color-primary-light-500-alpha-100\":\"rgba(196, 189, 199, 0.90)\",\"--color-primary-light-500-alpha-200\":\"rgba(196, 189, 199, 0.80)\",\"--color-primary-light-500-alpha-300\":\"rgba(196, 189, 199, 0.70)\",\"--color-primary-light-500-alpha-400\":\"rgba(196, 189, 199, 0.60)\",\"--color-primary-light-500-alpha-500\":\"rgba(196, 189, 199, 0.50)\",\"--color-primary-light-500-alpha-600\":\"rgba(196, 189, 199, 0.40)\",\"--color-primary-light-500-alpha-700\":\"rgba(196, 189, 199, 0.30)\",\"--color-primary-light-500-alpha-800\":\"rgba(196, 189, 199, 0.20)\",\"--color-primary-light-500-alpha-900\":\"rgba(196, 189, 199, 0.10)\",\"--color-primary-light-600\":\"rgb(208,202,210)\",\"--color-primary-light-600-alpha-100\":\"rgba(208, 202, 210, 0.90)\",\"--color-primary-light-600-alpha-200\":\"rgba(208, 202, 210, 0.80)\",\"--color-primary-light-600-alpha-300\":\"rgba(208, 202, 210, 0.70)\",\"--color-primary-light-600-alpha-400\":\"rgba(208, 202, 210, 0.60)\",\"--color-primary-light-600-alpha-500\":\"rgba(208, 202, 210, 0.50)\",\"--color-primary-light-600-alpha-600\":\"rgba(208, 202, 210, 0.40)\",\"--color-primary-light-600-alpha-700\":\"rgba(208, 202, 210, 0.30)\",\"--color-primary-light-600-alpha-800\":\"rgba(208, 202, 210, 0.20)\",\"--color-primary-light-600-alpha-900\":\"rgba(208, 202, 210, 0.10)\",\"--color-primary-light-700\":\"rgb(217,213,219)\",\"--color-primary-light-700-alpha-100\":\"rgba(217, 213, 219, 0.90)\",\"--color-primary-light-700-alpha-200\":\"rgba(217, 213, 219, 0.80)\",\"--color-primary-light-700-alpha-300\":\"rgba(217, 213, 219, 0.70)\",\"--color-primary-light-700-alpha-400\":\"rgba(217, 213, 219, 0.60)\",\"--color-primary-light-700-alpha-500\":\"rgba(217, 213, 219, 0.50)\",\"--color-primary-light-700-alpha-600\":\"rgba(217, 213, 219, 0.40)\",\"--color-primary-light-700-alpha-700\":\"rgba(217, 213, 219, 0.30)\",\"--color-primary-light-700-alpha-800\":\"rgba(217, 213, 219, 0.20)\",\"--color-primary-light-700-alpha-900\":\"rgba(217, 213, 219, 0.10)\",\"--color-primary-light-800\":\"rgb(225,221,226)\",\"--color-primary-light-800-alpha-100\":\"rgba(225, 221, 226, 0.90)\",\"--color-primary-light-800-alpha-200\":\"rgba(225, 221, 226, 0.80)\",\"--color-primary-light-800-alpha-300\":\"rgba(225, 221, 226, 0.70)\",\"--color-primary-light-800-alpha-400\":\"rgba(225, 221, 226, 0.60)\",\"--color-primary-light-800-alpha-500\":\"rgba(225, 221, 226, 0.50)\",\"--color-primary-light-800-alpha-600\":\"rgba(225, 221, 226, 0.40)\",\"--color-primary-light-800-alpha-700\":\"rgba(225, 221, 226, 0.30)\",\"--color-primary-light-800-alpha-800\":\"rgba(225, 221, 226, 0.20)\",\"--color-primary-light-800-alpha-900\":\"rgba(225, 221, 226, 0.10)\",\"--color-primary-light-900\":\"rgb(231,228,232)\",\"--color-primary-light-900-alpha-100\":\"rgba(231, 228, 232, 0.90)\",\"--color-primary-light-900-alpha-200\":\"rgba(231, 228, 232, 0.80)\",\"--color-primary-light-900-alpha-300\":\"rgba(231, 228, 232, 0.70)\",\"--color-primary-light-900-alpha-400\":\"rgba(231, 228, 232, 0.60)\",\"--color-primary-light-900-alpha-500\":\"rgba(231, 228, 232, 0.50)\",\"--color-primary-light-900-alpha-600\":\"rgba(231, 228, 232, 0.40)\",\"--color-primary-light-900-alpha-700\":\"rgba(231, 228, 232, 0.30)\",\"--color-primary-light-900-alpha-800\":\"rgba(231, 228, 232, 0.20)\",\"--color-primary-light-900-alpha-900\":\"rgba(231, 228, 232, 0.10)\",\"--color-primary-light-1000\":\"rgb(255,255,255)\",\"--color-primary-light-1000-alpha-100\":\"rgba(255, 255, 255, 0.90)\",\"--color-primary-light-1000-alpha-200\":\"rgba(255, 255, 255, 0.80)\",\"--color-primary-light-1000-alpha-300\":\"rgba(255, 255, 255, 0.70)\",\"--color-primary-light-1000-alpha-400\":\"rgba(255, 255, 255, 0.60)\",\"--color-primary-light-1000-alpha-500\":\"rgba(255, 255, 255, 0.50)\",\"--color-primary-light-1000-alpha-600\":\"rgba(255, 255, 255, 0.40)\",\"--color-primary-light-1000-alpha-700\":\"rgba(255, 255, 255, 0.30)\",\"--color-primary-light-1000-alpha-800\":\"rgba(255, 255, 255, 0.20)\",\"--color-primary-light-1000-alpha-900\":\"rgba(255, 255, 255, 0.10)\",\"--color-theme\":\"rgb(74, 55, 82)\",\"--color-1000\":\"rgb(33, 33, 33)\",\"--color-950\":\"rgb(44,44,44)\",\"--color-900\":\"rgb(55,55,55)\",\"--color-850\":\"rgb(66,66,66)\",\"--color-800\":\"rgb(77,77,77)\",\"--color-750\":\"rgb(89,89,89)\",\"--color-700\":\"rgb(100,100,100)\",\"--color-650\":\"rgb(111,111,111)\",\"--color-600\":\"rgb(122,122,122)\",\"--color-550\":\"rgb(133,133,133)\",\"--color-500\":\"rgb(144,144,144)\",\"--color-450\":\"rgb(155,155,155)\",\"--color-400\":\"rgb(166,166,166)\",\"--color-350\":\"rgb(177,177,177)\",\"--color-300\":\"rgb(188,188,188)\",\"--color-250\":\"rgb(200,200,200)\",\"--color-200\":\"rgb(211,211,211)\",\"--color-150\":\"rgb(222,222,222)\",\"--color-100\":\"rgb(233,233,233)\",\"--color-050\":\"rgb(244,244,244)\",\"--color-000\":\"rgb(255,255,255)\"},\"extInfo\":{\"--color-app-background\":\"var(--color-primary-light-500-alpha-900)\",\"--color-main-background\":\"rgba(255, 255, 255, 0.98)\",\"--background-image\":\"url(./theme_images/jqbg.jpg)\",\"--background-image-position\":\"center\",\"--background-image-size\":\"cover\",\"--background-blur\":\"0\",\"--color-btn-hide\":\"#3bc2b2\",\"--color-btn-min\":\"#85c43b\",\"--color-btn-close\":\"#fab4a0\",\"--color-badge-primary\":\"var(--color-primary)\",\"--color-badge-secondary\":\"#af9479\",\"--color-badge-tertiary\":\"#af9479\"}}},{\"id\":\"naruto\",\"name\":\"木叶之村\",\"isDark\":false,\"isCustom\":false,\"config\":{\"themeColors\":{\"--color-primary\":\"rgb(87, 144, 167)\",\"--color-primary-dark-100\":\"rgb(78,130,150)\",\"--color-primary-dark-100-alpha-100\":\"rgba(78, 130, 150, 0.90)\",\"--color-primary-alpha-100\":\"rgba(87, 144, 167, 0.90)\",\"--color-primary-dark-100-alpha-200\":\"rgba(78, 130, 150, 0.80)\",\"--color-primary-alpha-200\":\"rgba(87, 144, 167, 0.80)\",\"--color-primary-dark-100-alpha-300\":\"rgba(78, 130, 150, 0.70)\",\"--color-primary-alpha-300\":\"rgba(87, 144, 167, 0.70)\",\"--color-primary-dark-100-alpha-400\":\"rgba(78, 130, 150, 0.60)\",\"--color-primary-alpha-400\":\"rgba(87, 144, 167, 0.60)\",\"--color-primary-dark-100-alpha-500\":\"rgba(78, 130, 150, 0.50)\",\"--color-primary-alpha-500\":\"rgba(87, 144, 167, 0.50)\",\"--color-primary-dark-100-alpha-600\":\"rgba(78, 130, 150, 0.40)\",\"--color-primary-alpha-600\":\"rgba(87, 144, 167, 0.40)\",\"--color-primary-dark-100-alpha-700\":\"rgba(78, 130, 150, 0.30)\",\"--color-primary-alpha-700\":\"rgba(87, 144, 167, 0.30)\",\"--color-primary-dark-100-alpha-800\":\"rgba(78, 130, 150, 0.20)\",\"--color-primary-alpha-800\":\"rgba(87, 144, 167, 0.20)\",\"--color-primary-dark-100-alpha-900\":\"rgba(78, 130, 150, 0.10)\",\"--color-primary-alpha-900\":\"rgba(87, 144, 167, 0.10)\",\"--color-primary-dark-200\":\"rgb(70,117,135)\",\"--color-primary-dark-200-alpha-100\":\"rgba(70, 117, 135, 0.90)\",\"--color-primary-dark-200-alpha-200\":\"rgba(70, 117, 135, 0.80)\",\"--color-primary-dark-200-alpha-300\":\"rgba(70, 117, 135, 0.70)\",\"--color-primary-dark-200-alpha-400\":\"rgba(70, 117, 135, 0.60)\",\"--color-primary-dark-200-alpha-500\":\"rgba(70, 117, 135, 0.50)\",\"--color-primary-dark-200-alpha-600\":\"rgba(70, 117, 135, 0.40)\",\"--color-primary-dark-200-alpha-700\":\"rgba(70, 117, 135, 0.30)\",\"--color-primary-dark-200-alpha-800\":\"rgba(70, 117, 135, 0.20)\",\"--color-primary-dark-200-alpha-900\":\"rgba(70, 117, 135, 0.10)\",\"--color-primary-dark-300\":\"rgb(63,105,122)\",\"--color-primary-dark-300-alpha-100\":\"rgba(63, 105, 122, 0.90)\",\"--color-primary-dark-300-alpha-200\":\"rgba(63, 105, 122, 0.80)\",\"--color-primary-dark-300-alpha-300\":\"rgba(63, 105, 122, 0.70)\",\"--color-primary-dark-300-alpha-400\":\"rgba(63, 105, 122, 0.60)\",\"--color-primary-dark-300-alpha-500\":\"rgba(63, 105, 122, 0.50)\",\"--color-primary-dark-300-alpha-600\":\"rgba(63, 105, 122, 0.40)\",\"--color-primary-dark-300-alpha-700\":\"rgba(63, 105, 122, 0.30)\",\"--color-primary-dark-300-alpha-800\":\"rgba(63, 105, 122, 0.20)\",\"--color-primary-dark-300-alpha-900\":\"rgba(63, 105, 122, 0.10)\",\"--color-primary-dark-400\":\"rgb(57,95,110)\",\"--color-primary-dark-400-alpha-100\":\"rgba(57, 95, 110, 0.90)\",\"--color-primary-dark-400-alpha-200\":\"rgba(57, 95, 110, 0.80)\",\"--color-primary-dark-400-alpha-300\":\"rgba(57, 95, 110, 0.70)\",\"--color-primary-dark-400-alpha-400\":\"rgba(57, 95, 110, 0.60)\",\"--color-primary-dark-400-alpha-500\":\"rgba(57, 95, 110, 0.50)\",\"--color-primary-dark-400-alpha-600\":\"rgba(57, 95, 110, 0.40)\",\"--color-primary-dark-400-alpha-700\":\"rgba(57, 95, 110, 0.30)\",\"--color-primary-dark-400-alpha-800\":\"rgba(57, 95, 110, 0.20)\",\"--color-primary-dark-400-alpha-900\":\"rgba(57, 95, 110, 0.10)\",\"--color-primary-dark-500\":\"rgb(51,86,99)\",\"--color-primary-dark-500-alpha-100\":\"rgba(51, 86, 99, 0.90)\",\"--color-primary-dark-500-alpha-200\":\"rgba(51, 86, 99, 0.80)\",\"--color-primary-dark-500-alpha-300\":\"rgba(51, 86, 99, 0.70)\",\"--color-primary-dark-500-alpha-400\":\"rgba(51, 86, 99, 0.60)\",\"--color-primary-dark-500-alpha-500\":\"rgba(51, 86, 99, 0.50)\",\"--color-primary-dark-500-alpha-600\":\"rgba(51, 86, 99, 0.40)\",\"--color-primary-dark-500-alpha-700\":\"rgba(51, 86, 99, 0.30)\",\"--color-primary-dark-500-alpha-800\":\"rgba(51, 86, 99, 0.20)\",\"--color-primary-dark-500-alpha-900\":\"rgba(51, 86, 99, 0.10)\",\"--color-primary-dark-600\":\"rgb(46,77,89)\",\"--color-primary-dark-600-alpha-100\":\"rgba(46, 77, 89, 0.90)\",\"--color-primary-dark-600-alpha-200\":\"rgba(46, 77, 89, 0.80)\",\"--color-primary-dark-600-alpha-300\":\"rgba(46, 77, 89, 0.70)\",\"--color-primary-dark-600-alpha-400\":\"rgba(46, 77, 89, 0.60)\",\"--color-primary-dark-600-alpha-500\":\"rgba(46, 77, 89, 0.50)\",\"--color-primary-dark-600-alpha-600\":\"rgba(46, 77, 89, 0.40)\",\"--color-primary-dark-600-alpha-700\":\"rgba(46, 77, 89, 0.30)\",\"--color-primary-dark-600-alpha-800\":\"rgba(46, 77, 89, 0.20)\",\"--color-primary-dark-600-alpha-900\":\"rgba(46, 77, 89, 0.10)\",\"--color-primary-dark-700\":\"rgb(41,69,80)\",\"--color-primary-dark-700-alpha-100\":\"rgba(41, 69, 80, 0.90)\",\"--color-primary-dark-700-alpha-200\":\"rgba(41, 69, 80, 0.80)\",\"--color-primary-dark-700-alpha-300\":\"rgba(41, 69, 80, 0.70)\",\"--color-primary-dark-700-alpha-400\":\"rgba(41, 69, 80, 0.60)\",\"--color-primary-dark-700-alpha-500\":\"rgba(41, 69, 80, 0.50)\",\"--color-primary-dark-700-alpha-600\":\"rgba(41, 69, 80, 0.40)\",\"--color-primary-dark-700-alpha-700\":\"rgba(41, 69, 80, 0.30)\",\"--color-primary-dark-700-alpha-800\":\"rgba(41, 69, 80, 0.20)\",\"--color-primary-dark-700-alpha-900\":\"rgba(41, 69, 80, 0.10)\",\"--color-primary-dark-800\":\"rgb(37,62,72)\",\"--color-primary-dark-800-alpha-100\":\"rgba(37, 62, 72, 0.90)\",\"--color-primary-dark-800-alpha-200\":\"rgba(37, 62, 72, 0.80)\",\"--color-primary-dark-800-alpha-300\":\"rgba(37, 62, 72, 0.70)\",\"--color-primary-dark-800-alpha-400\":\"rgba(37, 62, 72, 0.60)\",\"--color-primary-dark-800-alpha-500\":\"rgba(37, 62, 72, 0.50)\",\"--color-primary-dark-800-alpha-600\":\"rgba(37, 62, 72, 0.40)\",\"--color-primary-dark-800-alpha-700\":\"rgba(37, 62, 72, 0.30)\",\"--color-primary-dark-800-alpha-800\":\"rgba(37, 62, 72, 0.20)\",\"--color-primary-dark-800-alpha-900\":\"rgba(37, 62, 72, 0.10)\",\"--color-primary-dark-900\":\"rgb(33,56,65)\",\"--color-primary-dark-900-alpha-100\":\"rgba(33, 56, 65, 0.90)\",\"--color-primary-dark-900-alpha-200\":\"rgba(33, 56, 65, 0.80)\",\"--color-primary-dark-900-alpha-300\":\"rgba(33, 56, 65, 0.70)\",\"--color-primary-dark-900-alpha-400\":\"rgba(33, 56, 65, 0.60)\",\"--color-primary-dark-900-alpha-500\":\"rgba(33, 56, 65, 0.50)\",\"--color-primary-dark-900-alpha-600\":\"rgba(33, 56, 65, 0.40)\",\"--color-primary-dark-900-alpha-700\":\"rgba(33, 56, 65, 0.30)\",\"--color-primary-dark-900-alpha-800\":\"rgba(33, 56, 65, 0.20)\",\"--color-primary-dark-900-alpha-900\":\"rgba(33, 56, 65, 0.10)\",\"--color-primary-dark-1000\":\"rgb(30,50,59)\",\"--color-primary-dark-1000-alpha-100\":\"rgba(30, 50, 59, 0.90)\",\"--color-primary-dark-1000-alpha-200\":\"rgba(30, 50, 59, 0.80)\",\"--color-primary-dark-1000-alpha-300\":\"rgba(30, 50, 59, 0.70)\",\"--color-primary-dark-1000-alpha-400\":\"rgba(30, 50, 59, 0.60)\",\"--color-primary-dark-1000-alpha-500\":\"rgba(30, 50, 59, 0.50)\",\"--color-primary-dark-1000-alpha-600\":\"rgba(30, 50, 59, 0.40)\",\"--color-primary-dark-1000-alpha-700\":\"rgba(30, 50, 59, 0.30)\",\"--color-primary-dark-1000-alpha-800\":\"rgba(30, 50, 59, 0.20)\",\"--color-primary-dark-1000-alpha-900\":\"rgba(30, 50, 59, 0.10)\",\"--color-primary-light-100\":\"rgb(121,166,185)\",\"--color-primary-light-100-alpha-100\":\"rgba(121, 166, 185, 0.90)\",\"--color-primary-light-100-alpha-200\":\"rgba(121, 166, 185, 0.80)\",\"--color-primary-light-100-alpha-300\":\"rgba(121, 166, 185, 0.70)\",\"--color-primary-light-100-alpha-400\":\"rgba(121, 166, 185, 0.60)\",\"--color-primary-light-100-alpha-500\":\"rgba(121, 166, 185, 0.50)\",\"--color-primary-light-100-alpha-600\":\"rgba(121, 166, 185, 0.40)\",\"--color-primary-light-100-alpha-700\":\"rgba(121, 166, 185, 0.30)\",\"--color-primary-light-100-alpha-800\":\"rgba(121, 166, 185, 0.20)\",\"--color-primary-light-100-alpha-900\":\"rgba(121, 166, 185, 0.10)\",\"--color-primary-light-200\":\"rgb(148,184,199)\",\"--color-primary-light-200-alpha-100\":\"rgba(148, 184, 199, 0.90)\",\"--color-primary-light-200-alpha-200\":\"rgba(148, 184, 199, 0.80)\",\"--color-primary-light-200-alpha-300\":\"rgba(148, 184, 199, 0.70)\",\"--color-primary-light-200-alpha-400\":\"rgba(148, 184, 199, 0.60)\",\"--color-primary-light-200-alpha-500\":\"rgba(148, 184, 199, 0.50)\",\"--color-primary-light-200-alpha-600\":\"rgba(148, 184, 199, 0.40)\",\"--color-primary-light-200-alpha-700\":\"rgba(148, 184, 199, 0.30)\",\"--color-primary-light-200-alpha-800\":\"rgba(148, 184, 199, 0.20)\",\"--color-primary-light-200-alpha-900\":\"rgba(148, 184, 199, 0.10)\",\"--color-primary-light-300\":\"rgb(169,198,210)\",\"--color-primary-light-300-alpha-100\":\"rgba(169, 198, 210, 0.90)\",\"--color-primary-light-300-alpha-200\":\"rgba(169, 198, 210, 0.80)\",\"--color-primary-light-300-alpha-300\":\"rgba(169, 198, 210, 0.70)\",\"--color-primary-light-300-alpha-400\":\"rgba(169, 198, 210, 0.60)\",\"--color-primary-light-300-alpha-500\":\"rgba(169, 198, 210, 0.50)\",\"--color-primary-light-300-alpha-600\":\"rgba(169, 198, 210, 0.40)\",\"--color-primary-light-300-alpha-700\":\"rgba(169, 198, 210, 0.30)\",\"--color-primary-light-300-alpha-800\":\"rgba(169, 198, 210, 0.20)\",\"--color-primary-light-300-alpha-900\":\"rgba(169, 198, 210, 0.10)\",\"--color-primary-light-400\":\"rgb(186,209,219)\",\"--color-primary-light-400-alpha-100\":\"rgba(186, 209, 219, 0.90)\",\"--color-primary-light-400-alpha-200\":\"rgba(186, 209, 219, 0.80)\",\"--color-primary-light-400-alpha-300\":\"rgba(186, 209, 219, 0.70)\",\"--color-primary-light-400-alpha-400\":\"rgba(186, 209, 219, 0.60)\",\"--color-primary-light-400-alpha-500\":\"rgba(186, 209, 219, 0.50)\",\"--color-primary-light-400-alpha-600\":\"rgba(186, 209, 219, 0.40)\",\"--color-primary-light-400-alpha-700\":\"rgba(186, 209, 219, 0.30)\",\"--color-primary-light-400-alpha-800\":\"rgba(186, 209, 219, 0.20)\",\"--color-primary-light-400-alpha-900\":\"rgba(186, 209, 219, 0.10)\",\"--color-primary-light-500\":\"rgb(200,218,226)\",\"--color-primary-light-500-alpha-100\":\"rgba(200, 218, 226, 0.90)\",\"--color-primary-light-500-alpha-200\":\"rgba(200, 218, 226, 0.80)\",\"--color-primary-light-500-alpha-300\":\"rgba(200, 218, 226, 0.70)\",\"--color-primary-light-500-alpha-400\":\"rgba(200, 218, 226, 0.60)\",\"--color-primary-light-500-alpha-500\":\"rgba(200, 218, 226, 0.50)\",\"--color-primary-light-500-alpha-600\":\"rgba(200, 218, 226, 0.40)\",\"--color-primary-light-500-alpha-700\":\"rgba(200, 218, 226, 0.30)\",\"--color-primary-light-500-alpha-800\":\"rgba(200, 218, 226, 0.20)\",\"--color-primary-light-500-alpha-900\":\"rgba(200, 218, 226, 0.10)\",\"--color-primary-light-600\":\"rgb(211,225,232)\",\"--color-primary-light-600-alpha-100\":\"rgba(211, 225, 232, 0.90)\",\"--color-primary-light-600-alpha-200\":\"rgba(211, 225, 232, 0.80)\",\"--color-primary-light-600-alpha-300\":\"rgba(211, 225, 232, 0.70)\",\"--color-primary-light-600-alpha-400\":\"rgba(211, 225, 232, 0.60)\",\"--color-primary-light-600-alpha-500\":\"rgba(211, 225, 232, 0.50)\",\"--color-primary-light-600-alpha-600\":\"rgba(211, 225, 232, 0.40)\",\"--color-primary-light-600-alpha-700\":\"rgba(211, 225, 232, 0.30)\",\"--color-primary-light-600-alpha-800\":\"rgba(211, 225, 232, 0.20)\",\"--color-primary-light-600-alpha-900\":\"rgba(211, 225, 232, 0.10)\",\"--color-primary-light-700\":\"rgb(220,231,237)\",\"--color-primary-light-700-alpha-100\":\"rgba(220, 231, 237, 0.90)\",\"--color-primary-light-700-alpha-200\":\"rgba(220, 231, 237, 0.80)\",\"--color-primary-light-700-alpha-300\":\"rgba(220, 231, 237, 0.70)\",\"--color-primary-light-700-alpha-400\":\"rgba(220, 231, 237, 0.60)\",\"--color-primary-light-700-alpha-500\":\"rgba(220, 231, 237, 0.50)\",\"--color-primary-light-700-alpha-600\":\"rgba(220, 231, 237, 0.40)\",\"--color-primary-light-700-alpha-700\":\"rgba(220, 231, 237, 0.30)\",\"--color-primary-light-700-alpha-800\":\"rgba(220, 231, 237, 0.20)\",\"--color-primary-light-700-alpha-900\":\"rgba(220, 231, 237, 0.10)\",\"--color-primary-light-800\":\"rgb(227,236,241)\",\"--color-primary-light-800-alpha-100\":\"rgba(227, 236, 241, 0.90)\",\"--color-primary-light-800-alpha-200\":\"rgba(227, 236, 241, 0.80)\",\"--color-primary-light-800-alpha-300\":\"rgba(227, 236, 241, 0.70)\",\"--color-primary-light-800-alpha-400\":\"rgba(227, 236, 241, 0.60)\",\"--color-primary-light-800-alpha-500\":\"rgba(227, 236, 241, 0.50)\",\"--color-primary-light-800-alpha-600\":\"rgba(227, 236, 241, 0.40)\",\"--color-primary-light-800-alpha-700\":\"rgba(227, 236, 241, 0.30)\",\"--color-primary-light-800-alpha-800\":\"rgba(227, 236, 241, 0.20)\",\"--color-primary-light-800-alpha-900\":\"rgba(227, 236, 241, 0.10)\",\"--color-primary-light-900\":\"rgb(233,240,244)\",\"--color-primary-light-900-alpha-100\":\"rgba(233, 240, 244, 0.90)\",\"--color-primary-light-900-alpha-200\":\"rgba(233, 240, 244, 0.80)\",\"--color-primary-light-900-alpha-300\":\"rgba(233, 240, 244, 0.70)\",\"--color-primary-light-900-alpha-400\":\"rgba(233, 240, 244, 0.60)\",\"--color-primary-light-900-alpha-500\":\"rgba(233, 240, 244, 0.50)\",\"--color-primary-light-900-alpha-600\":\"rgba(233, 240, 244, 0.40)\",\"--color-primary-light-900-alpha-700\":\"rgba(233, 240, 244, 0.30)\",\"--color-primary-light-900-alpha-800\":\"rgba(233, 240, 244, 0.20)\",\"--color-primary-light-900-alpha-900\":\"rgba(233, 240, 244, 0.10)\",\"--color-primary-light-1000\":\"rgb(255,255,255)\",\"--color-primary-light-1000-alpha-100\":\"rgba(255, 255, 255, 0.90)\",\"--color-primary-light-1000-alpha-200\":\"rgba(255, 255, 255, 0.80)\",\"--color-primary-light-1000-alpha-300\":\"rgba(255, 255, 255, 0.70)\",\"--color-primary-light-1000-alpha-400\":\"rgba(255, 255, 255, 0.60)\",\"--color-primary-light-1000-alpha-500\":\"rgba(255, 255, 255, 0.50)\",\"--color-primary-light-1000-alpha-600\":\"rgba(255, 255, 255, 0.40)\",\"--color-primary-light-1000-alpha-700\":\"rgba(255, 255, 255, 0.30)\",\"--color-primary-light-1000-alpha-800\":\"rgba(255, 255, 255, 0.20)\",\"--color-primary-light-1000-alpha-900\":\"rgba(255, 255, 255, 0.10)\",\"--color-theme\":\"rgb(87, 144, 167)\",\"--color-1000\":\"rgb(33, 33, 33)\",\"--color-950\":\"rgb(44,44,44)\",\"--color-900\":\"rgb(55,55,55)\",\"--color-850\":\"rgb(66,66,66)\",\"--color-800\":\"rgb(77,77,77)\",\"--color-750\":\"rgb(89,89,89)\",\"--color-700\":\"rgb(100,100,100)\",\"--color-650\":\"rgb(111,111,111)\",\"--color-600\":\"rgb(122,122,122)\",\"--color-550\":\"rgb(133,133,133)\",\"--color-500\":\"rgb(144,144,144)\",\"--color-450\":\"rgb(155,155,155)\",\"--color-400\":\"rgb(166,166,166)\",\"--color-350\":\"rgb(177,177,177)\",\"--color-300\":\"rgb(188,188,188)\",\"--color-250\":\"rgb(200,200,200)\",\"--color-200\":\"rgb(211,211,211)\",\"--color-150\":\"rgb(222,222,222)\",\"--color-100\":\"rgb(233,233,233)\",\"--color-050\":\"rgb(244,244,244)\",\"--color-000\":\"rgb(255,255,255)\"},\"extInfo\":{\"--color-app-background\":\"var(--color-primary-light-600-alpha-900)\",\"--color-main-background\":\"rgba(255, 255, 255, 0.85)\",\"--background-image\":\"url(./theme_images/myzcbg.jpg)\",\"--background-image-position\":\"center\",\"--background-image-size\":\"cover\",\"--background-blur\":\"0\",\"--color-btn-hide\":\"#3bc2b2\",\"--color-btn-min\":\"#85c43b\",\"--color-btn-close\":\"#fab4a0\",\"--color-badge-primary\":\"var(--color-primary)\",\"--color-badge-secondary\":\"var(--color-primary-light-100)\",\"--color-badge-tertiary\":\"var(--color-primary-light-100)\"}}},{\"id\":\"china_ink\",\"name\":\"近墨者黑\",\"isDark\":false,\"isCustom\":false,\"config\":{\"themeColors\":{\"--color-primary\":\"rgba(47, 47, 47, 1)\",\"--color-primary-dark-100\":\"rgba(42,42,42, 1)\",\"--color-primary-dark-100-alpha-100\":\"rgba(42, 42, 42, 0.90)\",\"--color-primary-alpha-100\":\"rgba(47, 47, 47, 0.90)\",\"--color-primary-dark-100-alpha-200\":\"rgba(42, 42, 42, 0.80)\",\"--color-primary-alpha-200\":\"rgba(47, 47, 47, 0.80)\",\"--color-primary-dark-100-alpha-300\":\"rgba(42, 42, 42, 0.70)\",\"--color-primary-alpha-300\":\"rgba(47, 47, 47, 0.70)\",\"--color-primary-dark-100-alpha-400\":\"rgba(42, 42, 42, 0.60)\",\"--color-primary-alpha-400\":\"rgba(47, 47, 47, 0.60)\",\"--color-primary-dark-100-alpha-500\":\"rgba(42, 42, 42, 0.50)\",\"--color-primary-alpha-500\":\"rgba(47, 47, 47, 0.50)\",\"--color-primary-dark-100-alpha-600\":\"rgba(42, 42, 42, 0.40)\",\"--color-primary-alpha-600\":\"rgba(47, 47, 47, 0.40)\",\"--color-primary-dark-100-alpha-700\":\"rgba(42, 42, 42, 0.30)\",\"--color-primary-alpha-700\":\"rgba(47, 47, 47, 0.30)\",\"--color-primary-dark-100-alpha-800\":\"rgba(42, 42, 42, 0.20)\",\"--color-primary-alpha-800\":\"rgba(47, 47, 47, 0.20)\",\"--color-primary-dark-100-alpha-900\":\"rgba(42, 42, 42, 0.10)\",\"--color-primary-alpha-900\":\"rgba(47, 47, 47, 0.10)\",\"--color-primary-dark-200\":\"rgba(38,38,38, 1)\",\"--color-primary-dark-200-alpha-100\":\"rgba(38, 38, 38, 0.90)\",\"--color-primary-dark-200-alpha-200\":\"rgba(38, 38, 38, 0.80)\",\"--color-primary-dark-200-alpha-300\":\"rgba(38, 38, 38, 0.70)\",\"--color-primary-dark-200-alpha-400\":\"rgba(38, 38, 38, 0.60)\",\"--color-primary-dark-200-alpha-500\":\"rgba(38, 38, 38, 0.50)\",\"--color-primary-dark-200-alpha-600\":\"rgba(38, 38, 38, 0.40)\",\"--color-primary-dark-200-alpha-700\":\"rgba(38, 38, 38, 0.30)\",\"--color-primary-dark-200-alpha-800\":\"rgba(38, 38, 38, 0.20)\",\"--color-primary-dark-200-alpha-900\":\"rgba(38, 38, 38, 0.10)\",\"--color-primary-dark-300\":\"rgba(34,34,34, 1)\",\"--color-primary-dark-300-alpha-100\":\"rgba(34, 34, 34, 0.90)\",\"--color-primary-dark-300-alpha-200\":\"rgba(34, 34, 34, 0.80)\",\"--color-primary-dark-300-alpha-300\":\"rgba(34, 34, 34, 0.70)\",\"--color-primary-dark-300-alpha-400\":\"rgba(34, 34, 34, 0.60)\",\"--color-primary-dark-300-alpha-500\":\"rgba(34, 34, 34, 0.50)\",\"--color-primary-dark-300-alpha-600\":\"rgba(34, 34, 34, 0.40)\",\"--color-primary-dark-300-alpha-700\":\"rgba(34, 34, 34, 0.30)\",\"--color-primary-dark-300-alpha-800\":\"rgba(34, 34, 34, 0.20)\",\"--color-primary-dark-300-alpha-900\":\"rgba(34, 34, 34, 0.10)\",\"--color-primary-dark-400\":\"rgba(31,31,31, 1)\",\"--color-primary-dark-400-alpha-100\":\"rgba(31, 31, 31, 0.90)\",\"--color-primary-dark-400-alpha-200\":\"rgba(31, 31, 31, 0.80)\",\"--color-primary-dark-400-alpha-300\":\"rgba(31, 31, 31, 0.70)\",\"--color-primary-dark-400-alpha-400\":\"rgba(31, 31, 31, 0.60)\",\"--color-primary-dark-400-alpha-500\":\"rgba(31, 31, 31, 0.50)\",\"--color-primary-dark-400-alpha-600\":\"rgba(31, 31, 31, 0.40)\",\"--color-primary-dark-400-alpha-700\":\"rgba(31, 31, 31, 0.30)\",\"--color-primary-dark-400-alpha-800\":\"rgba(31, 31, 31, 0.20)\",\"--color-primary-dark-400-alpha-900\":\"rgba(31, 31, 31, 0.10)\",\"--color-primary-dark-500\":\"rgba(28,28,28, 1)\",\"--color-primary-dark-500-alpha-100\":\"rgba(28, 28, 28, 0.90)\",\"--color-primary-dark-500-alpha-200\":\"rgba(28, 28, 28, 0.80)\",\"--color-primary-dark-500-alpha-300\":\"rgba(28, 28, 28, 0.70)\",\"--color-primary-dark-500-alpha-400\":\"rgba(28, 28, 28, 0.60)\",\"--color-primary-dark-500-alpha-500\":\"rgba(28, 28, 28, 0.50)\",\"--color-primary-dark-500-alpha-600\":\"rgba(28, 28, 28, 0.40)\",\"--color-primary-dark-500-alpha-700\":\"rgba(28, 28, 28, 0.30)\",\"--color-primary-dark-500-alpha-800\":\"rgba(28, 28, 28, 0.20)\",\"--color-primary-dark-500-alpha-900\":\"rgba(28, 28, 28, 0.10)\",\"--color-primary-dark-600\":\"rgba(25,25,25, 1)\",\"--color-primary-dark-600-alpha-100\":\"rgba(25, 25, 25, 0.90)\",\"--color-primary-dark-600-alpha-200\":\"rgba(25, 25, 25, 0.80)\",\"--color-primary-dark-600-alpha-300\":\"rgba(25, 25, 25, 0.70)\",\"--color-primary-dark-600-alpha-400\":\"rgba(25, 25, 25, 0.60)\",\"--color-primary-dark-600-alpha-500\":\"rgba(25, 25, 25, 0.50)\",\"--color-primary-dark-600-alpha-600\":\"rgba(25, 25, 25, 0.40)\",\"--color-primary-dark-600-alpha-700\":\"rgba(25, 25, 25, 0.30)\",\"--color-primary-dark-600-alpha-800\":\"rgba(25, 25, 25, 0.20)\",\"--color-primary-dark-600-alpha-900\":\"rgba(25, 25, 25, 0.10)\",\"--color-primary-dark-700\":\"rgba(23,23,23, 1)\",\"--color-primary-dark-700-alpha-100\":\"rgba(23, 23, 23, 0.90)\",\"--color-primary-dark-700-alpha-200\":\"rgba(23, 23, 23, 0.80)\",\"--color-primary-dark-700-alpha-300\":\"rgba(23, 23, 23, 0.70)\",\"--color-primary-dark-700-alpha-400\":\"rgba(23, 23, 23, 0.60)\",\"--color-primary-dark-700-alpha-500\":\"rgba(23, 23, 23, 0.50)\",\"--color-primary-dark-700-alpha-600\":\"rgba(23, 23, 23, 0.40)\",\"--color-primary-dark-700-alpha-700\":\"rgba(23, 23, 23, 0.30)\",\"--color-primary-dark-700-alpha-800\":\"rgba(23, 23, 23, 0.20)\",\"--color-primary-dark-700-alpha-900\":\"rgba(23, 23, 23, 0.10)\",\"--color-primary-dark-800\":\"rgba(21,21,21, 1)\",\"--color-primary-dark-800-alpha-100\":\"rgba(21, 21, 21, 0.90)\",\"--color-primary-dark-800-alpha-200\":\"rgba(21, 21, 21, 0.80)\",\"--color-primary-dark-800-alpha-300\":\"rgba(21, 21, 21, 0.70)\",\"--color-primary-dark-800-alpha-400\":\"rgba(21, 21, 21, 0.60)\",\"--color-primary-dark-800-alpha-500\":\"rgba(21, 21, 21, 0.50)\",\"--color-primary-dark-800-alpha-600\":\"rgba(21, 21, 21, 0.40)\",\"--color-primary-dark-800-alpha-700\":\"rgba(21, 21, 21, 0.30)\",\"--color-primary-dark-800-alpha-800\":\"rgba(21, 21, 21, 0.20)\",\"--color-primary-dark-800-alpha-900\":\"rgba(21, 21, 21, 0.10)\",\"--color-primary-dark-900\":\"rgba(19,19,19, 1)\",\"--color-primary-dark-900-alpha-100\":\"rgba(19, 19, 19, 0.90)\",\"--color-primary-dark-900-alpha-200\":\"rgba(19, 19, 19, 0.80)\",\"--color-primary-dark-900-alpha-300\":\"rgba(19, 19, 19, 0.70)\",\"--color-primary-dark-900-alpha-400\":\"rgba(19, 19, 19, 0.60)\",\"--color-primary-dark-900-alpha-500\":\"rgba(19, 19, 19, 0.50)\",\"--color-primary-dark-900-alpha-600\":\"rgba(19, 19, 19, 0.40)\",\"--color-primary-dark-900-alpha-700\":\"rgba(19, 19, 19, 0.30)\",\"--color-primary-dark-900-alpha-800\":\"rgba(19, 19, 19, 0.20)\",\"--color-primary-dark-900-alpha-900\":\"rgba(19, 19, 19, 0.10)\",\"--color-primary-dark-1000\":\"rgba(17,17,17, 1)\",\"--color-primary-dark-1000-alpha-100\":\"rgba(17, 17, 17, 0.90)\",\"--color-primary-dark-1000-alpha-200\":\"rgba(17, 17, 17, 0.80)\",\"--color-primary-dark-1000-alpha-300\":\"rgba(17, 17, 17, 0.70)\",\"--color-primary-dark-1000-alpha-400\":\"rgba(17, 17, 17, 0.60)\",\"--color-primary-dark-1000-alpha-500\":\"rgba(17, 17, 17, 0.50)\",\"--color-primary-dark-1000-alpha-600\":\"rgba(17, 17, 17, 0.40)\",\"--color-primary-dark-1000-alpha-700\":\"rgba(17, 17, 17, 0.30)\",\"--color-primary-dark-1000-alpha-800\":\"rgba(17, 17, 17, 0.20)\",\"--color-primary-dark-1000-alpha-900\":\"rgba(17, 17, 17, 0.10)\",\"--color-primary-light-100\":\"rgba(89,89,89, 1)\",\"--color-primary-light-100-alpha-100\":\"rgba(89, 89, 89, 0.90)\",\"--color-primary-light-100-alpha-200\":\"rgba(89, 89, 89, 0.80)\",\"--color-primary-light-100-alpha-300\":\"rgba(89, 89, 89, 0.70)\",\"--color-primary-light-100-alpha-400\":\"rgba(89, 89, 89, 0.60)\",\"--color-primary-light-100-alpha-500\":\"rgba(89, 89, 89, 0.50)\",\"--color-primary-light-100-alpha-600\":\"rgba(89, 89, 89, 0.40)\",\"--color-primary-light-100-alpha-700\":\"rgba(89, 89, 89, 0.30)\",\"--color-primary-light-100-alpha-800\":\"rgba(89, 89, 89, 0.20)\",\"--color-primary-light-100-alpha-900\":\"rgba(89, 89, 89, 0.10)\",\"--color-primary-light-200\":\"rgba(122,122,122, 1)\",\"--color-primary-light-200-alpha-100\":\"rgba(122, 122, 122, 0.90)\",\"--color-primary-light-200-alpha-200\":\"rgba(122, 122, 122, 0.80)\",\"--color-primary-light-200-alpha-300\":\"rgba(122, 122, 122, 0.70)\",\"--color-primary-light-200-alpha-400\":\"rgba(122, 122, 122, 0.60)\",\"--color-primary-light-200-alpha-500\":\"rgba(122, 122, 122, 0.50)\",\"--color-primary-light-200-alpha-600\":\"rgba(122, 122, 122, 0.40)\",\"--color-primary-light-200-alpha-700\":\"rgba(122, 122, 122, 0.30)\",\"--color-primary-light-200-alpha-800\":\"rgba(122, 122, 122, 0.20)\",\"--color-primary-light-200-alpha-900\":\"rgba(122, 122, 122, 0.10)\",\"--color-primary-light-300\":\"rgba(149,149,149, 1)\",\"--color-primary-light-300-alpha-100\":\"rgba(149, 149, 149, 0.90)\",\"--color-primary-light-300-alpha-200\":\"rgba(149, 149, 149, 0.80)\",\"--color-primary-light-300-alpha-300\":\"rgba(149, 149, 149, 0.70)\",\"--color-primary-light-300-alpha-400\":\"rgba(149, 149, 149, 0.60)\",\"--color-primary-light-300-alpha-500\":\"rgba(149, 149, 149, 0.50)\",\"--color-primary-light-300-alpha-600\":\"rgba(149, 149, 149, 0.40)\",\"--color-primary-light-300-alpha-700\":\"rgba(149, 149, 149, 0.30)\",\"--color-primary-light-300-alpha-800\":\"rgba(149, 149, 149, 0.20)\",\"--color-primary-light-300-alpha-900\":\"rgba(149, 149, 149, 0.10)\",\"--color-primary-light-400\":\"rgba(170,170,170, 1)\",\"--color-primary-light-400-alpha-100\":\"rgba(170, 170, 170, 0.90)\",\"--color-primary-light-400-alpha-200\":\"rgba(170, 170, 170, 0.80)\",\"--color-primary-light-400-alpha-300\":\"rgba(170, 170, 170, 0.70)\",\"--color-primary-light-400-alpha-400\":\"rgba(170, 170, 170, 0.60)\",\"--color-primary-light-400-alpha-500\":\"rgba(170, 170, 170, 0.50)\",\"--color-primary-light-400-alpha-600\":\"rgba(170, 170, 170, 0.40)\",\"--color-primary-light-400-alpha-700\":\"rgba(170, 170, 170, 0.30)\",\"--color-primary-light-400-alpha-800\":\"rgba(170, 170, 170, 0.20)\",\"--color-primary-light-400-alpha-900\":\"rgba(170, 170, 170, 0.10)\",\"--color-primary-light-500\":\"rgba(187,187,187, 1)\",\"--color-primary-light-500-alpha-100\":\"rgba(187, 187, 187, 0.90)\",\"--color-primary-light-500-alpha-200\":\"rgba(187, 187, 187, 0.80)\",\"--color-primary-light-500-alpha-300\":\"rgba(187, 187, 187, 0.70)\",\"--color-primary-light-500-alpha-400\":\"rgba(187, 187, 187, 0.60)\",\"--color-primary-light-500-alpha-500\":\"rgba(187, 187, 187, 0.50)\",\"--color-primary-light-500-alpha-600\":\"rgba(187, 187, 187, 0.40)\",\"--color-primary-light-500-alpha-700\":\"rgba(187, 187, 187, 0.30)\",\"--color-primary-light-500-alpha-800\":\"rgba(187, 187, 187, 0.20)\",\"--color-primary-light-500-alpha-900\":\"rgba(187, 187, 187, 0.10)\",\"--color-primary-light-600\":\"rgba(201,201,201, 1)\",\"--color-primary-light-600-alpha-100\":\"rgba(201, 201, 201, 0.90)\",\"--color-primary-light-600-alpha-200\":\"rgba(201, 201, 201, 0.80)\",\"--color-primary-light-600-alpha-300\":\"rgba(201, 201, 201, 0.70)\",\"--color-primary-light-600-alpha-400\":\"rgba(201, 201, 201, 0.60)\",\"--color-primary-light-600-alpha-500\":\"rgba(201, 201, 201, 0.50)\",\"--color-primary-light-600-alpha-600\":\"rgba(201, 201, 201, 0.40)\",\"--color-primary-light-600-alpha-700\":\"rgba(201, 201, 201, 0.30)\",\"--color-primary-light-600-alpha-800\":\"rgba(201, 201, 201, 0.20)\",\"--color-primary-light-600-alpha-900\":\"rgba(201, 201, 201, 0.10)\",\"--color-primary-light-700\":\"rgba(212,212,212, 1)\",\"--color-primary-light-700-alpha-100\":\"rgba(212, 212, 212, 0.90)\",\"--color-primary-light-700-alpha-200\":\"rgba(212, 212, 212, 0.80)\",\"--color-primary-light-700-alpha-300\":\"rgba(212, 212, 212, 0.70)\",\"--color-primary-light-700-alpha-400\":\"rgba(212, 212, 212, 0.60)\",\"--color-primary-light-700-alpha-500\":\"rgba(212, 212, 212, 0.50)\",\"--color-primary-light-700-alpha-600\":\"rgba(212, 212, 212, 0.40)\",\"--color-primary-light-700-alpha-700\":\"rgba(212, 212, 212, 0.30)\",\"--color-primary-light-700-alpha-800\":\"rgba(212, 212, 212, 0.20)\",\"--color-primary-light-700-alpha-900\":\"rgba(212, 212, 212, 0.10)\",\"--color-primary-light-800\":\"rgba(221,221,221, 1)\",\"--color-primary-light-800-alpha-100\":\"rgba(221, 221, 221, 0.90)\",\"--color-primary-light-800-alpha-200\":\"rgba(221, 221, 221, 0.80)\",\"--color-primary-light-800-alpha-300\":\"rgba(221, 221, 221, 0.70)\",\"--color-primary-light-800-alpha-400\":\"rgba(221, 221, 221, 0.60)\",\"--color-primary-light-800-alpha-500\":\"rgba(221, 221, 221, 0.50)\",\"--color-primary-light-800-alpha-600\":\"rgba(221, 221, 221, 0.40)\",\"--color-primary-light-800-alpha-700\":\"rgba(221, 221, 221, 0.30)\",\"--color-primary-light-800-alpha-800\":\"rgba(221, 221, 221, 0.20)\",\"--color-primary-light-800-alpha-900\":\"rgba(221, 221, 221, 0.10)\",\"--color-primary-light-900\":\"rgba(228,228,228, 1)\",\"--color-primary-light-900-alpha-100\":\"rgba(228, 228, 228, 0.90)\",\"--color-primary-light-900-alpha-200\":\"rgba(228, 228, 228, 0.80)\",\"--color-primary-light-900-alpha-300\":\"rgba(228, 228, 228, 0.70)\",\"--color-primary-light-900-alpha-400\":\"rgba(228, 228, 228, 0.60)\",\"--color-primary-light-900-alpha-500\":\"rgba(228, 228, 228, 0.50)\",\"--color-primary-light-900-alpha-600\":\"rgba(228, 228, 228, 0.40)\",\"--color-primary-light-900-alpha-700\":\"rgba(228, 228, 228, 0.30)\",\"--color-primary-light-900-alpha-800\":\"rgba(228, 228, 228, 0.20)\",\"--color-primary-light-900-alpha-900\":\"rgba(228, 228, 228, 0.10)\",\"--color-primary-light-1000\":\"rgba(255,255,255, 1)\",\"--color-primary-light-1000-alpha-100\":\"rgba(255, 255, 255, 0.90)\",\"--color-primary-light-1000-alpha-200\":\"rgba(255, 255, 255, 0.80)\",\"--color-primary-light-1000-alpha-300\":\"rgba(255, 255, 255, 0.70)\",\"--color-primary-light-1000-alpha-400\":\"rgba(255, 255, 255, 0.60)\",\"--color-primary-light-1000-alpha-500\":\"rgba(255, 255, 255, 0.50)\",\"--color-primary-light-1000-alpha-600\":\"rgba(255, 255, 255, 0.40)\",\"--color-primary-light-1000-alpha-700\":\"rgba(255, 255, 255, 0.30)\",\"--color-primary-light-1000-alpha-800\":\"rgba(255, 255, 255, 0.20)\",\"--color-primary-light-1000-alpha-900\":\"rgba(255, 255, 255, 0.10)\",\"--color-theme\":\"rgba(47, 47, 47, 1)\",\"--color-1000\":\"rgb(33, 33, 33)\",\"--color-950\":\"rgb(44,44,44)\",\"--color-900\":\"rgb(55,55,55)\",\"--color-850\":\"rgb(66,66,66)\",\"--color-800\":\"rgb(77,77,77)\",\"--color-750\":\"rgb(89,89,89)\",\"--color-700\":\"rgb(100,100,100)\",\"--color-650\":\"rgb(111,111,111)\",\"--color-600\":\"rgb(122,122,122)\",\"--color-550\":\"rgb(133,133,133)\",\"--color-500\":\"rgb(144,144,144)\",\"--color-450\":\"rgb(155,155,155)\",\"--color-400\":\"rgb(166,166,166)\",\"--color-350\":\"rgb(177,177,177)\",\"--color-300\":\"rgb(188,188,188)\",\"--color-250\":\"rgb(200,200,200)\",\"--color-200\":\"rgb(211,211,211)\",\"--color-150\":\"rgb(222,222,222)\",\"--color-100\":\"rgb(233,233,233)\",\"--color-050\":\"rgb(244,244,244)\",\"--color-000\":\"rgb(255,255,255)\"},\"extInfo\":{\"--color-app-background\":\"var(--color-primary-light-800-alpha-900)\",\"--color-main-background\":\"rgba(255, 255, 255, 0.8)\",\"--background-image\":\"url(./theme_images/china_ink.jpg)\",\"--background-image-position\":\"center\",\"--background-image-size\":\"cover\",\"--background-blur\":\"0\",\"--color-btn-hide\":\"rgba(183, 212, 208, 1)\",\"--color-btn-min\":\"rgba(200, 214, 183, 1)\",\"--color-btn-close\":\"rgba(218, 195, 188, 1)\",\"--color-badge-primary\":\"rgba(137, 70, 70, 1)\",\"--color-badge-secondary\":\"rgba(67, 139, 65, 1)\",\"--color-badge-tertiary\":\"rgba(132, 135, 65, 1)\"}}},{\"id\":\"happy_new_year\",\"name\":\"新年快乐\",\"isDark\":false,\"isCustom\":false,\"config\":{\"themeColors\":{\"--color-primary\":\"rgb(192, 57, 43)\",\"--color-primary-dark-100\":\"rgb(173,51,39)\",\"--color-primary-dark-100-alpha-100\":\"rgba(173, 51, 39, 0.90)\",\"--color-primary-alpha-100\":\"rgba(192, 57, 43, 0.90)\",\"--color-primary-dark-100-alpha-200\":\"rgba(173, 51, 39, 0.80)\",\"--color-primary-alpha-200\":\"rgba(192, 57, 43, 0.80)\",\"--color-primary-dark-100-alpha-300\":\"rgba(173, 51, 39, 0.70)\",\"--color-primary-alpha-300\":\"rgba(192, 57, 43, 0.70)\",\"--color-primary-dark-100-alpha-400\":\"rgba(173, 51, 39, 0.60)\",\"--color-primary-alpha-400\":\"rgba(192, 57, 43, 0.60)\",\"--color-primary-dark-100-alpha-500\":\"rgba(173, 51, 39, 0.50)\",\"--color-primary-alpha-500\":\"rgba(192, 57, 43, 0.50)\",\"--color-primary-dark-100-alpha-600\":\"rgba(173, 51, 39, 0.40)\",\"--color-primary-alpha-600\":\"rgba(192, 57, 43, 0.40)\",\"--color-primary-dark-100-alpha-700\":\"rgba(173, 51, 39, 0.30)\",\"--color-primary-alpha-700\":\"rgba(192, 57, 43, 0.30)\",\"--color-primary-dark-100-alpha-800\":\"rgba(173, 51, 39, 0.20)\",\"--color-primary-alpha-800\":\"rgba(192, 57, 43, 0.20)\",\"--color-primary-dark-100-alpha-900\":\"rgba(173, 51, 39, 0.10)\",\"--color-primary-alpha-900\":\"rgba(192, 57, 43, 0.10)\",\"--color-primary-dark-200\":\"rgb(156,46,35)\",\"--color-primary-dark-200-alpha-100\":\"rgba(156, 46, 35, 0.90)\",\"--color-primary-dark-200-alpha-200\":\"rgba(156, 46, 35, 0.80)\",\"--color-primary-dark-200-alpha-300\":\"rgba(156, 46, 35, 0.70)\",\"--color-primary-dark-200-alpha-400\":\"rgba(156, 46, 35, 0.60)\",\"--color-primary-dark-200-alpha-500\":\"rgba(156, 46, 35, 0.50)\",\"--color-primary-dark-200-alpha-600\":\"rgba(156, 46, 35, 0.40)\",\"--color-primary-dark-200-alpha-700\":\"rgba(156, 46, 35, 0.30)\",\"--color-primary-dark-200-alpha-800\":\"rgba(156, 46, 35, 0.20)\",\"--color-primary-dark-200-alpha-900\":\"rgba(156, 46, 35, 0.10)\",\"--color-primary-dark-300\":\"rgb(140,41,32)\",\"--color-primary-dark-300-alpha-100\":\"rgba(140, 41, 32, 0.90)\",\"--color-primary-dark-300-alpha-200\":\"rgba(140, 41, 32, 0.80)\",\"--color-primary-dark-300-alpha-300\":\"rgba(140, 41, 32, 0.70)\",\"--color-primary-dark-300-alpha-400\":\"rgba(140, 41, 32, 0.60)\",\"--color-primary-dark-300-alpha-500\":\"rgba(140, 41, 32, 0.50)\",\"--color-primary-dark-300-alpha-600\":\"rgba(140, 41, 32, 0.40)\",\"--color-primary-dark-300-alpha-700\":\"rgba(140, 41, 32, 0.30)\",\"--color-primary-dark-300-alpha-800\":\"rgba(140, 41, 32, 0.20)\",\"--color-primary-dark-300-alpha-900\":\"rgba(140, 41, 32, 0.10)\",\"--color-primary-dark-400\":\"rgb(126,37,29)\",\"--color-primary-dark-400-alpha-100\":\"rgba(126, 37, 29, 0.90)\",\"--color-primary-dark-400-alpha-200\":\"rgba(126, 37, 29, 0.80)\",\"--color-primary-dark-400-alpha-300\":\"rgba(126, 37, 29, 0.70)\",\"--color-primary-dark-400-alpha-400\":\"rgba(126, 37, 29, 0.60)\",\"--color-primary-dark-400-alpha-500\":\"rgba(126, 37, 29, 0.50)\",\"--color-primary-dark-400-alpha-600\":\"rgba(126, 37, 29, 0.40)\",\"--color-primary-dark-400-alpha-700\":\"rgba(126, 37, 29, 0.30)\",\"--color-primary-dark-400-alpha-800\":\"rgba(126, 37, 29, 0.20)\",\"--color-primary-dark-400-alpha-900\":\"rgba(126, 37, 29, 0.10)\",\"--color-primary-dark-500\":\"rgb(113,33,26)\",\"--color-primary-dark-500-alpha-100\":\"rgba(113, 33, 26, 0.90)\",\"--color-primary-dark-500-alpha-200\":\"rgba(113, 33, 26, 0.80)\",\"--color-primary-dark-500-alpha-300\":\"rgba(113, 33, 26, 0.70)\",\"--color-primary-dark-500-alpha-400\":\"rgba(113, 33, 26, 0.60)\",\"--color-primary-dark-500-alpha-500\":\"rgba(113, 33, 26, 0.50)\",\"--color-primary-dark-500-alpha-600\":\"rgba(113, 33, 26, 0.40)\",\"--color-primary-dark-500-alpha-700\":\"rgba(113, 33, 26, 0.30)\",\"--color-primary-dark-500-alpha-800\":\"rgba(113, 33, 26, 0.20)\",\"--color-primary-dark-500-alpha-900\":\"rgba(113, 33, 26, 0.10)\",\"--color-primary-dark-600\":\"rgb(102,30,23)\",\"--color-primary-dark-600-alpha-100\":\"rgba(102, 30, 23, 0.90)\",\"--color-primary-dark-600-alpha-200\":\"rgba(102, 30, 23, 0.80)\",\"--color-primary-dark-600-alpha-300\":\"rgba(102, 30, 23, 0.70)\",\"--color-primary-dark-600-alpha-400\":\"rgba(102, 30, 23, 0.60)\",\"--color-primary-dark-600-alpha-500\":\"rgba(102, 30, 23, 0.50)\",\"--color-primary-dark-600-alpha-600\":\"rgba(102, 30, 23, 0.40)\",\"--color-primary-dark-600-alpha-700\":\"rgba(102, 30, 23, 0.30)\",\"--color-primary-dark-600-alpha-800\":\"rgba(102, 30, 23, 0.20)\",\"--color-primary-dark-600-alpha-900\":\"rgba(102, 30, 23, 0.10)\",\"--color-primary-dark-700\":\"rgb(92,27,21)\",\"--color-primary-dark-700-alpha-100\":\"rgba(92, 27, 21, 0.90)\",\"--color-primary-dark-700-alpha-200\":\"rgba(92, 27, 21, 0.80)\",\"--color-primary-dark-700-alpha-300\":\"rgba(92, 27, 21, 0.70)\",\"--color-primary-dark-700-alpha-400\":\"rgba(92, 27, 21, 0.60)\",\"--color-primary-dark-700-alpha-500\":\"rgba(92, 27, 21, 0.50)\",\"--color-primary-dark-700-alpha-600\":\"rgba(92, 27, 21, 0.40)\",\"--color-primary-dark-700-alpha-700\":\"rgba(92, 27, 21, 0.30)\",\"--color-primary-dark-700-alpha-800\":\"rgba(92, 27, 21, 0.20)\",\"--color-primary-dark-700-alpha-900\":\"rgba(92, 27, 21, 0.10)\",\"--color-primary-dark-800\":\"rgb(83,24,19)\",\"--color-primary-dark-800-alpha-100\":\"rgba(83, 24, 19, 0.90)\",\"--color-primary-dark-800-alpha-200\":\"rgba(83, 24, 19, 0.80)\",\"--color-primary-dark-800-alpha-300\":\"rgba(83, 24, 19, 0.70)\",\"--color-primary-dark-800-alpha-400\":\"rgba(83, 24, 19, 0.60)\",\"--color-primary-dark-800-alpha-500\":\"rgba(83, 24, 19, 0.50)\",\"--color-primary-dark-800-alpha-600\":\"rgba(83, 24, 19, 0.40)\",\"--color-primary-dark-800-alpha-700\":\"rgba(83, 24, 19, 0.30)\",\"--color-primary-dark-800-alpha-800\":\"rgba(83, 24, 19, 0.20)\",\"--color-primary-dark-800-alpha-900\":\"rgba(83, 24, 19, 0.10)\",\"--color-primary-dark-900\":\"rgb(75,22,17)\",\"--color-primary-dark-900-alpha-100\":\"rgba(75, 22, 17, 0.90)\",\"--color-primary-dark-900-alpha-200\":\"rgba(75, 22, 17, 0.80)\",\"--color-primary-dark-900-alpha-300\":\"rgba(75, 22, 17, 0.70)\",\"--color-primary-dark-900-alpha-400\":\"rgba(75, 22, 17, 0.60)\",\"--color-primary-dark-900-alpha-500\":\"rgba(75, 22, 17, 0.50)\",\"--color-primary-dark-900-alpha-600\":\"rgba(75, 22, 17, 0.40)\",\"--color-primary-dark-900-alpha-700\":\"rgba(75, 22, 17, 0.30)\",\"--color-primary-dark-900-alpha-800\":\"rgba(75, 22, 17, 0.20)\",\"--color-primary-dark-900-alpha-900\":\"rgba(75, 22, 17, 0.10)\",\"--color-primary-dark-1000\":\"rgb(68,20,15)\",\"--color-primary-dark-1000-alpha-100\":\"rgba(68, 20, 15, 0.90)\",\"--color-primary-dark-1000-alpha-200\":\"rgba(68, 20, 15, 0.80)\",\"--color-primary-dark-1000-alpha-300\":\"rgba(68, 20, 15, 0.70)\",\"--color-primary-dark-1000-alpha-400\":\"rgba(68, 20, 15, 0.60)\",\"--color-primary-dark-1000-alpha-500\":\"rgba(68, 20, 15, 0.50)\",\"--color-primary-dark-1000-alpha-600\":\"rgba(68, 20, 15, 0.40)\",\"--color-primary-dark-1000-alpha-700\":\"rgba(68, 20, 15, 0.30)\",\"--color-primary-dark-1000-alpha-800\":\"rgba(68, 20, 15, 0.20)\",\"--color-primary-dark-1000-alpha-900\":\"rgba(68, 20, 15, 0.10)\",\"--color-primary-light-100\":\"rgb(205,97,85)\",\"--color-primary-light-100-alpha-100\":\"rgba(205, 97, 85, 0.90)\",\"--color-primary-light-100-alpha-200\":\"rgba(205, 97, 85, 0.80)\",\"--color-primary-light-100-alpha-300\":\"rgba(205, 97, 85, 0.70)\",\"--color-primary-light-100-alpha-400\":\"rgba(205, 97, 85, 0.60)\",\"--color-primary-light-100-alpha-500\":\"rgba(205, 97, 85, 0.50)\",\"--color-primary-light-100-alpha-600\":\"rgba(205, 97, 85, 0.40)\",\"--color-primary-light-100-alpha-700\":\"rgba(205, 97, 85, 0.30)\",\"--color-primary-light-100-alpha-800\":\"rgba(205, 97, 85, 0.20)\",\"--color-primary-light-100-alpha-900\":\"rgba(205, 97, 85, 0.10)\",\"--color-primary-light-200\":\"rgb(215,129,119)\",\"--color-primary-light-200-alpha-100\":\"rgba(215, 129, 119, 0.90)\",\"--color-primary-light-200-alpha-200\":\"rgba(215, 129, 119, 0.80)\",\"--color-primary-light-200-alpha-300\":\"rgba(215, 129, 119, 0.70)\",\"--color-primary-light-200-alpha-400\":\"rgba(215, 129, 119, 0.60)\",\"--color-primary-light-200-alpha-500\":\"rgba(215, 129, 119, 0.50)\",\"--color-primary-light-200-alpha-600\":\"rgba(215, 129, 119, 0.40)\",\"--color-primary-light-200-alpha-700\":\"rgba(215, 129, 119, 0.30)\",\"--color-primary-light-200-alpha-800\":\"rgba(215, 129, 119, 0.20)\",\"--color-primary-light-200-alpha-900\":\"rgba(215, 129, 119, 0.10)\",\"--color-primary-light-300\":\"rgb(223,154,146)\",\"--color-primary-light-300-alpha-100\":\"rgba(223, 154, 146, 0.90)\",\"--color-primary-light-300-alpha-200\":\"rgba(223, 154, 146, 0.80)\",\"--color-primary-light-300-alpha-300\":\"rgba(223, 154, 146, 0.70)\",\"--color-primary-light-300-alpha-400\":\"rgba(223, 154, 146, 0.60)\",\"--color-primary-light-300-alpha-500\":\"rgba(223, 154, 146, 0.50)\",\"--color-primary-light-300-alpha-600\":\"rgba(223, 154, 146, 0.40)\",\"--color-primary-light-300-alpha-700\":\"rgba(223, 154, 146, 0.30)\",\"--color-primary-light-300-alpha-800\":\"rgba(223, 154, 146, 0.20)\",\"--color-primary-light-300-alpha-900\":\"rgba(223, 154, 146, 0.10)\",\"--color-primary-light-400\":\"rgb(229,174,168)\",\"--color-primary-light-400-alpha-100\":\"rgba(229, 174, 168, 0.90)\",\"--color-primary-light-400-alpha-200\":\"rgba(229, 174, 168, 0.80)\",\"--color-primary-light-400-alpha-300\":\"rgba(229, 174, 168, 0.70)\",\"--color-primary-light-400-alpha-400\":\"rgba(229, 174, 168, 0.60)\",\"--color-primary-light-400-alpha-500\":\"rgba(229, 174, 168, 0.50)\",\"--color-primary-light-400-alpha-600\":\"rgba(229, 174, 168, 0.40)\",\"--color-primary-light-400-alpha-700\":\"rgba(229, 174, 168, 0.30)\",\"--color-primary-light-400-alpha-800\":\"rgba(229, 174, 168, 0.20)\",\"--color-primary-light-400-alpha-900\":\"rgba(229, 174, 168, 0.10)\",\"--color-primary-light-500\":\"rgb(234,190,185)\",\"--color-primary-light-500-alpha-100\":\"rgba(234, 190, 185, 0.90)\",\"--color-primary-light-500-alpha-200\":\"rgba(234, 190, 185, 0.80)\",\"--color-primary-light-500-alpha-300\":\"rgba(234, 190, 185, 0.70)\",\"--color-primary-light-500-alpha-400\":\"rgba(234, 190, 185, 0.60)\",\"--color-primary-light-500-alpha-500\":\"rgba(234, 190, 185, 0.50)\",\"--color-primary-light-500-alpha-600\":\"rgba(234, 190, 185, 0.40)\",\"--color-primary-light-500-alpha-700\":\"rgba(234, 190, 185, 0.30)\",\"--color-primary-light-500-alpha-800\":\"rgba(234, 190, 185, 0.20)\",\"--color-primary-light-500-alpha-900\":\"rgba(234, 190, 185, 0.10)\",\"--color-primary-light-600\":\"rgb(238,203,199)\",\"--color-primary-light-600-alpha-100\":\"rgba(238, 203, 199, 0.90)\",\"--color-primary-light-600-alpha-200\":\"rgba(238, 203, 199, 0.80)\",\"--color-primary-light-600-alpha-300\":\"rgba(238, 203, 199, 0.70)\",\"--color-primary-light-600-alpha-400\":\"rgba(238, 203, 199, 0.60)\",\"--color-primary-light-600-alpha-500\":\"rgba(238, 203, 199, 0.50)\",\"--color-primary-light-600-alpha-600\":\"rgba(238, 203, 199, 0.40)\",\"--color-primary-light-600-alpha-700\":\"rgba(238, 203, 199, 0.30)\",\"--color-primary-light-600-alpha-800\":\"rgba(238, 203, 199, 0.20)\",\"--color-primary-light-600-alpha-900\":\"rgba(238, 203, 199, 0.10)\",\"--color-primary-light-700\":\"rgb(241,213,210)\",\"--color-primary-light-700-alpha-100\":\"rgba(241, 213, 210, 0.90)\",\"--color-primary-light-700-alpha-200\":\"rgba(241, 213, 210, 0.80)\",\"--color-primary-light-700-alpha-300\":\"rgba(241, 213, 210, 0.70)\",\"--color-primary-light-700-alpha-400\":\"rgba(241, 213, 210, 0.60)\",\"--color-primary-light-700-alpha-500\":\"rgba(241, 213, 210, 0.50)\",\"--color-primary-light-700-alpha-600\":\"rgba(241, 213, 210, 0.40)\",\"--color-primary-light-700-alpha-700\":\"rgba(241, 213, 210, 0.30)\",\"--color-primary-light-700-alpha-800\":\"rgba(241, 213, 210, 0.20)\",\"--color-primary-light-700-alpha-900\":\"rgba(241, 213, 210, 0.10)\",\"--color-primary-light-800\":\"rgb(244,221,219)\",\"--color-primary-light-800-alpha-100\":\"rgba(244, 221, 219, 0.90)\",\"--color-primary-light-800-alpha-200\":\"rgba(244, 221, 219, 0.80)\",\"--color-primary-light-800-alpha-300\":\"rgba(244, 221, 219, 0.70)\",\"--color-primary-light-800-alpha-400\":\"rgba(244, 221, 219, 0.60)\",\"--color-primary-light-800-alpha-500\":\"rgba(244, 221, 219, 0.50)\",\"--color-primary-light-800-alpha-600\":\"rgba(244, 221, 219, 0.40)\",\"--color-primary-light-800-alpha-700\":\"rgba(244, 221, 219, 0.30)\",\"--color-primary-light-800-alpha-800\":\"rgba(244, 221, 219, 0.20)\",\"--color-primary-light-800-alpha-900\":\"rgba(244, 221, 219, 0.10)\",\"--color-primary-light-900\":\"rgb(246,228,226)\",\"--color-primary-light-900-alpha-100\":\"rgba(246, 228, 226, 0.90)\",\"--color-primary-light-900-alpha-200\":\"rgba(246, 228, 226, 0.80)\",\"--color-primary-light-900-alpha-300\":\"rgba(246, 228, 226, 0.70)\",\"--color-primary-light-900-alpha-400\":\"rgba(246, 228, 226, 0.60)\",\"--color-primary-light-900-alpha-500\":\"rgba(246, 228, 226, 0.50)\",\"--color-primary-light-900-alpha-600\":\"rgba(246, 228, 226, 0.40)\",\"--color-primary-light-900-alpha-700\":\"rgba(246, 228, 226, 0.30)\",\"--color-primary-light-900-alpha-800\":\"rgba(246, 228, 226, 0.20)\",\"--color-primary-light-900-alpha-900\":\"rgba(246, 228, 226, 0.10)\",\"--color-primary-light-1000\":\"rgb(255,255,255)\",\"--color-primary-light-1000-alpha-100\":\"rgba(255, 255, 255, 0.90)\",\"--color-primary-light-1000-alpha-200\":\"rgba(255, 255, 255, 0.80)\",\"--color-primary-light-1000-alpha-300\":\"rgba(255, 255, 255, 0.70)\",\"--color-primary-light-1000-alpha-400\":\"rgba(255, 255, 255, 0.60)\",\"--color-primary-light-1000-alpha-500\":\"rgba(255, 255, 255, 0.50)\",\"--color-primary-light-1000-alpha-600\":\"rgba(255, 255, 255, 0.40)\",\"--color-primary-light-1000-alpha-700\":\"rgba(255, 255, 255, 0.30)\",\"--color-primary-light-1000-alpha-800\":\"rgba(255, 255, 255, 0.20)\",\"--color-primary-light-1000-alpha-900\":\"rgba(255, 255, 255, 0.10)\",\"--color-theme\":\"rgb(192, 57, 43)\",\"--color-1000\":\"rgb(33, 33, 33)\",\"--color-950\":\"rgb(44,44,44)\",\"--color-900\":\"rgb(55,55,55)\",\"--color-850\":\"rgb(66,66,66)\",\"--color-800\":\"rgb(77,77,77)\",\"--color-750\":\"rgb(89,89,89)\",\"--color-700\":\"rgb(100,100,100)\",\"--color-650\":\"rgb(111,111,111)\",\"--color-600\":\"rgb(122,122,122)\",\"--color-550\":\"rgb(133,133,133)\",\"--color-500\":\"rgb(144,144,144)\",\"--color-450\":\"rgb(155,155,155)\",\"--color-400\":\"rgb(166,166,166)\",\"--color-350\":\"rgb(177,177,177)\",\"--color-300\":\"rgb(188,188,188)\",\"--color-250\":\"rgb(200,200,200)\",\"--color-200\":\"rgb(211,211,211)\",\"--color-150\":\"rgb(222,222,222)\",\"--color-100\":\"rgb(233,233,233)\",\"--color-050\":\"rgb(244,244,244)\",\"--color-000\":\"rgb(255,255,255)\"},\"extInfo\":{\"--color-app-background\":\"var(--color-primary-light-900-alpha-900)\",\"--color-main-background\":\"rgba(255, 255, 255, 0.3)\",\"--background-image\":\"url(./theme_images/xnkl.png)\",\"--background-image-position\":\"center\",\"--background-image-size\":\"cover\",\"--background-blur\":\"30px\",\"--color-btn-hide\":\"#3bc2b2\",\"--color-btn-min\":\"#85c43b\",\"--color-btn-close\":\"#fab4a0\",\"--color-badge-primary\":\"#7fb575\",\"--color-badge-secondary\":\"#dfbb6b\",\"--color-badge-tertiary\":\"var(--color-primary-light-100)\"}}}]");
// ../../web-server/src/app/modules/theme/data.ts
var userThemes;
var isValidTheme = (theme) => {
	return !!theme && !!theme.id && !!theme.config && !!theme.config.extInfo && !!theme.config.themeColors;
};
var getAllThemes = () => {
	userThemes ??= getStore(require_nodejs.STORE_NAMES.THEME).get("themes") ?? [];
	return {
		themes: theme_default,
		userThemes,
		dataPath: require_nodejs.joinPath(appState.dataPath, "theme_images")
	};
};
var saveTheme$1 = (theme) => {
	if (!isValidTheme(theme)) throw new Error("Invalid theme");
	const targetTheme = userThemes.find((t) => t.id === theme.id);
	if (targetTheme) Object.assign(targetTheme, theme);
	else userThemes.push(theme);
	getStore(require_nodejs.STORE_NAMES.THEME).set("themes", userThemes);
};
var removeTheme$1 = (id) => {
	const index = userThemes.findIndex((t) => t.id === id);
	if (index < 0) return;
	userThemes.splice(index, 1);
	getStore(require_nodejs.STORE_NAMES.THEME).set("themes", userThemes);
};
var copyTheme = (theme) => {
	return {
		...theme,
		config: {
			...theme.config,
			extInfo: { ...theme.config.extInfo },
			themeColors: { ...theme.config.themeColors }
		}
	};
};
var getTheme = () => {
	const shouldUseDarkColors = appState.shouldUseDarkColors;
	let themeId = appState.appSetting["theme.id"] == "auto" ? shouldUseDarkColors ? appState.appSetting["theme.darkId"] : appState.appSetting["theme.lightId"] : appState.appSetting["theme.id"];
	let theme = theme_default.find((theme) => theme.id == themeId);
	if (!theme) {
		userThemes = getStore(require_nodejs.STORE_NAMES.THEME).get("themes") ?? [];
		theme = userThemes.find((theme) => theme.id == themeId && isValidTheme(theme));
		if (theme) {
			if (theme.config.extInfo["--background-image"] != "none") {
				theme = copyTheme(theme);
				theme.config.extInfo["--background-image"] = require_nodejs.isUrl(theme.config.extInfo["--background-image"]) ? `url(${theme.config.extInfo["--background-image"]})` : `url(file:///${require_nodejs.encodePath(require_nodejs.joinPath(appState.dataPath, "theme_images", theme.config.extInfo["--background-image"]))})`;
			}
		} else {
			themeId = appState.appSetting["theme.id"] == "auto" && shouldUseDarkColors ? "black" : "green";
			theme = theme_default.find((theme) => theme.id == themeId);
		}
	}
	const colors = {
		...theme.config.themeColors,
		...theme.config.extInfo
	};
	return {
		id: themeId,
		name: theme.name,
		isDark: theme.isDark,
		colors
	};
};
// ../../web-server/src/app/modules/theme/index.ts
var initTheme = async () => {
	Object.assign(themeState, getTheme());
	const watchConfigKeys = [
		"theme.id",
		"theme.lightId",
		"theme.darkId"
	];
	appEvent.on("updated_config", (keys) => {
		let requireUpdate = false;
		for (const key of keys) if (watchConfigKeys.includes(key)) {
			requireUpdate = true;
			break;
		}
		if (requireUpdate) {
			const theme = getTheme();
			if (theme.id == themeState.id) return;
			Object.assign(themeState, theme);
			themeEvent.theme_change(themeState);
		}
	});
	appEvent.on("system_theme_change", () => {
		if (appState.appSetting["theme.id"] == "auto") {
			const theme = getTheme();
			if (theme.id == themeState.id) return;
			Object.assign(themeState, theme);
			themeEvent.theme_change(themeState);
		}
	});
};
var getThemeSetting = () => {
	return themeState;
};
var getThemeList = () => {
	return getAllThemes();
};
var saveTheme = (theme) => {
	saveTheme$1(theme);
	themeEvent.theme_list_change(getAllThemes());
};
var removeTheme = (id) => {
	removeTheme$1(id);
	themeEvent.theme_list_change(getAllThemes());
};
// ../../web-server/src/app/renderer/winMain/rendererEvent/theme.ts
var createExposeTheme = () => {
	return {
		async getThemeSetting(event) {
			return getThemeSetting();
		},
		async getThemeList(event) {
			return getThemeList();
		},
		async saveTheme(event, theme) {
			saveTheme(theme);
		},
		async removeTheme(event, id) {
			removeTheme(id);
		}
	};
};
var createServerTheme = () => {
	return {
		async themeChanged(setting) {
			require_index.broadcast((socket) => {
				if (socket.winType != "main" || !socket.isInited) return;
				socket.remoteQueueTheme.themeChanged(setting);
			});
		},
		async themeListChanged(list) {
			require_index.broadcast((socket) => {
				if (socket.winType != "main" || !socket.isInited) return;
				socket.remoteQueueTheme.themeListChanged(list);
			});
		}
	};
};
// ../../web-server/src/app/renderer/winMain/rendererEvent/index.ts
var isInitialized = false;
var init = () => {
	if (isInitialized) return;
	isInitialized = true;
	const exposeObj = {
		...createExposeApp(),
		...createExposePlayer(),
		...createExposeData(),
		...createExposeHotkey(),
		...createExposeList(),
		...createExposeMusic(),
		...createExposeResource(),
		...createExposeDislike(),
		...createExposeTheme(),
		...createExposeExtension(),
		...createExposeSoundEffect(),
		...createExposeSync()
	};
	require_index.socketEvent.on("new_socket", (socket) => {
		if (socket.winType != "main") return;
		const msg2call = require_message2call.createMessage2Call({
			exposeObj,
			timeout: 0,
			isSendErrorStack: false,
			sendMessage(data) {
				socket.sendMessage(data);
			},
			onCallBeforeParams(rawArgs) {
				return [socket, ...rawArgs];
			},
			onError(error, path, groupName) {
				const name = groupName ?? "";
				require_index.appLog.error(`call ${name} ${path.join(".")} error:`, error);
			}
		});
		socket.remote = msg2call.remote;
		socket.remoteQueueTheme = msg2call.createRemoteGroup("theme", {
			queue: true,
			timeout: 0
		});
		socket.remoteQueuePlayer = msg2call.createRemoteGroup("player", {
			queue: true,
			timeout: 0
		});
		socket.remoteQueueList = msg2call.createRemoteGroup("list", {
			queue: true,
			timeout: 0
		});
		socket.remoteQueueDislike = msg2call.createRemoteGroup("dislike", {
			queue: true,
			timeout: 0
		});
		socket.remoteQueueSync = msg2call.createRemoteGroup("sync", {
			queue: true,
			timeout: 0
		});
		socket.remoteQueueExtension = msg2call.createRemoteGroup("extension_q", {
			queue: true,
			timeout: 0
		});
		socket.remoteExtension = msg2call.createRemoteGroup("extension", { timeout: 6e4 });
		socket.onMessage = (message) => {
			msg2call.message(message);
		};
		socket.onClose(() => {
			msg2call.destroy();
		});
	});
};
var rendererIPC = {
	...createServerApp(),
	...createServerPlayer(),
	...createServerHotkey(),
	...createServerList(),
	...createServerDislike(),
	...createServerTheme(),
	...createServerExtension(),
	...createServerSync()
};
// ../../web-server/src/app/modules/extension/clientTools.ts
var getConnectedClients = () => {
	return require_index.getSockets().filter((s) => s.isInited);
};
var cancelError = Symbol(require_nodejs.CANCELED_ERROR_MSG);
var wrapCall = async (promise) => {
	return promise.catch((err) => {
		if (err.message === "canceled") return cancelError;
		throw err;
	});
};
var connectTools = {
	inited: false,
	promise: null,
	promiseFn: [() => {}, () => {}],
	callback: null,
	init() {
		if (this.inited) return;
		this.inited = true;
		appEvent.on("clientConnected", (socket) => {
			if (this.callback) {
				this.promise = this.promise ? Promise.any([this.promise, wrapCall(this.callback(socket))]) : wrapCall(this.callback(socket));
				this.promise.then((result) => {
					if (result === cancelError) this.promiseFn[1](new Error(require_nodejs.CANCELED_ERROR_MSG));
					else this.promiseFn[0](result);
					this.callback = null;
					this.promiseFn = [() => {}, () => {}];
				});
			}
		});
	},
	async run(callback) {
		this.init();
		this.callback = callback;
		return new Promise((resolve, reject) => {
			this.promiseFn = [resolve, reject];
			const connectSockets = getConnectedClients();
			if (connectSockets.length) {
				this.promise = Promise.any(Array.from(connectSockets).map(async (socket) => wrapCall(callback(socket))));
				this.promise.then((result) => {
					if (result === cancelError) reject(new Error(require_nodejs.CANCELED_ERROR_MSG));
					else resolve(result);
					this.callback = null;
					this.promiseFn = [() => {}, () => {}];
				});
			}
		}).finally(() => {
			this.promise = null;
		});
	},
	stop(run, message) {
		if (!this.callback) return;
		this.callback = null;
		this.promiseFn[1](new Error(message ?? "canceled"));
		for (const socket of getConnectedClients()) if (socket.isReady) run(socket);
	}
};
var boxTools = {
	datas: /* @__PURE__ */ new Map(),
	queue: [],
	inited: false,
	currentKey: null,
	currentExtensionId: null,
	init() {
		if (this.inited) return;
		this.inited = true;
		extensionEvent.on("extensionEvent", (event) => {
			if (event.action !== "stoping") return;
			if (this.currentExtensionId === event.data && this.currentKey) {
				this.closeBox(this.currentKey, "Extension is stopping");
				return;
			}
			for (const [key, [extId]] of this.datas.entries()) {
				if (extId !== event.data) continue;
				this.closeBox(key, "Extension is stopping");
			}
		});
	},
	async showBox(key, extId, sync, run) {
		this.init();
		if (this.datas.has(key)) throw new Error(`Duplicated message box key: ${key}`);
		return new Promise((resolve, reject) => {
			this.queue.push(key);
			this.datas.set(key, [
				extId,
				run,
				resolve,
				reject
			]);
			this.next();
		}).finally(() => {
			rendererIPC.closeMessageBox(key);
		});
	},
	closeBox(key, message) {
		if (!this.datas.has(key)) return;
		const [, , reject] = this.datas.get(key);
		if (this.currentKey == key) {
			connectTools.stop((socket) => {}, message);
			rendererIPC.closeMessageBox(key);
		} else {
			reject(new Error(message ?? "canceled"));
			this.datas.delete(key);
			this.queue.splice(this.queue.indexOf(key), 1);
		}
	},
	next() {
		if (this.currentKey) return;
		if (!this.queue.length) return;
		const key = this.queue[0];
		this.currentKey = key;
		const [extId, run, resolve, reject] = this.datas.get(key);
		this.currentExtensionId = extId;
		connectTools.run(run).then(resolve).catch(reject).finally(() => {
			if (this.currentKey != key) return;
			this.queue.splice(this.queue.indexOf(key), 1);
			this.datas.delete(key);
			this.currentKey = null;
			this.currentExtensionId = null;
			this.next();
		});
	}
};
// ../../web-server/src/app/app/config/migrateSetting.ts
var migrateSetting = (setting) => {
	setting = { ...setting };
	setting["extension.ghMirrorHosts"] = global.anylisten.config["extension.ghMirrorHosts"].join("\n");
	if (global.anylisten.config.httpProxy) {
		const [host, port] = global.anylisten.config.httpProxy.split(":");
		setting["network.proxy.enable"] = true;
		setting["network.proxy.host"] = host;
		setting["network.proxy.port"] = port || "80";
	} else {
		setting["network.proxy.enable"] = false;
		setting["network.proxy.host"] = "";
		setting["network.proxy.port"] = "";
	}
	switch (setting.version) {
		case "1.0.0":
			setting.version = "1.0.1";
			if (setting["common.playBarProgressStyle"] == "mini") setting["common.playBarProgressStyle"] = "centerControl";
			if (setting["playDetail.style.fontSize"] == 120) setting["playDetail.style.fontSize"] = 100;
			if (setting["playDetail.style.align"] == "center") setting["playDetail.style.align"] = "left";
			setting["playDetail.isDynamicBackground"] ||= true;
		case "1.0.1":
			setting.version = "1.0.2";
			setting["player.isPlayAwlrc"] ||= true;
			setting["player.isSavePlayTime"] ||= true;
		case "1.0.2":
		case "1.0.3":
			setting.version = "1.0.4";
			if (setting["playDetail.style.fontSize"] == 100 && setting["playDetail.style.fontWeight"] == true && setting["playDetail.isDelayScroll"] == true) {
				setting["playDetail.style.fontSize"] = 80;
				setting["playDetail.style.fontWeight"] = false;
				setting["playDetail.isDelayScroll"] = false;
			}
	}
	return setting;
};
// ../../web-server/src/app/app/data.ts
var primitiveType = [
	"string",
	"boolean",
	"number"
];
var checkPrimitiveType = (val) => val === null || primitiveType.includes(typeof val);
var mergeSetting = (originSetting, targetSetting) => {
	let originSettingCopy = { ...originSetting };
	const updatedSettingKeys = [];
	const updatedSetting = {};
	if (targetSetting) {
		const originSettingKeys = Object.keys(originSettingCopy);
		const targetSettingKeys = Object.keys(targetSetting);
		if (originSettingKeys.length > targetSettingKeys.length) for (const key of targetSettingKeys) {
			const targetValue = targetSetting[key];
			if (!checkPrimitiveType(targetValue) || targetValue == originSettingCopy[key] || originSettingCopy[key] === void 0) continue;
			updatedSettingKeys.push(key);
			updatedSetting[key] = targetValue;
			originSettingCopy[key] = targetValue;
		}
		else for (const key of originSettingKeys) {
			const targetValue = targetSetting[key];
			if (!checkPrimitiveType(targetValue) || targetValue == originSettingCopy[key]) continue;
			updatedSettingKeys.push(key);
			updatedSetting[key] = targetValue;
			originSettingCopy[key] = targetValue;
		}
	}
	return {
		setting: originSettingCopy,
		updatedSettingKeys,
		updatedSetting
	};
};
var saveSetting = (setting, isInit = false) => {
	const storeConfig = getStore(require_nodejs.STORE_NAMES.APP_SETTINGS);
	let originSetting;
	if (isInit) {
		setting &&= migrateSetting(setting);
		originSetting = { ...defaultSetting_default };
	} else originSetting = appState.appSetting;
	const result = mergeSetting(originSetting, setting);
	result.setting.version = defaultSetting_default.version;
	storeConfig.override({
		version: result.setting.version,
		setting: result.setting
	});
	return result;
};
/**
* 初始化设置
*/
var initAppSetting = async () => {
	return saveSetting(getStore(require_nodejs.STORE_NAMES.APP_SETTINGS).get("setting"), true);
};
// ../../web-server/src/app/app/event.ts
var Event$1 = class extends require_Event.Event {
	emitEvent(eventName, ...args) {
		this.emit(eventName, ...args);
	}
	/**
	* 初始化APP
	*/
	inited() {
		this.emitEvent("inited");
	}
	/**
	* 已更新的配置
	* @param keys 已更新配置的key
	* @param setting 已更新配置
	*/
	updated_config(keys, setting) {
		this.emitEvent("updated_config", keys, setting);
	}
	system_theme_change(isDark) {
		this.emitEvent("system_theme_change", isDark);
	}
	locale_change(locale) {
		this.emitEvent("locale_change", locale);
	}
	proxy_changed(host, port) {
		this.emitEvent("proxy_changed", host, port);
	}
	clientConnected(socket) {
		this.emitEvent("clientConnected", socket);
	}
};
var appEvent = new Event$1();
// ../../web-server/src/app/app/index.ts
var initState = () => {
	appState.envParams = { cmdParams: parseEnvParams().cmdParams };
	appState.version.version = require_index.version;
	appState.version.commit = "4ae3bb1de236f27d24ea3f616879caf7876c7179";
	appState.version.commitDate = (/* @__PURE__ */ new Date("2026-11-28T12:43:00+08:00")).getTime();
};
var setUserDataPath = async () => {
	appState.dataPath = `${global.anylisten.dataPath}/app`;
	appState.cacheDataPath = `${global.anylisten.dataPath}/cache`;
	appState.tempDataPath = `${global.anylisten.dataPath}/temp`;
	require_index.checkAndCreateDir(appState.dataPath);
	require_index.checkAndCreateDir(appState.cacheDataPath);
	await require_nodejs.removePath(appState.tempDataPath).catch(() => {});
	require_index.checkAndCreateDir(appState.tempDataPath);
};
var listenerAppEvent = () => {
	const handleProxyChange = () => {
		let host;
		let port;
		if (appState.appSetting["network.proxy.enable"] && appState.appSetting["network.proxy.host"]) {
			host = appState.appSetting["network.proxy.host"];
			port = appState.appSetting["network.proxy.port"] || "80";
		} else if (typeof appState.envParams.cmdParams["proxy-server"] == "string") {
			const [_host, _port] = appState.envParams.cmdParams["proxy-server"].split(":");
			host = _host;
			port = _port || "80";
		} else {
			host = "";
			port = "";
		}
		if (appState.proxy.host == host && appState.proxy.port == port) return;
		appState.proxy.host = host;
		appState.proxy.port = port;
		appEvent.proxy_changed(host, port);
	};
	appEvent.on("updated_config", (keys, setting) => {
		if (keys.includes("common.langId")) appEvent.locale_change(setting["common.langId"] ?? "en-us");
		if (keys.includes("network.proxy.enable") || appState.appSetting["network.proxy.enable"] && keys.some((k) => k.includes("network.proxy."))) handleProxyChange();
	});
	appEvent.on("inited", () => {
		handleProxyChange();
		startCheckUpdateTimeout();
	});
	appEvent.on("proxy_changed", (host, port) => {
		require_preload_helper.setProxyByHost(host, port);
	});
	require_index.socketEvent.on("new_socket_inited", (socket) => {
		setImmediate(() => {
			appEvent.clientConnected(socket);
		});
	});
	update.on("checking_for_update", () => {
		appState.version.status = "checking";
	});
	update.on("update_available", (info) => {
		appState.version.isLatest = false;
		appState.version.status = "idle";
		appState.version.newVersion = info;
	});
	update.on("update_not_available", (info) => {
		appState.version.isLatest = true;
		appState.version.status = "idle";
		appState.version.newVersion = info;
	});
	update.on("error", (err) => {
		console.log(err);
		appState.version.status = "error";
		require_index.appLog.info("Check Update Error:", err);
	});
	update.on("download_progress", (info) => {
		if (appState.version.status != "downloading") appState.version.status = "downloading";
		appState.version.progress = info;
		let logMessage = `Download speed: ${info.bytesPerSecond}`;
		logMessage = `${logMessage} - Downloaded ${info.percent}%`;
		logMessage = `${logMessage} (${info.transferred}/${info.total})`;
		require_index.appLog.info(logMessage);
	});
	update.on("update_downloaded", (info) => {
		appState.version.status = "downloaded";
	});
	update.on("ignore_version", (version) => {
		appState.version.ignoreVersion = version;
	});
};
var initAppEnv = async () => {
	initState();
	await setUserDataPath();
	[appState.machineId, appState.appSetting] = await Promise.all([initDeviceId(appState.dataPath), initAppSetting().then((res) => res.setting)]);
	listenerAppEvent();
	initCommon({
		getSettings: () => appState.appSetting,
		showMessageBox: async (key, options) => {
			return boxTools.showBox(key, "", options.modal === true, async (socket) => {
				return socket.remote.showMessageBox(key, "", options);
			});
		},
		translate: (key, val) => i18n.t(key, val),
		logger: require_index.logger
	});
};
/**
* 更新配置
* @param setting 新设置
*/
var updateSetting = (setting) => {
	const { setting: newSetting, updatedSettingKeys, updatedSetting } = saveSetting(setting);
	appState.appSetting = newSetting;
	if (!updatedSettingKeys.length) return;
	appEvent.updated_config(updatedSettingKeys, updatedSetting);
};
var sendInitedEvent = () => {
	appEvent.inited();
};
var setSystemMode = (shouldUseDarkColors) => {
	if (appState.shouldUseDarkColors == shouldUseDarkColors) return;
	appState.shouldUseDarkColors = shouldUseDarkColors;
	appEvent.system_theme_change(shouldUseDarkColors);
};
// ../../web-server/src/app/modules/resources/index.ts
var initResources = async () => {
	initResources$1(workers.extensionService);
};
// ../../web-server/src/app/modules/index.ts
var initModules = async () => {
	await Promise.all([
		initHotKey(),
		initPlayer(),
		initTheme(),
		initDislikeList(workers.dbService),
		initMusicList(),
		initExtension(),
		initResources(),
		initSync(),
		require_index.initProxyServer(".", `${require_nodejs.API_PREFIX}${require_nodejs.PROXY_SERVER_PATH}`, appState.cacheDataPath),
		initCommand(),
		require_index.initAppLog(appState.dataPath)
	]);
};
// ../../web-server/src/app/renderer/winMain/init.ts
var initWinMain = () => {
	init();
	initUpdate();
	appEvent.on("inited", () => {
		winMainReadyEvent.emit();
	});
	appEvent.on("updated_config", (keys, setting) => {
		rendererIPC.settingChanged(keys, setting);
	});
	themeEvent.on("theme_change", (theme) => {
		rendererIPC.themeChanged(theme);
	});
	themeEvent.on("theme_list_change", (list) => {
		rendererIPC.themeListChanged(list);
	});
	hotKeyEvent.on("config_updated", (config) => {
		rendererIPC.hotKeyConfigUpdated(config);
	});
	hotKeyEvent.on("enable_chenged", (config) => {
		rendererIPC.hotKeyEnabled(config);
	});
	extensionEvent.on("extensionEvent", (event) => {
		rendererIPC.extensionEvent(event);
	});
	playerEvent.on("collectStatus", (status) => {
		rendererIPC.playerAction({
			action: "collectStatus",
			data: status
		});
	});
	require_index.appLogEvent.on("logOutput", (type, log) => {
		rendererIPC.appLog(type, log);
	});
};
// ../../web-server/src/app/renderer/winMain/event.ts
var Event = class extends require_Event.Event {
	emitEvent(eventName, ...args) {
		this.emit(eventName, ...args);
	}
	new_instance(socket) {
		this.emitEvent("new_instance", socket);
	}
};
new Event();
// ../../web-server/src/app/renderer/index.ts
var initRenderers = async () => {
	initWinMain();
};
// ../../web-server/src/app/index.ts
var initApp = async () => {
	await initAppEnv();
	initI18n();
	await startCommonWorkers(appState.dataPath);
	startExtensionServiceWorker();
	await initModules();
	await initRenderers();
	sendInitedEvent();
};
exports.initApp = initApp;
