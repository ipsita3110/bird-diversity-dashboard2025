function _1(md){return(
md`# Interactive Bird Species Explorer`
)}

function _2(md){return(
md`This interactive dashboard allows users to explore bird observation patterns across four ecologically diverse U.S. states (California, Texas, Illinois, and New York) during the May–October 2023 period.  
The visualization includes a choropleth map, a monthly heatmap, sparklines for species selection, and a dynamic multiline chart — all built using Observable Plot and D3.js.

Start by selecting a species or a state to filter the views and compare trends across time and geography.
`
)}

function _3(md){return(
md`### Loading the eBird Filtered Dataset

The dataset used here (\`eBird_data_agg.csv\`) is a pre-aggregated version of bird observation counts.  
Each row represents the total number of observations for a given species, state, and month.

**Columns:**
- \`COMMON NAME\`: Bird species
- \`STATE\`: U.S. state (CA, TX, IL, NY)
- \`MONTH\`: Month of observation
- \`OBSERVATION COUNT\`: Total sightings recorded
- \`MONTH_NUM\`: Numerical month (used for sorting)
`
)}

function _4(__query,FileAttachment,invalidation){return(
__query(FileAttachment("ebird_data_agg.csv"),{from:{table:"ebird_data_aggregated"},sort:[],slice:{to:null,from:null},filter:[],select:{columns:null}},invalidation)
)}

function _5(md){return(
md`### Data Preparation for Visualization

The dataset is first loaded from the attached CSV file and transformed into a format suitable for time-series and geographic analysis.  
Observation counts are aggregated by species, state, and month.

We also define a consistent month ordering to ensure charts follow a logical seasonal progression (May → October).
`
)}

function _eBirdData(FileAttachment){return(
FileAttachment("ebird_data_agg.csv").csv()
)}

function _monthOrder(){return(
["May", "Jun", "Jul", "Aug", "Sep", "Oct"]
)}

function _lineChartData(d3,eBirdData){return(
Array.from(
  d3.rollup(
    eBirdData.filter(d => d["OBSERVATION COUNT"] > 0),
    v => d3.sum(v, d => +d["OBSERVATION COUNT"]),
    d => d["COMMON NAME"],
    d => d["STATE"],
    d => d["MONTH"]
  ),
  ([species, regionMap]) =>
    Array.from(regionMap, ([state, monthMap]) =>
      Array.from(monthMap, ([month, count]) => ({
        species,
        state,
        month,
        count
      }))
    )
).flat(2)
)}

function _9(lineChartData){return(
lineChartData.filter(d => d.count < 10)
)}

function _yMin(d3,lineChartData){return(
d3.min(lineChartData, d => d.count)
)}

function _yMax(d3,lineChartData){return(
d3.max(lineChartData, d => d.count)
)}

function _12(lineChartData){return(
Array.from(new Set(lineChartData.map(d => d.species)))
)}

function _speciesGrouped(d3,sparklineData){return(
d3.group(sparklineData, d => d.species)
)}

function _d3(require){return(
require("d3@7")
)}

function _15(md){return(
md`### Multiline Chart

This line chart shows monthly trends in bird sightings across selected species and regions. Each line corresponds to a species; bands in the background represent Spring, Summer, and Fall.
`
)}

function _multiLineChart(Plot,monthOrder,yMin,yMax,d3,seasonRects,filteredLineData,selectedSpecies){return(
Plot.plot({
  marginLeft: 60,
  grid: true,
  x: { domain: monthOrder },// ensure consistent chronological order on the x-axis
  
  y: {   type: "log",
         domain:[yMin,yMax],
         label: "Observation Count"  ,
          nice: true},
  color: {
          type: "categorical",
          range: d3.schemeTableau10, // Colorblind-safe color palette
          legend: true,
          label: "Species"
       },
  marks: [ // Seasonal background bands
    Plot.rectX(seasonRects, {
      x1: "x1",
      x2: "x2",
      y1: yMin, 
      y2: yMax, 
      fill: "color",
      opacity: 0.5
}),
    // Season labels
    Plot.text(seasonRects, {
  x: d => d.x1,              // Start of season band
  text: d => d.season,       
  y: yMax,       
  fill: "black",             
  fontWeight: "bold",
  textAnchor: "start",      
  dx: 10                     
}),
     // Species line trends
    Plot.line(filteredLineData, {
  x: "month",
  y: "count",
  stroke: "species",
  strokeOpacity: d => selectedSpecies ? (d.species === selectedSpecies ? 1 : 0.5) : 0.8,
  strokeWidth: d => selectedSpecies ? (d.species === selectedSpecies ? 2.5 : 1) : 1,
  curve: "linear",
  title: d => `${d.species} in ${d.state.toUpperCase()}`,  // tooltip
})
,   // Dots for observations
    Plot.dot(filteredLineData, {
      x: "month",
      y: "count",
      fill: "species",
      opacity: d => selectedSpecies ? (d.species === selectedSpecies ? 1 : 0.4) : 1,
      title: d => `${d.species} in ${d.state.toUpperCase()} : ${d.count}`,
      tip: true // enables tooltip on hover
    }),
    
  ]
})
)}

