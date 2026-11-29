require("./rolldown-runtime.js");
const require_BasicParser = require("./BasicParser.js");
const require_FrameParser = require("./FrameParser.js");
const require_id3v2 = require("./id3v2.js");
const require_lib = require("./lib2.js");
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/id3v2/ID3v2Parser.js
var ID3v2Parser = class ID3v2Parser extends require_BasicParser.BasicParser {
	static removeUnsyncBytes(buffer) {
		let readI = 0;
		let writeI = 0;
		while (readI < buffer.length - 1) {
			if (readI !== writeI) buffer[writeI] = buffer[readI];
			readI += buffer[readI] === 255 && buffer[readI + 1] === 0 ? 2 : 1;
			writeI++;
		}
		if (readI < buffer.length) buffer[writeI++] = buffer[readI];
		return buffer.subarray(0, writeI);
	}
	static readFrameData(uint8Array, frameHeader, majorVer, includeCovers, warningCollector, maxEntries) {
		const frameParser = new require_FrameParser.FrameParser(majorVer, warningCollector, maxEntries);
		switch (majorVer) {
			case 2: return frameParser.readData(uint8Array, frameHeader.id, includeCovers);
			case 3:
			case 4:
				var _frameHeader$flags, _frameHeader$flags2;
				if ((_frameHeader$flags = frameHeader.flags) === null || _frameHeader$flags === void 0 ? void 0 : _frameHeader$flags.format.unsynchronisation) uint8Array = ID3v2Parser.removeUnsyncBytes(uint8Array);
				if ((_frameHeader$flags2 = frameHeader.flags) === null || _frameHeader$flags2 === void 0 ? void 0 : _frameHeader$flags2.format.data_length_indicator) uint8Array = uint8Array.subarray(4, uint8Array.length);
				return frameParser.readData(uint8Array, frameHeader.id, includeCovers);
			default: throw makeUnexpectedMajorVersionError(majorVer);
		}
	}
	/**
	* Create a combined tag key, of tag & description
	* @param tag e.g.: COM
	* @param description e.g. iTunPGAP
	* @returns string e.g. COM:iTunPGAP
	*/
	static makeDescriptionTagName(tag, description) {
		return tag + (description ? `:${description}` : "");
	}
	id3Header;
	headerType;
	async parse() {
		const id3Header = await this.tokenizer.readToken(require_lib.ID3v2Header);
		if (id3Header.fileIdentifier !== "ID3") throw new require_FrameParser.Id3v2ContentError("expected ID3-header file-identifier 'ID3' was not found");
		const fileSize = this.tokenizer.fileInfo.size;
		if (fileSize !== void 0) {
			const remainingBytes = fileSize - this.tokenizer.position;
			if (id3Header.size > remainingBytes) throw new require_FrameParser.Id3v2ContentError(`ID3v2 tag size ${id3Header.size} exceeds remaining file size ${remainingBytes}`);
		}
		this.id3Header = id3Header;
		this.headerType = `ID3v2.${id3Header.version.major}`;
		await this.parseId3Data(id3Header.size);
		if (id3Header.version.major === 4 && id3Header.flags.footer) await this.tokenizer.ignore(10);
		const chapters = this.mapId3v2Chapters(this.metadata.native[this.headerType]);
		this.metadata.setFormat("chapters", chapters);
	}
	static getExtendedHeaderSize(data, major) {
		if (data.length < require_BasicParser.UINT32_BE.len) throw new require_FrameParser.Id3v2ContentError("ID3v2 extended header size field exceeds tag boundary");
		const extendedHeaderSize = major === 4 ? require_id3v2.UINT32SYNCSAFE.get(data, 0) : require_BasicParser.UINT32_BE.get(data, 0) + 4;
		if (extendedHeaderSize < (major === 4 ? 6 : 10) || extendedHeaderSize > data.length) throw new require_FrameParser.Id3v2ContentError(`Invalid ID3v2 extended header size: ${extendedHeaderSize}`);
		return extendedHeaderSize;
	}
	async parseId3Data(dataLen) {
		const uint8Array = await require_BasicParser.readBuffer(this.tokenizer, dataLen, this.options, void 0, (message) => new require_FrameParser.Id3v2ContentError(message));
		const tags = this.parseMetadata(uint8Array);
		for (const tag of tags) switch (tag.id) {
			case "TXXX":
				if (tag.value) await this.handleTag(tag, tag.value.text, () => tag.value.description);
				break;
			default: await (Array.isArray(tag.value) ? Promise.all(tag.value.map((value) => this.addTag(tag.id, value))) : this.addTag(tag.id, tag.value));
		}
		if (this.id3Header.version.major === 3) await this.mapRecordingDate(tags);
	}
	async mapRecordingDate(tags) {
		var _discogs$value;
		const text = (id) => {
			var _tags$findLast;
			return (_tags$findLast = tags.findLast((tag) => tag.id === id && tag.value.at(-1))) === null || _tags$findLast === void 0 || (_tags$findLast = _tags$findLast.value) === null || _tags$findLast === void 0 ? void 0 : _tags$findLast.at(-1);
		};
		const discogs = tags.findLast((tag) => tag.id === "TXXX" && tag.value.description.toUpperCase() === "DISCOGS_RELEASED" && tag.value.text.at(-1));
		const explicit = text("TDRC") ?? text("TDRV") ?? (discogs === null || discogs === void 0 || (_discogs$value = discogs.value) === null || _discogs$value === void 0 ? void 0 : _discogs$value.text.at(-1));
		if (explicit) {
			await this.metadata.postMap(this.headerType, {
				id: "date",
				value: explicit
			});
			return;
		}
		const year = text("TYER");
		if (!year || !/^\d{4}$/.test(year)) return;
		let date = year;
		const dayMonth = text("TDAT");
		if (dayMonth && /^\d{4}$/.test(dayMonth)) {
			const day = Number(dayMonth.slice(0, 2));
			const month = Number(dayMonth.slice(2));
			const y = Number(year);
			const daysInMonth = [
				31,
				y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0) ? 29 : 28,
				31,
				30,
				31,
				30,
				31,
				31,
				30,
				31,
				30,
				31
			];
			if (day >= 1 && day <= daysInMonth[month - 1]) {
				date += `-${dayMonth.slice(2)}-${dayMonth.slice(0, 2)}`;
				const time = text("TIME");
				if (time && /^([01]\d|2[0-3])[0-5]\d$/.test(time)) date += `T${time.slice(0, 2)}:${time.slice(2)}`;
			}
		}
		await this.metadata.postMap(this.headerType, {
			id: "date",
			value: date
		});
	}
	async handleTag(tag, values, descriptor, resolveValue = (value) => value) {
		await Promise.all(values.map((value) => this.addTag(ID3v2Parser.makeDescriptionTagName(tag.id, descriptor(value)), resolveValue(value))));
	}
	async addTag(id, value) {
		await this.metadata.addTag(this.headerType, id, value);
	}
	static *frames(data, header, warnings, maxEntries) {
		if (header.flags.unsynchronisation && header.version.major < 4) data = ID3v2Parser.removeUnsyncBytes(data);
		if (header.flags.isExtendedHeader) data = data.subarray(ID3v2Parser.getExtendedHeaderSize(data, header.version.major));
		let offset = 0;
		let frameCount = 0;
		while (true) {
			if (offset === data.length) break;
			if (data[offset] === 0) {
				if (data.subarray(offset).some((byte) => byte !== 0)) warnings.addWarning("Non-zero bytes found in ID3v2 padding");
				break;
			}
			const frameHeaderLength = require_FrameParser.getFrameHeaderLength(header.version.major);
			if (offset + frameHeaderLength > data.length) {
				warnings.addWarning("Illegal ID3v2 tag length");
				break;
			}
			const frameHeaderBytes = data.subarray(offset, offset + frameHeaderLength);
			offset += frameHeaderLength;
			const frameHeader = require_FrameParser.readFrameHeader(frameHeaderBytes, header.version.major, warnings);
			if (header.version.major === 4) {
				const frameLength = require_FrameParser.getId3v24FrameLength(data, offset, frameHeaderBytes, frameHeader.length);
				if (frameLength !== frameHeader.length) {
					warnings.addWarning(`ID3v2.4 frame ${frameHeader.id} size is not a synchsafe integer, read it as a plain 32-bit integer`, "plain-frame-length");
					frameHeader.length = frameLength;
				}
			}
			if (++frameCount > maxEntries) throw new require_FrameParser.Id3v2ContentError("Frame count exceeds entry limit");
			const frameDataBytes = data.subarray(offset, offset + frameHeader.length);
			offset += frameHeader.length;
			yield {
				frameHeader,
				frameDataBytes
			};
		}
	}
	parseMetadata(data) {
		const tags = [];
		for (const { frameHeader, frameDataBytes } of ID3v2Parser.frames(data, this.id3Header, this.metadata, require_BasicParser.getMaxMetadataEntries(this.options))) {
			const values = ID3v2Parser.readFrameData(frameDataBytes, frameHeader, this.id3Header.version.major, !this.options.skipCovers, this.metadata, require_BasicParser.getMaxMetadataEntries(this.options));
			if (values) tags.push({
				id: frameHeader.id,
				value: values
			});
		}
		return tags;
	}
	/**
	* Convert parsed ID3v2 chapter frames (CHAP / CTOC) to generic `format.chapters`.
	*
	* This function expects the `native` tags already to contain parsed `CHAP` and `CTOC` frame values,
	* as produced by `FrameParser.readData`.
	*/
	mapId3v2Chapters(id3Tags) {
		if (!id3Tags) return;
		const chapFrames = id3Tags.filter((t) => t.id === "CHAP").map((t) => t.value);
		if (!chapFrames.length) return;
		const topLevelToc = id3Tags.filter((t) => t.id === "CTOC").map((t) => t.value).find((t) => t.flags.topLevel);
		const chapterById = /* @__PURE__ */ new Map();
		for (const chap of chapFrames) chapterById.set(chap.label, chap);
		const orderedIds = topLevelToc === null || topLevelToc === void 0 ? void 0 : topLevelToc.childElementIds;
		const chapters = [];
		const maxChapterCount = require_BasicParser.getMaxChapterCount(this.options);
		const source = orderedIds ?? [...chapterById.keys()].sort((left, right) => {
			var _chapterById$get, _chapterById$get2;
			return (((_chapterById$get = chapterById.get(left)) === null || _chapterById$get === void 0 ? void 0 : _chapterById$get.info.startTime) ?? 0) - (((_chapterById$get2 = chapterById.get(right)) === null || _chapterById$get2 === void 0 ? void 0 : _chapterById$get2.info.startTime) ?? 0);
		});
		for (const id of source) {
			const chap = chapterById.get(id);
			if (!chap) continue;
			const frames = chap.frames;
			const title = frames.get("TIT2") ?? "";
			if (chapters.length >= maxChapterCount) {
				this.metadata.addWarning(`Chapter count exceeds the ${maxChapterCount} chapter limit`);
				break;
			}
			chapters.push({
				id,
				title,
				url: frames.get("WXXX"),
				start: chap.info.startTime / 1e3,
				end: chap.info.endTime / 1e3,
				image: frames.get("APIC")
			});
		}
		return chapters.length ? chapters : void 0;
	}
};
function makeUnexpectedMajorVersionError(majorVer) {
	throw new require_FrameParser.Id3v2ContentError(`Unexpected majorVer: ${majorVer}`);
}
exports.ID3v2Parser = ID3v2Parser;
