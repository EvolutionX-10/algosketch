import { expect, test, type Page } from "@playwright/test";

const sorting = ["bubble", "insertion", "selection", "merge", "quick", "heap"];
const topics = [
	...sorting.map((name) => `sorting/${name}`),
	...["linear", "binary"].map((name) => `searching/${name}`),
];
const selector = (page: Page) => page.getByRole("combobox", { name: "Color theme", exact: true });
const timeline = (page: Page) => page.getByRole("slider", { name: "Algorithm timeline", exact: true });
function watchHydration(page: Page) {
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));
	page.on("console", (message) => {
		if (/hydration|hydrated|server rendered|didn't match|Minified React error/i.test(message.text()))
			errors.push(message.text());
	});
	return errors;
}

for (const topic of topics) {
	test(`${topic}: lesson anchors keep the experiment and navigation history`, async ({ page }) => {
		const errors = watchHydration(page);
		await page.goto(`/dashboard/algorithms/${topic}`);
		await expect(page.locator("main")).toHaveCount(1);
		await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
		expect(
			await page
				.locator("#visualizer")
				.evaluate(
					(element) =>
						!!(element.compareDocumentPosition(document.getElementById("learn")!) & Node.DOCUMENT_POSITION_FOLLOWING),
				),
		).toBe(true);
		await expect(timeline(page)).toBeEnabled();
		await timeline(page).focus();
		await page.keyboard.press("ArrowRight");
		await expect(timeline(page)).toHaveAttribute("aria-valuenow", "1");
		const initialInput = await page.getByRole("textbox", { name: "Custom array", exact: true }).inputValue();
		const nav = page.getByRole("navigation", { name: "Lesson sections", exact: true });
		for (const [name, id] of [
			["Learn", "learn"],
			["Complexity", "time-complexity"],
			["Code", "implementation"],
		]) {
			await nav.getByRole("link", { name, exact: true }).click();
			await expect(page.locator(`#${id}`)).toBeFocused();
			await expect(page.locator(`#${id}`)).toBeInViewport();
			const target = (await page.locator(`#${id}`).boundingBox())!;
			const sticky = (await nav.boundingBox())!;
			expect(target.y).toBeGreaterThanOrEqual(sticky.y + sticky.height);
		}
		await page.goBack();
		await expect(page).toHaveURL(/#time-complexity$/);
		await page.goForward();
		await expect(page).toHaveURL(/#implementation$/);
		await nav.getByRole("link", { name: "Go to visualizer", exact: true }).click();
		await expect(page.locator("#visualizer")).toBeFocused();
		await expect(timeline(page)).toHaveAttribute("aria-valuenow", "1");
		await expect(page.getByRole("textbox", { name: "Custom array", exact: true })).toHaveValue(initialInput);
		expect(errors).toEqual([]);
	});
}

test("saved themes survive routes and reloads; System follows the operating system", async ({ page }) => {
	const errors = watchHydration(page);
	await page.emulateMedia({ colorScheme: "light" });
	await page.goto("/");
	await expect(selector(page)).toHaveValue("system");
	await selector(page).selectOption("dark");
	await expect(page.locator("html")).toHaveClass("dark");
	await page.getByRole("link", { name: "Start Exploring", exact: true }).click();
	await expect(selector(page)).toHaveValue("dark");
	await page.reload();
	await expect(selector(page)).toHaveValue("dark");
	await expect(page.locator("html")).toHaveClass("dark");
	await selector(page).selectOption("light");
	await page.emulateMedia({ colorScheme: "dark" });
	await expect(page.locator("html")).toHaveClass("light");
	await selector(page).selectOption("system");
	await expect(page.locator("html")).toHaveClass("dark");
	await page.emulateMedia({ colorScheme: "light" });
	await expect(page.locator("html")).toHaveClass("light");
	expect(errors).toEqual([]);
});

test("themes update code without resetting playback, and keyboard copying uses the chosen language", async ({
	page,
	context,
}) => {
	await context.grantPermissions(["clipboard-read", "clipboard-write"]);
	await page.goto("/dashboard/algorithms/sorting/bubble");
	await expect(timeline(page)).toBeEnabled();
	await timeline(page).focus();
	await page.keyboard.press("ArrowRight");
	const code = page.locator("#visualizer pre").first();
	await selector(page).selectOption("light");
	await expect(code).toHaveCSS("background-color", "rgb(248, 250, 252)");
	await selector(page).selectOption("dark");
	await expect(code).toHaveCSS("background-color", "rgb(17, 27, 39)");
	await expect(code).toHaveCSS("color", "rgb(227, 234, 242)");
	await expect(timeline(page)).toHaveAttribute("aria-valuenow", "1");
	await page
		.getByRole("navigation", { name: "Lesson sections" })
		.getByRole("link", { name: "Code", exact: true })
		.click();
	const python = page.getByRole("button", { name: "PYTHON", exact: true });
	await python.click();
	const copy = python.locator("..").locator("..").getByRole("button", { name: "Copy code", exact: true });
	await copy.focus();
	await expect(copy).toHaveCSS("opacity", "1");
	await copy.press("Enter");
	await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("def bubble_sort");
	await expect(python.locator("..").locator("..").getByRole("button", { name: "Copied!", exact: true })).toBeVisible();
});

test("persisted dark theme and a collapsed sidebar hydrate without changing the lesson", async ({ page, context }) => {
	await page.setViewportSize({ width: 1440, height: 1000 });
	await context.addCookies([{ name: "sidebar_state", value: "false", url: "http://127.0.0.1:3100" }]);
	await page.addInitScript(() => localStorage.setItem("theme", "dark"));
	const errors = watchHydration(page);
	await page.goto("/dashboard/algorithms/sorting/merge#implementation");
	await expect(selector(page)).toHaveValue("dark");
	await expect(page.locator('[data-slot="sidebar"][data-state]')).toHaveAttribute("data-state", "collapsed");
	await expect(page.locator("#implementation")).toBeInViewport();
	await page.reload();
	await expect(page.locator("#implementation")).toBeInViewport();
	const main = page.locator("main");
	await main.hover({ position: { x: 100, y: 100 } });
	await page.mouse.wheel(0, -50000);
	await expect.poll(() => main.evaluate((element) => element.scrollTop)).toBe(0);
	await page.setViewportSize({ width: 1400, height: 1000 });
	await expect.poll(() => main.evaluate((element) => element.scrollTop)).toBe(0);
	await page.locator('[data-slot="sidebar-trigger"]').click();
	await expect(page.locator('[data-slot="sidebar"][data-state]')).toHaveAttribute("data-state", "expanded");
	await expect(page.getByRole("link", { name: "AlgoSketch home", exact: true })).toBeVisible();
	expect(errors).toEqual([]);
});

test("theme and lesson navigation stay reachable with a keyboard at 320px and tablet widths", async ({ page }) => {
	await page.goto("/dashboard/algorithms/sorting/insertion");
	await expect(selector(page)).toBeEnabled();
	await selector(page).selectOption("system");
	await selector(page).focus();
	await page.keyboard.press("ArrowUp");
	await page.keyboard.press("Enter");
	await expect(selector(page)).toHaveValue("dark");
	for (const width of [320, 820, 1440]) {
		await page.setViewportSize({ width, height: 1000 });
		const nav = page.getByRole("navigation", { name: "Lesson sections", exact: true });
		for (const control of [selector(page), ...(await nav.getByRole("link").all())]) {
			await control.scrollIntoViewIfNeeded();
			const box = (await control.boundingBox())!;
			expect(box.x).toBeGreaterThanOrEqual(0);
			expect(box.x + box.width).toBeLessThanOrEqual(width);
		}
	}
});

test("blocked preference storage still permits theme and sidebar changes", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 1000 });
	await page.addInitScript(() => {
		Object.defineProperty(window, "localStorage", {
			get() {
				throw new DOMException("Blocked", "SecurityError");
			},
		});
		Object.defineProperty(document, "cookie", {
			get() {
				return "";
			},
			set() {
				throw new DOMException("Blocked", "SecurityError");
			},
		});
	});
	const errors = watchHydration(page);
	await page.goto("/dashboard/algorithms/sorting/bubble");
	await selector(page).selectOption("dark");
	await expect(page.locator("html")).toHaveClass("dark");
	await page.locator('[data-slot="sidebar-trigger"]').click();
	await expect(page.locator('[data-slot="sidebar"][data-state]')).toHaveAttribute("data-state", "collapsed");
	await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
	expect(errors).toEqual([]);
});

