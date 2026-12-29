#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
VSCODE_DIR="${ROOT}/vscode"
REPO_URL="https://github.com/microsoft/vscode.git"

# Optional explicit tag, otherwise fetch latest non-prerelease tag from GitHub API
TARGET_TAG="${1:-}"
if [[ -z "${TARGET_TAG}" ]]; then
	if command -v gh >/dev/null 2>&1; then
		TARGET_TAG="$(gh api repos/microsoft/vscode/releases/latest --jq '.tag_name')"
	else
		TARGET_TAG="$(curl -fsSL https://api.github.com/repos/microsoft/vscode/releases/latest | python3 -c 'import json,sys; print(json.load(sys.stdin)["tag_name"])')"
	fi
fi

if [[ -z "${TARGET_TAG}" ]]; then
	echo "ERROR: Could not determine latest stable VS Code release tag." >&2
	exit 1
fi

echo "==> Target stable tag: ${TARGET_TAG}"

if [[ ! -d "${VSCODE_DIR}/.git" ]]; then
	echo "==> Cloning ${REPO_URL} at tag ${TARGET_TAG}..."
	git clone --depth 1 --branch "${TARGET_TAG}" "${REPO_URL}" "${VSCODE_DIR}"
else
	echo "==> Resetting existing clone and fetching tag ${TARGET_TAG}..."
	git -C "${VSCODE_DIR}" checkout -- .
	git -C "${VSCODE_DIR}" clean -fd
	git -C "${VSCODE_DIR}" fetch --depth 1 origin "refs/tags/${TARGET_TAG}:refs/tags/${TARGET_TAG}"
	git -C "${VSCODE_DIR}" checkout --detach "${TARGET_TAG}"
fi

echo "==> Running build.sh (${2:-rpm})..."
exec "${ROOT}/build.sh" "${2:-rpm}"
