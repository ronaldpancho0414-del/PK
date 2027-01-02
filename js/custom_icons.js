/* Custom layered SVG icons matching the inventory item icon style (js/item_icons.js):
   rich dark ink outlines, cel-shaded tones, warm/jade highlights, no shared gradient IDs.
   Covers:
   1. All 20 World Map hunt beasts (replacing Font Awesome icons)
   2. Sect member cultivator portraits across all 8 sects & rank tiers */
(function () {
    "use strict";

    const BEAST_CACHE = new Map();
    const MEMBER_CACHE = new Map();

    function hashName(str) {
        let h = 2166136261 >>> 0;
        const s = String(str || "spirit").toLowerCase().trim();
        for (let i = 0; i < s.length; i++) {
            h ^= s.charCodeAt(i);
            h = Math.imul(h, 16777619) >>> 0;
        }
        return h >>> 0;
    }

    function wrapSvg(body, cls, bgFill, rimStroke, auraColor) {
        return `<svg viewBox="0 0 64 64" preserveAspectRatio="xMidYMid meet" class="${cls}" aria-hidden="true">`
            + `<rect x="2" y="2" width="60" height="60" rx="14" fill="${bgFill}" stroke="${rimStroke}" stroke-width="2"/>`
            + `<circle cx="32" cy="34" r="22" fill="${auraColor}" opacity="0.2"/>`
            + `<rect x="5" y="5" width="54" height="54" rx="11" fill="none" stroke="${rimStroke}" stroke-width="0.9" opacity="0.38"/>`
            + body
            + `</svg>`;
    }

    // 20 unique hand-crafted beast SVG emblems matching enemyData names in js/items.js
    const BEAST_BUILDERS = {
        "duskfang hare": () => wrapSvg(
            `<path d="M22 30 C16 14 20 8 24 10 C27 12 28 22 28 28Z" fill="#7c708e" stroke="#231c2e" stroke-width="2"/>`
            + `<path d="M21 15 C22 12 24 16 25 24" fill="none" stroke="#e2b8cb" stroke-width="2" stroke-linecap="round"/>`
            + `<path d="M36 28 C36 18 39 9 43 10 C47 12 48 20 42 32Z" fill="#9a8cab" stroke="#231c2e" stroke-width="2"/>`
            + `<path d="M40 16 C42 15 43 20 41 26" fill="none" stroke="#f0cad9" stroke-width="2" stroke-linecap="round"/>`
            + `<ellipse cx="32" cy="39" rx="16" ry="14" fill="#c7bdd4" stroke="#231c2e" stroke-width="2"/>`
            + `<path d="M20 40 C22 33 42 33 44 40 C42 50 22 50 20 40Z" fill="#e6dff0" opacity="0.65"/>`
            + `<circle cx="26" cy="36" r="2.7" fill="#d9445b"/><circle cx="25.2" cy="35" r="0.9" fill="#fff"/>`
            + `<circle cx="38" cy="36" r="2.7" fill="#d9445b"/><circle cx="37.2" cy="35" r="0.9" fill="#fff"/>`
            + `<path d="M29 42 L32 45 L35 42" fill="#6f4d62" stroke="#231c2e" stroke-width="1.3" stroke-linejoin="round"/>`
            + `<path d="M28 46 L26 51 L30 47 M36 46 L38 51 L34 47" fill="#fff8ec" stroke="#231c2e" stroke-width="1.2" stroke-linejoin="round"/>`
            + `<path d="M45 14 L49 11 L47 16Z" fill="#e8c87b" opacity="0.9"/>`,
            "custom-beast-svg", "#211c2c", "#b89fd4", "#9e6fd1"
        ),
        "cinderstep fox": () => wrapSvg(
            `<path d="M44 47 C54 44 57 32 50 24 C48 30 43 34 40 39Z" fill="#d95826" stroke="#2d1209" stroke-width="2"/>`
            + `<path d="M50 24 C53 28 53 34 49 38 C47 35 48 30 50 24Z" fill="#ffd166"/>`
            + `<polygon points="18,16 27,26 16,32" fill="#c9471c" stroke="#2d1209" stroke-width="2" stroke-linejoin="round"/>`
            + `<polygon points="46,16 37,26 48,32" fill="#e86428" stroke="#2d1209" stroke-width="2" stroke-linejoin="round"/>`
            + `<polygon points="20,20 24,26 19,28" fill="#ffd89c"/><polygon points="44,20 40,26 45,28" fill="#ffd89c"/>`
            + `<path d="M16 31 C16 24 48 24 48 31 L32 52Z" fill="#e86528" stroke="#2d1209" stroke-width="2" stroke-linejoin="round"/>`
            + `<path d="M17 34 L32 51 L47 34 L39 39 L32 34 L25 39Z" fill="#fff0cf"/>`
            + `<ellipse cx="25" cy="34" rx="2.6" ry="1.8" fill="#23120b"/><circle cx="25.5" cy="33.5" r="0.9" fill="#ffe066"/>`
            + `<ellipse cx="39" cy="34" rx="2.6" ry="1.8" fill="#23120b"/><circle cx="38.5" cy="33.5" r="0.9" fill="#ffe066"/>`
            + `<polygon points="29,43 35,43 32,47" fill="#23120b"/>`
            + `<circle cx="14" cy="44" r="2.2" fill="#ff9f43"/><circle cx="17" cy="49" r="1.4" fill="#ffe066"/>`,
            "custom-beast-svg", "#2d1812", "#f09c5a", "#ff7733"
        ),
        "ironback boar": () => wrapSvg(
            `<path d="M16 32 C18 19 32 14 44 20 L48 30 C48 44 38 50 26 48 C18 46 14 40 16 32Z" fill="#5c626d" stroke="#181b21" stroke-width="2"/>`
            + `<path d="M19 25 L26 16 L31 23 L37 15 L42 23" fill="#8b96a8" stroke="#181b21" stroke-width="1.8" stroke-linejoin="round"/>`
            + `<path d="M14 34 L24 38 L22 44 L14 41Z" fill="#3f444d" stroke="#181b21" stroke-width="1.8"/>`
            + `<ellipse cx="32" cy="40" rx="10" ry="7" fill="#b3877b" stroke="#181b21" stroke-width="1.8"/>`
            + `<circle cx="28.5" cy="40" r="1.8" fill="#2a1d1b"/><circle cx="35.5" cy="40" r="1.8" fill="#2a1d1b"/>`
            + `<path d="M22 42 C14 41 11 33 14 27 C17 33 20 36 24 38Z" fill="#f2ead9" stroke="#181b21" stroke-width="1.6"/>`
            + `<path d="M42 42 C50 41 53 33 50 27 C47 33 44 36 40 38Z" fill="#f2ead9" stroke="#181b21" stroke-width="1.6"/>`
            + `<circle cx="24" cy="31" r="2.3" fill="#f5b841"/><circle cx="40" cy="31" r="2.3" fill="#f5b841"/>`
            + `<path d="M27 26 L37 26" stroke="#c7d0dc" stroke-width="2" stroke-linecap="round"/>`,
            "custom-beast-svg", "#1f2329", "#9ba7ba", "#7c8ea8"
        ),
        "whispering crow": () => wrapSvg(
            `<path d="M12 24 C20 18 28 24 31 35 C22 36 14 33 12 24Z" fill="#2f2a42" stroke="#100e17" stroke-width="2"/>`
            + `<path d="M12 31 C19 30 25 34 27 42 C19 42 13 38 12 31Z" fill="#463e63" stroke="#100e17" stroke-width="1.8"/>`
            + `<path d="M27 26 C27 16 40 12 45 22 L42 36 C41 46 34 52 24 50 C20 42 23 32 27 26Z" fill="#242036" stroke="#100e17" stroke-width="2"/>`
            + `<path d="M44 21 L54 25 L43 29Z" fill="#828a99" stroke="#100e17" stroke-width="1.8" stroke-linejoin="round"/>`
            + `<circle cx="38" cy="21" r="3" fill="#7ff2d6"/><circle cx="38.6" cy="20.6" r="1.2" fill="#0d2622"/>`
            + `<path d="M30 33 C36 30 42 35 39 44 C33 44 29 39 30 33Z" fill="#3a3354" stroke="#100e17" stroke-width="1.6"/>`
            + `<path d="M48 33 Q52 36 49 41 M53 29 Q57 34 54 39" fill="none" stroke="#a68cff" stroke-width="1.8" stroke-linecap="round"/>`,
            "custom-beast-svg", "#171526", "#9a8bd1", "#7866cc"
        ),
        "mossback elk": () => wrapSvg(
            `<path d="M24 26 L16 14 L12 18 M16 14 L20 10 M24 26 L18 22" fill="none" stroke="#c8b896" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`
            + `<path d="M40 26 L48 14 L52 18 M48 14 L44 10 M40 26 L46 22" fill="none" stroke="#c8b896" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`
            + `<circle cx="15" cy="14" r="3" fill="#59a86b"/><circle cx="49" cy="14" r="3" fill="#59a86b"/><circle cx="44" cy="11" r="2.2" fill="#8de08b"/>`
            + `<path d="M22 28 C22 22 42 22 42 28 L37 49 L27 49Z" fill="#7c6349" stroke="#261c12" stroke-width="2" stroke-linejoin="round"/>`
            + `<path d="M23 26 C28 21 36 21 41 26 C37 29 27 29 23 26Z" fill="#4f9959" stroke="#1e3d22" stroke-width="1.5"/>`
            + `<circle cx="27" cy="34" r="2.2" fill="#1e150e"/><circle cx="37" cy="34" r="2.2" fill="#1e150e"/>`
            + `<ellipse cx="32" cy="45" rx="4.5" ry="3.2" fill="#2d2016"/>`
            + `<circle cx="32" cy="27" r="2.2" fill="#d9ffba"/>`,
            "custom-beast-svg", "#16241b", "#78bd82", "#4fb36b"
        ),
        "stormhorn stag": () => wrapSvg(
            `<path d="M24 26 L13 12 L19 10 M13 12 L12 20 M40 26 L51 12 L45 10 M51 12 L52 20" fill="none" stroke="#7bdff2" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`
            + `<path d="M32 10 L29 19 L34 19 L31 27" fill="none" stroke="#ffe066" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`
            + `<path d="M21 29 C21 23 43 23 43 29 L37 50 L27 50Z" fill="#43658a" stroke="#142130" stroke-width="2"/>`
            + `<path d="M26 30 L32 39 L38 30" fill="#a8d8f0" opacity="0.72"/>`
            + `<circle cx="27" cy="35" r="2.2" fill="#ffe066"/><circle cx="37" cy="35" r="2.2" fill="#ffe066"/>`
            + `<ellipse cx="32" cy="46" rx="4.2" ry="3" fill="#162230"/>`,
            "custom-beast-svg", "#142030", "#7cd4f5", "#4caef2"
        ),
        "jade marsh serpent": () => wrapSvg(
            `<path d="M16 47 C12 36 22 30 34 32 C46 34 50 44 42 49 C34 54 20 51 18 42" fill="none" stroke="#1a4734" stroke-width="11" stroke-linecap="round"/>`
            + `<path d="M16 47 C12 36 22 30 34 32 C46 34 50 44 42 49 C34 54 20 51 18 42" fill="none" stroke="#3aa874" stroke-width="7" stroke-linecap="round"/>`
            + `<path d="M22 25 C22 15 41 14 43 25 C43 32 35 35 28 33 C22 31 22 28 22 25Z" fill="#4bc48a" stroke="#123022" stroke-width="2"/>`
            + `<path d="M43 25 L52 24 L48 27 L52 30 L43 28" fill="none" stroke="#e84855" stroke-width="1.8" stroke-linecap="round"/>`
            + `<circle cx="36" cy="22" r="2.4" fill="#ffe066"/><rect x="35.4" y="20.4" width="1.2" height="3.2" fill="#141a0d"/>`
            + `<path d="M27 20 L31 15 L34 20" fill="#a8f5b8" stroke="#123022" stroke-width="1.4"/>`,
            "custom-beast-svg", "#11241c", "#6ad99f", "#3ac283"
        ),
        "verdant coil serpent": () => wrapSvg(
            `<path d="M18 48 C14 40 28 38 38 40 C48 42 50 49 36 51 C22 52 15 45 22 34 C29 24 44 26 44 18" fill="none" stroke="#17381f" stroke-width="10" stroke-linecap="round"/>`
            + `<path d="M18 48 C14 40 28 38 38 40 C48 42 50 49 36 51 C22 52 15 45 22 34 C29 24 44 26 44 18" fill="none" stroke="#6cc24a" stroke-width="6.4" stroke-linecap="round"/>`
            + `<ellipse cx="42" cy="18" rx="9" ry="6.5" fill="#92db68" stroke="#17381f" stroke-width="2"/>`
            + `<circle cx="44" cy="16.5" r="2.1" fill="#d92638"/><circle cx="44.4" cy="16.2" r="0.7" fill="#fff"/>`
            + `<path d="M18 22 C16 14 24 12 27 19 C22 21 20 22 18 22Z" fill="#46a34e" stroke="#17381f" stroke-width="1.6"/>`
            + `<path d="M51 18 L57 16 L54 19 L57 22" fill="none" stroke="#f05a5b" stroke-width="1.7" stroke-linecap="round"/>`,
            "custom-beast-svg", "#152616", "#9bde78", "#65c447"
        ),
        "rivermist fox": () => wrapSvg(
            `<path d="M44 46 C55 43 58 31 50 23 C46 31 41 34 39 40Z" fill="#52b3c9" stroke="#102b36" stroke-width="2"/>`
            + `<path d="M50 23 C54 27 53 33 49 37 C46 33 47 28 50 23Z" fill="#dcf7ff"/>`
            + `<polygon points="18,16 27,26 16,32" fill="#3a9bb8" stroke="#102b36" stroke-width="2" stroke-linejoin="round"/>`
            + `<polygon points="46,16 37,26 48,32" fill="#63c5db" stroke="#102b36" stroke-width="2" stroke-linejoin="round"/>`
            + `<path d="M16 31 C16 24 48 24 48 31 L32 52Z" fill="#4eb1cc" stroke="#102b36" stroke-width="2"/>`
            + `<path d="M17 34 L32 51 L47 34 L39 39 L32 34 L25 39Z" fill="#ebfaff"/>`
            + `<circle cx="25" cy="34" r="2.2" fill="#0c3a4f"/><circle cx="25.6" cy="33.4" r="0.8" fill="#a8f5ff"/>`
            + `<circle cx="39" cy="34" r="2.2" fill="#0c3a4f"/><circle cx="38.4" cy="33.4" r="0.8" fill="#a8f5ff"/>`
            + `<polygon points="29,43 35,43 32,47" fill="#0c3a4f"/>`
            + `<path d="M12 45 Q16 42 20 45" fill="none" stroke="#b8f0ff" stroke-width="2" stroke-linecap="round"/>`,
            "custom-beast-svg", "#10232e", "#7dd6ed", "#46b8d6"
        ),
        "spirit-current turtle": () => wrapSvg(
            `<ellipse cx="18" cy="44" rx="5.5" ry="3.8" fill="#4e8c81" stroke="#132624" stroke-width="1.8"/>`
            + `<ellipse cx="46" cy="44" rx="5.5" ry="3.8" fill="#4e8c81" stroke="#132624" stroke-width="1.8"/>`
            + `<path d="M13 38 C13 21 51 21 51 38 C51 45 13 45 13 38Z" fill="#2c6e69" stroke="#0d2120" stroke-width="2"/>`
            + `<polygon points="32,22 41,28 38,38 26,38 23,28" fill="#48a89e" stroke="#d9f7f2" stroke-width="1.3"/>`
            + `<circle cx="32" cy="18" r="7" fill="#5da69a" stroke="#0d2120" stroke-width="2"/>`
            + `<circle cx="29.5" cy="17" r="1.4" fill="#0c1c1a"/><circle cx="34.5" cy="17" r="1.4" fill="#0c1c1a"/>`
            + `<path d="M17 48 Q24 45 32 48 T47 48" fill="none" stroke="#94f0e8" stroke-width="2" stroke-linecap="round"/>`,
            "custom-beast-svg", "#102424", "#6ec9bf", "#3ca89e"
        ),
        "crimson cliff drake": () => wrapSvg(
            `<path d="M18 22 L10 10 L25 18Z" fill="#8c2620" stroke="#240b09" stroke-width="2" stroke-linejoin="round"/>`
            + `<path d="M46 22 L54 10 L39 18Z" fill="#8c2620" stroke="#240b09" stroke-width="2" stroke-linejoin="round"/>`
            + `<path d="M18 32 C16 20 26 14 32 16 C38 14 48 20 46 32 L38 49 L26 49Z" fill="#bf392e" stroke="#240b09" stroke-width="2" stroke-linejoin="round"/>`
            + `<path d="M26 20 L32 30 L38 20" fill="#e87a4a"/>`
            + `<path d="M22 33 L29 36 M42 33 L35 36" stroke="#240b09" stroke-width="2" stroke-linecap="round"/>`
            + `<circle cx="26" cy="36" r="2.6" fill="#ffe066"/><circle cx="38" cy="36" r="2.6" fill="#ffe066"/>`
            + `<path d="M26 45 L30 50 L32 46 L34 50 L38 45" fill="#fff2d6" stroke="#240b09" stroke-width="1.3"/>`,
            "custom-beast-svg", "#261212", "#e87861", "#d94336"
        ),
        "azure drake": () => wrapSvg(
            `<path d="M18 22 L9 10 L25 19Z" fill="#2c5fa8" stroke="#0b1a30" stroke-width="2" stroke-linejoin="round"/>`
            + `<path d="M46 22 L55 10 L39 19Z" fill="#2c5fa8" stroke="#0b1a30" stroke-width="2" stroke-linejoin="round"/>`
            + `<path d="M18 32 C16 20 26 14 32 16 C38 14 48 20 46 32 L38 49 L26 49Z" fill="#3a86d6" stroke="#0b1a30" stroke-width="2" stroke-linejoin="round"/>`
            + `<path d="M25 22 L32 31 L39 22" fill="#99e2ff"/>`
            + `<circle cx="26" cy="35" r="2.6" fill="#c7f9ff"/><circle cx="38" cy="35" r="2.6" fill="#c7f9ff"/>`
            + `<path d="M27 45 L30 50 L32 46 L34 50 L37 45" fill="#f0fbff" stroke="#0b1a30" stroke-width="1.3"/>`
            + `<path d="M14 44 Q18 39 23 44 M41 44 Q46 39 50 44" fill="none" stroke="#8de8ff" stroke-width="1.9" stroke-linecap="round"/>`,
            "custom-beast-svg", "#101e33", "#70b9f5", "#3b92e8"
        ),
        "cloudpiercer eagle": () => wrapSvg(
            `<path d="M8 26 C18 16 30 22 32 34 C20 38 10 35 8 26Z" fill="#6b7f96" stroke="#16202b" stroke-width="2"/>`
            + `<path d="M56 26 C46 16 34 22 32 34 C44 38 54 35 56 26Z" fill="#899eb5" stroke="#16202b" stroke-width="2"/>`
            + `<path d="M24 26 C24 14 40 14 40 26 L36 48 L28 48Z" fill="#f2f0e6" stroke="#16202b" stroke-width="2"/>`
            + `<path d="M32 28 L44 30 L36 37Z" fill="#f2b84b" stroke="#16202b" stroke-width="1.8" stroke-linejoin="round"/>`
            + `<circle cx="30" cy="24" r="2.4" fill="#16202b"/><circle cx="30.6" cy="23.4" r="0.8" fill="#ffe066"/>`
            + `<path d="M18 48 Q25 43 32 48 T46 48" fill="none" stroke="#e4eef7" stroke-width="2.2" stroke-linecap="round"/>`,
            "custom-beast-svg", "#18222e", "#adc3d9", "#759ec7"
        ),
        "frostveil spider": () => wrapSvg(
            `<path d="M22 29 L11 21 L9 30 M20 34 L8 35 L11 45 M22 40 L12 49 L18 54 M42 29 L53 21 L55 30 M44 34 L56 35 L53 45 M42 40 L52 49 L46 54" fill="none" stroke="#8be0f7" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`
            + `<ellipse cx="32" cy="39" rx="13" ry="11" fill="#325d7d" stroke="#0d1d2b" stroke-width="2"/>`
            + `<polygon points="32,31 37,39 32,47 27,39" fill="#a8f0ff"/>`
            + `<circle cx="32" cy="24" r="8" fill="#4f89ad" stroke="#0d1d2b" stroke-width="2"/>`
            + `<circle cx="28" cy="24" r="1.8" fill="#e6fcff"/><circle cx="36" cy="24" r="1.8" fill="#e6fcff"/>`
            + `<circle cx="30.8" cy="21" r="1.1" fill="#fff"/><circle cx="33.2" cy="21" r="1.1" fill="#fff"/>`,
            "custom-beast-svg", "#102130", "#8adcf5", "#4fc4ed"
        ),
        "snowcrest yeti": () => wrapSvg(
            `<path d="M18 22 L12 15 L22 18 M46 22 L52 15 L42 18" fill="none" stroke="#a6b5c4" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`
            + `<path d="M16 44 C13 28 19 16 32 16 C45 16 51 28 48 44 L40 52 L24 52Z" fill="#d9e4ed" stroke="#22303d" stroke-width="2"/>`
            + `<path d="M22 33 C22 26 42 26 42 33 C42 41 22 41 22 33Z" fill="#5e7082" stroke="#22303d" stroke-width="1.8"/>`
            + `<circle cx="27" cy="33" r="2.2" fill="#7ff2ff"/><circle cx="37" cy="33" r="2.2" fill="#7ff2ff"/>`
            + `<path d="M26 45 L29 41 L32 45 L35 41 L38 45" fill="none" stroke="#22303d" stroke-width="2" stroke-linecap="round"/>`
            + `<path d="M16 41 L12 45 M48 41 L52 45" stroke="#a3c4dc" stroke-width="2" stroke-linecap="round"/>`,
            "custom-beast-svg", "#1a2633", "#c4d9eb", "#7eb8e6"
        ),
        "thunder roc": () => wrapSvg(
            `<path d="M7 24 L22 18 L31 32 L14 39 L17 31Z" fill="#4e5999" stroke="#141830" stroke-width="2" stroke-linejoin="round"/>`
            + `<path d="M57 24 L42 18 L33 32 L50 39 L47 31Z" fill="#6371bd" stroke="#141830" stroke-width="2" stroke-linejoin="round"/>`
            + `<path d="M24 25 L32 12 L40 25 L36 48 L28 48Z" fill="#7c8be0" stroke="#141830" stroke-width="2"/>`
            + `<path d="M32 23 L43 26 L36 33Z" fill="#ffd94a" stroke="#141830" stroke-width="1.7"/>`
            + `<path d="M16 47 L22 40 L20 46 L27 42" fill="none" stroke="#ffe566" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`
            + `<path d="M46 47 L40 40 L42 46 L35 42" fill="none" stroke="#ffe566" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`
            + `<circle cx="30" cy="21" r="2.2" fill="#fff199"/>`,
            "custom-beast-svg", "#161a36", "#9ca8f2", "#ffd94a"
        ),
        "sunflare phoenix": () => wrapSvg(
            `<path d="M10 30 C16 14 27 18 32 34 C19 42 11 40 10 30Z" fill="#e85d26" stroke="#381108" stroke-width="2"/>`
            + `<path d="M54 30 C48 14 37 18 32 34 C45 42 53 40 54 30Z" fill="#f78c28" stroke="#381108" stroke-width="2"/>`
            + `<path d="M32 8 L26 20 L32 17 L38 20Z" fill="#ffe066" stroke="#381108" stroke-width="1.6"/>`
            + `<path d="M25 26 C25 18 39 18 39 26 L35 49 L29 49Z" fill="#ffd154" stroke="#381108" stroke-width="2"/>`
            + `<path d="M32 27 L41 29 L34 35Z" fill="#fff4bd" stroke="#381108" stroke-width="1.5"/>`
            + `<circle cx="30" cy="24" r="2" fill="#7a150a"/><path d="M22 50 C27 42 37 42 42 50" fill="none" stroke="#ffae33" stroke-width="2.6" stroke-linecap="round"/>`,
            "custom-beast-svg", "#2e160d", "#ffc259", "#ff7b29"
        ),
        "abyssal kirin": () => wrapSvg(
            `<path d="M24 22 L17 9 L28 15 M40 22 L47 9 L36 15" fill="none" stroke="#d9a6ff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`
            + `<path d="M18 31 C18 19 46 19 46 31 L39 50 L25 50Z" fill="#46326b" stroke="#150d26" stroke-width="2"/>`
            + `<path d="M24 25 C28 17 36 17 40 25" fill="#9c59d1"/>`
            + `<circle cx="32" cy="21" r="3" fill="#ff73c6"/>`
            + `<circle cx="26" cy="34" r="2.5" fill="#f7b2ff"/><circle cx="38" cy="34" r="2.5" fill="#f7b2ff"/>`
            + `<path d="M27 44 Q32 48 37 44" fill="none" stroke="#d8b8ff" stroke-width="2" stroke-linecap="round"/>`
            + `<path d="M14 42 Q19 36 22 44 M50 42 Q45 36 42 44" fill="none" stroke="#a66bf0" stroke-width="2" stroke-linecap="round"/>`,
            "custom-beast-svg", "#1a112b", "#ba8ae8", "#924ee0"
        ),
        "celestial lion": () => wrapSvg(
            `<circle cx="32" cy="33" r="19" fill="#d99a26" stroke="#362205" stroke-width="2"/>`
            + `<path d="M32 10 L35 16 L42 15 L40 21 L47 24 L42 29 L47 35 L41 39 L43 46 L36 44 L32 50 L28 44 L21 46 L23 39 L17 35 L22 29 L17 24 L24 21 L22 15 L29 16Z" fill="#f0b943" stroke="#362205" stroke-width="1.6"/>`
            + `<circle cx="32" cy="34" r="11.5" fill="#ffdf8a" stroke="#362205" stroke-width="1.8"/>`
            + `<circle cx="27.5" cy="32" r="2.2" fill="#2b1904"/><circle cx="36.5" cy="32" r="2.2" fill="#2b1904"/>`
            + `<polygon points="29.5,37 34.5,37 32,40.5" fill="#592e0b"/>`
            + `<path d="M28 43 Q32 45 36 43" fill="none" stroke="#362205" stroke-width="1.6" stroke-linecap="round"/>`,
            "custom-beast-svg", "#291e0b", "#f7ce6a", "#e8a825"
        ),
        "world-eater wyrm": () => wrapSvg(
            `<path d="M12 40 C12 20 26 11 40 15 C52 18 55 34 45 45 C36 54 20 53 16 42" fill="none" stroke="#1f0f24" stroke-width="10" stroke-linecap="round"/>`
            + `<path d="M12 40 C12 20 26 11 40 15 C52 18 55 34 45 45 C36 54 20 53 16 42" fill="none" stroke="#9e324a" stroke-width="6.5" stroke-linecap="round"/>`
            + `<circle cx="32" cy="32" r="9.5" fill="#170b1a" stroke="#f5cb6e" stroke-width="2"/>`
            + `<circle cx="32" cy="32" r="5" fill="#f76f5c"/>`
            + `<path d="M18 14 L24 22 L28 13 L34 21 L40 13" fill="#ffd97d" stroke="#1f0f24" stroke-width="1.5" stroke-linejoin="round"/>`
            + `<path d="M22 47 L28 42 L32 48 L36 42 L42 47" fill="#fff2d6" stroke="#1f0f24" stroke-width="1.3"/>`,
            "custom-beast-svg", "#1e0d1c", "#f0a868", "#d93b55"
        ),
        "lantern beetle": () => wrapSvg(
            `<ellipse cx="32" cy="36" rx="14" ry="15" fill="#c98f2e" stroke="#24180a" stroke-width="2"/>`
            + `<path d="M32 21 L32 51" stroke="#24180a" stroke-width="2"/>`
            + `<path d="M24 22 L19 14 M40 22 L45 14" stroke="#ffe599" stroke-width="2" stroke-linecap="round"/>`
            + `<circle cx="25" cy="33" r="3" fill="#fff099"/><circle cx="39" cy="33" r="3" fill="#fff099"/>`
            + `<circle cx="32" cy="20" r="6" fill="#4f3716" stroke="#24180a" stroke-width="1.8"/>`,
            "custom-beast-svg", "#261d0f", "#f2c66d", "#e8a838"
        ),
        "meadow viper": () => wrapSvg(
            `<path d="M16 46 C18 32 30 30 38 36 C46 42 50 48 34 50 C18 52 15 44 26 30" fill="none" stroke="#1e3d19" stroke-width="10" stroke-linecap="round"/>`
            + `<path d="M16 46 C18 32 30 30 38 36 C46 42 50 48 34 50 C18 52 15 44 26 30" fill="none" stroke="#61b545" stroke-width="6.4" stroke-linecap="round"/>`
            + `<ellipse cx="34" cy="22" rx="10" ry="7" fill="#7fd15e" stroke="#1e3d19" stroke-width="2"/>`
            + `<circle cx="37" cy="20.5" r="2.2" fill="#ffe066"/><rect x="36.4" y="19" width="1.2" height="3" fill="#18210d"/>`
            + `<path d="M44 22 L53 20 L49 23 L53 26" fill="none" stroke="#f05a5b" stroke-width="1.7" stroke-linecap="round"/>`,
            "custom-beast-svg", "#152414", "#a4e67c", "#5eb541"
        ),
        "hollowbark wolf": () => wrapSvg(
            `<polygon points="16,16 26,26 17,32" fill="#634b39" stroke="#1f160f" stroke-width="2" stroke-linejoin="round"/>`
            + `<polygon points="48,16 38,26 47,32" fill="#785c47" stroke="#1f160f" stroke-width="2" stroke-linejoin="round"/>`
            + `<path d="M16 31 C16 22 48 22 48 31 L32 51Z" fill="#705541" stroke="#1f160f" stroke-width="2"/>`
            + `<path d="M22 25 L26 20 L32 25 L38 20 L42 25" fill="#5da662" stroke="#1c361e" stroke-width="1.4"/>`
            + `<circle cx="25" cy="34" r="2.5" fill="#c8f78b"/><circle cx="39" cy="34" r="2.5" fill="#c8f78b"/>`
            + `<polygon points="29,43 35,43 32,47" fill="#1f160f"/>`,
            "custom-beast-svg", "#1f1914", "#a89279", "#699c62"
        ),
        "mistwing moth": () => wrapSvg(
            `<path d="M32 30 C16 12 8 22 14 38 C18 46 26 44 32 36Z" fill="#7ab8d1" stroke="#13222b" stroke-width="2"/>`
            + `<path d="M32 30 C48 12 56 22 50 38 C46 46 38 44 32 36Z" fill="#99d2e8" stroke="#13222b" stroke-width="2"/>`
            + `<circle cx="21" cy="29" r="4" fill="#e8fbff" opacity="0.8"/><circle cx="43" cy="29" r="4" fill="#e8fbff" opacity="0.8"/>`
            + `<ellipse cx="32" cy="34" rx="4.5" ry="11" fill="#324a59" stroke="#13222b" stroke-width="1.8"/>`
            + `<path d="M30 23 L24 14 M34 23 L40 14" stroke="#e8fbff" stroke-width="1.8" stroke-linecap="round"/>`,
            "custom-beast-svg", "#152229", "#b8e9f7", "#78bdd4"
        ),
        "ashdune scorpion": () => wrapSvg(
            `<path d="M36 46 C50 44 54 28 48 18 C46 14 40 14 38 18" fill="none" stroke="#c96f32" stroke-width="6.5" stroke-linecap="round"/>`
            + `<polygon points="38,18 33,13 36,21" fill="#ffe09e" stroke="#241309" stroke-width="1.3"/>`
            + `<ellipse cx="26" cy="38" rx="12" ry="9" fill="#b35e28" stroke="#241309" stroke-width="2"/>`
            + `<path d="M18 33 L12 24 L18 22 M21 31 L19 21" fill="none" stroke="#e0894a" stroke-width="3" stroke-linecap="round"/>`
            + `<circle cx="22" cy="36" r="2" fill="#ffe066"/>`,
            "custom-beast-svg", "#2b1910", "#f0a96c", "#d96d2b"
        ),
        "molten hound": () => wrapSvg(
            `<polygon points="18,15 27,26 17,32" fill="#b3341b" stroke="#260c07" stroke-width="2" stroke-linejoin="round"/>`
            + `<polygon points="46,15 37,26 47,32" fill="#d94622" stroke="#260c07" stroke-width="2" stroke-linejoin="round"/>`
            + `<path d="M16 32 C16 23 48 23 48 32 L32 51Z" fill="#4f221b" stroke="#260c07" stroke-width="2"/>`
            + `<path d="M23 30 L32 45 L41 30" fill="none" stroke="#ff9436" stroke-width="2.4" stroke-linecap="round"/>`
            + `<circle cx="25" cy="34" r="2.7" fill="#ffe066"/><circle cx="39" cy="34" r="2.7" fill="#ffe066"/>`
            + `<polygon points="29,43 35,43 32,47" fill="#ff6f36"/>`,
            "custom-beast-svg", "#2d120e", "#ff9d5c", "#eb4e26"
        ),
        "emberfeather hawk": () => wrapSvg(
            `<path d="M10 24 C20 14 30 22 33 34 C22 36 13 33 10 24Z" fill="#e86e25" stroke="#261006" stroke-width="2"/>`
            + `<path d="M14 28 C21 26 26 30 29 38 C21 38 15 35 14 28Z" fill="#ffb84d"/>`
            + `<path d="M27 25 C28 15 41 12 46 22 L42 38 C40 48 33 52 24 49 C21 41 24 31 27 25Z" fill="#c94b1e" stroke="#261006" stroke-width="2"/>`
            + `<path d="M44 21 L54 25 L43 30Z" fill="#ffd966" stroke="#261006" stroke-width="1.6"/>`
            + `<circle cx="38" cy="21" r="2.8" fill="#fff099"/>`,
            "custom-beast-svg", "#2b170e", "#ffbc6b", "#f06a29"
        ),
        "obsidian golem": () => wrapSvg(
            `<polygon points="22,14 42,14 50,30 42,50 22,50 14,30" fill="#3a3047" stroke="#140f1c" stroke-width="2.2" stroke-linejoin="round"/>`
            + `<path d="M21 22 L32 30 L43 22 M32 30 L32 45" fill="none" stroke="#ff7a33" stroke-width="2.4" stroke-linecap="round"/>`
            + `<rect x="23" y="25" width="5" height="3.2" rx="1" fill="#ffbe55"/><rect x="36" y="25" width="5" height="3.2" rx="1" fill="#ffbe55"/>`,
            "custom-beast-svg", "#1c1521", "#b096cf", "#ff7733"
        ),
        "tideclaw crab": () => wrapSvg(
            `<ellipse cx="32" cy="37" rx="15" ry="11" fill="#2b89a3" stroke="#0f252e" stroke-width="2"/>`
            + `<path d="M18 32 C10 24 11 16 19 18 C20 22 18 26 22 29" fill="#4cb7cf" stroke="#0f252e" stroke-width="2"/>`
            + `<path d="M46 32 C54 24 53 16 45 18 C44 22 46 26 42 29" fill="#4cb7cf" stroke="#0f252e" stroke-width="2"/>`
            + `<path d="M18 42 L11 47 M22 45 L17 51 M46 42 L53 47 M42 45 L47 51" stroke="#1f6d82" stroke-width="2.4" stroke-linecap="round"/>`
            + `<circle cx="27" cy="31" r="2.2" fill="#e6fcff"/><circle cx="37" cy="31" r="2.2" fill="#e6fcff"/>`,
            "custom-beast-svg", "#102129", "#8ee2f5", "#2d9db8"
        ),
        "riverbank wyvern": () => wrapSvg(
            `<path d="M11 26 C19 14 28 19 32 32 C22 34 14 33 11 26Z" fill="#2f8f8c" stroke="#0d2626" stroke-width="2"/>`
            + `<path d="M53 26 C45 14 36 19 32 32 C42 34 50 33 53 26Z" fill="#42b0ac" stroke="#0d2626" stroke-width="2"/>`
            + `<path d="M27 22 C27 14 38 14 38 22 L36 46 L29 46Z" fill="#2b7578" stroke="#0d2626" stroke-width="2"/>`
            + `<circle cx="30" cy="20" r="1.8" fill="#ffe66d"/><circle cx="35" cy="20" r="1.8" fill="#ffe66d"/>`
            + `<path d="M28 46 L32 53 L36 46" fill="#a8fff5"/>`,
            "custom-beast-svg", "#102424", "#7ee8e2", "#35a6a2"
        ),
        "glacier wolf": () => wrapSvg(
            `<polygon points="16,16 26,26 17,32" fill="#6f9bb8" stroke="#15232e" stroke-width="2" stroke-linejoin="round"/>`
            + `<polygon points="48,16 38,26 47,32" fill="#9cc4de" stroke="#15232e" stroke-width="2" stroke-linejoin="round"/>`
            + `<path d="M16 31 C16 22 48 22 48 31 L32 51Z" fill="#b8d6e8" stroke="#15232e" stroke-width="2"/>`
            + `<path d="M17 34 L32 49 L47 34 L38 38 L32 34 L26 38Z" fill="#f0f9ff"/>`
            + `<circle cx="25" cy="34" r="2.4" fill="#32b8f2"/><circle cx="39" cy="34" r="2.4" fill="#32b8f2"/>`
            + `<polygon points="29,43 35,43 32,47" fill="#1b2c38"/>`,
            "custom-beast-svg", "#14212b", "#b8e4fc", "#6dbbe8"
        ),
        "rimewing owl": () => wrapSvg(
            `<ellipse cx="32" cy="34" rx="15" ry="16" fill="#b8d4e6" stroke="#172430" stroke-width="2"/>`
            + `<path d="M18 22 L24 14 L29 22 M35 22 L40 14 L46 22" fill="#d9eefc" stroke="#172430" stroke-width="1.8" stroke-linejoin="round"/>`
            + `<circle cx="25.5" cy="30" r="4.5" fill="#fff"/><circle cx="38.5" cy="30" r="4.5" fill="#fff"/>`
            + `<circle cx="25.5" cy="30" r="2.3" fill="#46b6eb"/><circle cx="38.5" cy="30" r="2.3" fill="#46b6eb"/>`
            + `<polygon points="29,34 35,34 32,40" fill="#e6b856" stroke="#172430" stroke-width="1.4"/>`,
            "custom-beast-svg", "#162430", "#d4edfc", "#8ec4e6"
        ),
        "icicle golem": () => wrapSvg(
            `<polygon points="32,9 48,22 44,49 20,49 16,22" fill="#59b4cf" stroke="#102836" stroke-width="2.2" stroke-linejoin="round"/>`
            + `<polygon points="32,12 41,24 32,45 23,24" fill="#bff2ff" opacity="0.68"/>`
            + `<rect x="23" y="27" width="5" height="3" rx="1" fill="#ffffff"/><rect x="36" y="27" width="5" height="3" rx="1" fill="#ffffff"/>`
            + `<path d="M22 14 L27 8 L30 15 M35 14 L39 9 L42 16" fill="#d6f6ff" stroke="#102836" stroke-width="1.4"/>`,
            "custom-beast-svg", "#102533", "#a8edff", "#53c0e3"
        ),
        "permafrost stag": () => wrapSvg(
            `<path d="M24 26 L12 11 L20 9 M12 11 L13 19 M40 26 L52 11 L44 9 M52 11 L51 19" fill="none" stroke="#9be6ff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`
            + `<path d="M22 29 C22 23 42 23 42 29 L37 50 L27 50Z" fill="#6b9eb8" stroke="#11232e" stroke-width="2"/>`
            + `<path d="M26 30 L32 40 L38 30" fill="#e6f9ff" opacity="0.8"/>`
            + `<circle cx="27" cy="35" r="2.2" fill="#d6fbff"/><circle cx="37" cy="35" r="2.2" fill="#d6fbff"/>`
            + `<ellipse cx="32" cy="46" rx="4" ry="2.8" fill="#172c38"/>`,
            "custom-beast-svg", "#132633", "#b8eeff", "#66ccf0"
        ),
        "galehorn ram": () => wrapSvg(
            `<path d="M20 26 C10 20 12 10 22 14 C24 18 22 22 18 24" fill="none" stroke="#d9e0e6" stroke-width="4" stroke-linecap="round"/>`
            + `<path d="M44 26 C54 20 52 10 42 14 C40 18 42 22 46 24" fill="none" stroke="#d9e0e6" stroke-width="4" stroke-linecap="round"/>`
            + `<path d="M21 28 C21 21 43 21 43 28 L37 49 L27 49Z" fill="#7c8a96" stroke="#1a2126" stroke-width="2"/>`
            + `<circle cx="27" cy="33" r="2.3" fill="#ffe680"/><circle cx="37" cy="33" r="2.3" fill="#ffe680"/>`
            + `<path d="M29 43 L35 43 L32 46Z" fill="#222b33"/>`,
            "custom-beast-svg", "#1b2229", "#d4dee8", "#9cb0c2"
        ),
        "skyveil crane": () => wrapSvg(
            `<path d="M12 28 C22 14 34 20 34 34 C24 38 14 36 12 28Z" fill="#d9f2ec" stroke="#162925" stroke-width="2"/>`
            + `<path d="M28 24 C30 14 40 12 43 20 L38 42 C36 49 28 50 24 44Z" fill="#f0fcfa" stroke="#162925" stroke-width="2"/>`
            + `<path d="M41 18 L55 21 L41 24Z" fill="#f0c259" stroke="#162925" stroke-width="1.5"/>`
            + `<circle cx="36" cy="18" r="2" fill="#d9424f"/>`
            + `<path d="M16 40 C22 42 26 40 28 36" fill="none" stroke="#6ec7b4" stroke-width="2.2" stroke-linecap="round"/>`,
            "custom-beast-svg", "#162624", "#d6f5ee", "#7fd4c2"
        ),
        "jade cloud dragon": () => wrapSvg(
            `<path d="M16 46 C12 26 24 14 38 16 C48 18 52 30 44 40 C36 48 22 46 20 36" fill="none" stroke="#113826" stroke-width="10" stroke-linecap="round"/>`
            + `<path d="M16 46 C12 26 24 14 38 16 C48 18 52 30 44 40 C36 48 22 46 20 36" fill="none" stroke="#3eb57e" stroke-width="6.5" stroke-linecap="round"/>`
            + `<path d="M36 16 L46 10 L44 20Z" fill="#fff099" stroke="#113826" stroke-width="1.4"/>`
            + `<circle cx="39" cy="21" r="2.5" fill="#fff4a8"/>`
            + `<path d="M18 46 Q28 54 40 46" fill="none" stroke="#d9ffeb" stroke-width="3" stroke-linecap="round"/>`,
            "custom-beast-svg", "#11261e", "#8bf2bd", "#46c98a"
        ),
        "astral sentinel": () => wrapSvg(
            `<polygon points="32,9 46,24 41,51 23,51 18,24" fill="#3a2f59" stroke="#f5d273" stroke-width="2" stroke-linejoin="round"/>`
            + `<circle cx="32" cy="30" r="8" fill="#8b73e6" stroke="#fff4b8" stroke-width="1.8"/>`
            + `<circle cx="32" cy="30" r="3.5" fill="#ffffff"/>`
            + `<path d="M12 30 L18 30 M46 30 L52 30 M32 4 L32 9" stroke="#ffe58a" stroke-width="2.2" stroke-linecap="round"/>`,
            "custom-beast-svg", "#1c1730", "#d4bfff", "#9c82f2"
        ),
    };

    function buildProceduralBeastSvg(name) {
        const key = String(name || "beast").toLowerCase();
        const h = hashName(key);
        const hue = (h % 360);
        const bg = `hsl(${hue}, 34%, 13%)`;
        const rim = `hsl(${(hue + 28) % 360}, 62%, 78%)`;
        const body = `hsl(${hue}, 52%, 48%)`;
        const accent = `hsl(${(hue + 40) % 360}, 78%, 76%)`;
        const glow = `hsl(${hue}, 64%, 56%)`;
        let art = "";
        if (/dragon|wyrm|wyvern|drake|leviathan/.test(key)) {
            art = `<path d="M12 46 C14 26 28 16 44 14 C40 22 36 28 46 32 C38 38 34 44 38 52 C26 52 18 50 12 46Z" fill="${body}" stroke="#121417" stroke-width="2" stroke-linejoin="round"/>`
                + `<path d="M22 14 L28 24 L36 12 L40 22" fill="none" stroke="${accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`
                + `<path d="M18 32 Q30 38 42 30" fill="none" stroke="${rim}" stroke-width="1.6" stroke-linecap="round"/>`
                + `<circle cx="34" cy="24" r="3" fill="#fff7cc"/>`;
        } else if (/hawk|roc|osprey|crane|harpy|siren/.test(key)) {
            art = `<path d="M8 22 C20 20 26 26 32 34 C38 26 44 20 56 22 C50 34 42 40 32 46 C22 40 14 34 8 22Z" fill="${body}" stroke="#121418" stroke-width="2" stroke-linejoin="round"/>`
                + `<path d="M28 28 L32 14 L36 28" fill="${accent}" stroke="#121418" stroke-width="1.6" stroke-linejoin="round"/>`
                + `<circle cx="32" cy="26" r="2.6" fill="#fff4bd"/>`
                + `<path d="M16 28 L26 32 M48 28 L38 32" stroke="${rim}" stroke-width="1.6" stroke-linecap="round"/>`;
        } else if (/crab|beetle|scorpion|turtle|ray/.test(key)) {
            art = `<path d="M14 34 C14 18 50 18 50 34 L46 48 L18 48Z" fill="${body}" stroke="#121518" stroke-width="2" stroke-linejoin="round"/>`
                + `<path d="M14 26 L6 20 M14 34 L7 38 M50 26 L58 20 M50 34 L57 38" stroke="${accent}" stroke-width="2.6" stroke-linecap="round"/>`
                + `<path d="M22 28 Q32 22 42 28 M21 38 Q32 33 43 38" fill="none" stroke="${rim}" stroke-width="1.7" stroke-linecap="round"/>`
                + `<circle cx="25" cy="24" r="2.2" fill="#fff6cc"/><circle cx="39" cy="24" r="2.2" fill="#fff6cc"/>`;
        } else if (/serpent|viper|basilisk/.test(key)) {
            art = `<path d="M16 50 C14 36 42 38 40 24 C38 14 24 14 26 24" fill="none" stroke="${body}" stroke-width="8" stroke-linecap="round"/>`
                + `<path d="M16 50 C14 36 42 38 40 24" fill="none" stroke="${rim}" stroke-width="1.6" stroke-linecap="round" opacity="0.75"/>`
                + `<ellipse cx="28" cy="18" rx="9" ry="7" fill="${accent}" stroke="#121417" stroke-width="1.8"/>`
                + `<circle cx="25" cy="17" r="2" fill="#181214"/><circle cx="32" cy="17" r="2" fill="#181214"/>`;
        } else if (/jelly|pearl|sphinx|sun/.test(key)) {
            art = `<circle cx="32" cy="27" r="15" fill="${body}" stroke="#121618" stroke-width="2"/>`
                + `<circle cx="32" cy="27" r="8" fill="${accent}" opacity="0.8"/>`
                + `<path d="M22 40 Q20 48 22 54 M32 42 Q32 50 30 55 M42 40 Q44 48 42 54" fill="none" stroke="${rim}" stroke-width="2" stroke-linecap="round"/>`
                + `<circle cx="27" cy="22" r="2.6" fill="#fff" opacity="0.75"/>`;
        } else if (/stag|ram|bull|kirin|craghorn|boar/.test(key)) {
            art = `<path d="M20 26 L12 12 M22 22 L18 14 M44 26 L52 12 M42 22 L46 14" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>`
                + `<path d="M18 30 C18 18 46 18 46 30 L40 50 L24 50Z" fill="${body}" stroke="#141416" stroke-width="2" stroke-linejoin="round"/>`
                + `<circle cx="26" cy="31" r="2.6" fill="#fff6cc"/><circle cx="38" cy="31" r="2.6" fill="#fff6cc"/>`
                + `<path d="M28 42 L36 42" stroke="${rim}" stroke-width="2" stroke-linecap="round"/>`;
        } else {
            // Fierce quadruped / hound / wolf / fox / jackal / lynx / chimera / mole / locust
            art = `<polygon points="15,28 20,12 28,24" fill="${accent}" stroke="#141216" stroke-width="1.8" stroke-linejoin="round"/>`
                + `<polygon points="49,28 44,12 36,24" fill="${accent}" stroke="#141216" stroke-width="1.8" stroke-linejoin="round"/>`
                + `<path d="M14 32 C16 20 48 20 50 32 L44 50 L32 54 L20 50Z" fill="${body}" stroke="#141216" stroke-width="2" stroke-linejoin="round"/>`
                + `<path d="M23 32 L28 34 M41 32 L36 34" stroke="#fff4b8" stroke-width="2.6" stroke-linecap="round"/>`
                + `<polygon points="28,42 36,42 32,47" fill="${rim}"/>`;
        }
        return wrapSvg(art, "custom-beast-svg", bg, rim, glow);
    }

    function getBeastIconSvg(name) {
        const key = String(name || "beast").toLowerCase().trim();
        if (BEAST_CACHE.has(key)) return BEAST_CACHE.get(key);
        const builder = BEAST_BUILDERS[key];
        const svg = builder ? builder() : buildProceduralBeastSvg(name);
        BEAST_CACHE.set(key, svg);
        return svg;
    }

    // Distinct layered SVG cultivator portraits for sect sparring & dialogue rosters
    const SECT_PALETTES = {
        "lotus-pavilion": { bg: "#291620", rim: "#e89cb8", robe: "#c45b84", trim: "#ffe0ec", hair: "#2a1b26", accent: "#f7c873", aura: "#f08ab3", prop: "lotus" },
        "lunar-shadow": { bg: "#17142b", rim: "#a992f0", robe: "#47377d", trim: "#dfd9ff", hair: "#161229", accent: "#9be8ff", aura: "#8866e8", prop: "moon" },
        "emerald-bamboo": { bg: "#132418", rim: "#7bd48f", robe: "#317a4d", trim: "#dcfae3", hair: "#1a261e", accent: "#c7f283", aura: "#4bc972", prop: "bamboo" },
        "iron-gate-sect": { bg: "#1b1d21", rim: "#b6bcc7", robe: "#4d5561", trim: "#e3e8f0", hair: "#212126", accent: "#e8a556", aura: "#9aa5b5", prop: "halberd" },
        "mount-hua-sect": { bg: "#1d211b", rim: "#c4c9ab", robe: "#768572", trim: "#f5f4e6", hair: "#242621", accent: "#f2c66d", aura: "#d9dfc0", prop: "sword" },
        "heavenly-demonic-cult": { bg: "#211226", rim: "#cf6d8e", robe: "#3b1c36", trim: "#f2a596", hair: "#1a0e1f", accent: "#f5c75d", aura: "#a63a72", prop: "orb" },
        "wudang-sect": { bg: "#112424", rim: "#72cfc9", robe: "#2b7375", trim: "#e6faf8", hair: "#232a2c", accent: "#d9f7b5", aura: "#4cc2b8", prop: "taiji" },
        "radiant-sun": { bg: "#2b1d0d", rim: "#f5c65b", robe: "#c9791a", trim: "#fff0bf", hair: "#2e1a0c", accent: "#fff49e", aura: "#ffae36", prop: "sun" },
        // Northern Continent Provinces (unique biome clothing per province)
        "mortal-village": { bg: "#17241a", rim: "#86c48a", robe: "#3f6e4b", trim: "#e7e4ce", hair: "#20241d", accent: "#c7db88", aura: "#5fa86e", prop: "bamboo" },
        "jadewood-forest": { bg: "#0f2219", rim: "#5cc88e", robe: "#245940", trim: "#c5f0d1", hair: "#16211c", accent: "#88e09e", aura: "#3db37a", prop: "bamboo" },
        "frostpeak": { bg: "#11202c", rim: "#89cff0", robe: "#3c6d8e", trim: "#e6f5ff", hair: "#252e38", accent: "#9be0ff", aura: "#5bb4e0", prop: "moon" },
        "emberlands": { bg: "#29130f", rim: "#e87846", robe: "#8f3224", trim: "#ffd9b5", hair: "#241916", accent: "#ff8c42", aura: "#d95b34", prop: "sun" },
        "azure-river-city": { bg: "#0e2226", rim: "#5ec4d4", robe: "#246670", trim: "#d7f6fa", hair: "#182428", accent: "#6dd5e0", aura: "#45aebf", prop: "taiji" },
        "cloudveil-summit": { bg: "#181d29", rim: "#b5c4df", robe: "#56617a", trim: "#f0f2f7", hair: "#242833", accent: "#c4d0ed", aura: "#8fa4cc", prop: "sword" },
        "heavenly-capital": { bg: "#291f0e", rim: "#f0c869", robe: "#9e7322", trim: "#fff4cf", hair: "#261e12", accent: "#ffd66b", aura: "#e0ad43", prop: "sun" },
        // Southern Continent Provinces (unique biome clothing per province)
        "crimson-spires": { bg: "#240e14", rim: "#d95b72", robe: "#6e1d2f", trim: "#f5ccd4", hair: "#1c1216", accent: "#e85d75", aura: "#b8354e", prop: "halberd" },
        "ironcrag": { bg: "#171c22", rim: "#9ba7b8", robe: "#48515c", trim: "#dce2eb", hair: "#1f2329", accent: "#d9a062", aura: "#798699", prop: "halberd" },
        "chasm-bridge": { bg: "#241b12", rim: "#c9a06d", robe: "#6e5638", trim: "#f0e3cc", hair: "#241c15", accent: "#d4ab74", aura: "#a88152", prop: "sword" },
        "sunvale": { bg: "#1c2410", rim: "#c8cf5e", robe: "#58732a", trim: "#f2f5cc", hair: "#212416", accent: "#e0cf5e", aura: "#9bb340", prop: "lotus" },
        "khairia": { bg: "#0f1e2e", rim: "#60a3e8", robe: "#214b78", trim: "#d4e8ff", hair: "#16202b", accent: "#6eb2f0", aura: "#3e82cc", prop: "taiji" },
        "viema": { bg: "#291c0d", rim: "#e3aa56", robe: "#a36c24", trim: "#faebd2", hair: "#261c10", accent: "#f0b85b", aura: "#c98b32", prop: "sun" },
        "sea-rings": { bg: "#0e2424", rim: "#5fd0c4", robe: "#1e6e6b", trim: "#ffe0df", hair: "#162426", accent: "#f09086", aura: "#46a8a2", prop: "lotus" },
    };

    function buildPropSvg(prop, accent, trim) {
        switch (prop) {
            case "lotus":
                return `<path d="M46 46 C44 40 49 36 52 39 C55 36 58 40 55 46Z" fill="${accent}" stroke="#2b121c" stroke-width="1.2"/>`
                    + `<circle cx="51" cy="43" r="1.8" fill="${trim}"/>`;
            case "moon":
                return `<path d="M51 12 A6 6 0 1 0 56 21 A4.5 4.5 0 1 1 51 12Z" fill="${accent}"/>`;
            case "bamboo":
                return `<path d="M51 12 L51 50" stroke="${accent}" stroke-width="2.8" stroke-linecap="round"/>`
                    + `<path d="M51 22 L45 18 M51 34 L57 30 M48 22 L54 22 M48 34 L54 34" stroke="${trim}" stroke-width="1.4" stroke-linecap="round"/>`;
            case "halberd":
                return `<path d="M50 11 L50 51" stroke="#b5c0cc" stroke-width="2.6" stroke-linecap="round"/>`
                    + `<path d="M46 16 L50 10 L54 16 L54 23 L50 19 L46 23Z" fill="${accent}" stroke="#1c1f24" stroke-width="1.2"/>`;
            case "sword":
                return `<path d="M48 48 L56 12" stroke="${trim}" stroke-width="2.6" stroke-linecap="round"/>`
                    + `<path d="M45 41 L54 43" stroke="${accent}" stroke-width="2.6" stroke-linecap="round"/>`;
            case "orb":
                return `<circle cx="51" cy="40" r="6" fill="#21102b" stroke="${accent}" stroke-width="1.7"/>`
                    + `<circle cx="49" cy="38" r="2" fill="#e879f9" opacity="0.8"/>`;
            case "taiji":
                return `<circle cx="51" cy="18" r="6.5" fill="${trim}" stroke="#163333" stroke-width="1.4"/>`
                    + `<path d="M51 11.5 A6.5 6.5 0 0 1 51 24.5 A3.25 3.25 0 0 1 51 18 A3.25 3.25 0 0 0 51 11.5Z" fill="#1e5759"/>`;
            case "sun":
                return `<circle cx="51" cy="17" r="5" fill="${accent}"/>`
                    + `<path d="M51 9 L51 11 M51 23 L51 25 M43 17 L45 17 M57 17 L59 17" stroke="${trim}" stroke-width="1.6" stroke-linecap="round"/>`;
            default:
                return "";
        }
    }

    function getSectMemberIconSvg(sectId, memberName, rankTier = 0) {
        const key = `${sectId}:${memberName}:${rankTier}`;
        if (MEMBER_CACHE.has(key)) return MEMBER_CACHE.get(key);
        const pal = SECT_PALETTES[sectId] || SECT_PALETTES["mount-hua-sect"];
        const h = hashName(key);
        const skinTone = ["#f0d8c2", "#e8c9ad", "#f5e1cf", "#dfc0a4"][h % 4];
        const robeHueShift = rankTier >= 4 ? pal.trim : pal.robe;
        const innerTrim = rankTier >= 4 ? pal.accent : pal.trim;
        const hairColor = rankTier >= 5 ? "#d9dde3" : (rankTier === 4 && (h % 2 === 0) ? "#8d96a1" : pal.hair);

        // Rank halo & crown details intensify cleanly from Junior (0) -> Patriarch (5)
        let halo = "";
        if (rankTier >= 3) {
            halo = `<circle cx="30" cy="24" r="${rankTier >= 5 ? 18 : 15}" fill="none" stroke="${pal.accent}" stroke-width="${rankTier >= 5 ? 2 : 1.3}" stroke-dasharray="${rankTier >= 4 ? 'none' : '4 3'}" opacity="0.72"/>`;
        }
        if (rankTier >= 5) {
            halo += `<path d="M18 14 L23 8 L30 13 L37 8 L42 14" fill="none" stroke="${pal.accent}" stroke-width="2" stroke-linejoin="round"/>`;
        }
        const crown = rankTier >= 4
            ? `<polygon points="22,16 26,9 30,13 34,9 38,16" fill="${pal.accent}" stroke="#1f1710" stroke-width="1.3"/>`
            : rankTier >= 2
                ? `<rect x="23" y="12" width="14" height="4.5" rx="2" fill="${pal.accent}" stroke="#1f1710" stroke-width="1.1"/>`
                : `<circle cx="30" cy="13" r="3.5" fill="${hairColor}" stroke="${pal.accent}" stroke-width="1.1"/>`;

        const beard = (rankTier >= 4 && (h % 3 !== 0))
            ? `<path d="M26 32 L30 41 L34 32" fill="${hairColor}" stroke="#1f1b18" stroke-width="0.9"/>`
            : "";

        const body = halo
            // Shoulders & layered hanfu robe
            + `<path d="M10 56 C12 42 20 36 30 36 C40 36 48 42 50 56Z" fill="${robeHueShift}" stroke="#141114" stroke-width="2" stroke-linejoin="round"/>`
            + `<path d="M20 38 L30 55 L40 38" fill="none" stroke="${innerTrim}" stroke-width="3" stroke-linejoin="round"/>`
            + `<path d="M24 38 L30 48 L36 38" fill="${pal.bg}" opacity="0.4"/>`
            // Back hair
            + `<path d="M19 26 C18 16 42 16 41 26 L43 38 L17 38Z" fill="${hairColor}" stroke="#120f12" stroke-width="1.6"/>`
            // Head
            + `<circle cx="30" cy="25" r="9.5" fill="${skinTone}" stroke="#1c1512" stroke-width="1.8"/>`
            // Bangs & headpiece
            + `<path d="M20.5 23 C22 15 38 15 39.5 23 C36 19 24 19 20.5 23Z" fill="${hairColor}"/>`
            + crown
            // Eyes
            + `<path d="M24.5 25 L28 25.5 M32 25.5 L35.5 25" stroke="#1e1714" stroke-width="1.8" stroke-linecap="round"/>`
            + beard
            // Sect emblem prop
            + buildPropSvg(pal.prop, pal.accent, pal.trim);

        const svg = wrapSvg(body, "custom-member-svg", pal.bg, pal.rim, pal.aura);
        MEMBER_CACHE.set(key, svg);
        return svg;
    }

    const MONK_CACHE = new Map();

    // Palettes and accessories matching assets/images/Main-Quest/monk*.webp combat sprites
    const MONK_MATCH_PALETTES = {
        1:  { robe: "#2f6e64", trim: "#94a3b8", accent: "#5eead4", hair: "#3d3228", pin: "#94a3b8", bg: "#102420", rim: "#5eead4", aura: "#14b8a6", head: "bun" },
        2:  { robe: "#3b4259", trim: "#b58947", accent: "#d4a65a", hair: "#473629", pin: "#8c6b43", bg: "#181d26", rim: "#94a3b8", aura: "#64748b", head: "messy" },
        3:  { robe: "#dce6ed", trim: "#94a3b8", accent: "#7dd3fc", hair: "#e2e8f0", pin: "#38bdf8", bg: "#162426", rim: "#7dd3fc", aura: "#38bdf8", head: "jade-crown", motif: "crane" },
        4:  { robe: "#4c3b7a", trim: "#2f8f91", accent: "#70c9ba", hair: "#4a3b2c", pin: "#5eead4", bg: "#1a172e", rim: "#70c9ba", aura: "#2dd4bf", head: "messy" },
        6:  { robe: "#9c1f28", trim: "#231c20", accent: "#ef4444", hair: "#2a201d", pin: "#ef4444", bg: "#2b1014", rim: "#ef4444", aura: "#dc2626", head: "tie", motif: "spikes" },
        8:  { robe: "#15804d", trim: "#e5c158", accent: "#4ade80", hair: "#2a8a56", pin: "#facc15", bg: "#0b2419", rim: "#4ade80", aura: "#22c55e", head: "tall-crown" },
        9:  { robe: "#181826", trim: "#6366f1", accent: "#a5b4fc", hair: "#dce2eb", pin: "#c7d2fe", bg: "#10101e", rim: "#818cf8", aura: "#6366f1", head: "pin", motif: "stars" },
        10: { robe: "#3a2d28", trim: "#d97706", accent: "#f59e0b", hair: "#b4bcc4", pin: "#d97706", bg: "#1f1712", rim: "#f59e0b", aura: "#ea580c", head: "bun" },
        11: { robe: "#1f2942", trim: "#cfd8e6", accent: "#93c5fd", hair: "#d7dee8", pin: "#e2e8f0", bg: "#101624", rim: "#93c5fd", aura: "#60a5fa", head: "wide-pin" },
        12: { robe: "#8f1930", trim: "#e2b842", accent: "#f59e0b", hair: "#9e2a2b", pin: "#facc15", bg: "#290d14", rim: "#f59e0b", aura: "#e11d48", head: "flame-crown" },
        13: { robe: "#1e5ba8", trim: "#e6effa", accent: "#38bdf8", hair: "#dfe7f0", pin: "#38bdf8", bg: "#0e1d30", rim: "#38bdf8", aura: "#0ea5e9", head: "bun", motif: "bolt" },
        14: { robe: "#71767d", trim: "#5c4332", accent: "#d1d5db", hair: "#cbd2db", pin: "#9ca3af", bg: "#1b1d20", rim: "#9ca3af", aura: "#6b7280", head: "bun", motif: "high-collar" },
        15: { robe: "#b32428", trim: "#1f1d21", accent: "#f87171", hair: "#9c2224", pin: "#fb7185", bg: "#2b0f10", rim: "#f87171", aura: "#ef4444", head: "feather-pin" },
        16: { robe: "#1c1c20", trim: "#dc2626", accent: "#ef4444", hair: "#17161a", pin: "#ef4444", bg: "#1c0b0e", rim: "#ef4444", aura: "#b91c1c", head: "tie", motif: "spikes" },
        17: { robe: "#1f6142", trim: "#8c6239", accent: "#4ade80", hair: "#2f4a31", pin: "#4ade80", bg: "#102116", rim: "#4ade80", aura: "#16a34a", head: "leaf-bun", motif: "beads" },
        18: { robe: "#573282", trim: "#d8b44c", accent: "#c084fc", hair: "#423029", pin: "#facc15", bg: "#1b102b", rim: "#c084fc", aura: "#a855f7", head: "tall-crown", motif: "stars" },
        19: { robe: "#284c5e", trim: "#cbd5e1", accent: "#67e8f9", hair: "#cbd5e1", pin: "#7dd3fc", bg: "#0f1e26", rim: "#67e8f9", aura: "#06b6d4", head: "wide-pin" },
        21: { robe: "#d44d1a", trim: "#f59e0b", accent: "#fb923c", hair: "#d7dde6", pin: "#facc15", bg: "#2b1409", rim: "#fb923c", aura: "#f97316", head: "pin", motif: "sun" },
        22: { robe: "#1c596b", trim: "#5eead4", accent: "#38bdf8", hair: "#24303c", pin: "#5eead4", bg: "#0c2029", rim: "#38bdf8", aura: "#0ea5e9", head: "jade-crown" },
        23: { robe: "#3e3a59", trim: "#c7d2fe", accent: "#a5b4fc", hair: "#e2e8f0", pin: "#facc15", bg: "#161524", rim: "#a5b4fc", aura: "#818cf8", head: "wide-pin" },
        25: { robe: "#eab308", trim: "#78350f", accent: "#fde047", hair: "#f2d675", pin: "#facc15", bg: "#291e07", rim: "#facc15", aura: "#eab308", head: "flame-crown" },
        26: { robe: "#d8e0eb", trim: "#e5b842", accent: "#facc15", hair: "#e2e8f0", pin: "#facc15", bg: "#1c2029", rim: "#facc15", aura: "#eab308", head: "tall-crown" }
    };

    function parseMonkIdx(monkRef) {
        if (typeof monkRef === "number" && Number.isFinite(monkRef)) {
            return monkRef <= 1 ? 1 : Math.round(monkRef);
        }
        const str = String(monkRef || "");
        const m = str.match(/monk(\d*)\.webp/i);
        if (m) return m[1] ? Number(m[1]) : 1;
        const n = Number(str);
        if (Number.isFinite(n) && n > 0) return Math.round(n);
        return 11;
    }

    function getMonkMatchIconSvg(monkRef, label = "") {
        const idx = parseMonkIdx(monkRef);
        const pal = MONK_MATCH_PALETTES[idx] || MONK_MATCH_PALETTES[11];
        const key = `${idx}:${label}`;
        if (MONK_CACHE.has(key)) return MONK_CACHE.get(key);

        const h = hashName(key);
        const skinTone = ["#f0d8c2", "#e8c9ad", "#f3decb"][h % 3];

        let headPiece = `<circle cx="30" cy="13" r="3.8" fill="${pal.hair}" stroke="#120f12" stroke-width="1.2"/>`;
        if (pal.head === "wide-pin" || pal.head === "pin") {
            headPiece = `<circle cx="30" cy="13" r="3.8" fill="${pal.hair}" stroke="#120f12" stroke-width="1.2"/>`
                + `<line x1="21" y1="12.5" x2="39" y2="12.5" stroke="${pal.pin}" stroke-width="2" stroke-linecap="round"/>`
                + `<circle cx="21" cy="12.5" r="1.4" fill="${pal.accent}"/>`;
        } else if (pal.head === "jade-crown" || pal.head === "tall-crown") {
            headPiece = `<polygon points="24,16 26,8.5 30,11 34,8.5 36,16" fill="${pal.pin}" stroke="#161418" stroke-width="1.2"/>`
                + `<circle cx="30" cy="12.5" r="1.5" fill="${pal.accent}"/>`;
        } else if (pal.head === "flame-crown") {
            headPiece = `<polygon points="22,16 25,7.5 30,12 35,7.5 38,16" fill="${pal.pin}" stroke="#241008" stroke-width="1.2"/>`;
        } else if (pal.head === "tie") {
            headPiece = `<circle cx="30" cy="13" r="4" fill="${pal.hair}" stroke="#120f12" stroke-width="1.2"/>`
                + `<path d="M25 14 L35 14 M35 14 L40 10 M35 14 L41 16" stroke="${pal.pin}" stroke-width="1.8" stroke-linecap="round"/>`;
        } else if (pal.head === "feather-pin") {
            headPiece = `<circle cx="30" cy="13" r="3.8" fill="${pal.hair}" stroke="#120f12" stroke-width="1.2"/>`
                + `<path d="M33 13 C39 8 43 9 44 13 C40 13 36 14 33 13Z" fill="${pal.pin}" stroke="#240b0e" stroke-width="1"/>`;
        } else if (pal.head === "leaf-bun") {
            headPiece = `<circle cx="30" cy="13" r="3.8" fill="${pal.hair}" stroke="#120f12" stroke-width="1.2"/>`
                + `<path d="M33 12 C37 8 40 10 38 14Z" fill="${pal.accent}" stroke="#0d2616" stroke-width="1"/>`;
        } else if (pal.head === "messy") {
            headPiece = `<circle cx="30" cy="13" r="4.2" fill="${pal.hair}" stroke="#120f12" stroke-width="1.2"/>`
                + `<path d="M24 14 L20 11 M36 14 L41 10" stroke="${pal.hair}" stroke-width="1.6" stroke-linecap="round"/>`;
        }

        let collarDetail = `<path d="M20 38 L30 55 L40 38" fill="none" stroke="${pal.trim}" stroke-width="3" stroke-linejoin="round"/>`;
        if (pal.motif === "beads") {
            collarDetail += `<circle cx="24" cy="41" r="1.7" fill="#8c6239" stroke="#241509" stroke-width="0.7"/>`
                + `<circle cx="27" cy="44" r="1.7" fill="#8c6239" stroke="#241509" stroke-width="0.7"/>`
                + `<circle cx="30" cy="45.5" r="1.8" fill="#a87644" stroke="#241509" stroke-width="0.7"/>`
                + `<circle cx="33" cy="44" r="1.7" fill="#8c6239" stroke="#241509" stroke-width="0.7"/>`
                + `<circle cx="36" cy="41" r="1.7" fill="#8c6239" stroke="#241509" stroke-width="0.7"/>`;
        } else if (pal.motif === "spikes" || pal.motif === "high-collar") {
            collarDetail = `<path d="M16 37 L22 31 L27 39 M44 37 L38 31 L33 39" fill="${pal.trim}" stroke="#110e12" stroke-width="1.2" stroke-linejoin="round"/>`
                + collarDetail;
        }

        let prop = "";
        if (pal.motif === "bolt") {
            prop = `<polyline points="52,13 48,20 52,20 48,28" fill="none" stroke="${pal.accent}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
        } else if (pal.motif === "stars") {
            prop = `<circle cx="51" cy="17" r="1.6" fill="${pal.accent}"/><circle cx="47" cy="24" r="1.2" fill="#fff"/><circle cx="53" cy="28" r="1.4" fill="${pal.trim}"/>`;
        } else if (pal.motif === "sun") {
            prop = `<circle cx="51" cy="18" r="4.2" fill="${pal.accent}" opacity="0.85"/><path d="M51 11 L51 13 M51 23 L51 25 M45 18 L47 18 M55 18 L57 18" stroke="#fde047" stroke-width="1.4" stroke-linecap="round"/>`;
        } else if (pal.motif === "crane") {
            prop = `<path d="M46 22 Q51 16 56 22 Q51 20 46 22Z" fill="#e2e8f0" stroke="#38bdf8" stroke-width="1"/>`;
        }

        const body = `<path d="M10 56 C12 42 20 36 30 36 C40 36 48 42 50 56Z" fill="${pal.robe}" stroke="#141114" stroke-width="2" stroke-linejoin="round"/>`
            + `<path d="M24 38 L30 48 L36 38" fill="${pal.bg}" opacity="0.45"/>`
            + collarDetail
            + `<path d="M19 26 C18 16 42 16 41 26 L43 38 L17 38Z" fill="${pal.hair}" stroke="#120f12" stroke-width="1.6"/>`
            + `<circle cx="30" cy="25" r="9.5" fill="${skinTone}" stroke="#1c1512" stroke-width="1.8"/>`
            + `<path d="M20.5 23 C22 15 38 15 39.5 23 C36 19 24 19 20.5 23Z" fill="${pal.hair}"/>`
            + headPiece
            + `<path d="M24.5 24.8 L28 25.6 M32 25.6 L35.5 24.8" stroke="#1e1714" stroke-width="1.85" stroke-linecap="round"/>`
            + prop;

        const svg = wrapSvg(body, "custom-member-svg", pal.bg, pal.rim, pal.aura);
        MONK_CACHE.set(key, svg);
        return svg;
    }

    window.getBeastIconSvg = getBeastIconSvg;
    window.getSectMemberIconSvg = getSectMemberIconSvg;
    window.getMonkMatchIconSvg = getMonkMatchIconSvg;
})();
