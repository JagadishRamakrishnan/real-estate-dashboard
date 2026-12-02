"use client";

import { LogOut, Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { User } from "@/lib/api";
import { initials } from "./shared";
import type { NavigationItem, Section } from "./types";

export default function DashboardShell({
  user,
  navigation,
  activeSection,
  activeLabel,
  onSelect,
  onSignOut,
  children,
}: {
  user: User;
  navigation: NavigationItem[];
  activeSection: Section;
  activeLabel: string;
  onSelect: (section: Section) => void;
  onSignOut: () => void;
  children: ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isAdmin = user.role === "ADMIN";

  function select(section: Section) {
    onSelect(section);
    setMenuOpen(false);
  }

  const sidebar = (
    <>
      <a
        href="/"
        className="flex items-center gap-3 px-5 pb-8 pt-7 font-heading text-xl text-white"
      >
        <span className="grid size-10 place-items-center rounded-xl bg-[#fff4ad] font-heading text-xl text-[#1d2520]">
          R
        </span>
        Real Estate
      </a>
      <p className="px-6 pb-3 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/35">
        Workspace
      </p>
      <nav className="space-y-1 px-3" aria-label="Dashboard navigation">
        {navigation.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => select(id)}
            aria-current={activeSection === id ? "page" : undefined}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs transition ${
              activeSection === id
                ? "bg-white/10 font-medium text-[#fff4ad]"
                : "text-white/65 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Icon size={17} strokeWidth={1.8} />
            {label}
          </button>
        ))}
      </nav>
      <div className="mt-auto border-t border-white/10 px-4 py-5">
        <div className="mb-4 flex items-center gap-3 px-1">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#39483d] text-xs font-medium text-[#fff4ad]">
            {initials(user.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-white">{user.name}</p>
            <p className="mt-1 truncate text-[10px] text-white/45">
              {isAdmin ? "Administrator" : "Property agent"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs text-white/55 transition hover:bg-white/5 hover:text-white"
        >
          <LogOut size={16} /> Sign out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#f7f7f3]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col bg-[#1d2520] lg:flex">
        {sidebar}
      </aside>
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close dashboard menu"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-black/40"
          />
          <aside className="relative flex h-full w-[270px] flex-col bg-[#1d2520]">
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-3 z-10 rounded-full p-2 text-white/70 hover:bg-white/10"
            >
              <X size={18} />
            </button>
            {sidebar}
          </aside>
        </div>
      )}
      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex min-h-[72px] items-center justify-between border-b border-[#e9e8e1] bg-[#f7f7f3]/95 px-5 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open dashboard menu"
              className="rounded-lg p-2 text-[#1d2520] hover:bg-[#ecece5] lg:hidden"
            >
              <Menu size={20} />
            </button>
            <div>
              <p className="text-[9px] uppercase tracking-[0.15em] text-[#93968e]">
                Dashboard / {activeLabel}
              </p>
              <p className="mt-1 text-xs font-medium text-[#303831]">
                Good to see you, {user.name.split(" ")[0]}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full border border-[#e8e7df] bg-white px-3 py-2 text-[10px] text-[#676c65] sm:flex">
              <span className="size-1.5 rounded-full bg-[#74947b]" />
              Workspace active
            </span>
            <span className="grid size-9 place-items-center rounded-full bg-[#e8e8de] text-[10px] font-semibold text-[#465249]">
              {initials(user.name)}
            </span>
          </div>
        </header>
        <main className="mx-auto max-w-[1500px] px-5 py-7 sm:px-8 sm:py-9">
          {children}
        </main>
      </div>
    </div>
  );
}
