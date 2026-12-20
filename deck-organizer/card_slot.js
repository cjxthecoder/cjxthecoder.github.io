import {
  CARDS,
  RARITY_COLORS,
  RARITY_MIN_LEVELS,
  getCardImagePath
} from "./card.js";

import { hexToRgba } from "./utils.js";

export class CardSlot {
  constructor(index, container, { onChange = () => { } } = {}) {
    this.index = index;
    this.role = ["evo", "hero", "wild"][index] || "normal";
    this.onChange = onChange;
    this.element = document.createElement("div");
    this.element.className = "slot";
    this.element.innerHTML = this.buildMarkup();
    container.appendChild(this.element);

    this.dialog = this.element.querySelector("dialog");
    this.preview = this.element.querySelector(".card-preview");
    this.previewImg = this.element.querySelector(".preview-img");
    this.previewPlaceholder = this.element.querySelector(".preview-placeholder");
    this.previewElixir = this.element.querySelector(".preview-elixir-count");
    this.previewLevel = this.element.querySelector(".preview-level");
    this.previewStars = this.element.querySelector(".preview-stars");
    this.select = this.dialog.querySelector("select");
    this.stars = this.element.querySelector(".stars");
    this.starOptions = this.element.querySelector(".star-options");
    this.special = this.element.querySelector(".special");
    this.specialLabel = this.element.querySelector(".special-label");
    this.specialOptions = this.element.querySelector(".special-options");
    this.level = this.element.querySelector(".level");
    this.levelLabel = this.element.querySelector(".level-label");

    this.bindEvents();
    this.updatePreview();
  }

  buildMarkup() {
    const allowsChampion = this.index === 1 || this.index === 2;
    const cardOptions = CARDS
      .map((card, index) => ({ card, index }))
      .filter(({ card }) => allowsChampion || card.rarity !== "champion")
      .map(({ card, index }) => `<option value="${index}">${card.name}</option>`)
      .join("");

    return `
        <button type="button" class="card-preview" aria-haspopup="dialog"
          aria-controls="card-editor-${this.index}">
          <span class="card-artwork">
            <span class="preview-placeholder">Slot ${this.index + 1}</span>
            <img class="preview-img" alt="" hidden>
            <span class="preview-elixir">
              <img src="resources/elixir.png" alt="">
              <span class="preview-elixir-count">?</span>
            </span>
            <span class="preview-level">Level 11</span>
          </span>
          <span class="preview-stars"></span>
        </button>
        <dialog class="slot-editor" id="card-editor-${this.index}"
          aria-labelledby="card-editor-title-${this.index}">
          <div class="editor-heading">
            <h2 id="card-editor-title-${this.index}">Slot ${this.index + 1}</h2>
            <button type="button" class="close-editor" aria-label="Close card editor">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true" focusable="false">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
          <div class="row">
            <label for="card-select-${this.index}">Current Card</label>
            <select id="card-select-${this.index}">
              <option value="">— Select card —</option>
              ${cardOptions}
            </select>
          </div>
          <div class="row">
            <label class="level-label" for="card-level-${this.index}">Level (1–16)</label>
            <input id="card-level-${this.index}" type="number" class="level" min="1" max="16" value="11">
          </div>
          <div class="row stars">
            <label>Stars</label>
            <div class="star-options"></div>
          </div>
          <div class="row special">
            <label class="special-label"></label>
            <div class="special-options"></div>
          </div>
        </dialog>`;
  }

