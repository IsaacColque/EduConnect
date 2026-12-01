document.addEventListener("DOMContentLoaded", async () => {
    const db = window.supabaseClient || (typeof supabase !== "undefined" && supabase.from ? supabase : null);

    const navName = document.getElementById("user-name");
    const navRole = document.getElementById("user-role");

    const nombreLocal = localStorage.getItem("usuarioNombre");
    const rolLocal = localStorage.getItem("usuarioRol");
    const correoLocal = localStorage.getItem("usuarioCorreo") || localStorage.getItem("usuarioEmail");
    const idLocal = localStorage.getItem("usuarioId");

    if (nombreLocal && navName) navName.textContent = nombreLocal;
    if (rolLocal && navRole) navRole.textContent = rolLocal;

    if (!db || typeof db.from !== "function") {
        console.error("No se encontró el cliente de Supabase. Verificá la ruta del script supabase.js.");
        return;
    }

    const { data: { session } } = await db.auth.getSession();
    const authUserId = session?.user?.id || idLocal;
    const authEmail = session?.user?.email || correoLocal;

    if (!authUserId && !authEmail && !nombreLocal) {
        window.location.href = "../../iniciar_sesion.html";
        return;
    }

    let perfilActual = null;

    function formatearRol(rol = "") {
        const limpio = rol.trim();
        if (!limpio) return "Usuario";
        return limpio.charAt(0).toUpperCase() + limpio.slice(1);
    }

    function obtenerIniciales(nombre = "", apellido = "") {
        const full = `${nombre} ${apellido}`.trim();
        if (!full) return "EC";
        return full
            .split(/\s+/)
            .slice(0, 2)
            .map(p => p[0]?.toUpperCase() || "")
            .join("");
    }

    function formatearFechaRegistro(fechaIso) {
        if (!fechaIso) return "No registrada";
        const fecha = new Date(fechaIso);
        if (Number.isNaN(fecha.getTime())) return fechaIso;
        return fecha.toLocaleDateString("es-AR", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    function renderizarBloquePorRol(perfil) {
        const rolLower = (perfil.rol || "").toLowerCase().trim();
        const rolDisplay = formatearRol(perfil.rol);
        const metricsContainer = document.getElementById("role-metrics-container");
        const badgeLabel = document.getElementById("role-badge-label");
        const extra1 = document.getElementById("detail-rol-extra");
        const extra1Label = document.getElementById("detail-rol-extra-label");
        const extra1Value = document.getElementById("detail-rol-extra-value");
        const extra2 = document.getElementById("detail-rol-extra-2");
        const extra2Label = document.getElementById("detail-rol-extra-label-2");
        const extra2Value = document.getElementById("detail-rol-extra-value-2");
        const roleIcon = document.getElementById("profile-role-icon");

        const subtitleEl = document.getElementById("personal-subtitle");
        const footerEl = document.getElementById("profile-footer");
        if (subtitleEl) subtitleEl.textContent = `Datos asociados a tu perfil de ${rolLower || "usuario"} en EduConnect.`;
        if (footerEl) footerEl.textContent = `EduConnect · Perfil de ${rolDisplay}`;

        if (rolLower === "estudiante" || rolLower === "alumno") {
            if (roleIcon) roleIcon.className = "fa-solid fa-graduation-cap";
            if (badgeLabel) badgeLabel.textContent = "Datos académicos del estudiante";

            if (extra1) {
                extra1.style.display = "block";
                extra1Label.textContent = "Año y división";
                extra1Value.textContent =
                    (perfil.anio || perfil.division)
                        ? `${perfil.anio || "-"} · División ${perfil.division || "-"}`
                        : "Sin asignar";
            }
            if (extra2) extra2.style.display = "none";

            if (metricsContainer) {
                metricsContainer.innerHTML = `
                    <div class="metric">
                        <span class="metric-icon"><i class="fa-solid fa-school"></i></span>
                        <div>
                            <span class="metric-label">Año</span>
                            <strong class="metric-value">${perfil.anio || "Sin asignar"}</strong>
                            <span class="metric-note">Ciclo lectivo</span>
                        </div>
                    </div>
                    <div class="metric">
                        <span class="metric-icon"><i class="fa-solid fa-users-rectangle"></i></span>
                        <div>
                            <span class="metric-label">División</span>
                            <strong class="metric-value">${perfil.division || "Sin asignar"}</strong>
                            <span class="metric-note">Curso actual</span>
                        </div>
                    </div>
                    <div class="metric">
                        <span class="metric-icon"><i class="fa-solid fa-id-card"></i></span>
                        <div>
                            <span class="metric-label">Rol</span>
                            <strong class="metric-value">${rolDisplay}</strong>
                            <span class="metric-note">Cuenta activa</span>
                        </div>
                    </div>
                `;
            }
        } else if (rolLower === "profesor" || rolLower === "docente") {
            if (roleIcon) roleIcon.className = "fa-solid fa-chalkboard-user";
            if (badgeLabel) badgeLabel.textContent = "Datos docentes";

            if (extra1) {
                extra1.style.display = "block";
                extra1Label.textContent = "Materia";
                extra1Value.textContent = perfil.materia || "Sin asignar";
            }
            if (extra2) {
                extra2.style.display = "block";
                extra2Label.textContent = "Año / División";
                extra2Value.textContent =
                    (perfil.anio || perfil.division)
                        ? `${perfil.anio || "-"} ${perfil.division || ""}`.trim()
                        : "No especificado";
            }

            if (metricsContainer) {
                metricsContainer.innerHTML = `
                    <div class="metric">
                        <span class="metric-icon"><i class="fa-solid fa-book-open"></i></span>
                        <div>
                            <span class="metric-label">Materia</span>
                            <strong class="metric-value">${perfil.materia || "Sin asignar"}</strong>
                            <span class="metric-note">Espacio curricular</span>
                        </div>
                    </div>
                    <div class="metric">
                        <span class="metric-icon"><i class="fa-solid fa-chalkboard"></i></span>
                        <div>
                            <span class="metric-label">Año y división</span>
                            <strong class="metric-value">${perfil.anio || "-"} ${perfil.division || ""}</strong>
                            <span class="metric-note">Asignación actual</span>
                        </div>
                    </div>
                    <div class="metric">
                        <span class="metric-icon"><i class="fa-solid fa-user-tie"></i></span>
                        <div>
                            <span class="metric-label">Rol</span>
                            <strong class="metric-value">${rolDisplay}</strong>
                            <span class="metric-note">Perfil docente</span>
                        </div>
                    </div>
                `;
            }
        } else {
            // Preceptor u otro rol
            if (roleIcon) roleIcon.className = "fa-solid fa-user-check";
            if (badgeLabel) badgeLabel.textContent = `Perfil de ${rolDisplay}`;

            if (extra1) {
                extra1.style.display = "block";
                extra1Label.textContent = "Año / División";
                extra1Value.textContent =
                    (perfil.anio || perfil.division)
                        ? `${perfil.anio || "-"} ${perfil.division || ""}`.trim()
                        : "General / Institucional";
            }
            if (extra2) {
                extra2.style.display = "block";
                extra2Label.textContent = "Materia / Área";
                extra2Value.textContent = perfil.materia || "Gestión institucional";
            }

            if (metricsContainer) {
                metricsContainer.innerHTML = `
                    <div class="metric">
                        <span class="metric-icon"><i class="fa-solid fa-user-shield"></i></span>
                        <div>
                            <span class="metric-label">Rol en sistema</span>
                            <strong class="metric-value">${rolDisplay}</strong>
                            <span class="metric-note">Sesión activa</span>
                        </div>
                    </div>
                    <div class="metric">
                        <span class="metric-icon"><i class="fa-solid fa-layer-group"></i></span>
                        <div>
                            <span class="metric-label">Año / División</span>
                            <strong class="metric-value">${perfil.anio || "General"}</strong>
                            <span class="metric-note">${perfil.division ? `División ${perfil.division}` : "Gestión escolar"}</span>
                        </div>
                    </div>
                    <div class="metric">
                        <span class="metric-icon"><i class="fa-solid fa-book"></i></span>
                        <div>
                            <span class="metric-label">Materia / Área</span>
                            <strong class="metric-value">${perfil.materia || "General"}</strong>
                            <span class="metric-note">EduConnect</span>
                        </div>
                    </div>
                `;
            }
        }
    }

    async function cargarPerfil() {
        let query = db.from("perfiles").select("*");

        if (authUserId) {
            query = query.eq("id", authUserId);
        } else if (authEmail) {
            query = query.eq("email", authEmail);
        } else {
            query = query.eq("nombre", nombreLocal);
        }

        const { data, error } = await query.maybeSingle();

        if (error || !data) {
            console.error("Error al consultar la tabla perfiles:", error);
            return;
        }

        perfilActual = data;

        const nombreCompleto = `${data.nombre || ""} ${data.apellido || ""}`.trim() || nombreLocal || "Usuario";
        const rolFormateado = formatearRol(data.rol || rolLocal);

        if (navName) navName.textContent = nombreCompleto;
        if (navRole) navRole.textContent = rolFormateado;

        localStorage.setItem("usuarioId", data.id);
        localStorage.setItem("usuarioNombre", nombreCompleto);
        localStorage.setItem("usuarioRol", rolFormateado);
        if (data.email) localStorage.setItem("usuarioCorreo", data.email);

        const avatarEl = document.getElementById("profile-avatar");
        const nameEl = document.getElementById("profile-name");
        const emailEl = document.getElementById("profile-email");
        const roleTextEl = document.getElementById("profile-role-text");

        if (avatarEl) avatarEl.textContent = obtenerIniciales(data.nombre, data.apellido);
        if (nameEl) nameEl.textContent = nombreCompleto;
        if (emailEl) emailEl.textContent = data.email || "-";
        if (roleTextEl) roleTextEl.textContent = rolFormateado;

        document.getElementById("detail-nombre").textContent = nombreCompleto;
        document.getElementById("detail-correo").textContent = data.email || "-";
        document.getElementById("detail-telefono").textContent = formatearFechaRegistro(data.fecha_registro);
        document.getElementById("detail-nacimiento").textContent = rolFormateado;

        renderizarBloquePorRol(data);
    }

    const btnEditar = document.getElementById("btn-editar-perfil");
    const btnCancelar = document.getElementById("btn-cancelar-edicion");
    const formEditar = document.getElementById("form-editar-perfil");
    const vistaLectura = document.getElementById("perfil-lectura");
    const mensajeEstado = document.getElementById("perfil-mensaje");

    btnEditar?.addEventListener("click", () => {
        if (!perfilActual) return;

        document.getElementById("input-nombre").value = perfilActual.nombre || "";
        document.getElementById("input-apellido").value = perfilActual.apellido || "";
        document.getElementById("input-correo").value = perfilActual.email || "";
        document.getElementById("input-anio").value = perfilActual.anio || "";
        document.getElementById("input-division").value = perfilActual.division || "";
        document.getElementById("input-materia").value = perfilActual.materia || "";

        if (mensajeEstado) mensajeEstado.textContent = "";
        if (vistaLectura) vistaLectura.style.display = "none";
        if (formEditar) formEditar.style.display = "block";
    });

    btnCancelar?.addEventListener("click", () => {
        if (formEditar) formEditar.style.display = "none";
        if (vistaLectura) vistaLectura.style.display = "grid";
    });

    formEditar?.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!perfilActual) return;

        const nuevoNombre = document.getElementById("input-nombre").value.trim();
        const nuevoApellido = document.getElementById("input-apellido").value.trim();
        const nuevoCorreo = document.getElementById("input-correo").value.trim();
        const nuevoAnio = document.getElementById("input-anio").value.trim() || null;
        const nuevaDivision = document.getElementById("input-division").value.trim() || null;
        const nuevaMateria = document.getElementById("input-materia").value.trim() || null;

        if (mensajeEstado) {
            mensajeEstado.style.color = "#1d4ed8";
            mensajeEstado.textContent = "Guardando cambios en perfiles...";
        }

        const { error } = await db
            .from("perfiles")
            .update({
                nombre: nuevoNombre,
                apellido: nuevoApellido,
                email: nuevoCorreo,
                anio: nuevoAnio,
                division: nuevaDivision,
                materia: nuevaMateria
            })
            .eq("id", perfilActual.id);

        if (error) {
            console.error("Error al actualizar perfil:", error);
            if (mensajeEstado) {
                mensajeEstado.style.color = "#dc2626";
                mensajeEstado.textContent = "No se pudo guardar: " + error.message;
            }
            return;
        }

        if (mensajeEstado) {
            mensajeEstado.style.color = "#16a34a";
            mensajeEstado.textContent = "¡Perfil actualizado en Supabase!";
        }

        await cargarPerfil();

        setTimeout(() => {
            if (formEditar) formEditar.style.display = "none";
            if (vistaLectura) vistaLectura.style.display = "grid";
        }, 700);
    });

    await cargarPerfil();
});