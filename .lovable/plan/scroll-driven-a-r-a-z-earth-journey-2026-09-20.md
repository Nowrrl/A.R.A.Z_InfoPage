# Scroll-driven A.R.A.Z. Earth journey

## Experience
- Replace the page’s separate static Earth moments with one continuous, sticky 3D space scene spanning the opening story.
- Tie camera distance, globe rotation, atmospheric intensity, orbit lines, and text transitions directly to scroll progress.
- Stage the journey as: distant orbital view → close Earth horizon → focused Azerbaijan/Caspian observation → pulled-back global intelligence view.
- Keep the current before/after comparison and technology content, but transition into them from the planetary sequence instead of presenting disconnected sections.
- Preserve the existing dashboard link and public-information scope.

## Interaction and motion
- Use scrubbed GSAP ScrollTrigger timelines so scrolling controls the animation precisely in both directions.
- Pin the Earth scene while mission and workflow chapters pass over it; each chapter receives a readable active state.
- Add subtle pointer parallax and rotating orbital telemetry without competing with scroll control.
- On mobile, shorten camera travel and simplify overlays while retaining the same narrative sequence.
- For reduced motion, show stable scene compositions and normal document flow without pinning or camera animation.

## Technical details
- Extend the React Three Fiber Earth scene with a scroll-progress camera rig and externally controlled visual state.
- Keep a single animated WebGL canvas for the scroll story to avoid duplicate render cost; retain a dedicated interactive marker mode later on the page.
- Update the page structure and styles for a multi-screen sticky sequence with accessible semantic content.
- Verify the complete motion path, text readability, reverse scrolling, comparison controls, and desktop/mobile layouts in the browser.
