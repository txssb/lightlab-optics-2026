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
- Crossed three-element configuration: I0/2 × cos²(phi) × sin²(phi). The maximum is I0/8 when phi = 45° modulo 90°. No energy is created by adding a polarizer.
- Lossless, monochromatic wave plate: Ex = cos(alpha) cos(omega t), Ey = sin(alpha) cos(omega t + delta). Delta = 2pi (n_slow - n_fast)L/lambda (the sign of phase depends on the time convention). The diagram shows the polarization ellipse, not a spatial helix or propagation speed. This model does not simulate diffuse light, real polarizer leakage, wavelength-dependent retardance or material imperfections.
- Circular polarization requires equal magnitudes and a phase lag of ±90° modulo 360°. A half-wave plate adds 180° phase difference and changes the direction of linear polarization.

## Reproducible tests

Use Node.js 22+ and Microsoft Edge on Windows (or compatible Chromium by setting EDGE_PATH). No npm install needed. Run:

    node test.mjs

This launches a hidden browser with a temporary profile inside this project and removes it afterward. Checks cover formula reference points, Stokes norm, polarization classification, live UI, language toggle, full six-question tutorial, responsive mobile layout, browser exceptions and external resource requests.

Test run: **LIGHTLAB_PASS 33 checks** (Edge headless, Node 24.24.0, 2026-12-26). See screenshots in demo/. Tests did not attempt a real mouse/touch device or a non-Chromium browser.

## Directory

- index.html — complete standalone application; all JS, CSS, translations and original SVG graphics included.
- test.mjs — deterministic formula and hidden-browser interaction tests.
- demo/ — screenshots and LightLab-live-demo.webm: a 38-second silent captioned demonstration assembled from 48 actual browser-rendered interaction frames.
- make-demo.mjs — optional reproducible hidden-browser demo capture script.
- SUBMISSION.md — candidate project description and disclosure for a student hackathon; review eligibility/entry requirements before submitting.

## Credits and privacy

Original code, design, diagrams and educational text were generated with ChatGPT assistance in this project beginning December 26, 2026. No third-party code, images, music, external libraries, APIs or network resources are used by the application. No real learner information is stored or sent. Challenge progress is in memory and resets on reload.

This local project has not been submitted, published, licensed or represented as winning any competition.
