let dataRoot;
let crimeData;
let commArea;
let interestedCommunities;
let dataDomain;

const margin = {
    top: 25,
    bottom: 50,
    left: 50,
    right: 50,
};

const svgWidth = 600;
const svgHeight = 200;

const width = svgWidth - margin.left - margin.right;
const height = svgHeight - margin.top - margin.bottom;

const svg = d3
    .select('#crime-slope-chart')
    .append('svg')
    .attr('width', svgWidth)
    .attr('height', svgHeight);

const chart = svg
    .append('g')
    .attr('width', width)
    .attr('height', height)
    .attr(
        'transform',
        `translate(${margin.left}, ${margin.top})`,
    );

const xLabels = ["2012", "2023"];

// Update chart when active Community Area changes
export function update(idx) {

    commArea = interestedCommunities[idx]

    const data = [
        crimeData["2012-01-01"][commArea],
        crimeData["2023-01-01"][commArea]
    ];

    const x = d3.scalePoint()
        .domain(xLabels)
        .range([0, width])

    const y = d3.scaleLinear()
        .domain(dataDomain)
        .range([height, 0]);

    const line = d3.line()
        .x((d, i) => x(xLabels[i]))
        .y(d => y(d));

    chart.selectAll("#slope-line")
        .datum(data)
        .transition()
        .duration(410)
        .attr("d", line)

    chart.selectAll("#y-left")
        .transition()
        .duration(400)
        .call(d3.axisLeft(y).tickValues([data[0]]).tickFormat(d3.format("d")).tickSize(0));

    chart.selectAll("#y-right")
        .transition()
        .duration(400)
        .call(d3.axisRight(y).tickValues([data[1]]).tickFormat(d3.format("d")).tickSize(0));

}

// Draw the initial chart
function drawChart() {
    const xLabels = ["2012", "2023"];
    const data = [
        crimeData["2012-01-01"][commArea],
        crimeData["2023-01-01"][commArea]
    ];

    console.log(crimeData["2012-01-01"])

    const x = d3.scalePoint()
        .domain(xLabels)
        .range([0, width])
        // .padding(0.1);

    const y = d3.scaleLinear()
        .domain(dataDomain)
        .range([height, 0]);

    const line = d3.line()
        .x((d, i) => x(xLabels[i]))
        .y(d => y(d));

    chart.append("path")
        .datum(data)
        .attr("id", "slope-line")
        .attr("fill", "none")
        .attr("stroke", "#3691F5")
        .attr("stroke-width", "2px")
        .attr("d", line);

    chart.append("g")
        .attr("transform", `translate(0, ${height})`)
        .style("font-size", "12px")
        .style("opacity", "0.80")
        .call(d3.axisBottom(x).tickSize(0).tickPadding(10))
        .select(".domain").remove();

    chart.append("g")
        .attr("id", "y-left")
        .attr("transform", `translate(${x("2012")}, 0)`)
        .style("font-size", "12px")
        .style("opacity", "0.75")
        .call(d3.axisLeft(y).tickValues([data[0]]).tickFormat(d3.format("d")).tickSize(0));

    chart.append("g")
        .attr("id", "y-right")
        .attr("transform", `translate(${x("2023")}, 0)`)
        .style("opacity", "0.75")
        .style("font-size", "12px")
        .call(d3.axisRight(y).tickValues([data[1]]).tickFormat(d3.format("d")).tickSize(0));

    chart.append("text")
        .attr("id", "slope-title")
        .attr("transform", `translate(${width / 2}, ${height + 15})`)
        .attr("text-anchor", "middle")
        .style("font-size", "12px")
        .text("Change in Crime Count")
}


// Initialize the chart
export function slope_crime_diff(interestedCommunityArr, dataRootURL) {
    dataRoot = dataRootURL;
    interestedCommunities = interestedCommunityArr
    commArea = interestedCommunities[0];


    console.log("slope_crime_diff")
    console.log(interestedCommunityArr)

    d3.json(String.prototype.concat(dataRoot, "crime/crime-data-yearly.json"))
        .then(loadedCrimeData => {
            crimeData = loadedCrimeData;

            const vals2012 = Object.values(crimeData["2012-01-01"])
            const vals2023 = Object.values(crimeData["2023-01-01"])

            const vals = vals2012.concat(vals2023)

            dataDomain = d3.extent(vals)

            console.log(`dataDomain: ${dataDomain}`)

            drawChart();
        });
}

