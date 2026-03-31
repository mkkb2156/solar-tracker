CREATE TABLE wash_records (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  operator   text NOT NULL,
  sheets     integer NOT NULL CHECK (sheets > 0),
  hours      integer NOT NULL CHECK (hours >= 0),
  minutes    integer NOT NULL CHECK (minutes >= 0 AND minutes <= 59),
  total_min  integer NOT NULL CHECK (total_min > 0),
  efficiency numeric(8,2) NOT NULL,
  note       text NOT NULL DEFAULT ''
);

CREATE INDEX idx_wash_records_created_at ON wash_records (created_at DESC);

-- Disable RLS (no auth, public read/write)
ALTER TABLE wash_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all access" ON wash_records
  FOR ALL
  USING (true)
  WITH CHECK (true);
