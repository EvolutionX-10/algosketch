import CatalogPage from "@/components/catalog-page";
import { catalogMetadata } from "@/lib/catalog-metadata";

export const metadata = catalogMetadata(
	"Topic Catalog",
	"Search interactive sorting, searching, and data structure topics in AlgoSketch.",
	"/dashboard/algorithms",
);

export default function AlgorithmsPage() {
	return <CatalogPage />;
}
