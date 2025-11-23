import mongoose from "mongoose";

const tareaSchema = new mongoose.Schema({
  titulo: { type: String, required: true, trim: true },
  descripcion: { type: String, required: true, trim: true },
  fechaLimite: { type: Date, required: true },
  estado: { type: String, enum: ["pendiente", "completada", "vencida"], default: "pendiente" },
  asignado: { type: mongoose.Schema.Types.ObjectId, ref: "Empleado", required: true }
}, { timestamps: true });

export default mongoose.model("Tarea", tareaSchema);
