# CH Auto Workshop — Part 4: the workshop pages

**Changed:** `src/ui/` contains the tokens, glass chrome, shared controls, reveal and route curtain. The four inner pages live in `src/pages/`; `src/site-pages.jsx` and `src/navigation.jsx` handle exact matching, history, focus and transitions. The 3D scene now consumes the shared palette; its choreography is unchanged. No obsolete light-theme, experience or visual-polish stylesheets were present. The new mono font is self-hosted with its license.

**Build and SEO:** `npm run build` still produces `dist/index.html`, plus route-specific HTML heads for non-JavaScript crawlers and a 404 document. `src/lib/seo.js`, `scripts/route-metadata.mjs`, `index.html`, `vercel.json`, `public/sitemap.xml` and `public/robots.txt` cover metadata, discovery and routing. Vercel's ordered routes match both slash variants, serve real files, and return the branded fallback with status 404. AutoRepair JSON-LD contains only the supplied identity, phone, city and country.

**Test:** expand all eight service panels, follow a service CTA, enter the five enquiry fields and inspect the WhatsApp draft. It must not claim an appointment or message was sent. Try the workshop checklist, process controls and gallery; test mobile navigation and reduced motion. Navigate repeatedly among the four pages and use back/forward: each route should restore the top, focus its heading, update metadata, and dispose its old ScrollTriggers. Deep links and unknown paths should work without first visiting home.

**Needed from the owner:** the exact address and verified workshop map pin before replacing the contact-page location placeholders. The on-demand map currently shows Sahiwal city only.

## Earlier parts

Part 3 changes only the homepage and its scene integration: `src/pages/Home.jsx`, `src/components/{ServiceXray,WorkshopProcess,WorkshopAfterword}.jsx`, `src/scene/{handoff,showroom,studio,useAssembly,assembly.config}.js`, `src/scene/AssemblyHero.jsx` and the scoped additions in `src/styles.css`. Existing routes, enquiry forms, business details and model credits are unchanged.

**Test:** scroll past the final assembly stage and back again. The same canvas moves between the two reserved slots. Hover, focus or tap each of the eight services, reset the view, and open service details. The engine and caliper meshes use emissive highlights; outlines mark illustrative service regions where the supplied GLB lacks individual parts. Scroll through the four process steps or use the arrow buttons. Reduced motion uses stills and a native horizontal strip. Check mobile contact actions and navigate away/back to check cleanup.

The gallery uses labeled reference photographs, not purported photos of CH Auto. Only the eight listed services and four displayed steps are counted. Years in operation is explicitly unprovided. WhatsApp opens an enquiry to the supplied workshop number, without claiming delivery. For final gallery content, provide real workshop photographs; a verified opening year is optional.

Part 2 changes only `src/scene/{assembly.config.js,useAssembly.js,smooth-scroll.js,choreography.js,AssemblyHero.jsx}`, the Lenis dependency/lockfile, and these notes. The scene occupies 800vh on desktop and 500vh at the configured mobile breakpoint, including the visible hero. Lenis uses the GSAP ticker and feeds native scroll position to ScrollTrigger; touch keeps native momentum. Part arrivals and alignment share the original reversible timeline.

The supplied workspace contained no feature flag or `RealisticBMW` import. Set `VITE_ASSEMBLY_ENABLED=false` before building to select the existing still gallery instead; the default is enabled. Reduced motion always bypasses both Lenis and pinning. To test, scroll in both directions, resize across 700px, seek with the keyboard, skip the sequence, and toggle reduced motion mid-scroll. No additional assets or input are needed.

The existing five-page workshop site now opens with a reversible, scroll-scrubbed Three.js assembly study. React JSX, Vite, GSAP/ScrollTrigger and lucide-react; no react-three-fiber. The output remains `dist/index.html` with local assets.

## Files changed

- `src/main.jsx`, `src/site-pages.jsx`, `src/navigation.jsx`: JSX entry point, SiteRouter, navigate(), ordinary browser history and the existing five routes. The small TypeScript entry shims preserve workspace compatibility.
- `src/pages/{Home,Pages}.jsx`, `src/components/{Layout,Dialogs}.jsx`, `src/lib/content.js`: existing pages ported to JSX, original services and contact details retained; footer asset credits added.
- `src/scene/assembly.config.js`: stage order, exact BMW mesh IDs, arrivals, camera keys, colors, finishes, framing and scroll tuning.
- `src/scene/{AssemblyHero.jsx,useAssembly.js,studio.js,assets.js,choreography.js}`: accessible scene UI, input handling, asset lifecycle, studio lighting and the reversible master timeline.
- `src/styles.css`: consolidated design system and responsive layout. Obsolete duplicate app styles and the old showroom implementation were removed.
- `public/models/powertrain.glb`, `public/images/powertrain-studio.webp`, `public/images/assembly-stage-*.webp`: licensed, local engine and six renders of the actual scene. The original BMW GLB and workshop logo files are preserved.
- `public/credits.txt`, `public/licenses/`: attribution and licenses.
- `index.html`, `vercel.json`, `package.json`, `package-lock.json`: entry point, dark theme metadata, existing route rewrites and dependencies.

## Test this part

1. Run `npm install`, `npm run build` and `npm run lint`; use `npm run preview` to inspect the production build.
2. Open `/`: only the engine should be visible in the studio. Scroll slowly through the six stages; the camera orbits a complete turn. Reverse scroll to return exactly to the opening pose.
3. Tab to a numbered stage and press Enter or Space. Previous/next controls seek the same master timeline. Touch scrolling, a two-finger pinch on the canvas and a trackpad pinch are supported. Browser zoom remains available outside the canvas.
4. Select **Skip to services** to bypass the sequence. Check all eight services, their details and the SMS enquiry handoff. The form does not store personal data or claim to book an appointment.
5. Enable reduced motion or disable WebGL and reload. The same six stages are selectable as stills without pinning, camera animation or a scroll trap.
6. Navigate away and back, including back/forward and direct route refreshes. There should be one canvas at most, no leftover pin spacers and no application console errors.
7. Test at phone and desktop sizes. Resize and change motion preference while the page is open.

## Assets and assumption

The BMW asset's material named `engine` does not contain a complete standalone engine. The opening study therefore uses a separate licensed engine by caduceus_lane, not a claimed factory-exact BMW engine. The physical build is an illustrative grouping of the provided BMW meshes, not a service manual. The original BMW model is by SRT Performance. Both models are CC BY 4.0; full sources and modifications are listed in `public/credits.txt`.

No external model or image requests, runtime asset generation or API keys are required. The named legacy controllers were not present in this workspace and were not introduced.

## Needed from you

Nothing for this part. An exact matching engine asset would only be needed if you want factory-specific mechanical accuracy in a later part.
