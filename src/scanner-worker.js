"use strict";

const { parentPort, workerData } = require("node:worker_threads");
const { CodexScanner } = require("./codex-scanner");

const scanner = new CodexScanner(workerData);
parentPort.on("message", (source) => {
  try {
    parentPort.postMessage({ snapshot: source === "scan" ? scanner.scan() : require("./local-sources").scanLocal(source) });
  } catch (error) {
    parentPort.postMessage({ error: error.message });
  }
});
