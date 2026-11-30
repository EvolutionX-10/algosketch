import { expect, test, type Page } from "@playwright/test";

const values = (page: Page) =>
	page
		.locator('[aria-label^="Value: "]')
		.evaluateAll((nodes) => nodes.map((node) => Number(node.getAttribute("aria-label")!.slice(7))));
const metric = (page: Page, label: string) =>
	page
		.getByText(new RegExp(`^${label}:?$`))
		.locator("..")
		.locator("span")
		.last();
const timeline = (page: Page) => page.getByRole("slider", { name: "Algorithm timeline", exact: true });
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function apply(page: Page, text: string, binary = false) {
	await page.getByRole("textbox", { name: "Custom array", exact: true }).fill(text);
	await button(page, binary ? "Sort and apply array" : "Apply array").click();
}

function watchErrors(page: Page) {
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));
	page.on("console", (message) => {
		if (/same key|unique.*key/i.test(message.text())) errors.push(message.text());
	});
	return errors;
}

const expectedTotals = {
	selection: { Comparisons: "3", Swaps: "2" },
	insertion: { Comparisons: "3", Shifts: "2" },
	merge: { Comparisons: "3", Merges: "2", Divides: "2" },
	quick: { Comparisons: "2", Swaps: "2" },
	heap: { Comparisons: "3", Swaps: "2" },
};

