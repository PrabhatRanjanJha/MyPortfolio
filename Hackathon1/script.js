const cityInput = document.querySelector('.city') //Puts a specific class inside a constant ------> Selects CSS selector
const searchBtn = document.querySelector('.search')

const notFound = document.querySelector('.not-found')
const searchCity = document.querySelector('.search-city')
const weatherInfo = document.querySelector('.weather-info')

const countryTxt = document.querySelector('.country')
const tempTxt = document.querySelector('.temp-txt')
const conditionTxt = document.querySelector('.condition-txt')
const humidityValue = document.querySelector('.humidity-value')
const windValue = document.querySelector('.wind-value')
const weatherSummaryImg = document.querySelector('.weather-summary-img')
const currentDate = document.querySelector('.current-date')

const forecastItem = document.querySelector('.forecast-items')
const background = document.querySelector('.background')

const apiKey = '42725697435bf015c3e4717f3a41e636'   

//addEventListener -> It tells the browser that whenever the button is clicked, run the code inside
// () => {} means function() {}
searchBtn.addEventListener('click', () => {
    if (cityInput.value.trim() != ''){ //trim() removes white spaces
        updateWeatherInfo(cityInput.value)
        cityInput.value = ''
        cityInput.blur() //Removes the blinking cursor
    }
})
cityInput.addEventListener('keydown', (event) => {
    if (event.key == 'Enter' && cityInput.value.trim() != '') {
        updateWeatherInfo(cityInput.value)
        cityInput.value = ''
        cityInput.blur() 
    }
})

function getWeatherIcon(id) {
    if (id <= 232) return 'thunderstorm.svg'
    if (id <= 321) return 'drizzle.svg'
    if (id <= 531) return 'rain.svg'
    if (id <= 622) return 'snow.svg'
    if (id <= 781) return 'atmosphere.svg'
    if (id <= 800) return 'clear.svg'
    else return 'clouds.svg'
}

function getCurrentDate() {
    const currentDate = new Date()
    const options = {
        weekday: 'short', //Short form
        day: '2-digit',
        month: 'short' //Short form
    }

    return currentDate.toLocaleDateString('en-IN', options)
    //toLocaleDateString() is a method of the Date object that returns a date as a string formatted according to a specific locale ('en-IN' is an example) and options.
}

 // Promise-> It is an object that represents the eventual completion (or failure) of an asynchronous operation and allows you to handle the result once it’s ready
 // async-> always returns a promise, even if the return is a normal value
 // await-> it pauses the code till the data is not gained. It doesn't stop the whole program.
async function getFetchData(endPoint, city) {
    const apiURL = `https://api.openweathermap.org/data/2.5/${endPoint}?q=${city}&appid=${apiKey}&units=metric`

    const response = await fetch(apiURL)
    return response.json()
}

async function updateWeatherInfo(city) {
    const weatherData = await getFetchData('weather', city)
    if (weatherData.cod != 200){//The location exists if the COD in the data recieved is 200
        showDisplaySection(notFound)
        return
    } 
    
    const {
        name: country,
        main: {temp, humidity},
        weather: [{id, main}],
        wind: {speed}
    } = weatherData

    background.classList.remove("snow", "rain", "thunderstorm");

    if (main.toLowerCase().includes("snow")) {
        background.classList.add("snow") //Classes inside the background element is treated as a list and "snow" gets appended in that list
    }
    else if (main.toLowerCase().includes("rain")) {
        background.classList.add("rain")
    }
    else if (main.toLowerCase().includes("thunderstorm")) {
        background.classList.add("thunderstorm")
    }

    countryTxt.textContent = country //.textContent represents all the text in that constant
    tempTxt.textContent = Math.round(temp) + ' °C'
    conditionTxt.textContent = main
    humidityValue.textContent = humidity + '%'
    windValue.textContent = speed + ' m/s'

    currentDate.textContent = getCurrentDate()
    weatherSummaryImg.src = `assets/weather/${getWeatherIcon(id)}` //.src represents the url of the resource

    await updateForecastsInfo(city)
    showDisplaySection(weatherInfo)
}

async function updateForecastsInfo(city) {
    const forecastsData = await getFetchData('forecast', city)
    const timeTaken = '12:00:00'
    
    const todayDate = new Date().toISOString().split('T')[0]
    //new Date() -> Creates a date object representing the current date and time
    //.toISOString() -> Converts the Date object into a string in ISO 8601 format: YYYY-MM-DDTHH:mm:ss.sssZ
    //.split('T') -> Splits the string at the 'T' character into an array of [date, time]


    forecastItem.innerHTML = ''//.innerHTML gets the html part of the element
    forecastsData.list.forEach(forecastWeather => {
        if (forecastWeather.dt_txt.includes(timeTaken) && !forecastWeather.dt_txt.includes(todayDate)) {
            //dt_txt -> converts the date into what humans can read and understand.
            updateForecastsItems(forecastWeather)
        }
    })
}

function updateForecastsItems(weatherData) {
    const {
        dt_txt: date,
        weather: [{ id }],
        main: { temp }
    } = weatherData

    const dateTaken = new Date(date)
    const dateOption = {
        day: '2-digit',
        month: 'short'
    }
    const dateResult = dateTaken.toLocaleDateString('en-IN', dateOption)

    const forecastitem = `
        <div class="forecast-item">
            <h5 class="forecast-item-date regular-txt">${dateResult}</h5>
            <img src="assets/weather/${getWeatherIcon(id)}" class="forecast-item-img">
            <h5 class="forecast-item-temp">${Math.round(temp)} °C</h5>
        </div>
    `

    forecastItem.insertAdjacentHTML('beforeend', forecastitem)
    //.insertAdjacentHTML(position, htmlString) -> It inserts HTML at a specific position relative to the element
    //position -> where the text should be placed
    //htmlString -> the text
    //beforeend -> insert at the very end
}


function showDisplaySection(section) {
    [weatherInfo, searchCity, notFound].forEach(el => el.style.display = 'none')

    section.style.display = 'flex'
}