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


-- LEARNING SYSTEM
-- Stores coding problems available in DevTrack

CREATE TABLE questions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    slug VARCHAR(180) UNIQUE NOT NULL,
    description TEXT NOT NULL,
    difficulty VARCHAR(10) NOT NULL
        CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
    constraints_text TEXT,
    expected_time_complexity VARCHAR(30),
    expected_space_complexity VARCHAR(30),
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- Stores coding concepts and skills tracked by DevTrack
CREATE TABLE concepts (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- Connects coding questions to the concepts they test
CREATE TABLE question_concepts (
    question_id BIGINT NOT NULL REFERENCES questions(id)
        ON DELETE CASCADE,
    concept_id BIGINT NOT NULL REFERENCES concepts(id)
        ON DELETE CASCADE,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (question_id, concept_id)
);


-- Ensures each question has only one primary concept
CREATE UNIQUE INDEX one_primary_concept_per_question
ON question_concepts (question_id)
WHERE is_primary = TRUE;



-- Stores prerequisite relationships between concepts
CREATE TABLE concept_prerequisites (
    concept_id BIGINT NOT NULL REFERENCES concepts(id)
        ON DELETE CASCADE,
    prerequisite_concept_id BIGINT NOT NULL REFERENCES concepts(id)
        ON DELETE CASCADE,
    PRIMARY KEY (concept_id, prerequisite_concept_id),
    CHECK (concept_id <> prerequisite_concept_id)
);


-- Stores each user's evolving mastery of coding concepts
CREATE TABLE user_skills (
    user_id UUID NOT NULL REFERENCES users(id)
        ON DELETE CASCADE,
    concept_id BIGINT NOT NULL REFERENCES concepts(id)
        ON DELETE CASCADE,
    mastery_score INT NOT NULL DEFAULT 0
        CHECK (mastery_score BETWEEN 0 AND 100),
    attempts_count INT NOT NULL DEFAULT 0
        CHECK (attempts_count >= 0),
    independent_solves INT NOT NULL DEFAULT 0
       CHECK (independent_solves >= 0),
    last_practiced_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (user_id, concept_id)
);


-- Stores users' coding submissions and execution results
CREATE TABLE submissions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id)
        ON DELETE CASCADE,
    question_id BIGINT NOT NULL REFERENCES questions(id),
    language_id INT NOT NULL REFERENCES programming_languages(id),
    source_code TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'Pending'
        CHECK (status IN (
            'Pending',
            'Judging',
            'Accepted',
            'Wrong Answer',
            'Compilation Error',
            'Runtime Error',
            'Time Limit Exceeded',
            'Memory Limit Exceeded'
        )),
     execution_time_ms INT CHECK (execution_time_ms >= 0),
     memory_used_kb INT CHECK (memory_used_kb >= 0),
     score INT NOT NULL DEFAULT 0
    CHECK (score >= 0),
    passed_test_cases INT NOT NULL DEFAULT 0
    CHECK (passed_test_cases >= 0),
    total_test_cases INT NOT NULL DEFAULT 0
    CHECK (passed_test_cases <= total_test_cases),
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    judged_at TIMESTAMPTZ
);


-- Tracks hints viewed during each coding submission
CREATE TABLE submission_hints (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    submission_id BIGINT NOT NULL REFERENCES submissions(id)
        ON DELETE CASCADE,
    hint_level INT NOT NULL CHECK (hint_level > 0),
    viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (submission_id, hint_level)
);


