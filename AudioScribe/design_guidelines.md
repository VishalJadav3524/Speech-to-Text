# Audio Transcription Application - Design Guidelines

## Design Approach
**System Selected:** Material Design 3 with productivity-focused customizations
**Rationale:** Utility-focused transcription tool requiring clear information hierarchy, efficient workflows, and data-dense displays. Material Design 3 provides excellent patterns for elevation, state management, and content organization.

## Typography System
- **Primary Font:** Inter (Google Fonts) - excellent for UI and readability
- **Headings:** Font weights 600-700, sizes from text-2xl (main headings) to text-lg (section headers)
- **Body Text:** Font weight 400-500, text-base for primary content, text-sm for metadata
- **Monospace:** JetBrains Mono for timestamps and technical details (text-sm)

## Layout & Spacing System
**Container Structure:**
- Main content area: max-w-7xl with px-4 md:px-6 lg:px-8
- Focused content zones: max-w-4xl for transcription display

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16
- Component padding: p-4 to p-8
- Section spacing: space-y-6 to space-y-12
- Card gaps: gap-4 to gap-6

## Core Component Library

### Navigation Header
- Full-width sticky header (sticky top-0 z-50)
- Height: h-16
- Content: Logo/title on left, user menu/settings on right
- Padding: px-6, flexbox with justify-between

### Audio Recording Panel
Primary interaction zone featuring:
- Large circular record button (w-20 h-20) with pulsing state indicator
- Waveform visualization bar (h-24 to h-32) showing real-time audio levels
- Timer display (text-2xl, monospace font)
- Control buttons: Pause/Resume, Stop, Cancel (size w-12 h-12)
- Layout: Centered vertical stack with generous spacing (space-y-6)

### File Upload Zone
- Drag-and-drop area: min-h-48, dashed border (border-2 border-dashed)
- Icon: Large upload icon (w-16 h-16) centered
- Supporting text: "Drag audio files or click to browse" with format hints
- File size limit indicator
- Active drop state with elevated surface treatment

### Transcription Display Card
**Layout:** Full-width card with structured sections
- Header row: Audio filename, duration badge, timestamp (justify-between)
- Audio player: Custom styled HTML5 audio element (h-12)
- Transcription text area: p-6, max-h-96 with overflow-y-auto, line-height relaxed (leading-7)
- Footer actions: Copy, Download, Delete buttons (gap-2)
- Card elevation: Subtle shadow with hover elevation increase

### History Grid
- Grid layout: grid-cols-1 lg:grid-cols-2 gap-6
- Each card shows: Preview waveform thumbnail, title, duration, date, first 2 lines of text
- Card height: Consistent at min-h-32
- Hover state: Slight elevation lift

### Status Indicators
- Loading spinner: w-8 h-8 with rotation animation
- Processing badge: "Transcribing..." with pulsing dot indicator
- Error alerts: Full-width banner at top with dismissible close button
- Success states: Checkmark icon with brief fade-in animation

## Page Layout Structure

**Main Dashboard View:**
1. Header (h-16)
2. Hero Action Zone (py-12 to py-16)
   - Recording panel OR Upload zone (user toggles between modes)
   - Mode switcher tabs at top
3. Active Transcription Section (if processing)
   - Full-width progress card
4. Recent Transcriptions Grid (py-8)
   - Section header with "View All" link
   - 2-column grid on desktop, stack on mobile
5. Footer (mt-auto, py-6)

**Responsive Breakpoints:**
- Mobile: Single column, full-width cards
- Tablet (md:): 2-column history grid
- Desktop (lg:): 2-column history, expanded controls

## Interaction Patterns

**Recording Flow:**
- Click record → Button transforms with scale animation
- Waveform appears and animates with audio input
- Timer starts counting up
- Stop reveals transcription processing state

**Upload Flow:**
- Drag file → Drop zone highlights with border glow
- File validates → Shows filename and size
- Auto-starts transcription → Progress indicator appears
- Complete → Transcription card slides into view

**Transcription Management:**
- Click card → Expands to full view with complete text
- Inline editing capability for corrections
- Quick actions always visible on hover

## Accessibility Standards
- Minimum touch target: 44x44px for all interactive elements
- Focus indicators: 2px offset ring on all focusable elements
- ARIA labels on icon-only buttons
- Keyboard shortcuts: Space to play/pause audio, Ctrl+R to start recording
- Screen reader announcements for transcription status changes
- Form inputs with associated labels, error messages linked via aria-describedby

## Images
No hero image required - this is a utility application. Use icon illustrations instead:
- Microphone icon for recording state
- Upload cloud icon for file drop zone
- Waveform graphics for audio visualization (can use canvas or SVG libraries)
- Small decorative icons for empty states ("No transcriptions yet")