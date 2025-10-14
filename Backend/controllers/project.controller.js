import { Project } from "../models/project.model.js";
import User from "../models/user.model.js";
import { Gadget } from "../models/gadget.model.js";

// Manager creates a project
export const createProject = async (req, res) => {
  try {
    console.log("Request body:", req.body);
    const { name, startDate, deadline } = req.body;

    // Only managers can create projects
    if (req.user.role !== "manager") {
      return res.status(403).json({ message: "Access denied" });
    }

    const project = await Project.create({
      name,
      startDate,
      deadline,
      assignedManager: req.user._id,
      assignedSurveyors: [], // ✅ correct field name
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

// Assign surveyors to project
export const assignSurveyorsToProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { surveyorIds } = req.body; // array of surveyor IDs

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // ✅ Use correct field name from schema: assignedManager
    if (project.assignedManager.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "Access denied. Only the assigned manager can assign surveyors." });
    }

    // ✅ Use correct field name: assignedSurveyors
    surveyorIds.forEach((id) => {
      if (!project.assignedSurveyors.includes(id)) {
        project.assignedSurveyors.push(id);
      }
    });

    await project.save();

    // Optional: populate for clarity in response
    const updatedProject = await Project.findById(projectId)
      .populate("assignedManager", "name email")
      .populate("assignedSurveyors", "name email role");

    res.status(200).json({
      success: true,
      message: "Surveyors assigned successfully",
      project: updatedProject,
    });
  } catch (err) {
    console.error("Error assigning surveyors:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ✅ Get all surveyors assigned to a project
export const getProjectSurveyors = async (req, res) => {
  try {
    const { projectId } = req.params;

    // ✅ Corrected populate field
    const project = await Project.findById(projectId).populate("assignedSurveyors", "-password");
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



// Get all projects (role-based access)
export const getAllProjects = async (req, res) => {
  try {
    let projects;

    if (req.user.role === "superadmin") {
      // Superadmin can view all projects
      projects = await Project.find()
        .populate("assignedManager", "name email role")
        .populate("assignedSurveyors", "name email role")
        .populate("assignedGadgets.gadget", "name status");
    } 
    else if (req.user.role === "manager") {
      // Manager can view only their own projects
      projects = await Project.find({ assignedManager: req.user._id })
        .populate("assignedManager", "name email role")
        .populate("assignedSurveyors", "name email role")
        .populate("assignedGadgets.gadget", "name status");
    } 
    else if (req.user.role === "surveyor") {
      // Surveyor can view only projects they’re assigned to
      projects = await Project.find({ assignedSurveyors: req.user._id })
        .populate("assignedManager", "name email role")
        .populate("assignedSurveyors", "name email role")
        .populate("assignedGadgets.gadget", "name status");
    } 
    else {
      return res.status(403).json({ message: "Access denied" });
    }

    res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (err) {
    console.error("Error fetching projects:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

//update the surveyors from the project 
  
export const updateSurveyorsInProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { surveyorId, action } = req.body; 
    // action = "add" or "remove"

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // Check manager authorization
    if (project.assignedManager.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Access denied. Only the assigned manager can modify surveyors." });
    }

    if (action === "add") {
      // Add only if not already assigned
      if (!project.assignedSurveyors.includes(surveyorId)) {
        project.assignedSurveyors.push(surveyorId);
      } else {
        return res.status(400).json({ message: "Surveyor already assigned to this project." });
      }
    } 
    else if (action === "remove") {
      // Remove surveyor
      project.assignedSurveyors = project.assignedSurveyors.filter(
        (id) => id.toString() !== surveyorId
      );
    } 
    else {
      return res.status(400).json({ message: "Invalid action. Use 'add' or 'remove'." });
    }

    await project.save();

    const updatedProject = await Project.findById(projectId)
      .populate("assignedManager", "name email")
      .populate("assignedSurveyors", "name email role");

    res.status(200).json({
      success: true,
      message:
        action === "add"
          ? "Surveyor added successfully"
          : "Surveyor removed successfully",
      project: updatedProject,
    });
  } catch (err) {
    console.error("Error updating surveyors:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


//update the project details

export const updateProjectDetails = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { name, startDate, deadline } = req.body;

    // Find project
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    // Only assigned manager can update
    if (project.assignedManager.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Access denied. Only the assigned manager can update this project.",
      });
    }

    // Update fields only if provided
    if (name) project.name = name;
    if (startDate) project.startDate = startDate;
    if (deadline) project.deadline = deadline;

    await project.save();

    const updatedProject = await Project.findById(projectId)
      .populate("assignedManager", "name email")
      .populate("assignedSurveyors", "name email role");

    res.status(200).json({
      success: true,
      message: "Project details updated successfully",
      project: updatedProject,
    });
  } catch (err) {
    console.error("Error updating project:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


//delete the project only by the super admin

export const deleteProject = async (req, res) => {
  try {
    const { projectId } = req.params;

    // Find project by ID
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // Only assigned manager or superadmin can delete
    if (
      project.assignedManager.toString() !== req.user._id.toString() &&
      req.user.role !== "superadmin"
    ) {
      return res
        .status(403)
        .json({ message: "Access denied. Only the manager who created this project can delete it." });
    }

    // Delete the project
    await Project.findByIdAndDelete(projectId);

    res.status(200).json({
      success: true,
      message: "Project deleted successfully.",
    });
  } catch (err) {
    console.error("Error deleting project:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
