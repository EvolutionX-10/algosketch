"use client";

import { useMemo, useRef, useState, type RefObject } from "react";
import { useAlgorithmPlayback } from "@/hooks/use-algorithm-playback";
import { useHasMounted } from "@/hooks/use-has-mounted";
import { comparisonFrames, sortingTopics, type Sort } from "@/lib/sort-comparison";
import DatasetEditor from "./shared/dataset-editor";
import PlaybackControls from "./shared/playback-controls";
import { Button } from "./ui/button";

type Frames = ReturnType<typeof comparisonFrames>;
type Player = ReturnType<typeof useAlgorithmPlayback<Frames[number]>>;

function Controls({ player, shortcutScope }: { player: Player; shortcutScope?: RefObject<HTMLElement | null> }) {
	const last = player.steps.length - 1;
	return (
		<PlaybackControls
			shortcutScope={shortcutScope}
			onStartAction={player.startAnimation}
			onPauseAction={player.pauseAnimation}
			onNextAction={player.nextStep}
			onPrevAction={player.prevStep}
			onRestartAction={player.restart}
			onSeekAction={player.seekStep}
			isPlaying={player.isPlaying}
			canGoNext={player.currentStepIndex < last}
			canGoPrev={player.currentStepIndex > 0}
			currentStep={player.currentStepIndex}
			totalSteps={last}
		/>
	);
}

function Panel({ sort, frames, index, player }: { sort: Sort; frames: Frames; index: number; player?: Player }) {
	const panel = useRef<HTMLElement>(null);
	const topic = sortingTopics.find((topic) => topic.slug === sort)!;
	const current = Math.min(index, frames.length - 1);
	const frame = frames[current];
	return (
		<section
			ref={panel}
			tabIndex={player ? 0 : undefined}
			aria-label={topic.title}
			className="bg-card min-w-0 space-y-4 rounded-lg border p-4"
		>
			<h2 className="font-heading text-2xl">{topic.title}</h2>
			<p className="text-sm">
				Step {current} of {frames.length - 1} ·{" "}
				{current === frames.length - 1 ? "Complete" : (frame.operation ?? (current ? "Place key" : "Starting array"))}
			</p>
			<div tabIndex={0} role="region" aria-label={topic.title + " array"} className="overflow-x-auto rounded border-b">
				<ol className="flex h-36 min-w-max items-end gap-1 px-1">
					{frame.array.map((item) => (
						<li
							key={item.id}
							aria-label={item.value + ", " + item.state}
							title={item.state}
							className="flex min-w-6 flex-1 flex-col items-center justify-end"
						>
							<span className="text-xs tabular-nums">{item.value}</span>
							<span
								className={
									item.state === "default"
										? "w-full rounded-t bg-blue-400"
										: item.state === "sorted"
											? "w-full rounded-t bg-emerald-500"
											: "w-full rounded-t border-2 border-current bg-amber-400"
								}
								style={{ height: 3 + item.value }}
							/>
						</li>
					))}
				</ol>
			</div>
			<dl className="grid grid-cols-3 gap-2">
				{Object.entries({ Comparisons: frame.comparisons, Swaps: frame.swaps, Writes: frame.writes }).map(
					([label, count]) => (
						<div key={label}>
							<dt className="text-sm">{label}</dt>
							<dd className="text-xl tabular-nums">{count}</dd>
						</div>
					),
				)}
			</dl>
			<p className="text-muted-foreground text-sm">
				Time {topic.time} · Space {topic.space}
			</p>
			{player && <Controls player={player} shortcutScope={panel} />}
		</section>
	);
}

function Runs({ left, right, values }: { left: Sort; right: Sort; values: number[] }) {
	const a = useMemo(() => comparisonFrames(left, values), [left, values]);
	const b = useMemo(() => comparisonFrames(right, values), [right, values]);
	const shared = useAlgorithmPlayback(a.length >= b.length ? a : b);
	const first = useAlgorithmPlayback(a);
	const second = useAlgorithmPlayback(b);
	const [linked, setLinked] = useState(true);
	function switchMode() {
		if (linked) {
			shared.pauseAnimation();
			first.seekStep(shared.currentStepIndex);
			second.seekStep(shared.currentStepIndex);
		} else {
			first.pauseAnimation();
			second.pauseAnimation();
			shared.seekStep(Math.max(first.currentStepIndex, second.currentStepIndex));
		}
		setLinked(!linked);
	}
	return (
		<>
			<div className="flex flex-wrap items-center gap-4">
				<label>
					<input type="checkbox" checked={linked} onChange={switchMode} /> Synchronized playback
				</label>
				<Button
					variant="outline"
					onClick={() => {
						shared.restart();
						first.restart();
						second.restart();
					}}
				>
					Reset both runs
				</Button>
			</div>
			{linked && <Controls player={shared} />}
			<div className="grid gap-4 lg:grid-cols-2">
				<Panel
					sort={left}
					frames={a}
					index={linked ? shared.currentStepIndex : first.currentStepIndex}
					player={linked ? undefined : first}
				/>
				<Panel
					sort={right}
					frames={b}
					index={linked ? shared.currentStepIndex : second.currentStepIndex}
					player={linked ? undefined : second}
				/>
			</div>
			<p className="text-muted-foreground text-sm">
				Writes count assignments to the main array. A swap writes two positions. Insertion counts each shift and key
				placement. Merge counts each value copied back from its buffer.
			</p>
		</>
	);
}

export default function SortingComparison() {
	const mounted = useHasMounted();
	const [values, setValues] = useState([48, 16, 72, 32, 64, 24]);
	const [pair, setPair] = useState<[Sort, Sort]>(["bubble", "merge"]);
	const [revision, setRevision] = useState(0);
	return (
		<fieldset disabled={!mounted} aria-label="Sorting comparison" className="min-w-0 space-y-5">
			<div className="flex flex-wrap gap-4">
				{pair.map((sort, index) => (
					<label key={index} className="grid gap-1 font-medium">
						{index ? "Second algorithm" : "First algorithm"}
						<select
							className="bg-background rounded-md border px-3 py-2"
							value={sort}
							onChange={(event) => {
								const chosen = event.target.value as Sort;
								setPair(index ? [pair[0], chosen] : [chosen, pair[1]]);
							}}
						>
							{sortingTopics.map((topic) => (
								<option key={topic.slug} value={topic.slug} disabled={topic.slug === pair[1 - index]}>
									{topic.title}
								</option>
							))}
						</select>
					</label>
				))}
			</div>
			<DatasetEditor
				values={values}
				disabled={!mounted}
				onApplyAction={(next) => {
					setValues(next);
					setRevision((r) => r + 1);
				}}
			/>
			<Runs key={[...pair, revision].join("-")} left={pair[0]} right={pair[1]} values={values} />
		</fieldset>
	);
}