function _17(html,selectedRegion,selectedSpecies){return(
html`<div style="font-size: 14px; margin-top: 10px;">
  <b>Region:</b> ${selectedRegion} | 
  <b>Species:</b> ${selectedSpecies ?? "All"}
</div>`
)}

function _18(html,sparklines,multiLineChart,selectedRegion,heatMap,regionMap){return(
html`<div style="display: flex; flex-direction: column; gap: 20px;">
  <div style="display: flex; gap: 20px;">
<!-- Sparklines: scrollable vertical panel -->
    <div style="flex: 0 0 150px; overflow-y: auto; height: 480px;">
      ${sparklines}
    </div>
 <!-- Multiline Chart -->
    <div style="flex: 1;">
      ${multiLineChart}
      <p style="font-size: 12px; color: gray; margin-top: 6px;">
        Showing top 10 species in ${selectedRegion}. Select a species to view individually.
      </p>
    </div>
  </div>
  <!-- Heatmap + Region map (bottom row) -->
  <div style="display: flex; gap: 20px;">
    <div style="flex: 1;">
    <p style="font-size: 14px; font-weight: bold; margin-bottom: 6px;">
      Showing bird observations for: ${selectedRegion}
    </p>
      ${heatMap}</div>
    <div style="flex: 1;">${regionMap}</div>
  
  </div>
</div>`
)}

function _19(md){return(
md`### Sparklines`
)}

function _speciesList(speciesGrouped){return(
Array.from(speciesGrouped.keys())
)}

function _sparklines(speciesGrouped,Plot,monthOrder,$0,selectedSpecies,html){return(
Array.from(speciesGrouped, ([species, values]) => {
  const spark = Plot.plot({  
      width: 120,
      height: 30,
      marginTop: 2,
      marginBottom: 2,
      marginLeft: 2,
      marginRight: 2,
      x: { domain: monthOrder, axis: null },
      y: { axis: null },
      marks: [
        Plot.line(values, {
          x: "month",
          y: "count"
        })
      ]}); 
  // Allow click interaction to select or deselect a species
  spark.style.cursor = "pointer";
  spark.onclick = () => { 
                 $0.value = (selectedSpecies === species) ? null : species;
            };
    
 // Wrap sparkline and label
  return html`<div style="margin: 6px; text-align: center;">
    <div style="font-size: 10px;">${species}</div>
    ${spark}
  </div>`;
})
)}

function _selectedSpecies(){return(
null
)}

function _topSpecies(d3,filteredRegionLineData){return(
Array.from(
  d3.rollup(
    filteredRegionLineData,
    v => d3.sum(v, d => d.count),
    d => d.species
  ),
  ([species, total]) => ({ species, total })
)
.sort((a, b) => d3.descending(a.total, b.total))
.slice(0, 10)
.map(d => d.species)
)}

function _sparklineData(d3,eBirdData){return(
Array.from(
  d3.rollup(
    eBirdData,
    v => d3.sum(v, d => +d["OBSERVATION COUNT"]),
    d => d["COMMON NAME"],
    d => d["MONTH"]
  ),
  ([species, monthMap]) =>
    Array.from(monthMap, ([month, count]) => ({ species, month, count }))
).flat()
)}

function _seasonRects(){return(
[
  { season: "Spring", x1: "May", x2: "Jun", color: "#d0f0c0" },  // Mint green
  { season: "Summer", x1: "Jun", x2: "Sep", color: "#fff176" },  // Bright yellow
  { season: "Fall",   x1: "Sep", x2: "Oct", color: "#ffcc80" }   // Orange
]
)}

function _26(md){return(
md`### Choropleth Map`
)}

function _mapData(selectedSpecies,eBirdData,d3)
{
  const species = selectedSpecies;
  const data = species
    ? eBirdData.filter(d => d["COMMON NAME"] === species)
    : eBirdData;

  return d3.rollups(
    data,
    v => d3.sum(v, d => d["OBSERVATION COUNT"]),
    d => d.STATE
  ).map(([state, count]) => ({ state, count }));
}


