/*---------------------------------------------------------------------------------------------
 *  Copyright (c) mihir-ax. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * "karam" in one continuous handwritten stroke (viewBox 0 0 600 220, pathLength=1).
 * Supplied by mihir-ax.
 */
export const KARAM_CONTINUOUS_PATH =
	'M20 172 C52 150 92 94 90 48 C89 24 68 28 65 56 C60 100 56 158 52 200 ' +
	'C60 152 82 116 108 118 C136 122 112 160 74 160 C106 162 94 200 120 200 ' +
	'C142 200 154 176 166 154 ' +
	'C176 130 196 114 214 116 C226 117 232 124 232 132 ' +
	'C226 110 188 112 172 142 C154 176 162 201 184 200 C208 199 224 162 234 118 ' +
	'C228 150 212 200 236 200 C256 200 270 172 280 142 ' +
	'L288 114 C292 134 314 128 332 126 C326 152 310 200 336 200 C352 200 362 186 370 168 ' +
	'C380 138 402 114 422 116 C434 117 440 124 440 132 ' +
	'C434 110 396 112 380 142 C362 176 370 201 392 200 C416 199 432 162 442 118 ' +
	'C436 150 420 200 440 200 C450 200 456 186 460 170 ' +
	'L472 118 L466 160 C474 134 488 116 500 118 C514 120 506 156 500 200 ' +
	'C508 160 524 116 538 118 C554 120 536 176 544 194 C550 206 568 200 584 180';

export const KARAM_LINES: readonly string[] = [
	'Bug nahi hai bhai, surprise feature hai 🎁',
	'Chai garam, code naram ☕',
	'Pehle chala ke dekh, phir ro 😭',
	'git push kiya? Ab bhagwan bharose 🙏',
	'Semicolon dhoondte dhoondte jawani nikal gayi',
	'Localhost pe toh mast chal raha tha 🤡',
	'Ctrl + Z: asli sanjeevani booti',
	'99 bugs fix kiye, 127 naye aa gaye 🐛',
	'Neend optional hai, deadline nahi ⏰',
	'Stack Overflow zindabad 🫡',
	'Code likh, overthinking baad mein',
	'Warning ko ignore karna bhi ek kala hai 😎',
	'rm -rf se pehle do baar soch 💀',
	'AI ne likha, debug tu karega 🤖',
	'Friday ko deploy? Himmat hai boss 🔥',
	'Compile ho gaya? Party do 🎉',
	'Error padh le bhai, wahi likha hai jawab',
	'Kaam kar raha hai toh chhedna mat 🤫',
	'Kal se clean code pakka, aaj jugaad',
	'Variable ka naam final_final2 mat rakh 🙄',
	'Console.log: gareebon ka debugger',
	'Git commit -m "pta nahi kya kiya"',
	'Bina backup ke hero mat ban',
	'Code chal gaya, kyun chala pata nahi 🤔',
	'Undefined is not a function, zindagi bhi nahi',
	'Ek chhota sa change... aur poora app gaya',
	'Mere laptop pe chal raha hai 🤷',
	'Docs padhna paap nahi hai',
	'Tutorial band kar, khud likh ✍️',
	'Pehle soch, phir type kar',
	'Aaj ka bug kal ka experience',
	'Null se daro, NullPointer se aur daro 👻',
	'Server so gaya, tu bhi so ja 😴',
	'Ctrl + S dabaya? Ek baar aur daba',
	'Fan ki awaaz = RAM ro rahi hai 🥵',
	'Chrome ne RAM khaa li, VS Code bhookha hai',
	'Merge conflict: ghar ka jhagda 🥊',
	'Force push karne wale ko narak milega 🔥',
	'Production mein testing? Sher dil hai tu 🦁',
	'Comment likh de, kal tu hi rega',
	'Jo code tune likha, wo bhi samajh nahi aayega',
	'Indentation theek kar, insaan ban',
	'Tabs vs spaces: mahabharat jaari hai ⚔️',
	'Loop infinite hai, sabr bhi infinite rakh ♾️',
	'Recursion samajhne ke liye recursion samjho 🔁',
	'Array 0 se shuru, sapne bhi zero se',
	'Bade sapne, chhote commits',
	'Roz thoda code, ek din bada khel',
	'Consistency hi asli framework hai 💪',
	'Aaj 1% better, bas itna kaafi',
	'Darr mat, git hai na',
	'Fail hua toh log dekh, himmat mat chhod',
	'Pehla version ganda hi hota hai',
	'Ship karo, sharmao baad mein 🚀',
	'Perfect ke chakkar mein project adhoora',
	'Side project number 47 shuru 😅',
	'Domain khareed liya, website kab banegi?',
	'README likh de, ehsaan hoga',
	'Test likhega ya prarthana karega? 🛐',
	'Green tick dekh ke jo sukoon aata hai ✅',
	'Red error, red aankhein 👀',
	'Paani pee le, code bhaag nahi raha 💧',
	'Kamar seedhi kar, jhinga mat ban 🦐',
	'20 minute ho gaye, aankhon ko break de',
	'Khana kha le, API wait kar legi 🍛',
	'Maggi bana, dimaag chalega 🍜',
	'Rubber duck se baat kar, sharam kaisi 🦆',
	'Google karna bhi skill hai',
	'Copy paste se pehle padh toh le',
	'Jo dikhta hai, wo cache hai 👀',
	'Hard refresh maar, kismat jaga',
	'Restart kiya? Pehle wahi kar 🔌',
	'Sab theek hai, bas sab toota hua hai',
	'Deadline kal, motivation parso',
	'Client: bas ek chhota sa change 🙂',
	'Manager: yeh toh 5 minute ka kaam hai 😐',
	'Estimate do din, lage do hafte',
	'Meeting itni ki code raat ko',
	'Sudo se pehle socho, baad mein roho mat',
	'Linux chalata hai, batana zaroori hai 🐧',
	'Fedora wale bhai, swag alag hai 🎩',
	'dnf update maar diya? Ab chai pee',
	'Vim se bahar nikla? Badhai ho 🏆',
	'Regex likha, ab do samasya hain',
	'CSS center ho gaya, itihaas ban gaya 🎯',
	'z-index 999999, phir bhi neeche',
	'!important lagaya, izzat gayi',
	'JavaScript mein kuch bhi mumkin hai 🤯',
	'Python mein space galat, rishta khatam 🐍',
	'Java likhte likhte ungli ghis gayi ☕',
	'C++ mein memory, zindagi mein yaadein leak',
	'Segfault: bina bataye chala gaya 💔',
	'404: motivation not found',
	'200 OK, dil bhi OK 😌',
	'Cache clear kar, mann bhi clear kar 🧘',
	'API key push mat kar de pagle 🔑',
	'Password 123456 rakha toh pitega',
	'Friday shaam, haath keyboard se door ✋',
	'Monday hai, bugs bhi fresh hain',
	'Raat ke 3 baje sab genius lagta hai 🌙',
	'Subah padha toh raat ka code kachra',
	'So ja, sapne mein solve hoga 💤',
	'Legacy code: purkhon ki amaanat 🏚️',
	'TODO likha tha 2023 mein, abhi bhi TODO',
	'Ye temporary fix sabse permanent hai',
	'Bhai tu kar lega, bas shuru kar ✨',
	'Karm kar, output ki chinta compiler karega 🙏',
];

