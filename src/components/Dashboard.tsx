"use client";

import { Plus, Search, Users } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  dashboardApi,
  getErrorMessage,
  type Agent,
  type AgentInput,
  type ContactMessage,
  type HeroContent,
  type HeroContentInput,
  type Inquiry,
  type InquiryStatus,
  type ManagedProperty,
  type Project,
  type ProjectInput,
  type PropertyFormInput,
  type PropertyStatus,
  type Session,
} from "@/lib/api";
import DashboardShell from "./dashboard/DashboardShell";
import LoginScreen from "./dashboard/LoginScreen";
import { Overview as DashboardOverview } from "./dashboard/Overview";
import {
  ContactMessageTable,
  AgentTable,
  HeroContentTable,
  InquiryTable,
  PropertyTable,
  ProjectTable,
} from "./dashboard/DataTables";
import {
  AgentModal,
  HeroContentModal,
  ProjectModal,
  PropertyModal,
} from "./dashboard/ManagementModals";
import {
  EmptyState,
  ErrorNotice,
  PageHeading,
  PanelToolbar,
} from "./dashboard/shared";
import {
  adminNavigation,
  agentNavigation,
  type Section,
} from "./dashboard/types";

let refreshRequest: Promise<Session> | null = null;

function refreshDashboardSession(): Promise<Session> {
  if (!refreshRequest) {
    refreshRequest = dashboardApi.refresh().finally(() => {
      refreshRequest = null;
    });
  }

  return refreshRequest;
}

