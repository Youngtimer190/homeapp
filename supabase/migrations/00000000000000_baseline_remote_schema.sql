-- Baseline: schemat publiczny wyekstrahowany z produkcji setdkaqucmttyqgagykv (homeapp)
-- Zrodlo: supabase db query --remote; wygenerowano 2026-12-11

-- families
create table if not exists public."families" (
  "id" uuid NOT NULL DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL,
  "family_name" text DEFAULT 'Wpisz nazwę rodziny'::text,
  "created_at" timestamp with time zone DEFAULT now(),
  "name" text DEFAULT 'Wpisz nazwę rodziny'::text
);

-- meal_base
create table if not exists public."meal_base" (
  "id" text NOT NULL,
  "user_id" uuid NOT NULL,
  "name" text,
  "meal_label" text,
  "ingredients" text,
  "notes" text,
  "created_at" timestamp with time zone DEFAULT now()
);

-- meals
create table if not exists public."meals" (
  "id" text NOT NULL,
  "user_id" uuid NOT NULL,
  "name" text NOT NULL,
  "meal_label" text,
  "date" text,
  "ingredients" text,
  "created_at" timestamp with time zone DEFAULT now(),
  "notes" text
);

-- members
create table if not exists public."members" (
  "id" text NOT NULL,
  "user_id" uuid NOT NULL,
  "name" text NOT NULL,
  "role" text,
  "age" integer,
  "email" text,
  "phone" text,
  "avatar" text,
  "birthday" text,
  "responsibilities" text,
  "created_at" timestamp with time zone DEFAULT now()
);

-- pets
create table if not exists public."pets" (
  "id" text NOT NULL,
  "user_id" uuid NOT NULL,
  "name" text NOT NULL,
  "species" text,
  "breed" text,
  "age" numeric,
  "weight" numeric,
  "color" text,
  "vet" text,
  "last_visit" text,
  "next_visit" text,
  "no_next_visit" boolean DEFAULT false,
  "vaccinations" text,
  "vaccinations_date" text,
  "deworming" text,
  "deworming_date" text,
  "tick_protection" text,
  "tick_protection_date" text,
  "notes" text,
  "created_at" timestamp with time zone DEFAULT now(),
  "birth_date" text
);

-- shopping_lists
create table if not exists public."shopping_lists" (
  "id" text NOT NULL,
  "user_id" uuid NOT NULL,
  "name" text NOT NULL,
  "items" jsonb DEFAULT '[]'::jsonb,
  "created_at" timestamp with time zone DEFAULT now()
);

-- tasks
create table if not exists public."tasks" (
  "id" text NOT NULL,
  "user_id" uuid NOT NULL,
  "title" text NOT NULL,
  "description" text,
  "assigned_to" text,
  "priority" text DEFAULT 'medium'::text,
  "status" text DEFAULT 'todo'::text,
  "due_date" text,
  "created_at" timestamp with time zone DEFAULT now(),
  "due_date_end" text
);

-- transactions
create table if not exists public."transactions" (
  "id" text NOT NULL,
  "user_id" uuid NOT NULL,
  "type" text NOT NULL,
  "category" text,
  "description" text,
  "amount" numeric NOT NULL DEFAULT 0,
  "date" text,
  "added_by" text,
  "created_at" timestamp with time zone DEFAULT now(),
  "notes" text
);

-- vehicles
create table if not exists public."vehicles" (
  "id" text NOT NULL,
  "user_id" uuid NOT NULL,
  "name" text,
  "brand" text,
  "model" text,
  "year" integer,
  "license_plate" text,
  "vin" text,
  "fuel_type" text,
  "last_service" text,
  "next_service" text,
  "unlimited_inspection" boolean DEFAULT false,
  "mileage" integer DEFAULT 0,
  "insurance" text,
  "policy_number" text,
  "created_at" timestamp with time zone DEFAULT now(),
  "insurance_company" text DEFAULT ''::text
);

