/*---------------------------------------------------------------------------------------------
 *  Copyright (c) mihir-ax. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { mainWindow } from '../../../../base/browser/window.js';
import { CancellationToken } from '../../../../base/common/cancellation.js';
import { DisposableStore } from '../../../../base/common/lifecycle.js';
import { isMacintosh, isWindows } from '../../../../base/common/platform.js';
import { joinPath } from '../../../../base/common/resources.js';
import { URI } from '../../../../base/common/uri.js';
import { localize } from '../../../../nls.js';
import { IExtensionGalleryService, IGalleryExtension } from '../../../../platform/extensionManagement/common/extensionManagement.js';
import { ExtensionType } from '../../../../platform/extensions/common/extensions.js';
import { IFileService } from '../../../../platform/files/common/files.js';
import { IStorageService, StorageScope, StorageTarget } from '../../../../platform/storage/common/storage.js';
import { IUserDataProfilesService } from '../../../../platform/userDataProfile/common/userDataProfile.js';
import { IWorkbenchExtensionManagementService } from '../../../services/extensionManagement/common/extensionManagement.js';
import { IHostService } from '../../../services/host/browser/host.js';
import { IPathService } from '../../../services/path/common/pathService.js';

export const SETUP_DONE_KEY = 'karam.setupDone';
const INTRO_DAY_KEY = 'karam.introDay';
const USED_LINES_KEY = 'karam.usedLines';

/**
 * Verified Open VSX default extension pack:
 * - All Open VSX-available extensions from mihir-ax's VS Code setup
 * - Open VSX replacements for proprietary Microsoft extensions
 *   (basedpyright for Pylance, clangd + CodeLLDB for cpptools,
 *    remote-oss.remote-containers for Remote Containers,
 *    ms-vscode.js-debug for js-debug-nightly, open-remote-ssh)
 */
export const KARAM_DEFAULT_EXTENSIONS: readonly string[] = [
	// User's VS Code extensions available on Open VSX
	'charliermarsh.ruff',
	'dbaeumer.vscode-eslint',
	'esbenp.prettier-vscode',
	'formulahendry.code-runner',
	'grapecity.gc-excelviewer',
	'humao.rest-client',
	'mechatroner.rainbow-csv',
	'mikestead.dotenv',
	'ms-python.black-formatter',
	'ms-python.debugpy',
	'ms-python.python',
	'ms-python.vscode-python-envs',
	'ms-toolsai.jupyter',
	'ms-toolsai.jupyter-keymap',
	'ms-toolsai.jupyter-renderers',
	'ms-toolsai.vscode-jupyter-cell-tags',
	'ms-toolsai.vscode-jupyter-slideshow',
	'pkief.material-icon-theme',
	'streetsidesoftware.code-spell-checker',
	'usernamehw.errorlens',
	'yoavbls.pretty-ts-errors',
	// Open VSX alternatives / replacements
	'detachhead.basedpyright',
	'llvm-vs-code-extensions.vscode-clangd',
	'vadimcn.vscode-lldb',
	'remote-oss.remote-containers',
	'ms-vscode.js-debug',
	'jeanp413.open-remote-ssh',
];

export interface IKaramSetupServices {
	readonly storageService: IStorageService;
	readonly fileService: IFileService;
	readonly pathService: IPathService;
	readonly userDataProfilesService: IUserDataProfilesService;
	readonly extensionGalleryService: IExtensionGalleryService;
	readonly extensionManagementService: IWorkbenchExtensionManagementService;
	readonly hostService: IHostService;
}

interface IInstallSummary {
	installed: number;
	skipped: number;
	unavailable: string[];
	failed: string[];
	cancelled?: boolean;
}

function getVsCodeUserDir(home: URI): URI {
	if (isMacintosh) {
		return joinPath(home, 'Library', 'Application Support', 'Code', 'User');
	}
	if (isWindows) {
		return joinPath(home, 'AppData', 'Roaming', 'Code', 'User');
	}
	return joinPath(home, '.config', 'Code', 'User');
}

