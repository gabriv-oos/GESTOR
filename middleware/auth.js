// Middleware para verificar si el usuario está autenticado
export const verificarAutenticacion = (req, res, next) => {
    if (!req.session || !req.session.usuarioId) {
        return res.redirect("/login");
    }
    next();
};

// Middleware para verificar si el usuario es administrador
export const verificarAdministrador = (req, res, next) => {
    if (!req.session || !req.session.usuarioId) {
        return res.redirect("/login");
    }

    if (req.session.usuarioRol !== "administrador") {
        return res.status(403).render("404", {
            titulo: "Acceso Denegado",
            usuario: req.session.usuario,
            usuarioId: req.session.usuarioId
        });
    }

    next();
};

// Middleware para verificar si el usuario es empleado
export const verificarEmpleado = (req, res, next) => {
    if (!req.session || !req.session.usuarioId) {
        return res.redirect("/login");
    }

    if (req.session.usuarioRol !== "empleado") {
        return res.status(403).render("404", {
            titulo: "Acceso Denegado",
            usuario: req.session.usuario,
            usuarioId: req.session.usuarioId
        });
    }

    next();
};

// Middleware para pasar datos del usuario a las vistas
export const cargarUsuario = (req, res, next) => {
    res.locals.usuario = req.session?.usuario || null;
    res.locals.usuarioId = req.session?.usuarioId || null;
    res.locals.usuarioRol = req.session?.usuarioRol || null;
    res.locals.empleadoId = req.session?.empleadoId || null;
    next();
};