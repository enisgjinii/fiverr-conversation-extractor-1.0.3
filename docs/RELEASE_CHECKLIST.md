# Release Checklist — v2.2.0 (local import + visible capture)

- [ ] No automatic Fiverr requests
- [ ] No bulk data extraction
- [ ] No Live Mode
- [ ] No background Fiverr polling
- [ ] No automated messaging
- [ ] No account write operations
- [ ] No cookies permission
- [ ] No authentication storage
- [ ] No remote analytics / telemetry / third-party backend
- [ ] No remote code
- [ ] Permissions = `storage`, `downloads`, `sidePanel`, `activeTab`, `scripting` only
- [ ] No `host_permissions` / content scripts
- [ ] Visible capture reads rendered DOM only and makes no network requests
- [ ] Privacy policy matches behavior
- [ ] Store disclosures match behavior
- [ ] Affirmative consent (unchecked by default)
- [ ] Local-data deletion works
- [ ] `node scripts/safety-audit.mjs` passes
- [ ] `./build.sh` succeeds
- [ ] Dist audited (no `content.js`, no `credentials`, no `/inbox/contacts`)
- [ ] Screenshots show Visible Capture / Import / Archive / Export / Privacy (not Fetch All / Live Mode)
- [ ] Version `2.2.0` consistent in manifest + ZIP name
- [ ] ZIP contains only production files (manifest at root)

**Verdict target:** READY FOR REVIEW only if every box is checked.
