// Pantalla "Agregar receta". Las recetas se guardan en este navegador.
const recipesKey = "my-recipes-v1";
const recipeForm = $("#recipeForm");
let photoData = "";

const escapeHtml = (t) => String(t).replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const toLines = (t) => t.split("\n").map(x => x.trim()).filter(Boolean);

function loadMyRecipes() {
  try {
    const saved = JSON.parse(localStorage.getItem(recipesKey) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.warn("No se pudieron leer tus recetas:", error);
    return [];
  }
}

function addToCatalog(r) {
  const ingredients = r.ingredients.map(escapeHtml);
  window.RECIPES.push({
    id: r.id, own: true, meal: r.meal, type: r.type, name: escapeHtml(r.name),
    image: r.image, ingredients, portions: ingredients,
    steps: r.steps.map(escapeHtml), required: [], optional: [], note: ""
  });
}

// Reduce la foto para que quepa en el almacenamiento del navegador.
function resizePhoto(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 900 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.75));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Imagen no válida")); };
    img.src = url;
  });
}

function setPhoto(data) {
  photoData = data;
  $("#photoPreview").src = data;
  $("#photoPreview").classList.toggle("hidden", !data);
}

recipeForm.elements.photo.addEventListener("change", async e => {
  setPhoto("");
  $("#formError").textContent = "";
  const file = e.target.files[0];
  if (!file) return;
  try {
    setPhoto(await resizePhoto(file));
  } catch (error) {
    e.target.value = "";
    $("#formError").textContent = "No se pudo abrir esa imagen. Prueba con una foto JPG o PNG.";
  }
});

recipeForm.addEventListener("submit", e => {
  e.preventDefault();
  const f = recipeForm.elements;
  const recipe = {
    id: `own-${Date.now()}`,
    name: f.name.value.trim(),
    meal: f.meal.value,
    type: f.type.value,
    ingredients: toLines(f.ingredients.value),
    steps: toLines(f.steps.value),
    image: photoData
  };
  if (!recipe.name || !recipe.ingredients.length || !recipe.steps.length || !recipe.image) {
    $("#formError").textContent = "Completa todos los campos y espera a que aparezca la foto.";
    return;
  }
  try {
    localStorage.setItem(recipesKey, JSON.stringify([...loadMyRecipes(), recipe]));
  } catch (error) {
    $("#formError").textContent = "No se pudo guardar: el navegador no tiene espacio o bloquea el almacenamiento.";
    return;
  }
  addToCatalog(recipe);
  recipeForm.reset();
  setPhoto("");
  $("#formError").textContent = "";
  openMeal(recipe.meal);
  openDetail(recipe.id);
});

$("#addRecipeBtn").addEventListener("click", () => show("newRecipe"));
$("#backFromNew").addEventListener("click", () => show("home"));
loadMyRecipes().forEach(addToCatalog);