for (const [name, totals] of Object.entries(expectedTotals)) {
	test(`${name}: custom arrays, exact metrics, reversible timeline, and playback`, async ({ page }) => {
		const errors = watchErrors(page);
		await page.goto(`/dashboard/algorithms/sorting/${name}`);
		await apply(page, "3, 1 2");
		await expect.poll(() => values(page)).toEqual([3, 1, 2]);
		await timeline(page).focus();
		await page.keyboard.press("End");
		await expect.poll(() => values(page)).toEqual([1, 2, 3]);
		for (const [label, total] of Object.entries(totals)) await expect(metric(page, label)).toHaveText(total);
		const lastStep = await timeline(page).getAttribute("aria-valuenow");
		await apply(page, "1.5, 2");
		await expect(page.getByRole("alert").filter({ hasText: "whole numbers" })).toBeVisible();
		await expect(timeline(page)).toHaveAttribute("aria-valuenow", lastStep!);
		await expect.poll(() => values(page)).toEqual([1, 2, 3]);
		await button(page, "First").click();
		await expect.poll(() => values(page)).toEqual([3, 1, 2]);
		await expect(metric(page, "Comparisons")).toHaveText("0");
		// Each algorithm has a different number of explanatory frames before
		// its first comparison. Check restoration at the actual probe frame.
		for (let index = 0; index < 10 && (await metric(page, "Comparisons").innerText()) === "0"; index++)
			await button(page, "Next").click();
		await expect(metric(page, "Comparisons")).toHaveText("1");
		const frame = await values(page);
		const stats = page.getByText("Algorithm Stats", { exact: true }).locator("..");
		const snapshotStats = await stats.innerText();
		await button(page, "Previous").click();
		await expect(metric(page, "Comparisons")).toHaveText("0");
		await button(page, "Next").click();
		await expect(stats).toHaveText(snapshotStats, { useInnerText: true });
		await expect.poll(() => values(page)).toEqual(frame);
		await button(page, "Restart").click();
		await button(page, "Start").click();
		await expect(page.getByRole("textbox", { name: "Custom array", exact: true })).toBeDisabled();
		await expect(button(page, "Seeded random")).toBeDisabled();
		// Scrubbing during autoplay pauses it and leaves no stale timer.
		await timeline(page).focus();
		await page.keyboard.press("End");
		await expect(button(page, "Pause")).toHaveCount(0);
		await expect.poll(() => values(page)).toEqual([1, 2, 3]);
		await timeline(page).focus();
		await page.keyboard.press("Home");
		await page.waitForTimeout(700);
		await expect(timeline(page)).toHaveAttribute("aria-valuenow", "0");
		expect(errors).toEqual([]);
	});

	test(`${name}: duplicates, view changes, singleton arrays, and reproducible presets`, async ({ page }) => {
		const errors = watchErrors(page);
		await page.goto(`/dashboard/algorithms/sorting/${name}`);
		await apply(page, "3, 1, 3, 1");
		await button(page, "Last").click();
		await expect.poll(() => values(page)).toEqual([1, 1, 3, 3]);
		await button(page, "Nodes").click();
		await expect.poll(() => values(page)).toEqual([1, 1, 3, 3]);
		await button(page, "Restart").click();
		await expect.poll(() => values(page)).toEqual([3, 1, 3, 1]);
		await button(page, "Bars").click();
		await apply(page, "7");
		await button(page, "Last").click();
		await expect.poll(() => values(page)).toEqual([7]);
		await expect(metric(page, "Comparisons")).toHaveText("0");
		await apply(page, "1, 2, 3, 4, 5");
		const seed = page.getByRole("textbox", { name: "Random seed", exact: true });
		await seed.fill("7");
		await button(page, "Seeded random").click();
		await expect(page.locator('[aria-label^="Value: "]')).toHaveCount(5);
		const seeded = await values(page);
		await button(page, "Reversed").click();
		await button(page, "Seeded random").click();
		await expect.poll(() => values(page)).toEqual(seeded);
		expect(errors).toEqual([]);
	});

	test(`${name}: fifteen-item diagrams and controls remain reachable at 320px`, async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 844 });
		await page.goto(`/dashboard/algorithms/sorting/${name}`);
		await apply(page, Array.from({ length: 15 }, (_, index) => index + 1).join(", "));
		const diagram = page.getByRole("region", { name: "Array visualization", exact: true });
		await expect(diagram.locator('[aria-label^="Value: "]')).toHaveCount(15);
		const scroll = await diagram.evaluate((el) => {
			el.scrollLeft = el.scrollWidth;
			return { scrollLeft: el.scrollLeft, clientWidth: el.clientWidth, scrollWidth: el.scrollWidth };
		});
		expect(scroll.scrollWidth).toBeGreaterThan(scroll.clientWidth);
		expect(scroll.scrollLeft).toBeGreaterThan(0);
		await button(page, "Nodes").click();
		const last = diagram.locator('[aria-label^="Value: "]').last();
		await last.scrollIntoViewIfNeeded();
		await expect(last).toBeInViewport();
		const diagramBox = (await diagram.boundingBox())!;
		const nodeBox = (await last.boundingBox())!;
		expect(nodeBox.y + nodeBox.height).toBeLessThanOrEqual(diagramBox.y + diagramBox.height);
		for (const name of ["Nodes", "Apply array", "Last", "Restart"]) {
			await button(page, name).scrollIntoViewIfNeeded();
			const box = (await button(page, name).boundingBox())!;
			expect(box.x).toBeGreaterThanOrEqual(0);
			expect(box.x + box.width).toBeLessThanOrEqual(320);
		}
		await page.setViewportSize({ width: 820, height: 1180 });
		const workspace = page.locator("main").last();
		for (const control of [page.getByRole("textbox", { name: "Custom array", exact: true }), button(page, "Last")]) {
			await control.scrollIntoViewIfNeeded();
			const box = (await control.boundingBox())!;
			const workspaceBox = (await workspace.boundingBox())!;
			expect(box.x).toBeGreaterThanOrEqual(workspaceBox.x);
			expect(box.x + box.width).toBeLessThanOrEqual(workspaceBox.x + workspaceBox.width);
		}
	});
}

