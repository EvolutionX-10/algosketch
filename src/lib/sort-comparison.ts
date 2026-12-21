import { bubbleSortSteps } from "@/components/bubble/bubbleSort";
import { heapSortSteps } from "@/components/heap/heapSort";
import { insertionSortSteps } from "@/components/insertion/insertionSort";
import { mergeSortSteps } from "@/components/merge/mergeSort";
import { quickSortSteps } from "@/components/quick/quickSort";
import { selectionSortSteps } from "@/components/selection/selectionSort";
import { getCumulativeMetrics } from "./algorithm-metrics";
import { topics } from "./topic-catalog";

const generators = {
	bubble: bubbleSortSteps,
	heap: heapSortSteps,
	insertion: insertionSortSteps,
	merge: mergeSortSteps,
	quick: quickSortSteps,
	selection: selectionSortSteps,
};
export type Sort = keyof typeof generators;
export const sortingTopics = topics.filter((topic) => topic.category === "sorting");

export function comparisonFrames(sort: Sort, values: number[]) {
	const items = values.map((value, index) => ({ value, state: "default" as const, id: String(index) }));
	const steps = generators[sort](items).filter(
		(step, index, all) => index === 0 || index === all.length - 1 || step.operation || step.arrayWrites,
	);
	const totals = getCumulativeMetrics(steps);
	let writes = 0;
	return steps.map((step, index) => {
		writes += step.arrayWrites ?? 0;
		if (step.operation === "swap") writes += 2;
		if (step.operation === "shift") writes++;
		return {
			array: step.array,
			operation: step.operation,
			writes,
			comparisons: totals[index].comparisons,
			swaps: totals[index].swaps,
		};
	});
}
