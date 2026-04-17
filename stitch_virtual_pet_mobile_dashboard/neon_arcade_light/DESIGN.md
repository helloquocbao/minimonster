# Design System Document: The Neon-Editorial Framework

## 1. Overview & Creative North Star: "The Pristine Arcade"
This design system moves away from the expected "dark mode" gaming trope, reimagining the arcade aesthetic through a high-end editorial lens. Our Creative North Star is **"The Pristine Arcade"**—a space that feels like a boutique gallery dedicated to digital culture.

Instead of heavy glows and dark grids, we utilize an expansive light-mode canvas where neon accents are used as "digital ink." We break the standard "box-and-line" template by using **intentional asymmetry** and **tonal layering**. Elements should feel like they are floating in a pressurized, clean environment. By leveraging generous whitespace and sophisticated depth, we ensure the "playful" gaming energy feels premium, intentional, and curated.

---

## 2. Colors & Surface Logic

Our palette utilizes high-chroma accents against a sophisticated neutral foundation. The goal is "vibrancy without fatigue."

### The "No-Line" Rule
**Explicit Instruction:** Designers are prohibited from using 1px solid borders to define sections. Boundaries must be established through:
1.  **Tonal Shifts:** Placing a `surface-container-low` section against a `background` surface.
2.  **Negative Space:** Using the spacing scale to create "invisible" gutters.

### Surface Hierarchy & Nesting
Treat the UI as a physical stack of semi-transparent layers. 
- **Lowest Tier (`surface-container-lowest` / #ffffff):** Use for primary interactive cards or modals to make them "pop" against the grey background.
- **Base Tier (`background` / #f6f6f8):** The canvas for the entire experience.
- **Nesting:** When placing a container inside another, always shift the tier. For example, a search bar (lowest) inside a header (low) creates depth without clutter.

### The "Glass & Gradient" Rule
To elevate the gaming aesthetic, use **Glassmorphism** for floating elements (like navigation bars or tooltips). 
- **Token:** Use `surface` colors at 70% opacity with a `24px` backdrop-blur.
- **Signature Textures:** For primary CTAs, apply a linear gradient from `primary` (#8800de) to `primary_container` (#c683ff) at a 135-degree angle. This provides a "soul" to the UI that flat hex codes cannot achieve.

---

## 3. Typography: The Modern Tech Serif
We use **Space Grotesk** exclusively. Its geometric quirks provide the "tech" feel, while our editorial scale provides the "luxury" feel.

- **Display (L/M/S):** Used for hero moments. Tracking should be set to `-0.02em` to feel tighter and more "designed."
- **Headline (L/M/S):** Used for section starts. These should often be paired with a `primary` or `tertiary` color to anchor the page.
- **Body (L/M/S):** High readability. Use `on_surface_variant` (#5a5c5d) for secondary body text to reduce visual noise.
- **Label (M/S):** Always uppercase with `0.05em` letter spacing for a "technical spec" look.

The hierarchy communicates brand identity by treating every screen like a magazine spread—large, bold headlines contrasted against precisely aligned, small-scale labels.

---

## 4. Elevation & Depth: Tonal Layering

We reject the "heavy drop shadow." Depth is a whisper, not a shout.

- **The Layering Principle:** Achieve lift by stacking. A `surface-container-highest` element sitting on a `surface` background is the primary method of separation.
- **Ambient Shadows:** When a float is required (e.g., a primary button or a modal), use a shadow with a 32px blur, 0px spread, and 4% opacity using the `on_surface` color. It should feel like an ambient occlusion shadow in a 3D engine.
- **The "Ghost Border" Fallback:** If accessibility requires a stroke, use the `outline_variant` (#acadaf) at **15% opacity**. This creates a "ghost" edge that defines the shape without breaking the editorial flow.
- **Corner Radii:** Follow the Roundedness Scale strictly. Use `lg` (1rem) for containers and `full` for interactive chips to maintain the playful-yet-modern gaming vibe.

---

## 5. Components

### Buttons
*   **Primary:** Gradient fill (`primary` to `primary_container`), `on_primary` text. `full` rounded corners. Subtle ambient shadow on hover.
*   **Secondary:** `secondary_container` fill with `on_secondary_container` text. No shadow.
*   **Tertiary:** No fill. `primary` text. Use for low-emphasis actions like "Cancel" or "Back."

### Chips (Gaming Tags/Filters)
*   Use `surface_container_high` as the base.
*   Active state: `tertiary` (#b60051) background with `on_tertiary` text.
*   Shape: `full` (pill-shaped).

### Input Fields
*   **Surface:** `surface_container_low`. 
*   **Focus State:** A `primary` ghost border (20% opacity) and the cursor/caret in `primary`.
*   **Error:** Background shifts to `error_container`, text to `on_error_container`.

### Cards & Lists
*   **Forbidden:** Divider lines. 
*   **Method:** Separate list items by alternating between `surface` and `surface_container_low`, or simply use 16px of vertical whitespace.
*   **Interactive Cards:** On hover, shift the background from `surface_container_lowest` to `surface_bright` and increase the ambient shadow slightly.

### Additional Signature Components
*   **The "Progress Pulse":** A thin, 2px linear progress bar using a `secondary` to `secondary_fixed` gradient, used at the top of cards to indicate loading or "level" status.
*   **Neon Pips:** 4px circles using `tertiary` colors to indicate "New" or "Live" status, placed asymmetrically in the corner of components.

---

## 6. Do's and Don'ts

### Do:
*   **Do** use asymmetrical layouts. Push a headline to the far left and the body text to a narrow column on the right.
*   **Do** use `surface-container` shifts to define "Zones" of the app.
*   **Do** ensure `Space Grotesk` has enough breathing room; it is a "loud" font and needs air.

### Don't:
*   **Don't** use black (#000000) for text. Use `on_surface` (#2d2f31) to maintain the premium, soft-tech look.
*   **Don't** use 100% opaque borders. They make the UI look like a legacy enterprise app.
*   **Don't** use heavy glows. We are creating "Pristine Arcade," not a dark alley. Stick to subtle shadows and vibrant fills.
*   **Don't** overcrowd. If a screen feels busy, increase the whitespace by 1.5x.