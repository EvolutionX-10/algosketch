import { Children } from "react";
import { cn } from "@/lib/utils";
import type { MDXComponents } from "mdx/types";
import { ThemedPrism } from "@/components/themed-prism";

export function useMDXComponents(components: MDXComponents): MDXComponents {
	return {
		h2: ({ children, id, className, ...props }) => {
			const text = Children.toArray(children).join("");
			const headingId =
				id ??
				text
					.toLowerCase()
					.replace(/[^a-z0-9]+/g, "-")
					.replace(/^-|-$/g, "");
			return (
				<h2 {...props} id={headingId} tabIndex={-1} className={cn("scroll-mt-32", className)}>
					{children}
				</h2>
			);
		},
		code: ({ children, className, ...props }) => {
			const language = className?.replace(/language-/, "") || "text";
			if (language === "text") {
				return (
					<span
						className="rounded-md bg-gray-200 p-1 font-mono text-sm text-gray-600 dark:bg-gray-900 dark:text-gray-300"
						{...props}
					>
						{children}
					</span>
				);
			}
			return <ThemedPrism language={language}>{children}</ThemedPrism>;
		},
		pre: ({ children }) => {
			return children;
		},
		...components,
	};
}
