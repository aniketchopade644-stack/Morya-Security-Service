const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
const { authenticateUser, adminOnly } = require('../middleware/auth');

// @desc    Get all active services (or all for admin if query all=true)
// @route   GET /api/services
// @access  Public
router.get('/', async (req, res) => {
  try {
    const filter = req.query.all === 'true' ? {} : { active: true };
    const services = await Service.find(filter).sort({ createdAt: 1 });
    return res.json({
      success: true,
      count: services.length,
      services
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve services.'
    });
  }
});

// @desc    Get single service by ID
// @route   GET /api/services/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.'
      });
    }
    return res.json({
      success: true,
      service
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve service.'
    });
  }
});

// @desc    Create new service
// @route   POST /api/services
// @access  Admin only
router.post('/', authenticateUser, adminOnly, async (req, res) => {
  try {
    const { name, nameMarathi, description, descriptionMarathi, details, icon, active } = req.body;

    if (!name || !nameMarathi || !description || !descriptionMarathi) {
      return res.status(400).json({
        success: false,
        message: 'Name and description in English and Marathi are required.'
      });
    }

    const service = await Service.create({
      name,
      nameMarathi,
      description,
      descriptionMarathi,
      details: details || '',
      icon: icon || 'ShieldCheck',
      active: active !== undefined ? active : true
    });

    return res.status(201).json({
      success: true,
      message: 'Service created successfully.',
      service
    });
  } catch (error) {
    console.error('Create service error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create service.'
    });
  }
});

// @desc    Update service
// @route   PUT /api/services/:id
// @access  Admin only
router.put('/:id', authenticateUser, adminOnly, async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.'
      });
    }

    const { name, nameMarathi, description, descriptionMarathi, details, icon, active } = req.body;

    if (name) service.name = name;
    if (nameMarathi) service.nameMarathi = nameMarathi;
    if (description) service.description = description;
    if (descriptionMarathi) service.descriptionMarathi = descriptionMarathi;
    if (details !== undefined) service.details = details;
    if (icon) service.icon = icon;
    if (active !== undefined) service.active = active;

    const updated = await service.save();

    return res.json({
      success: true,
      message: 'Service updated successfully.',
      service: updated
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update service.'
    });
  }
});

// @desc    Delete service
// @route   DELETE /api/services/:id
// @access  Admin only
router.delete('/:id', authenticateUser, adminOnly, async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.'
      });
    }

    await service.deleteOne();

    return res.json({
      success: true,
      message: 'Service removed successfully.'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to delete service.'
    });
  }
});

module.exports = router;
