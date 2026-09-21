# Photorealistic Earth upgrade

## Goal
Replace the current low-detail globe with a realistic, cinematic Earth matching the shared references, while keeping the existing scroll-driven zoom, rotation, and story.

## What will change
- Replace the current 1920×960 generated surface image with optimized high-resolution Earth imagery suitable for close camera passes.
- Use separate day, night-lights, cloud, and surface-detail layers instead of synthesizing cities and clouds entirely in the shader.
- Blend daylight and night imagery through a soft moving solar terminator, with warm city lights, a thin sunrise edge, atmospheric scattering, and independent cloud movement.
- Improve texture filtering and progressive loading so the first view remains fast while close views retain detail.
- Keep the existing scroll choreography, Azerbaijan/Caspian focus, pointer response, mobile framing, and reduced-motion behavior.
- Correct the current 3D texture-loading lifecycle error so the Earth always mounts inside the scene context without a blank page.

## Asset approach
Use locally bundled, web-optimized public-domain NASA-style global maps. No files or account access are required from the user. Assets will be compressed and sized responsively rather than fetched from external servers at runtime.

## Performance and verification
- Keep one shared 3D canvas and cap rendering resolution for mobile devices.
- Use lower-cost cloud and atmosphere rendering on smaller screens.
- Verify the distant globe, day/night transition, closest Earth pass, reverse scrolling, and interactive globe on desktop and mobile.
- Confirm there are no blank frames, missing textures, console errors, or visible seams.

## Technical details
The globe will use a multi-texture shader with day albedo, emissive night lights, cloud alpha, surface normal/specular detail, sun-direction uniforms, and atmosphere rim scattering. Texture hooks will remain strictly under the React Three Fiber canvas lifecycle, with loading isolated behind the scene’s suspense boundary.
