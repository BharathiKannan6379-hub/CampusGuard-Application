-- ============================================================================
-- Smart Online Campus Safety and Prevention Management System
-- Phase 2: Initial Seed Data (Departments)
-- Note: Default Admin & demo accounts will be seeded programmatically via
-- Spring Boot's BCryptPasswordEncoder in Phase 5 so hashes are 100% verified.
-- ============================================================================

USE campus_safety_db;

INSERT IGNORE INTO departments (name, description) VALUES
    ('Campus Security', 'Handles physical security, access control, patrol, and emergency response.'),
    ('Anti-Ragging Committee', 'Investigates and prevents ragging and hazing incidents on campus.'),
    ('Student Welfare & Counseling', 'Supports students facing harassment, bullying, or mental health concerns.'),
    ('Disciplinary Committee', 'Handles substance/alcohol policy violations and code-of-conduct cases.'),
    ('Infrastructure & Maintenance', 'Resolves lighting, CCTV, hostel, lab, and campus facility hazards.');
