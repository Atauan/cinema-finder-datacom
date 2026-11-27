# 🎬 Cinema Finder - Software Engineering Case Study

> Technical assessment and root-cause bug fixing completed as part of the **Datacom Software Development Virtual Experience Program** on Forage.

[![React](https://img.shields.io/badge/React-18.2.0-blue.svg)](https://reactjs.org/)
[![Material UI](https://img.shields.io/badge/Material--UI-v5-007fff.svg)](https://mui.com/)
[![MapLibre GL](https://img.shields.io/badge/MapLibre--GL-2.4.0-3276c3.svg)](https://maplibre.org/)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9.3-199900.svg)](https://leafletjs.com/)
[![Jest](https://img.shields.io/badge/Tested%20with-Jest%20%26%20RTL-red.svg)](https://jestjs.io/)

---

## 📋 Table of Contents
1. [Project Overview](#-project-overview)
2. [Task 1: Software Review & Backlog Triaging](#-task-1-software-review--backlog-triaging)
3. [Task 2: Root Cause Analysis & Bug Fix](#-task-2-root-cause-analysis--bug-fix)
4. [Automated Testing & Regression Prevention](#-automated-testing--regression-prevention)
5. [Tech Stack & Architecture](#-tech-stack--architecture)
6. [Getting Started Locally](#-getting-started-locally)

---

## 📌 Project Overview

**Cinema Finder** is a Single Page Application (SPA) designed to find, filter, and navigate cinemas across Australia and New Zealand. It integrates dual interactive map engines (**MapLibre GL** and **Leaflet**), code splitting via `@loadable/component`, and client-side geospatial distance computation using **Turf.js**.

---

## 🎯 Task 1: Software Review & Backlog Triaging

Based on initial customer feedback collected during beta testing, an engineering review was conducted to distinguish actual software defects (**Bugs**) from requested enhancements (**Features/Improvements**):

| # | User Feedback | Classification | Engineering Justification & Impact |
|:---|:---|:---|:---|
| 1 | *"Snapping to a cinema doesn't work for me."* | **🔴 Bug (Critical)** | Primary interaction defect: selecting a cinema fails to fly/zoom to the pin on the map. |
| 2 | *"Is it possible to sort the cinemas in the list, or have more advanced filters..."* | **🟢 Feature** | State extension: add sorting algorithms (distance, name) and multi-attribute filters (pricing, candy bar). |
| 3 | *"Why can't I see what films each cinema has available?"* | **🟢 Feature** | Domain expansion: integrate movie catalog and session times API. |
| 4 | *"The site doesn't fit the theme of the cinema, it looks too formal"* | **🟡 Improvement** | UI/UX redesign: introduce dark mode theme and cinematic branding. |
| 5 | *"I wish the map would instantly show my location as soon as the page loaded"* | **🟢 Feature** | Usability: request `navigator.geolocation` permissions on mount to center initial viewport. |
| 6 | *"Some more pictures would be great..."* | **🟢 Feature** | Media enrichment: add image carousel / photo gallery to venue cards. |
| 7 | *"There is no way to see how previous customers have reviewed..."* | **🟢 Feature** | Community module: add user reviews and ratings system. |
| 8 | *"It only shows cinemas for AU/NZ, but the map lets me move anywhere in the world"* | **🟡 Usability / Bug** | Map configuration: restrict viewport bounds (`maxBounds`) to Australia & New Zealand. |
| 9 | *"I'd like to make a booking to watch a film..."* | **🟢 Feature** | Transactional flow: ticket booking engine integration. |

---

## 🔍 Task 2: Root Cause Analysis & Bug Fix

### 1. Incident Description
Users reported that clicking the location icon next to any cinema in the sidebar failed to navigate the map, displaying the snackbar error:
> *"Unexpected error while attempting map navigation"*

### 2. Root Cause Analysis (RCA)
The application defaults to **MapLibre GL** (`src/components/Map/index.jsx`).

A subtle discrepancy exists between mapping library coordinate specifications:
* **Leaflet:** Follows `[latitude, longitude]` ($[-90, 90], [-180, 180]$).
* **MapLibre GL / Mapbox (GeoJSON Standard):** Follows Cartesian `[longitude, latitude]` ($[x, y]$).

In `src/components/Map/MaplibreMap.jsx`, the event listener handled `map.snapTo` as follows:

```javascript
// ❌ INCORRECT (Original Code):
map.flyTo({
  center: [lat, lng], // Passed latitude as X and longitude as Y
  zoom: 14,
});
```

Because Australian cinemas have coordinates such as Lat: `-33.8688` and Lng: `+151.2093`:
1. MapLibre interpreted the longitude value (`151.2093`) as **latitude**.
2. Since physical latitudes are strictly bounded between $-90^\circ$ and $+90^\circ$, MapLibre threw a coordinate range exception.
3. The surrounding `try...catch` block captured the error and triggered the error notification.

### 3. The Resolution
Inverted the coordinate array passed to `map.flyTo` to strictly conform to MapLibre's `LngLatLike` definition:

```diff
--- a/src/components/Map/MaplibreMap.jsx
+++ b/src/components/Map/MaplibreMap.jsx
@@ -32,3 +32,3 @@
       map.flyTo({
-        center: [lat, lng],
+        center: [lng, lat],
         zoom: 14,
       });
```

---

## 🧪 Automated Testing & Regression Prevention

To ensure long-term stability and prevent regressions:
* **Regression Test (`src/components/Map/MaplibreMap.test.jsx`):** Simulates the `map.snapTo` custom event with real Australian coordinates and asserts that `flyTo` is invoked with `[longitude, latitude]`.
* **Data Integrity Tests (`src/data/*.test.js`):** Validates counts, franchise attribution, and country code breakdowns.
* **App Layout Smoke Test (`src/App.test.js`):** Confirms main application mounting.

Run the test suite with:
```bash
npm test -- --watchAll=false
```

---

## 🛠 Tech Stack & Architecture

* **Frontend:** React 18 (Create React App), React Router v5
* **UI Components & Styling:** Material-UI (MUI v5), Emotion, React Icons
* **Mapping Engines:** MapLibre GL JS (`react-map-gl`), Leaflet (`react-leaflet`)
* **GIS Utilities:** Turf.js (`@turf/distance`, `@turf/helpers`)
* **Code Splitting:** `@loadable/component`
* **Testing:** Jest, React Testing Library, `@testing-library/jest-dom`

---

## 🚀 Getting Started Locally

### Prerequisites
* [Node.js](https://nodejs.org/) (v16+ recommended)
* `npm` or `yarn`

### Installation
```bash
# Clone the repository
git clone https://github.com/Atauan/cinema-finder-datacom.git

# Navigate into the project directory
cd cinema-finder-datacom

# Install project dependencies
npm install
```

### Running Locally
```bash
npm start
```
The application will launch on [http://localhost:3000](http://localhost:3000).

### Running Tests
```bash
npm test
```

---

## 🔍 Task 2: Root Cause Analysis & Bug Fix

### 1. Incident Description
Users reported that clicking the location icon next to any cinema in the sidebar failed to navigate the map, displaying the snackbar error:
> *"Unexpected error while attempting map navigation"*

### 2. Root Cause Analysis (RCA)
The application defaults to **MapLibre GL** (`src/components/Map/index.jsx`).

A subtle discrepancy exists between mapping library coordinate specifications:
* **Leaflet:** Follows `[latitude, longitude]` ($[-90, 90], [-180, 180]$).
* **MapLibre GL / Mapbox (GeoJSON Standard):** Follows Cartesian `[longitude, latitude]` ($[x, y]$).

In `src/components/Map/MaplibreMap.jsx`, the event listener handled `map.snapTo` as follows:

```javascript
// ❌ INCORRECT (Original Code):
map.flyTo({
  center: [lat, lng], // Passed latitude as X and longitude as Y
  zoom: 14,
});
```

Because Australian cinemas have coordinates such as Lat: `-33.8688` and Lng: `+151.2093`:
1. MapLibre interpreted the longitude value (`151.2093`) as **latitude**.
2. Since physical latitudes are strictly bounded between $-90^\circ$ and $+90^\circ$, MapLibre threw a coordinate range exception.
3. The surrounding `try...catch` block captured the error and triggered the error notification.

### 3. The Resolution
Inverted the coordinate array passed to `map.flyTo` to strictly conform to MapLibre's `LngLatLike` definition:

```diff
--- a/src/components/Map/MaplibreMap.jsx
+++ b/src/components/Map/MaplibreMap.jsx
@@ -32,3 +32,3 @@
       map.flyTo({
-        center: [lat, lng],
+        center: [lng, lat],
         zoom: 14,
       });
```

---

## 🧪 Automated Testing & Regression Prevention

To ensure long-term stability and prevent regressions:
* **Regression Test (`src/components/Map/MaplibreMap.test.jsx`):** Simulates the `map.snapTo` custom event with real Australian coordinates and asserts that `flyTo` is invoked with `[longitude, latitude]`.
* **Data Integrity Tests (`src/data/*.test.js`):** Validates counts, franchise attribution, and country code breakdowns.
* **App Layout Smoke Test (`src/App.test.js`):** Confirms main application mounting.

Run the test suite with:
```bash
npm test -- --watchAll=false
```

---

## 🛠 Tech Stack & Architecture

* **Frontend:** React 18 (Create React App), React Router v5
* **UI Components & Styling:** Material-UI (MUI v5), Emotion, React Icons
* **Mapping Engines:** MapLibre GL JS (`react-map-gl`), Leaflet (`react-leaflet`)
* **GIS Utilities:** Turf.js (`@turf/distance`, `@turf/helpers`)
* **Code Splitting:** `@loadable/component`
* **Testing:** Jest, React Testing Library, `@testing-library/jest-dom`

---

## 🚀 Getting Started Locally

### Prerequisites
* [Node.js](https://nodejs.org/) (v16+ recommended)
* `npm` or `yarn`

### Installation
```bash
# Clone the repository
git clone https://github.com/Atauan/cinema-finder-datacom.git

# Navigate into the project directory
cd cinema-finder-datacom

# Install project dependencies
npm install
```

### Running Locally
```bash
npm start
```
The application will launch on [http://localhost:3000](http://localhost:3000).

### Running Tests
```bash
npm test
```
