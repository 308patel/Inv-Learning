import { useState } from 'react';
import bgImage from '../assets/pexels-julia-volk-5769308.jpg';
import axios from 'axios';

function Home() {
    const [temp, setTemp] = useState(0);
    const [city, setCity] = useState("Ahmedabad");
    const [humidity, setHumidity] = useState(0);
    const [forecast, setForecast] = useState([]);
    const apikey = '8897daf9661348a68d151725262704';
    async function handleSearch() {

        const url = `http://api.weatherapi.com/v1/current.json?key=${apikey}&q=${city}`;

        const forcastUrl = `http://api.weatherapi.com/v1/forecast.json?key=${apikey}&q=${city}`;

        const response = await axios.get(url);
        const forcastResponse = await axios.post(forcastUrl);
        console.log(response.data);
        console.log("forcats", forcastResponse.data);

        setTemp(response.data.current.temp_c);
        setHumidity(response.data.current.humidity);
        setForecast(forcastResponse.data.forecast.forecastday[0].hour);
        return;
        // setTemp(response)
    }
    return (
        <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
            {/* Background Image with Overlay */}
            <div
                className="absolute inset-0 z-0"
                style={{
                    backgroundImage: `url(${bgImage})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    filter: 'brightness(0.7)'
                }}
            >
                <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"></div>
            </div>

            {/* Content Area */}
            <div className="relative z-10 w-full max-w px-6 py-8 mx-auto">
                <div className="text-center mb-10">
                    <h1 className="text-5xl font-extrabold text-white tracking-tight sm:text-7xl drop-shadow-lg">
                        Weather <span className="text-blue-400 ">Sphere</span>
                    </h1>
                    <p className="mt-3 text-gray-200 drop-shadow-md text-4xl">
                        Discover the weather in your favorite city
                    </p>
                </div>

                <form action="/" method="post" className="relative group max-w-2xl mx-auto">
                    <div className="flex items-center bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-2 shadow-2xl transition-all duration-300 group-focus-within:border-blue-400/50 group-focus-within:ring-8 group-focus-within:ring-blue-400/20">
                        <input
                            type="search"
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="Search city..."
                            className="w-full bg-transparent border-none text-white placeholder-gray-300 focus:outline-none px-8 py-5 text-2xl appearance-none"
                        />
                        <button
                            type="submit"
                            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-4 px-10 rounded-2xl transition-all duration-200 transform hover:scale-[1.05] active:scale-[0.95] shadow-xl shadow-blue-500/40 mr-2 whitespace-nowrap text-xl"
                            onClick={e => { e.preventDefault(); handleSearch(); }}
                        >
                            Search
                        </button>
                    </div>
                </form>

                <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
                    <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-3xl p-6 text-center transform transition-all duration-300 hover:scale-105 hover:bg-white/15">
                        <p className="text-gray-200 text-xl uppercase tracking-widest font-bold mb-3">Temperature</p>
                        <div className="flex items-center justify-center space-x-2">
                            <span className="text-5xl font-bold text-white drop-shadow-md">{temp}</span>
                            <span className="text-2xl text-blue-300 font-light">°C</span>
                        </div>
                    </div>

                    <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-3xl p-6 text-center transform transition-all duration-300 hover:scale-105 hover:bg-white/15">
                        <p className="text-gray-200 text-xl uppercase tracking-widest font-bold mb-3">Humidity</p>
                        <div className="flex items-center justify-center space-x-2">
                            <span className="text-5xl font-bold text-white drop-shadow-md">{humidity}</span>
                            <span className="text-2xl text-blue-300 font-light">%</span>
                        </div>
                    </div>
                </div>

                {forecast.length > 0 && (
                    <div className="mt-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <h2 className="text-3xl font-bold text-white mb-8 text-center drop-shadow-md">
                            Hourly <span className="text-blue-400">Forecast</span>
                        </h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
                            {forecast.filter((_, index) => index % 3 === 0).map((hourData: any, idx) => (
                                <div key={idx} className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-5 text-center transform transition-all duration-300 hover:scale-105 hover:bg-white/15 hover:border-blue-400/30">
                                    <p className="text-white text-xl font-bold mb-3">
                                        {hourData.time.split(' ')[1]}
                                    </p>
                                    <div className="flex flex-col items-center">
                                        <img
                                            src={hourData.condition.icon}
                                            alt={hourData.condition.text}
                                            className="w-12 h-12 mb-2 drop-shadow-sm filter brightness-110"
                                        />
                                        <div className="flex items-baseline space-x-1">
                                            <span className="text-2xl font-bold text-white">{hourData.temp_c}</span>
                                            <span className="text-xs text-blue-300 font-light">°C</span>
                                        </div>
                                        <p className="text-lg text-white mt-3 font-semibold drop-shadow-sm">
                                            {hourData.condition.text}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Home;