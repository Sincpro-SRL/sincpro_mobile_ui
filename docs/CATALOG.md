# Component catalog — `@sincpro/mobile-ui`

> Grouped by the Storybook taxonomy (Foundations / Components / Patterns).
> Import: `import { Display } from "@sincpro/mobile-ui/Display"` (namespace) unless a subpath is noted.

The [manifesto](./MANIFESTO.md) defines the permanent objective: composable behavior and
customizable presentation, with original defaults preserved. A missing styling/content
hook is an API limitation, not a reason to require a fork or a new visual system.

## Foundations

| Piece      | Import         | What it is                                                                                                         |
| ---------- | -------------- | ------------------------------------------------------------------------------------------------------------------ |
| Theme      | `…/theme`      | `DEFAULT_THEME`, `DEFAULT_DARK_THEME`, `useTheme()`, `setActiveTheme`, `defineTheme`, `themeToVars`, `theme` const |
| Tokens     | `…/tokens`     | `motion` (duration/easing/spring). zIndex/opacity are preset classes                                               |
| Typography | `…/Typography` | `Typography.Text`, `Typography.Heading`                                                                            |
| Icons      | `…/Display`    | `Display.Icon`, `IconName`, `ICON_MAP`: SF Symbols on iOS, Material on Android; branding SVGs separately           |
| Primitives | `…/primitives` | `Box`, `Row`, `Stack`, `Pressable`, `Spacer`, `AspectRatio`, `BaseButton`                                          |

## Components

### Typography

`Typography.Text`, `Typography.Heading`, `Typography.SelectableText`.
`SelectableText value` uses a read-only multiline native control with range handles and no
keyboard, preserving configured fonts and tokens. Use it for passages where selecting a
fragment matters. On iOS, `Text selectable` only offers full-paragraph copying.
`variant="bodyReadable"` opts Text/SelectableText into 17-point body text with live configured
fonts and system scaling. Legacy `body` remains 14.

### Actions

`Actions.Button` (variants primary/cta/secondary/outline/…), `Actions.IconButton`, `Actions.FAB`, `Actions.Dock`, `Navigation.AppBar.Action`.
`confirm` uses native Alert and needs no provider. Rich confirmation content uses
`Dialog.Confirmation` or the explicitly mounted `ConfirmationProvider`.

Recommended action hierarchy: `primary` for the task's main action, `secondary` for its
alternative, `link` for a quiet action and `outlineDanger` for an explicit destructive
alternative. Existing variants are retained; `primary` and `cta` share the same styling.
Buttons are 48 points tall with multiline/scaled text by default. Supply an accessible name
for icon-only actions; the `accessibleSizing` prop was removed in v2.

| Need | Use |
|---|---|
| Labeled action | `Actions.Button` |
| Icon-only action in a toolbar, header, carousel or over a brand surface | `Actions.IconButton` (ghost by default; the icon takes the ink of its fill, `iconColor` overrides it) |
| Square icon-only partner of a `Button` (same 48 height, same variants) | `Actions.Button.Icon` |
| Icon action inside a list row | `ListViewV2.Content.Row.ActionButton` (pass `accessibilityLabel`) |
| Screen-level create action | `Actions.FAB` |
| Filter toggle | `Actions.FilterButton` (same chip as list and search filters) |

`IconButton` sizes are what you see (small 32, medium 40, large 48); the touch target always
reaches 48 points through `hitSlop`. `Display.CircleButton` is a decorative icon badge (no
`onPress`), not an action.

`FilterButton` renders the one filter chip of the DS (compact, `bodySmall`, 48-point target
through `hitSlop`); `variant` is kept for compatibility. `FilterButtonGroup
layout="scroll|wrap"` adds horizontal scrolling or wrapping; the default remains a row.
`Actions.Dock` defaults to a fixed bottom bar with a primary action and optional summary.
Press “Más opciones” to reveal secondary content in the canonical Expo sheet.
Expansion delegates gestures, Back and native presentation to `Dialog.Sheet`; use
`snapPoints` for detents and `dismissible` to control native dismissal.
`expanded` / `onExpandedChange` support host control; `defaultExpanded` initializes
uncontrolled state. The app must provide `SafeAreaProvider`. Keep collapsed fixed placement
outside scroll views and reserve space below list content. `placement="footer"` reuses
`FormViewV2.Footer`'s layout. Slots remount when moving between the screen and modal:
keep drafts and submission state in the host.
See [migration and adoption order](MOBILE_UX_MIGRATION.md).

