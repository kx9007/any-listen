const require_rolldown_runtime = require("./rolldown-runtime.js");
const require_src$1 = require("./src.js");
const require_BasicParser = require("./BasicParser.js");
const require_lib = require("./lib2.js");
var debug = (0, (/* @__PURE__ */ require_rolldown_runtime.__toESM(require_src$1.require_src(), 1)).default)("music-metadata:parser:ID3");
/**
* Parse the audio payload and collect any trailing ID3v1 metadata.
*/
var AbstractID3Parser = class extends require_BasicParser.BasicParser {
	async parse() {
		try {
			await this.postId3v2Parse();
			if (!(this.options.skipPostHeaders && this.metadata.hasAny())) await new require_lib.ID3v1Parser(this.metadata, this.tokenizer, this.options).parse();
			this.finalize();
		} catch (err) {
			if (err instanceof require_BasicParser.EndOfStreamError) debug("End-of-stream");
			else throw err;
		}
	}
	finalize() {}
};
Object.defineProperty(exports, "AbstractID3Parser", {
	enumerable: true,
	get: function() {
		return AbstractID3Parser;
	}
});
