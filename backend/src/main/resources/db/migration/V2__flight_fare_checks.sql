-- What the nightly job found for each flight route. Kept night by night, so one odd night can be
-- told apart from a real change in fares.
create table flight_fare_check (
    checked_on  date        not null,
    destination varchar(40) not null,  -- destination key in the catalog
    days_seen   int         not null,  -- how many departure days had a fare
    fare        int,                   -- usual cheapest fare, one way, in rupees; null when too few days
    status      varchar(12) not null,  -- ACCEPTED, HELD or TOO_FEW
    primary key (destination, checked_on)
);

-- One row per night: whichever server inserts it first runs the job, so two servers never both do.
create table flight_fare_run (
    night       date        primary key,
    started_at  timestamptz not null default now()
);
