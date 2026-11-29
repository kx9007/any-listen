const require_rolldown_runtime = require("./rolldown-runtime.js");
const require_src$1 = require("./src.js");
const require_BasicParser = require("./BasicParser.js");
const require_lib = require("./lib2.js");
const require_VorbisStream = require("./VorbisStream.js");
const require_preload_helper = require("./preload-helper.js");
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/ogg/OggCrc.js
var import_src = /* @__PURE__ */ require_rolldown_runtime.__toESM(require_src$1.require_src(), 1);
var polynomial = 79764919;
var table = (() => {
	const result = /* @__PURE__ */ new Uint32Array(256);
	for (let index = 0; index < 256; ++index) {
		let value = index << 24;
		for (let bit = 0; bit < 8; ++bit) value = value << 1 ^ (value & 0x80000000 ? polynomial : 0);
		result[index] = value >>> 0;
	}
	return result;
})();
/** Compute the Ogg CRC-32; an initial value allows checksumming page fragments. */
function crc(data, initialValue = 0) {
	let value = initialValue;
	for (const byte of data) value = (value << 8 ^ table[(value >>> 24 ^ byte) & 255]) >>> 0;
	return value;
}
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/ogg/OggStreamMetadata.js
/** Keep format values local to a logical stream while sharing tags and warnings. */
var OggStreamMetadata = class extends require_lib.MetadataCollector {
	parent;
	constructor(parent) {
		super();
		this.parent = parent;
		this.native = parent.native;
		this.quality = parent.quality;
	}
	setFormat(key, value) {
		super.setFormat(key, value);
		if (key !== "hasAudio" && key !== "hasVideo" || value === true) this.parent.setFormat(key, value);
	}
	registerTagType(tagType) {
		this.parent.registerTagType(tagType);
	}
	addTag(tagType, tagId, value) {
		return this.parent.addTag(tagType, tagId, value);
	}
	addWarning(warning) {
		this.parent.addWarning(warning);
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/ogg/OggToken.js
var PageHeader = {
	len: 27,
	get: (buf, off) => {
		const granulePosition = require_BasicParser.UINT64_LE.get(buf, off + 6);
		return {
			capturePattern: new require_BasicParser.StringType(4, "latin1").get(buf, off),
			version: require_BasicParser.UINT8.get(buf, off + 4),
			headerType: {
				continued: require_lib.getBit(buf, off + 5, 0),
				firstPage: require_lib.getBit(buf, off + 5, 1),
				lastPage: require_lib.getBit(buf, off + 5, 2)
			},
			absoluteGranulePosition: granulePosition === 18446744073709551615n ? -1 : Number(granulePosition),
			streamSerialNumber: require_BasicParser.UINT32_LE.get(buf, off + 14),
			pageSequenceNo: require_BasicParser.UINT32_LE.get(buf, off + 18),
			pageChecksum: require_BasicParser.UINT32_LE.get(buf, off + 22),
			page_segments: require_BasicParser.UINT8.get(buf, off + 26)
		};
	}
};
var SegmentTable = class {
	len;
	constructor(header) {
		this.len = header.page_segments;
	}
	get(buf, off) {
		const lacingValues = Uint8Array.from(buf.subarray(off, off + this.len));
		return {
			totalPageSize: lacingValues.reduce((sum, length) => sum + length, 0),
			lacingValues
		};
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/ogg/opus/Opus.js
var OpusContentError = class extends require_BasicParser.makeUnexpectedFileContentError("Opus") {};
/**
* Opus ID Header parser
* Ref: https://wiki.xiph.org/OggOpus#ID_Header
*/
var IdHeader = class {
	len;
	constructor(len) {
		if (len < 19) throw new OpusContentError("ID-header-page 0 should be at least 19 bytes long");
		this.len = len;
	}
	get(buf, off) {
		return {
			magicSignature: new require_BasicParser.StringType(8, "ascii").get(buf, off + 0),
			version: require_BasicParser.UINT8.get(buf, off + 8),
			channelCount: require_BasicParser.UINT8.get(buf, off + 9),
			preSkip: require_BasicParser.UINT16_LE.get(buf, off + 10),
			inputSampleRate: require_BasicParser.UINT32_LE.get(buf, off + 12),
			outputGain: require_BasicParser.UINT16_LE.get(buf, off + 16),
			channelMapping: require_BasicParser.UINT8.get(buf, off + 18)
		};
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/ogg/opus/OpusStream.js
/**
* Opus parser
* Internet Engineering Task Force (IETF) - RFC 6716
* Used by OggStream
*/
var OpusStream = class extends require_VorbisStream.VorbisStream {
	idHeader = null;
	audioOffset = -1;
	tokenizer;
	constructor(metadata, options, tokenizer) {
		super(metadata, options);
		this.tokenizer = tokenizer;
		this.durationOnLastPage = true;
		this.parsePacketsOnPageEnd = true;
	}
	/**
	* Parse first Opus Ogg page
	* @param {IPageHeader} header
	* @param {Uint8Array} pageData
	*/
	parseFirstPage(_header, pageData) {
		this.metadata.setFormat("codec", "Opus");
		this.metadata.setFormat("lossless", false);
		this.idHeader = new IdHeader(pageData.length).get(pageData, 0);
		if (this.idHeader.magicSignature !== "OpusHead") throw new OpusContentError("Illegal ogg/Opus magic-signature");
		this.metadata.setFormat("sampleRate", this.idHeader.inputSampleRate);
		this.metadata.setFormat("numberOfChannels", this.idHeader.channelCount);
		this.metadata.setAudioOnly();
	}
	async parseFullPage(pageData) {
		switch (new require_BasicParser.StringType(8, "ascii").get(pageData, 0)) {
			case "OpusTags":
				await this.parseUserCommentList(pageData, 8);
				this.audioOffset = this.tokenizer.position;
		}
	}
	calculateDuration(endOfStream, lastPageHeader = this.lastPageHeader) {
		if (lastPageHeader && (endOfStream || lastPageHeader.headerType.lastPage) && this.metadata.format.sampleRate && lastPageHeader.absoluteGranulePosition >= 0) {
			const pos_48bit = lastPageHeader.absoluteGranulePosition - this.idHeader.preSkip;
			this.metadata.setFormat("numberOfSamples", pos_48bit);
			this.metadata.setFormat("duration", pos_48bit / 48e3);
			if (this.audioOffset !== -1 && this.tokenizer.fileInfo.size && this.metadata.format.duration) {
				const dataSize = this.tokenizer.fileInfo.size - this.audioOffset;
				this.metadata.setFormat("bitrate", 8 * dataSize / this.metadata.format.duration);
			}
		}
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/ogg/speex/Speex.js
/**
* Speex Header Packet
* Ref: https://www.speex.org/docs/manual/speex-manual/node8.html#SECTION00830000000000000000
*/
var Header = {
	len: 80,
	get: (buf, off) => {
		return {
			speex: new require_BasicParser.StringType(8, "ascii").get(buf, off + 0),
			version: require_lib.trimRightNull(new require_BasicParser.StringType(20, "ascii").get(buf, off + 8)),
			version_id: require_BasicParser.INT32_LE.get(buf, off + 28),
			header_size: require_BasicParser.INT32_LE.get(buf, off + 32),
			rate: require_BasicParser.INT32_LE.get(buf, off + 36),
			mode: require_BasicParser.INT32_LE.get(buf, off + 40),
			mode_bitstream_version: require_BasicParser.INT32_LE.get(buf, off + 44),
			nb_channels: require_BasicParser.INT32_LE.get(buf, off + 48),
			bitrate: require_BasicParser.INT32_LE.get(buf, off + 52),
			frame_size: require_BasicParser.INT32_LE.get(buf, off + 56),
			vbr: require_BasicParser.INT32_LE.get(buf, off + 60),
			frames_per_packet: require_BasicParser.INT32_LE.get(buf, off + 64),
			extra_headers: require_BasicParser.INT32_LE.get(buf, off + 68),
			reserved1: require_BasicParser.INT32_LE.get(buf, off + 72),
			reserved2: require_BasicParser.INT32_LE.get(buf, off + 76)
		};
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/ogg/speex/SpeexStream.js
var SpeexContentError = class extends require_BasicParser.makeUnexpectedFileContentError("Speex") {};
var debug$2 = (0, import_src.default)("music-metadata:parser:ogg:speex");
/**
* Speex, RFC 5574
* Ref:
* - https://www.speex.org/docs/manual/speex-manual/
* - https://tools.ietf.org/html/rfc5574
*/
var SpeexStream = class extends require_VorbisStream.VorbisStream {
	commentHeaderParsed = false;
	constructor(metadata, options, _tokenizer) {
		super(metadata, options);
	}
	/**
	* Parse first Speex Ogg page
	* @param {IPageHeader} header
	* @param {Uint8Array} pageData
	*/
	parseFirstPage(_header, pageData) {
		debug$2("First Ogg/Speex page");
		if (pageData.length < Header.len) throw new SpeexContentError("Truncated Speex identification header");
		const speexHeader = Header.get(pageData, 0);
		this.metadata.setFormat("codec", `Speex ${speexHeader.version}`);
		this.metadata.setFormat("lossless", false);
		this.metadata.setFormat("numberOfChannels", speexHeader.nb_channels);
		this.metadata.setFormat("sampleRate", speexHeader.rate);
		if (speexHeader.bitrate !== -1) this.metadata.setFormat("bitrate", speexHeader.bitrate);
		this.metadata.setAudioOnly();
	}
	/**
	* The packet following the identification header is the comment header, in
	* Vorbis comment format but without a packet type or magic signature.
	* Ref: https://tools.ietf.org/html/rfc5574#section-3
	*/
	async parseFullPage(pageData) {
		if (this.commentHeaderParsed) return;
		this.commentHeaderParsed = true;
		debug$2("Parse Ogg/Speex comment header");
		await this.parseUserCommentList(pageData, 0);
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/ogg/theora/Theora.js
/**
* 6.2 Identification Header
* Ref: https://theora.org/doc/Theora.pdf: 6.2 Identification Header Decode
*/
var IdentificationHeader = {
	len: 42,
	get: (buf, off) => {
		return {
			id: new require_BasicParser.StringType(7, "ascii").get(buf, off),
			vmaj: require_BasicParser.UINT8.get(buf, off + 7),
			vmin: require_BasicParser.UINT8.get(buf, off + 8),
			vrev: require_BasicParser.UINT8.get(buf, off + 9),
			vmbw: require_BasicParser.UINT16_BE.get(buf, off + 10),
			vmbh: require_BasicParser.UINT16_BE.get(buf, off + 12),
			picw: require_BasicParser.UINT24_BE.get(buf, off + 14),
			pich: require_BasicParser.UINT24_BE.get(buf, off + 17),
			frn: require_BasicParser.UINT32_BE.get(buf, off + 22),
			frd: require_BasicParser.UINT32_BE.get(buf, off + 26),
			nombr: require_BasicParser.UINT24_BE.get(buf, off + 37),
			nqual: require_BasicParser.UINT16_BE.get(buf, off + 40) >> 10,
			keyframeGranuleShift: require_BasicParser.UINT16_BE.get(buf, off + 40) >> 5 & 31
		};
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/ogg/theora/TheoraStream.js
var TheoraContentError = class extends require_BasicParser.makeUnexpectedFileContentError("Theora") {};
var debug$1 = (0, import_src.default)("music-metadata:parser:ogg:theora");
/**
* Ref:
* - https://theora.org/doc/Theora.pdf
*/
var TheoraStream = class {
	metadata;
	durationOnLastPage = true;
	identification;
	lastPageHeader;
	lastGranulePosition;
	constructor(metadata, _options, _tokenizer) {
		this.metadata = metadata;
	}
	/**
	* Vorbis 1 parser
	* @param header Ogg Page Header
	* @param pageData Page data
	*/
	async parsePage(header, pageData) {
		this.lastPageHeader = header;
		if (Number.isSafeInteger(header.absoluteGranulePosition) && header.absoluteGranulePosition >= 0) this.lastGranulePosition = header.absoluteGranulePosition;
		if (header.headerType.firstPage) await this.parseFirstPage(header, pageData);
	}
	calculateDuration(endOfStream) {
		const info = this.identification;
		const granule = this.lastGranulePosition;
		if (!info || !this.lastPageHeader || !(endOfStream || this.lastPageHeader.headerType.lastPage) || granule === void 0 || info.frn <= 0 || info.frd <= 0) return;
		const scale = 2 ** info.keyframeGranuleShift;
		const legacy = info.vmaj * 65536 + info.vmin * 256 + info.vrev < 197121;
		const frames = Math.floor(granule / scale) + granule % scale + Number(legacy);
		if (frames > 0) {
			const duration = frames * info.frd / info.frn;
			this.metadata.format.trackInfo[0].duration = duration;
		}
	}
	/**
	* Parse first Theora Ogg page. the initial identification header packet
	*/
	async parseFirstPage(_header, pageData) {
		debug$1("First Ogg/Theora page");
		this.metadata.setFormat("codec", "Theora");
		if (pageData.length < IdentificationHeader.len) throw new TheoraContentError("Truncated Theora identification header");
		const idHeader = IdentificationHeader.get(pageData, 0);
		this.identification = idHeader;
		this.metadata.setFormat("bitrate", idHeader.nombr);
		this.metadata.setFormat("hasVideo", true);
		this.metadata.addStreamInfo({
			type: require_lib.TrackType.video,
			codecName: "Theora",
			...idHeader.nombr > 0 ? { bitrate: idHeader.nombr } : {},
			video: {
				pixelWidth: idHeader.vmbw * 16,
				pixelHeight: idHeader.vmbh * 16,
				displayWidth: idHeader.picw,
				displayHeight: idHeader.pich,
				...idHeader.frd > 0 && idHeader.frn > 0 ? { frameRate: idHeader.frn / idHeader.frd } : {}
			}
		});
	}
	flush() {
		return Promise.resolve();
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/ogg/OggParser.js
var OggContentError = class extends require_BasicParser.makeUnexpectedFileContentError("Ogg") {};
var debug = (0, import_src.default)("music-metadata:parser:ogg");
var maxPageSize = PageHeader.len + 255 + 65025;
var zeroChecksum = /* @__PURE__ */ new Uint8Array(4);
var OggStream = class {
	metadata;
	streamSerial;
	lastPageHeader;
	payloadBytes = 0;
	closed = false;
	options;
	pageConsumer;
	isSkeleton = false;
	constructor(metadata, streamSerial, options) {
		this.metadata = new OggStreamMetadata(metadata);
		this.streamSerial = streamSerial;
		this.options = options;
	}
	async parsePage(tokenizer, header, segmentTable) {
		debug("serial=%s page#=%s, Ogg.id=%s", header.streamSerialNumber, header.pageSequenceNo, header.capturePattern);
		if (segmentTable) {
			if (await tokenizer.ignore(header.page_segments) !== header.page_segments) throw new require_BasicParser.EndOfStreamError();
		} else segmentTable = await tokenizer.readToken(new SegmentTable(header));
		debug("totalPageSize=%s", segmentTable.totalPageSize);
		if (!header.headerType.firstPage && this.pageConsumer instanceof OpusStream && this.pageConsumer.isMetadataComplete) {
			if (tokenizer.fileInfo.size !== void 0 && segmentTable.totalPageSize > tokenizer.fileInfo.size - tokenizer.position) throw new require_BasicParser.EndOfStreamError();
			if (segmentTable.totalPageSize > 0) {
				if (await tokenizer.ignore(segmentTable.totalPageSize - 1) !== segmentTable.totalPageSize - 1) throw new require_BasicParser.EndOfStreamError();
				await tokenizer.readNumber(require_BasicParser.UINT8);
			}
			this.payloadBytes += segmentTable.totalPageSize;
			this.lastPageHeader = header;
			this.closed ||= header.headerType.lastPage;
			return;
		}
		const pageData = await require_BasicParser.readToken(tokenizer, new require_BasicParser.Uint8ArrayType(segmentTable.totalPageSize), this.options);
		this.payloadBytes += pageData.length;
		this.lastPageHeader = header;
		debug("firstPage=%s, lastPage=%s, continued=%s", header.headerType.firstPage, header.headerType.lastPage, header.headerType.continued);
		if (header.headerType.firstPage) {
			this.metadata.setFormat("container", "Ogg");
			const idData = pageData.subarray(0, 7);
			const asciiId = Array.from(idData).filter((b) => b >= 32 && b <= 126).map((b) => String.fromCharCode(b)).join("");
			switch (asciiId) {
				case "vorbis":
					debug(`Set Ogg stream serial ${header.streamSerialNumber}, codec=Vorbis`);
					this.pageConsumer = new require_VorbisStream.VorbisStream(this.metadata, this.options);
					break;
				case "OpusHea":
					debug("Set page consumer to Ogg/Opus");
					this.pageConsumer = new OpusStream(this.metadata, this.options, tokenizer);
					break;
				case "Speex  ":
					debug("Set page consumer to Ogg/Speex");
					this.pageConsumer = new SpeexStream(this.metadata, this.options, tokenizer);
					break;
				case "fishead":
					this.isSkeleton = true;
					break;
				case "theora":
					debug("Set page consumer to Ogg/Theora");
					this.pageConsumer = new TheoraStream(this.metadata, this.options, tokenizer);
					break;
				case "FLAC": {
					debug("Set page consumer to Ogg/FLAC");
					const { FlacStream } = await require_preload_helper.__vitePreload(async () => {
						const { FlacStream } = await Promise.resolve().then(() => require("./FlacStream.js"));
						return { FlacStream };
					}, void 0, {}.url);
					this.pageConsumer = new FlacStream(this.metadata, this.options, tokenizer);
					break;
				}
				default: throw new OggContentError(`Ogg codec not recognized (id=${asciiId}`);
			}
		}
		if (header.headerType.lastPage) this.closed = true;
		if (this.isSkeleton) return;
		if (this.pageConsumer) await this.pageConsumer.parsePage(header, pageData, segmentTable.lacingValues);
		else throw new Error("pageConsumer should be initialized");
	}
};
/**
* Parser for Ogg logical bitstream framing
*/
var OggParser = class extends require_BasicParser.BasicParser {
	streams = /* @__PURE__ */ new Map();
	/**
	* Parse page
	* @returns {Promise<void>}
	*/
	async parse() {
		this.streams = /* @__PURE__ */ new Map();
		const maxLogicalStreams = require_BasicParser.getMaxMetadataEntries(this.options);
		let endOfStream = false;
		let stoppedEarly = false;
		let tailLookupAttempted = false;
		let opusTailHeader;
		const headerBuffer = require_BasicParser.getMaxMemoryAllocation(this.options) >= PageHeader.len + 255 ? new Uint8Array(PageHeader.len + 255) : void 0;
		try {
			do {
				var _stream$pageConsumer;
				const { header, segmentTable } = await this.readPageHeader(headerBuffer);
				let stream = this.streams.get(header.streamSerialNumber);
				if (!stream) {
					if (this.streams.size >= maxLogicalStreams) throw new OggContentError("Logical stream count exceeds entry limit");
					stream = new OggStream(this.metadata, header.streamSerialNumber, this.options);
					this.streams.set(header.streamSerialNumber, stream);
				}
				const metadataWasComplete = (_stream$pageConsumer = stream.pageConsumer) === null || _stream$pageConsumer === void 0 ? void 0 : _stream$pageConsumer.isMetadataComplete;
				await stream.parsePage(this.tokenizer, header, segmentTable);
				if (this.options.duration && !tailLookupAttempted && this.streams.size === 1 && !stream.closed && stream.pageConsumer instanceof OpusStream && stream.pageConsumer.isMetadataComplete) {
					tailLookupAttempted = true;
					const tail = await this.peekOpusTail(header);
					if (tail) {
						opusTailHeader = tail.header;
						stream.payloadBytes += tail.payloadBytes;
						stream.closed = true;
						stoppedEarly = true;
						break;
					}
				}
				if (header.pageSequenceNo > 12 && !(stream.pageConsumer instanceof OpusStream && metadataWasComplete === false) && [...this.streams.values()].every((stream) => {
					var _stream$pageConsumer2;
					return ((_stream$pageConsumer2 = stream.pageConsumer) === null || _stream$pageConsumer2 === void 0 ? void 0 : _stream$pageConsumer2.isMetadataComplete) !== false;
				}) && !(this.options.duration && [...this.streams.values()].some((stream) => {
					var _stream$pageConsumer3;
					return (_stream$pageConsumer3 = stream.pageConsumer) === null || _stream$pageConsumer3 === void 0 ? void 0 : _stream$pageConsumer3.durationOnLastPage;
				}))) {
					stoppedEarly = true;
					debug("Stop processing Ogg stream");
					break;
				}
			} while (![...this.streams.values()].every((item) => item.closed));
		} catch (err) {
			if (err instanceof require_BasicParser.EndOfStreamError) {
				debug("Reached end-of-stream");
				endOfStream = true;
			} else if (err instanceof OggContentError) this.metadata.addWarning(`Corrupt Ogg content at ${this.tokenizer.position}`);
			else throw err;
		}
		for (const stream of this.streams.values()) {
			if (!stream.closed) {
				var _stream$pageConsumer4;
				if (!stoppedEarly) this.metadata.addWarning(`End-of-stream reached before reaching last page in Ogg stream serial=${stream.streamSerial}`);
				await ((_stream$pageConsumer4 = stream.pageConsumer) === null || _stream$pageConsumer4 === void 0 ? void 0 : _stream$pageConsumer4.flush());
			}
			if (stream.pageConsumer instanceof OpusStream) stream.pageConsumer.calculateDuration(endOfStream, opusTailHeader ?? stream.lastPageHeader);
			else {
				var _stream$pageConsumer5;
				(_stream$pageConsumer5 = stream.pageConsumer) === null || _stream$pageConsumer5 === void 0 || _stream$pageConsumer5.calculateDuration(endOfStream);
			}
			const format = stream.metadata.format;
			if (format.hasAudio) {
				const track = require_lib.createAudioTrackInfo(format);
				track.id = stream.streamSerial;
				if (format.codec === "Opus") {
					delete track.bitrate;
					if (track.duration && track.duration > 0 && stream.closed) track.bitrate = stream.payloadBytes * 8 / track.duration;
				}
				if (format.codec === "Opus" && track.audio) track.audio.outputSamplingFrequency = 48e3;
				this.metadata.addStreamInfo(track);
			} else if (format.hasVideo) {
				const track = format.trackInfo[0] ?? {
					type: require_lib.TrackType.video,
					codecName: format.codec
				};
				track.id = stream.streamSerial;
				if (track.duration && track.duration > 0 && (stream.closed || endOfStream)) track.bitrate = stream.payloadBytes * 8 / track.duration;
				this.metadata.addStreamInfo(track);
			}
		}
		for (const flag of ["hasAudio", "hasVideo"]) {
			const present = [...this.streams.values()].some((stream) => stream.metadata.format[flag] === true);
			if (this.metadata.format[flag] !== present) this.metadata.setFormat(flag, present);
		}
	}
	async readPageHeader(buffer) {
		if (!require_BasicParser.isRandomAccessTokenizer(this.tokenizer)) buffer = void 0;
		const bytesRead = buffer ? await this.tokenizer.peekBuffer(buffer, { mayBeLess: true }) : 0;
		if (buffer && bytesRead < PageHeader.len) throw new require_BasicParser.EndOfStreamError();
		const header = buffer ? PageHeader.get(buffer, 0) : await this.tokenizer.readToken(PageHeader);
		if (buffer) {
			if (await this.tokenizer.ignore(PageHeader.len) !== PageHeader.len) throw new require_BasicParser.EndOfStreamError();
		}
		if (header.capturePattern !== "OggS") throw new OggContentError("Invalid Ogg capture pattern");
		if (!buffer) return { header };
		const table = new SegmentTable(header);
		if (bytesRead < PageHeader.len + table.len) return { header };
		return {
			header,
			segmentTable: table.get(buffer, PageHeader.len)
		};
	}
	/** Peek without committing the cursor, so an invalid tail can fall back to page scanning. */
	async peekOpusTail(currentHeader) {
		const fileSize = this.tokenizer.fileInfo.size;
		const scanSize = maxPageSize;
		if (fileSize === void 0 || fileSize - this.tokenizer.position <= scanSize || scanSize > require_BasicParser.getMaxMemoryAllocation(this.options) || !require_BasicParser.isRandomAccessTokenizer(this.tokenizer)) return;
		const buffer = new Uint8Array(scanSize);
		try {
			if (await this.tokenizer.peekBuffer(buffer, {
				position: fileSize - scanSize,
				mayBeLess: true
			}) !== scanSize) return;
		} catch (error) {
			if (error instanceof require_BasicParser.EndOfStreamError) return;
			throw error;
		}
		for (let offset = buffer.indexOf(79); offset >= 0 && offset <= buffer.length - PageHeader.len; offset = buffer.indexOf(79, offset + 1)) {
			if (buffer[offset + 1] !== 103 || buffer[offset + 2] !== 103 || buffer[offset + 3] !== 83) continue;
			const header = PageHeader.get(buffer, offset);
			const payloadOffset = offset + PageHeader.len + header.page_segments;
			if (payloadOffset > buffer.length) continue;
			let pageEnd = payloadOffset;
			for (let index = offset + PageHeader.len; index < payloadOffset; ++index) pageEnd += buffer[index];
			if (pageEnd !== buffer.length) continue;
			if (header.version !== 0 || (buffer[offset + 5] & -2) !== 4 || header.streamSerialNumber !== currentHeader.streamSerialNumber || header.pageSequenceNo <= currentHeader.pageSequenceNo || !Number.isSafeInteger(header.absoluteGranulePosition) || header.absoluteGranulePosition < Math.max(0, currentHeader.absoluteGranulePosition)) return;
			let checksum = crc(buffer.subarray(offset, offset + 22));
			checksum = crc(zeroChecksum, checksum);
			if (crc(buffer.subarray(offset + 26, pageEnd), checksum) === header.pageChecksum) {
				const scan = await this.scanOpusTail(currentHeader, fileSize - scanSize + offset);
				if (!scan || header.absoluteGranulePosition < scan.granule) return;
				const candidate = buffer.slice(offset, pageEnd);
				try {
					if (await this.tokenizer.peekBuffer(buffer, {
						position: fileSize - scanSize + offset,
						length: candidate.length,
						mayBeLess: true
					}) !== candidate.length || !candidate.every((byte, index) => byte === buffer[index])) return;
				} catch (error) {
					if (error instanceof require_BasicParser.EndOfStreamError) return;
					throw error;
				}
				return {
					header,
					payloadBytes: scan.payloadBytes + pageEnd - payloadOffset
				};
			}
			return;
		}
	}
	/** Validate intervening pages and collect their payload sizes and latest completed granule. */
	async scanOpusTail(currentHeader, tailOffset) {
		const start = this.tokenizer.position;
		let payloadBytes = 0;
		let granule = Math.max(0, currentHeader.absoluteGranulePosition);
		const scanSize = maxPageSize;
		const buffer = new Uint8Array(scanSize);
		let bufferStart = start;
		let bufferLength = 0;
		let scanPosition = start;
		try {
			while (scanPosition < tailOffset) {
				if (scanPosition + PageHeader.len > bufferStart + bufferLength) {
					bufferStart = scanPosition;
					bufferLength = await this.tokenizer.peekBuffer(buffer, {
						position: bufferStart,
						length: Math.min(scanSize, tailOffset - bufferStart),
						mayBeLess: true
					});
					if (bufferLength < PageHeader.len) return;
				}
				let offset = scanPosition - bufferStart;
				if (buffer[offset] !== 79 || buffer[offset + 1] !== 103 || buffer[offset + 2] !== 103 || buffer[offset + 3] !== 83) return;
				let header = PageHeader.get(buffer, offset);
				if (offset + PageHeader.len + header.page_segments > bufferLength) {
					bufferStart = scanPosition;
					bufferLength = await this.tokenizer.peekBuffer(buffer, {
						position: bufferStart,
						length: Math.min(scanSize, tailOffset - bufferStart),
						mayBeLess: true
					});
					if (bufferLength < PageHeader.len) return;
					offset = 0;
					if (buffer[offset] !== 79 || buffer[offset + 1] !== 103 || buffer[offset + 2] !== 103 || buffer[offset + 3] !== 83) return;
					header = PageHeader.get(buffer, offset);
				}
				if (offset + PageHeader.len + header.page_segments > bufferLength) return;
				let payloadLength = 0;
				for (let index = offset + PageHeader.len; index < offset + PageHeader.len + header.page_segments; ++index) payloadLength += buffer[index];
				const pageLength = PageHeader.len + header.page_segments + payloadLength;
				if (scanPosition + pageLength > tailOffset) return;
				if (header.streamSerialNumber !== currentHeader.streamSerialNumber || header.headerType.lastPage || header.headerType.firstPage) return;
				payloadBytes += payloadLength;
				if (header.absoluteGranulePosition >= 0) granule = header.absoluteGranulePosition;
				scanPosition += pageLength;
			}
		} catch {
			return;
		} finally {
			const tokenizer = this.tokenizer;
			if (require_BasicParser.isRandomAccessTokenizer(tokenizer)) tokenizer.setPosition(start);
		}
		return {
			payloadBytes,
			granule
		};
	}
};
exports.OggParser = OggParser;
