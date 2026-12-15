/**
 * CampusFix data layer.
 * A zero-setup JSON-file store so the project runs with no database server.
 * Local: saved to ./.data/db.json. Vercel: saved to /tmp (demo data resets on cold start).
 * All access goes through the functions below, so you can swap this file for
 * Prisma/Postgres/Supabase later without touching the API routes.
 */
import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import { urgencyScore } from "./scoring";
import type {
  Asset, LostFoundItem, LFStatus, Priority, Role, Status, StatusLog, Ticket, TicketView, User,
} from "./types";
import type { LostFoundInput, TicketInput } from "./validators";

interface DB {
  users: User[];
  tickets: Ticket[];
  logs: StatusLog[];
  lostFound: LostFoundItem[];
  assets: Asset[];
}

const FILE = process.env.VERCEL
  ? "/tmp/campusfix-db.json"
  : path.join(process.cwd(), ".data", "db.json");

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const daysAgo = (d: number) => new Date(Date.now() - d * 86400000).toISOString();
const daysFromNow = (d: number) => new Date(Date.now() + d * 86400000).toISOString();

function seed(): DB {
  const hash = (p: string) => bcrypt.hashSync(p, 8);
  const mk = (name: string, email: string, pw: string, role: Role, department?: string): User => ({
    id: uid(), name, email, passwordHash: hash(pw), role, department, createdAt: daysAgo(60),
  });
  const admin = mk("Campus Admin", "admin@campusfix.dev", "Admin@123", "ADMIN", "Facilities");
  const students = [
    mk("Aarav Kumar", "student@campusfix.dev", "Student@123", "STUDENT"),
    mk("Priya Raman", "priya@campusfix.dev", "Student@123", "STUDENT"),
    mk("Karthik S", "karthik@campusfix.dev", "Student@123", "STUDENT"),
  ];

  // [category, subcategory, title, building, priority, safety, description]
  const T: [string, string, string, string, Priority, boolean, string][] = [
    ["Laboratories & Workshops", "Equipment failure", "CNC lathe not powering on", "Mechanical Workshop", "HIGH", false, "The CNC lathe in bay 2 trips the breaker whenever started. Practicals are blocked."],
    ["Laboratories & Workshops", "Unsafe wiring", "Exposed wires near oscilloscope bench", "Electronics Lab", "CRITICAL", true, "Insulation is torn on bench 4 extension cable. Risk of shock."],
    ["Laboratories & Workshops", "Calibration", "Multimeters overdue for calibration", "Electronics Lab", "HIGH", true, "Calibration stickers expired last month; affects lab accreditation audit."],
    ["Laboratories & Workshops", "Software licensing", "MATLAB licence expired on lab PCs", "Computer Centre", "HIGH", false, "MATLAB shows 'license expired' on all PCs in Lab 3."],
    ["Classrooms & Academic Spaces", "Projectors", "Projector flickering in room 204", "Main Block", "MEDIUM", false, "Image flickers and turns pink after 10 minutes."],
    ["Classrooms & Academic Spaces", "AC/Fans", "Ceiling fans not working in 3rd floor", "Main Block", "MEDIUM", false, "Four of six fans are dead during afternoon classes."],
    ["Classrooms & Academic Spaces", "Furniture", "Broken benches in seminar hall", "Admin Block", "LOW", false, "Six benches have broken legs and are unusable."],
    ["Hostel & Mess", "Water supply", "No water in Boys Hostel block B", "Boys Hostel", "HIGH", false, "No water on 2nd and 3rd floor since morning."],
    ["Hostel & Mess", "Mess hygiene", "Insects found in mess dining hall", "Mess Hall", "HIGH", false, "Cockroaches seen near serving counter at dinner."],
    ["Hostel & Mess", "Heating", "Geyser not working in Girls Hostel", "Girls Hostel", "MEDIUM", false, "Hot water unavailable on the second floor for a week."],
    ["IT & Network", "Wi-Fi", "Wi-Fi dead zone in library reading hall", "Library", "MEDIUM", false, "No signal in the back half of the reading hall."],
    ["IT & Network", "ERP/LMS", "ERP login fails with timeout", "Computer Centre", "HIGH", false, "ERP shows a timeout error at login since yesterday."],
    ["IT & Network", "Printers", "Library printer jammed", "Library", "LOW", false, "Printer shows paper jam but no paper is stuck."],
    ["Electrical & Plumbing", "Leaks", "Water leaking from corridor ceiling", "Main Block", "HIGH", false, "Leak above the stairs has created a puddle; slippery."],
    ["Electrical & Plumbing", "Power outages", "Frequent power cuts in hostel", "Boys Hostel", "MEDIUM", false, "Power trips 3-4 times every evening."],
    ["Safety & Accessibility", "Lifts", "Lift out of service for 5 days", "Admin Block", "CRITICAL", true, "Lift is out of order; wheelchair users cannot reach upper floors."],
    ["Safety & Accessibility", "Fire equipment", "Fire extinguishers expired", "Mechanical Workshop", "CRITICAL", true, "Extinguisher tags show expiry two months ago."],
    ["Safety & Accessibility", "Emergency lighting", "Emergency lights dead on staircase", "Main Block", "HIGH", true, "Staircase B is pitch dark during power cuts."],
    ["Safety & Accessibility", "Ramps", "Wheelchair ramp blocked by parked bikes", "Library", "HIGH", true, "Ramp at the main entrance is blocked every day."],
    ["Campus Services", "Canteen", "Canteen overcharging for water bottles", "Canteen", "LOW", false, "Charging more than MRP for bottled water."],
    ["Campus Services", "Campus transport", "Shuttle bus skipping hostel stop", "Boys Hostel", "MEDIUM", false, "The 8:30 shuttle has skipped the hostel stop all week."],
    ["Campus Services", "Housekeeping", "Washrooms not cleaned in sports complex", "Sports Complex", "MEDIUM", false, "No cleaning for several days."],
    ["IT & Network", "Lab computers", "Lab 2 PCs freezing on startup", "Computer Centre", "MEDIUM", false, "Around 10 PCs take 15 minutes to boot."],
    ["Electrical & Plumbing", "Blocked drains", "Drain overflow behind canteen", "Canteen", "HIGH", false, "Foul smell and overflow after the lunch rush."],
  ];
  const statuses: Status[] = ["OPEN", "OPEN", "IN_PROGRESS", "FIXED", "OPEN"];
  const depts = ["Labs", "Electrical & Plumbing", "IT Network", "Safety & Security", "Housekeeping"];
  const tickets: Ticket[] = [];
  const logs: StatusLog[] = [];
  const all = [...T, ...T.slice(0, 7).map((t) => [...t] as typeof T[number])];
  all.forEach((t, i) => {
    const reporter = students[i % students.length];
    const status = statuses[i % statuses.length];
    const created = daysAgo(1 + ((i * 3) % 25));
    const voters = students.slice(0, (i % 3) + 1).map((s) => s.id);
    const id = uid();
    tickets.push({
      id, category: t[0], subcategory: t[1], title: i >= T.length ? t[2] + " (again)" : t[2],
      building: i >= T.length ? "Main Block" : t[3], room: i % 2 ? `Room ${100 + i}` : "",
      priority: t[4], isSafety: t[5], description: t[6], status,
      reporterId: reporter.id, reporterName: reporter.name,
      assignedDept: status === "OPEN" ? undefined : depts[i % depts.length],
      upvotes: voters, createdAt: created, updatedAt: created,
      resolvedAt: status === "FIXED" ? daysAgo(1) : undefined,
    });
    logs.push({ id: uid(), ticketId: id, from: null, to: "OPEN", note: "Ticket created", changedByName: reporter.name, createdAt: created });
    if (status !== "OPEN") logs.push({ id: uid(), ticketId: id, from: "OPEN", to: "IN_PROGRESS", note: "Assigned to department", changedByName: admin.name, createdAt: daysAgo(1.5) });
    if (status === "FIXED") logs.push({ id: uid(), ticketId: id, from: "IN_PROGRESS", to: "FIXED", note: "Issue resolved", changedByName: admin.name, createdAt: daysAgo(1) });
  });

  const lf: [LostFoundItem["type"], string, string, string, string, LFStatus][] = [
    ["LOST", "Black wallet with ID card", "Wallets", "Canteen", "Black leather wallet with student ID inside.", "OPEN"],
    ["FOUND", "Blue water bottle", "Water bottles", "Library", "Found on a reading table, steel bottle with stickers.", "OPEN"],
    ["LOST", "Student ID card - Priya R", "Lost ID cards", "Sports Complex", "Lost near basketball court.", "OPEN"],
    ["FOUND", "White earbuds case", "Accessories", "Main Block", "Found on stairs near room 204.", "CLAIMED"],
    ["LOST", "Dell laptop charger", "Accessories", "Computer Centre", "65W charger left in Lab 3.", "OPEN"],
    ["FOUND", "Bunch of keys", "Keys", "Boys Hostel", "Three keys on a red keychain.", "OPEN"],
    ["LOST", "Engineering Mathematics textbook", "Books", "Library", "Green cover, name written inside.", "OPEN"],
    ["FOUND", "Samsung phone", "Phones", "Mess Hall", "Found on a dining table, locked screen.", "RETURNED"],
    ["LOST", "Silver watch", "Accessories", "Sports Complex", "Lost after football practice.", "OPEN"],
    ["FOUND", "Calculator (Casio fx-991)", "Accessories", "Main Block", "Left in room 101 after exam.", "OPEN"],
  ];
  const lostFound: LostFoundItem[] = lf.map((x, i) => ({
    id: uid(), type: x[0], title: x[1], itemCategory: x[2], location: x[3], description: x[4], status: x[5],
    dateOccurred: daysAgo(i + 1).slice(0, 10), contactNote: "Message via CampusFix", reporterId: students[i % 3].id,
    reporterName: students[i % 3].name, createdAt: daysAgo(i + 1),
  }));

  const assets: Asset[] = [
    { id: uid(), name: "Oscilloscopes (Electronics Lab)", type: "CALIBRATION", location: "Electronics Lab", dueDate: daysFromNow(-12), status: "OVERDUE" },
    { id: uid(), name: "CNC lathe safety certification", type: "CALIBRATION", location: "Mechanical Workshop", dueDate: daysFromNow(9), status: "DUE_SOON" },
    { id: uid(), name: "MATLAB campus licence", type: "LICENSE", location: "Computer Centre", dueDate: daysFromNow(-3), status: "OVERDUE" },
    { id: uid(), name: "AutoCAD licences (50 seats)", type: "LICENSE", location: "Computer Centre", dueDate: daysFromNow(45), status: "OK" },
    { id: uid(), name: "Fire extinguishers - Main Block", type: "FIRE_EQUIPMENT", location: "Main Block", dueDate: daysFromNow(14), status: "DUE_SOON" },
    { id: uid(), name: "Fire extinguishers - Workshop", type: "FIRE_EQUIPMENT", location: "Mechanical Workshop", dueDate: daysFromNow(-60), status: "OVERDUE" },
  ];
  return { users: [admin, ...students], tickets, logs, lostFound, assets };
}

