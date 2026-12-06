import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  getCardClassName,
} from "../dist/index.js";

const VARIANTS = ["default", "bordered", "elevated", "outlined", "interactive"];
const SIZES = ["sm", "md", "lg", "xl"];

test("renders non-interactive card as semantic article without tabindex", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      Card,
      null,
      React.createElement(CardHeader, {
        title: "Card Title",
        description: "Card Description",
        icon: React.createElement("span", null, "IC"),
      }),
      React.createElement(CardContent, null, "Body text"),
      React.createElement(CardFooter, null, "Footer text"),
    ),
  );
  assert.match(html, /^<article /);
  assert.doesNotMatch(html, /tabindex=/);
  assert.match(html, /asapn-card-default/);
  assert.match(html, /asapn-card-md/);
  assert.match(html, /asapn-card-vertical/);
  assert.match(html, /class="asapn-card-title"[^>]*>Card Title</);
  assert.match(html, /class="asapn-card-description"[^>]*>Card Description</);
  assert.match(html, /class="asapn-card-icon"/);
  assert.match(html, /class="asapn-card-content"[^>]*>Body text</);
  assert.match(html, /class="asapn-card-footer"[^>]*>Footer text</);
});

test("supports all 5 card variants, 4 sizes, padding, radius, and horizontal layout", () => {
  for (const variant of VARIANTS) {
    const html = renderToStaticMarkup(React.createElement(Card, { variant }, variant));
    assert.match(html, new RegExp(`asapn-card-${variant}`));
  }
  for (const size of SIZES) {
    const html = renderToStaticMarkup(React.createElement(Card, { size }, size));
    assert.match(html, new RegExp(`asapn-card-${size}`));
  }

  const customHtml = renderToStaticMarkup(
    React.createElement(
      Card,
      {
        orientation: "horizontal",
        padding: "lg",
        radius: "xl",
        title: "Horizontal",
      },
      React.createElement(CardContent, null, "Content"),
    ),
  );
  assert.match(customHtml, /asapn-card-horizontal/);
  assert.match(customHtml, /asapn-card-p-lg/);
  assert.match(customHtml, /asapn-card-radius-xl/);
  assert.match(customHtml, /asapn-card-body-wrap/);
});

test("supports top, bottom, and background image placements", () => {
  const topHtml = renderToStaticMarkup(
    React.createElement(Card, {
      imageSrc: "/top.jpg",
      imageAlt: "Top image",
      imagePosition: "top",
      title: "Top",
    }),
  );
  assert.match(topHtml, /<article[^>]*><img src="\/top\.jpg" alt="Top image" class="asapn-card-media"/);

  const bottomHtml = renderToStaticMarkup(
    React.createElement(Card, {
      imageSrc: "/bottom.jpg",
      imageAlt: "Bottom image",
      imagePosition: "bottom",
      title: "Bottom",
    }),
  );
  assert.match(bottomHtml, /<img src="\/bottom\.jpg" alt="Bottom image" class="asapn-card-media"\/><\/article>$/);

  const bgHtml = renderToStaticMarkup(
    React.createElement(Card, {
      imageSrc: "/bg.jpg",
      imageAlt: "Background",
      imagePosition: "background",
      title: "BG",
    }),
  );
  assert.match(bgHtml, /class="asapn-card-bg-img"/);
  assert.match(bgHtml, /class="asapn-card-bg-content"/);
});

test("renders clickable/interactive card as keyboard-accessible role='button'", () => {
  const html = renderToStaticMarkup(
    React.createElement(
      Card,
      {
        clickable: true,
        title: "Clickable card",
      },
      React.createElement(CardContent, null, "Press Enter or Space"),
    ),
  );
  assert.match(html, /^<div role="button" tabindex="0"/);
  assert.match(html, /asapn-card-interactive/);
});

test("getCardClassName builds expected class list", () => {
  assert.equal(
    getCardClassName({
      variant: "elevated",
      size: "lg",
      orientation: "horizontal",
      padding: "sm",
      radius: "md",
      clickable: true,
      className: "custom",
    }),
    "asapn-card asapn-card-elevated asapn-card-lg asapn-card-horizontal asapn-card-interactive asapn-card-p-sm asapn-card-radius-md custom",
  );
});
