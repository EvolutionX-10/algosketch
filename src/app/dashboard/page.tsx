import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { categories, categoryKeys, topics, topicsIn } from "@/lib/topic-catalog";
import { catalogMetadata } from "@/lib/catalog-metadata";
import { Button } from "@/components/ui/button";
import TopicCatalog from "@/components/topic-catalog";

export const metadata = catalogMetadata(
	"Dashboard",
	"Explore every AlgoSketch algorithm and data structure.",
	"/dashboard",
);

export default function Dashboard() {
	return (
		<div className="w-full max-w-6xl space-y-6">
			<header className="space-y-2">
				<h1 className="font-heading text-4xl font-semibold">Explore AlgoSketch</h1>
				<p className="text-muted-foreground">Choose from {topics.length} interactive algorithms and data structures.</p>
			</header>
			<nav aria-label="Topic categories" className="grid gap-3 sm:grid-cols-3">
				{categoryKeys.map((category) => (
					<Button
						key={category}
						asChild
						variant="outline"
						className="h-auto min-w-0 justify-between p-4 text-left whitespace-normal"
					>
						<Link href={categories[category].href}>
							<span>
								{categories[category].title}
								<span className="text-muted-foreground mt-1 block text-xs">{topicsIn(category).length} topics</span>
							</span>
							<ArrowRight aria-hidden="true" />
						</Link>
					</Button>
				))}
			</nav>
			<TopicCatalog />
		</div>
	);
}
