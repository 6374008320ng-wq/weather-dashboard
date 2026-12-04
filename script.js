const result = document.getElementById("result");

async function getWeather(city) {
  result.innerHTML = "<p>Loading...</p>";
  try {
    // Step 1: city -> latitude/longitude
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
    );
    if (!geoRes.ok) throw new Error("Network error. Try again.");
    const geo = await geoRes.json();
    if (!geo.results) throw new Error("City not found");

    const { name, country, latitude, longitude } = geo.results[0];

    // Step 2: weather data
    const wRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`
    );
    if (!wRes.ok) throw new Error("Weather data fetch failed");
    const w = await wRes.json();

    showWeather(name, country, w);
  } catch (err) {
    result.innerHTML = `<p class="error">${err.message}</p>`;
  }
}

function showWeather(name, country, w) {
  const c = w.current;
  const u = w.current_units;
  result.innerHTML = `
    <h2>${name}, ${country}</h2>
    <p>🌡 Temperature: ${c.temperature_2m} ${u.temperature_2m}</p>
    <p>💧 Humidity: ${c.relative_humidity_2m} ${u.relative_humidity_2m}</p>
    <p>💨 Wind Speed: ${c.wind_speed_10m} ${u.wind_speed_10m}</p>`;
}

document.getElementById("searchBtn").addEventListener("click", () => {
  const city = document.getElementById("cityInput").value.trim();
  if (city) getWeather(city);
  else result.innerHTML = `<p class="error">Please enter a city name</p>`;
});

document.getElementById("cityInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") document.getElementById("searchBtn").click();
});