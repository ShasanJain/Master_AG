# Web Architect Plugin Rules

- Generated standalone websites live under `apps/<slug>/` and keep `.webstudio-meta.json`, `robots.txt`, `sitemap.xml`, `llms.txt`, and `404.html`.
- Never claim a generated website passes quality standards before running `python execution/web_studio_engine.py qa --dir apps/<slug>` (`anti_slop_passed: true`) and checking screenshots.
- Keep desktop (`1280px`/`1440px`) and phone (`390px`) viewports free of console/page errors and horizontal overflow.
