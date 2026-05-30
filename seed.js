require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const seedAdmin = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@joboffers.com' });
    
    if (existingAdmin) {
      console.log('Admin user already exists');
      console.log('Email: admin@joboffers.com');
      console.log('Password: admin123');
      process.exit(0);
    }

    // Create default admin user
    const admin = new User({
      username: 'admin',
      email: 'admin@joboffers.com',
      password: 'admin123',
      role: 'admin'
    });

    await admin.save();
    console.log('Default admin user created successfully');
    console.log('Email: admin@joboffers.com');
    console.log('Password: admin123');
    console.log('Role: admin');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error.message);
    process.exit(1);
  }
};

seedAdmin();
