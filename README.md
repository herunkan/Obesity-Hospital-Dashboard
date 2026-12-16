# Obesity and Hospital Data Dashboard

This is a data visualization dashboard for exploring the relationship between obesity rates and hospital locations across the United States, with a specific focus on Colorado and Missouri.

## Features

- **National Choropleth Map**: Displays obesity rates across the United States
- **Time Series Charts**: Shows trends in obesity rates and hospital counts over time
- **State-specific Hospital Maps**: Interactive maps showing hospital locations within Colorado and Missouri counties, with counties colored by population

## Data Sources

The dashboard uses the following datasets:

1. `strat_Total_Total.csv`: Contains obesity data across the United States
2. `chsp-hospital-linkage-2022-rev.csv`: National hospital data
3. `colorado_hospital.json` and `missouri_hospital.json`: State-specific hospital location data
4. `colorado-counties-by-population-(2025).json` and `missouri-counties-by-population-(2025).json`: County population projections

## Setup and Installation

1. **Clone the repository**

```bash
git clone <repository-url>
cd path/to/repository/herun/ProximityMapHospitals/react-app
```

2. **Install dependencies**

```bash
npm install
```

3. **Start the development server**

```bash
npm start
```

This will launch the dashboard at http://localhost:3000

## Technologies Used

- **React**: UI framework
- **D3.js**: Data visualization library
- **TopoJSON**: For handling geographic data

## Project Structure

```
react-app/
├── public/
│   ├── chsp-hospital-linkage-2022-rev.csv
│   ├── strat_Total_Total.csv
│   ├── colorado_hospital.json
│   ├── missouri_hospital.json
│   ├── colorado-counties-by-population-(2025).json
│   └── missouri-counties-by-population-(2025).json
├── src/
│   ├── components/
│   │   ├── ChoroplethMap.jsx
│   │   ├── DataDashboard.jsx
│   │   ├── HospitalMap.jsx
│   │   └── LineChart.jsx
│   ├── utils/
│   │   └── dataUtils.js
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
└── package.json
```

## Usage

1. The top section displays a national choropleth map of obesity rates and time series charts for obesity and hospital data
2. The bottom section shows a combined view of county populations and hospital locations for the selected state
3. Use the dropdown to switch between Colorado and Missouri state views

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Data sources: CDC, US Census Bureau, and other public health datasets
- D3.js community for visualization examples and inspiration
