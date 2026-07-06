-- Extend roles
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'radiologist';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'bloodbank';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'inventory';