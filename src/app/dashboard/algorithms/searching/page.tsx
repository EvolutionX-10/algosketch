import CatalogPage from "@/components/catalog-page";
import { categories } from "@/lib/topic-catalog";
import { catalogMetadata } from "@/lib/catalog-metadata";

const { title, description, href } = categories.searching;
export const metadata = catalogMetadata(title, description, href);

export default function CategoryPage() {
	return <CatalogPage category="searching" />;
}
