const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'tu-secreto-super-seguro-cambiar-en-produccion';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Database setup
const db = new sqlite3.Database('./database.db', (err) => {
  if (err) {
    console.error('Error al conectar con la base de datos:', err);
  } else {
    console.log('✓ Conectado a la base de datos SQLite');
    initDatabase();
  }
});

// Inicializar tablas
function initDatabase() {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('Error al crear tabla users:', err);
    } else {
      console.log('✓ Tabla users lista');
    }
  });

  db.run(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `, (err) => {
    if (err) {
      console.error('Error al crear tabla messages:', err);
    } else {
      console.log('✓ Tabla messages lista');
    }
  });
}

// Configuración de email (usando Gmail como ejemplo)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'tu-email@gmail.com',
    pass: process.env.EMAIL_PASS || 'tu-password-de-aplicacion'
  }
});

// Middleware de autenticación
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Acceso denegado. Token no proporcionado.' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido o expirado.' });
    }
    req.user = user;
    next();
  });
};

// RUTAS

// Registro de usuario
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }

    // Verificar si el email ya existe
    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Error en el servidor' });
      }

      if (user) {
        return res.status(400).json({ error: 'El email ya está registrado' });
      }

      // Hashear password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Insertar usuario
      db.run(
        'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
        [name, email, hashedPassword],
        function(err) {
          if (err) {
            return res.status(500).json({ error: 'Error al crear usuario' });
          }

          // Enviar email de bienvenida
          const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: '¡Bienvenido a Consultoría Profesional!',
            html: `
              <h1>¡Bienvenido ${name}!</h1>
              <p>Gracias por registrarte en nuestra plataforma de consultoría.</p>
              <p>Estamos aquí para ayudarte a alcanzar tus objetivos empresariales.</p>
              <br>
              <p>Saludos,<br>Equipo de Consultoría Profesional</p>
            `
          };

          transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
              console.log('Error al enviar email:', error);
            } else {
              console.log('Email enviado:', info.response);
            }
          });

          res.status(201).json({ 
            message: 'Usuario registrado exitosamente',
            userId: this.lastID 
          });
        }
      );
    });
  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// Login
app.post('/api/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña requeridos' });
    }

    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Error en el servidor' });
      }

      if (!user) {
        return res.status(401).json({ error: 'Credenciales inválidas' });
      }

      const validPassword = await bcrypt.compare(password, user.password);

      if (!validPassword) {
        return res.status(401).json({ error: 'Credenciales inválidas' });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, name: user.name },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        message: 'Login exitoso',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email
        }
      });
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// Enviar mensaje
app.post('/api/send-message', authenticateToken, (req, res) => {
  try {
    const { subject, message } = req.body;
    const userId = req.user.id;

    if (!subject || !message) {
      return res.status(400).json({ error: 'Asunto y mensaje son requeridos' });
    }

    // Guardar mensaje en BD
    db.run(
      'INSERT INTO messages (user_id, subject, message) VALUES (?, ?, ?)',
      [userId, subject, message],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Error al guardar mensaje' });
        }

        // Enviar email
        const mailOptions = {
          from: process.env.EMAIL_USER,
          to: req.user.email,
          subject: `Consultoría: ${subject}`,
          html: `
            <h2>Hola ${req.user.name},</h2>
            <p>Hemos recibido tu mensaje:</p>
            <div style="background: #f4f4f4; padding: 20px; border-radius: 5px; margin: 20px 0;">
              <h3>${subject}</h3>
              <p>${message}</p>
            </div>
            <p>Nuestro equipo lo revisará y te contactará pronto.</p>
            <br>
            <p>Saludos,<br>Equipo de Consultoría Profesional</p>
          `
        };

        transporter.sendMail(mailOptions, (error, info) => {
          if (error) {
            console.log('Error al enviar email:', error);
            return res.status(500).json({ error: 'Mensaje guardado pero no se pudo enviar email' });
          }
          console.log('Email enviado:', info.response);
          res.json({ 
            message: 'Mensaje enviado y guardado exitosamente',
            messageId: this.lastID
          });
        });
      }
    );
  } catch (error) {
    console.error('Error al enviar mensaje:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// Obtener perfil de usuario
app.get('/api/profile', authenticateToken, (req, res) => {
  db.get('SELECT id, name, email, created_at FROM users WHERE id = ?', [req.user.id], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Error en el servidor' });
    }
    res.json(user);
  });
});

// Ruta principal - servir index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`\n🚀 Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📧 Asegúrate de configurar las variables de entorno en .env`);
});
