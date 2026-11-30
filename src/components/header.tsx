"use client";

import { getLink, getName } from "@/lib/utils";
import {
	Breadcrumb,
	BreadcrumbEllipsis,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "./ui/breadcrumb";
import { Separator } from "./ui/separator";
import { SidebarTrigger } from "./ui/sidebar";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import Link from "next/link";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";
import ThemeSelector from "./theme-selector";

export function Header() {
	const crumbs = usePathname().split("/").filter(Boolean);
	const ancestors = crumbs.slice(0, -1);
	return (
		<header className="bg-background/70 sticky top-0 z-10 flex h-16 shrink-0 items-center gap-2 border-b px-3 backdrop-blur-lg">
			<SidebarTrigger className="size-8 shrink-0 cursor-pointer" />
			<Separator orientation="vertical" className="hidden h-4 sm:block" />
			<Breadcrumb className="min-w-0 flex-1">
				<BreadcrumbList className="flex-nowrap">
					{ancestors.length > 0 && (
						<>
							<BreadcrumbItem className="shrink-0 xl:hidden">
								<DropdownMenu>
									<DropdownMenuTrigger
										aria-label="Breadcrumb ancestors"
										className="focus-visible:ring-ring rounded-md focus-visible:ring-2 focus-visible:outline-none"
									>
										<BreadcrumbEllipsis />
									</DropdownMenuTrigger>
									<DropdownMenuContent align="start">
										{ancestors.map((crumb) => (
											<DropdownMenuItem key={crumb} asChild>
												<Link href={getLink(crumb)}>{getName(crumb)}</Link>
											</DropdownMenuItem>
										))}
									</DropdownMenuContent>
								</DropdownMenu>
							</BreadcrumbItem>
							<BreadcrumbSeparator className="xl:hidden" />
						</>
					)}
					{ancestors.map((crumb) => (
						<Fragment key={crumb}>
							<BreadcrumbItem className="hidden shrink-0 xl:inline-flex">
								<BreadcrumbLink asChild>
									<Link href={getLink(crumb)}>{getName(crumb)}</Link>
								</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator className="hidden xl:block" />
						</Fragment>
					))}
					<BreadcrumbItem className="min-w-0">
						<BreadcrumbPage className="truncate">{getName(crumbs.at(-1) ?? "dashboard")}</BreadcrumbPage>
					</BreadcrumbItem>
				</BreadcrumbList>
			</Breadcrumb>
			<ThemeSelector />
		</header>
	);
}