const g = globalThis as unknown as { __cfdb?: DB };

function db(): DB {
  if (g.__cfdb) return g.__cfdb;
  try {
    if (fs.existsSync(FILE)) {
      g.__cfdb = JSON.parse(fs.readFileSync(FILE, "utf8")) as DB;
      return g.__cfdb;
    }
  } catch {
    /* fall through to fresh seed */
  }
  g.__cfdb = seed();
  save();
  return g.__cfdb;
}
function save() {
  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(g.__cfdb));
  } catch {
    /* read-only filesystem: keep in memory only */
  }
}

/* ---------- users ---------- */
export const getUserByEmail = (email: string) => db().users.find((u) => u.email === email);
export const getUserById = (id: string) => db().users.find((u) => u.id === id);
export function createUser(name: string, email: string, password: string): User {
  const user: User = { id: uid(), name, email, passwordHash: bcrypt.hashSync(password, 10), role: "STUDENT", createdAt: new Date().toISOString() };
  db().users.push(user);
  save();
  return user;
}
export const verifyPassword = (u: User, pw: string) => bcrypt.compareSync(pw, u.passwordHash);

/* ---------- tickets ---------- */
function view(t: Ticket, me?: string): TicketView {
  const { upvotes, ...rest } = t;
  return { ...rest, upvoteCount: upvotes.length, upvotedByMe: !!me && upvotes.includes(me), urgency: urgencyScore(upvotes.length, t.priority, t.isSafety) };
}

