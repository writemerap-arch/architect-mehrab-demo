# Mehrab Studio (concept website)

A 3D website concept for an architecture studio in Gujrat, Punjab.
Studio name, projects, contact details and figures are placeholders.

- `index.html`, `assets/`: the built site, served as is by GitHub Pages
- `src/`: page, styles, app script and the 3D engine
- `tools/`: build and still-image rendering

```
npm install
npm run build     # src -> index.html + assets
npm run stills    # re-render project images, then: python3 tools/images.py
```
