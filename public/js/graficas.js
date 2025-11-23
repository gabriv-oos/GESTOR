document.addEventListener("DOMContentLoaded", async () => {
  const canvas = document.getElementById("chartProgreso");
  if (!canvas) return;

  try {
    const usuarioId = canvas.dataset.usuarioId || new URLSearchParams(window.location.search).get("usuarioId");

    const res = await fetch("/api/progreso");
    let data = await res.json();

    // Filtrar si no es admin
    const usuario = data.find(u => u._id === usuarioId);
    if (usuario && usuario.tipo !== "administrador") {
      data = [usuario];
    }

    const labels = data.map(d => d.nombre);
    const porcentajes = data.map(d => d.porcentaje);

    const backgroundColors = porcentajes.map(p => {
      if (p >= 80) return "rgba(75, 192, 192, 0.7)";
      if (p >= 50) return "rgba(255, 206, 86, 0.7)";
      return "rgba(255, 99, 132, 0.7)";
    });
    const borderColors = backgroundColors.map(c => c.replace("0.7", "1"));

    const ctx = canvas.getContext("2d");

    new Chart(ctx, {
      type: "bar",
      data: {
        labels,
        datasets: [{
          label: "Porcentaje completado (%)",
          data: porcentajes,
          backgroundColor: backgroundColors,
          borderColor: borderColors,
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false, // permite usar altura definida en CSS
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: { beginAtZero: true, max: 100, title: { display: true, text: "Porcentaje (%)" } },
          x: { title: { display: true, text: "Empleado" } }
        }
      }
    });

  } catch (err) {
    console.error("Error cargando datos de progreso:", err);
  }
});
