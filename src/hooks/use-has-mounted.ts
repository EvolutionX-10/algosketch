"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

// Only browser-dependent controls need this boundary; keep page content rendered.
export function useHasMounted() {
	return useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
}
