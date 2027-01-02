# Handoff — 2027-01-01 — Network change, tunnel and error pages

Branch: `feature/tunnel-and-error-pages` (uncommitted).

## Problem

`portfolio.aolausoro.tech` returned 522 after the VM's LAN IP changed and the
router forwards pointed nowhere. It then returned 500 because GitHub secrets had
been updated after the last deploy; redeploying fixed that.

## Done

- SSH over Tailscale with keys only.
- Cloudflare Tunnel with TLS verification against the Origin CA; real visitor IP
  restored in the live nginx config (edited in place, not overwritten).
- Router forwards and public UFW rules removed; rebooted and recovered.
- Worker deployed, route set to fail open; maintenance mode and an app outage
  tested live.
- Apex and `www` redirect to `portfolio` (302); unused `mail` and `ollama`
  records deleted.
- Payload `debug` off in production (API errors no longer include stack traces).

## Notes

- `/api/health` does not check the database.
- Integration tests need a database and secret; CI provides both.
- Merged as PR #7 with an admin override; deploy verified, no stack traces in
  API errors. Temporary sudo for `claude-ops` removed.
