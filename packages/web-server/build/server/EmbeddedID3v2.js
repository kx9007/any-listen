const require_BasicParser = require("./BasicParser.js");
const require_FrameParser = require("./FrameParser.js");
const require_TokenizerView = require("./TokenizerView.js");
const require_lib = require("./lib2.js");
// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/id3v2/EmbeddedID3v2.js
/** Borrow the chunk payload; consume its remainder while leaving container padding to the caller. */
async function parseEmbeddedID3v2(metadata, tokenizer, options, size) {
	require_BasicParser.validateAllocation(size, options);
	if (size < require_lib.ID3v2Header.len || tokenizer.fileInfo.size !== void 0 && size > tokenizer.fileInfo.size - tokenizer.position) throw new require_BasicParser.EndOfStreamError();
	const embeddedTokenizer = require_TokenizerView.createTokenizerView(tokenizer, size);
	try {
		await require_lib.parseID3v2(metadata, embeddedTokenizer, options);
		await embeddedTokenizer.consumeRemainder();
	} catch (error) {
		if (error instanceof require_TokenizerView.TokenizerBoundaryError) throw new require_FrameParser.Id3v2ContentError(`Embedded ID3v2 read exceeds chunk boundary: ${error.message}`);
		throw error;
	} finally {
		await embeddedTokenizer.close();
	}
}
Object.defineProperty(exports, "parseEmbeddedID3v2", {
	enumerable: true,
	get: function() {
		return parseEmbeddedID3v2;
	}
});
