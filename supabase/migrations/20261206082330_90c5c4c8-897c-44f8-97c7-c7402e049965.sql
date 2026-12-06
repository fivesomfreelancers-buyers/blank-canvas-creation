-- The plan row lock needs UPDATE visibility, which approved instructors deliberately lack.
-- Run this trigger's existing, explicit authorization checks as its owner instead.
ALTER FUNCTION public.academy_validate_live_schedule() SECURITY DEFINER;
ALTER FUNCTION public.academy_validate_live_schedule() SET search_path = public;