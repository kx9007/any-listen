const require_rolldown_runtime = require("./rolldown-runtime.js");
let node_fs = require("node:fs");
let node_path = require("node:path");
let node_crypto = require("node:crypto");
let node_os = require("node:os");
let node_timers_promises = require("node:timers/promises");
let node_url = require("node:url");
let node_zlib = require("node:zlib");
node_fs = require_rolldown_runtime.__toESM(node_fs);
node_path = require_rolldown_runtime.__toESM(node_path);
node_crypto = require_rolldown_runtime.__toESM(node_crypto);
node_os = require_rolldown_runtime.__toESM(node_os);
node_timers_promises = require_rolldown_runtime.__toESM(node_timers_promises);
// ../common/constants.ts
var URL_SCHEME_RXP = /^anylisten:\/\//;
var EXTENSION_ENGINE = "1.4.0";
var DB_NAME = "anylisten.data.db";
var SPLIT_CHAR = {
	DISLIKE_NAME: "@",
	DISLIKE_NAME_ALIAS: "#",
	LYRIC_TYPE: "|"
};
var DEFAULT_LANG = "en-us";
var DEVICE_ID_NAME = "deviceid";
var STORE_NAMES = {
	APP_SETTINGS: "config",
	DATA: "data",
	LIST_SCROLL_POSITION: "list_scroll_position",
	SYNC: "sync",
	HOTKEY: "hot_key",
	USER_API: "user_api",
	LRC_RAW: "lyrics",
	LRC_EDITED: "lyrics_edited",
	THEME: "theme",
	SOUND_EFFECT: "sound_effect",
	EXTENSION: "extension",
	PLAY_TIME: "play_time"
};
var LIST_IDS = {
	DEFAULT: "default",
	LOVE: "love",
	LAST_PLAYED: "last_played",
	DOWNLOAD: "download",
	PLAY_LATER: null
};
var DATA_KEYS = {
	searchHistoryList: "searchHistoryList",
	listPrevSelectId: "listPrevSelectId",
	ignoreVersion: "ignoreVersion",
	lastStartInfo: "lastStartInfo"
};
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
var MEDIA_FILE_TYPES = [
	"mp3",
	"flac",
	"ogg",
	"oga",
	"wav",
	"m4a"
];
var MEDIA_FILE_TYPES_LOCAL = [...MEDIA_FILE_TYPES, "strm"];
var PIC_FILE_TYPES = [
	"jpg",
	"jpeg",
	"gif",
	"png",
	"webp"
];
var IPC_CLOSE_CODE = {
	normal: 1e3,
	logout: 4001,
	failed: 4100
};
var IPC_CODE = {
	helloMsg: "Hello~::^-^::~v1~",
	idPrefix: "OjppZDo6-",
	authMsg: "anylisten auth::",
	msgAuthFailed: "Auth failed",
	msgBlockedIp: "Blocked IP",
	msgConnect: "anylisten connect",
	authFailed: "Auth failed",
	missingAuthCode: "Missing auth code",
	getServiceIdFailed: "Get service id failed",
	connectServiceFailed: "Connect service failed",
	abnormalDisconnection: "Abnormal disconnection",
	connecting: "Connecting...",
	unknownServiceAddress: "Unknown service address",
	lowServiceVersion: "Web server version too low, please upgrade server to latest",
	highServiceVersion: "Web server version too high, please upgrade app to latest"
};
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
var API_PREFIX = "/api";
/** singer name sep */
var SINGERS_RXP = /[、&;；/,，|]/;
var PROXY_SERVER_PATH = "/p_static";
var PROXY_URL_PATH = "/p_url";
var PROXY_URL_KEY_COOKIE_NAME = "p_urlkey";
var CANCELED_ERROR_MSG = "canceled";
var CONFIG_FILE_EXT = ".alcfg";
var LOG_NAMES = {
	LOG_DIR: "logs",
	APP: "app.log",
	EXTENSION_SERVICE: "extensionService.log",
	PROXY: "proxyService.log",
	WEBDAV_SYNC: "webdavSync.log"
};
// ../common/common.ts
/**
* 获取两个数之间的随机整数，大于等于min，小于max
* @param {*} min
* @param {*} max
*/
var getRandom = (min, max) => Math.floor(Math.random() * (max - min)) + min;
var units = [
	"B",
	"KiB",
	"MiB",
	"GiB",
	"TiB"
];
var sizeFormate = (size) => {
	if (!size) return "0 B";
	const number = Math.floor(Math.log(size) / Math.log(1024));
	return `${(size / 1024 ** Math.floor(number)).toFixed(2)} ${units[number]}`;
};
/**
* 将字符串、时间戳等格式转成时间对象
* @param date 时间
* @returns 时间对象或空字符串
*/
var toDateObj = (date) => {
	if (!date) return "";
	switch (typeof date) {
		case "string": if (!date.includes("T")) date = date.split(".")[0].replace(/-/g, "/");
		case "number": date = new Date(date);
		case "object": break;
		default: return "";
	}
	return date;
};
var numFix = (n) => n < 10 ? `0${n}` : n.toString();
/**
* 时间格式化
* @param _date 时间
* @param format Y-M-D h:m:s Y年 M月 D日 h时 m分 s秒
*/
var dateFormat = (_date, format = "Y-M-D h:m:s") => {
	const date = toDateObj(_date);
	if (!date) return "";
	return format.replace("Y", date.getFullYear().toString()).replace("M", numFix(date.getMonth() + 1)).replace("D", numFix(date.getDate())).replace("h", numFix(date.getHours())).replace("m", numFix(date.getMinutes())).replace("s", numFix(date.getSeconds()));
};
var formatPlayTime = (time) => {
	const m = Math.trunc(time / 60);
	const s = Math.trunc(time % 60);
	return m == 0 && s == 0 ? "--/--" : `${numFix(m)}:${numFix(s)}`;
};
var isUrl = (path) => /https?:\/\//.test(path);
/**
* 生成节流函数
* @param fn 回调
* @param delay 延迟
* @returns
*/
function throttle(fn, delay = 100) {
	let timer = null;
	let _args;
	return (...args) => {
		_args = args;
		if (timer) return;
		timer = setTimeout(() => {
			timer = null;
			fn(..._args);
		}, delay);
	};
}
/**
* 生成防抖函数
* @param fn 回调
* @param delay 延迟
* @returns
*/
function debounce(fn, delay = 100) {
	let timer = null;
	let _args;
	return (...args) => {
		_args = args;
		if (timer) clearTimeout(timer);
		timer = setTimeout(() => {
			timer = null;
			fn(..._args);
		}, delay);
	};
}
var fileNameRxp = /[\\/:*?#"<>|]/g;
var filterFileName = (name) => name.replace(fileNameRxp, "");
RegExp(/[\\^$.*+?()[\]{}|]/g.source);
var arrPush = (list, newList) => {
	for (let i = 0; i * 1e3 < newList.length; i++) list.push(...newList.slice(i * 1e3, (i + 1) * 1e3));
	return list;
};
var arrUnshift = (list, newList) => {
	for (let i = 0; i * 1e3 < newList.length; i++) list.splice(i * 1e3, 0, ...newList.slice(i * 1e3, (i + 1) * 1e3));
	return list;
};
var arrPushByPosition = (list, newList, position) => {
	for (let i = 0; i * 1e3 < newList.length; i++) list.splice(position + i * 1e3, 0, ...newList.slice(i * 1e3, (i + 1) * 1e3));
	return list;
};
var prep = (t) => t.replace(/[^\d.]+/g, (c) => `.${c.replace(/[\W_]+/, "").toUpperCase().charCodeAt(0) - 65536}.`).replace(/(?:\.0+)*(?:\.-\d+(?:\.\d+)?)\.*$/g, "$1").split(".");
/**
* compare Versions
* @param a old version
* @param b new version
* @returns 1: a > b, 0: a = b, -1: a < b
*/
var compareVersions = (a, b) => {
	const aArr = prep(a);
	const bArr = prep(b);
	const l = Math.max(aArr.length, bArr.length);
	let i = 0;
	let r = i;
	while (!r && i < l) r = ~~aArr[i] - ~~bArr[i++];
	return r < 0 ? -1 : r ? 1 : 0;
};
var generateId = () => {
	return Date.now().toString(36) + Math.random().toString(36).slice(2);
};
// ../common/utils.ts
/**
* 判断字符串是否可能是乱码
* @param str - 输入字符串
* @param options - 可选参数
* @returns
*/
var isLikelyGarbage = (str, options = {}) => {
	const { badThreshold = .2, minPrintableRatio = .8, extendedLatinThreshold = .3, minAsciiLetterRatio = .2, maxConsecutiveExtended = 3 } = options;
	if (!str || str.length === 0) return false;
	let badChars = 0;
	let printableChars = 0;
	let extendedLatinChars = 0;
	let asciiLetters = 0;
	let consecutiveExtended = 0;
	let maxConsec = 0;
	for (const ch of str) {
		const code = ch.charCodeAt(0);
		if (ch === "�") badChars++;
		if (code < 32 && code !== 9 && code !== 10 && code !== 13) badChars++;
		if (code >= 32 && code <= 126 || code >= 160 && code <= 65535) printableChars++;
		if (code >= 160 && code <= 255) {
			extendedLatinChars++;
			consecutiveExtended++;
			maxConsec = Math.max(maxConsec, consecutiveExtended);
		} else consecutiveExtended = 0;
		if (code >= 65 && code <= 90 || code >= 97 && code <= 122) asciiLetters++;
	}
	const badRatio = badChars / str.length;
	const printableRatio = printableChars / str.length;
	const extendedLatinRatio = extendedLatinChars / str.length;
	const asciiLetterRatio = asciiLetters / str.length;
	const suspiciousExtendedLatin = extendedLatinRatio > extendedLatinThreshold && asciiLetterRatio < minAsciiLetterRatio;
	const hasLongConsecutiveExtended = maxConsec >= maxConsecutiveExtended;
	if (badRatio > badThreshold || printableRatio < minPrintableRatio || suspiciousExtendedLatin || hasLongConsecutiveExtended) console.log("isLikelyGarbage", `(${str})`);
	return badRatio > badThreshold || printableRatio < minPrintableRatio || suspiciousExtendedLatin || hasLongConsecutiveExtended;
};
var cloneData = (data) => {
	return data === void 0 ? data : structuredClone(data);
};
[...QUALITYS].reverse();
var logFormat = (log) => {
	return `${dateFormat(log.timestamp)} ${log.type.toUpperCase()} ${log.message}`;
};
var buildMusicCacheId = (musicInfo, quality) => {
	return `${musicInfo.id}_${quality}`;
};
var getFileType = (quality) => {
	switch (quality) {
		case "128k":
		case "192k":
		case "320k": return "mp3";
		case "wav": return "wav";
		case "flac":
		case "flac24bit":
		case "dolby":
		case "master": return "flac";
	}
	return "mp3";
};
var existTimeExp = /\[\d{1,2}:.*\d{1,4}\]/;
/**
* 是否有效的 lyric
* @param lrc
*/
var isValidLyric = (lrc) => typeof lrc == "string" && existTimeExp.test(lrc);
var getLatestVersion = (info, allowPreRelease = false) => {
	var _info$beta;
	const latest = {
		version: info.version,
		desc: info.desc,
		time: info.time
	};
	if (!allowPreRelease || !((_info$beta = info.beta) === null || _info$beta === void 0 ? void 0 : _info$beta.length)) return latest;
	return info.beta[0];
};
/**
* 格式化扩展商店 github 镜像地址
* @param hosts
* @returns
*/
var formatExtensionGHMirrorHosts = (hosts) => {
	return Array.from(new Set(hosts.map((v) => {
		v = v.trim().replace(/\/$/, "");
		if (!v) return "";
		if (v.startsWith("#") || v.includes(" ")) return "";
		if (v.startsWith("http://") || v.startsWith("https://")) return v;
		return "";
	}).filter((v) => v !== "")));
};
/**
* 歌手名称格式化
* @param name 歌手名称，可能包含多个歌手，用 / ; , 等分隔
* @returns
*/
var singerFormat = (name) => {
	if (!name) return "";
	return SINGERS_RXP.test(name) ? name.split(SINGERS_RXP).map((s) => s.trim()).filter((s) => s).join("、") : name || "";
};
var VIRTUAL_PROTOCOL = "al-ps-host:";
var buildVirtualPublicPath = (basePath, name) => {
	return `${basePath.startsWith("/") ? VIRTUAL_PROTOCOL : ""}${basePath}/${name}`;
};
var deduplicationList = (list) => {
	const ids = /* @__PURE__ */ new Set();
	return list.filter((s) => {
		if (ids.has(s.id)) return false;
		ids.add(s.id);
		return true;
	});
};
var buildUserListInfoFull = (info) => {
	return {
		id: info.id,
		name: info.name,
		type: info.type,
		meta: info.meta,
		parentId: info.parentId,
		list: info.list
	};
};
var buildListDataFull = (data) => {
	return {
		defaultList: buildUserListInfoFull(data.defaultList),
		loveList: buildUserListInfoFull(data.loveList),
		userList: data.userList.map((list) => buildUserListInfoFull(list))
	};
};
// ../nodejs/index.ts
var nodeProcess = process;
var joinPath = (...paths) => node_path.default.join(...paths);
var extname = (p) => node_path.default.extname(isUrl(p) ? p.split("?")[0] : p).toLowerCase();
var extnameRaw = (p) => node_path.default.extname(p);
var basename = (p, ext) => node_path.default.basename(p, ext);
var dirname = (p) => node_path.default.dirname(p);
var isAbsolute = (p) => node_path.default.isAbsolute(p);
var randomBytes = (size) => node_crypto.default.randomBytes(size);
var sep = node_path.default.sep;
var encodePath = (path) => (0, node_url.pathToFileURL)(path).href;
/**
* 检查路径是否存在
* @param path 路径
* @param read 只检查读取
*/
var checkPathWithError = async (path, read = false) => node_fs.default.promises.access(path, read ? node_fs.default.constants.R_OK : node_fs.default.constants.R_OK | node_fs.default.constants.W_OK);
/**
* 检查路径是否存在
* @param path 路径
* @param read 只检查读取
*/
var checkPath = async (path, read = false) => checkPathWithError(path, read).then(() => true).catch(() => false);
/**
* 检查文件是否存在
* @param path 文件路径
* @returns
*/
var checkFile = async (path) => node_fs.default.promises.access(path, node_fs.default.constants.F_OK).then(() => true).catch(() => false);
var getFileStats = async (path) => node_fs.default.promises.stat(path).catch(() => null);
var renamePath = async (path, newPath) => node_fs.default.promises.rename(path, newPath).then(() => true).catch(() => false);
/**
* 检查路径并创建目录
* @param path
* @returns
*/
var checkAndCreateDir = async (path) => node_fs.default.promises.access(path, node_fs.default.constants.F_OK | node_fs.default.constants.W_OK).catch(async (err) => {
	if (err.code != "ENOENT") throw err;
	return node_fs.default.promises.mkdir(path, { recursive: true });
});
/**
* 创建文件夹
* @param path
* @returns
*/
var createDir = async (path) => {
	return node_fs.default.promises.mkdir(path, { recursive: true });
};
var removePath = async (path) => node_fs.default.promises.rm(path, { recursive: true }).catch((err) => {
	if (err.code !== "ENOENT") throw err;
});
var removeFile = async (path) => {
	return node_fs.default.promises.unlink(path);
};
var removeFileIgnoreError = async (path) => {
	return node_fs.default.promises.unlink(path).catch(() => {});
};
var readFile = async (path) => node_fs.default.promises.readFile(path);
var writeFile = async (path, content) => node_fs.default.promises.writeFile(path, content);
/**
* 创建 MD5 hash
* @param {*} str
*/
var toMD5 = (str) => node_crypto.default.createHash("md5").update(str).digest("hex");
var toSha1 = (str) => node_crypto.default.createHash("sha1").update(str).digest("hex");
var toSha256 = (str) => node_crypto.default.createHash("sha256").update(str).digest("hex");
var toSha512 = (str) => node_crypto.default.createHash("sha512").update(str).digest("hex");
var fileSha256 = async (filePath) => {
	const hash = node_crypto.default.createHash("sha256");
	const stream = node_fs.default.createReadStream(filePath);
	return new Promise((resolve, reject) => {
		stream.on("data", (chunk) => hash.update(chunk));
		stream.on("end", () => resolve(hash.digest("hex")));
		stream.on("error", (err) => reject(err));
	});
};
var randomUUID = () => node_crypto.default.randomUUID();
var gzipData = async (str) => {
	return new Promise((resolve, reject) => {
		(0, node_zlib.gzip)(str, (err, result) => {
			if (err) {
				reject(err);
				return;
			}
			resolve(result);
		});
	});
};
var gunzipData = async (buf) => {
	return new Promise((resolve, reject) => {
		(0, node_zlib.gunzip)(buf, (err, result) => {
			if (err) {
				reject(err);
				return;
			}
			resolve(result.toString());
		});
	});
};
/**
* 保存配置文件
* @param path 保存路径
* @param data 数据
*/
var saveAnyListenConfigFile = async (path, data) => {
	if (!path.endsWith(".alcfg")) path += CONFIG_FILE_EXT;
	await node_fs.default.promises.writeFile(path, await gzipData(JSON.stringify(data)));
};
/**
* 读取配置文件
* @param path 文件路径
* @returns 数据
*/
var readAnyListenConfigFile = async (path) => {
	let isJSON = path.endsWith(".json");
	let data = await node_fs.default.promises.readFile(path, isJSON ? "utf8" : "binary");
	if (!data) return data;
	if (!isJSON) data = await gunzipData(Buffer.from(data, "binary"));
	return JSON.parse(data);
};
var saveStrToFile = async (path, str) => {
	await new Promise((resolve, reject) => {
		node_fs.default.writeFile(path, str, (err) => {
			if (err) {
				reject(err);
				return;
			}
			resolve();
		});
	});
};
var copyFile = async (sourcePath, distPath) => {
	return node_fs.default.promises.cp(sourcePath, distPath, { recursive: true });
};
var checkAndCreateDirSync = (path) => {
	if (!node_fs.default.existsSync(path)) node_fs.default.mkdirSync(path, { recursive: true });
};
var sleep = node_timers_promises.default.setTimeout;
process.platform;
process.platform;
process.platform;
var getNativeName = () => {
	return `${process.platform}_${process.arch}_v12`;
};
var fullyDecode = (input) => {
	let result = String(input);
	for (let i = 0; i < 10; i++) try {
		const decoded = decodeURIComponent(result);
		if (decoded === result) break;
		result = decoded;
	} catch {
		break;
	}
	return result;
};
var normalizePath = (userInput) => {
	if (typeof userInput !== "string" || !userInput) throw new Error("Invalid input");
	const decoded = fullyDecode(userInput);
	if (decoded.includes("\0")) throw new Error("Null bytes not allowed");
	return node_path.default.normalize(decoded);
};
Object.defineProperty(exports, "API_PREFIX", {
	enumerable: true,
	get: function() {
		return API_PREFIX;
	}
});
Object.defineProperty(exports, "CANCELED_ERROR_MSG", {
	enumerable: true,
	get: function() {
		return CANCELED_ERROR_MSG;
	}
});
Object.defineProperty(exports, "DATA_KEYS", {
	enumerable: true,
	get: function() {
		return DATA_KEYS;
	}
});
Object.defineProperty(exports, "DB_NAME", {
	enumerable: true,
	get: function() {
		return DB_NAME;
	}
});
Object.defineProperty(exports, "DEFAULT_LANG", {
	enumerable: true,
	get: function() {
		return DEFAULT_LANG;
	}
});
Object.defineProperty(exports, "DEVICE_ID_NAME", {
	enumerable: true,
	get: function() {
		return DEVICE_ID_NAME;
	}
});
Object.defineProperty(exports, "EXTENSION", {
	enumerable: true,
	get: function() {
		return EXTENSION;
	}
});
Object.defineProperty(exports, "EXTENSION_ENGINE", {
	enumerable: true,
	get: function() {
		return EXTENSION_ENGINE;
	}
});
Object.defineProperty(exports, "EXTENSION_VM_IPC_FUNC_NAMES", {
	enumerable: true,
	get: function() {
		return EXTENSION_VM_IPC_FUNC_NAMES;
	}
});
Object.defineProperty(exports, "IPC_CLOSE_CODE", {
	enumerable: true,
	get: function() {
		return IPC_CLOSE_CODE;
	}
});
Object.defineProperty(exports, "IPC_CODE", {
	enumerable: true,
	get: function() {
		return IPC_CODE;
	}
});
Object.defineProperty(exports, "LIST_IDS", {
	enumerable: true,
	get: function() {
		return LIST_IDS;
	}
});
Object.defineProperty(exports, "LOG_NAMES", {
	enumerable: true,
	get: function() {
		return LOG_NAMES;
	}
});
Object.defineProperty(exports, "MEDIA_FILE_TYPES", {
	enumerable: true,
	get: function() {
		return MEDIA_FILE_TYPES;
	}
});
Object.defineProperty(exports, "MEDIA_FILE_TYPES_LOCAL", {
	enumerable: true,
	get: function() {
		return MEDIA_FILE_TYPES_LOCAL;
	}
});
Object.defineProperty(exports, "PIC_FILE_TYPES", {
	enumerable: true,
	get: function() {
		return PIC_FILE_TYPES;
	}
});
Object.defineProperty(exports, "PROXY_SERVER_PATH", {
	enumerable: true,
	get: function() {
		return PROXY_SERVER_PATH;
	}
});
Object.defineProperty(exports, "PROXY_URL_KEY_COOKIE_NAME", {
	enumerable: true,
	get: function() {
		return PROXY_URL_KEY_COOKIE_NAME;
	}
});
Object.defineProperty(exports, "PROXY_URL_PATH", {
	enumerable: true,
	get: function() {
		return PROXY_URL_PATH;
	}
});
Object.defineProperty(exports, "SINGERS_RXP", {
	enumerable: true,
	get: function() {
		return SINGERS_RXP;
	}
});
Object.defineProperty(exports, "SPLIT_CHAR", {
	enumerable: true,
	get: function() {
		return SPLIT_CHAR;
	}
});
Object.defineProperty(exports, "STORE_NAMES", {
	enumerable: true,
	get: function() {
		return STORE_NAMES;
	}
});
Object.defineProperty(exports, "URL_SCHEME_RXP", {
	enumerable: true,
	get: function() {
		return URL_SCHEME_RXP;
	}
});
Object.defineProperty(exports, "VIRTUAL_PROTOCOL", {
	enumerable: true,
	get: function() {
		return VIRTUAL_PROTOCOL;
	}
});
Object.defineProperty(exports, "arrPush", {
	enumerable: true,
	get: function() {
		return arrPush;
	}
});
Object.defineProperty(exports, "arrPushByPosition", {
	enumerable: true,
	get: function() {
		return arrPushByPosition;
	}
});
Object.defineProperty(exports, "arrUnshift", {
	enumerable: true,
	get: function() {
		return arrUnshift;
	}
});
Object.defineProperty(exports, "basename", {
	enumerable: true,
	get: function() {
		return basename;
	}
});
Object.defineProperty(exports, "buildListDataFull", {
	enumerable: true,
	get: function() {
		return buildListDataFull;
	}
});
Object.defineProperty(exports, "buildMusicCacheId", {
	enumerable: true,
	get: function() {
		return buildMusicCacheId;
	}
});
Object.defineProperty(exports, "buildVirtualPublicPath", {
	enumerable: true,
	get: function() {
		return buildVirtualPublicPath;
	}
});
Object.defineProperty(exports, "checkAndCreateDir", {
	enumerable: true,
	get: function() {
		return checkAndCreateDir;
	}
});
Object.defineProperty(exports, "checkAndCreateDirSync", {
	enumerable: true,
	get: function() {
		return checkAndCreateDirSync;
	}
});
Object.defineProperty(exports, "checkFile", {
	enumerable: true,
	get: function() {
		return checkFile;
	}
});
Object.defineProperty(exports, "checkPath", {
	enumerable: true,
	get: function() {
		return checkPath;
	}
});
Object.defineProperty(exports, "checkPathWithError", {
	enumerable: true,
	get: function() {
		return checkPathWithError;
	}
});
Object.defineProperty(exports, "cloneData", {
	enumerable: true,
	get: function() {
		return cloneData;
	}
});
Object.defineProperty(exports, "compareVersions", {
	enumerable: true,
	get: function() {
		return compareVersions;
	}
});
Object.defineProperty(exports, "copyFile", {
	enumerable: true,
	get: function() {
		return copyFile;
	}
});
Object.defineProperty(exports, "createDir", {
	enumerable: true,
	get: function() {
		return createDir;
	}
});
Object.defineProperty(exports, "debounce", {
	enumerable: true,
	get: function() {
		return debounce;
	}
});
Object.defineProperty(exports, "deduplicationList", {
	enumerable: true,
	get: function() {
		return deduplicationList;
	}
});
Object.defineProperty(exports, "dirname", {
	enumerable: true,
	get: function() {
		return dirname;
	}
});
Object.defineProperty(exports, "encodePath", {
	enumerable: true,
	get: function() {
		return encodePath;
	}
});
Object.defineProperty(exports, "extname", {
	enumerable: true,
	get: function() {
		return extname;
	}
});
Object.defineProperty(exports, "extnameRaw", {
	enumerable: true,
	get: function() {
		return extnameRaw;
	}
});
Object.defineProperty(exports, "fileSha256", {
	enumerable: true,
	get: function() {
		return fileSha256;
	}
});
Object.defineProperty(exports, "filterFileName", {
	enumerable: true,
	get: function() {
		return filterFileName;
	}
});
Object.defineProperty(exports, "formatExtensionGHMirrorHosts", {
	enumerable: true,
	get: function() {
		return formatExtensionGHMirrorHosts;
	}
});
Object.defineProperty(exports, "formatPlayTime", {
	enumerable: true,
	get: function() {
		return formatPlayTime;
	}
});
Object.defineProperty(exports, "generateId", {
	enumerable: true,
	get: function() {
		return generateId;
	}
});
Object.defineProperty(exports, "getFileStats", {
	enumerable: true,
	get: function() {
		return getFileStats;
	}
});
Object.defineProperty(exports, "getFileType", {
	enumerable: true,
	get: function() {
		return getFileType;
	}
});
Object.defineProperty(exports, "getLatestVersion", {
	enumerable: true,
	get: function() {
		return getLatestVersion;
	}
});
Object.defineProperty(exports, "getNativeName", {
	enumerable: true,
	get: function() {
		return getNativeName;
	}
});
Object.defineProperty(exports, "getRandom", {
	enumerable: true,
	get: function() {
		return getRandom;
	}
});
Object.defineProperty(exports, "isAbsolute", {
	enumerable: true,
	get: function() {
		return isAbsolute;
	}
});
Object.defineProperty(exports, "isLikelyGarbage", {
	enumerable: true,
	get: function() {
		return isLikelyGarbage;
	}
});
Object.defineProperty(exports, "isUrl", {
	enumerable: true,
	get: function() {
		return isUrl;
	}
});
Object.defineProperty(exports, "isValidLyric", {
	enumerable: true,
	get: function() {
		return isValidLyric;
	}
});
Object.defineProperty(exports, "joinPath", {
	enumerable: true,
	get: function() {
		return joinPath;
	}
});
Object.defineProperty(exports, "logFormat", {
	enumerable: true,
	get: function() {
		return logFormat;
	}
});
Object.defineProperty(exports, "nodeProcess", {
	enumerable: true,
	get: function() {
		return nodeProcess;
	}
});
Object.defineProperty(exports, "normalizePath", {
	enumerable: true,
	get: function() {
		return normalizePath;
	}
});
Object.defineProperty(exports, "randomBytes", {
	enumerable: true,
	get: function() {
		return randomBytes;
	}
});
Object.defineProperty(exports, "randomUUID", {
	enumerable: true,
	get: function() {
		return randomUUID;
	}
});
Object.defineProperty(exports, "readAnyListenConfigFile", {
	enumerable: true,
	get: function() {
		return readAnyListenConfigFile;
	}
});
Object.defineProperty(exports, "readFile", {
	enumerable: true,
	get: function() {
		return readFile;
	}
});
Object.defineProperty(exports, "removeFile", {
	enumerable: true,
	get: function() {
		return removeFile;
	}
});
Object.defineProperty(exports, "removeFileIgnoreError", {
	enumerable: true,
	get: function() {
		return removeFileIgnoreError;
	}
});
Object.defineProperty(exports, "removePath", {
	enumerable: true,
	get: function() {
		return removePath;
	}
});
Object.defineProperty(exports, "renamePath", {
	enumerable: true,
	get: function() {
		return renamePath;
	}
});
Object.defineProperty(exports, "saveAnyListenConfigFile", {
	enumerable: true,
	get: function() {
		return saveAnyListenConfigFile;
	}
});
Object.defineProperty(exports, "saveStrToFile", {
	enumerable: true,
	get: function() {
		return saveStrToFile;
	}
});
Object.defineProperty(exports, "sep", {
	enumerable: true,
	get: function() {
		return sep;
	}
});
Object.defineProperty(exports, "singerFormat", {
	enumerable: true,
	get: function() {
		return singerFormat;
	}
});
Object.defineProperty(exports, "sizeFormate", {
	enumerable: true,
	get: function() {
		return sizeFormate;
	}
});
Object.defineProperty(exports, "sleep", {
	enumerable: true,
	get: function() {
		return sleep;
	}
});
Object.defineProperty(exports, "throttle", {
	enumerable: true,
	get: function() {
		return throttle;
	}
});
Object.defineProperty(exports, "toMD5", {
	enumerable: true,
	get: function() {
		return toMD5;
	}
});
Object.defineProperty(exports, "toSha1", {
	enumerable: true,
	get: function() {
		return toSha1;
	}
});
Object.defineProperty(exports, "toSha256", {
	enumerable: true,
	get: function() {
		return toSha256;
	}
});
Object.defineProperty(exports, "toSha512", {
	enumerable: true,
	get: function() {
		return toSha512;
	}
});
Object.defineProperty(exports, "writeFile", {
	enumerable: true,
	get: function() {
		return writeFile;
	}
});
