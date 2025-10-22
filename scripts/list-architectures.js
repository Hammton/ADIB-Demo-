const toolDefs = require('../src/app/tools/abacus/toolDefs');

async function listArchitectures() {
  try {
    const archs = await toolDefs.get_all_architectures({});
    
    console.log('\n=== AVAILABLE ARCHITECTURES IN ABACUS ===\n');
    
    archs.forEach((arch, i) => {
      console.log(`${i + 1}. ${arch.Name}`);
      console.log(`   EEID: ${arch.EEID}`);
      console.log(`   Description: ${arch.Description || 'N/A'}`);
      console.log('');
    });
    
    console.log(`Total: ${archs.length} architectures found\n`);
  } catch (err) {
    console.error('Error fetching architectures:', err.message);
  }
}

listArchitectures();
