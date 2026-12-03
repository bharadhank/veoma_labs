import { calculateGstSplit, GstSupplyType, roundMoney } from "@/lib/finance";
import { UserRole } from "@/lib/rbac";

export type OrderStatus =
  | "DRAFT"
  | "QUOTED"
  | "CONFIRMED"
  | "IN_PRODUCTION"
  | "POST_PROCESSING"
  | "QUALITY_CHECK"
  | "READY"
  | "DISPATCHED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatus = "UNPAID" | "PARTIAL" | "PAID";
export type PaymentMethod = "UPI" | "BANK_TRANSFER" | "CASH" | "CARD";
export type MaterialType = "PLA" | "ABS" | "PETG" | "TPU" | "RESIN" | "NYLON";
export type PrinterStatus = "IDLE" | "PRINTING" | "MAINTENANCE" | "OFFLINE";
export type ExpenseCategory =
  | "ELECTRICITY"
  | "RENT"
  | "MAINTENANCE"
  | "FILAMENT_ADHOC"
  | "PACKAGING"
  | "SHIPPING"
  | "OUTSOURCED_WORK"
  | "OTHER";

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
  lastLoginAt: string;
}

export interface BusinessSettings {
  businessName: string;
  legalName: string;
  gstin: string;
  stateName: string;
  stateCode: string;
  address: string;
  phone: string;
  email: string;
  invoicePrefix: string;
  defaultGstRate: number;
  defaultElectricityRate: number;
  defaultLaborRatePerHr: number;
  defaultWastagePct: number;
  defaultMarginPct: number;
}

export interface MaterialProfile {
  id: string;
  materialType: MaterialType;
  displayName: string;
  costPerKg: number;
  densityGPerCm3: number;
  defaultWastagePct: number;
  avgPowerWatts: number;
  machineRatePerHour: number;
  defaultMarginPct: number;
  hsnCode: string;
}

export interface Workshop {
  id: string;
  code: string;
  name: string;
  city: string;
  state: string;
  address: string;
  monthlyRent: number;
  electricityRatePerKwh: number;
  isActive: boolean;
}

export interface Printer {
  id: string;
  workshopId: string;
  code: string;
  name: string;
  model: string;
  status: PrinterStatus;
  nozzleDiameterMm: number;
  buildVolume: string;
  powerRatingWatts: number;
  depreciationPerHour: number;
  totalPrintHours: number;
  activeJobName?: string;
  activeJobProgress?: number;
  lastMaintenanceAt: string;
}

export interface Customer {
  id: string;
  code: string;
  name: string;
  companyName?: string;
  phone: string;
  email: string;
  gstin?: string;
  city: string;
  stateName: string;
  stateCode: string;
  billingAddress: string;
}

export interface OrderItem {
  id: string;
  itemName: string;
  materialType: MaterialType;
  color: string;
  quantity: number;
  weightGrams: number;
  printHours: number;
  unitPrice: number;
  unitProdCost: number;
  gstRate: number;
}

export interface OrderPayment {
  id: string;
  paymentDate: string;
  amount: number;
  method: PaymentMethod;
  referenceNo: string;
  notes?: string;
}

export interface OrderAttachment {
  id: string;
  fileName: string;
  previewUrl: string;
  caption: string;
  uploadedAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  invoiceNumber: string;
  customerId: string;
  workshopId: string;
  status: OrderStatus;
  orderDate: string;
  dueDate: string;
  gstSupplyType: GstSupplyType;
  discountAmount: number;
  shippingCharge: number;
  items: OrderItem[];
  payments: OrderPayment[];
  attachments: OrderAttachment[];
  notes?: string;
}

export interface DailyExpense {
  id: string;
  expenseNumber: string;
  workshopId: string;
  expenseDate: string;
  category: ExpenseCategory;
  title: string;
  vendorName: string;
  vendorGstin?: string;
  amountExGst: number;
  gstAmount: number;
  totalAmount: number;
  isItcEligible: boolean;
  paymentMethod: PaymentMethod;
  referenceNo?: string;
  receiptPreviewUrl?: string;
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: "FILAMENT" | "RESIN" | "SPARE_PART" | "PACKAGING" | "CONSUMABLE";
  materialType?: MaterialType;
  brand: string;
  color?: string;
  unit: string;
  currentStock: number;
  reorderLevel: number;
  unitCost: number;
  workshopId: string;
}