-- Stores test cases used to evaluate coding submissions
CREATE TABLE question_test_cases (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    question_id BIGINT NOT NULL REFERENCES questions(id)
        ON DELETE CASCADE,
    input_data TEXT NOT NULL,
    expected_output TEXT NOT NULL,
    is_sample BOOLEAN NOT NULL DEFAULT FALSE,
    points INT NOT NULL DEFAULT 1
       CHECK (points > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- Speeds up retrieving test cases for a question
CREATE INDEX idx_question_test_cases_question
ON question_test_cases (question_id);


-- Stores DevTrack's daily story-driven coding quests
CREATE TABLE daily_quests (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    question_id BIGINT NOT NULL REFERENCES questions(id),
    title VARCHAR(150) NOT NULL,
    story TEXT NOT NULL,
    difficulty VARCHAR(10) NOT NULL
        CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
    xp_reward INT NOT NULL DEFAULT 100
        CHECK (xp_reward >= 0),
    quest_date DATE UNIQUE NOT NULL,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- Tracks each user's progress on daily quests
 
-- Tracks each user's progress on daily quests
CREATE TABLE user_quest_progress (
    user_id UUID NOT NULL REFERENCES users(id)
        ON DELETE CASCADE,
    quest_id BIGINT NOT NULL REFERENCES daily_quests(id)
        ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'Not Started'
        CHECK (status IN (
            'Not Started',
            'In Progress',
            'Completed'
        )),
    xp_earned INT NOT NULL DEFAULT 0
        CHECK (xp_earned >= 0),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    PRIMARY KEY (user_id, quest_id),

    CHECK (
        completed_at IS NULL
        OR started_at IS NULL
        OR completed_at >= started_at
    ),

    CHECK (
        status <> 'Completed'
        OR completed_at IS NOT NULL
    ),

    CHECK (
        status <> 'Not Started'
        OR started_at IS NULL
    )

);



-- Stores each user's XP and current level
CREATE TABLE user_xp (
    user_id UUID PRIMARY KEY REFERENCES users(id)
        ON DELETE CASCADE,
    total_xp INT NOT NULL DEFAULT 0
        CHECK (total_xp >= 0),
    current_level INT NOT NULL DEFAULT 1
        CHECK (current_level >= 1),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CHECK (current_level <= total_xp + 1)
);


-- Tracks users' coding practice streaks
CREATE TABLE user_streaks (
    user_id UUID PRIMARY KEY REFERENCES users(id)
        ON DELETE CASCADE,
    current_streak INT NOT NULL DEFAULT 0
        CHECK (current_streak >= 0),
    longest_streak INT NOT NULL DEFAULT 0
        CHECK (longest_streak >= 0),
    last_activity_date DATE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CHECK (longest_streak >= current_streak)
);


-- Stores achievement badges available in DevTrack
CREATE TABLE badges (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT NOT NULL,
    icon_url TEXT,
    xp_reward INT NOT NULL DEFAULT 0
        CHECK (xp_reward >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tracks badges earned by each user
CREATE TABLE user_badges (
    user_id UUID NOT NULL REFERENCES users(id)
        ON DELETE CASCADE,
    badge_id BIGINT NOT NULL REFERENCES badges(id),
    earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, badge_id)
);


-- Stores coding communities in DevTrack
CREATE TABLE communities (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL
        CHECK (LENGTH(TRIM(name)) > 0),
    created_by UUID REFERENCES users(id)
        ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- Tracks membership of users in coding communities
CREATE TABLE community_members (
    community_id BIGINT NOT NULL REFERENCES communities(id)
        ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id)
        ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL DEFAULT 'Member'
        CHECK (role IN ('Member', 'Moderator', 'Admin')),
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (community_id, user_id)
);


-- Stores posts created within coding communities
CREATE TABLE community_posts (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    community_id BIGINT NOT NULL REFERENCES communities(id)
        ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id)
        ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL
       CHECK (LENGTH(TRIM(title)) > 0),
    content TEXT NOT NULL
       CHECK (LENGTH(TRIM(content)) > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);



-- Speeds up retrieving community posts by newest first
CREATE INDEX idx_community_posts_community_date
ON community_posts (community_id, created_at DESC);  




-- Stores comments and replies on community posts
CREATE TABLE post_comments (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    post_id BIGINT NOT NULL REFERENCES community_posts(id)
        ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id)
        ON DELETE CASCADE,
    content TEXT NOT NULL
        CHECK (LENGTH(TRIM(content)) > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);



-- Speeds up retrieving comments for a post
CREATE INDEX idx_post_comments_post_date
ON post_comments (post_id, created_at ASC);



-- Tracks users who like community posts
CREATE TABLE post_likes (
    post_id BIGINT NOT NULL REFERENCES community_posts(id)
        ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id)
        ON DELETE CASCADE,
    liked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (post_id, user_id)
);



-- Records important events in a user's learning journey
CREATE TABLE user_activity_log (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id)
        ON DELETE CASCADE,
    activity_type VARCHAR(50) NOT NULL,
    description TEXT,
    related_entity_id BIGINT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- Speeds up retrieving a user's activity timeline
CREATE INDEX idx_user_activity_log_user_date
ON user_activity_log (user_id, created_at DESC);