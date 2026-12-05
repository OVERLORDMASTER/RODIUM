# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

static HTML/CSS/JavaScript; delegated to the builder; deploy target is GitHub Pages.

## Users

People who want to browse RODIUM's perfume catalog from a phone or desktop and prepare a purchase request for WhatsApp.

## Product Purpose

RODIUM publishes a consolidated perfume catalog so a visitor can find a fragrance, select quantities, and send the order to the store in WhatsApp. Success means a visitor can move from search to a complete, understandable order without registration or checkout friction.

## Positioning

The product's useful mechanism is a lightweight catalog that unifies two supplied catalog sources into one category-aware list while keeping ordering conversational through WhatsApp.

## Operating Context

The catalog is read as a quick reference on mobile, often while a person is deciding between fragrances. The source material is a ZIP of catalog screenshots and a supplied Rodium logo. Orders leave the page through a `wa.me` link.

## Capabilities and Constraints

- Categories are exactly Dama, Caballero, and Unisex.
- Search matches visible perfume names and brands.
- A plus button adds an item; the bottom floating cart adjusts quantities and removes items.
- The WhatsApp order includes category, visible name, brand, and quantity.
- There is no database, inventory sync, login, payment, or invented pricing/availability.
- Duplicate entries are merged only when name and category clearly match; the same name in different categories remains separate.
- Recipient number is `04264017572` and is encoded as `584264017572` for WhatsApp.

## Brand Commitments

- The name is `RODIUM` in uppercase.
- The supplied logo is the source of truth for the identity asset.
- The interface uses the logo's deep green-petroleum and warm peach/gold tones.
- Copy remains direct and Spanish-language.

## Evidence on Hand

- Catalog source: `C:\Users\OVERLORD\Downloads\WhatsApp Unknown 2026-12-05 at 16.20.00.zip`.
- Logo source: `C:\Users\OVERLORD\AppData\Local\Temp\codex-clipboard-3a1434cb-302b-477f-8169-1c8b3c9486c1.png`.
- No stable prices, inventory quantities, product photography, or fragrance notes were supplied; the site must not fabricate them.

## Product Principles

- Find the fragrance quickly.
- Keep catalog facts faithful to the supplied source.
- Make the order readable before it leaves the site.
- Preserve the category context through search, cart, and WhatsApp.

## Accessibility & Inclusion

The site must support keyboard focus, visible focus states, meaningful labels for icon buttons, touch targets of at least 44px, mobile layouts without horizontal scrolling, and reduced-motion preferences.

