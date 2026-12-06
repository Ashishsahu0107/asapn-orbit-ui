import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Toast,
  Toaster,
  ToastViewport,
  ToastTitle,
  ToastDescription,
  ToastAction,
  ToastClose,
  toast,
  createToastStore,
  defaultToastStore,
  getToastClassName,
  getToastViewportClassName,
  getToastRole,
} from "../dist/index.js";

const VARIANTS = ["default", "success", "error", "warning", "info", "loading", "custom"];
const POSITIONS = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

test("renders accessible Toast with role='status' vs role='alert', progress bar, action, and close", () => {
  assert.equal(getToastRole("info"), "status");
  assert.equal(getToastRole("success"), "status");
  assert.equal(getToastRole("error"), "alert");
  assert.equal(getToastRole("info", "assertive"), "alert");

  const errorHtml = renderToStaticMarkup(
    React.createElement(Toast, {
      variant: "error",
      title: "Upload failed",
      description: "Network error occurred.",
      duration: 5000,
      action: { label: "Retry" },
    }),
  );

  assert.match(errorHtml, /role="alert"/);
  assert.match(errorHtml, /aria-live="assertive"/);
  assert.match(errorHtml, /class="asapn-toast asapn-toast-error asapn-toast-md"/);
  assert.match(errorHtml, /Upload failed/);
  assert.match(errorHtml, /Network error occurred\./);
  assert.match(errorHtml, /class="asapn-toast-action">Retry<\/button>/);
  assert.match(errorHtml, /aria-label="Dismiss notification"/);
  assert.match(errorHtml, /animation-duration:\s*5000ms/);

  const persistentHtml = renderToStaticMarkup(
    React.createElement(Toast, {
      variant: "success",
      title: "Saved",
      duration: 0,
    }),
  );
  assert.match(persistentHtml, /role="status"/);
  assert.doesNotMatch(persistentHtml, /asapn-toast-progress/);
});

test("supports all 7 variants, 6 viewport positions, and compound subcomponents", () => {
  for (const variant of VARIANTS) {
    const html = renderToStaticMarkup(
      React.createElement(Toast, { variant, title: variant, duration: 0 }),
    );
    assert.match(html, new RegExp(`asapn-toast-${variant}`));
  }

  for (const pos of POSITIONS) {
    assert.equal(getToastViewportClassName(pos), `asapn-toast-viewport asapn-toast-${pos}`);
  }

  const compoundHtml = renderToStaticMarkup(
    React.createElement(
      ToastViewport,
      { position: "top-right" },
      React.createElement(
        Toast,
        { variant: "info", dismissible: false, duration: 0 },
        React.createElement(ToastTitle, null, "Heads up"),
        React.createElement(ToastDescription, null, "New version ready."),
        React.createElement(ToastAction, null, "Update"),
        React.createElement(ToastClose, { ariaLabel: "Close alert" }),
      ),
    ),
  );
  assert.match(compoundHtml, /asapn-toast-top-right/);
  assert.match(compoundHtml, /Heads up/);
  assert.match(compoundHtml, /aria-label="Close alert"/);
  assert.equal(getToastClassName({ variant: "warning", size: "lg" }), "asapn-toast asapn-toast-warning asapn-toast-lg");
});

test("manages toast store creation, duplicate ID prevention, updating, dismissal, and Toaster maxVisible", () => {
  defaultToastStore.clear();

  const id1 = toast.success("First", { id: "dup-id" });
  const id2 = toast.info("Updated First", { id: "dup-id" });
  assert.equal(id1, "dup-id");
  assert.equal(id2, "dup-id");
  assert.equal(defaultToastStore.getSnapshot().length, 1);
  assert.equal(defaultToastStore.getSnapshot()[0].variant, "info");

  toast.warning("Second");
  toast.error("Third");
  assert.equal(defaultToastStore.getSnapshot().length, 3);

  const toasterHtml = renderToStaticMarkup(
    React.createElement(Toaster, { position: "bottom-right", maxVisible: 2 }),
  );
  assert.equal((toasterHtml.match(/class="asapn-toast /g) ?? []).length, 2);

  toast.update("dup-id", { title: "Patched", variant: "success" });
  assert.equal(defaultToastStore.getSnapshot()[0].title, "Patched");

  let dismissedId = "";
  const store = createToastStore();
  const customId = store.add({
    title: "Track me",
    onDismiss: (id) => {
      dismissedId = id;
    },
  });
  store.dismiss(customId);
  assert.equal(dismissedId, customId);
  assert.equal(store.getSnapshot().length, 0);

  defaultToastStore.clear();
});

test("toast.promise transitions loading toast to success and error", async () => {
  defaultToastStore.clear();

  const result = await toast.promise(Promise.resolve("Done!"), {
    loading: "Working...",
    success: (val) => `Finished: ${val}`,
    error: "Failed",
  });
  assert.equal(result, "Done!");
  assert.equal(defaultToastStore.getSnapshot().length, 1);
  assert.equal(defaultToastStore.getSnapshot()[0].variant, "success");
  assert.equal(defaultToastStore.getSnapshot()[0].title, "Finished: Done!");

  defaultToastStore.clear();

  await assert.rejects(
    toast.promise(Promise.reject(new Error("boom")), {
      loading: "Saving...",
      success: "Saved",
      error: "Failed to save",
    }),
    /boom/,
  );
  assert.equal(defaultToastStore.getSnapshot().length, 1);
  assert.equal(defaultToastStore.getSnapshot()[0].variant, "error");
  assert.equal(defaultToastStore.getSnapshot()[0].title, "Failed to save");

  defaultToastStore.clear();
});
