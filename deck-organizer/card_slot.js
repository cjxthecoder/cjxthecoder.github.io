import {
  CARDS,
  RARITY_COLORS,
  RARITY_MIN_LEVELS,
  getCardImagePath
} from "./card.js";

import { hexToRgba } from "./utils.js";

export class CardSlot {
      constructor(index, container, { onChange = () => {} } = {}) {
        this.index = index;
        this.role = ["evo", "hero", "wild"][index] || "normal";
        this.onChange = onChange;
        this.element = document.createElement("div");
        this.element.className = "slot";
        this.element.innerHTML = this.buildMarkup();
        container.appendChild(this.element);

        this.select = this.element.querySelector("select");
        this.img = this.element.querySelector("img");
        this.placeholder = this.element.querySelector(".placeholder");
        this.elixir = this.element.querySelector(".elixir");
        this.rarity = this.element.querySelector(".rarity");
        this.stars = this.element.querySelector(".stars");
        this.starOptions = this.element.querySelector(".star-options");
        this.special = this.element.querySelector(".special");
        this.specialLabel = this.element.querySelector(".special-label");
        this.specialOptions = this.element.querySelector(".special-options");
        this.level = this.element.querySelector(".level");
        this.levelLabel = this.element.querySelector(".level-label");

        this.bindEvents();
      }

      buildMarkup() {
        const allowsChampion = this.index === 1 || this.index === 2;
        const cardOptions = CARDS
          .map((card, index) => ({ card, index }))
          .filter(({ card }) => allowsChampion || card.rarity !== "champion")
          .map(({ card, index }) => `<option value="${index}">${card.name}</option>`)
          .join("");

        return `
          <div class="placeholder">Slot ${this.index + 1}</div>
          <img class="card-img" alt="">
          <select>
            <option value="">— Select card —</option>
            ${cardOptions}
          </select>
          <div class="info"><span class="elixir"></span> <span class="rarity"></span></div>
          <div class="row">
            <label class="level-label">Level (1–16)</label>
            <input type="number" class="level" min="1" max="16" value="11">
          </div>
          <div class="row stars">
            <label>Stars</label>
            <div class="star-options"></div>
          </div>
          <div class="row special">
            <label class="special-label"></label>
            <div class="special-options"></div>
          </div>`;
      }

      bindEvents() {
        this.select.addEventListener("change", () => this.syncFromSelection());
        this.starOptions.addEventListener("change", () => this.updateStarBorder());
        this.specialOptions.addEventListener("change", () => {
          const card = CARDS[this.select.value];
          if (card) this.updateImage(card);
          this.onChange(this);
        });
        this.level.addEventListener("change", () => this.clampLevel());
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

        this.img.alt = `${card.name}${features.evoActive ? " Evolution" :
          features.heroActive && card.rarity !== "champion" ? " Hero" : ""}`;
        this.img.onerror = () => {
          if (requestedPath !== fallbackPath && this.img.getAttribute("src") !== fallbackPath) {
            this.img.src = fallbackPath;
          } else {
            this.img.style.display = "none";
          }
        };
        this.img.style.display = "block";
        this.img.src = requestedPath;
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
      }

      syncFromSelection() {
        const card = CARDS[this.select.value];

        if (!card) {
          this.img.style.display = "none";
          this.placeholder.style.display = "flex";
          this.placeholder.textContent = `Slot ${this.index + 1}`;
          this.elixir.textContent = "";
          this.rarity.textContent = "";
          this.element.style.setProperty("--rarity", "var(--text-color)");
          this.element.style.removeProperty("--slot-background");
          this.element.style.setProperty("--slot-border", "var(--border-color)");
          this.starOptions.replaceChildren();
          this.stars.classList.remove("show");
          this.updateSpecialOptions(null);
          this.level.value = 11;
          this.updateLevelMinimum(1);
        } else {
          this.elixir.textContent = card.mirror ? "+1" : card.elixir;
          this.rarity.textContent = card.rarity;
          const rarityColor = RARITY_COLORS[card.rarity] || "var(--text-color)";
          this.element.style.setProperty("--rarity", rarityColor);
          this.element.style.setProperty("--slot-background", hexToRgba(rarityColor, 0.1));
          this.updateStarOptions(card.starlevel);
          this.updateSpecialOptions(card);
          this.updateLevelMinimum(RARITY_MIN_LEVELS[card.rarity] || 1);
          this.placeholder.textContent = card.name;
          this.placeholder.style.display = "none";
          this.img.style.display = "block";
          this.updateImage(card);
        }

        this.onChange(this);
      }
    }
    
