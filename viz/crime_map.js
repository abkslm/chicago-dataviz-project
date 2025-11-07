function getCrimeCount(date, area, crimeData) {
    return crimeData[date][area]
}

const margin = {
    top: 10,
    bottom: 15,
    left: 50,
    right: 50,
};

const svgWidth = 500;
const svgHeight = 700;

const svg = d3
    .select('#crime-map-container')
    .append('svg')
    .attr('width', svgWidth)
    .attr('height', svgHeight)
    .attr("transform", `translate(${margin.left}, ${margin.top})`)

let date = "2023-01-01";
let crimeData;
let commAreas;
let activeCommunity;
let interestedCommunities;
let crimeDataVals;

// Settings for active Community Area
const activeSettings = {
    "stroke-opacity": 1.0,
    "stroke-width": 3,
    "stroke-color": "#fff",
    "fill-opacity": 1.0,
}

// Settings for inactive Community Area
const inactiveSettings = {
    "stroke-opacity": 0.0,
    "stroke-width": 0.1,
    "stroke-color": "white",
    "fill-opacity": 1.0,
}

// Update the active community area
export function update(interestedCommunity) {
    d3.selectAll(".area").remove()
    activeCommunity = String(interestedCommunities[interestedCommunity]);
    drawMap(crimeData, commAreas)
}

// The following 4 functions determine whether active or inactive settings should be used
function strokeWidth(commAreaId) {
    if (activeCommunity === commAreaId) {
        return activeSettings["stroke-width"]
    } else {
        return inactiveSettings["stroke-width"]
    }
}

function strokeOpacity(commAreaId) {
    if (activeCommunity === commAreaId) {
        return activeSettings["stroke-opacity"]
    } else {
        return inactiveSettings["stroke-opacity"]
    }
}

function strokeColor(commAreaId) {
    if (activeCommunity === commAreaId) {
        return activeSettings["stroke-color"]
    } else {
        return inactiveSettings["stroke-color"]
    }
}

function fillOpacity(commAreaId) {
    if (activeCommunity === commAreaId) {
        return activeSettings["fill-opacity"]
    } else {
        return inactiveSettings["fill-opacity"]
    }
}

// Draw the initial map
function drawMap(crimeData, commAreas) {

    const color = d3.scaleSequential(
        d3.extent(crimeDataVals),
        d3.interpolateBlues
    );

    const projection = d3.geoMercator()
        .scale(72000)
        .center([-87.623177, 41.85003000])
        .translate([svgWidth / 1.5, svgHeight / 2]);

    const path = d3.geoPath()
        .projection(projection);

    svg.selectAll("area")
        .attr("class", "area")

    svg.append("g")
        .selectAll("area")
        .data(commAreas.features)
        .join("path")
        .attr("d", path)
        .attr("class", "area")
        .attr("stroke", d => strokeColor(d.properties.area_numbe))
        .attr("stroke-width", d => strokeWidth(d.properties.area_numbe))
        .attr("stroke-opacity", d => strokeOpacity(d.properties.area_numbe))
        .attr("fill", d => color(getCrimeCount(date, d.properties.area_numbe, crimeData)))
        .attr("fill-opacity", d => fillOpacity(d.properties.area_numbe))
        .style("stroke-linecap", "round")
        .append("title")
        .text(d => `${d.properties.community}`)

}

// Initialize the map
export function crime_map(interCommunitiesArr, dataRootURL) {

    const dataRoot = dataRootURL

    interestedCommunities = interCommunitiesArr
    activeCommunity = String(interestedCommunities[0])

    d3.json(String.prototype.concat(dataRoot, "chicago_community_areas.geojson"))
        .then(loadedCommAreas => {
            commAreas = loadedCommAreas

            d3.json(String.prototype.concat(dataRoot, "crime/crime-data-yearly.json"))
                .then(loadedCrimeData => {
                    crimeData = loadedCrimeData
                    crimeDataVals = Object.values(crimeData[date])
                    drawMap(crimeData, commAreas)

                })

        });

}

