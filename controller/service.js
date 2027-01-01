const Service = require('../models/service');
const Staff = require('../models/staff');

exports.createService = async (req, res) => {
  try {
    const { service_name, description, duration, price } = req.body;

    if (
      !service_name ||
      !description ||
      !Number.isInteger(Number(duration)) ||
      Number(duration) < 1 ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Provide a service name, description, positive duration and valid price.'
      });
    }

    const service = await Service.create({
      service_name: service_name.trim(),
      description: description.trim(),
      duration: Number(duration),
      price: Number(price)
    });

    return res.status(201).json({
      success: true,
      message: 'Service created.',
      service
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: 'Could not create service.'
    });
  }
};

exports.getServices = async (req, res) => {
  try {
    const services = await Service.findAll({
      where: { isActive: true },
      include: [
        {
          model: Staff,
          through: { attributes: [] },
          attributes: ['id', 'staffName', 'available_from', 'available_to', 'isAvailable']
        }
      ]
    });

    return res.json({ services });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: 'Could not load services.'
    });
  }
};

exports.updateService = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found.' });
    }

    await service.update(req.body);
    return res.json({ success: true, service });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: 'Invalid service update.'
    });
  }
};

exports.deleteService = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found.' });
    }

    await service.update({ isActive: false });
    return res.json({
      success: true,
      message: 'Service deactivated.'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Could not delete service.'
    });
  }
};
