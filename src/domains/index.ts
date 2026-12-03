export type SignalDomain = "street" | "cyber";

export interface NavItem {
  label: string;
  href: string;
  icon?: string;
}

export interface DomainField {
  name: string;
  label: string;
  type: "text" | "textarea" | "select" | "datetime" | "checkbox" | "file";
  required?: boolean;
  options?: string[];
  help?: string;
}

export interface DomainConfig {
  domain: SignalDomain;
  basePath: "/street" | "/cyber";
  productName: string;
  tagline: string;
  incidentNoun: string;
  refPrefix: "SS" | "CS";
  categories: { value: string; label: string }[];
  severityHelp: Record<"low" | "medium" | "high", string>;
  extraFields: DomainField[];
  nav: { reporter: NavItem[]; staff: NavItem[] };
  theme: "civic" | "security";
  safetyNotice?: string;
}

export { streetConfig } from "./street";
export { cyberConfig } from "./cyber";

import { streetConfig } from "./street";
import { cyberConfig } from "./cyber";

export function getDomainConfig(domain: SignalDomain): DomainConfig {
  return domain === "street" ? streetConfig : cyberConfig;
}
