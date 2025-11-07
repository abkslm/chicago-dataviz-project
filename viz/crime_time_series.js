let dataCsv;
let data

const margin = {
    top: 58,
    bottom: 25,
    left: 15,
    right: 50,
};

const svgWidth = 750;
const svgHeight = 700;

const width = svgWidth - margin.left - margin.right;
const height = svgHeight - margin.top - margin.bottom;

const svg = d3
    .select('#crime-time-series-container')
    .append('svg')
    .attr('width', svgWidth)
    .attr('height', svgHeight)
    .attr("transform", `translate(${margin.left}, ${margin.top})`)
    .attr("display", "block")
    .attr("margin", "auto");


// Draws the chart.
function drawChart() {


    const chart = svg
        .append('g')
        .attr('width', width)
        .attr('height', height)
        .attr("id", "crime_time_series_chart")
        .attr(
            'transform',
            `translate(${margin.left}, ${margin.top})`,
        );


    // Parse the date values
    const parseDate = d3.timeParse("%Y-%m-%d");

    // Convert data to a usable structure
    data = dataCsv.map(d => ({
        date: parseDate(d["Date"]),
        sum: +d["Sum"]
    }));

    // Set up the scales
    const xScale = d3.scaleTime()
        .domain(d3.extent(data, d => d.date))
        .range([0, width - 5]);

    const yScale = d3.scaleLinear()
        .domain([
            (d3.min(data, d => d.sum) - d3.min(data, d => d.sum) / 2),
            (d3.max(data, d => d.sum) + d3.max(data, d => d.sum) / 4)
        ])
        .range([height - 5, 0]);


    // Create the line generator
    const line = d3.line()
        .x(d => xScale(d.date))
        .y(d => yScale(d.sum))
        .curve(d3.curveMonotoneX)

    // Calculate average crime value across all months
    const average = d3.mean(data, d => d.sum);

    // Append average line
    chart.append("line")
        .attr("class", "crimeTimeSeriesAverage")
        .attr("x1", 0)
        .attr("y1", yScale(average))
        .attr("x2", width)
        .attr("y2", yScale(average))
        .attr("stroke", "lightgray")
        .attr("stroke-width", 1)
        .attr("stroke-dasharray", "5,5");

    // Add the line path
    const path = chart.append("path")
        .datum(data)
        .attr("class", "crimeTimeSeriesLine")
        .attr("fill", "none")
        .attr("stroke", "#3691F5")
        .attr("stroke-width", 2)
        .attr("stroke-linecap", "round")
        .attr("d", line);


    const totalLength = path.node().getTotalLength();
    path.attr("stroke-dasharray", totalLength + " " + totalLength)
        .attr("stroke-dashoffset", totalLength)
        .transition()
        .duration(1500)
        .ease(d3.easeCubicInOut)
        .attr("stroke-dashoffset", 0);


    // Add dots at each data point
    chart.selectAll(".timeCrimeSeriesDot")
        .data(data)
        .enter()
        .append("circle")
        .attr("class", "timeCrimeSeriesDot")
        .attr("cx", d => xScale(d.date))
        .attr("cy", d => yScale(d.sum))
        .attr("r", 4)
        .attr("fill", "#3691F5")
        .attr("stroke", "white")
        .attr("stroke-width", 2)


    // Add the x-axis
    chart.append("g")
        .attr("transform", `translate(0, ${height})`)
        .call(d3.axisBottom(xScale)
            .tickFormat(d => d3.timeFormat("%b.")(d).charAt(0).toUpperCase() + d3.timeFormat("%b.")(d).slice(1)))
        .attr("font-size", "12px")

    // Add the y-axis
    chart.append("g")
        .attr("transform", `translate(${width}, 0)`)
        .call(d3.axisRight(yScale).ticks(6))
        .attr("font-size", "12px")


}

// Re-draws chart when triggered
export function redraw() {
    svg.selectAll("#crime_time_series_chart").remove()
    drawChart()
}

// Initializes the chart
export function crime_time_series(dataRootURL) {

    const dataRoot = dataRootURL

    d3.csv(String.prototype.concat(dataRoot, "crime/crime-matrix-month-sum.csv"))
        .then(d => {
            data = {}
            dataCsv = d
            dataCsv["Date"] = d["Date"]
            dataCsv["Sum"] = +d["Sum"]
            drawChart()


        });

}

