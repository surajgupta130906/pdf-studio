import { TOOLS } from "./tools";

export interface NavItem {
  label: string;
  href: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { label: "All Tools", href: "/" },
  ...TOOLS.map((tool) => ({
    label: tool.shortTitle,
    href: tool.route,
  })),
];
