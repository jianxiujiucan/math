/* =========================================================
 * 建表 DDL（MySQL 8 方言）—— 启动时逐条执行（幂等）
 * 注意：count / range 是保留字，列名用 count_opt / range_limit
 * ========================================================= */

export const schemaStatements: string[] = [
  `CREATE TABLE IF NOT EXISTS users (
    id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
    username      VARCHAR(20)  NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    email         VARCHAR(254) NOT NULL,
    created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT uk_users_username UNIQUE (username),
    CONSTRAINT uk_users_email UNIQUE (email)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  // 微信身份单独关联用户，避免把 openid 暴露到排行榜等公共查询。
  // session_key 是敏感临时凭证，本表不保存。
  `CREATE TABLE IF NOT EXISTS wechat_accounts (
    user_id     INT UNSIGNED NOT NULL,
    openid      VARCHAR(128) NOT NULL,
    unionid     VARCHAR(128) NULL,
    nickname_required TINYINT(1) NOT NULL DEFAULT 1,
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id),
    CONSTRAINT uk_wechat_accounts_openid UNIQUE (openid),
    INDEX idx_wechat_accounts_unionid (unionid),
    CONSTRAINT fk_wechat_accounts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS quiz_sessions (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id     INT UNSIGNED NOT NULL,
    count_opt   SMALLINT UNSIGNED NOT NULL,
    op_type     VARCHAR(8) NOT NULL,
    range_limit SMALLINT UNSIGNED NOT NULL,
    operands    SMALLINT UNSIGNED NOT NULL,
    carry       TINYINT(1) NOT NULL DEFAULT 0,
    total       SMALLINT UNSIGNED NOT NULL,
    correct     SMALLINT UNSIGNED NOT NULL,
    score       SMALLINT UNSIGNED NOT NULL,
    duration_ms INT UNSIGNED NOT NULL,
    created_at  DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    INDEX idx_sessions_user_created (user_id, created_at),
    INDEX idx_sessions_leaderboard (op_type, user_id, correct, total),
    CONSTRAINT chk_quiz_sessions_op_type
      CHECK (op_type IN ('add','sub','addsub','mul','div','muldiv','mixed')),
    CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS question_records (
    id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    session_id     INT UNSIGNED NOT NULL,
    seq            SMALLINT UNSIGNED NOT NULL,
    expr           VARCHAR(64) NOT NULL,
    user_answer    VARCHAR(16) NOT NULL DEFAULT '',
    correct_answer INT NOT NULL,
    is_correct     TINYINT(1) NOT NULL,
    time_ms        INT UNSIGNED NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_records_session_seq UNIQUE (session_id, seq),
    CONSTRAINT fk_records_session FOREIGN KEY (session_id) REFERENCES quiz_sessions(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS password_resets (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    email       VARCHAR(254) NOT NULL,
    code_hash   CHAR(64) NOT NULL,
    expires_at  DATETIME(3) NOT NULL,
    used        TINYINT(1) NOT NULL DEFAULT 0,
    attempts    TINYINT UNSIGNED NOT NULL DEFAULT 0,
    created_at  DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    INDEX idx_password_resets_email_created (email, created_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
]

export interface SchemaMigration {
  sql: string
  ignoreErrorCodes?: readonly string[]
}

/** 已存在数据库的增量迁移；仅忽略明确声明的“已存在/不存在”错误。 */
export const schemaMigrationStatements: SchemaMigration[] = [
  {
    sql: `ALTER TABLE wechat_accounts
          ADD COLUMN nickname_required TINYINT(1) NOT NULL DEFAULT 1 AFTER unionid`,
    ignoreErrorCodes: ['ER_DUP_FIELDNAME'],
  },
  {
    // CREATE TABLE IF NOT EXISTS 不会升级旧库的 ENUM 字段。
    sql: 'ALTER TABLE quiz_sessions MODIFY COLUMN op_type VARCHAR(8) NOT NULL',
  },
  {
    // 旧版本由 MySQL 自动命名唯一的 op_type CHECK。
    sql: 'ALTER TABLE quiz_sessions DROP CHECK quiz_sessions_chk_1',
    ignoreErrorCodes: ['ER_CHECK_CONSTRAINT_NOT_FOUND'],
  },
  {
    sql: `ALTER TABLE quiz_sessions
          ADD CONSTRAINT chk_quiz_sessions_op_type
          CHECK (op_type IN ('add','sub','addsub','mul','div','muldiv','mixed'))`,
    ignoreErrorCodes: ['ER_DUP_CONSTRAINT', 'ER_CHECK_CONSTRAINT_DUP_NAME'],
  },
]
