# A.R.A.Z. Public Experience

## Goal
Build a separate, cinematic public website for A.R.A.Z. that explains the mission and change-detection workflow without altering or recreating the product dashboard.

## Experience
- Full-viewport opening with a real-time 3D Earth, orbital details, restrained interface overlays, A.R.A.Z. branding, and one “Explore mission” action.
- Scroll-led mission narrative followed by a four-stage observation workflow.
- Dedicated interactive Earth scene with selectable geographic markers and observation readouts.
- Draggable before/after satellite-image comparison showing detected environmental change.
- Technical architecture presented as a precise data pipeline rather than a generic card grid.
- Immersive final invitation linking to the existing dashboard destination.

## Visual system
- Deep black and midnight-blue surfaces with cyan/electric-blue signals, neutral scientific typography, sharp geometry, fine grid lines, and restrained glow.
- Large editorial type and wide cinematic spacing; compact scientific labels and telemetry details.
- Motion limited to meaningful orbital, reveal, and scroll effects, with a static reduced-motion mode.

## Implementation
- Install Three.js, React Three Fiber, Drei, and GSAP for production-ready scene and scroll integration.
- Build reusable navigation, section framing, Earth scene, workflow, comparison, architecture, and call-to-action components.
- Generate a cohesive satellite before/after image pair for the comparison and use procedural Earth materials for the interactive scenes.
- Keep 3D browser-only, cap rendering resolution, pause or simplify effects for reduced motion, and provide accessible labels and keyboard-capable controls.
- Add unique page metadata, social metadata, landmarks, responsive behavior, and mobile-specific scene composition.
- Verify the final page at desktop and mobile sizes, including interaction, rendering, and browser errors.
