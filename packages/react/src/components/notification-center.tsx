"use client";

import * as React from "react";

export type NotificationType =
  | "info"
  | "success"
  | "warning"
  | "error"
  | "message"
  | "mention"
  | "update"
  | "system"
  | "custom";

export type NotificationFilterStatus = "all" | "unread" | "read";

export type NotificationCenterSize = "sm" | "md" | "lg";

export type NotificationCenterPosition =
  | "bottom-end"
  | "bottom-start"
  | "top-end"
  | "top-start";

export interface NotificationItemData {
  id: string;
  type: NotificationType;
  title: string;
  description?: string;
  timestamp: Date | string;
  read: boolean;
  avatar?: string;
  image?: string;
  actionLabel?: string;
  actionUrl?: string;
  metadata?: Record<string, unknown>;
}

export interface NotificationDateGroup {
  label: string;
  items: NotificationItemData[];
}

export function getUnreadNotificationCount(items: NotificationItemData[]): number {
  return items.reduce((count, item) => (item.read ? count : count + 1), 0);
}

export function filterNotifications(
  items: NotificationItemData[],
  status: NotificationFilterStatus = "all",
  category: NotificationType | "all" = "all",
): NotificationItemData[] {
  return items.filter((item) => {
    if (status === "unread" && item.read) return false;
    if (status === "read" && !item.read) return false;
    if (category !== "all" && item.type !== category) return false;
    return true;
  });
}

function toValidDate(ts: Date | string): Date {
  const date = ts instanceof Date ? ts : new Date(ts);
  return Number.isNaN(date.getTime()) ? new Date(0) : date;
}

export function formatNotificationTimestamp(
  timestamp: Date | string,
  now: Date = new Date(),
): { relative: string; full: string } {
  const date = toValidDate(timestamp);
  const diffMs = Math.max(0, now.getTime() - date.getTime());
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  let relative = "Just now";
  if (diffMins >= 1 && diffMins < 60) {
    relative = `${diffMins}m ago`;
  } else if (diffHours >= 1 && diffHours < 24) {
    relative = `${diffHours}h ago`;
  } else if (diffDays >= 1 && diffDays < 7) {
    relative = `${diffDays}d ago`;
  } else if (diffDays >= 7) {
    relative = date.toLocaleDateString();
  }

  return {
    relative,
    full: date.toLocaleString(),
  };
}

export function groupNotificationsByDate(
  items: NotificationItemData[],
  now: Date = new Date(),
): NotificationDateGroup[] {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 86400000;

  const today: NotificationItemData[] = [];
  const yesterday: NotificationItemData[] = [];
  const earlier: NotificationItemData[] = [];

  for (const item of items) {
    const t = toValidDate(item.timestamp).getTime();
    if (t >= startOfToday) {
      today.push(item);
    } else if (t >= startOfYesterday) {
      yesterday.push(item);
    } else {
      earlier.push(item);
    }
  }

  const groups: NotificationDateGroup[] = [];
  if (today.length > 0) groups.push({ label: "Today", items: today });
  if (yesterday.length > 0) groups.push({ label: "Yesterday", items: yesterday });
  if (earlier.length > 0) groups.push({ label: "Earlier", items: earlier });
  return groups;
}

export interface UseNotificationsOptions {
  notifications?: NotificationItemData[];
  defaultNotifications?: NotificationItemData[];
  initialFilter?: NotificationFilterStatus;
  initialCategory?: NotificationType | "all";
  onMarkAsRead?: (id: string) => void;
  onMarkAsUnread?: (id: string) => void;
  onMarkAllAsRead?: () => void;
  onDelete?: (id: string) => void;
  onClearAll?: () => void;
}

