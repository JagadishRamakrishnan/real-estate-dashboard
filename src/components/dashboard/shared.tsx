import {
  ArrowUpRight,
  CircleHelp,
  Search,
  X,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function ErrorNotice({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="mb-5 rounded-xl border border-[#f0d7d3] bg-[#fff5f4] px-4 py-3 text-sm leading-6 text-[#9b4e45]"
    >
      {children}
    </p>
  );
}

export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9b7653]">
          {eyebrow}
        </p>
        <h1 className="mt-2 font-heading text-4xl text-[#1d2520] sm:text-[42px]">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#7b8078]">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function SearchBox({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="flex min-h-10 w-full items-center gap-2 rounded-xl border border-[#e9e8e1] bg-[#fbfbf8] px-3 sm:w-[240px]">
      <Search size={15} className="shrink-0 text-[#9b9e96]" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent text-xs text-[#39433b] outline-none placeholder:text-[#a5a79f]"
      />
    </label>
  );
}

export function EmptyState({
  icon: Icon = CircleHelp,
  title,
  description,
}: {
  icon?: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-[210px] flex-col items-center justify-center px-6 py-10 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-[#f3f2eb] text-[#8a9085]">
        <Icon size={20} />
      </span>
      <h3 className="mt-4 text-sm font-semibold text-[#39433b]">{title}</h3>
      <p className="mt-2 max-w-sm text-xs leading-5 text-[#8b8e86]">
        {description}
      </p>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    PUBLISHED: "bg-[#eaf2eb] text-[#3d6848]",
    CLOSED: "bg-[#eaf2eb] text-[#3d6848]",
    NEW: "bg-[#fff4d9] text-[#906626]",
    CONTACTED: "bg-[#eaf0f6] text-[#55708b]",
    SOLD: "bg-[#f3eaf3] text-[#805a82]",
    RENTED: "bg-[#f3eaf3] text-[#805a82]",
  };
  const label = status.toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase());

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[10px] font-semibold ${colors[status] ?? "bg-[#f1f0eb] text-[#777a74]"}`}
    >
      {label}
    </span>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  trend,
}: {
  label: string;
  value: number;
  hint: string;
  icon: LucideIcon;
  trend?: boolean;
}) {
  return (
    <article className="rounded-2xl border border-[#e9e8e1] bg-white p-5 shadow-[0_6px_24px_rgba(29,37,32,0.03)]">
      <div className="flex items-start justify-between">
        <span className="grid size-10 place-items-center rounded-xl bg-[#f5f4ed] text-[#687267]">
          <Icon size={19} strokeWidth={1.7} />
        </span>
        {trend && (
          <span className="flex items-center gap-1 text-[10px] font-medium text-[#55775d]">
            <ArrowUpRight size={14} /> Current
          </span>
        )}
      </div>
      <p className="mt-5 text-xs text-[#7d817a]">{label}</p>
      <div className="mt-1 flex items-end justify-between gap-3">
        <p className="font-heading text-3xl text-[#1d2520]">{value}</p>
        <p className="pb-1 text-[10px] text-[#9b9d95]">{hint}</p>
      </div>
    </article>
  );
}

export function PanelToolbar({
  title,
  count,
  search,
  onSearch,
  placeholder,
}: {
  title: string;
  count: string;
  search: string;
  onSearch: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#efeee8] px-5 py-4 sm:px-6">
      <div>
        <h2 className="text-xs font-semibold text-[#39433b]">{title}</h2>
        <p className="mt-1 text-[10px] text-[#93968e]">{count}</p>
      </div>
      <SearchBox value={search} onChange={onSearch} placeholder={placeholder} />
    </div>
  );
}

export const fieldClass =
  "w-full rounded-xl border border-[#e5e4dc] bg-[#fdfdfa] px-3.5 py-3 text-sm text-[#28322b] outline-none transition focus:border-[#869485] focus:ring-2 focus:ring-[#869485]/10";

export function Field({
  label,
  optional,
  wide,
  children,
}: {
  label: string;
  optional?: boolean;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <label
      className={`block text-xs font-medium text-[#596158] ${wide ? "sm:col-span-2" : ""}`}
    >
      <span className="mb-2 block">
        {label}
        {optional && (
          <span className="ml-1 font-normal text-[#9b9d95]">Optional</span>
        )}
      </span>
      {children}
    </label>
  );
}

export function Modal({
  title,
  onClose,
  wide = false,
  children,
}: {
  title: string;
  onClose: () => void;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#111812]/50 p-4 backdrop-blur-[2px]">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={`my-auto w-full rounded-3xl bg-white p-6 shadow-2xl sm:p-8 ${wide ? "max-w-2xl" : "max-w-lg"}`}
      >
        <div className="mb-6 flex items-start justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9b7653]">
              Workspace management
            </p>
            <h2
              id="modal-title"
              className="mt-2 font-heading text-3xl text-[#1d2520]"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-full p-2 text-[#8a8e86] hover:bg-[#f4f3ed]"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

export function ModalActions({
  onClose,
  saving,
  label,
}: {
  onClose: () => void;
  saving: boolean;
  label: string;
}) {
  return (
    <div className="ml-auto flex justify-end gap-3">
      <button
        type="button"
        onClick={onClose}
        className="rounded-full border border-[#e5e4dc] px-5 py-3 text-xs text-[#596158] transition hover:bg-[#f8f8f4]"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={saving}
        className="rounded-full bg-[#1d2520] px-6 py-3 text-xs font-medium text-white transition hover:bg-[#344137] disabled:opacity-60"
      >
        {saving ? "Saving..." : label}
      </button>
    </div>
  );
}
