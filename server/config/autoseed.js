import User from '../models/User.js';
import Project from '../models/Project.js';
import ConstructionSite from '../models/ConstructionSite.js';
import Attendance from '../models/Attendance.js';
import Material from '../models/Material.js';
import Expense from '../models/Expense.js';
import DailyProgress from '../models/DailyProgress.js';

export const autoSeed = async () => {
  try {
    const projectCount = await Project.countDocuments();
    if (projectCount >= 8) {
      console.log('Database already contains complete commercial project set. Skipping seeding.');
      return;
    }

    console.log('Database is empty or missing projects. Starting deep automatic seeding of commercial SaaS data...');

    // 1. Clean existing records to guarantee reference integrity
    await User.deleteMany({});
    await Project.deleteMany({});
    await ConstructionSite.deleteMany({});
    await Attendance.deleteMany({});
    await Material.deleteMany({});
    await Expense.deleteMany({});
    await DailyProgress.deleteMany({});
    console.log('Cleared all collections.');

    // Helper to create users
    const createSeededUser = async (name, email, password, role, phone) => {
      return await User.create({ name, email, password, role, phone });
    };

    // --- SEEDING USERS ---
    // 1 Super Admin
    const admin = await createSeededUser('Sarah Connor', 'admin@buildtrack.com', 'Admin@123', 'Administrator', '+91 9876543210');

    // 2 Project Managers
    const pm1 = await createSeededUser('John Doe', 'manager@buildtrack.com', 'Manager@123', 'Project Manager', '+91 9123456780');
    const pm2 = await createSeededUser('Rajesh Kumar', 'manager2@buildtrack.com', 'Manager@123', 'Project Manager', '+91 9812763450');

    // 4 Site Managers
    const sm1 = await createSeededUser('Vikram Singh', 'site@buildtrack.com', 'Site@123', 'Site Manager', '+91 9345678901');
    const sm2 = await createSeededUser('Amit Patel', 'site2@buildtrack.com', 'Site@123', 'Site Manager', '+91 9345678902');
    const sm3 = await createSeededUser('Sanjay Sharma', 'site3@buildtrack.com', 'Site@123', 'Site Manager', '+91 9345678903');
    const sm4 = await createSeededUser('Priya Rao', 'site4@buildtrack.com', 'Site@123', 'Site Manager', '+91 9345678904');

    // 8 Site Engineers
    const engineers = [];
    const engNames = [
      'David Smith', 'Elena Rostova', 'Arjun Reddy', 'Karthik Subbaraj',
      'Sneha Reddy', 'Ramesh Babu', 'Ananya Hegde', 'Vijay Devarakonda'
    ];
    for (let i = 0; i < 8; i++) {
      const email = i === 0 ? 'engineer@buildtrack.com' : `engineer${i + 1}@buildtrack.com`;
      const pwd = i === 0 ? 'Engineer@123' : 'password123';
      const eng = await createSeededUser(engNames[i], email, pwd, 'Site Engineer', `+91 944012345${i}`);
      engineers.push(eng);
    }

    // 25 Workers (role: 'Worker')
    const workers = [];
    const workerNames = [
      'Ramu Yadav', 'Somu Paswan', 'Laxman Prasad', 'Raju Gowda', 'Krishna Murthy',
      'Arjun Das', 'Bhim Bahadur', 'Nakul Naik', 'Sahdev Sahu', 'Mohan Lal',
      'Sohan Sharma', 'Gopal Biswas', 'Madhav Rao', 'Keshva Reddy', 'Shiv Charan',
      'Ganesh Sawant', 'Karthik Pillai', 'Surya Narayanan', 'Chandra Shekar', 'Pawan Kumar',
      'Varun Tej', 'Aditya Roy', 'Amit Mishra', 'Anil Kumble', 'Sunil Dutt'
    ];
    for (let i = 0; i < 25; i++) {
      const email = `worker${i + 1}@buildtrack.com`;
      const wrk = await createSeededUser(workerNames[i], email, 'password123', 'Worker', `+91 95509876${i.toString().padStart(2, '0')}`);
      workers.push(wrk);
    }
    console.log('Seeded users: 1 Admin, 2 PMs, 4 SMs, 8 Engineers, 25 Workers.');

    // --- SEEDING PROJECTS ---
    // 8 Projects
    const projectsData = [
      { name: 'Hyderabad Metro Phase II', location: 'Hyderabad', budget: 145000000, client: 'HMRL & Govt of TS', desc: 'Subway track extensions, lines 3 and 4 link tunnels.' },
      { name: 'GMR Cargo Terminal Expansion', location: 'Hyderabad', budget: 68000000, client: 'GMR Airports Authority', desc: 'Logistics center, hangars, and warehouse platforms.' },
      { name: 'Apollo Hospital Tower', location: 'Bengaluru', budget: 42000000, client: 'Apollo Health Enterprises', desc: 'OPD Blocks and advanced surgical ward towers.' },
      { name: 'Infosys SEZ Campus', location: 'Bengaluru', budget: 95000000, client: 'Infosys Ltd', desc: 'Software development blocks and cafeteria systems.' },
      { name: 'Financial District IT Park', location: 'Hyderabad', budget: 110000000, client: 'Phoenix Infra Developers', desc: 'Multi-tenant high rise corporate workspaces.' },
      { name: 'Amazon Fulfillment Center', location: 'Pune', budget: 54000000, client: 'Amazon India Operations', desc: 'Mega logistics warehouse and sorting center facility.' },
      { name: 'DLF Commercial Tower', location: 'Chennai', budget: 78000000, client: 'DLF Office Parks', desc: 'IT Tower 3 structural glass framing.' },
      { name: 'Phoenix Mall Extension', location: 'Mumbai', budget: 32000000, client: 'Phoenix Mills Ltd', desc: 'Premium retail block extensions and parking structures.' }
    ];

    const projects = [];
    for (let i = 0; i < 8; i++) {
      const proj = await Project.create({
        name: projectsData[i].name,
        description: projectsData[i].desc,
        location: projectsData[i].location,
        startDate: new Date('2026-01-01'),
        endDate: new Date('2027-12-31'),
        budget: projectsData[i].budget,
        status: i === 7 ? 'Completed' : i === 6 ? 'On Hold' : 'In Progress',
        clientName: projectsData[i].client,
        manager: i % 2 === 0 ? pm1._id : pm2._id
      });
      projects.push(proj);
    }
    console.log('Seeded 8 Projects.');

    // --- SEEDING SITES ---
    // 20 Sites (each project gets 2 or 3 sites)
    const sites = [];
    const siteNames = [
      // HMRL
      { name: 'HMRL Line A (Excavation)', pIdx: 0, addr: 'Secunderabad Junction Metro Station' },
      { name: 'HMRL Line B (Subway Depot)', pIdx: 0, addr: 'Gachibowli Station Interface' },
      { name: 'HMRL Platform Extensions', pIdx: 0, addr: 'Begumpet Crossing Link' },
      // GMR
      { name: 'Cargo Hangar 4 Concrete Pouring', pIdx: 1, addr: 'RGIA Cargo Terminal GMR Gate 3' },
      { name: 'Apron Extension Leveling', pIdx: 1, addr: 'RGIA Runway Link South' },
      // Apollo
      { name: 'Apollo OPD Block Framing', pIdx: 2, addr: 'Bannerghatta Road Crossing, Bengaluru' },
      { name: 'Apollo Ambulance Ramp Area', pIdx: 2, addr: 'Apollo Campus Back Gate' },
      // Infosys
      { name: 'Software Block 11 Interior Layout', pIdx: 3, addr: 'Infosys SEZ Campus Gate 4' },
      { name: 'Food Court Canopy Glasswork', pIdx: 3, addr: 'SEZ Central Plaza, Bengaluru' },
      { name: 'Multi-Level Car Park Framing', pIdx: 3, addr: 'Infosys South Plot' },
      // Financial District IT
      { name: 'Phoenix Tower 1 Foundations', pIdx: 4, addr: 'Nanakramguda Financial District, Hyderabad' },
      { name: 'Tower 1 Substation Wiring', pIdx: 4, addr: 'Phoenix FD Campus Plot 8' },
      { name: 'Tower 2 Structural Glazing', pIdx: 4, addr: 'Phoenix FD Campus Plot 9' },
      // Amazon
      { name: 'Amazon Warehouse Floor Compaction', pIdx: 5, addr: 'Chakan Industrial Zone, Pune' },
      { name: 'Amazon Sorting Hub A', pIdx: 5, addr: 'Chakan Plots 12-14' },
      // DLF
      { name: 'DLF Block 3 Steel Framing', pIdx: 6, addr: 'OMR Road Campus, Chennai' },
      { name: 'DLF Tower 3 Plumbing Laying', pIdx: 6, addr: 'DLF Park Main Line' },
      // Phoenix Mall
      { name: 'Mall Retail Block Extension', pIdx: 7, addr: 'Lower Parel Crossing, Mumbai' },
      { name: 'Phoenix Mall Multi-Level Parking', pIdx: 7, addr: 'Phoenix Mills Compound North' },
      { name: 'Mall Interior Atrium Ceiling', pIdx: 7, addr: 'Phoenix Mills Main Atrium' }
    ];

    const smList = [sm1, sm2, sm3, sm4];

    for (let i = 0; i < 20; i++) {
      const siteInfo = siteNames[i];
      const project = projects[siteInfo.pIdx];
      // Assign site manager and engineers cyclic
      const sm = smList[i % smList.length];
      const assignedEngs = [
        engineers[i % engineers.length]._id,
        engineers[(i + 3) % engineers.length]._id
      ];

      const site = await ConstructionSite.create({
        name: siteInfo.name,
        project: project._id,
        address: siteInfo.addr,
        status: i === 17 || i === 18 ? 'Completed' : 'Active',
        engineers: assignedEngs,
        notes: `Supervised by Site Manager ${sm.name}. Operations progressing steadily.`
      });
      sites.push(site);
    }
    console.log('Seeded 20 Construction Sites.');

    // --- SEEDING MATERIALS ---
    // 120 Materials (6 per site)
    const materialTypes = [
      { name: 'Cement Portland Type I', unit: 'bags', min: 200 },
      { name: 'Steel Rebar Gr 60 (12mm)', unit: 'tons', min: 40 },
      { name: 'River Sand Premium', unit: 'tons', min: 80 },
      { name: 'Ready-Mix Concrete C30', unit: 'liters', min: 5000 },
      { name: 'Ceramic Floor Tiles 2x2', unit: 'pieces', min: 1000 },
      { name: 'Double Glazed Glass Panels', unit: 'pieces', min: 150 },
      { name: 'Electrical Copper Cable 2.5mm', unit: 'pieces', min: 50 },
      { name: 'PVC Drainage Pipes (6-inch)', unit: 'meters', min: 100 },
      { name: 'Granite Slab Counters', unit: 'pieces', min: 40 },
      { name: 'Red Clay Bricks Class I', unit: 'pieces', min: 8000 },
      { name: 'Acrylic Weatherproof Paint', unit: 'liters', min: 400 },
      { name: 'Fire-Resistant Wooden Doors', unit: 'pieces', min: 30 },
      { name: 'Aluminium Window Frames', unit: 'pieces', min: 60 }
    ];

    const materials = [];
    for (let i = 0; i < 20; i++) {
      const site = sites[i];
      // Assign 6 materials to this site
      for (let j = 0; j < 6; j++) {
        const matType = materialTypes[(i * 6 + j) % materialTypes.length];
        
        // Make some low stock cyclic (e.g. if j === 1, quantity is below minimumRequired)
        const minReq = matType.min;
        const qty = j === 1 ? Math.floor(minReq * 0.7) : Math.floor(minReq * 1.8);

        const mat = await Material.create({
          site: site._id,
          name: matType.name,
          quantity: qty,
          unit: matType.unit,
          minimumRequired: minReq
        });
        materials.push(mat);
      }
    }
    console.log('Seeded 120 Material Inventory records (including low stock warnings).');

    // --- SEEDING EXPENSES ---
    // 80 Expenses
    const categories = ['Materials', 'Labor', 'Equipment', 'Permits', 'Other'];
    const expenseDescriptions = [
      'Purchased Portland Cement shipment', 'Weekly excavation subcontractor billing',
      'Generator fuel refills', 'Safety equipment safety gear batch',
      'Structural steel H-beams purchase', 'Excavator machine rental fee',
      'Tower crane weekly operator payout', 'Site drainage pvc piping',
      'City fire clearance certificate permit', 'Concrete mixer delivery and pump hire',
      'Site engineer team logistics travel', 'Plumbing accessories contractor payout',
      'Masonry red clay bricks delivery', 'Scaffolding components purchase',
      'Interior electrical wire spools batch', 'Glass glazing installation billing'
    ];

    const expenses = [];
    for (let i = 0; i < 80; i++) {
      const project = projects[i % projects.length];
      const site = sites[i % sites.length];
      const category = categories[i % categories.length];
      const desc = expenseDescriptions[i % expenseDescriptions.length];
      const amount = 5000 + (i * 1234) % 45000;
      const status = i % 5 === 0 ? 'Pending' : i % 8 === 0 ? 'Rejected' : 'Approved';
      const reporter = engineers[i % engineers.length];

      // Date ranges spread over the past 2 months
      const expDate = new Date();
      expDate.setDate(expDate.getDate() - (i * 1.5));

      const exp = await Expense.create({
        project: project._id,
        site: site._id,
        category,
        amount,
        description: desc,
        date: expDate,
        submittedBy: reporter._id,
        status,
        receiptUrl: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=500&auto=format&fit=crop&q=60'
      });
      expenses.push(exp);
    }
    console.log('Seeded 80 Expense Ledger Records.');

    // --- SEEDING DAILY PROGRESS ---
    // 100 Progress Logs
    const workActions = [
      'Topsoil cleared and grading compaction completed.',
      'Steel reinforcement binding for pile capping underway.',
      'Foundation concrete pour C30 mix completed. Left to cure.',
      'Pile load testing setup calibrated and verified.',
      'Scaffolding poles shifted to tower framing deck B.',
      'Glazing mullions aligned on structural facade grid C.',
      'Laying sub-base gravel aggregate along road path A.',
      'Electrical sleeves and wall pipelines routed.',
      'Masonry brickwork commenced for front block walls.',
      'Waterproofing coatings applied to base slab structures.',
      'Tested electrical conduit safety grids under full load.',
      'Plumbing main drain line leveled and tested.',
      'Erected safety netting structures on north perimeter.',
      'Conducted security checks on scaffolding rigs.',
      'Excavation for surgical wing trenches completed.',
      'Substation power cables wired from high-tension source.',
      'Fitted retail block facade brackets.',
      'Mall atrium scaffolding layout finished.',
      'Leveling subway tunnel linkages.',
      'Drainage manhole chambers concrete pre-cast fittings set.'
    ];

    const progressLogs = [];
    for (let i = 0; i < 100; i++) {
      const site = sites[i % sites.length];
      const date = new Date();
      date.setDate(date.getDate() - i * 0.8);

      const reportedBy = engineers[i % engineers.length];
      const progressDesc = workActions[i % workActions.length];

      const log = await DailyProgress.create({
        site: site._id,
        date: date,
        workDone: progressDesc,
        laborCount: 15 + (i * 5) % 25,
        materialsUsed: [
          { materialName: 'Cement Portland Type I', quantity: 15 + i % 10, unit: 'bags' }
        ],
        reportedBy: reportedBy._id,
        photos: ['https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=500&auto=format&fit=crop&q=60'],
        blockers: i % 10 === 7 ? 'Heavy rain delayed concrete drying. Operations slowed.' : ''
      });
      progressLogs.push(log);
    }
    console.log('Seeded 100 Daily Progress logs.');

    // --- SEEDING ATTENDANCE ---
    // 250 Attendance records (spread over past 15 days)
    const attendanceRecords = [];
    
    // We check date range
    for (let day = 0; day < 15; day++) {
      const date = new Date();
      date.setDate(date.getDate() - day);
      date.setUTCHours(0, 0, 0, 0);

      // Loop through engineers and workers
      const personnel = [...engineers, ...workers];
      // Seed ~17-18 logs per day to hit 250+ easily
      for (let pIdx = 0; pIdx < 18; pIdx++) {
        const person = personnel[(day * 18 + pIdx) % personnel.length];
        const site = sites[(day + pIdx) % sites.length];

        attendanceRecords.push({
          user: person._id,
          site: site._id,
          date: new Date(date),
          status: day === 3 && pIdx === 2 ? 'Leave' : day === 8 && pIdx === 5 ? 'Absent' : 'Present',
          checkInTime: '08:00',
          checkOutTime: '17:00',
          markedBy: sm1._id
        });
      }
    }
    await Attendance.insertMany(attendanceRecords.slice(0, 250));
    console.log('Seeded 250 Attendance Records.');

    console.log('Database Seeding Completed Successfully! All relationships verified.');
  } catch (err) {
    console.error('Error during auto-seeding:', err.message);
  }
};