function getVsCodeExtensionsManifest(home: URI): URI {
	return joinPath(home, '.vscode', 'extensions', 'extensions.json');
}

async function safeExists(fileService: IFileService, uri: URI): Promise<boolean> {
	try {
		return await fileService.exists(uri);
	} catch {
		return false;
	}
}

export async function installExtensionsFromOpenVsx(
	extensionIds: readonly string[],
	services: IKaramSetupServices,
	onProgress?: (message: string) => void
): Promise<IInstallSummary> {
	const summary: IInstallSummary = { installed: 0, skipped: 0, unavailable: [], failed: [] };
	const uniqueIds = Array.from(new Set(extensionIds.map(id => id.trim().toLowerCase()).filter(Boolean)));
	if (uniqueIds.length === 0) {
		return summary;
	}

	let installedSet = new Set<string>();
	try {
		const local = await services.extensionManagementService.getInstalled(ExtensionType.User);
		installedSet = new Set(local.map(ext => ext.identifier.id.toLowerCase()));
	} catch {
		// Continue even if reading installed list fails
	}

	const toInstall = uniqueIds.filter(id => {
		if (installedSet.has(id)) {
			summary.skipped++;
			return false;
		}
		return true;
	});

	if (toInstall.length === 0) {
		onProgress?.(localize('karam.setup.allInstalled', "All {0} extensions are already installed.", uniqueIds.length));
		return summary;
	}

	onProgress?.(localize('karam.setup.fetching', "Looking up {0} extensions on Open VSX...", toInstall.length));
	let found: IGalleryExtension[] = [];
	try {
		found = await services.extensionGalleryService.getExtensions(toInstall.map(id => ({ id })), CancellationToken.None);
	} catch {
		summary.failed.push(...toInstall);
		return summary;
	}

	const foundIds = new Set(found.map(ext => ext.identifier.id.toLowerCase()));
	for (const id of toInstall) {
		if (!foundIds.has(id)) {
			summary.unavailable.push(id);
		}
	}

	if (found.length === 0) {
		return summary;
	}

	onProgress?.(localize('karam.setup.installingBatch', "Installing {0} extensions from Open VSX (approve publisher trust prompt if shown)...", found.length));
	try {
		const results = await services.extensionManagementService.installGalleryExtensions(
			found.map(extension => ({ extension, options: { isMachineScoped: false } }))
		);
		for (const res of results) {
			if (res.local && !res.error) {
				summary.installed++;
			} else {
				summary.failed.push(res.identifier.id);
			}
		}
	} catch {
		summary.cancelled = true;
	}

	return summary;
}

function formatSummary(summary: IInstallSummary): string {
	if (summary.cancelled) {
		return localize('karam.setup.sumCancelled', "Install cancelled — you can install extensions anytime from Karam: Open Setup or Extensions view.");
	}
	const parts: string[] = [];
	parts.push(localize('karam.setup.sumInstalled', "{0} installed", summary.installed));
	if (summary.skipped > 0) {
		parts.push(localize('karam.setup.sumSkipped', "{0} already installed", summary.skipped));
	}
	if (summary.unavailable.length > 0) {
		parts.push(localize('karam.setup.sumUnavailable', "{0} not on Open VSX", summary.unavailable.length));
	}
	if (summary.failed.length > 0) {
		parts.push(localize('karam.setup.sumFailed', "{0} failed", summary.failed.length));
	}
	return parts.join(' • ');
}

export class KaramSetupController {
	private activeRoot: HTMLElement | undefined;
	private activeDisposables: DisposableStore | undefined;
	private busy = false;
	private confirmDelete = false;

	constructor(private readonly services: IKaramSetupServices) { }

	isOpen(): boolean {
		return !!this.activeRoot;
	}

	show(): void {
		this.openModal(false);
	}

	showAndInstallDefaults(): void {
		this.openModal(true);
	}

