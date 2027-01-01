# Runbook: server network, SSH access and error pages

Host: Proxmox VM `portfolio-webserver-vm-1` serving `portfolio.aolausoro.tech`.

```
Visitor → Cloudflare → Worker (portfolio-edge-fallback) → Tunnel
        → cloudflared on the VM → nginx :443 → app container :3000
SSH     → Tailscale only
```

No router port-forwards are needed, so a changed LAN or public IP does not
break the site.

## Phase 0: Diagnose (Proxmox console, about 10 minutes)

```bash
ip -4 addr show              # new LAN IP and subnet
ip route                     # gateway
systemctl status ssh nginx docker
sudo ss -tlnp | grep -E ':(22|80|443|3000)\b'
sudo ufw status verbose
curl -s http://127.0.0.1:3000/api/health     # expect {"status":"ok"}
curl -s https://api.ipify.org                # compare with the Cloudflare A record
```

In Cloudflare, write down the current DNS record for `portfolio` (type and
value). It is the rollback value.

## Phase 1: Restore service now (optional, about 5 minutes)

On the router, point the 80→80 and 443→443 forwards at the VM's new LAN IP and
add a DHCP reservation for it. Check that
`curl -sI https://portfolio.aolausoro.tech` returns 200.

## Phase 2a: Tailscale and SSH

1. On the Mac, serve only the setup script over the LAN (Ctrl-C afterwards):

   ```bash
   d=$(mktemp -d) && cp deploy/scripts/grant-claude-access.sh "$d/"
   shasum -a 256 "$d/grant-claude-access.sh"
   python3 -m http.server 8000 --bind <mac-lan-ip> --directory "$d"
   ```

2. On the VM console, download it, check that the hash matches, read it, run it:

   ```bash
   curl -fsSO http://<mac-lan-ip>:8000/grant-claude-access.sh
   sha256sum grant-claude-access.sh
   less grant-claude-access.sh
   sudo bash grant-claude-access.sh '<contents of the .pub file on the Mac>'
   ```

   It turns off SSH password login for every user, and gives the `claude-ops`
   user **full root** until Phase 5. Add your own key first if you log in by
   password.

3. Approve the Tailscale link it prints, and disable key expiry for
   `portfolio-vm` in the Tailscale admin console.
4. On the Mac, add to `~/.ssh/config`:

   ```
   Host portfolio-vm
     HostName <tailscale-ip>
     User claude-ops
     IdentityFile ~/.ssh/aolausoro_vm
     IdentitiesOnly yes
   ```

5. Check `ssh portfolio-vm hostname` before closing the console.

For your own login, append your public key to your user's
`~/.ssh/authorized_keys` on the VM.

## Phase 2b: Cloudflare Tunnel

1. Dashboard: create a tunnel named `portfolio-vm`. Run the install command it
   shows on the VM yourself. **The token is a secret**: do not paste it into
   chat or the repo.
2. Save the Cloudflare Origin CA root that matches the certificate type (RSA or
   ECC) to `/etc/cloudflared/origin-ca.pem`, readable by the service.
3. Add the public hostname `portfolio.aolausoro.tech` → `https://localhost:443`
   with Origin Server Name `portfolio.aolausoro.tech` and CA pool
   `/etc/cloudflared/origin-ca.pem`. Keep TLS verification on.
4. Replace the `portfolio` A record with a proxied CNAME to
   `<tunnel-id>.cfargotunnel.com`.
5. Add the `set_real_ip_from` and `real_ip_header` lines from
   `deploy/nginx/production.conf` to the live nginx site file, then
   `sudo nginx -t && sudo systemctl reload nginx`. Do not overwrite the live file:
   it differs from the repo copy (it also listens on IPv6).
6. Check `/api/health`, the homepage, and log in to `/admin`.

Rollback: restore the recorded A record (needs the Phase 1 forwards).
Do not change the zone's SSL mode or other hostnames.

## Phase 3: Close inbound ports (only after 2b is verified)

Delete the router forwards for 80, 443 and the old 8080→80, after confirming
nothing else uses them. Then on the VM:

```bash
sudo ufw delete allow 80/tcp
sudo ufw delete allow 443/tcp
sudo ufw delete allow OpenSSH      # only once Tailscale SSH works
sudo ufw status verbose
```

## Phase 4: Deploy the Worker

From `cloudflare/edge-fallback/`:

```bash
pnpm install
pnpm exec cf auth login
# Secret for viewing the site during maintenance. Keep the file out of git.
( umask 077; echo "BYPASS_TOKEN=$(openssl rand -hex 32)" > .dev.vars.production )
pnpm exec cf deploy --secrets-file .dev.vars.production
pnpm exec cf kv namespaces list
```

Then:

1. Copy the new namespace's ID into `cloudflare.config.ts`
   (`bindings.kv({ id: '...' })`) and commit, so later deploys reuse it.
2. Dashboard → the `aolausoro.tech` zone → Workers Routes → edit
   `portfolio.aolausoro.tech/*` → **fail open**. Re-check this after any later
   deploy; the config file cannot express it.

Free plan: 100,000 Worker requests a day, and every asset request counts. Past
that, fail open serves the site without the Worker.

## Maintenance mode

```bash
cd cloudflare/edge-fallback
pnpm exec cf kv keys put maintenance --namespace-id <id> --body on
pnpm exec cf kv keys delete maintenance --namespace-id <id> --force   # off
```

Changes take about a minute. To see the site while it is on, set a cookie named
`maintenance_bypass`, or send the header `x-maintenance-bypass`, with the token
value. `/api/health` is always passed through.

## Other hostnames on the zone

Closing the router forwards cuts off any other record that points at the home IP.
Check DNS before Phase 3. The apex and `www` are handled by a Cloudflare
redirect rule to `portfolio.aolausoro.tech`.

## Phase 5: Clean up

```bash
sudo rm /etc/sudoers.d/90-claude-ops          # drop Claude's root
sudo deluser --remove-home claude-ops         # or revoke Claude entirely
```

## Troubleshooting

| Symptom | Check |
|---|---|
| Branded page, tunnel shows down | `systemctl status cloudflared`, `journalctl -u cloudflared` |
| Branded page, tunnel healthy | `docker compose ps` in `/opt/aolausoro`, nginx error log |
| TLS errors in the cloudflared log | CA pool path and Origin Server Name |
| Cannot SSH | `tailscale status`, then the Proxmox console |

## Limits

- The Worker cannot cover a Cloudflare-wide outage.
- One tunnel on one VM: home power or internet loss still means downtime, now
  with the branded page.
