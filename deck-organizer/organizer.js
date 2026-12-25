// Keep this page and its shared catalog modules on the same release.
import { CardSlot } from "./cardslot.js?v=card-catalog-1";

import {
    CARDS,
    DEFAULT_DECK,
    formatCard,
    formatDeckString,
    formatCopyDeckUrl,
    normalizeDeckString
} from "./card.js?v=card-catalog-1";

// ====== EASY SETTINGS ======
const THEME_STORAGE_KEY = "deck-organizer-theme";
const RESULTS_PER_PAGE = 10;
const MAX_STORED_RESULTS = 200;

function getStoredTheme() {
    try {
        return localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
        return null;
    }
}

function storeTheme(theme) {
    try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
        // The theme still works when storage is unavailable.
    }
}

function applyTheme(theme) {
    const isDark = theme === "dark";
    const toggle = document.getElementById("theme-toggle");
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
    toggle.setAttribute("aria-pressed", String(isDark));
    toggle.setAttribute("aria-label", isDark ? "Enable light mode" : "Enable dark mode");
    toggle.title = isDark ? "Enable light mode" : "Enable dark mode";
    toggle.querySelector(".theme-icon-moon").toggleAttribute("hidden", isDark);
    toggle.querySelector(".theme-icon-sun").toggleAttribute("hidden", !isDark);
}

const initialTheme = getStoredTheme() ||
    (window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light");
applyTheme(initialTheme);

document.getElementById("theme-toggle").addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    storeTheme(nextTheme);
});

// Each group is [diagonal neighbor, first adjacent neighbor, second adjacent neighbor].
const CHECK_MAP = new Map([
    [0, [[5, 1, 4]]],
    [1, [[4, 0, 5], [6, 2, 5]]],
    [2, [[5, 1, 6], [7, 3, 6]]],
    [3, [[6, 2, 7]]]
]);

// Default zero-based placement: UI slots 1/3 for Evo and 2/3 for Hero.
const EVO_SLOTS = new Set([0, 2]);
const EVOLVED_CHAMPION_EVO_SLOTS = new Set([1, 2]);
const HERO_SLOTS = new Set([1, 2]);
const SLOT_RENDER_ORDER = [2, 0, 1, 3, 4, 5, 6, 7];

// ====== BUILD THE 8 SLOTS ======
const grid = document.getElementById("grid");

const slots = [];
for (let i = 0; i < 8; i++) {
    slots.push(new CardSlot(i, grid, { onChange: handleSlotChange }));
}

function usesEvolvedChampionLayout() {
    const thirdSlot = slots[2];
    const card = CARDS[thirdSlot.select.value];
    return Boolean(
        card?.rarity === "champion" &&
        card.evo &&
        thirdSlot.getFeatures(card).evoActive
    );
}

function updateSlotRoles() {
    const evolvedChampionLayout = usesEvolvedChampionLayout();
    slots[0].setRole(evolvedChampionLayout ? "normal" : "evo");
    slots[1].setRole(evolvedChampionLayout ? "wild" : "hero");
}

function handleSlotChange() {
    updateSlotRoles();
    updateAverage();
}

function replaceDeckUrl() {
    const url = new URL(window.location.href);
    url.searchParams.set("deck", formatDeckString(getDeckFromInputs()));
    if (url.href !== window.location.href) {
        window.history.replaceState(window.history.state, "", url);
    }
}

function applyFeatureChoice(slot, feature) {
    if (!feature) return;

    const mode = slot.special.dataset.mode;
    let featureValue = null;

    if (feature === "evo") {
        featureValue = mode === "evo" ? "yes" : mode === "evo/hero" ? "evo" : null;
    } else if (feature === "hero") {
        featureValue = mode === "hero" ? "yes" : mode === "evo/hero" ? "hero" : null;
    }

    const featureOption = featureValue
        ? slot.special.querySelector(`input[value="${featureValue}"]`)
        : null;

    if (featureOption) {
        featureOption.checked = true;
        featureOption.dispatchEvent(new Event("change", { bubbles: true }));
    }
}

