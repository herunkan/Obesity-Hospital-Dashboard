import * as d3 from 'd3';
import { feature } from 'topojson-client';

/**
 * Fetches and processes the obesity data from the CSV file
 */
export const fetchObesityData = async () => {
  try {
    console.log("Fetching obesity data...");
    const data = await d3.csv('/strat_Total_Total.csv');
    console.log(`Loaded ${data.length} rows of obesity data`);
    
    // Check for PA and KY data in raw CSV
    const paRawData = data.filter(d => d.LocationAbbr === "PA");
    const kyRawData = data.filter(d => d.LocationAbbr === "KY");
    console.log(`Raw data contains ${paRawData.length} rows for PA, ${kyRawData.length} rows for KY`);
    
    // Filter for obesity data with Total stratification category
    const obesityData = data.filter(d => 
      d.Topic === 'Obesity / Weight Status' && 
      d.Question === 'Percent of adults aged 18 years and older who have obesity' &&
      d.StratificationCategory1 === 'Total'
    );
    
    console.log(`Filtered to ${obesityData.length} rows of obesity data`);
    
    // Check for PA and KY in the filtered data
    const paFiltered = obesityData.filter(d => d.LocationAbbr === "PA");
    const kyFiltered = obesityData.filter(d => d.LocationAbbr === "KY");
    console.log(`Filtered data contains ${paFiltered.length} rows for PA, ${kyFiltered.length} rows for KY`);
    
    // Check years available for PA and KY
    if (paFiltered.length > 0) {
      const paYears = paFiltered.map(d => d.YearStart).sort();
      console.log(`PA data available for years: ${paYears.join(', ')}`);
    }
    if (kyFiltered.length > 0) {
      const kyYears = kyFiltered.map(d => d.YearStart).sort();
      console.log(`KY data available for years: ${kyYears.join(', ')}`);
    }
    
    if (paFiltered.length > 0) {
      console.log("PA obesity data sample:", paFiltered[0]);
      console.log("PA Data_Value:", paFiltered[0].Data_Value, "Type:", typeof paFiltered[0].Data_Value);
      console.log("Converting to number:", +paFiltered[0].Data_Value);
    }
    if (kyFiltered.length > 0) {
      console.log("KY obesity data sample:", kyFiltered[0]);
      console.log("KY Data_Value:", kyFiltered[0].Data_Value, "Type:", typeof kyFiltered[0].Data_Value);
      console.log("Converting to number:", +kyFiltered[0].Data_Value);
    }
    
    // Transform the data for visualization with more careful parsing
    const processedData = obesityData.map(d => {
      // Handle potential non-numeric values
      let dataValue = 0;
      try {
        dataValue = parseFloat(d.Data_Value.replace(/,/g, ''));
        if (isNaN(dataValue)) {
          console.warn(`Invalid data value for ${d.LocationAbbr}: "${d.Data_Value}"`);
          dataValue = 0;
        }
      } catch (e) {
        console.warn(`Error parsing data value for ${d.LocationAbbr}: "${d.Data_Value}"`, e);
        dataValue = 0;
      }
      
      return {
        state: d.LocationAbbr,
        stateName: d.LocationDesc,
        year: parseInt(d.YearStart, 10) || 0,
        value: dataValue,
        geoLocation: d.GeoLocation ? d.GeoLocation.replace(/[()]/g, '').split(',').map(Number) : null
      };
    });
    
    // Get all unique years in the data
    const years = [...new Set(processedData.map(d => d.year))].sort();
    console.log(`Found data for years: ${years.join(', ')}`);
    
    // Check the processed PA and KY data
    const paProcessed = processedData.filter(d => d.state === "PA");
    const kyProcessed = processedData.filter(d => d.state === "KY");
    console.log(`Processed data contains ${paProcessed.length} rows for PA, ${kyProcessed.length} rows for KY`);
    if (paProcessed.length > 0) {
      console.log("PA processed sample:", paProcessed[0]);
      console.log("PA data by years:", paProcessed.map(d => `${d.year}: ${d.value}`).join(', '));
    }
    if (kyProcessed.length > 0) {
      console.log("KY processed sample:", kyProcessed[0]);
      console.log("KY data by years:", kyProcessed.map(d => `${d.year}: ${d.value}`).join(', '));
    }
    
    console.log(`Processed ${processedData.length} rows of obesity data. Sample:`, 
      processedData.length > 0 ? processedData[0] : "No data");
    
    return processedData;
  } catch (error) {
    console.error('Error fetching obesity data:', error);
    // Return empty array instead of throwing to prevent app crash
    return [];
  }
};

