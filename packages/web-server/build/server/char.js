const require_rolldown_runtime = require("./rolldown-runtime.js");
const require_preload_helper = require("./preload-helper.js");
const require_nodejs = require("./nodejs.js");
// ../nodejs/music-metadata.ts
var bitrateFormat = (formate) => {
	if (formate.lossless) {
		if (formate.bitsPerSample) return `${formate.bitsPerSample}bit`;
	}
	if (formate.bitrate) return `${Math.trunc(formate.bitrate / 1e3)}k`;
	return "";
};
var getMetadataLyric = (metadata) => {
	if (!metadata) return null;
	for (const info of Object.values(metadata.native)) for (const ust of info) switch (ust.id) {
		case "LYRICS": {
			const value = typeof ust.value == "string" ? ust.value : ust.text;
			if (value && value.length > 10) return value;
			break;
		}
		case "USLT": {
			const value = ust.value;
			if (value.text && value.text.length > 10) return value.text;
			break;
		}
	}
	return null;
};
/**
* get artist for wav file
* https://github.com/any-listen/any-listen/issues/132
* @param metadata
* @returns
*/
var getWavFileArtist = (metadata) => {
	var _metadata$common$arti;
	if (!((_metadata$common$arti = metadata.common.artists) === null || _metadata$common$arti === void 0 ? void 0 : _metadata$common$arti.length)) return "";
	if (metadata.common.artists.length > 1) {
		const { exif, ...infos } = metadata.native;
		const artists = [];
		for (const info of Object.values(infos)) for (const ust of info) if (ust.id === "IART") {
			if (typeof ust.value == "string") artists.push(ust.value);
		} else if (ust.id === "TPE1") {
			if (typeof ust.value == "string") artists.push(ust.value);
		}
		if (artists.length) return require_nodejs.singerFormat(artists.join(";"));
	} else if (metadata.common.artist) return require_nodejs.singerFormat(metadata.common.artist);
	return "";
};
var getArtist = (ext, metadata) => {
	var _metadata$common$arti2;
	if (ext === "wav") return getWavFileArtist(metadata);
	return ((_metadata$common$arti2 = metadata.common.artists) === null || _metadata$common$arti2 === void 0 ? void 0 : _metadata$common$arti2.length) ? require_nodejs.singerFormat(metadata.common.artists.join(";")) : "";
};
/**
* 解析音频文件的元数据
*/
var parseBufferMetadata = async (buffer, mimeType, ext) => {
	var _metadata$common$albu;
	const { parseBuffer, selectCover } = await require_preload_helper.__vitePreload(async () => {
		const { parseBuffer, selectCover } = await Promise.resolve().then(() => require("./lib2.js"));
		return {
			parseBuffer,
			selectCover
		};
	}, void 0, {}.url);
	const metadata = await parseBuffer(buffer, mimeType, {
		skipPostHeaders: true,
		duration: false
	});
	let name = (metadata.common.title || "").trim();
	const isLikelyNameGarbage = require_nodejs.isLikelyGarbage(name);
	if (isLikelyNameGarbage) name = "";
	let singer = isLikelyNameGarbage ? "" : getArtist(ext, metadata);
	let albumName = isLikelyNameGarbage ? "" : ((_metadata$common$albu = metadata.common.album) === null || _metadata$common$albu === void 0 ? void 0 : _metadata$common$albu.trim()) ?? "";
	let interval = metadata.format.duration && metadata.format.duration > 2 ? require_nodejs.formatPlayTime(metadata.format.duration) : null;
	return {
		name,
		singer,
		interval,
		albumName,
		bitrateLabel: bitrateFormat(metadata.format),
		year: metadata.common.year ?? 0,
		trackNo: metadata.common.trackNumber,
		discNo: metadata.common.discNumber,
		pic: selectCover(metadata.common.picture) || null,
		lyric: getMetadataLyric(metadata)
	};
};
var parseFileMetadata = async (path) => {
	var _metadata$common$albu2, _await$getFileStats;
	if (!await require_nodejs.checkFile(path)) return null;
	const { parseFile } = await require_preload_helper.__vitePreload(async () => {
		const { parseFile } = await Promise.resolve().then(() => require("./lib2.js"));
		return { parseFile };
	}, void 0, {}.url);
	let metadata;
	try {
		metadata = await parseFile(path, { skipCovers: true });
	} catch (err) {
		console.log(`Error parsing file metadata: ${path}`);
		console.error(err);
		return null;
	}
	let ext = require_nodejs.extname(path);
	let name = (metadata.common.title || "").trim();
	const isLikelyNameGarbage = require_nodejs.isLikelyGarbage(name);
	if (isLikelyNameGarbage) name = "";
	name ||= require_nodejs.basename(path, ext);
	let singer = isLikelyNameGarbage ? "" : getArtist(ext.replace(/^\./, ""), metadata);
	let interval = metadata.format.duration && metadata.format.duration > 2 ? require_nodejs.formatPlayTime(metadata.format.duration) : null;
	let albumName = isLikelyNameGarbage ? "" : ((_metadata$common$albu2 = metadata.common.album) === null || _metadata$common$albu2 === void 0 ? void 0 : _metadata$common$albu2.trim()) ?? "";
	let sizeStr = require_nodejs.sizeFormate(((_await$getFileStats = await require_nodejs.getFileStats(path)) === null || _await$getFileStats === void 0 ? void 0 : _await$getFileStats.size) ?? 0);
	return {
		unparsed: false,
		name,
		singer,
		interval,
		albumName,
		sizeStr,
		ext: ext.replace(/^\./, ""),
		bitrateLabel: bitrateFormat(metadata.format),
		year: metadata.common.year ?? 0,
		trackNo: metadata.common.trackNumber,
		discNo: metadata.common.discNumber
	};
};
var musicExtensions = require_nodejs.MEDIA_FILE_TYPES.map((ext) => `.${ext}`);
var localMusicExtensions = require_nodejs.MEDIA_FILE_TYPES_LOCAL.map((ext) => `.${ext}`);
var isMusicFile = (filePath, isLocal) => {
	return (isLocal ? localMusicExtensions : musicExtensions).includes(require_nodejs.extname(filePath));
};
// ../nodejs/strm.ts
var cache = require_preload_helper.createCache({
	max: 80,
	ttl: 6e4,
	updateAgeOnGet: true
});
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
var getPartialData = async (url, start, end) => {
	console.log(url, start, end);
	const resp = await require_preload_helper.request(url, {
		needBody: true,
		headers: { Range: `bytes=${start || "0"}-${end || ""}` }
	});
	return {
		headers: resp.headers,
		body: await resp.body.bytes(),
		url: resp.history.at(-1) ?? url
	};
};
var getHead = async (url) => {
	return (await require_preload_helper.request(url, { method: "HEAD" })).headers;
};
var requestParseMetadata = async ({ url, mimeType, isMetaOnly = false, needCache = false, data = Buffer.alloc(0), preLength = 0, tagSize, emptyMeta = false }) => {
	if (cache.has(url)) return cache.get(url);
	let nextLength = nextLenMap[preLength];
	if (tagSize) nextLength = tagSize;
	else if (!nextLength || isMetaOnly && emptyMeta && nextLength > MAX_META_LENGTH) return null;
	const resp = await getPartialData(url, preLength, nextLength - 1);
	data = Buffer.concat([data, resp.body]);
	mimeType ||= resp.headers["content-type"] || require_preload_helper.getMimeType(require_nodejs.basename(resp.url));
	const ext = require_nodejs.extname(resp.url).replace(/^\./, "");
	const metaHead = await parseBufferMetadata(data, mimeType, ext).catch((err) => {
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
			const metadata = {
				...metaHead,
				unparsed: false,
				ext,
				sizeStr: require_nodejs.sizeFormate(parseInt(resp.headers["content-length"] || "0", 10) || 0)
			};
			if (needCache) cache.set(url, metadata);
			return metadata;
		}
		emptyMeta = true;
	}
	return requestParseMetadata({
		url,
		mimeType,
		isMetaOnly,
		needCache,
		data,
		preLength: nextLength,
		tagSize,
		emptyMeta
	});
};
var requestParseMetadataPromises = /* @__PURE__ */ new Map();
var handleParseMetadata = async (opts) => {
	if (cache.has(opts.url)) return cache.get(opts.url);
	if (requestParseMetadataPromises.has(opts.url)) return requestParseMetadataPromises.get(opts.url);
	const promise = requestParseMetadata(opts).finally(() => {
		requestParseMetadataPromises.delete(opts.url);
	});
	requestParseMetadataPromises.set(opts.url, promise);
	return promise;
};
var parseMusicMetadata = async (url) => {
	const metaHead = await handleParseMetadata({
		url,
		isMetaOnly: true,
		needCache: true
	});
	if ((metaHead === null || metaHead === void 0 ? void 0 : metaHead.name) || (metaHead === null || metaHead === void 0 ? void 0 : metaHead.singer) || (metaHead === null || metaHead === void 0 ? void 0 : metaHead.albumName)) return metaHead;
	const headers = await getHead(url);
	const fileSize = parseInt(headers["content-length"] || "0", 10);
	if (isNaN(fileSize) || !fileSize) {
		console.error("Get file size error", url, headers);
		return null;
	}
	const resp = await getPartialData(url, fileSize - 32768);
	const mimeType = resp.headers["content-type"] || require_preload_helper.getMimeType(require_nodejs.basename(resp.url));
	const ext = require_nodejs.extname(resp.url).replace(/^\./, "");
	const metaTail = await parseBufferMetadata(Buffer.from(resp.body), mimeType, ext).catch(() => {
		return null;
	});
	if ((metaTail === null || metaTail === void 0 ? void 0 : metaTail.name) || (metaTail === null || metaTail === void 0 ? void 0 : metaTail.singer) || (metaTail === null || metaTail === void 0 ? void 0 : metaTail.albumName)) return {
		...metaTail,
		unparsed: false,
		ext,
		sizeStr: require_nodejs.sizeFormate(fileSize)
	};
	return null;
};
var getFileUrl = async (path) => {
	var _content$split$find;
	const url = (_content$split$find = (await require_nodejs.readFile(path).catch(() => "")).toString().split(/\r?\n/).find((line) => line.trim() !== "")) === null || _content$split$find === void 0 ? void 0 : _content$split$find.trim();
	return url && require_nodejs.isUrl(url) ? url : null;
};
var parseStrmFileMetadata = async (path) => {
	const url = await getFileUrl(path);
	if (!url) return null;
	return parseMusicMetadata(url);
};
var buildStrmFileMetadata = async (path, parseMetadata = true) => {
	if (parseMetadata) {
		const data = await parseStrmFileMetadata(path);
		if (!data) return null;
		const { pic, lyric, ...metadata } = data;
		return metadata;
	}
	const ext = require_nodejs.extname(path);
	return {
		unparsed: true,
		name: require_nodejs.basename(path, ext),
		singer: "",
		interval: null,
		albumName: "",
		sizeStr: "",
		ext: "",
		bitrateLabel: "",
		year: 0,
		trackNo: null,
		discNo: null
	};
};
var getStrmFileUrl = async (path) => {
	if (!path || typeof path !== "string") throw new Error("invalid path");
	return getFileUrl(path);
};
var getStrmFilePic = async (path) => {
	const url = await getFileUrl(path);
	if (!url) return null;
	const metaHead = await handleParseMetadata({
		url,
		isMetaOnly: false,
		needCache: true
	});
	return (metaHead === null || metaHead === void 0 ? void 0 : metaHead.pic) || null;
};
var getStrmFileLyric = async (path) => {
	const url = await getFileUrl(path);
	if (!url) return null;
	const metaHead = await handleParseMetadata({
		url,
		isMetaOnly: false,
		needCache: true
	});
	return (metaHead === null || metaHead === void 0 ? void 0 : metaHead.lyric) || null;
};
// ../nodejs/music.ts
var buildFileMetadata = async (path, parseMetadata = true) => {
	var _await$getFileStats;
	if (path.endsWith(".strm")) return buildStrmFileMetadata(path, parseMetadata);
	if (parseMetadata) return parseFileMetadata(path);
	const ext = require_nodejs.extname(path);
	return {
		unparsed: true,
		name: require_nodejs.basename(path, ext),
		singer: "",
		interval: null,
		albumName: "",
		sizeStr: require_nodejs.sizeFormate(((_await$getFileStats = await require_nodejs.getFileStats(path)) === null || _await$getFileStats === void 0 ? void 0 : _await$getFileStats.size) ?? 0),
		ext: ext.replace(/^\./, ""),
		bitrateLabel: "",
		year: 0,
		trackNo: null,
		discNo: null
	};
};
var prevFileInfo = {
	path: "",
	promise: Promise.resolve(null)
};
var getFileMetadata = async (path) => {
	if (prevFileInfo.path == path) return prevFileInfo.promise;
	prevFileInfo.path = path;
	return prevFileInfo.promise = require_nodejs.checkFile(path).then(async (isExist) => {
		return isExist ? require_preload_helper.__vitePreload(async () => {
			const { parseFile } = await Promise.resolve().then(() => require("./lib2.js"));
			return { parseFile };
		}, void 0, {}.url).then(async ({ parseFile }) => parseFile(path)).catch(() => {
			return null;
		}) : null;
	});
};
var getFilePic = async (path) => {
	if (path.toLowerCase().endsWith(".strm")) return getStrmFilePic(path);
	const metadata = await getFileMetadata(path);
	if (!metadata) return null;
	const { selectCover } = await require_preload_helper.__vitePreload(async () => {
		const { selectCover } = await Promise.resolve().then(() => require("./lib2.js"));
		return { selectCover };
	}, void 0, {}.url);
	return selectCover(metadata.common.picture) || null;
};
var getFileLyric = async (path) => {
	if (path.toLowerCase().endsWith(".strm")) return getStrmFileLyric(path);
	const lyric = getMetadataLyric(await getFileMetadata(path));
	if (lyric && require_nodejs.isLikelyGarbage(lyric)) return null;
	return lyric;
};
// ../nodejs/lrcTool.ts
var parseLyrics = (lrc) => {
	const verifyAwlrc = (lrc) => {
		return /(?:^|\s*)\[\d+:\d+(?:\.\d+)]<\d+,\d+>.+$/m.test(lrc);
	};
	const verifylrc = (lrc) => {
		return /(?:^|\s*)\[\d+:\d+(?:\.\d+)].+$/m.test(lrc);
	};
	const lrcTags = {
		awlrc: {
			name: "awlyric",
			verify: verifyAwlrc
		},
		lrc: {
			name: "lyric",
			verify: verifylrc
		},
		tlrc: {
			name: "tlyric",
			verify: verifylrc
		},
		rlrc: {
			name: "rlyric",
			verify: verifylrc
		}
	};
	const tagRxp = /(?:^|\n\s*)\[awlrc:([^\]]+)]/i;
	const lrcRxp = /^(lrc|awlrc|tlrc|rlrc):([^,]+)$/i;
	const parse = (content) => {
		const lyricInfo = {};
		const lrcs = content.trim().split(",");
		for (const lrc of lrcs) {
			const result = lrcRxp.exec(lrc.trim());
			if (!result) continue;
			const target = lrcTags[result[1].toLowerCase()];
			if (!target) continue;
			const data = Buffer.from(result[2], "base64").toString("utf-8").trim();
			if (target.verify(data)) lyricInfo[target.name] = data;
		}
		return lyricInfo;
	};
	let parsedInfo = {};
	return {
		lyric: lrc.replace(tagRxp, (_, p1) => {
			parsedInfo = parse(p1);
			return "";
		}).trim(),
		...parsedInfo
	};
};
// ../nodejs/char.ts
var decodeString = async (buf) => {
	const { detect } = await require_preload_helper.__vitePreload(async () => {
		const { detect } = await Promise.resolve().then(() => require("./build.js"));
		return { detect };
	}, void 0, {}.url);
	const { confidence, encoding } = detect(buf);
	console.log("string encoding", confidence, encoding);
	if (confidence > .8) {
		const iconv = (await require_preload_helper.__vitePreload(async () => {
			const { default: __vite_default__ } = await Promise.resolve().then(() => require("./lib.js")).then((n) => /* @__PURE__ */ require_rolldown_runtime.__toESM(n.require_lib()));
			return { default: __vite_default__ };
		}, void 0, {}.url)).default;
		if (iconv.encodingExists(encoding)) {
			const str = iconv.decode(Buffer.isBuffer(buf) ? buf : Buffer.from(buf), encoding);
			if (str) return str;
		}
	}
	return null;
};
Object.defineProperty(exports, "buildFileMetadata", {
	enumerable: true,
	get: function() {
		return buildFileMetadata;
	}
});
Object.defineProperty(exports, "decodeString", {
	enumerable: true,
	get: function() {
		return decodeString;
	}
});
Object.defineProperty(exports, "getFileLyric", {
	enumerable: true,
	get: function() {
		return getFileLyric;
	}
});
Object.defineProperty(exports, "getFilePic", {
	enumerable: true,
	get: function() {
		return getFilePic;
	}
});
Object.defineProperty(exports, "getStrmFileUrl", {
	enumerable: true,
	get: function() {
		return getStrmFileUrl;
	}
});
Object.defineProperty(exports, "isMusicFile", {
	enumerable: true,
	get: function() {
		return isMusicFile;
	}
});
Object.defineProperty(exports, "parseBufferMetadata", {
	enumerable: true,
	get: function() {
		return parseBufferMetadata;
	}
});
Object.defineProperty(exports, "parseLyrics", {
	enumerable: true,
	get: function() {
		return parseLyrics;
	}
});
