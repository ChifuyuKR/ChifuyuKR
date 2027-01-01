<p>
<picture>
  <source media="(max-width: 600px)" srcset="https://raw.githubusercontent.com/ChifuyuKR/ChifuyuKR/output/room-fr-narrow.svg">
  <img alt="Une pièce au crépuscule, avec une grande fenêtre encadrée de roses donnant sur un jardin. Un ange aux cheveux roux en costume, auréole flottante, est assis, tourné vers trois écrans : Kyllian &quot;Chifuyu&quot; R, SysSecOps, la courbe des contributions sur un an et une liste de services. Un chat est dans une corbeille en polaire sur le bureau, à côté d'une tasse de café fumante." src="https://raw.githubusercontent.com/ChifuyuKR/ChifuyuKR/output/room-fr-wide.svg" width="100%">
</picture>
</p>

Je travaille là où se croisent systèmes, sécurité et exploitation : faire tourner l'infrastructure, la surveiller, et en tenir éloignés ceux qui n'ont rien à y faire. Hors service, je m'occupe de mon homelab et j'écris des mods et des datapacks Minecraft.

<sub><a href="README.md">English</a> · Français</sub>

## Services en place

<p>
<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/ChifuyuKR/ChifuyuKR/output/rack-fr-dark-narrow.svg">
  <source media="(max-width: 600px)" srcset="https://raw.githubusercontent.com/ChifuyuKR/ChifuyuKR/output/rack-fr-light-narrow.svg">
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/ChifuyuKR/ChifuyuKR/output/rack-fr-dark-wide.svg">
  <img alt="Plateforme: Linux (Debian, Ubuntu), Docker, Kubernetes, Proxmox, Coolify. Réseau: BGP, VXLAN, GRE, IP failover, MikroTik, WireGuard, Tailscale, IPsec. Web: Nginx. Sécurité: Cloudflare. Cloud: AWS, Vercel, Cloudflare. Automatisation: Ansible, Terraform, GitHub Actions, GitLab CI. Supervision: Grafana, Prometheus, Netdata. Stockage: Ceph, ZFS, Proxmox Backup Server. Données: PostgreSQL, MariaDB, MongoDB, Redis, RabbitMQ. Code: Java, Kotlin, JavaScript, TypeScript, Python, Bash, Git, npm." src="https://raw.githubusercontent.com/ChifuyuKR/ChifuyuKR/output/rack-fr-light-wide.svg" width="100%">
</picture>
</p>

## Compétences

| Niveau | Outils |
| --- | --- |
| **Expert** | Linux (Debian, Ubuntu), Docker, Kubernetes, npm, Proxmox, Proxmox Backup Server, Cloudflare, Grafana, Nginx, WireGuard |
| **Intermédiaire** | AWS, Vercel, Coolify, GitHub Actions, GitLab CI, Traefik, IPsec, OpenVPN, Prometheus, Netdata, Ceph, ZFS, PostgreSQL, MongoDB, MariaDB, Redis, RabbitMQ |
| **Correct** | Java, Kotlin, JavaScript, TypeScript, Ansible, Terraform, OpenTofu |

**Réseau et sécurité :** BGP, VXLAN, GRE, IP failover, MikroTik, Tailscale, Sophos

**Scripts et outils :** Bash, Python, Git

## Infrastructure et sécurité

**[whatsapp-mcp](https://github.com/ChifuyuKR/whatsapp-mcp)** donne à une IA un accès en lecture seule à vos messages WhatsApp, que ce soit Claude ou un modèle qui tourne chez vous. Il est placé derrière un tunnel Cloudflare avec Access et une règle IP : aucun port n'est ouvert sur votre réseau. Le README détaille aussi les risques. `JavaScript` `Docker`

## Projets perso

**[Temporality](https://github.com/ChifuyuKR/temporality_datapack_SVL)** est un datapack conçu pour le F4 de la saison 30 de [Survisland](https://survisland.fr), une aventure Minecraft de survie et de stratégie. C'est un parcours de réflexion et de déduction à travers le temps : la même map existe au passé, au présent et au futur, et on passe de l'une à l'autre d'un clic droit avec un item. Le dépôt contient uniquement le datapack : la map reste ma propriété et celle de Survisland. `mcfunction`

**[astral-utils](https://astralutils.chifu.fr)** est un mod pour la communauté Astral Realms. Il ajoute un badge à chaque parchemin de quête selon sa mission et affiche la progression à l'écran. `Java` `privé`

**[Chifu-Custom](https://github.com/ChifuyuKR/Chifu-Custom)** est le thème LinkStack de [chifu.fr](https://chifu.fr). `CSS` `Blade`

<details>
<summary><b>Runbook : un service ne répond plus</b></summary>
<br>

**Objectif :** rétablir le service d'abord, chercher la cause profonde ensuite. Noter l'heure de chaque action dès le début.

**1. Confirmer et mesurer l'impact**

Tester depuis l'intérieur et depuis l'extérieur du réseau. Dans Grafana, relever l'heure de début et ce qui a changé juste avant : déploiement, configuration, certificat.

```sh
curl -sS -o /dev/null -w '%{http_code} %{time_total}s\n' https://app.example.com
```

Un code 52x renvoyé par Cloudflare désigne le lien avec le serveur d'origine : passer aux étapes 2 et 3.

**2. Vérifier le DNS et le réseau**

Le nom doit pointer vers la bonne adresse, et le chemin ne doit pas perdre de paquets jusqu'à la destination.

```sh
dig +short app.example.com
mtr -rwc 20 app.example.com
```

Sur un routeur MikroTik (RouterOS 7), `/routing/bgp/session/print` montre si les sessions BGP sont établies.

**3. Vérifier la machine**

Chercher un disque plein, une mémoire saturée ou une unité systemd en échec.

```sh
systemctl --failed
df -h && free -h
journalctl -p err --since '1 hour ago'
```

**4. Vérifier le service**

Repérer les pods en erreur, puis lire leurs événements et les journaux du conteneur précédent.

```sh
kubectl get pods -A -o wide | grep -vE 'Running|Completed'
kubectl -n NAMESPACE describe pod POD
kubectl -n NAMESPACE logs POD --previous
```

Avec Docker seul : `docker ps -a`, puis `docker logs --tail 100 CONTENEUR`.

**5. Rétablir**

Si la panne suit un déploiement, revenir à la version précédente. Sinon, sauvegarder les journaux avant tout redémarrage.

```sh
kubectl -n NAMESPACE rollout history deployment/APP
kubectl -n NAMESPACE rollout undo deployment/APP
kubectl -n NAMESPACE rollout status deployment/APP
```

**En cas de doute sur une intrusion :** ne rien redémarrer. Isoler la machine du réseau, conserver les journaux et un instantané, puis révoquer les accès exposés.

**6. Valider et clore**

Refaire les tests de l'étape 1, puis surveiller les courbes pendant 15 minutes. Rédiger ensuite le compte rendu : chronologie, cause, correctif, et l'alerte qui aurait dû prévenir plus tôt.

</details>

<sub>La courbe de l'écran de gauche utilise de vraies données et est redessinée chaque jour. Illustrations d'<b>Angel_TPI</b>, réalisées pour mes overlays de stream et adaptées ici (jardin, ange, chat, ronces). Animation de l'auréole et détourage du personnage par Claude. <a href="https://openclipart.org/detail/241541/coffee-mug">Tasse</a> et <a href="https://openclipart.org/detail/254428/shaded-red-rose">roses des ronces</a> : Openclipart, CC0.</sub>
