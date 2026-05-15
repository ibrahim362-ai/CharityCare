const pool = require('../../config/database');

exports.getAllAdopters = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    let params = [], conditions = [], p = 1;

    if (search) {
      conditions.push(`(full_name ILIKE $${p} OR username ILIKE $${p} OR email ILIKE $${p})`);
      params.push(`%${search}%`); p++;
    }
    if (status) { conditions.push(`status = $${p}`); params.push(status); p++; }

    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

    const [rows, stats] = await Promise.all([
      pool.query(`SELECT * FROM adopters ${where} ORDER BY registered_at DESC`, params),
      pool.query(`SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE status='pending') as pending, COUNT(*) FILTER (WHERE status='approved') as approved, COUNT(*) FILTER (WHERE status='completed') as completed FROM adopters`)
    ]);

    res.json({ success: true, data: { adopters: rows.rows, statistics: stats.rows[0] } });
  } catch(e) { next(e); }
};

exports.getAdopterById = async (req, res, next) => {
  try {
    const r = await pool.query('SELECT * FROM adopters WHERE id = $1', [req.params.id]);
    if (!r.rows.length) return res.status(404).json({ success: false, message: 'Adopter not found' });
    res.json({ success: true, data: { adopter: r.rows[0] } });
  } catch(e) { next(e); }
};

exports.createAdopter = async (req, res, next) => {
  try {
    const { full_name, username, email, phone, marital_status, background_check, documents_status, notes, registered_at } = req.body;
    const autoUsername = username || (full_name || '').toLowerCase().replace(/\s+/g, '.').replace(/[^a-z0-9.]/g, '');
    const r = await pool.query(
      `INSERT INTO adopters (full_name, username, email, phone, marital_status, background_check, documents_status, notes, registered_at, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,NOW(),NOW()) RETURNING *`,
      [full_name, autoUsername, email, phone, marital_status||'single', background_check||'not_started', documents_status||'pending', notes, registered_at||new Date().toISOString().split('T')[0]]
    );
    res.status(201).json({ success: true, message: 'Adopter registered successfully', data: { adopter: r.rows[0] } });
  } catch(e) { next(e); }
};

exports.updateAdopter = async (req, res, next) => {
  try {
    const { id } = req.params;
    const allowed = ['full_name','username','email','phone','marital_status','background_check','documents_status','status','notes','registered_at','adoptions_count'];
    const fields = [], values = []; let p = 1;
    allowed.forEach(k => { if (req.body[k] !== undefined) { fields.push(`${k}=$${p}`); values.push(req.body[k]); p++; } });
    if (!fields.length) return res.status(400).json({ success: false, message: 'No fields to update' });
    fields.push(`updated_at=NOW()`); values.push(id);
    const r = await pool.query(`UPDATE adopters SET ${fields.join(',')} WHERE id=$${p} RETURNING *`, values);
    if (!r.rows.length) return res.status(404).json({ success: false, message: 'Adopter not found' });
    res.json({ success: true, message: 'Adopter updated successfully', data: { adopter: r.rows[0] } });
  } catch(e) { next(e); }
};

exports.deleteAdopter = async (req, res, next) => {
  try {
    const r = await pool.query('DELETE FROM adopters WHERE id=$1 RETURNING id', [req.params.id]);
    if (!r.rows.length) return res.status(404).json({ success: false, message: 'Adopter not found' });
    res.json({ success: true, message: 'Adopter deleted successfully' });
  } catch(e) { next(e); }
};

module.exports = exports;
