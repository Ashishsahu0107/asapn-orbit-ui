"use client";

import * as React from "react";

export type CardVariant = "default" | "bordered" | "elevated" | "outlined" | "interactive";

export type CardSize = "sm" | "md" | "lg" | "xl";

export type CardOrientation = "vertical" | "horizontal";

export type CardPadding = "none" | "sm" | "md" | "lg";

export type CardRadius = "sm" | "md" | "lg" | "xl";

export type CardImagePosition = "top" | "bottom" | "background";

export interface CardHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Card title rendered inside the header. */
  title?: React.ReactNode;
  /** Optional description rendered below the title. */
  description?: React.ReactNode;
  /** Optional leading icon rendered next to the title. */
  icon?: React.ReactNode;
  /** Optional trailing slot (e.g. badge or metadata; avoid nesting buttons inside clickable cards). */
  action?: React.ReactNode;
}

export interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {}

export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

export interface CardProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Visual variant of the card. */
  variant?: CardVariant;
  /** Size preset controlling default spacing and radius. */
  size?: CardSize;
  /** Layout orientation of media and content. */
  orientation?: CardOrientation;
  /** Optional padding override. */
  padding?: CardPadding;
  /** Optional border radius override. */
  radius?: CardRadius;
  /** Enables keyboard-accessible clickable card behavior. */
  clickable?: boolean;
  /** Optional media image URL. */
  imageSrc?: string;
  /** Alt text for the media image. */
  imageAlt?: string;
  /** Placement of the media image. */
  imagePosition?: CardImagePosition;
  /** Shorthand title (renders CardHeader automatically if provided). */
  title?: React.ReactNode;
  /** Shorthand description (renders inside CardHeader if provided). */
  description?: React.ReactNode;
  /** Shorthand icon (renders inside CardHeader if provided). */
  icon?: React.ReactNode;
  /** Custom header element overriding shorthand header props. */
  header?: React.ReactNode;
  /** Optional footer element rendered at the bottom of the card. */
  footer?: React.ReactNode;
}

export interface CardClassOptions {
  variant?: CardVariant;
  size?: CardSize;
  orientation?: CardOrientation;
  padding?: CardPadding;
  radius?: CardRadius;
  clickable?: boolean;
  className?: string;
}

export function getCardClassName({
  variant = "default",
  size = "md",
  orientation = "vertical",
  padding,
  radius,
  clickable = false,
  className,
}: CardClassOptions = {}): string {
  const classes = [
    "asapn-card",
    `asapn-card-${variant}`,
    `asapn-card-${size}`,
    `asapn-card-${orientation}`,
  ];

  if (clickable && variant !== "interactive") {
    classes.push("asapn-card-interactive");
  }
  if (padding) classes.push(`asapn-card-p-${padding}`);
  if (radius) classes.push(`asapn-card-radius-${radius}`);
  if (className) classes.push(className);

  return classes.join(" ");
}

export function CardHeader({
  title,
  description,
  icon,
  action,
  className,
  children,
  ...props
}: CardHeaderProps) {
  return (
    <div
      className={className ? `asapn-card-header ${className}` : "asapn-card-header"}
      {...props}
    >
      {children ?? (
        <>
          <div className="asapn-card-header-main">
            {icon && (
              <span className="asapn-card-icon" aria-hidden="true">
                {icon}
              </span>
            )}
            <div>
              {title && <h3 className="asapn-card-title">{title}</h3>}
              {description && <p className="asapn-card-description">{description}</p>}
            </div>
          </div>
          {action && <div>{action}</div>}
        </>
      )}
    </div>
  );
}

export function CardContent({ className, children, ...props }: CardContentProps) {
  return (
    <div
      className={className ? `asapn-card-content ${className}` : "asapn-card-content"}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardFooter({ className, children, ...props }: CardFooterProps) {
  return (
    <div
      className={className ? `asapn-card-footer ${className}` : "asapn-card-footer"}
      {...props}
    >
      {children}
    </div>
  );
}

export function Card({
  variant = "default",
  size = "md",
  orientation = "vertical",
  padding,
  radius,
  clickable = false,
  imageSrc,
  imageAlt = "",
  imagePosition = "top",
  title,
  description,
  icon,
  header,
  footer,
  onClick,
  onKeyDown,
  className,
  children,
  ...props
}: CardProps) {
  const isInteractive = clickable || variant === "interactive" || Boolean(onClick);
  const classes = getCardClassName({
    variant,
    size,
    orientation,
    padding,
    radius,
    clickable: isInteractive,
    className,
  });

  const resolvedHeader =
    header ??
    (title || description || icon ? (
      <CardHeader title={title} description={description} icon={icon} />
    ) : null);

  const hasBackgroundImage = Boolean(imageSrc) && imagePosition === "background";
  const topImage =
    imageSrc && imagePosition === "top" ? (
      <img src={imageSrc} alt={imageAlt} className="asapn-card-media" />
    ) : null;
  const bottomImage =
    imageSrc && imagePosition === "bottom" ? (
      <img src={imageSrc} alt={imageAlt} className="asapn-card-media" />
    ) : null;

  const innerBody = (
    <div className={orientation === "horizontal" ? "asapn-card-body-wrap" : undefined}>
      {resolvedHeader}
      {children}
      {footer}
    </div>
  );

  const cardContents = (
    <>
      {hasBackgroundImage && (
        <img src={imageSrc} alt={imageAlt} className="asapn-card-bg-img" aria-hidden={!imageAlt || undefined} />
      )}
      {hasBackgroundImage ? (
        <div className="asapn-card-bg-content">{innerBody}</div>
      ) : (
        <>
          {topImage}
          {innerBody}
          {bottomImage}
        </>
      )}
    </>
  );

  if (isInteractive) {
    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onClick?.(event as unknown as React.MouseEvent<HTMLElement>);
      }
      onKeyDown?.(event as React.KeyboardEvent<HTMLElement>);
    };

    return (
      <div
        role="button"
        tabIndex={0}
        className={classes}
        data-variant={variant}
        data-size={size}
        data-orientation={orientation}
        onClick={onClick as React.MouseEventHandler<HTMLDivElement>}
        onKeyDown={handleKeyDown}
        {...(props as React.HTMLAttributes<HTMLDivElement>)}
      >
        {cardContents}
      </div>
    );
  }

  return (
    <article
      className={classes}
      data-variant={variant}
      data-size={size}
      data-orientation={orientation}
      {...props}
    >
      {cardContents}
    </article>
  );
}
