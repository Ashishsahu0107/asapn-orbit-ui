"use client";

import * as React from "react";
import { Progress } from "./progress.js";

export type UploadFileStatus =
  | "selected"
  | "validating"
  | "uploading"
  | "uploaded"
  | "failed"
  | "cancelled";

export interface UploadFile {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  status: UploadFileStatus;
  progress: number;
  previewUrl?: string;
  uploadUrl?: string;
  error?: string;
}

export type FileUploadVariant =
  | "default"
  | "dropzone"
  | "compact"
  | "button"
  | "avatar"
  | "image"
  | "multiple"
  | "document"
  | "profile";

export type FileUploadSize = "sm" | "md" | "lg";
export type FileUploadPreviewMode = "list" | "grid";
export type UploadStrategy = "concurrent" | "sequential";
export type DuplicateFileStrategy = "reject" | "replace" | "allow";

export interface FileUploadCallbackContext {
  signal: AbortSignal;
  onProgress: (progress: number) => void;
}

export type FileUploadCallback = (
  file: File,
  context: FileUploadCallbackContext,
) => Promise<{ url?: string } | string | void>;

export function getFileUploadClassName({
  variant = "default",
  size = "md",
  className,
}: {
  variant?: FileUploadVariant;
  size?: FileUploadSize;
  className?: string;
} = {}): string {
  return [
    "asapn-upload",
    `asapn-upload-variant-${variant}`,
    `asapn-upload-${size}`,
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;
  return `${exponent === 0 ? value : value.toFixed(1)} ${units[exponent]}`;
}

export function matchesAccept(
  file: { name: string; type: string },
  accept?: string,
  allowSvg = false,
): boolean {
  const lowerName = file.name.toLowerCase();
  const lowerType = (file.type || "").toLowerCase();
  const isSvg = lowerType === "image/svg+xml" || lowerName.endsWith(".svg");
  if (isSvg && !allowSvg) {
    return false;
  }

  if (!accept || !accept.trim()) return true;

  const tokens = accept
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  return tokens.some((token) => {
    if (token.startsWith(".")) {
      return lowerName.endsWith(token);
    }
    if (token.endsWith("/*")) {
      const prefix = token.slice(0, -1);
      return lowerType.startsWith(prefix);
    }
    return lowerType === token;
  });
}

export interface ValidateUploadFileOptions {
  accept?: string;
  minSize?: number;
  maxSize?: number;
  allowSvg?: boolean;
  existingFiles?: Pick<UploadFile, "name" | "size">[];
  duplicateStrategy?: DuplicateFileStrategy;
  validateFile?: (file: File) => string | null | undefined;
}

export function validateUploadFile(
  file: File,
  options: ValidateUploadFileOptions = {},
): string | null {
  const {
    accept,
    minSize,
    maxSize,
    allowSvg = false,
    existingFiles = [],
    duplicateStrategy = "reject",
    validateFile,
  } = options;

  if (!matchesAccept(file, accept, allowSvg)) {
    return `File "${file.name}" is not an accepted file type.`;
  }

  if (minSize !== undefined && file.size < minSize) {
    return `File "${file.name}" is smaller than the minimum size of ${formatFileSize(minSize)}.`;
  }

  if (maxSize !== undefined && file.size > maxSize) {
    return `File "${file.name}" exceeds the maximum size of ${formatFileSize(maxSize)}.`;
  }

  if (
    duplicateStrategy === "reject" &&
    existingFiles.some((f) => f.name === file.name && f.size === file.size)
  ) {
    return `File "${file.name}" has already been added.`;
  }

  if (validateFile) {
    const customError = validateFile(file);
    if (customError) return customError;
  }

  return null;
}

export function calculateOverallProgress(
  files: Pick<UploadFile, "progress" | "status">[],
): number {
  if (files.length === 0) return 0;
  const total = files.reduce((acc, f) => {
    if (f.status === "uploaded") return acc + 100;
    return acc + Math.max(0, Math.min(100, f.progress));
  }, 0);
  return Math.round(total / files.length);
}

export interface UseFileUploadOptions {
  value?: UploadFile[];
  defaultValue?: UploadFile[];
  onChange?: (files: UploadFile[]) => void;
  onUpload?: FileUploadCallback;
  onRemove?: (file: UploadFile) => void;
  onRetry?: (file: UploadFile) => void;
  onCancel?: (file: UploadFile) => void;
  onValidationError?: (errors: string[]) => void;
  accept?: string;
  allowSvg?: boolean;
  multiple?: boolean;
  maxFiles?: number;
  maxSize?: number;
  minSize?: number;
  duplicateStrategy?: DuplicateFileStrategy;
  uploadStrategy?: UploadStrategy;
  maxConcurrent?: number;
  autoUpload?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  validateFile?: (file: File) => string | null | undefined;
}

function createPreviewUrl(file: File): string | undefined {
  if (typeof URL === "undefined" || typeof URL.createObjectURL !== "function") {
    return undefined;
  }
  if (file.type.startsWith("image/") || file.type === "application/pdf") {
    return URL.createObjectURL(file);
  }
  return undefined;
}

function revokePreviewUrl(url?: string) {
  if (url && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
    if (url.startsWith("blob:")) {
      URL.revokeObjectURL(url);
    }
  }
}

export function useFileUpload({
  value,
  defaultValue = [],
  onChange,
  onUpload,
  onRemove,
  onRetry,
  onCancel,
  onValidationError,
  accept,
  allowSvg = false,
  multiple = false,
  maxFiles,
  maxSize,
  minSize,
  duplicateStrategy = "reject",
  uploadStrategy = "concurrent",
  maxConcurrent = 3,
  autoUpload = Boolean(onUpload),
  disabled = false,
  readOnly = false,
  validateFile,
}: UseFileUploadOptions = {}) {
  const isControlled = value !== undefined;
  const [uncontrolled, setUncontrolled] = React.useState<UploadFile[]>(defaultValue);
  const [errors, setErrors] = React.useState<string[]>([]);
  const [isDragging, setIsDragging] = React.useState(false);
  const controllersRef = React.useRef<Map<string, AbortController>>(new Map());
  const filesRef = React.useRef<UploadFile[]>(isControlled ? value : uncontrolled);

  const files = isControlled ? value : uncontrolled;
  filesRef.current = files;

  const commitFiles = React.useCallback(
    (updater: (prev: UploadFile[]) => UploadFile[]) => {
      const next = updater(filesRef.current);
      filesRef.current = next;
      if (!isControlled) setUncontrolled(next);
      onChange?.(next);
      return next;
    },
    [isControlled, onChange],
  );

  React.useEffect(() => {
    const controllers = controllersRef.current;
    return () => {
      controllers.forEach((ctrl) => ctrl.abort());
      controllers.clear();
      filesRef.current.forEach((f) => revokePreviewUrl(f.previewUrl));
    };
  }, []);

  const runSingleUpload = React.useCallback(
    async (item: UploadFile) => {
      if (!onUpload) return;
      const controller = new AbortController();
      controllersRef.current.set(item.id, controller);

      commitFiles((prev) =>
        prev.map((f) =>
          f.id === item.id ? { ...f, status: "uploading", progress: 0, error: undefined } : f,
        ),
      );

      try {
        const result = await onUpload(item.file, {
          signal: controller.signal,
          onProgress: (progress: number) => {
            const clamped = Math.max(0, Math.min(100, Math.round(progress)));
            commitFiles((prev) =>
              prev.map((f) => (f.id === item.id ? { ...f, progress: clamped } : f)),
            );
          },
        });

        const uploadUrl = typeof result === "string" ? result : result?.url;
        commitFiles((prev) =>
          prev.map((f) =>
            f.id === item.id
              ? { ...f, status: "uploaded", progress: 100, uploadUrl: uploadUrl ?? f.uploadUrl }
              : f,
          ),
        );
      } catch (err) {
        const isAbort = controller.signal.aborted;
        const message = err instanceof Error ? err.message : "Upload failed.";
        commitFiles((prev) =>
          prev.map((f) =>
            f.id === item.id
              ? {
                  ...f,
                  status: isAbort ? "cancelled" : "failed",
                  error: isAbort ? "Upload cancelled." : message,
                }
              : f,
          ),
        );
      } finally {
        controllersRef.current.delete(item.id);
      }
    },
    [commitFiles, onUpload],
  );

  const startUploads = React.useCallback(
    async (targets: UploadFile[]) => {
      if (!onUpload || targets.length === 0) return;
      const limit = uploadStrategy === "sequential" ? 1 : Math.max(1, maxConcurrent);
      const queue = [...targets];
      const workers = Array.from({ length: Math.min(limit, queue.length) }, async () => {
        while (queue.length > 0) {
          const next = queue.shift();
          if (next) await runSingleUpload(next);
        }
      });
      await Promise.all(workers);
    },
    [maxConcurrent, onUpload, runSingleUpload, uploadStrategy],
  );

  const addFiles = React.useCallback(
    (incoming: FileList | File[]) => {
      if (disabled || readOnly) return;
      const list = Array.from(incoming);
      if (list.length === 0) return;

      const validationErrors: string[] = [];
      let working = multiple ? [...filesRef.current] : [];

      if (!multiple) {
        filesRef.current.forEach((f) => revokePreviewUrl(f.previewUrl));
      }

      const newlyAdded: UploadFile[] = [];

      for (const file of list) {
        if (multiple && maxFiles !== undefined && working.length >= maxFiles) {
          validationErrors.push(`Maximum of ${maxFiles} files allowed.`);
          break;
        }

        const err = validateUploadFile(file, {
          accept,
          minSize,
          maxSize,
          allowSvg,
          existingFiles: working,
          duplicateStrategy,
          validateFile,
        });

        if (err) {
          validationErrors.push(err);
          continue;
        }

        if (duplicateStrategy === "replace") {
          working = working.filter((f) => {
            const match = f.name === file.name && f.size === file.size;
            if (match) revokePreviewUrl(f.previewUrl);
            return !match;
          });
        }

        const uploadItem: UploadFile = {
          id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          file,
          name: file.name,
          size: file.size,
          type: file.type,
          status: "selected",
          progress: 0,
          previewUrl: createPreviewUrl(file),
        };

        working.push(uploadItem);
        newlyAdded.push(uploadItem);

        if (!multiple) break;
      }

      setErrors(validationErrors);
      if (validationErrors.length > 0) {
        onValidationError?.(validationErrors);
      }

      if (newlyAdded.length > 0 || !multiple) {
        commitFiles(() => working);
        if (autoUpload && onUpload && newlyAdded.length > 0) {
          void startUploads(newlyAdded);
        }
      }
    },
    [
      accept,
      allowSvg,
      autoUpload,
      commitFiles,
      disabled,
      duplicateStrategy,
      maxFiles,
      maxSize,
      minSize,
      multiple,
      onUpload,
      onValidationError,
      readOnly,
      startUploads,
      validateFile,
    ],
  );

  const removeFile = React.useCallback(
    (id: string) => {
      if (disabled || readOnly) return;
      const ctrl = controllersRef.current.get(id);
      if (ctrl) {
        ctrl.abort();
        controllersRef.current.delete(id);
      }
      const target = filesRef.current.find((f) => f.id === id);
      if (target) {
        revokePreviewUrl(target.previewUrl);
        onRemove?.(target);
      }
      commitFiles((prev) => prev.filter((f) => f.id !== id));
    },
    [commitFiles, disabled, onRemove, readOnly],
  );

  const clearFiles = React.useCallback(() => {
    if (disabled || readOnly) return;
    controllersRef.current.forEach((ctrl) => ctrl.abort());
    controllersRef.current.clear();
    filesRef.current.forEach((f) => revokePreviewUrl(f.previewUrl));
    setErrors([]);
    commitFiles(() => []);
  }, [commitFiles, disabled, readOnly]);

  const cancelFile = React.useCallback(
    (id: string) => {
      const ctrl = controllersRef.current.get(id);
      if (ctrl) ctrl.abort();
      const target = filesRef.current.find((f) => f.id === id);
      if (target) onCancel?.(target);
    },
    [onCancel],
  );

  const retryFile = React.useCallback(
    (id: string) => {
      const target = filesRef.current.find((f) => f.id === id);
      if (!target) return;
      onRetry?.(target);
      if (onUpload) {
        void runSingleUpload(target);
      }
    },
    [onRetry, onUpload, runSingleUpload],
  );

  return {
    files,
    errors,
    isDragging,
    setIsDragging,
    addFiles,
    removeFile,
    clearFiles,
    cancelFile,
    retryFile,
    startUploads,
    overallProgress: calculateOverallProgress(files),
  };
}

export interface FileUploadErrorProps extends React.HTMLAttributes<HTMLDivElement> {
  errors: string[];
}

export const FileUploadError = React.forwardRef<HTMLDivElement, FileUploadErrorProps>(
  ({ errors, className, ...props }, ref) => {
    if (errors.length === 0) return null;
    return (
      <div
        ref={ref}
        role="alert"
        aria-live="assertive"
        className={["asapn-upload-error-list", className ?? ""].filter(Boolean).join(" ")}
        {...props}
      >
        {errors.map((err, idx) => (
          <span key={`${err}-${idx}`}>{err}</span>
        ))}
      </div>
    );
  },
);
FileUploadError.displayName = "FileUploadError";

export interface FileUploadPreviewProps extends React.HTMLAttributes<HTMLDivElement> {
  file: UploadFile;
}

export const FileUploadPreview = React.forwardRef<HTMLDivElement, FileUploadPreviewProps>(
  ({ file, className, ...props }, ref) => {
    const isImage = file.type.startsWith("image/") && Boolean(file.previewUrl);
    const ext = file.name.includes(".") ? file.name.split(".").pop()?.toUpperCase() : "FILE";

    return (
      <div
        ref={ref}
        className={["asapn-upload-thumb", className ?? ""].filter(Boolean).join(" ")}
        {...props}
      >
        {isImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={file.previewUrl} alt={file.name} />
        ) : (
          <span aria-hidden="true" style={{ fontSize: "0.7rem", fontWeight: 600 }}>
            {ext}
          </span>
        )}
      </div>
    );
  },
);
FileUploadPreview.displayName = "FileUploadPreview";

