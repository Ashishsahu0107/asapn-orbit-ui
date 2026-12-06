import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Skeleton,
  SkeletonGroup,
  SkeletonText,
  SkeletonCircle,
  SkeletonAvatar,
  SkeletonImage,
  SkeletonButton,
  SkeletonInput,
  SkeletonCard,
  SkeletonList,
  SkeletonTable,
  getSkeletonClassName,
} from "../dist/index.js";

const VARIANTS = ["default", "rectangle", "rounded", "circle", "text"];
const ANIMATIONS = ["none", "pulse", "shimmer", "wave"];
const SPEEDS = ["slow", "normal", "fast"];

test("renders decorative Skeleton hidden from screen readers and supports conditional loading", () => {
  const skHtml = renderToStaticMarkup(
    React.createElement(Skeleton, {
      width: "100%",
      height: "180px",
      variant: "rounded",
      animation: "shimmer",
      radius: 14,
    }),
  );

  assert.match(skHtml, /aria-hidden="true"/);
  assert.match(skHtml, /asapn-skeleton-rounded/);
  assert.match(skHtml, /asapn-skeleton-shimmer/);
  assert.match(skHtml, /width:\s*100%/);
  assert.match(skHtml, /height:\s*180px/);
  assert.match(skHtml, /border-radius:\s*14px/);

  const loadedHtml = renderToStaticMarkup(
    React.createElement(
      Skeleton,
      { loading: false, width: 100, height: 20 },
      React.createElement("span", null, "Loaded"),
    ),
  );
  assert.equal(loadedHtml, "<span>Loaded</span>");

  const disabledHtml = renderToStaticMarkup(
    React.createElement(Skeleton, { animation: "pulse", disabled: true }),
  );
  assert.match(disabledHtml, /asapn-skeleton-none/);
  assert.doesNotMatch(disabledHtml, /asapn-skeleton-pulse/);
});

test("supports all variants, animations, speeds, and SkeletonText line counts", () => {
  for (const variant of VARIANTS) {
    const html = renderToStaticMarkup(React.createElement(Skeleton, { variant }));
    assert.match(html, new RegExp(`asapn-skeleton-${variant}`));
  }

  for (const animation of ANIMATIONS) {
    const html = renderToStaticMarkup(React.createElement(Skeleton, { animation }));
    assert.match(html, new RegExp(`asapn-skeleton-${animation}`));
  }

  for (const speed of SPEEDS) {
    const html = renderToStaticMarkup(React.createElement(Skeleton, { speed }));
    assert.match(html, new RegExp(`asapn-skeleton-speed-${speed}`));
  }

  const textHtml = renderToStaticMarkup(
    React.createElement(SkeletonText, { lines: 4, lastLineWidth: "65%", animation: "pulse" }),
  );
  assert.equal((textHtml.match(/class="asapn-skeleton asapn-skeleton-text /g) ?? []).length, 4);
  assert.match(textHtml, /width:\s*65%/);

  assert.equal(
    getSkeletonClassName({
      variant: "circle",
      animation: "wave",
      speed: "fast",
      inline: true,
    }),
    "asapn-skeleton asapn-skeleton-circle asapn-skeleton-wave asapn-skeleton-speed-fast asapn-skeleton-inline",
  );
});

test("renders accessible SkeletonGroup and composite presets", () => {
  const groupHtml = renderToStaticMarkup(
    React.createElement(
      SkeletonGroup,
      { loading: true, loadingLabel: "Loading user profile" },
      React.createElement(SkeletonAvatar, { size: "lg" }),
      React.createElement(SkeletonCircle, { size: 32 }),
    ),
  );
  assert.match(groupHtml, /role="status"/);
  assert.match(groupHtml, /aria-busy="true"/);
  assert.match(groupHtml, /Loading user profile/);
  assert.match(groupHtml, /width:\s*48px/);
  assert.match(groupHtml, /width:\s*32px/);

  const cardHtml = renderToStaticMarkup(
    React.createElement(SkeletonCard, { hasImage: true, hasAvatar: true, hasFooter: true }),
  );
  assert.match(cardHtml, /class="asapn-skeleton-card"/);
  assert.match(cardHtml, /aria-busy="true"/);

  const listHtml = renderToStaticMarkup(React.createElement(SkeletonList, { items: 3 }));
  assert.equal((listHtml.match(/asapn-skeleton-list-item/g) ?? []).length, 3);

  const tableHtml = renderToStaticMarkup(
    React.createElement(SkeletonTable, { rows: 2, columns: 3, hasHeader: true }),
  );
  assert.equal((tableHtml.match(/asapn-skeleton-table-row/g) ?? []).length, 3);

  const controlsHtml = renderToStaticMarkup(
    React.createElement(
      "div",
      null,
      React.createElement(SkeletonImage, { height: 120 }),
      React.createElement(SkeletonButton, { size: "lg" }),
      React.createElement(SkeletonInput, { size: "sm" }),
    ),
  );
  assert.match(controlsHtml, /height:\s*120px/);
  assert.match(controlsHtml, /height:\s*44px/);
  assert.match(controlsHtml, /height:\s*30px/);
});
