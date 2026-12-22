import { expect, test } from "@playwright/test";

for (const slug of ["bubble", "insertion", "selection", "heap", "quick", "merge", "linear", "binary"]) {
	test(slug + " supports lesson shortcuts and native input keys", async ({ page }) => {
		const category = ["linear", "binary"].includes(slug) ? "searching" : "sorting";
		await page.goto(`/dashboard/algorithms/${category}/${slug}`);
		const next = page.getByRole("button", { name: "Next", exact: true });
		await expect(next).toBeEnabled();
		const timeline = page.getByRole("slider", { name: "Algorithm timeline" });
		await page.keyboard.press("ArrowRight");
		await expect(timeline).toHaveAttribute("aria-valuenow", "1");
		await page.keyboard.press("ArrowLeft");
		await expect(timeline).toHaveAttribute("aria-valuenow", "0");
		await page.keyboard.press("Space");
		await expect(page.getByRole("button", { name: "Pause", exact: true })).toBeEnabled();
		await page.keyboard.press("Space");
		await expect(page.getByRole("button", { name: "Pause", exact: true })).toHaveCount(0);
		const position = Number(await timeline.getAttribute("aria-valuenow"));
		const input = page.getByLabel("Custom array");
		await input.press("ArrowRight");
		await expect(timeline).toHaveAttribute("aria-valuenow", String(position));
		await timeline.press("ArrowRight");
		await expect(timeline).toHaveAttribute("aria-valuenow", String(position + 1));
	});
}

test("comparison shortcuts follow the mode and focused panel", async ({ page }) => {
	await page.goto("/dashboard/algorithms/sorting/compare");
	await expect(page.getByRole("button", { name: "Next", exact: true })).toBeEnabled();
	const left = page.getByRole("region", { name: "Bubble Sort", exact: true });
	const right = page.getByRole("region", { name: "Merge Sort", exact: true });
	await page.keyboard.press("Shift+ArrowRight");
	await expect(left.getByText(/Step 0 of/)).toBeVisible();
	await page.keyboard.press("ArrowRight");
	await expect(left.getByText(/Step 1 of/)).toBeVisible();
	await expect(right.getByText(/Step 1 of/)).toBeVisible();
	await page.getByLabel("Synchronized playback").uncheck();
	const slider = { name: "Algorithm timeline" };
	await left.press("ArrowRight");
	await expect(left.getByRole("slider", slider)).toHaveAttribute("aria-valuenow", "2");
	await expect(right.getByRole("slider", slider)).toHaveAttribute("aria-valuenow", "1");
	await right.press("Space");
	await expect(right.getByRole("button", { name: "Pause" })).toBeVisible();
	await right.dispatchEvent("keydown", { key: " ", repeat: true });
	await expect(right.getByRole("button", { name: "Pause" })).toBeVisible();
	await right.press("Space");
	await expect(right.getByRole("button", { name: "Pause" })).toHaveCount(0);
	await left.getByRole("button", { name: "Previous" }).press("Space");
	await expect(left.getByRole("slider", slider)).toHaveAttribute("aria-valuenow", "1");
});
