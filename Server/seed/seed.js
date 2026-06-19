import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import connectDB from '../src/config/db.js';
import User from '../src/models/User.js';

dotenv.config();

const parseCoordinators = (str) => {
  if (!str) return [];
  return str.split(',').map(x => {
    const [email, branch, password] = x.split('|').map(s => s.trim());
    return { email, branch, password };
  });
};

(async () => {
  await connectDB();
  try {
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPass = process.env.ADMIN_PASSWORD || 'Admin@123';
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      admin = await User.create({
        name: 'Super Admin',
        email: adminEmail,
        passwordHash: await bcrypt.hash(adminPass, 10),
        role: 'admin',
        branch: 'ALL'
      });
      console.log('Admin created:', admin.email);
    } else {
      console.log('Admin exists:', admin.email);
    }

    const coors = parseCoordinators(process.env.COORDINATORS);
    for (const c of coors) {
      const exists = await User.findOne({ email: c.email });
      if (exists) { console.log('Coordinator exists:', c.email); continue; }
      const coor = await User.create({
        name: `Coordinator ${c.branch}`,
        email: c.email,
        passwordHash: await bcrypt.hash(c.password || 'Coor@123', 10),
        role: 'coordinator',
        branch: c.branch
      });
      console.log('Coordinator created:', c.email, c.branch);
    }
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
})();
