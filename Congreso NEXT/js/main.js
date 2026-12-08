/* Selector diario y tarjetas de la línea de tiempo, a partir de data.js. */
document.addEventListener("DOMContentLoaded", () => {
  const selector = document.querySelector("#day-selector");
  const resumen = document.querySelector("#day-overview");
  const timeline = document.querySelector("#timeline");
  const actividades = Array.isArray(window.actividades) ? window.actividades : [];
  const reflexiones = window.reflexiones || {};
  const dias = [...new Set(actividades.map((actividad) => actividad.dia))];

  if (!selector || !resumen || !timeline) return;

  const iconos = {
    conferencia: "◉",
    "sesión de preguntas": "?",
    taller: "⌘",
    "demostración de proyectos": "◇",
    "conferencia magistral": "✳",
    clausura: "✦"
  };
  let diaActivo = dias[0];

  function renderizarDia(dia) {
    diaActivo = dia;
    const actividadesDelDia = actividades
      .filter((actividad) => actividad.dia === dia)
      .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));

    selector.querySelectorAll("[role='tab']").forEach((boton) => {
      const seleccionado = boton.dataset.day === dia;
      boton.setAttribute("aria-selected", String(seleccionado));
      boton.tabIndex = seleccionado ? 0 : -1;
    });

    resumen.replaceChildren();
    const diaNombre = document.createElement("h3");
    diaNombre.textContent = dia;
    const cuenta = document.createElement("span");
    cuenta.className = "activity-count";
    cuenta.innerHTML = `<strong>${actividadesDelDia.length}</strong> ${actividadesDelDia.length === 1 ? "actividad" : "actividades"}`;
    resumen.append(diaNombre, cuenta);

    timeline.replaceChildren();
    actividadesDelDia.forEach((actividad, indice) => {
      const tarjeta = document.createElement("article");
      const tipo = actividad.tipo.toLowerCase();
      const claseTipo = tipo.includes("taller") ? "workshop"
        : tipo.includes("demostración") ? "demo"
          : tipo.includes("clausura") ? "closing" : "talk";
      tarjeta.className = `timeline-item ${claseTipo}`;
      tarjeta.style.setProperty("--item-index", indice);

      const punto = document.createElement("span");
      punto.className = "timeline-dot";
      punto.setAttribute("aria-hidden", "true");

      const tiempo = document.createElement("div");
      tiempo.className = "time-column";
      const inicio = document.createElement("time");
      inicio.className = "time-start";
      inicio.textContent = actividad.horaInicio;
      inicio.dateTime = actividad.horaInicio;
      tiempo.append(inicio);
      if (actividad.horaFin) {
        const fin = document.createElement("span");
        fin.className = "time-end";
        fin.textContent = actividad.horaFin;
        tiempo.append(fin);
      }

      const contenido = document.createElement("div");
      contenido.className = "activity-card";
      const meta = document.createElement("div");
      meta.className = "card-meta";
      const badge = document.createElement("span");
      badge.className = `type-badge type-${claseTipo}`;
      const icono = document.createElement("span");
      icono.className = "type-icon";
      icono.setAttribute("aria-hidden", "true");
      icono.textContent = iconos[tipo] || "◉";
      badge.append(icono, document.createTextNode(actividad.tipo));
      meta.append(badge);
      if (actividad.horaFin) {
        const duration = document.createElement("span");
        duration.className = "duration-label";
        duration.textContent = `${actividad.horaInicio} — ${actividad.horaFin}`;
        meta.append(duration);
      } else {
        const duration = document.createElement("span");
        duration.className = "duration-label duration-single";
        duration.textContent = `Desde las ${actividad.horaInicio}`;
        meta.append(duration);
      }

      const titulo = document.createElement("h3");
      titulo.className = "activity-title";
      titulo.textContent = actividad.titulo;
      contenido.append(meta, titulo);

      if (actividad.ponente) {
        const ponente = document.createElement("p");
        ponente.className = "speaker-name";
        ponente.textContent = actividad.ponente;
        contenido.append(ponente);
      }

      if (actividad.proyectoDestacado) {
        const proyecto = document.createElement("div");
        proyecto.className = "project-highlight";
        proyecto.innerHTML = '<span class="project-spark" aria-hidden="true">✦</span><span><small>PROYECTO PARTICIPANTE</small><strong></strong></span>';
        proyecto.querySelector("strong").textContent = actividad.proyectoDestacado;
        contenido.append(proyecto);
      }

      if (actividad.sesiones?.length) {
        const sesiones = document.createElement("div");
        sesiones.className = "sessions";
        actividad.sesiones.forEach((sesion) => {
          const sesionEl = document.createElement("div");
          sesionEl.className = "session-row";
          const parte = document.createElement("span");
          parte.className = "session-part";
          parte.textContent = sesion.parte;
          const horario = document.createElement("span");
          horario.className = "session-time";
          horario.textContent = `${sesion.horaInicio} — ${sesion.horaFin}`;
          sesionEl.append(parte, horario);
          sesiones.append(sesionEl);
        });
        contenido.append(sesiones);
      }

      if (actividad.conclusion) {
        const detalles = document.createElement("details");
        detalles.className = "activity-details";
        const sumario = document.createElement("summary");
        sumario.textContent = "Descripción de la actividad";
        const conclusion = document.createElement("p");
        conclusion.textContent = actividad.conclusion;
        detalles.append(sumario, conclusion);
        contenido.append(detalles);
      }

      const reflexion = reflexiones[actividad.id];
      if (reflexion) {
        const apartado = document.createElement("section");
        apartado.className = "reflection-section";
        apartado.setAttribute("aria-label", "Reflexión académica");
        const encabezado = document.createElement("h4");
        encabezado.textContent = "Reflexión académica";
        apartado.append(encabezado);
        [
          ["Conclusiones", reflexion.conclusiones],
          ["Puntos de interés", reflexion.puntosInteres],
          ["Reto personal", reflexion.retoPersonal]
        ].forEach(([etiqueta, texto]) => {
          const bloque = document.createElement("div");
          bloque.className = "reflection-item";
          const tituloReflexion = document.createElement("h5");
          tituloReflexion.textContent = etiqueta;
          const parrafo = document.createElement("p");
          parrafo.textContent = texto;
          bloque.append(tituloReflexion, parrafo);
          apartado.append(bloque);
        });
        contenido.append(apartado);
      }

      tarjeta.append(punto, tiempo, contenido);
      timeline.append(tarjeta);
    });
  }

  dias.forEach((dia, indice) => {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "day-tab";
    boton.id = `tab-dia-${indice + 1}`;
    boton.dataset.day = dia;
    boton.setAttribute("role", "tab");
    boton.setAttribute("aria-controls", "timeline");
    boton.setAttribute("aria-selected", String(indice === 0));
    boton.tabIndex = indice === 0 ? 0 : -1;
    const parts = dia.split(" ");
    const nombre = document.createElement("span");
    nombre.className = "day-name";
    nombre.textContent = parts[0];
    const fecha = document.createElement("span");
    fecha.className = "day-date";
    fecha.textContent = `${parts[1]} ${parts[2]}`;
    boton.append(nombre, fecha);
    boton.addEventListener("click", () => renderizarDia(dia));
    boton.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const actual = dias.indexOf(diaActivo);
      const siguiente = event.key === "Home" ? 0
        : event.key === "End" ? dias.length - 1
          : (actual + (event.key === "ArrowRight" ? 1 : -1) + dias.length) % dias.length;
      selector.querySelectorAll("[role='tab']")[siguiente].focus();
      renderizarDia(dias[siguiente]);
    });
    selector.append(boton);
  });

  if (dias.length) renderizarDia(diaActivo);
  else timeline.innerHTML = '<p class="empty-message">No hay actividades disponibles.</p>';
});