export interface Employee {
  id: string;
  employeeCode: string;
  name: string;
  phone: string;
  designation: string;
  workshopId: string;
  monthlySalary: number;
  overtimeBonus: number;
  deductions: number;
  salaryPaidForMonth: boolean;
  joinDate: string;
  upiId: string;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  action: "CREATE" | "UPDATE" | "STATUS_CHANGE" | "LOGIN" | "EXPORT" | "SETTINGS_UPDATE";
  entityType: string;
  entityId: string;
  summary: string;
  beforeData?: Record<string, unknown>;
  afterData?: Record<string, unknown>;
}

export interface CostEstimateRecord {
  id: string;
  estimateNumber: string;
  partName: string;
  materialType: MaterialType;
  quantity: number;
  weightGrams: number;
  printTimeHours: number;
  totalProdCost: number;
  unitSellingExGst: number;
  finalPriceIncGst: number;
  createdAt: string;
}

export interface DemoState {
  activeRole: UserRole;
  activeUserName: string;
  settings: BusinessSettings;
  materials: MaterialProfile[];
  savedEstimates: CostEstimateRecord[];
  workshops: Workshop[];
  printers: Printer[];
  customers: Customer[];
  orders: Order[];
  expenses: DailyExpense[];
  inventory: InventoryItem[];
  employees: Employee[];
  users: DemoUser[];
  auditLogs: AuditEntry[];
}

export function computeOrderTotals(order: Order) {
  const subtotal = roundMoney(
    order.items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0)
  );
  const estimatedCost = roundMoney(
    order.items.reduce((acc, item) => acc + item.quantity * item.unitProdCost, 0)
  );
  const taxableAmount = roundMoney(
    Math.max(0, subtotal - order.discountAmount + order.shippingCharge)
  );
  const avgGstRate =
    order.items.length > 0
      ? order.items.reduce((acc, i) => acc + i.gstRate, 0) / order.items.length
      : 18;
  const gst = calculateGstSplit(taxableAmount, avgGstRate, order.gstSupplyType);
  const paidAmount = roundMoney(
    order.payments.reduce((acc, p) => acc + p.amount, 0)
  );
  const balanceDue = roundMoney(Math.max(0, gst.grandTotal - paidAmount));
  const paymentStatus: PaymentStatus =
    paidAmount <= 0
      ? "UNPAID"
      : paidAmount + 0.01 >= gst.grandTotal
        ? "PAID"
        : "PARTIAL";

  return {
    subtotal,
    taxableAmount: gst.taxableAmount,
    cgstAmount: gst.cgstAmount,
    sgstAmount: gst.sgstAmount,
    igstAmount: gst.igstAmount,
    taxTotal: gst.taxTotal,
    grandTotal: gst.grandTotal,
    paidAmount,
    balanceDue,
    paymentStatus,
    estimatedCost,
    grossMargin: roundMoney(taxableAmount - estimatedCost),
  };
}