	private openModal(autoInstallDefaults: boolean): void {
		const doc = mainWindow.document;
		if (!doc.body) {
			return;
		}
		this.close();
		this.confirmDelete = false;

		const store = new DisposableStore();
		this.activeDisposables = store;

		const backdrop = doc.createElement('div');
		backdrop.className = 'karam-setup-backdrop';
		backdrop.setAttribute('role', 'dialog');
		backdrop.setAttribute('aria-modal', 'true');
		backdrop.setAttribute('aria-label', localize('karam.setup.ariaLabel', "Welcome to Karam setup"));

		const card = doc.createElement('section');
		card.className = 'karam-setup-card';
		backdrop.appendChild(card);

		const title = doc.createElement('h2');
		title.className = 'karam-setup-title';
		title.textContent = localize('karam.setup.title', "Setup Karam");
		card.appendChild(title);

		const subtitle = doc.createElement('p');
		subtitle.className = 'karam-setup-subtitle';
		subtitle.textContent = localize('karam.setup.subtitle', "Choose how you want to start. Your existing VS Code is never modified.");
		card.appendChild(subtitle);

		const optionsWrap = doc.createElement('div');
		optionsWrap.className = 'karam-setup-options';
		card.appendChild(optionsWrap);

		const statusEl = doc.createElement('div');
		statusEl.className = 'karam-setup-status';
		statusEl.setAttribute('role', 'status');
		card.appendChild(statusEl);

		const extRow = doc.createElement('label');
		extRow.className = 'karam-setup-checkbox';
		const extCheck = doc.createElement('input');
		extCheck.type = 'checkbox';
		extCheck.checked = true;
		const extLabel = doc.createElement('span');
		extLabel.textContent = localize('karam.setup.installDefaultsLabel', "Also install Karam default extensions ({0} Open VSX packages incl. Python, BasedPyright, Ruff, Jupyter, clangd, CodeLLDB, js-debug, Dev Containers OSS)", KARAM_DEFAULT_EXTENSIONS.length);
		extRow.appendChild(extCheck);
		extRow.appendChild(extLabel);
		card.appendChild(extRow);

		const footer = doc.createElement('div');
		footer.className = 'karam-setup-footer';
		card.appendChild(footer);

		const skipBtn = doc.createElement('button');
		skipBtn.type = 'button';
		skipBtn.className = 'karam-setup-link';
		skipBtn.textContent = localize('karam.setup.skip', "Skip for now");
		footer.appendChild(skipBtn);

		const reloadBtn = doc.createElement('button');
		reloadBtn.type = 'button';
		reloadBtn.className = 'karam-setup-primary';
		reloadBtn.textContent = localize('karam.setup.reload', "Reload Karam");
		reloadBtn.style.display = 'none';
		footer.appendChild(reloadBtn);

		const buttons: HTMLButtonElement[] = [];

		const setBusy = (state: boolean) => {
			this.busy = state;
			for (const b of buttons) {
				b.disabled = state;
			}
			extCheck.disabled = state;
			skipBtn.disabled = state;
		};

		const markDone = () => {
			this.services.storageService.store(SETUP_DONE_KEY, true, StorageScope.APPLICATION, StorageTarget.MACHINE);
		};

		const showDoneState = (message: string, offerReload: boolean) => {
			statusEl.textContent = message;
			statusEl.classList.add('karam-setup-status-visible');
			markDone();
			setBusy(false);
			if (offerReload) {
				reloadBtn.style.display = 'inline-flex';
				skipBtn.textContent = localize('karam.setup.close', "Close");
			}
		};

		const makeOption = (heading: string, desc: string, danger: boolean, onClick: () => void): HTMLButtonElement => {
			const btn = doc.createElement('button');
			btn.type = 'button';
			btn.className = danger ? 'karam-setup-option karam-setup-danger' : 'karam-setup-option';

			const h = doc.createElement('strong');
			h.textContent = heading;
			const p = doc.createElement('span');
			p.textContent = desc;
			btn.appendChild(h);
			btn.appendChild(p);
			btn.addEventListener('click', onClick);
			buttons.push(btn);
			optionsWrap.appendChild(btn);
			return btn;
		};

		// Option 1: Continue where I left off
		makeOption(
			localize('karam.setup.optContinueTitle', "Continue where I left off"),
			localize('karam.setup.optContinueDesc', "Keep your current Karam settings, extensions, and workspace state as they are."),
			false,
			async () => {
				if (this.busy) {
					return;
				}
				this.confirmDelete = false;
				if (!extCheck.checked) {
					markDone();
					this.close();
					return;
				}
				setBusy(true);
				statusEl.classList.add('karam-setup-status-visible');
				const summary = await installExtensionsFromOpenVsx(KARAM_DEFAULT_EXTENSIONS, this.services, msg => {
					statusEl.textContent = msg;
				});
				const msg = summary.cancelled ? formatSummary(summary) : localize('karam.setup.continueDone', "Ready! {0}", formatSummary(summary));
				showDoneState(msg, summary.installed > 0);
			}
		);

		// Option 2: Import everything from VS Code (read-only!)
		makeOption(
			localize('karam.setup.optImportTitle', "Import everything from VS Code"),
			localize('karam.setup.optImportDesc', "Copy settings.json, keybindings.json, snippets (read-only) and install matching Open VSX extensions + alternatives."),
			false,
			async () => {
				if (this.busy) {
					return;
				}
				this.confirmDelete = false;
				setBusy(true);
				statusEl.classList.add('karam-setup-status-visible');
				statusEl.textContent = localize('karam.setup.importing', "Reading VS Code configuration (read-only)...");

				const copied: string[] = [];
				let extIds: string[] = extCheck.checked ? [...KARAM_DEFAULT_EXTENSIONS] : [];

				try {
					const home = this.services.pathService.userHome({ preferLocal: true });
					const vsUser = getVsCodeUserDir(home);
					const profile = this.services.userDataProfilesService.defaultProfile;

					const vsSettings = joinPath(vsUser, 'settings.json');
					if (await safeExists(this.services.fileService, vsSettings)) {
						await this.services.fileService.copy(vsSettings, profile.settingsResource, true);
						copied.push('settings.json');
					}

					const vsKeys = joinPath(vsUser, 'keybindings.json');
					if (await safeExists(this.services.fileService, vsKeys)) {
						await this.services.fileService.copy(vsKeys, profile.keybindingsResource, true);
						copied.push('keybindings.json');
					}

					const vsSnippets = joinPath(vsUser, 'snippets');
					if (await safeExists(this.services.fileService, vsSnippets)) {
						await this.services.fileService.copy(vsSnippets, profile.snippetsHome, true);
						copied.push('snippets');
					}

					const vsExtManifest = getVsCodeExtensionsManifest(home);
					if (await safeExists(this.services.fileService, vsExtManifest)) {
						const content = await this.services.fileService.readFile(vsExtManifest);
						const parsed = JSON.parse(content.value.toString());
						if (Array.isArray(parsed)) {
							for (const entry of parsed) {
								const id = entry?.identifier?.id;
								if (typeof id === 'string' && id.trim()) {
									extIds.push(id.trim());
								}
							}
						}
					}
				} catch {
					// Continue installing default Open VSX extensions even if VS Code dir is absent
				}

				const summary = await installExtensionsFromOpenVsx(extIds, this.services, msg => {
					statusEl.textContent = msg;
				});

				const copiedLabel = copied.length > 0
					? localize('karam.setup.copied', "Imported: {0}. ", copied.join(', '))
					: localize('karam.setup.noVsCodeFiles', "No VS Code config files found to import. ");
				const unavailableNote = summary.unavailable.length > 0
					? ` (${localize('karam.setup.unavailableList', "Not on Open VSX: {0}", summary.unavailable.slice(0, 6).join(', '))}${summary.unavailable.length > 6 ? '…' : ''})`
					: '';
				showDoneState(`${copiedLabel}${formatSummary(summary)}${unavailableNote}`, true);
			}
		);

		// Option 3: Delete complete old data (Karam only — inline confirmation!)
		const deleteBtn = makeOption(
			localize('karam.setup.optDeleteTitle', "Delete complete old data"),
			localize('karam.setup.optDeleteDesc', "Reset Karam's own settings, snippets, and installed extensions for a fresh start. Never touches VS Code."),
			true,
			async () => {
				if (this.busy) {
					return;
				}
				if (!this.confirmDelete) {
					this.confirmDelete = true;
					statusEl.classList.add('karam-setup-status-visible');
					statusEl.textContent = localize('karam.setup.confirmDelete', "Click \"Delete complete old data\" again to confirm wiping Karam's own data (VS Code is untouched).");
					deleteBtn.classList.add('karam-setup-danger-armed');
					return;
				}

				setBusy(true);
				statusEl.classList.add('karam-setup-status-visible');
				statusEl.textContent = localize('karam.setup.deleting', "Clearing Karam user data...");

				try {
					const profile = this.services.userDataProfilesService.defaultProfile;
					for (const target of [profile.settingsResource, profile.keybindingsResource, profile.snippetsHome]) {
						if (await safeExists(this.services.fileService, target)) {
							await this.services.fileService.del(target, { recursive: true });
						}
					}

					const installed = await this.services.extensionManagementService.getInstalled(ExtensionType.User);
					for (let i = 0; i < installed.length; i++) {
						statusEl.textContent = localize('karam.setup.removingExt', "Removing extension ({0}/{1}): {2}", i + 1, installed.length, installed[i].identifier.id);
						try {
							await this.services.extensionManagementService.uninstall(installed[i]);
						} catch {
							// Best-effort removal
						}
					}

					this.services.storageService.remove(USED_LINES_KEY, StorageScope.APPLICATION);
					this.services.storageService.remove(INTRO_DAY_KEY, StorageScope.APPLICATION);
				} catch {
					// Continue cleanly
				}

				if (extCheck.checked) {
					const summary = await installExtensionsFromOpenVsx(KARAM_DEFAULT_EXTENSIONS, this.services, msg => {
						statusEl.textContent = msg;
					});
					showDoneState(localize('karam.setup.freshDoneExt', "Fresh start complete! {0}", formatSummary(summary)), true);
				} else {
					showDoneState(localize('karam.setup.freshDone', "Karam user data cleared. Reload Karam to finish."), true);
				}
			}
		);

		const onSkip = () => {
			if (this.busy) {
				return;
			}
			markDone();
			this.close();
		};
		skipBtn.addEventListener('click', onSkip);

		const onReload = () => {
			void this.services.hostService.reload();
		};
		reloadBtn.addEventListener('click', onReload);

		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape' && !this.busy) {
				e.preventDefault();
				e.stopPropagation();
				markDone();
				this.close();
			}
		};
		doc.addEventListener('keydown', onKeyDown, true);

		store.add({
			dispose: () => {
				skipBtn.removeEventListener('click', onSkip);
				reloadBtn.removeEventListener('click', onReload);
				doc.removeEventListener('keydown', onKeyDown, true);
			}
		});

		const container = doc.querySelector('.monaco-workbench') ?? doc.body;
		container.appendChild(backdrop);
		this.activeRoot = backdrop;
		void backdrop.offsetWidth;
		backdrop.classList.add('karam-setup-on');

		if (autoInstallDefaults) {
			setBusy(true);
			statusEl.classList.add('karam-setup-status-visible');
			void installExtensionsFromOpenVsx(KARAM_DEFAULT_EXTENSIONS, this.services, msg => {
				statusEl.textContent = msg;
			}).then(summary => {
				const msg = summary.cancelled ? formatSummary(summary) : localize('karam.setup.defaultsDone', "Done! {0}", formatSummary(summary));
				showDoneState(msg, summary.installed > 0);
			});
		}
	}

	close(): void {
		if (this.activeDisposables) {
			this.activeDisposables.dispose();
			this.activeDisposables = undefined;
		}
		if (this.activeRoot) {
			this.activeRoot.remove();
			this.activeRoot = undefined;
		}
		this.busy = false;
		this.confirmDelete = false;
	}
}
