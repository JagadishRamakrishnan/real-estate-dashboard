import {
  Building2,
  FileImage,
  LayoutDashboard,
  Mail,
  MessageSquareText,
  PanelsTopLeft,
  Users,
  type LucideIcon,
} from "lucide-react";

export type Section =
  | "overview"
  | "agents"
  | "properties"
  | "projects"
  | "heroContent"
  | "inquiries"
  | "contactMessages";

export interface NavigationItem {
  id: Section;
  label: string;
  icon: LucideIcon;
}

export const adminNavigation: NavigationItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "agents", label: "Agents", icon: Users },
  { id: "properties", label: "Properties", icon: Building2 },
  { id: "projects", label: "Projects", icon: FileImage },
  { id: "heroContent", label: "Hero sections", icon: PanelsTopLeft },
  { id: "inquiries", label: "Inquiries", icon: Mail },
  { id: "contactMessages", label: "Contact messages", icon: MessageSquareText },
];

export const agentNavigation: NavigationItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "properties", label: "My properties", icon: Building2 },
  { id: "inquiries", label: "Inquiries", icon: Mail },
];
