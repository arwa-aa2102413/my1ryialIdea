// =================================
// RecipeVault Client App
// =================================

// ============================================
// Section 1: Configuration
// ============================================

const API_URL = "https://recipevault-api.vercel.app/api/recipes";

// ============================================
// Section 2: State
// ============================================

let recipes = [];
let editingId = null; //Stores the id of the recipe currently being edited.

// ============================================
// Section 3: API Helper Functions
// ============================================

// TODO 1: fetchAllRecipes()
// Fetch all recipes from the API
// - Use fetch() with async/await
// - Parse and return the JSON response
// - Wrap in try/catch, log errors to console

async function fetchAllRecipes() {
try {
        const data=await fetch(API_URL);
        return await data.json();
//console.log(data);
        
} catch (error) {
    console.error("Failed to fetch recipes:", error);
    return [];
    
    
}
}

// TODO 2: createRecipe(data)
// Send a POST request to add a new recipe
// - Set method to "POST"
// - Set headers: { "Content-Type": "application/json" }
// - Set body to JSON.stringify(data)
// - Return the parsed JSON response
// - Wrap in try/catch


async function createRecipe(data) {
    try {
        const response= await fetch(API_URL, {
            method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data)
        });
        return await response.json();
    } catch (error) {
        console.error("Failed to create recipe:", error);
        
    }
    
}
// TODO 3: updateRecipe(id, data)
// Send a PUT request to update a recipe
// - URL: API_URL + "/" + id
// - Same headers and body format as createRecipe
// - Return the parsed JSON response
// - Wrap in try/catch

