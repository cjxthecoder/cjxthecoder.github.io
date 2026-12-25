import cardCatalog from "./cards.json?v=card-catalog-1" with { type: "json" };

export const DEFAULT_DECK = [
    "princess-ev1", "goblins-hero", "archer-queen", "bomb-tower",
    "rocket", "rage", "goblin-barrel", "the-log"
].join(",");

export const RARITY_COLORS = {
    common: "#a4cbfa", rare: "#f7ce76", epic: "#f19ef9",
    legendary: "#99ff66", champion: "#fed700"
};

export const RARITY_MIN_LEVELS = {
    common: 1, rare: 3, epic: 6, legendary: 9, champion: 11
};

// ID-only event cards remain in the catalog but are not selectable.
export const CARDS = cardCatalog.filter(card => card.name)
    .sort((a, b) => a.name.localeCompare(b.name));

const CARD_IDS = new Map(cardCatalog.map(card => [card.key, card.id]));

export const slugCardName = name =>
    name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function parseDeckUrlToken(token) {
    let cardSlug = token.trim().toLowerCase();
    let feature = null;

    if (cardSlug.endsWith("-ev1")) {
        feature = "evo";
        cardSlug = cardSlug.slice(0, -4);
    } else if (cardSlug.endsWith("-hero")) {
        feature = "hero";
        cardSlug = cardSlug.slice(0, -5);
    }

    const card = CARDS.find(candidate => slugCardName(candidate.name) === cardSlug);
    if (!card || (feature === "hero" && card.rarity === "champion")) return null;
    if (feature && !card[feature]) return null;
    return { card, feature };
}

export function normalizeDeckString(deckString) {
    const tokens = deckString.split(",").slice(0, 8);
    const entries = Array.from({ length: 8 }, (_, index) =>
        parseDeckUrlToken(tokens[index] || ""));
    const result = Array(8).fill(null);
    const moved = new Set();
    const isSpecial = entry => entry &&
        (entry.feature !== null || entry.card.rarity === "champion");

    function moveFirst(slot, matches) {
        const index = entries.findIndex((entry, index) =>
            !moved.has(index) && entry && matches(entry));
        if (index === -1) return false;
        result[slot] = entries[index];
        moved.add(index);
        return true;
    }

    // An evolved champion establishes the layout before other specials move.
    const evolvedChampion = moveFirst(2, entry =>
        entry.card.rarity === "champion" && entry.feature === "evo");
    if (evolvedChampion) {
        moveFirst(1, isSpecial);
    } else {
        moveFirst(0, entry => entry.feature === "evo");
        moveFirst(1, entry => entry.feature === "hero" || entry.card.rarity === "champion");
        moveFirst(2, isSpecial);
    }

    // Keep the remaining input positions in order, including invalid tokens
    // and excess specials as blanks rather than silently using their base forms.
    const remaining = entries.filter((_, index) => !moved.has(index));
    let next = 0;
    for (let index = 0; index < result.length; index++) {
        if (result[index]) continue;
        const entry = remaining[next++];
        result[index] = isSpecial(entry) ? null : entry;
    }
    return result;
}

export function getCardImagePath(card, { evoActive, heroActive }) {
    const suffix = evoActive
        ? "-ev1"
        : heroActive && card.rarity !== "champion" ? "-hero" : "";
    const filename = suffix
        ? `${slugCardName(card.name)}${suffix}.png`
        : (card.image || `${slugCardName(card.name)}.png`);
    return `images/${filename}`;
}

export function formatCard(card) {
    const feature = card.evoActive ? " [Evo]" : card.heroActive ? " [Hero]" : "";
    return card.name + feature;
}

export function formatDeckString(deck) {
    return deck.map(card => {
        if (!card) return "";
        const suffix = card.evoActive
            ? "-ev1"
            : card.heroActive && card.rarity !== "champion" ? "-hero" : "";
        return slugCardName(card.name) + suffix;
    }).join(",");
}

export function formatCopyDeckUrl(deck, cardIds = CARD_IDS) {
    const ids = Array.from({ length: 8 }, (_, index) => {
        const card = deck[index];
        if (!card) return 0;
        // Keep name-only callers compatible; catalog cards already have a key.
        const key = card.key ?? slugCardName(card.name.replace(/\./g, ""));
        const id = cardIds.get(key);
        if (!Number.isInteger(id) || id <= 0) {
            throw new Error(`Missing card ID for ${card.name}.`);
        }
        return id;
    });
    return `https://link.clashroyale.com/en/?clashroyale://copyDeck?deck=${ids.join(";")}&l=Royals&tt=159000000`;
}
