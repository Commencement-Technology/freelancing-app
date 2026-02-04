const mongoose = require('mongoose');
const Payment = require('../models/Payment');
const Project = require('../models/Project');

exports.createPayment = async (req, res) => {
  try {
    const { projectId, clientId, amount, title, method } = req.body;

    if (!projectId || !clientId || !amount || !title) {
      return res.status(400).json({ message: 'projectId, clientId, amount, and title are required' });
    }
    if (!mongoose.Types.ObjectId.isValid(projectId) || !mongoose.Types.ObjectId.isValid(clientId)) {
      return res.status(400).json({ message: 'Invalid projectId or clientId' });
    }

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.client.toString() !== clientId) {
      return res.status(403).json({ message: 'Only the project client can pay' });
    }
    if (!project.assignedFreelancer) {
      return res.status(400).json({ message: 'Assign a freelancer before paying' });
    }

    const milestone = {
      title,
      amount,
      status: 'Funded'
    };
    project.milestones.push(milestone);
    project.status = project.status === 'Open' ? 'In Progress' : project.status;
    await project.save();

    const newMilestone = project.milestones[project.milestones.length - 1];
    const payment = await Payment.create({
      project: project._id,
      client: project.client,
      freelancer: project.assignedFreelancer,
      milestoneId: newMilestone._id,
      title,
      amount,
      method
    });

    const populated = await Payment.findById(payment._id)
      .populate('project', 'title status')
      .populate('client', 'fullName email')
      .populate('freelancer', 'fullName email');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getClientPayments = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.clientId)) {
      return res.status(400).json({ message: 'Invalid client id' });
    }
    const payments = await Payment.find({ client: req.params.clientId })
      .populate('project', 'title status')
      .populate('freelancer', 'fullName email')
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getFreelancerPayments = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.freelancerId)) {
      return res.status(400).json({ message: 'Invalid freelancer id' });
    }
    const payments = await Payment.find({ freelancer: req.params.freelancerId })
      .populate('project', 'title status')
      .populate('client', 'fullName email')
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.releasePayment = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.paymentId)) {
      return res.status(400).json({ message: 'Invalid payment id' });
    }
    const payment = await Payment.findById(req.params.paymentId);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    payment.status = 'Released';
    await payment.save();

    res.json(payment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
