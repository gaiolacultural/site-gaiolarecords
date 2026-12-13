require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const crypto = require('crypto');
const path = require('path');
const XLSX = require('xlsx');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'gaiola2026';
const SESSION_SECRET = process.env.SESSION_SECRET || 'conexao-gaiola-secret-key-2026';
const COOKIE_NAME = 'cg_admin_session';

app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public'), { index: false }));

function signToken(username) {
  const payload = `${username}.${Date.now()}`;
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [username, ts, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(`${username}.${ts}`).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected)) && username === ADMIN_USER;
  } catch {
    return false;
  }
}

function requireAuthPage(req, res, next) {
  if (verifyToken(req.cookies[COOKIE_NAME])) return next();
  return res.redirect('/admin/login');
}

function requireAuthApi(req, res, next) {
  if (verifyToken(req.cookies[COOKIE_NAME])) return next();
  return res.status(401).json({ error: 'Não autorizado' });
}

function parseJsonArray(val) {
  if (!val) return [];
  try {
    const parsed = JSON.parse(val);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function formatArrayField(arr, outroText) {
  const list = parseJsonArray(arr).map((item) => {
    if (item === 'Outro' && outroText) return `Outro: ${outroText}`;
    return item;
  });
  return list.join(', ');
}

// Rotas Públicas
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.post('/api/leads', (req, res) => {
  try {
    const data = req.body || {};
    if (!data.perfil || !['Artista', 'Público'].includes(data.perfil)) {
      return res.status(400).json({ error: 'Perfil inválido.' });
    }

    const stmt = db.prepare(`
      INSERT INTO leads (
        perfil, nome_completo, nome_artistico, whatsapp, email, instagram,
        area_cultural, area_cultural_outro, gargalos, gargalos_outro,
        objetivo_12_meses, frente_gaiola, quer_reuniao,
        preferencias_publico, preferencias_publico_outro,
        profissao, profissao_outro, empresa_nome, empresa_segmento,
        declara_ir, interesse_incentivo, quer_agenda
      ) VALUES (
        @perfil, @nome_completo, @nome_artistico, @whatsapp, @email, @instagram,
        @area_cultural, @area_cultural_outro, @gargalos, @gargalos_outro,
        @objetivo_12_meses, @frente_gaiola, @quer_reuniao,
        @preferencias_publico, @preferencias_publico_outro,
        @profissao, @profissao_outro, @empresa_nome, @empresa_segmento,
        @declara_ir, @interesse_incentivo, @quer_agenda
      )
    `);

    const info = stmt.run({
      perfil: data.perfil,
      nome_completo: data.nome_completo || null,
      nome_artistico: data.nome_artistico || null,
      whatsapp: data.whatsapp || null,
      email: data.email || null,
      instagram: data.instagram || null,
      area_cultural: Array.isArray(data.area_cultural) ? JSON.stringify(data.area_cultural) : null,
      area_cultural_outro: data.area_cultural_outro || null,
      gargalos: Array.isArray(data.gargalos) ? JSON.stringify(data.gargalos) : null,
      gargalos_outro: data.gargalos_outro || null,
      objetivo_12_meses: data.objetivo_12_meses || null,
      frente_gaiola: Array.isArray(data.frente_gaiola) ? JSON.stringify(data.frente_gaiola) : null,
      quer_reuniao: data.quer_reuniao || null,
      preferencias_publico: Array.isArray(data.preferencias_publico) ? JSON.stringify(data.preferencias_publico) : null,
      preferencias_publico_outro: data.preferencias_publico_outro || null,
      profissao: data.profissao || null,
      profissao_outro: data.profissao_outro || null,
      empresa_nome: data.empresa_nome || null,
      empresa_segmento: data.empresa_segmento || null,
      declara_ir: data.declara_ir || null,
      interesse_incentivo: data.interesse_incentivo || null,
      quer_agenda: data.quer_agenda || null,
    });

    return res.status(201).json({ success: true, id: info.lastInsertRowid });
  } catch (err) {
    console.error('Erro ao salvar lead:', err);
    return res.status(500).json({ error: 'Erro interno ao salvar resposta.' });
  }
});

// Rotas de Autenticação Admin
app.get('/admin/login', (req, res) => {
  if (verifyToken(req.cookies[COOKIE_NAME])) {
    return res.redirect('/admin');
  }
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body || {};
  if (username === ADMIN_USER && password === ADMIN_PASSWORD) {
    const token = signToken(username);
    res.cookie(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 1000 * 60 * 60 * 12, // 12 horas
    });
    return res.json({ success: true });
  }
  return res.status(401).json({ error: 'Usuário ou senha inválidos.' });
});

app.post('/api/admin/logout', (req, res) => {
  res.clearCookie(COOKIE_NAME, { path: '/' });
  return res.json({ success: true });
});

// Painel Admin Protegido
app.get('/admin', requireAuthPage, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.get('/api/admin/leads', requireAuthApi, (req, res) => {
  const rows = db.prepare('SELECT * FROM leads ORDER BY datetime(created_at) DESC, id DESC').all();
  const formatted = rows.map((row) => ({
    ...row,
    area_cultural: parseJsonArray(row.area_cultural),
    gargalos: parseJsonArray(row.gargalos),
    frente_gaiola: parseJsonArray(row.frente_gaiola),
    preferencias_publico: parseJsonArray(row.preferencias_publico),
  }));
  res.json(formatted);
});

app.get('/api/admin/stats', requireAuthApi, (req, res) => {
  const rows = db.prepare('SELECT * FROM leads').all();

  let total = rows.length;
  let artistas = 0;
  let publico = 0;
  let leadsQuentesArtistas = 0;
  let leadsQuentesApoiadores = 0;

  const areasCount = {};
  const gargalosCount = {};
  const frentesCount = {};
  const preferenciasCount = {};

  for (const row of rows) {
    if (row.perfil === 'Artista') {
      artistas++;
      if (row.quer_reuniao === 'Sim, quero agendar uma reunião') {
        leadsQuentesArtistas++;
      }
      for (const area of parseJsonArray(row.area_cultural)) {
        areasCount[area] = (areasCount[area] || 0) + 1;
      }
      for (const gargalo of parseJsonArray(row.gargalos)) {
        gargalosCount[gargalo] = (gargalosCount[gargalo] || 0) + 1;
      }
      for (const frente of parseJsonArray(row.frente_gaiola)) {
        frentesCount[frente] = (frentesCount[frente] || 0) + 1;
      }
    } else if (row.perfil === 'Público') {
      publico++;
      if (
        row.interesse_incentivo === 'Achei muito interessante, quero saber como funciona' ||
        row.interesse_incentivo === 'Quero apoiar de outras formas'
      ) {
        leadsQuentesApoiadores++;
      }
      for (const pref of parseJsonArray(row.preferencias_publico)) {
        preferenciasCount[pref] = (preferenciasCount[pref] || 0) + 1;
      }
    }
  }

  res.json({
    total,
    artistas,
    publico,
    leadsQuentesArtistas,
    leadsQuentesApoiadores,
    areasCount,
    gargalosCount,
    frentesCount,
    preferenciasCount,
  });
});

app.get('/api/admin/export', requireAuthApi, (req, res) => {
  const format = (req.query.format || 'xlsx').toLowerCase();
  const rows = db.prepare('SELECT * FROM leads ORDER BY datetime(created_at) DESC, id DESC').all();

  const sheetData = rows.map((r) => ({
    'Data/Hora': r.created_at,
    'Perfil': r.perfil || '',
    'Nome Completo': r.nome_completo || '',
    'Nome Artístico': r.nome_artistico || '',
    'WhatsApp': r.whatsapp || '',
    'E-mail': r.email || '',
    'Instagram': r.instagram || '',
    'Área Cultural': formatArrayField(r.area_cultural, r.area_cultural_outro),
    'Gargalos': formatArrayField(r.gargalos, r.gargalos_outro),
    'Objetivo 12 Meses': r.objetivo_12_meses || '',
    'Frente Gaiola': formatArrayField(r.frente_gaiola, null),
    'Quer Reunião': r.quer_reuniao || '',
    'Preferências Público': formatArrayField(r.preferencias_publico, r.preferencias_publico_outro),
    'Profissão': r.profissao === 'Outro' && r.profissao_outro ? `Outro: ${r.profissao_outro}` : (r.profissao || ''),
    'Empresa': r.empresa_nome || '',
    'Segmento': r.empresa_segmento || '',
    'Declara IR': r.declara_ir || '',
    'Interesse Incentivo Fiscal': r.interesse_incentivo || '',
    'Quer Agenda': r.quer_agenda || '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(sheetData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Conexao Gaiola');

  if (format === 'csv') {
    const csv = XLSX.utils.sheet_to_csv(worksheet);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="conexao-gaiola-leads.csv"');
    return res.send('\uFEFF' + csv);
  }

  const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="conexao-gaiola-leads.xlsx"');
  return res.send(buffer);
});

app.listen(PORT, () => {
  console.log(`Conexão Gaiola rodando na porta ${PORT}`);
});
