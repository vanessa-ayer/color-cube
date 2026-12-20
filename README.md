# color cube.

![color cube. preview](https://raw.githubusercontent.com/vanessa-ayer/vanessa-ayer/main/preview-v2.gif)

A playful, pixelated 3D playground for exploring color and motion.

Choose a palette, customize all six faces, experiment with rotation, and create your own animated GitHub profile banner.

[**Explore the live experience**](https://vanessa-ayer.github.io/color-cube/)

![HTML](https://img.shields.io/badge/HTML-222222?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-222222?style=flat-square&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-222222?style=flat-square&logo=javascript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-222222?style=flat-square&logo=threedotjs&logoColor=white)

## features

- eight curated color palettes
- custom six-face color editor
- automatic and manual rotation
- adjustable rotation speed
- keyboard and pointer controls
- light, dark and bubblegum themes
- dedicated 4:1 banner showcase
- locally saved preferences

---

## run locally

Unzip the project and open the `color-cube` folder in VS Code. You can use the Live Server extension, or start a local server from the VS Code terminal:

```sh
python3 -m http.server 8000
```

On Windows, `py -m http.server 8000` also works if Python is installed. Open http://localhost:8000 in a browser. A local server is required because the project uses native JavaScript modules. No npm install or build step is needed.

## controls

- **auto:** tumble the whole cube with full yaw and pitch rotations and a gentle roll. Use the speed slider to change the loop duration (approximately 14 seconds at 10%, 4 seconds at 100%).
- **manual:** drag or use arrow keys to inspect the cube. On a touch screen, choose manual mode before dragging; this keeps scrolling available in auto mode.
- **pause / resume:** freeze and resume auto rotation.
- **reset view:** restore the original orientation, without resetting colors, speed or mode.
- **color shuffle:** choose a different preset.
- **custom mix:** change each face using a color picker or hexadecimal value. Restore palette returns to the last selected preset.
- **showcase:** display a clean 4:1 banner recording frame with a smaller centered cube. All controls and instructions are outside the frame. Record only the frame (suggested final size 1280 × 320 px). Escape or exit showcase returns to the workstation.

| key | action |
| --- | --- |
| arrow keys | Rotate manually |
| space | Pause/resume auto rotation (or return from manual to auto) |
| M | Toggle auto/manual |
| R | Reset view |
| P | Shuffle palette |
| T | Cycle interface theme |
| F | Toggle showcase |
| Esc | Exit showcase |

Keyboard shortcuts do not interfere with text entry or modified browser shortcuts. Preferences are stored locally in the browser. When reduced motion is requested, the cube starts paused. This is a color and motion playground, not a Rubik's Cube solver.


## make your own GitHub profile banner

Showcase mode is designed for anyone who wants to personalize their GitHub profile with a moving pixel cube. No code changes or illustration skills are needed.

1. Select a palette (or create your own with **custom mix**) and pick an interface theme. The theme determines the banner background.
2. Select **auto**, adjust the speed, then select **reset view** to start from the original orientation.
3. Open **showcase** (or press F). The recording frame is always 4:1, with no controls inside it. A guide beneath it shows the approximate duration of a complete rotation loop.
4. Record only the outlined frame. On macOS, press Shift–Command–5 and choose Record Selected Portion; on Windows, use a screen recorder that supports recording a selected region. Keep the pointer outside the capture area. Capture several seconds, ideally a little longer than one complete loop.
5. Stop the recording. Trim to one full rotation loop (compare the first and last cube orientations), crop away any edges, and resize to **1280 × 320 pixels** in Canva or your preferred video/GIF editor. This is a recommended design size, not a GitHub requirement.
6. Export as an animated GIF (preferably a small file, using fewer frames or a smaller resolution if needed). Name it `banner.gif`.
7. Add `banner.gif` to the root of your GitHub profile README repository (the repository named exactly after your GitHub username), then add this Markdown near the top of its README:

```markdown
![A colorful rotating pixel cube](./banner.gif)
```

Commit the files and visit your public profile. GitHub renders the GIF as an image; the live interactive JavaScript app is separate. For a static or reduced-motion alternative, export a PNG instead and change the filename in the Markdown.

**Tip:** Try matching the background to your profile's visual direction and use your own palette to make the banner feel personal. The app does not currently export GIFs directly.

## add a palette

Edit `palettes.js`. Each palette has a unique id, display name and six hexadecimal colors in the following order: front, back, left, right, top, bottom. The selector updates automatically.

## publish on GitHub Pages

Create a repository called `color-cube`, then upload the **contents** of this folder (including `assets` and `vendor`) to the main branch. In GitHub Settings → Pages choose Deploy from a branch, main, /(root), and Save. Once the repository exists, update the footer source link in `index.html` to the actual repository URL; until then it opens the local application script. No API key or external CDN is required.

## credits

- Created by Vanessa Ayer.
- Button design inspiration: [Button Library (+3800 Buttons) by Sarp](https://www.figma.com/design/Gc3iWxI2711KpNMReYBhXy/Button-Library---3800-Buttons---Community-?node-id=1-3). Independent CSS adaptation rather than exported components. The listing-specific license was not verified.
- Three.js r170, MIT license (see `vendor/three-LICENSE.txt`).
- Pixelify Sans and DM Mono, SIL Open Font License; license texts included under `assets`.
- Original palette combinations with playful pop-culture-inspired names; no affiliation or endorsement is implied.

## license

Visitors are welcome to use the live application to create and share their own animated profile banners.

No open-source license is granted for the original application code. All rights are reserved to the extent permitted by applicable law.

Third-party libraries and fonts retain their respective licenses.

## ideas for future releases

- Original pixelated objects beyond the cube (a globe, clock, or star).
- More palette collections and new motion styles.
- Additional banner aspect ratios and background options.
- Direct GIF export and loop-length controls.

These are planned ideas to explore, not features in the current release.
