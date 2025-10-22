import express from 'express';
import {protect , isManager, iseveryone } from '../middleware/auth.js';
import {
    createProject,
    assignSurveyorsToProject,
    getProjectSurveyors ,
    getProjectsByManager ,
    getProjectDetails,
    getAssignedProjects
} from '../controllers/project.controller.js';

const router = express.Router();

router.post('/create', protect, isManager, createProject);
router.post('/:projectId/surveyors', protect, isManager, assignSurveyorsToProject);
router.get('/:projectId/surveyors', protect, getProjectSurveyors);
router.get("/myprojects", protect,iseveryone, getAssignedProjects); 
router.get("/:managerId/projects", protect, isManager, getProjectsByManager);
router.get("/:projectId", protect,isManager, getProjectDetails);


export default router;
