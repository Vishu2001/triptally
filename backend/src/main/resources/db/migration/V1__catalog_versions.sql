-- Every price change is kept. Each row is one complete version of the catalog (fares, hotels,
-- distances, sights); saving new prices adds a row, and the newest row is the one the site uses.
-- Older rows are the history: what changed, when, and why, and a version to go back to.
create table catalog_version (
    id          bigint       generated always as identity primary key,
    data        jsonb        not null,
    checked_on  date         not null,  -- the day someone last checked these prices against real ones
    note        varchar(200) not null,  -- what changed, e.g. "Railway fare revision, Jan 2027"
    created_at  timestamptz  not null default now()
);
