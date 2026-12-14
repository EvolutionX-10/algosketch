import { topicMetadata } from "@/lib/catalog-metadata";
import Visualizer from "@/components/queue/visualizer";

export const metadata = topicMetadata("queue");

export default function QueuePage() {
	return <Visualizer />;
}