export const INITIAL_DEMO_STATE: DemoState = {
  activeRole: "ADMIN",
  activeUserName: "Barathan K",
  settings: {
    businessName: "Veoma Labs",
    legalName: "Veoma Labs Additive Manufacturing Pvt Ltd",
    gstin: "33AABCV4812F1Z5",
    stateName: "Tamil Nadu",
    stateCode: "33",
    address: "Plot 14, SIDCO Industrial Estate, Guindy, Chennai 600032",
    phone: "+91 98401 44210",
    email: "ops@veomalabs.com",
    invoicePrefix: "VL",
    defaultGstRate: 18,
    defaultElectricityRate: 8.5,
    defaultLaborRatePerHr: 150,
    defaultWastagePct: 5,
    defaultMarginPct: 38,
  },
  materials: [
    {
      id: "mat-pla",
      materialType: "PLA",
      displayName: "PLA Pro / Matte",
      costPerKg: 1200,
      densityGPerCm3: 1.24,
      defaultWastagePct: 5,
      avgPowerWatts: 150,
      machineRatePerHour: 35,
      defaultMarginPct: 35,
      hsnCode: "39269099",
    },
    {
      id: "mat-abs",
      materialType: "ABS",
      displayName: "ABS Industrial Grade",
      costPerKg: 1500,
      densityGPerCm3: 1.04,
      defaultWastagePct: 8,
      avgPowerWatts: 250,
      machineRatePerHour: 45,
      defaultMarginPct: 40,
      hsnCode: "39269099",
    },
    {
      id: "mat-petg",
      materialType: "PETG",
      displayName: "PETG Chemical-Tough",
      costPerKg: 1450,
      densityGPerCm3: 1.27,
      defaultWastagePct: 6,
      avgPowerWatts: 200,
      machineRatePerHour: 40,
      defaultMarginPct: 38,
      hsnCode: "39269099",
    },
    {
      id: "mat-tpu",
      materialType: "TPU",
      displayName: "TPU 95A Elastomer",
      costPerKg: 2100,
      densityGPerCm3: 1.21,
      defaultWastagePct: 7,
      avgPowerWatts: 180,
      machineRatePerHour: 50,
      defaultMarginPct: 42,
      hsnCode: "39269099",
    },
    {
      id: "mat-resin",
      materialType: "RESIN",
      displayName: "Engineering Tough Resin",
      costPerKg: 4200,
      densityGPerCm3: 1.12,
      defaultWastagePct: 10,
      avgPowerWatts: 120,
      machineRatePerHour: 75,
      defaultMarginPct: 45,
      hsnCode: "39269099",
    },
  ],
  savedEstimates: [
    {
      id: "est-pla",
      estimateNumber: "EST-2026-031",
      partName: "Display Stand Bracket (PLA)",
      materialType: "PLA",
      quantity: 10,
      weightGrams: 65,
      printTimeHours: 2.2,
      totalProdCost: 1712.24,
      unitSellingExGst: 231.15,
      finalPriceIncGst: 2727.60,
      createdAt: "2026-12-01",
    },
    {
      id: "est-abs",
      estimateNumber: "EST-2026-032",
      partName: "Analyzer Front Bezel (ABS)",
      materialType: "ABS",
      quantity: 5,
      weightGrams: 110,
      printTimeHours: 3.1,
      totalProdCost: 1785.53,
      unitSellingExGst: 499.95,
      finalPriceIncGst: 2949.70,
      createdAt: "2026-12-01",
    },
    {
      id: "est-petg",
      estimateNumber: "EST-2026-033",
      partName: "EV BMS Housing Shell (PETG)",
      materialType: "PETG",
      quantity: 6,
      weightGrams: 185,
      printTimeHours: 4.5,
      totalProdCost: 3001.20,
      unitSellingExGst: 690.28,
      finalPriceIncGst: 4887.15,
      createdAt: "2026-12-02",
    },
    {
      id: "est-tpu",
      estimateNumber: "EST-2026-034",
      partName: "Gimbal Damper Boot (TPU 95A)",
      materialType: "TPU",
      quantity: 20,
      weightGrams: 32,
      printTimeHours: 1.4,
      totalProdCost: 3060.62,
      unitSellingExGst: 217.30,
      finalPriceIncGst: 5128.37,
      createdAt: "2026-12-02",
    },
  ],
  workshops: [
    {
      id: "ws-1",
      code: "WS-01",
      name: "Guindy Main Print Studio",
      city: "Chennai",
      state: "Tamil Nadu",
      address: "Plot 14, SIDCO Industrial Estate, Guindy",
      monthlyRent: 28000,
      electricityRatePerKwh: 8.5,
      isActive: true,
    },
    {
      id: "ws-2",
      code: "WS-02",
      name: "OMR Rapid Prototyping Bay",
      city: "Chennai",
      state: "Tamil Nadu",
      address: "Phase 2, Perungudi Industrial Hub",
      monthlyRent: 18500,
      electricityRatePerKwh: 9.0,
      isActive: true,
    },
  ],
  printers: [
    {
      id: "prt-1",
      workshopId: "ws-1",
      code: "PRT-X1C-01",
      name: "Bambu X1 Carbon #1",
      model: "Bambu Lab X1C",
      status: "PRINTING",
      nozzleDiameterMm: 0.4,
      buildVolume: "256×256×256 mm",
      powerRatingWatts: 350,
      depreciationPerHour: 40,
      totalPrintHours: 1420,
      activeJobName: "VL-2026-0142 • EV Battery Enclosure (PETG)",
      activeJobProgress: 74,
      lastMaintenanceAt: "2026-11-24",
    },
    {
      id: "prt-2",
      workshopId: "ws-1",
      code: "PRT-X1C-02",
      name: "Bambu X1 Carbon #2",
      model: "Bambu Lab X1C",
      status: "PRINTING",
      nozzleDiameterMm: 0.4,
      buildVolume: "256×256×256 mm",
      powerRatingWatts: 350,
      depreciationPerHour: 40,
      totalPrintHours: 1185,
      activeJobName: "VL-2026-0143 • Drone Gimbal Dampers (TPU)",
      activeJobProgress: 42,
      lastMaintenanceAt: "2026-11-28",
    },
    {
      id: "prt-3",
      workshopId: "ws-1",
      code: "PRT-VOR-01",
      name: "Voron 2.4 Large Bed",
      model: "Voron 2.4 350",
      status: "IDLE",
      nozzleDiameterMm: 0.6,
      buildVolume: "350×350×330 mm",
      powerRatingWatts: 550,
      depreciationPerHour: 55,
      totalPrintHours: 890,
      lastMaintenanceAt: "2026-11-19",
    },
    {
      id: "prt-4",
      workshopId: "ws-2",
      code: "PRT-MK4-01",
      name: "Prusa MK4S Farm #1",
      model: "Prusa MK4S",
      status: "PRINTING",
      nozzleDiameterMm: 0.4,
      buildVolume: "250×210×220 mm",
      powerRatingWatts: 210,
      depreciationPerHour: 30,
      totalPrintHours: 2040,
      activeJobName: "VL-2026-0144 • Architectural Scale Massing (PLA)",
      activeJobProgress: 89,
      lastMaintenanceAt: "2026-11-20",
    },
    {
      id: "prt-5",
      workshopId: "ws-2",
      code: "PRT-FRM-01",
      name: "Formlabs Form 4 SLA",
      model: "Formlabs Form 4",
      status: "MAINTENANCE",
      nozzleDiameterMm: 0.05,
      buildVolume: "200×125×210 mm",
      powerRatingWatts: 160,
      depreciationPerHour: 75,
      totalPrintHours: 410,
      lastMaintenanceAt: "2026-12-01",
    },
  ],
  customers: [
    {
      id: "cust-1",
      code: "CUST-001",
      name: "Arvind Subramanian",
      companyName: "VoltDrive Mobility Pvt Ltd",
      phone: "+91 98400 77812",
      email: "procurement@voltdrive.in",
      gstin: "33AABCV9012D1Z8",
      city: "Chennai",
      stateName: "Tamil Nadu",
      stateCode: "33",
      billingAddress: "12 Ambattur Industrial Estate, Chennai 600058",
    },
    {
      id: "cust-2",
      code: "CUST-002",
      name: "Meera Krishnan",
      companyName: "AeroVibe Robotics",
      phone: "+91 99001 55230",
      email: "meera@aerovibe.io",
      gstin: "29AABCA7712M1Z2",
      city: "Bengaluru",
      stateName: "Karnataka",
      stateCode: "29",
      billingAddress: "HSR Layout Sector 2, Bengaluru 560102",
    },
    {
      id: "cust-3",
      code: "CUST-003",
      name: "Rohan Deshmukh",
      companyName: "Studio Forma Architects",
      phone: "+91 98204 11908",
      email: "rohan@studioforma.co.in",
      gstin: "27AAACS3391K1Z4",
      city: "Mumbai",
      stateName: "Maharashtra",
      stateCode: "27",
      billingAddress: "Lower Parel, Mumbai 400013",
    },
    {
      id: "cust-4",
      code: "CUST-004",
      name: "Priya Natarajan",
      companyName: "MedTech Devices Lab",
      phone: "+91 97909 22415",
      email: "priya@medtechdevices.in",
      gstin: "33AABCM4120B1Z1",
      city: "Coimbatore",
      stateName: "Tamil Nadu",
      stateCode: "33",
      billingAddress: "Peelamedu Tech Park, Coimbatore 641004",
    },
    {
      id: "cust-5",
      code: "CUST-005",
      name: "Karthik Raja",
      phone: "+91 94440 88901",
      email: "karthik.raja@gmail.com",
      city: "Chennai",
      stateName: "Tamil Nadu",
      stateCode: "33",
      billingAddress: "Adyar, Chennai 600020",
    },
  ],
  orders: [
    {
      id: "ord-142",
      orderNumber: "VL-2026-0142",
      invoiceNumber: "INV-VL-0142",
      customerId: "cust-1",
      workshopId: "ws-1",
      status: "IN_PRODUCTION",
      orderDate: "2026-11-29",
      dueDate: "2026-12-04",
      gstSupplyType: "INTRA_STATE",
      discountAmount: 0,
      shippingCharge: 350,
      items: [
        {
          id: "oi-1",
          itemName: "EV BMS Housing Top & Bottom",
          materialType: "PETG",
          color: "Matte Black",
          quantity: 12,
          weightGrams: 185,
          printHours: 4.5,
          unitPrice: 1450,
          unitProdCost: 690,
          gstRate: 18,
        },
        {
          id: "oi-2",
          itemName: "Wire Harness Clip Set",
          materialType: "ABS",
          color: "Natural Grey",
          quantity: 40,
          weightGrams: 18,
          printHours: 0.6,
          unitPrice: 165,
          unitProdCost: 72,
          gstRate: 18,
        },
      ],
      payments: [
        {
          id: "pay-1",
          paymentDate: "2026-11-29",
          amount: 14000,
          method: "BANK_TRANSFER",
          referenceNo: "NEFT-8841209",
          notes: "50% production advance",
        },
      ],
      attachments: [
        {
          id: "att-1",
          fileName: "bms-enclosure-rev3.png",
          previewUrl:
            "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='320' height='200' viewBox='0 0 320 200'><rect width='320' height='200' fill='%230f172a'/><rect x='55' y='45' width='210' height='110' rx='10' fill='none' stroke='%2338bdf8' stroke-width='3'/><rect x='75' y='65' width='170' height='70' rx='4' fill='%231e293b'/><text x='160' y='105' fill='%23e2e8f0' font-family='sans-serif' font-size='13' text-anchor='middle'>BMS Housing CAD Preview</text></svg>",
          caption: "Customer CAD tolerance check",
          uploadedAt: "2026-11-29",
        },
      ],
      notes: "Heat-set M3 brass inserts required on 4 corner bosses.",
    },
    {
      id: "ord-143",
      orderNumber: "VL-2026-0143",
      invoiceNumber: "INV-VL-0143",
      customerId: "cust-2",
      workshopId: "ws-1",
      status: "IN_PRODUCTION",
      orderDate: "2026-11-30",
      dueDate: "2026-12-05",
      gstSupplyType: "INTER_STATE",
      discountAmount: 500,
      shippingCharge: 450,
      items: [
        {
          id: "oi-3",
          itemName: "Gimbal Vibration Damper Boots",
          materialType: "TPU",
          color: "Jet Black 95A",
          quantity: 30,
          weightGrams: 32,
          printHours: 1.4,
          unitPrice: 420,
          unitProdCost: 195,
          gstRate: 18,
        },
        {
          id: "oi-4",
          itemName: "LiDAR Mount Bracket",
          materialType: "PETG",
          color: "Carbon Black",
          quantity: 10,
          weightGrams: 75,
          printHours: 2.1,
          unitPrice: 680,
          unitProdCost: 310,
          gstRate: 18,
        },
      ],
      payments: [
        {
          id: "pay-2",
          paymentDate: "2026-11-30",
          amount: 10000,
          method: "UPI",
          referenceNo: "UPI-431908221",
          notes: "Advance payment",
        },
      ],
      attachments: [],
      notes: "Ship via BlueDart Air to Bengaluru HSR.",
    },
    {
      id: "ord-144",
      orderNumber: "VL-2026-0144",
      invoiceNumber: "INV-VL-0144",
      customerId: "cust-3",
      workshopId: "ws-2",
      status: "POST_PROCESSING",
      orderDate: "2026-11-25",
      dueDate: "2026-12-03",
      gstSupplyType: "INTER_STATE",
      discountAmount: 0,
      shippingCharge: 900,
      items: [
        {
          id: "oi-5",
          itemName: "1:200 Commercial Tower Massing Model",
          materialType: "PLA",
          color: "Architectural White",
          quantity: 2,
          weightGrams: 1150,
          printHours: 22,
          unitPrice: 11800,
          unitProdCost: 4650,
          gstRate: 18,
        },
      ],
      payments: [
        {
          id: "pay-3",
          paymentDate: "2026-11-26",
          amount: 28910,
          method: "BANK_TRANSFER",
          referenceNo: "RTGS-991204",
          notes: "Full payment settled",
        },
      ],
      attachments: [],
      notes: "Sanded matte finish + acrylic display base.",
    },
    {
      id: "ord-145",
      orderNumber: "VL-2026-0145",
      invoiceNumber: "INV-VL-0145",
      customerId: "cust-4",
      workshopId: "ws-2",
      status: "DELIVERED",
      orderDate: "2026-11-18",
      dueDate: "2026-11-24",
      gstSupplyType: "INTRA_STATE",
      discountAmount: 0,
      shippingCharge: 250,
      items: [
        {
          id: "oi-6",
          itemName: "Diagnostic Analyzer Front Bezel",
          materialType: "ABS",
          color: "Medical Ivory",
          quantity: 15,
          weightGrams: 110,
          printHours: 3.1,
          unitPrice: 980,
          unitProdCost: 440,
          gstRate: 18,
        },
      ],
      payments: [
        {
          id: "pay-4",
          paymentDate: "2026-11-24",
          amount: 17641,
          method: "BANK_TRANSFER",
          referenceNo: "IMPS-510293",
          notes: "Paid on delivery",
        },
      ],
      attachments: [],
    },
    {
      id: "ord-146",
      orderNumber: "VL-2026-0146",
      invoiceNumber: "INV-VL-0146",
      customerId: "cust-5",
      workshopId: "ws-1",
      status: "CONFIRMED",
      orderDate: "2026-12-01",
      dueDate: "2026-12-07",
      gstSupplyType: "INTRA_STATE",
      discountAmount: 0,
      shippingCharge: 0,
      items: [
        {
          id: "oi-7",
          itemName: "Custom Sim-Racing Steering Hub",
          materialType: "PLA",
          color: "Carbon Matte",
          quantity: 1,
          weightGrams: 340,
          printHours: 9.5,
          unitPrice: 2800,
          unitProdCost: 1180,
          gstRate: 18,
        },
      ],
      payments: [],
      attachments: [],
    },
  ],
  expenses: [
    {
      id: "exp-1",
      expenseNumber: "EXP-2026-081",
      workshopId: "ws-1",
      expenseDate: "2026-11-28",
      category: "ELECTRICITY",
      title: "TANGEDCO Studio Power Bill (Nov)",
      vendorName: "TANGEDCO",
      amountExGst: 9400,
      gstAmount: 0,
      totalAmount: 9400,
      isItcEligible: false,
      paymentMethod: "BANK_TRANSFER",
      referenceNo: "EB-339102",
    },
    {
      id: "exp-2",
      expenseNumber: "EXP-2026-082",
      workshopId: "ws-1",
      expenseDate: "2026-11-29",
      category: "MAINTENANCE",
      title: "Hardened Steel Hotend & PTFE Kit",
      vendorName: "3DParts India Pvt Ltd",
      vendorGstin: "33AAACP9012E1Z9",
      amountExGst: 4200,
      gstAmount: 756,
      totalAmount: 4956,
      isItcEligible: true,
      paymentMethod: "UPI",
      referenceNo: "UPI-810291",
    },
    {
      id: "exp-3",
      expenseNumber: "EXP-2026-083",
      workshopId: "ws-2",
      expenseDate: "2026-11-30",
      category: "PACKAGING",
      title: "5-Ply Corrugated Boxes & Bubble Roll",
      vendorName: "Chennai PackCo",
      vendorGstin: "33AABCP1129K1Z1",
      amountExGst: 3100,
      gstAmount: 558,
      totalAmount: 3658,
      isItcEligible: true,
      paymentMethod: "UPI",
      referenceNo: "UPI-819942",
    },
    {
      id: "exp-4",
      expenseNumber: "EXP-2026-084",
      workshopId: "ws-1",
      expenseDate: "2026-12-01",
      category: "SHIPPING",
      title: "BlueDart Express Dispatches",
      vendorName: "BlueDart Express Ltd",
      vendorGstin: "27AAACB0446L1Z3",
      amountExGst: 2450,
      gstAmount: 441,
      totalAmount: 2891,
      isItcEligible: true,
      paymentMethod: "CARD",
      referenceNo: "BD-448102",
    },
    {
      id: "exp-5",
      expenseNumber: "EXP-2026-085",
      workshopId: "ws-2",
      expenseDate: "2026-12-01",
      category: "RENT",
      title: "Guindy & Perungudi Studio Rent (Nov)",
      vendorName: "SIDCO Industrial Association",
      amountExGst: 46500,
      gstAmount: 0,
      totalAmount: 46500,
      isItcEligible: false,
      paymentMethod: "BANK_TRANSFER",
      referenceNo: "NEFT-771204",
    },
  ],
  inventory: [
    {
      id: "inv-1",
      sku: "FIL-PLA-BLK",
      name: "PLA Matte Charcoal (1kg Spool)",
      category: "FILAMENT",
      materialType: "PLA",
      brand: "Bambu Lab",
      color: "Matte Charcoal",
      unit: "grams",
      currentStock: 8400,
      reorderLevel: 3000,
      unitCost: 1.2,
      workshopId: "ws-1",
    },
    {
      id: "inv-2",
      sku: "FIL-PETG-BLK",
      name: "PETG CF/Matte Black (1kg Spool)",
      category: "FILAMENT",
      materialType: "PETG",
      brand: "eSUN",
      color: "Matte Black",
      unit: "grams",
      currentStock: 1850,
      reorderLevel: 2500,
      unitCost: 1.45,
      workshopId: "ws-1",
    },
    {
      id: "inv-3",
      sku: "FIL-ABS-IVR",
      name: "ABS Industrial Ivory (1kg Spool)",
      category: "FILAMENT",
      materialType: "ABS",
      brand: "Polymaker",
      color: "Ivory",
      unit: "grams",
      currentStock: 5200,
      reorderLevel: 2000,
      unitCost: 1.5,
      workshopId: "ws-2",
    },
    {
      id: "inv-4",
      sku: "FIL-TPU-95A",
      name: "TPU 95A Jet Black (1kg Spool)",
      category: "FILAMENT",
      materialType: "TPU",
      brand: "Polymaker",
      color: "Jet Black",
      unit: "grams",
      currentStock: 920,
      reorderLevel: 1500,
      unitCost: 2.1,
      workshopId: "ws-1",
    },
    {
      id: "inv-5",
      sku: "RSN-TGH-2K",
      name: "Engineering Tough 2000 Resin (1L)",
      category: "RESIN",
      materialType: "RESIN",
      brand: "Formlabs",
      color: "Grey",
      unit: "ml",
      currentStock: 2400,
      reorderLevel: 1000,
      unitCost: 4.2,
      workshopId: "ws-2",
    },
    {
      id: "inv-6",
      sku: "SPR-NOZ-04",
      name: "0.4mm Hardened Steel Nozzle",
      category: "SPARE_PART",
      brand: "Bambu Lab",
      unit: "pcs",
      currentStock: 6,
      reorderLevel: 4,
      unitCost: 650,
      workshopId: "ws-1",
    },
  ],
  employees: [
    {
      id: "emp-1",
      employeeCode: "EMP-01",
      name: "Senthil Murugan",
      phone: "+91 98412 30112",
      designation: "Lead Print Farm Engineer",
      workshopId: "ws-1",
      monthlySalary: 32000,
      overtimeBonus: 2500,
      deductions: 0,
      salaryPaidForMonth: true,
      joinDate: "2024-06-15",
      upiId: "senthil@okicici",
    },
    {
      id: "emp-2",
      employeeCode: "EMP-02",
      name: "Divya Bharathi",
      phone: "+91 97890 44123",
      designation: "CAD & Slicing Specialist",
      workshopId: "ws-1",
      monthlySalary: 28000,
      overtimeBonus: 1000,
      deductions: 500,
      salaryPaidForMonth: true,
      joinDate: "2025-01-10",
      upiId: "divya.cad@oksbi",
    },
    {
      id: "emp-3",
      employeeCode: "EMP-03",
      name: "Vikram Selvam",
      phone: "+91 95001 88720",
      designation: "Post-Processing & QC Technician",
      workshopId: "ws-2",
      monthlySalary: 21000,
      overtimeBonus: 1800,
      deductions: 0,
      salaryPaidForMonth: false,
      joinDate: "2025-04-01",
      upiId: "vikram.qc@okaxis",
    },
  ],
  users: [
    {
      id: "usr-1",
      name: "Barathan K",
      email: "admin@veomalabs.com",
      phone: "+91 98401 44210",
      role: "ADMIN",
      isActive: true,
      lastLoginAt: "2026-12-02 09:45",
    },
    {
      id: "usr-2",
      name: "Senthil Murugan",
      email: "senthil@veomalabs.com",
      phone: "+91 98412 30112",
      role: "MANAGER",
      isActive: true,
      lastLoginAt: "2026-12-02 08:30",
    },
    {
      id: "usr-3",
      name: "Vikram Selvam",
      email: "vikram@veomalabs.com",
      phone: "+91 95001 88720",
      role: "OPERATOR",
      isActive: true,
      lastLoginAt: "2026-12-01 18:10",
    },
    {
      id: "usr-4",
      name: "Anitha Ramesh",
      email: "accounts@veomalabs.com",
      phone: "+91 98409 11220",
      role: "ACCOUNTANT",
      isActive: true,
      lastLoginAt: "2026-12-01 16:40",
    },
  ],
  auditLogs: [
    {
      id: "aud-1",
      timestamp: "2026-12-02 09:45:12",
      actorName: "Barathan K",
      actorRole: "ADMIN",
      action: "LOGIN",
      entityType: "User",
      entityId: "usr-1",
      summary: "Signed in to Veoma Labs workspace",
    },
    {
      id: "aud-2",
      timestamp: "2026-12-01 17:22:08",
      actorName: "Senthil Murugan",
      actorRole: "MANAGER",
      action: "STATUS_CHANGE",
      entityType: "Order",
      entityId: "VL-2026-0142",
      summary: "Moved order VL-2026-0142 from CONFIRMED to IN_PRODUCTION",
      beforeData: { status: "CONFIRMED" },
      afterData: { status: "IN_PRODUCTION", printer: "PRT-X1C-01" },
    },
    {
      id: "aud-3",
      timestamp: "2026-11-30 14:15:40",
      actorName: "Anitha Ramesh",
      actorRole: "ACCOUNTANT",
      action: "CREATE",
      entityType: "OrderPayment",
      entityId: "pay-2",
      summary: "Recorded ₹10,000.00 UPI advance for VL-2026-0143",
      afterData: { amount: 10000, method: "UPI", referenceNo: "UPI-431908221" },
    },
    {
      id: "aud-4",
      timestamp: "2026-11-29 11:05:19",
      actorName: "Senthil Murugan",
      actorRole: "MANAGER",
      action: "UPDATE",
      entityType: "Printer",
      entityId: "PRT-FRM-01",
      summary: "Set Formlabs Form 4 SLA status to MAINTENANCE (resin tank swap)",
      beforeData: { status: "IDLE" },
      afterData: { status: "MAINTENANCE" },
    },
  ],
};
