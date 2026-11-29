const require_rolldown_runtime = require("./rolldown-runtime.js");
const require_src$1 = require("./src.js");
const require_BasicParser = require("./BasicParser.js");
const require_id3v2 = require("./id3v2.js");
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/common/Base64.js
var import_src = /* @__PURE__ */ require_rolldown_runtime.__toESM(require_src$1.require_src(), 1);
/**
* Decode a base64 string into a Uint8Array.
*
* Uses native byte decoding in Node.js, with `atob` as the browser fallback.
* Malformed input follows the native decoder's behavior; no recovery is attempted.
*/
function decodeBase64(value) {
	if (typeof Buffer !== "undefined") {
		const decoded = Buffer.from(value, "base64");
		return new Uint8Array(decoded.buffer, decoded.byteOffset, decoded.byteLength);
	}
	const binary = atob(value.replace(/\s/g, ""));
	const result = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) result[i] = binary.charCodeAt(i);
	return result;
}
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/tokens/flac.js
/**
* FLAC supports up to 128 kinds of metadata blocks; currently the following are defined:
* Ref: https://xiph.org/flac/format.html#metadata_block
*/
var BlockType = {
	STREAMINFO: 0,
	PADDING: 1,
	APPLICATION: 2,
	SEEKTABLE: 3,
	VORBIS_COMMENT: 4,
	CUESHEET: 5,
	PICTURE: 6
};
function ensureAvailable(buffer, offset, length, createError) {
	if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(length) || offset < 0 || length < 0 || offset + length > buffer.length) throw createError(`Cannot read ${length} byte(s) at offset ${offset} from a ${buffer.length}-byte buffer`);
}
var MAX_BLOCK_LENGTH = 0xffffff;
/**
* FLAC METADATA_BLOCK_HEADER.
* Ref: https://xiph.org/flac/format.html#metadata_block
*/
var BlockHeader = {
	len: 4,
	get(buffer, offset) {
		ensureAvailable(buffer, offset, BlockHeader.len, (message) => new RangeError(message));
		return {
			lastBlock: (buffer[offset] & 128) !== 0,
			type: buffer[offset] & 127,
			length: require_BasicParser.UINT24_BE.get(buffer, offset + 1)
		};
	},
	put(buffer, offset, value) {
		ensureAvailable(buffer, offset, BlockHeader.len, (message) => new RangeError(message));
		if (!Number.isSafeInteger(value.length) || value.length < 0 || value.length > MAX_BLOCK_LENGTH) throw new RangeError(`FLAC metadata block length must be between 0 and ${MAX_BLOCK_LENGTH}, got ${value.length}`);
		if (!Number.isSafeInteger(value.type) || value.type < 0 || value.type > 126) throw new RangeError(`FLAC metadata block type must be between 0 and 126, got ${value.type}`);
		buffer[offset] = (value.lastBlock ? 128 : 0) | value.type;
		return require_BasicParser.UINT24_BE.put(buffer, offset + 1, value.length);
	}
};
/**
* Decode a FLAC PICTURE block body.
*
* The decoder validates every length before reading, so a forged length cannot
* make it read outside the supplied buffer. It does not impose a policy limit
* on the picture data itself; callers should bound the block before calling it.
*/
function decodePicture(buffer, offset = 0, options = {}) {
	const createError = options.createError ?? ((message) => new RangeError(message));
	ensureAvailable(buffer, offset, 32, createError);
	let cursor = offset;
	const typeId = require_BasicParser.UINT32_BE.get(buffer, cursor);
	cursor += 4;
	const formatLength = require_BasicParser.UINT32_BE.get(buffer, cursor);
	cursor += 4;
	ensureAvailable(buffer, cursor, formatLength, createError);
	const format = require_BasicParser.textDecode(buffer.subarray(cursor, cursor + formatLength), "utf-8");
	cursor += formatLength;
	ensureAvailable(buffer, cursor, 4, createError);
	const descriptionLength = require_BasicParser.UINT32_BE.get(buffer, cursor);
	cursor += 4;
	ensureAvailable(buffer, cursor, descriptionLength, createError);
	const description = require_BasicParser.textDecode(buffer.subarray(cursor, cursor + descriptionLength), "utf-8");
	cursor += descriptionLength;
	ensureAvailable(buffer, cursor, 20, createError);
	const width = require_BasicParser.UINT32_BE.get(buffer, cursor);
	cursor += 4;
	const height = require_BasicParser.UINT32_BE.get(buffer, cursor);
	cursor += 4;
	const colourDepth = require_BasicParser.UINT32_BE.get(buffer, cursor);
	cursor += 4;
	const colours = require_BasicParser.UINT32_BE.get(buffer, cursor);
	cursor += 4;
	const dataLength = require_BasicParser.UINT32_BE.get(buffer, cursor);
	cursor += 4;
	ensureAvailable(buffer, cursor, dataLength, createError);
	const data = new Uint8Array(buffer.subarray(cursor, cursor + dataLength));
	cursor += dataLength;
	if (options.requireExactData && cursor !== buffer.length) throw createError(`FLAC PICTURE has ${buffer.length - cursor} trailing byte(s)`);
	return {
		typeId,
		type: require_id3v2.attachedPictureType(typeId),
		format,
		description,
		width,
		height,
		colour_depth: colourDepth,
		indexed_color: colours,
		colourDepth,
		colours,
		data
	};
}
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/ogg/vorbis/Vorbis.js
/**
* Parse the METADATA_BLOCK_PICTURE
* Ref: https://wiki.xiph.org/VorbisComment#METADATA_BLOCK_PICTURE
* Ref: https://xiph.org/flac/format.html#metadata_block_picture
*/
var VorbisPictureToken = class VorbisPictureToken {
	options;
	static fromBase64(base64str) {
		return VorbisPictureToken.fromBuffer(decodeBase64(base64str));
	}
	static fromBuffer(buffer) {
		return new VorbisPictureToken(buffer.length).get(buffer, 0);
	}
	len;
	constructor(len, options = {}) {
		this.options = options;
		this.len = len;
	}
	get(buffer, offset) {
		return decodePicture(buffer.subarray(offset, offset + this.len), 0, this.options);
	}
};
/**
* Comment header decoder
* Ref: https://xiph.org/vorbis/doc/Vorbis_I_spec.html#x1-620004.2.1
*/
var CommonHeader = {
	len: 7,
	get: (buf, off) => {
		return {
			packetType: require_BasicParser.UINT8.get(buf, off),
			vorbis: new require_BasicParser.StringType(6, "ascii").get(buf, off + 1)
		};
	}
};
/**
* Identification header decoder
* Ref: https://xiph.org/vorbis/doc/Vorbis_I_spec.html#x1-630004.2.2
*/
var IdentificationHeader = {
	len: 23,
	get: (uint8Array, off) => {
		return {
			version: require_BasicParser.UINT32_LE.get(uint8Array, off + 0),
			channelMode: require_BasicParser.UINT8.get(uint8Array, off + 4),
			sampleRate: require_BasicParser.UINT32_LE.get(uint8Array, off + 5),
			bitrateMax: require_BasicParser.INT32_LE.get(uint8Array, off + 9),
			bitrateNominal: require_BasicParser.INT32_LE.get(uint8Array, off + 13),
			bitrateMin: require_BasicParser.INT32_LE.get(uint8Array, off + 17)
		};
	}
};
function validateMaxComments(maxComments) {
	if (maxComments !== Number.POSITIVE_INFINITY && (!Number.isSafeInteger(maxComments) || maxComments < 0)) throw new RangeError("maxComments must be a non-negative safe integer or Infinity");
}
var VorbisCommentError$1 = class extends Error {
	constructor(message) {
		super(message);
		this.name = "VorbisCommentError";
	}
};
/**
* Low-level Vorbis Comment reader.
*
* The decoder preserves the original key spelling, order and duplicates. It
* leaves packet framing, tag normalization and metadata policy to callers.
*/
var VorbisDecoder$1 = class {
	data;
	offset;
	createError;
	maxComments;
	constructor(data, offset = 0, options = {}) {
		if (!Number.isSafeInteger(offset) || offset < 0 || offset > data.length) throw new RangeError(`Invalid Vorbis Comment offset ${offset} for a ${data.length}-byte buffer`);
		this.data = data;
		this.offset = offset;
		this.createError = options.createError ?? ((message) => new VorbisCommentError$1(message));
		this.maxComments = options.maxComments ?? 1e5;
		validateMaxComments(this.maxComments);
	}
	get remaining() {
		return this.data.length - this.offset;
	}
	readInt32() {
		if (this.remaining < 4) throw this.createError("Truncated Vorbis comment length");
		const value = require_BasicParser.UINT32_LE.get(this.data, this.offset);
		this.offset += 4;
		return value;
	}
	readStringUtf8() {
		const length = this.readInt32();
		if (length > this.remaining) throw this.createError(`Vorbis comment length ${length} exceeds remaining data ${this.remaining}`);
		const value = require_BasicParser.textDecode(this.data.subarray(this.offset, this.offset + length), "utf-8");
		this.offset += length;
		return value;
	}
	/**
	* Decode the shared structure, leaving packet framing and metadata policy to
	* callers. Iterating the returned comments consumes the underlying buffer.
	*/
	parseCommentList(createCountError = this.createError, maxComments = this.maxComments) {
		validateMaxComments(maxComments);
		const vendor = this.readStringUtf8();
		const count = this.readInt32();
		if (count > Math.floor(this.remaining / 4)) throw createCountError(`Vorbis comment count ${count} exceeds remaining data`);
		if (count > maxComments) throw createCountError(`Vorbis comment count ${count} exceeds entry limit ${maxComments}`);
		return {
			vendor,
			comments: this.parseUserComments(count)
		};
	}
	parseUserComment() {
		const offset0 = this.offset;
		const value = this.readStringUtf8();
		const separator = value.indexOf("=");
		return {
			key: value.substring(0, separator),
			value: value.substring(separator + 1),
			len: this.offset - offset0
		};
	}
	*parseUserComments(count) {
		for (let index = 0; index < count; index++) yield this.parseUserComment();
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/ogg/vorbis/VorbisDecoder.js
var VorbisCommentError = class extends require_BasicParser.makeUnexpectedFileContentError("Vorbis") {};
/**
* Vorbis Comment decoder used by the reader.
*
* The shared decoder preserves the original key spelling; this boundary
* uppercases keys to keep `music-metadata`'s native-tag behavior unchanged.
*/
var VorbisDecoder = class extends VorbisDecoder$1 {
	constructor(data, offset = 0, options = {}) {
		super(data, offset, {
			createError: (message) => new VorbisCommentError(message),
			maxComments: options.maxComments ?? 1e5
		});
	}
	parseUserComment() {
		const tag = super.parseUserComment();
		return {
			...tag,
			key: tag.key.toUpperCase()
		};
	}
	parseCommentList(createCountError, maxComments) {
		return super.parseCommentList(createCountError, maxComments);
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/ogg/vorbis/VorbisStream.js
var debug = (0, import_src.default)("music-metadata:parser:ogg:vorbis1");
var VorbisContentError = class extends require_BasicParser.makeUnexpectedFileContentError("Vorbis") {};
/**
* Vorbis 1 Parser.
* Used by OggStream
*/
var VorbisStream = class {
	pageSegments = [];
	bufferedPageLength = 0;
	metadata;
	options;
	lastPageHeader;
	parsePacketsOnPageEnd = false;
	maxBufferedSegments;
	durationOnLastPage = true;
	isMetadataComplete = false;
	constructor(metadata, options) {
		this.metadata = metadata;
		this.options = options;
		this.maxBufferedSegments = require_BasicParser.getMaxMetadataEntries(options);
	}
	/**
	* Vorbis 1 parser
	* @param header Ogg Page Header
	* @param pageData Page data
	*/
	async parsePage(header, pageData, lacingValues) {
		this.lastPageHeader = header;
		if (header.headerType.firstPage) this.parseFirstPage(header, pageData);
		else {
			const eager = this.parsePacketsOnPageEnd && lacingValues !== void 0;
			if (header.headerType.continued && this.pageSegments.length === 0) throw new VorbisContentError("Cannot continue on previous page");
			if (!header.headerType.continued) await this.flush();
			if (!header.headerType.lastPage || header.headerType.continued || eager) {
				require_BasicParser.validateAllocation(this.bufferedPageLength + pageData.length, this.options);
				if (header.headerType.continued && this.pageSegments.length >= this.maxBufferedSegments) throw new VorbisContentError("Buffered Ogg page count exceeds entry limit");
				this.pageSegments.push(pageData);
				this.bufferedPageLength += pageData.length;
			}
			if (header.headerType.lastPage || eager && lacingValues.length > 0 && lacingValues[lacingValues.length - 1] < 255) await this.flush();
		}
	}
	mergeUint8Arrays(arrays) {
		if (arrays.length === 1) return arrays[0];
		const totalSize = arrays.reduce((acc, e) => acc + e.length, 0);
		require_BasicParser.validateAllocation(totalSize, this.options);
		const merged = new Uint8Array(totalSize);
		let offset = 0;
		for (const array of arrays) {
			merged.set(array, offset);
			offset += array.length;
		}
		return merged;
	}
	async flush() {
		if (this.pageSegments.length === 0) return;
		await this.parseFullPage(this.mergeUint8Arrays(this.pageSegments));
		this.pageSegments = [];
		this.bufferedPageLength = 0;
	}
	async parseUserComment(pageData, offset) {
		const tag = new VorbisDecoder(pageData, offset).parseUserComment();
		await this.addTag(tag.key, tag.value);
		return tag.len;
	}
	async addTag(id, value) {
		if (id === "METADATA_BLOCK_PICTURE" && typeof value === "string") {
			if (this.options.skipCovers) {
				debug("Ignore picture");
				return;
			}
			try {
				value = VorbisPictureToken.fromBase64(value);
			} catch (error) {
				if (typeof error === "object" && error !== null && "name" in error && error.name === "InvalidCharacterError") {
					this.metadata.addWarning("Invalid base64 in METADATA_BLOCK_PICTURE; picture skipped");
					return;
				}
				throw error;
			}
			debug(`Push picture: id=${id}, format=${value.format}`);
		} else debug(`Push tag: id=${id}, value=${value}`);
		await this.metadata.addTag("vorbis", id, value);
	}
	calculateDuration(enfOfStream) {
		if (this.lastPageHeader && (enfOfStream || this.lastPageHeader.headerType.lastPage) && this.metadata.format.sampleRate && this.lastPageHeader.absoluteGranulePosition >= 0) {
			this.metadata.setFormat("numberOfSamples", this.lastPageHeader.absoluteGranulePosition);
			this.metadata.setFormat("duration", this.lastPageHeader.absoluteGranulePosition / this.metadata.format.sampleRate);
		}
	}
	/**
	* Parse first Ogg/Vorbis page
	* @param _header
	* @param pageData
	*/
	parseFirstPage(_header, pageData) {
		this.metadata.setFormat("codec", "Vorbis I");
		this.metadata.setFormat("lossless", false);
		this.metadata.setFormat("hasAudio", true);
		debug("Parse first page");
		if (pageData.length < CommonHeader.len) throw new VorbisContentError("Truncated Vorbis packet header");
		const commonHeader = CommonHeader.get(pageData, 0);
		if (commonHeader.vorbis !== "vorbis") throw new VorbisContentError("Metadata does not look like Vorbis");
		if (commonHeader.packetType === 1) {
			if (pageData.length < CommonHeader.len + IdentificationHeader.len) throw new VorbisContentError("Truncated Vorbis identification header");
			const idHeader = IdentificationHeader.get(pageData, CommonHeader.len);
			this.metadata.setFormat("sampleRate", idHeader.sampleRate);
			this.metadata.setFormat("bitrate", idHeader.bitrateNominal);
			this.metadata.setFormat("numberOfChannels", idHeader.channelMode);
			debug("sample-rate=%s[hz], bitrate=%s[b/s], channel-mode=%s", idHeader.sampleRate, idHeader.bitrateNominal, idHeader.channelMode);
		} else throw new VorbisContentError("First Ogg page should be type 1: the identification header");
	}
	async parseFullPage(pageData) {
		if (pageData.length > 0 && (pageData[0] & 1) === 0) return;
		if (pageData.length < CommonHeader.len) throw new VorbisContentError("Truncated Vorbis packet header");
		const commonHeader = CommonHeader.get(pageData, 0);
		debug("Parse full page: type=%s, byteLength=%s", commonHeader.packetType, pageData.byteLength);
		switch (commonHeader.packetType) {
			case 3: return this.parseUserCommentList(pageData, CommonHeader.len);
		}
	}
	/**
	* Ref: https://xiph.org/vorbis/doc/Vorbis_I_spec.html#x1-840005.2
	*/
	async parseUserCommentList(pageData, offset) {
		const { comments } = new VorbisDecoder(pageData, offset).parseCommentList((message) => new VorbisContentError(message), require_BasicParser.getMaxMetadataEntries(this.options));
		for (const tag of comments) await this.addTag(tag.key, tag.value);
		this.isMetadataComplete = true;
	}
};
Object.defineProperty(exports, "BlockHeader", {
	enumerable: true,
	get: function() {
		return BlockHeader;
	}
});
Object.defineProperty(exports, "BlockType", {
	enumerable: true,
	get: function() {
		return BlockType;
	}
});
Object.defineProperty(exports, "VorbisDecoder", {
	enumerable: true,
	get: function() {
		return VorbisDecoder;
	}
});
Object.defineProperty(exports, "VorbisPictureToken", {
	enumerable: true,
	get: function() {
		return VorbisPictureToken;
	}
});
Object.defineProperty(exports, "VorbisStream", {
	enumerable: true,
	get: function() {
		return VorbisStream;
	}
});
