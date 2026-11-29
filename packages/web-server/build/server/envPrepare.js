const require_rolldown_runtime = require("./rolldown-runtime.js");
let node_os = require("node:os");
let node_path = require("node:path");
const require_nodejs = require("./nodejs.js");
const require_download = require("./download.js");
const require_preload_helper = require("./preload-helper.js");
node_os = require_rolldown_runtime.__toESM(node_os);
node_path = require_rolldown_runtime.__toESM(node_path);
// ../../web-server/src/envPrepare.ts
var nativeName = require_nodejs.getNativeName();
var nativeLibPath = node_path.default.join(__dirname, `../native/${nativeName}`);
var tempDir = node_path.default.join(node_os.default.tmpdir(), `any_listen_native_lib`);
var downloadNativeLib = async (filePath) => {
	if (await require_nodejs.checkFile(filePath)) return;
	const url = `https://github.com/any-listen/any-listen-web-server-native-lib/releases/download/v12/${require_nodejs.basename(filePath)}`;
	const tempFilePath = `${filePath}.tmp`;
	await require_nodejs.removeFileIgnoreError(tempFilePath).catch(() => {});
	console.log("\nDownloading native lib from:", url);
	console.log("Save to:", filePath);
	console.log("\nPlease wait, it may take a while");
	console.log("If the download is slow, please try manually download it from the url");
	let preProgress = 0;
	await require_download.simpleDownload(url, tempFilePath, { onProgress: (progress) => {
		if (progress.progress == 100) console.log(`Download progress: ${progress.progress}%`);
		else {
			const curP = Math.trunc(progress.progress / 10);
			if (curP != preProgress) {
				console.log(`Download progress: ${progress.progress}% - ${progress.speed}/s`);
				preProgress = curP;
			}
		}
	} });
	await require_nodejs.renamePath(tempFilePath, filePath);
};
var unpackNativeLib = async (filePath) => {
	const { unpack } = await require_preload_helper.__vitePreload(async () => {
		const { unpack } = await Promise.resolve().then(() => require("./tar.js"));
		return { unpack };
	}, void 0, {}.url);
	await require_nodejs.checkAndCreateDir(nativeLibPath);
	await unpack(filePath, nativeLibPath).catch(async () => {
		await require_nodejs.removePath(nativeLibPath);
	});
};
var envPrepare = async () => {
	if (await require_nodejs.checkFile(nativeLibPath)) return;
	console.log("Native lib not found, will download it");
	await require_nodejs.checkAndCreateDir(tempDir);
	const filePath = node_path.default.join(tempDir, `${nativeName.replace(/_\d+$/, "")}.tar.gz`);
	await downloadNativeLib(filePath);
	await unpackNativeLib(filePath);
	console.log("Native lib prepare done");
};
exports.envPrepare = envPrepare;
