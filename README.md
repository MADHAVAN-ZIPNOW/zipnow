# ZipNow website

Static site: AI, Space, Quantum, Company, Contact.

    python build.py                          # rebuild the pages
    python -m http.server 8080 -d public     # preview at http://localhost:8080

- Contact e-mail and social links: `SITE` at the top of `build.py`.
- Logo: `public/assets/logo.png` (mark) and `logo-full.webp`.
- Space pictures: `public/assets/space/`, listed with their titles in `GALLERY` in `build.py`.
- Colours: top of `public/styles.css`.

Deploy: push to GitHub, then in Render choose New > Blueprint and pick the repository.

3D scenes are in `public/scene.js`. Library: three.js (MIT, `public/vendor/THREE-LICENSE.txt`). Earth textures: from the three.js examples.
