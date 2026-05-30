import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure, adminProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import * as db from "./db";
import { storagePut } from "./storage";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ============ User Profile Routes ============
  profile: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      const profile = await db.getUserProfile(ctx.user.id);
      const user = await db.getUserByOpenId(ctx.user.openId);
      return { user, profile };
    }),

    update: protectedProcedure
      .input(z.object({
        studentId: z.string().optional(),
        institution: z.string().optional(),
        phone: z.string().optional(),
        bio: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.upsertUserProfile(ctx.user.id, input);
        return { success: true };
      }),

    uploadAvatar: protectedProcedure
      .input(z.object({
        fileName: z.string(),
        fileData: z.string(),
        mimeType: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const buffer = Buffer.from(input.fileData, 'base64');
        const { url, key } = await storagePut(
          `avatars/${ctx.user.id}-${Date.now()}.jpg`,
          buffer,
          input.mimeType
        );
        await db.upsertUserProfile(ctx.user.id, { avatarUrl: url, avatarKey: key });
        return { url, key };
      }),
  }),

  // ============ Book Catalog Routes ============
  books: router({
    list: publicProcedure
      .input(z.object({
        limit: z.number().default(20),
        offset: z.number().default(0),
      }))
      .query(async ({ input }) => {
        return db.getBooks(input.limit, input.offset);
      }),

    search: publicProcedure
      .input(z.object({
        query: z.string(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      }))
      .query(async ({ input }) => {
        return db.searchBooks(input.query, input.limit, input.offset);
      }),

    getById: publicProcedure
      .input(z.object({ bookId: z.number() }))
      .query(async ({ input }) => {
        return db.getBookById(input.bookId);
      }),

    getByCategory: publicProcedure
      .input(z.object({
        categoryId: z.number(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      }))
      .query(async ({ input }) => {
        return db.getBooksByCategory(input.categoryId, input.limit, input.offset);
      }),

    create: adminProcedure
      .input(z.object({
        title: z.string(),
        isbn: z.string().optional(),
        description: z.string().optional(),
        publisherId: z.number().optional(),
        categoryId: z.number().optional(),
        publicationYear: z.number().optional(),
        totalCopies: z.number().default(1),
        availableCopies: z.number().default(1),
      }))
      .mutation(async ({ input }) => {
        const result = await db.createBook(input);
        return result;
      }),

    update: adminProcedure
      .input(z.object({
        bookId: z.number(),
        title: z.string().optional(),
        isbn: z.string().optional(),
        description: z.string().optional(),
        publisherId: z.number().optional(),
        categoryId: z.number().optional(),
        publicationYear: z.number().optional(),
        totalCopies: z.number().optional(),
        availableCopies: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { bookId, ...data } = input;
        await db.updateBook(bookId, data);
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ bookId: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteBook(input.bookId);
        return { success: true };
      }),

    uploadCover: adminProcedure
      .input(z.object({
        bookId: z.number(),
        fileData: z.string(),
        mimeType: z.string(),
      }))
      .mutation(async ({ input }) => {
        const buffer = Buffer.from(input.fileData, 'base64');
        const { url, key } = await storagePut(
          `book-covers/${input.bookId}-${Date.now()}.jpg`,
          buffer,
          input.mimeType
        );
        await db.updateBook(input.bookId, { coverImageUrl: url, coverImageKey: key });
        return { url, key };
      }),
  }),

  // ============ Category Routes ============
  categories: router({
    list: publicProcedure.query(() => db.getCategories()),

    create: adminProcedure
      .input(z.object({
        name: z.string(),
        description: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const result = await db.createCategory(input);
        return result;
      }),
  }),

  // ============ Author Routes ============
  authors: router({
    list: publicProcedure.query(() => db.getAuthors()),

    create: adminProcedure
      .input(z.object({
        name: z.string(),
        bio: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const result = await db.createAuthor(input);
        return result;
      }),
  }),

  // ============ Publisher Routes ============
  publishers: router({
    list: publicProcedure.query(() => db.getPublishers()),

    create: adminProcedure
      .input(z.object({
        name: z.string(),
        address: z.string().optional(),
        website: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const result = await db.createPublisher(input);
        return result;
      }),
  }),

  // ============ Borrow Routes ============
  borrows: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserBorrows(ctx.user.id);
    }),

    getActive: protectedProcedure.query(async ({ ctx }) => {
      return db.getActiveBorrows(ctx.user.id);
    }),

    request: protectedProcedure
      .input(z.object({ bookId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const book = await db.getBookById(input.bookId);
        if (!book || book.availableCopies <= 0) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Book not available" });
        }

        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 14);

        const borrow = await db.createBorrow({
          bookId: input.bookId,
          userId: ctx.user.id,
          dueDate,
          status: 'pending',
        });

        await db.updateBook(input.bookId, {
          availableCopies: book.availableCopies - 1,
        });

        return borrow;
      }),

    approve: adminProcedure
      .input(z.object({ borrowId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const borrow = await db.getBorrowById(input.borrowId);
        if (!borrow) throw new TRPCError({ code: "NOT_FOUND" });

        await db.updateBorrow(input.borrowId, {
          status: 'active',
          issuedBy: ctx.user.id,
        });

        return { success: true };
      }),

    return: adminProcedure
      .input(z.object({ borrowId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const borrow = await db.getBorrowById(input.borrowId);
        if (!borrow) throw new TRPCError({ code: "NOT_FOUND" });

        const book = await db.getBookById(borrow.bookId);
        if (book) {
          await db.updateBook(borrow.bookId, {
            availableCopies: book.availableCopies + 1,
          });
        }

        await db.updateBorrow(input.borrowId, {
          status: 'returned',
          returnDate: new Date(),
          returnedBy: ctx.user.id,
        });

        return { success: true };
      }),

    getAll: adminProcedure.query(() => {
      return db.getOverdueBorrows();
    }),
  }),

  // ============ Reservation Routes ============
  reservations: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserReservations(ctx.user.id);
    }),

    create: protectedProcedure
      .input(z.object({ bookId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const existing = await db.getBookReservations(input.bookId);
        const queuePosition = existing.length + 1;

        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 30);

        const reservation = await db.createReservation({
          bookId: input.bookId,
          userId: ctx.user.id,
          queuePosition,
          expiryDate,
          status: 'pending',
        });

        return reservation;
      }),

    cancel: protectedProcedure
      .input(z.object({ reservationId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.updateReservation(input.reservationId, { status: 'cancelled' });
        return { success: true };
      }),
  }),

  // ============ Fine Routes ============
  fines: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserFines(ctx.user.id);
    }),

    getPending: protectedProcedure.query(async ({ ctx }) => {
      return db.getPendingFines(ctx.user.id);
    }),

    getConfigs: publicProcedure.query(() => {
      return db.getFineConfigs();
    }),

    payFine: protectedProcedure
      .input(z.object({ fineId: z.number() }))
      .mutation(async ({ input }) => {
        await db.updateFine(input.fineId, {
          status: 'paid',
          paidDate: new Date(),
        });
        return { success: true };
      }),

    waiverRequest: adminProcedure
      .input(z.object({ fineId: z.number() }))
      .mutation(async ({ input }) => {
        await db.updateFine(input.fineId, { status: 'waived' });
        return { success: true };
      }),
  }),

  // ============ Review Routes ============
  reviews: router({
    getByBook: publicProcedure
      .input(z.object({ bookId: z.number() }))
      .query(async ({ input }) => {
        return db.getBookReviews(input.bookId);
      }),

    create: protectedProcedure
      .input(z.object({
        bookId: z.number(),
        rating: z.number().min(1).max(5),
        comment: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const review = await db.createReview({
          bookId: input.bookId,
          userId: ctx.user.id,
          rating: input.rating,
          comment: input.comment,
          isApproved: false,
        });
        return review;
      }),

    getPending: adminProcedure.query(() => {
      return db.getPendingReviews();
    }),

    approve: adminProcedure
      .input(z.object({ reviewId: z.number() }))
      .mutation(async ({ input }) => {
        await db.approveReview(input.reviewId);
        return { success: true };
      }),
  }),

  // ============ Feedback Routes ============
  feedback: router({
    create: protectedProcedure
      .input(z.object({
        feedbackType: z.enum(['suggestion', 'complaint', 'praise']),
        subject: z.string(),
        message: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const result = await db.createFeedback({
          userId: ctx.user.id,
          ...input,
        });
        return result;
      }),

    list: adminProcedure
      .input(z.object({
        limit: z.number().default(50),
        offset: z.number().default(0),
      }))
      .query(async ({ input }) => {
        return db.getFeedback(input.limit, input.offset);
      }),

    respond: adminProcedure
      .input(z.object({
        feedbackId: z.number(),
        response: z.string(),
      }))
      .mutation(async ({ input }) => {
        await db.updateFeedback(input.feedbackId, {
          response: input.response,
          isResolved: true,
        });
        return { success: true };
      }),
  }),

  // ============ Notification Routes ============
  notifications: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserNotifications(ctx.user.id);
    }),

    markAsRead: protectedProcedure
      .input(z.object({ notificationId: z.number() }))
      .mutation(async ({ input }) => {
        await db.markNotificationAsRead(input.notificationId);
        return { success: true };
      }),
  }),

  // ============ Analytics Routes ============
  analytics: router({
    dashboard: adminProcedure.query(async () => {
      const [totalBooks, activeBorrows, overdueCount, totalUsers, finesRevenue] = await Promise.all([
        db.getTotalBooks(),
        db.getActiveBorrowsCount(),
        db.getOverdueBorrowsCount(),
        db.getTotalUsers(),
        db.getTotalFinesRevenue(),
      ]);

      return {
        totalBooks,
        activeBorrows,
        overdueCount,
        totalUsers,
        finesRevenue,
      };
    }),
  }),
});

export type AppRouter = typeof appRouter;
