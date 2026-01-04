const API_KEY = 'f00c38e0279b7bc85480c3fe775d518c'; 
        const BASE_URL = 'https://api.openweathermap.org/data/2.5';
        
        
        const locationInput = document.getElementById('locationInput');
        const searchBtn = document.getElementById('searchBtn');
        const locationBtn = document.getElementById('locationBtn');
        const loading = document.getElementById('loading');
        const errorMessage = document.getElementById('errorMessage');
        const errorText = document.getElementById('errorText');
        const weatherDisplay = document.getElementById('weatherDisplay');
        const forecastContainer = document.getElementById('forecastContainer');
        
        
        const locationEl = document.getElementById('location');
        const temperatureEl = document.getElementById('temperature');
        const descriptionEl = document.getElementById('description');
        const weatherIconEl = document.getElementById('weatherIcon');
        const feelsLikeEl = document.getElementById('feelsLike');
        const humidityEl = document.getElementById('humidity');
        const windSpeedEl = document.getElementById('windSpeed');
        const maxTempEl = document.getElementById('maxTemp');
        const minTempEl = document.getElementById('minTemp');
        const pressureEl = document.getElementById('pressure');
        const visibilityEl = document.getElementById('visibility');
        
        
        const weatherIcons = {
            '01d': 'fas fa-sun',
            '01n': 'fas fa-moon',
            '02d': 'fas fa-cloud-sun',
            '02n': 'fas fa-cloud-moon',
            '03d': 'fas fa-cloud',
            '03n': 'fas fa-cloud',
            '04d': 'fas fa-cloud',
            '04n': 'fas fa-cloud',
            '09d': 'fas fa-cloud-rain',
            '09n': 'fas fa-cloud-rain',
            '10d': 'fas fa-cloud-sun-rain',
            '10n': 'fas fa-cloud-moon-rain',
            '11d': 'fas fa-bolt',
            '11n': 'fas fa-bolt',
            '13d': 'fas fa-snowflake',
            '13n': 'fas fa-snowflake',
            '50d': 'fas fa-smog',
            '50n': 'fas fa-smog'
        };
        
        
        searchBtn.addEventListener('click', () => {
            const location = locationInput.value.trim();
            if (location) {
                fetchWeatherData(location);
            } else {
                showError('Please enter a location');
            }
        });
        
        locationInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                searchBtn.click();
            }
        });
        
        locationBtn.addEventListener('click', () => {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        const { latitude, longitude } = position.coords;
                        fetchWeatherDataByCoords(latitude, longitude);
                    },
                    (error) => {
                        showError('Unable to retrieve your location. Please enter a location manually.');
                    }
                );
            } else {
                showError('Geolocation is not supported by your browser.');
            }
        });
        
        
        window.addEventListener('load', () => {
            fetchWeatherData('London');
        });
        
        
        async function fetchWeatherData(location) {
            showLoading();
            hideError();
            hideWeatherDisplay();
            
            try {
               
                const currentWeatherResponse = await fetch(
                    `${BASE_URL}/weather?q=${location}&units=metric&appid=${API_KEY}`
                );
                
                if (!currentWeatherResponse.ok) {
                    throw new Error('Location not found. Please try again.');
                }
                
                const currentWeatherData = await currentWeatherResponse.json();
                
                
                const forecastResponse = await fetch(
                    `${BASE_URL}/forecast?q=${location}&units=metric&appid=${API_KEY}`
                );
                
                if (!forecastResponse.ok) {
                    throw new Error('Forecast data unavailable.');
                }
                
                const forecastData = await forecastResponse.json();
                
                
                displayWeatherData(currentWeatherData, forecastData);
                
            } catch (error) {
                showError(error.message);
            } finally {
                hideLoading();
            }
        }
        
        
        async function fetchWeatherDataByCoords(lat, lon) {
            showLoading();
            hideError();
            hideWeatherDisplay();
            
            try {
                
                const currentWeatherResponse = await fetch(
                    `${BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
                );
                
                if (!currentWeatherResponse.ok) {
                    throw new Error('Unable to fetch weather data for your location.');
                }
                
                const currentWeatherData = await currentWeatherResponse.json();
                
                
                const forecastResponse = await fetch(
                    `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
                );
                
                if (!forecastResponse.ok) {
                    throw new Error('Forecast data unavailable.');
                }
                
                const forecastData = await forecastResponse.json();
                
              
                displayWeatherData(currentWeatherData, forecastData);
                
            } catch (error) {
                showError(error.message);
            } finally {
                hideLoading();
            }
        }
        
        
        function displayWeatherData(currentData, forecastData) {
            
            locationEl.textContent = `${currentData.name}, ${currentData.sys.country}`;
            temperatureEl.textContent = `${Math.round(currentData.main.temp)}°C`;
            descriptionEl.textContent = currentData.weather[0].description;
            
           
            const iconCode = currentData.weather[0].icon;
            weatherIconEl.innerHTML = `<i class="${weatherIcons[iconCode] || 'fas fa-cloud'}"></i>`;
            
            
            feelsLikeEl.textContent = `Feels like: ${Math.round(currentData.main.feels_like)}°C`;
            humidityEl.textContent = `Humidity: ${currentData.main.humidity}%`;
            windSpeedEl.textContent = `Wind: ${Math.round(currentData.wind.speed * 3.6)} km/h`;
            maxTempEl.textContent = `${Math.round(currentData.main.temp_max)}°C`;
            minTempEl.textContent = `${Math.round(currentData.main.temp_min)}°C`;
            pressureEl.textContent = `${currentData.main.pressure} hPa`;
            visibilityEl.textContent = `${(currentData.visibility / 1000).toFixed(1)} km`;
            
            
            updateForecast(forecastData);
            
            
            showWeatherDisplay();
            
            
            locationInput.value = '';
        }
        
     
        function updateForecast(forecastData) {
            forecastContainer.innerHTML = '';
            
          
            const dailyForecasts = [];
            const seenDays = new Set();
            
            for (const forecast of forecastData.list) {
                const date = new Date(forecast.dt * 1000);
                const day = date.toLocaleDateString('en-US', { weekday: 'short' });
                
               
                if (!seenDays.has(day) && date.getHours() >= 12) {
                    seenDays.add(day);
                    dailyForecasts.push({
                        day,
                        temp: Math.round(forecast.main.temp),
                        icon: forecast.weather[0].icon,
                        description: forecast.weather[0].description
                    });
                    
                    
                    if (dailyForecasts.length >= 5) break;
                }
            }
            
           
            dailyForecasts.forEach(forecast => {
                const forecastCard = document.createElement('div');
                forecastCard.className = 'forecast-card';
                
                forecastCard.innerHTML = `
                    <div class="forecast-day">${forecast.day}</div>
                    <div class="forecast-icon">
                        <i class="${weatherIcons[forecast.icon] || 'fas fa-cloud'}"></i>
                    </div>
                    <div class="forecast-temp">${forecast.temp}°C</div>
                    <div class="forecast-desc">${forecast.description}</div>
                `;
                
                forecastContainer.appendChild(forecastCard);
            });
        }
        
        
        function showLoading() {
            loading.style.display = 'block';
        }
        
        function hideLoading() {
            loading.style.display = 'none';
        }
        
        function showError(message) {
            errorText.textContent = message;
            errorMessage.style.display = 'block';
        }
        
        function hideError() {
            errorMessage.style.display = 'none';
        }
        
        function showWeatherDisplay() {
            weatherDisplay.style.display = 'block';
        }
        
        function hideWeatherDisplay() {
            weatherDisplay.style.display = 'none';
        }