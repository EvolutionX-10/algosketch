import { expect, test } from "@playwright/test";

test("catalog searches descriptions, combines filters, and opens a structure", async ({ page }) => {
	await page.goto("/");
	await page.getByRole("link", { name: "View Algorithms", exact: true }).click();
	const search = page.getByRole("searchbox", { name: "Search topics" });
	const category = page.getByRole("combobox", { name: "Category" });
	const difficulty = page.getByRole("combobox", { name: "Difficulty" });
	const results = page.getByRole("list", { name: "Catalog results" });
	await expect(results.getByRole("link")).toHaveCount(11);
	await category.selectOption("structures");
	await difficulty.selectOption("Medium");
	await expect(results.getByRole("link")).toHaveText([/Linked List/]);
	await search.fill("FIFO");
	await expect(page.getByText("No topics match.", { exact: false })).toBeVisible();
	await page.getByRole("button", { name: "Clear filters" }).click();
	await expect(results.getByRole("link")).toHaveCount(11);
	await search.fill("  FIRST-IN fifo  ");
	await expect(results.getByRole("link")).toHaveCount(1);
	await results.getByRole("link", { name: "Queue", exact: true }).press("Enter");
	await expect(page).toHaveURL(/\/dashboard\/structures\/queue$/);
	await expect(page).toHaveTitle("Queue | AlgoSketch");
});

test("dashboard categories and sitemap point to published topics with matching canonicals", async ({
	page,
	request,
}) => {
	await page.goto("/dashboard");
	const nav = page.getByRole("navigation", { name: "Topic categories" });
	await expect(nav.getByRole("link", { name: /Data Structures/ })).toContainText("3 topics");
	await nav.getByRole("link", { name: /Data Structures/ }).click();
	await expect(page.getByRole("heading", { name: "Data Structures", exact: true })).toBeVisible();
	await expect(page.getByRole("list", { name: "Catalog results" }).getByRole("link")).toHaveCount(3);

	await page.goto("/dashboard/algorithms/sorting");
	await expect(page.getByRole("list", { name: "Catalog results" }).getByRole("link")).toHaveCount(6);
	await page.goto("/dashboard/algorithms/searching");
	await expect(page.getByRole("list", { name: "Catalog results" }).getByRole("link")).toHaveCount(2);
	await page.getByRole("list", { name: "Catalog results" }).getByRole("link", { name: "Binary Search" }).click();
	await expect(page).toHaveTitle("Binary Search | AlgoSketch");
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
		"href",
		"https://algosketch.vercel.app/dashboard/algorithms/searching/binary",
	);
	const sitemap = await (await request.get("/sitemap.xml")).text();
	expect(sitemap).toContain("/dashboard/structures/linkedlist</loc>");
	expect(sitemap).toContain("/dashboard/algorithms/searching/binary</loc>");
	expect(sitemap).not.toContain("/dashboard/structures/binarytree");
});