/**
 * Fetches and processes the hospital data from the CSV file
 */
export const fetchHospitalData = async () => {
  try {
    console.log("Fetching hospital data...");
    const data = await d3.csv('/chsp-hospital-linkage-2022-rev.csv');
    console.log(`Loaded ${data.length} rows of hospital data`);
    
    // Check for PA and KY hospital data
    const paRawHospitals = data.filter(d => d.hospital_state === "PA");
    const kyRawHospitals = data.filter(d => d.hospital_state === "KY");
    console.log(`Raw hospital data contains ${paRawHospitals.length} hospitals for PA, ${kyRawHospitals.length} hospitals for KY`);
    
    // Process hospital data
    const processedData = data.map(d => ({
      id: d.compendium_hospital_id || '',
      name: d.hospital_name || 'Unknown Hospital',
      state: d.hospital_state || '',
      city: d.hospital_city || '',
      beds: +d.hos_beds || 0,
      isAcute: d.acutehosp_flag === '1',
      coordinates: [+d.lon || 0, +d.lat || 0] // Using longitude and latitude directly
    })).filter(d => d.state && d.state.length === 2); // Ensure we only include records with valid state codes
    
    // Check processed hospital data for PA and KY
    const paProcessedHospitals = processedData.filter(d => d.state === "PA");
    const kyProcessedHospitals = processedData.filter(d => d.state === "KY");
    console.log(`Processed hospital data contains ${paProcessedHospitals.length} hospitals for PA, ${kyProcessedHospitals.length} hospitals for KY`);
    
    console.log(`Processed ${processedData.length} hospitals. Sample:`, 
      processedData.length > 0 ? processedData[0] : "No data");
    
    return processedData;
  } catch (error) {
    console.error('Error fetching hospital data:', error);
    // Return empty array instead of throwing
    return [];
  }
};

/**
 * Fetches the state-specific hospital data (Colorado or Missouri)
 */
export const fetchStateHospitalData = async (state) => {
  try {
    console.log(`Fetching hospital data for ${state}...`);
    const fileName = state.toLowerCase() === 'colorado' ? 
      '/colorado_hospital.json' : 
      '/missouri_hospital.json';
    
    const data = await d3.json(fileName);
    console.log(`Loaded hospital data for ${state}:`, 
      data ? `Found ${data.hospitals?.length || 0} hospitals` : "No data");
    
    // Ensure proper formatting of hospital data
    if (!data || !data.hospitals || !Array.isArray(data.hospitals)) {
      console.error(`Invalid data format for ${state} hospitals`);
      return [];
    }
    
    const hospitals = data.hospitals.map(hospital => {
      // Make sure coordinates are in the correct format [longitude, latitude]
      if (hospital.coordinates && Array.isArray(hospital.coordinates) && hospital.coordinates.length === 2) {
        return hospital;
      } else if (hospital.lon && hospital.lat) {
        return {
          ...hospital,
          coordinates: [+hospital.lon, +hospital.lat]
        };
      } else {
        return {
          ...hospital,
          coordinates: [0, 0] // Default coordinates if none are provided
        };
      }
    });
    
    console.log(`Processed ${hospitals.length} hospitals for ${state}. Sample:`, 
      hospitals.length > 0 ? hospitals[0] : "No data");
    
    return hospitals;
  } catch (error) {
    console.error(`Error fetching ${state} hospital data:`, error);
    // Return empty array instead of throwing to prevent the app from crashing
    return [];
  }
};

/**
 * Fetches the state-specific county data (Colorado or Missouri)
 */
