/*---------------------------------------------------------------------------------------------
 *  Copyright (c) mihir-ax. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import './media/karam.css';
import { mainWindow } from '../../../../base/browser/window.js';
import { KeyCode, KeyMod } from '../../../../base/common/keyCodes.js';
import { Disposable, DisposableStore } from '../../../../base/common/lifecycle.js';
import { localize, localize2 } from '../../../../nls.js';
import { Action2, registerAction2 } from '../../../../platform/actions/common/actions.js';
import { IConfigurationRegistry, Extensions as ConfigurationExtensions } from '../../../../platform/configuration/common/configurationRegistry.js';
import { IExtensionGalleryService } from '../../../../platform/extensionManagement/common/extensionManagement.js';
import { IFileService } from '../../../../platform/files/common/files.js';
import { ServicesAccessor } from '../../../../platform/instantiation/common/instantiation.js';
import { KeybindingWeight } from '../../../../platform/keybinding/common/keybindingsRegistry.js';
import { Registry } from '../../../../platform/registry/common/platform.js';
import { IStorageService, StorageScope, StorageTarget } from '../../../../platform/storage/common/storage.js';
import { IUserDataProfilesService } from '../../../../platform/userDataProfile/common/userDataProfile.js';
import { registerWorkbenchContribution2, WorkbenchPhase } from '../../../common/contributions.js';
import { IWorkbenchExtensionManagementService } from '../../../services/extensionManagement/common/extensionManagement.js';
import { IHostService } from '../../../services/host/browser/host.js';
import { IPathService } from '../../../services/path/common/pathService.js';
import { createKaramButtonIconSvg, createKaramWordmarkSvg, KARAM_LINES } from './karamSvg.js';
import { KaramSetupController, SETUP_DONE_KEY } from './karamSetup.js';

const INTRO_DAY_KEY = 'karam.introDay';
const USED_LINES_KEY = 'karam.usedLines';
const INTRO_AUTO_HIDE_MS = 7500;
const QUOTE_ROTATE_MS = 12000;
const QUOTE_SWAP_MS = 800;
const OVERLAY_FADE_MS = 720;

let activeOverlayController: KaramOverlayController | undefined;
let activeSetupController: KaramSetupController | undefined;

class KaramOverlayController {
	private activeRoot: HTMLElement | undefined;
	private activeDisposables: DisposableStore | undefined;
	private timer: number | undefined;
	private rotateInterval: number | undefined;
	private swapTimer: number | undefined;
	private lastLine = '';

	constructor(private readonly storageService: IStorageService) { }

	private nextLine(): string {
		let used: string[] = [];
		try {
			const raw = this.storageService.get(USED_LINES_KEY, StorageScope.APPLICATION);
			if (raw) {
				const parsed = JSON.parse(raw);
				if (Array.isArray(parsed)) {
					used = parsed.filter((x): x is string => typeof x === 'string');
				}
			}
		} catch {
			used = [];
		}

		let pool = KARAM_LINES.filter(l => !used.includes(l));
		if (pool.length === 0) {
			used = [];
			pool = KARAM_LINES.filter(l => l !== this.lastLine);
		}
		this.lastLine = pool[Math.floor(Math.random() * pool.length)];
		used.push(this.lastLine);

		try {
			this.storageService.store(USED_LINES_KEY, JSON.stringify(used), StorageScope.APPLICATION, StorageTarget.MACHINE);
		} catch {
			// Ignore storage errors so intro/screensaver always work offline
		}
		return this.lastLine;
	}

	showIntro(markToday: boolean, onClosed?: () => void): void {
		const doc = mainWindow.document;
		if (!doc.body) {
			onClosed?.();
			return;
		}

		this.closeImmediate();
		if (markToday) {
			this.storageService.store(INTRO_DAY_KEY, new Date().toDateString(), StorageScope.APPLICATION, StorageTarget.MACHINE);
		}

		const store = new DisposableStore();
		this.activeDisposables = store;

		const root = doc.createElement('section');
		root.className = 'karam-layer karam-intro';
		root.setAttribute('role', 'dialog');
		root.setAttribute('aria-modal', 'true');
		root.setAttribute('aria-label', localize('karam.intro.ariaLabel', "Karam intro"));

		root.appendChild(createKaramWordmarkSvg(doc, 'intro'));

		const rule = doc.createElement('div');
		rule.className = 'karam-rule';
		root.appendChild(rule);

		const line = doc.createElement('p');
		line.className = 'karam-line';
		line.textContent = this.nextLine();
		root.appendChild(line);

		const hint = doc.createElement('span');
		hint.className = 'karam-hint';
		hint.textContent = localize('karam.intro.skipHint', "tap or Esc to skip");
		root.appendChild(hint);

		let ended = false;
		const endIntro = () => {
			if (ended) {
				return;
			}
			ended = true;
			this.storageService.store(INTRO_DAY_KEY, new Date().toDateString(), StorageScope.APPLICATION, StorageTarget.MACHINE);
			this.fadeOutAndClose();
			onClosed?.();
		};

		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				e.preventDefault();
				e.stopPropagation();
				endIntro();
			}
		};

		const onClick = (e: MouseEvent) => {
			e.preventDefault();
			e.stopPropagation();
			endIntro();
		};

		doc.addEventListener('keydown', onKeyDown, true);
		root.addEventListener('click', onClick, true);
		store.add({
			dispose: () => {
				doc.removeEventListener('keydown', onKeyDown, true);
				root.removeEventListener('click', onClick, true);
			}
		});

		doc.body.appendChild(root);
		this.activeRoot = root;

		// Force a frame so CSS transitions and animations start cleanly
		void root.offsetWidth;
		root.classList.add('karam-on');

		const prefersReduced = mainWindow.matchMedia('(prefers-reduced-motion: reduce)').matches;
		this.timer = mainWindow.setTimeout(endIntro, prefersReduced ? 1800 : INTRO_AUTO_HIDE_MS);
	}

	showScreensaver(): void {
		const doc = mainWindow.document;
		if (!doc.body) {
			return;
		}

		this.closeImmediate();
		this.storageService.store(INTRO_DAY_KEY, new Date().toDateString(), StorageScope.APPLICATION, StorageTarget.MACHINE);
		(doc.activeElement as HTMLElement | null)?.blur?.();

		const store = new DisposableStore();
		this.activeDisposables = store;

		const root = doc.createElement('section');
		root.className = 'karam-layer karam-saver';
		root.setAttribute('role', 'dialog');
		root.setAttribute('aria-modal', 'true');
		root.setAttribute('aria-label', localize('karam.screensaver.ariaLabel', "Karam screensaver"));

		const drift = doc.createElement('div');
		drift.className = 'karam-drift';
		drift.appendChild(createKaramWordmarkSvg(doc, 'screensaver'));

		const quote = doc.createElement('p');
		quote.className = 'karam-quote';
		quote.textContent = this.nextLine();
		quote.style.opacity = '1';
		drift.appendChild(quote);
		root.appendChild(drift);

		const by = doc.createElement('div');
		by.className = 'karam-by';
		by.setAttribute('aria-label', 'by mihir-ax');
		Array.from('by mihir-ax').forEach((ch, n) => {
			const letter = doc.createElement('i');
			letter.textContent = ch;
			letter.style.setProperty('--n', String(n));
			by.appendChild(letter);
		});
		root.appendChild(by);

		this.rotateInterval = mainWindow.setInterval(() => {
			quote.style.opacity = '0';
			this.swapTimer = mainWindow.setTimeout(() => {
				if (this.activeRoot === root) {
					quote.textContent = this.nextLine();
					quote.style.opacity = '1';
				}
			}, QUOTE_SWAP_MS);
		}, QUOTE_ROTATE_MS);

		const closeSaver = (e: Event) => {
			e.preventDefault();
			e.stopPropagation();
			this.fadeOutAndClose();
		};

		// Defer listener binding slightly so opening click/keypress doesn't immediately exit
		const attachTimer = mainWindow.setTimeout(() => {
			if (this.activeRoot !== root) {
				return;
			}
			doc.addEventListener('keydown', closeSaver, true);
			root.addEventListener('click', closeSaver, true);
			store.add({
				dispose: () => {
					doc.removeEventListener('keydown', closeSaver, true);
					root.removeEventListener('click', closeSaver, true);
				}
			});
		}, 60);
		store.add({
			dispose: () => mainWindow.clearTimeout(attachTimer)
		});

		doc.body.appendChild(root);
		this.activeRoot = root;

		void root.offsetWidth;
		root.classList.add('karam-on');
	}

	private fadeOutAndClose(): void {
		const root = this.activeRoot;
		if (!root) {
			return;
		}
		this.clearTimers();
		root.classList.remove('karam-on');
		this.timer = mainWindow.setTimeout(() => {
			if (this.activeRoot === root) {
				this.closeImmediate();
			}
		}, OVERLAY_FADE_MS);
	}

	private clearTimers(): void {
		if (this.timer !== undefined) {
			mainWindow.clearTimeout(this.timer);
			this.timer = undefined;
		}
		if (this.rotateInterval !== undefined) {
			mainWindow.clearInterval(this.rotateInterval);
			this.rotateInterval = undefined;
		}
		if (this.swapTimer !== undefined) {
			mainWindow.clearTimeout(this.swapTimer);
			this.swapTimer = undefined;
		}
	}

	closeImmediate(): void {
		this.clearTimers();
		if (this.activeDisposables) {
			this.activeDisposables.dispose();
			this.activeDisposables = undefined;
		}
		if (this.activeRoot) {
			this.activeRoot.remove();
			this.activeRoot = undefined;
		}
	}
}

export class KaramContribution extends Disposable {
	public static readonly ID = 'workbench.contrib.karam';

	private readonly controller: KaramOverlayController;
	private readonly setupController: KaramSetupController;
	private titlebarButton: HTMLButtonElement | undefined;

	constructor(
		@IStorageService private readonly storageService: IStorageService,
		@IFileService fileService: IFileService,
		@IPathService pathService: IPathService,
		@IUserDataProfilesService userDataProfilesService: IUserDataProfilesService,
		@IExtensionGalleryService extensionGalleryService: IExtensionGalleryService,
		@IWorkbenchExtensionManagementService extensionManagementService: IWorkbenchExtensionManagementService,
		@IHostService hostService: IHostService,
	) {
		super();

		this.controller = new KaramOverlayController(this.storageService);
		activeOverlayController = this.controller;
		this.setupController = new KaramSetupController({
			storageService: this.storageService,
			fileService,
			pathService,
			userDataProfilesService,
			extensionGalleryService,
			extensionManagementService,
			hostService,
		});
		activeSetupController = this.setupController;

		this._register({
			dispose: () => {
				this.controller.closeImmediate();
				this.setupController.close();
				if (activeOverlayController === this.controller) {
					activeOverlayController = undefined;
				}
				if (activeSetupController === this.setupController) {
					activeSetupController = undefined;
				}
			}
		});

		this.installTitlebarButton();
		this.observeTitlebar();

		const today = new Date().toDateString();
		const seenDay = this.storageService.get(INTRO_DAY_KEY, StorageScope.APPLICATION);
		const needsSetup = !this.storageService.getBoolean(SETUP_DONE_KEY, StorageScope.APPLICATION, false);

		if (seenDay !== today) {
			this.controller.showIntro(true, needsSetup ? () => this.setupController.show() : undefined);
		} else if (needsSetup) {
			this.setupController.show();
		}
	}

	private installTitlebarButton(): void {
		const doc = mainWindow.document;
		const titlebarLeft = doc.querySelector('.part.titlebar > .titlebar-container > .titlebar-left');
		if (!titlebarLeft) {
			return;
		}

		if (titlebarLeft.querySelector('.karam-screensaver-button')) {
			return;
		}

		const button = doc.createElement('button');
		button.type = 'button';
		button.className = 'karam-screensaver-button';
		button.title = localize('karam.screensaver.buttonTitle', "Open Karam Screensaver (Ctrl+Alt+K)");
		button.setAttribute('aria-label', localize('karam.screensaver.buttonAria', "Open Karam Screensaver"));
		button.appendChild(createKaramButtonIconSvg(doc));

		const onClick = (e: MouseEvent) => {
			e.preventDefault();
			e.stopPropagation();
			this.controller.showScreensaver();
		};
		button.addEventListener('click', onClick);
		this._register({
			dispose: () => {
				button.removeEventListener('click', onClick);
				button.remove();
			}
		});

		titlebarLeft.appendChild(button);
		this.titlebarButton = button;
	}

	private observeTitlebar(): void {
		const doc = mainWindow.document;
		if (!doc.body) {
			return;
		}
		const target = doc.querySelector('.part.titlebar > .titlebar-container > .titlebar-left') ?? doc.querySelector('.part.titlebar') ?? doc.body;
		const isBody = target === doc.body;
		const observer = new MutationObserver(() => {
			if (!this.titlebarButton || !this.titlebarButton.isConnected) {
				this.installTitlebarButton();
				if (isBody && this.titlebarButton?.isConnected) {
					observer.disconnect();
					this.observeTitlebar();
				}
			}
		});
		observer.observe(target, { childList: true, subtree: isBody });
		this._register({
			dispose: () => observer.disconnect()
		});
	}
}

registerWorkbenchContribution2(KaramContribution.ID, KaramContribution, WorkbenchPhase.AfterRestored);

Registry.as<IConfigurationRegistry>(ConfigurationExtensions.Configuration).registerDefaultConfigurations([
	{
		overrides: {
			// Window & menu bar
			'window.menuBarVisibility': 'visible',
			'window.customTitleBarVisibility': 'auto',

			// Open VSX / local VSIX compatibility
			'extensions.verifySignature': false,
			'extensions.ignoreRecommendations': true,

			// Clean, clutter-free & productive defaults (user-overridable in settings.json)
			'chat.disableAIFeatures': true,
			'chat.agent.enabled': false,
			'workbench.secondarySideBar.defaultVisibility': 'hidden',
			'workbench.tips.enabled': false,
			'workbench.startupEditor': 'none',
			'workbench.welcomePage.walkthroughs.openOnInstall': false,
			'workbench.editor.enablePreview': false,
			'editor.minimap.enabled': false,
			'editor.scrollBeyondLastLine': false,
			'editor.smoothScrolling': true,
			'files.trimTrailingWhitespace': true,
			'telemetry.telemetryLevel': 'off',
		}
	}
]);

registerAction2(class KaramOpenScreensaverAction extends Action2 {
	constructor() {
		super({
			id: 'karam.openScreensaver',
			title: localize2('karam.action.openScreensaver', "Karam: Open Screensaver"),
			f1: true,
			keybinding: {
				primary: KeyMod.CtrlCmd | KeyMod.Alt | KeyCode.KeyK,
				weight: KeybindingWeight.WorkbenchContrib,
			},
		});
	}

	run(accessor: ServicesAccessor): void {
		if (!activeOverlayController) {
			activeOverlayController = new KaramOverlayController(accessor.get(IStorageService));
		}
		activeOverlayController.showScreensaver();
	}
});

registerAction2(class KaramReplayIntroAction extends Action2 {
	constructor() {
		super({
			id: 'karam.replayIntro',
			title: localize2('karam.action.replayIntro', "Karam: Replay Intro"),
			f1: true,
		});
	}

	run(accessor: ServicesAccessor): void {
		if (!activeOverlayController) {
			activeOverlayController = new KaramOverlayController(accessor.get(IStorageService));
		}
		activeOverlayController.showIntro(false);
	}
});

registerAction2(class KaramOpenSetupAction extends Action2 {
	constructor() {
		super({
			id: 'karam.openSetup',
			title: localize2('karam.action.openSetup', "Karam: Open Setup"),
			f1: true,
		});
	}

	run(accessor: ServicesAccessor): void {
		if (!activeSetupController) {
			activeSetupController = new KaramSetupController({
				storageService: accessor.get(IStorageService),
				fileService: accessor.get(IFileService),
				pathService: accessor.get(IPathService),
				userDataProfilesService: accessor.get(IUserDataProfilesService),
				extensionGalleryService: accessor.get(IExtensionGalleryService),
				extensionManagementService: accessor.get(IWorkbenchExtensionManagementService),
				hostService: accessor.get(IHostService),
			});
		}
		activeSetupController.show();
	}
});

registerAction2(class KaramInstallDefaultExtensionsAction extends Action2 {
	constructor() {
		super({
			id: 'karam.installDefaultExtensions',
			title: localize2('karam.action.installDefaultExtensions', "Karam: Install Default Extensions"),
			f1: true,
		});
	}

	run(accessor: ServicesAccessor): void {
		if (!activeSetupController) {
			activeSetupController = new KaramSetupController({
				storageService: accessor.get(IStorageService),
				fileService: accessor.get(IFileService),
				pathService: accessor.get(IPathService),
				userDataProfilesService: accessor.get(IUserDataProfilesService),
				extensionGalleryService: accessor.get(IExtensionGalleryService),
				extensionManagementService: accessor.get(IWorkbenchExtensionManagementService),
				hostService: accessor.get(IHostService),
			});
		}
		activeSetupController.showAndInstallDefaults();
	}
});
