
let activeRequests = 0;
const listeners = new Set();

function notify() {
  listeners.forEach((listener) => listener());
}

export function startApiLoading() {
  activeRequests += 1;
  notify();
}

export function stopApiLoading() {
  activeRequests = Math.max(0, activeRequests - 1);
  notify();
}

export function subscribeApiLoading(listener) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getApiLoadingSnapshot() {
  return activeRequests > 0;
}
