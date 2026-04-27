import pool from "../config/dbConfig.js";

export const createContentWithSchedule = async ({
  title,
  description,
  subject,
  file_path,
  uploaded_by,
  start_time,
  end_time,
  rotation_order,
  duration,
}) => {
  let conn;

  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [result] = await conn.query(
      `INSERT INTO content
       (title, description, subject, file_path, uploaded_by, start_time, end_time)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        description || null,
        subject,
        file_path,
        uploaded_by,
        start_time,
        end_time,
      ],
    );

    const contentId = result.insertId;

    await conn.query(
      `INSERT INTO content_schedule (content_id, rotation_order, duration)
       VALUES (?, ?, ?)`,
      [contentId, rotation_order, duration || 5],
    );

    await conn.commit();
    return contentId;
  } catch (error) {
    if (conn) {
      await conn.rollback();
    }
    throw error;
  } finally {
    if (conn) {
      conn.release();
    }
  }
};

export const checkRotationOrderExists = async (subject, rotation_order) => {
  let conn;
  try {
    conn = await pool.getConnection();
    const [rows] = await conn.query(
      `SELECT id FROM content WHERE subject = ? AND id IN (SELECT content_id FROM content_schedule WHERE rotation_order = ?)`,
      [subject, rotation_order],
    );
    return rows.length > 0;
  } finally {
    if (conn) {
      conn.release();
    }
  }
};

export const reviewContent = async (
  contentId,
  status,
  rejectionReason,
  principalId,
) => {
  let conn;
  try {
    conn = await pool.getConnection();
    const [result] = await conn.query(
      `UPDATE content
       SET status = ?, rejection_reason = ?, approved_by = ?
       WHERE id = ? AND status = 'pending'`,
      [status, rejectionReason, principalId, contentId],
    );

    return result.affectedRows;
  } finally {
    if (conn) {
      conn.release();
    }
  }
};

export const getContentForPrincipal = async (status) => {
  let conn;
  try {
    conn = await pool.getConnection();

    let query = `SELECT c.*, cs.rotation_order, cs.duration
                 FROM content c
                 LEFT JOIN content_schedule cs ON c.id = cs.content_id`;
    const params = [];

    if (status) {
      query += ` WHERE c.status = ?`;
      params.push(status);
    }

    query += ` ORDER BY c.created_at DESC`;

    const [rows] = await conn.query(query, params);
    return rows;
  } finally {
    if (conn) {
      conn.release();
    }
  }
};

export const getTeacherUploads = async (teacherId) => {
  let conn;
  try {
    conn = await pool.getConnection();
    const [rows] = await conn.query(
      `SELECT
         c.id,
         c.title,
         c.subject,
         c.status,
         c.rejection_reason,
         c.created_at,
         c.start_time,
         c.end_time
       FROM content c
       WHERE c.uploaded_by = ?
       ORDER BY c.created_at DESC`,
      [teacherId],
    );

    return rows;
  } finally {
    if (conn) {
      conn.release();
    }
  }
};

export const getActiveContentForTeacher = async (teacherId, subject) => {
  let conn;
  try {
    conn = await pool.getConnection();
    const [rows] = await conn.query(
      `SELECT c.*, cs.rotation_order, cs.duration
       FROM content c
       JOIN content_schedule cs ON c.id = cs.content_id
       WHERE c.uploaded_by = ?
         AND c.subject = ?
         AND c.status = 'approved'
         AND c.start_time <= UTC_TIMESTAMP()
         AND c.end_time >= UTC_TIMESTAMP()
       ORDER BY cs.rotation_order`,
      [teacherId, subject],
    );

    return rows;
  } finally {
    if (conn) {
      conn.release();
    }
  }
};
