const require_rolldown_runtime = require("./rolldown-runtime.js");
const require_src$1 = require("./src.js");
const require_BasicParser = require("./BasicParser.js");
const require_lib = require("./lib2.js");
const require_AbstractID3Parser = require("./AbstractID3Parser.js");
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/mpeg/AdtsFrameHeader.js
var import_src = /* @__PURE__ */ require_rolldown_runtime.__toESM(require_src$1.require_src(), 1);
/**
* ADTS/AAC fixed header. The remaining three bytes contain the rest of the frame length.
* Ref: https://wiki.multimedia.cx/index.php/ADTS
*/
var AdtsFrameHeader = class AdtsFrameHeader {
	static profiles = [
		"AAC Main",
		"AAC LC",
		"AAC SSR",
		"AAC LTP"
	];
	static samplingRates = [
		96e3,
		88200,
		64e3,
		48e3,
		44100,
		32e3,
		24e3,
		22050,
		16e3,
		12e3,
		11025,
		8e3,
		7350,
		null,
		null,
		null
	];
	static channelCounts = [
		void 0,
		1,
		2,
		3,
		4,
		5,
		6,
		8
	];
	container;
	codec = "AAC";
	codecProfile;
	samplingRate;
	numberOfChannels;
	frameLength;
	headerLength;
	static matches(buf) {
		return (buf[1] & 22) === 16;
	}
	constructor(buf) {
		this.headerLength = (buf[1] & 1) === 0 ? 9 : 7;
		this.container = `ADTS/MPEG-${require_lib.isBitSet(buf, 1, 4) ? 2 : 4}`;
		this.codecProfile = AdtsFrameHeader.profiles[require_lib.getBitAllignedNumber(buf, 2, 0, 2)];
		this.samplingRate = AdtsFrameHeader.samplingRates[require_lib.getBitAllignedNumber(buf, 2, 2, 4)];
		this.numberOfChannels = AdtsFrameHeader.channelCounts[require_lib.getBitAllignedNumber(buf, 2, 7, 3)];
		this.frameLength = require_lib.getBitAllignedNumber(buf, 3, 6, 2) << 11;
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/mpeg/MpegFrameHeader.js
var MpegContentError = class extends require_BasicParser.makeUnexpectedFileContentError("MPEG") {};
/**
* MPEG Audio Layer I/II/III frame header.
* Bit layout: AAAAAAAA AAABBCCD EEEEFFGH IIJJKLMM
* Ref: https://www.mp3-tech.org/programmer/frame_header.html
*/
var MpegFrameHeader = class MpegFrameHeader {
	static len = 4;
	static versions = [
		2.5,
		null,
		2,
		1
	];
	static layers = [
		0,
		3,
		2,
		1
	];
	static sideInfoLengths = [[17, 32], [9, 17]];
	static bitrates = {
		1: {
			11: 32,
			12: 32,
			13: 32,
			21: 32,
			22: 8,
			23: 8
		},
		2: {
			11: 64,
			12: 48,
			13: 40,
			21: 48,
			22: 16,
			23: 16
		},
		3: {
			11: 96,
			12: 56,
			13: 48,
			21: 56,
			22: 24,
			23: 24
		},
		4: {
			11: 128,
			12: 64,
			13: 56,
			21: 64,
			22: 32,
			23: 32
		},
		5: {
			11: 160,
			12: 80,
			13: 64,
			21: 80,
			22: 40,
			23: 40
		},
		6: {
			11: 192,
			12: 96,
			13: 80,
			21: 96,
			22: 48,
			23: 48
		},
		7: {
			11: 224,
			12: 112,
			13: 96,
			21: 112,
			22: 56,
			23: 56
		},
		8: {
			11: 256,
			12: 128,
			13: 112,
			21: 128,
			22: 64,
			23: 64
		},
		9: {
			11: 288,
			12: 160,
			13: 128,
			21: 144,
			22: 80,
			23: 80
		},
		10: {
			11: 320,
			12: 192,
			13: 160,
			21: 160,
			22: 96,
			23: 96
		},
		11: {
			11: 352,
			12: 224,
			13: 192,
			21: 176,
			22: 112,
			23: 112
		},
		12: {
			11: 384,
			12: 256,
			13: 224,
			21: 192,
			22: 128,
			23: 128
		},
		13: {
			11: 416,
			12: 320,
			13: 256,
			21: 224,
			22: 144,
			23: 144
		},
		14: {
			11: 448,
			12: 384,
			13: 320,
			21: 256,
			22: 160,
			23: 160
		}
	};
	static samplingRates = {
		1: {
			0: 44100,
			1: 48e3,
			2: 32e3
		},
		2: {
			0: 22050,
			1: 24e3,
			2: 16e3
		},
		2.5: {
			0: 11025,
			1: 12e3,
			2: 8e3
		}
	};
	static samplesInFrameTable = [[
		0,
		384,
		1152,
		1152
	], [
		0,
		384,
		1152,
		576
	]];
	container = "MPEG";
	codec;
	layer;
	isProtectedByCRC;
	bitrate;
	samplingRate;
	numberOfChannels;
	samplesPerFrame;
	frameSize;
	sideInfoLength;
	constructor(buf) {
		var _MpegFrameHeader$bitr;
		const version = MpegFrameHeader.versions[require_lib.getBitAllignedNumber(buf, 1, 3, 2)];
		if (version === null) throw new MpegContentError("Cannot determine bit-rate");
		this.layer = MpegFrameHeader.layers[require_lib.getBitAllignedNumber(buf, 1, 5, 2)];
		this.isProtectedByCRC = !require_lib.isBitSet(buf, 1, 7);
		const bitrateIndex = require_lib.getBitAllignedNumber(buf, 2, 0, 4);
		const samplingRateIndex = require_lib.getBitAllignedNumber(buf, 2, 4, 2);
		const padding = require_lib.isBitSet(buf, 2, 6);
		this.numberOfChannels = require_lib.getBitAllignedNumber(buf, 3, 0, 2) === 3 ? 1 : 2;
		this.codec = `MPEG ${version} Layer ${this.layer}`;
		const bitrate = (_MpegFrameHeader$bitr = MpegFrameHeader.bitrates[bitrateIndex]) === null || _MpegFrameHeader$bitr === void 0 ? void 0 : _MpegFrameHeader$bitr[10 * Math.floor(version) + this.layer];
		if (!bitrate) throw new MpegContentError("Cannot determine bit-rate");
		this.bitrate = bitrate * 1e3;
		const samplingRate = MpegFrameHeader.samplingRates[version][samplingRateIndex];
		if (samplingRate == null) throw new MpegContentError("Cannot determine sampling-rate");
		this.samplingRate = samplingRate;
		this.samplesPerFrame = MpegFrameHeader.samplesInFrameTable[version === 1 ? 0 : 1][this.layer];
		const slotSize = this.layer === 1 ? 4 : 1;
		this.frameSize = Math.floor(this.samplesPerFrame / 8 * this.bitrate / samplingRate + (padding ? slotSize : 0));
		this.sideInfoLength = this.layer !== 3 ? 2 : MpegFrameHeader.sideInfoLengths[version === 1 ? 0 : 1][this.numberOfChannels === 1 ? 0 : 1];
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/common/TokenizerCache.js
/** Random-access sources can fill a larger lookahead; streams must not wait for bytes that may never arrive. */
var randomAccessBufferSize = 16384;
var streamBufferSize = 1024;
/**
* Reuse a bounded lookahead for small sequential reads without advancing the source during peeks.
* Implements ITokenizer so it can be passed to parsers as a drop-in wrapper.
*/
var TokenizerCache = class {
	tokenizer;
	buffer;
	length = 0;
	start = 0;
	validatedTokenLengths = /* @__PURE__ */ new Set();
	constructor(tokenizer) {
		this.tokenizer = tokenizer;
		this.buffer = new Uint8Array(require_BasicParser.isRandomAccessTokenizer(tokenizer) ? randomAccessBufferSize : streamBufferSize);
	}
	get fileInfo() {
		return this.tokenizer.fileInfo;
	}
	get position() {
		return this.tokenizer.position;
	}
	async refresh() {
		this.length = 0;
		this.start = this.tokenizer.position;
		this.length = await this.tokenizer.peekBuffer(this.buffer, { mayBeLess: true });
	}
	cachedOffset(length) {
		const offset = this.tokenizer.position - this.start;
		return Number.isSafeInteger(length) && length >= 0 && offset >= 0 && offset + length <= this.length ? offset : void 0;
	}
	async peekBuffer(buffer, options) {
		const length = (options === null || options === void 0 ? void 0 : options.length) ?? buffer.length;
		const offset = this.cachedOffset(length);
		if (offset === void 0 || (options === null || options === void 0 ? void 0 : options.position) !== void 0 && options.position !== this.tokenizer.position) return this.tokenizer.peekBuffer(buffer, options);
		buffer.set(this.buffer.subarray(offset, offset + length));
		return length;
	}
	async readBuffer(buffer, options) {
		const length = (options === null || options === void 0 ? void 0 : options.length) ?? buffer.length;
		const offset = this.cachedOffset(length);
		const size = this.tokenizer.fileInfo.size;
		if (offset === void 0 || (options === null || options === void 0 ? void 0 : options.position) !== void 0 && options.position !== this.tokenizer.position || size !== void 0 && this.tokenizer.position + length > size) return this.tokenizer.readBuffer(buffer, options);
		buffer.set(this.buffer.subarray(offset, offset + length));
		await this.consume(length);
		return length;
	}
	async peekToken(token, position, _maybeless) {
		const offset = this.tokenOffset(token.len);
		if (offset === void 0 || position != null && position !== this.tokenizer.position) {
			const value = await this.tokenizer.peekToken(token, position);
			this.validatedTokenLengths.add(token.len);
			return value;
		}
		return token.get(this.buffer.slice(offset, offset + token.len), 0);
	}
	async readToken(token, position) {
		const offset = this.tokenOffset(token.len);
		if (offset === void 0 || position !== void 0 && position !== this.tokenizer.position) {
			const value = await this.tokenizer.readToken(token, position);
			this.validatedTokenLengths.add(token.len);
			return value;
		}
		await this.consume(token.len);
		return token.get(this.buffer.slice(offset, offset + token.len), 0);
	}
	peekNumber(token) {
		return this.tokenizer.peekNumber(token);
	}
	readNumber(token) {
		return this.tokenizer.readNumber(token);
	}
	tokenOffset(length) {
		if (!this.validatedTokenLengths.has(length)) return;
		const size = this.tokenizer.fileInfo.size;
		return size !== void 0 && this.tokenizer.position + length > size ? void 0 : this.cachedOffset(length);
	}
	ignore(length) {
		return this.tokenizer.ignore(length);
	}
	setPosition(position) {
		const tokenizer = this.tokenizer;
		if (!require_BasicParser.isRandomAccessTokenizer(tokenizer)) throw new Error("Tokenizer does not support random access");
		tokenizer.setPosition(position);
	}
	supportsRandomAccess() {
		return this.tokenizer.supportsRandomAccess();
	}
	close() {
		return this.tokenizer.close();
	}
	abort() {
		return this.tokenizer.abort();
	}
	async consume(length) {
		if (await this.tokenizer.ignore(length) !== length) throw new require_BasicParser.EndOfStreamError();
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/mpeg/MpegFrameReader.js
/** Reuse sync lookahead for MPEG frame parsing, in addition to the generic tokenizer cache. */
var MpegFrameReader = class extends TokenizerCache {
	syncBuffer() {
		const offset = this.cachedOffset(164);
		if (offset !== void 0 && this.buffer[offset] === 255 && (this.buffer[offset + 1] & 224) === 224) return this.buffer.subarray(offset, this.length);
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/mpeg/ReplayGainDataFormat.js
/**
* Replay Gain Data Format
*
* https://github.com/Borewit/music-metadata/wiki/Replay-Gain-Data-Format
*/
var ReplayGain = {
	len: 2,
	get: (buf, off) => {
		const gain_type = require_lib.getBitAllignedNumber(buf, off, 0, 3);
		const sign = require_lib.getBitAllignedNumber(buf, off, 6, 1);
		const gain_adj = require_lib.getBitAllignedNumber(buf, off, 7, 9) / 10;
		if (gain_type > 0) return {
			type: require_lib.getBitAllignedNumber(buf, off, 0, 3),
			origin: require_lib.getBitAllignedNumber(buf, off, 3, 3),
			adjustment: sign ? -gain_adj : gain_adj
		};
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/mpeg/ExtendedLameHeader.js
/**
* Extended Lame Header
*/
/**
* Info Tag
* @link http://gabriel.mp3-tech.org/mp3infotag.html
* @link https://github.com/quodlibet/mutagen/blob/abd58ee58772224334a18817c3fb31103572f70e/mutagen/mp3/_util.py#L112
*/
var ExtendedLameHeader = {
	len: 27,
	get: (buf, off) => {
		const track_peak = require_BasicParser.UINT32_BE.get(buf, off + 2);
		return {
			revision: require_lib.getBitAllignedNumber(buf, off, 0, 4),
			vbr_method: require_lib.getBitAllignedNumber(buf, off, 4, 4),
			lowpass_filter: 100 * require_BasicParser.UINT8.get(buf, off + 1),
			track_peak: track_peak === 0 ? null : track_peak / 2 ** 23,
			track_gain: ReplayGain.get(buf, 6),
			album_gain: ReplayGain.get(buf, 8),
			music_length: require_BasicParser.UINT32_BE.get(buf, off + 20),
			music_crc: require_BasicParser.UINT8.get(buf, off + 24),
			header_crc: require_BasicParser.UINT16_BE.get(buf, off + 24)
		};
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/mpeg/XingTag.js
/**
* Info Tag: Xing, LAME
*/
var InfoTagHeaderTag = new require_BasicParser.StringType(4, "ascii");
/**
* LAME TAG value
* Did not find any official documentation for this
* Value e.g.: "3.98.4"
*/
var LameEncoderVersion = new require_BasicParser.StringType(6, "ascii");
/**
* Info Tag
* Ref: http://gabriel.mp3-tech.org/mp3infotag.html
*/
var XingHeaderFlags = {
	len: 4,
	get: (buf, off) => {
		return {
			frames: require_lib.isBitSet(buf, off, 31),
			bytes: require_lib.isBitSet(buf, off, 30),
			toc: require_lib.isBitSet(buf, off, 29),
			vbrScale: require_lib.isBitSet(buf, off, 28)
		};
	}
};
async function readXingHeader(tokenizer) {
	const flags = await tokenizer.readToken(XingHeaderFlags);
	const xingInfoTag = {
		numFrames: null,
		streamSize: null,
		vbrScale: null
	};
	if (flags.frames) xingInfoTag.numFrames = await tokenizer.readToken(require_BasicParser.UINT32_BE);
	if (flags.bytes) xingInfoTag.streamSize = await tokenizer.readToken(require_BasicParser.UINT32_BE);
	if (flags.toc) {
		xingInfoTag.toc = /* @__PURE__ */ new Uint8Array(100);
		await tokenizer.readBuffer(xingInfoTag.toc);
	}
	if (flags.vbrScale) xingInfoTag.vbrScale = await tokenizer.readToken(require_BasicParser.UINT32_BE);
	if (await tokenizer.peekToken(new require_BasicParser.StringType(4, "ascii")) === "LAME") {
		await tokenizer.ignore(4);
		xingInfoTag.lame = { version: await tokenizer.readToken(new require_BasicParser.StringType(5, "ascii")) };
		const match = xingInfoTag.lame.version.match(/\d+.\d+/g);
		if (match !== null) {
			const version = match[0].split(".").map((n) => Number.parseInt(n, 10));
			if (version[0] >= 3 && version[1] >= 90) xingInfoTag.lame.extended = await tokenizer.readToken(ExtendedLameHeader);
		}
	}
	return xingInfoTag;
}
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/mpeg/MpegParser.js
var debug = (0, import_src.default)("music-metadata:parser:mpeg");
function getVbrCodecProfile(vbrScale) {
	return `V${Math.floor((100 - vbrScale) / 10)}`;
}
var MpegParser = class extends require_AbstractID3Parser.AbstractID3Parser {
	frameCount = 0;
	syncFrameCount = -1;
	totalDataLength = 0;
	audioFrameHeader;
	firstBitrate;
	constantBitrate = true;
	offset = 0;
	frameSize = 0;
	audioEnd;
	calculateEofDuration = false;
	samplesPerFrame = null;
	frameHeaderBuffer = new Uint8Array(MpegFrameHeader.len);
	frameHeaderTail = this.frameHeaderBuffer.subarray(1);
	adtsHeaderBuffer = /* @__PURE__ */ new Uint8Array(3);
	sideInfoBuffer = /* @__PURE__ */ new Uint8Array(32);
	/**
	* Number of bytes already parsed since beginning of stream / file
	*/
	mpegOffset = null;
	frameReader = new MpegFrameReader(this.tokenizer);
	/**
	* Called after ID3 headers have been parsed
	*/
	async postId3v2Parse() {
		this.metadata.setFormat("lossless", false);
		this.metadata.setAudioOnly();
		if (this.options.duration && require_BasicParser.isRandomAccessTokenizer(this.tokenizer)) this.audioEnd = this.tokenizer.fileInfo.size - (await require_lib.hasID3v1Header(this.tokenizer) ? 128 : 0);
		try {
			let quit = false;
			while (!quit) {
				await this.sync();
				quit = await this.parseFrameHeader();
			}
		} catch (err) {
			if (err instanceof require_BasicParser.EndOfStreamError) {
				debug("End-of-stream");
				if (this.calculateEofDuration) {
					if (this.samplesPerFrame !== null) {
						const numberOfSamples = this.frameCount * this.samplesPerFrame;
						this.metadata.setFormat("numberOfSamples", numberOfSamples);
						if (this.metadata.format.sampleRate) {
							const duration = numberOfSamples / this.metadata.format.sampleRate;
							debug(`Calculate duration at EOF: ${duration} sec.`, duration);
							this.metadata.setFormat("duration", duration);
						}
					}
				}
			} else throw err;
		}
	}
	/**
	* Called after file has been fully parsed, this allows, if present, to exclude the ID3v1.1 header length
	*/
	finalize() {
		const format = this.metadata.format;
		const hasID3v1 = !!this.metadata.native.ID3v1;
		if (this.mpegOffset !== null) {
			if (format.duration && this.tokenizer.fileInfo.size) {
				const mpegSize = this.tokenizer.fileInfo.size - this.mpegOffset - (hasID3v1 ? 128 : 0);
				if (format.codecProfile && format.codecProfile[0] === "V") this.metadata.setFormat("bitrate", mpegSize * 8 / format.duration);
			}
			if (this.tokenizer.fileInfo.size && format.codecProfile === "CBR" && !this.calculateEofDuration) {
				const mpegSize = this.tokenizer.fileInfo.size - this.mpegOffset - (hasID3v1 ? 128 : 0);
				if (this.samplesPerFrame !== null) {
					const numberOfSamples = Math.round(mpegSize / this.frameSize) * this.samplesPerFrame;
					this.metadata.setFormat("numberOfSamples", numberOfSamples);
					if (format.sampleRate && !format.duration) {
						const duration = numberOfSamples / format.sampleRate;
						debug("Calculate CBR duration based on file size: %s", duration);
						this.metadata.setFormat("duration", duration);
					}
				}
			}
		}
	}
	async sync() {
		let gotFirstSync = false;
		while (true) {
			let bo = 0;
			const cached = this.frameReader.syncBuffer();
			if (!cached) await this.frameReader.refresh();
			const buffer = cached ?? this.frameReader.buffer.subarray(0, this.frameReader.length);
			const length = buffer.length;
			const shortPeek = !cached && length < this.frameReader.buffer.length;
			if (length >= 128 && shortPeek) {
				const footer = length - 128;
				const end = this.tokenizer.position + length;
				if ((this.tokenizer.fileInfo.size === void 0 || this.tokenizer.fileInfo.size === end) && buffer[footer] === 84 && buffer[footer + 1] === 65 && buffer[footer + 2] === 71) this.audioEnd = end - 128;
			}
			const audioEndReached = this.audioEnd !== void 0 && this.tokenizer.position >= this.audioEnd;
			const fullMpegScan = this.calculateEofDuration && this.audioFrameHeader !== void 0;
			const id3v1Tail = length >= 3 && buffer[0] === 84 && buffer[1] === 65 && buffer[2] === 71;
			if (length < 2 || audioEndReached || length <= 163 && this.audioFrameHeader !== void 0 && (!fullMpegScan || id3v1Tail)) throw new require_BasicParser.EndOfStreamError();
			while (true) {
				if (gotFirstSync && bo === length) {
					await this.tokenizer.ignore(bo - 1);
					gotFirstSync = false;
					break;
				}
				if (gotFirstSync && (buffer[bo] & 224) === 224) {
					this.frameHeaderBuffer[0] = 255;
					this.frameHeaderBuffer[1] = buffer[bo];
					if (length <= 163 && !AdtsFrameHeader.matches(this.frameHeaderBuffer) && (!fullMpegScan || id3v1Tail)) throw new require_BasicParser.EndOfStreamError();
					await this.tokenizer.ignore(bo);
					debug(`Sync at offset=${this.tokenizer.position - 1}, frameCount=${this.frameCount}`);
					if (this.syncFrameCount === this.frameCount) {
						debug(`Re-synced MPEG stream, frameCount=${this.frameCount}`);
						this.frameCount = 0;
						this.frameSize = 0;
					}
					this.syncFrameCount = this.frameCount;
					return;
				}
				gotFirstSync = false;
				bo = buffer.indexOf(255, bo);
				if (bo === -1) {
					if (shortPeek) throw new require_BasicParser.EndOfStreamError();
					await this.tokenizer.ignore(length);
					break;
				}
				++bo;
				gotFirstSync = true;
			}
		}
	}
	/**
	* Read the shared four-byte prefix, then dispatch to ADTS or MPEG audio.
	* @return {Promise<boolean>} true if parser should quit
	*/
	async parseFrameHeader() {
		if (this.frameCount === 0) this.mpegOffset = this.tokenizer.position - 1;
		await this.frameReader.peekBuffer(this.frameHeaderTail);
		let header;
		try {
			header = AdtsFrameHeader.matches(this.frameHeaderBuffer) ? new AdtsFrameHeader(this.frameHeaderBuffer) : new MpegFrameHeader(this.frameHeaderBuffer);
		} catch (err) {
			await this.tokenizer.ignore(1);
			if (err instanceof Error) {
				this.metadata.addWarning(`Parse error: ${err.message}`);
				return false;
			}
			throw err;
		}
		if (header instanceof MpegFrameHeader && this.options.duration && this.audioEnd !== void 0 && this.tokenizer.position - 1 + header.frameSize > this.audioEnd) throw new require_BasicParser.EndOfStreamError();
		await this.tokenizer.ignore(3);
		if (header instanceof AdtsFrameHeader) {
			this.metadata.setFormat("container", header.container);
			this.metadata.setFormat("codec", header.codec);
			this.metadata.setFormat("lossless", false);
			return this.parseAdts(header);
		}
		this.metadata.setFormat("container", header.container);
		this.metadata.setFormat("codec", header.codec);
		this.metadata.setFormat("lossless", false);
		this.frameCount++;
		try {
			return await this.parseMpegFrame(header);
		} catch (error) {
			if (error instanceof require_BasicParser.EndOfStreamError) --this.frameCount;
			throw error;
		}
	}
	/**
	* @return {Promise<boolean>} true if parser should quit
	*/
	async parseMpegFrame(header) {
		if (this.frameCount < 2e5) debug("offset=%s MP%s bitrate=%s sample-rate=%s", this.tokenizer.position - 4, header.layer, header.bitrate, header.samplingRate);
		this.frameSize = header.frameSize;
		this.audioFrameHeader = header;
		if (this.frameCount === 1) {
			this.offset = MpegFrameHeader.len;
			await this.readVbriHeader(header);
			await this.skipSideInformation();
			this.applyMpegFormat(header);
			return false;
		}
		if (this.frameCount === 4) {
			this.samplesPerFrame = header.samplesPerFrame;
			if (this.metadata.format.duration) {
				this.applyMpegFormat(header);
				return true;
			}
			if (!this.options.duration) this.applyMpegFormat(header);
			if (this.constantBitrate) {
				this.samplesPerFrame = header.samplesPerFrame;
				this.metadata.setFormat("codecProfile", "CBR");
			}
			if (!this.options.duration) return true;
		}
		if (this.options.duration && this.frameCount === 4) {
			this.samplesPerFrame = header.samplesPerFrame;
			this.calculateEofDuration = true;
		}
		this.offset = MpegFrameHeader.len;
		if (header.isProtectedByCRC) {
			await this.tokenizer.ignore(2);
			this.offset += 2;
		}
		await this.skipSideInformation();
		this.applyMpegFormat(header);
		if (this.calculateEofDuration && !this.constantBitrate && this.metadata.format.codecProfile === "CBR") this.metadata.setFormat("codecProfile", "VBR");
		return false;
	}
	async readVbriHeader(header) {
		if (header.layer !== 3 || header.frameSize < 62) return;
		const buffer = /* @__PURE__ */ new Uint8Array(58);
		if (await this.frameReader.peekBuffer(buffer, { mayBeLess: true }) < buffer.length) return;
		const view = new DataView(buffer.buffer);
		if (view.getUint32(32) !== 0x56425249 || view.getUint16(36) !== 1) return;
		const bytes = view.getUint32(42);
		const frames = view.getUint32(46);
		if (bytes < header.frameSize || frames === 0) return;
		const samples = frames * header.samplesPerFrame;
		this.metadata.setFormat("numberOfSamples", samples);
		this.metadata.setFormat("duration", samples / header.samplingRate);
		this.metadata.setFormat("codecProfile", "VBR");
	}
	applyMpegFormat(header) {
		this.metadata.setFormat("container", header.container);
		this.metadata.setFormat("codec", header.codec);
		this.metadata.setFormat("lossless", false);
		this.metadata.setFormat("sampleRate", header.samplingRate);
		this.metadata.setFormat("numberOfChannels", header.numberOfChannels);
		this.metadata.setFormat("bitrate", header.bitrate);
		this.firstBitrate ??= header.bitrate;
		this.constantBitrate &&= header.bitrate === this.firstBitrate;
	}
	async parseAdts(header) {
		await this.frameReader.readBuffer(this.adtsHeaderBuffer);
		const frameLength = header.frameLength + require_lib.getBitAllignedNumber(this.adtsHeaderBuffer, 0, 0, 11);
		if (frameLength <= header.headerLength) throw new MpegContentError(`Invalid ADTS frame length: ${frameLength}`);
		const remaining = frameLength - 7;
		if (require_BasicParser.isRandomAccessTokenizer(this.tokenizer)) {
			if (await this.tokenizer.readBuffer(this.adtsHeaderBuffer, {
				position: this.tokenizer.position + remaining - 1,
				length: 1
			}) !== 1) throw new require_BasicParser.EndOfStreamError();
		} else if (await this.tokenizer.ignore(remaining) !== remaining) throw new require_BasicParser.EndOfStreamError();
		this.metadata.setFormat("sampleRate", header.samplingRate ?? void 0);
		this.frameCount++;
		this.totalDataLength += frameLength;
		this.samplesPerFrame = 1024;
		this.calculateEofDuration = this.options.duration ?? false;
		if (header.samplingRate !== null) {
			const framesPerSec = header.samplingRate / this.samplesPerFrame;
			const bitrate = 8 * (this.totalDataLength / this.frameCount) * framesPerSec + .5;
			this.metadata.setFormat("bitrate", bitrate);
			debug(`frame-count=${this.frameCount}, size=${frameLength} bytes, bit-rate=${bitrate}`);
		}
		if (this.frameCount === 1) {
			this.metadata.setFormat("codecProfile", header.codecProfile);
			if (header.numberOfChannels) this.metadata.setFormat("numberOfChannels", header.numberOfChannels);
		}
		return this.frameCount === 3 && !this.options.duration;
	}
	async skipSideInformation() {
		if (this.audioFrameHeader) {
			const sideInfoLength = this.audioFrameHeader.sideInfoLength;
			await this.frameReader.readBuffer(this.sideInfoBuffer, { length: sideInfoLength });
			this.offset += sideInfoLength;
			await this.readXtraInfoHeader();
		}
	}
	async readXtraInfoHeader() {
		const headerTag = await this.frameReader.readToken(InfoTagHeaderTag);
		this.offset += InfoTagHeaderTag.len;
		switch (headerTag) {
			case "Info":
				this.metadata.setFormat("codecProfile", "CBR");
				return this.readXingInfoHeader();
			case "Xing": {
				const infoTag = await this.readXingInfoHeader();
				if (infoTag.vbrScale !== null) {
					const codecProfile = getVbrCodecProfile(infoTag.vbrScale);
					this.metadata.setFormat("codecProfile", codecProfile);
				}
				return null;
			}
			case "Xtra": break;
			case "LAME": {
				const version = await this.frameReader.readToken(LameEncoderVersion);
				if (this.frameSize >= this.offset + LameEncoderVersion.len) {
					this.offset += LameEncoderVersion.len;
					this.metadata.setFormat("tool", `LAME ${version}`);
					await this.skipFrameData(this.frameSize - this.offset);
					return null;
				}
				this.metadata.addWarning("Corrupt LAME header");
				break;
			}
		}
		const frameDataLeft = this.frameSize - this.offset;
		if (frameDataLeft < 0) this.metadata.addWarning(`Frame ${this.frameCount}corrupt: negative frameDataLeft`);
		else await this.skipFrameData(frameDataLeft);
		return null;
	}
	/**
	* Ref: http://gabriel.mp3-tech.org/mp3infotag.html
	*/
	async readXingInfoHeader() {
		const offset = this.tokenizer.position;
		const infoTag = await readXingHeader(this.frameReader);
		this.offset += this.tokenizer.position - offset;
		if (infoTag.lame) {
			this.metadata.setFormat("tool", `LAME ${require_lib.stripNulls(infoTag.lame.version)}`);
			if (infoTag.lame.extended) {
				this.metadata.setFormat("trackPeakLevel", infoTag.lame.extended.track_peak ?? void 0);
				if (infoTag.lame.extended.track_gain) this.metadata.setFormat("trackGain", infoTag.lame.extended.track_gain.adjustment);
				if (infoTag.lame.extended.album_gain) this.metadata.setFormat("albumGain", infoTag.lame.extended.album_gain.adjustment);
				this.metadata.setFormat("duration", infoTag.lame.extended.music_length / 1e3);
			}
		}
		if (infoTag.streamSize && this.audioFrameHeader && infoTag.numFrames !== null) {
			const duration = infoTag.numFrames * this.audioFrameHeader.samplesPerFrame / this.audioFrameHeader.samplingRate;
			this.metadata.setFormat("duration", duration);
			debug("Get duration from Xing header: %s", this.metadata.format.duration);
		}
		const frameDataLeft = this.frameSize - this.offset;
		if (frameDataLeft < 0) this.metadata.addWarning(`Frame ${this.frameCount} corrupt: negative frameDataLeft`);
		else await this.skipFrameData(frameDataLeft);
		return infoTag;
	}
	async skipFrameData(frameDataLeft) {
		if (frameDataLeft < 0) throw new MpegContentError("frame-data-left cannot be negative");
		if (frameDataLeft > 0 && this.calculateEofDuration && require_BasicParser.isRandomAccessTokenizer(this.tokenizer)) {
			if (await this.tokenizer.readBuffer(this.sideInfoBuffer, {
				position: this.tokenizer.position + frameDataLeft - 1,
				length: 1
			}) !== 1) throw new require_BasicParser.EndOfStreamError();
		} else if (await this.tokenizer.ignore(frameDataLeft) !== frameDataLeft) throw new require_BasicParser.EndOfStreamError();
	}
};
exports.MpegParser = MpegParser;
