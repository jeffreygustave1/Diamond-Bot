ALTER TABLE voice_rooms ADD COLUMN room_type TEXT NOT NULL DEFAULT 'voice' CHECK (room_type IN ('voice', 'video'));
