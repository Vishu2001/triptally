-- Places visitors couldn't find in the list. One row per place, counting how often it was asked for:
-- the most wanted is the next one to add. Nothing about who asked is kept.
create table place_request (
    place_key   varchar(60) primary key,  -- lowercase, so "Ooty" and "ooty" are one place
    name        varchar(60) not null,     -- as first typed
    times       int         not null default 1,
    first_asked timestamptz not null default now(),
    last_asked  timestamptz not null default now()
);
