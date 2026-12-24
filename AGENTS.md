# Working on PRO ARENA

- Keep the game original. Review RIGHTS.md before changing assets, names, audio, dependencies or artwork. Do not refresh digests automatically.
- Start with the issue, diff and relevant source files. Skip binary assets, minified vendor code and full logs unless debugging those files.
- Edit dist/ directly. No application build, package install or AI service is needed. Use npm test on Node 24. Keep browser-only tools in .github/browser.
- Work in a small pull request. Let GitHub run Game checks. Inspect the failing step and a short log excerpt first. Avoid new background polling jobs.
- Check the public deployment after a release. Report what passed, what remains unverified and any owner-only step in plain language. Keep credentials and personal data out of the repo.
