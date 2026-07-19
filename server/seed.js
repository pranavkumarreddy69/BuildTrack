import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Project from './models/Project.js';
import ConstructionSite from './models/ConstructionSite.js';
import Material from './models/Material.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/buildtrack');
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Project.deleteMany({});
    await ConstructionSite.deleteMany({});
    await Material.deleteMany({});
    console.log('Cleared existing collections.');

    // 1. Seed Users
    const admin = await User.create({
      name: 'Sarah Connor',
      email: 'admin@buildtrack.com',
      password: 'password123',
      role: 'Administrator',
      phone: '+1 (555) 019-2834',
    });

    const manager = await User.create({
      name: 'John Doe',
      email: 'manager@buildtrack.com',
      password: 'password123',
      role: 'Site Manager',
      phone: '+1 (555) 012-3456',
    });

    const engineer = await User.create({
      name: 'David Smith',
      email: 'engineer@buildtrack.com',
      password: 'password123',
      role: 'Site Engineer',
      phone: '+1 (555) 098-7654',
    });

    console.log('Seeded Users: Admin, Site Manager, Site Engineer.');

    // 2. Seed Projects
    const project1 = await Project.create({
      name: 'Apex Commercial Center',
      description: 'Construction of a 15-story modern office space with green energy systems.',
      location: 'Downtown Finance District',
      startDate: new Date('2026-01-10'),
      endDate: new Date('2027-06-30'),
      budget: 12500000,
      status: 'In Progress',
      clientName: 'Apex Development Corp',
      manager: manager._id,
    });

    const project2 = await Project.create({
      name: 'Riverfront Residential Villas',
      description: 'A luxurious residential enclave featuring 45 high-end smart villas.',
      location: 'North River Meadows',
      startDate: new Date('2026-03-01'),
      endDate: new Date('2027-12-15'),
      budget: 8200000,
      status: 'Planning',
      clientName: 'Vanguard Realty Group',
      manager: manager._id,
    });

    console.log('Seeded Projects.');

    // 3. Seed Construction Sites
    const site1 = await ConstructionSite.create({
      name: 'Apex Site A (Foundation & Shell)',
      project: project1._id,
      address: '404 Wall Street, Financial District',
      status: 'Active',
      engineers: [engineer._id],
      notes: 'Initial grading complete. Concrete pouring for base foundation underway.',
    });

    const site2 = await ConstructionSite.create({
      name: 'Riverfront Plot 1-10 (Roadways)',
      project: project2._id,
      address: 'Plot B, North River Meadows Road',
      status: 'Active',
      engineers: [engineer._id],
      notes: 'Land clearing completed. Drainage utilities setup in progress.',
    });

    console.log('Seeded Construction Sites.');

    // 4. Seed Inventory / Materials
    await Material.create([
      {
        site: site1._id,
        name: 'Cement Portland Type I',
        quantity: 850,
        unit: 'bags',
        minimumRequired: 500,
      },
      {
        site: site1._id,
        name: 'Steel Rebar Gr 60 (12mm)',
        quantity: 120,
        unit: 'tons',
        minimumRequired: 150, // This is low stock! Prediction warning
      },
      {
        site: site1._id,
        name: 'Crushed Stone Aggregate',
        quantity: 400,
        unit: 'tons',
        minimumRequired: 200,
      },
      {
        site: site2._id,
        name: 'PVC Drainage Pipes (6-inch)',
        quantity: 35,
        unit: 'meters',
        minimumRequired: 100, // Out of stock / Low! Shortage risk.
      },
    ]);

    console.log('Seeded Material Inventory.');
    console.log('Database Seeding Successful!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding Failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();
