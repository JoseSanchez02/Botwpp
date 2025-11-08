import axios from 'axios';

// Geocoding para obtener coordenadas de una ciudad
async function getCoordinates(cityName) {
  try {
    const response = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
      params: {
        name: cityName,
        count: 1,
        language: 'es',
        format: 'json'
      }
    });

    if (!response.data.results || response.data.results.length === 0) {
      return null;
    }

    const result = response.data.results[0];
    return {
      latitude: result.latitude,
      longitude: result.longitude,
      name: result.name,
      country: result.country,
      admin1: result.admin1 || ''
    };
  } catch (error) {
    console.error('Error obteniendo coordenadas:', error.message);
    return null;
  }
}

// Obtener el clima actual y pronóstico
export async function getWeather(cityName) {
  try {
    // Primero obtener las coordenadas de la ciudad
    const location = await getCoordinates(cityName);

    if (!location) {
      return {
        success: false,
        error: `No se encontró la ciudad: ${cityName}`
      };
    }

    // Obtener datos del clima
    const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude: location.latitude,
        longitude: location.longitude,
        current: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m',
        daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code',
        timezone: 'auto',
        forecast_days: 3
      }
    });

    const current = response.data.current;
    const daily = response.data.daily;

    // Mapear códigos de clima a descripciones en español
    const weatherDescriptions = {
      0: '☀️ Despejado',
      1: '🌤️ Mayormente despejado',
      2: '⛅ Parcialmente nublado',
      3: '☁️ Nublado',
      45: '🌫️ Neblinoso',
      48: '🌫️ Niebla con escarcha',
      51: '🌦️ Llovizna ligera',
      53: '🌦️ Llovizna moderada',
      55: '🌦️ Llovizna intensa',
      61: '🌧️ Lluvia ligera',
      63: '🌧️ Lluvia moderada',
      65: '🌧️ Lluvia intensa',
      71: '🌨️ Nevada ligera',
      73: '🌨️ Nevada moderada',
      75: '🌨️ Nevada intensa',
      77: '❄️ Granizo',
      80: '🌦️ Chubascos ligeros',
      81: '🌦️ Chubascos moderados',
      82: '🌦️ Chubascos intensos',
      85: '🌨️ Nieve ligera',
      86: '🌨️ Nieve intensa',
      95: '⛈️ Tormenta',
      96: '⛈️ Tormenta con granizo ligero',
      99: '⛈️ Tormenta con granizo intenso'
    };

    const getWeatherDescription = (code) => {
      return weatherDescriptions[code] || '🌍 Clima desconocido';
    };

    // Formatear respuesta
    let weatherMessage = `🌍 *Clima en ${location.name}, ${location.country}*\n\n`;
    weatherMessage += `📍 *Ubicación:* ${location.name}${location.admin1 ? ', ' + location.admin1 : ''}, ${location.country}\n\n`;
    weatherMessage += `*Clima Actual:*\n`;
    weatherMessage += `${getWeatherDescription(current.weather_code)}\n`;
    weatherMessage += `🌡️ Temperatura: ${current.temperature_2m}°C\n`;
    weatherMessage += `🤔 Sensación térmica: ${current.apparent_temperature}°C\n`;
    weatherMessage += `💧 Humedad: ${current.relative_humidity_2m}%\n`;
    weatherMessage += `💨 Viento: ${current.wind_speed_10m} km/h\n`;
    weatherMessage += `🌧️ Precipitación: ${current.precipitation} mm\n\n`;

    weatherMessage += `*Pronóstico próximos 3 días:*\n`;
    for (let i = 0; i < 3; i++) {
      const date = new Date(daily.time[i]);
      const dayName = date.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
      weatherMessage += `\n📅 ${dayName}\n`;
      weatherMessage += `${getWeatherDescription(daily.weather_code[i])}\n`;
      weatherMessage += `  Max: ${daily.temperature_2m_max[i]}°C | Min: ${daily.temperature_2m_min[i]}°C\n`;
      weatherMessage += `  💧 Precipitación: ${daily.precipitation_sum[i]} mm\n`;
    }

    return {
      success: true,
      message: weatherMessage
    };

  } catch (error) {
    console.error('Error obteniendo clima:', error.message);
    return {
      success: false,
      error: 'Error al obtener datos del clima. Por favor, intenta de nuevo.'
    };
  }
}

