import { eq, and, or, like, gte, lte, desc, asc, count } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser, users, userProfiles, books, categories, authors, publishers,
  bookAuthors, borrows, reservations, fines, reviews, feedback, notifications,
  fineConfigs, User, UserProfile, Book, Category, Author, Publisher,
  Borrow, Reservation, Fine, Review, Feedback, Notification, FineConfig
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ User Profile Queries ============

export async function getUserProfile(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function upsertUserProfile(userId: number, data: Partial<UserProfile>) {
  const db = await getDb();
  if (!db) return;
  const existing = await getUserProfile(userId);
  if (existing) {
    await db.update(userProfiles).set(data).where(eq(userProfiles.userId, userId));
  } else {
    await db.insert(userProfiles).values({ userId, ...data } as any);
  }
}

// ============ Book Queries ============

export async function getBooks(limit = 20, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(books).limit(limit).offset(offset);
}

export async function searchBooks(query: string, limit = 20, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(books)
    .where(
      or(
        like(books.title, `%${query}%`),
        like(books.isbn, `%${query}%`),
        like(books.description, `%${query}%`)
      )
    )
    .limit(limit)
    .offset(offset);
}

export async function getBookById(bookId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(books).where(eq(books.id, bookId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getBooksByCategory(categoryId: number, limit = 20, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(books)
    .where(eq(books.categoryId, categoryId))
    .limit(limit)
    .offset(offset);
}

export async function createBook(data: any) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.insert(books).values(data);
  return result;
}

export async function updateBook(bookId: number, data: Partial<Book>) {
  const db = await getDb();
  if (!db) return;
  await db.update(books).set(data).where(eq(books.id, bookId));
}

export async function deleteBook(bookId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(books).where(eq(books.id, bookId));
}

// ============ Category Queries ============

export async function getCategories() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(categories);
}

export async function getCategoryById(categoryId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(categories).where(eq(categories.id, categoryId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createCategory(data: any) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.insert(categories).values(data);
  return result;
}

// ============ Author Queries ============

export async function getAuthors() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(authors);
}

export async function getAuthorById(authorId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(authors).where(eq(authors.id, authorId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createAuthor(data: any) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.insert(authors).values(data);
  return result;
}

// ============ Publisher Queries ============

export async function getPublishers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(publishers);
}

export async function getPublisherById(publisherId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(publishers).where(eq(publishers.id, publisherId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createPublisher(data: any) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.insert(publishers).values(data);
  return result;
}

// ============ Borrow Queries ============

export async function getUserBorrows(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(borrows).where(eq(borrows.userId, userId));
}

export async function getActiveBorrows(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(borrows)
    .where(and(eq(borrows.userId, userId), or(eq(borrows.status, 'active'), eq(borrows.status, 'overdue'))));
}

export async function getBorrowById(borrowId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(borrows).where(eq(borrows.id, borrowId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createBorrow(data: any) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.insert(borrows).values(data);
  return result;
}

export async function updateBorrow(borrowId: number, data: Partial<Borrow>) {
  const db = await getDb();
  if (!db) return;
  await db.update(borrows).set(data).where(eq(borrows.id, borrowId));
}

export async function getOverdueBorrows() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(borrows).where(eq(borrows.status, 'overdue'));
}

// ============ Reservation Queries ============

export async function getUserReservations(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(reservations).where(eq(reservations.userId, userId));
}

export async function getBookReservations(bookId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(reservations)
    .where(and(eq(reservations.bookId, bookId), eq(reservations.status, 'pending')))
    .orderBy(asc(reservations.queuePosition));
}

export async function createReservation(data: any) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.insert(reservations).values(data);
  return result;
}

export async function updateReservation(reservationId: number, data: Partial<Reservation>) {
  const db = await getDb();
  if (!db) return;
  await db.update(reservations).set(data).where(eq(reservations.id, reservationId));
}

// ============ Fine Queries ============

export async function getUserFines(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(fines).where(eq(fines.userId, userId));
}

export async function getPendingFines(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(fines)
    .where(and(eq(fines.userId, userId), eq(fines.status, 'pending')));
}

export async function createFine(data: any) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.insert(fines).values(data);
  return result;
}

export async function updateFine(fineId: number, data: Partial<Fine>) {
  const db = await getDb();
  if (!db) return;
  await db.update(fines).set(data).where(eq(fines.id, fineId));
}

export async function getFineConfigs() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(fineConfigs).where(eq(fineConfigs.isActive, true));
}

// ============ Review Queries ============

export async function getBookReviews(bookId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(reviews)
    .where(and(eq(reviews.bookId, bookId), eq(reviews.isApproved, true)));
}

export async function createReview(data: any) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.insert(reviews).values(data);
  return result;
}

export async function getPendingReviews() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(reviews).where(eq(reviews.isApproved, false));
}

export async function approveReview(reviewId: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(reviews).set({ isApproved: true }).where(eq(reviews.id, reviewId));
}

// ============ Feedback Queries ============

export async function createFeedback(data: any) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.insert(feedback).values(data);
  return result;
}

export async function getFeedback(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(feedback).orderBy(desc(feedback.createdAt)).limit(limit).offset(offset);
}

export async function updateFeedback(feedbackId: number, data: Partial<Feedback>) {
  const db = await getDb();
  if (!db) return;
  await db.update(feedback).set(data).where(eq(feedback.id, feedbackId));
}

// ============ Notification Queries ============

export async function getUserNotifications(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt));
}

export async function createNotification(data: any) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.insert(notifications).values(data);
  return result;
}

export async function markNotificationAsRead(notificationId: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, notificationId));
}

// ============ Analytics Queries ============

export async function getTotalBooks() {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select({ count: count() }).from(books);
  return result[0]?.count || 0;
}

export async function getActiveBorrowsCount() {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select({ count: count() }).from(borrows)
    .where(or(eq(borrows.status, 'active'), eq(borrows.status, 'overdue')));
  return result[0]?.count || 0;
}

export async function getOverdueBorrowsCount() {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select({ count: count() }).from(borrows).where(eq(borrows.status, 'overdue'));
  return result[0]?.count || 0;
}

export async function getTotalUsers() {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select({ count: count() }).from(users);
  return result[0]?.count || 0;
}

export async function getTotalFinesRevenue() {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select({ total: count() }).from(fines).where(eq(fines.status, 'paid'));
  return result[0]?.total || 0;
}
