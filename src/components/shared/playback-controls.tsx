"use client";

import { useEffect, useId, useRef, type RefObject } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import ElasticSlider from "@/components/ui/elastic-slider";

export interface PlaybackControlProps {
	shortcutScope?: RefObject<HTMLElement | null>;
	onStartAction: () => void;
	onNextAction: () => void;
	onPrevAction: () => void;
	onPauseAction: () => void;
	onRestartAction: () => void;
	onSeekAction: (index: number) => void;
	isPlaying: boolean;
	canGoNext: boolean;
	canGoPrev: boolean;
	currentStep: number;
	totalSteps: number;
}

export default function PlaybackControls({
	shortcutScope,
	onStartAction,
	onNextAction,
	onPrevAction,
	onPauseAction,
	onRestartAction,
	onSeekAction,
	isPlaying,
	canGoNext,
	canGoPrev,
	currentStep,
	totalSteps,
}: PlaybackControlProps) {
	const id = useId();
	const playButton = useRef<HTMLButtonElement>(null);
	const previousButton = useRef<HTMLButtonElement>(null);
	const nextButton = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		const buttonsByKey: Partial<Record<string, RefObject<HTMLButtonElement | null>>> = {
			" ": playButton,
			ArrowLeft: previousButton,
			ArrowRight: nextButton,
		};
		function handleKey(event: KeyboardEvent) {
			const button = buttonsByKey[event.key]?.current;
			if (!button || button.matches(":disabled")) return;
			if (
				event.defaultPrevented ||
				event.isComposing ||
				event.altKey ||
				event.ctrlKey ||
				event.metaKey ||
				event.shiftKey
			)
				return;
			const target = event.target;
			if (!(target instanceof HTMLElement) || (shortcutScope && !shortcutScope.current?.contains(target))) return;
			if (
				target.isContentEditable ||
				target.closest(
					'input, textarea, select, button, a[href], summary, dialog, [role="dialog"], [role="alertdialog"], [role="slider"], [role="button"], [role="tab"], [role="combobox"], [role="menu"], [role="listbox"], [role="textbox"], [role="checkbox"], [role="radio"], [role="switch"]',
				)
			)
				return;
			const region = target.closest('[role="region"][tabindex="0"]');
			if (event.key.startsWith("Arrow") && region && region.scrollWidth > region.clientWidth) return;
			event.preventDefault();
			if (event.key !== " " || !event.repeat) button.click();
		}
		window.addEventListener("keydown", handleKey);
		return () => window.removeEventListener("keydown", handleKey);
	}, [shortcutScope]);

	const lastStep = Math.max(0, totalSteps);
	return (
		<div role="group" aria-label="Playback controls" className="space-y-3">
			<p className="text-muted-foreground text-sm">
				{shortcutScope ? "Focus this panel for shortcuts. " : ""}Space to play or pause. Use ← and → to step while
				paused.
			</p>
			<div className="flex flex-wrap gap-2">
				<Button variant="outline" onClick={() => onSeekAction(0)} disabled={!canGoPrev || isPlaying}>
					First
				</Button>
				<Button
					ref={previousButton}
					aria-keyshortcuts="ArrowLeft"
					variant="outline"
					onClick={onPrevAction}
					disabled={!canGoPrev || isPlaying}
				>
					Previous
				</Button>
				{isPlaying ? (
					<Button ref={playButton} aria-keyshortcuts="Space" onClick={onPauseAction}>
						Pause
					</Button>
				) : (
					<Button ref={playButton} aria-keyshortcuts="Space" onClick={onStartAction} disabled={!canGoNext}>
						{currentStep === 0 ? "Start" : "Resume"}
					</Button>
				)}
				<Button
					ref={nextButton}
					aria-keyshortcuts="ArrowRight"
					variant="outline"
					onClick={onNextAction}
					disabled={!canGoNext || isPlaying}
				>
					Next
				</Button>
				<Button variant="outline" onClick={() => onSeekAction(lastStep)} disabled={!canGoNext || isPlaying}>
					Last
				</Button>
				<Button variant="outline" onClick={onRestartAction} disabled={currentStep === 0 && !isPlaying}>
					Restart
				</Button>
			</div>
			<div className="space-y-1">
				<Label htmlFor={id}>Algorithm timeline</Label>
				<ElasticSlider
					id={id}
					aria-label="Algorithm timeline"
					min={0}
					max={Math.max(1, lastStep)}
					value={currentStep}
					disabled={lastStep === 0}
					onValueChange={onSeekAction}
				/>
				<p className="text-muted-foreground text-sm" aria-live={isPlaying ? "off" : "polite"}>
					Step {currentStep} of {lastStep}
				</p>
			</div>
		</div>
	);
}
