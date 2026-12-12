# Bringing SK Paradise to iPad

Two ways to use this project on iPad: view/import the **3D model file**, or
open the **interactive walkthrough** in Safari.

## Option A — Import the 3D model (.usdz / .glb)

1. On the computer, open the walkthrough in a browser.
2. In the top-right toolbar, tap:
   - the **cube button** → downloads `sk-paradise-walkthrough.usdz`
     (Apple's format, made for iPad), or
   - the **download button** → downloads `sk-paradise-walkthrough.glb`
     (for Nomad Sculpt and other GLB importers).
3. AirDrop the downloaded file to the iPad (or save it to iCloud Drive /
   the Files app).
4. On iPad:
   - `.usdz`: tap the file in Files — iPad shows it in AR Quick Look
     (view/place in AR, no app needed), and it can be imported into
     Nomad Sculpt (Files → Import) and other iOS 3D apps.
   - `.glb`: open it from a 3D app that imports GLB (e.g. Nomad Sculpt:
     import from Files). The `.glb` is much smaller (~24 MB vs ~113 MB
     for `.usdz`), so prefer it for editing.

The exported model contains the restaurant + landscape geometry with any
objects you repositioned using **Move objects** — no UI, sky, lights, or
cameras.

## Option B — Open the interactive walkthrough on iPad

`sk-paradise-ipad.zip` (created alongside this file) contains the built
website (`dist/`) plus this guide.

1. AirDrop `sk-paradise-ipad.zip` to the iPad and unzip it in Files, **or**
   keep it on the computer and serve it on your Wi-Fi (below).
2. Serve the unzipped `dist/` folder with any static web server on iPad,
   e.g. move it into an iCloud-served folder with a host app, or host it on
   any static host (Netlify Drop, GitHub Pages, etc.) and open the URL in
   Safari.
3. Simplest same-Wi-Fi route: keep the zip on this computer, unzip it,
   then run:

   ```bash
   npx vite preview --host 0.0.0.0 --port 4187
   ```

   On the iPad (same Wi-Fi), open Safari at
   `http://<this-computer's-Wi-Fi-IP>:4187/` — the full walkthrough
   (touch orbit, guided tour, walk mode joystick, move-objects editor)
   runs in Safari, and can be added to the Home Screen from the Share menu.

## Notes

- The model is metres-scale (building 13.72 × 18.29 m); USDZ/GLB viewers
  place it at walking scale unless the importing app rescales it.
- Re-export after using **Move objects** if you want your rearranged
  furniture included in the file.
