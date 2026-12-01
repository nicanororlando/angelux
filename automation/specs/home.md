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