export default function Dashboard() {
  const [session, setSession] = useState<Session | null>(null);
  const [section, setSection] = useState<Section>("overview");
  const [agents, setAgents] = useState<Agent[]>([]);
  const [properties, setProperties] = useState<ManagedProperty[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [heroContents, setHeroContents] = useState<HeroContent[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [agentModal, setAgentModal] = useState<Agent | null | undefined>();
  const [projectModal, setProjectModal] = useState<Project | null | undefined>();
  const [heroContentModal, setHeroContentModal] = useState<
    HeroContent | null | undefined
  >();
  const [propertyModal, setPropertyModal] = useState<
    ManagedProperty | null | undefined
  >();

  const isAdmin = session?.user.role === "ADMIN";

  const loadData = useCallback(async (activeSession: Session) => {
    setLoadingData(true);
    setError("");

    try {
      const [nextProperties, nextInquiries, nextAgents, nextProjects, nextContactMessages, nextHeroContents] = await Promise.all([
        dashboardApi.properties(activeSession.accessToken),
        dashboardApi.inquiries(activeSession.accessToken),
        activeSession.user.role === "ADMIN"
          ? dashboardApi.agents(activeSession.accessToken)
          : Promise.resolve<Agent[]>([]),
        activeSession.user.role === "ADMIN"
          ? dashboardApi.projects(activeSession.accessToken)
          : Promise.resolve<Project[]>([]),
        activeSession.user.role === "ADMIN"
          ? dashboardApi.contactMessages(activeSession.accessToken)
          : Promise.resolve<ContactMessage[]>([]),
        activeSession.user.role === "ADMIN"
          ? dashboardApi.heroContent(activeSession.accessToken)
          : Promise.resolve<HeroContent[]>([]),
      ]);
      setProperties(nextProperties);
      setInquiries(nextInquiries);
      setAgents(nextAgents);
      setProjects(nextProjects);
      setContactMessages(nextContactMessages);
      setHeroContents(nextHeroContents);
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Could not load dashboard data."));
    } finally {
      setLoadingData(false);
    }
  }, []);

  const acceptSession = useCallback(
    async (nextSession: Session): Promise<void> => {
      if (nextSession.user.role === "USER") {
        let revokeMessage = "";
        try {
          await dashboardApi.logout();
        } catch (logoutError) {
          revokeMessage = ` Session revocation failed: ${getErrorMessage(logoutError, "Please contact an administrator.")}`;
        }
        setSession(null);
        setError(`This account does not have dashboard access. Sign in with an agent or admin account.${revokeMessage}`);
        return;
      }

      setSession(nextSession);
      setSection("overview");
      await loadData(nextSession);
    },
    [loadData],
  );

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const restoredSession = await refreshDashboardSession();
        if (active) await acceptSession(restoredSession);
      } catch {
        if (active) setLoading(false);
        return;
      }

      if (active) setLoading(false);
    }

    void restoreSession();
    return () => {
      active = false;
    };
  }, [acceptSession]);

  async function signIn(email: string, password: string) {
    setError("");
    try {
      const nextSession = await dashboardApi.login(email, password);
      await acceptSession(nextSession);
    } catch (loginError) {
      setError(getErrorMessage(loginError, "Could not sign in."));
    }
  }

  async function signOut() {
    setError("");
    try {
      await dashboardApi.logout();
      setSession(null);
      setAgents([]);
      setProperties([]);
      setProjects([]);
      setHeroContents([]);
      setInquiries([]);
      setContactMessages([]);
      setNotice("");
    } catch (logoutError) {
      setSession(null);
      setError(
        `Signed out on this device, but the server session could not be revoked: ${getErrorMessage(logoutError, "Unknown error.")}`,
      );
    }
  }

  const filteredProperties = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query
      ? properties.filter((property) =>
          `${property.title} ${property.location} ${property.status}`
            .toLowerCase()
            .includes(query),
        )
      : properties;
  }, [properties, search]);

  const filteredAgents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query
      ? agents.filter((agent) =>
          `${agent.name} ${agent.email}`.toLowerCase().includes(query),
        )
      : agents;
  }, [agents, search]);

  const filteredInquiries = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query
      ? inquiries.filter((inquiry) =>
          `${inquiry.fullName} ${inquiry.email} ${inquiry.property.title}`
            .toLowerCase()
            .includes(query),
        )
      : inquiries;
  }, [inquiries, search]);

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query
      ? projects.filter((project) =>
          `${project.name} ${project.place} ${project.status} ${project.type}`
            .toLowerCase()
            .includes(query),
        )
      : projects;
  }, [projects, search]);

  const filteredContactMessages = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query
      ? contactMessages.filter((message) =>
          `${message.fullName} ${message.email} ${message.interest} ${message.message}`
            .toLowerCase()
            .includes(query),
        )
      : contactMessages;
  }, [contactMessages, search]);

  const filteredHeroContents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query
      ? heroContents.filter((hero) =>
          `${hero.page} ${hero.eyebrow ?? ""} ${hero.title} ${hero.description}`
            .toLowerCase()
            .includes(query),
        )
      : heroContents;
  }, [heroContents, search]);

  function changeSection(nextSection: Section) {
    setSection(nextSection);
    setSearch("");
    setError("");
    setNotice("");
  }

  async function saveAgent(input: AgentInput) {
    if (!session) return;
    if (agentModal) {
      const updated = await dashboardApi.updateAgent(
        session.accessToken,
        agentModal.id,
        {
          name: input.name,
          email: input.email,
          phone: input.phone?.trim() || null,
        },
      );
      setAgents((current) =>
        current.map((agent) => (agent.id === updated.id ? updated : agent)),
      );
      setNotice("Agent details updated.");
      return;
    }

    const created = await dashboardApi.createAgent(session.accessToken, input);
    setAgents((current) => [created, ...current]);
    setNotice("Agent account created.");
  }

  async function saveProject(input: ProjectInput) {
    if (!session || !isAdmin) return;

    if (projectModal) {
      const updated = await dashboardApi.updateProject(
        session.accessToken,
        projectModal.id,
        input,
      );
      setProjects((current) =>
        current.map((project) =>
          project.id === updated.id ? updated : project,
        ),
      );
      setNotice("Project updated.");
      return;
    }

    const created = await dashboardApi.createProject(
      session.accessToken,
      input,
    );
    setProjects((current) => [created, ...current]);
    setNotice("Project created.");
  }

  async function saveHeroContent(input: HeroContentInput, image?: File) {
    if (!session || !isAdmin) return;

    if (heroContentModal) {
      const updated = await dashboardApi.updateHeroContent(
        session.accessToken,
        heroContentModal.id,
        {
          position: input.position,
          eyebrow: input.eyebrow,
          searchTitle: input.searchTitle,
          title: input.title,
          description: input.description,
          imageUrl: input.imageUrl,
          card1Title: input.card1Title,
          card1ImageUrl: input.card1ImageUrl,
          card2Title: input.card2Title,
          card2ImageUrl: input.card2ImageUrl,
        },
        image,
      );
      setHeroContents((current) =>
        current.map((hero) => (hero.id === updated.id ? updated : hero)),
      );
      setNotice("Hero content updated.");
      return;
    }

    const created = await dashboardApi.createHeroContent(
      session.accessToken,
      input,
      image,
    );
    setHeroContents((current) => [...current, created]);
    setNotice("Hero content created.");
  }

  async function deleteHeroContent(hero: HeroContent) {
    if (
      !session ||
      !isAdmin ||
      hero.page !== "HOME" ||
      !window.confirm(`Delete homepage slide "${hero.title}"?`)
    ) {
      return;
    }

    setError("");
    try {
      await dashboardApi.deleteHeroContent(session.accessToken, hero.id);
      setHeroContents((current) =>
        current.filter((entry) => entry.id !== hero.id),
      );
      setNotice("Homepage slide deleted.");
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, "Could not delete this hero slide."));
    }
  }

  async function deleteProject(project: Project) {
    if (
      !session ||
      !isAdmin ||
      !window.confirm(`Delete "${project.name}"? This cannot be undone.`)
    ) {
      return;
    }

    setError("");
    try {
      await dashboardApi.deleteProject(session.accessToken, project.id);
      setProjects((current) =>
        current.filter((entry) => entry.id !== project.id),
      );
      setNotice("Project deleted.");
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, "Could not delete this project."));
    }
  }

  async function deleteAgent(agent: Agent) {
    if (
      !session ||
      !window.confirm(
        `Delete ${agent.name}'s agent account? Existing property listings will remain unassigned.`,
      )
    ) {
      return;
    }

    setError("");
    try {
      await dashboardApi.deleteAgent(session.accessToken, agent.id);
      setAgents((current) => current.filter((entry) => entry.id !== agent.id));
      setProperties((current) =>
        current.map((property) =>
          property.owner?.id === agent.id
            ? { ...property, owner: null }
            : property,
        ),
      );
      setNotice("Agent account deleted.");
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, "Could not delete this agent."));
    }
  }

  async function saveProperty(input: PropertyFormInput, images: File[]) {
    if (!session) return;

    const { status, ...propertyInput } = input;
    const isCreating = !propertyModal;
    let savedProperty: ManagedProperty;

    if (propertyModal) {
      const updated = await dashboardApi.updateProperty(
        session.accessToken,
        propertyModal.id,
        {
          ...propertyInput,
          ...(isAdmin && status ? { status } : {}),
        },
      );
      savedProperty = { ...updated, owner: propertyModal.owner };
      setProperties((current) =>
        current.map((property) =>
          property.id === savedProperty.id
            ? savedProperty
            : property,
        ),
      );
    } else {
      const created = await dashboardApi.createProperty(
        session.accessToken,
        propertyInput,
      );
      savedProperty = {
        ...created,
        owner: {
          id: session.user.id,
          name: session.user.name,
          email: session.user.email,
        },
      };
      setProperties((current) => [savedProperty, ...current]);
    }

    setPropertyModal(savedProperty);

    if (images.length > 0) {
      try {
        const uploadedImages = await dashboardApi.uploadPropertyImages(
          session.accessToken,
          savedProperty.id,
          images,
        );
        const nextImages = [...savedProperty.images, ...uploadedImages];
        savedProperty = {
          ...savedProperty,
          images: nextImages,
          image: savedProperty.image ?? nextImages[0]?.url ?? null,
        };
        setProperties((current) =>
          current.map((property) =>
            property.id === savedProperty.id ? savedProperty : property,
          ),
        );
        setPropertyModal(savedProperty);
      } catch (uploadError) {
        throw new Error(
          `Listing ${isCreating ? "created" : "updated"}, but image upload failed: ${getErrorMessage(uploadError, "Please try again.")}`,
        );
      }
    }

    setNotice(isCreating ? "Listing created as a draft." : "Listing updated.");
  }

  async function deletePropertyImage(propertyId: string, imageId: string) {
    if (!session) return;

    await dashboardApi.deletePropertyImage(
      session.accessToken,
      propertyId,
      imageId,
    );
    setProperties((current) =>
      current.map((property) => {
        if (property.id !== propertyId) return property;
        const images = property.images.filter((image) => image.id !== imageId);
        return {
          ...property,
          images,
          image: images[0]?.url ?? null,
        };
      }),
    );
    setPropertyModal((current) => {
      if (!current || current.id !== propertyId) return current;
      const images = current.images.filter((image) => image.id !== imageId);
      return { ...current, images, image: images[0]?.url ?? null };
    });
  }

  async function deleteProperty(property: ManagedProperty) {
    if (
      !session ||
      !window.confirm(`Delete "${property.title}"? This cannot be undone.`)
    ) {
      return;
    }

    setError("");
    try {
      await dashboardApi.deleteProperty(session.accessToken, property.id);
      setProperties((current) =>
        current.filter((entry) => entry.id !== property.id),
      );
      setInquiries((current) =>
        current.filter((entry) => entry.propertyId !== property.id),
      );
      setNotice("Listing deleted.");
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, "Could not delete this listing."));
    }
  }

  async function updatePropertyStatus(
    property: ManagedProperty,
    status: PropertyStatus,
  ) {
    if (!session || status === property.status) return;
    setError("");
    try {
      const updated = await dashboardApi.updateProperty(
        session.accessToken,
        property.id,
        { status },
      );
      setProperties((current) =>
        current.map((entry) =>
          entry.id === updated.id
            ? { ...updated, owner: entry.owner }
            : entry,
        ),
      );
      setNotice("Listing status updated.");
    } catch (updateError) {
      setError(getErrorMessage(updateError, "Could not update listing status."));
    }
  }

  async function updateInquiryStatus(
    inquiry: Inquiry,
    status: InquiryStatus,
  ) {
    if (!session || status === inquiry.status) return;
    setError("");
    try {
      await dashboardApi.updateInquiryStatus(
        session.accessToken,
        inquiry.id,
        status,
      );
      setInquiries((current) =>
        current.map((item) =>
          item.id === inquiry.id ? { ...item, status } : item,
        ),
      );
      setNotice("Inquiry status updated.");
    } catch (updateError) {
      setError(getErrorMessage(updateError, "Could not update inquiry status."));
    }
  }

  if (!session) {
    return (
      <LoginScreen
        error={error}
        loading={loading}
        onSubmit={signIn}
      />
    );
  }

  const sections = isAdmin ? adminNavigation : agentNavigation;
  const activeSectionLabel =
    sections.find((item) => item.id === section)?.label ?? "Overview";
  const heading: Record<Section, { title: string; description: string }> = {
    overview: {
      title: "Overview",
      description: isAdmin
        ? "A clear view of your team and property activity."
        : "Your listings, conversations, and day-to-day activity.",
    },
    agents: {
      title: "Agents",
      description: "Create and maintain agent accounts for your team.",
    },
    properties: {
      title: isAdmin ? "Property portfolio" : "My properties",
      description: isAdmin
        ? "All listings across the agency. Manage listing details and publishing status."
        : "Manage your listings and keep property information up to date.",
    },
    projects: {
      title: "Projects",
      description: "Manage the developments displayed on the public projects page.",
    },
    heroContent: {
      title: "Hero sections",
      description: "Update page hero copy, images, floating cards, and homepage slides.",
    },
    inquiries: {
      title: "Inquiries",
      description: isAdmin
        ? "All buyer conversations across the agency."
        : "Follow up with prospective buyers and manage inquiry status.",
    },
    contactMessages: {
      title: "Contact messages",
      description: "Messages submitted through the public contact form.",
    },
  };
  const publishedCount = properties.filter(
    (property) => property.status === "PUBLISHED",
  ).length;
  const newInquiryCount = inquiries.filter(
    (inquiry) => inquiry.status === "NEW",
  ).length;

  return (
    <>
      <DashboardShell
        user={session.user}
        navigation={sections}
        activeSection={section}
        activeLabel={activeSectionLabel}
        onSelect={changeSection}
        onSignOut={() => void signOut()}
      >
        {error && <ErrorNotice>{error}</ErrorNotice>}
        {notice && (
          <p
            role="status"
            className="mb-5 rounded-xl border border-[#dfe7dd] bg-[#f4f8f2] px-4 py-3 text-sm text-[#435544]"
          >
            {notice}
          </p>
        )}
        {loadingData ? (
          <div className="rounded-2xl border border-[#e9e8e1] bg-white px-6 py-20 text-center text-sm text-[#858980]">
            Loading workspace data...
          </div>
        ) : (
          <>
            <PageHeading
              eyebrow={isAdmin ? "Administration" : "Agent workspace"}
              title={heading[section].title}
              description={heading[section].description}
              action={
                section === "agents" && isAdmin ? (
                  <button
                    type="button"
                    onClick={() => setAgentModal(null)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1d2520] px-5 py-3 text-xs font-medium text-white transition hover:bg-[#344137]"
                  >
                    <Plus size={16} /> Add agent
                  </button>
                ) : section === "properties" ? (
                  <button
                    type="button"
                    onClick={() => setPropertyModal(null)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1d2520] px-5 py-3 text-xs font-medium text-white transition hover:bg-[#344137]"
                  >
                    <Plus size={16} /> New listing
                  </button>
                ) : section === "projects" && isAdmin ? (
                  <button
                    type="button"
                    onClick={() => setProjectModal(null)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1d2520] px-5 py-3 text-xs font-medium text-white transition hover:bg-[#344137]"
                  >
                    <Plus size={16} /> Add project
                  </button>
                ) : section === "heroContent" && isAdmin ? (
                  <button
                    type="button"
                    onClick={() => setHeroContentModal(null)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1d2520] px-5 py-3 text-xs font-medium text-white transition hover:bg-[#344137]"
                  >
                    <Plus size={16} /> Add hero
                  </button>
                ) : undefined
              }
            />
            {section === "overview" && (
              <DashboardOverview
                isAdmin={isAdmin}
                agents={agents}
                properties={properties}
                inquiries={inquiries}
                publishedCount={publishedCount}
                newInquiryCount={newInquiryCount}
                onView={changeSection}
              />
            )}
            {section === "agents" && isAdmin && (
              <section className="overflow-hidden rounded-2xl border border-[#e9e8e1] bg-white">
                <PanelToolbar
                  title="Agent directory"
                  count={`${agents.length} active agent${agents.length === 1 ? "" : "s"}`}
                  search={search}
                  onSearch={setSearch}
                  placeholder="Search agents..."
                />
                {filteredAgents.length === 0 ? (
                  <EmptyState
                    icon={Users}
                    title={agents.length ? "No agents match your search" : "Your team starts here"}
                    description={
                      agents.length
                        ? "Try another name or email."
                        : "Create an agent account so they can start managing property listings."
                    }
                  />
                ) : (
                  <AgentTable
                    agents={filteredAgents}
                    onEdit={(agent) => setAgentModal(agent)}
                    onDelete={(agent) => void deleteAgent(agent)}
                  />
                )}
              </section>
            )}
            {section === "properties" && (
              <section className="overflow-hidden rounded-2xl border border-[#e9e8e1] bg-white">
                <PanelToolbar
                  title="Listings"
                  count={`${filteredProperties.length} properties`}
                  search={search}
                  onSearch={setSearch}
                  placeholder="Search properties..."
                />
                {filteredProperties.length === 0 && search ? (
                  <EmptyState
                    icon={Search}
                    title="No matching properties"
                    description="Try a different title, location, or status."
                  />
                ) : (
                  <PropertyTable
                    properties={filteredProperties}
                    isAdmin={isAdmin}
                    onEdit={(property) => setPropertyModal(property)}
                    onDelete={(property) => void deleteProperty(property)}
                    onStatusChange={(property, status) =>
                      void updatePropertyStatus(property, status)
                    }
                  />
                )}
              </section>
            )}
            {section === "inquiries" && (
              <section className="overflow-hidden rounded-2xl border border-[#e9e8e1] bg-white">
                <PanelToolbar
                  title="Buyer inquiries"
                  count={`${filteredInquiries.length} conversations`}
                  search={search}
                  onSearch={setSearch}
                  placeholder="Search inquiries..."
                />
                {filteredInquiries.length === 0 && search ? (
                  <EmptyState
                    icon={Search}
                    title="No matching inquiries"
                    description="Try another contact, email, or property."
                  />
                ) : (
                  <InquiryTable
                    inquiries={filteredInquiries}
                    onStatusChange={(inquiry, status) =>
                      void updateInquiryStatus(inquiry, status)
                    }
                  />
                )}
              </section>
            )}
            {section === "projects" && isAdmin && (
              <section className="overflow-hidden rounded-2xl border border-[#e9e8e1] bg-white">
                <PanelToolbar
                  title="Projects"
                  count={`${filteredProjects.length} projects`}
                  search={search}
                  onSearch={setSearch}
                  placeholder="Search projects..."
                />
                {filteredProjects.length === 0 && search ? (
                  <EmptyState
                    icon={Search}
                    title="No matching projects"
                    description="Try a different project name, status, or location."
                  />
                ) : (
                  <ProjectTable
                    projects={filteredProjects}
                    onEdit={(project) => setProjectModal(project)}
                    onDelete={(project) => void deleteProject(project)}
                  />
                )}
              </section>
            )}
            {section === "heroContent" && isAdmin && (
              <section className="overflow-hidden rounded-2xl border border-[#e9e8e1] bg-white">
                <PanelToolbar
                  title="Page hero content"
                  count={`${filteredHeroContents.length} hero${filteredHeroContents.length === 1 ? "" : "es"}`}
                  search={search}
                  onSearch={setSearch}
                  placeholder="Search hero content..."
                />
                {filteredHeroContents.length === 0 && search ? (
                  <EmptyState
                    icon={Search}
                    title="No matching hero content"
                    description="Try another page name or title."
                  />
                ) : (
                  <HeroContentTable
                    heroes={filteredHeroContents}
                    onEdit={(hero) => setHeroContentModal(hero)}
                    onDelete={(hero) => void deleteHeroContent(hero)}
                  />
                )}
              </section>
            )}
            {section === "contactMessages" && isAdmin && (
              <section className="overflow-hidden rounded-2xl border border-[#e9e8e1] bg-white">
                <PanelToolbar
                  title="Contact messages"
                  count={`${filteredContactMessages.length} messages`}
                  search={search}
                  onSearch={setSearch}
                  placeholder="Search messages..."
                />
                {filteredContactMessages.length === 0 && search ? (
                  <EmptyState
                    icon={Search}
                    title="No matching messages"
                    description="Try a different name, email, or message."
                  />
                ) : (
                  <ContactMessageTable messages={filteredContactMessages} />
                )}
              </section>
            )}
          </>
        )}
      </DashboardShell>
      {agentModal !== undefined && isAdmin && (
        <AgentModal
          agent={agentModal}
          onClose={() => setAgentModal(undefined)}
          onSave={saveAgent}
        />
      )}
      {projectModal !== undefined && isAdmin && (
        <ProjectModal
          project={projectModal}
          onClose={() => setProjectModal(undefined)}
          onSave={saveProject}
        />
      )}
      {heroContentModal !== undefined && isAdmin && (
        <HeroContentModal
          hero={heroContentModal}
          heroes={heroContents}
          nextHomePosition={
            Math.max(-1, ...heroContents
              .filter((hero) => hero.page === "HOME")
              .map((hero) => hero.position)) + 1
          }
          onClose={() => setHeroContentModal(undefined)}
          onSave={saveHeroContent}
        />
      )}
      {propertyModal !== undefined && (
        <PropertyModal
          property={propertyModal}
          canUpdateStatus={isAdmin}
          onClose={() => setPropertyModal(undefined)}
          onSave={saveProperty}
          onDeleteImage={deletePropertyImage}
        />
      )}
    </>
  );
}