  bindEvents() {
    this.preview.addEventListener("click", () => this.dialog.showModal());
    this.dialog.querySelector(".close-editor").addEventListener("click", () => this.dialog.close());
    this.dialog.addEventListener("click", event => {
      if (event.target !== this.dialog) return;
      const bounds = this.dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) {
        this.dialog.close();
      }
    });
    this.select.addEventListener("change", () => this.syncFromSelection());
    this.starOptions.addEventListener("change", () => this.updateStarBorder());
    this.specialOptions.addEventListener("change", () => {
      const card = CARDS[this.select.value];
      if (card) this.updateImage(card);
      this.onChange(this);
    });
    this.level.addEventListener("change", () => this.clampLevel());
    this.level.addEventListener("input", () => this.updatePreview());
  }

  updatePreview() {
    const card = this.getDeckCard();
    this.previewElixir.textContent = card ? (card.mirror ? "+1" : card.elixir) : "?";
    const minLevel = Number(this.level.min) || 1;
    const level = Math.min(16, Math.max(minLevel, parseInt(this.level.value) || minLevel));
    this.previewLevel.textContent = `Level ${level}`;
    this.previewPlaceholder.hidden = Boolean(card);
    this.previewImg.hidden = !card;
    this.preview.setAttribute("aria-label",
      `Edit slot ${this.index + 1}: ${card ? this.previewImg.alt : "Select card"}, Level ${level}`);

    const starCount = card && card.rarity !== "champion"
      ? Math.min(card.currStarLevel, card.starlevel) : 0;
    this.previewStars.replaceChildren();
    for (let i = 0; i < starCount; i++) {
      const star = document.createElement("img");
      star.src = "resources/star-level.png";
      star.alt = "";
      this.previewStars.appendChild(star);
    }
    if (starCount) {
      this.preview.setAttribute("aria-label", `${this.preview.getAttribute("aria-label")}, ${starCount} stars`);
    }
  }

  getFeatures(baseCard) {
    const specialChoice = this.special.querySelector("input:checked")?.value;
    const specialMode = this.special.dataset.mode;

    const evoActive =
      (specialMode === "evo" && specialChoice === "yes") ||
      (specialMode === "evo/hero" && specialChoice === "evo");
    const heroActive = baseCard.rarity === "champion" ||
      (specialMode === "hero" && specialChoice === "yes") ||
      (specialMode === "evo/hero" && specialChoice === "hero");

    return { evoActive, heroActive };
  }

  updateImage(card) {
    const features = this.getFeatures(card);
    const requestedPath = getCardImagePath(card, features);
    const fallbackPath = getCardImagePath(card, {
      evoActive: false,
      heroActive: false
    });

    const alt = `${card.name}${features.evoActive ? " Evolution" :
      features.heroActive && card.rarity !== "champion" ? " Hero" : ""}`;
    const img = this.previewImg;
    img.alt = alt;
    img.onerror = () => {
      if (requestedPath !== fallbackPath && img.getAttribute("src") !== fallbackPath) {
        img.src = fallbackPath;
      } else {
        img.style.display = "none";
        this.previewPlaceholder.textContent = card.name;
        this.previewPlaceholder.hidden = false;
      }
    };
    img.style.display = "block";
    img.src = requestedPath;
    this.updatePreview();
  }

  getDeckCard() {
    const baseCard = CARDS[this.select.value];
    if (!baseCard) return null;

    const currStarLevel = Number(
      this.starOptions.querySelector("input:checked")?.value || 0
    );
    const level = Number(this.level.value);
    const { evoActive, heroActive } = this.getFeatures(baseCard);

    return { ...baseCard, currStarLevel, level, evoActive, heroActive };
  }

  updateStarBorder() {
    const currentStarLevel = Number(
      this.starOptions.querySelector("input:checked")?.value || 0
    );
    this.element.style.setProperty(
      "--slot-border",
      currentStarLevel > 0 ? "#fad96a" : "var(--border-color)"
    );
    this.updatePreview();
  }

  updateStarOptions(maxStarLevel) {
    this.starOptions.innerHTML = Array.from({ length: maxStarLevel + 1 }, (_, n) => `
          <label><input type="radio" name="stars-${this.index}" value="${n}"
            ${n === 0 ? "checked" : ""}> ${n}</label>
        `).join("");
    this.stars.classList.toggle("show", maxStarLevel > 0);
    this.updateStarBorder();
  }

  showSpecialOptions(label, choices, defaultChoice) {
    this.specialLabel.textContent = label;
    this.special.dataset.mode = label.toLowerCase();
    this.specialOptions.innerHTML = choices.map(choice => `
          <label>
            <input type="radio" name="special-${this.index}" value="${choice.toLowerCase()}"
              ${choice === defaultChoice ? "checked" : ""}>
            ${choice}
          </label>
        `).join("");
    this.special.classList.add("show");
  }

  updateSpecialOptions(card, preferredFeatures = {}) {
    this.specialOptions.replaceChildren();
    this.specialLabel.textContent = "";
    delete this.special.dataset.mode;
    this.special.classList.remove("show");

    if (!card) return;

    const canEvolve = card.evo;
    const canBeHero = card.hero && card.rarity !== "champion";

    if (this.role === "evo" && canEvolve) {
      this.showSpecialOptions(
        "Evo",
        ["Yes", "No"],
        preferredFeatures.evoActive ? "Yes" : "No"
      );
    } else if (this.role === "hero" && canBeHero) {
      this.showSpecialOptions(
        "Hero",
        ["Yes", "No"],
        preferredFeatures.heroActive ? "Yes" : "No"
      );
    } else if (this.role === "wild" && canEvolve && canBeHero) {
      const defaultChoice = preferredFeatures.evoActive
        ? "Evo"
        : preferredFeatures.heroActive ? "Hero" : "Neither";
      this.showSpecialOptions(
        "Evo/Hero",
        ["Evo", "Hero", "Neither"],
        defaultChoice
      );
    } else if (this.role === "wild" && canEvolve) {
      this.showSpecialOptions(
        "Evo",
        ["Yes", "No"],
        preferredFeatures.evoActive ? "Yes" : "No"
      );
    } else if (this.role === "wild" && canBeHero) {
      this.showSpecialOptions(
        "Hero",
        ["Yes", "No"],
        preferredFeatures.heroActive ? "Yes" : "No"
      );
    }
  }

  setRole(role) {
    if (this.role === role) return;

    const card = CARDS[this.select.value];
    const currentFeatures = card ? this.getFeatures(card) : {};
    this.role = role;
    this.updateSpecialOptions(card, currentFeatures);
    if (card) this.updateImage(card);
  }

  updateLevelMinimum(minLevel) {
    this.level.min = minLevel;
    this.levelLabel.textContent = `Level (${minLevel}–16)`;
    this.clampLevel();
  }

  clampLevel() {
    const minLevel = parseInt(this.level.min) || 1;
    this.level.value = Math.min(
      16,
      Math.max(minLevel, parseInt(this.level.value) || minLevel)
    );
    this.updatePreview();
  }

  syncFromSelection() {
    const card = CARDS[this.select.value];

    if (!card) {
      this.element.style.setProperty("--rarity", "var(--text-color)");
      this.element.style.removeProperty("--slot-background");
      this.element.style.setProperty("--slot-border", "var(--border-color)");
      this.starOptions.replaceChildren();
      this.stars.classList.remove("show");
      this.updateSpecialOptions(null);
      this.level.value = 11;
      this.updateLevelMinimum(1);
    } else {
      const rarityColor = RARITY_COLORS[card.rarity] || "var(--text-color)";
      this.element.style.setProperty("--rarity", rarityColor);
      this.element.style.setProperty("--slot-background", hexToRgba(rarityColor, 0.1));
      this.updateStarOptions(card.starlevel);
      this.updateSpecialOptions(card);
      this.updateLevelMinimum(RARITY_MIN_LEVELS[card.rarity] || 1);
      this.updateImage(card);
    }

    this.previewPlaceholder.textContent = `Slot ${this.index + 1}`;
    this.updatePreview();
    this.onChange(this);
  }
}
