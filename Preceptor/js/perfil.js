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

    const formPerfil = document.getElementById("form-perfil-editable");
    const accionesGuardar = document.getElementById("acciones-guardar-perfil");
    const btnCancelar = document.getElementById("btn-cancelar-edicion");
    const mensajeEstado = document.getElementById("perfil-mensaje");

    const inputNombre = document.getElementById("input-nombre");
    const inputApellido = document.getElementById("input-apellido");
    const inputCorreo = document.getElementById("input-correo");
    const inputNacimiento = document.getElementById("input-nacimiento");
    const inputTelefono = document.getElementById("input-telefono");

    const todosLosInputs = [inputNombre, inputApellido, inputCorreo, inputNacimiento, inputTelefono].filter(Boolean);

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

    function formatearFechaInput(valorFecha) {
        if (!valorFecha) return "";
        const str = String(valorFecha);
        if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
            return str.slice(0, 10);
        }
        const fecha = new Date(valorFecha);
        if (Number.isNaN(fecha.getTime())) return "";
        return fecha.toISOString().slice(0, 10);
    }

    function restaurarInputsDesdePerfil(perfil) {
        if (!perfil) return;

        if (inputNombre) inputNombre.value = perfil.nombre || "";
        if (inputApellido) inputApellido.value = perfil.apellido || "";
        if (inputCorreo) inputCorreo.value = perfil.email || "";
        if (inputNacimiento) inputNacimiento.value = formatearFechaInput(perfil.fecha_nacimiento);
        if (inputTelefono) inputTelefono.value = perfil.telefono || "";

        todosLosInputs.forEach((inp) => {
            inp.disabled = true;
            inp.style.background = "#f8fafc";
        });

        if (accionesGuardar) {
            accionesGuardar.style.display = "none";
        }
    }

    function renderizarBloquePorRol(perfil) {
        const rolLower = (perfil.rol || "").toLowerCase().trim();
        const rolDisplay = formatearRol(perfil.rol);
        const metricsContainer = document.getElementById("role-metrics-container");
        const badgeLabel = document.getElementById("role-badge-label");
        const roleIcon = document.getElementById("profile-role-icon");

        const subtitleEl = document.getElementById("personal-subtitle");
        const footerEl = document.querySelector(".profile-footer");
        if (subtitleEl) subtitleEl.textContent = `Datos asociados a tu perfil de ${rolLower || "usuario"} en EduConnect.`;
        if (footerEl) footerEl.textContent = `EduConnect · Perfil de ${rolDisplay}`;

        if (rolLower === "estudiante" || rolLower === "alumno") {
            if (roleIcon) roleIcon.className = "fa-solid fa-graduation-cap";
            if (badgeLabel) badgeLabel.textContent = "Datos académicos del estudiante";

            if (metricsContainer) {
                metricsContainer.innerHTML = `
                    <div class="metric">
                        <span class="metric-icon"><i class="fa-solid fa-id-card"></i></span>
                        <div>
                            <span class="metric-label">Rol</span>
                            <strong class="metric-value">${rolDisplay}</strong>
                            <span class="metric-note">Cuenta activa</span>
                        </div>
                    </div>
                    <div class="metric">
                        <span class="metric-icon"><i class="fa-regular fa-envelope"></i></span>
                        <div>
                            <span class="metric-label">Correo</span>
                            <strong class="metric-value">${perfil.email || "-"}</strong>
                            <span class="metric-note">Contacto institucional</span>
                        </div>
                    </div>
                    <div class="metric">
                        <span class="metric-icon"><i class="fa-regular fa-calendar-check"></i></span>
                        <div>
                            <span class="metric-label">Registro</span>
                            <strong class="metric-value">${perfil.fecha_registro ? new Date(perfil.fecha_registro).getFullYear() : "Activo"}</strong>
                            <span class="metric-note">EduConnect</span>
                        </div>
                    </div>
                `;
            }
        } else if (rolLower === "profesor" || rolLower === "docente") {
            if (roleIcon) roleIcon.className = "fa-solid fa-chalkboard-user";
            if (badgeLabel) badgeLabel.textContent = "Datos docentes";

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
                        <span class="metric-icon"><i class="fa-solid fa-user-tie"></i></span>
                        <div>
                            <span class="metric-label">Rol</span>
                            <strong class="metric-value">${rolDisplay}</strong>
                            <span class="metric-note">Perfil docente</span>
                        </div>
                    </div>
                    <div class="metric">
                        <span class="metric-icon"><i class="fa-regular fa-calendar-check"></i></span>
                        <div>
                            <span class="metric-label">Registro</span>
                            <strong class="metric-value">${perfil.fecha_registro ? new Date(perfil.fecha_registro).getFullYear() : "Activo"}</strong>
                            <span class="metric-note">EduConnect</span>
                        </div>
                    </div>
                `;
            }
        } else {
            if (roleIcon) roleIcon.className = "fa-solid fa-user-check";
            if (badgeLabel) badgeLabel.textContent = `Perfil de ${rolDisplay}`;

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
                        <span class="metric-icon"><i class="fa-regular fa-envelope"></i></span>
                        <div>
                            <span class="metric-label">Correo</span>
                            <strong class="metric-value">${perfil.email || "-"}</strong>
                            <span class="metric-note">Cuenta vinculada</span>
                        </div>
                    </div>
                    <div class="metric">
                        <span class="metric-icon"><i class="fa-regular fa-calendar-check"></i></span>
                        <div>
                            <span class="metric-label">Registro</span>
                            <strong class="metric-value">${perfil.fecha_registro ? new Date(perfil.fecha_registro).getFullYear() : "Activo"}</strong>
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
            if (mensajeEstado) {
                mensajeEstado.style.color = "#dc2626";
                mensajeEstado.textContent = "No se pudieron cargar los datos desde Supabase.";
            }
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

        restaurarInputsDesdePerfil(data);
        renderizarBloquePorRol(data);
    }

    document.querySelectorAll(".btn-editar-campo").forEach((btn) => {
        btn.addEventListener("click", () => {
            const targetId = btn.getAttribute("data-target");
            const inputEl = document.getElementById(targetId);
            if (!inputEl) return;

            inputEl.disabled = false;
            inputEl.style.background = "#ffffff";
            inputEl.focus();

            if (mensajeEstado) mensajeEstado.textContent = "";
            if (accionesGuardar) {
                accionesGuardar.style.display = "flex";
            }
        });
    });

    btnCancelar?.addEventListener("click", () => {
        if (mensajeEstado) mensajeEstado.textContent = "";
        restaurarInputsDesdePerfil(perfilActual);
    });

    formPerfil?.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!perfilActual) return;

        const nuevoNombre = inputNombre ? inputNombre.value.trim() : perfilActual.nombre;
        const nuevoApellido = inputApellido ? inputApellido.value.trim() : perfilActual.apellido;
        const nuevoCorreo = inputCorreo ? inputCorreo.value.trim() : perfilActual.email;
        const nuevaFechaNacimiento = inputNacimiento && inputNacimiento.value ? inputNacimiento.value : null;
        const nuevoTelefono = inputTelefono && inputTelefono.value.trim() ? inputTelefono.value.trim() : null;

        if (mensajeEstado) {
            mensajeEstado.style.color = "#1d4ed8";
            mensajeEstado.textContent = "Guardando cambios en la base de datos...";
        }

        const { error } = await db
            .from("perfiles")
            .update({
                nombre: nuevoNombre,
                apellido: nuevoApellido,
                email: nuevoCorreo,
                fecha_nacimiento: nuevaFechaNacimiento,
                telefono: nuevoTelefono
            })
            .eq("id", perfilActual.id);

        if (error) {
            console.error("Error al actualizar perfil en Supabase:", error);
            if (mensajeEstado) {
                mensajeEstado.style.color = "#dc2626";
                mensajeEstado.textContent = "Error al guardar: " + error.message;
            }
            return;
        }

        if (mensajeEstado) {
            mensajeEstado.style.color = "#16a34a";
            mensajeEstado.textContent = "¡Cambios guardados en la base de datos!";
        }

        await cargarPerfil();
    });

    await cargarPerfil();
});