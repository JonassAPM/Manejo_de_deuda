let deudores = JSON.parse(localStorage.getItem('deudores')) || [];

const formulario = document.getElementById('deudaForm');
const cuerpoTabla = document.getElementById('listaCuerpo');

document.getElementById('fecha').valueAsDate = new Date();

formulario.addEventListener('submit', function (e) {
    e.preventDefault();

    const nombre = document.getElementById('nombre').value;
    const monto = parseFloat(document.getElementById('monto').value);
    const fecha = document.getElementById('fecha').value;

    const nuevoDeudor = {
        id: Date.now(),
        nombre: nombre,
        deudaBase: monto,
        fecha: fecha
    };

    deudores.push(nuevoDeudor);
    guardarYActualizar();
    formulario.reset();
    document.getElementById('fecha').valueAsDate = new Date();
});

function calcularDiasPasados(fechaDeuda) {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechaInicial = new Date(fechaDeuda + 'T00:00:00');
    const diferenciaMs = hoy - fechaInicial;
    const dias = Math.floor(diferenciaMs / (1000 * 60 * 60 * 24));
    return dias > 0 ? dias : 0;
}

function renderizarTabla() {
    cuerpoTabla.innerHTML = '';

    if (deudores.length === 0) {
        cuerpoTabla.innerHTML = `<tr><td colspan="5" style="text-align: center; color: #6b7280; padding: 2rem;">No hay deudores registrados actualmente. ¡Todo en orden!</td></tr>`;
        return;
    }

    deudores.forEach((deudor) => {
        const diasPasados = calcularDiasPasados(deudor.fecha);
        let mora = 0;

        if (diasPasados > 3) {
            mora = (diasPasados - 3) * 500;
        }

        const totalPagar = deudor.deudaBase + mora;

        const fila = document.createElement('tr');

        // Se actualizó el HTML inyectado para usar clases modernas y badges
        // Se agregaron los atributos data-label para la responsividad en móviles
        fila.innerHTML = `
            <td data-label="Estudiante" style="font-weight: 500;">${deudor.nombre}</td>
            <td data-label="Deuda Base">$${deudor.deudaBase.toLocaleString('es-CO')}</td>
            <td data-label="Días Transcurridos">${diasPasados} días</td>
            <td data-label="Total a Pagar">
                <div style="font-weight: 600; font-size: 1.05rem;">$${totalPagar.toLocaleString('es-CO')}</div>
                ${mora > 0 ? `<span class="badge-mora">+ $${mora.toLocaleString('es-CO')} de mora</span>` : ''}
            </td>
            <td data-label="Acciones">
                <div class="btn-group">
                    <button class="btn btn-add" onclick="sumarDeuda(${deudor.id})" title="Sumar Deuda">+ Sumar</button>
                    <button class="btn btn-pay" onclick="pagarDeuda(${deudor.id})" title="Marcar como Pagado">✔ Pagó</button>
                </div>
            </td>
        `;
        cuerpoTabla.appendChild(fila);
    });
}

function sumarDeuda(id) {
    const cantidadStr = prompt("¿Cuánto dinero deseas sumarle a la deuda actual de este estudiante?");

    if (cantidadStr !== null && cantidadStr.trim() !== "") {
        const cantidad = parseFloat(cantidadStr);
        if (!isNaN(cantidad) && cantidad > 0) {
            deudores = deudores.map(deudor => {
                if (deudor.id === id) {
                    deudor.deudaBase += cantidad;
                }
                return deudor;
            });
            guardarYActualizar();
        } else {
            alert("Por favor ingresa un monto válido.");
        }
    }
}

function pagarDeuda(id) {
    const confirmar = confirm("¿Estás seguro de que este estudiante ya pagó toda su deuda?");
    if (confirmar) {
        deudores = deudores.filter(deudor => deudor.id !== id);
        guardarYActualizar();
    }
}

function guardarYActualizar() {
    localStorage.setItem('deudores', JSON.stringify(deudores));
    renderizarTabla();
}

renderizarTabla();