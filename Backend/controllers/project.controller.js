import {Project} from "../models/project.model.js";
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
      description: req.body.description || "",
      assignedManager: req.user._id,
      assignedSurveyors: [], // initially empty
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
    if (!project) return res.status(404).json({ message: "Project not found" });

    // Only manager who created project can assign
    if (project.assignedManager.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Access denied" });
    }

    // Add surveyors without duplicates
    surveyorIds.forEach((id) => {
      if (!project.assignedSurveyors.includes(id)) project.assignedSurveyors.push(id);
    });

    await project.save();

    res.status(200).json({
      success: true,
      message: "Surveyors assigned successfully",
      project,
    });
  } catch (err) {
    console.error("Error assigning surveyors:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


// Get all surveyors assigned to a project
export const getProjectSurveyors = async (req, res) => {
  try {
    const { projectId } = req.params;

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


export const getProjectsByManager = async (req, res) => {
  try {
    const { managerId } = req.params; // or from req.user._id if you’re using JWT middleware

    const projects = await Project.find({ assignedManager: managerId })
      .populate("assignedSurveyors", "name email ") // populate surveyor names/emails
      .sort({ createdAt: -1 });

    if (!projects || projects.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No projects found for this manager",
      });
    }

    res.status(200).json({
      success: true,
      count: projects.length,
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

    // Use correct model name (Project) and optionally populate surveyors and gadgets
    const project = await Project.findById(projectId)
      .populate("assignedSurveyors", "-password") // surveyors details without password
      .populate("assignedGadgets.gadget"); // populate gadget info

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

