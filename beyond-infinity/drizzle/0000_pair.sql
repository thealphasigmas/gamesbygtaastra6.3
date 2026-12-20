CREATE TABLE pair_rooms (
 code TEXT PRIMARY KEY, expires INTEGER NOT NULL, akey TEXT NOT NULL, bkey TEXT,
 a TEXT, b TEXT, atime INTEGER DEFAULT 0, btime INTEGER DEFAULT 0,
 stage INTEGER DEFAULT 0, ready INTEGER DEFAULT 0
);
--> statement-breakpoint
CREATE INDEX pair_expiry ON pair_rooms(expires);
