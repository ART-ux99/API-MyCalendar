const botones = document.querySelectorAll('.acordeon-boton');

botones.forEach(boton => {
  boton.addEventListener('click', () => {
    const abierto = boton.getAttribute('aria-expanded') === 'true';

    // Cerrar todos los paneles
    botones.forEach(b => {
      b.setAttribute('aria-expanded', 'false');
      b.nextElementSibling.style.maxHeight = null;
    });

    // Abrir el seleccionado (si estaba cerrado)
    if (!abierto) {
      boton.setAttribute('aria-expanded', 'true');
      const panel = boton.nextElementSibling;
      panel.style.maxHeight = panel.scrollHeight + 'px';
    }
  });
});