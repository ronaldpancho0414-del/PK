(function (workerScript) {
	if (!/MSIE 10/i.test(navigator.userAgent)) {
		try {
			var blob = new Blob(["\
var fakeIdToId = {};\
onmessage = function (event) {\
	var data = event.data,\
		name = data.name,\
		fakeId = data.fakeId,\
		time;\
	if (data.hasOwnProperty('time')) {\
		time = data.time;\
	}\
	switch (name) {\
		case 'setInterval':\
			fakeIdToId[fakeId] = setInterval(function () {\
				postMessage({fakeId: fakeId});\
			}, time);\
			break;\
		case 'clearInterval':\
			if (fakeIdToId.hasOwnProperty(fakeId)) {\
				clearInterval(fakeIdToId[fakeId]);\
				delete fakeIdToId[fakeId];\
			}\
			break;\
	}\
};\
"]);
			workerScript = window.URL.createObjectURL(blob);
		} catch (error) {
			/* Blob is not supported, use fallback timer */
		}
	}

	var nativeSetInterval = window.setInterval.bind(window);
	var nativeClearInterval = window.clearInterval.bind(window);
	var worker = null;
	var fakeIdToCallback = {};
	var nativeIntervalIds = new Set();
	var lastFakeId = 0;
	var maxFakeId = 0x7FFFFFFF;
	var logPrefix = 'HackTimer.js: ';

	function getFakeId() {
		do {
			if (lastFakeId >= maxFakeId) {
				lastFakeId = 0;
			} else {
				lastFakeId++;
			}
		} while (fakeIdToCallback.hasOwnProperty('bg_' + lastFakeId));
		return lastFakeId;
	}

	if (typeof Worker !== 'undefined' && workerScript && workerScript !== 'HackTimerWorker.js') {
		try {
			worker = new Worker(workerScript);
			worker.onmessage = function (event) {
				var fakeId = event.data && event.data.fakeId;
				var request = fakeIdToCallback.hasOwnProperty(fakeId) ? fakeIdToCallback[fakeId] : null;
				if (request && typeof request.callback === 'function') {
					request.callback.apply(window, request.parameters);
				}
			};
			worker.onerror = function (event) {
				console.log(logPrefix + 'Worker error', event);
			};
		} catch (error) {
			worker = null;
			console.log(logPrefix + 'Worker initialisation failed, falling back to native timers');
		}
	}

	window.createBackgroundInterval = function (callback, time /* , parameters */) {
		var params = Array.prototype.slice.call(arguments, 2);
		if (worker) {
			var fakeId = 'bg_' + getFakeId();
			fakeIdToCallback[fakeId] = {
				callback: callback,
				parameters: params
			};
			worker.postMessage({
				name: 'setInterval',
				fakeId: fakeId,
				time: time
			});
			return fakeId;
		}
		var nativeId = nativeSetInterval.apply(window, [callback, time].concat(params));
		nativeIntervalIds.add(nativeId);
		return nativeId;
	};

	window.clearBackgroundInterval = function (id) {
		if (typeof id === 'string' && fakeIdToCallback.hasOwnProperty(id)) {
			delete fakeIdToCallback[id];
			if (worker) {
				worker.postMessage({
					name: 'clearInterval',
					fakeId: id
				});
			}
			return;
		}
		if (nativeIntervalIds.has(id)) {
			nativeIntervalIds.delete(id);
			nativeClearInterval(id);
		}
	};
})('HackTimerWorker.js');