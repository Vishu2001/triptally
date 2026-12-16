-- Automatic updates use each day's fares once. Without this, undoing a change on the admin page
-- would be reversed by the next look, half an hour later.
alter table flight_fare_run add column applied boolean not null default false;
