import { categories, type TopicCategory } from "@/lib/topic-catalog";
import Link from "next/link";
import TopicCatalog from "./topic-catalog";

export default function CatalogPage({ category }: { category?: TopicCategory }) {
	const title = category ? categories[category].title : "Topic Catalog";
	const description = category
		? categories[category].description
		: "Find a sorting algorithm, search method, or data structure to explore.";
	return (
		<div className="w-full max-w-6xl space-y-6">
			<header className="space-y-2">
				<h1 className="font-heading text-4xl font-semibold">{title}</h1>
				<p className="text-muted-foreground">{description}</p>
				{category === "sorting" && (
					<Link
						className="inline-block font-medium underline underline-offset-4"
						href="/dashboard/algorithms/sorting/compare"
					>
						Compare two sorting algorithms →
					</Link>
				)}
			</header>
			<TopicCatalog fixedCategory={category} />
		</div>
	);
}
