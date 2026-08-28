import Papa from 'papaparse';

export async function processCSVStream(nodeStream) {
  return new Promise((resolve, reject) => {
    let headers = [];
    let rowCount = 0;
    const sampleData = [];
    const maxSampleRows = 50;

    const config = {
      header: true,
      step: function(results) {
        if (rowCount === 0) {
          headers = results.meta.fields || Object.keys(results.data);
        }
        
        if (rowCount < maxSampleRows) {
          sampleData.push(results.data);
        }
        rowCount++;
      },
      error: function(error) {
        reject(error);
      }
    };

    const csvStream = Papa.parse(Papa.NODE_STREAM_INPUT, config);
    
    nodeStream.pipe(csvStream)
      .on('end', () => {
        resolve({
          headers,
          rowCount,
          sampleData
        });
      })
      .on('error', (err) => {
        reject(err);
      });
  });
}
