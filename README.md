# Translucid

A translucent glass theme for Obsidian, consolidated from 13 personal snippets.

## Files
- `_source.css` — **the authored source. Edit this**, then rebuild. Contains the
  Style Settings panel and all feature sections (below the `==FEATURES-BELOW==`
  marker).
- `theme.css` — generated output that Obsidian loads. **Do not hand-edit** — it is
  overwritten by every build.
- `_base.css` — theme-owned base glass styles, with existing fixes applied.
- `_excalibrain.css` — theme-owned, scoped Excalibrain styles.
- `_build.ps1` — assembles `theme.css` from these three local source files.
- `manifest.json` — theme metadata.

### Push-down tab bar drag areas
With **Full-width tab bar, expand on hover (push-down)** enabled, drag the window
from the gaps between tabs or the top 10 px of the bar, even when the row is full.
The invisible grab area includes the upper 6 px of the pills. Click below that
strip to select or reorder tabs. The bar and push-down stay at 40 px. **Style Settings → Translucid → Tabs, titlebar & vault →
Tab gap** controls the space between tabs.
The bar slides away after the configured hide delay when you leave the window.
Windows also stops reporting hover over native drag areas, so grab a gap or
the top strip within that delay. Crossing a gap briefly keeps the bar in place.

### Accent colour by element
Open **Style Settings → Translucid → Accent colour by element** and turn on
**Enable accent colours**. Choose where to use the accent from Appearance.
Sidebar icons, titles and text have separate switches for the native sidebars
and Notebook Navigator. Selected items have their own switch. The main switch
keeps the previous **Accent colour everywhere** preference.

### Maps of the Ideaverse
Choose **Match Obsidian** for a frosted map frame and toolbar. The stock plugin
uses a solid canvas to clear previous frames. Transparent map rendering requires
a renderer that clears the canvas when `--tld-map-glass` is set to 1.

### Mobile top bar
Enable **Style Settings → Translucid → Mobile navigation → Top bar gradient blur**
to frost the top mobile navigation bar. Two overlapping passes use curved fades
across the full bar and fade region, building gently from clear at the bottom to
strongest at the top. **Top bar blur strength** controls the blur;
**Top bar fade length** controls how far it fades into the page. Disabled by default.
The effect covers the safe area and follows native bar hiding without changing
button positions, tap targets or the glass sidebar.
For floating navigation, the native bottom fade is applied to page content
instead of its parent, allowing the top blur to defocus text correctly.

## Architecture
The theme is a normal **unlayered** stylesheet. Ordering is by SOURCE POSITION —
the build emits base first, then features, so features override the base:

```
settings (from _source) → base → excalibrain → features (from _source)
```

We deliberately do **not** use CSS `@layer`: a layered theme loses the cascade to
every unlayered snippet and to Obsidian's `app.css`, which caused backgrounds and
transparency to be overridden (image only showing on the ribbon/right sidebar).

- **Features** live in `_source.css` below the `==FEATURES-BELOW==` marker, each
  gated behind a `body.tld-*` class that Style Settings toggles.
- **Base** and **Excalibrain** live in `_base.css` and `_excalibrain.css` in this
  repository and are inserted ahead of the features by the build. No files from
  the `.obsidian/snippets` directory are needed or read.

## Feature toggles
Open **Settings → Style Settings → Translucid**. Each optional feature is a
`class-toggle` that adds a `body.tld-*` class the CSS keys off. Defaults reproduce
the previous snippet setup.

