// components/ui/button.tsx
import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "default" | "outline";
    size?: "sm" | "md" | "lg";
    color?: "blue" | "red" | "gray";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = "default", size = "md", color = "blue", ...props }, ref) => {
        const base = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2";

        const variants: Record<string, string> = {
            default: "bg-blue-600 text-white hover:bg-blue-700",
            outline: "border border-gray-300 bg-white hover:bg-gray-50",
        };

        const sizes: Record<string, string> = {
            sm: "h-8 px-3 text-sm",
            md: "h-10 px-4 text-base",
            lg: "h-12 px-6 text-lg",
        };

        const colors: Record<string, string> = {
            blue: variant === "outline" ? "text-blue-600 border-blue-600" : "bg-blue-600 text-white",
            red: variant === "outline" ? "text-red-600 border-red-600" : "bg-red-600 text-white",
            gray: variant === "outline" ? "text-gray-700 border-gray-300" : "bg-gray-200 text-black",
        };

        return (
            <button
                ref={ref}
                className={cn(
                    base,
                    variants[variant],
                    sizes[size],
                    color && colors[color],
                    className
                )}
                {...props}
            />
        );
    }
);

Button.displayName = "Button";
