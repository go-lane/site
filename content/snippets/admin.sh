kubectl -n lane get secret lane-initial-admin-secret -o jsonpath='{.data.password}' | base64 -d && echo
