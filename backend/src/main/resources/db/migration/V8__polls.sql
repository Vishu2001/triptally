-- "Where should we go?": a few trips that friends choose from. Their prices aren't saved: they're worked out again like
-- any plan's, so a trip here and the plan it opens always agree.
create table poll (
    id         varchar(12) primary key,             -- random, so only those who were sent the link find it
    trips      jsonb       not null,                -- from where, for how many, and each place with its days, style and way there
    created_at timestamptz not null default now()
);
create index poll_created_at on poll (created_at);  -- the old ones are deleted every night

-- One row for each phone: whoever votes again changes it.
create table poll_vote (
    poll_id    varchar(12) not null references poll on delete cascade,
    voter      uuid        not null,                -- made up by the phone, for this poll alone
    name       varchar(24) not null,
    place      varchar(40) not null,                -- one of the poll's destinations
    voted_at   timestamptz not null default now(),
    primary key (poll_id, voter)
);
