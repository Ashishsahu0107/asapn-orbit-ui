export type NavItem = {
  label: string;
  href: string;
};

export type NavGroup = {
  title: string;
  items: NavItem[];
};

export const sidebarGroups: NavGroup[] = [
  {
    title: "GETTING STARTED",
    items: [
      { label: "Introduction", href: "/docs" },
      { label: "Installation", href: "/docs/installation" },
    ],
  },
  {
    title: "FOUNDATIONS",
    items: [
      { label: "Customization", href: "/docs/customization" },
      { label: "Themes", href: "/docs/themes" },
    ],
  },
  {
    title: "FOUNDATION",
    items: [
      { label: "Colors", href: "/docs/foundation/colors#color" },
      { label: "Typography", href: "/docs/foundation/typography#typography" },
      { label: "Spacing", href: "/docs/foundation/spacing#spacing" },
      { label: "Spacing Examples", href: "/docs/foundation/spacing-examples#spacing-example" },
      { label: "Radius", href: "/docs/foundation/radius#radius" },
    ],
  },
  {
    title: "EFFECTS",
    items: [
      { label: "Shadows", href: "/docs/effects/shadows#shadows" },
      { label: "Blur", href: "/docs/effects/blur#blur" },
    ],
  },
  {
    title: "BORDERS",
    items: [
      { label: "Border Width", href: "/docs/borders/border-width#border-width" },
      { label: "Border Color", href: "/docs/borders/border-color#border-color" },
      { label: "Border Style", href: "/docs/borders/border-style#border-style" },
    ],
  },
  {
    title: "COMPONENTS",
    items: [
      { label: "Overview", href: "/docs/components" },
      { label: "Button", href: "/docs/components/button" },
      { label: "Input", href: "/docs/components/input" },
      { label: "Textarea", href: "/docs/components/textarea" },
      { label: "Select", href: "/docs/components/select" },
      { label: "Checkbox", href: "/docs/components/checkbox" },
      { label: "Radio", href: "/docs/components/radio" },
      { label: "Switch", href: "/docs/components/switch" },
      { label: "Badge", href: "/docs/components/badge" },
      { label: "Alert", href: "/docs/components/alert" },
      { label: "Avatar", href: "/docs/components/avatar" },
      { label: "Card", href: "/docs/components/card" },
      { label: "Modal", href: "/docs/components/modal" },
      { label: "Dropdown", href: "/docs/components/dropdown" },
      { label: "Tooltip", href: "/docs/components/tooltip" },
      { label: "Popover", href: "/docs/components/popover" },
      { label: "Tabs", href: "/docs/components/tabs" },
      { label: "Accordion", href: "/docs/components/accordion" },
      { label: "Breadcrumb", href: "/docs/components/breadcrumb" },
      { label: "Pagination", href: "/docs/components/pagination" },
      { label: "Progress", href: "/docs/components/progress" },
      { label: "Skeleton", href: "/docs/components/skeleton" },
      { label: "Spinner", href: "/docs/components/spinner" },
      { label: "Toast", href: "/docs/components/toast" },
      { label: "Notification Center", href: "/docs/components/notification-center" },
      { label: "Command Palette", href: "/docs/components/command-palette" },
      { label: "Date Picker", href: "/docs/components/date-picker" },
      { label: "Calendar", href: "/docs/components/calendar" },
      { label: "Time Picker", href: "/docs/components/time-picker" },
      { label: "Slider", href: "/docs/components/slider" },
      { label: "Toggle Group", href: "/docs/components/toggle-group" },
      { label: "Radio Card", href: "/docs/components/radio-card" },
      { label: "Choice Card", href: "/docs/components/choice-card" },
      { label: "File Upload", href: "/docs/components/file-upload" },
      { label: "Data Table", href: "/docs/components/data-table" },
    ],
  },
];