export const fetchCountyData = async (state) => {
  try {
    console.log(`Fetching county data for ${state}...`);
    const fileName = state.toLowerCase() === 'colorado' ? 
      '/colorado-counties-by-population-(2025).json' : 
      '/missouri-counties-by-population-(2025).json';
    
    const data = await d3.json(fileName);
    console.log(`Loaded county data for ${state}:`, 
      data ? `Found ${data.length || 0} counties` : "No data");
    
    return data || [];
  } catch (error) {
    console.error(`Error fetching ${state} county data:`, error);
    // Return empty array instead of throwing to prevent the app from crashing
    return [];
  }
};

/**
 * Fetches geographic data for the selected state
 */
export const fetchStateGeoData = async (state) => {
  try {
    console.log(`Fetching geo data for ${state}...`);
    // For a real application, you'd use a TopoJSON of the specific state
    // For this example, we'll use US states TopoJSON and filter for the selected state
    const us = await d3.json('https://unpkg.com/us-atlas@3/states-10m.json');
    
    // Convert TopoJSON to GeoJSON
    const statesGeo = feature(us, us.objects.states);
    
    // If we need a specific state, filter the features
    if (state === 'Colorado' || state === 'Missouri') {
      const stateCode = state === 'Colorado' ? 'CO' : 'MO';
      const stateFeatures = statesGeo.features.filter(
        d => d.properties.name === state || d.properties.code === stateCode
      );
      
      console.log(`Filtered to ${stateFeatures.length} features for ${state}`);
      
      return {
        type: "FeatureCollection",
        features: stateFeatures
      };
    }
    
    console.log(`Loaded ${statesGeo.features.length} state features`);
    return statesGeo;
  } catch (error) {
    console.error('Error fetching state geo data:', error);
    // Return a minimal valid GeoJSON to prevent crashes
    return {
      type: "FeatureCollection",
      features: []
    };
  }
};

/**
 * Helper function to aggregate data by state and year
 */
export const aggregateByStateAndYear = (data) => {
  try {
    console.log(`Aggregating ${data?.length || 0} data points by state and year`);
    
    if (!data || data.length === 0) {
      console.log("No data to aggregate");
      return [];
    }
    
    const aggregated = d3.group(data, d => d.state, d => d.year);
    
    // Convert to array format for easier use with D3
    const result = Array.from(aggregated, ([state, yearMap]) => {
      return {
        state,
        values: Array.from(yearMap, ([year, values]) => {
          // Calculate average value for the given state and year
          const avgValue = d3.mean(values, d => d.value);
          return { year, value: avgValue };
        }).sort((a, b) => a.year - b.year) // Sort by year
      };
    });
    
    console.log(`Aggregated to ${result.length} states`);
    return result;
  } catch (error) {
    console.error('Error aggregating data:', error);
    return [];
  }
};

/**
 * Helper function to get the domain of values (min/max) from the data
 */
export const getValueDomain = (data) => {
  try {
    if (!data || data.length === 0) {
      console.log("No data for domain calculation");
      return [0, 100];
    }
    
    const allValues = data.flatMap(d => 
      d.values ? d.values.map(v => v.value) : [d.value]
    ).filter(v => v !== undefined && v !== null && !isNaN(v) && v > 0); // Exclude zeros and invalid values
    
    if (allValues.length === 0) {
      console.log("No valid values for domain calculation");
      return [0, 100];
    }
    
    const min = d3.min(allValues) || 0;
    const max = d3.max(allValues) || 100;
    
    console.log(`Domain calculated: [${min}, ${max}] from ${allValues.length} values`);
    return [min, max];
  } catch (error) {
    console.error('Error calculating value domain:', error);
    return [0, 100];
  }
};

/**
 * Helper function to get a color scale based on data values
 */
export const getColorScale = (domain) => {
  try {
    console.log(`Creating color scale with domain: [${domain[0]}, ${domain[1]}]`);
    return d3.scaleSequential()
      .domain(domain)
      .interpolator(d3.interpolateRdYlBu);
  } catch (error) {
    console.error('Error creating color scale:', error);
    return d3.scaleSequential()
      .domain([0, 100])
      .interpolator(d3.interpolateRdYlBu);
  }
}; 