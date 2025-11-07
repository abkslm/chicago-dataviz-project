const margin = {
    top: 50,
    bottom: 25,
    left: 50,
    right: 50,
};

const svgWidth = 600;
const svgHeight = 200;

const width = svgWidth - margin.left - margin.right;
const height = svgHeight - margin.top - margin.bottom;

const svg = d3
    .select('#hardship-comparison-container')
    .append('svg')
    // .attr('width', "100%")
    .attr('width', svgWidth)
    .attr('height', svgHeight)

const chart = svg
    .append('g')
    .attr('width', "90%")
    .attr('width', width)
    // .attr('height', height)
    .attr(
        'transform',
        `translate(${margin.left}, ${margin.top})`,
    );

let crimeData;
let hardshipData;
let totalCrimes;
let avgCrime;
let avgHardship;
let commArea;
let interestedCommunities;


const y = d3.scaleLinear()
    .domain([0, 100])
    .range([height, 0])

const xLabels = ["% of Crime Maximum", "Hardship Index (Lower is Better)"]

const x = d3.scaleBand(xLabels, [0, width])
    .padding(0.2)

// Update when the active Community Area changes
// Actions are pretty self explanatory based on selectAll() call contents
export function update(idx) {
    commArea = interestedCommunities[idx]

    const crimePercent = (crimeData[commArea] / 3771) * 100

    chart.selectAll(".crimeBar")
        .transition()
        .duration(400)
        .attr("y", _ => y(crimePercent))
        .attr("height", _ => height - y(crimePercent))

    chart.selectAll(".crimeBarText")
        .transition()
        .duration(400)
        .attr("y", _ => height - y(crimePercent) < 20 ? y(crimePercent) - 5 :
            crimePercent >= avgCrime + 3  && crimePercent <= avgCrime + 8 ? y((avgCrime / 2) - 2.5) : y(crimePercent) + 15)
        .attr("fill", _ => height - y(crimePercent) < 20 ? "black" : "white")
        .text(crimePercent.toFixed(1) + "%");

    chart.selectAll(".hardshipBar")
        .transition()
        .duration(400)
        .attr("y", _ => y(hardshipData[commArea]))
        .attr("height", _ => height - y(hardshipData[commArea]))

    chart.selectAll(".hardshipBarText")
        .transition()
        .duration(400)
        .attr("y", _ => height - y(hardshipData[commArea]) < 20 ? y(hardshipData[commArea]) - 5 : y(hardshipData[commArea]) + 15)
        .attr("fill", _ => height - y(hardshipData[commArea]) < 20 ? "black" : "white")
        .text(hardshipData[commArea].toFixed(0));

    chart.selectAll(".avgCrimeLine")
        .transition()
        .duration(390)
        .attr("stroke", y(avgCrime) > y(crimePercent) ? "white" : "#333")

    chart.selectAll(".avgHardshipLine")
        .transition()
        .duration(390)
        .attr("stroke", y(avgHardship) < hardshipData[commArea] ? "white" : "#333")

}

// Draw the chart
function drawChart() {
    // Map axis labels to values
    const data = {
        "% of Maximum Area Annual Crime": crimeData[commArea] / totalCrimes,
        "Hardship Index": hardshipData[commArea],
    }

    // Add axis
    chart.append("g")
        .attr("transform", `translate(0, ${height})`)
        .style("font-size", "12px")
        .call(d3.axisBottom(x))

    chart.append("g")
        .style("font-size", "12px")
        .call(d3.axisLeft(y).ticks(1))


    const crimePercent = (crimeData[commArea] / 3771) * 100

    // Draw crime bar
    chart.selectAll("crimeBar")
        .data(Object.values(data))
        .enter()
        .append("rect")
        .attr("class", "crimeBar")
        .attr("x", _ => x(xLabels[0]))
        .attr("y", _ => y(crimePercent))
        .attr("width", x.bandwidth())
        .attr("height", _ => height - y(crimePercent))
        .attr("fill", "#CA2E30")

    // Add crime bar value
    chart.selectAll("crimeBarText")
        .data(Object.values(data))
        .enter()
        .append("text")
        .attr("class", "crimeBarText")
        .attr("x", _ => x(xLabels[0]) + x.bandwidth() / 2)
        .attr("y", _ => height - y(crimePercent) < 20 ? y(crimePercent) - 5 :
            crimePercent >= avgCrime + 3  && crimePercent <= avgCrime + 8 ? y((avgCrime / 2) - 2.5) : y(crimePercent) + 15)
        .attr("text-anchor", "middle")
        .attr("font-size", "12px")
        .attr("fill", _ => height - y(crimePercent) < 20 ? "black" : "white")
        .text(crimePercent.toFixed(1) + "%");

    // Draw average crime line
    chart.append("line")
        .attr("class", "avgCrimeLine")
        .attr("x1", x(xLabels[0]))
        .attr("y1", y(avgCrime))
        .attr("x2", x(xLabels[0]) + x.bandwidth())
        .attr("y2", y(avgCrime))
        .attr("stroke", y(avgCrime) > y(crimePercent) ? "white" : "#333")
        .attr("stroke-width", 1)
        .attr("stroke-dasharray", "4,2")

    // Draw hardship bar
    chart.selectAll("hardshipBar")
        .data(Object.values(data))
        .enter()
        .append("rect")
        .attr("class", "hardshipBar")
        .attr("x", _ => x(xLabels[1]))
        .attr("y", _ => y(data["Hardship Index"]))
        .attr("width", x.bandwidth())
        .attr("height", _ => height - y(data["Hardship Index"]))
        .attr("fill", "#FA3E45")

    // Add value for hardship bar
    chart.selectAll("hardshipBarText")
        .data(Object.values(data))
        .enter()
        .append("text")
        .attr("class", "hardshipBarText")
        .attr("x", _ => x(xLabels[1]) + x.bandwidth() / 2)
        .attr("y", _ => height - y(data["Hardship Index"]) < 20 ? y(data["Hardship Index"]) - 5 : y(data["Hardship Index"]) + 15)
        .attr("text-anchor", "middle")
        .attr("font-size", "12px")
        .attr("fill", _ => height - y(data["Hardship Index"]) < 20 ? "black" : "white")
        .text(data["Hardship Index"].toFixed(0));


    // Add average hardship line
    chart.append("line")
        .attr("class", "avgHardshipLine")
        .attr("x1", x(xLabels[1]))
        .attr("y1", y(avgHardship))
        .attr("x2", x(xLabels[1]) + x.bandwidth())
        .attr("y2", y(avgHardship))
        .attr("stroke", y(avgHardship) > y(data["Hardship Index"]) ? "white" : "#333")
        .attr("stroke-width", 1)
        .attr("stroke-dasharray", "4,2");

}

export function hardship_comparison(interestedCommunityArr, dataRootURL) {

    const dataRoot = dataRootURL
    interestedCommunities = interestedCommunityArr

    d3.json(String.prototype.concat(dataRoot, "crime/crime-data-yearly.json"))
        .then(loadedCrimeData => {
            crimeData = loadedCrimeData["2023-01-01"]
            totalCrimes = d3.sum(
                Object.values(crimeData)
            )
            avgCrime = ((totalCrimes / 77) / 3771) * 100;

            d3.json(String.prototype.concat(dataRoot, "socioeconomic/socioeconomic_indicators.json"))
                .then(loadedHardshipData => {
                    hardshipData = loadedHardshipData
                    avgHardship = d3.sum(
                        Object.values(hardshipData)) / 77;

                    commArea = interestedCommunities[0]
                    drawChart()
                })

        });

}

// hardship_comparison(8);
