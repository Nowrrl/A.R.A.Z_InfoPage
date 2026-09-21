# Interactive orbital sunset finale

## Experience
- Replace the abstract closing orbit graphic with a dedicated full-bleed 3D sunset-over-Earth scene behind the final invitation.
- Frame Earth as a close curved horizon with a warm solar rim, atmospheric scattering, night-side city lights, moving clouds, stars, and a visible sun glow.
- Keep the existing message and dashboard action readable above the scene.

## Interaction and motion
- Let pointer movement subtly shift the camera, sun position, star field, and text depth.
- Tie the finale’s camera descent, horizon rise, sunset intensity, and orbital telemetry to scrolling through the closing section.
- Allow gentle drag/orbit exploration without disrupting page scrolling, with a stable reduced-motion presentation.
- Add small live orbital readouts and a horizon tracking reticle for a more responsive scientific feel.

## Technical details
- Extend the reusable Earth scene with a dedicated sunset mode using the existing local high-resolution Earth, night, cloud, relief, and ocean textures.
- Add a lightweight sunset camera rig and shader controls rather than a static image or additional network asset.
- Update only the final section’s layout and styles; the dashboard and earlier story remain unchanged.
- Verify the final scene on desktop and mobile, including scroll, pointer interaction, readability, and browser errors.
