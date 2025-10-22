import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

import * as toolDefs from '../src/app/tools/abacus/toolDefs';

async function exploreADIBArchitecture() {
  try {
    const archName = 'Project | EA4.0 (ADIB)';
    
    console.log('\n=== EXPLORING: Project | EA4.0 (ADIB) ===\n');
    
    // Get all component types first
    console.log('Fetching component types...');
    const types = await toolDefs.get_component_types({});
    console.log(`Found ${types.length} component types\n`);
    
    // Get components in this architecture
    console.log(`Fetching components in "${archName}"...`);
    const components = await toolDefs.get_architecture_components({
      architecture_name: archName,
      include_properties: false,
    });
    
    console.log(`\nTotal components: ${components.length}\n`);
    
    // Group by component type
    const componentsByType = components.reduce((acc, comp) => {
      const type = comp.ComponentTypeName || 'Unknown';
      if (!acc[type]) {
        acc[type] = [];
      }
      acc[type].push(comp);
      return acc;
    }, {} as Record<string, any[]>);
    
    console.log('=== COMPONENT BREAKDOWN BY TYPE ===\n');
    
    Object.entries(componentsByType)
      .sort((a, b) => b[1].length - a[1].length)
      .forEach(([type, comps]) => {
        console.log(`${type}: ${comps.length} components`);
      });
    
    console.log('\n=== SAMPLE COMPONENTS (First 10) ===\n');
    
    components.slice(0, 10).forEach((comp, i) => {
      console.log(`${i + 1}. ${comp.Name}`);
      console.log(`   Type: ${comp.ComponentTypeName}`);
      console.log(`   EEID: ${comp.EEID}`);
      console.log('');
    });
    
    // Get detailed info for first component
    if (components.length > 0) {
      console.log('=== DETAILED VIEW OF FIRST COMPONENT ===\n');
      const firstComp = components[0];
      const details = await toolDefs.get_component_details({
        eeid: firstComp.EEID,
      });
      
      console.log(`Name: ${details.Name}`);
      console.log(`Type: ${details.ComponentTypeName}`);
      console.log(`EEID: ${details.EEID}`);
      console.log(`Properties: ${details.Properties?.length || 0}`);
      
      if (details.Properties && details.Properties.length > 0) {
        console.log('\nSample Properties:');
        details.Properties.slice(0, 5).forEach(prop => {
          console.log(`  - ${prop.Type}.${prop.Name}: ${prop.Value}`);
        });
      }
    }
    
  } catch (err: any) {
    console.error('Error exploring architecture:', err.message);
    console.error('Stack:', err.stack);
  }
}

exploreADIBArchitecture();
