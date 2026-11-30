(() => {
  const geometry = Object.freeze({
    translatePoint(point, horizontal, vertical) {
      return {
        x: point.x + horizontal,
        y: point.y + vertical,
        name: point.name
      };
    },

    reflectPoint(point, line) {
      switch (line) {
        case "x-axis":
          return { x: point.x, y: -point.y, name: point.name };
        case "y-axis":
          return { x: -point.x, y: point.y, name: point.name };
        case "y=x":
          return { x: point.y, y: point.x, name: point.name };
        case "y=-x":
          return { x: -point.y, y: -point.x, name: point.name };
        default:
          throw new RangeError(`Unsupported reflection line: ${line}`);
      }
    },

    reflectionFoot(point, line) {
      switch (line) {
        case "x-axis":
          return { x: point.x, y: 0 };
        case "y-axis":
          return { x: 0, y: point.y };
        case "y=x":
          return { x: (point.x + point.y) / 2, y: (point.x + point.y) / 2 };
        case "y=-x":
          return { x: (point.x - point.y) / 2, y: (point.y - point.x) / 2 };
        default:
          throw new RangeError(`Unsupported reflection line: ${line}`);
      }
    },

    distanceToReflectionLine(point, line) {
      switch (line) {
        case "x-axis":
          return Math.abs(point.y);
        case "y-axis":
          return Math.abs(point.x);
        case "y=x":
          return Math.abs(point.x - point.y) / Math.SQRT2;
        case "y=-x":
          return Math.abs(point.x + point.y) / Math.SQRT2;
        default:
          throw new RangeError(`Unsupported reflection line: ${line}`);
      }
    }
  });

  if (typeof window !== "undefined") window.coordinateGeometry = geometry;
  if (typeof module !== "undefined" && module.exports) module.exports = geometry;
})();
