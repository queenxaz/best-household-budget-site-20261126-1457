// RumahBudget — seed data for November 2026, household of the Prasetyo family.
// One job: the starting figures. All amounts are Indonesian rupiah (Rp).

export const MONTH = 'November 2026';

export const CATEGORIES = [
  { id: 'groceries', name: 'Groceries', color: '#1d6b4a' },
  { id: 'transport', name: 'Transport', color: '#2563a8' },
  { id: 'utilities', name: 'Utilities', color: '#d9a441' },
  { id: 'dining', name: 'Dining Out', color: '#b3372e' },
  { id: 'school', name: 'School & Kids', color: '#7a4fa3' },
  { id: 'health', name: 'Health', color: '#2e8b8b' },
  { id: 'entertainment', name: 'Entertainment', color: '#c26a2e' },
  { id: 'housing', name: 'Housing', color: '#5f6f66' },
];

export const INCOME = [
  { id: 'inc-salary', source: 'Salary — Budi (office admin)', amount: 7000000 },
  { id: 'inc-side', source: 'Side income — Sari (online snack orders)', amount: 1500000 },
];

export const BUDGETS = [
  { category: 'groceries', limit: 2200000 },
  { category: 'transport', limit: 900000 },
  { category: 'utilities', limit: 750000 },
  { category: 'dining', limit: 600000 },
  { category: 'school', limit: 1100000 },
  { category: 'health', limit: 400000 },
  { category: 'entertainment', limit: 350000 },
  { category: 'housing', limit: 1500000 },
];

export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', description: 'Monthly market shop — rice, eggs, vegetables', category: 'groceries', amount: 486000 },
  { id: 't02', date: '2026-11-02', description: 'Pertalite fuel, motorbike', category: 'transport', amount: 120000 },
  { id: 't03', date: '2026-11-03', description: 'PLN electricity token', category: 'utilities', amount: 320000 },
  { id: 't04', date: '2026-11-05', description: 'School books & stationery — Dimas', category: 'school', amount: 215000 },
  { id: 't05', date: '2026-11-06', description: 'Family dinner at warung Pak Slamet', category: 'dining', amount: 148000 },
  { id: 't06', date: '2026-11-08', description: 'Weekly groceries — chicken, fruit, cooking oil', category: 'groceries', amount: 392000 },
  { id: 't07', date: '2026-11-10', description: 'BPJS Kesehatan premium', category: 'health', amount: 105000 },
  { id: 't08', date: '2026-11-11', description: 'Bus + ojek fares to work', category: 'transport', amount: 96000 },
  { id: 't09', date: '2026-11-13', description: 'PDAM water bill', category: 'utilities', amount: 178000 },
  { id: 't10', date: '2026-11-15', description: 'Weekly groceries — tempeh, tofu, snacks', category: 'groceries', amount: 341000 },
  { id: 't11', date: '2026-11-17', description: 'Cinema tickets — family movie night', category: 'entertainment', amount: 175000 },
  { id: 't12', date: '2026-11-19', description: 'Children’s vitamins & clinic visit', category: 'health', amount: 189000 },
  { id: 't13', date: '2026-11-21', description: 'Monthly rent — house in Bekasi', category: 'housing', amount: 1500000 },
  { id: 't14', date: '2026-11-23', description: 'Internet & mobile data top-up', category: 'utilities', amount: 245000 },
  { id: 't15', date: '2026-11-24', description: 'Lunch out with colleagues', category: 'dining', amount: 86000 },
  { id: 't16', date: '2026-11-25', description: 'School uniform — Nia', category: 'school', amount: 268000 },
];

export const BILLS = [
  { id: 'b01', name: 'House rent — Bekasi', amount: 1500000, due: '2026-11-21', paid: true, note: 'Paid by bank transfer' },
  { id: 'b02', name: 'PLN electricity', amount: 320000, due: '2026-11-03', paid: true, note: 'Token bought at minimarket' },
  { id: 'b03', name: 'PDAM water', amount: 178000, due: '2026-11-13', paid: true, note: 'Paid via mobile banking' },
  { id: 'b04', name: 'Internet — IndiHome 50 Mbps', amount: 345000, due: '2026-11-28', paid: false, note: 'Auto-debit on the 28th' },
  { id: 'b05', name: 'BPJS Kesehatan — family of 4', amount: 105000, due: '2026-11-10', paid: true, note: 'Paid via mobile banking' },
  { id: 'b06', name: 'School fee — Dimas & Nia', amount: 850000, due: '2026-11-30', paid: false, note: 'Pay at the school office' },
  { id: 'b07', name: 'Motorbike instalment', amount: 620000, due: '2026-11-27', paid: false, note: 'Due tomorrow — pay before 17:00' },
];

export const GOALS = [
  { id: 'g01', name: 'Emergency fund', target: 10000000, saved: 6400000, note: 'Six months of essentials, for peace of mind.' },
  { id: 'g02', name: 'Family holiday — Yogyakarta', target: 4500000, saved: 2750000, note: 'Train tickets + 3 nights, planned for June 2027.' },
  { id: 'g03', name: 'New motorbike down payment', target: 6000000, saved: 1800000, note: 'Replace the 2016 bike before it needs big repairs.' },
];

export const PREVIOUS_MONTH = {
  label: 'October 2026',
  income: 8500000,
  spent: 5985000,
  byCategory: {
    groceries: 1980000, transport: 812000, utilities: 698000, dining: 542000,
    school: 925000, health: 262000, entertainment: 298000, housing: 1500000,
  },
};
