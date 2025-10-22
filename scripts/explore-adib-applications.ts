import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

import * as toolDefs from '../src/app/tools/abacus/toolDefs';

async function exploreADIBApplications() {
  try {
    const archName = 'Project | EA4.0 (ADIB)';
    
    console.log('\n=== EXPLORING APPLICATIONS IN: Project | EA4.0 (ADIB) ===\n');
    
    // Get all applications in this architecture
    console.log('Fetching applications...');
    const components = await toolDefs.query_components({
      architecture_name: archName,
      component_type: 'Application',
      include_properties: true,
      include_connections: false,
      limit: 100,
    });
    
    console.log(`\nFound ${components.length} applications\n`);
    
    console.log('=== APPLICATION LIST ===\n');
    
    components.forEach((app, i) => {
      console.log(`${i + 1}. ${app.Name}`);
      console.log(`   EEID: ${app.EEID}`);
      
      // Show some key properties if available
      if (app.Properties && app.Properties.length > 0) {
        const lifecycleStatus = app.Properties.find(p => 
          p.Type === 'Lifecycle' && p.Name === 'Status'
        );
        const vendor = app.Properties.find(p => 
          p.Type === 'General' && p.Name === 'Vendor'
        );
        
        if (lifecycleStatus) {
          console.log(`   Status: ${lifecycleStatus.Value}`);
        }
        if (vendor) {
          console.log(`   Vendor: ${vendor.Value}`);
        }
      }
      console.log('');
    });
    
    // Get detailed view of first application
    if (components.length > 0) {
      console.log('\n=== DETAILED VIEW: First Application ===\n');
      const firstApp = components[0];
      
      console.log(`Name: ${firstApp.Name}`);
      console.log(`EEID: ${firstApp.EEID}`);
      console.log(`Type: ${firstApp.ComponentTypeName}`);
      console.log(`Total Properties: ${firstApp.Properties?.length || 0}\n`);
      
      if (firstApp.Properties && firstApp.Properties.length > 0) {
        // Group properties by type
        const propsByType = firstApp.Properties.reduce((acc, prop) => {
          if (!acc[prop.Type]) {
            acc[prop.Type] = [];
          }
          acc[prop.Type].push(prop);
          return acc;
        }, {} as Record<string, any[]>);
        
        console.log('Properties by Type:');
        Object.entries(propsByType).forEach(([type, props]) => {
          console.log(`\n  ${type} (${props.length} properties):`);
          props.slice(0, 5).forEach(prop => {
            const value = prop.Value ? `: ${prop.Value}` : '';
            console.log(`    - ${prop.Name}${value}`);
          });
          if (props.length > 5) {
            console.log(`    ... and ${props.length - 5} more`);
          }
        });
      }
      
      // Get connections for this application
      console.log('\n=== CONNECTIONS FOR FIRST APPLICATION ===\n');
      try {
        const connections = await toolDefs.get_component_connections({
          eeid: firstApp.EEID,
          direction: 'both',
          include_details: true,
        });
        
        console.log(`Total connections: ${connections.length}`);
        
        if (connections.length > 0) {
          console.log('\nSample connections:');
          connections.slice(0, 5).forEach((conn, i) => {
            console.log(`\n${i + 1}. ${conn.ConnectionTypeName}`);
            if (conn.SourceComponent) {
              console.log(`   From: ${conn.SourceComponent.Name} (${conn.SourceComponent.ComponentTypeName})`);
            }
            if (conn.SinkComponent) {
              console.log(`   To: ${conn.SinkComponent.Name} (${conn.SinkComponent.ComponentTypeName})`);
            }
          });
        }
      } catch (err: any) {
        console.log('Could not fetch connections:', err.message);
      }
    }
    
  } catch (err: any) {
    console.error('Error exploring applications:', err.message);
  }
}

exploreADIBApplications();
