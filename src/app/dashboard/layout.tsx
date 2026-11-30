"use client";

import { AppSidebar } from "@/components/app-sidebar";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { ScrollToTop } from "@/components/ui/scroll-to-top";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
	const pathname = usePathname();
	const mainRef = useRef<HTMLElement>(null);

	useEffect(() => {
		const main = mainRef.current;
		if (!main) return;
		const hash = window.location.hash;
		if (!hash) {
			main.scrollTo(0, 0);
			return;
		}
		let id: string;
		try {
			id = decodeURIComponent(hash.slice(1));
		} catch {
			return;
		}
		const target = document.getElementById(id);
		if (!target) return;

		// Fonts, the saved sidebar width, and visualizer initialization can
		// move a direct fragment target after the browser's initial scroll.
		// Hold that position only until the learner interacts or changes hash.
		let active = true;
		const restore = () => {
			if (active && window.location.hash === hash) target.scrollIntoView({ block: "start" });
		};
		const observer = new ResizeObserver(restore);
		observer.observe(main.firstElementChild ?? main);
		const frame = requestAnimationFrame(restore);
		void document.fonts.ready.then(restore);
		const events = ["pointerdown", "keydown", "wheel", "hashchange"] as const;
		const stop = () => {
			active = false;
			observer.disconnect();
			cancelAnimationFrame(frame);
			for (const event of events) window.removeEventListener(event, stop);
		};
		for (const event of events) window.addEventListener(event, stop, { once: true, passive: true });
		return stop;
	}, [pathname]);

	return (
		<SidebarProvider className="flex h-screen w-screen">
			<AppSidebar />
			<SidebarInset className="flex min-h-0 flex-col overflow-x-hidden">
				<Header />
				<main ref={mainRef} className="flex-1 overflow-auto">
					<section className="relative flex min-h-full flex-col gap-4 p-4 pt-8 md:items-center-safe">
						{children}
					</section>
					<Footer className="mt-auto" />
				</main>
				<ScrollToTop scrollContainerRef={mainRef} />
			</SidebarInset>
		</SidebarProvider>
	);
}
