import type { ReactNode } from "react";
import { topicMetadata } from "@/lib/catalog-metadata";

export const metadata = topicMetadata("bubble");

export default function LessonLayout({ children }: { children: ReactNode }) {
	return children;
}