test("binary: explicitly sorted datasets, validated targets, presets, and reversible results", async ({ page }) => {
	await page.goto("/dashboard/algorithms/searching/binary");
	// The server renders a disabled, uninitialized editor before the client
	// creates the random experiment. Compare values only once it is ready.
	await expect(page.getByRole("spinbutton", { name: "Search Target", exact: true })).toBeEnabled();
	await expect(page.getByRole("spinbutton", { name: "Search Target", exact: true })).toHaveValue(
		await metric(page, "Target").innerText(),
	);
	await expect(page.getByText(/Binary search requires ascending order/)).toBeVisible();
	await apply(page, "8, 4, 8, 1", true);
	await expect.poll(() => values(page)).toEqual([1, 4, 8, 8]);
	await expect(page.getByRole("textbox", { name: "Custom array", exact: true })).toHaveValue("1, 4, 8, 8");
	const target = page.getByRole("spinbutton", { name: "Search Target", exact: true });
	await target.fill("8");
	await target.press("Enter");
	await button(page, "Last").click();
	await expect(metric(page, "Comparisons")).toHaveText("2");
	await expect(metric(page, "Status")).toHaveText("Target Found!");
	await timeline(page).focus();
	await page.keyboard.press("Home");
	await expect(metric(page, "Comparisons")).toHaveText("0");
	await page.keyboard.press("ArrowRight");
	await expect(metric(page, "Comparisons")).toHaveText("1");
	await button(page, "Last").click();
	await button(page, "Previous").click();
	await expect(metric(page, "Comparisons")).toHaveText("1");
	await button(page, "Next").click();
	await expect(metric(page, "Status")).toHaveText("Target Found!");
	await target.fill("99");
	await target.press("Enter");
	await button(page, "Last").click();
	await expect(metric(page, "Comparisons")).toHaveText("3");
	await expect(metric(page, "Status")).toHaveText("Target Not Found");
	for (const invalid of ["1.5", "", "0", "100"]) {
		await target.fill(invalid);
		await target.press("Enter");
		await expect(page.getByRole("alert").filter({ hasText: "whole-number target" })).toBeVisible();
		await expect(metric(page, "Target")).toHaveText("99");
		await expect(metric(page, "Comparisons")).toHaveText("3");
	}
	await apply(page, "8,,4", true);
	await expect(page.getByRole("alert").filter({ hasText: "between each comma" })).toBeVisible();
	await expect.poll(() => values(page)).toEqual([1, 4, 8, 8]);
	for (const name of ["Reversed", "Nearly sorted", "Duplicates", "Seeded random"]) {
		await button(page, name).click();
		await expect
			.poll(async () => {
				const current = await values(page);
				return current.length === 4 && current.every((value, index) => index === 0 || value >= current[index - 1]);
			})
			.toBe(true);
		await expect(metric(page, "Target")).toHaveText("99");
	}
	await apply(page, "7", true);
	await target.fill("7");
	await target.press("Enter");
	await button(page, "Last").click();
	await expect(metric(page, "Comparisons")).toHaveText("1");
	await expect(metric(page, "Status")).toHaveText("Target Found!");
	await button(page, "Restart").click();
	await expect(metric(page, "Comparisons")).toHaveText("0");
	await target.fill("1.5");
	await target.press("Enter");
	await button(page, "Random Target from Array").click();
	await expect(target).toHaveValue("7");
	await expect(page.getByRole("alert").filter({ hasText: "whole-number target" })).toHaveCount(0);
	await button(page, "Generate Sorted Array").click();
	await expect(target).toHaveValue(await metric(page, "Target").innerText());
	await expect(page.locator('[aria-label^="Value: "]')).toHaveCount(10);
});

test("binary: sorted fifteen-item input and playback controls fit 320px", async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 844 });
	await page.goto("/dashboard/algorithms/searching/binary");
	await apply(page, "15 14 13 12 11 10 9 8 7 6 5 4 3 2 1", true);
	await expect.poll(() => values(page)).toEqual(Array.from({ length: 15 }, (_, index) => index + 1));
	const diagram = page.getByRole("region", { name: "Array visualization", exact: true });
	expect(await diagram.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
	for (const name of ["Sort and apply array", "Last", "Restart", "Random Target from Array"]) {
		await button(page, name).scrollIntoViewIfNeeded();
		const box = (await button(page, name).boundingBox())!;
		expect(box.x).toBeGreaterThanOrEqual(0);
		expect(box.x + box.width).toBeLessThanOrEqual(320);
	}
	await page.setViewportSize({ width: 820, height: 1180 });
	await button(page, "Sort and apply array").scrollIntoViewIfNeeded();
	const workspaceBox = (await page.locator("main").last().boundingBox())!;
	const inputBox = (await page.getByRole("textbox", { name: "Custom array", exact: true }).boundingBox())!;
	expect(inputBox.x).toBeGreaterThanOrEqual(workspaceBox.x);
	expect(inputBox.x + inputBox.width).toBeLessThanOrEqual(workspaceBox.x + workspaceBox.width);
});
