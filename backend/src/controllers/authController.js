import bcrypt from 'bcrypt';
import prisma from '../config/database.js';

export const register = async (req, res) => {
  try {
    const { email, password, role = 'STUDENT' } = req.body;
    
    // Vérifier si l'utilisateur existe déjà
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Cet email est déjà utilisé' });
    }

    // Seul un admin peut créer un autre admin (optionnel)
    if (role === 'ADMIN' && (!req.session || req.session.role !== 'ADMIN')) {
      return res.status(403).json({ message: 'Non autorisé à créer un compte admin' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash: hashedPassword,
        role: role === 'ADMIN' ? 'ADMIN' : 'STUDENT'
      },
      select: { id: true, email: true, role: true }
    });

    res.status(201).json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    
    if (!user) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
    }

    req.session.userId = user.id;
    req.session.role = user.role;
    
    res.json({ id: user.id, email: user.email, role: user.role });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

export const logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur lors de la déconnexion' });
    }
    res.clearCookie('connect.sid');
    res.json({ message: 'Déconnecté avec succès' });
  });
};

export const getMe = async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: 'Non authentifié' });
  }
  
  const user = await prisma.user.findUnique({
    where: { id: req.session.userId },
    select: { id: true, email: true, role: true }
  });
  
  res.json(user);
};