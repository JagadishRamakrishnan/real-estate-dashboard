import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "https://real-estate-f4sa.onrender.com/api/v1",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export type UserRole = "USER" | "AGENT" | "ADMIN";
export type PropertyStatus = "DRAFT" | "PUBLISHED" | "SOLD" | "RENTED";
export type PropertyType =
  | "VILLA"
  | "APARTMENT"
  | "HOUSE"
  | "COMMERCIAL"
  | "LAND";
export type InquiryStatus = "NEW" | "CONTACTED" | "CLOSED";

export interface User {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: UserRole;
}

export interface Session {
  accessToken: string;
  user: User;
}

export interface Agent extends User {
  createdAt: string;
  _count: { properties: number };
}

export interface AgentInput {
  name: string;
  email: string;
  phone?: string | null;
  password?: string;
}

export interface PropertyImage {
  id: string;
  url: string;
  altText: string | null;
  width: number | null;
  height: number | null;
  position: number;
}

export interface ManagedProperty {
  id: string;
  slug: string;
  title: string;
  description: string;
  propertyType: PropertyType;
  type: string;
  status: PropertyStatus;
  price: string | null;
  priceLabel: string;
  currency: string;
  city: string;
  locality: string;
  location: string;
  bedrooms: number | null;
  beds: string | null;
  bathrooms: number | null;
  area: string;
  areaUnit: string;
  areaLabel: string;
  areaDescription: string | null;
  features: string[];
  label: string | null;
  image: string | null;
  images: PropertyImage[];
  createdAt: string;
  updatedAt: string;
  owner: { id: string; name: string; email: string } | null;
}

export interface PropertyInput {
  title: string;
  description: string;
  propertyType: PropertyType;
  price: number | null;
  currency: string;
  city: string;
  locality: string;
  bedrooms: number;
  bathrooms: number | null;
  area: number;
  areaUnit: string;
  areaDescription: string | null;
  features: string[];
  label: string | null;
}

export type PropertyFormInput = PropertyInput & {
  status?: PropertyStatus;
}

export interface Inquiry {
  id: string;
  propertyId: string;
  fullName: string;
  email: string;
  phone: string | null;
  message: string;
  status: InquiryStatus;
  createdAt: string;
  property: {
    title: string;
    city: string;
    locality: string;
    ownerId: string | null;
  };
}

export interface Project {
  id: string;
  name: string;
  place: string;
  status: string;
  type: string;
  image: string;
  createdAt: string;
  updatedAt: string;
}

export type ProjectInput = Pick<Project, "name" | "place" | "status" | "type" | "image">;

export interface ContactMessage {
  id: string;
  fullName: string;
  email: string;
  interest: string;
  message: string;
  createdAt: string;
}

export type HeroPage =
  | "HOME"
  | "ABOUT"
  | "CONTACT"
  | "PROJECTS"
  | "PROPERTIES"
  | "SERVICES";

export interface HeroContent {
  id: string;
  page: HeroPage;
  position: number;
  eyebrow: string | null;
  searchTitle: string | null;
  title: string;
  description: string;
  imageUrl: string;
  card1Title: string | null;
  card1ImageUrl: string | null;
  card2Title: string | null;
  card2ImageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export type HeroContentInput = Omit<
  HeroContent,
  "id" | "createdAt" | "updatedAt" | "imageUrl"
> & { imageUrl?: string };

export type HeroContentUpdateInput = Partial<
  Omit<HeroContentInput, "page">
>;

interface ApiResponse<T> {
  success: true;
  data: T;
}

interface PageResponse<T> extends ApiResponse<T[]> {
  meta?: { nextCursor: string | null; hasMore: boolean };
}

async function getAllPages<T>(path: string, token: string): Promise<T[]> {
  const items: T[] = [];
  let cursor: string | undefined;
  let hasMore = true;

  while (hasMore) {
    const response = await api.get<PageResponse<T>>(path, {
      headers: { Authorization: `Bearer ${token}` },
      params: { limit: 50, ...(cursor ? { cursor } : {}) },
    });

    items.push(...response.data.data);
    cursor = response.data.meta?.nextCursor ?? undefined;
    hasMore = response.data.meta?.hasMore ?? false;
  }

  return items;
}

function createHeroContentFormData(
  input: HeroContentInput | HeroContentUpdateInput,
  image: File,
): FormData {
  const formData = new FormData();
  Object.entries(input).forEach(([key, value]) => {
    if (value !== undefined) formData.append(key, value === null ? "" : String(value));
  });
  formData.append("image", image);
  return formData;
}

export function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ error?: { message?: string } }>(error)) {
    return error.response?.data.error?.message ?? error.message ?? fallback;
  }

  return error instanceof Error ? error.message : fallback;
}

