export interface NavItem {
  label: string;
  href: string;
  description: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Mission Control",
    href: "/mission-control",
    description: "Continuously monitoring organizational trust",
  },
  {
    label: "Policies",
    href: "/policies",
    description: "Teach SentinelAI your governance",
  },
  {
    label: "Risk Center",
    href: "/risk-center",
    description: "Investigate what needs attention",
  },
  {
    label: "AI Copilot",
    href: "/ai-copilot",
    description: "Your continuous compliance analyst",
  },
  {
    label: "Reports",
    href: "/reports",
    description: "Prepare audit-ready evidence",
  },
  {
    label: "Settings",
    href: "/settings",
    description: "Configure SentinelAI",
  },
];

export function getNavItemByHref(href: string): NavItem | undefined {
  return NAV_ITEMS.find((item) => item.href === href);
}