async function _usTopoJSON(d3){return(
await d3.json("https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json")
)}

function _states(topojson,usTopoJSON){return(
topojson.feature(usTopoJSON, usTopoJSON.objects.states).features
)}

function _mapFeatures(states,mapData){return(
states.map(d => {
  const stateName = d.properties.name;
  const data = mapData.find(s => s.state === stateName);
  return {
    ...d,
    properties: {
      ...d.properties,
      count: data ? data.count : 0
    }
  };
})
)}

function _regionMap(Plot,d3,mapFeatures){return(
Plot.plot({
  projection: "albers-usa",
  color: {
    type: "quantize",
    scheme: "greens",
    legend: true,
    tickFormat: d3.format(".2s"),
    label: "Observation Count"
  },
  marks: [
    Plot.geo(mapFeatures, {
      fill: d => d.properties.count,
      stroke: "black",
      //tip: d => `${d.properties.name}: ${d.properties.count} sightings`,
    
 
    })
  ]
})
)}

function _32(d3,regionMap,mapFeatures,$0)
{
  const paths = d3.select(regionMap).selectAll("path");

  // Rebind GeoJSON features to ensure 'd' is valid
  paths.data(mapFeatures);

  // Add click interaction
  paths.on("click", function (event, d) {
      if (!["California", "Texas", "Illinois", "New York"].includes(d.properties.name)) {
    return; // ignore invalid states
  }
    
    //console.log("Clicked state:", d.properties.name);
    $0.value = d.properties.name;
  });
}


function _selectedRegion(){return(
"All"
)}

function _filteredRegionLineData(lineChartData,selectedRegion){return(
lineChartData.filter(d =>
  selectedRegion === "All" || d.state === selectedRegion
)
)}

function _speciesExists(selectedSpecies,filteredRegionLineData){return(
selectedSpecies && filteredRegionLineData.some(d => d.species === selectedSpecies)
)}

function _filteredLineData(filteredRegionLineData,selectedSpecies,speciesExists,topSpecies){return(
filteredRegionLineData.filter(d =>
  selectedSpecies
    ? (speciesExists ? d.species === selectedSpecies || topSpecies.includes(d.species) : topSpecies.includes(d.species))
    : topSpecies.includes(d.species)
)
)}

function _37(lineChartData){return(
Array.from(new Set(lineChartData.map(d => d.state)))
)}

function _38(md){return(
md`### HeatMap`
)}

function _heatmapData(d3,eBirdData){return(
Array.from(
  d3.rollup(
    eBirdData,
    v => d3.sum(v, d => +d["OBSERVATION COUNT"]),
    d => d["COMMON NAME"],
    d => d["MONTH"]
  ),
  ([species, monthMap]) =>
    Array.from(monthMap, ([month, count]) => ({ species, month, count }))
).flat()
)}

function _filteredHeatmapData(d3,eBirdData,selectedRegion){return(
Array.from(
  d3.rollup(
    eBirdData.filter(d => selectedRegion === "All" || d.STATE === selectedRegion),
    v => d3.sum(v,d => +d["OBSERVATION COUNT"]),
    d => d["COMMON NAME"],
    d => d["MONTH"]
  ),
  ([species, monthMap]) =>
    Array.from(monthMap, ([month, count]) => ({ species, month, count }))
).flat()
)}

function _heatMap(Plot,monthOrder,filteredHeatmapData){return(
Plot.plot({
  marginLeft: 150,
  width: 600,
  height: 50 * 12,
  x: {
    domain: monthOrder,
    label: "Month"
  },
  y: {
    label: "Species"
  },
  color: {
    scheme: "blues",
    type: "threshold",
    domain: [1_000, 100_000, 1_000_000, 10_000_000],
    legend: true,
    label: "Observation Count"
  },
  marks: [
    Plot.cell(filteredHeatmapData, {
  x: "month",
  y: "species",
  fill: "count",
  title: d => `${d.species} in ${d.month}: ${d.count}`,
  tip: true,
  
})

  ]
})
)}

