const require_rolldown_runtime = require("./rolldown-runtime.js");
const require_src$1 = require("./src.js");
const require_BasicParser = require("./BasicParser.js");
const require_lib = require("./lib2.js");
const require_id3v2 = require("./id3v2.js");
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/id3v2/FrameHeader.js
/**
* Frame header length (bytes) depending on ID3v2 major version.
*/
function getFrameHeaderLength(majorVer) {
	switch (majorVer) {
		case 2: return 6;
		case 3:
		case 4: return 10;
		default: throw makeUnexpectedMajorVersionError$1(majorVer);
	}
}
function readFrameFlags(b, majorVer) {
	if (majorVer === 3) return {
		status: {
			tag_alter_preservation: require_lib.getBit(b, 0, 7),
			file_alter_preservation: require_lib.getBit(b, 0, 6),
			read_only: require_lib.getBit(b, 0, 5)
		},
		format: {
			compression: require_lib.getBit(b, 1, 7),
			encryption: require_lib.getBit(b, 1, 6),
			grouping_identity: require_lib.getBit(b, 1, 5),
			unsynchronisation: false,
			data_length_indicator: false
		}
	};
	return {
		status: {
			tag_alter_preservation: require_lib.getBit(b, 0, 6),
			file_alter_preservation: require_lib.getBit(b, 0, 5),
			read_only: require_lib.getBit(b, 0, 4)
		},
		format: {
			grouping_identity: require_lib.getBit(b, 1, 6),
			compression: require_lib.getBit(b, 1, 3),
			encryption: require_lib.getBit(b, 1, 2),
			unsynchronisation: require_lib.getBit(b, 1, 1),
			data_length_indicator: require_lib.getBit(b, 1, 0)
		}
	};
}
/**
* Get the payload length of an ID3v2.4 frame.
*
* ID3v2.4 section 4 requires a synchsafe frame size, but iTunes and other writers store it as a plain
* 32-bit integer, like ID3v2.3. Both encodings give the same value below 128.
* Use the plain size when the synchsafe reading cannot be right: a size byte has its most significant bit set,
* or only the plain size ends where the next frame, the padding or the tag ends.
*
* @param data - Frame data of the tag
* @param offset - Offset of the frame payload in `data`, directly after the frame header
* @param header - The 10 frame header bytes
* @param syncSafeLength - Frame size decoded as a synchsafe integer
*/
function getId3v24FrameLength(data, offset, header, syncSafeLength) {
	const plainLength = require_BasicParser.UINT32_BE.get(header, 4);
	if (plainLength === syncSafeLength) return syncSafeLength;
	if (header.subarray(4, 8).some((byte) => byte & 128)) return plainLength;
	if (!isFrameBoundary(data, offset + syncSafeLength) && isFrameBoundary(data, offset + plainLength)) return plainLength;
	return syncSafeLength;
}
function isFrameBoundary(data, offset) {
	if (offset >= data.length) return offset === data.length;
	if (data[offset] === 0) return data.subarray(offset).every((byte) => byte === 0);
	if (offset + 10 > data.length || !/^[A-Z0-9]{4}$/.test(require_BasicParser.textDecode(data.subarray(offset, offset + 4), "ascii"))) return false;
	const remaining = data.length - offset - 10;
	if (data.subarray(offset + 4, offset + 8).some((byte) => byte & 128)) return require_BasicParser.UINT32_BE.get(data, offset + 4) <= remaining;
	return require_id3v2.UINT32SYNCSAFE.get(data, offset + 4) <= remaining || require_BasicParser.UINT32_BE.get(data, offset + 4) <= remaining;
}
/**
* Factory: parse a frame header from its header bytes (6 for v2.2, 10 for v2.3/v2.4).
*
* Note: It only *parses* and does light validation. It does not read payload bytes.
*/
function readFrameHeader(uint8Array, majorVer, warningCollector) {
	switch (majorVer) {
		case 2: return parseFrameHeaderV22(uint8Array, majorVer, warningCollector);
		case 3:
		case 4: return parseFrameHeaderV23V24(uint8Array, majorVer, warningCollector);
		default: throw makeUnexpectedMajorVersionError$1(majorVer);
	}
}
function parseFrameHeaderV22(uint8Array, majorVer, warningCollector) {
	const header = {
		id: require_BasicParser.textDecode(uint8Array.subarray(0, 3), "ascii"),
		length: require_BasicParser.UINT24_BE.get(uint8Array, 3)
	};
	if (!header.id.match(/^[A-Z0-9]{3}$/)) warningCollector.addWarning(`Invalid ID3v2.${majorVer} frame-header-ID: ${header.id}`);
	return header;
}
function parseFrameHeaderV23V24(uint8Array, majorVer, warningCollector) {
	const header = {
		id: require_BasicParser.textDecode(uint8Array.subarray(0, 4), "ascii"),
		length: (majorVer === 4 ? require_id3v2.UINT32SYNCSAFE : require_BasicParser.UINT32_BE).get(uint8Array, 4),
		flags: readFrameFlags(uint8Array.subarray(8, 10), majorVer)
	};
	if (!header.id.match(/^[A-Z0-9]{4}$/)) warningCollector.addWarning(`Invalid ID3v2.${majorVer} frame-header-ID: ${header.id}`);
	return header;
}
function makeUnexpectedMajorVersionError$1(majorVer) {
	throw new Id3v2ContentError(`Unexpected majorVer: ${majorVer}`);
}
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/id3v2/ID3v2ChapterToken.js
/**
* Data portion of `CHAP` sub frame
*/
var ChapterInfo = {
	len: 16,
	get: (buf, off) => {
		const startOffset = require_BasicParser.UINT32_BE.get(buf, off + 8);
		const endOffset = require_BasicParser.UINT32_BE.get(buf, off + 12);
		return {
			startTime: require_BasicParser.UINT32_BE.get(buf, off),
			endTime: require_BasicParser.UINT32_BE.get(buf, off + 4),
			startOffset: startOffset === 0xffffffff ? void 0 : startOffset,
			endOffset: endOffset === 0xffffffff ? void 0 : endOffset
		};
	}
};
var debug = (0, (/* @__PURE__ */ require_rolldown_runtime.__toESM(require_src$1.require_src(), 1)).default)("music-metadata:id3v2:frame-parser");
var defaultEnc = "latin1";
var urlEnc = {
	encoding: defaultEnc,
	bom: false
};
function parseGenre(origVal, maxEntries = require_BasicParser.defaultMaxMetadataEntries) {
	const genres = [];
	const addGenre = (value) => {
		if (genres.length >= maxEntries) throw new Id3v2ContentError(`TCON value count ${genres.length + 1} exceeds entry limit ${maxEntries}`);
		genres.push(value);
	};
	let word = "";
	for (let offset = 0; offset < origVal.length;) {
		const open = origVal.indexOf("(", offset);
		if (open < 0) {
			word += origVal.slice(offset);
			break;
		}
		word += origVal.slice(offset, open);
		if (origVal[open + 1] === "(") {
			word += "(";
			offset = open + 2;
			continue;
		}
		const close = origVal.indexOf(")", open + 1);
		if (close < 0) break;
		if (word !== "") {
			addGenre(word);
			word = "";
		}
		const genre = parseGenreCode(origVal.slice(open + 1, close));
		if (genre) addGenre(genre);
		offset = close + 1;
	}
	if (word) {
		if (genres.length === 0 && word.match(/^\d*$/)) word = parseGenreCode(word);
		if (word) addGenre(word);
	}
	return genres;
}
function parseGenreCode(code) {
	if (code === "RX") return "Remix";
	if (code === "CR") return "Cover";
	if (code.match(/^\d*$/)) return require_lib.Genres[Number.parseInt(code, 10)];
}
var FrameParser = class FrameParser {
	maxEntries;
	embeddedFrameDepth = 0;
	major;
	warningCollector;
	/**
	* Create id3v2 frame parser
	* @param major - Major version, e.g. (4) for  id3v2.4
	* @param warningCollector - Used to collect decode issue
	*/
	constructor(major, warningCollector, maxEntries = require_BasicParser.defaultMaxMetadataEntries) {
		this.maxEntries = maxEntries;
		this.major = major;
		this.warningCollector = warningCollector;
	}
	validateTextValues = (count, context) => {
		if (count > this.maxEntries) throw new Id3v2ContentError(`${context} value count ${count} exceeds entry limit ${this.maxEntries}`);
	};
	readData(uint8Array, type, includeCovers) {
		if (uint8Array.length === 0) {
			if (type === "CHAP" || type === "CTOC") throw new Id3v2ContentError(`Truncated ${type} header`);
			this.warningCollector.addWarning(`id3v2.${this.major} header has empty tag type=${type}`);
			return;
		}
		const { encoding, bom } = require_lib.TextEncodingToken.get(uint8Array, 0);
		const length = uint8Array.length;
		let offset = 0;
		let output = [];
		const nullTerminatorLength = FrameParser.getNullTerminatorLength(encoding);
		let fzero;
		debug(`Parsing tag type=${type}, encoding=${encoding}, bom=${bom}`);
		switch (type !== "TXXX" && type[0] === "T" ? "T*" : type) {
			case "T*":
			case "GRP1":
			case "GP1":
			case "IPL":
			case "IPLS":
			case "MVIN":
			case "MVNM":
			case "PCS":
			case "PCST": {
				let text;
				try {
					text = FrameParser.trimNullPadding(require_lib.decodeString(uint8Array.subarray(1), encoding));
				} catch (error) {
					if (error instanceof Error) {
						this.warningCollector.addWarning(`id3v2.${this.major} type=${type} header has invalid string value: ${error.message}`);
						break;
					}
					throw error;
				}
				switch (type) {
					case "TMCL":
					case "TIPL":
					case "IPL":
					case "IPLS":
						output = this.functionList(this.splitValue(type, text));
						break;
					case "TRK":
					case "TRCK":
					case "TPOS":
					case "TIT1":
					case "TIT2":
					case "TIT3":
						output = text;
						break;
					case "TCOM":
					case "TEXT":
					case "TOLY":
					case "TOPE":
					case "TPE1":
					case "TSRC":
						output = this.splitValue(type, text);
						break;
					case "TCO":
					case "TCON": {
						const genres = [];
						for (const value of this.splitValue(type, text)) for (const genre of parseGenre(value, this.maxEntries)) {
							this.validateTextValues(genres.length + 1, "TCON");
							genres.push(genre);
						}
						output = genres;
						break;
					}
					case "PCS":
					case "PCST":
						output = this.major >= 4 ? this.splitValue(type, text) : [text];
						output = Array.isArray(output) && output[0] === "" ? 1 : 0;
						break;
					default: output = this.major >= 4 ? this.splitValue(type, text) : [text];
				}
				break;
			}
			case "TXXX": {
				const idAndData = FrameParser.readIdentifierAndData(uint8Array.subarray(1), encoding);
				output = {
					description: idAndData.id,
					text: this.splitValue(type, FrameParser.trimNullPadding(require_lib.decodeString(idAndData.data, encoding)), idAndData.id)
				};
				break;
			}
			case "PIC":
			case "APIC":
				if (includeCovers) {
					const pic = {};
					uint8Array = uint8Array.subarray(1);
					switch (this.major) {
						case 2:
							pic.format = require_lib.decodeString(uint8Array.subarray(0, 3), "latin1");
							uint8Array = uint8Array.subarray(3);
							break;
						case 3:
						case 4:
							fzero = require_lib.findZero(uint8Array, defaultEnc);
							pic.format = require_lib.decodeString(uint8Array.subarray(0, fzero), defaultEnc);
							uint8Array = uint8Array.subarray(fzero + 1);
							break;
						default: throw makeUnexpectedMajorVersionError(this.major);
					}
					pic.format = FrameParser.fixPictureMimeType(pic.format);
					pic.type = require_id3v2.AttachedPictureType[uint8Array[0]];
					uint8Array = uint8Array.subarray(1);
					fzero = require_lib.findZero(uint8Array, encoding);
					pic.description = require_lib.decodeString(uint8Array.subarray(0, fzero), encoding);
					uint8Array = uint8Array.subarray(fzero + nullTerminatorLength);
					pic.data = uint8Array;
					output = pic;
				}
				break;
			case "CNT":
			case "PCNT":
				output = require_lib.decodeUintBE(uint8Array);
				break;
			case "SYLT": {
				const syltHeader = require_lib.SyncTextHeader.get(uint8Array, 0);
				uint8Array = uint8Array.subarray(require_lib.SyncTextHeader.len);
				const result = {
					descriptor: "",
					language: syltHeader.language,
					contentType: syltHeader.contentType,
					timeStampFormat: syltHeader.timeStampFormat,
					syncText: []
				};
				let readSyllables = false;
				while (uint8Array.length > 0) {
					const nullStr = FrameParser.readNullTerminatedString(uint8Array, syltHeader.encoding);
					uint8Array = uint8Array.subarray(nullStr.len);
					if (readSyllables) {
						this.validateTextValues(result.syncText.length + 1, "SYLT");
						const timestamp = require_BasicParser.UINT32_BE.get(uint8Array, 0);
						uint8Array = uint8Array.subarray(require_BasicParser.UINT32_BE.len);
						result.syncText.push({
							text: nullStr.text,
							timestamp
						});
					} else {
						result.descriptor = nullStr.text;
						readSyllables = true;
					}
				}
				output = result;
				break;
			}
			case "ULT":
			case "USLT":
			case "COM":
			case "COMM": {
				const textHeader = require_lib.TextHeader.get(uint8Array, offset);
				offset += require_lib.TextHeader.len;
				const descriptorStr = FrameParser.readNullTerminatedString(uint8Array.subarray(offset), textHeader.encoding);
				offset += descriptorStr.len;
				const textStr = FrameParser.readNullTerminatedString(uint8Array.subarray(offset), textHeader.encoding);
				output = {
					language: textHeader.language,
					descriptor: descriptorStr.text,
					text: textStr.text
				};
				break;
			}
			case "UFID": {
				const ufid = FrameParser.readIdentifierAndData(uint8Array, defaultEnc);
				output = {
					owner_identifier: ufid.id,
					identifier: ufid.data
				};
				break;
			}
			case "PRIV": {
				const priv = FrameParser.readIdentifierAndData(uint8Array, defaultEnc);
				output = {
					owner_identifier: priv.id,
					data: priv.data
				};
				break;
			}
			case "POPM": {
				uint8Array = uint8Array.subarray(offset);
				const emailStr = FrameParser.readNullTerminatedString(uint8Array, urlEnc);
				const email = emailStr.text;
				uint8Array = uint8Array.subarray(emailStr.len);
				if (uint8Array.length === 0) {
					this.warningCollector.addWarning(`id3v2.${this.major} type=${type} POPM frame missing rating byte`);
					output = {
						email,
						rating: 0,
						counter: void 0
					};
					break;
				}
				const rating = require_BasicParser.UINT8.get(uint8Array, 0);
				const counterBytes = uint8Array.subarray(require_BasicParser.UINT8.len);
				output = {
					email,
					rating,
					counter: counterBytes.length > 0 ? require_lib.decodeUintBE(counterBytes) : void 0
				};
				break;
			}
			case "GEOB": {
				const encoding = require_lib.TextEncodingToken.get(uint8Array, 0);
				uint8Array = uint8Array.subarray(1);
				const mimeTypeStr = FrameParser.readNullTerminatedString(uint8Array, urlEnc);
				const mimeType = mimeTypeStr.text;
				uint8Array = uint8Array.subarray(mimeTypeStr.len);
				const filenameStr = FrameParser.readNullTerminatedString(uint8Array, encoding);
				const filename = filenameStr.text;
				uint8Array = uint8Array.subarray(filenameStr.len);
				const descriptionStr = FrameParser.readNullTerminatedString(uint8Array, encoding);
				const description = descriptionStr.text;
				uint8Array = uint8Array.subarray(descriptionStr.len);
				output = {
					type: mimeType,
					filename,
					description,
					data: uint8Array
				};
				break;
			}
			case "WCOM":
			case "WCOP":
			case "WOAF":
			case "WOAR":
			case "WOAS":
			case "WORS":
			case "WPAY":
			case "WPUB":
				output = FrameParser.readNullTerminatedString(uint8Array, urlEnc).text;
				break;
			case "WXXX": {
				const encoding = require_lib.TextEncodingToken.get(uint8Array, 0);
				uint8Array = uint8Array.subarray(1);
				const descriptionStr = FrameParser.readNullTerminatedString(uint8Array, encoding);
				const description = descriptionStr.text;
				uint8Array = uint8Array.subarray(descriptionStr.len);
				output = {
					description,
					url: FrameParser.trimNullPadding(require_lib.decodeString(uint8Array, defaultEnc))
				};
				break;
			}
			case "WFD":
			case "WFED":
				output = uint8Array[0] <= 3 ? FrameParser.readNullTerminatedString(uint8Array.subarray(1), {
					encoding,
					bom
				}).text : FrameParser.readNullTerminatedString(uint8Array, urlEnc).text;
				break;
			case "MCDI":
				output = uint8Array.subarray(0, length);
				break;
			case "CHAP":
				debug("Reading CHAP");
				fzero = uint8Array.indexOf(0);
				if (fzero < 0) throw new Id3v2ContentError("Missing CHAP element ID terminator");
				if (length - fzero - 1 < ChapterInfo.len) throw new Id3v2ContentError("Truncated CHAP header");
				output = {
					label: require_lib.decodeString(uint8Array.subarray(0, fzero), defaultEnc),
					info: ChapterInfo.get(uint8Array, fzero + 1),
					frames: this.readEmbeddedFrames(uint8Array, fzero + 1 + ChapterInfo.len, includeCovers)
				};
				break;
			case "CTOC": {
				debug("Reading CTOC");
				const idEnd = uint8Array.indexOf(0);
				if (idEnd < 0) throw new Id3v2ContentError("Missing CTOC element ID terminator");
				if (length - idEnd - 1 < 2) throw new Id3v2ContentError("Truncated CTOC header");
				const label = require_lib.decodeString(uint8Array.subarray(0, idEnd), defaultEnc);
				offset = idEnd + 1;
				const flags = require_BasicParser.UINT8.get(uint8Array, offset++);
				const topLevel = (flags & 2) !== 0;
				const ordered = (flags & 1) !== 0;
				const entryCount = require_BasicParser.UINT8.get(uint8Array, offset++);
				const childElementIds = [];
				for (let i = 0; i < entryCount; i++) {
					const end = uint8Array.indexOf(0, offset);
					if (end < 0) throw new Id3v2ContentError("Truncated CTOC child element ID");
					const childId = require_lib.decodeString(uint8Array.subarray(offset, end), defaultEnc);
					childElementIds.push(childId);
					offset = end + 1;
				}
				output = {
					label,
					flags: {
						topLevel,
						ordered
					},
					childElementIds,
					frames: this.readEmbeddedFrames(uint8Array, offset, includeCovers)
				};
				break;
			}
			default: debug(`Warning: unsupported id3v2-tag-type: ${type}`);
		}
		return output;
	}
	readEmbeddedFrames(data, offset, includeCovers) {
		const frames = /* @__PURE__ */ new Map();
		const headerLength = getFrameHeaderLength(this.major);
		while (offset < data.length) {
			if (data.length - offset < headerLength) throw new Id3v2ContentError("Truncated embedded ID3v2 frame header");
			const frame = readFrameHeader(data.subarray(offset), this.major, this.warningCollector);
			offset += headerLength;
			if (frame.length > data.length - offset) throw new Id3v2ContentError(`Embedded ID3v2 frame ${frame.id} size ${frame.length} exceeds remaining chapter data`);
			this.validateTextValues(frames.size + 1, "Embedded frame");
			if (this.embeddedFrameDepth >= 32) throw new Id3v2ContentError("Embedded ID3v2 frame nesting exceeds limit 32");
			++this.embeddedFrameDepth;
			let value;
			try {
				value = this.readData(data.subarray(offset, offset + frame.length), frame.id, includeCovers);
			} finally {
				--this.embeddedFrameDepth;
			}
			offset += frame.length;
			frames.set(frame.id, value);
		}
		return frames;
	}
	static readNullTerminatedString(uint8Array, encoding) {
		const originalLen = uint8Array.length;
		const zeroIndex = require_lib.findZero(uint8Array, encoding.encoding);
		if (zeroIndex >= originalLen) return {
			text: require_lib.decodeString(uint8Array, encoding.encoding),
			len: originalLen
		};
		const txt = uint8Array.subarray(0, zeroIndex);
		return {
			text: require_lib.decodeString(txt, encoding.encoding),
			len: zeroIndex + FrameParser.getNullTerminatorLength(encoding.encoding)
		};
	}
	static fixPictureMimeType(pictureType) {
		pictureType = pictureType.toLocaleLowerCase();
		switch (pictureType) {
			case "jpg": return "image/jpeg";
			case "png": return "image/png";
		}
		return pictureType;
	}
	/**
	* Converts TMCL (Musician credits list) or TIPL (Involved people list)
	* @param entries
	*/
	functionList(entries) {
		const roles = /* @__PURE__ */ new Map();
		for (let i = 0; i < entries.length; i += 2) {
			const role = entries[i];
			const people = entries[i + 1];
			if (role === void 0 || people === void 0) break;
			const names = require_lib.splitText(people, ",", "people-list", this.validateTextValues, { keepEmpty: true });
			roles.set(role, (roles.get(role) ?? []).concat(names));
		}
		return Object.fromEntries(roles);
	}
	/**
	* id3v2.4 defines that multiple T* values are separated by 0x00
	* id3v2.3 defines that TCOM, TEXT, TOLY, TOPE & TPE1 values are separated by /
	* (TCON/TCO genre values are NOT slash-separated in ID3v2.3)
	* @param tag - Tag name
	* @param text - Concatenated tag value
	* @param description - User text description, for legacy slash-separated list compatibility
	* @returns Split tag value
	*/
	splitValue(tag, text, description = "") {
		let values;
		if (this.major < 4) {
			values = require_lib.splitText(text, "\0", tag, this.validateTextValues, { keepEmpty: true });
			if (values.length > 1) {
				if (tag !== "IPL" && tag !== "IPLS") this.warningCollector.addWarning(`ID3v2.${this.major} ${tag} uses non standard null-separator.`);
			} else if ([
				"TPE1",
				"TPE2",
				"TPE3",
				"TPE4",
				"TCOM",
				"TEXT",
				"TOLY",
				"TOPE",
				"TP1",
				"TCM",
				"TXT",
				"TOA",
				"TOL",
				"TSRC",
				"IPL",
				"IPLS"
			].includes(tag) || tag === "TXXX" && [
				"ARTISTS",
				"MUSICBRAINZ ARTIST ID",
				"MUSICBRAINZ COMPOSER ID",
				"MUSICBRAINZ ORIGINAL ARTIST ID",
				"MUSICBRAINZ ALBUM ARTIST ID",
				"MUSICBRAINZ ALBUM TYPE",
				"ISRC"
			].includes(description.toUpperCase())) values = require_lib.splitText(text, "/", tag, this.validateTextValues, { keepEmpty: true });
		} else values = require_lib.splitText(text, "\0", tag, this.validateTextValues, { keepEmpty: true });
		return FrameParser.trimArray(values);
	}
	static trimArray(values) {
		return values.map((value) => FrameParser.trimNullPadding(value).trim());
	}
	static trimNullPadding(value) {
		let end = value.length;
		while (end > 0 && value.charCodeAt(end - 1) === 0) end--;
		return end === value.length ? value : value.slice(0, end);
	}
	static readIdentifierAndData(uint8Array, encoding) {
		const idStr = FrameParser.readNullTerminatedString(uint8Array, {
			encoding,
			bom: false
		});
		return {
			id: idStr.text,
			data: uint8Array.subarray(idStr.len)
		};
	}
	static getNullTerminatorLength(enc) {
		return enc.startsWith("utf-16") ? 2 : 1;
	}
};
var Id3v2ContentError = class extends require_BasicParser.makeUnexpectedFileContentError("id3v2") {};
function makeUnexpectedMajorVersionError(majorVer) {
	throw new Id3v2ContentError(`Unexpected majorVer: ${majorVer}`);
}
Object.defineProperty(exports, "FrameParser", {
	enumerable: true,
	get: function() {
		return FrameParser;
	}
});
Object.defineProperty(exports, "Id3v2ContentError", {
	enumerable: true,
	get: function() {
		return Id3v2ContentError;
	}
});
Object.defineProperty(exports, "getFrameHeaderLength", {
	enumerable: true,
	get: function() {
		return getFrameHeaderLength;
	}
});
Object.defineProperty(exports, "getId3v24FrameLength", {
	enumerable: true,
	get: function() {
		return getId3v24FrameLength;
	}
});
Object.defineProperty(exports, "readFrameHeader", {
	enumerable: true,
	get: function() {
		return readFrameHeader;
	}
});