function loadDeckFromUrl() {
    const urlParameters = new URLSearchParams(window.location.search);
    const requestedDeck = urlParameters.get("deck");
    const deckParameter = requestedDeck ??
        (window.location.search === "" ? DEFAULT_DECK : null);
    if (deckParameter === null) return;

    const parsedTokens = normalizeDeckString(deckParameter);

    // Slot 3 controls the capabilities of slots 1 and 2, so render it first.
    SLOT_RENDER_ORDER.forEach(index => {
        const parsed = parsedTokens[index];
        const slot = slots[index];
        slot.level.value = 11;
        if (!parsed) {
            slot.select.value = "";
            slot.syncFromSelection();
            return;
        }

        const { card, feature } = parsed;
        const select = slot.select;
        const cardIndex = CARDS.findIndex(candidate => candidate.name === card.name);
        const optionExists = [...select.options]
            .some(option => option.value === String(cardIndex));
        if (!optionExists) return;

        select.value = String(cardIndex);
        select.dispatchEvent(new Event("change"));
        applyFeatureChoice(slot, feature);
    });

    // Correct explicit URL input once. The default deck and later editor
    // changes leave the address bar alone until Refresh is clicked.
    if (requestedDeck !== null) replaceDeckUrl();
}

loadDeckFromUrl();

function updateAverage() {
    const selectedCards = slots
        .map(slot => CARDS[slot.select.value])
        .filter(Boolean);
    const average = document.getElementById("avg");

    if (!selectedCards.length) {
        average.textContent = "–";
        return;
    }

    const regularCards = selectedCards.filter(c => !c.mirror);
    const mirrors = selectedCards.length - regularCards.length;

    // Mirror costs the average of the other cards plus one elixir.
    if (mirrors && !regularCards.length) {
        average.textContent = "–";
        return;
    }

    const regularTotal = regularCards.reduce((total, c) => total + c.elixir, 0);
    const mirrorCost = mirrors ? (regularTotal / regularCards.length) + 1 : 0;
    const deckTotal = regularTotal + (mirrors * mirrorCost);
    average.textContent = (deckTotal / selectedCards.length).toFixed(1);
}

function getDeckFromInputs() {
    return slots.map(slot => slot.getDeckCard());
}

function getEnabledChecks() {
    return Object.fromEntries(
        [...document.querySelectorAll("[data-check]")]
            .map(input => [input.dataset.check, input.checked])
    );
}

function hasDiagonalConflict(a, b, c, d, getValue) {
    const value = getValue(a);
    return value === getValue(b) && value !== getValue(c) && value !== getValue(d);
}

function hasComparisonDiagonalConflict(a, b, c, d, matchesFirst, matchesSecond) {
    const diagonalIsMixed =
        (matchesFirst(a) && matchesSecond(b)) ||
        (matchesSecond(a) && matchesFirst(b));

    return diagonalIsMixed &&
        !matchesFirst(c) && !matchesSecond(c) &&
        !matchesFirst(d) && !matchesSecond(d);
}