export interface FileUploadProgressProps {
  value: number;
  status: UploadFileStatus;
  label?: string;
}

export function FileUploadProgress({ value, status, label }: FileUploadProgressProps) {
  const color =
    status === "uploaded" ? "success" : status === "failed" ? "danger" : "primary";
  return (
    <Progress
      value={value}
      size="sm"
      color={color}
      aria-label={label ?? "Upload progress"}
    />
  );
}

export interface FileUploadItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
  item: UploadFile;
  showProgress?: boolean;
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
  onCancel?: (id: string) => void;
}

export const FileUploadItem = React.forwardRef<HTMLLIElement, FileUploadItemProps>(
  ({ item, showProgress = true, onRemove, onRetry, onCancel, className, ...props }, ref) => {
    return (
      <li
        ref={ref}
        className={["asapn-upload-item", className ?? ""].filter(Boolean).join(" ")}
        data-status={item.status}
        {...props}
      >
        <FileUploadPreview file={item} />

        <div className="asapn-upload-item-body">
          <span className="asapn-upload-item-name" title={item.name}>
            {item.name}
          </span>
          <div className="asapn-upload-item-meta">
            <span>{formatFileSize(item.size)}</span>
            <span>{item.status}</span>
            {item.status === "uploading" ? <span>{item.progress}%</span> : null}
          </div>
          {showProgress && (item.status === "uploading" || item.status === "uploaded") ? (
            <FileUploadProgress
              value={item.progress}
              status={item.status}
              label={`Upload progress for ${item.name}`}
            />
          ) : null}
          {item.error ? <span className="asapn-upload-item-error">{item.error}</span> : null}
        </div>

        <div className="asapn-upload-item-actions">
          {item.uploadUrl ? (
            <a
              href={item.uploadUrl}
              download={item.name}
              className="asapn-upload-action-btn"
              aria-label={`Download ${item.name}`}
            >
              Download
            </a>
          ) : null}
          {item.status === "uploading" && onCancel ? (
            <button
              type="button"
              className="asapn-upload-action-btn"
              onClick={() => onCancel(item.id)}
              aria-label={`Cancel upload for ${item.name}`}
            >
              Cancel
            </button>
          ) : null}
          {(item.status === "failed" || item.status === "cancelled") && onRetry ? (
            <button
              type="button"
              className="asapn-upload-action-btn"
              onClick={() => onRetry(item.id)}
              aria-label={`Retry upload for ${item.name}`}
            >
              Retry
            </button>
          ) : null}
          {onRemove ? (
            <button
              type="button"
              className="asapn-upload-action-btn"
              onClick={() => onRemove(item.id)}
              aria-label={`Remove ${item.name}`}
            >
              Remove
            </button>
          ) : null}
        </div>
      </li>
    );
  },
);
FileUploadItem.displayName = "FileUploadItem";

