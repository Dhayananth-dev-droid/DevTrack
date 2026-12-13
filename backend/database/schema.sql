 --Stores account and authentication
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(30) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);                                                


-- Stores public profile information and learning preferences
CREATE TABLE user_profiles (
    user_id UUID PRIMARY KEY REFERENCES users(id)
        ON DELETE CASCADE,
    display_name VARCHAR(60),
    avatar_url TEXT,
    bio VARCHAR(250),
    preferred_difficulty VARCHAR(10)
        CHECK (preferred_difficulty IN ('Easy', 'Medium', 'Hard')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
); 


-- Stores the programming languages supported by DevTrack
CREATE TABLE programming_languages (
    id SERIAL PRIMARY KEY,
    name VARCHAR(30) UNIQUE NOT NULL
);

-- Add the initial supported languages
INSERT INTO programming_languages (name)
VALUES ('C'), ('C++'), ('Java'), ('Python');



-- Stores the languages selected by each user
CREATE TABLE user_languages (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    language_id INT NOT NULL REFERENCES programming_languages(id),
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (user_id, language_id)
);

-- Ensures each user can have only one primary language
CREATE UNIQUE INDEX one_primary_language_per_user
ON user_languages (user_id)
WHERE is_primary = TRUE;

