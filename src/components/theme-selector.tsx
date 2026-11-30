"use client";

import { SunMoon } from "lucide-react";
import { useTheme } from "next-themes";
import { useHasMounted } from "@/hooks/use-has-mounted";

export default function ThemeSelector() {
	const { theme, setTheme } = useTheme();
	const mounted = useHasMounted();
	return (
		<label className="flex shrink-0 items-center gap-1.5 text-sm">
			<SunMoon aria-hidden="true" className="hidden size-4 sm:block" />
			<span className="sr-only">Color theme</span>
			<select
				value={mounted ? theme : "system"}
				disabled={!mounted}
				onChange={(event) => setTheme(event.target.value)}
				className="border-input bg-background focus-visible:ring-ring min-h-9 max-w-24 rounded-md border px-2 focus-visible:ring-2 focus-visible:outline-none"
			>
				<option value="light">Light</option>
				<option value="dark">Dark</option>
				<option value="system">System</option>
			</select>
		</label>
	);
}
