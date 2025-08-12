import Papa from 'papaparse';
import type { ParseResult } from 'papaparse';

/**
 * Export data to a CSV file and trigger download
 * @param filename Name of the file to download (should include .csv extension)
 * @param rows Array of objects to export
 */
export function exportToCsv(filename: string, rows: any[]): void {
  // Ensure filename has .csv extension
  const csvFilename = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  
  // Convert data to CSV string
  const csvData = Papa.unparse(rows, {
    header: true,
    skipEmptyLines: true
  });
  
  // Create blob with UTF-8 BOM for Excel compatibility
  const BOM = new Uint8Array([0xEF, 0xBB, 0xBF]);
  const blob = new Blob([BOM, csvData], { type: 'text/csv;charset=utf-8;' });
  
  // Create download link
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  // Set link properties
  link.setAttribute('href', url);
  link.setAttribute('download', csvFilename);
  link.style.visibility = 'hidden';
  
  // Add to document, trigger click and remove
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // Clean up by revoking the object URL
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 100);
}

/**
 * Import data from a CSV file
 * @param file CSV file to import
 * @returns Promise resolving to array of objects
 */
export function importFromCsv(file: File): Promise<any[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results: ParseResult<any>) => {
        if (results.errors && results.errors.length > 0) {
          console.warn('CSV parsing errors:', results.errors);
        }
        resolve(results.data);
      },
      error: (error: any) => {
        reject(error);
      }
    });
  });
}

/**
 * Parse CSV text directly into an array of objects
 * @param text CSV text content
 * @returns Array of objects
 */
export function parseCsv(text: string): any[] {
  const results: ParseResult<any> = Papa.parse(text, {
    header: true,
    skipEmptyLines: true
  });
  
  if (results.errors && results.errors.length > 0) {
    console.warn('CSV parsing errors:', results.errors);
  }
  
  return results.data;
}
