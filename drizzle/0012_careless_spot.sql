CREATE TABLE `staff_pending_emails` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`displayName` varchar(255) NOT NULL,
	`permissions` text NOT NULL,
	`addedBy` int NOT NULL,
	`activatedAt` timestamp,
	`activatedUserId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `staff_pending_emails_id` PRIMARY KEY(`id`),
	CONSTRAINT `staff_pending_emails_email_unique` UNIQUE(`email`)
);
