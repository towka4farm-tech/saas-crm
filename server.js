const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

// ☁️ подключение к базе (пока шаблон)
const db = new Pool({
  connectionString: process.env.DATABASE_URL
});

// 🔐 логин (SaaS основа)
app.post('/login', async (req,res)=>{
  const {login,password} = req.body;

  const result = await db.query(
    "SELECT * FROM users WHERE login=$1 AND password=$2",
    [login,password]
  );

  if(result.rows.length === 0){
    return res.json({ok:false});
  }

  res.json({ok:true,user:result.rows[0]});
});

// 🗺 маршруты
app.get('/routes/:user', async (req,res)=>{
  const result = await db.query(
    "SELECT * FROM routes WHERE user_login=$1 ORDER BY order_num",
    [req.params.user]
  );

  res.json(result.rows);
});

// 📋 визиты
app.get('/visits/:user', async (req,res)=>{
  const result = await db.query(
    "SELECT * FROM visits WHERE user_login=$1",
    [req.params.user]
  );

  res.json(result.rows);
});

// ➕ визит
app.post('/visit', async (req,res)=>{
  const {user,client,comment} = req.body;

  await db.query(
    "INSERT INTO visits(user_login,client,comment) VALUES($1,$2,$3)",
    [user,client,comment]
  );

  res.json({ok:true});
});

app.listen(3000, ()=>{
  console.log("SaaS CRM running");
});
