import { Project } from "../models/project.model.js";
import User from "../models/user.model.js";
import { Notification } from "../models/notifications.model.js";
import { Gadget } from "../models/gadget.model.js";
import { Request } from "../models/cartRequest.model.js";
import mongoose from "mongoose";
// Manager creates a project
export const createProject = async (req, res) => {
  try {
    const { name, startDate, deadline, description } = req.body;

    if (req.user.role !== "manager") {
      return res.status(403).json({ message: "Access denied" });
    }

    const project = await Project.create({
      name,
      startDate,
      deadline,
      description: description || "",
      assignedManager: req.user._id,
      assignedSurveyors: [],
      status: "not_started",          // ✅ Default project status
      approvalStatus: "pending",  // ✅ Default approval status
      remarks: "Project created and awaiting approval."
    });

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      project,
    });
  } catch (err) {
    console.error("Error creating project:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const assignSurveyorsToProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { surveyorIds } = req.body; // Array of surveyor IDs

    const project = await Project.findById(projectId);
    if (!project) {
      return res
        .status(404)
        .json({ success: false, message: "Project not found" });
    }

    // ✅ Step 1: Merge old + new surveyors (avoid duplicates)
    const updatedSurveyors = [
      ...new Set([...project.assignedSurveyors.map(String), ...surveyorIds]),
    ];

    project.assignedSurveyors = updatedSurveyors;
    await project.save();

    // ✅ Step 2: Remove this project from users who no longer have it
    await User.updateMany(
      { assignedProjects: projectId },
      { $pull: { assignedProjects: projectId } }
    );

    // ✅ Step 3: Add this project to all assigned surveyors (avoid duplicates)
    await User.updateMany(
      { _id: { $in: updatedSurveyors } },
      { $addToSet: { assignedProjects: projectId } }
    );

    // ✅ Step 4: Populate and return updated project
    const updatedProject = await Project.findById(projectId).populate(
      "assignedSurveyors",
      "name email"
    );

    res.status(200).json({
      success: true,
      message: "Surveyors assigned to project successfully",
      project: updatedProject,
    });
  } catch (error) {
    console.error("Error assigning surveyors:", error);
    res.status(500).json({
      success: false,
      message: "Server error while assigning surveyors",
    });
  }
};

// Get all surveyors assigned to a project
export const getProjectSurveyors = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId).populate(
      "assignedSurveyors",
      "-password"
    );
    if (!project) return res.status(404).json({ message: "Project not found" });

    res.status(200).json({
      success: true,
      surveyors: project.assignedSurveyors,
    });
  } catch (err) {
    console.error("Error fetching project surveyors:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getProjectsByManager = async (req, res) => {
  try {
    const { managerId } = req.params;
    const projects = await Project.find({ assignedManager: managerId });

    if (!projects || projects.length === 0) {
      // ✅ Return success true, but an empty array (not 404)
      return res.status(200).json({
        success: true,
        projects: [],
        message: "No projects found for this manager",
      });
    }

    res.status(200).json({
      success: true,
      projects,
    });
  } catch (error) {
    console.error("Error fetching projects:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching projects",
      error: error.message,
    });
  }
};


export const getProjectDetails = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await Project.findById(projectId)
      .populate("assignedSurveyors", "-password")
      .populate("assignedGadgets.gadget");

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    console.error("Error fetching project details:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching project details",
      error: error.message,
    });
  }
};

//getting the projects which are assigned to surveyor

export const getAssignedProjects = async (req, res) => {
  try {
    const surveyorId = req.user._id;

    // ✅ Step 1: Fetch surveyor details to get their assigned project IDs
    const surveyor = await User.findById(surveyorId).populate({
      path: "assignedProjects",
      select: "name description startDate deadline assignedManager status",
      populate: {
        path: "assignedManager",
        select: "name email",
      },
    });

    if (!surveyor || surveyor.assignedProjects.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No projects assigned to you yet.",
      });
    }

    // ✅ Step 2: Return populated projects
    res.status(200).json({
      success: true,
      projects: surveyor.assignedProjects,
    });
  } catch (err) {
    console.error("Error fetching assigned projects:", err);
    res.status(500).json({
      success: false,
      message: "Server error while fetching projects",
    });
  }
};

export const approveProject = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId)
      .populate("assignedSurveyors", "name email")
      .populate("assignedGadgets.gadget", "name");

    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    // If already approved or in progress, just return
    if (["approved", "in_progress"].includes(project.status)) {
      return res.status(200).json({
        success: true,
        message: "Project already approved or active",
        project,
      });
    }

    // ✅ Only change project status — do NOT reassign gadgets
    project.status = "in_progress";
    project.approvalStatus = "approved";
    project.remarks = "Project approved and started.";
    project.totalGadgets = project.assignedGadgets.length;
    await project.save();

    // 📨 Notify all surveyors
    for (const surveyor of project.assignedSurveyors) {
      await Notification.create({
        user: surveyor._id,
        message: `Project "${project.name}" has been approved and started.`,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project approved successfully.",
      project,
    });
  } catch (error) {
    console.error("Error approving project:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};



export const markPendingProject = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    if (project.status === "on_hold") {
      return res.status(400).json({
        success: false,
        message: "Project is already on hold.",
      });
    }

    project.status = "on_hold";
    project.approvalStatus = "on_hold";
    project.remarks = "Project put on hold by manager.";
    await project.save();

    // 📨 Notify assigned surveyors
    for (const surveyorId of project.assignedSurveyors) {
      await Notification.create({
        user: surveyorId,
        message: `Project "${project.name}" has been put on hold.`,
      });
    }

    res.status(200).json({
      success: true,
      message: "Project put on hold successfully.",
      project,
    });
  } catch (error) {
    console.error("Error holding project:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


// ✅ Resume Project
export const resumeProject = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    if (project.status !== "on_hold") {
      return res.status(400).json({
        success: false,
        message: "Project is not on hold.",
      });
    }

    project.status = "in_progress";
    project.approvalStatus = "approved";
    project.remarks = "Project resumed by manager.";
    await project.save();

    // 📨 Notify assigned surveyors
    for (const surveyorId of project.assignedSurveyors) {
      await Notification.create({
        user: surveyorId,
        message: `Project "${project.name}" has been resumed.`,
      });
    }

    res.status(200).json({
      success: true,
      message: "Project resumed successfully.",
      project,
    });
  } catch (error) {
    console.error("Error resuming project:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


export const rejectProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { reason } = req.body;

    const project = await Project.findById(projectId).populate("assignedManager");
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (req.user.role !== "manager" ||
      project.assignedManager._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Access denied" });
    }

    project.approvalStatus = "rejected";
    project.status = "on_hold";
    project.remarks = reason || "Project rejected by manager.";
    await project.save();

    res.status(200).json({
      success: true,
      message: "Project rejected successfully",
      project,
    });
  } catch (error) {
    console.error("Error rejecting project:", error);
    res.status(500).json({ message: "Server error" });
  }
};