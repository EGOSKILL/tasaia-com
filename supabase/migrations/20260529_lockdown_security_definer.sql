-- Bloqueo de ejecución anónima de funciones SECURITY DEFINER.
-- Revoca PUBLIC/anon y concede solo a authenticated + service_role.
DO $$
DECLARE
  fns text[] := ARRAY[
    'public.auto_confirm_email()','public.can_user_perform(uuid, text)',
    'public.check_listing_has_valuation()','public.check_professional_access(uuid)',
    'public.create_default_email_preferences()','public.create_referral_code_on_register()',
    'public.generate_referral_code(text, uuid)','public.handle_new_user()',
    'public.increment_free_valuation_used()','public.increment_promo_used_count(uuid)',
    'public.is_admin()','public.validate_promo_code(text, uuid)'
  ];
  f text;
BEGIN
  FOREACH f IN ARRAY fns LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC;', f);
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM anon;', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated, service_role;', f);
  END LOOP;
END $$;
