import mongoose from "mongoose";

const empleadoSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },
  puesto: { type: String, trim: true, default: "Empleado" },
  tipo: { type: String, enum: ["administrador", "empleado"], default: "empleado" }
}, { timestamps: true });

export default mongoose.model("Empleado", empleadoSchema);
