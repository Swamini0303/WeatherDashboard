
// Get HTML elements
const form = document.getElementById("form");
const cityInput = document.getElementById("city");
const searchBtn = document.getElementById("searchBtn");
const statusText = document.getElementById("status");
const weatherSection = document.getElementById("weatherSection");


// Weather code mapping
const weatherCodes = {
    0: { label: "Clear Sky", icon: "☀️" },
    1: { label: "Mainly Clear", icon: "🌤️" },
    2: { label: "Partly Cloudy", icon: "⛅" },
    3: { label: "Overcast", icon: "☁️" },
    45: { label: "Fog", icon: "🌫️" },
    48: { label: "Depositing Rime Fog", icon: "🌫️" },
    51: { label: "Light Drizzle", icon: "🌦️" },
    53: { label: "Moderate Drizzle", icon: "🌦️" },
    55: { label: "Dense Drizzle", icon: "🌧️" },
    61: { label: "Slight Rain", icon: "🌧️" },
    63: { label: "Moderate Rain", icon: "🌧️" },
    65: { label: "Heavy Rain", icon: "🌧️" },
    71: { label: "Slight Snow", icon: "🌨️" },
    73: { label: "Moderate Snow", icon: "❄️" },
    75: { label: "Heavy Snow", icon: "❄️" },
    80: { label: "Rain Showers", icon: "🌦️" },
    81: { label: "Moderate Showers", icon: "🌧️" },
    82: { label: "Heavy Showers", icon: "⛈️" },
    95: { label: "Thunderstorm", icon: "⛈️" },
    96: { label: "Thunderstorm with Hail", icon: "⛈️" },
    99: { label: "Heavy Thunderstorm", icon: "⛈️" }
};


// Get weather information from code
function getCondition(code) {
    return weatherCodes[code] || {
        label: "Unknown",
        icon: "🌡️"
    };
}


// Step 1: Find city using Geocoding API
async function findCity(name) {

    const url =
        "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" +
        encodeURIComponent(name);

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("The search service is not responding.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please try another city.");
    }

    const city = data.results[0];

    return {
        name: city.name,
        country: city.country,
        lat: city.latitude,
        lon: city.longitude
    };
}


// Step 2: Fetch weather using Forecast API
async function getWeather(lat, lon) {

    const url =
        "https://api.open-meteo.com/v1/forecast?latitude=" +
        lat +
        "&longitude=" +
        lon +
        "&current=temperature_2m,weather_code" +
        "&daily=temperature_2m_max,temperature_2m_min,weather_code" +
        "&forecast_days=5&timezone=auto";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Could not load the weather forecast.");
    }

    return await response.json();
}


// Step 3: Display current weather
function displayCurrentWeather(city, weather) {

    const current = weather.current;
    const condition = getCondition(current.weather_code);

    document.getElementById("cityName").textContent =
        city.name + ", " + city.country;

    document.getElementById("currentDate").textContent =
        new Date().toLocaleDateString();

    document.getElementById("currentIcon").textContent =
        condition.icon;

    document.getElementById("temperature").textContent =
        Math.round(current.temperature_2m) + " °C";

    document.getElementById("condition").textContent =
        condition.label;
}


// Step 4: Display five-day forecast
function displayForecast(weather) {

    const forecast = document.getElementById("forecast");

    forecast.replaceChildren();

    const daily = weather.daily;

    for (let i = 0; i < daily.time.length; i++) {

        const condition = getCondition(daily.weather_code[i]);

        const card = document.createElement("div");
        card.className = "forecast-card";

        const date = document.createElement("p");
        date.textContent = new Date(
            daily.time[i] + "T00:00:00"
        ).toLocaleDateString("en-US", {
            weekday: "short",
            day: "numeric",
            month: "short"
        });

        const icon = document.createElement("div");
        icon.className = "forecast-icon";
        icon.textContent = condition.icon;

        const label = document.createElement("p");
        label.textContent = condition.label;

        const max = document.createElement("p");
        max.textContent =
            "Max: " + Math.round(daily.temperature_2m_max[i]) + " °C";

        const min = document.createElement("p");
        min.textContent =
            "Min: " + Math.round(daily.temperature_2m_min[i]) + " °C";

        card.append(date, icon, label, max, min);

        forecast.appendChild(card);
    }
}


// Step 5: Search and display weather
async function searchWeather(name) {

    searchBtn.disabled = true;
    statusText.textContent = "Loading...";
    weatherSection.hidden = true;

    try {

        const city = await findCity(name);

        const weather = await getWeather(
            city.lat,
            city.lon
        );

        displayCurrentWeather(city, weather);

        displayForecast(weather);

        weatherSection.hidden = false;

        statusText.textContent = "Weather loaded successfully!";

        localStorage.setItem("lastCity", name);

    } catch (error) {

        if (error instanceof TypeError) {
            statusText.textContent =
                "Network problem. Please check your internet connection.";
        } else {
            statusText.textContent = error.message;
        }

    } finally {

        searchBtn.disabled = false;

    }
}


// Step 6: Handle search form
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = cityInput.value.trim();

    if (!name) {
        statusText.textContent = "Please enter a city name.";
        weatherSection.hidden = true;
        return;
    }

    searchWeather(name);

});


// Step 7: Remember last searched city
const lastCity = localStorage.getItem("lastCity");

if (lastCity) {
    cityInput.value = lastCity;
    searchWeather(lastCity);
}
