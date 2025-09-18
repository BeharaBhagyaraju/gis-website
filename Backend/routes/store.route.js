import express from "express";
import { addGadget, removeGadget , getStore , addCategory,addSubCategory } from "../controllers/store.controller.js";
import { protect, isManager } from "../middleware/auth.js";


const router = express.Router();


// Manager: View store
router.get("/all", protect, isManager, getStore);

//add a category

router.post("/add-category", protect, isManager, addCategory);

//adding the new subcategory by using the category id
router.post("/:categoryid/add-subcategory", protect, isManager, addSubCategory); 

// Manager: Add gadget
router.post("/:categoryId/:subCategoryName/add",protect,isManager,addGadget);

// Manager: Remove gadget
router.delete("/:categoryId/:subCategoryName/:gadgetId/remove",protect,isManager,removeGadget);

export default router;