/**
 * Seed Script — Client Lead Management System
 * Run: node seed.js
 *
 * Creates:
 *  - 1 default admin user: admin@gmail.com / Admin@123
 *  - 15 sample leads with varied statuses and sources
 *  - Sample notes per lead
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Lead = require('./models/Lead');
const Note = require('./models/Note');

const ADMIN_USER = {
  name: 'Admin User',
  email: 'admin@gmail.com',
  password: 'Admin@123',
  role: 'admin',
};

const SAMPLE_LEADS = [
  {
    name: 'Priya Sharma',
    email: 'priya.sharma@example.com',
    phone: '+91-9876543210',
    source: 'Website',
    message: 'Interested in your enterprise package. Please contact me at earliest.',
    status: 'New',
  },
  {
    name: 'Rahul Mehta',
    email: 'rahul.mehta@example.com',
    phone: '+91-9123456789',
    source: 'Referral',
    message: 'Referred by Amit Verma. Looking for a demo.',
    status: 'Contacted',
  },
  {
    name: 'Sneha Iyer',
    email: 'sneha.iyer@example.com',
    phone: '+91-9988776655',
    source: 'Social Media',
    message: 'Saw your LinkedIn post. Very interested.',
    status: 'Converted',
  },
  {
    name: 'Arjun Nair',
    email: 'arjun.nair@example.com',
    phone: '+91-9012345678',
    source: 'Email Campaign',
    message: 'Replied to newsletter — wants pricing info.',
    status: 'New',
  },
  {
    name: 'Kavya Reddy',
    email: 'kavya.reddy@example.com',
    phone: '+91-8876543210',
    source: 'Cold Call',
    message: 'Called in — asked for product brochure.',
    status: 'Contacted',
  },
  {
    name: 'Vikram Singh',
    email: 'vikram.singh@example.com',
    phone: '+91-9765432109',
    source: 'Event',
    message: 'Met at Tech Summit 2024. Very promising lead.',
    status: 'Converted',
  },
  {
    name: 'Ananya Patel',
    email: 'ananya.patel@example.com',
    phone: '+91-9654321098',
    source: 'Website',
    message: 'Filled contact form on the pricing page.',
    status: 'New',
  },
  {
    name: 'Rohan Gupta',
    email: 'rohan.gupta@example.com',
    phone: '+91-9543210987',
    source: 'Referral',
    message: 'Referred by existing client. High priority.',
    status: 'Contacted',
  },
  {
    name: 'Pooja Desai',
    email: 'pooja.desai@example.com',
    phone: '+91-9432109876',
    source: 'Social Media',
    message: 'Commented on Instagram ad. Interested in demo.',
    status: 'New',
  },
  {
    name: 'Amit Joshi',
    email: 'amit.joshi@example.com',
    phone: '+91-9321098765',
    source: 'Email Campaign',
    message: 'Opened our drip campaign 3 times. Very warm lead.',
    status: 'Converted',
  },
  {
    name: 'Deepika Rao',
    email: 'deepika.rao@example.com',
    phone: '+91-9210987654',
    source: 'Website',
    message: 'Downloaded whitepaper from website.',
    status: 'Contacted',
  },
  {
    name: 'Karan Malhotra',
    email: 'karan.malhotra@example.com',
    phone: '+91-9109876543',
    source: 'Cold Call',
    message: 'Showed interest in CRM integration.',
    status: 'New',
  },
  {
    name: 'Sunita Verma',
    email: 'sunita.verma@example.com',
    phone: '+91-8998887776',
    source: 'Event',
    message: 'Business card collected at SaaS Expo.',
    status: 'Contacted',
  },
  {
    name: 'Rajesh Kumar',
    email: 'rajesh.kumar@example.com',
    phone: '+91-8887776665',
    source: 'Referral',
    message: 'CEO referral — must follow up immediately.',
    status: 'Converted',
  },
  {
    name: 'Meera Pillai',
    email: 'meera.pillai@example.com',
    phone: '+91-8776665554',
    source: 'Website',
    message: 'Requested a custom demo through chat widget.',
    status: 'New',
  },
];

const SAMPLE_NOTES = [
  'Initial contact made via email. Awaiting response.',
  'Scheduled a demo call for next week.',
  'Client signed the contract — deal closed!',
  'Followed up with pricing sheet.',
  'Left voicemail. Will try again tomorrow.',
  'Sent product brochure via email.',
  'Client requested a 30-day trial.',
  'Completed onboarding walkthrough.',
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Lead.deleteMany({}),
      Note.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data');

    // Create admin user
    const admin = await User.create(ADMIN_USER);
    console.log(`👤 Admin user created: ${admin.email}`);

    // Create leads with staggered dates (past 6 months)
    const now = new Date();
    const leads = await Promise.all(
      SAMPLE_LEADS.map((lead, i) => {
        const daysAgo = Math.floor(Math.random() * 180);
        const createdDate = new Date(now);
        createdDate.setDate(createdDate.getDate() - daysAgo);
        return Lead.create({ ...lead, created_at: createdDate });
      })
    );
    console.log(`📋 Created ${leads.length} sample leads`);

    // Add notes to a few leads
    const notePromises = [];
    leads.slice(0, 8).forEach((lead, i) => {
      const numNotes = Math.floor(Math.random() * 3) + 1;
      for (let n = 0; n < numNotes; n++) {
        notePromises.push(
          Note.create({
            lead_id: lead._id,
            content: SAMPLE_NOTES[(i + n) % SAMPLE_NOTES.length],
          })
        );
      }
    });
    const notes = await Promise.all(notePromises);
    console.log(`📝 Created ${notes.length} sample notes`);

    console.log('\n🎉 Seed completed successfully!');
    console.log('─────────────────────────────────');
    console.log('Admin credentials:');
    console.log('  Email:    admin@gmail.com');
    console.log('  Password: Admin@123');
    console.log('─────────────────────────────────\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
