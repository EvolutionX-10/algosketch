"use client";
import type { BaseBarItem } from "@/lib/types";

import type { OperationStep } from "@/lib/algorithm-metrics";

export type SortingState = "default" | "dividing" | "merging" | "comparing" | "sorted";
export interface BarItem extends BaseBarItem<SortingState> {}

export const stateStyles: Record<SortingState, string> = {
	default: "bg-blue-400",
	dividing: "bg-amber-400",
	merging: "bg-rose-400",
	comparing: "bg-purple-400",
	sorted: "bg-emerald-400",
};

export interface SortingStep extends OperationStep {
	array: BarItem[];
	comparing: number[];
	merged: boolean;
	sortedIndices: number[];
	dividing?: boolean;
	subArrayBounds?: number[];
}

export function generateRandomArray(length: number, max: number = 94): BarItem[] {
	let getRandomValues: (arr: Uint8Array) => Uint8Array;
	if (typeof crypto !== "undefined" && crypto.getRandomValues) {
		getRandomValues = (arr) => crypto.getRandomValues(arr);
	} else {
		getRandomValues = (arr) => {
			for (let i = 0; i < arr.length; i++) {
				arr[i] = Math.floor(Math.random() * 256);
			}
			return arr;
		};
	}

	return Array.from({ length }, (_, i) => {
		const arr = new Uint8Array(16);
		getRandomValues(arr);
		const uniqueId = Array.from(arr)
			.map((b) => b.toString(16).padStart(2, "0"))
			.join("");

		return {
			value: Math.floor(Math.random() * max) + 5, // Min value of 5 to ensure visibility
			state: "default" as SortingState,
			id: `item-${i}-${uniqueId}`,
		};
	});
}

function cloneItems(items: BarItem[]): BarItem[] {
	return items.map((item) => ({ ...item }));
}

export function mergeSortSteps(inputArray: BarItem[]): SortingStep[] {
	const steps: SortingStep[] = [];
	const workingArray = cloneItems(inputArray); // Deep clone array with preserved IDs
	const n = workingArray.length;

	const recordStep = (
		array: BarItem[],
		comparing: number[] = [],
		merged: boolean = false,
		sortedIndices: number[] = [],
		dividing: boolean = false,
		subArrayBounds: number[] = [],
		operation?: OperationStep["operation"],
	) => {
		const arrayCopy = cloneItems(array);

		steps.push({
			array: arrayCopy,
			operation,
			arrayWrites: operation === "merge" ? subArrayBounds[1] - subArrayBounds[0] + 1 : 0,
			comparing,
			merged,
			sortedIndices: [...sortedIndices],
			dividing,
			subArrayBounds: [...subArrayBounds],
		});
	};

	recordStep(workingArray, [], false, [], false, [0, n - 1]);

	const mergeSort = (start: number, end: number, sortedIndices: number[] = []): void => {
		if (start >= end) {
			return;
		}
		const tempArray = cloneItems(workingArray);
		for (let i = start; i <= end; i++) {
			tempArray[i].state = "dividing";
		}
		recordStep(tempArray, [], false, sortedIndices, true, [start, end], "divide");

		const mid = Math.floor((start + end) / 2);

		// Each half tracks its own sorted range; two sorted halves do not
		// imply that the complete array is in order yet.
		mergeSort(start, mid);
		mergeSort(mid + 1, end);
		merge(start, mid, end, sortedIndices);
	};

	const merge = (start: number, mid: number, end: number, sortedIndices: number[]): void => {
		const left = cloneItems(workingArray.slice(start, mid + 1));
		const right = cloneItems(workingArray.slice(mid + 1, end + 1));
		const output: BarItem[] = [];
		let i = 0;
		let j = 0;

		const showMerge = (comparing: number[], operation?: OperationStep["operation"]) => {
			const frame = cloneItems(workingArray);
			for (let index = start; index <= end; index++) frame[index].state = "merging";
			for (const index of comparing) frame[index].state = "comparing";
			recordStep(frame, comparing, false, sortedIndices, false, [start, end], operation);
		};

		showMerge([]);
		// Keep the source halves intact while buffering the merged result.
		// Committing a partial copy into the displayed array would duplicate
		// IDs and temporarily hide items that have not been consumed yet.
		while (i < left.length && j < right.length) {
			showMerge([start + i, mid + 1 + j], "compare");
			output.push(left[i].value <= right[j].value ? left[i++] : right[j++]);
		}
		while (i < left.length) {
			showMerge([start + i]);
			output.push(left[i++]);
		}
		while (j < right.length) {
			showMerge([mid + 1 + j]);
			output.push(right[j++]);
		}

		workingArray.splice(start, output.length, ...output.map((item) => ({ ...item, state: "default" as const })));
		const sortedArray = cloneItems(workingArray);
		for (let index = start; index <= end; index++) {
			sortedArray[index].state = "sorted";
			if (!sortedIndices.includes(index)) sortedIndices.push(index);
		}
		recordStep(sortedArray, [], true, sortedIndices, false, [start, end], "merge");
	};

	mergeSort(0, n - 1);
	const finalArray = cloneItems(workingArray).map((item) => ({
		...item,
		state: "sorted" as SortingState,
	}));

	const finalSortedIndices = Array.from({ length: n }, (_, i) => i);
	recordStep(finalArray, [], true, finalSortedIndices, false, [0, n - 1]);

	return steps;
}
