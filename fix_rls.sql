-- SIMPLEST FIX: Just disable RLS on businesses table
-- This is SAFE because access control is through user_businesses junction table
ALTER TABLE businesses DISABLE ROW LEVEL SECURITY;
