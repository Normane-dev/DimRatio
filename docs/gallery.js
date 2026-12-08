"use strict";

const assets = "assets/case-gallery";
const labels = ["Front", "Right", "Back", "Left", "Top", "Bottom"];
const sweeps = [
  ["red-chair", "Red armchair", "Width"],
  ["wood-table", "Wood table", "Depth"],
  ["stone-lamp", "Stone table lamp", "Height"],
  ["wood-bookcase", "Wood bookcase", "Height"],
  ["white-stool", "White bar stool", "Height"],
  ["nailhead-bench", "Nailhead bench", "Depth",
    { Increase: [10, 20, 30, 40, 50], Decrease: [10, 20, 30, 40] }],
  ["drawer-cabinet", "White drawer cabinet", "Height",
    { Increase: [10, 20, 30, 50], Decrease: [10, 20, 30, 40] }],
];
// The Stage 29 orbit panels use the same 512px frame and these verified pixel rows.
const wideFrameRows = [300, 256, 211];
const external = [
  ["wood-table", "Wood table", "Depth +20%"],
  ["stone-lamp", "Stone table lamp", "Height +20%"],
  ["red-chair", "Red armchair", "Width +30%", {
    "Width −30%": ["width_m30", wideFrameRows],
    "Width +30%": ["width_p30", wideFrameRows],
    "Width +50%": ["width_p50", wideFrameRows],
  }],
  ["white-stool", "White bar stool", "Height −10%", {
    "Height −10%": ["height_m10", wideFrameRows],
    "Height +50%": ["height_p50", wideFrameRows],
  }],
];
const ablations = [
  ["white-stool", "White bar stool", "Height +40%"],
  ["globe-lamp", "Globe wall lamp", "Height −40%"],
  ["blue-sofa", "Blue sofa", "Depth +40%"],
  ["nailhead-bench-depth_p40", "Nailhead bench", "Depth +40%"],
  ["drawer-cabinet-height_m30", "White drawer cabinet", "Height −30%"],
];
const materials = [
  ["damask-ottoman", "Damask ottoman", "Width", "Specific print", 641,
    "The top view retains the floral medallion style, but individual motifs and spacing change."],
  ["geometric-pillow", "Geometric pillow", "Width", "Repeated pattern", 383,
    "The palette and lattice remain recognizable, while some links between motifs change."],
  ["plaid-pillow", "Plaid pillow", "Width", "Repeated pattern", 383,
    "The check pattern remains recognizable; individual bands need not align exactly with the reference."],
  ["velvet-sofa", "Green velvet sofa", "Width", "Complex texture", 383,
    "All three settings retain the main green tone and velvet appearance."],
  ["pine-table", "Reclaimed pine side table", "Width", "Complex texture", 641,
    "Wood grain remains visible, but its exact layout changes and some views show structural artifacts."],
  ["floral-canvas", "Floral canvas", "Width", "Specific print", 383,
    "The flowers remain recognizable. Preprocessing removes part of the pale printed ground, which the generator does not restore."],
];
const lettering = [
  ["space-heater", "Portable space heater", "Height", "Front wordmark", 383,
    "The wordmark is near the intended position below the grille, but its spelling is not accurate."],
  ["paper-shredder", "Paper shredder", "Width", "Top panel lettering", 383,
    "The top panel contains text and symbol shapes, but the original wordmark and warnings are not reliably readable."],
];
const appearanceDoses = {
  "damask-ottoman": [-50, -40, -30, -20, -10, 10, 20, 40, 50],
  "geometric-pillow": [-50, -40, -30, -20, -10, 10, 20, 30, 40, 50],
  "plaid-pillow": [-50, -30, -20, -10, 10, 20, 30, 50],
  "velvet-sofa": [-30, -20, -10, 10, 20, 30, 40, 50],
  "pine-table": [-20, 20],
  "floral-canvas": [-20, 20],
  "space-heater": [-50, -40, -30, -20, -10, 10, 20, 30, 40, 50],
  "paper-shredder": [-50, -40, -30, -20, -10, 10, 20, 30, 40, 50],
};

function element(tag, text, name) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (name) node.className = name;
  return node;
}

function button(text, action) {
  const node = element("button", text);
  node.type = "button";
  node.addEventListener("click", action);
  return node;
}

function board(kind) {
  const shell = element("div", "", "board-scroll");
  shell.tabIndex = 0;
  shell.setAttribute("role", "region");
  shell.setAttribute("aria-label", "Image comparison. Scroll horizontally on narrow screens.");
  const content = element("div", "", `${kind}-board`);
  shell.append(content);
  return { shell, content };
}

