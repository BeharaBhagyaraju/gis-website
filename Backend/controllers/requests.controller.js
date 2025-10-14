import { Request } from "../models/cartRequest.model.js";
import { Cart } from "../models/cart.model.js";
import { Notification } from "../models/notifications.model.js";
import { Gadget } from "../models/gadget.model.js";
import dotenv from "dotenv";
dotenv.config();

// surveyors requests....

export const submitRequest = async (req, res) => {
  try {
    const surveyorId = req.user._id;

    // Get surveyor's cart
    const cart = await Cart.findOne({ surveyor: surveyorId }).populate(
      "items.gadget"
    );
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: "Cart is empty" });
    }

    // Create request from cart items
    const request = await Request.create({
      surveyor: surveyorId,
      items: cart.items.map((item) => ({
        gadget: item.gadget._id,
        quantity: item.quantity,
      })),
    });

    // Clear cart after submitting request
    cart.items = [];
    await cart.save();

    // Notify manager
    const managers = await User.find({ role: "manager" });
    for (const manager of managers) {
      await Notification.create({
        user: manager._id,
        message: `Surveyor ${req.user.name} submitted a request for approval.`,
      });
    }

    res
      .status(201)
      .json({ success: true, message: "Request submitted", request });
  } catch (err) {
    console.error("Error submitting request:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

//manager request handling..

export const handleRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { action, note } = req.body; // action = "approve" or "reject"

    const request = await Request.findById(requestId).populate(
      "items.gadget surveyor"
    );
    if (!request) {
      return res
        .status(404)
        .json({ success: false, message: "Request not found" });
    }

    if (request.status !== "pending") {
      return res
        .status(400)
        .json({ success: false, message: "Request already processed" });
    }

    if (action === "approve") {
      request.status = "approved";

      // Update gadgets -> assign to surveyor
      for (const item of request.items) {
        await Gadget.findByIdAndUpdate(item.gadget._id, {
          assignedTo: request.surveyor._id,
        });
      }

      // Notify surveyor
      await Notification.create({
        user: request.surveyor._id,
        message: `Your request has been approved by the manager.`,
      });
    } else if (action === "reject") {
      request.status = "rejected";
      request.managerNote = note || "Request rejected by manager.";

      // Notify surveyor
      await Notification.create({
        user: request.surveyor._id,
        message: `Your request was rejected: ${request.managerNote}`,
      });
    }

    await request.save();

    res
      .status(200)
      .json({ success: true, message: `Request ${request.status}`, request });
  } catch (err) {
    console.error("Error handling request:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

//getting requests to both the manager and the surveyor in the notification page

export const getRequests = async (req, res) => {
  try {
    let requests;

    if (req.user.role === "manager") {
      requests = await Request.find()
        .populate("surveyor", "name email") // populate name & email only
        .populate("items.gadget");
    } else {
      requests = await Request.find({ surveyor: req.user._id })
        .populate("surveyor", "name email") // populate surveyor here too
        .populate("items.gadget");
    }

    res.status(200).json({ success: true, requests });
  } catch (err) {
    console.error("Error fetching requests:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
