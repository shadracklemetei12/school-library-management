CREATE TABLE `authors` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`bio` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `authors_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `bookAuthors` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bookId` int NOT NULL,
	`authorId` int NOT NULL,
	`orderIndex` int DEFAULT 0,
	CONSTRAINT `bookAuthors_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `books` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`isbn` varchar(20),
	`description` text,
	`publisherId` int,
	`categoryId` int,
	`publicationYear` int,
	`totalCopies` int NOT NULL DEFAULT 1,
	`availableCopies` int NOT NULL DEFAULT 1,
	`coverImageUrl` text,
	`coverImageKey` text,
	`qrCode` text,
	`barcode` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `books_id` PRIMARY KEY(`id`),
	CONSTRAINT `books_isbn_unique` UNIQUE(`isbn`),
	CONSTRAINT `books_barcode_unique` UNIQUE(`barcode`)
);
--> statement-breakpoint
CREATE TABLE `borrows` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bookId` int NOT NULL,
	`userId` int NOT NULL,
	`borrowDate` timestamp NOT NULL DEFAULT (now()),
	`dueDate` datetime NOT NULL,
	`returnDate` datetime,
	`status` enum('pending','active','returned','overdue') NOT NULL DEFAULT 'pending',
	`issuedBy` int,
	`returnedBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `borrows_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `categories_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `feedback` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`feedbackType` enum('suggestion','complaint','praise') NOT NULL,
	`subject` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`isResolved` boolean DEFAULT false,
	`response` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `feedback_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `fineConfigs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`perDayRate` decimal(10,2) NOT NULL,
	`maxFine` decimal(10,2),
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `fineConfigs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `fines` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`borrowId` int,
	`amount` decimal(10,2) NOT NULL,
	`reason` varchar(255) NOT NULL,
	`status` enum('pending','paid','waived') NOT NULL DEFAULT 'pending',
	`paidDate` datetime,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `fines_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('overdue','reservation_ready','return_reminder','fine_alert','system') NOT NULL,
	`title` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`isRead` boolean DEFAULT false,
	`relatedBookId` int,
	`relatedBorrowId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `publishers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`address` text,
	`website` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `publishers_id` PRIMARY KEY(`id`),
	CONSTRAINT `publishers_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `reservations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bookId` int NOT NULL,
	`userId` int NOT NULL,
	`reservationDate` timestamp NOT NULL DEFAULT (now()),
	`status` enum('pending','ready','cancelled','expired') NOT NULL DEFAULT 'pending',
	`queuePosition` int NOT NULL,
	`expiryDate` datetime,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reservations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `reviews` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bookId` int NOT NULL,
	`userId` int NOT NULL,
	`rating` int NOT NULL,
	`comment` text,
	`isApproved` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reviews_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userProfiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`studentId` varchar(50),
	`institution` varchar(255),
	`phone` varchar(20),
	`avatarUrl` text,
	`avatarKey` text,
	`bio` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userProfiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `userProfiles_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE INDEX `isbn_idx` ON `books` (`isbn`);--> statement-breakpoint
CREATE INDEX `title_idx` ON `books` (`title`);--> statement-breakpoint
CREATE INDEX `category_idx` ON `books` (`categoryId`);--> statement-breakpoint
CREATE INDEX `user_idx` ON `borrows` (`userId`);--> statement-breakpoint
CREATE INDEX `book_idx` ON `borrows` (`bookId`);--> statement-breakpoint
CREATE INDEX `status_idx` ON `borrows` (`status`);--> statement-breakpoint
CREATE INDEX `user_idx` ON `feedback` (`userId`);--> statement-breakpoint
CREATE INDEX `user_idx` ON `fines` (`userId`);--> statement-breakpoint
CREATE INDEX `status_idx` ON `fines` (`status`);--> statement-breakpoint
CREATE INDEX `user_idx` ON `notifications` (`userId`);--> statement-breakpoint
CREATE INDEX `user_idx` ON `reservations` (`userId`);--> statement-breakpoint
CREATE INDEX `book_idx` ON `reservations` (`bookId`);--> statement-breakpoint
CREATE INDEX `status_idx` ON `reservations` (`status`);--> statement-breakpoint
CREATE INDEX `book_idx` ON `reviews` (`bookId`);--> statement-breakpoint
CREATE INDEX `user_idx` ON `reviews` (`userId`);