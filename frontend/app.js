const API_URL = 'http://localhost:3000/api';
const form = document.getElementById('paisForm');
const tabla = document.getElementById('tablaPaises');
const alertBox = document.getElementById('alertBox');
const validationMsg = document.getElementById('validationMsg');
const btnCancelar = document.getElementById('btnCancelar');

// Cargar países al iniciar
document.addEventListener('DOMContentLoaded', cargarPaises);

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    ocultarAlertas();

    const id = document.getElementById('paisId').value;
    const data = {
        nombre: document.getElementById('nombre').value,
        capital: document.getElementById('capital').value,
        idioma: document.getElementById('idioma').value,
        moneda: document.getElementById('moneda').value
    };

    try {
        const url = id ? `${API_URL}/pais/${id}` : `${API_URL}/pais`;
        const method = id ? 'PUT' : 'POST';
        
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (res.status === 503) throw new Error('Servicio no disponible. Intenta más tarde.');
        
        const result = await res.json();
        
        if (!res.ok) {
            // Requisito 18: Mostrar detalle de error de Joi
            validationMsg.textContent = result.error || 'Error desconocido';
            validationMsg.classList.remove('hidden');
            return;
        }

        form.reset();
        document.getElementById('paisId').value = '';
        btnCancelar.classList.add('hidden');
        cargarPaises();
    } catch (error) {
        mostrarAlerta(error.message, 'error');
    }
});

btnCancelar.addEventListener('click', () => {
    form.reset();
    document.getElementById('paisId').value = '';
    btnCancelar.classList.add('hidden');
    ocultarAlertas();
});

async function cargarPaises() {
    try {
        const res = await fetch(`${API_URL}/pais`);
        if (res.status === 503) throw new Error('Backend o Base de Datos caídos (503).');
        if (!res.ok) throw new Error('Error al cargar los datos.');
        
        const paises = await res.json();
        renderizarTabla(paises);
        ocultarAlertas();
    } catch (error) {
        mostrarAlerta(error.message, 'error');
        tabla.innerHTML = '<tr><td colspan="6">No se pudieron cargar los países.</td></tr>';
    }
}

function renderizarTabla(paises) {
    tabla.innerHTML = '';
    paises.forEach(p => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${p.id}</td>
            <td>${p.nombre}</td>
            <td>${p.capital}</td>
            <td>${p.idioma}</td>
            <td>${p.moneda}</td>
            <td>
                <button class="btn-edit" onclick="editarPais(${p.id}, '${p.nombre}', '${p.capital}', '${p.idioma}', '${p.moneda}')">Editar</button>
                <button class="btn-delete" onclick="eliminarPais(${p.id})">Eliminar</button>
            </td>
        `;
        tabla.appendChild(tr);
    });
}

window.editarPais = (id, nombre, capital, idioma, moneda) => {
    document.getElementById('paisId').value = id;
    document.getElementById('nombre').value = nombre;
    document.getElementById('capital').value = capital;
    document.getElementById('idioma').value = idioma;
    document.getElementById('moneda').value = moneda;
    btnCancelar.classList.remove('hidden');
    window.scrollTo(0, 0);
};

window.eliminarPais = async (id) => {
    if (!confirm('¿Estás seguro de eliminar este país?')) return;
    
    try {
        const res = await fetch(`${API_URL}/pais/${id}`, { method: 'DELETE' });
        if (res.status === 503) throw new Error('Servicio no disponible.');
        cargarPaises();
    } catch (error) {
        mostrarAlerta(error.message, 'error');
    }
};

function mostrarAlerta(msg, tipo) {
    alertBox.textContent = msg;
    alertBox.className = `alert ${tipo}`;
}

function ocultarAlertas() {
    alertBox.classList.add('hidden');
    validationMsg.classList.add('hidden');
}