"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  Home,
  Mail,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { Agent, Inquiry, ManagedProperty } from "@/lib/api";
import {
  EmptyState,
  formatDate,
  initials,
  StatCard,
  StatusBadge,
} from "./shared";
import type { Section } from "./types";

export function Overview({
  isAdmin,
  agents,
  properties,
  inquiries,
  publishedCount,
  newInquiryCount,
  onView,
}: {
  isAdmin: boolean;
  agents: Agent[];
  properties: ManagedProperty[];
  inquiries: Inquiry[];
  publishedCount: number;
  newInquiryCount: number;
  onView: (section: Section) => void;
}) {
  const stats = isAdmin
    ? [
        { label: "Total agents", value: agents.length, hint: "Across your team", icon: Users, trend: true },
        { label: "Property listings", value: properties.length, hint: "All statuses", icon: Building2 },
        { label: "Published homes", value: publishedCount, hint: "Visible to buyers", icon: Home, trend: true },
        { label: "New inquiries", value: newInquiryCount, hint: "Awaiting follow-up", icon: Mail },
      ]
    : [
        { label: "My properties", value: properties.length, hint: "In your portfolio", icon: Building2, trend: true },
        { label: "Published homes", value: publishedCount, hint: "Visible to buyers", icon: Home },
        { label: "Total inquiries", value: inquiries.length, hint: "Across your listings", icon: Mail },
        { label: "Needs attention", value: newInquiryCount, hint: "New inquiries", icon: ArrowDownRight },
      ];
  const recentProperties = properties.slice(0, 5);
  const recentInquiries = inquiries.slice(0, 4);
  const drafts = properties.filter((property) => property.status === "DRAFT").length;
  const closed = properties.filter(
    (property) => property.status === "SOLD" || property.status === "RENTED",
  ).length;
  const total = Math.max(properties.length, 1);

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-3xl bg-[#1d2520] px-6 py-7 text-white sm:px-9 sm:py-8">
        <div className="absolute -right-10 -top-20 size-64 rounded-full border border-white/10" />
        <div className="absolute right-0 top-[-48px] size-48 rounded-full border border-white/10" />
        <div className="relative z-10 max-w-2xl">
          <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-[#d3c99a]">
            {isAdmin ? "Your agency at a glance" : "Your property portfolio"}
          </p>
          <h2 className="mt-3 font-heading text-3xl leading-tight sm:text-4xl">
            {isAdmin
              ? "A thoughtful view of your business."
              : "Every great home starts with a good story."}
          </h2>
          <p className="mt-3 max-w-xl text-xs leading-6 text-white/60">
            {isAdmin
              ? "Keep your team aligned and stay on top of listings and conversations shaping your agency."
              : "Your workspace brings listings and buyer conversations together, so you can focus on finding the right fit."}
          </p>
          <button
            type="button"
            onClick={() => onView(isAdmin ? "agents" : "properties")}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#fff4ad] px-4 py-2.5 text-[10px] font-semibold text-[#1d2520] transition hover:bg-white"
          >
            {isAdmin ? "Manage agents" : "View my listings"}
            <ArrowUpRight size={14} />
          </button>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.85fr)]">
        <section className="overflow-hidden rounded-2xl border border-[#e9e8e1] bg-white">
          <div className="flex items-center justify-between border-b border-[#efeee8] px-5 py-4">
            <div>
              <h3 className="text-xs font-semibold text-[#39433b]">Recent properties</h3>
              <p className="mt-1 text-[10px] text-[#93968e]">
                Latest additions to your portfolio
              </p>
            </div>
            <button
              type="button"
              onClick={() => onView("properties")}
              className="text-[10px] font-medium text-[#78866f] hover:text-[#1d2520]"
            >
              View all
            </button>
          </div>
          {recentProperties.length ? (
            <div className="divide-y divide-[#f0efe9]">
              {recentProperties.map((property) => (
                <div
                  key={property.id}
                  className="flex items-center justify-between gap-4 px-5 py-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f3f2eb] text-[#7b8176]">
                      <Building2 size={17} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-[#39433b]">
                        {property.title}
                      </p>
                      <p className="mt-1 truncate text-[10px] text-[#92958e]">
                        {property.location}
                        {isAdmin && property.owner
                          ? ` · ${property.owner.name}`
                          : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className="text-[10px] font-medium text-[#515b51]">
                      {property.priceLabel}
                    </span>
                    <StatusBadge status={property.status} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Building2}
              title="No properties yet"
              description="Property listings will appear here as they are created."
            />
          )}
        </section>

        <section className="rounded-2xl border border-[#e9e8e1] bg-white p-5">
          <div>
            <h3 className="text-xs font-semibold text-[#39433b]">Listing status</h3>
            <p className="mt-1 text-[10px] text-[#93968e]">Portfolio breakdown</p>
          </div>
          <div className="mt-6 flex h-2.5 overflow-hidden rounded-full bg-[#efeee8]">
            {[
              { label: "Published", value: publishedCount, color: "bg-[#657d66]" },
              { label: "Draft", value: drafts, color: "bg-[#c6a878]" },
              { label: "Closed", value: closed, color: "bg-[#a795a5]" },
            ].map(
              (item) =>
                item.value > 0 && (
                  <span
                    key={item.label}
                    className={item.color}
                    style={{ width: `${(item.value / total) * 100}%` }}
                  />
                ),
            )}
          </div>
          <div className="mt-5 space-y-4">
            {[
              { label: "Published", value: publishedCount, color: "bg-[#657d66]" },
              { label: "Draft", value: drafts, color: "bg-[#c6a878]" },
              { label: "Closed", value: closed, color: "bg-[#a795a5]" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between text-[10px] text-[#737970]"
              >
                <span className="flex items-center gap-2">
                  <span className={`size-2 rounded-full ${item.color}`} />
                  {item.label}
                </span>
                <span className="text-xs font-semibold text-[#3d473e]">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-xl bg-[#f6f6f1] px-4 py-3">
            <div className="flex items-center gap-2 text-[10px] font-medium text-[#5b6659]">
              <ShieldCheck size={14} /> Access by role
            </div>
            <p className="mt-1.5 text-[9px] leading-5 text-[#898d84]">
              {isAdmin
                ? "You can manage agents, listings, and inquiries across the agency."
                : "You can manage only your own listings and inquiries. Agent accounts are created by an admin."}
            </p>
          </div>
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#e9e8e1] bg-white">
        <div className="flex items-center justify-between border-b border-[#efeee8] px-5 py-4">
          <div>
            <h3 className="text-xs font-semibold text-[#39433b]">Recent inquiries</h3>
            <p className="mt-1 text-[10px] text-[#93968e]">
              Buyer messages that need attention
            </p>
          </div>
          <button
            type="button"
            onClick={() => onView("inquiries")}
            className="text-[10px] font-medium text-[#78866f] hover:text-[#1d2520]"
          >
            View all
          </button>
        </div>
        {recentInquiries.length ? (
          <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-4">
            {recentInquiries.map((inquiry) => (
              <article
                key={inquiry.id}
                className="rounded-xl border border-[#efeee8] bg-[#fdfdfa] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="grid size-8 place-items-center rounded-full bg-[#f0efe7] text-[10px] font-semibold text-[#7a8375]">
                    {initials(inquiry.fullName)}
                  </span>
                  <StatusBadge status={inquiry.status} />
                </div>
                <p className="mt-3 truncate text-xs font-medium text-[#39433b]">
                  {inquiry.fullName}
                </p>
                <p className="mt-1 truncate text-[10px] text-[#92958e]">
                  {inquiry.property.title}
                </p>
                <p className="mt-3 line-clamp-2 min-h-8 text-[10px] leading-5 text-[#757b72]">
                  {inquiry.message}
                </p>
                <p className="mt-3 text-[9px] text-[#a0a299]">
                  {formatDate(inquiry.createdAt)}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Mail}
            title="No inquiries yet"
            description="Buyer messages will appear here."
          />
        )}
      </section>
    </div>
  );
}
