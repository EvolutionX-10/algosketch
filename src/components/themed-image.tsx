"use client";

import Image, { ImageProps } from "next/image";

import { cn } from "@/lib/utils";

type Props = Omit<ImageProps, "src" | "priority" | "loading"> & {
	srcLight: string;
	srcDark: string;
};

export default function ThemedImage(props: Props) {
	const { srcLight, srcDark, alt, className, ...rest } = props;
	return (
		<>
			<Image {...rest} src={srcLight} alt={alt} className={cn(className, "dark:hidden")} />
			<Image {...rest} src={srcDark} alt={alt} className={cn(className, "hidden dark:block")} />
		</>
	);
}
