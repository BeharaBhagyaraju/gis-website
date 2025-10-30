import { Request } from "../models/cartRequest.model.js";
import { Cart } from "../models/cart.model.js";
import { Notification } from "../models/notifications.model.js";
import { Gadget } from "../models/gadget.model.js";
import User from "../models/user.model.js";
import { Project } from "../models/project.model.js";
import dotenv from "dotenv";
dotenv.config();
// 🟢 Surveyor submits a request (with project selection)
export const submitRequest = async (req, res) => {
  try {
    const surveyorId = req.user._id;
    const { items } = req.body; // Array: [{ gadgetId, quantity, projectId }, ...]

    if (!items || items.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "No items provided" });
    }

    // Fetch the surveyor's cart
    const cart = await Cart.findOne({ surveyor: surveyorId }).populate(
      "items.gadget"
    );
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: "Cart is empty" });
    }

    // Prepare requests grouped by project
    const requestsToCreate = {};

    for (const item of items) {
      const cartItem = cart.items.find(
        (ci) => ci.gadget._id.toString() === item.gadgetId
      );
      if (!cartItem) continue;

      // Fetch project and check if surveyor is assigned
      const project = await Project.findOne({
        _id: item.projectId,
        assignedSurveyors: surveyorId,
      });
      if (!project) {
        return res.status(403).json({
          success: false,
          message: `You are not assigned to project with ID ${item.projectId}`,
        });
      }

      // Check stock availability
      if (cartItem.quantity > cartItem.gadget.availableQuantity) {
        return res.status(400).json({
          success: false,
          message: `Requested quantity for ${cartItem.gadget.name} exceeds available quantity (${cartItem.gadget.availableQuantity})`,
        });
      }

      // Initialize request for this project
      if (!requestsToCreate[item.projectId]) {
        requestsToCreate[item.projectId] = {
          surveyor: surveyorId,
          project: project._id,
          manager: project.assignedManager,
          items: [],
          status: "pending",
        };
      }

      requestsToCreate[item.projectId].items.push({
        gadget: cartItem.gadget._id,
        quantity: cartItem.quantity,
      });
    }

    // Save all requests
    const createdRequests = [];
    for (const reqData of Object.values(requestsToCreate)) {
      const request = await Request.create(reqData);
      createdRequests.push(request);

      // ✅ Do NOT modify gadget quantity yet — wait for manager approval

      // Notify the assigned manager
      const project = await Project.findById(reqData.project).populate(
        "assignedManager"
      );
      if (project && project.assignedManager) {
        await Notification.create({
          user: project.assignedManager._id,
          message: `Surveyor ${req.user.name} submitted a new gadget request for project "${project.name}".`,
        });
      } else {
        console.warn(`No assigned manager found for project ${project?._id}`);
      }
    }

    // Clear cart
    cart.items = [];
    await cart.save();

    res.status(201).json({
      success: true,
      message: "Requests submitted successfully",
      requests: createdRequests,
    });
  } catch (err) {
    console.error("Error submitting request:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// 🟡 Manager handles (approve/reject)
export const handleRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { action, note } = req.body;

    const request = await Request.findById(requestId)
      .populate("items.gadget surveyor project");

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    if (request.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Request already processed",
      });
    }

    if (action === "approve") {
      request.status = "approved";

      // ✅ Assign gadgets to surveyor AND project
      for (const item of request.items) {
        const gadget = await Gadget.findById(item.gadget._id);
        if (!gadget) continue;

        // ---- Update gadget’s assignedDetails ----
        const existing = gadget.assignedDetails.find(
          (a) => a.surveyor.toString() === request.surveyor._id.toString()
        );

        if (existing) {
          existing.quantity += item.quantity;
          existing.assignedBy = req.user._id;
          existing.assignedAt = new Date();
        } else {
          gadget.assignedDetails.push({
            surveyor: request.surveyor._id,
            quantity: item.quantity,
            assignedBy: req.user._id,
            assignedAt: new Date(),
          });
        }

        // ---- Update gadget availability ----
        gadget.availableQuantity -= item.quantity;
        if (gadget.availableQuantity <= 0) gadget.status = "assigned";
        await gadget.save();

        // ---- Update surveyor’s assignedGadgets ----
        await User.findByIdAndUpdate(
          request.surveyor._id,
          {
            $push: {
              assignedGadgets: {
                gadget: gadget._id,
                project: request.project._id,
                quantity: item.quantity,
              },
            },
          },
          { new: true }
        );

        // ---- ✅ Update project’s assignedGadgets ----
        await Project.findByIdAndUpdate(
          request.project._id,
          {
            $push: {
              assignedGadgets: {
                gadget: gadget._id,
                surveyor: request.surveyor._id,
                quantity: item.quantity,
              },
            },
          },
          { new: true }
        );
      }

      // ✅ Notify surveyor
      await Notification.create({
        user: request.surveyor._id,
        message: `Your gadget request for project "${request.project.name}" has been approved.`,
      });

      // ✅ Also notify the project manager about the update
      if (request.project.assignedManager) {
        await Notification.create({
          user: request.project.assignedManager,
          message: `Surveyor ${request.surveyor.name} was assigned gadgets for project "${request.project.name}".`,
        });
      }
    } else if (action === "reject") {
      request.status = "rejected";
      request.managerNote = note || "Request rejected by manager.";

      // ✅ Notify surveyor
      await Notification.create({
        user: request.surveyor._id,
        message: `Your request for project "${request.project.name}" was rejected. Note: ${request.managerNote}`,
      });
    }

    await request.save();

    res.status(200).json({
      success: true,
      message: `Request ${request.status}`,
      request,
    });
  } catch (err) {
    console.error("Error handling request:", err);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


// 🔵 Get requests (for notifications)

export const getRequests = async (req, res) => {
  try {
    let requests;

    if (req.user.role === "manager") {
      // Manager — group by project
      requests = await Request.find()
        .populate("surveyor", "name email")
        .populate({
          path: "items.gadget",
          select: "name serialNumber availableQuantity",
        })
        // populate project with name + approval/status so frontend can show persisted state
        .populate("project", "name approvalStatus status");

      const grouped = {};
      requests.forEach((reqItem) => {
        if (!reqItem.project) return;

        const projId = reqItem.project._id.toString();
        if (!grouped[projId]) {
          grouped[projId] = {
            projectId: projId,
            projectName: reqItem.project.name,
            approvalStatus: reqItem.project.approvalStatus || "pending",
            status: reqItem.project.status || "not_started",
            requests: [],
          };
        }

        grouped[projId].requests.push({
          requestId: reqItem._id,
          surveyorName: reqItem.surveyor?.name || "Unknown",
          items: reqItem.items.map((i) => ({
            gadgetName: i.gadget?.name || "Unknown",
            serialNumber: i.gadget?.serialNumber || "N/A",
            quantity: i.quantity,
          })),
          status: reqItem.status,
          managerNote: reqItem.managerNote || null,
          createdAt: reqItem.createdAt,
        });
      });

      return res.status(200).json({ success: true, projects: Object.values(grouped) });
    } else {
      // Surveyor — show own requests
      requests = await Request.find({ surveyor: req.user._id })
        .populate({
          path: "items.gadget",
          select: "name serialNumber availableQuantity",
        })
        .populate("project", "name assignedManager")
        .populate("manager", "name email");

      const formatted = requests.map((reqItem) => ({
        _id: reqItem._id,
        managerName:
          reqItem.project?.assignedManager?.name ||
          reqItem.manager?.name ||
          "Unknown",
        items: reqItem.items.map((i) => ({
          gadgetName: i.gadget?.name || "Unknown",
          quantity: i.quantity,
        })),
        projectName: reqItem.project?.name || "Unknown Project",
        status: reqItem.status,
        managerNote: reqItem.managerNote || null,
        createdAt: reqItem.createdAt,
      }));

      return res.status(200).json({ success: true, requests: formatted });
    }
  } catch (err) {
    console.error("Error fetching requests:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
