CREATE TYPE provider AS ENUM ('LOCAL', 'GOOGLE');
CREATE TYPE movie_status AS ENUM ('NOW', 'SOON');
CREATE TYPE age_rating AS ENUM ('G', 'PG', 'PG_13', 'R', 'NC_17');
CREATE TYPE booking_status AS ENUM ('CONFIRMED');
CREATE TYPE screening_format AS ENUM ('TWO_D', 'THREE_D');

CREATE SEQUENCE genres_id_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE movies_id_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE halls_id_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE screenings_id_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE tickets_id_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE reviews_id_seq START WITH 1 INCREMENT BY 1;

CREATE TABLE users (
    id UUID PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(200),
    avatar_url VARCHAR(2048),
    provider provider NOT NULL,
    provider_id VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT uq_users_provider_provider_id UNIQUE (provider, provider_id),
    CONSTRAINT ck_users_email_lowercase CHECK (email = lower(email)),
    CONSTRAINT ck_users_credentials CHECK (
        (provider = 'LOCAL' AND password_hash IS NOT NULL AND provider_id IS NULL)
            OR (provider <> 'LOCAL' AND provider_id IS NOT NULL AND password_hash IS NULL)
    )
);

CREATE TABLE genres (
    id BIGINT PRIMARY KEY DEFAULT nextval('genres_id_seq'),
    name VARCHAR(50) NOT NULL,

    CONSTRAINT uq_genres_name UNIQUE (name)
);

CREATE TABLE movies (
    id BIGINT PRIMARY KEY DEFAULT nextval('movies_id_seq'),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    duration_min INTEGER NOT NULL,
    release_date DATE,
    age_rating age_rating NOT NULL,
    poster_url VARCHAR(2048),
    trailer_url VARCHAR(2048),
    status movie_status NOT NULL,

    CONSTRAINT ck_movies_duration_min CHECK (duration_min > 0)
);

CREATE TABLE movie_genres (
    movie_id BIGINT NOT NULL REFERENCES movies (id) ON DELETE CASCADE,
    genre_id BIGINT NOT NULL REFERENCES genres (id) ON DELETE RESTRICT,
    PRIMARY KEY (movie_id, genre_id)
);

CREATE INDEX idx_movie_genres_genre_id ON movie_genres (genre_id);

CREATE TABLE halls (
    id BIGINT PRIMARY KEY DEFAULT nextval('halls_id_seq'),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    rows INTEGER NOT NULL,
    seats_per_row INTEGER NOT NULL,
    photo_url VARCHAR(2048),

    CONSTRAINT uq_halls_name UNIQUE (name),
    CONSTRAINT ck_halls_rows CHECK (rows BETWEEN 1 AND 50),
    CONSTRAINT ck_halls_seats_per_row CHECK (seats_per_row BETWEEN 1 AND 50)
);

CREATE TABLE screenings (
    id BIGINT PRIMARY KEY DEFAULT nextval('screenings_id_seq'),
    movie_id BIGINT NOT NULL REFERENCES movies (id) ON DELETE RESTRICT,
    hall_id BIGINT NOT NULL REFERENCES halls (id) ON DELETE RESTRICT,
    start_time TIMESTAMPTZ NOT NULL,
    base_price NUMERIC(10, 2) NOT NULL,
    format screening_format NOT NULL,
    language VARCHAR(10) NOT NULL,

    CONSTRAINT ck_screenings_base_price CHECK (base_price >= 0),
    -- also serves as the (hall_id, start_time) index
    CONSTRAINT uq_screenings_hall_id_start_time UNIQUE (hall_id, start_time)
);

CREATE INDEX idx_screenings_movie_id_start_time ON screenings (movie_id, start_time);
CREATE INDEX idx_screenings_start_time ON screenings (start_time);

CREATE TABLE bookings (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    screening_id BIGINT NOT NULL REFERENCES screenings (id) ON DELETE RESTRICT,
    status booking_status NOT NULL,
    total_price NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT ck_bookings_total_price CHECK (total_price >= 0),
    -- target of the composite foreign key in tickets
    CONSTRAINT uq_bookings_id_screening_id UNIQUE (id, screening_id)
);

CREATE INDEX idx_bookings_user_id_created_at ON bookings (user_id, created_at DESC);
CREATE INDEX idx_bookings_screening_id ON bookings (screening_id);

CREATE TABLE tickets (
    id BIGINT PRIMARY KEY DEFAULT nextval('tickets_id_seq'),
    booking_id UUID NOT NULL,
    screening_id BIGINT NOT NULL REFERENCES screenings (id) ON DELETE RESTRICT,
    seat_row INTEGER NOT NULL,
    seat_number INTEGER NOT NULL,
    price NUMERIC(10, 2) NOT NULL,

    -- a ticket always belongs to the same screening as its booking
    CONSTRAINT fk_tickets_booking FOREIGN KEY (booking_id, screening_id)
        REFERENCES bookings (id, screening_id) ON DELETE CASCADE,
    CONSTRAINT uq_tickets_screening_id_seat UNIQUE (screening_id, seat_row, seat_number),
    CONSTRAINT ck_tickets_seat_row CHECK (seat_row >= 1),
    CONSTRAINT ck_tickets_seat_number CHECK (seat_number >= 1),
    CONSTRAINT ck_tickets_price CHECK (price >= 0)
);

CREATE INDEX idx_tickets_booking_id ON tickets (booking_id);

CREATE TABLE reviews (
    id BIGINT PRIMARY KEY DEFAULT nextval('reviews_id_seq'),
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    movie_id BIGINT NOT NULL REFERENCES movies (id) ON DELETE CASCADE,
    rating SMALLINT NOT NULL,
    text VARCHAR(2000) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT uq_reviews_movie_id_user_id UNIQUE (movie_id, user_id),
    CONSTRAINT ck_reviews_rating CHECK (rating BETWEEN 1 AND 10)
);

CREATE INDEX idx_reviews_user_id ON reviews (user_id);
-- matches the movie page query: newest reviews of one movie first
CREATE INDEX idx_reviews_movie_id_created_at ON reviews (movie_id, created_at DESC, id DESC);

-- a sequence is dropped together with the column it feeds
ALTER SEQUENCE genres_id_seq OWNED BY genres.id;
ALTER SEQUENCE movies_id_seq OWNED BY movies.id;
ALTER SEQUENCE halls_id_seq OWNED BY halls.id;
ALTER SEQUENCE screenings_id_seq OWNED BY screenings.id;
ALTER SEQUENCE tickets_id_seq OWNED BY tickets.id;
ALTER SEQUENCE reviews_id_seq OWNED BY reviews.id;
