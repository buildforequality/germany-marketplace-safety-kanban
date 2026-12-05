const STORAGE_KEY = "fieldnotes-marketplace-safety-board-v1";
const columns = [
  { id: "backlog", name: "Backlog", color: "#8794a5" },
  { id: "validate", name: "Validate", color: "#d49a32" },
  { id: "ready", name: "Ready", color: "#4774e8" },
  { id: "in-progress", name: "In progress", color: "#8d76d6" },
  { id: "pilot", name: "Pilot", color: "#469d9c" },
  { id: "measuring", name: "Measuring", color: "#cb6383" },
  { id: "done", name: "Done", color: "#2e9b71" },
];

const starterCards = [
  {
    id: "map-safety-contact",
    column: "backlog",
    title: "Map product-safety contact points",
    description: "Confirm the marketplace’s single points of contact for authorities, consumers, and the EU Safety Business Gateway.",
    tag: "CONTACTS & REPORTING",
  },
  {
    id: "review-internal-process",
    column: "backlog",
    title: "Document the safety incident process",
    description: "Write down how notices are received, assessed, escalated, recorded, and followed through.",
    tag: "PROCESS",
  },
  {
    id: "check-listing-fields",
    column: "validate",
    title: "Audit product listing information",
    description: "Sample listings and validate product identification, manufacturer details, and EU responsible-person information where applicable.",
    tag: "LISTING QUALITY",
  },
  {
    id: "verify-notice-workflow",
    column: "validate",
    title: "Walk through Safety Gate notice handling",
    description: "Test the notification route and confirm how the team can act without undue delay and within the applicable 3-working-day limit.",
    tag: "GPSR · ART. 22(7)",
  },
  {
    id: "verify-order-workflow",
    column: "ready",
    title: "Define authority-order triage",
    description: "Identify the intake owner, decision path, evidence log, and response steps for orders affecting listings.",
    tag: "GPSR · ART. 22(8)",
  },
  {
    id: "measure-notice-baseline",
    column: "measuring",
    title: "Measure notice response baseline",
    description: "Record actual receipt-to-action times from a representative sample before setting any improvement target.",
    tag: "BASELINE: UNKNOWN",
    unknown: true,
  },
  {
    id: "measure-order-baseline",
    column: "measuring",
    title: "Measure authority-order response baseline",
    description: "Measure actual working-day response times. Baseline is unknown until evidence is collected.",
    tag: "BASELINE: UNKNOWN",
    unknown: true,
  },
];

const columnsElement = document.querySelector("#columns");
const dialog = document.querySelector("#work-dialog");
const form = document.querySelector("#work-form");
const columnSelect = document.querySelector("#work-column");
const announcement = document.querySelector("#announcements");
let cards = loadCards();
let draggedCardId = null;

function loadCards() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return structuredClone(starterCards);
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new Error("Saved board data is not a list.");
    return parsed.filter((card) =>
      card && typeof card.id === "string" &&
      typeof card.title === "string" &&
      columns.some((column) => column.id === card.column)
    );
  } catch (error) {
    console.error("Could not load saved board data.", error);
    return structuredClone(starterCards);
  }
}

function saveCards() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  } catch (error) {
    console.error("Could not save board changes.", error);
    window.alert("Your browser could not save this change. Check your storage settings and try again.");
  }
}

function announce(message) {
  announcement.textContent = "";
  window.requestAnimationFrame(() => { announcement.textContent = message; });
}

function render() {
  const query = document.querySelector("#search").value.trim().toLocaleLowerCase();
  const matches = cards.filter((card) => `${card.title} ${card.description || ""} ${card.tag || ""}`.toLocaleLowerCase().includes(query));
  columnsElement.replaceChildren();

  columns.forEach((column) => {
    const columnCards = matches.filter((card) => card.column === column.id);
    const section = document.createElement("section");
    section.className = "column";
    section.dataset.column = column.id;
    section.setAttribute("aria-label", `${column.name}, ${columnCards.length} work items`);

    const header = document.createElement("div");
    header.className = "column-head";
    const titleWrap = document.createElement("div");
    titleWrap.className = "column-title-wrap";
    const dot = document.createElement("span");
    dot.className = "column-dot";
    dot.style.backgroundColor = column.color;
    dot.setAttribute("aria-hidden", "true");
    const title = document.createElement("h3");
    title.textContent = column.name;
    title.id = `column-${column.id}`;
    const count = document.createElement("span");
    count.className = "column-count";
    count.textContent = columnCards.length;
    count.setAttribute("aria-label", `${columnCards.length} items`);
    titleWrap.append(dot, title, count);
    const add = document.createElement("button");
    add.className = "column-add";
    add.type = "button";
    add.textContent = "+";
    add.setAttribute("aria-label", `Add work item to ${column.name}`);
    add.addEventListener("click", () => openDialog(null, column.id));
    header.append(titleWrap, add);

    const cardList = document.createElement("div");
    cardList.className = "cards";
    cardList.setAttribute("role", "list");
    cardList.setAttribute("aria-labelledby", title.id);
    if (columnCards.length) {
      columnCards.forEach((card) => cardList.append(createCard(card)));
    } else {
      const empty = document.createElement("div");
      empty.className = "empty-column";
      empty.textContent = query ? "No matching work" : "Drop work here or add an item";
      cardList.append(empty);
    }

    section.addEventListener("dragover", (event) => {
      event.preventDefault();
      section.classList.add("is-over");
    });
    section.addEventListener("dragleave", (event) => {
      if (!section.contains(event.relatedTarget)) section.classList.remove("is-over");
    });
    section.addEventListener("drop", (event) => {
      event.preventDefault();
      section.classList.remove("is-over");
      if (draggedCardId) moveCard(draggedCardId, column.id);
    });
    section.append(header, cardList);
    columnsElement.append(section);
  });

  document.querySelector("#total-count").textContent = cards.length;
  document.querySelector("#board-count").textContent = `${cards.length} ${cards.length === 1 ? "item" : "items"}`;
}