function checkDeck(deck, checks, violations = null) {
    if (deck.length !== 8) {
        throw new Error("Deck must have exactly 8 cards");
    }

    // The search still exits on its first failure. Only the current-deck
    // debug pass supplies an array and collects every failed rule.
    function report(check, message, indices) {
        violations.push({
            check,
            message,
            slots: indices.map(index => index + 1),
            cards: indices.map(index => formatCard(deck[index]))
        });
    }

    // Champion options only exist in displayed slots 2 and 3.
    for (let index = 0; index < deck.length; index++) {
        if (deck[index].rarity === "champion" && index !== 1 && index !== 2) {
            if (!violations) return false;
            report("Placement", "Champions must occupy slot 2 or 3.", [index]);
        }
    }

    const attributeChecks = [
        ["elixir", card => card.elixir],
        ["rarity", card => card.rarity],
        ["type", card => card.type],
        ["starLevel", card => card.starlevel],
        ["currStarLevel", card => card.currStarLevel],
        ["level", card => card.level]
    ];

    const comparisonChecks = [
        [
            "compareEvoEpic",
            card => card.evoActive,
            card => card.rarity === "epic"
        ],
        [
            "compareHeroRare",
            card => card.heroActive,
            card => card.rarity === "rare"
        ],
        [
            "compareChampionRare",
            card => card.rarity === "champion",
            card => card.rarity === "rare"
        ],
        [
            "compareChampionLegendary",
            card => card.rarity === "champion",
            card => card.rarity === "legendary"
        ],
    ];

    // Availability is based on what each card supports, not what the user
    // activated. The combined check catches a diagonal pair with neither
    // capability when its two adjacent cards split Evo and Hero support.
    const evoHeroAvailabilityChecks = [
        card => card.evo,
        card => card.hero,
        card => card.evo || card.hero
    ];

    for (let i = 0; i < 4; i++) {
        for (const [diagonal, adjacentA, adjacentB] of CHECK_MAP.get(i)) {
            for (const [checkName, getValue] of attributeChecks) {
                if (checks[checkName] && hasDiagonalConflict(
                    deck[i], deck[diagonal], deck[adjacentA], deck[adjacentB], getValue
                )) {
                    if (!violations) return false;
                    report(checkName,
                        `Diagonal slots ${i + 1} and ${diagonal + 1} share ${checkName}=${getValue(deck[i])}; neither adjacent slot ${adjacentA + 1} nor ${adjacentB + 1} matches.`,
                        [i, diagonal, adjacentA, adjacentB]);
                }
            }

            for (const [checkName, matchesFirst, matchesSecond] of comparisonChecks) {
                if (checks[checkName] && hasComparisonDiagonalConflict(
                    deck[i], deck[diagonal], deck[adjacentA], deck[adjacentB],
                    matchesFirst, matchesSecond
                )) {
                    if (!violations) return false;
                    report(checkName,
                        `Diagonal slots ${i + 1} and ${diagonal + 1} form the compared pair; neither adjacent slot ${adjacentA + 1} nor ${adjacentB + 1} belongs to either group.`,
                        [i, diagonal, adjacentA, adjacentB]);
                }
            }

            if (checks.evoHeroAvailability) {
                for (const [availabilityIndex, getAvailability] of evoHeroAvailabilityChecks.entries()) {
                    if (hasDiagonalConflict(
                        deck[i], deck[diagonal], deck[adjacentA], deck[adjacentB],
                        getAvailability
                    )) {
                        if (!violations) return false;
                        const availability = ["evolution", "hero", "evolution-or-hero"][availabilityIndex];
                        report("evoHeroAvailability",
                            `Diagonal slots ${i + 1} and ${diagonal + 1} share ${availability} availability=${Boolean(getAvailability(deck[i]))}; adjacent slots ${adjacentA + 1} and ${adjacentB + 1} differ.`,
                            [i, diagonal, adjacentA, adjacentB]);
                    }
                }
            }
        }
    }

    // An evolved champion in slot 3 moves the other Evo-capable position
    // from slot 1 to slot 2, making slot 2 wild and slot 1 normal.
    const evolvedChampionLayout =
        deck[2].rarity === "champion" && deck[2].evo && deck[2].evoActive;
    const allowedEvoSlots = evolvedChampionLayout
        ? EVOLVED_CHAMPION_EVO_SLOTS
        : EVO_SLOTS;

    // Active Evos and Heroes always enforce their placement rules. If the
    // user selected none, these checks do not restrict the ordering.
    for (let i = 0; i < deck.length; i++) {
        if (deck[i].evoActive && !allowedEvoSlots.has(i)) {
            if (!violations) return false;
            report("Placement", `Active evolutions must occupy slots ${evolvedChampionLayout ? "2 or 3" : "1 or 3"}.`, [i]);
        }
        if (deck[i].heroActive && !HERO_SLOTS.has(i)) {
            if (!violations) return false;
            report("Placement", "Active heroes must occupy slot 2 or 3.", [i]);
        }
    }

    if (checks.femaleCaptain &&
        deck.filter(card => card.singlegirl === true).length > 0 &&
        !deck[0].singlegirl &&
        !deck[3].singlegirl &&
        !deck[4].singlegirl &&
        !deck[7].singlegirl) {
        if (!violations) return false;
        report("femaleCaptain", "At least one eligible female captain must occupy a corner (slot 1, 4, 5, or 8).",
            deck.flatMap((card, index) => card.singlegirl ? [index] : []));
    }

    return !violations || violations.length === 0;
}

