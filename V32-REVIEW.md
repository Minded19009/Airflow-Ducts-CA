# V32 — client review package

Changes limited to the three requested fixes:
- All HTML asset src/href references now begin /assets/, so site-root deployment resolves them correctly from clean URLs with or without trailing slashes and from .html URLs.
- Footer Services links now point directly to /ducts-and-vents-cleaning/; label retained.
- Original DM Sans 400/500/600 font-face declarations moved from index.css into global.css without modification.

No layout rules, page copy, JavaScript, forms, SEO or .htaccess rules changed. User confirms browser testing completed for all pages; marked done based on user testing.

Validation: 172 asset references verified across three URL formats; local page links and CSS assets resolve; existing JavaScript and .htaccess byte-identical. Host at the domain root, as intended for replacing WordPress. Root-relative paths require an HTTP server; do not review by double-clicking HTML via file:// or by placing the site under a subfolder without path configuration.

Existing .htaccess contains internal rewrites, serving page.html at /page/ without changing the browser address. Canonical 301 redirects (if needed) and migration mapping remain deferred with SEO work. Forms/PHP/SMTP remain deferred until client approval.