function createStrokePath(doc: Document, className: string): SVGPathElement {
	const path = doc.createElementNS(SVG_NS, 'path');
	path.setAttribute('d', KARAM_CONTINUOUS_PATH);
	path.setAttribute('pathLength', '1');
	path.classList.add(className);
	return path;
}

/**
 * Built strictly with DOM createElementNS (no innerHTML / Trusted Types safe).
 */
export function createKaramWordmarkSvg(doc: Document, mode: 'intro' | 'screensaver'): SVGSVGElement {
	const svg = doc.createElementNS(SVG_NS, 'svg');
	svg.setAttribute('viewBox', '0 0 600 220');
	svg.setAttribute('fill', 'none');
	svg.setAttribute('role', 'img');
	svg.setAttribute('aria-label', 'karam');
	svg.classList.add('karam-word');

	if (mode === 'intro') {
		svg.appendChild(createStrokePath(doc, 'karam-ink'));
	} else {
		svg.appendChild(createStrokePath(doc, 'karam-base'));
		svg.appendChild(createStrokePath(doc, 'karam-halo'));
		svg.appendChild(createStrokePath(doc, 'karam-glow'));
	}

	return svg;
}

export function createKaramButtonIconSvg(doc: Document): SVGSVGElement {
	const svg = doc.createElementNS(SVG_NS, 'svg');
	svg.setAttribute('viewBox', '86 86 340 340');
	svg.setAttribute('width', '13');
	svg.setAttribute('height', '13');
	svg.setAttribute('fill', 'currentColor');
	svg.setAttribute('aria-hidden', 'true');
	svg.classList.add('karam-btn-icon');

	// Native Karam geometric "K" monogram matching the editor watermark and logo
	const group = doc.createElementNS(SVG_NS, 'g');
	group.setAttribute('transform', 'translate(24 0)');

	const stem = doc.createElementNS(SVG_NS, 'rect');
	stem.setAttribute('x', '79');
	stem.setAttribute('y', '106');
	stem.setAttribute('width', '76');
	stem.setAttribute('height', '300');
	stem.setAttribute('rx', '12');

	const upper = doc.createElementNS(SVG_NS, 'path');
	upper.setAttribute('fill-opacity', '0.88');
	upper.setAttribute('d', 'M165 228L281 112H379L186 305L165 284Z');

	const lower = doc.createElementNS(SVG_NS, 'path');
	lower.setAttribute('fill-opacity', '0.68');
	lower.setAttribute('d', 'M242 263L379 400H281L193 312Z');

	group.appendChild(stem);
	group.appendChild(upper);
	group.appendChild(lower);
	svg.appendChild(group);
	return svg;
}