### Inputs (`Form`)

Use `Form.PickerField` to choose or inspect a related record. `Form.MultiSelect`
supports opt-in batch edits of filtered local choices via `bulkActions`.
For a collection inside a form, use `Form.LineItems` with a summary per item,
optional quick controls and a footer. `Form.LineItems.Row` works independently.
See [collection editing and pending changes](./UX-PATTERNS.md#líneas-de-un-formulario).

Compose long forms with `Form.Sections.Root`, `.Index`, `.Summary` and `.Panel`.
The index opens a sheet, the summary activates the panel before requesting field focus,
and hidden panels keep drafts. Use `useFormSections()` for a custom index. Mount
`Form.DirtyActions` inside the existing sticky footer only while edits are pending.
See [record composition](./UX-PATTERNS.md#fichas-con-varias-secciones).

`Input` (`look`: `card` | `outline`; `secure`), `Select`, `Switch`, `Checkbox`, `RadioButton`, `Dropdown`, `MonetaryInput`, `QuantitySelector`, `FractionalQuantityInput`, `PinInput`, `Slider`, `DatePicker` (Expo native picker), `SearchHistory` (recent searches), `Controlled*` (react-hook-form).
Action filters live in `Actions`, search in `Navigation`.

Single choice looks and behaves the same on Android and iOS. `Select`, `RadioButton`,
`PickerField` and the options of `Dialog.EditValue` render one `ChoiceRow`: the DS radio mark,
a 48-point target, the whole label (it wraps, never truncates) and `radio` semantics. Few
options use the bordered `card` rows (`Select`, `RadioButton`); long or searchable lists use
`list` rows with dividers (`PickerField`, `EditValue`). `Select` applies an option on tap.
`DatePicker` keeps each platform's native calendar: the Material dialog on Android, and on iOS
a sheet that opens the inline calendar whole (one 90% detent; the time wheel uses 60/90).

Every field shares one box and one label: 48 points tall (the `outline` access-form look is 44),
`rounded-lg`, `border-input`, card surface without shadow, and a `bodySmall` semibold label
(`outline` keeps its `bodyLarge` label). Typed text uses the `body` face of the configured
fonts through `Form/input-text` (`inputTextStyle()`); a contract test makes every DS
`TextInput` use it.

### Data Display (`Display`)

`Display.Attachments` shows a bounded preview and opens the full list in a sheet.
Use `.Row` or `.Thumbnail` separately for a single file. Transfer state belongs to the
host, and actions receive the original file. See [attachments](./UX-PATTERNS.md#adjuntos-y-transferencias).

`Carousel` provides previous/next actions and a localized page label for short
collections. `index`/`onIndexChange` support controlled navigation, including restoring
rejected native swipes. Measured end spacing supports narrow cards and the final snap.
`renderControls` receives validated navigation actions; it owns the custom controls'
names/disabled states. Root native props, content/item/dot styles and text props keep
the appearance open. Snap geometry belongs to `itemWidth`/`gap`, not `itemStyle`.
It is a ScrollView, not a replacement for large virtualized lists.

`Card`, `Chip`, `Tag`, `Badge`, `Avatar`, `AvatarGroup`, `Accordion`, `ListItem`, `KeyValue`, `AmountSummary`, `DataTable`, `Stat`, `StatCard`, `Rating`, `SwipeableRow`, `SectionHeader`, `Timeline`, `Image`, `Carousel`, `Tooltip`, `StatusDot` (presence), `Divider`, `Monetary`, `Date` (variants `inline`/`withIcon`/`pill` + `relative`), `CopyableText`, `CountRecords`, `Logo`, `Icon`, `IconBadge` (icon + count/dot).

Pills share one label: `Badge` (status, semibold; `StatusBadge` maps domain states to it),
`Chip` (tone, selectable or removable) and `Tag` (metadata with dot or leading icon) render
their label in the DS font. Selecting a `Chip` never resizes it. Every notification count
(`IconBadge`, `AppBar.Action badge`, `BottomNav` items, `QuickActions`, `MenuButton badge`)
is the same 18-point `CountBadge`, capped at `99+`. `MenuButton` presets `active`/`inactive`/`new`
render `Badge` success/warning/accent. Pills read 12/16 by default; `textVariant` takes any
typography variant when a screen needs another size.

Group titles (`MenuSection`, `ListGroup`, `FormViewV2.Content.Group`, `QuickActions`) are one
uppercase caption in secondary ink, announced as a header; `SectionHeader variant="group"` draws
it, the other variants keep the section heading. Group footers are a tertiary caption.

`Navigation.SearchBar` (and `ListViewV2.Header.Search`) types at 17 (`bodyReadable`), the size of
the native iOS search field; `textVariant="body"` matches the other fields on dense screens.

`CopyableText` presents short values as tap-to-copy text with a familiar copy icon,
pending spinner and transient checkmark without layout shift. `selectable` preserves native
selection of longer text and separates the full-copy action; failures remain visible/retryable
and results are announced. `KeyValue copyable` requires a string or number and forwards
`selectable`; `align="auto"` stacks on narrow screens or enlarged text.
`SectionHeader` exposes header semantics.
`AmountSummary.Root` composes `Row` and `Total` using `Display.Monetary`; set the currency
at the root or per row. It presents values only—calculations, business labels and status
remain in the consuming app. `KeyValue copyable` already covers copying identifiers and
other scalar fields; do not build a second copy control for those rows.

`ListGroup` groups short settings/data lists using a title, optional description/action/footer,
one inset surface or `surface="plain"`, and hairline separators between direct children.
No shadows or per-row cards. Customize `className`, `contentClassName`, slots,
`separators`, `headerProps` and `footerTextProps`; colors inherit existing theme variables.
Default header is 16 points, description/footer 13, preserving distinct reading roles.
Use one direct child per row; a Fragment counts as one child, not a list of rows.
Use FlatList/SectionList for large collections, not this non-virtualized wrapper.

`ListItem variant="mobile"` opts into regular 14-point titles/values, 13-point help, wrapping, 48-point
actions and tonal press highlighting instead of opacity/scale feedback. `value`, `disabled`,
`accessibilityHint` and `layout="auto|row|stacked"` support navigation/settings rows.
Auto stacks accessories below text on screens under 360 points or font scales above 1.3;
choose stacked explicitly for narrow embedded containers. A trailing control belongs in
a row without `onPress`. Existing legacy ListItem defaults stay unchanged.
`density="comfortable"` explicitly selects the earlier 17/16-point mobile presentation.
Container `style` and `titleTextProps`/`subtitleTextProps`/`valueTextProps` allow local fonts,
sizes, colors and weight without replacing interaction logic.
Mobile rows omit their own dividers so ListGroup can manage them; `showDivider` explicitly
enables a standalone row divider when needed.
`SectionHeader variant="mobile"` uses the same reading variant.
Header title/subtitle text props can override its type roles; header semantics stay intact.
Group `style`, `contentStyle` and `separatorStyle` expose local spacing, shape and separators.
Header `style`, `contentStyle`, `actionStyle` and `actionTextProps` expose its layout and action.
`Foundations/Typography` includes compact/comfortable hierarchy examples with identical content.
Icons without an explicit color follow live theme changes; consumer-supplied colors/custom
icon renderers retain control.

`CopyableText` presents short values as tap-to-copy text with a familiar copy icon,
pending spinner and transient checkmark without layout shift. `selectable` preserves native
selection of longer text and separates the full-copy action; failures remain visible/retryable
and results are announced. `KeyValue copyable` requires a string or number and forwards
`selectable`; `align="auto"` stacks on narrow screens or enlarged text.
`SectionHeader` exposes header semantics.

`ListGroup` groups short settings/data lists using a title, optional description/action/footer,
one inset surface or `surface="plain"`, and hairline separators between direct children.
No shadows or per-row cards. Customize `className`, `contentClassName`, slots,
`separators`, `headerProps` and `footerTextProps`; colors inherit existing theme variables.
Default header is 16 points, description/footer 13, preserving distinct reading roles.
Use one direct child per row; a Fragment counts as one child, not a list of rows.
Use FlatList/SectionList for large collections, not this non-virtualized wrapper.

`ListItem variant="mobile"` opts into regular 14-point titles/values, 13-point help, wrapping, 48-point
actions and tonal press highlighting instead of opacity/scale feedback. `value`, `disabled`,
`accessibilityHint` and `layout="auto|row|stacked"` support navigation/settings rows.
Auto stacks accessories below text on screens under 360 points or font scales above 1.3;
choose stacked explicitly for narrow embedded containers. A trailing control belongs in
a row without `onPress`. Existing legacy ListItem defaults stay unchanged.
`density="comfortable"` explicitly selects the earlier 17/16-point mobile presentation.
Container `style` and `titleTextProps`/`subtitleTextProps`/`valueTextProps` allow local fonts,
sizes, colors and weight without replacing interaction logic.
Mobile rows omit their own dividers so ListGroup can manage them; `showDivider` explicitly
enables a standalone row divider when needed.
`SectionHeader variant="mobile"` uses the same reading variant.
Header title/subtitle text props can override its type roles; header semantics stay intact.
Group `style`, `contentStyle` and `separatorStyle` expose local spacing, shape and separators.
Header `style`, `contentStyle`, `actionStyle` and `actionTextProps` expose its layout and action.
`Foundations/Typography` includes compact/comfortable hierarchy examples with identical content.
Icons without an explicit color follow live theme changes; consumer-supplied colors/custom
icon renderers retain control.

### Rows — which one to use

All rows share the surface `flex-row items-center px-4 py-3`, 48-point targets, and pressable
feedback without NativeWind interop on React Native `Pressable` (contract-tested).

| Row                         | Shape                                                                                                  | Use it for                                                         |
| --------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| `Display.ListItem`          | Slot props: `leading`, `title`, `subtitle`, `value`, `trailing`, `chevron`                             | Settings, menus, detail rows. **The default row.**                 |
| `ListItem variant="mobile"` | Same slots; wraps text, stacks the value at large font, pressed background                             | Mobile-first screens and `ListGroup` sections                      |
| `ListViewV2.Content.Row`    | Compound children: `Avatar`, `Content`, `Title`, `Subtitle`, `Footer`, `Actions`                       | Custom list rows with footer or inline actions                     |
| `Navigation.RowItem`        | `IRowItem` (`rowTitle`, `rowSubtitle`), drawn exactly like `Content.Row`                               | The default row `ListViewV2` draws without a renderer              |
| `Display.KeyValue`          | `label` + `value`, row or stacked, `copyable`                                                          | Read-only facts of a record                                        |
| `Display.SwipeableRow`      | Wrapper with left/right actions and `visibleActions`                                                   | Any row above that also needs swipe actions                        |
| `Display.MenuButton`        | Settings row: icon component, label, description, `value`, `badge`, `toggle`, `loading`, swipe actions | Settings and menu screens, usually inside `Navigation.MenuSection` |

Data rows (`Content.Row`, `RowItem`) title in `body` semibold; settings rows (`ListItem`,
`MenuButton`) label in `body` regular; secondary text is `bodySmall` secondary everywhere. Rows
divide with `border-b border-border-default`, and navigational rows end in the same native
chevron (`next`, 10 points, tertiary). `Navigation.MenuSection` versus `Display.ListGroup`
(bordered card with shadow and an uppercase caption title, versus an inset card with a
`SectionHeader`) is still a visual decision (see the plan).

Screen readers: an actionable row is **one** button that reads label, detail, value and badge. A
`MenuButton` with `toggle` leaves the row transparent so the named `Switch` is reachable.

### Tiles — which one to use

| Tile                   | Shape                                                        | Use it for                       |
| ---------------------- | ------------------------------------------------------------ | -------------------------------- |
| `Display.MenuCard`     | Card with a circled icon and a 2-line label; `size` sm or md | A module launcher tile           |
| `Display.MenuGrid`     | Wrapping grid of `MenuCard` (2 columns md, 3 columns sm)     | Home screens of modules          |
| `widgets/QuickActions` | Horizontal scroller of 52-point icon circles with a badge    | Shortcuts above a feed or a list |

All tiles are buttons named by their label (`QuickActions` adds the badge).

### Amounts and figures — which one to use

| Component               | Shape                                              | Use it for                        |
| ----------------------- | -------------------------------------------------- | --------------------------------- |
| `Display.Monetary`      | Symbol + amount inline (`1.234,50`), Text variants | Any amount in a row or a detail   |
| `Display.PriceTag`      | Price, struck original price and `-N%` badge       | Catalog and cart prices           |
| `Display.AmountSummary` | Labelled lines with a total                        | Totals of a document              |
| `Display.Stat`          | Big value over a caption, no surface               | Figures inside a header or a card |
| `Display.StatCard`      | Card with label, value, icon and delta             | Dashboards                        |

All amounts go through `utils/monetary` `formatTwoDecimals`: one shared formatter, decimal
half-up rounding (`Big`). Dates go through `utils/intl` `dateTimeFormat`, which shares one
`Intl.DateTimeFormat` per locale and options. Never build an `Intl` formatter inside a render.

### Charts (`…/Charts`)

`import { Charts } from "@sincpro/mobile-ui/Charts"`. Charts are outside the root barrel and
every category barrel, so an app that shows no chart never bundles them. They draw with
`react-native-svg`, which the design system already requires: no extra dependency.

| Need                                              | Use                       |
| ------------------------------------------------- | ------------------------- |
| One number that matters                           | `Display.Stat` / StatCard |
| Magnitudes per category (sales per month)         | `Charts.Bar`              |
| Several series per category, or parts per bar     | `Charts.Bar stacked`      |
| Change over time (daily collections)              | `Charts.Line` (`area`)    |
| Parts of one whole (sales per channel), ≤ 6 parts | `Charts.Donut`            |

Data is engine-neutral: `series: { name, data: { key, value }[], color? }[]` for bars and
lines, `data: { key, value }[]` for the donut. `null` is a missing value: a line breaks
there, a bar is not drawn. Every chart takes `label` (its accessible name), `formatValue`,
`onSelect(key | null)`, `loading` (keeps the previous chart dimmed) and `emptyLabel`.

- **Reading values.** A tap or a horizontal drag selects the nearest category; a vertical
  drag keeps scrolling. The readout above the plot shows the selected (or latest) values.
  Screen readers hear every value in the label and step through categories as an
  adjustable control. A value never lives only in a color.
- **Color.** A validated eight-slot palette (`CHART_SERIES_LIGHT` / `CHART_SERIES_DARK`)
  follows the theme's surface. A brand sets its own with `theme.chart.series`, after
  checking color blindness and contrast against `bg.card`. Pass `color` on a series when
  series come and go, so each keeps its color. No dual axes: two measures of different
  scale are two charts.
- **Renderers.** The charts compute the geometry (SVG paths), selection and accessibility; a
  renderer only paints. `registerChartRenderers({ line: SkiaLineRenderer })` swaps one at
  startup (for very long series), `null` restores the built-in one. The renderer props
  (`BarRendererProps`, `LineRendererProps`, `DonutRendererProps`) are the contract.

### Commerce (`Display`)

`Display.Image` uses Expo Image and its original icon-only fallback. Expo callbacks,
accessible names, `containerStyle` and `renderError(retry)` are available without replacing
loading behavior. Changing the source resets success/failure/loading; equivalent source
objects preserve state. A retry reloads the same source. Errors log and notify `onError`.
`style` continues to customize the image itself; `containerStyle` styles its frame.

`Display.ExpoImage` is the common direct renderer, also exported by `…/Display/ExpoImage`.
Install the required `expo-image` peer in the host with `npx expo install expo-image`.
It forwards Expo Image props: `cachePolicy`, `recyclingKey`, `placeholder`, `contentFit`,
`allowDownscaling`, events and styles, plus NativeWind `className`.
Defaults remain Expo disk caching and no transition. Explicit transitions, animated image
autoplay and SF Symbol effects respect live Reduce Motion. Errors log and notify `onError`;
error/retry UI and cache/privacy policy belong to the host. Set `cachePolicy="none"` where
persistence is inappropriate. Do not prefetch an entire collection or force memory caching.
v2 migrates logos, product/media thumbnails, stories, splash logos and empty illustrations
to this renderer. `resizeMode` is replaced by `contentFit`; events use Expo payloads, not
`nativeEvent`. Recycling identity defaults to the source identity, including native shared
image references without serializing them. SVG texture images retain their SVG renderer.
See [migration v2](./MIGRATION-V2.md).

`PriceTag`, `ProductCard`.

### Media & Social (`Display`)

`MediaCard`, `MediaEmbed`, `Story`, `StoryTray`, `StoryViewer`.

### Feedback (`Feedback`)

`Loading`, `Spinner`, `Skeleton`, `Progress`, `ProgressCircle`, `Banner`, `Empty`, `EmptyState`, `Error`, `PermissionCard`, `SplashScreen`, `ErrorBoundary`, `ToastProvider` + `useToast` (info/success/warning/danger/**loading**/**promise**) with composable `Toast` slots, a custom render callback, and upward/downward swipe dismissal.

`Skeleton`, `Progress` (indeterminate), `Spinner` and `Loading` respect the live system
Reduce Motion preference. `animated={false}` explicitly opts out; `true` never overrides
the system setting. Indicators start static until the asynchronous preference is known;
lookup failures warn and leave motion disabled. Skeletons remain hidden from screen readers.
Static loading indicators retain their shape and busy semantics, not an invented percentage.
RN sheet/selection transitions, modal overlays, carousel navigation, dock, menus,
accordion and toast now also follow the live setting. Gestures remain usable.
The shared preference store makes one native request/listener for active consumers,
ignores stale queries, and releases the listener after the last consumer leaves.
This is not a system-wide motion certification, especially for custom renderers or
the optional native Sheet engine.
`useReducedMotion` is available from `…/Feedback` for other host-owned animations.

`DomainSplashScreen` waits for real loading completion and `minDuration`, never inventing
a percentage or hiding while `isLoading` remains true. Children stay mounted with input/
accessibility blocked under the overlay. Completion is once per cycle with timer/animation
cleanup. `renderLoading`, root/overlay styles and native test ID customize presentation.
`Toast.Root`, `Toast.Action` and `Toast.Close` expose native props/styles; default temporary
toasts include a visible close alternative and Escape dismissal. Theme and transitions
update live. Custom toast renderers own their close alternative.

Use `action` for one inline button or `actions` for a wrapping row below the message.
Grouped buttons dismiss before calling the handler so it can show a new toast with
the same id. With `show` or `update`, setting either option replaces the previous
buttons. Omitting both preserves them. Pass `actions: []` to clear them. If both are
provided, `actions` wins. A custom `render` owns all content.

```tsx
toast.danger("Check the printer connection.", {
  id: "print",
  duration: 8000,
  actions: [
    { label: "Retry", onPress: retry },
    { label: "Change printer", onPress: selectPrinter },
  ],
});
```

`Spinner` uses `text` as its accessible name (fallback "Cargando"); `accessibilityLabel`
overrides it. `Loading` forwards that name, `animated` and `testID` to its indicator.
Both progress shapes accept `accessibilityLabel`, `accessibilityHint`, native view props,
`className` and `style`. Progress accepts `indicatorClassName` / `indicatorStyle` independently
of the track. Values remain fractions from 0 to 1; finite out-of-range values clamp.
Non-finite determinate values throw a descriptive RangeError rather than rendering invalid
geometry or announcing NaN. Indeterminate Progress omits the percentage and exposes busy.
Spinner and ProgressCircle default colors follow live theme changes; explicit colors stay
consumer-controlled. No automatic live announcements on every progress update.

### Navigation (`Navigation`)

`Navigation.Pager` requests one-based positions via `onChange`. Use `disabled` for
pending edits and `loading` during a record change. Both arrows remain visible at the
limits. Set `previousLabel` and `nextLabel` when paging through other content.

`AppBar` (+`Action`, variants default/large/center), `BottomNav` (+ center FAB), `SearchBar` (pill), `Search` (compound field, filter chips, advanced filter sheet, history and suggestions), `CollapsingHeader`, `FloatingBar`, `Menu` (kebab + separators), `SegmentedControl`, `Tabs`, `Steps`, `RowItem`, `MenuButton` (settings/menu row — `Display.MenuButton`).

`SegmentedControl` is drawn with theme tokens, so it looks and behaves the same on Android and
iOS. Options are tabs with a 48-point minimum target and labels that wrap instead of truncating;
the control and each option can be disabled, and `readOnly` blocks changes.
Options remain host-controlled and keep selected tab semantics.

`SearchBar` uses readable 17-point text and 48-point input/clear
targets. Name search and clear independently with `accessibilityLabel` and
`clearAccessibilityLabel`. There is no legacy 44-point mode.
`suggestions` accepts host-owned items `{id,label,description?}`, `onSelect`, loading,
error/retry and empty copy. Suggestions appear on focus; selecting one does not guess
which field to search or mutate the query. `Navigation.SearchSuggestions` is also composable.
`Navigation.Search.Root` composes the existing `Field`, `Filters`, `FilterSheet`, `History`
and `Suggestions`; it does not own query/filter state or data fetching. Use it in a
`ListViewV2.Header` composition and keep `ListViewV2.Header.SearchHistory` when that
existing list-specific API fits. For hierarchy, prefer `AppBar` back navigation and
`Steps` for sequential flows; generic breadcrumbs are not added because they consume
horizontal space without improving common mobile navigation.

`SearchBar` uses readable 17-point text and 48-point input/clear
targets. Name search and clear independently with `accessibilityLabel` and
`clearAccessibilityLabel`. There is no legacy 44-point mode.
`suggestions` accepts host-owned items `{id,label,description?}`, `onSelect`, loading,
error/retry and empty copy. Suggestions appear on focus; selecting one does not guess
which field to search or mutate the query. `Navigation.SearchSuggestions` is also composable.

### Overlays (`Dialog`)

`Sheet` — subpath `Dialog/Sheet`, drawn by the app's single `OverlayHost` in the same
native window as the screen (`SheetSurface`: Reanimated + Gesture Handler). A closed sheet
mounts nothing. Use `visible/onClose`, optional `title/footer/snapPoints/dismissible`,
`onClosed` (after the exit animation) and `scrollable={false}` when content owns a FlashList.
Android Back and swipe dismissal return control through `onClose`; the visible close action
is built in.

**Which dialog to use** (stories under `Components/Overlays`):

| Need                                                               | Component                                               | Shape                                      |
| ------------------------------------------------------------------ | ------------------------------------------------------- | ------------------------------------------ |
| Short yes/no, system look                                          | `Dialog.requestConfirmation`                            | Native centered alert (`Promise<boolean>`) |
| Confirmation with our look, async action, pending and error states | `Dialog.Confirmation` / `useConfirmationContext().show` | Bottom sheet                               |
| Pick one of several actions                                        | `Dialog.ActionSheet`                                    | Bottom sheet                               |
| Edit one value                                                     | `Dialog.EditValue`                                      | Bottom sheet with input                    |
| Free content                                                       | `Dialog.Sheet`                                          | Bottom sheet                               |
| Announcement or promotion over the whole screen                    | `widgets/PromoModal`                                    | Full-screen modal, centered card           |

`ActionSheet`, rich `Confirmation` (+`ConfirmationProvider`) and `EditValue` compose
this sheet. Simple confirmations use `requestConfirmation` (native Alert).
`EditValue` commits through `onConfirm(value)` and cancels through `onClose`.
Supply `onChange` with staged `value` for controlled drafts, `{key,label,value}` options
for presets, or `footerAdornment` for additive actions; persistence remains in the host.
Stories under `Patterns/Records/Actions` demonstrate explicit row actions, undo, draft
filters and selection cancellation; do not nest sheets.
Essential swipe actions need an equivalent visible action:
`SwipeableRow visibleActions` provides a composition slot.

### Layout (`…/layouts`)

`Container`, `ScrollContainer`, `GradientContainer`, `AuthContainer`, `PlainLayout`.
Container/ScrollContainer default to left/right safe area; the header owns top,
and the host tab bar owns bottom. Standalone auth owns all edges by default.
All system bars belong to the host, never to these layouts.

## Patterns

- **Views** (`…/views/*`): `FormViewV2`, `ListViewV2`, `AuthFormView`, `Wizard`, `AppSplashView` — screen templates.
- **Widgets** (`…/widgets`): `TimeZoneSelectorModal`, `JSONViewer`, `PromoBanner`, `PromoModal`, `QuickActions`.
  MenuGrid/MenuCard/CircleButton live in Display; MenuSection lives in Navigation.

`FilterBar` (`…/widgets` or named export from `…/widgets/FilterBar`) composes optional search,
quick chips, an advanced-filter action, results and clear. Controlled `filters` contain
`id`, `label`, `selected`, optional `disabled`; `onFilterPress(id)` leaves data/state to
the host. `onClearFilters` clears filters only, not the query. Customize labels, classes,
theme and layout; auto wraps above font scale 1.3, otherwise scrolls horizontally.
It does not fetch, filter, paginate or own advanced drafts.
`Patterns/Collections/Browsing` demonstrates rows/cards, fixed 56-point decorative
artwork, icon fallbacks, metrics, independent open/save actions, actual local filtering,
empty recovery and staged advanced filters. Adapt or replace any part of the recipe.

`FilterBuilder` edits configured text/number/date/choice conditions and nested
all/any/none groups, with single-group drill-down instead of excessive mobile indentation.
Operators and value arity come from field metadata. Invalid values remain recoverable.
`CollectionOptions` combines its draft with multi-field sorting, ordered group levels,
and callback-owned saved configurations in a full-screen keyboard-aware workspace.
Load does not apply; Cancel discards and Apply commits. The host owns data execution,
persistence and backend adapters. No relational model explorer or JSON editor is provided.
Story: `Patterns/Collections/Query configuration`.

`Form.KeyboardForm` combines an aware scroll, scoped native input group and named
previous/next/dismiss toolbar. `Form.KeyboardToolbarHost` shows that toolbar on Android and iOS
alike; `enabled={false}` turns it off on both. `Form.KeyboardToolbar` is separately composable.
Requires a root KeyboardProvider and a runtime with keyboard-controller included.
Existing `FormViewV2.Content`, `AuthFormView` and `AuthContainer` opt in with
`keyboardToolbar`; existing defaults are preserved. Avoid nesting vertical scrolls.
Story: `Patterns/Forms/Keyboard navigation`.

`Form.ErrorSummary` presents ordered validation errors and requires
`onSelectError(id)` for native field focus. Match inline messages and keep field drafts
controlled; `KeyboardForm` handles the focused input/keyboard viewport.
Header/error content slots, native root props, item styles and text overrides customize appearance while
the summary retains selection semantics and 48-point targets. First appearance announces;
editing ongoing errors does not repeatedly interrupt typing. `announce={false}` supports
hosts already announcing their validation result.
Story: `Patterns/Forms/Validation` includes default/custom content and retained drafts.

### Controlled reordering (optional widget)

`widgets/ReorderableList` is imported by its own subpath, **not** the general widgets
barrel. Optional peer `react-native-sortables` uses the host's Gesture Handler/Reanimated
runtime. It supports a controlled, variable-height single-column short list with a drag
handle, up/down alternatives, native adjustable actions and immutable order events.

`renderItem` owns arbitrary content; `renderControls`/`renderHandleContent` customize
controls without replacing the gesture engine. Root/item/content/controls/handle/action
styles, localized labels and `sortableProps` remain public. See the README contract,
especially stable keys, synchronous controlled updates, autoscroll refs and external
changes during drag. No persistence or business rules live in the widget.

`Patterns/Collections/Reordering` includes default/custom/long/conflict examples.
Not a virtualized list or a universal cross-container drag framework.

## APIs removed in the SDK 58 major

| Piece                                                                              | Replacement                                             |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `Navigation.Header`, `HeaderToolbar`, `widgets.ScreenHeader`, `widgets.HomeHeader` | `Navigation.AppBar`                                     |
| `widgets.CircleButton`                                                             | `Actions.IconButton` / `AppBar.Action`                  |
| `Form.SearchBar`                                                                   | `Navigation.SearchBar`                                  |
| `Form.Button` / `Form.IconButton` / `Form.FAB`                                     | `Actions.Button` / `Actions.IconButton` / `Actions.FAB` |
| `layouts.TabNavigatorLayout`                                                       | Navegador del host                                      |
| `Dialog.BottomSheet`, `Dialog.NativeSheet`                                         | `Dialog.Sheet` (`@expo/ui`)                             |

Native controls use the required `@expo/ui` peer, symbols `expo-symbols`, and long lists
FlashList v2. Storybook's shell still requires Gorhom as a development-only peer;
the on-device controls addon was removed because it requires the obsolete community
slider/date picker. Component demonstrations remain interactive through story state.

See [mobile UX patterns](./UX-PATTERNS.md) for MultiSelect, AppBar action states, SkeletonLayout, paged PDFs, audio controls and optional inline video.
