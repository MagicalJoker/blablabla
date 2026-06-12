let listaExamen = [];
let ids = 1;

class Examen {
    constructor(asignatura, comentario, duracionMin, fecha, id) {
        this.asignatura = asignatura; 
        this.comentario = comentario; 
        this.duracionMin = duracionMin;
        this.fecha = new Date(fecha); // Nos aseguramos de que sea un objeto Date
        this.aprobados = 0;  // Siempre empiezan en 0, los pobres aún no han suspendido
        this.suspensos = 0; 
        this.id = id;
    }

    // Formateo de la fecha propia del objeto a formato DD/MM/YYYY
    formateoFecha() { 
        return this.fecha.getDate() + "/" + (this.fecha.getMonth() + 1) + "/" + this.fecha.getFullYear();
    }

    // Calcula el total de alumnos presentados en este examen
    numeroPresentados() {
        return this.aprobados + this.suspensos;
    }

    // Comprueba si el examen ya pasó (los alumnos ya sufrieron)
    yaRealizado() {
        const hoy = new Date();
        return this.fecha <= hoy;
    }
}

// Configuración de eventos desde JS, como manda el profe
document.getElementById("btnAnadir").addEventListener("click", anadirExamen);
document.getElementById("btnTodos").addEventListener("click", function() { filtrar(0); });
document.getElementById("btnProximos").addEventListener("click", function() { filtrar(1); });
document.getElementById("btnRecientes").addEventListener("click", function() { filtrar(2); });

function anadirExamen() {
    const asignatura = document.getElementById("asignatura").value;
    const comentario = document.getElementById("comentario").value;
    const duracionMin = Number(document.getElementById("duracionMin").value);
    const fechaInput = document.getElementById("fechaExamen").value;

    if (!asignatura || !fechaInput) {
        alert("Por favor, rellena al menos la asignatura y la fecha.");
        return;
    }
    if (duracionMin <= 0) return;

    const fecha = new Date(fechaInput);

    // VALIDACIÓN: ¿Los alumnos ya tienen un examen ese día?
    if (listaExamen.some(e => e.fecha.toDateString() === fecha.toDateString())) {
        alert("¿Acaso quieres matar a los alumnos o qué? Ya tienen un examen ese día.");
        return;
    }

    // Creación de nuevo objeto con los datos recogidos 
    const nuevoExamen = new Examen(asignatura, comentario, duracionMin, fecha, ids);
    ids++;
    listaExamen.push(nuevoExamen);
    console.log("Examen añadido correctamente");

    // Redibujar la tabla y limpiar el formulario
    escribirTabla(listaExamen);
    document.getElementById("asignatura").value = "";
    document.getElementById("comentario").value = "";
    document.getElementById("duracionMin").value = "";
    document.getElementById("fechaExamen").value = "";
}

function filtrar(opcion) {
    let listaFiltrada;

    switch (opcion) {
        case 1: // Próximos 7 días (que sufran pronto)
            const hoy = new Date();
            const semana = new Date();
            semana.setDate(semana.getDate() + 7);
            listaFiltrada = listaExamen.filter(e => e.fecha >= hoy && e.fecha <= semana);
            break;
        case 2: // 10 más recientes realizados (los 10 últimos calvarios)
            listaFiltrada = listaExamen.filter(e => e.yaRealizado());
            listaFiltrada.sort(function(a, b) {
                if (a.fecha > b.fecha) return -1;
                else return 1;
            });
            listaFiltrada = listaFiltrada.slice(0, 10);
            break;
        default: // Ver todos (el panorama completo del horror)
            listaFiltrada = listaExamen;
    }

    escribirTabla(listaFiltrada);
}