export interface TicketQuery {
  q?: string; category?: string; building?: string; status?: string; priority?: string;
  reporterId?: string; sort?: "urgent" | "new"; page?: number; pageSize?: number; safetyOnly?: boolean;
}
export function listTickets(f: TicketQuery, me?: string) {
  let rows = db().tickets.slice();
  if (f.q) { const q = f.q.toLowerCase(); rows = rows.filter((t) => (t.title + t.description + t.building + t.subcategory).toLowerCase().includes(q)); }
  if (f.category) rows = rows.filter((t) => t.category === f.category);
  if (f.building) rows = rows.filter((t) => t.building === f.building);
  if (f.status) rows = rows.filter((t) => t.status === f.status);
  if (f.priority) rows = rows.filter((t) => t.priority === f.priority);
  if (f.reporterId) rows = rows.filter((t) => t.reporterId === f.reporterId);
  if (f.safetyOnly) rows = rows.filter((t) => t.isSafety);
  const views = rows.map((t) => view(t, me));
  views.sort((a, b) =>
    f.sort === "new"
      ? +new Date(b.createdAt) - +new Date(a.createdAt)
      : Number(b.status !== "FIXED") - Number(a.status !== "FIXED") || b.urgency - a.urgency,
  );
  const pageSize = Math.min(f.pageSize ?? 10, 50);
  const page = Math.max(f.page ?? 1, 1);
  return { items: views.slice((page - 1) * pageSize, page * pageSize), total: views.length, page, pageSize };
}
export const getTicket = (id: string, me?: string) => {
  const t = db().tickets.find((x) => x.id === id);
  return t ? view(t, me) : undefined;
};
export const getLogs = (ticketId: string) =>
  db().logs.filter((l) => l.ticketId === ticketId).sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));

