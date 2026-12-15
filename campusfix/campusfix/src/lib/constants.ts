export const CATEGORIES: Record<string, string[]> = {
  "Laboratories & Workshops": ["Equipment failure", "Calibration", "Unsafe wiring", "Missing tools", "Software licensing"],
  "Classrooms & Academic Spaces": ["Projectors", "Furniture", "Electrical points", "AC/Fans", "Whiteboards", "Locks"],
  "Hostel & Mess": ["Water supply", "Heating", "Plumbing", "Cleanliness", "Wi-Fi", "Mess hygiene"],
  "IT & Network": ["Wi-Fi", "Login", "ERP/LMS", "Lab computers", "Printers", "Account access"],
  "Electrical & Plumbing": ["Power outages", "Flickering lights", "Leaks", "Blocked drains", "Damaged fittings"],
  "Safety & Accessibility": ["Emergency lighting", "Fire equipment", "Unsafe structures", "Ramps", "Lifts", "Security incidents"],
  "Campus Services": ["Canteen", "Campus transport", "Parking", "Sports facilities", "Stationery", "Housekeeping"],
  "Lost & Found": ["Lost ID cards", "Phones", "Laptops", "Books", "Keys", "Wallets", "Water bottles", "Accessories"],
};

/** Categories a ticket can be filed under (Lost & Found has its own portal). */
export const ISSUE_CATEGORIES = Object.keys(CATEGORIES).filter((c) => c !== "Lost & Found");
export const LF_ITEM_CATEGORIES = CATEGORIES["Lost & Found"];

export const BUILDINGS = [
  "Main Block", "Library", "Mechanical Workshop", "Electronics Lab", "Computer Centre",
  "Boys Hostel", "Girls Hostel", "Mess Hall", "Canteen", "Sports Complex", "Admin Block", "Parking Area",
];

export const DEPARTMENTS = [
  "Electrical & Plumbing", "IT Network", "Housekeeping", "Safety & Security", "Labs", "Hostel Warden",
];

/** Subcategories that automatically count as safety / accreditation issues. */
export const SAFETY_SUBCATEGORIES = new Set([
  "Unsafe wiring", "Emergency lighting", "Fire equipment", "Unsafe structures",
  "Ramps", "Lifts", "Security incidents", "Calibration",
]);

export const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
export const STATUSES = ["OPEN", "IN_PROGRESS", "FIXED"] as const;
export const STATUS_LABEL: Record<string, string> = { OPEN: "Open", IN_PROGRESS: "In Progress", FIXED: "Fixed" };
