// Keep the documentation small and readable as the catalog grows.
export function specimen(icons, weights) {
  const samples = icons.slice(0, 10);
  const labels = { thin: "Thin", light: "Light", regular: "Regular", bold: "Bold", fill: "Filled", duotone: "Duotone" };
  const rows = weights.map((weight, i) => {
    const drawings = samples.map(({ variants }, column) => {
      const x = 134 + column * 82;
      return variants[weight].svg.replace('width="20" height="20"', `x="${x}" y="17" width="36" height="36"`);
    });
    return `  <g transform="translate(0 ${18 + i * 70})">
    ${i ? '<path d="M28 0H912" stroke="#e3e1de"/>\n    ' : ""}<text x="30" y="40">${labels[weight]}</text>
    ${drawings.join("\n    ")}
  </g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 940 456" width="940" height="456" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="16" fill="#595651" color="#191817">
  <title>Kura Soft · Six weights</title>
  <rect width="940" height="456" rx="22" fill="#f8f7f5"/>
${rows.join("\n")}
</svg>
`;
}
