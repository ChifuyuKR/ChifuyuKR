<p>
<picture>
  <source media="(max-width: 600px)" srcset="https://raw.githubusercontent.com/ChifuyuKR/ChifuyuKR/output/room-en-narrow.svg">
  <img alt="A room at dusk with a wide, rose-framed window onto a garden. A red-haired angel in a suit, halo floating above, sits turned towards three monitors showing Kyllian &quot;Chifuyu&quot; R, SysSecOps, a chart of the last year of contributions and a list of services. A cat sits in a fleece bed on the desk, next to a steaming mug of coffee." src="https://raw.githubusercontent.com/ChifuyuKR/ChifuyuKR/output/room-en-wide.svg" width="100%">
</picture>
</p>

I work where systems, security and operations meet: running infrastructure, watching it, and keeping the wrong people out of it. Off shift, I run my homelab and write Minecraft mods and datapacks.

<sub>English · <a href="README.fr.md">Français</a></sub>

## Services in place

<p>
<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/ChifuyuKR/ChifuyuKR/output/rack-en-dark-narrow.svg">
  <source media="(max-width: 600px)" srcset="https://raw.githubusercontent.com/ChifuyuKR/ChifuyuKR/output/rack-en-light-narrow.svg">
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/ChifuyuKR/ChifuyuKR/output/rack-en-dark-wide.svg">
  <img alt="Platform: Linux (Debian, Ubuntu), Docker, Kubernetes, Proxmox, Coolify. Network: BGP, VXLAN, GRE, IP failover, MikroTik, WireGuard, Tailscale, IPsec. Web: Nginx. Security: Cloudflare. Cloud: AWS, Vercel, Cloudflare. Automation: Ansible, Terraform, GitHub Actions, GitLab CI. Monitoring: Grafana, Prometheus, Netdata. Storage: Ceph, ZFS, Proxmox Backup Server. Data: PostgreSQL, MariaDB, MongoDB, Redis, RabbitMQ. Code: Java, Kotlin, JavaScript, TypeScript, Python, Bash, Git, npm." src="https://raw.githubusercontent.com/ChifuyuKR/ChifuyuKR/output/rack-en-light-wide.svg" width="100%">
</picture>
</p>

## Skills

| Level | Tools |
| --- | --- |
| **Expert** | Linux (Debian, Ubuntu), Docker, Kubernetes, npm, Proxmox, Proxmox Backup Server, Cloudflare, Grafana, Nginx, WireGuard |
| **Intermediate** | AWS, Vercel, Coolify, GitHub Actions, GitLab CI, Traefik, IPsec, OpenVPN, Prometheus, Netdata, Ceph, ZFS, PostgreSQL, MongoDB, MariaDB, Redis, RabbitMQ |
| **Comfortable** | Java, Kotlin, JavaScript, TypeScript, Ansible, Terraform, OpenTofu |

**Networking and security:** BGP, VXLAN, GRE, IP failover, MikroTik, Tailscale, Sophos

**Scripting and tools:** Bash, Python, Git

## Infrastructure and security

**[whatsapp-mcp](https://github.com/ChifuyuKR/whatsapp-mcp)** gives an AI read-only access to your WhatsApp messages, whether that is Claude or a model running at home. It sits behind a Cloudflare Tunnel with Access and an IP rule, so no port is opened on your network. The README also spells out the risks. `JavaScript` `Docker`

## Personal projects

**[Temporality](https://github.com/ChifuyuKR/temporality_datapack_SVL)** is a datapack built for the F4 of season 30 of [Survisland](https://survisland.fr), a French Minecraft survival and strategy game. It is a puzzle and deduction course through time: the same map exists in the past, the present and the future, and you jump between them by right-clicking an item. The repository contains the datapack only: the map remains the property of Survisland and myself. `mcfunction`

**[astral-utils](https://astralutils.chifu.fr)** is a mod for the Astral Realms community. It puts a badge on each quest scroll according to its mission and tracks progress on screen. `Java` `private`

**[Chifu-Custom](https://github.com/ChifuyuKR/Chifu-Custom)** is the LinkStack theme behind [chifu.fr](https://chifu.fr). `CSS` `Blade`

<details>
<summary><b>Runbook: a service stops responding</b></summary>
<br>

**Goal:** restore service first, look for the root cause afterwards. Write down the time of every action from the start.

**1. Confirm and measure the impact**

Test from inside and from outside the network. In Grafana, note when it started and what changed just before: a deployment, a configuration, a certificate.

```sh
curl -sS -o /dev/null -w '%{http_code} %{time_total}s\n' https://app.example.com
```

A 52x code returned by Cloudflare points to the link with the origin server: go to steps 2 and 3.

**2. Check DNS and the network**

The name must point to the right address, and the path must not lose packets all the way to the destination.

```sh
dig +short app.example.com
mtr -rwc 20 app.example.com
```

On a MikroTik router (RouterOS 7), `/routing/bgp/session/print` shows whether the BGP sessions are established.

**3. Check the machine**

Look for a full disk, exhausted memory or a failed systemd unit.

```sh
systemctl --failed
df -h && free -h
journalctl -p err --since '1 hour ago'
```

**4. Check the service**

Find the failing pods, then read their events and the logs of the previous container.

```sh
kubectl get pods -A -o wide | grep -vE 'Running|Completed'
kubectl -n NAMESPACE describe pod POD
kubectl -n NAMESPACE logs POD --previous
```

With Docker alone: `docker ps -a`, then `docker logs --tail 100 CONTAINER`.

**5. Restore**

If the outage follows a deployment, go back to the previous version. Otherwise, save the logs before restarting anything.

```sh
kubectl -n NAMESPACE rollout history deployment/APP
kubectl -n NAMESPACE rollout undo deployment/APP
kubectl -n NAMESPACE rollout status deployment/APP
```

**If an intrusion is possible:** restart nothing. Isolate the machine from the network, keep the logs and a snapshot, then revoke the exposed credentials.

**6. Confirm and close**

Run the tests from step 1 again, then watch the graphs for 15 minutes. Then write the report: timeline, cause, fix, and the alert that should have fired sooner.

</details>

<sub>The chart on the left screen uses real data and is redrawn every day. Artwork by <b>Angel_TPI</b>, made for my stream overlays and adapted here (garden, angel, cat, brambles). Halo animation and character cut-out by Claude. <a href="https://openclipart.org/detail/241541/coffee-mug">Mug</a> and <a href="https://openclipart.org/detail/254428/shaded-red-rose">roses on the brambles</a>: Openclipart, CC0.</sub>
