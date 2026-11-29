const require_rolldown_runtime = require("./rolldown-runtime.js");
const require_nodejs = require("./nodejs.js");
let node_fs = require("node:fs");
let node_child_process = require("node:child_process");
node_fs = require_rolldown_runtime.__toESM(node_fs);
// ../nodejs/logs.ts
var logcat = {
	path: "",
	log(message) {
		node_fs.default.appendFile(this.path, `${message}\n`, (error) => {
			if (error) console.error("write color error:", error);
		});
	}
};
var createSimpleLogcat = async (path, name) => {
	const instence = Object.create(logcat);
	await require_nodejs.checkAndCreateDir(path);
	instence.path = require_nodejs.joinPath(path, name);
	return (message) => {
		instence.log(message);
	};
};
var readLastLines = async (filePath, lineCount = 100) => {
	if (!await require_nodejs.checkFile(filePath)) return "";
	return new Promise((resolve, reject) => {
		if (process.platform === "win32") {
			const script = `[Console]::OutputEncoding=[System.Text.Encoding]::UTF8; Get-Content -LiteralPath '${filePath.replace(/'/g, "''")}' -Encoding UTF8 -Tail ${lineCount}`;
			(0, node_child_process.execFile)("powershell", ["-Command", script], { encoding: "utf8" }, (error, stdout, stderr) => {
				if (error) {
					console.error("exec error:", error);
					reject(error);
					return;
				}
				if (stderr) {
					console.error("stderr:", stderr);
					reject(new Error(stderr));
					return;
				}
				resolve(stdout);
			});
		} else (0, node_child_process.execFile)("tail", [
			"-n",
			String(lineCount),
			filePath
		], {
			encoding: "utf8",
			env: {
				LANG: "en_US.UTF-8",
				LC_ALL: "en_US.UTF-8"
			}
		}, (error, stdout, stderr) => {
			if (error) {
				console.error("exec error:", error);
				reject(error);
				return;
			}
			if (stderr) {
				console.error("stderr:", stderr);
				reject(new Error(stderr));
				return;
			}
			resolve(stdout);
		});
	});
};
// ../nodejs/Event.ts
var Event = class {
	listeners;
	constructor() {
		this.listeners = /* @__PURE__ */ new Map();
	}
	on(eventName, listener) {
		let targetListeners = this.listeners.get(eventName);
		if (!targetListeners) this.listeners.set(eventName, targetListeners = []);
		targetListeners.push(listener);
		return () => {
			this.off(eventName, listener);
		};
	}
	once(eventName, listener) {
		const onceListener = (...args) => {
			this.off(eventName, onceListener);
			listener(...args);
		};
		this.on(eventName, onceListener);
		return () => {
			this.off(eventName, onceListener);
		};
	}
	off(eventName, listener) {
		let targetListeners = this.listeners.get(eventName);
		if (!targetListeners) return;
		const index = targetListeners.indexOf(listener);
		if (index < 0) return;
		targetListeners.splice(index, 1);
	}
	emit(eventName, ...args) {
		setImmediate(() => {
			let targetListeners = this.listeners.get(eventName);
			if (!targetListeners) return;
			for (const listener of Array.from(targetListeners)) listener(...args);
		});
	}
	offAll(eventName) {
		if (!this.listeners.get(eventName)) return;
		this.listeners.delete(eventName);
	}
	z_(p) {}
};
Object.defineProperty(exports, "Event", {
	enumerable: true,
	get: function() {
		return Event;
	}
});
Object.defineProperty(exports, "createSimpleLogcat", {
	enumerable: true,
	get: function() {
		return createSimpleLogcat;
	}
});
Object.defineProperty(exports, "readLastLines", {
	enumerable: true,
	get: function() {
		return readLastLines;
	}
});
