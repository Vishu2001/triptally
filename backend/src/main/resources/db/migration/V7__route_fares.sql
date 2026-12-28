-- The usual flight fares from the big cities to every place, as the nightly look last found them: one row for each pair
-- of airports. Delhi's are in the catalog.
create table route_fare (
    origin      varchar(3) not null,  -- airport codes
    destination varchar(3) not null,
    fare        int,                  -- usual cheapest fare, one way, in rupees; null when there were too few tickets to go by
    stops       int,
    minutes     int,                  -- from take-off to landing
    checked_on  date       not null,
    primary key (origin, destination)
);