### Bases
Under **Style Settings → Translucid → Bases**, enable frosted backgrounds and
zebra rows for table, cards and list views. Adjust the blur strength and toggle
horizontal and vertical centering independently (centering is off by default).
Choose **Bases zebra direction** for horizontal rows, vertical columns, or both
as a checkerboard or stacked crosshatch bands. Crosshatch fills alternating
whole rows and columns; their intersections stack two tints for a stronger shade.
Horizontal and crosshatch row bands are anchored to the table body's logical
row positions, so scrolling and recycled row elements do not flip their tint.
Frost sits on a stationary layer behind the Bases scroller, reducing blur work
as virtualized rows appear. Bases still controls when new rows and images load.
The other modes use one tint per cell. Cards and lists keep alternating items.
Grouped table titles alternate by group. Sticky column headers follow the
selected zebra direction, including stacked crosshatch shading.
The native inter-group gap stays intact and shares the following group title's
shading, so the space above each heading blends into that header.
Enable **Hide Bases table lines** to remove the grid and outer table borders
while preserving zebra fills, resize handles and active-cell indicators.
Linked aliases center on their visible label while the edit pencil stays at
the cell edge. Use **Bases text size** and **Bases row height** to adjust scale.
The table keeps native scrolling, resizing, editing and selection indicators.

### Notebook Navigator indentation guides
Enable **Style Settings → Translucid → Plugins → Notebook Navigator gradient
zebra guides**, then adjust shading colour and strength. Notebook Navigator's
**Show indent guides** setting must also be enabled. Horizontal gradients fade
across each deeper indentation column and alternate by nesting depth. The first
level stays unshaded, and the plugin's thin lines are suppressed. Gradients fade
across three indentation widths by default; **Navigator gradient length** adjusts
that reach. Deeper gradients overlay shallower ones beneath the labels and icons.
Adjacent depths alternate between the chosen tint and a stronger contrasting
dark tint (light tint in light mode), so nested layers remain distinct when
overlapping. Extra row-level lines from the Calmer Notebook navigator snippet
are suppressed while this option is on.
Row heights, selection and click targets stay intact; RTL fades reverse.

### Extended Base
Support activates automatically when the Extended Base plugin renders its
Notion-style table, list, board or feed views. It uses the existing Bases frost,
zebra, text-size and alignment settings; table views also support row height,
grid-line hiding and all zebra directions. Pill and group colors stay intact.
Image-only table cells have no padding or inline-image baseline gap. Extended
Base covers scale with the column width at their natural aspect ratio, including
while dragging narrower. Native Bases covers fit proportionally inside its
fixed-height rows, allowing empty space instead of cropping. Text cells keep padding.
Enable **Style Settings → Translucid → Bases → Disable Extended Base support**
to keep the plugin's own view styling. No plugin files are modified.

### Layout widths
The **Layout widths** section has sliders for the **Settings modal width**
(Obsidian 1.13 sizes it with `--modal-width`/`--modal-max-width`, stock 90vw
capped at 1100px) and the **Settings sidebar width** — the left navigation
column inside the Settings window (stock: 25% clamped to 200–250px).

### K-Plex compatibility
The **K-Plex** plugin (`k-plex`, view types `k-plex-react-view` / `k-plex-sidepanel-view`)
ships an opaque `#0d1219` app root, `.98/.99` gradient chrome and a gradient vignette
over the plex canvas. With **K-Plex transparent background** on (default), the view
chain is made transparent so the theme background image shows through the graph,
and the topbar, content sidecar, search palette, relation modal, info bubbles and
history bar become frosted glass instead. Node cards keep their own fills.

## Root-cause fixes applied (not band-aids)
- **Checkboxes**: the base `input { background: … }` shorthand wiped the native
  tick. The build excludes `[type=checkbox]/[type=radio]` from those fill rules, so
  native rendering returns. The old `check box tick fix` snippet is gone.
- **Status bar**: no longer hardcodes `right: 460px`; anchored inside the root
  workspace split so it tracks the sidebar's real width. ⚠️ verify in-app.
- **Note embeds**: `note Embed overhaul 2` scoped to `.markdown-embed:not(.image-embed):not(.media-embed)`
  so image/PDF/plugin embeds are untouched.
- **Scrollbars**: frosted/translucent, with an optional active-pane-hover-only mode.

## Rebuild
```powershell
& ".obsidian/themes/Translucid/_build.ps1"
```

## Known v0.1 notes
- **Excalibrain** feature is always-on (scoped to Excalibrain panes). A dedicated
  toggle is deferred because the snippet defines `:root` / `body.theme-light` blocks
  that don't survive simple body-class nesting.
- Requires the **Style Settings** plugin for the gated features to appear.