export default function define(runtime, observer) {
  const main = runtime.module();
  function toString() { return this.url; }
  const fileAttachments = new Map([
    ["ebird_data_agg.csv", {url: new URL("./files/7f373a44fb857dc8a091012be030deede5b570ae2205f648bb7c488b867876aec04624286038edeadcfdffa2201aaf162554a60da95f49bcdc1ee5d12668a0a4.csv", import.meta.url), mimeType: "text/csv", toString}]
  ]);
  main.builtin("FileAttachment", runtime.fileAttachments(name => fileAttachments.get(name)));
  main.variable(observer()).define(["md"], _1);
  main.variable(observer()).define(["md"], _2);
  main.variable(observer()).define(["md"], _3);
  main.variable(observer()).define(["__query","FileAttachment","invalidation"], _4);
  main.variable(observer()).define(["md"], _5);
  main.variable(observer("eBirdData")).define("eBirdData", ["FileAttachment"], _eBirdData);
  main.variable(observer("monthOrder")).define("monthOrder", _monthOrder);
  main.variable(observer("lineChartData")).define("lineChartData", ["d3","eBirdData"], _lineChartData);
  main.variable(observer()).define(["lineChartData"], _9);
  main.variable(observer("yMin")).define("yMin", ["d3","lineChartData"], _yMin);
  main.variable(observer("yMax")).define("yMax", ["d3","lineChartData"], _yMax);
  main.variable(observer()).define(["lineChartData"], _12);
  main.variable(observer("speciesGrouped")).define("speciesGrouped", ["d3","sparklineData"], _speciesGrouped);
  main.variable(observer("d3")).define("d3", ["require"], _d3);
  main.variable(observer()).define(["md"], _15);
  main.variable(observer("multiLineChart")).define("multiLineChart", ["Plot","monthOrder","yMin","yMax","d3","seasonRects","filteredLineData","selectedSpecies"], _multiLineChart);
  main.variable(observer()).define(["html","selectedRegion","selectedSpecies"], _17);
  main.variable(observer()).define(["html","sparklines","multiLineChart","selectedRegion","heatMap","regionMap"], _18);
  main.variable(observer()).define(["md"], _19);
  main.variable(observer("speciesList")).define("speciesList", ["speciesGrouped"], _speciesList);
  main.variable(observer("sparklines")).define("sparklines", ["speciesGrouped","Plot","monthOrder","mutable selectedSpecies","selectedSpecies","html"], _sparklines);
  main.define("initial selectedSpecies", _selectedSpecies);
  main.variable(observer("mutable selectedSpecies")).define("mutable selectedSpecies", ["Mutable", "initial selectedSpecies"], (M, _) => new M(_));
  main.variable(observer("selectedSpecies")).define("selectedSpecies", ["mutable selectedSpecies"], _ => _.generator);
  main.variable(observer("topSpecies")).define("topSpecies", ["d3","filteredRegionLineData"], _topSpecies);
  main.variable(observer("sparklineData")).define("sparklineData", ["d3","eBirdData"], _sparklineData);
  main.variable(observer("seasonRects")).define("seasonRects", _seasonRects);
  main.variable(observer()).define(["md"], _26);
  main.variable(observer("mapData")).define("mapData", ["selectedSpecies","eBirdData","d3"], _mapData);
  main.variable(observer("usTopoJSON")).define("usTopoJSON", ["d3"], _usTopoJSON);
  main.variable(observer("states")).define("states", ["topojson","usTopoJSON"], _states);
  main.variable(observer("mapFeatures")).define("mapFeatures", ["states","mapData"], _mapFeatures);
  main.variable(observer("regionMap")).define("regionMap", ["Plot","d3","mapFeatures"], _regionMap);
  main.variable(observer()).define(["d3","regionMap","mapFeatures","mutable selectedRegion"], _32);
  main.define("initial selectedRegion", _selectedRegion);
  main.variable(observer("mutable selectedRegion")).define("mutable selectedRegion", ["Mutable", "initial selectedRegion"], (M, _) => new M(_));
  main.variable(observer("selectedRegion")).define("selectedRegion", ["mutable selectedRegion"], _ => _.generator);
  main.variable(observer("filteredRegionLineData")).define("filteredRegionLineData", ["lineChartData","selectedRegion"], _filteredRegionLineData);
  main.variable(observer("speciesExists")).define("speciesExists", ["selectedSpecies","filteredRegionLineData"], _speciesExists);
  main.variable(observer("filteredLineData")).define("filteredLineData", ["filteredRegionLineData","selectedSpecies","speciesExists","topSpecies"], _filteredLineData);
  main.variable(observer()).define(["lineChartData"], _37);
  main.variable(observer()).define(["md"], _38);
  main.variable(observer("heatmapData")).define("heatmapData", ["d3","eBirdData"], _heatmapData);
  main.variable(observer("filteredHeatmapData")).define("filteredHeatmapData", ["d3","eBirdData","selectedRegion"], _filteredHeatmapData);
  main.variable(observer("heatMap")).define("heatMap", ["Plot","monthOrder","filteredHeatmapData"], _heatMap);
  return main;
}
