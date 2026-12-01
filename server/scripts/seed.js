require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Service = require('../models/Service');
const { Counter } = require('../models/Counter');

const defaultServices = [
  {
    name: 'Yatra Bandobast',
    nameMarathi: 'यात्रा बंदोबast (वारी व धार्मिक यात्रा)',
    description: 'Specialized crowd control, route monitoring, and perimeter security for regional Yatras, Wari processions, and temple congregations.',
    descriptionMarathi: 'प्रादेशिक यात्रा, वारी मिरवणूक आणि मंदिर परिसरासाठी शिस्तबद्ध गर्दी नियंत्रण, मार्ग व्यवस्थापन व सुरक्षा बंदोबस्त.',
    details: 'Tailored deployment of trained commando personnel experienced in handling mass gatherings, procession safety, barricade management, and emergency response across Maharashtra.',
    icon: 'Compass',
    active: true
  },
  {
    name: 'Election Bandobast',
    nameMarathi: 'निवडणूक बंदोबस्त',
    description: 'Disciplined and vigilant security arrangements for campaign rallies, public addresses, polling areas, and candidate movements.',
    descriptionMarathi: 'निवडणूक प्रचार सभा, जाहीर बैठका, मतदान परिसर आणि उमेदवार हालचालींसाठी सतर्क व शिस्तबद्ध सुरक्षा व्यवस्था.',
    details: 'Comprehensive situational vigilance, perimeter security, and escort logistics ensuring peaceful democratic events in strict compliance with lawful procedures.',
    icon: 'Vote',
    active: true
  },
  {
    name: 'VIP Bandobast',
    nameMarathi: 'व्ही.आय.पी. सुरक्षा व बंदोबस्त',
    description: 'Dedicated dignitary protection, executive movement security, escort coordination, and stage access control.',
    descriptionMarathi: 'मान्यवरांची सुरक्षा, सुरक्षित प्रवास समन्वय, मंच प्रवेश नियंत्रण आणि विशेष बंदोबस्त.',
    details: 'Close protection by physically prepared and disciplined commandos trained in hazard mitigation, protocol adherence, and immediate defensive response.',
    icon: 'Shield',
    active: true
  },
  {
    name: 'Essential Services Security',
    nameMarathi: 'अत्यावश्यक सेवा सुरक्षा',
    description: '24/7 static and mobile security for critical infrastructure, hospitals, educational institutions, commercial centers, and essential depots.',
    descriptionMarathi: 'महत्त्वाच्या संस्था, रुग्णालये, शैक्षणिक संकुले आणि व्यापारी केंद्रांसाठी अखंड खडा पहारा व सुरक्षा.',
    details: 'Access control, round-the-clock patrol, visitor logging, entry/exit screening, and rapid incident escalation protocols.',
    icon: 'Building2',
    active: true
  },
  {
    name: 'Event & Public Gathering Bandobast',
    nameMarathi: 'सार्वजनिक व सामाजिक कार्यक्रम बंदोबस्त',
    description: 'Comprehensive crowd facilitation, parking logistics, entry gate screening, and safety management for socio-cultural gatherings.',
    descriptionMarathi: 'सामाजिक व सांस्कृतिक कार्यक्रमांसाठी शिस्तबद्ध गर्दी नियोजन, पार्किंग व्यवस्था, आणि प्रवेशद्वार सुरक्षा.',
    details: 'Professional deployment equipped to handle diverse gathering sizes with restraint, respect, and authoritative deterrence against untoward incidents.',
    icon: 'Users',
    active: true
  }
];

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/morya_security';
    console.log(`Connecting to MongoDB for seeding: ${mongoUri}`);
    await mongoose.connect(mongoUri);

    console.log('Seeding initial data...');

    // 1. Seed or Verify single authorized ADMIN
    const adminEmail = (process.env.ADMIN_EMAIL || 'aniketchopade644@gmail.com').toLowerCase().trim();
    const adminMobile = (process.env.ADMIN_MOBILE || '8766895605').trim();
    const adminPassword = process.env.ADMIN_PASSWORD || 'MoryaAdmin@2026';
    const adminName = process.env.ADMIN_NAME || 'Prof. Ajay Kadam (Founder)';

    let adminUser = await User.findOne({ role: 'ADMIN' });
    if (!adminUser) {
      // Check if user with that email already exists
      let existingByEmail = await User.findOne({ email: adminEmail });
      if (existingByEmail) {
        existingByEmail.role = 'ADMIN';
        existingByEmail.name = adminName;
        existingByEmail.password = adminPassword;
        existingByEmail.mobile = adminMobile;
        await existingByEmail.save();
        console.log(`✓ Existing user updated to ADMIN: ${adminEmail}`);
      } else {
        adminUser = await User.create({
          name: adminName,
          email: adminEmail,
          mobile: adminMobile,
          password: adminPassword,
          role: 'ADMIN',
          address: 'Ropale, Tal. Pandharpur, Dist. Solapur, Maharashtra'
        });
        console.log(`✓ New single authorized ADMIN created: ${adminEmail}`);
      }
    } else {
      console.log(`✓ Authorized ADMIN account already present: ${adminUser.email}`);
    }

    // 2. Seed Default Services
    for (const s of defaultServices) {
      const existing = await Service.findOne({ name: s.name });
      if (!existing) {
        await Service.create(s);
        console.log(`✓ Seeded service: ${s.name}`);
      } else {
        existing.nameMarathi = s.nameMarathi;
        existing.description = s.description;
        existing.descriptionMarathi = s.descriptionMarathi;
        existing.details = s.details;
        await existing.save();
      }
    }

    // 3. Initialize Counters
    const requestCounter = await Counter.findOne({ id: 'requestId' });
    if (!requestCounter) {
      await Counter.create({ id: 'requestId', seq: 1000 });
      console.log('✓ Initialized requestId counter at 1000');
    }

    const estimateCounter = await Counter.findOne({ id: 'estimateId' });
    if (!estimateCounter) {
      await Counter.create({ id: 'estimateId', seq: 1000 });
      console.log('✓ Initialized estimateId counter at 1000');
    }

    const paymentCounter = await Counter.findOne({ id: 'paymentId' });
    if (!paymentCounter) {
      await Counter.create({ id: 'paymentId', seq: 1000 });
      console.log('✓ Initialized paymentId counter at 1000');
    }

    console.log('=============================================');
    console.log('✅ DATABASE SEEDING COMPLETED SUCCESSFULLY');
    console.log(`Admin Email: ${adminEmail}`);
    console.log(`Admin Mobile: ${adminMobile}`);
    console.log(`Password: ${adminPassword}`);
    console.log('=============================================');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();
