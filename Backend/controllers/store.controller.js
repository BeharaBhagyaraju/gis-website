import { Category } from "../models/category.model.js";
import { Gadget } from "../models/gadget.model.js";
import User from "../models/user.model.js";
//for getting all the items in the store
export const getStore = async (req, res) => {
  try {
    const store = await Category.find().populate("subCategories.gadgets");
    res.status(200).json({
      success: true,
      message: "Store fetched successfully",
      store,
    });
  } catch (err) {
    console.error("Error fetching store:", err);
    res.status(500).json({ success: false, message: "Failed to fetch store" });
  }
};

//fetch the gadgets from the store by using categories and subcategories

export const getGadetsByCategory = async (req, res) => {
  try {
    const { categoryId, subCategoryName } = req.params;

    const category = await Category.findById(categoryId).populate(
      "subCategories.gadgets"
    );
    if (!category) {
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });
    }

    const subCategory = category.subCategories.find(
      (sub) => sub.name.toLowerCase() === subCategoryName.toLowerCase()
    );
    if (!subCategory) {
      return res
        .status(404)
        .json({ success: false, message: "Subcategory not found" });
    }

    res.status(200).json({
      success: true,
      message: "Gadgets fetched successfully",
      gadgets: subCategory.gadgets, // already populated
    });
  } catch (err) {
    console.error("Error fetching gadgets:", err);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch gadgets" });
  }
};

//adding the categories into the store

export const addCategory = async (req, res) => {
  try {
    const { name, subCategories } = req.body;

    if (!name) {
      return res
        .status(400)
        .json({ success: false, message: "Category name is required" });
    }

    // Check if category already exists
    const existing = await Category.findOne({ name });
    if (existing) {
      return res
        .status(400)
        .json({ success: false, message: "Category already exists" });
    }

    // Create category with optional subcategories
    const category = new Category({
      name,
      subCategories: subCategories || [],
    });

    await category.save();

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      category,
    });
  } catch (err) {
    console.error("Error adding category:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

//adding sub categories into the store

export const addSubCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { name } = req.body;

    if (!name) {
      return res
        .status(400)
        .json({ success: false, message: "Subcategory name is required" });
    }

    // Find category
    const category = await Category.findById(categoryId);
    console.log(category);
    if (!category) {
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });
    }

    // Check if subcategory already exists
    const existingSub = category.subCategories.find(
      (sub) => sub.name.toLowerCase() === name.toLowerCase()
    );
    if (existingSub) {
      return res
        .status(400)
        .json({ success: false, message: "Subcategory already exists" });
    }
    category.subCategories.push({ name });
    await category.save();

    res.status(201).json({
      success: true,
      message: "Subcategory added successfully",
      category,
    });
  } catch (err) {
    console.error("Error adding subcategory:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

//getting all the categories in the store

export const getAllCategories = async (req, res) => {
  const categories = await Category.find().populate("subCategories.gadgets");
  if (!categories) {
    return res.status(404).json({ message: "No categories found" });
  }
  res.status(200).json(categories);
};

//adding the new category by using the category id

export const addGadget = async (req, res) => {
  try {
    const { categoryId, subCategoryName } = req.params;
    const { name, serialNumber, totalQuantity } = req.body;

    if (!name || !serialNumber) {
      return res.status(400).json({
        success: false,
        message: "Gadget name and serial number are required",
      });
    }

    // Create new gadget
    const newGadget = await Gadget.create({
      name,
      serialNumber: serialNumber,
      category: categoryId,
      subCategory: subCategoryName,
      totalQuantity: totalQuantity || 1,
      availableQuantity: totalQuantity || 1,
    });

    // Find category and push gadget into the correct subcategory
    const category = await Category.findById(categoryId);
    if (!category) {
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });
    }

    const subCategory = category.subCategories.find(
      (sub) => sub.name.toLowerCase() === subCategoryName.toLowerCase()
    );
    if (!subCategory) {
      return res
        .status(404)
        .json({ success: false, message: "Subcategory not found" });
    }

    subCategory.gadgets.push(newGadget._id);
    await category.save();

    res.status(201).json({
      success: true,
      message: "Gadget added successfully",
      gadget: newGadget,
    });
  } catch (err) {
    console.error("Error adding gadget:", err);
    res.status(500).json({ success: false, message: "Failed to add gadget" });
  }
};

export const getAllGadgets = async (req, res) => {
  try {
    const gadgets = await Gadget.find()
      .populate("category", "name")
      .populate("subCategory", "name")
      .sort({ createdAt: -1 });

    res.status(200).json(gadgets);
  } catch (err) {
    console.error("Error fetching gadgets:", err);
    res.status(500).json({ message: "Error fetching gadgets" });
  }
};

export const getGadgetById = async (req, res) => {
  try {
    const { id } = req.params;
    const gadget = await Gadget.findById(id)
      .populate("category", "name")
      .populate("subCategory", "name");

    if (!gadget) {
      return res.status(404).json({ message: "Gadget not found" });
    }

    res.status(200).json(gadget);
  } catch (err) {
    console.error("Error fetching gadget details:", err);
    res.status(500).json({ message: "Error fetching gadget details" });
  }
};

//this is for removing the gadget from the store

export const removeGadget = async (req, res) => {
  try {
    const { gadgetId } = req.params;

    // Find the gadget first
    const gadget = await Gadget.findById(gadgetId);
    if (!gadget) {
      return res
        .status(404)
        .json({ success: false, message: "Gadget not found" });
    }

    // Remove this gadget from all users' assignedGadgets arrays
    for (const detail of gadget.assignedDetails) {
      await User.updateMany(
        { _id: detail.surveyor },
        { $pull: { assignedGadgets: { gadget: gadget._id } } }
      );
    }

    // Delete the gadget itself
    await gadget.deleteOne();

    // Remove the gadget from category subCategories if applicable
    await Category.updateOne(
      { "subCategories.gadgets": gadgetId },
      { $pull: { "subCategories.$.gadgets": gadgetId } }
    );

    res.status(200).json({
      success: true,
      message: "Gadget removed successfully",
      gadgetId,
    });
  } catch (err) {
    console.error("Error removing gadget:", err);
    res
      .status(500)
      .json({ success: false, message: "Failed to remove gadget" });
  }
};
