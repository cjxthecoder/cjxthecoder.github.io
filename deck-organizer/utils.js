export function hexToRgba(hex, alpha) {
    const rawValue = hex.replace("#", "");
    const value = rawValue.length === 3
        ? [...rawValue].map(character => character + character).join("")
        : rawValue;
    const red = parseInt(value.slice(0, 2), 16);
    const green = parseInt(value.slice(2, 4), 16);
    const blue = parseInt(value.slice(4, 6), 16);
    return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}
