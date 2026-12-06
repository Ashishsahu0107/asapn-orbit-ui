import {
  NotificationEmptyState,
  NotificationItem,
  type NotificationItemData,
} from "@asapn/react";
import { NotificationCenterPlayground } from "@/components/notification-center-playground";

const categorySamples: NotificationItemData[] = [
  {
    id: "c-1",
    type: "info",
    title: "System update",
    description: "New design tokens are available.",
    timestamp: new Date(),
    read: false,
  },
  {
    id: "c-2",
    type: "success",
    title: "Profile updated",
    description: "Your profile was updated successfully.",
    timestamp: new Date(),
    read: true,
  },
  {
    id: "c-3",
    type: "warning",
    title: "API limit approaching",
    description: "80% of monthly quota used.",
    timestamp: new Date(),
    read: false,
  },
  {
    id: "c-4",
    type: "error",
    title: "Webhook delivery failed",
    description: "Endpoint returned HTTP 502.",
    timestamp: new Date(),
    read: false,
    actionLabel: "Inspect",
  },
];

export default function NotificationCenterDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Notification Center</h1>
      <p className="docs-lead">
        Persistent, accessible notification center built with <code>.asapn-nc</code> and{" "}
        <code>@asapn/react</code>. Supports unread counts, read/unread and category filtering,
        date grouping, load-more pagination, controlled/uncontrolled state, and Escape/outside-click
        dismissal.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Click the notification bell to open the panel, filter by read status or category, mark
        items read/unread, delete, or add new notifications.
      </p>
      <div className="docs-showcase-wrap">
        <NotificationCenterPlayground />
      </div>

      <h2 id="categories">Notification Categories &amp; Empty State</h2>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <div className="asapn-surface asapn-overflow-hidden asapn-w-full">
          {categorySamples.map((item) => (
            <NotificationItem key={item.id} notification={item} />
          ))}
        </div>
        <div className="asapn-surface asapn-w-full">
          <NotificationEmptyState />
        </div>
      </div>

      <h2 id="usage">Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import { NotificationCenter, type NotificationItemData } from "@asapn/react";

const notifications: NotificationItemData[] = [
  {
    id: "1",
    type: "message",
    title: "New message received",
    description: "You have received a new message.",
    timestamp: new Date(),
    read: false,
  },
];

<NotificationCenter
  notifications={notifications}
  onMarkAsRead={(id) => console.log(id)}
  onMarkAllAsRead={() => console.log("All read")}
  onDelete={(id) => console.log(id)}
/>`}</code>
      </div>
    </article>
  );
}