alter table public."families" add constraint "families_pkey" PRIMARY KEY (id);
alter table public."families" add constraint "families_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public."families" add constraint "families_user_id_key" UNIQUE (user_id);
alter table public."meal_base" add constraint "meal_base_pkey" PRIMARY KEY (id);
alter table public."meal_base" add constraint "meal_base_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id);
alter table public."meals" add constraint "meals_pkey" PRIMARY KEY (id);
alter table public."meals" add constraint "meals_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public."members" add constraint "members_pkey" PRIMARY KEY (id);
alter table public."members" add constraint "members_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public."pets" add constraint "pets_pkey" PRIMARY KEY (id);
alter table public."pets" add constraint "pets_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public."shopping_lists" add constraint "shopping_lists_pkey" PRIMARY KEY (id);
alter table public."shopping_lists" add constraint "shopping_lists_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public."tasks" add constraint "tasks_pkey" PRIMARY KEY (id);
alter table public."tasks" add constraint "tasks_priority_check" CHECK ((priority = ANY (ARRAY['low'::text, 'medium'::text, 'high'::text])));
alter table public."tasks" add constraint "tasks_status_check" CHECK ((status = ANY (ARRAY['todo'::text, 'in-progress'::text, 'done'::text])));
alter table public."tasks" add constraint "tasks_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public."transactions" add constraint "transactions_pkey" PRIMARY KEY (id);
alter table public."transactions" add constraint "transactions_type_check" CHECK ((type = ANY (ARRAY['income'::text, 'expense'::text])));
alter table public."transactions" add constraint "transactions_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public."vehicles" add constraint "vehicles_pkey" PRIMARY KEY (id);
alter table public."vehicles" add constraint "vehicles_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

alter table public."families" enable row level security;
alter table public."meal_base" enable row level security;
alter table public."meals" enable row level security;
alter table public."members" enable row level security;
alter table public."pets" enable row level security;
alter table public."shopping_lists" enable row level security;
alter table public."tasks" enable row level security;
alter table public."transactions" enable row level security;
alter table public."vehicles" enable row level security;

create policy "families_delete" on public."families" as permissive delete ;
create policy "families_insert" on public."families" as permissive insert  with check ((auth.uid() = user_id));
create policy "families_policy" on public."families" as permissive * ;
create policy "families_select" on public."families" as permissive select ;
create policy "families_update" on public."families" as permissive update ;
create policy "own family" on public."families" as permissive *  with check ((auth.uid() = user_id));
create policy "own meal_base" on public."meal_base" as permissive *  with check ((auth.uid() = user_id));
create policy "meals_delete" on public."meals" as permissive delete ;
create policy "meals_insert" on public."meals" as permissive insert  with check ((auth.uid() = user_id));
create policy "meals_policy" on public."meals" as permissive * ;
create policy "meals_select" on public."meals" as permissive select ;
create policy "meals_update" on public."meals" as permissive update ;
create policy "own meals" on public."meals" as permissive *  with check ((auth.uid() = user_id));
create policy "members_delete" on public."members" as permissive delete ;
create policy "members_insert" on public."members" as permissive insert  with check ((auth.uid() = user_id));
create policy "members_policy" on public."members" as permissive * ;
create policy "members_select" on public."members" as permissive select ;
create policy "members_update" on public."members" as permissive update ;
create policy "own members" on public."members" as permissive *  with check ((auth.uid() = user_id));
create policy "own pets" on public."pets" as permissive *  with check ((auth.uid() = user_id));
create policy "pets_delete" on public."pets" as permissive delete ;
create policy "pets_insert" on public."pets" as permissive insert  with check ((auth.uid() = user_id));
create policy "pets_policy" on public."pets" as permissive * ;
create policy "pets_select" on public."pets" as permissive select ;
create policy "pets_update" on public."pets" as permissive update ;
create policy "own shopping_lists" on public."shopping_lists" as permissive *  with check ((auth.uid() = user_id));
create policy "shopping_lists_delete" on public."shopping_lists" as permissive delete ;
create policy "shopping_lists_insert" on public."shopping_lists" as permissive insert  with check ((auth.uid() = user_id));
create policy "shopping_lists_policy" on public."shopping_lists" as permissive * ;
create policy "shopping_lists_select" on public."shopping_lists" as permissive select ;
create policy "shopping_lists_update" on public."shopping_lists" as permissive update ;
create policy "own tasks" on public."tasks" as permissive *  with check ((auth.uid() = user_id));
create policy "tasks_delete" on public."tasks" as permissive delete ;
create policy "tasks_insert" on public."tasks" as permissive insert  with check ((auth.uid() = user_id));
create policy "tasks_policy" on public."tasks" as permissive * ;
create policy "tasks_select" on public."tasks" as permissive select ;
create policy "tasks_update" on public."tasks" as permissive update ;
create policy "own transactions" on public."transactions" as permissive *  with check ((auth.uid() = user_id));
create policy "transactions_delete" on public."transactions" as permissive delete ;
create policy "transactions_insert" on public."transactions" as permissive insert  with check ((auth.uid() = user_id));
create policy "transactions_policy" on public."transactions" as permissive * ;
create policy "transactions_select" on public."transactions" as permissive select ;
create policy "transactions_update" on public."transactions" as permissive update ;
create policy "own vehicles" on public."vehicles" as permissive *  with check ((auth.uid() = user_id));
create policy "vehicles_delete" on public."vehicles" as permissive delete ;
create policy "vehicles_insert" on public."vehicles" as permissive insert  with check ((auth.uid() = user_id));
create policy "vehicles_policy" on public."vehicles" as permissive * ;
create policy "vehicles_select" on public."vehicles" as permissive select ;
create policy "vehicles_update" on public."vehicles" as permissive update ;

