// Type for each sidebar item
export interface SidebarItem {
  label: string;
  icon: string; // lucide-react icon type
  url: string;
  relatedUrl: string[];
}

// Type for the state: array of SidebarItem
export type SidebarState = SidebarItem[];
