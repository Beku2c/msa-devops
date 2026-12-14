# MSA DevOps Lab — B241940087
Two Node.js HTTP services, Docker images, Kubernetes, Argo CD GitOps and Istio sidecars.

Initial push builds v1 and order images; wait for CI GitOps commit, then pull main before changing inventory/version.js to v2. Create public Docker Hub repositories msa-order and msa-inventory, and GitHub repo msa-devops. Add repository secrets DOCKERHUB_USERNAME and DOCKERHUB_TOKEN (write). No secrets in source.

Install Istio sidecar control plane first; then pre-create and label namespace msa-lab before applying argocd/application.yaml. Mesh routing is intentionally separate from GitOps deploy path. Apply destination-rule and baseline after v1 is running, before pushing v2. Keep baseline during v2 deployment; apply canary only for measurement.

Read-only test: BOOK01 quantity 1. Confirmed=200, insufficient=409, invalid=400, inventory unavailable=503 (PENDING, no persisted order). Inventory stock is in-memory synthetic data; no reservation or real checkout.

From project root, after workloads are ready:
- kubectl apply -f mesh/destination-rule.yaml
- kubectl apply -f mesh/baseline.yaml
- kubectl exec -n msa-lab deploy/order -c order -- node /app/load.js baseline
- kubectl apply -f mesh/canary.yaml
- kubectl exec -n msa-lab deploy/order -c order -- node /app/load.js canary
- kubectl apply -f mesh/delay.yaml
- kubectl exec -n msa-lab deploy/order -c order -- node /app/load.js delay
- kubectl apply -f mesh/rollback.yaml
- kubectl exec -n msa-lab deploy/order -c order -- node /app/load.js rollback
Wait for proxy configuration convergence after every routing change, and check before measurement. Load script measures all 120 attempts, concurrency 5, nearest-rank p95, client timeout 5s and order upstream timeout 2s. HTTP 200 with CONFIRMED and valid version is success. Unknown version is not guessed; use inventory logs with matching runId to check actual arrivals.

Predetermined gates (record before experiments): success >=99%, p95 <=300 ms and <=baseline+200 ms, baseline/rollback 0 v2, canary observed v2 share 5–15% (sampling tolerance; report if outside). Delay test uses 500ms on all inventory calls; if thresholds fail, do not expand under that condition; restore v1-only and verify.
