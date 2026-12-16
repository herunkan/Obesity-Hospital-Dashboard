import React, { useState, useEffect } from 'react';
import ChoroplethMap from './ChoroplethMap';
import LineChart from './LineChart';
import HospitalMap from './HospitalMap';
import { 
  fetchObesityData, 
  fetchHospitalData, 
  fetchStateHospitalData, 
  fetchCountyData 
} from '../utils/dataUtils';

const DataDashboard = () => {
  const [obesityData, setObesityData] = useState(null);
  const [hospitalData, setHospitalData] = useState(null);
  const [stateHospitalData, setStateHospitalData] = useState(null);
  const [selectedState, setSelectedState] = useState('Colorado');
  const [countyData, setCountyData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [componentErrors, setComponentErrors] = useState({
    obesity: null,
    hospital: null,
    state: null,
    county: null
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const newErrors = {...componentErrors};
        let newObesityData = [];
        let newHospitalData = [];
        let newStateHospitalData = [];
        let newCountyData = [];
        
        // Load obesity data
        try {
          console.log("DataDashboard: Loading obesity data");
          const obesityResults = await fetchObesityData();
          newObesityData = obesityResults;
          setObesityData(obesityResults);
          
          if (!obesityResults || obesityResults.length === 0) {
            newErrors.obesity = "Could not load obesity data";
          } else {
            newErrors.obesity = null;
            console.log(`DataDashboard: Loaded ${obesityResults.length} obesity data points`);
          }
        } catch (err) {
          console.error("DataDashboard: Error loading obesity data", err);
          newErrors.obesity = "Error loading obesity data";
        }

        // Load hospital data for the national map
        try {
          console.log("DataDashboard: Loading hospital data");
          const hospitalResults = await fetchHospitalData();
          newHospitalData = hospitalResults;
          setHospitalData(hospitalResults);
          
          if (!hospitalResults || hospitalResults.length === 0) {
            newErrors.hospital = "Could not load hospital data";
          } else {
            newErrors.hospital = null;
            console.log(`DataDashboard: Loaded ${hospitalResults.length} hospital data points`);
          }
        } catch (err) {
          console.error("DataDashboard: Error loading hospital data", err);
          newErrors.hospital = "Error loading hospital data";
        }

        // Load state hospital data for the map
        try {
          console.log(`DataDashboard: Loading state hospital data for ${selectedState}`);
          const stateHospitals = await fetchStateHospitalData(selectedState);
          newStateHospitalData = stateHospitals;
          setStateHospitalData(stateHospitals);
          
          if (!stateHospitals || stateHospitals.length === 0) {
            newErrors.state = `Could not load hospital data for ${selectedState}`;
          } else {
            newErrors.state = null;
            console.log(`DataDashboard: Loaded ${stateHospitals.length} hospital data points for ${selectedState}`);
          }
        } catch (err) {
          console.error(`DataDashboard: Error loading state hospital data for ${selectedState}`, err);
          newErrors.state = `Error loading hospital data for ${selectedState}`;
        }

        // Load county data for the selected state
        try {
          console.log(`DataDashboard: Loading county data for ${selectedState}`);
          const counties = await fetchCountyData(selectedState);
          newCountyData = counties;
          setCountyData(counties);
          
          if (!counties || counties.length === 0) {
            newErrors.county = `Could not load county data for ${selectedState}`;
          } else {
            newErrors.county = null;
            console.log(`DataDashboard: Loaded ${counties.length} counties for ${selectedState}`);
          }
        } catch (err) {
          console.error(`DataDashboard: Error loading county data for ${selectedState}`, err);
          newErrors.county = `Error loading county data for ${selectedState}`;
        }

        setComponentErrors(newErrors);
        setIsLoading(false);
        
        // Check if all data loading failed - using the NEW variables that were just loaded
        const hasAnyData = 
          (newObesityData && newObesityData.length > 0) || 
          (newHospitalData && newHospitalData.length > 0) || 
          (newStateHospitalData && newStateHospitalData.length > 0) || 
          (newCountyData && newCountyData.length > 0);
          
        if (!hasAnyData) {
          setError('Failed to load any data. Please check your network connection and try again.');
        } else {
          setError(null);
        }
      } catch (err) {
        setError('An unexpected error occurred. Please try again later.');
        setIsLoading(false);
        console.error('DataDashboard: Error loading data:', err);
      }
    };

    loadData();
  }, [selectedState]); // Only depend on selectedState

  const handleStateChange = (e) => {
    setSelectedState(e.target.value);
  };

  if (isLoading) {
    return <div className="loading">Loading data...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>U.S. Obesity and Hospital Data Dashboard</h1>
      </header>

      <section className="top-section">
        <div className="choropleth-container">
          <h2>National Health Data Map</h2>
          {componentErrors.obesity && componentErrors.hospital ? (
            <div className="map-error">
              <p>Could not load national map data</p>
              <p>Please check your network connection and refresh the page</p>
            </div>
          ) : (
            <ChoroplethMap 
              data={obesityData || []} 
              hospitalData={hospitalData || []} 
              mapType="national" 
            />
          )}
        </div>
        <div className="line-charts-container">
          <h2>Trends Over Time</h2>
          <div className="chart-wrapper">
            <h3>Obesity Rates Trends</h3>
            {componentErrors.obesity ? (
              <div className="map-error">
                <p>Could not load obesity trend data</p>
                <p>Please check your network connection and refresh the page</p>
              </div>
            ) : (
              <LineChart data={obesityData || []} metric="obesity" />
            )}
          </div>
        </div>
      </section>

      <section className="bottom-section">
        <div className="state-selector">
          <h2>Hospital Locations by State</h2>
          <select value={selectedState} onChange={handleStateChange}>
            <option value="Colorado">Colorado</option>
            <option value="Missouri">Missouri</option>
          </select>
        </div>
        <div className="hospital-map-container">
          {(componentErrors.state || componentErrors.county) ? (
            <div className="map-error">
              <p>Could not load {selectedState} map data</p>
              <p>Please check your network connection and refresh the page</p>
            </div>
          ) : (
            <HospitalMap 
              selectedState={selectedState}
              hospitalData={stateHospitalData || []}
              countyData={countyData || []}
            />
          )}
        </div>
      </section>
    </div>
  );
};

export default DataDashboard;
