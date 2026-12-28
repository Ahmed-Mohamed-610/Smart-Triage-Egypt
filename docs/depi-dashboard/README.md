# Emergency Department Optimization in Egypt

**DEPI graduation project — team case study in operational analytics**

Our team explored emergency-department workflows and resource constraints in Egypt. The published team account describes visits and conversations with hospital staff, followed by construction of a dataset informed by those observations and aggregate analysis in Power BI.

**Team:** Mohamed Attia, Ahmed Khater, Seif El-Sabaa and Ahmed Shebl.  
**Mentor:** Abdelrahman Elfarsy.

**Source:** [Original team project post by Mohamed Attia](https://lnkd.in/p/e2RbPT2v).

## Dashboard gallery

The following five original dashboard screenshots were published with the team's project. They show aggregate exploratory analysis, not individual patient records. The underlying constructed dataset and editable Power BI file are not included here. The original interactive Power BI link returned “This content isn't available” when checked; this gallery is a static record of the published work, not a live report.

### 1. Overview

![Overview: aggregate patient-flow, arrival-type, severity distribution and waiting-time charts](depi-overview.jpg)

### 2. Non-Urgent

![Non-Urgent: aggregate workload, arrival, shift and outcome comparisons](depi-non-urgent.jpg)

### 3. Crowding

![Crowding: aggregate queue, wait-time, shift and overload comparisons](depi-crowding.jpg)

### 4. Critical Cases

![Critical Cases: aggregate delay, shift and resource-availability summaries](depi-critical.jpg)

### 5. Transfers

![Transfers: aggregate specialty, shift, arrival-type and transfer patterns](depi-transfers.jpg)

## Scope and limitations

The values shown are from the team's constructed educational dataset; they are not independent measurements or validated national statistics. This project does not establish causation, clinical outcomes or effectiveness of an intervention. The Smart Triage prototype was an interface concept, not a clinical service or a tool for deciding where or when to seek care.

This folder is documentation only and contains no executable healthcare workflow, personal data, credentials or patient-level dataset.

## Accessible report explorer

Open [`index.html`](index.html) after serving this folder over HTTP. This static bilingual companion preserves the five original screenshots and provides keyboard-navigable page tabs, text equivalents of the displayed summary indicators, chart descriptions, and a reproducibility checklist. The displayed values are manually transcribed from their corresponding published screenshots, including visibly rounded K/% values. No calculations are reconstructed, no live Power BI filters are simulated, and no new patient records are generated. The source report, dataset, denominator definitions, DAX measures, and editable Power BI file are unavailable for independent recomputation.

```bash
python -m http.server 8000 -d docs/depi-dashboard
# Open http://localhost:8000
node --test docs/depi-dashboard/report.test.cjs
```

Questions for a future authorized reproduction: What is the row-level unit and date range? Are displayed totals and subgroup denominators calculated under the same filter context? How are missing timestamps and repeat visits represented? Verify any formulas and reconcile rounded display values before drawing stronger conclusions.
