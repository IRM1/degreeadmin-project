\connect degreeadmin_docker;

-- Wipe old prereqs and reset IDs
TRUNCATE TABLE prerequisites RESTART IDENTITY CASCADE;


INSERT INTO prerequisites("courseId", "prerequisiteId", "minimumGrade", "createdAt", "updatedAt") VALUES
  (3,  1,  'C', NOW(), NOW()), -- CS1181  requires CS1180
  (7,  3,  'C', NOW(), NOW()), -- CS3100  requires CS1181
  (8,  7,  'C', NOW(), NOW()), -- CS3180  requires CS3100
  (9,  7,  'C', NOW(), NOW()), -- CS3200  requires CS3100
  (29, 10, 'C', NOW(), NOW()), -- CS3170  requires CEG2350
  (30, 3,  'C', NOW(), NOW()); -- CS3700  requires CS1181


INSERT INTO prerequisites("courseId", "prerequisiteId", "minimumGrade", "createdAt", "updatedAt") VALUES
  (10, 1,  'C', NOW(), NOW()), -- CEG2350 requires CS1180
  (11, 3,  'C', NOW(), NOW()), -- CEG3310 requires CS1181
  (18, 17, 'D', NOW(), NOW()), -- CEG2410 requires CEG2400
  (19, 10, 'C', NOW(), NOW()), -- CEG3400 requires CEG2350
  (20, 17, 'C', NOW(), NOW()), -- CEG3410 requires CEG2400
  (20, 1,  'D', NOW(), NOW()), -- CEG3410 also requires CS1180
  (21, 19, 'D', NOW(), NOW()), -- CEG4424 requires CEG3400
  (22, 7,  'C', NOW(), NOW()), -- CEG4430 requires CS3100
  (13, 3,  'C', NOW(), NOW()), -- CEG4980 requires CS1181
  (14, 13, 'C', NOW(), NOW()); -- CEG4981 requires CEG4980


INSERT INTO prerequisites("courseId", "prerequisiteId", "minimumGrade", "createdAt", "updatedAt") VALUES
  (50, 49, 'D', NOW(), NOW()), -- MTH2310 requires MTH2300
  (52, 50, 'D', NOW(), NOW()), -- MTH2320 requires MTH2310
  (53, 50, 'D', NOW(), NOW()), -- MTH2330 requires MTH2310
  (51, 49, 'D', NOW(), NOW()), -- MTH2530 requires MTH2300
  (56, 50, 'D', NOW(), NOW()); -- MTH2800 requires MTH2310


INSERT INTO prerequisites("courseId", "prerequisiteId", "minimumGrade", "createdAt", "updatedAt") VALUES
  (32, 31, 'C', NOW(), NOW()), -- MIS3810 requires MIS3000
  (33, 31, 'D', NOW(), NOW()), -- MIS3820 requires MIS3000
  (40, 31, 'D', NOW(), NOW()), -- MIS4300 requires MIS3000
  (41, 31, 'C', NOW(), NOW()), -- MIS4600 requires MIS3000
  (42, 31, 'C', NOW(), NOW()); -- MIS4700 requires MIS3000