function columns(names) {
  const line = element("div", "", "board-row");
  const text = element("div", "", "board-cols");
  text.style.setProperty("--columns", names.length);
  text.append(...names.map(name => element("span", name)));
  line.append(element("span"), text);
  return line;
}

function picture(path, alt, width, height) {
  const img = element("img");
  img.src = path;
  img.alt = alt;
  img.width = width;
  img.height = height;
  img.loading = "lazy";
  return img;
}

function options(values, active, update) {
  const controls = element("div", "", "gallery-options");
  for (const value of values) {
    const control = button(value, () => {
      update(value);
      for (const item of controls.children) {
        item.setAttribute("aria-pressed", String(item === control));
      }
    });
    control.setAttribute("aria-pressed", String(value === active));
    controls.append(control);
  }
  return controls;
}

function carousel(target, cases, render) {
  const box = element("div", "", "gallery-box");
  const nav = element("div", "", "gallery-nav");
  const title = element("h4", "", "gallery-title");
  const body = element("div", "", "gallery-body");
  const content = element("div");
  let index = 0;
  const show = () => {
    const item = cases[index];
    title.replaceChildren(document.createTextNode(item[1]),
      element("span", `Case ${index + 1} of ${cases.length}`, "case-position"));
    content.replaceChildren(render(item));
  };
  const move = step => {
    index = (index + step + cases.length) % cases.length;
    show();
  };
  title.setAttribute("aria-live", "polite");
  const arrowButton = (label, arrow, step) => {
    const control = button("", () => move(step));
    control.setAttribute("aria-label", label);
    const icon = element("span", arrow, "gallery-arrow");
    icon.setAttribute("aria-hidden", "true");
    const text = element("span", label, "arrow-label");
    control.append(...(step < 0 ? [icon, text] : [text, icon]));
    return control;
  };
  nav.append(arrowButton("Previous case", "←", -1), title, arrowButton("Next case", "→", 1));
  body.append(content);
  box.append(nav, body);
  document.getElementById(target).append(box);
  show();
}

function sweep([slug, title, axis, selected]) {
  const outer = element("div");
  const grid = board("sweep");
  const draws = direction => {
    grid.content.replaceChildren(columns(labels));
    const conditions = [0, ...(selected?.[direction] ?? [10, 20, 30, 40, 50])];
    for (const dose of conditions) {
      const row = element("div", "", "board-row");
      const sign = direction === "Increase" ? "+" : "−";
      const name = dose ? `${axis} ${sign}${dose}%` : "Original";
      const key = dose ? `${axis.toLowerCase()}_${sign === "+" ? "p" : "m"}${dose}` : "baseline";
      row.append(element("strong", name),
        picture(`${assets}/sweep/${slug}/${key}.webp`, `${title}, six standard views, ${name}`, 1066, 176));
      grid.content.append(row);
      if (!dose) grid.content.append(element("hr", "", "board-divider"));
    }
  };
  outer.append(options(["Increase", "Decrease"], "Increase", draws),
    element("p", "Swipe or scroll to see all six views →", "scroll-hint"), grid.shell);
  draws("Increase");
  return outer;
}

function labeledPanel(src, alt, width, height, samplingHeights) {
  const grid = board("comparison");
  const wrap = element("div");
  const image = picture(src, alt, width, height);
  if (samplingHeights) {
    const heading = element("div", "", "epi-heading");
    heading.setAttribute("aria-hidden", "true");
    const title = element("div", "Where we take the pixel strip", "epi-heading-title");
    const levels = element("div", "", "epi-heading-levels");
    levels.append(...samplingHeights.map(level => element("span", level)));
    heading.append(title, levels);
    const panel = element("div", "", "epi-image");
    panel.append(image);
    grid.content.append(heading, panel);
  } else {
    grid.content.append(image);
  }
  wrap.append(element("p", "Swipe or scroll to see the full comparison →", "scroll-hint"), grid.shell);
  return wrap;
}

