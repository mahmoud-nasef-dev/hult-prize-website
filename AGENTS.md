# Project instructions

The active website is in `mockup/`. Make requested website changes in that folder and preserve its working relative links and assets. The user's normal preview opens `mockup/index.html` directly with `preview-site.bat`. Keep this file-based workflow working for Arabic and English.

Do not start a local server, create a separate local preview URL, deploy, or publish as a routine part of the workflow unless the user explicitly requests it or a specific feature cannot be verified without one. If a server is technically necessary, explain the dependency and keep `mockup/` as the source of truth.

After making changes, check the affected pages and interactions through the actual website entry points. Report what was verified and clearly identify anything not visually tested. Do not claim a visual effect was verified solely because code exists. Keep the existing preview archive in sync when the user is relying on that archive.
