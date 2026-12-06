# Ecology Diagram Builder

A website for making, editing and downloading ecology diagrams, charts, tables and worksheets for lessons, slides and exams. Content follows *Campbell Biology*, 12th edition (Urry, Cain, Wasserman, Minorsky and Orr; Pearson), Chapters 53 to 55.

Open `index.html` in a browser, or publish the repository with GitHub Pages. There is no build step and nothing to install.

## What is inside

**Population** (Chapter 53)
- Population density and dispersion: clumped, uniform and random patterns, or one field with quadrats and a worked density estimate
- Mark–recapture: N = s × n / x with a worked example (Hector's dolphins) and the method's assumptions
- Survivorship curves: Belding's ground squirrel life table (Table 53.1, Figure 53.4) or idealized Types I, II and III
- Population growth: exponential and logistic curves, or growth rate against N
- Limiting factors: birth and death rates against density (Figure 53.15), or a table of density-dependent and density-independent factors
- Age structure: compare rapid, slow and no growth, or edit one pyramid
- Life history: r- and K-selection, semelparity and iteroparity

**Community** (Chapter 54)
- Ecological interactions: summary table (+/−/0) and a printable worksheet with an answer key
- Niches and competition: Connell's barnacles (Figure 54.3) and resource-use curves
- Species diversity: richness, relative abundance and the Shannon index (Figure 54.12), with an optional Simpson's index
- Stability and disturbance: resistance and resilience, and the intermediate disturbance hypothesis
- Trophic structure: food chains by trophic level, bottom-up and top-down control with a "what if?" predictor, and foundation, keystone and engineer species
- Ecological succession: primary succession at Glacier Bay, a general primary sequence, and secondary succession

**Ecosystem** (Chapter 55)
- Food chains and webs: drag boxes, draw arrows, sort into trophic levels
- Ecological pyramids: energy (Figure 55.10), biomass (Figure 55.11) and numbers
- Energy transfer: a consumer's energy budget (Figure 55.9), trophic efficiency along a chain, GPP/NPP/NEP, and Teal's Georgia salt marsh data
- Biogeochemical cycles: water, carbon, nitrogen and phosphorus (Figure 55.14) and the general model of nutrient cycling (Figure 55.13)
- Cycle processes: a table of the biological and geochemical processes

## Features

- Every diagram downloads as PNG (high resolution), SVG (fonts embedded) and, where there is data, CSV.
- Two styles: colour for slides, black and white for exam papers.
- Exam options: blank out names or values with letters and numbers, leave a table column blank, and add an answer key.
- Every label and value can be edited. Chemical formulas can be typed as `CO_2`, `NH_4^+` or `PO_4^3-`.
- Edits are saved in the browser, and each diagram has a reset button.

## Accuracy notes

Each diagram names the concept and figure it is based on. Values that are not from Campbell are labelled as sample values on the page (for example the pyramid of numbers presets and the GPP/NPP example). Simpson's index is not in Campbell and is marked as such.

## Files

```
index.html        page layout
css/style.css     hand-drawn style
js/core.js        drawing, tables, exports and form controls
js/graph.js       box-and-arrow editor used by food webs and cycles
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