function epiViewGuide(slug, title, edit, condition, rows) {
  const guide = element("figure", "", "epi-view-guide");
  const frames = element("div", "", "epi-guide-frames");
  // Rows come from the matched render manifests, ordered bottom to top.
  const scanlines = [["65%", rows[2]], ["50%", rows[1]], ["35%", rows[0]]];
  for (const [yaw, label] of [["000", "Front · 0°"], ["060", "60°"], ["120", "120°"]]) {
    const tile = element("div", "", "epi-guide-tile");
    const frame = element("div", "", "epi-guide-frame");
    frame.append(picture(`${assets}/epi-guide/${slug}/${condition}_${yaw}.png`,
      `${title}, DimRatio, ${edit}, orbit view ${label}${yaw === "000" ? " with sampling rows marked at 35%, 50%, and 65% of object height" : ""}`, 512, 512));
    if (yaw === "000") {
      for (const [level, row] of scanlines) {
        const arrow = element("div", "", "epi-guide-arrow");
        arrow.style.top = `${(row + 0.5) / 512 * 100}%`;
        arrow.setAttribute("aria-hidden", "true");
        arrow.append(element("span", level));
        frame.append(arrow);
      }
    }
    tile.append(frame, element("div", label, "epi-guide-angle"));
    frames.append(tile);
  }
  guide.append(frames, element("figcaption", "Three of the 204 DimRatio views for this edit. The arrows mark the rows used to build the three EPI columns below."));
  return guide;
}

function compare([slug, title, defaultEdit, selected]) {
  const wrap = element("div");
  const panels = element("div");
  const edits = selected ?? Object.fromEntries(["Width", "Depth", "Height"].map(axis =>
    [`${axis} +20%`, [`${axis.toLowerCase()}_p20`, [303, 256, 208]]]));
  const draw = edit => {
    const [key, rows] = edits[edit];
    panels.replaceChildren(epiViewGuide(slug, title, edit, key, rows), labeledPanel(
      `${assets}/labeled/comparison/${slug}/${key}.webp`,
      `${title}, requested edit: ${edit}. Rows: TRELLIS, GaussianEditor, DimRatio. Columns: EPI scanlines at 35%, 50%, and 65% of object height above the base.`,
      1118, 405, ["Lower (35%)", "Middle (50%)", "Upper (65%)"]));
  };
  wrap.append(options(Object.keys(edits), defaultEdit, draw), panels);
  draw(defaultEdit);
  return wrap;
}

function appearance([slug, title, axis, feature, cropHeight, observation]) {
  const wrap = element("div");
  const panels = element("div");
  const labelsByEdit = new Map(appearanceDoses[slug].map(d => [`${d < 0 ? "−" : "+"}${Math.abs(d)}%`, d]));
  const defaultEdit = "+20%";
  const draw = edit => {
    const dose = labelsByEdit.get(edit);
    const key = `${axis.toLowerCase()}_${dose < 0 ? "m" : "p"}${Math.abs(dose)}`;
    const source = `${assets}/appearance-ratios/${slug}/${key}`;
    const order = "Original reference, Basic View, Image Only, Default Prompt, and Appearance Enhanced Prompt.";
    const full = element("details", "", "appearance-full-views");
    full.append(element("summary", "Show complete six views"),
      labeledPanel(`${source}-six.webp`, `${title}, ${axis} ${edit}. ${order}`, 1250, 784));
    const closeup = element("a", "Open closeup at full size", "gallery-note appearance-open");
    closeup.href = `${source}-detail.webp`;
    const note = slug === "space-heater" && dose === -50
      ? "At this setting the front wordmark is largely absent, not simply harder to read." : observation;
    panels.replaceChildren(labeledPanel(`${source}-detail.webp`,
      `${title}, ${axis} ${edit}, enlarged ${feature.toLowerCase()}. ${order}`, 1500, cropHeight),
      element("p", note, "gallery-note appearance-observation"), closeup, full);
  };
  wrap.append(element("p", `${feature} · ${axis}`, "gallery-note"),
    options([...labelsByEdit.keys()], defaultEdit, draw), panels);
  draw(defaultEdit);
  return wrap;
}

carousel("sweep-gallery", sweeps, sweep);
carousel("external-gallery", external, compare);
carousel("appearance-material-gallery", materials, appearance);
carousel("appearance-lettering-gallery", lettering, appearance);
carousel("ablation-gallery", ablations, ([slug, title, condition]) => {
  const wrap = element("div");
  wrap.append(element("p", `Requested change: ${condition}`, "gallery-note"),
    labeledPanel(`${assets}/labeled/ablation/${slug}.webp`,
      `${title}, ${condition}. Rows: Independent 2D, Shared 2D, DimRatio (Shared 3D). Columns: Front, Right, Top.`,
      788, 618));
  return wrap;
});
