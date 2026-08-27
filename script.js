// ========================================
// WEATHER PREDICTION APPLICATION
// ========================================

let weatherData = [];
let comparisonChart = null;


// ========================================
// CSV FILE UPLOAD
// ========================================

const weatherFile = document.getElementById("weatherFile");

weatherFile.addEventListener("change", function (event) {

    const file = event.target.files[0];

    if (!file) {
        return;
    }

    const reader = new FileReader();

    reader.onload = function (e) {

        const csvText = e.target.result;

        weatherData = parseCSV(csvText);

        document.getElementById("recordCount").textContent =
            weatherData.length;

        console.log("Weather data loaded:", weatherData);

        alert(
            "CSV uploaded successfully!\n" +
            weatherData.length +
            " records loaded."
        );
    };

    reader.readAsText(file);
});


// ========================================
// CSV PARSER
// ========================================

function parseCSV(csvText) {

    const lines = csvText
        .trim()
        .split(/\r?\n/);

    const headers = lines[0]
        .split(",")
        .map(header => header.trim());

    const data = [];

    for (let i = 1; i < lines.length; i++) {

        if (lines[i].trim() === "") {
            continue;
        }

        const values = lines[i]
            .split(",")
            .map(value => value.trim());

        const row = {};

        headers.forEach((header, index) => {

            row[header] = values[index];

        });

        data.push(row);
    }

    return data;
}


// ========================================
// RUN PREDICTION BUTTON
// ========================================

document
    .getElementById("predictButton")
    .addEventListener("click", runPrediction);


// ========================================
// MAIN PREDICTION FUNCTION
// ========================================

function runPrediction() {

    // Check CSV

    if (weatherData.length < 3) {

        alert(
            "Please upload a CSV file containing at least 3 weather records."
        );

        return;
    }


    // ========================================
    // GET TEMPERATURE VALUES
    // ========================================

    const temperatures = weatherData
        .map(row => parseFloat(row["Avg Temperature"]))
        .filter(value => !isNaN(value));


    if (temperatures.length < 3) {

        alert(
            "The CSV must contain an 'Avg Temperature' column."
        );

        return;
    }


    // ========================================
    // FORECAST DAYS
    // ========================================

    const forecastDays =
        parseInt(
            document.getElementById("forecastDays").value
        );


    // ========================================
    // FINITE DIFFERENCE METHOD
    // ========================================

    const n = temperatures.length;


    // Last three temperature values

    const t0 =
        temperatures[n - 3];

    const t1 =
        temperatures[n - 2];

    const t2 =
        temperatures[n - 1];


    // First difference

    const firstDifference =
        t2 - t1;


    // Previous first difference

    const previousDifference =
        t1 - t0;


    // Second difference

    const secondDifference =
        firstDifference -
        previousDifference;


    let currentTemperature =
        t2;


    let currentFirstDifference =
        firstDifference;


    const predictions = [];


    // ========================================
    // GENERATE FORECAST
    // ========================================

    for (
        let i = 0;
        i < forecastDays;
        i++
    ) {

        currentFirstDifference =
            currentFirstDifference +
            secondDifference;


        currentTemperature =
            currentTemperature +
            currentFirstDifference;


        predictions.push({

            day: i + 1,

            temperature:
                currentTemperature,

            firstDifference:
                currentFirstDifference,

            secondDifference:
                secondDifference

        });

    }


    // ========================================
    // DISPLAY FORECAST
    // ========================================

    displayPredictionResults(
        predictions
    );


    // ========================================
    // CALCULATE ACCURACY
    // ========================================

    calculateAccuracy(
        temperatures
    );


    console.log(
        "Predictions:",
        predictions
    );
}


// ========================================
// DISPLAY PREDICTION RESULTS
// ========================================

function displayPredictionResults(
    predictions
) {

    const result =
        document.getElementById(
            "predictionResult"
        );


    let html = `

        <h3>🌡️ Temperature Forecast</h3>

        <p>
            Finite Difference Method
        </p>

        <table class="results-table">

            <thead>

                <tr>

                    <th>Forecast</th>

                    <th>Temperature</th>

                    <th>First Difference</th>

                    <th>Second Difference</th>

                </tr>

            </thead>

            <tbody>

    `;


    predictions.forEach(
        prediction => {

            html += `

                <tr>

                    <td>
                        Day ${prediction.day}
                    </td>

                    <td>
                        ${prediction.temperature.toFixed(2)}
                        °C
                    </td>

                    <td>
                        ${prediction.firstDifference.toFixed(3)}
                    </td>

                    <td>
                        ${prediction.secondDifference.toFixed(3)}
                    </td>

                </tr>

            `;

        }
    );


    html += `

            </tbody>

        </table>

    `;


    result.innerHTML = html;
}


// ========================================
// CALCULATE MAE AND RMSE
// ========================================

