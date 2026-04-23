# Star Conflict Launch Runbook

## Deployment Mapping

- GitHub repository: `gateszhangc/starconflict`
- Git branch: `main`
- Dokploy project: `n/a` (this site deploys through ArgoCD)
- Image repository: `registry.144.91.77.245.sslip.io/starconflict`
- K8s manifest path: `deploy/k8s/overlays/prod`
- Argo CD application: `starconflict`
- Primary domain: `starconflict.homes`
- Route: `gateszhangc/starconflict -> main -> registry.144.91.77.245.sslip.io/starconflict -> deploy/k8s/overlays/prod -> ArgoCD starconflict`

## Runtime Chain

1. Push to `main`.
2. GitHub Actions runs Playwright browser tests.
3. GitHub Actions submits a Kaniko build job into Kubernetes namespace `webapp-build`.
4. The build job pushes `registry.144.91.77.245.sslip.io/starconflict:<git-sha>`.
5. GitHub Actions updates `deploy/k8s/overlays/prod/kustomization.yaml` `newTag`.
6. Argo CD auto-syncs `starconflict` into namespace `starconflict`.

## Required Platform State

- Build namespace: `webapp-build`
- Build trigger service account: `github-build-trigger`
- Build service account: `kaniko-builder`
- Registry secret: `webapp-registry-push`
- Ingress class: `nginx`
- Cluster issuer: `letsencrypt-prod`
- GitHub Actions secret: `KUBE_CONFIG_DATA` (base64-encoded kubeconfig for `webapp-build` release jobs)

## One-Time Argo CD Bootstrap

Apply the app resources from this repository after the GitHub repo exists:

```bash
kubectl apply -f deploy/argocd/appproject.yaml
kubectl apply -f deploy/argocd/application.yaml
```

## Cloudflare And GSC

- Delegate `starconflict.homes` nameservers from Porkbun to Cloudflare.
- Create apex `A` record for `starconflict.homes` -> `144.91.77.245`.
- Create `www` `CNAME` -> `starconflict.homes`.
- Enable Cloudflare proxy on both records after nameserver cutover.
- Keep GA4 and Clarity disabled for this project.
- Verify `sc-domain:starconflict.homes` in Google Search Console.
- Submit `https://starconflict.homes/sitemap.xml`.

## Verification

Run locally before shipping:

```bash
npm ci
npm test
```

Validate live after Argo sync:

```bash
curl -I https://starconflict.homes/
curl https://starconflict.homes/healthz
curl https://starconflict.homes/robots.txt
curl https://starconflict.homes/sitemap.xml
argocd app get starconflict
```
