import pool from "../config/dbConfig.js";

export async function getUserWithEmail(email) {
  const [[user]] = await pool.execute(`SELECT * FROM users where email = ?`, [
    email,
  ]);
  return user;
}

export async function createUser(email, hashedpass, name, role) {
  const [user] = await pool.execute(
    `INSERT INTO users(email, password_hash, name, role) values(?, ?, ?, ?)`,
    [email, hashedpass, name, role],
  );
  return user;
}
