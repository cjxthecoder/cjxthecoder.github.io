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

const card = (name, elixir, rarity, type, starlevel, extras = {}) =>
    ({ name, elixir, rarity, type, starlevel, evo: false, hero: false, ...extras });

export const CARDS = [
    // ---- Troops ----
    card("Archer Queen", 5, "champion", "troop", 0, { evo: true, hero: true }), card("Archers", 3, "common", "troop", 2, { evo: true, singlegirl: true }), card("Baby Dragon", 4, "epic", "troop", 2, { evo: true }),
    card("Balloon", 5, "epic", "troop", 3, { hero: true }), card("Bandit", 3, "legendary", "troop", 1, { singlegirl: true }), card("Barbarians", 5, "common", "troop", 2, { evo: true }), card("Barbarian King", 7, "champion", "troop", 0, { hero: true }),
    card("Bats", 2, "common", "troop", 2, { evo: true }), card("Battle Healer", 4, "rare", "troop", 1, { singlegirl: true }), card("Battle Ram", 4, "rare", "troop", 2, { evo: true }),
    card("Berserker", 2, "common", "troop", 1, { hero: true, singlegirl: true }), card("Bomber", 2, "common", "troop", 2, { evo: true }),
    card("Boss Bandit", 6, "champion", "troop", 0, { hero: true, singlegirl: true }), card("Bowler", 5, "epic", "troop", 2, { hero: true }), card("Cannon Cart", 5, "epic", "troop", 3),
    card("Dark Prince", 4, "epic", "troop", 1, { hero: true }), card("Dart Goblin", 3, "rare", "troop", 2, { evo: true }), card("Electro Dragon", 5, "epic", "troop", 1, { evo: true }),
    card("Electro Giant", 7, "epic", "troop", 1, { evo: true }), card("Electro Spirit", 1, "common", "troop", 1), card("Electro Wizard", 4, "legendary", "troop", 1, { hero: true }),
    card("Elite Barbarians", 6, "common", "troop", 2, { evo: true }), card("Elixir Golem", 3, "rare", "troop", 1), card("Executioner", 5, "epic", "troop", 2, { evo: true }),
    card("Fire Spirit", 1, "common", "troop", 1), card("Firecracker", 3, "common", "troop", 1, { evo: true, singlegirl: true }), card("Fisherman", 3, "legendary", "troop", 1),
    card("Flying Machine", 4, "rare", "troop", 1), card("Furnace", 4, "rare", "troop", 1, { evo: true }), card("Giant", 5, "rare", "troop", 2, { evo: true, hero: true }), card("Giant Skeleton", 6, "epic", "troop", 3),
    card("Goblin Demolisher", 4, "rare", "troop", 1), card("Goblin Gang", 3, "common", "troop", 3), card("Goblin Giant", 6, "epic", "troop", 3, { evo: true }),
    card("Goblin Machine", 5, "legendary", "troop", 1), card("Goblins", 2, "common", "troop", 3, { hero: true }), card("Goblinstein", 5, "champion", "troop", 0, { hero: true }),
    card("Golden Knight", 4, "champion", "troop", 0, { hero: true }), card("Golem", 8, "epic", "troop", 2), card("Guards", 3, "epic", "troop", 2), card("Heal Spirit", 1, "rare", "troop", 1),
    card("Hog Rider", 4, "rare", "troop", 3), card("Hunter", 4, "epic", "troop", 3, { evo: true }), card("Ice Golem", 2, "rare", "troop", 1, { hero: true }),
    card("Ice Spirit", 1, "common", "troop", 1, { evo: true }), card("Ice Wizard", 3, "legendary", "troop", 1, { hero: true }), card("Inferno Dragon", 4, "legendary", "troop", 3, { evo: true }),
    card("Knight", 3, "common", "troop", 3, { evo: true, hero: true }), card("Lava Hound", 7, "legendary", "troop", 2), card("Little Prince", 3, "champion", "troop", 0, { hero: true }),
    card("Lumberjack", 4, "legendary", "troop", 1, { evo: true }), card("Magic Archer", 4, "legendary", "troop", 3, { hero: true }), card("Mega Knight", 7, "legendary", "troop", 2, { evo: true }),
    card("Mega Minion", 3, "rare", "troop", 2, { hero: true }), card("Mighty Miner", 4, "champion", "troop", 0, { hero: true }), card("Mini P.E.K.K.A", 4, "rare", "troop", 2, { hero: true }),
    card("Miner", 3, "legendary", "troop", 2), card("Minion Giant", 4, "rare", "troop", 1), card("Minion Horde", 5, "common", "troop", 3, { evo: true }), card("Minions", 3, "common", "troop", 3),
    card("Monk", 5, "champion", "troop", 0, { hero: true }), card("Mother Witch", 4, "legendary", "troop", 3), card("Musketeer", 4, "rare", "troop", 2, { evo: true, hero: true, singlegirl: true }),
    card("Night Witch", 4, "legendary", "troop", 2, { singlegirl: true }), card("P.E.K.K.A", 7, "epic", "troop", 2, { evo: true }), card("Phoenix", 4, "legendary", "troop", 1),
    card("Prince", 5, "epic", "troop", 1), card("Princess", 3, "legendary", "troop", 1, { evo: true, singlegirl: true }), card("Ram Rider", 5, "legendary", "troop", 1, { singlegirl: true }),
    card("Rascals", 5, "common", "troop", 2), card("Ronin", 5, "legendary", "troop", 1), card("Royal Ghost", 3, "legendary", "troop", 1, { evo: true }),
    card("Royal Giant", 6, "common", "troop", 2, { evo: true }), card("Royal Hogs", 5, "rare", "troop", 2, { evo: true }), card("Royal Recruits", 7, "common", "troop", 2, { evo: true }),
    card("Rune Giant", 4, "epic", "troop", 1, { singlegirl: true }), card("Skeleton Army", 3, "epic", "troop", 3, { evo: true }), card("Skeleton Barrel", 3, "common", "troop", 3, { evo: true }),
    card("Skeleton Dragons", 4, "common", "troop", 1), card("Skeleton King", 4, "champion", "troop", 0, { hero: true }), card("Skeletons", 1, "common", "troop", 3, { evo: true }), card("Sparky", 6, "legendary", "troop", 1),
    card("Spear Goblins", 2, "common", "troop", 3), card("Spirit Empress", 6, "legendary", "troop", 0, { singlegirl: true }), card("Suspicious Bush", 2, "rare", "troop", 1),
    card("Three Musketeers", 9, "rare", "troop", 2), card("Valkyrie", 4, "rare", "troop", 2, { evo: true, hero: true, singlegirl: true }), card("Wall Breakers", 2, "epic", "troop", 3, { evo: true }),
    card("Witch", 5, "epic", "troop", 2, { evo: true, singlegirl: true }), card("Wizard", 5, "rare", "troop", 2, { evo: true, hero: true }), card("Zappies", 4, "rare", "troop", 2),

    // ---- Spells ----
    card("Arrows", 3, "common", "spell", 3), card("Barbarian Barrel", 2, "epic", "spell", 2, { hero: true }), card("Clone", 3, "epic", "spell", 1),
    card("Earthquake", 3, "rare", "spell", 3), card("Fireball", 4, "rare", "spell", 2), card("Freeze", 4, "epic", "spell", 1),
    card("Giant Snowball", 2, "common", "spell", 1, { evo: true }), card("Goblin Barrel", 3, "epic", "spell", 3, { evo: true }), card("Goblin Curse", 2, "epic", "spell", 1),
    card("Graveyard", 5, "legendary", "spell", 3), card("Lightning", 6, "epic", "spell", 1),
    card("Mirror", 0, "epic", "spell", 3, { mirror: true, evo: true }), card("Poison", 4, "epic", "spell", 1), card("Rage", 2, "epic", "spell", 1),
    card("Rocket", 6, "rare", "spell", 3), card("Royal Delivery", 3, "common", "spell", 1), card("The Log", 2, "legendary", "spell", 1),
    card("Tornado", 3, "epic", "spell", 1), card("Void", 3, "epic", "spell", 1), card("Vines", 3, "epic", "spell", 1), card("Zap", 2, "common", "spell", 1, { evo: true }),

    // ---- Buildings ----
    card("Barbarian Hut", 6, "rare", "building", 2), card("Bomb Tower", 4, "rare", "building", 1), card("Cannon", 3, "common", "building", 3, { evo: true }),
    card("Elixir Collector", 6, "rare", "building", 2), card("Goblin Cage", 4, "rare", "building", 3, { evo: true }),
    card("Goblin Drill", 4, "epic", "building", 1, { evo: true }), card("Goblin Hut", 4, "rare", "building", 3), card("Inferno Tower", 5, "rare", "building", 2),
    card("Mortar", 4, "common", "building", 2, { evo: true }), card("Tesla", 4, "common", "building", 2, { evo: true }), card("Tombstone", 3, "rare", "building", 2, { hero: true }),
    card("X-Bow", 6, "epic", "building", 3),
].sort((a, b) => a.name.localeCompare(b.name));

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

export function formatCopyDeckUrl(deck, cardIds) {
    const ids = Array.from({ length: 8 }, (_, index) => {
        const card = deck[index];
        if (!card) return 0;
        // The ID catalog omits periods in P.E.K.K.A and Mini P.E.K.K.A.
        const key = slugCardName(card.name.replace(/\./g, ""));
        const id = cardIds.get(key);
        if (!Number.isInteger(id) || id <= 0) {
            throw new Error(`Missing card ID for ${card.name}.`);
        }
        return id;
    });
    return `https://link.clashroyale.com/en/?clashroyale://copyDeck?deck=${ids.join(";")}&l=Royals&tt=159000000`;
}