test("homepage and lesson text render without JavaScript; native lesson links work", async ({
	browser,
	viewport,
	isMobile,
}) => {
	const context = await browser.newContext({ javaScriptEnabled: false, viewport, isMobile });
	const page = await context.newPage();
	await page.goto("/");
	await expect(page.getByRole("heading", { level: 1 })).toContainText("Algo");
	await page.getByRole("link", { name: "View Algorithms", exact: true }).click();
	await expect(page.locator("main")).toHaveCount(1);
	await page.goto("/dashboard/algorithms/sorting/bubble");
	await expect(page.getByRole("heading", { name: "Bubble Sort Algorithm", exact: true })).toBeVisible();
	const nav = page.getByRole("navigation", { name: "Lesson sections", exact: true });
	await nav.getByRole("link", { name: "Learn", exact: true }).click();
	await expect(page.locator("#learn")).toBeInViewport();
	await nav.getByRole("link", { name: "Code", exact: true }).click();
	await expect(page.locator("#implementation")).toBeInViewport();
	await expect(page.locator("#implementation").locator("..").locator("pre").first()).toContainText("bubbleSort");
	await context.close();
});

test("server-rendered experiment controls wait for initialization before accepting an input", async ({ page }) => {
	let release!: () => void;
	const scripts = new Promise<void>((resolve) => {
		release = resolve;
	});
	await page.route("**/_next/static/**/*.js", async (route) => {
		await scripts;
		await route.continue();
	});
	try {
		await page.goto("/dashboard/algorithms/sorting/insertion", { waitUntil: "commit" });
		await expect(page.getByRole("heading", { name: "Insertion Sort Algorithm", exact: true })).toBeVisible();
		const input = page.getByRole("textbox", { name: "Custom array", exact: true });
		await expect(input).toBeDisabled();
		await expect(page.getByRole("button", { name: "Generate", exact: true })).toBeDisabled();
		release();
		await expect(input).toBeEnabled();
		await input.fill("3, 1, 2");
		await page.getByRole("button", { name: "Apply array", exact: true }).click();
		await page.getByRole("button", { name: "Last", exact: true }).click();
		await expect
			.poll(() =>
				page
					.locator('[aria-label^="Value: "]')
					.evaluateAll((nodes) => nodes.map((node) => Number(node.getAttribute("aria-label")!.slice(7)))),
			)
			.toEqual([1, 2, 3]);
		await page.getByRole("button", { name: "Restart", exact: true }).click();
		await expect(input).toHaveValue("3, 1, 2");
	} finally {
		release();
	}
});
