import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

import * as toolDefs from '../src/app/tools/abacus/toolDefs';

async function listArchitectures() {
  try {
    console.log('\nFetching architectures from ABACUS...\n');
    
    const archs = await toolDefs.get_all_architectures({});
    
    console.log('=== AVAILABLE ARCHITECTURES IN ABACUS ===\n');
    
    archs.forEach((arch, i) => {
      console.log(`${i + 1}. ${arch.Name}`);
      console.log(`   EEID: ${arch.EEID}`);
      if (arch.Description) {
        console.log(`   Description: ${arch.Description}`);
      }
      console.log('');
    });
    
    console.log(`Total: ${archs.length} architectures found\n`);
  } catch (err: any) {
    console.error('Error fetching architectures:', err.message);
    console.error('Stack:', err.stack);
  }
}

listArchitectures();
