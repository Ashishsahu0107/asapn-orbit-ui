import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Button,
  Modal,
  ModalHeader,
  ModalContent,
  ModalFooter,
  useModal,
  getModalClassName,
  getModalBackdropClassName,
} from "../dist/index.js";

const SIZES = ["xs", "sm", "md", "lg", "xl", "full"];
const PLACEMENTS = ["center", "top", "bottom"];
const BACKDROPS = ["blur", "dim", "transparent"];

test("renders nothing when open is false, and renders trigger for uncontrolled modal", () => {
  const closedHtml = renderToStaticMarkup(
    React.createElement(
      Modal,
      { open: false, onClose: () => {}, title: "Hidden" },
      "Body",
    ),
  );
  assert.equal(closedHtml, "");

  const uncontrolledClosedHtml = renderToStaticMarkup(
    React.createElement(
      Modal,
      {
        defaultOpen: false,
        trigger: React.createElement(Button, null, "Launch"),
        title: "Uncontrolled",
      },
      "Body",
    ),
  );
  assert.match(uncontrolledClosedHtml, />Launch</);
  assert.doesNotMatch(uncontrolledClosedHtml, /role="dialog"/);

  const uncontrolledOpenHtml = renderToStaticMarkup(
    React.createElement(
      Modal,
      {
        defaultOpen: true,
        title: "Open by default",
      },
      "Visible body",
    ),
  );
  assert.match(uncontrolledOpenHtml, /role="dialog"/);
  assert.match(uncontrolledOpenHtml, />Visible body</);
});

test("renders accessible dialog with icon, title, description, footer, and close button", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      Modal,
      {
        open: true,
        onClose: () => {},
        title: "Delete project",
        description: "This action cannot be undone.",
        icon: React.createElement("span", null, "WARN"),
        closeLabel: "Dismiss dialog",
        footer: React.createElement(Button, { variant: "danger" }, "Delete"),
      },
      "Confirm deletion?",
    ),
  );
  assert.match(html, /class="asapn-modal-backdrop asapn-modal-backdrop-center asapn-modal-backdrop-blur"/);
  assert.match(html, /role="dialog"/);
  assert.match(html, /aria-modal="true"/);
  assert.match(html, /aria-labelledby="/);
  assert.match(html, /aria-describedby="/);
  assert.match(html, /class="asapn-modal-icon"[^>]*><span>WARN<\/span></);
  assert.match(html, /class="asapn-modal-title"[^>]*>Delete project</);
  assert.match(html, /class="asapn-modal-description"[^>]*>This action cannot be undone\.</);
  assert.match(html, /class="asapn-modal-body"[^>]*>Confirm deletion\?</);
  assert.match(html, /class="asapn-modal-footer"/);
  assert.match(html, /<button type="button" class="asapn-modal-close" aria-label="Dismiss dialog"/);
});

test("supports all 6 modal sizes, placements, backdrops, and preventClose", () => {
  for (const size of SIZES) {
    const html = renderToStaticMarkup(
      React.createElement(
        Modal,
        { open: true, onClose: () => {}, size, title: size },
        "Content",
      ),
    );
    assert.match(html, new RegExp(`asapn-modal-${size}`));
    assert.match(html, new RegExp(`data-size="${size}"`));
  }

  for (const placement of PLACEMENTS) {
    const html = renderToStaticMarkup(
      React.createElement(
        Modal,
        { open: true, onClose: () => {}, placement, title: placement },
        "Content",
      ),
    );
    assert.match(html, new RegExp(`asapn-modal-backdrop-${placement}`));
  }

  for (const backdrop of BACKDROPS) {
    const html = renderToStaticMarkup(
      React.createElement(
        Modal,
        { open: true, onClose: () => {}, backdrop, title: backdrop },
        "Content",
      ),
    );
    assert.match(html, new RegExp(`asapn-modal-backdrop-${backdrop}`));
  }

  const preventCloseHtml = renderToStaticMarkup(
    React.createElement(
      Modal,
      { open: true, onClose: () => {}, preventClose: true, title: "Locked" },
      "Content",
    ),
  );
  assert.doesNotMatch(preventCloseHtml, /asapn-modal-close/);
});

test("supports ModalHeader, ModalContent, and ModalFooter subcomponents and useModal export", () => {
  assert.equal(typeof useModal, "function");
  const subHtml = renderToStaticMarkup(
    React.createElement(
      "div",
      null,
      React.createElement(ModalHeader, { title: "Head", description: "Sub" }),
      React.createElement(ModalContent, null, "Middle"),
      React.createElement(ModalFooter, null, "Foot"),
    ),
  );
  assert.match(subHtml, /asapn-modal-header/);
  assert.match(subHtml, /asapn-modal-body[^>]*>Middle</);
  assert.match(subHtml, /asapn-modal-footer[^>]*>Foot</);
});

test("getModalClassName and getModalBackdropClassName build expected class lists", () => {
  assert.equal(
    getModalClassName({ size: "xs", className: "custom" }),
    "asapn-modal asapn-modal-xs custom",
  );
  assert.equal(
    getModalBackdropClassName("top", "dim"),
    "asapn-modal-backdrop asapn-modal-backdrop-top asapn-modal-backdrop-dim",
  );
});
