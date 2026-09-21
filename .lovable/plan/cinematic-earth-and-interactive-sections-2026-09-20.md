# Cinematic Earth and Interactive Sections

## Opening Earth
- Replace the single uniformly lit globe surface with a lightweight custom Earth shader.
- Blend the existing daylight map into a generated night-side city-light texture using a soft moving solar terminator.
- Add a separately rotating cloud layer, stronger atmospheric rim light, sunrise glow, and subtle star drift.
- Drive the sun direction, atmosphere intensity, cloud speed, and camera movement from the existing scroll journey so each chapter has a distinct planetary composition.
- Keep the effect performant with one shared canvas, capped resolution, and simplified motion for mobile and reduced-motion users.

## Later Sections
- Make the interactive Earth observation panel react visibly to marker selections with animated scan rings and changing telemetry.
- Enhance the comparison with pointer-linked magnification, geographic scan overlays, and live values tied to the divider position.
- Turn the technology pipeline into an interactive sequence: hovering, focusing, or tapping a stage activates its connection path and reveals stage-specific telemetry.
- Add restrained pointer depth and scroll motion to the final invitation so its orbital field and typography respond without becoming distracting.

## Validation
- Verify the complete scroll path in both directions.
- Test marker selection, comparison dragging, technology-stage keyboard/touch interaction, and the final section.
- Check desktop and mobile rendering, reduced-motion behavior, blank-screen risks, and browser console errors.

## Technical details
- Keep React Three Fiber browser-only and reuse the current Earth texture.
- Generate the night-light and cloud masks locally in code; no runtime third-party image requests.
- Use stable shader uniforms updated in `useFrame`, with delta-time damping and scroll progress passed by reference.
- Preserve the existing page content, dashboard link, metadata, and design tokens.
