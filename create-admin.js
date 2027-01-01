
require('dotenv').config();

const bcrypt = require('bcrypt');
const db = require('./util/database');
const User = require('./models/newUser');
require('./models/associations');

async function createAdmin() {
  try {
    await db.authenticate();
    await db.sync();

    const email = 'haryp2011@gmail.com';

    const existingAdmin = await User.findOne({
      where: { userEmail: email }
    });

    if (existingAdmin) {
      console.log('An account with this email already exists.');
      return;
    }

    const hashedPassword = await bcrypt.hash(
      'Pra0@123',
      12
    );

    await User.create({
      userName: 'Salon Admin',
      userEmail: email,
      userPhone: '8955784859',
      userPassword: hashedPassword,
      role: 'admin',
      status: true
    });

    console.log('Admin account created successfully.');
    console.log('Email:', email);
    console.log('Password: Pra0@123');
  } catch (error) {
    console.error('Admin creation failed:', error);
  } finally {
    await db.close();
  }
}

createAdmin();
