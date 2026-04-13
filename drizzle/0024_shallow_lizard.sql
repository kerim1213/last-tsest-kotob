CREATE TABLE `working_hours` (
	`id` int AUTO_INCREMENT NOT NULL,
	`dayKey` varchar(20) NOT NULL,
	`dayLabel` varchar(50) NOT NULL,
	`isOpen` int NOT NULL DEFAULT 1,
	`openTime` varchar(10) NOT NULL DEFAULT '08:00',
	`closeTime` varchar(10) NOT NULL DEFAULT '17:00',
	`sortOrder` int NOT NULL DEFAULT 0,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `working_hours_id` PRIMARY KEY(`id`),
	CONSTRAINT `working_hours_dayKey_unique` UNIQUE(`dayKey`)
);
