import express from "express";
import { addGadget,getAllGadgets,getGadgetById, removeGadget , getStore , addCategory, getAllCategories ,addSubCategory , getGadetsByCategory } from "../controllers/store.controller.js";
import { protect, isManager, iseveryone } from "../middleware/auth.js";


const router = express.Router();


// Manager & surveyor: View store
router.get("/all", protect, iseveryone, getStore);

//fetch the gadgets from the store by using  categories and subcategories

router.get("/:categoryId/:subCategoryName/all", protect, iseveryone, getGadetsByCategory);

//add a category

router.post("/add-category", protect, isManager, addCategory);


//getting all the categories
router.get("/categories/all", protect, iseveryone, getAllCategories);

//adding the new subcategory by using the category id
router.post("/:categoryId/add-subcategory", protect, isManager, addSubCategory); 

// Manager: Add gadget
router.post("/:categoryId/:subCategoryName/add",protect,isManager,addGadget);

// Manager: Get all gadgets
router.get("/gadgets/all", protect, isManager, getAllGadgets);

// Manager: Get gadget by ID
router.get("/gadgets/:id", protect, isManager, getGadgetById);

// Manager: Remove gadget
router.delete("/:gadgetId/remove",protect,isManager,removeGadget);

export default router;