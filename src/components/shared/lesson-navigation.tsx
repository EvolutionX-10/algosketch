const sections = [
	["visualizer", "Visualize"],
	["learn", "Learn"],
	["time-complexity", "Complexity"],
	["implementation", "Code"],
] as const;

export default function LessonNavigation() {
	return (
		<nav
			aria-label="Lesson sections"
			className="not-prose bg-background/95 sticky top-0 z-5 mb-4 rounded-lg border p-2 backdrop-blur-sm"
		>
			<ul className="m-0 grid list-none grid-cols-2 gap-1 p-0 sm:flex sm:flex-wrap">
				{sections.map(([id, label]) => (
					<li key={id}>
						<a
							href={`#${id}`}
							aria-label={id === "visualizer" ? "Go to visualizer" : undefined}
							className="hover:bg-accent focus-visible:ring-ring flex min-h-10 items-center justify-center rounded-md px-3 text-sm font-medium focus-visible:ring-2 focus-visible:outline-none"
						>
							{label}
						</a>
					</li>
				))}
			</ul>
		</nav>
	);
}
