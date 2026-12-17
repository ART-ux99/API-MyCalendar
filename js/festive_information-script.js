//FESTIVE-INFORMATION
var festivosMundo = [];
var festivosPais = [];
var nombresPaises = {};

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
        slidesPerView: 1,
        spaceBetween: 20,
        pagination: {
            el: ".swiper-pagination",
            clickable: true,
            dynamicBullets: true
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
            donde = donde + " (" + festivo.counties.join(",") + ")"
        }
    }

    var desde = "No record of when it started";
    if (festivo.launchYear !== null) {
        desde = "Since " + festivo.launchYear;
    }

    $("#detail-content").html(
        '<img class="detail-flag" src="' + bandera(festivo.countryCode, 320) + '" alt="Flag of ' + festivo.countryCode +  '">' +
        '<div>' +
            '<h2 id="detail-title">' + festivo.name + '</h2>' +
            '<p class="detail-local">' + festivo.localName + '</p>' +
         '<dl class="facts">' + 
             '<dt>Date</dt><dd>' + fechaBonita(festivo.date) + '</dd>' + '<dt>Days until it</dt><dd>' + textoDiasQueFaltan(festivo.date) + '</dd>' + '<dt>Week of the year</dt><dd>' + semanaDelAnio(festivo.date) + '</dd>' + '<dt>Where</dt><dd>' + donde + '</dd>' + '<dt>Type</dt><dd>' + festivo.types.join(", ") + '</dd>' +
             '<dt>History</dt><dd>' + desde + '</dd>' + 
            '</dl>' +
        '</div>'
    );
}