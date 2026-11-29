let node_worker_threads = require("node:worker_threads");
const require_message2call = require("./message2call.js");
// ../app/modules/worker/utils/worker.ts
var exposeWorker = async (obj) => {
	return new Promise((resolve, reject) => {
		const handlePortMessage = (port) => {
			if (!port || !(port instanceof node_worker_threads.MessagePort)) return;
			const message2call = require_message2call.createMessage2Call({
				exposeObj: obj,
				isSendErrorStack: true,
				timeout: 0,
				sendMessage(data) {
					port.postMessage(data);
				}
			});
			port.on("message", (message) => {
				message2call.message(message);
			});
			resolve(message2call);
		};
		node_worker_threads.parentPort === null || node_worker_threads.parentPort === void 0 || node_worker_threads.parentPort.once("message", handlePortMessage);
	});
};
Object.defineProperty(exports, "exposeWorker", {
	enumerable: true,
	get: function() {
		return exposeWorker;
	}
});
