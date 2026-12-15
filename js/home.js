var year = new Date().getFullYear(); 
var festivos = [];   
var puentes = [];
var estacion = "";   
var region = "all";  
var mesAbierto = 0; 

/* PEDIMOS DATOS A LA API */
function cargarPagina() {
    mostrarCarga();

    fetch(API + "/PublicHolidays/" + year + "/" + codigoPais)
    .then(function(response) {
        return response.json();
    })

    .then(function(data) {
        console.log(data); 
        festivos = data;
        // Pedimos los findes largos
        return fetch(API + "/LongWeekend/" + year + "/" + codigoPais);
    })

    .then(function(response) {
        return response.json();
    })

    .then(function(data) {
        console.log(data); 
        puentes = data;

        pintarCabecera();
        pintarMeses();
        ocultarCarga();
    })
    
    .catch(function() {
        mostrarError("#months", "We couldn't load the holidays for " + nombrePais + ". Check your connection and try again.");
        ocultarCarga();
    });
}

cargarPagina();

/* HEADER PAÍS ELEGIDO */
function pintarCabecera() {
    $("#country-name").text(nombrePais);
    $("#country-flag").attr("src", bandera(codigoPais, 80));
    $("#year-label").text(year);
}

function festivosFiltrados() {
    var lista = [];

    for (var i = 0; i < festivos.length; i++) {
        var festivo = festivos[i];

        if (region === "national" && festivo.global === false) {
            continue; 
        }
        if (region === "regional" && festivo.global === true) {
            continue;
        }
        lista.push(festivo);
    }
    return lista;
}

// Esto busca dentro de una lista de festivos, los que caen en un mes concreto
function festivosDelMes(lista, mes) {
    var resultado = [];
    for (var i = 0; i < lista.length; i++) {
        if (mesDe(lista[i].date) === mes) {
            resultado.push(lista[i]);
        }
    }
    return resultado;
}

/* CALENDARIO 12 MESES */
function pintarMeses() {
    var lista = festivosFiltrados();
    $("#months").empty();

    for (var mes = 0; mes < 12; mes++) {
        var cuantos = festivosDelMes(lista, mes).length;

        // Si el mes no tiene festivos, el número sale en gris
        var claseNumero = "month-count";
        if (cuantos === 0) {
            claseNumero = "month-count zero";
        }

        $("#months").append(
            '<button type="button" class="month" data-mes="' + mes + '">' +
                '<span class="' + claseNumero + '">' + cuantos + '</span>' +
                '<span class="month-name">' + MESES_CORTOS[mes] + '</span>' +
            '</button>'
        );
    }

    filtrarEstacion();
}

/* FILTROS */
// Meses 0 = enero ... 11 = diciembre
var ESTACIONES = {
    winter: [11, 0, 1],
    spring: [2, 3, 4],
    summer: [5, 6, 7],
    fall: [8, 9, 10]
};

$(".pill").on("click", function() {
    var elegida = $(this).data("season");

    if (estacion === elegida) {
        estacion = "";
    } else {
        estacion = elegida;
    }

    $(".pill").removeClass("active");
    if (estacion !== "") {
        $(this).addClass("active");
    }

    filtrarEstacion();
});

// Los meses que no son de la estación elegida son desactivados
function filtrarEstacion() {
$(".month").each(function() {
        var mes = $(this).data("mes");

        $(this).removeClass("is-dimmed is-active");

        if (estacion !== "") {
            if (ESTACIONES[estacion].includes(mes)) {
                $(this).addClass("is-active");
            } else {
                $(this).addClass("is-dimmed");
            }
        }
    });
}

$("#region-filter").on("change", function() {
    region = $(this).val();
    pintarMeses();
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

// ACORDEÓN CON JQUERY
$("#fun-facts").on("click", ".acordeon__titulo", function() {
    var tarjeta = $(this).parent();
    var estabaAbierta = tarjeta.hasClass("acordeon__item2");

    var abierta = $("#fun-facts .acordeon__item2");
    abierta.find(".acordeon__contenido").slideUp();
    abierta.removeClass("acordeon__item2").addClass("acordeon__item");
    abierta.find("img").attr("src", "media/iconos/iconooscuro.svg");


    if (estabaAbierta === false) {
        tarjeta.removeClass("acordeon__item").addClass("acordeon__item2");
        tarjeta.find(".acordeon__contenido").slideDown();
        tarjeta.find("img").attr("src", "media/iconos/iconoclaro.svg");
    }
});
