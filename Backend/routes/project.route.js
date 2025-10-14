import express from 'express';
import {protect , isManager } from '../middleware/auth.js';
import {
    createProject,
    assignSurveyorsToProject,
    getProjectSurveyors ,
    deleteProject ,
    getAllProjects ,
    updateSurveyorsInProject ,
    updateProjectDetails
} from '../controllers/project.controller.js';

const router = express.Router();

router.post('/', protect, isManager, createProject);
router.post('/:projectId/surveyors', protect, isManager, assignSurveyorsToProject);
router.get('/:projectId/surveyors', protect, getProjectSurveyors);
router.get('/all', protect, getAllProjects);
router.put('/:projectId/update', protect, isManager, updateSurveyorsInProject);
router.put('/:projectId/update-details', protect, isManager, updateProjectDetails);
router.delete('/:projectId', protect, isManager, deleteProject);


export default router;


