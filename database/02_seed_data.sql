-- Lead Management System - Seed / Sample Data Script
-- Includes existing records from lead_management.sql plus expanded sample data
-- Safe to re-run (uses INSERT IGNORE)

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

USE `lead_management`;

-- --------------------------------------------------------
-- Seed `users`
-- Existing password hashes preserved; admin@example.com uses 'Admin@123' and user@example.com uses 'User@123'
-- --------------------------------------------------------
INSERT IGNORE INTO `users` (`id`, `name`, `email`, `password_hash`, `role`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'Admin', 'admin@example.com', '$2y$12$vFHnD5wlFvKaaDeWkGslf.aFNTZ95lMePZnlHInBSR3HjU0IfF7YS', 'admin', 1, '2026-12-25 20:12:55', '2026-12-25 20:12:55'),
(2, 'Normal User', 'user@example.com', '$2y$12$El3hECczJx/xanZYwHErs.c6YMDCLzJ5J/M0cf8Afa.vWOXq7dhmi', 'user', 1, '2026-12-25 20:12:55', '2026-12-25 20:12:55'),
(4, 'Admin2', 'admin2@gmail.com', '$2y$12$bd/3OiOzPyVWmFQ8DbgUt.VK90plCFmonTl79eKzShxy8HggMs5N2', 'admin', 1, '2026-12-26 12:04:00', '2026-12-26 12:04:00'),
(5, 'Raj Koshta', 'rajkoshta.rk@gmail.com', '$2y$12$ura4TvSYUqsgABT4GiBkq.w6OF2DR80qcXV6BGxy5f7OYU2tU6/1q', 'user', 1, '2026-12-26 14:08:02', '2026-12-26 14:18:33'),
(6, 'Priya Sharma', 'priya.sharma@example.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', 1, '2026-12-26 15:00:00', '2026-12-26 15:00:00'),
(7, 'Vikram Patel', 'vikram.patel@example.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', 1, '2026-12-26 15:05:00', '2026-12-26 15:05:00'),
(8, 'Ananya Verma', 'ananya.verma@example.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 1, '2026-12-26 15:10:00', '2026-12-26 15:10:00');

-- --------------------------------------------------------
-- Seed `lead_statuses`
-- --------------------------------------------------------
INSERT IGNORE INTO `lead_statuses` (`id`, `name`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'New', 1, '2026-12-25 09:05:36', '2026-12-25 09:05:36'),
(2, 'Contacted', 1, '2026-12-25 09:05:36', '2026-12-25 09:05:36'),
(3, 'Interested', 1, '2026-12-25 09:05:36', '2026-12-25 09:05:36'),
(4, 'Follow-up', 1, '2026-12-25 09:05:36', '2026-12-25 09:05:36'),
(5, 'Converted', 1, '2026-12-25 09:05:36', '2026-12-25 09:05:36'),
(6, 'Not Interested', 1, '2026-12-25 09:05:36', '2026-12-26 12:30:19');

-- --------------------------------------------------------
-- Seed `leads` (existing + 15 additional leads)
-- --------------------------------------------------------
INSERT IGNORE INTO `leads` (`id`, `name`, `country_code`, `phone`, `status_id`, `created_by`, `created_at`, `updated_at`) VALUES
(10, 'Raj Koshta', '+91', '9691700898', 6, 2, '2026-12-26 12:00:50', '2026-12-26 12:31:46'),
(11, 'Shubh', '+91', '7000425510', 1, 1, '2026-12-26 12:02:32', '2026-12-26 12:02:32'),
(12, 'Ravi', '+91', '7070425510', 1, 1, '2026-12-26 12:46:24', '2026-12-26 12:46:24'),
(13, 'Test User', '+91', '1236363636', 1, 1, '2026-12-26 12:46:34', '2026-12-26 12:46:34'),
(14, 'Rohan', '+91', '8545126323', 1, 1, '2026-12-26 12:54:58', '2026-12-26 12:54:58'),
(15, 'Amit Tiwari', '+91', '9826011001', 2, 2, '2026-12-26 13:10:00', '2026-12-26 13:30:00'),
(16, 'Neha Gupta', '+91', '9826011002', 3, 5, '2026-12-26 13:15:00', '2026-12-26 14:00:00'),
(17, 'Sandeep Joshi', '+91', '9826011003', 4, 6, '2026-12-26 13:20:00', '2026-12-26 14:15:00'),
(18, 'Kavita Nair', '+91', '9826011004', 5, 1, '2026-12-26 13:25:00', '2026-12-26 15:00:00'),
(19, 'Deepak Mehta', '+91', '9826011005', 1, 7, '2026-12-26 13:30:00', '2026-12-26 13:30:00'),
(20, 'Pooja Kulkarni', '+91', '9826011006', 2, 2, '2026-12-26 13:35:00', '2026-12-26 14:10:00'),
(21, 'Arjun Reddy', '+91', '9826011007', 3, 5, '2026-12-26 13:40:00', '2026-12-26 14:30:00'),
(22, 'Meera Iyer', '+91', '9826011008', 4, 6, '2026-12-26 13:45:00', '2026-12-26 15:10:00'),
(23, 'Siddharth Jain', '+91', '9826011009', 5, 4, '2026-12-26 13:50:00', '2026-12-26 15:20:00'),
(24, 'Ritu Choudhary', '+91', '9826011010', 6, 7, '2026-12-26 13:55:00', '2026-12-26 15:30:00'),
(25, 'Liam Carter', '+1', '2025550141', 3, 1, '2026-12-26 14:00:00', '2026-12-26 15:40:00'),
(26, 'Sophia Brooks', '+1', '2025550142', 4, 2, '2026-12-26 14:05:00', '2026-12-26 15:45:00'),
(27, 'Oliver Hayes', '+44', '7700900077', 2, 5, '2026-12-26 14:10:00', '2026-12-26 15:50:00'),
(28, 'Harsh Vardhan', '+91', '9826011011', 1, 6, '2026-12-26 14:15:00', '2026-12-26 14:15:00'),
(29, 'Swati Deshmukh', '+91', '9826011012', 5, 8, '2026-12-26 14:20:00', '2026-12-26 16:00:00');

-- --------------------------------------------------------
-- Seed `lead_updates` (existing + history for new leads)
-- --------------------------------------------------------
INSERT IGNORE INTO `lead_updates` (`id`, `lead_id`, `status_id`, `message`, `next_interaction_date`, `created_by`, `created_at`) VALUES
(9, 10, 1, 'Lead created. Initial status: New.', NULL, 2, '2026-12-26 12:00:50'),
(10, 10, 2, 'Status changed from New to Contacted while editing the lead.', NULL, 2, '2026-12-26 12:01:05'),
(11, 10, 3, 'Status changed from Contacted to Interested while editing the lead.', NULL, 2, '2026-12-26 12:01:25'),
(12, 10, 4, 'Followup is done and next meeting at 27', '2026-12-27', 2, '2026-12-26 12:01:54'),
(13, 11, 1, 'Lead created. Initial status: New.', NULL, 1, '2026-12-26 12:02:32'),
(14, 10, 4, 'Update the status', NULL, 1, '2026-12-26 12:31:04'),
(15, 10, 6, 'Lead not interested. he dont have basic budget to start', NULL, 2, '2026-12-26 12:31:46'),
(16, 12, 1, 'Lead created. Initial status: New.', NULL, 1, '2026-12-26 12:46:24'),
(17, 13, 1, 'Lead created. Initial status: New.', NULL, 1, '2026-12-26 12:46:34'),
(18, 14, 1, 'Lead created. Initial status: New.', NULL, 1, '2026-12-26 12:54:58'),
(19, 15, 1, 'Lead created. Initial status: New.', NULL, 2, '2026-12-26 13:10:00'),
(20, 15, 2, 'Introductory call completed; shared product brochure.', '2026-12-29', 2, '2026-12-26 13:30:00'),
(21, 16, 1, 'Lead created. Initial status: New.', NULL, 5, '2026-12-26 13:15:00'),
(22, 16, 3, 'Requested live demo for sales team.', '2026-12-28', 5, '2026-12-26 14:00:00'),
(23, 17, 1, 'Lead created. Initial status: New.', NULL, 6, '2026-12-26 13:20:00'),
(24, 17, 4, 'Pricing deck sent; awaiting feedback.', '2026-12-30', 6, '2026-12-26 14:15:00'),
(25, 18, 1, 'Lead created. Initial status: New.', NULL, 1, '2026-12-26 13:25:00'),
(26, 18, 5, 'Contract signed and onboarding initiated.', NULL, 1, '2026-12-26 15:00:00'),
(27, 19, 1, 'Lead created. Initial status: New.', NULL, 7, '2026-12-26 13:30:00'),
(28, 20, 1, 'Lead created. Initial status: New.', NULL, 2, '2026-12-26 13:35:00'),
(29, 20, 2, 'Left voicemail and sent WhatsApp follow-up.', '2026-12-28', 2, '2026-12-26 14:10:00'),
(30, 21, 1, 'Lead created. Initial status: New.', NULL, 5, '2026-12-26 13:40:00'),
(31, 21, 3, 'Interested in annual plan; reviewing compliance.', '2026-12-31', 5, '2026-12-26 14:30:00'),
(32, 22, 1, 'Lead created. Initial status: New.', NULL, 6, '2026-12-26 13:45:00'),
(33, 22, 4, 'Follow-up scheduled with regional manager.', '2026-12-29', 6, '2026-12-26 15:10:00'),
(34, 23, 1, 'Lead created. Initial status: New.', NULL, 4, '2026-12-26 13:50:00'),
(35, 23, 5, 'Payment received; account activated.', NULL, 4, '2026-12-26 15:20:00'),
(36, 24, 1, 'Lead created. Initial status: New.', NULL, 7, '2026-12-26 13:55:00'),
(37, 24, 6, 'Already using a competing CRM.', NULL, 7, '2026-12-26 15:30:00'),
(38, 25, 1, 'Lead created. Initial status: New.', NULL, 1, '2026-12-26 14:00:00'),
(39, 25, 3, 'Discovery call went well; preparing proposal.', '2026-12-28', 1, '2026-12-26 15:40:00'),
(40, 26, 1, 'Lead created. Initial status: New.', NULL, 2, '2026-12-26 14:05:00'),
(41, 26, 4, 'Time-zone adjusted call booked.', '2026-12-30', 2, '2026-12-26 15:45:00'),
(42, 27, 1, 'Lead created. Initial status: New.', NULL, 5, '2026-12-26 14:10:00'),
(43, 27, 2, 'Initial email sent; waiting for reply.', '2026-12-29', 5, '2026-12-26 15:50:00'),
(44, 28, 1, 'Lead created. Initial status: New.', NULL, 6, '2026-12-26 14:15:00'),
(45, 29, 1, 'Lead created. Initial status: New.', NULL, 8, '2026-12-26 14:20:00'),
(46, 29, 5, 'Deal closed won.', NULL, 8, '2026-12-26 16:00:00');

-- --------------------------------------------------------
-- Seed `migrations` (matches CI4 migration history)
-- --------------------------------------------------------
INSERT IGNORE INTO `migrations` (`id`, `version`, `class`, `group`, `namespace`, `time`, `batch`) VALUES
(1, '2026-12-25-083904', 'App\Database\Migrations\CreateUsersTable', 'default', 'App', 1798189037, 1),
(2, '2026-12-25-083916', 'App\Database\Migrations\CreateLeadStatusesTable', 'default', 'App', 1798189037, 1),
(3, '2026-12-25-083924', 'App\Database\Migrations\CreateLeadsTable', 'default', 'App', 1798189037, 1),
(4, '2026-12-25-083934', 'App\Database\Migrations\CreateLeadUpdatesTable', 'default', 'App', 1798189037, 1),
(5, '2026-12-25-093027', 'App\Database\Migrations\CreateAuthRefreshTokensTable', 'default', 'App', 1798191263, 2);

-- --------------------------------------------------------
-- Advance AUTO_INCREMENT counters safely
-- --------------------------------------------------------
ALTER TABLE `users` AUTO_INCREMENT = 9;
ALTER TABLE `lead_statuses` AUTO_INCREMENT = 7;
ALTER TABLE `leads` AUTO_INCREMENT = 30;
ALTER TABLE `lead_updates` AUTO_INCREMENT = 47;
ALTER TABLE `migrations` AUTO_INCREMENT = 6;

COMMIT;
