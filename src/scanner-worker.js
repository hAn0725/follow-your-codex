"use strict";

const { parentPort, workerData } = require("node:worker_threads");
const { CodexScanner } = require("./codex-scanner");

let scanner;
parentPort.on("message", (source) => {
  try {
    parentPort.postMessage({ snapshot: source === "scan" ? (scanner ??= new CodexScanner(workerData)).scan() : require("./local-sources").scanLocal(source, undefined, workerData.persistentCacheDir) });
  } catch (error) {
    parentPort.postMessage({ error: error.message });
  }
});
