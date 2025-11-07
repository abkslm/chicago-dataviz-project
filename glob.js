import * as crimeMap from "./viz/crime_map.js";
import * as hardshipComparison from "./viz/hardship_comparison.js"
import * as slopeCrimeDiff from "./viz/slope_crime_diff.js"
import * as crimeTimeSeries from "./viz/crime_time_series.js"

const dataRoot = "https://portfolio.abkslm.com/viz/chicago-crime-socioeconomic/data/"
// The Loop: 0, Lincoln Park: 1, West Town: 2, Humboldt Park: 3, West Englewood: 4, Bridgeport: 5, West GFP: 6
const interestedCommunities = [32, 7, 24, 23, 67, 60, 26]
let interestedCommunityIdx = 0;

// Scrollama Setup
var $container = d3.select("#scroll")
var $graphic = $container.select(".scroll_graphic")
var $chart = $graphic.select(".crime-map-container")
var $text = $container.select(".scroll_text")
var $step = $text.selectAll(".step")

var scroller = scrollama();


// Required by Scrollama
function handleResize() {
    var stepHeight = Math.floor(window.innerHeight * 0.90)
    $step.style("height", stepHeight + "px");

    var bodyWidth = d3.select("body").node().offsetWidth

    $graphic
        .style("height", window.innerHeight + "px")

    var chartMargin = 32;
    var textWidth = $text.node().offsetWidth
    var chartWidth = $graphic.node().offsetWidth - textWidth - chartMargin
    var chartHeight = Math.floor(window.innerHeight / 2)

    $chart
        .style("width", chartWidth + "px")
        .style("height", chartHeight + "px")

    scroller.resize()
}

// Required by Scrollama
function handleStepEnter(response) {
    $step.classed("is-active", function (d, i) {
        return i === response.index
    })
    interestedCommunityIdx = response.index
    crimeMap.update(interestedCommunityIdx)
    hardshipComparison.update(interestedCommunityIdx)
    slopeCrimeDiff.update(interestedCommunityIdx)

}

// Used to determine whether line chart should be redrawn.
function handleStepExit(response) {

    console.log(response)

    let direction = response.direction
    interestedCommunityIdx = response.index

    console.log(`Exit triggered for community idx: ${interestedCommunityIdx}\nDirection: ${direction}`)

    console.log(`End of commAreas: ${interestedCommunities.length - 1}`)

    if (interestedCommunityIdx === interestedCommunities.length - 1 && direction === "down") {
        console.log("Final step, going down. Triggered crimeTimeSeries redraw.")
        crimeTimeSeries.redraw()
    }
}

// Initialize charts and set up Scrollama
function init() {

    crimeMap.crime_map(interestedCommunities, dataRoot)
    hardshipComparison.hardship_comparison(interestedCommunities, dataRoot)
    slopeCrimeDiff.slope_crime_diff(interestedCommunities, dataRoot)
    crimeTimeSeries.crime_time_series(dataRoot)


    handleResize()

    scroller
        .setup({
            graphic: ".scroll_graphic",
            text: ".scroll_text",
            step: ".scroll_text .step",
            offset: 0.75,
            debug: false,
        })
        .onStepEnter(handleStepEnter)
        .onStepExit(handleStepExit)

    window.addEventListener("resize", handleResize);

}

init();
