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
        pintarFunFacts();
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
    $("#facts-year").text(year);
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

    $(".pill").attr("aria-pressed", "false");
    if (estacion !== "") {
        $(this).attr("aria-pressed", "true");
    }

    filtrarEstacion();
});

// Los meses que no son de la estación elegida son desactivados
function filtrarEstacion() {
    $(".month").each(function() {
        var mes = $(this).data("mes");

        if (estacion === "" || ESTACIONES[estacion].includes(mes)) {
            $(this).removeClass("is-dimmed");
        } else {
            $(this).addClass("is-dimmed");
        }
    });
}

$("#region-filter").on("change", function() {
    region = $(this).val();
    pintarMeses();
});