async function updateRecipe(id,data) {
    try {
        const response=await fetch(`${API_URL}/${id}`,{
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
        return await response.json();
        
    } catch (error) {
        console.error("Failed to update recipe:", error);

        
        
    }
    
}

// TODO 4: deleteRecipeById(id)
// Send a DELETE request to remove a recipe
// - URL: API_URL + "/" + id
// - Set method to "DELETE"
// - Return the parsed JSON response
// - Wrap in try/catch

async function deleteRecipeById(id) {
    try {
        const response=await fetch(`${API_URL}/${id}`,{
            method: "DELETE" 
        });
         return await response.json();

    } catch (error) {
        console.log("delete failed", error);
          
    }
    
}

// ============================================
// Section 4: Navigation
// ============================================

// TODO 5: loadPage(page)
// Load a page fragment into the main content area
// - Fetch the HTML from `pages/${page}.html`
// - Get the response text
// - Set document.querySelector("#main").innerHTML to the HTML
// - Update active nav link (toggle "active" class)
// - If page is "recipes": call loadRecipes()
// - If page is "add-recipe": wire up the form submit event to handleRecipeSubmit





//instead of navigating to another real HTML page, it dynamically swaps page content.
async function loadPage(page) {
try {
    const response=await fetch(`pages/${page}.html`);
    document.querySelector("#main").innerHTML=await response.text();
    
    document.querySelectorAll(".nav-link").forEach(
        link => {
        link.classList.toggle("active", link.textContent.toLowerCase() === (page === "add-recipe" ? "add recipe" : page));
    });
    
    if (page === "recipes"){
      await loadRecipes();
    }else if (page==="add-recipe"){
        //---
        document.querySelector("#recipe-form").addEventListener('submit', handleRecipeSubmit)

    }
    
} catch (error) {
    console.error("Failed to load page:", error);
    
}
    

    
}


// ============================================
// Section 5: Display Recipes
// ============================================

// TODO 6: recipeToHTMLCard(recipe)
// Convert a recipe object into an HTML card string using a template literal
// Use the recipe properties (id, name, description, image, prepTime, cookTime, servings, difficulty)
// to fill in the card below. Here's what the rendered HTML should look like:
//
// <div class="recipe-card">
//     <img src="images/photo.jpg" alt="Recipe Name" class="recipe-card-img">
//     <div class="recipe-card-body">
//         <h3>Recipe Name</h3>
//         <p>A short description of the recipe.</p>
//         <div class="recipe-meta">
//             <span>Prep: 10 min</span>
//             <span>Cook: 25 min</span>
//             <span>Serves: 4</span>
//         </div>
//         <span class="badge badge-easy">Easy</span>
//     </div>
//     <div class="recipe-card-actions">
//         <button class="btn btn-primary btn-sm" onclick="startEdit(1)">Edit</button>
//         <button class="btn btn-danger btn-sm" onclick="handleDelete(1)">Delete</button>
//     </div>
// </div>



function recipeToHTMLCard(recipe){
    return `
    
    <div class="recipe-card">
    <img src="${recipe.image}"  alt="${recipe.name}" class="recipe-card-img">
    <div class="recipe-card-body">
        <h3>${recipe.name}</h3>
        <p>${recipe.description}</p>
        <div class="recipe-meta">
              <span>Prep: ${recipe.prepTime} min</span>
              <span>Cook: ${recipe.cookTime} min</span>
              <span>Serves: ${recipe.servings}</span>
        </div>
        <span class="badge badge-${recipe.difficulty.toLowerCase()}">${recipe.difficulty}</span>
    </div>
    <div class="recipe-card-actions">
        <button class="btn btn-primary btn-sm" onclick="startEdit(${recipe.id})">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="handleDelete(${recipe.id})">Delete</button>
    </div>
</div>

    
    
    
    `;



}





// TODO 7: renderRecipes()
// Render all recipes into the grid
// - Get the #recipes-grid element
// - If recipes array is empty, show "No recipes found" message
// - Otherwise, map each recipe through recipeToHTMLCard and join with ""
// - Set the grid's innerHTML to the result


function  renderRecipes(){
    const grid=document.querySelector('#recipes-grid');
    if (recipes.length===0){
        grid.innerHTML=`<p class="empty-message"> No recipes found </p>`;
        return;
    }
    grid.innerHTML=recipes.map(m=>recipeToHTMLCard(m)).join(" ");




}
// TODO 8: loadRecipes()
// Load recipes from the API and display them
// - Call fetchAllRecipes() and store the result in the recipes array
// - Call renderRecipes()
// - Wrap in try/catch

async function loadRecipes(){
    try {
        recipes=await fetchAllRecipes();
        renderRecipes();
        
    } catch (error) {
        console.log('failed load');
        
        
    }
    
}

// ============================================
// Section 6: Add / Edit Recipe
// ============================================

// TODO 9: handleRecipeSubmit(e)
// Handle the recipe form submission
// - Prevent default form behavior
// - Extract form data using Object.fromEntries(new FormData(e.target))
// - Convert prepTime, cookTime, and servings to numbers using Number()
// - If editingId is set: call updateRecipe(editingId, data), then cancelEdit()
// - Otherwise: call createRecipe(data)
// - Reset the form
// - Navigate to the recipes page using loadPage("recipes")
// - Wrap in try/catch
async function handleRecipeSubmit(e){
//collect from inputes
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    data.prepTime = Number(data.prepTime);
    data.cookTime = Number(data.cookTime);
    data.servings = Number(data.servings);


    try {
        if(editingId){
              await updateRecipe(editingId, data);
            cancelEdit();
        }else{await createRecipe(data);}
        e.target.reset();
        await loadPage("recipes");


    } catch (error) {
        console.log("failed");
        
        
    }
}


// TODO 10: startEdit(id)
// Populate the form with a recipe's data for editing
// - Find the recipe in the recipes array by id
// - If not found, return early
// - Set editingId to the recipe's id
// - Navigate to the add-recipe page using loadPage("add-recipe")
// - After loadPage completes, populate each form field with the recipe's data
// - Change the form title to "Edit Recipe"
// - Change the submit button text to "Update Recipe"
// - Show the cancel button (remove "hidden" class)

async function startEdit(id){
    const recipe=recipes.find(r=> r.id===id);
    if(!recipe) return;


    editingId = id;
    await loadPage("add-recipe");

    document.querySelector("#recipe-name").value = recipe.name;
    document.querySelector("#recipe-description").value = recipe.description;
    document.querySelector("#recipe-image").value = recipe.image;
    document.querySelector("#recipe-prepTime").value = recipe.prepTime;
    document.querySelector("#recipe-cookTime").value = recipe.cookTime;
    document.querySelector("#recipe-servings").value = recipe.servings;
    document.querySelector("#recipe-category").value = recipe.category;
    document.querySelector("#recipe-cuisine").value = recipe.cuisine;
    document.querySelector("#recipe-difficulty").value = recipe.difficulty;
    document.querySelector("#recipe-ingredients").value = recipe.ingredients;

    document.querySelector("#form-title").textContent = "Edit Recipe";
    document.querySelector("#submit-btn").textContent = "Update Recipe";
    document.querySelector("#cancel-btn").classList.remove("hidden");

    
}

// TODO 11: cancelEdit()
// Cancel editing and reset the form
// - Set editingId to null
// - Reset the form
// - Change the form title back to "Add New Recipe"
// - Change the submit button text back to "Add Recipe"
// - Hide the cancel button (add "hidden" class)

function cancelEdit(){
    editingId=null;
    document.querySelector("#recipe-form").reset();
    document.querySelector("#form-title").textContent = "Add New Recipe";
    document.querySelector("#submit-btn").textContent = "Add Recipe";
    document.querySelector("#cancel-btn").classList.add("hidden");

}

// ============================================
// Section 7: Delete Recipe
// ============================================

// TODO 12: handleDelete(id)
// Delete a recipe after confirmation
// - Show a confirm() dialog: "Are you sure you want to delete this recipe?"
// - If confirmed: call deleteRecipeById(id), then call loadRecipes()
// - Wrap in try/catch


async function handleDelete(id) {
     if (!confirm("Are you sure you want to delete this recipe?")) return;
    try {
      await deleteRecipeById(id);
      await loadRecipes(); 

    } catch (error) {
        console.log('failed');
        
        
    }
}


// ============================================
// Section 8: Initialize
// ============================================

// TODO 13: Add a DOMContentLoaded event listener
// - When the page loads, call loadPage("recipes") to show the recipes page by default

document.addEventListener("DOMContentLoaded",
    async()=>{await loadPage("recipes")})




    // Read:  fetchAllRecipes() → loadRecipes() → renderRecipes()

    // Create : form submit → handleRecipeSubmit() → createRecipe(data)


    //Update: click Edit → startEdit(id) → set editingId → fill form
         //:submit → handleRecipeSubmit() → updateRecipe(editingId, data)

   //Delete: click Delete → handleDelete(id) → deleteRecipeById(id) → loadRecipes()