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
  action:
    | "CREATE"
    | "UPDATE"
    | "STATUS_CHANGE"
    | "LOGIN"
    | "EXPORT"
    | "SETTINGS_UPDATE";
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

export interface CalculatorDraft {
  selectedMaterial: MaterialType;
  partName: string;
  quantity: number;
  weightGrams: number;
  printTimeHours: number;
  costPerKg: number;
  wastagePct: number;
  powerWatts: number;
  electricityRate: number;
  machineRatePerHr: number;
  laborHours: number;
  laborRatePerHr: number;
  packagingPerOrder: number;
  marginPct: number;
  gstRate: number;
}

export interface NewOrderDraft {
  customerId: string;
  workshopId: string;
  dueDate: string;
  gstSupplyType: GstSupplyType;
  discountAmount: number;
  shippingCharge: number;
  advancePaid: number;
  notes: string;
  items: OrderItem[];
  attachments: OrderAttachment[];
}

export interface DemoState {
  activeRole: UserRole;
  activeUserName: string;
  activeEmail?: string;
  settings: BusinessSettings;
  materials: MaterialProfile[];
  calculatorDraft: CalculatorDraft;
  newOrderDraft: NewOrderDraft | null;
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
  activeUserName: "Workspace Admin",
  settings: {
    businessName: "Veoma Labs",
    legalName: "Veoma Labs",
    gstin: "",
    stateName: "Tamil Nadu",
    stateCode: "33",
    address: "",
    phone: "",
    email: "",
    invoicePrefix: "VL",
    defaultGstRate: 18,
    defaultElectricityRate: 8.5,
    defaultLaborRatePerHr: 150,
    defaultWastagePct: 5,
    defaultMarginPct: 35,
  },
  materials: [
    {
      id: "mat-pla",
      materialType: "PLA",
      displayName: "PLA Standard",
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
      displayName: "ABS Industrial",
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
      displayName: "PETG Tough",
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
      displayName: "TPU 95A",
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
      displayName: "Standard Resin",
      costPerKg: 4200,
      densityGPerCm3: 1.12,
      defaultWastagePct: 10,
      avgPowerWatts: 120,
      machineRatePerHour: 75,
      defaultMarginPct: 45,
      hsnCode: "39269099",
    },
  ],
  savedEstimates: [],
  calculatorDraft: {
    selectedMaterial: "PLA",
    partName: "",
    quantity: 1,
    weightGrams: 0,
    printTimeHours: 0,
    costPerKg: 1200,
    wastagePct: 5,
    powerWatts: 150,
    electricityRate: 8.5,
    machineRatePerHr: 35,
    laborHours: 0,
    laborRatePerHr: 150,
    packagingPerOrder: 0,
    marginPct: 35,
    gstRate: 18,
  },
  newOrderDraft: null,
  workshops: [],
  printers: [],
  customers: [],
  orders: [],
  expenses: [],
  inventory: [],
  employees: [],
  users: [],
  auditLogs: [],
};
