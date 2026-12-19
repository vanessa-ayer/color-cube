# v1.0 verification

Tested with headless Chromium, software WebGL and the actual local HTML, CSS, JavaScript, fonts and Three.js assets. Desktop viewport 1280 × 900; mobile viewports 390 × 844 and 320 × 760.

- JavaScript syntax and local asset references: passed.
- Dark default; light and bubblegum theme switches: passed.
- Automatic rotation and pause verified by rendered canvas comparisons: passed.
- Keyboard arrows and pointer drag change cube orientation: passed.
- Reset changes orientation: passed.
- Manual mode hides the speed slider: passed.
- Preset selection visibly changes the rendered cube; shuffle selects a different preset: passed.
- Hex editor and native color picker synchronization; custom variation and restore preset: passed.
- Speed slider value updates; preferences survive reload: passed.
- Showcase hides controls and Escape restores the workstation: passed.
- Sound toggle changes enabled state: passed (audio quality was not auditioned).
- Reduced-motion preference starts the cube paused: passed.
- No horizontal overflow at 390px or at 320px with expanded color editor: passed.
- No browser runtime errors observed.
- Visually inspected dark desktop, light desktop, bubblegum mobile and expanded custom editor at 320px.
- Calculated contrast for body text, panel text, muted text and primary gradient endpoint in each theme; sampled ratios all exceed 4.5:1. This is not a complete WCAG audit.

Remaining checks before public release: live testing on the owner's browser/device (including touch interactions and audible sound), GitHub Pages deployment, final repository link and selection of a project-wide license.

## v1.1 targeted regression verification

- Removed shadow element and styling.
- Manual button transfers focus to cube. Each of all four arrow keys changes rendered canvas immediately afterward; arrow keys also work while a normal control button retains focus.
- Showcase uses a 4:1 frame (1232 × 308 on 1280px desktop viewport); exit and instructions outside capture area.
- Showcase preserves 4:1 at 390px mobile viewport with no horizontal overflow.
- Escape restores workstation; no JS errors in targeted regression.
- Inspected rendered showcase frame in Chromium.
- Native select, text and range fields retain their own arrow-key behavior. Click Manual or the cube after interacting with one of these fields.
- Physical-device retest and actual GIF recording remain user-side checks.

## v1.2 targeted regression verification

- Automatic three-axis tumble changed rendered canvas orientations in headless Chromium.
- Pause freezes the canvas, manual arrow input still rotates, and reset restores identical rendered orientation.
- Showcase preserves 4:1 capture geometry and reports the approximate 4–14 second loop duration at the speed slider extremes.
- Mathematical quaternion start/end orientations match within 1e-6 radians (loop continuity).
- No browser exceptions in targeted regression.
- The GIF recording process is documented, but actual screen capture and export remain a user-side check.

## v1.2.1 audio fix verification

- Replaced the quiet Web Audio tone with an original 190ms, 44.1kHz mono WAV; waveform peak 0.502 of full scale (not clipped).
- The enable click starts and completes media playback; tested that duration/current time advance, audio is unmuted and media volume is 0.8.
- Shuffle replays the audio; off-by-default and disabled-click suppression passed.
- Simulated blocked playback displays a notice, resets sound to off, and retry succeeds.
- No browser page exceptions in targeted Chromium test.
- Physical audible output on the owner's device remains to be confirmed.

## v1.2.2 sound removal

- Sound UI, audio element, audio file, playback code, and current README sound references removed.
- Older saved sound preference is discarded while other preferences are preserved.
- Browser smoke test: palette shuffle, manual arrow rotation, showcase and Escape all passed.
- No audio requests or browser exceptions observed. All sound-related tests in earlier sections are historical; sound is no longer a feature.
