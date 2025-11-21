import { ReactNode } from "react";

type StatChange = {
  value: string;
  isPositive?: boolean;
};

type StatCardProps = {
  title: string;
  value: string;
  icon: ReactNode;
  change?: StatChange;
  description?: string;
};

export function StatCard({
  title,
  value,
  icon,
  change,
  description,
}: StatCardProps) {
  return (
    <div className="flex h-full flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100">
          {icon}
        </div>
        {change ? (
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              change.isPositive
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                : "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300"
            }`}
          >
            {change.value}
          </span>
        ) : null}
      </div>
      <div className="mt-6 space-y-2">
        <p className="text-sm font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {title}
        </p>
        <h3 className="text-3xl font-semibold text-slate-900 dark:text-white">
          {value}
        </h3>
        {description ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}
