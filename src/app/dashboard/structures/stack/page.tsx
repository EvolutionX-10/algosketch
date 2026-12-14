import { topicMetadata } from "@/lib/catalog-metadata";
import Visualizer from "@/components/stack/visualizer";

export const metadata = topicMetadata("stack");

export default function StackPage() {
	return <Visualizer />;
}
