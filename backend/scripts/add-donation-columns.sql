-- Add new columns to donations table for in-kind donations
-- Run this with: psql -U postgres -d charitycare -f add-donation-columns.sql

-- Add new columns
ALTER TABLE donations 
ADD COLUMN IF NOT EXISTS donor_name VARCHAR(255),
ADD COLUMN IF NOT EXISTS donor_email VARCHAR(255),
ADD COLUMN IF NOT EXISTS donor_contact VARCHAR(100),
ADD COLUMN IF NOT EXISTS donor_type VARCHAR(20),
ADD COLUMN IF NOT EXISTS donation_type VARCHAR(100),
ADD COLUMN IF NOT EXISTS items TEXT,
ADD COLUMN IF NOT EXISTS value DECIMAL(12,2);

-- Add check constraint for donor_type
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'donations_donor_type_check'
  ) THEN
    ALTER TABLE donations 
    ADD CONSTRAINT donations_donor_type_check 
    CHECK (donor_type IN ('individual', 'company', 'government'));
  END IF;
END $$;

-- Make amount nullable for in-kind donations
ALTER TABLE donations 
ALTER COLUMN amount DROP NOT NULL;

-- Make payment_method nullable for in-kind donations
ALTER TABLE donations 
ALTER COLUMN payment_method DROP NOT NULL;

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_donations_donor_type ON donations(donor_type);
CREATE INDEX IF NOT EXISTS idx_donations_donation_type ON donations(donation_type);

-- Display success message
SELECT 'Donations table updated successfully!' as message;
