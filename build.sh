#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
VSCODE_DIR="${ROOT}/vscode"
OVERLAY_DIR="${ROOT}/overlay"
PATCHES_DIR="${ROOT}/patches"

if [[ ! -d "${VSCODE_DIR}/.git" ]]; then
	echo "ERROR: ${VSCODE_DIR} not found. Run ./update.sh or clone microsoft/vscode first." >&2
	exit 1
fi

# Load nvm if available and switch to VS Code's .nvmrc
for NVM_CANDIDATE in "${NVM_DIR:-}" "/opt/nvm" "${HOME}/.nvm"; do
	if [[ -n "${NVM_CANDIDATE}" && -s "${NVM_CANDIDATE}/nvm.sh" ]]; then
		export NVM_DIR="${NVM_CANDIDATE}"
		# shellcheck disable=SC1090
		source "${NVM_DIR}/nvm.sh"
		break
	fi
done

if command -v nvm >/dev/null 2>&1 && [[ -f "${VSCODE_DIR}/.nvmrc" ]]; then
	REQUIRED_NODE="$(tr -d '[:space:]' < "${VSCODE_DIR}/.nvmrc")"
	echo "==> Using Node ${REQUIRED_NODE} (from vscode/.nvmrc)"
	nvm use "${REQUIRED_NODE}"
fi

echo "==> Node: $(node -v) | pnpm: $(pnpm -v)"

echo "==> Resetting upstream clone working tree..."
git -C "${VSCODE_DIR}" checkout -- .
git -C "${VSCODE_DIR}" clean -fd -- src/vs/workbench/contrib/karam

echo "==> Applying overlay from ${OVERLAY_DIR}..."
# Copy everything except LOGOS.md
rsync -a --exclude='LOGOS.md' "${OVERLAY_DIR}/" "${VSCODE_DIR}/"

echo "==> Applying patches from ${PATCHES_DIR}..."
shopt -s nullglob
PATCHES=("${PATCHES_DIR}"/*.patch)
shopt -u nullglob
for patch in "${PATCHES[@]}"; do
	echo "  -> Checking $(basename "${patch}")"
	if ! git -C "${VSCODE_DIR}" apply --check "${patch}"; then
		echo "ERROR: Patch failed cleanly check: ${patch}" >&2
		echo "Stopping immediately. Please inspect the conflict above." >&2
		exit 1
	fi
	git -C "${VSCODE_DIR}" apply "${patch}"
	echo "  -> Applied $(basename "${patch}")"
done

MODE="${1:-rpm}"
cd "${VSCODE_DIR}"

echo "==> Installing dependencies with pnpm..."
PNPM_CONFIG_FROZEN_LOCKFILE=true pnpm install --frozen-lockfile

case "${MODE}" in
	dev)
		echo "==> Ensuring Electron binary..."
		pnpm run electron
		echo "==> Building Karam (dev mode)..."
		pnpm run compile-client
		echo "==> Done! Launch dev build with: ./vscode/scripts/code.sh"
		;;
	rpm)
		echo "==> Building Karam minified Linux x64 bundle..."
		pnpm run gulp vscode-linux-x64-min
		if [[ -d "${ROOT}/local-assets/extensions" ]]; then
			echo "==> Bundling local system extensions..."
			cp -r "${ROOT}/local-assets/extensions/"* "${ROOT}/VSCode-linux-x64/resources/app/extensions/"
		fi
		echo "==> Preparing RPM build root..."
		pnpm run gulp vscode-linux-x64-prepare-rpm
		if [[ -d "${ROOT}/local-assets/fonts" ]]; then
			echo "==> Bundling local fonts into RPM..."
			mkdir -p "${VSCODE_DIR}/.build/linux/rpm/x86_64/rpmbuild/BUILD/usr/share/fonts/karam"
			cp -f "${ROOT}/local-assets/fonts/"* "${VSCODE_DIR}/.build/linux/rpm/x86_64/rpmbuild/BUILD/usr/share/fonts/karam/"
		fi
		echo "==> Packaging RPM..."
		pnpm run gulp vscode-linux-x64-build-rpm
		RPM_PATH="$(ls -t "${VSCODE_DIR}"/.build/linux/rpm/x86_64/karam-*.rpm 2>/dev/null | head -n 1 || true)"
		if [[ -n "${RPM_PATH}" ]]; then
			cp -f "${RPM_PATH}" "${ROOT}/"
			echo "==> Built RPM: ${ROOT}/$(basename "${RPM_PATH}")"
		else
			echo "ERROR: Expected RPM not found under .build/linux/rpm/x86_64/" >&2
			exit 1
		fi
		;;
	*)
		echo "Usage: ./build.sh [dev|rpm]" >&2
		exit 1
		;;
esac
