import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "../../lib/utils/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm",
        "placeholder:text-gray-400",
        "transition-colors duration-150",
        "focus:border-gray-400 focus:outline-none",
        "disabled:cursor-not-allowed disabled:bg-gray-50 disabled:opacity-60",
        "aria-invalid:border-red-400",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
