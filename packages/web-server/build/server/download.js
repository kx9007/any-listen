const require_rolldown_runtime = require("./rolldown-runtime.js");
const require_nodejs = require("./nodejs.js");
let node_events = require("node:events");
let node_fs = require("node:fs");
let node_path = require("node:path");
let node_perf_hooks = require("node:perf_hooks");
let node_http = require("node:http");
let node_https = require("node:https");
let node_url = require("node:url");
node_fs = require_rolldown_runtime.__toESM(node_fs);
node_path = require_rolldown_runtime.__toESM(node_path);
node_http = require_rolldown_runtime.__toESM(node_http);
node_https = require_rolldown_runtime.__toESM(node_https);
// ../nodejs/download/request.ts
var defaultOptions$1 = { method: "get" };
var sendRequest = (url, options, callback) => {
	const urlParse = new node_url.URL(url);
	const httpOptions = {
		host: urlParse.hostname,
		port: urlParse.port,
		path: urlParse.pathname + urlParse.search,
		method: options.method
	};
	if (options.params) httpOptions.path += `${urlParse.search ? "&" : "?"}${Object.entries(options.params).map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join("&")}`;
	if (options.headers) httpOptions.headers = { ...options.headers };
	if (options.agent) httpOptions.agent = options.agent;
	return urlParse.protocol == "https:" ? node_https.default.request(httpOptions, callback) : node_http.default.request(httpOptions, callback);
};
var applyTimeout = (request, time) => {
	let timeout = setTimeout(() => {
		timeout = null;
		if (request.destroyed) return;
		request.destroy(/* @__PURE__ */ new Error("Request timeout"));
	}, time);
	request.on("response", () => {
		if (!timeout) return;
		clearTimeout(timeout);
		timeout = null;
	});
};
function request(url, _options, callback) {
	let options = {
		...defaultOptions$1,
		..._options
	};
	const request = sendRequest(url, options, callback);
	if (options.timeout) applyTimeout(request, options.timeout);
	return request;
}
// ../../../node_modules/.pnpm/tunnel@0.0.6/node_modules/tunnel/lib/tunnel.js
var require_tunnel$1 = /* @__PURE__ */ require_rolldown_runtime.__commonJSMin(((exports) => {
	require("net");
	var tls = require("tls");
	var http = require("http");
	require("https");
	var events = require("events");
	require("assert");
	var util = require("util");
	exports.httpOverHttp = httpOverHttp;
	exports.httpsOverHttp = httpsOverHttp;
	function httpOverHttp(options) {
		var agent = new TunnelingAgent(options);
		agent.request = http.request;
		return agent;
	}
	function httpsOverHttp(options) {
		var agent = new TunnelingAgent(options);
		agent.request = http.request;
		agent.createSocket = createSecureSocket;
		agent.defaultPort = 443;
		return agent;
	}
	function TunnelingAgent(options) {
		var self = this;
		self.options = options || {};
		self.proxyOptions = self.options.proxy || {};
		self.maxSockets = self.options.maxSockets || http.Agent.defaultMaxSockets;
		self.requests = [];
		self.sockets = [];
		self.on("free", function onFree(socket, host, port, localAddress) {
			var options = toOptions(host, port, localAddress);
			for (var i = 0, len = self.requests.length; i < len; ++i) {
				var pending = self.requests[i];
				if (pending.host === options.host && pending.port === options.port) {
					self.requests.splice(i, 1);
					pending.request.onSocket(socket);
					return;
				}
			}
			socket.destroy();
			self.removeSocket(socket);
		});
	}
	util.inherits(TunnelingAgent, events.EventEmitter);
	TunnelingAgent.prototype.addRequest = function addRequest(req, host, port, localAddress) {
		var self = this;
		var options = mergeOptions({ request: req }, self.options, toOptions(host, port, localAddress));
		if (self.sockets.length >= this.maxSockets) {
			self.requests.push(options);
			return;
		}
		self.createSocket(options, function(socket) {
			socket.on("free", onFree);
			socket.on("close", onCloseOrRemove);
			socket.on("agentRemove", onCloseOrRemove);
			req.onSocket(socket);
			function onFree() {
				self.emit("free", socket, options);
			}
			function onCloseOrRemove(err) {
				self.removeSocket(socket);
				socket.removeListener("free", onFree);
				socket.removeListener("close", onCloseOrRemove);
				socket.removeListener("agentRemove", onCloseOrRemove);
			}
		});
	};
	TunnelingAgent.prototype.createSocket = function createSocket(options, cb) {
		var self = this;
		var placeholder = {};
		self.sockets.push(placeholder);
		var connectOptions = mergeOptions({}, self.proxyOptions, {
			method: "CONNECT",
			path: options.host + ":" + options.port,
			agent: false,
			headers: { host: options.host + ":" + options.port }
		});
		if (options.localAddress) connectOptions.localAddress = options.localAddress;
		if (connectOptions.proxyAuth) {
			connectOptions.headers = connectOptions.headers || {};
			connectOptions.headers["Proxy-Authorization"] = "Basic " + new Buffer(connectOptions.proxyAuth).toString("base64");
		}
		debug("making CONNECT request");
		var connectReq = self.request(connectOptions);
		connectReq.useChunkedEncodingByDefault = false;
		connectReq.once("response", onResponse);
		connectReq.once("upgrade", onUpgrade);
		connectReq.once("connect", onConnect);
		connectReq.once("error", onError);
		connectReq.end();
		function onResponse(res) {
			res.upgrade = true;
		}
		function onUpgrade(res, socket, head) {
			process.nextTick(function() {
				onConnect(res, socket, head);
			});
		}
		function onConnect(res, socket, head) {
			connectReq.removeAllListeners();
			socket.removeAllListeners();
			if (res.statusCode !== 200) {
				debug("tunneling socket could not be established, statusCode=%d", res.statusCode);
				socket.destroy();
				var error = /* @__PURE__ */ new Error("tunneling socket could not be established, statusCode=" + res.statusCode);
				error.code = "ECONNRESET";
				options.request.emit("error", error);
				self.removeSocket(placeholder);
				return;
			}
			if (head.length > 0) {
				debug("got illegal response body from proxy");
				socket.destroy();
				var error = /* @__PURE__ */ new Error("got illegal response body from proxy");
				error.code = "ECONNRESET";
				options.request.emit("error", error);
				self.removeSocket(placeholder);
				return;
			}
			debug("tunneling connection has established");
			self.sockets[self.sockets.indexOf(placeholder)] = socket;
			return cb(socket);
		}
		function onError(cause) {
			connectReq.removeAllListeners();
			debug("tunneling socket could not be established, cause=%s\n", cause.message, cause.stack);
			var error = /* @__PURE__ */ new Error("tunneling socket could not be established, cause=" + cause.message);
			error.code = "ECONNRESET";
			options.request.emit("error", error);
			self.removeSocket(placeholder);
		}
	};
	TunnelingAgent.prototype.removeSocket = function removeSocket(socket) {
		var pos = this.sockets.indexOf(socket);
		if (pos === -1) return;
		this.sockets.splice(pos, 1);
		var pending = this.requests.shift();
		if (pending) this.createSocket(pending, function(socket) {
			pending.request.onSocket(socket);
		});
	};
	function createSecureSocket(options, cb) {
		var self = this;
		TunnelingAgent.prototype.createSocket.call(self, options, function(socket) {
			var hostHeader = options.request.getHeader("host");
			var tlsOptions = mergeOptions({}, self.options, {
				socket,
				servername: hostHeader ? hostHeader.replace(/:.*$/, "") : options.host
			});
			var secureSocket = tls.connect(0, tlsOptions);
			self.sockets[self.sockets.indexOf(socket)] = secureSocket;
			cb(secureSocket);
		});
	}
	function toOptions(host, port, localAddress) {
		if (typeof host === "string") return {
			host,
			port,
			localAddress
		};
		return host;
	}
	function mergeOptions(target) {
		for (var i = 1, len = arguments.length; i < len; ++i) {
			var overrides = arguments[i];
			if (typeof overrides === "object") {
				var keys = Object.keys(overrides);
				for (var j = 0, keyLen = keys.length; j < keyLen; ++j) {
					var k = keys[j];
					if (overrides[k] !== void 0) target[k] = overrides[k];
				}
			}
		}
		return target;
	}
	var debug;
	if ({}.NODE_DEBUG && /\btunnel\b/.test({}.NODE_DEBUG)) debug = function() {
		var args = Array.prototype.slice.call(arguments);
		if (typeof args[0] === "string") args[0] = "TUNNEL: " + args[0];
		else args.unshift("TUNNEL:");
		console.error.apply(console, args);
	};
	else debug = function() {};
}));
// ../nodejs/download/util.ts
var import_tunnel = (/* @__PURE__ */ require_rolldown_runtime.__commonJSMin(((exports, module) => {
	module.exports = require_tunnel$1();
})))();
var STATUS = {
	idle: "IDLE",
	init: "INIT",
	running: "RUNNING",
	paused: "PAUSED",
	stopped: "STOPPED",
	completed: "COMPLETED",
	error: "ERROR",
	failed: "FAILED"
};
var getRequestAgent = (url, proxy) => {
	let options;
	if (proxy) options = { proxy: {
		host: proxy.host,
		port: proxy.port
	} };
	return options ? (url.startsWith("https:") ? import_tunnel.httpsOverHttp : import_tunnel.httpOverHttp)(options) : void 0;
};
// ../nodejs/download/Downloader.ts
var defaultChunkInfo = {
	path: "",
	startByte: "0",
	endByte: ""
};
var defaultRequestOptions = {
	method: "get",
	headers: {}
};
var defaultOptions = {
	forceResume: true,
	timeout: 2e4,
	requestOptions: { ...defaultRequestOptions }
};
var Task = class extends node_events.EventEmitter {
	resumeLastChunk;
	downloadUrl;
	chunkInfo;
	status;
	options;
	requestOptions;
	ws = null;
	progress = {
		total: 0,
		downloaded: 0,
		speed: 0,
		progress: 0
	};
	statsEstimate = {
		time: 0,
		bytes: 0,
		prevBytes: 0
	};
	requestInstance = null;
	maxRedirectNum = 2;
	redirectNum = 0;
	dataWriteQueueLength = 0;
	closeWaiting = false;
	timeout = null;
	constructor(url, savePath, options = {}) {
		super();
		this.resumeLastChunk = null;
		this.downloadUrl = url;
		this.chunkInfo = {
			...defaultChunkInfo,
			savePath,
			startByte: "0"
		};
		this.options = {
			...defaultOptions,
			...options
		};
		this.requestOptions = {
			...defaultRequestOptions,
			...this.options.requestOptions || {}
		};
		this.requestOptions.headers = this.requestOptions.headers ? { ...this.requestOptions.headers } : {};
		this.status = STATUS.idle;
	}
	async __init() {
		const { savePath, startByte, endByte } = this.chunkInfo;
		this.redirectNum = 0;
		this.progress.downloaded = 0;
		this.progress.progress = 0;
		this.progress.speed = 0;
		this.dataWriteQueueLength = 0;
		this.closeWaiting = false;
		this.__clearTimeout();
		this.__startTimeout();
		if (startByte) this.requestOptions.headers.range = `bytes=${startByte}-${endByte}`;
		else delete this.requestOptions.headers.range;
		if (!savePath) return;
		return new Promise((resolve, reject) => {
			node_fs.default.stat(savePath, async (errStat, stats) => {
				if (errStat) {
					if (errStat.code == "ENOENT") {
						const dir = node_path.default.dirname(savePath);
						await node_fs.default.promises.mkdir(dir, { recursive: true }).catch(() => {});
					} else {
						this.__handleError(errStat);
						reject(errStat);
						return;
					}
				} else if (stats.size >= 10) {
					node_fs.default.open(savePath, "r", (errOpen, fd) => {
						if (errOpen) {
							this.__handleError(errOpen);
							reject(errOpen);
							return;
						}
						node_fs.default.read(fd, Buffer.alloc(10), 0, 10, stats.size - 10, (errRead, bytesRead, buffer) => {
							if (errRead) {
								this.__handleError(errRead);
								reject(errRead);
								return;
							}
							node_fs.default.close(fd, (errClose) => {
								if (errClose) {
									this.__handleError(errClose);
									reject(errClose);
									return;
								}
								this.resumeLastChunk = buffer;
								this.progress.downloaded = stats.size;
								this.requestOptions.headers.range = `bytes=${stats.size - 10}-${endByte || ""}`;
								resolve();
							});
						});
					});
					return;
				} else if (stats.size > 0) {
					node_fs.default.unlink(savePath, () => {
						resolve();
					});
					return;
				}
				resolve();
			});
		});
	}
	__httpFetch(url, options) {
		let redirected = false;
		this.requestInstance = request(url, options).on("response", (response) => {
			if (response.statusCode !== 200 && response.statusCode !== 206) {
				if (response.statusCode == 416) {
					node_fs.default.unlink(this.chunkInfo.savePath, (err) => {
						this.__handleError(new Error(response.statusMessage));
						this.chunkInfo.startByte = "0";
						this.resumeLastChunk = null;
						this.progress.downloaded = 0;
						if (err) this.__handleError(err);
					});
					return;
				}
				if ((response.statusCode == 301 || response.statusCode == 302) && response.headers.location && this.redirectNum < this.maxRedirectNum) {
					console.log("current url:", url);
					console.log("redirect to:", response.headers.location);
					redirected = true;
					this.redirectNum++;
					const location = response.headers.location;
					this.__httpFetch(location, options);
					return;
				}
				this.status = STATUS.failed;
				this.emit("fail", response);
				this.__clearTimeout();
				this.__closeRequest();
				this.__closeWriteStream();
				return;
			}
			this.emit("response", response);
			try {
				this.__initDownload(response);
			} catch (error) {
				this.__handleError(error);
				return;
			}
			this.status = STATUS.running;
			this.__startTimeout();
			response.on("data", this.__handleWriteData.bind(this)).on("error", (err) => {
				this.__handleError(err);
			}).on("end", () => {
				if (response.complete) this.__handleComplete();
				else this.stop();
			});
		}).on("error", (err) => {
			this.__handleError(err);
		}).on("close", () => {
			if (redirected) return;
			this.__closeWriteStream();
		}).end();
	}
	__initDownload(response) {
		this.progress.total = response.headers["content-length"] ? parseInt(response.headers["content-length"]) : 0;
		if (!this.progress.total) {
			this.__handleError(/* @__PURE__ */ new Error("Content length is 0"));
			return;
		}
		let options = {};
		if (this.options.forceResume || response.headers["accept-ranges"] !== "none" || typeof response.headers["accept-ranges"] == "string" && parseInt(response.headers["accept-ranges"].replace(/^bytes=(\d+)/, "$1")) > 0) {
			options.flags = "a";
			if (this.progress.downloaded) this.progress.total -= 10;
		} else if (this.chunkInfo.startByte != "0") {
			this.__handleError(/* @__PURE__ */ new Error("The resource cannot be resumed download."));
			return;
		}
		this.progress.total += this.progress.downloaded;
		this.statsEstimate.prevBytes = this.progress.downloaded;
		if (!this.chunkInfo.savePath) {
			this.__handleError(/* @__PURE__ */ new Error("Chunk save Path is not set."));
			return;
		}
		this.ws = node_fs.default.createWriteStream(this.chunkInfo.savePath, options);
		this.ws.on("finish", () => {
			if (this.closeWaiting) return;
			this.__closeWriteStream();
		});
		this.ws.on("error", (err) => {
			node_fs.default.unlink(this.chunkInfo.savePath, (unlinkErr) => {
				this.__handleError(err);
				this.chunkInfo.startByte = "0";
				this.resumeLastChunk = null;
				this.progress.downloaded = 0;
				if (unlinkErr && unlinkErr.code !== "ENOENT") this.__handleError(unlinkErr);
			});
		});
	}
	__handleComplete() {
		if (this.status == STATUS.error) return;
		this.__clearTimeout();
		this.__closeWriteStream().then(() => {
			if (this.progress.downloaded == this.progress.total) {
				this.status = STATUS.completed;
				this.emit("completed");
			} else {
				this.status = STATUS.stopped;
				this.emit("stop");
			}
		});
	}
	__handleError(error) {
		if (this.status == STATUS.error) return;
		this.status = STATUS.error;
		this.__clearTimeout();
		this.__closeRequest();
		this.__closeWriteStream();
		if (error.message == "aborted") return;
		this.emit("error", error);
	}
	async __closeWriteStream() {
		return new Promise((resolve, reject) => {
			if (!this.ws) {
				resolve();
				return;
			}
			if (this.closeWaiting || this.dataWriteQueueLength) {
				this.closeWaiting ||= true;
				this.ws.on("close", resolve);
			} else this.ws.close((err) => {
				if (err) {
					this.status = STATUS.error;
					this.emit("error", err);
					reject(err);
					return;
				}
				this.ws = null;
				resolve();
			});
		});
	}
	__closeRequest() {
		if (!this.requestInstance || this.requestInstance.destroyed) return;
		this.requestInstance.destroy();
		this.requestInstance = null;
	}
	__handleWriteData(chunk) {
		if (this.resumeLastChunk) {
			const result = this.__handleDiffChunk(chunk);
			if (result) chunk = result;
			else {
				this.__handleStop().finally(() => {
					console.log("Resume failed, response chunk does not match.");
					node_fs.default.unlink(this.chunkInfo.savePath, (unlinkErr) => {
						this.chunkInfo.startByte = "0";
						this.resumeLastChunk = null;
						if (unlinkErr && unlinkErr.code !== "ENOENT") {
							this.__handleError(unlinkErr);
							return;
						}
						this.start();
					});
				});
				return;
			}
		}
		if (this.status == STATUS.stopped || this.ws == null) {
			console.log("cancel write");
			return;
		}
		this.dataWriteQueueLength++;
		this.__startTimeout();
		this.__calculateProgress(chunk.length);
		this.ws.write(chunk, (err) => {
			var _this$ws;
			this.dataWriteQueueLength--;
			if (this.status == STATUS.running) this.__calculateProgress(0);
			if (err) {
				console.log(err);
				this.__handleError(err);
				return;
			}
			if (this.closeWaiting && !this.dataWriteQueueLength) (_this$ws = this.ws) === null || _this$ws === void 0 || _this$ws.close();
		});
	}
	__handleDiffChunk(chunk) {
		let resumeLastChunkLen = this.resumeLastChunk.length;
		let chunkLen = chunk.length;
		let isOk;
		if (chunkLen >= resumeLastChunkLen) {
			isOk = chunk.subarray(0, resumeLastChunkLen).toString("hex") === this.resumeLastChunk.toString("hex");
			if (!isOk) return null;
			this.resumeLastChunk = null;
			return chunk.subarray(resumeLastChunkLen);
		}
		isOk = chunk.subarray(0, chunkLen).toString("hex") === this.resumeLastChunk.subarray(0, chunkLen).toString("hex");
		if (!isOk) return null;
		this.resumeLastChunk = this.resumeLastChunk.subarray(chunkLen);
		return chunk.subarray(chunkLen);
	}
	async __handleStop() {
		this.__clearTimeout();
		this.__closeRequest();
		return this.__closeWriteStream();
	}
	__clearTimeout() {
		if (!this.timeout) return;
		clearTimeout(this.timeout);
		this.timeout = null;
	}
	__startTimeout() {
		this.__clearTimeout();
		this.timeout = setTimeout(() => {
			this.__handleError(/* @__PURE__ */ new Error("download timeout"));
		}, this.options.timeout);
	}
	__calculateProgress(receivedBytes) {
		const currentTime = node_perf_hooks.performance.now();
		const elaspsedTime = currentTime - this.statsEstimate.time;
		const progress = this.progress;
		progress.downloaded += receivedBytes;
		progress.progress = progress.total ? progress.downloaded / progress.total * 100 : -1;
		if (progress.downloaded === progress.total && this.dataWriteQueueLength == 0 || elaspsedTime > 1e3) {
			this.statsEstimate.time = currentTime;
			this.statsEstimate.bytes = progress.downloaded - this.statsEstimate.prevBytes;
			this.statsEstimate.prevBytes = progress.downloaded;
			this.emit("progress", {
				total: progress.total,
				downloaded: progress.downloaded,
				progress: progress.progress,
				speed: this.statsEstimate.bytes,
				writeQueue: this.dataWriteQueueLength
			});
		}
	}
	async start() {
		this.status = STATUS.init;
		await this.__init();
		if (this.status !== STATUS.init) return;
		this.status = STATUS.running;
		this.__httpFetch(this.downloadUrl, this.requestOptions);
		this.emit("start");
	}
	async stop() {
		if (this.status == STATUS.stopped || this.status == STATUS.completed) return;
		this.status = STATUS.stopped;
		await this.__handleStop();
		this.emit("stop");
	}
	refreshUrl(url) {
		this.downloadUrl = url;
	}
	updateSaveInfo(filePath, fileName) {
		this.chunkInfo.savePath = node_path.default.join(filePath, fileName);
	}
};
// ../nodejs/download/index.ts
var noop = () => {};
var createDownload = ({ url, path, method = "get", forceResume, proxy, headers = {}, onCompleted = noop, onError = noop, onFail = noop, onStart = noop, onStop = noop, onProgress = noop }) => {
	const dl = new Task(url, path, {
		requestOptions: {
			method,
			headers: {
				"User-Agent": "Mozilla/5.0 (Windows NT 10.0; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/69.0.3497.100 Safari/537.36",
				...headers
			},
			agent: getRequestAgent(url, proxy),
			timeout: 6e4
		},
		forceResume
	});
	dl.on("completed", () => {
		onCompleted();
	}).on("error", (err) => {
		if (err.message === "socket hang up") return;
		onError(err);
	}).on("start", () => {
		onStart();
	}).on("progress", (stats) => {
		const speed = require_nodejs.sizeFormate(stats.speed);
		onProgress({
			progress: parseInt(stats.progress.toFixed(2)),
			speed,
			downloaded: stats.downloaded,
			total: stats.total,
			writeQueue: stats.writeQueue
		});
	}).on("stop", () => {
		onStop();
	}).on("fail", (resp) => {
		onFail(resp);
	});
	dl.start().catch((err) => {
		onError(err);
	});
	return dl;
};
var simpleDownload = async (url, path, options = {}) => {
	return new Promise((resolve, reject) => {
		createDownload({
			url,
			path,
			headers: options.headers,
			proxy: options.proxy,
			onProgress: options.onProgress,
			onCompleted() {
				resolve();
			},
			onError(err) {
				reject(err);
			},
			onFail(resp) {
				reject(/* @__PURE__ */ new Error(`request error: ${resp.statusMessage}`));
			},
			onStop() {
				reject(/* @__PURE__ */ new Error("request stopped"));
			}
		});
	});
};
Object.defineProperty(exports, "simpleDownload", {
	enumerable: true,
	get: function() {
		return simpleDownload;
	}
});
