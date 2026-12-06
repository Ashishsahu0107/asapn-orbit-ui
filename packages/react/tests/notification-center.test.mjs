import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  NotificationCenter,
  NotificationBell,
  NotificationItem,
  NotificationEmptyState,
  getUnreadNotificationCount,
  filterNotifications,
  formatNotificationTimestamp,
  groupNotificationsByDate,
} from "../dist/index.js";

const now = new Date("2026-12-06T12:00:00Z");

const sampleItems = [
  {
    id: "1",
    type: "message",
    title: "New message received",
    description: "You have received a new message.",
    timestamp: new Date("2026-12-06T11:45:00Z"),
    read: false,
    actionLabel: "Reply",
  },
  {
    id: "2",
    type: "success",
    title: "Profile updated",
    description: "Your profile was updated successfully.",
    timestamp: new Date("2026-12-05T15:00:00Z"),
    read: true,
  },
  {
    id: "3",
    type: "error",
    title: "Build failed",
    description: "Check CI logs.",
    timestamp: new Date("2026-12-01T10:00:00Z"),
    read: false,
  },
];

test("computes unread counts, filters, timestamps, and date groups accurately", () => {
  assert.equal(getUnreadNotificationCount(sampleItems), 2);
  assert.equal(filterNotifications(sampleItems, "all").length, 3);
  assert.equal(filterNotifications(sampleItems, "unread").length, 2);
  assert.equal(filterNotifications(sampleItems, "read").length, 1);
  assert.equal(filterNotifications(sampleItems, "all", "error").length, 1);

  const ts = formatNotificationTimestamp(new Date("2026-12-06T11:45:00Z"), now);
  assert.equal(ts.relative, "15m ago");
  assert.ok(ts.full.length > 0);

  const groups = groupNotificationsByDate(sampleItems, now);
  assert.deepEqual(
    groups.map((g) => g.label),
    ["Today", "Yesterday", "Earlier"],
  );
});

test("renders accessible NotificationBell and closed/open NotificationCenter panel", () => {
  const closedHtml = renderToStaticMarkup(
    React.createElement(NotificationCenter, {
      notifications: sampleItems,
      defaultOpen: false,
    }),
  );

  assert.match(closedHtml, /aria-label="Notifications, 2 unread"/);
  assert.match(closedHtml, /aria-expanded="false"/);
  assert.match(closedHtml, /aria-haspopup="dialog"/);
  assert.match(closedHtml, /2 unread notifications/);
  assert.doesNotMatch(closedHtml, /role="dialog"/);

  const openHtml = renderToStaticMarkup(
    React.createElement(NotificationCenter, {
      notifications: sampleItems,
      open: true,
      hasMore: true,
      onLoadMore: () => {},
      onViewAll: () => {},
      onMarkAsRead: () => {},
      onMarkAllAsRead: () => {},
      onDelete: () => {},
      onClearAll: () => {},
    }),
  );

  assert.match(openHtml, /role="dialog"/);
  assert.match(openHtml, /aria-label="Notification Center"/);
  assert.match(openHtml, /2 new/);
  assert.match(openHtml, /Mark all read/);
  assert.match(openHtml, /Clear all/);
  assert.match(openHtml, /New message received/);
  assert.match(openHtml, /Profile updated/);
  assert.match(openHtml, /Build failed/);
  assert.match(openHtml, /Load more/);
  assert.match(openHtml, /View all/);
});

test("renders empty, loading, error states, avatars, and individual NotificationItem", () => {
  const emptyHtml = renderToStaticMarkup(
    React.createElement(NotificationCenter, {
      notifications: [],
      open: true,
    }),
  );
  assert.match(emptyHtml, /You&#x27;re all caught up/);

  const loadingHtml = renderToStaticMarkup(
    React.createElement(NotificationCenter, {
      notifications: [],
      open: true,
      loading: true,
    }),
  );
  assert.match(loadingHtml, /Loading notifications\.\.\./);

  const errorHtml = renderToStaticMarkup(
    React.createElement(NotificationCenter, {
      notifications: [],
      open: true,
      error: "Failed to fetch",
    }),
  );
  assert.match(errorHtml, /role="alert"/);
  assert.match(errorHtml, /Failed to fetch/);

  const bellHtml = renderToStaticMarkup(
    React.createElement(NotificationBell, { unreadCount: 120 }),
  );
  assert.match(bellHtml, />99\+</);

  const itemHtml = renderToStaticMarkup(
    React.createElement(NotificationItem, {
      notification: {
        ...sampleItems[0],
        avatar: "https://example.com/a.png",
        image: "https://example.com/thumb.png",
      },
      onMarkAsRead: () => {},
      onDelete: () => {},
    }),
  );
  assert.match(itemHtml, /class="asapn-nc-item-avatar"/);
  assert.match(itemHtml, /class="asapn-nc-item-thumb"/);
  assert.match(itemHtml, /asapn-nc-unread-dot/);

  const emptyStandalone = renderToStaticMarkup(
    React.createElement(NotificationEmptyState, { title: "Nothing here" }),
  );
  assert.match(emptyStandalone, /Nothing here/);
});
