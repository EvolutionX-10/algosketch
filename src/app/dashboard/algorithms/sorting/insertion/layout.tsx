import type { ReactNode } from "react";
import { topicMetadata } from "@/lib/catalog-metadata";

export const metadata = topicMetadata("insertion");

export default function LessonLayout({ children }: { children: ReactNode }) {
	return children;
}
