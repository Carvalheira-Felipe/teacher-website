(() => {
  const root = document.getElementById("translation-tool");
  if (!root || !window.coordinateGeometry) return;

  const svg = root.querySelector(".transform-canvas");
  const grid = root.querySelector('[data-role="translation-grid"]');
  const axes = root.querySelector('[data-role="translation-axes"]');
  const vectors = root.querySelector('[data-role="translation-vectors"]');
  const shapes = root.querySelector('[data-role="translation-shapes"]');
  const horizontalSlider = root.querySelector("#translation-a");
  const verticalSlider = root.querySelector("#translation-b");
  const horizontalValue = root.querySelector("#translation-a-value");
  const verticalValue = root.querySelector("#translation-b-value");
  const ruleValue = root.querySelector("#translation-rule");
  const coordinateList = root.querySelector("#translation-coordinates");
  const status = root.querySelector("#translation-status");
  const resetButton = root.querySelector("#translation-reset");

  const SVG_NS = "http://www.w3.org/2000/svg";
  const SIZE = 640;
  const ORIGIN = SIZE / 2;
  const EXTENT = 14;
  const UNIT = 18;
  const points = [
    { x: -3, y: -2, name: "A" },
    { x: -1, y: -2, name: "B" },
    { x: -2, y: 1, name: "C" }
  ];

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
    zeroLabel.textContent = "0";
    const xLabel = element("text", { x: right.x - 8, y: right.y - 9, class: "transform-axis-label", "text-anchor": "end" });
    const yLabel = element("text", { x: top.x + 10, y: top.y + 16, class: "transform-axis-label" });
    xLabel.textContent = "x";
    yLabel.textContent = "y";
    axes.append(zeroLabel, xLabel, yLabel);
  }

  function drawPolygon(group, vertices, className) {
    const coordinates = vertices.map((point) => {
      const screen = screenPoint(point);
      return `${screen.x},${screen.y}`;
    }).join(" ");
    group.append(element("polygon", { points: coordinates, class: className }));
  }

  function drawMarkers(group, vertices, className, suffix = "") {
    vertices.forEach((point) => {
      const screen = screenPoint(point);
      group.append(element("circle", { cx: screen.x, cy: screen.y, r: 5.5, class: `${className}-marker` }));
      const label = element("text", { x: screen.x + 9, y: screen.y - 9, class: `${className}-label` });
      label.textContent = `${point.name}${suffix}`;
      group.append(label);
    });
  }

  function drawVectors(original, image) {
    vectors.replaceChildren();
    original.forEach((point, index) => {
      const target = image[index];
      if (point.x === target.x && point.y === target.y) return;
      const start = screenPoint(point);
      const end = screenPoint(target);
      vectors.append(element("line", {
        x1: start.x,
        y1: start.y,
        x2: end.x,
        y2: end.y,
        class: "translation-vector",
        "marker-end": "url(#translation-vector-arrow)"
      }));
    });
  }

  function render() {
    const horizontal = Number(horizontalSlider.value);
    const vertical = Number(verticalSlider.value);
    const image = points.map((point) => window.coordinateGeometry.translatePoint(point, horizontal, vertical));

    const renderedWidth = svg.getBoundingClientRect().width;
    if (renderedWidth > 0) svg.style.setProperty("--transform-text-scale", String(SIZE / renderedWidth));

    drawGrid();
    shapes.replaceChildren();
    drawVectors(points, image);
    drawPolygon(shapes, points, "transform-original-shape");
    drawPolygon(shapes, image, "transform-image-shape");
    drawMarkers(shapes, points, "transform-original");
    drawMarkers(shapes, image, "transform-image", "′");

    horizontalValue.value = String(horizontal);
    horizontalValue.textContent = String(horizontal);
    verticalValue.value = String(vertical);
    verticalValue.textContent = String(vertical);
    ruleValue.value = `(x, y) → (x ${horizontal < 0 ? "−" : "+"} ${Math.abs(horizontal)}, y ${vertical < 0 ? "−" : "+"} ${Math.abs(vertical)})`;
    ruleValue.textContent = ruleValue.value;

    coordinateList.replaceChildren();
    points.forEach((point, index) => {
      const target = image[index];
      const item = document.createElement("li");
      item.textContent = `${point.name} (${point.x}, ${point.y}) → ${point.name}′ (${formatNumber(target.x)}, ${formatNumber(target.y)})`;
      coordinateList.append(item);
    });

    status.textContent = `Translation vector: (${horizontal}, ${vertical}). Each vertex moves by this same vector.`;
  }

  horizontalSlider.addEventListener("input", render);
  verticalSlider.addEventListener("input", render);
  resetButton.addEventListener("click", () => {
    horizontalSlider.value = "0";
    verticalSlider.value = "0";
    render();
    status.textContent = "Translation reset to (0, 0). The image now coincides with the original figure.";
  });

  render();
})();
