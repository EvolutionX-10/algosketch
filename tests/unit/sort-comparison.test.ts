import { expect, test } from "bun:test";
import { comparisonFrames, sortingTopics } from "../../src/lib/sort-comparison";

for (const topic of sortingTopics) {
	test(topic.title + " compares a common input without mutating it", () => {
		const original = [3, 1, 3, 2];
		const frames = comparisonFrames(topic.slug, original);
		expect(original).toEqual([3, 1, 3, 2]);
		expect(frames[0].array.map((item) => item.value)).toEqual(original);
		expect(frames.at(-1)!.array.map((item) => item.value)).toEqual([1, 2, 3, 3]);
	});
}

test("main-array writes distinguish swaps, insertion placements and merge copies", () => {
	for (const sort of ["bubble", "selection", "quick", "heap", "insertion", "merge"] as const) {
		const frames = comparisonFrames(sort, [2, 1]);
		expect(frames[0]).toMatchObject({ comparisons: 0, swaps: 0, writes: 0 });
		expect(frames.at(-1)).toMatchObject({
			comparisons: 1,
			swaps: sort === "merge" || sort === "insertion" ? 0 : 1,
			writes: 2,
		});
	}
	expect(comparisonFrames("insertion", [1, 2, 3]).at(-1)?.writes).toBe(2);
	expect(comparisonFrames("merge", [3, 2, 1]).at(-1)?.writes).toBe(5);
});
