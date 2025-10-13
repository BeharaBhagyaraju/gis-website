import express from 'express';
import {protect , isManager } from '../middleware/auth.js';
import {
    createProject,
    assignSurveyorsToProject,
    getProjectSurveyors
} from '../controllers/project.controller.js';

const router = express.Router();

router.post('/', protect, isManager, createProject);
router.post('/:projectId/surveyors', protect, isManager, assignSurveyorsToProject);
router.get('/:projectId/surveyors', protect, getProjectSurveyors);

export default router;