export function useNotifications({
  notifications,
  defaultNotifications = [],
  initialFilter = "all",
  initialCategory = "all",
  onMarkAsRead,
  onMarkAsUnread,
  onMarkAllAsRead,
  onDelete,
  onClearAll,
}: UseNotificationsOptions = {}) {
  const isControlled = notifications !== undefined;
  const [internal, setInternal] = React.useState<NotificationItemData[]>(defaultNotifications);
  const [filter, setFilter] = React.useState<NotificationFilterStatus>(initialFilter);
  const [category, setCategory] = React.useState<NotificationType | "all">(initialCategory);

  const items = isControlled ? notifications : internal;
  const unreadCount = React.useMemo(() => getUnreadNotificationCount(items), [items]);
  const filtered = React.useMemo(
    () => filterNotifications(items, filter, category),
    [items, filter, category],
  );
  const groups = React.useMemo(() => groupNotificationsByDate(filtered), [filtered]);

  const markAsRead = React.useCallback(
    (id: string) => {
      if (!isControlled) {
        setInternal((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
      }
      onMarkAsRead?.(id);
    },
    [isControlled, onMarkAsRead],
  );

  const markAsUnread = React.useCallback(
    (id: string) => {
      if (!isControlled) {
        setInternal((prev) => prev.map((n) => (n.id === id ? { ...n, read: false } : n)));
      }
      onMarkAsUnread?.(id);
    },
    [isControlled, onMarkAsUnread],
  );

  const markAllAsRead = React.useCallback(() => {
    if (!isControlled) {
      setInternal((prev) => prev.map((n) => ({ ...n, read: true })));
    }
    onMarkAllAsRead?.();
  }, [isControlled, onMarkAllAsRead]);

  const remove = React.useCallback(
    (id: string) => {
      if (!isControlled) {
        setInternal((prev) => prev.filter((n) => n.id !== id));
      }
      onDelete?.(id);
    },
    [isControlled, onDelete],
  );

  const clearAll = React.useCallback(() => {
    if (!isControlled) {
      setInternal([]);
    }
    onClearAll?.();
  }, [isControlled, onClearAll]);

  return {
    notifications: items,
    filteredNotifications: filtered,
    groupedNotifications: groups,
    unreadCount,
    filter,
    setFilter,
    category,
    setCategory,
    markAsRead,
    markAsUnread,
    markAllAsRead,
    deleteNotification: remove,
    clearAll,
  };
}

function BellSvg() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

function NotificationTypeIcon({ type }: { type: NotificationType }) {
  if (type === "success") {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    );
  }
  if (type === "warning") {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
      </svg>
    );
  }
  if (type === "error") {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="m15 9-6 6" />
        <path d="m9 9 6 6" />
      </svg>
    );
  }
  if (type === "message" || type === "mention") {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    );
  }
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}

export interface NotificationBellProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  unreadCount?: number;
  open?: boolean;
  panelId?: string;
}

export const NotificationBell = React.forwardRef<HTMLButtonElement, NotificationBellProps>(
  function NotificationBell(
    { unreadCount = 0, open, panelId, className, children, "aria-label": ariaLabelProp, ...rest },
    ref,
  ) {
    const label =
      unreadCount > 0
        ? `Notifications, ${unreadCount} unread`
        : "Notifications, no unread items";

    return (
      <button
        ref={ref}
        type="button"
        aria-label={ariaLabelProp ?? label}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={open ? panelId : undefined}
        className={["asapn-nc-bell", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children ?? <BellSvg />}
        {unreadCount > 0 ? (
          <span className="asapn-nc-badge" aria-hidden="true">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        ) : null}
      </button>
    );
  },
);

export interface NotificationPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  position?: NotificationCenterPosition;
  width?: number | string;
}

export const NotificationPanel = React.forwardRef<HTMLDivElement, NotificationPanelProps>(
  function NotificationPanel({ position = "bottom-end", width, className, style, children, ...rest }, ref) {
    const customStyle =
      width !== undefined
        ? ({ "--_nc-width": typeof width === "number" ? `${width}px` : width, ...style } as React.CSSProperties)
        : style;

    return (
      <div
        ref={ref}
        role="dialog"
        aria-label={rest["aria-label"] ?? "Notification Center"}
        className={["asapn-nc-panel", `asapn-nc-pos-${position}`, className ?? ""]
          .filter(Boolean)
          .join(" ")}
        style={customStyle}
        {...rest}
      >
        {children}
      </div>
    );
  },
);

export interface NotificationHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title?: React.ReactNode;
  unreadCount?: number;
  onMarkAllAsRead?: () => void;
  onClearAll?: () => void;
  hasItems?: boolean;
}

