-- ════════════════════════════════════════════════════════════════════
--  TasaIA — Auditoría de Supabase
--  Ejecutar en: Supabase Dashboard → SQL Editor (uno por uno)
--  Devuelve el esquema real para completar el mapa P3 y verificar RLS (P4).
--  Copia los resultados y pásamelos para cerrar el informe de BD.
-- ════════════════════════════════════════════════════════════════════

-- 1) TODAS las tablas del esquema public + si tienen RLS activado
--    (P4 CRÍTICO: rowsecurity = false significa tabla SIN protección)
select
  c.relname                          as tabla,
  c.relrowsecurity                   as rls_activado,
  c.relforcerowsecurity              as rls_forzado,
  (select count(*) from pg_policies p where p.tablename = c.relname) as num_politicas,
  pg_size_pretty(pg_total_relation_size(c.oid))                      as tamano,
  s.n_live_tup                       as filas_aprox
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
left join pg_stat_user_tables s on s.relid = c.oid
where n.nspname = 'public' and c.relkind = 'r'
order by c.relrowsecurity asc, c.relname;   -- las SIN rls salen primero

-- 2) Políticas RLS detalladas (qué permite cada una)
select schemaname, tablename, policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'public'
order by tablename, policyname;

-- 3) Columnas de todas las tablas (para detectar columnas sin uso / normalización)
select table_name, column_name, data_type, is_nullable, column_default
from information_schema.columns
where table_schema = 'public'
order by table_name, ordinal_position;

-- 4) Triggers
select event_object_table as tabla, trigger_name, event_manipulation as evento,
       action_timing as momento, action_statement as accion
from information_schema.triggers
where trigger_schema = 'public'
order by tabla, trigger_name;

-- 5) Funciones / procedimientos en la base de datos (RPC)
select p.proname as funcion, pg_get_function_arguments(p.oid) as args,
       l.lanname as lenguaje
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
join pg_language l on l.oid = p.prolang
where n.nspname = 'public'
order by p.proname;

-- 6) Buckets de Storage + si son públicos (P4: público = cualquiera lee)
select id as bucket, public as es_publico, file_size_limit, allowed_mime_types
from storage.buckets
order by id;

-- 7) Políticas de Storage
select policyname, cmd, roles, qual
from pg_policies
where schemaname = 'storage'
order by policyname;

-- 8) Tablas con 0 filas (candidatas a redundantes / sin uso real)
select relname as tabla, n_live_tup as filas
from pg_stat_user_tables
where schemaname = 'public' and n_live_tup = 0
order by relname;

-- 9) Detectar posibles tablas legacy por nombre (v1/v2/old/temp/backup)
select c.relname
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r'
  and (c.relname ~ '(_v[0-9]|_old$|_bak$|_backup$|_temp$|_tmp$|_copy$)')
order by c.relname;

-- ════════════════════════════════════════════════════════════════════
--  Para listar las Edge Functions desplegadas (no es SQL):
--    supabase functions list
--  Compáralas con la lista de funciones REALMENTE llamadas por el
--  frontend (ver el informe) para borrar las versiones muertas.
-- ════════════════════════════════════════════════════════════════════
