type Listener = () => void;

let sessionExpiredListener: Listener | null = null;

export function setSessionExpiredHandler(handler: Listener) {
  sessionExpiredListener = handler;
}

export function notifySessionExpired() {
  sessionExpiredListener?.();
}
