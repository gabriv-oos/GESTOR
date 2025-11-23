import express from "express";
import dotenv from "dotenv";
import session from "express-session";
import rutasTareas from "./rutas/rutasTareas.js";
import rutasEmpleados from "./rutas/rutasEmpleados.js";
import rutasAuth from "./rutas/rutasAuth.js";
import { conectarDB } from "./bd/connection.js";
import { cargarUsuario } from "./middleware/auth.js";

dotenv.config();
await conectarDB();

const app = express();
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.static("public"));

// Configurar sesiones
app.use(session({
  secret: process.env.SESSION_SECRET || "mi-secreto-super-seguro-123",
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 * 7
  }
}));

// Middleware para cargar datos de usuario en todas las vistas
app.use(cargarUsuario);

// Ruta principal
app.get("/", (req, res) => {
  if (!req.session || !req.session.usuarioId) {
    return res.redirect("/login");
  }
  
  if (req.session.usuarioRol === "administrador") {
    res.redirect("/admin/dashboard");
  } else {
    res.redirect("/empleado/mis-tareas");
  }
});

// Rutas
app.use("/", rutasAuth);
app.use("/", rutasEmpleados);
app.use("/", rutasTareas);

// 404
app.use((req, res) => {
  res.status(404).render("404", {
    titulo: "Error 404",
    usuario: req.session?.usuario || null,
    usuarioId: req.session?.usuarioId || null
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`));