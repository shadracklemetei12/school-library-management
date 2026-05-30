import { decimal, int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, datetime, index } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Extended users table with library-specific fields
 */
export const userProfiles = mysqlTable("userProfiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  studentId: varchar("studentId", { length: 50 }),
  institution: varchar("institution", { length: 255 }),
  phone: varchar("phone", { length: 20 }),
  avatarUrl: text("avatarUrl"),
  avatarKey: text("avatarKey"),
  bio: text("bio"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = typeof userProfiles.$inferInsert;

/**
 * Book categories
 */
export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Category = typeof categories.$inferSelect;
export type InsertCategory = typeof categories.$inferInsert;

/**
 * Book authors
 */
export const authors = mysqlTable("authors", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  bio: text("bio"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Author = typeof authors.$inferSelect;
export type InsertAuthor = typeof authors.$inferInsert;

/**
 * Book publishers
 */
export const publishers = mysqlTable("publishers", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  address: text("address"),
  website: varchar("website", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Publisher = typeof publishers.$inferSelect;
export type InsertPublisher = typeof publishers.$inferInsert;

/**
 * Books in the library
 */
export const books = mysqlTable(
  "books",
  {
    id: int("id").autoincrement().primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    isbn: varchar("isbn", { length: 20 }).unique(),
    description: text("description"),
    publisherId: int("publisherId"),
    categoryId: int("categoryId"),
    publicationYear: int("publicationYear"),
    totalCopies: int("totalCopies").default(1).notNull(),
    availableCopies: int("availableCopies").default(1).notNull(),
    coverImageUrl: text("coverImageUrl"),
    coverImageKey: text("coverImageKey"),
    qrCode: text("qrCode"),
    barcode: varchar("barcode", { length: 100 }).unique(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    isbnIdx: index("isbn_idx").on(table.isbn),
    titleIdx: index("title_idx").on(table.title),
    categoryIdx: index("category_idx").on(table.categoryId),
  })
);

export type Book = typeof books.$inferSelect;
export type InsertBook = typeof books.$inferInsert;

/**
 * Book-Author relationship (many-to-many)
 */
export const bookAuthors = mysqlTable("bookAuthors", {
  id: int("id").autoincrement().primaryKey(),
  bookId: int("bookId").notNull(),
  authorId: int("authorId").notNull(),
  orderIndex: int("orderIndex").default(0),
});

export type BookAuthor = typeof bookAuthors.$inferSelect;
export type InsertBookAuthor = typeof bookAuthors.$inferInsert;

/**
 * Book borrowing records
 */
export const borrows = mysqlTable(
  "borrows",
  {
    id: int("id").autoincrement().primaryKey(),
    bookId: int("bookId").notNull(),
    userId: int("userId").notNull(),
    borrowDate: timestamp("borrowDate").defaultNow().notNull(),
    dueDate: datetime("dueDate").notNull(),
    returnDate: datetime("returnDate"),
    status: mysqlEnum("status", ["pending", "active", "returned", "overdue"]).default("pending").notNull(),
    issuedBy: int("issuedBy"),
    returnedBy: int("returnedBy"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdx: index("user_idx").on(table.userId),
    bookIdx: index("book_idx").on(table.bookId),
    statusIdx: index("status_idx").on(table.status),
  })
);

export type Borrow = typeof borrows.$inferSelect;
export type InsertBorrow = typeof borrows.$inferInsert;

/**
 * Book reservations
 */
export const reservations = mysqlTable(
  "reservations",
  {
    id: int("id").autoincrement().primaryKey(),
    bookId: int("bookId").notNull(),
    userId: int("userId").notNull(),
    reservationDate: timestamp("reservationDate").defaultNow().notNull(),
    status: mysqlEnum("status", ["pending", "ready", "cancelled", "expired"]).default("pending").notNull(),
    queuePosition: int("queuePosition").notNull(),
    expiryDate: datetime("expiryDate"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdx: index("user_idx").on(table.userId),
    bookIdx: index("book_idx").on(table.bookId),
    statusIdx: index("status_idx").on(table.status),
  })
);

export type Reservation = typeof reservations.$inferSelect;
export type InsertReservation = typeof reservations.$inferInsert;

/**
 * Fine configuration and tracking
 */
export const fineConfigs = mysqlTable("fineConfigs", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  perDayRate: decimal("perDayRate", { precision: 10, scale: 2 }).notNull(),
  maxFine: decimal("maxFine", { precision: 10, scale: 2 }),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type FineConfig = typeof fineConfigs.$inferSelect;
export type InsertFineConfig = typeof fineConfigs.$inferInsert;

/**
 * Fine records
 */
export const fines = mysqlTable(
  "fines",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    borrowId: int("borrowId"),
    amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
    reason: varchar("reason", { length: 255 }).notNull(),
    status: mysqlEnum("status", ["pending", "paid", "waived"]).default("pending").notNull(),
    paidDate: datetime("paidDate"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdx: index("user_idx").on(table.userId),
    statusIdx: index("status_idx").on(table.status),
  })
);

export type Fine = typeof fines.$inferSelect;
export type InsertFine = typeof fines.$inferInsert;

/**
 * Book reviews and ratings
 */
export const reviews = mysqlTable(
  "reviews",
  {
    id: int("id").autoincrement().primaryKey(),
    bookId: int("bookId").notNull(),
    userId: int("userId").notNull(),
    rating: int("rating").notNull(),
    comment: text("comment"),
    isApproved: boolean("isApproved").default(false),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    bookIdx: index("book_idx").on(table.bookId),
    userIdx: index("user_idx").on(table.userId),
  })
);

export type Review = typeof reviews.$inferSelect;
export type InsertReview = typeof reviews.$inferInsert;

/**
 * Library feedback and suggestions
 */
export const feedback = mysqlTable(
  "feedback",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    feedbackType: mysqlEnum("feedbackType", ["suggestion", "complaint", "praise"]).notNull(),
    subject: varchar("subject", { length: 255 }).notNull(),
    message: text("message").notNull(),
    isResolved: boolean("isResolved").default(false),
    response: text("response"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdx: index("user_idx").on(table.userId),
  })
);

export type Feedback = typeof feedback.$inferSelect;
export type InsertFeedback = typeof feedback.$inferInsert;

/**
 * Notification logs
 */
export const notifications = mysqlTable(
  "notifications",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    type: mysqlEnum("type", ["overdue", "reservation_ready", "return_reminder", "fine_alert", "system"]).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    message: text("message").notNull(),
    isRead: boolean("isRead").default(false),
    relatedBookId: int("relatedBookId"),
    relatedBorrowId: int("relatedBorrowId"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    userIdx: index("user_idx").on(table.userId),
  })
);

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;