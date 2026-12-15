(
  set -eu
  umask 077
  unset HELM_KUBEAPISERVER HELM_KUBETOKEN HELM_KUBECAFILE HELM_KUBECONTEXT HELM_NAMESPACE
  tmp=$(mktemp -d)
  export KUBECONFIG="$tmp/config" KIND_EXPERIMENTAL_PROVIDER=docker
  name=lane-$(openssl rand -hex 5)
  image=$name:local
  cleanup() {
    kind delete cluster --name "$name" --kubeconfig "$KUBECONFIG"
    docker image rm "$image" >/dev/null
    rm -rf "$tmp"
  }
  trap cleanup EXIT
  trap 'exit 1' HUP INT TERM
  docker build -t "$image" --build-arg VERSION={{version}} .
  docker pull postgres:{{postgres}}-alpine
  kind create cluster --name "$name" --image kindest/node:v{{kubernetes}} --wait 120s
  kind load docker-image --name "$name" "$image" postgres:{{postgres}}-alpine
  openssl rand -hex 24 | tr -d '\n' > "$tmp/password"
  openssl rand -hex 32 | tr -d '\n' > "$tmp/setup"
  printf 'postgresql://postgres:%s@pg:5432/postgres?sslmode=disable' \
    "$(cat "$tmp/password")" > "$tmp/url"
  kubectl create secret generic pg --from-file=POSTGRES_PASSWORD="$tmp/password"
  kubectl create deployment pg --image=postgres:{{postgres}}-alpine --replicas=0
  kubectl set env deployment/pg --from=secret/pg
  kubectl scale deployment/pg --replicas=1
  kubectl expose deployment pg --port=5432
  kubectl rollout status deployment/pg --timeout=90s
  kubectl create secret generic lane-secrets \
    --from-file=DATABASE_URL="$tmp/url" --from-file=LANE_BOOTSTRAP_TOKEN="$tmp/setup"
  helm install lane ./charts/lane --wait --timeout 5m \
    --set deploymentMode=combined,secureCookie=false \
    --set image.repository="$name",image.tag=local,image.pullPolicy=Never
  helm test lane
  printf '\nSetup token — private terminal only\n'
  cat "$tmp/setup"
  printf '\nOpen http://127.0.0.1:18090/ once forwarding starts. Ctrl+C deletes this lab.\n'
  kubectl port-forward service/lane-all 18090:80
)
