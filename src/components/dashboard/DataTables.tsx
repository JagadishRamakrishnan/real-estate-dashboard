"use client";

import {
  Building2,
  ChevronDown,
  FileImage,
  Mail,
  MapPin,
  MessageSquareText,
  PanelsTopLeft,
  Pencil,
  Trash2,
} from "lucide-react";
import type {
  Agent,
  ContactMessage,
  HeroContent,
  Inquiry,
  InquiryStatus,
  ManagedProperty,
  Project,
  PropertyStatus,
} from "@/lib/api";
import {
  EmptyState,
  formatDate,
  initials,
  StatusBadge,
} from "./shared";

export function PropertyTable({
  properties,
  isAdmin,
  onEdit,
  onDelete,
  onStatusChange,
}: {
  properties: ManagedProperty[];
  isAdmin: boolean;
  onEdit: (property: ManagedProperty) => void;
  onDelete: (property: ManagedProperty) => void;
  onStatusChange: (property: ManagedProperty, status: PropertyStatus) => void;
}) {
  if (properties.length === 0) {
    return (
      <EmptyState
        icon={Building2}
        title="No listings to show"
        description={
          isAdmin
            ? "Property listings added by agents will appear here."
            : "Create your first listing to start building your portfolio."
        }
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left">
        <thead>
          <tr className="border-b border-[#eeede7] text-[9px] font-semibold uppercase tracking-[0.15em] text-[#999b94]">
            <th className="px-5 py-4">Property</th>
            {isAdmin && <th className="px-4 py-4">Agent</th>}
            <th className="px-4 py-4">Price</th>
            <th className="px-4 py-4">Status</th>
            <th className="px-4 py-4">Added</th>
            <th className="px-5 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#f0efe9]">
          {properties.map((property) => (
            <tr key={property.id} className="transition hover:bg-[#fafaf7]">
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f1f0e9] text-[#7a8476]">
                    {property.image ? (
                      <img
                        src={property.image}
                        alt=""
                        className="size-10 rounded-xl object-cover"
                      />
                    ) : (
                      <Building2 size={17} />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="max-w-[240px] truncate text-xs font-medium text-[#303831]">
                      {property.title}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-[10px] text-[#92958e]">
                      <MapPin size={11} /> {property.location}
                    </p>
                  </div>
                </div>
              </td>
              {isAdmin && (
                <td className="px-4 py-4">
                  <p className="text-xs text-[#4c554d]">
                    {property.owner?.name ?? "Unassigned"}
                  </p>
                  <p className="mt-1 text-[10px] text-[#92958e]">
                    {property.owner?.email ?? "Agent removed"}
                  </p>
                </td>
              )}
              <td className="px-4 py-4 text-xs font-medium text-[#3f4941]">
                {property.priceLabel}
              </td>
              <td className="px-4 py-4">
                {isAdmin ? (
                  <select
                    aria-label={`Update status for ${property.title}`}
                    value={property.status}
                    onChange={(event) =>
                      onStatusChange(
                        property,
                        event.target.value as PropertyStatus,
                      )
                    }
                    className="max-w-[120px] rounded-full border-0 bg-[#f4f3ed] px-3 py-1.5 text-[10px] text-[#63705f] outline-none"
                  >
                    {(["DRAFT", "PUBLISHED", "SOLD", "RENTED"] as const).map(
                      (status) => (
                        <option key={status} value={status}>
                          {status.toLowerCase()}
                        </option>
                      ),
                    )}
                  </select>
                ) : (
                  <StatusBadge status={property.status} />
                )}
              </td>
              <td className="px-4 py-4 text-[10px] text-[#858980]">
                {formatDate(property.createdAt)}
              </td>
              <td className="px-5 py-4">
                <div className="flex justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(property)}
                    aria-label={`Edit ${property.title}`}
                    className="grid size-8 place-items-center rounded-lg text-[#72796f] transition hover:bg-[#efeee8]"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(property)}
                    aria-label={`Delete ${property.title}`}
                    className="grid size-8 place-items-center rounded-lg text-[#a06b63] transition hover:bg-[#faeeee]"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ProjectTable({
  projects,
  onEdit,
  onDelete,
}: {
  projects: Project[];
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
}) {
  if (projects.length === 0) {
    return (
      <EmptyState
        icon={FileImage}
        title="No projects to show"
        description="Add a project to display it on the public projects page."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[700px] text-left">
        <thead>
          <tr className="border-b border-[#eeede7] text-[9px] font-semibold uppercase tracking-[0.15em] text-[#999b94]">
            <th className="px-5 py-4">Project</th>
            <th className="px-4 py-4">Type</th>
            <th className="px-4 py-4">Status</th>
            <th className="px-4 py-4">Location</th>
            <th className="px-5 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#f0efe9]">
          {projects.map((project) => (
            <tr key={project.id} className="transition hover:bg-[#fafaf7]">
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <img
                    src={project.image}
                    alt=""
                    className="size-11 shrink-0 rounded-xl object-cover"
                  />
                  <p className="max-w-[240px] truncate text-xs font-medium text-[#303831]">
                    {project.name}
                  </p>
                </div>
              </td>
              <td className="px-4 py-4 text-xs text-[#4c554d]">
                {project.type}
              </td>
              <td className="px-4 py-4 text-xs text-[#4c554d]">
                {project.status}
              </td>
              <td className="px-4 py-4 text-xs text-[#4c554d]">
                {project.place}
              </td>
              <td className="px-5 py-4">
                <div className="flex justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(project)}
                    aria-label={`Edit ${project.name}`}
                    className="grid size-8 place-items-center rounded-lg text-[#72796f] transition hover:bg-[#efeee8]"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(project)}
                    aria-label={`Delete ${project.name}`}
                    className="grid size-8 place-items-center rounded-lg text-[#a06b63] transition hover:bg-[#faeeee]"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function HeroContentTable({
  heroes,
  onEdit,
  onDelete,
}: {
  heroes: HeroContent[];
  onEdit: (hero: HeroContent) => void;
  onDelete: (hero: HeroContent) => void;
}) {
  if (heroes.length === 0) {
    return (
      <EmptyState
        icon={PanelsTopLeft}
        title="No hero content to show"
        description="Hero content configured for your pages will appear here."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left">
        <thead>
          <tr className="border-b border-[#eeede7] text-[9px] font-semibold uppercase tracking-[0.15em] text-[#999b94]">
            <th className="px-5 py-4">Preview</th>
            <th className="px-4 py-4">Page</th>
            <th className="px-4 py-4">Title</th>
            <th className="px-4 py-4">Order</th>
            <th className="px-5 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#f0efe9]">
          {heroes.map((hero) => (
            <tr key={hero.id} className="transition hover:bg-[#fafaf7]">
              <td className="px-5 py-4">
                <img
                  src={hero.imageUrl}
                  alt=""
                  className="h-12 w-20 rounded-lg object-cover"
                />
              </td>
              <td className="px-4 py-4 text-xs font-medium capitalize text-[#303831]">
                {hero.page.toLowerCase()}
              </td>
              <td className="px-4 py-4">
                <p className="max-w-[360px] truncate text-xs font-medium text-[#303831]">
                  {hero.title}
                </p>
                <p className="mt-1 max-w-[360px] truncate text-[10px] text-[#92958e]">
                  {hero.eyebrow ?? hero.description}
                </p>
              </td>
              <td className="px-4 py-4 text-xs text-[#4c554d]">
                {hero.position + 1}
              </td>
              <td className="px-5 py-4">
                <div className="flex justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(hero)}
                    aria-label={`Edit ${hero.page.toLowerCase()} hero`}
                    className="grid size-8 place-items-center rounded-lg text-[#72796f] transition hover:bg-[#efeee8]"
                  >
                    <Pencil size={14} />
                  </button>
                  {hero.page === "HOME" && (
                    <button
                      type="button"
                      onClick={() => onDelete(hero)}
                      aria-label={`Delete homepage slide: ${hero.title}`}
                      className="grid size-8 place-items-center rounded-lg text-[#a06b63] transition hover:bg-[#faeeee]"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ContactMessageTable({
  messages,
}: {
  messages: ContactMessage[];
}) {
  if (messages.length === 0) {
    return (
      <EmptyState
        icon={MessageSquareText}
        title="No contact messages yet"
        description="Messages submitted through the public contact form will appear here."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left">
        <thead>
          <tr className="border-b border-[#eeede7] text-[9px] font-semibold uppercase tracking-[0.15em] text-[#999b94]">
            <th className="px-5 py-4">Contact</th>
            <th className="px-4 py-4">Interested in</th>
            <th className="px-4 py-4">Received</th>
            <th className="px-5 py-4">Message</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#f0efe9]">
          {messages.map((message) => (
            <tr key={message.id} className="align-top hover:bg-[#fafaf7]">
              <td className="px-5 py-4">
                <p className="text-xs font-medium text-[#303831]">
                  {message.fullName}
                </p>
                <a
                  href={`mailto:${message.email}`}
                  className="mt-1 block text-[10px] text-[#78866f] hover:underline"
                >
                  {message.email}
                </a>
              </td>
              <td className="px-4 py-4 text-xs text-[#4c554d]">
                {message.interest}
              </td>
              <td className="px-4 py-4 text-[10px] text-[#858980]">
                {formatDate(message.createdAt)}
              </td>
              <td className="max-w-[380px] whitespace-pre-wrap px-5 py-4 text-xs leading-5 text-[#596158]">
                {message.message}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function InquiryTable({
  inquiries,
  onStatusChange,
}: {
  inquiries: Inquiry[];
  onStatusChange: (inquiry: Inquiry, status: InquiryStatus) => void;
}) {
  if (inquiries.length === 0) {
    return (
      <EmptyState
        icon={Mail}
        title="No inquiries to show"
        description="When a buyer reaches out about a property, their message will appear here."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left">
        <thead>
          <tr className="border-b border-[#eeede7] text-[9px] font-semibold uppercase tracking-[0.15em] text-[#999b94]">
            <th className="px-5 py-4">Contact</th>
            <th className="px-4 py-4">Property</th>
            <th className="px-4 py-4">Received</th>
            <th className="px-4 py-4">Status</th>
            <th className="px-5 py-4">Message</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#f0efe9]">
          {inquiries.map((inquiry) => (
            <tr key={inquiry.id} className="hover:bg-[#fafaf7]">
              <td className="px-5 py-4">
                <p className="text-xs font-medium text-[#303831]">
                  {inquiry.fullName}
                </p>
                <p className="mt-1 text-[10px] text-[#92958e]">{inquiry.email}</p>
              </td>
              <td className="max-w-[190px] px-4 py-4">
                <p className="truncate text-xs text-[#4c554d]">
                  {inquiry.property.title}
                </p>
                <p className="mt-1 text-[10px] text-[#92958e]">
                  {inquiry.property.locality}, {inquiry.property.city}
                </p>
              </td>
              <td className="px-4 py-4 text-[10px] text-[#858980]">
                {formatDate(inquiry.createdAt)}
              </td>
              <td className="px-4 py-4">
                <label className="relative inline-flex items-center">
                  <select
                    aria-label={`Update inquiry from ${inquiry.fullName}`}
                    value={inquiry.status}
                    onChange={(event) =>
                      onStatusChange(
                        inquiry,
                        event.target.value as InquiryStatus,
                      )
                    }
                    className="appearance-none rounded-full border-0 bg-transparent py-1 pl-1 pr-5 text-[10px] font-medium text-[#64705f] outline-none focus:ring-2 focus:ring-[#d9dfd4]"
                  >
                    {(["NEW", "CONTACTED", "CLOSED"] as const).map((status) => (
                      <option key={status} value={status}>
                        {status.toLowerCase()}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={12}
                    className="pointer-events-none absolute right-0 text-[#9da197]"
                  />
                </label>
              </td>
              <td className="max-w-[240px] px-5 py-4">
                <span
                  title={inquiry.message}
                  className="block max-w-[230px] truncate text-[10px] text-[#858980]"
                >
                  {inquiry.message}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AgentTable({
  agents,
  onEdit,
  onDelete,
}: {
  agents: Agent[];
  onEdit: (agent: Agent) => void;
  onDelete: (agent: Agent) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[650px] text-left">
        <thead>
          <tr className="border-b border-[#eeede7] text-[9px] font-semibold uppercase tracking-[0.15em] text-[#999b94]">
            <th className="px-6 py-4">Agent</th>
            <th className="px-4 py-4">Phone</th>
            <th className="px-4 py-4">Listings</th>
            <th className="px-4 py-4">Joined</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#f0efe9]">
          {agents.map((agent) => (
            <tr key={agent.id} className="hover:bg-[#fafaf7]">
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full bg-[#edf0e9] text-[10px] font-semibold text-[#61705f]">
                    {initials(agent.name)}
                  </span>
                  <div>
                    <p className="text-xs font-medium text-[#303831]">{agent.name}</p>
                    <p className="mt-1 text-[10px] text-[#92958e]">{agent.email}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-4 text-xs text-[#70766d]">
                {agent.phone || "—"}
              </td>
              <td className="px-4 py-4">
                <span className="rounded-full bg-[#f3f2eb] px-3 py-1 text-[10px] text-[#596158]">
                  {agent._count.properties}
                </span>
              </td>
              <td className="px-4 py-4 text-[10px] text-[#858980]">
                {formatDate(agent.createdAt)}
              </td>
              <td className="px-6 py-4">
                <div className="flex justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(agent)}
                    aria-label={`Edit ${agent.name}`}
                    className="grid size-8 place-items-center rounded-lg text-[#72796f] hover:bg-[#efeee8]"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(agent)}
                    aria-label={`Delete ${agent.name}`}
                    className="grid size-8 place-items-center rounded-lg text-[#a06b63] hover:bg-[#faeeee]"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

