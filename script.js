
// Function to search for a city
async function findCity(name) {

    // Create the API URL
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}`;

    // Send request to API
    const response = await fetch(url);

    // Check the response
    if (!response.ok) {
        throw new Error("Unable to search city");
    }

    // Convert response into JSON
    const data = await response.json();

    // Check if city exists
    if (!data.results || data.results.length === 0) {
        throw new Error("City not found");
    }

    // Get the first search result
    const city = data.results[0];

    // Return required city information
    return {
        name: city.name,
        latitude: city.latitude,
        longitude: city.longitude
    };
}

// Function to get weather information
async function getWeather(lat, lon) {

    // Create Weather API URL
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

    // Send request to Weather API
    const response = await fetch(url);

    // Check response
    if (!response.ok) {
        throw new Error("Unable to fetch weather data");
    }

    // Convert response into JSON
    const data = await response.json();

    // Return weather information
    return data;
}

// Weather code descriptions
const weatherCodes = {
    0: "Clear Sky",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing Rime Fog",
    51: "Light Drizzle",
    53: "Moderate Drizzle",
    55: "Dense Drizzle",
    61: "Slight Rain",
    63: "Moderate Rain",
    65: "Heavy Rain",
    71: "Slight Snow",
    73: "Moderate Snow",
    75: "Heavy Snow",
    77: "Snow Grains",
    80: "Slight Rain Showers",
    81: "Moderate Rain Showers",
    82: "Violent Rain Showers",
    85: "Slight Snow Showers",
    86: "Heavy Snow Showers",
    95: "Thunderstorm",
    96: "Thunderstorm with Hail",
    99: "Heavy Thunderstorm with Hail"
};

// Function to get weather description
function getWeatherDescription(code) {
    return weatherCodes[code] || "Unknown Weather";
}


function displayForecast(daily) {

    const forecastSection = document.getElementById("forecast");

    // Clear previous forecast
    forecastSection.innerHTML = "";

    // Loop through five days
    for (let i = 0; i < daily.time.length; i++) {

        const date = new Date(daily.time[i]);

        const formattedDate = date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short"
        });

        const maxTemp = daily.temperature_2m_max[i];
        const minTemp = daily.temperature_2m_min[i];

        const card = document.createElement("div");

        card.className = "forecast-card";

        const heading = document.createElement("h3");
        heading.textContent = formattedDate;

        const max = document.createElement("p");
        max.textContent = `Max: ${maxTemp}°C`;

        const min = document.createElement("p");
        min.textContent = `Min: ${minTemp}°C`;

        card.append(heading, max, min);

        forecastSection.appendChild(card);
    }
}

function displayCurrentWeather(current, cityName) {
    const currentSection = document.getElementById("currentWeather");

    currentSection.innerHTML = "";

    const heading = document.createElement("h2");
    heading.textContent = cityName;

    const temperature = document.createElement("p");
    temperature.textContent = `${current.temperature_2m}°C`;

    const condition = document.createElement("p");
    condition.textContent = getWeatherDescription(current.weather_code);

    const updated = document.createElement("p");
    updated.textContent = `Updated: ${current.time}`;

    currentSection.append(heading, temperature, condition, updated);
}

// Test the function

const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const status = document.getElementById("status");

searchForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const cityName = cityInput.value.trim();

    if (cityName === "") {
        status.textContent = "Please enter a city name.";
        return;
    }

    searchBtn.disabled = true;
    status.textContent = "Loading weather data...";

    try {
        const city = await findCity(cityName);
localStorage.setItem("lastCity", city.name);

        const weather = await getWeather(
            city.latitude,
            city.longitude
        );

        displayCurrentWeather(weather.current, city.name);
        displayForecast(weather.daily);

        status.textContent = "";

    } catch (error) {
        status.textContent = error.message;
    } finally {
        searchBtn.disabled = false;
    }
});

const savedCity = localStorage.getItem("lastCity");

if (savedCity) {
    cityInput.value = savedCity;
    searchForm.dispatchEvent(new Event("submit"));
}