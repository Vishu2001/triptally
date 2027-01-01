-- Their email address too: their profile shows which Google account they're signed in with. Nobody else gets to see it.
-- Empty for whoever signed in before this, until they sign in again.
alter table account add column email varchar(320);