function getDeckViolations(deck, checks) {
    const violations = [];
    const missing = deck.flatMap((card, index) => card ? [] : [index + 1]);
    if (missing.length) {
        violations.push({ check: "Deck input", message: "Select all 8 cards before evaluating arrangement checks.", slots: missing, cards: [] });
    }

    const cardSlots = new Map();
    deck.forEach((card, index) => {
        if (!card) return;
        if (!cardSlots.has(card.name)) cardSlots.set(card.name, []);
        cardSlots.get(card.name).push(index + 1);
    });
    for (const [name, slots] of cardSlots) {
        if (slots.length > 1) violations.push({ check: "Deck input", message: `Duplicate card: ${name}.`, slots, cards: [name] });
    }

    if (!missing.length) checkDeck(deck, checks, violations);
    // getEnabledChecks preserves the checkbox order in the page. Mandatory
    // input/placement failures appear first; selected checks follow that order.
    const order = Object.keys(checks);
    return violations.sort((a, b) => order.indexOf(a.check) - order.indexOf(b.check));
}

function findValidDecks(cards, checks) {
    const matches = [];
    const ordering = [];
    const used = Array(cards.length).fill(false);
    let validCount = 0;

    const visit = () => {
        if (ordering.length === cards.length) {
            if (checkDeck(ordering, checks)) {
                validCount++;
                if (matches.length < MAX_STORED_RESULTS) matches.push([...ordering]);
            }
            return;
        }

        for (let i = 0; i < cards.length; i++) {
            if (used[i]) continue;
            used[i] = true;
            ordering.push(cards[i]);
            visit();
            ordering.pop();
            used[i] = false;
        }
    };

    visit();
    return { matches, validCount };
}