function createCard(card) {
  const article = document.createElement("article");
  article.className = "card";
  article.draggable = true;
  article.dataset.cardId = card.id;
  article.setAttribute("role", "listitem");
  article.setAttribute("aria-label", `${card.title}. Drag to move between workflow stages.`);
  article.addEventListener("dragstart", (event) => {
    draggedCardId = card.id;
    article.classList.add("dragging");
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", card.id);
  });
  article.addEventListener("dragend", () => {
    draggedCardId = null;
    article.classList.remove("dragging");
    document.querySelectorAll(".column.is-over").forEach((el) => el.classList.remove("is-over"));
  });

  const title = document.createElement("h4");
  title.className = "card-title";
  title.textContent = card.title;
  article.append(title);
  if (card.description) {
    const description = document.createElement("p");
    description.className = "card-description";
    description.textContent = card.description;
    article.append(description);
  }
  if (card.tag) {
    const tag = document.createElement("span");
    tag.className = `card-tag${card.unknown ? " unknown" : ""}`;
    tag.textContent = card.tag;
    article.append(tag);
  }

  const controls = document.createElement("div");
  controls.className = "card-controls";
  const move = document.createElement("select");
  move.className = "move-select";
  move.setAttribute("aria-label", `Move “${card.title}” to`);
  columns.forEach((column) => {
    const option = document.createElement("option");
    option.value = column.id;
    option.textContent = `Move to ${column.name}`;
    option.selected = column.id === card.column;
    move.append(option);
  });
  move.addEventListener("change", () => moveCard(card.id, move.value));

  const buttons = document.createElement("div");
  buttons.className = "card-buttons";
  const edit = document.createElement("button");
  edit.type = "button";
  edit.textContent = "Edit";
  edit.setAttribute("aria-label", `Edit ${card.title}`);
  edit.addEventListener("click", () => openDialog(card));
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "delete";
  remove.textContent = "Delete";
  remove.setAttribute("aria-label", `Delete ${card.title}`);
  remove.addEventListener("click", () => deleteCard(card.id));
  buttons.append(edit, remove);
  controls.append(move, buttons);
  article.append(controls);
  return article;
}

function moveCard(id, column) {
  const card = cards.find((item) => item.id === id);
  if (!card || !columns.some((item) => item.id === column) || card.column === column) return;
  card.column = column;
  saveCards();
  render();
  announce(`${card.title} moved to ${columns.find((item) => item.id === column).name}.`);
}

function openDialog(card = null, columnId = "backlog") {
  form.reset();
  document.querySelector("#work-id").value = card?.id || "";
  document.querySelector("#work-title").value = card?.title || "";
  document.querySelector("#work-description").value = card?.description || "";
  columnSelect.replaceChildren();
  columns.forEach((column) => {
    const option = document.createElement("option");
    option.value = column.id;
    option.textContent = column.name;
    columnSelect.append(option);
  });
  columnSelect.value = card?.column || columnId;
  document.querySelector("#dialog-title").textContent = card ? "Edit work item" : "Add a work item";
  dialog.showModal();
  document.querySelector("#work-title").focus();
}

function deleteCard(id) {
  const card = cards.find((item) => item.id === id);
  if (!card || !window.confirm(`Delete “${card.title}”?`)) return;
  cards = cards.filter((item) => item.id !== id);
  saveCards();
  render();
  announce(`${card.title} deleted.`);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const id = document.querySelector("#work-id").value;
  const existing = cards.find((card) => card.id === id);
  const card = {
    id: existing?.id || `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: document.querySelector("#work-title").value.trim(),
    description: document.querySelector("#work-description").value.trim(),
    column: columnSelect.value,
    tag: existing?.tag || "",
    unknown: existing?.unknown || false,
  };
  if (!card.title) return;
  if (existing) cards = cards.map((item) => item.id === id ? card : item);
  else cards.push(card);
  saveCards();
  dialog.close();
  render();
  announce(existing ? `${card.title} updated.` : `${card.title} added.`);
});

document.querySelector("#add-work").addEventListener("click", () => openDialog());
document.querySelector("#close-dialog").addEventListener("click", () => dialog.close());
document.querySelector("#cancel-dialog").addEventListener("click", () => dialog.close());
document.querySelector("#search").addEventListener("input", render);
document.querySelector("#reset-board").addEventListener("click", () => {
  if (!window.confirm("Restore the starter board? Your current browser-only changes will be replaced.")) return;
  cards = structuredClone(starterCards);
  saveCards();
  render();
  announce("Starter board restored.");
});

render();