export const NotificationHeader = React.forwardRef<HTMLDivElement, NotificationHeaderProps>(
  function NotificationHeader(
    {
      title = "Notifications",
      unreadCount = 0,
      onMarkAllAsRead,
      onClearAll,
      hasItems = false,
      className,
      children,
      ...rest
    },
    ref,
  ) {
    const [confirmClear, setConfirmClear] = React.useState(false);

    return (
      <div
        ref={ref}
        className={["asapn-nc-header", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children ?? (
          <>
            <div className="asapn-nc-title-row">
              <h2 className="asapn-nc-title">{title}</h2>
              {unreadCount > 0 ? (
                <span className="asapn-nc-unread-pill">{unreadCount} new</span>
              ) : null}
            </div>
            <div className="asapn-nc-header-actions">
              {onMarkAllAsRead ? (
                <button
                  type="button"
                  className="asapn-nc-text-btn"
                  disabled={unreadCount === 0}
                  onClick={onMarkAllAsRead}
                >
                  Mark all read
                </button>
              ) : null}
              {onClearAll && hasItems ? (
                confirmClear ? (
                  <button
                    type="button"
                    className="asapn-nc-text-btn asapn-nc-text-btn-danger"
                    onClick={() => {
                      setConfirmClear(false);
                      onClearAll();
                    }}
                  >
                    Confirm clear
                  </button>
                ) : (
                  <button
                    type="button"
                    className="asapn-nc-text-btn"
                    onClick={() => setConfirmClear(true)}
                  >
                    Clear all
                  </button>
                )
              ) : null}
            </div>
          </>
        )}
      </div>
    );
  },
);

export interface NotificationFilterProps extends React.HTMLAttributes<HTMLDivElement> {
  filter: NotificationFilterStatus;
  onFilterChange: (next: NotificationFilterStatus) => void;
  category?: NotificationType | "all";
  onCategoryChange?: (next: NotificationType | "all") => void;
}

export const NotificationFilter = React.forwardRef<HTMLDivElement, NotificationFilterProps>(
  function NotificationFilter(
    { filter, onFilterChange, category = "all", onCategoryChange, className, ...rest },
    ref,
  ) {
    const tabs: Array<{ value: NotificationFilterStatus; label: string }> = [
      { value: "all", label: "All" },
      { value: "unread", label: "Unread" },
      { value: "read", label: "Read" },
    ];

    return (
      <div
        ref={ref}
        className={["asapn-nc-filters", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        <div className="asapn-nc-filter-tabs" role="group" aria-label="Filter by read status">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              aria-pressed={filter === tab.value}
              className={["asapn-nc-filter-btn", filter === tab.value ? "active" : ""]
                .filter(Boolean)
                .join(" ")}
              onClick={() => onFilterChange(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {onCategoryChange ? (
          <select
            aria-label="Filter by category"
            className="asapn-nc-category-select"
            value={category}
            onChange={(event) => onCategoryChange(event.target.value as NotificationType | "all")}
          >
            <option value="all">All types</option>
            <option value="info">Info</option>
            <option value="success">Success</option>
            <option value="warning">Warning</option>
            <option value="error">Error</option>
            <option value="message">Messages</option>
            <option value="mention">Mentions</option>
            <option value="update">Updates</option>
            <option value="system">System</option>
          </select>
        ) : null}
      </div>
    );
  },
);

export interface NotificationListProps extends React.HTMLAttributes<HTMLDivElement> {
  maxHeight?: number | string;
}

export const NotificationList = React.forwardRef<HTMLDivElement, NotificationListProps>(
  function NotificationList({ maxHeight, className, style, children, ...rest }, ref) {
    const customStyle =
      maxHeight !== undefined
        ? ({
            "--_nc-max-h": typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight,
            ...style,
          } as React.CSSProperties)
        : style;

    return (
      <div
        ref={ref}
        className={["asapn-nc-list", className ?? ""].filter(Boolean).join(" ")}
        style={customStyle}
        {...rest}
      >
        {children}
      </div>
    );
  },
);

export interface NotificationGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
}

export const NotificationGroup = React.forwardRef<HTMLDivElement, NotificationGroupProps>(
  function NotificationGroup({ label, className, children, ...rest }, ref) {
    return (
      <div ref={ref} className={className} {...rest}>
        <div className="asapn-nc-group-label">{label}</div>
        {children}
      </div>
    );
  },
);

export interface NotificationItemProps extends React.HTMLAttributes<HTMLDivElement> {
  notification: NotificationItemData;
  onMarkAsRead?: (id: string) => void;
  onMarkAsUnread?: (id: string) => void;
  onDelete?: (id: string) => void;
  onNotificationClick?: (notification: NotificationItemData) => void;
}

export const NotificationItem = React.forwardRef<HTMLDivElement, NotificationItemProps>(
  function NotificationItem(
    {
      notification,
      onMarkAsRead,
      onMarkAsUnread,
      onDelete,
      onNotificationClick,
      className,
      ...rest
    },
    ref,
  ) {
    const { relative, full } = formatNotificationTimestamp(notification.timestamp);

    return (
      <div
        ref={ref}
        className={[
          "asapn-nc-item",
          `asapn-nc-type-${notification.type}`,
          !notification.read ? "asapn-nc-item-unread" : "",
          className ?? "",
        ]
          .filter(Boolean)
          .join(" ")}
        onClick={() => onNotificationClick?.(notification)}
        {...rest}
      >
        {notification.avatar ? (
          <img
            src={notification.avatar}
            alt=""
            className="asapn-nc-item-avatar"
          />
        ) : (
          <span className="asapn-nc-item-icon">
            <NotificationTypeIcon type={notification.type} />
          </span>
        )}

        <div className="asapn-nc-item-content">
          <div className="asapn-nc-item-top">
            <span className="asapn-nc-item-title">{notification.title}</span>
            <time className="asapn-nc-item-time" dateTime={toValidDate(notification.timestamp).toISOString()} title={full}>
              {relative}
            </time>
          </div>

          {notification.description ? (
            <p className="asapn-nc-item-desc">{notification.description}</p>
          ) : null}

          {notification.image ? (
            <img src={notification.image} alt="" className="asapn-nc-item-thumb" />
          ) : null}

          <div className="asapn-nc-item-footer">
            <div>
              {notification.actionLabel ? (
                notification.actionUrl ? (
                  <a
                    href={notification.actionUrl}
                    className="asapn-nc-text-btn"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {notification.actionLabel}
                  </a>
                ) : (
                  <button
                    type="button"
                    className="asapn-nc-text-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNotificationClick?.(notification);
                    }}
                  >
                    {notification.actionLabel}
                  </button>
                )
              ) : null}
            </div>

            <div className="asapn-nc-item-controls">
              {!notification.read && onMarkAsRead ? (
                <button
                  type="button"
                  className="asapn-nc-text-btn"
                  aria-label={`Mark "${notification.title}" as read`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onMarkAsRead(notification.id);
                  }}
                >
                  Mark read
                </button>
              ) : null}
              {notification.read && onMarkAsUnread ? (
                <button
                  type="button"
                  className="asapn-nc-text-btn"
                  aria-label={`Mark "${notification.title}" as unread`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onMarkAsUnread(notification.id);
                  }}
                >
                  Unread
                </button>
              ) : null}
              {onDelete ? (
                <button
                  type="button"
                  className="asapn-nc-text-btn asapn-nc-text-btn-danger"
                  aria-label={`Delete "${notification.title}"`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(notification.id);
                  }}
                >
                  Delete
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {!notification.read ? <span className="asapn-nc-unread-dot" aria-hidden="true" /> : null}
      </div>
    );
  },
);

export interface NotificationEmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title?: React.ReactNode;
  description?: React.ReactNode;
}

