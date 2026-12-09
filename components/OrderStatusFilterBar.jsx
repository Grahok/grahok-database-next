"use client";

import { ORDER_STATUSES } from "@/constants/orderStatuses";
import { cn } from "@/lib/utils";

const OPTIONS = [{ label: "All", value: "" }].concat(
  ORDER_STATUSES.map((status) => ({ label: status, value: status }))
);

export default function OrderStatusFilterBar({
  value = "",
  isPending = false,
  onChange,
}) {
  return (
    <div
      role="toolbar"
      aria-label="Filter by order status"
      className="w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <div className="flex items-center gap-2 w-max py-0.5">
        {OPTIONS.map((option) => {
          const isActive = (value || "") === option.value;

          return (
            <button
              key={option.label}
              type="button"
              aria-pressed={isActive}
              disabled={isPending && isActive}
              onClick={() => {
                if (!isActive) onChange?.(option.value);
              }}
              className={cn(
                "h-9 px-4 rounded-full border text-sm whitespace-nowrap transition-colors cursor-pointer",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40",
                isActive
                  ? "border-emerald-500 bg-emerald-50 text-emerald-700 font-semibold dark:bg-emerald-500/15 dark:text-emerald-400"
                  : "border-transparent bg-card text-muted-foreground font-medium hover:text-foreground hover:bg-muted"
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
