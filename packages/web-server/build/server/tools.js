const require_rolldown_runtime = require("./rolldown-runtime.js");
const require_nodejs = require("./nodejs.js");
let node_path = require("node:path");
let node_fs_promises = require("node:fs/promises");
node_path = require_rolldown_runtime.__toESM(node_path);
// ../nodejs/SimpleSingleEvent.ts
var SingleEvent = class {
	listeners;
	constructor() {
		this.listeners = [];
	}
	on(listener) {
		this.listeners.push(listener);
		return () => {
			this.off(listener);
		};
	}
	once(listener) {
		const onceListener = (...args) => {
			this.off(onceListener);
			listener(...args);
		};
		this.on(onceListener);
		return () => {
			this.off(onceListener);
		};
	}
	off(listener) {
		const index = this.listeners.indexOf(listener);
		if (index < 0) return;
		this.listeners.splice(index, 1);
	}
	emit(...args) {
		setImmediate(() => {
			for (const listener of Array.from(this.listeners)) listener(...args);
		});
	}
	offAll() {
		this.listeners.length = 0;
	}
};
// ../nodejs/tools.ts
var removeDB = async (dataPath) => {
	const dbPath = node_path.default.join(dataPath, require_nodejs.DB_NAME);
	try {
		await Promise.all([
			(0, node_fs_promises.unlink)(dbPath),
			(0, node_fs_promises.unlink)(`${dbPath}-wal`),
			(0, node_fs_promises.unlink)(`${dbPath}-shm`)
		]);
	} catch {}
};
var getListDataMD5 = (listData) => {
	return require_nodejs.toMD5(JSON.stringify(listData));
};
var getDefaultAutoBackupPath = (appDataPath) => {
	return node_path.default.join(appDataPath, "backup");
};
Object.defineProperty(exports, "SingleEvent", {
	enumerable: true,
	get: function() {
		return SingleEvent;
	}
});
Object.defineProperty(exports, "getDefaultAutoBackupPath", {
	enumerable: true,
	get: function() {
		return getDefaultAutoBackupPath;
	}
});
Object.defineProperty(exports, "getListDataMD5", {
	enumerable: true,
	get: function() {
		return getListDataMD5;
	}
});
Object.defineProperty(exports, "removeDB", {
	enumerable: true,
	get: function() {
		return removeDB;
	}
});