export const NotificationEmptyState = React.forwardRef<HTMLDivElement, NotificationEmptyStateProps>(
  function NotificationEmptyState(
    {
      title = "You're all caught up",
      description = "No notifications match your current filter.",
      className,
      children,
      ...rest
    },
    ref,
  ) {
    return (
      <div
        ref={ref}
        className={["asapn-nc-state", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children ?? (
          <>
            <BellSvg />
            <div className="asapn-nc-state-title">{title}</div>
            <div className="asapn-nc-item-desc">{description}</div>
          </>
        )}
      </div>
    );
  },
);

export interface NotificationFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  hasMore?: boolean;
  loading?: boolean;
  onLoadMore?: () => void;
  onViewAll?: () => void;
}

export const NotificationFooter = React.forwardRef<HTMLDivElement, NotificationFooterProps>(
  function NotificationFooter(
    { hasMore = false, loading = false, onLoadMore, onViewAll, className, children, ...rest },
    ref,
  ) {
    if (!children && !hasMore && !onViewAll) return null;

    return (
      <div
        ref={ref}
        className={["asapn-nc-footer", className ?? ""].filter(Boolean).join(" ")}
        {...rest}
      >
        {children ?? (
          <>
            {hasMore && onLoadMore ? (
              <button
                type="button"
                className="asapn-nc-text-btn"
                disabled={loading}
                onClick={onLoadMore}
              >
                {loading ? "Loading..." : "Load more"}
              </button>
            ) : (
              <span />
            )}
            {onViewAll ? (
              <button type="button" className="asapn-nc-text-btn" onClick={onViewAll}>
                View all
              </button>
            ) : null}
          </>
        )}
      </div>
    );
  },
);

