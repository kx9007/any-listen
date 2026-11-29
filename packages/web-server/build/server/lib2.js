const require_rolldown_runtime = require("./rolldown-runtime.js");
const require_BasicParser = require("./BasicParser.js");
const require_src$1 = require("./src.js");
const require_preload_helper = require("./preload-helper.js");
const require_id3v2 = require("./id3v2.js");
// ../../../node_modules/.pnpm/strtok3@10.8.0/node_modules/strtok3/lib/BufferTokenizer.js
var BufferTokenizer = class extends require_BasicParser.AbstractTokenizer {
	/**
	* Construct BufferTokenizer
	* @param uint8Array - Uint8Array to tokenize
	* @param options Tokenizer options
	*/
	constructor(uint8Array, options) {
		super(options);
		this.uint8Array = uint8Array;
		this.fileInfo = {
			...(options === null || options === void 0 ? void 0 : options.fileInfo) ?? {},
			size: uint8Array.length
		};
	}
	/**
	* Read buffer from tokenizer
	* @param uint8Array - Uint8Array to tokenize
	* @param options - Read behaviour options
	* @returns {Promise<number>}
	*/
	async readBuffer(uint8Array, options) {
		const normOptions = this.normalizeOptions(uint8Array, options);
		const bytesRead = await this.peekBuffer(uint8Array, normOptions);
		this.position = normOptions.position + bytesRead;
		return bytesRead;
	}
	/**
	* Peek (read ahead) buffer from tokenizer
	* @param uint8Array
	* @param options - Read behaviour options
	* @returns {Promise<number>}
	*/
	async peekBuffer(uint8Array, options) {
		const normOptions = this.normalizeOptions(uint8Array, options);
		const bytes2read = Math.max(0, Math.min(this.uint8Array.length - normOptions.position, normOptions.length));
		if (!normOptions.mayBeLess && bytes2read < normOptions.length) throw new require_BasicParser.EndOfStreamError();
		uint8Array.set(this.uint8Array.subarray(normOptions.position, normOptions.position + bytes2read));
		return bytes2read;
	}
	close() {
		return super.close();
	}
	supportsRandomAccess() {
		return true;
	}
	setPosition(position) {
		this.validateLength(position, "position");
		this.position = position;
	}
};
// ../../../node_modules/.pnpm/strtok3@10.8.0/node_modules/strtok3/lib/core.js
/**
* Construct ReadStreamTokenizer from given Buffer.
* @param uint8Array - Uint8Array to tokenize
* @param options - Tokenizer options
* @returns BufferTokenizer
*/
function fromBuffer(uint8Array, options) {
	return new BufferTokenizer(uint8Array, options);
}
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/common/Util.js
var import_src = /* @__PURE__ */ require_rolldown_runtime.__toESM(require_src$1.require_src(), 1);
function orderTags(nativeTags) {
	const tags = Object.create(null);
	for (const { id, value } of nativeTags) (tags[id] ||= []).push(value);
	return tags;
}
/** Build a snapshot only when the typed view is requested, including custom keys. */
function toNativeTyped(native) {
	const typed = Object.create(null);
	for (const [format, tags] of Object.entries(native)) typed[format] = orderTags(tags);
	return typed;
}
function getBit(buf, off, bit) {
	return (buf[off] & 1 << bit) !== 0;
}
/**
* Find delimiting zero in uint8Array
* @param uint8Array Uint8Array to find the zero delimiter in
* @param encoding The string encoding used
* @return position in uint8Array where zero found, or uint8Array.length if not found
*/
function findZero(uint8Array, encoding) {
	const len = uint8Array.length;
	if (encoding === "utf-16le" || encoding === "utf-16be") {
		for (let i = 0; i + 1 < len; i += 2) if (uint8Array[i] === 0 && uint8Array[i + 1] === 0) return i;
		return len;
	}
	for (let i = 0; i < len; i++) if (uint8Array[i] === 0) return i;
	return len;
}
function trimRightNull(x) {
	const pos0 = x.indexOf("\0");
	return pos0 === -1 ? x : x.substring(0, pos0);
}
/** Split text, validating the value count before allocation. By default, omit empty segments except for empty results. */
function splitText(text, separator, context, validateCount, { keepEmpty = false } = {}) {
	if (separator.length === 0) throw new RangeError("Text separator must not be empty");
	let count = 0;
	let start = 0;
	for (let end = text.indexOf(separator); end >= 0; end = text.indexOf(separator, start)) {
		if (keepEmpty || end > start) ++count;
		start = end + separator.length;
	}
	if (keepEmpty || start < text.length) ++count;
	validateCount(Math.max(count, 1), context);
	const values = [];
	start = 0;
	for (let end = text.indexOf(separator); end >= 0; end = text.indexOf(separator, start)) {
		if (keepEmpty || end > start) values.push(text.slice(start, end));
		start = end + separator.length;
	}
	if (keepEmpty || start < text.length) values.push(text.slice(start));
	else if (values.length === 0) values.push("");
	return values;
}
function swapBytes(uint8Array) {
	const l = uint8Array.length;
	if ((l & 1) !== 0) throw new require_BasicParser.FieldDecodingError("Buffer length must be even");
	for (let i = 0; i < l; i += 2) {
		const a = uint8Array[i];
		uint8Array[i] = uint8Array[i + 1];
		uint8Array[i + 1] = a;
	}
	return uint8Array;
}
/**
* Decode string
*/
function decodeString(uint8Array, encoding) {
	if (uint8Array[0] === 255 && uint8Array[1] === 254) return decodeString(uint8Array.subarray(2), encoding);
	if (encoding === "utf-16le" && uint8Array[0] === 254 && uint8Array[1] === 255) {
		if ((uint8Array.length & 1) !== 0) throw new require_BasicParser.FieldDecodingError("Expected even number of octets for 16-bit unicode string");
		return decodeString(swapBytes(uint8Array), encoding);
	}
	if (encoding === "utf-16be") {
		if ((uint8Array.length & 1) !== 0) throw new require_BasicParser.FieldDecodingError("Expected even number of octets for 16-bit unicode string");
		return new require_BasicParser.StringType(uint8Array.length, "utf-16le").get(swapBytes(Uint8Array.from(uint8Array)), 0);
	}
	return new require_BasicParser.StringType(uint8Array.length, encoding).get(uint8Array, 0);
}
function stripNulls(str) {
	str = str.replace(/^\x00+/g, "");
	str = str.replace(/\x00+$/g, "");
	return str;
}
/**
* Read bit-aligned number start from buffer
* Total offset in bits = byteOffset * 8 + bitOffset
* @param source Byte buffer
* @param byteOffset Starting offset in bytes
* @param bitOffset Starting offset in bits: 0 = most significant bit
* @param len Length of number in bits
* @return Decoded bit aligned number
*/
function getBitAllignedNumber(source, byteOffset, bitOffset, len) {
	const byteOff = byteOffset + ~~(bitOffset / 8);
	const bitOff = bitOffset % 8;
	const value = source[byteOff] & 255 >> bitOff;
	const bitsLeft = len + bitOff - 8;
	if (bitsLeft <= 0) return value >> -bitsLeft;
	return value << bitsLeft | getBitAllignedNumber(source, byteOff + 1, 0, bitsLeft);
}
/**
* Read bit-aligned number start from buffer
* Total offset in bits = byteOffset * 8 + bitOffset
* @param source Byte Uint8Array
* @param byteOffset Starting offset in bytes
* @param bitOffset Starting offset in bits: 0 = most significant bit, 7 is the least significant bit
* @return True if bit is set
*/
function isBitSet$1(source, byteOffset, bitOffset) {
	return getBitAllignedNumber(source, byteOffset, bitOffset, 1) === 1;
}
function a2hex(str) {
	const arr = [];
	for (let i = 0, l = str.length; i < l; i++) {
		const hex = Number(str.charCodeAt(i)).toString(16);
		arr.push(hex.length === 1 ? `0${hex}` : hex);
	}
	return arr.join(" ");
}
/**
* Convert power ratio to DB
* ratio: [0..1]
*/
function ratioToDb(ratio) {
	return 10 * Math.log10(ratio);
}
/**
* Convert dB to ratio
* db Decibels
*/
function dbToRatio(dB) {
	return 10 ** (dB / 10);
}
/**
* Convert replay gain to ratio and Decibel
* @param value string holding a ratio like '0.034' or '-7.54 dB'
*/
function toRatio(value) {
	const match = value.trim().match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)\s*(dB)?$/i);
	if (!match) return;
	const number = Number(match[1]);
	if (!Number.isFinite(number)) return;
	const ratio = match[2] ? dbToRatio(number) : number;
	if (!Number.isFinite(ratio) || ratio < 0) return;
	return {
		dB: match[2] ? number : ratioToDb(ratio),
		ratio
	};
}
/**
* Decode a big-endian unsigned integer from a Uint8Array.
* Supports any nonempty byte length, provided the value is a safe integer.
* Rejects values above Number.MAX_SAFE_INTEGER rather than losing precision.
*/
function decodeUintBE(uint8Array) {
	if (uint8Array.length === 0) throw new require_BasicParser.FieldDecodingError("decodeUintBE: empty Uint8Array");
	let value = 0;
	for (const byte of uint8Array) {
		value = value * 256 + byte;
		if (!Number.isSafeInteger(value)) throw new require_BasicParser.FieldDecodingError("decodeUintBE: value exceeds Number.MAX_SAFE_INTEGER");
	}
	return value;
}
/** Format bytes as lowercase hexadecimal, preserving leading zeroes. */
function uint8ArrayToHex(uint8Array) {
	let hex = "";
	for (const byte of uint8Array) hex += byte.toString(16).padStart(2, "0");
	return hex;
}
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/common/FourCC.js
var validFourCC = /^[\x21-\x7e©][\x20-\x7e\x00()]{3}/;
/**
* Token for read FourCC
* Ref: https://en.wikipedia.org/wiki/FourCC
*/
var FourCcToken = {
	len: 4,
	get: (buf, off) => {
		const id = require_BasicParser.textDecode(buf.subarray(off, off + FourCcToken.len), "latin1");
		if (!id.match(validFourCC)) throw new require_BasicParser.FieldDecodingError(`FourCC contains invalid characters: ${a2hex(id)} "${id}"`);
		return id;
	},
	put: (buffer, offset, id) => {
		const str = require_BasicParser.textEncode(id, "latin1");
		if (str.length !== 4) throw new require_BasicParser.InternalParserError("Invalid length");
		buffer.set(str, offset);
		return offset + 4;
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/common/MediaFileType.js
/** ASF and DSDIFF have the longest fixed signatures. */
var mediaTypeProbeLength = 16;
function matches(data, signature, offset = 0) {
	if (offset + signature.length > data.length) return false;
	for (let index = 0; index < signature.length; ++index) {
		const byte = typeof signature === "string" ? signature.charCodeAt(index) : signature[index];
		if (data[offset + index] !== byte) return false;
	}
	return true;
}
function getFileTypeBoxSize(data) {
	return matches(data, "ftyp", 4) ? data[0] * 16777216 + data[1] * 65536 + data[2] * 256 + data[3] : 0;
}
function detectFixedImageSignature(data) {
	if (matches(data, [
		255,
		216,
		255
	])) return "image/jpeg";
	if (matches(data, [
		137,
		80,
		78,
		71,
		13,
		10,
		26,
		10
	])) return "image/png";
	if (matches(data, "GIF87a") || matches(data, "GIF89a")) return "image/gif";
	if (matches(data, "RIFF") && matches(data, "WEBP", 8)) return "image/webp";
	if (matches(data, "BM")) return "image/bmp";
	if (matches(data, [
		73,
		73,
		42,
		0
	]) || matches(data, [
		77,
		77,
		0,
		42
	])) return "image/tiff";
}
/** Inspect existing artwork bytes, including the compatible brands in an ISO file-type box. */
function detectImageType(data) {
	if (matches(data, "ftyp", 4)) {
		if (matches(data, "avif", 8) || matches(data, "avis", 8)) return "image/avif";
		const end = Math.min(getFileTypeBoxSize(data), data.length);
		for (let offset = 16; offset + 4 <= end; offset += 4) if (matches(data, "avif", offset) || matches(data, "avis", offset)) return "image/avif";
	}
	return detectFixedImageSignature(data);
}
var isoBoxTypes = [
	"ftyp",
	"moov",
	"mdat",
	"wide",
	"free",
	"skip",
	"styp",
	"uuid"
];
/** Consume only the zero fill between a completed ID3v2 tag and the next header. */
async function skipPostId3Zeros(tokenizer) {
	let probe = /* @__PURE__ */ new Uint8Array(2048);
	while (true) {
		let length;
		try {
			length = await tokenizer.peekBuffer(probe, { mayBeLess: true });
		} catch (error) {
			if (!(error instanceof require_BasicParser.BufferSizeError) || error.maxBufferSize >= probe.length) throw error;
			probe = probe.subarray(0, error.maxBufferSize);
			continue;
		}
		if (length === 0 || probe[0] !== 0) return;
		const firstNonzero = probe.subarray(0, length).findIndex((byte) => byte !== 0);
		await tokenizer.ignore(firstNonzero < 0 ? length : firstNonzero);
		if (firstNonzero >= 0) return;
	}
}
/** Peek at the current signature. A null result means end of input. */
async function detectMediaType(tokenizer, maxBufferSize) {
	const probe = new Uint8Array(Math.min(mediaTypeProbeLength, maxBufferSize));
	const length = await tokenizer.peekBuffer(probe, { mayBeLess: true });
	if (length === 0) return null;
	const header = probe.subarray(0, length);
	const type = detectMediaSignature(header, 0);
	if (type) return { type };
	const mimeType = detectImageType(header);
	if (mimeType) throw new require_BasicParser.UnsupportedFileTypeError(`Guessed MIME-type not supported: ${mimeType}`);
	return { fallbackType: detectMediaSignature(header) };
}
/** Detect parser families rather than codecs; the selected parser validates the complete container. */
function detectMediaSignature(data, maxLeadingJunkBytes = 10) {
	if (matches(data, "ID3")) return "id3v2";
	if (matches(data, "APETAGEX")) return "ape-tag";
	if (matches(data, "fLaC")) return "flac";
	if (matches(data, "OggS")) return "ogg";
	if (matches(data, "RIFF") && matches(data, "WAVE", 8)) return "riff";
	if (matches(data, "FORM") && (matches(data, "AIFF", 8) || matches(data, "AIFC", 8))) return "aiff";
	if (matches(data, "MAC ")) return "apev2";
	if (matches(data, "wvpk")) return "wavpack";
	if (matches(data, "MPCK") || matches(data, "MP+")) return "musepack";
	if (matches(data, "DSD ")) return "dsf";
	if (matches(data, "FRM8") && matches(data, "DSD ", 12)) return "dsdiff";
	if (matches(data, "caff")) return "caf";
	if (matches(data, [
		48,
		38,
		178,
		117,
		142,
		102,
		207,
		17,
		166,
		217,
		0,
		170,
		0,
		98,
		206,
		108
	])) return "asf";
	if (matches(data, [
		26,
		69,
		223,
		163
	])) return "matroska";
	if (matches(data, "ftyp", 4)) {
		if (data.length < 12) return;
		if ([
			"avif",
			"avis",
			"heic",
			"heix",
			"hevc",
			"hevx",
			"mif1",
			"msf1"
		].some((brand) => matches(data, brand, 8))) return;
		return "mp4";
	}
	if (data.length >= 8 && isoBoxTypes.some((atom) => matches(data, atom, 4))) return "mp4";
	for (let offset = 0; offset <= maxLeadingJunkBytes && offset + 4 <= data.length; ++offset) {
		if (data[offset] !== 255) continue;
		const second = data[offset + 1];
		const third = data[offset + 2];
		if ((second & 246) === 240 && (third & 60) < 52) return "adts";
		if ((second & 224) === 224 && (second & 24) !== 8 && (second & 6) !== 0 && (third & 240) !== 240 && (third & 12) !== 12) return "mpeg";
	}
}
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/apev2/APEv2Token.js
var DataType = {
	text_utf8: 0,
	binary: 1,
	external_info: 2,
	reserved: 3
};
/**
* APE_DESCRIPTOR: defines the sizes (and offsets) of all the pieces, as well as the MD5 checksum
*/
var DescriptorParser = {
	len: 52,
	get: (buf, off) => {
		return {
			ID: FourCcToken.get(buf, off),
			version: require_BasicParser.UINT32_LE.get(buf, off + 4) / 1e3,
			descriptorBytes: require_BasicParser.UINT32_LE.get(buf, off + 8),
			headerBytes: require_BasicParser.UINT32_LE.get(buf, off + 12),
			seekTableBytes: require_BasicParser.UINT32_LE.get(buf, off + 16),
			headerDataBytes: require_BasicParser.UINT32_LE.get(buf, off + 20),
			apeFrameDataBytes: require_BasicParser.UINT32_LE.get(buf, off + 24),
			apeFrameDataBytesHigh: require_BasicParser.UINT32_LE.get(buf, off + 28),
			terminatingDataBytes: require_BasicParser.UINT32_LE.get(buf, off + 32),
			fileMD5: new require_BasicParser.Uint8ArrayType(16).get(buf, off + 36)
		};
	}
};
/**
* APE_HEADER: describes all of the necessary information about the APE file
*/
var Header = {
	len: 24,
	get: (buf, off) => {
		return {
			compressionLevel: require_BasicParser.UINT16_LE.get(buf, off),
			formatFlags: require_BasicParser.UINT16_LE.get(buf, off + 2),
			blocksPerFrame: require_BasicParser.UINT32_LE.get(buf, off + 4),
			finalFrameBlocks: require_BasicParser.UINT32_LE.get(buf, off + 8),
			totalFrames: require_BasicParser.UINT32_LE.get(buf, off + 12),
			bitsPerSample: require_BasicParser.UINT16_LE.get(buf, off + 16),
			channel: require_BasicParser.UINT16_LE.get(buf, off + 18),
			sampleRate: require_BasicParser.UINT32_LE.get(buf, off + 20)
		};
	}
};
/**
* APE Tag Header/Footer Version 2.0
* TAG: describes all the properties of the file [optional]
*/
var TagFooter = {
	len: 32,
	get: (buf, off) => {
		return {
			ID: new require_BasicParser.StringType(8, "ascii").get(buf, off),
			version: require_BasicParser.UINT32_LE.get(buf, off + 8),
			size: require_BasicParser.UINT32_LE.get(buf, off + 12),
			fields: require_BasicParser.UINT32_LE.get(buf, off + 16),
			flags: parseTagFlags(require_BasicParser.UINT32_LE.get(buf, off + 20))
		};
	}
};
/**
* APE Tag v2.0 Item Header
*/
var TagItemHeader = {
	len: 8,
	get: (buf, off) => {
		return {
			size: require_BasicParser.UINT32_LE.get(buf, off),
			flags: parseTagFlags(require_BasicParser.UINT32_LE.get(buf, off + 4))
		};
	}
};
function parseTagFlags(flags) {
	return {
		containsHeader: isBitSet(flags, 31),
		containsFooter: isBitSet(flags, 30),
		isHeader: isBitSet(flags, 29),
		readOnly: isBitSet(flags, 0),
		dataType: (flags & 6) >> 1
	};
}
/**
* @param num {number}
* @param bit 0 is least significant bit (LSB)
* @return {boolean} true if bit is 1; otherwise false
*/
function isBitSet(num, bit) {
	return (num & 1 << bit) !== 0;
}
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/apev2/APEv2Parser.js
var debug$4 = (0, import_src.default)("music-metadata:parser:APEv2");
var tagFormat = "APEv2";
var ApeContentError = class extends require_BasicParser.makeUnexpectedFileContentError("APEv2") {};
function tryParseApeHeader(metadata, tokenizer, options) {
	return new APEv2Parser(metadata, tokenizer, options).tryParseApeHeader();
}
var APEv2Parser = class APEv2Parser extends require_BasicParser.BasicParser {
	/**
	* Calculate the media file duration
	* @param ah ApeHeader
	* @return {number} duration in seconds
	*/
	static calculateDuration(ah) {
		let duration = ah.totalFrames > 1 ? ah.blocksPerFrame * (ah.totalFrames - 1) : 0;
		duration += ah.finalFrameBlocks;
		return duration / ah.sampleRate;
	}
	/**
	* Calculates the APEv1 / APEv2 first field offset
	* @param tokenizer
	* @param offset
	*/
	static async findApeFooterOffset(tokenizer, offset) {
		const apeBuf = new Uint8Array(TagFooter.len);
		const position = tokenizer.position;
		if (offset <= TagFooter.len) {
			debug$4(`Offset is too small to read APE footer: offset=${offset}`);
			return;
		}
		if (offset > TagFooter.len) {
			await tokenizer.readBuffer(apeBuf, { position: offset - TagFooter.len });
			tokenizer.setPosition(position);
			const tagFooter = TagFooter.get(apeBuf, 0);
			if (tagFooter.ID === "APETAGEX") {
				if (tagFooter.flags.isHeader) debug$4(`APE Header found at offset=${offset - TagFooter.len}`);
				else {
					debug$4(`APE Footer found at offset=${offset - TagFooter.len}`);
					offset -= tagFooter.size;
				}
				return {
					footer: tagFooter,
					offset
				};
			}
		}
	}
	static parseTagFooter(metadata, buffer, options) {
		const footer = TagFooter.get(buffer, buffer.length - TagFooter.len);
		if (footer.ID !== "APETAGEX") throw new ApeContentError("Unexpected APEv2 Footer ID preamble value");
		return new APEv2Parser(metadata, fromBuffer(buffer, require_BasicParser.getTokenizerOptions(options)), options).parseTags(footer);
	}
	ape = {};
	/**
	* Parse APEv1 / APEv2 header if header signature found
	*/
	async tryParseApeHeader() {
		if (this.tokenizer.fileInfo.size && this.tokenizer.fileInfo.size - this.tokenizer.position < TagFooter.len) {
			debug$4("No APEv2 header found, end-of-file reached");
			return;
		}
		const footer = await this.tokenizer.peekToken(TagFooter);
		if (footer.ID === "APETAGEX") {
			await this.tokenizer.ignore(TagFooter.len);
			return this.parseTags(footer);
		}
		debug$4(`APEv2 header not found at offset=${this.tokenizer.position}`);
		if (this.tokenizer.fileInfo.size) {
			const remaining = this.tokenizer.fileInfo.size - this.tokenizer.position;
			const buffer = await this.readTagValue(remaining);
			return APEv2Parser.parseTagFooter(this.metadata, buffer, this.options);
		}
	}
	async parse() {
		const descriptor = await this.tokenizer.readToken(DescriptorParser);
		if (descriptor.ID !== "MAC ") throw new ApeContentError("Unexpected descriptor ID");
		this.ape.descriptor = descriptor;
		const lenExp = descriptor.descriptorBytes - DescriptorParser.len;
		const header = await (lenExp > 0 ? this.parseDescriptorExpansion(lenExp) : this.parseHeader());
		this.metadata.setAudioOnly();
		await this.tokenizer.ignore(header.forwardBytes);
		return this.tryParseApeHeader();
	}
	async parseTags(footer) {
		if (footer.fields > require_BasicParser.getMaxMetadataEntries(this.options)) throw new ApeContentError(`Tag item count ${footer.fields} exceeds entry limit ${require_BasicParser.getMaxMetadataEntries(this.options)}`);
		const keyBuffer = /* @__PURE__ */ new Uint8Array(256);
		let bytesRemaining = footer.size - TagFooter.len;
		debug$4(`Parse APE tags at offset=${this.tokenizer.position}, size=${bytesRemaining}`);
		for (let i = 0; i < footer.fields; i++) {
			if (bytesRemaining < TagItemHeader.len) {
				this.metadata.addWarning(`APEv2 Tag-header: ${footer.fields - i} items remaining, but no more tag data to read.`);
				break;
			}
			const tagItemHeader = await this.tokenizer.readToken(TagItemHeader);
			bytesRemaining -= TagItemHeader.len;
			if (tagItemHeader.size >= bytesRemaining) throw new ApeContentError(`Invalid tag item size: ${tagItemHeader.size}`);
			const keyBytes = await this.tokenizer.peekBuffer(keyBuffer, {
				length: Math.min(keyBuffer.length, bytesRemaining - tagItemHeader.size),
				mayBeLess: true
			});
			let zero = keyBuffer.subarray(0, keyBytes).indexOf(0);
			if (zero === -1) throw new ApeContentError("Unterminated tag item key");
			const key = await this.tokenizer.readToken(new require_BasicParser.StringType(zero, "ascii"));
			await this.tokenizer.ignore(1);
			bytesRemaining -= key.length + 1;
			if (this.tokenizer.fileInfo.size !== void 0 && tagItemHeader.size > this.tokenizer.fileInfo.size - this.tokenizer.position) throw new ApeContentError(`Invalid tag item size: ${tagItemHeader.size}`);
			bytesRemaining -= tagItemHeader.size;
			switch (tagItemHeader.flags.dataType) {
				case DataType.text_utf8: {
					const value = require_BasicParser.textDecode(await this.readTagValue(tagItemHeader.size), "utf-8");
					let valueCount = 1;
					for (let offset = value.indexOf("\0"); offset >= 0; offset = value.indexOf("\0", offset + 1)) ++valueCount;
					if (valueCount > require_BasicParser.getMaxMetadataEntries(this.options)) throw new ApeContentError(`Text value count ${valueCount} exceeds entry limit ${require_BasicParser.getMaxMetadataEntries(this.options)}`);
					const values = value.split(/\x00/g);
					await Promise.all(values.map((val) => this.metadata.addTag(tagFormat, key, val)));
					break;
				}
				case DataType.binary:
					if (this.options.skipCovers) await this.tokenizer.ignore(tagItemHeader.size);
					else {
						const picData = await this.readTagValue(tagItemHeader.size);
						zero = findZero(picData);
						const description = require_BasicParser.textDecode(picData.subarray(0, zero), "utf-8");
						const data = picData.subarray(zero + 1);
						await this.metadata.addTag(tagFormat, key, {
							description,
							data
						});
					}
					break;
				case DataType.external_info:
					debug$4(`Ignore external info ${key}`);
					await this.tokenizer.ignore(tagItemHeader.size);
					break;
				case DataType.reserved:
					debug$4(`Ignore external info ${key}`);
					this.metadata.addWarning(`APEv2 header declares a reserved datatype for "${key}"`);
					await this.tokenizer.ignore(tagItemHeader.size);
			}
		}
	}
	async readTagValue(size) {
		return require_BasicParser.readBuffer(this.tokenizer, size, this.options, void 0, (message) => new ApeContentError(message));
	}
	async parseDescriptorExpansion(lenExp) {
		await this.tokenizer.ignore(lenExp);
		return this.parseHeader();
	}
	async parseHeader() {
		const header = await this.tokenizer.readToken(Header);
		this.metadata.setFormat("lossless", true);
		this.metadata.setFormat("container", "Monkey's Audio");
		this.metadata.setFormat("codec", "Monkey's Audio");
		this.metadata.setFormat("bitsPerSample", header.bitsPerSample);
		this.metadata.setFormat("sampleRate", header.sampleRate);
		this.metadata.setFormat("numberOfChannels", header.channel);
		this.metadata.setFormat("duration", APEv2Parser.calculateDuration(header));
		if (!this.ape.descriptor) throw new ApeContentError("Missing APE descriptor");
		return { forwardBytes: this.ape.descriptor.seekTableBytes + this.ape.descriptor.headerDataBytes + this.ape.descriptor.apeFrameDataBytes + this.ape.descriptor.terminatingDataBytes };
	}
};
var APEv2TagParser = class extends APEv2Parser {
	async parse() {
		const header = await this.tokenizer.readToken(TagFooter);
		if (header.ID !== "APETAGEX" || header.version !== 2e3 || !header.flags.isHeader || header.size < TagFooter.len) throw new ApeContentError("Invalid leading APEv2 tag header");
		const itemsEnd = this.tokenizer.position + header.size - TagFooter.len;
		const fileSize = this.tokenizer.fileInfo.size;
		if (fileSize !== void 0 && itemsEnd > fileSize) throw new ApeContentError("Leading APEv2 tag exceeds file size");
		await this.parseTags(header);
		const padding = itemsEnd - this.tokenizer.position;
		if (padding > 0 && await this.tokenizer.ignore(padding) !== padding) throw new ApeContentError("Truncated leading APEv2 tag");
		const footerBytes = new Uint8Array(TagFooter.len);
		if (await this.tokenizer.peekBuffer(footerBytes, { mayBeLess: true }) === TagFooter.len) {
			const footer = TagFooter.get(footerBytes, 0);
			if (footer.ID === header.ID && !footer.flags.isHeader && footer.version === header.version && footer.size === header.size && footer.fields === header.fields) await this.tokenizer.ignore(TagFooter.len);
		}
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/id3v1/ID3v1Parser.js
var debug$3 = (0, import_src.default)("music-metadata:parser:ID3v1");
/**
* ID3v1 Genre mappings
* Ref: https://de.wikipedia.org/wiki/Liste_der_ID3v1-Genres
*/
var Genres = [
	"Blues",
	"Classic Rock",
	"Country",
	"Dance",
	"Disco",
	"Funk",
	"Grunge",
	"Hip-Hop",
	"Jazz",
	"Metal",
	"New Age",
	"Oldies",
	"Other",
	"Pop",
	"R&B",
	"Rap",
	"Reggae",
	"Rock",
	"Techno",
	"Industrial",
	"Alternative",
	"Ska",
	"Death Metal",
	"Pranks",
	"Soundtrack",
	"Euro-Techno",
	"Ambient",
	"Trip-Hop",
	"Vocal",
	"Jazz+Funk",
	"Fusion",
	"Trance",
	"Classical",
	"Instrumental",
	"Acid",
	"House",
	"Game",
	"Sound Clip",
	"Gospel",
	"Noise",
	"Alt. Rock",
	"Bass",
	"Soul",
	"Punk",
	"Space",
	"Meditative",
	"Instrumental Pop",
	"Instrumental Rock",
	"Ethnic",
	"Gothic",
	"Darkwave",
	"Techno-Industrial",
	"Electronic",
	"Pop-Folk",
	"Eurodance",
	"Dream",
	"Southern Rock",
	"Comedy",
	"Cult",
	"Gangsta Rap",
	"Top 40",
	"Christian Rap",
	"Pop/Funk",
	"Jungle",
	"Native American",
	"Cabaret",
	"New Wave",
	"Psychedelic",
	"Rave",
	"Showtunes",
	"Trailer",
	"Lo-Fi",
	"Tribal",
	"Acid Punk",
	"Acid Jazz",
	"Polka",
	"Retro",
	"Musical",
	"Rock & Roll",
	"Hard Rock",
	"Folk",
	"Folk/Rock",
	"National Folk",
	"Swing",
	"Fast-Fusion",
	"Bebob",
	"Latin",
	"Revival",
	"Celtic",
	"Bluegrass",
	"Avantgarde",
	"Gothic Rock",
	"Progressive Rock",
	"Psychedelic Rock",
	"Symphonic Rock",
	"Slow Rock",
	"Big Band",
	"Chorus",
	"Easy Listening",
	"Acoustic",
	"Humour",
	"Speech",
	"Chanson",
	"Opera",
	"Chamber Music",
	"Sonata",
	"Symphony",
	"Booty Bass",
	"Primus",
	"Porn Groove",
	"Satire",
	"Slow Jam",
	"Club",
	"Tango",
	"Samba",
	"Folklore",
	"Ballad",
	"Power Ballad",
	"Rhythmic Soul",
	"Freestyle",
	"Duet",
	"Punk Rock",
	"Drum Solo",
	"A Cappella",
	"Euro-House",
	"Dance Hall",
	"Goa",
	"Drum & Bass",
	"Club-House",
	"Hardcore",
	"Terror",
	"Indie",
	"BritPop",
	"Negerpunk",
	"Polsk Punk",
	"Beat",
	"Christian Gangsta Rap",
	"Heavy Metal",
	"Black Metal",
	"Crossover",
	"Contemporary Christian",
	"Christian Rock",
	"Merengue",
	"Salsa",
	"Thrash Metal",
	"Anime",
	"JPop",
	"Synthpop",
	"Abstract",
	"Art Rock",
	"Baroque",
	"Bhangra",
	"Big Beat",
	"Breakbeat",
	"Chillout",
	"Downtempo",
	"Dub",
	"EBM",
	"Eclectic",
	"Electro",
	"Electroclash",
	"Emo",
	"Experimental",
	"Garage",
	"Global",
	"IDM",
	"Illbient",
	"Industro-Goth",
	"Jam Band",
	"Krautrock",
	"Leftfield",
	"Lounge",
	"Math Rock",
	"New Romantic",
	"Nu-Breakz",
	"Post-Punk",
	"Post-Rock",
	"Psytrance",
	"Shoegaze",
	"Space Rock",
	"Trop Rock",
	"World Music",
	"Neoclassical",
	"Audiobook",
	"Audio Theatre",
	"Neue Deutsche Welle",
	"Podcast",
	"Indie Rock",
	"G-Funk",
	"Dubstep",
	"Garage Rock",
	"Psybient"
];
/**
* Spec: http://id3.org/ID3v1
* Wiki: https://en.wikipedia.org/wiki/ID3
*/
var Iid3v1Token = {
	len: 128,
	/**
	* @param buf Buffer possibly holding the 128-byte ID3v1/1.1 metadata header
	* @param off Offset in buffer in bytes
	* @returns ID3v1/1.1 header if the first 3 bytes equal 'TAG', otherwise null is returned
	*/
	get: (buf, off) => {
		const header = new Id3v1StringType(3).get(buf, off);
		if (header !== "TAG") return null;
		const zeroByte = require_BasicParser.UINT8.get(buf, off + 125);
		const track = require_BasicParser.UINT8.get(buf, off + 126);
		const hasTrack = zeroByte === 0 && track !== 0;
		return {
			header,
			title: new Id3v1StringType(30).get(buf, off + 3),
			artist: new Id3v1StringType(30).get(buf, off + 33),
			album: new Id3v1StringType(30).get(buf, off + 63),
			year: new Id3v1StringType(4).get(buf, off + 93),
			comment: new Id3v1StringType(hasTrack ? 28 : 30).get(buf, off + 97),
			track: hasTrack ? track : void 0,
			genre: require_BasicParser.UINT8.get(buf, off + 127)
		};
	}
};
var Id3v1StringType = class {
	len;
	stringType;
	constructor(len) {
		this.len = len;
		this.stringType = new require_BasicParser.StringType(len, "latin1");
	}
	get(buf, off) {
		let value = this.stringType.get(buf, off);
		value = trimRightNull(value);
		value = value.trim();
		return value.length > 0 ? value : void 0;
	}
};
var ID3v1Parser = class ID3v1Parser extends require_BasicParser.BasicParser {
	apeHeader;
	constructor(metadata, tokenizer, options) {
		super(metadata, tokenizer, options);
		this.apeHeader = options.apeHeader;
	}
	static getGenre(genreIndex) {
		if (genreIndex < Genres.length) return Genres[genreIndex];
	}
	async parse() {
		if (!this.tokenizer.fileInfo.size) {
			debug$3("Skip checking for ID3v1 because the file-size is unknown");
			return;
		}
		if (this.apeHeader && require_BasicParser.isRandomAccessTokenizer(this.tokenizer) && (this.tokenizer.position <= this.apeHeader.offset || !this.metadata.native.APEv2)) {
			this.tokenizer.setPosition(this.apeHeader.offset);
			await new APEv2Parser(this.metadata, this.tokenizer, this.options).parseTags(this.apeHeader.footer);
		}
		const offset = this.tokenizer.fileInfo.size - Iid3v1Token.len;
		if (this.tokenizer.position > offset) {
			debug$3("Already consumed the last 128 bytes");
			return;
		}
		const header = await this.tokenizer.readToken(Iid3v1Token, offset);
		if (header) {
			debug$3("ID3v1 header found at: pos=%s", this.tokenizer.fileInfo.size - Iid3v1Token.len);
			for (const id of [
				"title",
				"artist",
				"album",
				"comment",
				"track",
				"year"
			]) if (header[id] && header[id] !== "") await this.addTag(id, header[id]);
			const genre = ID3v1Parser.getGenre(header.genre ?? 255);
			if (genre) await this.addTag("genre", genre);
		} else debug$3("ID3v1 header not found at: pos=%s", this.tokenizer.fileInfo.size - Iid3v1Token.len);
	}
	async addTag(id, value) {
		await this.metadata.addTag("ID3v1", id, value);
	}
};
async function hasID3v1Header(tokenizer) {
	if (tokenizer.fileInfo.size >= 128) {
		const tag = /* @__PURE__ */ new Uint8Array(3);
		const position = tokenizer.position;
		await tokenizer.readBuffer(tag, { position: tokenizer.fileInfo.size - 128 });
		tokenizer.setPosition(position);
		return require_BasicParser.textDecode(tag, "latin1") === "TAG";
	}
	return false;
}
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/id3v2/ID3v2Token.js
/**
* https://id3.org/id3v2.3.0#Synchronised_lyrics.2Ftext
*/
var LyricsContentType = {
	other: 0,
	lyrics: 1,
	text: 2,
	movement_part: 3,
	events: 4,
	chord: 5,
	trivia_pop: 6
};
var TimestampFormat = {
	notSynchronized: 0,
	mpegFrameNumber: 1,
	milliseconds: 2
};
/**
* ID3v2 header
* Ref: http://id3.org/id3v2.3.0#ID3v2_header
* ToDo
*/
var ID3v2Header = {
	len: 10,
	get: (buf, off) => {
		return {
			fileIdentifier: new require_BasicParser.StringType(3, "ascii").get(buf, off),
			version: {
				major: require_BasicParser.INT8.get(buf, off + 3),
				revision: require_BasicParser.INT8.get(buf, off + 4)
			},
			flags: {
				unsynchronisation: getBit(buf, off + 5, 7),
				isExtendedHeader: getBit(buf, off + 5, 6),
				expIndicator: getBit(buf, off + 5, 5),
				footer: getBit(buf, off + 5, 4)
			},
			size: require_id3v2.UINT32SYNCSAFE.get(buf, off + 6)
		};
	}
};
var TextEncodingToken = {
	len: 1,
	get: (uint8Array, off) => {
		switch (uint8Array[off]) {
			case 0: return { encoding: "latin1" };
			case 1: return {
				encoding: "utf-16le",
				bom: true
			};
			case 2: return {
				encoding: "utf-16be",
				bom: false
			};
			case 3: return {
				encoding: "utf8",
				bom: false
			};
			default: return {
				encoding: "utf8",
				bom: false
			};
		}
	}
};
/**
* Used to read first portion of `SYLT` frame
*/
var TextHeader = {
	len: 4,
	get: (uint8Array, off) => {
		return {
			encoding: TextEncodingToken.get(uint8Array, off),
			language: new require_BasicParser.StringType(3, "latin1").get(uint8Array, off + 1)
		};
	}
};
/**
* Used to read first portion of `SYLT` frame
*/
var SyncTextHeader = {
	len: 6,
	get: (uint8Array, off) => {
		const text = TextHeader.get(uint8Array, off);
		return {
			encoding: text.encoding,
			language: text.language,
			timeStampFormat: require_BasicParser.UINT8.get(uint8Array, off + 4),
			contentType: require_BasicParser.UINT8.get(uint8Array, off + 5)
		};
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/id3v2/ID3v2Loader.js
var id3v2TagLoader = {
	parserType: "id3v2",
	leadingHeader: true,
	extensions: [],
	mimeTypes: [],
	async load() {
		return (await require_preload_helper.__vitePreload(async () => {
			const { ID3v2Parser } = await Promise.resolve().then(() => require("./ID3v2Parser.js"));
			return { ID3v2Parser };
		}, void 0, {}.url)).ID3v2Parser;
	}
};
async function parseID3v2(metadata, tokenizer, options) {
	await new (await (id3v2TagLoader.load()))(metadata, tokenizer, options).parse();
}
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/type.js
/** Container-independent track types. Existing Matroska values are preserved. */
var TrackType = {
	video: 1,
	audio: 2,
	complex: 3,
	logo: 4,
	subtitle: 17,
	button: 18,
	control: 32,
	/** Timed metadata (library extension to the Matroska track types). */
	metadata: 33
};
var TrackTypeValueToKeyMap = {
	[TrackType.video]: "video",
	[TrackType.audio]: "audio",
	[TrackType.complex]: "complex",
	[TrackType.logo]: "logo",
	[TrackType.subtitle]: "subtitle",
	[TrackType.button]: "button",
	[TrackType.control]: "control",
	[TrackType.metadata]: "metadata"
};
async function getLyricsHeaderLength(tokenizer) {
	const fileSize = tokenizer.fileInfo.size;
	if (fileSize >= 143) {
		const buf = /* @__PURE__ */ new Uint8Array(15);
		const position = tokenizer.position;
		await tokenizer.readBuffer(buf, { position: fileSize - 143 });
		tokenizer.setPosition(position);
		const txt = require_BasicParser.textDecode(buf, "latin1");
		if (txt.substring(6) === "LYRICS200") return Number.parseInt(txt.substring(0, 6), 10) + 15;
	}
	return 0;
}
// ../../../node_modules/.pnpm/content-type@3.1.1/node_modules/content-type/dist/index.js
/*!
* content-type
* Copyright(c) 2015 Douglas Christopher Wilson
* MIT Licensed
*/
var SP = 32;
var HTAB = 9;
var SEMI = 59;
var EQ = 61;
var DQUOTE = 34;
var BSLASH = 92;
var COMMA = 44;
var LOWER_CASE = 1;
var OWS = 2;
var SEMI_FLAG = 4;
var COMMA_FLAG = 8;
var TOKEN_FLAG = 16;
var NON_ASCII = 65280;
var CASE_FLAGS = 65281;
/**
* Character flags used to normalize HTTP field values while scanning.
* Out-of-range reads intentionally coerce to zero in bitwise expressions.
*/
var CHAR_MAP = /* @__PURE__ */ new Uint8Array(256);
CHAR_MAP[HTAB] |= OWS;
CHAR_MAP[SP] |= OWS;
CHAR_MAP[SEMI] |= SEMI_FLAG;
CHAR_MAP[COMMA] |= COMMA_FLAG;
for (let code = 128; code <= 255; code++) CHAR_MAP[code] |= LOWER_CASE;
for (const char of "!#$%&'*+-.^_`|~") CHAR_MAP[char.charCodeAt(0)] |= TOKEN_FLAG;
for (let code = 48; code <= 57; code++) CHAR_MAP[code] |= TOKEN_FLAG;
for (let code = 65; code <= 90; code++) CHAR_MAP[code] |= 17;
for (let code = 97; code <= 122; code++) CHAR_MAP[code] |= TOKEN_FLAG;
/**
* Null object perf optimization. Faster than `Object.create(null)` and `{ __proto__: null }`.
*/
var NullObject = /* @__PURE__ */ (() => {
	const C = function() {};
	C.prototype = Object.create(null);
	return C;
})();
/**
* Parse a `Content-Type` header.
*/
function parse$1(header, options) {
	const stopFlags = SEMI_FLAG | ((options === null || options === void 0 ? void 0 : options.comma) === true ? COMMA_FLAG : 0);
	const len = header.length;
	let valueStart = (options === null || options === void 0 ? void 0 : options.start) ?? 0;
	while ((CHAR_MAP[header.charCodeAt(valueStart)] & OWS) !== 0) valueStart++;
	let index = valueStart;
	let typeFlags = 0;
	let whitespace = -1;
	let stop = (options === null || options === void 0 ? void 0 : options.parameters) === false ? COMMA_FLAG : 0;
	while (index < len) {
		const code = header.charCodeAt(index);
		const flags = CHAR_MAP[code];
		if ((flags & stopFlags) !== 0) {
			stop |= flags & COMMA_FLAG;
			break;
		}
		if ((flags & OWS) !== 0) {
			if (whitespace === -1) whitespace = index;
		} else whitespace = -1;
		typeFlags |= code & NON_ASCII | flags;
		index++;
	}
	const valueEnd = whitespace === -1 ? index : whitespace;
	const value = header.slice(valueStart, valueEnd);
	const type = (typeFlags & CASE_FLAGS) === 0 ? value : value.toLowerCase();
	if (index === len || stop !== 0) return {
		type,
		index,
		parameters: new NullObject()
	};
	return parseParameters(header, type, index, len, stopFlags);
}
/**
* Parses the parameters of a `Content-Type` header starting at the given index.
*/
function parseParameters(header, type, index, len, stopFlags) {
	const parameters = new NullObject();
	parameter: while (index < len) {
		index++;
		while ((CHAR_MAP[header.charCodeAt(index)] & OWS) !== 0) index++;
		const keyStart = index;
		let keyFlags = 0;
		let keyWhitespace = -1;
		while (index < len) {
			const code = header.charCodeAt(index);
			const flags = CHAR_MAP[code];
			if ((flags & stopFlags) !== 0) {
				if ((flags & COMMA_FLAG) !== 0) break parameter;
				continue parameter;
			}
			if (code === EQ) {
				const keyEnd = keyWhitespace === -1 ? index : keyWhitespace;
				const value = header.slice(keyStart, keyEnd);
				const key = (keyFlags & CASE_FLAGS) === 0 ? value : value.toLowerCase();
				index++;
				while ((CHAR_MAP[header.charCodeAt(index)] & OWS) !== 0) index++;
				if (index < len && header.charCodeAt(index) === DQUOTE) {
					const quotedStart = ++index;
					let escaped = false;
					while (index < len) {
						const code = header.charCodeAt(index);
						if (code === DQUOTE) {
							if (parameters[key] === void 0) parameters[key] = escaped ? unescapeQuotedPairs(header, quotedStart, index) : header.slice(quotedStart, index);
							index++;
							let stop = 0;
							while (index < len) {
								const flags = CHAR_MAP[header.charCodeAt(index)];
								if ((flags & stopFlags) !== 0) {
									stop = flags & COMMA_FLAG;
									break;
								}
								index++;
							}
							if (stop !== 0) break parameter;
							continue parameter;
						}
						if (code === BSLASH && index + 1 < len) {
							escaped = true;
							index += 2;
							continue;
						}
						index++;
					}
					continue parameter;
				}
				const valueStart = index;
				let stop = 0;
				let valueWhitespace = -1;
				while (index < len) {
					const flags = CHAR_MAP[header.charCodeAt(index)];
					if ((flags & stopFlags) !== 0) {
						stop = flags & COMMA_FLAG;
						break;
					}
					if ((flags & OWS) !== 0) {
						if (valueWhitespace === -1) valueWhitespace = index;
					} else valueWhitespace = -1;
					index++;
				}
				if (parameters[key] === void 0) {
					const valueEnd = valueWhitespace === -1 ? index : valueWhitespace;
					parameters[key] = header.slice(valueStart, valueEnd);
				}
				if (stop !== 0) break parameter;
				continue parameter;
			}
			if ((flags & OWS) !== 0) {
				if (keyWhitespace === -1) keyWhitespace = index;
			} else keyWhitespace = -1;
			keyFlags |= code & NON_ASCII | flags;
			index++;
		}
	}
	return {
		type,
		index,
		parameters
	};
}
/**
* Remove backslashes from quoted pairs in a known-terminated quoted string body.
*/
function unescapeQuotedPairs(str, start, end) {
	let result = "";
	for (let index = start; index < end; index++) if (str.charCodeAt(index) === BSLASH) {
		result += str.slice(start, index);
		start = ++index;
	}
	return result + str.slice(start, end);
}
// ../../../node_modules/.pnpm/media-typer@2.0.0/node_modules/media-typer/dist/index.js
var typeRegExp = /^[A-Za-z0-9][A-Za-z0-9!#$&^_-]{0,126}\/[A-Za-z0-9][A-Za-z0-9!#$&^_.+-]{0,126}$/;
/**
* Parse media type to object.
*/
function parse(str) {
	if (!typeRegExp.test(str)) throw new TypeError(`Invalid media type: ${str}`);
	const slashIndex = str.indexOf("/");
	const type = str.slice(0, slashIndex).toLowerCase();
	let subtype = str.slice(slashIndex + 1).toLowerCase();
	let suffix;
	const index = subtype.lastIndexOf("+");
	if (index !== -1) {
		suffix = subtype.slice(index + 1);
		subtype = subtype.slice(0, index);
	}
	return {
		type,
		subtype,
		suffix
	};
}
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/aiff/AiffLoader.js
var aiffParserLoader = {
	parserType: "aiff",
	extensions: [
		".aif",
		"aiff",
		"aifc"
	],
	mimeTypes: [
		"audio/aiff",
		"audio/aif",
		"audio/aifc",
		"application/aiff"
	],
	async load() {
		return (await require_preload_helper.__vitePreload(async () => {
			const { AIFFParser } = await Promise.resolve().then(() => require("./AiffParser.js"));
			return { AIFFParser };
		}, void 0, {}.url)).AIFFParser;
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/apev2/Apev2Loader.js
var apeParserLoader = {
	parserType: "apev2",
	extensions: [".ape"],
	mimeTypes: ["audio/ape", "audio/monkeys-audio"],
	async load() {
		return (await require_preload_helper.__vitePreload(async () => {
			const { APEv2Parser } = await Promise.resolve().then(() => require("./APEv2Parser.js"));
			return { APEv2Parser };
		}, void 0, {}.url)).APEv2Parser;
	}
};
var apeTagLoader = {
	parserType: "ape-tag",
	leadingHeader: true,
	extensions: [],
	mimeTypes: [],
	async load() {
		return (await require_preload_helper.__vitePreload(async () => {
			const { APEv2TagParser } = await Promise.resolve().then(() => require("./APEv2Parser.js"));
			return { APEv2TagParser };
		}, void 0, {}.url)).APEv2TagParser;
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/asf/AsfLoader.js
var asfParserLoader = {
	parserType: "asf",
	extensions: [
		".asf",
		".wma",
		".wmv"
	],
	mimeTypes: [
		"audio/ms-wma",
		"video/ms-wmv",
		"audio/ms-asf",
		"video/ms-asf",
		"application/vnd.ms-asf"
	],
	async load() {
		return (await require_preload_helper.__vitePreload(async () => {
			const { AsfParser } = await Promise.resolve().then(() => require("./AsfParser.js"));
			return { AsfParser };
		}, void 0, {}.url)).AsfParser;
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/caf/CafLoader.js
var cafParserLoader = {
	parserType: "caf",
	extensions: [".caf", ".caff"],
	mimeTypes: ["audio/caf", "application/caf"],
	async load() {
		return (await require_preload_helper.__vitePreload(async () => {
			const { CafParser } = await Promise.resolve().then(() => require("./CafParser.js"));
			return { CafParser };
		}, void 0, {}.url)).CafParser;
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/lrc/LyricsParser.js
var TIMESTAMP_REGEX = /\[(\d{2}):(\d{2})\.(\d{2,3})]/;
var LyricsContentError = class extends require_BasicParser.makeUnexpectedFileContentError("lyrics") {};
function parseLyrics(input, maxLines = require_BasicParser.defaultMaxMetadataEntries) {
	if (TIMESTAMP_REGEX.test(input)) return parseLrc(input, maxLines);
	return toUnsyncedLyrics(input);
}
/**
* Complete a reader-produced lyrics value with the fields required by
* `ILyricsTag`. ID3 USLT/ULT values are plain comments before this step.
*/
function normalizeLyricsTag(lyrics) {
	return {
		...lyrics,
		contentType: lyrics.contentType ?? LyricsContentType.lyrics,
		timeStampFormat: lyrics.timeStampFormat ?? TimestampFormat.notSynchronized,
		syncText: lyrics.syncText ?? []
	};
}
function toUnsyncedLyrics(lyrics) {
	return {
		contentType: LyricsContentType.lyrics,
		timeStampFormat: TimestampFormat.notSynchronized,
		text: lyrics.trim(),
		syncText: []
	};
}
/**
* Parse LRC (Lyrics) formatted text
* Ref: https://en.wikipedia.org/wiki/LRC_(file_format)
* @param lrcString
*/
function parseLrc(lrcString, maxLines = require_BasicParser.defaultMaxMetadataEntries) {
	let lineCount = 1;
	for (let offset = lrcString.indexOf("\n"); offset >= 0; offset = lrcString.indexOf("\n", offset + 1)) ++lineCount;
	if (lineCount > maxLines) throw new LyricsContentError(`Line count ${lineCount} exceeds entry limit ${maxLines}`);
	const lines = lrcString.split("\n");
	const syncText = [];
	for (const line of lines) {
		const match = line.match(TIMESTAMP_REGEX);
		if (match) {
			const minutes = Number.parseInt(match[1], 10);
			const seconds = Number.parseInt(match[2], 10);
			const ms = match[3].length === 3 ? Number.parseInt(match[3], 10) : Number.parseInt(match[3], 10) * 10;
			const timestamp = (minutes * 60 + seconds) * 1e3 + ms;
			const text = line.replace(TIMESTAMP_REGEX, "").trim();
			syncText.push({
				timestamp,
				text
			});
		}
	}
	return {
		contentType: LyricsContentType.lyrics,
		timeStampFormat: TimestampFormat.milliseconds,
		text: syncText.map((line) => line.text).join("\n"),
		syncText
	};
}
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/common/GenericTagMapper.js
var CommonTagMapper = class {
	static maxRatingScore = 1;
	static toIntOrNull(str) {
		const cleaned = Number.parseInt(str, 10);
		return Number.isNaN(cleaned) ? null : cleaned;
	}
	static normalizeTrack(origVal) {
		const split = origVal.toString().split("/", 2);
		return {
			no: Number.parseInt(split[0], 10) || null,
			of: Number.parseInt(split[1], 10) || null
		};
	}
	tagTypes;
	tagMap;
	constructor(tagTypes, tagMap) {
		this.tagTypes = tagTypes;
		this.tagMap = tagMap;
	}
	/**
	* Process and set common tags
	* write common tags to
	* @param tag Native tag
	* @param warnings Register warnings
	* @return common name
	*/
	mapGenericTag(tag, warnings) {
		tag = {
			id: tag.id,
			value: tag.value
		};
		this.postMap(tag, warnings);
		const id = this.getCommonName(tag.id);
		return id ? {
			id,
			value: tag.value
		} : null;
	}
	/**
	* Convert native tag key to common tag key
	* @param tag Native header tag
	* @return common tag name (alias)
	*/
	getCommonName(tag) {
		return Object.hasOwn(this.tagMap, tag) ? this.tagMap[tag] : void 0;
	}
	/**
	* Handle post mapping exceptions / correction
	* @param tag Tag e.g. {"©alb", "Buena Vista Social Club")
	* @param warnings Used to register warnings
	*/
	postMap(_tag, _warnings) {}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/aiff/AiffTagMap.js
/**
* ID3v1 tag mappings
*/
var tagMap = {
	NAME: "title",
	AUTH: "artist",
	"(c) ": "copyright",
	ANNO: "comments"
};
var AiffTagMapper = class extends CommonTagMapper {
	constructor() {
		super(["AIFF"], tagMap);
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/common/CaseInsensitiveTagMap.js
var CaseInsensitiveTagMap = class extends CommonTagMapper {
	constructor(tagTypes, tagMap) {
		const upperCaseMap = {};
		for (const [tag, commonName] of Object.entries(tagMap)) upperCaseMap[tag.toUpperCase()] = commonName;
		super(tagTypes, upperCaseMap);
	}
	/**
	* @tag  Native header tag
	* @return common tag name (alias)
	*/
	getCommonName(tag) {
		return super.getCommonName(tag.toUpperCase());
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/apev2/APEv2TagMapper.js
/**
* APEv2 tag mappings
*/
var apev2TagMap = {
	MUSICBRAINZ_COMPOSERID: "mbComposerId",
	MUSICBRAINZ_ORIGINALARTISTID: "mbOriginalArtistId",
	MUSICBRAINZ_ORIGINALALBUMID: "mbOriginalReleaseId",
	DIRECTOR: "directors",
	ORIGINALFILENAME: "originalFilename",
	ITUNES_CDDB_1: "itunesCddb1",
	REPLAYGAIN_ALBUM_RANGE: "replayGainAlbumRange",
	REPLAYGAIN_TRACK_RANGE: "replayGainTrackRange",
	REPLAYGAIN_REFERENCE_LOUDNESS: "replayGainReferenceLoudness",
	Title: "title",
	Artist: "artist",
	Artists: "artists",
	"Album Artist": "albumArtist",
	Key: "key",
	"Original Artist": "originalArtist",
	Originalalbum: "originalAlbum",
	MOVEMENTNAME: "movement",
	MOVEMENT: "movementNumber",
	MOVEMENTNUMBER: "movementNumber",
	MOVEMENTTOTAL: "movementTotal",
	SHOWMOVEMENT: "showMovement",
	"Album Artists": "albumArtists",
	ALBUMARTISTS: "albumArtists",
	Album: "album",
	Year: "date",
	Date: "date",
	Originalyear: "originalYear",
	Originaldate: "originalDate",
	Releasedate: "releaseDate",
	Comment: "comments",
	Track: "trackNumber",
	Disc: "discNumber",
	DISCNUMBER: "discNumber",
	Genre: "genres",
	"Cover Art (Front)": "picture",
	"Cover Art (Back)": "picture",
	Composer: "composers",
	Lyrics: "lyrics",
	ALBUMSORT: "albumSort",
	TITLESORT: "titleSort",
	WORK: "work",
	ARTISTSORT: "artistSort",
	ALBUMARTISTSORT: "albumArtistSort",
	COMPOSERSORT: "composerSort",
	Lyricist: "lyricists",
	Writer: "writers",
	Conductor: "conductors",
	Performer: "performer:instrument",
	MixArtist: "remixers",
	Arranger: "arrangers",
	Engineer: "engineers",
	Producer: "producers",
	DJMixer: "djMixers",
	Mixer: "mixers",
	Label: "labels",
	Grouping: "grouping",
	Subtitle: "subtitles",
	DiscSubtitle: "discSubtitle",
	Compilation: "compilation",
	BPM: "bpm",
	Mood: "mood",
	Media: "media",
	CatalogNumber: "catalogNumber",
	MUSICBRAINZ_ALBUMSTATUS: "releaseStatus",
	MUSICBRAINZ_ALBUMTYPE: "releaseType",
	RELEASECOUNTRY: "releaseCountry",
	Script: "script",
	Language: "language",
	Copyright: "copyright",
	LICENSE: "license",
	EncodedBy: "encodedBy",
	EncoderSettings: "encoderSettings",
	Barcode: "barcode",
	ISRC: "isrcs",
	ASIN: "asin",
	musicbrainz_trackid: "mbRecordingId",
	musicbrainz_releasetrackid: "mbReleaseTrackId",
	MUSICBRAINZ_ALBUMID: "mbReleaseId",
	MUSICBRAINZ_ARTISTID: "mbArtistId",
	MUSICBRAINZ_ALBUMARTISTID: "mbAlbumArtistId",
	MUSICBRAINZ_RELEASEGROUPID: "mbReleaseGroupId",
	MUSICBRAINZ_WORKID: "mbWorkId",
	MUSICBRAINZ_TRMID: "mbTrmId",
	MUSICBRAINZ_DISCID: "mbDiscId",
	Acoustid_Id: "acoustId",
	ACOUSTID_FINGERPRINT: "acoustIdFingerprint",
	MUSICIP_PUID: "musicIpPuid",
	Weblink: "website",
	REPLAYGAIN_TRACK_GAIN: "replayGainTrackGain",
	REPLAYGAIN_TRACK_PEAK: "replayGainTrackPeak",
	REPLAYGAIN_ALBUM_GAIN: "replayGainAlbumGain",
	REPLAYGAIN_ALBUM_PEAK: "replayGainAlbumPeak",
	MP3GAIN_ALBUM_MINMAX: "replayGainAlbumMinMax",
	MP3GAIN_MINMAX: "replayGainTrackMinMax",
	MP3GAIN_UNDO: "replayGainUndo"
};
var APEv2TagMapper = class extends CaseInsensitiveTagMap {
	constructor() {
		super(["APEv2"], apev2TagMap);
	}
	postMap(tag) {
		const key = tag.id.toUpperCase();
		if ((key === "COVER ART (FRONT)" || key === "COVER ART (BACK)") && typeof tag.value === "object" && tag.value !== null) tag.value.type = key === "COVER ART (FRONT)" ? "Cover (front)" : "Cover (back)";
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/asf/AsfTagMapper.js
/**
* ASF Metadata tag mappings.
* See http://msdn.microsoft.com/en-us/library/ms867702.aspx
*/
var asfTagMap = {
	"MusicBrainz/Composer Id": "mbComposerId",
	"MusicBrainz/Original Artist Id": "mbOriginalArtistId",
	"MusicBrainz/Original Album Id": "mbOriginalReleaseId",
	"WM/Director": "directors",
	"WM/OriginalFilename": "originalFilename",
	REPLAYGAIN_ALBUM_RANGE: "replayGainAlbumRange",
	replaygain_album_range: "replayGainAlbumRange",
	REPLAYGAIN_TRACK_RANGE: "replayGainTrackRange",
	replaygain_track_range: "replayGainTrackRange",
	REPLAYGAIN_REFERENCE_LOUDNESS: "replayGainReferenceLoudness",
	replaygain_reference_loudness: "replayGainReferenceLoudness",
	Title: "title",
	Author: "artist",
	"WM/AlbumArtist": "albumArtist",
	"WM/ALBUMARTISTS": "albumArtists",
	"WM/AlbumArtists": "albumArtists",
	"WM/AlbumTitle": "album",
	"WM/Year": "date",
	"WM/OriginalReleaseTime": "originalDate",
	"WM/OriginalReleaseYear": "originalYear",
	Description: "comments",
	"WM/TrackNumber": "trackNumber",
	TotalTracks: "trackTotal",
	"WM/PartOfSet": "discNumber",
	"WM/Genre": "genres",
	"WM/Composer": "composers",
	"WM/Lyrics_Synchronised": "lyrics",
	"WM/Lyrics": "lyrics",
	"WM/AlbumSortOrder": "albumSort",
	"WM/TitleSortOrder": "titleSort",
	"WM/ArtistSortOrder": "artistSort",
	"WM/AlbumArtistSortOrder": "albumArtistSort",
	"WM/ComposerSortOrder": "composerSort",
	"WM/Writer": "lyricists",
	"WM/Conductor": "conductors",
	"WM/ModifiedBy": "remixers",
	"WM/Engineer": "engineers",
	"WM/Producer": "producers",
	"WM/DJMixer": "djMixers",
	"WM/Mixer": "mixers",
	"WM/Publisher": "labels",
	"WM/ContentGroupDescription": "grouping",
	"WM/SubTitle": "subtitles",
	"WM/SetSubTitle": "discSubtitle",
	REPLAYGAIN_TRACK_GAIN: "replayGainTrackGain",
	REPLAYGAIN_TRACK_PEAK: "replayGainTrackPeak",
	REPLAYGAIN_ALBUM_GAIN: "replayGainAlbumGain",
	REPLAYGAIN_ALBUM_PEAK: "replayGainAlbumPeak",
	replaygain_track_gain: "replayGainTrackGain",
	replaygain_track_peak: "replayGainTrackPeak",
	replaygain_album_gain: "replayGainAlbumGain",
	replaygain_album_peak: "replayGainAlbumPeak",
	"WM/IsCompilation": "compilation",
	"WM/SharedUserRating": "rating",
	POPULARIMETER: "rating",
	"WM/BeatsPerMinute": "bpm",
	"WM/Mood": "mood",
	"WM/Media": "media",
	"WM/CatalogNo": "catalogNumber",
	"MusicBrainz/Album Status": "releaseStatus",
	"MusicBrainz/Album Type": "releaseType",
	"MusicBrainz/Album Release Country": "releaseCountry",
	"WM/Script": "script",
	"WM/Language": "language",
	Copyright: "copyright",
	LICENSE: "license",
	"WM/EncodedBy": "encodedBy",
	"WM/EncodingSettings": "encoderSettings",
	"WM/Barcode": "barcode",
	"WM/ISRC": "isrcs",
	"MusicBrainz/Track Id": "mbRecordingId",
	"MusicBrainz/Release Track Id": "mbReleaseTrackId",
	"MusicBrainz/Album Id": "mbReleaseId",
	"MusicBrainz/Artist Id": "mbArtistId",
	"MusicBrainz/Album Artist Id": "mbAlbumArtistId",
	"MusicBrainz/Release Group Id": "mbReleaseGroupId",
	"MusicBrainz/Work Id": "mbWorkId",
	"MusicBrainz/TRM Id": "mbTrmId",
	"MusicBrainz/Disc Id": "mbDiscId",
	"Acoustid/Id": "acoustId",
	"Acoustid/Fingerprint": "acoustIdFingerprint",
	"MusicIP/PUID": "musicIpPuid",
	"WM/ARTISTS": "artists",
	ARTISTS: "artists",
	"WM/InitialKey": "key",
	ASIN: "asin",
	"WM/Work": "work",
	"WM/AuthorURL": "website",
	"WM/Picture": "picture"
};
var AsfTagMapper = class AsfTagMapper extends CommonTagMapper {
	static toRating(rating) {
		const value = typeof rating === "number" ? rating : Number.parseFloat(rating);
		if (!Number.isFinite(value) || value <= 0) return { rating: void 0 };
		return { rating: value / 99 };
	}
	constructor() {
		super(["asf"], asfTagMap);
	}
	postMap(tag, warnings) {
		if (/^replayGain(Track|Album)(Gain|Peak)$/.test(this.getCommonName(tag.id) ?? "")) {
			const value = typeof tag.value === "string" ? tag.value.trim().match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)\s*(dB)?$/i) : null;
			const normalized = value ? `${value[1]}${value[2] ? " dB" : ""}` : void 0;
			const ratio = normalized ? toRatio(normalized) : void 0;
			if (!ratio || !Number.isFinite(ratio.ratio) || Number.isNaN(ratio.dB)) {
				warnings.addWarning(`Invalid ASF ReplayGain value for ${tag.id}`);
				tag.id = "";
			} else tag.value = normalized;
		}
		if (tag.id === "WM/Lyrics_Synchronised" && typeof tag.value !== "string") {
			warnings.addWarning("Unsupported binary ASF synchronized lyrics");
			tag.id = "";
		}
		switch (tag.id) {
			case "POPULARIMETER": {
				const [email, rating] = tag.value.split("|", 2);
				const value = Number(rating);
				const valid = /^\d+$/.test(rating) && Number.isInteger(value) && value >= 0 && value <= 255;
				if (!valid) warnings.addWarning(`Invalid ASF POPULARIMETER rating: ${rating}`);
				tag.value = {
					source: email,
					rating: valid && value > 0 ? (value - 1) / 254 * CommonTagMapper.maxRatingScore : void 0
				};
				break;
			}
			case "WM/SharedUserRating": {
				const keys = tag.id.split(":", 2);
				tag.value = AsfTagMapper.toRating(tag.value);
				tag.id = keys[0];
				break;
			}
		}
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/caf/CafTagMap.js
var infoTagMap = {
	tempo: "bpm",
	"key signature": "key",
	artist: "artist",
	album: "album",
	"track number": "trackNumber",
	year: "year",
	composer: "composers",
	lyricist: "lyricists",
	genre: "genres",
	title: "title",
	"recorded date": "date",
	comments: "comments",
	copyright: "copyright",
	"source encoder": "encoderSettings",
	"encoding application": "encodedBy"
};
var commaSeparatedKeys = /* @__PURE__ */ new Set([
	"artist",
	"composer",
	"lyricist",
	"genre"
]);
var CafTagMapper = class extends CommonTagMapper {
	constructor() {
		super(["CAF"], infoTagMap);
	}
	mapGenericTag(tag, warnings) {
		if (commaSeparatedKeys.has(tag.id) && typeof tag.value === "string") tag = {
			id: tag.id,
			value: tag.value.split(",").map((value) => value.trim()).filter((value) => value.length > 0)
		};
		return super.mapGenericTag(tag, warnings);
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/id3v1/ID3v1TagMap.js
/**
* ID3v1 tag mappings
*/
var id3v1TagMap = {
	title: "title",
	artist: "artist",
	album: "album",
	year: "year",
	comment: "comments",
	track: "trackNumber",
	genre: "genres"
};
var ID3v1TagMapper = class extends CommonTagMapper {
	constructor() {
		super(["ID3v1"], id3v1TagMap);
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/id3v2/ID3v22TagMapper.js
/**
* ID3v2.2 tag mappings
*/
var id3v22TagMap = {
	TT2: "title",
	TP1: "artist",
	TP2: "albumArtist",
	TAL: "album",
	TYE: "year",
	COM: "comments",
	ULT: "lyrics",
	"IPL:arranger": "arrangers",
	"IPL:engineer": "engineers",
	"IPL:producer": "producers",
	"IPL:DJ-mix": "djMixers",
	"IPL:mix": "mixers",
	TRK: "trackNumber",
	TPA: "discNumber",
	TCO: "genres",
	PIC: "picture",
	TCM: "composers",
	TOR: "originalDate",
	TOT: "originalAlbum",
	TXT: "lyricists",
	TP3: "conductors",
	TPB: "labels",
	TT1: "grouping",
	TT3: "subtitles",
	TLA: "language",
	TCR: "copyright",
	WCP: "license",
	TEN: "encodedBy",
	TSS: "encoderSettings",
	WAR: "website",
	PCS: "podcast",
	TCP: "compilation",
	TDR: "date",
	TS2: "albumArtistSort",
	TSA: "albumSort",
	TSC: "composerSort",
	TSP: "artistSort",
	TST: "titleSort",
	WFD: "podcastUrl",
	TBP: "bpm",
	GP1: "grouping"
};
var ID3v22TagMapper = class extends CaseInsensitiveTagMap {
	constructor() {
		super(["ID3v2.2"], id3v22TagMap);
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/id3v2/ID3v24TagMapper.js
/**
* ID3v2.3/ID3v2.4 tag mappings
*/
var id3v24TagMap = {
	"TXXX:MusicBrainz Composer Id": "mbComposerId",
	"TXXX:MusicBrainz Original Artist Id": "mbOriginalArtistId",
	"TXXX:MusicBrainz Original Album Id": "mbOriginalReleaseId",
	"TXXX:DIRECTOR": "directors",
	TOFN: "originalFilename",
	"TXXX:iTunes_CDDB_1": "itunesCddb1",
	"TXXX:REPLAYGAIN_ALBUM_RANGE": "replayGainAlbumRange",
	"TXXX:REPLAYGAIN_TRACK_RANGE": "replayGainTrackRange",
	"TXXX:REPLAYGAIN_REFERENCE_LOUDNESS": "replayGainReferenceLoudness",
	"TXXX:WORK": "work",
	"TXXX:TECHNICIAN": "technicians",
	"TXXX:LONGDESCRIPTION": "longDescription",
	"TXXX:TVSHOW": "tvShow",
	"TXXX:TVSHOWSORT": "tvShowSort",
	"TXXX:TVSEASON": "tvSeason",
	"TXXX:TVEPISODE": "tvEpisode",
	"TXXX:TVEPISODEID": "tvEpisodeId",
	"TXXX:TVNETWORK": "tvNetwork",
	"TXXX:GAPLESS": "gapless",
	"TXXX:PERFORMER": "performer:instrument",
	"TXXX:PERFORMER:INSTRUMENT": "performer:instrument",
	"TXXX:NOTES": "notes",
	"TXXX:HDVIDEO": "hdVideo",
	"TXXX:SHOWMOVEMENT": "showMovement",
	"TXXX:STIK": "stik",
	TIT2: "title",
	TPE1: "artist",
	"TXXX:Artists": "artists",
	TPE2: "albumArtist",
	"TXXX:ALBUMARTISTS": "albumArtists",
	TALB: "album",
	TDRV: "date",
	/**
	* Original release year
	*/
	TORY: "originalYear",
	TPOS: "discNumber",
	TCON: "genres",
	APIC: "picture",
	TCOM: "composers",
	USLT: "lyrics",
	TSOA: "albumSort",
	TSOT: "titleSort",
	TOAL: "originalAlbum",
	TSOP: "artistSort",
	TSO2: "albumArtistSort",
	TSOC: "composerSort",
	TEXT: "lyricists",
	"TXXX:Writer": "writers",
	TPE3: "conductors",
	TPE4: "remixers",
	"IPLS:arranger": "arrangers",
	"IPLS:engineer": "engineers",
	"IPLS:producer": "producers",
	"IPLS:DJ-mix": "djMixers",
	"IPLS:mix": "mixers",
	TPUB: "labels",
	TIT1: "grouping",
	TIT3: "subtitles",
	TRCK: "trackNumber",
	TCMP: "compilation",
	POPM: "rating",
	TBPM: "bpm",
	TMED: "media",
	"TXXX:CATALOGNUMBER": "catalogNumber",
	"TXXX:MusicBrainz Album Status": "releaseStatus",
	"TXXX:MusicBrainz Album Type": "releaseType",
	/**
	* Release country as documented: https://picard.musicbrainz.org/docs/mappings/#cite_note-0
	*/
	"TXXX:MusicBrainz Album Release Country": "releaseCountry",
	/**
	* Release country as implemented // ToDo: report
	*/
	"TXXX:RELEASECOUNTRY": "releaseCountry",
	"TXXX:SCRIPT": "script",
	TLAN: "language",
	TCOP: "copyright",
	"TXXX:LICENSE": "license",
	WCOP: "license",
	TENC: "encodedBy",
	TSSE: "encoderSettings",
	"TXXX:BARCODE": "barcode",
	"TXXX:ISRC": "isrcs",
	TSRC: "isrcs",
	"TXXX:ASIN": "asin",
	"TXXX:originalyear": "originalYear",
	"UFID:http://musicbrainz.org": "mbRecordingId",
	"TXXX:MusicBrainz Release Track Id": "mbReleaseTrackId",
	"TXXX:MusicBrainz Album Id": "mbReleaseId",
	"TXXX:MusicBrainz Artist Id": "mbArtistId",
	"TXXX:MusicBrainz Album Artist Id": "mbAlbumArtistId",
	"TXXX:MusicBrainz Release Group Id": "mbReleaseGroupId",
	"TXXX:MusicBrainz Work Id": "mbWorkId",
	"TXXX:MusicBrainz TRM Id": "mbTrmId",
	"TXXX:MusicBrainz Disc Id": "mbDiscId",
	"TXXX:ACOUSTID_ID": "acoustId",
	"TXXX:Acoustid Id": "acoustId",
	"TXXX:Acoustid Fingerprint": "acoustIdFingerprint",
	"TXXX:MusicIP PUID": "musicIpPuid",
	"TXXX:MusicMagic Fingerprint": "musicIpFingerprint",
	WOAR: "website",
	TDRC: "date",
	TYER: "year",
	TDOR: "originalDate",
	"TIPL:arranger": "arrangers",
	"TIPL:engineer": "engineers",
	"TIPL:producer": "producers",
	"TIPL:DJ-mix": "djMixers",
	"TIPL:mix": "mixers",
	TMOO: "mood",
	SYLT: "lyrics",
	TSST: "discSubtitle",
	TKEY: "key",
	COMM: "comments",
	TOPE: "originalArtist",
	"PRIV:AverageLevel": "averageLevel",
	"PRIV:PeakValue": "peakLevel",
	"PRIV:PeakLevel": "peakLevel",
	"TXXX:DISCOGS_ARTIST_ID": "discogsArtistId",
	"TXXX:DISCOGS_ARTISTS": "artists",
	"TXXX:DISCOGS_ARTIST_NAME": "artists",
	"TXXX:DISCOGS_ALBUM_ARTISTS": "albumArtists",
	"TXXX:DISCOGS_CATALOG": "catalogNumber",
	"TXXX:DISCOGS_COUNTRY": "releaseCountry",
	"TXXX:DISCOGS_DATE": "originalDate",
	"TXXX:DISCOGS_LABEL": "labels",
	"TXXX:DISCOGS_LABEL_ID": "discogsLabelId",
	"TXXX:DISCOGS_MASTER_RELEASE_ID": "discogsMasterReleaseId",
	"TXXX:DISCOGS_RATING": "discogsRating",
	"TXXX:DISCOGS_RELEASED": "date",
	"TXXX:DISCOGS_RELEASE_ID": "discogsReleaseId",
	"TXXX:DISCOGS_VOTES": "discogsVotes",
	"TXXX:CATALOGID": "catalogNumber",
	"TXXX:STYLE": "genres",
	"TXXX:REPLAYGAIN_TRACK_PEAK": "replayGainTrackPeak",
	"TXXX:REPLAYGAIN_TRACK_GAIN": "replayGainTrackGain",
	"TXXX:REPLAYGAIN_ALBUM_PEAK": "replayGainAlbumPeak",
	"TXXX:REPLAYGAIN_ALBUM_GAIN": "replayGainAlbumGain",
	"TXXX:MP3GAIN_MINMAX": "replayGainTrackMinMax",
	"TXXX:MP3GAIN_ALBUM_MINMAX": "replayGainAlbumMinMax",
	"TXXX:MP3GAIN_UNDO": "replayGainUndo",
	MVNM: "movement",
	MVIN: "movementNumber",
	PCST: "podcast",
	TCAT: "categories",
	TDES: "description",
	TDRL: "releaseDate",
	TGID: "podcastId",
	TKWD: "keywords",
	WFED: "podcastUrl",
	GRP1: "grouping",
	PCNT: "playCounter"
};
var ID3v24TagMapper = class ID3v24TagMapper extends CaseInsensitiveTagMap {
	static toRating(popm) {
		return {
			source: popm.email,
			rating: popm.rating > 0 ? (popm.rating - 1) / 254 * CommonTagMapper.maxRatingScore : void 0
		};
	}
	constructor() {
		super(["ID3v2.3", "ID3v2.4"], id3v24TagMap);
	}
	/**
	* Handle post mapping exceptions / correction
	* @param tag to post map
	* @param warnings Wil be used to register (collect) warnings
	*/
	postMap(tag, warnings) {
		switch (tag.id) {
			case "UFID":
				{
					const idTag = tag.value;
					if (idTag.owner_identifier === "http://musicbrainz.org") {
						tag.id += `:${idTag.owner_identifier}`;
						tag.value = decodeString(idTag.identifier, "latin1");
					}
				}
				break;
			case "PRIV":
				{
					const customTag = tag.value;
					switch (customTag.owner_identifier) {
						case "AverageLevel":
						case "PeakValue":
						case "PeakLevel":
							tag.id += `:${customTag.owner_identifier}`;
							tag.value = customTag.data.length === 4 ? require_BasicParser.UINT32_LE.get(customTag.data, 0) : null;
							if (tag.value === null) warnings.addWarning(`Failed to parse PRIV:${customTag.owner_identifier}`);
							break;
						default: warnings.addWarning(`Unknown PRIV owner-identifier: ${customTag.owner_identifier.slice(0, 128)}`);
					}
				}
				break;
			case "POPM": tag.value = ID3v24TagMapper.toRating(tag.value);
		}
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/matroska/MatroskaTagMapper.js
/**
* EBML Tag map
*/
var ebmlTagMap = {
	"segment:title": "title",
	"album:ARTIST": "albumArtist",
	"album:ARTISTSORT": "albumArtistSort",
	"album:TITLE": "album",
	"album:DATE_RECORDED": "originalDate",
	"album:DATE_RELEASED": "releaseDate",
	"album:PART_NUMBER": "discNumber",
	"album:TOTAL_PARTS": "trackTotal",
	"track:ALBUM": "album",
	"track:ALBUM_ARTIST": "albumArtist",
	"track:COMPOSER": "composers",
	"track:DATE": "date",
	"track:DISC": "discNumber",
	"track:ARTIST": "artist",
	"track:ARTISTSORT": "artistSort",
	"track:TITLE": "title",
	"track:PART_NUMBER": "trackNumber",
	"track:MUSICBRAINZ_TRACKID": "mbRecordingId",
	"track:MUSICBRAINZ_ALBUMID": "mbReleaseId",
	"track:MUSICBRAINZ_ARTISTID": "mbArtistId",
	"track:PUBLISHER": "labels",
	"track:GENRE": "genres",
	"track:ENCODER": "encodedBy",
	"track:ENCODER_OPTIONS": "encoderSettings",
	"edition:TOTAL_PARTS": "discTotal",
	picture: "picture"
};
var MatroskaTagMapper = class extends CaseInsensitiveTagMap {
	constructor() {
		super(["matroska"], ebmlTagMap);
	}
	mapGenericTag(tag, warnings) {
		if (tag.id.toUpperCase() === "TRACK:DATE" && typeof tag.value !== "string") return null;
		return super.mapGenericTag(tag, warnings);
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/mp4/MP4TagMapper.js
/**
* Ref: https://github.com/sergiomb2/libmp4v2/wiki/iTunesMetadata
*/
var mp4TagMap = {
	"----:com.apple.iTunes:MusicBrainz Composer Id": "mbComposerId",
	"----:com.apple.iTunes:MusicBrainz Original Artist Id": "mbOriginalArtistId",
	"----:com.apple.iTunes:MusicBrainz Original Album Id": "mbOriginalReleaseId",
	"©dir": "directors",
	"----:com.apple.iTunes:iTunes_CDDB_1": "itunesCddb1",
	"----:com.apple.iTunes:REPLAYGAIN_ALBUM_RANGE": "replayGainAlbumRange",
	"----:com.apple.iTunes:REPLAYGAIN_TRACK_RANGE": "replayGainTrackRange",
	"----:com.apple.iTunes:REPLAYGAIN_REFERENCE_LOUDNESS": "replayGainReferenceLoudness",
	"mdta:title": "title",
	"mdta:album": "album",
	"mdta:artist": "artist",
	"mdta:album_artist": "albumArtist",
	"mdta:albumartist": "albumArtist",
	"mdta:composer": "composers",
	"mdta:date": "date",
	"mdta:comment": "comments",
	"mdta:description": "description",
	"mdta:synopsis": "longDescription",
	"mdta:genre": "genres",
	"mdta:track": "trackNumber",
	"mdta:disc": "discNumber",
	"mdta:publisher": "labels",
	"mdta:subtitle": "subtitles",
	"mdta:language": "language",
	"mdta:copyright": "copyright",
	"mdta:encoder": "encodedBy",
	"mdta:asin": "asin",
	"mdta:com.apple.quicktime.title": "title",
	"mdta:com.apple.quicktime.album": "album",
	"mdta:com.apple.quicktime.artist": "artist",
	"mdta:com.apple.quicktime.creationdate": "date",
	"mdta:com.apple.quicktime.comment": "comments",
	"mdta:com.apple.quicktime.description": "description",
	"mdta:com.apple.quicktime.genre": "genres",
	"mdta:com.apple.quicktime.copyright": "copyright",
	"©nam": "title",
	"©ART": "artist",
	aART: "albumArtist",
	/**
	* ToDo: Album artist seems to be stored here while Picard documentation says: aART
	*/
	"----:com.apple.iTunes:Band": "albumArtist",
	"©alb": "album",
	"©day": "date",
	"©cmt": "comments",
	"©com": "comments",
	trkn: "trackNumber",
	disk: "discNumber",
	"©gen": "genres",
	covr: "picture",
	"©wrt": "composers",
	"©lyr": "lyrics",
	soal: "albumSort",
	sonm: "titleSort",
	soar: "artistSort",
	soaa: "albumArtistSort",
	soco: "composerSort",
	"----:com.apple.iTunes:ALBUMARTISTS": "albumArtists",
	"----:com.apple.iTunes:LYRICIST": "lyricists",
	"----:com.apple.iTunes:CONDUCTOR": "conductors",
	"----:com.apple.iTunes:ARRANGER": "arrangers",
	"----:com.apple.iTunes:REMIXER": "remixers",
	"----:com.apple.iTunes:ENGINEER": "engineers",
	"----:com.apple.iTunes:PRODUCER": "producers",
	"----:com.apple.iTunes:DJMIXER": "djMixers",
	"----:com.apple.iTunes:MIXER": "mixers",
	"----:com.apple.iTunes:LABEL": "labels",
	"©grp": "grouping",
	"----:com.apple.iTunes:SUBTITLE": "subtitles",
	"----:com.apple.iTunes:DISCSUBTITLE": "discSubtitle",
	cpil: "compilation",
	tmpo: "bpm",
	"----:com.apple.iTunes:initialkey": "key",
	"----:com.apple.iTunes:MOOD": "mood",
	"----:com.apple.iTunes:MEDIA": "media",
	"----:com.apple.iTunes:CATALOGNUMBER": "catalogNumber",
	tvsh: "tvShow",
	tvsn: "tvSeason",
	tves: "tvEpisode",
	sosn: "tvShowSort",
	tven: "tvEpisodeId",
	tvnn: "tvNetwork",
	pcst: "podcast",
	purl: "podcastUrl",
	"----:com.apple.iTunes:MusicBrainz Album Status": "releaseStatus",
	"----:com.apple.iTunes:MusicBrainz Album Type": "releaseType",
	"----:com.apple.iTunes:MusicBrainz Album Release Country": "releaseCountry",
	"----:com.apple.iTunes:SCRIPT": "script",
	"----:com.apple.iTunes:LANGUAGE": "language",
	cprt: "copyright",
	"©cpy": "copyright",
	"----:com.apple.iTunes:LICENSE": "license",
	"©too": "encodedBy",
	pgap: "gapless",
	"----:com.apple.iTunes:BARCODE": "barcode",
	"----:com.apple.iTunes:ISRC": "isrcs",
	"----:com.apple.iTunes:ASIN": "asin",
	"----:com.apple.iTunes:NOTES": "comments",
	"----:com.apple.iTunes:MusicBrainz Track Id": "mbRecordingId",
	"----:com.apple.iTunes:MusicBrainz Release Track Id": "mbReleaseTrackId",
	"----:com.apple.iTunes:MusicBrainz Album Id": "mbReleaseId",
	"----:com.apple.iTunes:MusicBrainz Artist Id": "mbArtistId",
	"----:com.apple.iTunes:MusicBrainz Album Artist Id": "mbAlbumArtistId",
	"----:com.apple.iTunes:MusicBrainz Release Group Id": "mbReleaseGroupId",
	"----:com.apple.iTunes:MusicBrainz Work Id": "mbWorkId",
	"----:com.apple.iTunes:MusicBrainz TRM Id": "mbTrmId",
	"----:com.apple.iTunes:MusicBrainz Disc Id": "mbDiscId",
	"----:com.apple.iTunes:Acoustid Id": "acoustId",
	"----:com.apple.iTunes:Acoustid Fingerprint": "acoustIdFingerprint",
	"----:com.apple.iTunes:MusicIP PUID": "musicIpPuid",
	"----:com.apple.iTunes:fingerprint": "musicIpFingerprint",
	"----:com.apple.iTunes:replaygain_track_gain": "replayGainTrackGain",
	"----:com.apple.iTunes:replaygain_track_peak": "replayGainTrackPeak",
	"----:com.apple.iTunes:replaygain_album_gain": "replayGainAlbumGain",
	"----:com.apple.iTunes:replaygain_album_peak": "replayGainAlbumPeak",
	"----:com.apple.iTunes:replaygain_track_minmax": "replayGainTrackMinMax",
	"----:com.apple.iTunes:replaygain_album_minmax": "replayGainAlbumMinMax",
	"----:com.apple.iTunes:replaygain_undo": "replayGainUndo",
	"----:com.apple.iTunes:Movement Name": "movement",
	"----:com.apple.iTunes:Movement": "movementNumber",
	"----:com.apple.iTunes:Movement Total": "movementTotal",
	gnre: "genres",
	"----:com.apple.iTunes:ALBUMARTISTSORT": "albumArtistSort",
	"----:com.apple.iTunes:ARTISTS": "artists",
	"----:com.apple.iTunes:ORIGINALDATE": "originalDate",
	"----:com.apple.iTunes:ORIGINALYEAR": "originalYear",
	"----:com.apple.iTunes:RELEASEDATE": "releaseDate",
	"----:com.apple.iTunes:PERFORMER": "performer:instrument",
	desc: "description",
	ldes: "longDescription",
	"©mvn": "movement",
	"©mvi": "movementNumber",
	"©mvc": "movementTotal",
	"©wrk": "work",
	catg: "categories",
	egid: "podcastId",
	hdvd: "hdVideo",
	keyw: "keywords",
	shwm: "showMovement",
	stik: "stik",
	rate: "rating"
};
var tagType = "iTunes";
var MP4TagMapper = class extends CaseInsensitiveTagMap {
	constructor() {
		super([tagType], mp4TagMap);
	}
	postMap(tag, _warnings) {
		if (tag.id.toUpperCase() === "----:COM.APPLE.ITUNES:FINGERPRINT" && typeof tag.value === "string" && tag.value.startsWith("MusicMagic Fingerprint")) tag.value = tag.value.slice(22).trimStart();
		switch (tag.id) {
			case "rate": tag.value = {
				source: void 0,
				rating: Number.parseFloat(tag.value) / 100
			};
		}
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/ogg/vorbis/VorbisTagMapper.js
/**
* Vorbis tag mappings
*
* Mapping from native header format to one or possibly more 'common' entries
* The common entries aim to read the same information from different media files
* independent of the underlying format
*/
var vorbisTagMap = {
	MUSICBRAINZ_COMPOSERID: "mbComposerId",
	MUSICBRAINZ_ORIGINALARTISTID: "mbOriginalArtistId",
	MUSICBRAINZ_ORIGINALALBUMID: "mbOriginalReleaseId",
	DIRECTOR: "directors",
	ORIGINALFILENAME: "originalFilename",
	ITUNES_CDDB_1: "itunesCddb1",
	REPLAYGAIN_ALBUM_RANGE: "replayGainAlbumRange",
	REPLAYGAIN_TRACK_RANGE: "replayGainTrackRange",
	REPLAYGAIN_REFERENCE_LOUDNESS: "replayGainReferenceLoudness",
	TECHNICIAN: "technicians",
	LONGDESCRIPTION: "longDescription",
	TVSHOW: "tvShow",
	TVSHOWSORT: "tvShowSort",
	TVSEASON: "tvSeason",
	TVEPISODE: "tvEpisode",
	TVEPISODEID: "tvEpisodeId",
	TVNETWORK: "tvNetwork",
	PODCAST: "podcast",
	PODCASTURL: "podcastUrl",
	GAPLESS: "gapless",
	MUSICIP_FINGERPRINT: "musicIpFingerprint",
	"PERFORMER:INSTRUMENT": "performer:instrument",
	AVERAGELEVEL: "averageLevel",
	PEAKLEVEL: "peakLevel",
	ORIGINALALBUM: "originalAlbum",
	ORIGINALARTIST: "originalArtist",
	CATEGORY: "categories",
	HDVIDEO: "hdVideo",
	KEYWORDS: "keywords",
	MOVEMENTNAME: "movement",
	MOVEMENT: "movement",
	MOVEMENTNUMBER: "movementNumber",
	MOVEMENTTOTAL: "movementTotal",
	PODCASTID: "podcastId",
	SHOWMOVEMENT: "showMovement",
	STIK: "stik",
	PLAYCOUNTER: "playCounter",
	TITLE: "title",
	ARTIST: "artist",
	ARTISTS: "artists",
	ALBUMARTISTS: "albumArtists",
	ALBUMARTIST: "albumArtist",
	"ALBUM ARTIST": "albumArtist",
	ALBUM: "album",
	DATE: "date",
	ORIGINALDATE: "originalDate",
	ORIGINALYEAR: "originalYear",
	RELEASEDATE: "releaseDate",
	COMMENT: "comments",
	DESCRIPTION: "comments",
	TRACKNUMBER: "trackNumber",
	DISCNUMBER: "discNumber",
	GENRE: "genres",
	METADATA_BLOCK_PICTURE: "picture",
	COMPOSER: "composers",
	LYRICS: "lyrics",
	UNSYNCEDLYRICS: "lyrics",
	ALBUMSORT: "albumSort",
	TITLESORT: "titleSort",
	WORK: "work",
	ARTISTSORT: "artistSort",
	ALBUMARTISTSORT: "albumArtistSort",
	COMPOSERSORT: "composerSort",
	LYRICIST: "lyricists",
	WRITER: "writers",
	CONDUCTOR: "conductors",
	PERFORMER: "performer:instrument",
	REMIXER: "remixers",
	ARRANGER: "arrangers",
	ENGINEER: "engineers",
	PRODUCER: "producers",
	DJMIXER: "djMixers",
	MIXER: "mixers",
	LABEL: "labels",
	ORGANIZATION: "labels",
	PUBLISHER: "labels",
	GROUPING: "grouping",
	SUBTITLE: "subtitles",
	DISCSUBTITLE: "discSubtitle",
	TRACKTOTAL: "trackTotal",
	DISCTOTAL: "discTotal",
	COMPILATION: "compilation",
	RATING: "rating",
	BPM: "bpm",
	KEY: "key",
	MOOD: "mood",
	MEDIA: "media",
	CATALOGNUMBER: "catalogNumber",
	RELEASESTATUS: "releaseStatus",
	RELEASETYPE: "releaseType",
	RELEASECOUNTRY: "releaseCountry",
	SCRIPT: "script",
	LANGUAGE: "language",
	COPYRIGHT: "copyright",
	LICENSE: "license",
	ENCODEDBY: "encodedBy",
	ENCODERSETTINGS: "encoderSettings",
	BARCODE: "barcode",
	ISRC: "isrcs",
	ASIN: "asin",
	MUSICBRAINZ_TRACKID: "mbRecordingId",
	MUSICBRAINZ_RELEASETRACKID: "mbReleaseTrackId",
	MUSICBRAINZ_ALBUMID: "mbReleaseId",
	MUSICBRAINZ_ARTISTID: "mbArtistId",
	MUSICBRAINZ_ALBUMARTISTID: "mbAlbumArtistId",
	MUSICBRAINZ_RELEASEGROUPID: "mbReleaseGroupId",
	MUSICBRAINZ_WORKID: "mbWorkId",
	MUSICBRAINZ_TRMID: "mbTrmId",
	MUSICBRAINZ_DISCID: "mbDiscId",
	ACOUSTID_ID: "acoustId",
	ACOUSTID_FINGERPRINT: "acoustIdFingerprint",
	ACOUSTID_ID_FINGERPRINT: "acoustIdFingerprint",
	MUSICIP_PUID: "musicIpPuid",
	FINGERPRINT: "musicIpFingerprint",
	WEBSITE: "website",
	NOTES: "notes",
	TOTALTRACKS: "trackTotal",
	TOTALDISCS: "discTotal",
	DISCOGS_ARTIST_ID: "discogsArtistId",
	DISCOGS_ARTISTS: "artists",
	DISCOGS_ARTIST_NAME: "artists",
	DISCOGS_ALBUM_ARTISTS: "albumArtists",
	DISCOGS_CATALOG: "catalogNumber",
	DISCOGS_COUNTRY: "releaseCountry",
	DISCOGS_DATE: "originalDate",
	DISCOGS_LABEL: "labels",
	DISCOGS_LABEL_ID: "discogsLabelId",
	DISCOGS_MASTER_RELEASE_ID: "discogsMasterReleaseId",
	DISCOGS_RATING: "discogsRating",
	DISCOGS_RELEASED: "date",
	DISCOGS_RELEASE_ID: "discogsReleaseId",
	DISCOGS_VOTES: "discogsVotes",
	CATALOGID: "catalogNumber",
	STYLE: "genres",
	REPLAYGAIN_TRACK_GAIN: "replayGainTrackGain",
	REPLAYGAIN_TRACK_PEAK: "replayGainTrackPeak",
	REPLAYGAIN_ALBUM_GAIN: "replayGainAlbumGain",
	REPLAYGAIN_ALBUM_PEAK: "replayGainAlbumPeak",
	REPLAYGAIN_MINMAX: "replayGainTrackMinMax",
	REPLAYGAIN_ALBUM_MINMAX: "replayGainAlbumMinMax",
	REPLAYGAIN_UNDO: "replayGainUndo"
};
var VorbisTagMapper = class VorbisTagMapper extends CommonTagMapper {
	hasStandardDate = false;
	static toRating(email, rating, maxScore) {
		return {
			source: email ? email.toLowerCase() : void 0,
			rating: Number.parseFloat(rating) / maxScore * CommonTagMapper.maxRatingScore
		};
	}
	constructor() {
		super(["vorbis"], vorbisTagMap);
	}
	mapGenericTag(tag, warnings) {
		if (tag.id === "FINGERPRINT" && (typeof tag.value !== "string" || !tag.value.startsWith("MusicMagic Fingerprint"))) return null;
		if (tag.id === "DATE") {
			if (typeof tag.value !== "string" || tag.value.trim().length === 0) return null;
			this.hasStandardDate = true;
		} else if (tag.id === "DISCOGS_RELEASED" && this.hasStandardDate) return null;
		return super.mapGenericTag(tag, warnings);
	}
	postMap(tag) {
		if (tag.id === "FINGERPRINT") tag.value = tag.value.slice(22).trimStart();
		if (tag.id === "RATING") tag.value = VorbisTagMapper.toRating(void 0, tag.value, 100);
		else if (tag.id.indexOf("RATING:") === 0) {
			const keys = tag.id.split(":", 2);
			tag.value = VorbisTagMapper.toRating(keys[1], tag.value, 1);
			tag.id = keys[0];
		}
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/riff/RiffInfoTagMap.js
/**
* RIFF Info Tags; part of the EXIF 2.3
* Ref: http://owl.phy.queensu.ca/~phil/exiftool/TagNames/RIFF.html#Info
*/
var riffInfoTagMap = {
	IART: "artist",
	ICRD: "date",
	INAM: "title",
	TITL: "title",
	IPRD: "album",
	ITRK: "trackNumber",
	IPRT: "trackNumber",
	COMM: "comments",
	ICMT: "comments",
	ICOP: "copyright",
	ICNT: "releaseCountry",
	GNRE: "genres",
	IWRI: "writers",
	RATE: "rating",
	YEAR: "year",
	ISFT: "encodedBy",
	CODE: "encodedBy",
	TURL: "website",
	IGNR: "genres",
	IENG: "engineers",
	ITCH: "technicians",
	IMED: "media",
	IRPD: "album"
};
var RiffInfoTagMapper = class extends CommonTagMapper {
	constructor() {
		super(["exif"], riffInfoTagMap);
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/common/CombinedTagMapper.js
var CombinedTagMapper = class {
	tagMappers = {};
	constructor() {
		[
			new ID3v1TagMapper(),
			new ID3v22TagMapper(),
			new ID3v24TagMapper(),
			new MP4TagMapper(),
			new VorbisTagMapper(),
			new APEv2TagMapper(),
			new AsfTagMapper(),
			new RiffInfoTagMapper(),
			new MatroskaTagMapper(),
			new AiffTagMapper(),
			new CafTagMapper()
		].forEach((mapper) => {
			this.registerTagMapper(mapper);
		});
	}
	/**
	* Convert native to generic (common) tags
	* @param tagType Originating tag format
	* @param tag     Native tag to map to a generic tag id
	* @param warnings
	* @return Generic tag result (output of this function)
	*/
	mapTag(tagType, tag, warnings) {
		if (this.tagMappers[tagType]) return this.tagMappers[tagType].mapGenericTag(tag, warnings);
		throw new require_BasicParser.InternalParserError(`No generic tag mapper defined for tag-format: ${tagType}`);
	}
	registerTagMapper(genericTagMapper) {
		for (const tagType of genericTagMapper.tagTypes) this.tagMappers[tagType] = genericTagMapper;
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/common/GenericTagTypes.js
var defaultTagInfo = { multiple: false };
var commonTags = {
	year: defaultTagInfo,
	trackNumber: defaultTagInfo,
	discNumber: defaultTagInfo,
	title: defaultTagInfo,
	artist: defaultTagInfo,
	artists: {
		multiple: true,
		unique: true
	},
	albumArtist: defaultTagInfo,
	albumArtists: {
		multiple: true,
		unique: true
	},
	album: defaultTagInfo,
	date: defaultTagInfo,
	originalDate: defaultTagInfo,
	originalYear: defaultTagInfo,
	releaseDate: defaultTagInfo,
	comments: {
		multiple: true,
		unique: false
	},
	genres: {
		multiple: true,
		unique: true
	},
	picture: {
		multiple: true,
		unique: true
	},
	composers: {
		multiple: true,
		unique: true
	},
	lyrics: {
		multiple: true,
		unique: false
	},
	albumSort: {
		multiple: false,
		unique: true
	},
	titleSort: {
		multiple: false,
		unique: true
	},
	work: {
		multiple: false,
		unique: true
	},
	artistSort: {
		multiple: false,
		unique: true
	},
	albumArtistSort: {
		multiple: false,
		unique: true
	},
	composerSort: {
		multiple: false,
		unique: true
	},
	lyricists: {
		multiple: true,
		unique: true
	},
	writers: {
		multiple: true,
		unique: true
	},
	conductors: {
		multiple: true,
		unique: true
	},
	remixers: {
		multiple: true,
		unique: true
	},
	arrangers: {
		multiple: true,
		unique: true
	},
	engineers: {
		multiple: true,
		unique: true
	},
	publishers: {
		multiple: true,
		unique: true
	},
	producers: {
		multiple: true,
		unique: true
	},
	djMixers: {
		multiple: true,
		unique: true
	},
	mixers: {
		multiple: true,
		unique: true
	},
	technicians: {
		multiple: true,
		unique: true
	},
	labels: {
		multiple: true,
		unique: true
	},
	grouping: defaultTagInfo,
	subtitles: { multiple: true },
	description: { multiple: true },
	longDescription: defaultTagInfo,
	discSubtitle: { multiple: true },
	trackTotal: defaultTagInfo,
	discTotal: defaultTagInfo,
	movementTotal: defaultTagInfo,
	compilation: defaultTagInfo,
	rating: { multiple: true },
	bpm: defaultTagInfo,
	mood: defaultTagInfo,
	media: defaultTagInfo,
	catalogNumber: {
		multiple: true,
		unique: true
	},
	tvShow: defaultTagInfo,
	tvShowSort: defaultTagInfo,
	tvSeason: defaultTagInfo,
	tvEpisode: defaultTagInfo,
	tvEpisodeId: defaultTagInfo,
	tvNetwork: defaultTagInfo,
	podcast: defaultTagInfo,
	podcastUrl: defaultTagInfo,
	releaseStatus: defaultTagInfo,
	releaseType: { multiple: true },
	releaseCountry: defaultTagInfo,
	script: defaultTagInfo,
	language: defaultTagInfo,
	copyright: defaultTagInfo,
	license: defaultTagInfo,
	encodedBy: defaultTagInfo,
	encoderSettings: defaultTagInfo,
	gapless: defaultTagInfo,
	barcode: defaultTagInfo,
	isrcs: { multiple: true },
	asin: defaultTagInfo,
	mbComposerId: { multiple: true },
	mbOriginalArtistId: { multiple: true },
	mbOriginalReleaseId: defaultTagInfo,
	directors: { multiple: true },
	originalFilename: defaultTagInfo,
	itunesCddb1: defaultTagInfo,
	replayGainAlbumRange: defaultTagInfo,
	replayGainTrackRange: defaultTagInfo,
	replayGainReferenceLoudness: defaultTagInfo,
	mbRecordingId: defaultTagInfo,
	mbReleaseTrackId: defaultTagInfo,
	mbReleaseId: defaultTagInfo,
	mbArtistId: { multiple: true },
	mbAlbumArtistId: { multiple: true },
	mbReleaseGroupId: defaultTagInfo,
	mbWorkId: defaultTagInfo,
	mbTrmId: defaultTagInfo,
	mbDiscId: defaultTagInfo,
	acoustId: defaultTagInfo,
	acoustIdFingerprint: defaultTagInfo,
	musicIpPuid: defaultTagInfo,
	musicIpFingerprint: defaultTagInfo,
	website: defaultTagInfo,
	"performer:instrument": {
		multiple: true,
		unique: true
	},
	averageLevel: defaultTagInfo,
	peakLevel: defaultTagInfo,
	notes: {
		multiple: true,
		unique: false
	},
	originalAlbum: defaultTagInfo,
	originalArtist: defaultTagInfo,
	discogsArtistId: {
		multiple: true,
		unique: true
	},
	discogsReleaseId: defaultTagInfo,
	discogsLabelId: defaultTagInfo,
	discogsMasterReleaseId: defaultTagInfo,
	discogsVotes: defaultTagInfo,
	discogsRating: defaultTagInfo,
	replayGainTrackGainRatio: defaultTagInfo,
	replayGainTrackPeakRatio: defaultTagInfo,
	replayGainTrackGain: defaultTagInfo,
	replayGainTrackPeak: defaultTagInfo,
	replayGainAlbumGain: defaultTagInfo,
	replayGainAlbumPeak: defaultTagInfo,
	replayGainUndo: defaultTagInfo,
	replayGainTrackMinMax: defaultTagInfo,
	replayGainAlbumMinMax: defaultTagInfo,
	key: defaultTagInfo,
	categories: { multiple: true },
	hdVideo: defaultTagInfo,
	keywords: { multiple: true },
	movement: defaultTagInfo,
	movementNumber: defaultTagInfo,
	podcastId: defaultTagInfo,
	showMovement: defaultTagInfo,
	stik: defaultTagInfo,
	playCounter: defaultTagInfo
};
/**
* @param alias Name of common tag
* @returns {boolean|*} true if given alias is mapped as a singleton', otherwise false
*/
function isSingleton(alias) {
	return !!commonTags[alias] && !commonTags[alias].multiple;
}
/**
* @param alias Common (generic) tag
* @returns {boolean|*} true if given alias is a singleton or explicitly marked as unique
*/
function isUnique(alias) {
	const info = commonTags[alias];
	return !(info === null || info === void 0 ? void 0 : info.multiple) || info.unique || false;
}
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/common/TrackInfo.js
/** Return a bitrate only when it conveys a finite, positive value. */
function normalizeBitrate(bitrate) {
	return bitrate !== void 0 && Number.isFinite(bitrate) && bitrate > 0 ? bitrate : void 0;
}
/** Map the format of a single audio stream to the shared track abstraction. */
function createAudioTrackInfo(format) {
	const audio = {};
	const track = {
		type: TrackType.audio,
		audio
	};
	if (format.codec !== void 0) track.codecName = format.codec;
	if (format.codecProfile !== void 0) track.codecProfile = format.codecProfile;
	if (format.duration !== void 0) track.duration = format.duration;
	const bitrate = normalizeBitrate(format.bitrate);
	if (bitrate !== void 0) track.bitrate = bitrate;
	if (format.lossless !== void 0) track.lossless = format.lossless;
	if (format.sampleRate !== void 0) audio.samplingFrequency = format.sampleRate;
	if (format.numberOfChannels !== void 0) audio.channels = format.numberOfChannels;
	if (format.bitsPerSample !== void 0) audio.bitDepth = format.bitsPerSample;
	if (format.numberOfSamples !== void 0) audio.numberOfSamples = format.numberOfSamples;
	return track;
}
/** Derive whole-file statistics without treating an audio bitrate as a video bitrate. */
function finalizeContainerInfo(metadata, fileSize) {
	const { format } = metadata;
	let duration = format.containerDuration;
	if (duration === void 0) {
		const durations = format.trackInfo.filter((track) => track.type === TrackType.audio || track.type === TrackType.video).map((track) => track.duration);
		if (durations.length > 0 && durations.every((duration) => duration !== void 0 && duration > 0 && Number.isFinite(duration))) duration = durations.reduce((maximum, trackDuration) => Math.max(maximum, trackDuration), 0);
		else if (!format.hasVideo) duration = format.duration;
	}
	if (duration !== void 0 && Number.isFinite(duration) && duration > 0) {
		metadata.setFormat("containerDuration", duration);
		if (format.duration === void 0) metadata.setFormat("duration", duration);
		if (fileSize !== void 0 && Number.isSafeInteger(fileSize) && fileSize > 0) {
			const bitrate = 8 * fileSize / duration;
			if (Number.isFinite(bitrate)) metadata.setFormat("overallBitrate", bitrate);
		}
	}
}
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/common/VorbisMovement.js
/** Incremental movement layout selection, shared by the reader and writer. */
var VorbisMovement = class {
	name;
	numeric;
	text;
	legacy;
	total;
	add(key, value) {
		switch (key.toUpperCase()) {
			case "MOVEMENTNAME":
				this.name = value;
				break;
			case "MOVEMENT":
				if (/^\d+(?:\/\d+)?$/.test(value)) this.numeric = value;
				else this.text = value;
				break;
			case "MOVEMENTNUMBER": {
				var _this$legacy;
				const pair = CommonTagMapper.normalizeTrack(value);
				pair.of = ((_this$legacy = this.legacy) === null || _this$legacy === void 0 ? void 0 : _this$legacy.of) ?? pair.of;
				this.legacy = pair;
				break;
			}
			case "MOVEMENTTOTAL":
				this.total = CommonTagMapper.toIntOrNull(value);
				break;
			default: return false;
		}
		return true;
	}
	get value() {
		const canonical = this.name !== void 0 || this.legacy === void 0;
		const index = canonical && this.numeric !== void 0 ? CommonTagMapper.normalizeTrack(this.numeric) : { ...this.legacy ?? {
			no: null,
			of: null
		} };
		if (this.total !== void 0) index.of = this.total;
		return {
			name: this.name ?? this.text ?? (canonical ? void 0 : this.numeric),
			index
		};
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/common/MetadataCollector.js
var debug$2 = (0, import_src.default)("music-metadata:collector");
var TagPriority = [
	"matroska",
	"APEv2",
	"vorbis",
	"ID3v2.4",
	"ID3v2.3",
	"ID3v2.2",
	"exif",
	"asf",
	"iTunes",
	"AIFF",
	"CAF",
	"ID3v1"
];
/**
* Provided to the parser to update the metadata result.
* Responsible for notifying observers synchronously after updates.
*/
var MetadataCollector = class {
	format = {
		tagTypes: [],
		trackInfo: []
	};
	native = {};
	vorbisMovement = new VorbisMovement();
	get nativeTyped() {
		return toNativeTyped(this.native);
	}
	common = Object.defineProperties({}, {
		getArtist: { value() {
			var _this$artists;
			return this.artist ?? (((_this$artists = this.artists) === null || _this$artists === void 0 ? void 0 : _this$artists.length) ? joinArtists(this.artists) : void 0);
		} },
		getArtists: { value() {
			return this.artists ?? (this.artist !== void 0 ? [this.artist] : void 0);
		} }
	});
	quality = { warnings: [] };
	/**
	* Keeps track of origin priority for each mapped id
	*/
	commonOrigin = {};
	/**
	* Maps a tag type to a priority
	*/
	originPriority = {};
	tagMapper = new CombinedTagMapper();
	opts;
	constructor(opts) {
		this.opts = opts;
		let priority = 1;
		for (const tagType of TagPriority) this.originPriority[tagType] = priority++;
		this.originPriority.artificial = 500;
		this.originPriority.id3v1 = 600;
	}
	/**
	* @returns {boolean} true if one or more tags have been found
	*/
	hasAny() {
		return Object.keys(this.native).length > 0;
	}
	addStreamInfo(streamInfo) {
		debug$2(`streamInfo: type=${streamInfo.type ? TrackTypeValueToKeyMap[streamInfo.type] : "?"}, codec=${streamInfo.codecName}`);
		if (normalizeBitrate(streamInfo.bitrate) === void 0) delete streamInfo.bitrate;
		this.format.trackInfo.push(streamInfo);
	}
	setFormat(key, value) {
		var _this$opts;
		if ((value === null || typeof value !== "object") && Object.is(this.format[key], value)) return;
		debug$2(`format: ${key} = ${value}`);
		this.format[key] = value;
		if ((_this$opts = this.opts) === null || _this$opts === void 0 ? void 0 : _this$opts.observer) this.opts.observer({
			metadata: this,
			tag: {
				type: "format",
				id: key,
				value
			}
		});
	}
	setAudioOnly() {
		this.setFormat("hasAudio", true);
		this.setFormat("hasVideo", false);
	}
	registerTagType(tagType) {
		if (!this.format.tagTypes.includes(tagType)) this.format.tagTypes.push(tagType);
	}
	async addTag(tagType, tagId, value) {
		debug$2("tag %s.%s = %o", tagType, tagId, value);
		if (!this.native[tagType]) {
			this.registerTagType(tagType);
			this.native[tagType] = [];
		}
		this.native[tagType].push({
			id: tagId,
			value
		});
		await this.toCommon(tagType, tagId, value);
	}
	addWarning(warning) {
		this.quality.warnings.push({ message: warning });
	}
	async postMap(tagType, tag) {
		switch (tag.id) {
			case "artist": return this.handleSingularArtistTag(tagType, tag, "artist", "artists");
			case "albumArtist": return this.handleSingularArtistTag(tagType, tag, "albumArtist", "albumArtists");
			case "artists": return this.handlePluralArtistTag(tagType, tag, "artist", "artists");
			case "albumArtists": return this.handlePluralArtistTag(tagType, tag, "albumArtist", "albumArtists");
			case "picture": return this.postFixPicture(tag.value).then((picture) => {
				if (picture !== null) {
					tag.value = picture;
					this.setGenericTag(tagType, tag);
				}
			});
			case "trackTotal":
			case "discTotal":
			case "movementTotal": {
				const total = CommonTagMapper.toIntOrNull(tag.value);
				if (total !== null) this.setGenericTag(tagType, {
					id: tag.id,
					value: total
				});
				return;
			}
			case "trackNumber":
			case "discNumber":
			case "movementNumber": {
				const pair = CommonTagMapper.normalizeTrack(tag.value);
				if (pair.no !== null) this.setGenericTag(tagType, {
					id: tag.id,
					value: pair.no
				});
				const totalId = tag.id === "trackNumber" ? "trackTotal" : tag.id === "discNumber" ? "discTotal" : "movementTotal";
				if (pair.of !== null && (this.common[totalId] === void 0 || this.originPriority[tagType] < this.commonOrigin[totalId])) this.setGenericTag(tagType, {
					id: totalId,
					value: pair.of
				});
				return;
			}
			case "bpm":
			case "year":
			case "originalYear":
				tag.value = Number.parseInt(tag.value, 10);
				break;
			case "date": {
				const year = Number.parseInt(tag.value.substr(0, 4), 10);
				if (!Number.isNaN(year)) this.common.year = year;
				break;
			}
			case "tvSeason":
			case "tvEpisode":
			case "hdVideo":
			case "stik":
			case "playCounter":
			case "discogsLabelId":
			case "discogsReleaseId":
			case "discogsMasterReleaseId":
			case "discogsArtistId":
			case "discogsVotes":
				tag.value = typeof tag.value === "string" ? Number.parseInt(tag.value, 10) : tag.value;
				break;
			case "averageLevel":
			case "peakLevel": {
				const value = typeof tag.value === "string" && tag.value.trim() ? Number(tag.value) : tag.value;
				if (typeof value !== "number" || !Number.isFinite(value)) return;
				tag.value = value;
				break;
			}
			case "discogsRating":
				tag.value = typeof tag.value === "string" ? Number.parseFloat(tag.value) : tag.value;
				break;
			case "replayGainTrackGain":
			case "replayGainTrackPeak":
			case "replayGainAlbumGain":
			case "replayGainAlbumPeak": {
				const ratio = toRatio(tag.value);
				if (!ratio) {
					this.addWarning(`Invalid ReplayGain value for ${tagType}.${tag.id}`);
					return;
				}
				tag.value = ratio;
				break;
			}
			case "replayGainAlbumRange":
			case "replayGainTrackRange":
			case "replayGainReferenceLoudness": {
				const unit = tag.id === "replayGainReferenceLoudness" ? "dB" : "(?:dB|LU)";
				const match = typeof tag.value === "string" ? tag.value.trim().match(new RegExp(`^([+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:e[+-]?\\d+)?)\\s*(?:${unit})?$`, "i")) : null;
				const value = typeof tag.value === "number" ? tag.value : match ? Number(match[1]) : NaN;
				if (!Number.isFinite(value) || tag.id !== "replayGainReferenceLoudness" && value < 0) {
					this.addWarning(`Invalid ReplayGain value for ${tagType}.${tag.id}`);
					return;
				}
				tag.value = value;
				break;
			}
			case "replayGainAlbumMinMax":
			case "replayGainTrackMinMax":
				tag.value = tag.value.split(",", 2).map((v) => Number.parseInt(v, 10));
				break;
			case "replayGainUndo": {
				const minMix = tag.value.split(",", 2).map((v) => Number.parseInt(v, 10));
				tag.value = {
					leftChannel: minMix[0],
					rightChannel: minMix[1]
				};
				break;
			}
			case "gapless":
			case "compilation":
			case "podcast":
			case "showMovement":
				tag.value = tag.value === "1" || tag.value === 1 || tag.value === true;
				break;
			case "isrcs": {
				const commonTag = this.common[tag.id];
				if (commonTag && commonTag.indexOf(tag.value) !== -1) return;
				break;
			}
			case "comments":
				if (typeof tag.value === "string") tag.value = { text: tag.value };
				if (tag.value.descriptor === "iTunes_CDDB_1") this.setGenericTag(tagType, {
					id: "itunesCddb1",
					value: tag.value.text ?? ""
				});
				if (tag.value.descriptor === "iTunPGAP") this.setGenericTag(tagType, {
					id: "gapless",
					value: tag.value.text === "1"
				});
				break;
			case "lyrics": if (typeof tag.value === "string") tag.value = parseLyrics(tag.value, require_BasicParser.getMaxMetadataEntries(this.opts ?? {}));
			else if (tag.value && typeof tag.value === "object" && !Array.isArray(tag.value)) tag.value = normalizeLyricsTag(tag.value);
		}
		if (tag.value !== null) this.setGenericTag(tagType, tag);
	}
	/**
	* Convert native tags to common tags
	* @returns {IAudioMetadata} Native + common tags
	*/
	toCommonMetadata() {
		return {
			format: this.format,
			native: this.native,
			get nativeTyped() {
				return toNativeTyped(this.native);
			},
			quality: this.quality,
			common: this.common
		};
	}
	/**
	* Handle singular artist tags (artist, albumartist) and cross-populate to plural form
	*/
	handleSingularArtistTag(tagType, tag, singularId, pluralId) {
		const previousPriority = this.commonOrigin[singularId];
		const priority = this.originPriority[tagType];
		if (previousPriority === priority) {
			const first = this.common[singularId];
			if (!this.common[pluralId] && typeof first === "string") this.setGenericTag("artificial", {
				id: pluralId,
				value: first
			});
			return this.postMap("artificial", {
				id: pluralId,
				value: tag.value
			});
		}
		if (priority < previousPriority && this.commonOrigin[pluralId] === this.originPriority.artificial) {
			delete this.common[pluralId];
			delete this.commonOrigin[pluralId];
		}
		this.setGenericTag(tagType, tag);
	}
	/**
	* Handle plural artist tags (artists, albumartists) and cross-populate to singular form
	*/
	handlePluralArtistTag(tagType, tag, singularId, pluralId) {
		if (!this.common[singularId] || this.commonOrigin[singularId] === this.originPriority.artificial) {
			if (!this.common[pluralId] || this.common[pluralId].indexOf(tag.value) === -1) {
				const value = joinArtists((this.common[pluralId] || []).concat([tag.value]));
				this.setGenericTag("artificial", {
					id: singularId,
					value
				});
			}
		}
		this.setGenericTag(tagType, tag);
	}
	/**
	* Fix some common issues with picture object
	* @param picture Picture
	*/
	async postFixPicture(picture) {
		if (picture.data && picture.data.length > 0) {
			if (!picture.format) {
				const mimeType = detectImageType(picture.data);
				if (mimeType) picture.format = mimeType;
				else return null;
			}
			picture.format = picture.format.toLocaleLowerCase();
			switch (picture.format) {
				case "image/jpg": picture.format = "image/jpeg";
			}
			return picture;
		}
		this.addWarning("Empty picture tag found");
		return null;
	}
	/**
	* Convert native tag to common tags
	*/
	async toCommon(tagType, tagId, value) {
		if ((tagType === "ID3v2.2" && tagId === "IPL" || tagType === "ID3v2.3" && tagId === "IPLS" || tagType === "ID3v2.4" && (tagId === "TIPL" || tagId === "TMCL")) && value !== null && typeof value === "object") {
			for (const [role, people] of Object.entries(value)) if (Array.isArray(people)) {
				for (const person of people) if (typeof person === "string" && person.length > 0) {
					const credit = this.tagMapper.mapTag(tagType, {
						id: `${tagId}:${role}`,
						value: person
					}, this);
					if (credit) await this.postMap(tagType, credit);
					else if (tagId !== "TIPL") await this.postMap(tagType, {
						id: "performer:instrument",
						value: role && role.toLowerCase() !== "performer" ? `${person} (${role})` : person
					});
				}
			}
			return;
		}
		if (tagType === "vorbis" && this.vorbisMovement.add(tagId, String(value))) {
			const movement = this.vorbisMovement.value;
			if (movement.name !== void 0) await this.postMap(tagType, {
				id: "movement",
				value: movement.name
			});
			if (movement.index.of === null) delete this.common.movementTotal;
			else await this.postMap(tagType, {
				id: "movementTotal",
				value: String(movement.index.of)
			});
			await this.postMap(tagType, {
				id: "movementNumber",
				value: String(movement.index.no ?? "")
			});
			return;
		}
		const tag = {
			id: tagId,
			value
		};
		const genericTag = this.tagMapper.mapTag(tagType, tag, this);
		if (genericTag) {
			if (Array.isArray(genericTag.value)) for (const value of genericTag.value) await this.postMap(tagType, {
				id: genericTag.id,
				value
			});
			else await this.postMap(tagType, genericTag);
		}
	}
	/**
	* Set generic tag
	*/
	setGenericTag(tagType, tag) {
		debug$2(`common.${tag.id} = ${tag.value}`);
		const prio0 = this.commonOrigin[tag.id] || 1e3;
		const prio1 = this.originPriority[tagType];
		if (isSingleton(tag.id)) {
			if (prio1 <= prio0) {
				this.common[tag.id] = tag.value;
				this.commonOrigin[tag.id] = prio1;
			} else return debug$2(`Ignore native tag (singleton): ${tagType}.${tag.id} = ${tag.value}`);
		} else if (prio1 === prio0) {
			if (!isUnique(tag.id) || this.common[tag.id].indexOf(tag.value) === -1) this.common[tag.id].push(tag.value);
			else return debug$2(`Ignore duplicate value: ${tagType}.${tag.id} = ${tag.value}`);
		} else if (prio1 < prio0) {
			this.common[tag.id] = [tag.value];
			this.commonOrigin[tag.id] = prio1;
		} else return debug$2(`Ignore native tag (list): ${tagType}.${tag.id} = ${tag.value}`);
		this.notifyCommonTag(tag);
	}
	notifyCommonTag(tag) {
		var _this$opts2;
		if ((_this$opts2 = this.opts) === null || _this$opts2 === void 0 ? void 0 : _this$opts2.observer) this.opts.observer({
			metadata: this,
			tag: {
				type: "common",
				id: tag.id,
				value: tag.value
			}
		});
	}
};
function joinArtists(artists) {
	if (artists.length > 2) return `${artists.slice(0, artists.length - 1).join(", ")} & ${artists[artists.length - 1]}`;
	return artists.join(" & ");
}
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/dsdiff/DsdiffLoader.js
var dsdiffParserLoader = {
	parserType: "dsdiff",
	extensions: [".dff"],
	mimeTypes: [
		"audio/dsf",
		"audio/dsd",
		"audio/dff"
	],
	async load() {
		return (await require_preload_helper.__vitePreload(async () => {
			const { DsdiffParser } = await Promise.resolve().then(() => require("./DsdiffParser.js"));
			return { DsdiffParser };
		}, void 0, {}.url)).DsdiffParser;
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/dsf/DsfLoader.js
var dsfParserLoader = {
	parserType: "dsf",
	extensions: [".dsf"],
	mimeTypes: ["audio/dsf"],
	async load() {
		return (await require_preload_helper.__vitePreload(async () => {
			const { DsfParser } = await Promise.resolve().then(() => require("./DsfParser.js"));
			return { DsfParser };
		}, void 0, {}.url)).DsfParser;
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/flac/FlacLoader.js
var flacParserLoader = {
	parserType: "flac",
	extensions: [".flac"],
	mimeTypes: ["audio/flac"],
	async load() {
		return (await require_preload_helper.__vitePreload(async () => {
			const { FlacParser } = await Promise.resolve().then(() => require("./FlacParser.js"));
			return { FlacParser };
		}, void 0, {}.url)).FlacParser;
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/matroska/MatroskaLoader.js
var matroskaParserLoader = {
	parserType: "matroska",
	extensions: [
		".mka",
		".mkv",
		".mk3d",
		".mks",
		"webm"
	],
	mimeTypes: [
		"audio/matroska",
		"video/matroska",
		"audio/webm",
		"video/webm"
	],
	async load() {
		return (await require_preload_helper.__vitePreload(async () => {
			const { MatroskaParser } = await Promise.resolve().then(() => require("./MatroskaParser.js"));
			return { MatroskaParser };
		}, void 0, {}.url)).MatroskaParser;
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/mp4/Mp4Loader.js
var mp4ParserLoader = {
	parserType: "mp4",
	extensions: [
		".mp4",
		".m4a",
		".m4b",
		".m4pa",
		"m4v",
		"m4r",
		"3gp",
		".mov",
		".movie",
		".qt"
	],
	mimeTypes: [
		"audio/mp4",
		"audio/m4a",
		"video/m4v",
		"video/mp4",
		"video/quicktime"
	],
	async load() {
		return (await require_preload_helper.__vitePreload(async () => {
			const { MP4Parser } = await Promise.resolve().then(() => require("./MP4Parser.js"));
			return { MP4Parser };
		}, void 0, {}.url)).MP4Parser;
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/mpeg/MpegLoader.js
var mpegParserLoader = {
	parserType: "mpeg",
	extensions: [
		".mp1",
		".mp2",
		".mp3",
		".m2a",
		".aac",
		"aacp"
	],
	mimeTypes: [
		"audio/mpeg",
		"audio/mp3",
		"audio/aac",
		"audio/aacs",
		"audio/aacp"
	],
	async load() {
		return (await require_preload_helper.__vitePreload(async () => {
			const { MpegParser } = await Promise.resolve().then(() => require("./MpegParser.js"));
			return { MpegParser };
		}, void 0, {}.url)).MpegParser;
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/musepack/MusepackLoader.js
var musepackParserLoader = {
	parserType: "musepack",
	extensions: [".mpc"],
	mimeTypes: ["audio/musepack"],
	async load() {
		return (await require_preload_helper.__vitePreload(async () => {
			const { MusepackParser } = await Promise.resolve().then(() => require("./MusepackParser.js"));
			return { MusepackParser };
		}, void 0, {}.url)).MusepackParser;
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/ogg/OggLoader.js
var oggParserLoader = {
	parserType: "ogg",
	extensions: [
		".ogg",
		".ogv",
		".oga",
		".ogm",
		".ogx",
		".opus",
		".spx"
	],
	mimeTypes: [
		"application/ogg",
		"audio/ogg",
		"audio/opus",
		"audio/speex",
		"video/ogg"
	],
	async load() {
		return (await require_preload_helper.__vitePreload(async () => {
			const { OggParser } = await Promise.resolve().then(() => require("./OggParser.js"));
			return { OggParser };
		}, void 0, {}.url)).OggParser;
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/wav/WaveLoader.js
var riffParserLoader = {
	parserType: "riff",
	extensions: [
		".wav",
		"wave",
		".bwf"
	],
	mimeTypes: [
		"audio/vnd.wave",
		"audio/wav",
		"audio/wave"
	],
	async load() {
		return (await require_preload_helper.__vitePreload(async () => {
			const { WaveParser } = await Promise.resolve().then(() => require("./WaveParser.js"));
			return { WaveParser };
		}, void 0, {}.url)).WaveParser;
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/wavpack/WavPackLoader.js
var wavpackParserLoader = {
	parserType: "wavpack",
	extensions: [".wv", ".wvp"],
	mimeTypes: ["audio/wavpack"],
	async load() {
		return (await require_preload_helper.__vitePreload(async () => {
			const { WavPackParser } = await Promise.resolve().then(() => require("./WavPackParser.js"));
			return { WavPackParser };
		}, void 0, {}.url)).WavPackParser;
	}
};
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/ParserFactory.js
var debug$1 = (0, import_src.default)("music-metadata:parser:factory");
function parseHttpContentType(contentType) {
	const type = parse$1(contentType);
	const mime = parse(type.type);
	return {
		type: mime.type,
		subtype: mime.subtype,
		suffix: mime.suffix,
		parameters: type.parameters
	};
}
var ParserFactory = class {
	parsers = [];
	constructor() {
		[
			id3v2TagLoader,
			apeTagLoader,
			flacParserLoader,
			mpegParserLoader,
			apeParserLoader,
			mp4ParserLoader,
			matroskaParserLoader,
			riffParserLoader,
			oggParserLoader,
			asfParserLoader,
			aiffParserLoader,
			wavpackParserLoader,
			musepackParserLoader,
			dsfParserLoader,
			dsdiffParserLoader,
			cafParserLoader
		].forEach((parser) => {
			this.registerParser(parser);
		});
	}
	registerParser(parser) {
		this.parsers.push(parser);
	}
	async parse(tokenizer, opts = {}) {
		const maxBufferSize = require_BasicParser.getMaxMemoryAllocation(opts);
		require_BasicParser.getMaxMetadataEntries(opts);
		require_BasicParser.getMaxChapterCount(opts);
		const metadata = new MetadataCollector(opts);
		let parsedHeader = false;
		let parsedId3 = false;
		let detected = await detectMediaType(tokenizer, maxBufferSize);
		while (true) {
			if (!detected && parsedHeader) break;
			const loader = (detected === null || detected === void 0 ? void 0 : detected.type) ? this.findLoaderForParserType(detected.type) : this.findFallbackLoader(tokenizer, (detected === null || detected === void 0 ? void 0 : detected.fallbackType) ?? (parsedId3 ? "mpeg" : void 0));
			if (!loader) throw new require_BasicParser.CouldNotDetermineFileTypeError("Failed to determine audio format");
			if (!loader.leadingHeader && loader.parserType !== "ogg" && require_BasicParser.isRandomAccessTokenizer(tokenizer)) await scanAppendingHeaders(tokenizer, opts);
			const Parser = await loader.load();
			try {
				await new Parser(metadata, tokenizer, opts).parse();
			} catch (error) {
				if (loader.parserType === "id3v2" && error instanceof require_BasicParser.EndOfStreamError) break;
				throw error;
			}
			if (!loader.leadingHeader) break;
			parsedHeader = true;
			detected = await detectMediaType(tokenizer, maxBufferSize);
			if (loader.parserType === "id3v2") {
				parsedId3 = true;
				if (detected && !detected.type) {
					await skipPostId3Zeros(tokenizer);
					detected = await detectMediaType(tokenizer, maxBufferSize);
				}
			}
		}
		if (metadata.format.trackInfo.length === 0 && metadata.format.hasAudio === true) metadata.addStreamInfo(createAudioTrackInfo(metadata.format));
		if (metadata.format.trackInfo) {
			if (metadata.format.hasAudio === void 0) metadata.setFormat("hasAudio", !!metadata.format.trackInfo.find((track) => track.type === TrackType.audio));
			if (metadata.format.hasVideo === void 0) metadata.setFormat("hasVideo", !!metadata.format.trackInfo.find((track) => track.type === TrackType.video));
		}
		finalizeContainerInfo(metadata, tokenizer.fileInfo.size);
		return metadata.toCommonMetadata();
	}
	findFallbackLoader(tokenizer, fallbackType) {
		const { mimeType, path } = tokenizer.fileInfo;
		const hint = mimeType && this.findLoaderForContentType(mimeType) || this.findLoaderForExtension(path);
		if (hint) return hint;
		return fallbackType && this.findLoaderForParserType(fallbackType);
	}
	findLoaderForParserType(type) {
		const parserType = type === "adts" ? "mpeg" : type;
		return this.parsers.find((loader) => loader.parserType === parserType);
	}
	/**
	* @param filePath - Path, filename or extension to audio file
	* @return Parser submodule name
	*/
	findLoaderForExtension(filePath) {
		if (!filePath) return;
		const extension = getExtension(filePath).toLocaleLowerCase() || filePath;
		return this.parsers.find((parser) => parser.extensions.indexOf(extension) !== -1);
	}
	findLoaderForContentType(httpContentType) {
		let mime;
		if (!httpContentType) return;
		try {
			mime = parseHttpContentType(httpContentType);
		} catch (_err) {
			debug$1(`Invalid HTTP Content-Type header value: ${httpContentType}`);
			return;
		}
		const subType = mime.subtype.indexOf("x-") === 0 ? mime.subtype.substring(2) : mime.subtype;
		return this.parsers.find((parser) => parser.mimeTypes.find((loader) => loader.indexOf(`${mime.type}/${subType}`) !== -1));
	}
	getSupportedMimeTypes() {
		const mimeTypeSet = /* @__PURE__ */ new Set();
		this.parsers.forEach((loader) => {
			loader.mimeTypes.forEach((mimeType) => {
				mimeTypeSet.add(mimeType);
				mimeTypeSet.add(mimeType.replace("/", "/x-"));
			});
		});
		return Array.from(mimeTypeSet);
	}
};
function getExtension(fname) {
	const i = fname.lastIndexOf(".");
	return i === -1 ? "" : fname.substring(i);
}
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/core.js
/**
* Cross-platform entry point for reading and writing metadata.
*/
/**
* Parse audio from memory
* @param uint8Array - Uint8Array holding audio data
* @param fileInfo - File information object or MIME-type string
* @param options - Parsing options
* @returns Metadata
* Ref: https://github.com/Borewit/strtok3/blob/e6938c81ff685074d5eb3064a11c0b03ca934c1d/src/index.ts#L15
*/
async function parseBuffer(uint8Array, fileInfo, options = {}) {
	return parseFromTokenizer(fromBuffer(uint8Array, require_BasicParser.getTokenizerOptions(options, typeof fileInfo === "string" ? { mimeType: fileInfo } : fileInfo)), options);
}
/**
* Parse audio from ITokenizer source
* @param tokenizer - Audio source implementing the tokenizer interface
* @param options - Parsing options
* @returns Metadata
*/
function parseFromTokenizer(tokenizer, options) {
	return new ParserFactory().parse(tokenizer, options);
}
/**
* Select most likely cover image.
* @param pictures Usually metadata.common.picture
* @return Cover image, if any, otherwise null
*/
function selectCover(pictures) {
	return (pictures === null || pictures === void 0 ? void 0 : pictures.find((picture) => picture.type && [
		"front",
		"cover",
		"cover (front)"
	].includes(picture.type.toLowerCase()))) ?? (pictures === null || pictures === void 0 ? void 0 : pictures[0]) ?? null;
}
async function scanAppendingHeaders(tokenizer, options = {}) {
	let apeOffset = tokenizer.fileInfo.size;
	if (await hasID3v1Header(tokenizer)) {
		apeOffset -= 128;
		const lyricsLen = await getLyricsHeaderLength(tokenizer);
		apeOffset -= lyricsLen;
	}
	options.apeHeader = await APEv2Parser.findApeFooterOffset(tokenizer, apeOffset);
}
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/parseFile.js
var debug = (0, import_src.default)("music-metadata:parser");
/**
* Parse audio from Node file
* Requires a regular file; symlinks to regular files are supported.
* @param filePath - Media file to read meta-data from
* @param options - Parsing options
* @returns Metadata
* @throws {NotRegularFileError} If the opened filesystem object is not a regular file.
*/
async function parseFile(filePath, options = {}) {
	debug(`parseFile: ${filePath}`);
	const fileTokenizer = await require_BasicParser.fromFile(filePath, {
		...require_BasicParser.getTokenizerOptions(options),
		regularFileOnly: true
	});
	const parserFactory = new ParserFactory();
	try {
		return await parserFactory.parse(fileTokenizer, options);
	} catch (error) {
		if (error instanceof require_BasicParser.CouldNotDetermineFileTypeError || error instanceof require_BasicParser.UnsupportedFileTypeError) error.message += `: ${filePath}`;
		throw error;
	} finally {
		await fileTokenizer.close();
	}
}
exports.APEv2Parser = APEv2Parser;
exports.APEv2TagParser = APEv2TagParser;
exports.ApeContentError = ApeContentError;
exports.FourCcToken = FourCcToken;
exports.Genres = Genres;
exports.ID3v1Parser = ID3v1Parser;
exports.ID3v2Header = ID3v2Header;
exports.MetadataCollector = MetadataCollector;
exports.SyncTextHeader = SyncTextHeader;
exports.TextEncodingToken = TextEncodingToken;
exports.TextHeader = TextHeader;
exports.TrackType = TrackType;
exports.createAudioTrackInfo = createAudioTrackInfo;
exports.decodeString = decodeString;
exports.decodeUintBE = decodeUintBE;
exports.findZero = findZero;
exports.getBit = getBit;
exports.getBitAllignedNumber = getBitAllignedNumber;
exports.hasID3v1Header = hasID3v1Header;
exports.isBitSet = isBitSet$1;
exports.parseBuffer = parseBuffer;
exports.parseFile = parseFile;
exports.parseID3v2 = parseID3v2;
exports.selectCover = selectCover;
exports.splitText = splitText;
exports.stripNulls = stripNulls;
exports.trimRightNull = trimRightNull;
exports.tryParseApeHeader = tryParseApeHeader;
exports.uint8ArrayToHex = uint8ArrayToHex;
