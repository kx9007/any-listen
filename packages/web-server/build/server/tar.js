require("./rolldown-runtime.js");
const require_preload_helper = require("./preload-helper.js");
// ../nodejs/tar.ts
var unpack = async (filePath, dist, opts = {}) => {
	const { x } = await require_preload_helper.__vitePreload(async () => {
		const { x } = await Promise.resolve().then(() => require("./index.min.js"));
		return { x };
	}, void 0, {}.url);
	return x({
		file: filePath,
		C: dist,
		...opts
	});
};
exports.unpack = unpack;
