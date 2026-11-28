# CH Auto Workshop

React + Vite website for Chaudhry Auto Workshop, Sahiwal, Pakistan. Phone: 0301-6105452.

## Development

```bash
npm ci
npm run dev
npm test
npm run build
npm run preview
```

The site uses a custom router in `src/site-pages.jsx`; add a rewrite in `vercel.json` for every new route. The current homepage remains the default. Its existing BMW M4 model is served locally at `public/models/bmw-m4.web.glb` (credit: SRT Performance, CC BY 4.0).

## Scroll-driven homepage

The scene is the default homepage hero. `/?scene=1` also enables it explicitly; `/?scene=0` is a lightweight static rollback with links to all eight services. Add `?debug=1` to show the developer panel, including a manual progress slider and free orbit. Progress ticks can be used with a keyboard. Control-wheel and two-finger pinch apply a temporary, bounded dolly offset; normal wheel and touch scrolling drive the build. With reduced motion enabled the static poster and eight selectable text chapters replace the WebGL scene and scrolling build. The poster, copy, and contact links also remain available if WebGL 2 or the model fails. Arrow Up/Down and Page Up/Down move between chapters when the hero is visible; a skip-animation link jumps past the scene.

The homepage uses one GSAP/ScrollTrigger master timeline and Lenis, both cleaned up on route changes. Chapter ranges, part windows, camera keys, camera zoom, colors, quality and other tuning live in `src/scene/assembly.config.js`; the semantic mapping lives in `src/scene/parts.manifest.js`. A local pre-rendered image of the procedural engine is shown immediately while the scene and GLB load. Embedded GLB nodes cannot be individually streamed out of a single file. Download progress is shown when a reliable byte total is available; otherwise LoadingManager reports completed files.

The existing local BMW is the interim car. Its nodes do not expose a usable engine or independently named body parts, so the scene logs `unmapped-dissolve` and uses the procedural engine plus a reversible surface dissolve; it cannot honestly show the BMW's individual parts assembling. A separately named model activates the part-by-part path. The existing BMW credit remains in the footer. Blue (`#4b8fd3`) and white (`#ffffff`) were sampled from the embedded raster in the supplied logo, which does not contain authoritative vector fill colors. The floor reflection and contact shadow are inexpensive fakes.

## Homepage showroom and content

The build and Service X-ray share the same canvas, renderer, and WebGL context. The canvas stays behind the service section, then stops rendering when the showroom leaves view. Service buttons support hover, focus and tap. They highlight and frame matching named parts (or clearly named materials), temporarily ghosting the rest of the model so internal parts can be seen; if a part cannot be identified, the section says so instead of implying a successful highlight. The interim BMW only exposes some useful names. The named replacement model is needed for full X-ray coverage.

The process strip uses a pinned horizontal scroll; reduced-motion visitors get a static grid. The service count is based on the eight listed services. The other counters are marked as unconfirmed placeholders, not business claims. Gallery slots are intentionally not stock photos. To add real images, put them under `public/` and set each `home.gallery` entry in `src/scene/assembly.config.js` to a local path and descriptive alt text. Configured images use native lazy loading.

The WhatsApp links provisionally use the supplied phone number in international format (`+92 301 6105452`). Please confirm that this number accepts WhatsApp before relying on those links. The mobile contact bar is displayed on the homepage.

### Supplying the model

1. Provide licensed desktop and mobile **GLB** files and place them in `public/models/`. Set `models.desktop` and `models.mobile` in `src/scene/assembly.config.js` to their local `/models/...` paths. The existing BMW is currently configured as the desktop file. Mobile falls back to desktop if no mobile path is configured.
2. Provide the model's creator, license, and any required attribution link; replace the footer's current BMW credit when the new model replaces it. Do not hotlink models or external textures. Embed textures in the GLB.
3. Use separate, clearly named nodes with consistent transforms and pivots for: engine block, cylinder head, pistons (optional), intake manifold, turbo, exhaust manifold, exhaust pipe and catalytic converter, radiator, battery, transmission, driveshaft, subframe, suspension arms, springs/dampers, brake discs, brake calipers, wheels, tyres, floor/chassis, doors, hood, trunk lid, bumpers, fenders, roof, windows, headlights, taillights, mirrors, seats and steering wheel. More detailed left/right or front/rear names are welcome. Node names should identify the object rather than merely its material; review and adapt `src/scene/parts.manifest.js` after inspection. Missing nodes are skipped.
4. Target **under 12 MB desktop** and **under 5 MB mobile**. Use Draco or Meshopt geometry compression and embedded WebP or KTX2 textures no larger than **2048 × 2048**. These are delivery targets, not automatically enforced by the loader. Decoder files are local in `public/decoders/` and should be kept in sync with the installed Three.js version.
5. Inspect the actual model:

   ```bash
   npm run inspect:model -- public/models/your-car.glb
   ```

   The report lists every node, its own mesh's world-space rest-pose bounds, triangle count, and materials. Nodes without meshes report no bounds; this is not an aggregate of their descendants, and skinned/morphed animation bounds are not evaluated. Draco and Meshopt decoding are supported. Naming, chapter assignment and pivots should be checked in the source model too.

