create table docs (col text, id text, data jsonb not null, created_at timestamptz default now(), primary key (col, id));
alter table docs enable row level security;
insert into storage.buckets (id, name, public) values ('files', 'files', false);
