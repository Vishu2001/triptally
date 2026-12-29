-- People who signed in with Google, so their trips and votes are there on every device they use. No email, and no photo.
create table account (
    id         uuid         primary key,
    google     varchar(255) not null unique,            -- the number Google knows them by. An email can change hands, this can't
    name       varchar(24)  not null,                   -- their first name: friends read it next to a vote
    created_at timestamptz  not null default now()
);

-- One row for each device that's signed in.
create table sign_in (
    token_hash char(64)    primary key,                 -- SHA-256 of what the device keeps: with a copy of this table nobody gets in
    account_id uuid        not null references account on delete cascade,
    created_at timestamptz not null default now()
);
create index sign_in_account on sign_in (account_id);

-- The trips they planned: the last one to each place. Opening one works out today's price.
create table saved_trip (
    account_id uuid          not null references account on delete cascade,
    place      varchar(40)   not null,                  -- a destination in the catalog
    link       varchar(4000) not null,                  -- the plan's address, after the "?"
    days       int           not null,
    mode       varchar(10)   not null,
    per_person int           not null,                  -- what it cost that day, in rupees
    shared     boolean       not null,                  -- a friend sent the link
    planned_at timestamptz   not null,
    primary key (account_id, place)
);

-- Someone signed in votes with their account's number instead of one the phone made up.
alter table poll add column asked_by uuid references account on delete set null;
create index poll_asked_by on poll (asked_by);
create index poll_vote_voter on poll_vote (voter);
