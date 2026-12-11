var API = "https://date.nager.at/api/v3";
var MESES = ["January", "February", "March", "April", "May", "July", "August", "September", "October", "November", "December"];
var MESES_CORTOS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEPT", "OCT", "NOV", "DEC"];
var DIAS_SEMANA = ["Sunday", "Monday", "Tueday", "Wednesday", "Thursday", "Friday", "Saturday"];

//LIBRERIAS
feather.replace()
AOS.init({ duration: 700, once: true});

//HEADER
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
    return dias + "days";
}

function semanaDelAnio(texto) {
    var fecha = convertirFecha(texto);
    var unoDeEnero = new Date (fecha.getFullYear(), 0, 1);
    var dias = Math.round((fecha - unoDeEnero) / (1000 * 60 * 60 * 24));
    return Math.floor(dias / 7) + 1;
}

function bandera (codigo, ancho) {
    return "https://flagcdn.com/w" + ancho + "/" + codigo.
    toLowerCase() + ".png";
}

//PANTALLA DE CARGA Y ERRORES
var PUNTOS_CARGA = '<div class="dots dots-small"><span></span><span></span><span></span></div>';

function mostrarCarga() {
    $("#loader").fadeIn(150);
}

function ocultarCarga() {
    $("#loader").fadeOut(300);
}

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

$(".menu-btn").on("click", function() {
    $(".menu").slideToggle();
    $(this).toggleClass("abierto");
});

//VENTANA MODAL
function abrirModal(modal) {
    $(modal).fadeIn(200);
    $("body").addClass("no-scroll");
}

function cerrarModal(modal) {
    $(modal).fadeOut(200);
    $("body").removeClass("no-scroll");
}

$(".modal-close").on("click", function() {
    cerrarModal($(this).closest(".modal"));
})

$(".modal").on("click", function(event) {
    if (event.target === this) {
        cerrarModal(this);
    }
});

//BUSCADOR
var listaPaises = [];

