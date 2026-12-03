# Home page test plan

**Seed:** `seed.spec.ts`
**Product context:** `../.agent-os/product/mission-lite.md`

## 1. Home page

### 1.1 Document metadata

**File:** `ui/home-metadata.spec.ts`
**Tags:** `@regression @readonly`

1. Open `/`.
2. Expect a non-empty page title.
3. Expect `<html lang="es">`.

### 1.2 Desktop navigation scrolls to a section

**File:** `ui/home-navigation.spec.ts`
**Tags:** `@regression @readonly`

1. Open `/` on a desktop viewport.
2. In the banner's "Principal" navigation, click the first link.
3. Expect the URL to end with that link's anchor and the target section to be in the viewport.

### 1.3 Interactive examples and process steps

**File:** `ui/home-sections.spec.ts`
**Tags:** `@regression @readonly`

1. Open `/`.
2. In "Casos de uso", expect six example tabs with the first selected and one visible panel.
3. Click the third tab: it is selected and its panel shows. Press ArrowLeft: the second tab is focused and selected, and still one panel shows.
4. In "Cómo trabajamos", expect four steps, each with its number (1-4) centered over its card, on desktop and mobile.
