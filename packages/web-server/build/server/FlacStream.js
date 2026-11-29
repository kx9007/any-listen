const require_rolldown_runtime = require("./rolldown-runtime.js");
const require_src$1 = require("./src.js");
const require_BasicParser = require("./BasicParser.js");
const require_lib = require("./lib2.js");
const require_FlacParser = require("./FlacParser.js");
const require_VorbisStream = require("./VorbisStream.js");
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/ogg/flac/FlacStream.js
var import_src = /* @__PURE__ */ require_rolldown_runtime.__toESM(require_src$1.require_src(), 1);
var FlacContentError = class extends require_BasicParser.makeUnexpectedFileContentError("FLAC") {};
var debug = (0, import_src.default)("music-metadata:parser:ogg:flac");
/**
* Ref:
* - https://xiph.org/flac/ogg_mapping.html
*/
var FlacStream = class {
	metadata;
	options;
	flacParser;
	lastPageHeader;
	lastGranulePosition;
	durationOnLastPage = true;
	isMetadataComplete = false;
	identified = false;
	packetParts = [];
	packetLength = 0;
	constructor(metadata, options, tokenizer) {
		this.metadata = metadata;
		this.options = options;
		this.flacParser = new require_FlacParser.FlacParser(this.metadata, tokenizer, options);
	}
	/** Assemble metadata packets using the page lacing table. */
	async parsePage(header, pageData, lacingValues = /* @__PURE__ */ new Uint8Array()) {
		this.lastPageHeader = header;
		if (header.absoluteGranulePosition >= 0) this.lastGranulePosition = header.absoluteGranulePosition;
		if (this.isMetadataComplete) return;
		if (header.headerType.continued !== this.packetLength > 0) throw new FlacContentError("Invalid Ogg/FLAC packet continuation");
		if (lacingValues.reduce((sum, length) => sum + length, 0) !== pageData.length) throw new FlacContentError("Ogg/FLAC lacing does not match page data");
		let offset = 0;
		for (const length of lacingValues) {
			require_BasicParser.validateAllocation(this.packetLength + length, this.options);
			if (length > 0) {
				if (this.packetParts.length >= require_BasicParser.getMaxMetadataEntries(this.options)) throw new FlacContentError("Buffered Ogg/FLAC segment count exceeds entry limit");
				this.packetParts.push(pageData.subarray(offset, offset + length));
				this.packetLength += length;
			}
			offset += length;
			if (length < 255) {
				const packet = new Uint8Array(this.packetLength);
				let position = 0;
				for (const part of this.packetParts) {
					packet.set(part, position);
					position += part.length;
				}
				this.packetParts = [];
				this.packetLength = 0;
				await this.parsePacket(packet);
				if (this.isMetadataComplete) break;
			}
		}
		if (header.headerType.lastPage) await this.flush();
	}
	async parsePacket(packet) {
		if (!this.identified) {
			await this.parseFirstPage(packet);
			this.identified = true;
			return;
		}
		if (packet.length < require_VorbisStream.BlockHeader.len) throw new FlacContentError("Truncated Ogg/FLAC metadata header");
		const header = require_VorbisStream.BlockHeader.get(packet, 0);
		if (header.type === require_VorbisStream.BlockType.STREAMINFO) throw new FlacContentError("Unexpected repeated Ogg/FLAC STREAMINFO");
		if (header.length !== packet.length - require_VorbisStream.BlockHeader.len) throw new FlacContentError("Ogg/FLAC metadata block length does not match packet");
		await this.parseDataBlock(header, packet.subarray(require_VorbisStream.BlockHeader.len));
		this.isMetadataComplete = header.lastBlock;
	}
	calculateDuration(enfOfStream) {
		if (this.lastPageHeader && (enfOfStream || this.lastPageHeader.headerType.lastPage) && this.metadata.format.sampleRate && this.lastGranulePosition !== void 0) {
			this.metadata.setFormat("numberOfSamples", this.lastGranulePosition);
			this.metadata.setFormat("duration", this.lastGranulePosition / this.metadata.format.sampleRate);
		}
	}
	async parseFirstPage(packet) {
		debug("First Ogg/FLAC packet");
		if (packet.length !== 13 + require_VorbisStream.BlockHeader.len + require_FlacParser.BlockStreamInfo.len) throw new FlacContentError("Invalid Ogg/FLAC identification packet length");
		if (packet[0] !== 127 || require_lib.FourCcToken.get(packet, 1) !== "FLAC" || packet[5] !== 1 || require_lib.FourCcToken.get(packet, 9) !== "fLaC") throw new FlacContentError("Invalid Ogg/FLAC preamble or mapping version");
		const header = require_VorbisStream.BlockHeader.get(packet, 13);
		if (header.type !== require_VorbisStream.BlockType.STREAMINFO || header.length !== require_FlacParser.BlockStreamInfo.len) throw new FlacContentError("Invalid Ogg/FLAC STREAMINFO header");
		await this.parseDataBlock(header, packet.subarray(17));
		this.isMetadataComplete = header.lastBlock;
	}
	async parseDataBlock(blockHeader, pageData) {
		debug(`blockHeader type=${blockHeader.type}, length=${blockHeader.length}`);
		switch (blockHeader.type) {
			case require_VorbisStream.BlockType.STREAMINFO: {
				const streamInfo = require_FlacParser.BlockStreamInfo.get(pageData, 0);
				return this.flacParser.processsStreamInfo(streamInfo);
			}
			case require_VorbisStream.BlockType.PADDING: break;
			case require_VorbisStream.BlockType.APPLICATION: break;
			case require_VorbisStream.BlockType.SEEKTABLE:
			case require_VorbisStream.BlockType.CUESHEET: break;
			case require_VorbisStream.BlockType.VORBIS_COMMENT: return this.flacParser.parseComment(pageData);
			case require_VorbisStream.BlockType.PICTURE:
				if (!this.options.skipCovers) {
					this.validatePicture(pageData);
					const picture = new require_VorbisStream.VorbisPictureToken(pageData.length).get(pageData, 0);
					return this.flacParser.addPictureTag(picture);
				}
				break;
			default: this.metadata.addWarning(`Unknown block type: ${blockHeader.type}`);
		}
	}
	validatePicture(data) {
		if (data.length < 32) throw new FlacContentError("Truncated Ogg/FLAC picture");
		const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
		const mimeLength = view.getUint32(4);
		if (mimeLength > data.length - 32) throw new FlacContentError("Ogg/FLAC picture MIME length exceeds block");
		const descriptionLength = view.getUint32(8 + mimeLength);
		if (descriptionLength > data.length - 32 - mimeLength) throw new FlacContentError("Ogg/FLAC picture description length exceeds block");
		const headerLength = 32 + mimeLength + descriptionLength;
		if (view.getUint32(headerLength - 4) !== data.length - headerLength) throw new FlacContentError("Ogg/FLAC picture data length does not match block");
	}
	async flush() {
		if (this.packetLength > 0 || this.identified && !this.isMetadataComplete) throw new FlacContentError("Truncated Ogg/FLAC metadata packet");
	}
};
exports.FlacStream = FlacStream;
