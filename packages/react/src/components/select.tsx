"use client";

import * as React from "react";

export type SelectSize = "xs" | "sm" | "md" | "lg" | "xl";

export type SelectState = "default" | "error" | "success" | "warning";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export interface SelectGroup {
  label: string;
  options: SelectOption[];
}

export type SelectOptionsInput = Array<SelectOption | SelectGroup>;

export interface SelectProps {
  /** Unique id for the combobox trigger. */
  id?: string;
  /** Form field name (renders hidden input(s) when provided). */
  name?: string;
  /** Flat or grouped list of selectable options. */
  options: SelectOptionsInput;
  /** Controlled value (string for single-select, string[] for multi-select). */
  value?: string | string[];
  /** Initial uncontrolled value. */
  defaultValue?: string | string[];
  /** Callback fired when selection changes. */
  onChange?: (value: string | string[]) => void;
  /** Enables multi-select mode with removable tags. */
  multiple?: boolean;
  /** Enables a search input inside the dropdown popover. */
  searchable?: boolean;
  /** Placeholder for the search input when searchable is true. */
  searchPlaceholder?: string;
  /** Text displayed when search yields no matching options. */
  emptyText?: string;
  /** Shows a clear button when one or more options are selected. */
  clearable?: boolean;
  /** Size preset of the select trigger. */
  size?: SelectSize;
  /** Validation state of the select. */
  state?: SelectState;
  /** Accessible label associated with the select. */
  label?: React.ReactNode;
  /** Placeholder text when nothing is selected. */
  placeholder?: string;
  /** Helper text displayed below the select. */
  helperText?: React.ReactNode;
  /** Error message displayed below the select (forces error state). */
  errorMessage?: React.ReactNode;
  /** Optional leading icon rendered inside the trigger. */
  leftIcon?: React.ReactNode;
  /** Custom dropdown indicator replacing the default chevron. */
  indicator?: React.ReactNode;
  /** Stretches the field and select to fill container width. */
  fullWidth?: boolean;
  /** Marks the field as required. */
  required?: boolean;
  /** Disables interaction. */
  disabled?: boolean;
  /** Optional class name applied to the trigger. */
  className?: string;
  /** Optional class name applied to the outer field wrapper. */
  wrapperClassName?: string;
}

export interface SelectClassOptions {
  size?: SelectSize;
  state?: SelectState;
  disabled?: boolean;
  className?: string;
}

export function isSelectGroup(item: SelectOption | SelectGroup): item is SelectGroup {
  return "options" in item && Array.isArray(item.options);
}

export function flattenSelectOptions(options: SelectOptionsInput): SelectOption[] {
  const flat: SelectOption[] = [];
  for (const item of options) {
    if (isSelectGroup(item)) {
      flat.push(...item.options);
    } else {
      flat.push(item);
    }
  }
  return flat;
}

export function filterSelectOptions(
  options: SelectOptionsInput,
  query: string,
): SelectOptionsInput {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return options;

  const result: SelectOptionsInput = [];
  for (const item of options) {
    if (isSelectGroup(item)) {
      const matched = item.options.filter((opt) =>
        opt.label.toLowerCase().includes(normalized),
      );
      if (matched.length > 0) {
        result.push({ label: item.label, options: matched });
      }
    } else if (item.label.toLowerCase().includes(normalized)) {
      result.push(item);
    }
  }
  return result;
}

export function getNextEnabledIndex(
  flatOptions: SelectOption[],
  currentIndex: number,
  direction: 1 | -1,
): number {
  if (flatOptions.length === 0) return -1;
  for (let step = 1; step <= flatOptions.length; step++) {
    const candidate =
      (currentIndex + direction * step + flatOptions.length) % flatOptions.length;
    if (!flatOptions[candidate]?.disabled) {
      return candidate;
    }
  }
  return -1;
}

export function getSelectClassName({
  size = "md",
  state = "default",
  disabled = false,
  className,
}: SelectClassOptions = {}): string {
  const classes = ["asapn-select-trigger", `asapn-select-${size}`];
  if (state !== "default") classes.push(`asapn-select-${state}`);
  if (disabled) classes.push("asapn-select-disabled");
  if (className) classes.push(className);
  return classes.join(" ");
}

function ChevronDownIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function CloseIcon({ size = 12 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function normalizeSelected(
  val: string | string[] | undefined,
  multiple: boolean,
): string[] {
  if (val === undefined) return [];
  if (Array.isArray(val)) return multiple ? val : val.slice(0, 1);
  return val === "" ? [] : [val];
}

export function Select({
  id,
  name,
  options,
  value,
  defaultValue,
  onChange,
  multiple = false,
  searchable = false,
  searchPlaceholder = "Search options...",
  emptyText = "No matching options",
  clearable = false,
  size = "md",
  state = "default",
  label,
  placeholder = "Select an option...",
  helperText,
  errorMessage,
  leftIcon,
  indicator,
  fullWidth = false,
  required = false,
  disabled = false,
  className,
  wrapperClassName,
}: SelectProps) {
  const generatedId = React.useId();
  const triggerId = id ?? generatedId;
  const labelId = `${triggerId}-label`;
  const listboxId = `${triggerId}-listbox`;
  const messageId = `${triggerId}-message`;

  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLDivElement>(null);
  const searchRef = React.useRef<HTMLInputElement>(null);

  const isControlled = value !== undefined;
  const [uncontrolledValues, setUncontrolledValues] = React.useState<string[]>(() =>
    normalizeSelected(defaultValue, multiple),
  );
  const selectedValues = isControlled
    ? normalizeSelected(value, multiple)
    : uncontrolledValues;

  const [isOpen, setIsOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState<number>(-1);

  const allFlatOptions = React.useMemo(() => flattenSelectOptions(options), [options]);
  const filteredOptions = React.useMemo(
    () => (searchable ? filterSelectOptions(options, searchQuery) : options),
    [options, searchable, searchQuery],
  );
  const visibleFlatOptions = React.useMemo(
    () => flattenSelectOptions(filteredOptions),
    [filteredOptions],
  );

  const effectiveState: SelectState = errorMessage ? "error" : state;
  const message = errorMessage ?? helperText;

  const selectedOptionObjects = React.useMemo(
    () =>
      selectedValues
        .map((val) => allFlatOptions.find((opt) => opt.value === val))
        .filter((opt): opt is SelectOption => Boolean(opt)),
    [selectedValues, allFlatOptions],
  );

  const closeDropdown = React.useCallback((returnFocus = false) => {
    setIsOpen(false);
    setSearchQuery("");
    setActiveIndex(-1);
    if (returnFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  React.useEffect(() => {
    if (!isOpen) return;
    if (searchable) {
      searchRef.current?.focus();
    }
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        closeDropdown(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen, searchable, closeDropdown]);

  const commitSelection = (nextValues: string[]) => {
    if (!isControlled) {
      setUncontrolledValues(nextValues);
    }
    onChange?.(multiple ? nextValues : (nextValues[0] ?? ""));
  };

  const handleSelectOption = (option: SelectOption) => {
    if (option.disabled || disabled) return;
    if (multiple) {
      const exists = selectedValues.includes(option.value);
      const next = exists
        ? selectedValues.filter((val) => val !== option.value)
        : [...selectedValues, option.value];
      commitSelection(next);
    } else {
      commitSelection([option.value]);
      closeDropdown(true);
    }
  };

  const handleClear = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (disabled) return;
    commitSelection([]);
  };

  const handleRemoveTag = (event: React.MouseEvent, targetValue: string) => {
    event.stopPropagation();
    if (disabled) return;
    commitSelection(selectedValues.filter((val) => val !== targetValue));
  };

  const openDropdown = () => {
    if (disabled) return;
    setIsOpen(true);
    const firstEnabled = getNextEnabledIndex(visibleFlatOptions, -1, 1);
    setActiveIndex(firstEnabled);
  };

  const handleKeyDown = (event: React.KeyboardEvent, inSearchInput = false) => {
    if (disabled) return;

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        if (!isOpen) {
          openDropdown();
        } else {
          setActiveIndex((prev) => getNextEnabledIndex(visibleFlatOptions, prev, 1));
        }
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        if (!isOpen) {
          openDropdown();
        } else {
          setActiveIndex((prev) =>
            getNextEnabledIndex(
              visibleFlatOptions,
              prev === -1 ? 0 : prev,
              -1,
            ),
          );
        }
        break;
      }
      case "Home": {
        if (isOpen && !inSearchInput) {
          event.preventDefault();
          setActiveIndex(getNextEnabledIndex(visibleFlatOptions, -1, 1));
        }
        break;
      }
      case "End": {
        if (isOpen && !inSearchInput) {
          event.preventDefault();
          setActiveIndex(getNextEnabledIndex(visibleFlatOptions, 0, -1));
        }
        break;
      }
      case "Enter": {
        if (!isOpen) {
          event.preventDefault();
          openDropdown();
        } else if (activeIndex >= 0 && visibleFlatOptions[activeIndex]) {
          event.preventDefault();
          handleSelectOption(visibleFlatOptions[activeIndex]);
        }
        break;
      }
      case " ": {
        if (!inSearchInput) {
          event.preventDefault();
          if (!isOpen) {
            openDropdown();
          } else if (activeIndex >= 0 && visibleFlatOptions[activeIndex]) {
            handleSelectOption(visibleFlatOptions[activeIndex]);
          }
        }
        break;
      }
      case "Escape": {
        if (isOpen) {
          event.preventDefault();
          closeDropdown(true);
        }
        break;
      }
      case "Tab": {
        if (isOpen) {
          closeDropdown(false);
        }
        break;
      }
      default:
        break;
    }
  };

  const fieldClasses = [
    "asapn-field",
    fullWidth ? "asapn-field-full" : null,
    wrapperClassName ?? null,
  ]
    .filter(Boolean)
    .join(" ");

  const helperClasses = [
    "asapn-helper",
    effectiveState !== "default" ? `asapn-helper-${effectiveState}` : null,
  ]
    .filter(Boolean)
    .join(" ");

  const activeOptionId =
    isOpen && activeIndex >= 0 && visibleFlatOptions[activeIndex]
      ? `${triggerId}-opt-${visibleFlatOptions[activeIndex].value}`
      : undefined;

  const renderOptionRow = (option: SelectOption) => {
    const flatIdx = visibleFlatOptions.findIndex((item) => item.value === option.value);
    const isSelected = selectedValues.includes(option.value);
    const isActive = flatIdx === activeIndex;

    const optionClasses = [
      "asapn-select-option",
      isActive ? "asapn-select-option-active" : null,
      isSelected ? "asapn-select-option-selected" : null,
      option.disabled ? "asapn-select-option-disabled" : null,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <li
        key={option.value}
        id={`${triggerId}-opt-${option.value}`}
        role="option"
        aria-selected={isSelected}
        aria-disabled={option.disabled || undefined}
        className={optionClasses}
        onMouseEnter={() => {
          if (!option.disabled) setActiveIndex(flatIdx);
        }}
        onClick={() => handleSelectOption(option)}
      >
        <span className="asapn-select-option-label">
          {option.icon && <span className="asapn-select-icon">{option.icon}</span>}
          <span>{option.label}</span>
        </span>
        {isSelected && <CheckIcon />}
      </li>
    );
  };

  return (
    <div className={fieldClasses} ref={rootRef}>
      {label && (
        <label id={labelId} htmlFor={triggerId} className="asapn-label">
          <span>{label}</span>
          {required && (
            <span className="asapn-label-required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      {name &&
        selectedValues.map((val) => (
          <input key={val} type="hidden" name={name} value={val} />
        ))}

      <div className="asapn-select-root">
        <div
          ref={triggerRef}
          id={triggerId}
          role="combobox"
          tabIndex={disabled ? -1 : 0}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-activedescendant={activeOptionId}
          aria-labelledby={label ? labelId : undefined}
          aria-describedby={message ? messageId : undefined}
          aria-invalid={effectiveState === "error" || undefined}
          aria-required={required || undefined}
          aria-disabled={disabled || undefined}
          data-size={size}
          data-state={effectiveState}
          className={getSelectClassName({
            size,
            state: effectiveState,
            disabled,
            className,
          })}
          onClick={() => (isOpen ? closeDropdown(false) : openDropdown())}
          onKeyDown={(event) => handleKeyDown(event, false)}
        >
          <span className="asapn-select-value-wrap">
            {leftIcon && (
              <span className="asapn-select-icon" aria-hidden="true">
                {leftIcon}
              </span>
            )}

            {selectedOptionObjects.length === 0 ? (
              <span className="asapn-select-placeholder">{placeholder}</span>
            ) : multiple ? (
              <span className="asapn-select-tags">
                {selectedOptionObjects.map((opt) => (
                  <span key={opt.value} className="asapn-select-tag">
                    <span>{opt.label}</span>
                    <button
                      type="button"
                      className="asapn-select-tag-remove"
                      onClick={(e) => handleRemoveTag(e, opt.value)}
                      disabled={disabled}
                      aria-label={`Remove ${opt.label}`}
                    >
                      <CloseIcon size={11} />
                    </button>
                  </span>
                ))}
              </span>
            ) : (
              <span className="asapn-select-value">
                {selectedOptionObjects[0].label}
              </span>
            )}
          </span>

          <span className="asapn-select-actions">
            {clearable && selectedOptionObjects.length > 0 && !disabled && (
              <button
                type="button"
                className="asapn-select-clear"
                onClick={handleClear}
                aria-label="Clear selection"
              >
                <CloseIcon size={13} />
              </button>
            )}
            <span className="asapn-select-chevron" aria-hidden="true">
              {indicator ?? <ChevronDownIcon />}
            </span>
          </span>
        </div>

        {isOpen && (
          <div className="asapn-select-popover">
            {searchable && (
              <div className="asapn-select-search-wrap">
                <input
                  ref={searchRef}
                  type="text"
                  className="asapn-select-search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={(e) => handleKeyDown(e, true)}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                />
              </div>
            )}

            <ul
              id={listboxId}
              role="listbox"
              aria-multiselectable={multiple || undefined}
              className="asapn-select-list"
            >
              {visibleFlatOptions.length === 0 ? (
                <li className="asapn-select-empty">{emptyText}</li>
              ) : (
                filteredOptions.map((item) =>
                  isSelectGroup(item) ? (
                    <li key={item.label} role="presentation">
                      <div className="asapn-select-group-label">{item.label}</div>
                      <ul role="group" aria-label={item.label} style={{ padding: 0, margin: 0, listStyle: "none" }}>
                        {item.options.map(renderOptionRow)}
                      </ul>
                    </li>
                  ) : (
                    renderOptionRow(item)
                  ),
                )
              )}
            </ul>
          </div>
        )}
      </div>

      {message && (
        <p
          id={messageId}
          className={helperClasses}
          role={effectiveState === "error" ? "alert" : undefined}
        >
          {message}
        </p>
      )}
    </div>
  );
}