export interface NotificationCenterProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Controlled notification list. */
  notifications?: NotificationItemData[];
  /** Initial uncontrolled notification list. */
  defaultNotifications?: NotificationItemData[];
  /** Unread count override (computed from notifications when omitted). */
  unreadCount?: number;
  /** Controlled open state. */
  open?: boolean;
  /** Initial uncontrolled open state. */
  defaultOpen?: boolean;
  /** Callback fired when panel open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Marks a notification as read. */
  onMarkAsRead?: (id: string) => void;
  /** Marks a notification as unread. */
  onMarkAsUnread?: (id: string) => void;
  /** Marks all notifications as read. */
  onMarkAllAsRead?: () => void;
  /** Deletes a notification. */
  onDelete?: (id: string) => void;
  /** Clears all notifications. */
  onClearAll?: () => void;
  /** Fired when a notification row or action button is clicked. */
  onNotificationClick?: (notification: NotificationItemData) => void;
  /** Load-more handler for paginated notifications. */
  onLoadMore?: () => void;
  /** Indicates more notifications can be loaded. */
  hasMore?: boolean;
  /** View-all footer action callback. */
  onViewAll?: () => void;
  /** Controlled status filter. */
  filter?: NotificationFilterStatus;
  /** Callback fired when status filter changes. */
  onFilterChange?: (filter: NotificationFilterStatus) => void;
  /** Groups notifications by date (Today, Yesterday, Earlier). */
  groupByDate?: boolean;
  /** Popover panel placement. */
  position?: NotificationCenterPosition;
  /** Size preset. */
  size?: NotificationCenterSize;
  /** Compact layout mode. */
  compact?: boolean;
  /** Maximum scrollable list height. */
  maxHeight?: number | string;
  /** Panel width override. */
  width?: number | string;
  /** Shows loading state inside the panel. */
  loading?: boolean;
  /** Shows error message inside the panel. */
  error?: React.ReactNode;
  /** Disables the notification bell. */
  disabled?: boolean;
  /** Accessible label for the bell trigger. */
  bellAriaLabel?: string;
}

