const $ = (s) => document.querySelector(s);
const storageKey = "pantry-v1";
let pantry = loadPantry();
let currentMeal = "Desayuno";
let currentType = "Todas";

function loadPantry() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (Array.isArray(saved)) return saved;
  } catch (error) {
    console.warn("No se pudo leer la despensa guardada:", error);
  }
  return window.INITIAL_FOODS.map(name => ({ name, available: false }));
}
function savePantry() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(pantry));
    $("#saveStatus").textContent = "✓ Despensa guardada automáticamente";
  } catch (error) {
    $("#saveStatus").textContent = "No se pudo guardar en este navegador";
  }
  updateCount();
}
function updateCount() {
  const n = pantry.filter(x => x.available).length;
  $("#count").textContent = n;
  $("#pantryTotal").textContent = `${pantry.length} alimentos`;
  $("#availableTotal").textContent = `${n} disponibles`;
}
function show(id) {
  document.querySelectorAll(".view").forEach(v => v.classList.add("hidden"));
  $("#" + id).classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function renderHome() {
  const meals = [
    ["Desayuno","🍳","Empieza bien el día"],
    ["Almuerzo","🥗","Una comida completa"],
    ["Cena","🍲","Cierra el día"],
    ["Merienda","🍓","Algo ligero"]
  ];
  $("#mealGrid").innerHTML = meals.map(([name,emoji,desc]) =>
    `<button class="meal-card" data-meal="${name}"><span class="emoji">${emoji}</span><b>${name}</b><small>${desc}</small></button>`
  ).join("");
  document.querySelectorAll("[data-meal]").forEach(b =>
    b.addEventListener("click", () => openMeal(b.dataset.meal))
  );
}
function availableSet() {
  return new Set(pantry.filter(x => x.available).map(x => x.name.trim().toLocaleLowerCase("es")));
}
function recipeStatus(recipe, have) {
  const required = recipe.required || recipe.ingredients;
  const missingRequired = required.filter(x => !have.has(x.toLocaleLowerCase("es")));
  const optionalMissing = (recipe.optional || []).filter(x => !have.has(x.toLocaleLowerCase("es")));
  return { ready: missingRequired.length === 0, missingRequired, optionalMissing };
}
function openMeal(meal) {
  currentMeal = meal;
  currentType = "Todas";
  $("#mealTitle").textContent = meal;
  document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b.dataset.type === "Todas"));
  renderRecipes();
  show("recipes");
}
function renderRecipes() {
  const have = availableSet();
  const list = window.RECIPES.filter(r =>
    r.meal === currentMeal &&
    (currentType === "Todas" || r.type === currentType) &&
    (r.own || recipeStatus(r, have).ready)
  );
  $("#recipeGrid").innerHTML = list.map(r => {
    const status = recipeStatus(r, have);
    const extras = r.own
      ? `<p class="ready-note">Receta agregada por ti</p>`
      : status.optionalMissing.length
      ? `<p class="missing-note">Opcional que te falta: ${status.optionalMissing.join(", ")}</p>`
      : `<p class="ready-note">Tienes los ingredientes principales</p>`;
    return `<article class="recipe-card" data-id="${r.id}">
      <img src="${r.image}" alt="${r.name}" loading="lazy">
      <div class="pad"><span class="tag">${r.type === "Normal" ? "Normal" : "Vegetariana"}</span>
      <h3>${r.name}</h3><p>${r.ingredients.join(" · ")}</p>${extras}</div></article>`;
  }).join("");
  $("#empty").classList.toggle("hidden", list.length > 0);
  $("#recipeCount").textContent = `${list.length} ${list.length === 1 ? "receta encontrada" : "recetas encontradas"}`;
  $("#pantryHint").textContent = `${have.size} alimentos marcados como disponibles`;
  document.querySelectorAll("[data-id]").forEach(c =>
    c.addEventListener("click", () => openDetail(c.dataset.id))
  );
}
function openDetail(id) {
  const r = window.RECIPES.find(x => x.id === id);
  $("#recipeDetail").innerHTML = `<div class="detail-layout">
    <img src="${r.image}" alt="${r.name}">
    <div><span class="tag">${r.meal} · ${r.type === "Normal" ? "Normal" : "Vegetariana"}</span>
    <h2>${r.name}</h2><h3>${r.own ? "Ingredientes" : "Porciones del plan"}</h3><ul>${r.portions.map(x => `<li>${x}</li>`).join("")}</ul>
    <h3>Preparación</h3><ol>${r.steps.map(x => `<li>${x}</li>`).join("")}</ol>
    ${r.note ? `<p class="notice">ℹ️ ${r.note}</p>` : ""}</div></div>`;
  show("detail");
}
function renderPantry() {
  const q = $("#searchFood").value.trim().toLocaleLowerCase("es");
  const list = pantry.filter(x => x.name.toLocaleLowerCase("es").includes(q));
  $("#foodList").innerHTML = list.map(x => `<div class="food-row">
    <input type="checkbox" data-food="${encodeURIComponent(x.name)}" ${x.available ? "checked" : ""} aria-label="Disponible: ${x.name}">
    <label>${x.name}</label><button class="delete" title="Eliminar ${x.name}" data-delete="${encodeURIComponent(x.name)}">×</button>
    </div>`).join("");
  document.querySelectorAll("[data-food]").forEach(c => c.addEventListener("change", () => {
    const item = pantry.find(x => x.name === decodeURIComponent(c.dataset.food));
    if (item) item.available = c.checked;
    savePantry();
    renderPantry();
  }));
  document.querySelectorAll("[data-delete]").forEach(b => b.addEventListener("click", () => {
    pantry = pantry.filter(x => x.name !== decodeURIComponent(b.dataset.delete));
    savePantry(); renderPantry();
  }));
  updateCount();
}
$("#pantryBtn").addEventListener("click", () => { renderPantry(); show("pantry"); });
$("#backHome").addEventListener("click", () => show("home"));
$("#backRecipes").addEventListener("click", () => show("recipes"));
$("#backFromPantry").addEventListener("click", () => show("home"));
$("#searchFood").addEventListener("input", renderPantry);
$("#addForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = $("#newFood").value.trim();
  if (name && !pantry.some(x => x.name.toLocaleLowerCase("es") === name.toLocaleLowerCase("es"))) {
    pantry.push({ name, available: true });
    savePantry();
  }
  $("#newFood").value = "";
  renderPantry();
});
document.querySelectorAll(".tab").forEach(b => b.addEventListener("click", () => {
  currentType = b.dataset.type;
  document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t === b));
  renderRecipes();
}));
renderHome();
updateCount();
$("#saveStatus").textContent = "✓ Los cambios se guardan automáticamente en este dispositivo";
