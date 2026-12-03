import { readLesson } from "./reader.mjs";

// Keep a source line intact, especially when it mixes translated text and code.
// Each page break replaces one newline already present in the reading edition.
export function projectReadingBlocks(blocks, words) {
  return blocks.flatMap((block, sourceIndex) => {
    if (!block.text?.includes("\n")) return [{block, sourceIndex}];
    const lines = [[]];
    for (const part of block.text) {
      if (part === "\n") lines.push([]);
      else lines.at(-1).push(part);
    }

    const pages = [];
    let page = [], width = 0;
    function finishPage() {
      pages.push({block:{text:page.flatMap((line, i) => i ? ["\n", ...line] : line)}, sourceIndex});
      page = [];
      width = 0;
    }
    for (const line of lines) {
      const sourceText = line.map(part => typeof part === "number" ? words[part][0] : part.code ?? part.literal);
      const size = sourceText.join(" ").length;
      // The atelier source starts each worked case with a numbered prompt.
      // Give learners that prompt before revealing the source's worked answer.
      const prompt = sourceText.length > 1 && /^\d+[.)]?$/.test(sourceText[0]);
      if (page.length && (prompt || width + size > 440)) finishPage();
      page.push(line);
      width += size + 1;
      if (prompt) finishPage();
    }
    if (page.length) finishPage();
    return pages;
  });
}

const jump = {
  de:"Lernschritt wählen", en:"Choose a lesson step",
  ar:"اختر خطوة الدرس", ru:"Выбрать шаг урока"
};
function stationSelector({el, nav, counter, steps, go, lang}) {
  const format = new Intl.NumberFormat(lang).format;
  const select = el("select", {class:"reader-station-select", "aria-label":jump[lang]});
  const total = format(steps.length);
  select.addEventListener("change", () => go(Number(select.value)));
  counter.classList.add("sr");
  nav.insertBefore(select, counter);
  let lastAvailable = "";
  return (index, available) => {
    const key = available.join(",");
    if (key !== lastAvailable) {
      select.replaceChildren(...available.map(i => {
        const name = steps[i].querySelector(".lesson-step-kind").textContent;
        return el("option", {value:String(i)}, format(i + 1) + " / " + total + " · " + name);
      }));
      lastAvailable = key;
    }
    select.value = String(index);
  };
}

export function mountQuestReader(container, entry, variant, options) {
  const screen = options.el("div", {class:"library-console", lang:options.lang, dir:options.lang === "ar" ? "rtl" : "ltr"});
  container.append(screen);
  readLesson(screen, entry, variant, {...options, projection:{pages:projectReadingBlocks, navigation:stationSelector}});
  return () => screen.remove();
}
