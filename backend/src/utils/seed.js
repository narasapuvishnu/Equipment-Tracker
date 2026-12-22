import bcrypt from 'bcrypt';
import env from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import Equipment from '../models/Equipment.js';
import User from '../models/User.js';
import ActivityLog from '../models/ActivityLog.js';
import { ACTIVITY_ACTIONS } from './constants.js';

const DEMO_EQUIPMENT = [
  {
    name: 'TUNA-HD Bow Camera 01',
    type: 'Underwater Camera',
    status: 'Active',
    description: 'Full-HD low-light wide-angle camera mounted on the forward dome for dam and hull visual inspection.',
  },
  {
    name: 'Port Horizontal Thruster T200',
    type: 'Thruster',
    status: 'Active',
    description: 'Brushless vectored thruster providing lateral and surge propulsion up to 100m operational depth.',
  },
  {
    name: 'Starboard Vertical Thruster T200',
    type: 'Thruster',
    status: 'Under Maintenance',
    description: 'Scheduled seal inspection and propeller balancing following offshore bridge piling survey.',
  },
  {
    name: 'Multibeam Imaging Sonar M750d',
    type: 'Sonar',
    status: 'Active',
    description: 'Dual-frequency multibeam sonar for turbid water obstacle avoidance and bathymetric profiling.',
  },
  {
    name: 'CTD Environmental Sensor Pack',
    type: 'Sensor',
    status: 'Active',
    description: 'Conductivity, temperature, and depth telemetry sensor calibrated for coastal and reservoir missions.',
  },
  {
    name: 'Subsea Pressure Gauge P-300',
    type: 'Sensor',
    status: 'Faulty',
    description: 'Intermittent drift observed beyond 45m depth; flagged for transducer replacement and recalibration.',
  },
  {
    name: 'Topside Pilot Controller Console',
    type: 'Controller',
    status: 'Active',
    description: 'Weatherproof dual-joystick surface control unit with telemetry HUD integration and emergency stop.',
  },
  {
    name: 'Main Tether Fiber-Optic Comm Unit',
    type: 'Communication Module',
    status: 'Active',
    description: 'Gigabit media converter enabling low-latency HD video and real-time command links over 150m tether.',
  },
  {
    name: 'LiFePO4 Subsea Battery Pack A',
    type: 'Battery',
    status: 'Inactive',
    description: 'Spare 48V high-cycle battery module stored at 60% charge for rapid field turnaround.',
  },
  {
    name: 'Aft Auxiliary Inspection Camera',
    type: 'Underwater Camera',
    status: 'Inactive',
    description: 'Rear-facing tether monitoring camera currently detached for transport case packing.',
  },
  {
    name: 'Acoustic USBL Positioning Beacon',
    type: 'Communication Module',
    status: 'Under Maintenance',
    description: 'Firmware update and acoustic range test in progress before upcoming pipeline inspection.',
  },
  {
    name: 'LED Subsea Floodlight Array',
    type: 'Other',
    status: 'Faulty',
    description: 'Port-side dimming driver failed during wet-test; replacement ballast ordered.',
  },
];

async function seed() {
  try {
    await connectDB(env.mongoUri);
    console.log('[Seed] Connected to MongoDB.');

    // Idempotent demo operator user
    let demoUser = await User.findOne({ email: env.seedUserEmail });
    if (!demoUser) {
      const passwordHash = await bcrypt.hash(env.seedUserPassword, 10);
      demoUser = await User.create({
        name: env.seedUserName,
        email: env.seedUserEmail,
        passwordHash,
        role: 'operator',
      });
      console.log(`[Seed] Created demo user: ${demoUser.email}`);
    } else {
      console.log(`[Seed] Demo user already exists: ${demoUser.email}`);
    }

    let createdCount = 0;
    let skippedCount = 0;

    for (const item of DEMO_EQUIPMENT) {
      const existing = await Equipment.findOne({ name: item.name });
      if (existing) {
        skippedCount += 1;
        continue;
      }

      const created = await Equipment.create({
        ...item,
        createdBy: demoUser._id,
        updatedBy: demoUser._id,
      });

      await ActivityLog.create({
        action: ACTIVITY_ACTIONS.CREATED,
        equipmentId: created._id,
        equipmentName: created.name,
        equipmentType: created.type,
        newStatus: created.status,
        details: `Seeded ${created.type} "${created.name}" (${created.status})`,
        actorName: demoUser.name,
        actorId: demoUser._id,
      });

      createdCount += 1;
    }

    console.log(`[Seed] Complete. Inserted: ${createdCount}, Skipped (existing): ${skippedCount}.`);
  } catch (err) {
    console.error('[Seed] Failed:', err.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

seed();
