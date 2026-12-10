var API = "https://date.nager.at/api/v3";
var MESES = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];
var MESES_CORTOS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN",
    "JUL", "AUG", "SEPT", "OCT", "NOV", "DEC"];
var DIAS_SEMANA = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/* LIBRERÍAS */
feather.replace();
AOS.init({ duration: 700, once: true });

/* HEADER PAÍS ELEGIDO */
var codigoPais = localStorage.getItem("codigoPais");
var nombrePais = localStorage.getItem("nombrePais");

if (codigoPais === null) {
    codigoPais = "ES";
    nombrePais = "Spain";
}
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