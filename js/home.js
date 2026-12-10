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
