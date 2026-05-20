import prisma from '../config/database.js';

export const getAllFormations = async (req, res) => {
  try {
    const formations = await prisma.formation.findMany({
      orderBy: { startDate: 'asc' }
    });
    res.json(formations);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

export const getFormationById = async (req, res) => {
  try {
    const { id } = req.params;
    const formation = await prisma.formation.findUnique({
      where: { id },
      include: {
        enrollments: {
          include: { student: { select: { id: true, email: true } } }
        }
      }
    });
    if (!formation) {
      return res.status(404).json({ message: 'Formation non trouvée' });
    }
    res.json(formation);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

export const createFormation = async (req, res) => {
  try {
    const { title, description, capacity, startDate, endDate } = req.body;
    const formation = await prisma.formation.create({
      data: {
        title,
        description,
        capacity: parseInt(capacity),
        startDate: new Date(startDate),
        endDate: new Date(endDate)
      }
    });
    res.status(201).json(formation);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

export const updateFormation = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, capacity, startDate, endDate } = req.body;
    const formation = await prisma.formation.update({
      where: { id },
      data: {
        title,
        description,
        capacity: parseInt(capacity),
        startDate: new Date(startDate),
        endDate: new Date(endDate)
      }
    });
    res.json(formation);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

export const deleteFormation = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.formation.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
};