function calculateAccuracy(
    temperatures
) {

    const actualValues = [];

    const predictedValues = [];


    // ========================================
    // ONE STEP PREDICTION
    // ========================================

    for (
        let i = 2;
        i < temperatures.length;
        i++
    ) {

        const previousDifference =
            temperatures[i - 1] -
            temperatures[i - 2];


        const predicted =
            temperatures[i - 1] +
            previousDifference;


        actualValues.push(
            temperatures[i]
        );


        predictedValues.push(
            predicted
        );

    }


    if (
        actualValues.length === 0
    ) {

        return;

    }


    // ========================================
    // ERROR CALCULATION
    // ========================================

    let absoluteError = 0;

    let squaredError = 0;


    for (
        let i = 0;
        i < actualValues.length;
        i++
    ) {

        const error =
            actualValues[i] -
            predictedValues[i];


        absoluteError +=
            Math.abs(error);


        squaredError +=
            error * error;

    }


    const n =
        actualValues.length;


    // ========================================
    // MAE
    // ========================================

    const mae =
        absoluteError / n;


    // ========================================
    // RMSE
    // ========================================

    const rmse =
        Math.sqrt(
            squaredError / n
        );


    // ========================================
    // DISPLAY RESULTS
    // ========================================

    displayAccuracy(
        mae,
        rmse
    );


    displayComparison(
        actualValues,
        predictedValues
    );


    // ========================================
    // DRAW GRAPH
    // ========================================

    drawComparisonChart(
        actualValues,
        predictedValues
    );
}


// ========================================
// DISPLAY MAE AND RMSE
// ========================================

function displayAccuracy(
    mae,
    rmse
) {

    const result =
        document.getElementById(
            "accuracyResult"
        );


    if (!result) {
        return;
    }


    result.innerHTML = `

        <div class="metrics">

            <div class="metric">

                <h3>
                    Mean Absolute Error (MAE)
                </h3>

                <div class="metric-value">

                    ${mae.toFixed(3)} °C

                </div>

            </div>


            <div class="metric">

                <h3>
                    Root Mean Square Error (RMSE)
                </h3>

                <div class="metric-value">

                    ${rmse.toFixed(3)} °C

                </div>

            </div>

        </div>

    `;
}


// ========================================
// ACTUAL VS PREDICTED TABLE
// ========================================

function displayComparison(
    actualValues,
    predictedValues
) {

    const result =
        document.getElementById(
            "comparisonResult"
        );


    if (!result) {
        return;
    }


    let html = `

        <h3>
            📊 Actual vs Predicted Temperature
        </h3>

        <p>
            Comparison between actual historical
            temperature and FDM predicted temperature.
        </p>

        <br>

        <table class="results-table">

            <thead>

                <tr>

                    <th>Day</th>

                    <th>Actual Temperature</th>

                    <th>Predicted Temperature</th>

                    <th>Absolute Error</th>

                </tr>

            </thead>

            <tbody>

    `;


    for (
        let i = 0;
        i < actualValues.length;
        i++
    ) {

        const actual =
            actualValues[i];


        const predicted =
            predictedValues[i];


        const error =
            Math.abs(
                actual - predicted
            );


        html += `

            <tr>

                <td>
                    Day ${i + 3}
                </td>

                <td>
                    ${actual.toFixed(2)}
                    °C
                </td>

                <td>
                    ${predicted.toFixed(2)}
                    °C
                </td>

                <td>
                    ${error.toFixed(2)}
                    °C
                </td>

            </tr>

        `;

    }


    html += `

            </tbody>

        </table>

    `;


    result.innerHTML = html;
}


// ========================================
// ACTUAL VS PREDICTED GRAPH
// ========================================

function drawComparisonChart(
    actualValues,
    predictedValues
) {

    const canvas =
        document.getElementById(
            "comparisonChart"
        );


    if (!canvas) {

        console.log(
            "Chart canvas not found"
        );

        return;

    }


    const ctx =
        canvas.getContext("2d");


    // Destroy old chart

    if (comparisonChart) {

        comparisonChart.destroy();

    }


    // ========================================
    // CREATE CHART
    // ========================================

    comparisonChart =
        new Chart(
            ctx,
            {

                type: "line",

                data: {

                    labels:
                        actualValues.map(
                            (_, index) =>
                                "Day " +
                                (index + 3)
                        ),

                    datasets: [

                        {

                            label:
                                "Actual Temperature",

                            data:
                                actualValues,

                            borderWidth:
                                3,

                            tension:
                                0.3,

                            fill:
                                false

                        },

                        {

                            label:
                                "Predicted Temperature",

                            data:
                                predictedValues,

                            borderWidth:
                                3,

                            tension:
                                0.3,

                            fill:
                                false

                        }

                    ]

                },


                options: {

                    responsive:
                        true,

                    maintainAspectRatio:
                        false,


                    plugins: {

                        legend: {

                            display:
                                true

                        },


                        title: {

                            display:
                                true,

                            text:
                                "Actual vs Predicted Temperature"

                        }

                    },


                    scales: {

                        y: {

                            title: {

                                display:
                                    true,

                                text:
                                    "Temperature (°C)"

                            }

                        },


                        x: {

                            title: {

                                display:
                                    true,

                                text:
                                    "Days"

                            }

                        }

                    }

                }

            }
        );

}