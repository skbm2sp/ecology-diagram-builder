# Ecology Diagram Builder

A website for making, editing and downloading ecology diagrams, charts, tables and worksheets for lessons, slides and exams. Content follows *Campbell Biology*, 12th edition (Urry, Cain, Wasserman, Minorsky and Orr; Pearson), Chapters 53 to 55.

Open `index.html` in a browser, or publish the repository with GitHub Pages. There is no build step and nothing to install.

## What is inside

Subtabs are listed in alphabetical order.

**Population** (Chapter 53)
- Age structure: four population pyramids five years apart, made from randomly generated data (growing, stable or shrinking), with one age group followed as it ages; or edit one pyramid
- Density and dispersion: clumped, uniform and random patterns, or one field with quadrats and a worked density estimate
- Growth models: exponential and logistic curves, or growth rate against N
- Life tables and survivorship: Belding's ground squirrel life table (Table 53.1, Figure 53.4) or idealized Types I, II and III
- Limiting factors: birth and death rates against density (Figure 53.15), or a table of density-dependent and density-independent factors
- Mark–recapture: N = s × n / x with a worked example (Hector's dolphins) and the method's assumptions

**Community** (Chapter 54)
- Ecological interactions: a printable worksheet with an answer key; the answers are picked from drop-down lists
- Ecological succession: primary succession at Glacier Bay, a general primary sequence, and secondary succession
- Niches and competition: build a species-interaction diagram (for example grass, rabbit and wolf) by adding boxes and labelled arrows, or draw resource-use curves
- Resistance and resilience: how far community function drops after a disturbance and how long it takes to recover, for two communities
- Species diversity: richness, relative abundance and the Shannon index (Figure 54.12), a worked calculation, a random-data button, and an optional Simpson's index
- Trophic structure: bottom-up and top-down control (Figure 54.22), Lake Vesijärvi, a keystone species (Pisaster) and an ecosystem engineer (the beaver); add your own producers, consumers, keystone species and engineers

**Ecosystem** (Chapter 55)
- Biogeochemical cycles: water, carbon, nitrogen and phosphorus (Figure 55.14) and the general model of nutrient cycling (Figure 55.13)
- Cycle processes: a table of the biological and geochemical processes
- Ecological pyramids: energy (Figure 55.10), biomass (Figure 55.11) and numbers
- Energy transfer: a consumer's energy budget (Figure 55.9), trophic efficiency along a chain, GPP/NPP/NEP, and Teal's Georgia salt marsh data
- Food chains and webs: drag boxes, draw arrows, sort into trophic levels

## Features

- Every diagram downloads as PNG (high resolution), SVG (fonts embedded) and, where there is data, CSV.
- Two styles: colour for slides, black and white for exam papers. The site itself is light mode only.
- On a computer screen the header and the diagram stay in place while the settings scroll.
- Exam options: blank out names or values with letters and numbers, leave a table column blank, and add an answer key.
- Every label and value can be edited. Chemical formulas can be typed as `CO_2`, `NH_4^+` or `PO_4^3-`.
- Edits are saved in the browser, and each diagram has a reset button.

## Accuracy notes

Each diagram names the concept and figure it is based on. Values that are not from Campbell are labelled as sample values on the page (for example the pyramid of numbers presets and the GPP/NPP example). Randomly generated data is labelled as such. Simpson's index, and the terms resistance and resilience as used on that page, are not defined in Campbell and are marked as such.

## Files

```
index.html        page layout
css/style.css     hand-drawn style
js/core.js        drawing, tables, exports and form controls
js/graph.js       box-and-arrow editor used by food webs, cycles, niches and trophic structure
js/population.js  Population tab
js/community.js   Community tab
js/ecosystem.js   Ecosystem tab
js/app.js         tabs, routing and downloads
fonts/            Jost and Urbanist (SIL Open Font License 1.1)
```

## Publishing with GitHub Pages

In the repository, open **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save. GitHub shows the site address after a minute or two. Pages for a private repository needs a paid GitHub plan; on a free plan, make the repository public first.

## Credits

Fonts: [Jost](https://fonts.google.com/specimen/Jost) by indestructible type* and [Urbanist](https://fonts.google.com/specimen/Urbanist) by Corey Hu, both under the SIL Open Font License 1.1.
