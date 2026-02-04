const express = require('express');
const router = express.Router();
const { 
  createProject, 
  getProjects, 
  getProjectById, 
  submitBid, 
  acceptBid,
  completeMilestone,
  markProjectCompleted,
  getClientProjects, 
  getFreelancerBids 
} = require('../controllers/projectController');

router.get('/client/:clientId', getClientProjects);
router.get('/freelancer/:freelancerId', getFreelancerBids);
router.post('/accept-bid/:id', acceptBid);
router.post('/:id/accept-bid', acceptBid);
router.post('/:id/milestones/:milestoneId/complete', completeMilestone);
router.post('/:id/complete', markProjectCompleted);
router.post('/', createProject);
router.get('/', getProjects);
router.get('/:id', getProjectById);
router.post('/:id/bid', submitBid);

module.exports = router;
