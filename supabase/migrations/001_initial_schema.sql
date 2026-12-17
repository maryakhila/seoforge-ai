-- SEOForge AI initial relational schema.
-- Run in Supabase SQL Editor. Enable RLS before using real client data.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'client_admin' check (role in ('super_admin','client_admin')),
  client_id uuid,
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  source text not null default 'manual',
  external_id text,
  business_name text not null,
  website text,
  email text,
  phone text,
  address text,
  status text not null default 'new',
  notes text,
  created_at timestamptz not null default now(),
  unique(source, external_id)
);

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  contact_name text,
  email text,
  website text,
  status text not null default 'prospect',
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  name text not null,
  status text not null default 'pending_approval',
  start_date date,
  created_at timestamptz not null default now()
);

create table if not exists public.agents (
  id text primary key,
  name text not null,
  role_description text not null,
  enabled boolean not null default true
);

insert into public.agents(id,name,role_description) values
('AGT-01','SEO Director / Project Manager','Coordinates workflows, assigns tasks and reviews agent work.'),
('AGT-02','Lead Generator / Marketing Agent','Discovers and qualifies business leads.'),
('AGT-03','SEO Strategist / Consultant','Keyword research, competitor analysis and SEO roadmaps.'),
('AGT-04','SEO / Web Analytics Specialist','Measures organic performance and prepares analytics reports.'),
('AGT-05','SEO Specialist / Executive','Executes approved day-to-day SEO tasks.'),
('AGT-06','Technical SEO Specialist','Reviews crawlability, indexability, speed and structured data.'),
('AGT-07','SEO Content Writer / Strategist','Plans and drafts SEO content.'),
('AGT-08','Link Building / Digital PR Specialist','Researches link opportunities and drafts outreach.')
on conflict (id) do nothing;

create table if not exists public.proposals (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete set null,
  client_name text not null,
  website text,
  service_name text not null,
  amount numeric(12,2) not null default 0,
  currency text not null default 'USD',
  status text not null default 'draft' check (status in ('draft','sent','approved','rejected','revision_requested')),
  pdf_path text,
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.agent_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade,
  agent_id text not null references public.agents(id),
  title text not null,
  description text,
  status text not null default 'queued' check (status in ('queued','running','needs_review','waiting_approval','completed','failed')),
  priority text not null default 'medium',
  input_data jsonb not null default '{}'::jsonb,
  output_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists public.deliverables (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade,
  task_id uuid references public.agent_tasks(id) on delete set null,
  title text not null,
  deliverable_type text not null,
  status text not null default 'draft',
  storage_path text,
  approved_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions_invoices (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text,
  stripe_invoice_id text,
  amount numeric(12,2),
  currency text not null default 'USD',
  status text not null default 'pending',
  period_start timestamptz,
  period_end timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_type text not null,
  actor_id text,
  action text not null,
  entity_type text,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.api_usage (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  agent_id text references public.agents(id),
  operation text not null,
  units numeric,
  estimated_cost numeric(12,6),
  created_at timestamptz not null default now()
);

-- Enable RLS on tables containing agency/client information.
alter table public.profiles enable row level security;
alter table public.leads enable row level security;
alter table public.clients enable row level security;
alter table public.projects enable row level security;
alter table public.proposals enable row level security;
alter table public.agent_tasks enable row level security;
alter table public.deliverables enable row level security;
alter table public.subscriptions_invoices enable row level security;
alter table public.audit_logs enable row level security;
alter table public.api_usage enable row level security;

-- Starter policy: authenticated super admins can access all rows.
-- Production: add client-scoped policies based on profiles.client_id and validate role claims.
create policy "super admins manage profiles" on public.profiles
for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin'));

create policy "super admins manage leads" on public.leads
for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin'));

create policy "super admins manage clients" on public.clients
for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin'));

create policy "super admins manage projects" on public.projects
for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin'));

create policy "super admins manage proposals" on public.proposals
for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin'));

create policy "super admins manage tasks" on public.agent_tasks
for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin'));

create policy "super admins manage deliverables" on public.deliverables
for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin'));

create policy "super admins manage billing" on public.subscriptions_invoices
for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin'));

create policy "super admins read audit logs" on public.audit_logs
for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin'));

create policy "super admins read api usage" on public.api_usage
for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'super_admin'));
