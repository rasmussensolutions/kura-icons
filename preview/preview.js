const $ = selector => document.querySelector(selector);
const theme = $("#theme");
const search = $("input[type=search]");
const sizes = [...document.querySelectorAll("#sizes button")];
const dialog = $("dialog");
const gallery = $("#icons");
const stroke = $("#stroke");
const opacity = $("#opacity");
const color = $("#color");
const weights = Object.keys(widths);
const labels = { all: "All weights", thin: "Thin", light: "Light", regular: "Regular", bold: "Bold", fill: "Filled", duotone: "Duotone" };
let size = 32;
let selected = "all";
let secondaryColor = "currentColor";

function setTheme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  theme.setAttribute("aria-pressed", String(dark));
  if (secondaryColor === "currentColor") color.value = dark ? "#f9f8f6" : "#181716";
}
setTheme(matchMedia("(prefers-color-scheme: dark)").matches);
theme.onclick = () => setTheme(!document.documentElement.classList.contains("dark"));


function settings(weight) {
  const custom = selected === weight;
  return {
    width: custom && weight !== "fill" ? Number(stroke.value) : widths[weight],
    tint: custom && weight === "duotone" ? secondaryColor : "currentColor",
    alpha: custom && weight === "duotone" ? Number(opacity.value) / 100 : defaultOpacity,
  };
}

function artwork(icon, weight, px) {
  const { width, tint, alpha } = settings(weight);
  const svg = icon.variants[weight].svg
    .replace('width="20" height="20"', `width="${px}" height="${px}"`)
    .replace(/stroke-width="[^"]+"/, `stroke-width="${width}"`);
  if (weight !== "duotone") return svg;
  return svg.replace(/<path [^>]+>/, layer => layer
    .replace("currentColor", tint)
    .replace(/opacity="[^"]+"/, `opacity="${alpha}"`));
}

function inspect(icon, weight) {
  const svg = artwork(icon, weight, size);
  const { width, tint, alpha } = settings(weight);
  const props = [`size={${size}}`, `weight="${weight}"`];
  if (width !== widths[weight]) props.push(`strokeWidth={${width}}`);
  if (tint !== "currentColor") props.push(`secondaryColor="${tint}"`);
  if (alpha !== defaultOpacity) props.push(`secondaryOpacity={${alpha}}`);
  const jsx = `<${icon.name} ${props.join(" ")} />`;
  $("#status").textContent = "";
  $("#name").textContent = icon.name;
  $("#variant").textContent = labels[weight] + " · " + size + " px";
  $("#sample").innerHTML = [16, 32, 88].map(px => artwork(icon, weight, px)).join("");
  $("#copy").onclick = () => copy(svg);
  $("#react").onclick = () => copy(jsx);
  $("#save").href = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  $("#save").download = icon.variants[weight].id + ".svg";
  dialog.showModal();
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    $("#status").textContent = "Copied";
  } catch {
    $("#status").textContent = "Clipboard unavailable. Select and copy the text below.";
    const manual = document.createElement("textarea");
    manual.value = text;
    manual.setAttribute("aria-label", "Copy manually");
    $("#status").append(document.createElement("br"), manual);
    manual.select();
  }
}


function tile(icon, weight) {
  const button = document.createElement("button");
  button.innerHTML = artwork(icon, weight, size);
  button.onclick = () => inspect(icon, weight);
  if (selected === "all") {
    button.title = icon.name + " · " + labels[weight];
    button.setAttribute("aria-label", button.title);
  } else {
    button.className = "tile";
    const label = document.createElement("span");
    label.textContent = icon.name;
    button.append(label);
  }
  return button;
}

function render() {
  const term = search.value.toLowerCase().trim();
  const matches = icons.filter(icon =>
    [icon.name, icon.slug.replaceAll("-", " "), icon.slug, ...icon.tags]
      .some(word => word.toLowerCase().includes(term))
  );
  $("output[for=stroke]").textContent = stroke.value;
  $("output[for=opacity]").textContent = opacity.value + "%";
  $("#empty").hidden = matches.length > 0;
  gallery.classList.toggle("compare", selected === "all");
  gallery.replaceChildren();
  if (!matches.length) return;
  if (selected !== "all") {
    gallery.append(...matches.map(icon => tile(icon, selected)));
    return;
  }
  for (const weight of weights) {
    const group = document.createElement("section");
    group.className = "family";
    group.innerHTML = "<h2>" + labels[weight] + "</h2><div class='samples'></div>";
    group.lastElementChild.append(...matches.map(icon => tile(icon, weight)));
    gallery.append(group);
  }
}

function selectWeight(weight) {
  selected = weight;
  for (const button of $("#weights").children) {
    button.setAttribute("aria-pressed", String(button.value === weight));
  }
  $("#tuning").hidden = weight === "all" || weight === "fill";
  $("#tint").hidden = weight !== "duotone";
  stroke.value = widths[weight] ?? widths.regular;
  opacity.value = defaultOpacity * 100;
  secondaryColor = "currentColor";
  setTheme(document.documentElement.classList.contains("dark"));
  render();
}

for (const weight of ["all", ...weights]) {
  const button = document.createElement("button");
  button.textContent = labels[weight];
  button.value = weight;
  button.onclick = () => selectWeight(weight);
  $("#weights").append(button);
}

for (const button of sizes) {
  button.setAttribute("aria-label", button.textContent + " pixels");
  button.onclick = () => {
    size = Number(button.textContent);
    sizes.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    render();
  };
}
$("#close").onclick = () => dialog.close();
$(".search").insertAdjacentHTML("afterbegin", icons.find(icon => icon.slug === "search").variants.regular.svg);
color.oninput = () => {
  secondaryColor = color.value;
  render();
};
$("#reset").onclick = () => selectWeight(selected);
stroke.oninput = search.oninput = opacity.oninput = render;
selectWeight("all");
