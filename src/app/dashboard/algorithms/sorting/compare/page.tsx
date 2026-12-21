import SortingComparison from "@/components/sorting-comparison";
import { catalogMetadata } from "@/lib/catalog-metadata";

export const metadata = catalogMetadata(
	"Compare sorting algorithms",
	"Explore two sorting algorithms on the same array.",
	"/dashboard/algorithms/sorting/compare",
);

export default function ComparePage() {
	return (
		<div className="w-full max-w-6xl space-y-5">
			<h1 className="font-heading text-4xl font-semibold">Compare sorting algorithms</h1>
			<p>
				Step through the same input with two algorithms. Compare their operation counts. Animation duration depends on
				playback pacing and cannot benchmark execution time.
			</p>
			<SortingComparison />
		</div>
	);
}
