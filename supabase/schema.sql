-- =====================================================================
-- قاعدة بيانات تطبيق حصر وفحص المركبات - مدينة دنقلا (الولاية الشمالية)
-- متوافقة مع Supabase (PostgreSQL) — مصممة لتحمّل عشرات الآلاف من المركبات
-- =====================================================================

-- 1. تفعيل الإضافات المطلوبة للبحث السريع الجزئي بالعربية والإنجليزية
create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

-- 2. دالة توحيد الأرقام والنصوص العربية (للبحث السريع الدقيق)
create or replace function public.normalize_arabic_search(input_text text)
returns text
language sql
immutable
as $$
  select trim(
    regexp_replace(
      translate(
        lower(coalesce(input_text, '')),
        '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹أإآٱةىًٌٍَُِّْـ',
        '01234567890123456789اااااهي'
      ),
      '[\s\-_/]+',
      ' ',
      'g'
    )
  );
$$;

-- 3. دالة تحديث حقل updated_at تلقائياً
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 4. جدول نقاط التفتيش في دنقلا
create table if not exists public.checkpoints (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_checkpoints_updated_at on public.checkpoints;
create trigger trg_checkpoints_updated_at
  before update on public.checkpoints
  for each row execute function public.set_updated_at();

-- 5. جدول المركبات (يسع عشرات ومئات الآلاف من السيارات بسهولة)
create table if not exists public.vehicles (
  id text primary key,
  state_code text not null default 'ش',
  plate_number text not null,
  plate_normalized text not null default '',
  plate_category text not null default 'ملاكي',
  make_model text not null,
  year text default '',
  color text not null,
  fuel text default 'بنزين',
  chassis text default '',
  engine text default '',
  owner_name text not null,
  phone text not null,
  national_id text default '',
  address text default '',
  occupation text default '',
  license_expiry date null,
  status text not null default 'clear' check (status in ('clear', 'review', 'flagged')),
  notes text default '',
  photo_url text default '',
  search_text text not null default '',
  deleted_at timestamptz null,
  created_by uuid null references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- تعبئة حقول البحث الموحّد تلقائياً عند الإدراج أو التعديل
create or replace function public.prepare_vehicle_search()
returns trigger
language plpgsql
as $$
begin
  new.plate_number := trim(translate(coalesce(new.plate_number, ''), '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹', '01234567890123456789'));
  new.plate_normalized := replace(public.normalize_arabic_search(new.state_code || ' ' || new.plate_number), ' ', '');
  new.phone := trim(translate(coalesce(new.phone, ''), '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹', '01234567890123456789'));
  new.national_id := trim(translate(coalesce(new.national_id, ''), '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹', '01234567890123456789'));
  new.search_text := public.normalize_arabic_search(
    concat_ws(' ',
      new.state_code,
      new.plate_number,
      new.state_code || new.plate_number,
      new.owner_name,
      new.phone,
      new.national_id,
      new.make_model,
      new.color,
      new.address,
      new.chassis,
      new.plate_category
    )
  );
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_vehicles_prepare on public.vehicles;
create trigger trg_vehicles_prepare
  before insert or update on public.vehicles
  for each row execute function public.prepare_vehicle_search();

-- منع تكرار نفس اللوحة غير المحذوفة
create unique index if not exists idx_vehicles_unique_plate
  on public.vehicles (plate_normalized)
  where deleted_at is null;

-- فهارس عالية الأداء للبحث والمزامنة مع آلاف السيارات
create index if not exists idx_vehicles_search_trgm
  on public.vehicles using gin (search_text gin_trgm_ops);
create index if not exists idx_vehicles_plate_norm
  on public.vehicles (plate_normalized);
create index if not exists idx_vehicles_status
  on public.vehicles (status) where deleted_at is null;
create index if not exists idx_vehicles_updated_at
  on public.vehicles (updated_at desc);

-- 6. جدول سجل عبور نقاط التفتيش
create table if not exists public.passages (
  id text primary key,
  vehicle_id text not null references public.vehicles(id) on delete cascade,
  checkpoint text not null,
  direction text not null check (direction in ('دخول', 'خروج', 'مرور داخلي')),
  driver text default '',
  passengers integer not null default 1 check (passengers >= 0 and passengers <= 200),
  cargo text default '',
  note text default '',
  timestamp timestamptz not null default now(),
  officer_id uuid null references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_passages_updated_at on public.passages;
create trigger trg_passages_updated_at
  before update on public.passages
  for each row execute function public.set_updated_at();

create index if not exists idx_passages_vehicle_id
  on public.passages (vehicle_id, timestamp desc);
create index if not exists idx_passages_timestamp
  on public.passages (timestamp desc);
create index if not exists idx_passages_checkpoint
  on public.passages (checkpoint, timestamp desc);
create index if not exists idx_passages_updated_at
  on public.passages (updated_at desc);

-- 7. جدول ملفات المناوبين / الضباط (اختياري لإدارة الصلاحيات)
create table if not exists public.officer_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'officer' check (role in ('officer', 'supervisor', 'admin')),
  assigned_checkpoint text default '',
  created_at timestamptz not null default now()
);

-- 8. تفعيل حماية الصفوف (RLS) لمنع وصول أي شخص غير مسجل دخول لبيانات الملاك
alter table public.checkpoints enable row level security;
alter table public.vehicles enable row level security;
alter table public.passages enable row level security;
alter table public.officer_profiles enable row level security;

-- سياسات نقاط التفتيش: القراءة والإضافة للمسجلين فقط
drop policy if exists "auth_read_checkpoints" on public.checkpoints;
create policy "auth_read_checkpoints" on public.checkpoints
  for select to authenticated using (true);

drop policy if exists "auth_insert_checkpoints" on public.checkpoints;
create policy "auth_insert_checkpoints" on public.checkpoints
  for insert to authenticated with check (true);

drop policy if exists "auth_delete_checkpoints" on public.checkpoints;
create policy "auth_delete_checkpoints" on public.checkpoints
  for delete to authenticated using (true);

-- سياسات المركبات: القراءة والإدراج والتعديل للمناوبين المسجلين
drop policy if exists "auth_select_vehicles" on public.vehicles;
create policy "auth_select_vehicles" on public.vehicles
  for select to authenticated using (true);

drop policy if exists "auth_insert_vehicles" on public.vehicles;
create policy "auth_insert_vehicles" on public.vehicles
  for insert to authenticated with check (true);

drop policy if exists "auth_update_vehicles" on public.vehicles;
create policy "auth_update_vehicles" on public.vehicles
  for update to authenticated using (true) with check (true);

-- سياسات سجل العبور: القراءة والإضافة والتحديث للمسجلين
drop policy if exists "auth_select_passages" on public.passages;
create policy "auth_select_passages" on public.passages
  for select to authenticated using (true);

drop policy if exists "auth_insert_passages" on public.passages;
create policy "auth_insert_passages" on public.passages
  for insert to authenticated with check (true);

drop policy if exists "auth_update_passages" on public.passages;
create policy "auth_update_passages" on public.passages
  for update to authenticated using (true) with check (true);

-- سياسة ملف المناوب: يرى ويعدل ملفه فقط
drop policy if exists "own_profile_select" on public.officer_profiles;
create policy "own_profile_select" on public.officer_profiles
  for select to authenticated using (auth.uid() = id);

drop policy if exists "own_profile_upsert" on public.officer_profiles;
create policy "own_profile_upsert" on public.officer_profiles
  for insert to authenticated with check (auth.uid() = id);

-- 9. إدراج نقاط التفتيش الافتراضية لمدينة دنقلا
insert into public.checkpoints (name, description) values
  ('مدخل دنقلا الجنوبي (طريق شريان الشمال)', 'المدخل الرئيسي القادم من كريمة والخرطوم'),
  ('مدخل دنقلا الشمالي (طريق السير - حلفا)', 'طريق السير - أرقو - حلفا'),
  ('جسر دنقلا - السليم (المدخل الشرقي)', 'معبر النيل الشرقي إلى السليم'),
  ('نقطة تفتيش الغدار - القولد', 'الطريق الجنوبي الفرعي'),
  ('بوابة مطار دنقلا', 'مدخل المطار والمناطق المجاورة'),
  ('نقطة تفتيش السوق الكبير (وسط دنقلا)', 'نقطة فحص وسط المدينة')
on conflict (name) do nothing;

-- 10. حاوية تخزين صور المركبات (Supabase Storage - خاصة للمسجلين)
insert into storage.buckets (id, name, public)
values ('vehicle-photos', 'vehicle-photos', false)
on conflict (id) do nothing;

drop policy if exists "auth_read_vehicle_photos" on storage.objects;
create policy "auth_read_vehicle_photos" on storage.objects
  for select to authenticated using (bucket_id = 'vehicle-photos');

drop policy if exists "auth_upload_vehicle_photos" on storage.objects;
create policy "auth_upload_vehicle_photos" on storage.objects
  for insert to authenticated with check (bucket_id = 'vehicle-photos');

drop policy if exists "auth_update_vehicle_photos" on storage.objects;
create policy "auth_update_vehicle_photos" on storage.objects
  for update to authenticated using (bucket_id = 'vehicle-photos');
