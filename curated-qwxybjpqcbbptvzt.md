# Build brief: food
A landing page assembled from 1 reference sections in the Curated archive. 1 reference section from 1 site in the Curated archive, in page order.

You are working in Claude Code. If the `curated` MCP server is connected, call get_section (ids: 446) to see the reference at full size and get_design_system (site_id: 2577) for the extended design.md before you build. If it is not connected, work from the description and the image URL below.

## Page structure
1. **hero** — reference: Hero · saba jam (https://www.sabajamsf.com/), https://curated.design/sections/446/
   Why: The opening: one headline, one line under it, one action.
   Image: https://curated-images.b-cdn.net/objects/81e820316f6904e16221917af7d57e466e6064fa880461459f540e52039a8fc8/1196904f851cf456b80e815a20cd5e042b2cae6ef94bf31989666ea50cef4c6d/retina-v1/detail-image-1600.webp?token=eiW_7faghIhEvD2j_Tee4P8cpNrDbKtUqY0XmvoWaUQ&expires=1797609772

## Design system to build in (from saba jam)
Theme: light. sun-warmed preserves in an editorial pantry, where hand-lettered character meets quiet market simplicity.
Colors: SaBa Olive #978D42 (brand earth tone used for occasional highlighted editorial words and produce-adjacent details.); Jam Tomato #EA553C (warm accent for the word “memory” and fruit-forward editorial emphasis.); Place Blue #6089A1 (cool accent for highlighted editorial language and illustrated/product-adjacent colour.); Award Blue #1990C6 (bright blue appearing in good food award badge artwork.); Paper Cream #F5F1E8 (primary site canvas and product-section surface.); Soft Gray #DEDEDE (subtle neutral fill and low-emphasis interface treatment.); Ink #121212 (primary headlines, navigation, rules, captions, and product prices.); Warm Charcoal #1C1617 (secondary near-black used in dark visual details.).
Type: album-slab-regular for display (or Roboto Slab); circular-book for ui (or DM Sans). A restrained editorial scale centered on a 16px base, with a 32px slab-serif display rather than oversized type.
Spacing: comfortable, base unit 8px, section gap 48px, max width 989px. Radius: product and editorial images 0px, product cards 0px, section and collection boundaries 0px, inputs var(--inputs-radius) (not numerically resolved), input outset treatment var(--inputs-radius-outset) (not numerically resolved), buttons var(--buttons-radius-outset) (not numerically resolved), circular icon controls 50%, pill status treatments 9999px.
Motion: No external motion library is detected; native CSS transitions and Shopify state animations provide restrained interface feedback.

## Task
Build the page in this order. Study each reference before its block; keep each block's layout proportions and hierarchy, and write real copy for the brief above — no lorem ipsum. Use one design system for the whole page (the tokens above), responsive from 360px to 1440px, accessible, with motion that stays subtle and respects prefers-reduced-motion. Return production-ready code in my stack, one component per block.