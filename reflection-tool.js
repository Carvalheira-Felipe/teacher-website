(() => {
  const root = document.getElementById("reflection-tool");
  if (!root || !window.coordinateGeometry) return;

  const svg = root.querySelector(".transform-canvas");
  const grid = root.querySelector('[data-role="reflection-grid"]');
  const axes = root.querySelector('[data-role="reflection-axes"]');
  const reflectionLineGroup = root.querySelector('[data-role="reflection-line"]');
  const connectors = root.querySelector('[data-role="reflection-connectors"]');
  const shapes = root.querySelector('[data-role="reflection-shapes"]');
  const lineSelect = root.querySelector("#reflection-line");
  const ruleOutput = root.querySelector("#reflection-rule");
  const coordinateList = root.querySelector("#reflection-coordinates");
  const status = root.querySelector("#reflection-status");
  const resetButton = root.querySelector("#reflection-reset");

  const SVG_NS = "http://www.w3.org/2000/svg";
  const SIZE = 640;
  const ORIGIN = SIZE / 2;
  const EXTENT = 6;
  const UNIT = 36;
  const vertices = [
    { x: -3, y: -1, name: "A" },
    { x: -1, y: 3, name: "B" },
    { x: 2, y: 2, name: "C" },
    { x: 3, y: -2, name: "D" }
  ];
  const lineDetails = {
    "x-axis": { name: "x-axis", rule: "(x, y) → (x, −y)", first: { x: -EXTENT, y: 0 }, last: { x: EXTENT, y: 0 }, label: "x-axis", labelPoint: { x: EXTENT, y: 0 } },
    "y-axis": { name: "y-axis", rule: "(x, y) → (−x, y)", first: { x: 0, y: -EXTENT }, last: { x: 0, y: EXTENT }, label: "y-axis", labelPoint: { x: 0, y: EXTENT } },
    "y=x": { name: "y = x", rule: "(x, y) → (y, x)", first: { x: -EXTENT, y: -EXTENT }, last: { x: EXTENT, y: EXTENT }, label: "y = x", labelPoint: { x: EXTENT, y: EXTENT } },
    "y=-x": { name: "y = −x", rule: "(x, y) → (−y, −x)", first: { x: -EXTENT, y: EXTENT }, last: { x: EXTENT, y: -EXTENT }, label: "y = −x", labelPoint: { x: EXTENT, y: -EXTENT } }
  };

  function element(name, attributes = {}) {
    const node = document.createElementNS(SVG_NS, name);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
    return node;
  }

  function screenPoint(point) {
    return { x: ORIGIN + point.x * UNIT, y: ORIGIN - point.y * UNIT };
  }

  function formatNumber(value) {
    const rounded = Number(value.toFixed(2));
    return Object.is(rounded, -0) ? "0" : String(rounded);
  }

  function drawGrid() {
    grid.replaceChildren();
    axes.replaceChildren();

    for (let value = -EXTENT; value <= EXTENT; value += 1) {
      const verticalTop = screenPoint({ x: value, y: EXTENT });
      const verticalBottom = screenPoint({ x: value, y: -EXTENT });
      const horizontalLeft = screenPoint({ x: -EXTENT, y: value });
      const horizontalRight = screenPoint({ x: EXTENT, y: value });
      const isMajor = value % 2 === 0;
      grid.append(
        element("line", { x1: verticalTop.x, y1: verticalTop.y, x2: verticalBottom.x, y2: verticalBottom.y, class: `transform-grid-line${isMajor ? " major" : ""}` }),
        element("line", { x1: horizontalLeft.x, y1: horizontalLeft.y, x2: horizontalRight.x, y2: horizontalRight.y, class: `transform-grid-line${isMajor ? " major" : ""}` })
      );
    }

    const left = screenPoint({ x: -EXTENT, y: 0 });
    const right = screenPoint({ x: EXTENT, y: 0 });
    const top = screenPoint({ x: 0, y: EXTENT });
    const bottom = screenPoint({ x: 0, y: -EXTENT });
    axes.append(
      element("line", { x1: left.x, y1: left.y, x2: right.x, y2: right.y, class: "transform-coordinate-axis" }),
      element("line", { x1: top.x, y1: top.y, x2: bottom.x, y2: bottom.y, class: "transform-coordinate-axis" })
    );

    for (let value = -EXTENT; value <= EXTENT; value += 2) {
      if (value === 0) continue;
      const xPoint = screenPoint({ x: value, y: 0 });
      const yPoint = screenPoint({ x: 0, y: value });
      const xLabel = element("text", { x: xPoint.x, y: xPoint.y + 20, class: "transform-grid-label", "text-anchor": "middle" });
      const yLabel = element("text", { x: yPoint.x - 9, y: yPoint.y + 4, class: "transform-grid-label", "text-anchor": "end" });
      xLabel.textContent = String(value);
      yLabel.textContent = String(value);
      axes.append(xLabel, yLabel);
    }

    const zero = screenPoint({ x: 0, y: 0 });
    const zeroLabel = element("text", { x: zero.x - 8, y: zero.y + 18, class: "transform-grid-label", "text-anchor": "end" });
    const xLabel = element("text", { x: right.x - 8, y: right.y - 9, class: "transform-axis-label", "text-anchor": "end" });
    const yLabel = element("text", { x: top.x + 10, y: top.y + 16, class: "transform-axis-label" });
    zeroLabel.textContent = "0";
    xLabel.textContent = "x";
    yLabel.textContent = "y";
    axes.append(zeroLabel, xLabel, yLabel);
  }

  function drawReflectionLine(line) {
    reflectionLineGroup.replaceChildren();
    const details = lineDetails[line];
    const first = screenPoint(details.first);
    const last = screenPoint(details.last);
    reflectionLineGroup.append(element("line", {
      x1: first.x,
      y1: first.y,
      x2: last.x,
      y2: last.y,
      class: "reflection-mirror-line"
    }));
    const labelPoint = screenPoint(details.labelPoint);
    const label = element("text", {
      x: labelPoint.x - 8,
      y: labelPoint.y - 10,
      class: "reflection-line-label",
      "text-anchor": "end"
    });
    label.textContent = details.label;
    reflectionLineGroup.append(label);
  }

  function drawPolygon(group, points, className) {
    const coordinates = points.map((point) => {
      const screen = screenPoint(point);
      return `${screen.x},${screen.y}`;
    }).join(" ");
    group.append(element("polygon", { points: coordinates, class: className }));
  }

  function drawMarkers(group, points, className, suffix = "") {
    points.forEach((point) => {
      const screen = screenPoint(point);
      group.append(element("circle", { cx: screen.x, cy: screen.y, r: 5.5, class: `${className}-marker` }));
      const label = element("text", { x: screen.x + 9, y: screen.y - 9, class: `${className}-label` });
      label.textContent = `${point.name}${suffix}`;
      group.append(label);
    });
  }

  function drawConnectors(original, image, line) {
    connectors.replaceChildren();
    original.forEach((point, index) => {
      const target = image[index];
      const start = screenPoint(point);
      const end = screenPoint(target);
      const foot = screenPoint(window.coordinateGeometry.reflectionFoot(point, line));
      connectors.append(
        element("line", { x1: start.x, y1: start.y, x2: end.x, y2: end.y, class: "reflection-correspondence" }),
        element("circle", { cx: foot.x, cy: foot.y, r: 3.5, class: "reflection-foot-marker" })
      );
    });
  }

  function render() {
    const line = lineSelect.value;
    const details = lineDetails[line];
    const image = vertices.map((point) => window.coordinateGeometry.reflectPoint(point, line));

    const renderedWidth = svg.getBoundingClientRect().width;
    if (renderedWidth > 0) svg.style.setProperty("--transform-text-scale", String(SIZE / renderedWidth));

    drawGrid();
    drawReflectionLine(line);
    connectors.replaceChildren();
    shapes.replaceChildren();
    drawConnectors(vertices, image, line);
    drawPolygon(shapes, vertices, "transform-original-shape");
    drawPolygon(shapes, image, "transform-image-shape");
    drawMarkers(shapes, vertices, "transform-original");
    drawMarkers(shapes, image, "transform-image", "′");

    ruleOutput.value = `Rule: ${details.rule}`;
    ruleOutput.textContent = ruleOutput.value;
    coordinateList.replaceChildren();
    let distancesMatch = true;
    vertices.forEach((point, index) => {
      const target = image[index];
      const originalDistance = window.coordinateGeometry.distanceToReflectionLine(point, line);
      const imageDistance = window.coordinateGeometry.distanceToReflectionLine(target, line);
      const item = document.createElement("li");
      item.textContent = `${point.name} (${point.x}, ${point.y}) → ${point.name}′ (${formatNumber(target.x)}, ${formatNumber(target.y)}); distance to ${details.name}: ${formatNumber(originalDistance)} for each point in the pair.`;
      coordinateList.append(item);
      if (Math.abs(originalDistance - imageDistance) > 1e-9) distancesMatch = false;
    });

    if (!coordinateList.children.length) status.textContent = "Choose a line of reflection to explore the figure.";
    else if (!distancesMatch) status.textContent = "Check the reflection calculation: corresponding distances should be equal.";
    else status.textContent = `Reflection across ${details.name}. Each point and its image are equally far from the line.`;
  }

  lineSelect.addEventListener("change", render);
  resetButton.addEventListener("click", () => {
    lineSelect.value = "x-axis";
    render();
    status.textContent = "Reflection reset to the x-axis.";
  });

  render();
})();
