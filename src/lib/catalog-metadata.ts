import type { Metadata } from "next";
import { topicHref, topics, type TopicSlug } from "./topic-catalog";

export function catalogMetadata(title: string, description: string, href: string): Metadata {
	return {
		title,
		description,
		alternates: { canonical: href },
		openGraph: {
			title,
			description,
			url: href,
			siteName: "AlgoSketch",
			type: "website",
			images: ["/images/og-image.png"],
		},
		twitter: { card: "summary_large_image", title, description, images: ["/images/twitter-image.png"] },
	};
}

export function topicMetadata(slug: TopicSlug): Metadata {
	const topic = topics.find((entry) => entry.slug === slug);
	if (!topic) throw new Error(`Unknown catalog topic: ${slug}`);
	return catalogMetadata(topic.title, topic.description, topicHref(topic));
}
