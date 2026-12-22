import { Entry, grams, totals, Catalog } from './engine';
export function source(f: Entry['food']) {
  return f.source || 'https://fdc.nal.usda.gov/food-details/' + f.id + '/nutrients';
}
export function report(
  title: string,
  items: Entry[],
  t: ReturnType<typeof totals>,
  defs: Catalog['defs'],
  currency: string,
) {
  return [
    [title],
    ['Original inputs', 'Quantity', 'Unit', 'Edible g', 'Source', 'Cost ' + currency],
    ...items.map((e) => [
      e.food.name,
      e.q,
      e.unit,
      grams(e),
      source(e.food),
      totals([e]).cost ?? 'Unknown',
    ]),
    ['Summary cost', t.cost ?? 'Unknown', currency, t.partialCost ? 'Incomplete' : ''],
    ['Nutrient', 'Amount', 'Unit', 'Coverage'],
    ...Object.keys(defs).map((k) => [
      defs[k][0],
      t.n[k] ?? 'Unknown',
      defs[k][1],
      t.partial(k) ? 'Incomplete' : 'Complete',
    ]),
  ].map((row) => row.map(String));
}
export function download(rows: string[][], excel: boolean) {
  const safe = rows.map((row) => row.map((s) => (/^[\s]*[=+@-]/.test(s) ? "'" + s : s)));
  const xml = (s: string) =>
    s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const content = excel
    ? '<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Nutrition"><Table>' +
      safe
        .map(
          (r) =>
            '<Row>' +
            r
              .map(
                (s) =>
                  '<Cell><Data ss:Type="' +
                  (/^\d+(\.\d+)?$/.test(s) ? 'Number' : 'String') +
                  '">' +
                  xml(s) +
                  '</Data></Cell>',
              )
              .join('') +
            '</Row>',
        )
        .join('') +
      '</Table></Worksheet></Workbook>'
    : '\ufeff' +
      safe.map((r) => r.map((s) => '"' + s.replaceAll('"', '""') + '"').join(',')).join('\r\n');
  const a = document.createElement('a');
  a.download = 'nutrition.' + (excel ? 'xml' : 'csv');
  a.href = URL.createObjectURL(
    new Blob([content], { type: excel ? 'application/xml' : 'text/csv' }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
