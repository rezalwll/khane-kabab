-- Set the initial schedule only for restaurants without saved hours.
INSERT INTO "opening_hours" ("day_of_week", "open_time", "close_time", "is_closed")
SELECT day_number, TIME '12:15', TIME '23:00', false
FROM generate_series(0, 6) AS days(day_number)
WHERE NOT EXISTS (SELECT 1 FROM "opening_hours");
