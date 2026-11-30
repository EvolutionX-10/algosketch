"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAlgorithmPlayback } from "@/hooks/use-algorithm-playback";
import { BarItem, SearchingStep, binarySearchSteps, generateRandomArray, stateStyles } from "./binarySearch";
import SimpleBar from "../shared/simple-bar";
import Control from "./control";
import DatasetEditor from "../shared/dataset-editor";
import { createArrayItems } from "@/lib/array-input";
import Legend from "./legend";
import InfoBox from "./infoBox";
import SearchStepDescription from "./stepDescription";
import CodeSnippet from "./codeSnippet";
import Banner from "../banner";
import { AnimatePresence } from "motion/react";

export default function Visualizer() {
	const [array, setArray] = useState<BarItem[]>([]);
	const {
		steps,
		resetSteps,
		currentStepIndex,
		isPlaying,
		speed,
		setSpeed,
		nextStep,
		prevStep,
		startAnimation,
		pauseAnimation,
		restart,
		seekStep,
		metrics: { comparisons },
	} = useAlgorithmPlayback<SearchingStep>();
	const [target, setTarget] = useState(0);

	const containerRef = useRef<HTMLDivElement | null>(null);

	const handleScroll = () => {
		if (containerRef.current) {
			containerRef.current.scrollIntoView({ behavior: "smooth" });
		}
	};

	const resetArray = useCallback(
		(size: number) => {
			const newArray = generateRandomArray(size);
			setArray(newArray);

			// Pick a random target from the array (50% chance) or a random value (50% chance)
			const randomTarget =
				Math.random() < 0.5 && newArray.length > 0
					? newArray[Math.floor(Math.random() * newArray.length)].value
					: Math.floor(Math.random() * 94) + 5;

			setTarget(randomTarget);
			const newSteps = binarySearchSteps(newArray, randomTarget);
			resetSteps(newSteps);
		},
		[resetSteps],
	);

	const applyArray = (values: number[]) => {
		const newArray = createArrayItems(values);
		setArray(newArray);
		resetSteps(binarySearchSteps(newArray, target));
	};

	useEffect(() => {
		resetArray(10);
	}, [resetArray]);
	const handleTargetChange = (newTarget: number) => {
		setTarget(newTarget);
		const newSteps = binarySearchSteps(array, newTarget);
		resetSteps(newSteps);
	};

	const currentStep = steps[currentStepIndex] || {
		array: array,
		left: 0,
		right: array.length - 1,
		mid: -1,
		target: target,
		found: false,
		finished: false,
	};

	const maxValue = array.length > 0 ? Math.max(...array.map((item) => item.value)) : 100;

	return (
		<>
			<Banner onClickAction={handleScroll} />
			<div className="flex w-full flex-col gap-4" ref={containerRef}>
				<h2 className="mb-2 text-2xl font-bold">Binary Search Visualizer</h2>
				<Legend />
				<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
					<div className="md:col-span-2">
						<div
							role="region"
							aria-label="Array visualization"
							tabIndex={0}
							className="bg-card flex min-w-0 flex-col overflow-x-auto rounded-lg border p-4"
						>
							<div
								className="flex flex-1 items-end justify-center gap-2"
								style={{ minWidth: `${array.length * 24}px` }}
							>
								<AnimatePresence key={array[0]?.id}>
									{currentStep?.array.map((item, index) => (
										<SimpleBar
											key={item.id}
											value={item.value}
											height={(item.value / maxValue) * 250}
											color={stateStyles[item.state]}
											index={index}
											isTarget={item.value === target}
										/>
									))}
								</AnimatePresence>
							</div>
							<div className="mt-4 flex flex-wrap justify-center gap-2 text-center">
								<span className="bg-muted rounded-md px-3 py-1 text-sm font-medium">
									Target: <span className="font-bold text-green-600">{target}</span>
								</span>
								{currentStep && currentStep.left >= 0 && currentStep.right >= 0 && !currentStep.finished && (
									<span className="bg-muted rounded-md px-3 py-1 text-sm font-medium">
										Range: [{currentStep.left}, {currentStep.right}]
									</span>
								)}
								{currentStep && currentStep.mid >= 0 && (
									<span className="bg-muted rounded-md px-3 py-1 text-sm font-medium">Mid: {currentStep.mid}</span>
								)}
							</div>
						</div>
					</div>

					<InfoBox
						comparisons={comparisons}
						target={target}
						found={currentStep?.found || false}
						finished={currentStep?.finished || false}
						left={currentStep?.left ?? -1}
						right={currentStep?.right ?? -1}
						mid={currentStep?.mid ?? -1}
						arrayLength={array.length}
					/>
				</div>
				<DatasetEditor
					values={array.map((item) => item.value)}
					disabled={isPlaying}
					onApplyAction={applyArray}
					order="ascending"
				/>

				<Control
					generationLabel="Generate Sorted Array"
					onResetAction={resetArray}
					onStartAction={startAnimation}
					onNextAction={nextStep}
					onPrevAction={prevStep}
					onPauseAction={pauseAnimation}
					onRestartAction={restart}
					onSeekAction={seekStep}
					isPlaying={isPlaying}
					canGoNext={currentStepIndex < steps.length - 1}
					canGoPrev={currentStepIndex > 0}
					currentStep={currentStepIndex}
					totalSteps={steps.length - 1}
					speed={speed}
					onSpeedChangeAction={setSpeed}
					target={target}
					onTargetChangeAction={handleTargetChange}
					arrayValues={array.map((item) => item.value)}
				/>

				<SearchStepDescription step={currentStep} stepIndex={currentStepIndex} />
				<CodeSnippet currentStep={currentStep} />
			</div>
		</>
	);
}
