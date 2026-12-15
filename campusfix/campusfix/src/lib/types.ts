export type Role = "STUDENT" | "ADMIN";
export type Status = "OPEN" | "IN_PROGRESS" | "FIXED";
export type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type LFType = "LOST" | "FOUND";
export type LFStatus = "OPEN" | "CLAIMED" | "RETURNED";

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  department?: string;
  createdAt: string;
}
export type SessionUser = Pick<User, "id" | "name" | "email" | "role">;

export interface Ticket {
  id: string;
  title: string;
  description: string;
  category: string;
  subcategory: string;
  building: string;
  room: string;
  priority: Priority;
  isSafety: boolean;
  status: Status;
  imageUrl?: string;
  reporterId: string;
  reporterName: string;
  assignedDept?: string;
  upvotes: string[]; // user ids
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}
export type TicketView = Omit<Ticket, "upvotes"> & {
  upvoteCount: number;
  upvotedByMe: boolean;
  urgency: number;
};

export interface StatusLog {
  id: string;
  ticketId: string;
  from: Status | null;
  to: Status;
  note: string;
  changedByName: string;
  createdAt: string;
}

export interface LostFoundItem {
  id: string;
  type: LFType;
  title: string;
  description: string;
  itemCategory: string;
  location: string;
  dateOccurred: string;
  status: LFStatus;
  contactNote: string;
  reporterId: string;
  reporterName: string;
  createdAt: string;
}

export interface Asset {
  id: string;
  name: string;
  type: "CALIBRATION" | "LICENSE" | "FIRE_EQUIPMENT" | "OTHER";
  location: string;
  dueDate: string;
  status: "OK" | "DUE_SOON" | "OVERDUE";
}
