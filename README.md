# Ecology Diagram Builder

A website for making, editing and downloading ecology diagrams, charts, tables and worksheets for lessons, slides and exams. Content follows *Campbell Biology*, 12th edition (Urry, Cain, Wasserman, Minorsky and Orr; Pearson), Chapters 53 to 55.

Open `index.html` in a browser, or publish the repository with GitHub Pages. There is no build step and nothing to install.

## What is inside

**Population** (Chapter 53)
- Density and dispersion: clumped, uniform and random patterns, or one field with quadrats and a worked density estimate
- Growth models: exponential and logistic curves, or growth rate against N
- Limiting factors: birth and death rates against density (Figure 53.15), or a table of density-dependent and density-independent factors
- Age structure: four population pyramids five years apart, made from randomly generated data (growing, stable or shrinking), with one age group followed as it ages, the birth rate under each pyramid, and an option to set the births per woman yourself; or edit one pyramid
- Mark–recapture: N = s × n / x with a worked example (Hector's dolphins) and the method's assumptions
- Life tables and survivorship: Belding's ground squirrel life table (Table 53.1, Figure 53.4) or idealized Types I, II and III

**Community** (Chapter 54)
- Species diversity: richness, relative abundance and the Shannon index (Figure 54.12), a worked calculation, a random-data button, and an optional Simpson's index; plus how plant diversity affects productivity, stability and the populations inside a community (random data matched to the Cedar Creek experiments, Tilman et al. 2001 and 2006; the productivity plots can also be edited one by one or pasted from a spreadsheet)
- Ecological succession: trend graphs with editable data points (soil nitrogen at Glacier Bay from Figure 54.27, after Chapin et al. 1994; tropical forest recovery after farming, from Poorter et al. 2021, Science 374: 1370–1376; species diversity through succession, from Rozendaal et al. 2019, Science Advances 5: eaau3114, and Poorter et al. 2021; or your own data), plus a stages picture for primary succession at Glacier Bay, a general primary sequence, and secondary succession
- Trophic structure: bottom-up and top-down control (Figure 54.22), Lake Vesijärvi, a keystone species (Pisaster) and an ecosystem engineer (the beaver); add your own producers, consumers, keystone species and engineers. A graph view compares a community with and without a keystone or foundation species (Paine's Pisaster removal, Figure 54.20, or your own data)
- Resistance and resilience: how far productivity drops after a drought and how long it takes to recover, for one community or two, with values matched to Isbell et al. (2015) and Tilman and Downing (1994)
- Biogeographic factors: make your own versions of Figure 54.29 (species richness and evapotranspiration, after Currie 1991) and Figure 54.30 (bird species and island area, after MacArthur and Wilson 1963) from random data that follow the published patterns or from your own typed or pasted data, with a fitted line and the species–area equation
- Ecological interactions: a printable worksheet with an answer key; the answers are picked from drop-down lists

**Ecosystem** (Chapter 55)
- Food chains and webs: drag boxes, draw arrows, sort into trophic levels
- Ecological pyramids: energy (Figure 55.10), biomass (Figure 55.11) and numbers
- Biogeochemical cycles: water, carbon, nitrogen and phosphorus (Figure 55.14) and the general model of nutrient cycling (Figure 55.13)

**Data and Trends**
- Make a chart: bar, stacked bar, horizontal bar, line, scatter (with an optional line of best fit and its equation), pie or histogram from your own data. Type it, paste it from a spreadsheet, or upload an .xlsx or .csv file (the first sheet of an .xlsx is read), then download the chart as PNG, SVG or CSV

## Features

- Every diagram downloads as PNG (high resolution), SVG (fonts embedded) and, where there is data, CSV.
- Three colour styles: bright or pastel for slides, black and white for exam papers. The site itself is light mode only.
- Three text sizes (normal, large and extra large) for every diagram; boxes, tables and labels make room for the larger text.
- On a computer screen the header and the diagram stay in place while the settings scroll.
- Exam options: blank out names or values with letters and numbers, leave a table column blank, and add an answer key.
- Every label and value can be edited. Chemical formulas can be typed as `CO_2`, `NH_4^+` or `PO_4^3-`.
- Edits are saved in the browser, and each diagram has a reset button.

## Accuracy notes

Each diagram names the concept and figure it is based on. Values that are not from Campbell are labelled as sample values on the page (for example the pyramid of numbers presets and the GPP/NPP example). Randomly generated data is labelled as such, and the research it is matched to is named on the page. Simpson's index, and the terms resistance and resilience as used on that page, are not defined in Campbell and are marked as such.

## Files

```
index.html        page layout
css/style.css     hand-drawn style
js/core.js        drawing, tables, exports and form controls
js/graph.js       box-and-arrow editor used by food webs, cycles and trophic structure
js/population.js  Population tab
js/community.js   Community tab
js/ecosystem.js   Ecosystem tab
js/data.js        Data and Trends tab (chart maker, .csv and .xlsx reader)
js/app.js         tabs, routing and downloads
fonts/            Jost and Urbanist (SIL Open Font License 1.1)
```

## Publishing with GitHub Pages

In the repository, open **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save. GitHub shows the site address after a minute or two. Pages for a private repository needs a paid GitHub plan; on a free plan, make the repository public first.

## Credits

Fonts: [Jost](https://fonts.google.com/specimen/Jost) by indestructible type* and [Urbanist](https://fonts.google.com/specimen/Urbanist) by Corey Hu, both under the SIL Open Font License 1.1.