function escribirTabla(lista) {
    const cuerpo = document.getElementById("cuerpoTabla");
    if (!cuerpo) return;
    
    cuerpo.innerHTML = ""; // Borramos todo, como el profe borra tus esperanzas

    lista.forEach(function(examen) {
        const fila = document.createElement("tr");

        // CELDA ASIGNATURA
        const tdAsignatura = document.createElement("td");
        tdAsignatura.innerText = examen.asignatura;
        fila.appendChild(tdAsignatura);

        // CELDA COMENTARIO
        const tdComentario = document.createElement("td");
        tdComentario.innerText = examen.comentario;
        fila.appendChild(tdComentario);
        
        // CELDA DURACION EN MIN
        const tdDuracion = document.createElement("td");
        tdDuracion.innerText = examen.duracionMin;
        fila.appendChild(tdDuracion);

        // CELDA FECHA
        const tdFecha = document.createElement("td");
        tdFecha.innerText = examen.formateoFecha();
        fila.appendChild(tdFecha);

        // CELDA PRESENTADOS TOTALES
        const tdPresentados = document.createElement("td");
        tdPresentados.innerText = examen.numeroPresentados();
        fila.appendChild(tdPresentados);

        // CELDA SUSPENSOS
        const tdSuspensos = document.createElement("td");
        tdSuspensos.innerText = examen.suspensos;
        fila.appendChild(tdSuspensos);

        // --- ACCIONES (BOTONES, los verdugos de la tabla) ---
        const tdAcciones = document.createElement("td");

        // Botón Modificar Presentados (solo si el examen ya pasó)
        const btnPresentados = document.createElement("button");
        btnPresentados.innerText = "+ Presentados";
        btnPresentados.dataset.id = examen.id;
        btnPresentados.disabled = !examen.yaRealizado(); // deshabilitado si aún no ha pasado
        btnPresentados.addEventListener("click", function(e) {
            const id = Number(e.target.dataset.id);
            const ex = listaExamen.find(e => e.id === id);
            const valor = Number(prompt("¿Cuántos presentados hubo?"));
            if (isNaN(valor) || valor < 0) { alert("Valor incorrecto"); return; }
            if (valor > 30) { alert("No puede superar 30 alumnos"); return; }
            if (valor < ex.suspensos) { alert("No puede haber más suspensos que presentados"); return; }
            ex.aprobados = valor - ex.suspensos; // aprobados = presentados - suspensos
            escribirTabla(lista);
        });
        tdAcciones.appendChild(btnPresentados);

        // Botón Modificar Suspensos (solo si el examen ya pasó)
        const btnSuspensos = document.createElement("button");
        btnSuspensos.innerText = "+ Suspensos";
        btnSuspensos.dataset.id = examen.id;
        btnSuspensos.disabled = !examen.yaRealizado(); // deshabilitado si aún no ha pasado
        btnSuspensos.addEventListener("click", function(e) {
            const id = Number(e.target.dataset.id);
            const ex = listaExamen.find(e => e.id === id);
            const valor = Number(prompt("¿Cuántos suspensos hubo?"));
            if (isNaN(valor) || valor < 0) { alert("Introduce un número válido mayor o igual a 0."); return; }
            if (valor > ex.numeroPresentados() && ex.numeroPresentados() > 0) {
                alert("No puede haber más suspensos que presentados");
                return;
            }
            // VALIDACIÓN: La suma de aprobados + suspensos no puede ser superior a 30
            if (ex.aprobados + valor > 30) {
                alert("Error -> El total de alumnos no puede superar los 30.");
                return;
            }
            ex.suspensos = valor;
            escribirTabla(lista);
        });
        tdAcciones.appendChild(btnSuspensos);

        // Botón Eliminar con confirmación de fecha (para que no la cagues sin querer)
        const btnEliminar = document.createElement("button");
        btnEliminar.innerText = "Eliminar";
        btnEliminar.dataset.id = examen.id;
        btnEliminar.addEventListener("click", function(e) {
            const id = Number(e.target.dataset.id);
            const index = listaExamen.findIndex(e => e.id === id);
            const confirmacion = prompt(
                "Se va a eliminar el examen del día " + listaExamen[index].formateoFecha() +
                "\nIntroduzca la fecha para confirmar:"
            );
            if (confirmacion === listaExamen[index].formateoFecha()) {
                listaExamen.splice(index, 1);
                // También lo quitamos de la vista filtrada si aplica
                const indexFiltrado = lista.findIndex(e => e.id === id);
                if (indexFiltrado !== -1) lista.splice(indexFiltrado, 1);
                escribirTabla(lista);
            } else {
                alert("Se ha cancelado la operación");
            }
        });
        tdAcciones.appendChild(btnEliminar);

        fila.appendChild(tdAcciones);
        cuerpo.appendChild(fila);
    });

    // Actualizamos la media general de asistencia
    actualizarMediaAsistencia(lista);
}

// Función global para actualizar el párrafo de la media general de asistencia
function actualizarMediaAsistencia(lista) {
    const parrafo = document.getElementById("media");
    if (!parrafo) return;

    if (lista.length === 0) {
        parrafo.innerHTML = "No hay datos para realizar la media de asistencia";
        return;
    }

    let totalAsistencia = 0;
    lista.forEach(examen => {
        totalAsistencia += examen.numeroPresentados();
    });

    const media = Math.trunc((totalAsistencia / lista.length) * 100) / 100;
    parrafo.innerHTML = `La media de asistencia a los exámenes es de: ${media} alumnos.`;
}