export const dashboardApi = {
  async login(email: string, password: string): Promise<Session> {
    const response = await api.post<ApiResponse<Session>>("/auth/login", {
      email,
      password,
    });
    return response.data.data;
  },

  async refresh(): Promise<Session> {
    const response = await api.post<ApiResponse<Session>>("/auth/refresh");
    return response.data.data;
  },

  async logout(): Promise<void> {
    await api.post("/auth/logout");
  },

  properties(token: string): Promise<ManagedProperty[]> {
    return getAllPages<ManagedProperty>("/properties/manage", token);
  },

  projects(token: string): Promise<Project[]> {
    return getAllPages<Project>("/projects", token);
  },

  async heroContent(token: string): Promise<HeroContent[]> {
    const response = await api.get<ApiResponse<HeroContent[]>>(
      "/hero-content/manage",
      { headers: { Authorization: `Bearer ${token}` } },
    );
    return response.data.data;
  },

  async createHeroContent(
    token: string,
    input: HeroContentInput,
    image?: File,
  ): Promise<HeroContent> {
    const response = await api.post<ApiResponse<HeroContent>>(
      "/hero-content",
      image ? createHeroContentFormData(input, image) : input,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          ...(image ? { "Content-Type": "multipart/form-data" } : {}),
        },
      },
    );
    return response.data.data;
  },

  async updateHeroContent(
    token: string,
    id: string,
    input: HeroContentUpdateInput,
    image?: File,
  ): Promise<HeroContent> {
    const response = await api.patch<ApiResponse<HeroContent>>(
      `/hero-content/${encodeURIComponent(id)}`,
      image ? createHeroContentFormData(input, image) : input,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          ...(image ? { "Content-Type": "multipart/form-data" } : {}),
        },
      },
    );
    return response.data.data;
  },

  async deleteHeroContent(token: string, id: string): Promise<void> {
    await api.delete(`/hero-content/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  async createProject(token: string, input: ProjectInput): Promise<Project> {
    const response = await api.post<ApiResponse<Project>>("/projects", input, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data.data;
  },

  async updateProject(
    token: string,
    id: string,
    input: ProjectInput,
  ): Promise<Project> {
    const response = await api.patch<ApiResponse<Project>>(
      `/projects/${encodeURIComponent(id)}`,
      input,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    return response.data.data;
  },

  async deleteProject(token: string, id: string): Promise<void> {
    await api.delete(`/projects/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  contactMessages(token: string): Promise<ContactMessage[]> {
    return getAllPages<ContactMessage>("/contact-messages", token);
  },

  inquiries(token: string): Promise<Inquiry[]> {
    return getAllPages<Inquiry>("/inquiries", token);
  },

  async agents(token: string): Promise<Agent[]> {
    const response = await api.get<ApiResponse<Agent[]>>("/agents", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data.data;
  },

  async createAgent(token: string, input: AgentInput): Promise<Agent> {
    const response = await api.post<ApiResponse<Agent>>("/agents", input, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data.data;
  },

  async updateAgent(
    token: string,
    id: string,
    input: Omit<AgentInput, "password">,
  ): Promise<Agent> {
    const response = await api.patch<ApiResponse<Agent>>(
      `/agents/${encodeURIComponent(id)}`,
      input,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    return response.data.data;
  },

  async deleteAgent(token: string, id: string): Promise<void> {
    await api.delete(`/agents/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  async createProperty(
    token: string,
    input: PropertyInput,
  ): Promise<ManagedProperty> {
    const response = await api.post<ApiResponse<ManagedProperty>>(
      "/properties",
      input,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    return response.data.data;
  },

  async updateProperty(
    token: string,
    id: string,
    input: Partial<PropertyInput> & { status?: PropertyStatus },
  ): Promise<ManagedProperty> {
    const response = await api.patch<ApiResponse<ManagedProperty>>(
      `/properties/${encodeURIComponent(id)}`,
      input,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    return response.data.data;
  },

  async uploadPropertyImages(
    token: string,
    id: string,
    files: File[],
  ): Promise<PropertyImage[]> {
    const formData = new FormData();
    files.forEach((file) => formData.append("images", file));
    const response = await api.post<ApiResponse<PropertyImage[]>>(
      `/properties/${encodeURIComponent(id)}/images`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      },
    );
    return response.data.data;
  },

  async deletePropertyImage(
    token: string,
    id: string,
    imageId: string,
  ): Promise<void> {
    await api.delete(
      `/properties/${encodeURIComponent(id)}/images/${encodeURIComponent(imageId)}`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
  },

  async deleteProperty(token: string, id: string): Promise<void> {
    await api.delete(`/properties/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  async updateInquiryStatus(
    token: string,
    id: string,
    status: InquiryStatus,
  ): Promise<void> {
    await api.patch(
      `/inquiries/${encodeURIComponent(id)}/status`,
      { status },
      { headers: { Authorization: `Bearer ${token}` } },
    );
  },
};
