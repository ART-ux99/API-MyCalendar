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
var codigoPais = "ES";
var nombrePais = "Spain";

function convertirFecha(texto) {
    var partes = texto.split("-");
    return new Date(partes[0], partes[1] - 1, partes[2]);
}

function fechaBonita(texto) {
    var fecha = convertirFecha(texto);
    return DIAS_SEMANA[fecha.getDay()] + " " + fecha.getDate() + " " + MESES[fecha.getMonth()];
}

function mesDe(texto) {
    return convertirFecha(texto).getMonth();
}

function diasQueFaltan(texto) {
    var hoy = new Date();
    hoy.setHours(0, 0, 0, 0); 
    var unDia = 1000 * 60 * 60 * 24;
    return Math.round((convertirFecha(texto) - hoy) / unDia);
}

function textoDiasQueFaltan(texto) {
    var dias = diasQueFaltan(texto);
    if (dias === 0) {
        return "Today!";
    }
    if (dias === 1) {
        return "Tomorrow";
    }
    return dias + " days";
}

function semanaDelAnio(texto) {
    var fecha = convertirFecha(texto);
    var unoDeEnero = new Date(fecha.getFullYear(), 0, 1);
    var dias = Math.round((fecha - unoDeEnero) / (1000 * 60 * 60 * 24));
    return Math.floor(dias / 7) + 1;
}

// Sacamos las banderas de un CDN
function bandera(codigo, ancho) {
    return "https://flagcdn.com/w" + ancho + "/" + codigo.toLowerCase() + ".png";
}

/* PANTALLA DE CARGA Y ERRORES */
var PUNTOS_CARGA = '<div class="dots dots-small"><span></span><span></span><span></span></div>';

function mostrarCarga() {
    $("#loader").fadeIn(150);
}

function ocultarCarga() {
    setTimeout(function(){
            $("#loader").fadeOut(300);
    }, 1500);
}

// Mensaje de error con un botón para volver a cargar la página
function mostrarError(contenedor, mensaje) {
    $(contenedor).html(
        '<div class="error-box">' +
            '<h3>Oops!</h3>' +
            '<p>' + mensaje + '</p>' +
            '<button type="button" class="btn btn-light btn-big boton-reintentar">Try again</button>' +
        '</div>'
    );
}

$(document).on("click", ".boton-reintentar", function() {
    location.reload();
});

/* MENÚ CON JQUERY */
$(".menu-btn").on("click", function() {
    $(".menu").slideToggle();
    $(this).toggleClass("abierto");
});

/* VENTANA MODAL */
function abrirModal(modal) {
    $(modal).css("display", "flex").hide().fadeIn(200);
    $("body").addClass("no-scroll");
}

function cerrarModal(modal) {
    $(modal).fadeOut(200);
    $("body").removeClass("no-scroll");
}

$(".modal-close").on("click", function() {
    cerrarModal($(this).closest(".modal"));
});

// Para que se cierre al dar click en el fondo
$(".modal").on("click", function(event) {
    if (event.target === this) {
        cerrarModal(this);
    }
});

/* BUSCADOR */
var listaPaises = [];

$(".search-btn, #change-country").on("click", function() {
    abrirModal("#search-modal");
    $("#country-search").val("");

    if (listaPaises.length === 0) {
        cargarPaises();
    } else {
        buscarPaises();
    }
});

function cargarPaises() {
    $("#country-list").html(PUNTOS_CARGA);

    fetch(API + "/AvailableCountries")
    .then(function(response) {
        return response.json();
    })
    .then(function(data) {
        console.log(data);
        listaPaises = data;
        buscarPaises();
    })
    .catch(function() {
        $("#country-list").empty();
        $("#search-message").text("We couldn't load the list of countries. Close the search and try again.");
    });
}

$("#country-search").on("input", buscarPaises);

function buscarPaises() {
    var texto = $("#country-search").val().toLowerCase();
    var encontrados = 0;

    $("#country-list").empty();

    for (var i = 0; i < listaPaises.length; i++) {
        var pais = listaPaises[i];

        if (pais.name.toLowerCase().includes(texto)) {
            encontrados = encontrados + 1;
            $("#country-list").append(
                '<li><button type="button" data-codigo="' + pais.countryCode + '" data-nombre="' + pais.name + '">' +
                    '<img src="' + bandera(pais.countryCode, 40) + '" alt="">' +
                    pais.name +
                '</button></li>'
            );
        }
    }

    if (encontrados === 0) {
        $("#search-message").text("No country matches your search. Try another name.");
    } else {
        $("#search-message").text("");
    }
}

$("#country-list").on("click", "button", function() {
    codigoPais = $(this).data("codigo");
    nombrePais = $(this).data("nombre");

    cerrarModal("#search-modal");
    cargarPagina();
});
