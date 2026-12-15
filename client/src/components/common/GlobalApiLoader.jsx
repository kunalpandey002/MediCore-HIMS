
import { useSyncExternalStore } from "react";

import {
  subscribeApiLoading,
  getApiLoadingSnapshot
} from "../../services/apiLoadingStore";

import "../../styles/global-api-loader.css";

export default function GlobalApiLoader() {
  const isLoading = useSyncExternalStore(
    subscribeApiLoading,
    getApiLoadingSnapshot,
    getApiLoadingSnapshot
  );

  if (!isLoading) return null;

  return (
    <div
      className="global-api-loader"
      role="status"
      aria-label="Loading content"
    >
      <span className="global-api-spinner" />
    </div>
  );
}