export interface FileUploadListProps extends React.HTMLAttributes<HTMLUListElement> {
  files: UploadFile[];
  preview?: FileUploadPreviewMode;
  showProgress?: boolean;
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
  onCancel?: (id: string) => void;
}

export const FileUploadList = React.forwardRef<HTMLUListElement, FileUploadListProps>(
  (
    {
      files,
      preview = "list",
      showProgress = true,
      onRemove,
      onRetry,
      onCancel,
      className,
      ...props
    },
    ref,
  ) => {
    if (files.length === 0) return null;
    return (
      <ul
        ref={ref}
        className={[
          "asapn-upload-list",
          preview === "grid" ? "asapn-upload-preview-grid" : "",
          className ?? "",
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      >
        {files.map((item) => (
          <FileUploadItem
            key={item.id}
            item={item}
            showProgress={showProgress}
            onRemove={onRemove}
            onRetry={onRetry}
            onCancel={onCancel}
          />
        ))}
      </ul>
    );
  },
);
FileUploadList.displayName = "FileUploadList";

export interface FileUploadTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

export const FileUploadTrigger = React.forwardRef<HTMLButtonElement, FileUploadTriggerProps>(
  ({ className, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={["asapn-upload-action-btn", className ?? ""].filter(Boolean).join(" ")}
      {...props}
    />
  ),
);
FileUploadTrigger.displayName = "FileUploadTrigger";

export interface FileUploadProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue" | "title"> {
  value?: UploadFile[];
  defaultValue?: UploadFile[];
  onChange?: (files: UploadFile[]) => void;
  onUpload?: FileUploadCallback;
  onRemove?: (file: UploadFile) => void;
  onRetry?: (file: UploadFile) => void;
  onCancel?: (file: UploadFile) => void;
  onValidationError?: (errors: string[]) => void;
  accept?: string;
  allowSvg?: boolean;
  multiple?: boolean;
  maxFiles?: number;
  maxSize?: number;
  minSize?: number;
  duplicateStrategy?: DuplicateFileStrategy;
  uploadStrategy?: UploadStrategy;
  maxConcurrent?: number;
  autoUpload?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  variant?: FileUploadVariant;
  size?: FileUploadSize;
  preview?: FileUploadPreviewMode;
  showProgress?: boolean;
  validateFile?: (file: File) => string | null | undefined;
  label?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  helperText?: React.ReactNode;
  icon?: React.ReactNode;
  name?: string;
}

export const FileUpload = React.forwardRef<HTMLDivElement, FileUploadProps>(
  (
    {
      value,
      defaultValue,
      onChange,
      onUpload,
      onRemove,
      onRetry,
      onCancel,
      onValidationError,
      accept,
      allowSvg = false,
      multiple = false,
      maxFiles,
      maxSize,
      minSize,
      duplicateStrategy = "reject",
      uploadStrategy = "concurrent",
      maxConcurrent = 3,
      autoUpload,
      disabled = false,
      readOnly = false,
      variant = "default",
      size = "md",
      preview = "list",
      showProgress = true,
      validateFile,
      label,
      title = "Drop files here or click to browse",
      description,
      helperText,
      icon,
      name,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const inputRef = React.useRef<HTMLInputElement>(null);
    const inputId = React.useId();

    const state = useFileUpload({
      value,
      defaultValue,
      onChange,
      onUpload,
      onRemove,
      onRetry,
      onCancel,
      onValidationError,
      accept,
      allowSvg,
      multiple,
      maxFiles,
      maxSize,
      minSize,
      duplicateStrategy,
      uploadStrategy,
      maxConcurrent,
      autoUpload,
      disabled,
      readOnly,
      validateFile,
    });

    const openPicker = () => {
      if (disabled || readOnly) return;
      inputRef.current?.click();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openPicker();
      }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      state.setIsDragging(false);
      if (disabled || readOnly) return;
      if (e.dataTransfer?.files?.length) {
        state.addFiles(e.dataTransfer.files);
      }
    };

    const avatarPreview =
      (variant === "avatar" || variant === "profile") && state.files[0]?.previewUrl;

    return (
      <div
        ref={ref}
        className={getFileUploadClassName({ variant, size, className })}
        {...props}
      >
        {label ? (
          <label htmlFor={inputId} className="asapn-upload-title">
            {label}
          </label>
        ) : null}

        <input
          ref={inputRef}
          id={inputId}
          type="file"
          name={name}
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          className="asapn-upload-input"
          onChange={(e) => {
            if (e.target.files?.length) {
              state.addFiles(e.target.files);
              e.target.value = "";
            }
          }}
        />

        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled || undefined}
          aria-readonly={readOnly || undefined}
          aria-invalid={state.errors.length > 0 || undefined}
          aria-label={typeof label === "string" ? label : typeof title === "string" ? title : "Upload files"}
          className="asapn-upload-dropzone"
          data-dragging={state.isDragging ? "true" : "false"}
          data-disabled={disabled ? "true" : undefined}
          data-readonly={readOnly ? "true" : undefined}
          data-invalid={state.errors.length > 0 ? "true" : undefined}
          onClick={openPicker}
          onKeyDown={handleKeyDown}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled && !readOnly) state.setIsDragging(true);
          }}
          onDragLeave={() => state.setIsDragging(false)}
          onDrop={handleDrop}
        >
          {avatarPreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatarPreview} alt={state.files[0].name} className="asapn-upload-avatar-img" />
          ) : children ? (
            children
          ) : (
            <>
              {icon ? <span className="asapn-upload-icon" aria-hidden="true">{icon}</span> : null}
              <span className="asapn-upload-title">{title}</span>
              {description ? <span className="asapn-upload-description">{description}</span> : null}
            </>
          )}
        </div>

        {helperText ? <span className="asapn-upload-helper">{helperText}</span> : null}
        <FileUploadError errors={state.errors} />

        {state.files.length > 0 && variant !== "avatar" && variant !== "profile" ? (
          <>
            {multiple && state.files.length > 1 ? (
              <div className="asapn-upload-toolbar">
                <span className="asapn-upload-helper" aria-live="polite">
                  {state.files.length} files selected
                </span>
                <FileUploadTrigger onClick={state.clearFiles}>Clear all</FileUploadTrigger>
              </div>
            ) : null}
            <FileUploadList
              files={state.files}
              preview={preview}
              showProgress={showProgress}
              onRemove={readOnly || disabled ? undefined : state.removeFile}
              onRetry={onUpload ? state.retryFile : undefined}
              onCancel={onUpload ? state.cancelFile : undefined}
            />
          </>
        ) : null}
      </div>
    );
  },
);
FileUpload.displayName = "FileUpload";

export const FileDropzone = React.forwardRef<HTMLDivElement, FileUploadProps>((props, ref) => (
  <FileUpload ref={ref} variant="dropzone" {...props} />
));
FileDropzone.displayName = "FileDropzone";

export const ImageUpload = React.forwardRef<HTMLDivElement, FileUploadProps>((props, ref) => (
  <FileUpload
    ref={ref}
    variant="image"
    preview="grid"
    accept={props.accept ?? "image/png,image/jpeg,image/webp,image/gif"}
    {...props}
  />
));
ImageUpload.displayName = "ImageUpload";

export const AvatarUpload = React.forwardRef<HTMLDivElement, FileUploadProps>((props, ref) => (
  <FileUpload
    ref={ref}
    variant="avatar"
    multiple={false}
    accept={props.accept ?? "image/png,image/jpeg,image/webp"}
    title={props.title ?? "Upload avatar"}
    {...props}
  />
));
AvatarUpload.displayName = "AvatarUpload";
