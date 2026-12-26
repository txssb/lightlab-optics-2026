# LightLab | 光学实验室

**See light change.** An original, offline, bilingual interactive optics bench for learning polarization.

## Run

Open **index.html** directly in a modern browser (Edge, Chrome, Firefox, Safari). No install, server, API key, login, internet or user data required. Switch English/中文 in the header.

### Three experiments

1. **Malus's law:** Rotate an analyzer and observe an ideal detector. Compare intensity relative to polarized input and relative to the original unpolarized source.
2. **Three polarizers:** Fix the first and last axes at 0° and 90°. Rotate the middle polarizer. Compare the zero transmission of crossed polarizers alone with the transmission created by an intermediate axis.
3. **Wave plate:** Adjust the input direction and phase retardance independently. Watch the rotating electric-field vector trace a line, circle or ellipse. Pause the animation if desired.

Six guided prediction questions reveal the physical explanation only after the correct prediction, and can configure the experiment. Keyboard-accessible controls, real-time numeric readouts, responsive desktop/mobile layout and reduced-motion preference are supported.

## Physics model

- Ideal linear polarizers; unpolarized source normalized to I0 = 1.
- Malus: already-polarized input transforms as Iout = Iin cos²(theta). Thus the detector intensity for unpolarized source and two ideal polarizers is I0/2 × cos²(theta).
- Crossed three-element configuration: I0/2 × cos²(phi) × sin²(phi). The maximum is I0/8 when phi = 45° modulo 90°. The 45° and 135° axes are perpendicular and yield the same maximum. Adding the middle polarizer creates no energy.
- Intensity readouts show one decimal place in percent. Near extinction or a maximum, a second digit distinguishes the closest 1° slider steps from the exact limit.
- Lossless monochromatic wave plate, fast x and slow y, at one observation point. With time factor exp(−iωt), the Jones vector is (cos α, sin α exp(iδ)). The real field has Ex = cos α cos(ωt) and Ey = sin α cos(ωt − δ). The slow component is delayed by δ = 2π (ny − nx)L/λ₀ radians, where λ₀ is the vacuum wavelength. The slider uses degrees. The diagram shows a transverse field trajectory, with no spatial helix or propagation speed.
- For normalized complex amplitudes Ax and Ay, S3 = 2 Im(conj(Ax) Ay) = sin(2α) sin δ. No left/right handedness labels are assumed. Linear states have S3 = 0. Circular states require equal component magnitudes and quadrature (δ = ±90° modulo 360°). Other pure states are elliptical. The classifier uses 1e−12 for floating-point roundoff.
- A half-wave plate maps a linear input angle α to −α modulo 180°. Axial inputs retain their orientation. The ideal model omits scattering, leakage, dispersion and imperfections.

## Reproducible tests

Use Node.js 22+ and Microsoft Edge on Windows (or compatible Chromium by setting EDGE_PATH). No npm install needed. Run:

    node test.mjs --review

Review mode runs the original 33 checks followed by the local regression suite in ultra-test.mjs. It uses a hidden browser, blocks external web requests, and keeps screenshots inside the temporary project profile removed after testing. Running without --review writes six PNG files into demo/ and can overwrite existing captures.

Original test run: **LIGHTLAB_PASS 33 checks** (Edge headless, Node 24.24.0, 2026-12-26). The revised build also passes **33 original + 44 new regression checks**, independently rerun with a local isolated Edge profile. Tests did not attempt a real touch device, screen reader, or non-Chromium browser.

## Revision note (December 27, Beijing time)

The initial submitted demonstration and screenshots record the first build. The revised live application preserves the same experiments and prediction sequence, but uses a consistent slow-axis phase-delay sign, distinguishes near-circular/near-linear elliptical states and near-extinction intensity, and improves keyboard and progress behavior. The original video has not been changed; the updated equations and labels in the live app are authoritative.

## Directory

- index.html — complete standalone application; all JS, CSS, translations and original SVG graphics included.
- test.mjs — deterministic formula and hidden-browser interaction tests.
- ultra-test.mjs — additional optics, keyboard, accessibility and narrow-screen checks for review mode.
- Demo video — a 38-second silent captioned demonstration assembled from 48 actual browser-rendered interaction frames, delivered separately.
- make-demo.mjs — optional reproducible hidden-browser demo capture script.


## Credits and privacy

Original code, design, diagrams and educational text were generated with ChatGPT assistance in this project beginning December 26, 2026. No third-party code, images, music, external libraries, APIs or network resources are used by the application. No real learner information is stored or sent. Challenge progress is in memory and resets on reload.

This is an original student hackathon prototype. Repository publication is separate from actual competition submission; no award is claimed.
