"use client";

import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { useId, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { categories, categoryKeys, difficulties, topicHref, topics, type TopicCategory } from "@/lib/topic-catalog";

const selectClassName =
	"border-input bg-background focus-visible:ring-ring h-9 w-full rounded-md border px-2 text-sm focus-visible:ring-2 focus-visible:outline-none";

export default function TopicCatalog({ fixedCategory }: { fixedCategory?: TopicCategory }) {
	const id = useId();
	const [query, setQuery] = useState("");
	const [category, setCategory] = useState("all");
	const [difficulty, setDifficulty] = useState("all");
	const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
	const visibleTopics = topics.filter((topic) => {
		const selectedCategory = fixedCategory ?? category;
		const searchable = [topic.title, topic.description, topic.prerequisite, categories[topic.category].title]
			.join(" ")
			.toLowerCase();
		return (
			(selectedCategory === "all" || topic.category === selectedCategory) &&
			(difficulty === "all" || topic.difficulty === difficulty) &&
			terms.every((term) => searchable.includes(term))
		);
	});
	const clear = () => {
		setQuery("");
		setCategory("all");
		setDifficulty("all");
	};

	return (
		<div className="min-w-0 space-y-5">
			<div className="bg-card grid gap-3 rounded-lg border p-4 sm:grid-cols-2 lg:grid-cols-4">
				<label htmlFor={`${id}-query`} className="block min-w-0 space-y-1 text-sm font-medium sm:col-span-2">
					<span>Search topics</span>
					<span className="relative block">
						<Search
							aria-hidden="true"
							className="text-muted-foreground pointer-events-none absolute top-2.5 left-3 size-4"
						/>
						<Input
							id={`${id}-query`}
							type="search"
							placeholder="Try binary search or FIFO"
							value={query}
							onChange={(event) => setQuery(event.target.value)}
							className="pl-9"
						/>
					</span>
				</label>
				{!fixedCategory && (
					<label className="block space-y-1 text-sm font-medium">
						<span>Category</span>
						<select value={category} onChange={(event) => setCategory(event.target.value)} className={selectClassName}>
							<option value="all">All categories</option>
							{categoryKeys.map((key) => (
								<option key={key} value={key}>
									{categories[key].title}
								</option>
							))}
						</select>
					</label>
				)}
				<label className="block space-y-1 text-sm font-medium">
					<span>Difficulty</span>
					<select
						value={difficulty}
						onChange={(event) => setDifficulty(event.target.value)}
						className={selectClassName}
					>
						<option value="all">All levels</option>
						{difficulties.map((level) => (
							<option key={level} value={level}>
								{level}
							</option>
						))}
					</select>
				</label>
			</div>
			<p role="status" className="text-muted-foreground text-sm">
				{visibleTopics.length} {visibleTopics.length === 1 ? "topic" : "topics"}
			</p>
			{visibleTopics.length === 0 ? (
				<div className="bg-card space-y-3 rounded-lg border p-5">
					<p>No topics match. Try a different search or clear the filters.</p>
					<Button type="button" variant="outline" onClick={clear}>
						Clear filters
					</Button>
				</div>
			) : (
				<ul aria-label="Catalog results" className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
					{visibleTopics.map((topic) => (
						<li key={topic.slug} className="min-w-0">
							<Link
								href={topicHref(topic)}
								aria-labelledby={`${id}-${topic.slug}`}
								className="group bg-card hover:border-primary/60 focus-visible:ring-ring flex h-full flex-col gap-3 rounded-xl border p-5 transition-colors focus-visible:ring-2 focus-visible:outline-none"
							>
								<div className="flex flex-wrap gap-2">
									<Badge variant="secondary">{categories[topic.category].title}</Badge>
									<Badge variant="outline">{topic.difficulty}</Badge>
								</div>
								<h2
									id={`${id}-${topic.slug}`}
									className="flex items-center justify-between gap-2 text-xl font-semibold"
								>
									{topic.title}
									<ArrowRight
										aria-hidden="true"
										className="size-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
									/>
								</h2>
								<p className="text-muted-foreground text-sm">{topic.description}</p>
								<dl className="mt-auto space-y-1 border-t pt-3 text-xs">
									<div>
										<dt className="inline font-semibold">Time </dt>
										<dd className="text-muted-foreground inline">{topic.time}</dd>
									</div>
									<div>
										<dt className="inline font-semibold">Space </dt>
										<dd className="text-muted-foreground inline">{topic.space}</dd>
									</div>
									<div>
										<dt className="inline font-semibold">Prerequisites </dt>
										<dd className="text-muted-foreground inline">{topic.prerequisite}</dd>
									</div>
									<div>
										<dt className="inline font-semibold">Views </dt>
										<dd className="text-muted-foreground inline">{topic.views.join(", ")}</dd>
									</div>
								</dl>
							</Link>
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