export const NotificationCenter = React.forwardRef<HTMLDivElement, NotificationCenterProps>(
  function NotificationCenter(
    {
      notifications,
      defaultNotifications = [],
      unreadCount: unreadCountProp,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      onMarkAsRead,
      onMarkAsUnread,
      onMarkAllAsRead,
      onDelete,
      onClearAll,
      onNotificationClick,
      onLoadMore,
      hasMore = false,
      onViewAll,
      filter: filterProp,
      onFilterChange,
      groupByDate = true,
      position = "bottom-end",
      size = "md",
      compact = false,
      maxHeight = 380,
      width,
      loading = false,
      error,
      disabled = false,
      bellAriaLabel,
      className,
      children,
      ...rest
    },
    ref,
  ) {
    const isOpenControlled = openProp !== undefined;
    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
    const open = isOpenControlled ? openProp : uncontrolledOpen;

    const rootRef = React.useRef<HTMLDivElement>(null);
    const bellRef = React.useRef<HTMLButtonElement>(null);
    const panelId = React.useId();

    const state = useNotifications({
      notifications,
      defaultNotifications,
      onMarkAsRead,
      onMarkAsUnread,
      onMarkAllAsRead,
      onDelete,
      onClearAll,
    });

    const activeFilter = filterProp ?? state.filter;
    const handleFilterChange = (next: NotificationFilterStatus) => {
      if (filterProp === undefined) state.setFilter(next);
      onFilterChange?.(next);
    };

    const effectiveUnreadCount = unreadCountProp ?? state.unreadCount;
    const visibleItems = React.useMemo(
      () => filterNotifications(state.notifications, activeFilter, state.category),
      [state.notifications, activeFilter, state.category],
    );
    const grouped = React.useMemo(
      () => (groupByDate ? groupNotificationsByDate(visibleItems) : []),
      [groupByDate, visibleItems],
    );

    const setOpen = React.useCallback(
      (next: boolean) => {
        if (disabled && next) return;
        if (!isOpenControlled) setUncontrolledOpen(next);
        onOpenChange?.(next);
      },
      [disabled, isOpenControlled, onOpenChange],
    );

    React.useEffect(() => {
      if (!open) return;

      const handleOutside = (event: MouseEvent) => {
        if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
          setOpen(false);
        }
      };

      const handleEscape = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          setOpen(false);
          bellRef.current?.focus();
        }
      };

      document.addEventListener("mousedown", handleOutside);
      document.addEventListener("keydown", handleEscape);
      return () => {
        document.removeEventListener("mousedown", handleOutside);
        document.removeEventListener("keydown", handleEscape);
      };
    }, [open, setOpen]);

    return (
      <div
        ref={(node) => {
          rootRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        className={[
          "asapn-nc",
          `asapn-nc-${size}`,
          compact ? "asapn-nc-compact" : "",
          className ?? "",
        ]
          .filter(Boolean)
          .join(" ")}
        {...rest}
      >
        <span className="asapn-nc-sr-only" aria-live="polite">
          {effectiveUnreadCount} unread notifications
        </span>

        {children ?? (
          <>
            <NotificationBell
              ref={bellRef}
              unreadCount={effectiveUnreadCount}
              open={open}
              panelId={panelId}
              disabled={disabled}
              aria-label={bellAriaLabel}
              onClick={() => setOpen(!open)}
            />

            {open ? (
              <NotificationPanel id={panelId} position={position} width={width}>
                <NotificationHeader
                  unreadCount={effectiveUnreadCount}
                  hasItems={state.notifications.length > 0}
                  onMarkAllAsRead={state.markAllAsRead}
                  onClearAll={state.clearAll}
                />

                <NotificationFilter
                  filter={activeFilter}
                  onFilterChange={handleFilterChange}
                  category={state.category}
                  onCategoryChange={state.setCategory}
                />

                <NotificationList maxHeight={maxHeight}>
                  {loading && visibleItems.length === 0 ? (
                    <div className="asapn-nc-state" aria-busy="true">
                      <span className="asapn-spinner asapn-spinner-circular asapn-spinner-md asapn-spinner-primary">
                        <span className="asapn-spinner-graphic" aria-hidden="true" />
                      </span>
                      <div className="asapn-nc-item-desc">Loading notifications...</div>
                    </div>
                  ) : error ? (
                    <div className="asapn-nc-state" role="alert">
                      <div className="asapn-nc-state-title">Unable to load notifications</div>
                      <div className="asapn-nc-item-desc">{error}</div>
                    </div>
                  ) : visibleItems.length === 0 ? (
                    <NotificationEmptyState />
                  ) : groupByDate ? (
                    grouped.map((group) => (
                      <NotificationGroup key={group.label} label={group.label}>
                        {group.items.map((item) => (
                          <NotificationItem
                            key={item.id}
                            notification={item}
                            onMarkAsRead={state.markAsRead}
                            onMarkAsUnread={state.markAsUnread}
                            onDelete={state.deleteNotification}
                            onNotificationClick={onNotificationClick}
                          />
                        ))}
                      </NotificationGroup>
                    ))
                  ) : (
                    visibleItems.map((item) => (
                      <NotificationItem
                        key={item.id}
                        notification={item}
                        onMarkAsRead={state.markAsRead}
                        onMarkAsUnread={state.markAsUnread}
                        onDelete={state.deleteNotification}
                        onNotificationClick={onNotificationClick}
                      />
                    ))
                  )}
                </NotificationList>

                <NotificationFooter
                  hasMore={hasMore}
                  loading={loading}
                  onLoadMore={onLoadMore}
                  onViewAll={onViewAll}
                />
              </NotificationPanel>
            ) : null}
          </>
        )}
      </div>
    );
  },
);
