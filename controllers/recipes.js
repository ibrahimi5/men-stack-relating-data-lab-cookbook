import express from 'express'
import Recipe from '../models/recipe.js'
import User from "../models/user.js"
import isSignedIn from '../middleware/is-signed-in.js';

const router = express.Router();

router.get("", isSignedIn, async (req,res) => {
  try {
    const recipes = await Recipe.find()
    console.log(req.session.user)
    res.render('recipes/index.ejs', { recipes })
  } catch (error) {
    console.error(error);
    return res.status(500).send('Something went wrong. Please try again later.');
  }
})

router.get("/new", isSignedIn, async (req,res) => {
  try {
    res.render('recipes/new.ejs');
  } catch (error) {
    console.error(error)
    return res.status(500).send('Something went wrong. Please try again later.')
  }
})

router.get('/:recipeId', async (req, res) => {
  try {
    const recipeId = req.params.recipeId
    const recipe = await Recipe.findById(recipeId).populate('owner')
    res.render('recipes/show.ejs', { recipe })
  } catch (error) {
    console.error(error)
    return res.status(500).send('Something went wrong. Please try again later.')
  }
})

router.get("/:recipeId/edit", isSignedIn, async (req,res) => {
  try{  
    const recipeId = req.params.recipeId;
    const recipe = await Recipe.findById(recipeId);

    if (!recipe.owner.equals(req.session.user._id)) {
      return res.status(403).send('You cannot update this recipe as it is not yours.')
    }
    res.render("recipes/edit.ejs",{recipe})
  }catch (error) {
    console.error(error)
    res.status(500).send('Somethign went wrong. Please try again later.')
  }
})

router.post("", async (req, res) => {
  try {
    req.body.owner = req.session.user._id;
    await Recipe.create(req.body);
    req.session.message = "Recipe successfully created.";
    res.redirect("/recipes");
  } catch (err) {
    req.session.message = err.message;
    res.redirect("/recipes");
  }
});

router.put("/:recipeId", isSignedIn, async (req,res) => {
  try {
    const recipeId = req.params.recipeId;
    const recipeToUpdate = await Recipe.findById(recipeId);
    
    if (!recipeToUpdate.owner.equals(req.session.user._id)) {
      return res.status(403).send('You cannot update this recipe as it is not yours.')
    }

    await Recipe.findByIdAndUpdate(recipeId, req.body)
    res.redirect(`/recipes/${recipeId}`)
  }catch (error) {
    console.error(error)
    res.status(500).send('Something went wrong. Please try again later.')
  }
})

router.delete("/:recipeId", isSignedIn, async (req,res) => {
    try {
    // Find the recipe that's being deleted
    const recipeId = req.params.recipeId;
    const recipeToDelete = await Recipe.findById(recipeId);
    
    // Next, check that the signed in user (session user) is the owner of the listing
    if (!recipeToDelete.owner.equals(req.session.user._id)) {
      return res.status(403).send('You cannot delete this recipe as it is not yours.')
    }

    // Delete the recipe
    await Recipe.findByIdAndDelete(recipeId);

    // Add flash message to session
    res.redirect('/recipes')
  } catch (error) {
    console.error(error)
    res.status(500).send('Something went wrong. Please try again later.')
  }
})






export default router