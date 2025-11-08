const POKEMON_PER_PAGE = 20;
let currentPage = 0;
let currentOffset = 0;

const pokemonList = document.getElementById('pokemon-list');
const pagination = document.getElementById('pagination');
const pokemonDetails = document.getElementById('pokemon-details');

document.addEventListener('DOMContentLoaded', () => {
    loadPokemonList();
});

async function loadPokemonList() {
    try {
        pokemonList.innerHTML = '<div class="loading">Loading Pokémon...</div>';
        
        const response = await fetch(
            `https://pokeapi.co/api/v2/pokemon?limit=${POKEMON_PER_PAGE}&offset=${currentOffset}`
        );
        
        if (!response.ok) {
            throw new Error('Failed to fetch Pokémon list');
        }
        
        const data = await response.json();
        renderPokemonList(data.results);
        renderPagination(data.count);
    } catch (error) {
        pokemonList.innerHTML = `<div class="error">Error: ${error.message}</div>`;
        console.error('Error loading Pokémon list:', error);
    }
}

function renderPokemonList(pokemonArray) {
    if (pokemonArray.length === 0) {
        pokemonList.innerHTML = '<div class="error">No Pokémon found</div>';
        return;
    }
    
    pokemonList.innerHTML = pokemonArray.map(pokemon => `
        <div class="pokemon-card">
            <h3>${pokemon.name}</h3>
            <button class="view-details-btn" onclick="viewPokemonDetails('${pokemon.name}')">
                View Details
            </button>
        </div>
    `).join('');
}

function renderPagination(totalCount) {
    const totalPages = Math.ceil(totalCount / POKEMON_PER_PAGE);
    const hasNext = currentPage < totalPages - 1;
    const hasPrev = currentPage > 0;
    
    pagination.innerHTML = `
        <button ${!hasPrev ? 'disabled' : ''} onclick="goToPage(${currentPage - 1})">
            Previous
        </button>
        <div class="page-info">
            Page ${currentPage + 1} of ${totalPages}
        </div>
        <button ${!hasNext ? 'disabled' : ''} onclick="goToPage(${currentPage + 1})">
            Next
        </button>
    `;
}

function goToPage(page) {
    currentPage = page;
    currentOffset = page * POKEMON_PER_PAGE;
    loadPokemonList();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function viewPokemonDetails(pokemonName) {
    try {
        pokemonDetails.classList.remove('hidden');
        pokemonDetails.innerHTML = '<div class="loading">Loading details...</div>';
        
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonName}`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch Pokémon details');
        }
        
        const data = await response.json();
        renderPokemonDetails(data);
        
        pokemonDetails.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (error) {
        pokemonDetails.innerHTML = `<div class="error">Error: ${error.message}</div>`;
        console.error('Error loading Pokémon details:', error);
    }
}

function renderPokemonDetails(pokemon) {
    pokemonDetails.innerHTML = `
        <div class="pokemon-details-header">
            <h2>${pokemon.name}</h2>
            <button class="close-btn" onclick="closeDetails()">Close</button>
        </div>
        <div class="pokemon-sprite">
            <img src="${pokemon.sprites.front_default || pokemon.sprites.other?.['official-artwork']?.front_default || ''}" 
                 alt="${pokemon.name}" 
                 onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'200\' height=\'200\'%3E%3Ctext x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' dy=\'.3em\'%3ENo Image%3C/text%3E%3C/svg%3E'">
        </div>
        <div class="pokemon-info">
            <div class="info-item">
                <span class="info-label">ID:</span>
                <span class="info-value">#${pokemon.id}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Name:</span>
                <span class="info-value">${pokemon.name}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Weight:</span>
                <span class="info-value">${pokemon.weight / 10} kg</span>
            </div>
            <div class="info-item">
                <span class="info-label">Height:</span>
                <span class="info-value">${pokemon.height / 10} m</span>
            </div>
            <div class="info-item">
                <span class="info-label">Types:</span>
                <span class="info-value">${pokemon.types.map(t => t.type.name).join(', ')}</span>
            </div>
        </div>
    `;
}

function closeDetails() {
    pokemonDetails.classList.add('hidden');
}