export function createTicket(input: TicketInput, user: { id: string; name: string }): TicketView {
  const now = new Date().toISOString();
  const isSafety = input.isSafety || input.category === "Safety & Accessibility" || ["Unsafe wiring", "Calibration"].includes(input.subcategory);
  const t: Ticket = {
    id: uid(), title: input.title, description: input.description, category: input.category,
    subcategory: input.subcategory, building: input.building, room: input.room ?? "",
    priority: isSafety ? "CRITICAL" : input.priority, isSafety, status: "OPEN",
    imageUrl: input.imageUrl || undefined, reporterId: user.id, reporterName: user.name,
    upvotes: [user.id], createdAt: now, updatedAt: now,
  };
  db().tickets.push(t);
  db().logs.push({ id: uid(), ticketId: t.id, from: null, to: "OPEN", note: "Ticket created", changedByName: user.name, createdAt: now });
  save();
  return view(t, user.id);
}

export function updateTicket(id: string, patch: { status?: Status; priority?: Priority; assignedDept?: string; note?: string }, adminName: string) {
  const t = db().tickets.find((x) => x.id === id);
  if (!t) return undefined;
  const now = new Date().toISOString();
  if (patch.priority) t.priority = patch.priority;
  if (patch.assignedDept !== undefined) t.assignedDept = patch.assignedDept || undefined;
  if (patch.status && patch.status !== t.status) {
    db().logs.push({ id: uid(), ticketId: id, from: t.status, to: patch.status, note: patch.note || (t.assignedDept ? `Handled by ${t.assignedDept}` : "Status updated"), changedByName: adminName, createdAt: now });
    t.status = patch.status;
    t.resolvedAt = patch.status === "FIXED" ? now : undefined;
  }
  t.updatedAt = now;
  save();
  return view(t);
}
export function bulkUpdate(ids: string[], patch: { status?: Status; assignedDept?: string }, adminName: string) {
  let n = 0;
  for (const id of ids) if (updateTicket(id, patch, adminName)) n++;
  return n;
}
export function toggleUpvote(id: string, userId: string) {
  const t = db().tickets.find((x) => x.id === id);
  if (!t) return undefined;
  t.upvotes = t.upvotes.includes(userId) ? t.upvotes.filter((u) => u !== userId) : [...t.upvotes, userId];
  save();
  return view(t, userId);
}

/* ---------- lost & found ---------- */
export function listLostFound(f: { q?: string; type?: string; status?: string; itemCategory?: string }) {
  let rows = db().lostFound.slice();
  if (f.type) rows = rows.filter((x) => x.type === f.type);
  if (f.status) rows = rows.filter((x) => x.status === f.status);
  if (f.itemCategory) rows = rows.filter((x) => x.itemCategory === f.itemCategory);
  if (f.q) { const q = f.q.toLowerCase(); rows = rows.filter((x) => (x.title + x.description + x.location).toLowerCase().includes(q)); }
  return rows.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}
export function createLostFound(input: LostFoundInput, user: { id: string; name: string }) {
  const item: LostFoundItem = { id: uid(), ...input, contactNote: input.contactNote ?? "", status: "OPEN", reporterId: user.id, reporterName: user.name, createdAt: new Date().toISOString() };
  db().lostFound.push(item);
  save();
  return item;
}
export function updateLostFound(id: string, status: LFStatus) {
  const it = db().lostFound.find((x) => x.id === id);
  if (!it) return undefined;
  it.status = status;
  save();
  return it;
}

/* ---------- admin ---------- */
export const listAssets = () => db().assets.slice().sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate));
export function stats() {
  const t = db().tickets;
  const weekAgo = Date.now() - 7 * 86400000;
  const fixed = t.filter((x) => x.resolvedAt);
  const avgMs = fixed.length ? fixed.reduce((s, x) => s + (+new Date(x.resolvedAt!) - +new Date(x.createdAt)), 0) / fixed.length : 0;
  return {
    open: t.filter((x) => x.status === "OPEN").length,
    inProgress: t.filter((x) => x.status === "IN_PROGRESS").length,
    fixedThisWeek: t.filter((x) => x.resolvedAt && +new Date(x.resolvedAt) > weekAgo).length,
    avgResolutionDays: Math.round((avgMs / 86400000) * 10) / 10,
    safetyOpen: t.filter((x) => x.isSafety && x.status !== "FIXED").length,
    lostFoundOpen: db().lostFound.filter((x) => x.status === "OPEN").length,
  };
}
export const getLostFound = (id: string) => db().lostFound.find((x) => x.id === id);
