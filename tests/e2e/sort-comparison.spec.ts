import { expect, test } from "@playwright/test";

test("compare, rewind and reset a shared dataset", async ({ page }) => {
	await page.goto("/dashboard/algorithms/sorting");
	await page.getByRole("link", { name: "Compare two sorting algorithms" }).click();
	await page.getByLabel("Custom array").fill("2, 1");
	await page.getByRole("button", { name: "Apply array" }).click();
	const bubble = page.getByRole("region", { name: "Bubble Sort", exact: true });
	const merge = page.getByRole("region", { name: "Merge Sort", exact: true });
	await page.getByRole("button", { name: "Last", exact: true }).click();
	for (const panel of [bubble, merge]) {
		await expect(panel.getByText(/Complete/)).toBeVisible();
		await expect(panel.getByRole("listitem")).toHaveText(["1", "2"]);
	}
	await page.getByRole("checkbox", { name: "Synchronized playback" }).uncheck();
	await bubble.getByRole("button", { name: "First", exact: true }).click();
	await expect(bubble.getByRole("listitem")).toHaveText(["2", "1"]);
	await expect(merge.getByRole("listitem")).toHaveText(["1", "2"]);
	await page.getByRole("button", { name: "Reset both runs" }).click();
	await expect(merge.getByRole("listitem")).toHaveText(["2", "1"]);
	await bubble.getByRole("button", { name: "Start", exact: true }).click();
	await expect(bubble.getByText(/Complete/)).toBeVisible();
	await expect(merge.getByRole("listitem")).toHaveText(["2", "1"]);
	await page.getByLabel("First algorithm").selectOption("insertion");
	await expect(page.getByRole("heading", { name: "Insertion Sort" })).toBeVisible();
});

test("replaying a seed restores both arrays and clears playback", async ({ page }) => {
	await page.goto("/dashboard/algorithms/sorting/compare");
	await page.getByLabel("Random seed", { exact: true }).fill("183");
	const seeded = page.getByRole("button", { name: "Seeded random" });
	await seeded.click();
	const panels = [
		page.getByRole("region", { name: "Bubble Sort", exact: true }),
		page.getByRole("region", { name: "Merge Sort", exact: true }),
	];
	const values = await panels[0].getByRole("listitem").allTextContents();
	await expect(panels[1].getByRole("listitem")).toHaveText(values);
	const timeline = page.getByRole("slider", { name: "Algorithm timeline" });
	await timeline.focus();
	await timeline.press("ArrowRight");
	await expect(panels[0].getByText(/Step 1 of/)).toBeVisible();
	await expect(panels[1].getByText(/Step 1 of/)).toBeVisible();
	await page.getByRole("button", { name: "Resume" }).click();
	await page.getByRole("button", { name: "Pause" }).click();
	await seeded.click();
	for (const panel of panels) {
		await expect(panel.getByText(/Step 0 of/)).toBeVisible();
		await expect(panel.getByRole("listitem")).toHaveText(values);
	}
});
