let todasLasPeliculas = [];

document.addEventListener('DOMContentLoaded', function() {
    console.log('Pagina cargada, trayendo peliculas...');
    
    fetch('https://japceibal.github.io/japflix_api/movies-data.json')
        .then(function(response) {
            console.log('Respuesta recibida');
            return response.json();
        })
        .then(function(data) {
            todasLasPeliculas = data;
            console.log('Peliculas cargadas:', todasLasPeliculas.length);
        })
        .catch(function(error) {
            console.error('Error al cargar peliculas:', error);
            alert('No se pudieron cargar las peliculas');
        });

    const btnBuscar = document.getElementById('btnBuscar');
    const inputBuscar = document.getElementById('inputBuscar');
    
    if (btnBuscar) {
        btnBuscar.addEventListener('click', function() {
            console.log('Boton buscar presionado');
            buscarPeliculas();
        });
    }
    
    if (inputBuscar) {
        inputBuscar.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                buscarPeliculas();
            }
        });
    }
});

function buscarPeliculas() {
    console.log('Iniciando busqueda...');
    
    const inputBuscar = document.getElementById('inputBuscar');
    const textoBusqueda = inputBuscar.value.toLowerCase().trim();
    
    console.log('Texto de busqueda:', textoBusqueda);
    
    if (textoBusqueda === '') {
        alert('Por favor, escribi algo para buscar');
        return;
    }

    const peliculasFiltradas = todasLasPeliculas.filter(function(pelicula) {
        const titulo = pelicula.title ? pelicula.title.toLowerCase() : '';
        const tagline = pelicula.tagline ? pelicula.tagline.toLowerCase() : '';
        const overview = pelicula.overview ? pelicula.overview.toLowerCase() : '';
        const genres = pelicula.genres ? pelicula.genres.map(function(g) { return g.name.toLowerCase(); }).join(' ') : '';

        return titulo.includes(textoBusqueda) || 
               tagline.includes(textoBusqueda) || 
               overview.includes(textoBusqueda) || 
               genres.includes(textoBusqueda);
    });

    console.log('Peliculas encontradas:', peliculasFiltradas.length);
    mostrarPeliculas(peliculasFiltradas);
}

function mostrarPeliculas(peliculas) {
    console.log('Mostrando peliculas...');
    
    const lista = document.getElementById('lista');
    
    if (!lista) {
        console.error('No se encontro el elemento lista');
        return;
    }
    
    lista.innerHTML = '';

    if (peliculas.length === 0) {
        lista.innerHTML = '<li class="list-group-item bg-dark text-white border-secondary">No se encontraron peliculas</li>';
        return;
    }

    peliculas.forEach(function(pelicula) {
        const item = document.createElement('li');
        item.className = 'list-group-item bg-dark text-white border-secondary';
        item.style.cursor = 'pointer';
        
        item.innerHTML = '<div class="d-flex justify-content-between align-items-start">' +
                            '<div>' +
                                '<h5 class="mb-1">' + pelicula.title + '</h5>' +
                                '<p class="mb-1 text-muted"><em>' + (pelicula.tagline || '') + '</em></p>' +
                            '</div>' +
                            '<div class="text-end">' +
                                generarEstrellas(pelicula.vote_average) +
                            '</div>' +
                        '</div>';

        item.addEventListener('click', function() {
            mostrarDetalle(pelicula);
        });

        lista.appendChild(item);
    });
}

function generarEstrellas(voteAverage) {
    const puntuacion = Math.round(voteAverage / 2);
    let estrellas = '';

    for (let i = 1; i <= 5; i++) {
        if (i <= puntuacion) {
            estrellas += '<span class="fa fa-star checked"></span>';
        } else {
            estrellas += '<span class="fa fa-star"></span>';
        }
    }

    return estrellas;
}

function mostrarDetalle(pelicula) {
    console.log('Mostrando detalle de:', pelicula.title);
    
    document.getElementById('offcanvasTitle').textContent = pelicula.title;
    document.getElementById('offcanvasOverview').textContent = pelicula.overview || 'No hay descripcion disponible.';
    
    const genresList = document.getElementById('offcanvasGenres');
    genresList.innerHTML = '';
    
    if (pelicula.genres && pelicula.genres.length > 0) {
        pelicula.genres.forEach(function(genre) {
            const li = document.createElement('li');
            li.textContent = genre.name;
            genresList.appendChild(li);
        });
    } else {
        genresList.innerHTML = '<li>No hay generos disponibles</li>';
    }

    const year = pelicula.release_date ? pelicula.release_date.split('-')[0] : 'N/A';
    const runtime = pelicula.runtime ? pelicula.runtime + ' mins' : 'N/A';
    const budget = pelicula.budget ? '$' + pelicula.budget.toLocaleString() : '$0';
    const revenue = pelicula.revenue ? '$' + pelicula.revenue.toLocaleString() : '$0';

    document.getElementById('dropdownYear').textContent = 'Year: ' + year;
    document.getElementById('dropdownRuntime').textContent = 'Runtime: ' + runtime;
    document.getElementById('dropdownBudget').textContent = 'Budget: ' + budget;
    document.getElementById('dropdownRevenue').textContent = 'Revenue: ' + revenue;

    const offcanvasElement = document.getElementById('offcanvasTop');
    const offcanvas = new bootstrap.Offcanvas(offcanvasElement);
    offcanvas.show();
}