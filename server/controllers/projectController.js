const mongoose = require('mongoose');
const Project = require('../models/Project');
const Payment = require('../models/Payment');
const Conversation = require('../models/Conversation');

// Create Project
exports.createProject = async (req, res) => {
  try {
    const { title, description, category, budget, deadline, requiredSkills, clientId } = req.body;
    if (!clientId || !mongoose.Types.ObjectId.isValid(clientId)) {
      return res.status(400).json({ message: 'Valid clientId is required' });
    }
    if (!requiredSkills) {
      return res.status(400).json({ message: 'requiredSkills is required' });
    }
    const skills = Array.isArray(requiredSkills)
      ? requiredSkills
      : requiredSkills.split(',').map(s => s.trim()).filter(Boolean);
    if (skills.length === 0) {
      return res.status(400).json({ message: 'requiredSkills must include at least one skill' });
    }
    const project = new Project({
      title,
      description,
      category,
      budget,
      deadline,
      requiredSkills: skills,
      client: clientId
    });
    await project.save();
    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Projects (Open)
exports.getProjects = async (req, res) => {
  try {
    const projects = await Project.find({ status: 'Open' }).populate('client', 'fullName');
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Project Details
exports.getProjectById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid project id' });
    }
    const project = await Project.findById(req.params.id).populate('client', 'fullName').populate('bids.freelancer', 'fullName');
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Submit a Bid
exports.submitBid = async (req, res) => {
  try {
    const { freelancerId, amount, proposal } = req.body;
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid project id' });
    }
    if (!freelancerId || !mongoose.Types.ObjectId.isValid(freelancerId)) {
      return res.status(400).json({ message: 'Valid freelancerId is required' });
    }
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    project.bids.push({ freelancer: freelancerId, amount, proposal });
    await project.save();
    res.json({ message: 'Bid submitted successfully', project });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Accept a Bid (Assign Freelancer)
exports.acceptBid = async (req, res) => {
  try {
    const { freelancerId } = req.body;
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid project id' });
    }
    if (!freelancerId || !mongoose.Types.ObjectId.isValid(freelancerId)) {
      return res.status(400).json({ message: 'Valid freelancerId is required' });
    }

    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const bid = project.bids.find(b => b.freelancer?.toString() === freelancerId);
    if (!bid) {
      return res.status(404).json({ message: 'Bid not found for this freelancer' });
    }

    project.assignedFreelancer = freelancerId;
    project.status = 'In Progress';
    project.bids.forEach(b => {
      b.status = b.freelancer?.toString() === freelancerId ? 'Accepted' : 'Rejected';
    });
    await project.save();

    let conversation = await Conversation.findOne({
      members: { $all: [project.client, freelancerId] }
    });
    if (!conversation) {
      conversation = await Conversation.create({
        members: [project.client, freelancerId]
      });
    }

    res.json({ message: 'Freelancer assigned', project, conversationId: conversation._id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Complete a Milestone (Freelancer)
exports.completeMilestone = async (req, res) => {
  try {
    const { freelancerId } = req.body;
    const { id, milestoneId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(milestoneId)) {
      return res.status(400).json({ message: 'Invalid project or milestone id' });
    }
    if (!freelancerId || !mongoose.Types.ObjectId.isValid(freelancerId)) {
      return res.status(400).json({ message: 'Valid freelancerId is required' });
    }

    const project = await Project.findById(id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (!project.assignedFreelancer || project.assignedFreelancer.toString() !== freelancerId) {
      return res.status(403).json({ message: 'Not assigned to this project' });
    }

    const milestone = project.milestones.id(milestoneId);
    if (!milestone) return res.status(404).json({ message: 'Milestone not found' });

    milestone.status = 'Completed';
    milestone.completedAt = new Date();
    if (project.status === 'Completed') {
      milestone.status = 'Released';
      milestone.releasedAt = new Date();

      const payment = await Payment.findOne({ project: id, milestoneId });
      if (payment) {
        payment.status = 'Released';
        await payment.save();
      }
    }

    await project.save();

    res.json({ message: 'Milestone completed', project });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mark Project Completed (Client)
exports.markProjectCompleted = async (req, res) => {
  try {
    const { clientId } = req.body;
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid project id' });
    }
    if (!clientId || !mongoose.Types.ObjectId.isValid(clientId)) {
      return res.status(400).json({ message: 'Valid clientId is required' });
    }

    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.client.toString() !== clientId) {
      return res.status(403).json({ message: 'Only the client can complete the project' });
    }

    project.status = 'Completed';

    for (const milestone of project.milestones) {
      if (milestone.status === 'Completed') {
        milestone.status = 'Released';
        milestone.releasedAt = new Date();
        await Payment.updateOne(
          { project: project._id, milestoneId: milestone._id },
          { status: 'Released' }
        );
      }
    }

    await project.save();
    res.json({ message: 'Project completed', project });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Bids for Client
exports.getClientProjects = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.clientId)) {
      return res.status(400).json({ message: 'Invalid client id' });
    }
    const projects = await Project.find({ client: req.params.clientId })
      .populate('bids.freelancer', 'fullName')
      .populate('assignedFreelancer', 'fullName');
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Bids for Freelancer
exports.getFreelancerBids = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.freelancerId)) {
      return res.status(400).json({ message: 'Invalid freelancer id' });
    }
    const projects = await Project.find({ 'bids.freelancer': req.params.freelancerId });
    const bids = projects.map(p => ({
      projectTitle: p.title,
      projectId: p._id,
      myBid: p.bids.find(b => b.freelancer.toString() === req.params.freelancerId),
      status: p.status
    }));
    res.json(bids);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
