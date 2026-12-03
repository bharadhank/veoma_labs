import { PrismaClient, MaterialType, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // 1. Default Business Settings
  await prisma.businessSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      businessName: "Veoma Labs",
      legalName: "Veoma Labs",
      stateName: "Tamil Nadu",
      stateCode: "33",
      currencyCode: "INR",
      currencySymbol: "₹",
      invoicePrefix: "VL",
      nextInvoiceSeq: 1,
      defaultGstRate: 18.0,
      defaultElectricityRate: 8.5,
      defaultLaborRatePerHr: 150.0,
      defaultWastagePct: 5.0,
      defaultMarginPct: 35.0,
    },
  });

  // 2. Primary Workshop
  await prisma.workshop.upsert({
    where: { code: "WS-01" },
    update: {},
    create: {
      code: "WS-01",
      name: "Main Print Studio",
      city: "Chennai",
      state: "Tamil Nadu",
      monthlyRent: 25000,
      electricityRatePerKwh: 8.5,
      isActive: true,
    },
  });

  // 3. Seed Material Profiles (PLA, ABS, PETG, TPU) - ready to calibrate with exact formulas
  const materials: Array<{
    materialType: MaterialType;
    displayName: string;
    costPerKg: number;
    densityGPerCm3: number;
    defaultWastagePct: number;
    avgPowerWatts: number;
    machineRatePerHour: number;
  }> = [
    {
      materialType: "PLA",
      displayName: "PLA Standard",
      costPerKg: 1200,
      densityGPerCm3: 1.24,
      defaultWastagePct: 5,
      avgPowerWatts: 150,
      machineRatePerHour: 35,
    },
    {
      materialType: "ABS",
      displayName: "ABS Industrial",
      costPerKg: 1500,
      densityGPerCm3: 1.04,
      defaultWastagePct: 8,
      avgPowerWatts: 250,
      machineRatePerHour: 45,
    },
    {
      materialType: "PETG",
      displayName: "PETG Tough",
      costPerKg: 1450,
      densityGPerCm3: 1.27,
      defaultWastagePct: 6,
      avgPowerWatts: 200,
      machineRatePerHour: 40,
    },
    {
      materialType: "TPU",
      displayName: "TPU 95A Flexible",
      costPerKg: 2100,
      densityGPerCm3: 1.21,
      defaultWastagePct: 7,
      avgPowerWatts: 180,
      machineRatePerHour: 50,
    },
  ];

  for (const m of materials) {
    await prisma.materialProfile.upsert({
      where: { materialType: m.materialType },
      update: {},
      create: {
        materialType: m.materialType,
        displayName: m.displayName,
        costPerKg: m.costPerKg,
        densityGPerCm3: m.densityGPerCm3,
        defaultWastagePct: m.defaultWastagePct,
        avgPowerWatts: m.avgPowerWatts,
        machineRatePerHour: m.machineRatePerHour,
        defaultMarginPct: 35,
        defaultGstRate: 18,
      },
    });
  }

  // 4. Initial Admin Account (override via SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD in production)
  const adminEmail = (
    process.env.SEED_ADMIN_EMAIL || "admin@veomalabs.com"
  ).toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "VeomaAdmin@2026";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Veoma Admin",
      role: UserRole.ADMIN,
      passwordHash,
      isActive: true,
    },
  });

  console.log("Seed completed: BusinessSetting, WS-01 Workshop, PLA/ABS/PETG/TPU profiles, and Admin user.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
