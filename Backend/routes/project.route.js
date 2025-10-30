import express from 'express';
import {protect , isManager, iseveryone } from '../middleware/auth.js';
import {
    createProject,
    assignSurveyorsToProject,
    getProjectSurveyors ,
    getProjectsByManager ,
    getProjectDetails,
    getAssignedProjects ,
    approveProject,
    resumeProject,
    markPendingProject,
    rejectProject
} from '../controllers/project.controller.js';

const router = express.Router();

router.post('/create', protect, isManager, createProject);
router.post('/:projectId/surveyors', protect, isManager, assignSurveyorsToProject);
router.get('/:projectId/surveyors', protect, getProjectSurveyors);
router.get("/myprojects", protect,iseveryone, getAssignedProjects); 
router.get("/:managerId/projects", protect, isManager, getProjectsByManager);
router.get("/:projectId", protect,isManager, getProjectDetails);
router.put("/:projectId/approve", protect, isManager, approveProject);
router.put("/:projectId/pending", protect, isManager, markPendingProject);
router.put("/:projectId/resume", protect, isManager, resumeProject);
router.put("/:projectId/reject", protect, isManager, rejectProject);


export default router;
