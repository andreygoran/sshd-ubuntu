var builder = WebApplication.CreateBuilder(args);

var app = builder.Build();

// Serve the React build output (index.html and static assets from wwwroot).
app.UseDefaultFiles();
app.UseStaticFiles();

// Fake weather forecast API for 5 cities.
app.MapGet("/api/weather", () =>
{
    var cities = new[] { "London", "New York", "Tokyo", "Sydney", "Cape Town" };
    var conditions = new[] { "Sunny", "Cloudy", "Rainy", "Stormy", "Snowy", "Windy", "Foggy" };
    var rng = Random.Shared;

    var forecasts = cities.Select(city =>
    {
        var temperatureC = rng.Next(-10, 40);
        return new WeatherForecast(
            City: city,
            TemperatureC: temperatureC,
            TemperatureF: 32 + (int)(temperatureC / 0.5556),
            Condition: conditions[rng.Next(conditions.Length)],
            Humidity: rng.Next(20, 100)
        );
    });

    return Results.Ok(forecasts);
});

// SPA fallback: any non-API route returns index.html so client-side routing works.
app.MapFallbackToFile("index.html");

app.Run();

record WeatherForecast(string City, int TemperatureC, int TemperatureF, string Condition, int Humidity);