The loader logs its detected mode: named parts; procedural engine when a multi-mesh model lacks a named engine block or named internals; or a bottom-to-top noise dissolve for a single source mesh (including multiple material primitives). A largely unmapped multi-mesh model also uses dissolve rather than pretending it has separate parts. These fallbacks use a procedural engine. If names are ambiguous or several logical parts are baked into one mesh, automatic matching cannot reconstruct their separation; edit the manifest or re-export the model. Unrecognized meshes in an otherwise named model attach in the body window. The dissolve assumes static geometry and world-space vertical orientation. The replacement model will need visual checking for scale, pivots, orientation, materials, offsets, and final camera framing.

The unimported legacy controller files and unused component/styles have been removed.

## Inner pages, navigation and SEO

The shared design system is in `src/ui/tokens.css` and `src/ui/` components. `src/site-pages.jsx` owns the client router and curtain transitions; page-specific ScrollTriggers are reverted on unmount. The four inner pages live under `src/pages/`, with service content centralized in `src/data/`. The contact form opens a prefilled WhatsApp message locally and does not submit/store data on this site.

Before launch, verify that **0301-6105452 accepts WhatsApp**. The address and map are deliberately placeholders: set `address` and an HTTPS `mapEmbedUrl` in `src/site.config.js` only after confirmation. Supply real workshop photos through `sceneConfig.home.gallery`. The placeholder map does not contact a third party. The local social image is derived from the existing logo.

The repository's configured deployment URL is `https://ch-autoworkshop.vercel.app`. If the production domain changes, update `business.origin` in `src/site.config.js`, `index.html`, `public/sitemap.xml`, and `public/robots.txt`. The build emits route-specific HTML shells with title, canonical, Open Graph and Twitter metadata for non-JavaScript crawlers; Vercel rewrites both slash variants to those shells. Unknown paths display a client-side not-found page and `noindex` after JavaScript runs; because the fallback is a static SPA rewrite, its initial HTTP response is **200**, not a server-generated 404. The JSON-LD includes only the confirmed city and phone, without a street address, reviews or hours.


## Performance, fallback and quality

`public/images/engine-poster.webp` is a locally rendered capture of the **procedural** engine, not an image of the replacement model. The initial HTML contains poster and contact links; the 3D code is lazy-loaded separately. The engine image is retained until the GLB is ready, and on WebGL/model failure. The homepage has a single canvas once ready; tab visibility and intersection changes stop its render loop. The first two seconds of **active rendering** sample FPS before requesting the GLB, avoiding a large desktop download before tier selection. Network requests and browser caches are outside the FPS measurement.

Quality settings and thresholds live in `src/scene/assembly.config.js`. High begins on desktop (DPR at most 1.75); medium begins on mobile (at most 1.25); low caps DPR at 0.85 and hides the inexpensive contact shadow. A slow sample downgrades high to medium below 48 FPS and either tier to low below 30 FPS; devices reporting 2 GB or less start low. Bloom is optional and currently **off on every tier** (`quality.postprocessing: false`); if enabled, only high may use it. Low/mobile requests `models.mobile` when configured, otherwise it falls back to the desktop GLB. **No lighter mobile file is supplied yet.** DPR is also capped by the device's actual pixel ratio. Tier selection is an approximation, not a guarantee of performance or LCP.

Use `/?debug=1` to inspect FPS, tier, model mode, detected parts, manual timeline progress and free orbit. `assembly.config.js` contains the chapter boundaries, mobile 500vh and desktop scroll lengths, part windows and order, camera keys, colors, breakpoints and tier settings. For best results, alter one group at a time, test forward and backward, and run `npm test` and `npm run build`. Re-render `public/images/engine-poster.webp` if the first engine view changes. The existing interim BMW credit remains **SRT Performance, CC BY 4.0**; provide replacement credit and update the footer when replacing it.

## Deploy to Vercel

1. Push the intended branch/commit to the connected GitHub repository, or merge it according to your normal release workflow. This workspace does not push or deploy automatically.
2. In Vercel, choose **Add New → Project**, import `darksafari6/Ch-Auto-Workshop`, and select the branch/commit to deploy. For an existing Vercel project, connect the repository under **Settings → Git** and deploy that branch, or merge it to the configured production branch.
3. Use the **Vite** framework preset. Set the root directory to the repository root, install command to `npm ci`, build command to `npm run build`, and output directory to `dist`. No environment variables are required for the current site. Leave `vercel.json` in place for deep-link rewrites and security headers.
4. Click **Deploy**. Check `/`, `/services/`, `/about/`, `/workshop/`, `/contact/`, a service hash such as `/services/#brake-service`, and an unknown URL on the deployment. Check mobile and reduced-motion modes, form/WhatsApp, poster and failed-WebGL fallback. The static not-found route currently returns HTTP 200; use server/edge handling if a true 404 status is required.
5. Under **Settings → Domains**, add and verify the desired domain. If it differs from `https://ch-autoworkshop.vercel.app`, update the URLs noted above and redeploy. Run Lighthouse mobile against the actual deployment and repeat tests on physical devices before considering the performance targets verified.

## Remaining material and release verification

- Licensed, separately named desktop car GLB and genuinely lighter mobile GLB; creator/license/attribution details and permission to use them.
- Local workshop photos and descriptive alt text.
- Confirmed exact street address and HTTPS map embed link.
- Confirmed WhatsApp-capable number (currently inferred from the phone number).
- Verified years-in-business and vehicles-serviced numbers for the trust band.
- Real-device performance and accessibility validation, including mid-range Android/4G LCP, iOS Safari, Firefox, low-end Android and mobile Lighthouse scores. The current replacement-model/X-ray limitations and the 200-status static 404 remain launch considerations.
