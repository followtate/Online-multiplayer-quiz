-- ============================================================
-- Quiz: схема БД (MySQL / MariaDB, InnoDB, utf8mb4)
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ---------- users ----------
CREATE TABLE IF NOT EXISTS users (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  avatar MEDIUMTEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- quizzes ----------
CREATE TABLE IF NOT EXISTS quizzes (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  category VARCHAR(64) NULL,
  difficulty VARCHAR(32) NULL,
  duration INT NULL,
  icon VARCHAR(16) NULL,
  tags JSON NULL,
  time_per_question INT NOT NULL DEFAULT 15,
  owner_id CHAR(36) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_quizzes_owner
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- questions ----------
CREATE TABLE IF NOT EXISTS questions (
  id VARCHAR(64) PRIMARY KEY,
  quiz_id VARCHAR(64) NOT NULL,
  text TEXT NOT NULL,
  position INT NOT NULL,
  CONSTRAINT fk_questions_quiz
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE,
  INDEX idx_questions_quiz_pos (quiz_id, position)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- options ----------
CREATE TABLE IF NOT EXISTS options (
  id VARCHAR(64) PRIMARY KEY,
  question_id VARCHAR(64) NOT NULL,
  text TEXT NOT NULL,
  is_correct TINYINT(1) NOT NULL DEFAULT 0,
  position INT NOT NULL,
  CONSTRAINT fk_options_question
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
  INDEX idx_options_question (question_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- attempts ----------
CREATE TABLE IF NOT EXISTS attempts (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  quiz_id VARCHAR(64) NOT NULL,
  quiz_title VARCHAR(255) NOT NULL,
  score INT NOT NULL,
  max_score INT NOT NULL,
  mode ENUM('solo','online') NOT NULL DEFAULT 'solo',
  room_code VARCHAR(8) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_attempts_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_attempts_user_created (user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- rooms ----------
CREATE TABLE IF NOT EXISTS rooms (
  code VARCHAR(8) PRIMARY KEY,
  host_id CHAR(36) NOT NULL,
  quiz_id VARCHAR(64) NOT NULL,
  status ENUM('lobby','playing','finished') NOT NULL DEFAULT 'lobby',
  current_question_index INT NOT NULL DEFAULT 0,
  question_started_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_rooms_host
    FOREIGN KEY (host_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_rooms_quiz
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- players ----------
CREATE TABLE IF NOT EXISTS players (
  id CHAR(36) PRIMARY KEY,
  room_code VARCHAR(8) NOT NULL,
  user_id CHAR(36) NOT NULL,
  name VARCHAR(64) NOT NULL,
  score INT NOT NULL DEFAULT 0,
  last_seen DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_players_room
    FOREIGN KEY (room_code) REFERENCES rooms(code) ON DELETE CASCADE,
  CONSTRAINT fk_players_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY uniq_player_room_user (room_code, user_id),
  INDEX idx_players_room (room_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- answers ----------
CREATE TABLE IF NOT EXISTS answers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  room_code VARCHAR(8) NOT NULL,
  player_id CHAR(36) NOT NULL,
  question_index INT NOT NULL,
  option_id VARCHAR(64) NOT NULL,
  is_correct TINYINT(1) NOT NULL,
  answered_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_answer (room_code, player_id, question_index),
  CONSTRAINT fk_answers_room
    FOREIGN KEY (room_code) REFERENCES rooms(code) ON DELETE CASCADE,
  CONSTRAINT fk_answers_player
    FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- question_reveals ----------
CREATE TABLE IF NOT EXISTS question_reveals (
  room_code VARCHAR(8) NOT NULL,
  question_index INT NOT NULL,
  revealed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (room_code, question_index),
  CONSTRAINT fk_reveals_room
    FOREIGN KEY (room_code) REFERENCES rooms(code) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;