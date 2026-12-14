import { topicMetadata } from "@/lib/catalog-metadata";
import Visualizer from "@/components/linkedlist/visualizer";

export const metadata = topicMetadata("linkedlist");

export default function LinkedListPage() {
	return <Visualizer />;
}
