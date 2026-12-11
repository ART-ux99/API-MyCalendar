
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
/* MODAL CALENDARIO */
$("#months").on("click", ".month", function() {
    mesAbierto = $(this).data("mes");
    pintarCalendario();
    abrirModal("#month-modal");
});

function fechaTexto(year, mes, dia) {
    var textoMes = mes + 1;
    if (textoMes < 10) {
        textoMes = "0" + textoMes;
    }
    var textoDia = dia;
    if (dia < 10) {
        textoDia = "0" + dia;
    }
    return year + "-" + textoMes + "-" + textoDia;
}

function pintarCalendario() {
    var lista = festivosFiltrados();
    var delMes = festivosDelMes(lista, mesAbierto);

    // Guarda las fechas de los festivos y puentes
    var fechasFestivos = [];
    for (var i = 0; i < lista.length; i++) {
        fechasFestivos.push(lista[i].date);
    }

    // Reune los días que son puente para poder pintarlos de azul clarito
    var fechasPuentes = [];
    for (var j = 0; j < puentes.length; j++) {
        var diasPuente = puentes[j].bridgeDays || [];
        for (var k = 0; k < diasPuente.length; k++) {
            fechasPuentes.push(diasPuente[k]);
        }
    }

    var hoy = new Date();
    var fechaHoy = fechaTexto(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());

    $("#month-title").text(MESES[mesAbierto] + " " + year);
    $("#cal-grid").empty();

    // Días de la semana
    var letras = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
    for (var l = 0; l < letras.length; l++) {
        $("#cal-grid").append('<div class="cal-dow">' + letras[l] + '</div>');
    }

    // Casillas vacías si 1 empieza en otro día que no es lunes (0 = domingo)
    var primerDia = new Date(year, mesAbierto, 1).getDay(); 
    var huecos = primerDia - 1;
    if (huecos < 0) {
        huecos = 6; 
    }
    for (var h = 0; h < huecos; h++) {
        $("#cal-grid").append('<div class="cal-day other-month"></div>');
    }

    // Días del mes
    var diasDelMes = new Date(year, mesAbierto + 1, 0).getDate();

    for (var dia = 1; dia <= diasDelMes; dia++) {
        var fecha = fechaTexto(year, mesAbierto, dia);
        var clase = "cal-day";

        if (fecha === fechaHoy) {
            clase = "cal-day today";
        } else if (fechasFestivos.includes(fecha)) {
            clase = "cal-day holiday";
        } else if (fechasPuentes.includes(fecha)) {
            clase = "cal-day bridge";
        }

        $("#cal-grid").append('<div class="' + clase + '">' + dia + '</div>');
    }
}

$(".cal-prev").on("click", function() {
    if (mesAbierto > 0) {
        mesAbierto = mesAbierto - 1;
        pintarCalendario();
    }
});

$(".cal-next").on("click", function() {
    if (mesAbierto < 11) {
        mesAbierto = mesAbierto + 1;
        pintarCalendario();
    }
});