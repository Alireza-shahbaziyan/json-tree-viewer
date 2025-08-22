import * as d3 from "d3";
import { renderNavbar } from "./components/navbar";

const btn = document.getElementById("render-btn");
const textarea = document.getElementById("json-input");
const container = document.getElementById("tree-container");
const navbar = renderNavbar("https://github.com/Alireza-shahbaziyan/json-tree-viewer"); // 🔗 آدرس GitHub خودت
document.body.prepend(navbar);


btn.addEventListener("click", () => {
  try {
    const data = JSON.parse(textarea.value);
    renderTree(data);
  } catch (e) {
    alert("❌ JSON نامعتبر است");
  }
});

function renderTree(json) {
  container.innerHTML = "";

  const width = container.clientWidth || 800;
  const dx = 40;
  const dy = 220; 

 
  const tree = d3
    .tree()
    .nodeSize([dx, dy])
    .separation((a, b) => (a.parent == b.parent ? 1 : 1.5));

  const root = d3.hierarchy(jsonify(json));
  root.x0 = 0;
  root.y0 = 0;

  const diagonal = d3
    .linkHorizontal()
    .x((d) => d.y)
    .y((d) => d.x);

  const svg = d3
    .select(container)
    .append("svg")
    .attr("width", width)
    .attr("height", 600)
    .style("font", "12px sans-serif")
    .style("user-select", "none");

  
  const gMain = svg.append("g");

  // Zoom behavior
  svg.call(
    d3
      .zoom()
      .scaleExtent([0.2, 3]) 
      .on("zoom", (event) => {
        gMain.attr("transform", event.transform);
      })
  );

  const gLink = gMain
    .append("g")
    .attr("fill", "none")
    .attr("stroke", "#555")
    .attr("stroke-opacity", 0.4)
    .attr("stroke-width", 1.5);

  const gNode = gMain.append("g").attr("cursor", "pointer");

  function update(source) {
    const nodes = root.descendants().reverse();
    const links = root.links();

    tree(root);

    let left = root;
    let right = root;
    root.eachBefore((n) => {
      if (n.x < left.x) left = n;
      if (n.x > right.x) right = n;
    });

    const node = gNode.selectAll("g").data(nodes, (d) => d.id || (d.id = ++i));

    const nodeEnter = node
      .enter()
      .append("g")
      .attr("transform", (d) => `translate(${source.y0},${source.x0})`)
      .on("click", (_, d) => {
        d.children = d.children ? null : d._children;
        update(d);
      });

    nodeEnter
      .append("circle")
      .attr("r", 1e-6)
      .attr("fill", (d) => (d._children ? "#4f46e5" : "#34d399"))
      .attr("stroke-width", 1.5);

    nodeEnter
      .append("text")
      .attr("dy", "0.31em")
      .attr("x", (d) => (d._children ? -12 : 12))
      .attr("text-anchor", (d) => (d._children ? "end" : "start"))
      .text((d) => d.data.name)
      .clone(true)
      .lower()
      .attr("stroke", "white");

    const nodeUpdate = nodeEnter.merge(node);

    nodeUpdate
      .transition()
      .duration(500)
      .attr("transform", (d) => `translate(${d.y},${d.x})`);

    nodeUpdate
      .select("circle")
      .transition()
      .duration(500)
      .attr("r", 6)
      .attr("fill", (d) => (d._children ? "#4f46e5" : "#34d399"));

    const nodeExit = node
      .exit()
      .transition()
      .duration(500)
      .attr("transform", (d) => `translate(${source.y},${source.x})`)
      .remove();

    nodeExit.select("circle").attr("r", 1e-6);

    gLink
      .selectAll("path")
      .data(links, (d) => d.target.id)
      .join(
        (enter) =>
          enter
            .append("path")
            .attr("d", (d) => {
              const o = { x: source.x0, y: source.y0 };
              return diagonal({ source: o, target: o });
            }),
        (update) => update,
        (exit) =>
          exit
            .transition()
            .duration(500)
            .attr("d", (d) => {
              const o = { x: source.x, y: source.y };
              return diagonal({ source: o, target: o });
            })
            .remove()
      )
      .transition()
      .duration(500)
      .attr("d", diagonal);

    root.eachBefore((d) => {
      d.x0 = d.x;
      d.y0 = d.y;
    });
  }

  let i = 0;
  root.each((d) => {
    d._children = d.children;
    if (d.depth && d.depth > 1) d.children = null;
  });

  update(root);
}

function jsonify(obj, key = "root") {
  if (typeof obj !== "object" || obj === null) {
    return { name: `${key}: ${obj}` };
  }
  if (Array.isArray(obj)) {
    return { name: key, children: obj.map((v, i) => jsonify(v, i)) };
  }
  return {
    name: key,
    children: Object.entries(obj).map(([k, v]) => jsonify(v, k)),
  };
}