$(".search-btn", "#change-country").on("click", function() {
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

    .catch(function(){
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

        if(pais.name.toLowerCase().includes(texto)) {
            encontrados = encontrados + 1;
            $("#country-list").append(
                '<li><button type="button" data-codigo="' + pais.countryCode + '" data-nombre="' + pais.name + '">' +
                    '<img src="' + bandera(pais.countryCode, 40) + '" alt="">' +
                    pais.name +
                '</button></li>'
            );
        }
    }

    if(encontrados === 0) {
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
})

//FESTIVE-INFORMATION
var festivosMundo = [];
var festivosPais = [];
var nombrePaises = [];

function tarjeta(festivo, origen, numero) {
    var dias = "Number of days until it: " + textoDiasQueFaltan(festivo.date);
    if(diasQueFaltan(festivo.date) === 0) {
        dias =  '<span class="tag-today">Today!</span>';
    }

    var pais = "";
    if (origen === "mundo") {
        pais = '<p class="country-label">' + nombresPaises [festivo.countryCode] + '</p>';
    }

    return '<article class="holiday-card">' +  
        '<img class="flag" src="' + bandera(festivo.countryCode, 160) + '" alt="Flag of ' + festivo.countryCode + '">' + 
        '<div>' + 
            '<h3>' + festivo.name + '<span class="date">(' + fechaBonita(festivo.date) + ')</span></h3>' + 
            pais +
            '<ul class="info">' + 
                '<li>' + dias + '</li>' + 
                '<li>Week of the year: ' + semanaDelAnio(festivo.date) +    '</li>' + 
            '</ul>' +
        '</div>' + 
        '<button type="button" class="btn see-more" data-origen="' + origen +  '" data-numero="' + numero + '">See more</button>' +
    '</article>';
}

function cargarMundo() {
    $("#world-cards").html('<div class="swiper-slide">' + PUNTOS_CARGA + '</div>');

    fetch(API + "/AvailableCountries")
    .then(function(response) {
        return response.json();
    })

    .then(function(data) {
        for(var i = 0; i < data.length; i++) {
            nombresPaises[data[i].countryCode] = data[i].name;
        }
        return fetch(API + "/NextPublicHolidaysWorldwide");
    })
    .then(function(response) {
        return response.json();
    })
    .then(function(data) {
        console.log(data);

        festivosMundo = [];
        for (var i = 0; i < data.length; i++) {
            if (diasQueFaltan(data[i].date) >= 0) {
                festivosMundo.push(data[i]);
            }
        }

        if (festivosMundo.length === 0) {
            $("#world-cards").html('<div class="swiper-slide"><p class="empty-box">No holidays around the world in the next few days.</p></div>');
            ocultarCarga();
            return;
        }

        $("#world-cards").empty();
        for (var j = 0; j < festivosMundo.length; j++) {
            $("#world-cards").append('<div class="swiper-slide">' + tarjeta (festivosMundo[j], "mundo", j) + '</div>');
        }

        iniciarSwiper();
        ocultarCarga();
    })

    .catch(function() {
        $("#world-cards").empty();
        mostrarError("#world-swiper", "We couldn't load the holidays around the world.");
        ocultarCarga();
    });
}

//LIBRERIA SWIPER
function iniciarSwiper() {
    new Swiper("#world-swiper", {
        slidesPreview: 1,
        spaceBetween: 20,
        pagination: {
            el: ".swiper-pagination",
            clickable: true
        },
        navigation: {
            nextEl: ".swiper-button-next",
            prevEl: ".swiper-button-prev"
        },
        breakpoints: {
            768: { slidesPerView: 2 },
            1024: { slidesPerView: 3 }
        }
    });
}

function cargarPagina() {
    $("#country-name").text(nombrePais);
    $("#country-cards").html(PUNTOS_CARGA);

    fetch(API + "/NextPublicHolidays/" + codigoPais)
    .then(function(response) {
        return response.json();
    })
    .then(function (data) {
        console.log(data);

        festivosPais = [];
        for (var i = 0; i < data.length && festivosPais.length < 8; i++) {
            if (data[i].global) {
                festivosPais.push(data[i]);
            }
        }

        if (festivosPais.length === 0) {
            $("#country-cards").html('<p class="empty-box">' + nombrePais + ' has no national holidays in the next 12 months.</p>')
            return;
        }

        $("#country-cards").empty();
        for (var j = 0; j < festivosPais.length; j++) {
            $("#country-cards").append(tarjeta(festivosPais[j], "pais", j));
        }
    })
    .catch (function() {
        mostrarError("#country-cards", "We couldn't load the holidays for " + nombrePais + ".");
    });
}

mostrarCarga();
cargarMundo();
cargarPagina();

//VENTANA MODAL MÁS INFO
$("main").on("click", ".see-more", function() {
    var origen = $(this).data("origen");
    var numero = $(this).data("numero");

    var festivo;
    if (origen === "mundo") {
        festivo = festivosMundo[numero];
    } else {
        festivo = festivosPais[numero];
    }

    pintarDetalle(festivo);
    abrirModal("#detail-modal");
});

function pintarDetalle(festivo) {
    var donde = "The whole country"
    if (festivo.global === false) {
        donde = "Only in some regions"
        if(festivo.counties !== null) {
            donde = donde + "(" + festivo.counties.join(",") + ")"
        }
    }

    var desde = "No record of when it started";
    if (festivo.launchYear !== null) {
        desde = "Since" + festivo.launchYear;
    }

    $("#detail-content").html(
        '<img class="detail-flag" src="' + bandera(festivo.countryCode, 320) + '" alt="Flag of ' + festivo.countryCode +  '">' +
        '<div>' +
            '<h2 id="detail-title">' + festivo.name + '</h2>' +
            '<p class="detail-local">' + festivo.localName + '</p>' +
         '<dl class="facts">' + 
             '<dt>Date</dt><dd>' + textoDiasQueFaltan(festivo.date) + '</dd>' + '<dt>Week of the year</dt><dd>' + semanaDelAnio(festivo.date) + '</dd>' + '<dt>Where</dt><dd>' + donde + '</dd>' + '<dt>Type</dt><dd>' + festivo.types.join(",") + '</dd>' +
             '<dt>History</dt><dd>' + desde + '</dd>' + 
            '</dl>' +
        '</div>'
    );
}