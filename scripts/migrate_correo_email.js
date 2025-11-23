#!/usr/bin/env node
import dotenv from "dotenv";
dotenv.config();

import { conectarDB } from "../bd/connection.js";
import Usuario from "../models/usuario.js";

async function run() {
  // Verificar MONGO_URI y conectar
  if (!process.env.MONGO_URI) {
    console.error("El entorno no tiene definido MONGO_URI. Crea un archivo .env en la raíz con MONGO_URI=tu_uri y vuelve a ejecutar.");
    process.exit(1);
  }

  await conectarDB();
  try {
    const usuarios = await Usuario.find();
    let updated = 0;

    for (const u of usuarios) {
      let changed = false;

      const emailVal = u.email ? String(u.email).toLowerCase().trim() : null;
      const correoValRaw = (u.correo !== undefined) ? u.correo : null;
      const correoVal = correoValRaw ? String(correoValRaw).toLowerCase().trim() : null;

      if (emailVal && !correoVal) {
        // email existe, correo faltante -> copiar email a correo
        u.correo = emailVal;
        changed = true;
      } else if (!emailVal && correoVal) {
        // correo existe pero email no -> copiar correo a email
        u.email = correoVal;
        changed = true;
      } else if (!emailVal && !correoVal) {
        // Ninguno existe: generar un placeholder único usando el _id
        const placeholder = `user_${u._id.toString()}@example.local`;
        u.email = placeholder;
        u.correo = placeholder;
        changed = true;
      } else {
        // Ambos existen: normalizar a minúsculas y sin espacios
        if (u.email !== emailVal) {
          u.email = emailVal;
          changed = true;
        }
        if (u.correo !== emailVal) {
          u.correo = emailVal;
          changed = true;
        }
      }

      if (changed) {
        await u.save();
        updated++;
      }
    }

    console.log(`Usuarios procesados: ${usuarios.length}. Actualizados: ${updated}`);
    console.log("Migración completada. Revisa que no queden documentos con `correo: null`.");
    process.exit(0);
  } catch (err) {
    console.error("Error en migración:", err);
    process.exit(1);
  }
}

run();
