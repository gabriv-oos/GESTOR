import express from "express";
import {
  crearUsuario,
  buscarUsuarioPorEmail,
  buscarUsuarioPorId,
  actualizarUsuario,
} from "../bd/usuariosBD.js";
import { verificarAutenticacion } from "../middleware/auth.js";

const router = express.Router();

// Página de login
router.get("/login", (req, res) => {
  if (req.session && req.session.usuarioId) {
    return res.redirect("/");
  }
  res.render("login", { titulo: "Iniciar Sesión", error: null });
});

// Procesar login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const usuario = await buscarUsuarioPorEmail(email);

    if (!usuario || !(await usuario.compararPassword(password))) {
      return res.render("login", {
        titulo: "Iniciar Sesión",
        error: "Credenciales incorrectas",
      });
    }

    // Crear sesión con info completa, incluida fotoPerfil
    req.session.usuarioId = usuario._id;
    req.session.usuario = {
      nombre: usuario.nombre,
      rol: usuario.rol,
      fotoPerfil: usuario.fotoPerfil || null,
    };
    req.session.usuarioRol = usuario.rol;
    req.session.empleadoId = usuario.empleadoRef?._id || null;

    // Redirigir según el rol
    if (usuario.rol === "administrador") {
      res.redirect("/admin/dashboard");
    } else {
      res.redirect("/empleado/mis-tareas");
    }
  } catch (err) {
    console.error("Error en login:", err);
    res.render("login", {
      titulo: "Iniciar Sesión",
      error: "Error al iniciar sesión",
    });
  }
});

// Página de registro
router.get("/registro", (req, res) => {
  if (req.session && req.session.usuarioId) {
    return res.redirect("/");
  }
  const volver = req.query.volver || "/";
  res.render("registro", { titulo: "Crear Cuenta", error: null, volver });
});

// Procesar registro
router.post("/registro", async (req, res) => {
  try {
    const {
      nombre,
      email,
      password,
      confirmPassword,
      rol,
      puesto,
      volver,
    } = req.body;

    if (password !== confirmPassword) {
      return res.render("registro", {
        titulo: "Crear Cuenta",
        error: "Las contraseñas no coinciden",
        volver,
      });
    }

    if (password.length < 6) {
      return res.render("registro", {
        titulo: "Crear Cuenta",
        error: "La contraseña debe tener al menos 6 caracteres",
        volver,
      });
    }

    const usuario = await crearUsuario({
      nombre,
      email,
      password,
      rol: rol || "empleado",
      puesto: puesto || "Empleado",
    });

    req.session.usuarioId = usuario._id;
    req.session.usuario = {
      nombre: usuario.nombre,
      rol: usuario.rol,
      fotoPerfil: usuario.fotoPerfil || null,
    };
    req.session.usuarioRol = usuario.rol;
    req.session.empleadoId = usuario.empleadoRef || null;

    // Redirigir a la URL que venía en "volver" o por defecto al dashboard/ tareas
    res.redirect(
      volver || (usuario.rol === "administrador" ? "/admin/dashboard" : "/empleado/mis-tareas")
    );
  } catch (err) {
    console.error("Error en registro:", err);
    res.render("registro", {
      titulo: "Crear Cuenta",
      error: err.message || "Error al crear la cuenta",
      volver: req.body.volver || "/",
    });
  }
});

// Página de perfil
router.get("/perfil", verificarAutenticacion, async (req, res) => {
  try {
    const usuario = await buscarUsuarioPorId(req.session.usuarioId);
    res.render("perfil", {
      titulo: "Mi Perfil",
      usuario: usuario,
      usuarioId: req.session.usuarioId,
      error: null,
      exito: null,
    });
  } catch (err) {
    console.error("Error al cargar perfil:", err);
    res.redirect("/");
  }
});

// Actualizar perfil
router.post("/perfil", verificarAutenticacion, async (req, res) => {
  try {
    const {
      nombre,
      email,
      puesto,
      passwordActual,
      passwordNueva,
      fotoPerfil,
    } = req.body;
    const usuario = await buscarUsuarioPorId(req.session.usuarioId);

    const datosActualizar = {
      nombre,
      email,
      puesto,
      fotoPerfil: fotoPerfil || usuario.fotoPerfil,
    };

    // Cambiar contraseña si se solicita
    if (passwordNueva && passwordNueva.trim() !== "") {
      if (!passwordActual) {
        return res.render("perfil", {
          titulo: "Mi Perfil",
          usuario,
          usuarioId: req.session.usuarioId,
          error: "Debes ingresar tu contraseña actual",
          exito: null,
        });
      }

      const esPasswordValida = await usuario.compararPassword(passwordActual);
      if (!esPasswordValida) {
        return res.render("perfil", {
          titulo: "Mi Perfil",
          usuario,
          usuarioId: req.session.usuarioId,
          error: "La contraseña actual es incorrecta",
          exito: null,
        });
      }

      if (passwordNueva.length < 6) {
        return res.render("perfil", {
          titulo: "Mi Perfil",
          usuario,
          usuarioId: req.session.usuarioId,
          error: "La nueva contraseña debe tener al menos 6 caracteres",
          exito: null,
        });
      }

      datosActualizar.password = passwordNueva;
    }

    const usuarioActualizado = await actualizarUsuario(req.session.usuarioId, datosActualizar);

    // Actualizar sesión con la nueva fotoPerfil y nombre
    req.session.usuario = {
      nombre: usuarioActualizado.nombre,
      rol: usuarioActualizado.rol,
      fotoPerfil: usuarioActualizado.fotoPerfil || null,
    };

    res.render("perfil", {
      titulo: "Mi Perfil",
      usuario: usuarioActualizado,
      usuarioId: req.session.usuarioId,
      error: null,
      exito: "Perfil actualizado correctamente",
    });
  } catch (err) {
    console.error("Error al actualizar perfil:", err);
    const usuario = await buscarUsuarioPorId(req.session.usuarioId);
    res.render("perfil", {
      titulo: "Mi Perfil",
      usuario,
      usuarioId: req.session.usuarioId,
      error: err.message || "Error al actualizar el perfil",
      exito: null,
    });
  }
});

// Cerrar sesión
router.get("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Error al cerrar sesión:", err);
    }
    res.redirect("/login");
  });
});

export default router;
