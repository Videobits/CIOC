document.addEventListener('DOMContentLoaded', () => {
  const loginScreen = document.getElementById('login-screen');
  const mainContent = document.getElementById('main-content');
  const loginForm = document.getElementById('login-form');
  const btnCerrarSesion = document.getElementById('btn-cerrar-sesion');

  let usuarioActual = null;

  function getClaveCvs() {
    return usuarioActual ? `cvsCIOC_${btoa(usuarioActual)}` : null;
  }

  // Verificar sesión al cargar
  const sesionGuardada = localStorage.getItem('userLoggedIn');
  if (sesionGuardada) {
    usuarioActual = sesionGuardada;
    loginScreen.style.display = 'none';
    mainContent.style.display = 'block';
    cargarListaCVs();
  }

  // Login
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    if (!username || !password) {
      alert('Por favor, ingresa usuario y contraseña.');
      return;
    }

    usuarioActual = username;
    localStorage.setItem('userLoggedIn', username);
    loginScreen.style.display = 'none';
    mainContent.style.display = 'block';
    cargarListaCVs();
    alert(`¡Bienvenido, ${username}!`);
  });

  // Cerrar sesión
  btnCerrarSesion.addEventListener('click', () => {
    usuarioActual = null;
    localStorage.removeItem('userLoggedIn');
    loginScreen.style.display = 'flex';
    mainContent.style.display = 'none';
    document.getElementById('form-cv').reset();
    document.getElementById('vista-previa-foto').innerHTML = '';
    document.getElementById('lista-cvs').innerHTML = '';
  });

  // === FUNCIONES DE CV ===
  function guardarCvUsuario(cvData) {
    const clave = getClaveCvs();
    if (!clave) return;
    const cvsGuardados = JSON.parse(localStorage.getItem(clave) || '[]');
    cvData.id = Date.now().toString();
    cvData.fecha = new Date().toLocaleString();
    cvsGuardados.push(cvData);
    localStorage.setItem(clave, JSON.stringify(cvsGuardados));
  }

  function eliminarCvUsuario(id) {
    const clave = getClaveCvs();
    if (!clave) return;
    let cvsGuardados = JSON.parse(localStorage.getItem(clave) || '[]');
    cvsGuardados = cvsGuardados.filter(cv => cv.id !== id);
    localStorage.setItem(clave, JSON.stringify(cvsGuardados));
    cargarListaCVs();
  }

  function cargarListaCVs() {
    const clave = getClaveCvs();
    const listaCVs = document.getElementById('lista-cvs');
    if (!clave) {
      listaCVs.innerHTML = '<p>Inicia sesión para ver tus CVs.</p>';
      return;
    }

    const cvs = JSON.parse(localStorage.getItem(clave) || '[]');
    listaCVs.innerHTML = '';
    if (cvs.length === 0) {
      listaCVs.innerHTML = '<p>No tienes CVs guardados.</p>';
      return;
    }

    cvs.forEach(cv => {
      const item = document.createElement('div');
      item.className = 'cv-guardado-item';
      const resumen = cv.resumen || 'Sin resumen';
      item.innerHTML = `
        <div class="cv-guardado-nombre">${cv.nombre}</div>
        <div class="cv-guardado-preview">${resumen.substring(0, 60)}${resumen.length > 60 ? '...' : ''}</div>
        <button class="btn-cargar-cv" data-id="${cv.id}">Cargar</button>
        <button class="btn-eliminar-cv" data-id="${cv.id}">Eliminar</button>
      `;
      listaCVs.appendChild(item);
    });

    // Cargar CV
    document.querySelectorAll('.btn-cargar-cv').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.dataset.id;
        const clave = getClaveCvs();
        const cvs = JSON.parse(localStorage.getItem(clave) || '[]');
        const cv = cvs.find(c => c.id === id);
        if (cv) cargarCVEnFormulario(cv);
      });
    });

    // Eliminar CV
    document.querySelectorAll('.btn-eliminar-cv').forEach(btn => {
      btn.addEventListener('click', (e) => {
        if (!confirm('¿Seguro que deseas eliminar este CV?')) return;
        const id = e.target.dataset.id;
        eliminarCvUsuario(id);
        alert('CV eliminado.');
      });
    });
  }

  function cargarCVEnFormulario(cv) {
    document.getElementById('nombre').value = cv.nombre || '';
    document.getElementById('email').value = cv.email || '';
    document.getElementById('telefono').value = cv.telefono || '';
    document.getElementById('resumen').value = cv.resumen || '';
    // foto, color, etc. pueden restaurarse aquí
  }

  // === EDITOR DE CV ===
  const form = document.getElementById('form-cv');
  const cvContenido = document.getElementById('cv-contenido');
  const cvPreview = document.getElementById('cv-preview');
  const btnVolverEditor = document.getElementById('btn-volver-editor');
  const btnAgregarExp = document.getElementById('btn-agregar-exp');
  const btnAgregarEdu = document.getElementById('btn-agregar-edu');
  const btnAgregarTrabajo = document.getElementById('btn-agregar-trabajo');
  const btnGuardarCV = document.getElementById('btn-guardar-cv');
  const btnToggleGuardados = document.getElementById('btn-toggle-guardados');

  const experienciasDiv = document.getElementById('experiencias');
  const educacionDiv = document.getElementById('educacion');
  const trabajosDiv = document.getElementById('trabajos');
  const fotoInput = document.getElementById('foto-perfil');
  const vistaPrevia = document.getElementById('vista-previa-foto');

  let fotoDataURL = null;
  let colorFondoCV = '#ffffff';

  // Selector de color
  const colorOptions = document.querySelectorAll('.color-option');
  const colorPersonalizado = document.getElementById('color-personalizado');

  colorOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      colorOptions.forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
      colorFondoCV = opt.dataset.color;
      colorPersonalizado.value = colorFondoCV;
      actualizarVistaPrevia();
    });
  });

  colorPersonalizado.addEventListener('input', () => {
    colorFondoCV = colorPersonalizado.value;
    colorOptions.forEach(o => o.classList.remove('active'));
    actualizarVistaPrevia();
  });

  colorOptions[0].click();

  fotoInput.addEventListener('change', (e) => {
    vistaPrevia.innerHTML = '';
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        fotoDataURL = event.target.result;
        const img = document.createElement('img');
        img.src = event.target.result;
        vistaPrevia.appendChild(img);
        actualizarVistaPrevia();
      };
      reader.readAsDataURL(e.target.files[0]);
    } else {
      fotoDataURL = null;
      actualizarVistaPrevia();
    }
  });

  // Plantillas
  function crearExperiencia() {
    const div = document.createElement('div');
    div.className = 'experiencia-item';
    div.innerHTML = `
      <input type="text" class="exp-puesto" placeholder="Puesto" />
      <input type="text" class="exp-empresa" placeholder="Empresa" />
      <input type="text" class="exp-fecha" placeholder="Ej: 2020 - 2023" />
      <textarea class="exp-descripcion" placeholder="Descripción breve"></textarea>
    `;
    return div;
  }

  function crearEducacion() {
    const div = document.createElement('div');
    div.className = 'educacion-item';
    div.innerHTML = `
      <input type="text" class="edu-titulo" placeholder="Título o carrera" />
      <input type="text" class="edu-institucion" placeholder="Institución" />
      <input type="text" class="edu-fecha" placeholder="Ej: 2016 - 2020" />
    `;
    return div;
  }

  function crearTrabajo() {
    const div = document.createElement('div');
    div.className = 'trabajo-item';
    div.innerHTML = `
      <input type="text" class="trabajo-titulo" placeholder="Título del trabajo" />
      <input type="url" class="trabajo-enlace" placeholder="Enlace (opcional)" />
      <input type="file" class="trabajo-archivo" accept=".pdf,.jpg,.png,.jpeg,.doc,.docx" />
    `;
    return div;
  }

  btnAgregarExp.addEventListener('click', () => experienciasDiv.appendChild(crearExperiencia()));
  btnAgregarEdu.addEventListener('click', () => educacionDiv.appendChild(crearEducacion()));
  btnAgregarTrabajo.addEventListener('click', () => trabajosDiv.appendChild(crearTrabajo()));

  function actualizarVistaPrevia() {
    const nombre = document.getElementById('nombre').value.trim() || 'Tu nombre';
    const email = document.getElementById('email').value.trim() || 'correo@ejemplo.com';
    const telefono = document.getElementById('telefono').value.trim();
    const resumen = document.getElementById('resumen').value.trim();

    const trabajoItems = document.querySelectorAll('.trabajo-item');
    const trabajos = Array.from(trabajoItems).map(item => ({
      titulo: item.querySelector('.trabajo-titulo').value.trim(),
      enlace: item.querySelector('.trabajo-enlace').value.trim(),
      archivo: item.querySelector('.trabajo-archivo').files[0]?.name || null
    })).filter(t => t.titulo);

    const expInputs = document.querySelectorAll('.experiencia-item');
    const experiencias = Array.from(expInputs).map(item => ({
      puesto: item.querySelector('.exp-puesto').value.trim(),
      empresa: item.querySelector('.exp-empresa').value.trim(),
      fecha: item.querySelector('.exp-fecha').value.trim(),
      descripcion: item.querySelector('.exp-descripcion').value.trim()
    })).filter(exp => exp.puesto);

    const eduInputs = document.querySelectorAll('.educacion-item');
    const educacion = Array.from(eduInputs).map(item => ({
      titulo: item.querySelector('.edu-titulo').value.trim(),
      institucion: item.querySelector('.edu-institucion').value.trim(),
      fecha: item.querySelector('.edu-fecha').value.trim()
    })).filter(edu => edu.titulo);

    const habilidadesRaw = document.getElementById('habilidades').value.trim();
    const habilidades = habilidadesRaw ? habilidadesRaw.split(',').map(h => h.trim()).filter(h => h) : [];

    function getColorTexto(hex) {
      let r, g, b;
      if (hex.length === 4) {
        r = parseInt(hex[1] + hex[1], 16);
        g = parseInt(hex[2] + hex[2], 16);
        b = parseInt(hex[3] + hex[3], 16);
      } else {
        r = parseInt(hex.slice(1, 3), 16);
        g = parseInt(hex.slice(3, 5), 16);
        b = parseInt(hex.slice(5, 7), 16);
      }
      const luminosidad = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      return luminosidad > 0.5 ? '#000000' : '#ffffff';
    }

    const colorTexto = getColorTexto(colorFondoCV);
    const esOscuro = colorTexto === '#ffffff';

    let cvHTML = '<div class="cv-container">';

    cvHTML += '<div class="cv-left">';
    if (fotoDataURL) cvHTML += `<img src="${fotoDataURL}" alt="Foto" class="cv-foto">`;
    cvHTML += `<h2 class="cv-nombre">${nombre}</h2>`;
    cvHTML += `<div class="cv-titulo">Diseñador/a de Interiores</div>`;

    cvHTML += `<div class="cv-contacto"><h3>Contacto</h3>`;
    if (telefono) cvHTML += `<div class="cv-contacto-item"><i>📞</i> ${telefono}</div>`;
    cvHTML += `<div class="cv-contacto-item"><i>📧</i> ${email}</div>`;
    cvHTML += `<div class="cv-contacto-item"><i>🌐</i> www.sitioweb.com</div>`;
    cvHTML += `<div class="cv-contacto-item"><i>✉️</i> hola@sitio.com</div>`;
    cvHTML += `</div>`;

    cvHTML += `<div class="cv-seccion"><h3 class="idiomas">Idiomas</h3><ul class="cv-idioma-lista">`;
    if (habilidades.includes('Español')) cvHTML += `<li>Español - Nativo</li>`;
    if (habilidades.includes('Inglés')) cvHTML += `<li>Inglés - B2</li>`;
    if (habilidades.includes('Francés')) cvHTML += `<li>Francés - B1</li>`;
    cvHTML += `</ul></div></div>`;

    cvHTML += `<div class="cv-right">`;
    cvHTML += `<div class="cv-seccion"><h3 class="perfil">Perfil</h3><p>${resumen || 'Profesional apasionado.'}</p></div>`;

    if (experiencias.length > 0) {
      cvHTML += `<div class="cv-seccion"><h3 class="experiencia">Experiencia laboral</h3>`;
      experiencias.forEach(exp => {
        cvHTML += `<div class="cv-item"><h4>${exp.puesto} — ${exp.empresa}</h4><p><em>${exp.fecha}</em></p><p>${exp.descripcion}</p></div>`;
      });
      cvHTML += `</div>`;
    }

    if (educacion.length > 0) {
      cvHTML += `<div class="cv-seccion"><h3 class="academico">Historial académico</h3>`;
      educacion.forEach(edu => {
        cvHTML += `<div class="cv-item"><h4>${edu.titulo}</h4><p>${edu.institucion} — <em>${edu.fecha}</em></p></div>`;
      });
      cvHTML += `</div>`;
    }

    if (trabajos.length > 0) {
      cvHTML += `<div class="cv-seccion"><h3 class="referencia">Referencia personal</h3>`;
      cvHTML += `<div class="cv-item"><h4>Francisco Andrade</h4><p>Fotógrafo profesional</p><p>(55) 1234-5678</p></div></div>`;
    }

    cvHTML += `</div></div>`;

    cvContenido.innerHTML = cvHTML;
    cvPreview.style.backgroundColor = colorFondoCV;
    cvPreview.style.color = colorTexto;
    cvPreview.className = esOscuro ? 'oscuro' : '';

    const enlaces = cvContenido.querySelectorAll('a');
    enlaces.forEach(a => a.style.color = esOscuro ? '#64b5f6' : '#1976d2');
    const titulos = cvContenido.querySelectorAll('h2, h3, h4');
    titulos.forEach(h => h.style.color = esOscuro ? '#e0e0e0' : '#212121');
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    actualizarVistaPrevia();
    document.getElementById('formulario').style.display = 'none';
    document.getElementById('panel-guardados').style.display = 'none';
    cvPreview.style.display = 'block';
    window.scrollTo(0, 0);
  });

  btnVolverEditor.addEventListener('click', () => {
    cvPreview.style.display = 'none';
    document.getElementById('formulario').style.display = 'block';
    document.getElementById('panel-guardados').style.display = 'block';
    window.scrollTo(0, 0);
  });

  btnGuardarCV.addEventListener('click', () => {
    const nombre = document.getElementById('nombre').value.trim();
    if (!nombre) {
      alert('Por favor, ingresa tu nombre antes de guardar.');
      return;
    }

    const cvData = {
      nombre,
      email: document.getElementById('email').value.trim(),
      telefono: document.getElementById('telefono').value.trim(),
      resumen: document.getElementById('resumen').value.trim(),
      foto: fotoDataURL,
      colorFondo: colorFondoCV,
      trabajos: Array.from(document.querySelectorAll('.trabajo-item')).map(item => ({
        titulo: item.querySelector('.trabajo-titulo').value.trim(),
        enlace: item.querySelector('.trabajo-enlace').value.trim(),
        archivo: item.querySelector('.trabajo-archivo').files[0]?.name || null
      })).filter(t => t.titulo),
      experiencias: Array.from(document.querySelectorAll('.experiencia-item')).map(item => ({
        puesto: item.querySelector('.exp-puesto').value.trim(),
        empresa: item.querySelector('.exp-empresa').value.trim(),
        fecha: item.querySelector('.exp-fecha').value.trim(),
        descripcion: item.querySelector('.exp-descripcion').value.trim()
      })).filter(exp => exp.puesto),
      educacion: Array.from(document.querySelectorAll('.educacion-item')).map(item => ({
        titulo: item.querySelector('.edu-titulo').value.trim(),
        institucion: item.querySelector('.edu-institucion').value.trim(),
        fecha: item.querySelector('.edu-fecha').value.trim()
      })).filter(edu => edu.titulo),
      habilidades: document.getElementById('habilidades').value.trim()
    };

    guardarCvUsuario(cvData);
    cargarListaCVs();
    alert('¡CV guardado en tu cuenta!');
  });

  btnToggleGuardados.addEventListener('click', () => {
    const panel = document.getElementById('panel-guardados');
    if (panel.style.display === 'none') {
      panel.style.display = 'block';
      btnToggleGuardados.textContent = 'Ocultar CVs guardados';
    } else {
      panel.style.display = 'none';
      btnToggleGuardados.textContent = 'Mostrar CVs guardados';
    }
  });

  // Menú de recursos
  const btnToggleRecursos = document.getElementById('btn-toggle-recursos');
  const menuRecursos = document.getElementById('menu-recursos');

  btnToggleRecursos.addEventListener('click', () => {
    if (menuRecursos.style.right === '-320px' || menuRecursos.style.right === '') {
      menuRecursos.style.right = '0';
      btnToggleRecursos.textContent = '×';
    } else {
      menuRecursos.style.right = '-320px';
      btnToggleRecursos.textContent = '☰';
    }
  });

  // Cerrar menú al hacer clic fuera
  document.addEventListener('click', (e) => {
    if (menuRecursos.classList.contains('abierto') &&
        !menuRecursos.contains(e.target) &&
        e.target !== btnToggleRecursos) {
      menuRecursos.style.right = '-320px';
      btnToggleRecursos.textContent = '☰';
    }
  });
});