function applyDeckOrdering(deck) {
    // Slot 3 establishes whether slot 2 is wild before either dependent
    // slot is rendered.
    SLOT_RENDER_ORDER.forEach(index => {
        const card = deck[index];
        const slot = slots[index];
        const select = slot.select;
        const cardIndex = CARDS.findIndex(candidate => candidate.name === card.name);

        select.value = String(cardIndex);
        select.dispatchEvent(new Event("change"));

        const level = slot.level;
        level.value = card.level;
        level.dispatchEvent(new Event("change"));

        const starOption = slot.starOptions.querySelector(
            `input[value="${card.currStarLevel}"]`
        );
        if (starOption) {
            starOption.checked = true;
            starOption.dispatchEvent(new Event("change", { bubbles: true }));
        }

        applyFeatureChoice(
            slot,
            card.evoActive ? "evo" : card.heroActive ? "hero" : null
        );
    });

    updateAverage();
    grid.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderMatches(matches, validCount, requestedPage = 0) {
    const results = document.getElementById("results");

    if (!validCount) {
        results.textContent = "No valid arrangements found with the selected checks.";
        return;
    }

    results.replaceChildren();

    const pageCount = Math.ceil(matches.length / RESULTS_PER_PAGE);
    const page = Math.max(0, Math.min(requestedPage, pageCount - 1));
    const start = page * RESULTS_PER_PAGE;
    const end = Math.min(start + RESULTS_PER_PAGE, matches.length);

    const heading = document.createElement("div");
    heading.className = "results-heading";
    heading.textContent = validCount > MAX_STORED_RESULTS
        ? `Showing ${start + 1}-${end} of the first ${MAX_STORED_RESULTS} valid arrangements (${validCount.toLocaleString()} total).`
        : `Showing ${start + 1}-${end} of ${validCount.toLocaleString()} valid arrangements.`;
    results.appendChild(heading);

    const list = document.createElement("ol");
    list.className = "result-list";

    matches.slice(start, end).forEach((deck, pageIndex) => {
        const index = start + pageIndex;
        const item = document.createElement("li");
        item.className = "result-item";

        const order = document.createElement("div");
        order.className = "result-order";
        order.textContent = [
            `${index + 1}.`,
            `Top:    ${deck.slice(0, 4).map(formatCard).join(" | ")}`,
            `Bottom: ${deck.slice(4).map(formatCard).join(" | ")}`
        ].join("\n");

        const view = document.createElement("button");
        view.type = "button";
        view.className = "view-result";
        view.textContent = "View";
        view.setAttribute("aria-label", `View arrangement ${index + 1}`);
        view.addEventListener("click", () => applyDeckOrdering(deck));

        item.append(order, view);
        list.appendChild(item);
    });

    results.appendChild(list);

    if (pageCount > 1) {
        const pagination = document.createElement("div");
        pagination.className = "results-pagination";

        const previous = document.createElement("button");
        previous.type = "button";
        previous.textContent = "Previous";
        previous.disabled = page === 0;
        previous.addEventListener("click", () => renderMatches(matches, validCount, page - 1));

        const position = document.createElement("span");
        position.textContent = `Page ${page + 1} of ${pageCount}`;

        const next = document.createElement("button");
        next.type = "button";
        next.textContent = "Next";
        next.disabled = page === pageCount - 1;
        next.addEventListener("click", () => renderMatches(matches, validCount, page + 1));

        pagination.append(previous, position, next);
        results.appendChild(pagination);
    }
}

document.getElementById("refresh-deck").addEventListener("click", () => {
    const url = new URL(window.location.href);
    url.searchParams.set("deck", formatDeckString(getDeckFromInputs()));
    // Reload even when only levels/stars changed: they are not stored in
    // the deck string, and must return to their defaults.
    if (url.href === window.location.href) {
        window.location.reload();
    } else {
        window.location.assign(url.href);
    }
});

document.getElementById("copy-deck").addEventListener("click", event => {
    const button = event.currentTarget;
    const deck = getDeckFromInputs();
    button.disabled = true;
    try {
        window.location.assign(formatCopyDeckUrl(deck));
    } catch (error) {
        document.getElementById("results").textContent = `Unable to copy deck: ${error.message}`;
    } finally {
        button.disabled = false;
    }
});

document.getElementById("royaleapi-deck").addEventListener("click", () => {
    const deckString = formatDeckString(getDeckFromInputs());
    window.location.assign(`https://royaleapi.com/decks/stats/${deckString}`);
});

document.getElementById("organize").addEventListener("click", () => {
    const deck = getDeckFromInputs();
    const checks = getEnabledChecks();
    console.log("Organize input:", { deck, checks });
    const checkLabels = Object.fromEntries(
        [...document.querySelectorAll("[data-check]")]
            .map(input => [input.dataset.check, input.closest("label").textContent.trim()])
    );
    console.log("Organize violations:", getDeckViolations(deck, checks)
        .map(violation => ({ ...violation, check: checkLabels[violation.check] || violation.check })));
    const results = document.getElementById("results");

    if (deck.some(card => !card)) {
        results.textContent = "Select a card in all 8 slots before organizing the deck.";
        return;
    }

    const seenCards = new Set();
    const duplicateCards = new Set();
    for (const card of deck) {
        if (seenCards.has(card.name)) duplicateCards.add(card.name);
        seenCards.add(card.name);
    }

    if (duplicateCards.size) {
        results.textContent = `Remove duplicate cards before organizing: ${[...duplicateCards].join(", ")}.`;
        return;
    }

    const { matches, validCount } = findValidDecks(deck, checks);
    renderMatches(matches, validCount);
});