CREATE OR REPLACE FUNCTION public.rls_auto_enable()
 RETURNS event_trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog'
AS $function$
DECLARE
  cmd record;
BEGIN
  FOR cmd IN
    SELECT *
    FROM pg_event_trigger_ddl_commands()
    WHERE command_tag IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      AND object_type IN ('table','partitioned table')
  LOOP
     IF cmd.schema_name IS NOT NULL AND cmd.schema_name IN ('public') AND cmd.schema_name NOT IN ('pg_catalog','information_schema') AND cmd.schema_name NOT LIKE 'pg_toast%' AND cmd.schema_name NOT LIKE 'pg_temp%' THEN
      BEGIN
        EXECUTE format('alter table if exists %s enable row level security', cmd.object_identity);
        RAISE LOG 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
      EXCEPTION
        WHEN OTHERS THEN
          RAISE LOG 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
      END;
     ELSE
        RAISE LOG 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)', cmd.object_identity, cmd.schema_name;
     END IF;
  END LOOP;
END;
$function$
;
CREATE OR REPLACE FUNCTION public.delete_user_account()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'auth'
AS $function$
DECLARE
  calling_user_id uuid;
BEGIN
  calling_user_id := auth.uid();
  
  IF calling_user_id IS NULL THEN
    RAISE EXCEPTION 'Nie jesteś zalogowany';
  END IF;

  DELETE FROM public.shopping_lists WHERE user_id = calling_user_id;
  DELETE FROM public.members WHERE user_id = calling_user_id;
  DELETE FROM public.pets WHERE user_id = calling_user_id;
  DELETE FROM public.vehicles WHERE user_id = calling_user_id;
  DELETE FROM public.meals WHERE user_id = calling_user_id;
  DELETE FROM public.tasks WHERE user_id = calling_user_id;
  DELETE FROM public.transactions WHERE user_id = calling_user_id;
  DELETE FROM public.families WHERE user_id = calling_user_id;
  DELETE FROM auth.users WHERE id = calling_user_id;
END;
$function$
;
CREATE OR REPLACE FUNCTION public.delete_user_data()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  calling_user_id uuid;
BEGIN
  calling_user_id := auth.uid();
  IF calling_user_id IS NULL THEN
    RAISE EXCEPTION 'Brak autoryzacji';
  END IF;
  DELETE FROM public.shopping_lists WHERE user_id = calling_user_id;
  DELETE FROM public.members        WHERE user_id = calling_user_id;
  DELETE FROM public.pets           WHERE user_id = calling_user_id;
  DELETE FROM public.vehicles       WHERE user_id = calling_user_id;
  DELETE FROM public.meals          WHERE user_id = calling_user_id;
  DELETE FROM public.tasks          WHERE user_id = calling_user_id;
  DELETE FROM public.transactions   WHERE user_id = calling_user_id;
  DELETE FROM public.families       WHERE user_id = calling_user_id;
END;
$function$
;
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  INSERT INTO public.families (user_id, name)
  VALUES (NEW.id, 'Wpisz nazwę rodziny');
  RETURN NEW;
END;
$function$
;

grant all on table public."families" to anon, authenticated, service_role;
grant all on table public."meal_base" to anon, authenticated, service_role;
grant all on table public."meals" to anon, authenticated, service_role;
grant all on table public."members" to anon, authenticated, service_role;
grant all on table public."pets" to anon, authenticated, service_role;
grant all on table public."shopping_lists" to anon, authenticated, service_role;
grant all on table public."tasks" to anon, authenticated, service_role;
grant all on table public."transactions" to anon, authenticated, service_role;
grant all on table public."vehicles" to anon, authenticated, service_role;
