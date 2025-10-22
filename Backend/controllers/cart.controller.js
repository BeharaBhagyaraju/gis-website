import { Cart } from "../models/cart.model.js";
import { Gadget } from "../models/gadget.model.js";

// Add item to cart
export const addToCart = async (req, res) => {
  try {
    const surveyorId = req.user._id;
    const { gadgetId, quantity = 1 } = req.body;

    const gadget = await Gadget.findById(gadgetId);
    if (!gadget) {
      return res.status(404).json({ success: false, message: "Gadget not found" });
    }

    if (quantity > gadget.availableQuantity) {
      return res.status(400).json({
        success: false,
        message: `Cannot add more than available quantity (${gadget.availableQuantity})`,
      });
    }

    let cart = await Cart.findOne({ surveyor: surveyorId });
    if (!cart) cart = new Cart({ surveyor: surveyorId, items: [] });

    const existingItem = cart.items.find(item => item.gadget.toString() === gadgetId);
    if (existingItem) {
      if (existingItem.quantity + quantity > gadget.availableQuantity) {
        return res.status(400).json({
          success: false,
          message: `Cannot add more than available quantity (${gadget.availableQuantity})`,
        });
      }
      existingItem.quantity += quantity;
    } else {
      cart.items.push({ gadget: gadgetId, quantity });
    }

    await cart.save();
    const populatedCart = await Cart.findById(cart._id).populate("items.gadget");
    res.status(200).json({ success: true, message: "Item added to cart", cart: populatedCart });
  } catch (err) {
    console.error("Error adding to cart:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

//  Get cart
export const getCart = async (req, res) => {
  try {
    const surveyorId = req.user._id;
    const cart = await Cart.findOne({ surveyor: surveyorId }).populate("items.gadget");

    if (!cart) {
      return res.status(200).json({ success: true, cart: { items: [] } });
    }

    res.status(200).json({ success: true, cart });
  } catch (err) {
    console.error("Error fetching cart:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

//  Remove item from cart
export const removeFromCart = async (req, res) => {
  try {
    const surveyorId = req.user._id;
    const { gadgetId } = req.params;

    const cart = await Cart.findOne({ surveyor: surveyorId }).populate("items.gadget");
    if (!cart) {
      return res.status(404).json({ success: false, message: "Cart not found" });
    }

    const item = cart.items.find((item) => {
      if (item.gadget._id) {
        // populated
        return item.gadget._id.toString() === gadgetId;
      }
      // unpopulated fallback
      return item.gadget.toString() === gadgetId;
    });

    if (!item) {
      return res.status(404).json({ success: false, message: "Item not found in cart" });
    }

    if (item.quantity > 1) {
      item.quantity -= 1;
    } else {
      cart.items = cart.items.filter((i) => {
        if (i.gadget._id) return i.gadget._id.toString() !== gadgetId;
        return i.gadget.toString() !== gadgetId;
      });
    }

    await cart.save();

    // populate updated cart
    const populatedCart = await Cart.findById(cart._id).populate("items.gadget");

    res.status(200).json({ success: true, message: "Item removed from cart", cart: populatedCart });
  } catch (err) {
    console.error("Error removing from cart:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};



//remove  gadjet from the cart
// Directly delete item from cart
export const deleteFromCart = async (req, res) => {
  try {
    const surveyorId = req.user._id;
    const { gadgetId } = req.params;

    const cart = await Cart.findOne({ surveyor: surveyorId });
    if (!cart) {
      return res.status(404).json({ success: false, message: "Cart not found" });
    }

    cart.items = cart.items.filter(item => item.gadget.toString() !== gadgetId);
    await cart.save();

    res.status(200).json({ success: true, message: "Item deleted completely", cart });
  } catch (err) {
    console.error("Error deleting from cart:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


//  Clear cart
export const clearCart = async (req, res) => {
  try {
    const surveyorId = req.user._id;
    let cart = await Cart.findOne({ surveyor: surveyorId });

    if (!cart) {
      return res.status(404).json({ success: false, message: "Cart not found" });
    }

    cart.items = [];
    await cart.save();

    res.status(200).json({ success: true, message: "Cart cleared", cart });
  } catch (err) {
    console.error("Error clearing cart:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
