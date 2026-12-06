import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Avatar, AvatarGroup, getAvatarClassName, getInitials } from "../dist/index.js";

const SIZES = ["xs", "sm", "md", "lg", "xl", "2xl"];
const SHAPES = ["circle", "rounded"];
const VARIANTS = ["neutral", "primary", "success", "warning", "danger", "info"];
const STATUSES = ["online", "offline", "busy", "away"];
const POSITIONS = ["top-right", "top-left", "bottom-right", "bottom-left"];

test("getInitials extracts clean 1-2 character initials", () => {
  assert.equal(getInitials("Ada Lovelace"), "AL");
  assert.equal(getInitials("Grace Murray Hopper"), "GH");
  assert.equal(getInitials("ASAPN"), "AS");
  assert.equal(getInitials(""), "");
  assert.equal(getInitials(undefined), "");
});

test("renders image with alt text when valid src is provided, and falls back gracefully when missing", () => {
  const imgHtml = renderToStaticMarkup(
    React.createElement(Avatar, {
      src: "https://example.com/avatar.jpg",
      alt: "Ada Lovelace",
    }),
  );
  assert.match(imgHtml, /<img[^>]*src="https:\/\/example\.com\/avatar\.jpg"/);
  assert.match(imgHtml, /alt="Ada Lovelace"/);
  assert.match(imgHtml, /class="asapn-avatar-img"/);

  const initialsHtml = renderToStaticMarkup(
    React.createElement(Avatar, {
      src: "   ",
      name: "Ada Lovelace",
    }),
  );
  assert.doesNotMatch(initialsHtml, /<img/);
  assert.match(initialsHtml, /role="img"/);
  assert.match(initialsHtml, /aria-label="Ada Lovelace"/);
  assert.match(initialsHtml, /class="asapn-avatar-initials"[^>]*>AL</);

  const fallbackHtml = renderToStaticMarkup(
    React.createElement(Avatar, {
      alt: "Guest user",
      fallbackIcon: React.createElement("span", null, "USR"),
    }),
  );
  assert.doesNotMatch(fallbackHtml, /<img/);
  assert.match(fallbackHtml, /role="img"/);
  assert.match(fallbackHtml, /aria-label="Guest user"/);
  assert.match(fallbackHtml, /class="asapn-avatar-fallback"[^>]*><span>USR<\/span></);
});

test("supports all 6 sizes, 2 shapes, 6 variants, and bordered state", () => {
  for (const size of SIZES) {
    const html = renderToStaticMarkup(React.createElement(Avatar, { name: "A", size }));
    assert.match(html, new RegExp(`asapn-avatar-${size}`));
  }
  for (const shape of SHAPES) {
    const html = renderToStaticMarkup(React.createElement(Avatar, { name: "A", shape }));
    assert.match(html, new RegExp(`asapn-avatar-${shape}`));
  }
  for (const variant of VARIANTS) {
    const html = renderToStaticMarkup(React.createElement(Avatar, { name: "A", variant }));
    assert.match(html, new RegExp(`asapn-avatar-${variant}`));
  }

  const borderedHtml = renderToStaticMarkup(
    React.createElement(Avatar, { name: "A", bordered: true }),
  );
  assert.match(borderedHtml, /asapn-avatar-bordered/);
});

test("renders accessible status indicators and positions", () => {
  for (const status of STATUSES) {
    const html = renderToStaticMarkup(
      React.createElement(Avatar, { name: "Ada", status }),
    );
    assert.match(html, new RegExp(`asapn-avatar-status-${status}`));
    assert.match(html, new RegExp(`aria-label="Status: ${status}"`));
    assert.match(html, new RegExp(`<span class="asapn-sr-only">Status: ${status}</span>`));
  }

  for (const statusPosition of POSITIONS) {
    const html = renderToStaticMarkup(
      React.createElement(Avatar, {
        name: "Ada",
        status: "online",
        statusPosition,
        statusLabel: "Active now",
      }),
    );
    assert.match(html, new RegExp(`asapn-avatar-status-${statusPosition}`));
    assert.match(html, /aria-label="Active now"/);
  }
});

test("AvatarGroup limits visible avatars and renders remaining overflow count", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      AvatarGroup,
      { max: 2, size: "sm", shape: "rounded" },
      React.createElement(Avatar, { name: "Ada Lovelace" }),
      React.createElement(Avatar, { name: "Grace Hopper" }),
      React.createElement(Avatar, { name: "Alan Turing" }),
      React.createElement(Avatar, { name: "Margaret Hamilton" }),
    ),
  );
  assert.match(html, /role="group"/);
  assert.match(html, /aria-label="Avatar group \(4 members\)"/);
  assert.match(html, />AL</);
  assert.match(html, />GH</);
  assert.doesNotMatch(html, />AT</);
  assert.match(html, /asapn-avatar-overflow/);
  assert.match(html, /aria-label="2 more members"[^>]*>\+2</);
  assert.match(html, /asapn-avatar-sm/);
  assert.match(html, /asapn-avatar-rounded/);
  assert.match(html, /asapn-avatar-bordered/);
});

test("getAvatarClassName builds expected class list", () => {
  assert.equal(
    getAvatarClassName({
      size: "2xl",
      shape: "rounded",
      variant: "info",
      bordered: true,
      className: "custom",
    }),
    "asapn-avatar asapn-avatar-2xl asapn-avatar-rounded asapn-avatar-info asapn-avatar-bordered custom",
  );
});
