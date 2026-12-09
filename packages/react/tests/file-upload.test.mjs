import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  FileUpload,
  FileDropzone,
  FileUploadList,
  FileUploadError,
  ImageUpload,
  AvatarUpload,
  getFileUploadClassName,
  formatFileSize,
  matchesAccept,
  validateUploadFile,
  calculateOverallProgress
} from "../dist/index.js";

test("FileUpload helpers format sizes, validate MIME/extensions/SVG, and calculate progress", () => {
  assert.equal(getFileUploadClassName(), "asapn-upload asapn-upload-variant-default asapn-upload-md");
  assert.equal(
    getFileUploadClassName({ variant: "compact", size: "lg", className: "custom-up" }),
    "asapn-upload asapn-upload-variant-compact asapn-upload-lg custom-up"
  );

  assert.equal(formatFileSize(0), "0 B");
  assert.equal(formatFileSize(512), "512 B");
  assert.equal(formatFileSize(2048), "2.0 KB");
  assert.equal(formatFileSize(5 * 1024 * 1024), "5.0 MB");

  assert.equal(matchesAccept({ name: "photo.png", type: "image/png" }, "image/*"), true);
  assert.equal(matchesAccept({ name: "doc.pdf", type: "application/pdf" }, ".pdf,.docx"), true);
  assert.equal(matchesAccept({ name: "script.exe", type: "application/octet-stream" }, ".pdf"), false);
  // SVG blocked by default unless allowSvg=true
  assert.equal(matchesAccept({ name: "icon.svg", type: "image/svg+xml" }, "image/*"), false);
  assert.equal(matchesAccept({ name: "icon.svg", type: "image/svg+xml" }, "image/*", true), true);

  assert.equal(
    calculateOverallProgress([
      { status: "uploaded", progress: 100 },
      { status: "uploading", progress: 50 }
    ]),
    75
  );
});

test("validateUploadFile enforces size limits, duplicates, and custom validation", () => {
  const sample = new File(["hello world"], "report.pdf", { type: "application/pdf" });

  assert.equal(validateUploadFile(sample, { accept: ".pdf", maxSize: 1024 }), null);
  assert.match(
    validateUploadFile(sample, { accept: ".png" }) ?? "",
    /not an accepted file type/
  );
  assert.match(
    validateUploadFile(sample, { minSize: 100 }) ?? "",
    /smaller than the minimum size/
  );
  assert.match(
    validateUploadFile(sample, { maxSize: 2 }) ?? "",
    /exceeds the maximum size/
  );
  assert.match(
    validateUploadFile(sample, {
      existingFiles: [{ name: "report.pdf", size: sample.size }],
      duplicateStrategy: "reject"
    }) ?? "",
    /already been added/
  );
  assert.equal(
    validateUploadFile(sample, {
      validateFile: () => "Custom policy violation"
    }),
    "Custom policy violation"
  );
});

test("FileUpload, FileDropzone, ImageUpload, AvatarUpload, FileUploadList, and FileUploadError render accessible markup", () => {
  const dropHtml = renderToStaticMarkup(
    React.createElement(FileDropzone, {
      label: "Project Assets",
      accept: "image/png,image/jpeg",
      multiple: true,
      disabled: true
    })
  );
  assert.match(dropHtml, /asapn-upload-variant-dropzone/);
  assert.match(dropHtml, /aria-disabled="true"/);
  assert.match(dropHtml, /Project Assets/);

  const imgHtml = renderToStaticMarkup(
    React.createElement(ImageUpload, { title: "Gallery images" })
  );
  assert.match(imgHtml, /asapn-upload-variant-image/);
  assert.match(imgHtml, /Gallery images/);

  const avatarHtml = renderToStaticMarkup(
    React.createElement(AvatarUpload, { title: "Profile picture" })
  );
  assert.match(avatarHtml, /asapn-upload-variant-avatar/);
  assert.match(avatarHtml, /Profile picture/);

  const errHtml = renderToStaticMarkup(
    React.createElement(FileUploadError, { errors: ["File too large"] })
  );
  assert.match(errHtml, /role="alert"/);
  assert.match(errHtml, /File too large/);

  const dummyFile = new File(["abc"], "contract.pdf", { type: "application/pdf" });
  const listHtml = renderToStaticMarkup(
    React.createElement(FileUploadList, {
      preview: "grid",
      files: [
        {
          id: "1",
          file: dummyFile,
          name: "contract.pdf",
          size: 3,
          type: "application/pdf",
          status: "uploading",
          progress: 40
        },
        {
          id: "2",
          file: dummyFile,
          name: "failed.pdf",
          size: 3,
          type: "application/pdf",
          status: "failed",
          progress: 0,
          error: "Network error"
        }
      ],
      onRetry: () => {},
      onCancel: () => {},
      onRemove: () => {}
    })
  );

  assert.match(listHtml, /asapn-upload-preview-grid/);
  assert.match(listHtml, /role="progressbar"/);
  assert.match(listHtml, /aria-label="Cancel upload for contract\.pdf"/);
  assert.match(listHtml, /aria-label="Retry upload for failed\.pdf"/);
  assert.match(listHtml, /aria-label="Remove contract\.pdf"/);
  assert.match(listHtml, /Network error/);
});
